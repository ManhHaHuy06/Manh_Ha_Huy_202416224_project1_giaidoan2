import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { CatalogFilter, CategoryCreate, CategoryUpdate, MovementInput, ProductInput } from './dto';

const projection = `p.id,p.sku,p.barcode,p.name,p.unit,p.price,p.category_id AS "categoryId",
  c.name AS category,p.on_hand-p.held AS available`;
const internal = `${projection},p.active,p.threshold,p.on_hand AS "onHand",p.held,
  (p.on_hand-p.held <= p.threshold) AS warning`;

@Injectable()
export class InventoryService {
  constructor(private readonly db: DataSource, private readonly auth: AuthService) {}

  publicCategories() {
    return this.db.query('SELECT id,name FROM catalog_categories WHERE active ORDER BY name,id');
  }

  publicProducts(filter: CatalogFilter, id?: string) {
    return this.db.query(
      `SELECT ${projection} FROM inventory_products p JOIN catalog_categories c ON c.id=p.category_id
       WHERE p.active AND c.active
         AND ($1::text = '' OR strpos(lower(p.name),lower($1)) > 0
           OR strpos(lower(p.sku),lower($1)) > 0 OR strpos(lower(p.barcode),lower($1)) > 0)
         AND ($2::uuid IS NULL OR p.category_id=$2) AND ($3::uuid IS NULL OR p.id=$3)
       ORDER BY p.name,p.id`,
      [filter.q ?? '', filter.categoryId ?? null, id ?? null],
    );
  }

  async publicProduct(id: string) {
    const [product] = await this.publicProducts({}, id);
    if (!product) throw new NotFoundException('Sản phẩm không có trong danh mục đang bán.');
    return product;
  }

  async categories(token?: string) {
    await this.auth.landing(token, 'INVENTORY_STAFF');
    return this.db.query('SELECT id,code,name,active FROM catalog_categories ORDER BY name,id');
  }

  async products(token?: string) {
    await this.auth.landing(token, 'INVENTORY_STAFF');
    return this.db.query(
      `SELECT ${internal} FROM inventory_products p JOIN catalog_categories c ON c.id=p.category_id ORDER BY p.name,p.id`,
    );
  }

  async history(token: string | undefined, id: string) {
    await this.auth.landing(token, 'INVENTORY_STAFF');
    const [product] = await this.db.query('SELECT id FROM inventory_products WHERE id=$1', [id]);
    if (!product) throw new NotFoundException('Không tìm thấy sản phẩm.');
    const [movements, prices] = await Promise.all([
      this.db.query(`SELECT m.id,m.kind,m.delta,m.on_hand AS "onHand",m.reason,m.occurred_at AS "occurredAt",
        a.name AS actor FROM inventory_movements m JOIN accounts a ON a.id=m.actor_id
        WHERE m.product_id=$1 ORDER BY m.occurred_at DESC,m.id DESC`, [id]),
      this.db.query(`SELECT h.id,h.old_price AS "oldPrice",h.new_price AS "newPrice",h.occurred_at AS "occurredAt",
        a.name AS actor FROM inventory_price_history h JOIN accounts a ON a.id=h.actor_id
        WHERE h.product_id=$1 ORDER BY h.occurred_at DESC,h.id DESC`, [id]),
    ]);
    return { movements, prices };
  }

  private async write<T>(token: string | undefined, action: (manager: EntityManager, actor: string) => Promise<T>) {
    try {
      return await this.auth.authorizedTransaction(token, 'INVENTORY_STAFF', action);
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError.code === '23505') {
        throw new ConflictException('Mã danh mục, SKU hoặc mã vạch đã được sử dụng.');
      }
      throw error;
    }
  }

  createCategory(token: string | undefined, input: CategoryCreate) {
    return this.write(token, async manager => {
      const [row] = await manager.query('INSERT INTO catalog_categories(code,name,active) VALUES($1,$2,$3) RETURNING id',
        [input.code, input.name, input.active]);
      return row;
    });
  }

  updateCategory(token: string | undefined, id: string, input: CategoryUpdate) {
    return this.write(token, async manager => {
      await this.category(manager, id);
      if (!input.active) {
        const [onSale] = await manager.query('SELECT id FROM inventory_products WHERE category_id=$1 AND active LIMIT 1', [id]);
        if (onSale) throw new ConflictException('Hãy ngừng bán các sản phẩm thuộc danh mục trước.');
      }
      await manager.query('UPDATE catalog_categories SET name=$2,active=$3 WHERE id=$1', [id,input.name,input.active]);
    });
  }

  private async category(manager: EntityManager, id: string) {
    const [row] = await manager.query('SELECT active FROM catalog_categories WHERE id=$1 FOR UPDATE',[id]);
    if (!row) throw new NotFoundException('Không tìm thấy danh mục.');
    return row as { active: boolean };
  }

  private async product(manager: EntityManager, id: string) {
    const [row] = await manager.query('SELECT price,on_hand,held FROM inventory_products WHERE id=$1 FOR UPDATE',[id]);
    if (!row) throw new NotFoundException('Không tìm thấy sản phẩm.');
    return row as { price: number; on_hand: number; held: number };
  }

  private async priceHistory(manager: EntityManager, id: string, actor: string, old: number|null, price: number) {
    await manager.query('INSERT INTO inventory_price_history(product_id,actor_id,old_price,new_price) VALUES($1,$2,$3,$4)',
      [id,actor,old,price]);
  }

  saveProduct(token: string | undefined, input: ProductInput, id?: string) {
    return this.write(token, async (manager, actor) => {
      const category = await this.category(manager, input.categoryId);
      if (input.active && !category.active) throw new ConflictException('Danh mục đã ngừng hoạt động.');
      const fields = [input.categoryId,input.sku,input.barcode,input.name,input.unit,input.price,input.threshold,input.active];
      if (!id) {
        const [row] = await manager.query(
          'INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id',
          fields,
        );
        await this.priceHistory(manager,row.id,actor,null,input.price);
        return row;
      }

      const current = await this.product(manager,id);
      await manager.query(
        'UPDATE inventory_products SET category_id=$1,sku=$2,barcode=$3,name=$4,unit=$5,price=$6,threshold=$7,active=$8 WHERE id=$9',
        [...fields,id],
      );
      if (current.price !== input.price) await this.priceHistory(manager,id,actor,current.price,input.price);
      return { id };
    });
  }

  changePrice(token: string | undefined, id: string, price: number) {
    return this.write(token, async (manager, actor) => {
      const prior = await this.product(manager,id);
      if (prior.price !== price) {
        await manager.query('UPDATE inventory_products SET price=$2 WHERE id=$1',[id,price]);
        await this.priceHistory(manager,id,actor,prior.price,price);
      }
    });
  }

  move(token: string | undefined, id: string, input: MovementInput) {
    return this.write(token, async (manager,actor) => {
      if (!input.delta || (input.kind === 'REPLENISH' && input.delta < 0)) {
        throw new BadRequestException('Lượng bổ sung phải dương và lượng điều chỉnh phải khác 0.');
      }
      const current = await this.product(manager,id);
      const onHand = current.on_hand + input.delta;
      if (onHand < current.held || onHand > 2_147_483_647) {
        throw new ConflictException('Tồn sau biến động phải đủ lượng giữ và trong giới hạn.');
      }
      await manager.query('UPDATE inventory_products SET on_hand=$2 WHERE id=$1',[id,onHand]);
      await manager.query('INSERT INTO inventory_movements(product_id,actor_id,kind,delta,on_hand,reason) VALUES($1,$2,$3,$4,$5,$6)',
        [id,actor,input.kind,input.delta,onHand,input.reason]);
      return { onHand, available: onHand-current.held };
    });
  }
}

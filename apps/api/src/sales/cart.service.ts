import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { PromotionService } from '../promotion/promotion.service';

interface CartLine {
  productId: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  active: boolean;
}

@Injectable()
export class CartService {
  constructor(private readonly auth: AuthService, private readonly promotions: PromotionService) {}

  async lockCart(manager: EntityManager, actor: string): Promise<string> {
    await manager.query(
      'INSERT INTO sales_carts(account_id) VALUES ($1) ON CONFLICT (account_id) DO NOTHING',
      [actor],
    );
    const [cart] = await manager.query('SELECT id FROM sales_carts WHERE account_id = $1 FOR UPDATE', [actor]);
    return cart.id;
  }

  private async view(manager: EntityManager, id: string | null) {
    const lines: CartLine[] = await manager.query(
      `SELECT p.id AS "productId", p.name, p.unit, p.price, l.quantity, (p.active AND c.active) AS active
       FROM sales_cart_lines l JOIN inventory_products p ON p.id = l.product_id JOIN catalog_categories c ON c.id = p.category_id
       WHERE l.cart_id = $1 ORDER BY p.name, p.id`, [id],
    );
    const total = lines.reduce((sum, line) => sum + BigInt(line.price) * BigInt(line.quantity), 0n);
    if (total > BigInt(Number.MAX_SAFE_INTEGER)) throw new BadRequestException('Tạm tính vượt giới hạn.');
    return { id, lines, subtotal: Number(total) };
  }

  get(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const [cart] = await manager.query('SELECT id FROM sales_carts WHERE account_id = $1', [actor]);
      return this.view(manager, cart?.id ?? null);
    });
  }

  offers(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const [cart] = await manager.query('SELECT id FROM sales_carts WHERE account_id = $1', [actor]);
      const { lines, subtotal } = await this.view(manager, cart?.id ?? null);
      if (!lines.length) return { subtotal, offers: [] };
      if (lines.some(line => !line.active)) throw new BadRequestException('Có sản phẩm không còn bán.');
      return this.promotions.previewPriced(manager, actor, 'ONLINE', subtotal);
    });
  }

  update(token: string | undefined, productId: string, quantity: number | null, increment = false) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const id = await this.lockCart(manager, actor);
      if (quantity === null) {
        await manager.query('DELETE FROM sales_cart_lines WHERE cart_id = $1 AND product_id = $2', [id, productId]);
      } else {
        const [product] = await manager.query('SELECT p.id FROM inventory_products p JOIN catalog_categories c ON c.id=p.category_id WHERE p.id=$1 AND p.active AND c.active', [productId]);
        if (!product) throw new NotFoundException('Không tìm thấy sản phẩm đang bán.');
        const changed = await manager.query(
          `INSERT INTO sales_cart_lines(cart_id, product_id, quantity) VALUES ($1, $2, $3)
           ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity =
             CASE WHEN $4 THEN sales_cart_lines.quantity + EXCLUDED.quantity ELSE EXCLUDED.quantity END
           WHERE NOT $4 OR sales_cart_lines.quantity <= 2147483647 - EXCLUDED.quantity
           RETURNING product_id`,
          [id, productId, quantity, increment],
        );
        if (!changed.length) throw new BadRequestException('Số lượng vượt giới hạn.');
      }
      return this.view(manager, id);
    });
  }
}

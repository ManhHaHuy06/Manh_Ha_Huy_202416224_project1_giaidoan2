import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { PromotionService } from '../promotion/promotion.service';
import { OrderService } from '../sales/order.service';
import { PosPayments } from './pos-payments';

export interface PosInput {
  requestId?: string;
  saleId?: string;
  memberId?: string;
  promotionId?: string;
  points: number;
  consent: boolean;
  method: 'CASH' | 'TRANSFER';
  simulation?: 'SUCCESS' | 'FAILURE' | 'WAIT';
  lines: { productId: string; quantity: number }[];
}

interface Product {
  id: string;
  name: string;
  unit: string;
  price: number;
  active: boolean;
  on_hand: number;
  held: number;
}

const projection = `o.id, o.pos_sale_id AS "saleId", o.created_at AS "createdAt", o.deadline,
  o.account_id AS "memberId", o.promotion_id AS "promotionId", o.method, o.status,
  o.payment_status AS "paymentStatus", o.total::float8 AS total,
  o.subtotal::float8 AS subtotal, o.points::float8 AS points,
  o.promotion_discount::float8 AS discount, o.point_consent AS "pointConsent", i.id AS "invoiceId"`;

@Injectable()
export class PosService {
  constructor(
    private readonly auth: AuthService,
    private readonly promotions: PromotionService,
    private readonly orders: OrderService,
    private readonly payments: PosPayments,
  ) {}

  create(token: string | undefined, input: PosInput) {
    return this.auth.authorizedTransaction(token, 'CASHIER', async (manager, actor) => {
      if (input.requestId) {
        const [existing] = await manager.query(
          `SELECT o.id,o.pos_sale_id AS "saleId",o.total::float8 AS total
           FROM pos_attempt_requests r JOIN sales_orders o ON o.id=r.order_id
           WHERE r.cashier_id=$1 AND r.request_id=$2`, [actor,input.requestId],
        );
        if (existing) return existing;
      }
      if (!input.memberId && (input.points || input.promotionId || input.consent)) {
        throw new BadRequestException('Khách vãng lai không dùng ưu đãi hoặc điểm.');
      }
      if (input.points && !input.consent) throw new BadRequestException('Cần ghi nhận hội viên đồng ý dùng điểm.');
      let saleId = input.saleId;
      if (saleId) {
        const [sale] = await manager.query('SELECT id FROM pos_sales WHERE id=$1 AND cashier_id=$2 FOR UPDATE', [saleId, actor]);
        if (!sale) throw new NotFoundException('Không tìm thấy giao dịch tại quầy.');
        const [current] = await manager.query(
          "SELECT id FROM sales_orders WHERE pos_sale_id=$1 AND status IN ('PENDING_PAYMENT','COMPLETED')", [saleId],
        );
        if (current) throw new ConflictException('Giao dịch còn lần thu đang mở hoặc đã có hóa đơn.');
      } else {
        const [created] = await manager.query('INSERT INTO pos_sales(cashier_id) VALUES ($1) RETURNING id', [actor]);
        saleId = created.id;
      }
      if (input.memberId) {
        const [member] = await manager.query(
          `SELECT a.id FROM accounts a JOIN member_profiles p ON p.account_id=a.id
           WHERE a.id=$1 AND a.status='ACTIVE' FOR UPDATE OF a`, [input.memberId],
        );
        if (!member) throw new NotFoundException('Không tìm thấy hội viên đang hoạt động.');
      }
      const quantities = new Map(input.lines.map(line => [line.productId, line.quantity]));
      if (quantities.size !== input.lines.length) throw new BadRequestException('Sản phẩm bị lặp trong giỏ.');
      const products: Product[] = await manager.query(
        `SELECT p.id,p.name,p.unit,p.price,p.on_hand,p.held,(p.active AND c.active) AS active
         FROM inventory_products p JOIN catalog_categories c ON c.id=p.category_id
         WHERE p.id=ANY($1::uuid[]) ORDER BY p.id FOR UPDATE OF p`, [[...quantities.keys()]],
      );
      if (products.length !== quantities.size ||
          products.some(product => !product.active || product.on_hand - product.held < quantities.get(product.id)!)) {
        throw new ConflictException('Sản phẩm không còn đủ tồn khả dụng.');
      }

      const amount = products.reduce((sum, product) =>
        sum + BigInt(product.price) * BigInt(quantities.get(product.id)!), 0n);
      if (amount > BigInt(Number.MAX_SAFE_INTEGER)) throw new BadRequestException('Tiền hàng vượt giới hạn.');
      const subtotal = Number(amount);
      const id = randomUUID();
      const promotion = input.promotionId
        ? await this.promotions.hold(manager, {
            campaignId: input.promotionId, orderRef: id, memberId: input.memberId!, channel: 'POS', subtotal,
          })
        : null;
      const discount = promotion?.discount ?? 0;
      if (input.points) {
        const [balance] = await manager.query('SELECT balance,held FROM loyalty_accounts WHERE account_id=$1 FOR UPDATE', [input.memberId]);
        if (!balance || input.points < 100 || input.points > Math.floor((subtotal - discount) / 500) ||
            BigInt(input.points) > BigInt(balance.balance) - BigInt(balance.held)) {
          throw new ConflictException('Không đủ điểm khả dụng hoặc vượt giới hạn dùng điểm.');
        }
        await manager.query('UPDATE loyalty_accounts SET held=held+$2 WHERE account_id=$1', [input.memberId,input.points]);
      }
      const total = subtotal - discount - input.points * 100;
      await manager.query(
        `INSERT INTO sales_orders(id,account_id,method,status,payment_status,recipient,subtotal,promotion_discount,
          points,merchandise_total,shipping_fee,total,promotion_id,created_at,deadline,channel,pos_sale_id,point_consent)
         SELECT $1,$2,$3,'PENDING_PAYMENT','PENDING','{}'::jsonb,$4,$5,$6,$7,0,$7,$8,ts,ts+interval '15 minutes','POS',$9,$10
         FROM (SELECT clock_timestamp() AS ts) AS clock`,
        [id,input.memberId ?? null,input.method,subtotal,discount,input.points,total,input.promotionId ?? null,saleId,input.points > 0],
      );
      for (const product of products) {
        const quantity = quantities.get(product.id)!;
        await manager.query('UPDATE inventory_products SET held=held+$2 WHERE id=$1', [product.id,quantity]);
        await manager.query(
          'INSERT INTO sales_order_lines(order_id,product_id,name,unit,price,quantity) VALUES($1,$2,$3,$4,$5,$6)',
          [id,product.id,product.name,product.unit,product.price,quantity],
        );
      }
      await this.orders.addHistory(manager, id, 'PENDING_PAYMENT', 'POS_STARTED', actor);
      if (total === 0) {
        const attempt = await this.payments.lock(manager, id, actor);
        await this.payments.settle(manager, attempt, false);
      } else if (input.method === 'TRANSFER' && input.simulation && input.simulation !== 'WAIT') {
        await this.payments.queueTransfer(manager, id, input.simulation === 'SUCCESS');
      }
      if (input.requestId) {
        await manager.query('INSERT INTO pos_attempt_requests(cashier_id,request_id,order_id) VALUES($1,$2,$3)',
          [actor,input.requestId,id]);
      }
      return { id, saleId, total };
    });
  }

  list(token: string | undefined, invoices = false) {
    return this.auth.authorizedTransaction(token,'CASHIER',(manager,actor) =>
      manager.query(
        `SELECT ${projection} FROM pos_sales s JOIN sales_orders o ON o.pos_sale_id=s.id
         LEFT JOIN pos_invoices i ON i.order_id=o.id WHERE s.cashier_id=$1 AND (NOT $2 OR i.id IS NOT NULL)
         ORDER BY o.created_at DESC,o.id`, [actor,invoices],
      ),
    );
  }

  detail(token: string | undefined, id: string, invoice = false) {
    return this.auth.authorizedTransaction(token,'CASHIER',async (manager,actor) => {
      const [attempt] = await manager.query(
        `SELECT ${projection} FROM pos_sales s JOIN sales_orders o ON o.pos_sale_id=s.id
         LEFT JOIN pos_invoices i ON i.order_id=o.id
         WHERE s.cashier_id=$1 AND CASE WHEN $3 THEN i.id=$2 ELSE o.id=$2 END`, [actor,id,invoice],
      );
      if (!attempt) throw new NotFoundException('Không tìm thấy giao dịch hoặc hóa đơn.');
      const lines = await manager.query(
        'SELECT product_id AS "productId",name,unit,price,quantity FROM sales_order_lines WHERE order_id=$1 ORDER BY product_id',
        [attempt.id],
      );
      const receipts = await manager.query(
        `SELECT a.id,a.amount::float8,a.outcome,r.status AS "refundStatus" FROM sales_attempts a
         LEFT JOIN sales_refunds r ON r.attempt_id=a.id WHERE a.order_id=$1 ORDER BY a.created_at,a.id`, [attempt.id],
      );
      return { ...attempt, lines, receipts };
    });
  }
}

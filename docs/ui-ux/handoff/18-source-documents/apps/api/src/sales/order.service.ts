import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { PromotionService } from '../promotion/promotion.service';

export interface SalesOrder {
  id: string;
  account_id: string | null;
  method: 'COD' | 'PREPAID' | 'CASH' | 'TRANSFER';
  channel: 'ONLINE' | 'POS';
  pos_sale_id: string | null;
  status: string;
  payment_status: string;
  deadline: Date | null;
  points: string;
  promotion_id: string | null;
  merchandise_total: string;
  total: string;
}

const summary = `id, status, method, payment_status AS "paymentStatus", total::float8 AS total,
  created_at AS "createdAt", deadline,
  CASE status WHEN 'PENDING_PAYMENT' THEN NULL WHEN 'READY_FOR_DELIVERY' THEN 'WAITING'
    WHEN 'SHIPPING' THEN 'IN_TRANSIT' WHEN 'COMPLETED' THEN 'DELIVERED'
    WHEN 'DELIVERY_FAILED' THEN 'FAILED' ELSE status END AS "deliveryStatus"`;

@Injectable()
export class OrderService {
  constructor(
    private readonly db: DataSource,
    private readonly auth: AuthService,
    private readonly promotions: PromotionService,
  ) {}

  list(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', (manager, actor) =>
      manager.query(`SELECT ${summary} FROM sales_orders WHERE account_id = $1 AND channel = 'ONLINE' ORDER BY created_at DESC, id`, [actor]),
    );
  }

  detail(token: string | undefined, id: string) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const [order] = await manager.query(
        `SELECT ${summary}, recipient, subtotal::float8 AS subtotal, promotion_discount::float8 AS discount,
          points::float8 AS points, merchandise_total::float8 AS "merchandiseTotal", shipping_fee AS "deliveryFee"
         FROM sales_orders WHERE id = $1 AND account_id = $2 AND channel = 'ONLINE'`, [id, actor],
      );
      if (!order) throw new NotFoundException('Không tìm thấy đơn hàng.');
      const lines = await manager.query(
        `SELECT product_id AS "productId", name, unit, price, quantity
         FROM sales_order_lines WHERE order_id = $1 ORDER BY product_id`, [id],
      );
      const history = await manager.query(
        `SELECT action, status, occurred_at AS "occurredAt"
         FROM sales_order_history WHERE order_id = $1 ORDER BY id`, [id],
      );
      const transactions = await manager.query(
        `SELECT a.id, a.outcome, a.amount::float8 AS amount, a.created_at AS "createdAt",
          r.status AS "refundStatus", r.amount::float8 AS "refundAmount"
         FROM sales_attempts a LEFT JOIN sales_refunds r ON r.attempt_id = a.id
         WHERE a.order_id = $1 ORDER BY a.created_at, a.id`, [id],
      );
      const [promotion] = await manager.query('SELECT snapshot FROM promotion_usage WHERE order_ref = $1', [id]);
      return { ...order, lines, history, transactions, promotion: promotion?.snapshot ?? null };
    });
  }

  async lockOrder(manager: EntityManager, id: string, owner?: string): Promise<SalesOrder> {
    const [order] = await manager.query(
      `SELECT * FROM sales_orders WHERE id = $1 AND ($2::uuid IS NULL OR (account_id = $2 AND channel = 'ONLINE')) FOR UPDATE`,
      [id, owner ?? null],
    );
    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng.');
    return order;
  }

  async addHistory(manager: EntityManager, id: string, status: string, action: string, actor: string | null) {
    await manager.query(
      'INSERT INTO sales_order_history(order_id,status,action,actor_id) VALUES ($1,$2,$3,$4)',
      [id, status, action, actor],
    );
  }

  cancel(token: string | undefined, id: string) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const order = await this.lockOrder(manager, id, actor);
      if (order.status === 'CANCELLED') return { status: order.status };
      if (!['PENDING_PAYMENT', 'READY_FOR_DELIVERY'].includes(order.status)) {
        throw new ConflictException('Không thể hủy đơn ở trạng thái hiện tại.');
      }
      await this.release(manager, order, 'CANCELLED', 'CANCEL', actor);
      return { status: 'CANCELLED' };
    });
  }

  async expire(id: string): Promise<void> {
    await this.db.transaction(async manager => {
      const order = await this.lockOrder(manager, id);
      if (order.status === 'PENDING_PAYMENT' && await this.expired(manager, order)) {
        await this.release(manager, order, 'CANCELLED', 'EXPIRE', null);
      }
    });
  }

  async expired(manager: EntityManager, order: SalesOrder): Promise<boolean> {
    const [result] = await manager.query(
      'SELECT deadline <= clock_timestamp() AS expired FROM sales_orders WHERE id = $1',
      [order.id],
    );
    return result.expired === true;
  }

  async release(
    manager: EntityManager, order: SalesOrder, next: 'CANCELLED' | 'DELIVERY_FAILED',
    reason: string, actor: string | null,
  ) {
    await this.releaseResources(manager, order);
    await manager.query(
      `INSERT INTO sales_refunds(attempt_id,amount,status)
       SELECT id,amount,'PENDING' FROM sales_attempts WHERE order_id = $1 AND outcome = 'ACCEPTED'
       ON CONFLICT(attempt_id) DO NOTHING`, [order.id],
    );
    const payment = order.payment_status === 'PAID' ? 'REFUND_PENDING'
      : order.payment_status === 'PENDING' ? 'UNPAID' : order.payment_status;
    await manager.query('UPDATE sales_orders SET status = $2,payment_status = $3 WHERE id = $1', [order.id, next, payment]);
    await this.addHistory(manager, order.id, next, reason, actor);
  }

  async releaseResources(manager: EntityManager, order: SalesOrder) {
    await this.changeInventory(manager, order.id, null);
    if (order.promotion_id) await this.promotions.transition(manager, order.id, 'RELEASED');
    if (Number(order.points) > 0) {
      await manager.query('UPDATE loyalty_accounts SET held = held - $2 WHERE account_id = $1', [order.account_id, order.points]);
    }
  }

  async changeInventory(manager: EntityManager, orderId: string, deliveryActor: string | null) {
    const lines: { product_id: string; quantity: number }[] = await manager.query(
      `SELECT l.product_id, l.quantity FROM sales_order_lines l
       JOIN inventory_products p ON p.id = l.product_id
       WHERE l.order_id = $1 ORDER BY p.id FOR UPDATE OF p`, [orderId],
    );
    for (const line of lines) {
      const [[stock]] = await manager.query(
        `UPDATE inventory_products SET held = held - $2, on_hand = on_hand - $3
         WHERE id = $1 RETURNING on_hand`,
        [line.product_id, line.quantity, deliveryActor ? line.quantity : 0],
      );
      if (deliveryActor) {
        await manager.query(
          `INSERT INTO inventory_movements(product_id,actor_id,kind,delta,on_hand,reason,sale_order_id)
           VALUES ($1,$2,'SALE',$3,$4,'Quyết toán đơn online',$5)`,
          [line.product_id, deliveryActor, -line.quantity, stock.on_hand, orderId],
        );
      }
    }
  }
}

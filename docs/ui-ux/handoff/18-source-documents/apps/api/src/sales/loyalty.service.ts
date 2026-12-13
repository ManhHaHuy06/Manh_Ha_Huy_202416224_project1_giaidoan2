import { ConflictException, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { PromotionService } from '../promotion/promotion.service';
import { OrderService, SalesOrder } from './order.service';

@Injectable()
export class LoyaltyService {
  constructor(
    private readonly auth: AuthService,
    private readonly orders: OrderService,
    private readonly promotions: PromotionService,
  ) {}

  get(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const [account] = await manager.query(
        'SELECT balance::float8 AS balance,held::float8 AS held,(balance-held)::float8 AS available FROM loyalty_accounts WHERE account_id = $1',
        [actor],
      );
      const entries = await manager.query(
        `SELECT l.order_id AS "orderId",l.kind,l.points::float8 AS points,l.occurred_at AS "occurredAt",o.channel
         FROM sales_point_ledger l JOIN sales_orders o ON o.id=l.order_id WHERE l.account_id = $1 ORDER BY l.occurred_at DESC,l.order_id,l.kind`, [actor],
      );
      const purchases = await manager.query(
        `SELECT id,total::float8 AS total,created_at AS "createdAt",channel
         FROM sales_orders WHERE account_id = $1 AND status = 'COMPLETED' ORDER BY created_at DESC,id`, [actor],
      );
      return { ...account, entries, purchases };
    });
  }

  // The delivery feature must authorize the current assignee in the caller's transaction.
  async completeDelivery(manager: EntityManager, id: string, deliveryActor: string, codReceived?: number) {
    const order = await this.orders.lockOrder(manager, id);
    if (order.status === 'COMPLETED') return;
    if (order.status !== 'SHIPPING') throw new ConflictException('Đơn chưa ở trạng thái đang giao.');
    if (order.method === 'COD') {
      if (codReceived !== Number(order.total)) throw new ConflictException('Số tiền COD chưa đủ hoặc không khớp.');
      await manager.query(
        `INSERT INTO sales_attempts(order_id,amount,outcome,resolved_at)
         VALUES($1,$2,'ACCEPTED',clock_timestamp())`, [id, order.total],
      );
    } else if (order.payment_status !== 'PAID') {
      throw new ConflictException('Đơn trả trước chưa thanh toán.');
    }
    await this.consume(manager, order, deliveryActor, 'DELIVERY_COMPLETED');
  }

  async consume(manager: EntityManager, order: SalesOrder, actor: string, action: string) {
    await this.orders.changeInventory(manager, order.id, actor);
    if (order.promotion_id) await this.promotions.transition(manager, order.id, 'USED');
    if (order.account_id) {
      const earned = Math.floor(Number(order.merchandise_total) / 10000);
      await manager.query(
        'UPDATE loyalty_accounts SET balance = balance - $2 + $3,held = held - $2 WHERE account_id = $1',
        [order.account_id, order.points, earned],
      );
      await manager.query(
        `INSERT INTO sales_point_ledger(order_id,account_id,kind,points)
         SELECT $1,$2,"kind",points FROM (VALUES ('SPEND',$3::bigint),('EARN',$4::bigint)) AS ledger(kind,points)
         WHERE points > 0`, [order.id, order.account_id, order.points, earned],
      );
    }
    await manager.query("UPDATE sales_orders SET status = 'COMPLETED',payment_status = 'PAID' WHERE id = $1", [order.id]);
    await this.orders.addHistory(manager, order.id, 'COMPLETED', action, actor);
  }
}

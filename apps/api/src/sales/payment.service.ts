import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { OrderService } from './order.service';

@Injectable()
export class PaymentService {
  constructor(
    private readonly db: DataSource,
    private readonly auth: AuthService,
    private readonly orders: OrderService,
  ) {}

  start(token: string | undefined, id: string, simulateFailure: boolean) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const order = await this.orders.lockOrder(manager, id, actor);
      if (order.method !== 'PREPAID' || order.status !== 'PENDING_PAYMENT' || await this.orders.expired(manager, order)) {
        throw new ConflictException('Đơn không thể thanh toán hoặc đã hết hạn.');
      }
      const [attempt] = await manager.query(
        `INSERT INTO sales_attempts(order_id,amount,outcome,simulate_failure)
         VALUES ($1,$2,'PENDING',$3) RETURNING id`, [id, order.total, simulateFailure],
      );
      await manager.query("UPDATE sales_orders SET payment_status = 'PENDING' WHERE id = $1", [id]);
      return { id: attempt.id };
    });
  }

  async resolve(orderId: string, attemptId: string) {
    await this.db.transaction(async manager => {
      const order = await this.orders.lockOrder(manager, orderId);
      const [attempt] = await manager.query(
        'SELECT * FROM sales_attempts WHERE id = $1 AND order_id = $2',
        [attemptId, orderId],
      );
      if (!attempt) throw new NotFoundException('Không tìm thấy lần thanh toán.');
      if (attempt.outcome !== 'PENDING') return;
      const expired = await this.orders.expired(manager, order);
      const success = !attempt.simulate_failure && attempt.amount === order.total;
      const accepted = success && order.status === 'PENDING_PAYMENT' && !expired;
      const outcome = accepted ? 'ACCEPTED' : success ? 'EXCESS' : 'FAILED';
      await manager.query(
        'UPDATE sales_attempts SET outcome = $2,resolved_at = clock_timestamp() WHERE id = $1',
        [attempt.id, outcome],
      );
      if (accepted) {
        await manager.query(
          "UPDATE sales_orders SET status = 'READY_FOR_DELIVERY',payment_status = 'PAID' WHERE id = $1", [orderId],
        );
        await this.orders.addHistory(manager, orderId, 'READY_FOR_DELIVERY', 'PAYMENT_ACCEPTED', null);
        return;
      }
      if (order.status === 'PENDING_PAYMENT' && expired) {
        await this.orders.release(manager, order, 'CANCELLED', 'EXPIRE', null);
      } else if (order.status === 'PENDING_PAYMENT') {
        await manager.query(
          `UPDATE sales_orders SET payment_status = 'FAILED' WHERE id = $1
           AND NOT EXISTS (SELECT id FROM sales_attempts WHERE order_id = $1 AND outcome = 'PENDING')`, [orderId],
        );
      }
      if (success) {
        await manager.query(
          "INSERT INTO sales_refunds(attempt_id,amount,status) VALUES ($1,$2,'PENDING')", [attemptId, attempt.amount],
        );
        if (order.status === 'CANCELLED' || order.status === 'DELIVERY_FAILED' || expired && order.status === 'PENDING_PAYMENT') {
          await manager.query(
            `UPDATE sales_orders SET payment_status = 'REFUND_PENDING' WHERE id = $1
             AND payment_status IN ('PENDING','UNPAID','FAILED','REFUNDED')`, [orderId],
          );
        }
      }
      await this.orders.addHistory(manager, orderId,
        expired && order.status === 'PENDING_PAYMENT' ? 'CANCELLED' : order.status,
        success ? 'PAYMENT_EXCESS' : 'PAYMENT_FAILED', null);
    });
  }

  async refund(orderId: string, attemptId: string, simulatedSuccess = true) {
    await this.db.transaction(async manager => {
      const order = await this.orders.lockOrder(manager, orderId);
      const [refund] = await manager.query(
        `SELECT a.outcome FROM sales_refunds r JOIN sales_attempts a ON a.id = r.attempt_id
         WHERE a.order_id = $1 AND r.attempt_id = $2 AND r.status IN ('PENDING','FAILED')
         AND r.next_run_at <= clock_timestamp()`, [orderId, attemptId],
      );
      if (!refund) return;
      const status = simulatedSuccess ? 'SUCCEEDED' : 'FAILED';
      await manager.query(
        `UPDATE sales_refunds SET status = $2, tries = tries + 1,
          next_run_at = clock_timestamp() + interval '30 seconds',
          resolved_at = CASE WHEN $2 = 'SUCCEEDED' THEN clock_timestamp() END WHERE attempt_id = $1`,
        [attemptId, status],
      );
      if (order.channel === 'ONLINE' && order.payment_status !== 'PAID') {
        const [{ aggregate }] = await manager.query(
          `SELECT CASE
            WHEN bool_or(r.status = 'PENDING') THEN 'REFUND_PENDING'
            WHEN bool_or(r.status = 'FAILED') THEN 'REFUND_FAILED'
            ELSE 'REFUNDED' END AS aggregate
           FROM sales_refunds r JOIN sales_attempts a ON a.id = r.attempt_id WHERE a.order_id = $1`, [orderId],
        );
        await manager.query('UPDATE sales_orders SET payment_status = $2 WHERE id = $1', [orderId, aggregate]);
      }
      await this.orders.addHistory(manager, orderId, order.status, simulatedSuccess ? 'REFUND_SUCCEEDED' : 'REFUND_FAILED', null);
    });
  }
}

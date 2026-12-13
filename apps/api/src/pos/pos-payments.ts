import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { LoyaltyService } from '../sales/loyalty.service';
import { OrderService, SalesOrder } from '../sales/order.service';

interface PosAttempt extends SalesOrder {
  cashier_id: string;
  pos_sale_id: string;
}

@Injectable()
export class PosPayments {
  constructor(
    private readonly db: DataSource,
    private readonly auth: AuthService,
    private readonly orders: OrderService,
    private readonly loyalty: LoyaltyService,
  ) {}

  async lock(manager: EntityManager, id: string, cashier?: string): Promise<PosAttempt> {
    const [attempt] = await manager.query(
      `SELECT o.*,s.cashier_id FROM sales_orders o JOIN pos_sales s ON s.id=o.pos_sale_id
       WHERE o.id=$1 AND o.channel='POS' AND ($2::uuid IS NULL OR s.cashier_id=$2) FOR UPDATE OF o`,
      [id, cashier ?? null],
    );
    if (!attempt) throw new NotFoundException('Không tìm thấy lần thu.');
    return attempt;
  }

  async settle(manager: EntityManager, attempt: PosAttempt, createReceipt: boolean) {
    if (createReceipt) {
      await manager.query(
        `INSERT INTO sales_attempts(order_id,amount,outcome,resolved_at)
         VALUES ($1,$2,'ACCEPTED',clock_timestamp())`, [attempt.id, attempt.total],
      );
    }
    await this.loyalty.consume(manager, attempt, attempt.cashier_id, 'POS_COMPLETED');
    const [invoice] = await manager.query(
      'INSERT INTO pos_invoices(sale_id,order_id) VALUES ($1,$2) RETURNING id', [attempt.pos_sale_id, attempt.id],
    );
    return invoice.id as string;
  }

  private async uncollected(manager: EntityManager, attempt: PosAttempt) {
    await this.orders.releaseResources(manager, attempt);
    await manager.query("UPDATE sales_orders SET status='CANCELLED',payment_status='FAILED' WHERE id=$1", [attempt.id]);
    await this.orders.addHistory(manager, attempt.id, 'CANCELLED', 'POS_UNCOLLECTED', attempt.cashier_id);
  }

  cash(token: string | undefined, id: string, received: number) {
    return this.auth.authorizedTransaction(token, 'CASHIER', async (manager, actor) => {
      const attempt = await this.lock(manager, id, actor);
      const total = Number(attempt.total);
      if (attempt.method !== 'CASH') throw new ConflictException('Lần thu này dùng chuyển khoản mô phỏng.');
      if (received === 0 && attempt.status === 'CANCELLED') return { status: 'CANCELLED' };
      if (received === total && attempt.status === 'COMPLETED') {
        const [invoice] = await manager.query('SELECT id FROM pos_invoices WHERE order_id=$1', [id]);
        return { status: 'COMPLETED', invoiceId: invoice.id };
      }
      if (attempt.status !== 'PENDING_PAYMENT') throw new ConflictException('Lần thu đã kết thúc.');
      await manager.query(
        'INSERT INTO pos_cash_reports(order_id,received) VALUES ($1,$2) ON CONFLICT DO NOTHING', [id,received],
      );
      if (received === 0) {
        await this.uncollected(manager, attempt);
        return { status: 'CANCELLED' };
      }
      if (received !== total) {
        await this.markReview(manager, attempt);
        return { status: 'PENDING_PAYMENT', paymentStatus: 'RECONCILIATION' };
      }
      return { status: 'COMPLETED', invoiceId: await this.settle(manager, attempt, true) };
    });
  }

  simulate(token: string | undefined, id: string, success: boolean) {
    return this.auth.authorizedTransaction(token, 'CASHIER', async (manager, actor) => {
      const attempt = await this.lock(manager, id, actor);
      if (attempt.method !== 'TRANSFER' || attempt.status !== 'PENDING_PAYMENT') {
        throw new ConflictException('Chỉ mô phỏng kết quả của lần chuyển khoản đang mở.');
      }
      if ((await manager.query('SELECT id FROM pos_transfer_events WHERE order_id=$1 LIMIT 1', [id])).length) {
        throw new ConflictException('Lần chuyển khoản đã có kết quả mô phỏng.');
      }
      await this.queueTransfer(manager, id, success);
      return { status: 'PENDING_PAYMENT' };
    });
  }

  queueTransfer(manager: EntityManager, id: string, success: boolean) {
    return manager.query(
      'INSERT INTO pos_transfer_events(order_id,success) VALUES ($1,$2) ON CONFLICT (order_id,success) DO NOTHING',
      [id, success],
    );
  }

  private async markReview(manager: EntityManager, attempt: PosAttempt) {
    if (attempt.payment_status === 'RECONCILIATION') return;
    await manager.query("UPDATE sales_orders SET payment_status='RECONCILIATION' WHERE id=$1", [attempt.id]);
    await this.orders.addHistory(manager, attempt.id, 'PENDING_PAYMENT', 'POS_RECONCILIATION', null);
  }

  async expire(id: string) {
    await this.db.transaction(async manager => {
      const attempt = await this.lock(manager, id);
      if (attempt.status === 'PENDING_PAYMENT' && await this.orders.expired(manager, attempt)) {
        await this.markReview(manager, attempt);
      }
    });
  }

  async processEvent(id: string, eventId: string) {
    await this.db.transaction(async manager => {
      // Match the cashier -> order lock order used by the POS HTTP commands.
      await manager.query(
        `SELECT a.id FROM accounts a JOIN pos_sales s ON s.cashier_id=a.id
         JOIN sales_orders o ON o.pos_sale_id=s.id WHERE o.id=$1 FOR UPDATE OF a`, [id],
      );
      const attempt = await this.lock(manager, id);
      const [event] = await manager.query(
        `SELECT success FROM pos_transfer_events
         WHERE id=$1 AND order_id=$2 AND processed_at IS NULL AND available_at <= clock_timestamp()`, [eventId, id],
      );
      if (!event || attempt.method !== 'TRANSFER') return;

      if (attempt.status === 'PENDING_PAYMENT') {
        if (event.success) await this.settle(manager, attempt, true);
        else await this.uncollected(manager, attempt);
      } else if (event.success && attempt.status === 'CANCELLED') {
        const [receipt] = await manager.query(
          `INSERT INTO sales_attempts(order_id,amount,outcome,resolved_at)
           VALUES($1,$2,'EXCESS',clock_timestamp()) RETURNING id`, [id, attempt.total],
        );
        await manager.query(
          "INSERT INTO sales_refunds(attempt_id,amount,status) VALUES ($1,$2,'PENDING')", [receipt.id, attempt.total],
        );
        await this.orders.addHistory(manager, id, 'CANCELLED', 'POS_LATE_RECEIPT', null);
      }
      await manager.query('UPDATE pos_transfer_events SET processed_at=clock_timestamp() WHERE id=$1', [eventId]);
    });
  }

  async tick() {
    const due = await this.db.query(
      `SELECT id FROM sales_orders WHERE channel='POS' AND status='PENDING_PAYMENT'
       AND payment_status='PENDING' AND deadline <= clock_timestamp() ORDER BY deadline,id LIMIT 100`,
    );
    for (const { id } of due) await this.expire(id);
    const events = await this.db.query(
      `SELECT id,order_id FROM pos_transfer_events WHERE processed_at IS NULL
       AND available_at <= clock_timestamp() ORDER BY available_at,id LIMIT 100`,
    );
    for (const event of events) await this.processEvent(event.order_id, event.id);
  }
}

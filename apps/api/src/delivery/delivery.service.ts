import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { LoyaltyService } from '../sales/loyalty.service';
import { OrderService } from '../sales/order.service';

interface Assignment {
  id: string;
  order_id: string;
  started_at: Date | null;
  attempt: number | null;
  outcome: 'RETURNED' | 'DELIVERED' | 'FAILED' | null;
}

@Injectable()
export class DeliveryService {
  constructor(
    private readonly auth: AuthService,
    private readonly orders: OrderService,
    private readonly loyalty: LoyaltyService,
  ) {}

  queue(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'DELIVERY_STAFF', manager => manager.query(
      `SELECT id AS "orderId", recipient->>'ward' AS ward,
        CASE WHEN method = 'COD' THEN total::float8 END AS "codDue"
       FROM sales_orders WHERE status = 'READY_FOR_DELIVERY' ORDER BY created_at,id`,
    ));
  }

  assigned(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'DELIVERY_STAFF', (manager, actor) => manager.query(
      `SELECT d.id, d.order_id AS "orderId", o.status, o.method, o.recipient, d.attempt,
        o.total::float8 AS total, d.assigned_at AS "assignedAt", d.started_at AS "startedAt"
       FROM delivery_assignments d JOIN sales_orders o ON o.id = d.order_id
       WHERE d.staff_id = $1 AND d.closed_at IS NULL ORDER BY d.assigned_at,d.id`, [actor],
    ));
  }

  history(token: string | undefined) {
    return this.auth.authorizedTransaction(token, 'DELIVERY_STAFF', (manager, actor) => manager.query(
      `SELECT id, order_id AS "orderId", attempt, outcome, reason, assigned_at AS "assignedAt",
        started_at AS "startedAt", closed_at AS "closedAt", stock_returned_at AS "stockReturnedAt"
       FROM delivery_assignments WHERE staff_id = $1 AND closed_at IS NOT NULL
       ORDER BY closed_at DESC,id`, [actor],
    ));
  }

  claim(token: string | undefined, orderId: string) {
    return this.auth.authorizedTransaction(token, 'DELIVERY_STAFF', async (manager, actor) => {
      const order = await this.orders.lockOrder(manager, orderId);
      if (order.status !== 'READY_FOR_DELIVERY') throw new ConflictException('Đơn không còn chờ nhận giao.');
      await manager.query(
        "INSERT INTO staff_open_work(kind,work_id,account_id) VALUES ('DELIVERY',$1,$2)", [orderId, actor],
      );
      const [assignment] = await manager.query(
        'INSERT INTO delivery_assignments(order_id,staff_id) VALUES ($1,$2) RETURNING id', [orderId, actor],
      );
      await this.transition(manager, orderId, actor, 'ASSIGNED', 'DELIVERY_CLAIMED');
      return { id: assignment.id, status: 'ASSIGNED' };
    });
  }

  private async assignment(manager: EntityManager, id: string, actor: string): Promise<Assignment> {
    const [assignment] = await manager.query(
      'SELECT id,order_id,started_at,attempt,outcome FROM delivery_assignments WHERE id=$1 AND staff_id=$2',
      [id, actor],
    );
    if (!assignment) throw new NotFoundException('Không tìm thấy lần phân công.');
    return assignment;
  }

  private withAssignment<T>(
    token: string | undefined, id: string,
    action: (manager: EntityManager, actor: string, assignment: Assignment, order: Awaited<ReturnType<OrderService['lockOrder']>>) => Promise<T>,
  ) {
    return this.auth.authorizedTransaction(token, 'DELIVERY_STAFF', async (manager, actor) => {
      const existing = await this.assignment(manager, id, actor);
      const order = await this.orders.lockOrder(manager, existing.order_id);
      return action(manager, actor, await this.assignment(manager, id, actor), order);
    });
  }

  private async transition(manager: EntityManager, orderId: string, actor: string, status: string, action: string) {
    await manager.query('UPDATE sales_orders SET status=$2 WHERE id=$1', [orderId, status]);
    await this.orders.addHistory(manager, orderId, status, action, actor);
  }

  private async close(
    manager: EntityManager, assignment: Assignment, outcome: 'RETURNED' | 'DELIVERED' | 'FAILED', reason?: string,
  ) {
    await manager.query(
      `UPDATE delivery_assignments SET outcome=$2,reason=$3,closed_at=clock_timestamp(),
        stock_returned_at=CASE WHEN $2='FAILED' THEN clock_timestamp() END WHERE id=$1`,
      [assignment.id, outcome, reason ?? null],
    );
    await manager.query("DELETE FROM staff_open_work WHERE kind='DELIVERY' AND work_id=$1", [assignment.order_id]);
  }

  start(token: string | undefined, id: string) {
    return this.withAssignment(token, id, async (manager, actor, assignment, order) => {
      if (assignment.outcome || order.status !== 'ASSIGNED') throw new ConflictException('Đơn chưa thể bắt đầu giao.');
      const [{ previous }] = await manager.query(
        'SELECT coalesce(max(attempt),0) AS previous FROM delivery_assignments WHERE order_id=$1', [order.id],
      );
      const attempt = previous + 1;
      if (attempt > 2) throw new ConflictException('Đơn đã hết số lần giao.');
      await manager.query(
        'UPDATE delivery_assignments SET attempt=$2,started_at=clock_timestamp() WHERE id=$1', [id, attempt],
      );
      await this.transition(manager, order.id, actor, 'SHIPPING', 'DELIVERY_STARTED');
      return { status: 'SHIPPING', attempt };
    });
  }

  returnOrder(token: string | undefined, id: string, reason: string) {
    return this.withAssignment(token, id, async (manager, actor, assignment, order) => {
      if (assignment.outcome || order.status !== 'ASSIGNED') throw new ConflictException('Chỉ trả được đơn chưa bắt đầu giao.');
      await this.close(manager, assignment, 'RETURNED', reason);
      await this.transition(manager, order.id, actor, 'READY_FOR_DELIVERY', 'DELIVERY_RETURNED');
      return { status: 'READY_FOR_DELIVERY' };
    });
  }

  complete(token: string | undefined, id: string, codReceived?: number) {
    return this.withAssignment(token, id, async (manager, actor, assignment, order) => {
      if (assignment.outcome === 'DELIVERED') {
        if (order.method === 'COD' && codReceived !== Number(order.total)) {
          throw new ConflictException('Số tiền COD chưa đủ hoặc không khớp.');
        }
        return { status: 'COMPLETED' };
      }
      if (assignment.outcome || order.status !== 'SHIPPING') throw new ConflictException('Đơn chưa ở trạng thái đang giao.');
      await this.loyalty.completeDelivery(manager, order.id, actor, codReceived);
      await this.close(manager, assignment, 'DELIVERED');
      return { status: 'COMPLETED' };
    });
  }

  fail(token: string | undefined, id: string, reason: string, stockReturned: boolean) {
    return this.withAssignment(token, id, async (manager, actor, assignment, order) => {
      if (assignment.outcome || order.status !== 'SHIPPING') throw new ConflictException('Đơn chưa ở trạng thái đang giao.');
      if (!stockReturned) throw new ConflictException('Chỉ xác nhận giao thất bại khi hàng đã về kho.');
      const status = assignment.attempt === 1 ? 'READY_FOR_DELIVERY' : 'DELIVERY_FAILED';
      if (status === 'READY_FOR_DELIVERY') {
        await this.transition(manager, order.id, actor, status, 'DELIVERY_RETRY');
      } else {
        await this.orders.release(manager, order, status, 'DELIVERY_FAILED', actor);
      }
      await this.close(manager, assignment, 'FAILED', reason);
      return { status };
    });
  }
}

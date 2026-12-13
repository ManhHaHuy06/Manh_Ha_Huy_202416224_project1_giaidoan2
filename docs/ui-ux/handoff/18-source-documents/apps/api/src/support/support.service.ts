import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { queueLock } from './support-dispatcher';

type SupportRole = 'CUSTOMER' | 'SUPPORT_STAFF' | 'SUPPORT_MANAGER';
type Status = 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';
type Transition = 'wait' | 'resolve' | 'reopen' | 'close';

interface Ticket {
  id: string;
  assignee_id: string | null;
  customer_id: string;
  status: Status;
}

const projection = `t.id,t.subject,t.category,t.status,t.customer_id AS "customerId",
  t.assignee_id AS "assigneeId",t.order_id AS "orderId",t.created_at AS "createdAt"`;
const scope = `($2='SUPPORT_MANAGER' OR ($2='CUSTOMER' AND t.customer_id=$1)
  OR ($2='SUPPORT_STAFF' AND t.assignee_id=$1))`;

@Injectable()
export class SupportService {
  constructor(private readonly auth: AuthService) {}

  private async access<T>(
    token: string | undefined,
    action: (manager: EntityManager, actor: string, role: SupportRole) => Promise<T>,
  ) {
    const { role } = await this.auth.me(token);
    if (role !== 'CUSTOMER' && role !== 'SUPPORT_STAFF' && role !== 'SUPPORT_MANAGER') {
      throw new ForbiddenException('Bạn không có quyền truy cập hỗ trợ.');
    }
    return this.auth.authorizedTransaction(token, role, (manager, actor) => action(manager, actor, role));
  }

  list(token: string | undefined) {
    return this.access(token, (manager, actor, role) => manager.query(
      `SELECT ${projection} FROM support_tickets t WHERE ${scope} ORDER BY t.created_at DESC,t.id`, [actor,role],
    ));
  }

  detail(token: string | undefined, id: string) {
    return this.access(token, async (manager, actor, role) => {
      const [ticket] = await manager.query(
        `SELECT ${projection},t.resolution,t.resolved_at AS "resolvedAt",t.closed_at AS "closedAt"
         FROM support_tickets t WHERE ${scope} AND t.id=$3 FOR SHARE OF t`, [actor,role,id],
      );
      if (!ticket) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ.');
      const messages = await manager.query(
        `SELECT m.id,m.body,m.sender_id AS "senderId",a.name AS sender,
          CASE WHEN m.sender_id=$2 THEN 'CUSTOMER' ELSE 'SUPPORT_STAFF' END AS "senderRole",
          m.created_at AS "createdAt" FROM support_messages m JOIN accounts a ON a.id=m.sender_id
         WHERE m.ticket_id=$1 ORDER BY m.id`, [id,ticket.customerId],
      );
      const history = await manager.query(
        `SELECT h.id,h.action,h.status,h.actor_id AS "actorId",h.from_assignee AS "fromAssignee",
          h.to_assignee AS "toAssignee",h.note,h.created_at AS "createdAt",
          previous.name AS "fromName", next.name AS "toName"
         FROM support_history h LEFT JOIN accounts previous ON previous.id=h.from_assignee
         LEFT JOIN accounts next ON next.id=h.to_assignee WHERE h.ticket_id=$1 ORDER BY h.id`, [id],
      );
      return { ...ticket, messages, history };
    });
  }

  create(token: string | undefined, input: { subject: string; category: string; message: string; orderId?: string }) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      await queueLock(manager);
      if (input.orderId) {
        const [order] = await manager.query(
          `SELECT id FROM sales_orders WHERE id=$1 AND account_id=$2 AND (channel='ONLINE' OR status='COMPLETED')`,
          [input.orderId,actor],
        );
        if (!order) throw new NotFoundException('Không tìm thấy đơn hàng của bạn.');
      }
      const [ticket] = await manager.query(
        `INSERT INTO support_tickets(customer_id,order_id,subject,category,status)
         VALUES($1,$2,$3,$4,'OPEN') RETURNING id,status`, [actor,input.orderId ?? null,input.subject,input.category],
      );
      await this.addMessage(manager,ticket.id,actor,input.message);
      await this.audit(manager,ticket.id,actor,'CREATED','OPEN');
      return ticket;
    });
  }

  private async lock(manager: EntityManager, id: string): Promise<Ticket> {
    const [ticket] = await manager.query('SELECT * FROM support_tickets WHERE id=$1 FOR UPDATE', [id]);
    if (!ticket) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ.');
    return ticket;
  }

  private requireParty(ticket: Ticket, role: SupportRole, actor: string) {
    if (role === 'SUPPORT_MANAGER') throw new ForbiddenException('Quản lý chỉ xem nội dung hỗ trợ.');
    if ((role === 'CUSTOMER' && ticket.customer_id !== actor) ||
        (role === 'SUPPORT_STAFF' && ticket.assignee_id !== actor)) {
      throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ.');
    }
  }

  private async audit(
    manager: EntityManager, id: string, actor: string, action: string, status: Status, note?: string,
  ) {
    await manager.query(
      'INSERT INTO support_history(ticket_id,actor_id,action,status,note) VALUES($1,$2,$3,$4,$5)',
      [id,actor,action,status,note ?? null],
    );
  }

  private async addMessage(manager: EntityManager, id: string, actor: string, body: string) {
    const [message] = await manager.query(
      `INSERT INTO support_messages(ticket_id,sender_id,body) VALUES($1,$2,$3)
       RETURNING id,body,created_at AS "createdAt"`, [id,actor,body],
    );
    return message;
  }

  send(token: string | undefined, id: string, text: string) {
    return this.access(token, async (manager, actor, role) => {
      const ticket = await this.lock(manager,id);
      this.requireParty(ticket,role,actor);
      if (ticket.status === 'CLOSED') throw new ConflictException('Yêu cầu hỗ trợ đã đóng.');
      const message = await this.addMessage(manager,id,actor,text);
      if (role === 'CUSTOMER' && ticket.status === 'WAITING_CUSTOMER') {
        await manager.query("UPDATE support_tickets SET status='IN_PROGRESS' WHERE id=$1", [id]);
        await this.audit(manager,id,actor,'CUSTOMER_REPLIED','IN_PROGRESS');
      }
      return message;
    });
  }

  transition(token: string | undefined, id: string, action: Transition, result?: string) {
    const role = action === 'close' || action === 'reopen' ? 'CUSTOMER' : 'SUPPORT_STAFF';
    return this.auth.authorizedTransaction(token,role,async (manager,actor) => {
      if (action === 'close') await queueLock(manager);
      const ticket = await this.lock(manager,id);
      this.requireParty(ticket,role,actor);
      const allowed = {
        wait: ['IN_PROGRESS'], resolve: ['IN_PROGRESS','WAITING_CUSTOMER'],
        reopen: ['RESOLVED'], close: ['RESOLVED'],
      };
      if (!allowed[action].includes(ticket.status)) throw new ConflictException('Không thể cập nhật ở trạng thái hiện tại.');
      const next: Record<Transition, Status> = {
        wait:'WAITING_CUSTOMER', resolve:'RESOLVED', reopen:'IN_PROGRESS', close:'CLOSED',
      };
      const status = next[action];
      await manager.query(
        `UPDATE support_tickets SET status=$2,
           resolution=CASE WHEN $2='RESOLVED' THEN $3 ELSE resolution END,
           resolved_by=CASE WHEN $2='RESOLVED' THEN $4 ELSE resolved_by END,
           resolved_at=CASE WHEN $2='RESOLVED' THEN clock_timestamp() ELSE resolved_at END,
           closed_at=CASE WHEN $2='CLOSED' THEN clock_timestamp() ELSE NULL END WHERE id=$1`,
        [id,status,result ?? null,actor],
      );
      if (action === 'close') await manager.query("DELETE FROM staff_open_work WHERE kind='SUPPORT' AND work_id=$1", [id]);
      await this.audit(manager,id,actor,action.toUpperCase(),status,result);
      return { status };
    });
  }

  availability(token: string | undefined) {
    return this.auth.authorizedTransaction(token,'SUPPORT_STAFF',async (manager,actor) => {
      const [state] = await manager.query('SELECT support_available AS available FROM accounts WHERE id=$1', [actor]);
      return state;
    });
  }

  setAvailability(token: string | undefined, available: boolean) {
    return this.auth.authorizedTransaction(token,'SUPPORT_STAFF',async (manager,actor) => {
      await manager.query('UPDATE accounts SET support_available=$2 WHERE id=$1', [actor,available]);
      return { available };
    });
  }

  recipients(token: string | undefined) {
    return this.auth.authorizedTransaction(token,'SUPPORT_MANAGER',manager => manager.query(
      `SELECT id,name,identifier AS code FROM accounts WHERE role='SUPPORT_STAFF' AND status='ACTIVE'
       AND support_available ORDER BY identifier`,
    ));
  }

  transfer(token: string | undefined, id: string, target: string) {
    return this.auth.authorizedTransaction(token,'SUPPORT_MANAGER',async (manager,actor) => {
      await queueLock(manager);
      const [current] = await manager.query('SELECT assignee_id FROM support_tickets WHERE id=$1',[id]);
      if (!current) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ.');
      if (!current.assignee_id || current.assignee_id === target) {
        throw new ConflictException('Cần chuyển một yêu cầu đã phân công cho nhân viên khác.');
      }
      await manager.query('SELECT id FROM accounts WHERE id=ANY($1::uuid[]) ORDER BY id FOR UPDATE', [[current.assignee_id,target]]);
      const [recipient] = await manager.query(
        "SELECT id FROM accounts WHERE id=$1 AND role='SUPPORT_STAFF' AND status='ACTIVE' AND support_available", [target],
      );
      if (!recipient) throw new ConflictException('Người nhận phải đang hoạt động và bật nhận việc.');
      const ticket = await this.lock(manager,id);
      if (ticket.status === 'CLOSED' || ticket.status === 'OPEN') {
        throw new ConflictException('Không thể chuyển giao ở trạng thái hiện tại.');
      }
      await manager.query('UPDATE support_tickets SET assignee_id=$2 WHERE id=$1', [id,target]);
      await manager.query("UPDATE staff_open_work SET account_id=$2 WHERE kind='SUPPORT' AND work_id=$1", [id,target]);
      await manager.query('UPDATE accounts SET support_last_assigned_at=clock_timestamp() WHERE id=$1', [target]);
      await manager.query(
        `INSERT INTO support_history(ticket_id,actor_id,action,status,from_assignee,to_assignee)
         VALUES($1,$2,'TRANSFERRED',$3,$4,$5)`, [id,actor,ticket.status,ticket.assignee_id,target],
      );
      return { status:ticket.status, assigneeId:target };
    });
  }
}

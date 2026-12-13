import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';

export function queueLock(manager: EntityManager) {
  return manager.query('SELECT pg_advisory_xact_lock(60212,8)');
}

@Injectable()
export class SupportDispatcher {
  constructor(private readonly db: DataSource) {}

  async drain() {
    for (let count = 0; count < 100; count++) {
      const assigned = await this.db.transaction(async manager => {
        await queueLock(manager);
        const [ticket] = await manager.query(
          "SELECT id FROM support_tickets WHERE status='OPEN' ORDER BY created_at,id LIMIT 1",
        );
        if (!ticket) return false;

        const blocked: string[] = [];
        for (;;) {
          const [candidate] = await manager.query(
            `SELECT a.id FROM accounts a WHERE a.role='SUPPORT_STAFF' AND a.status='ACTIVE'
             AND a.support_available AND NOT (a.id=ANY($1::uuid[]))
             ORDER BY (SELECT count(*) FROM staff_open_work w WHERE w.kind='SUPPORT' AND w.account_id=a.id),
               a.support_last_assigned_at NULLS FIRST,a.identifier,a.id LIMIT 1`, [blocked],
          );
          if (!candidate) return false;
          const [staff] = await manager.query(
            "SELECT id FROM accounts WHERE id=$1 AND role='SUPPORT_STAFF' AND status='ACTIVE' AND support_available FOR UPDATE",
            [candidate.id],
          );
          if (!staff) {
            blocked.push(candidate.id);
            continue;
          }
          await manager.query("UPDATE support_tickets SET status='IN_PROGRESS',assignee_id=$2 WHERE id=$1", [ticket.id,staff.id]);
          await manager.query("INSERT INTO staff_open_work(kind,work_id,account_id) VALUES('SUPPORT',$1,$2)", [ticket.id,staff.id]);
          await manager.query('UPDATE accounts SET support_last_assigned_at=clock_timestamp() WHERE id=$1', [staff.id]);
          await manager.query(
            `INSERT INTO support_history(ticket_id,action,status,to_assignee)
             VALUES($1,'ASSIGNED','IN_PROGRESS',$2)`, [ticket.id,staff.id],
          );
          return true;
        }
      });
      if (!assigned) return;
    }
  }
}

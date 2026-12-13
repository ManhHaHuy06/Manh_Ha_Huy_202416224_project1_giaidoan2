import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { AuthService } from '../auth/auth.service';

export enum ReviewKind {
  Orders = 'orders',
  Tickets = 'tickets',
}

const sources = {
  [ReviewKind.Orders]: {
    table: 'order_reviews',
    key: 'order_id',
    from: 'sales_orders s',
    owner: 's.account_id',
    finished: `CASE WHEN s.status='COMPLETED' THEN
      (SELECT min(h.occurred_at) FROM sales_order_history h WHERE h.order_id=s.id
       AND h.action IN ('DELIVERY_COMPLETED','POS_COMPLETED') AND h.status='COMPLETED')
      END`,
    internalBody: 'NULL::text AS subject,s.channel,NULL::uuid AS "resolverId"',
    internalScope: `EXISTS (SELECT 1 FROM support_tickets t WHERE t.order_id=s.id
      AND t.customer_id=s.account_id AND t.assignee_id=$1)`,
  },
  [ReviewKind.Tickets]: {
    table: 'support_reviews',
    key: 'ticket_id',
    from: 'support_tickets s',
    owner: 's.customer_id',
    finished: "CASE WHEN s.status='CLOSED' THEN s.closed_at END",
    internalBody: 's.subject,NULL::text AS channel,s.resolved_by AS "resolverId"',
    internalScope: "s.status='CLOSED' AND s.assignee_id=$1",
  },
};

const windowPredicate = "source.finished_at <= clock.now AND clock.now < source.finished_at + interval '720 hours'";

@Injectable()
export class ReviewService {
  constructor(private readonly auth: AuthService) {}

  private sourceSql(kind: ReviewKind) {
    const rule = sources[kind];
    return `SELECT s.id,${rule.finished} AS finished_at FROM ${rule.from} WHERE s.id=$2 AND ${rule.owner}=$1`;
  }

  private async ownRecord(manager: EntityManager, kind: ReviewKind, id: string, actor: string) {
    const { table,key } = sources[kind];
    const [row] = await manager.query(
      `WITH source AS (${this.sourceSql(kind)}), clock AS (SELECT clock_timestamp() AS now)
       SELECT source.id, source.finished_at + interval '720 hours' AS deadline,
        coalesce(${windowPredicate},false) AND r.${key} IS NULL AS eligible,
        r.stars,r.comment,r.created_at AS "createdAt"
       FROM source CROSS JOIN clock LEFT JOIN ${table} r ON r.${key}=source.id`, [actor,id],
    );
    if (!row) throw new NotFoundException('Không tìm thấy đơn hoặc yêu cầu hỗ trợ của bạn.');
    const { stars, comment, createdAt, ...source } = row;
    return { ...source, review: stars === null ? null : { stars, comment, createdAt } };
  }

  own(token: string | undefined, kind: ReviewKind, id: string) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', (manager,actor) =>
      this.ownRecord(manager,kind,id,actor));
  }

  create(token: string | undefined, kind: ReviewKind, id: string, stars: number, comment?: string) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager,actor) => {
      const { table,key } = sources[kind];
      const [review] = await manager.query(
        `WITH source AS (${this.sourceSql(kind)}), clock AS (SELECT clock_timestamp() AS now)
         INSERT INTO ${table}(${key},stars,comment,created_at)
         SELECT source.id,$3,$4,clock.now FROM source CROSS JOIN clock WHERE ${windowPredicate}
         ON CONFLICT (${key}) DO NOTHING RETURNING stars,comment,created_at AS "createdAt"`,
        [actor,id,stars,comment || null],
      );
      if (review) return review;
      const result = await this.ownRecord(manager,kind,id,actor);
      if (result.review) throw new ConflictException('Bạn đã gửi đánh giá cho mục này.');
      throw new ConflictException('Mục này chưa đủ điều kiện hoặc đã hết hạn đánh giá.');
    });
  }

  async internal(token: string | undefined, kind: ReviewKind, offset: number, id?: string) {
    const { role } = await this.auth.me(token);
    if (role !== 'SUPPORT_STAFF' && role !== 'SUPPORT_MANAGER') {
      throw new ForbiddenException('Bạn không có quyền tra cứu phản hồi nội bộ.');
    }
    return this.auth.authorizedTransaction(token, role, async (manager,actor) => {
      const rule = sources[kind];
      const rows = await manager.query(
        `SELECT s.id,r.stars,r.comment,r.created_at AS "createdAt",${rule.internalBody}
         FROM ${rule.table} r JOIN ${rule.from} ON s.id=r.${rule.key}
         WHERE ($2::text='SUPPORT_MANAGER' OR (${rule.internalScope}))
           AND ($3::uuid IS NULL OR s.id=$3)
         ORDER BY r.created_at DESC,s.id OFFSET $4 LIMIT 50`,
        [actor,role,id ?? null,offset],
      );
      if (!id) return rows;
      if (!rows.length) throw new NotFoundException('Không tìm thấy đánh giá trong phạm vi được phép.');
      return rows[0];
    });
  }
}

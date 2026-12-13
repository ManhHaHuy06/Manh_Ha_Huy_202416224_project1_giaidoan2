import { MigrationInterface, QueryRunner } from 'typeorm';

export class Reviews1766448000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE order_reviews (
        order_id uuid PRIMARY KEY REFERENCES sales_orders(id) ON DELETE CASCADE,
        stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
        comment text CHECK (comment IS NULL OR char_length(comment) BETWEEN 1 AND 2000),
        created_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE TABLE support_reviews (
        ticket_id uuid PRIMARY KEY REFERENCES support_tickets(id) ON DELETE CASCADE,
        stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
        comment text CHECK (comment IS NULL OR char_length(comment) BETWEEN 1 AND 2000),
        created_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX order_reviews_recent ON order_reviews(created_at DESC,order_id);
      CREATE INDEX support_reviews_recent ON support_reviews(created_at DESC,ticket_id);
      CREATE INDEX support_linked_review_scope ON support_tickets(order_id,assignee_id)
        WHERE order_id IS NOT NULL;
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP INDEX support_linked_review_scope; DROP TABLE support_reviews,order_reviews');
  }
}

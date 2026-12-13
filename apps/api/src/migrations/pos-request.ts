import { MigrationInterface, QueryRunner } from 'typeorm';

export class PosRequest1766275200000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE pos_attempt_requests (
        cashier_id uuid NOT NULL REFERENCES accounts(id),
        request_id uuid NOT NULL,
        order_id uuid NOT NULL UNIQUE REFERENCES sales_orders(id) ON DELETE CASCADE,
        PRIMARY KEY (cashier_id, request_id)
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE pos_attempt_requests');
  }
}

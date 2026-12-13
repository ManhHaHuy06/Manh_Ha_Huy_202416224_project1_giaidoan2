import { MigrationInterface, QueryRunner } from 'typeorm';

export class SalesPointRange1766016000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE sales_attempts ADD COLUMN IF NOT EXISTS simulate_failure boolean NOT NULL DEFAULT false;
      ALTER TABLE loyalty_accounts ALTER COLUMN balance TYPE bigint, ALTER COLUMN held TYPE bigint;
      ALTER TABLE sales_orders ALTER COLUMN points TYPE bigint;
      ALTER TABLE sales_point_ledger ALTER COLUMN points TYPE bigint;
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE sales_point_ledger ALTER COLUMN points TYPE integer;
      ALTER TABLE sales_orders ALTER COLUMN points TYPE integer;
      ALTER TABLE loyalty_accounts ALTER COLUMN held TYPE integer, ALTER COLUMN balance TYPE integer;
    `);
  }
}

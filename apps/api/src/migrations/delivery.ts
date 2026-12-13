import { MigrationInterface, QueryRunner } from 'typeorm';

export class Delivery1766102400000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE delivery_assignments (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        staff_id uuid NOT NULL REFERENCES accounts(id),
        assigned_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        started_at timestamptz,
        attempt integer CHECK (attempt IN (1, 2)),
        closed_at timestamptz,
        outcome text CHECK (outcome IN ('RETURNED','DELIVERED','FAILED')),
        reason text,
        stock_returned_at timestamptz,
        CHECK ((started_at IS NULL) = (attempt IS NULL)),
        CHECK ((closed_at IS NULL) = (outcome IS NULL)),
        CHECK (outcome IS NULL OR ((outcome = 'RETURNED') = (started_at IS NULL))),
        CHECK ((coalesce(outcome,'') = 'FAILED') = (stock_returned_at IS NOT NULL)),
        CHECK ((coalesce(outcome,'') IN ('RETURNED','FAILED')) = (reason IS NOT NULL)),
        CHECK (reason IS NULL OR btrim(reason) <> ''),
        UNIQUE (order_id, attempt)
      );
      CREATE UNIQUE INDEX delivery_one_open ON delivery_assignments(order_id) WHERE closed_at IS NULL;
      CREATE INDEX delivery_staff_history ON delivery_assignments(staff_id, assigned_at DESC, id);
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE delivery_assignments');
  }
}

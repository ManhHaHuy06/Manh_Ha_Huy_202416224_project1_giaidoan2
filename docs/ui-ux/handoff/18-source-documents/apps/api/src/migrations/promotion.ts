import { MigrationInterface, QueryRunner } from 'typeorm';

export class Promotion1765843200000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE promotions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL CHECK (btrim(name) <> ''),
        active boolean NOT NULL DEFAULT false,
        kind text NOT NULL CHECK (kind IN ('FIXED','PERCENT')),
        value int NOT NULL CHECK (value > 0),
        cap int CHECK (cap > 0),
        minimum int NOT NULL CHECK (minimum >= 0),
        channel text NOT NULL CHECK (channel IN ('ONLINE','POS','BOTH')),
        starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
        member_limit int NOT NULL CHECK (member_limit > 0),
        CHECK (ends_at > starts_at),
        CHECK ((kind='FIXED' AND cap IS NULL) OR
          (kind='PERCENT' AND value <= 10000 AND cap IS NOT NULL))
      );
      CREATE TABLE promotion_usage (
        order_ref uuid PRIMARY KEY,
        campaign_id uuid NOT NULL REFERENCES promotions(id),
        member_id uuid NOT NULL REFERENCES member_profiles(account_id),
        channel text NOT NULL CHECK (channel IN ('ONLINE','POS')),
        state text NOT NULL CHECK (state IN ('HELD','USED','RELEASED')),
        subtotal bigint NOT NULL CHECK (subtotal >= 0),
        discount bigint NOT NULL CHECK (discount >= 0 AND discount <= subtotal),
        snapshot jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX promotion_usage_committed ON promotion_usage(campaign_id,member_id) WHERE state IN ('HELD','USED');
      CREATE TABLE promotion_audit (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        campaign_id uuid NOT NULL REFERENCES promotions(id),
        actor_id uuid NOT NULL REFERENCES accounts(id),
        action text NOT NULL CHECK (action IN ('CREATE','UPDATE')),
        occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE promotion_audit,promotion_usage,promotions');
  }
}

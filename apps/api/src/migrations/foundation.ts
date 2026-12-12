import { MigrationInterface, QueryRunner } from 'typeorm';

export class Foundation1765584000000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE accounts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        role text NOT NULL CHECK (role IN ('CUSTOMER','SUPPORT_STAFF','SUPPORT_MANAGER','DELIVERY_STAFF','CASHIER','INVENTORY_STAFF')),
        portal text NOT NULL CHECK (portal IN ('customer','staff')),
        identifier text NOT NULL CHECK (identifier <> '' AND identifier = lower(identifier)),
        password_hash text NOT NULL,
        status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','LOCKED')),
        auth_version integer NOT NULL DEFAULT 0,
        UNIQUE (portal, identifier),
        CHECK ((portal = 'customer') = (role = 'CUSTOMER'))
      );
      CREATE UNIQUE INDEX accounts_single_manager ON accounts (role) WHERE role = 'SUPPORT_MANAGER';
      CREATE TABLE auth_sessions (
        token_digest text PRIMARY KEY,
        account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        auth_version integer NOT NULL,
        created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        last_activity_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX auth_sessions_account ON auth_sessions(account_id);
      CREATE TABLE login_buckets (
        scope_key text PRIMARY KEY,
        failures timestamptz[] NOT NULL DEFAULT '{}',
        restricted_until timestamptz
      );
      CREATE TABLE auth_audit (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        account_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
        action text NOT NULL,
        succeeded boolean NOT NULL,
        occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE FUNCTION revoke_on_account_lock() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF OLD.status <> NEW.status AND NEW.status = 'LOCKED' THEN
          NEW.auth_version := OLD.auth_version + 1;
          DELETE FROM auth_sessions WHERE account_id = NEW.id;
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER account_lock_revocation BEFORE UPDATE OF status ON accounts
        FOR EACH ROW EXECUTE FUNCTION revoke_on_account_lock();
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      DROP TRIGGER account_lock_revocation ON accounts;
      DROP FUNCTION revoke_on_account_lock();
      DROP TABLE auth_audit, login_buckets, auth_sessions, accounts;
    `);
  }
}

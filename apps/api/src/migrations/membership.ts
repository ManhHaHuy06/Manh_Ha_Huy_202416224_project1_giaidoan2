import { MigrationInterface, QueryRunner } from 'typeorm';

export class Membership1765756800000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE SEQUENCE member_code_seq;
      CREATE TABLE member_profiles (
        account_id uuid PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
        member_code text NOT NULL UNIQUE DEFAULT ('HV-' || nextval('member_code_seq')::text),
        email text,
        birth_date date
      );
      CREATE TABLE loyalty_accounts (
        account_id uuid PRIMARY KEY REFERENCES member_profiles(account_id) ON DELETE CASCADE,
        balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0)
      );
      CREATE TABLE member_addresses (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id uuid NOT NULL REFERENCES member_profiles(account_id) ON DELETE CASCADE,
        recipient_name text NOT NULL CHECK (btrim(recipient_name) <> ''),
        recipient_phone text NOT NULL,
        ward text NOT NULL CHECK (ward IN ('Hoàng Mai','Hai Bà Trưng','Đống Đa')),
        detail text NOT NULL CHECK (btrim(detail) <> ''),
        is_default boolean NOT NULL DEFAULT false
      );
      CREATE INDEX member_addresses_owner ON member_addresses(account_id);
      CREATE UNIQUE INDEX member_addresses_one_default ON member_addresses(account_id) WHERE is_default;
      CREATE TABLE account_status_history (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        target_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        actor_id uuid NOT NULL REFERENCES accounts(id),
        previous_status text NOT NULL,
        new_status text NOT NULL,
        reason text NOT NULL CHECK (btrim(reason) <> ''),
        changed_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE TABLE staff_open_work (
        kind text NOT NULL CHECK (kind IN ('DELIVERY','SUPPORT')),
        work_id uuid NOT NULL,
        account_id uuid NOT NULL REFERENCES accounts(id),
        PRIMARY KEY(kind, work_id)
      );
      CREATE INDEX staff_open_work_account ON staff_open_work(account_id);

      INSERT INTO member_profiles(account_id) SELECT id FROM accounts WHERE role='CUSTOMER';
      INSERT INTO loyalty_accounts(account_id) SELECT account_id FROM member_profiles;
      CREATE FUNCTION initialize_member() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.role = 'CUSTOMER' THEN
          INSERT INTO member_profiles(account_id) VALUES (NEW.id);
          INSERT INTO loyalty_accounts(account_id) VALUES (NEW.id);
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER initialize_member_account AFTER INSERT ON accounts
        FOR EACH ROW EXECUTE FUNCTION initialize_member();

      CREATE FUNCTION require_active_work_owner() RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE owner_status text;
      DECLARE owner_role text;
      BEGIN
        SELECT status,role INTO owner_status,owner_role FROM accounts WHERE id=NEW.account_id FOR UPDATE;
        IF owner_status IS DISTINCT FROM 'ACTIVE' OR
          (NEW.kind='DELIVERY' AND owner_role IS DISTINCT FROM 'DELIVERY_STAFF') OR
          (NEW.kind='SUPPORT' AND owner_role IS DISTINCT FROM 'SUPPORT_STAFF') THEN
          RAISE EXCEPTION 'invalid work owner' USING ERRCODE='23514', CONSTRAINT='staff_work_owner_active';
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER staff_work_owner_guard BEFORE INSERT OR UPDATE ON staff_open_work
        FOR EACH ROW EXECUTE FUNCTION require_active_work_owner();

      CREATE FUNCTION require_no_open_work_for_lock() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF ((NEW.status = 'LOCKED' AND OLD.status <> NEW.status) OR OLD.role <> NEW.role)
           AND EXISTS (SELECT 1 FROM staff_open_work WHERE account_id=OLD.id) THEN
          RAISE EXCEPTION 'staff member still has open work' USING ERRCODE='23514', CONSTRAINT='staff_open_work_guard';
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER staff_lock_guard BEFORE UPDATE OF status,role ON accounts
        FOR EACH ROW EXECUTE FUNCTION require_no_open_work_for_lock();
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      DROP TRIGGER staff_lock_guard ON accounts;
      DROP FUNCTION require_no_open_work_for_lock();
      DROP TRIGGER staff_work_owner_guard ON staff_open_work;
      DROP FUNCTION require_active_work_owner();
      DROP TRIGGER initialize_member_account ON accounts;
      DROP FUNCTION initialize_member();
      DROP TABLE staff_open_work, account_status_history, member_addresses, loyalty_accounts, member_profiles;
      DROP SEQUENCE member_code_seq;
    `);
  }
}

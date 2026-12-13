import { MigrationInterface, QueryRunner } from 'typeorm';

export class Support1766361600000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE accounts ADD COLUMN support_available boolean NOT NULL DEFAULT false,
        ADD COLUMN support_last_assigned_at timestamptz;
      ALTER TABLE accounts ADD CONSTRAINT support_available_active
        CHECK (NOT support_available OR (role='SUPPORT_STAFF' AND status='ACTIVE'));
      CREATE FUNCTION reset_support_readiness() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.status IS DISTINCT FROM OLD.status OR NEW.role IS DISTINCT FROM OLD.role THEN
          NEW.support_available := false;
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER reset_support_readiness BEFORE UPDATE OF status,role ON accounts
        FOR EACH ROW EXECUTE FUNCTION reset_support_readiness();
      CREATE TABLE support_tickets (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id uuid NOT NULL REFERENCES member_profiles(account_id),
        order_id uuid REFERENCES sales_orders(id),
        assignee_id uuid REFERENCES accounts(id),
        subject text NOT NULL CHECK (btrim(subject) <> ''),
        category text NOT NULL CHECK (btrim(category) <> ''),
        status text NOT NULL CHECK (status IN ('OPEN','IN_PROGRESS','WAITING_CUSTOMER','RESOLVED','CLOSED')),
        resolution text,
        resolved_by uuid REFERENCES accounts(id),
        resolved_at timestamptz,
        closed_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        CHECK ((status='OPEN') = (assignee_id IS NULL)),
        CHECK ((status='CLOSED') = (closed_at IS NOT NULL)),
        CHECK (status NOT IN ('RESOLVED','CLOSED') OR
          (resolved_at IS NOT NULL AND resolved_by IS NOT NULL AND btrim(resolution) <> ''))
      );
      CREATE INDEX support_queue ON support_tickets(created_at,id) WHERE status='OPEN';
      CREATE INDEX support_customer ON support_tickets(customer_id,created_at DESC);
      CREATE INDEX support_assignee ON support_tickets(assignee_id,created_at DESC);
      CREATE TABLE support_messages (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        ticket_id uuid NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
        sender_id uuid NOT NULL REFERENCES accounts(id),
        body text NOT NULL CHECK (btrim(body) <> ''),
        created_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX support_messages_ticket ON support_messages(ticket_id,id);
      CREATE TABLE support_history (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        ticket_id uuid NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
        actor_id uuid REFERENCES accounts(id),
        action text NOT NULL,
        status text NOT NULL,
        from_assignee uuid REFERENCES accounts(id),
        to_assignee uuid REFERENCES accounts(id),
        note text,
        created_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX support_history_ticket ON support_history(ticket_id,id);
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      DROP TABLE support_history, support_messages, support_tickets;
      DROP TRIGGER reset_support_readiness ON accounts;
      DROP FUNCTION reset_support_readiness();
      ALTER TABLE accounts DROP CONSTRAINT support_available_active,
        DROP COLUMN support_available, DROP COLUMN support_last_assigned_at;
    `);
  }
}

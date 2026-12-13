import { MigrationInterface, QueryRunner } from 'typeorm';

export class Sales1765929600000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE sales_carts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id uuid NOT NULL UNIQUE REFERENCES member_profiles(account_id) ON DELETE CASCADE
      );
      CREATE TABLE sales_cart_lines (
        cart_id uuid NOT NULL REFERENCES sales_carts(id) ON DELETE CASCADE,
        product_id uuid NOT NULL REFERENCES inventory_products(id) ON DELETE CASCADE,
        quantity integer NOT NULL CHECK (quantity > 0),
        PRIMARY KEY (cart_id, product_id)
      );
      ALTER TABLE loyalty_accounts ADD COLUMN held integer NOT NULL DEFAULT 0
        CHECK (held >= 0 AND held <= balance);
      CREATE TABLE sales_orders (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        account_id uuid NOT NULL REFERENCES member_profiles(account_id),
        method text NOT NULL CHECK (method IN ('COD','PREPAID')),
        status text NOT NULL CHECK (status IN ('PENDING_PAYMENT','READY_FOR_DELIVERY','ASSIGNED','SHIPPING','CANCELLED','COMPLETED','DELIVERY_FAILED')),
        payment_status text NOT NULL CHECK (payment_status IN ('UNPAID','PENDING','PAID','FAILED','REFUND_PENDING','REFUND_FAILED','REFUNDED')),
        recipient jsonb NOT NULL,
        subtotal bigint NOT NULL CHECK (subtotal >= 0),
        promotion_discount bigint NOT NULL CHECK (promotion_discount BETWEEN 0 AND subtotal),
        points integer NOT NULL CHECK (points >= 0),
        merchandise_total bigint NOT NULL CHECK (merchandise_total >= 0),
        shipping_fee integer NOT NULL CHECK (shipping_fee = 15000),
        total bigint NOT NULL CHECK (total = merchandise_total + shipping_fee),
        promotion_id uuid REFERENCES promotions(id),
        created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        deadline timestamptz,
        CHECK (merchandise_total = subtotal - promotion_discount - points::bigint * 100),
        CHECK ((method = 'PREPAID') = (deadline IS NOT NULL))
      );
      CREATE INDEX sales_orders_owner ON sales_orders(account_id, created_at DESC);
      CREATE INDEX sales_orders_expiry ON sales_orders(deadline) WHERE status = 'PENDING_PAYMENT';
      CREATE TABLE sales_order_lines (
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        product_id uuid NOT NULL REFERENCES inventory_products(id),
        name text NOT NULL,
        unit text NOT NULL,
        price integer NOT NULL CHECK (price >= 0),
        quantity integer NOT NULL CHECK (quantity > 0),
        PRIMARY KEY (order_id, product_id)
      );
      CREATE TABLE sales_order_history (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        actor_id uuid REFERENCES accounts(id),
        action text NOT NULL,
        status text NOT NULL,
        occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX sales_history_order ON sales_order_history(order_id, id);
      CREATE TABLE sales_attempts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        amount bigint NOT NULL CHECK (amount > 0),
        simulate_failure boolean NOT NULL DEFAULT false,
        outcome text NOT NULL CHECK (outcome IN ('PENDING','FAILED','ACCEPTED','EXCESS')),
        created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        resolved_at timestamptz,
        CHECK ((outcome = 'PENDING') = (resolved_at IS NULL))
      );
      CREATE UNIQUE INDEX sales_one_receipt ON sales_attempts(order_id) WHERE outcome = 'ACCEPTED';
      CREATE INDEX sales_attempts_order ON sales_attempts(order_id);
      CREATE TABLE sales_refunds (
        attempt_id uuid PRIMARY KEY REFERENCES sales_attempts(id) ON DELETE CASCADE,
        amount bigint NOT NULL CHECK (amount > 0),
        status text NOT NULL CHECK (status IN ('PENDING','FAILED','SUCCEEDED')),
        tries integer NOT NULL DEFAULT 0 CHECK (tries >= 0),
        next_run_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        resolved_at timestamptz
      );
      CREATE INDEX sales_refunds_due ON sales_refunds(next_run_at) WHERE status IN ('PENDING','FAILED');
      CREATE TABLE sales_point_ledger (
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        account_id uuid NOT NULL REFERENCES loyalty_accounts(account_id),
        kind text NOT NULL CHECK (kind IN ('SPEND','EARN')),
        points integer NOT NULL CHECK (points > 0),
        occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        PRIMARY KEY (order_id, kind)
      );
      CREATE INDEX sales_point_ledger_account ON sales_point_ledger(account_id, occurred_at DESC);
      ALTER TABLE inventory_movements DROP CONSTRAINT inventory_movements_kind_check;
      ALTER TABLE inventory_movements ADD COLUMN sale_order_id uuid REFERENCES sales_orders(id);
      ALTER TABLE inventory_movements ADD CONSTRAINT inventory_movements_kind_check
        CHECK (kind IN ('REPLENISH','ADJUST','SALE'));
      ALTER TABLE inventory_movements ADD CONSTRAINT inventory_movements_sale_check
        CHECK ((kind = 'SALE') = (sale_order_id IS NOT NULL) AND (kind <> 'SALE' OR delta < 0));
      CREATE UNIQUE INDEX inventory_movements_sale ON inventory_movements(sale_order_id, product_id);
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE inventory_movements DROP CONSTRAINT inventory_movements_sale_check;
      ALTER TABLE inventory_movements DROP CONSTRAINT inventory_movements_kind_check;
      ALTER TABLE inventory_movements ADD CONSTRAINT inventory_movements_kind_check
        CHECK (kind IN ('REPLENISH','ADJUST'));
      ALTER TABLE inventory_movements DROP COLUMN sale_order_id;
      DROP TABLE sales_point_ledger, sales_refunds, sales_attempts, sales_order_history,
        sales_order_lines, sales_orders, sales_cart_lines, sales_carts;
      ALTER TABLE loyalty_accounts DROP COLUMN held;
    `);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class Pos1766188800000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE pos_sales (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        cashier_id uuid NOT NULL REFERENCES accounts(id),
        created_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      ALTER TABLE sales_orders ALTER COLUMN account_id DROP NOT NULL;
      ALTER TABLE sales_orders
        ADD COLUMN channel text NOT NULL DEFAULT 'ONLINE',
        ADD COLUMN pos_sale_id uuid REFERENCES pos_sales(id),
        ADD COLUMN point_consent boolean NOT NULL DEFAULT false;
      ALTER TABLE sales_orders DROP CONSTRAINT sales_orders_method_check,
        DROP CONSTRAINT sales_orders_shipping_fee_check, DROP CONSTRAINT sales_orders_check3;
      ALTER TABLE sales_orders ADD CONSTRAINT sales_orders_channel_check CHECK (
        (channel = 'ONLINE' AND method IN ('COD','PREPAID') AND account_id IS NOT NULL AND pos_sale_id IS NULL
          AND NOT point_consent AND shipping_fee = 15000 AND ((method = 'PREPAID') = (deadline IS NOT NULL)))
        OR (channel = 'POS' AND method IN ('CASH','TRANSFER') AND pos_sale_id IS NOT NULL AND shipping_fee = 0
          AND deadline IS NOT NULL AND status IN ('PENDING_PAYMENT','CANCELLED','COMPLETED')
          AND (points = 0 OR (point_consent AND account_id IS NOT NULL))
          AND (promotion_id IS NULL OR account_id IS NOT NULL))
      );
      CREATE UNIQUE INDEX pos_one_open_or_settled
        ON sales_orders(pos_sale_id) WHERE channel='POS' AND status IN ('PENDING_PAYMENT','COMPLETED');
      CREATE INDEX pos_order_history ON sales_orders(pos_sale_id,created_at DESC) WHERE channel='POS';
      ALTER TABLE sales_orders DROP CONSTRAINT sales_orders_payment_status_check;
      ALTER TABLE sales_orders ADD CONSTRAINT sales_orders_payment_status_check CHECK (
        payment_status IN ('UNPAID','PENDING','PAID','FAILED','REFUND_PENDING','REFUND_FAILED','REFUNDED')
        OR (channel='POS' AND payment_status='RECONCILIATION')
      );
      CREATE TABLE pos_invoices (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        sale_id uuid NOT NULL UNIQUE REFERENCES pos_sales(id),
        order_id uuid NOT NULL UNIQUE REFERENCES sales_orders(id),
        issued_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE TABLE pos_cash_reports (
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        received bigint NOT NULL CHECK (received >= 0),
        reported_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        PRIMARY KEY (order_id, received)
      );
      CREATE TABLE pos_transfer_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id uuid NOT NULL REFERENCES sales_orders(id) ON DELETE CASCADE,
        success boolean NOT NULL,
        available_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        processed_at timestamptz,
        UNIQUE (order_id, success)
      );
      CREATE INDEX pos_transfer_due ON pos_transfer_events(available_at) WHERE processed_at IS NULL;
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`
      DROP TABLE pos_cash_reports, pos_transfer_events, pos_invoices;
      ALTER TABLE sales_orders DROP CONSTRAINT sales_orders_channel_check,
        DROP CONSTRAINT sales_orders_payment_status_check;
      ALTER TABLE sales_orders ADD CONSTRAINT sales_orders_payment_status_check CHECK
        (payment_status IN ('UNPAID','PENDING','PAID','FAILED','REFUND_PENDING','REFUND_FAILED','REFUNDED'));
      ALTER TABLE sales_orders ADD CONSTRAINT sales_orders_method_check CHECK (method IN ('COD','PREPAID')),
        ADD CONSTRAINT sales_orders_shipping_fee_check CHECK (shipping_fee = 15000),
        ADD CONSTRAINT sales_orders_check3 CHECK ((method = 'PREPAID') = (deadline IS NOT NULL));
      ALTER TABLE sales_orders ALTER COLUMN account_id SET NOT NULL,
        DROP COLUMN channel, DROP COLUMN pos_sale_id, DROP COLUMN point_consent;
      DROP TABLE pos_sales;
    `);
  }
}

import { MigrationInterface, QueryRunner } from 'typeorm';

export class Inventory1765670400000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TABLE catalog_categories (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        code text NOT NULL UNIQUE CHECK (btrim(code) <> ''),
        name text NOT NULL CHECK (btrim(name) <> ''),
        active boolean NOT NULL DEFAULT true
      );
      CREATE TABLE inventory_products (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id uuid NOT NULL REFERENCES catalog_categories(id),
        sku text NOT NULL UNIQUE CHECK (btrim(sku) <> ''),
        barcode text NOT NULL UNIQUE CHECK (btrim(barcode) <> ''),
        name text NOT NULL CHECK (btrim(name) <> ''),
        unit text NOT NULL CHECK (btrim(unit) <> ''),
        price integer NOT NULL CHECK (price >= 0),
        threshold integer NOT NULL CHECK (threshold >= 0),
        active boolean NOT NULL DEFAULT true,
        on_hand integer NOT NULL DEFAULT 0,
        held integer NOT NULL DEFAULT 0,
        CHECK (on_hand >= held AND held >= 0)
      );
      CREATE INDEX inventory_products_category ON inventory_products(category_id);
      CREATE TABLE inventory_movements (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id uuid NOT NULL REFERENCES inventory_products(id),
        actor_id uuid NOT NULL REFERENCES accounts(id),
        kind text NOT NULL CHECK (kind IN ('REPLENISH','ADJUST')),
        delta integer NOT NULL CHECK (delta <> 0),
        on_hand integer NOT NULL CHECK (on_hand >= 0),
        reason text NOT NULL CHECK (btrim(reason) <> ''),
        occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
        CHECK (kind <> 'REPLENISH' OR delta > 0)
      );
      CREATE INDEX inventory_movements_product ON inventory_movements(product_id, occurred_at);
      CREATE TABLE inventory_price_history (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id uuid NOT NULL REFERENCES inventory_products(id),
        actor_id uuid NOT NULL REFERENCES accounts(id),
        old_price integer CHECK (old_price >= 0),
        new_price integer NOT NULL CHECK (new_price >= 0),
        occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
      );
      CREATE INDEX inventory_price_history_product ON inventory_price_history(product_id, occurred_at);
    `);
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE inventory_price_history, inventory_movements, inventory_products, catalog_categories');
  }
}

import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');

const password = randomBytes(24).toString('hex');
const cartPath = '/api/sales/cart';
let app: INestApplication;
let db: DataSource;
type Agent = ReturnType<typeof request.agent>;

beforeAll(async () => {
  process.env.DATABASE_URL = testUrl;
  process.env.SESSION_SECRET ||= randomBytes(24).toString('hex');
  process.env.APP_ORIGIN ||= 'http://127.0.0.1:5173';
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  db = app.get(DataSource);
  await db.runMigrations();
}, 30000);

beforeEach(async () => {
  await db.query('TRUNCATE promotions,catalog_categories,accounts,login_buckets CASCADE');
  await seedDemo(db, password);
});

afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

async function write(client: Agent, method: 'post' | 'put' | 'delete', path: string, body: object = {}) {
  const { body: csrf } = await client.get('/api/auth/csrf').expect(200);
  return client[method](path).set('x-csrf-token', csrf.proof).send(body);
}

async function login(identifier: string, portal: 'staff' | 'customer') {
  const client = request.agent(app.getHttpServer());
  const result = await write(client, 'post', '/api/auth/login', { identifier, portal, password });
  expect(result.status).toBe(200);
  return client;
}

it('retains an empty customer cart, prices lines on the server and isolates customer writes', async () => {
  const [category] = await db.query("INSERT INTO catalog_categories(code, name) VALUES ('CRM-TEST', 'Kiểm thử') RETURNING id");
  const [product] = await db.query(
    "INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand) VALUES($1,'TEST','TEST','Sữa','Hộp',4000,0,4) RETURNING id",
    [category.id],
  );
  const member = await login('0300000001', 'customer');
  const staff = await login('manager.demo', 'staff');
  const path = cartPath + '/items/' + product.id;
  await staff.get(cartPath).expect(403);
  await member.put(path).send({ quantity: 1 }).expect(403);
  const invalid = await write(member, 'put', path, { quantity: 0 });
  expect(invalid.status).toBe(400);
  const first = await write(member, 'put', path, { quantity: 2 });
  expect(first.status).toBe(200);
  expect(first.body).toMatchObject({ subtotal: 8000, lines: [{ productId: product.id, quantity: 2 }] });
  const empty = await write(member, 'delete', path);
  expect(empty.status).toBe(200);
  expect(empty.body).toEqual({ id: first.body.id, lines: [], subtotal: 0 });
  const readded = await write(member, 'put', path, { quantity: 1 });
  expect(readded.body).toMatchObject({ id: first.body.id, subtotal: 4000 });
  const [stock] = await db.query('SELECT held, on_hand FROM inventory_products WHERE id=$1', [product.id]);
  expect(stock).toEqual({ held: 0, on_hand: 4 });
});

it('reapplies the sales migration on the dedicated test database', async () => {
  await db.undoLastMigration();
  const [state] = await db.query("SELECT to_regclass('sales_orders') AS orders");
  expect(state.orders).toBeNull();
  const applied = await db.runMigrations();
  expect(applied.map(migration => migration.name)).toEqual(['Sales1765929600000']);
});

it('serializes checkout and leaves the cart intact on a failed points check', async () => {
  const [category] = await db.query("INSERT INTO catalog_categories(code, name) VALUES ('CRM-TEST', 'Kiểm thử') RETURNING id");
  const [product] = await db.query(
    "INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand) VALUES($1,'TEST','TEST','Sữa','Hộp',50000,0,1) RETURNING id",
    [category.id],
  );
  const [member] = await db.query("SELECT id FROM accounts WHERE role='CUSTOMER'");
  const [address] = await db.query(
    "INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail) VALUES($1,'Hội viên thử','0300000001','Hoàng Mai','Địa chỉ thử') RETURNING id",
    [member.id],
  );
  const client = await login('0300000001', 'customer');
  const line = await write(client, 'put', cartPath + '/items/' + product.id, { quantity: 1 });
  expect(line.status).toBe(200);
  const url = '/api/sales/orders';
  const failed = await write(client, 'post', url, { addressId: address.id, method: 'PREPAID', points: 100 });
  expect(failed.status).toBe(409);
  const { body: csrf } = await client.get('/api/auth/csrf').expect(200);
  const payload = { addressId: address.id, method: 'PREPAID', points: 0 };
  const responses = await Promise.all(Array.from({ length: 2 }, () =>
    client.post(url).set('x-csrf-token', csrf.proof).send(payload),
  ));
  expect(responses.map(response => response.status).sort()).toEqual([201, 400]);
  expect(responses.find(response => response.status === 201)?.body).toMatchObject({
    subtotal: 50000, total: 65000, deliveryFee: 15000, status: 'PENDING_PAYMENT',
  });
  const [order] = await db.query('SELECT count(*)::int AS count FROM sales_orders');
  expect(order.count).toBe(1);
  const [stock] = await db.query('SELECT held, on_hand FROM inventory_products WHERE id=$1', [product.id]);
  expect(stock).toEqual({ held: 1, on_hand: 1 });
  await client.get(cartPath).expect(200, { id: line.body.id, lines: [], subtotal: 0 });
});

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

it.each(['stock', 'points', 'promotion'] as const)('limits concurrent checkouts by %s and preserves the accepted snapshot', async resource => {
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('CRM-TEST','Kiểm thử') RETURNING id");
  const [product] = await db.query(
    `INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand)
     VALUES ($1,'TEST','TEST','Sữa','Hộp',60000,0,$2) RETURNING id`,
    [category.id, resource === 'stock' ? 1 : 3],
  );
  const secondIdentifier = '0340000013';
  const registration = request.agent(app.getHttpServer());
  if (resource === 'stock') {
    const result = await write(registration, 'post', '/api/members/register', {
      name: 'Hội viên thứ hai', mobile: secondIdentifier, password,
    });
    expect(result.status).toBe(201);
  }
  const [member] = await db.query("SELECT id FROM accounts WHERE identifier='+84300000001'");
  const [other] = await db.query("SELECT id FROM accounts WHERE identifier='+84340000013'");
  const memberAddress = async (id: string): Promise<string> => {
    const [address] = await db.query(
      `INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail)
       VALUES ($1,'Khách thử','0300000001','Hoàng Mai','Địa chỉ cũ') RETURNING id`, [id],
    );
    return address.id;
  };
  const firstAddress = await memberAddress(member.id);
  const secondAddress = other ? await memberAddress(other.id) : firstAddress;
  const a = await login('0300000001', 'customer');
  const b = await login(other ? secondIdentifier : '0300000001', 'customer');
  const item = cartPath + '/items/' + product.id;
  const orders = '/api/sales/orders';
  const seedLoyalty = resource === 'points' ? 100 : 0;
  await db.query('UPDATE loyalty_accounts SET balance=$2 WHERE account_id=$1', [member.id, seedLoyalty]);
  let promotionId: string | undefined;
  if (resource === 'promotion') {
    const [campaign] = await db.query(
      `INSERT INTO promotions(name,active,kind,value,minimum,channel,member_limit,starts_at,ends_at)
       VALUES('Ưu đãi cũ',true,'FIXED',5000,0,'BOTH',1,clock_timestamp()-interval '1 minute',
         clock_timestamp()+interval '1 hour') RETURNING id`,
    );
    promotionId = campaign.id;
  }
  const cartUpdate = await write(a, 'put', item, { quantity: 1 });
  expect(cartUpdate.status).toBe(200);
  const payload = { method: 'COD', promotionId, points: seedLoyalty };
  let results;
  if (other) {
    const secondCart = await write(b, 'put', item, { quantity: 1 });
    expect(secondCart.status).toBe(200);
    const foreign = await write(b, 'post', orders, { ...payload, addressId: firstAddress });
    expect(foreign.status).toBe(404);
    results = await Promise.all([
      write(a, 'post', orders, { ...payload, addressId: firstAddress }),
      write(b, 'post', orders, { ...payload, addressId: secondAddress }),
    ]);
  } else {
    const competing = async (client: Agent, addressId: string) => {
      const initial = await write(client, 'put', item, { quantity: 1 });
      expect(initial.status).toBe(200);
      const response = await write(client, 'post', orders, { ...payload, addressId });
      if (response.status !== 400) return response;
      const retry = await write(client, 'put', item, { quantity: 1 });
      expect(retry.status).toBe(200);
      return write(client, 'post', orders, { ...payload, addressId });
    };
    results = await Promise.all([competing(a, firstAddress), competing(b, secondAddress)]);
  }
  expect(results.map(result => result.status).sort()).toEqual([201, 409]);
  const accepted = results.find(result => result.status === 201)!.body;
  expect(accepted).toMatchObject({ deadline: null, status: 'READY_FOR_DELIVERY', paymentStatus: 'UNPAID' });
  await db.query("UPDATE inventory_products SET price=80000, name='Sữa mới' WHERE id=$1", [product.id]);
  await db.query("UPDATE member_addresses SET detail='Địa chỉ mới'");
  if (promotionId) await db.query("UPDATE promotions SET name='Ưu đãi mới',value=6000 WHERE id=$1", [promotionId]);
  const [order] = await db.query(
    `SELECT o.recipient, o.promotion_discount::int AS discount, l.name, l.price, p.held
     FROM sales_orders o JOIN sales_order_lines l ON l.order_id=o.id
     JOIN inventory_products p ON p.id=l.product_id WHERE o.id=$1`, [accepted.id],
  );
  expect(order).toMatchObject({
    recipient: { detail: 'Địa chỉ cũ' }, discount: promotionId ? 5000 : 0, name: 'Sữa', price: 60000, held: 1,
  });
  const [{ held }] = await db.query('SELECT held FROM loyalty_accounts WHERE account_id=$1', [member.id]);
  expect(held).toBe(seedLoyalty);
  const [{ used }] = await db.query("SELECT count(*)::int AS used FROM promotion_usage WHERE state='HELD'");
  expect(used).toBe(promotionId ? 1 : 0);
});

import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';
import { PaymentService } from '../src/sales/payment.service';
import { OrderService } from '../src/sales/order.service';
import { LoyaltyService } from '../src/sales/loyalty.service';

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

async function write(client: Agent, method: 'post' | 'put' | 'patch' | 'delete', path: string, body: object = {}) {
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

it('installs the sales schema and its widened point storage on the dedicated test database', async () => {
  const [state] = await db.query("SELECT to_regclass('sales_orders')::text AS orders");
  expect(state.orders).toBe('sales_orders');
  const [points] = await db.query(
    "SELECT data_type FROM information_schema.columns WHERE table_name='sales_point_ledger' AND column_name='points'",
  );
  expect(points.data_type).toBe('bigint');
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
  if (promotionId) expect((await a.get(cartPath + '/offers').expect(200)).body.offers).toContainEqual(expect.objectContaining({ campaignId: promotionId, discount: 5000 }));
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
  const [{ held }] = await db.query('SELECT held::float8 AS held FROM loyalty_accounts WHERE account_id=$1', [member.id]);
  expect(held).toBe(seedLoyalty);
  const [{ used }] = await db.query("SELECT count(*)::int AS used FROM promotion_usage WHERE state='HELD'");
  expect(used).toBe(promotionId ? 1 : 0);
});

async function checkoutForPayment(points = 0) {
  const [member] = await db.query("SELECT id FROM accounts WHERE identifier='+84300000001'");
  const [address] = await db.query(
    `INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail)
     VALUES($1,'Khách thử','0300000001','Hoàng Mai','Địa chỉ thử') RETURNING id`, [member.id],
  );
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('CRM-TEST','Kiểm thử') RETURNING id");
  const [product] = await db.query(
    `INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand)
     VALUES($1,'TEST','TEST','Sữa','Hộp',60000,0,4) RETURNING id`, [category.id],
  );
  const client = await login('0300000001', 'customer');
  const item = await write(client, 'put', cartPath + '/items/' + product.id, { quantity: 1 });
  expect(item.status).toBe(200);
  if (points) await db.query('UPDATE loyalty_accounts SET balance=$2 WHERE account_id=$1', [member.id, points]);
  const order = await write(client, 'post', '/api/sales/orders', { addressId: address.id, method: 'PREPAID', points });
  expect(order.status).toBe(201);
  const url = '/api/sales/orders/' + order.body.id;
  const attempt = async (simulateFailure = false): Promise<string> => {
    const res = await write(client, 'post', url + '/payment-attempts', { simulateFailure });
    expect(res.status).toBe(201);
    return res.body.id;
  };
  return { client, id: order.body.id as string, url, attempt, productId: product.id as string };
}

it('retries payment, preserves PAID while refunding an excess receipt and replays each effect once', async () => {
  const { client, id, url, attempt, productId } = await checkoutForPayment();
  const payments = app.get(PaymentService);
  const failed = await attempt(true);
  await payments.resolve(id, failed);
  let detail = await client.get(url).expect(200);
  expect(detail.body).toMatchObject({ status: 'PENDING_PAYMENT', paymentStatus: 'FAILED' });
  const first = await attempt();
  const second = await attempt();
  await Promise.all([payments.resolve(id, first), payments.resolve(id, second)]);
  await payments.resolve(id, second);
  detail = await client.get(url).expect(200);
  expect(detail.body).toMatchObject({ status: 'READY_FOR_DELIVERY', paymentStatus: 'PAID', deliveryStatus: 'WAITING' });
  let excess = detail.body.transactions.find((row: { outcome: string }) => row.outcome === 'EXCESS');
  expect(excess).toMatchObject({ refundStatus: 'PENDING', refundAmount: 75000 });
  await payments.refund(id, excess.id, false);
  detail = await client.get(url).expect(200);
  expect(detail.body.paymentStatus).toBe('PAID');
  expect(detail.body.transactions.find((row: { outcome: string }) => row.outcome === 'EXCESS').refundStatus).toBe('FAILED');
  await db.query("UPDATE sales_refunds SET next_run_at=clock_timestamp() WHERE attempt_id=$1", [excess.id]);
  await Promise.all([payments.refund(id, excess.id), payments.refund(id, excess.id)]);
  const [retried] = await db.query('SELECT status,tries FROM sales_refunds WHERE attempt_id=$1', [excess.id]);
  expect(retried).toEqual({ status: 'SUCCEEDED', tries: 2 });
  const cancelled = await write(client, 'post', url + '/cancel');
  expect(cancelled.status).toBe(201);
  await write(client, 'post', url + '/cancel');
  detail = await client.get(url).expect(200);
  expect(detail.body).toMatchObject({ status: 'CANCELLED', paymentStatus: 'REFUND_PENDING' });
  const accepted = detail.body.transactions.find((row: { outcome: string }) => row.outcome === 'ACCEPTED');
  expect(accepted).toMatchObject({ refundStatus: 'PENDING', refundAmount: 75000 });
  const [obligation] = await db.query(
    'SELECT count(*)::int AS count FROM sales_refunds WHERE attempt_id=$1', [accepted.id],
  );
  expect(obligation.count).toBe(1);
  await payments.refund(id, accepted.id);
  expect((await client.get(url).expect(200)).body.paymentStatus).toBe('REFUNDED');
  const [stock] = await db.query('SELECT on_hand,held FROM inventory_products WHERE id=$1', [productId]);
  expect(stock).toEqual({ on_hand: 4, held: 0 });
});

it('does not restore an expired order when a previously queued receipt succeeds', async () => {
  const { client, id, url, attempt, productId } = await checkoutForPayment();
  const payments = app.get(PaymentService);
  const queued = await attempt();
  await db.query('UPDATE sales_orders SET deadline=clock_timestamp() WHERE id=$1', [id]);
  await Promise.all([app.get(OrderService).expire(id), payments.resolve(id, queued)]);
  await payments.refund(id, queued);
  const { body } = await client.get(url).expect(200);
  expect(body).toMatchObject({ status: 'CANCELLED', paymentStatus: 'REFUNDED',
    transactions: [{ outcome: 'EXCESS', refundStatus: 'SUCCEEDED', refundAmount: 75000 }],
  });
  const [stock] = await db.query('SELECT held FROM inventory_products WHERE id=$1', [productId]);
  expect(stock.held).toBe(0);
  const manager = await login('manager.demo', 'staff');
  await manager.get(url).expect(403);
});

async function checkoutWithBenefits(price: number) {
  const [member] = await db.query("SELECT id FROM accounts WHERE identifier='+84300000001'");
  const [address] = await db.query(
    `INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail)
      VALUES($1,'Khách thử','0300000001','Hoàng Mai','Địa chỉ thử') RETURNING id`, [member.id],
  );
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('CRM-TEST','Kiểm thử') RETURNING id");
  const [product] = await db.query(
    `INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand)
      VALUES($1,'TEST','TEST','Sữa','Hộp',$2,0,2) RETURNING id`, [category.id, price],
  );
  const [promotion] = await db.query(
    `INSERT INTO promotions(name,active,kind,value,minimum,channel,member_limit,starts_at,ends_at)
      VALUES('Ưu đãi thử',true,'FIXED',5000,0,'BOTH',1,clock_timestamp()-interval '1 minute',
        clock_timestamp()+interval '1 hour') RETURNING id`,
  );
  await db.query('UPDATE loyalty_accounts SET balance=100 WHERE account_id=$1', [member.id]);
  const client = await login('0300000001', 'customer');
  expect((await write(client, 'put', cartPath + '/items/' + product.id, { quantity: 1 })).status).toBe(200);
  const checkout = () => write(client, 'post', '/api/sales/orders', {
    addressId: address.id, method: 'PREPAID', points: 100, promotionId: promotion.id,
  });
  return { checkout, client, memberId: member.id, productId: product.id };
}

it('E2E-19 rejects an unsupported ward and charges the same shipping fee in all three served wards', async () => {
  const client = await login('0300000001', 'customer');
  const recipient = { recipientName: 'Khách thử', recipientPhone: '0300000001', detail: 'Địa chỉ thử', isDefault: false };
  const addressPath = '/api/members/me/addresses';
  expect((await write(client, 'post', addressPath, { ...recipient, ward: 'Ngoài vùng phục vụ' })).status).toBe(400);
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('CRM-TEST','Kiểm thử') RETURNING id");
  const [product] = await db.query(
    `INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand)
      VALUES($1,'TEST','TEST','Sữa','Hộp',55000,0,3) RETURNING id`, [category.id],
  );
  for (const ward of ['Hoàng Mai', 'Hai Bà Trưng', 'Đống Đa']) {
    const address = await write(client, 'post', addressPath, { ...recipient, ward });
    expect(address.status).toBe(201);
    expect((await write(client, 'put', cartPath + '/items/' + product.id, { quantity: 1 })).status).toBe(200);
    const order = await write(client, 'post', '/api/sales/orders', { addressId: address.body.id, method: 'COD' });
    expect(order.status).toBe(201);
    expect(order.body).toMatchObject({ deliveryFee: 15000, total: 70000 });
  }
});

it('E2E-32 rejects 100 points at 49,999 after discount and accepts them at 50,000', async () => {
  const { checkout, productId, memberId } = await checkoutWithBenefits(54999);
  expect((await checkout()).status).toBe(409);
  const [stock] = await db.query('SELECT held FROM inventory_products WHERE id=$1', [productId]);
  expect(stock.held).toBe(0);
  await db.query('UPDATE inventory_products SET price=55000 WHERE id=$1', [productId]);
  const accepted = await checkout();
  expect(accepted.status).toBe(201);
  expect(accepted.body).toMatchObject({ subtotal: 55000, total: 55000 });
  const [wallet] = await db.query('SELECT held::int AS held FROM loyalty_accounts WHERE account_id=$1', [memberId]);
  expect(wallet.held).toBe(100);
});

it('E2E-20 releases stock, points and promotion holds when an unpaid prepaid order expires', async () => {
  const { checkout, client, memberId, productId } = await checkoutWithBenefits(55000);
  const order = await checkout();
  expect(order.status).toBe(201);
  const [before] = await db.query(
    'SELECT extract(epoch FROM deadline-created_at)::int AS duration FROM sales_orders WHERE id=$1', [order.body.id],
  );
  expect(before.duration).toBe(900);
  const holds = async () => {
    const [row] = await db.query(
      `SELECT p.held AS stock, l.held::int AS points,
        (SELECT count(*)::int FROM promotion_usage WHERE state='HELD') AS promotion
        FROM inventory_products p CROSS JOIN loyalty_accounts l WHERE p.id=$1 AND l.account_id=$2`,
      [productId, memberId],
    );
    return row;
  };
  expect(await holds()).toEqual({ stock: 1, points: 100, promotion: 1 });
  await db.query('UPDATE sales_orders SET deadline=clock_timestamp() WHERE id=$1', [order.body.id]);
  await app.get(OrderService).expire(order.body.id);
  expect(await holds()).toEqual({ stock: 0, points: 0, promotion: 0 });
  const detail = await client.get('/api/sales/orders/' + order.body.id).expect(200);
  expect(detail.body.status).toBe('CANCELLED');
});

it('settles a delivered order once and exposes the private loyalty ledger', async () => {
  const { client, id, attempt, productId } = await checkoutForPayment(100);
  const payment = await attempt();
  await app.get(PaymentService).resolve(id, payment);
  const [staff] = await db.query("SELECT id FROM accounts WHERE role='DELIVERY_STAFF'");
  await db.query("UPDATE sales_orders SET status='SHIPPING' WHERE id=$1", [id]);
  const complete = () => db.transaction(manager => app.get(LoyaltyService).completeDelivery(manager, id, staff.id));
  await Promise.all([complete(), complete()]);
  const points = await client.get('/api/sales/loyalty').expect(200);
  expect(points.body).toMatchObject({ balance: 5, held: 0, available: 5,
    entries: [{ orderId: id, kind: 'EARN', points: 5 }, { orderId: id, kind: 'SPEND', points: 100 }],
    purchases: [{ id, total: 65000 }],
  });
  const [stock] = await db.query('SELECT held,on_hand FROM inventory_products WHERE id=$1', [productId]);
  expect(stock).toEqual({ held: 0, on_hand: 3 });
  const movements = await db.query('SELECT delta,kind FROM inventory_movements WHERE sale_order_id=$1', [id]);
  expect(movements).toEqual([{ delta: -1, kind: 'SALE' }]);
});

it('rejects products in a hidden category even if the previous cart line exists', async () => {
  const { client, productId } = await checkoutForPayment();
  const [order] = await db.query('SELECT account_id FROM sales_orders LIMIT 1');
  const [address] = await db.query('SELECT id FROM member_addresses WHERE account_id=$1', [order.account_id]);
  const path = cartPath + '/items/' + productId;
  expect((await write(client, 'put', path, { quantity: 1 })).status).toBe(200);
  await db.query('UPDATE catalog_categories SET active=false');
  expect((await client.get(cartPath).expect(200)).body.lines[0].active).toBe(false);
  const rejected = await write(client, 'post', '/api/sales/orders', { addressId: address.id, method: 'COD' });
  expect(rejected.status).toBe(409);
  await client.get(cartPath + '/offers').expect(400);
});

it('settles earned points beyond the PostgreSQL int32 range', async () => {
  const { client, productId } = await checkoutForPayment();
  const [address] = await db.query('SELECT id FROM member_addresses LIMIT 1');
  const [staff] = await db.query("SELECT id FROM accounts WHERE role='DELIVERY_STAFF'");
  await db.query('UPDATE inventory_products SET price=1500000000,on_hand=15001 WHERE id=$1', [productId]);
  const path = cartPath + '/items/' + productId;
  expect((await write(client, 'put', path, { quantity: 15000 })).status).toBe(200);
  const result = await write(client, 'post', '/api/sales/orders', { addressId: address.id, method: 'COD' });
  expect(result.status).toBe(201);
  const id = result.body.id;
  await db.query("UPDATE sales_orders SET status='SHIPPING' WHERE id=$1", [id]);
  await db.transaction(manager => app.get(LoyaltyService).completeDelivery(manager, id, staff.id, result.body.total));
  expect((await client.get('/api/sales/loyalty').expect(200)).body).toMatchObject({
    available: 2250000000, entries: [{ orderId: id, points: 2250000000 }],
  });
});

it('E2E-28 preserves order history and processes an outstanding refund after member lock', async () => {
  const { client, id, url, attempt } = await checkoutForPayment();
  const payments = app.get(PaymentService);
  const accepted = await attempt();
  await payments.resolve(id, accepted);
  expect((await write(client, 'post', url + '/cancel')).status).toBe(201);
  const [member] = await db.query('SELECT account_id FROM sales_orders WHERE id=$1', [id]);
  const manager = await login('manager.demo', 'staff');
  const statusPath = '/api/members/' + member.account_id + '/status';
  expect((await write(manager, 'patch', statusPath, { status: 'LOCKED', reason: 'Kiểm thử khóa tài khoản' })).status).toBe(204);
  await client.get(url).expect(401);
  await payments.refund(id, accepted);
  const [refund] = await db.query('SELECT status FROM sales_refunds WHERE attempt_id=$1', [accepted]);
  expect(refund.status).toBe('SUCCEEDED');
  expect((await write(manager, 'patch', statusPath, { status: 'ACTIVE', reason: 'Kiểm thử mở khóa' })).status).toBe(204);
  const reopened = await login('0300000001', 'customer');
  const { body } = await reopened.get(url).expect(200);
  expect(body).toMatchObject({ status: 'CANCELLED', paymentStatus: 'REFUNDED',
    transactions: [{ outcome: 'ACCEPTED', refundStatus: 'SUCCEEDED' }],
  });
  expect(body.history.map((row: { action: string }) => row.action)).toEqual([
    'CHECKOUT', 'PAYMENT_ACCEPTED', 'CANCEL', 'REFUND_SUCCEEDED',
  ]);
});

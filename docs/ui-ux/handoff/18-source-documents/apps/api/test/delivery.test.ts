import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';
import { Delivery1766102400000 } from '../src/migrations/delivery';
import { PaymentService } from '../src/sales/payment.service';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');
const password = randomBytes(24).toString('hex');
const delivery = '/api/delivery';
const orders = '/api/sales/orders';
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

async function write(agent: Agent, path: string, body: object = {}, method: 'post' | 'put' | 'patch' = 'post') {
  const { body: csrf } = await agent.get('/api/auth/csrf').expect(200);
  return agent[method](path).set('x-csrf-token', csrf.proof).send(body);
}

async function signIn(identifier: string, portal = 'staff') {
  const agent = request.agent(app.getHttpServer());
  const res = await write(agent, '/api/auth/login', { identifier, portal, password });
  expect(res.status).toBe(200);
  return { agent, id: res.body.id as string };
}

async function secondCourier() {
  await db.query(`INSERT INTO accounts(name,role,portal,identifier,password_hash)
    SELECT 'Nhân viên giao thứ hai',role,portal,'delivery.two',password_hash FROM accounts WHERE identifier='delivery.demo'`);
  return signIn('delivery.two');
}

async function checkout(method = 'COD', withRewards = false) {
  const { agent: customer, id: accountId } = await signIn('0300000001', 'customer');
  const [address] = await db.query(
    `INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail)
     VALUES($1,'Người nhận thử','0300000001','Hoàng Mai','Địa chỉ thử') RETURNING id`, [accountId],
  );
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('DELIVERY-TEST','Giao thử') RETURNING id");
  const [product] = await db.query(
    `INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand)
     VALUES($1,'DELIVERY-TEST','DELIVERY-TEST','Sữa','Hộp',65000,0,4) RETURNING id`, [category.id],
  );
  let promotionId;
  if (withRewards) {
    const [campaign] = await db.query(
      `INSERT INTO promotions(name,active,kind,value,minimum,channel,member_limit,starts_at,ends_at)
       VALUES('Ưu đãi thử',true,'FIXED',5000,0,'ONLINE',1,clock_timestamp()-interval '1 minute',
         clock_timestamp()+interval '1 hour') RETURNING id`,
    );
    promotionId = campaign.id;
    await db.query('UPDATE loyalty_accounts SET balance=100 WHERE account_id=$1', [accountId]);
  }
  const item = await write(customer, '/api/sales/cart/items/' + product.id, { quantity: 1 }, 'put');
  expect(item.status).toBe(200);
  const order = await write(customer, orders, { addressId: address.id, method, points: withRewards ? 100 : 0, promotionId });
  expect(order.status).toBe(201);
  const id = order.body.id as string;
  const path = orders + '/' + id;
  let paymentId: string | undefined;
  if (method === 'PREPAID') {
    const attempt = await write(customer, path + '/payment-attempts');
    expect(attempt.status).toBe(201);
    paymentId = attempt.body.id;
    await app.get(PaymentService).resolve(id, attempt.body.id);
  }
  return { customer, accountId, productId: product.id as string, id, path, total: order.body.total as number, paymentId };
}

const claim = (agent: Agent, id: string) => write(agent, delivery + '/orders/' + id + '/claim');
const action = (agent: Agent, assignment: string, name: string, body?: object) =>
  write(agent, delivery + '/assignments/' + assignment + '/' + name, body);

it('installs and rolls back delivery assignment storage in a dedicated database transaction', async () => {
  const runner = db.createQueryRunner();
  await runner.connect();
  await runner.startTransaction();
  try {
    const migration = new Delivery1766102400000();
    await migration.down(runner);
    expect((await runner.query("SELECT to_regclass('delivery_assignments') AS tab"))[0].tab).toBeNull();
    await migration.up(runner);
    expect((await runner.query("SELECT to_regclass('delivery_assignments')::text AS tab"))[0].tab).toBe('delivery_assignments');
  } finally {
    await runner.rollbackTransaction();
    await runner.release();
  }
});

it('E2E-09/23: shares only minimal queue data, claims once and returns without counting an attempt', async () => {
  const { customer, id, path, total } = await checkout();
  const { agent: one } = await signIn('delivery.demo');
  const { agent: two } = await secondCourier();
  await customer.get(delivery + '/queue').expect(403);
  await one.get(delivery + '/queue').expect(200, [{ orderId: id, ward: 'Hoàng Mai', codDue: total }]);
  await one.post(delivery + '/orders/' + id + '/claim').send({}).expect(403);
  const results = await Promise.all([claim(one, id), claim(two, id)]);
  expect(results.map(res => res.status).sort()).toEqual([201, 409]);
  const winner = results[0].status === 201 ? one : two;
  const loser = winner === one ? two : one;
  const assigned = results.find(res => res.status === 201)!.body.id;
  await loser.get(delivery + '/assigned').expect(200, []);
  expect((await action(loser, assigned, 'start')).status).toBe(404);
  expect((await winner.get(delivery + '/assigned').expect(200)).body[0].recipient).toMatchObject({ name: 'Người nhận thử' });
  expect((await write(customer, path + '/cancel')).status).toBe(409);
  expect((await action(winner, assigned, 'return', { reason: '   ' })).status).toBe(400);
  expect((await action(winner, assigned, 'return', { reason: 'Bàn giao lại trước khi đi' })).status).toBe(201);
  expect((await action(winner, assigned, 'start')).status).toBe(409);
  const { body } = await winner.get(delivery + '/history').expect(200);
  expect(body[0]).toMatchObject({ attempt: null, outcome: 'RETURNED', startedAt: null });
  expect(body[0].recipient).toBeUndefined();
  await loser.get(delivery + '/history').expect(200, []);
  expect((await write(customer, path + '/cancel')).status).toBe(201);
});

it('serializes claim against customer cancellation and D07 account lock', async () => {
  const { customer, id, path } = await checkout();
  const { agent: courier, id: courierId } = await signIn('delivery.demo');
  const { agent: manager } = await signIn('manager.demo');
  const results = await Promise.all([claim(courier, id), write(customer, path + '/cancel')]);
  expect(results.map(res => res.status).sort()).toEqual([201, 409]);
  const lock = () => write(manager, '/api/staff/' + courierId + '/status', { status: 'LOCKED', reason: 'Kiểm thử bàn giao' }, 'patch');
  if (results[0].status === 201) {
    expect((await lock()).status).toBe(409);
    expect((await action(courier, results[0].body.id, 'return', { reason: 'Bàn giao' })).status).toBe(201);
  }
  expect((await lock()).status).toBe(204);
  await courier.get(delivery + '/queue').expect(401);
  const [work] = await db.query('SELECT count(*)::int AS open FROM staff_open_work WHERE account_id=$1', [courierId]);
  expect(work.open).toBe(0);
});

it.each(['COD','PREPAID'])('E2E-01/02/10: verifies %s settlement under replay', async method => {
  const { accountId, customer, id, path, total, productId } = await checkout(method, true);
  const { agent: courier } = await signIn('delivery.demo');
  const assigned = (await claim(courier, id)).body.id;
  expect((await action(courier, assigned, 'start')).body).toMatchObject({ attempt: 1, status: 'SHIPPING' });
  if (method === 'COD') {
    expect((await action(courier, assigned, 'complete', { codReceived: total - 1 })).status).toBe(409);
    expect((await courier.get(delivery + '/assigned').expect(200)).body[0]).toMatchObject({ attempt: 1, status: 'SHIPPING' });
  }
  const payload = method === 'COD' ? { codReceived: total } : {};
  const completed = await Promise.all([
    action(courier, assigned, 'complete', payload), action(courier, assigned, 'complete', payload),
  ]);
  expect(completed.map(res => res.status)).toEqual([201, 201]);
  if (method === 'COD') {
    expect((await action(courier, assigned, 'complete', { codReceived: total - 1 })).status).toBe(409);
  }
  expect((await customer.get(path).expect(200)).body).toMatchObject({ status: 'COMPLETED', paymentStatus: 'PAID' });
  const [stock] = await db.query('SELECT held,on_hand FROM inventory_products WHERE id=$1', [productId]);
  expect(stock).toEqual({ held: 0, on_hand: 3 });
  const [counts] = await db.query(`SELECT
    (SELECT count(*)::int FROM sales_attempts WHERE order_id=$1 AND outcome='ACCEPTED') AS receipts,
    (SELECT count(*)::int FROM inventory_movements WHERE sale_order_id=$1) AS movements,
    (SELECT count(*)::int FROM sales_point_ledger WHERE order_id=$1) AS ledger`, [id]);
  expect(counts).toEqual({ receipts: 1, movements: 1, ledger: 2 });
  const [points] = await db.query('SELECT balance::int,held::int FROM loyalty_accounts WHERE account_id=$1', [accountId]);
  expect(points).toEqual({ balance: 5, held: 0 });
  const [promo] = await db.query('SELECT state FROM promotion_usage WHERE order_ref=$1', [id]);
  expect(promo.state).toBe('USED');
});

it.each(['cancel after first','final failure'])('D05-A, E2E-08/29: checks pending stock return and %s', async scenario => {
  const { customer, id, path, productId, total, paymentId } = await checkout('PREPAID', true);
  const { agent: courier } = await signIn('delivery.demo');
  const first = (await claim(courier, id)).body.id;
  expect((await action(courier, first, 'start')).status).toBe(201);
  const fail = (assignment: string, stockReturned: boolean) =>
    action(courier, assignment, 'fail', { stockReturned, reason: 'Không liên lạc được' });
  expect((await fail(first, false)).status).toBe(409);
  expect((await write(customer, path + '/cancel')).status).toBe(409);
  await courier.get(delivery + '/queue').expect(200, []);
  expect((await fail(first, true)).status).toBe(201);
  const [held] = await db.query('SELECT held FROM inventory_products WHERE id=$1', [productId]);
  expect(held.held).toBe(1);
  if (scenario === 'cancel after first') {
    expect((await write(customer, path + '/cancel')).status).toBe(201);
  } else {
    const second = (await claim(courier, id)).body.id;
    expect((await fail(first, true)).status).toBe(409);
    expect((await action(courier, second, 'start')).body).toMatchObject({ attempt: 2 });
    expect((await fail(second, false)).status).toBe(409);
    expect((await fail(second, true)).status).toBe(201);
    expect((await claim(courier, id)).status).toBe(409);
  }
  await app.get(PaymentService).refund(id, paymentId!);
  const { body } = await customer.get(path).expect(200);
  expect(body).toMatchObject({
    status: scenario === 'cancel after first' ? 'CANCELLED' : 'DELIVERY_FAILED',
    paymentStatus: 'REFUNDED', total,
    transactions: [{ refundStatus: 'SUCCEEDED', refundAmount: total }],
  });
  const [stock] = await db.query('SELECT held,on_hand FROM inventory_products WHERE id=$1', [productId]);
  expect(stock).toEqual({ held: 0, on_hand: 4 });
  const [promo] = await db.query('SELECT state FROM promotion_usage WHERE order_ref=$1', [id]);
  expect(promo.state).toBe('RELEASED');
  const [ledger] = await db.query('SELECT count(*)::int AS count FROM sales_point_ledger WHERE order_id=$1', [id]);
  expect(ledger.count).toBe(0);
});

it('D07-A serializes claim against a manager locking the same employee', async () => {
  const { id } = await checkout();
  const { agent: courier, id: courierId } = await signIn('delivery.demo');
  const { agent: manager } = await signIn('manager.demo');
  const [claimResult, lockResult] = await Promise.all([
    claim(courier, id),
    write(manager, '/api/staff/' + courierId + '/status', { status: 'LOCKED', reason: 'Kiểm thử cạnh tranh' }, 'patch'),
  ]);
  const [row] = await db.query(
    `SELECT a.status AS employee, o.status AS "order",
      EXISTS(SELECT 1 FROM staff_open_work WHERE work_id=o.id AND account_id=a.id) AS assigned
     FROM accounts a CROSS JOIN sales_orders o WHERE a.id=$1 AND o.id=$2`, [courierId, id],
  );
  if (claimResult.status === 201) {
    expect(lockResult.status).toBe(409);
    expect(row).toEqual({ employee: 'ACTIVE', order: 'ASSIGNED', assigned: true });
  } else {
    expect(claimResult.status).toBe(401);
    expect(lockResult.status).toBe(204);
    expect(row).toEqual({ employee: 'LOCKED', order: 'READY_FOR_DELIVERY', assigned: false });
  }
});

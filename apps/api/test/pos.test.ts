import { randomBytes, randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';
import { PosPayments } from '../src/pos/pos-payments';
import { PaymentService } from '../src/sales/payment.service';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');
const password = randomBytes(24).toString('hex');
const base = '/api/pos/attempts';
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
  await seedDemo(db,password);
});
afterAll(async () => {
  await app?.close();
  if (db?.isInitialized) await db.destroy();
});

async function write(agent: Agent, path: string, data: object = {}, method: 'post' | 'put' = 'post') {
  const { body } = await agent.get('/api/auth/csrf').expect(200);
  return agent[method](path).set('x-csrf-token', body.proof).send(data);
}

async function signIn(identifier: string, portal = 'staff') {
  const agent = request.agent(app.getHttpServer());
  const { status, body } = await write(agent, '/api/auth/login', { identifier, portal, password });
  expect(status).toBe(200);
  return { agent, id: body.id as string };
}

async function product({ stock = 4, price = 65000 } = {}) {
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('POS-TEST','Quầy thử') RETURNING id");
  const [row] = await db.query(
    `INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold,on_hand)
     VALUES($1,'POS-TEST','POS-TEST','Sữa','Hộp',$2,0,$3) RETURNING id`, [category.id,price,stock],
  );
  return row.id as string;
}

async function campaign() {
  const [row] = await db.query(
    `INSERT INTO promotions(name,active,kind,value,minimum,channel,member_limit,starts_at,ends_at)
     VALUES('Ưu đãi thử',true,'FIXED',5000,0,'BOTH',1,clock_timestamp()-interval '1 minute',
       clock_timestamp()+interval '1 hour') RETURNING id`,
  );
  return row.id as string;
}

const item = (productId: string) => [{ productId, quantity: 1 }];
const cash = (agent: Agent, id: string, received: number) => write(agent, base + '/' + id + '/cash', { received });

it('E2E-04/22: creates one guest invoice, rejects benefits, protects owner, and records cash once', async () => {
  const productId = await product();
  const { agent: staff } = await signIn('cashier.demo');
  const { agent: manager } = await signIn('manager.demo');
  await db.query(`INSERT INTO accounts(name,role,portal,identifier,password_hash)
    SELECT 'Thu ngân thứ hai',role,portal,'cashier.two',password_hash FROM accounts WHERE identifier='cashier.demo'`);
  const { agent: other } = await signIn('cashier.two');
  const payload = { method: 'CASH', lines: item(productId) };
  await manager.get(base).expect(403);
  await staff.post(base).send(payload).expect(403);
  expect((await write(staff,base,{ ...payload, points: 100, consent: true })).status).toBe(400);
  expect((await write(staff,base,{ ...payload, promotionId: await campaign() })).status).toBe(400);
  const opened = await write(staff,base,payload);
  expect(opened.status).toBe(201);
  const { id,total } = opened.body;
  await other.get(base + '/' + id).expect(404);
  expect((await cash(other,id,total)).status).toBe(404);
  expect((await cash(staff,id,total-1)).body.paymentStatus).toBe('RECONCILIATION');
  const results = await Promise.all([cash(staff,id,total),cash(staff,id,total)]);
  expect(results.map(result => result.status)).toEqual([201,201]);
  const invoice = results[0].body.invoiceId;
  expect(results[1].body.invoiceId).toBe(invoice);
  const info = await staff.get('/api/pos/invoices/' + invoice).expect(200);
  expect(info.body).toMatchObject({ status:'COMPLETED', total:65000, memberId:null, points:0, discount:0 });
  await other.get('/api/pos/invoices/' + invoice).expect(404);
  const [stock] = await db.query('SELECT held,on_hand FROM inventory_products WHERE id=$1',[productId]);
  expect(stock).toEqual({ held:0,on_hand:3 });
});

it('E2E-03/31: records member consent, settles points and separates online order history', async () => {
  const productId = await product();
  const promotionId = await campaign();
  const { agent: cashier, id: cashierId } = await signIn('cashier.demo');
  const { agent: customer, id:memberId } = await signIn('0300000001','customer');
  await db.query('UPDATE loyalty_accounts SET balance=100 WHERE account_id=$1',[memberId]);
  const pending = { method:'TRANSFER', simulation:'SUCCESS', lines:item(productId), memberId, promotionId, points:100 };
  expect((await write(cashier,base,pending)).status).toBe(400);
  const res = await write(cashier,base,{ ...pending, consent:true });
  expect(res.status).toBe(201);
  await app.get(PosPayments).tick();
  const attempt = await cashier.get(base + '/' + res.body.id).expect(200);
  expect(attempt.body).toMatchObject({ total:50000, discount:5000, pointConsent:true, status:'COMPLETED' });
  const [consent] = await db.query(
    `SELECT s.cashier_id, o.point_consent, o.points
      FROM sales_orders o JOIN pos_sales s ON s.id=o.pos_sale_id WHERE o.id=$1`, [res.body.id],
  );
  expect(consent).toEqual({ cashier_id:cashierId, point_consent:true, points:'100' });
  await customer.get('/api/sales/orders').expect(200,[]);
  await customer.get('/api/sales/orders/' + res.body.id).expect(404);
  const { body } = await customer.get('/api/sales/loyalty').expect(200);
  expect(body).toMatchObject({ balance:5, held:0, purchases:[{ id:res.body.id, total:50000, channel:'POS' }],
    entries:[{kind:'EARN',points:5,channel:'POS'},{kind:'SPEND',points:100,channel:'POS'}] });
});

it('settles zero due internally without a captured or refunded receipt', async () => {
  const productId = await product({ price:0 });
  const { agent: cashier } = await signIn('cashier.demo');
  const res = await write(cashier,base,{ method:'TRANSFER', simulation:'FAILURE', lines:item(productId) });
  expect(res.status).toBe(201);
  expect((await cashier.get(base + '/' + res.body.id).expect(200)).body).toMatchObject({
    total:0,status:'COMPLETED',paymentStatus:'PAID',receipts:[],
  });
  expect(await db.query('SELECT id FROM pos_transfer_events')).toHaveLength(0);
});

it('D11 preserves timed-out holds, releases a verified uncollected attempt, and refunds late success without affecting retry', async () => {
  const productId = await product();
  const { agent: cashier } = await signIn('cashier.demo');
  const payments = app.get(PosPayments);
  const initial = await write(cashier,base,{ method:'TRANSFER', simulation:'WAIT', lines:item(productId) });
  expect(initial.status).toBe(201);
  const { id,saleId,total } = initial.body;
  await payments.expire(id);
  expect((await cashier.get(base + '/' + id).expect(200)).body.paymentStatus).toBe('PENDING');
  await db.query('UPDATE sales_orders SET deadline=clock_timestamp() WHERE id=$1',[id]);
  await payments.expire(id);
  expect((await cashier.get(base + '/' + id).expect(200)).body.paymentStatus).toBe('RECONCILIATION');
  expect((await write(cashier,base,{ saleId, method:'CASH', lines:item(productId) })).status).toBe(409);
  expect((await db.query('SELECT held FROM inventory_products WHERE id=$1',[productId]))[0].held).toBe(1);
  expect((await write(cashier,base + '/' + id + '/simulate',{ success:false })).status).toBe(201);
  await payments.tick();
  expect((await db.query('SELECT held FROM inventory_products WHERE id=$1',[productId]))[0].held).toBe(0);
  await db.query('UPDATE inventory_products SET price=70000 WHERE id=$1',[productId]);
  const retry = await write(cashier,base,{ saleId, method:'CASH', lines:item(productId) });
  expect(retry.status).toBe(201);
  expect(retry.body.total).toBe(70000);
  await payments.queueTransfer(db.manager,id,true);
  await Promise.all([payments.tick(), payments.tick(), cash(cashier,retry.body.id,retry.body.total)]);
  const [late] = await db.query('SELECT id FROM sales_attempts WHERE order_id=$1 AND outcome=\'EXCESS\'',[id]);
  await Promise.all([app.get(PaymentService).refund(id,late.id), app.get(PaymentService).refund(id,late.id)]);
  const [refund] = await db.query('SELECT status,tries,amount::float8 FROM sales_refunds WHERE attempt_id=$1',[late.id]);
  expect(refund).toEqual({ status:'SUCCEEDED', tries:1, amount:total });
  expect((await cashier.get(base + '/' + id).expect(200)).body).toMatchObject({
    status:'CANCELLED', paymentStatus:'FAILED', invoiceId:null, receipts:[{ outcome:'EXCESS',refundStatus:'SUCCEEDED' }],
  });
  expect((await cashier.get('/api/pos/invoices').expect(200)).body).toHaveLength(1);
});

it.each(['stock','points','promotion'])('shares limited %s between online and POS', async resource => {
  const productId = await product({ stock:resource === 'stock' ? 1 : 4 });
  const { agent: cashier } = await signIn('cashier.demo');
  const { agent: customer,id:memberId } = await signIn('0300000001','customer');
  const [address] = await db.query(
    `INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail)
     VALUES($1,'Khách thử','0300000001','Hoàng Mai','Địa chỉ thử') RETURNING id`, [memberId],
  );
  const points = resource === 'points' ? 100 : 0;
  const promotionId = resource === 'promotion' ? await campaign() : undefined;
  if (points) await db.query('UPDATE loyalty_accounts SET balance=100 WHERE account_id=$1',[memberId]);
  expect((await write(customer,'/api/sales/cart/items/' + productId,{ quantity:1 },'put')).status).toBe(200);
  const outcomes = await Promise.all([
    write(cashier,base,{ method:'CASH', lines:item(productId), memberId, points, promotionId, consent:points > 0 }),
    write(customer,'/api/sales/orders',{ method:'COD', addressId:address.id, points, promotionId }),
  ]);
  expect(outcomes.map(result=>result.status).sort()).toEqual([201,409]);
  const [stock] = await db.query('SELECT held FROM inventory_products WHERE id=$1',[productId]);
  expect(stock.held).toBe(1);
});

it('replays a POS start once and serializes worker settlement and the same cashier starting new work', async () => {
  const productId = await product();
  const { agent: cashier } = await signIn('cashier.demo');
  const payload = { requestId: randomUUID(), method:'TRANSFER', simulation:'SUCCESS', lines:item(productId) };
  const [a,b] = await Promise.all([write(cashier,base,payload),write(cashier,base,payload)]);
  expect(a.status).toBe(201);
  expect(b.body).toEqual(a.body);
  const [before] = await db.query('SELECT held FROM inventory_products WHERE id=$1',[productId]);
  expect(before.held).toBe(1);
  const [, next] = await Promise.all([
    app.get(PosPayments).tick(),
    write(cashier,base,{ ...payload, method:'CASH', requestId:randomUUID() }),
  ]);
  expect(next.status).toBe(201);
  expect((await cashier.get('/api/pos/invoices').expect(200)).body).toHaveLength(1);
  const [after] = await db.query('SELECT held,on_hand FROM inventory_products WHERE id=$1',[productId]);
  expect(after).toEqual({ held:1,on_hand:3 });
});

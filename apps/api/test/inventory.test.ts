import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');

const password = randomBytes(24).toString('hex');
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
  await db.query('TRUNCATE catalog_categories, accounts, login_buckets CASCADE');
  await seedDemo(db,password);
});
afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});
function agent() { return request.agent(app.getHttpServer()); }

async function write(client: Agent, method: 'post' | 'patch', url: string, body: unknown) {
  const response = await client.get('/api/auth/csrf').expect(200);
  return client[method](url).set('x-csrf-token',response.body.proof).send(body as object);
}

async function operator(identifier = 'inventory.demo') {
  const client = agent();
  const loggedIn = await write(client,'post','/api/auth/login',{ portal:'staff',identifier,password });
  expect(loggedIn.status).toBe(200);
  return client;
}

async function fixture(client: Agent) {
  const category = await write(client, 'post','/api/inventory/categories',{ code:'FRUIT',name:'Trái cây',active:true });
  expect(category.status).toBe(201);
  const data = { categoryId:category.body.id, sku:'P01',barcode:'10000001',name:'Cam vàng',unit:'quả',price:12000,threshold:2,active:true };
  const result = await write(client,'post','/api/inventory/products',data);
  expect(result.status).toBe(201);
  return { url:'/api/inventory/products/'+result.body.id, id:result.body.id, data, categoryId:category.body.id };
}

it('AT-INV-01 through 03 and AT-PRD-01: category/product rules, price history, search and public projection', async () => {
  const client = await operator();
  const { url,id,data,categoryId } = await fixture(client);
  expect((await write(client,'post','/api/inventory/categories',{ code:'FRUIT',name:'Trùng',active:true })).status).toBe(409);
  expect((await write(client,'patch','/api/inventory/categories/'+categoryId,{ name:'Trái cây',active:false })).status).toBe(409);
  expect((await write(client,'post','/api/inventory/products',{...data, barcode:'10000002'})).status).toBe(409);
  expect((await write(client,'post','/api/inventory/products',{...data, sku:'P02'})).status).toBe(409);
  expect((await write(client,'post','/api/inventory/products',{...data, unit:' ', threshold:-1})).status).toBe(400);
  expect((await write(client,'patch',url+'/price',{price:-1})).status).toBe(400);
  expect((await write(client,'patch',url+'/price',{price:15000})).status).toBe(204);
  const history = (await client.get(url+'/movements').expect(200)).body;
  expect(history.prices[0]).toMatchObject({ oldPrice:12000,newPrice:15000,actor:'Nhân viên hàng hóa demo' });
  expect(history.prices[0].occurredAt).toBeTruthy();
  for (const q of ['Cam','p01','10000001']) {
    const catalog = await agent().get('/api/catalog/products').query({q,categoryId}).expect(200);
    expect(catalog.body).toEqual([{ id, categoryId,sku:'P01',barcode:'10000001',name:'Cam vàng',unit:'quả',price:15000,category:'Trái cây',available:0 }]);
  }
  await agent().get('/api/catalog/products/'+id).expect(200);
  expect((await write(client,'patch',url,{...data,price:15000,active:false})).status).toBe(200);
  await agent().get('/api/catalog/products/'+id).expect(404);
  expect((await write(client,'patch','/api/inventory/categories/'+categoryId,{name:'Trái cây',active:false})).status).toBe(204);
  expect((await write(client,'patch',url,{...data,price:15000,active:true})).status).toBe(409);
});

it('E2E-15 and E2E-27: preserves held balance, records only successful movements, alerts at the threshold', async () => {
  const client = await operator();
  const { url,id } = await fixture(client);
  expect((await write(client,'post',url+'/movements',{kind:'REPLENISH',delta:10,reason:'Nhập mẫu'})).status).toBe(201);
  await db.query('UPDATE inventory_products SET held=8 WHERE id=$1',[id]);
  expect((await write(client,'post',url+'/movements',{kind:'ADJUST',delta:-3,reason:'Hàng thiếu'})).status).toBe(409);
  expect((await write(client,'post',url+'/movements',{kind:'ADJUST',delta:1,reason:' '})).status).toBe(400);
  const view = await client.get('/api/inventory/products').expect(200);
  expect(view.body[0]).toMatchObject({onHand:10,held:8,available:2,threshold:2,warning:true});
  const history = await client.get(url+'/movements').expect(200);
  expect(history.body.movements).toHaveLength(1);
  expect(history.body.movements[0]).toMatchObject({delta:10,reason:'Nhập mẫu',actor:'Nhân viên hàng hóa demo'});
});

it('serializes competing stock reductions by distinct authorized workers', async () => {
  const client = await operator();
  const { url,id } = await fixture(client);
  await write(client,'post',url+'/movements',{kind:'REPLENISH',delta:10,reason:'Bổ sung'});
  await db.query('UPDATE inventory_products SET held=8 WHERE id=$1',[id]);
  await db.query(`INSERT INTO accounts(name,role,portal,identifier,password_hash)
    SELECT 'Kho hai',role,portal,'inventory.two',password_hash FROM accounts WHERE identifier='inventory.demo'`);
  const other = await operator('inventory.two');
  const results = await Promise.all([client,other].map(account =>
    write(account,'post',url+'/movements',{kind:'ADJUST',delta:-2,reason:'Kiểm kê'})));
  expect(results.map(result => result.status).sort()).toEqual([201,409]);
  const [stock] = await db.query('SELECT on_hand,held FROM inventory_products WHERE id=$1',[id]);
  expect(stock).toEqual({on_hand:8,held:8});
});

it('refuses reads and writes for roles outside inventory and refuses missing CSRF', async () => {
  const cashier = await operator('cashier.demo');
  await agent().get('/api/inventory/products').expect(401);
  await cashier.get('/api/inventory/products').expect(403);
  await cashier.get('/api/catalog/products').expect(200);
  expect((await write(cashier,'post','/api/inventory/categories',{code:'X',name:'X',active:true})).status).toBe(403);
  const client = await operator();
  await client.post('/api/inventory/categories').send({code:'X',name:'X',active:true}).expect(403);
});

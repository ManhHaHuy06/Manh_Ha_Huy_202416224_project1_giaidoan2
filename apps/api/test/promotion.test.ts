import { randomBytes, randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';
import { discountFor, PromotionService } from '../src/promotion/promotion.service';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');
const password = randomBytes(24).toString('hex');
let app: INestApplication;
let db: DataSource;
let service: PromotionService;
type Agent = ReturnType<typeof request.agent>;

beforeAll(async () => {
  process.env.DATABASE_URL = testUrl;
  process.env.SESSION_SECRET ||= randomBytes(24).toString('hex');
  process.env.APP_ORIGIN ||= 'http://127.0.0.1:5173';
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  db = app.get(DataSource);
  service = app.get(PromotionService);
  await db.runMigrations();
}, 30000);

beforeEach(async () => {
  await db.query('TRUNCATE promotions,catalog_categories,accounts,login_buckets CASCADE');
  await seedDemo(db,password);
});
afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

async function write(client: Agent, method:'post'|'patch', path:string, body:object) {
  const {body:csrf} = await client.get('/api/auth/csrf').expect(200);
  return client[method](path).set('x-csrf-token',csrf.proof).send(body);
}
async function login(identifier:string, portal='staff') {
  const client = request.agent(app.getHttpServer());
  const result = await write(client,'post','/api/auth/login',{identifier,portal,password});
  expect(result.status).toBe(200);
  return {client, id:result.body.id as string};
}

const data = () => ({name:'Ưu đãi kiểm thử',active:true,kind:'PERCENT',value:1250,cap:2000,minimum:10000,
  memberLimit:2,channel:'BOTH',startsAt:new Date(Date.now()-60000).toISOString(),endsAt:new Date(Date.now()+60000).toISOString()});
async function campaign() {
  const {client} = await login('manager.demo');
  const input = data();
  const result = await write(client,'post','/api/promotions',input);
  expect(result.status).toBe(201);
  return {client,input,id:result.body.id as string};
}
async function product() {
  const [category] = await db.query("INSERT INTO catalog_categories(code,name) VALUES('DEMO','Kiểm thử') RETURNING id");
  const [row] = await db.query(`INSERT INTO inventory_products(category_id,sku,barcode,name,unit,price,threshold)
    VALUES($1,'PROMO','PROMO','Sản phẩm','hộp',10001,0) RETURNING id`,[category.id]);
  return row.id as string;
}

test('AT-PRO-01 manager lifecycle, invalid inputs, and direct role denial', async () => {
  const {client,input,id} = await campaign();
  const cashier = (await login('cashier.demo')).client;
  await cashier.get('/api/promotions').expect(403);
  expect((await write(cashier,'post','/api/promotions',input)).status).toBe(403);
  for (const invalid of [{cap:null},{endsAt:input.startsAt},{value:10001},{memberLimit:0}]) {
    expect((await write(client,'patch','/api/promotions/'+id,{...input,...invalid})).status).toBe(400);
  }
  expect((await write(client,'patch','/api/promotions/'+id,{...input,active:false})).status).toBe(200);
  expect((await client.get('/api/promotions')).body[0]).toMatchObject({id,active:false});
  expect((await db.query('SELECT count(*)::int AS n FROM promotion_audit'))[0].n).toBe(2);
});

test('AT-PRO-02 preview trusts prices, filters channel, status, time and threshold', async () => {
  const {client,input,id} = await campaign();
  const member = await login('0300000001','customer');
  const cashier = await login('cashier.demo');
  const lines = [{productId:await product(),quantity:1}];
  const path = '/api/promotions/preview';
  const preview = await write(member.client,'post',path,{lines});
  expect(preview.body).toMatchObject({subtotal:10001,offers:[{campaignId:id,discount:1250}]});
  expect((await write(member.client,'post',path,{lines:[{...lines[0],quantity:2}]})).body.offers[0].discount).toBe(2000);
  expect((await write(member.client,'post',path,{lines,subtotal:99999})).status).toBe(400);
  expect((await write(member.client,'post',path,{lines,memberId:randomUUID()})).status).toBe(403);
  expect((await write(cashier.client,'post',path,{lines})).body.offers).toEqual([]);
  expect((await write(cashier.client,'post',path,{lines,memberId:member.id})).body.offers).toHaveLength(1);
  await db.query('UPDATE inventory_products SET price=$2 WHERE id=$1',[lines[0].productId,1500000000]);
  const large = await write(member.client,'post',path,{lines:[{...lines[0],quantity:2}]});
  expect(large.body).toMatchObject({subtotal:3000000000,offers:[{campaignId:id,discount:2000}]});
  await db.query('UPDATE inventory_products SET price=$2 WHERE id=$1',[lines[0].productId,10001]);
  const set = async (patch:object) =>
    expect((await write(client,'patch','/api/promotions/'+id,{...input,...patch})).status).toBe(200);
  await set({channel:'POS'});
  expect((await write(member.client,'post',path,{lines})).body.offers).toEqual([]);
  await set({minimum:10002});
  expect((await write(member.client,'post',path,{lines})).body.offers).toEqual([]);
  await set({startsAt:'2020-12-13T08:00:00Z',endsAt:'2020-12-13T09:00:00Z'});
  expect((await write(member.client,'post',path,{lines})).body.offers).toEqual([]);
  expect((await db.query('SELECT count(*)::int AS n FROM promotion_usage'))[0].n).toBe(0);
  expect(discountFor('FIXED',500,null,10)).toBe(10);
});

test('F04-A edit rejects below used + held and protects original snapshot', async () => {
  const {client,input,id} = await campaign();
  const member = await login('0300000001','customer');
  const payload = {campaignId:id,memberId:member.id,orderRef:randomUUID(),subtotal:10001,channel:'ONLINE' as const};
  const first = await db.transaction(tx => service.hold(tx,payload));
  await db.transaction(tx => service.transition(tx,payload.orderRef,'USED'));
  await db.transaction(tx => service.transition(tx,payload.orderRef,'USED'));
  const other = {...payload,orderRef:randomUUID()};
  await db.transaction(tx => service.hold(tx,other));
  expect((await write(client,'patch','/api/promotions/'+id,{...input,name:'Không được đổi',memberLimit:1})).status).toBe(409);
  expect((await client.get('/api/promotions')).body[0]).toMatchObject({name:input.name,memberLimit:2});
  expect((await write(client,'patch','/api/promotions/'+id,{...input,name:'Tên mới',value:5000})).status).toBe(200);
  expect(await db.transaction(tx => service.hold(tx,payload))).toEqual(first);
  await db.transaction(tx => service.transition(tx,other.orderRef,'RELEASED'));
  await db.transaction(tx => service.transition(tx,other.orderRef,'RELEASED'));
  await expect(db.transaction(tx => service.hold(tx,other))).rejects.toThrow();
  expect((await write(client,'patch','/api/promotions/'+id,{...input,memberLimit:1})).status).toBe(200);
});

test('serializes two hold attempts and a limit reduction against a hold', async () => {
  const {client,input,id} = await campaign();
  const member = await login('0300000001','customer');
  const payload = {campaignId:id,memberId:member.id,subtotal:10001,channel:'ONLINE' as const};
  const next = () => db.transaction(tx => service.hold(tx,{...payload,orderRef:randomUUID()}));
  await next();
  const [held, edited] = await Promise.all([
    next().then(() => true, () => false), write(client,'patch','/api/promotions/'+id,{...input,memberLimit:1}),
  ]);
  expect([held,edited.status]).toEqual(held ? [true,409] : [false,200]);
  expect((await Promise.allSettled([next(),next()])).every(result => result.status === 'rejected')).toBe(true);
  const isolated = await campaign();
  expect((await write(isolated.client,'patch','/api/promotions/'+isolated.id,{...isolated.input,memberLimit:1})).status).toBe(200);
  const contest = await Promise.allSettled([1,2].map(() => db.transaction(tx =>
    service.hold(tx,{...payload,campaignId:isolated.id,orderRef:randomUUID()}))));
  expect(contest.filter(result => result.status === 'fulfilled')).toHaveLength(1);
});

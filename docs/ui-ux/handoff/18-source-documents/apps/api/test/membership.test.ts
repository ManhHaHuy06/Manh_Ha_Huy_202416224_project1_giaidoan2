import { randomBytes, randomUUID } from 'node:crypto';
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
  await seedDemo(db, password);
});

afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

function agent() { return request.agent(app.getHttpServer()); }

async function write(client: Agent, method: 'post'|'patch'|'delete', path: string, body?: object) {
  const { body: csrf } = await client.get('/api/auth/csrf').expect(200);
  const req = client[method](path).set('x-csrf-token', csrf.proof);
  if (body) req.send(body);
  return req;
}

async function login(identifier: string, portal = 'staff') {
  const client = agent();
  const res = await write(client,'post','/api/auth/login',{ portal, identifier, password });
  expect(res.status).toBe(200);
  return { client, id: res.body.id };
}

it('AT-MEM-01: canonical concurrent duplicates create one account, profile and zero wallet', async () => {
  const responses = await Promise.all(['0340000012','+84340000012'].map(mobile =>
    write(agent(),'post','/api/members/register',{ name:'Hội viên mới',mobile,password })));
  expect(responses.map(result => result.status).sort()).toEqual([201,409]);
  expect(responses.find(result => result.status===201)?.body.memberCode).toMatch(/^HV-/);
  const rows = await db.query(
    `SELECT p.member_code,l.balance::float8 AS balance FROM accounts a JOIN member_profiles p ON p.account_id=a.id
     JOIN loyalty_accounts l ON l.account_id=a.id WHERE a.identifier=$1`,['+84340000012'],
  );
  expect(rows).toEqual([{ member_code: expect.stringMatching(/^HV-/), balance:0 }]);
});

it('AT-MEM-02/03: own profile and addresses, immutable mobile, concurrent default and scope denial', async () => {
  const {client} = await login('0300000001','customer');
  const profile = await client.get('/api/members/me').expect(200);
  expect(profile.body.mobile).toBe('+84300000001');
  expect((await write(client,'patch','/api/members/me',{name:'Tên đã sửa',email:'demo@example.test',birthDate:'2000-03-22'})).status).toBe(204);
  expect((await write(client,'patch','/api/members/me',{name:'Tên',mobile:'+84340000009'})).status).toBe(400);
  expect((await client.get('/api/members/me')).body).toMatchObject({name:'Tên đã sửa',mobile:profile.body.mobile,birthDate:'2000-03-22'});
  const address = {recipientName:'Người nhận',recipientPhone:'0300000001',ward:'Đống Đa',detail:'12 đường mẫu',isDefault:true};
  const { body: csrf } = await client.get('/api/auth/csrf').expect(200);
  const outcomes = await Promise.all([address,{...address,ward:'Hoàng Mai'}].map(data =>
    client.post('/api/members/me/addresses').set('x-csrf-token',csrf.proof).send(data)));
  expect(outcomes.map(item => item.status)).toEqual([201,201]);
  const list = (await client.get('/api/members/me/addresses').expect(200)).body;
  expect(list.filter((row: { isDefault: boolean }) => row.isDefault)).toHaveLength(1);
  expect((await write(client,'post','/api/members/me/addresses',{...address,ward:'Phường không phục vụ'})).status).toBe(400);
  await write(agent(),'post','/api/members/register',{name:'Khách hai',mobile:'0340000013',password});
  const second = await login('0340000013','customer');
  const path = '/api/members/me/addresses/'+list[0].id;
  expect((await write(second.client,'patch',path,address)).status).toBe(404);
  expect((await write(client,'patch',path,{...address,ward:'Hai Bà Trưng'})).status).toBe(200);
  expect((await write(client,'delete',path)).status).toBe(204);
});

it('AT-MEM-04/05: cashier projection, manager reason/audit and revocation', async () => {
  const member = await login('0300000001','customer');
  const cashier = await login('cashier.demo');
  const manager = await login('manager.demo');
  const results = (await cashier.client.get('/api/members/search').query({q:'0300000001'}).expect(200)).body;
  expect(results).toEqual([{id:member.id,name:'Hội viên demo',memberCode:expect.any(String),availablePoints:0}]);
  await member.client.get('/api/members/search').query({q:'Hội viên'}).expect(403);
  const path='/api/members/'+member.id+'/status';
  expect((await write(cashier.client,'patch',path,{status:'LOCKED',reason:'Sai quyền'})).status).toBe(403);
  expect((await write(manager.client,'patch',path,{status:'LOCKED',reason:' '})).status).toBe(400);
  expect((await write(manager.client,'patch',path,{status:'LOCKED',reason:'Kiểm tra hội viên'})).status).toBe(204);
  await member.client.get('/api/auth/me').expect(401);
  expect((await db.query('SELECT reason FROM account_status_history WHERE target_id=$1',[member.id]))[0].reason).toBe('Kiểm tra hội viên');
  expect((await write(manager.client,'patch',path,{status:'ACTIVE',reason:'Xác minh hoàn tất'})).status).toBe(204);
  await member.client.get('/api/auth/me').expect(401);
  await login('0300000001','customer');
});

it('AT-STF-01–03 and E2E-18: four groups, no manager and D07-A guards both work types', async () => {
  const manager = await login('manager.demo');
  const client = manager.client;
  const roles = ['SUPPORT_STAFF','DELIVERY_STAFF','CASHIER','INVENTORY_STAFF'];
  for (const role of roles) {
    const body = {name:role,role,username:'test.'+role.toLowerCase(),password};
    expect((await write(client,'post','/api/staff',body)).status).toBe(201);
  }
  expect((await write(client,'post','/api/staff',{name:'Quản lý khác',role:'SUPPORT_MANAGER',username:'manager.two',password})).status).toBe(400);
  const listed = (await client.get('/api/staff').expect(200)).body;
  expect(listed).toHaveLength(8);
  for (const [username,kind] of [['delivery.demo','DELIVERY'],['support.demo','SUPPORT']]) {
    const current = await login(username);
    const statusPath = '/api/staff/'+current.id+'/status';
    const workId = randomUUID();
    await db.query('INSERT INTO staff_open_work(kind,work_id,account_id) VALUES($1,$2,$3)',[kind,workId,current.id]);
    expect((await write(client,'patch',statusPath,{status:'LOCKED',reason:'Kiểm tra D07'})).status).toBe(409);
    await current.client.get('/api/auth/me').expect(200);
    expect(await db.query('SELECT account_id FROM staff_open_work WHERE work_id=$1',[workId])).toEqual([{ account_id:current.id }]);
    await db.query('DELETE FROM staff_open_work WHERE work_id=$1',[workId]);
    expect((await write(client,'patch',statusPath,{status:'LOCKED',reason:'Đã bàn giao'})).status).toBe(204);
    await current.client.get('/api/auth/me').expect(401);
    await expect(db.query('INSERT INTO staff_open_work(kind,work_id,account_id) VALUES($1,$2,$3)',[kind,randomUUID(),current.id])).rejects.toThrow();
    expect((await write(client,'patch',statusPath,{status:'ACTIVE',reason:'Mở tài khoản'})).status).toBe(204);
    await current.client.get('/api/auth/me').expect(401);
  }
  const cashier = await login('cashier.demo');
  await cashier.client.get('/api/staff').expect(403);
  expect((await write(client,'patch','/api/staff/'+cashier.id,{
    name:'Kho mới',username:'cashier.demo',role:'INVENTORY_STAFF',
  })).status).toBe(204);
  await cashier.client.get('/api/auth/me').expect(401);
});

it('D07-A serializes assignment creation against an ordinary lock', async () => {
  const manager = await login('manager.demo');
  const employee = await login('delivery.demo');
  const path = '/api/staff/' + employee.id + '/status';
  const workId = randomUUID();
  const [lock, assignment] = await Promise.all([
    write(manager.client,'patch',path,{status:'LOCKED',reason:'Kiểm chứng đồng thời'}),
    db.query("INSERT INTO staff_open_work(kind,work_id,account_id) VALUES('DELIVERY',$1,$2)",[workId,employee.id])
      .then(() => true, () => false),
  ]);
  expect([lock.status,assignment]).toEqual(assignment ? [409,true] : [204,false]);
  const [record] = await db.query(`SELECT status, EXISTS (
    SELECT 1 FROM staff_open_work w WHERE w.account_id=a.id
  ) AS assigned FROM accounts a WHERE a.id=$1`,[employee.id]);
  expect(record).toEqual(assignment ? {status:'ACTIVE',assigned:true} : {status:'LOCKED',assigned:false});
});

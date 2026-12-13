import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';
import { SupportDispatcher } from '../src/support/support-dispatcher';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');
const password = randomBytes(24).toString('hex');
const root = '/api/support';
const tickets = root + '/tickets';
let app: INestApplication;
let db: DataSource;
type Client = ReturnType<typeof request.agent>;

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
  await db.query('TRUNCATE accounts,login_buckets CASCADE');
  await seedDemo(db, password);
});

afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

async function write(client: Client, path: string, data: object = {}, method: 'post' | 'patch' = 'post') {
  const { body } = await client.get('/api/auth/csrf').expect(200);
  return client[method](path).set('x-csrf-token', body.proof).send(data);
}

async function login(identifier: string, portal = 'staff') {
  const agent = request.agent(app.getHttpServer());
  const res = await write(agent, '/api/auth/login', { identifier,portal,password });
  expect(res.status).toBe(200);
  return { agent, id: res.body.id as string };
}

async function secondStaff() {
  await db.query(`INSERT INTO accounts(name,role,portal,identifier,password_hash)
    SELECT 'Nhân viên thử',role,portal,'support.second',password_hash FROM accounts WHERE identifier='support.demo'`);
  return login('support.second');
}

async function secondCustomer() {
  const agent = request.agent(app.getHttpServer());
  expect((await write(agent,'/api/members/register',{ name:'Hội viên thử',mobile:'0340000013',password })).status).toBe(201);
  return login('0340000013','customer');
}

const setReady = (agent: Client, available: boolean) => write(agent,root+'/availability',{available},'patch');
const dispatch = () => app.get(SupportDispatcher).drain();
const newTicket = (agent: Client, subject: string, orderId?: string) =>
  write(agent,tickets,{ subject,category:'Đơn hàng',message:'Nội dung thử',orderId });
const command = (agent: Client,id: string,action: string,body?: object) => write(agent,tickets+'/'+id+'/'+action,body);

it('E2E-25: drains FIFO using Least Workload and the stable identifier on ties', async () => {
  const { agent: customer } = await login('0300000001','customer');
  const one = await login('support.demo');
  const two = await secondStaff();
  expect((await setReady(two.agent,true)).status).toBe(200);
  for (let i=0; i<4; i++) await newTicket(customer,'Tải hai '+i);
  await dispatch();
  await setReady(two.agent,false);
  await setReady(one.agent,true);
  for (let i=0; i<2; i++) await newTicket(customer,'Tải một '+i);
  await dispatch();
  await setReady(one.agent,false);
  const first = await newTicket(customer,'Yêu cầu vào trước');
  const second = await newTicket(customer,'Yêu cầu vào sau');
  await Promise.all([dispatch(),dispatch()]);
  await customer.get(tickets+'/'+first.body.id).expect(200).expect(res => expect(res.body.status).toBe('OPEN'));
  await setReady(one.agent,true);
  await setReady(two.agent,true);
  await Promise.all([dispatch(),dispatch()]);
  const assigned = await db.query(
    `SELECT h.ticket_id,h.to_assignee FROM support_history h JOIN support_tickets t ON t.id=h.ticket_id
     WHERE h.action='ASSIGNED' AND t.id=ANY($1::uuid[]) ORDER BY h.id`, [[first.body.id,second.body.id]],
  );
  expect(assigned).toEqual([
    { ticket_id:first.body.id,to_assignee:one.id }, { ticket_id:second.body.id,to_assignee:one.id },
  ]);
  const tie = await newTicket(customer,'Tải bằng nhau');
  await dispatch();
  expect((await customer.get(tickets+'/'+tie.body.id).expect(200)).body.assigneeId).toBe(two.id);
});

it('E2E-12: checks related order ownership and isolates private tickets', async () => {
  const owner=await login('0300000001','customer');
  const other=await secondCustomer();
  const manager=await login('manager.demo');
  const [order]=await db.query(
    `INSERT INTO sales_orders(account_id,method,status,payment_status,recipient,subtotal,promotion_discount,points,
       merchandise_total,shipping_fee,total)
     VALUES($1,'COD','READY_FOR_DELIVERY','UNPAID','{}',10,0,0,10,15000,15010) RETURNING id`, [owner.id],
  );
  await other.agent.get('/api/sales/orders/'+order.id).expect(404);
  expect((await newTicket(other.agent,'Sai đơn',order.id)).status).toBe(404);
  const created=await newTicket(owner.agent,'Đúng đơn',order.id);
  expect(created.status).toBe(201);
  await other.agent.get(tickets+'/'+created.body.id).expect(404);
  expect((await command(other.agent,created.body.id,'messages',{text:'Không có quyền'})).status).toBe(404);
  const detail=(await manager.agent.get(tickets+'/'+created.body.id).expect(200)).body;
  expect(detail).toMatchObject({orderId:order.id, status:'OPEN'});
});

it('E2E-13/24/30: confines messaging and transfer, retains resolved work, and lets only the owner close', async () => {
  const owner=await login('0300000001','customer');
  const one=await login('support.demo');
  const two=await secondStaff();
  const manager=await login('manager.demo');
  const created=await newTicket(owner.agent,'Kiểm tra vòng đời');
  const id=created.body.id;
  await setReady(one.agent,true);
  expect((await command(manager.agent,id,'transfer',{recipientId:one.id})).status).toBe(409);
  await dispatch();
  await setReady(one.agent,false);
  expect((await command(manager.agent,id,'transfer',{recipientId:two.id})).status).toBe(409);
  expect((await command(one.agent,id,'wait')).body.status).toBe('WAITING_CUSTOMER');
  expect((await command(owner.agent,id,'messages',{text:'Phản hồi'})).status).toBe(201);
  expect((await owner.agent.get(tickets+'/'+id).expect(200)).body.status).toBe('IN_PROGRESS');
  expect((await command(one.agent,id,'resolve',{text:'Kết quả xử lý'})).body.status).toBe('RESOLVED');
  await db.query("UPDATE support_tickets SET resolved_at=clock_timestamp()-interval '73 hours' WHERE id=$1",[id]);
  await dispatch();
  expect((await owner.agent.get(tickets+'/'+id).expect(200)).body.status).toBe('RESOLVED');
  const lock=await write(manager.agent,'/api/staff/'+one.id+'/status',{status:'LOCKED',reason:'Kiểm thử'},'patch');
  expect(lock.status).toBe(409);
  await setReady(two.agent,true);
  expect((await command(manager.agent,id,'transfer',{recipientId:two.id})).body).toMatchObject({status:'RESOLVED',assigneeId:two.id});
  expect((await command(one.agent,id,'messages',{text:'Người cũ'})).status).toBe(404);
  expect((await command(manager.agent,id,'messages',{text:'Quản lý'})).status).toBe(403);
  expect((await command(owner.agent,id,'messages',{text:'Ảnh',attachment:'ảnh.png'})).status).toBe(400);
  expect((await command(two.agent,id,'close')).status).toBe(403);
  expect((await command(owner.agent,id,'reopen')).body.status).toBe('IN_PROGRESS');
  expect((await command(two.agent,id,'resolve',{text:'Kết quả sau bàn giao'})).status).toBe(201);
  expect((await command(owner.agent,id,'close')).body.status).toBe('CLOSED');
  expect((await command(owner.agent,id,'messages',{text:'Đã đóng'})).status).toBe(409);
  expect((await owner.agent.get(tickets+'/'+id).expect(200)).body.history).toEqual(expect.arrayContaining([
    expect.objectContaining({action:'TRANSFERRED',fromAssignee:one.id,toAssignee:two.id,status:'RESOLVED'}),
  ]));
  expect(await db.query("SELECT work_id FROM staff_open_work WHERE kind='SUPPORT' AND work_id=$1",[id])).toHaveLength(0);
});

it('resets readiness transactionally after lock and assigns queued tickets only after explicit opt-in', async () => {
  const owner=await login('0300000001','customer');
  const one=await login('support.demo');
  const manager=await login('manager.demo');
  const status='/api/staff/'+one.id+'/status';
  await setReady(one.agent,true);
  expect((await write(manager.agent,status,{status:'LOCKED',reason:'Kiểm thử khóa'},'patch')).status).toBe(204);
  const queued=await newTicket(owner.agent,'Đang chờ');
  await dispatch();
  expect((await write(manager.agent,status,{status:'ACTIVE',reason:'Kiểm thử mở'},'patch')).status).toBe(204);
  const active=await login('support.demo');
  await active.agent.get(root+'/availability').expect(200,{available:false});
  await dispatch();
  expect((await owner.agent.get(tickets+'/'+queued.body.id).expect(200)).body.status).toBe('OPEN');
  await setReady(active.agent,true);
  await dispatch();
  expect((await owner.agent.get(tickets+'/'+queued.body.id).expect(200)).body.assigneeId).toBe(one.id);
});

it('E2E-30 revokes earlier staff after two transfers and preserves the full assignment trail', async () => {
  const owner=await login('0300000001','customer');
  const one=await login('support.demo');
  const two=await secondStaff();
  const manager=await login('manager.demo');
  await setReady(one.agent,true);
  await setReady(two.agent,true);
  const id=(await newTicket(owner.agent,'Hai lần bàn giao')).body.id;
  await Promise.all([dispatch(),dispatch()]);
  expect((await owner.agent.get(tickets+'/'+id).expect(200)).body.assigneeId).toBe(one.id);
  expect((await command(manager.agent,id,'transfer',{recipientId:two.id})).status).toBe(201);
  expect((await command(manager.agent,id,'transfer',{recipientId:one.id})).status).toBe(201);
  await two.agent.get(tickets+'/'+id).expect(404);
  expect((await command(two.agent,id,'messages',{text:'Người phụ trách trước'})).status).toBe(404);
  expect((await command(manager.agent,id,'messages',{text:'Quản lý'})).status).toBe(403);
  expect((await command(owner.agent,id,'messages',{text:'Tệp',attachment:'ảnh.png'})).status).toBe(400);
  const { body }=await manager.agent.get(tickets+'/'+id).expect(200);
  expect(body.history.filter((row: {action:string})=>row.action==='TRANSFERRED')).toMatchObject([
    { fromAssignee:one.id,toAssignee:two.id,fromName:'Nhân viên CSKH demo',toName:'Nhân viên thử' },
    { fromAssignee:two.id,toAssignee:one.id,fromName:'Nhân viên thử',toName:'Nhân viên CSKH demo' },
  ]);
});

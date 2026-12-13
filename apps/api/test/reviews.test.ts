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
type Client = ReturnType<typeof request.agent>;

beforeAll(async () => {
  process.env.DATABASE_URL = testUrl;
  process.env.SESSION_SECRET ||= randomBytes(24).toString('hex');
  process.env.APP_ORIGIN ||= 'http://127.0.0.1:5173';
  app = await createApp();
  await app.listen(0,'127.0.0.1');
  db = app.get(DataSource);
  await db.runMigrations();
},30000);
beforeEach(async () => {
  await db.query('TRUNCATE accounts,login_buckets CASCADE');
  await seedDemo(db,password);
});
afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

async function write(client: Client, path: string, data: object, method: 'post' | 'patch' = 'post') {
  const { body } = await client.get('/api/auth/csrf').expect(200);
  return client[method](path).set('x-csrf-token',body.proof).send(data);
}
async function login(identifier: string, portal = 'staff') {
  const agent = request.agent(app.getHttpServer());
  const result = await write(agent,'/api/auth/login',{identifier,portal,password});
  expect(result.status).toBe(200);
  return { agent,id:result.body.id as string };
}
const customer = () => login('0300000001','customer');
const own = (kind: string,id: string) => '/api/reviews/own/'+kind+'/'+id;
const internal = (kind: string,id?: string) => '/api/reviews/internal/'+kind+(id ? '/'+id : '');

async function completedOrder(owner: string | null, seconds = 60, pos = false) {
  let cashierId;
  let saleId;
  if (pos) {
    [{ id:cashierId }] = await db.query("SELECT id FROM accounts WHERE role='CASHIER'");
    [{ id:saleId }] = await db.query('INSERT INTO pos_sales(cashier_id) VALUES($1) RETURNING id',[cashierId]);
  }
  const [order] = await db.query(
    `INSERT INTO sales_orders(account_id,method,status,payment_status,recipient,subtotal,promotion_discount,
        points,merchandise_total,shipping_fee,total,deadline,channel,pos_sale_id)
     VALUES ($1,$2,'COMPLETED','PAID','{}',100,0,0,100,$3,100+$3,
       CASE WHEN $4='POS' THEN clock_timestamp() END,$4,$5) RETURNING id`,
    [owner,pos?'CASH':'COD',pos?0:15000,pos?'POS':'ONLINE',saleId??null],
  );
  await db.query(
    `INSERT INTO sales_order_history(order_id,action,status,occurred_at)
     VALUES($1,$2,'COMPLETED',clock_timestamp()-$3*interval '1 second')`,
    [order.id,pos?'POS_COMPLETED':'DELIVERY_COMPLETED',seconds],
  );
  return order.id as string;
}

async function staffTwo() {
  await db.query(`INSERT INTO accounts(name,role,portal,identifier,password_hash)
    SELECT 'CSKH thứ hai',role,portal,'support.second',password_hash FROM accounts WHERE identifier='support.demo'`);
  return login('support.second');
}

async function linkedTicket(owner: string, staff: string, options: { order?: string; closed?: boolean; resolver?: string; seconds?: number } = {}) {
  const [t] = await db.query(
    `INSERT INTO support_tickets(customer_id,order_id,assignee_id,subject,category,status,resolution,resolved_by,resolved_at,closed_at)
     VALUES($1,$2,$3,'Yêu cầu thử','Đơn hàng',$4,
       CASE WHEN $4='CLOSED' THEN 'Hoàn tất' END, CASE WHEN $4='CLOSED' THEN $5::uuid END,
       CASE WHEN $4='CLOSED' THEN clock_timestamp()-$6*interval '1 second' END,
       CASE WHEN $4='CLOSED' THEN clock_timestamp()-$6*interval '1 second' END) RETURNING id`,
    [owner,options.order??null,staff,options.closed?'CLOSED':'IN_PROGRESS',options.resolver??staff,options.seconds??60],
  );
  if (!options.closed) await db.query("INSERT INTO staff_open_work(kind,work_id,account_id) VALUES('SUPPORT',$1,$2)",[t.id,staff]);
  return t.id as string;
}

it('E2E-14/33 admits one online review and enforces the server cutoff for both channels', async () => {
  const member=await customer();
  const allowed=await completedOrder(member.id,30*86400-20);
  const expired=await completedOrder(member.id,30*86400,true);
  const pos=await completedOrder(member.id,60,true);
  const guest=await completedOrder(null,60,true);
  const incomplete=await completedOrder(member.id);
  await db.query("UPDATE sales_orders SET status='READY_FOR_DELIVERY' WHERE id=$1",[incomplete]);
  await member.agent.post(own('orders',allowed)).send({stars:4}).expect(403);
  expect((await write(member.agent,own('orders',allowed),{stars:6})).status).toBe(400);
  const outcomes=await Promise.all([
    write(member.agent,own('orders',allowed),{stars:4,comment:'  Đã nhận  '}),
    write(member.agent,own('orders',allowed),{stars:5,comment:'Lần sau'}),
  ]);
  expect(outcomes.map(result=>result.status).sort()).toEqual([201,409]);
  expect((await member.agent.get(own('orders',allowed)).expect(200)).body).toMatchObject({
    eligible:false,review:outcomes.find(result=>result.status===201)!.body,
  });
  expect((await write(member.agent,own('orders',expired),{stars:5})).status).toBe(409);
  expect((await write(member.agent,own('orders',incomplete),{stars:5})).status).toBe(409);
  expect((await member.agent.get(own('orders',pos)).expect(200)).body).toMatchObject({ eligible:true, review:null });
  expect((await write(member.agent,own('orders',pos),{stars:5})).status).toBe(201);
  await member.agent.get(own('orders',guest)).expect(404);
  await member.agent.patch(own('orders',allowed)).send({stars:1}).expect(404);
});

it('E2E-26 keeps support reviews private, immutable and issued only on recent closed tickets', async () => {
  const member=await customer();
  const staff=await login('support.demo');
  const actor=request.agent(app.getHttpServer());
  expect((await write(actor,'/api/members/register',{name:'Hội viên khác',mobile:'0340000013',password})).status).toBe(201);
  const other=await login('0340000013','customer');
  const open=await linkedTicket(member.id,staff.id);
  const closed=await linkedTicket(member.id,staff.id,{closed:true});
  const stale=await linkedTicket(member.id,staff.id,{closed:true,seconds:30*86400});
  expect((await write(other.agent,own('tickets',closed),{stars:4})).status).toBe(404);
  await other.agent.get(own('tickets',closed)).expect(404);
  expect((await write(member.agent,own('tickets',open),{stars:4})).status).toBe(409);
  expect((await write(member.agent,own('tickets',stale),{stars:4})).status).toBe(409);
  expect((await write(member.agent,own('tickets',closed),{stars:5,comment:' '})).body.comment).toBeNull();
  expect((await write(member.agent,own('tickets',closed),{stars:1})).status).toBe(409);
  expect((await member.agent.get(own('tickets',closed)).expect(200)).body.review.stars).toBe(5);
});

it('scopes list and direct reads to the exact linked order and assignee at ticket closure', async () => {
  const member=await customer();
  const one=await login('support.demo');
  const two=await staffTwo();
  const manager=await login('manager.demo');
  const assigned=await completedOrder(member.id);
  const unrelated=await completedOrder(member.id);
  const closedOrder=await completedOrder(member.id);
  const ticket=await linkedTicket(member.id,one.id,{order:assigned});
  const closed=await linkedTicket(member.id,two.id,{closed:true,resolver:one.id,order:closedOrder});
  for (const id of [assigned,unrelated,closedOrder]) {
    expect((await write(member.agent,own('orders',id),{stars:4})).status).toBe(201);
  }
  expect((await write(member.agent,own('tickets',closed),{stars:5})).status).toBe(201);
  await member.agent.get(internal('orders')).expect(403);
  const listBefore=(await one.agent.get(internal('orders')).expect(200)).body;
  expect(listBefore.map((row:{id:string})=>row.id)).toEqual([assigned]);
  await one.agent.get(internal('orders')+'?offset=1').expect(200,[]);
  await one.agent.get(internal('orders',unrelated)).expect(404);
  await one.agent.get(internal('tickets',closed)).expect(404);
  expect((await two.agent.get(internal('tickets',closed)).expect(200)).body.resolverId).toBe(one.id);
  expect((await two.agent.get(internal('orders',closedOrder)).expect(200)).body.id).toBe(closedOrder);
  expect((await write(two.agent,'/api/support/availability',{available:true},'patch')).status).toBe(200);
  expect((await write(manager.agent,'/api/support/tickets/'+ticket+'/transfer',{recipientId:two.id})).status).toBe(201);
  await one.agent.get(internal('orders',assigned)).expect(404);
  await two.agent.get(internal('orders',assigned)).expect(200);
  const { body }=await manager.agent.get(internal('orders')).expect(200);
  expect(body).toHaveLength(3);
  expect(body[0]).not.toHaveProperty('customerPhone');
  expect((await manager.agent.get(internal('tickets')).expect(200)).body).toHaveLength(1);
});

import { randomBytes } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { seedDemo } from '../src/bootstrap';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a dedicated PostgreSQL test database');
const password = randomBytes(24).toString('hex');
const route = '/api/reports/operations';
const period = '?start=2026-08-01&end=2026-08-02';
const start = '2026-07-31T17:00:00Z';
const end = '2026-08-01T17:00:00Z';
let app: INestApplication;
let db: DataSource;

beforeAll(async () => {
  process.env.DATABASE_URL = testUrl;
  process.env.SESSION_SECRET ||= randomBytes(24).toString('hex');
  process.env.APP_ORIGIN ||= 'http://127.0.0.1:5173';
  app = await createApp();
  db = app.get(DataSource);
  await db.runMigrations();
  await app.listen(0, '127.0.0.1');
}, 30000);
beforeEach(async () => {
  await db.query('TRUNCATE accounts,login_buckets CASCADE');
  await seedDemo(db,password);
});
afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

async function login(identifier: string, portal = 'staff') {
  const agent = request.agent(app.getHttpServer());
  const { body } = await agent.get('/api/auth/csrf').expect(200);
  await agent.post('/api/auth/login').set('x-csrf-token', body.proof).send({ identifier, portal, password }).expect(200);
  return agent;
}

it('restricts direct reads and rejects invalid periods and channels', async () => {
  await request(app.getHttpServer()).get(route + period).expect(401);
  await (await login('support.demo')).get(route + period).expect(403);
  await (await login('0300000001', 'customer')).get(route + period).expect(403);
  const manager = await login('manager.demo');
  await manager.get(route + '?start=2026-02-30&end=2026-03-03').expect(400);
  await manager.get(route + '?start=2026-08-02&end=2026-08-02').expect(400);
  await manager.get(route + period + '&channel=OTHER').expect(400);
});

it('E2E-16 returns explicit zeros and unavailable ratios for an empty historical period', async () => {
  const manager = await login('manager.demo');
  const { body } = await manager.get(route + '?start=2000-01-01&end=2000-01-02').expect(200);
  expect(body).toMatchObject({
    M01:0, M02:0, M03:0, M04:null, M05:0, M06:'0', M07:0, M08:null,
    M09:{ ONLINE:null, POS:null }, M10:null, M11:0, M12:null, M13:null, M14:0,
    M15:null, M16:{ orders:null, tickets:null }, M17:{ orders:null, tickets:null },
    M18:{ orders:null, tickets:null }, M19:null, M20:0, M21:null, M22:null, M23:null,
    M24:{ earned:0, spent:0 }, M25:0, M26:null, M27:'0',
    M28:{ OPEN:0, IN_PROGRESS:0, WAITING_CUSTOMER:0, RESOLVED:0 },
  });
});

async function order(owner: string | null, value: number, at: string, channel = 'ONLINE', status = 'COMPLETED', held = 0) {
  let sale = null;
  if (channel === 'POS') {
    const [pos] = await db.query("INSERT INTO pos_sales(cashier_id) SELECT id FROM accounts WHERE role='CASHIER' RETURNING id");
    sale = pos.id;
  }
  const [row] = await db.query(
    `INSERT INTO sales_orders(account_id,method,status,payment_status,recipient,subtotal,promotion_discount,
       points,merchandise_total,shipping_fee,total,deadline,channel,pos_sale_id,created_at)
     VALUES($1,CASE WHEN $5='POS' THEN 'CASH' ELSE 'COD' END,$6,
       CASE WHEN $6='COMPLETED' THEN 'PAID' ELSE 'UNPAID' END,'{}',
       $2::bigint+$7::bigint*100,0,$7,$2,CASE WHEN $5='POS' THEN 0 ELSE 15000 END,
       $2::bigint+CASE WHEN $5='POS' THEN 0 ELSE 15000 END,
       CASE WHEN $5='POS' THEN $3::timestamptz END,$5,$4,$3) RETURNING id`,
    [owner,value,at,sale,channel,status,held],
  );
  if (status === 'COMPLETED') {
    await db.query("INSERT INTO sales_order_history(order_id,action,status,occurred_at) VALUES($1,$2,'COMPLETED',$3)",
      [row.id,channel === 'POS' ? 'POS_COMPLETED' : 'DELIVERY_COMPLETED',at]);
  }
  return row.id as string;
}

it('reports all metric families with Vietnam day boundaries, guest POS and current holdings', async () => {
  const [member] = await db.query("SELECT account_id AS id FROM member_profiles");
  const [staff] = await db.query("SELECT id FROM accounts WHERE role='SUPPORT_STAFF'");
  const [driver] = await db.query("SELECT id FROM accounts WHERE role='DELIVERY_STAFF'");
  await db.query('UPDATE member_profiles SET registered_at=$2 WHERE account_id=$1', [member.id,start]);
  const first = await order(member.id,100,start);
  await order(member.id,200,start);
  await order(null,300,start,'POS');
  await order(null,400,end,'POS');
  await order(member.id,100,start,'ONLINE','CANCELLED');
  await order(null,100,start,'POS','PENDING_PAYMENT');
  await order(member.id,100,end,'ONLINE','READY_FOR_DELIVERY',2);
  await db.query('UPDATE loyalty_accounts SET balance=10,held=2 WHERE account_id=$1', [member.id]);
  await db.query("INSERT INTO sales_point_ledger(order_id,account_id,kind,points,occurred_at) VALUES($1,$2,'EARN',5,$3),($1,$2,'SPEND',2,$3)", [first,member.id,start]);
  await db.query('INSERT INTO order_reviews(order_id,stars,created_at) VALUES($1,4,$2)', [first,start]);
  await db.query(
    `INSERT INTO delivery_assignments(order_id,staff_id,started_at,attempt,closed_at,outcome)
     VALUES($1,$2,$3::timestamptz-interval '2 minutes',1,$3,'DELIVERED')`, [first,driver.id,start],
  );
  const [ticket] = await db.query(
    `INSERT INTO support_tickets(customer_id,assignee_id,subject,category,status,resolution,resolved_by,resolved_at,closed_at,created_at)
     VALUES($1,$2,'Yêu cầu thử','Đơn hàng','CLOSED','Hoàn tất',$2,$3::timestamptz+interval '10 minutes',
       $3::timestamptz+interval '20 minutes',$3) RETURNING id`, [member.id,staff.id,start],
  );
  await db.query("INSERT INTO support_messages(ticket_id,sender_id,body,created_at) VALUES($1,$2,'Hỏi',$4),($1,$3,'Đáp',$4::timestamptz+interval '1 minute')", [ticket.id,member.id,staff.id,start]);
  await db.query('INSERT INTO support_reviews(ticket_id,stars,created_at) VALUES($1,2,$2)', [ticket.id,start]);
  await db.query("INSERT INTO support_tickets(customer_id,subject,category,status,created_at) VALUES($1,'Chờ','Đơn hàng','OPEN',$2)", [member.id,end]);
  const manager = await login('manager.demo');
  const { body } = await manager.get(route + period).expect(200);
  expect(body).toMatchObject({
    M01:1,M02:1,M03:1,M04:1,M05:0,M06:'600',M07:3,M08:200,M09:{ ONLINE:0.5,POS:0.5 },
    M10:2,M11:4,M12:0.25,M13:0.75,M14:0,M15:120,M16:{ orders:4,tickets:2 },
    M17:{ orders:1,tickets:0 },M18:{ orders:0,tickets:1 },M19:0.5,M20:1,M21:1,
    M22:60,M23:600,M24:{ earned:5,spent:2 },M25:2,M26:1,M27:'30000',
    M28:{ OPEN:1,IN_PROGRESS:0,WAITING_CUSTOMER:0,RESOLVED:0 },
  });
  expect((await manager.get(route + period + '&channel=POS').expect(200)).body).toMatchObject({
    M01:1,M03:0,M06:'300',M07:1,M09:{ ONLINE:0.5,POS:0.5 },M11:1,M15:null,
    M16:{ orders:null,tickets:2 },M24:{ earned:0,spent:0 },M25:0,M27:'0',
  });
});

it('excludes the exact 90-day boundary from inactivity and discloses undated records', async () => {
  const [member] = await db.query("SELECT account_id AS id FROM member_profiles");
  await db.query('UPDATE member_profiles SET registered_at=NULL WHERE account_id=$1', [member.id]);
  const manager = await login('manager.demo');
  await order(member.id,100,'2026-05-03T16:59:59Z');
  expect((await manager.get(route + period).expect(200)).body).toMatchObject({
    M01:0,M02:0,M05:1,undatedProfiles:1,uncertainTotalProfiles:1,
  });
  await order(member.id,100,'2026-05-03T17:00:00Z');
  await order(member.id,100,end);
  expect((await manager.get(route + period).expect(200)).body.M05).toBe(0);
});

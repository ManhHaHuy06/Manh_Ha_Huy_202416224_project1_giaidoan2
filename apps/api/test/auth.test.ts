import { INestApplication } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createApp } from '../src/main';
import { bootstrapManager, seedDemo } from '../src/bootstrap';
import { accountView } from '../src/auth/auth.service';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error('TEST_DATABASE_URL must point to a dedicated PostgreSQL test database');
if (!new URL(testUrl).pathname.endsWith('_test')) throw new Error('Use a database whose name ends in _test');

const password = randomBytes(24).toString('hex');
const revised = randomBytes(24).toString('hex');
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
  await db.query('TRUNCATE accounts, auth_sessions, auth_audit, login_buckets CASCADE');
}, 30000);

beforeEach(async () => {
  await db.query('TRUNCATE accounts, auth_sessions, auth_audit, login_buckets CASCADE');
  await seedDemo(db, password);
});

afterAll(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
});

function agent() { return request.agent(app.getHttpServer()); }

async function post(client: Client, path: string) {
  const token = await proof(client);
  return { send: (body?: object) => client.post(path).set('x-csrf-token', token).send(body) };
}

async function proof(client: Client) {
  return (await client.get('/api/auth/csrf').expect(200)).body.proof as string;
}

async function login(client: Client, identifier: string, portal = 'staff', input = password) {
  return (await post(client, '/api/auth/login')).send({ portal, identifier, password: input });
}

it('authorizes six roles and distinguishes portals, identity aliases and record ownership', async () => {
  const customer = agent();
  const initial = await login(customer, '0300000001', 'customer');
  expect(initial.status).toBe(200);
  const member = await login(agent(), '+84300000001', 'customer');
  expect(member.body.id).toBe(initial.body.id);
  expect(Object.keys(initial.body).sort()).toEqual(['id', 'name', 'role']);
  await customer.get('/api/auth/landing/CUSTOMER').expect(200);
  await customer.get('/api/auth/landing/CASHIER').expect(403);
  await customer.get('/api/auth/accounts/' + initial.body.id).expect(200);
  await agent().get('/api/auth/me').expect(401);
  expect((await login(agent(), 'manager.demo', 'customer')).status).toBe(401);
  expect((await login(agent(), '0300000001', 'staff')).status).toBe(401);

  const cases = [
    ['SUPPORT_STAFF', 'support.demo'], ['SUPPORT_MANAGER', 'MANAGER.Demo'],
    ['DELIVERY_STAFF', 'delivery.demo'], ['CASHIER', 'cashier.demo'], ['INVENTORY_STAFF', 'inventory.demo'],
  ];
  for (const [role, id] of cases) {
    const client = agent();
    const response = await login(client, id);
    expect(response.body.role).toBe(role);
    await client.get('/api/auth/landing/' + role).expect(200);
    await customer.get('/api/auth/accounts/' + response.body.id).expect(403);
  }
});

it('throttles the fifth failure, permits retry after expiry and resets on success', async () => {
  const client = agent();
  for (let index = 0; index < 5; index++) expect((await login(client, 'cashier.demo', 'staff', revised)).status).toBe(401);
  expect((await login(client, 'CASHIER.DEMO')).status).toBe(429);
  expect((await db.query("SELECT status FROM accounts WHERE identifier = 'cashier.demo'"))[0].status).toBe('ACTIVE');
  await db.query("UPDATE login_buckets SET restricted_until = clock_timestamp() - interval '1 second', failures = ARRAY[clock_timestamp() - interval '16 minutes']");
  expect((await login(client, 'cashier.demo')).status).toBe(200);
  expect((await db.query('SELECT count(*)::int AS n FROM login_buckets WHERE cardinality(failures) > 0'))[0].n).toBe(0);
});

it('isolates logout and revokes every session on password changes or locks', async () => {
  const one = agent();
  const two = agent();
  const first = await login(one, 'support.demo');
  await login(two, 'support.demo');
  await (await post(one, '/api/auth/logout')).send().expect(204);
  await one.get('/api/auth/me').expect(401);
  await two.get('/api/auth/me').expect(200);
  await login(one, 'support.demo');
  await one.post('/api/auth/password').send({ currentPassword: password, newPassword: revised }).expect(403);
  await (await post(one, '/api/auth/password')).send({ currentPassword: revised, newPassword: revised }).expect(400);
  await two.get('/api/auth/me').expect(200);
  await (await post(one, '/api/auth/password')).send({ currentPassword: password, newPassword: revised }).expect(204);
  await one.get('/api/auth/me').expect(401);
  await two.get('/api/auth/me').expect(401);
  expect((await login(one, 'support.demo')).status).toBe(401);
  expect((await login(one, 'support.demo', 'staff', revised)).status).toBe(200);
  expect((await login(two, 'support.demo', 'staff', revised)).status).toBe(200);
  await db.query("UPDATE accounts SET status = 'LOCKED' WHERE id = $1", [first.body.id]);
  await one.get('/api/auth/me').expect(401);
  await two.get('/api/auth/me').expect(401);
  expect((await login(agent(), 'support.demo', 'staff', revised)).status).toBe(401);
  await db.query("UPDATE accounts SET status = 'ACTIVE' WHERE id = $1", [first.body.id]);
  await one.get('/api/auth/me').expect(401);
  await two.get('/api/auth/me').expect(401);
  expect((await login(one, 'support.demo', 'staff', revised)).status).toBe(200);
});

it('does not extend the session through passive reads and enforces both deadlines', async () => {
  const client = agent();
  await login(client, 'delivery.demo');
  await db.query("UPDATE auth_sessions SET last_activity_at = clock_timestamp() - interval '29 minutes'");
  const old = (await db.query('SELECT last_activity_at FROM auth_sessions'))[0].last_activity_at;
  await client.get('/api/auth/me').expect(200);
  expect((await db.query('SELECT last_activity_at FROM auth_sessions'))[0].last_activity_at).toEqual(old);
  await (await post(client, '/api/auth/activity')).send().expect(204);
  expect((await db.query('SELECT last_activity_at FROM auth_sessions'))[0].last_activity_at > old).toBe(true);
  await db.query("UPDATE auth_sessions SET last_activity_at = clock_timestamp() - interval '30 minutes'");
  await client.get('/api/auth/me').expect(401);
  await db.query("UPDATE auth_sessions SET last_activity_at = clock_timestamp(), created_at = clock_timestamp() - interval '8 hours'");
  await client.get('/api/auth/me').expect(401);
});

it('retains the first manager, strips protected fields and rejects malformed input', async () => {
  expect(await bootstrapManager(db, { identifier: 'other.demo', name: 'Quản lý khác', password: revised })).toBe(false);
  const [manager] = await db.query("SELECT * FROM accounts WHERE role = 'SUPPORT_MANAGER'");
  expect(accountView(manager).name).toBe('Quản lý demo');
  expect((await login(agent(), 'manager.demo')).status).toBe(200);
  expect((await login(agent(), 'manager.demo', 'staff', revised)).status).toBe(401);
  const client = agent();
  await (await post(client, '/api/auth/login')).send({ portal: 'unknown', identifier: 'manager.demo', password }).expect(400);
});

it('serializes concurrent failures against the same canonical identity', async () => {
  const attempts = await Promise.all(Array.from({ length: 6 }, (_, index) =>
    login(agent(), index % 2 ? 'CASHIER.DEMO' : 'cashier.demo', 'staff', revised)));
  expect(attempts.map(item => item.status).sort()).toEqual([401, 401, 401, 401, 401, 429]);
  expect((await login(agent(), 'cashier.demo')).status).toBe(429);
});

it('retains active sessions and demo data after reopening the backend', async () => {
  const response = await login(agent(), 'manager.demo');
  expect(response.status).toBe(200);
  const cookies = response.get('set-cookie') as unknown as string[];
  const session = cookies.find(value => value.startsWith('crm_session='))!.split(';')[0];
  const accountId = response.body.id;

  await app.close();
  await db.destroy();
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  db = app.get(DataSource);

  const current = await agent().get('/api/auth/me').set('Cookie', session).expect(200);
  expect(current.body).toEqual({ id: accountId, name: 'Quản lý demo', role: 'SUPPORT_MANAGER' });
});

it('serializes concurrent activity and logout and records a single logout', async () => {
  const client = agent();
  const signedIn = await login(client, 'cashier.demo');
  const csrf = await proof(client);
  const requests = await Promise.all(['/activity', '/logout', '/logout'].map(path =>
    client.post('/api/auth' + path).set('x-csrf-token', csrf).send(),
  ));
  expect([204, 401]).toContain(requests[0].status);
  expect(requests.slice(1).map(response => response.status)).toEqual([204, 204]);
  await client.get('/api/auth/me').expect(401);
  const [audit] = await db.query(
    "SELECT count(*)::int AS count FROM auth_audit WHERE account_id=$1 AND action='logout'", [signedIn.body.id],
  );
  expect(audit.count).toBe(1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
// @ts-expect-error plain JavaScript Worker module
import { accounts, signSession } from '../../worker/accounts.js';

function d1() {
  const sql = new DatabaseSync(':memory:');
  sql.exec(readFileSync('worker/schema.sql', 'utf8'));
  sql.prepare('INSERT INTO users (id, name, created_at) VALUES (?, ?, 0)').run('123456789', 'Duelist');
  const prepare = (query: string) => {
    let args: unknown[] = [];
    const statement = {
      bind(...values: unknown[]) { args = values; return statement; },
      async run() { return { meta: { changes: Number(sql.prepare(query).run(...(args as never[])).changes) } }; },
      async all() { return { results: sql.prepare(query).all(...(args as never[])) }; },
      async first() { return sql.prepare(query).get(...(args as never[])) ?? null; },
    };
    return statement;
  };
  return { sql, prepare, async batch(statements: { run(): Promise<unknown> }[]) { for (const statement of statements) await statement.run(); } };
}

const secret = 'route-test-secret'.padEnd(64, 'x');
async function request(path: string, method: string, body?: string, contentType = 'application/json') {
  const token = await signSession(secret, '123456789');
  return new Request(`https://duelorigins.online${path}`, {
    method,
    headers: { Cookie: `session=${token}`, ...(body === undefined ? {} : { 'Content-Type': contentType }) },
    ...(body === undefined ? {} : { body }),
  });
}
const envFor = (DB: ReturnType<typeof d1>, success = true) => ({
  DB, SESSION_SECRET: secret,
  ACCOUNT_WRITE_LIMITER: { async limit({ key }: { key: string }) { return { success: success && key === 'account:123456789' }; } },
});

test('account start endpoint requires authenticated JSON and records a bounded valid request', async () => {
  const DB = d1();
  const body = JSON.stringify({ match: 'a'.repeat(64), opponent: '987654321' });
  const response = await accounts(await request('/api/start', 'POST', body), envFor(DB), '/api/start');
  assert.equal(response?.status, 200);
  assert.deepEqual(await response?.json(), { ok: true });
  assert.equal(DB.sql.prepare('SELECT COUNT(*) AS n FROM starts').get().n, 1);
});

test('authenticated account writes are rate limited before they touch D1', async () => {
  const DB = d1();
  const body = JSON.stringify({ match: 'b'.repeat(64), opponent: '987654321' });
  const response = await accounts(await request('/api/start', 'POST', body), envFor(DB, false), '/api/start');
  assert.equal(response?.status, 429);
  assert.equal(DB.sql.prepare('SELECT COUNT(*) AS n FROM starts').get().n, 0);
});

test('account endpoints reject non-JSON media types, malformed bodies and oversized bodies', async () => {
  const DB = d1();
  const wrongType = await accounts(await request('/api/start', 'POST', '{}', 'application/jsonp'), envFor(DB), '/api/start');
  assert.equal(wrongType?.status, 415);
  const invalid = await accounts(await request('/api/start', 'POST', '{not json'), envFor(DB), '/api/start');
  assert.equal(invalid?.status, 400);
  const oversized = await accounts(await request('/api/start', 'POST', JSON.stringify({ payload: 'x'.repeat(5000) })), envFor(DB), '/api/start');
  assert.equal(oversized?.status, 400);
  assert.equal(DB.sql.prepare('SELECT COUNT(*) AS n FROM starts').get().n, 0);
});

test('account endpoints enforce HTTP methods and Discord sign-in configuration', async () => {
  const DB = d1();
  const wrong = await accounts(await request('/api/result', 'GET'), envFor(DB), '/api/result');
  assert.equal(wrong?.status, 405);
  assert.equal(wrong?.headers.get('Allow'), 'POST');
  const auth = await accounts(new Request('https://duelorigins.online/auth/discord'), {}, '/auth/discord');
  assert.equal(auth?.status, 503);
  assert.equal(auth?.headers.get('Cache-Control'), 'no-store');
  const callback = await accounts(new Request('https://duelorigins.online/auth/callback', { method: 'POST' }), {}, '/auth/callback');
  assert.equal(callback?.status, 405);
});

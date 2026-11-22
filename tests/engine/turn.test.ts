import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error plain JS Worker script
import worker from '../../worker/index.js';
// @ts-expect-error plain JS Worker module
import { signSession } from '../../worker/accounts.js';

const assets = { fetch: async () => new Response('asset') };
const env = {
  ASSETS: assets, TURN_KEY_ID: 'key', TURN_KEY_API_TOKEN: 'token',
  TURN_RATE_LIMITER: { async limit({ key }: { key: string }) { return { success: true }; } },
};

test('/turn returns Cloudflare relay logins without port-53 addresses; other paths are static files', async (t) => {
  let called = '';
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    called = `${url} ${(init.headers as Record<string, string>).Authorization}`;
    return Response.json({ iceServers: [
      { urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.cloudflare.com:53'] },
      { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turn:turn.cloudflare.com:53?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'u', credential: 'c' },
    ] });
  });
  const turnRequest = new Request('https://duelorigins.online/turn', { headers: { 'cf-connecting-ip': '192.0.2.4' } });
  const turnResponse = await worker.fetch(turnRequest, env);
  const servers = await turnResponse.json();
  assert.equal(turnResponse.headers.get('Cache-Control'), 'no-store');
  assert.equal(called, 'https://rtc.live.cloudflare.com/v1/turn/keys/key/credentials/generate-ice-servers Bearer token');
  assert.deepEqual(servers, [
    { urls: ['stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'u', credential: 'c' },
  ]);
  assert.equal(await (await worker.fetch(new Request('https://duelorigins.online/'), env)).text(), 'asset');
  // no secrets yet: an empty list, so duels fall back to direct connections
  assert.deepEqual(await (await worker.fetch(new Request('https://duelorigins.online/turn'), { ASSETS: assets })).json(), []);
});


test('/turn only accepts GET and does not call Cloudflare for blocked requests', async (t) => {
  let upstream = 0;
  t.mock.method(globalThis, 'fetch', async () => { upstream++; return Response.json({ iceServers: [] }); });
  const post = await worker.fetch(new Request('https://duelorigins.online/turn', { method: 'POST' }), env);
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('Allow'), 'GET');

  const limited = await worker.fetch(new Request('https://duelorigins.online/turn', { headers: { 'cf-connecting-ip': '192.0.2.5' } }), {
    ...env, TURN_RATE_LIMITER: { async limit() { return { success: false }; } },
  });
  assert.equal(limited.status, 429);
  assert.equal(upstream, 0);
});

test('/turn uses the authenticated account bucket when a valid session is present', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ iceServers: [] }));
  t.mock.method(globalThis, 'fetch', async () => Response.json({ iceServers: [] }));
  const secret = 'test-session-secret'.padEnd(64, 'x');
  const token = await signSession(secret, '123456789');
  let key = '';
  const response = await worker.fetch(new Request('https://duelorigins.online/turn', {
    headers: { Cookie: `session=${token}`, 'cf-connecting-ip': '192.0.2.6' },
  }), {
    ...env, SESSION_SECRET: secret,
    TURN_RATE_LIMITER: { async limit(input: { key: string }) { key = input.key; return { success: true }; } },
  });
  assert.equal(response.status, 200);
  assert.equal(key, 'user:123456789');
});

test('/turn converts upstream network and response failures into a no-store 502', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('network down'); });
  const response = await worker.fetch(new Request('https://duelorigins.online/turn', { headers: { 'cf-connecting-ip': '192.0.2.7' } }), env);
  assert.equal(response.status, 502);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await response.json(), []);
});


test('/relay rate-limits anonymous WebSocket handshakes per client IP before opening a Durable Object socket', async () => {
  let relayCalls = 0;
  let limiterKey = '';
  const RELAY = {
    idFromName(name: string) { return name; },
    get(id: string) { assert.equal(id, 'relay'); return { async fetch() { relayCalls++; return new Response('relay'); } }; },
  };
  const limitedEnv = {
    ...env, RELAY,
    RELAY_CONNECT_LIMITER: { async limit({ key }: { key: string }) { limiterKey = key; return { success: false }; } },
  };
  const denied = await worker.fetch(new Request('https://duelorigins.online/relay', {
    headers: { Upgrade: 'websocket', 'CF-Connecting-IP': '192.0.2.55' },
  }), limitedEnv);
  assert.equal(denied.status, 429);
  assert.equal(denied.headers.get('Retry-After'), '60');
  assert.equal(denied.headers.get('Cache-Control'), 'no-store');
  assert.equal(limiterKey, 'relay:ip:192.0.2.55');
  assert.equal(relayCalls, 0, 'blocked handshakes never reach the Durable Object');
});


test('/relay uses account identity for authenticated handshakes instead of a shared IP bucket', async () => {
  const secret = 'test-session-secret'.padEnd(64, 'x');
  const token = await signSession(secret, '123456789');
  let key = '';
  const RELAY = {
    idFromName(name: string) { return name; },
    get() { return { async fetch() { return new Response('relay'); } }; },
  };
  const response = await worker.fetch(new Request('https://duelorigins.online/relay', {
    headers: { Upgrade: 'websocket', Cookie: `session=${token}`, 'CF-Connecting-IP': '192.0.2.55' },
  }), {
    ...env, SESSION_SECRET: secret, RELAY,
    RELAY_CONNECT_LIMITER: { async limit(input: { key: string }) { key = input.key; return { success: true }; } },
  });
  assert.equal(response.status, 200);
  assert.equal(key, 'relay:user:123456789');
});

test('/relay fails closed when an anonymous handshake has no trusted client IP', async () => {
  let limiterCalls = 0;
  let relayCalls = 0;
  const RELAY = {
    idFromName(name: string) { return name; },
    get() { return { async fetch() { relayCalls++; return new Response('relay'); } }; },
  };
  const response = await worker.fetch(new Request('https://duelorigins.online/relay', {
    headers: { Upgrade: 'websocket' },
  }), {
    ...env, RELAY,
    RELAY_CONNECT_LIMITER: { async limit() { limiterCalls++; return { success: true }; } },
  });
  assert.equal(response.status, 503);
  assert.equal(limiterCalls, 0);
  assert.equal(relayCalls, 0);
});

test('/relay allows NIP-11 info requests without consuming the WebSocket connection bucket', async () => {
  let relayCalls = 0;
  let limiterCalls = 0;
  const RELAY = {
    idFromName(name: string) { return name; },
    get() { return { async fetch() { relayCalls++; return new Response('relay info'); } }; },
  };
  const response = await worker.fetch(new Request('https://duelorigins.online/relay'), {
    ...env, RELAY,
    RELAY_CONNECT_LIMITER: { async limit() { limiterCalls++; return { success: true }; } },
  });
  assert.equal(await response.text(), 'relay info');
  assert.equal(relayCalls, 1);
  assert.equal(limiterCalls, 0);
});

test('/relay fails closed when the handshake rate limiter is missing or unavailable', async () => {
  let relayCalls = 0;
  const RELAY = {
    idFromName(name: string) { return name; },
    get() { return { async fetch() { relayCalls++; return new Response('relay'); } }; },
  };
  const request = () => new Request('https://duelorigins.online/relay', {
    headers: { Upgrade: 'websocket', 'CF-Connecting-IP': '192.0.2.56' },
  });
  const missing = await worker.fetch(request(), { ...env, RELAY });
  assert.equal(missing.status, 503);
  const broken = await worker.fetch(request(), {
    ...env, RELAY,
    RELAY_CONNECT_LIMITER: { async limit() { throw new Error('limiter unavailable'); } },
  });
  assert.equal(broken.status, 503);
  assert.equal(relayCalls, 0);
});

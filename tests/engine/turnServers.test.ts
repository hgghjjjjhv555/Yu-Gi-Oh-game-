import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTurnServerLoader, normalizeIceServers } from '../../src/multiplayer/turnServers';

const replaceFetch = (next: typeof fetch) => {
  const original = globalThis.fetch;
  globalThis.fetch = next;
  return () => { globalThis.fetch = original; };
};

const validServers = [{
  urls: ['stun:stun.cloudflare.com:3478', 'turn:turn.cloudflare.com:3478?transport=udp', 'stun:stun.cloudflare.com:53'],
  username: 'temporary-user', credential: 'temporary-secret',
}];

test('TURN configuration coalesces concurrent requests and reuses valid credentials for 12 hours', async () => {
  let now = 1_000;
  let calls = 0;
  const restore = replaceFetch(async (_input, init) => {
    calls++;
    assert.equal(init?.cache, 'no-store');
    return Response.json(validServers);
  });
  try {
    const load = createTurnServerLoader(() => now);
    const [first, concurrent] = await Promise.all([load(), load()]);
    assert.deepEqual(first, [{
      urls: ['stun:stun.cloudflare.com:3478', 'turn:turn.cloudflare.com:3478?transport=udp'],
      username: 'temporary-user', credential: 'temporary-secret',
    }]);
    assert.deepEqual(concurrent, first);
    assert.equal(calls, 1);

    now += 12 * 60 * 60_000 - 1;
    await load();
    assert.equal(calls, 1, 'valid credentials remain cached until the refresh deadline');
    now += 1;
    await load();
    assert.equal(calls, 2, 'valid credentials are refreshed at the 12-hour deadline');
  } finally { restore(); }
});

test('empty and failed TURN responses are retried after one minute instead of cached as valid for 12 hours', async () => {
  let now = 10_000;
  let calls = 0;
  const restore = replaceFetch(async () => {
    calls++;
    if (calls === 1) return Response.json([]);
    if (calls === 2) return new Response('temporarily unavailable', { status: 503 });
    return Response.json([{ urls: ['turn:turn.example.test:443'], username: 'u', credential: 'c' }]);
  });
  try {
    const load = createTurnServerLoader(() => now);
    assert.deepEqual(await load(), []);
    now += 59_999;
    assert.deepEqual(await load(), []);
    assert.equal(calls, 1, 'the one-minute retry delay prevents request storms');
    now += 1;
    assert.deepEqual(await load(), []);
    assert.equal(calls, 2, 'the failed retry is not retained for the credential lifetime');
    now += 60_000;
    assert.deepEqual(await load(), [{ urls: ['turn:turn.example.test:443'], username: 'u', credential: 'c' }]);
    assert.equal(calls, 3, 'a recovered endpoint can supply credentials without reloading the page');
  } finally { restore(); }
});

test('a stalled TURN response body is covered by the deadline and becomes retryable', async () => {
  let now = 20_000;
  let calls = 0;
  const restore = replaceFetch((_input, init) => {
    calls++;
    if (calls > 1) return Promise.resolve(Response.json(validServers));
    return Promise.resolve(new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('['));
        init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason), { once: true });
      },
    })));
  });
  try {
    const load = createTurnServerLoader(() => now, 15);
    assert.deepEqual(await load(), []);
    assert.equal(calls, 1);
    now += 60_000;
    assert.equal((await load()).length, 1);
    assert.equal(calls, 2);
  } finally { restore(); }
});

test('ICE normalization rejects malformed and unsafe URL entries', () => {
  assert.deepEqual(normalizeIceServers([
    null,
    { urls: ['javascript:alert(1)', 'turn:bad.example:53', 'turn:valid.example:3478', 7], username: 42 },
    { urls: 'https://not-an-ice-server.example' },
    { urls: ['stuns:secure.example:5349'], username: 'x'.repeat(1025) },
  ]), [
    { urls: ['stuns:secure.example:5349'] },
  ]);
});

test('TURN URLs without both short-lived credentials are discarded while valid STUN URLs remain', () => {
  assert.deepEqual(normalizeIceServers([
    { urls: ['stun:stun.example.test:3478', 'turn:relay.example.test:3478'], username: 'user' },
    { urls: 'turns:relay.example.test:5349', username: 'user', credential: '   ' },
    { urls: 'turn:relay.example.test:3478', username: 'user', credential: 'secret' },
  ]), [
    { urls: ['stun:stun.example.test:3478'] },
    { urls: ['turn:relay.example.test:3478'], username: 'user', credential: 'secret' },
  ]);
});

test('TURN loader rejects an invalid timeout configuration', () => {
  assert.throws(() => createTurnServerLoader(Date.now, 0), /positive finite number/);
  assert.throws(() => createTurnServerLoader(Date.now, Number.NaN), /positive finite number/);
});

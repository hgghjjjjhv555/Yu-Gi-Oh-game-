import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchDuelRevision } from '../../src/multiplayer/duelRevision';

const replaceFetch = (next: typeof fetch) => {
  const original = globalThis.fetch;
  globalThis.fetch = next;
  return () => { globalThis.fetch = original; };
};

const revision = `3-${'a'.repeat(64)}`;

test('multiplayer compatibility uses the content fingerprint of the trimmed duel bundle', async () => {
  let requested = '';
  const restore = replaceFetch(async (input, init) => {
    requested = String(input);
    assert.equal(init?.cache, 'no-store');
    return new Response(`${revision}\n`);
  });
  try {
    assert.equal(await fetchDuelRevision('/preview/'), revision);
    assert.equal(requested, '/preview/ocgcore/duel.revision');
  } finally { restore(); }
});

test('multiplayer compatibility fails closed when the duel fingerprint is missing or malformed', async () => {
  const responses = [new Response('not found', { status: 404 }), new Response('6-old-upstream-revision'), new Response('')];
  const restore = replaceFetch(async () => responses.shift()!);
  try {
    await assert.rejects(fetchDuelRevision('/'), /revision is missing or invalid/);
    await assert.rejects(fetchDuelRevision('/'), /revision is missing or invalid/);
    await assert.rejects(fetchDuelRevision('/'), /revision is missing or invalid/);
  } finally { restore(); }
});

test('duel revision body consumption is covered by the request deadline', async () => {
  const restore = replaceFetch((_input, init) => Promise.resolve(new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('2-'));
      init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason), { once: true });
    },
  }))));
  try {
    await assert.rejects(fetchDuelRevision('/', 15), (error: Error) => error.name === 'TimeoutError');
  } finally { restore(); }
});

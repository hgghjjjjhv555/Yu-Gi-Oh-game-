import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../../worker/index.js';

test('disabled online endpoints never reach service bindings or static assets', async () => {
  const paths = ['/relay', '/relay/socket', '/turn', '/auth/discord', '/auth/callback', '/api/me', '/api/leaderboard'];
  const forwarded = [];
  const env = { ASSETS: { fetch: async request => {
    forwarded.push(new URL(request.url).pathname);
    return new Response('static asset');
  } } };
  for (const path of paths) {
    const response = await worker.fetch(new Request('https://game.example' + path), env);
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get('cache-control'), 'no-store', path);
    assert.deepEqual(await response.json(), { error: 'This service is disabled in the local-only build.' }, path);
  }
  assert.deepEqual(forwarded, []);
});

test('ordinary application paths are served by the static asset binding', async () => {
  const env = { ASSETS: { fetch: async request => new Response('asset:' + new URL(request.url).pathname) } };
  const response = await worker.fetch(new Request('https://game.example/'), env);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'asset:/');
});

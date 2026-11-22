import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fetchWithTimeout } from '../../src/fetchWithTimeout';

const replaceFetch = (next: typeof fetch) => {
  const original = globalThis.fetch;
  globalThis.fetch = next;
  return () => { globalThis.fetch = original; };
};

test('fetchWithTimeout aborts a request that exceeds the deadline', async () => {
  const restore = replaceFetch((_input, init) => new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
  }));
  try {
    await assert.rejects(fetchWithTimeout('/slow', {}, 10), (error: Error) => error.name === 'TimeoutError');
  } finally { restore(); }
});

test('fetchWithTimeout clears its timer when the request settles early', async () => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fired = false;
  let cleared = false;
  globalThis.setTimeout = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => {
    const handle = originalSetTimeout(() => { fired = true; if (typeof callback === 'function') callback(...args); }, delay);
    if (delay === 10) timer = handle;
    return handle;
  }) as typeof setTimeout;
  globalThis.clearTimeout = ((handle: ReturnType<typeof setTimeout>) => {
    if (handle === timer) cleared = true;
    return originalClearTimeout(handle);
  }) as typeof clearTimeout;
  const restore = replaceFetch(async () => new Response('ok'));
  try {
    const response = await fetchWithTimeout('/fast', {}, 10);
    assert.equal(await response.text(), 'ok');
    assert.equal(cleared, true);
    await new Promise(resolve => originalSetTimeout(resolve, 25));
    assert.equal(fired, false);
  } finally {
    restore();
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});

test('fetchWithTimeout forwards caller cancellation and removes the parent listener', async () => {
  const controller = new AbortController();
  let forwarded: AbortSignal | null = null;
  let parentListenerRemoved = false;
  const originalRemove = controller.signal.removeEventListener.bind(controller.signal);
  controller.signal.removeEventListener = ((type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) => {
    if (type === 'abort') parentListenerRemoved = true;
    originalRemove(type, listener, options);
  }) as typeof controller.signal.removeEventListener;
  const restore = replaceFetch((_input, init) => new Promise<Response>((_resolve, reject) => {
    forwarded = init?.signal ?? null;
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
  }));
  try {
    const request = fetchWithTimeout('/cancel', { signal: controller.signal }, 1000);
    const reason = new Error('caller cancelled');
    controller.abort(reason);
    await assert.rejects(request, error => error === reason);
    assert.equal(forwarded?.aborted, true);
    assert.equal(parentListenerRemoved, true);
  } finally { restore(); }
});


test('fetchAndReadWithTimeout keeps the deadline active after headers while the body is stalled', async () => {
  const restore = replaceFetch((_input, init) => Promise.resolve(new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array([1]));
      init?.signal?.addEventListener('abort', () => controller.error(init.signal?.reason), { once: true });
    },
  }))));
  try {
    const { fetchAndReadWithTimeout } = await import('../../src/fetchWithTimeout');
    await assert.rejects(
      fetchAndReadWithTimeout('/stalled-body', {}, 15, response => response.arrayBuffer()),
      (error: Error) => error.name === 'TimeoutError',
    );
  } finally { restore(); }
});

test('fetchAndReadWithTimeout forwards caller cancellation through body consumption', async () => {
  const controller = new AbortController();
  let bodySignal: AbortSignal | null = null;
  const restore = replaceFetch((_input, init) => Promise.resolve(new Response(new ReadableStream({
    start(stream) {
      bodySignal = init?.signal ?? null;
      stream.enqueue(new Uint8Array([1]));
      init?.signal?.addEventListener('abort', () => stream.error(init.signal?.reason), { once: true });
    },
  }))));
  try {
    const { fetchAndReadWithTimeout } = await import('../../src/fetchWithTimeout');
    const request = fetchAndReadWithTimeout('/cancel-body', { signal: controller.signal }, 1000,
      response => response.arrayBuffer());
    const reason = new Error('caller cancelled body read');
    controller.abort(reason);
    await assert.rejects(request, error => error === reason);
    assert.equal(bodySignal?.aborted, true);
  } finally { restore(); }
});

test('fetchAndReadWithTimeout returns response metadata only after its body consumer completes', async () => {
  const restore = replaceFetch(async () => new Response('complete'));
  try {
    const { fetchAndReadWithTimeout } = await import('../../src/fetchWithTimeout');
    let finished = false;
    const result = await fetchAndReadWithTimeout('/complete', {}, 1000, async response => {
      const body = await response.text();
      finished = true;
      return body;
    });
    assert.equal(finished, true);
    assert.equal(result.response.ok, true);
    assert.equal(result.value, 'complete');
  } finally { restore(); }
});

/**
 * Fetch until response headers arrive, without leaving a fallback timer alive after settlement.
 * Use fetchAndReadWithTimeout when the response body must also be covered by the deadline.
 * Any caller-provided AbortSignal is forwarded and its listener is removed in finally.
 */
export async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit, ms: number): Promise<Response> {
  if (!Number.isFinite(ms) || ms <= 0) throw new RangeError('Fetch timeout must be a positive finite number.');
  const controller = new AbortController();
  const parent = init.signal;
  const forwardAbort = () => controller.abort(parent?.reason);
  if (parent?.aborted) forwardAbort();
  else parent?.addEventListener('abort', forwardAbort, { once: true });

  const timer = setTimeout(() => {
    const reason = typeof DOMException === 'function'
      ? new DOMException('The operation timed out.', 'TimeoutError')
      : Object.assign(new Error('The operation timed out.'), { name: 'TimeoutError' });
    controller.abort(reason);
  }, ms);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    parent?.removeEventListener('abort', forwardAbort);
  }
}


/**
 * Fetch and consume the response body under one deadline.
 * `fetch()` normally resolves once headers arrive, so `fetchWithTimeout()` alone does not bound a stalled body.
 * This variant keeps the abort timer and parent-signal forwarding alive until `consume` has finished reading.
 */
export async function fetchAndReadWithTimeout<T>(
  input: RequestInfo | URL,
  init: RequestInit,
  ms: number,
  consume: (response: Response) => Promise<T>,
): Promise<{ response: Response; value: T }> {
  if (!Number.isFinite(ms) || ms <= 0) throw new RangeError('Fetch timeout must be a positive finite number.');
  if (typeof consume !== 'function') throw new TypeError('Response consumer must be a function.');

  const controller = new AbortController();
  const parent = init.signal;
  const forwardAbort = () => controller.abort(parent?.reason);
  if (parent?.aborted) forwardAbort();
  else parent?.addEventListener('abort', forwardAbort, { once: true });

  const timer = setTimeout(() => {
    const reason = typeof DOMException === 'function'
      ? new DOMException('The operation timed out.', 'TimeoutError')
      : Object.assign(new Error('The operation timed out.'), { name: 'TimeoutError' });
    controller.abort(reason);
  }, ms);

  let response: Response | undefined;
  try {
    response = await fetch(input, { ...init, signal: controller.signal });
    const value = await consume(response);
    return { response, value };
  } catch (error) {
    // Best-effort cancellation also releases the connection when the consumer rejects early.
    if (response?.body && !response.bodyUsed) {
      try { await response.body.cancel(error); } catch { /* the stream may already be locked or aborted */ }
    }
    throw error;
  } finally {
    clearTimeout(timer);
    parent?.removeEventListener('abort', forwardAbort);
  }
}

import { fetchAndReadWithTimeout } from '../fetchWithTimeout';

const TURN_CREDENTIAL_TTL_MS = 12 * 60 * 60_000;
const EMPTY_RETRY_TTL_MS = 60_000;
// The Worker allows up to 8 seconds for Cloudflare TURN credential issuance; leave response overhead before aborting.
const REQUEST_TIMEOUT_MS = 10_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Accept only the bounded ICE server shape emitted by our Worker; never pass arbitrary JSON to Trystero. */
export function normalizeIceServers(value: unknown): RTCIceServer[] {
  if (!Array.isArray(value)) return [];
  const servers: RTCIceServer[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const rawUrls = typeof item.urls === 'string' ? [item.urls] : Array.isArray(item.urls) ? item.urls : [];
    const username = typeof item.username === 'string' && item.username.trim().length > 0 && item.username.length <= 1024
      ? item.username : undefined;
    const credential = typeof item.credential === 'string' && item.credential.trim().length > 0 && item.credential.length <= 1024
      ? item.credential : undefined;
    const urls = rawUrls.filter((url): url is string => typeof url === 'string'
      && url.length > 0 && url.length <= 512
      && /^(?:stun|stuns|turn|turns):/i.test(url)
      && !/:53(?:\?|$)/.test(url)
      && (!/^turns?:/i.test(url) || (!!username && !!credential)));
    if (!urls.length) continue;
    const server: RTCIceServer = { urls };
    if (username && credential) {
      server.username = username;
      server.credential = credential;
    }
    servers.push(server);
  }
  return servers;
}

/**
 * Load short-lived TURN credentials once per page session.
 * Valid credentials are reused for 12 hours (Cloudflare issues 24-hour credentials); an empty,
 * malformed, or failed response is retried after one minute instead of being cached as a 12-hour
 * success. The single deadline covers both response headers and JSON body consumption.
 */
export function createTurnServerLoader(now: () => number = Date.now, timeoutMs = REQUEST_TIMEOUT_MS) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new RangeError('TURN request timeout must be a positive finite number.');
  let pending: Promise<RTCIceServer[]> | undefined;
  let expiresAt = 0;

  return function loadTurnServers(): Promise<RTCIceServer[]> {
    if (pending && now() >= expiresAt) pending = undefined;
    if (pending) return pending;

    // Keep concurrent callers on the same request while its body is being read.
    expiresAt = Number.POSITIVE_INFINITY;
    pending = fetchAndReadWithTimeout('/turn', { cache: 'no-store' }, timeoutMs, async response => {
      if (!response.ok) {
        try { await response.body?.cancel(); } catch { /* best-effort release for non-success responses */ }
        return [];
      }
      return normalizeIceServers(await response.json());
    }).then(({ value }) => {
      expiresAt = now() + (value.length ? TURN_CREDENTIAL_TTL_MS : EMPTY_RETRY_TTL_MS);
      return value;
    }).catch(() => {
      expiresAt = now() + EMPTY_RETRY_TTL_MS;
      return [];
    });
    return pending;
  };
}

export const relayServers = createTurnServerLoader();

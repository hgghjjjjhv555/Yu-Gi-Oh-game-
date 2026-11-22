// The site is static files (dist/). Cloudflare serves those first; this script only sees other paths, and answers
// /turn with short-lived TURN relay logins so online duels connect on networks that block direct WebRTC.
// Secrets (Settings → Variables and secrets): TURN_KEY_ID and TURN_KEY_API_TOKEN from Realtime → TURN.
// /relay is the game's own Nostr relay (relay.js) for the lobby and duel signaling, for networks that block the
// public relays. /auth/* and /api/* are Discord sign-in and online stats (accounts.js).
import { GameRelay, isWebSocketUpgrade } from './relay.js';
import { abandoned, accounts, sessionUser } from './accounts.js';
import { postDuel } from './discord.js';

export { GameRelay };

const noStore = { 'Cache-Control': 'no-store' };
const emptyTurn = (status = 200) => Response.json([], { status, headers: noStore });

export default {
  // every 10 minutes (wrangler.jsonc triggers): duels a player left without a result go to the opponent's claim
  async scheduled(_event, env, ctx) {
    if (!env.DB) return;
    for (const match of await abandoned(env.DB)) ctx.waitUntil(postDuel(env, env.DB, match).catch(() => {}));
  },
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === '/relay') {
      // Per-socket message limits do not stop a client from opening many quiet sockets. Throttle handshakes at the edge.
      if (isWebSocketUpgrade(request)) {
        if (!env.RELAY_CONNECT_LIMITER?.limit) return Response.json({ error: 'relay connection rate limiting is unavailable' }, { status: 503, headers: noStore });
        const user = await sessionUser(request, env.SESSION_SECRET);
        const clientIp = request.headers.get('CF-Connecting-IP');
        // Prefer a stable account key so players behind the same mobile/NAT address do not share a bucket.
        // Guests fall back to Cloudflare's trusted client IP; without either identity, fail closed.
        if (!user && !clientIp) return Response.json({ error: 'relay client identity is unavailable' }, { status: 503, headers: noStore });
        const key = user ? `relay:user:${user}` : `relay:ip:${clientIp}`;
        try {
          const { success } = await env.RELAY_CONNECT_LIMITER.limit({ key });
          if (!success) return new Response('Rate limit exceeded.', { status: 429, headers: { ...noStore, 'Retry-After': '60' } });
        } catch {
          return Response.json({ error: 'relay connection rate limiting failed' }, { status: 503, headers: noStore });
        }
      }
      return env.RELAY.get(env.RELAY.idFromName('relay')).fetch(request);
    }
    if (path.startsWith('/auth/') || path.startsWith('/api/')) return (await accounts(request, env, path, ctx)) ?? new Response('Not found', { status: 404 });
    if (path !== '/turn') return env.ASSETS.fetch(request);

    if (request.method !== 'GET') return new Response('Method not allowed.', { status: 405, headers: { ...noStore, Allow: 'GET' } });
    if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return emptyTurn();

    // Authenticated players get an account bucket; guests fall back to Cloudflare's trusted client IP.
    // The binding is intentionally generous for shared mobile/NAT addresses, and is an approximate per-location
    // abuse brake rather than a strict global quota (Cloudflare documents that its counters converge asynchronously).
    if (!env.TURN_RATE_LIMITER?.limit) return Response.json({ error: 'TURN rate limiting is unavailable' }, { status: 503, headers: noStore });
    const user = await sessionUser(request, env.SESSION_SECRET);
    const actor = user ? `user:${user}` : `ip:${request.headers.get('CF-Connecting-IP') || 'unknown'}`;
    try {
      const { success } = await env.TURN_RATE_LIMITER.limit({ key: actor });
      if (!success) return new Response('Rate limit exceeded.', { status: 429, headers: { ...noStore, 'Retry-After': '60' } });
    } catch {
      // Fail closed: do not spend the long-lived TURN API token when the limiter cannot be checked.
      return Response.json({ error: 'TURN rate limiting failed' }, { status: 503, headers: noStore });
    }

    let response;
    try {
      response = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttl: 86400 }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return emptyTurn(502);
    }
    if (!response.ok) return emptyTurn(502);

    const payload = await response.json().catch(() => null);
    if (!Array.isArray(payload?.iceServers)) return emptyTurn(502);
    // Browsers block port 53. Validate upstream shapes/protocols before reflecting ICE configuration to clients.
    const servers = payload.iceServers.flatMap((server) => {
      if (!server || typeof server !== 'object' || Array.isArray(server)) return [];
      const urls = (typeof server.urls === 'string' ? [server.urls] : Array.isArray(server.urls) ? server.urls : [])
        .filter((url) => typeof url === 'string' && url.length <= 512
          && /^(?:stun|stuns|turn|turns):/i.test(url) && !/:53(?:\?|$)/.test(url));
      if (!urls.length) return [];
      return [{
        urls,
        ...(typeof server.username === 'string' ? { username: server.username } : {}),
        ...(typeof server.credential === 'string' ? { credential: server.credential } : {}),
      }];
    });
    return Response.json(servers, { headers: noStore });
  },
};

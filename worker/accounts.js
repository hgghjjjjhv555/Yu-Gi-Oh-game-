// Accounts and online stats, in D1 (tables: worker/schema.sql).
// Sign-in is Discord OAuth (scope `identify`, plus `guilds.join` once the server is set up: discord.js); the session is a signed cookie, so checking it reads no database row.
// Secrets: DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET (Discord developer portal → OAuth2) and SESSION_SECRET (any long
// random string of at least 32 UTF-8 bytes). Discord's redirect list needs https://<site>/auth/callback.
//
// Duels are peer to peer, so the server never sees one: each player reports its own result, and a duel counts only
// when both players' reports name each other and agree. A player who started the duel (start()) and then left without
// a result loses it once the opponent has claimed the win and GRACE_MS has passed (abandoned(), on the cron).

import { canJoin, giveRole, joinServer, postDuel } from './discord.js';

const SESSION = 'session', STATE = 'oauth_state', MONTH_S = 30 * 86400;
/** How long a claimed win waits for the opponent's own report before a player who left loses by default. */
export const GRACE_MS = 10 * 60_000;
const OPPOSITE = { win: 'loss', loss: 'win', draw: 'draw' };
const MATCH = /^[0-9a-f]{64}$/, USER = /^\d{1,20}$/, AVATAR = /^(a_)?[0-9a-f]{32}$/;
/** The three dorms a player picks on first sign-in. */
export const TEAMS = ['slifer', 'ra', 'obelisk'];
const enc = new TextEncoder();
const validSessionSecret = (secret) => typeof secret === 'string' && enc.encode(secret).byteLength >= 32;

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (text) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
const hmacKey = (secret) => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

/** A session token: `<user id>.<expiry, unix seconds>.<HMAC of both>`. */
export async function signSession(secret, id, now = Date.now()) {
  if (!validSessionSecret(secret) || !USER.test(String(id))) throw new TypeError('SESSION_SECRET must contain at least 32 bytes and the user id must be valid.');
  const body = `${id}.${Math.floor(now / 1000) + MONTH_S}`;
  return `${body}.${b64url(await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(body)))}`;
}
/** The user id in a valid, unexpired token, else null. */
export async function readSession(secret, token, now = Date.now()) {
  const [id, exp, sig] = String(token ?? '').split('.');
  if (!validSessionSecret(secret) || !USER.test(id ?? '') || !/^\d+$/.test(exp ?? '') || !sig || Number(exp) < now / 1000) return null;
  try { return await crypto.subtle.verify('HMAC', await hmacKey(secret), unb64url(sig), enc.encode(`${id}.${exp}`)) ? id : null; }
  catch { return null; }
}

const cookie = (request, name) => request.headers.get('Cookie')?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))?.[1];
/** Return the authenticated user id represented by this request's session cookie. */
export async function sessionUser(request, secret) {
  return readSession(secret, cookie(request, SESSION));
}
const setCookie = (name, value, maxAge) => `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
function redirect(to, ...cookies) {
  const headers = new Headers({ Location: to, 'Cache-Control': 'no-store' });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers });
}
const json = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
const methodNotAllowed = (method) => new Response('Method not allowed.', { status: 405, headers: { Allow: method, 'Cache-Control': 'no-store' } });

/** Parse a small JSON API body without buffering an unbounded request. */
async function readJsonBody(request, maxBytes = 4096) {
  const declared = request.headers.get('Content-Length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    try { await reader.cancel(); } catch {}
    return null;
  }
}

/**
 * Record one player's report; when the opponent's matching report is already in, count the duel.
 * Returns whether the duel was counted by this report.
 */
export async function report(db, me, input, now = Date.now()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const { match, opponent, result } = input;
  if (!MATCH.test(match ?? '') || !USER.test(me ?? '') || !USER.test(opponent ?? '') || opponent === me
    || typeof result !== 'string' || !Object.hasOwn(OPPOSITE, result)) return null;

  // A completed match must never be reopened by a duplicate report after its paired rows were deleted.
  const completed = await db.prepare('SELECT id FROM matches WHERE id = ?').bind(match).first();
  if (completed) {
    await db.prepare('DELETE FROM reports WHERE match = ?').bind(match).run();
    return false;
  }

  await db.prepare('INSERT OR IGNORE INTO reports (match, user, opponent, result, at) VALUES (?, ?, ?, ?, ?)')
    .bind(match, me, opponent, result, now).run();

  // INSERT OR IGNORE makes a player's first report immutable for this match. Always compare the incoming retry
  // with that persisted row; never pair a third party's report using a changed opponent/result from a later request.
  const mine = await db.prepare('SELECT opponent, result FROM reports WHERE match = ? AND user = ?').bind(match, me).first();
  if (mine?.opponent !== opponent || mine?.result !== result) return false;

  const theirs = await db.prepare('SELECT result FROM reports WHERE match = ? AND user = ? AND opponent = ?')
    .bind(match, opponent, me).first();
  if (theirs?.result !== OPPOSITE[mine.result]) return false;
  // The primary key on matches makes sure two reports arriving together count the duel once.
  return count(db, match, me, opponent, mine.result, now);
}

/** Count a duel once: `result` is from `me`'s side. */
async function count(db, match, me, opponent, result, now) {
  const winner = result === 'draw' ? null : result === 'win' ? me : opponent;
  // The D1 trigger updates both users' counters in the same SQLite transaction as this unique insert.
  // Do not split the claim and stat updates across requests: a partial failure would permanently reserve the match id.
  const claim = await db.prepare('INSERT OR IGNORE INTO matches (id, a, b, winner, at) VALUES (?, ?, ?, ?, ?)').bind(match, me, opponent, winner, now).run();
  if (!claim.meta.changes) return false;
  await db.prepare('DELETE FROM reports WHERE match = ?').bind(match).run();
  return true;
}

/** A player's word that a duel with `opponent` began. */
export async function start(db, me, input, now = Date.now()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const { match, opponent } = input;
  if (!MATCH.test(match ?? '') || !USER.test(me ?? '') || !USER.test(opponent ?? '') || opponent === me) return false;
  await db.prepare('INSERT OR IGNORE INTO starts (match, user, opponent, at) VALUES (?, ?, ?, ?)').bind(match, me, opponent, now).run();
  const recorded = await db.prepare('SELECT opponent FROM starts WHERE match = ? AND user = ?').bind(match, me).first();
  return recorded?.opponent === opponent;
}

/**
 * Count the wins whose opponent started the duel but never reported, GRACE_MS after the claim: leaving mid-duel
 * (closing the tab, dropping the connection) loses it. A claim against someone who never started that duel counts
 * for nothing. Returns the match ids it counted; also clears day-old starts and unpaired reports.
 */
export async function abandoned(db, now = Date.now()) {
  const { results } = await db.prepare(`SELECT r.match, r.user, r.opponent FROM reports r
    JOIN starts s ON s.match = r.match AND s.user = r.opponent AND s.opponent = r.user
    WHERE r.result = 'win' AND r.at <= ?
      AND NOT EXISTS (SELECT 1 FROM reports o WHERE o.match = r.match AND o.user = r.opponent AND o.opponent = r.user)`).bind(now - GRACE_MS).all();
  const counted = [];
  for (const r of results) if (await count(db, r.match, r.user, r.opponent, 'win', now)) counted.push(r.match);
  const old = now - 86400_000;
  await db.batch([db.prepare('DELETE FROM starts WHERE at < ?').bind(old), db.prepare('DELETE FROM reports WHERE at < ?').bind(old)]);
  return counted;
}

/** Set the player's dorm, once: a later pick is ignored. Returns the dorm the player is in, or null for a bad pick. */
export async function chooseTeam(db, me, team) {
  if (!TEAMS.includes(team)) return null;
  await db.prepare('UPDATE users SET team = ? WHERE id = ? AND team IS NULL').bind(team, me).run();
  return (await db.prepare('SELECT team FROM users WHERE id = ?').bind(me).first())?.team ?? null;
}

/** The top duelists by wins (fewer losses breaks a tie); players without a win aren't listed. */
export async function leaderboard(db, limit = 10) {
  const { results } = await db.prepare('SELECT id, name, avatar, team, wins, losses, draws FROM users WHERE wins > 0 ORDER BY wins DESC, losses ASC, id LIMIT ?').bind(limit).all();
  return results;
}

/** /auth/* and /api/* routes; null for any other path. */
export async function accounts(request, env, path, ctx) {
  const url = new URL(request.url);
  // Discord calls run after the response, so a slow or failing Discord never holds up the page
  const later = (task) => ctx?.waitUntil(task.catch(() => {}));
  const callback = `${url.origin}/auth/callback`;
  if (path === '/auth/discord') {
    if (request.method !== 'GET') return new Response('Method not allowed.', { status: 405, headers: { Allow: 'GET' } });
    if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET || !validSessionSecret(env.SESSION_SECRET)) return new Response('Discord sign-in is not fully configured.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
    const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
    const params = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: 'code', scope: canJoin(env) ? 'identify guilds.join' : 'identify', redirect_uri: callback, state });
    return redirect(`https://discord.com/oauth2/authorize?${params}`, setCookie(STATE, state, 600));
  }
  if (path === '/auth/callback') {
    if (request.method !== 'GET') return new Response('Method not allowed.', { status: 405, headers: { Allow: 'GET' } });
    if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET || !validSessionSecret(env.SESSION_SECRET)) return new Response('Discord sign-in is not fully configured.', { status: 503, headers: { 'Cache-Control': 'no-store' } });
    const code = url.searchParams.get('code'), state = cookie(request, STATE);
    if (!code || !state || state !== url.searchParams.get('state')) return redirect('/#lobby', setCookie(STATE, '', 0));
    const token = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code', code, redirect_uri: callback }),
    }).then((r) => (r.ok ? r.json() : null), () => null);
    const user = token?.access_token && await fetch('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${token.access_token}` }, signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : null), () => null);
    if (!user || !USER.test(String(user.id))) return redirect('/#lobby', setCookie(STATE, '', 0));
    const name = String(user.global_name || user.username || 'Duelist').slice(0, 32);
    const avatar = AVATAR.test(String(user.avatar)) ? user.avatar : null;
    // name and picture follow the Discord profile on every sign-in
    await env.DB.prepare('INSERT INTO users (id, name, avatar, created_at) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar')
      .bind(String(user.id), name, avatar, Date.now()).run();
    const team = (await env.DB.prepare('SELECT team FROM users WHERE id = ?').bind(String(user.id)).first())?.team;
    later(joinServer(env, String(user.id), token.access_token, team));
    return redirect('/#lobby', setCookie(STATE, '', 0), setCookie(SESSION, await signSession(env.SESSION_SECRET, String(user.id)), MONTH_S));
  }
  if (path === '/auth/logout') {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    return new Response(null, { status: 204, headers: { 'Set-Cookie': setCookie(SESSION, '', 0), 'Cache-Control': 'no-store' } });
  }
  // Public leaderboard is read-only; reject writes rather than spending a database query on every method.
  if (path === '/api/leaderboard') {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    return Response.json(await leaderboard(env.DB), { headers: { 'Cache-Control': 'public, max-age=60' } });
  }
  if (path === '/api/me' || path === '/api/result' || path === '/api/team' || path === '/api/start') {
    const expectedMethod = path === '/api/me' ? 'GET' : 'POST';
    if (request.method !== expectedMethod) return methodNotAllowed(expectedMethod);
    const me = await sessionUser(request, env.SESSION_SECRET);
    if (!me) return json({ error: 'signed out' }, 401);
    if (path === '/api/me') {
      const user = await env.DB.prepare('SELECT id, name, avatar, team, wins, losses, draws FROM users WHERE id = ?').bind(me).first();
      return user ? json(user) : json({ error: 'signed out' }, 401);
    }

    // SameSite=Lax plus a strict JSON media type prevents cross-site HTML forms from using the session cookie.
    const contentType = request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
    if (contentType !== 'application/json') return json({ error: 'JSON required' }, 415);

    // Authenticated writes are cheap in normal play but could otherwise create unlimited D1 rows with random match ids.
    if (!env.ACCOUNT_WRITE_LIMITER?.limit) return json({ error: 'write rate limiting is unavailable' }, 503);
    try {
      const { success } = await env.ACCOUNT_WRITE_LIMITER.limit({ key: `account:${me}` });
      if (!success) return json({ error: 'rate limited' }, 429);
    } catch {
      return json({ error: 'write rate limiting failed' }, 503);
    }

    const body = await readJsonBody(request);
    if (!body) return json({ error: 'invalid or oversized JSON body' }, 400);
    if (path === '/api/team') {
      const team = await chooseTeam(env.DB, me, body.team);
      if (team) later(giveRole(env, me, team));
      return team ? json({ team }) : json({ error: 'bad team' }, 400);
    }
    if (path === '/api/start') return (await start(env.DB, me, body)) ? json({ ok: true }) : json({ error: 'bad start' }, 400);
    const counted = await report(env.DB, me, body);
    if (counted) later(postDuel(env, env.DB, body.match));
    return counted === null ? json({ error: 'bad report' }, 400) : json({ counted });
  }
  return null;
}

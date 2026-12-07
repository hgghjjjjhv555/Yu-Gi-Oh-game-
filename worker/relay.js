import { verifyEvent } from 'nostr-tools/pure';

// A minimal Nostr relay at wss://duelorigins.online/relay for the game's own traffic: the lobby (src/multiplayer/
// lobby.ts) and the signaling that connects a duel (Trystero, src/multiplayer/client.ts). Players use it besides the
// public relays, so a network that blocks those still reaches the lobby and its duels through the game's own domain.
// It speaks the NIP-01 subset both use: EVENT, REQ, CLOSE. Their events are ephemeral, so nothing is stored: each
// event is passed on to the open subscriptions it matches only after its event id and Schnorr signature verify.
// Clients continue to verify received events as defense in depth.
//
// One Durable Object holds every connection, through the WebSocket Hibernation API: an idle socket costs nothing.

const MAX_MESSAGE = 65536; // a duel's connection offers are a few kB each, and Trystero batches them
const MAX_SUBS = 16;
const MAX_FILTERS_PER_SUB = 8;
const MAX_FILTER_VALUES = 128;
const MAX_FILTER_KEYS = 16;
const MAX_FILTER_VALUE_LENGTH = 256;
const RATE_WINDOW_MS = 10_000, RATE_MAX = 150; // per connection: lobby heartbeats are every 60 s, signaling comes in bursts

export const isWebSocketUpgrade = (request) => request.headers.get('Upgrade')?.toLowerCase() === 'websocket';

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const validSubId = (id) => typeof id === 'string' && id.length > 0 && id.length <= 64;
const stringList = (value, maxLength) => Array.isArray(value) && value.length <= MAX_FILTER_VALUES
  && value.every((item) => typeof item === 'string' && item.length > 0 && item.length <= maxLength);

/** Validate the supported, bounded subset of Nostr filters before storing or evaluating one. */
export function isValidFilter(filter) {
  if (!isRecord(filter) || Object.keys(filter).length > MAX_FILTER_KEYS) return false;
  for (const [key, value] of Object.entries(filter)) {
    if (key === 'ids' || key === 'authors') {
      // Nostr permits full ids and prefixes; the matcher applies prefix semantics below.
      if (!stringList(value, 64)) return false;
    } else if (key === 'kinds') {
      if (!Array.isArray(value) || value.length > MAX_FILTER_VALUES
        || !value.every((kind) => Number.isSafeInteger(kind) && kind >= 0)) return false;
    } else if (key === 'since' || key === 'until' || key === 'limit') {
      // since/until are intentionally ignored because device clocks may differ; limit is accepted for client compatibility.
      if (!Number.isSafeInteger(value) || value < 0) return false;
    } else if (key.startsWith('#')) {
      if (key.length !== 2 || !stringList(value, MAX_FILTER_VALUE_LENGTH)) return false;
    } else {
      return false;
    }
  }
  return true;
}

/** Normalize legacy attachment data into a prototype-free map and discard malformed subscriptions. */
function normalizeSubscriptions(value) {
  const safe = Object.create(null);
  if (!isRecord(value)) return safe;
  for (const [id, filters] of Object.entries(value)) {
    if (Object.keys(safe).length >= MAX_SUBS) break;
    if (validSubId(id) && Array.isArray(filters) && filters.length > 0
      && filters.length <= MAX_FILTERS_PER_SUB && filters.every(isValidFilter)) safe[id] = filters;
  }
  return safe;
}

function readSocketState(ws) {
  const stored = ws.deserializeAttachment();
  const value = isRecord(stored) ? stored : {};
  return {
    window: Number.isFinite(value.window) && value.window >= 0 ? value.window : 0,
    count: Number.isSafeInteger(value.count) && value.count >= 0 ? value.count : 0,
    subs: normalizeSubscriptions(value.subs),
  };
}

/**
 * Does a Nostr filter match the event? Checks ids, authors, kinds and #tags. `since` and `until` are ignored: every
 * event here is live, and they come from the device clock, so a phone a minute fast would otherwise get nothing.
 * Invalid filters or malformed events never throw while the relay fans an event out to other sockets.
 */
export function matches(filter, event) {
  if (!isValidFilter(filter) || !event || typeof event !== 'object' || !Array.isArray(event.tags)) return false;
  if (filter.ids && !filter.ids.some((prefix) => typeof event.id === 'string' && event.id.startsWith(prefix))) return false;
  if (filter.authors && !filter.authors.some((prefix) => typeof event.pubkey === 'string' && event.pubkey.startsWith(prefix))) return false;
  if (filter.kinds && !filter.kinds.includes(event.kind)) return false;
  for (const [key, values] of Object.entries(filter)) {
    if (key[0] !== '#') continue;
    const name = key.slice(1);
    if (!event.tags.some((tag) => Array.isArray(tag) && tag[0] === name && values.includes(tag[1]))) return false;
  }
  return true;
}

/**
 * Only well-formed ephemeral events (kinds 20000-29999) are relayed, tagged the way the game tags them: the lobby's
 * `t` tag, or the `x` topic tag Trystero signs its room messages with. Anything else is refused.
 */
export function isGameEvent(event) {
  return !!event && typeof event === 'object' && Number.isInteger(event.kind) && event.kind >= 20000 && event.kind < 30000
    && typeof event.id === 'string' && typeof event.pubkey === 'string' && typeof event.sig === 'string'
    && typeof event.content === 'string' && Number.isInteger(event.created_at) && Array.isArray(event.tags)
    && event.tags.every((tag) => Array.isArray(tag) && tag.every((part) => typeof part === 'string'))
    && event.tags.some((tag) => (tag[0] === 't' && tag[1]?.startsWith('duelorigins-')) || (tag[0] === 'x' && !!tag[1]));
}

export class GameRelay {
  constructor(ctx) { this.ctx = ctx; }

  async fetch(request) {
    if (!isWebSocketUpgrade(request)) {
      // NIP-11 relay information, and a plain answer for anyone opening the address in a browser
      return Response.json({ name: 'YGO Duel Origins', description: 'Lobby and duel signaling relay for duelorigins.online', supported_nips: [1, 11] },
        { headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ subs: Object.create(null), window: 0, count: 0 });
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, data) {
    // Check code units before encoding to bound the temporary TextEncoder allocation, then enforce the wire-byte cap.
    if (typeof data !== 'string' || data.length > MAX_MESSAGE || new TextEncoder().encode(data).byteLength > MAX_MESSAGE) {
      return this.notice(ws, 'message too large');
    }
    const state = readSocketState(ws);
    const now = Date.now();
    if (now - state.window > RATE_WINDOW_MS) { state.window = now; state.count = 0; }
    if (++state.count > RATE_MAX) { ws.serializeAttachment(state); return this.notice(ws, 'rate-limited: slow down'); }
    let message;
    try { message = JSON.parse(data); } catch { ws.serializeAttachment(state); return this.notice(ws, 'invalid: not JSON'); }
    if (!Array.isArray(message)) { ws.serializeAttachment(state); return; }
    const [type, ...rest] = message;
    if (type === 'EVENT') {
      ws.serializeAttachment(state);
      const event = rest[0];
      if (!isGameEvent(event)) return this.send(ws, ['OK', typeof event?.id === 'string' ? event.id : '', false, 'blocked: YGO Duel Origins events only']);
      let authentic = false;
      try { authentic = verifyEvent(event); } catch { authentic = false; }
      if (!authentic) return this.send(ws, ['OK', event.id, false, 'blocked: invalid event id or signature']);
      this.send(ws, ['OK', event.id, true, '']);
      const out = (id) => JSON.stringify(['EVENT', id, event]);
      for (const peer of this.ctx.getWebSockets()) {
        const subs = readSocketState(peer).subs;
        for (const [id, filters] of Object.entries(subs)) if (filters.some((filter) => matches(filter, event))) this.raw(peer, out(id));
      }
    } else if (type === 'REQ') {
      const [id, ...filters] = rest;
      if (!validSubId(id) || !filters.length || filters.length > MAX_FILTERS_PER_SUB || !filters.every(isValidFilter)) {
        ws.serializeAttachment(state);
        return this.send(ws, ['CLOSED', typeof id === 'string' ? id.slice(0, 64) : '', 'invalid: bad subscription or filter']);
      }
      if (!Object.hasOwn(state.subs, id) && Object.keys(state.subs).length >= MAX_SUBS) {
        ws.serializeAttachment(state);
        return this.send(ws, ['CLOSED', id, 'rate-limited: too many subscriptions']);
      }
      state.subs[id] = filters;
      ws.serializeAttachment(state);
      this.send(ws, ['EOSE', id]); // nothing is stored, so there is never anything to send first
    } else if (type === 'CLOSE') {
      const id = rest[0];
      if (validSubId(id)) delete state.subs[id];
      ws.serializeAttachment(state);
    } else ws.serializeAttachment(state);
  }

  webSocketClose(ws, code) { try { ws.close(code === 1005 ? 1000 : code, 'closed'); } catch {} }
  webSocketError(ws) { try { ws.close(1011, 'error'); } catch {} }

  send(ws, message) { this.raw(ws, JSON.stringify(message)); }
  notice(ws, text) { this.send(ws, ['NOTICE', text]); }
  raw(ws, text) { try { ws.send(text); } catch {} }
}

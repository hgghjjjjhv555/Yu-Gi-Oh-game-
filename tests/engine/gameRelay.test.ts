// The game's own Nostr relay (worker/relay.js): what it accepts and who it passes events to.
import test from 'node:test';
import assert from 'node:assert/strict';
import { finalizeEvent, generateSecretKey } from 'nostr-tools/pure';
// @ts-expect-error plain JavaScript Worker module
import { GameRelay, isGameEvent, isValidFilter, isWebSocketUpgrade, matches } from '../../worker/relay.js';

const relaySecret = generateSecretKey();
const lobbyEvent = (extra: object = {}) => ({
  ...finalizeEvent({
    kind: 25050, created_at: 1000, content: '{}', tags: [['t', 'duelorigins-lobby-v1']],
  }, relaySecret),
  // Structural and cryptographic negative cases intentionally mutate a valid signed event after finalization.
  ...extra,
});

/** A socket with the Hibernation API's attachment methods; `sent` collects what the relay sends it. */
function socket() {
  let attachment: unknown;
  return { sent: [] as unknown[], send(text: string) { this.sent.push(JSON.parse(text)); },
    serializeAttachment(value: unknown) { attachment = structuredClone(value); }, deserializeAttachment: () => structuredClone(attachment), close() {} };
}
function relay() {
  const sockets: ReturnType<typeof socket>[] = [];
  const instance = new GameRelay({ getWebSockets: () => sockets, acceptWebSocket() {} });
  const join = () => { const ws = socket(); ws.serializeAttachment({ subs: {}, window: 0, count: 0 }); sockets.push(ws); return ws; };
  return { instance, join, say: (ws: object, message: unknown) => instance.webSocketMessage(ws, JSON.stringify(message)) };
}

test('the relay takes lobby and duel signaling events only', () => {
  assert.equal(isGameEvent(lobbyEvent()), true);
  assert.equal(isGameEvent(lobbyEvent({ kind: 24242, tags: [['x', 'a1b2']] })), true, 'Trystero signaling');
  assert.equal(isGameEvent(lobbyEvent({ kind: 1 })), false, 'not ephemeral');
  assert.equal(isGameEvent(lobbyEvent({ tags: [['t', 'bitcoin']] })), false, 'another app');
  assert.equal(isGameEvent(lobbyEvent({ tags: [['t', 'duelorigins-lobby-v1', 7]] })), false, 'malformed tag');
  assert.equal(isGameEvent(lobbyEvent({ sig: undefined })), false);
});

test('filters match on kinds and tags, whatever the time', () => {
  const event = lobbyEvent();
  assert.equal(matches({ kinds: [25050], '#t': ['duelorigins-lobby-v1'], since: 990 }, event), true);
  assert.equal(matches({ kinds: [25051] }, event), false);
  assert.equal(matches({ '#t': ['other'] }, event), false);
  assert.equal(matches({ since: 1001, until: 10 }, event), true, 'times come from device clocks, which can be off');
  assert.equal(matches({ '#x': ['topic'] }, event), false);
});


test('id and author filters honor Nostr prefix matching', () => {
  const event = lobbyEvent({ id: 'abcdef012345', pubkey: '0123456789abcdef' });
  assert.equal(matches({ ids: ['abcdef'] }, event), true);
  assert.equal(matches({ authors: ['012345'] }, event), true);
  assert.equal(matches({ ids: ['ffff'] }, event), false);
  assert.equal(matches({ authors: ['ffff'] }, event), false);
});

test('an event reaches every matching subscription, and junk is refused', () => {
  const { join, say } = relay();
  const alice = join(), bob = join(), other = join();
  say(alice, ['REQ', 'lobby', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);
  say(bob, ['REQ', 'lobby', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);
  say(other, ['REQ', 'room', { kinds: [24242], '#x': ['room-topic'] }]);
  assert.deepEqual(alice.sent, [['EOSE', 'lobby']]);
  const valid = lobbyEvent();
  say(bob, ['EVENT', valid]);
  assert.deepEqual(bob.sent.at(-2), ['OK', valid.id, true, '']);
  assert.deepEqual(
    JSON.parse(JSON.stringify(alice.sent.at(-1))),
    JSON.parse(JSON.stringify(['EVENT', 'lobby', valid])),
  );
  assert.equal(other.sent.length, 1, 'only its EOSE');
  say(alice, ['EVENT', lobbyEvent({ id: 'spam', kind: 1 })]);
  assert.deepEqual(alice.sent.at(-1), ['OK', 'spam', false, 'blocked: YGO Duel Origins events only']);
  say(alice, ['CLOSE', 'lobby']);
  say(bob, ['EVENT', lobbyEvent({ id: 'e2' })]);
  assert.notDeepEqual(alice.sent.at(-1)?.[0], 'EVENT', 'closed subscription gets nothing');
});

test('the relay rejects invalid signatures, altered event ids and mismatched pubkeys before fan-out', () => {
  const { join, say } = relay();
  const sender = join(), receiver = join();
  say(receiver, ['REQ', 'lobby', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);
  const invalid = [
    (() => { const event = lobbyEvent(); return { ...event, content: 'tampered after signing' }; })(),
    (() => { const event = lobbyEvent(); return { ...event, id: '0'.repeat(64) }; })(),
    (() => { const event = lobbyEvent(); return { ...event, pubkey: '1'.repeat(64) }; })(),
  ];
  for (const event of invalid) {
    const before = receiver.sent.filter(message => message[0] === 'EVENT').length;
    say(sender, ['EVENT', event]);
    assert.deepEqual(sender.sent.at(-1), ['OK', event.id, false, 'blocked: invalid event id or signature']);
    assert.equal(receiver.sent.filter(message => message[0] === 'EVENT').length, before,
      'unauthenticated relay messages must not reach subscribers');
  }
});

test('a connection that floods the relay is slowed down', () => {
  const { join, say } = relay();
  const ws = join();
  const event = lobbyEvent();
  for (let i = 0; i < 151; i++) say(ws, ['EVENT', event]);
  assert.deepEqual(ws.sent.at(-1), ['NOTICE', 'rate-limited: slow down']);
});


test('malformed filter values are rejected without throwing during event fan-out', () => {
  const event = lobbyEvent();
  const invalid = [
    { ids: 7 },
    { authors: { includes: 'p1' } },
    { kinds: [25050, '25051'] },
    { '#t': 'duelorigins-lobby-v1' },
    { '#too-long': ['value'] },
    { since: 'yesterday' },
    { unknown: ['value'] },
    null,
    [],
  ];
  for (const filter of invalid) {
    assert.equal(isValidFilter(filter), false);
    assert.doesNotThrow(() => matches(filter, event));
    assert.equal(matches(filter, event), false);
  }
});

test('REQ rejects malformed and oversized filters before storing them', () => {
  const { join, say } = relay();
  const ws = join();
  say(ws, ['REQ', 'bad-ids', { ids: 42 }]);
  assert.deepEqual(ws.sent.at(-1), ['CLOSED', 'bad-ids', 'invalid: bad subscription or filter']);
  say(ws, ['REQ', 'bad-kinds', { kinds: [25050, 'invalid'] }]);
  assert.deepEqual(ws.sent.at(-1), ['CLOSED', 'bad-kinds', 'invalid: bad subscription or filter']);
  say(ws, ['REQ', 'too-many-values', { kinds: Array.from({ length: 129 }, (_, i) => i) }]);
  assert.deepEqual(ws.sent.at(-1), ['CLOSED', 'too-many-values', 'invalid: bad subscription or filter']);
  say(ws, ['REQ', 'good', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);
  assert.deepEqual(ws.sent.at(-1), ['EOSE', 'good']);
});

test('prototype-shaped subscription ids are stored and counted as ordinary ids', () => {
  const { join, say } = relay();
  const ws = join();
  const ids = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', ...Array.from({ length: 12 }, (_, i) => `sub-${i}`)];
  for (const id of ids) {
    say(ws, ['REQ', id, { kinds: [25050] }]);
    assert.deepEqual(ws.sent.at(-1), ['EOSE', id]);
  }
  say(ws, ['REQ', 'seventeenth', { kinds: [25050] }]);
  assert.deepEqual(ws.sent.at(-1), ['CLOSED', 'seventeenth', 'rate-limited: too many subscriptions']);
  say(ws, ['CLOSE', '__proto__']);
  say(ws, ['REQ', 'seventeenth', { kinds: [25050] }]);
  assert.deepEqual(ws.sent.at(-1), ['EOSE', 'seventeenth']);
});

test('legacy attachments are capped at the current subscription limit', () => {
  const { instance, join, say } = relay();
  const sender = join();
  const receiver = join();
  const legacySubs = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`legacy-${i}`, [{ kinds: [25050] }]]));
  receiver.serializeAttachment({ window: 0, count: 0, subs: legacySubs });
  say(sender, ['EVENT', lobbyEvent()]);
  assert.equal(receiver.sent.filter((message) => message[0] === 'EVENT').length, 16);
});

test('legacy attachment subscriptions are normalized without prototype collisions', () => {
  const { instance, join, say } = relay();
  const sender = join();
  const receiver = join();
  const event = lobbyEvent();
  // Simulate an attachment created by the previous version's ordinary object map.
  receiver.serializeAttachment({ window: 0, count: 0, subs: JSON.parse('{"__proto__":[{"kinds":[25050]}],"constructor":[{"kinds":[25050]}]}') });
  say(sender, ['EVENT', event]);
  assert.deepEqual(receiver.sent.slice(-2).map((message) => message[1]).sort(), ['__proto__', 'constructor']);
});


test('relay caps UTF-8 bytes, not just JavaScript string code units', () => {
  const { join, say } = relay();
  const ws = join();
  const multibyte = '😀'.repeat(17000);
  const message = JSON.stringify(['CLOSE', multibyte]);
  assert.ok(message.length < 65536, 'the JavaScript string is below the character-count limit');
  assert.ok(new TextEncoder().encode(message).byteLength > 65536, 'the wire representation exceeds the byte limit');
  say(ws, ['CLOSE', multibyte]);
  assert.deepEqual(ws.sent.at(-1), ['NOTICE', 'message too large']);
});


test('WebSocket Upgrade detection is case-insensitive', () => {
  assert.equal(isWebSocketUpgrade(new Request('https://example.test/relay', { headers: { Upgrade: 'WebSocket' } })), true);
  assert.equal(isWebSocketUpgrade(new Request('https://example.test/relay', { headers: { Upgrade: 'websocket' } })), true);
  assert.equal(isWebSocketUpgrade(new Request('https://example.test/relay')), false);
});


test('ephemeral relay forwards repeated IDs per matching subscription and leaves deduplication to clients', () => {
  const { join, say } = relay();
  const sender = join();
  const receiver = join();
  say(receiver, ['REQ', 'lobby-a', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);
  say(receiver, ['REQ', 'lobby-b', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);

  const event = lobbyEvent();
  say(sender, ['EVENT', event]);
  say(sender, ['EVENT', event]);

  const deliveries = receiver.sent.filter((message) => message[0] === 'EVENT');
  assert.equal(deliveries.length, 4, 'two publishes are fanned out to both matching subscription IDs');
  assert.deepEqual(
    deliveries.map((message) => [message[1], message[2].id]).sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
    [
      ['lobby-a', event.id],
      ['lobby-a', event.id],
      ['lobby-b', event.id],
      ['lobby-b', event.id],
    ],
  );
});

test('the per-connection rate limit caps valid signed event fan-out at 150 messages per window', () => {
  const { join, say } = relay();
  const sender = join(), receiver = join();
  say(receiver, ['REQ', 'lobby', { kinds: [25050], '#t': ['duelorigins-lobby-v1'] }]);
  const event = lobbyEvent();

  for (let i = 0; i < 151; i++) say(sender, ['EVENT', event]);

  assert.equal(sender.sent.filter((message) => message[0] === 'OK' && message[2] === true).length, 150,
    'the first 150 authentic publishes are acknowledged');
  assert.deepEqual(sender.sent.at(-1), ['NOTICE', 'rate-limited: slow down']);
  assert.equal(receiver.sent.filter((message) => message[0] === 'EVENT').length, 150,
    'the 151st publish is not fanned out to subscribers');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { finalizeEvent, generateSecretKey, getPublicKey, verifyEvent, type Event } from 'nostr-tools/pure';
import * as nip44 from 'nostr-tools/nip44';
import { decode } from '../../src/multiplayer/protocol';
import { Lobby, LOBBY_KIND, LOBBY_TAG, type LobbyTransport } from '../../src/multiplayer/lobby';

/** In-memory relay: every published event reaches every subscriber (including sniffers), like a public Nostr relay. */
function bus() {
  const subscribers = new Set<(event: Event) => void>();
  const log: Event[] = [];
  const transport = (): LobbyTransport => {
    let mine: ((event: Event) => void) | undefined;
    return {
      async publish(event) { log.push(event); for (const fn of subscribers) queueMicrotask(() => fn(event)); },
      subscribe(onEvent) { mine = onEvent; subscribers.add(onEvent); return () => { subscribers.delete(onEvent); }; },
      close() { if (mine) subscribers.delete(mine); },
    };
  };
  return { transport, log };
}
const flush = () => new Promise(r => setTimeout(r, 20));

test('nostr lobby: presence, chat, private invites and leaving', async () => {
  const relay = bus();
  const a = new Lobby('Yugi', { avatar: '1', country: 'JP' }, relay.transport());
  const b = new Lobby('Kaiba', { avatar: '2' }, relay.transport());
  const c = new Lobby('Joey', { avatar: '3' }, relay.transport());
  try {
    await flush();
    // Everyone sees everyone: newcomers ask, others answer (after a short random pause).
    await new Promise(r => setTimeout(r, 3000));
    assert.deepEqual([...a.peers.values()].map(p => p.name).sort(), ['Joey', 'Kaiba']);
    assert.equal(b.peers.get(a.id)?.country, 'JP');
    assert.equal(c.peers.size, 2);

    await a.say('hello lobby'); await flush();
    assert.equal(b.chat.at(-1)?.text, 'hello lobby');
    assert.equal(b.chat.at(-1)?.avatar, '1');

    // Invites are encrypted to the recipient: Joey sees the event but cannot read or act on it.
    const invites: string[] = [];
    b.onInvite = (peer, code) => invites.push(`${peer === a.id ? 'Yugi' : '?'}:${code}`);
    c.onInvite = () => invites.push('Joey got it');
    await a.invite(b.id, 'ABCDEFGH2345'); await flush();
    assert.deepEqual(invites, ['Yugi:ABCDEFGH2345']);
    assert.ok(!relay.log.some(e => e.content.includes('ABCDEFGH2345')), 'room code never travels in clear text');

    let declined = '';
    a.onDecline = (_peer, code) => { declined = code; };
    await b.decline(a.id, 'ABCDEFGH2345'); await flush();
    assert.equal(declined, 'ABCDEFGH2345');

    c.close(); await flush();
    assert.equal(a.peers.has(c.id), false);
    assert.equal(a.chat.at(-1)?.text, 'Joey left');
  } finally { a.close(); b.close(); c.close(); }
});

test('nostr lobby ignores forged, foreign, stale and malformed events', async () => {
  const relay = bus();
  const a = new Lobby('Yugi', { avatar: '1' }, relay.transport());
  try {
    const sk = generateSecretKey();
    const make = (content: unknown, tags = [['t', LOBBY_TAG]], created_at = Math.floor(Date.now() / 1000)) =>
      finalizeEvent({ kind: LOBBY_KIND, created_at, tags, content: typeof content === 'string' ? content : JSON.stringify(content) }, sk);
    const good = make({ type: 'presence', name: 'Mai', busy: false, avatar: '999', country: 'xx' });
    // Signature no longer matches. (Round-trip through JSON like a relay does; the in-object "verified" cache must not carry over.)
    a.receive(JSON.parse(JSON.stringify({ ...good, content: good.content.replace('Mai', 'Bad') })));
    a.receive(make({ type: 'presence', name: 'Rex', busy: false }, [['t', 'other-app']]));       // another app's tag
    a.receive(make({ type: 'presence', name: 'Old', busy: false }, undefined, 1));               // far in the past
    a.receive(make('not json'));
    a.receive(make({ type: 'presence', name: '', busy: false }));
    a.receive(make({ type: 'chat', text: 'hi' }));                                                // chat before presence
    // Relay payloads are untrusted even when a TypeScript transport claims they are Events.
    for (const malformed of [
      null,
      { ...good, content: null },
      { ...good, tags: [null] },
      { ...good, tags: Array.from({ length: 9 }, () => ['t', LOBBY_TAG]) },
      { ...good, tags: [['t', LOBBY_TAG], ['p', 'x'.repeat(257)]] },
    ]) assert.doesNotThrow(() => a.receive(malformed as unknown as Event));
    assert.equal(a.peers.size, 0);
    assert.equal(a.chat.length, 0);
    a.receive(good);
    // Unknown avatar numbers and bad country codes are dropped, not trusted.
    assert.deepEqual([...a.peers.values()], [{ name: 'Mai', busy: false, avatar: undefined, country: undefined, team: undefined }]);
  } finally { a.close(); }
});


test('lobby watch identity is unique and signs spectator messages without publishing them', async () => {
  const relay = bus();
  const host = new Lobby('Host', { avatar: '1' }, relay.transport());
  const viewer = new Lobby('Viewer', { avatar: '2' }, relay.transport());
  const other = new Lobby('Other', { avatar: '3' }, relay.transport());
  const code = 'ABCDEFGH2345';
  try {
    await flush();
    host.setBusy(true, { code, vs: 'Opponent' });
    await flush();
    assert.equal(viewer.watchHost(code, 'Host'), host.id);
    assert.equal(viewer.watchHost(code, 'Other'), undefined);

    const publishedBefore = relay.log.length;
    const event = host.signWatchMessage(code, { type: 'setup', game: 1 });
    assert.equal(verifyEvent(event), true);
    assert.equal(event.pubkey, host.id);
    assert.ok(event.tags.some(tag => tag[0] === 't' && tag[1] === LOBBY_TAG));
    assert.ok(event.tags.some(tag => tag[0] === 'd' && tag[1] === code));
    assert.deepEqual((decode(event.content) as { message: unknown }).message, { type: 'setup', game: 1 });
    assert.equal(relay.log.length, publishedBefore, 'the private watch proof is signed but never published to public relays');

    // Presence updates from a peer are rate-limited to one every two seconds.
    await new Promise(resolve => setTimeout(resolve, 2100));
    other.setBusy(true, { code, vs: 'Another opponent' });
    await flush();
    assert.equal(viewer.watchHost(code), undefined, 'ambiguous watch identities fail closed');
    assert.throws(() => host.signWatchMessage('bad', {}), /identity|code/i);
  } finally { host.close(); viewer.close(); other.close(); }
});


test('lobby close bounds relay shutdown when a leave publish stalls', async () => {
  let transportClosed = false;
  const transport: LobbyTransport = {
    publish: () => new Promise<void>(() => {}),
    subscribe: () => () => {},
    close: () => { transportClosed = true; },
  };
  const lobby = new Lobby('Yugi', { avatar: '1' }, transport);
  lobby.close();
  await new Promise(resolve => setTimeout(resolve, 1600));
  assert.equal(transportClosed, true);
});


test('lobby processes distinct valid signed declines from the same peer independently', () => {
  const relay = bus();
  const receiver = new Lobby('Yugi', { avatar: '1' }, relay.transport());
  try {
    const senderSecret = generateSecretKey();
    const sender = getPublicKey(senderSecret);
    const code = 'ABCDEFGH2345';
    const now = Math.floor(Date.now() / 1000);
    const presence = finalizeEvent({
      kind: LOBBY_KIND,
      created_at: now,
      tags: [['t', LOBBY_TAG]],
      content: JSON.stringify({ type: 'presence', name: 'Kaiba', busy: false }),
    }, senderSecret);
    receiver.receive(presence);
    assert.equal(receiver.peers.get(sender)?.name, 'Kaiba');

    const decline = () => {
      const encrypted = nip44.encrypt(code, nip44.getConversationKey(senderSecret, receiver.id));
      return finalizeEvent({
        kind: LOBBY_KIND,
        created_at: now,
        tags: [['t', LOBBY_TAG], ['p', receiver.id]],
        content: JSON.stringify({ type: 'decline', data: encrypted }),
      }, senderSecret);
    };
    const first = decline();
    const second = decline();
    assert.notEqual(first.id, second.id, 'fresh NIP-44 nonces produce distinct signed event IDs');
    assert.equal(verifyEvent(first), true);
    assert.equal(verifyEvent(second), true);

    const received: string[] = [];
    receiver.onDecline = (peer, receivedCode) => received.push(`${peer}:${receivedCode}`);
    receiver.receive(first);
    receiver.receive(second);

    assert.deepEqual(received, [`${sender}:${code}`, `${sender}:${code}`],
      'Lobby.receive currently accepts both distinct, correctly signed and encrypted decline events');
  } finally {
    receiver.close();
  }
});

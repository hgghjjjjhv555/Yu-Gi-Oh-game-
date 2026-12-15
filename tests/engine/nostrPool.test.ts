import test from 'node:test';
import assert from 'node:assert/strict';
import { finalizeEvent, generateSecretKey } from 'nostr-tools/pure';
import { SimplePool, useWebSocketImplementation } from 'nostr-tools/pool';

type FakeSocket = {
  url: string;
  readyState: number;
  subscriptionId?: string;
  onopen: (() => void) | null;
  onerror: ((error: unknown) => void) | null;
  onclose: ((event: { message: string }) => void) | null;
  onmessage: ((event: { data: string }) => void) | null;
  send(data: string): void;
  close(): void;
  deliver(event: unknown): void;
  serverClose(): void;
};

const sockets: FakeSocket[] = [];
class RelaySocket implements FakeSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  readyState = RelaySocket.CONNECTING;
  subscriptionId?: string;
  onopen: (() => void) | null = null;
  onerror: ((error: unknown) => void) | null = null;
  onclose: ((event: { message: string }) => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  constructor(public url: string) {
    sockets.push(this);
    queueMicrotask(() => {
      if (this.readyState !== RelaySocket.CONNECTING) return;
      this.readyState = RelaySocket.OPEN;
      this.onopen?.();
    });
  }
  send(data: string) {
    const message = JSON.parse(data);
    if (message[0] === 'REQ') this.subscriptionId = message[1];
  }
  close() {
    if (this.readyState === RelaySocket.CLOSED) return;
    this.readyState = RelaySocket.CLOSED;
    this.onclose?.({ message: 'client closed' });
  }
  deliver(event: unknown) {
    assert.ok(this.subscriptionId, 'relay subscription has opened');
    this.onmessage?.({ data: JSON.stringify(['EVENT', this.subscriptionId, event]) });
  }
  serverClose() {
    this.readyState = RelaySocket.CLOSED;
    this.onclose?.({ message: 'simulated network disconnect' });
  }
}

class InspectablePool extends SimplePool {
  readonly openedRelays: any[] = [];
  async ensureRelay(url: string, params?: any) {
    const relay = await super.ensureRelay(url, params);
    if (!this.openedRelays.includes(relay)) this.openedRelays.push(relay);
    return relay;
  }
}

const tick = () => new Promise(resolve => setTimeout(resolve, 15));

test('pinned nostr-tools SimplePool deduplicates only verified event IDs across relays and reconnects', async () => {
  sockets.length = 0;
  useWebSocketImplementation(RelaySocket as any);
  const urls = ['wss://relay-one.example', 'wss://relay-two.example'];
  const pool = new InspectablePool({ enableReconnect: true });
  const secret = generateSecretKey();
  const event = finalizeEvent({
    kind: 25050,
    created_at: Math.floor(Date.now() / 1000),
    tags: [['t', 'duelorigins-lobby-v1']],
    content: JSON.stringify({ type: 'presence', name: 'Kaiba', busy: false }),
  }, secret);
  const forged = { ...event, content: JSON.stringify({ type: 'presence', name: 'Forged', busy: false }) };
  const received: string[] = [];
  const closer = pool.subscribe(urls, { kinds: [25050] }, {
    onevent: value => received.push(value.id),
  });

  try {
    await tick();
    assert.equal(sockets.length, 2);
    assert.ok(sockets.every(socket => socket.subscriptionId));

    // A forged copy from relay one must not reserve the ID and suppress the valid copy from relay two.
    sockets[0].deliver(forged);
    sockets[1].deliver(event);
    assert.deepEqual(received, [event.id]);

    // A verified ID is deduplicated across the other relay and repeated delivery.
    sockets[0].deliver(event);
    sockets[1].deliver(event);
    assert.deepEqual(received, [event.id]);

    // The same subscribeMap closure survives AbstractRelay reconnect and retains verified IDs.
    const firstRelay = pool.openedRelays[0];
    assert.ok(firstRelay, 'first relay is captured through the public ensureRelay override');
    firstRelay.resubscribeBackoff = [1];
    sockets[0].serverClose();
    await tick();
    await tick();
    assert.equal(sockets.length, 3, 'relay reconnect creates a replacement WebSocket');
    assert.ok(sockets[2].subscriptionId, 'the original subscription is restored');
    sockets[2].deliver(event);
    assert.deepEqual(received, [event.id], 'reconnect replay of an already verified ID is ignored');
  } finally {
    await closer.close();
    pool.close(urls);
    useWebSocketImplementation(globalThis.WebSocket as any);
  }
});

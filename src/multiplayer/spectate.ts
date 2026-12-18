/**
 * Spectating online duels. A duel's host also opens a watch room ("watch-" + its watch code, announced in the lobby).
 * A spectator joins it and gets the duel's setup (names, decks, seed, who goes first) and every decision so far, then
 * each new one as it is made. The spectator's own engine replays them, exactly as both players' engines do
 * (lockstep.ts), so the board, animations and log are the same. Spectators only listen: nothing they send reaches
 * the duel.
 */
import type { joinRoom, Room } from 'trystero';
import { verifyEvent, type Event } from 'nostr-tools/pure';
import type { OcgMessage, OcgResponse } from 'ocgcore-wasm';
import type { DeckList } from '../engine/duel';
import { decode, encode, fingerprint, validDeck, cleanName, cleanChat } from './protocol';
import { cleanCountry, cleanSeed, cleanTeam, type Look } from './profile';
import { validResponseFor, type DecisionPacket, type DuelNetwork, type Lockstep } from './lockstep';
import { DUEL_ENDED } from './lockstep';
import { t } from '../i18n';
import type { DuelInit } from '../scenes/DuelScene';
import type { Opponent } from '../data/decks';
import { LOBBY_KIND, LOBBY_TAG } from './lobbyIdentity';
import type { ChatLine, Lobby } from './lobby';

/** Spectators per duel: each one adds to the host's upload. */
export const MAX_SPECTATORS = 8;
/** Decisions per history message, so a long duel stays under the 32 KB message limit. */
// Signed Nostr content is JSON-encoded again as a transport envelope; leave headroom for that expansion.
const MAX_HISTORY_CHUNK_BYTES = 8 * 1024;
const MAX_SIGNED_WIRE_BYTES = 28 * 1024;
/** Keep replay memory bounded; existing viewers continue live when catch-up history is exhausted. */
const MAX_WATCH_HISTORY = 10_000;
/** Serialized decision payload retained for one watch history; margin is based on measured OCGCore packets. */
const MAX_WATCH_HISTORY_BYTES = 4 * 1024 * 1024;
/** Serialized live messages held per viewer while its history snapshot is delivered. */
const MAX_SYNC_BACKLOG_BYTES = 2 * 1024 * 1024;
/** Chat lines a spectator who joins late still gets. */
const CHAT_KEPT = 50;
const CODE = /^[A-HJ-NP-Z2-9]{12}$/;
const SEED = /^\d{1,20}$/;

/** One duel as the host sees it: index 0 is the host, 1 the guest; `first` is the host's (0: the host goes first). */
export interface WatchSetup {
  game: number;
  revision: string;
  names: [string, string];
  looks: [Partial<Look>, Partial<Look>];
  decks: [DeckList, DeckList];
  first: 0 | 1;
  seed: DuelNetwork['seed'];
}
/** How a duel ended other than on the board: which player (0 host, 1 guest) surrendered, timed out or left. */
export type WatchEnd = { game: number; player: 0 | 1; how: 'surrender' | 'timeout' | 'left' };

export const isWatchCode = (value: unknown): value is string => typeof value === 'string' && CODE.test(value);
const watchRoomId = (code: string) => 'watch-' + code;
const NONCE = /^[0-9a-f]{32}$/;
const byteLength = (value: string) => new TextEncoder().encode(value).byteLength;
/** Nostr identity signs every spectator message; the signer never exposes its secret key. */
export type WatchSigner = (code: string, message: unknown) => Event;
function validNonce(value: unknown): value is string { return typeof value === 'string' && NONCE.test(value); }
/** Split history by encoded bytes, not only packet count: signed Nostr envelopes add another JSON layer. */
function historyChunks(history: DecisionPacket[], game: number) {
  const chunks: DecisionPacket[][] = [];
  const emptySize = byteLength(encode({ type: 'history', game, packets: [] }));
  let current: DecisionPacket[] = [];
  let size = emptySize;
  for (const packet of history) {
    const encodedPacket = encode(packet);
    const packetBytes = byteLength(encodedPacket);
    const packetSize = packetBytes + (current.length ? 1 : 0);
    if (current.length && (size + packetSize > MAX_HISTORY_CHUNK_BYTES || current.length >= 100)) {
      chunks.push(current); current = []; size = emptySize;
    }
    current.push(packet);
    size += packetBytes + (current.length > 1 ? 1 : 0);
  }
  if (current.length) chunks.push(current);
  return chunks;
}
function chatChunks(lines: { side: 0 | 1; text: string }[]) {
  const chunks: { side: 0 | 1; text: string }[][] = [];
  const emptySize = byteLength(encode({ type: 'chatlog', lines: [] }));
  let current: { side: 0 | 1; text: string }[] = [];
  let size = emptySize;
  for (const line of lines) {
    const lineBytes = byteLength(encode(line));
    if (current.length && size + lineBytes + 1 > MAX_HISTORY_CHUNK_BYTES) {
      chunks.push(current); current = []; size = emptySize;
    }
    current.push(line);
    size += lineBytes + (current.length > 1 ? 1 : 0);
  }
  if (current.length) chunks.push(current);
  return chunks;
}
type RoomFactory = typeof joinRoom;
type RoomConfig = Parameters<RoomFactory>[0];

/** The host's side: answers spectators with the setup and history, then forwards each decision. */
export class WatchHost {
  private room: Room;
  private action;
  private viewers = new Set<string>();
  /** Viewers receiving the initial snapshot are held out of live broadcasts until catch-up finishes. */
  private syncing = new Set<string>();
  private backlog = new Map<string, unknown[]>();
  private backlogBytes = new Map<string, number>();
  /** Requests can arrive while the players are in the lobby, just before the first setup is ready. */
  private challenges = new Map<string, { challenge: string; revision: string }>();
  private setup?: WatchSetup;
  private history: DecisionPacket[] = [];
  private historyBytes = 0;
  private historyComplete = true;
  private chatLog: { side: 0 | 1; text: string }[] = [];
  private static readonly MAX_SYNC_BACKLOG = 2000;
  private closed = false;
  constructor(readonly code: string, factory: RoomFactory, config: RoomConfig, private sign: WatchSigner) {
    this.room = factory({ ...config, maxUsers: MAX_SPECTATORS + 1, password: code }, watchRoomId(code));
    this.action = this.room.makeAction('watch');
    this.action.onMessage((raw, { peerId }) => this.receive(raw, peerId));
    this.room.onPeerLeave(({ peerId }) => { this.viewers.delete(peerId); this.syncing.delete(peerId); this.backlog.delete(peerId); this.backlogBytes.delete(peerId); this.challenges.delete(peerId); });
  }
  get spectators() { return this.viewers.size + this.challenges.size; }
  /** A new duel (or rematch) in this room: spectators already watching switch to it. */
  start(setup: Omit<WatchSetup, 'game'>, network: Lockstep) {
    if (this.closed) return;
    this.setup = { ...setup, game: (this.setup?.game ?? 0) + 1 };
    this.history = [];
    this.historyBytes = 0;
    this.historyComplete = true;
    const game = this.setup.game;
    network.onDecision = packet => {
      if (this.closed || this.setup?.game !== game) return;
      if (this.historyComplete) {
        const packetBytes = byteLength(encode(packet));
        if (this.history.length >= MAX_WATCH_HISTORY || this.historyBytes + packetBytes > MAX_WATCH_HISTORY_BYTES) {
          this.history = []; this.historyBytes = 0; this.historyComplete = false;
        } else { this.history.push(packet); this.historyBytes += packetBytes; }
      }
      this.broadcast({ type: 'decision', game, packet });
    };
    this.broadcast({ type: 'setup', setup: this.setup });
    const waiting = [...this.challenges.entries()];
    this.challenges.clear();
    for (const [peer, request] of waiting) this.beginCatchUp(peer, request.challenge, request.revision);
  }
  /** A line of the players' chat (0: the host wrote it, 1: the guest); spectators read it. */
  chat(side: 0 | 1, text: string) {
    if (this.closed) return;
    this.chatLog.push({ side, text });
    if (this.chatLog.length > CHAT_KEPT) this.chatLog.shift();
    this.broadcast({ type: 'chat', side, text });
  }
  end(player: 0 | 1, how: WatchEnd['how']) {
    if (this.setup) this.broadcast({ type: 'end', end: { game: this.setup.game, player, how } satisfies WatchEnd });
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    this.challenges.clear();
    // Release per-viewer accounting immediately, even if a transport send is still pending.
    this.viewers.clear();
    this.syncing.clear();
    this.backlog.clear();
    this.backlogBytes.clear();
    void this.room.leave().catch(() => {});
  }
  private receive(raw: unknown, peer: string) {
    if (this.closed || typeof raw !== 'string' || raw.length > 1024) return;
    let m: Record<string, unknown>;
    try { m = decode(raw) as Record<string, unknown>; } catch { return; }
    if (m?.type !== 'watch' || !validNonce(m.challenge) || typeof m.revision !== 'string' || m.revision.length > 128) return;
    if (this.viewers.has(peer) || this.challenges.has(peer)) return;
    if (this.spectators >= MAX_SPECTATORS) { void this.send({ type: 'refused', reason: 'full', challenge: m.challenge }, [peer]); return; }
    if (!this.setup) { this.challenges.set(peer, { challenge: m.challenge, revision: m.revision }); return; }
    this.beginCatchUp(peer, m.challenge, m.revision);
  }
  private beginCatchUp(peer: string, challenge: string, revision: string) {
    if (this.closed || !this.setup) return;
    if (revision !== this.setup.revision) { void this.send({ type: 'refused', reason: 'version', challenge }, [peer]); return; }
    if (!this.historyComplete) { void this.send({ type: 'refused', reason: 'sync-overflow', challenge }, [peer]); return; }
    if (this.viewers.has(peer) || this.viewers.size >= MAX_SPECTATORS) return;
    this.viewers.add(peer);
    this.syncing.add(peer);
    this.backlog.set(peer, []);
    this.backlogBytes.set(peer, 0);
    void this.catchUp(peer, challenge);
  }
  /** The setup, then the decisions so far in chunks; new decisions follow through broadcast. */
  private async catchUp(peer: string, challenge: string) {
    // Snapshot synchronously before any awaits. Live messages for this peer are buffered until
    // the snapshot is delivered, so a late spectator cannot receive seq=N before seq=0..N-1.
    const setup = this.setup!;
    const chat = this.chatLog.slice();
    const history = this.history.slice();
    try {
      if (!await this.send({ type: 'setup', setup, challenge }, [peer])) throw new Error('Could not deliver spectator setup.');
      // A peer can leave while any transport send is pending. Do not continue the
      // catch-up snapshot to a departed viewer after that send settles.
      if (this.closed || !this.viewers.has(peer)) return;
      for (const lines of chatChunks(chat)) {
        if (this.closed || !this.viewers.has(peer)) return;
        if (!await this.send({ type: 'chatlog', lines }, [peer])) throw new Error('Could not deliver spectator chat history.');
      }
      for (const packets of historyChunks(history, setup.game)) {
        if (this.closed || !this.viewers.has(peer)) return;
        if (!await this.send({ type: 'history', game: setup.game, packets }, [peer])) throw new Error('Could not deliver spectator decision history.');
      }
      while (!this.closed && this.viewers.has(peer)) {
        const pending = this.backlog.get(peer) ?? [];
        if (!pending.length) break;
        this.backlog.set(peer, []);
        for (const message of pending) {
          if (this.closed || !this.viewers.has(peer)) break;
          if (!await this.send(message, [peer])) throw new Error('Could not deliver spectator live backlog.');
          // Keep in-flight messages charged until delivery completes. New live decisions can
          // arrive while send() is awaiting transport; releasing the whole batch up front
          // would let that transient in-flight batch escape the per-viewer byte budget.
          if (this.backlogBytes.has(peer)) {
            const remaining = (this.backlogBytes.get(peer) ?? 0) - byteLength(encode(message));
            this.backlogBytes.set(peer, Math.max(0, remaining));
          }
        }
      }
      this.syncing.delete(peer);
      this.backlog.delete(peer);
      this.backlogBytes.delete(peer);
    } catch {
      const stillWatching = this.viewers.has(peer);
      this.viewers.delete(peer); this.syncing.delete(peer); this.backlog.delete(peer); this.backlogBytes.delete(peer);
      if (!this.closed && stillWatching) void this.send({ type: 'refused', reason: 'sync-overflow' }, [peer]);
    }
  }
  private broadcast(value: unknown) {
    if (!this.viewers.size) return;
    const messageBytes = byteLength(encode(value));
    const live: string[] = [];
    for (const peer of this.viewers) {
      if (!this.syncing.has(peer)) { live.push(peer); continue; }
      const queue = this.backlog.get(peer);
      const queuedBytes = this.backlogBytes.get(peer) ?? 0;
      if (!queue || queue.length >= WatchHost.MAX_SYNC_BACKLOG || queuedBytes + messageBytes > MAX_SYNC_BACKLOG_BYTES) {
        this.viewers.delete(peer); this.syncing.delete(peer); this.backlog.delete(peer); this.backlogBytes.delete(peer);
        void this.send({ type: 'refused', reason: 'sync-overflow' }, [peer]);
        continue;
      }
      queue.push(value);
      this.backlogBytes.set(peer, queuedBytes + messageBytes);
    }
    if (live.length) void this.send(value, live);
  }
  private async send(value: unknown, targets: string[]): Promise<boolean> {
    try {
      const event = this.sign(this.code, value);
      const wire = encode({ type: 'signed', event });
      if (byteLength(wire) > MAX_SIGNED_WIRE_BYTES) return false;
      await this.action.send(wire, { target: targets });
      return true;
    } catch { return false; /* signing/transport failure cannot touch the duel */ }
  }
}

/** A duel network fed only by the host's stream: every decision, both players', comes from it in order. */
export class SpectatorNetwork implements DuelNetwork {
  private seq = 0;
  private received = 0;
  private queued = new Map<number, DecisionPacket>();
  private accepted = new Map<number, string>();
  // A late viewer may receive a whole game before its WASM replay catches up; keep the bound finite but above the
  // largest expected live/catch-up burst (the host itself retains at most MAX_WATCH_HISTORY decisions).
  private static readonly MAX_BUFFERED = MAX_WATCH_HISTORY;
  private static readonly MAX_BUFFERED_BYTES = MAX_WATCH_HISTORY_BYTES;
  private queuedBytes = 0;
  private waiter?: { seq: number; resolve: (packet: DecisionPacket) => void; reject: (error: Error) => void };
  private failure?: Error;
  constructor(public seed: DuelNetwork['seed']) {}
  /** Decisions already received but not yet replayed: while there are many, the duel catches up without animations. */
  get backlog() { return this.received - this.seq; }
  receive(packet: DecisionPacket) {
    if (this.failure || !validPacket(packet) || packet.seq < this.seq) return;
    const packetBytes = byteLength(encode(packet));
    if (packetBytes > SpectatorNetwork.MAX_BUFFERED_BYTES) {
      this.abort(t('The duel went out of sync. Reload the page and watch again.'));
      return;
    }
    const signature = fingerprint(packet);
    const prior = this.accepted.get(packet.seq);
    if (prior) {
      if (prior !== signature) this.abort(t('The duel replay contains conflicting decisions. Reload the page and watch again.'));
      return;
    }
    const waitingForThis = this.waiter?.seq === packet.seq;
    if (packet.seq > this.seq + SpectatorNetwork.MAX_BUFFERED
      || (!waitingForThis && (this.queued.size >= SpectatorNetwork.MAX_BUFFERED
        || this.queuedBytes + packetBytes > SpectatorNetwork.MAX_BUFFERED_BYTES))) {
      this.abort(t('The duel went out of sync. Reload the page and watch again.'));
      return;
    }
    this.accepted.set(packet.seq, signature);
    while (this.accepted.size > SpectatorNetwork.MAX_BUFFERED + 16) this.accepted.delete(this.accepted.keys().next().value!);
    this.received = Math.max(this.received, packet.seq + 1);
    if (waitingForThis) { this.waiter!.resolve(packet); this.waiter = undefined; }
    else { this.queued.set(packet.seq, packet); this.queuedBytes += packetBytes; }
  }
  abort(reason: string) {
    if (!this.failure) { this.failure = new Error(reason); this.failure.name = DUEL_ENDED; }
    this.waiter?.reject(this.failure);
    this.waiter = undefined;
    this.queued.clear();
    this.queuedBytes = 0;
    this.accepted.clear();
  }
  async exchange(message: OcgMessage): Promise<OcgResponse | undefined> {
    if (this.failure) throw this.failure;
    const seq = this.seq;
    const queued = this.queued.get(seq);
    const packet = queued ?? await new Promise<DecisionPacket>((resolve, reject) => { this.waiter = { seq, resolve, reject }; });
    if (this.failure) throw this.failure;
    if (packet.prompt !== fingerprint(message)) {
      this.abort(t('The duel went out of sync. Reload the page and watch again.'));
      throw this.failure;
    }
    if (!validResponseFor(message, packet.response)) {
      this.abort(t('The duel replay contains an invalid choice. Reload the page and watch again.'));
      throw this.failure;
    }
    if (queued) { this.queued.delete(seq); this.queuedBytes -= byteLength(encode(queued)); }
    this.seq++;
    return packet.response ?? undefined;
  }
}

function validPacket(packet: unknown): packet is DecisionPacket {
  const p = packet as DecisionPacket;
  return !!p && typeof p === 'object' && Number.isSafeInteger(p.seq) && p.seq >= 0 && typeof p.prompt === 'string' && /^[0-9a-f]{16}$/.test(p.prompt)
    && (p.response === null || (typeof p.response === 'object' && Number.isInteger((p.response as { type?: unknown }).type)));
}
function validSetup(value: unknown): value is WatchSetup {
  const s = value as WatchSetup;
  return !!s && typeof s === 'object' && Number.isSafeInteger(s.game) && typeof s.revision === 'string'
    && Array.isArray(s.names) && s.names.length === 2 && s.names.every(name => !!cleanName(name))
    && Array.isArray(s.decks) && s.decks.length === 2 && s.decks.every(deck => validDeck(deck))
    && (s.first === 0 || s.first === 1)
    && Array.isArray(s.seed) && s.seed.length === 4 && s.seed.every(part => typeof part === 'string' && SEED.test(part) && BigInt(part) < (1n << 64n));
}

/** A spectator's connection to one watch room. */
export class Spectator {
  network?: SpectatorNetwork;
  setup?: WatchSetup;
  /** The players' chat, read-only (the duel chat drawer shows it). */
  readonly chat: ChatLine[] = [];
  onChat = (_line?: ChatLine) => {};
  /** A duel to show: the first one, or the next after a rematch. */
  onSetup = (_setup: WatchSetup, _network: SpectatorNetwork) => {};
  onEnd = (_end: WatchEnd) => {};
  onError = (_message: string) => {};
  private room: Room;
  private action;
  private host?: string;
  private challenge: string;
  private closed = false;
  private timer: ReturnType<typeof setTimeout>;
  constructor(readonly code: string, private revision: string, readonly expectedHost: string, factory: RoomFactory, config: RoomConfig) {
    if (!isWatchCode(code) || !/^[0-9a-f]{64}$/.test(expectedHost)) throw new Error('Invalid spectator host identity.');
    this.challenge = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    this.room = factory({ ...config, maxUsers: MAX_SPECTATORS + 1, password: code }, watchRoomId(code));
    this.action = this.room.makeAction('watch');
    this.action.onMessage((raw, { peerId }) => this.receive(raw, peerId));
    // A per-viewer challenge binds the signed setup to this room peer; an old proof cannot win the race.
    this.room.onPeerJoin(({ peerId }) => this.request(peerId));
    this.room.onPeerLeave(({ peerId }) => {
      if (peerId === this.host) this.fail(t('The duel ended: the players left.'));
    });
    this.timer = setTimeout(() => { if (!this.setup) this.fail(t("Couldn't reach that duel. It may have just ended.")); }, 20000);
  }
  private request(peerId: string) {
    void this.action.send(encode({ type: 'watch', revision: this.revision, challenge: this.challenge }), { target: peerId }).catch(() => {});
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.timer);
    this.network?.abort(t('You stopped watching.'));
    void this.room.leave().catch(() => {});
  }
  private fail(message: string) {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.timer);
    this.network?.abort(message);
    void this.room.leave().catch(() => {});
    this.onError(message);
  }
  private addChat(side: unknown, raw: unknown, notify = true) {
    const text = cleanChat(raw);
    if (!this.setup || (side !== 0 && side !== 1) || !text) return;
    const look = this.setup.looks[side];
    const line: ChatLine = { name: this.setup.names[side], text, at: Date.now(), side, avatar: look.avatar, country: look.country, team: look.team };
    this.chat.push(line);
    if (this.chat.length > 100) this.chat.shift();
    if (notify) this.onChat(line);
  }
  private authenticatedMessage(raw: string): Record<string, unknown> | undefined {
    let envelope: Record<string, unknown>;
    try { envelope = decode(raw) as Record<string, unknown>; } catch { return; }
    if (envelope?.type !== 'signed' || !envelope.event || typeof envelope.event !== 'object') return;
    const event = envelope.event as Event;
    try {
      if (event.pubkey !== this.expectedHost || event.kind !== LOBBY_KIND || !verifyEvent(event)) return;
      if (!Array.isArray(event.tags) || !event.tags.some(tag => tag[0] === 't' && tag[1] === LOBBY_TAG)
        || !event.tags.some(tag => tag[0] === 'd' && tag[1] === this.code)) return;
      const body = decode(event.content) as Record<string, unknown>;
      if (body?.type !== 'watch-message' || body.code !== this.code || !body.message || typeof body.message !== 'object') return;
      return body.message as Record<string, unknown>;
    } catch { return; }
  }
  private receive(raw: unknown, peer: string) {
    if (this.closed || typeof raw !== 'string' || byteLength(raw) > 32768 || (this.host && peer !== this.host)) return;
    const m = this.authenticatedMessage(raw);
    if (!m || typeof m.type !== 'string') return;
    if (m.type === 'refused') {
      if ((!this.host && m.challenge !== this.challenge)
        || (this.host && m.challenge !== undefined && m.challenge !== this.challenge)) return;
      this.fail(m.reason === 'full' ? t('This duel already has the most spectators.') : m.reason === 'sync-overflow' ? t('The duel history is too large to catch up. Try watching from the beginning of the next duel.') : t('This duel runs on a different game version. Reload the page to watch it.'));
      return;
    }
    if (m.type === 'setup') {
      // The initial response must carry this spectator's unguessable challenge and come from the Nostr identity
      // announced for this watch code. A setup from another room peer is never eligible to become the host.
      if (!this.host && m.challenge !== this.challenge) return;
      if (!validSetup(m.setup) || m.setup.revision !== this.revision) return;
      if (this.setup && m.setup.game <= this.setup.game) return;
      this.host ??= peer;
      clearTimeout(this.timer);
      const setup = m.setup;
      this.setup = {
        ...setup,
        names: [cleanName(setup.names[0]), cleanName(setup.names[1])],
        looks: [0, 1].map(i => ({ avatar: cleanSeed(setup.looks?.[i]?.avatar), country: cleanCountry(setup.looks?.[i]?.country), team: cleanTeam(setup.looks?.[i]?.team) })) as WatchSetup['looks'],
      };
      this.network?.abort(t('A new duel started.'));
      this.network = new SpectatorNetwork(this.setup.seed);
      this.onSetup(this.setup, this.network);
      return;
    }
    if (!this.host || peer !== this.host || !this.setup) return;
    // chat carries on across rematches: it belongs to the room, not one duel
    if (m.type === 'chat') { this.addChat(m.side, m.text); return; }
    if (m.type === 'chatlog' && Array.isArray(m.lines)) {
      for (const line of m.lines.slice(-CHAT_KEPT)) this.addChat((line as { side?: unknown })?.side, (line as { text?: unknown })?.text, false);
      this.onChat();
      return;
    }
    if (!this.network || m.game !== this.setup.game) return;
    if (m.type === 'decision') this.network.receive(m.packet as DecisionPacket);
    else if (m.type === 'history' && Array.isArray(m.packets)) for (const packet of m.packets) this.network.receive(packet as DecisionPacket);
    else if (m.type === 'end') {
      const end = m.end as WatchEnd;
      if (end && (end.player === 0 || end.player === 1) && ['surrender', 'timeout', 'left'].includes(end.how)) this.onEnd(end);
    }
  }
}
/** Plain-language end of a watched duel that stopped off the board. */
export function watchEndText(end: WatchEnd, names: [string, string]) {
  const player = names[end.player];
  return end.how === 'surrender' ? t('{player} surrendered.', { player })
    : end.how === 'timeout' ? t('{player} ran out of time.', { player }) : t('{player} left the duel.', { player });
}

/** The duel screen for a spectated online duel: its host on the near side, the guest across, both hands shown. */
export function spectateInit(viewer: Spectator, setup: WatchSetup, network: SpectatorNetwork, lobby?: Lobby): DuelInit {
  const player = (side: 0 | 1): Opponent => ({ id: 'online', name: setup.names[side], title: t('Online duelist'), art: '', ace: '', style: '', deck: setup.decks[side], suggested: 'normal' });
  return { deck: setup.decks[0], deckName: setup.names[0], opp: player(1), watch: player(0), level: 'normal', startingLP: 8000, spectate: { viewer, setup, network }, lobby };
}

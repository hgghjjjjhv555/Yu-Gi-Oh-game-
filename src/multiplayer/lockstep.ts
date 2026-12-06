import { OcgLocation as L, OcgMessageType as M, OcgResponseType as R, SelectIdleCMDAction as I, SelectBattleCMDAction as B, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import { fingerprint } from './protocol';
import { validUniqueBitSelection } from './bitSelection';
import { t } from '../i18n';
/** Error name for an online duel that ended normally (disconnect, timeout, surrender): not a bug to report. */
export const DUEL_ENDED = 'DuelEnded';

export type DecisionPacket = { seq: number; prompt: string; response: OcgResponse | null };
export interface DuelNetwork {
  seed: [string, string, string, string];
  exchange(message: OcgMessage, local: boolean, answer: () => Promise<OcgResponse | undefined>): Promise<OcgResponse | undefined>;
}
/** Thinking time each player gets for the whole duel. */
export const CLOCK_MS = 10 * 60 * 1000;
/** Chess clock: a side's time runs only while the duel waits on that side's decision. Index 0 is this client. */
export class DuelClock {
  private left: [number, number];
  private running: 0 | 1 | null = null;
  private since = 0;
  constructor(ms = CLOCK_MS, private now = () => performance.now()) { this.left = [ms, ms]; }
  get active() { return this.running; }
  start(who: 0 | 1) { this.stop(); this.running = who; this.since = this.now(); }
  stop() {
    if (this.running !== null) this.left[this.running] = this.remaining(this.running);
    this.running = null;
  }
  remaining(who: 0 | 1) { return Math.max(0, this.left[who] - (this.running === who ? this.now() - this.since : 0)); }
}
/** Rejects a correctly sequenced packet whose response type/shape cannot answer the exact OCGCore prompt. */
export function validResponseFor(message: OcgMessage, response: OcgResponse | null): boolean {
  if (response === null) return true; // surrender/cancel the duel, propagated identically to both cores
  const r = response as unknown as Record<string, unknown>;
  const int = (value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && (value as number) >= min && (value as number) <= max;
  const indices = (value: unknown, length: number, min: number, max: number) => Array.isArray(value)
    && value.length >= min && value.length <= max && value.every(v => int(v, 0, length - 1)) && new Set(value).size === value.length;
  const expected: Partial<Record<number, number>> = {
    [M.SELECT_IDLECMD]: R.SELECT_IDLECMD, [M.SELECT_BATTLECMD]: R.SELECT_BATTLECMD,
    [M.SELECT_CHAIN]: R.SELECT_CHAIN, [M.SELECT_CARD]: R.SELECT_CARD, [M.SELECT_UNSELECT_CARD]: R.SELECT_UNSELECT_CARD,
    [M.SELECT_POSITION]: R.SELECT_POSITION, [M.SELECT_TRIBUTE]: R.SELECT_TRIBUTE,
    [M.SELECT_EFFECTYN]: R.SELECT_EFFECTYN, [M.SELECT_YESNO]: R.SELECT_YESNO, [M.SELECT_OPTION]: R.SELECT_OPTION,
    [M.SELECT_PLACE]: R.SELECT_PLACE, [M.SELECT_DISFIELD]: R.SELECT_DISFIELD, [M.SELECT_SUM]: R.SELECT_SUM,
    [M.SELECT_COUNTER]: R.SELECT_COUNTER, [M.SORT_CARD]: R.SELECT_PLACE, [M.SORT_CHAIN]: R.SELECT_PLACE,
    [M.ANNOUNCE_NUMBER]: R.ANNOUNCE_NUMBER, [M.ANNOUNCE_ATTRIB]: R.ANNOUNCE_ATTRIB,
    [M.ANNOUNCE_RACE]: R.ANNOUNCE_RACE, [M.ANNOUNCE_CARD]: R.ANNOUNCE_CARD,
    [M.ROCK_PAPER_SCISSORS]: R.ROCK_PAPER_SCISSORS,
  };
  if (r.type !== expected[message.type]) return false;
  switch (message.type) {
    case M.SELECT_IDLECMD: {
      let cards: readonly unknown[] | undefined;
      switch (r.action) {
        case I.SELECT_SUMMON: cards = message.summons; break;
        case I.SELECT_SPECIAL_SUMMON: cards = message.special_summons; break;
        case I.SELECT_POS_CHANGE: cards = message.pos_changes; break;
        case I.SELECT_MONSTER_SET: cards = message.monster_sets; break;
        case I.SELECT_SPELL_SET: cards = message.spell_sets; break;
        case I.SELECT_ACTIVATE: cards = message.activates; break;
        case I.TO_BP: return message.to_bp && r.index === null;
        case I.TO_EP: return message.to_ep && r.index === null;
        case I.SHUFFLE: return message.shuffle && r.index === null;
        default: return false;
      }
      return !!cards && int(r.index, 0, cards.length - 1);
    }
    case M.SELECT_BATTLECMD:
      if (r.action === B.SELECT_BATTLE) return int(r.index, 0, message.attacks.length - 1);
      if (r.action === B.SELECT_CHAIN) return int(r.index, 0, message.chains.length - 1);
      if (r.action === B.TO_M2) return message.to_m2 && r.index === null;
      if (r.action === B.TO_EP) return message.to_ep && r.index === null;
      return false;
    case M.SELECT_CHAIN:
      return r.index === null ? !message.forced : int(r.index, 0, message.selects.length - 1);
    case M.SELECT_OPTION:
      return int(r.index, 0, message.options.length - 1);
    case M.SELECT_CARD:
    case M.SELECT_TRIBUTE:
    case M.SELECT_SUM: {
      if (r.indicies === null) return message.type !== M.SELECT_SUM && message.can_cancel === true;
      const max = message.type === M.SELECT_SUM && message.max === 0 ? message.selects.length : message.max;
      if (!indices(r.indicies, message.selects.length, message.type === M.SELECT_TRIBUTE ? 0 : message.min, max)) return false;
      const picked = r.indicies as number[];
      if (message.type === M.SELECT_TRIBUTE)
        return picked.reduce((sum, index) => sum + message.selects[index].release_param, 0) >= message.min;
      if (message.type === M.SELECT_SUM) {
        if (picked.length < message.min) return false;
        const amounts = (value: number) => [value & 65535, value >>> 16].filter(Boolean);
        const cards = [...message.selects_must, ...picked.map(index => message.selects[index])];
        if (!cards.length) return message.amount === 0;
        if (message.select_max) {
          const minimums = cards.map(card => Math.min(...amounts(card.amount)));
          const maxTotal = cards.reduce((total, card) => total + Math.max(...amounts(card.amount)), 0);
          return maxTotal >= message.amount && minimums.reduce((sum, value) => sum + value, 0) - Math.min(...minimums) < message.amount;
        }
        let totals = new Set([0]);
        for (const card of cards) totals = new Set([...totals].flatMap(total => amounts(card.amount).map(value => total + value)));
        return totals.has(message.amount);
      }
      return picked.length >= message.min;
    }
    case M.SELECT_UNSELECT_CARD:
      return r.index === null ? message.can_finish || message.can_cancel
        : int(r.index, 0, message.select_cards.length + message.unselect_cards.length - 1);
    case M.SELECT_POSITION:
      return [1, 2, 4, 8].some(position => r.position === position && (message.positions & position) === position);
    case M.SELECT_YESNO:
    case M.SELECT_EFFECTYN:
      return typeof r.yes === 'boolean';
    case M.SELECT_PLACE:
    case M.SELECT_DISFIELD: {
      if (!Array.isArray(r.places) || r.places.length !== message.count) return false;
      const seen = new Set<string>();
      for (const raw of r.places) {
        if (!raw || typeof raw !== 'object') return false;
        const place = raw as Record<string, unknown>;
        if (!int(place.player, 0, 1) || !int(place.sequence, 0, place.location === L.MZONE ? 6 : 7)
          || (place.location !== L.MZONE && place.location !== L.SZONE)) return false;
        const side = place.player === message.player ? 0 : 1;
        const offset = place.location === L.MZONE ? 0 : 8;
        const bit = side * 16 + offset + (place.sequence as number);
        if (((message.field_mask >>> bit) & 1) !== 0) return false;
        const key = `${place.player}:${place.location}:${place.sequence}`;
        if (seen.has(key)) return false;
        seen.add(key);
      }
      return true;
    }
    case M.SELECT_COUNTER:
      return Array.isArray(r.counters) && r.counters.length === message.cards.length
        && r.counters.every((count, i) => int(count, 0, message.cards[i].count))
        && r.counters.reduce((sum: number, count) => sum + Number(count), 0) === message.count;
    case M.SORT_CARD:
    case M.SORT_CHAIN: {
      // ocgcore-wasm 0.1.6 packs sort order through SELECT_PLACE's byte writer (see choices.ts sortResponse).
      if (!Array.isArray(r.places) || r.places.length !== Math.ceil(message.cards.length / 3)) return false;
      const bytes: number[] = [];
      for (const place of r.places) {
        if (!place || typeof place !== 'object') return false;
        const tuple = place as Record<string, unknown>;
        for (const key of ['player', 'location', 'sequence']) {
          if (!int(tuple[key], 0, 255)) return false;
          bytes.push(tuple[key] as number);
        }
      }
      const order = bytes.slice(0, message.cards.length);
      return order.length === message.cards.length && new Set(order).size === message.cards.length
        && order.every(index => int(index, 0, message.cards.length - 1))
        && bytes.slice(message.cards.length).every(value => value === 0);
    }
    case M.ANNOUNCE_NUMBER:
      return int(r.value, 0, message.options.length - 1);
    case M.ANNOUNCE_ATTRIB:
      return validUniqueBitSelection(r.attributes, message.count, message.available, 64);
    case M.ANNOUNCE_RACE:
      return validUniqueBitSelection(r.races, message.count, message.available, 0x80000000n, true, false); // OcgRace values are BigInt only in the pinned wrapper.
    case M.ANNOUNCE_CARD:
      return int(r.card, 0, 0xffffffff);
    case M.ROCK_PAPER_SCISSORS:
      return int(r.value, 1, 3);
    default:
      return false;
  }
}

/** Ordered, bounded decisions, scoped to one opponent and one private room by the transport. */
export class Lockstep implements DuelNetwork {
  private seq = 0;
  private queued = new Map<number, DecisionPacket>();
  private accepted = new Map<number, string>();
  private waiter?: { seq: number; resolve: (packet: DecisionPacket) => void; reject: (error: Error) => void };
  /** The current sequence is owned locally while the user/CPU is still answering it. */
  private localDecision?: number;
  private failure?: Error;
  private paused = false;
  private remoteTimer?: ReturnType<typeof setTimeout>;
  private remoteDeadline = 0;
  private remoteRemaining = 0;
  readonly clock: DuelClock;
  /** Every decision once applied, both players', in order: the host forwards them to spectators (spectate.ts). */
  onDecision?: (packet: DecisionPacket) => void;
  /** `timeout` caps how long to wait for one remote decision; by default the opponent's clock plus a grace period decides. */
  constructor(public seed: DuelNetwork['seed'], private send: (packet: DecisionPacket) => Promise<void>, private timeout = Infinity, clockMs = CLOCK_MS) {
    this.clock = new DuelClock(clockMs);
  }
  /** Suspend only this tab's transport watchdog; the shared duel clock keeps using monotonic elapsed time. */
  pause() {
    if (this.paused || this.failure) return;
    this.paused = true;
    if (this.remoteTimer) {
      this.remoteRemaining = Math.max(0, this.remoteDeadline - performance.now());
      clearTimeout(this.remoteTimer);
      this.remoteTimer = undefined;
    }
  }
  resume() {
    if (!this.paused || this.failure) return;
    this.paused = false;
    this.scheduleRemoteTimeout();
  }
  private startClock(who: 0 | 1) { this.clock.start(who); }
  private scheduleRemoteTimeout() {
    if (this.paused || this.failure || !this.waiter || this.remoteTimer) return;
    const wait = Math.max(0, this.remoteRemaining);
    this.remoteDeadline = performance.now() + wait;
    this.remoteTimer = setTimeout(() => {
      this.remoteTimer = undefined;
      if (this.paused || this.failure) return;
      this.abort(t('Opponent did not respond. Return to the lobby and reconnect.'));
    }, wait);
  }
  receive(packet: DecisionPacket) {
    if (this.failure) return;
    if (!packet || !Number.isSafeInteger(packet.seq) || packet.seq < 0 || typeof packet.prompt !== 'string'
      || !/^[0-9a-f]{16}$/.test(packet.prompt) || (packet.response !== null
        && (typeof packet.response !== 'object' || !Number.isInteger(packet.response?.type)))) {
      this.abort(t('Invalid duel message.'), true); return;
    }
    if (packet.seq < this.seq) return; // retransmitted decision already applied
    if (this.localDecision === packet.seq) {
      // A peer must never submit a response for a prompt currently owned by this client. Without this
      // guard it is queued during a slow UI answer and remains stale after the local sequence advances.
      this.abort(t('Opponent sent a decision out of turn.'), true);
      return;
    }
    const signature = fingerprint(packet);
    const prior = this.accepted.get(packet.seq);
    if (prior) {
      if (prior !== signature) this.abort(t('Conflicting duel decisions were received.'), true);
      return;
    }
    if (packet.seq > this.seq + 64 || (this.queued.size >= 64 && this.waiter?.seq !== packet.seq)) {
      this.abort(t('Duel synchronization failed.'), true); return;
    }
    this.accepted.set(packet.seq, signature);
    if (this.waiter?.seq === packet.seq) { this.waiter.resolve(packet); this.waiter = undefined; }
    else this.queued.set(packet.seq, packet);
    while (this.accepted.size > 128) this.accepted.delete(this.accepted.keys().next().value!);
  }
  /** Stop the duel. `bug` marks a failure worth reporting; a disconnect, timeout or surrender is a normal end. */
  abort(reason: string, bug = false) {
    if (!this.failure) {
      this.failure = new Error(reason);
      if (!bug) this.failure.name = DUEL_ENDED;
    }
    this.waiter?.reject(this.failure);
    this.waiter = undefined;
    if (this.remoteTimer) clearTimeout(this.remoteTimer);
    this.remoteTimer = undefined; this.remoteRemaining = 0;
    this.queued.clear();
    this.accepted.clear();
    this.clock.stop();
  }
  async exchange(message: OcgMessage, local: boolean, answer: () => Promise<OcgResponse | undefined>) {
    if (this.failure) throw this.failure;
    const seq = this.seq, prompt = fingerprint(message);
    if (local) {
      if (this.queued.has(seq)) {
        this.abort(t('Opponent sent a decision out of turn.'), true);
        throw this.failure;
      }
      this.localDecision = seq;
      try {
        this.startClock(0);
        const response = await answer().finally(() => this.clock.stop());
        if (this.failure) throw this.failure;
        if (!validResponseFor(message, response ?? null)) {
          this.abort(t('The local choice is invalid for this duel prompt.'), true);
          throw this.failure;
        }
        const packet = { seq, prompt, response: response ?? null };
        await this.send(packet);
        this.seq++;
        this.onDecision?.(packet);
        return response;
      } finally {
        if (this.localDecision === seq) this.localDecision = undefined;
      }
    }
    const packet = this.queued.get(seq) ?? await new Promise<DecisionPacket>((resolve, reject) => {
      this.waiter = { seq, resolve, reject };
      this.startClock(1);
      // The opponent's own client forfeits when their clock runs out; this grace only catches a dead connection.
      this.remoteRemaining = Math.min(this.timeout, this.clock.remaining(1) + 30000);
      this.scheduleRemoteTimeout();
    }).finally(() => {
      if (this.remoteTimer) clearTimeout(this.remoteTimer);
      this.remoteTimer = undefined; this.remoteRemaining = 0;
      this.clock.stop();
    });
    if (this.failure) throw this.failure;
    if (packet.prompt !== prompt) { this.abort(t('The duel went out of sync. Both players must use the same game version.'), true); throw this.failure; }
    if (!validResponseFor(message, packet.response)) { this.abort(t('The opponent sent an invalid choice for this duel prompt.'), true); throw this.failure; }
    this.queued.delete(seq);
    this.seq++;
    this.onDecision?.(packet);
    return packet.response ?? undefined;
  }
}

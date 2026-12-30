// CPU duels on OCGCore through the real board adapter (src/ocgcore/duel.ts), with side 0 played by a "human" that
// picks random legal answers through the same prompts the duel screen gets. Any exception, such as the core
// rejecting a response, fails the run.
// Usage: npm run fuzz:ocgcore -- [duels=100] [seed=1] [opponent name filter]. FUZZ_ONLY=<index> replays one duel and
// prints every prompt, answer and card message.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import createCore, { OcgLocation, OcgMessageType, OcgPosition, OcgResponseType } from 'ocgcore-wasm';
import { OPPONENTS } from '../src/data/decks';
import { encode, fingerprint } from '../src/ocgcore/serialization';
import { seededRandom } from '../src/ocgcore/random';
import type { Bundle } from '../src/ocgcore/data';
import { OcgDuel, SURRENDER } from '../src/ocgcore/duel';
import type { Card, Prompt } from '../src/engine/duel';
import { mulberry } from './helpers';

const N = Number(process.argv[2] ?? 100);
const SEED = Number(process.argv[3] ?? 1);
const FILTER = process.argv[4]?.trim().toLowerCase() || undefined;
const ONLY = process.env.FUZZ_ONLY === undefined ? undefined : Number(process.env.FUZZ_ONLY);
if (!Number.isSafeInteger(N) || N <= 0) throw new Error('Fuzz duel count must be a positive safe integer.');
if (!Number.isSafeInteger(SEED) || SEED < 0 || !Number.isSafeInteger(SEED * 100000 + N - 1)) {
  throw new Error('Fuzz seed must be a non-negative safe integer whose derived duel seeds remain safe integers.');
}
if (ONLY !== undefined && (!Number.isSafeInteger(ONLY) || ONLY < 0 || ONLY >= N)) {
  throw new Error(`FUZZ_ONLY must be an integer from 0 through ${N - 1}.`);
}
const rivals = OPPONENTS.filter(o => !FILTER || o.name.toLowerCase().includes(FILTER));
if (!rivals.length) throw new Error(`No opponent matches the requested filter: ${FILTER}.`);
const bundle: Bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const core = await createCore({ sync: true });

/** A human clicking at random among the answers the duel screen offers. */
function randomHuman(rng: () => number) {
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(rng() * xs.length)];
  let prompts = 0;
  return async (p: Prompt): Promise<unknown> => {
    if (++prompts > 4000) return SURRENDER;
    switch (p.t) {
      case 'main': {
        const phases = p.actions.filter(a => a.a === 'phase');
        return rng() < 0.35 && phases.length ? pick(phases) : pick(p.actions);
      }
      case 'chain': return rng() < 0.5 || !p.actions.length ? null : pick(p.actions);
      case 'select': {
        if (p.max === 0) return [];
        if (p.cancel && rng() < 0.1) return null;
        const most = Math.min(p.max, p.cards.length);
        for (let tries = 0; tries < 50; tries++) {
          const size = p.min + Math.floor(rng() * (most - p.min + 1));
          const pool = [...p.cards];
          const chosen: Card[] = [];
          while (chosen.length < size && pool.length) chosen.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
          if (!p.validate || p.validate(chosen)) return chosen;
        }
        // every subset, smallest first (selections are short)
        if (p.cards.length <= 14) {
          const subsets = Array.from({ length: 1 << p.cards.length }, (_, mask) => p.cards.filter((_, i) => mask & (1 << i)))
            .filter(c => c.length >= p.min && c.length <= most).sort((a, b) => a.length - b.length);
          const found = subsets.find(c => !p.validate || p.validate(c));
          if (found) return found;
        }
        return p.cancel ? null : p.cards.slice(0, p.min);
      }
      case 'yesno': return rng() < 0.5;
      case 'option': return p.options.at(-1) === 'Confirm' ? p.options.length - 1 : Math.floor(rng() * p.options.length);
      case 'position': return rng() < 0.5 ? 'atk' : 'def';
      case 'zones': {
        const indices = p.zones.map((_, i) => i);
        const chosen: number[] = [];
        while (chosen.length < p.count) chosen.push(indices.splice(Math.floor(rng() * indices.length), 1)[0]);
        return chosen;
      }
      case 'announce': return pick(p.cards).code;
      case 'replay': return rng() < 0.2 ? false : pick(p.targets);
    }
  };
}

const failures: string[] = [];
let turns = 0;
const endings: Record<string, number> = {};
const promptTypes: Record<string, number> = {};
const responseTypes: Record<string, number> = {};
const rejectedByPrompt: Record<string, number> = {};
const rejectedByActor: Record<string, number> = {};
const fieldMismatchesByField: Record<string, number> = {};
const promptTypesByActor: Record<string, number> = {};
const responseTypesByActor: Record<string, number> = {};
const updateMessageTypes: Record<string, number> = {};
const chainEventCounts: Record<string, number> = {};
const chainSizeHistogram: Record<string, number> = {};
const chainEventTrace: { duel: number; type: string; chain_size: number | null }[] = [];
const chainTraceCounts: Record<string, number> = {};
const observedCardCounts: Record<string, number> = {};
const decisionPacketSizes: number[] = [];
const decisionPacketSizesByPrompt: Record<string, { count: number; total_bytes: number; max_bytes: number }> = {};
let decisionPacketCount = 0;
let decisionPacketBytesTotal = 0;
let maxDecisionPacketBytes = 0;
let maxDuelDecisionPacketBytes = 0;
const duelMetrics: {
  index: number; seed: number; human: string; rival: string; prompts: number; responses: number;
  rejected: number; decisionMs: number; humanInteractions: number; fuzzGuardSurrenders: number; lastHumanPromptType: string;
  chainEvents: number; chainLinks: number; chainSessionsStarted: number; chainSessionsEnded: number;
  turns: number; winner: number | null; reason: string; completed: boolean; messageTail: string[];
  battleCommandRepeatMax: number; battleCommandTrace: { turn: number; fingerprint: string; attacks: number; attackers: { code: number; controller: number; location: number; sequence: number; can_direct: boolean }[]; to_m2: boolean; to_ep: boolean; response: string }[];
  decisionPackets: number; decisionPacketBytes: number; maxDecisionPacketBytes: number;
}[] = [];
let promptCount = 0;
let responseCount = 0;
let rejectedCount = 0;
let chainEvents = 0;
let chainLinkActivations = 0;
let chainSessionsStarted = 0;
let chainSessionsEnded = 0;
let fieldSnapshots = 0;
let chainSnapshotChecks = 0;
let coreChainLinksChecked = 0;
let projectedChainLinksChecked = 0;
let projectedChainHistoryLinksChecked = 0;
let chainSnapshotMismatches = 0;
let chainSnapshotRawCountDifferences = 0;
const chainSnapshotMismatchSamples: Record<string, unknown>[] = [];
const chainSnapshotRawDifferenceSamples: Record<string, unknown>[] = [];
const chainMessagesSinceSync: Record<string, unknown>[] = [];
let uidMoveIdentityChecks = 0;
let uidMoveIdentityMismatches = 0;
let projectedCardsChecked = 0;
let fieldStateMismatches = 0;
let negativeCoreLpSnapshots = 0;
const fieldMismatchSamples: { index: number; seed: number; field: string; expected: unknown; actual: unknown }[] = [];
const seenMismatchSamples = new Set<string>();
let decisionMs = 0;
const increment = (record: Record<string, number>, key: string) => {
  record[key] = (record[key] ?? 0) + 1;
};
const recordCardCode = (code: unknown) => {
  if (typeof code !== 'number' || !Number.isSafeInteger(code) || code <= 0) return;
  const key = String(code);
  observedCardCounts[key] = (observedCardCounts[key] ?? 0) + 1;
};
const collectCardCodes = (value: unknown, seen = new WeakSet<object>()) => {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    for (const item of value) collectCardCodes(item, seen);
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    if (key === 'code') recordCardCode(child);
    else collectCardCodes(child, seen);
  }
};
for (let i = 0; i < N; i++) {
  if (ONLY !== undefined && i !== ONLY) continue;
  const seed = SEED * 100000 + i;
  const rng = mulberry(seed);
  const human = OPPONENTS[Math.floor(rng() * OPPONENTS.length)];
  const rival = rivals[Math.floor(rng() * rivals.length)];
  const log: string[] = [];
  const metrics = { prompts: 0, responses: 0, rejected: 0, decisionMs: 0, chainEvents: 0, chainLinks: 0, chainSessionsStarted: 0, chainSessionsEnded: 0, winner: null as number | null, reason: 'unknown', completed: false, messageTail: [] as string[], battleCommandRepeatMax: 0, decisionPackets: 0, decisionPacketBytes: 0, maxDecisionPacketBytes: 0 };
  const duelStartedAt = performance.now();
  let lastPromptType = 'none';
  let lastPromptActor = 'none';
  let lastResponseSummary = 'none';
  let lastUpdateType = 'none';
  let lastBattleCommandFingerprint = '';
  let lastBattleCommandTurn = -1;
  let lastBattlePromptFingerprint = '';
  let lastBattlePromptTurn = -1;
  let battleCommandRepeatCount = 0;
  const battleCommandTrace: { turn: number; fingerprint: string; attacks: number; attackers: { code: number; controller: number; location: number; sequence: number; can_direct: boolean }[]; to_m2: boolean; to_ep: boolean; response: string }[] = [];
  const summarizeResponse = (response: unknown): string => {
    if (response === undefined) return 'undefined';
    if (response === null) return 'null';
    if (typeof response !== 'object') return String(response);
    const value = response as { type?: unknown };
    const type = typeof value.type === 'number' ? OcgResponseType[value.type] ?? String(value.type) : 'unknown';
    const detail = JSON.stringify(response, (_key, item) => typeof item === 'bigint' ? item.toString() : item) ?? '';
    return `${type}:${detail}`.slice(0, 180);
  };
  let decisionSequence = 0;
  const recordDecisionPacket = (message: { player: number; type: number; [key: string]: unknown }, response: unknown) => {
    const packet = { seq: decisionSequence++, prompt: fingerprint(message), response: response ?? null };
    const bytes = new TextEncoder().encode(encode(packet)).byteLength;
    const promptType = OcgMessageType[message.type] ?? String(message.type);
    const promptStats = decisionPacketSizesByPrompt[promptType] ??= { count: 0, total_bytes: 0, max_bytes: 0 };
    decisionPacketCount++;
    decisionPacketBytesTotal += bytes;
    maxDecisionPacketBytes = Math.max(maxDecisionPacketBytes, bytes);
    decisionPacketSizes.push(bytes);
    promptStats.count++;
    promptStats.total_bytes += bytes;
    promptStats.max_bytes = Math.max(promptStats.max_bytes, bytes);
    metrics.decisionPackets++;
    metrics.decisionPacketBytes += bytes;
    metrics.maxDecisionPacketBytes = Math.max(metrics.maxDecisionPacketBytes, bytes);
  };
  const rawAsk = randomHuman(rng);
  const askMetrics = { interactions: 0, guardSurrenders: 0, lastPromptType: '' };
  const ask = async (prompt: Prompt) => {
    askMetrics.interactions++;
    askMetrics.lastPromptType = prompt.t;
    const answer = await rawAsk(prompt);
    if (answer === SURRENDER) askMetrics.guardSurrenders++;
    return answer;
  };
  const duel = new OcgDuel([human.deck, rival.deck], ['You', rival.name], p => ask(p), event => {
    if (event.t === 'log') log.push(event.text);
    if (event.t === 'end') {
      endings[event.reason] = (endings[event.reason] ?? 0) + 1;
      metrics.winner = event.winner;
      metrics.reason = event.reason;
    }
  }, 8000, 0, 0);
  // After each production sync(), compare the UI projection against a fresh authoritative OCGCore query.
  // Any unexplained field mismatch is a CI failure; signed negative LP is normalized to the UI's zero display value.
  const projection = duel as unknown as {
    sync: () => void;
    session?: {
      field: () => { players: Array<{ deck_size: number; lp?: number }>; chain?: unknown[] };
      cards: (controller: 0 | 1, location: number) => Array<Record<string, any> | undefined>;
    };
    players: Array<any>;
    chain: Map<number, Card>;
    solving?: Card;
    cardCodes: WeakMap<Card, number>;
    side: (player: number) => 0 | 1;
    knows: (side: 0 | 1) => boolean;
    cardCodes: WeakMap<Card, number>;
    lookup: (location: { controller: number; location: number; sequence: number }) => Card | undefined;
  };
  const pendingMoveUids = new Map<number, { controller: number; location: number; sequence: number }>();
  // Adapter retains solved links for chain-history UI until CHAIN_END; Core field.chain lists unresolved links.
  const resolvedChainLinks = new Set<number>();
  const originalSync = projection.sync.bind(duel);
  const recordMismatch = (field: string, expected: unknown, actual: unknown) => {
    fieldStateMismatches++;
    increment(fieldMismatchesByField, field);
    const sampleKey = `${i}:${field}`;
    if (fieldMismatchSamples.length < 100 && !seenMismatchSamples.has(sampleKey)) {
      seenMismatchSamples.add(sampleKey);
      fieldMismatchSamples.push({ index: i, seed, field, expected, actual });
    }
  };
  const stable = (value: unknown) => JSON.stringify(value, (_key, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
      : item);
  projection.sync = () => {
    originalSync();
    const session = projection.session;
    if (!session) return;
    fieldSnapshots++;
    const fieldState = session.field();
    const authoritative = fieldState.players;
    const coreChain = Array.isArray(fieldState.chain) ? fieldState.chain : undefined;
    const projectedHistoryCount = projection.chain.size;
    const resolvedProjectedCount = [...resolvedChainLinks].filter(link => projection.chain.has(link)).length;
    const projectedActiveCount = projectedHistoryCount - resolvedProjectedCount;
    projectedChainHistoryLinksChecked += projectedHistoryCount;
    if (!coreChain) {
      chainSnapshotMismatches++;
      recordMismatch('chain.snapshot_missing', 'OcgChain[]', fieldState.chain);
    } else {
      chainSnapshotChecks++;
      coreChainLinksChecked += coreChain.length;
      projectedChainLinksChecked += projectedActiveCount;
      if (coreChain.length !== projectedHistoryCount) {
        chainSnapshotRawCountDifferences++;
        if (chainSnapshotRawDifferenceSamples.length < 100) {
          const coreLinks = coreChain.map((link: any) => ({
            description: typeof link?.description === 'bigint' ? String(link.description) : link?.description,
            triggering_controller: link?.triggering_controller,
            triggering_location: link?.triggering_location,
            triggering_sequence: link?.triggering_sequence,
          }));
          const projectedLinks = [...projection.chain.entries()].map(([link, card]) => ({
            link,
            uid: card.uid,
            code: projection.cardCodes.get(card),
            zone: card.zone,
            controller: card.ctrl,
            sequence: card.slot,
            solved: resolvedChainLinks.has(link),
          }));
          chainSnapshotRawDifferenceSamples.push({
            duel: i,
            seed,
            core_links_count: coreChain.length,
            projected_history_links_count: projectedHistoryCount,
            projected_active_links_count: projectedActiveCount,
            resolved_link_ids: [...resolvedChainLinks].sort((a, b) => a - b),
            core_links: coreLinks,
            projected_links: projectedLinks,
            solving: projection.solving ? {
              uid: projection.solving.uid,
              code: projection.cardCodes.get(projection.solving),
              zone: projection.solving.zone,
              controller: projection.solving.ctrl,
              sequence: projection.solving.slot,
            } : null,
            messages_since_previous_sync: [...chainMessagesSinceSync],
          });
        }
      }
      if (coreChain.length !== projectedActiveCount) {
        chainSnapshotMismatches++;
        recordMismatch('chain.unresolved_link_count', coreChain.length, projectedActiveCount);
        if (chainSnapshotMismatchSamples.length < 100) {
          chainSnapshotMismatchSamples.push({
            duel: i,
            seed,
            core_links_count: coreChain.length,
            projected_active_links_count: projectedActiveCount,
            projected_history_links_count: projectedHistoryCount,
            resolved_link_ids: [...resolvedChainLinks].sort((a, b) => a - b),
            messages_since_previous_sync: [...chainMessagesSinceSync],
          });
        }
      }
    }
    for (const [uid, destination] of pendingMoveUids) {
      const projected = projection.lookup(destination);
      uidMoveIdentityChecks++;
      if (projected?.uid !== uid) {
        uidMoveIdentityMismatches++;
        recordMismatch('uid_retention.' + uid, uid, projected?.uid);
      }
    }
    pendingMoveUids.clear();
    chainMessagesSinceSync.length = 0;
    for (const coreSide of [0, 1] as const) {
      const side = projection.side(coreSide);
      const player = projection.players[side];
      const state = authoritative[coreSide];
      if (player.deck.length !== state.deck_size) recordMismatch(`side${coreSide}.deck_count`, state.deck_size, player.deck.length);
      if (typeof state.lp === 'number') {
        // OCGCore's field query serializes a signed LP value as uint32. The UI intentionally clamps
        // lethal negative LP to zero, matching the adapter's DAMAGE/RECOVER/PAY_LPCOST projection.
        const signedCoreLp = state.lp | 0;
        if (signedCoreLp < 0) negativeCoreLpSnapshots++;
        const displayLp = Math.max(0, signedCoreLp);
        if (player.lp !== displayLp) recordMismatch(`side${coreSide}.lp`, displayLp, player.lp);
      }

      const zones = [
        { location: OcgLocation.HAND, name: 'hand', pile: player.hand, fixed: 0 },
        { location: OcgLocation.MZONE, name: 'mzone', pile: player.m, fixed: 5 },
        { location: OcgLocation.SZONE, name: 'szone', pile: player.s, fixed: 6 },
        { location: OcgLocation.GRAVE, name: 'gy', pile: player.gy, fixed: 0 },
        { location: OcgLocation.REMOVED, name: 'banished', pile: player.banished, fixed: 0 },
        { location: OcgLocation.EXTRA, name: 'extra', pile: player.extra, fixed: 0 },
      ] as const;
      for (const zone of zones) {
        const rows = session.cards(coreSide, zone.location);
        const count = zone.fixed || Math.max(rows.length, zone.pile.length);
        for (let sequence = 0; sequence < count; sequence++) {
          const row = rows[sequence];
          if (row) recordCardCode(row.code);
          const card = zone.name === 'szone' && sequence === 5
            ? player.f
            : zone.pile[sequence] ?? null;
          const projectedZone = zone.name === 'szone' && sequence === 5 ? 'fzone' : zone.name;
          const field = `side${coreSide}.${projectedZone}[${sequence}]`;
          if (!!row !== !!card) {
            recordMismatch(`${field}.presence`, !!row, !!card);
            continue;
          }
          if (!row || !card) continue;
          projectedCardsChecked++;
          if (card.zone !== projectedZone) recordMismatch(`${field}.zone`, projectedZone, card.zone);
          if (card.ctrl !== side) recordMismatch(`${field}.controller`, side, card.ctrl);
          if (card.slot !== sequence) recordMismatch(`${field}.sequence`, sequence, card.slot);
          const position = row.position ?? OcgPosition.FACEDOWN_DEFENSE;
          const faceUp = !!(position & 5) || row.isPublic === true;
          if (card.faceUp !== faceUp) recordMismatch(`${field}.face_up`, faceUp, card.faceUp);
          const positionName = position & 12 ? 'def' : 'atk';
          if (card.pos !== positionName) recordMismatch(`${field}.position`, positionName, card.pos);
          if (Number.isInteger(row.owner)) {
            const owner = projection.side(row.owner);
            if (card.owner !== owner) recordMismatch(`${field}.owner`, owner, card.owner);
          }
          const visible = zone.name === 'gy' || !!(position & 5) || row.isPublic === true
            || projection.knows(side) && zone.name !== 'banished';
          const code = visible ? Number(row.code ?? 0) : 0;
          const projectedCode = projection.cardCodes.get(card) ?? 0;
          if (projectedCode !== code) recordMismatch(`${field}.card_code`, code, projectedCode);
          const attack = row.attack === undefined ? undefined : row.attack | 0;
          const defense = row.defense === undefined ? undefined : row.defense | 0;
          if (card.data.atk !== attack) recordMismatch(`${field}.attack`, attack, card.data.atk);
          if (card.data.def !== defense) recordMismatch(`${field}.defense`, defense, card.data.def);
          const counters = Object.fromEntries(Object.entries(row.counters ?? {})
            .filter(([, amount]) => Number.isSafeInteger(amount) && amount > 0));
          const projectedCounters = card.data.ctr ?? {};
          if (stable(counters) !== stable(projectedCounters)) recordMismatch(`${field}.counters`, counters, projectedCounters);
          const equipTarget = row.equipCard
            ? projection.lookup({ controller: row.equipCard.controller, location: row.equipCard.location, sequence: row.equipCard.sequence })
            : undefined;
          const expectedEquip = equipTarget && equipTarget !== card ? equipTarget.uid : undefined;
          if (card.equipTo !== expectedEquip) recordMismatch(`${field}.equip_target`, expectedEquip, card.equipTo);
          const expectedTargets = [...new Set((row.targetCards ?? [])
            .map((target: any) => projection.lookup({ controller: target.controller, location: target.location, sequence: target.sequence })?.uid)
            .filter((uid: number | undefined) => uid !== undefined && uid !== card.uid))].sort((a, b) => a - b);
          const actualTargets = [...(card.targetedCards ?? [])].sort((a, b) => a - b);
          if (stable(expectedTargets) !== stable(actualTargets)) recordMismatch(`${field}.targets`, expectedTargets, actualTargets);
        }
        if (!zone.fixed && zone.pile.length !== rows.length) {
          recordMismatch(`side${coreSide}.${zone.name}.count`, rows.length, zone.pile.length);
        }
      }
    }
  };

  // Instrument the same OcgDuel answer path used by the live adapter. Count every submitted response,
  // including retries; onRejected below records which submissions the real core rejected.
  const fuzzInternals = duel as unknown as {
    answer: (message: { player: number; type: number; [key: string]: unknown }) => Promise<{ type?: number } | undefined>;
    fallback: (message: { player: number; type: number; [key: string]: unknown }) => { type?: number };
    update: (message: { type: number; [key: string]: unknown }) => Promise<void>;
    side: (player: number) => 0 | 1;
  };
  const update = fuzzInternals.update.bind(duel);
  fuzzInternals.update = async message => {
    collectCardCodes(message);
    const messageName = OcgMessageType[message.type] ?? String(message.type);
    if (messageName === 'MOVE' && message.from && message.to
      && [OcgLocation.MZONE, OcgLocation.SZONE, OcgLocation.GRAVE, OcgLocation.REMOVED].includes(message.to.location)) {
      const moved = projection.lookup(message.from);
      if (moved) pendingMoveUids.set(moved.uid, {
        controller: message.to.controller, location: message.to.location, sequence: message.to.sequence,
      });
    } else if (messageName === 'REMOVE_CARDS') {
      for (const location of message.cards ?? []) {
        const removed = projection.lookup(location);
        if (removed) pendingMoveUids.delete(removed.uid);
      }
    } else if (['SWAP', 'SHUFFLE_SET_CARD', 'SHUFFLE_HAND', 'SHUFFLE_EXTRA'].includes(messageName)) {
      // A reorder with opaque identities cannot provide a reliable one-to-one UID claim.
      pendingMoveUids.clear();
    }
    const type = OcgMessageType[message.type] ?? String(message.type);
    lastUpdateType = type;
    if (['ATTACK', 'MOVE', 'POS_CHANGE', 'NEW_PHASE', 'NEW_TURN', 'WIN', 'SUMMONED', 'SPECIAL_SUMMONED',
      'CHAINING', 'CHAIN_SOLVING', 'CHAIN_SOLVED', 'CHAIN_END', 'CHAIN_NEGATED', 'CHAIN_DISABLED'].includes(type)) {
      lastBattlePromptFingerprint = '';
      lastBattlePromptTurn = -1;
      battleCommandRepeatCount = 0;
    }
    if (['CHAINING', 'CHAINED', 'CHAIN_SOLVING', 'CHAIN_SOLVED', 'CHAIN_END', 'CHAIN_NEGATED', 'CHAIN_DISABLED', 'WIN'].includes(type)) {
      chainMessagesSinceSync.push({
        type,
        chain_size: typeof message.chain_size === 'number' ? message.chain_size : null,
        code: typeof message.code === 'number' ? message.code : null,
        controller: typeof message.controller === 'number' ? message.controller : null,
      });
      if (chainMessagesSinceSync.length > 40) chainMessagesSinceSync.shift();
    }
    metrics.messageTail.push(type);
    if (metrics.messageTail.length > 30) metrics.messageTail.shift();
    increment(updateMessageTypes, type);
    if (['CHAINING', 'CHAINED', 'CHAIN_SOLVING', 'CHAIN_SOLVED', 'CHAIN_END', 'CHAIN_NEGATED', 'CHAIN_DISABLED'].includes(type)) {
      const chainSize = typeof message.chain_size === 'number' ? message.chain_size : null;
      if (type === 'CHAINING' && chainSize === 1) resolvedChainLinks.clear();
      if (type === 'CHAIN_SOLVED' && chainSize !== null) resolvedChainLinks.add(chainSize);
      if (type === 'CHAIN_END') resolvedChainLinks.clear();
      chainEvents++;
      metrics.chainEvents++;
      increment(chainEventCounts, type);
      // CHAINING is emitted once per link, not once per chain session. chain_size 1 marks the first link.
      if (type === 'CHAINING') {
        chainLinkActivations++;
        metrics.chainLinks++;
        if (chainSize === 1) { chainSessionsStarted++; metrics.chainSessionsStarted++; }
      }
      if (type === 'CHAIN_END') { chainSessionsEnded++; metrics.chainSessionsEnded++; }
      if (chainSize !== null) increment(chainSizeHistogram, `${type}:${chainSize}`);
      const traceCount = chainTraceCounts[String(i)] ?? 0;
      if (traceCount < 256) {
        chainEventTrace.push({ duel: i, type, chain_size: chainSize });
        chainTraceCounts[String(i)] = traceCount + 1;
      }
    }
    return update(message);
  };
  const answer = fuzzInternals.answer.bind(duel);
  fuzzInternals.answer = async message => {
    collectCardCodes(message);
    const messageType = OcgMessageType[message.type] ?? String(message.type);
    lastPromptType = messageType;
    const actor = fuzzInternals.side(message.player) === 0 ? 'human' : 'cpu';
    lastPromptActor = actor;
    const started = performance.now();
    metrics.prompts++;
    promptCount++;
    increment(promptTypes, messageType);
    increment(promptTypesByActor, `${actor}:${messageType}`);
    try {
      if (message.type === OcgMessageType.SELECT_BATTLECMD) {
        const promptFingerprint = fingerprint(message);
        if (promptFingerprint === lastBattlePromptFingerprint && duel.turn === lastBattlePromptTurn) battleCommandRepeatCount++;
        else battleCommandRepeatCount = 1;
        lastBattlePromptFingerprint = promptFingerprint;
        lastBattlePromptTurn = duel.turn;
        lastBattleCommandFingerprint = promptFingerprint;
        lastBattleCommandTurn = duel.turn;
        metrics.battleCommandRepeatMax = Math.max(metrics.battleCommandRepeatMax, battleCommandRepeatCount);
        battleCommandTrace.push({
          turn: duel.turn, fingerprint: promptFingerprint, attacks: message.attacks.length,
          attackers: message.attacks.map(attack => ({
            code: attack.code, controller: attack.controller, location: attack.location,
            sequence: attack.sequence, can_direct: attack.can_direct,
          })),
          to_m2: message.to_m2, to_ep: message.to_ep, response: 'pending',
        });
        if (battleCommandTrace.length > 32) battleCommandTrace.shift();
        if (battleCommandRepeatCount >= 32) {
          throw new Error('Fuzz no-progress guard: 32 identical SELECT_BATTLECMD prompts in one turn without a state-changing Core update. '
            + JSON.stringify(battleCommandTrace));
        }
      } else {
        lastBattlePromptFingerprint = '';
        lastBattlePromptTurn = -1;
        battleCommandRepeatCount = 0;
      }
      const response = await answer(message);
      lastResponseSummary = summarizeResponse(response);
      if (message.type === OcgMessageType.SELECT_BATTLECMD && battleCommandTrace.length) {
        battleCommandTrace[battleCommandTrace.length - 1].response = lastResponseSummary;
      }
      recordDecisionPacket(message, response);
      if (response) {
        metrics.responses++;
        responseCount++;
        const responseType = response.type === undefined
          ? 'unknown'
          : OcgResponseType[response.type] ?? String(response.type);
        increment(responseTypes, responseType);
        increment(responseTypesByActor, `${actor}:${responseType}`);
      }
      return response;
    } finally {
      const elapsed = performance.now() - started;
      metrics.decisionMs += elapsed;
      decisionMs += elapsed;
    }
  };
  const fallback = fuzzInternals.fallback.bind(duel);
  fuzzInternals.fallback = message => {
    collectCardCodes(message);
    const messageType = OcgMessageType[message.type] ?? String(message.type);
    lastPromptType = messageType;
    const actor = fuzzInternals.side(message.player) === 0 ? 'human' : 'cpu';
    lastPromptActor = actor;
    const started = performance.now();
    metrics.prompts++;
    promptCount++;
    increment(promptTypes, messageType);
    increment(promptTypesByActor, `${actor}:${messageType}`);
    try {
      const response = fallback(message);
      lastResponseSummary = summarizeResponse(response);
      if (message.type === OcgMessageType.SELECT_BATTLECMD && battleCommandTrace.length) {
        battleCommandTrace[battleCommandTrace.length - 1].response = lastResponseSummary;
      }
      recordDecisionPacket(message, response);
      metrics.responses++;
      responseCount++;
      const responseType = response.type === undefined
        ? 'unknown'
        : OcgResponseType[response.type] ?? String(response.type);
      increment(responseTypes, responseType);
      increment(responseTypesByActor, `${actor}:${responseType}`);
      return response;
    } finally {
      const elapsed = performance.now() - started;
      metrics.decisionMs += elapsed;
      decisionMs += elapsed;
    }
  };
  if (ONLY !== undefined) {
    // debugging one duel: print every prompt the core sends and the answer given
    const answer = fuzzInternals.answer.bind(duel);
    fuzzInternals.answer = async m => {
      const r = await answer(m);
      console.log('PROMPT', JSON.stringify(m, (_k, v) => typeof v === 'bigint' ? String(v) : v), '\n  ANSWER', JSON.stringify(r));
      return r;
    };
    const update = (duel as unknown as { update: (m: { type: number; code?: number }) => Promise<void> }).update.bind(duel);
    (duel as unknown as { update: (m: { type: number; code?: number }) => Promise<void> }).update = async m => {
      if ('code' in m) console.log('MSG', JSON.stringify(m, (_k, v) => typeof v === 'bigint' ? String(v) : v));
      return update(m);
    };
  }
  duel.onRejected = info => {
    metrics.rejected++;
    rejectedCount++;
    increment(rejectedByPrompt, info.prompt);
    increment(rejectedByActor, `${info.human ? 'human' : 'cpu'}:${info.prompt}`);
    failures.push(`seed ${seed}: ${human.name} vs ${rival.name}: rejected ${info.human ? 'human' : 'CPU'} answer to ${info.prompt} ${JSON.stringify(info.response, (_k, v) => typeof v === 'bigint' ? String(v) : v)}\n    ${log.slice(-14).join('\n    ')}`);
  };
  const coreSeed = [1, 2, 3, 4].map(n => String((seed * 7919 + n) >>> 0)) as [string, string, string, string];
  const progress = () => {
    const elapsedMs = Math.round(performance.now() - duelStartedAt);
    const lastMessage = metrics.messageTail[metrics.messageTail.length - 1] ?? 'none';
    const battleFingerprint = lastBattleCommandFingerprint
      ? `${lastBattleCommandFingerprint}@turn-${lastBattleCommandTurn}` : 'none';
    console.log(`[ocg-fuzz-progress] duel=${i + 1}/${N} seed=${seed} rival=${rival.name} turn=${duel.turn} prompts=${metrics.prompts} responses=${metrics.responses} rejected=${metrics.rejected} actor=${lastPromptActor} prompt=${lastPromptType} response=${lastResponseSummary} battle_cmd=${battleFingerprint} update=${lastUpdateType} last=${lastMessage} elapsed_ms=${elapsedMs}`);
  };
  console.log(`[ocg-fuzz] START duel=${i + 1}/${N} seed=${seed} rival=${rival.name}`);
  const progressTimer = setInterval(progress, 15000);
  try {
    await duel.run(core, bundle, undefined, (i % 2) as 0 | 1, { seed: coreSeed, exchange: (_m, _local, answer) => answer() });
    turns += duel.turn;
    const coreTerminalReasons = new Set(['Duel complete', 'Draw', 'Exodia the Forbidden One']);
    metrics.completed = askMetrics.guardSurrenders === 0 && coreTerminalReasons.has(metrics.reason);
    if (!metrics.completed) {
      failures.push(`seed ${seed}: ${human.name} vs ${rival.name}: run resolved without an OCGCore terminal win/draw
        (reason=${metrics.reason}, guard_surrenders=${askMetrics.guardSurrenders}).`);
    }
  } catch (error) {
    failures.push(`seed ${seed}: ${human.name} (random human) vs ${rival.name}: ${(error as Error).message}\n    ${log.slice(-14).join('\n    ')}`);
  } finally {
    clearInterval(progressTimer);
    const battleFingerprint = lastBattleCommandFingerprint
      ? `${lastBattleCommandFingerprint}@turn-${lastBattleCommandTurn}` : 'none';
    const lastBattleAttackers = battleCommandTrace[battleCommandTrace.length - 1]?.attackers
      .map(attacker => `${attacker.code}@${attacker.controller}:${attacker.location}:${attacker.sequence}${attacker.can_direct ? ':direct' : ''}`).join(',') ?? 'none';
    console.log(`[ocg-fuzz] DONE duel=${i + 1}/${N} seed=${seed} rival=${rival.name} completed=${metrics.completed} turn=${duel.turn} prompts=${metrics.prompts} responses=${metrics.responses} rejected=${metrics.rejected} actor=${lastPromptActor} prompt=${lastPromptType} response=${lastResponseSummary} battle_cmd=${battleFingerprint} attackers=${lastBattleAttackers} elapsed_ms=${Math.round(performance.now() - duelStartedAt)}`);
    maxDuelDecisionPacketBytes = Math.max(maxDuelDecisionPacketBytes, metrics.decisionPacketBytes);
    duelMetrics.push({
      index: i, seed, human: human.name, rival: rival.name, prompts: metrics.prompts,
      responses: metrics.responses, rejected: metrics.rejected, decisionMs: Number(metrics.decisionMs.toFixed(3)),
      humanInteractions: askMetrics.interactions, fuzzGuardSurrenders: askMetrics.guardSurrenders,
      lastHumanPromptType: askMetrics.lastPromptType,
      battleCommandRepeatMax: metrics.battleCommandRepeatMax, battleCommandTrace,
      chainEvents: metrics.chainEvents, chainLinks: metrics.chainLinks,
      chainSessionsStarted: metrics.chainSessionsStarted, chainSessionsEnded: metrics.chainSessionsEnded,
      messageTail: metrics.messageTail, turns: duel.turn, winner: metrics.winner, reason: metrics.reason, completed: metrics.completed,
      decisionPackets: metrics.decisionPackets, decisionPacketBytes: metrics.decisionPacketBytes, maxDecisionPacketBytes: metrics.maxDecisionPacketBytes,
    });
  }
}
if (duelMetrics.length !== (ONLY === undefined ? N : 1)) {
  failures.push(`Fuzz executed ${duelMetrics.length} duel(s); expected ${ONLY === undefined ? N : 1}. Empty or partial runs are not successful.`);
}
const attempted = responseCount;
const accepted = Math.max(0, attempted - rejectedCount);
const duelsWithOpenChain = duelMetrics.filter(duel => duel.chainSessionsStarted > duel.chainSessionsEnded);
const openChainSessionsAfterWin = duelsWithOpenChain
  .filter(duel => duel.completed && duel.winner !== null && duel.messageTail.includes('WIN'))
  .reduce((total, duel) => total + duel.chainSessionsStarted - duel.chainSessionsEnded, 0);
const openChainSessionsAfterOtherTermination = duelsWithOpenChain
  .filter(duel => !(duel.completed && duel.winner !== null && duel.messageTail.includes('WIN')))
  .reduce((total, duel) => total + duel.chainSessionsStarted - duel.chainSessionsEnded, 0);
// A terminal WIN may legitimately preempt CHAIN_END; any other unfinished chain session
// indicates an unexpected lifecycle termination and must fail the seeded stability gate.
if (openChainSessionsAfterOtherTermination > 0) {
  failures.push(
    `${openChainSessionsAfterOtherTermination} chain session(s) ended without CHAIN_END before a terminal WIN.`,
  );
}
const sortedDecisionPacketSizes = [...decisionPacketSizes].sort((a, b) => a - b);
const percentileDecisionPacketBytes = (percentile: number) => sortedDecisionPacketSizes.length
  ? sortedDecisionPacketSizes[Math.ceil(sortedDecisionPacketSizes.length * percentile) - 1]
  : null;
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  configuration: { duels: N, seed: SEED, opponent_filter: FILTER ?? null, only_duel: ONLY ?? null },
  summary: {
    duels_requested: N,
    duels_run: duelMetrics.length,
    expected_duels_run: ONLY === undefined ? N : 1,
    duels_with_battle_command_no_progress: duelMetrics.filter(duel => duel.battleCommandRepeatMax >= 32).length,
    max_identical_battle_command_prompts: Math.max(0, ...duelMetrics.map(duel => duel.battleCommandRepeatMax)),
    duels_completed: duelMetrics.filter(duel => duel.completed).length,
    duels_not_completed: duelMetrics.filter(duel => !duel.completed).length,
    rejected_responses_are_gate_failures: true,
    field_snapshots: fieldSnapshots,
    chain_snapshot_checks: chainSnapshotChecks,
    core_chain_links_checked: coreChainLinksChecked,
    projected_chain_links_checked: projectedChainLinksChecked,
    projected_chain_history_links_checked: projectedChainHistoryLinksChecked,
    chain_snapshot_raw_count_differences: chainSnapshotRawCountDifferences,
    chain_snapshot_mismatches: chainSnapshotMismatches,
    chain_snapshot_mismatch_gate_enabled: true,
    uid_move_identity_checks: uidMoveIdentityChecks,
    uid_move_identity_mismatches: uidMoveIdentityMismatches,
    projected_cards_checked: projectedCardsChecked,
    field_state_mismatches: fieldStateMismatches,
    negative_core_lp_snapshots: negativeCoreLpSnapshots,
    unique_observed_card_codes: Object.keys(observedCardCounts).length,
    field_state_mismatch_gate_enabled: true,
    prompts: promptCount,
    submitted_responses: attempted,
    decision_packets: decisionPacketCount,
    decision_packet_total_utf8_bytes: decisionPacketBytesTotal,
    decision_packet_mean_utf8_bytes: decisionPacketCount ? Number((decisionPacketBytesTotal / decisionPacketCount).toFixed(2)) : null,
    decision_packet_p95_utf8_bytes: percentileDecisionPacketBytes(0.95),
    decision_packet_p99_utf8_bytes: percentileDecisionPacketBytes(0.99),
    decision_packet_max_utf8_bytes: maxDecisionPacketBytes,
    max_single_duel_decision_packet_bytes: maxDuelDecisionPacketBytes,
    unanswered_prompts: Math.max(0, promptCount - attempted),
    human_interactions: duelMetrics.reduce((total, duel) => total + duel.humanInteractions, 0),
    fuzz_guard_surrenders: duelMetrics.reduce((total, duel) => total + duel.fuzzGuardSurrenders, 0),
    rejected_responses: rejectedCount,
    chain_events: chainEvents,
    chain_link_activations: chainLinkActivations,
    chain_sessions_started: chainSessionsStarted,
    chain_sessions_ended: chainSessionsEnded,
    chain_sessions_without_end_before_duel_finish: chainSessionsStarted - chainSessionsEnded,
    chain_sessions_without_end_after_terminal_win: openChainSessionsAfterWin,
    chain_sessions_without_end_after_other_termination: openChainSessionsAfterOtherTermination,
    duels_with_chain_session_without_end: duelsWithOpenChain.map(duel => ({
      index: duel.index, seed: duel.seed, chain_links: duel.chainLinks,
      chain_sessions_started: duel.chainSessionsStarted, chain_sessions_ended: duel.chainSessionsEnded,
      completed: duel.completed, winner: duel.winner, reason: duel.reason,
      terminal_win_seen: duel.completed && duel.winner !== null && duel.messageTail.includes('WIN'),
      message_tail: duel.messageTail,
    })),
    accepted_responses: accepted,
    response_acceptance_rate: attempted ? Number((accepted / attempted).toFixed(6)) : null,
    decision_time_ms_total: Number(decisionMs.toFixed(3)),
    decision_time_ms_average: promptCount ? Number((decisionMs / promptCount).toFixed(3)) : null,
    average_turns: duelMetrics.length ? Number((turns / duelMetrics.length).toFixed(3)) : null,
    endings,
  },
  observed_card_codes: Object.keys(observedCardCounts).sort((a, b) => Number(a) - Number(b)),
  observed_card_counts: observedCardCounts,
  prompt_types: promptTypes,
  prompt_types_by_actor: promptTypesByActor,
  update_message_types: updateMessageTypes,
  chain_event_counts: chainEventCounts,
  chain_size_histogram: chainSizeHistogram,
  chain_event_trace_sample: chainEventTrace,
  response_types: responseTypes,
  response_types_by_actor: responseTypesByActor,
  decision_packet_sizes_by_prompt: decisionPacketSizesByPrompt,
  rejected_by_prompt: rejectedByPrompt,
  rejected_by_actor: rejectedByActor,
  field_mismatches_by_field: fieldMismatchesByField,
  field_mismatch_samples: fieldMismatchSamples,
  chain_snapshot_mismatch_samples: chainSnapshotMismatchSamples,
  chain_snapshot_raw_count_difference_samples: chainSnapshotRawDifferenceSamples,
  duels: duelMetrics,
  failures,
  limitations: [
    'This is a seeded OCGCore adapter legality/stability fuzz run against random legal human choices and the current CPU policy, not a strategic CPU win-rate benchmark.',
    'Acceptance rate is submitted responses minus responses later reported rejected by OCGCore; it does not measure whether a legal choice was strategically good.',
    'Decision packet byte metrics serialize {seq, prompt fingerprint, response} with the production protocol encoder; the fuzz harness is in-memory and excludes signatures, transport envelopes, JavaScript heap overhead and concurrent catch-up queues.',
    'Packet size distribution is observed across this configured seeded duel sample; it is not a proof of a global maximum legal response size.',
    'Timing measures local answer-selection code in the CI runner, not Android device performance.',
    'UID continuity is asserted for unambiguous MOVE destinations in field, Graveyard and banished zones; opaque shuffle/reorder messages are excluded.',
    'Core OcgFieldState.chain is compared with Adapter chain links after excluding link IDs already marked CHAIN_SOLVED; the adapter retains solved links as chain history until CHAIN_END, so raw history-count differences are diagnostic only.',
  ],
};
const fs = await import('node:fs');
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/ocgcore-fuzz.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report.summary, null, 2));
console.log(JSON.stringify({
  chain_event_counts: chainEventCounts,
  chain_size_histogram: chainSizeHistogram,
  chain_sessions_without_end_after_terminal_win: openChainSessionsAfterWin,
  chain_sessions_without_end_after_other_termination: openChainSessionsAfterOtherTermination,
  duels_with_chain_session_without_end: report.summary.duels_with_chain_session_without_end.map(duel => ({
    ...duel,
    events: chainEventTrace.filter(event => event.duel === duel.index),
    message_tail: duel.message_tail,
  })),
}, null, 2));
for (const failure of failures) console.log(failure);
if (failures.length || rejectedCount || fieldStateMismatches || uidMoveIdentityMismatches
  || duelMetrics.length !== (ONLY === undefined ? N : 1)
  || duelMetrics.some(duel => !duel.completed || duel.fuzzGuardSurrenders > 0)) process.exitCode = 1;

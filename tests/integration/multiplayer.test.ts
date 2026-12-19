import test from 'node:test';
import type { joinRoom, Room } from 'trystero';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import createCore, { OcgMessageType as M, OcgResponseType as R, SelectIdleCMDAction as I, SelectBattleCMDAction as B } from 'ocgcore-wasm';
import { finalizeEvent, generateSecretKey, getPublicKey, verifyEvent } from 'nostr-tools/pure';
import { OcgDuel, SURRENDER } from '../../src/ocgcore/duel';
import { CARDS } from '../../src/ocgcore/catalog';
import { cardCatalog } from '../../src/ocgcore/data';
import { Lockstep, DuelClock, DUEL_ENDED, validResponseFor, type DecisionPacket, type DuelNetwork } from '../../src/multiplayer/lockstep';
import { cleanName, cleanChat, validDeck, encode, decode, parseCode, newCode, fingerprint } from '../../src/multiplayer/protocol';
import { OPPONENTS } from '../../src/data/decks';
import type { Prompt, UIEvent } from '../../src/engine/duel';

const seed: [string, string, string, string] = ['101', '202', '303', '404'];
const prompt = { type: M.SELECT_YESNO, player: 0, description: 1n } as const;
function testWatchRoom(send: (raw: string, targets: string[]) => Promise<void>) {
  let receiveMessage: ((raw: string, context: { peerId: string }) => void) | undefined;
  let peerLeave: ((context: { peerId: string }) => void) | undefined;
  const room = {
    makeAction: (_name: string) => ({
      send: async (raw: string, options: { target: string | string[] }) =>
        send(raw, Array.isArray(options.target) ? options.target : [options.target]),
      onMessage: (handler: (raw: string, context: { peerId: string }) => void) => { receiveMessage = handler; },
    }),
    onPeerLeave: (handler: (context: { peerId: string }) => void) => { peerLeave = handler; },
    leave: async () => {},
  };
  return {
    factory: (() => room as unknown as Room) as typeof joinRoom,
    config: {} as Parameters<typeof joinRoom>[0],
    receive: (raw: string, peer: string) => receiveMessage?.(raw, { peerId: peer }),
    peerLeave: (peer: string) => peerLeave?.({ peerId: peer }),
  };
}
function testWatchIdentity() {
  const secret = generateSecretKey();
  const pubkey = getPublicKey(secret);
  return {
    pubkey,
    sign: (code: string, message: unknown) => finalizeEvent({ kind: 25050, created_at: Math.floor(Date.now() / 1000),
      tags: [['t', 'duelorigins-lobby-v1'], ['d', code]],
      content: encode({ type: 'watch-message', code, message }) }, secret),
  };
}
test('multiplayer input validation and BigInt wire format', () => {
  assert.equal(cleanName('  Joey\u0000  '), 'Joey');
  assert.equal(cleanChat('x'.repeat(400)).length, 350);
  assert.equal(validDeck({ main: Array(40).fill('__proto__'), extra: [] }), false);
  assert.equal(validDeck(OPPONENTS[0].deck), true);
  const code = newCode();
  assert.equal(parseCode(code.toLowerCase()), code);
  assert.equal(parseCode('https://duelorigins.online/#duel=' + code), code);
  assert.equal(parseCode('<script>'), null);
  assert.deepEqual(decode(encode({ value: 18446744073709551615n })), { value: 18446744073709551615n });
  assert.throws(() => decode('x'.repeat(33000)), /too large/);
});
test('lockstep buffers an early decision, ignores duplicates, and rejects mismatch', async () => {
  let packet: DecisionPacket | undefined;
  const sender = new Lockstep(seed, async p => { packet = p; });
  const receiver = new Lockstep(seed, async () => {});
  const response = { type: R.SELECT_YESNO, yes: true } as const;
  await sender.exchange(prompt, true, async () => response);
  receiver.receive(packet!);
  assert.deepEqual(await receiver.exchange(prompt, false, async () => undefined), response);
  receiver.receive(packet!);
  const bad = new Lockstep(seed, async () => {});
  bad.receive({ seq: 0, prompt: fingerprint({ ...prompt, description: 2n }), response });
  await assert.rejects(bad.exchange(prompt, false, async () => undefined), /out of sync/);
});
test('lockstep validates OCGCore prompt and response contracts across all selection families', () => {
  const valid = (message: any, response: any) => validResponseFor(message, response);
  assert.equal(valid({ type: M.SELECT_YESNO }, { type: R.SELECT_YESNO, yes: true }), true);
  assert.equal(valid({ type: M.SELECT_YESNO }, { type: R.SELECT_EFFECTYN, yes: true }), false);
  assert.equal(valid({ type: M.SELECT_CHAIN, forced: true, selects: [{}] }, { type: R.SELECT_CHAIN, index: null }), false);
  assert.equal(valid({ type: M.SELECT_CHAIN, forced: false, selects: [{}] }, { type: R.SELECT_CHAIN, index: 0 }), true);
  assert.equal(valid({ type: M.SELECT_CARD, min: 2, max: 3, can_cancel: true, selects: [{}, {}, {}] }, { type: R.SELECT_CARD, indicies: [0, 2] }), true);
  assert.equal(valid({ type: M.SELECT_CARD, min: 2, max: 3, can_cancel: true, selects: [{}, {}, {}] }, { type: R.SELECT_CARD, indicies: [0] }), false);
  assert.equal(valid({ type: M.SELECT_CARD, min: 2, max: 3, can_cancel: true, selects: [{}, {}, {}] }, { type: R.SELECT_CARD, indicies: null }), true);
  assert.equal(valid({ type: M.SELECT_CARD, min: 2, max: 3, can_cancel: false, selects: [{}, {}, {}] }, { type: R.SELECT_CARD, indicies: null }), false);
  assert.equal(valid({ type: M.SELECT_TRIBUTE, min: 2, max: 2, selects: [{ release_param: 1 }, { release_param: 1 }] }, { type: R.SELECT_TRIBUTE, indicies: [0, 1] }), true);
  assert.equal(valid({ type: M.SELECT_TRIBUTE, min: 2, max: 2, can_cancel: true, selects: [{ release_param: 1 }, { release_param: 1 }] }, { type: R.SELECT_TRIBUTE, indicies: [0] }), false);
  assert.equal(valid({ type: M.SELECT_TRIBUTE, min: 2, max: 2, can_cancel: true, selects: [{ release_param: 1 }, { release_param: 1 }] }, { type: R.SELECT_TRIBUTE, indicies: null }), true);
  assert.equal(valid({ type: M.SELECT_UNSELECT_CARD, can_finish: true, can_cancel: false, select_cards: [{}], unselect_cards: [{}] }, { type: R.SELECT_UNSELECT_CARD, index: 1 }), true);
  assert.equal(valid({ type: M.SELECT_UNSELECT_CARD, can_finish: false, can_cancel: false, select_cards: [{}], unselect_cards: [] }, { type: R.SELECT_UNSELECT_CARD, index: null }), false);
  assert.equal(valid({ type: M.SELECT_UNSELECT_CARD, can_finish: false, can_cancel: true, select_cards: [{}], unselect_cards: [] }, { type: R.SELECT_UNSELECT_CARD, index: null }), true);
  assert.equal(valid({ type: M.SELECT_POSITION, positions: 5 }, { type: R.SELECT_POSITION, position: 4 }), true);
  assert.equal(valid({ type: M.SELECT_POSITION, positions: 1 }, { type: R.SELECT_POSITION, position: 4 }), false);
  assert.equal(valid({ type: M.SELECT_OPTION, options: [1n, 2n] }, { type: R.SELECT_OPTION, index: 1 }), true);
  assert.equal(valid({ type: M.SELECT_OPTION, options: [1n, 2n] }, { type: R.SELECT_OPTION, index: 2 }), false);

  const zones = { type: M.SELECT_PLACE, player: 0, count: 1, field_mask: 0, };
  const place = { player: 0, location: 4, sequence: 0 };
  assert.equal(valid(zones, { type: R.SELECT_PLACE, places: [place] }), true);
  assert.equal(valid({ ...zones, field_mask: 1 }, { type: R.SELECT_PLACE, places: [place] }), false);
  assert.equal(valid({ ...zones, count: 2 }, { type: R.SELECT_PLACE, places: [place, place] }), false);
  assert.equal(valid({ type: M.SELECT_COUNTER, count: 3, cards: [{ count: 2 }, { count: 2 }] }, { type: R.SELECT_COUNTER, counters: [2, 1] }), true);
  assert.equal(valid({ type: M.SELECT_COUNTER, count: 3, cards: [{ count: 2 }, { count: 2 }] }, { type: R.SELECT_COUNTER, counters: [2, 2] }), false);
  const sum = { type: M.SELECT_SUM, min: 1, max: 2, amount: 5, select_max: false, selects_must: [], selects: [{ amount: 2 }, { amount: 3 }, { amount: 4 }] };
  assert.equal(valid(sum, { type: R.SELECT_SUM, indicies: [0, 1] }), true);
  assert.equal(valid(sum, { type: R.SELECT_SUM, indicies: [0, 2] }), false);
  const packedSum = { type: M.SELECT_SUM, min: 2, max: 2, amount: 8, select_max: false,
    selects_must: [], selects: [{ amount: (1 << 16) | 8 }, { amount: 7 }] };
  assert.equal(valid(packedSum, { type: R.SELECT_SUM, indicies: [0, 1] }), true);
  assert.equal(valid(packedSum, { type: R.SELECT_SUM, indicies: [1, 0] }), true,
    'packed exact-sum responses are valid regardless of response index order');
  assert.equal(valid(packedSum, { type: R.SELECT_SUM, indicies: [0, 0] }), false);
  // Synthetic contract boundary only: no current official SELECT_SUM caller sets mandatory cards.
  const mandatoryPackedSum = { type: M.SELECT_SUM, min: 1, max: 1, amount: 8, select_max: false,
    selects_must: [{ amount: (1 << 16) | 8 }], selects: [{ amount: 7 }] };
  assert.equal(valid(mandatoryPackedSum, { type: R.SELECT_SUM, indicies: [0] }), true,
    'lockstep must include mandatory packed values when validating the optional selection');
  const disfield = { type: M.SELECT_DISFIELD, player: 0, count: 1, field_mask: 0 };
  assert.equal(valid(disfield, { type: R.SELECT_DISFIELD, places: [place] }), true);
  assert.equal(valid({ ...disfield, field_mask: 1 }, { type: R.SELECT_DISFIELD, places: [place] }), false);
  const sortFour = { type: M.SORT_CARD, cards: [{}, {}, {}, {}] };
  assert.equal(valid(sortFour, { type: R.SELECT_PLACE, places: [{ player: 0, location: 1, sequence: 2 }, { player: 3, location: 0, sequence: 0 }] }), true);
  assert.equal(valid(sortFour, { type: R.SELECT_PLACE, places: [{ player: 0, location: 1, sequence: 2 }, { player: 2, location: 0, sequence: 0 }] }), false, 'sort order cannot repeat an index');
  assert.equal(valid({ type: M.SORT_CHAIN, cards: [{}, {}, {}] }, { type: R.SELECT_PLACE, places: [{ player: 2, location: 1, sequence: 0 }] }), true);
  assert.equal(valid({ type: M.ANNOUNCE_NUMBER, options: [1n, 3n, 5n] }, { type: R.ANNOUNCE_NUMBER, value: 2 }), true);
  assert.equal(valid({ type: M.ANNOUNCE_NUMBER, options: [1n, 3n] }, { type: R.ANNOUNCE_NUMBER, value: 2 }), false);
  assert.equal(valid({ type: M.ANNOUNCE_ATTRIB, available: 5, count: 1 }, { type: R.ANNOUNCE_ATTRIB, attributes: [4] }), true);
  assert.equal(valid({ type: M.ANNOUNCE_ATTRIB, available: 5, count: 2 }, { type: R.ANNOUNCE_ATTRIB, attributes: [1, 4] }), true);
  assert.equal(valid({ type: M.ANNOUNCE_ATTRIB, available: 5, count: 2 }, { type: R.ANNOUNCE_ATTRIB, attributes: [5, 4] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_ATTRIB, available: 5, count: 2 }, { type: R.ANNOUNCE_ATTRIB, attributes: [1, 1] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_ATTRIB, available: 1, count: 1 }, { type: R.ANNOUNCE_ATTRIB, attributes: [4] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: 3n, count: 2 }, { type: R.ANNOUNCE_RACE, races: [1n, 2n] }), true);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: 3n, count: 1 }, { type: R.ANNOUNCE_RACE, races: [3n] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: 1n, count: 1 }, { type: R.ANNOUNCE_RACE, races: [2n] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: 3n, count: 1 }, { type: R.ANNOUNCE_RACE, races: [1] }), false, 'the pinned OcgRace response contract is BigInt-only');
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: 3n, count: 2 }, { type: R.ANNOUNCE_RACE, races: [1n, 1n] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: 3n, count: 1 }, { type: R.ANNOUNCE_RACE, races: [4n] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_ATTRIB, available: 5, count: 1 }, { type: R.ANNOUNCE_ATTRIB, attributes: [1n] }), false);
  const galaxyRaceBig = 0x80000000n; // OcgRace.GALAXY in the pinned wrapper
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: galaxyRaceBig, count: 1 }, { type: R.ANNOUNCE_RACE, races: [galaxyRaceBig] }), true);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: galaxyRaceBig, count: 1 }, { type: R.ANNOUNCE_RACE, races: [2 ** 31] }), false);
  assert.equal(valid({ type: M.ANNOUNCE_RACE, available: galaxyRaceBig | 8192n, count: 2 }, { type: R.ANNOUNCE_RACE, races: [galaxyRaceBig, 8192n] }), true);
  assert.equal(valid({ type: M.ROCK_PAPER_SCISSORS }, { type: R.ROCK_PAPER_SCISSORS, value: 3 }), true);
  assert.equal(valid({ type: M.ANNOUNCE_CARD }, { type: R.ANNOUNCE_CARD, card: 89631139 }), true);
  assert.equal(valid({ type: M.ANNOUNCE_CARD }, { type: R.ANNOUNCE_CARD, card: -1 }), false);
  assert.equal(valid({ type: M.ROCK_PAPER_SCISSORS }, { type: R.ROCK_PAPER_SCISSORS, value: 4 }), false);

  const idle = { type: M.SELECT_IDLECMD, summons: [{}], special_summons: [], pos_changes: [], monster_sets: [], spell_sets: [], activates: [], to_bp: true, to_ep: false, shuffle: false };
  assert.equal(valid(idle, { type: R.SELECT_IDLECMD, action: I.SELECT_SUMMON, index: 0 }), true);
  assert.equal(valid(idle, { type: R.SELECT_IDLECMD, action: I.SELECT_SUMMON, index: 1 }), false);
  assert.equal(valid({ ...idle, special_summons: [{}] }, { type: R.SELECT_IDLECMD, action: I.SELECT_SPECIAL_SUMMON, index: 0 }), true);
  assert.equal(valid({ ...idle, pos_changes: [{}] }, { type: R.SELECT_IDLECMD, action: I.SELECT_POS_CHANGE, index: 0 }), true);
  assert.equal(valid({ ...idle, monster_sets: [{}] }, { type: R.SELECT_IDLECMD, action: I.SELECT_MONSTER_SET, index: 0 }), true);
  assert.equal(valid({ ...idle, spell_sets: [{}] }, { type: R.SELECT_IDLECMD, action: I.SELECT_SPELL_SET, index: 0 }), true);
  assert.equal(valid({ ...idle, activates: [{}] }, { type: R.SELECT_IDLECMD, action: I.SELECT_ACTIVATE, index: 0 }), true);
  assert.equal(valid({ ...idle, shuffle: true }, { type: R.SELECT_IDLECMD, action: I.SHUFFLE, index: null }), true);
  assert.equal(valid(idle, { type: R.SELECT_IDLECMD, action: I.TO_BP, index: null }), true);
  assert.equal(valid(idle, { type: R.SELECT_IDLECMD, action: I.TO_EP, index: null }), false);
  const battle = { type: M.SELECT_BATTLECMD, attacks: [{}], chains: [], to_m2: true, to_ep: false };
  assert.equal(valid(battle, { type: R.SELECT_BATTLECMD, action: B.SELECT_BATTLE, index: 0 }), true);
  assert.equal(valid(battle, { type: R.SELECT_BATTLECMD, action: B.SELECT_BATTLE, index: 1 }), false);
  assert.equal(valid({ ...battle, chains: [{}] }, { type: R.SELECT_BATTLECMD, action: B.SELECT_CHAIN, index: 0 }), true);
  assert.equal(valid(battle, { type: R.SELECT_BATTLECMD, action: B.TO_M2, index: null }), true);
  assert.equal(valid(battle, { type: R.SELECT_BATTLECMD, action: B.TO_EP, index: null }), false);
  assert.equal(fingerprint(prompt).length, 16);
  assert.equal(fingerprint(prompt), fingerprint({ ...prompt }));
});

test('adapter-valid high-cardinality responses remain below the history chunk target', () => {
  type PromptMessage = Parameters<typeof validResponseFor>[0];
  const response = (value: unknown) => value as DecisionPacket['response'];
  const indices = Array.from({ length: 60 }, (_, index) => index);
  const places = indices.slice(0, 7).map(sequence => ({ player: 0, location: 4, sequence }));
  const sortBytes = indices;
  const fixtures: { name: string; message: PromptMessage; response: DecisionPacket['response'] }[] = [
    { name: 'SELECT_CARD-60', message: { type: M.SELECT_CARD, min: 60, max: 60, can_cancel: false, selects: indices.map(() => ({})) } as PromptMessage, response: response({ type: R.SELECT_CARD, indicies: indices }) },
    { name: 'SELECT_TRIBUTE-60', message: { type: M.SELECT_TRIBUTE, min: 60, max: 60, selects: indices.map(() => ({ release_param: 1 })) } as PromptMessage, response: response({ type: R.SELECT_TRIBUTE, indicies: indices }) },
    { name: 'SELECT_SUM-60', message: { type: M.SELECT_SUM, min: 1, max: 60, amount: 60, select_max: false, selects_must: [], selects: indices.map(() => ({ amount: 1 })) } as PromptMessage, response: response({ type: R.SELECT_SUM, indicies: indices }) },
    { name: 'SELECT_COUNTER-60', message: { type: M.SELECT_COUNTER, count: 60, cards: indices.map(() => ({ count: 1 })) } as PromptMessage, response: response({ type: R.SELECT_COUNTER, counters: indices.map(() => 1) }) },
    { name: 'SELECT_UNSELECT_CARD-120', message: { type: M.SELECT_UNSELECT_CARD, can_finish: false, can_cancel: false, select_cards: indices.map(() => ({})), unselect_cards: indices.map(() => ({})) } as PromptMessage, response: response({ type: R.SELECT_UNSELECT_CARD, index: 119 }) },
    { name: 'SELECT_PLACE-7', message: { type: M.SELECT_PLACE, player: 0, count: 7, field_mask: 0 } as PromptMessage, response: response({ type: R.SELECT_PLACE, places }) },
    { name: 'SELECT_DISFIELD-7', message: { type: M.SELECT_DISFIELD, player: 0, count: 7, field_mask: 0 } as PromptMessage, response: response({ type: R.SELECT_DISFIELD, places }) },
    { name: 'SORT_CARD-60', message: { type: M.SORT_CARD, cards: indices.map(() => ({})) } as PromptMessage, response: response({ type: R.SELECT_PLACE, places: Array.from({ length: 20 }, (_, index) => ({ player: sortBytes[index * 3], location: sortBytes[index * 3 + 1], sequence: sortBytes[index * 3 + 2] })) }) },
    { name: 'SELECT_IDLECMD-60', message: { type: M.SELECT_IDLECMD, summons: indices.map(() => ({})), special_summons: [], pos_changes: [], monster_sets: [], spell_sets: [], activates: [], to_bp: false, to_ep: false, shuffle: false } as PromptMessage, response: response({ type: R.SELECT_IDLECMD, action: I.SELECT_SUMMON, index: 59 }) },
    { name: 'SELECT_BATTLECMD-60', message: { type: M.SELECT_BATTLECMD, attacks: indices.map(() => ({})), chains: [], to_m2: false, to_ep: false } as PromptMessage, response: response({ type: R.SELECT_BATTLECMD, action: B.SELECT_BATTLE, index: 59 }) },
    { name: 'SELECT_CHAIN-60', message: { type: M.SELECT_CHAIN, forced: true, selects: indices.map(() => ({})) } as PromptMessage, response: response({ type: R.SELECT_CHAIN, index: 59 }) },
    { name: 'SELECT_OPTION-256', message: { type: M.SELECT_OPTION, options: Array.from({ length: 256 }, (_, index) => BigInt(index)) } as PromptMessage, response: response({ type: R.SELECT_OPTION, index: 255 }) },
    { name: 'ANNOUNCE_NUMBER-256', message: { type: M.ANNOUNCE_NUMBER, options: Array.from({ length: 256 }, (_, index) => BigInt(index)) } as PromptMessage, response: response({ type: R.ANNOUNCE_NUMBER, value: 255 }) },
    { name: 'ANNOUNCE_ATTRIB-7', message: { type: M.ANNOUNCE_ATTRIB, available: 127, count: 7 } as PromptMessage, response: response({ type: R.ANNOUNCE_ATTRIB, attributes: [1, 2, 4, 8, 16, 32, 64] }) },
    { name: 'ANNOUNCE_RACE-8', message: { type: M.ANNOUNCE_RACE, available: 255n, count: 8 } as PromptMessage, response: response({ type: R.ANNOUNCE_RACE, races: [1n, 2n, 4n, 8n, 16n, 32n, 64n, 128n] }) },
  ];
  const results = fixtures.map((fixture, seq) => {
    assert.equal(validResponseFor(fixture.message, fixture.response), true, fixture.name + ' must satisfy the adapter response contract');
    const packet: DecisionPacket = { seq, prompt: fingerprint(fixture.message), response: fixture.response };
    const bytes = new TextEncoder().encode(encode(packet)).byteLength;
    assert.ok(bytes <= 8 * 1024, fixture.name + ' serialized packet must fit the 8 KiB history chunk target');
    return { prompt: fixture.name, packet_utf8_bytes: bytes };
  });
  mkdirSync('reports', { recursive: true });
  writeFileSync('reports/spectator-legal-response-boundaries.json', JSON.stringify({ schema_version: 1, scope: 'synthetic adapter-valid maximum-cardinality fixtures; not a claim that every fixture is emitted by OCGCore', fixtures: results, max_packet_utf8_bytes: Math.max(...results.map(result => result.packet_utf8_bytes)) }, null, 2) + '\n');
});
test('lockstep rejects an out-of-turn packet that arrives while the local prompt is still open', async () => {
  const link = new Lockstep(seed, async () => {});
  const response = { type: R.SELECT_YESNO, yes: true } as const;
  let resolveAnswer!: (value: typeof response) => void;
  let entered!: () => void;
  const waitingForAnswer = new Promise<void>(resolve => { entered = resolve; });
  const pending = link.exchange(prompt, true, () => {
    entered();
    return new Promise<typeof response>(resolve => { resolveAnswer = resolve; });
  });

  await waitingForAnswer;
  link.receive({ seq: 0, prompt: fingerprint(prompt), response });
  resolveAnswer(response);
  await assert.rejects(pending, /out of turn/i);
});

test('lockstep rejects conflicting retransmissions but ignores identical duplicates', async () => {
  const response = { type: R.SELECT_YESNO, yes: true } as const;
  const link = new Lockstep(seed, async () => {});
  const packet: DecisionPacket = { seq: 0, prompt: fingerprint(prompt), response };
  link.receive(packet);
  link.receive({ ...packet });
  assert.deepEqual(await link.exchange(prompt, false, async () => undefined), response);

  const conflict = new Lockstep(seed, async () => {});
  conflict.receive(packet);
  conflict.receive({ ...packet, response: { type: R.SELECT_YESNO, yes: false } });
  await assert.rejects(conflict.exchange(prompt, false, async () => undefined), /conflicting duel decisions/i);
});

test('duel clock stays monotonic across background suspension while the local transport watchdog is deferred', async () => {
  let now = 0;
  const clock = new DuelClock(1000, () => now);
  clock.start(0); now = 300;
  assert.equal(clock.remaining(0), 700);
  now = 9000; // a frozen browser timer does not freeze performance.now()
  assert.equal(clock.active, 0);
  assert.equal(clock.remaining(0), 0, 'the same deadline is observed after the page resumes');

  const network = new Lockstep(seed, async () => {}, 45, 1000);
  let rejected = false;
  const pending = network.exchange(prompt, false, async () => undefined).catch(error => { rejected = true; throw error; });
  await new Promise(resolve => setTimeout(resolve, 12));
  network.pause();
  const remainingWhileHidden = network.clock.remaining(1);
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.equal(rejected, false, 'the suspended tab does not fire its own transport watchdog');
  assert.ok(network.clock.remaining(1) < remainingWhileHidden, 'the active player clock remains monotonic and does not desynchronize the opponent');
  network.resume();
  await assert.rejects(pending, /did not respond/);
});

test('lockstep abort and timeout release pending decisions', async () => {
  const link = new Lockstep(seed, async () => {}, 20);
  await assert.rejects(link.exchange(prompt, false, async () => undefined), /did not respond/);
  const other = new Lockstep(seed, async () => {});
  const waiting = other.exchange(prompt, false, async () => undefined);
  other.abort('Disconnected');
  await assert.rejects(waiting, /Disconnected/);
  const malformed = new Lockstep(seed, async () => {});
  malformed.receive({ seq: 999, prompt: fingerprint(prompt), response: null });
  await assert.rejects(malformed.exchange(prompt, false, async () => undefined), /synchronization/);
});

test('spectator fails closed when aggregate queued decision bytes exceed the byte budget', async () => {
  const { SpectatorNetwork } = await import('../../src/multiplayer/spectate');
  const counters = Array(1500).fill(1);
  const packet = (seq: number): DecisionPacket => ({ seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } });
  const onePacketBytes = new TextEncoder().encode(encode(packet(0))).byteLength;
  assert.ok(onePacketBytes < 4 * 1024 * 1024);
  assert.ok(onePacketBytes * 1500 > 4 * 1024 * 1024, 'fixture must exceed the aggregate queued byte budget before the count cap');
  const replay = new SpectatorNetwork(seed);
  for (let seq = 0; seq < 1500; seq++) replay.receive(packet(seq));
  const failed = await replay.exchange(prompt).catch((error: Error) => error);
  assert.ok(failed instanceof Error);
  assert.match(failed.message, /out of sync/i);
});

test('watch-host refuses late catch-up when retained history exceeds the aggregate byte budget', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const messages: Record<string, unknown>[] = [];
  const room = testWatchRoom(async raw => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    messages.push((decode(event.content) as { message: Record<string, unknown> }).message);
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  const counters = Array(1500).fill(1);
  for (let seq = 0; seq < 1500; seq++) network.onDecision?.({ seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } });
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'late-byte-viewer');
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(host.spectators, 0);
  assert.equal(messages.at(-1)?.reason, 'sync-overflow');
  host.close();
});

test('watch-host removes a syncing viewer when serialized live backlog exceeds the byte budget', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const sent: Record<string, unknown>[] = [];
  const room = testWatchRoom(async (raw, targets) => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    sent.push(message);
    if (targets.includes('slow-byte-viewer') && message.type === 'setup') await new Promise(resolve => setTimeout(resolve, 50));
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'slow-byte-viewer');
  const counters = Array(1500).fill(1);
  for (let seq = 0; seq < 800; seq++) network.onDecision?.({ seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } });
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(host.spectators, 0, 'a viewer exceeding the byte backlog budget is dropped');
  assert.ok(sent.some(message => message.type === 'refused' && message.reason === 'sync-overflow'));
  host.close();
});

test('watch-host isolates a slow spectator overflow from an already synchronized spectator', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const sent = new Map<string, Record<string, unknown>[]>();
  const room = testWatchRoom(async (raw, targets) => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    for (const peer of targets) {
      const peerMessages = sent.get(peer) ?? [];
      peerMessages.push(message);
      sent.set(peer, peerMessages);
      if (peer === 'slow-byte-viewer' && message.type === 'setup') await new Promise(resolve => setTimeout(resolve, 50));
    }
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'slow-byte-viewer');
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '10112233445566778899aabbccddeeff' }), 'healthy-viewer');
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.ok(sent.get('healthy-viewer')?.some(message => message.type === 'setup'), 'the healthy viewer completes its initial setup');
  const counters = Array(1500).fill(1);
  for (let seq = 0; seq < 800; seq++) network.onDecision?.({ seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } });
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(host.spectators, 1, 'only the slow viewer is removed after its own backlog overflows');
  assert.ok(sent.get('slow-byte-viewer')?.some(message => message.type === 'refused' && message.reason === 'sync-overflow'));
  assert.equal(sent.get('healthy-viewer')?.filter(message => message.type === 'decision').length, 800,
    'the healthy spectator receives every live decision despite the other viewer overflowing');
  host.close();
});


test('watch-host keeps in-flight catch-up bytes charged while transport send is pending', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const sent: Record<string, unknown>[] = [];
  let releaseFirstDecision!: () => void;
  let firstDecisionStarted!: () => void;
  const firstDecisionGate = new Promise<void>(resolve => { releaseFirstDecision = resolve; });
  const firstDecisionEntered = new Promise<void>(resolve => { firstDecisionStarted = resolve; });
  const room = testWatchRoom(async (raw, targets) => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    sent.push(message);
    if (targets.includes('draining-viewer') && message.type === 'decision'
      && (message.packet as DecisionPacket).seq === 0) {
      firstDecisionStarted();
      await firstDecisionGate;
    }
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'draining-viewer');

  const counters = Array(9000).fill(1);
  const firstPacket: DecisionPacket = { seq: 0, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } };
  const packetBytes = new TextEncoder().encode(encode({ type: 'decision', game: 1, packet: firstPacket })).byteLength;
  assert.ok(packetBytes < 28 * 1024, 'each live signed message remains below the wire cap');
  const initialCount = Math.floor((2 * 1024 * 1024 - packetBytes * 2) / packetBytes);
  assert.ok(initialCount > 1);
  for (let seq = 0; seq < initialCount; seq++) {
    network.onDecision?.({ ...firstPacket, seq });
  }

  await firstDecisionEntered;
  for (let offset = 0; offset < 4; offset++) {
    const overflowPacket: DecisionPacket = { seq: initialCount + offset, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } };
    network.onDecision?.(overflowPacket);
  }
  assert.ok(sent.some(message => message.type === 'refused' && message.reason === 'sync-overflow'),
    'new live traffic must count against bytes still held by the in-flight batch');
  releaseFirstDecision();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(host.spectators, 0);
  host.close();
});


test('watch-host releases successfully delivered bytes before admitting the next live packet', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  let releaseFirst!: () => void;
  let releaseSecond!: () => void;
  let firstStarted!: () => void;
  let secondStarted!: () => void;
  let allDecisionsSent!: () => void;
  const firstGate = new Promise<void>(resolve => { releaseFirst = resolve; });
  const secondGate = new Promise<void>(resolve => { releaseSecond = resolve; });
  const firstSend = new Promise<void>(resolve => { firstStarted = resolve; });
  const secondSend = new Promise<void>(resolve => { secondStarted = resolve; });
  const counters = Array(1000).fill(1);
  const packetAt = (seq: number): DecisionPacket => ({
    seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters },
  });
  const packetBytes = new TextEncoder().encode(encode({
    type: 'decision', game: 1, packet: packetAt(10_000_000),
  })).byteLength;
  const budget = 2 * 1024 * 1024;
  const initialCount = Math.floor(budget / packetBytes);
  assert.ok(initialCount > 2 && initialCount < 2000,
    'the fixture should exercise the byte budget before the independent packet-count cap');

  let decisionSends = 0;
  const drained = new Promise<void>(resolve => { allDecisionsSent = resolve; });
  const room = testWatchRoom(async (raw, targets) => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    if (!targets.includes('drain-accounting-viewer') || message.type !== 'decision') return;
    const seq = (message.packet as DecisionPacket).seq;
    decisionSends++;
    if (seq === 10_000_000) { firstStarted(); await firstGate; }
    if (seq === 10_000_001) { secondStarted(); await secondGate; }
    if (decisionSends === initialCount + 1) allDecisionsSent();
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'drain-accounting-viewer');

  network.onDecision?.(packetAt(10_000_000));
  await firstSend;
  for (let offset = 1; offset < initialCount; offset++) network.onDecision?.(packetAt(10_000_000 + offset));

  releaseFirst();
  await secondSend;
  // All packets have the same encoded size (their sequence numbers are eight digits).
  // Once packet 10,000,000 is delivered, one replacement packet must fit exactly within
  // the space it released. If delivered bytes remain charged, this packet is refused.
  const replacement = packetAt(20_000_000);
  assert.equal(new TextEncoder().encode(encode({
    type: 'decision', game: 1, packet: replacement,
  })).byteLength, packetBytes);
  network.onDecision?.(replacement);
  assert.equal(host.spectators, 1, 'successfully delivered bytes are released before new traffic is admitted');

  releaseSecond();
  await drained;
  assert.equal(host.spectators, 1, 'the viewer remains connected after the complete backlog drains');
  host.close();
});

test('spectator buffers the full host history cap and aborts beyond the shared bound', async () => {
  const { SpectatorNetwork } = await import('../../src/multiplayer/spectate');
  const packet = (seq: number): DecisionPacket => ({ seq, prompt: fingerprint(prompt), response: null });
  const replay = new SpectatorNetwork(seed);
  replay.receive(packet(0));
  assert.equal(await replay.exchange(prompt), undefined, 'a valid queued null decision remains replayable');

  const fullHistory = new SpectatorNetwork(seed);
  for (let seq = 0; seq < 10_000; seq++) fullHistory.receive(packet(seq));
  assert.equal(fullHistory.backlog, 10_000,
    'a late spectator can buffer the complete maximum history retained by WatchHost');
  assert.equal(await fullHistory.exchange(prompt), undefined,
    'the first historical decision remains replayable after the complete bounded snapshot is accepted');

  const overflow = new SpectatorNetwork(seed);
  for (let seq = 0; seq <= 10_000; seq++) overflow.receive(packet(seq));
  const failed = await overflow.exchange(prompt).catch((error: Error) => error);
  assert.ok(failed instanceof Error);
  assert.match(failed.message, /out of sync/i,
    'a sequence beyond the shared host/spectator history bound fails closed');
});

test('spectator rejects unsigned, wrong-host, wrong-challenge and tampered signed setup messages', async () => {
  const { Spectator } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const attacker = testWatchIdentity();
  let onMessage: ((raw: unknown, ctx: { peerId: string }) => void) | undefined;
  let onPeerJoin: ((ctx: { peerId: string }) => void) | undefined;
  const requests: string[] = [];
  const factory = (() => ({
    makeAction: () => ({
      send: async (raw: string) => { requests.push(raw); },
      onMessage: (fn: typeof onMessage) => { onMessage = fn; },
    }),
    onPeerJoin: (fn: typeof onPeerJoin) => { onPeerJoin = fn; },
    onPeerLeave: () => {}, leave: async () => {},
  })) as any;
  const viewer = new Spectator('ABCDEFGH2345', 'test', identity.pubkey, factory, {} as any);
  try {
    let accepted = 0;
    viewer.onSetup = () => { accepted++; };
    onPeerJoin?.({ peerId: 'host-peer' });
    const challenge = (decode(requests[0]) as Record<string, unknown>).challenge as string;
    const setup = { game: 1, revision: 'test', names: ['A', 'B'], looks: [{}, {}],
      decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed };
    // Use a future game number so an invalid event would visibly replace the setup if signature
    // verification were bypassed; duplicate-game rejection must not mask this security assertion.
    const futureSetup = { ...setup, game: 2 };
    const signedFuture = identity.sign('ABCDEFGH2345', { type: 'setup', setup: futureSetup, challenge });
    const tamperedEvents = [
      { ...signedFuture, content: signedFuture.content + ' ' },
      { ...signedFuture, id: '0'.repeat(64) },
      { ...signedFuture, sig: '0'.repeat(128) },
      { ...signedFuture, tags: signedFuture.tags.map((tag, index) => index === 0 ? ['t', 'other-topic'] : tag) },
    ];
    for (const event of tamperedEvents) {
      onMessage?.(encode({ type: 'signed', event }), { peerId: 'host-peer' });
      assert.equal(accepted, 0, 'tampered signed setup content, id, signature or tags must not be accepted');
    }
    onMessage?.(encode({ type: 'setup', setup, challenge }), { peerId: 'attacker-peer' });
    const wrongHost = attacker.sign('ABCDEFGH2345', { type: 'setup', setup, challenge });
    onMessage?.(encode({ type: 'signed', event: wrongHost }), { peerId: 'attacker-peer' });
    const wrongChallenge = identity.sign('ABCDEFGH2345', { type: 'setup', setup, challenge: 'ffffffffffffffffffffffffffffffff' });
    onMessage?.(encode({ type: 'signed', event: wrongChallenge }), { peerId: 'host-peer' });
    assert.equal(accepted, 0);
    const valid = identity.sign('ABCDEFGH2345', { type: 'setup', setup, challenge });
    onMessage?.(encode({ type: 'signed', event: valid }), { peerId: 'host-peer' });
    assert.equal(accepted, 1);
    onMessage?.(encode({ type: 'signed', event: valid }), { peerId: 'attacker-peer' });
    assert.equal(accepted, 1, 'a valid signed event replayed by a different room peer cannot replace the bound host');
    let errors = 0;
    viewer.onError = message => { if (/history is too large/i.test(message)) errors++; };
    const overflow = identity.sign('ABCDEFGH2345', { type: 'refused', reason: 'sync-overflow' });
    onMessage?.(encode({ type: 'signed', event: overflow }), { peerId: 'host-peer' });
    assert.equal(errors, 1, 'a bound host can report a catch-up overflow after its setup has been accepted');
  } finally { viewer.close(); }
});

test('watch-host catch-up sends the snapshot before buffering live decisions', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const sent: Record<string, unknown>[] = [];
  let onMessage: ((raw: unknown, peer: string) => void) | undefined;
  const factory = (() => ({
    makeAction: () => ({
      send: async (raw: string, { target }: { target: string[] }) => {
        // Delay the setup packet to force a live decision during the catch-up window.
        const envelope = decode(raw) as Record<string, unknown>;
        const event = envelope.event as ReturnType<typeof identity.sign>;
        assert.equal(envelope.type, 'signed');
        assert.equal(verifyEvent(event), true);
        assert.equal(event.pubkey, identity.pubkey);
        const value = JSON.parse(event.content).message as Record<string, unknown>;
        if (value.type === 'setup') await new Promise(resolve => setTimeout(resolve, 20));
        sent.push(value);
      },
      onMessage: (fn: typeof onMessage) => { onMessage = fn; },
    }),
    onPeerLeave: () => {}, leave: async () => {},
  })) as any;
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', factory, {} as any, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  network.onDecision?.({ seq: 0, prompt: fingerprint(prompt), response: null });
  const request = encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' });
  onMessage?.(request, 'viewer');
  network.onDecision?.({ seq: 1, prompt: fingerprint(prompt), response: null });
  await new Promise(resolve => setTimeout(resolve, 60));
  assert.deepEqual(sent.map(m => m.type), ['setup', 'history', 'decision']);
  assert.deepEqual((sent[1].packets as DecisionPacket[]).map(p => p.seq), [0]);
  assert.equal((sent[2].packet as DecisionPacket).seq, 1);
  host.close();
});

test('watch-host chunks replay history by UTF-8 bytes and drops a viewer when a signed snapshot cannot fit', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const messages: { type: string; packetCount?: number; lineCount?: number; bytes: number }[] = [];
  let onMessage: ((raw: unknown, peer: string) => void) | undefined;
  const factory = (() => ({
    makeAction: () => ({
      send: async (raw: string) => {
        const envelope = decode(raw) as Record<string, unknown>;
        const event = envelope.event as ReturnType<typeof identity.sign>;
        const message = decode(event.content) as { message: Record<string, unknown> };
        messages.push({ type: String(message.message.type), packetCount: Array.isArray(message.message.packets) ? message.message.packets.length : undefined, lineCount: Array.isArray(message.message.lines) ? message.message.lines.length : undefined, bytes: new TextEncoder().encode(raw).byteLength });
      },
      onMessage: (fn: typeof onMessage) => { onMessage = fn; },
    }),
    onPeerLeave: () => {}, leave: async () => {},
  })) as any;
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', factory, {} as any, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  // Maximum-length quotes and backslashes expand when JSON-escaped; chat catch-up must also be chunked.
  for (let line = 0; line < 50; line++) host.chat((line % 2) as 0 | 1, '"'.repeat(170) + '\\'.repeat(180));
  // Synthetic large counter arrays exercise the transport's byte bound, not OCGCore legality.
  for (let seq = 0; seq < 12; seq++) network.onDecision?.({ seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters: Array(1700).fill(1) } as any });
  onMessage?.(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'viewer');
  await new Promise(resolve => setTimeout(resolve, 30));
  const chatlog = messages.filter(message => message.type === 'chatlog');
  assert.ok(chatlog.length > 1, 'large escaped chat logs are split into safe chunks');
  assert.equal(chatlog.reduce((sum, message) => sum + (message.lineCount ?? 0), 0), 50, 'no chat lines are lost while chunking');
  assert.ok(chatlog.every(message => message.bytes <= 28 * 1024));
  const history = messages.filter(message => message.type === 'history');
  assert.ok(history.length > 1, 'large history is split into multiple wire messages');
  assert.ok(history.every(message => message.bytes <= 28 * 1024), 'signed wire envelopes remain below Trystero receive limit');
  assert.equal(history.reduce((sum, message) => sum + (message.packetCount ?? 0), 0), 12, 'all decisions are retained across chunks');
  host.close();

  const overflowMessages: string[] = [];
  let onOverflowMessage: ((raw: unknown, peer: string) => void) | undefined;
  const overflowFactory = (() => ({
    makeAction: () => ({ send: async (raw: string) => { overflowMessages.push(raw); }, onMessage: (fn: typeof onOverflowMessage) => { onOverflowMessage = fn; } }),
    onPeerLeave: () => {}, leave: async () => {},
  })) as any;
  const overflowHost = new WatchHost('ABCDEFGH2345', overflowFactory, {} as any, identity.sign);
  overflowHost.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, new Lockstep(seed, async () => {}));
  overflowHost.chat(0, 'x'.repeat(30000));
  onOverflowMessage?.(encode({ type: 'watch', revision: 'test', challenge: 'ffeeddccbbaa99887766554433221100' }), 'oversized-viewer');
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(overflowHost.spectators, 0, 'a viewer is removed instead of being left with a partial history');
  const refusal = decode(((decode(overflowMessages.at(-1)!) as { event: { content: string } }).event).content) as { message: { reason: string } };
  assert.equal(refusal.message.reason, 'sync-overflow', 'the partial-history failure is reported to the viewer');
  overflowHost.close();

  const capMessages: Record<string, unknown>[] = [];
  let onCapMessage: ((raw: unknown, peer: string) => void) | undefined;
  const capFactory = (() => ({
    makeAction: () => ({ send: async (raw: string) => { const envelope = decode(raw) as Record<string, unknown>; capMessages.push((decode((envelope.event as { content: string }).content) as { message: Record<string, unknown> }).message); }, onMessage: (fn: typeof onCapMessage) => { onCapMessage = fn; } }),
    onPeerLeave: () => {}, leave: async () => {},
  })) as any;
  const cappedHost = new WatchHost('ABCDEFGH2345', capFactory, {} as any, identity.sign);
  const cappedNetwork = new Lockstep(seed, async () => {});
  cappedHost.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, cappedNetwork);
  for (let seq = 0; seq <= 10000; seq++) cappedNetwork.onDecision?.({ seq, prompt: fingerprint(prompt), response: null });
  onCapMessage?.(encode({ type: 'watch', revision: 'test', challenge: '11223344556677889900aabbccddeeff' }), 'late-viewer');
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(capMessages.at(-1)?.reason, 'sync-overflow', 'the host refuses late replay after its bounded history cap');
  assert.equal(cappedHost.spectators, 0);
  cappedHost.close();
});

test('watch-host retains an authenticated challenge that arrives before the first setup', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const sent: Record<string, unknown>[] = [];
  let onMessage: ((raw: unknown, peer: string) => void) | undefined;
  const factory = (() => ({
    makeAction: () => ({
      send: async (raw: string) => {
        const envelope = decode(raw) as Record<string, unknown>;
        const event = envelope.event as ReturnType<typeof identity.sign>;
        assert.equal(verifyEvent(event), true);
        sent.push(decode(event.content).message as Record<string, unknown>);
      },
      onMessage: (fn: typeof onMessage) => { onMessage = fn; },
    }),
    onPeerLeave: () => {}, leave: async () => {},
  })) as any;
  const host = new WatchHost('ABCDEFGH2345', factory, {} as any, identity.sign);
  onMessage?.(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'early-viewer');
  assert.equal(host.spectators, 1);
  const network = new Lockstep(seed, async () => {});
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(sent[0].type, 'setup');
  assert.equal(sent[0].challenge, '00112233445566778899aabbccddeeff');
  host.close();
});

test('private room reserves the first peer before sending its deck hello', async () => {
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  const sent: { target: string; message: Record<string, unknown> }[] = [];
  let onJoin: ((context: { peerId: string }) => void) | undefined;
  const factory = (() => ({
    makeAction: () => ({
      send: async (raw: string, { target }: { target: string }) => { sent.push({ target, message: decode(raw) as Record<string, unknown> }); },
      onMessage: () => {},
    }),
    onPeerJoin: (fn: typeof onJoin) => { onJoin = fn; },
    onPeerLeave: () => {}, onError: () => {}, leave: async () => {},
  })) as any;
  const hello = { type: 'hello' as const, protocol: PROTOCOL, host: true, name: 'A', deck: OPPONENTS[0].deck, revision: 'test', ready: false };
  const room = new PrivateRoom('ABCDEFGH2345', hello, factory);
  try {
    onJoin?.({ peerId: 'first-peer' });
    onJoin?.({ peerId: 'second-peer' });
    assert.deepEqual(sent.filter(item => item.message.type === 'hello').map(item => item.target), ['first-peer']);
    assert.ok(sent.find(item => item.message.type === 'hello')?.message.deck, 'the first peer receives the normal hello');
  } finally { await room.leave(); }
});

test('private room rejects a repeated hello that mutates the locked deck', async () => {
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  const endpoints: { message?: (data: string, context: { peerId: string }) => unknown; joined?: (context: { peerId: string }) => void }[] = [{}, {}];
  const factory = (side: number) => (() => ({
    makeAction: () => ({
      send: async (data: string) => { queueMicrotask(() => endpoints[1 - side].message?.(data, { peerId: String(side) })); },
      onMessage: (fn: typeof endpoints[number]['message']) => { endpoints[side].message = fn; },
    }),
    onPeerJoin: (fn: typeof endpoints[number]['joined']) => { endpoints[side].joined = fn; },
    onPeerLeave: () => {}, onError: () => {}, leave: async () => {},
  })) as any;
  const hello = { type: 'hello' as const, protocol: PROTOCOL, name: 'A', deck: OPPONENTS[0].deck, revision: 'test', ready: false };
  const host = new PrivateRoom('ABCDEFGH2345', { ...hello, host: true }, factory(0));
  const guest = new PrivateRoom('ABCDEFGH2345', { ...hello, name: 'B', host: false }, factory(1));
  try {
    endpoints[0].joined!({ peerId: '1' }); endpoints[1].joined!({ peerId: '0' });
    await new Promise(resolve => setTimeout(resolve, 20));
    const mutated = { ...hello, name: 'B', host: false, deck: OPPONENTS[2].deck };
    endpoints[0].message?.(encode(mutated), { peerId: '1' });
    assert.match(host.error, /changed duel setup/i);
  } finally { await host.leave(); await guest.leave(); }
});

test('two mirrored OCGCore clients agree on draws, summons, and result', { timeout: 30000 }, async () => {
  const bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString());
  const [coreA, coreB] = await Promise.all([createCore({ sync: true }), createCore({ sync: true })]);
  const id = (name: string) => CARDS.find(c => c.name === name)!.id;
  const deckA = { main: Array(20).fill(id('Blue-Eyes White Dragon')).concat(Array(20).fill(id('Battle Ox'))), extra: [] };
  const deckB = { main: Array(20).fill(id('Summoned Skull')).concat(Array(20).fill(id('Mystical Elf'))), extra: [] };
  let a!: Lockstep, b!: Lockstep;
  a = new Lockstep(seed, async packet => { b.receive(decode(encode(packet)) as DecisionPacket); }, 5000);
  b = new Lockstep(seed, async packet => { a.receive(decode(encode(packet)) as DecisionPacket); }, 5000);
  const events: UIEvent[][] = [[], []];
  const ask = async (p: Prompt) => {
    if (p.t === 'main') return p.actions.find(action => action.a === 'summon' && !action.tributes)
      ?? p.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (p.t === 'chain') return null;
    if (p.t === 'select') return p.cards.slice(0, p.min);
    if (p.t === 'zones') return p.zones.slice(0, p.count).map((_zone, index) => index);
    if (p.t === 'yesno') return false;
    if (p.t === 'option') return 0;
    if (p.t === 'position') return 'atk';
    return SURRENDER;
  };
  const left = new OcgDuel([deckA, deckB], ['A', 'B'], ask, e => { events[0].push(e); }, 8000, 0, 0);
  const right = new OcgDuel([deckB, deckA], ['B', 'A'], ask, e => { events[1].push(e); }, 8000, 0, 0);
  await Promise.all([left.run(coreA, bundle, undefined, 0, a), right.run(coreB, bundle, undefined, 1, b)]);
  assert.ok(events[0].some(e => e.t === 'summon'));
  const endA = events[0].find(e => e.t === 'end'), endB = events[1].find(e => e.t === 'end');
  assert.ok(endA && endB);
  assert.equal(endA.winner, 1 - endB.winner);
  assert.equal(left.turn, right.turn);
  assert.equal(left.players[0].deck.length, right.players[1].deck.length);
  const field = (duel: OcgDuel, side: 0 | 1) => duel.players[side].m.map(c => c && [c.def.name, c.pos]);
  assert.deepEqual(field(left, 0), field(right, 1));
  assert.deepEqual(field(left, 1), field(right, 0));
  assert.deepEqual(left.players[0].gy.map(c => c.def.name), right.players[1].gy.map(c => c.def.name));
  assert.equal(events[0].filter(e => e.t === 'draw').length, events[1].filter(e => e.t === 'draw').length);
});

test('private room handshake requires both players ready and delivers decisions', async () => {
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  const endpoints: { message?: (data: string, context: { peerId: string }) => unknown; joined?: (context: { peerId: string }) => void }[] = [{}, {}];
  const factory = (side: number) => (() => ({
    makeAction: () => ({
      send: async (data: string) => { queueMicrotask(() => endpoints[1 - side].message?.(data, { peerId: String(side) })); },
      onMessage: (fn: typeof endpoints[number]['message']) => { endpoints[side].message = fn; },
    }),
    onPeerJoin: (fn: typeof endpoints[number]['joined']) => { endpoints[side].joined = fn; },
    onPeerLeave: () => {}, onError: () => {}, leave: async () => {},
  })) as any;
  const hello = { type: 'hello' as const, protocol: PROTOCOL, name: 'A', deck: OPPONENTS[0].deck, revision: 'test', ready: false };
  const host = new PrivateRoom('ABCDEFGH2345', { ...hello, host: true, account: '111' }, factory(0));
  const guest = new PrivateRoom('ABCDEFGH2345', { ...hello, name: 'B', host: false }, factory(1));
  const started: any[] = [];
  host.onStart = m => { started[0] = m; };
  guest.onStart = m => { started[1] = m; };
  const flush = () => new Promise(r => setTimeout(r, 10));
  try {
    endpoints[0].joined!({ peerId: '1' }); endpoints[1].joined!({ peerId: '0' });
    await flush();
    assert.equal(host.opponent?.name, 'B');
    await guest.setReady();
    await flush();
    assert.equal(started.length, 0);
    await host.setReady();
    await flush();
    assert.ok(started[0] && started[1]);
    assert.equal(started[0].first, 1 - started[1].first);
    assert.deepEqual(started[0].network.seed, started[1].network.seed);
    // the host is signed in, the guest is not: only the guest learns an opponent account, so neither duel is counted
    assert.equal(started[1].opponentAccount, '111');
    assert.equal(started[0].opponentAccount, undefined);
    assert.equal(started[0].account, '111');
    const response = { type: R.SELECT_YESNO, yes: false } as const;
    const waiting = guest.network!.exchange(prompt, false, async () => undefined);
    await host.network!.exchange(prompt, true, async () => response);
    assert.deepEqual(await waiting, response);
    // Forfeit ends the duel but keeps the room, so both players can rematch with a fresh seed.
    let ended = '';
    guest.onEnd = (reason, value) => { ended = value ? reason : ''; };
    await host.forfeit(); await flush();
    assert.equal(ended, 'Your opponent surrendered.');
    assert.equal(guest.rematchState.open, true);
    const firstSeed = started[0].network.seed;
    started.length = 0;
    await guest.requestRematch(); await flush();
    assert.equal(started.length, 0);
    assert.deepEqual(host.rematchState, { mine: false, theirs: true, open: true });
    await host.requestRematch(); await flush();
    assert.ok(started[0] && started[1], 'both sides restart');
    assert.deepEqual(started[0].network.seed, started[1].network.seed);
    assert.notDeepEqual(started[0].network.seed, firstSeed);
    assert.equal(started[0].first, 1 - started[1].first);
    let surrendered = false;
    guest.onEnd = (_, value) => { surrendered = value; };
    await host.leave(true); await flush();
    assert.equal(surrendered, true);
    assert.equal(guest.rematchState.open, false);
  } finally { await host.leave(); await guest.leave(); }
});

test('private-room connection and handshake timers enforce their documented lifecycle', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  const hello = { type: 'hello' as const, protocol: PROTOCOL, name: 'Timer Host', deck: OPPONENTS[0].deck, revision: 'timer-test', ready: false };

  let waitingLeaves = 0;
  const waitingFactory = (() => ({
    makeAction: () => ({ send: async () => {}, onMessage: () => {} }),
    onPeerJoin: () => {}, onPeerLeave: () => {}, onError: () => {},
    leave: async () => { waitingLeaves++; },
  })) as unknown as typeof joinRoom;
  const waiting = new PrivateRoom('ABCDEFGH2350', { ...hello, host: true }, waitingFactory);
  let waitingChanges = 0;
  let waitingEnds = 0;
  waiting.onChange = () => { waitingChanges++; };
  waiting.onEnd = () => { waitingEnds++; };
  t.mock.timers.tick(29999);
  assert.equal(waitingChanges, 0, 'the connection warning must not fire before 30 seconds');
  t.mock.timers.tick(1);
  assert.match(waiting.error, /Still waiting/);
  assert.equal(waitingChanges, 1);
  assert.equal(waitingLeaves, 0, 'the 30-second waiting warning must not silently close the room');
  assert.equal(waitingEnds, 0, 'the waiting warning is not a duel end');
  await waiting.leave();
  assert.equal(waitingLeaves, 1);

  const endpoints: { message?: (raw: string, context: { peerId: string }) => void; joined?: (context: { peerId: string }) => void }[] = [{}, {}];
  const leaves = [0, 0];
  const pairedFactory = (side: number) => (() => ({
    makeAction: () => ({
      send: async (raw: string) => {
        const message = decode(raw) as { type?: string };
        if (message.type === 'ack') return;
        queueMicrotask(() => endpoints[1 - side].message?.(raw, { peerId: String(side) }));
      },
      onMessage: (handler: typeof endpoints[number]['message']) => { endpoints[side].message = handler; },
    }),
    onPeerJoin: (handler: typeof endpoints[number]['joined']) => { endpoints[side].joined = handler; },
    onPeerLeave: () => {}, onError: () => {},
    leave: async () => { leaves[side]++; },
  })) as unknown as typeof joinRoom;
  const host = new PrivateRoom('ABCDEFGH2351', { ...hello, host: true }, pairedFactory(0));
  const guest = new PrivateRoom('ABCDEFGH2351', { ...hello, name: 'Timer Guest', host: false }, pairedFactory(1));
  let hostEnds = 0;
  host.onEnd = () => { hostEnds++; };
  try {
    endpoints[0].joined?.({ peerId: '1' });
    endpoints[1].joined?.({ peerId: '0' });
    await Promise.resolve();
    await Promise.resolve();
    await guest.setReady();
    await host.setReady();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(host.hasStarted, false, 'host must await the peer acknowledgement');
    t.mock.timers.tick(19999);
    assert.equal(host.error, '', 'the handshake must remain pending before its deadline');
    t.mock.timers.tick(1);
    assert.match(host.error, /did not acknowledge the duel/);
    assert.equal(hostEnds, 1, 'handshake failure must notify the end once');
    assert.equal(leaves[0], 1, 'handshake failure must close the host room');
  } finally {
    await host.leave();
    await guest.leave();
  }
});

test('private-room rematch handshake timeout closes the room exactly once', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  const endpoints: { message?: (raw: string, context: { peerId: string }) => void; joined?: (context: { peerId: string }) => void }[] = [{}, {}];
  const leaves = [0, 0];
  let suppressGuestAck = false;
  const factory = (side: number) => (() => ({
    makeAction: () => ({
      send: async (raw: string) => {
        const message = decode(raw) as { type?: string };
        if (side === 1 && message.type === 'ack' && suppressGuestAck) return;
        queueMicrotask(() => endpoints[1 - side].message?.(raw, { peerId: String(side) }));
      },
      onMessage: (handler: typeof endpoints[number]['message']) => { endpoints[side].message = handler; },
    }),
    onPeerJoin: (handler: typeof endpoints[number]['joined']) => { endpoints[side].joined = handler; },
    onPeerLeave: () => {}, onError: () => {},
    leave: async () => { leaves[side]++; },
  })) as unknown as typeof joinRoom;
  const hello = { type: 'hello' as const, protocol: PROTOCOL, name: 'Rematch Host', deck: OPPONENTS[0].deck, revision: 'rematch-timeout-test', ready: false };
  const host = new PrivateRoom('ABCDEFGH2352', { ...hello, host: true }, factory(0));
  const guest = new PrivateRoom('ABCDEFGH2352', { ...hello, name: 'Rematch Guest', host: false }, factory(1));
  let hostStarts = 0;
  let guestStarts = 0;
  let hostEnds = 0;
  host.onStart = () => { hostStarts++; };
  guest.onStart = () => { guestStarts++; };
  host.onEnd = () => { hostEnds++; };
  const flushMessages = async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  };
  try {
    endpoints[0].joined?.({ peerId: '1' });
    endpoints[1].joined?.({ peerId: '0' });
    await flushMessages();
    await guest.setReady();
    await host.setReady();
    await flushMessages();
    assert.equal(hostStarts, 1, 'the initial duel handshake must complete normally');
    assert.equal(guestStarts, 1, 'both peers must enter the initial duel');

    await guest.requestRematch();
    await flushMessages();
    suppressGuestAck = true;
    await host.requestRematch();
    await flushMessages();
    assert.equal(hostStarts, 1, 'the host must wait for the rematch acknowledgement');
    assert.equal(guestStarts, 2, 'the guest receives the rematch start but its acknowledgement is suppressed');
    assert.equal(host.hasStarted, false, 'the host must remain pending while the rematch acknowledgement is suppressed');

    t.mock.timers.tick(19999);
    assert.equal(host.error, '', 'the rematch handshake must remain pending before 20 seconds');
    t.mock.timers.tick(1);
    assert.match(host.error, /did not acknowledge the rematch/);
    assert.equal(hostEnds, 1, 'rematch timeout must notify the end exactly once');
    assert.equal(leaves[0], 1, 'rematch timeout must close the host room');
    await host.leave();
    assert.equal(leaves[0], 1, 'leave after timeout must remain idempotent');
  } finally {
    await host.leave();
    await guest.leave();
  }
});

test('private-room disconnect aborts the pending exchange and closes the room exactly once', async () => {
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  const endpoints: { message?: (data: string, context: { peerId: string }) => unknown; joined?: (context: { peerId: string }) => void; left?: (context: { peerId: string }) => void }[] = [{}, {}];
  const leaves = [0, 0];
  const sent = [0, 0];
  const factory = (side: number) => (() => ({
    makeAction: () => ({
      send: async (data: string) => {
        sent[side]++;
        queueMicrotask(() => endpoints[1 - side].message?.(data, { peerId: String(side) }));
      },
      onMessage: (fn: typeof endpoints[number]['message']) => { endpoints[side].message = fn; },
    }),
    onPeerJoin: (fn: typeof endpoints[number]['joined']) => { endpoints[side].joined = fn; },
    onPeerLeave: (fn: typeof endpoints[number]['left']) => { endpoints[side].left = fn; },
    onError: () => {}, leave: async () => { leaves[side]++; },
  })) as any;
  const hello = { type: 'hello' as const, protocol: PROTOCOL, name: 'A', deck: OPPONENTS[0].deck, revision: 'test', ready: false };
  const host = new PrivateRoom('ABCDEFGH2345', { ...hello, host: true }, factory(0));
  const guest = new PrivateRoom('ABCDEFGH2345', { ...hello, name: 'B', host: false }, factory(1));
  try {
    endpoints[0].joined!({ peerId: '1' }); endpoints[1].joined!({ peerId: '0' });
    await new Promise(resolve => setTimeout(resolve, 20));
    await host.setReady(); await guest.setReady();
    await new Promise(resolve => setTimeout(resolve, 20));
    assert.ok(host.network && guest.network, 'the duel handshake reaches its started state');
    let ended = 0;
    host.onEnd = (reason, won) => { assert.match(reason, /left the room|disconnected/i); assert.equal(won, true); ended++; };
    const pending = host.network!.exchange(prompt, false, async () => undefined);
    endpoints[0].message?.(encode({ type: 'leave', surrender: false, timeout: false }), { peerId: '1' });
    endpoints[0].left!({ peerId: '1' });
    await assert.rejects(pending, /left the room|disconnected/i);
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(ended, 1);
    assert.equal(leaves[0], 1);
    const before = sent[0];
    endpoints[0].joined!({ peerId: 'replacement-peer' });
    assert.equal(sent[0], before, 'a replacement peer cannot inherit the old duel state');
    await host.leave();
    assert.equal(leaves[0], 1, 'leave after disconnect is idempotent');
    await guest.leave(); await guest.leave();
    assert.equal(leaves[1], 1, 'local room leave is idempotent');
  } finally { await host.leave(); await guest.leave(); }
});

test('private-room forfeit followed by peer departure notifies the end callback once', async () => {
  const { PrivateRoom } = await import('../../src/multiplayer/client');
  const { PROTOCOL } = await import('../../src/multiplayer/protocol');
  let onMessage: ((data: string, context: { peerId: string }) => unknown) | undefined;
  let onJoin: ((context: { peerId: string }) => void) | undefined;
  let onLeave: ((context: { peerId: string }) => void) | undefined;
  let leaveCalls = 0;
  const factory = (() => ({
    makeAction: () => ({ send: async () => {}, onMessage: (fn: typeof onMessage) => { onMessage = fn; } }),
    onPeerJoin: (fn: typeof onJoin) => { onJoin = fn; },
    onPeerLeave: (fn: typeof onLeave) => { onLeave = fn; },
    onError: () => {}, leave: async () => { leaveCalls++; },
  })) as any;
  const hello = { type: 'hello' as const, protocol: PROTOCOL, host: true, name: 'A', deck: OPPONENTS[0].deck, revision: 'test', ready: false };
  const room = new PrivateRoom('ABCDEFGH2345', hello, factory);
  let ended = 0;
  const watchEnds: unknown[][] = [];
  (room as any).watch = { end: (...args: unknown[]) => watchEnds.push(args), close: () => {} };
  room.onEnd = () => { ended++; };
  try {
    onJoin?.({ peerId: 'guest-peer' });
    onMessage?.(encode({ ...hello, host: false, name: 'B' }), { peerId: 'guest-peer' });
    onMessage?.(encode({ type: 'forfeit', timeout: false }), { peerId: 'guest-peer' });
    onLeave?.({ peerId: 'guest-peer' });
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(ended, 1);
    assert.equal(watchEnds.length, 1, 'forfeit followed by peer leave broadcasts only one spectator end event');
    assert.deepEqual(watchEnds[0], [1, 'surrender']);
    assert.equal(leaveCalls, 1);
  } finally { await room.leave(); }
});

test('duel clock only runs for the side being waited on', () => {
  let now = 0;
  const clock = new DuelClock(1000, () => now);
  clock.start(0); now = 300;
  assert.equal(clock.remaining(0), 700);
  assert.equal(clock.remaining(1), 1000);
  clock.start(1); now = 500;
  assert.equal(clock.remaining(0), 700);
  assert.equal(clock.remaining(1), 800);
  clock.stop(); now = 5000;
  assert.equal(clock.remaining(1), 800);
  clock.start(0); now = 9000;
  assert.equal(clock.remaining(0), 0);
  assert.equal(clock.active, 0);
});

test('chat GIFs only accept ids from the built-in library', async () => {
  const { GIF_IDS } = await import('../../src/multiplayer/gifs');
  const known = [...GIF_IDS][0];
  assert.ok(GIF_IDS.size > 50);
  assert.ok(GIF_IDS.has(known));
  assert.ok(!GIF_IDS.has('notInTheLibrary123'));
  assert.ok([...GIF_IDS].every(id => /^[A-Za-z0-9]{5,40}$/.test(id)));
});

test('chat GIF messages only resolve to the GIPHY library or static.klipy.com', async () => {
  const { gifSrc, GIF_IDS } = await import('../../src/multiplayer/gifs');
  const id = [...GIF_IDS][0];
  assert.equal(gifSrc(`gif:${id}`), `https://media.giphy.com/media/${id}/200w.gif`);
  const path = 'ii/8ce8357c78ea940b9c2015daf05ce1a5/c3/5c/djs9fq6i.gif';
  assert.equal(gifSrc(`klipy:${path}`), `https://static.klipy.com/${path}`);
  for (const bad of ['gif:notInTheLibrary123', 'klipy:../../evil.gif', 'klipy://evil.example/x.gif', `klipy:${path}?y=1`, 'klipy:ii/../../../../evil.gif',
    'klipy:ii/8ce8357c78ea940b9c2015daf05ce1a5/c3/5c/a/b.gif', 'klipy:ii/8ce8357c78ea940b9c2015daf05ce1a5/c3/5c/x.png', `tenor:${path}`, 'hello']) assert.equal(gifSrc(bad), null, bad);
});

test('lobby profiles only accept a known avatar and a two-letter country', async () => {
  const { cleanSeed, cleanCountry, avatarURL, avatarFor, flagCode, flagEmoji, AVATAR_COUNT } = await import('../../src/multiplayer/profile');
  assert.equal(cleanSeed('1'), '1');
  assert.equal(cleanSeed(String(AVATAR_COUNT)), String(AVATAR_COUNT));
  for (const bad of ['', '0', '007', String(AVATAR_COUNT + 1), '12a', '../1', 'ovwm1w9s', 42]) assert.equal(cleanSeed(bad), undefined, String(bad));
  assert.equal(avatarFor('12', 'Kaiba'), '12');
  assert.equal(avatarFor(undefined, 'Kaiba'), avatarFor('../evil', 'Kaiba'));
  assert.ok(cleanSeed(avatarFor(undefined, 'Kaiba')));
  assert.equal(cleanCountry('TN'), 'TN');
  for (const bad of ['tn', 'TUN', 'T', '../', null]) assert.equal(cleanCountry(bad), undefined, String(bad));
  assert.equal(avatarURL('12'), 'https://ygopro.online/assets/profile/Avatars/12.jpg');
  assert.equal(flagCode('IL'), 'PS');
  assert.equal(flagEmoji('TN'), '🇹🇳');
  assert.equal(flagEmoji('IL'), '🇵🇸');
});

test('a disconnect or surrender ends the duel without counting as a bug; a sync failure is still one', async () => {
  const seed: DuelNetwork['seed'] = ['1', '2', '3', '4'];
  const ended = new Lockstep(seed, async () => {});
  ended.abort('Your opponent disconnected.');
  const broken = new Lockstep(seed, async () => {});
  broken.abort('Duel synchronization failed.', true);
  const failureOf = (network: Lockstep) => network.exchange({} as never, false, async () => undefined).catch((error: Error) => error);
  assert.equal((await failureOf(ended) as Error).name, DUEL_ENDED);
  assert.equal((await failureOf(broken) as Error).name, 'Error');
});

test('spectators replay the duel exactly, live or joining after the start, and see both hands', { timeout: 60000 }, async () => {
  const { WatchHost, Spectator } = await import('../../src/multiplayer/spectate');
  const bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString());
  const cores = await Promise.all([0, 1, 2, 3].map(() => createCore({ sync: true })));
  // legal decks: a spectator only accepts duels the lobby could have started
  const [deckA, deckB] = [OPPONENTS[0].deck, OPPONENTS[2].deck];
  // an in-memory watch room: every peer hears joins, and messages go to the peers they target
  const peers = new Map<string, { message?: (data: string, ctx: { peerId: string }) => void; joined?: (ctx: { peerId: string }) => void }>();
  const factory = (me: string) => (() => {
    const self: { message?: (data: string, ctx: { peerId: string }) => void; joined?: (ctx: { peerId: string }) => void } = {};
    peers.set(me, self);
    queueMicrotask(() => { for (const [other, peer] of peers) if (other !== me) { peer.joined?.({ peerId: me }); self.joined?.({ peerId: other }); } });
    return {
      makeAction: () => ({
        send: async (data: string, { target }: { target: string | string[] }) => {
          for (const to of [target].flat()) queueMicrotask(() => peers.get(to)?.message?.(data, { peerId: me }));
        },
        onMessage: (fn: typeof self.message) => { self.message = fn; },
      }),
      onPeerJoin: (fn: typeof self.joined) => { self.joined = fn; },
      onPeerLeave: () => {}, leave: async () => { peers.delete(me); },
    };
  }) as any;
  let a!: Lockstep, b!: Lockstep;
  a = new Lockstep(seed, async packet => { b.receive(decode(encode(packet)) as DecisionPacket); }, 5000);
  b = new Lockstep(seed, async packet => { a.receive(decode(encode(packet)) as DecisionPacket); }, 5000);
  const identity = testWatchIdentity();
  const host = new WatchHost('ABCDEFGH2345', factory('host'), {} as any, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [deckA, deckB], first: 0, seed }, a);
  const measuredPackets = { count: 0, totalUtf8Bytes: 0, maxUtf8Bytes: 0 };
  const hostDecision = a.onDecision;
  a.onDecision = packet => {
    const bytes = new TextEncoder().encode(encode(packet)).byteLength;
    measuredPackets.count++;
    measuredPackets.totalUtf8Bytes += bytes;
    measuredPackets.maxUtf8Bytes = Math.max(measuredPackets.maxUtf8Bytes, bytes);
    hostDecision?.(packet);
  };
  const ask = async (p: Prompt) => {
    if (p.t === 'main') return p.actions.find(action => action.a === 'summon' && !action.tributes)
      ?? p.actions.find(action => action.a === 'phase' && action.to === 'EP');
    if (p.t === 'chain') return null;
    if (p.t === 'select') return p.cards.slice(0, p.min);
    if (p.t === 'zones') return p.zones.slice(0, p.count).map((_zone, index) => index);
    if (p.t === 'yesno') return false;
    if (p.t === 'option') return 0;
    if (p.t === 'position') return 'atk';
    return SURRENDER;
  };
  const watch = (name: string, core: Awaited<ReturnType<typeof createCore>>) => new Promise<{ duel: OcgDuel; events: UIEvent[]; chat: string[] }>((resolve, reject) => {
    const viewer = new Spectator('ABCDEFGH2345', 'test', identity.pubkey, factory(name), {} as any);
    viewer.onError = message => reject(new Error(message));
    viewer.onSetup = (setup, network) => {
      const events: UIEvent[] = [];
      const duel = new OcgDuel(setup.decks, setup.names, null, e => { events.push(e); }, 8000, 0, 0);
      duel.revealAll = true;
      duel.run(core, bundle, undefined, setup.first, network).then(() => {
        const chat = viewer.chat.map(line => `${line.name}: ${line.text}`);
        viewer.close(); resolve({ duel, events, chat });
      }, reject);
    };
  });
  const live = watch('live', cores[2]);
  // the players' chat reaches spectators, the guest's lines as side 1
  await new Promise(r => setTimeout(r, 20));
  host.chat(1, 'good luck!');
  const leftEvents: UIEvent[] = [];
  const left = new OcgDuel([deckA, deckB], ['A', 'B'], ask, event => { leftEvents.push(event); }, 8000, 0, 0);
  const right = new OcgDuel([deckB, deckA], ['B', 'A'], ask, () => {}, 8000, 0, 0);
  await Promise.all([left.run(cores[0], bundle, undefined, 0, a), right.run(cores[1], bundle, undefined, 1, b)]);
  assert.ok(measuredPackets.count > 0, 'the real OCGCore duel must emit measured host decisions');
  assert.ok(measuredPackets.maxUtf8Bytes > 0, 'decision payload byte measurement must be non-zero');
  const measurement = {
    schema_version: 1,
    scope: 'one deterministic real OCGCore WASM duel; in-memory transport harness, not a live network test',
    turns: left.turn,
    decision_packets: measuredPackets.count,
    total_utf8_bytes: measuredPackets.totalUtf8Bytes,
    max_packet_utf8_bytes: measuredPackets.maxUtf8Bytes,
    mean_packet_utf8_bytes: Number((measuredPackets.totalUtf8Bytes / measuredPackets.count).toFixed(2)),
    seed,
  };
  mkdirSync('reports', { recursive: true });
  writeFileSync('reports/spectator-memory-measurement.json', JSON.stringify(measurement, null, 2) + '\n');
  console.log('[spectator-memory-measurement]', JSON.stringify(measurement));
  // a second spectator arrives after the last decision: the history brings it to the same end
  const late = watch('late', cores[3]);
  for (const { duel, events, chat } of await Promise.all([live, late])) {
    assert.deepEqual(chat, ['B: good luck!'], 'live, or from the chat kept for late spectators');
    assert.ok(events.some(e => e.t === 'end'), 'the replay reaches the end');
    assert.deepEqual(events.map(event => event.t), leftEvents.map(event => event.t),
      'live and late spectators reproduce the host OCGCore event sequence through WIN');
    const terminalTrace = (items: UIEvent[]) => items.flatMap(event => {
      switch (event.t) {
        case 'activate': return [[event.t, event.card.def.id, event.link, event.player]];
        case 'resolve': return [[event.t, event.card.def.id, event.link, event.negated, event.disabled ?? false]];
        case 'chainTargets': return [[event.t, event.cards.map(card => card.def.id)]];
        case 'log': return [[event.t, event.text]];
        case 'end': return [[event.t, event.winner, event.reason]];
        default: return [];
      }
    });
    assert.deepEqual(terminalTrace(events), terminalTrace(leftEvents),
      'activation, resolution, target, log and terminal result details survive deterministic replay');
    assert.equal(duel.turn, left.turn);
    for (const side of [0, 1] as const) {
      assert.deepEqual(duel.players[side].m.map(c => c && [c.def.name, c.pos]), left.players[side].m.map(c => c && [c.def.name, c.pos]));
      assert.deepEqual(duel.players[side].gy.map(c => c.def.name), left.players[side].gy.map(c => c.def.name));
      assert.equal(duel.players[side].lp, left.players[side].lp);
    }
    // both hands are known to the spectator, card by card
    assert.deepEqual(duel.players[0].hand.map(c => c.def.name).sort(), left.players[0].hand.map(c => c.def.name).sort());
    assert.deepEqual(duel.players[1].hand.map(c => c.def.name).sort(), right.players[0].hand.map(c => c.def.name).sort());
    assert.ok(duel.players[1].hand.every(c => c.def.id), "the guest's hand is face-up to the spectator");
  }
  // a long duel: the late spectator's history came in several messages
  assert.ok(left.turn > 10);
  host.close();
});


test('spectator replay orders out-of-order packets, ignores exact duplicates and rejects conflicting duplicates', async () => {
  const { SpectatorNetwork } = await import('../../src/multiplayer/spectate');
  const packet = (seq: number): DecisionPacket => ({ seq, prompt: fingerprint(prompt), response: null });
  const replay = new SpectatorNetwork(seed);

  replay.receive(packet(1));
  replay.receive(packet(1));
  assert.equal(replay.backlog, 2, 'an identical duplicate does not create another queued decision');
  replay.receive(packet(0));
  assert.equal(await replay.exchange(prompt), undefined, 'the missing earlier sequence is replayed first');
  assert.equal(await replay.exchange(prompt), undefined, 'the later out-of-order packet is replayed second');
  assert.equal(replay.backlog, 0);

  const conflicting = new SpectatorNetwork(seed);
  conflicting.receive(packet(0));
  conflicting.receive({ seq: 0, prompt: '0000000000000000', response: null });
  const failure = await conflicting.exchange(prompt).catch((error: Error) => error);
  assert.ok(failure instanceof Error);
  assert.match(failure.message, /conflicting decisions/i,
    'the same sequence with different signed decision content fails closed');
});


test('spectator waits for a missing sequence and resumes without skipping the gap', async () => {
  const { SpectatorNetwork } = await import('../../src/multiplayer/spectate');
  const packet = (seq: number): DecisionPacket => ({ seq, prompt: fingerprint(prompt), response: null });
  const replay = new SpectatorNetwork(seed);
  const first = replay.exchange(prompt);
  replay.receive(packet(1));
  assert.equal(replay.backlog, 2, 'the later packet is buffered while sequence zero is still missing');
  replay.receive(packet(0));
  assert.equal(await first, undefined, 'arrival of the missing sequence resolves the waiting exchange');
  assert.equal(await replay.exchange(prompt), undefined, 'the buffered later decision follows without being skipped');
  assert.equal(replay.backlog, 0);
});



test('watch-host stops catch-up snapshot delivery when a viewer disconnects during setup', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const sentTypes: string[] = [];
  let releaseSetup!: () => void;
  let setupStarted!: () => void;
  const setupEntered = new Promise<void>(resolve => { setupStarted = resolve; });
  const room = testWatchRoom(async raw => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    sentTypes.push(String(message.type));
    if (message.type === 'setup') {
      setupStarted();
      await new Promise<void>(resolve => { releaseSetup = resolve; });
    }
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  host.chat(0, 'catch-up chat');
  network.onDecision?.({ seq: 0, prompt: fingerprint(prompt), response: null });

  room.receive(encode({ type: 'watch', revision: 'test', challenge: '30112233445566778899aabbccddeeff' }), 'departing-viewer');
  await setupEntered;
  assert.equal(host.spectators, 1, 'the viewer is registered while its setup send is pending');
  room.peerLeave('departing-viewer');
  assert.equal(host.spectators, 0, 'peer departure immediately removes the viewer and its backlog accounting');
  releaseSetup();
  await new Promise(resolve => setTimeout(resolve, 0));

  assert.deepEqual(sentTypes, ['setup'], 'chat history, decision history, and live backlog are not sent after the viewer leaves');
  assert.equal(host.spectators, 0);
  host.close();
});

test('watch-host clears viewer backlog accounting immediately when closed during a pending send', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  let releaseSetup!: () => void;
  let setupStarted!: () => void;
  const setupGate = new Promise<void>(resolve => { releaseSetup = resolve; });
  const setupEntered = new Promise<void>(resolve => { setupStarted = resolve; });
  const room = testWatchRoom(async raw => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    if (message.type === 'setup') {
      setupStarted();
      await setupGate;
    }
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'closing-viewer');
  await setupEntered;
  network.onDecision?.({ seq: 0, prompt: fingerprint(prompt), response: null });
  assert.equal(host.spectators, 1);
  host.close();
  assert.equal(host.spectators, 0, 'close releases viewer membership and backlog accounting synchronously');
  releaseSetup();
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(host.spectators, 0, 'a late completion of the pending send cannot restore closed viewer state');
});

test('watch-host removes a viewer and clears accounting when catch-up transport send fails', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  let releaseSetup!: () => void;
  let setupStarted!: () => void;
  let refused = false;
  const setupGate = new Promise<void>(resolve => { releaseSetup = resolve; });
  const setupEntered = new Promise<void>(resolve => { setupStarted = resolve; });
  const room = testWatchRoom(async raw => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    if (message.type === 'setup') {
      setupStarted();
      await setupGate;
    }
    if (message.type === 'decision') throw new Error('simulated transport send failure');
    if (message.type === 'refused' && message.reason === 'sync-overflow') refused = true;
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'failed-send-viewer');
  await setupEntered;
  network.onDecision?.({ seq: 0, prompt: fingerprint(prompt), response: null });
  releaseSetup();
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(host.spectators, 0, 'a failed catch-up send removes the affected viewer and its byte counter');
  assert.equal(refused, true, 'the failed viewer receives a fail-closed refusal when transport permits it');
  host.close();
});


test('watch-host enforces the exact 2 MiB backlog boundary and stops draining after close', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const budget = 2 * 1024 * 1024;
  const messageBytes = (packet: DecisionPacket) => new TextEncoder().encode(encode({
    type: 'decision', game: 1, packet,
  })).byteLength;
  const packetOfSize = (seq: number, targetBytes: number): DecisionPacket => {
    const empty: DecisionPacket = { seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters: [] } };
    const emptyBytes = messageBytes(empty);
    for (let digits = 1; digits <= 7; digits++) {
      const count = (targetBytes - emptyBytes - digits + 2) / 2;
      if (!Number.isInteger(count) || count < 1) continue;
      const counters = Array(count).fill(1) as number[];
      counters[count - 1] = 10 ** (digits - 1);
      const packet: DecisionPacket = { seq, prompt: fingerprint(prompt), response: { type: R.SELECT_COUNTER, counters } };
      if (messageBytes(packet) === targetBytes) return packet;
    }
    throw new Error(`Could not construct a DecisionPacket of exactly ${targetBytes} serialized bytes.`);
  };

  for (const target of [budget - 1, budget, budget + 1]) {
    const identity = testWatchIdentity();
    let releaseSetup!: () => void;
    let releaseFirstDecision!: () => void;
    let setupStarted!: () => void;
    let firstDecisionStarted!: () => void;
    const setupGate = new Promise<void>(resolve => { releaseSetup = resolve; });
    const firstDecisionGate = new Promise<void>(resolve => { releaseFirstDecision = resolve; });
    const setupEntered = new Promise<void>(resolve => { setupStarted = resolve; });
    const firstDecisionEntered = new Promise<void>(resolve => { firstDecisionStarted = resolve; });
    let decisionSends = 0;
    const room = testWatchRoom(async raw => {
      const envelope = decode(raw) as Record<string, unknown>;
      const event = envelope.event as ReturnType<typeof identity.sign>;
      const message = (decode(event.content) as { message: Record<string, unknown> }).message;
      if (message.type === 'setup') {
        setupStarted();
        await setupGate;
      }
      if (message.type === 'decision') {
        decisionSends++;
        if (decisionSends === 1) {
          firstDecisionStarted();
          await firstDecisionGate;
        }
      }
    });
    const network = new Lockstep(seed, async () => {});
    const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
    host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
    room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), `boundary-${target}`);
    await setupEntered;

    const standardBytes = 2400;
    const standardCount = Math.floor((target - 500) / standardBytes);
    const remainder = target - standardCount * standardBytes;
    const packets = Array.from({ length: standardCount }, (_, index) => packetOfSize(10_000_000 + index, standardBytes));
    packets.push(packetOfSize(20_000_000, remainder));
    assert.equal(packets.reduce((sum, packet) => sum + messageBytes(packet), 0), target,
      'the generated backlog must have the exact requested serialized byte count');
    assert.ok(packets.length < 2000, 'the fixture must remain below the independent message-count cap');
    for (const packet of packets) network.onDecision?.(packet);

    assert.equal(host.spectators, target <= budget ? 1 : 0,
      target <= budget ? 'one byte below and exactly at the limit are accepted' : 'the first byte above the limit is rejected');
    releaseSetup();
    if (target <= budget) {
      await firstDecisionEntered;
      assert.equal(host.spectators, 1);
      host.close();
      releaseFirstDecision();
      await new Promise(resolve => setTimeout(resolve, 10));
      assert.equal(decisionSends, 1, 'closing during an in-flight send stops the rest of the queued batch');
    } else {
      await new Promise(resolve => setTimeout(resolve, 10));
      assert.equal(decisionSends, 0, 'an overflowed viewer is not sent any queued decisions');
      host.close();
      releaseFirstDecision();
    }
    assert.equal(host.spectators, 0);
  }
});


test('watch-host enforces the live catch-up message cap independently of its byte budget', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  let releaseSetup!: () => void;
  let setupStarted!: () => void;
  let refused = false;
  const setupGate = new Promise<void>(resolve => { releaseSetup = resolve; });
  const setupEntered = new Promise<void>(resolve => { setupStarted = resolve; });
  const room = testWatchRoom(async raw => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    if (message.type === 'setup') {
      setupStarted();
      await setupGate;
    }
    if (message.type === 'refused' && message.reason === 'sync-overflow') refused = true;
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);
  room.receive(encode({ type: 'watch', revision: 'test', challenge: '00112233445566778899aabbccddeeff' }), 'count-limit-viewer');
  await setupEntered;

  const packet = (seq: number): DecisionPacket => ({ seq, prompt: fingerprint(prompt), response: null });
  const oneMessageBytes = new TextEncoder().encode(encode({
    type: 'decision', game: 1, packet: packet(0),
  })).byteLength;
  assert.ok(oneMessageBytes * 2001 < 2 * 1024 * 1024,
    'the fixture must exceed the 2,000-message cap while remaining below the 2 MiB byte cap');
  for (let seq = 0; seq < 2000; seq++) network.onDecision?.(packet(seq));
  assert.equal(host.spectators, 1, 'exactly 2,000 queued messages remain within the count cap');
  network.onDecision?.(packet(2000));
  assert.equal(host.spectators, 0, 'the 2,001st queued message is refused even though the byte budget remains available');
  assert.equal(refused, true);
  releaseSetup();
  await new Promise(resolve => setTimeout(resolve, 10));
  host.close();
});


test('watch-host isolates simultaneous syncing viewers with independent catch-up backlogs', async () => {
  const { WatchHost } = await import('../../src/multiplayer/spectate');
  const identity = testWatchIdentity();
  const setupGates = new Map<string, () => void>();
  const setupEntered = new Map<string, () => void>();
  const decisionSequences = new Map<string, number[]>();
  const refusedTargets = new Set<string>();
  const room = testWatchRoom(async (raw, targets) => {
    const envelope = decode(raw) as Record<string, unknown>;
    const event = envelope.event as ReturnType<typeof identity.sign>;
    const message = (decode(event.content) as { message: Record<string, unknown> }).message;
    if (message.type === 'setup') {
      const peer = (message as { challenge?: string }).challenge;
      const key = peer ?? 'unknown';
      setupEntered.get(key)?.();
      await new Promise<void>(resolve => setupGates.set(key, resolve));
    }
    if (message.type === 'decision') {
      const seq = (message.packet as DecisionPacket).seq;
      for (const peer of targets) {
        const received = decisionSequences.get(peer) ?? [];
        received.push(seq);
        decisionSequences.set(peer, received);
      }
    }
    if (message.type === 'refused' && message.reason === 'sync-overflow')
      for (const peer of targets) refusedTargets.add(peer);
  });
  const network = new Lockstep(seed, async () => {});
  const host = new WatchHost('ABCDEFGH2345', room.factory, room.config, identity.sign);
  host.start({ revision: 'test', names: ['A', 'B'], looks: [{}, {}], decks: [OPPONENTS[0].deck, OPPONENTS[2].deck], first: 0, seed }, network);

  const firstChallenge = '10112233445566778899aabbccddeeff';
  const secondChallenge = '20112233445566778899aabbccddeeff';
  const firstSetup = new Promise<void>(resolve => setupEntered.set(firstChallenge, resolve));
  const secondSetup = new Promise<void>(resolve => setupEntered.set(secondChallenge, resolve));
  room.receive(encode({ type: 'watch', revision: 'test', challenge: firstChallenge }), 'slow-viewer');
  await firstSetup;
  const packet = (seq: number): DecisionPacket => ({ seq, prompt: fingerprint(prompt), response: null });
  for (let seq = 0; seq < 1500; seq++) network.onDecision?.(packet(seq));

  room.receive(encode({ type: 'watch', revision: 'test', challenge: secondChallenge }), 'healthy-viewer');
  await secondSetup;
  for (let seq = 1500; seq < 2001; seq++) network.onDecision?.(packet(seq));
  assert.equal(host.spectators, 1, 'the first viewer exceeds its own 2,000-message backlog while the later viewer remains within its 501-message backlog');
  assert.deepEqual([...refusedTargets], ['slow-viewer'], 'only the viewer whose own backlog overflowed is refused');

  setupGates.get(firstChallenge)?.();
  setupGates.get(secondChallenge)?.();
  for (let attempt = 0; attempt < 100 && (decisionSequences.get('healthy-viewer')?.length ?? 0) < 501; attempt++)
    await new Promise(resolve => setTimeout(resolve, 1));
  assert.deepEqual(decisionSequences.get('slow-viewer') ?? [], [], 'the removed viewer receives no catch-up decisions after its setup completes');
  assert.deepEqual(decisionSequences.get('healthy-viewer'), Array.from({ length: 501 }, (_, index) => index + 1500),
    'the healthy viewer receives only its own queued suffix in exact sequence order');
  assert.equal(host.spectators, 1, 'one viewer overflow does not remove the independently syncing viewer');
  host.close();

});


test('Lockstep sends and receives BigInt ANNOUNCE_RACE responses', async () => {
  const racePrompt: Parameters<DuelNetwork['exchange']>[0] = {
    type: M.ANNOUNCE_RACE,
    player: 0,
    available: 3n,
    count: 1,
  };
  const raceResponse = { type: R.ANNOUNCE_RACE, races: [1n] } as const;
  let packet: DecisionPacket | undefined;
  const sender = new Lockstep(seed, async value => { packet = value; });
  const receiver = new Lockstep(seed, async () => {});

  await sender.exchange(racePrompt, true, async () => raceResponse);
  assert.ok(packet, 'local Lockstep path must accept and send the BigInt race flag');

  receiver.receive(decode(encode(packet)) as DecisionPacket);
  assert.deepEqual(
    await receiver.exchange(racePrompt, false, async () => undefined),
    raceResponse,
    'remote Lockstep path must accept the same BigInt race flag after wire serialization',
  );
});


test('real Tribe-Infecting Virus ANNOUNCE_RACE passes Lockstep and Core advances', { timeout: 15000 }, async () => {
  const id = (name: string) => CARDS.find(card => card.name === name)!.id;
  const bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString());
  const core = await createCore({ sync: true });
  const virusId = id('Tribe-Infecting Virus');
  const virusCode = cardCatalog(bundle).codeFor(virusId);
  const deck = { main: Array(40).fill(id('Blue-Eyes White Dragon')), extra: [] };
  const duel = new OcgDuel([deck, deck], ['CPU', 'Opponent'], null, () => {}, 8000, 0, 0);
  const internals = duel as unknown as {
    answer: (message: Parameters<DuelNetwork['exchange']>[0]) => Promise<Awaited<ReturnType<DuelNetwork['exchange']>>>;
  };
  const originalAnswer = internals.answer.bind(duel);
  internals.answer = async message => {
    if (message.type === M.SELECT_IDLECMD) {
      const index = message.activates.findIndex(option => option.code === virusCode);
      if (index >= 0) return { type: R.SELECT_IDLECMD, action: I.SELECT_ACTIVATE, index };
    }
    return originalAnswer(message);
  };

  const packets: DecisionPacket[] = [];
  const raceLockstep = new Lockstep(seed, async packet => { packets.push(packet); });
  let racePrompt: Parameters<DuelNetwork['exchange']>[0] | undefined;
  let raceResponse: Awaited<ReturnType<DuelNetwork['exchange']>> | undefined;
  let coreAdvanced = false;
  const rejected: string[] = [];
  duel.onRejected = info => rejected.push(info.prompt);
  const network: DuelNetwork = {
    seed,
    exchange: async (message, local, answer) => {
      if (message.type === M.ANNOUNCE_RACE) {
        assert.equal(local, true, 'the debug duel should submit the CPU decision from the local Lockstep side');
        racePrompt = message;
        raceResponse = await raceLockstep.exchange(message, local, answer);
        return raceResponse;
      }
      if (raceResponse) {
        coreAdvanced = true;
        duel.stop();
        return undefined;
      }
      return answer();
    },
  };

  await duel.run(core, bundle, {
    hand: [id('Battle Ox')],
    monsters: [virusId],
    opponentMonsters: [id('Blue-Eyes White Dragon')],
    traps: [],
    extra: [],
  }, 0, network);

  assert.ok(racePrompt && racePrompt.type === M.ANNOUNCE_RACE, 'the pinned Tribe-Infecting Virus Lua script must generate a real OCGCore Race prompt');
  assert.equal(typeof racePrompt.available, 'bigint', 'OCGCore must expose the available Race mask as uint64 BigInt');
  assert.ok(raceResponse && raceResponse.type === R.ANNOUNCE_RACE, 'the CPU must answer the real Race prompt');
  assert.equal(raceResponse.races.length, 1);
  assert.equal(typeof raceResponse.races[0], 'bigint', 'the Race response must preserve OcgRace BigInt values');
  assert.equal(packets.length, 1, 'Lockstep must send the locally accepted Race decision');
  assert.equal(coreAdvanced, true, 'OCGCore must advance beyond the Race prompt without RETRY');
  assert.equal(rejected.includes('ANNOUNCE_RACE'), false, 'OCGCore must not reject the BigInt Race response');
});

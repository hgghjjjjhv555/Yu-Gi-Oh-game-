import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, { OcgHintType, OcgLocation, OcgMessageType, OcgPosition, OcgRace, OcgResponseType, SelectBattleCMDAction, SelectIdleCMDAction } from 'ocgcore-wasm';
import type { Bundle } from '../../src/ocgcore/data';
import type { OcgDuel } from '../../src/ocgcore/duel';
import type { OcgMessage, OcgResponse } from 'ocgcore-wasm';
import type { UIEvent } from '../../src/engine/duel';
import { projectionAttachSession, projectionCardCode, projectionLookup, projectionReadSessionCards, projectionReadSessionField, projectionSetEngineFirst, projectionSync, projectionUpdate, projectionWrapAnswer, projectionWrapSync, projectionWrapUpdate } from '../helpers/ocgcoreProjectionAccess';
import type { DuelNetwork } from '../../src/multiplayer/lockstep';
import { cardCatalog } from '../../src/ocgcore/data';
import { decision } from '../../src/ocgcore/choices';
import { openDuel } from '../../src/ocgcore/session';
import { CARDS } from '../../src/ocgcore/catalog';

type SwapMessage = Extract<OcgMessage, { type: OcgMessageType.SWAP }>;
type OcgSessionCards = ReturnType<ReturnType<typeof openDuel>['cards']>;
type OcgSessionCardRow = OcgSessionCards[number];
type SelectCardPrompt = Extract<OcgMessage, { type: OcgMessageType.SELECT_CARD }>;
type SelectIdlePrompt = Extract<OcgMessage, { type: OcgMessageType.SELECT_IDLECMD }>;
type SelectIdleCardRows = SelectIdlePrompt['activates'] | SelectIdlePrompt['spell_sets'];
type CardProjectionSnapshot = {
  uid: number;
  code: number | undefined;
  name: string;
  slot: number;
};
type SwapDiagnostic = {
  card1: SwapMessage['card1'] & { current: CardProjectionSnapshot | undefined };
  card2: SwapMessage['card2'] & { current: CardProjectionSnapshot | undefined };
  afterCard1?: CardProjectionSnapshot | undefined;
  afterCard2?: CardProjectionSnapshot | undefined;
};

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const id = (name: string) => {
  const card = CARDS.find(candidate => candidate.name === name);
  assert.ok(card, 'The runtime catalog must contain ' + name + '.');
  return card.id;
};
const blueEyes = () => id('Blue-Eyes White Dragon');
const deck = (card = blueEyes()) => ({ main: Array(20).fill(card), extra: [] as string[] });
const seeded = (a: string, b: string, c: string, d: string): DuelNetwork => ({
  seed: [a, b, c, d],
  exchange: async (_message, _local, answer) => answer(),
});

interface OcgObservationTrace {
  timeline: string[];
  prompts: (OcgMessage & { player: number })[];
  answers: { prompt: string; response: OcgResponse | undefined }[];
  messages: OcgMessage[];
}

function observe(duel: OcgDuel): OcgObservationTrace {
  const trace: OcgObservationTrace = { timeline: [], prompts: [], answers: [], messages: [] };
  projectionWrapUpdate(duel, async (message, next) => {
    const name = OcgMessageType[message.type] ?? String(message.type);
    trace.timeline.push('message:' + name);
    trace.messages.push(message);
    await next(message);
  });
  projectionWrapAnswer(duel, async (message, next) => {
    const name = OcgMessageType[message.type] ?? String(message.type);
    trace.prompts.push(message);
    trace.timeline.push('prompt:' + name);
    const response = await next(message);
    trace.answers.push({ prompt: name, response });
    return response;
  });
  return trace;
}

function attachProjectionAudit(duel: OcgDuel) {
  const pendingMoveUids = new Map<number, { controller: number; location: number; sequence: number }>();
  const stats = { snapshots: 0, uidMoveChecks: 0, equipRelationsSeen: 0, targetRelationsSeen: 0 };

  projectionWrapUpdate(duel, async (message, next) => {
    if (message.type === OcgMessageType.MOVE && 'from' in message && 'to' in message
      && message.from && message.to
      && [OcgLocation.MZONE, OcgLocation.SZONE, OcgLocation.GRAVE, OcgLocation.REMOVED].includes(message.to.location)) {
      const moved = projectionLookup(duel, message.from);
      if (moved) pendingMoveUids.set(moved.uid, {
        controller: message.to.controller, location: message.to.location, sequence: message.to.sequence,
      });
    } else if (message.type === OcgMessageType.REMOVE_CARDS && 'cards' in message) {
      for (const location of message.cards) {
        const removed = projectionLookup(duel, location);
        if (removed) pendingMoveUids.delete(removed.uid);
      }
    } else if ([OcgMessageType.SWAP, OcgMessageType.SHUFFLE_SET_CARD,
      OcgMessageType.SHUFFLE_HAND, OcgMessageType.SHUFFLE_EXTRA].includes(message.type)) {
      pendingMoveUids.clear();
    }
    await next(message);
  });

  projectionWrapSync(duel, () => {
    const field = projectionReadSessionField(duel);
    assert.ok(field, 'the live OCGCore field snapshot must be available during projection audit');
    stats.snapshots++;
    for (const [uid, location] of pendingMoveUids) {
      const projected = projectionLookup(duel, location);
      assert.equal(projected?.uid, uid,
        'Card UID ' + uid + ' must survive MOVE to ' + location.controller + ':' + location.location + ':' + location.sequence);
      stats.uidMoveChecks++;
    }
    pendingMoveUids.clear();

    for (const controller of [0, 1] as const) {
      for (const location of [OcgLocation.MZONE, OcgLocation.SZONE]) {
        const rows = projectionReadSessionCards(duel, controller, location);
        for (let sequence = 0; sequence < rows.length; sequence++) {
          const row = rows[sequence];
          if (!row) continue;
          const card = projectionLookup(duel, { controller, location, sequence });
          assert.ok(card, 'Projected card is missing at ' + controller + ':' + location + ':' + sequence);
          const equip = row.equipCard
            ? projectionLookup(duel, { controller: row.equipCard.controller, location: row.equipCard.location, sequence: row.equipCard.sequence })
            : undefined;
          assert.equal(card.equipTo, equip && equip !== card ? equip.uid : undefined,
            'Equip UID relation diverged at ' + controller + ':' + location + ':' + sequence);
          if (equip) stats.equipRelationsSeen++;

          const targets = [...new Set((row.targetCards ?? [])
            .map(target => projectionLookup(duel, {
              controller: target.controller, location: target.location, sequence: target.sequence,
            })?.uid)
            .filter((uid): uid is number => uid !== undefined && uid !== card.uid))].sort((a, b) => a - b);
          const projectedTargets = [...(card.targetedCards ?? [])].sort((a, b) => a - b);
          assert.deepEqual(projectedTargets, targets,
            'Target UID relations diverged at ' + controller + ':' + location + ':' + sequence);
          if (targets.length) stats.targetRelationsSeen++;
        }
      }
    }
  });
  return stats;
}


test('pinned Convulsion of Nature publishes both reversed Deck top cards through OCGCore', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const convulsion = id('Convulsion of Nature');
  const p0DeckCard = blueEyes();
  const p1DeckCard = id('Dark Magician');
  const convulsionCode = codeFor(convulsion);
  const p0DeckCode = codeFor(p0DeckCard);
  const p1DeckCode = codeFor(p1DeckCard);
  const convulsionScript = bundle.scripts['c' + convulsionCode + '.lua'];

  assert.ok(convulsionScript, 'the pinned original Convulsion of Nature script must be present');
  assert.match(convulsionScript, /Duel\.EnableGlobalFlag\(GLOBALFLAG_DECK_REVERSE_CHECK\)/,
    'the original script must enable the Core deck-top visibility checks');
  assert.match(convulsionScript, /SetCode\(EFFECT_REVERSE_DECK\)/,
    'the original script must apply the Core reverse-deck field effect');

  const core = await createCore({ sync: true });
  const uiEvents: UIEvent[] = [];
  const rejected: string[] = [];
  const snapshots: { coreDeckSizes: number[]; projectedDeckSizes: number[]; afterReverse: boolean }[] = [];
  let convulsionActivated = false;

  const duel = new OcgDuel([deck(p0DeckCard), deck(p1DeckCard)], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act'
        && item.card.def.name === 'Convulsion of Nature');
      if (action && !convulsionActivated) {
        convulsionActivated = true;
        return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select' && prompt.reveal === true) return [];
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    throw new Error('Unexpected human prompt during Convulsion runtime test: ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);

  const trace = observe(duel);
  projectionWrapSync(duel, () => {
    const field = projectionReadSessionField(duel);
    assert.ok(field, 'The active OCGCore field snapshot must be available after sync');
    const coreDeckSizes = field.players.map(player => player.deck_size);
    const projectedDeckSizes = duel.players.map(player => player.deck.length);

    assert.deepEqual(projectedDeckSizes, coreDeckSizes,
      'the Deck placeholder count must remain aligned with authoritative Core snapshots');
    const afterReverse = trace.messages.some(message => message.type === OcgMessageType.REVERSE_DECK);
    for (const side of [0, 1]) {
      const deck = duel.players[side].deck;
      const announced = [...trace.messages].reverse().find(
        (message): message is Extract<OcgMessage, { type: OcgMessageType.DECK_TOP }> =>
          message.type === OcgMessageType.DECK_TOP && message.player === side,
      );
      if (!afterReverse) {
        assert.ok(deck.every(card => card.def.id === '' && card.def.name === 'Face-down card'),
          'Deck placeholders remain opaque before Core announces a public top card');
        continue;
      }
      assert.ok(announced, 'Core must announce the visible top card for each reversed Deck');
      const topCard = deck.at(-1);
      assert.ok(topCard, 'the projected Deck must contain its announced top card');
      assert.equal(topCard.data.deckTopPublic, true,
        'only the physical placeholder at the projected Deck top receives the public marker');
      assert.equal(projectionCardCode(duel, topCard), announced.code,
        'the announced top-card code must be attached to the matching placeholder');
      assert.ok(deck.slice(0, -1).every(card =>
        card.def.id === '' && card.def.name === 'Face-down card'),
      'all non-top Deck placeholders must remain hidden');
    }
    snapshots.push({ coreDeckSizes, projectedDeckSizes, afterReverse });
  });
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [convulsion], monsters: [], traps: [], opponentMonsters: [], extra: [],
    }, 0, seeded('20261125', '62966332', '397', '401'));

    const reverseIndex = trace.messages.findIndex(message => message.type === OcgMessageType.REVERSE_DECK);
    const deckTopMessages = trace.messages.filter(message => message.type === OcgMessageType.DECK_TOP);

    assert.ok(convulsionActivated, 'P0 must activate the original Convulsion of Nature through the live Main Phase prompt');
    assert.ok(reverseIndex >= 0, 'the pinned Core must emit REVERSE_DECK after Convulsion resolves');
    assert.equal(deckTopMessages.length, 2, 'the initial reversal must publish one top-card update for each player');
    assert.deepEqual(deckTopMessages.map(message => message.player).sort(), [0, 1],
      'DECK_TOP must identify both affected Deck owners, not just the activating player');

    for (const message of deckTopMessages) {
      assert.ok(trace.messages.indexOf(message) > reverseIndex,
        'each DECK_TOP update must follow the REVERSE_DECK marker');
      assert.equal(message.count, 0, 'the initial reversal describes the current top card without skipping cards');
      assert.equal(message.code, message.player === 0 ? p0DeckCode : p1DeckCode,
        'the top-card passcode must match the actual owner Deck under this deterministic all-identical Deck setup');
      assert.equal(message.position, OcgPosition.FACEDOWN_DEFENSE,
        'Core retains the physical facedown position while the reversed Deck makes its top card visible');
    }

    assert.ok(snapshots.length > 0, 'the Adapter must reconcile at least one authoritative Core snapshot');
    const beforeReverse = snapshots.find(snapshot => !snapshot.afterReverse);
    const afterReverse = snapshots.find(snapshot => snapshot.afterReverse);
    assert.ok(beforeReverse, 'the test must capture the authoritative Deck sizes before reversal; snapshots=' + JSON.stringify(snapshots));
    assert.ok(afterReverse, 'the test must capture the authoritative Deck sizes after reversal; snapshots=' + JSON.stringify(snapshots));
    assert.deepEqual(afterReverse.coreDeckSizes, beforeReverse.coreDeckSizes,
      'REVERSE_DECK must not change either authoritative Deck size');
    assert.deepEqual(afterReverse.projectedDeckSizes, beforeReverse.projectedDeckSizes,
      'REVERSE_DECK must not change either projected Deck placeholder count');
    assert.deepEqual(rejected, [], 'OCGCore must accept every response in the live Convulsion scenario');
  } finally {
    duel.stop();
  }
});

test('a negated Normal Summon emits SUMMONING but not the successful SUMMONED marker', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const battleOx = id('Battle Ox');
  const solemn = id('Solemn Judgment');
  const battleOxCode = codeFor(battleOx);
  const solemnCode = codeFor(solemn);
  assert.ok(bundle.scripts[`c${solemnCode}.lua`], 'the pinned Solemn Judgment Lua script must be present');

  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(codeFor(blueEyes())), Array(20).fill(codeFor(blueEyes()))],
    [[], []], 8000, [BigInt('20261124'), 211n, 223n, 227n], {
      hand: [battleOx], monsters: [], traps: [], opponentMonsters: [], opponentTraps: [solemn], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let solemnActivated = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const chooseNamed = (choices: ReturnType<typeof decision>['choices'], name: string) =>
    choices.find(choice => choice.label.includes(name));

  try {
    let chainEnded = false;
    for (let guard = 0; guard < 80 && !chainEnded; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.ended) break;
      chainEnded = next.messages.some(message => message.type === OcgMessageType.CHAIN_END);
      if (chainEnded) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the live core must either end or provide its next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD && prompt.player === 0) {
        const action = chooseNamed(mapped.choices, 'Summon · Battle Ox');
        assert.ok(action, 'player 0 must receive a legal Normal Summon action for Battle Ox');
        response = action.response;
        selected = action.label;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        if (prompt.player === 1 && !solemnActivated) {
          const action = chooseNamed(mapped.choices, 'Solemn Judgment');
          if (action) {
            response = action.response;
            selected = action.label;
            solemnActivated = true;
          }
        }
        if (!response) {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          assert.ok(pass && !prompt.forced, 'only an optional chain window may be passed');
          response = pass.response;
          selected = pass.label;
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the scripted selection must satisfy live Core constraints');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the runtime prompt must have a supported legal response: ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const normalSummoning = messages.filter(message => message.type === OcgMessageType.SUMMONING);
    const normalSummoned = messages.filter(message => message.type === OcgMessageType.SUMMONED);
    const solemnLinks = messages.filter(message => message.type === OcgMessageType.CHAINING && message.code === solemnCode);
    const battleOxToGrave = messages.some(message => message.type === OcgMessageType.MOVE
      && message.card === battleOxCode && message.to?.location === OcgLocation.GRAVE);
    assert.ok(chainEnded, 'the summon-negation chain must reach CHAIN_END; prompts=' + JSON.stringify(prompts));
    assert.equal(normalSummoning.length, 1, 'Core must emit the pre-negation SUMMONING marker once');
    assert.equal(solemnLinks.length, 1, 'Solemn Judgment must become a real chain link in response to the summon');
    assert.equal(normalSummoned.length, 0, 'a negated summon must not emit the successful SUMMONED marker');
    assert.ok(solemnActivated, 'the opponent must choose Solemn Judgment in the live SELECT_CHAIN prompt');
    assert.ok(battleOxToGrave, 'the negated Battle Ox must be sent from MZONE to the Graveyard');
    assert.ok(session.cards(0, OcgLocation.GRAVE).some(card => card?.code === battleOxCode),
      'the authoritative Core Graveyard snapshot must contain Battle Ox');
  } finally {
    session.close();
  }
});



test('a negated Normal Summon is not surfaced as a successful UI summon', { timeout: 20000 }, async () => {
  const { OcgDuel } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const battleOx = id('Battle Ox');
  const solemn = id('Solemn Judgment');
  const battleOxCode = codeFor(battleOx);
  const solemnCode = codeFor(solemn);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(codeFor(blueEyes())), Array(20).fill(codeFor(blueEyes()))],
    [[], []], 8000, [BigInt('20261124'), 229n, 233n, 239n], {
      hand: [battleOx], monsters: [], traps: [], opponentMonsters: [], opponentTraps: [solemn], extra: [], codeFor,
    });
  const events: UIEvent[] = [];
  const adapter = new OcgDuel([deck(), deck()], ['You', 'CPU'], null, event => { events.push(event); }, 8000, 0, 0);
  projectionSetEngineFirst(adapter, 0);
  projectionAttachSession(adapter, session);
  const messages: OcgMessage[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let solemnActivated = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const chooseNamed = (choices: ReturnType<typeof decision>['choices'], name: string) =>
    choices.find(choice => choice.label.includes(name));

  try {
    let chainEnded = false;
    for (let guard = 0; guard < 80 && !chainEnded; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) await projectionUpdate(adapter, message);
      projectionSync(adapter);
      if (next.ended) break;
      chainEnded = next.messages.some(message => message.type === OcgMessageType.CHAIN_END);
      if (chainEnded) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the live core must either end or provide its next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD && prompt.player === 0) {
        const action = chooseNamed(mapped.choices, 'Summon · Battle Ox');
        assert.ok(action, 'player 0 must receive a legal Normal Summon action for Battle Ox');
        response = action.response;
        selected = action.label;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        if (prompt.player === 1 && !solemnActivated) {
          const action = chooseNamed(mapped.choices, 'Solemn Judgment');
          if (action) {
            response = action.response;
            selected = action.label;
            solemnActivated = true;
          }
        }
        if (!response) {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          assert.ok(pass && !prompt.forced, 'only an optional chain window may be passed');
          response = pass.response;
          selected = pass.label;
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the scripted selection must satisfy live Core constraints');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the runtime prompt must have a supported legal response: ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const normalSummoning = messages.filter(message => message.type === OcgMessageType.SUMMONING);
    const normalSummoned = messages.filter(message => message.type === OcgMessageType.SUMMONED);
    const solemnLinks = messages.filter(message => message.type === OcgMessageType.CHAINING && message.code === solemnCode);
    const battleOxToGrave = messages.some(message => message.type === OcgMessageType.MOVE
      && message.card === battleOxCode && message.to?.location === OcgLocation.GRAVE);
    assert.ok(chainEnded, 'the summon-negation chain must reach CHAIN_END; prompts=' + JSON.stringify(prompts));
    assert.equal(normalSummoning.length, 1, 'Core must emit the pre-negation SUMMONING marker once');
    assert.equal(solemnLinks.length, 1, 'Solemn Judgment must become a real chain link in response to the summon');
    assert.equal(normalSummoned.length, 0, 'a negated summon must not emit the successful SUMMONED marker');
    assert.ok(solemnActivated, 'the opponent must choose Solemn Judgment in the live SELECT_CHAIN prompt');
    assert.ok(battleOxToGrave, 'the negated Battle Ox must be sent from MZONE to the Graveyard');
    assert.ok(adapter.players[0].gy.some(card => card.def.name === 'Battle Ox'),
      'the authoritative Core transition must project Battle Ox into the Graveyard');
    assert.equal(events.filter(event => event.t === 'summon').length, 0,
      'the UI must not receive a successful summon event for a negated Normal Summon');
    assert.equal(events.some(event => event.t === 'log' && event.text.includes('Normal Summons Battle Ox')), false,
      'the duel log must not claim Battle Ox was successfully Normal Summoned');
  } finally {
    session.close();
  }
});

test('a successful Normal Summon is surfaced after the Core success marker', { timeout: 20000 }, async () => {
  const { OcgDuel } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(codeFor(blueEyes())), Array(20).fill(codeFor(blueEyes()))],
    [[], []], 8000, [BigInt('20261124'), 241n, 251n, 257n], {
      hand: [battleOx], monsters: [], traps: [], opponentMonsters: [], extra: [], codeFor,
    });
  const events: UIEvent[] = [];
  const adapter = new OcgDuel([deck(), deck()], ['You', 'CPU'], null, event => { events.push(event); }, 8000, 0, 0);
  projectionSetEngineFirst(adapter, 0);
  projectionAttachSession(adapter, session);
  const messages: OcgMessage[] = [];
  let summonChosen = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 40; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) await projectionUpdate(adapter, message);
      projectionSync(adapter);
      if (next.ended || messages.some(message => message.type === OcgMessageType.SUMMONED)) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the live core must either end or provide its next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      if (prompt.type === OcgMessageType.SELECT_IDLECMD && prompt.player === 0) {
        const action = mapped.choices.find(choice => choice.label.includes('Summon · Battle Ox'));
        assert.ok(action, 'player 0 must receive a legal Normal Summon action for Battle Ox');
        summonChosen = true;
        response = action.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const pass = mapped.choices.find(choice => choice.label === 'Pass');
        assert.ok(pass && !prompt.forced, 'only an optional chain window may be passed');
        response = pass.response;
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices));
        response = mapped.selection.response(indices);
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the runtime prompt must have a supported legal response: ' + OcgMessageType[prompt.type]);
        response = choice.response;
      }
      session.respond(response);
    }

    assert.ok(summonChosen, 'the human must choose the live Battle Ox Normal Summon action');
    assert.ok(messages.some(message => message.type === OcgMessageType.SUMMONING));
    assert.ok(messages.some(message => message.type === OcgMessageType.SUMMONED),
      'the real Core must emit the successful SUMMONED marker');
    assert.ok(adapter.players[0].m.some(card => card?.def.name === 'Battle Ox'),
      'the successfully summoned Battle Ox must be present in the projected Monster Zone');
    assert.equal(events.filter(event => event.t === 'summon' && event.how === 'normal'
      && event.card.def.name === 'Battle Ox').length, 1,
    'the UI must receive exactly one successful Normal Summon event after the Core marker');
  } finally {
    session.close();
  }
});

test('ANNOUNCE_ATTRIB is emitted by the real Earthshaker Lua script and accepted for both players', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  assert.match(bundle.scripts['c60866277.lua'] ?? '', /Duel\.AnnounceAttribute/,
    'the pinned Earthshaker Lua script must be present in the runtime bundle');
  const earthshaker = id('Earthshaker');
  let activated = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Earthshaker');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') {
      if (prompt.options.at(-1) === 'Confirm') return prompt.options.length - 1;
      const next = prompt.options.findIndex(option => !option.startsWith('✓ '));
      assert.ok(next >= 0, 'the attribute picker must expose an unselected legal attribute');
      return next;
    }
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [blueEyes()], opponentMonsters: [id('Battle Ox')],
      traps: [earthshaker], extra: [],
    }, 0, seeded('20261124', '61', '67', '71'));
    const prompts = trace.prompts.filter(message => message.type === OcgMessageType.ANNOUNCE_ATTRIB);
    assert.ok(activated, 'Earthshaker must be activated through the duel UI adapter');
    assert.equal(prompts.length, 2, 'both players must be asked for attributes; saw ' + prompts.length);
    assert.deepEqual(prompts.map(message => message.count), [2, 1]);
    assert.deepEqual(prompts.map(message => message.available), [17, 17],
      'the live OCGCore attribute mask must contain both LIGHT and EARTH');
    assert.equal(duel.players.flatMap(player => player.m.filter(Boolean)).length, 1,
      'Earthshaker must destroy the monsters matching the opponent-announced attribute');
    assert.deepEqual(rejected, [], 'the real OCGCore runtime must accept both ANNOUNCE_ATTRIB answers');
  } finally { duel.stop(); }
});

test('The Regulation of Tribe announces Dragon through the live Core and blocks only Dragon attacks', { timeout: 25000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const regulation = id('The Regulation of Tribe');
  const blueEyesCard = blueEyes();
  const battleOx = id('Battle Ox');
  const { codeFor } = cardCatalog(bundle);
  const regulationCode = codeFor(regulation);
  const blueEyesCode = codeFor(blueEyesCard);
  const battleOxCode = codeFor(battleOx);
  assert.equal(regulationCode, 296499,
    'the runtime catalog must resolve The Regulation of Tribe to its original passcode');
  assert.match(bundle.scripts['c' + regulationCode + '.lua'] ?? '', /Duel\.AnnounceRace\(tp,1,RACE_ALL\)/,
    'the exact pinned original Lua script must announce one race from RACE_ALL');

  const core = await createCore({ sync: true });
  let activated = false;
  let enteredBattlePhase = false;
  let battleActionNames: string[] | undefined;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act'
          && item.card.def.name === 'The Regulation of Tribe');
        if (action) { activated = true; return action; }
      }
      if (!enteredBattlePhase) {
        const battlePhase = prompt.actions.find(item => item.a === 'phase' && item.to === 'BP');
        if (battlePhase) { enteredBattlePhase = true; return battlePhase; }
      }
      const attacks = prompt.actions.filter(item => item.a === 'attack');
      if (attacks.length) {
        battleActionNames = attacks.map(item => item.card.def.name);
        return SURRENDER;
      }
      return prompt.actions.find(item => item.a === 'phase' && item.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option' && /declare monster types/i.test(prompt.text)) {
      const confirm = prompt.options.findIndex(option => option === 'Confirm');
      if (confirm >= 0) return confirm;
      const dragon = prompt.options.findIndex(option => option === 'Dragon' || option === '✓ Dragon');
      assert.ok(dragon >= 0, 'the live race selector must expose Dragon as an available choice');
      return dragon;
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt during The Regulation of Tribe test: '
      + prompt.t + '; ' + JSON.stringify(prompt));
  }, () => {}, 8000, 0, 0);

  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    // Core player 0 (the CPU) starts. The human's pre-existing board is on Core player 1,
    // so its Battle Phase is not suppressed by the first-turn no-attack rule.
    await duel.run(core, bundle, {
      hand: [],
      monsters: [],
      opponentMonsters: [blueEyesCard, battleOx],
      traps: [],
      opponentTraps: [regulation],
      extra: [],
    }, 1, seeded('20261126', '74', '1', '0'));

    const racePrompts = trace.prompts.filter(message => message.type === OcgMessageType.ANNOUNCE_RACE);
    assert.equal(racePrompts.length, 1, 'The original script must produce exactly one live ANNOUNCE_RACE prompt');
    assert.equal(racePrompts[0].player, 1, 'the prompt must belong to the human controller on Core player 1');
    assert.equal(racePrompts[0].count, 1, 'The Regulation of Tribe must request exactly one race');
    assert.ok((racePrompts[0].available & OcgRace.DRAGON) !== 0n,
      'the Core-provided race mask must include Dragon');

    const raceAnswer = trace.answers.find(item => item.prompt === 'ANNOUNCE_RACE');
    assert.ok(raceAnswer, 'the live ANNOUNCE_RACE prompt must receive an Adapter response');
    assert.deepEqual(raceAnswer.response, {
      type: OcgResponseType.ANNOUNCE_RACE,
      races: [OcgRace.DRAGON],
    }, 'the Adapter must serialize the selected Dragon race as its exact protocol bit');

    const raceHints = trace.messages.filter(message => message.type === OcgMessageType.HINT
      && message.hint_type === OcgHintType.RACE);
    assert.deepEqual(raceHints.map(message => ({ player: message.player, hint: message.hint })), [
      { player: 1, hint: OcgRace.DRAGON },
    ], 'Core must echo the accepted race in HINT_RACE for the declaring player');

    const battlePrompt = trace.prompts.find(message => message.type === OcgMessageType.SELECT_BATTLECMD
      && message.player === 1);
    assert.ok(battlePrompt, 'the human controller must reach a live Battle Phase command prompt');
    assert.ok(battlePrompt.attacks.some((attack: { code: number }) => attack.code === battleOxCode),
      'the non-Dragon Battle Ox must remain a legal attacker');
    assert.ok(!battlePrompt.attacks.some((attack: { code: number }) => attack.code === blueEyesCode),
      'the declared Dragon Blue-Eyes must not be offered as an attacker');
    assert.deepEqual(battleActionNames, ['Battle Ox'],
      'the player-facing action list must contain only the monster whose race was not declared');
    assert.deepEqual(rejected, [], 'Core must accept the ANNOUNCE_RACE response without RETRY');
    assert.ok(activated, 'The Regulation of Tribe must be activated from its original set card');
    assert.ok(enteredBattlePhase, 'the test must advance the human turn into Battle Phase');
  } finally { duel.stop(); }
});

const TRANSMISSION_GEAR_LUA = [
  '--Transmission Gear (Project Ignis CardScripts pinned runtime fixture)',
  'local s,id=GetID()',
  'function s.initial_effect(c)',
  '\tlocal e1=Effect.CreateEffect(c)',
  '\te1:SetType(EFFECT_TYPE_ACTIVATE)',
  '\te1:SetCode(EVENT_PRE_DAMAGE_CALCULATE)',
  '\te1:SetTarget(s.target)',
  '\te1:SetOperation(s.activate)',
  '\tc:RegisterEffect(e1)',
  'end',
  'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
  '\tlocal a=Duel.GetAttacker()',
  '\tlocal d=Duel.GetAttackTarget()',
  '\tif chk==0 then',
  '\t\treturn d and a:GetControler()~=d:GetControler()',
  '\t\t\tand a:IsAbleToRemove(a:GetControler(),POS_FACEDOWN,REASON_RULE)',
  '\t\t\tand d:IsAbleToRemove(d:GetControler(),POS_FACEDOWN,REASON_RULE)',
  '\tend',
  'end',
  'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
  '\tlocal a=Duel.GetAttacker()',
  '\tlocal d=Duel.GetAttackTarget()',
  '\tif not a:IsRelateToBattle() or not d:IsRelateToBattle() then return end',
  '\tif a:IsControler(1-tp) then a,d=d,a end',
  '\tlocal res=Duel.RockPaperScissors()',
  '\tif res==tp then',
  '\t\tDuel.Remove(d,POS_FACEDOWN,REASON_RULE)',
  '\telse',
  '\t\tDuel.Remove(a,POS_FACEDOWN,REASON_RULE)',
  '\tend',
  'end',
].join('\n');

test('ROCK_PAPER_SCISSORS is reached through Transmission Gear Lua inside the live WASM Damage Step', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const fixtureId = id('Earthshaker');
  assert.ok(bundle.scripts['c60866277.lua'], 'the CDB-backed test card must have a script slot');
  bundle.scripts['c60866277.lua'] = TRANSMISSION_GEAR_LUA;
  let gearActivated = false;
  const rejected: string[] = [];
  const uiEvents: import('../../src/engine/duel').UIEvent[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') return prompt.actions.find(item => item.a === 'phase' && item.to === 'EP') ?? SURRENDER;
    if (prompt.t === 'chain') {
      const gear = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Earthshaker');
      if (gear && !gearActivated) { gearActivated = true; return gear; }
      return null;
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [id('Battle Ox')], opponentMonsters: [blueEyes()],
      traps: [fixtureId], extra: [],
    }, 0, seeded('20261124', '73', '79', '83'));
    const rpsPrompts = trace.prompts.filter(message => message.type === OcgMessageType.ROCK_PAPER_SCISSORS);
    const damageStepStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const rpsPrompt = trace.timeline.indexOf('prompt:ROCK_PAPER_SCISSORS');
    assert.ok(gearActivated, 'the facedown Trap must activate during battle');
    assert.ok(damageStepStart >= 0, 'the real core must enter the Damage Step');
    assert.ok(rpsPrompts.length >= 1, 'the Lua Duel.RockPaperScissors call must produce a core prompt');
    assert.ok(rpsPrompt > damageStepStart, 'the RPS prompt must occur after Damage Step start');
    const handResults = trace.messages.filter(message => message.type === OcgMessageType.HAND_RES);
    assert.ok(handResults.length >= 1, 'the real Core must emit at least one HAND_RES result after RPS responses');
    assert.equal(rpsPrompts.length, handResults.length * 2,
      'each RPS round must request one choice from each player and then emit one HAND_RES result');
    for (const result of handResults) {
      assert.equal(result.results.length, 2, 'HAND_RES must carry the two player selections');
      assert.ok(result.results.every(choice => Number.isInteger(choice) && choice >= 1 && choice <= 3),
        'the decoded RPS result tuple must contain only the Core Rock/Paper/Scissors values 1 through 3');
    }
    assert.ok(trace.timeline.lastIndexOf('message:HAND_RES') > trace.timeline.lastIndexOf('prompt:ROCK_PAPER_SCISSORS'),
      'the final HAND_RES must follow the final live Rock/Paper/Scissors prompt');
    const resultEvents = uiEvents.filter(event => event.t === 'rpsResult');
    assert.equal(resultEvents.length, handResults.length, 'every live HAND_RES must reach the UI event stream');
    resultEvents.forEach((event, index) => {
      assert.deepEqual(event.players, [0, 1], 'Core player indices must be mapped to the duel sides');
      assert.deepEqual(event.choices, handResults[index].results, 'the UI event must preserve both actual Core choices');
    });
    assert.equal(duel.players.flatMap(player => player.banished).length, 1,
      'Transmission Gear must remove exactly one battling monster face-down');
    assert.deepEqual(rejected, [], 'OCGCore must accept the live Rock/Paper/Scissors response');
  } finally { duel.stop(); }
});

test('the pinned OCGCore orders simultaneous Sangan and Witch triggers with forced SELECT_CHAIN rather than SORT_CHAIN', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const raigeki = id('Raigeki');
  let activated = false;
  const rejected: string[] = [];
  const triggerOrder: { card: string; link: number }[] = [];
  const duel = new OcgDuel([deck(id('Mystic Tomato')), deck(id('Mystic Tomato'))], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Raigeki');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') {
      if (!dandylionActivated) dandylionActivated = true;
      return true;
    }
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && ['Sangan', 'Witch of the Black Forest'].includes(event.card.def.name)) {
      triggerOrder.push({ card: event.card.def.name, link: event.link });
    }
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [raigeki], monsters: [],
      opponentMonsters: [id('Sangan'), id('Witch of the Black Forest')],
      traps: [], extra: [],
    }, 0, seeded('20261124', '89', '97', '101'));
    const legacySortPrompts = trace.prompts.filter(message => message.type === OcgMessageType.SORT_CHAIN);
    const simultaneousPrompt = trace.prompts.find(message => message.type === OcgMessageType.SELECT_CHAIN
      && message.forced && message.selects.length === 2);
    assert.ok(activated, 'Raigeki must resolve through the real duel runtime');
    assert.equal(legacySortPrompts.length, 0,
      'the pinned OCGCore must not be reported as emitting legacy SORT_CHAIN when it uses SELECT_CHAIN');
    assert.ok(simultaneousPrompt, 'the real core must expose both simultaneous triggers in one forced SELECT_CHAIN prompt');
    assert.deepEqual(simultaneousPrompt.selects.map((card) => card.code).sort((a: number, b: number) => a - b),
      [26202165, 78010363], 'the live SELECT_CHAIN prompt must contain Sangan and Witch');
    assert.equal(triggerOrder.length, 2, 'both simultaneous triggers must activate as real chain links');
    assert.deepEqual(triggerOrder.map(item => item.card).sort(), ['Sangan', 'Witch of the Black Forest'].sort());
    assert.deepEqual(triggerOrder.map(item => item.link).sort((a, b) => a - b), [1, 2]);
    assert.equal(trace.timeline.filter(item => item === 'message:CHAINING').length, 3,
      'Raigeki plus both simultaneous trigger effects must become actual chain links');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Sangan'));
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Witch of the Black Forest'));
    assert.deepEqual(rejected, [], 'the live OCGCore core must accept both forced SELECT_CHAIN trigger activations');
  } finally { duel.stop(); }
});

test('three-link chain pays discard and LP costs, negates the middle activation, and resolves in reverse order', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const potOfGreed = id('Pot of Greed');
  const sevenTools = id('Seven Tools of the Bandit');
  const magicJammer = id('Magic Jammer');
  let activated = false;
  const activationLinks: { card: string; link: number }[] = [];
  const resolutions: { card: string; link: number; negated: boolean }[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') {
      return prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Seven Tools of the Bandit') ?? null;
    }
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') {
      dandylionActivated = true;
      return true;
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate') activationLinks.push({ card: event.card.def.name, link: event.link });
    if (event.t === 'resolve') resolutions.push({ card: event.card.def.name, link: event.link, negated: event.negated });
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [potOfGreed], monsters: [], opponentMonsters: [], opponentHand: [blueEyes()],
      traps: [sevenTools], opponentTraps: [magicJammer], extra: [],
    }, 0, seeded('20261124', '103', '107', '109'));
    assert.ok(activated);
    assert.deepEqual(activationLinks, [
      { card: 'Pot of Greed', link: 1 },
      { card: 'Magic Jammer', link: 2 },
      { card: 'Seven Tools of the Bandit', link: 3 },
    ], 'all three chain links must form in activation order; prompts=' + trace.prompts.map(m => OcgMessageType[m.type]).join(','));
    assert.deepEqual(resolutions.map(link => [link.card, link.link]), [
      ['Seven Tools of the Bandit', 3], ['Magic Jammer', 2], ['Pot of Greed', 1],
    ]);
    assert.equal(resolutions.find(link => link.card === 'Magic Jammer')?.negated, true);
    assert.equal(duel.players[0].lp, 7000, 'Seven Tools must pay its 1000 LP activation cost');
    assert.equal(duel.players[1].hand.length, 0, 'Magic Jammer must discard the one fixture card from the opponent hand as its activation cost');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Magic Jammer'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Seven Tools of the Bandit'));
    assert.equal(duel.players[0].hand.length, 3, 'the one initial turn draw plus Pot of Greed must produce three cards after resolution');
    assert.deepEqual(rejected, [], 'OCGCore must accept the three-link chain and both activation costs');
  } finally { duel.stop(); }
});

test('equip/target UIDs stay synchronized through activation and destruction after every core transition batch', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const pendant = id('Black Pendant');
  const mst = id('Mystical Space Typhoon');
  let stage = 0;
  let blueEyesUid: number | undefined;
  const wire: string[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      blueEyesUid ??= duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon')?.uid;
      if (stage === 0) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Black Pendant');
        if (action) { stage = 1; return action; }
      }
      if (stage === 1) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Mystical Space Typhoon');
        if (action) { stage = 2; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const wanted = stage === 1 ? 'Blue-Eyes White Dragon' : 'Black Pendant';
      const target = prompt.cards.find(card => card.def.name === wanted);
      assert.ok(target, 'the effect must present ' + wanted + ' as its target');
      return [target];
    }
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const audit = attachProjectionAudit(duel);
  projectionWrapUpdate(duel, async (message, next) => {
    wire.push(OcgMessageType[message.type] ?? String(message.type));
    await next(message);
  });
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [pendant, mst], monsters: [blueEyes()], opponentMonsters: [],
      traps: [], extra: [],
    }, 0, seeded('20261124', '113', '127', '131'));
    assert.equal(stage, 2, 'both Equip Spell activation and MST destruction must resolve');
    const monster = duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon');
    assert.ok(monster);
    assert.equal(monster.uid, blueEyesUid, 'the equipped monster must keep its UID after the Equip Spell leaves');
    assert.equal(monster.targetedCards, undefined, 'the monster must not retain a reverse target relation after its Equip leaves');
    assert.equal(duel.players[0].gy.some(card => card.def.name === 'Black Pendant'), true);
    assert.ok(wire.includes('BECOME_TARGET') && wire.includes('EQUIP') && wire.includes('MOVE'),
      'the core must send temporary target, Equip and move transitions; saw ' + wire.join(', '));
    assert.ok(audit.snapshots >= 4, 'expected multiple authoritative projection snapshots; got ' + audit.snapshots);
    assert.ok(audit.uidMoveChecks > 0, 'at least one public-zone MOVE must preserve the original Card UID');
    assert.ok(audit.equipRelationsSeen > 0, 'the audit must observe a live Equip UID relation');
    assert.ok(audit.snapshots >= 4, 'every transition snapshot must reconcile the Equip target by UID');
    assert.deepEqual(rejected, [], 'all live target/equip responses must be accepted');
  } finally { duel.stop(); }
});


test('Honest chains as a Quick Effect in the real Damage Step and its battle calculation resolves correctly', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const honest = id('Honest');
  let attacked = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const attack = prompt.actions.find(item => item.a === 'attack'
        && item.card.def.name === 'Blue-Eyes White Dragon'
        && item.target?.def.name === 'Shining Angel');
      if (attack) { attacked = true; return attack; }
      const battlePhase = prompt.actions.find(item => item.a === 'phase' && item.to === 'BP');
      if (battlePhase) return battlePhase;
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      // first=1 maps core player 1 to the human; put the human attacker in the opponent* fixture arrays.
      hand: [honest], monsters: [id('Shining Angel')],
      opponentMonsters: [blueEyes()], opponentHand: [],
      traps: [], extra: [],
    }, 1, seeded('20261124', '137', '139', '149'));
    const damageStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const selectChainMessages = trace.prompts.filter(message => message.type === OcgMessageType.SELECT_CHAIN);
    const chainPromptTimelineIndexes = trace.timeline
      .map((entry, index) => entry === 'prompt:SELECT_CHAIN' ? index : -1).filter(index => index >= 0);
    const honestPromptIndex = selectChainMessages.findIndex((message, index) =>
      message.selects.some((selection) => selection.code === 37742478)
      && (chainPromptTimelineIndexes[index] ?? -1) > damageStart);
    const honestPromptTimelineIndex = honestPromptIndex < 0 ? -1 : chainPromptTimelineIndexes[honestPromptIndex];
    const honestChainIndex = honestPromptTimelineIndex < 0
      ? -1 : trace.timeline.indexOf('message:CHAINING', honestPromptTimelineIndex + 1);
    assert.ok(attacked, 'the human Blue-Eyes must attack the opponent Shining Angel');
    assert.ok(damageStart >= 0, 'the core must enter a real Damage Step');
    assert.ok(honestPromptIndex >= 0, 'a post-DAMAGE_STEP_START SELECT_CHAIN prompt must offer Honest');
    assert.ok(honestChainIndex > honestPromptTimelineIndex,
      'the core must form a chain link after the Damage Step Honest prompt; timeline=' + trace.timeline.join(','));
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Honest'),
      'the opponent Honest must be sent from hand to the Graveyard as its activation cost');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Shining Angel'),
      'the LIGHT monster must survive the boosted damage calculation');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'the attacking Blue-Eyes must be destroyed by the boosted battle');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Quick Effect during Damage Step');
  } finally { duel.stop(); }
});;


test('four-link counter-trap chain pays discard and LP costs, negates two activations, and resolves in reverse order', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const pot = id('Pot of Greed');
  const jammer = id('Magic Jammer');
  const seven = id('Seven Tools of the Bandit');
  const solemn = id('Solemn Judgment');
  const filler = codeFor(blueEyes());
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 151n, 157n, 163n], {
      hand: [pot], monsters: [], traps: [seven], opponentMonsters: [],
      opponentHand: [blueEyes()], opponentTraps: [jammer, solemn], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let jammerActivated = false;
  let sevenActivated = false;
  let solemnActivated = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const chooseNamed = (choices: ReturnType<typeof decision>['choices'], name: string) =>
    choices.find(choice => choice.label.includes(name));

  try {
    let chainEnded = false;
    for (let guard = 0; guard < 80 && !chainEnded; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.ended) break;
      chainEnded = next.messages.some(message => message.type === OcgMessageType.CHAIN_END);
      if (chainEnded) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the live core must either end or provide its next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = chooseNamed(mapped.choices, 'Pot of Greed');
        assert.ok(action, 'player 0 must receive a legal Pot of Greed activation');
        response = action.response;
        selected = action.label;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const wanted = prompt.player === 0 ? 'Seven Tools of the Bandit'
          : !jammerActivated ? 'Magic Jammer' : 'Solemn Judgment';
        const action = chooseNamed(mapped.choices, wanted);
        if (action) {
          response = action.response;
          selected = action.label;
          if (wanted === 'Magic Jammer') jammerActivated = true;
          if (wanted === 'Seven Tools of the Bandit') sevenActivated = true;
          if (wanted === 'Solemn Judgment') solemnActivated = true;
        } else {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          assert.ok(pass && !prompt.forced, 'only an optional chain window may be passed; wanted ' + wanted);
          response = pass.response;
          selected = pass.label;
        }
      } else if (mapped.selection) {
        const preferred = mapped.selection.labels.findIndex(label => label.includes('Blue-Eyes White Dragon'));
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = preferred >= 0 ? [preferred] : Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the scripted response must satisfy the live selection constraints');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the runtime prompt must have a supported legal response: ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const discardedBlueEyes = messages.some(message => message.type === OcgMessageType.MOVE
      && message.card === codeFor(blueEyes()) && message.to?.location === OcgLocation.GRAVE);
    assert.ok(chainEnded, 'the four-link chain must reach CHAIN_END; prompts=' + JSON.stringify(prompts));
    assert.deepEqual(chaining.map(message => nameForCode(message.code)), [
      'Pot of Greed', 'Magic Jammer', 'Seven Tools of the Bandit', 'Solemn Judgment',
    ]);
    assert.deepEqual(solved.map(message => message.chain_size), [4, 3, 2, 1],
      'all four links must finish in reverse activation order');
    assert.deepEqual(negated.map(message => message.chain_size).sort((a: number, b: number) => a - b), [1, 3],
      'Solemn Judgment must negate Seven Tools, then Magic Jammer must negate Pot of Greed');
    assert.deepEqual(costs.map(message => message.amount).sort((a: number, b: number) => a - b), [1000, 4000],
      'Seven Tools must pay 1000 LP and Solemn Judgment must pay half of 8000 LP');
    assert.ok(discardedBlueEyes, 'Magic Jammer must pay its discard cost by moving Blue-Eyes from hand to Graveyard');
    assert.ok(jammerActivated && sevenActivated && solemnActivated, 'all three counter-trap response choices must be exercised');
    assert.deepEqual(prompts.filter(prompt => prompt.type === 'SELECT_CARD').map(prompt => prompt.player), [1],
      'the discard selection must be requested from Magic Jammer controller');
    assert.deepEqual(messages.filter(message => message.type === OcgMessageType.CHAIN_END).length, 1);
  } finally {
    session.close();
  }
});



test('Rush Recklessly boosts the attacker during a real Damage Step and changes the battle result', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const rush = id('Rush Recklessly');
  const { codeFor } = cardCatalog(bundle);
  const rushCode = codeFor(rush);
  const rushLua = bundle.scripts[`c${rushCode}.lua`];
  assert.ok(rushLua, 'the pinned production bundle must include Rush Recklessly Lua');
  assert.ok(rushLua.includes('TIMING_DAMAGE_STEP'), 'Rush Recklessly must advertise Damage Step timing');

  const attacker = id('Battle Ox');
  const defender = id('Gene-Warped Warwolf');
  let attackSelected = false;
  let rushActivated = false;
  let attackerSelected = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (rushActivated) return SURRENDER;
      const attack = prompt.actions.find(action => action.a === 'attack'
        && action.card.def.name === 'Battle Ox'
        && action.target?.def.name === 'Gene-Warped Warwolf');
      if (attack) {
        attackSelected = true;
        return attack;
      }
      const battlePhase = prompt.actions.find(action => action.a === 'phase' && action.to === 'BP');
      if (battlePhase) return battlePhase;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      if (!trace.timeline.includes('message:DAMAGE_STEP_START')) return null;
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Rush Recklessly');
      if (action) {
        rushActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Battle Ox');
      if (target) {
        attackerSelected = true;
        return [target];
      }
      return prompt.cards.slice(0, Math.max(prompt.min, 1));
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [defender], opponentMonsters: [attacker], opponentHand: [rush],
      traps: [], opponentTraps: [], extra: [],
    }, 1, seeded('20261124', '181', '191', '193'));

    const damageStepStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const selectChainMessages = trace.prompts.filter(message => message.type === OcgMessageType.SELECT_CHAIN);
    const chainPromptTimelineIndexes = trace.timeline
      .map((entry, index) => entry === 'prompt:SELECT_CHAIN' ? index : -1).filter(index => index >= 0);
    const rushPromptIndex = selectChainMessages.findIndex((message, index) =>
      message.selects.some((selection) => selection.code === rushCode)
      && (chainPromptTimelineIndexes[index] ?? -1) > damageStepStart);
    assert.ok(attackSelected, 'Battle Ox must attack Gene-Warped Warwolf');
    assert.ok(damageStepStart >= 0, 'the real OCGCore must enter Damage Step');
    assert.ok(rushPromptIndex >= 0, 'the post-DAMAGE_STEP_START chain window must offer Rush Recklessly');
    assert.ok(rushActivated, 'Rush Recklessly must be activated in the Damage Step');
    assert.ok(attackerSelected, 'Rush Recklessly must target the attacking Battle Ox');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Battle Ox'),
      'Battle Ox must survive after its ATK increases from 1700 to 2400');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Gene-Warped Warwolf'),
      'the 2000 ATK defender must be destroyed by the boosted attacker');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Rush Recklessly'),
      'the activated Quick-Play Spell must leave the field for the Graveyard');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Damage Step activation and target response');
  } finally { duel.stop(); }
});

test('Shrink uses the pinned Project Ignis Damage Step script to reverse a live battle', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const shrink = id('Shrink');
  const { codeFor } = cardCatalog(bundle);
  const shrinkCode = codeFor(shrink);
  const shrinkLua = bundle.scripts[`c${shrinkCode}.lua`];
  assert.ok(shrinkLua, 'the pinned production bundle must include Shrink Lua');
  assert.ok(shrinkLua.includes('SetHintTiming(TIMING_DAMAGE_STEP)'), 'Shrink must advertise Damage Step timing');
  assert.ok(shrinkLua.includes('EFFECT_FLAG_DAMAGE_STEP'), 'Shrink must carry the Damage Step activation flag');
  assert.ok(shrinkLua.includes('aux.StatChangeDamageStepCondition'), 'Shrink must use the pinned Damage Step condition');
  assert.ok(shrinkLua.includes('EFFECT_SET_BASE_ATTACK'), 'Shrink must apply a base ATK change');

  const attacker = blueEyes();
  const defender = id('Gene-Warped Warwolf');
  let attackSelected = false;
  const humanMainActions: string[] = [];
  let attackEventObserved = false;
  let shrinkActivated = false;
  let attackerSelected = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      humanMainActions.push(`${prompt.phase}: ${prompt.actions.map(action =>
        action.a === 'attack' ? `attack:${action.card.def.name}->${action.target?.def.name ?? 'direct'}`
          : action.a === 'phase' ? `phase:${action.to}` : action.a).join(',')}`);
      if (shrinkActivated) return SURRENDER;
      const attack = prompt.actions.find(action => action.a === 'attack'
        && action.card.def.name === 'Blue-Eyes White Dragon'
        && action.target?.def.name === 'Gene-Warped Warwolf');
      if (attack) {
        attackSelected = true;
        return attack;
      }
      const battlePhase = prompt.actions.find(action => action.a === 'phase' && action.to === 'BP');
      if (battlePhase) return battlePhase;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      if (!trace.timeline.includes('message:DAMAGE_STEP_START')) return null;
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Shrink');
      if (action) {
        shrinkActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
      if (target) {
        attackerSelected = true;
        return [target];
      }
      return prompt.cards.slice(0, Math.max(prompt.min, 1));
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'attack' && event.attacker.def.name === 'Blue-Eyes White Dragon'
      && event.target?.def.name === 'Gene-Warped Warwolf') attackEventObserved = true;
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [defender], opponentMonsters: [attacker], opponentHand: [shrink],
      traps: [], opponentTraps: [], extra: [],
    }, 1, seeded('20261124', '167', '173', '179'));

    const damageStepStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const selectChainMessages = trace.prompts.filter(message => message.type === OcgMessageType.SELECT_CHAIN);
    const chainPromptTimelineIndexes = trace.timeline
      .map((entry, index) => entry === 'prompt:SELECT_CHAIN' ? index : -1).filter(index => index >= 0);
    const shrinkPromptIndex = selectChainMessages.findIndex((message, index) =>
      message.selects.some((selection) => selection.code === shrinkCode)
      && (chainPromptTimelineIndexes[index] ?? -1) > damageStepStart);
    const boardState = duel.players.map(player =>
      `${player.name}/side${player.side} monsters=[${player.m.filter(Boolean).map(card => card!.def.name).join(',')}], spells=[${player.s.filter(Boolean).map(card => card!.def.name).join(',')}]`).join(' | ');
    const corePromptState = trace.prompts.map(message =>
      `${OcgMessageType[message.type] ?? message.type}:P${message.player}`).join(',');
    assert.ok(attackSelected, 'the human must select the legal Blue-Eyes White Dragon attack on Gene-Warped Warwolf; main actions='
      + humanMainActions.join(' || ') + '; board=' + boardState + '; core prompts=' + corePromptState + '; timeline=' + trace.timeline.join(','));
    assert.ok(damageStepStart >= 0, 'the real OCGCore must enter the Damage Step');
    assert.ok(shrinkPromptIndex >= 0, 'the post-DAMAGE_STEP_START SELECT_CHAIN must offer the real Shrink card');
    assert.ok(shrinkActivated, 'the human attacker must activate the Set Quick-Play Spell');
    assert.ok(attackerSelected, 'Shrink must target the attacking Blue-Eyes White Dragon');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'Blue-Eyes reduced to half original ATK must lose the battle and go to the Graveyard');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Gene-Warped Warwolf'),
      'Gene-Warped Warwolf must survive after Shrink reverses the battle outcome');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Shrink'),
      'the activated Quick-Play Spell must leave the field for the Graveyard');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Damage Step activation and target response');
  } finally { duel.stop(); }
});


test('the pinned core emits SORT_CHAIN for simultaneous attack-cost effects and accepts its ordered response', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const blueEyes = id('Blue-Eyes White Dragon');
  const fieldCostHost = id('Battle Ox');
  const defender = id('Gene-Warped Warwolf');
  const blueCode = codeFor(blueEyes);
  const hostCode = codeFor(fieldCostHost);
  const defenderCode = codeFor(defender);

  bundle.scripts['c' + blueCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE)',
    '  e:SetCode(EFFECT_ATTACK_COST)',
    '  e:SetOperation(function(e,tp) Duel.Hint(HINT_MESSAGE,tp,91001) end)',
    '  c:RegisterEffect(e)',
    'end',
  ].join('\n');
  bundle.scripts['c' + hostCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_FIELD)',
    '  e:SetCode(EFFECT_ATTACK_COST)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_PLAYER_TARGET)',
    '  e:SetTargetRange(1,0)',
    '  e:SetOperation(function(e,tp) Duel.Hint(HINT_MESSAGE,tp,91002) end)',
    '  c:RegisterEffect(e)',
    'end',
  ].join('\n');

  const filler = codeFor(id('Mystic Tomato'));
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 197n, 199n, 211n], {
      hand: [], monsters: [blueEyes, fieldCostHost], opponentMonsters: [defender],
      traps: [], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const responses: OcgResponse[] = [];
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const playerTurns = [0, 0];
  let sortPromptCount = 0;
  let attackSelected = false;
  let attackTurn = -1;

  try {
    for (let guard = 0; guard < 100; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const completedCostHints = messages.filter(message => message.type === OcgMessageType.HINT
        && [91001, 91002].includes(Number(message.hint)));
      if (sortPromptCount > 0 && completedCostHints.length === 2) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'OCGCore must provide a prompt or finish the duel');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        // The first turn is deliberately skipped. Battle Phase attacks are not legal on turn 1.
        const isSecondTurnForAttacker = prompt.player === 0 && playerTurns[0] >= 2;
        const wanted = isSecondTurnForAttacker ? 'Battle Phase' : 'End turn';
        const choice = mapped.choices.find(item => item.label === wanted);
        assert.ok(choice, 'the driver must be able to select ' + wanted + '; offered=' + mapped.choices.map(x => x.label).join(','));
        response = choice.response;
      } else if (prompt.type === OcgMessageType.SELECT_BATTLECMD) {
        const index = prompt.attacks.findIndex((loc) => loc.code === blueCode);
        if (index < 0) {
          const end = mapped.choices.find(item => item.label === 'End turn')
            ?? mapped.choices.find(item => item.label === 'Main Phase 2');
          assert.ok(end, 'a non-attacking Battle Phase must offer a legal phase transition');
          response = end.response;
        } else {
          const attack = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_BATTLECMD && choice.response.index === index);
          assert.ok(attack, 'the adapter must expose the Blue-Eyes attack command');
          response = attack.response;
          attackSelected = true;
          attackTurn = playerTurns[0];
        }
      } else if (prompt.type === OcgMessageType.SORT_CHAIN) {
        sortPromptCount++;
        const sortCards = prompt.cards.map((card) => card.code);
        assert.deepEqual(new Set(sortCards), new Set([blueCode, hostCode]),
          'the live SORT_CHAIN prompt must expose the attacker and the independent field-effect handler');
        assert.ok(mapped.selection, 'SORT_CHAIN must map to an ordered permutation prompt');
        const order = [1, 0];
        assert.ok(mapped.selection.valid(order), 'the selected SORT_CHAIN permutation must be legal');
        response = mapped.selection.response(order);
        assert.equal(response.type, OcgResponseType.SELECT_PLACE,
          'the pinned ocgcore-wasm 0.1.6 sortResponse bridge must use its verified wire-compatible response');
        responses.push({ type: OcgMessageType[prompt.type], order, responseType: response.type });
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const index = prompt.selects.findIndex((loc) => loc.code === defenderCode);
        if (index >= 0) response = mapped.selection.response([index]);
        else {
          const indices = Array.from({ length: Math.max(prompt.min, 1) }, (_value, i) => i);
          assert.ok(mapped.selection?.valid(indices), 'the fallback selection must satisfy the live prompt');
          response = mapped.selection.response(indices);
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const pass = mapped.choices.find(choice => choice.label === 'Pass');
        assert.ok(pass || mapped.choices.length, 'the chain prompt must have a legal answer');
        response = pass?.response ?? mapped.choices[0].response;
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, i) => i);
        assert.ok(mapped.selection.valid(indices), 'the deterministic prompt fallback must be legal');
        response = mapped.selection.response(indices);
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the prompt must expose a legal default choice');
        response = choice.response;
      }
      session.respond(response);
    }

    const sortMessages = messages.filter(message => message.type === OcgMessageType.SORT_CHAIN);
    const markers = messages.filter(message => message.type === OcgMessageType.HINT
      && [91001, 91002].includes(Number(message.hint))).map(message => Number(message.hint));
    assert.ok(attackSelected && attackTurn >= 2, 'Blue-Eyes must attack on its second turn after the turn-one restriction');
    assert.equal(sortPromptCount, 1, 'two simultaneous EFFECT_ATTACK_COST operations must emit one SORT_CHAIN message');
    assert.equal(sortMessages.length, 1, 'the runtime wire must contain the actual SORT_CHAIN message type');
    assert.deepEqual(markers, [91002, 91001],
      'the selected permutation [field host, attacker] must be reflected by the two real Lua cost operations');
    assert.equal(responses[0]?.responseType, OcgResponseType.SELECT_PLACE);
  } finally {
    session.close();
  }
});

test('five-link chain combines a Quick-Play Spell, discard and LP costs, and two activation negations', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const pot = id('Pot of Greed');
  const book = id('Book of Moon');
  const jammer = id('Magic Jammer');
  const solemn = id('Solemn Judgment');
  const seven = id('Seven Tools of the Bandit');
  const fieldMonster = id('Battle Ox');
  const discardCard = blueEyes();
  const filler = codeFor(id('Mystic Tomato'));
  const potCode = codeFor(pot);
  const bookCode = codeFor(book);
  const jammerCode = codeFor(jammer);
  const solemnCode = codeFor(solemn);
  const sevenCode = codeFor(seven);
  const fieldMonsterCode = codeFor(fieldMonster);
  const discardCode = codeFor(discardCard);
  const core = await createCore({ sync: true });
  // P0 activates Pot; P1 chains Book; P0 responds with Magic Jammer; P1 chains Seven Tools; P0 responds with Solemn.
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 223n, 227n, 229n], {
      hand: [pot, discardCard], monsters: [], traps: [jammer, solemn],
      opponentMonsters: [fieldMonster], opponentHand: [], opponentTraps: [book, seven], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let jammerActivated = false;
  let bookActivated = false;
  let solemnActivated = false;
  let sevenActivated = false;
  let potActivated = false;
  let deckCountBeforePot = -1;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const chooseNamed = (choices: ReturnType<typeof decision>['choices'], name: string) =>
    choices.find(choice => choice.label.includes(name));

  try {
    let chainEnded = false;
    for (let guard = 0; guard < 100 && !chainEnded; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.ended) break;
      chainEnded = next.messages.some(message => message.type === OcgMessageType.CHAIN_END);
      if (chainEnded) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the real core must finish or request the next input');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = chooseNamed(mapped.choices, 'Pot of Greed');
        if (action) {
          assert.equal(prompt.player, 0, 'only player 0 owns the fixture Pot of Greed');
          response = action.response;
          selected = action.label;
          deckCountBeforePot = session.cards(0, OcgLocation.DECK).length;
          potActivated = true;
        } else {
          const end = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(end, 'the player without Pot of Greed must be able to end the opening turn');
          response = end.response;
          selected = end.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const currentLinks = messages.filter(message => message.type === OcgMessageType.CHAINING);
        const wanted = prompt.player === 0
          ? (!jammerActivated ? 'Magic Jammer' : !solemnActivated ? 'Solemn Judgment' : undefined)
          : (!bookActivated ? 'Book of Moon' : !sevenActivated ? 'Seven Tools of the Bandit' : undefined);
        // Ignore opening response windows; Pot of Greed must start the chain from Main Phase.
        const action = currentLinks.length > 0 && wanted ? chooseNamed(mapped.choices, wanted) : undefined;
        if (!action) {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          const currentLinks = messages.filter(message => message.type === OcgMessageType.CHAINING)
            .map(message => nameForCode(message.code));
          assert.ok(pass && (!wanted || currentLinks.length === 0 || !wanted),
            'a player may pass an empty opening window or a window after its required counter has been used; wanted='
              + wanted + '; offered=' + mapped.choices.map(choice => choice.label).join(',')
              + '; links=' + currentLinks.join(' -> '));
          response = pass.response;
          selected = pass.label;
        } else {
          response = action.response;
          selected = action.label;
          if (wanted === 'Magic Jammer') jammerActivated = true;
          if (wanted === 'Book of Moon') bookActivated = true;
          if (wanted === 'Solemn Judgment') solemnActivated = true;
          if (wanted === 'Seven Tools of the Bandit') sevenActivated = true;
        }
      } else if (mapped.selection) {
        const targetCode = prompt.type === OcgMessageType.SELECT_CARD
          ? (prompt.selects.some((loc) => loc.code === fieldMonsterCode) ? fieldMonsterCode : discardCode)
          : 0;
        const wantedLabel = targetCode === fieldMonsterCode ? 'Battle Ox'
          : targetCode === discardCode ? 'Blue-Eyes White Dragon' : undefined;
        const index = wantedLabel ? mapped.selection.labels.findIndex(label => label.includes(wantedLabel)) : -1;
        const indices = index >= 0 ? [index]
          : Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, i) => i);
        assert.ok(mapped.selection.valid(indices), 'the selected cards must satisfy the live prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(i => mapped.selection!.labels[i]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'a legal prompt response must be present');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const codeNames = chaining.map(message => nameForCode(message.code));
    const p0Hand = session.cards(0, OcgLocation.HAND);
    const p1Hand = session.cards(1, OcgLocation.HAND);
    const p1Monster = session.cards(1, OcgLocation.MZONE)[0];

    assert.ok(potActivated && chainEnded, 'the five-link chain must begin with Pot and reach CHAIN_END; prompts=' + JSON.stringify(prompts));
    assert.equal(chained.length, 5, 'Core must emit one CHAINED marker for each accepted chain link');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED must report the same 1-based chain sizes as the corresponding CHAINING messages');
    assert.deepEqual(codeNames, [
      'Pot of Greed', 'Book of Moon', 'Magic Jammer', 'Seven Tools of the Bandit', 'Solemn Judgment',
    ], 'the Quick-Play Spell must chain before the Counter Trap sequence');
    assert.deepEqual(solved.map(message => message.chain_size), [5, 4, 3, 2, 1],
      'all five links must resolve in reverse activation order');
    assert.deepEqual(negated.map(message => message.chain_size).sort((a: number, b: number) => a - b), [2, 4],
      'Magic Jammer must negate Book of Moon and Solemn Judgment must negate Seven Tools');
    assert.deepEqual(costs.map(message => message.amount).sort((a: number, b: number) => a - b), [1000, 4000],
      'Seven Tools and Solemn Judgment must each pay their costs even though their activations are negated');
    const discardMoves = messages.filter(message => message.type === OcgMessageType.MOVE)
      .map(message => ({ card: message.card, from: message.from, to: message.to }));
    const selectedCardPrompts = prompts.filter(prompt => prompt.type === 'SELECT_CARD');
    const discardPrompts = selectedCardPrompts.filter(prompt => prompt.selected.includes('Blue-Eyes White Dragon'));
    assert.deepEqual(discardPrompts.map(prompt => prompt.player), [0],
      'Magic Jammer must request its Blue-Eyes discard from the player who activated it');
    assert.ok(selectedCardPrompts.some(prompt => prompt.player === 1 && prompt.selected.includes('Battle Ox')),
      'Book of Moon must request its target from the player controlling the targeted monster');
    assert.ok(messages.some(message => message.type === OcgMessageType.MOVE
      && message.card === discardCode && message.to?.location === OcgLocation.GRAVE),
      'Magic Jammer must move Blue-Eyes to the Graveyard as its activation cost; discardCode=' + discardCode
        + '; selected=' + JSON.stringify(selectedCardPrompts) + '; moves=' + JSON.stringify(discardMoves));
    assert.ok(!p0Hand.some(card => card.code === discardCode),
      'the selected Blue-Eyes discard must no longer be in player 0 hand');
    assert.ok(p0Hand.every(card => card.code !== potCode && card.code !== discardCode),
      'Pot of Greed and the discarded Blue-Eyes must both leave player 0 hand');
    const deckCountAfterPot = session.cards(0, OcgLocation.DECK).length;
    assert.ok(deckCountBeforePot >= 2, 'the deck count must be captured before Pot resolves');
    assert.equal(deckCountBeforePot - deckCountAfterPot, 2,
      'Pot of Greed must remove exactly two cards from the Deck after its activation; hand='
        + JSON.stringify(p0Hand.map(card => card.code)));
    assert.equal(p1Hand.length, 0, 'player 1 starts with no cards in hand');
    assert.ok(p1Monster && p1Monster.position === OcgPosition.FACEUP_ATTACK,
      'Book of Moon activation must be negated, leaving Battle Ox face-up');
    assert.ok(jammerActivated && bookActivated && solemnActivated && sevenActivated);
    assert.ok(chaining.some(message => message.code === potCode));
    assert.ok(chaining.some(message => message.code === bookCode));
    assert.ok(chaining.some(message => message.code === jammerCode));
    assert.ok(chaining.some(message => message.code === solemnCode));
    assert.ok(chaining.some(message => message.code === sevenCode));
    assert.equal(messages.filter(message => message.type === OcgMessageType.CHAIN_END).length, 1);
  } finally {
    session.close();
  }
});

test('three monster effects triggered by the same destruction are offered together and all form chain links', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const raigeki = id('Raigeki');
  const triggerNames = ['Sangan', 'Witch of the Black Forest', 'Dandylion'];
  let activated = false;
  const triggerOrder: { card: string; link: number }[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(id('Mystic Tomato')), deck(id('Mystic Tomato'))], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Raigeki');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && triggerNames.includes(event.card.def.name)) {
      triggerOrder.push({ card: event.card.def.name, link: event.link });
    }
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [raigeki], monsters: [],
      opponentMonsters: [id('Sangan'), id('Witch of the Black Forest'), id('Dandylion')],
      traps: [], extra: [],
    }, 0, seeded('20261124', '233', '239', '241'));

    const simultaneous = trace.prompts.find(message => message.type === OcgMessageType.SELECT_CHAIN
      && message.forced && message.selects.length === 3);
    assert.ok(activated, 'Raigeki must resolve on the real core');
    assert.ok(simultaneous, 'the core must expose all three simultaneous monster triggers in one mandatory SELECT_CHAIN prompt');
    assert.deepEqual(simultaneous.selects.map((card) => card.code).sort((a: number, b: number) => a - b),
      [26202165, 15341821, 78010363].sort((a, b) => a - b));
    assert.equal(triggerOrder.length, 3, 'all three monster triggers must become real links');
    assert.deepEqual(triggerOrder.map(item => item.card).sort(), [...triggerNames].sort());
    assert.deepEqual(triggerOrder.map(item => item.link).sort((a, b) => a - b), [1, 2, 3]);
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Sangan'));
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Witch of the Black Forest'));
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Dandylion'));
    assert.equal(duel.players[1].m.filter(card => card?.def.name.includes('Token')).length, 2,
      'Dandylion must resolve after the simultaneous trigger chain and summon two Fluff Tokens');
    assert.equal(trace.timeline.filter(item => item === 'message:CHAINING').length, 4,
      'Raigeki plus three simultaneous triggers must become four real chain links');
    assert.deepEqual(rejected, [], 'OCGCore must accept all simultaneous trigger selections');
  } finally { duel.stop(); }
});

test('Snatch Steal preserves the equipped monster UID through control transfer and returns it after Equip destruction', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const snatch = id('Snatch Steal');
  const mst = id('Mystical Space Typhoon');
  let stage = 0;
  let stolenUid: number | undefined;
  let takeoverObserved = false;
  let returnObserved = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (stage === 0) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Snatch Steal');
        if (action) return action;
      }
      if (stage === 2) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Mystical Space Typhoon');
        if (action) return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      if (stage === 0) {
        const target = prompt.cards.find(card => card.def.name === 'Battle Ox');
        assert.ok(target, 'Snatch Steal must target the opponent face-up Battle Ox');
        stolenUid = target.uid;
        stage = 2;
        return [target];
      }
      if (stage === 2) {
        const target = prompt.cards.find(card => card.def.name === 'Snatch Steal');
        assert.ok(target, 'Mystical Space Typhoon must target the equipped Snatch Steal');
        stage = 4;
        return [target];
      }
      return prompt.cards.slice(0, Math.max(prompt.min, 1));
    }
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'move' && event.card.def.name === 'Battle Ox') {
      if (event.card.ctrl === 0) takeoverObserved = true;
      if (event.card.ctrl === 1) returnObserved = true;
    }
  }, 8000, 0, 0);
  const audit = attachProjectionAudit(duel);
  const wire: string[] = [];
  projectionWrapUpdate(duel, async (message, next) => {
    wire.push(OcgMessageType[message.type] ?? String(message.type));
    await next(message);
  });
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [snatch, mst], monsters: [], opponentMonsters: [id('Battle Ox')],
      traps: [], extra: [],
    }, 0, seeded('20261124', '251', '257', '263'));

    const returned = duel.players[1].m.find(card => card?.def.name === 'Battle Ox');
    assert.equal(stage, 4, 'Snatch Steal and MST must both resolve');
    assert.ok(takeoverObserved, 'the runtime must move Battle Ox to the Snatch Steal controller');
    assert.ok(returnObserved, 'destroying Snatch Steal must return Battle Ox to its owner');
    assert.ok(returned, 'Battle Ox must end at its original controller');
    assert.equal(returned.uid, stolenUid, 'both control transfers must preserve the same monster UID');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Snatch Steal'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Mystical Space Typhoon'));
    assert.ok(audit.snapshots >= 4, 'all control, Equip, and destruction batches must be reconciled');
    assert.ok(audit.uidMoveChecks >= 2, 'the two MZONE-to-MZONE control transfers must preserve UID identity');
    assert.ok(audit.equipRelationsSeen > 0, 'the projection audit must observe Snatch Steal attached to Battle Ox');
    assert.ok(wire.includes('EQUIP') && wire.includes('MOVE'), 'the core must emit Equip and control-transfer messages');
    assert.deepEqual(rejected, [], 'the core must accept Snatch Steal, target and MST responses');
  } finally { duel.stop(); }
});




test('real OCGCore SWAP preserves equipped target UID through sequence exchange and later Equip destruction', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const blue = blueEyes();
  const blueCode = codeFor(blue);
  const battleOx = id('Battle Ox');
  const pendant = id('Black Pendant');
  const mst = id('Mystical Space Typhoon');

  // Add a deterministic ignition effect to the fixture Blue-Eyes. The pinned WASM Lua runtime
  // must execute Duel.SwapSequence on two face-up MZONE cards controlled by the same player.
  bundle.scripts['c' + blueCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.swap)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.swap(e,tp,eg,ep,ev,re,r,rp)',
    '  local c=e:GetHandler()',
    '  local tc=Duel.GetFieldCard(tp,LOCATION_MZONE,1)',
    '  if tc and tc~=c then Duel.SwapSequence(c,tc) end',
    'end',
  ].join('\n');

  let stage = 0;
  let blueUid: number | undefined;
  let battleOxUid: number | undefined;
  let swapSnapshotObserved = false;
  let destroyedEquipSnapshotObserved = false;
  const targetSelections: string[] = [];
  const wire: string[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      blueUid ??= duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon')?.uid;
      battleOxUid ??= duel.players[0].m.find(card => card?.def.name === 'Battle Ox')?.uid;
      if (stage === 0) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Black Pendant');
        if (action) { stage = 1; return action; }
      }
      if (stage === 1) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Blue-Eyes White Dragon');
        if (action) { stage = 2; return action; }
      }
      if (stage === 2) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Mystical Space Typhoon');
        if (action) { stage = 3; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const wanted = stage === 1 ? 'Blue-Eyes White Dragon' : stage === 3 ? 'Black Pendant' : undefined;
      assert.ok(wanted, 'only the Equip target and the later Equip destruction target should be selected');
      const target = prompt.cards.find(card => card.def.name === wanted);
      assert.ok(target, 'the live target prompt must include ' + wanted);
      targetSelections.push(target.def.name);
      return [target];
    }
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);

  const audit = attachProjectionAudit(duel);
  const swapDiagnostics: SwapDiagnostic[] = [];
  const snapshot = (location: SwapMessage['card1']): CardProjectionSnapshot | undefined => {
    const card = projectionLookup(duel, location);
    return card ? {
      uid: card.uid,
      code: projectionCardCode(duel, card),
      name: card.def.name,
      slot: card.slot,
    } : undefined;
  };
  projectionWrapUpdate(duel, async (message, next) => {
    const name = OcgMessageType[message.type] ?? String(message.type);
    wire.push(name);
    let diagnostic: SwapDiagnostic | undefined;
    if (message.type === OcgMessageType.SWAP) {
      diagnostic = {
        card1: { ...message.card1, current: snapshot(message.card1) },
        card2: { ...message.card2, current: snapshot(message.card2) },
      };
      swapDiagnostics.push(diagnostic);
    }
    await next(message);
    if (diagnostic && message.type === OcgMessageType.SWAP) {
      diagnostic.afterCard1 = snapshot(message.card1);
      diagnostic.afterCard2 = snapshot(message.card2);
    }
  });
  projectionWrapSync(duel, () => {
    const blueCard = duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon');
    const oxCard = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
    const equipCard = duel.players[0].s.find(card => card?.def.name === 'Black Pendant');

    if (wire.includes('SWAP') && !swapSnapshotObserved) {
      assert.ok(blueCard && oxCard && equipCard, 'the authoritative post-SWAP snapshot must contain both monsters and Black Pendant');
      assert.equal(blueCard.slot, 1, 'Blue-Eyes must occupy Battle Ox original sequence after SWAP');
      assert.equal(oxCard.slot, 0, 'Battle Ox must occupy Blue-Eyes original sequence after SWAP');
      assert.equal(blueCard.uid, blueUid, 'SWAP must preserve Blue-Eyes physical Card UID; diagnostics='
        + JSON.stringify({ swapDiagnostics, field: duel.players[0].m.map(card => card && ({
          uid: card.uid, name: card.def.name, slot: card.slot, code: projectionCardCode(duel, card),
        })) }));
      assert.equal(oxCard.uid, battleOxUid, 'SWAP must preserve Battle Ox physical Card UID');
      assert.equal(equipCard.equipTo, blueCard.uid, 'the Equip relation must continue to point to Blue-Eyes UID after SWAP');
      swapSnapshotObserved = true;
    }

    if (swapSnapshotObserved && duel.players[0].gy.some(card => card.def.name === 'Black Pendant')
      && !destroyedEquipSnapshotObserved) {
      assert.ok(blueCard, 'the equipped monster must remain projected after Equip destruction');
      assert.equal(blueCard.slot, 1, 'destroying Black Pendant must not move the swapped monster back');
      assert.equal(blueCard.uid, blueUid, 'destroying the Equip must not replace the target monster UID');
      assert.equal(blueCard.equipTo, undefined, 'the destroyed Equip must not leave a stale outgoing Equip UID');
      destroyedEquipSnapshotObserved = true;
    }
  });
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [pendant, mst],
      monsters: [blue, battleOx],
      opponentMonsters: [],
      traps: [],
      extra: [],
    }, 0, seeded('20261124', '271', '277', '281'));

    const blueCard = duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon');
    const oxCard = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
    assert.equal(stage, 3, 'Black Pendant, Blue-Eyes SwapSequence effect and MST must all resolve');
    assert.deepEqual(targetSelections, ['Blue-Eyes White Dragon', 'Black Pendant']);
    assert.ok(wire.includes('BECOME_TARGET'), 'OCGCore must announce the real Equip and destruction target');
    assert.ok(wire.includes('EQUIP'), 'OCGCore must create the Equip relation');
    assert.ok(wire.includes('SWAP'), 'Duel.SwapSequence must emit the real SWAP message');
    assert.ok(wire.includes('MOVE'), 'the destroyed Equip must leave its field zone through MOVE');
    assert.ok(swapSnapshotObserved, 'the post-SWAP field snapshot must be checked before the later destruction');
    assert.ok(destroyedEquipSnapshotObserved, 'the post-destruction field snapshot must be checked');
    assert.ok(blueCard && oxCard);
    assert.equal(blueCard.uid, blueUid);
    assert.equal(blueCard.slot, 1);
    assert.equal(oxCard.uid, battleOxUid);
    assert.equal(oxCard.slot, 0);
    assert.equal(blueCard.equipTo, undefined);
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Black Pendant'));
    assert.ok(audit.snapshots >= 6, 'each transition batch must reconcile against an authoritative OCGCore snapshot');
    assert.ok(audit.uidMoveChecks > 0, 'public-zone MOVE transitions must preserve provable Card UIDs');
    assert.ok(audit.equipRelationsSeen > 0, 'the snapshot audit must observe the active Equip UID relation');
    assert.deepEqual(rejected, [], 'OCGCore must accept all target, activation and chain responses');
  } finally {
    duel.stop();
  }
});

test('a chained Compulsory Evacuation Device removes Book of Moon target before the Quick-Play effect resolves', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const pot = id('Pot of Greed');
  const book = id('Book of Moon');
  const compulsory = id('Compulsory Evacuation Device');
  const battleOx = id('Battle Ox');
  const potCode = codeFor(pot);
  const bookCode = codeFor(book);
  const compulsoryCode = codeFor(compulsory);
  const battleOxCode = codeFor(battleOx);
  const filler = codeFor(id('Mystic Tomato'));
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 137n, 139n, 149n], {
      hand: [pot], monsters: [], traps: [compulsory],
      opponentMonsters: [battleOx], opponentHand: [], opponentTraps: [book], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const transitions: { messageTypes: string[]; solvedLinks: number[]; p1Mzone: number[]; p1Hand: number[] }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let potActivated = false;
  let bookActivated = false;
  let compulsoryActivated = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const chooseNamed = (choices: ReturnType<typeof decision>['choices'], name: string) =>
    choices.find(choice => choice.label.includes(name));

  try {
    let chainEnded = false;
    for (let guard = 0; guard < 100 && !chainEnded; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        solvedLinks: next.messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED)
          .map(message => message.chain_size),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Hand: session.cards(1, OcgLocation.HAND).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      chainEnded = next.messages.some(message => message.type === OcgMessageType.CHAIN_END);
      if (chainEnded || next.ended) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the live core must either end or provide its next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = prompt.player === 0 ? chooseNamed(mapped.choices, 'Pot of Greed') : undefined;
        if (action) {
          response = action.response;
          selected = action.label;
          potActivated = true;
        } else {
          const end = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(end, 'the player without the fixture Pot must be able to end the opening turn');
          response = end.response;
          selected = end.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const links = messages.filter(message => message.type === OcgMessageType.CHAINING);
        const wanted = links.length === 0 ? undefined
          : prompt.player === 1 && !bookActivated ? 'Book of Moon'
            : prompt.player === 0 && bookActivated && !compulsoryActivated ? 'Compulsory Evacuation Device'
              : undefined;
        const action = wanted ? chooseNamed(mapped.choices, wanted) : undefined;
        if (action) {
          response = action.response;
          selected = action.label;
          if (wanted === 'Book of Moon') bookActivated = true;
          if (wanted === 'Compulsory Evacuation Device') compulsoryActivated = true;
        } else {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          assert.ok(pass, 'every optional chain window must expose Pass; wanted=' + wanted
            + '; player=' + prompt.player + '; choices=' + mapped.choices.map(choice => choice.label).join(',')
            + '; links=' + links.map(message => nameForCode(message.code)).join(' -> '));
          response = pass.response;
          selected = pass.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const index = prompt.selects.findIndex((location) => location.code === battleOxCode);
        assert.ok(index >= 0, 'both Book of Moon and Compulsory must select the same live Battle Ox');
        assert.ok(mapped.selection?.valid([index]), 'Battle Ox must be a legal target for the current effect');
        response = mapped.selection.response([index]);
        selected = mapped.selection.labels[index];
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the deterministic selection must satisfy the live prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the runtime prompt must have a supported legal response');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const codeNames = chaining.map(message => nameForCode(message.code));
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Hand = session.cards(1, OcgLocation.HAND);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);

    assert.ok(potActivated && chainEnded, 'Pot must start the chain and the core must emit CHAIN_END; prompts=' + JSON.stringify(prompts));
    assert.ok(bookActivated && compulsoryActivated, 'the opponent must chain Book and the turn player must chain Compulsory; prompts=' + JSON.stringify(prompts));
    assert.deepEqual(codeNames, ['Pot of Greed', 'Book of Moon', 'Compulsory Evacuation Device'],
      'the live core must create the intended three-link chain');
    assert.deepEqual(solved.map(message => message.chain_size), [3, 2, 1],
      'all three links must resolve in reverse activation order');
    assert.equal(negated.length, 0, 'neither activation is negated; Book simply resolves without its departed target');
    assert.ok(messages.some(message => message.type === OcgMessageType.MOVE
      && message.card === battleOxCode && message.to?.location === OcgLocation.HAND),
      'Compulsory must move Battle Ox from the field to its owner hand');
    const targetMoveIndex = messages.findIndex(message => message.type === OcgMessageType.MOVE
      && message.card === battleOxCode && message.to?.location === OcgLocation.HAND);
    const bookSolvedIndex = messages.findIndex(message => message.type === OcgMessageType.CHAIN_SOLVED
      && message.chain_size === 2);
    assert.ok(targetMoveIndex >= 0 && targetMoveIndex < bookSolvedIndex,
      'Compulsory MOVE must occur before Book of Moon link 2 reaches CHAIN_SOLVED');
    assert.ok(transitions.length >= 5, 'capture Core query state at each prompt/advance boundary');
    const moveBatchSnapshot = transitions.find(snapshot =>
      snapshot.messageTypes.includes('MOVE') && snapshot.p1Hand.includes(battleOxCode)
      && !snapshot.p1Mzone.includes(battleOxCode));
    assert.ok(moveBatchSnapshot,
      'the first available Query Snapshot at/after the MOVE batch must show Battle Ox in hand; wire order separately proves MOVE precedes Book link 2 CHAIN_SOLVED');
    for (const [index, snapshot] of transitions.entries()) {
      assert.equal((snapshot.p1Mzone.includes(battleOxCode) ? 1 : 0)
        + (snapshot.p1Hand.includes(battleOxCode) ? 1 : 0), 1,
      'Battle Ox must exist in exactly one of MZONE/Hand at transition ' + index);
    }
    assert.ok(p1Hand.some(card => card?.code === battleOxCode), 'Battle Ox must end in its owner hand');
    assert.ok(!p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must no longer occupy a monster zone');
    assert.ok(p0Grave.some(card => card?.code === compulsoryCode), 'Compulsory must finish in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === bookCode), 'Book of Moon must finish in player 1 Graveyard');
    assert.deepEqual(prompts.filter(prompt => prompt.type === 'SELECT_CARD').map(prompt => prompt.player), [1, 0],
      'Book and Compulsory must each request the target from the controller of the effect');
    assert.deepEqual(prompts.filter(prompt => prompt.type === 'SELECT_CARD').map(prompt => prompt.selected), ['Battle Ox', 'Battle Ox'],
      'both chain links must select the same target before it leaves the field');
  } finally {
    session.close();
  }
});


test('CARD_SELECTED from real Duel.HintSelection carries locations without exposing card codes', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const battleOx = id('Battle Ox');
  const book = id('Book of Moon');
  const battleOxCode = codeFor(battleOx);
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.hint)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.hint(e,tp,eg,ep,ev,re,r,rp)',
    '  local hidden=Duel.GetFieldCard(1-tp,LOCATION_SZONE,0)',
    '  Duel.SendtoGrave(hidden,REASON_EFFECT)',
    '  Duel.HintSelection(Group.FromCards(e:GetHandler(),hidden))',
    'end',
  ].join('\n');

  let effectActivated = false;
  const rejected: string[] = [];
  const uiEvents: UIEvent[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      if (action) {
        effectActivated = true;
        return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  duel.revealAll = true; // Exercise the spectator/reveal-all path without permitting identity in this event.
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [battleOx], traps: [], opponentMonsters: [], opponentTraps: [book], extra: [],
    }, 0, seeded('20261124', '283', '293', '307'));

    const selected = trace.messages.filter(message => message.type === OcgMessageType.CARD_SELECTED);
    assert.ok(effectActivated, 'the live Battle Ox ignition effect must resolve');
    assert.equal(selected.length, 1, 'Duel.HintSelection must emit one real CARD_SELECTED message');
    assert.equal(selected[0].cards.length, 2, 'the selected group must contain the face-up handler and one set card');
    const locations = selected[0].cards.map((card) => ({
      controller: card.controller, location: card.location, sequence: card.sequence,
    })).sort((a, b) => a.controller - b.controller);
    assert.deepEqual(locations, [
      { controller: 0, location: OcgLocation.MZONE, sequence: 0 },
      { controller: 1, location: OcgLocation.GRAVE, sequence: 0 },
    ], 'CARD_SELECTED must carry the location after the same-batch MOVE without exposing identity');
    assert.ok(selected[0].cards.every((card) => !Object.hasOwn(card, 'code')),
      'CARD_SELECTED must not include card passcodes; the facedown card identity remains private');
    const chainedIndex = trace.timeline.indexOf('message:CHAINED');
    const selectedIndex = trace.timeline.indexOf('message:CARD_SELECTED');
    const solvedIndex = trace.timeline.indexOf('message:CHAIN_SOLVED');
    assert.ok(chainedIndex >= 0 && selectedIndex > chainedIndex && solvedIndex > selectedIndex,
      'CARD_SELECTED must be emitted during the resolved chain link, after CHAINED and before CHAIN_SOLVED');
    const selectionEvents = uiEvents.filter((event): event is Extract<UIEvent, { t: 'selection' }> => event.t === 'selection');
    assert.equal(selectionEvents.length, 1, 'the location marker must be emitted once after the batch sync');
    assert.ok(selectionEvents[0], 'the post-sync location event must exist');
    assert.deepEqual(selectionEvents[0].locations.map(({ controller, zone, sequence }) => ({ controller, zone, sequence })),
      [{ controller: 0, zone: 'mzone', sequence: 0 }, { controller: 1, zone: 'gy', sequence: 0 }],
      'a MOVE earlier in the same Core batch must resolve against the post-sync Graveyard projection');
    assert.ok(selectionEvents[0].locations.every(location => !Object.hasOwn(location, 'code')
      && !Object.hasOwn(location, 'name') && !Object.hasOwn(location, 'def')),
      'the event must expose only projected UID and location, even when revealAll is enabled');
    const resolveEventIndex = uiEvents.findIndex(event => event.t === 'resolve');
    const selectionEventIndex = uiEvents.findIndex(event => event.t === 'selection');
    assert.ok(resolveEventIndex < 0 || selectionEventIndex < resolveEventIndex,
      'the deferred selection marker must preserve its Core order before the later CHAIN_SOLVED UI event');
    const clearEventIndex = uiEvents.findIndex(event => event.t === 'selectionClear');
    assert.ok(clearEventIndex > selectionEventIndex,
      'chain completion must clear the deferred selection after publishing it in Core order');
    assert.deepEqual(rejected, [], 'OCGCore must accept the activation and all live responses');
  } finally {
    duel.stop();
  }
});

test('CARD_SELECTED from the attack Processor identifies the attacker before the opponent chooses a target', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const attacker = id('Battle Ox');
  const attackerCode = codeFor(attacker);
  const targetA = id('Gene-Warped Warwolf');
  const targetB = blueEyes();
  const targetACode = codeFor(targetA);
  const targetBCode = codeFor(targetB);
  const filler = codeFor(id('Mystic Tomato'));

  // Reuse a catalog monster as a test fixture for the field effect that makes
  // the defending player choose the attack target (the Patrician Processor path).
  bundle.scripts['c' + attackerCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_FIELD)',
    '  e:SetCode(EFFECT_PATRICIAN_OF_DARKNESS)',
    '  e:SetProperty(EFFECT_FLAG_PLAYER_TARGET)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetTargetRange(1,0)',
    '  c:RegisterEffect(e)',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 389n, 397n, 401n], {
      hand: [], monsters: [attacker], traps: [],
      opponentMonsters: [targetA, targetB], opponentTraps: [], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const timeline: string[] = [];
  const playerTurns = [0, 0];
  let attackSelected = false;
  let targetPrompt: SelectCardPrompt | undefined;
  let targetResponseAccepted = false;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 120 && !targetResponseAccepted; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        const name = OcgMessageType[message.type] ?? String(message.type);
        timeline.push('message:' + name);
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;

      const prompt = next.prompt;
      assert.ok(prompt, 'the real Core must either finish or request a response');
      const promptName = OcgMessageType[prompt.type] ?? String(prompt.type);
      timeline.push('prompt:' + promptName);
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const wanted = prompt.player === 0 && playerTurns[0] >= 2 ? 'Battle Phase' : 'End turn';
        const choice = mapped.choices.find(item => item.label === wanted);
        assert.ok(choice, 'the deterministic turn driver must be able to select ' + wanted
          + '; offered=' + mapped.choices.map(item => item.label).join(','));
        response = choice.response;
      } else if (prompt.type === OcgMessageType.SELECT_BATTLECMD) {
        const index = prompt.attacks.findIndex((location) => location.code === attackerCode);
        assert.ok(index >= 0, 'Battle Ox must receive a legal attack command');
        const attack = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_BATTLECMD && choice.response.index === index);
        assert.ok(attack, 'the adapter must map the Battle Ox attack command');
        response = attack.response;
        attackSelected = true;
      } else if (prompt.type === OcgMessageType.SELECT_CARD && prompt.player === 1 && attackSelected && !targetPrompt) {
        targetPrompt = prompt;
        assert.equal(prompt.selects.length, 2,
          'the defending player must receive both legal attack targets');
        assert.deepEqual(prompt.selects.map((location) => ({
          controller: location.controller, location: location.location, sequence: location.sequence,
        })).sort((a, b) => a.sequence - b.sequence), [
          { controller: 1, location: OcgLocation.MZONE, sequence: 0 },
          { controller: 1, location: OcgLocation.MZONE, sequence: 1 },
        ], 'the Patrician Processor path must offer the opponent-controlled monster locations');

        const selectedIndex = prompt.selects.findIndex((location) => location.code === targetACode);
        assert.ok(selectedIndex >= 0, 'the opponent must be able to select the deterministic test target');
        assert.ok(mapped.selection?.valid([selectedIndex]), 'the opponent target selection must satisfy Core bounds');
        response = mapped.selection!.response([selectedIndex]);
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const pass = mapped.choices.find(item => item.label === 'Pass');
        assert.ok(pass && !prompt.forced, 'unexpected forced chain prompt during the Processor path');
        response = pass.response;
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the deterministic selection must satisfy live Core constraints');
        response = mapped.selection.response(indices);
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the prompt must expose a supported legal response: ' + promptName);
        response = choice.response;
      }

      session.respond(response);
      if (targetPrompt) {
        const afterTargetResponse = session.advance();
        messages.push(...afterTargetResponse.messages);
        assert.equal(afterTargetResponse.retry, false,
          'OCGCore must accept the defending player target selection without retrying the prompt');
        targetResponseAccepted = true;
      }
    }

    const selected = messages.filter(message => message.type === OcgMessageType.CARD_SELECTED);
    assert.ok(attackSelected && playerTurns[0] >= 2,
      'player 0 must declare an attack on its second turn');
    assert.ok(targetPrompt, 'the real Processor path must ask player 1 to choose the attack target');
    assert.equal(targetResponseAccepted, true, 'the target selection must be accepted by the real Core');
    assert.equal(selected.length, 1, 'the Patrician attack Processor must emit one CARD_SELECTED message');
    assert.equal(selected[0].cards.length, 1, 'the Processor marker must identify only the attacking monster');
    assert.deepEqual(selected[0].cards.map((location) => ({
      controller: location.controller, location: location.location,
      sequence: location.sequence, position: location.position,
    })), [{
      controller: 0, location: OcgLocation.MZONE,
      sequence: 0, position: OcgPosition.FACEUP_ATTACK,
    }], 'CARD_SELECTED must identify the attacker location before the opponent selects a defender');
    assert.ok(!Object.hasOwn(selected[0].cards[0], 'code'),
      'the Processor CARD_SELECTED payload must remain location-only and expose no passcode');
    assert.ok(timeline.indexOf('message:CARD_SELECTED') >= 0
      && timeline.indexOf('message:CARD_SELECTED') < timeline.indexOf('prompt:SELECT_CARD'),
    'the attacker marker must precede the opponent SELECT_CARD prompt');
    assert.ok(targetPrompt.selects.some((location) => location.code === targetBCode),
      'the second legal defender must remain available in the opponent selection');
  } finally {
    session.close();
  }
});

test('RANDOM_SELECTED from Group.RandomSelect preserves recipient and opaque facedown locations', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const battleOx = id('Battle Ox');
  const battleOxCode = cardCatalog(bundle).codeFor(battleOx);
  const book = id('Book of Moon');
  const solemn = id('Solemn Judgment');

  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.random_select)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.random_select(e,tp,eg,ep,ev,re,r,rp)',
    '  local first=Duel.GetFieldCard(1-tp,LOCATION_SZONE,0)',
    '  local second=Duel.GetFieldCard(1-tp,LOCATION_SZONE,1)',
    '  Group.FromCards(first,second):RandomSelect(1-tp,1)',
    'end',
  ].join('\n');

  let activated = false;
  const rejected: string[] = [];
  const uiEvents: import('../../src/engine/duel').UIEvent[] = [];
  const uiEvents: UIEvent[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      if (action) {
        activated = true;
        return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  duel.revealAll = true; // Full-information spectator state must not leak through selection events.
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [battleOx], traps: [], opponentMonsters: [],
      opponentTraps: [book, solemn], extra: [],
    }, 0, seeded('20261124', '311', '313', '317'));

    const selected = trace.messages.filter(message => message.type === OcgMessageType.RANDOM_SELECTED);
    assert.ok(activated, 'the live Battle Ox ignition effect must execute its random group selection');
    assert.equal(selected.length, 1, 'Group.RandomSelect must emit one real RANDOM_SELECTED message');
    assert.equal(selected[0].player, 1, 'the message must preserve the player passed to Group.RandomSelect');
    assert.equal(selected[0].cards.length, 1, 'the message must contain exactly the requested random card');
    const card = selected[0].cards[0];
    assert.equal(card.controller, 1, 'the selected location must belong to the opponent');
    assert.equal(card.location, OcgLocation.SZONE, 'the selected card must remain in the Spell/Trap Zone');
    assert.ok([0, 1].includes(card.sequence), 'the random result must identify one of the two candidate set slots');
    assert.equal(card.position, OcgPosition.FACEDOWN_DEFENSE, 'the selected set card position must remain facedown');
    assert.ok(!Object.hasOwn(card, 'code'), 'RANDOM_SELECTED must not reveal a selected facedown card passcode');
    const chainedIndex = trace.timeline.indexOf('message:CHAINED');
    const selectedIndex = trace.timeline.indexOf('message:RANDOM_SELECTED');
    const solvedIndex = trace.timeline.indexOf('message:CHAIN_SOLVED');
    assert.ok(chainedIndex >= 0 && selectedIndex > chainedIndex && solvedIndex > selectedIndex,
      'RANDOM_SELECTED must be emitted while the chain link resolves, after CHAINED and before CHAIN_SOLVED');
    const selectionEvents = uiEvents.filter((event): event is Extract<UIEvent, { t: 'selection' }> => event.t === 'selection');
    assert.equal(selectionEvents.length, 1, 'RANDOM_SELECTED must be delivered after sync');
    assert.ok(selectionEvents[0], 'the random-selection presentation event must exist');
    assert.equal(selectionEvents[0].player, 1, 'the presentation event must preserve the Core recipient');
    assert.deepEqual(selectionEvents[0].locations.map(({ controller, zone, sequence }) => ({ controller, zone, sequence })),
      [{ controller: 1, zone: 'szone', sequence: card.sequence }],
      'the selected facedown card must resolve to its post-sync slot, not its identity');
    assert.ok(selectionEvents[0].locations.every(location => !Object.hasOwn(location, 'code')
      && !Object.hasOwn(location, 'name') && !Object.hasOwn(location, 'def')),
      'spectator revealAll must not add card identity to the location-only event');
    assert.deepEqual(rejected, [], 'OCGCore must accept the live effect and its responses');
  } finally {
    duel.stop();
  }
});


test('a same-batch SHUFFLE_HAND after CARD_SELECTED invalidates stale location markers', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const battleOx = id('Battle Ox');
  const book = id('Book of Moon');
  const solemn = id('Solemn Judgment');
  const battleOxCode = cardCatalog(bundle).codeFor(battleOx);
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.shuffle_after_hint)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.shuffle_after_hint(e,tp,eg,ep,ev,re,r,rp)',
    '  local hidden=Duel.GetFieldCard(1-tp,LOCATION_HAND,0)',
    '  Duel.HintSelection(Group.FromCards(e:GetHandler(),hidden))',
    '  Duel.ShuffleHand(1-tp)',
    'end',
  ].join(String.fromCharCode(10))
  const core = await createCore({ sync: true });
  const uiEvents: UIEvent[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      return action ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt in selection shuffle regression: ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [battleOx], traps: [], opponentMonsters: [],
      opponentHand: [book, solemn], extra: [],
    }, 0, seeded('20261127', '401', '409', '419'));
    assert.ok(trace.messages.some(message => message.type === OcgMessageType.CARD_SELECTED),
      'the original Duel.HintSelection call must reach the real Core');
    assert.ok(trace.messages.some(message => message.type === OcgMessageType.SHUFFLE_HAND),
      'the later original Duel.ShuffleHand call must emit a real shuffle message');
    assert.equal(uiEvents.filter(event => event.t === 'selection').length, 0,
      'a location marker preceding a same-batch reorder must fail closed, never highlight a different card');
    assert.ok(uiEvents.some(event => event.t === 'selectionClear'),
      'the stale marker must be cleared before the synchronized board is exposed');
    assert.deepEqual(rejected, [], 'the Core must accept every prompt and response');
  } finally {
    duel.stop();
  }
});

test('a same-batch SHUFFLE_SET_CARD after CARD_SELECTED invalidates closed-card locations', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const battleOx = id('Battle Ox');
  const solemn = id('Solemn Judgment');
  const mirrorForce = id('Mirror Force');
  const battleOxCode = cardCatalog(bundle).codeFor(battleOx);
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.shuffle_after_hint)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.shuffle_after_hint(e,tp,eg,ep,ev,re,r,rp)',
    '  local hidden_group=Duel.GetFieldGroup(1-tp,LOCATION_SZONE,0)',
    '  Duel.HintSelection(Group.FromCards(e:GetHandler(),hidden_group:GetFirst()))',
    '  Duel.ShuffleSetCard(hidden_group)',
    'end',
  ].join(String.fromCharCode(10));
  const core = await createCore({ sync: true });
  const uiEvents: UIEvent[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      return action ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt in set-card shuffle regression: ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [battleOx], traps: [], opponentMonsters: [],
      opponentTraps: [solemn, mirrorForce], extra: [],
    }, 0, seeded('20261127', '431', '433', '439'));
    assert.ok(trace.messages.some(message => message.type === OcgMessageType.CARD_SELECTED),
      'Duel.HintSelection must emit its original selection message through real OCGCore');
    assert.ok(trace.messages.some(message => message.type === OcgMessageType.SHUFFLE_SET_CARD),
      'Duel.ShuffleSetCard must emit its original hidden set-card shuffle message through real OCGCore');
    assert.equal(uiEvents.filter(event => event.t === 'selection').length, 0,
      'the pre-shuffle closed-card location must never resolve to a possibly different set card');
    assert.ok(uiEvents.some(event => event.t === 'selectionClear'),
      'the old location marker must be cleared after the set-card shuffle');
    assert.deepEqual(rejected, [], 'OCGCore must accept every prompt and response');
  } finally {
    duel.stop();
  }
});

test('a late spectator replays the real OCGCore set-card shuffle without reviving stale closed-card selections', { timeout: 30000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const { SpectatorNetwork } = await import('../../src/multiplayer/spectate');
  const { fingerprint } = await import('../../src/multiplayer/protocol');
  const bundle = readBundle();
  const battleOx = id('Battle Ox');
  const solemn = id('Solemn Judgment');
  const mirrorForce = id('Mirror Force');
  const battleOxCode = cardCatalog(bundle).codeFor(battleOx);
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.shuffle_after_hint)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.shuffle_after_hint(e,tp,eg,ep,ev,re,r,rp)',
    '  local hidden_group=Duel.GetFieldGroup(1-tp,LOCATION_SZONE,0)',
    '  Duel.HintSelection(Group.FromCards(e:GetHandler(),hidden_group:GetFirst()))',
    '  Duel.ShuffleSetCard(hidden_group)',
    'end',
  ].join(String.fromCharCode(10));
  const setup = {
    hand: [], monsters: [battleOx], traps: [], opponentMonsters: [],
    opponentTraps: [solemn, mirrorForce], extra: [],
  };
  const seed = ['20261127', '431', '433', '439'] as const;
  const packets: { seq: number; prompt: string; response: OcgResponse | null }[] = [];
  const hostEvents: UIEvent[] = [];
  const hostRejected: string[] = [];
  const host = new OcgDuel([deck(), deck()], ['Host', 'Guest'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      return action ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected host prompt in spectator shuffle replay: ' + prompt.t);
  }, event => { hostEvents.push(event); }, 8000, 0, 0);
  projectionWrapAnswer(host, async (message, next) => {
    const response = await next(message);
    packets.push({ seq: packets.length, prompt: fingerprint(message), response: response ?? null });
    return response;
  });
  const hostTrace = observe(host);
  host.onRejected = info => hostRejected.push(info.prompt + '#' + info.attempt);
  try {
    await host.run(await createCore({ sync: true }), bundle, setup, 0, seeded(...seed));
    assert.ok(hostTrace.messages.some(message => message.type === OcgMessageType.CARD_SELECTED),
      'the host Core must emit the original closed-card selection marker');
    assert.ok(hostTrace.messages.some(message => message.type === OcgMessageType.SHUFFLE_SET_CARD),
      'the host Core must emit the real set-card shuffle');
    assert.equal(hostEvents.filter(event => event.t === 'selection').length, 0,
      'the host must not publish a stale closed-card selection after the shuffle');
    assert.ok(hostEvents.some(event => event.t === 'selectionClear'),
      'the host must publish the selection clear after the shuffle');
    assert.ok(packets.length > 0, 'the completed host duel must have a non-empty decision history');
    assert.deepEqual(hostRejected, [], 'the host Core must accept all prompt responses');

    // This is the late-join path: all signed-history payloads have been accepted before the
    // spectator starts replaying the duel. The spectator receives decisions, never UI events.
    const network = new SpectatorNetwork(seed);
    for (const packet of packets) network.receive(packet);
    assert.equal(network.backlog, packets.length,
      'the spectator network must buffer the complete historical decision sequence');

    const spectatorEvents: UIEvent[] = [];
    const spectatorRejected: string[] = [];
    const spectator = new OcgDuel([deck(), deck()], ['Host', 'Guest'], null,
      event => { spectatorEvents.push(event); }, 8000, 0, 0);
    spectator.revealAll = true;
    const spectatorTrace = observe(spectator);
    spectator.onRejected = info => spectatorRejected.push(info.prompt + '#' + info.attempt);
    await spectator.run(await createCore({ sync: true }), bundle, setup, 0, network);

    assert.ok(spectatorTrace.messages.some(message => message.type === OcgMessageType.CARD_SELECTED),
      'the late spectator WASM replay must independently emit CARD_SELECTED');
    assert.ok(spectatorTrace.messages.some(message => message.type === OcgMessageType.SHUFFLE_SET_CARD),
      'the late spectator WASM replay must independently emit SHUFFLE_SET_CARD');
    assert.equal(spectatorEvents.filter(event => event.t === 'selection').length, 0,
      'full-information spectator replay must not revive the pre-shuffle hidden-card location');
    assert.ok(spectatorEvents.some(event => event.t === 'selectionClear'),
      'the spectator replay must preserve the post-shuffle selection clear');
    assert.equal(network.backlog, 0, 'the spectator must consume every historical decision in order');
    assert.deepEqual(spectatorRejected, [], 'the spectator Core must accept every replayed decision');
  } finally {
    host.stop();
  }
});

test('pinned phase triggers resolve mandatory Marie before optional Sinister Serpent in one Standby Phase', { timeout: 25000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const gracefulCharity = id('Graceful Charity');
  const marie = id('Marie the Fallen One');
  const sinisterSerpent = id('Sinister Serpent');
  const marieCode = codeFor(marie);
  const serpentCode = codeFor(sinisterSerpent);
  const core = await createCore({ sync: true });
  const triggerOrder: { card: string; link: number }[] = [];
  let sinisterChosen = false;
  let discarded: string[] = [];
  const selectedOptions = new Set<string>();
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const charity = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Graceful Charity');
      if (charity) return charity;
      if (sinisterChosen) return SURRENDER;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const serpent = prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Sinister Serpent');
      if (serpent) { sinisterChosen = true; return serpent; }
      return null;
    }
    if (prompt.t === 'select') {
      const wanted = prompt.cards.filter(card => card.def.name === 'Marie the Fallen One'
        || card.def.name === 'Sinister Serpent');
      if (wanted.length === 2) {
        discarded = wanted.map(card => card.def.name).sort();
        return wanted;
      }
      return prompt.cards.slice(0, prompt.min);
    }
    if (prompt.t === 'option') {
      const confirm = prompt.options.findIndex(option => option === 'Confirm');
      if (confirm >= 0) {
        discarded = [...selectedOptions].sort();
        return confirm;
      }
      const wantedNames = ['Marie the Fallen One', 'Sinister Serpent'];
      const next = prompt.options.findIndex(option => !option.startsWith('✓ ')
        && wantedNames.some(name => option.includes(name)));
      if (next >= 0) {
        const name = wantedNames.find(candidate => prompt.options[next].includes(candidate));
        if (name) selectedOptions.add(name);
        return next;
      }
      const fallback = prompt.options.findIndex(option => !option.startsWith('✓ '));
      return Math.max(0, fallback);
    }
    if (prompt.t === 'yesno') {
      const rawPrompt = trace.prompts[trace.prompts.length - 1];
      if (rawPrompt?.type === OcgMessageType.SELECT_EFFECTYN && rawPrompt.code === serpentCode) sinisterChosen = true;
      return true;
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected original-script mixed Trigger prompt: ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && ['Marie the Fallen One', 'Sinister Serpent'].includes(event.card.def.name)) {
      triggerOrder.push({ card: event.card.def.name, link: event.link });
    }
  }, 8000, 0, 0);
  const trace = observe(duel);
  try {
    await duel.run(core, bundle, {
      hand: [gracefulCharity, marie, sinisterSerpent],
      monsters: [], opponentMonsters: [], traps: [], extra: [],
    }, 0, {
      seed: ['20261125', '31', '37', '41'],
      exchange: async (_message, _local, answer) => answer(),
    });

    const triggerStart = trace.messages.findIndex(message => message.type === OcgMessageType.CHAINING
      && message.code === marieCode);
    const marieChainEnd = trace.messages.findIndex((message, index) => index > triggerStart
      && message.type === OcgMessageType.CHAIN_END);
    const serpentStart = trace.messages.findIndex((message, index) => index > marieChainEnd
      && message.type === OcgMessageType.CHAINING && message.code === serpentCode);
    const serpentChainEnd = trace.messages.findIndex((message, index) => index > serpentStart
      && message.type === OcgMessageType.CHAIN_END);

    const serpentEffectPromptIndex = trace.prompts.findIndex(message => message.type === OcgMessageType.SELECT_EFFECTYN
      && message.code === serpentCode);
    const serpentEffectResponse = serpentEffectPromptIndex >= 0
      ? trace.answers[serpentEffectPromptIndex]?.response : undefined;

    // The pinned Core handles Standby Phase effects through PhaseEvent, not PointEvent:
    // it selects and resolves one phase trigger, then re-checks the phase for the next one.
    // The mandatory and optional effects therefore resolve as consecutive one-link chains.
    const standbyPromptIndex = trace.prompts.findIndex(message => message.type === OcgMessageType.SELECT_CHAIN
      && message.selects.some(card => card.code === marieCode)
      && message.selects.some(card => card.code === serpentCode));
    const standbyPrompt = standbyPromptIndex >= 0 ? trace.prompts[standbyPromptIndex] : undefined;
    const standbyResponse = standbyPromptIndex >= 0 ? trace.answers[standbyPromptIndex]?.response : undefined;
    const marieChain = trace.messages.slice(Math.max(0, triggerStart), marieChainEnd + 1);
    const serpentChain = trace.messages.slice(Math.max(0, serpentStart), serpentChainEnd + 1);
    const triggerDiagnostic = JSON.stringify({
      marieChainEnd, serpentStart, serpentChainEnd,
      standbyCandidates: standbyPrompt?.type === OcgMessageType.SELECT_CHAIN
        ? standbyPrompt.selects.map(card => card.code) : [],
      standbyResponse: standbyResponse?.type === OcgResponseType.SELECT_CHAIN
        ? { type: standbyResponse.type, index: standbyResponse.index } : null,
      triggerMessages: trace.messages.flatMap((message, index) => {
        if (![OcgMessageType.CHAINING, OcgMessageType.CHAIN_SOLVED, OcgMessageType.CHAIN_END].includes(message.type)) return [];
        return [{ index, type: OcgMessageType[message.type], code: message.code ?? null, chain_size: message.chain_size ?? null }];
      }),
      adapterTriggerEvents: triggerOrder.slice(0, 4),
    });

    assert.deepEqual(discarded, ['Marie the Fallen One', 'Sinister Serpent'],
      'Graceful Charity must put both original-script Trigger cards into the Graveyard');
    assert.ok(triggerStart >= 0, 'the original mandatory Marie trigger must form a real chain link');
    assert.ok(marieChainEnd > triggerStart, 'the mandatory Marie chain must finish before the optional phase trigger');
    assert.ok(standbyPrompt?.type === OcgMessageType.SELECT_CHAIN,
      'the raw Core SELECT_CHAIN must offer both original-script phase triggers together');
    assert.deepEqual(standbyPrompt.selects.map(card => card.code), [marieCode, serpentCode],
      'the pinned Core must order the mandatory Marie candidate before optional Sinister Serpent');
    assert.deepEqual(standbyResponse, { type: OcgResponseType.SELECT_CHAIN, index: 0 },
      'the adapter must select the mandatory candidate while the Core marks this phase prompt forced');
    assert.ok(serpentStart > marieChainEnd,
      'the optional Sinister Serpent chain must start after the mandatory Marie chain ends; trace=' + triggerDiagnostic);
    assert.equal(trace.messages.slice(marieChainEnd + 1, serpentStart)
      .some(message => message.type === OcgMessageType.NEW_PHASE), false,
    'Marie and Sinister Serpent must both resolve during the same Standby Phase');
    assert.ok(serpentChainEnd > serpentStart, 'the optional Sinister Serpent chain must complete');
    assert.deepEqual(marieChain.filter(message => message.type === OcgMessageType.CHAINING
      && message.code === marieCode).map(message => message.chain_size), [1],
    'Marie must resolve as the first one-link phase-trigger chain');
    assert.deepEqual(serpentChain.filter(message => message.type === OcgMessageType.CHAINING
      && message.code === serpentCode).map(message => message.chain_size), [1],
    'Sinister Serpent must resolve in the following one-link phase-trigger chain');
    assert.deepEqual(marieChain.filter(message => message.type === OcgMessageType.CHAIN_SOLVED)
      .map(message => message.chain_size), [1], 'the mandatory Marie link must resolve before the optional chain begins');
    assert.deepEqual(serpentChain.filter(message => message.type === OcgMessageType.CHAIN_SOLVED)
      .map(message => message.chain_size), [1], 'the optional Sinister Serpent link must resolve in its own chain');
    assert.deepEqual(triggerOrder.slice(0, 2).map(item => item.card), ['Marie the Fallen One', 'Sinister Serpent'],
      'the adapter must surface the mandatory phase trigger before the optional phase trigger');
    assert.deepEqual(triggerOrder.slice(0, 2).map(item => item.link), [1, 1],
      'each phase trigger must occupy link one of its separately resolved chain');
    assert.ok(serpentEffectPromptIndex >= 0,
      'the sole remaining optional Sinister Serpent phase trigger must use SELECT_EFFECTYN');
    assert.deepEqual(serpentEffectResponse, { type: OcgResponseType.SELECT_EFFECTYN, yes: true },
      'the human must confirm the original optional Sinister Serpent effect');
    assert.ok(sinisterChosen, 'the human must confirm Sinister Serpent through its effect-confirmation prompt');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Marie the Fallen One'),
      'Marie must remain in the Graveyard after its mandatory recovery effect');
    assert.ok(duel.players[0].hand.some(card => card.def.name === 'Sinister Serpent'),
      'Sinister Serpent must return to the hand after its optional effect resolves');
    assert.equal(duel.players[0].lp, 8200, 'Marie must resolve its mandatory 200 LP recovery');
  } finally {
    duel.stop();
  }
});


test('pinned original Sangan and Witch mandatory triggers combine with Peten optional triggers across both controllers in one PointEvent', { timeout: 30000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const sangan = id('Sangan');
  const witch = id('Witch of the Black Forest');
  const peten = id('Peten the Dark Clown');
  const kuriboh = id('Kuriboh');
  const darkHoleCode = codeFor(darkHole);
  const sanganCode = codeFor(sangan);
  const witchCode = codeFor(witch);
  const petenCode = codeFor(peten);

  const darkHoleScript = bundle.scripts['c' + darkHoleCode + '.lua'] ?? '';
  const sanganScript = bundle.scripts['c' + sanganCode + '.lua'] ?? '';
  const witchScript = bundle.scripts['c' + witchCode + '.lua'] ?? '';
  const petenScript = bundle.scripts['c' + petenCode + '.lua'] ?? '';
  assert.match(darkHoleScript, /Duel\.Destroy\(sg,REASON_EFFECT\)/,
    'Dark Hole must use the pinned production script, not a replacement fixture');
  assert.match(sanganScript, /EFFECT_TYPE_TRIGGER_F[\s\S]*EVENT_TO_GRAVE/,
    'pinned Sangan must have its original mandatory EVENT_TO_GRAVE trigger');
  assert.match(witchScript, /EFFECT_TYPE_TRIGGER_F[\s\S]*EVENT_TO_GRAVE/,
    'pinned Witch of the Black Forest must have its original mandatory EVENT_TO_GRAVE trigger');
  assert.match(petenScript, /EFFECT_TYPE_TRIGGER_O[\s\S]*EVENT_TO_GRAVE[\s\S]*Cost\.SelfBanish/,
    'pinned Peten must have its original optional EVENT_TO_GRAVE trigger and self-banish cost');

  const triggerCodes = new Map<string, number>([
    ['Sangan', sanganCode],
    ['Witch of the Black Forest', witchCode],
    ['Peten the Dark Clown', petenCode],
  ]);
  const namesByCode = new Map<number, string>([
    [sanganCode, 'Sangan'],
    [witchCode, 'Witch of the Black Forest'],
    [petenCode, 'Peten the Dark Clown'],
  ]);
  const preferred = new Map<string, string[]>([
    ['0:true', ['Witch of the Black Forest']],
    ['1:true', ['Witch of the Black Forest']],
    ['0:false', ['Peten the Dark Clown', 'Peten the Dark Clown']],
    ['1:false', ['Peten the Dark Clown', 'Peten the Dark Clown']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const promptTrace: string[] = [];
  const messages: OcgMessage[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let finalChainEnded = false;
  let endedEarly = false;
  let iterations = 0;

  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const kuribohCode = codeFor(kuriboh);
  const playerDeck = () => [
    ...Array(16).fill(filler),
    petenCode, petenCode,
    kuribohCode, kuribohCode,
  ];
  const field = [sangan, witch, peten, peten];
  const session = openDuel(core, bundle,
    [playerDeck(), playerDeck()], [[], []], 8000,
    [BigInt('20261125'), 677n, 691n, 701n], {
      hand: [darkHole],
      monsters: field,
      opponentMonsters: field,
      traps: [],
      extra: [],
      codeFor,
    });

  try {
    for (let guard = 0; guard < 240 && !finalChainEnded; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN && (message.player === 0 || message.player === 1)) {
          playerTurns[message.player]++;
        }
      }
      if (next.ended) { endedEarly = true; break; }

      const triggerChainCount = messages.filter(message =>
        message.type === OcgMessageType.CHAINING && namesByCode.has(message.code)).length;
      if (next.messages.some(message => message.type === OcgMessageType.CHAIN_END) && triggerChainCount >= 8) {
        finalChainEnded = true;
        break;
      }

      const prompt = next.prompt;
      if (!prompt) continue;
      promptTrace.push(OcgMessageType[prompt.type] + ':P' + ('player' in prompt ? prompt.player : '?')
        + ('forced' in prompt ? ':forced=' + prompt.forced : ''));
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const mapped = decision(prompt,
          code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code), session.describe);
        const darkHoleAction = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 0 && !darkHoleActivated && darkHoleAction) {
          response = darkHoleAction.response;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'the other Main Phase must be passed while waiting for the simultaneous trigger event');
          response = endTurn.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const key = prompt.player + ':' + String(prompt.forced);
        const queue = preferred.get(key) ?? [];
        const candidateNames = prompt.selects.map((select) => namesByCode.get(select.code) ?? String(select.code));
        if (candidateNames.some(name => triggerCodes.has(name))) {
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
        }
        const wanted = queue.find(name => candidateNames.includes(name));
        if (wanted) {
          const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
          assert.ok(index >= 0, 'the original-script trigger must be selectable: ' + wanted);
          response = { type: OcgResponseType.SELECT_CHAIN, index };
          queue.splice(queue.indexOf(wanted), 1);
          preferred.set(key, queue);
          chosenTriggers.push(wanted);
        } else {
          assert.ok(!prompt.forced, 'a forced trigger prompt must contain an original mandatory trigger; candidates='
            + candidateNames.join(',') + '; player=' + prompt.player);
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        }
      } else {
        const mapped = decision(prompt,
          code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code), session.describe);
        if (mapped.selection) {
          const count = prompt.type === OcgMessageType.SELECT_PLACE || prompt.type === OcgMessageType.SELECT_DISFIELD
            ? prompt.count : Math.max(prompt.min ?? 1, 1);
          const indices = Array.from({ length: count }, (_value, index) => index);
          assert.ok(mapped.selection.valid(indices), 'deterministic selection must satisfy '
            + OcgMessageType[prompt.type] + '; labels=' + mapped.selection.labels.join(','));
          response = mapped.selection.response(indices);
        } else {
          const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
          assert.ok(choice, 'a supported response must exist for ancillary prompt ' + OcgMessageType[prompt.type]);
          response = choice.response;
        }
      }
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const triggerChain = chaining.filter(message => namesByCode.has(message.code));
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const expectedTriggerOrder = [
      'Witch of the Black Forest', 'Sangan',
      'Witch of the Black Forest', 'Sangan',
      'Peten the Dark Clown', 'Peten the Dark Clown',
      'Peten the Dark Clown', 'Peten the Dark Clown',
    ];
    const diagnostic = JSON.stringify({
      chosenTriggers, triggerPromptOrder, promptTrace, iterations, endedEarly,
      chaining: chaining.map(message => ({
        name: namesByCode.get(message.code) ?? (message.code === darkHoleCode ? 'Dark Hole' : String(message.code)),
        controller: message.triggering_controller ?? message.player,
        chain_size: message.chain_size,
      })),
      messages: messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
    });
    const stageOrder = triggerPromptOrder
      .map(prompt => prompt.player + ':' + String(prompt.forced))
      .filter((stage, index, rows) => index === 0 || stage !== rows[index - 1]);

    assert.ok(darkHoleActivated, 'turn player P0 must activate the original Dark Hole script; ' + diagnostic);
    assert.ok(finalChainEnded, 'Dark Hole and all original-script trigger links must reach CHAIN_END; ' + diagnostic);
    assert.deepEqual(playerTurns, [1, 0], 'P0 must be the current turn player for the shared PointEvent');
    assert.equal(chaining.length, 9, 'Dark Hole plus eight original-script Trigger Effects must form nine links');
    assert.equal(chaining[0].code, darkHoleCode, 'Dark Hole must be the first chain before the simultaneous triggers');
    assert.deepEqual(triggerChain.map(message => namesByCode.get(message.code)), expectedTriggerOrder,
      'the original scripts must follow turn-player mandatory, opponent mandatory, turn-player optional, then opponent optional');
    assert.deepEqual(triggerChain.map(message => message.triggering_controller), [0, 0, 1, 1, 0, 0, 1, 1],
      'triggering_controller must preserve each controller through the original-script SEGOC window');
    assert.deepEqual(chosenTriggers, [
      'Witch of the Black Forest', 'Witch of the Black Forest',
      'Peten the Dark Clown', 'Peten the Dark Clown',
      'Peten the Dark Clown', 'Peten the Dark Clown',
    ], 'the forced and optional original-script prompts must be answered in the requested order');
    assert.deepEqual(stageOrder, ['0:true', '1:true', '0:false', '1:false'],
      'Core must expose the four original-script SEGOC groups in the proper controller order');
    assert.deepEqual(preferred.get('0:true'), [], 'both turn-player mandatory candidates must be processed');
    assert.deepEqual(preferred.get('1:true'), [], 'both opponent mandatory candidates must be processed');
    assert.deepEqual(preferred.get('0:false'), [], 'both turn-player optional candidates must be processed');
    assert.deepEqual(preferred.get('1:false'), [], 'both opponent optional candidates must be processed');
    assert.equal(chained.length, 9, 'each accepted chain link must receive a CHAINED marker');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED chain_size must remain aligned with CHAINING');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 8, 7, 6, 5, 4, 3, 2, 1],
      'Dark Hole resolves first, then the eight original-script Trigger links resolve in reverse order');
    assert.equal(chainEnds.length, 2, 'Dark Hole and the simultaneous trigger chain must each close once');
    assert.equal(session.cards(0, OcgLocation.MZONE).filter(row => row?.code === petenCode).length, 2,
      'P0 original Peten effects must banish the destroyed copies and Special Summon two copies from the Deck');
    assert.equal(session.cards(1, OcgLocation.MZONE).filter(row => row?.code === petenCode).length, 2,
      'P1 original Peten effects must banish the destroyed copies and Special Summon two copies from the Deck');
  } finally {
    session.close();
  }
});

test('simultaneous triggers respect turn-player mandatory/opponent mandatory/optional ordering across both controllers', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const triggerDefinitions = [
    { player: 0, name: 'Sangan', forced: true, hint: 91011 },
    { player: 0, name: 'Witch of the Black Forest', forced: true, hint: 91012 },
    { player: 0, name: 'Mystic Tomato', forced: false, hint: 91013 },
    { player: 0, name: 'Giant Rat', forced: false, hint: 91014 },
    { player: 1, name: 'Shining Angel', forced: true, hint: 91021 },
    { player: 1, name: 'Dandylion', forced: true, hint: 91022 },
    { player: 1, name: 'UFO Turtle', forced: false, hint: 91023 },
    { player: 1, name: 'Mother Grizzly', forced: false, hint: 91024 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+' + (trigger.forced ? 'EFFECT_TYPE_TRIGGER_F' : 'EFFECT_TYPE_TRIGGER_O') + ')',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }

  const preferred = new Map<string, string[]>([
    ['0:true', ['Witch of the Black Forest']],
    ['1:true', ['Dandylion']],
    ['0:false', ['Giant Rat', 'Mystic Tomato']],
    ['1:false', ['Mother Grizzly', 'UFO Turtle']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const promptTrace: string[] = [];
  const messages: OcgMessage[] = [];
  let iterations = 0;
  let endedEarly = false;
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 331n, 337n, 349n], {
      hand: [darkHole],
      monsters: ['Sangan', 'Witch of the Black Forest', 'Mystic Tomato', 'Giant Rat'].map(id),
      opponentMonsters: ['Shining Angel', 'Dandylion', 'UFO Turtle', 'Mother Grizzly'].map(id),
      traps: [], extra: [], codeFor,
    });

  try {
    let finalChainEnded = false;
    for (let guard = 0; guard < 180 && !finalChainEnded; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      if (next.ended) { endedEarly = true; break; }
      const allTriggersChained = triggerDefinitions.every(trigger =>
        messages.some(message => message.type === OcgMessageType.CHAINING && message.code === triggerCodes.get(trigger.name)));
      if (next.messages.some(message => message.type === OcgMessageType.CHAIN_END) && allTriggersChained) {
        finalChainEnded = true;
        break;
      }
      const prompt = next.prompt;
      if (!prompt) continue;
      promptTrace.push(`${OcgMessageType[prompt.type]}:P${'player' in prompt ? prompt.player : '?'}${'forced' in prompt ? ':forced=' + prompt.forced : ''}`);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const mapped = decision(prompt, code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code), session.describe);
        const darkHoleAction = mapped.choices.find(choice => choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 0 && darkHoleAction) {
          response = darkHoleAction.response;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'a player without Dark Hole must be able to pass the Main Phase');
          response = endTurn.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const key = prompt.player + ':' + String(prompt.forced);
        const queue = preferred.get(key) ?? [];
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        if (candidateNames.some(name => triggerCodes.has(name))) {
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
        }
        const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
        if (wanted) {
          const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
          assert.ok(index >= 0, 'the expected simultaneous trigger must be selectable: ' + wanted);
          response = { type: OcgResponseType.SELECT_CHAIN, index };
          queue.splice(queue.indexOf(wanted), 1);
          preferred.set(key, queue);
          chosenTriggers.push(wanted);
        } else {
          assert.ok(!prompt.forced, 'a forced trigger prompt must contain one of the expected trigger effects; candidates='
            + candidateNames.join(',') + '; player=' + prompt.player);
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        }
      } else {
        const mapped = decision(prompt, code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code), session.describe);
        if (mapped.selection) {
          const count = prompt.type === OcgMessageType.SELECT_PLACE || prompt.type === OcgMessageType.SELECT_DISFIELD
            ? prompt.count : Math.max(prompt.min ?? 1, 1);
          const indices = Array.from({ length: count }, (_value, index) => index);
          assert.ok(mapped.selection.valid(indices), 'the deterministic ancillary selection must satisfy '
            + OcgMessageType[prompt.type] + '; choices=' + mapped.selection.labels.join(','));
          response = mapped.selection.response(indices);
        } else {
          const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
          assert.ok(choice, 'a supported response must exist for ancillary prompt ' + OcgMessageType[prompt.type]);
          response = choice.response;
        }
      }
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const expectedTriggerOrder = [
      'Witch of the Black Forest', 'Sangan',
      'Dandylion', 'Shining Angel',
      'Giant Rat', 'Mystic Tomato',
      'Mother Grizzly', 'UFO Turtle',
    ];
    const triggerChain = chaining.filter(message => [...triggerCodes.values()].includes(message.code));
    const names = new Map([...triggerCodes.entries()].map(([name, code]) => [code, name]));
    const stageOrder = triggerPromptOrder
      .map(prompt => prompt.player + ':' + String(prompt.forced))
      .filter((stage, index, rows) => index === 0 || stage !== rows[index - 1]);

    assert.ok(finalChainEnded, 'Dark Hole and the complete simultaneous trigger chain must reach CHAIN_END; chosen=' + chosenTriggers.join(',')
      + '; triggerPrompts=' + JSON.stringify(triggerPromptOrder) + '; promptTrace=' + promptTrace.join(' | ')
      + '; iterations=' + iterations + '; endedEarly=' + endedEarly
      + '; messages=' + messages.map(message => OcgMessageType[message.type] + (message.code ? ':' + message.code : '')).join(','));
    assert.equal(chaining.length, 9, 'Dark Hole plus eight simultaneous Trigger Effects must form nine links across their chains');
    assert.equal(chaining[0].code, darkHoleCode, 'Dark Hole must be the first chain before the simultaneous triggers');
    assert.deepEqual(triggerChain.map(message => names.get(message.code)), expectedTriggerOrder,
      'the trigger links must follow turn-player mandatory, opponent mandatory, turn-player optional, then opponent optional ordering');
    assert.deepEqual(triggerChain.map(message => message.triggering_controller), [0, 0, 1, 1, 0, 0, 1, 1],
      'the trigger links must retain the correct controller for each SEGOC category');
    assert.deepEqual(chosenTriggers, [
      'Witch of the Black Forest', 'Dandylion',
      'Giant Rat', 'Mystic Tomato',
      'Mother Grizzly', 'UFO Turtle',
    ], 'explicit order prompts must follow the preferred choice; the final mandatory trigger in each category auto-chains');
    assert.deepEqual(stageOrder, ['0:true', '1:true', '0:false', '1:false'],
      'Core must offer trigger windows in turn-player mandatory, opponent mandatory, turn-player optional, opponent optional order');
    assert.deepEqual(preferred.get('0:true'), [], 'both turn-player mandatory triggers must be ordered');
    assert.deepEqual(preferred.get('1:true'), [], 'both opponent mandatory triggers must be ordered');
    assert.deepEqual(preferred.get('0:false'), [], 'both turn-player optional triggers must be ordered');
    assert.deepEqual(preferred.get('1:false'), [], 'both opponent optional triggers must be ordered');
    assert.equal(chained.length, 9, 'each accepted effect must receive a CHAINED marker');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED chain_size must remain aligned with CHAINING across both chains');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 8, 7, 6, 5, 4, 3, 2, 1],
      'Dark Hole resolves first, then the eight trigger links resolve in reverse activation order');
    assert.equal(chainEnds.length, 2, 'Dark Hole and the triggered effects must each close their own chain');
  } finally {
    session.close();
  }
});

test('simultaneous triggers reverse SEGOC seat priority when player 1 is the turn player', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const triggerDefinitions = [
    { player: 1, name: 'Sangan', forced: true, hint: 91111 },
    { player: 1, name: 'Witch of the Black Forest', forced: true, hint: 91112 },
    { player: 1, name: 'Mystic Tomato', forced: false, hint: 91113 },
    { player: 1, name: 'Giant Rat', forced: false, hint: 91114 },
    { player: 0, name: 'Shining Angel', forced: true, hint: 91121 },
    { player: 0, name: 'Dandylion', forced: true, hint: 91122 },
    { player: 0, name: 'UFO Turtle', forced: false, hint: 91123 },
    { player: 0, name: 'Mother Grizzly', forced: false, hint: 91124 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+' + (trigger.forced ? 'EFFECT_TYPE_TRIGGER_F' : 'EFFECT_TYPE_TRIGGER_O') + ')',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }

  const preferred = new Map<string, string[]>([
    ['1:true', ['Witch of the Black Forest']],
    ['0:true', ['Dandylion']],
    ['1:false', ['Giant Rat', 'Mystic Tomato']],
    ['0:false', ['Mother Grizzly', 'UFO Turtle']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const promptTrace: string[] = [];
  const messages: OcgMessage[] = [];
  const playerTurns = [0, 0];
  let iterations = 0;
  let darkHoleActivated = false;
  let finalChainEnded = false;
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 409n, 419n, 421n], {
      hand: [], opponentHand: [darkHole],
      monsters: ['Shining Angel', 'Dandylion', 'UFO Turtle', 'Mother Grizzly'].map(id),
      opponentMonsters: ['Sangan', 'Witch of the Black Forest', 'Mystic Tomato', 'Giant Rat'].map(id),
      traps: [], extra: [], codeFor,
    });

  try {
    for (let guard = 0; guard < 220 && !finalChainEnded; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const allTriggersChained = triggerDefinitions.every(trigger =>
        messages.some(message => message.type === OcgMessageType.CHAINING && message.code === triggerCodes.get(trigger.name)));
      if (next.messages.some(message => message.type === OcgMessageType.CHAIN_END) && allTriggersChained) {
        finalChainEnded = true;
        break;
      }

      const prompt = next.prompt;
      if (!prompt) continue;
      promptTrace.push(OcgMessageType[prompt.type] + ':P' + ('player' in prompt ? prompt.player : '?')
        + ('forced' in prompt ? ':forced=' + prompt.forced : ''));
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const mapped = decision(prompt,
          code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code), session.describe);
        const darkHoleAction = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && darkHoleAction && !darkHoleActivated) {
          response = darkHoleAction.response;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'the other seat must be able to end its turn before player 1 starts');
          response = endTurn.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const key = prompt.player + ':' + String(prompt.forced);
        const queue = preferred.get(key) ?? [];
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        if (candidateNames.some(name => triggerCodes.has(name))) {
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
        }
        const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
        if (wanted) {
          const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
          assert.ok(index >= 0, 'the expected simultaneous trigger must be selectable: ' + wanted);
          response = { type: OcgResponseType.SELECT_CHAIN, index };
          queue.splice(queue.indexOf(wanted), 1);
          preferred.set(key, queue);
          chosenTriggers.push(wanted);
        } else {
          assert.ok(!prompt.forced, 'a forced trigger prompt must contain an expected trigger; candidates='
            + candidateNames.join(',') + '; player=' + prompt.player);
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        }
      } else {
        const mapped = decision(prompt,
          code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code), session.describe);
        if (mapped.selection) {
          const count = prompt.type === OcgMessageType.SELECT_PLACE || prompt.type === OcgMessageType.SELECT_DISFIELD
            ? prompt.count : Math.max(prompt.min ?? 1, 1);
          const indices = Array.from({ length: count }, (_value, index) => index);
          assert.ok(mapped.selection.valid(indices), 'the deterministic ancillary selection must satisfy '
            + OcgMessageType[prompt.type] + '; choices=' + mapped.selection.labels.join(','));
          response = mapped.selection.response(indices);
        } else {
          const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
          assert.ok(choice, 'a supported response must exist for ancillary prompt ' + OcgMessageType[prompt.type]);
          response = choice.response;
        }
      }
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const expectedTriggerOrder = [
      'Witch of the Black Forest', 'Sangan',
      'Dandylion', 'Shining Angel',
      'Giant Rat', 'Mystic Tomato',
      'Mother Grizzly', 'UFO Turtle',
    ];
    const triggerChain = chaining.filter(message => [...triggerCodes.values()].includes(message.code));
    const names = new Map([...triggerCodes.entries()].map(([name, code]) => [code, name]));
    const stageOrder = triggerPromptOrder
      .map(prompt => prompt.player + ':' + String(prompt.forced))
      .filter((stage, index, rows) => index === 0 || stage !== rows[index - 1]);

    assert.ok(finalChainEnded, 'player 1 turn and the complete simultaneous trigger chain must reach CHAIN_END; chosen='
      + chosenTriggers.join(',') + '; triggerPrompts=' + JSON.stringify(triggerPromptOrder)
      + '; promptTrace=' + promptTrace.join(' | ') + '; iterations=' + iterations);
    assert.equal(darkHoleActivated, true, 'player 1 must activate Dark Hole during its own turn');
    assert.ok(playerTurns[1] >= 1, 'player 1 must have received a real NEW_TURN before activating Dark Hole');
    assert.equal(chaining.length, 9, 'Dark Hole plus eight triggers must form nine links across two chains');
    assert.equal(chaining[0].code, darkHoleCode, 'player 1 Dark Hole must form the first chain');
    assert.deepEqual(triggerChain.map(message => names.get(message.code)), expectedTriggerOrder,
      'the trigger links must follow player-1 mandatory, player-0 mandatory, player-1 optional, player-0 optional');
    assert.deepEqual(triggerChain.map(message => message.triggering_controller), [1, 1, 0, 0, 1, 1, 0, 0],
      'triggering_controller must follow the active turn player rather than fixed seat 0');
    assert.deepEqual(chosenTriggers, [
      'Witch of the Black Forest', 'Dandylion',
      'Giant Rat', 'Mystic Tomato',
      'Mother Grizzly', 'UFO Turtle',
    ], 'each category must preserve its selected internal order with the final mandatory trigger auto-chained');
    assert.deepEqual(stageOrder, ['1:true', '0:true', '1:false', '0:false'],
      'Core must reverse the seat-based prompt order when player 1 is the turn player');
    assert.deepEqual(preferred.get('1:true'), [], 'both player-1 mandatory triggers must be ordered');
    assert.deepEqual(preferred.get('0:true'), [], 'both player-0 mandatory triggers must be ordered');
    assert.deepEqual(preferred.get('1:false'), [], 'both player-1 optional triggers must be ordered');
    assert.deepEqual(preferred.get('0:false'), [], 'both player-0 optional triggers must be ordered');
    assert.equal(chained.length, 9, 'each accepted effect must receive a CHAINED marker');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED chain_size must remain aligned with CHAINING in the mirrored SEGOC case');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 8, 7, 6, 5, 4, 3, 2, 1],
      'Dark Hole must resolve first, followed by the eight trigger links in reverse order');
    assert.equal(chainEnds.length, 2, 'Dark Hole and the trigger chain must each close');
  } finally {
    session.close();
  }
});

test('a Quick Effect with an LP cost can negate one of multiple simultaneous Trigger Effects after Raigeki resolves', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const raigeki = id('Raigeki');
  const raigekiCode = codeFor(raigeki);
  const sangan = id('Sangan');
  const sanganCode = codeFor(sangan);
  const witch = id('Witch of the Black Forest');
  const witchCode = codeFor(witch);
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  const sanganHint = 91201n;
  const witchHint = 91202n;

  bundle.scripts['c' + sanganCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
    '  e:SetCode(EVENT_TO_GRAVE)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_DELAY)',
    '  e:SetOperation(s.resolve)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + sanganHint.toString() + ')',
    'end',
  ].join('\n');
  bundle.scripts['c' + witchCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
    '  e:SetCode(EVENT_TO_GRAVE)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_DELAY)',
    '  e:SetOperation(s.resolve)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + witchHint.toString() + ')',
    'end',
  ].join('\n');

  // Fixture Quick Effect: respond only to Witch of the Black Forest, so the
  // second simultaneous Trigger link is the one whose activation is negated.
  // pay 1000 LP, and negate that activation.
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + witchCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,1000) end',
    '  Duel.PayLPCost(tp,1000)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 431n, 433n, 439n], {
      hand: [], opponentHand: [raigeki],
      monsters: [sangan, witch], opponentMonsters: [battleOx],
      traps: [], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const transitions: { messageTypes: string[]; p0Mzone: number[]; p0Grave: number[]; p1Mzone: number[] }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const playerTurns = [0, 0];
  let raigekiActivated = false;
  let quickEffectActivated = false;
  let sanganTriggerOrdered = false;
  let retries = 0;
  let iterations = 0;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 120; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (raigekiActivated && quickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Raigeki'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !raigekiActivated) {
          response = action.response;
          selected = action.label;
          raigekiActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must be able to end the opening turn before player 1 activates Raigeki');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const triggerChoices = prompt.selects.filter((select) =>
          select.code === sanganCode || select.code === witchCode);
        if (prompt.forced && triggerChoices.length > 0) {
          assert.equal(prompt.player, 0, 'player 0 must order its simultaneous mandatory Trigger Effects');
          const triggerIndex = prompt.selects.findIndex((select) => select.code === sanganCode);
          assert.ok(triggerIndex >= 0, 'Sangan must be selectable as the first simultaneous Trigger link');
          response = { type: OcgResponseType.SELECT_CHAIN, index: triggerIndex };
          selected = 'Sangan before Witch of the Black Forest';
          sanganTriggerOrdered = true;
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'the Quick Effect must be offered to its controller, player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            selected = 'Battle Ox Quick Effect';
            quickEffectActivated = true;
          } else {
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'a later or unrelated chain window must be optional; player=' + prompt.player
              + '; choices=' + mapped.choices.map(choice => choice.label).join(','));
            response = pass.response;
            selected = pass.label;
          }
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the live Core prompt must expose a supported response');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const sanganTriggerResolved = messages.some(message => message.type === OcgMessageType.HINT && message.hint === sanganHint);
    const witchTriggerResolved = messages.some(message => message.type === OcgMessageType.HINT && message.hint === witchHint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);

    assert.ok(raigekiActivated && quickEffectActivated && chainEnds.length === 2,
      'Raigeki and the triggered Quick Effect response must both finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + chaining.map(message => nameForCode(message.code)).join(' -> '));
    assert.equal(transitions.length, iterations,
      'capture one Core query snapshot at every externally observable advance boundary');
    assert.ok(transitions.length >= 4, 'the duel must expose multiple state transitions before and during both chains');
    assert.ok(transitions.some(snapshot => snapshot.messageTypes.includes('CHAIN_END')
      && snapshot.p0Grave.includes(sanganCode) && snapshot.p0Grave.includes(witchCode)),
    'after Raigeki CHAIN_END, both Trigger monsters must already be in player 0 Graveyard');
    for (const [index, snapshot] of transitions.entries()) {
      assert.equal((snapshot.p0Mzone.includes(sanganCode) ? 1 : 0)
        + (snapshot.p0Grave.includes(sanganCode) ? 1 : 0), 1,
      'Sangan must exist in exactly one of MZONE/Graveyard at transition ' + index);
      assert.equal((snapshot.p0Mzone.includes(witchCode) ? 1 : 0)
        + (snapshot.p0Grave.includes(witchCode) ? 1 : 0), 1,
      'Witch must exist in exactly one of MZONE/Graveyard at transition ' + index);
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
    }
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(chaining.map(message => nameForCode(message.code)), ['Raigeki', 'Sangan', 'Witch of the Black Forest', 'Battle Ox'],
      'Raigeki must resolve first, both simultaneous Trigger Effects must chain in the selected order, then Battle Ox responds');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 0, 0, 1],
      'the chain must preserve the Spell controller, both Trigger controllers and Quick Effect controller');
    assert.equal(sanganTriggerOrdered, true, 'the mandatory trigger-order prompt must select Sangan before Witch');
    assert.equal(chaining.filter(message => message.code === battleOxCode).length, 1,
      'the fixture Quick Effect must create exactly one accepted chain link');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'each link must receive a CHAINED marker with the corresponding chain size');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 3, 2, 1],
      'Raigeki resolves first; then Battle Ox resolves before the negated Witch link and the remaining Sangan link');
    assert.deepEqual(negated.map(message => message.chain_size), [2],
      'the Quick Effect must negate Witch of the Black Forest link 2, not Sangan link 1 or Raigeki');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 1000 },
    ], 'Battle Ox must pay its 1000 LP activation cost');
    assert.equal(sanganTriggerResolved, true, 'the non-negated Sangan Trigger operation must resolve and emit its unique Hint');
    assert.equal(witchTriggerResolved, false, 'the negated Witch Trigger operation must not emit its unique Hint');
    assert.ok(p0Grave.some(card => card?.code === sanganCode), 'Raigeki must still send Sangan to player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === witchCode), 'Raigeki must still send Witch of the Black Forest to player 0 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode),
      'the responding monster must remain on player 1 field after the chain resolves');
  } finally {
    session.close();
  }
});

test('a Quick Effect negates the opponent trigger in a cross-controller simultaneous trigger chain', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const sangan = id('Sangan');
  const sanganCode = codeFor(sangan);
  const witch = id('Witch of the Black Forest');
  const witchCode = codeFor(witch);
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  const sanganHint = 91301n;
  const witchHint = 91302n;

  bundle.scripts['c' + sanganCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
    '  e:SetCode(EVENT_TO_GRAVE)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_DELAY)',
    '  e:SetOperation(s.resolve)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + sanganHint.toString() + ')',
    'end',
  ].join('\n');
  bundle.scripts['c' + witchCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
    '  e:SetCode(EVENT_TO_GRAVE)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_DELAY)',
    '  e:SetOperation(s.resolve)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + witchHint.toString() + ')',
    'end',
  ].join('\n');

  // Keep the turn player's Quick Effect monster on the field through Dark Hole.
  // It responds only to the opponent-controlled Sangan Trigger link.
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + sanganCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,1000) end',
    '  Duel.PayLPCost(tp,1000)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 443n, 449n, 457n], {
      hand: [], opponentHand: [darkHole],
      monsters: [sangan], opponentMonsters: [witch, battleOx],
      traps: [], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const triggerPromptOrder: string[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 140; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Grave: session.cards(1, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (darkHoleActivated && quickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end the opening turn before player 1 activates Dark Hole');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const triggerIndex = prompt.selects.findIndex((select) =>
          select.code === sanganCode || select.code === witchCode);
        if (prompt.forced && triggerIndex >= 0) {
          const selectedCode = prompt.selects[triggerIndex].code;
          const expectedPlayer = selectedCode === witchCode ? 1 : 0;
          assert.equal(prompt.player, expectedPlayer,
            'each mandatory Trigger order prompt must belong to the controller of its single live Trigger');
          response = { type: OcgResponseType.SELECT_CHAIN, index: triggerIndex };
          selected = selectedCode === witchCode ? 'Witch of the Black Forest' : 'Sangan';
          triggerPromptOrder.push(String(expectedPlayer) + ':' + selected);
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'the Quick Effect must be offered to Battle Ox controller, player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            selected = 'Battle Ox Quick Effect against Sangan';
            quickEffectActivated = true;
          } else {
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'unrelated chain windows must be optional; player=' + prompt.player
              + '; choices=' + mapped.choices.map(choice => choice.label).join(','));
            response = pass.response;
            selected = pass.label;
          }
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the live Core prompt must expose a supported response');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const sanganTriggerResolved = messages.some(message => message.type === OcgMessageType.HINT && message.hint === sanganHint);
    const witchTriggerResolved = messages.some(message => message.type === OcgMessageType.HINT && message.hint === witchHint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const codeNames = chaining.map(message => nameForCode(message.code));

    assert.ok(darkHoleActivated && quickEffectActivated && chainEnds.length === 2,
      'Dark Hole and the cross-controller Trigger/Quick chain must finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + codeNames.join(' -> '));
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(codeNames, ['Dark Hole', 'Witch of the Black Forest', 'Sangan', 'Battle Ox'],
      'the active player Trigger must precede the opponent Trigger, then Battle Ox responds to Sangan');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 1, 0, 1],
      'triggering_controller must distinguish the active player Trigger from the opponent Trigger');
    assert.deepEqual(triggerPromptOrder, [],
      'a single mandatory Trigger per controller is auto-chained without a sorting prompt; CHAINING order above proves turn-player priority');
    assert.equal(chaining.filter(message => message.code === battleOxCode).length, 1,
      'Battle Ox must create exactly one accepted Quick Effect link');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must preserve each corresponding link size');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 3, 2, 1],
      'Dark Hole resolves in its own chain, then Battle Ox resolves before the negated Sangan and Witch links');
    assert.deepEqual(negated.map(message => message.chain_size), [2],
      'the Quick Effect must negate only the opponent Sangan Trigger link 2');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 1000 },
    ], 'the active player must pay 1000 LP for the Quick Effect');
    assert.equal(witchTriggerResolved, true, 'the turn-player Witch Trigger must resolve normally');
    assert.equal(sanganTriggerResolved, false, 'the opponent Sangan Trigger operation must not resolve after activation negation');
    assert.ok(p0Grave.some(card => card?.code === sanganCode), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === witchCode), 'Witch must remain in player 1 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must survive Dark Hole and remain in MZONE');
    assert.ok(transitions.some(snapshot => snapshot.messageTypes.includes('CHAIN_END')
      && snapshot.p0Grave.includes(sanganCode) && snapshot.p1Grave.includes(witchCode)
      && snapshot.p1Mzone.includes(battleOxCode)),
    'query snapshot after Dark Hole must show both Trigger monsters in their controllers Graveyards and Battle Ox still on field');
    for (const [index, snapshot] of transitions.entries()) {
      assert.equal((snapshot.p0Mzone.includes(sanganCode) ? 1 : 0)
        + (snapshot.p0Grave.includes(sanganCode) ? 1 : 0), 1,
      'Sangan must exist in exactly one of player 0 MZONE/Graveyard at transition ' + index);
      assert.equal((snapshot.p1Mzone.includes(witchCode) ? 1 : 0)
        + (snapshot.p1Grave.includes(witchCode) ? 1 : 0), 1,
      'Witch must exist in exactly one of player 1 MZONE/Graveyard at transition ' + index);
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});

test('a second controller Quick Effect can negate the first Quick Effect in the same cross-controller Trigger chain', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const sangan = id('Sangan');
  const sanganCode = codeFor(sangan);
  const witch = id('Witch of the Black Forest');
  const witchCode = codeFor(witch);
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  const kuriboh = id('Kuriboh');
  const kuribohCode = codeFor(kuriboh);
  const sanganHint = 91301n;
  const witchHint = 91302n;

  bundle.scripts['c' + sanganCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
    '  e:SetCode(EVENT_TO_GRAVE)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_DELAY)',
    '  e:SetOperation(s.resolve)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + sanganHint.toString() + ')',
    'end',
  ].join('\n');
  bundle.scripts['c' + witchCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
    '  e:SetCode(EVENT_TO_GRAVE)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetProperty(EFFECT_FLAG_DELAY)',
    '  e:SetOperation(s.resolve)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + witchHint.toString() + ')',
    'end',
  ].join('\n');

  // Keep the turn player's Quick Effect monster on the field through Dark Hole.
  // It responds only to the opponent-controlled Sangan Trigger link.
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + sanganCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,1000) end',
    '  Duel.PayLPCost(tp,1000)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  // The opponent's second Quick Effect answers Battle Ox and negates that activation.
  bundle.scripts['c' + kuribohCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + battleOxCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,500) end',
    '  Duel.PayLPCost(tp,500)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 443n, 449n, 457n], {
      hand: [], opponentHand: [darkHole],
      monsters: [sangan, kuriboh], opponentMonsters: [witch, battleOx],
      traps: [], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const triggerPromptOrder: string[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let counterQuickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 140; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Grave: session.cards(1, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (darkHoleActivated && quickEffectActivated && counterQuickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end the opening turn before player 1 activates Dark Hole');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const triggerIndex = prompt.selects.findIndex((select) =>
          select.code === sanganCode || select.code === witchCode);
        if (prompt.forced && triggerIndex >= 0) {
          const selectedCode = prompt.selects[triggerIndex].code;
          const expectedPlayer = selectedCode === witchCode ? 1 : 0;
          assert.equal(prompt.player, expectedPlayer,
            'each mandatory Trigger order prompt must belong to the controller of its single live Trigger');
          response = { type: OcgResponseType.SELECT_CHAIN, index: triggerIndex };
          selected = selectedCode === witchCode ? 'Witch of the Black Forest' : 'Sangan';
          triggerPromptOrder.push(String(expectedPlayer) + ':' + selected);
        } else {
          const counterIndex = prompt.selects.findIndex((select) => select.code === kuribohCode);
          if (counterIndex >= 0 && !counterQuickEffectActivated) {
            assert.equal(prompt.player, 0, 'Kuriboh counter Quick Effect must be offered to player 0');
            response = { type: OcgResponseType.SELECT_CHAIN, index: counterIndex };
            selected = 'Kuriboh Quick Effect negates Battle Ox';
            counterQuickEffectActivated = true;
          } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'the Quick Effect must be offered to Battle Ox controller, player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            selected = 'Battle Ox Quick Effect against Sangan';
            quickEffectActivated = true;
          } else {
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'unrelated chain windows must be optional; player=' + prompt.player
              + '; choices=' + mapped.choices.map(choice => choice.label).join(','));
            response = pass.response;
            selected = pass.label;
          }
          }
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the live Core prompt must expose a supported response');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const sanganTriggerResolved = messages.some(message => message.type === OcgMessageType.HINT && message.hint === sanganHint);
    const witchTriggerResolved = messages.some(message => message.type === OcgMessageType.HINT && message.hint === witchHint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const p0Monsters = session.cards(0, OcgLocation.MZONE);
    const codeNames = chaining.map(message => nameForCode(message.code));

    assert.ok(darkHoleActivated && quickEffectActivated && counterQuickEffectActivated && chainEnds.length === 2,
      'Dark Hole and the cross-controller Trigger/Quick chain must finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + codeNames.join(' -> '));
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(codeNames, ['Dark Hole', 'Witch of the Black Forest', 'Sangan', 'Battle Ox', 'Kuriboh'],
      'SEGOC Triggers form first, Battle Ox responds to Sangan, then Kuriboh responds to Battle Ox');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 1, 0, 1, 0],
      'triggering_controller must distinguish the active player Trigger from the opponent Trigger');
    assert.deepEqual(triggerPromptOrder, [],
      'a single mandatory Trigger per controller is auto-chained without a sorting prompt; CHAINING order above proves turn-player priority');
    assert.equal(chaining.filter(message => message.code === battleOxCode).length, 1,
      'Battle Ox must create exactly one accepted Quick Effect link');
    assert.equal(chaining.filter(message => message.code === kuribohCode).length, 1,
      'Kuriboh must create exactly one counter Quick Effect link');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must preserve each corresponding link size');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 4, 3, 2, 1],
      'Dark Hole resolves first; Kuriboh negates Battle Ox, then Sangan and Witch resolve normally');
    assert.deepEqual(negated.map(message => message.chain_size), [3],
      'within the Trigger chain after Dark Hole, Battle Ox is link 3 and must be the only negated link');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 1000 },
      { player: 0, amount: 500 },
    ], 'each controller must pay its own Quick Effect LP cost exactly once, in chain order');
    assert.equal(witchTriggerResolved, true, 'the turn-player Witch Trigger must resolve normally');
    assert.equal(sanganTriggerResolved, true, 'Sangan Trigger must resolve because Kuriboh negates Battle Ox, not Sangan');
    assert.ok(p0Grave.some(card => card?.code === sanganCode), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === witchCode), 'Witch must remain in player 1 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must survive Dark Hole and remain in MZONE');
    assert.ok(p0Monsters.some(card => card?.code === kuribohCode), 'Kuriboh must survive Dark Hole and remain in MZONE');
    assert.ok(transitions.some(snapshot => snapshot.messageTypes.includes('CHAIN_END')
      && snapshot.p0Grave.includes(sanganCode) && snapshot.p1Grave.includes(witchCode)
      && snapshot.p1Mzone.includes(battleOxCode) && snapshot.p0Mzone.includes(kuribohCode)),
    'query snapshot after Dark Hole must show both Trigger monsters in their controllers Graveyards and Battle Ox still on field');
    for (const [index, snapshot] of transitions.entries()) {
      assert.equal((snapshot.p0Mzone.includes(sanganCode) ? 1 : 0)
        + (snapshot.p0Grave.includes(sanganCode) ? 1 : 0), 1,
      'Sangan must exist in exactly one of player 0 MZONE/Graveyard at transition ' + index);
      assert.equal((snapshot.p1Mzone.includes(witchCode) ? 1 : 0)
        + (snapshot.p1Grave.includes(witchCode) ? 1 : 0), 1,
      'Witch must exist in exactly one of player 1 MZONE/Graveyard at transition ' + index);
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
      assert.ok(snapshot.p0Mzone.includes(kuribohCode),
        'Kuriboh must remain in player 0 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});

test('multiple mandatory triggers from both controllers retain SEGOC ordering before a Quick Effect negates the opponent link', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const triggerDefinitions = [
    { player: 1, name: 'Witch of the Black Forest', hint: 91401 },
    { player: 1, name: 'UFO Turtle', hint: 91402 },
    { player: 0, name: 'Shining Angel', hint: 91411 },
    { player: 0, name: 'Sangan', hint: 91412 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }
  const sanganCode = triggerCodes.get('Sangan')!;
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + sanganCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,1000) end',
    '  Duel.PayLPCost(tp,1000)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const preferred = new Map<string, string[]>([
    ['1:true', ['Witch of the Black Forest']],
    ['0:true', ['Shining Angel']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 461n, 463n, 467n], {
      hand: [], opponentHand: [darkHole],
      monsters: ['Shining Angel', 'Sangan'].map(id),
      opponentMonsters: ['Witch of the Black Forest', 'UFO Turtle', 'Battle Ox'].map(id),
      traps: [], extra: [], codeFor,
    });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 180; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Grave: session.cards(1, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (darkHoleActivated && quickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const mapped = decision(prompt, nameForCode, session.describe);
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end its opening turn before player 1 activates Dark Hole');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        if (candidateNames.some(name => triggerCodes.has(name))) {
          const key = prompt.player + ':' + String(prompt.forced);
          const queue = preferred.get(key) ?? [];
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
          const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
          if (wanted) {
            const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
            assert.ok(index >= 0, 'the preferred trigger must be selectable: ' + wanted);
            response = { type: OcgResponseType.SELECT_CHAIN, index };
            queue.splice(queue.indexOf(wanted), 1);
            preferred.set(key, queue);
            chosenTriggers.push(wanted);
            selected = wanted;
          } else {
            assert.ok(!prompt.forced, 'a forced trigger ordering prompt must contain the remaining preferred trigger; player='
              + prompt.player + '; candidates=' + candidateNames.join(','));
            const pass = decision(prompt, nameForCode, session.describe).choices.find(choice => choice.label === 'Pass');
            assert.ok(pass, 'an optional trigger window must expose Pass');
            response = pass.response;
            selected = pass.label;
          }
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'Battle Ox Quick Effect must be offered to player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            quickEffectActivated = true;
            selected = 'Battle Ox Quick Effect against opponent Sangan';
          } else {
            const pass = decision(prompt, nameForCode, session.describe).choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'later and unrelated chain windows must be optional; player='
              + prompt.player + '; forced=' + prompt.forced);
            response = pass.response;
            selected = pass.label;
          }
        }
      } else {
        const mapped = decision(prompt, nameForCode, session.describe);
        if (mapped.selection) {
          const count = Math.max(prompt.min ?? 1, 1);
          const indices = Array.from({ length: count }, (_value, index) => index);
          assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
          response = mapped.selection.response(indices);
          selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
        } else {
          const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
          assert.ok(choice, 'the live Core prompt must expose a supported response');
          response = choice.response;
          selected = choice.label;
        }
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const hintByCode = new Map(triggerDefinitions.map(trigger => [triggerCodes.get(trigger.name)!, BigInt(trigger.hint)]));
    const resolvedHints = messages.filter(message => message.type === OcgMessageType.HINT).map(message => message.hint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const names = chaining.map(message => nameForCode(message.code));

    assert.ok(darkHoleActivated && quickEffectActivated && chainEnds.length === 2,
      'Dark Hole and the multi-controller mandatory Trigger/Quick chain must finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + names.join(' -> '));
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(names, [
      'Dark Hole', 'Witch of the Black Forest', 'UFO Turtle',
      'Shining Angel', 'Sangan', 'Battle Ox',
    ], 'SEGOC must order both player-1 mandatory triggers before both player-0 mandatory triggers, then allow Battle Ox to respond');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 1, 1, 0, 0, 1],
      'triggering_controller must preserve both active-player and opponent Trigger links');
    assert.deepEqual(triggerPromptOrder.map(prompt => prompt.player + ':' + String(prompt.forced)),
      ['1:true', '0:true'],
      'Core must ask the active player to order mandatory triggers before asking the opponent');
    assert.deepEqual(chosenTriggers, ['Witch of the Black Forest', 'Shining Angel'],
      'the selected first Trigger in each controller group must match the preferred ordering');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must match the chain sizes of all six accepted links');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 5, 4, 3, 2, 1],
      'Dark Hole resolves in its own chain, then Battle Ox resolves before the negated Sangan and the remaining Trigger links');
    assert.deepEqual(negated.map(message => message.chain_size), [4],
      'the Quick Effect must negate only the last opponent-controlled Trigger, Sangan link 4');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 1000 },
    ], 'the responding player must pay 1000 LP exactly once');
    const hintFor = (name: string) => resolvedHints.includes(hintByCode.get(triggerCodes.get(name)!)!);
    assert.equal(hintFor('Witch of the Black Forest'), true, 'turn-player Witch Trigger must resolve');
    assert.equal(hintFor('UFO Turtle'), true, 'turn-player UFO Turtle Trigger must resolve');
    assert.equal(hintFor('Shining Angel'), true, 'opponent Shining Angel Trigger must resolve');
    assert.equal(hintFor('Sangan'), false, 'opponent Sangan Trigger must not resolve after activation negation');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Sangan')), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Shining Angel')), 'Shining Angel must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('Witch of the Black Forest')), 'Witch must remain in player 1 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('UFO Turtle')), 'UFO Turtle must remain in player 1 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must survive Dark Hole and remain in MZONE');
    assert.ok(transitions.some(snapshot => snapshot.messageTypes.includes('CHAIN_END')
      && triggerDefinitions.filter(trigger => trigger.player === 0)
        .every(trigger => snapshot.p0Grave.includes(triggerCodes.get(trigger.name)!))
      && triggerDefinitions.filter(trigger => trigger.player === 1)
        .every(trigger => snapshot.p1Grave.includes(triggerCodes.get(trigger.name)!))
      && snapshot.p1Mzone.includes(battleOxCode)),
    'the post-Dark-Hole Query Snapshot must show every Trigger monster in its controller Graveyard and Battle Ox on field');
    for (const [index, snapshot] of transitions.entries()) {
      for (const trigger of triggerDefinitions) {
        const code = triggerCodes.get(trigger.name)!;
        const mzone = trigger.player === 0 ? snapshot.p0Mzone : snapshot.p1Mzone;
        const grave = trigger.player === 0 ? snapshot.p0Grave : snapshot.p1Grave;
        assert.equal((mzone.includes(code) ? 1 : 0) + (grave.includes(code) ? 1 : 0), 1,
          trigger.name + ' must exist in exactly one of its controller MZONE/Graveyard at transition ' + index);
      }
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});

test('a cross-controller Quick Effect pays a discard and LP cost before negating the opponent Trigger', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const discardCard = blueEyes();
  const discardCode = codeFor(discardCard);
  const triggerDefinitions = [
    { player: 1, name: 'Witch of the Black Forest', hint: 91401 },
    { player: 1, name: 'UFO Turtle', hint: 91402 },
    { player: 0, name: 'Shining Angel', hint: 91411 },
    { player: 0, name: 'Sangan', hint: 91412 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_F)',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }
  const sanganCode = triggerCodes.get('Sangan')!;
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + sanganCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,1000) and Duel.IsExistingMatchingCard(Card.IsDiscardable,tp,LOCATION_HAND,0,1,e:GetHandler()) end',
    '  Duel.DiscardHand(tp,Card.IsDiscardable,1,1,REASON_COST|REASON_DISCARD)',
    '  Duel.PayLPCost(tp,1000)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const preferred = new Map<string, string[]>([
    ['1:true', ['Witch of the Black Forest']],
    ['0:true', ['Shining Angel']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const core = await createCore({ sync: true });
  const filler = codeFor(id('Gene-Warped Warwolf'));
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 461n, 463n, 467n], {
      hand: [], opponentHand: [darkHole, discardCard],
      monsters: ['Shining Angel', 'Sangan'].map(id),
      opponentMonsters: ['Witch of the Black Forest', 'UFO Turtle', 'Battle Ox'].map(id),
      traps: [], extra: [], codeFor,
    });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 180; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Grave: session.cards(1, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (darkHoleActivated && quickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const mapped = decision(prompt, nameForCode, session.describe);
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end its opening turn before player 1 activates Dark Hole');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        if (candidateNames.some(name => triggerCodes.has(name))) {
          const key = prompt.player + ':' + String(prompt.forced);
          const queue = preferred.get(key) ?? [];
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
          const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
          if (wanted) {
            const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
            assert.ok(index >= 0, 'the preferred trigger must be selectable: ' + wanted);
            response = { type: OcgResponseType.SELECT_CHAIN, index };
            queue.splice(queue.indexOf(wanted), 1);
            preferred.set(key, queue);
            chosenTriggers.push(wanted);
            selected = wanted;
          } else {
            assert.ok(!prompt.forced, 'a forced trigger ordering prompt must contain the remaining preferred trigger; player='
              + prompt.player + '; candidates=' + candidateNames.join(','));
            const pass = decision(prompt, nameForCode, session.describe).choices.find(choice => choice.label === 'Pass');
            assert.ok(pass, 'an optional trigger window must expose Pass');
            response = pass.response;
            selected = pass.label;
          }
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'Battle Ox Quick Effect must be offered to player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            quickEffectActivated = true;
            selected = 'Battle Ox Quick Effect against opponent Sangan';
          } else {
            const pass = decision(prompt, nameForCode, session.describe).choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'later and unrelated chain windows must be optional; player='
              + prompt.player + '; forced=' + prompt.forced);
            response = pass.response;
            selected = pass.label;
          }
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        assert.equal(prompt.player, 1, 'the Quick Effect controller must choose its own discard cost');
        const mapped = decision(prompt, nameForCode, session.describe);
        const index = prompt.selects.findIndex((location) => location.code === discardCode);
        assert.ok(index >= 0, 'the declared Blue-Eyes discard card must be offered by the live Core');
        assert.ok(mapped.selection?.valid([index]), 'Blue-Eyes must be a valid discard selection');
        response = mapped.selection!.response([index]);
        selected = 'Discard Blue-Eyes White Dragon as Quick Effect cost';
      } else {
        const mapped = decision(prompt, nameForCode, session.describe);
        if (mapped.selection) {
          const count = Math.max(prompt.min ?? 1, 1);
          const indices = Array.from({ length: count }, (_value, index) => index);
          assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
          response = mapped.selection.response(indices);
          selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
        } else {
          const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
          assert.ok(choice, 'the live Core prompt must expose a supported response');
          response = choice.response;
          selected = choice.label;
        }
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const discardMoves = messages.filter(message => message.type === OcgMessageType.MOVE
      && message.card === discardCode && message.to?.location === OcgLocation.GRAVE);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const hintByCode = new Map(triggerDefinitions.map(trigger => [triggerCodes.get(trigger.name)!, BigInt(trigger.hint)]));
    const resolvedHints = messages.filter(message => message.type === OcgMessageType.HINT).map(message => message.hint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Hand = session.cards(1, OcgLocation.HAND);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const names = chaining.map(message => nameForCode(message.code));

    assert.ok(darkHoleActivated && quickEffectActivated && chainEnds.length === 2,
      'Dark Hole and the multi-controller mandatory Trigger/Quick chain must finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + names.join(' -> '));
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(names, [
      'Dark Hole', 'Witch of the Black Forest', 'UFO Turtle',
      'Shining Angel', 'Sangan', 'Battle Ox',
    ], 'SEGOC must order both player-1 mandatory triggers before both player-0 mandatory triggers, then allow Battle Ox to respond');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 1, 1, 0, 0, 1],
      'triggering_controller must preserve both active-player and opponent Trigger links');
    assert.deepEqual(triggerPromptOrder.map(prompt => prompt.player + ':' + String(prompt.forced)),
      ['1:true', '0:true'],
      'Core must ask the active player to order mandatory triggers before asking the opponent');
    assert.deepEqual(chosenTriggers, ['Witch of the Black Forest', 'Shining Angel'],
      'the selected first Trigger in each controller group must match the preferred ordering');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must match the chain sizes of all six accepted links');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 5, 4, 3, 2, 1],
      'Dark Hole resolves in its own chain, then Battle Ox resolves before the negated Sangan and the remaining Trigger links');
    assert.deepEqual(negated.map(message => message.chain_size), [4],
      'the Quick Effect must negate only the last opponent-controlled Trigger, Sangan link 4');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 1000 },
    ], 'the responding player must pay 1000 LP exactly once');
    assert.equal(discardMoves.length, 1, 'the Quick Effect must discard exactly one card as activation cost');
    assert.ok(p1Grave.some(card => card?.code === discardCode), 'the discarded Blue-Eyes must reach player 1 Graveyard');
    assert.ok(!p1Hand.some(card => card?.code === discardCode), 'the discarded Blue-Eyes must leave player 1 hand');
    const discardIndex = messages.findIndex(message => message.type === OcgMessageType.MOVE
      && message.card === discardCode && message.to?.location === OcgLocation.GRAVE);
    const lpCostIndex = messages.findIndex(message => message.type === OcgMessageType.PAY_LPCOST);
    assert.ok(discardIndex >= 0 && lpCostIndex > discardIndex,
      'the configured cost sequence must discard first, then pay 1000 LP');
    assert.deepEqual(prompts.filter(prompt => prompt.type === 'SELECT_CARD').map(prompt => prompt.player), [1],
      'the only discard selection prompt must be delivered to the Quick Effect controller');
    const hintFor = (name: string) => resolvedHints.includes(hintByCode.get(triggerCodes.get(name)!)!);
    assert.equal(hintFor('Witch of the Black Forest'), true, 'turn-player Witch Trigger must resolve');
    assert.equal(hintFor('UFO Turtle'), true, 'turn-player UFO Turtle Trigger must resolve');
    assert.equal(hintFor('Shining Angel'), true, 'opponent Shining Angel Trigger must resolve');
    assert.equal(hintFor('Sangan'), false, 'opponent Sangan Trigger must not resolve after activation negation');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Sangan')), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Shining Angel')), 'Shining Angel must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('Witch of the Black Forest')), 'Witch must remain in player 1 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('UFO Turtle')), 'UFO Turtle must remain in player 1 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must survive Dark Hole and remain in MZONE');
    assert.ok(transitions.some(snapshot => snapshot.messageTypes.includes('CHAIN_END')
      && triggerDefinitions.filter(trigger => trigger.player === 0)
        .every(trigger => snapshot.p0Grave.includes(triggerCodes.get(trigger.name)!))
      && triggerDefinitions.filter(trigger => trigger.player === 1)
        .every(trigger => snapshot.p1Grave.includes(triggerCodes.get(trigger.name)!))
      && snapshot.p1Mzone.includes(battleOxCode)),
    'the post-Dark-Hole Query Snapshot must show every Trigger monster in its controller Graveyard and Battle Ox on field');
    for (const [index, snapshot] of transitions.entries()) {
      for (const trigger of triggerDefinitions) {
        const code = triggerCodes.get(trigger.name)!;
        const mzone = trigger.player === 0 ? snapshot.p0Mzone : snapshot.p1Mzone;
        const grave = trigger.player === 0 ? snapshot.p0Grave : snapshot.p1Grave;
        assert.equal((mzone.includes(code) ? 1 : 0) + (grave.includes(code) ? 1 : 0), 1,
          trigger.name + ' must exist in exactly one of its controller MZONE/Graveyard at transition ' + index);
      }
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});

test('PLAYER_HINT add/remove messages preserve both player ranges and the 64-bit description', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  const description = 91001n;

  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.add_player_hint)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.add_player_hint(e,tp,eg,ep,ev,re,r,rp)',
    '  local hint=Effect.CreateEffect(e:GetHandler())',
    '  hint:SetType(EFFECT_TYPE_FIELD)',
    '  hint:SetCode(EFFECT_CANNOT_SPECIAL_SUMMON)',
    '  hint:SetProperty(EFFECT_FLAG_FIELD_ONLY+EFFECT_FLAG_PLAYER_TARGET+EFFECT_FLAG_CLIENT_HINT)',
    '  hint:SetDescription(91001)',
    '  hint:SetTargetRange(1,1)',
    '  hint:SetReset(RESET_CHAIN)',
    '  Duel.RegisterEffect(hint,tp)',
    'end',
  ].join('\n');

  let activated = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      if (action) {
        activated = true;
        return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [battleOx], traps: [], opponentMonsters: [], opponentTraps: [], extra: [],
    }, 0, seeded('20261124', '353', '359', '367'));

    const hints = trace.messages.filter(message => message.type === OcgMessageType.PLAYER_HINT);
    assert.ok(activated, 'the Battle Ox ignition effect must register a real field player-hint effect');
    assert.equal(hints.length, 4, 'both target players must receive one ADD and one REMOVE message');
    assert.deepEqual(hints.map(message => ({
      player: message.player, player_hint: message.player_hint, description: message.description,
    })), [
      { player: 0, player_hint: 6, description },
      { player: 1, player_hint: 6, description },
      { player: 0, player_hint: 7, description },
      { player: 1, player_hint: 7, description },
    ], 'PLAYER_HINT must retain each target player, ADD/REMOVE kind, and full 64-bit description');
    const chainedIndex = trace.timeline.indexOf('message:CHAINED');
    const firstHintIndex = trace.timeline.indexOf('message:PLAYER_HINT');
    const solvedIndex = trace.timeline.indexOf('message:CHAIN_SOLVED');
    assert.ok(chainedIndex >= 0 && firstHintIndex > chainedIndex && solvedIndex > firstHintIndex,
      'PLAYER_HINT ADD messages must be emitted during the resolving chain link');
    const hintEvents = uiEvents.filter(event => event.t === 'playerHint');
    assert.equal(hintEvents.length, 4, 'each Core PLAYER_HINT add/remove must reach the UI event stream');
    assert.deepEqual(hintEvents.map(event => ({ player: event.player, descriptionId: event.descriptionId, active: event.active })), [
      { player: 0, descriptionId: description, active: true },
      { player: 1, descriptionId: description, active: true },
      { player: 0, descriptionId: description, active: false },
      { player: 1, descriptionId: description, active: false },
    ], 'UI events must preserve target player, full 64-bit description and add/remove lifecycle');
    assert.deepEqual(rejected, [], 'OCGCore must accept the real PLAYER_HINT fixture and all responses');
  } finally {
    duel.stop();
  }
});

test('MATCH_KILL is emitted for a lethal direct attack by a match-kill monster', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const attacker = blueEyes();
  const attackerCode = codeFor(attacker);
  const filler = codeFor(id('Mystic Tomato'));

  bundle.scripts['c' + attackerCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_SINGLE)',
    '  e:SetCode(EFFECT_MATCH_KILL)',
    '  c:RegisterEffect(e)',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 1000,
    [BigInt('20261124'), 373n, 379n, 383n], {
      hand: [], monsters: [attacker], traps: [], opponentMonsters: [], opponentTraps: [], extra: [], codeFor,
    });
  const messages: OcgMessage[] = [];
  const playerTurns = [0, 0];
  let attackSelected = false;

  try {
    for (let guard = 0; guard < 100; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the real Core must either finish or request a response');
      const mapped = decision(prompt,
        code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code),
        session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const wanted = prompt.player === 0 && playerTurns[0] >= 2 ? 'Battle Phase' : 'End turn';
        const choice = mapped.choices.find(item => item.label === wanted);
        assert.ok(choice, 'the deterministic turn driver must be able to select ' + wanted
          + '; offered=' + mapped.choices.map(item => item.label).join(','));
        response = choice.response;
      } else if (prompt.type === OcgMessageType.SELECT_BATTLECMD) {
        const index = prompt.attacks.findIndex((loc) => loc.code === attackerCode);
        assert.ok(index >= 0, 'Blue-Eyes must receive a legal direct attack command');
        const attack = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_BATTLECMD && choice.response.index === index);
        assert.ok(attack, 'the adapter must map the Blue-Eyes attack command');
        response = attack.response;
        attackSelected = true;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const pass = mapped.choices.find(choice => choice.label === 'Pass');
        assert.ok(pass, 'any optional chain window must expose Pass');
        response = pass.response;
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the deterministic selection must satisfy the actual Core prompt');
        response = mapped.selection.response(indices);
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the prompt must expose a supported legal response');
        response = choice.response;
      }
      session.respond(response);
    }

    const matchKills = messages.filter(message => message.type === OcgMessageType.MATCH_KILL);
    const wins = messages.filter(message => message.type === OcgMessageType.WIN);
    const damage = messages.filter(message => message.type === OcgMessageType.DAMAGE);
    const matchKillIndex = messages.findIndex(message => message.type === OcgMessageType.MATCH_KILL);
    const winIndex = messages.findIndex(message => message.type === OcgMessageType.WIN);
    assert.ok(attackSelected && playerTurns[0] >= 2,
      'player 0 must perform the lethal direct attack on its second turn');
    assert.equal(matchKills.length, 1, 'the pinned Core must emit exactly one MATCH_KILL wire message');
    assert.equal(matchKills[0].card, attackerCode,
      'MATCH_KILL must identify the match-kill attacker by its passcode');
    assert.ok(damage.some(message => message.player === 1 && message.amount >= 1000),
      'the direct battle damage must reduce the opponent to zero LP');
    assert.equal(wins.length, 1, 'the lethal match-kill attack must also end the current duel');
    assert.equal(wins[0].player, 0, 'the attacking player must be recorded as the duel winner');
    assert.ok(matchKillIndex >= 0 && winIndex > matchKillIndex,
      'MATCH_KILL must be emitted after lethal battle damage and before WIN');
  } finally {
    session.close();
  }
});


test('SEGOC optional Triggers from both controllers precede a Quick Effect negating the opponent optional Trigger', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const triggerDefinitions = [
    { player: 0, name: 'Sangan', forced: true, hint: 91501 },
    { player: 0, name: 'Witch of the Black Forest', forced: true, hint: 91502 },
    { player: 1, name: 'UFO Turtle', forced: false, hint: 91503 },
    { player: 0, name: 'Mystic Tomato', forced: false, hint: 91504 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+' + (trigger.forced ? 'EFFECT_TYPE_TRIGGER_F' : 'EFFECT_TYPE_TRIGGER_O') + ')',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }

  const mysticTomatoCode = triggerCodes.get('Mystic Tomato')!;
  const battleOxCode = codeFor(id('Battle Ox'));
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + mysticTomatoCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,500) end',
    '  Duel.PayLPCost(tp,500)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const preferred = new Map<string, string[]>([
    ['0:true', ['Sangan']],
    ['1:false', ['UFO Turtle']],
    ['0:false', ['Mystic Tomato']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 479n, 487n, 491n], {
      hand: [], opponentHand: [darkHole],
      monsters: ['Sangan', 'Witch of the Black Forest', 'Mystic Tomato'].map(id),
      opponentMonsters: ['UFO Turtle', 'Battle Ox'].map(id),
      traps: [], extra: [], codeFor,
    });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 160; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Grave: session.cards(1, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (darkHoleActivated && quickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end its opening turn before player 1 activates Dark Hole');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        const triggerChoices = candidateNames.filter(name => triggerCodes.has(name));
        if (triggerChoices.length > 0) {
          const key = prompt.player + ':' + String(prompt.forced);
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
          const queue = preferred.get(key) ?? [];
          const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
          if (wanted) {
            const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
            assert.ok(index >= 0, 'the expected Trigger must be selectable: ' + wanted);
            response = { type: OcgResponseType.SELECT_CHAIN, index };
            queue.splice(queue.indexOf(wanted), 1);
            preferred.set(key, queue);
            chosenTriggers.push(wanted);
            selected = wanted;
          } else {
            assert.ok(!prompt.forced, 'the forced mandatory ordering prompt must contain Sangan; candidates='
              + candidateNames.join(',') + '; player=' + prompt.player);
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass, 'an optional Trigger window must expose Pass');
            response = pass.response;
            selected = pass.label;
          }
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'Battle Ox Quick Effect must be offered to player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            quickEffectActivated = true;
            selected = 'Battle Ox negates Mystic Tomato optional Trigger';
          } else {
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'unrelated chain windows must be optional; player='
              + prompt.player + '; forced=' + prompt.forced);
            response = pass.response;
            selected = pass.label;
          }
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the live Core prompt must expose a supported response');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const hintByCode = new Map(triggerDefinitions.map(trigger => [triggerCodes.get(trigger.name)!, BigInt(trigger.hint)]));
    const resolvedHints = messages.filter(message => message.type === OcgMessageType.HINT).map(message => message.hint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const names = chaining.map(message => nameForCode(message.code));
    const hintFor = (name: string) => resolvedHints.includes(hintByCode.get(triggerCodes.get(name)!)!);

    assert.ok(darkHoleActivated && quickEffectActivated && chainEnds.length === 2,
      'Dark Hole, mixed SEGOC Trigger chain and Quick Effect response must finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + names.join(' -> '));
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(names, [
      'Dark Hole', 'Sangan', 'Witch of the Black Forest', 'UFO Turtle', 'Mystic Tomato', 'Battle Ox',
    ], 'mandatory opponent Triggers must precede turn-player optional and opponent optional Triggers, then Battle Ox responds');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 0, 0, 1, 0, 1],
      'each mandatory, optional and Quick Effect link must retain its controller');
    assert.deepEqual(triggerPromptOrder.map(prompt => prompt.player + ':' + String(prompt.forced)),
      ['0:true', '1:false', '0:false'],
      'Core must order opponent mandatory Triggers, turn-player optional Triggers, then opponent optional Triggers');
    assert.deepEqual(chosenTriggers, ['Sangan', 'UFO Turtle', 'Mystic Tomato'],
      'the test must explicitly choose each Trigger in the expected SEGOC group');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must match all accepted chain links');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 5, 4, 3, 2, 1],
      'Dark Hole resolves in its own chain; then Battle Ox resolves before the negated optional Trigger');
    assert.deepEqual(negated.map(message => message.chain_size), [4],
      'Battle Ox must negate Mystic Tomato optional Trigger link 4 only');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 500 },
    ], 'Battle Ox must pay its 500 LP cost exactly once');
    assert.equal(hintFor('Sangan'), true, 'the mandatory Sangan Trigger must resolve');
    assert.equal(hintFor('Witch of the Black Forest'), true, 'the mandatory Witch Trigger must resolve');
    assert.equal(hintFor('UFO Turtle'), true, 'the turn-player optional UFO Turtle Trigger must resolve');
    assert.equal(hintFor('Mystic Tomato'), false, 'the negated opponent optional Trigger must not resolve');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Sangan')), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Witch of the Black Forest')), 'Witch must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Mystic Tomato')), 'Mystic Tomato must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('UFO Turtle')), 'UFO Turtle must remain in player 1 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must survive Dark Hole and remain in MZONE');
    for (const [index, snapshot] of transitions.entries()) {
      for (const trigger of triggerDefinitions) {
        const code = triggerCodes.get(trigger.name)!;
        const mzone = trigger.player === 0 ? snapshot.p0Mzone : snapshot.p1Mzone;
        const grave = trigger.player === 0 ? snapshot.p0Grave : snapshot.p1Grave;
        assert.equal((mzone.includes(code) ? 1 : 0) + (grave.includes(code) ? 1 : 0), 1,
          trigger.name + ' must exist in exactly one of its controller MZONE/Graveyard at transition ' + index);
      }
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});




test('two cross-controller Quick Effects with separate LP costs follow mixed SEGOC optional Triggers', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const triggerDefinitions = [
    { player: 0, name: 'Sangan', forced: true, hint: 91501 },
    { player: 0, name: 'Witch of the Black Forest', forced: true, hint: 91502 },
    { player: 1, name: 'UFO Turtle', forced: false, hint: 91503 },
    { player: 0, name: 'Mystic Tomato', forced: false, hint: 91504 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+' + (trigger.forced ? 'EFFECT_TYPE_TRIGGER_F' : 'EFFECT_TYPE_TRIGGER_O') + ')',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }

  const mysticTomatoCode = triggerCodes.get('Mystic Tomato')!;
  const battleOxCode = codeFor(id('Battle Ox'));
  const kuribohCode = codeFor(id('Kuriboh'));
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + mysticTomatoCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,500) end',
    '  Duel.PayLPCost(tp,500)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  bundle.scripts['c' + kuribohCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetCost(s.cost)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + battleOxCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.cost(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return Duel.CheckLPCost(tp,300) end',
    '  Duel.PayLPCost(tp,300)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    'end',
  ].join('\n');

  const preferred = new Map<string, string[]>([
    ['0:true', ['Sangan']],
    ['1:false', ['UFO Turtle']],
    ['0:false', ['Mystic Tomato']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  const playerTurns = [0, 0];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let counterQuickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 479n, 487n, 491n], {
      hand: [], opponentHand: [darkHole],
      monsters: ['Sangan', 'Witch of the Black Forest', 'Mystic Tomato', 'Kuriboh'].map(id),
      opponentMonsters: ['UFO Turtle', 'Battle Ox'].map(id),
      traps: [], extra: [], codeFor,
    });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 160; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: session.cards(0, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p0Grave: session.cards(0, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Mzone: session.cards(1, OcgLocation.MZONE).map(card => Number(card?.code)).filter(Number.isFinite),
        p1Grave: session.cards(1, OcgLocation.GRAVE).map(card => Number(card?.code)).filter(Number.isFinite),
      });
      if (next.retry) retries++;
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (darkHoleActivated && quickEffectActivated && counterQuickEffectActivated && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'player 0 must end its opening turn before player 1 activates Dark Hole');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        const triggerChoices = candidateNames.filter(name => triggerCodes.has(name));
        if (triggerChoices.length > 0) {
          const key = prompt.player + ':' + String(prompt.forced);
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
          const queue = preferred.get(key) ?? [];
          const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
          if (wanted) {
            const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
            assert.ok(index >= 0, 'the expected Trigger must be selectable: ' + wanted);
            response = { type: OcgResponseType.SELECT_CHAIN, index };
            queue.splice(queue.indexOf(wanted), 1);
            preferred.set(key, queue);
            chosenTriggers.push(wanted);
            selected = wanted;
          } else {
            assert.ok(!prompt.forced, 'the forced mandatory ordering prompt must contain Sangan; candidates='
              + candidateNames.join(',') + '; player=' + prompt.player);
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass, 'an optional Trigger window must expose Pass');
            response = pass.response;
            selected = pass.label;
          }
        } else {
          const kuribohIndex = prompt.selects.findIndex((select) => select.code === kuribohCode);
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (kuribohIndex >= 0 && !counterQuickEffectActivated) {
            assert.equal(prompt.player, 0, 'Kuriboh counter Quick Effect must be offered to player 0');
            response = { type: OcgResponseType.SELECT_CHAIN, index: kuribohIndex };
            counterQuickEffectActivated = true;
            selected = 'Kuriboh negates Battle Ox Quick Effect';
          } else if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'Battle Ox Quick Effect must be offered to player 1');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            quickEffectActivated = true;
            selected = 'Battle Ox answers Mystic Tomato optional Trigger';
          } else {
            const pass = mapped.choices.find(choice => choice.label === 'Pass');
            assert.ok(pass && !prompt.forced, 'unrelated chain windows must be optional; player='
              + prompt.player + '; forced=' + prompt.forced);
            response = pass.response;
            selected = pass.label;
          }
        }
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'ancillary selection must satisfy the live Core prompt');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the live Core prompt must expose a supported response');
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const hintByCode = new Map(triggerDefinitions.map(trigger => [triggerCodes.get(trigger.name)!, BigInt(trigger.hint)]));
    const resolvedHints = messages.filter(message => message.type === OcgMessageType.HINT).map(message => message.hint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const names = chaining.map(message => nameForCode(message.code));
    const hintFor = (name: string) => resolvedHints.includes(hintByCode.get(triggerCodes.get(name)!)!);

    assert.ok(darkHoleActivated && quickEffectActivated && counterQuickEffectActivated && chainEnds.length === 2,
      'Dark Hole, mixed SEGOC Trigger chain and both cross-controller Quick Effects must finish; prompts=' + JSON.stringify(prompts)
        + '; iterations=' + iterations + '; links=' + names.join(' -> '));
    assert.equal(retries, 0, 'Core must accept every response without retrying a prompt');
    assert.deepEqual(names, [
      'Dark Hole', 'Sangan', 'Witch of the Black Forest', 'UFO Turtle', 'Mystic Tomato', 'Battle Ox', 'Kuriboh',
    ], 'mandatory Triggers precede both optional groups, then both controllers add counter-Quick-Effect links');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 0, 0, 1, 0, 1, 0],
      'each mandatory, optional and counter-Quick-Effect link must retain its controller');
    assert.deepEqual(triggerPromptOrder.map(prompt => prompt.player + ':' + String(prompt.forced)),
      ['0:true', '1:false', '0:false'],
      'Core must order opponent mandatory Triggers, turn-player optional Triggers, then opponent optional Triggers');
    assert.deepEqual(chosenTriggers, ['Sangan', 'UFO Turtle', 'Mystic Tomato'],
      'the test must explicitly choose each Trigger in the expected SEGOC group');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must match all accepted chain links');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 6, 5, 4, 3, 2, 1],
      'Dark Hole resolves separately; the counter-Quick-Effect resolves first in the six-link Trigger chain');
    assert.deepEqual(negated.map(message => message.chain_size), [5],
      'Kuriboh must negate Battle Ox link 5; the negated Battle Ox cannot negate Mystic Tomato link 4');
    assert.deepEqual(costs.map(message => ({ player: message.player, amount: message.amount })), [
      { player: 1, amount: 500 },
      { player: 0, amount: 300 },
    ], 'Battle Ox and Kuriboh must each pay their own LP cost once, in activation order');
    assert.equal(hintFor('Sangan'), true, 'the mandatory Sangan Trigger must resolve');
    assert.equal(hintFor('Witch of the Black Forest'), true, 'the mandatory Witch Trigger must resolve');
    assert.equal(hintFor('UFO Turtle'), true, 'the turn-player optional UFO Turtle Trigger must resolve');
    assert.equal(hintFor('Mystic Tomato'), true,
      'Mystic Tomato must resolve because Kuriboh negates Battle Ox before its negation can apply');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Sangan')), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Witch of the Black Forest')), 'Witch must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Mystic Tomato')), 'Mystic Tomato must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('UFO Turtle')), 'UFO Turtle must remain in player 1 Graveyard');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must survive Dark Hole and remain in MZONE');
    for (const [index, snapshot] of transitions.entries()) {
      for (const trigger of triggerDefinitions) {
        const code = triggerCodes.get(trigger.name)!;
        const mzone = trigger.player === 0 ? snapshot.p0Mzone : snapshot.p1Mzone;
        const grave = trigger.player === 0 ? snapshot.p0Grave : snapshot.p1Grave;
        assert.equal((mzone.includes(code) ? 1 : 0) + (grave.includes(code) ? 1 : 0), 1,
          trigger.name + ' must exist in exactly one of its controller MZONE/Graveyard at transition ' + index);
      }
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must remain in player 1 MZONE at transition ' + index);
      assert.ok(snapshot.p0Mzone.includes(kuribohCode),
        'Kuriboh must remain in player 0 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});

test('MISSED_EFFECT is emitted by Duel.BreakEffect while delayed Triggers survive and hidden opponent hand cards stay private', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const triggerDefinitions = [
    { name: 'Sangan', event: 'EVENT_TO_GRAVE', delay: false, hint: 91701 },
    { name: 'Dandylion', event: 'EVENT_TO_GRAVE', delay: true, range: 'LOCATION_MZONE+LOCATION_GRAVE', hint: 91702 },
    { name: 'Witch of the Black Forest', event: 'EVENT_TO_HAND', delay: false, hint: 91703 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+EFFECT_TYPE_TRIGGER_O)',
      '  e:SetCode(' + trigger.event + ')',
      '  e:SetRange(' + (trigger.range ?? 'LOCATION_MZONE') + ')',
      ...(trigger.delay ? ['  e:SetProperty(EFFECT_FLAG_DELAY)'] : []),
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }
  bundle.scripts['c' + darkHoleCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  local a=Duel.GetFieldCard(1-tp,LOCATION_MZONE,0)',
    '  local b=Duel.GetFieldCard(tp,LOCATION_MZONE,0)',
    '  local c=Duel.GetFieldCard(1-tp,LOCATION_MZONE,1)',
    '  if a then Duel.SendtoGrave(a,REASON_EFFECT) end',
    '  if b then Duel.SendtoGrave(b,REASON_EFFECT) end',
    '  if c then Duel.SendtoHand(c,1-tp,REASON_EFFECT) end',
    '  Duel.BreakEffect()',
    'end',
  ].join('\n');

  const events: UIEvent[] = [];
  const logs: string[] = [];
  const rejected: string[] = [];
  let darkHoleActivated = false;
  let dandylionActivated = false;
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!darkHoleActivated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Dark Hole');
        if (action) {
          darkHoleActivated = true;
          return action;
        }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Dandylion');
      if (action && !dandylionActivated) {
        dandylionActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') {
      dandylionActivated = true;
      return true;
    }
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    events.push(event);
    if (event.t === 'log') logs.push(event.text);
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === Number(code))?.name ?? String(code);

  try {
    await duel.run(core, bundle, {
      hand: [darkHole],
      monsters: ['Dandylion'].map(id),
      opponentMonsters: ['Sangan', 'Witch of the Black Forest'].map(id),
      traps: [],
      extra: [],
    }, 0, seeded('20261124', '89', '97', '101'));

    const missed = trace.messages.filter(message => message.type === OcgMessageType.MISSED_EFFECT);
    const missedNames = missed.map(message => nameForCode(Number(message.code))).sort();
    const sanganMissed = missed.find(message => Number(message.code) === triggerCodes.get('Sangan'));
    const witchMissed = missed.find(message => Number(message.code) === triggerCodes.get('Witch of the Black Forest'));
    const dandylionCode = triggerCodes.get('Dandylion')!;
    const dandylionHint = BigInt(triggerDefinitions.find(trigger => trigger.name === 'Dandylion')!.hint);
    const missedLogs = logs.filter(line => line.includes('missed its timing.'));
    const hiddenHandCard = witchMissed && duel.players[1].hand.find(card => card.slot === witchMissed.sequence);

    assert.ok(darkHoleActivated, 'Dark Hole must resolve its scripted send and break-effect sequence');
    assert.deepEqual(rejected, [], 'all real Core prompts must accept their selected responses');
    assert.deepEqual(missedNames, ['Sangan', 'Witch of the Black Forest'].sort(),
      'only the two non-DELAY Trigger effects must emit MISSED_EFFECT');
    assert.ok(sanganMissed, 'the public Graveyard Trigger must have a MISSED_EFFECT message');
    assert.equal(sanganMissed.controller, 1, 'Sangan remains controlled by the opponent');
    assert.equal(sanganMissed.location, OcgLocation.GRAVE, 'Sangan must be in the public Graveyard when timing is reported');
    assert.ok(witchMissed, 'the opponent hand Trigger must have a MISSED_EFFECT message');
    assert.equal(witchMissed.controller, 1, 'Witch remains owned by the opponent');
    assert.equal(witchMissed.location, OcgLocation.HAND, 'Witch must be in the opponent hand when timing is reported');
    assert.ok(hiddenHandCard && hiddenHandCard.zone === 'hand' && !hiddenHandCard.faceUp
      && hiddenHandCard.def.id === '' && hiddenHandCard.def.name === 'Face-down card',
      'the opponent hand slot referenced by MISSED_EFFECT must be projected as an anonymous face-down card');
    assert.ok(dandylionActivated, 'the delayed Dandylion Trigger must remain available through SELECT_EFFECTYN after Duel.BreakEffect; p0Gy='
      + JSON.stringify(duel.players[0].gy.map(card => ({ name: card.def.name, zone: card.zone, faceUp: card.faceUp, slot: card.slot })))
      + '; p0M=' + JSON.stringify(duel.players[0].m.map(card => card && card.def.name))
      + '; p1Hand=' + JSON.stringify(duel.players[1].hand.map(card => ({ name: card.def.name, zone: card.zone, faceUp: card.faceUp, slot: card.slot })))
      + '; prompts=' + JSON.stringify(trace.prompts.map(prompt => ({
        type: OcgMessageType[prompt.type] ?? String(prompt.type), player: prompt.player, forced: prompt.forced,
        selects: (prompt.selects ?? []).map((loc) => nameForCode(Number(loc.code))),
      }))));
    assert.ok(trace.prompts.some(prompt => prompt.type === OcgMessageType.SELECT_EFFECTYN && prompt.player === 0),
      'Core must expose the delayed Dandylion activation as SELECT_EFFECTYN to the local controller');
    assert.ok(trace.messages.some(message => message.type === OcgMessageType.CHAINING && Number(message.code) === dandylionCode),
      'the delayed Dandylion effect must become a real chain link');
    assert.ok(trace.messages.some(message => message.type === OcgMessageType.HINT && message.hint === dandylionHint),
      'the delayed Dandylion Trigger must resolve after the break-effect interruption');
    assert.ok(missedLogs.some(line => line.includes('Sangan missed its timing.')),
      'the local duel log may identify the opponent card once it is public in the Graveyard');
    assert.equal(missedLogs.length, 1, 'only the public missed Trigger may produce a duel-log line');
    assert.ok(!missedLogs.some(line => line.includes('Witch of the Black Forest')),
      'the adapter must not reveal the opponent hand card name from MISSED_EFFECT');
    assert.ok(events.some(event => event.t === 'activate' && event.card.def.name === 'Dandylion'),
      'the adapter must project the surviving delayed Trigger activation');
    assert.ok(trace.timeline.indexOf('message:MISSED_EFFECT') >= 0,
      'the live OCGCore stream must expose MISSED_EFFECT before the duel completes');
  } finally {
    duel.stop();
  }
});


test('AI_NAME and SHOW_HINT Core messages preserve their Lua text payloads', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const aiName = 'Runtime Audit CPU';
  const hintText = 'Runtime debug hint ✓';
  bundle.scripts['c' + darkHoleCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Debug.SetAIName("' + aiName + '")',
    '  Debug.ShowHint("' + hintText + '")',
    'end',
  ].join('\n');

  const events: UIEvent[] = [];
  let darkHoleActivated = false;
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!darkHoleActivated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Dark Hole');
        if (action) {
          darkHoleActivated = true;
          return action;
        }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    events.push(event);
  }, 8000, 0, 0);
  const trace = observe(duel);
  const core = await createCore({ sync: true });

  try {
    await duel.run(core, bundle, {
      hand: [darkHole],
      monsters: [],
      opponentMonsters: [],
      traps: [],
      extra: [],
    }, 0, seeded('20261124', '109', '113', '127'));

    const aiIndex = trace.messages.findIndex(message => message.type === OcgMessageType.AI_NAME);
    const hintIndex = trace.messages.findIndex(message => message.type === OcgMessageType.SHOW_HINT);
    const aiMessage = trace.messages[aiIndex];
    const hintMessage = trace.messages[hintIndex];

    assert.ok(darkHoleActivated, 'the Lua fixture Spell must resolve');
    assert.ok(aiIndex >= 0, 'Duel.SetAIName must emit the Core AI_NAME message');
    assert.ok(hintIndex >= 0, 'Duel.ShowHint must emit the Core SHOW_HINT message');
    assert.equal(aiMessage.name, aiName, 'AI_NAME must preserve the exact Lua string payload');
    assert.equal(hintMessage.hint, hintText, 'SHOW_HINT must preserve the exact Lua string payload');
    assert.ok(aiIndex < hintIndex, 'the parser must preserve the Core message order');
    assert.ok(!events.some(event => event.t === 'ai-name' || event.t === 'show-hint'),
      'the current Adapter must not fabricate UI events for messages it does not handle');
  } finally {
    duel.stop();
  }
});



test('a target that leaves MZONE and returns before resolution keeps its UID but loses the old chain relation', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const pot = id('Pot of Greed');
  const book = id('Book of Moon');
  const compulsory = id('Compulsory Evacuation Device');
  const battleOx = id('Battle Ox');
  const potCode = Number(cardCatalog(bundle).codeFor(pot));
  const bookCode = Number(cardCatalog(bundle).codeFor(book));
  const compulsoryCode = Number(cardCatalog(bundle).codeFor(compulsory));
  const battleOxCode = Number(cardCatalog(bundle).codeFor(battleOx));
  const hints = { compulsoryTargeted: 98101n, returned: 98102n, bookTargetLost: 98103n, bookApplied: 98104n };

  const targetedActivation = (operation: string) => [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetCondition(s.condition)',
    '  e:SetTarget(s.target)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return Duel.GetCurrentChain()>0',
    'end',
    'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return true end',
    '  Duel.SelectTarget(tp,aux.TRUE,tp,LOCATION_MZONE,LOCATION_MZONE,1,1,nil)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  ' + operation,
    'end',
  ].join('\n');

  bundle.scripts['c' + bookCode + '.lua'] = targetedActivation([
    'local tc=Duel.GetFirstTarget()',
    'if tc and tc:IsRelateToEffect(e) then',
    '  Duel.ChangePosition(tc,POS_FACEDOWN_DEFENSE)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + hints.bookApplied.toString() + ')',
    'else',
    '  Duel.Hint(HINT_MESSAGE,tp,' + hints.bookTargetLost.toString() + ')',
    'end',
  ].join('\n'));

  bundle.scripts['c' + compulsoryCode + '.lua'] = targetedActivation([
    'local tc=Duel.GetFirstTarget()',
    'if not tc or not tc:IsRelateToEffect(e) then return end',
    'Duel.Hint(HINT_MESSAGE,tp,' + hints.compulsoryTargeted.toString() + ')',
    'local owner=tc:GetOwner()',
    'local sent=Duel.SendtoHand(tc,owner,REASON_EFFECT)',
    'if sent>0 then',
    '  local summoned=Duel.SpecialSummon(tc,0,owner,owner,false,false,POS_FACEUP)',
    '  if summoned>0 then Duel.Hint(HINT_MESSAGE,tp,' + hints.returned.toString() + ') end',
    'end',
  ].join('\n'));

  let potActivated = false;
  let bookActivated = false;
  let compulsoryActivated = false;
  let battleOxUid: number | undefined;
  const events: UIEvent[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const monster = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
      battleOxUid ??= monster?.uid;
      if (!potActivated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) {
          potActivated = true;
          return action;
        }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') {
      const wanted = !bookActivated ? 'Book of Moon'
        : !compulsoryActivated ? 'Compulsory Evacuation Device'
          : undefined;
      const action = wanted ? prompt.actions.find(item => item.a === 'act' && item.card.def.name === wanted) : undefined;
      if (action) {
        if (wanted === 'Book of Moon') bookActivated = true;
        if (wanted === 'Compulsory Evacuation Device') compulsoryActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Battle Ox');
      assert.ok(target, 'both targeted activations must select the same Battle Ox object');
      return [target];
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected target-reentry prompt ' + prompt.t);
  }, event => events.push(event), 8000, 0, 0);
  const trace = observe(duel);
  const audit = attachProjectionAudit(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });

  try {
    await duel.run(core, bundle, {
      hand: [pot],
      monsters: [battleOx],
      opponentMonsters: [],
      traps: [book, compulsory],
      opponentTraps: [],
      extra: [],
    }, 0, seeded('20261124', '521', '523', '541'));

    const finalBattleOx = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
    const chaining = trace.messages.filter(message => message.type === OcgMessageType.CHAINING);
    const solved = trace.messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const moves = trace.messages.filter(message => message.type === OcgMessageType.MOVE && message.card === battleOxCode);
    const hintValues = trace.messages.filter(message => message.type === OcgMessageType.HINT).map(message => Number(message.hint));
    const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
    const chainNames = chaining.map(message => nameForCode(Number(message.code)));
    const outToHand = moves.findIndex(message => message.from?.location === OcgLocation.MZONE
      && message.to?.location === OcgLocation.HAND);
    const backToField = moves.findIndex(message => message.from?.location === OcgLocation.HAND
      && message.to?.location === OcgLocation.MZONE);
    const bookSolved = trace.messages.findIndex(message => message.type === OcgMessageType.CHAIN_SOLVED
      && message.chain_size === 2);
    const targetLostHint = trace.messages.findIndex(message => message.type === OcgMessageType.HINT
      && Number(message.hint) === Number(hints.bookTargetLost));

    assert.ok(potActivated && bookActivated && compulsoryActivated,
      'Pot, Book and Compulsory must all activate; prompts=' + JSON.stringify(trace.prompts.map(message => ({
        type: OcgMessageType[message.type] ?? String(message.type), player: message.player,
      }))));
    assert.deepEqual(chainNames, ['Pot of Greed', 'Book of Moon', 'Compulsory Evacuation Device'],
      'the target must leave and return during the third link before the second link resolves');
    assert.deepEqual(solved.map(message => message.chain_size), [3, 2, 1],
      'the Core must resolve Compulsory, then Book, then Pot');
    assert.ok(hintValues.includes(Number(hints.compulsoryTargeted)),
      'Compulsory must still relate to the target at the start of its resolution');
    assert.ok(hintValues.includes(Number(hints.returned)),
      'the same Battle Ox object must be returned to its owner MZONE by Special Summon');
    assert.ok(hintValues.includes(Number(hints.bookTargetLost)),
      'Book of Moon must observe that its old target relation was cleared after leaving and returning');
    assert.ok(!hintValues.includes(Number(hints.bookApplied)),
      'Book of Moon must not apply its old target to the re-entered Battle Ox');
    assert.ok(outToHand >= 0 && backToField > outToHand,
      'Core MOVE order must show Battle Ox MZONE -> Hand -> MZONE; moves=' + JSON.stringify(moves));
    assert.ok(targetLostHint > backToField && targetLostHint < bookSolved,
      'the Book target relation check must happen after the return MOVE and before CHAIN_SOLVED');
    assert.ok(finalBattleOx, 'Battle Ox must be back in player 1 MZONE');
    assert.equal(finalBattleOx.uid, battleOxUid,
      'the physical Card UID must remain stable across MZONE -> Hand -> MZONE');
    assert.equal(finalBattleOx.faceUp, true,
      'the re-entered Battle Ox must remain face-up because the old Book target relation is no longer valid');
    assert.ok(audit.snapshots >= 4, 'projection snapshots must reconcile each externally visible transition batch');
    assert.ok(audit.uidMoveChecks > 0, 'the return MOVE to MZONE must preserve the existing UID');
    assert.deepEqual(rejected, [], 'the live Core and Adapter must accept all target/chain responses');
    assert.equal(events.some(event => event.t === 'summon' && event.card.def.name === 'Battle Ox'), true,
      'the adapter must surface the Special Summon success for the re-entered target');
  } finally {
    duel.stop();
  }
});



test('a targeted monster that is banished face-down and returns before an earlier link resolves keeps its UID but loses the old relation', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const pot = id('Pot of Greed');
  const book = id('Book of Moon');
  const compulsory = id('Compulsory Evacuation Device');
  const battleOx = id('Battle Ox');
  const potCode = Number(cardCatalog(bundle).codeFor(pot));
  const bookCode = Number(cardCatalog(bundle).codeFor(book));
  const compulsoryCode = Number(cardCatalog(bundle).codeFor(compulsory));
  const battleOxCode = Number(cardCatalog(bundle).codeFor(battleOx));
  const hints = {
    compulsoryTargeted: 98201n,
    banished: 98202n,
    returned: 98203n,
    bookTargetLost: 98204n,
    bookApplied: 98205n,
  };

  const targetedActivation = (operation: string) => [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_ACTIVATE)',
    '  e:SetCode(EVENT_FREE_CHAIN)',
    '  e:SetCondition(s.condition)',
    '  e:SetTarget(s.target)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return Duel.GetCurrentChain()>0',
    'end',
    'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
    '  if chk==0 then return true end',
    '  Duel.SelectTarget(tp,aux.TRUE,tp,LOCATION_MZONE,LOCATION_MZONE,1,1,nil)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  ' + operation,
    'end',
  ].join('\n');

  bundle.scripts['c' + bookCode + '.lua'] = targetedActivation([
    'local tc=Duel.GetFirstTarget()',
    'if tc and tc:IsRelateToEffect(e) then',
    '  Duel.ChangePosition(tc,POS_FACEDOWN_DEFENSE)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + hints.bookApplied.toString() + ')',
    'else',
    '  Duel.Hint(HINT_MESSAGE,tp,' + hints.bookTargetLost.toString() + ')',
    'end',
  ].join('\n'));

  bundle.scripts['c' + compulsoryCode + '.lua'] = targetedActivation([
    'local tc=Duel.GetFirstTarget()',
    'if not tc or not tc:IsRelateToEffect(e) then return end',
    'Duel.Hint(HINT_MESSAGE,tp,' + hints.compulsoryTargeted.toString() + ')',
    'local owner=tc:GetOwner()',
    'Duel.Remove(tc,POS_FACEDOWN,REASON_EFFECT)',
    'Duel.Hint(HINT_MESSAGE,tp,' + hints.banished.toString() + ')',
    'if Duel.SelectYesNo(tp,0) then',
    '  local summoned=Duel.SpecialSummon(tc,0,owner,owner,false,false,POS_FACEUP)',
    '  if summoned>0 then Duel.Hint(HINT_MESSAGE,tp,' + hints.returned.toString() + ') end',
    'end',
  ].join('\n'));

  let potActivated = false;
  let bookActivated = false;
  let compulsoryActivated = false;
  let battleOxUid: number | undefined;
  let banishCheckpoint = false;
  let snapshotsAtBanish = 0;
  let uidChecksAtBanish = 0;
  let coreRemovedRow: OcgSessionCardRow | undefined;
  let finalRemovedRows: OcgSessionCards = [];
  let finalMonsterRows: OcgSessionCards = [];
  const projectedMoves: { from: number; to: number; uid: number }[] = [];
  const events: UIEvent[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const monster = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
      battleOxUid ??= monster?.uid;
      if (!potActivated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) {
          potActivated = true;
          return action;
        }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') {
      const wanted = !bookActivated ? 'Book of Moon'
        : !compulsoryActivated ? 'Compulsory Evacuation Device'
          : undefined;
      const action = wanted ? prompt.actions.find(item => item.a === 'act' && item.card.def.name === wanted) : undefined;
      if (action) {
        if (wanted === 'Book of Moon') bookActivated = true;
        if (wanted === 'Compulsory Evacuation Device') compulsoryActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Battle Ox');
      assert.ok(target, 'both targeted activations must select the same Battle Ox object');
      return [target];
    }
    if (prompt.t === 'yesno') {
      assert.equal(banishCheckpoint, false, 'the fixture must pause exactly once while Battle Ox is banished');
      assert.ok(battleOxUid !== undefined, 'the target UID must be captured before chain construction');
      const banished = duel.players[0].banished.find(card => card.uid === battleOxUid);
      assert.ok(banished, 'the intermediate projection must place Battle Ox in the owner banished zone');
      assert.equal(banished.faceUp, false, 'the intermediate banished card must remain face-down');
      assert.equal(banished.def.id, '', 'the face-down banished card must not expose its passcode');
      assert.equal(banished.def.name, 'Face-down card', 'the face-down banished card must use the anonymous projection');
      assert.equal(duel.players[0].m.some(card => card?.uid === battleOxUid), false,
        'the target must be absent from MZONE at the intermediate prompt boundary');
      const removedRows = projectionReadSessionCards(duel, 0, OcgLocation.REMOVED);
      coreRemovedRow = removedRows.find(row => row !== null && row !== undefined
        && typeof row.position === 'number' && (row.position & 5) === 0);
      assert.ok(coreRemovedRow, 'the authoritative Core REMOVED snapshot must contain the face-down card');
      assert.equal(coreRemovedRow.owner, 0, 'the authoritative REMOVED snapshot must preserve the card owner');
      snapshotsAtBanish = audit.snapshots;
      uidChecksAtBanish = audit.uidMoveChecks;
      assert.ok(snapshotsAtBanish > 0, 'the adapter must reconcile a projection snapshot before resuming the resolving effect');
      assert.ok(uidChecksAtBanish > 0, 'the first MOVE UID must be checked at the banished intermediate snapshot');
      banishCheckpoint = true;
      return true;
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected facedown-banish prompt ' + prompt.t);
  }, event => events.push(event), 8000, 0, 0);
  const trace = observe(duel);
  const audit = attachProjectionAudit(duel);
  projectionWrapUpdate(duel, async (message, next) => {
    if (message.type === OcgMessageType.MOVE && message.card === battleOxCode && message.from && message.to) {
      const before = projectionLookup(duel, message.from);
      assert.equal(before?.uid, battleOxUid, 'each target MOVE must begin with the same projected physical UID');
      await next(message);
      const after = projectionLookup(duel, message.to);
      assert.ok(after, 'the moved target must remain in the projection at its exact destination');
      assert.equal(after.uid, battleOxUid, 'each target MOVE must project the same UID at its exact destination');
      projectedMoves.push({ from: message.from.location, to: message.to.location, uid: after.uid });
      return;
    }
    await next(message);
  });
  projectionWrapSync(duel, () => {
    finalRemovedRows = projectionReadSessionCards(duel, 0, OcgLocation.REMOVED);
    finalMonsterRows = projectionReadSessionCards(duel, 0, OcgLocation.MZONE);
  });
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });

  try {
    await duel.run(core, bundle, {
      hand: [pot],
      monsters: [battleOx],
      opponentMonsters: [],
      traps: [book, compulsory],
      opponentTraps: [],
      extra: [],
    }, 0, seeded('20261124', '547', '557', '563'));

    const finalBattleOx = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
    const chaining = trace.messages.filter(message => message.type === OcgMessageType.CHAINING);
    const solved = trace.messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const moves = trace.messages.filter(message => message.type === OcgMessageType.MOVE && message.card === battleOxCode);
    const hintValues = trace.messages.filter(message => message.type === OcgMessageType.HINT).map(message => Number(message.hint));
    const chainNames = chaining.map(message => bundle.cards.find(row => Number(row.id) === Number(message.code))?.name ?? String(message.code));
    const banishMove = moves.findIndex(message => message.from?.location === OcgLocation.MZONE
      && message.to?.location === OcgLocation.REMOVED);
    const returnMove = moves.findIndex(message => message.from?.location === OcgLocation.REMOVED
      && message.to?.location === OcgLocation.MZONE);
    const bookSolved = trace.messages.findIndex(message => message.type === OcgMessageType.CHAIN_SOLVED
      && message.chain_size === 2);
    const targetLostHint = trace.messages.findIndex(message => message.type === OcgMessageType.HINT
      && Number(message.hint) === Number(hints.bookTargetLost));

    assert.ok(potActivated && bookActivated && compulsoryActivated,
      'Pot, Book and Compulsory must all activate; prompts=' + JSON.stringify(trace.prompts.map(message => ({
        type: OcgMessageType[message.type] ?? String(message.type), player: message.player,
      }))));
    assert.ok(banishCheckpoint, 'the resolving Quick-Play Trap must pause at the face-down banished intermediate state');
    assert.ok(coreRemovedRow, 'the Core query must expose the intermediate banished state');
    assert.deepEqual(chainNames, ['Pot of Greed', 'Book of Moon', 'Compulsory Evacuation Device'],
      'the earlier target link must remain pending while Compulsory moves the target');
    assert.deepEqual(solved.map(message => message.chain_size), [3, 2, 1],
      'the Core must resume the resolving link, then resolve Book and Pot');
    assert.ok(hintValues.includes(Number(hints.compulsoryTargeted)),
      'Compulsory must still relate to the selected target before banishing it');
    assert.ok(hintValues.includes(Number(hints.banished)),
      'the Lua fixture must continue after the face-down banish and reach its explicit pause');
    assert.ok(hintValues.includes(Number(hints.returned)),
      'the same physical card must be Special Summoned from the banished zone');
    assert.ok(hintValues.includes(Number(hints.bookTargetLost)),
      'Book must observe that its original target relation was cleared by the banish');
    assert.ok(!hintValues.includes(Number(hints.bookApplied)),
      'Book must not apply its old target relation to the returned monster');
    assert.ok(banishMove >= 0 && returnMove > banishMove,
      'Core MOVE order must show Battle Ox MZONE -> REMOVED -> MZONE');
    assert.deepEqual(projectedMoves.map(move => [move.from, move.to, move.uid]), [
      [OcgLocation.MZONE, OcgLocation.REMOVED, battleOxUid],
      [OcgLocation.REMOVED, OcgLocation.MZONE, battleOxUid],
    ], 'the Adapter must preserve the physical UID at both individual MOVE destinations');
    assert.ok(targetLostHint > trace.messages.findIndex(message => message.type === OcgMessageType.MOVE
      && message.card === battleOxCode && message.from?.location === OcgLocation.REMOVED
      && message.to?.location === OcgLocation.MZONE)
      && targetLostHint < bookSolved,
    'Book must observe the lost relation after the return MOVE and before CHAIN_SOLVED for link 2');
    assert.ok(finalBattleOx, 'Battle Ox must return to the owner MZONE');
    assert.equal(finalBattleOx.uid, battleOxUid, 'the same physical UID must survive both zone transitions');
    assert.equal(finalBattleOx.faceUp, true, 'the Special Summoned monster must return face-up');
    assert.equal(finalRemovedRows.length, 0,
      'the last live Core REMOVED snapshot must no longer contain the returned target');
    assert.ok(finalMonsterRows.some((row) => row?.code === battleOxCode),
      'the last live Core MZONE snapshot must contain the returned Battle Ox');
    assert.ok(audit.snapshots > snapshotsAtBanish,
      'a further authoritative projection snapshot must reconcile the return and chain resolution');
    assert.ok(audit.uidMoveChecks >= uidChecksAtBanish + 1,
      'the return MOVE UID must be checked at the post-banish snapshot');
    assert.ok(audit.uidMoveChecks >= 2, 'both zone transitions must be reconciled against Core snapshots');
    assert.ok(audit.snapshots >= 4, 'the test must reconcile each externally visible transition batch');
    assert.deepEqual(rejected, [], 'OCGCore must accept all target, chain and intermediate-prompt responses');
    assert.equal(events.some(event => event.t === 'summon' && event.card.def.name === 'Battle Ox'), true,
      'the adapter must surface the Special Summon success after the return MOVE');
  } finally {
    duel.stop();
  }
});


test('nine simultaneous Trigger links are ordered across all SEGOC groups before a Quick Effect negates the final optional link', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const triggerDefinitions = [
    { player: 0, name: 'Sangan', forced: true, hint: 91611 },
    { player: 0, name: 'Witch of the Black Forest', forced: true, hint: 91612 },
    { player: 0, name: 'Mystic Tomato', forced: false, hint: 91613 },
    { player: 0, name: 'Giant Rat', forced: false, hint: 91614 },
    { player: 1, name: 'Shining Angel', forced: true, hint: 91615 },
    { player: 1, name: 'Dandylion', forced: true, hint: 91616 },
    { player: 1, name: 'Card Trooper', forced: true, hint: 91617 },
    { player: 1, name: 'UFO Turtle', forced: false, hint: 91618 },
    { player: 1, name: 'Mother Grizzly', forced: false, hint: 91619 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+' + (trigger.forced ? 'EFFECT_TYPE_TRIGGER_F' : 'EFFECT_TYPE_TRIGGER_O') + ')',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }

  const battleOxCode = codeFor(id('Battle Ox'));
  const ufoTurtleCode = triggerCodes.get('UFO Turtle')!;
  const quickHint = 91621;
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + ufoTurtleCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + quickHint + ')',
    'end',
  ].join('\n');

  const preferred = new Map<string, string[]>([
    ['0:true', ['Witch of the Black Forest']],
    ['1:true', ['Dandylion', 'Shining Angel']],
    ['0:false', ['Giant Rat', 'Mystic Tomato']],
    ['1:false', ['Mother Grizzly', 'UFO Turtle']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 577n, 587n, 593n], {
      hand: [darkHole],
      monsters: ['Sangan', 'Witch of the Black Forest', 'Mystic Tomato', 'Giant Rat', 'Battle Ox'].map(id),
      opponentMonsters: ['Shining Angel', 'Dandylion', 'Card Trooper', 'UFO Turtle', 'Mother Grizzly'].map(id),
      traps: [], extra: [], codeFor,
    });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const zoneCodes = (cards: OcgSessionCards) => cards.map(card => Number(card?.code)).filter(code => Number.isFinite(code) && code > 0);

  try {
    for (let guard = 0; guard < 180; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: zoneCodes(session.cards(0, OcgLocation.MZONE)),
        p0Grave: zoneCodes(session.cards(0, OcgLocation.GRAVE)),
        p1Mzone: zoneCodes(session.cards(1, OcgLocation.MZONE)),
        p1Grave: zoneCodes(session.cards(1, OcgLocation.GRAVE)),
      });
      if (next.retry) retries++;
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      const allTriggersChained = triggerDefinitions.every(trigger =>
        messages.some(message => message.type === OcgMessageType.CHAINING && message.code === triggerCodes.get(trigger.name)));
      if (darkHoleActivated && quickEffectActivated && allTriggersChained && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 0 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'the player without Dark Hole must be able to pass the Main Phase');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        const triggerChoices = candidateNames.filter(name => triggerCodes.has(name));
        if (triggerChoices.length > 0) {
          const key = prompt.player + ':' + String(prompt.forced);
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
          const queue = preferred.get(key) ?? [];
          const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
          if (wanted) {
            const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
            assert.ok(index >= 0, 'the expected Trigger must be selectable: ' + wanted);
            response = { type: OcgResponseType.SELECT_CHAIN, index };
            queue.splice(queue.indexOf(wanted), 1);
            preferred.set(key, queue);
            chosenTriggers.push(wanted);
            selected = wanted;
          } else {
            assert.ok(!prompt.forced, 'a forced Trigger prompt must contain an expected mandatory effect; candidates='
              + candidateNames.join(',') + '; player=' + prompt.player);
            response = { type: OcgResponseType.SELECT_CHAIN, index: null };
            selected = 'Pass remaining optional Triggers';
          }
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 0, 'Battle Ox Quick Effect must be offered to the controller after the final opponent Trigger group');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            quickEffectActivated = true;
            selected = 'Battle Ox negates the final UFO Turtle Trigger';
          } else {
            assert.ok(!prompt.forced, 'an unrelated chain window must be optional; player=' + prompt.player
              + '; forced=' + prompt.forced + '; candidates=' + candidateNames.join(','));
            response = { type: OcgResponseType.SELECT_CHAIN, index: null };
            selected = 'Pass Quick Effect window';
          }
        }
      } else if (mapped.selection) {
        const count = prompt.type === OcgMessageType.SELECT_PLACE || prompt.type === OcgMessageType.SELECT_DISFIELD
          ? prompt.count : Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the deterministic ancillary selection must satisfy '
          + OcgMessageType[prompt.type] + '; choices=' + mapped.selection.labels.join(','));
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'a supported response must exist for ancillary prompt ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const triggerChain = chaining.filter(message => [...triggerCodes.values()].includes(message.code));
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const names = chaining.map(message => nameForCode(Number(message.code)));
    const triggerNames = triggerChain.map(message => nameForCode(Number(message.code)));
    const resolvedHints = messages.filter(message => message.type === OcgMessageType.HINT).map(message => message.hint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p0Monsters = session.cards(0, OcgLocation.MZONE);
    const hintFor = (name: string) => resolvedHints.includes(BigInt(triggerDefinitions.find(trigger => trigger.name === name)!.hint));
    const stageOrder = triggerPromptOrder
      .map(prompt => prompt.player + ':' + String(prompt.forced))
      .filter((stage, index, rows) => index === 0 || stage !== rows[index - 1]);

    assert.ok(darkHoleActivated && quickEffectActivated && chainEnds.length === 2,
      'Dark Hole, nine simultaneous Triggers and the following Quick Effect must complete; prompts='
        + JSON.stringify(prompts) + '; iterations=' + iterations + '; links=' + names.join(' -> '));
    assert.equal(retries, 0, 'the live Core must accept every response without RETRY');
    assert.deepEqual(names, [
      'Dark Hole', 'Witch of the Black Forest', 'Sangan',
      'Dandylion', 'Shining Angel', 'Card Trooper',
      'Giant Rat', 'Mystic Tomato', 'Mother Grizzly', 'UFO Turtle', 'Battle Ox',
    ], 'the nine Trigger links must follow all four SEGOC groups before Battle Ox chains as a Quick Effect');
    assert.equal(triggerChain.length, 9, 'nine simultaneous Trigger Effects must form nine distinct chain links');
    assert.deepEqual(triggerNames, [
      'Witch of the Black Forest', 'Sangan',
      'Dandylion', 'Shining Angel', 'Card Trooper',
      'Giant Rat', 'Mystic Tomato', 'Mother Grizzly', 'UFO Turtle',
    ], 'the trigger links must follow turn-player mandatory, opponent mandatory, turn-player optional, opponent optional ordering');
    assert.deepEqual(triggerChain.map(message => message.triggering_controller), [0, 0, 1, 1, 1, 0, 0, 1, 1],
      'all nine Trigger links must retain the correct controller through SEGOC ordering');
    assert.deepEqual(stageOrder, ['0:true', '1:true', '0:false', '1:false'],
      'the Core must present all four SEGOC prompt groups before opening the Quick Effect window');
    assert.deepEqual(chosenTriggers, [
      'Witch of the Black Forest', 'Dandylion', 'Shining Angel',
      'Giant Rat', 'Mystic Tomato', 'Mother Grizzly', 'UFO Turtle',
    ], 'the selected Trigger order must be explicit while the final forced link in each mandatory group auto-chains');
    assert.deepEqual([...preferred.values()].flat(), [], 'every intended Trigger ordering choice must be consumed');
    assert.equal(chained.length, chaining.length, 'every activated Trigger and Quick Effect must receive CHAINED');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must remain aligned with every CHAINING link');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
      'Dark Hole resolves separately, then the ten-link Trigger/Quick Effect chain resolves in reverse order');
    assert.deepEqual(negated.map(message => message.chain_size), [9],
      'Battle Ox must negate the final UFO Turtle Trigger activation, not another link');
    assert.ok(resolvedHints.includes(BigInt(quickHint)), 'Battle Ox Quick Effect must resolve after the SEGOC Trigger groups');
    for (const trigger of triggerDefinitions) {
      if (trigger.name === 'UFO Turtle') {
        assert.equal(hintFor(trigger.name), false, 'the negated final Trigger must not run its operation');
      } else {
        assert.equal(hintFor(trigger.name), true, trigger.name + ' must resolve after the Quick Effect response');
      }
    }
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Sangan')), 'Sangan must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Witch of the Black Forest')), 'Witch must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Mystic Tomato')), 'Mystic Tomato must remain in player 0 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('Card Trooper')), 'Card Trooper must remain in player 1 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('UFO Turtle')), 'UFO Turtle must remain in player 1 Graveyard after its activation is negated');
    assert.ok(p0Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must remain in player 0 MZONE and survive Dark Hole');
    for (const [index, snapshot] of transitions.entries()) {
      for (const trigger of triggerDefinitions) {
        const code = triggerCodes.get(trigger.name)!;
        const mzone = trigger.player === 0 ? snapshot.p0Mzone : snapshot.p1Mzone;
        const grave = trigger.player === 0 ? snapshot.p0Grave : snapshot.p1Grave;
        assert.equal((mzone.includes(code) ? 1 : 0) + (grave.includes(code) ? 1 : 0), 1,
          trigger.name + ' must exist in exactly one of its controller MZONE/Graveyard at transition ' + index);
      }
      assert.ok(snapshot.p0Mzone.includes(battleOxCode),
        'Battle Ox must stay in player 0 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});


test('nine simultaneous Trigger links reverse SEGOC across all four groups when player 1 is turn player before a Quick Effect negates the final optional link', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const darkHole = id('Dark Hole');
  const darkHoleCode = codeFor(darkHole);
  const triggerDefinitions = [
    { player: 1, name: 'Sangan', forced: true, hint: 91611 },
    { player: 1, name: 'Witch of the Black Forest', forced: true, hint: 91612 },
    { player: 1, name: 'Mystic Tomato', forced: false, hint: 91613 },
    { player: 1, name: 'Giant Rat', forced: false, hint: 91614 },
    { player: 0, name: 'Shining Angel', forced: true, hint: 91615 },
    { player: 0, name: 'Dandylion', forced: true, hint: 91616 },
    { player: 0, name: 'Card Trooper', forced: true, hint: 91617 },
    { player: 0, name: 'UFO Turtle', forced: false, hint: 91618 },
    { player: 0, name: 'Mother Grizzly', forced: false, hint: 91619 },
  ];
  const triggerCodes = new Map<string, number>();
  for (const trigger of triggerDefinitions) {
    const code = codeFor(id(trigger.name));
    triggerCodes.set(trigger.name, code);
    bundle.scripts['c' + code + '.lua'] = [
      'local s,id=GetID()',
      'function s.initial_effect(c)',
      '  local e=Effect.CreateEffect(c)',
      '  e:SetType(EFFECT_TYPE_SINGLE+' + (trigger.forced ? 'EFFECT_TYPE_TRIGGER_F' : 'EFFECT_TYPE_TRIGGER_O') + ')',
      '  e:SetCode(EVENT_TO_GRAVE)',
      '  e:SetRange(LOCATION_MZONE)',
      '  e:SetProperty(EFFECT_FLAG_DELAY)',
      '  e:SetOperation(s.resolve)',
      '  c:RegisterEffect(e)',
      'end',
      'function s.resolve(e,tp,eg,ep,ev,re,r,rp)',
      '  Duel.Hint(HINT_MESSAGE,tp,' + trigger.hint + ')',
      'end',
    ].join('\n');
  }

  const battleOxCode = codeFor(id('Battle Ox'));
  const ufoTurtleCode = triggerCodes.get('UFO Turtle')!;
  const quickHint = 91621;
  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local ind=Effect.CreateEffect(c)',
    '  ind:SetType(EFFECT_TYPE_SINGLE)',
    '  ind:SetCode(EFFECT_INDESTRUCTABLE_EFFECT)',
    '  ind:SetValue(1)',
    '  c:RegisterEffect(ind)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_QUICK_O)',
    '  e:SetCode(EVENT_CHAINING)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCondition(s.condition)',
    '  e:SetOperation(s.activate)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.condition(e,tp,eg,ep,ev,re,r,rp)',
    '  return re:IsMonsterEffect() and re:GetHandler():IsCode(' + ufoTurtleCode + ') and Duel.IsChainNegatable(ev)',
    'end',
    'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
    '  Duel.NegateActivation(ev)',
    '  Duel.Hint(HINT_MESSAGE,tp,' + quickHint + ')',
    'end',
  ].join('\n');

  const preferred = new Map<string, string[]>([
    ['1:true', ['Witch of the Black Forest']],
    ['0:true', ['Dandylion', 'Shining Angel']],
    ['1:false', ['Giant Rat', 'Mystic Tomato']],
    ['0:false', ['Mother Grizzly', 'UFO Turtle']],
  ]);
  const chosenTriggers: string[] = [];
  const triggerPromptOrder: { player: number; forced: boolean; candidates: string[] }[] = [];
  const messages: OcgMessage[] = [];
  const transitions: {
    messageTypes: string[];
    p0Mzone: number[];
    p0Grave: number[];
    p1Mzone: number[];
    p1Grave: number[];
  }[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let darkHoleActivated = false;
  let quickEffectActivated = false;
  let retries = 0;
  let iterations = 0;
  const playerTurns = [0, 0];
  const core = await createCore({ sync: true });
  const filler = codeFor(blueEyes());
  const session = openDuel(core, bundle,
    [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 577n, 587n, 593n], {
      hand: [], opponentHand: [darkHole],
      monsters: ['Shining Angel', 'Dandylion', 'Card Trooper', 'UFO Turtle', 'Mother Grizzly'].map(id),
      opponentMonsters: ['Sangan', 'Witch of the Black Forest', 'Mystic Tomato', 'Giant Rat', 'Battle Ox'].map(id),
      traps: [], extra: [], codeFor,
    });
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);
  const zoneCodes = (cards: OcgSessionCards) => cards.map(card => Number(card?.code)).filter(code => Number.isFinite(code) && code > 0);

  try {
    for (let guard = 0; guard < 180; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN) playerTurns[message.player]++;
      }
      transitions.push({
        messageTypes: next.messages.map(message => OcgMessageType[message.type] ?? String(message.type)),
        p0Mzone: zoneCodes(session.cards(0, OcgLocation.MZONE)),
        p0Grave: zoneCodes(session.cards(0, OcgLocation.GRAVE)),
        p1Mzone: zoneCodes(session.cards(1, OcgLocation.MZONE)),
        p1Grave: zoneCodes(session.cards(1, OcgLocation.GRAVE)),
      });
      if (next.retry) retries++;
      if (next.ended) break;
      const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      const allTriggersChained = triggerDefinitions.every(trigger =>
        messages.some(message => message.type === OcgMessageType.CHAINING && message.code === triggerCodes.get(trigger.name)));
      if (darkHoleActivated && quickEffectActivated && allTriggersChained && chainEnds >= 2) break;

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = mapped.choices.find(choice =>
          choice.label.startsWith('Activate · ') && choice.label.includes('Dark Hole'));
        if (prompt.player === 1 && playerTurns[1] >= 1 && action && !darkHoleActivated) {
          response = action.response;
          selected = action.label;
          darkHoleActivated = true;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'the player without Dark Hole must be able to pass the Main Phase');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const candidateNames = prompt.selects.map((select) =>
          triggerDefinitions.find(trigger => triggerCodes.get(trigger.name) === select.code)?.name ?? String(select.code));
        const triggerChoices = candidateNames.filter(name => triggerCodes.has(name));
        if (triggerChoices.length > 0) {
          const key = prompt.player + ':' + String(prompt.forced);
          triggerPromptOrder.push({ player: prompt.player, forced: prompt.forced, candidates: candidateNames });
          const queue = preferred.get(key) ?? [];
          const wanted = queue.find(name => prompt.selects.some((select) => triggerCodes.get(name) === select.code));
          if (wanted) {
            const index = prompt.selects.findIndex((select) => select.code === triggerCodes.get(wanted));
            assert.ok(index >= 0, 'the expected Trigger must be selectable: ' + wanted);
            response = { type: OcgResponseType.SELECT_CHAIN, index };
            queue.splice(queue.indexOf(wanted), 1);
            preferred.set(key, queue);
            chosenTriggers.push(wanted);
            selected = wanted;
          } else {
            assert.ok(!prompt.forced, 'a forced Trigger prompt must contain an expected mandatory effect; candidates='
              + candidateNames.join(',') + '; player=' + prompt.player);
            response = { type: OcgResponseType.SELECT_CHAIN, index: null };
            selected = 'Pass remaining optional Triggers';
          }
        } else {
          const quickIndex = prompt.selects.findIndex((select) => select.code === battleOxCode);
          if (quickIndex >= 0 && !quickEffectActivated) {
            assert.equal(prompt.player, 1, 'Battle Ox Quick Effect must be offered to player 1 after the final opponent Trigger group');
            response = { type: OcgResponseType.SELECT_CHAIN, index: quickIndex };
            quickEffectActivated = true;
            selected = 'Battle Ox negates the final UFO Turtle Trigger';
          } else {
            assert.ok(!prompt.forced, 'an unrelated chain window must be optional; player=' + prompt.player
              + '; forced=' + prompt.forced + '; candidates=' + candidateNames.join(','));
            response = { type: OcgResponseType.SELECT_CHAIN, index: null };
            selected = 'Pass Quick Effect window';
          }
        }
      } else if (mapped.selection) {
        const count = prompt.type === OcgMessageType.SELECT_PLACE || prompt.type === OcgMessageType.SELECT_DISFIELD
          ? prompt.count : Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the deterministic ancillary selection must satisfy '
          + OcgMessageType[prompt.type] + '; choices=' + mapped.selection.labels.join(','));
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'a supported response must exist for ancillary prompt ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    const triggerChain = chaining.filter(message => [...triggerCodes.values()].includes(message.code));
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const chainEnds = messages.filter(message => message.type === OcgMessageType.CHAIN_END);
    const names = chaining.map(message => nameForCode(Number(message.code)));
    const triggerNames = triggerChain.map(message => nameForCode(Number(message.code)));
    const resolvedHints = messages.filter(message => message.type === OcgMessageType.HINT).map(message => message.hint);
    const p0Grave = session.cards(0, OcgLocation.GRAVE);
    const p1Grave = session.cards(1, OcgLocation.GRAVE);
    const p1Monsters = session.cards(1, OcgLocation.MZONE);
    const hintFor = (name: string) => resolvedHints.includes(BigInt(triggerDefinitions.find(trigger => trigger.name === name)!.hint));
    const stageOrder = triggerPromptOrder
      .map(prompt => prompt.player + ':' + String(prompt.forced))
      .filter((stage, index, rows) => index === 0 || stage !== rows[index - 1]);

    assert.ok(darkHoleActivated && quickEffectActivated && chainEnds.length === 2 && playerTurns[1] >= 1,
      'player 1 must take a real turn before Dark Hole, then all nine simultaneous Triggers and the Quick Effect must complete; prompts='
        + JSON.stringify(prompts) + '; iterations=' + iterations + '; links=' + names.join(' -> '));
    assert.equal(darkHoleActivated, true, 'player 1 must activate Dark Hole during its own turn');
    assert.ok(playerTurns[1] >= 1, 'player 1 must receive a real NEW_TURN before activating Dark Hole');
    assert.equal(retries, 0, 'the live Core must accept every response without RETRY');
    assert.deepEqual(names, [
      'Dark Hole', 'Witch of the Black Forest', 'Sangan',
      'Dandylion', 'Shining Angel', 'Card Trooper',
      'Giant Rat', 'Mystic Tomato', 'Mother Grizzly', 'UFO Turtle', 'Battle Ox',
    ], 'the nine Trigger links must follow all four SEGOC groups before Battle Ox chains as a Quick Effect');
    assert.equal(triggerChain.length, 9, 'nine simultaneous Trigger Effects must form nine distinct chain links');
    assert.deepEqual(triggerNames, [
      'Witch of the Black Forest', 'Sangan',
      'Dandylion', 'Shining Angel', 'Card Trooper',
      'Giant Rat', 'Mystic Tomato', 'Mother Grizzly', 'UFO Turtle',
    ], 'the trigger links must follow turn-player mandatory, opponent mandatory, turn-player optional, opponent optional ordering');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1],
      'Dark Hole, all nine Triggers and the Quick Effect must retain the correct controller');
    assert.deepEqual(triggerChain.map(message => message.triggering_controller), [1, 1, 0, 0, 0, 1, 1, 0, 0],
      'all nine Trigger links must retain the correct controller through SEGOC ordering');
    assert.deepEqual(stageOrder, ['1:true', '0:true', '1:false', '0:false'],
      'the Core must present all four SEGOC prompt groups before opening the Quick Effect window');
    assert.deepEqual(chosenTriggers, [
      'Witch of the Black Forest', 'Dandylion', 'Shining Angel',
      'Giant Rat', 'Mystic Tomato', 'Mother Grizzly', 'UFO Turtle',
    ], 'the selected Trigger order must be explicit while the final forced link in each mandatory group auto-chains');
    assert.deepEqual([...preferred.values()].flat(), [], 'every intended Trigger ordering choice must be consumed');
    assert.equal(chained.length, chaining.length, 'every activated Trigger and Quick Effect must receive CHAINED');
    assert.deepEqual(chained.map(message => message.chain_size), chaining.map(message => message.chain_size),
      'CHAINED markers must remain aligned with every CHAINING link');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
      'Dark Hole resolves separately, then the ten-link Trigger/Quick Effect chain resolves in reverse order');
    assert.deepEqual(negated.map(message => message.chain_size), [9],
      'Battle Ox must negate the final UFO Turtle Trigger activation, not another link');
    assert.ok(resolvedHints.includes(BigInt(quickHint)), 'Battle Ox Quick Effect must resolve after the SEGOC Trigger groups');
    for (const trigger of triggerDefinitions) {
      if (trigger.name === 'UFO Turtle') {
        assert.equal(hintFor(trigger.name), false, 'the negated final Trigger must not run its operation');
      } else {
        assert.equal(hintFor(trigger.name), true, trigger.name + ' must resolve after the Quick Effect response');
      }
    }
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('Sangan')), 'Sangan must remain in player 1 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('Witch of the Black Forest')), 'Witch must remain in player 1 Graveyard');
    assert.ok(p1Grave.some(card => card?.code === triggerCodes.get('Mystic Tomato')), 'Mystic Tomato must remain in player 1 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('Card Trooper')), 'Card Trooper must remain in player 0 Graveyard');
    assert.ok(p0Grave.some(card => card?.code === triggerCodes.get('UFO Turtle')), 'UFO Turtle must remain in player 0 Graveyard after its activation is negated');
    assert.ok(p1Monsters.some(card => card?.code === battleOxCode), 'Battle Ox must remain in player 1 MZONE and survive Dark Hole');
    for (const [index, snapshot] of transitions.entries()) {
      for (const trigger of triggerDefinitions) {
        const code = triggerCodes.get(trigger.name)!;
        const mzone = trigger.player === 0 ? snapshot.p0Mzone : snapshot.p1Mzone;
        const grave = trigger.player === 0 ? snapshot.p0Grave : snapshot.p1Grave;
        assert.equal((mzone.includes(code) ? 1 : 0) + (grave.includes(code) ? 1 : 0), 1,
          trigger.name + ' must exist in exactly one of its controller MZONE/Graveyard at transition ' + index);
      }
      assert.ok(snapshot.p1Mzone.includes(battleOxCode),
        'Battle Ox must stay in player 1 MZONE at transition ' + index);
    }
  } finally {
    session.close();
  }
});



test('an equipped monster keeps its Equip UID through an opposing Enemy Controller move before an earlier MST link destroys the Equip', { timeout: 20000 }, async () => {
  const { OcgDuel } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const pendant = id('Black Pendant');
  const enemyController = id('Enemy Controller');
  const mst = id('Mystical Space Typhoon');
  const battleOx = id('Battle Ox');
  const blue = blueEyes();
  const pendantCode = codeFor(pendant);
  const enemyControllerCode = codeFor(enemyController);
  const mstCode = codeFor(mst);
  const battleOxCode = codeFor(battleOx);
  const blueCode = codeFor(blue);

  assert.ok(bundle.scripts['c' + enemyControllerCode + '.lua']?.includes('Duel.GetControl'),
    'Enemy Controller must use the pinned production Lua script and its real control-change operation');
  // Keep the Core's real AddEquipProcedure / Equip / Equip UID protocol, but omit Black Pendant's
  // unrelated leave-field damage Trigger so this test isolates the control-transfer/Equip chain.
  bundle.scripts['c' + pendantCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  aux.AddEquipProcedure(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_EQUIP)',
    '  e:SetCode(EFFECT_UPDATE_ATTACK)',
    '  e:SetValue(500)',
    '  c:RegisterEffect(e)',
    'end',
  ].join('\n');

  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(codeFor(blueEyes())), Array(20).fill(codeFor(blueEyes()))], [[], []], 8000,
    [BigInt('20261124'), 641n, 653n, 659n], {
      hand: [mst],
      monsters: [battleOx],
      traps: [],
      extra: [],
      opponentHand: [pendant, enemyController],
      opponentMonsters: [blue],
      opponentTraps: [],
      opponentExtra: [],
      codeFor,
    });
  const events: UIEvent[] = [];
  const adapter = new OcgDuel([deck(), deck()], ['P0', 'P1'], null, event => { events.push(event); }, 8000, 0, 0);
  projectionSetEngineFirst(adapter, 0);
  projectionAttachSession(adapter, session);
  const audit = attachProjectionAudit(adapter);
  const messages: OcgMessage[] = [];
  const wire: string[] = [];
  const equipEvidence: {
    card: unknown;
    target: unknown;
    targetUid: number | undefined;
    targetCardUid: number | undefined;
    targetName: string | undefined;
    equipUid: number | undefined;
    equipName: string | undefined;
    equipTargetUid: number | undefined;
  }[] = [];
  const turns = [0, 0];
  const rejected: string[] = [];
  let pendantActivated = false;
  let enemyControllerSet = false;
  let mstActivated = false;
  let enemyControllerChained = false;
  let equipUid: number | undefined;
  let targetUid: number | undefined;
  let equipRelationSurvivedControlMove = false;
  let equipRelationClearedAfterDestruction = false;
  let controlMoveIndex = -1;
  let equipDestroyMoveIndex = -1;
  let processedIndex = 0;
  let mstChainIndex = -1;
  let chainCompleted = false;
  let iterations = 0;

  projectionWrapUpdate(adapter, async (message, next) => {
    const processed = processedIndex++;
    const name = OcgMessageType[message.type] ?? String(message.type);
    wire.push(name);
    if (message.type === OcgMessageType.EQUIP) {
      await next(message);
      const equipCard = projectionLookup(adapter, message.card);
      const targetCard = projectionLookup(adapter, message.target);
      equipEvidence.push({
        card: message.card, target: message.target,
        targetUid, targetCardUid: targetCard?.uid, targetName: targetCard?.def.name,
        equipUid: equipCard?.uid, equipName: equipCard?.def.name, equipTargetUid: equipCard?.equipTo,
      });
      if (targetUid !== undefined && targetCard?.uid === targetUid && message.card.location === OcgLocation.SZONE) {
        assert.ok(equipCard, 'the Core EQUIP location must resolve to the projected Black Pendant');
        equipUid = equipCard.uid;
        assert.equal(equipCard.def.name, 'Black Pendant', 'the linked Equip card must be Black Pendant');
        assert.equal(equipCard.equipTo, targetUid,
          'the Core EQUIP message must create the relation from Black Pendant to the pre-identified opposing Battle Ox');
      }
      return;
    }

    await next(message);

    if (message.type === OcgMessageType.MOVE && message.card === battleOxCode
      && message.from?.location === OcgLocation.MZONE && message.to?.location === OcgLocation.MZONE
      && message.from?.controller === 0 && message.to?.controller === 1) {
      controlMoveIndex = processed;
      const movedTarget = projectionLookup(adapter, message.to);
      const equippedSpell = equipUid === undefined ? undefined : adapter.byUid(equipUid);
      assert.ok(targetUid !== undefined, 'the physical Battle Ox UID must be captured from its initial authoritative projection');
      assert.ok(movedTarget, 'the control-moved Battle Ox must exist at the MOVE destination');
      assert.equal(movedTarget.uid, targetUid, 'the control move must preserve the initially captured physical UID');
      assert.equal(movedTarget.ctrl, 1, 'Enemy Controller must transfer the monster to P1');
      assert.equal(movedTarget.zone, 'mzone');
      const spellZones = [0, 1].map(side => adapter.players[side].s.map(card => card && ({
        name: card.def.name, uid: card.uid, ctrl: card.ctrl, zone: card.zone, slot: card.slot, equipTo: card.equipTo,
      })));
      assert.ok(equippedSpell, 'Black Pendant must remain projected while the target changes controller; targetUid='
        + targetUid + '; equipUid=' + equipUid + '; equipEvidence=' + JSON.stringify(equipEvidence)
        + '; p0/p1 spell zones=' + JSON.stringify(spellZones) + '; wire=' + wire.join(','));
      assert.equal(equippedSpell.zone, 'szone');
      assert.equal(equippedSpell.equipTo, targetUid,
        'a same-zone control transfer must preserve the live Equip UID relation');
      assert.ok(adapter.equipsOf(movedTarget).some(card => card.uid === equipUid),
        'the adapter must still resolve the equipped card from the target after control moves');
      equipRelationSurvivedControlMove = true;
    }

    if (message.type === OcgMessageType.MOVE && message.card === pendantCode
      && message.from?.location === OcgLocation.SZONE && message.to?.location === OcgLocation.GRAVE) {
      equipDestroyMoveIndex = processed;
      const movedEquip = equipUid === undefined ? undefined : adapter.byUid(equipUid);
      const movedTarget = targetUid === undefined ? undefined : adapter.byUid(targetUid);
      assert.ok(movedEquip, 'the destroyed Equip card must preserve its UID in the Graveyard');
      assert.equal(movedEquip.zone, 'gy');
      assert.equal(movedEquip.equipTo, undefined,
        'leaving SZONE for the Graveyard must clear the Equip relation');
      assert.ok(movedTarget, 'the target monster must remain present after Equip destruction');
      assert.equal(movedTarget.ctrl, 1, 'destroying the independent Equip must not undo Enemy Controller');
      assert.equal(adapter.equipsOf(movedTarget).some(card => card.uid === equipUid), false,
        'the destroyed Equip must no longer appear as attached to Battle Ox');
      equipRelationClearedAfterDestruction = true;
    }
  });

  try {
    for (let guard = 0; guard < 180; guard++) {
      iterations = guard + 1;
      const next = session.advance();
      messages.push(...next.messages);
      if (next.retry) rejected.push('RETRY at iteration ' + iterations);
      for (const message of next.messages) {
        if (message.type === OcgMessageType.NEW_TURN && (message.player === 0 || message.player === 1)) {
          turns[message.player]++;
        }
        await projectionUpdate(adapter, message);
      }
      projectionSync(adapter);
      if (targetUid === undefined) {
        targetUid = adapter.players[0].m.find((card) => card?.def.name === 'Battle Ox')?.uid;
      }
      if (next.ended) break;

      const solvedAfterMst = mstChainIndex < 0 ? [] : messages.slice(mstChainIndex)
        .filter(message => message.type === OcgMessageType.CHAIN_SOLVED)
        .map(message => message.chain_size);
      if (mstActivated && enemyControllerChained && solvedAfterMst.length >= 2
        && messages.slice(mstChainIndex).some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainCompleted = true;
        break;
      }

      const prompt = next.prompt;
      if (!prompt) continue;
      const mapped = decision(prompt, code => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code),
        session.describe);
      let response: OcgResponse | undefined;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const idleChoice = (action: SelectIdleCMDAction, cards: SelectIdleCardRows, code: number) =>
          mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === action && choice.response.index !== null
            && cards[choice.response.index]?.code === code);
        if (prompt.player === 0 && turns[0] < 2) {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'P0 must pass its opening turn before P1 equips the opposing Battle Ox');
          response = endTurn.response;
          selected = endTurn.label;
        } else if (prompt.player === 1 && !pendantActivated) {
          const action = idleChoice(SelectIdleCMDAction.SELECT_ACTIVATE, prompt.activates, pendantCode);
          assert.ok(action, 'P1 must be able to activate Black Pendant targeting the face-up P0 Battle Ox');
          response = action.response;
          selected = action.label;
          pendantActivated = true;
        } else if (prompt.player === 1 && pendantActivated && !enemyControllerSet) {
          const action = idleChoice(SelectIdleCMDAction.SELECT_SPELL_SET, prompt.spell_sets, enemyControllerCode);
          assert.ok(action, 'P1 must be able to Set Enemy Controller after Black Pendant resolves');
          response = action.response;
          selected = action.label;
          enemyControllerSet = true;
        } else if (prompt.player === 0 && turns[0] >= 2 && !mstActivated) {
          const action = idleChoice(SelectIdleCMDAction.SELECT_ACTIVATE, prompt.activates, mstCode);
          assert.ok(action, 'P0 must be able to activate MST against the face-up Equip controlled by P1');
          response = action.response;
          selected = action.label;
          mstActivated = true;
          mstChainIndex = messages.length;
        } else {
          const endTurn = mapped.choices.find(choice => choice.label === 'End turn');
          assert.ok(endTurn, 'the deterministic turn driver must be able to end the remaining Main Phase');
          response = endTurn.response;
          selected = endTurn.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const chainIndex = prompt.player === 1 && enemyControllerSet && mstActivated && !enemyControllerChained
          ? prompt.selects.findIndex((select) => select.code === enemyControllerCode) : -1;
        if (chainIndex >= 0) {
          assert.ok(enemyControllerSet && mstActivated,
            'Enemy Controller may chain only after it is Set and only in response to the later MST activation');
          response = { type: OcgResponseType.SELECT_CHAIN, index: chainIndex };
          selected = 'Enemy Controller';
          enemyControllerChained = true;
        } else {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          assert.ok(pass && !prompt.forced,
            'only an optional chain window unrelated to Enemy Controller may be passed');
          response = pass.response;
          selected = pass.label;
        }
      } else if (prompt.type === OcgMessageType.SELECT_OPTION) {
        assert.equal(prompt.player, 1, 'P1 must choose Enemy Controller mode 2 (take control)');
        assert.equal(prompt.options.length, 2, 'the pinned Enemy Controller script must expose its two printed modes');
        const controlChoice = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_OPTION
          && choice.response.index === 1);
        assert.ok(controlChoice, 'Enemy Controller must expose the second option for taking control');
        response = controlChoice.response;
        selected = controlChoice.label;
      } else if (prompt.type === OcgMessageType.SELECT_TRIBUTE) {
        const index = prompt.selects.findIndex((select) => select.code === blueCode && select.controller === 1);
        assert.ok(index >= 0, 'Enemy Controller must offer P1 Blue-Eyes as its Tribute cost');
        assert.ok(mapped.selection?.valid([index]), 'the selected Blue-Eyes must satisfy the real Core release cost');
        response = mapped.selection!.response([index]);
        selected = 'Tribute P1 Blue-Eyes';
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const pendantIndex = prompt.selects.findIndex((select) => select.code === pendantCode && select.controller === 1);
        const targetIndex = prompt.selects.findIndex((select) => select.code === battleOxCode && select.controller === 0);
        const index = pendantIndex >= 0 ? pendantIndex : targetIndex;
        assert.ok(index >= 0, 'Equip activation, MST and Enemy Controller must target only the expected cards');
        assert.ok(mapped.selection?.valid([index]), 'the target selection must satisfy the pinned Core prompt');
        response = mapped.selection!.response([index]);
        selected = prompt.selects[index].code === pendantCode ? 'Black Pendant' : 'Battle Ox';
      } else if (mapped.selection) {
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices),
          'the deterministic fallback selection must satisfy ' + OcgMessageType[prompt.type]);
        response = mapped.selection.response(indices);
        selected = indices.join(',');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'every live OCGCore prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      session.respond(response);
    }

    const chainStart = messages.findIndex((message, index) => index >= mstChainIndex
      && message.type === OcgMessageType.CHAINING && message.code === mstCode);
    const resolved = chainStart < 0 ? [] : messages.slice(chainStart)
      .filter(message => message.type === OcgMessageType.CHAIN_SOLVED).map(message => message.chain_size);
    const finalTarget = adapter.players[1].m.find((card) => card?.uid === targetUid);
    const finalEquipOnField = adapter.players[1].s.find((card) => card?.uid === equipUid);
    const finalEquipInGrave = adapter.players[1].gy.find((card) => card?.uid === equipUid);

    assert.ok(turns[0] >= 2 && turns[1] >= 1, 'P0 must pass first, P1 must equip/set, then P0 must receive a second turn');
    assert.ok(pendantActivated && enemyControllerSet && mstActivated && enemyControllerChained && chainCompleted,
      'Black Pendant, Enemy Controller and the earlier MST link must all complete; iterations='
        + iterations + '; wire=' + wire.join(','));
    assert.ok(equipUid !== undefined && targetUid !== undefined, 'the real Core EQUIP message must provide both physical UIDs');
    assert.ok(wire.includes('EQUIP') && wire.includes('BECOME_TARGET') && wire.includes('MOVE'),
      'Core must emit Equip, targeting and location transitions; saw ' + wire.join(','));
    assert.ok(controlMoveIndex >= 0 && equipDestroyMoveIndex > controlMoveIndex,
      'Enemy Controller must move Battle Ox first, then the earlier MST link must send Black Pendant to the Graveyard');
    assert.ok(equipRelationSurvivedControlMove,
      'the Adapter must retain Black Pendant.equipTo across the MZONE-to-MZONE control transfer');
    assert.ok(equipRelationClearedAfterDestruction,
      'the Adapter must clear the Equip UID only when Black Pendant leaves SZONE');
    assert.ok(chainStart >= 0);
    assert.deepEqual(resolved.slice(0, 2), [2, 1],
      'Enemy Controller must resolve as link 2 before MST resolves as the earlier link 1');
    assert.ok(finalTarget, 'Battle Ox must remain on P1 field after Enemy Controller resolves');
    assert.equal(finalTarget.uid, targetUid, 'the physical Battle Ox UID must survive the control move');
    assert.equal(finalTarget.ctrl, 1);
    assert.equal(finalTarget.owner, 0, 'control must change without changing the monster owner');
    assert.equal(finalEquipOnField, undefined, 'Black Pendant must no longer be on the field after MST resolves');
    assert.ok(finalEquipInGrave, 'the Equip card itself must end in P1 Graveyard');
    assert.equal(finalEquipInGrave.equipTo, undefined);
    assert.equal(adapter.equipsOf(finalTarget).some(card => card.uid === equipUid), false,
      'the destroyed Equip must not remain attached in the projected board');
    assert.ok(audit.snapshots >= 5, 'initial Equip, turns, control and final destruction must be reconciled');
    assert.ok(audit.uidMoveChecks >= 2, 'both the MZONE control move and Equip-to-Graveyard move must preserve their UIDs');
    assert.ok(audit.equipRelationsSeen > 0, 'the Query snapshots must observe the live Equip relation before the control chain');
    assert.deepEqual(rejected, [], 'all real Equip, MST and Enemy Controller responses must be accepted');
  } finally {
    session.close();
  }
});


test('Wall of Revealing Light announces its LP cost through the original Lua script and live OCGCore', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const wallCode = 17078030;
  assert.ok(bundle.cards.some(row => Number(row.id) === wallCode),
    'the pinned OCGCore CDB must contain Wall of Revealing Light (17078030)');
  const wallLua = bundle.scripts['c' + wallCode + '.lua'] ?? '';
  assert.match(wallLua, /Duel\.AnnounceNumber\(tp,table\.unpack\(t\)\)/,
    'the exact pinned original Wall of Revealing Light script must announce its LP cost');
  assert.match(wallLua, /Duel\.PayLPCost\(tp,announce\)/,
    'the original script must pay the exact numeric amount returned by Duel.AnnounceNumber');

  const { codeFor } = cardCatalog(bundle);
  const blueEyesId = blueEyes();
  const blueEyesCode = codeFor(blueEyesId);
  const debugCodeFor = (value: string) => value === String(wallCode) ? wallCode : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyesCode), Array(20).fill(blueEyesCode)], [[], []], 8000,
    [BigInt('20261126'), 89n, 97n, 101n], {
      hand: [], monsters: [], traps: [String(wallCode)],
      opponentMonsters: [], extra: [], codeFor: debugCodeFor,
    });

  const messages: OcgMessage[] = [];
  const rejected: string[] = [];
  let activated = false;
  let numberPromptCount = 0;
  let numberResponse: OcgResponse | undefined;
  let numberMessageOffset = -1;
  let chainEnded = false;
  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 120; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.retry) rejected.push('RETRY');
      if (numberResponse && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'the duel must remain active until Wall of Revealing Light resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'the live Core must return its next player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !activated) {
          const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === wallCode);
          assert.ok(activate, 'player 0 must receive a real activation action for the seeded Wall of Revealing Light');
          activated = true;
          response = activate.response;
        } else {
          const endPhase = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(endPhase, 'the other player must be able to pass their turn to player 0');
          response = endPhase.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        assert.equal(prompt.forced, false, 'the test may pass only optional chain windows');
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (prompt.type === OcgMessageType.ANNOUNCE_NUMBER) {
        numberPromptCount++;
        numberMessageOffset = messages.length;
        assert.equal(prompt.player, 0, 'the activating player must choose the Wall of Revealing Light LP cost');
        assert.deepEqual(prompt.options, [1000n, 2000n, 3000n, 4000n, 5000n, 6000n, 7000n, 8000n],
          'the real Core must expose the legal 1000-LP increments from the current 8000 LP total');
        const twoThousand = mapped.choices.find(choice => choice.label === '2000');
        assert.ok(twoThousand, 'the Adapter choices must include the declared LP amount 2000');
        assert.deepEqual(twoThousand.response, { type: OcgResponseType.ANNOUNCE_NUMBER, value: 1 },
          'the Adapter must send option index 1, not the declared numeric value 2000');
        numberResponse = twoThousand.response;
        response = twoThousand.response;
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'the prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }
      session.respond(response);
    }

    assert.ok(chainEnded, 'the original Wall of Revealing Light activation must resolve through CHAIN_END');
    assert.ok(activated, 'the test must activate the original Wall of Revealing Light card');
    assert.equal(numberPromptCount, 1, 'the original Lua cost function must produce exactly one live ANNOUNCE_NUMBER prompt');
    assert.deepEqual(rejected, [], 'the live Core must accept the index response without RETRY');

    const resolvedMessages = messages.slice(numberMessageOffset);
    const numberHints = resolvedMessages.filter(message => message.type === OcgMessageType.HINT
      && message.hint_type === OcgHintType.NUMBER);
    assert.deepEqual(numberHints.map(message => ({ player: message.player, value: message.hint })), [
      { player: 0, value: 2000n },
    ], 'Core must echo HINT_NUMBER with the chosen LP amount rather than the response index');

    const field = session.field();
    assert.equal(field.players[0].lp, 6000,
      'the original Lua script must pay exactly the announced 2000 LP');
    assert.equal(field.players[1].lp, 8000,
      'the opponent LP must remain unchanged by this activation cost');
  } finally {
    session.close();
  }
});

test('The Puppet Magic of Dark Ruler selects an exact Level sum through original Lua and live OCGCore', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const puppetCode = 40703393;
  const summonedSkullCode = 70781052;
  const battleOxCode = 5053103;
  const skelengelCode = 60694662;
  const giantSoldierCode = 13039848;
  const requiredCodes = [puppetCode, summonedSkullCode, battleOxCode, skelengelCode, giantSoldierCode];
  for (const code of requiredCodes) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned OCGCore CDB must contain required original card passcode ' + code);
  }
  const puppetLua = bundle.scripts['c' + puppetCode + '.lua'] ?? '';
  assert.match(puppetLua, /rg:SelectWithSumEqual\(tp,Card\.GetLevel,lv,ft,99\)/,
    'the exact pinned original script must select a group whose Levels equal the target Fiend Level');
  assert.match(puppetLua, /Duel\.Remove\(rm,POS_FACEUP,REASON_EFFECT\)/,
    'the original script must banish the selected exact-sum group face-up');
  assert.match(puppetLua, /Duel\.SpecialSummon\(tc,0,tp,tp,false,false,POS_FACEUP\)/,
    'the original script must Special Summon its targeted Level 6 Fiend after the selection');

  const blueEyesId = blueEyes();
  const { codeFor } = cardCatalog(bundle);
  const blueEyesCode = codeFor(blueEyesId);
  const debugCodes = new Set(requiredCodes);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyesCode), Array(20).fill(blueEyesCode)], [[], []], 8000,
    [BigInt('20261126'), 113n, 127n, 131n], {
      hand: [String(puppetCode)],
      grave: [String(summonedSkullCode)],
      monsters: [String(battleOxCode), String(skelengelCode), String(giantSoldierCode), String(giantSoldierCode)],
      traps: [], opponentMonsters: [], extra: [], codeFor: debugCodeFor,
    });

  const messages: OcgMessage[] = [];
  const rejected: string[] = [];
  let activated = false;
  let targetPromptCount = 0;
  let sumPromptCount = 0;
  let sumResponse: OcgResponse | undefined;
  let chainEnded = false;

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 140; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.retry) rejected.push('RETRY');
      if (sumResponse && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'the duel must remain active until The Puppet Magic of Dark Ruler resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'the live Core must return its next player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !activated) {
          const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === puppetCode);
          assert.ok(activate, 'player 0 must receive a real activation action for the original Puppet Magic Spell');
          activated = true;
          response = activate.response;
        } else {
          const endPhase = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(endPhase, 'the other player must be able to pass their turn to player 0');
          response = endPhase.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        targetPromptCount++;
        assert.equal(prompt.player, 0, 'the Spell controller must select its targeted Graveyard Fiend');
        assert.ok(targetPromptCount <= 1, 'the original script should request the Graveyard target once');
        const targetIndex = prompt.selects.findIndex(card => card.code === summonedSkullCode);
        assert.ok(targetIndex >= 0, 'the Core target prompt must include the seeded Summoned Skull in the Graveyard');
        assert.ok(mapped.selection, 'the Adapter must map the target prompt to a card selection');
        assert.ok(mapped.selection.valid([targetIndex]), 'the Summoned Skull target must satisfy the Core target bounds');
        response = mapped.selection.response([targetIndex]);
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        assert.equal(prompt.forced, false, 'the test may pass only optional chain windows');
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(prompt.player, 0, 'the Spell controller must choose the banish group');
        assert.equal(prompt.amount, 6, 'the Core must request an exact combined Level of six');
        assert.equal(prompt.min, 1, 'the original script must require at least one banished monster');
        assert.equal(prompt.selects_must.length, 0, 'the original script does not force a monster before the sum selection');
        assert.equal(prompt.selects.length, 4, 'the Core must expose all four eligible face-up monsters');

        const oxIndex = prompt.selects.findIndex(card => card.code === battleOxCode);
        const skelengelIndex = prompt.selects.findIndex(card => card.code === skelengelCode);
        const giantIndices = prompt.selects.map((card, index) => card.code === giantSoldierCode ? index : -1)
          .filter(index => index >= 0);
        assert.ok(oxIndex >= 0 && skelengelIndex >= 0,
          'the real Core prompt must include the Level 4 Battle Ox and Level 2 Skelengel');
        assert.equal(giantIndices.length, 2, 'the prompt must include both distinct Level 3 Giant Soldiers');
        assert.equal(prompt.selects[oxIndex].amount, 4, 'Battle Ox must carry its actual Level 4 sum amount');
        assert.equal(prompt.selects[skelengelIndex].amount, 2, 'Skelengel must carry its actual Level 2 sum amount');
        assert.ok(giantIndices.every(index => prompt.selects[index].amount === 3),
          'both Giant Soldiers must carry their actual Level 3 sum amount');

        assert.ok(mapped.selection, 'the Adapter must map SELECT_SUM to a multi-card sum selection');
        const oxAndSkelengel = [oxIndex, skelengelIndex].sort((a, b) => a - b);
        const twoGiants = [...giantIndices].sort((a, b) => a - b);
        const oxAndGiant = [oxIndex, giantIndices[0]].sort((a, b) => a - b);
        assert.equal(mapped.selection.valid(oxAndSkelengel), true,
          'Levels 4 + 2 must satisfy the exact sum of six');
        assert.equal(mapped.selection.valid(twoGiants), true,
          'the alternate combination of Levels 3 + 3 must also satisfy the exact sum');
        assert.equal(mapped.selection.valid(oxAndGiant), false,
          'Levels 4 + 3 must be rejected because they exceed the requested sum');
        sumResponse = mapped.selection.response(oxAndSkelengel);
        assert.deepEqual(sumResponse, { type: OcgResponseType.SELECT_SUM, indicies: oxAndSkelengel },
          'the Adapter must serialize the selected exact-sum card indexes in Core prompt order');
        response = sumResponse;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'the Special Summoned Summoned Skull must have a legal face-up Attack Position');
        response = attack.response;
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the test response must satisfy the live Core selection bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'the prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }
      session.respond(response);
    }

    assert.ok(chainEnded, 'the original Puppet Magic chain must resolve and reach CHAIN_END');
    assert.ok(activated, 'the test must activate the original Puppet Magic Spell');
    assert.ok(targetPromptCount <= 1, 'the original script must not request its target repeatedly');
    assert.equal(sumPromptCount, 1, 'the original Group.SelectWithSumEqual call must produce one live SELECT_SUM prompt');
    assert.deepEqual(rejected, [], 'the live Core must accept the exact-sum response without RETRY');

    const field = session.cards(0, OcgLocation.MZONE).flatMap(card => card ? [card.code] : []);
    const grave = session.cards(0, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
    const removed = session.cards(0, OcgLocation.REMOVED).flatMap(card => card ? [card.code] : []);
    assert.ok(field.includes(summonedSkullCode),
      'the original effect must Special Summon the selected Summoned Skull from the Graveyard');
    assert.equal(field.filter(code => code === giantSoldierCode).length, 2,
      'both unselected Giant Soldiers must remain on the field');
    assert.ok(!field.includes(battleOxCode) && !field.includes(skelengelCode),
      'the selected Battle Ox and Skelengel must leave the field');
    assert.ok(removed.includes(battleOxCode) && removed.includes(skelengelCode),
      'the original effect must banish exactly the selected Level 4 + Level 2 group face-up');
    assert.ok(!removed.includes(giantSoldierCode),
      'the alternate valid Level 3 + Level 3 pair must remain unselected');
    assert.ok(grave.includes(puppetCode), 'the resolving Normal Spell must reach the Graveyard');
    assert.ok(!grave.includes(summonedSkullCode), 'the targeted Summoned Skull must leave the Graveyard after Special Summon');
  } finally {
    session.close();
  }
});


test('Ritual Raven exercises packed dual-value Ritual Level through Contract with the Abyss and live SELECT_SUM', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const ravenCode = 34334692;
  const contractCode = 69035382;
  const zorcCode = 97642679;
  const battleOxCode = 5053103;
  const requiredCodes = [ravenCode, contractCode, zorcCode, battleOxCode];
  for (const code of requiredCodes) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned OCGCore CDB must contain required original card passcode ' + code);
  }

  const ravenLua = bundle.scripts['c' + ravenCode + '.lua'] ?? '';
  const contractLua = bundle.scripts['c' + contractCode + '.lua'] ?? '';
  const ritualProcedureLua = bundle.scripts['proc_ritual.lua'] ?? '';
  assert.match(ravenLua, /Ritual\.AddWholeLevelTribute/,
    'Ritual Raven must use its original whole-Level Ritual material effect');
  assert.match(contractLua, /Ritual\.AddProcEqual/,
    'Contract with the Abyss must use its original equal-sum Ritual procedure');
  assert.match(ritualProcedureLua, /return \(lv<<16\)\|clv/,
    'the pinned shared Ritual helper must encode both the printed Level and whole-tribute Level');
  assert.match(ritualProcedureLua, /SelectWithSumEqual\(tp,requirementfunc or Card\.GetRitualLevel/,
    'the pinned Ritual helper must pass Card.GetRitualLevel to the real Core SELECT_SUM processor');

  const { codeFor } = cardCatalog(bundle);
  const blueEyesCode = codeFor(blueEyes());
  const debugCodes = new Set(requiredCodes);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyesCode), Array(20).fill(blueEyesCode)], [[], []], 8000,
    [BigInt('20261208'), 131n, 137n, 139n], {
      hand: [String(contractCode), String(zorcCode)],
      monsters: [String(ravenCode), String(battleOxCode)],
      traps: [], opponentMonsters: [], extra: [], codeFor: debugCodeFor,
    });

  const messages: OcgMessage[] = [];
  const rejected: string[] = [];
  let activated = false;
  let targetPromptCount = 0;
  let sumPromptCount = 0;
  let sumResponse: OcgResponse | undefined;
  let chainEnded = false;

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 160; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.retry) rejected.push('RETRY');
      if (sumResponse && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'the duel must remain active until the original Ritual Spell resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'the live Core must return its next player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !activated) {
          const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === contractCode);
          assert.ok(activate, 'player 0 must receive a real activation action for Contract with the Abyss');
          activated = true;
          response = activate.response;
        } else {
          const endPhase = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(endPhase, 'the non-activating player must be able to pass their turn');
          response = endPhase.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        targetPromptCount++;
        assert.equal(prompt.player, 0, 'the Ritual Spell controller must select the Ritual Monster from hand');
        assert.ok(targetPromptCount <= 1, 'Contract with the Abyss should request its Ritual Monster target once');
        const targetIndex = prompt.selects.findIndex(card => card.code === zorcCode);
        assert.ok(targetIndex >= 0, 'the real Core target prompt must include Dark Master - Zorc');
        assert.ok(mapped.selection, 'the Adapter must map the Ritual Monster target prompt');
        assert.ok(mapped.selection.valid([targetIndex]), 'Dark Master - Zorc must satisfy the Core target bounds');
        response = mapped.selection.response([targetIndex]);
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(prompt.player, 0, 'the Ritual Spell controller must choose the Ritual materials');
        assert.equal(prompt.amount, 8, 'Dark Master - Zorc requires a Ritual Level sum of eight');
        assert.equal(prompt.min, 1, 'the original Ritual procedure must require at least one material');
        assert.equal(prompt.selects_must.length, 0, 'Ritual Raven is not a forced material in this fixture');
        const ravenIndex = prompt.selects.findIndex(card => card.code === ravenCode);
        const oxIndex = prompt.selects.findIndex(card => card.code === battleOxCode);
        assert.ok(ravenIndex >= 0 && oxIndex >= 0,
          'the live Core SELECT_SUM prompt must include Ritual Raven and Battle Ox');
        assert.equal(prompt.selects[ravenIndex]!.amount, (1 << 16) | 8,
          'Ritual Raven must carry the exact packed value: Level 1 or whole-tribute Level 8');
        assert.equal(prompt.selects[oxIndex]!.amount, 4,
          'Battle Ox must carry its ordinary Level 4 amount');
        assert.ok(mapped.selection, 'the Adapter must map SELECT_SUM to a multi-card sum selection');
        assert.equal(mapped.selection.valid([ravenIndex]), true,
          'the Adapter must recognize Ritual Raven’s alternate Level 8 value as an exact sum');
        assert.equal(mapped.selection.valid([oxIndex]), false,
          'Battle Ox Level 4 alone must not satisfy the Ritual Level 8 requirement');
        assert.equal(mapped.selection.valid([ravenIndex, oxIndex]), false,
          'Ritual Raven plus Battle Ox must not pass by mixing its Level 1 alternative with Level 4');
        sumResponse = mapped.selection.response([ravenIndex]);
        assert.deepEqual(sumResponse, { type: OcgResponseType.SELECT_SUM, indicies: [ravenIndex] },
          'the Adapter must serialize the selected dual-value material index in Core prompt order');
        response = sumResponse;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'Dark Master - Zorc must have a legal face-up Attack Position');
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        assert.equal(prompt.forced, false, 'the fixture may pass only optional chain windows');
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the test response must satisfy the live Core selection bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'the prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }
      session.respond(response);
    }

    assert.ok(chainEnded, 'the original Contract with the Abyss chain must resolve and reach CHAIN_END');
    assert.ok(activated, 'the test must activate the original Contract with the Abyss Spell');
    assert.equal(targetPromptCount, 1, 'the original Ritual procedure must select exactly one Ritual Monster');
    assert.equal(sumPromptCount, 1, 'the original Ritual procedure must produce one live dual-value SELECT_SUM prompt');
    assert.ok(sumResponse, 'the adapter must submit the exact-sum Ritual Raven response');
    assert.deepEqual(rejected, [], 'the pinned Core must accept the dual-value SELECT_SUM response without RETRY');

    const field = session.cards(0, OcgLocation.MZONE).flatMap(card => card ? [card.code] : []);
    const grave = session.cards(0, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
    assert.ok(field.includes(zorcCode),
      'the original Contract with the Abyss effect must Ritual Summon Dark Master - Zorc');
    assert.ok(field.includes(battleOxCode),
      'the unselected Battle Ox must remain on the field');
    assert.ok(!field.includes(ravenCode) && grave.includes(ravenCode),
      'Ritual Raven must be sent to the Graveyard as the selected Ritual material');
  } finally {
    session.close();
  }
});


test('Black Luster Ritual exercises the pinned Core select_max branch through live SELECT_SUM', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const ritualSpellCode = 55761792;
  const ritualMonsterCode = 5405694;
  const battleOxCode = 5053103;
  const giantSoldierCode = 13039848;
  const requiredCodes = [ritualSpellCode, ritualMonsterCode, battleOxCode, giantSoldierCode];
  for (const code of requiredCodes) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned OCGCore CDB must contain required original card passcode ' + code);
  }

  const ritualSpellLua = bundle.scripts['c' + ritualSpellCode + '.lua'] ?? '';
  const ritualProcedureLua = bundle.scripts['proc_ritual.lua'] ?? '';
  assert.match(ritualSpellLua, /Ritual\.AddProcGreaterCode\(c,8,nil,5405694\)/,
    'Black Luster Ritual must use its original greater-than-or-equal Ritual procedure for Black Luster Soldier');
  assert.match(ritualProcedureLua, /SelectWithSumGreater\(tp,requirementfunc or Card\.GetRitualLevel,lv,tc\)/,
    'the pinned Ritual helper must route this procedure through the Core SelectWithSumGreater operation');

  const { codeFor } = cardCatalog(bundle);
  const blueEyesCode = codeFor(blueEyes());
  const debugCodes = new Set(requiredCodes);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyesCode), Array(20).fill(blueEyesCode)], [[], []], 8000,
    [BigInt('20261208'), 149n, 151n, 157n], {
      hand: [String(ritualSpellCode), String(ritualMonsterCode)],
      monsters: [String(battleOxCode), String(battleOxCode), String(giantSoldierCode)],
      traps: [], opponentMonsters: [], extra: [], codeFor: debugCodeFor,
    });

  const rejected: string[] = [];
  let activated = false;
  let targetPromptCount = 0;
  let sumPromptCount = 0;
  let sumResponse: OcgResponse | undefined;
  let chainEnded = false;

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 160; guard++) {
      const next = session.advance();
      if (next.retry) rejected.push('RETRY');
      if (sumResponse && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'the duel must remain active until Black Luster Ritual resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'the live Core must return its next player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !activated) {
          const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index]?.code === ritualSpellCode);
          assert.ok(activate, 'player 0 must receive a real activation action for Black Luster Ritual');
          activated = true;
          response = activate.response;
        } else {
          const endPhase = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(endPhase, 'the non-activating player must be able to pass their turn');
          response = endPhase.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        targetPromptCount++;
        assert.equal(prompt.player, 0, 'the Ritual Spell controller must select the Ritual Monster from hand');
        assert.ok(targetPromptCount <= 1, 'Black Luster Ritual should request its Ritual Monster target once');
        const targetIndex = prompt.selects.findIndex(card => card.code === ritualMonsterCode);
        assert.ok(targetIndex >= 0, 'the real Core target prompt must include Black Luster Soldier');
        assert.ok(mapped.selection, 'the Adapter must map the Ritual Monster target prompt');
        assert.ok(mapped.selection.valid([targetIndex]), 'Black Luster Soldier must satisfy the Core target bounds');
        response = mapped.selection.response([targetIndex]);
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(prompt.player, 0, 'the Ritual Spell controller must choose the materials');
        assert.equal(prompt.amount, 8, 'Black Luster Soldier requires a Ritual Level sum of eight');
        assert.equal(prompt.min, 0, 'the original SelectWithSumGreater call must expose min=0');
        assert.equal(prompt.max, 0, 'the original SelectWithSumGreater call must expose max=0');
        assert.equal(prompt.select_max, 1,
          'Core must mark the max=0 SelectSum branch with the numeric select_max wire flag');
        assert.equal(prompt.selects_must.length, 0, 'this Ritual procedure does not force a material before selection');
        const oxIndices = prompt.selects.map((card, index) => card.code === battleOxCode ? index : -1)
          .filter(index => index >= 0);
        const stoneIndex = prompt.selects.findIndex(card => card.code === giantSoldierCode);
        assert.equal(oxIndices.length, 2, 'the live Core prompt must contain both Level 4 Battle Ox cards');
        assert.ok(stoneIndex >= 0, 'the live Core prompt must contain the Level 3 Giant Soldier of Stone');
        assert.ok(oxIndices.every(index => prompt.selects[index]!.amount === 4),
          'both Battle Ox cards must carry their actual Level 4 amounts');
        assert.equal(prompt.selects[stoneIndex]!.amount, 3,
          'Giant Soldier of Stone must carry its actual Level 3 amount');

        assert.ok(mapped.selection, 'the Adapter must map the select_max prompt to a material selection');
        const twoOxen = [...oxIndices].sort((a, b) => a - b);
        const allThree = [...oxIndices, stoneIndex].sort((a, b) => a - b);
        const oxAndStone = [oxIndices[0]!, stoneIndex].sort((a, b) => a - b);
        assert.equal(mapped.selection.valid(twoOxen), true,
          'two Level 4 materials must meet the Level 8 threshold with a minimal group');
        assert.equal(mapped.selection.valid(allThree), false,
          'adding Level 3 after the Level 4 + Level 4 group must fail the Core minimal-group boundary');
        assert.equal(mapped.selection.valid([oxIndices[0]!]), false,
          'one Level 4 material must not meet the Level 8 threshold');
        assert.equal(mapped.selection.valid(oxAndStone), false,
          'Level 4 + Level 3 must not meet the Level 8 threshold');
        sumResponse = mapped.selection.response(twoOxen);
        assert.deepEqual(sumResponse, { type: OcgResponseType.SELECT_SUM, indicies: twoOxen },
          'the Adapter must serialize the selected minimal group in Core prompt order');
        response = sumResponse;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'Black Luster Soldier must have a legal face-up Attack Position');
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        assert.equal(prompt.forced, false, 'the fixture may pass only optional chain windows');
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the test response must satisfy the live Core selection bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'the prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }
      session.respond(response);
    }

    assert.ok(chainEnded, 'the original Black Luster Ritual chain must resolve and reach CHAIN_END');
    assert.ok(activated, 'the test must activate the original Black Luster Ritual Spell');
    assert.equal(targetPromptCount, 1, 'the original Ritual procedure must select exactly one Ritual Monster');
    assert.equal(sumPromptCount, 1, 'SelectWithSumGreater must produce one live select_max SELECT_SUM prompt');
    assert.ok(sumResponse, 'the Adapter must submit the two-card Level 8 minimal-group response');
    assert.deepEqual(rejected, [], 'the pinned Core must accept the select_max response without RETRY');

    const field = session.cards(0, OcgLocation.MZONE).flatMap(card => card ? [card.code] : []);
    const grave = session.cards(0, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
    assert.ok(field.includes(ritualMonsterCode),
      'the original Black Luster Ritual effect must summon Black Luster Soldier');
    assert.ok(field.includes(giantSoldierCode),
      'the unselected Giant Soldier of Stone must remain on the field');
    assert.equal(field.filter(code => code === battleOxCode).length, 0,
      'both selected Battle Ox materials must leave the field');
    assert.equal(grave.filter(code => code === battleOxCode).length, 2,
      'both selected Battle Ox materials must reach the Graveyard');
  } finally {
    session.close();
  }
});


test('Dark Hole queues original EVENT_TO_GRAVE triggers through PointEvent across both controllers', { timeout: 30000 }, async () => {
  const bundle = readBundle();
  const darkHoleCode = 53129443;
  const sanganCode = 26202165;
  const witchCode = 78010363;
  const petenCode = 52624755;
  const tomatoCode = 83011277;
  const requiredCodes = [darkHoleCode, sanganCode, witchCode, petenCode, tomatoCode];
  for (const code of requiredCodes) {
    assert.ok(bundle.cards.some(row => Number(row.id) === code),
      'the pinned OCGCore CDB must contain required original card passcode ' + code);
  }

  const darkHoleLua = bundle.scripts['c' + darkHoleCode + '.lua'] ?? '';
  const sanganLua = bundle.scripts['c' + sanganCode + '.lua'] ?? '';
  const witchLua = bundle.scripts['c' + witchCode + '.lua'] ?? '';
  const petenLua = bundle.scripts['c' + petenCode + '.lua'] ?? '';
  assert.match(darkHoleLua, /Duel\.Destroy\(sg,REASON_EFFECT\)/,
    'Dark Hole must run its original group-destruction operation');
  for (const [name, source] of [['Sangan', sanganLua], ['Witch of the Black Forest', witchLua]] as const) {
    assert.match(source, /SetType\(EFFECT_TYPE_SINGLE\+EFFECT_TYPE_TRIGGER_F\)/,
      name + ' must keep its original mandatory single Trigger effect');
    assert.match(source, /SetCode\(EVENT_TO_GRAVE\)/,
      name + ' must be triggered by the original EVENT_TO_GRAVE code');
    assert.match(source, /IsPreviousLocation\(LOCATION_ONFIELD\)/,
      name + ' must retain its original previous-location condition');
  }
  assert.match(petenLua, /SetType\(EFFECT_TYPE_SINGLE\+EFFECT_TYPE_TRIGGER_O\)/,
    'Peten must keep its original optional single Trigger effect');
  assert.match(petenLua, /SetCode\(EVENT_TO_GRAVE\)/,
    'Peten must use the same original EVENT_TO_GRAVE event');
  assert.match(petenLua, /SetCost\(Cost\.SelfBanish\)/,
    'Peten must pay its original self-banish cost before summoning a copy');

  const darkHole = id('Dark Hole');
  const sangan = id('Sangan');
  const witch = id('Witch of the Black Forest');
  const peten = id('Peten the Dark Clown');
  const tomato = id('Mystic Tomato');
  const { codeFor } = cardCatalog(bundle);
  assert.deepEqual([darkHole, sangan, witch, peten, tomato].map(codeFor),
    requiredCodes, 'the runtime catalog must resolve each named original card to the pinned passcode');

  const core = await createCore({ sync: true });
  const deckCodes = [...Array(10).fill(petenCode), ...Array(10).fill(tomatoCode)];
  const session = openDuel(core, bundle,
    [[...deckCodes], [...deckCodes]], [[], []], 8000,
    [BigInt('20261126'), 157n, 163n, 167n], {
      hand: [String(darkHole)],
      monsters: [sangan, witch, peten],
      traps: [],
      opponentMonsters: [sangan, witch, peten],
      extra: [],
      codeFor,
    });

  const messages: OcgMessage[] = [];
  const chronology: { kind: 'message' | 'prompt'; type: string; value: OcgMessage }[] = [];
  const chainPrompts: { player: number; forced: boolean; codes: number[] }[] = [];
  const triggerGroupPrompts: { player: number; forced: boolean; codes: number[] }[] = [];
  const emptyOptionalWindows: number[] = [];
  const selectionPrompts: { player: number; chosenCode: number; location: number }[] = [];
  const placePrompts: { player: number; count: number; selected: string[] }[] = [];
  const positionPrompts: { player: number; code: number; position: number }[] = [];
  const rejected: string[] = [];
  let darkHoleActivated = false;
  let chainEnded = false;
  let chainEndCount = 0;
  let startingTomatoCounts: [number, number] | undefined;

  const nameForCode = (code: number) =>
    bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 160; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      for (const message of next.messages) {
        chronology.push({
          kind: 'message',
          type: OcgMessageType[message.type] ?? String(message.type),
          value: message,
        });
      }
      if (next.retry) rejected.push('RETRY');
      chainEndCount += next.messages.filter(message => message.type === OcgMessageType.CHAIN_END).length;
      if (next.ended) break;
      if (chainEndCount > 0 && selectionPrompts.length === 6) {
        chainEnded = true;
        break;
      }

      const prompt = next.prompt;
      assert.ok(prompt, 'the real Core must return a player prompt until the Dark Hole chain ends');
      const promptName = OcgMessageType[prompt.type] ?? String(prompt.type);
      chronology.push({ kind: 'prompt', type: promptName, value: prompt });
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        assert.equal(prompt.player, 0, 'player 0 must receive the initial Main Phase action');
        assert.equal(startingTomatoCounts, undefined, 'the Main Phase baseline must be captured exactly once');
        startingTomatoCounts = [0, 1].map(player =>
          session.cards(player as 0 | 1, OcgLocation.HAND).filter(card => card?.code === tomatoCode).length
        ) as [number, number];
        assert.equal(darkHoleActivated, false, 'Dark Hole must be activated once only');
        const activate = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_IDLECMD
          && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
          && prompt.activates[choice.response.index]?.code === darkHoleCode);
        assert.ok(activate, 'the original Dark Hole in player 0 hand must be a legal live activation');
        darkHoleActivated = true;
        response = activate.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const codes = prompt.selects.map(card => card.code);
        chainPrompts.push({ player: prompt.player, forced: prompt.forced, codes: [...codes].sort((a, b) => a - b) });
        if (prompt.forced) {
          assert.deepEqual([...codes].sort((a, b) => a - b), [sanganCode, witchCode].sort((a, b) => a - b),
            'each mandatory PointEvent group must offer only its controller’s original Sangan and Witch effects');
          const index = prompt.selects.findIndex(card => card.code === sanganCode);
          assert.ok(index >= 0, 'the driver must explicitly choose Sangan first in each mandatory group');
          triggerGroupPrompts.push({ player: prompt.player, forced: true, codes: [...codes].sort((a, b) => a - b) });
          response = { type: OcgResponseType.SELECT_CHAIN, index };
        } else if (codes.length === 0) {
          // Core may expose a plain optional priority/pass window between trigger groups.
          // It is not evidence that an optional trigger was queued; pass it and keep observing.
          emptyOptionalWindows.push(prompt.player);
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        } else {
          assert.deepEqual(codes, [petenCode],
            'each non-empty optional PointEvent group must offer its controller’s original Peten effect');
          triggerGroupPrompts.push({ player: prompt.player, forced: false, codes: [...codes] });
          response = { type: OcgResponseType.SELECT_CHAIN, index: 0 };
        }
      } else if (prompt.type === OcgMessageType.SELECT_PLACE) {
        assert.ok(mapped.selection, 'the original Peten Special Summon must map Core field zones to a place selection');
        const indices = Array.from({ length: prompt.count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices),
          'the first displayed field-zone choices must satisfy the real Core SELECT_PLACE count');
        placePrompts.push({
          player: prompt.player,
          count: prompt.count,
          selected: indices.map(index => mapped.selection!.labels[index]),
        });
        response = mapped.selection.response(indices);
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        assert.equal(prompt.code, petenCode,
          'the original Peten script must request a position for the summoned copy of Peten');
        const attack = mapped.choices.find(choice => choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'the original Peten Special Summon must offer its scripted face-up Attack Position');
        positionPrompts.push({ player: prompt.player, code: prompt.code, position: attack.response.position });
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        assert.ok(mapped.selection, 'the original search and Peten operations must map to legal card selections');
        const searchCanChooseTomato = prompt.selects.some(card => card.code === tomatoCode);
        const chosenCode = searchCanChooseTomato ? tomatoCode : petenCode;
        const index = prompt.selects.findIndex(card => card.code === chosenCode
          && card.location === OcgLocation.DECK);
        assert.ok(index >= 0,
          'the original Sangan/Witch searches must offer Mystic Tomato, and Peten must offer a Deck copy');
        assert.ok(mapped.selection.valid([index]),
          'the selected original search/summon card must satisfy the live Core selection bounds');
        selectionPrompts.push({
          player: prompt.player,
          chosenCode,
          location: prompt.selects[index].location,
        });
        response = mapped.selection.response([index]);
      } else {
        throw new Error('Unexpected prompt in original Dark Hole trigger regression: ' + promptName);
      }
      session.respond(response);
    }

    assert.ok(darkHoleActivated, 'the test must activate the original Dark Hole card');
    assert.ok(chainEnded, 'the complete Dark Hole and six-trigger chain must reach CHAIN_END');
    assert.deepEqual(rejected, [], 'the Core must accept every original trigger and search response without RETRY');

    const initialGraveMoves = messages.filter(message => message.type === OcgMessageType.MOVE
      && message.from.location === OcgLocation.MZONE && message.to.location === OcgLocation.GRAVE);
    assert.equal(initialGraveMoves.length, 6,
      'Dark Hole must move all six original on-field monsters to the Graveyard in one destruction event');
    assert.deepEqual(initialGraveMoves.map(message => message.card).sort((a: number, b: number) => a - b),
      [sanganCode, witchCode, petenCode, sanganCode, witchCode, petenCode].sort((a, b) => a - b),
      'EVENT_TO_GRAVE must receive the six expected original monster identities');

    const firstForcedPrompt = chronology.findIndex(item =>
      item.kind === 'prompt' && item.value.type === OcgMessageType.SELECT_CHAIN && item.value.forced);
    assert.ok(firstForcedPrompt >= 0,
      'PointEvent must request the mandatory trigger group; prompts='
        + JSON.stringify(chronology.filter(item => item.kind === 'prompt').map(item => ({
          type: item.type,
          player: item.value.player,
          forced: item.value.forced,
          selects: item.value.selects?.map((card) => card.code),
          count: item.value.count,
        })))
        + '; chainPrompts=' + JSON.stringify(chainPrompts)
        + '; triggerGroups=' + JSON.stringify(triggerGroupPrompts)
        + '; placePrompts=' + JSON.stringify(placePrompts)
        + '; chaining=' + JSON.stringify(messages.filter(message => message.type === OcgMessageType.CHAINING)
          .map(message => ({ code: message.code, player: message.triggering_controller, chain_size: message.chain_size }))));
    const graveMovePositions = chronology.map((item, index) =>
      item.kind === 'message' && item.value.type === OcgMessageType.MOVE
        && item.value.from.location === OcgLocation.MZONE && item.value.to.location === OcgLocation.GRAVE
        ? index : -1).filter(index => index >= 0);
    assert.equal(graveMovePositions.length, 6);
    assert.ok(graveMovePositions.every(index => index < firstForcedPrompt),
      'all six simultaneous MZONE-to-Graveyard moves must precede the first PointEvent trigger-selection prompt');

    assert.deepEqual(triggerGroupPrompts, [
      { player: 0, forced: true, codes: [sanganCode, witchCode].sort((a, b) => a - b) },
      { player: 1, forced: true, codes: [sanganCode, witchCode].sort((a, b) => a - b) },
      { player: 0, forced: false, codes: [petenCode] },
      { player: 1, forced: false, codes: [petenCode] },
    ], 'PointEvent must process turn-player mandatory, opponent mandatory, turn-player optional, then opponent optional; empty optional pass windows=' + emptyOptionalWindows.join(','));

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    assert.deepEqual(chaining.map(message => message.code),
      [darkHoleCode, sanganCode, witchCode, sanganCode, witchCode, petenCode, petenCode],
      'the original card scripts must form the expected seven links in activation order');
    assert.deepEqual(chaining.map(message => message.triggering_controller), [0, 0, 0, 1, 1, 0, 1],
      'Core link ownership must follow the two controllers and SEGOC groups');
    assert.deepEqual(chaining.map(message => message.chain_size), [1, 1, 2, 3, 4, 5, 6],
      'the Dark Hole activation ends its chain before a new six-link trigger chain begins');

    const chained = messages.filter(message => message.type === OcgMessageType.CHAINED);
    assert.deepEqual(chained.map(message => message.chain_size), [1, 1, 2, 3, 4, 5, 6],
      'CHAINED must reflect one Dark Hole activation chain and the later six-link trigger chain');
    const solving = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVING);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    assert.deepEqual(solving.map(message => message.chain_size), [1, 6, 5, 4, 3, 2, 1],
      'the Dark Hole link resolves first, then the six-link trigger chain resolves in reverse order');
    assert.deepEqual(solved.map(message => message.chain_size), [1, 6, 5, 4, 3, 2, 1],
      'CHAIN_SOLVED must report the first chain link then the reverse order of the trigger chain');
    assert.ok(chainEndCount >= 1, 'the original Dark Hole and its trigger chain must reach CHAIN_END');

    assert.deepEqual(positionPrompts.map(item => item.player), [1, 0],
      'the two Peten effects must summon their copies in reverse chain resolution order');
    assert.ok(positionPrompts.every(item => item.position === OcgPosition.FACEUP_ATTACK),
      'both original Peten summon operations must use the face-up Attack Position requested by Lua');

    assert.deepEqual(selectionPrompts.map(item => item.player), [1, 0, 1, 1, 0, 0],
      'the six original operations must resolve in reverse link order across their controllers');
    assert.deepEqual(placePrompts.map(item => item.player), [0, 1, 0],
      'Core must request one Spell/Trap zone for Dark Hole, then one Monster Zone for each Peten summon');
    assert.ok(placePrompts.every(item => item.count === 1 && item.selected.length === 1),
      'each original SELECT_PLACE must select exactly one available field zone');
    assert.ok(placePrompts[0].selected[0].includes('Spell/Trap'),
      'the first SELECT_PLACE must place Dark Hole in player 0 Spell/Trap Zone');
    assert.ok(placePrompts.slice(1).every(item => item.selected[0].includes('Monster')),
      'both Peten effects must select an available Monster Zone for their Special Summon');

    assert.deepEqual(selectionPrompts.map(item => item.chosenCode),
      [petenCode, petenCode, tomatoCode, tomatoCode, tomatoCode, tomatoCode],
      'Peten summons must resolve first, followed by Witch/Sangan searches in reverse link order');
    assert.ok(selectionPrompts.every(item => item.location === OcgLocation.DECK),
      'the test must choose each searched or summoned card from its Deck, not from an alternate location');

    for (const player of [0, 1] as const) {
      const field = session.cards(player, OcgLocation.MZONE).flatMap(card => card ? [card.code] : []);
      const grave = session.cards(player, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
      const removed = session.cards(player, OcgLocation.REMOVED).flatMap(card => card ? [card.code] : []);
      const hand = session.cards(player, OcgLocation.HAND).flatMap(card => card ? [card.code] : []);
      assert.ok(grave.includes(sanganCode) && grave.includes(witchCode),
        'both mandatory original monsters must remain in their owner Graveyard');
      assert.equal(grave.filter(code => code === petenCode).length, 0,
        'Peten must pay its original self-banish cost rather than remain in the Graveyard');
      assert.equal(removed.filter(code => code === petenCode).length, 1,
        'each controller must banish exactly its original Peten as the optional effect cost');
      assert.equal(field.filter(code => code === petenCode).length, 1,
        'each accepted Peten effect must Special Summon exactly one copy from its Deck');
      assert.ok(startingTomatoCounts, 'the baseline hand counts must be captured before the first effect resolves');
      assert.equal(hand.filter(code => code === tomatoCode).length, startingTomatoCounts[player] + 2,
        'Sangan and Witch must add exactly two Mystic Tomatoes beyond the cards already in hand at Main Phase');
    }
    const grave0 = session.cards(0, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
    assert.ok(grave0.includes(darkHoleCode), 'the original Dark Hole activation card must finish in player 0 Graveyard');
  } finally {
    session.close();
  }
});

test('POS_CHANGE from the original Book of Moon is projected from live OCGCore into the duel state', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const pot = id('Pot of Greed');
  const book = id('Book of Moon');
  const battleOx = id('Battle Ox');
  const potCode = codeFor(pot);
  const bookCode = codeFor(book);
  const battleOxCode = codeFor(battleOx);

  assert.ok(bundle.scripts['c' + bookCode + '.lua'],
    'the pinned original Book of Moon Lua script must be present; the test must not replace it');

  const core = await createCore({ sync: true });
  const events: UIEvent[] = [];
  const rejected: string[] = [];
  const snapshots: { code: number | undefined; position: number | undefined }[] = [];
  let potActivated = false;
  let bookActivated = false;
  let battleOxUid: number | undefined;

  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
      if (action && !potActivated) {
        potActivated = true;
        return action;
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') {
      const action = !bookActivated
        ? prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Book of Moon')
        : undefined;
      if (action) {
        bookActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Battle Ox');
      assert.ok(target, 'the original Book of Moon target selection must contain the face-up Battle Ox');
      battleOxUid ??= target.uid;
      return [target];
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt in POS_CHANGE runtime regression: ' + prompt.t);
  }, event => events.push(event), 8000, 0, 0);

  const trace = observe(duel);
  projectionWrapSync(duel, () => {
    const rows = projectionReadSessionCards(duel, 0, OcgLocation.MZONE);
    const row = rows.find(card => card?.code === battleOxCode);
    if (row) snapshots.push({ code: row.code, position: row.position });
  });
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [pot, book],
      monsters: [battleOx],
      traps: [],
      opponentMonsters: [],
      opponentTraps: [],
      extra: [],
    }, 0, seeded('20261127', '547', '557', '563'));

    const positionChanges = trace.messages.filter(message => message.type === OcgMessageType.POS_CHANGE);
    const bookLink = trace.messages.find(message => message.type === OcgMessageType.CHAINING
      && message.code === bookCode);
    const positionChangeIndex = trace.messages.findIndex(message => message.type === OcgMessageType.POS_CHANGE
      && message.code === battleOxCode);
    const solvingIndexes = trace.messages.map((message, index) =>
      message.type === OcgMessageType.CHAIN_SOLVING ? index : -1).filter(index => index >= 0);
    const solvedIndexes = trace.messages.map((message, index) =>
      message.type === OcgMessageType.CHAIN_SOLVED ? index : -1).filter(index => index >= 0);
    const solvingIndex = [...solvingIndexes].reverse().find(index => index < positionChangeIndex) ?? -1;
    const solvedIndex = solvedIndexes.find(index => index > positionChangeIndex) ?? -1;
    const finalBattleOx = duel.players[0].m.find(card => card?.uid === battleOxUid);
    const projectedPosition = events.find(event => event.t === 'pos' && event.card.uid === battleOxUid);

    assert.ok(potActivated && bookActivated,
      'Pot of Greed must open the chain and Book of Moon must activate from the real live prompt');
    assert.ok(bookLink, 'the original Book of Moon must become a real OCGCore chain link');
    assert.equal(positionChanges.length, 1,
      'the live Core must emit exactly one POS_CHANGE for the targeted monster');
    assert.equal(positionChanges[0]?.code, battleOxCode,
      'POS_CHANGE must identify the actual Battle Ox passcode');
    assert.equal(positionChanges[0]?.position, OcgPosition.FACEDOWN_DEFENSE,
      'the original Book of Moon script must request face-down Defense Position');
    assert.ok(solvingIndex >= 0 && positionChangeIndex > solvingIndex,
      'POS_CHANGE must be emitted after a live CHAIN_SOLVING marker');
    assert.ok(solvedIndex > positionChangeIndex,
      'POS_CHANGE must be emitted before the resolving chain link reaches CHAIN_SOLVED');
    assert.ok(finalBattleOx, 'the target must remain in its original Monster Zone');
    assert.equal(finalBattleOx.uid, battleOxUid,
      'the position update must preserve the target Card UID');
    assert.equal(finalBattleOx.faceUp, false,
      'the projected target must become face-down');
    assert.equal(finalBattleOx.pos, 'def',
      'the projected target must use Defense Position');
    assert.ok(projectedPosition,
      'the Adapter must emit the position UI event for the same projected Card UID');
    assert.ok(snapshots.some(snapshot => snapshot.code === battleOxCode
      && snapshot.position === OcgPosition.FACEDOWN_DEFENSE),
    'the authoritative OCGCore field query must confirm face-down Defense Position');
    assert.deepEqual(rejected, [],
      'the live OCGCore and Adapter must accept all responses without RETRY');
  } finally {
    duel.stop();
  }
});


test('Staunch Defender releases mandatory Battle Phase when its only target is destroyed', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const id = (name: string) => {
    const card = CARDS.find(item => item.name === name);
    assert.ok(card, 'missing card definition: ' + name);
    return card.id;
  };
  const staunchId = id('Staunch Defender');
  const targetId = id('Saggi the Dark Clown');
  const decoyId = id('Blue-Eyes White Dragon');
  const attackerIds = [id('Battle Ox'), id('Blue-Eyes White Dragon')];
  const mirrorForceId = id('Mirror Force');
  const staunchCode = codeFor(staunchId);
  const targetCode = codeFor(targetId);
  const attackerCodes = attackerIds.map(codeFor);
  const staunchLua = bundle.scripts['c' + staunchCode + '.lua'];
  assert.equal(staunchCode, 92854392);
  assert.ok(staunchLua?.includes('EVENT_ATTACK_ANNOUNCE')
    && staunchLua.includes('EFFECT_MUST_ATTACK')
    && staunchLua.includes('EFFECT_MUST_ATTACK_MONSTER')
    && staunchLua.includes('GetRealFieldID()'),
  'the fixture must use the original pinned Staunch Defender mandatory-attack script');

  const blueEyesCode = codeFor(id('Blue-Eyes White Dragon'));
  const core = await createCore({ sync: true });
  const debugCodes = new Set([staunchCode, targetCode, ...attackerCodes]);
  const debugCodeFor = (value: string) => debugCodes.has(Number(value)) ? Number(value) : codeFor(value);
  const session = openDuel(core, bundle,
    [Array(20).fill(blueEyesCode), Array(20).fill(blueEyesCode)], [[], []], 8000,
    [BigInt('20261210'), 181n, 191n, 193n], {
      hand: [],
      monsters: [String(targetId), String(decoyId)],
      traps: [String(staunchId)],
      opponentHand: [],
      opponentMonsters: attackerIds.map(String),
      opponentTraps: [],
      extra: [],
      codeFor: debugCodeFor,
    });

  const namesByCode = new Map<number, string>([
    [staunchCode, 'Staunch Defender'],
    [targetCode, 'Saggi the Dark Clown'],
    [codeFor(decoyId), 'Blue-Eyes White Dragon'],
    [attackerCodes[0]!, 'Battle Ox'],
    [attackerCodes[1]!, 'Blue-Eyes White Dragon'],
  ]);
  const trace: Array<Record<string, unknown>> = [];
  const rejected: string[] = [];
  let cpuEnteredBattle = false;
  let staunchSelected = false;
  let staunchAccepted = false;
  let targetSelectedByStaunch = false;
  let targetSelectedForAttack = false;
  let targetDestroyed = false;
  let secondAttackerObserved = false;
  let phaseExitAfterTargetDestroyed = false;
  let blockedWithNoLegalTarget = false;
  let targetGoneBattleCmdCount = 0;

  const chooseFirstLegal = (prompt: OcgMessage & { player: number }): OcgResponse => {
    const mapped = decision(prompt, code => namesByCode.get(code) ?? String(code), session.describe);
    if (mapped.selection) {
      const indices = Array.from({ length: Math.max(prompt.min ?? 1, 0) }, (_value, index) => index);
      if (mapped.selection.valid(indices)) return mapped.selection.response(indices);
      throw new Error('The diagnostic fallback selection is not legal: '
        + JSON.stringify({ type: OcgMessageType[prompt.type], indices, min: prompt.min, max: prompt.max }));
    }
    const choice = mapped.choices.find(item => item.label === 'Pass')
      ?? mapped.choices.find(item => item.label === 'No')
      ?? mapped.choices[0];
    if (!choice) throw new Error('No legal fallback for Core prompt ' + OcgMessageType[prompt.type]);
    return choice.response;
  };

  try {
    for (let guard = 0; guard < 260; guard++) {
      const next = session.advance();
      const currentMessages = next.messages;
      if (currentMessages.length) trace.push({ kind: 'CORE_MESSAGES', types: currentMessages.map(message => OcgMessageType[message.type] ?? message.type) });
      if (next.ended) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the Core must return a player prompt while the duel is active');
      if (next.retry) {
        rejected.push(OcgMessageType[prompt.type] ?? String(prompt.type));
        trace.push({ kind: 'RETRY', type: OcgMessageType[prompt.type], player: prompt.player });
        session.respond(chooseFirstLegal(prompt));
        continue;
      }

      let response: OcgResponse | undefined;
      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 1 && prompt.to_bp && !cpuEnteredBattle) {
          cpuEnteredBattle = true;
          response = { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.TO_BP, index: null };
        } else if (prompt.to_ep) {
          response = { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.TO_EP, index: null };
        } else if (prompt.to_m2) {
          response = { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.TO_EP, index: null };
        } else if (prompt.to_bp) {
          response = { type: OcgResponseType.SELECT_IDLECMD, action: SelectIdleCMDAction.TO_BP, index: null };
        } else {
          response = chooseFirstLegal(prompt);
        }
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const index = prompt.player === 0
          ? prompt.selects.findIndex(card => card.code === staunchCode)
          : -1;
        if (index >= 0 && !staunchSelected) {
          staunchSelected = true;
          response = { type: OcgResponseType.SELECT_CHAIN, index };
        } else {
          response = { type: OcgResponseType.SELECT_CHAIN, index: null };
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        const index = prompt.selects.findIndex(card => card.code === targetCode);
        trace.push({
          kind: 'SELECT_CARD',
          player: prompt.player,
          candidates: prompt.selects.map(card => namesByCode.get(card.code) ?? String(card.code)),
          targetAlreadyGone: targetDestroyed,
        });
        if (index < 0) {
          if (!prompt.selects.length) {
            blockedWithNoLegalTarget = true;
            trace.push({ kind: 'EMPTY_SELECT_CARD', player: prompt.player, targetDestroyed });
            break;
          }
          response = chooseFirstLegal(prompt);
        } else {
          if (prompt.player === 0 && staunchAccepted) targetSelectedByStaunch = true;
          if (prompt.player === 1) targetSelectedForAttack = true;
          response = { type: OcgResponseType.SELECT_CARD, indicies: [index] };
        }
      } else if (prompt.type === OcgMessageType.SELECT_BATTLECMD) {
        const targetInMzone = session.cards(0, OcgLocation.MZONE).some(card => card?.code === targetCode);
        const targetInGrave = session.cards(0, OcgLocation.GRAVE).some(card => card?.code === targetCode);
        targetDestroyed ||= targetInGrave && !targetInMzone;
        const offered = prompt.attacks.map(card => namesByCode.get(card.code) ?? String(card.code));
        trace.push({
          kind: 'SELECT_BATTLECMD',
          player: prompt.player,
          attackers: offered,
          to_m2: prompt.to_m2,
          to_ep: prompt.to_ep,
          targetDestroyed,
        });
        if (prompt.player === 1 && targetDestroyed) {
          targetGoneBattleCmdCount++;
          if (prompt.attacks.length > 0) secondAttackerObserved = true;
          if (prompt.to_m2 || prompt.to_ep) {
            phaseExitAfterTargetDestroyed = true;
            trace.push({ kind: 'PHASE_EXIT_AVAILABLE_AFTER_TARGET_DESTROYED' });
            break;
          }
          if (prompt.attacks.length === 0) {
            blockedWithNoLegalTarget = true;
            trace.push({ kind: 'BLOCKED_BATTLECMD_NO_TARGET_NO_PHASE_EXIT' });
            break;
          }
        }
        if (prompt.player === 1 && prompt.attacks.length > 0) {
          response = {
            type: OcgResponseType.SELECT_BATTLECMD,
            action: SelectBattleCMDAction.SELECT_BATTLE,
            index: 0,
          };
        } else if (prompt.to_m2) {
          response = { type: OcgResponseType.SELECT_BATTLECMD, action: SelectBattleCMDAction.TO_M2, index: null };
        } else if (prompt.to_ep) {
          response = { type: OcgResponseType.SELECT_BATTLECMD, action: SelectBattleCMDAction.TO_EP, index: null };
        } else {
          response = chooseFirstLegal(prompt);
        }
      } else {
        response = chooseFirstLegal(prompt);
      }

      assert.ok(response, 'every Core prompt must receive a response');
      if (prompt.type === OcgMessageType.SELECT_CHAIN && response.type === OcgResponseType.SELECT_CHAIN
        && response.index !== null && prompt.player === 0
        && prompt.selects[response.index]?.code === staunchCode) {
        staunchAccepted = true;
      }
      session.respond(response);
      if (prompt.type === OcgMessageType.SELECT_CARD && prompt.player === 0 && staunchAccepted) {
        targetSelectedByStaunch = true;
      }
      if (prompt.type === OcgMessageType.SELECT_CARD && prompt.player === 1) targetSelectedForAttack = true;
      if (targetInMzoneDestroyed()) {
        // Deliberately evaluate from Core's next snapshot, not from an adapter-side card marker.
        targetDestroyed = true;
      }
    }

    function targetInMzoneDestroyed(): boolean {
      return !session.cards(0, OcgLocation.MZONE).some(card => card?.code === targetCode)
        && session.cards(0, OcgLocation.GRAVE).some(card => card?.code === targetCode);
    }

    const remainingCpuMonsters = session.cards(1, OcgLocation.MZONE)
      .flatMap(card => card ? [namesByCode.get(card.code) ?? String(card.code)] : []);
    const targetStillInGrave = session.cards(0, OcgLocation.GRAVE).some(card => card?.code === targetCode);
    const decoyStillOnField = session.cards(0, OcgLocation.MZONE).some(card => card?.code === codeFor(decoyId));
    console.info('[Staunch Defender target-disappearance trace]', { traceLength: trace.length, rejected, targetStillInGrave, remainingCpuMonsters, decoyStillOnField, trace });

    assert.ok(cpuEnteredBattle, 'the opponent CPU must enter a real Battle Phase');
    assert.ok(staunchSelected && staunchAccepted, 'Core must offer and accept the original Staunch Defender trap');
    assert.ok(targetSelectedByStaunch, 'Staunch Defender must select the sole face-up Saggi target');
    assert.ok(targetSelectedForAttack, 'the CPU must select Saggi for its first real attack');
    assert.ok(targetStillInGrave, 'the first CPU attacker must destroy the only Staunch-restricted target by battle');
    assert.ok(remainingCpuMonsters.length >= 1,
      'at least one second CPU monster must remain after the first attacker destroys the restricted target');
    assert.ok(decoyStillOnField,
      'the unrelated Blue-Eyes decoy must remain on the field but must not become a legal replacement target');
    assert.ok(secondAttackerObserved || targetGoneBattleCmdCount > 0,
      'Core must produce a BattleCmd after the restricted target has disappeared');
    assert.ok(phaseExitAfterTargetDestroyed && !blockedWithNoLegalTarget,
      'when no Staunch-restricted target remains, Core must provide a legal phase exit instead of leaving the CPU in a mandatory no-target Battle Phase; trace='
        + JSON.stringify(trace));
    assert.deepEqual(rejected, [], 'the pinned Core must accept the real Staunch chain, target choice, attack and phase-exit responses without RETRY');
  } finally {
    session.close();
  }
});


test('Drytron Mu Beta Fafnir overlay materials join the official Ritual SELECT_SUM candidate group when pinned CDB data is present', { timeout: 30000 }, async t => {
  const bundle = readBundle();
  const names = [
    'Drytron Mu Beta Fafnir', 'Drytron Alpha Thuban', 'Drytron Zeta Aldhibah',
    'Prediction Ritual', 'Prediction Princess Tarotrei', 'Blue-Eyes White Dragon',
  ];
  // This is a pinned-Core integration fixture, not a deck-editor catalog test.
  // Resolve cards directly from the bundled Project Ignis CDB; never invent card rows.
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const rowsByName = new Map(bundle.cards.map(row => [normalize(row.name), row]));
  const missing = names.filter(name => !rowsByName.has(normalize(name)));
  if (missing.length) {
    t.skip('Pinned OCGCore CDB does not include original card data for: ' + missing.join(', ')
      + '. No synthetic rows are allowed; the real overlay-material duel cannot be run on this data revision.');
    return;
  }
  const rows = Object.fromEntries(names.map(name => [name, rowsByName.get(normalize(name))!])) as Record<string, Bundle['cards'][number]>;
  const ids = Object.fromEntries(names.map(name => [name, name])) as Record<string, string>;
  const codes = Object.fromEntries(names.map(name => [name, Number(rows[name]!.id)])) as Record<string, number>;
  const codeById = new Map(names.map(name => [ids[name]!, codes[name]!]));
  const codeFor = (value: string) => {
    const code = codeById.get(value);
    assert.ok(code, 'The test fixture must resolve original card ' + value + ' from the pinned CDB.');
    return code;
  };
  const fafnirLua = bundle.scripts['c' + codes['Drytron Mu Beta Fafnir'] + '.lua'] ?? '';
  const predictionLua = bundle.scripts['c' + codes['Prediction Ritual'] + '.lua'] ?? '';
  const ritualProcedureLua = bundle.scripts['proc_ritual.lua'] ?? '';
  assert.match(fafnirLua, /EFFECT_EXTRA_RITUAL_MATERIAL/,
    'the original Drytron Mu Beta Fafnir script must grant its overlay cards as Ritual materials');
  assert.match(fafnirLua, /GetOverlayGroup\(\):IsContains\(c\)/,
    'the original Fafnir effect must target only its own attached Xyz materials');
  assert.match(predictionLua, /Ritual\.AddProcGreaterCode\(c,9,nil,94997874\)/,
    'the original Prediction Ritual script must use the greater-sum Tarotrei procedure');
  assert.match(ritualProcedureLua, /SelectWithSumGreater\(tp,requirementfunc or Card\.GetRitualLevel,lv,tc\)/,
    'the pinned shared Ritual procedure must reach the real Core SELECT_SUM path');

  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle,
    [Array(20).fill(codes['Blue-Eyes White Dragon']!), Array(20).fill(codes['Blue-Eyes White Dragon']!)],
    [[], []], 8000, [BigInt('20261213'), 163n, 167n, 173n], {
      hand: [ids['Prediction Ritual']!, ids['Prediction Princess Tarotrei']!],
      monsters: [ids['Drytron Alpha Thuban']!, ids['Drytron Zeta Aldhibah']!, ids['Blue-Eyes White Dragon']!],
      traps: [], opponentMonsters: [], extra: [ids['Drytron Mu Beta Fafnir']!],
      codeFor,
    });

  let xyzSummoned = false;
  let ritualActivated = false;
  let xyzMaterialPromptCount = 0;
  let ritualTargetPromptCount = 0;
  let sumPromptCount = 0;
  let sumResponse: OcgResponse | undefined;
  let chainEnded = false;
  const rejected: string[] = [];
  const messages: OcgMessage[] = [];
  const nameForCode = (code: number) => bundle.cards.find(row => Number(row.id) === code)?.name ?? String(code);

  try {
    for (let guard = 0; guard < 240; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.retry) rejected.push('RETRY');
      if (sumResponse && next.messages.some(message => message.type === OcgMessageType.CHAIN_END)) {
        chainEnded = true;
        break;
      }
      assert.equal(next.ended, false, 'the duel must remain active until Prediction Ritual resolves');
      const prompt = next.prompt;
      assert.ok(prompt, 'the live Core must return the next player prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: OcgResponse | undefined;

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        if (prompt.player === 0 && !xyzSummoned) {
          const summon = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_SPECIAL_SUMMON
            && prompt.special_summons[choice.response.index!]?.code === codes['Drytron Mu Beta Fafnir']);
          assert.ok(summon, 'the two original Level-1 Drytron monsters must enable Fafnir from the Extra Deck');
          xyzSummoned = true;
          response = summon.response;
        } else if (prompt.player === 0 && xyzSummoned && !ritualActivated) {
          const activate = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.SELECT_ACTIVATE
            && prompt.activates[choice.response.index!]?.code === codes['Prediction Ritual']);
          assert.ok(activate, 'Prediction Ritual must be activatable after the original Fafnir Xyz Summon');
          ritualActivated = true;
          response = activate.response;
        } else {
          const end = mapped.choices.find(choice =>
            choice.response.type === OcgResponseType.SELECT_IDLECMD
            && choice.response.action === SelectIdleCMDAction.TO_EP);
          assert.ok(end, 'the player must have a legal End Phase/pass action');
          response = end.response;
        }
      } else if (prompt.type === OcgMessageType.SELECT_CARD) {
        if (!xyzSummoned) {
          xyzMaterialPromptCount++;
          assert.equal(prompt.player, 0);
          const alphaIndex = prompt.selects.findIndex(card => card.code === codes['Drytron Alpha Thuban']);
          const zetaIndex = prompt.selects.findIndex(card => card.code === codes['Drytron Zeta Aldhibah']);
          assert.ok(alphaIndex >= 0 && zetaIndex >= 0,
            'the live Xyz material prompt must contain both original Drytron monsters');
          assert.ok(mapped.selection, 'the Adapter must map the genuine Xyz material selection');
          const indices = [alphaIndex, zetaIndex].sort((a, b) => a - b);
          assert.ok(mapped.selection.valid(indices), 'both Level-1 monsters must be legal Fafnir materials');
          response = mapped.selection.response(indices);
        } else {
          ritualTargetPromptCount++;
          assert.equal(prompt.player, 0);
          const tarotreiIndex = prompt.selects.findIndex(card => card.code === codes['Prediction Princess Tarotrei']);
          assert.ok(tarotreiIndex >= 0, 'Prediction Ritual must offer the original Tarotrei from hand');
          assert.ok(mapped.selection, 'the Adapter must map the Ritual Monster target prompt');
          assert.ok(mapped.selection.valid([tarotreiIndex]));
          response = mapped.selection.response([tarotreiIndex]);
        }
      } else if (prompt.type === OcgMessageType.SELECT_SUM) {
        sumPromptCount++;
        assert.equal(prompt.player, 0);
        assert.equal(prompt.amount, 9, 'Tarotrei requires a Ritual Level sum of nine');
        assert.equal(prompt.select_max, 1, 'Prediction Ritual must use the pinned Core minimal greater-sum branch');
        assert.equal(prompt.selects_must.length, 0, 'Fafnir overlay materials are available but not forced');
        const blueEyesIndex = prompt.selects.findIndex(card => card.code === codes['Blue-Eyes White Dragon']);
        const alphaIndex = prompt.selects.findIndex(card => card.code === codes['Drytron Alpha Thuban']);
        const zetaIndex = prompt.selects.findIndex(card => card.code === codes['Drytron Zeta Aldhibah']);
        assert.ok(blueEyesIndex >= 0 && alphaIndex >= 0 && zetaIndex >= 0,
          'the authentic SELECT_SUM prompt must include Blue-Eyes plus both Fafnir overlay materials; '
            + JSON.stringify(prompt.selects.map(card => ({ code: card.code, amount: card.amount,
              controller: card.controller, location: (card as unknown as { location?: number }).location }))));
        assert.equal(prompt.selects[blueEyesIndex]!.amount, 8);
        assert.equal(prompt.selects[alphaIndex]!.amount, 1);
        assert.equal(prompt.selects[zetaIndex]!.amount, 1);
        const candidateLocations = prompt.selects.map(card => ({
          code: card.code, controller: card.controller,
          location: (card as unknown as { location?: number }).location,
        }));
        assert.equal(candidateLocations[blueEyesIndex]!.location, OcgLocation.MZONE,
          'the ordinary Level-8 candidate must be on the Monster Zone');
        assert.ok([candidateLocations[alphaIndex]!.location, candidateLocations[zetaIndex]!.location]
          .every(location => location === OcgLocation.OVERLAY),
          'the two Drytron candidates must be attached Xyz materials, not ordinary field monsters');
        assert.ok(candidateLocations.every(candidate => candidate.controller === 0),
          'this official overlay scenario is mixed-zone but single-controller; it is not mixed-controller proof');
        assert.ok(mapped.selection, 'the Adapter must map the authentic overlay-inclusive SELECT_SUM prompt');
        const pair = [blueEyesIndex, alphaIndex].sort((a, b) => a - b);
        const pairWithBothOverlays = [blueEyesIndex, alphaIndex, zetaIndex].sort((a, b) => a - b);
        assert.equal(mapped.selection.valid(pair), true,
          'Blue-Eyes Level 8 plus one overlay Level 1 must meet Tarotrei Level 9');
        assert.equal(mapped.selection.valid([blueEyesIndex]), false,
          'Blue-Eyes Level 8 alone must remain below the Ritual threshold');
        assert.equal(mapped.selection.valid(pairWithBothOverlays), false,
          'adding the second overlay after reaching nine must fail the select_max minimal-group rule');
        sumResponse = mapped.selection.response(pair);
        assert.deepEqual(sumResponse, { type: OcgResponseType.SELECT_SUM, indicies: pair },
          'the Adapter must serialize the chosen mixed-zone physical indices in Core prompt order');
        response = sumResponse;
      } else if (prompt.type === OcgMessageType.SELECT_POSITION) {
        const attack = mapped.choices.find(choice =>
          choice.response.type === OcgResponseType.SELECT_POSITION
          && choice.response.position === OcgPosition.FACEUP_ATTACK);
        assert.ok(attack, 'Tarotrei must have a legal face-up Attack Position');
        response = attack.response;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        assert.equal(prompt.forced, false, 'the test must pass only optional trigger/chain windows');
        response = { type: OcgResponseType.SELECT_CHAIN, index: null };
      } else if (mapped.selection) {
        const indices = Array.from({ length: Math.max(prompt.min ?? 1, 1) }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the response must satisfy the current Core selection bounds');
        response = mapped.selection.response(indices);
      } else {
        const fallback = mapped.choices.find(choice => choice.label === 'Pass')
          ?? mapped.choices.find(choice => choice.label === 'Yes')
          ?? mapped.choices[0];
        assert.ok(fallback, 'the prompt must have a supported response: ' + OcgMessageType[prompt.type]);
        response = fallback.response;
      }
      session.respond(response);
    }

    assert.ok(chainEnded, 'Prediction Ritual must resolve through the original chain to CHAIN_END');
    assert.equal(xyzSummoned, true, 'the test must Xyz Summon the original Drytron Mu Beta Fafnir');
    assert.equal(ritualActivated, true, 'the test must activate the original Prediction Ritual');
    assert.equal(xyzMaterialPromptCount, 1, 'Fafnir must receive exactly one real Xyz material prompt');
    assert.equal(ritualTargetPromptCount, 1, 'Prediction Ritual must select Tarotrei exactly once');
    assert.equal(sumPromptCount, 1, 'the original Ritual helper must produce exactly one live overlay-inclusive SELECT_SUM');
    assert.ok(sumResponse, 'the Adapter must submit the mixed-zone greater-sum response');
    assert.deepEqual(rejected, [], 'pinned Core must accept the legal overlay-inclusive response without RETRY');

    const field = session.cards(0, OcgLocation.MZONE).flatMap(card => card ? [card.code] : []);
    const grave = session.cards(0, OcgLocation.GRAVE).flatMap(card => card ? [card.code] : []);
    const overlay = session.cards(0, OcgLocation.OVERLAY).flatMap(card => card ? [card.code] : []);
    assert.ok(field.includes(codes['Drytron Mu Beta Fafnir']!), 'Fafnir must remain on the field after Ritual resolution');
    assert.ok(field.includes(codes['Prediction Princess Tarotrei']!), 'the original Prediction Ritual must summon Tarotrei');
    assert.ok(grave.includes(codes['Blue-Eyes White Dragon']!), 'the selected Blue-Eyes must reach the Graveyard');
    assert.ok(grave.includes(codes['Drytron Alpha Thuban']!), 'the selected overlay material must reach the Graveyard');
    assert.ok(overlay.includes(codes['Drytron Zeta Aldhibah']!),
      'the unselected second overlay material must remain attached to Fafnir');
    assert.equal(messages.some(message => message.type === OcgMessageType.RETRY), false,
      'the real Core must accept the adapter response without a retry');
  } finally {
    session.close();
  }
});

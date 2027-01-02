// Player reports about CPU play and card rulings, each checked in a real OCGCore duel on the shipped card data.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, {
  OcgLocation as L, OcgMessageType as M, OcgResponseType as R,
  type OcgMessage, type OcgResponse,
} from 'ocgcore-wasm';
import { cardCatalog, type Bundle } from '../../src/ocgcore/data';
import { CARDS } from '../../src/ocgcore/catalog';
import type { DebugSetup } from '../../src/engine/debug';
import type { Prompt, UIEvent } from '../../src/engine/types';
import type { Difficulty } from '../../src/engine/ai';
import { validResponseFor } from '../../src/ocgcore/responseValidation';

const bundle: Bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const id = (name: string) => CARDS.find(card => card.name === name)!.id;
const deckOf = (name: string) => ({ main: Array(20).fill(id(name)), extra: [] });

/**
 * Run a duel where you (side 0) go first and play by `you`, until `done` says stop or `turns` turns have passed.
 * The CPU (side 1) plays from `cpuDeck`, drawing 1 card a turn (debug duels start with empty hands).
 */
async function duel(o: {
  setup: Partial<DebugSetup>; cpuDeck: string; turns: number; lp?: number;
  first?: 0 | 1;
  difficulty?: Difficulty;
  you?: (prompt: Prompt, d: InstanceType<typeof import('../../src/ocgcore/duel').OcgDuel>) => unknown;
  onEvent?: (event: UIEvent, d: InstanceType<typeof import('../../src/ocgcore/duel').OcgDuel>) => void;
  onResponse?: (message: OcgMessage & { player: number }, response: OcgResponse | undefined,
    d: InstanceType<typeof import('../../src/ocgcore/duel').OcgDuel>) => void;
  done?: () => boolean;
}) {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const core = await createCore({ sync: true });
  const setup: DebugSetup = { hand: [], monsters: [], traps: [], opponentMonsters: [], extra: [], ...o.setup };
  const difficulty = o.difficulty ?? 'normal';
  const d: InstanceType<typeof OcgDuel> = new OcgDuel([deckOf('Blue-Eyes White Dragon'), deckOf(o.cpuDeck)], ['You', 'CPU'], async prompt => {
    if (d.turn > o.turns || o.done?.()) return SURRENDER;
    const answer = o.you?.(prompt, d);
    if (answer !== undefined) return answer;
    if (prompt.t === 'main') return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? prompt.actions[0];
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    return null;
  }, event => o.onEvent?.(event, d), o.lp ?? 8000, 0, 0, undefined, ['normal', difficulty]);
  await d.run(core, bundle, setup, o.first ?? 0, {
    seed: ['20261121', '0', '0', '0'],
    exchange: async (message, _local, answer) => {
      const response = answer();
      o.onResponse?.(message, response, d);
      return response;
    },
  });
  return d;
}

test('Ring of Destruction works on your own turn and hits both players (2004 text)', async () => {
  const destroyed: string[] = [];
  const d = await duel({
    setup: { traps: [id('Ring of Destruction')], opponentMonsters: [id('Battle Ox')] }, cpuDeck: 'Blue-Eyes White Dragon', turns: 1,
    you: prompt => prompt.t === 'main' ? prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Ring of Destruction') : undefined,
    onEvent: event => { if (event.t === 'destroy') destroyed.push(event.card.def.name); },
    done: () => destroyed.length > 0,
  });
  assert.deepEqual(destroyed, ['Battle Ox']);
  assert.deepEqual(d.players.map(player => player.lp), [8000 - 1700, 8000 - 1700]);
});

test('Future Fusion sends the materials when it resolves and summons on your 2nd Standby Phase (original text)', async () => {
  const sent: [number, string][] = [];
  const summoned: [number, string][] = [];
  const spiralled: string[] = [];
  await duel({
    setup: { traps: [id('Future Fusion')], extra: [id('Blue-Eyes Ultimate Dragon')] }, cpuDeck: 'Battle Ox', turns: 5,
    you: (prompt, d) => {
      // the materials: one card a tap, then Confirm once the core allows it
      if (prompt.t === 'select' && prompt.marked) return prompt.finish ? null : [prompt.cards.find(card => !prompt.marked!.includes(card))];
      if (d.turn === 1 && prompt.t === 'main') return prompt.actions.find(action => action.a === 'act' && action.card.def.name === 'Future Fusion');
    },
    onEvent: (event, d) => {
      if (event.t === 'move' && event.from === 'deck' && event.to === 'gy') sent.push([d.turn, event.card.def.name]);
      if (event.t === 'summon' && event.card.def.name === 'Blue-Eyes Ultimate Dragon') summoned.push([d.turn, event.how]);
      if (event.t === 'fusion') spiralled.push(...event.materials.map(card => card.def.name));
    },
    done: () => summoned.length > 0,
  });
  // activated on turn 1: the three Blue-Eyes leave the Deck at once; your 2nd Standby Phase after that is turn 5
  assert.deepEqual(sent, Array(3).fill([1, 'Blue-Eyes White Dragon']));
  assert.deepEqual(summoned, [[5, 'fusion']]);
  // the summon animation spirals in the materials sent on turn 1
  assert.deepEqual(spiralled, Array(3).fill('Blue-Eyes White Dragon'));
});

test('Cyber Jar shows you the top 5 cards of both Decks', async () => {
  const revealed: [number, string][][] = [];
  const titles: string[] = [];
  await duel({
    setup: { hand: [id('Cyber Jar')] }, cpuDeck: 'Battle Ox', turns: 3,
    you: (prompt, d) => {
      if (prompt.t === 'select' && prompt.reveal) { titles.push(prompt.text); revealed.push(prompt.cards.map(card => [card.owner, card.def.name])); return []; }
      if (prompt.t !== 'main') return;
      const jar = (a: string) => prompt.actions.find(action => action.a === a && 'card' in action && action.card.def.name === 'Cyber Jar');
      return d.turn === 1 ? jar('mset') : d.turn === 3 ? jar('flip') : undefined;
    },
    done: () => revealed.length >= 2,
  });
  // each box says whose cards they are
  assert.deepEqual(titles.sort(), ['Your cards', "Your opponent's cards"]);
  assert.deepEqual(revealed.sort((a, b) => a[0][0] - b[0][0]), [Array(5).fill([0, 'Blue-Eyes White Dragon']), Array(5).fill([1, 'Battle Ox'])]);
});

test('Sinister Serpent returns to your hand every Standby Phase and is never banished (2004 text)', async () => {
  const returned: number[] = [];
  let banished = false;
  await duel({
    setup: { hand: [id('Sinister Serpent'), id('Card Destruction')] }, cpuDeck: 'Battle Ox', turns: 5,
    you: (prompt, d) => {
      // its Standby Phase trigger: yes
      if (prompt.t === 'yesno') return true;
      if (prompt.t !== 'main') return;
      const act = (a: string, name: string) => prompt.actions.find(action => action.a === a && 'card' in action && action.card.def.name === name);
      // turn 1: Card Destruction sends it to the Graveyard; turn 3: summon it, so the CPU destroys it on turn 4
      return d.turn === 1 ? act('act', 'Card Destruction') : d.turn === 3 ? act('summon', 'Sinister Serpent') : undefined;
    },
    onEvent: (event, d) => {
      if (event.t !== 'move' || event.card.def.name !== 'Sinister Serpent') return;
      if (event.from === 'gy' && event.to === 'hand') returned.push(d.turn);
      if (event.to === 'banished') banished = true;
    },
    done: () => returned.length >= 2,
  });
  assert.equal(banished, false);
  assert.deepEqual(returned, [3, 5]);
});

test('CPU chooses the beneficial Arcana Force coin outcome when Light Barrier makes the call strategic', async () => {
  for (const difficulty of ['easy', 'normal', 'hard', 'expert'] as const) {
    const coinResponses: OcgResponse[] = [];
    const d = await duel({
      setup: { opponentHand: [id('Light Barrier'), id('Arcana Force IV - The Emperor')] },
      cpuDeck: 'Blue-Eyes White Dragon',
      turns: 1,
      first: 1,
      difficulty,
      onResponse: (message, response) => {
        if (message.type === M.SELECT_OPTION && message.options.length === 2
          && message.options.includes(60n) && message.options.includes(61n) && response) {
          coinResponses.push(response);
        }
      },
      done: () => coinResponses.length > 0,
    });
    assert.deepEqual(coinResponses, [{ type: R.SELECT_OPTION, index: 0 }],
      `${difficulty} must choose Heads: Arcana Force IV - The Emperor gains ATK instead of losing it`);
    assert.equal(d.players[1].f?.def.name, 'Light Barrier',
      'the real pinned OCGCore duel must have activated the official Field Spell before the summon');
    assert.ok(d.players[1].m.some(card => card?.def.name === 'Arcana Force IV - The Emperor'),
      'the official Arcana Force monster must be summoned in the same real Core scenario');
  }
});

test('CPU accepts a beneficial official Prank-Kids Place Deck search in SELECT_YESNO', async () => {
  const yesNoResponses: boolean[] = [];
  const d = await duel({
    setup: { opponentHand: [id('Prank-Kids Place')] },
    cpuDeck: 'Prank-Kids Dropsies',
    turns: 1,
    first: 1,
    difficulty: 'expert',
    onResponse: (message, response) => {
      if (message.type === M.SELECT_YESNO && response?.type === R.SELECT_YESNO) {
        yesNoResponses.push(response.yes);
      }
    },
    done: () => yesNoResponses.length > 0,
  });
  assert.deepEqual(yesNoResponses, [true],
    'the CPU should accept the official field spell effect that adds a Prank-Kids monster from its Deck');
  assert.ok(d.players[1].hand.some(card => card.def.name === 'Prank-Kids Dropsies'),
    'OCGCore must resolve the search and move the chosen original card to the CPU hand');
});

test('SELECT_EFFECTYN ranks a recognized effect description using the same contextual scorer', async () => {
  const { OcgDuel } = await import('../../src/ocgcore/duel');
  const code = cardCatalog(bundle).codeFor(id('Prank-Kids Place'));
  const d = new OcgDuel(
    [deckOf('Blue-Eyes White Dragon'), deckOf('Prank-Kids Dropsies')],
    ['You', 'CPU'], null, () => {}, 8000, 0, 0, undefined, ['normal', 'expert'],
  );
  const internal = d as unknown as {
    answer: (message: OcgMessage & { player: number }) => Promise<OcgResponse | undefined>;
    session?: { describe: (id: bigint) => string | undefined };
  };
  internal.session = {
    describe: () => 'You can add 1 "Prank-Kids" monster from your Deck to your hand.',
  };
  const message = {
    type: M.SELECT_EFFECTYN, player: 1, code, description: 1n,
  } as unknown as OcgMessage & { player: number };
  const response = await internal.answer(message);
  assert.deepEqual(response, { type: R.SELECT_EFFECTYN, yes: true },
    'the adapter should use the recognized Deck-to-hand description for SELECT_EFFECTYN');
});

test('The CPU springs Sakuretsu Armor on your attack', async () => {
  const destroyed: string[] = [];
  await duel({
    // your Blue-Eyes outclasses the CPU's Battle Ox, so the CPU keeps it home and you attack on turn 3
    setup: { monsters: [id('Blue-Eyes White Dragon')], opponentMonsters: [id('Battle Ox')], opponentTraps: [id('Sakuretsu Armor')] },
    cpuDeck: 'Blue-Eyes White Dragon', turns: 3,
    you: (prompt, d) => {
      if (prompt.t !== 'main' || d.turn !== 3) return;
      return prompt.actions.find(action => action.a === 'attack') ?? prompt.actions.find(action => action.a === 'phase' && action.to === 'BP');
    },
    onEvent: event => { if (event.t === 'destroy' && event.by === 'effect') destroyed.push(event.card.def.name); },
    done: () => destroyed.length > 0,
  });
  assert.deepEqual(destroyed, ['Blue-Eyes White Dragon']);
});

test('The CPU puts Mask of the Accursed on your monster, not its own', async () => {
  const equipped: number[] = [];
  await duel({
    setup: { monsters: [id('Battle Ox')], opponentMonsters: [id('Dark Elf')] }, cpuDeck: 'Mask of the Accursed', turns: 6,
    onEvent: event => { if (event.t === 'equip') equipped.push(event.target.ctrl); },
    done: () => equipped.length > 0,
  });
  assert.deepEqual(equipped, [0]);
});

test('The CPU does not activate a second Toon World', async () => {
  const activations: number[] = [];
  await duel({
    setup: {}, cpuDeck: 'Toon World', turns: 6,
    onEvent: (event, d) => { if (event.t === 'activate' && event.card.def.name === 'Toon World') activations.push(d.turn); },
  });
  assert.equal(activations.length, 1);
});

test('The CPU keeps Exodia pieces in its hand without Exodia Necross', async () => {
  const played: string[] = [];
  await duel({
    setup: {}, cpuDeck: 'Left Arm of the Forbidden One', turns: 6,
    onEvent: event => { if ((event.t === 'summon' || event.t === 'set') && event.card.ctrl === 1) played.push(event.card.def.name); },
  });
  assert.deepEqual(played, []);
});

test('The CPU stops paying for Messenger of Peace before its LP run low', async () => {
  let lowest = Infinity;
  const d = await duel({
    setup: {}, cpuDeck: 'Messenger of Peace', turns: 10, lp: 1250,
    onEvent: (_event, duel) => { lowest = Math.min(lowest, duel.players[1].lp); },
  });
  assert.ok(lowest > 1000, `CPU LP fell to ${lowest}`);
  assert.ok(d.players[1].gy.some(card => card.def.name === 'Messenger of Peace'), 'Messenger of Peace was let go');
});


test('ordinary CPU answer path ranks SELECT_UNSELECT_CARD only for identified summon materials', async () => {
  const { OcgDuel } = await import('../../src/ocgcore/duel');
  const respond = async (
    message: OcgMessage & { player: number },
    effectText?: string,
  ): Promise<OcgResponse | undefined> => {
    const duel = new OcgDuel(
      [{ main: [], extra: [] }, { main: [], extra: [] }],
      ['You', 'CPU'], null, () => {}, 8000, 0, 0, () => {}, ['normal', 'expert'],
    );
    const internal = duel as unknown as {
      answer: (prompt: OcgMessage & { player: number }) => Promise<OcgResponse | undefined>;
      cpuEffect?: { name: string; text: string };
    };
    if (effectText) internal.cpuEffect = { name: 'Test summon effect', text: effectText };
    return internal.answer(message);
  };

  const unselectGroup = {
    type: M.SELECT_UNSELECT_CARD,
    player: 1,
    select_cards: [
      { code: 1, controller: 1, location: L.MZONE, sequence: 0 },
      { code: 1, controller: 1, location: L.GRAVE, sequence: 0 },
    ],
    unselect_cards: [],
    can_finish: false,
    can_cancel: false,
  } as unknown as OcgMessage & { player: number };

  // The prompt shape alone does not prove this is a material choice; preserve Core's first legal candidate.
  const genericResponse = await respond(unselectGroup);
  assert.deepEqual(genericResponse, { type: R.SELECT_UNSELECT_CARD, index: 0 });
  assert.equal(validResponseFor(unselectGroup, genericResponse ?? null), true);

  const fusionMaterialText =
    'Fusion Summon 1 Fusion Monster from your Extra Deck, using monsters from your hand or field as Fusion Materials.';
  const materialResponse = await respond(unselectGroup, fusionMaterialText);
  assert.deepEqual(materialResponse, { type: R.SELECT_UNSELECT_CARD, index: 1 },
    'rank the lower-opportunity-cost candidate only with explicit summon-material context');
  assert.equal(validResponseFor(unselectGroup, materialResponse ?? null), true);

  const opponentMaterialGroup = {
    ...unselectGroup,
    select_cards: [
      { code: 1, controller: 1, location: L.MZONE, sequence: 0 },
      { code: 1, controller: 0, location: L.MZONE, sequence: 1 },
      { code: 1, controller: 1, location: L.GRAVE, sequence: 0 },
    ],
  } as unknown as OcgMessage & { player: number };
  const opponentMaterialResponse = await respond(opponentMaterialGroup, fusionMaterialText);
  assert.deepEqual(opponentMaterialResponse, { type: R.SELECT_UNSELECT_CARD, index: 1 },
    'prefer an opponent resource only when the active effect explicitly identifies material selection');
  assert.equal(validResponseFor(opponentMaterialGroup, opponentMaterialResponse ?? null), true);

  const genericTargetResponse = await respond(
    opponentMaterialGroup,
    'Target 1 card on the field; destroy it.',
  );
  assert.deepEqual(genericTargetResponse, { type: R.SELECT_UNSELECT_CARD, index: 0 },
    'a target/removal effect must not be mistaken for a material procedure');
  assert.equal(validResponseFor(opponentMaterialGroup, genericTargetResponse ?? null), true);

  const finishableGroup = { ...unselectGroup, can_finish: true };
  const finishResponse = await respond(finishableGroup);
  assert.deepEqual(finishResponse, { type: R.SELECT_UNSELECT_CARD, index: null });
  assert.equal(validResponseFor(finishableGroup, finishResponse ?? null), true,
    'once Core permits finishing, confirm rather than consuming an extra card');
});

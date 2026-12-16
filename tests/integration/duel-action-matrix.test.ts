import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore from 'ocgcore-wasm';
import type { DebugSetup } from '../../src/engine/debug';
import { CARDS } from '../../src/ocgcore/catalog';
import type { Bundle } from '../../src/ocgcore/data';
import { OcgDuel, SURRENDER } from '../../src/ocgcore/duel';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));

function cardId(name: string): string {
  const card = CARDS.find(candidate => candidate.name === name);
  assert.ok(card, `The card catalog must contain ${name}`);
  return card.id;
}

type Ask = (prompt: any, duel: any) => Promise<any>;
type EventHandler = (event: any) => void;

async function playFixture(
  setup: DebugSetup,
  ask: Ask,
  onEvent: EventHandler = () => {},
  first: 0 | 1 = 0,
  deckCard = 'Blue-Eyes White Dragon',
) {
  const core = await createCore({ sync: true });
  const deck = { main: Array(20).fill(cardId(deckCard)), extra: [] };
  const duel = new OcgDuel([deck, deck], ['You', 'CPU'], ask, onEvent, 8000, 0, 0);
  try {
    await duel.run(core, readBundle(), setup, first, {
      seed: ['20261216', '101', '202', '303'],
      exchange: async (_message, _local, answer) => answer(),
    });
    return duel;
  } catch (error) {
    duel.stop();
    throw error;
  }
}

const emptySetup = (): DebugSetup => ({
  hand: [], monsters: [], traps: [], opponentMonsters: [], extra: [],
});

test('a real Spell activation draws two cards and sends Pot of Greed to the Graveyard', { timeout: 20000 }, async () => {
  const pot = cardId('Pot of Greed');
  let activated = false;
  let drawsAfterActivation = 0;
  const duel = await playFixture({ ...emptySetup(), hand: [pot] }, async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find((item: any) => item.a === 'act' && item.card.def.name === 'Pot of Greed');
      if (action) { activated = true; return action; }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'zones') return Array.from({ length: prompt.count }, (_value, index) => index);
    throw new Error(`Unexpected prompt during Pot of Greed: ${JSON.stringify(prompt)}`);
  }, event => {
    if (event.t === 'activate' && event.card.def.name === 'Pot of Greed') drawsAfterActivation = 0;
    else if (event.t === 'draw' && drawsAfterActivation >= 0 && activated) drawsAfterActivation++;
  });
  try {
    assert.ok(activated, 'Pot of Greed must be offered as a legal Spell activation');
    assert.equal(drawsAfterActivation, 2, 'the effect must draw exactly two cards after activation');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Pot of Greed'));
  } finally { duel.stop(); }
});

test('a player selects a real attack against an opposing monster', { timeout: 30000 }, async () => {
  const battleOx = cardId('Battle Ox');
  const marshmallon = cardId('Marshmallon');
  let enteredBattlePhase = false;
  let attackChosen = false;
  const duel = await playFixture({
    // Debug setup arrays are engine player 0/1. With engineFirst=1, swap the sides
    // so the human controls Battle Ox and CPU controls the battle-indestructible target.
    ...emptySetup(), monsters: [marshmallon], opponentMonsters: [battleOx],
  }, async (prompt, state) => {
    if (prompt.t === 'main') {
      const attack = prompt.actions.find((item: any) => item.a === 'attack'
        && item.card.def.name === 'Battle Ox' && item.target?.def.name === 'Marshmallon');
      if (attack) { attackChosen = true; return attack; }
      if (attackChosen) return SURRENDER;
      const battle = prompt.actions.find((item: any) => item.a === 'phase' && item.to === 'BP');
      if (battle) { enteredBattlePhase = true; return battle; }
      throw new Error('No legal player attack/phase action was offered: ' + JSON.stringify({
        turn: state.turn, phase: prompt.phase,
        actions: prompt.actions.map((item: any) => ({
          action: item.a, card: item.card?.def?.name, target: item.target?.def?.name ?? null, to: item.to,
        })),
        ownMonsters: state.players[0].m.map((card: any) => card && ({
          name: card.def.name, zone: card.zone, faceUp: card.faceUp, position: card.pos, controller: card.ctrl,
        })),
        opposingMonsters: state.players[1].m.map((card: any) => card && ({
          name: card.def.name, zone: card.zone, faceUp: card.faceUp, position: card.pos, controller: card.ctrl,
        })),
        opposingGraveyard: state.players[1].gy.map((card: any) => card.def.name),
        opposingBanished: state.players[1].banished.map((card: any) => card.def.name),
        opposingHand: state.players[1].hand.map((card: any) => card.def.name),
        localTurnPlayer: state.tp,
      }));
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const target = prompt.cards.find((card: any) => card.def.name === 'Marshmallon');
      if (target) return [target];
      throw new Error('The OCGCore attack target prompt did not include Marshmallon.');
    }
    throw new Error(`Unexpected prompt during the player attack: ${prompt.t}`);
  }, () => {}, 1);
  try {
    assert.ok(enteredBattlePhase, 'the player must enter a legal Battle Phase');
    assert.ok(attackChosen, 'the real OCGCore action list must offer the Battle Ox attack');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Marshmallon'),
      'the battle-indestructible target must remain on the opposing Monster Zone');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Battle Ox'),
      'the attacking monster must remain on the player Monster Zone');
  } finally { duel.stop(); }
});

test('a set Trap responds to an opposing attack and destroys the attacking monster', { timeout: 20000 }, async () => {
  const mirrorForce = cardId('Mirror Force');
  const battleOx = cardId('Battle Ox');
  let activated = false;
  const destroyed: string[] = [];
  const duel = await playFixture({
    ...emptySetup(), traps: [mirrorForce], opponentMonsters: [battleOx],
  }, async prompt => {
    if (prompt.t === 'main') {
      return prompt.actions.find((item: any) => item.a === 'phase' && item.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      const trap = prompt.actions.find((item: any) => item.a === 'act' && item.card.def.name === 'Mirror Force');
      if (trap) { activated = true; return trap; }
      return null;
    }
    if (prompt.t === 'select') {
      const attacker = prompt.cards.find((card: any) => card.def.name === 'Battle Ox');
      // Some OCGCore SELECT_CARD prompts are unrelated to Mirror Force; leave those to the core's
      // legal optional/empty selection, then choose Battle Ox when it appears as the trap target.
      return attacker ? [attacker] : [];
    }
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone: any, index: number) => index);
    throw new Error(`Unexpected prompt during Mirror Force: ${prompt.t}`);
  }, event => {
    if (event.t === 'destroy' && event.by === 'effect') destroyed.push(event.card.def.name);
  });
  try {
    assert.ok(activated, 'Mirror Force must be offered in the real attack response window');
    assert.ok(destroyed.includes("Battle Ox"), "the attacker destruction event must be projected");
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Battle Ox'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Mirror Force'));
  } finally { duel.stop(); }
});

test('Raigeki moves monsters to the Graveyard and Monster Reborn revives a chosen card', { timeout: 20000 }, async () => {
  const raigeki = cardId('Raigeki');
  const monsterReborn = cardId('Monster Reborn');
  const battleOx = cardId('Battle Ox');
  const feralImp = cardId('Feral Imp');
  let stage = 0;
  let selected = '';
  const duel = await playFixture({
    ...emptySetup(), hand: [raigeki, monsterReborn], opponentMonsters: [battleOx, feralImp],
  }, async prompt => {
    if (prompt.t === 'main') {
      if (stage >= 2) return SURRENDER;
      const name = stage === 0 ? 'Raigeki' : 'Monster Reborn';
      const action = prompt.actions.find((item: any) => item.a === 'act' && item.card.def.name === name);
      if (action) { stage++; return action; }
      return prompt.actions.find((item: any) => item.a === 'phase' && item.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const target = prompt.cards.find((card: any) => card.def.name === 'Battle Ox' && card.zone === 'gy');
      if (target) { selected = target.def.name; return [target]; }
      throw new Error('Monster Reborn did not offer Battle Ox from the Graveyard.');
    }
    if (prompt.t === 'zones') {
      assert.ok(prompt.zones.length >= prompt.count, 'Monster Reborn placement options: ' + JSON.stringify(prompt));
      return Array.from({ length: prompt.count }, (_value, index) => index);
    }
    if (prompt.t === 'position') return 'atk';
    throw new Error(`Unexpected prompt during Raigeki / Monster Reborn: ${prompt.t}`);
  });
  try {
    assert.equal(stage, 2, 'both real Spell activations must resolve');
    assert.equal(selected, 'Battle Ox');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Feral Imp'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Raigeki'));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Battle Ox'),
      'the selected Graveyard monster must return to the player\'s field');
  } finally { duel.stop(); }
});

test('a Level 8 monster is Tribute Summoned using two monsters, which go to the Graveyard', { timeout: 20000 }, async () => {
  const blueEyes = cardId('Blue-Eyes White Dragon');
  const battleOx = cardId('Battle Ox');
  const saggi = cardId('Saggi the Dark Clown');
  let summoned = false;
  let tributed: string[] = [];
  const duel = await playFixture({
    ...emptySetup(), hand: [blueEyes], monsters: [battleOx, saggi],
  }, async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find((item: any) => item.a === 'summon' && item.card.def.name === 'Blue-Eyes White Dragon');
      if (action) { summoned = true; return action; }
      return SURRENDER;
    }
    if (prompt.t === 'select') {
      const names = ['Battle Ox', 'Saggi the Dark Clown'];
      const picks = prompt.cards.filter((card: any) => names.includes(card.def.name));
      if (picks.length === 2) { tributed = picks.map((card: any) => card.def.name); return picks; }
      throw new Error('The Tribute Summon did not offer both required tribute monsters.');
    }
    if (prompt.t === 'zones') {
      assert.ok(prompt.zones.length >= prompt.count, 'Tribute Summon placement options: ' + JSON.stringify(prompt));
      return Array.from({ length: prompt.count }, (_value, index) => index);
    }
    if (prompt.t === 'position') return 'atk';
    if (prompt.t === 'chain') return null;
    throw new Error(`Unexpected prompt during Tribute Summon: ${prompt.t}`);
  });
  try {
    assert.ok(summoned, 'Blue-Eyes must be offered as a legal Tribute Summon');
    assert.deepEqual(tributed.sort(), ['Battle Ox', 'Saggi the Dark Clown'].sort());
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Battle Ox'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Saggi the Dark Clown'));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Blue-Eyes White Dragon'));
  } finally { duel.stop(); }
});

test('Polymerization uses both Fusion Materials and summons Flame Swordsman from the Extra Deck', { timeout: 20000 }, async () => {
  const polymerization = cardId('Polymerization');
  const flameManipulator = cardId('Flame Manipulator');
  const masaki = cardId('Masaki the Legendary Swordsman');
  const flameSwordsman = cardId('Flame Swordsman');
  const materials = ['Flame Manipulator', 'Masaki the Legendary Swordsman'];
  let activated = false;
  let fusionMonsterChosen = false;
  const selectedMaterials = new Set<string>();
  const duel = await playFixture({
    ...emptySetup(),
    hand: [polymerization, flameManipulator, masaki],
    extra: [flameSwordsman],
  }, async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find((item: any) => item.a === 'act' && item.card.def.name === 'Polymerization');
      if (action) { activated = true; return action; }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const fusionMonster = prompt.cards.find((card: any) => card.def.name === 'Flame Swordsman');
      if (fusionMonster && !fusionMonsterChosen) {
        fusionMonsterChosen = true;
        return [fusionMonster];
      }
      const marked = new Set((prompt.marked ?? []).map((card: any) => card.def.name));
      if (prompt.max > 1 || prompt.min > 1) {
        const picks = prompt.cards.filter((card: any) => materials.includes(card.def.name));
        assert.equal(picks.length, 2, 'both Fusion Materials must be offered together');
        selectedMaterials.clear();
        picks.forEach((card: any) => selectedMaterials.add(card.def.name));
        return picks;
      }
      const nextName = materials.find(name => !marked.has(name));
      if (nextName) {
        const next = prompt.cards.find((card: any) => card.def.name === nextName);
        assert.ok(next, `the next Fusion Material ${nextName} must remain selectable: ` + JSON.stringify({
          text: prompt.text, cards: prompt.cards.map((card: any) => card.def.name),
          marked: prompt.marked?.map((card: any) => card.def.name), finish: prompt.finish,
          min: prompt.min, max: prompt.max,
        }));
        selectedMaterials.add(nextName);
        return [next];
      }
      if (prompt.finish) return null;
      throw new Error('Fusion material selection stopped before both materials were selected.');
    }
    if (prompt.t === 'zones') {
      assert.ok(prompt.zones.length >= prompt.count, 'Fusion placement options: ' + JSON.stringify(prompt));
      return Array.from({ length: prompt.count }, (_value, index) => index);
    }
    if (prompt.t === 'position') return 'atk';
    throw new Error(`Unexpected prompt during Fusion Summon: ${prompt.t}`);
  });
  try {
    assert.ok(activated, 'Polymerization must be offered as a legal Spell activation');
    assert.ok(fusionMonsterChosen, 'the Fusion Monster must be selected from the real Extra Deck candidate list');
    assert.deepEqual([...selectedMaterials].sort(), [...materials].sort());
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Polymerization'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Flame Manipulator'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Masaki the Legendary Swordsman'));
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Flame Swordsman'),
      'the Fusion Monster must be summoned from the Extra Deck');
  } finally { duel.stop(); }
});

test('a face-up monster changes to Defense Position, a Set monster flips on a later turn', { timeout: 30000 }, async () => {
  const mysticalElf = cardId('Mystical Elf');
  const battleOx = cardId('Battle Ox');
  let positionChanged = false;
  let monsterSet = false;
  let observedFaceDown = false;
  let flipSummoned = false;
  const duel = await playFixture({
    ...emptySetup(), hand: [mysticalElf], monsters: [battleOx],
  }, async (prompt, state) => {
    if (monsterSet && !flipSummoned) {
      const elf = state.players[0].m.find((card: any) => card?.def.name === 'Mystical Elf');
      if (elf) observedFaceDown = elf.zone === 'mzone' && elf.faceUp === false;
    }
    if (prompt.t === 'main') {
      const change = prompt.actions.find((item: any) => item.a === 'pos' && item.card.def.name === 'Battle Ox');
      if (!positionChanged && change) { positionChanged = true; return change; }
      const set = prompt.actions.find((item: any) => item.a === 'mset' && item.card.def.name === 'Mystical Elf');
      if (!monsterSet && set) { monsterSet = true; return set; }
      if (state.turn >= 3 && !flipSummoned) {
        const flip = prompt.actions.find((item: any) => item.a === 'flip' && item.card.def.name === 'Mystical Elf');
        assert.ok(flip, 'the Set monster must become eligible for Flip Summon on a later turn');
        flipSummoned = true;
        return flip;
      }
      const end = prompt.actions.find((item: any) => item.a === 'phase' && item.to === 'EP');
      if (end) return end;
      if (flipSummoned) return SURRENDER;
      throw new Error(`No legal position, Set, Flip or End Phase action at turn ${state.turn}.`);
    }
    if (prompt.t === 'zones') {
      const index = prompt.zones.findIndex((zone: any) => zone.side === 0 && zone.zone === 'mzone');
      assert.ok(index >= 0);
      return [index];
    }
    if (prompt.t === 'position') return prompt.card.def.name === 'Battle Ox' ? 'def' : 'atk';
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      assert.ok(prompt.cards.length >= prompt.min, 'A required card-selection prompt must expose enough legal choices.');
      const picks = prompt.cards.slice(0, Math.max(prompt.min, 1)).slice(0, prompt.max);
      assert.ok(!prompt.validate || prompt.validate(picks), 'The selected cards must satisfy the engine-provided validator.');
      return picks;
    }
    throw new Error(`Unexpected prompt during position / Flip Summon test: ${JSON.stringify(prompt)}`);
  });
  try {
    assert.ok(positionChanged, 'the existing monster must change battle position');
    assert.ok(monsterSet, 'Mystical Elf must be Set face-down');
    assert.ok(observedFaceDown, 'the OCGCore projection must show Mystical Elf face-down before its Flip Summon');
    assert.ok(flipSummoned, 'Mystical Elf must be Flip Summoned on a later turn');
    const ox = duel.players[0].m.find(card => card?.def.name === 'Battle Ox');
    const elf = duel.players[0].m.find(card => card?.def.name === 'Mystical Elf');
    assert.equal(ox?.pos, 'def', 'Battle Ox must remain in face-up Defense Position');
    assert.equal(elf?.faceUp, true, 'Mystical Elf must be face-up after Flip Summon');
    assert.equal(elf?.pos, 'atk', 'Flip Summon must reveal the monster in Attack Position');
  } finally { duel.stop(); }
});

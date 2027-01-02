import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chooseCpuSelection, planCpuBattleSequence, shouldUseCpuBattleSequencePlanner, chooseCpuBattleTarget, chooseCpuUnselectGroupIndex, isCpuMaterialSelectionEffect, cpuCardIsBattleIndestructible, cpuBattleTargetWillBeDestroyed, cpuBattleOutcomeScore, chooseScoredCpuChoice, cpuScore, cpuDifficultyProfile, cpuAttackProbeScore, cpuTributeScore, cpuShouldConsiderChain, cpuFusionTargetScore, duelCpuDifficulties, selectedCpuEffect, isCpuMonsterResponse, isThreatNeutralizer, shouldCpuChainOnOpponentEffect, shouldAddOverdragonMaterial, shouldPreserveTimeWizard, shouldPreserveLifePointsForCost, cpuCanInspectSelectionCardIdentity, cpuChainContextBonus, cpuLifePointCost, cpuShouldChangePosition } from '../../src/ocgcore/cpuPolicy';

test('Four CPU profiles have distinct, deterministic strategic settings', () => {
  assert.equal(cpuDifficultyProfile('easy').scoreNoise, 0.75);
  assert.equal(cpuDifficultyProfile('normal').scoreNoise, 0.5);
  assert.equal(cpuDifficultyProfile('hard').scoreNoise, 0);
  assert.equal(cpuDifficultyProfile('expert').scoreNoise, 0);
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).chainDeclineChance),
    [0, 0, 0, 0],
    'no level should deliberately skip a legal optional response by random chance',
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).mainActionThreshold),
    [50, 50, 50, 50],
    'AIController uses this explicit Main Phase action floor to choose a move or pass safely',
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).chainThreshold),
    [100, 300, 500, 500],
    'chain thresholds remain active in the script-engine AIController',
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).counterTrapReserveThreshold),
    [0, 500, 1200, 1200],
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).counterTrapPenalty),
    [0, 150, 400, 400],
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).triggerThreshold),
    [0, 50, 150, 150],
  );
  assert.ok(cpuDifficultyProfile('expert').extraTributeCost > 0);
  assert.ok(cpuDifficultyProfile('expert').blindAttackProbePenalty > 0);
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).attackDepth),
    [1, 3, 5, 7],
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).attackCandidateBudget),
    [4, 8, 14, 20],
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).selectionSearchBudget),
    [1500, 3500, 7000, 12000],
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).selectionSlack),
    [0.08, 0.04, 0.01, 0],
  );
  assert.ok(cpuDifficultyProfile('easy').positionWeight < cpuDifficultyProfile('normal').positionWeight);
  assert.ok(cpuDifficultyProfile('normal').positionWeight < cpuDifficultyProfile('hard').positionWeight);
  assert.ok(cpuDifficultyProfile('hard').positionWeight < cpuDifficultyProfile('expert').positionWeight);
  assert.deepEqual(['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).opponentModelWeight), [0.2, 0.5, 0.75, 1.2]);
  assert.equal(cpuDifficultyProfile('easy').chainDeclineChance, 0);
  assert.equal(cpuDifficultyProfile('normal').chainDeclineChance, 0);
  assert.equal(cpuDifficultyProfile('hard').chainDeclineChance, 0);
  assert.equal(cpuDifficultyProfile('expert').chainDeclineChance, 0);
  assert.equal(cpuDifficultyProfile('easy').ocgChainMinimumScore, 0);
  assert.equal(cpuDifficultyProfile('normal').ocgChainMinimumScore, 10);
  assert.equal(cpuDifficultyProfile('hard').ocgChainMinimumScore, 20);
  assert.equal(cpuDifficultyProfile('expert').ocgChainMinimumScore, 20);
  assert.ok(cpuDifficultyProfile('expert').ocgChainMinimumScore <= cpuDifficultyProfile('hard').ocgChainMinimumScore,
    'Expert chain eligibility must include every score floor Hard accepts');
  assert.equal(cpuScore(500, 'expert', () => { throw new Error('Expert must not consume random noise.'); }), 500);
});

test('position changes require a visible tactical benefit at every CPU difficulty', () => {
  assert.equal(cpuShouldChangePosition(true, 'attack', 1800, 2400, 2200, false), true,
    'move to defense when a stronger face-up attacker threatens and the defense value is higher');
  assert.equal(cpuShouldChangePosition(true, 'attack', 1800, 2400, 1700, false), false,
    'do not switch to defense without a stronger visible attacker');
  assert.equal(cpuShouldChangePosition(true, 'attack', 1800, 1700, 2200, false), false,
    'do not switch to a weaker defense value');
  assert.equal(cpuShouldChangePosition(true, 'defense', 2400, 1800, 2200, true), true,
    'switch to attack only when the visible battle is favorable');
  assert.equal(cpuShouldChangePosition(true, 'defense', 1800, 2400, 2200, false), false,
    'a high-ATK monster must not switch to attack when it cannot win a visible battle');
  assert.equal(cpuShouldChangePosition(false, 'defense', 2400, 1800, 1000, true), false,
    'a facedown monster is not treated as a known face-up attacker');
});

test('CPU chain LP cost parser handles fixed and half-LP text deterministically', () => {
  assert.equal(cpuLifePointCost('Pay 1000 LP to activate this effect.', 8000), 1000);
  assert.equal(cpuLifePointCost('Once per turn, you can pay 500 LP.', 8000), 500);
  assert.equal(cpuLifePointCost('Pay half your LP.', 8000), 4000);
  assert.equal(cpuLifePointCost('Pay half your LP.', 8001), 4001);
  assert.equal(cpuLifePointCost('Pay half your LP.', Number.NaN), 0);
  assert.equal(cpuLifePointCost('Gain 1000 LP.', 8000), 0);
  assert.equal(cpuLifePointCost('Pay 100000 LP.', 8000), 0);
  assert.equal(cpuLifePointCost('', 8000), 0);
});

test('chain scoring values only public threats and the CPU\'s own resource context', () => {
  const base = {
    negatesMaterialEffect: true,
    negatesIncomingActivation: false,
    removesIncomingSource: false,
    incomingSourceKind: 'other',
    incomingSourceImpact: 0,
    removesVisibleMonster: true,
    opponentFaceUpMonsters: 2,
    strongestOpponentAttack: 3000,
    removesSpellTrap: true,
    opponentBackrowCount: 1,
    drawsOrSearches: true,
    ownHandCount: 1,
    specialSummons: true,
    ownFreeMonsterZones: 2,
    ownLifePoints: 8000,
    lifePointCost: 0,
  } as const;
  const easy = cpuChainContextBonus(base, 'easy');
  const normal = cpuChainContextBonus(base, 'normal');
  const hard = cpuChainContextBonus(base, 'hard');
  const expert = cpuChainContextBonus(base, 'expert');
  assert.ok(easy < normal && normal < hard && hard < expert,
    'the stronger levels should value the same visible tactical opportunity more accurately');

  const linkedSource = cpuChainContextBonus({
    ...base,
    negatesIncomingActivation: true,
    removesIncomingSource: true,
    incomingSourceKind: 'spell',
    incomingSourceImpact: 42,
  }, 'expert');
  const unrelatedWindow = cpuChainContextBonus({
    ...base,
    negatesIncomingActivation: false,
    removesIncomingSource: false,
    incomingSourceKind: 'other',
    incomingSourceImpact: 0,
  }, 'expert');
  assert.ok(linkedSource > unrelatedWindow,
    'a negation or removal matching the active public Spell/Trap link must receive specific value');

  const weakSource = cpuChainContextBonus({
    ...base,
    negatesIncomingActivation: true,
    removesIncomingSource: false,
    incomingSourceKind: 'spell',
    incomingSourceImpact: 8,
  }, 'expert');
  assert.ok(linkedSource > weakSource,
    'a high-impact activation must be worth more to negate than an unimportant chain source');

  const noThreat = cpuChainContextBonus({
    ...base, negatesMaterialEffect: false, removesVisibleMonster: false,
    opponentFaceUpMonsters: 0, strongestOpponentAttack: 0,
    removesSpellTrap: false, opponentBackrowCount: 0,
  }, 'expert');
  assert.ok(noThreat < expert, 'removal/negation value must depend on visible opposing resources');

  const emptyBoard = cpuChainContextBonus({ ...base, specialSummons: true, ownFreeMonsterZones: 0 }, 'expert');
  assert.ok(emptyBoard < expert, 'a summon effect loses value when no Monster Zone is available');

  const pressuredHand = cpuChainContextBonus({ ...base, drawsOrSearches: true, ownHandCount: 1 }, 'expert');
  const fullHand = cpuChainContextBonus({ ...base, drawsOrSearches: true, ownHandCount: 6 }, 'expert');
  assert.ok(pressuredHand > fullHand, 'draw value must fall when the CPU already has a full hand');

  const lifeSafe = cpuChainContextBonus({ ...base, lifePointCost: 0 }, 'expert');
  const lifeDanger = cpuChainContextBonus({ ...base, lifePointCost: 7000, ownLifePoints: 7500 }, 'expert');
  assert.ok(lifeSafe > lifeDanger, 'chain scoring must preserve the CPU LP floor for costs');
});

test('Expert uses a weaker attacker to probe a facedown defender when possible', () => {
  const base = 100;
  assert.equal(Math.round(cpuAttackProbeScore(base, 3000, 1700, false, 'hard')), -485);
  assert.equal(cpuAttackProbeScore(base, 3000, 1700, true, 'expert'), base,
    'known face-up defenders do not trigger hidden-card probing');
  assert.ok(cpuAttackProbeScore(base, 3000, 1700, false, 'expert')
    < cpuAttackProbeScore(base, 3000, 1700, false, 'hard'),
    'Expert applies a stronger penalty than Hard when probing an unknown defender');
  assert.equal(cpuAttackProbeScore(base, 3000, 3000, false, 'expert'), base,
    'no weaker face-up attacker means no artificial penalty');
});

test('Expert conserves tribute resources and optional chain responses by profile threshold', () => {
  assert.equal(cpuTributeScore(20, 2, 'hard'), 17);
  assert.equal(cpuTributeScore(20, 2, 'expert'), 15);
  assert.equal(cpuShouldConsiderChain(20, 'easy'), true);
  assert.equal(cpuShouldConsiderChain(20, 'normal'), true);
  assert.equal(cpuShouldConsiderChain(19, 'hard'), false);
  assert.equal(cpuShouldConsiderChain(20, 'hard'), true);
  assert.equal(cpuShouldConsiderChain(19, 'expert'), false);
  assert.equal(cpuShouldConsiderChain(20, 'expert'), true);
});

test('Hard keeps the strongest legal scored response', () => {
  const result = chooseScoredCpuChoice([
    { score: 500, value: 'best' }, { score: 0, value: 'weaker' },
  ], 'hard', () => 0);
  assert.equal(result, 'best');
});

test('Easy retains bounded near-tie variation while Normal has less noise', () => {
  const normal = cpuScore(500, 'normal', () => 0);
  const easy = cpuScore(500, 'easy', () => 0);
  assert.equal(normal, 499.5);
  assert.equal(easy, 499.25);
});

test('Easy only varies near-tied choices and never invents a response', () => {
  const values = [0, 1];
  let index = 0;
  const picked = chooseScoredCpuChoice([
    { score: 500, value: 'best' }, { score: 499, value: 'near-tie' },
  ], 'easy', () => values[index++ % values.length]);
  assert.equal(picked, 'near-tie');
  assert.ok(['best', 'near-tie'].includes(picked!));
});

test('Easy selection chooses only a combination accepted by OCGCore validator', () => {
  const selection = {
    labels: ['a', 'b', 'c', 'd'],
    valid: (indices: number[]) => indices.length === 2 && indices.includes(3),
    response: (indices: number[]) => ({ indices }),
  };
  let state = 0;
  const response = chooseCpuSelection(selection, 'easy', () => ((state++ * 7) % 11) / 11);
  assert.ok(response);
  assert.equal(selection.valid(response.indices), true);
});

test('unscored ordered selections preserve Core order without consuming randomness at every level', () => {
  const selection = {
    labels: ['a', 'b', 'c', 'd'], ordered: true,
    valid: (indices: number[]) => indices.length === 4 && new Set(indices).size === 4 && indices.every(i => i >= 0 && i < 4),
    response: (indices: number[]) => indices,
  };
  for (const level of ['easy', 'normal', 'hard', 'expert'] as const) {
    const response = chooseCpuSelection(selection, level, () => {
      throw new Error('Unscored ordered prompts must not consume random noise.');
    });
    assert.deepEqual(response, [0, 1, 2, 3], level);
    assert.equal(selection.valid(response!), true, level);
  }
});

test('Normal, Hard and Expert keep the validator-backed shortest selection policy', () => {
  const selection = {
    labels: ['a', 'b', 'c'],
    valid: (indices: number[]) => indices.length === 2 && indices.includes(1),
    response: (indices: number[]) => indices,
  };
  assert.deepEqual(chooseCpuSelection(selection, 'normal', () => 0), [0, 1]);
  assert.deepEqual(chooseCpuSelection(selection, 'hard', () => 0), [0, 1]);
  assert.deepEqual(chooseCpuSelection(selection, 'expert', () => { throw new Error('Expert selection is deterministic.'); }), [0, 1]);
});


test('CPU selection scoring never inspects opponent hidden information', () => {
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: true, location: 'hand', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: false,
  }), true, 'the CPU may know its own hand');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: true, location: 'field', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: false,
  }), true, 'the CPU may know its own set card');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: false, location: 'field', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: false,
  }), false, 'an opponent facedown card must remain unknown');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: false, location: 'hand', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: false,
  }), false, 'an opponent hidden hand must remain unknown');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: false, location: 'hand', faceUp: false,
    opponentHandRevealed: true, publicDeckTop: false,
  }), true, 'a revealed hand may be evaluated');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: false, location: 'grave', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: false,
  }), true, 'graveyard identities are public');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: false, location: 'deck', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: false,
  }), false, 'a deck candidate is unknown unless Core made the top card public');
  assert.equal(cpuCanInspectSelectionCardIdentity({
    sameController: false, location: 'deck', faceUp: false,
    opponentHandRevealed: false, publicDeckTop: true,
  }), true, 'a publicly revealed Deck-top card may be evaluated');
});

test('all CPU levels rank legal card selections; Easy stays near the best while Expert is deterministic', () => {
  const values = [100, 98, 96, 10];
  const selection = {
    labels: ['best', 'near-best', 'good', 'bad'],
    minSize: 1,
    maxSize: 1,
    valid: (indices: number[]) => indices.length === 1,
    candidateScore: (index: number) => values[index]!,
    score: (indices: readonly number[]) => values[indices[0]!]!,
    response: (indices: number[]) => indices[0],
  };
  const easy = chooseCpuSelection(selection, 'easy', () => 0.999999);
  const normal = chooseCpuSelection(selection, 'normal', () => 0.999999);
  const hard = chooseCpuSelection(selection, 'hard', () => 0.999999);
  const expert = chooseCpuSelection(selection, 'expert', () => {
    throw new Error('Expert selection must not consume randomness.');
  });
  assert.equal(easy, 2, 'Easy may vary, but only within the high-value decision band');
  assert.equal(normal, 1, 'Normal uses a narrower near-optimal band than Easy');
  assert.equal(hard, 0, 'Hard selects the best-scoring legal choice');
  assert.equal(expert, 0, 'Expert deterministically selects the best-scoring legal choice');
});

test('scored subset search returns only validator-approved combinations and prefers resource value', () => {
  const values = [20, 50, 10, 90, 5];
  const selection = {
    labels: ['low', 'medium', 'lower', 'best', 'worst'],
    minSize: 2,
    maxSize: 2,
    candidateScore: (index: number) => values[index]!,
    score: (indices: readonly number[]) => indices.reduce((sum, index) => sum + values[index]!, 0),
    valid: (indices: number[]) => indices.length === 2 && indices.includes(3),
    response: (indices: number[]) => indices,
  };
  const expected = [1, 3];
  assert.deepEqual(chooseCpuSelection(selection, 'expert', () => 0), expected);
  for (let seed = 1; seed <= 64; seed++) {
    let state = seed >>> 0;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 0x1_0000_0000;
    };
    const response = chooseCpuSelection(selection, 'easy', random);
    assert.ok(response);
    assert.equal(selection.valid(response), true, `seed ${seed} returned a Core-invalid subset`);
    assert.equal(response.length, 2);
    assert.ok(response.includes(3), `seed ${seed} omitted the mandatory tactical candidate`);
  }
});

test('local duels apply the selected difficulty only to the CPU seat', () => {
  assert.deepEqual(duelCpuDifficulties('easy'), ['normal', 'easy']);
  assert.deepEqual(duelCpuDifficulties('expert'), ['normal', 'expert']);
});

test('CPU-versus-CPU watch mode preserves each duelist’s suggested difficulty', () => {
  assert.deepEqual(duelCpuDifficulties('normal', ['hard', 'easy']), ['hard', 'easy']);
});


 
test('Time Wizard is preserved when coin-flip self-destruction outweighs the opposing field', () => {
  assert.equal(shouldPreserveTimeWizard(3500, 1700), true,
    'a Blue-Eyes plus Time Wizard should not risk itself and 1750 LP to destroy one weaker Battle Ox');
  assert.equal(shouldPreserveTimeWizard(500, 1700), false,
    'with only Time Wizard on our side, a stronger opposing monster can justify the risk');
  assert.equal(shouldPreserveTimeWizard(3500, 5250), true,
    'an exactly break-even expected-value trade should preserve the once-per-turn effect');
  assert.equal(shouldPreserveTimeWizard(3500, 5251), false,
    'a materially stronger opposing field can justify using the effect');
  assert.equal(shouldPreserveTimeWizard(-1, 9000), true,
    'invalid own-field estimates must fail safe by preserving the effect');
  assert.equal(shouldPreserveTimeWizard(3500, Number.NaN), true,
    'unknown opposing-field estimates must fail safe by preserving the effect');
});

test('CPU preserves its LP floor for fixed and half-LP activation costs', () => {
  assert.equal(shouldPreserveLifePointsForCost(1500, 500), true);
  assert.equal(shouldPreserveLifePointsForCost(2000, 500), false);
  assert.equal(shouldPreserveLifePointsForCost(1500, 0), false);
  assert.equal(shouldPreserveLifePointsForCost(500, 1000), true);

  const halfAt1500 = cpuLifePointCost('Pay half your LP.', 1500);
  assert.equal(halfAt1500, 750);
  assert.equal(shouldPreserveLifePointsForCost(1500, halfAt1500), true,
    'paying half of 1500 must preserve the 1000 LP reserve');

  const halfAt8000 = cpuLifePointCost('Pay half your LP.', 8000);
  assert.equal(halfAt8000, 4000);
  assert.equal(shouldPreserveLifePointsForCost(8000, halfAt8000), false,
    'paying half of 8000 leaves enough LP above the reserve');
});

test('selected CPU effect resolves the selected chain card and clears on pass', () => {
  const cards = ['first effect', 'second effect'];
  assert.equal(selectedCpuEffect(1, cards), 'second effect');
  assert.equal(selectedCpuEffect(null, cards), undefined);
  assert.equal(selectedCpuEffect(-1, cards), undefined);
  assert.equal(selectedCpuEffect(2, cards), undefined);
});

test('selected CPU effect rejects non-integer indexes', () => {
  assert.equal(selectedCpuEffect(0.5, ['effect']), undefined);
});


test('CPU chains non-negating removal only against a meaningful opponent threat', () => {
  const compulsory = {
    kind: 'trap', stype: 'normal',
    text: 'Target 1 monster on the field; return it to the hand.',
  };
  assert.equal(shouldCpuChainOnOpponentEffect(compulsory, 1, 0, 3000), true);
  assert.equal(shouldCpuChainOnOpponentEffect(compulsory, 1, 0, 1200), false);
  assert.equal(shouldCpuChainOnOpponentEffect(compulsory, 1, 1, 3000), false);

  const counter = { kind: 'trap', stype: 'counter', text: 'Negate the activation.' };
  assert.equal(shouldCpuChainOnOpponentEffect(counter, 1, 0, 0), true);

  const drawSpell = { kind: 'spell', text: 'Draw 2 cards.' };
  assert.equal(shouldCpuChainOnOpponentEffect(drawSpell, 1, 0, 3000), false);
  const bookOfMoon = {
    kind: 'spell', stype: 'quick',
    text: 'Target 1 face-up monster on the field; change it to face-down Defense Position.',
  };
  assert.equal(shouldCpuChainOnOpponentEffect(bookOfMoon, 1, 0, 3000), true,
    'a position change can neutralize a high-ATK opponent threat during the chain');
  assert.equal(isThreatNeutralizer(bookOfMoon), true,
    'Book of Moon is recognized as a position-based threat neutralizer');
  assert.equal(shouldCpuChainOnOpponentEffect(bookOfMoon, 1, 0, 1200), false,
    'do not spend the Quick-Play Spell on a low-threat board');
  assert.equal(shouldCpuChainOnOpponentEffect(bookOfMoon, 1, 1, 3000), false,
    'never chain to the CPU own link');
});

test('CPU recognizes Kuriboh-style monster effects during an opponent attack', () => {
  assert.equal(isCpuMonsterResponse({
    kind: 'monster',
    text: "Discard this card from your hand to make the damage inflicted by an opponent's monster 0. This effect must be activated during your opponent's Battle Phase.",
  }, 'attack'), true);
});

test('CPU does not treat ordinary monsters as chain responses or permit irrelevant windows', () => {
  const normal = { kind: 'monster', text: 'A normal monster with no effect.' };
  assert.equal(isCpuMonsterResponse(normal, 'attack'), false);
  assert.equal(isCpuMonsterResponse({ kind: 'monster', text: 'When this card is summoned, draw 1 card.' }, 'summon'), false);
  assert.equal(isCpuMonsterResponse({ kind: 'monster', text: 'During the End Phase, return this card to the hand.' }, 'end'), true);
});

test('Easy selection remains validator-safe across deterministic random seeds', () => {
  const selection = {
    labels: ['a', 'b', 'c', 'd', 'e', 'f'],
    valid: (indices: number[]) => indices.length === 2 && indices[0] + indices[1] >= 5,
    response: (indices: number[]) => ({ indices }),
  };
  for (let seed = 1; seed <= 64; seed++) {
    let state = seed >>> 0;
    const random = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 0x1_0000_0000;
    };
    const result = chooseCpuSelection(selection, 'easy', random);
    assert.ok(result, `seed ${seed} should produce a legal answer`);
    assert.equal(selection.valid(result.indices), true, `seed ${seed} returned an invalid selection`);
    assert.equal(new Set(result.indices).size, result.indices.length);
    assert.ok(result.indices.every(index => index >= 0 && index < selection.labels.length));
  }
});


test('Power Bond prefers the stronger Fusion target over a variable-ATK alternative', () => {
  const cyberTwin = {
    atk: 2800,
    text: 'This card can make a second attack during each Battle Phase.',
  };
  const chimeratechOverdragon = {
    atk: undefined,
    text: "This card's ATK becomes 800 times the number of Fusion Material monsters used for its Fusion Summon.",
  };
  assert.equal(cpuFusionTargetScore(cyberTwin, true, 3), 11200);
  assert.equal(cpuFusionTargetScore(chimeratechOverdragon, true, 3), 4800);
  assert.ok(cpuFusionTargetScore(cyberTwin, true, 3) > cpuFusionTargetScore(chimeratechOverdragon, true, 3));
});

 
test('Overdragon adds a Fusion Material only for another attack and a safe Power Bond LP total', () => {
  assert.equal(shouldAddOverdragonMaterial(4, 1, 5, 8000, true), true,
    'the fifth material unlocks an attack against the fifth opposing monster');
  assert.equal(shouldAddOverdragonMaterial(4, 1, 4, 8000, true), false,
    'do not pay another 800 LP-equivalent burn when no additional opposing monster can be attacked');
  assert.equal(shouldAddOverdragonMaterial(4, 1, 5, 5000, true), false,
    'Power Bond must leave the CPU above its 1000 LP safety floor after the projected 4000 damage');
  assert.equal(shouldAddOverdragonMaterial(4, 0, 5, 8000, true), false,
    'never select a material Core did not offer');
  assert.equal(shouldAddOverdragonMaterial(4, 1, 5, 8000, false), true,
    'without Power Bond there is no incremental burn cost');
});

test('four profiles use progressively deeper attack search and less random noise', () => {
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).attackDepth),
    [1, 3, 5, 7],
  );
  assert.deepEqual(
    ['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).attackCandidateBudget),
    [4, 8, 14, 20],
  );
  assert.equal(cpuDifficultyProfile('easy').scoreNoise, 0.75);
  assert.equal(cpuDifficultyProfile('normal').scoreNoise, 0.5);
  assert.equal(cpuDifficultyProfile('hard').scoreNoise, 0);
  assert.equal(cpuDifficultyProfile('expert').scoreNoise, 0);
  assert.ok(cpuDifficultyProfile('easy').positionWeight < cpuDifficultyProfile('normal').positionWeight);
  assert.ok(cpuDifficultyProfile('normal').positionWeight < cpuDifficultyProfile('hard').positionWeight);
  assert.ok(cpuDifficultyProfile('hard').positionWeight < cpuDifficultyProfile('expert').positionWeight);
  assert.ok(cpuDifficultyProfile('expert').synergyWeight > cpuDifficultyProfile('hard').synergyWeight);
  assert.ok(cpuDifficultyProfile('hard').futureWeight > cpuDifficultyProfile('normal').futureWeight);
  assert.deepEqual(['easy', 'normal', 'hard', 'expert'].map(level => cpuDifficultyProfile(level as any).opponentModelWeight), [0.2, 0.5, 0.75, 1.2]);
});

test('CPU follows the planned battle target when Core still offers it, even if another target scores higher alone', () => {
  const legalTargets = [
    { index: 0, targetUid: 101, score: 1800 },
    { index: 1, targetUid: 202, score: 400 },
  ];
  assert.deepEqual(chooseCpuBattleTarget(legalTargets, 202), legalTargets[1],
    'a lower immediate-value target may be required to preserve the planner\'s follow-up sequence');
});

test('CPU falls back to the best Core-legal target when the planned physical target is unavailable', () => {
  const legalTargets = [
    { index: 0, targetUid: 101, score: 1800 },
    { index: 2, targetUid: 303, score: 900 },
  ];
  assert.deepEqual(chooseCpuBattleTarget(legalTargets, 202), legalTargets[0]);
  assert.equal(chooseCpuBattleTarget([], 202), undefined);
  assert.equal(chooseCpuBattleTarget([
    { index: -1, targetUid: 404, score: 5000 },
    { index: 1, targetUid: 505, score: Number.NaN },
  ], 404), undefined, 'invalid candidates cannot be promoted over Core-validated options');
});

test('sequence planning activates for two unrestricted attackers but stays off for restricted boards', () => {
  assert.equal(shouldUseCpuBattleSequencePlanner(0, false), false);
  assert.equal(shouldUseCpuBattleSequencePlanner(1, false), false,
    'a single attacker has no follow-up ordering decision');
  assert.equal(shouldUseCpuBattleSequencePlanner(2, false), true,
    'two attackers are enough for a meaningful multi-step sequence');
  assert.equal(shouldUseCpuBattleSequencePlanner(5, false), true);
  assert.equal(shouldUseCpuBattleSequencePlanner(2, true), false,
    'visible must-attack/cannot-attack restrictions keep the conservative Core-driven path');
  assert.equal(shouldUseCpuBattleSequencePlanner(Number.NaN, false), false);
});

test('Expert battle planner considers follow-up attacks instead of ranking one move in isolation', () => {
  const plan = planCpuBattleSequence([
    { attacker: 0, target: 0, score: 100, removesTarget: true },
    { attacker: 0, target: 1, score: 60, removesTarget: false },
    { attacker: 1, target: 0, score: 120, removesTarget: false },
    { attacker: 1, target: 1, score: 20, removesTarget: true },
  ], 'expert');
  assert.deepEqual(plan.slice(0, 2).map(option => [option.attacker, option.target]), [[1, 0], [0, 0]]);
  assert.equal(new Set(plan.map(option => option.attacker)).size, plan.length,
    'one monster cannot be scheduled to attack twice in one Battle Phase');
});

test('battle planner never invents an attacker or a target', () => {
  const options = [{ attacker: 2, target: 1, score: 4, removesTarget: true }];
  assert.deepEqual(planCpuBattleSequence(options, 'expert'), options);
});


test('SELECT_UNSELECT group ranking picks the lowest opportunity cost from the current Core list', () => {
  assert.equal(chooseCpuUnselectGroupIndex([275, 40.5]), 1,
    'preserve an on-field resource when a lower-cost Graveyard candidate is offered');
  assert.equal(chooseCpuUnselectGroupIndex([-463, 40.5]), 0,
    'prefer consuming the opponent resource when Core makes it a legal material');
  assert.equal(chooseCpuUnselectGroupIndex([40, 40]), 0,
    'equal opportunity costs preserve the stable Core candidate order');
  assert.equal(chooseCpuUnselectGroupIndex([Number.NaN, Number.POSITIVE_INFINITY, 12]), 2,
    'non-finite scores are ignored rather than promoted');
  assert.equal(chooseCpuUnselectGroupIndex([Number.NaN, Number.NEGATIVE_INFINITY]), undefined);
  assert.equal(chooseCpuUnselectGroupIndex([]), undefined);
});


test('SELECT_UNSELECT_CARD resource ranking requires explicit active summon-material context', () => {
  assert.equal(isCpuMaterialSelectionEffect(
    'Fusion Summon 1 Fusion Monster from your Extra Deck, using monsters from your hand or field as Fusion Materials.',
  ), true);
  assert.equal(isCpuMaterialSelectionEffect(
    'Ritual Summon 1 Ritual Monster by Tributing monsters from your hand or field.',
  ), true);
  assert.equal(isCpuMaterialSelectionEffect(
    'Synchro Summon using monsters as Synchro Materials.',
  ), true);
  assert.equal(isCpuMaterialSelectionEffect(
    'Target 1 card on the field; destroy it.',
  ), false);
  assert.equal(isCpuMaterialSelectionEffect(
    'Fusion Summon 1 Fusion Monster. Draw 1 card.',
  ), false, 'a summon mention without explicit material/tribute language is not enough');
  assert.equal(isCpuMaterialSelectionEffect(undefined), false);
});


test('battle planning does not claim a battle-indestructible target will be removed', () => {
  assert.equal(cpuCardIsBattleIndestructible({ text: 'Cannot be destroyed by battle.' }), true);
  assert.equal(cpuCardIsBattleIndestructible({ text: 'Normal monster.', rules: ['battleImmune'] }), true);
  assert.equal(cpuCardIsBattleIndestructible({ text: 'A normal effect monster.' }), false);

  const indestructibleAttackTarget = {
    faceUp: true, position: 'attack' as const, attack: 2500, defense: 2000, battleImmune: true,
  };
  assert.equal(cpuBattleTargetWillBeDestroyed(3000, indestructibleAttackTarget), false);
  assert.equal(cpuBattleOutcomeScore(3000, indestructibleAttackTarget), 500,
    'an attack-position target may still take battle damage, without a removal bonus');
  assert.equal(cpuBattleOutcomeScore(2500, indestructibleAttackTarget), -1000,
    'an equal-ATK clash destroys our attacker while the protected target survives');

  const indestructibleDefenseTarget = {
    faceUp: true, position: 'defense' as const, attack: 0, defense: 2400, battleImmune: true,
  };
  assert.equal(cpuBattleTargetWillBeDestroyed(3000, indestructibleDefenseTarget), false);
  assert.equal(cpuBattleOutcomeScore(3000, indestructibleDefenseTarget), 0,
    'without piercing, an indestructible Defense target is neither removed nor damaged');
  assert.equal(cpuBattleOutcomeScore(3000, indestructibleDefenseTarget, true), 600,
    'a piercing attacker may still deal battle damage');
  assert.equal(cpuBattleTargetWillBeDestroyed(3000, {
    ...indestructibleDefenseTarget, battleImmune: false,
  }), true);
  assert.equal(cpuBattleTargetWillBeDestroyed(4000, {
    faceUp: false, position: 'attack', attack: 0, defense: 0,
  }), false, 'facedown identities are not projected as known removals');
});

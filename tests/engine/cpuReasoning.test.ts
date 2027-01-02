import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildCpuDeckProfile,
  createCpuOpponentModel,
  observeCpuOpponentAction,
  forecastCpuOpponent,
  scoreCpuAction,
  evaluateCpuPosition,
  scoreCpuDeckSynergy,
  scoreCpuSummonTrigger,
  scoreCpuOpponentBackrowProbe,
} from '../../src/ocgcore/cpuReasoning';

test('deck fingerprint recognises the CPU list strategy without seeing opponent cards', () => {
  const profile = buildCpuDeckProfile([
    { name: 'Polymerization', text: 'Fusion Summon 1 Fusion Monster.', kind: 'spell' },
    { name: 'Cyber Twin Dragon', text: 'A Fusion Monster.', kind: 'monster', mtype: 'fusion' },
    { name: 'Monster Reborn', text: 'Target 1 monster in your Graveyard; Special Summon it.', kind: 'spell' },
    { name: 'Graceful Charity', text: 'Draw 3 cards, then discard 2 cards.', kind: 'spell' },
    { name: 'Cyber Dragon', text: 'Special Summon this card from your hand.', kind: 'monster' },
  ]);
  assert.ok(profile.fusion >= 2);
  assert.ok(profile.graveyard >= 1);
  assert.ok(profile.draw >= 1);
  assert.ok(profile.swarm >= 1);
  assert.equal(profile.cards, 5);
});

test('deck-aware scoring rewards synergy only when the CPU deck can support the line', () => {
  const fusionDeck = buildCpuDeckProfile([
    { name: 'Polymerization', text: 'Fusion Summon 1 Fusion Monster.', kind: 'spell' },
    { name: 'Cyber Twin Dragon', text: 'Fusion Monster', kind: 'monster', mtype: 'fusion' },
    { name: 'Cyber End Dragon', text: 'Fusion Monster', kind: 'monster', mtype: 'fusion' },
  ]);
  const fusionSpell = {
    name: 'Polymerization',
    text: 'Fusion Summon 1 Fusion Monster from your Extra Deck.',
    kind: 'spell',
  };
  const noFusionDeck = buildCpuDeckProfile([
    { name: 'Battle Ox', text: 'A normal monster.', kind: 'monster', mtype: 'normal' },
  ]);
  const state = {
    ownHand: 3,
    opposingMonsters: 1,
    ownGraveyard: 0,
    opposingLifePoints: 8000,
    ownLifePoints: 8000,
  };
  assert.ok(scoreCpuDeckSynergy(fusionSpell, fusionDeck, state)
    > scoreCpuDeckSynergy(fusionSpell, noFusionDeck, state));
});

test('strategic layers contribute more as difficulty rises', () => {
  const factors = { immediate: 10, position: 8, resources: 6, threat: 5, synergy: 10, risk: 2, future: 8 };
  const easy = scoreCpuAction(factors, 'easy');
  const normal = scoreCpuAction(factors, 'normal');
  const hard = scoreCpuAction(factors, 'hard');
  const expert = scoreCpuAction(factors, 'expert');
  assert.ok(easy < normal);
  assert.ok(normal < hard);
  assert.ok(hard < expert);
  assert.equal(scoreCpuAction({ immediate: 10 }, 'expert'), 10);
});

test('summon planning values only matching, useful on-summon effects', () => {
  const starter = {
    name: 'Deck Searcher',
    text: 'If this card is Normal Summoned: You can add 1 monster from your Deck to your hand.',
    kind: 'monster',
  };
  const extender = {
    name: 'Graveyard Extender',
    text: 'If this card is Special Summoned: You can Special Summon 1 monster from your Graveyard.',
    kind: 'monster',
  };
  const context = { ownHand: 2, freeMonsterZones: 3, opposingMonsters: 2, ownLifePoints: 8000 };
  assert.ok(scoreCpuSummonTrigger(starter, 'normal', context) > 0);
  assert.equal(scoreCpuSummonTrigger(starter, 'special', context), 0,
    'a Normal Summon-only trigger must not be credited to a Special Summon');
  assert.ok(scoreCpuSummonTrigger(extender, 'special', context) > 0);
  assert.equal(scoreCpuSummonTrigger(extender, 'normal', context), 0,
    'a Special Summon-only trigger must not be credited to a Normal Summon');
  assert.equal(scoreCpuSummonTrigger({ name: 'Vanilla', text: 'A normal monster.' }, 'normal', context), 0);
  assert.ok(scoreCpuSummonTrigger(starter, 'normal', { ...context, ownHand: 2 })
    > scoreCpuSummonTrigger(starter, 'normal', { ...context, ownHand: 6 }),
    'search value should fall as the hand fills');
  assert.equal(scoreCpuSummonTrigger(starter, 'normal', { ...context, freeMonsterZones: -1 }), 0,
    'invalid public context must not produce a strategy bonus');
});

test('position evaluation uses only visible aggregates and penalises a materially losing board', () => {
  const winning = evaluateCpuPosition({
    ownMonsters: 3, opposingMonsters: 1, ownAttack: 6500, opposingAttack: 1800,
    ownHand: 4, opposingHand: 2, ownBackrow: 2, opposingBackrow: 1,
    ownLifePoints: 8000, opposingLifePoints: 3000, ownGraveyard: 8, opposingGraveyard: 4,
  });
  const losing = evaluateCpuPosition({
    ownMonsters: 1, opposingMonsters: 4, ownAttack: 1000, opposingAttack: 7600,
    ownHand: 1, opposingHand: 5, ownBackrow: 0, opposingBackrow: 3,
    ownLifePoints: 2500, opposingLifePoints: 8000, ownGraveyard: 1, opposingGraveyard: 5,
  });
  assert.ok(winning > losing);
});


test('public opponent model learns aggression and interaction without hidden-card facts', () => {
  let passive = createCpuOpponentModel();
  let aggressive = createCpuOpponentModel();
  for (let i = 0; i < 8; i++) passive = observeCpuOpponentAction(passive, { action: 'summon', publicCardName: 'Battle Ox' });
  for (let i = 0; i < 4; i++) aggressive = observeCpuOpponentAction(aggressive, { action: 'attack', publicCardName: 'Blue-Eyes White Dragon' });
  for (let i = 0; i < 4; i++) aggressive = observeCpuOpponentAction(aggressive, { action: 'chain', removal: true, publicCardName: 'Mystical Space Typhoon' });
  const passiveForecast = forecastCpuOpponent(passive);
  const aggressiveForecast = forecastCpuOpponent(aggressive);
  assert.equal(aggressiveForecast.confidence, 1);
  assert.ok(aggressiveForecast.aggression > passiveForecast.aggression);
  assert.ok(aggressiveForecast.interaction > passiveForecast.interaction);
  assert.ok(Math.abs(aggressiveForecast.removal - 0.9) < 1e-9,
    'Beta smoothing avoids treating four observed removals as certainty');
  assert.ok(aggressiveForecast.knownPublicCards.includes('Mystical Space Typhoon'));
  assert.ok(!aggressiveForecast.knownPublicCards.includes('Face-down card'));
});

test('public-opponent forecast weight grows with CPU difficulty', () => {
  const factors = { immediate: 0, opponent: 4 };
  const values = (['easy', 'normal', 'hard', 'expert'] as const).map(level => scoreCpuAction(factors, level));
  assert.ok(values[0] < values[1] && values[1] < values[2] && values[2] < values[3]);
});


test('battle probing preserves a stronger attacker in proportion to observed removal risk and difficulty', () => {
  let model = createCpuOpponentModel();
  for (let i = 0; i < 4; i++) model = observeCpuOpponentAction(model, { action: 'attack' });
  for (let i = 0; i < 4; i++) model = observeCpuOpponentAction(model, {
    action: 'chain', removal: true, publicCardName: 'Mystical Space Typhoon',
  });
  const forecast = forecastCpuOpponent(model);
  const base = 2200;
  const values = (['easy', 'normal', 'hard', 'expert'] as const)
    .map(level => scoreCpuOpponentBackrowProbe(base, 2500, 1700, 1, forecast, level));
  assert.ok(values[0] > values[1] && values[1] > values[2] && values[2] > values[3],
    'higher levels should more strongly prefer a weaker probe before risking their strongest attacker');
  assert.equal(scoreCpuOpponentBackrowProbe(base, 2500, 1700, 0, forecast, 'expert'), base,
    'no facedown backrow means no hidden-interaction probe penalty');
  const noHistoryForecast = { ...forecast, confidence: 0 };
  assert.equal(scoreCpuOpponentBackrowProbe(base, 2500, 1700, 1, noHistoryForecast, 'expert'), base,
    'one observed action must not create false certainty');
  assert.equal(scoreCpuOpponentBackrowProbe(1_000_000, 2500, 1700, 2, forecast, 'expert'), 1_000_000,
    'a lethal direct attack must not be delayed for speculative backrow risk');
  assert.ok(scoreCpuOpponentBackrowProbe(base, 2500, 1700, 2, forecast, 'expert')
    < scoreCpuOpponentBackrowProbe(base, 2500, 1700, 1, forecast, 'expert'),
    'two facedown cards represent more exposure than one');
});

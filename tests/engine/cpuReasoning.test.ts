import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CARDS } from '../../src/ocgcore/catalog';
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
  scoreCpuOptionalEffectText,
  scoreCpuCoinCall,
} from '../../src/ocgcore/cpuReasoning';

test('optional effect scoring favours beneficial public outcomes and penalizes opponent gains', () => {
  const context = {
    ownHand: 1, ownDeck: 18, ownMonsters: 1, ownFreeMonsterZones: 4, ownGraveyard: 2,
    ownLifePoints: 8000, opponentLifePoints: 6000, opponentMonsters: 2, opponentBackrow: 1,
  };
  const search = scoreCpuOptionalEffectText(
    'You can add 1 monster from your Deck to your hand.', context, 'expert',
  );
  const opponentSearch = scoreCpuOptionalEffectText(
    'Your opponent adds 1 card from their Deck to their hand.', context, 'expert',
  );
  assert.ok(search !== undefined && search > 0, 'a live Deck-to-hand search should be valued');
  assert.ok(opponentSearch !== undefined && opponentSearch < 0, 'giving the opponent a search should be penalized');
  assert.ok(scoreCpuOptionalEffectText(
    'Your opponent searches their Deck and adds 1 card to their hand.', context, 'expert',
  )! < 0, 'searches/adds must be recognized as opponent advantage');
  const gracefulCharityText = 'Draw 3 cards from your Deck, then discard any 2 cards from your hand.';
  for (const difficulty of ['easy', 'normal', 'hard', 'expert'] as const) {
    const gracefulCharity = scoreCpuOptionalEffectText(
      gracefulCharityText, { ...context, ownHand: 0 }, difficulty,
    );
    assert.ok(gracefulCharity !== undefined && gracefulCharity > 0,
      `${difficulty} must account for Graceful Charity's three draws before its two-card discard`);
  }
  assert.equal(scoreCpuOptionalEffectText('Choose a card.', context, 'expert'), undefined,
    'unknown text must not be assigned a fabricated strategy score');
});


test('official opponent-burn wording is rewarded while self-damage is treated as risk', () => {
  const justDesserts = CARDS.find(card => card.name === 'Just Desserts');
  assert.ok(justDesserts, 'Just Desserts must be present in the bundled official card catalog');
  assert.match(justDesserts.text, /inflict.{0,100}damage.{0,80}your opponent/i,
    'the test must use the official opponent-damage wording, not a fabricated card effect');

  const context = {
    ownHand: 2, ownDeck: 18, ownMonsters: 1, ownFreeMonsterZones: 4, ownGraveyard: 1,
    ownLifePoints: 8000, opponentLifePoints: 6000, opponentMonsters: 2, opponentBackrow: 0,
  };
  for (const difficulty of ['easy', 'normal', 'hard', 'expert'] as const) {
    const burn = scoreCpuOptionalEffectText(justDesserts.text, context, difficulty);
    const selfDamage = scoreCpuOptionalEffectText('You take 500 damage.', context, difficulty);
    const emptyBoardBurn = scoreCpuOptionalEffectText(
      justDesserts.text, { ...context, opponentMonsters: 0 }, difficulty,
    );
    const oneMonsterBurn = scoreCpuOptionalEffectText(
      justDesserts.text, { ...context, opponentMonsters: 1 }, difficulty,
    );
    assert.ok(burn !== undefined && burn > 0,
      `${difficulty} must value Just Desserts as damage to the opponent`);
    assert.ok(selfDamage !== undefined && selfDamage < 0,
      `${difficulty} must penalize damage taken by the CPU`);
    assert.equal(emptyBoardBurn, 0,
      `${difficulty} must not value Just Desserts when the opponent controls no monsters`);
    assert.ok(oneMonsterBurn !== undefined && oneMonsterBurn > 0 && burn > oneMonsterBurn,
      `${difficulty} must scale Just Desserts with the publicly visible opposing monster count`);
  }
  assert.equal(scoreCpuOptionalEffectText('Inflict 500 damage.', context, 'expert'), undefined,
    'damage with no explicit target must remain unranked instead of guessing');
});

test('Arcana Force coin calls are strategic only when both official outcomes can be scored', () => {
  const context = {
    ownHand: 0, ownDeck: 18, ownMonsters: 1, ownFreeMonsterZones: 4, ownGraveyard: 0,
    ownLifePoints: 8000, opponentLifePoints: 8000, opponentMonsters: 1, opponentBackrow: 0,
  };
  const emperorText = 'If this card is Summoned: Toss a coin. ●Heads: All "Arcana Force" monsters you control gain 500 ATK. ●Tails: All "Arcana Force" monsters you control lose 500 ATK.';
  for (const difficulty of ['easy', 'normal', 'hard', 'expert'] as const) {
    const scores = scoreCpuCoinCall(emperorText, context, difficulty);
    assert.ok(scores && scores.heads > scores.tails,
      `${difficulty} should prefer the beneficial Heads outcome for Arcana Force IV - The Emperor`);
  }
  assert.equal(scoreCpuCoinCall('Toss a coin. ●Heads: Unknown. ●Tails: Also unknown.', context, 'expert'), undefined,
    'unrecognized or neutral outcomes must remain a seeded fair guess');
});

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

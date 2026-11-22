import assert from 'node:assert/strict';
import test from 'node:test';
import { CARDS } from '../../src/data/cards';
import { AIController } from '../../src/engine/ai';
import { Duel } from '../../src/engine/duel';
import { hasRitualMonsterTarget, isDeckSupportedByCardPool } from '../../src/engine/selftestValidation';

test('Ritual target validation accepts exact names and real Card predicates', () => {
  const duel = new Duel(
    [{ main: [], extra: [] }, { main: [], extra: [] }],
    ['Validator', 'Opponent'],
    [new AIController('normal', 0), new AIController('normal', 0)],
  );
  const ritualCards = CARDS
    .filter(card => card.kind === 'monster' && card.mtype === 'ritual')
    .map(card => duel.mkCard(card, 0, 'hand'));

  assert.equal(hasRitualMonsterTarget('Relinquished', ritualCards), true);
  assert.equal(hasRitualMonsterTarget('Definitely Not a Ritual Monster', ritualCards), false);
  assert.equal(hasRitualMonsterTarget(card => card.def.attr === 'DARK', ritualCards), true);
  assert.equal(hasRitualMonsterTarget(() => false, ritualCards), false);

  const contract = CARDS.find(card => card.name === 'Contract with the Abyss');
  const ritualOperation = contract?.effects?.flatMap(effect => effect.ops).find(operation => operation.op === 'ritual');
  assert.ok(ritualOperation && ritualOperation.op === 'ritual');
  assert.equal(hasRitualMonsterTarget(ritualOperation.name, ritualCards), true);
});

test('legacy CPU deck filtering excludes OCG-only identifiers without changing the source deck', () => {
  const source = { main: ['known', 'ocg_only'], extra: [] };
  const ids = new Set(['known']);
  assert.equal(isDeckSupportedByCardPool(source, ids), false);
  assert.deepEqual(source.main, ['known', 'ocg_only']);
  assert.equal(isDeckSupportedByCardPool({ main: ['known'], extra: [] }, ids), true);
});

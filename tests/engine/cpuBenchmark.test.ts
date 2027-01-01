import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CPU_BENCHMARK_DECK_MATCHUP_IDS,
  CPU_DIFFICULTY_LEVELS,
  bootstrapMeanInterval,
  cpuDifficultyPairs,
  mirroredCpuBenchmarkLegs,
} from '../../src/ocgcore/cpuBenchmark';

test('CPU benchmark covers sixteen disjoint premade deck matchups', () => {
  assert.equal(CPU_BENCHMARK_DECK_MATCHUP_IDS.length, 16);
  const ids = CPU_BENCHMARK_DECK_MATCHUP_IDS.flat();
  assert.equal(ids.length, 32);
  assert.equal(new Set(ids).size, ids.length, 'a deck must not appear in multiple matchups');
  for (const [left, right] of CPU_BENCHMARK_DECK_MATCHUP_IDS) {
    assert.ok(left.length > 0 && right.length > 0);
    assert.notEqual(left, right);
  }
});
test('CPU round-robin benchmark includes each of the six unordered difficulty pairs exactly once', () => {
  assert.deepEqual(CPU_DIFFICULTY_LEVELS, ['easy', 'normal', 'hard', 'expert']);
  assert.deepEqual(cpuDifficultyPairs(), [
    ['easy', 'normal'],
    ['easy', 'hard'],
    ['easy', 'expert'],
    ['normal', 'hard'],
    ['normal', 'expert'],
    ['hard', 'expert'],
  ]);
});

test('four mirrored legs balance both seats and who starts for each CPU level', () => {
  for (const [a, b] of cpuDifficultyPairs()) {
    const legs = mirroredCpuBenchmarkLegs(a, b);
    assert.equal(legs.length, 4);
    assert.deepEqual(legs.map(leg => leg.leg), [0, 1, 2, 3]);
    assert.deepEqual(legs.map(leg => leg.first), [0, 0, 1, 1]);
    for (const level of [a, b]) {
      assert.equal(legs.filter(leg => leg.difficulty[0] === level).length, 2, level + ' must occupy each seat twice');
      assert.equal(legs.filter(leg => leg.difficulty[1] === level).length, 2, level + ' must occupy each seat twice');
      assert.equal(legs.filter(leg => leg.difficulty[leg.first] === level).length, 2,
        level + ' must start twice and go second twice');
    }
  }
  assert.throws(() => mirroredCpuBenchmarkLegs('hard', 'hard'), /distinct difficulty/);
});

test('paired-cluster bootstrap interval is deterministic, ordered and centered on the observed mean', () => {
  const values = [-0.5, 0, 0.25, 0.5, 0.75, 1];
  const first = bootstrapMeanInterval(values, 20270101, 2000);
  const second = bootstrapMeanInterval(values, 20270101, 2000);
  assert.deepEqual(first, second);
  assert.ok(first);
  assert.equal(first.mean, 0.333333);
  assert.ok(first.lower95 <= first.mean);
  assert.ok(first.upper95 >= first.mean);
  assert.equal(first.samples, values.length);
});

test('bootstrap refuses empty/singleton or invalid data instead of inventing confidence intervals', () => {
  assert.equal(bootstrapMeanInterval([], 1), null);
  assert.equal(bootstrapMeanInterval([0.5], 1), null);
  assert.equal(bootstrapMeanInterval([0.1, Number.NaN], 1), null);
  assert.throws(() => bootstrapMeanInterval([0, 1], -1), /non-negative/);
  assert.throws(() => bootstrapMeanInterval([0, 1], 1, 20), /at least 100/);
});

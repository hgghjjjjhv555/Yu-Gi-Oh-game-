import type { Difficulty } from '../engine/ai';

export const CPU_DIFFICULTY_LEVELS: readonly Difficulty[] = ['easy', 'normal', 'hard', 'expert'];

/** Sixteen disjoint premade-deck matchups broaden the benchmark across more archetypes. */
export const CPU_BENCHMARK_DECK_MATCHUP_IDS = [
  ['yugi', 'kaiba'],
  ['joey', 'mai'],
  ['pegasus', 'bakura'],
  ['jaden', 'zane'],
  ['syrus', 'crowler'],
  ['exodia', 'marik'],
  ['mako', 'weevil'],
  ['aster', 'chazz'],
  ['rex', 'bonz'],
  ['tyranno', 'camula'],
  ['atticus', 'espa'],
  ['odion', 'ishizu'],
  ['paradox', 'panik'],
  ['sartorius', 'amnael'],
  ['chumley', 'alexis'],
  ['adrian', 'kagemaru'],
] as const;

export interface CpuBenchmarkLeg {
  difficulty: [Difficulty, Difficulty];
  first: 0 | 1;
  leg: 0 | 1 | 2 | 3;
}

/** The six unordered comparisons are deliberately exhaustive and stable. */
export function cpuDifficultyPairs(): [Difficulty, Difficulty][] {
  const pairs: [Difficulty, Difficulty][] = [];
  for (let left = 0; left < CPU_DIFFICULTY_LEVELS.length; left++) {
    for (let right = left + 1; right < CPU_DIFFICULTY_LEVELS.length; right++) {
      pairs.push([CPU_DIFFICULTY_LEVELS[left]!, CPU_DIFFICULTY_LEVELS[right]!]);
    }
  }
  return pairs;
}

/**
 * Four legs balance policy seat and starting-player exposure:
 * A/B and B/A in seat order, each once with seat 0 starting and once with seat 1 starting.
 */
export function mirroredCpuBenchmarkLegs(levelA: Difficulty, levelB: Difficulty): CpuBenchmarkLeg[] {
  if (levelA === levelB) throw new Error('A paired CPU benchmark requires two distinct difficulty levels.');
  return [
    { difficulty: [levelA, levelB], first: 0, leg: 0 },
    { difficulty: [levelB, levelA], first: 0, leg: 1 },
    { difficulty: [levelA, levelB], first: 1, leg: 2 },
    { difficulty: [levelB, levelA], first: 1, leg: 3 },
  ];
}

export interface BootstrapInterval {
  mean: number;
  lower95: number;
  upper95: number;
  samples: number;
  resamples: number;
}

/** Deterministic cluster bootstrap for paired block-level scores/differences. */
export function bootstrapMeanInterval(
  values: readonly number[],
  seed: number,
  resamples = 4000,
): BootstrapInterval | null {
  if (values.length < 2 || !values.every(Number.isFinite)) return null;
  if (!Number.isSafeInteger(seed) || seed < 0) throw new Error('Bootstrap seed must be a non-negative safe integer.');
  if (!Number.isSafeInteger(resamples) || resamples < 100) throw new Error('Bootstrap resamples must be at least 100.');
  let state = seed >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
  const means = new Array<number>(resamples);
  for (let sample = 0; sample < resamples; sample++) {
    let total = 0;
    for (let draw = 0; draw < values.length; draw++) {
      total += values[Math.floor(random() * values.length)]!;
    }
    means[sample] = total / values.length;
  }
  means.sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const lowerIndex = Math.floor((resamples - 1) * 0.025);
  const upperIndex = Math.ceil((resamples - 1) * 0.975);
  return {
    mean: Number(mean.toFixed(6)),
    lower95: Number(means[lowerIndex]!.toFixed(6)),
    upper95: Number(means[upperIndex]!.toFixed(6)),
    samples: values.length,
    resamples,
  };
}

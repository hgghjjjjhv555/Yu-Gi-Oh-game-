// Paired round-robin benchmark for the four production OCGCore CPU difficulty policies.
// Usage: npm run benchmark:ocgcore -- [roundsPerDeckMatchup=2] [seed=20270101]
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import createCore, { OcgMessageType, OcgResponseType, SelectBattleCMDAction, SelectIdleCMDAction, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import { OPPONENTS } from '../src/data/decks';
import type { Bundle } from '../src/ocgcore/data';
import { OcgDuel, type RejectedAnswer } from '../src/ocgcore/duel';
import type { Difficulty } from '../src/engine/ai';
import {
  CPU_BENCHMARK_DECK_MATCHUP_IDS,
  CPU_DIFFICULTY_LEVELS,
  bootstrapMeanInterval,
  cpuDifficultyPairs,
  mirroredCpuBenchmarkLegs,
} from '../src/ocgcore/cpuBenchmark';
import { cpuDifficultyProfile } from '../src/ocgcore/cpuPolicy';

const ROUNDS = Number(process.argv[2] ?? 2);
const SEED = Number(process.argv[3] ?? 20270101);
if (!Number.isSafeInteger(ROUNDS) || ROUNDS < 1 || ROUNDS > 10) {
  throw new Error('roundsPerDeckMatchup must be an integer from 1 to 10.');
}
if (!Number.isSafeInteger(SEED) || SEED < 0 || SEED > 1_000_000) {
  throw new Error('seed must be a non-negative integer no greater than 1000000.');
}
if (OPPONENTS.length < 2) throw new Error('At least two character decks are required.');


const opponentById = new Map(OPPONENTS.map(opponent => [opponent.id, opponent]));
const deckMatchups = CPU_BENCHMARK_DECK_MATCHUP_IDS.map(([leftId, rightId]) => {
  const left = opponentById.get(leftId);
  const right = opponentById.get(rightId);
  if (!left || !right) throw new Error(`Missing benchmark deck matchup ${leftId} vs ${rightId}.`);
  if (left.deck.main.length < 40 || right.deck.main.length < 40) {
    throw new Error(`Benchmark decks must contain at least 40 main-deck cards: ${left.name} vs ${right.name}.`);
  }
  return {
    id: `${leftId}_vs_${rightId}`,
    names: [left.name, right.name] as [string, string],
    decks: [left.deck, right.deck] as [typeof left.deck, typeof right.deck],
  };
});

const matchupDeckIds = CPU_BENCHMARK_DECK_MATCHUP_IDS.flat();
if (new Set(matchupDeckIds).size !== matchupDeckIds.length) {
  throw new Error('Benchmark deck matchup IDs must be disjoint.');
}
const difficultyPairs = cpuDifficultyPairs();
const requestedGames = difficultyPairs.length * deckMatchups.length * ROUNDS * 4;
const bundle: Bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const core = await createCore({ sync: true });

type Metric = {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  seat0Games: number;
  seat1Games: number;
  starts: number;
  goesSecond: number;
  winsGoingFirst: number;
  winsGoingSecond: number;
  prompts: number;
  responses: number;
  decisionMs: number;
  decisionSamples: number[];
  promptTypes: Record<string, number>;
  responseTypes: Record<string, number>;
  decisions: {
    idleScoring: {
      decisions: number;
      candidateChoices: number;
      chosenScoreTotal: number;
      bestScoreTotal: number;
      baseScoreGapTotal: number;
      selectedBelowBest: number;
      selectedRankCounts: Record<string, number>;
      chosenActionCounts: Record<string, number>;
      bestActionCounts: Record<string, number>;
      byChosenAction: Record<string, {
        decisions: number;
        candidateChoices: number;
        baseScoreGapTotal: number;
        selectedBelowBest: number;
        selectedRankCounts: Record<string, number>;
        cardCodes: Record<string, number>;
      }>;
    };
    chainWindows: number;
    chainCandidates: number;
    chainPasses: number;
    chainActivations: number;
    chainCardCodes: Record<string, number>;
    idleActions: Record<string, number>;
    battleAttacks: number;
    battlePhaseExits: number;
    selectionPrompts: number;
    selectionItemsChosen: number;
    selectionResponseSizes: Record<string, number>;
    yesResponses: number;
    noResponses: number;
  };
};

const newMetric = (): Metric => ({
  games: 0, wins: 0, losses: 0, draws: 0,
  seat0Games: 0, seat1Games: 0, starts: 0, goesSecond: 0,
  winsGoingFirst: 0, winsGoingSecond: 0,
  prompts: 0, responses: 0, decisionMs: 0, decisionSamples: [],
  promptTypes: {}, responseTypes: {},
  decisions: {
    idleScoring: {
      decisions: 0, candidateChoices: 0, chosenScoreTotal: 0, bestScoreTotal: 0,
      baseScoreGapTotal: 0, selectedBelowBest: 0, selectedRankCounts: {},
      chosenActionCounts: {}, bestActionCounts: {}, byChosenAction: {},
    },
    chainWindows: 0, chainCandidates: 0, chainPasses: 0, chainActivations: 0,
    chainCardCodes: {}, idleActions: {}, battleAttacks: 0, battlePhaseExits: 0,
    selectionPrompts: 0, selectionItemsChosen: 0, selectionResponseSizes: {},
    yesResponses: 0, noResponses: 0,
  },
});
const byDifficulty = Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, newMetric()])) as Record<Difficulty, Metric>;
const increment = (record: Record<string, number>, key: string) => { record[key] = (record[key] ?? 0) + 1; };
const failures: string[] = [];
const games: {
  index: number; blockId: string; leg: 0 | 1 | 2 | 3;
  pairing: string; matchup: string; round: number; seed: number;
  decks: [string, string]; difficulty: [Difficulty, Difficulty]; first: 0 | 1;
  completed: boolean; winner: number; winnerDifficulty: Difficulty | 'draw' | null;
  reason: string; turns: number; elapsedMs: number; rejectedResponses: number;
}[] = [];
const pairResults = new Map<string, {
  levels: [Difficulty, Difficulty];
  blocks: {
    blockId: string; matchup: string; round: number; seed: number;
    scoreA: number; scoreB: number; completed: boolean;
    winsA: number; winsB: number; draws: number;
  }[];
}>();
for (const [a, b] of difficultyPairs) pairResults.set(`${a}_vs_${b}`, { levels: [a, b], blocks: [] });

const levelBlockScores = Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, [] as number[]])) as Record<Difficulty, number[]>;
let completed = 0;
let totalTurns = 0;
let totalRejectedResponses = 0;
let gameIndex = 0;

const percentile = (samples: number[], p: number): number | null => {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[index]!.toFixed(4));
};
const scoreFor = (game: { difficulty: [Difficulty, Difficulty]; winner: number }, level: Difficulty): number => {
  if (game.winner < 0) return 0.5;
  return game.difficulty[game.winner] === level ? 1 : 0;
};

for (let pairIndex = 0; pairIndex < difficultyPairs.length; pairIndex++) {
  const [levelA, levelB] = difficultyPairs[pairIndex]!;
  const pairKey = `${levelA}_vs_${levelB}`;
  const pairAggregate = pairResults.get(pairKey)!;

  for (let deckIndex = 0; deckIndex < deckMatchups.length; deckIndex++) {
    const matchup = deckMatchups[deckIndex]!;
    for (let round = 0; round < ROUNDS; round++) {
      // The same deck/round seed is reused by all six difficulty pairs and all four mirrored legs.
      const gameSeed = SEED * 1_000_000 + deckIndex * 10_000 + round;
      const coreSeed = [1, 2, 3, 4].map(n =>
        String((Math.imul(gameSeed >>> 0, 7919) + n) >>> 0),
      ) as [string, string, string, string];
      const blockId = `${pairKey}:${matchup.id}:r${round}`;
      const blockGames: typeof games = [];
      const legs = mirroredCpuBenchmarkLegs(levelA, levelB);

      for (const leg of legs) {
        const started = performance.now();
        let ending: { winner: number; reason: string } | undefined;
        const gameRejected: RejectedAnswer[] = [];
        const duel = new OcgDuel(
          matchup.decks,
          matchup.names,
          null,
          event => {
            if (event.t === 'end') ending = { winner: event.winner, reason: event.reason };
          },
          8000, 0, 0, () => {},
          leg.difficulty,
        );

        // Both seats use the production CPU path. Core remains the sole authority on legal responses.
        const internal = duel as unknown as {
          answer: (message: OcgMessage & { player: number }) => Promise<OcgResponse | undefined>;
          fallback: (message: OcgMessage & { player: number }) => OcgResponse;
          side: (player: number) => 0 | 1;
        };
        const recordPrompt = (
          message: OcgMessage & { player: number },
          response: OcgResponse | undefined,
          elapsed: number,
        ) => {
          const side = internal.side(message.player);
          const level = leg.difficulty[side];
          const metric = byDifficulty[level];
          metric.prompts++;
          increment(metric.promptTypes, OcgMessageType[message.type] ?? String(message.type));
          if (response) {
            metric.responses++;
            increment(metric.responseTypes, OcgResponseType[response.type] ?? String(response.type));
            const decisions = metric.decisions;
            if (message.type === OcgMessageType.SELECT_CHAIN && response.type === OcgResponseType.SELECT_CHAIN) {
              decisions.chainWindows++;
              decisions.chainCandidates += message.selects.length;
              if (response.index === null || response.index === undefined) decisions.chainPasses++;
              else {
                decisions.chainActivations++;
                const selected = message.selects[response.index];
                if (selected) increment(decisions.chainCardCodes, String(selected.code));
              }
            } else if (message.type === OcgMessageType.SELECT_IDLECMD && response.type === OcgResponseType.SELECT_IDLECMD) {
              const actionName = SelectIdleCMDAction[response.action] ?? String(response.action);
              increment(decisions.idleActions, actionName);
            } else if (message.type === OcgMessageType.SELECT_BATTLECMD && response.type === OcgResponseType.SELECT_BATTLECMD) {
              if (response.action === SelectBattleCMDAction.SELECT_BATTLE && response.index !== null) decisions.battleAttacks++;
              else decisions.battlePhaseExits++;
            } else if (
              (message.type === OcgMessageType.SELECT_CARD || message.type === OcgMessageType.SELECT_TRIBUTE || message.type === OcgMessageType.SELECT_SUM)
              && 'indicies' in response && Array.isArray(response.indicies)
            ) {
              decisions.selectionPrompts++;
              decisions.selectionItemsChosen += response.indicies.length;
              increment(decisions.selectionResponseSizes, String(response.indicies.length));
            } else if (response.type === OcgResponseType.SELECT_YESNO || response.type === OcgResponseType.SELECT_EFFECTYN) {
              if (response.yes) decisions.yesResponses++;
              else decisions.noResponses++;
            }
          }
          metric.decisionMs += elapsed;
          metric.decisionSamples.push(elapsed);
        };
        const originalAnswer = internal.answer.bind(duel);
        internal.answer = async message => {
          const decisionStart = performance.now();
          let response: OcgResponse | undefined;
          try {
            response = await originalAnswer(message);
            return response;
          } finally {
            recordPrompt(message, response, performance.now() - decisionStart);
          }
        };
        const originalFallback = internal.fallback.bind(duel);
        internal.fallback = message => {
          const decisionStart = performance.now();
          let response: OcgResponse | undefined;
          try {
            response = originalFallback(message);
            return response;
          } finally {
            recordPrompt(message, response, performance.now() - decisionStart);
          }
        };
        duel.onCpuIdleDecision = observation => {
          const stats = byDifficulty[observation.difficulty]!.decisions.idleScoring;
          stats.decisions++;
          stats.candidateChoices += observation.candidateCount;
          increment(stats.chosenActionCounts, observation.chosenAction);
          if (observation.bestAction) increment(stats.bestActionCounts, observation.bestAction);
          if (observation.chosenScore !== null) stats.chosenScoreTotal += observation.chosenScore;
          if (observation.bestScore !== null) stats.bestScoreTotal += observation.bestScore;
          if (observation.scoreGap !== null) {
            stats.baseScoreGapTotal += observation.scoreGap;
            if (observation.scoreGap > 1e-9) stats.selectedBelowBest++;
          }
          if (observation.selectedRank !== null) increment(stats.selectedRankCounts, String(observation.selectedRank));

          const actionStats = stats.byChosenAction[observation.chosenAction] ??= {
            decisions: 0, candidateChoices: 0, baseScoreGapTotal: 0,
            selectedBelowBest: 0, selectedRankCounts: {}, cardCodes: {},
          };
          actionStats.decisions++;
          actionStats.candidateChoices += observation.candidateCount;
          if (observation.scoreGap !== null) {
            actionStats.baseScoreGapTotal += observation.scoreGap;
            if (observation.scoreGap > 1e-9) actionStats.selectedBelowBest++;
          }
          if (observation.selectedRank !== null) increment(actionStats.selectedRankCounts, String(observation.selectedRank));
          if (observation.chosenCardCode !== null) increment(actionStats.cardCodes, String(observation.chosenCardCode));
        };
        duel.onRejected = info => { gameRejected.push(info); };

        let runCompleted = false;
        try {
          await duel.run(core, bundle, undefined, leg.first, {
            seed: coreSeed,
            exchange: async (_message, _local, answer) => answer(),
          });
          runCompleted = true;
        } catch (error) {
          failures.push(`${blockId} leg ${leg.leg} seed ${gameSeed}: ${(error as Error).stack ?? String(error)}`);
        }

        const winner = ending?.winner ?? -1;
        const validEnd = runCompleted && !!ending && (winner === 0 || winner === 1 || winner === -1);
        const didComplete = validEnd;
        if (didComplete) {
          completed++;
          totalTurns += duel.turn;
        } else if (runCompleted) {
          failures.push(`${blockId} leg ${leg.leg}: duel returned without a terminal OCGCore end event.`);
        }
        totalRejectedResponses += gameRejected.length;
        if (gameRejected.length) {
          failures.push(`${blockId} leg ${leg.leg}: OCGCore rejected ${gameRejected.length} CPU response(s).`);
        }

        const game = {
          index: gameIndex++, blockId, leg: leg.leg,
          pairing: pairKey, matchup: matchup.id, round, seed: gameSeed,
          decks: matchup.names, difficulty: leg.difficulty, first: leg.first,
          completed: didComplete, winner,
          winnerDifficulty: winner === 0 || winner === 1 ? leg.difficulty[winner] : ending ? 'draw' as const : null,
          reason: ending?.reason ?? (runCompleted ? 'missing-end-event' : 'error'),
          turns: duel.turn, elapsedMs: Number((performance.now() - started).toFixed(3)),
          rejectedResponses: gameRejected.length,
        };
        games.push(game);
        blockGames.push(game);
        if (didComplete) {
          const level0 = leg.difficulty[0], level1 = leg.difficulty[1];
          byDifficulty[level0].games++;
          byDifficulty[level1].games++;
          byDifficulty[level0].seat0Games++;
          byDifficulty[level1].seat1Games++;
          byDifficulty[leg.difficulty[leg.first]].starts++;
          byDifficulty[leg.difficulty[1 - leg.first] as Difficulty].goesSecond++;
          if (winner === -1) {
            byDifficulty[level0].draws++;
            byDifficulty[level1].draws++;
          } else {
            const winningLevel = leg.difficulty[winner]!;
            const losingLevel = leg.difficulty[1 - winner]!;
            byDifficulty[winningLevel].wins++;
            byDifficulty[losingLevel].losses++;
            if (winner === leg.first) byDifficulty[winningLevel].winsGoingFirst++;
            else byDifficulty[winningLevel].winsGoingSecond++;
          }
        }
      }

      const expectedLegs = mirroredCpuBenchmarkLegs(levelA, levelB);
      const validBlock = blockGames.length === 4 && expectedLegs.every(expected => {
        const actual = blockGames.find(game => game.leg === expected.leg);
        return !!actual
          && actual.seed === gameSeed
          && actual.matchup === matchup.id
          && actual.pairing === pairKey
          && actual.first === expected.first
          && actual.difficulty[0] === expected.difficulty[0]
          && actual.difficulty[1] === expected.difficulty[1];
      });
      if (!validBlock) {
        failures.push(`${blockId}: four-leg seat/starting-player mirror validation failed.`);
        continue;
      }
      const fullyCompleted = blockGames.every(game => game.completed);
      if (!fullyCompleted) continue;

      let pointsA = 0, pointsB = 0, winsA = 0, winsB = 0, draws = 0;
      for (const game of blockGames) {
        pointsA += scoreFor(game, levelA);
        pointsB += scoreFor(game, levelB);
        if (game.winner === -1) draws++;
        else if (game.winnerDifficulty === levelA) winsA++;
        else winsB++;
      }
      const scoreA = pointsA / 4;
      const scoreB = pointsB / 4;
      pairAggregate.blocks.push({
        blockId, matchup: matchup.id, round, seed: gameSeed,
        scoreA, scoreB, completed: true, winsA, winsB, draws,
      });
      levelBlockScores[levelA].push(scoreA);
      levelBlockScores[levelB].push(scoreB);
    }
  }
}

const summarizeLevel = (level: Difficulty) => {
  const value = byDifficulty[level];
  const scoreRate = value.games ? (value.wins + 0.5 * value.draws) / value.games : null;
  const interval = bootstrapMeanInterval(levelBlockScores[level], SEED + CPU_DIFFICULTY_LEVELS.indexOf(level) * 101, 4000);
  return {
    ...value,
    decisionSamples: undefined,
    win_rate: value.games ? Number((value.wins / value.games).toFixed(4)) : null,
    loss_rate: value.games ? Number((value.losses / value.games).toFixed(4)) : null,
    draw_rate: value.games ? Number((value.draws / value.games).toFixed(4)) : null,
    score_rate: scoreRate === null ? null : Number(scoreRate.toFixed(4)),
    score_rate_95ci_cluster_bootstrap: interval ? { lower: interval.lower95, upper: interval.upper95 } : null,
    average_decision_ms: value.prompts ? Number((value.decisionMs / value.prompts).toFixed(4)) : null,
    decision_p50_ms: percentile(value.decisionSamples, 50),
    decision_p95_ms: percentile(value.decisionSamples, 95),
    decision_p99_ms: percentile(value.decisionSamples, 99),
    response_coverage: value.prompts ? Number((value.responses / value.prompts).toFixed(4)) : null,
    main_phase_scoring: {
      decisions: value.decisions.idleScoring.decisions,
      average_candidate_choices: value.decisions.idleScoring.decisions
        ? Number((value.decisions.idleScoring.candidateChoices / value.decisions.idleScoring.decisions).toFixed(3)) : null,
      average_base_score_gap: value.decisions.idleScoring.decisions
        ? Number((value.decisions.idleScoring.baseScoreGapTotal / value.decisions.idleScoring.decisions).toFixed(4)) : null,
      selected_below_base_best_rate: value.decisions.idleScoring.decisions
        ? Number((value.decisions.idleScoring.selectedBelowBest / value.decisions.idleScoring.decisions).toFixed(4)) : null,
      selected_rank_counts: value.decisions.idleScoring.selectedRankCounts,
      chosen_action_counts: value.decisions.idleScoring.chosenActionCounts,
      best_action_counts: value.decisions.idleScoring.bestActionCounts,
      by_chosen_action: value.decisions.idleScoring.byChosenAction,
    },
  };
};

const summarizePair = (pairKey: string, aggregate: NonNullable<ReturnType<typeof pairResults.get>>) => {
  const [levelA, levelB] = aggregate.levels;
  const blocks = aggregate.blocks;
  const gamesForA = games.filter(game => game.pairing === pairKey && game.completed);
  const winsA = gamesForA.filter(game => game.winner >= 0 && game.winnerDifficulty === levelA).length;
  const winsB = gamesForA.filter(game => game.winner >= 0 && game.winnerDifficulty === levelB).length;
  const draws = gamesForA.filter(game => game.winner === -1).length;
  const scoreAValues = blocks.map(block => block.scoreA);
  const differenceValues = blocks.map(block => block.scoreA - block.scoreB);
  const scoreInterval = bootstrapMeanInterval(scoreAValues, SEED + difficultyPairs.findIndex(pair => pair[0] === levelA && pair[1] === levelB) * 211, 4000);
  const differenceInterval = bootstrapMeanInterval(differenceValues, SEED + difficultyPairs.findIndex(pair => pair[0] === levelA && pair[1] === levelB) * 307, 4000);
  return {
    levels: [levelA, levelB],
    games: gamesForA.length,
    completed_blocks: blocks.length,
    wins: { [levelA]: winsA, [levelB]: winsB },
    draws,
    score_rate: {
      [levelA]: scoreAValues.length ? Number((scoreAValues.reduce((a, b) => a + b, 0) / scoreAValues.length).toFixed(4)) : null,
      [levelB]: scoreAValues.length ? Number((1 - scoreAValues.reduce((a, b) => a + b, 0) / scoreAValues.length).toFixed(4)) : null,
    },
    score_rate_95ci_cluster_bootstrap: scoreInterval ? {
      [levelA]: [scoreInterval.lower95, scoreInterval.upper95],
      [levelB]: [Number((1 - scoreInterval.upper95).toFixed(4)), Number((1 - scoreInterval.lower95).toFixed(4))],
    } : null,
    paired_score_difference_a_minus_b: differenceInterval ? {
      mean: differenceInterval.mean,
      lower95: differenceInterval.lower95,
      upper95: differenceInterval.upper95,
    } : null,
    block_outcomes: {
      [levelA + '_sweeps']: blocks.filter(block => block.winsA === 4).length,
      [levelB + '_sweeps']: blocks.filter(block => block.winsB === 4).length,
      split: blocks.filter(block => block.winsA > 0 && block.winsB > 0).length,
      no_decisive_winner: blocks.filter(block => block.draws === 4).length,
    },
    by_deck_matchup: Object.fromEntries(deckMatchups.map(matchup => {
      const subset = blocks.filter(block => block.matchup === matchup.id);
      const mean = subset.length ? subset.reduce((sum, block) => sum + block.scoreA, 0) / subset.length : null;
      const ci = bootstrapMeanInterval(subset.map(block => block.scoreA), SEED + matchup.id.length * 17, 1500);
      return [matchup.id, {
        decks: matchup.names,
        blocks: subset.length,
        [levelA]: mean === null ? null : Number(mean.toFixed(4)),
        [levelB]: mean === null ? null : Number((1 - mean).toFixed(4)),
        score_rate_95ci_for_first_level: ci ? [ci.lower95, ci.upper95] : null,
      }];
    })),
  };
};

for (const level of CPU_DIFFICULTY_LEVELS) {
  const decisions = byDifficulty[level].decisions;
  const idleResponses = Object.values(decisions.idleActions).reduce((sum, count) => sum + count, 0);
  if (totalRejectedResponses === 0 && decisions.idleScoring.decisions !== idleResponses) {
    failures.push(`${level}: Main Phase observer counted ${decisions.idleScoring.decisions} decisions for ${idleResponses} accepted SELECT_IDLECMD responses.`);
  }
}

const pairSummaries = Object.fromEntries([...pairResults.entries()].map(([key, value]) => [key, summarizePair(key, value)]));
const levelSummaries = Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, summarizeLevel(level)]));
const pairingValidation = {
  difficulty_levels: CPU_DIFFICULTY_LEVELS,
  difficulty_pairs: difficultyPairs.length,
  deck_matchups: deckMatchups.length,
  rounds_per_deck_matchup: ROUNDS,
  expected_games: requestedGames,
  actual_games: games.length,
  completed_games: completed,
  valid_four_leg_blocks: [...pairResults.values()].reduce((sum, pair) => sum + pair.blocks.length, 0),
  expected_four_leg_blocks: difficultyPairs.length * deckMatchups.length * ROUNDS,
  invalid_or_incomplete_games: games.filter(game => !game.completed).length,
  rejected_responses: totalRejectedResponses,
  each_level_seat_and_first_player_balanced: games.length === requestedGames && failures.length === 0,
};
const memory = process.memoryUsage();
const report = {
  schema_version: 3,
  generated_at: new Date().toISOString(),
  configuration: {
    rounds_per_deck_matchup: ROUNDS,
    seed: SEED,
    games_requested: requestedGames,
    deck_matchups: deckMatchups.map(matchup => ({ id: matchup.id, decks: matchup.names })),
    difficulty_pairs: difficultyPairs,
    leg_design: 'four legs per deck/seed block; each policy occupies both seats twice and starts exactly twice',
    confidence_interval: 'paired cluster bootstrap over four-game mirrored blocks, 4000 deterministic resamples, percentile 95% interval',
  },
  summary: {
    games_requested: requestedGames,
    games_completed: completed,
    games_failed: requestedGames - completed,
    average_turns: completed ? Number((totalTurns / completed).toFixed(2)) : null,
    rejected_responses: totalRejectedResponses,
    failure_count: failures.length,
  },
  pairing_validation: pairingValidation,
  policy_profiles: Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, cpuDifficultyProfile(level)])),
  results_by_difficulty: levelSummaries,
  pairwise_results: pairSummaries,
  prompt_types_by_level: Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, byDifficulty[level].promptTypes])),
  response_types_by_level: Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, byDifficulty[level].responseTypes])),
  decision_breakdown_by_level: Object.fromEntries(CPU_DIFFICULTY_LEVELS.map(level => [level, byDifficulty[level].decisions])),
  memory_after_benchmark: {
    rss_bytes: memory.rss,
    heap_used_bytes: memory.heapUsed,
    heap_total_bytes: memory.heapTotal,
  },
  games,
  failures,
  limitations: [
    'This is an in-project relative comparison of current OCGCore CPU policies on sixteen curated premade deck matchups; it is not a comparison against human players or external bots.',
    'The current policies are heuristic and do not perform multi-ply search. Scores reflect current behavior, not proof of deep strategic intelligence.',
    'The paired bootstrap resamples deck/seed blocks, not individual games, to preserve the four-leg mirrored design. It is a descriptive 95% interval, not a guarantee of future win rate.',
    'Runner memory is a process-level measurement after the benchmark, not a per-duel peak and not an Android/WebView memory profile.',
    'The OCGCore engine decides legal actions; this benchmark measures policy outcomes and rejected responses, not independent rules correctness.',
  ],
};
mkdirSync('reports', { recursive: true });
writeFileSync('reports/ocgcore-cpu-benchmark.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report.summary, null, 2));
console.log(JSON.stringify(report.pairing_validation, null, 2));
console.log(JSON.stringify(report.results_by_difficulty, null, 2));
console.log(JSON.stringify(report.pairwise_results, null, 2));
for (const failure of failures) console.error(failure);
if (failures.length || totalRejectedResponses || completed !== requestedGames) process.exitCode = 1;

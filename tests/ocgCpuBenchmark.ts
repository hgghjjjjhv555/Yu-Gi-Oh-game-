// Strategic baseline for the real OCGCore adapter: hard CPU versus normal CPU on paired character decks.
// This is a relative in-project policy benchmark, not a cross-project superiority claim.
// Usage: npm run benchmark:ocgcore -- [duels=24] [seed=1]
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import createCore, { OcgMessageType, OcgResponseType, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import { OPPONENTS } from '../src/data/decks';
import type { Bundle } from '../src/ocgcore/data';
import { OcgDuel, type RejectedAnswer } from '../src/ocgcore/duel';
import type { Difficulty } from '../src/engine/ai';

const N = Number(process.argv[2] ?? 24);
const SEED = Number(process.argv[3] ?? 1);
if (!Number.isSafeInteger(N) || N < 2 || N > 200 || N % 2 !== 0) throw new Error('duels must be an even integer from 2 to 200 so every game has a mirrored pair.');
if (!Number.isSafeInteger(SEED) || SEED < 0) throw new Error('seed must be a non-negative integer.');
if (OPPONENTS.length < 2) throw new Error('At least two character decks are required.');

const bundle: Bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const core = await createCore({ sync: true });
const levels: [Difficulty, Difficulty][] = [['hard', 'normal'], ['normal', 'hard']];
const byDifficulty: Record<Difficulty, {
  wins: number; losses: number; draws: number; firstPlayerWins: number; secondPlayerWins: number;
  prompts: number; responses: number; decisionMs: number;
}> = {
  normal: { wins: 0, losses: 0, draws: 0, firstPlayerWins: 0, secondPlayerWins: 0, prompts: 0, responses: 0, decisionMs: 0 },
  hard: { wins: 0, losses: 0, draws: 0, firstPlayerWins: 0, secondPlayerWins: 0, prompts: 0, responses: 0, decisionMs: 0 },
};
const decisionSamples: Record<Difficulty, number[]> = { hard: [], normal: [] };
const promptTypes: Record<string, number> = {};
const responseTypes: Record<string, number> = {};
const failures: string[] = [];
type BenchmarkGame = {
  index: number; matchup: number; seed: number; decks: [string, string];
  difficulty: [Difficulty, Difficulty]; first: 0 | 1; completed: boolean; winner: number;
  winnerDifficulty: Difficulty | 'draw' | null; reason: string; turns: number;
  elapsedMs: number; rejectedResponses: number;
};
const games: BenchmarkGame[] = [];
let completed = 0;
let totalTurns = 0;
let totalRejectedResponses = 0;
const increment = (record: Record<string, number>, key: string) => { record[key] = (record[key] ?? 0) + 1; };

for (let i = 0; i < N; i++) {
  // Each adjacent pair uses the same decks, swaps which policy controls each seat, and
  // keeps the starting seat fixed within the pair. The starting seat alternates by pair.
  const matchup = Math.floor(i / 2);
  const aIndex = (matchup * 7 + 1) % OPPONENTS.length;
  let bIndex = (matchup * 11 + 5) % OPPONENTS.length;
  if (bIndex === aIndex) bIndex = (bIndex + 1) % OPPONENTS.length;
  const a = OPPONENTS[aIndex]!;
  const b = OPPONENTS[bIndex]!;
  const difficulty = levels[i % 2]!;
  const first = (matchup % 2) as 0 | 1;
  // Use the same OCGCore seed for both legs of a mirrored matchup to reduce random variance.
  const gameSeed = SEED * 100000 + matchup;
  const started = performance.now();
  let ending: { winner: number; reason: string } | undefined;
  const gameRejected: RejectedAnswer[] = [];
  const duel = new OcgDuel(
    [a.deck, b.deck], [a.name, b.name], null,
    event => {
      if (event.t === 'end') ending = { winner: event.winner, reason: event.reason };
    },
    8000, 0, 0, () => {}, difficulty,
  );

  // With ask=null both seats use the production CPU decision path. OCGCore still owns legal prompts/responses.
  const internal = duel as unknown as {
    answer: (message: OcgMessage & { player: number }) => Promise<OcgResponse | undefined>;
    fallback: (message: OcgMessage & { player: number }) => OcgResponse;
    side: (player: number) => 0 | 1;
  };
  const originalAnswer = internal.answer.bind(duel);
  internal.answer = async message => {
    const side = internal.side(message.player);
    const level = difficulty[side];
    byDifficulty[level].prompts++;
    increment(promptTypes, OcgMessageType[message.type] ?? String(message.type));
    const start = performance.now();
    try {
      const response = await originalAnswer(message);
      if (response) {
        byDifficulty[level].responses++;
        increment(responseTypes, OcgResponseType[response.type] ?? String(response.type));
      }
      return response;
    } finally {
      const elapsed = performance.now() - start;
      byDifficulty[level].decisionMs += elapsed;
      decisionSamples[level].push(elapsed);
    }
  };
  const originalFallback = internal.fallback.bind(duel);
  internal.fallback = message => {
    const side = internal.side(message.player);
    const level = difficulty[side];
    byDifficulty[level].prompts++;
    increment(promptTypes, OcgMessageType[message.type] ?? String(message.type));
    const start = performance.now();
    try {
      const response = originalFallback(message);
      byDifficulty[level].responses++;
      increment(responseTypes, OcgResponseType[response.type] ?? String(response.type));
      return response;
    } finally {
      const elapsed = performance.now() - start;
      byDifficulty[level].decisionMs += elapsed;
      decisionSamples[level].push(elapsed);
    }
  };
  duel.onRejected = info => { gameRejected.push(info); };

  const coreSeed = [1, 2, 3, 4].map(n => String((gameSeed * 7919 + n) >>> 0)) as [string, string, string, string];
  let runCompleted = false;
  try {
    await duel.run(core, bundle, undefined, first, {
      seed: coreSeed,
      exchange: async (_message, _local, answer) => answer(),
    });
    runCompleted = true;
    completed++;
    totalTurns += duel.turn;
  } catch (error) {
    failures.push(`seed ${gameSeed}: ${a.name} vs ${b.name}: ${(error as Error).stack ?? String(error)}`);
  }

  totalRejectedResponses += gameRejected.length;
  const winner = ending?.winner ?? -1;
  if (runCompleted && (winner === 0 || winner === 1)) {
    const winnerLevel = difficulty[winner]!;
    const loserLevel = difficulty[1 - winner]!;
    byDifficulty[winnerLevel].wins++;
    byDifficulty[loserLevel].losses++;
    if (winner === first) byDifficulty[winnerLevel].firstPlayerWins++;
    else byDifficulty[winnerLevel].secondPlayerWins++;
  } else if (runCompleted && ending) {
    byDifficulty.hard.draws++;
    byDifficulty.normal.draws++;
  }
  games.push({
    index: i, matchup, seed: gameSeed, decks: [a.name, b.name], difficulty, first,
    completed: runCompleted, winner,
    winnerDifficulty: winner >= 0 ? difficulty[winner] : ending ? 'draw' : null,
    reason: ending?.reason ?? (runCompleted ? 'no-end-event' : 'error'),
    turns: duel.turn, elapsedMs: Number((performance.now() - started).toFixed(3)),
    rejectedResponses: gameRejected.length,
  });
}

const rate = (wins: number, losses: number, draws: number) => {
  const total = wins + losses + draws;
  return total ? Number(((wins + draws * 0.5) / total).toFixed(4)) : null;
};
const percentile = (samples: number[], p: number): number | null => {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[index]!.toFixed(4));
};
const resultsByDifficulty = Object.fromEntries((['hard', 'normal'] as Difficulty[]).map(level => {
  const value = byDifficulty[level];
  const total = value.wins + value.losses + value.draws;
  return [level, {
    ...value,
    win_rate: total ? Number((value.wins / total).toFixed(4)) : null,
    draw_rate: total ? Number((value.draws / total).toFixed(4)) : null,
    score_rate: rate(value.wins, value.losses, value.draws),
    average_decision_ms: value.prompts ? Number((value.decisionMs / value.prompts).toFixed(4)) : null,
    decision_p50_ms: percentile(decisionSamples[level], 50),
    decision_p95_ms: percentile(decisionSamples[level], 95),
    decision_p99_ms: percentile(decisionSamples[level], 99),
  }];
}));
const pairingValidation = {
  pairs_requested: N / 2,
  pairs_valid: 0,
  invalid_pairs: [] as number[],
  hard_started_first: 0,
  normal_started_first: 0,
  hard_sweep_pairs: 0,
  split_pairs: 0,
  normal_sweep_pairs: 0,
  incomplete_pairs: 0,
};
for (let i = 0; i < games.length; i += 2) {
  const firstLeg = games[i]!;
  const secondLeg = games[i + 1]!;
  const valid = firstLeg.matchup === secondLeg.matchup
    && firstLeg.seed === secondLeg.seed
    && firstLeg.decks[0] === secondLeg.decks[0]
    && firstLeg.decks[1] === secondLeg.decks[1]
    && firstLeg.first === secondLeg.first
    && firstLeg.difficulty[0] === secondLeg.difficulty[1]
    && firstLeg.difficulty[1] === secondLeg.difficulty[0];
  if (!valid) pairingValidation.invalid_pairs.push(firstLeg.matchup);
  else pairingValidation.pairs_valid++;
  for (const game of [firstLeg, secondLeg]) {
    if (game.difficulty[game.first] === 'hard') pairingValidation.hard_started_first++;
    else pairingValidation.normal_started_first++;
  }
  if (!firstLeg.completed || !secondLeg.completed) {
    pairingValidation.incomplete_pairs++;
    continue;
  }
  const winners = [firstLeg.winnerDifficulty, secondLeg.winnerDifficulty];
  if (winners.every(winner => winner === 'hard')) pairingValidation.hard_sweep_pairs++;
  else if (winners.every(winner => winner === 'normal')) pairingValidation.normal_sweep_pairs++;
  else if (winners.includes('hard') && winners.includes('normal')) pairingValidation.split_pairs++;
}
if (pairingValidation.invalid_pairs.length
  || pairingValidation.hard_started_first !== pairingValidation.normal_started_first) {
  failures.push(`Invalid mirrored CPU benchmark design: ${JSON.stringify(pairingValidation)}`);
}
const overallDraws = byDifficulty.hard.draws;
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  configuration: {
    duels: N, seed: SEED,
    matchup_design: 'mirrored character-deck pairs; policies swap seats, starting seat is fixed within each pair and alternates between pairs, and both legs share the same OCGCore seed',
  },
  summary: {
    duels_requested: N, duels_completed: completed, duels_failed: failures.length,
    draws: overallDraws, draw_rate: completed ? Number((overallDraws / completed).toFixed(4)) : null,
    average_turns: completed ? Number((totalTurns / completed).toFixed(2)) : null,
    rejected_responses: totalRejectedResponses,
  },
  pairing_validation: pairingValidation,
  policy_definition: {
    hard: 'current legal-choice scoring heuristic with zero judgement noise',
    normal: 'same scoring heuristic with +/-120 judgement noise',
    search_depth: 1,
    tree_search: false,
  },
  results_by_difficulty: resultsByDifficulty,
  prompt_types: promptTypes,
  response_types: responseTypes,
  games,
  failures,
  limitations: [
    'Hard and normal currently share the same one-ply heuristic; hard only removes the random judgement noise used by normal. A higher hard win rate therefore does not prove deeper strategic intelligence.',
    'This compares the current hard and normal OCGCore CPU policies on a paired set of the project character decks; starting-player exposure is balanced across the two policies.',
    'Hard/normal win and draw rates are in-project policy comparisons only; they do not establish superiority over external bots.',
    'It is not a benchmark against WindBot, yugioh_AI, EDOPro or human players; their decks, rules, compute budgets and interfaces are not yet matched.',
    'Runner timings are not Android/WebView performance measurements.',
    'The OCGCore engine decides legal actions; this report measures outcomes of the current policy choices, not independent rules correctness.',
  ],
};
mkdirSync('reports', { recursive: true });
writeFileSync('reports/ocgcore-cpu-benchmark.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report.summary, null, 2));
console.log(JSON.stringify(report.pairing_validation, null, 2));
console.log(JSON.stringify(report.results_by_difficulty, null, 2));
for (const failure of failures) console.error(failure);
if (failures.length || totalRejectedResponses) process.exitCode = 1;

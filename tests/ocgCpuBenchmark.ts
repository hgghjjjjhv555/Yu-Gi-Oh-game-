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
if (!Number.isSafeInteger(N) || N < 2 || N > 200) throw new Error('duels must be an integer from 2 to 200.');
if (!Number.isSafeInteger(SEED) || SEED < 0) throw new Error('seed must be a non-negative integer.');
if (OPPONENTS.length < 2) throw new Error('At least two character decks are required.');

const bundle: Bundle = JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const core = await createCore({ sync: true });
const levels: [Difficulty, Difficulty][] = [['hard', 'normal'], ['normal', 'hard']];
const byDifficulty: Record<Difficulty, { wins: number; losses: number; draws: number; prompts: number; responses: number; decisionMs: number }> = {
  normal: { wins: 0, losses: 0, draws: 0, prompts: 0, responses: 0, decisionMs: 0 },
  hard: { wins: 0, losses: 0, draws: 0, prompts: 0, responses: 0, decisionMs: 0 },
};
const promptTypes: Record<string, number> = {};
const responseTypes: Record<string, number> = {};
const failures: string[] = [];
const games: Record<string, unknown>[] = [];
let completed = 0;
let totalTurns = 0;
let totalRejectedResponses = 0;
const increment = (record: Record<string, number>, key: string) => { record[key] = (record[key] ?? 0) + 1; };

for (let i = 0; i < N; i++) {
  // Each adjacent pair uses the same two character decks but swaps CPU strength and starting player.
  const matchup = Math.floor(i / 2);
  const aIndex = (matchup * 7 + 1) % OPPONENTS.length;
  let bIndex = (matchup * 11 + 5) % OPPONENTS.length;
  if (bIndex === aIndex) bIndex = (bIndex + 1) % OPPONENTS.length;
  const a = OPPONENTS[aIndex]!;
  const b = OPPONENTS[bIndex]!;
  const difficulty = levels[i % 2]!;
  const first = (i % 2) as 0 | 1;
  const gameSeed = SEED * 100000 + i;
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
      byDifficulty[level].decisionMs += performance.now() - start;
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
      byDifficulty[level].decisionMs += performance.now() - start;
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
  } else if (runCompleted && ending) {
    byDifficulty.hard.draws++;
    byDifficulty.normal.draws++;
  }
  games.push({
    index: i, seed: gameSeed, decks: [a.name, b.name], difficulty, first,
    completed: runCompleted, winner, winnerDifficulty: winner >= 0 ? difficulty[winner] : ending ? 'draw' : null,
    reason: ending?.reason ?? (runCompleted ? 'no-end-event' : 'error'),
    turns: duel.turn, elapsedMs: Number((performance.now() - started).toFixed(3)),
    rejectedResponses: gameRejected.length,
  });
}

const rate = (wins: number, losses: number, draws: number) => {
  const total = wins + losses + draws;
  return total ? Number(((wins + draws * 0.5) / total).toFixed(4)) : null;
};
const resultsByDifficulty = Object.fromEntries((['hard', 'normal'] as Difficulty[]).map(level => {
  const value = byDifficulty[level];
  return [level, { ...value, score_rate: rate(value.wins, value.losses, value.draws),
    average_decision_ms: value.prompts ? Number((value.decisionMs / value.prompts).toFixed(4)) : null }];
}));
const report = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  configuration: { duels: N, seed: SEED, matchup_design: 'paired character-deck matchups; hard and normal policies swap sides and starting player' },
  summary: {
    duels_requested: N, duels_completed: completed, duels_failed: failures.length,
    average_turns: completed ? Number((totalTurns / completed).toFixed(2)) : null,
    rejected_responses: totalRejectedResponses,
  },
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
    'This compares the current hard and normal OCGCore CPU policies on a small paired set of the project character decks.',
    'It is not a benchmark against WindBot, yugioh_AI, EDOPro or human players; their decks, rules, compute budgets and interfaces are not yet matched.',
    'Runner timings are not Android/WebView performance measurements.',
    'The OCGCore engine decides legal actions; this report measures outcomes of the current policy choices, not independent rules correctness.',
  ],
};
mkdirSync('reports', { recursive: true });
writeFileSync('reports/ocgcore-cpu-benchmark.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report.summary, null, 2));
console.log(JSON.stringify(report.results_by_difficulty, null, 2));
for (const failure of failures) console.error(failure);
if (failures.length || totalRejectedResponses) process.exitCode = 1;

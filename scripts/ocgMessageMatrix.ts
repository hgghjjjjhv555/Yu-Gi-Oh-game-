import fs from 'node:fs';
import path from 'node:path';
import { OcgMessageType } from 'ocgcore-wasm';

const root = process.cwd();
const ocgRoot = path.join(root, 'src/ocgcore');
const testsRoot = path.join(root, 'tests');
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
const choices = read('src/ocgcore/choices.ts');
const duel = read('src/ocgcore/duel.ts');
const answerStart = duel.indexOf('private async answer');
const runStart = duel.indexOf('async run', answerStart);
const answer = answerStart >= 0 ? duel.slice(answerStart, runStart > answerStart ? runStart : undefined) : '';
const enumObject = OcgMessageType as unknown as Record<string, unknown>;
const names = Object.entries(enumObject)
  .filter(([key, value]) => !/^\d+$/.test(key) && typeof value === 'number')
  .map(([key]) => key)
  .sort();

if (!names.length) throw new Error('ocgcore-wasm did not expose named OcgMessageType values.');

function collectFiles(dir: string, prefix = ''): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const relative = path.join(prefix, entry.name);
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectFiles(absolute, relative);
    return entry.isFile() && entry.name.endsWith('.ts') ? [relative] : [];
  });
}

const sourceFiles = collectFiles(ocgRoot);
const testFiles = collectFiles(testsRoot);
const source = new Map(sourceFiles.map(file => [file, read(path.join('src/ocgcore', file))]));
const tests = testFiles.map(file => read(path.join('tests', file))).join('\n');
const has = (text: string, pattern: RegExp) => pattern.test(text);
const sessionResultHandling: Record<string, string> = {
  RETRY: 'session.advance() filters RETRY and returns retry=true; duel.run reports the rejection and retries the same prompt.',
  WIN: 'session.advance() returns ended=true and next.win; duel.run emits the final duel result.',
};
const rows = names.map(name => {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const casePattern = new RegExp('case\\s+M\\.' + escaped + '\\b');
  const conditionPattern = new RegExp('(?:message|msg)\\.type\\s*(?:===|!==)\\s*M\\.' + escaped + '\\b');
  const promptCase = has(choices, casePattern);
  const updateCase = has(duel, casePattern);
  const answerBranch = has(answer, conditionPattern);
  const duelConditionAnywhere = has(duel, new RegExp('(?:message|msg)\\.type\\s*(?:===|!==)\\s*(?:M|OcgMessageType)\\.' + escaped + '\\b'));
  const otherRuntimeReference = sourceFiles.some(file => {
    if (file === 'choices.ts' || file === 'duel.ts') return false;
    return has(source.get(file) ?? '', new RegExp('(?:M|OcgMessageType)\\.' + escaped + '\\b'));
  });
  const sessionResultHandled = Boolean(sessionResultHandling[name]);
  const testReference = has(tests, new RegExp('(?:M|OcgMessageType)\\.' + escaped + '\\b'));
  const referencedInRuntime = promptCase || updateCase || answerBranch || duelConditionAnywhere
    || otherRuntimeReference || sessionResultHandled;
  const status = promptCase ? 'prompt_adapter'
    : updateCase ? 'duel_update_case'
    : answerBranch ? 'duel_answer_branch'
    : sessionResultHandled ? 'session_result_handled'
    : duelConditionAnywhere ? 'duel_condition_branch'
    : otherRuntimeReference ? 'other_runtime_reference'
    : 'no_explicit_runtime_reference';
  return {
    name,
    value: enumObject[name],
    prompt_case: promptCase,
    duel_update_case: updateCase,
    duel_answer_branch: answerBranch,
    duel_condition_anywhere: duelConditionAnywhere,
    session_result_handled: sessionResultHandled,
    session_handling_reason: sessionResultHandling[name] ?? null,
    other_runtime_reference: otherRuntimeReference,
    test_reference: testReference,
    status,
    review_required: !referencedInRuntime,
  };
});

const summary = {
  total_message_types: rows.length,
  prompt_cases: rows.filter(row => row.prompt_case).length,
  duel_update_cases: rows.filter(row => row.duel_update_case).length,
  answer_branches: rows.filter(row => row.duel_answer_branch).length,
  session_result_handled: rows.filter(row => row.session_result_handled).length,
  other_runtime_references: rows.filter(row => row.other_runtime_reference).length,
  with_test_reference: rows.filter(row => row.test_reference).length,
  review_required: rows.filter(row => row.review_required).length,
};
const report = {
  generated_at: new Date().toISOString(),
  package: 'ocgcore-wasm',
  message_types: rows,
  summary,
  limitations: [
    'This is a static source-reference matrix, not proof that a message was emitted and correctly projected at runtime.',
    'A test reference means a test mentions the message type; it does not prove all payload variants or edge cases are covered.',
    'Messages with no explicit adapter reference require classification as unused, intentionally ignored, or a missing handler.',
  ],
};

const reportsDir = path.join(root, 'reports');
fs.mkdirSync(reportsDir, { recursive: true });
fs.writeFileSync(path.join(reportsDir, 'ocg-message-matrix.json'), JSON.stringify(report, null, 2) + '\n');
const markdown = [
  '# OCGCore message and prompt matrix',
  '',
  `Generated: ${report.generated_at}`,
  '',
  '## Summary',
  '',
  ...Object.entries(summary).map(([key, value]) => `- ${key}: **${value}**`),
  '',
  '## Message types',
  '',
  '| Message | Adapter status | Prompt case | Update case | Answer branch | Session result | Test reference | Review |',
  '|---|---|---:|---:|---:|---:|---:|---:|',
  ...rows.map(row => `| ${row.name} | ${row.status} | ${row.prompt_case ? 'yes' : '—'} | ${row.duel_update_case ? 'yes' : '—'} | ${row.duel_answer_branch ? 'yes' : '—'} | ${row.session_result_handled ? 'yes' : '—'} | ${row.test_reference ? 'yes' : '—'} | ${row.review_required ? 'REVIEW' : '—'} |`),
  '',
  '## Interpretation',
  '',
  ...report.limitations.map(item => `- ${item}`),
  '',
].join('\n');
fs.writeFileSync(path.join(reportsDir, 'ocg-message-matrix.md'), markdown);
console.log(`OCGCore message matrix: ${rows.length} message types; ${summary.review_required} require handler review.`);

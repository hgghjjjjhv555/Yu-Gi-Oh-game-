#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTROL = path.join(ROOT, 'project-control');
const CHECK_ONLY = process.argv.includes('--check');
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(CONTROL, name), 'utf8'));
const readJsonl = (name) => fs.readFileSync(path.join(CONTROL, name), 'utf8')
  .split(/\r?\n/).filter(Boolean).map((line, i) => {
    try { return JSON.parse(line); }
    catch (error) { throw new Error(`${name}:${i + 1}: invalid JSON: ${error.message}`); }
  });
const state = readJson('state.json');
const tasksDoc = readJson('tasks.json');
const findingsDoc = readJson('findings.json');
const fixesDoc = readJson('fixes.json');
const decisionsDoc = readJson('decisions.json');
const inboxDoc = readJson('inbox.json');
const releasesDoc = readJson('releases.json');
const runs = readJsonl('runs.jsonl');
const tasks = tasksDoc.items;
const findings = findingsDoc.items;
const fixes = fixesDoc.items;
const decisions = decisionsDoc.items;
const inbox = inboxDoc.items;
const releases = releasesDoc.items;
const errors = [];

function requireValue(condition, message) { if (!condition) errors.push(message); }
function uniqueIds(items, label) {
  const seen = new Set();
  for (const item of items) {
    requireValue(typeof item.id === 'string' && item.id.length > 0, `${label}: every record needs a non-empty id`);
    if (item.id) {
      requireValue(!seen.has(item.id), `${label}: duplicate id ${item.id}`);
      seen.add(item.id);
    }
  }
  return seen;
}
function validDate(value) { return typeof value === 'string' && !Number.isNaN(Date.parse(value)); }

requireValue(state.schema_version === 1, 'state.json: schema_version must be 1');
requireValue(state.repository?.full_name === 'hgghjjjjhv555/Yu-Gi-Oh-game-', 'state.json: repository.full_name mismatch');
requireValue(/^[0-9a-f]{40}$/.test(state.repository?.branch_head || ''), 'state.json: branch_head must be a 40-character commit SHA');
requireValue(/^[0-9a-f]{40}$/.test(state.repository?.main_head || ''), 'state.json: main_head must be a 40-character commit SHA');
requireValue(validDate(state.updated_at), 'state.json: updated_at must be an ISO date');
requireValue(state.pull_request?.number === 2, 'state.json: PR #2 reference missing');
requireValue(state.pull_request?.state === 'open' && state.pull_request?.draft === true && state.pull_request?.merged === false, 'state.json: PR #2 state must remain open/draft/not merged');
requireValue(Number.isInteger(state.latest_validation?.quality_run_id), 'state.json: latest full CI run_id is required');
requireValue(Number.isInteger(state.latest_validation?.diagnostic_run_id), 'state.json: latest targeted diagnostic run_id is required');

const taskIds = uniqueIds(tasks, 'tasks');
const findingIds = uniqueIds(findings, 'findings');
uniqueIds(fixes, 'fixes');
uniqueIds(decisions, 'decisions');
uniqueIds(inbox, 'inbox');
uniqueIds(releases, 'releases');
const runIds = uniqueIds(runs, 'runs');
const allowedTaskStates = new Set(['READY', 'OPEN', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'DEFERRED']);
const allowedPriorities = new Set(['P0', 'P1', 'P2', 'P3']);
for (const task of tasks) {
  requireValue(allowedTaskStates.has(task.status), `tasks.${task.id}: invalid status ${task.status}`);
  requireValue(allowedPriorities.has(task.priority), `tasks.${task.id}: invalid priority ${task.priority}`);
  requireValue(typeof task.title === 'string' && task.title.length > 3, `tasks.${task.id}: missing title`);
  requireValue(typeof task.next_action === 'string' && task.next_action.length > 5, `tasks.${task.id}: missing next_action`);
  for (const id of task.finding_ids || []) requireValue(findingIds.has(id), `tasks.${task.id}: unknown finding ${id}`);
  for (const id of task.depends_on || []) requireValue(taskIds.has(id), `tasks.${task.id}: unknown dependency ${id}`);
}
for (const run of runs) {
  requireValue(/^[0-9a-f]{40}$/.test(run.head_sha || ''), `runs.${run.id}: invalid head_sha`);
  requireValue(['success', 'failure', 'cancelled', 'timed_out', 'action_required', 'neutral'].includes(run.conclusion), `runs.${run.id}: invalid conclusion`);
  requireValue(Number.isInteger(run.run_id), `runs.${run.id}: missing numeric run_id`);
}
for (const item of inbox) {
  requireValue(['CAPTURED', 'TRIAGE_REQUIRED', 'PROMOTED', 'DEFERRED', 'DUPLICATE', 'REJECTED'].includes(item.status), `inbox.${item.id}: invalid status ${item.status}`);
}
for (const decision of decisions) requireValue(validDate(decision.date), `decisions.${decision.id}: invalid date`);
for (const release of releases) requireValue(typeof release.acceptance_criterion === 'string' && release.acceptance_criterion.length > 10, `releases.${release.id}: acceptance criterion required`);
requireValue(/^[0-9a-f]{40}$/.test(state.latest_validation?.tested_head || ''), 'state.json: full quality tested_head must be a commit SHA');
requireValue(/^[0-9a-f]{40}$/.test(state.latest_validation?.diagnostic_tested_head || ''), 'state.json: diagnostic_tested_head must be a commit SHA');
requireValue(runs.some((run) => run.kind === 'QUALITY_GATE' && run.run_id === state.latest_validation.quality_run_id && run.run_number === state.latest_validation.quality_run_number && run.conclusion === 'success' && run.head_sha === state.latest_validation.tested_head), 'runs.jsonl: latest full CI record must match state run id, number, success and tested HEAD');
requireValue(runs.some((run) => run.kind === 'TARGETED_DIAGNOSTIC' && run.run_id === state.latest_validation.diagnostic_run_id && run.run_number === state.latest_validation.diagnostic_run_number && run.conclusion === 'success' && run.head_sha === state.latest_validation.diagnostic_tested_head), 'runs.jsonl: diagnostic record must match its exact tested HEAD');
requireValue(state.current_task_id && taskIds.has(state.current_task_id), 'state.json: current_task_id must reference a task');

if (errors.length) {
  console.error(`Project-control validation failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

const jsonSourceNames = ['state.json', 'tasks.json', 'findings.json', 'fixes.json', 'decisions.json', 'inbox.json', 'releases.json'];
const canonicalJsonSources = jsonSourceNames.map((name) => `${name}\n${JSON.stringify(readJson(name))}`);
const canonicalRunSource = `runs.jsonl\n${runs.map((run) => JSON.stringify(run)).join('\n')}`;
const sourcePayload = [...canonicalJsonSources, canonicalRunSource].join('\n');
const sourceDigest = crypto.createHash('sha256').update(sourcePayload).digest('hex');
const taskById = new Map(tasks.map((task) => [task.id, task]));
const currentTask = taskById.get(state.current_task_id);
const dateLabel = state.updated_at.slice(0, 10);
const md = (s = '') => String(s).replaceAll('|', '\\|').replaceAll('\n', ' ');
const priorityRank = { P0: 0, P1: 1, P2: 2, P3: 3 };
const orderedTasks = [...tasks].sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority] || a.sequence - b.sequence);
const openTasks = orderedTasks.filter((task) => !['DONE', 'DEFERRED'].includes(task.status));
const doneTasks = orderedTasks.filter((task) => task.status === 'DONE');
const deferredTasks = orderedTasks.filter((task) => task.status === 'DEFERRED');
const latestRuns = [...runs].sort((a, b) => b.run_id - a.run_id);

const snapshot = `# Project Snapshot\n\n> Generated from \`project-control/*.json\` and \`runs.jsonl\`. Do not edit manually.\n> Updated: ${state.updated_at} · Source SHA-256: \`${sourceDigest}\`\n\n## Current repository state\n\n| Field | Verified value |\n|---|---|\n| Repository | \`${state.repository.full_name}\` |\n| Branch | \`${state.repository.branch}\` |\n| Branch HEAD recorded at snapshot | \`${state.repository.branch_head}\` |\n| Main HEAD | \`${state.repository.main_head}\` |\n| PR | [#${state.pull_request.number}](${state.pull_request.url}) — ${state.pull_request.state.toUpperCase()} / ${state.pull_request.draft ? 'DRAFT' : 'READY'} / ${state.pull_request.merged ? 'MERGED' : 'NOT MERGED'} |\n| Active workstream | ${md(state.active_workstream)} |\n\n## Latest verified gates\n\n| Gate | Result | Tested HEAD | Run |\n|---|---|---|---|\n| Full quality gate | SUCCESS | \`${state.latest_validation.tested_head}\` | [CI #${state.latest_validation.quality_run_number}](${state.latest_validation.quality_url}) |\n| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | \`${state.latest_validation.diagnostic_tested_head}\` | [Diagnostic #${state.latest_validation.diagnostic_run_number}](${state.latest_validation.diagnostic_url}) |\n\n**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.\n\n## Immediate next task\n\n**${currentTask.id} — ${md(currentTask.title)}** (${currentTask.priority}, ${currentTask.status})\n\n${md(currentTask.next_action)}\n\nEvidence: ${currentTask.evidence.map((item) => `\`${item}\``).join(', ')}\n\n## Open task queue\n\n| ID | Priority | State | Area | Task |\n|---|---:|---|---|---|\n${openTasks.map((task) => `| ${task.id} | ${task.priority} | ${task.status} | ${md(task.area)} | ${md(task.title)} |`).join('\n')}\n\n## Findings requiring attention\n\n| ID | State | Area | Finding |\n|---|---|---|---|\n${findings.map((finding) => `| ${finding.id} | ${finding.state} | ${md(finding.area)} | ${md(finding.title)} |`).join('\n')}\n\n## Completed / deferred items\n\n${[...doneTasks.map((task) => `- ${task.id}: ${task.title} (DONE)`), ...deferredTasks.map((task) => `- ${task.id}: ${task.title} (DEFERRED)`)].join('\n') || '- No tasks are marked DONE or DEFERRED in this initial registry; completed historical work remains in the original audit reports.'}\n\n## Release gates\n\n| Gate | State | Acceptance criterion |\n|---|---|---|\n${releases.map((release) => `| ${release.id} — ${md(release.title)} | ${release.status} | ${md(release.acceptance_criterion)} |`).join('\n')}\n\n## Governance guardrails\n\n- Historical reconciliation reports remain authoritative for their detailed evidence; this snapshot is a navigational/status index.\n- Audit point IDs (#), GitHub Actions run numbers, Git commit counts, and project phases are separate counters.\n- A test result is never generalized beyond its tested scenario and exact HEAD.\n- INBOX capture does not automatically change the active roadmap.\n- Generated output is reproducible; update source JSON/JSONL, then regenerate.\n\n## Recent run ledger\n\n| Record | Result | Run ID | Tested HEAD |\n|---|---|---:|---|\n${latestRuns.slice(0, 6).map((run) => `| ${run.id} | ${run.conclusion.toUpperCase()} | ${run.run_id} | \`${run.head_sha.slice(0, 12)}\` |`).join('\n')}\n`;

const inboxMarkdown = `# Project Inbox\n\n> Generated view of \`project-control/inbox.json\`. Intake is intentionally lightweight.\n> Updated: ${state.updated_at} · Source SHA-256: \`${sourceDigest}\`\n\nThe inbox is a capture buffer for new bugs, regressions, AI/CPU ideas, UI requests, performance opportunities, local-resource/offline work, Android/APK concerns, security observations, and other emergent items. It is **not** the active roadmap.\n\n${inbox.length ? inbox.map((item) => `## ${item.id} — ${md(item.title)}\n\n- Captured: ${item.captured_at}\n- Status: ${item.status}\n- Source: ${md(item.source || 'Not supplied')}\n- Notes: ${md(item.notes || '')}\n`).join('\n') : 'No new inbox items have been captured in this initial version. Add new items to project-control/inbox.json; do not insert untriaged ideas directly into tasks.json.'}\n\n## Triage rules\n\n- Capture first; triage later. The minimum capture record is ID, title, date, source (when known), and a short note.\n- During triage, classify the item as PROMOTED, DEFERRED, DUPLICATE, or REJECTED, or leave it as TRIAGE_REQUIRED / CAPTURED.\n- Promotion must link to a stable TASK/FND/DEC ID. Do not silently rewrite current priorities.\n- Only an evidenced P0 blocker involving safety, data loss, critical security, or project integrity may interrupt the active sequence; record the reason and decision.\n- Review the inbox at milestone boundaries and during planned roadmap review.\n`;

const openItems = `# Open Items Index\n\n> Generated. Detailed evidence remains in the linked source reports.\n> Source SHA-256: \`${sourceDigest}\`\n\n${openTasks.map((task) => `## ${task.id} — ${task.title}\n\n- Priority/state: ${task.priority} / ${task.status}\n- Area: ${task.area}\n- Next action: ${task.next_action}\n- Evidence: ${task.evidence.map((e) => `\`${e}\``).join(', ')}\n- Findings: ${(task.finding_ids || []).join(', ') || 'Not linked'}\n`).join('\n')}`;

const groups = [
  { name: 'Engine', match: (t) => ['Engine', 'OCGCore', 'CPU'].includes(t.area) },
  { name: 'Data', match: (t) => ['Data', 'Content'].includes(t.area) },
  { name: 'Network & Security', match: (t) => ['Network', 'Security'].includes(t.area) },
  { name: 'Platform & Offline', match: (t) => ['Platform', 'Offline'].includes(t.area) },
  { name: 'Release & Quality', match: (t) => ['Release', 'Performance'].includes(t.area) },
];
const mmd = `mindmap\n  root((Yu-Gi-Oh Project))\n    Snapshot\n      Branch ${state.repository.branch}\n      PR #${state.pull_request.number} Draft / Open\n      CI #${state.latest_validation.quality_run_number} SUCCESS\n      Diagnostic #${state.latest_validation.diagnostic_run_number} SUCCESS bounded\n    Current task\n      ${currentTask.id} ${currentTask.title}\n${groups.map((group) => `    ${group.name}\n${orderedTasks.filter(group.match).map((task) => `      ${task.id} ${task.title} [${task.priority}/${task.status}]`).join('\n') || '      No active tasks'}`).join('\n')}\n    Governance\n      INBOX is capture only\n      Detailed audit reports retained\n      No merge or deployment without approval\n`;

const svgEsc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const colors = { READY: '#d97706', OPEN: '#64748b', IN_PROGRESS: '#2563eb', BLOCKED: '#dc2626', DONE: '#16a34a', DEFERRED: '#94a3b8' };
const svgWidth = 1500;
const rootX = 34, rootY = 395, rootW = 220, rootH = 112;
const groupX = 390, groupW = 210, taskX = 820, taskW = 640, taskH = 82;
const wrapText = (value, maxChars = 72) => {
  const words = String(value).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) { lines.push(line); line = word; }
    else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
};
let rows = [];
let yCursor = 42;
for (const group of groups) {
  const groupTasks = orderedTasks.filter(group.match);
  if (!groupTasks.length) continue;
  const rowStart = yCursor;
  for (const task of groupTasks) {
    rows.push({ group: group.name, task, y: yCursor });
    yCursor += 98;
  }
  group.rowTop = rowStart;
  group.rowBottom = yCursor - 98;
  group.centerY = (group.rowTop + group.rowBottom + taskH) / 2;
  yCursor += 34;
}
const svgHeight = Math.max(840, yCursor + 20);
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-labelledby="title desc">\n<title id="title">Yu-Gi-Oh project mindmap</title>\n<desc id="desc">Generated project map. The current task is ${svgEsc(currentTask.id + ' ' + currentTask.title)}. Branch head ${state.repository.branch_head}. Full quality gate CI #${state.latest_validation.quality_run_number} passed on ${state.latest_validation.tested_head}; diagnostic #${state.latest_validation.diagnostic_run_number} passed on ${state.latest_validation.diagnostic_tested_head}.</desc>\n<rect width="100%" height="100%" fill="#f8fafc"/>\n<text x="38" y="34" font-size="22" font-family="Arial,sans-serif" font-weight="700" fill="#0f172a">Project mindmap · generated ${dateLabel}</text>\n<text x="38" y="60" font-size="12" font-family="Arial,sans-serif" fill="#475569">Source SHA-256 ${sourceDigest.slice(0, 20)}… · branch ${svgEsc(state.repository.branch)}</text>\n`;
for (const group of groups.filter((g) => g.centerY)) {
  svg += `<path d="M ${rootX + rootW} ${rootY + rootH / 2} C 315 ${rootY + rootH / 2}, 315 ${group.centerY}, ${groupX} ${group.centerY}" fill="none" stroke="#94a3b8" stroke-width="3"/>\n`;
  svg += `<path d="M ${groupX + groupW} ${group.centerY} C 690 ${group.centerY}, 700 ${group.centerY}, ${taskX} ${group.centerY}" fill="none" stroke="#cbd5e1" stroke-width="2"/>\n`;
  svg += `<rect x="${groupX}" y="${group.centerY - 31}" width="${groupW}" height="62" rx="14" fill="#e2e8f0" stroke="#64748b"/>\n<text x="${groupX + groupW/2}" y="${group.centerY + 5}" text-anchor="middle" font-size="16" font-family="Arial,sans-serif" font-weight="700" fill="#0f172a">${svgEsc(group.name)}</text>\n`;
}
svg += `<rect x="${rootX}" y="${rootY}" width="${rootW}" height="${rootH}" rx="18" fill="#0f172a"/>\n<text x="${rootX+rootW/2}" y="${rootY+42}" text-anchor="middle" font-size="19" font-family="Arial,sans-serif" font-weight="700" fill="#fff">Yu-Gi-Oh Project</text>\n<text x="${rootX+rootW/2}" y="${rootY+69}" text-anchor="middle" font-size="12" font-family="Arial,sans-serif" fill="#cbd5e1">CI #${state.latest_validation.quality_run_number} · PASS</text>\n<text x="${rootX+rootW/2}" y="${rootY+88}" text-anchor="middle" font-size="11" font-family="Arial,sans-serif" fill="#cbd5e1">PR #${state.pull_request.number} · Draft</text>\n`;
for (const row of rows) {
  const task = row.task;
  const stroke = colors[task.status] || '#64748b';
  const current = task.id === currentTask.id;
  svg += `<path d="M ${groupX+groupW} ${groups.find(g=>g.name===row.group).centerY} C 690 ${groups.find(g=>g.name===row.group).centerY}, 720 ${row.y+taskH/2}, ${taskX} ${row.y+taskH/2}" fill="none" stroke="#cbd5e1" stroke-width="1.5"/>\n`;
  svg += `<rect x="${taskX}" y="${row.y}" width="${taskW}" height="${taskH}" rx="12" fill="${current ? '#fffbeb' : '#ffffff'}" stroke="${stroke}" stroke-width="${current ? 3 : 1.5}"/>\n`;
  const titleLines = wrapText(`${task.id} · ${task.title}`, 72);
  titleLines.forEach((line, index) => {
    svg += `<text x="${taskX+18}" y="${row.y+22+(index*17)}" font-size="13" font-family="Arial,sans-serif" font-weight="700" fill="#0f172a">${svgEsc(line)}</text>\n`;
  });
  svg += `<text x="${taskX+18}" y="${row.y+67}" font-size="11" font-family="Arial,sans-serif" fill="#475569">${svgEsc(task.priority)} / ${svgEsc(task.status)}${current ? ' · NEXT' : ''}</text>\n`;
}
svg += `<text x="38" y="${svgHeight-20}" font-size="11" font-family="Arial,sans-serif" fill="#64748b">Generated from project-control JSON/JSONL · Detailed evidence stays in AUDIT reports · not a release-readiness certificate</text>\n</svg>\n`;

const runLedger = `# Project Run Ledger

> Generated from project-control/runs.jsonl (append-only). Do not edit manually.
> Updated: ${state.updated_at} · Source SHA-256: \`${sourceDigest}\`

| Record | Kind | Run # | Result | Tested HEAD | Run |
|---|---|---:|---|---|---|
${[...runs].sort((a, b) => a.run_id - b.run_id).map((run) => `| ${run.id} | ${run.kind} | ${run.run_number} | ${run.conclusion.toUpperCase()} | \`${run.head_sha.slice(0, 12)}\` | [Open](${run.url}) |`).join('\n')}
`;

const outputs = new Map([
  ['PROJECT_SNAPSHOT.md', snapshot],
  ['PROJECT_INBOX.md', inboxMarkdown],
  ['project-control/generated/OPEN_ITEMS.md', openItems],
  ['project-control/generated/RUN_LEDGER.md', runLedger],
  ['project-control/generated/PROJECT_MINDMAP.mmd', mmd],
  ['project-control/generated/PROJECT_MINDMAP.svg', svg],
]);
let stale = [];
for (const [relative, content] of outputs) {
  const full = path.join(ROOT, relative);
  if (CHECK_ONLY) {
    if (!fs.existsSync(full) || fs.readFileSync(full, 'utf8') !== content) stale.push(relative);
  } else {
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}
if (CHECK_ONLY && stale.length) {
  console.error(`Generated project-control files are stale or missing:\n- ${stale.join('\n- ')}\nRun: node scripts/project-control.mjs`);
  process.exit(1);
}
console.log(`Project-control validation PASS: ${tasks.length} tasks, ${findings.length} findings, ${fixes.length} fixes, ${decisions.length} decisions, ${inbox.length} inbox items, ${releases.length} release gates, ${runs.length} run records.`);
console.log(`Generated source digest: ${sourceDigest}`);
if (CHECK_ONLY) console.log(`Generated files are current (${outputs.size}/${outputs.size}).`);

# Project-control data model

This directory contains the canonical, machine-readable registry for **current project state and active control records**. It is not a replacement for the historical audit corpus.

## Files

- `state.json`: current branch, PR, exact verified quality-run baseline, active workstream and migration boundary.
- `tasks.json`: active/deferred task queue, stable `TASK-*` IDs and dependencies.
- `findings.json`: current known gaps/risks, stable `FND-*` IDs and evidence boundaries.
- `fixes.json`: repair ledger for new structured records. Historical repairs remain in `PROJECT_REPAIR_LOG.md` until reconciled.
- `decisions.json`: rationale for project-control design decisions.
- `inbox.json`: low-friction capture buffer; no automatic roadmap promotion.
- `releases.json`: explicit release acceptance gates and current state.
- `runs.jsonl`: append-only CI/diagnostic evidence. One JSON object per line; never edit prior records to change history. Add a correction/superseding record instead.
- `generated/OPEN_ITEMS.md`: generated active-task index.
- `generated/RUN_LEDGER.md`: retained legacy run-ledger snapshot; it is not a live generated view. Use `runs.jsonl` and `PROJECT_SNAPSHOT.md` for current run status.
- `generated/PROJECT_MINDMAP.mmd` and `generated/PROJECT_MINDMAP.svg`: generated task-map projections.
- Root `PROJECT_SNAPSHOT.md` and `PROJECT_INBOX.md`: generated live status and intake views.
- `AUDIT/HANDOFF_LATEST.md`: detailed handoff/evidence history; maintained as an audit report, not a generated project-control view.

## Status semantics

Task states: `READY`, `OPEN`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `DEFERRED`.
Priorities: `P0` to `P3`; priority is not the same as urgency.
Finding states are descriptive and must preserve bounded/partial/not-proven distinctions.
Inbox statuses: `CAPTURED`, `TRIAGE_REQUIRED`, `PROMOTED`, `DEFERRED`, `DUPLICATE`, `REJECTED`.

## Operating rules

1. Use stable IDs; never recycle an ID.
2. Record source evidence and exact tested SHA/run whenever a claim depends on execution.
3. A finding and a task are different: a finding captures a fact/risk; a task captures work to do.
4. A fix record must link to its finding, commit, regression test, and validation evidence.
5. Keep detailed chronology and failed attempts in the established audit/reconciliation reports. Do not condense away historical evidence.
6. Generated files are projections. Edit source JSON/JSONL and regenerate; do not manually edit generated outputs.
7. Initial data migration is intentionally partial. Do not interpret an empty fixes/inbox list as proof that the historical project had no repairs or ideas.

## Commands

- `node scripts/project-control.mjs` — validate sources and regenerate all generated views.
- `node scripts/project-control.mjs --check` — validate sources and fail if any of the five generated views are missing or stale.

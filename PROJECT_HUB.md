# Project Hub

This is the entry point for current project navigation. **The structured records under `project-control/` are authoritative for the current active queue and verified control state.** Detailed historical evidence remains in the established audit, repair and phase ledgers; this hub does not replace them.

## Current overview

- [Project Snapshot](PROJECT_SNAPSHOT.md) — generated branch/PR/CI state, immediate next task, open queue and limits.
- [Project Mindmap source](project-control/generated/PROJECT_MINDMAP.mmd) · [SVG mindmap](project-control/generated/PROJECT_MINDMAP.svg) — generated visual map from the same task registry.
- [Project Inbox](PROJECT_INBOX.md) — generated capture buffer for new issues and ideas.
- [Open Items](project-control/generated/OPEN_ITEMS.md) — generated actionable queue.
- [Run Ledger](project-control/generated/RUN_LEDGER.md) — generated, searchable view of every registered CI and diagnostic run.
- [Latest Handoff](project-control/generated/LATEST_HANDOFF.md) — generated concise continuation brief.

## Canonical records

- [Current state](project-control/state.json)
- [Tasks](project-control/tasks.json)
- [Findings / risks](project-control/findings.json)
- [Fix registry](project-control/fixes.json)
- [Decisions](project-control/decisions.json)
- [Inbox data](project-control/inbox.json)
- [Release gates](project-control/releases.json)
- [Append-only CI and diagnostic run ledger](project-control/runs.jsonl)
- [Data model and operating rules](project-control/README.md)

## Detailed evidence archive

| Purpose | Existing source of detailed evidence |
|---|---|
| Latest CI #1072 and SELECT_SUM Diagnostic #107 reconciliation | `AUDIT/RECONCILIATION_2026-12-11_CI1072_PROJECT_CONTROL_AND_DIAGNOSTIC_107.md` |
| Current/historical engine findings | `AUDIT/MASTER_AUDIT.md` and `AUDIT/HANDOFF_LATEST.md` |
| Inventory and subsystem review | `AUDIT/PROJECT_INVENTORY.md` |
| Audit-point reconstruction and ID boundaries | `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md` |
| Test history and exact outcomes | `PROJECT_TEST_RESULTS.md` and `AUDIT/RECONCILIATION_*.md` |
| Feature coverage and limitations | `PROJECT_FEATURE_MATRIX.md` |
| Repairs and remaining risks | `PROJECT_REPAIR_LOG.md` and `REMAINING_RISKS.md` |
| Project phase history | `docs/PHASE_LEDGER_0_100_2026-11-28.md` |
| Engine quality roadmap | `docs/ENGINE_QUALITY_ROADMAP_AR.md` |
| Full project audit (Arabic) | `docs/COMPLETE_PROJECT_AUDIT_AR.md` |
| Android performance plan | `docs/ANDROID_PERFORMANCE_PLAN_AR.md` |
| Ordered execution plan | `NEXT_STEPS.md` (historical detail retained; use generated Snapshot/Tasks for current active queue) |

## Source-of-truth rules

1. `project-control/*.json` owns current branch/PR/active task/finding/decision/inbox/release state.
2. `project-control/runs.jsonl` is append-only and owns newly registered CI/diagnostic run records. Original GitHub run logs and historical reconciliation documents remain the evidence sources.
3. The generated Markdown/mindmap outputs are views, not independent ledgers.
4. Do not copy the same live task status manually into several documents. Link to its stable ID instead.
5. Historical documents are preserved as evidence, even where their old snapshot overlays are superseded. Use the exact current state in the generated Snapshot.
6. Distinguish project audit IDs (`#`), GitHub Actions run numbers, commit ancestry counts and project phase numbers. They are not interchangeable.
7. No merge to `main`, production deployment or production code changes without the applicable review/approval gates recorded in the project.

## Validation and regeneration

```bash
node scripts/project-control.mjs
node scripts/project-control.mjs --check
```

The checker validates IDs, references, statuses, dates, SHA formats, exact tested HEADs and freshness of generated views. CI runs the same check. The initial registry deliberately covers the current control state and active queue only; bulk historical migration is a separate reconciliation task and must not be guessed.

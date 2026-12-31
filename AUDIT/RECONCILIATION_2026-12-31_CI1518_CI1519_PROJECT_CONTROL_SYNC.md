# CI #1518 and #1519 — Project Control post-sync validation reconciliation

**Date:** 31 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Scope:** documentation and CI-run ledger only; no application source or test behavior changed.

## CI #1518

- Run: [#1518](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52899447335)
- Tested commit: `3c1d020b8288b6f69aac5fa729ddeb6a7dd60d27`
- Workflow: **SUCCESS**.
- Source-scope job `163770382871`: **SUCCESS**.
- Project Control job `163770383200`: **SUCCESS**.
- Node 24 application job `163770529006`: **SKIPPED** (docs-only).
- Validator: 292 run records, 5/5 generated views, digest `84bcd3ed8f7a34ca45650769a753b8fc70ee2fa08607d4b0dd03eef312b22a74`.

The state file already cited #1518 as the successful post-sync validation, but the append-only `project-control/runs.jsonl` was missing `RUN-CI-1518`.

## CI #1519

- Run: [#1519](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52900064600)
- Tested commit: `da57a61dd23ab80afa3e45e1ac1d34544f4f6561`
- Workflow: **SUCCESS**.
- Source-scope job `163772406851`: **SUCCESS**.
- Project Control job `163772407270`: **SUCCESS**.
- Node 24 application job `163772542728`: **SKIPPED** (docs-only).
- Validator: 292 run records, 5/5 generated views, digest `02cb9e37a5c88b602509bccd837e181538eb6458ff9396a28e6beea9244d4fb4`.

CI #1519 rechecked the preceding 292-record state and its generated projections. It did not execute application-quality tests.

## Interpretation and synchronization

- Both workflows passed source-scope and Project Control validation.
- Neither ran Node 24 / OCGCore / CPU / build / manifest application-quality tests.
- The latest full application-quality run remains [CI #1517](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469), tested on `cd12b44ba65e35baddbfcf8464dcebe4928ae175`.
- [SELECT_SUM Diagnostic #337](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435) remains a bounded six-case diagnostic, not proof of universal SELECT_SUM parity.
- Both missing runs are appended; canonical ledger count is now 294. The five active generated Project Control views are regenerated. Legacy `generated/RUN_LEDGER.md` and `generated/LATEST_HANDOFF.md` are archive snapshots and remain unchanged.
- No application source, tests, dependencies, workflows, `main`, or PR merge state changed.

## Immediate next task

**TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes** (P1 / OPEN).

Continue source-backed tracing for a genuine original-card mandatory SELECT_SUM prompt and pointer/zone/controller-order edge cases. Keep the test-only packed zero-low callback and synthetic mandatory-list contract separate from official-card proof. Keep Drytron Mu Beta Fafnir blocked until its original pinned CDB rows are available. FND-002 remains **PARTIAL / NOT PROVEN**; no universal parity claim is supported.

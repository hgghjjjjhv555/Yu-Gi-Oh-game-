# Reconciliation — CI #1154 / SELECT_SUM Diagnostic #189 / Project Control synchronization

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123` · **Observed HEAD:** `b1ecccec42be3180cd16f36bef7258c34d29db2e`

## CI #1154 — Project Control failure

[Workflow run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137158)

- Checked out exact commit `b1ecccec42be3180cd16f36bef7258c34d29db2e`.
- `node scripts/project-control.mjs --check` reported four stale derived views: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, and `project-control/generated/PROJECT_MINDMAP.svg`.
- Source-scope detection passed. The full application job was skipped for docs/control-only changes.
- No engine, unit, integration, browser, build or fuzz test ran in #1154; this is not an application regression. The failed run is retained as a separate ledger record.

## SELECT_SUM Diagnostic #189 — bounded pinned-Core evidence

[Workflow run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137147) · **15/15 steps and 2/2 focused tests passed**.

Pinned inputs: `ocgcore-wasm@0.1.6`; WASM `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`; Project Ignis CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

- Natural exact-sum candidate order `[4,2,3,3]` accepted a valid `4+2` response.
- Permuted order `[3,3,2,4]` received a deliberately incomplete `4`-only test response; Core emitted a genuine exact-sum RETRY, then accepted `3+3`. This proves Core rejects that controlled invalid response; it does not establish a naturally occurring CPU/player defect.
- Two authentic Tokusano Shinkyojin mixed-zone cases had retry counts `[0,0]`.
- The `must=1` mandatory-list test is synthetic API-contract evidence only.
- Official Ferret Flames (`31044787`) invoked opponent-side `SelectWithSumGreater(1-tp, Card.GetAttack, diff)`: player 1 had three 3000-ATK candidates against threshold 5000; CPU selected two (6000); Adapter/Lockstep accepted; Core accepted with no RETRY and moved the selected physical monsters to the opponent Deck.

Artifact: [#16665843389](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137147/artifacts/16665843389), 2,988 bytes.

## Project Control reconciliation

- The ledger now contains 147 records, including separate entries for failed CI #1154 and successful Diagnostic #189.
- State now points to Diagnostic #189. The last full application-quality baseline remains CI #1148 on `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13`; the docs-only diagnostic does not replace it.
- Latest successful Project Control validation remains #1153; #1154 is preserved as the latest failed attempt pending fresh validation.
- Five generated views were rebuilt from canonical JSON/JSONL using the current generator rules. A follow-up workflow must certify them; no pass is claimed before that run.

## TASK-003

TASK-003 remains **OPEN**. The diagnostic adds candidate-order evidence, a controlled invalid-answer Core RETRY, mixed-zone checks, synthetic mandatory API behavior and the official Ferret Flames opponent-side greater-sum path. It does **not** prove an official live CardScript caller that passes a non-empty mandatory group into `SELECT_SUM`. FND-002 and overall SELECT_SUM remain **PARTIAL / NOT PROVEN**.

Next: locate reachable non-empty mandatory-group callers in the exact pinned official CardScripts and reproduce any candidate using real pinned Core and captured prompt fields before changing production code.

No production Adapter/Core, Lua, CDB, WASM, card data or UI behavior changed. `main` remains untouched; PR #2 remains OPEN / DRAFT / NOT MERGED.

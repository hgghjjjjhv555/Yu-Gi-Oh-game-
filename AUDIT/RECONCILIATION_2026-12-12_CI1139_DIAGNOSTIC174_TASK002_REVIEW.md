# Reconciliation — CI #1139 failure / SELECT_SUM Diagnostic #174 / Task-002 fixture review — 12 December 2026

## Workflow results

- CI #1139: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49002419481), exact HEAD `0693d1c96a720f9f8b5eb1b436cb963e91d646d8`. Source-scope detection passed and correctly skipped the full application job; Project Control validation failed because `PROJECT_SNAPSHOT.md` and `project-control/generated/PROJECT_MINDMAP.svg` did not exactly match the canonical generator output. This is a docs-generation failure caused by the prior incomplete manual patch, not an engine failure.
- Diagnostic #174: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49002419332), exact HEAD `0693d1c96a720f9f8b5eb1b436cb963e91d646d8`; 15/15 steps and 1/1 focused test passed. Both diagnostic WASM variants built, wrapper rebundled, traces/snapshots uploaded. Artifact `16629125591`, SHA-256 `acfdc36c23d01fcaaee7dd0054624d9bf8b5fc9ce0789cab6cdcf7f86f6d94bf`.

## SELECT_SUM evidence remains bounded

Puppet Magic natural 4+2 accepted; permuted incomplete 4-only caused genuine pinned-Core RETRY then valid 3+3 accepted. Two authentic Tokusano Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list contract passed its test fixture but does not prove official live caller reachability. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## TASK-002 / CI #1122 fixture review

CI #1122 failed at `tests/integration/ocgcore.test.ts:6388` on exact tested HEAD `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0`. The test expected both Feral Imp and Kuriboh in the post-source-departure hint-549 candidates; the actual trace contained only Blue-Eyes White Dragon and Feral Imp. Dark Elf then attacked Feral Imp; the later Battle Ox prompt contained only Battle Ox and the CPU declined to attack. `rejected=[]`.

Important test-design finding: despite its title, the fixture does not assert a positive natural Core RETRY. It records `rejected` but the assertion expects an empty list. Therefore CI #1122 neither proves a natural RETRY nor proves the intended Battle Ox follow-up. Treat this as a fixture/expectation mismatch, not a production defect. Before changing the fixture, capture/assert the initial field and move events to determine why Kuriboh is absent. Separate the source-departure continuation test from a natural-RETRY test; the latter must require `rejected.length > 0` and capture the exact repeated prompt fingerprint. No production change is justified.

## Project Control synchronization

- Appended `RUN-CONTROL-1139` (failure preserved) and `RUN-SELECT-SUM-174` (success); ledger now **118 records**.
- State records #1139 as the latest Project Control attempt (failed docs check) and #174 as the latest bounded diagnostic. CI #1134 remains the latest full application gate. Main and the last fully validated code/test HEAD remain unchanged.
- Regenerated all five derived views using the exact generator serialization. Fresh CI validation is required for this 118-record sync.

## Next actions

1. Validate 118 records and five generated views with a fresh Project Control `--check` and source-scope CI.
2. Continue TASK-002 with test-only instrumentation of initial field state/move events; do not edit production behavior or claim natural RETRY from CI #1122.
3. Continue TASK-003 official non-empty mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure. PR #2 remains OPEN/DRAFT/NOT MERGED; main unchanged; no deployment.

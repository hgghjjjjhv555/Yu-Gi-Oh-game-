# Reconciliation — CI #1143 / SELECT_SUM Diagnostic #178 / Project Control sync — 12 December 2026

## Verified results

- CI #1143: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49005260011), exact HEAD `453480ca0e814a1218d384ee2cb5b81de3e27c45`; Project Control and source-scope passed, 125 canonical records validated, and all five generated views were current (5/5). Full app job skipped correctly for docs-only changes.
- Diagnostic #178: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49005259957), exact HEAD `453480ca0e814a1218d384ee2cb5b81de3e27c45`; 15/15 workflow steps and 1/1 focused test passed. Both pinned diagnostic WASM variants built, npm wrapper rebundled, and traces/snapshots uploaded. Artifact `16629583162`, SHA-256 `6562bb710d738e7d28748026bad815dfbc377fd1ec8f0c097b18844b937cd59d`.

## Bounded SELECT_SUM evidence

Puppet Magic exact 4+2 accepted. Permuted incomplete 4-only response caused a genuine pinned-Core RETRY, followed by accepted 3+3. Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list fixture (must=1) rejected optional-only and accepted mandatory-plus-optional across Adapter/CPU/Lockstep. This remains API-contract evidence only; official live CardScript caller reachability for non-empty mandatory groups is unproven. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## Project Control synchronization

- Appended `RUN-CONTROL-1143` and `RUN-SELECT-SUM-178`; ledger now **127 records**.
- State points to CI #1143 and Diagnostic #178; CI #1142 remains the latest full application gate on source/test HEAD `e9c16b42d7b9d99899671d582dbe61b8157846df`.
- Regenerated the five derived views from canonical JSON/JSONL. CI #1143 ran before these two new records, so a fresh check is required.

## Next actions

1. Validate the 127-record ledger and five generated views with a fresh Project Control/source-scope CI check.
2. Continue TASK-002's bounded MUST_ATTACK lifecycle and natural restricted-target RETRY investigation; keep no-RETRY source-departure evidence separate from injected negative controls.
3. Continue TASK-003 official non-empty mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure is warranted. PR #2 remains OPEN / DRAFT / NOT MERGED; main unchanged; no deployment occurred.

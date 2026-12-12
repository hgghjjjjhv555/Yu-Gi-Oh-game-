# Reconciliation — CI #1141 / SELECT_SUM Diagnostic #176 / TASK-002 test clarification — 12 December 2026

## Verified workflow results

- CI #1141: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49003471443), exact HEAD `e9d2845ee0531ef78624a456d7df7b108048fb3d`; Project Control and source-scope passed, all five generated views current (5/5), and 120 canonical records validated. Full Node 24 application job skipped correctly for documentation-only changes.
- Diagnostic #176: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49003471529), exact HEAD `e9d2845ee0531ef78624a456d7df7b108048fb3d`; 15/15 steps and 1/1 focused test passed. Both pinned diagnostic WASM variants built, wrapper rebundled and traces/snapshots uploaded. Artifact `16628799056`, SHA-256 `f265c9f4f2942d201724d48f03bd568df27abbb0b2225452ceee3e1f3972c167`.

## Bounded SELECT_SUM result

Puppet Magic natural 4+2 exact-sum accepted. Permuted incomplete 4-only caused genuine pinned-Core RETRY, then valid 3+3 accepted. Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list evidence is API-contract-only; official live caller reachability is unproven. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## TASK-002 / CI #1122 fixture clarification

At exact HEAD `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0`, the failing test initially placed only Malicious Fiend, Blue-Eyes and Feral Imp. After Compulsory returned the source to the Extra Deck, Dark Elf attacked and destroyed Feral Imp. The test checked the field after the duel and incorrectly required Feral Imp to remain. Kuriboh was not present in that original setup. This was a stale final-state expectation, not a natural Core RETRY or a production defect.

The corrected later fixture added Kuriboh. CI #1123 and #1126 passed the Battle Ox -> Kuriboh continuation with `rejected=[]`. The test is now explicitly named as a source-departure continuation without Core RETRY, records the first BattleCmd field snapshot and move events, and asserts `rejected=[]`.

## Project Control synchronization

- Appended `RUN-CONTROL-1141` and `RUN-SELECT-SUM-176`; ledger now **122 records**.
- State points to CI #1141 and Diagnostic #176. CI #1134 remains the latest full application gate; last fully validated code/test HEAD and main HEAD remain unchanged.
- Regenerated the five derived views and updated TASK-002's next action.
- The new commit includes a test-only change; a fresh full source/test quality gate is required before accepting it.

## Next actions

1. Verify the new real-Core source/test quality gate for the clarified no-RETRY continuation test.
2. Continue TASK-002's separate search for later source departure during attack replay and a genuine natural restricted-target Core RETRY.
3. Continue TASK-003 official mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure. PR #2 remains OPEN / DRAFT / NOT MERGED; main unchanged; no deployment.

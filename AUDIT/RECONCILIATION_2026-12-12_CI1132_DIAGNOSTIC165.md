# Reconciliation — CI #1132 / SELECT_SUM Diagnostic #165 — 12 December 2026

## Verified repository and workflow state

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Tested branch head: `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`
- [Full quality CI #1132](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987): **SUCCESS**. The full Node 24 job completed, and Project Control validation plus source-scope detection passed.
- Full quality job: `150625116052`; 24/24 workflow steps completed successfully.
- Unit tests: **869 passed / 0 failed / 0 skipped**.
- OCGCore and duel integration: **181 passed / 0 failed / 1 skipped (182 total)**. The skipped permutation diagnostic is separately executed by the targeted diagnostic workflow; it is not counted as a pass in this integration total.
- [SELECT_SUM pinned-Core Diagnostic #165](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998): **SUCCESS**, 15/15 workflow steps and 1/1 focused diagnostic test. Both diagnostic WASM variants were built with compile-time-only trace instrumentation.
- CI artifact: `16615579250`, `card-coverage-manifest.zip`, 2,623,620 bytes, SHA-256 `4d477fa8a0e05e3b80830ecdddaef24a09e214023842d3fd9b7cec078ae98e28`.
- Diagnostic artifact: `16615683252`, `select-sum-pinned-core-order-diagnostic.zip`, 2,139 bytes, SHA-256 `d216d6f30de897b9d0f94119f1773d6aa4cfbc461218e7ff3c497fb3f38eb96e`.
- PR #2 remains OPEN / DRAFT / NOT MERGED. Base `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. No deployment occurred.

## New authentic greater-sum Ritual coverage

The test-only addition in `tests/integration/ocgcore-ritual-forced-material.test.ts` now passes on the pinned real OCGCore WASM and original official card scripts.

- Original `Prediction Ritual` activates and selects the original `Tarotrei` Ritual target.
- The live Core prompt is `SELECT_SUM`, with `amount=9` and the greater-than wire flag `select_max=1`.
- The exact physical candidates include two Blue-Eyes White Dragon instances (each contribution 8, one from hand and one from field) and Battle Ox (contribution 4, on field).
- The live official prompt's `selects_must` list is empty. This scenario therefore does **not** prove an official caller supplies a non-empty mandatory group.
- The mapped Adapter finds a legal greater-sum response; `validResponseFor` confirms the exact prompt/response pair is accepted by the Lockstep contract.
- The original Ritual procedure summons Tarotrei; every selected physical material reaches a Graveyard; `coreRetries=0`.
- The test also checks the official pinned `Prediction Ritual` script registration and the pinned `proc_ritual.lua` greater-sum helper.

The log trace is:
```json
{"amount":9,"selectMax":1,"min":0,"max":0,"mandatory":[],"candidates":[{"code":89631139,"amount":8,"controller":0,"location":2,"sequence":1},{"code":89631139,"amount":8,"controller":0,"location":4,"sequence":0},{"code":5053103,"amount":4,"controller":0,"location":4,"sequence":1}]}
```

The separate Soul Exchange → End of the World → Demise test also passed. The existing Ritual Raven / Contract with the Abyss and Black Luster Ritual live SELECT_SUM tests passed in the same integration run.

## Diagnostic #165 classification and limits

The diagnostic artifact retains classification `PARTIAL_BOUNDED_PASS_WITH_SYNTHETIC_MANDATORY_CONTRACT`. It repeats the natural Puppet Magic exact-sum and permuted-order cases, two authentic Tokusano Shinkyojin mixed-zone cases, and a separately labelled in-memory synthetic mandatory-list contract fixture. The synthetic fixture is not official-card behavior evidence and must not be conflated with the new Prediction Ritual greater-sum integration test.

**FND-002 and TASK-003 remain open. SELECT_SUM remains PARTIAL / NOT_PROVEN.** Still unproven: an official live-script caller with a non-empty mandatory group, all mixed-controller combinations, pointer/card ordering boundaries, zero-contribution boundaries, and exhaustive caller reachability.

## Change boundary

- The only code change in this test round is the test file above: correct catalog-ID lookup for Blue-Eyes, numeric `select_max === 1` assertion, and a diagnostic trace line.
- No production engine, Adapter, CPU, official Lua, CDB, WASM, or OCGCore source was changed.
- No production behavior patch is justified by these results.

## Follow-up and governance

1. Reconcile this evidence into `project-control/tasks.json`, `state.json`, `findings.json`, and `runs.jsonl`; regenerate the five derived Project Control views using `node scripts/project-control.mjs`, then validate with `node scripts/project-control.mjs --check`.
2. Keep TASK-003 / FND-002 open and prioritize a source-backed official caller or additional real-Core edge cases; do not relabel the family as fully passed.
3. Keep TASK-002 / FND-001 separate; the Ritual test provides no evidence about MUST_ATTACK natural RETRY.
4. Preserve the separate diagnostic SKIP in the full integration total; Diagnostic #165 is its own passing workflow.
5. The CI output also contains existing maintenance warnings (including dependency audit findings and build/deprecation warnings); assess those separately rather than silently changing dependencies in this test-only round.
6. No merge to `main`, PR merge, or deployment without explicit approval.

## Evidence links

- CI #1132: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987
- SELECT_SUM Diagnostic #165: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998
- Tested HEAD: `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`
- Test: `tests/integration/ocgcore-ritual-forced-material.test.ts`

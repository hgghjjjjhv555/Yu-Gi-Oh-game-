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

## Follow-up verification — Full CI #1133 / SELECT_SUM Diagnostic #168 (12 December 2026)

- Exact tested HEAD: `ada78f92ccce426a80951d389fa25b052435480f`.
- [Full quality CI #1133](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070): **SUCCESS**, all 24/24 workflow steps. Unit 869/869; OCGCore/Duel integration 181 PASS / 0 FAIL / 1 separately executed diagnostic SKIP (182 total); self-check 60 duels (P0 34 wins, P1 26, 0 draws; average 12.7 turns); seeded OCGCore fuzz 100/100 with zero rejected or unanswered responses. Build, browser, DeckEditor desktop/mobile and I/O, Phaser image loader, local Worker/Relay/Trystero WebRTC/PrivateRoom/Lockstep, manifest and message matrix all passed.
- CI coverage artifact `16620920888`, 2,624,392 bytes, SHA-256 `9e8694e98d4430fc5099373a52651497c4480248a9dd0e2000ef33e2b373f566`, expires 26 December 2026.
- [SELECT_SUM Diagnostic #168](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068): **SUCCESS**, 15/15 workflow steps and 1/1 focused test. Artifact `16620851050`, 2,109 bytes, SHA-256 `b30cc1b56ab74effce2343bbee2f9a56a4dcc17de7ac03210e162698175ea9ee`, expires 11 January 2027.
- Diagnostic #168 reproduced Puppet Magic exact-sum acceptance; a candidate-permuted incomplete 4-only response generated Core RETRY, then the valid 3+3 response was accepted (retry counts `[0,1]`). Two authentic Tokusano Shinkyojin mixed-zone cases had retry counts `[0,0]`. The synthetic mandatory-list fixture recorded `must=1`; optional-only caused Core RETRY and mandatory-plus-optional was accepted through Adapter/CPU/Lockstep. This remains synthetic API-contract evidence only.
- CI #1132 (on prior exact code/test HEAD `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`) separately proved the authentic original Prediction Ritual → Tarotrei greater-sum caller: live Core `SELECT_SUM`, `amount=9`, `select_max=1`; two physical Blue-Eyes White Dragon candidates (8 each, Hand/field) and Battle Ox (4, field); Adapter and Lockstep accepted; Tarotrei summoned; selected physical materials reached Graveyard; `coreRetries=0`. The official mandatory list was empty. This does not prove an official non-empty mandatory-list caller.
- `TASK-003` remains OPEN and `FND-002` remains PARTIAL_NOT_PROVEN. Overall SELECT_SUM is not closed. `TASK-002` / `FND-001` is a separate MUST_ATTACK investigation and is unchanged.
- PR #2 remains OPEN / DRAFT / NOT MERGED. `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. No production patch, merge or deployment.

### Project Control synchronization status

CI #1133's Project Control validation and source-scope jobs passed on the pre-synchronization registry snapshot at this HEAD. The canonical `tasks.json`, `state.json`, `findings.json`, `runs.jsonl` and five generated views have **not yet been refreshed with #1132/#165/#1133/#168**. Do not treat the older `PROJECT_SNAPSHOT.md` or run ledger as current for those runs. The next administrative step is to append all four workflow records, update TASK-003/FND-002 and latest-validation state, regenerate all five views using `node scripts/project-control.mjs`, then require a fresh docs-only Project Control validation on the exact synchronization commit.


## Follow-up verification — CI #1134 / Diagnostic #169 and Project Control reconciliation (12 December 2026)

### Exact workflow evidence

- Full [CI #1134](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483) — SUCCESS on exact HEAD `3275094111c9df83c76da0f65565ee3885d6972d`; full Node 24 job `150666333344`; **24/24 workflow steps passed**. Project Control job `150666262620` and source-scope job `150666262932` also passed, but those two jobs ran before this registry refresh and therefore do not verify the updated source records or generated projections.
- Unit tests: **869 passed, 0 failed**. OCGCore/Duel integration: **181 passed, 0 failed, 1 diagnostic-only skip (182 total)**. Self-check: 60 duels, P0 34 wins, P1 26 wins, 0 draws, average 12.7 turns.
- Seeded pinned-Core fuzz: **100/100 duels**, zero rejected or unanswered responses. CPU benchmark, production build, browser routes/Settings/Duel, DeckEditor desktop/mobile and I/O, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and OCGCore message matrix passed.
- Coverage artifact `16621685998`, `card-coverage-manifest`, **2,623,309 bytes**, SHA-256 `166ec2a2cd2743150d6e0b50d27283060e89aa49ffc1a0491ec249a944caea8b`, expires `2026-12-26T14:28:23Z`. Manifest: 3,208 cards; 94 OCGCore message types; 15 review-required handler flags. Fuzz inventory: 651 unique observed codes, 645 manifest matches, six outside, three duplicate manifest rows; this is inventory reconciliation, not a finding of six broken cards or three defects.
- [SELECT_SUM Diagnostic #169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517) — SUCCESS on the same exact HEAD `3275094111c9df83c76da0f65565ee3885d6972d`; job `150666262761`; **15/15 workflow steps and 1/1 focused test passed**. Both pinned diagnostic WASM variants were built and rebundled.
- Diagnostic #169 again accepted the natural Puppet Magic exact-sum case; the permuted incomplete 4-only response caused a genuine Core RETRY and the valid 3+3 response was then accepted (retry counts `[0,1]`). Two authentic Tokusano Shinkyojin Mixed Zone cases had zero RETRY (`[0,0]`). The synthetic mandatory-list fixture still demonstrates the API contract only; it is not an official live-card caller. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Diagnostic artifact `16621650520`, `select-sum-pinned-core-order-diagnostic`, **2,109 bytes**, SHA-256 `562ddd8a7dbb447b7b0e9cab4e86eaeb91f6d4836cebf5e462c48aead29f639`, expires `2027-01-11T14:24:22Z`.

### Canonical registry update

- Appended the six independently verified records for CI #1132, Diagnostic #165, CI #1133, Diagnostic #168, CI #1134 and Diagnostic #169 to `project-control/runs.jsonl`. The run ledger now contains **108 unique records** (102 previous + 6 new); prior failures and earlier runs remain preserved.
- Updated `state.json` to the actual branch head `3275094111c9df83c76da0f65565ee3885d6972d`, main head `dea523b07dc69c222358606f8c5887d98094d956`, latest full CI #1134 and latest targeted diagnostic #169. The state explicitly marks CI #1134's Project Control/source-scope success as **pre-sync**, not validation of this new registry.
- Updated TASK-003 and FND-002 with the authentic Prediction Ritual greater-sum result and Diagnostics #165/#168/#169. **TASK-003 remains OPEN; FND-002 remains PARTIAL_NOT_PROVEN.** The official Prediction Ritual prompt had an empty mandatory list. The synthetic mandatory-list fixture remains clearly separated from live official caller evidence.
- Refreshed REL-GATE-001's bounded automated baseline to CI #1134 without changing its BOUNDED_PASS status or its external-network/device/offline limitations. TASK-002 / FND-001 were not changed by SELECT_SUM evidence.
- Recomputed the five derived views from canonical source records: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, `project-control/generated/PROJECT_MINDMAP.mmd` and `project-control/generated/PROJECT_MINDMAP.svg`. The generator reproduction was first checked byte-for-byte against all five previously generated files on the old source set. The subsequent post-sync CI must execute the repository's original `node scripts/project-control.mjs --check` and pass before the refreshed views are considered verified by CI.
- No FIX item was added; these are evidence/registry updates, not a confirmed production repair. No task was closed and no production code, Lua, CDB, WASM or engine behavior was changed.

### Next action and boundaries

1. Run a fresh CI on this exact synchronization commit; require the Project Control validator, source-scope detector and all five generated-view checks to pass.
2. Only after that verification, resume TASK-002's remaining genuine MUST_ATTACK lifecycle search, keeping it separate from SELECT_SUM.
3. Continue TASK-003's official SELECT_SUM caller/edge investigation. The greater-sum official caller, bounded Puppet Magic/Tokusano traces and synthetic mandatory contract do not complete the family.

The branch remains `audit/engine-quality-roadmap-20261123`; PR #2 remains OPEN / DRAFT / NOT MERGED; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. No merge, main edit, deployment or production patch occurred.


## Post-sync validation — CI #1135

- [CI #1135](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48995964739) passed after the six missing run records and five derived views were synchronized in commit `430847aba685d692e69e9def3984c825de04b1f9`.
- Project Control job `150701102142` reported 12 tasks, 9 findings, 0 fixes, 4 decisions, 0 inbox items, 6 release gates and 108 run records; all five generated views were current with source digest `bd49200f8d6766b1b24db21773d36fd067c02840b5c68ebeb37eb38cd7051773`.
- Source-scope job `150701102501` passed. Full Node 24 application quality job was correctly skipped because the change set was documentation/control-only; CI #1134 remains the latest full application gate.
- Added `RUN-CONTROL-1135` to the append-only ledger and advanced the latest Project Control validation marker in `state.json`. The follow-up check validates this marker update and its regenerated projections.

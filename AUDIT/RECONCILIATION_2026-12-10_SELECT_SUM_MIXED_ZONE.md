# SELECT_SUM Mixed Zone — pinned-Core real-script reconciliation (10 December 2026)

## Disposition

**MIXED_ZONE_BOUNDED_PASS** for the two authentic Tokusano Shinkyojin cases described below. The broader SELECT_SUM family remains **PARTIAL / NOT_PROVEN**. This result does not cover mixed controllers, an authentic non-empty mandatory-group (`selects_must`) path, every official script, or every pointer/order permutation. No production defect was demonstrated and no production source, OCGCore binary, official Lua, CDB row, or game rule was changed.

## Exact test and pinned dependencies

The diagnostic uses the original Project Ignis card script for Tokusano Shinkyojin (passcode `50357013`) from CardScripts commit `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. Its real cost filter admits level-bearing cards that can be sent to the Graveyard as cost and are either face-up or in the activating player's Hand; it then asks Core for an exact Level sum of 10.

Fixture cards:
- Battle Ox — `5053103`, Level 4.
- Giant Soldier of Stone — `13039848`, Level 3 (two physical copies).
- Blue-Eyes White Dragon — `89631139`, Level 8; a real first-turn draw and an additional legal candidate, not a fixture card injected by the test.

The pinned runtime recorded in the passing artifact:
- `ocgcore-wasm@0.1.6`
- WASM source commit: `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`
- OCGCore submodule: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`
- CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- CDB commit: `172462f1e7405c7544cc256471d3310df6e6b7c3`

Tokusano is intentionally outside the app's trimmed runtime card catalog. The test therefore loads the full pinned Project Ignis data bundle for this diagnostic-only original-script scenario. It does not add Tokusano to the production catalog or claim that this card is shipped in the trimmed runtime bundle.

## Two genuine Mixed Zone duels

Both configurations reach a live Core `SELECT_SUM`, require exactly 10 Levels, and require the three designated monsters. The real opening draw means Blue-Eyes is also present in Hand and is legitimately exposed by the official script's selection filter.

### Case A — Battle Ox in Hand; two Giant Soldiers on the field

- Core prompt candidates: Battle Ox 4, Blue-Eyes 8, Giant Soldier 3, Giant Soldier 3.
- CPU's actual production entry point (`cpuChoice`, including its legal-combination fallback) selected only Battle Ox + both Giant Soldiers: 4 + 3 + 3 = 10.
- Core trace: `RESPONSE_SELECTED count=3`; `RESULT ACCEPT mode=exact_sum selected=3 mandatory=0 amount=10`; no `RESULT RETRY`.
- Adapter, CPU, and Lockstep all accepted the response.
- Hand before cost: Battle Ox + Blue-Eyes. Hand after the cost and two-card draw: three Blue-Eyes copies; the original Blue-Eyes remained in Hand and was not sent to the Graveyard.
- Both field Giant Soldiers left the field; Battle Ox, both Giant Soldiers and Tokusano ended in the Graveyard; the Chain ended.
- Retry count: **0**.

### Case B — Giant Soldier in Hand; Battle Ox and one Giant Soldier on the field

- Core prompt candidates: Giant Soldier 3, Blue-Eyes 8, Battle Ox 4, Giant Soldier 3.
- CPU selected only both Giant Soldiers + Battle Ox: 3 + 4 + 3 = 10.
- Core trace: `RESPONSE_SELECTED count=3`; `RESULT ACCEPT mode=exact_sum selected=3 mandatory=0 amount=10`; no `RESULT RETRY`.
- Adapter, CPU, and Lockstep all accepted the response.
- The non-selected Blue-Eyes remained in Hand through the cost; the two-card draw resolved.
- Both field monsters left the field; Giant Soldier, Battle Ox, the second Giant Soldier and Tokusano ended in the Graveyard; the Chain ended.
- Retry count: **0**.

The test asserts card identities and levels, not merely a count of selected cards. It asserts the extra Level-8 candidate remains in Hand and is not sent to the Graveyard.

## Diagnostic chronology retained

The earlier failing attempts are preserved as test-harness/fixture discoveries, not hidden or reclassified as product regressions:

1. Diagnostic Run #33 failed before a real prompt because the test read the trimmed `duel.json.gz`, which intentionally excludes the off-catalog diagnostic card. The test was changed to use the full pinned bundle for this scenario only.
2. Run #34 reached setup/build but assumed three prompt candidates. Run #35 added candidate-state diagnostics and identified the fourth candidate as the legitimate Level-8 Blue-Eyes drawn into Hand.
3. Run #36 called the lower-level `chooseCpuSelection` helper directly and got no selection for this ordering. Inspection showed the live Duel path calls `cpuChoice`, which wraps that helper and performs the bounded legal-combination fallback. The test was corrected to invoke `cpuChoice`; no CPU production policy was changed.
4. Run #37 passed behaviorally, but the report writer appended the literal characters `\\n`, so its JSON artifact needed a format correction.
5. Run #38 verified the corrected classifier and strict JSON output. Run #39 repeated the diagnostic with the browser page-error stack instrumentation added independently to the full route test. The strict JSON artifact from Run #39 was downloaded and parsed without cleanup or character stripping.

The separate Puppet Magic two-permutation subtest also continues to pass. Its deliberately invalid negative-control response remains the only intentional RETRY in that subtest; this must not be confused with the two Mixed Zone cases, each of which has zero RETRY.

## Exact CI and artifact provenance

- Diagnostic Run #38: [workflow](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48570873771) — SUCCESS.
- Diagnostic Run #39: [workflow](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988804) — SUCCESS; tested HEAD `ae97204636293a391faee5ae5ead3f62373ad6df`.
- Run #39 artifact: `16417921233`, ZIP size 1,703 bytes, archive SHA-256 `e2484725b70014699c63df855f0149471a090d67b80b51872b81c1c667f563ba`.
- Extracted `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parse succeeded. The report itself records `classification: MIXED_ZONE_BOUNDED_PASS` and the bounded scope.

## Full quality gate and independent browser observation

The same tested HEAD `ae97204636293a391faee5ae5ead3f62373ad6df` passed the complete [CI #1004](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988627), Run `48571988627`, Job `149242299555`:

- Unit: **869/869 PASS**.
- OCGCore/Duel integration: **172 PASS, 0 FAIL, 1 SKIP** (173 tests enumerated; the one skip remains the separately executed trace-only diagnostic).
- Seeded Core Fuzz: **100/100 duels completed**; 71,639 prompts/responses; 0 unanswered; 0 rejected; 71,739 field snapshots; 7,247 UID identity checks; 2,948,806 projected-card checks; 0 field-state mismatches; 0 chain-snapshot mismatches. The run observed 651 card codes; the 651 versus 648 manifest provenance difference remains unresolved.
- Fuzz trace caveats retained: 28 raw chain-snapshot count differences were recorded without a chain-snapshot mismatch; 7 chain sessions lacked a separate `CHAIN_END` before duel completion, all after a terminal `WIN` (none after another termination). Keep these visible for lifecycle review; they did not fail the current gate.
- CPU benchmark: 100/100 duels completed; 50/50 mirrored pairs valid; Hard 79 wins / 21 losses; Normal 21 / 79; zero draws or rejected responses; one-ply heuristic only, no tree search.
- Phaser Deck-top: **12/12 PASS**.
- DeckEditor desktop/mobile: **25 scenarios PASS**.
- App routes / Settings / Duel: **24/24 PASS**.
- DeckEditor IO: **17/17 PASS**.
- Phaser card-image loader: **9/9 PASS**.
- Local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep: **39/39 PASS**.
- Manifest: 3,208 unique IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 16 name-only candidates; 9 unavailable; 11 Arabic missing records plus 7 Arabic records without passcodes; 775 source image references; 0 runtime art references; 3 local image matches.
- OCGCore message matrix: 94 message types; 21 prompt cases; 57 duel update cases; 13 answer branches; 2 session-result handlers; 2 other runtime references; 67 types with test references; 15 `review_required` flags. These flags are unresolved review items, not 15 confirmed defects.

CI #1004 artifact `16419070419`: 2,611,346 bytes; ZIP SHA-256 `e3189cdaba700e7759a2d1d3cc92435ccdd77fe9fa85f84c9d4f0f2a46dc70d2`. Extracted browser reports:
- Routes: 24/24 PASS; `pageErrors: []`.
- DeckEditor IO: 17/17 PASS.
- DeckEditor desktop/mobile: 25 scenarios PASS; no uncaught page errors.
- Deck-top: 12/12 PASS.
- Card-image loader: 9/9 PASS.
- Local Worker/Relay report: 39/39 PASS.

### The non-reproduced `video_id` page error

CI #1002 on predecessor HEAD `4106050b061a7e804083f7908f41808d836788bb` failed its final browser assertion with `Cannot read properties of undefined (reading 'video_id')`; all preceding route scenarios had passed. That earlier run stored only the message, not the stack. A test-only change then made `scripts/test-app-routes-browser.mjs` capture error name/message/stack/URL. On CI #1004 the same full route suite passed 24/24 with `pageErrors: []` and no production music change.

Two candidate reads exist in `src/app/music.ts` in YouTube `onStateChange` and `onError` callbacks: `event.target?.getVideoData().video_id`. They do not guard an undefined `getVideoData()` result. This is a plausible source for the earlier message, but the absent #1002 stack and the clean #1004 rerun mean it is **not conclusively attributed or fixed**. Leave production code unchanged; retain the instrumented route test and reopen only on a reproducible trace.

## Repository and remaining scope

- Branch: `audit/engine-quality-roadmap-20261123`.
- Current tested branch HEAD for Run #39 and CI #1004: `ae97204636293a391faee5ae5ead3f62373ad6df`.
- PR #2 remains Open / Draft / Not merged. `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. No deployment or production patch.
- No change to `filter(Boolean)`, Core C++, official Lua, CDB, card rules, CPU strategy or UI/music production code.

Next sequence:
1. Find an authentic official-card/script path combining `SELECT_SUM` with mixed controllers, or a genuine non-empty mandatory selection group. Do not invent a `selects_must` prompt.
2. Continue SELECT_SUM order/pointer differential only where an official real-Core case can produce a measurable within-prompt mismatch; broader family status remains PARTIAL / NOT_PROVEN.
3. Continue ANNOUNCE_CARD opcode parity, Terra Firma prompt-origin review, and the 15 OCGCore message review flags.
4. Reconcile 651 Fuzz-observed versus 648 manifest-observed codes and the 28 raw chain-snapshot count differences / 7 terminal-win chain endings.
5. Continue remaining MUST_ATTACK natural lifecycle cases, data/CDB/Arabic/art, public NAT/STUN/TURN and relay trust, Android/WebView physical testing, offline cold start, privacy, performance and release readiness.
6. Keep the `video_id` candidate under observation; no production fix is justified until a stack or reproduction points to the precise callback.



## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.



## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.


## Latest independent rerun — Diagnostic #48 and CI #1013 (2026-12-10)

The mixed-zone scope described above was rerun on branch HEAD `13fc05fc928c2bf20de8aa2bec749d6a85034a04`:

- [SELECT_SUM Diagnostic Run #48](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48599657675), run ID `48599657675`, job `149343154471`: **SUCCESS**; all 15 named workflow steps completed, including the real Puppet Magic and Tokusano Mixed Zone permutations and upload of Core traces and before/after snapshots.
- Diagnostic artifact ID `16430627016`, name `select-sum-pinned-core-order-diagnostic`, size 1,703 bytes, GitHub SHA-256 digest `8c6c1a86bdf76008bce252cebc367e20001b27d035457b1b4bae7af20ecad45b`.
- The same exact HEAD passed [full CI #1013](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48599658667), run ID `48599658667`, job `149342176431`: **SUCCESS**, all 24 named quality-gate steps completed. Its `card-coverage-manifest` artifact is ID `16431567174`, 2,614,586 bytes, SHA-256 `7c8f61476f7b4530d8ec2771d9a95398b385c856165433096f9b3b3fedcf61aa`.
- These runs repeat the bounded test family; they do not add mixed-controller or genuine non-empty mandatory-group coverage. The two Tokusano cases remain same-controller Hand/MZONE cases, each with zero Core RETRY; the separate Puppet Magic invalid negative-control response remains intentional. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- No production source, OCGCore binary, official Lua, CDB, or game rule was changed by these verification runs. PR #2 remains Open / Draft / Not merged; no deployment occurred.
- The complete run/job/artifact provenance and full quality-gate scope are recorded in `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`.


## Pinned official CardScripts source-scan result — 2026-12-10

See the corresponding source-scan section in `RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md` for the exact pinned CardScripts SHA, reviewed call-site families, and limits.

The bounded scan did not find an official Core `SELECT_SUM` prompt whose candidate group simultaneously contains cards controlled by both players. It did find a genuine adjacent forced-material mechanism: the shared Ritual helper forces an opponent-controlled `EFFECT_EXTRA_RELEASE` card into the Ritual material selection, and official Soul Exchange grants that effect to its targeted opponent monster. The helper switches to `aux.SelectUnselectGroup` when this forced predicate is active, rather than emitting the ordinary Core `SELECT_SUM` prompt. This is not evidence of a non-empty `SELECT_SUM.selects_must` array.

Disposition remains **PARTIAL / NOT_PROVEN** for the overall SELECT_SUM family. No production change was made. The source-proven Ritual forced-material path is a separate candidate for a dedicated integration trace, not a replacement for the missing mixed-controller SELECT_SUM evidence.


### Expanded official call-site cross-check

The core report now records the reviewed official call-site matrix. In particular, Ferret Flames (`official/c31044787.lua`) is an authentic opponent-only `SelectWithSumGreater` prompt, not a mixed-controller prompt: the group is created from the opponent MZONE only and the selector is invoked for `1-tp`. Other reviewed official equal/greater sum groups are constructed from one controller's zones. This distinction preserves the bounded finding without incorrectly claiming that all SELECT_SUM prompts are owned by the activating player.


## Separate Ritual forced-material integration harness assessment — 10 December 2026

### Source-verified scenario

The next test is deliberately **not** a SELECT_SUM closure test. The pinned original scripts provide a concrete, reproducible pair:

- Soul Exchange: official script `official/c68005187.lua`, passcode `68005187`; its operation registers `EFFECT_EXTRA_RELEASE` on the targeted opponent monster until the End Phase.
- End of the World: official script `official/c8198712.lua`, passcode `8198712`; its `initial_effect` calls `Ritual.AddProcEqualCode(c,nil,nil,72426662,46427957)`.
- Ritual targets: Demise, King of Armageddon (`72426662`) and Ruin, Queen of Oblivion (`46427957`).
- Shared helper: `proc_ritual.lua` at the same pinned CardScripts revision.

The helper's operation explicitly collects opponent-controlled `EFFECT_EXTRA_RELEASE` cards from the ritual material group (lines 248–252) and merges a forced-selection predicate requiring the material group to include them. When this predicate exists, the helper routes selection through `aux.SelectUnselectGroup` (lines 278–290), not `SelectWithSumEqual/Greater`. Thus the correct expected behavior is a forced ritual material selection, not a non-empty `SELECT_SUM.selects_must` field.

### Harness feasibility

The repository has a real OCGCore integration harness suitable in principle for this scenario:

- `tests/integration/ocgcore.test.ts` and `tests/integration/ocgcore-runtime-gaps.test.ts` create a real synchronous Core, load the pinned compressed Project Ignis bundle, start `OcgDuel` sessions and inspect live prompts, responses and resulting card locations.
- `scripts/prepare-ocgcore.mjs` pins CardScripts to `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` and builds the full `assets/ocgcore/data.json.gz` bundle as well as the trimmed duel bundle. The full bundle contains original Lua scripts; the diagnostic SELECT_SUM test already demonstrates using the full bundle for authentic off-catalog fixtures.
- `package.json` exposes `test:integration`, and `.github/workflows/quality-gates.yml` runs it under Node 24. A new test in `tests/integration` would therefore be exercised by the normal quality gate.

### What is and is not proven now

This is a **harness/source feasibility pass only**. No Ritual duel was executed in this step; no prompt, forced card selection, controller/location preservation, adapter/CPU/Lockstep response, invalid-response rejection or final material movement has yet been observed. The actual integration test remains the next task.

The test must capture at least: Soul Exchange target selection; the opponent monster's controller/location before and during the Ritual prompt; the mandatory inclusion of that exact card identity; one legal completion; one invalid response that omits the forced card and its rejection/retry behavior; and final material/graveyard/summon state. It must classify this as `RITUAL_EXTRA_RELEASE_FORCED_SELECTION`, never as SELECT_SUM.

No production source, game rule, official Lua, CDB row, lockfile or production WASM was changed. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.


## Soul Exchange + Ritual forced-material integration test added — 10 December 2026

### Test implementation

Added `tests/integration/ocgcore-ritual-forced-material.test.ts` as a separate authentic-script OCGCore duel test. It uses the pinned full Project Ignis bundle and the exact official scripts/passcodes:

- Soul Exchange `68005187`
- End of the World `8198712`
- Demise `72426662`
- Vorse Raider `14898066` (player 0 material)
- Battle Ox `5053103` (opponent-controlled forced material)

The test asserts the original Soul Exchange script grants `EFFECT_EXTRA_RELEASE`; End of the World registers the original Demise/Ruin Ritual procedure; and `proc_ritual.lua` collects the opponent-controlled extra-release material and selects through `aux.SelectUnselectGroup`.

The duel fixture is designed to:
1. Activate original Soul Exchange and target the opponent's exact Battle Ox.
2. Keep Battle Ox in opponent MZONE and Vorse Raider in player 0 MZONE at the Ritual material prompt.
3. Select the own Level-4 material, deliberately attempt to finish while omitting the mandatory opponent card, and require Core RETRY.
4. Select Battle Ox through the Adapter-mapped choice, then finish the valid group; check Lockstep acceptance for valid choices and rejection of the omitted-forced-card finish.
5. Verify Demise is summoned and both materials reach a Graveyard.

### Execution and limitations

**Added but NOT EXECUTED yet.** The file has been committed to the audit branch, but no CI run has executed this new test. The observed PR-triggered run #54 is the separate SELECT_SUM diagnostic workflow, not the general integration suite and not evidence for this test. Its run HEAD was `59c451111b1a5ad2113930df2fd92f8158ec5182`; the test's latest adapter-assertion refinement is later at `b429074aa79a079341651128ef4254c288b3b695`.

The branch contains `.github/workflows/quality-gates.yml`, but that path was not found on base `main`; therefore this PR update did not trigger that general workflow. Do not infer a quality-gate pass from diagnostic run #54. Do not merge merely to force execution. The next task is to make the new test executable in a trusted CI path without changing production code, then fix any test-only failures and record the exact run/commit.

Classification remains `RITUAL_EXTRA_RELEASE_FORCED_SELECTION`, separate from SELECT_SUM. This test's existence is not a pass. SELECT_SUM remains **PARTIAL / NOT_PROVEN**. No production code, official Lua, CDB or WASM changed; no merge/deployment.

## CI #1021 / Diagnostic #56 and Ritual test correction — 10 December 2026

General quality workflow #1021 (run `48609831461`, job `149378867895`, head `3ef6b794f3c5e739f0e9080a199aac757b9eba6b`) failed in the unit tier: 868/869 passed. The sole failure was the routing guard in `tests/engine/testRouting.test.ts`, which requires each integration test source to declare the generated `duel.json.gz` dependency. The Ritual test reads full `data.json.gz` and had omitted that declaration, so the Ritual test was never reached. A test-only source correction was committed as `b2d74791c3095329796e9978741efe472d0a6af2`, adding an explicit comment that the preparation step generates both bundles and this scenario reads the full bundle. The corrected test remains **NOT RUN** pending a new quality run.

Separate SELECT_SUM diagnostic #56 succeeded on the earlier head `3ef6b794f3c5e739f0e9080a199aac757b9eba6b`: run `48609830932`, job `149379532571`, artifact `16435871817`, SHA-256 `f54f8047f7a1c02e5932701f0afce71b286d593595f5612175cef521fae8de22`. CI #54 also succeeded on older head `59c451111b1a5ad2113930df2fd92f8158ec5182`, artifact `16434518173`, SHA-256 `88354eb16a0541076fba03a92f6eb309eacbdf08ec029ec7a5b90a48d01b1528`. Both are diagnostic-only and do not count as Ritual integration execution or mixed-controller/mandatory SELECT_SUM proof. SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

Next: rerun the general quality workflow on the corrected head and inspect the integration test result. No production code, Lua, CDB, WASM, game rules, merge or deployment.
## CI #1022 / Diagnostic #57 / fixture correction — 10 December 2026

CI #1022 (run `48611959965`, job `149387058743`, head `b2d74791c3095329796e9978741efe472d0a6af2`) passed pinned data preparation, all unit tests, and project self-check, then reached integration. The suite reported 174 tests: 172 pass, 1 fail, 1 skipped. The sole failure was the Ritual test fixture calling `codeFor('89631139')`; `codeFor` expects a project catalog ID, not a raw passcode. The test failed before the duel scenario began. The test was corrected in commit `09857880e6c690b035bed094fa50022911077149`, blob `361b9d14b044dc02de999960c300881a2550881f`, by resolving Blue-Eyes White Dragon directly from the pinned full CDB and asserting its row exists. This is test-only; the corrected test remains pending rerun.

Diagnostic #57 succeeded on earlier head `b2d74791c3095329796e9978741efe472d0a6af2`: run `48611959371`, job `149386411493`, artifact `16436882352`, digest `sha256:782da299ead7d172b797189eb2b0c7cfcba2458df001f8e1f66868059da1357b`. It is a separate SELECT_SUM diagnostic, not Ritual evidence and not full proof of mixed-controller/mandatory SELECT_SUM. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

Next: rerun general quality on corrected head `09857880e6c690b035bed094fa50022911077149`; confirm the Ritual test reaches actual prompt and response assertions. No production, Lua, CDB, WASM, merge or deployment.



## SELECT_SUM Diagnostic #60 — 10 December 2026

Diagnostic #60 completed SUCCESS: run 48612665766, job 149389825299, head 350911f0cc56234ba724efc8ede08d569419f7ab. All 12 substantive steps passed, including pinned Project Ignis data preparation, exact OCGCore/WASM revision checkout, compile-time-only Core trace, both diagnostic WASM builds, wrapper rebundle, authentic Puppet Magic and Tokusano Mixed Zone permutations, and artifact upload. Artifact select-sum-pinned-core-order-diagnostic, ID 16436323452, 1,703 bytes, SHA-256 82f21c8fab00a83d1cd4d1d5dd8b425015706e929aee48bff8b764c5a3342c80. This is a bounded pass for the tested cases, not proof of broader mixed-controller/mandatory SELECT_SUM behavior. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.

## CI #1025 — Ritual test reached live Core prompt but did not reach material selection (10 December 2026)

General quality run #1025: run 48612666044, job 149389122497, PR merge ref a53bbf5ef7ea8930cc50f400d61b78703c4a3498, PR head 350911f0cc56234ba724efc8ede08d569419f7ab. OCGCore preparation PASS, unit tests 869/869 PASS, project self-check PASS. Integration suite: 174 tests, 172 PASS, 1 SKIP, 1 FAIL. The failure is in tests/integration/ocgcore-ritual-forced-material.test.ts:118: the live SELECT_CARD prompt did not contain expected Demise passcode 72426662. This happened before the Ritual material prompt; no forced Battle Ox selection, invalid finish/RETRY, Adapter/Lockstep material response or final summon/material movement is proven. The test now gets past the prior routing guard and fixture card-ID issue, but its assumed prompt sequence or fixture state remains unresolved. This is not proof of a production rules defect. All later gates were skipped. Artifact card-coverage-manifest ID 16436288370, 921 bytes, SHA-256 30ccd602ca22765693df2dd23070bb96c667fc7b0de3f62dd09bd9ad7d573f54; no later-gate results should be inferred from it.

Next: add test-only diagnostics around the failing prompt to print prompt type/player, candidate codes and controller/location, and current hand/field state; compare those observations with the exact official Soul Exchange and End of the World scripts. Correct the test flow only after the prompt is identified, then rerun. No production code, official Lua, CDB, WASM, merge or deployment.


## SELECT_SUM Diagnostic #63 — 10 December 2026

Diagnostic #63 completed SUCCESS on exact head ad08e600b9cf98b7504c50a33ae31208cb7d4ffc: run 48613816303. Artifact `select-sum-pinned-core-order-diagnostic`, ID 16437199338, 1,703 bytes, SHA-256 7dabe4077edb393fbd84721eb8daa3013546e4845e0f9178ed253448838f8ea9. This remains bounded Puppet Magic/Tokusano Mixed Zone permutation evidence, not proof of the Ritual test or full SELECT_SUM. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.

## CI #1028 — Ritual prompt-state evidence (10 December 2026)

Run #1028: 48613816321, job 149393140182, exact head ad08e600b9cf98b7504c50a33ae31208cb7d4ffc. OCGCore preparation, unit tests and project self-check PASS. Integration: 174 tests, 172 PASS, 1 SKIP, 1 FAIL. The test-only snapshot shows that at the failing SELECT_CARD prompt player 0 has Demise 72426662 already in MZONE; the candidates are seven Blue-Eyes White Dragons in player 0 HAND. Soul Exchange has been activated and one target selected; End of the World has been activated and the test has already counted one Ritual Monster selection. Battle Ox 5053103 is absent from both MZONEs. Therefore the failure is not simply that Demise is missing from the duel: the test's prompt classification/sequence assumption is wrong or an earlier step moved the expected cards. Exact transition not yet established. Later gates (fuzz, CPU benchmark, build, browser E2E, relay) skipped. Artifact card-coverage-manifest ID 16436794799, 921 bytes, SHA-256 67146e7d0b72763b43cfd90448a517bfe5a40793cbbbadcf38f148dbb429998b.

Next: add bounded prompt/response history and zone snapshots before and after each response; identify where Battle Ox leaves MZONE and why SELECT_CARD appears after Demise selection. Keep all changes test-only until the sequence is understood. No production code or deployment.

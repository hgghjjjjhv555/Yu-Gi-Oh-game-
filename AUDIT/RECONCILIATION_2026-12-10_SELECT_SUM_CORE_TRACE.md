# SELECT_SUM pinned-Core live order trace — 10 December 2026

## Disposition

**Result: PARTIAL / NOT_PROVEN. No SELECT_SUM production defect was demonstrated. Do not change filter(Boolean) or production code.**

This report records the first successful diagnostic that instrumented the exact pinned Core build, reached two original-script live SELECT_SUM prompts, captured precheck and final prompt ordering, and compared Adapter, CPU and Lockstep behavior.

- Repository: hgghjjjjhv555/Yu-Gi-Oh-game-
- Branch: audit/engine-quality-roadmap-20261123
- Tested HEAD: 083ca10bad1260222d72c775a2a2ccc10f821e4f
- Production source baseline remains: 0b239393d34b50bada86b48c74e57d5337d02312
- Pinned package: ocgcore-wasm@0.1.6
- WASM source: 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1
- Core submodule: baa3881d0bae48e9994f915f5c931be53c1ba8ef
- CardScripts: 9a5738639924bbbf3b86c4599f3f7e70ea8711a6
- CDB: 172462f1e7405c7544cc256471d3310df6e6b7c3

## Instrumentation

A dedicated workflow cloned the pinned WASM/Core sources, applied compile-time-only trace hooks to the temporary Core checkout, built diagnostic WASM variants, and rebound the npm wrapper in the runner to the diagnostic synchronous WASM.

The trace records Group.SelectWithSumEqual precheck candidates; Processors::SelectSum candidates before card_operation_sort; candidate order after Core sorting; resolved response indices/cards; and Core ACCEPT/RETRY.

The diagnostic patch is applied only to the temporary external Core checkout in GitHub Actions. Repository changes are limited to the diagnostic test, its patch script, its dedicated workflow and documentation. No src/ production file, game rule, official Lua script, CDB entry, lockfile or production WASM artifact was changed.

## Two real permutations

The test uses the original Puppet Magic of Dark Ruler Lua effect and real pinned OCGCore. Both duels reach one live SELECT_SUM prompt with the same semantic candidate multiset:

| Card passcode | Card | Amount | Copies |
|---|---|---:|---:|
| 5053103 | Battle Ox | 4 | 1 |
| 60694662 | Skelengel | 2 | 1 |
| 13039848 | Giant Soldier of Stone | 3 | 2 |

Target exact sum=6; min=1; selects_must=[].

### Natural field order

Prompt order: Battle Ox 4, Skelengel 2, Giant Soldier of Stone 3, Giant Soldier of Stone 3.

- Precheck order: cardids 43–46; codes 5053103, 60694662, 13039848, 13039848.
- Processor pre-sort order: same cardids/codes.
- Final prompt order: same cardids/codes.
- CPU chose Battle Ox + Skelengel (4+2). Adapter accepted the CPU indices; Lockstep accepted the same prompt/response; Core returned ACCEPT. RETRY=0.
- Final state: Summoned Skull (70781052) summoned; both Giant Soldiers remained; Battle Ox and Skelengel were banished; Puppet Magic (40703393) reached Graveyard.

### Permuted field order

Prompt order: Giant Soldier of Stone 3, Giant Soldier of Stone 3, Skelengel 2, Battle Ox 4.

- Precheck order: cardids 43–46; codes 13039848, 13039848, 60694662, 5053103.
- Processor pre-sort order: same cardids/codes.
- Final prompt order: same cardids/codes.
- CPU chose both Giant Soldiers (3+3). Adapter accepted the CPU indices; Lockstep accepted the same prompt/response; Core returned ACCEPT.
- One deliberately invalid control response (Battle Ox alone, sum 4) was injected first. Adapter and Lockstep rejected it; Core returned RETRY. The subsequent CPU response was accepted. RETRY=1, caused by the intentionally invalid control, not by the CPU response or permutation.
- Final state: Summoned Skull summoned; Skelengel and Battle Ox remained; both Giant Soldiers were banished; Puppet Magic reached Graveyard.

## Interpretation

1. The two real prompts have different candidate orders while preserving the same card-code/amount multiset and duplicate count.
2. In both tested duels, precheck order, processor pre-sort order and final prompt order were identical within that duel. No internal precheck-versus-final-order inversion was exposed in this fixture.
3. CPU selected a different valid exact-sum combination after candidate order changed. Both combinations sum to 6 and were accepted by Adapter, Lockstep and Core. This is an observed order-dependent choice/tie-break, not a legality mismatch. In the test helper, the cpuAccepted report flag is assigned from adapterAccepted; CPU is the response producer here, not an independent validator. Adapter validation, Lockstep validation and Core acceptance are the distinct acceptance checks.
4. The single RETRY is a negative control proving Core rejects an intentionally invalid response; it is not a spontaneous retry or product defect.
5. Final field/grave/removed snapshots match the selected candidate counts in both runs.

Therefore this diagnostic does not confirm the suspected pointer/cardid order bug. It closes the earlier evidence gap where tests failed before a genuine SELECT_SUM prompt: pinned Core was instrumented, both real permutations reached the prompt, and full trace/snapshot evidence was captured.

## Test and CI evidence

### Dedicated diagnostic workflow

- Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48531282991
- Workflow run ID 48531282991; workflow run number 25; job 149100300234.
- SUCCESS; one diagnostic test passed, zero failed, zero skipped; 39 trace lines.
- Artifact ID 16400095262, ZIP size 1,200 bytes.
- Artifact ZIP SHA-256: f48f5dd1c4d936729f9ae34803b9f888549e704b8b9fc230b5bdb76776b2f0b5.
- JSON contains pinned revisions, both prompt orders, semantic candidates, selected cards, Adapter/CPU/Lockstep booleans, retry counts, full Core traces and before/after field/grave/removed snapshots.

### Full quality gate on the same HEAD

- Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48531282931
- CI run number #990; run ID 48531282931; job 149099086206.
- Exact tested SHA 083ca10bad1260222d72c775a2a2ccc10f821e4f, equal to branch HEAD; SUCCESS.
- Unit 869/869 PASS.
- Integration 172 PASS, 0 FAIL, 1 intentionally skipped diagnostic test (the dedicated diagnostic workflow runs it with trace enabled).
- Seeded Fuzz 100/100 duels; 71,639 prompts/responses; 0 rejected; 0 unanswered; 71,739 field snapshots; 7,247 UID checks with 0 mismatches; 2,948,806 projected-card checks with 0 field-state mismatches.
- CPU benchmark 100/100 duels; 50/50 valid mirrored pairs; Hard 79 wins / 21 losses; Normal 21 wins / 79 losses; 0 draws and 0 rejected; heuristic depth 1.
- Production build PASS.
- Browser gates: Deck-top 12/12; Routes/Settings/Duel 24/24; DeckEditor IO 17/17; image loader 9/9; DeckEditor desktop/mobile PASS.
- Local Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep PASS in local environment; this is not public NAT/TURN or production deployment proof.
- Quality artifact ID 16399376361, 1,897,720 bytes; ZIP SHA-256 26706b5344f9aba8be03ad7cbdcc808c06015ad8782b4197e611217f69b3a19f.

### Harness setup attempts

Earlier diagnostic runs 48529543326, 48530174380, 48530686034 and 48531228871 failed while the Node/Emscripten diagnostic loader and bundler setup was being corrected. They did not establish a Core behavior failure. Final run 48531282991 built the pinned diagnostic WASM, executed both real duels and uploaded the report. Intermediate full-quality runs canceled during rapid harness commits are not counted as failed product gates.

## Current status and next steps

**SELECT_SUM remains PARTIAL / NOT_PROVEN.** No production fix is justified by this evidence.

1. Keep the successful Puppet Magic two-permutation test as a bounded regression/diagnostic.
2. Add an authentic official-script fixture whose selectable group spans different controllers or locations, or includes a genuine mandatory group, so pointer/container order can be compared against Core's controller/location/sequence sort. Require an actual within-duel order inversion before treating it as a mismatch candidate.
3. Reuse existing Ritual Raven packed-value and Black Luster Ritual select_max fixtures; extend only where a real official path exposes a missing edge. Do not fabricate zero packed halves or non-empty selects_must.
4. Record legal and illegal responses for each new live prompt; compare Adapter validation, CPU-produced indices, Lockstep validation, Core ACCEPT/RETRY and final zone snapshots.
5. If authentic official paths show no inversion or behavior mismatch, retain NOT_PROVEN and document the bounded search boundary. Do not delete filter(Boolean), change src/ocgcore/choices.ts, alter Core or modify production code without a reproduced mismatch and a failing-before/passing-after regression.

Other roadmap families remain: MUST_ATTACK remaining natural RETRY/source/replay cases; ANNOUNCE_CARD and Terra Firma prompt parity; 15 message-handler review flags; fuzz/CDB/Arabic/art provenance; relay trust/security and external NAT/TURN; then CPU strategy, Android/WebView, offline/local assets, privacy and performance. CI #990 is a GitHub workflow run number, not an audit point such as #964 or a Phase number.


## Addendum — authentic Mixed Zone coverage (2026-12-10)

The broader family remains **PARTIAL / NOT_PROVEN**, but two separate real-script Mixed Zone configurations now have a bounded result: **MIXED_ZONE_BOUNDED_PASS**. See `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md` for the pinned Tokusano Shinkyojin script/Core revisions, candidate snapshots, the real `cpuChoice` path, both Core `RESULT ACCEPT mode=exact_sum amount=10` traces, zone snapshots, zero Mixed Zone RETRY, and strict-JSON artifact checks (Diagnostic Run #39). These cases cover same-controller Hand/MZONE selection only; they do not prove mixed controllers, mandatory groups, or complete pointer/order parity. No production change was made.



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


## Latest post-documentation verification — CI #1013 and SELECT_SUM Diagnostic Run #48 (2026-12-10)

This addendum records the successful workflow runs attached to the documentation-bearing branch HEAD. It supplements, and does not replace, the earlier #1010 / #45 evidence above.

- Tested branch and commit: `audit/engine-quality-roadmap-20261123` at `13fc05fc928c2bf20de8aa2bec749d6a85034a04`.
- Full [CI #1013](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48599658667), workflow run ID `48599658667`, job `149342176431`: **SUCCESS**. The single quality-gate job completed all 24 named workflow steps successfully, including dependency setup, pinned Project Ignis data preparation, unit tests, project self-check, OCGCore/Duel integration, seeded prompt/response fuzz, CPU benchmark, production build, browser regressions (Deck-top, DeckEditor desktop/mobile, routes/settings/duel, DeckEditor IO, card-image loader), local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, card/script/image/Arabic manifest generation, OCGCore message/prompt matrix generation and artifact upload. No failed or skipped workflow step was reported in the job result.
- CI #1013 artifact `card-coverage-manifest`, artifact ID `16431567174`, size 2,614,586 bytes, GitHub artifact digest SHA-256 `7c8f61476f7b4530d8ec2771d9a95398b385c856165433096f9b3b3fedcf61aa`. Artifact is recorded as not expired at verification time.
- [SELECT_SUM Diagnostic Run #48](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48599657675), workflow run ID `48599657675`, run number `48`, job `149343154471`: **SUCCESS**. All 15 named workflow steps completed, including pinned card/script/database setup, exact OCGCore WASM/Core checkout, compile-time-only Core trace instrumentation, both diagnostic WASM builds, npm wrapper rebundling, real Puppet Magic and Tokusano Mixed Zone permutations, and upload of Core traces and before/after field snapshots.
- Diagnostic artifact `select-sum-pinned-core-order-diagnostic`, artifact ID `16430627016`, size 1,703 bytes, GitHub artifact digest SHA-256 `8c6c1a86bdf76008bce252cebc367e20001b27d035457b1b4bae7af20ecad45b`. Artifact is recorded as not expired at verification time.
- Both workflow runs reference the exact same tested HEAD `13fc05fc928c2bf20de8aa2bec749d6a85034a04`. The full quality gate and the dedicated SELECT_SUM diagnostic are separate checks; neither is evidence that the broader SELECT_SUM family is complete.
- The diagnostic's bounded interpretation remains unchanged: Puppet Magic permutation evidence and Tokusano same-controller Hand/MZONE Mixed Zone evidence do not establish mixed-controller behavior, a genuine non-empty mandatory group, all pointer/order permutations, or every official script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**. No production fix is justified by these runs.
- Repository state at this documentation point: `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. These runs did not merge, deploy, or modify production source, official Lua, CDB, game rules, or the production WASM artifact.

## Earlier-run documentation boundary

The preceding chronology already records CI #1007 / Diagnostic #42 and CI #1010 / Diagnostic #45. This addendum closes the previously missing successful #1013 / #48 record. Do not infer a successful #1011 or #1012 from the sequential numbering; cancelled or superseded attempts are not successful quality-gate evidence and must remain separately classified if referenced.


## Pinned official CardScripts source scan — mixed-controller / mandatory-path investigation (2026-12-10)

A bounded source scan was performed against the exact CardScripts revision already pinned by the runtime: `ProjectIgnis/CardScripts@9a5738639924bbbf3b86c4599f3f7e70ea8711a6` (not the current default branch).

- GitHub code-search discovery returned 30 files for `SelectWithSumEqual` and 14 for `SelectWithSumGreater`; candidate source files were fetched at the pinned commit and inspected around each call site. The scan included official, Rush, unofficial and shared helper paths; category was retained per path rather than treating all scripts as official-card evidence.
- Reviewed official examples include Puppet Magic of Dark Ruler (`official/c40703393.lua`), Ancient Gear Factory (`official/c30435145.lua`), Stardust Shimmer (`official/c89181369.lua`), Spacetime Transcendence (`official/c39041729.lua`), Soul Exchange (`official/c68005187.lua`), and related official scripts.
- The reviewed ordinary SELECT_SUM groups are generally constructed with a single-controller filter (e.g. `tp, LOCATION_MZONE|LOCATION_GRAVE, 0`, or `tp, LOCATION_HAND|LOCATION_DECK, 0`). Ferret Flames (`official/c31044787.lua`) is a genuine opponent-controller `SelectWithSumGreater` path: it calls the selection for `1-tp` over `0, LOCATION_MZONE`. That is an opponent-owned selection, not a single prompt whose candidate group mixes both controllers.
- No reviewed official call site was established as a live `SELECT_SUM` whose candidate group simultaneously contains cards controlled by both players. This is a bounded scan of search-discovered call sites at the pinned revision, not a proof that no such path exists anywhere in all formats or future scripts.

### Important adjacent finding: a real forced opponent Ritual material exists, but it bypasses SELECT_SUM

The pinned shared helper `proc_ritual.lua` contains explicit handling for opponent-controlled cards carrying `EFFECT_EXTRA_RELEASE`:

- `ExtraReleaseFilter` requires `c:IsControler(1-tp)` and `EFFECT_EXTRA_RELEASE`.
- The Ritual target/operation collects those cards into `extra_mat_g` and composes a forced-selection predicate that requires the selected group to include them.
- Official `Soul Exchange` (`official/c68005187.lua`) targets an opponent's monster and registers `EFFECT_EXTRA_RELEASE` on it until the End Phase. This supplies an authentic route to the helper's opponent-forced-material branch when paired with a Ritual procedure.
- Crucially, when that forced-selection predicate exists, `proc_ritual.lua` does **not** call `SelectWithSumEqual/Greater` in its ordinary `ft>0` path. It routes through `aux.SelectUnselectGroup` instead (the branch around helper lines 282–290). Therefore this proves a genuine mandatory opponent-material path in the Ritual helper, but it does **not** prove a non-empty Core `SELECT_SUM.selects_must` prompt and must not be mislabeled as one.

### Disposition

- Mixed-controller Core SELECT_SUM: **NOT FOUND IN THIS BOUNDED PINNED-SOURCE SCAN**; keep the family **PARTIAL / NOT_PROVEN**.
- Genuine forced opponent Ritual material: **SOURCE-PROVEN ADJACENT PATH**, not yet runtime-tested in this project diagnostic and not a SELECT_SUM prompt.
- No synthetic `selects_must`, fabricated mixed-controller prompt, production change, or code fix was introduced.
- Next evidence step: if useful, build a separate pinned-Core integration trace for Soul Exchange + an official Ritual monster using `proc_ritual.lua`, explicitly classifying its forced-material UI/response path separately from SELECT_SUM. Continue searching for a real mixed-controller SELECT_SUM call site before claiming that gap closed.


### Expanded call-site matrix and opponent-only negative distinction

The candidate review was extended to the remaining returned call-site families at the same pinned CardScripts revision. The reviewed official paths include:

- Equal-sum, single-controller candidate groups: `official/c39041729.lua`, `c12148078.lua`, `c40703393.lua`, `c50357013.lua`, `c73345237.lua`, `c89181369.lua`, `c65196094.lua`, `c58036229.lua`, `c31548814.lua`, `c50548657.lua`, `c55749927.lua`, `c82197831.lua`, `c56343672.lua`, plus the previously named `c30435145.lua` and `c94689206.lua`. Each inspected candidate constructs its group with a single-player filter (commonly `tp, ..., 0`) before invoking the sum selector.
- Greater-sum, single-controller groups: `official/c46033517.lua`, `c5556499.lua`, `c56863746.lua`, and `c16719140.lua`. Their groups are likewise filtered to one controller before selection.
- Important opponent-only counterexample: `official/c31044787.lua` (Ferret Flames) builds a group with `Duel.GetMatchingGroup(...,tp,0,LOCATION_MZONE,...,1-tp)` and then calls `SelectWithSumGreater(1-tp,...)`. This is a real opponent-controlled SELECT_SUM operation, but its candidate group contains the opponent's monsters only. It does not mix both controllers in one prompt.
- Non-official/unofficial and Rush candidates were inspected separately; their presence in code-search results is not counted as official-card proof. They did not establish a mixed-controller live prompt in the reviewed contexts.

This expanded matrix strengthens the bounded negative finding: the inspected official call sites cover player-only and opponent-only selection contexts, but not a single candidate group containing both controllers. It still does not prove universal absence outside the pinned revision or outside the discovered search results.


## Separate Soul Exchange + Ritual forced-material path — harness feasibility (10 December 2026)

A distinct source path was checked after the expanded official SELECT_SUM call-site review:

- Pinned official Soul Exchange (`official/c68005187.lua`, passcode `68005187`) grants `EFFECT_EXTRA_RELEASE` to its targeted opponent monster until End Phase.
- Pinned official End of the World (`official/c8198712.lua`, passcode `8198712`) registers the shared ritual procedure with `Ritual.AddProcEqualCode(c,nil,nil,72426662,46427957)`, targeting Demise (`72426662`) or Ruin (`46427957`).
- Pinned `proc_ritual.lua` collects opponent-controlled cards carrying `EFFECT_EXTRA_RELEASE`, merges a predicate requiring the selected material group to include those cards, and takes the `aux.SelectUnselectGroup` path when a forced predicate exists (operation lines 248–252 and 278–290).

This is not a `SELECT_SUM` prompt and does not establish a non-empty `selects_must` list. It is a separate mandatory-material behavior that deserves its own real duel integration trace.

The current project harness is suitable in principle: the OCGCore integration suites create a real synchronous Core and `OcgDuel`, consume the pinned full bundle (including original Lua), inspect prompts/responses and verify card locations. `npm run test:integration` runs these suites, and the standard quality-gates workflow invokes that command. The full-bundle diagnostic pattern is already present in `ocgcore-select-sum-order-diagnostic.test.ts`.

**Execution status: NOT RUN YET.** This step verified the authentic scripts/helper route and the available test/CI entry point; it did not execute a Soul Exchange/Ritual duel. The next test must prove the exact opponent card is mandatory, preserve its identity/controller/location through the prompt, exercise valid and invalid responses through Adapter/CPU/Lockstep, and verify final material movement and Ritual Summon. Keep the classification separate from SELECT_SUM.

No production code changed. SELECT_SUM remains **PARTIAL / NOT_PROVEN**.


## Soul Exchange + End of the World forced Ritual material test — implementation status (10 December 2026)

Added a new real-Core integration test at `tests/integration/ocgcore-ritual-forced-material.test.ts`. It uses the pinned full data bundle and authentic Soul Exchange (`68005187`), End of the World (`8198712`), Demise (`72426662`), own Vorse Raider (`14898066`) and opponent Battle Ox (`5053103`).

The test covers the intended chain: Soul Exchange targets the opponent monster; the Ritual spell selects Demise; the live `SELECT_UNSELECT_CARD` flow must retain the opponent Battle Ox as a forced material; an attempted finish omitting it is expected to RETRY; the Adapter maps the legal own/forced material choices; Lockstep validates legal choices and rejects the invalid finish; accepted materials are expected to reach a Graveyard and Demise to be summoned.

**Status: IMPLEMENTED, NOT RUN.** No test result is claimed. PR-triggered Diagnostic run #54 is a separate pinned-WASM SELECT_SUM diagnostic and does not execute this new test. Run #54 was started on `59c451111b1a5ad2113930df2fd92f8158ec5182`; a subsequent test-only Adapter assertion update is commit `b429074aa79a079341651128ef4254c288b3b695`. The general `.github/workflows/quality-gates.yml` exists on the audit branch but was not found on PR base `main`, so no general integration workflow was triggered by this PR update. The next task is to arrange an authorized CI execution path and then report actual outcome, not to infer success.

This path remains classified separately as `RITUAL_EXTRA_RELEASE_FORCED_SELECTION`; it does not prove or close `SELECT_SUM`. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**. No production code changes, merge or deployment.

## CI #1021 result and test-routing guard correction — 10 December 2026

The general Engine and Data Quality Gates workflow ran on the audit branch and completed with **FAILURE** at the unit-test stage. Exact provenance: run #1021, run ID `48609831461`, job ID `149378867895`, head commit `3ef6b794f3c5e739f0e9080a199aac757b9eba6b`. The run prepared the pinned OCGCore data successfully, then executed 869 unit tests: **868 passed, 1 failed**. The failing assertion was in `tests/engine/testRouting.test.ts`: every integration test must declare its generated bundle dependency by containing the literal `duel.json.gz`. The new Ritual test read the full `data.json.gz` bundle but did not declare the integration-tier generated-bundle prerequisite in its source, so the unit-tier routing guard rejected it before integration tests could start. Consequently, the Ritual duel itself was **not executed** in #1021; the integration step and all later gates were skipped.

A test-only correction was committed: `b2d74791c3095329796e9978741efe472d0a6af2` (`tests/integration/ocgcore-ritual-forced-material.test.ts`, new blob `770e4c65a248af8d1e672b97ad0a95ec47d78a10`). It explicitly documents that `npm run prepare:ocgcore` generates both `duel.json.gz` and `data.json.gz`, and that this off-catalog Ritual scenario intentionally reads the full `data.json.gz`. This addresses the exact failed routing assertion without changing production code, Lua, CDB, WASM or game rules. **The corrected test has not yet been rerun.**

## Diagnostic #56 — 10 December 2026

The separate SELECT_SUM diagnostic run #56 completed **SUCCESS**: run ID `48609830932`, job ID `149379532571`, head `3ef6b794f3c5e739f0e9080a199aac757b9eba6b`. All 12 substantive workflow steps completed, including diagnostic WASM build/rebundle, real Puppet Magic and Tokusano Mixed Zone permutations, and artifact upload. Artifact: `select-sum-pinned-core-order-diagnostic`, ID `16435871817`, 1,703 bytes, SHA-256 `f54f8047f7a1c02e5932701f0afce71b286d593595f5612175cef521fae8de22`. This is bounded diagnostic evidence only; it does not execute the Ritual test, establish mixed-controller SELECT_SUM, or prove a non-empty mandatory SELECT_SUM group. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

The earlier CI #54 also completed successfully after the previously observed in-progress state: run ID `48609560327`, job ID `149377838734`, head `59c451111b1a5ad2113930df2fd92f8158ec5182`; all 12 substantive steps succeeded. Artifact ID `16434518173`, SHA-256 `88354eb16a0541076fba03a92f6eb309eacbdf08ec029ec7a5b90a48d01b1528`. It is likewise a separate SELECT_SUM diagnostic and not a Ritual test run.

Disposition: the next action is to rerun the general quality workflow on the corrected branch head. First confirm the routing guard passes; then inspect the integration step's actual result for the Ritual test. Do not classify the Ritual path as passed until its own assertions execute and succeed. No merge or deployment.
## CI #1022 — Ritual test reached live integration and exposed fixture lookup defect — 10 December 2026

The corrected general quality run #1022 (run ID `48611959965`, job ID `149387058743`, head `b2d74791c3095329796e9978741efe472d0a6af2`) passed dependency installation, pinned OCGCore preparation, all unit tests, and project self-check. It reached the OCGCore integration suite and executed 174 tests: **172 passed, 1 failed, 1 skipped**. The Ritual test itself ran and failed immediately at line 48 with `Error: Unknown card 89631139` from `codeFor`. This is a test-fixture identifier mismatch: `cardCatalog.codeFor` expects the project catalog card ID, not a raw passcode string. The Ritual duel flow had not yet reached activation or material selection, so this run proves neither a pass nor a gameplay defect in the original Ritual path. All later gates were skipped after integration failure. Unit tests and project self-check did pass. The always-run artifact `card-coverage-manifest` was uploaded as artifact `16436367537`, size 921 bytes, digest `bbb3655e0587868f66de8983aa7a44ce009bb2017650c008b47e689b25f35e56`; its small size is not evidence that the later audit outputs ran.

A test-only correction was committed: `09857880e6c690b035bed094fa50022911077149`, blob `361b9d14b044dc02de999960c300881a2550881f`. Instead of calling `codeFor('89631139')`, the fixture now obtains the Blue-Eyes White Dragon passcode from the pinned full CDB row by exact card name and asserts that row exists. This preserves the distinction between project catalog IDs and official card passcodes. No production code, Lua, CDB, WASM or rules were changed. The corrected Ritual test is **NOT YET RERUN**.

## Diagnostic #57 — 10 December 2026

Diagnostic #57 completed successfully on commit `b2d74791c3095329796e9978741efe472d0a6af2`: run ID `48611959371`, job ID `149386411493`. All diagnostic steps passed, including pinned Core/WASM checkout, compile-time trace, both diagnostic WASM builds, wrapper rebundle, real Puppet Magic and Tokusano Mixed Zone permutations, and artifact upload. Artifact `select-sum-pinned-core-order-diagnostic`, ID `16436882352`, 1,703 bytes, digest `sha256:782da299ead7d172b797189eb2b0c7cfcba2458df001f8e1f66868059da1357b`. This remains bounded diagnostic evidence, not proof of mixed-controller or mandatory non-empty SELECT_SUM coverage, and it does not validate the Ritual test. SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

Next action: rerun the general quality workflow on corrected commit `09857880e6c690b035bed094fa50022911077149`; verify the test progresses beyond fixture setup into the real Soul Exchange / Ritual material-selection prompts. Do not classify the Ritual path as passed until all assertions complete.



## CI #1025 — Ritual integration reached the live duel; target-prompt fixture remains unresolved (10 December 2026)

The corrected general quality workflow ran on PR merge ref a53bbf5ef7ea8930cc50f400d61b78703c4a3498, with PR head 350911f0cc56234ba724efc8ede08d569419f7ab. Run #1025: 48612666044; job 149389122497. Pinned OCGCore data preparation PASS, unit tests 869/869 PASS, project self-check PASS. Integration suite executed 174 tests: 172 PASS, 1 SKIP, 1 FAIL. The failing test is tests/integration/ocgcore-ritual-forced-material.test.ts, at line 118: AssertionError: the live target prompt must contain expected card 72426662 (Demise). The failure occurs in a live SELECT_CARD prompt after Soul Exchange targeting, before Ritual material selection. Thus the fixture-lookup defect from #1022 is resolved, and the integration scenario now reaches the real duel, but it has not yet demonstrated End of the World selecting Demise, the forced opponent material, Core RETRY, Adapter/Lockstep behavior or final material movement. This is not evidence of a production gameplay defect; it is an unresolved test-flow/fixture assumption. All later quality gates were skipped. The always-run artifact card-coverage-manifest is ID 16436288370, 921 bytes, SHA-256 30ccd602ca22765693df2dd23070bb96c667fc7b0de3f62dd09bd9ad7d573f54; its small size reflects that later audit gates did not run.

Next: add narrowly scoped prompt diagnostics to the Ritual test (prompt type/player, candidate codes and controller/location, and current hand/field state) at the failing SELECT_CARD branch; then determine whether the unexpected prompt is a second Soul Exchange target, a Ritual candidate filter/hand setup issue, or a mistaken assumption about the official script's prompt sequence. Do not change production code or relax assertions until the actual Core prompt is understood. Re-run the exact integration test through the full quality workflow after a test-only correction.

## SELECT_SUM Diagnostic #60 — 10 December 2026

Diagnostic #60 completed SUCCESS: run 48612665766, job 149389825299, head 350911f0cc56234ba724efc8ede08d569419f7ab. All 12 substantive steps passed, including pinned Project Ignis data preparation, exact OCGCore/WASM revision checkout, compile-time-only Core trace, both diagnostic WASM builds, wrapper rebundle, authentic Puppet Magic and Tokusano Mixed Zone permutations, and artifact upload. Artifact select-sum-pinned-core-order-diagnostic, ID 16436323452, 1,703 bytes, SHA-256 82f21c8fab00a83d1cd4d1d5dd8b425015706e929aee48bff8b764c5a3342c80. This remains bounded diagnostic evidence for the tested permutations only. It does not execute the Ritual test and does not prove mixed-controller or non-empty mandatory SELECT_SUM coverage. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.


## CI #1028 — instrumented Ritual prompt snapshot (10 December 2026)

Run #1028: 48613816321, job 149393140182, exact head ad08e600b9cf98b7504c50a33ae31208cb7d4ffc. OCGCore data preparation PASS; unit tests PASS; project self-check PASS. Integration: 174 tests, 172 PASS, 1 SKIP, 1 FAIL. Ritual test still fails at the second SELECT_CARD branch, but the new snapshot materially narrows the issue: expected Demise (72426662) is already in player 0 MZONE; the prompt is SELECT_CARD by player 0 with seven Blue-Eyes White Dragon candidates all in player 0 HAND. Battle Ox (5053103) is absent from both players' MZONE at this point; player 1 MZONE is empty. State counters: Soul Exchange activated, one Soul Exchange target selected, End of the World activated, and one Ritual Monster selection already counted. Thus the previous assumption that every SELECT_CARD after Soul Exchange must be Demise is invalid. The test has advanced beyond the expected Ritual Monster selection into a different SELECT_CARD phase, and the current state also shows the expected opponent material is no longer in MZONE. The snapshot alone does not identify which effect caused this transition or whether Battle Ox was moved/consumed earlier; do not attribute it to production behavior yet. Later fuzz, benchmark, build, browser, relay and manifest gates were skipped after integration failure. Artifact card-coverage-manifest ID 16436794799, 921 bytes, SHA-256 67146e7d0b72763b43cfd90448a517bfe5a40793cbbbadcf38f148dbb429998b.

Next: extend test-only failure diagnostics with a bounded chronological prompt/response history, including each SELECT_CARD and SELECT_UNSELECT_CARD candidate list, selected index/code, and zone snapshot. Use that trace to identify exactly when Battle Ox leaves opponent MZONE and why the subsequent prompt is SELECT_CARD. Do not change production scripts, CDB, WASM, or weaken assertions until sequence is established.


## Test-only prompt-history instrumentation — awaiting CI rerun (10 December 2026)

After CI #1028 exposed Demise already in player 0 MZONE, seven Blue-Eyes candidates in player 0 HAND, and Battle Ox absent from both MZONEs at the unexpected SELECT_CARD prompt, test commit `4bc606d9adc55202b4c892f40416057fd0e4e9ad` adds a bounded 30-entry chronological prompt/response trace to the Ritual integration test. Each entry captures prompt type/player, candidate and unselected card codes with controller/location/sequence, the submitted response, and both players' hand/Monster Zone snapshots. This is test-only and does not alter production behavior or relax assertions. The branch's latest test file blob is `2ba7e7b536084ce68f2e59007aeb4936d84c2f8c`. The next required action is to run CI against a commit containing this instrumentation, then use the actual sequence to identify the transition. No further functional edits until that evidence is available.


## CI #1031 — chronological Ritual trace narrows the test-flow defect (10 December 2026)

General quality run #1031 (48615359611), job 149398759260, completed FAILURE on exact HEAD a12546e1a8a1b2207328212da72599a65c704f04. OCGCore preparation, unit tests and project self-check passed. The integration suite again executed 174 tests: 172 PASS, 1 SKIP, 1 FAIL; the sole failure is tests/integration/ocgcore-ritual-forced-material.test.ts at line 135. All subsequent fuzz, CPU, build, browser, networking and coverage-matrix gates were skipped. The always-run card coverage artifact is ID 16437672129, 921 bytes; it is not evidence those skipped gates passed.

The new 30-entry prompt history confirms that the failing live prompt is SELECT_CARD, player 0, with seven Blue-Eyes White Dragon candidates all in player 0 HAND. Demise (72426662) is already in player 0 MZONE; player 1 MZONE is empty, so Battle Ox (5053103) is not present there at failure. The retained final 30 entries consist of repeated SELECT_IDLECMD / SELECT_CHAIN windows, with SELECT_IDLECMD response action: 7 and hand counts increasing. Crucially, this bounded tail does not include the earlier transition that removed Battle Ox, so it cannot establish when or why that occurred.

A further test-accounting flaw is now explicit: ritualMonsterCount increments for every SELECT_CARD after soulTargetCount becomes nonzero, without identifying the prompt's semantic role or checking that Demise was among its candidates. Therefore the snapshot's ritualMonsterCount: 1 does NOT prove the Ritual Monster selection occurred. Likewise, the test's assumption that the next SELECT_CARD must contain Demise is unsupported. No SELECT_UNSELECT_CARD forced-material prompt was reached, so forced material selection, invalid finish/Core RETRY, Adapter/Lockstep and final material movement remain untested.

Disposition: this is evidence of a test harness prompt-classification/turn-flow assumption problem, not a demonstrated production-card-script defect. Do not change production code, original Lua, CDB, WASM or weaken assertions. Next test-only investigation should record the full bounded trace from duel start, include explicit prompt fields and every response, annotate activation/chain resolution messages and zones, and distinguish SELECT_CARD roles by verified effect/chain state rather than a single counter. Also inspect why action 7 is selected for repeated idle windows and whether the current pass response advances the intended turn. Then correct only the fixture's decision routing and rerun the general gate. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN; PR #2 remains Draft/Open/Not merged.

## SELECT_SUM Diagnostic #66 — still running at latest poll

Diagnostic run 48615360092 is on the same HEAD. At the latest poll it had completed setup, dependency installation, pinned Project Ignis data preparation, Emscripten setup, exact OCGCore/WASM checkout and compile-time-only Core trace application; both diagnostic WASM builds were still in progress. No diagnostic result or artifact is claimed yet. This diagnostic is separate from CI #1031 and cannot validate the Ritual test.


## CI #1032 — repeated Ritual prompt mismatch, with corrected interpretation (10 December 2026)

General quality run #1032 (run 48616078296, job 149401207301) completed FAILURE on documentation HEAD 8a896825362e39bf8a0a1120ecf43027203b3ef1. Pinned OCGCore preparation, unit tests and project self-check passed. Integration again executed 174 tests: 172 PASS, 1 SKIP, 1 FAIL; the Ritual test failed at the unexpected later SELECT_CARD prompt. Fuzz, CPU, production build, browser, networking and coverage-matrix gates were skipped. The always-run card-coverage artifact is ID 16436609381, 921 bytes; it does not represent the skipped gates.

Correction to the previous interpretation: the test increments ritualMonsterCount only after it finds Demise (72426662) in a live SELECT_CARD candidate list, verifies the adapter selection bounds, constructs the response and submits it. Therefore ritualMonsterCount=1 is evidence that a SELECT_CARD prompt containing Demise was reached and selected after End of the World activation. This is consistent with the intended Ritual Monster selection. The failure is a subsequent SELECT_CARD prompt containing seven Blue-Eyes in player 0 HAND, while Demise is already in player 0 MZONE and player 1 MZONE is empty. Thus the test has progressed past the Demise selection and summon state; the unresolved prompt is a later effect/turn-flow event. The previous statement that the Ritual Monster prompt was not proven by the counter is withdrawn.

The 30-entry tail shows alternating SELECT_IDLECMD and SELECT_CHAIN prompts with increasing hand sizes. Its SELECT_IDLECMD responses carry action value 7. The trace did not preserve a symbolic enum name or all card zones/messages, so do not infer the cause of Battle Ox leaving MZONE from this snapshot. No SELECT_UNSELECT_CARD forced-material prompt has been recorded yet; forced material inclusion, invalid finish/Core RETRY, Adapter/Lockstep material response and final movement remain unproven.

## SELECT_SUM Diagnostic #67 — bounded permutation diagnostic PASS (10 December 2026)

Diagnostic #67 (run 48616078303, job 149401578372) completed SUCCESS. Pinned Project Ignis data preparation, exact Core/WASM checkout, compile-time-only tracing, both diagnostic WASM builds, wrapper rebundle, real Puppet Magic/Tokusano permutations and artifact upload all passed. The captured natural/permuted SELECT_SUM traces retained the same semantic candidate identities and prompt order corresponding to each input permutation. The natural case accepted the exact-sum response; the permuted case first rejected a deliberately incomplete response with RETRY, then accepted the valid exact-sum response. Artifact select-sum-pinned-core-order-diagnostic ID 16438951287, 1,703 bytes; uploaded ZIP SHA-256 f601a9f793d6ebd94ef5d795263c9828a4e85172c2dd14aa070c95a29c7eb5dc. This is bounded evidence for those permutations only; it does not prove mixed-controller or mandatory non-empty SELECT_SUM coverage. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.

## Expanded test-only Ritual trace — pending CI

Test-only commit 7d043c029405c694d76b6c87035568552dd9e14e (test blob 81cc266f5ced98ba8e682ee4f02c8c0f90ac8e06) renames ritualMonsterCount to demisePromptSelectionCount to make its verified meaning explicit. It also records the full duel's bounded prompt history (up to the 220-loop guard), serialized Core messages for each advance, symbolic SELECT_IDLECMD response action names, and both players' Deck/Hand/Monster Zone/Spell-Trap/Graveyard/Removed/Extra zones. Each observed card includes its queried move reason where available. Failure snapshots now include the full zone map and trace. This is diagnostic-only test code; no production source, official Lua, CDB or WASM changed, and no assertion was relaxed. The next general CI run must validate compilation and use the expanded trace if the later prompt still fails.

## Latest verified — CI #1034 / SELECT_SUM Diagnostic #69 / Ritual prompt classification fix

### CI #1034 — Ritual trace result

- Workflow run [#1034](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48616871716), run ID `48616871716`, job `149404157971`, tested HEAD `29d87828c43be71313a3d862741c845684736c69`: **FAILURE**. OCGCore preparation, unit tests and project self-check passed; integration was 172 PASS, 1 SKIP, 1 FAIL. Later fuzz/CPU/build/browser/network/coverage gates did not run after the integration failure.
- The expanded chronological trace establishes the actual sequence: Soul Exchange selected Battle Ox as its target; End of the World then selected Demise; the Ritual procedure opened three `SELECT_UNSELECT_CARD` states; Vorse Raider was selected; an early finish omitting Battle Ox was rejected; Battle Ox was then selected as the forced opponent material; Core proceeded to select the Ritual summon location and Demise's position.
- The final failed assertion was not in material selection. It was the generic `SELECT_CARD` branch at test line 147, which unconditionally expected Demise after the first Demise selection had already completed. The later live prompt contained seven Blue-Eyes White Dragon candidates in player 0 HAND. The test had misclassified a subsequent effect's `SELECT_CARD` prompt as a second Ritual Monster target prompt.
- The trace also identifies idle action `7` as symbolic `TO_EP`; the captured message confirms phase transitions through Battle/End Phase. It is not an unknown action.
- The final zone snapshots show Demise in player 0 MZONE and Battle Ox in player 1 Graveyard after the forced material path. This is evidence that the live Core advanced through material selection and summon resolution, but the test still failed before its final assertions; do not count the complete test as passing or infer every final assertion from the snapshot.
- CI #1034 always-run coverage artifact: `16439682556`, 921 bytes, SHA-256 `1340865e3ecb3548dd155d70b3fa9ce47db20c6bbe2449ad57b17d203a4969b2`. This is only the coverage manifest, not evidence that later gates ran.

### SELECT_SUM Diagnostic #69

- [Diagnostic Run #69](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48616869655), run ID `48616869655`, job `149405711237`, same tested HEAD `29d87828c43be71313a3d862741c845684736c69`: **SUCCESS**; the real-Core permutation diagnostic test passed (1/1).
- Natural and permuted live SELECT_SUM prompt orders preserved the corresponding candidate identities/order. Natural exact-sum response was accepted. The permuted deliberately incomplete response was rejected with Core RETRY, followed by acceptance of the valid exact-sum response.
- Diagnostic artifact `16437563529`, 1,711 bytes; uploaded ZIP SHA-256 `65f3f6388108c2c5369f635b661ded1d7be93b549ade8186dae8be2a12d76685`.
- Trace reported retryCounts [0,1] and mixedZoneRetryCounts [0,0]. This remains bounded evidence for these exact permutations; it does not prove mixed-controller or non-empty mandatory SELECT_SUM behavior. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

### Test-only correction after reading the full #1034 failure

- Commit `51a0c88036328a7b6f50d9967539cbee4dcdefc1`, file `tests/integration/ocgcore-ritual-forced-material.test.ts`, blob `47bcc85c3e5c1262a5f526a9e53d2b7c8833a25c`.
- Corrected the prompt router to expect Battle Ox only for the first Soul Exchange target prompt and Demise only for the first Ritual Monster selection. Subsequent `SELECT_CARD` prompts now use the live Adapter selection bounds instead of incorrectly requiring Demise again.
- This is test-only routing correction. No production source, original Lua, CDB, WASM, game rule or assertion was weakened. The existing explicit assertions for forced material inclusion, invalid finish/RETRY, Adapter/Lockstep, summon and final material zones remain.
- The corrected source was fetched back from the exact commit and verified. **The correction is not yet CI-validated** at the time of this documentation update; do not describe the Ritual test as passing until a new general CI run completes.
- Branch remains `audit/engine-quality-roadmap-20261123`; PR #2 remains Open / Draft / Not merged. No merge or deployment. The next gate is to verify that a new CI run actually starts on commit `51a0c88036328a7b6f50d9967539cbee4dcdefc1`, then inspect all integration assertions and downstream gates.

## Latest verified — CI #1036 / SELECT_SUM Diagnostics #70–#71 / Ritual terminal-state instrumentation

### CI #1036 — corrected prompt routing did not yet pass

- General quality run [#1036](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48618480274), run ID `48618480274`, job `149410118598`, tested documentation HEAD `53a8041242345cf3386fa0b72dedcee20f696822`: **FAILURE**.
- OCGCore preparation, unit tests and project self-check passed. Integration remained 174 tests: 172 PASS, 1 SKIP, 1 FAIL.
- The prior wrong repeated-Demise expectation is no longer the failing assertion. The test now fails at its early-duel guard (line 100): `next.ended` is true while the test expects both original Spells to still be resolving. This is a different failure stage; it does not establish a production defect or invalidate the previously captured #1034 trace.
- The failed run skipped fuzz, CPU benchmark, production build, Playwright/browser, app routes, DeckEditor I/O, card-image loader, relay/WebRTC/PrivateRoom/Lockstep and coverage-matrix generation. Its always-run card-coverage artifact `16439249678` (921 bytes; ZIP SHA-256 `b0cfff0dd6b36943405ec97d98ac383c99529b8928bce867216eac19ac8850cc`) is not evidence that those skipped gates ran.
- The exact test source at the tested HEAD was re-fetched. The guard runs immediately after `session.advance()`, before processing the current prompt; the test had no terminal-state diagnostic attached to this assertion. It is therefore not yet possible to attribute the early end to a particular Core message, card effect, phase, LP change or fixture condition.

### SELECT_SUM Diagnostic #70 — bounded permutation and Mixed Zone PASS

- [Diagnostic #70](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48618378292), run ID `48618378292`, job `149409550862`, tested test-correction commit `51a0c88036328a7b6f50d9967539cbee4dcdefc1`: **SUCCESS**.
- The real pinned-Core test passed 1/1. It exercised natural and permuted Puppet Magic SELECT_SUM candidate orders, including an intentionally incomplete response rejected by Core RETRY followed by an accepted exact-sum response. It also ran two genuine Tokusano Mixed Zone cases, selecting from Hand and Monster Zone together; both passed without RETRY.
- Natural/permuted retry counts were `[0,1]`; Mixed Zone retry counts were `[0,0]`. Adapter, hard CPU and Lockstep accepted the valid responses in the tested cases.
- Artifact `16437709170`, 1,703 bytes; ZIP SHA-256 `e47bc744d2286386976dcda1b55efea1433d0cdb19dfddf912a3519fcaf4554c`.

### SELECT_SUM Diagnostic #71 — same bounded suite PASS on documentation HEAD

- [Diagnostic #71](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48618480823), run ID `48618480823`, job `149411004290), tested HEAD `53a8041242345cf3386fa0b72dedcee20f696822`: **SUCCESS**.
- The same real-Core permutation plus two Mixed Zone cases passed 1/1. Trace totals: 77 Core trace lines and 38 Mixed Zone trace lines. Retry counts were natural/permuted `[0,1]` and Mixed Zone `[0,0]`.
- Artifact `16440220373`, 1,703 bytes; ZIP SHA-256 `c122b51ebc63cb598150f03a3b308b652f280ab3d58efcb27b5f85c3c78e7e3d`.
- These runs prove only the specified real-duel scenarios. Mandatory non-empty SELECT_SUM and broader controller/mandatory-group cases remain open. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

### Test-only instrumentation for the new Ritual early-end failure

- Commit `8b419bc75d2e8e3d9fc7cc7ac718fed6f352ccbb`, file `tests/integration/ocgcore-ritual-forced-material.test.ts`, blob `7c8e0b9a22f1666298d5c68563ff7ee082831d4f`.
- The failing `next.ended` assertion now includes the loop guard, serialized Core messages from the terminal advance, current test flags/counters, both players' full zone snapshots (including move reasons), and the last 40 prompt/response/message/zone history entries.
- Diagnostic-only test change. It does not relax assertions or alter production code, official Lua, CDB, WASM, game rules or duel behavior. The next CI run must capture this snapshot before any further hypothesis or correction is accepted.
- No merge or deployment. PR #2 remains Open / Draft / Not merged. Next: inspect the new terminal snapshot, determine why the duel ends, then make only an evidence-backed test-fixture/router correction or investigate production only if the trace demonstrates a real defect.


## Latest verified — CI #1038 / SELECT_SUM Diagnostics #72–#73 / Ritual terminal snapshot

### CI #1037 and Diagnostic #72

- CI #1037 run ID `48625497273`, tested test-instrumentation commit `8b419bc75d2e8e3d9fc7cc7ac718fed6f352ccbb`, was **cancelled** after the documentation commit triggered a newer general CI. It is not a pass or failure.
- Diagnostic #72 run ID `48625497249`, same test-instrumentation commit, **SUCCESS**. It rebuilt the pinned diagnostic WASM and passed the 1/1 real-Core permutation/Mixed Zone test. Its run was superseded by the same diagnostic on the documentation HEAD (#73), so #73 is the latest evidence for that source state.

### CI #1038 — terminal snapshot captured; Ritual integration still fails

- [CI #1038](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48625570328), run ID `48625570328`, job `149435341093`, tested documentation HEAD `d2c6dbaa8a6248cf2196f0ed4d5a40d00af34e80`: **FAILURE**.
- OCGCore data preparation, unit tests and project self-check passed. Integration remained 174 tests: 172 PASS, 1 SKIP, 1 FAIL. Fuzz, CPU, production build, Playwright/browser, app routes, DeckEditor I/O, image loader, relay/WebRTC/PrivateRoom/Lockstep and coverage matrix were skipped after integration failed.
- The diagnostic assertion captured guard `209` and terminal message `{type:5, player:1, reason:2}`. The checked-in session implementation maps `OcgMessageType.WIN` to `type:5`; thus this is a terminal WIN message for player 1. The numeric win reason `2` is recorded verbatim and is not assigned a meaning here.
- At terminal state, flags were: Soul Exchange activated; End of the World activated; one Soul Exchange target selection; one Demise selection; three material prompts; the intentionally invalid early-finish response was rejected once; the forced opponent material and own material were both selected; `ritualFinished=false`; `chainEnds=2`.
- The zone snapshot still showed Demise, King of Armageddon in player 0 Graveyard and Battle Ox in player 1 Monster Zone. Therefore the intended Ritual Summon had **not** completed when the duel ended. The test loop continued after two chain-end markers because its break condition requires `ritualFinished`; it eventually encountered the terminal WIN at guard 209. This describes the observed test path, not yet the underlying reason the Ritual procedure failed to finish.
- The test-only instrumentation did its job: this is now a reproducible, concrete stopping point rather than an unclassified `next.ended` assertion. No production/Core/Lua/CDB/WASM cause has been demonstrated. Do not alter the production engine or weaken the test based on this snapshot alone.
- Always-run coverage artifact `16444283094`, 921 bytes; ZIP SHA-256 `57470aed221191089ced34271f5a3ca8b41ae96aad2d922417eaf8eda08a0e15`. It is only the coverage manifest and does not imply skipped gates ran.

### SELECT_SUM Diagnostic #72 and #73 — bounded PASS

- Diagnostic #72 run ID `48625497249`, on test-instrumentation commit `8b419bc75d2e8e3d9fc7cc7ac718fed6f352ccbb`: **SUCCESS**.
- [Diagnostic #73](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48625570411), run ID `48625570411`, on documentation HEAD `d2c6dbaa8a6248cf2196f0ed4d5a40d00af34e80`: **SUCCESS**. Job `149436557110`.
- #73 again passed 1/1 real-Core diagnostic test. It confirms natural/permuted Puppet Magic candidate identities and exact-sum semantics, one deliberate incomplete response rejected by Core RETRY followed by a valid accepted response, and two Tokusano Mixed Zone Hand+MZONE cases with no RETRY. Retry counts: Puppet Magic `[0,1]`; Mixed Zone `[0,0]`. Adapter, hard CPU and Lockstep accepted the valid responses in the tested scenarios.
- Artifact `16445134803`, 1,703 bytes; ZIP SHA-256 `c5a717bdd5b48e2caf34e73ec2966a36c4fa90160985152367ca729c6424cc06`.
- These are bounded scenario proofs only. Mandatory non-empty SELECT_SUM and broader mandatory/controller cases remain unproven; overall status stays **PARTIAL / NOT_PROVEN**.

### Next exact investigation

- Inspect the three Ritual material prompts and their response snapshots, then the exact original `proc_ritual.lua` procedure state/constraints at each step. Establish why the procedure exits without summoning Demise even though the test records both selected materials and two chain ends.
- Determine the exact meaning of WIN reason `2` from the pinned wrapper/Core enum before assigning a cause to the terminal message.
- Keep changes test-only unless a trace directly demonstrates a production defect. No merge or deployment.


## Latest verification — CI #1039 / SELECT_SUM Diagnostic #74 / retained Ritual material prompts (2026-12-10)

- Full CI [#1039](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48627133112), run ID `48627133112`, job `149440788933`, tested HEAD `105312dcfda584b172aacc9d20ee7eacd0412d2a`: **FAILURE**. OCGCore preparation, unit tests (869 PASS / 0 FAIL / 0 SKIP) and project self-check passed. Integration: 172 PASS / 1 FAIL / 1 SKIP of 174. The sole failure remains `tests/integration/ocgcore-ritual-forced-material.test.ts` at the active-duel assertion. Fuzz, CPU, production build, browser, networking and later matrix gates were not reached; do not infer their status from the manifest.
- The failure snapshot again reports guard 209, Core WIN message `type=5, player=1, reason=2`, and flags `materialPromptCount=3`, `invalidRetryCount=1`, both material-selection flags true, but `ritualFinished=false`. Demise remains in player 0 Graveyard; Battle Ox remains in player 1 MZONE. The WIN reason is not decoded here; the duel had continued through many later prompts after the Ritual sequence, so this terminal message is not evidence that the Ritual procedure itself emitted WIN.
- Critical instrumentation gap: the failure snapshot includes only `promptHistory.slice(-40)`. By guard 209, the original three `SELECT_UNSELECT_CARD` material prompts have rolled out of that tail. Therefore the exact `can_finish`, selected/unselected card sets, response indices and per-prompt state at the Ritual decision are not yet preserved. This is the next evidence gap, not a basis for changing Core or production code.
- SELECT_SUM [Diagnostic #74](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48627133207), run ID `48627133207`, job `149440789852`, succeeded (1/1 diagnostic test). Artifact `16445144022`, 1,703 bytes; ZIP SHA-256 `32affc682bfcfa23e203b778fdbc2a1264016d7a4ce94975706aaf687b28aace`. This is bounded diagnostic evidence only; SELECT_SUM remains **PARTIAL / NOT_PROVEN**, particularly for non-empty mandatory groups and mixed-controller cases.
- Pinned original source review at CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`: `official/c68005187.lua` gives the targeted opponent monster `EFFECT_EXTRA_RELEASE`; `proc_ritual.lua` collects opponent-controlled extra-release monsters from the Ritual material group and merges a forced-selection predicate requiring their inclusion. `official/c8198712.lua` registers End of the World with `Ritual.AddProcEqualCode` for Demise / Zera. This confirms the scenario's intended official-script path, but does not establish whether the test's third material prompt satisfies the procedure's finish predicate.
- Test-only diagnostic update commit `364b85befa824f7c298abd0b3e43f550da5e8b75`, blob `4d6c020e0d30943a7cf67f87fdeb3673d37b862d`: preserves every `SELECT_UNSELECT_CARD` prompt separately, including retry status, `can_finish`, `can_cancel`, min/max, selectable and already-selected card identities/locations, response, Core messages and zone snapshots. This avoids losing the decisive early material prompts when the duel later advances. No production, Lua, CDB or WASM changes; no assertions weakened.
- The test instrumentation is pending CI validation. Next: inspect its captured per-prompt trace on the next CI run; only then determine whether the test is selecting the wrong card/index, whether Core reports a finishable group, or whether the official forced-material procedure remains unsatisfied. Do not change production code without a reproduced cause and a regression test.
- Overall status remains: Soul Exchange → End of the World → Demise **NOT YET PROVEN**; SELECT_SUM **PARTIAL / NOT_PROVEN**; PR #2 remains Open / Draft / Not merged; no deployment.


## Follow-up verification — CI #1041 / Diagnostic #75 / Diagnostic #76

Verified 2026-12-10 after the retained per-prompt instrumentation was committed.

### CI #1041
- Run ID: `48629484085`; job: `149449296146`.
- Tested PR merge ref `04c8b1ccee26ba12fc82f08f73458719d771d74c`, which merges head `cd45950d5640bc2b0346122c59e636308bf5444c` into base `dea523b07dc69c222358606f8c5887d98094d956`.
- Preparation, unit suite, and preceding integration cases passed; the Ritual forced-material integration test failed at the active-duel assertion (test line 103). Later CI gates did not run after the test failure.
- Failure snapshot: guard 209; Core emitted WIN `type=5, player=1, reason=2`; flags include `materialPromptCount=3`, `invalidRetryCount=1`, `forcedOpponentMaterialSelected=false`, `ownMaterialSelected=true`, and `ritualFinished=false`. Final zones still show Demise in player 0 Graveyard and Battle Ox in player 1 MZONE.

### Retained Ritual material prompt evidence
The new `materialPromptHistory` captured all three material prompts, including the first prompts previously lost from the rolling 40-message tail:
1. Prompt 1: selectable candidates were own Vorse Raider (controller 0) and opponent Battle Ox (controller 1); response `index: 0` selected Vorse Raider.
2. Prompt 2: Battle Ox remained in `selectCards`, Vorse Raider appeared in `unselectCards`; the test deliberately sent `index: null` to attempt an invalid finish.
3. Prompt 3: Core marked the prompt as a retry; Battle Ox remained selectable and Vorse Raider remained selected; recorded response was `index: 0`, with no new Core messages in that prompt record.

Important unresolved inconsistency: the recorded third-prompt state appears to enter the test's forced-material selection branch, which should set `forcedOpponentMaterialSelected=true`, yet the terminal failure flags report it as false. Do not infer a Core defect or alter production code from this evidence alone. The next diagnostic must correlate the exact branch decision, response serialization, `session.respond`, subsequent `session.advance()`, and terminal flag state; add an explicit branch/response trace or a focused isolated reproduction before changing assertions or engine code.

### Diagnostic #75 and #76
- Diagnostic #75: run `48629426336`, job `149448974471`, success on test instrumentation commit `364b85befa824f7c298abd0b3e43f550da5e8b75`.
- Diagnostic #76: run `48629484656`, job `149450398793`, success on latest head `cd45950d5640bc2b0346122c59e636308bf5444c`.
- Latest artifact: ID `16449170041`, 1,703 bytes; ZIP SHA256 `06dc1f45b3bc35fa89c0675beafe42074d747d2a5747eb6761b55fd12b8dd39a`.
- Real-Core SELECT_SUM diagnostic passed: natural order accepted a two-card exact sum of 6; permuted order rejected an incomplete one-card response and accepted the subsequent two-card exact sum. Trace recorded 77 Core lines and 38 mixed-zone trace lines; mixed-zone retry counts were `[0,0]`.
- Scope remains narrow: this does not prove mandatory non-empty-group behavior or all mixed-controller cases. `SELECT_SUM` remains `PARTIAL / NOT_PROVEN`.

### Current decision and next step
- Keep production engine, original Lua, CDB, and WASM unchanged.
- Keep the Ritual test assertion intact; do not convert the failure to a pass.
- Next, instrument the test's exact branch and response handoff for prompt 3, and isolate the retry flow to explain the mismatch between the captured response and terminal flags. Then rerun the focused Ritual integration test before the full CI matrix.
- Diagnostic #75/#76 are successful diagnostic runs only; CI #1041 is a real integration failure, not a green build.


## Next diagnostic instrumentation — explicit Ritual branch trace

- Test-only commit `66aea47b2e400aab5f725b014a2cc3ece9b4b098` adds an explicit branch label to each `SELECT_UNSELECT_CARD` history record: own-material selection, deliberate invalid finish, forced-opponent-material selection, valid finish, or fallback.
- Each record also stores the relevant decision flags immediately after the branch has run. This directly tests the mismatch observed in CI #1041 between the third prompt's recorded response and the terminal flags.
- Selection logic, response values, assertions and production behavior are unchanged. This is diagnostic instrumentation only.
- This commit has not yet been validated by CI. Await the focused integration result before drawing a conclusion or making another test-flow change.


## SELECT_SUM Diagnostic #77 — completed successfully

- Run ID `48630789064`, job `149453861510`, tested HEAD `dc8fe3710a69fd2cbd52b9c4757649a15959c42e`.
- Real pinned-Core permutation test passed (1/1). Natural order accepted the valid exact-sum selection of 4+2=6. Permuted order rejected the deliberately incomplete 4-only response, then accepted 3+3=6.
- Retry counts: Puppet/natural-permuted diagnostic `[0,1]`; Mixed Zone cases `[0,0]`. Core trace: 77 lines; Mixed Zone trace: 38 lines.
- Artifact `16448891226`, 1,703 bytes; ZIP SHA-256 `30fab8994e602e81ce1e20e1d09efe864589c2d279f60395556616af25d48607`.
- This is bounded candidate-order and retry evidence only. It does not prove mandatory non-empty-group behavior or all mixed-controller cases. Overall `SELECT_SUM` remains `PARTIAL / NOT_PROVEN`.
- Diagnostic #77 ran on the previous documentation HEAD and did not include the subsequent branch-trace test instrumentation. The current latest-head CI #1044 is still the required validation for that instrumentation.

## Ritual forced-material trace — corrected interpretation and verified completion (10 December 2026)

### Correction to earlier terminal-snapshot conclusions

The earlier interpretations in the CI #1038–#1047 entries that described Demise as remaining in the Graveyard and Battle Ox remaining in the opponent's Monster Zone are superseded. The raw snapshot's zone arrays follow the exact order declared by the test's `tracedLocations`: **DECK, HAND, MZONE, SZONE, GRAVE, REMOVED, EXTRA**. Reading the raw #1047 snapshot with that order shows the opposite of the earlier summary:

- Demise (72426662) is in player 0 **MZONE**.
- Vorse Raider (14898066) and Soul Exchange / End of the World are in player 0 **GRAVE**.
- Battle Ox (5053103) is in player 1 **GRAVE**, not MZONE.
- The material prompt trace shows prompt 3 was a Core retry, with Battle Ox still selectable and Vorse Raider already selected. The test then submitted index 0 in the forced-opponent-material branch.
- The follow-up trace after that response captured actual Core MOVE messages: both Vorse Raider and Battle Ox moved from MZONE to GRAVE; Demise moved from HAND to MZONE. Core then proceeded through SELECT_PLACE and SELECT_POSITION and subsequent chain/turn prompts.

Therefore CI #1047's guard-209 terminal WIN was **not** evidence that the Ritual procedure failed. It occurred much later because the test's local `ritualFinished` flag was never set, so the test loop continued after the Ritual Summon had already succeeded. The previous statement that the Ritual Summon had not completed is withdrawn.

### CI #1045–#1048 — diagnosis and final test correction

- CI #1045, run `48631272292`, job `149455641112`, on HEAD `7f895b5603e57685988d679dad0d8c41d8a5f8de`: FAILURE caused by a test-instrumentation `ReferenceError: materialBranch is not defined`. This was an instrumentation scope bug, not Core evidence.
- CI #1046, run `48632260525`, job `149459048482`, on HEAD `a9bae6feeade3e11fdb665d999ed6d585202f3b0`: FAILURE at the active-duel assertion after the scope error was fixed. This was an incomplete test completion detector; it did not establish a production defect.
- CI #1047, run `48633377995`, job `149463019530`, on HEAD `47eb0ea6976e675ca787c06831a40409f6edcd1c`: FAILURE at guard 209. Its new 12-step follow-up capture is the decisive trace described above. It proves the selected materials were accepted and moved to GRAVE and Demise was summoned to MZONE. The assertion fired only because the test did not recognize those Core MOVE messages as ritual completion.
- Test-only correction commit `3340d5741581cb35560a13926c99a34c9ef05f4d` (parent `47eb0ea6976e675ca787c06831a40409f6edcd1c`) now derives completion from the three observed Core moves: own material MZONE→GRAVE, forced opponent material MZONE→GRAVE, and Demise HAND→MZONE. It then permits the chain-end exit and keeps the final assertions for both materials and the summoned Ritual Monster. This changes only the integration test's completion detection; no production source, original Lua, CDB, WASM, selection response, or assertion was weakened.
- CI #1048, run `48634115866`, job `149465684084`, tested exact HEAD `3340d5741581cb35560a13926c99a34c9ef05f4d`: **SUCCESS**. Unit tests: 869 PASS / 0 FAIL. Integration tests: 173 PASS / 0 FAIL / 1 SKIP of 174; the Soul Exchange → End of the World → Demise test itself passed. Seeded OCGCore fuzz: 100/100 duels completed, 0 rejected responses, 0 unanswered prompts, 0 guard surrenders. CPU benchmark: 100/100 completed, 0 failed, 0 rejected responses. The workflow completed successfully, including its production build and later browser/network/coverage checks. This is a verified test-harness correction and a bounded successful integration proof for this exact original-card scenario, not a claim that all Ritual variants are covered.
- CI #1048 coverage artifact `16450383995`, 1,896,494 bytes; ZIP SHA-256 `4f5a69db730c54e713032c905b346065b0c85987b1189861ceeb538afa011ff7`.

### SELECT_SUM diagnostics #79–#83 — bounded successes

- #79 run `48630959119`, job `149455028739`: SUCCESS.
- #80 run `48631272303`, job `149456485174`: SUCCESS.
- #81 run `48632260509`, job `149459048027`: SUCCESS.
- #82 run `48633378026`, job `149463019677`: SUCCESS.
- #83 run `48634115922`, job `149465684287`, on HEAD `3340d5741581cb35560a13926c99a34c9ef05f4d`: SUCCESS. Natural exact-sum selection accepted; the deliberately incomplete permuted selection retried; the valid permuted exact-sum selection was accepted. The mixed-zone trace also completed without retry in its bounded cases.
- Diagnostic #83 artifact `16451046983`, 1,703 bytes; ZIP SHA-256 `fe52fc735cc9bbf86eeb91d8cec13781a03aa9fbefb0098beccb2c08c1af1a90`.
- These diagnostics demonstrate bounded candidate-order/retry behavior only. They do **not** prove mandatory non-empty SELECT_SUM groups or every mixed-controller combination. Overall `SELECT_SUM` remains **PARTIAL / NOT_PROVEN**.

### Current status after CI #1048

- The exact Soul Exchange → End of the World → Demise forced-material integration scenario is now **PASS** on CI #1048, with the three Core card moves and final material/summon assertions verified.
- The earlier CI #1045–#1047 failures are classified as test instrumentation/completion-detection defects, not evidence of a production Core failure.
- No production code, original Lua, CDB, or WASM was changed for this correction. No merge or deployment.
- PR #2 remains Open / Draft / Not merged.
- Next engine-quality priority remains separate from this completed Ritual scenario: extend SELECT_SUM evidence for mandatory non-empty groups and broader mixed-controller behavior; keep the overall SELECT_SUM classification PARTIAL / NOT_PROVEN until those cases are proven.


## Latest verification — CI #1049 / SELECT_SUM Diagnostic #84 (10 December 2026)

### Full CI #1049 — SUCCESS

- [CI #1049](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48637923697), run ID `48637923697`, job `149479240196`, completed **SUCCESS** on documentation HEAD `7278ff45efadfb5123fec042ebbdfd22b16b784f`.
- Unit tests: **869 PASS / 0 FAIL / 0 SKIP**. Integration: **173 PASS / 0 FAIL / 1 SKIP** of 174. Project self-check and production build passed.
- Seeded OCGCore fuzz: **100/100** duels completed; 71,639 prompts, responses and decision packets; zero rejected responses, unanswered prompts, guard surrenders, field-state mismatches, UID-move identity mismatches, or chain-snapshot mismatches. The run checked 7,012 chain links and 2,948,806 projected cards. Raw chain-history count differences (28) are retained separately from the zero actual link-mismatch count.
- CPU fixture: 100/100 duels completed, zero failures/rejected responses; 50 mirrored pairs, 29 Hard-policy sweeps and 21 split pairs. Observed result was 79 Hard wins to 21 Normal wins under the fixed seed and depth-1 heuristic comparison. This is a bounded benchmark result, not a general strength claim about AI.
- Browser and local-network gates passed: Deck-top Chromium regression; DeckEditor route/CRUD/persistence/banlist/mobile flow; application routes/settings/history; DeckEditor import/export/delete; Phaser card-image loader; Worker relay + Trystero WebRTC + PrivateRoom/Lockstep integration.
- DeckEditor mobile browser assertions passed: six columns at 390×844 viewport, vertical scrolling (`scrollHeight=688`, `clientHeight=508`, `overflowY=auto`), and incremental loading from 48 to 96 cards; no uncaught page errors. Scope limitation: Chromium mobile viewport only, not a physical Android/WebView or low-memory-device test.
- CI #1049 artifact `16453176012`, 1,899,733 bytes; ZIP SHA-256 `bfb99e004e204b824695fc5e3d8b751935da35d32c0c34e804b9273ec24fb8b3`.

### SELECT_SUM Diagnostic #84 — bounded PASS

- [Diagnostic #84](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48637923651), run ID `48637923651`, job `149479239883`, completed **SUCCESS** on the same HEAD; 1/1 real pinned-Core diagnostic test passed.
- Natural candidate order accepted the exact sum 4+2=6 without retry. Permuted order rejected the intentionally incomplete 4-only response with Core RETRY, then accepted 3+3=6. Retry counts were `[0,1]`; the mixed-zone cases were `[0,0]`. Captured Core trace: 77 lines; mixed-zone trace: 38 lines.
- Artifact `16452506386`, 1,703 bytes; ZIP SHA-256 `b13a604c257b3aed0db4e88282ad554c3816ea40f242740f8c1d302aa7d3a650`.
- These are bounded candidate-order/retry cases only; they do not establish mandatory non-empty `SELECT_SUM` groups or every mixed-controller combination. Overall classification remains **PARTIAL / NOT_PROVEN**.

### Coverage manifest findings requiring follow-up

- The generated catalogue manifest contains 3,208 unique IDs. Of those: 3,183 exact CDB passcode matches; 16 name-only CDB candidates remain unverified; 9 have no exact CDB match. Lua status: 2,537 exact scripts, 610 normal monsters not requiring an effect script, 36 tokens not requiring one, 16 name-only script candidates unverified, and 9 CDB-missing entries. No exact CDB/script-missing review entry was counted in this report.
- Arabic translation mapping: 3,190 cards have both name and text; 11 passcode-linked records are missing Arabic; 7 Arabic translation records lack a passcode link. These are data reconciliation tasks, not CI failures.
- Image coverage remains weak: 775 source image references, zero runtime art references, only 3 local filename matches; the external resolver is configured for 3,201 passcodes but remote fetch and licensing were not verified.
- Premade character-deck references list 653 cards; this is partial historical/character-library coverage, not complete anime/manga/game appearance data.

### Corrected OCGCore fuzz-observation provenance

- The raw seeded fuzz output contains **651 distinct observed passcodes**. The previous manifest summary's `ocgcore_fuzz_observed=648` counted manifest rows, not unique passcodes; three passcodes were represented twice: `29762407`, `76792184`, and `89194033`.
- Those rows correspond to **645 distinct passcodes represented in the manifest**. Six observed passcodes have no corresponding passcode in the current card manifest: `29843092`, `29843093`, `29843094`, `73915053`, `73915054`, and `73915055`. Their origin/classification is still open; do not assume they are missing playable cards until checked against tokens, generated/temporary engine identities, and source catalogs.
- This is a provenance/reporting-scope issue, not a fuzz execution failure: all 100 duels completed with zero rejected/unanswered responses and zero recorded field/chain/UID mismatch gates. The manifest generator is being corrected to report observed rows, unique matched passcodes, and outside-manifest codes separately.

### OCGCore message matrix — static review queue

- The matrix counted **94 message types**, of which **15** were flagged because the static source-reference scan found no explicit runtime handler reference: `AI_NAME`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, and `WAITING`.
- These are review flags, not 15 confirmed defects. The matrix itself states it is a static source-reference scan and cannot establish runtime emission/projection correctness; classify each as wrapper-handled, intentionally ignored, or missing before modifying handlers.

### SELECT_SUM source audit boundary

- Re-read the live diagnostic test at blob `c1539ef2a0ff33680f3301e0d15309d5a40f128b`: both the Puppet Magic and Tokusano fixtures explicitly assert `prompt.selects_must.length === 0`. Therefore neither fixture proves the non-empty mandatory-list branch.
- The pinned CardScripts revision used by the project is `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. Its original `proc_ritual.lua` detects opponent-controlled `EFFECT_EXTRA_RELEASE` materials as mandatory for the Ritual procedure, but that branch uses `aux.SelectUnselectGroup` rather than proving the non-empty `SELECT_SUM` payload. Do not conflate the proven forced Ritual-material integration with mandatory `SELECT_SUM`.
- Next investigation: trace the pinned OCGCore `SELECT_SUM` message construction and Lua binding/API contract for `selects_must`, then identify an authentic pinned script invocation that populates a non-empty must-list. If no such official caller exists in the pinned source set, record that as an absence and keep the contract test explicitly synthetic; do not invent an official scenario.
- The 15 message review flags, fuzz passcode provenance, Arabic/CDB/image gaps and physical-device limitations remain on the action list.

### State after CI #1049 / Diagnostic #84

- Ritual scenario Soul Exchange → End of the World → Demise remains a bounded verified **PASS** from CI #1048; CI #1049 revalidated the current documentation HEAD and full gates.
- `SELECT_SUM` remains **PARTIAL / NOT_PROVEN**.
- No production source, original Lua, CDB or WASM changes; no merge or deployment. PR #2 remains Open / Draft / Not merged.


## Latest verified — CI #1050 / SELECT_SUM Diagnostic #85 / mandatory-list source audit (10 December 2026)

### Full quality CI #1050 — SUCCESS

- [CI #1050](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48640439742), run `48640439742`, job `149488229916`, completed **SUCCESS** on exact HEAD `1e2cf533132d6c63bda9c635b6160b8de7830142`.
- Unit tests: **869 PASS / 0 FAIL / 0 SKIP**. Integration tests: **173 PASS / 0 FAIL / 1 SKIP** of 174. The skipped test is the separately executed pinned-Core `SELECT_SUM` permutation diagnostic, not a failed test.
- Seeded OCGCore fuzz (seed `20261123`): **100/100 duels completed**, 71,639 prompts, 71,639 submitted/accepted responses, 0 rejected responses, 0 unanswered prompts, 0 fuzz guard surrenders. Field snapshots and chain snapshot checks: 71,739 each; 7,012 Core/projected chain links checked; 7,040 projected chain-history links; 28 raw chain-history count differences retained for explanation but **0 chain snapshot mismatches**; 7,247 UID-move identity checks with **0 mismatches**; 2,948,806 projected cards checked with **0 field-state mismatches**.
- Fuzz also observed 74 signed negative-Core-LP snapshots. The harness explicitly converts signed lethal negative LP to the UI's zero display value, as the production projection does; all corresponding LP comparisons passed. Seven chain sessions had no separate `CHAIN_END` before a terminal `WIN`; zero were open after a non-WIN termination. Preserve these as diagnostic observations, not as hidden failures or a claim that every chain lifecycle case is closed.
- CPU benchmark: 100/100 completed, 0 failures, 0 draws/rejected responses; 50 mirrored pairs, 29 Hard sweeps / 21 split pairs / 0 Normal sweeps. Hard won 79 and Normal 21, average duel length 16.6 turns. **Interpretation boundary:** both policies use the same one-ply heuristic; Hard removes the `Normal` policy's ±120 judgement noise. This is a controlled in-project policy comparison, not evidence of deeper search or general AI intelligence.
- Browser gates all passed: DeckEditor desktop/mobile **25/25**; import/export/delete/persistence **17/17**; app routes/history/Settings/Phaser Duel **24/24**; Phaser image loader **9/9**; Worker Relay + Trystero + PrivateRoom/Lockstep local integration **39/39**. Mobile viewport assertions explicitly verify a six-column card grid and vertical/incremental scrolling at 390×844, including growth from 48 to 96 cards. These remain Chromium emulation, not physical Android/WebView.
- The 9 image-loader checks prove Phaser loader behavior under controlled local CORS/404/timeout/reassignment/destroyed-object cases only. They do not prove external image provider availability, content accuracy or licensing.
- The 39 networking checks use local Wrangler workerd, a real local Durable Object, Chromium WebRTC, and an empty ICE-server list. They prove local relay/signaling/peer-data/Lockstep and fail-closed behavior, not public NAT traversal, public STUN/TURN or production Cloudflare operation.
- CI #1050 coverage artifact `16453238630`, 2,623,334 bytes; ZIP SHA-256 `6993832f640df83250496b4d1bfda50c58b1c320c913ba7e744d6c125f40ea15`. The generated manifest was downloaded and independently inspected after upload.

### Corrected fuzz-observation provenance — independently rechecked in #1050 artifact

- Raw seeded fuzz output: **651 distinct observed passcodes**.
- Unique observed passcodes represented in the catalogue manifest: **645**.
- Six observed passcodes outside the manifest: `29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`. Their origin remains unclassified; check token/generated/temporary engine identities and source catalogues before calling them missing playable cards.
- The manifest has 648 matching rows, but three passcodes are duplicated twice: `29762407`, `76792184`, `89194033`. Thus 648 is a row count, not a distinct-passcode count; 648 rows reduce to 645 distinct passcodes. The corrected manifest generator emits both row and unique-passcode metrics. The #1050 generated artifact confirmed the corrected values.
- Other #1050 inventory findings remained stable: 3,201 catalogue passcodes; 3,183 exact CDB matches; 16 name-only CDB candidates unverified; 9 without exact CDB; 11 passcode-linked cards missing Arabic name/text; 7 Arabic records without a passcode; 775 source image references but 0 runtime-art refs and 3 local filename matches. The external resolver is configured for 3,201 codes, but that is not a successful network fetch or license clearance.
- OCGCore static message matrix: 94 message kinds, 15 source-scan flags still awaiting classification; they are not 15 proven runtime defects.

### SELECT_SUM Diagnostic #85 — bounded PASS

- [Diagnostic #85](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48640439760), run `48640439760`, job `149488229342`, completed **SUCCESS** on exact HEAD `1e2cf533132d6c63bda9c635b6160b8de7830142`.
- Real pinned-Core Puppet Magic order diagnostic: natural 4+2=6 accepted; deliberately incomplete permuted response 4-only caused Core `RETRY`; following 3+3=6 accepted. Retry counts `[0,1]`; Mixed Zone retry counts `[0,0]`; Core trace 77 lines and mixed-zone trace 38 lines.
- Artifact `16452902563`, 1,703 bytes; ZIP SHA-256 `5f4fce9ec3739029f31f5dec56cb7a9b627b9d1e297a9f2c1b2eb685986e2476`.
- This is another bounded empty-mandatory-list ordering/retry run. The actual trace continues to show `mandatory=0`; it does not satisfy the missing must-list coverage.

### Mandatory SELECT_SUM list — pinned API contract traced to its actual source

The previous section requested a source trace of how a non-empty mandatory list is built. That source trace is now completed for the exact revisions used by the workflow:

- Pinned Core submodule: `edo9300/ygopro-core` commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- Pinned WASM source: `n1xx1/ocgcore-wasm` commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Pinned CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- Core `libduel.cpp` blob `27c0e7b6735170f33e02865b853f6af3273144f9`: `Duel.SetSelectedCard(cardOrGroup)` assigns the card(s) to `core.must_select_cards`; `Duel.GrabSelectedCard()` returns and clears the list.
- Core `libgroup.cpp` blob `1053240765dd27d63f8e358210b063e07e3b5b59`: `Group.SelectWithSumEqual` removes already-mandatory cards from the selectable candidates, then builds its feasibility vector from mandatory + optional cards. The extra Lua arguments after the standard function/target/sum/min/max arguments are passed to the custom value callback; they are **not** the mandatory list.
- Core `playerop.cpp` blob `c1596eb7d22d2e83ab18477f87fac786e838178b`: `MSG_SELECT_SUM` serializes `core.must_select_cards` in a separate leading list before selectable candidates. Response validation combines the mandatory cards with returned optional cards when checking the sum. Mandatory cards are not indices in the user-selectable list.
- WASM parser blob `bdc987fbd6fe384bda5ecc5f0601c2e05f48e6b9` and message type blob `6c5292317c95a72355990557e5b18e8b71fdc899` both keep `selects_must` separate from `selects`. The project Adapter (`src/ocgcore/choices.ts`, blob `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`) and Lockstep validator (`src/multiplayer/lockstep.ts`, blob `a31370a53a67d300f813d399baf50107e99964d2`) already include `selects_must` in their sum validation.
- CardScripts search found an `unofficial/c511600133.lua` API example that sets a selected card and later calls `SelectWithSumEqual`. The project's pinned runtime-bundle preparer reads the root, `official/`, and `pre-errata/` script folders, not `unofficial/`; this unofficial script is not an authentic caller in the project's current bundled gameplay script set. Other identified `SetSelectedCard` official usages call the `CheckWithSumGreater` family rather than supplying evidence for non-empty `SELECT_SUM`.
- The existing real Puppet Magic and Tokusano diagnostics assert `prompt.selects_must.length === 0`. The Ritual test's trailing `tc` argument is an extra sum-value function argument, not a must-list. Its mandatory extra-release group uses `aux.SelectUnselectGroup`, not this `SELECT_SUM` path.

**Next implementation step:** add a clearly labelled, test-only synthetic contract fixture that instruments a cloned in-memory Puppet Magic script to call `Duel.SetSelectedCard` before its genuine `SelectWithSumEqual` invocation, then merges the mandatory group into that diagnostic effect's resolution group. It must verify the pinned Core's non-empty `selects_must` serialization, response exclusion of mandatory cards, Core retry/acceptance, Adapter validation, CPU decision, Lockstep validation and final card movements. This must be reported as a **synthetic API-contract test**, not an official-card scenario, and it must not change any checked-in Lua, production code, CDB, or WASM. Until that fixture runs and passes, `SELECT_SUM` remains **PARTIAL / NOT_PROVEN**.

### State after #1050 / #85

- CI #1050: **SUCCESS** on `1e2cf533132d6c63bda9c635b6160b8de7830142`.
- SELECT_SUM Diagnostic #85: **SUCCESS**, limited to natural/permuted exact sums and empty-must-list cases.
- Mandatory-list API source path is now understood and pinned; the end-to-end non-empty test is still outstanding.
- No production source, original Lua, CDB, WASM or deployed asset changed. PR #2 remains Open / Draft / Not merged. No deployment.


## Latest verification — Diagnostic #86 and full CI #1051 (10 December 2026)

### SELECT_SUM Diagnostic #86 — bounded PASS

- [Diagnostic #86](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48642884040), run `48642884040`, job `149496959247`, completed **SUCCESS** on exact HEAD `50c72a4f0bfe34b288cb1c8ec39bdae7aa2a9703`.
- Natural order accepted 4+2=6 without retry. Permuted order rejected the deliberately incomplete 4-only response, then accepted 3+3=6. Retry counts `[0,1]`; mixed-zone retry counts `[0,0]`; Core trace 77 lines and mixed-zone trace 38 lines. The Core acceptance/retry trace continued to identify `mandatory=0`; this is not non-empty mandatory-list evidence.
- Artifact `16453973781`, 1,739 bytes; ZIP SHA-256 `e0ceebfa3b8c0c24babbdf10384fd7cfafabf0e20dd998bb7ed0fd054e8873e9`.

### Full quality CI #1051 — SUCCESS

- [CI #1051](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48642884076), run `48642884076`, job `149496958955`, completed **SUCCESS** on exact HEAD `50c72a4f0bfe34b288cb1c8ec39bdae7aa2a9703`.
- Unit tests **869 PASS / 0 FAIL / 0 SKIP**. OCGCore integration **173 PASS / 0 FAIL / 1 SKIP** of 174; the skipped test is the separately run pinned-Core `SELECT_SUM` order diagnostic. Production build and project self-check passed.
- Seeded OCGCore fuzz reproduced the #1050 metrics on the new HEAD: 100/100 duels complete; 71,639 prompts/responses; 0 rejected, unanswered or guard-surrendered responses; 71,739 field snapshots/chain checks; 7,012 Core/projected chain links; 28 raw chain-history differences but 0 chain snapshot mismatches; 7,247 UID move identity checks with 0 mismatches; 2,948,806 projected cards with 0 field-state mismatches. Signed negative-Core-LP snapshots: 74, normalized to the UI's zero display value. Seven chain sessions had no separate `CHAIN_END` before terminal `WIN`, zero after other termination.
- CPU benchmark reproduced 100/100 complete, 50 valid mirrored pairs, 29 Hard sweeps / 21 split pairs / 0 Normal sweeps, Hard 79 wins / Normal 21, average 16.6 turns, 0 rejected responses. Same caveat: both policies are one-ply heuristic; Hard removes Normal's ±120 judgement noise. This does not demonstrate deeper search or broad AI superiority.
- All browser/network gates completed successfully on the same commit: Phaser Deck-top regression; DeckEditor desktop/mobile; app routes/history/Settings/Duel; DeckEditor import/export/delete; real Phaser image loader; and local Worker Relay/WebRTC/PrivateRoom/Lockstep. Browser evidence remains Chromium emulation; the local relay test does not establish public NAT traversal, TURN or production relay deployment. The network run used real OCGCore WASM on both peers and checked mirrored decision packets, field identity, terminal WIN state, disconnection abort and fail-closed error handling.
- The full DeckEditor and app-route JSON outputs reported **25/25** and **24/24** checks; DeckEditor IO **17/17**; image loader **9/9**; local relay **39/39**. Mobile grid verified six columns at 390×844 and vertical/incremental scrolling.
- CI #1051 card-coverage artifact `16453639766`, 2,598,301 bytes; ZIP SHA-256 `04208bdb1c82cda314050e254d9b0d2e7e346d1a0fc5909c96c6b4777e37e691`. The downloaded ZIP was hashed independently and its generated manifest JSON inspected.
- #1051 confirms exact fuzz provenance again: 651 distinct observed passcodes, 645 distinct in the catalogue manifest, six outside it (`29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`), and three duplicated manifest passcodes (`29762407`, `76792184`, `89194033`). Other reconciliations remain unchanged: 3,183 exact CDB matches, 16 name-only candidates unverified, 9 exact CDB gaps, 11 Arabic missing-passcode cards, 7 Arabic rows without passcodes, zero runtime art refs and three local filename matches.
- The generated matrix still lists 94 message types and 15 static-reference flags. Review each as wrapper-handled, intentionally ignored or missing; do not call them confirmed defects.

### CI maintenance warning (not a failing gate)

- GitHub runner emitted a Node.js 20 deprecation warning for workflow actions `actions/checkout@v4`, `actions/setup-node@v4`, and `actions/upload-artifact@v4` (and in the diagnostic workflow `mymindstorm/setup-emsdk@v14`); the run forced Node.js 24 for these actions. Track supported action upgrades before the runner removes the compatibility path. CI itself passed.

### State after Diagnostic #86 / CI #1051

- Diagnostic #86: **SUCCESS**, still empty-mandatory-list permutation evidence only.
- CI #1051: **SUCCESS** across all configured gates.
- `SELECT_SUM`: **PARTIAL / NOT_PROVEN**; mandatory-list API source is traced, but non-empty end-to-end contract remains untested.
- No production/Lua/CDB/WASM changes; no merge/deploy. PR #2 remains Open / Draft / Not merged.


## Latest verified — SELECT_SUM synthetic mandatory-list contract #88–#89 (11 December 2026)

### Diagnostic #88

- [Diagnostic #88](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48646102512), run `48646102512`, job `149508560596`, completed **SUCCESS** on test HEAD `bc6235be8c239fe1a5159822353f611a15a995a6`.
- The authentic Puppet Magic and Tokusano cases still cover natural/permuted candidate order, incomplete exact-sum RETRY and bounded Mixed Zone behavior.
- A separate explicitly synthetic in-memory fixture clones the Puppet Magic script and inserts `Duel.SetSelectedCard(must)` immediately before the original `SelectWithSumEqual` call. It marks Battle Ox (Level 4) mandatory; Core emits it separately in `selects_must`, with only Skelengel (Level 2) and two Giant Soldiers (Level 3 each) selectable.
- Selecting one optional Level 3 with the mandatory Level 4 produces a real Core `RETRY`; selecting the optional Level 2 produces Core `ACCEPT` for total 6. Adapter, CPU and Lockstep accept the valid response. The test also asserts chain resolution and the physical field/banished/graveyard outcomes for the selected and unselected candidates.
- Core trace: `PRECHECK_EQUAL ... must=1`; `PROMPT_PRE_SORT ... must=1`; `RESULT RETRY ... mandatory=1`; then `RESULT ACCEPT ... mandatory=1`.
- Artifact `16456108652`, 2,109 bytes; ZIP SHA-256 `5f5e6a56384c02c73c88af45fd333ac288232250c910033fd4c48637024d65f5`.

### Diagnostic #89 — independent repeat

- [Diagnostic #89](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48652461255), run `48652461255`, job `149531237380`, completed **SUCCESS** on exact HEAD `3c258e65d0fb6ff7554e7c554e0e9a15197bf2d8`.
- Repeated the same real pinned-Core synthetic mandatory-list contract and authentic Puppet/Mixed-Zone controls. The synthetic trace again showed `must=1`, one deliberately invalid RETRY, then valid ACCEPT with mandatory material included. Adapter/CPU/Lockstep assertions passed.
- Artifact `16456853757`, 2,109 bytes; ZIP SHA-256 `307ba74ea83ea218a8f68793ede1362f11f2fabd66a30a668614f6aafb681ad1`.
- This proves the bounded non-empty mandatory-list API contract through the tested Core → WASM/parser → Adapter/CPU/Lockstep path. It is **not** an official card-script scenario and does not prove every SELECT_SUM combination or mixed-controller case. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

## Browser-discovered YouTube callback guard — CI #1053 failure and #1054 recovery

### CI #1053 — isolated browser failure

- [CI #1053](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48646102516), run `48646102516`, job `149508560371`, completed **FAILURE** on `bc6235be8c239fe1a5159822353f611a15a995a6`.
- Unit tests passed 869/869; integration passed 173 with 0 failures and 1 separately run diagnostic skip; fuzz, CPU benchmark and production build passed. Phaser Deck-top and DeckEditor desktop/mobile browser gates passed. The app-routes browser gate caught an uncaught YouTube IFrame callback error:
  `TypeError: Cannot read properties of undefined (reading 'video_id')`, at `src/app/music.ts` in `onError`.
- Root cause: `event.target?.getVideoData().video_id` only guarded a missing `target`, not a temporarily unavailable `getVideoData()` result. The analogous `onStateChange` callback had the same unsafe access.
- The run stopped at the app-routes gate, so subsequent DeckEditor I/O, image-loader, local relay/network and coverage-matrix steps were skipped. Artifact `16456678053` (921 bytes) is the always-run card-coverage manifest only; it is not evidence for skipped gates.

### Test-backed correction

- Commit `3c258e65d0fb6ff7554e7c554e0e9a15197bf2d8` (parent `bc6235be8c239fe1a5159822353f611a15a995a6`) makes both music callbacks use optional chaining for the returned video data: `event.target?.getVideoData()?.video_id`.
- The app-routes browser test now stubs the YouTube IFrame API (this route test does not claim to test streaming playback) and deliberately invokes both callbacks with a target whose `getVideoData()` returns `undefined`. It asserts both callbacks execute without an uncaught page error.
- This is a narrow production-source fix justified by the captured runtime exception; the only production file changed is `src/app/music.ts`. The second changed file is the browser regression test `scripts/test-app-routes-browser.mjs`.

### Full CI #1054 — SUCCESS

- [CI #1054](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48652461245), run `48652461245`, job `149531238713`, completed **SUCCESS** on exact code/test HEAD `3c258e65d0fb6ff7554e7c554e0e9a15197bf2d8`; all 24 workflow steps passed.
- Unit tests: 869 PASS / 0 FAIL / 0 SKIP. OCGCore/Duel integration: 173 PASS / 0 FAIL / 1 diagnostic SKIP out of 174.
- Seeded OCGCore fuzz: 100/100 duels completed; 0 rejected responses, 0 unanswered prompts and 0 guard surrenders. CPU benchmark: 100/100 completed with 0 failed and 0 rejected responses. Production bundle build passed.
- Browser gates all passed: DeckEditor route/CRUD/persistence/banlist/mobile; app routes/Settings/Duel **25/25** including the new YouTube callback regression and `pageErrors: []`; DeckEditor import/export/delete **17 PASS / 0 FAIL**; real Phaser card-image loader **9 scenarios**; local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep **39 scenarios**. The app-route report explicitly records that YouTube is stubbed and actual streaming playback is not tested. Chromium mobile emulation is still not physical Android/WebView acceptance.
- Coverage artifact `16459292812`, 2,615,471 bytes; ZIP SHA-256 `26c634bd0e7a157131011f4036d076183f90b23d1f5494858a2878e11e74c257`.
- The local relay evidence remains local-environment evidence only; it does not establish public NAT traversal, TURN-provider availability or Production relay deployment.

### State after #89 / #1054

- Synthetic non-empty `SELECT_SUM.selects_must` contract: **BOUNDED PASS**, independently repeated in #88 and #89.
- Official-card coverage of non-empty `SELECT_SUM.selects_must`: **NOT ESTABLISHED**. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**, including wider mixed-controller and untested combinations.
- YouTube callback null-metadata regression: fixed narrowly and verified by the deterministic browser callback test and full CI #1054.
- Production delta in this round: only `src/app/music.ts`; no official Lua, CDB, WASM or engine-core source changes. The synthetic diagnostic script exists only in the test's in-memory bundle.
- PR #2 remains Open / Draft / Not merged. No main-branch change or Production deployment.


## Latest verified — Diagnostic #90 / full CI #1055 (11 December 2026, Baghdad time; 10 December UTC)

### SELECT_SUM pinned-Core Diagnostic #90 — SUCCESS

- Workflow run [#90](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48653557404), run ID `48653557404`, job `149535148056`, completed **SUCCESS** on exact HEAD `61fa97dd68c08c32786f0093c9bdbfccb474f003`. The diagnostic job completed all configured steps; its test summary is `pass 1 / fail 0`.
- Authentic Puppet Magic control: natural candidate order accepted 4+2=6. In the permuted case, the deliberately incomplete 4-only response produced a Core `RETRY`, followed by acceptance of 3+3=6. Retry counts were `[0,1]`; the two bounded Tokusano Mixed Zone controls had retry counts `[0,0]`.
- The separate **synthetic-only** mandatory-list fixture emitted `selects_must` with one mandatory Level-4 Battle Ox (passcode `5053103)); it was absent from the selectable list. The selectable candidates were Level 2 (`60694662`) and two Level 3 cards (`13039848`). Choosing one optional Level 3 with the mandatory Level 4 produced Core `RETRY`; choosing the optional Level 2 then produced Core `ACCEPT` for total 6.
- The diagnostic recorded `mandatory=1` in Core precheck/prompt/result traces, one retry, and `adapterAccepted=true`, `cpuAccepted=true`, `lockstepAccepted=true`. This is a bounded pinned-Core API-contract proof, not an official-card script scenario. It does not prove all SELECT_SUM combinations or official-card use of non-empty mandatory lists.
- Artifact `16459766387`, 2,117 bytes; uploaded ZIP SHA-256 `dbe489544d31b2c1c4600f3fa2a24f39bf2ad36203f0e9aeff9530e5656785c6`.

### Full quality CI #1055 — SUCCESS

- [CI #1055](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48653557410), run ID `48653557410`, job `149535148720`, completed **SUCCESS** on the exact documentation HEAD `61fa97dd68c08c32786f0093c9bdbfccb474f003`. All 24 workflow steps completed successfully.
- Unit tests: **869 PASS / 0 FAIL / 0 SKIP**. OCGCore/Duel integration: **173 PASS / 0 FAIL / 1 SKIP** of 174; the single skipped test is the separately executed diagnostic path, not an unreported failure.
- Seeded OCGCore fuzz: **100/100 duels completed**; 71,639 prompts and 71,639 responses; zero rejected responses, unanswered prompts or guard surrenders. It checked 71,739 field/chain snapshots, 7,247 UID move identities and 2,948,806 projected cards, with zero reported chain-snapshot, UID or projected field-state mismatches. The 28 raw chain-history count differences and seven sessions without a separate `CHAIN_END` all occurred before terminal `WIN`; they are retained observations, not silently relabelled as failures or proof that every chain lifecycle case is closed.
- CPU benchmark: **100/100 duels completed**, zero failures/draws/rejected responses; 50/50 mirrored pairs valid. Hard recorded 79 wins and Normal 21 (average 16.6 turns). This remains a controlled comparison of the existing one-ply heuristic policies; it is not evidence of deeper search or general strategic intelligence.
- Production build passed. Browser and local-network workflow gates all completed successfully. App routes reported `pageErrors: []`, including the deterministic YouTube callback test; DeckEditor import/export/delete reported 17/17; Phaser card-image loader completed nine scenarios; local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep completed its configured 39-scenario gate. The local networking run is not public NAT/STUN/TURN or production relay proof. Chromium mobile emulation is not physical Android/WebView acceptance; the YouTube IFrame API is stubbed and this is not a real-streaming playback test.
- Coverage artifact `16460150028`, 2,622,842 bytes; uploaded ZIP SHA-256 `6cd2924ed8d5555ea32351b9670f5ecd332312c0bb46262849480843fac4b575`. The generated manifest again reports 651 distinct fuzz-observed passcodes, 645 distinct matches in the catalogue manifest, and six observed codes outside it; their origins remain unclassified. Three duplicated manifest rows remain distinct from the unique-passcode count.
- Non-failing maintenance warnings retained from this run: GitHub Actions `checkout@v4`, `setup-node@v4` and `upload-artifact@v4` still target Node.js 20 while the runner forces Node.js 24; Node `punycode` and `url.parse()` deprecation warnings appeared; Vite warned about the native config loader and JSON import attributes; the production build warned about chunks exceeding 500 kB. These did not fail CI, but remain maintenance/performance follow-ups.

### State after Diagnostic #90 / CI #1055

- Synthetic non-empty `SELECT_SUM.selects_must` contract: **BOUNDED PASS**, now repeated in #88, #89 and #90 on pinned Core; Core RETRY/ACCEPT and Adapter/CPU/Lockstep acceptance are evidenced.
- Official-card coverage of non-empty `selects_must`, comprehensive mixed-controller coverage, and broader SELECT_SUM edge combinations remain **NOT ESTABLISHED**. Overall SELECT_SUM therefore remains **PARTIAL / NOT_PROVEN**.
- CI #1055 is a full quality-gate SUCCESS on the current documentation HEAD. It verifies the current branch state; it does not promote the bounded diagnostics into a claim of complete engine coverage.
- The #1055 documentation-only HEAD introduces no new production, official Lua, CDB, WASM or engine-core change. The previously verified YouTube production guard remains limited to `src/app/music.ts`.
- PR #2 remains Open / Draft / Not merged; `main` is not changed and there is no Production deployment.
- Next: preserve this evidence, then continue with the remaining official SELECT_SUM source/edge-case matrix and the next engine-protocol audit (MUST_ATTACK lifecycle, then ANNOUNCE_CARD/Terra Firma), without reopening already-passing gates absent a changed dependency or regression trigger.



## Latest verified — SELECT_SUM Diagnostic #91 / full CI #1056 (11 December 2026 Baghdad; 10 December UTC)

- Both workflows ran on exact documentation/test HEAD `3c0282a028d8f5e181d551e210a2be61adaa5291`.
- [SELECT_SUM Diagnostic #91](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48657853350), run `48657853350`, job `149550414074`: **SUCCESS**, 1/1 diagnostic test. Artifact `16461032176`, 2,109 bytes, ZIP SHA-256 `5182dea04d4ea27c1d7ad5c28ccf5700bc8251cbd94d4b3225ec6418fe39f704`.
- Diagnostic #91 repeated natural/permuted Puppet Magic candidate order and authentic Tokusano Mixed Zone controls. Natural 4+2 accepted; deliberately incomplete permuted 4-only caused Core RETRY then 3+3 accepted. The synthetic mandatory-list fixture emitted `must=1`; invalid optional Level-3 caused Core RETRY, then mandatory Level 4 + optional Level 2 was accepted. Adapter, CPU and Lockstep accepted. This is pinned-Core API-contract evidence, not an official-card non-empty-mandatory-list scenario.
- [Full quality CI #1056](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48657853346), run `48657853346`, job `149550414563`: **SUCCESS**, all workflow and post-action steps completed, 24/24 workflow steps. Unit **869/869 PASS**; OCGCore/Duel integration **173 PASS / 0 FAIL / 1 SKIP** of 174 (separately-run diagnostic skip); seeded fuzz **100/100 duels**; CPU benchmark **100/100 duels**, 50/50 mirrored pairs, Hard 79 wins / Normal 21, average 16.6 turns, zero draws/rejected responses; production build PASS.
- Fuzz totals: 71,639 prompts and submitted responses; zero rejected, unanswered or guard-surrendered responses; 71,739 field/chain snapshots; 7,247 UID identity checks; 2,948,806 projected-card checks; zero checked chain-snapshot, UID or field-state mismatches. There were 28 raw chain-history count differences and seven sessions without an independent CHAIN_END after terminal WIN; none followed another termination. These observations remain recorded and are not silently called complete coverage.
- Browser and local-network gates all passed: Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor I/O **17/17**, Phaser image-loader lifecycle, and local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep. App routes reported `pageErrors: []` and the YouTube callback guard passed. Local relay is local-environment evidence only; Chromium mobile emulation is not physical Android/WebView acceptance. The YouTube IFrame API is stubbed; actual streaming is not covered. Image tests use deterministic fixture bytes and do not prove external provider uptime or licensing.
- Coverage artifact `16460138164`, 2,389,519 bytes, uploaded ZIP SHA-256 `b9ded436d98bb1e7eba19252f22088356db3f8a4b60cfe5dd3a05553c10dd304`. Manifest provenance remains 651 distinct fuzz-observed passcodes, 645 distinct catalogue matches and six outside-manifest IDs; 648 is matching manifest-row count including three duplicated passcodes, not a unique count. The generated OCGCore matrix remains 94 message types / 15 `review_required` flags; these flags are not 15 confirmed runtime defects.
- Non-blocking warnings: GitHub Actions versions targeting Node 20 are forced to Node 24; Node `punycode` and `url.parse()` deprecations; npm install-script notice for `esbuild`; Vite native-config/JSON-import warning and chunk-size warning (>500 kB). CI remained successful.
- Overall `SELECT_SUM` remains **PARTIAL / NOT_PROVEN**. Synthetic non-empty `selects_must` is **BOUNDED PASS** after #88/#89/#90/#91; official-card use and every mixed-controller/edge combination remain unestablished.
- No new production, official Lua, CDB, WASM or OCGCore source changes in #1056; the previously verified YouTube production change remains limited to `src/app/music.ts`. PR #2 remains Open / Draft / Not merged; `main` unchanged; no deployment.



## Latest verified — CI #1060 / Diagnostic #95 / MUST_ATTACK triple-effect case (11 December 2026 Baghdad)

- Tested head: `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20`, branch `audit/engine-quality-roadmap-20261123`. [CI #1060](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938091), run `48666938091`, job `149582467279`: **SUCCESS, 24/24 steps**. [Diagnostic #95](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938008), run `48666938008`, job `149582466515`: **SUCCESS, 15/15 workflow steps; diagnostic test 1/1 PASS**.
- CI unit tests **869/869 PASS**; OCGCore/Duel integration **175 total: 174 PASS / 0 FAIL / 1 SKIP** (the separate diagnostic-only skip); seeded fuzz **100/100 duels**; CPU benchmark **100/100 duels / 50 valid mirrored pairs**; production build, Chromium browser gates, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, coverage matrix and artifact upload all passed.
- New test `two Taunts plus Staunch Defender preserve three independent MUST_ATTACK_MONSTER targets in pinned OCGCore` **PASS** (55.64 ms). It activates both authentic Taunt traps (passcode `90740329`) and authentic Staunch Defender (`92854392`), each selecting a distinct face-up target; the CPU defender's real Core target prompt exposes exactly the three targets and excludes Saggi the Dark Clown as decoy; both CPU attackers can continue the same Battle Phase under Staunch's generic MUST_ATTACK; recorded attacks target only the three permitted targets; no response was rejected. This closes the planned **three-independent-effect-group** test case, bounded to this fixture and pinned card/core revisions. It does not close source/target departure during later replay/chain scenarios or prove natural Core-generated RETRY.
- Test-only code change in `tests/integration/ocgcore.test.ts`; no production code, official Lua, CDB, WASM or OCGCore source change. Earlier attempts remain recorded as fixture failures, not engine bugs: #1058 (`48666117880`) used `card.id` instead of `card.def.id`; #1059 (`48666522265`) revealed Obelisk was an invalid target because card effects cannot target it. The correction used `card.def.id` and replaced Obelisk with targetable Goblin Attack Force; #1060 passed. Diagnostic-only rechecks #93/#94 also succeeded on their respective earlier heads.
- Fuzz: 100/100 requested/running/completed, 71,639 prompts and responses, zero rejected/unanswered/guard-surrendered; 71,739 field/chain snapshots, 7,012 Core/projected chain links, 7,247 UID identity checks, 2,948,806 projected-card checks, zero checked chain-snapshot/UID/field-state mismatches. 28 raw chain-history count differences remain; seven sessions lacked a separate CHAIN_END only after terminal WIN, none after another termination.
- CPU: 100/100 completed, 50/50 valid mirrored pairs; Hard 79 wins / 21 losses, Normal 21 / 79, no draws; average 16.6 turns. This remains a one-ply heuristic benchmark, not evidence of broad strategic superiority.
- Browser/local gates passed, including DeckEditor import/export/delete, app routes with `pageErrors: []`, real Phaser image-loader regression and local two-peer relay/network/Lockstep flows. Chromium mobile emulation is not physical Android/WebView acceptance; local relay is not public NAT/STUN/TURN proof; YouTube IFrame API is stubbed rather than real streaming; image fixtures do not prove remote provider uptime/licensing.
- CI coverage artifact `16466565473`, 1,897,628 bytes, ZIP SHA-256 `3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263`. Diagnostic artifact `16465990703`, 2,109 bytes, ZIP SHA-256 `fdeb81adfb687badc6e0675c55a84fa2351dc6d94811addd0f6a69e0c234ce75`.
- `SELECT_SUM` remains PARTIAL / NOT_PROVEN overall; synthetic non-empty mandatory-list API contract remains bounded PASS, not official-card call-site proof. `MUST_ATTACK` triple-group coverage is now BOUNDED PASS; remaining follow-up is source/target disappearance during attack replay/chain resolution and whether an authentic natural restricted-target Core RETRY is reachable.
- PR #2 remains Open / Draft / Not merged. Base `main` at `dea523b07dc69c222358606f8c5887d98094d956`; no merge or deployment.



## Latest follow-up — Diagnostic #102 (11 December 2026)

- [Run #102](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394113), Run `48680394113`, Job `149629402464`: **SUCCESS**, all 15 workflow steps and the single diagnostic test passed on exact HEAD `a8bbf17d19e3d6dc3a5d65ff329f0b05944e935b` (same HEAD as CI #1067).
- Natural Puppet Magic candidate ordering: Core accepted the legal 4+2 exact sum.
- Permuted ordering: the deliberately incomplete 4-only response caused a real Core `RETRY`; the subsequent legal 3+3 response was accepted.
- Synthetic mandatory-list case: Core trace showed `must=1`; an optional-only selection caused `RETRY`; mandatory Level 4 plus optional Level 2 was then accepted. Adapter, CPU and Lockstep accepted the combined legal response.
- Diagnostic artifact `16470443825`, 2,109 bytes.
- This confirms the already bounded order/mandatory-list contract for these fixtures. It does not prove an official card caller with a non-empty mandatory list, all controller/zone combinations, or full SELECT_SUM correctness. Overall classification remains **PARTIAL / NOT_PROVEN**.
- No production change was made for this diagnostic. The companion CI #1067 result and the separate MUST_ATTACK Taunt source-departure correction are recorded in `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`.

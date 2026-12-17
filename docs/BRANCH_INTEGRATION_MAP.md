# Branch roles and safe integration order — 16 December 2026

This map describes the GitHub branches/PRs reviewed for YGO Duel Origins. It is an integration guide, not permission to merge to `main`.

## Active implementation stack

| PR / branch | Role and value | Decision |
|---|---|---|
| #3 | Already merged. Deck Editor accepts the tested Monster Reborn one-copy case; includes bounded Flute + Lord of D. + Blue-Eyes regression evidence. | Already in `main`; retain its regression tests. |
| #11 — `test/offline-ocgcore-runtime-20261216` | Offline app shell/core precache, SW boot, real Chromium Solo and Spell/Trap offline acceptance, external-request gates. It contains the smaller offline-core work from #10. | Draft base of the current stack. Do not merge #10 separately. |
| #12 — `perf/pinned-card-textures-20261216` | Stacked on #11. Adds bounded Phaser texture LRU, visible-only card-art loading, image lifecycle cleanup, and manually integrated #7 + #9 fixes. | Current combined candidate; Draft, not merged. |
| #7 — `integration/player-feedback-select-sum-20261216` | Combined OCGCore HAND_RES / PLAYER_HINT feedback, Phaser presentation, locale strings, and SELECT_SUM unique-index response validation. | Narrow patch already ported into #12 and tested there. Keep as source/reference; do not merge separately on top of #12. |
| #9 — `fix/chain-window-attack-identity-20261216` | Adds a monotonic identity for each ATTACK message so a new attack by the same cards can open a fresh Smart chain response window. | Narrow fix and regression already ported into #12. Keep as source/reference; do not merge separately. |

## Smaller source slices and superseded work

- **#5 and #6:** smaller pieces of the player-feedback / SELECT_SUM work. Prefer #7, which combines them; never merge #5 + #6 + #7 together.
- **#10:** earlier, smaller offline-core cache slice. #11 includes it and adds the real browser Solo/Spell/Trap acceptance; choose #11, not both.
- **#13:** temporary PR7-to-#12 mergeability probe. GitHub reported conflicts in OCGCore/DuelScene/workflow overlap. It was closed without merge after the narrow changes were ported manually into #12.
- **#4:** documentation/extraction guidance only; not a runtime implementation.
- **#8:** issue tracker for offline roadmap, external dependency inventory, and integration notes.
- **`docs/offline-dependency-inventory-20261216`:** documentation-only source; the updated inventory is now carried in #12.

## Audit branches — evidence sources, not merge candidates

- **#2 / `audit/engine-quality-roadmap-20261123`:** very large audit/quality branch (compare showed 1,583 commits ahead and 3 behind). It contains valuable audits, tests, manifests, fuzz/CPU/quality gates and specific fixes, but also mixed-purpose source changes and protected Multiplayer/Worker paths. Do not merge the branch or copy whole files. Extract one reviewed fix/test at a time.
- **`audit/r6-forensic-2026-11-22`:** earlier forensic audit branch (157 commits ahead, 3 behind at last comparison). Useful audit reports and selected test/engine changes; too divergent for wholesale merge.
- **`audit/pr2-extraction-review-20261216`:** documentation-only review of #2. It identifies protected paths and warns that #2 mixes player feedback with chain/CPU/selection/texture changes. Use it as a safety checklist, not a code source.

## Evidence boundaries still open

The quality-roadmap branch's latest ledger reports a broad separate quality run (#1289) with 873/873 unit tests, 192 integration passes / 3 skips, 100/100 seeded real-Core fuzz duels, and zero recorded rejected/unanswered responses or projection mismatches. That evidence belongs to its exact audited HEAD, not automatically to #11/#12 or `main`.

The same audit ledger keeps important work open:
- SELECT_SUM remains PARTIAL / NOT_PROVEN overall: mandatory official caller, zero-contribution behavior, pointer/zone-order coverage, and universal adapter/CPU/Lockstep parity are not proven.
- MUST_ATTACK source/target departure through chain/replay and natural Core RETRY cases remain open.
- OCGCore message matrix, ANNOUNCE_CARD/Terra Firma, remaining message flags and outside-manifest codes need further review.
- Card database / Arabic text / artwork provenance and missing image coverage remain incomplete.
- Android/WebView/APK, cold offline first launch, physical touch, low storage, real NAT/TURN/network pairs, privacy, and release gates remain unproven.

## Merge policy and protected scope

- No PR in this stack has been merged to `main`.
- Do not merge #11 or #12 until the user explicitly approves after reviewing the final combined evidence.
- Multiplayer, Workers, APIs, accounts, rooms, messages, relays, TURN, Replay and Spectator remain read-only/protected in this work. Keep their existing online dependencies; do not silently replace or alter those paths.
- A PR being mergeable in GitHub does not mean its behavior is fully verified or that it should be merged.


## 17 December 2026 — PR #12 post-fix card and player-feedback verification

- Test-only commit `26af7a8053e9cfc422fd649718639cea80f07ee5` fixes the offline browser harness: its `waitFor` helper now accepts an explicit Playwright argument, and the Battle Ox `SELECT_PLACE` wait receives the captured event cursor. The previous failure on `b27498a6e2a9891a813ee4f2b19b54005eef96c3` was a Node-side closure/reference error (`beforeSummonResponseCount is not defined`), not an OCGCore rejection or production duel defect. The failed run had already observed a real OCGCore `SELECT_PLACE` prompt and four legal Monster Zone candidates.
- [Card Regression Checks #236](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49944711130) passed on exact HEAD `26af7a8053e9cfc422fd649718639cea80f07ee5`: 65 unit/regression tests passed, 0 failed; the 2,408-card effect smoke completed without errors; production build succeeded and generated a 173-file / 30.13 MiB offline precache.
- The same run's real Phaser player-feedback browser scenario passed on desktop (1280×800) and mobile (390×844): HAND_RES/RPS result, addressed PLAYER_HINT, opponent-hint suppression and hint removal all passed; browserErrors was empty on both viewports. Screenshots artifact: #17066601748.
- The independent Offline Core Verification #280 (run ID `49944711123`) is still running at the time of this update. Precache/offline boot and OCGCore WASM/data checks passed; do not count the full offline-duel gate as passed until the real Solo and Spell/Trap steps complete.
- PR #12 remains Draft/open, stacked on PR #11. No merge, main-branch change or deployment was performed.


## 17 December 2026 — PR #12 offline acceptance follow-up

- Test-only commit `f879fd82473c00c6b343782c4b3c8b8104cb8518` updates `tests/browser/offline-duel-actions.e2e.mjs` in two narrow ways: it refreshes the real Core-backed Battle Ox hand coordinates and retries the UI click once if the first click does not open the action menu; and it accepts either a real `SELECT_POSITION` prompt or a real summon event when OCGCore resolves the Normal Summon without a separate position prompt. It never fabricates a Core message or sends an unrequested response.
- Card Regression Checks #238 (run ID `49945794811`) passed on this exact commit: targeted card regressions, complete unit/integration suites, desktop/mobile Phaser player-feedback browser verification, screenshot upload and production build all completed successfully. Screenshot artifact: #17065793790.
- Offline Core Verification #282 (run ID `49945794745`) is still in progress on this exact commit. Production build, precache generation, Chromium setup, offline app/OCGCore asset verification and a real offline Solo turn have passed. The real Spell/Trap UI acceptance step is still running; the full offline acceptance is therefore NOT YET VERIFIED.
- The preceding runs #280 and #281 did not establish an engine defect. #280 stopped in the real action interaction before its Battle Ox click/menu stage; #281 demonstrated a real Core-backed Monster Zone placement, Battle Ox summon and Chain? response window, but the harness incorrectly required a separate position prompt in a path where the summon event had already resolved. These observations motivated the test-only adjustment above; they are not evidence of synthetic or manually injected Core behavior.
- No production source, OCGCore behavior, duel rules, Multiplayer/Worker paths or `main` were changed. PR #12 remains Draft/open and unmerged.


## 17 December 2026 — Offline Core Verification #282 completed

- Offline Core Verification #282 (run ID `49945794745`) **PASS** on test commit `f879fd82473c00c6b343782c4b3c8b8104cb8518`. The full job completed successfully, including offline precache/OCGCore asset checks, a real Solo turn, and the complete Spell/Trap UI acceptance.
- The browser run verified 178 cached resources / 30.13 MiB; offline app boot, OCGCore runtime, duel data and WASM; real Solo RPS, Main Phase, legal summon and field projection; then a real Pot of Greed activation with two draw events, Battle Ox Normal Summon, real Torrential Tribute chain activation, and destruction of both Battle Ox and Mystical Elf.
- The completed offline scenario reported `navigator.onLine=false`, `externalOfflineRequests=[]`, `browserErrors=[]`, and no failed first-party requests. This is browser acceptance after the app and card art have first been cached online; it does not prove cold first launch in airplane mode or an installed Android APK.
- Card Regression Checks #238 (run ID `49945794811`) **PASS** on the same exact test commit: targeted card regressions, complete unit/integration suites, Phaser player-feedback scenarios at desktop 1280×800 and mobile 390×844, screenshot artifact #17065793790, and production build all succeeded.
- The previous in-progress note under the earlier checkpoint is superseded by these completed run results. PR #12 remains Draft/open and unmerged; no production source or `main` was changed.


## 17 December 2026 — natural optional-chain handling and Deck Editor offline coverage

- Offline Core Verification #285 failed in the browser harness after the CPU made a real Kuriboh summon and OCGCore opened a real `Chain?` response window for the player's set Torrential Tribute. The test tried to click Battle Ox before resolving that pending prompt, so it clicked stale hand coordinates and timed out. This was a test sequencing failure; the trace shows real `SELECT_CHAIN` messages and a real `Chain?` dialog, not a production-engine rejection.
- Test-only changes then handled the real optional chain with the actual `No` control and refreshed Battle Ox coordinates from the latest Main Phase prompt. Offline Core Verification #287 (run ID `49947148848`) and #288 (run ID `49947410682`) both passed; #289 (run ID `49947580151`) passed after tightening the wait to require a fresh Main Phase prompt after the chain response.
- Card Regression Checks #245 (run ID `49947580116`) passed on the same exact code commit `33a24bba1e07ab9a5765c46864d94ae3002bd229`. The Offline #289 browser output again recorded 178 cached files / 30.13 MiB, real Solo and Spell/Trap acceptance, no external offline requests and no browser errors.
- A new browser acceptance script, `tests/browser/offline-deck-editor.e2e.mjs`, is now being added to exercise actual Deck Editor create/save, .ydk export, .ydk import and reload restoration while offline. It is wired into the offline-core workflow in this commit, but its first CI result is still pending; do not mark Deck Editor offline acceptance PASS until that workflow step completes.
- No production source, OCGCore behavior, duel rules, Multiplayer/Worker paths or `main` were changed. PR #12 remains Draft/open and unmerged.


## 17 December 2026 — offline Deck Editor acceptance completed

- The first Deck Editor browser run, Offline Core Verification #290, failed only because the test used an unscoped `[data-name]` selector. The real Deck Editor rendered both its selected deck title and a card-info heading with that attribute, so Playwright correctly rejected the ambiguous locator. No application save/import/export operation had failed at that point.
- The test selector was scoped to the actual deck-picker header (`[data-act="pick"] [data-name]`) and rerun.
- **Offline Core Verification #291** (run ID `49948499505`) **PASS** on test commit `f63902f18bc90187f5d082332832ceb94d94e6aa`. The new `tests/browser/offline-deck-editor.e2e.mjs` exercised the actual Deck Editor offline: create a new deck, add Dark Magician from the real catalog pool, save, export a real `.ydk` download, import those exact downloaded bytes as a second deck, reload the app offline, and verify both decks and the imported card were restored.
- The acceptance output recorded `offlineDeckCreateSave=PASS`, `realYdkExport=PASS`, `realYdkImport=PASS`, `reloadRestore=PASS`, `externalRequests=[]`, and `browserErrors=[]`. The test used the warm-cache offline path and does not prove first-ever cold install or Android/WebView behavior.
- **Card Regression Checks #247** (run ID `49948499526`) **PASS** on the same exact code commit, including complete unit/integration suites, desktop/mobile Phaser player-feedback browser checks, and production build.
- No production source, OCGCore behavior, duel rules, Multiplayer/Worker paths or `main` were changed. PR #12 remains Draft/open and unmerged.


## 17 December 2026 — Cache Storage quota recovery and natural CPU-chain sequencing

- A new unit test first failed on the pre-fix cache implementation: with a one-entry/four-byte Cache Storage quota, the new image's `cache.put()` threw `QuotaExceededError` before the existing post-write LRU eviction could run. The old image remained and the new image was not persisted. This is a bounded storage test, not a synthetic OCGCore test.
- Production fix in `src/ui/cardArtworkCache.ts`: `makeRoomFor()` measures current cached entries/bytes and evicts least-recently-used entries before `cache.put()` only when the incoming image would exceed configured limits. The post-write eviction remains as a final guard. Cache write failure still does not prevent the current view from using the fetched image.
- Card Regression Checks #250 (run ID `49949402265`) **PASS** on commit `6041750f5f54493e13dc381df00a05fcfa756efe`: the quota test passed, all 65 targeted card-art tests passed, the full unit/integration suite passed, desktop/mobile Phaser checks passed, and the production build passed. Offline Core Verification #294 (run ID `49949402276`) also **PASS** on that source-fix commit.
- A separate offline run #293 exposed another real CPU-turn ordering case: after the player ended the phase, CPU summoned Big Shield Gardna and opened an actual `Chain?` window for Torrential Tribute. The harness waited only for the next Main Phase and timed out without responding to that optional chain. No engine failure was shown.
- The test harness now loops over real optional Chain? windows, chooses the actual No control, waits for the submitted `SELECT_CHAIN` response, and continues until the expected player Main Phase. Offline Core Verification #295 (run ID `49949867200`) **PASS** on commit `ec87509d015e48db34df374876c83a78cc84d661`.
- The same #295 run revalidated offline Solo, Spell/Trap, and Deck Editor create/save/.ydk export/import/reload. Its output recorded 178 cached resources / 30.13 MiB, `externalRequests=[]`, and `browserErrors=[]`. Card Regression Checks #251 (run ID `49949867432`) **PASS** on the same exact code commit.
- All production changes in this sequence are limited to persistent card-art cache eviction. No duel rules, OCGCore messages, AI, Multiplayer/Worker paths or `main` were changed. PR #12 remains Draft/open and unmerged.


## 17 December 2026 — two real CPU-turn cycles and optional-chain handling

- Offline Core Verification #297's new Solo substep passed: the real offline duel completed **three player Main Phase snapshots across two CPU turn cycles**, including RPS, a legal real Normal Summon (Gazelle the King of Mythical Beasts), field projection, `navigator.onLine=false`, zero external requests and zero browser/first-party errors.
- The #297 job then stopped in the separate Spell/Trap scenario because the CPU held a real Mystical Space Typhoon response after Pot of Greed activation. The harness waited for the two draw events without first resolving the visible optional `Chain?` prompt. The trace showed a valid OCGCore `SELECT_CHAIN` and a real UI choice, not a broken Pot of Greed effect.
- The test now resolves any optional chain after Pot activation by selecting the actual `No` control and waiting for the Core response before asserting the two draws.
- **Offline Core Verification #298** (run ID `49951198559`) **PASS** on commit `c5b3787b644e9aee406a038296cc9ae5af09c852`: multi-turn Solo, Pot of Greed with optional-chain handling, Torrential Tribute, and offline Deck Editor create/save/.ydk export/import/reload all passed. The Solo output recorded `multiTurnMainPhases=3`, `cpuTurnCycles=2`, `externalOfflineRequests=[]`, `browserErrors=[]`, and no failed first-party requests.
- Deck Editor output again recorded 178 cached resources / 30.13 MiB, `offlineDeckCreateSave=PASS`, `realYdkExport=PASS`, `realYdkImport=PASS`, `reloadRestore=PASS`, `externalRequests=[]`, and `browserErrors=[]`.
- **Card Regression Checks #254** (run ID `49951198487`) **PASS** on the same exact code commit, including targeted card tests, full unit/integration suite, desktop/mobile Phaser checks and production build.
- No production source or duel rules changed in this follow-up; no OCGCore, AI, Multiplayer/Worker paths or `main` were changed. PR #12 remains Draft/open and unmerged.


## 17 December 2026 — persistent browser-process restart while offline

- The Deck Editor browser acceptance was upgraded to use a real persistent Chromium profile. After creating/saving two decks, exporting/importing a real `.ydk`, and reloading offline, the test closes the Chromium process completely and relaunches the same profile with `offline: true`.
- On the relaunched process, the service worker again serves the app shell from its persistent cache, OCGCore boots, the Deck Editor opens, the selected imported deck remains selected, and both saved decks plus Dark Magician are restored from local storage.
- **Offline Core Verification #300** (run ID `49951797418`) **PASS** on commit `83c53165ca90d158666c898311166b7ac76ae232`. Output includes `browserProcessRestartOffline=PASS`, 178 cached resources / 30.13 MiB, `externalRequests=[]`, and `browserErrors=[]`.
- The same run's Solo scenario passed three player Main Phase snapshots across two real CPU turn cycles (`multiTurnMainPhases=3`, `cpuTurnCycles=2`), and the Spell/Trap scenario passed after resolving the actual optional Mystical Space Typhoon chain.
- **Card Regression Checks #256** (run ID `49951797582`) **PASS** on the same exact code commit, including full unit/integration suites, desktop/mobile Phaser checks and production build.
- This proves warm-cache browser process restart, not first-ever cold install or Android process restart. Android APK/WebView, physical-device storage, full natural duel to win/loss and full card-art pack download remain unverified.



## 17 December 2026 — live branch topology and integration safety audit

This snapshot was read directly from GitHub branch refs, open PR metadata, and commit comparisons. It is a point-in-time map, not a merge instruction. Current `main` is `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.

### Current stacked delivery path

| PR | Head branch / SHA | Base | Live relationship | Decision |
|---|---|---|---|---|
| #11 | `test/offline-ocgcore-runtime-20261216` / `b8de65ed2e48b1b5e98d9c53fc6b7335384e6357` | `main` | 83 commits ahead of main, 0 behind | Foundation layer; retain as first integration candidate. |
| #12 | `perf/pinned-card-textures-20261216` / `de2f9ce33be97ede09b806257e8169a513c65b56` | #11 | 190 commits ahead of #11, 0 behind; 273 ahead of main | Depends on #11; do not evaluate or merge as a standalone main-based patch. |
| #14 | `feat/local-card-artwork-pack-20261217` / `040211074dfd67782769352231ff7adf9fd9ff30` | #12 | 96 commits ahead of #12, 0 behind; 369 ahead of main | Latest artwork/cache layer; depends on #12 and #11. Keep Draft until full pack result and final combined gates are reviewed. |

All three PRs are open and Draft in this snapshot. This is an intentional dependency chain: validate and integrate bottom-up (#11, then #12, then #14) only after each exact combined candidate passes. Do not retarget them all to main or merge them in arbitrary order.

### Other live branches and overlap decisions

- `feat/offline-core-cache-20261216` (#10, 11 commits ahead of main) is an earlier subset of #11. #11 is 72 commits ahead of #10 and contains its offline-precache implementation; do not merge both.
- `integration/player-feedback-select-sum-20261216` (#7, 3 commits ahead of main) combines the player-feedback and SELECT_SUM work. It is not an ancestor of the smaller #5 or #6 branches; their changes overlap in OCGCore, Phaser, locale and workflow paths. The integrated implementation has already been ported into #12 and tested there. Keep #5/#6/#7 as source references; do not stack all three onto #12.
- `fix/chain-window-attack-identity-20261216` (#9, 4 commits ahead of main) is a separate source slice. Its fix was manually ported into #12; preserve its regression test and compare behavior, not just commit ancestry, before any future extraction.
- `fix/flute-monster-reborn-regression-20261216` is 5 commits ahead and 1 behind main (diverged), with changes in the banlist, card regression tests and workflow. It has no open PR in this snapshot. Do not merge it without rebasing/revalidating its exact diff against current main.
- `audit/engine-quality-roadmap-20261123` (#2) is 1,583 commits ahead and 3 behind main across 250 changed files. It remains a forensic/evidence source, not a merge candidate.
- `audit/r6-forensic-2026-11-22` is 157 ahead and 3 behind main across 50 changed files. It is also too divergent for wholesale integration.
- `automation/project-control-render-once` is divergent from the quality-roadmap branch (2 commits unique to automation and 245 commits absent from it); do not combine whole branches. Extract and review the narrow project-control changes only.
- `feature/ui-arena-polish-20261217` points to the exact same commit as `audit/engine-quality-roadmap-20261123` (`f071465c9c810261253947c3313e6a185e36a6a0`). It contains no distinct UI commit in this snapshot; do not treat its branch name as proof that UI work exists there.
- `docs/offline-dependency-inventory-20261216` is a one-commit documentation branch; its inventory content is already carried in #12/#14. Do not merge the documentation branch separately without checking for duplicate or stale content.
- `audit/pr2-extraction-review-20261216` is a one-commit documentation review branch; use it as a review reference, not as an implementation stack.

### Mandatory branch coordination rules

1. Keep one explicit integration spine. For this work the current spine is `main → #11 → #12 → #14`; any new branch must declare its intended base and dependency before work begins.
2. Before integrating a branch, record its exact head SHA, base SHA, merge-base, ahead/behind counts, changed-file list and overlap with already integrated branches. A green CI on a branch does not prove that its changes are safe when combined with another branch.
3. Never merge a source/reference branch if its fix has already been manually ported into the integration spine. Compare behavior and tests, not only commit ancestry, because a manual port may have different SHAs.
4. Integrate one logical slice at a time. Run conflict checks and inspect the resulting diff; then run the relevant real-runtime tests and the complete required gates on the exact resulting integration SHA before proceeding.
5. Maintain a regression ledger: each proven fix must point to its source commit, destination commit, preserved test(s), exact CI run(s), and status. This prevents a later branch from silently reverting an earlier fix.
6. Before any PR merge, compare the final candidate with current main again, inspect all changed files and protected paths, verify no superseded implementation is being reintroduced, and confirm that all required checks refer to that exact head/base pair.
7. Keep stale, duplicate, divergent and evidence-only branches explicitly classified. Do not delete or force-update them as part of routine cleanup; archive/close only after their unique changes and evidence have been accounted for.
8. No branch cleanup, PR retargeting, merging, or main update is authorized by this map. User approval remains required for any merge to main.



## 17 December 2026 — complete live branch and open-PR inventory

A second live read of GitHub returned 16 branches including main, and 10 open Draft PRs. This inventory supersedes any earlier assumption that only #11/#12/#14 are open.

### Open Draft PR inventory

| PR | Branch | Commits vs current main | Classification |
|---|---|---:|---|
| #14 | feat/local-card-artwork-pack-20261217 | stacked: 104 commits ahead of its #12 base; 0 behind its declared base | Active artwork layer; keep in the #11 → #12 → #14 spine. |
| #12 | perf/pinned-card-textures-20261216 | 273 ahead, 0 behind | Active combined implementation; depends on #11. |
| #11 | test/offline-ocgcore-runtime-20261216 | 83 ahead, 0 behind | Active offline foundation. |
| #10 | feat/offline-core-cache-20261216 | 11 ahead, 0 behind | Superseded smaller offline slice; #11 contains it. Keep open only as historical/reference until its unique diff/evidence is accounted for. |
| #9 | fix/chain-window-attack-identity-20261216 | 4 ahead, 0 behind | Narrow fix already ported into #12; keep its independent test/evidence trace, do not merge separately on top of #12. |
| #7 | integration/player-feedback-select-sum-20261216 | 3 ahead, 0 behind | Combined player-feedback + SELECT_SUM source; ported into #12. Reference only, not a second merge candidate. |
| #6 | fix/select-sum-response-validation-20261216 | 3 ahead, 0 behind | Smaller SELECT_SUM slice overlapping #7/#12; do not merge separately. |
| #5 | fix/ocgcore-player-feedback-20261216 | 22 ahead, 0 behind | Player-feedback source slice overlapping #7/#12; do not merge separately. |
| #4 | audit/pr2-extraction-review-20261216 | 1 ahead, 0 behind | Documentation-only extraction review; reference checklist. |
| #2 | audit/engine-quality-roadmap-20261123 | 1,583 ahead, 3 behind | Large forensic/audit branch; its PR base SHA is stale (dea523b07dc69c222358606f8c5887d98094d956) while current main is e7ecd47924abd2d71ef61b1ba823856528bdbc03. Do not merge or retarget wholesale. |

### What this means for branch cleanup

- There are 7 open Draft PRs outside the active #11 → #12 → #14 delivery spine. Several represent changes already ported into #12, so the repository currently has multiple PRs that can accidentally reintroduce duplicate or stale versions of the same work.
- The correct cleanup is not to merge all open PRs, nor to delete branches blindly. First reconcile each source PR against the exact integrated destination commit, record the source commit → destination commit mapping and the destination regression test/CI evidence, then decide whether a PR can be closed as superseded. No PR was closed, retargeted, rebased, or merged during this audit.
- #5 and #6 are independent from one another in commit ancestry (their comparison diverges), even though their changes are combined by #7. A branch merge graph alone is therefore insufficient to identify duplicate patches.
- #10 is an earlier offline-cache slice; #11 is 72 commits ahead of #10 with no commits missing from #10 relative to #11 at the last comparison. Keep #10 out of the active stack.
- The current spine is the only branch chain allowed to advance this delivery until the full artwork pack is resolved. New fixes should branch from the current integration head they depend on, not from an arbitrary old source PR or main.



## 17 December 2026 — source-to-destination regression trace checked against live files

The following source/destination checks were performed by reading the exact branch files, not by relying only on PR descriptions:

- PR #9 attack-window identity: its full regression file, `tests/engine/ocgcoreProjection.test.ts`, has the same Git blob SHA in #9 and #12 (`f4c498cd24946c428fefb3160f4e357bd646f1`). The combined #12 `src/ocgcore/duel.ts` is not byte-identical to #9's file because it also contains the later combined changes, but it retains the monotonic `attackSequence` increment and uses that sequence in the optional attack-window identity key. Keep #9's test; do not merge #9 separately over #12.
- PR #7 player feedback: `tests/integration/ocgcore-player-feedback.test.ts` is byte-identical between #7 and #12 (blob `af6e59a8d9e9e08aeff5ff0e5ca2adc2c78a12a1`). The combined #12 OCGCore adapter also contains HAND_RES and PLAYER_HINT handling. Do not re-merge #5/#7 on top of #12.
- PR #6 SELECT_SUM: its `tests/integration/ocgcore-select-sum-response-validation.test.ts` is present in #12 as `tests/engine/ocgcoreSelectSumResponse.test.ts` with the exact same blob SHA (`a9a12479b891e9d8e88e9cfc9d52fa9e6126b583`). The path was moved, not dropped. Do not merge #6 separately.
- PR #10 offline-cache slice: #11 is 72 commits ahead of #10 with no commits missing from #10 relative to #11. The corresponding offline-precache source/test files in #11 have evolved and are not byte-identical to the smaller #10 versions. Treat #11 as the maintained integration candidate; preserve #10 only as a historical source reference.

The active #14 head is now 104 commits ahead of its declared #12 base and 0 behind it. This is the exact Git comparison, not a hand-count. Current main remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.

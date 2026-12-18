# Branch reconciliation and ordered #2 update roadmap

**Audit date:** 18 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Purpose:** establish one evidence-backed integration plan for the large audit branch, without merging branches or changing production code.

## Executive decision

The agreed architecture remains:

- `audit/engine-quality-roadmap-20261123` (**#2**) is the single future integration/development centre.
- Other branches are evidence and source slices, not competing development destinations.
- No whole PR, branch, or mixed-purpose source file is to be merged wholesale into #2.
- Preserve the stronger existing #2 engine, card identity, deck-editor, image-lifecycle, and Anime implementations. Extract only missing, bounded improvements after evidence and targeted tests.
- Reconcile #2 with the current `main` only after the approved source slices have been integrated and revalidated.
- No merge to `main` is authorized by this report. The final #2 → main decision remains a separate explicit user approval.

**This checkpoint changes documentation only.** No production source, test source, workflow, asset, database, Lua script, branch history, or main-branch content was changed during the audit. No CI was started.

## 1. Exact repository snapshot

### Current branch heads inspected

| Branch | Exact HEAD | Role in reconciliation |
|---|---|---|
| `main` | `e7ecd47924abd2d71ef61b1ba823856528bdbc03` | Current destination baseline; contains PR #3 |
| #2 `audit/engine-quality-roadmap-20261123` | `f071465c9c810261253947c3313e6a185e36a6a0` | Primary integration centre |
| #11 `test/offline-ocgcore-runtime-20261216` | `b8de65ed2e48b1b5e98d9c53fc6b7335384e6357` | Offline app/core acceptance foundation |
| #10 `feat/offline-core-cache-20261216` | `0020228ece52c1056cb9f5010c8a0bcc16782b4e` | Earlier offline slice; superseded by #11 |
| #12 `perf/pinned-card-textures-20261216` | `de2f9ce33be97ede09b806257e8169a513c65b56` | Combined offline, player-feedback references, bounded textures and cache |
| #14 `feat/local-card-artwork-pack-20261217` | `32005df159cfff95d529c062562d617ff78e2f09` | #12 extension with bundled card/field artwork |
| #7 `integration/player-feedback-select-sum-20261216` | `8123e4db12daef05c76fa2cf15907fe93dd37416` | Source/reference for feedback and SELECT_SUM validation |
| #5 `fix/ocgcore-player-feedback-20261216` | `e1fa3f8b29b0001b37071cb5a8d8ff1edb0468a9` | Smaller feedback source slice |
| #6 `fix/select-sum-response-validation-20261216` | `9790cfa592abad063794e9dcb3ea371386afd386` | Smaller SELECT_SUM validation source slice |
| #9 `fix/chain-window-attack-identity-20261216` | `b29641301e1845a49fd920f0710729eba65513b6` | Candidate attack-window identity fix |
| #4 `audit/pr2-extraction-review-20261216` | `12318c20fa5d3a1c9e9275dfb626d8173525b72d` | Documentation-only protected-path/extraction guide |
| R6 `audit/r6-forensic-2026-11-22` | `999ba47ae32a166d23565d2040ed6c0e677c3d73` | Older forensic/reference source |
| `automation/project-control-render-once` | `fe8b1c976ca3f4e7893138621ee46d81f62865cd` | Old project-control history; too far behind |
| `docs/offline-dependency-inventory-20261216` | `faa478162d8d0a1d107c88e873fdc0e70c13fbf2` | Documentation source carried into #12 |
| #15 `feature/ui-arena-redesign-20261217` | `1352cf63868c2295de59b263384b372b21a9fd84` | Frozen/deferred UI redesign source |
| `feature/ui-arena-polish-20261217` | `f071465c9c810261253947c3313e6a185e36a6a0` | Exact alias of #2; not a separate implementation |

### PR relationships and divergence

- PR #2 is still Open / Draft / not merged. Its head is #2 above; GitHub reports 1,583 commits ahead and 3 behind the common base `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`. It lists 250 changed paths. GitHub's `mergeable=true` is structural information only and is not functional approval.
- PR #11 is the base of PR #12. PR #12 is 190 commits / 42 files in its pull-request metadata and remains Draft/open.
- PR #14 is based on #12 and adds 109 commits. Its PR metadata lists 3,209 changed files, including the 3,187 artwork resources. It remains Draft/open.
- PR #10 is the earlier offline cache slice. Prefer #11's fuller offline-core acceptance; do not combine #10 and #11 separately.
- PR #7 is the combined source/reference for #5 and #6. Do not stack #5 + #6 + #7 separately.
- PR #9 is a narrow attack-window identity source. Its existing test is not yet an authentic original-card OCGCore proof.
- PR #13 was a mergeability probe and was closed without merge after conflicts; it is not an integration candidate.
- PR #15 is a separate UI redesign effort and is explicitly outside this reconciliation. Do not import it while it is frozen.
- #4, the standalone offline-dependency docs branch, R6 and the project-control-render-once branch are evidence/reference inputs, not code merge candidates.

## 2. The #2 versus main reconciliation

The actual #2/main comparison has a common base of `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`. #2 is 1,583 commits ahead; main has 3 commits not contained in #2. The effective main-side content differences are:

1. `.github/workflows/card-regressions.yml`
2. `src/data/banlist.ts`
3. `tests/integration/card-regressions.test.ts`

The meaningful application change is the PR #3 Monster Reborn policy/test correction:

- Main and #12 put Monster Reborn in LIMITED (one copy); #2 still puts it in FORBIDDEN.
- Main and #12 contain the original-card Flute of Summoning Dragon + Lord of D. + Blue-Eyes regression and the Monster Reborn deck-editor one-copy test.
- #12's banlist blob is identical to main's current blob. This is not an engine-effect change; it is a format/banlist policy decision and must be preserved deliberately.
- The current PR #2 metadata still records the older base SHA `dea523b07dc69c222358606f8c5887d98094d956`; actual main is `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. Reconcile that metadata/base relationship later, after #2's content work is stable.

**Future action:** carry the three effective main-side changes into #2 as a reviewed, narrow content reconciliation. Do not reset #2, merge the full branch graph blindly, or rewrite its history merely to remove the 1,583-commit divergence.

## 3. What is already in #2 and must not be re-imported

These are material findings; they remove whole categories from the future import list.

### Engine and OCGCore adapter

| Capability | Evidence in #2 | Comparison decision |
|---|---|---|
| Unique/in-range SELECT_CARD/TRIBUTE/SUM and related selection validation | `src/ocgcore/choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`; `validUniqueIndices` is used across multiple selection kinds | Keep #2. Do not replace it with the weaker #12 version. |
| ANNOUNCE_CARD CPU candidate scoring | #2's Decision carries `announceOptions` and its CPU selection path uses scored candidates | Keep #2. #12 removed this path. |
| FACEUP_HINT target interpretation | #2's `src/ocgcore/duel.ts` has the 514 hint handling for target effects | Keep #2. The reviewed #12 version lacks it. |
| CHAIN_DISABLED versus activation-negation state | #2 retains disabled-chain tracking and `resolve.disabled` | Keep #2. The reviewed #12 engine version omits this path. |
| Selection highlight/lifecycle events | #2's engine/scene contract retains `selection` and `selectionClear` | Keep #2. Do not replace the richer event union with #12's reduced form. |
| HAND_RES and PLAYER_HINT event propagation | #2 maps both Core messages to typed UI events and renders RPS/player-hint feedback in DuelScene | Already implemented in #2; do not import #7/#5 feedback source wholesale. |
| Player feedback tests | #2's `tests/integration/ocgcore-runtime-gaps.test.ts` exercises live pinned WASM/Core writers via test-only Lua fixtures and checks HAND_RES/PLAYER_HINT propagation | Core/API/UI-event contract is proven in that bounded fixture; official-card provenance and dedicated Phaser screenshot assertion remain separate limits. |
| Texture memory LRU | #2 and #12 `src/ui/cardTextureCache.ts` have identical SHA `60188870a790bc4639f3547cf69e0754c7a1d0ed` | Already present; do not import duplicate cache code. |
| Card-image lifecycle | #2 and #12 `src/ui/cardImageLifecycle.ts` have identical SHA `c8424b9214d142c7eda3b322178ceb472e4bf839` | Already present; do not import duplicate lifecycle helper. |
| Card-image texture tests | #2 and #12 `tests/engine/cardTextureCache.test.ts` are identical | Already present; retain. |
| Card identity/passcode mapping | #2 `src/data/cardImages.ts` already maps source IDs, provenance/catalog passcodes, legacy records and token IDs | Preserve; do not replace it with the #14 artwork catalog. |
| Deck editor import safety | #2 has the 200 KB import bound, early rejection, deck-ID aliases/canonical identity, storage quota/error handling and expanded tests | #2 is ahead of R6. Do not import R6's older DeckEditor/deckCodes files. |

### Specific player-feedback correction

The old project-control finding FND-010 and TASK-013 still describe HAND_RES/PLAYER_HINT as missing from the player-facing UI. That description is stale relative to the actual #2 source:

- `src/engine/duel.ts` contains `rpsResult` and `playerHint` event types.
- `src/ocgcore/duel.ts` maps HAND_RES and PLAYER_HINT, preserving both player sides and the BigInt description.
- `src/scenes/DuelScene.ts` displays the RPS result from the local player's perspective and displays player-targeted hint add/remove feedback.
- `AUDIT/RECONCILIATION_2026-12-16_TASK013_OCGCORE_PLAYER_FEEDBACK.md` records CI #1289 and Diagnostic #324 passing on exact HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`.

Correct status: **implementation and bounded pinned-Core event contract are present/proven in #2; dedicated Phaser visual/browser assertion and an unmodified official-card path are not independently proven**. Do not copy #7's mixed engine/scene source files. A future task, if required, should be the narrow visual acceptance proof, not a second implementation.

### Anime presentation

#2 has the functional Anime preference, cropped-art path, Canvas painter, card frames, attribute icons, stars, God-card art and the Matrix font. #12/#14 intentionally retired the renderer and forced the official card style. The frame/icon/font assets still exist in #12/#14, but the original cropped card images are not part of the local 3,187-file artwork pack.

Decision: preserve #2's feature and settings. Do not import #12/#14's shortened `animeCard.ts`, their Anime disablement, or their removal of the option. If full offline Anime is a requirement, treat its cropped art as a distinct, still-unresolved asset source and licensing item.

## 4. What #11/#12 add and should be extracted later

This is a source-level extraction plan, not approval to replace files wholesale.

### Offline shell and runtime separation

#2 does not currently contain the Service Worker/offline implementation:

- no `src/app/offline.ts` registration module;
- no generated offline Service Worker/precache generator;
- no offline PWA manifest or offline browser acceptance files in the #2 tree;
- #2's `main.ts` still initializes remote monitoring and account bootstrap on app start;
- #2's `index.html` requests Google Tag Manager and hosted Google Fonts;
- #2's YouTube player can be started by its first unrelated user interaction when a previous music preference is enabled;
- #2's field-mat loader does not yet have the #12 offline guard/fallback path;
- #2's optional Hologram request is still remote when enabled.

#11/#12 provide a coherent source package to extract, subject to adaptation to #2:

1. Service Worker registration and versioned app/core cache.
2. Post-build precache generation after the existing OCGCore script/database/locale preparation, trim, and Vite build. Preserve #2's original build order; append offline generation rather than replacing the pinned-data pipeline.
3. Same-origin app shell, compiled JS/CSS, OCGCore WASM, trimmed duel bundle and revision caching.
4. Offline gates around analytics, hosted fonts, Sentry, account bootstrap and YouTube streaming music.
5. Procedural field-mat fallback when remote art is unavailable; no offline Hologram request.
6. Real Chromium warm-cache offline tests for Solo, real Spell/Trap actions and Deck Editor save/export/import/reload.

The acceptance boundary is **warm-cache browser offline**, not cold first-ever installation in airplane mode. #12's latest reviewed push runs are:
- Card Regression Checks #267 — run 49961592414 — PASS.
- Offline Core Verification #311 — run 49961592452 — PASS.
The offline job verifies multiple real Solo turns, real Spell/Trap UI operations, and Deck Editor persistence/export/import/restore after resources were cached online. This is not physical Android/WebView or first-install cold offline proof.

### Offline implementation limitations to address during extraction

- The generated worker installs the required precache with one `cache.addAll(urls)` call. A failure in a required resource can fail the entire core installation; optional/core grouping and visible readiness/recovery should be designed deliberately.
- The core precache has a 64 MiB ceiling and excludes the full artwork pack. Runtime caching is capped at 120 entries and skips resources larger than 2 MiB.
- Online-only Lobby, accounts, Nostr, Trystero, TURN, Discord, server APIs and spectator functions must remain online-only and must not be silently converted into fake offline functionality.
- This branch must keep #2's procedural field fallback and local asset behavior.
- Build-time offline is different from runtime offline: pinned upstream Project Ignis scripts/database/locales and npm dependencies still require a local provisioning/build policy for fully disconnected builds.

## 5. #12/#14 artwork system: proven scope, missing scope and defects to review

### What is actually present in #14

- 3,151 unique official full-card face files.
- 36 cropped field-card images.
- 3,187 total pack entries, with a manifest of file sizes and SHA-256 hashes.
- The pack builder/asset-import workflow verified the 3,187-resource artifact on its earlier exact builder run. This is build-artifact verification, not a blanket license grant.
- #14's Settings implementation uses `cardArtworkPackSources()`, which includes both card and field artwork. It does not merely download the 3,151 card faces.
- The #14 `fieldMat.ts` uses local field-art URLs and falls back procedurally when no image is available.
- The #14 card-artwork cache adds a quota-bounded persistent Cache Storage store; Phaser's decoded texture memory remains separately bounded by the LRU already present in #2.

### New confirmed gap: Token artwork is absent from the pack

The #14 catalog implementation imports `CARDS` from `src/ocgcore/catalog.ts` and constructs the card face list from that playable catalog only. It separately adds 36 field images. It does not import the runtime token source list.

The project source has 33 distinct Token definitions in `src/data/sourceCards.ts` (`SOURCE_TOKENS`). The image resolver maps all 33 Token IDs to 33 unique passcodes, and #2's `tests/cards/cardImages.test.ts` verifies the token names used by card effects resolve to artwork passcodes. I checked the #14 Git tree for each resulting path under `assets/card-artwork/cards/`; **0 of the 33 Token face files are present**.

Therefore the current 3,187-entry assertion is complete only for its declared 3,151-card catalog plus 36 field-art sources; it is not complete for every runtime Token image. This is a **PROVEN pack-coverage gap**, not an OCGCore/token-rule failure.

Future correction:
- include the unique Token passcode set in the artwork catalog where the token is expected to show its face;
- update the pack manifest/resource count and file/hash tests;
- retain the card-back fallback for any token with no lawful/verified artwork source;
- verify Token artwork in the actual Phaser token-summon/display path, not only a catalog list.

### What the 3,187 assets do not establish

- The pack contains one standard full-card face per included passcode, not every alternate art.
- The pack does not contain #2's Anime cropped card sources.
- Hologram overlays are separate optional remote artwork and remain a network dependency.
- The public repository's redistribution rights/license for the images have not been established. A configured resolver and a complete SHA manifest prove neither image copyright permission nor redistribution rights.
- 89.6 MiB raw artwork is a significant addition to repository/build/deployment size. Evaluate a bundled subset, an opt-in pack, Git LFS/artifact distribution, or another lawful delivery model before committing the complete set to a public source repository.

### Cache and runtime issues to test/fix before adopting #14 cache code

| Finding | Evidence | Status / required follow-up |
|---|---|---|
| Shared in-flight requests are keyed by URL only; per-caller options/signals are not part of the key | `getCardArtworkBlob` returns the existing Promise by source URL before considering a new caller's options | PARTIAL / NOT_REPRODUCED. Add a test with different AbortSignals/cacheName/options; prevent one consumer's abort from cancelling another consumer's use. |
| Card-art usage and clear functions cover three card caches, not the Service Worker runtime cache | `cardArtworkCacheUsage` enumerates view/pack/hologram caches; `clearCardArtworkCache` deletes only those three | PROVEN scope mismatch. Decide ownership/coordination with the Service Worker; ensure Settings count/clear is truthful and does not leave image runtime entries behind. |
| Same-origin artwork may also enter the Service Worker runtime cache | Worker caches successful same-origin GETs up to 2 MiB, while the card store separately persists Blob resources | PROVEN code paths; duplicate storage is conditional on the request going through the controlling worker. Measure it and prevent/account for duplication. |
| Cache reads validate bounded image/decode, not the source-manifest SHA | cache body validation and pack manifest are separate | PARTIAL. Decide whether runtime integrity repair must verify the manifest hash; add corruption test if adopted as a requirement. |
| Artwork batch checks online status before checking whether the next URL is already in the pack cache | `downloadNextCardArtworkBatch` stops at the top of the loop when offline, before pack-cache lookup | PROVEN behavior. Decide whether downloader is intentionally online-only; if local/bundled cache population offline is expected, reorder guard and test it. |
| Core precache omits the complete artwork pack | generator includes app/core assets, not `card-artwork/**`; core budget is 64 MiB | PROVEN. The separate 3,187 resource pack must not be described as pre-cached by default. |
| Current #14 exact-head artwork integrity workflow was cancelled | run 50045230745 / job step “Verify real artwork download and Cache Storage repair” cancelled | BLOCKED. Do not treat that exact-head integrity check as PASS. |

## 6. Attack-window identity candidate from #9

#9/#12 add a monotonically increasing `attackSequence`, increment it for each OCGCore ATTACK event, and include it in the Smart optional-chain window key. It prevents a second attack by the same physical attacker against the same target from being mistaken for the first attack.

However, the added regression in `tests/engine/ocgcoreProjection.test.ts` constructs an ATTACK message and calls the adapter update path directly. That test is useful for the key's contract but is **not** an original-card full OCGCore duel. The existing real attack/action tests do not yet demonstrate two successive attacks with identical attacker/target identities and distinct optional response windows.

Decision: **PARTIAL / NOT_REPRODUCED as a real gameplay regression**. Do not transfer the production change yet. First add a source-backed original CardScripts + pinned OCGCore scenario that produces the repeated ATTACK sequence naturally, record the actual chain prompts/responses and Core acceptance, then port only the small identity change and its genuine regression into #2.

## 7. R6 and other source branches

- R6 is much older and diverged from #2. It contains useful historical findings and some earlier card/deck/engine changes, but #2 has since added stronger deck import bounds, alias identity/copy-limit handling, storage quota error behavior and additional tests. No R6 source file is approved for wholesale replacement.
- `docs/BRANCH_INTEGRATION_MAP.md` on #12 and `AUDIT/PR2_EXTRACTION_REVIEW_2026-12-16.md` on #4 are documentation references, not code sources.
- `automation/project-control-render-once` is based on an old December 11 state and is 245 commits behind #2 in the reviewed comparison. Do not merge its generator/state wholesale.
- `docs/offline-dependency-inventory-20261216` is documentation already reflected in #12; mark it historical/superseded as a code source.
- `feature/ui-arena-polish-20261217` is a same-SHA alias of #2, not a new implementation.
- PR #15 is a separate UI redesign stream. Keep it excluded from this engine/offline/artwork reconciliation while frozen.

## 8. Protected paths and non-goals

Keep these areas read-only during this extraction effort unless a separate task and explicit review authorize a change:

- `src/multiplayer/bitSelection.ts`
- `src/multiplayer/client.ts`
- `src/multiplayer/lobby.ts`
- `src/multiplayer/lockstep.ts`
- `src/multiplayer/spectate.ts`
- `src/multiplayer/turnServers.ts`
- `worker/relay.js`

The same protection applies to accounts, room discovery, Nostr events/relay, TURN, replay/spectator, chat, APIs and production secrets. Offline work may gate online-only services when offline; it must not rewrite their contracts or simulate online functionality.

## 9. Ordered future update plan for #2

This is the proposed implementation sequence after this reconciliation. Each step must be atomic, evidence-linked, documented and re-tested on the resulting #2 HEAD before the next one.

| Order | Work package | Source | Files/areas to target | Entry condition and acceptance |
|---|---|---|---|---|
| 0 | Reconciliation baseline and project-control refresh | This report + #2 current HEAD | AUDIT docs, then canonical project-control JSON/JSONL and generated views | Documentation checkpoint first. Refresh canonical records with the generator; do not hand-edit generated snapshots. |
| 1 | Bring in the already-merged #3 main-side regression/policy | Current main `e7ecd479...` | `banlist.ts`, Flute/Monster Reborn integration test, card-regressions workflow | Decide/retain Monster Reborn LIMITED policy; exact test + workflow pass on #2; preserve all #2-only tests/workflows. |
| 2 | Offline shell/core foundation | #11, not #10 | `main.ts`, `index.html`, offline registration, SW/precache generator, manifest, build workflow | Preserve #2's pinned-source build→trim→Vite order. Prove warm-cache offline boot/Solo/Spell-Trap/DeckEditor, zero external attempts in offline phase and no online-path regressions. |
| 3 | Persistent artwork cache layer | #12 | new Cache Storage module + controlled integration into #2 `cardLoader.ts`, `dom.ts`, `CardPanel.ts`, `DuelScene.ts` | Keep #2's Anime painter, crop flow, pinned Phaser LRU and lifecycle. Fix/test in-flight option/signal isolation, quota eviction, URL cleanup, cache accounting and Service Worker interaction. |
| 4 | Local artwork assets and coverage | #14 | artwork source catalog, Token catalog, field catalog, manifest, local URL resolution | License/provenance gate first. Include 3,151 card faces +36 field assets +33 Token faces or explicitly document unsupported token faces; account for alternate art and Anime crop separately. Verify each file/path/hash and real UI card/Token/field consumers. |
| 5 | Repeated attack-window identity | #9 | narrow `src/ocgcore/duel.ts` identity key + targeted original-card test | Only after original unmodified pinned CardScript + live WASM proves two successive same-attacker/same-target attacks yield distinct optional windows and correct accepted responses. |
| 6 | Remaining engine/data/network/platform tasks | #2 canonical task registry + bounded new evidence | SELECT_SUM, MUST_ATTACK, card CDB/Arabic/art provenance, relay/NAT, Android, privacy/performance | Keep bounded statuses and separate dependencies; no speculative production changes. |
| 7 | Final #2/main reconciliation and release gate | current #2 + latest main | all source/workflow/docs/assets touched in prior steps | Exact-head full CI, browser/device coverage, branch compare, test and merge diff. Obtain explicit approval before any main merge. |

### Per-change transaction record (required)

For every future code extraction, record:
1. source branch and exact SHA;
2. source file(s) and exact purpose;
3. current #2 blob/behavior and why it is missing or inferior;
4. exact minimal patch (not a whole-file overwrite);
5. test level: unit/contract, modified Lua fixture, original-script pinned WASM, browser, physical device;
6. source and target CI run IDs with exact tested HEADs;
7. outcome classification and limitations;
8. final #2 commit SHA and next dependent item.

Do not mark a change `APPROVED_FOR_INTEGRATION` solely because its source PR is green or GitHub says mergeable.

## 10. Current status and record freshness

### Evidence status at this checkpoint

- #2 exact HEAD f071… has Engine and Data Quality Gates #1293 (run 49654947961) PASS and SELECT_SUM diagnostic #328 (run 49654948055) PASS. Diagnostic #328 includes a bounded synthetic mandatory-contract scenario; it is not an official mandatory SELECT_SUM caller proof.
- #12 exact branch head de2f… has Card Regression #267 (run 49961592414) PASS and Offline Core #311 (run 49961592452) PASS. The offline test is warm-cache browser evidence.
- #14 exact branch head 32005… has Card Regression #440 (run 50045230750) PASS. Artwork Cache Integrity #74 (run 50045230745) was cancelled; Offline Core #483 (run 50045230761) was cancelled during the Deck Editor phase. Neither cancelled workflow is a passing acceptance gate.
- No CI was run as part of this reconciliation.

### Canonical Project Control is stale relative to the repository and later reports

The canonical `project-control/state.json` still points to an earlier #2 head/main head and CI #1252/Diagnostic #291; the run ledger `project-control/runs.jsonl` ends at CI #1256/Diagnostic #291 (279 recorded entries in the inspected snapshot). The GitHub branch heads and passing runs #1272/#1273/#1276/#1289/#1293 are newer than that source registry.

Also:
- `tasks.json` still describes TASK-013 as unimplemented and TASK-008 with an older next action that predates later hosted-runner TURN/public Nostr smoke evidence.
- `findings.json` FND-010 still states that HAND_RES/PLAYER_HINT have no player-facing UI, contradicted by the current #2 source and the TASK-013 reconciliation report.
- `PROJECT_SNAPSHOT.md` and generated handoff/mindmap views are generated outputs and are not current evidence sources.

**Do not hand-edit generated views.** Reconcile the canonical task/finding/state/run records against exact GitHub run evidence, then run the repository's canonical `node scripts/project-control.mjs` generator and `--check` workflow. A consistency check alone does not query GitHub or guarantee the registry is fresh.

### Active project-control tasks that remain open

- TASK-003 / FND-002: SELECT_SUM remains PARTIAL_NOT_PROVEN. No official non-empty mandatory SELECT_SUM caller was found in the pinned scan; zero-contribution and universal pointer/zone/adapter/CPU/Lockstep parity are not proven. Several authentic bounded original-script cases pass; do not generalize them.
- TASK-006: classify six fuzz-observed outside-manifest passcodes and three duplicate manifest rows.
- TASK-007: reconcile missing CDB/name-only entries, Arabic coverage and source/art provenance; all image license claims remain unresolved.
- TASK-008 / FND-007: local contracts, hosted-runner relay-only TURN and public Nostr smoke provide bounded evidence, but household/mobile-carrier NAT, restrictive network and physical-device behavior remain unverified.
- TASK-009 / FND-008: physical Android/WebView acceptance not run.
- TASK-010 / FND-009: warm-cache offline browser acceptance exists on #12, but cold first-install airplane mode, all-art coverage and fully disconnected build are not proven.
- TASK-011 / FND-009: privacy disclosure/consent, telemetry/data minimization, performance and release controls remain open.
- TASK-013/FND-010: update status to implementation proven within bounded scope; retain only the dedicated visual/original-card evidence gap if still required.

## 11. Final reconciliation disposition

| Candidate | Disposition |
|---|---|
| #2 existing engine/texture/deck/Anime code | **PROVEN — KEEP; exclude duplicate import** |
| Main/#3 Flute + Monster Reborn test/policy | **APPROVED_FOR_INTEGRATION as a narrow content reconciliation after confirming format policy** |
| #11 offline base | **PARTIAL — candidate for narrow extraction and #2-specific re-test** |
| #12 persistent card cache | **PARTIAL — candidate; adapt around #2 lifecycle/Anime, fix listed cache gaps** |
| #14 card and field pack | **PARTIAL — licensing plus Token-coverage gap and current cancelled workflows block acceptance** |
| #7/#5/#6 feedback/validation code | **SUPERSEDED by existing stronger #2 implementation; keep source/test evidence only** |
| #9 attackSequence | **PARTIAL / NOT_REPRODUCED on authentic card path; defer code transfer** |
| R6 source tree | **SUPERSEDED as implementation source; historical evidence only** |
| PR #15 UI redesign | **BLOCKED / DEFERRED by current scope** |
| Project Control JSON/generated outputs | **NOT_RECONCILED; refresh after reviewing exact run and task evidence** |
| PR #2 → main merge | **NOT_APPROVED; requires final exact-head gate and explicit user approval** |

**End state:** the audit now identifies what #2 already has, what #11/#12/#14 can contribute, a confirmed Token artwork omission in #14, the main-side PR #3 changes to preserve, and the ordered prerequisites for a safe integration. No production change has yet been transferred.


## 12. Follow-up verification — Project Control dispositions and exact main-side delta (18 December 2026)

### 12.1 TASK-013 / FND-010 — correct the description without overstating visual proof

The registry currently says TASK-013 is OPEN because HAND_RES and PLAYER_HINT have no adapter/UI handling. That is stale.

Current #2 source inspection confirms:
- `src/ocgcore/duel.ts` maps `HAND_RES` to a typed `rpsResult` event with both player sides and both choices.
- The same adapter maps PLAYER_HINT ADD/REMOVE to a `playerHint` event, preserving the target side and the full BigInt description ID.
- `src/engine/duel.ts` declares both event shapes.
- `src/scenes/DuelScene.ts` renders RPS feedback from the local player's perspective and routes player hints only to the addressed local side.
- The pinned-Core fixtures and adapter-to-UI assertions are documented in `AUDIT/RECONCILIATION_2026-12-16_TASK013_OCGCORE_PLAYER_FEEDBACK.md`. CI #1289 and Diagnostic #324 passed on exact HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`; later #2 full gate #1293 and Diagnostic #328 passed on tested code HEAD `f071465c9c810261253947c3313e6a185e36a6a0`.

**Correct disposition:** do not keep FND-010 as “no player-facing UI.” Reclassify it as PARTIAL / bounded implementation present, with residual evidence for a dedicated Phaser browser visual assertion and an original official-card source path. TASK-013 should no longer request implementation of the parser/events. Keep it IN_PROGRESS only if its acceptance still requires the dedicated visual/Lockstep proof; otherwise close the bounded implementation task and create a separate visual-acceptance task. The test-only Lua fixtures exercise real pinned Core writers, but they are not official-card-script proofs. No persistent long-lived player-hint panel is established by the current short-banner behavior.

### 12.2 TASK-008 — update only the remaining network matrix

The older TASK-008 next_action predates later evidence. The audit reports establish:
- External TURN Smoke #3: deployed `/turn` returned usable credentials; forced relay-only ICE selected relay candidates at both ends and exchanged data. Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49566467468.
- Cross-runner Smoke #3: two separate hosted runners completed a Trystero relay-only exchange; `peerConnected`, `relayOnly` and `echoComplete` were true. Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49582273075.
- Mixed Trystero 0.26.0 ↔ 0.27.0 relay-only compatibility passed on separate hosted runners. Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49613119406.
- Public Nostr relay smoke #4 connected to all five configured relays and received acknowledgements; run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49654651821. Its callback does not attribute the received event to a particular relay, so do not claim per-relay delivery or public duplicate-dedup proof from that run.
- Actual pinned `SimplePool` fake-WebSocket tests cover signature verification, cross-relay duplicate handling and reconnect replay; a lobby test covers two distinct validly signed decline messages being rate-limited.

Keep TASK-008 IN_PROGRESS / FND-007 PARTIAL. Remaining work is home-to-home NAT, mobile-carrier NAT, restrictive firewall/UDP-TCP fallback, physical Android/WebView background-resume, public-relay interruption/reconnect under real network loss, and any multi-connection stress not already covered. Direct P2P remains allowed; these tests do not prove IP privacy.

### 12.3 TASK-010 — warm-cache offline proof is a partial milestone

The #12 Offline Core #311 warm-cache browser acceptance passed: after the app had been cached, it booted offline, loaded OCGCore WASM/data, ran a real Solo duel, and exercised Spell/Trap and Deck Editor create/save/export/import/reload. No external requests were observed during the offline phase.

Do not close TASK-010. Still unproven: cold first-install airplane-mode launch, complete card-artwork pack availability offline, fully disconnected build preparation, cache recovery/readiness behavior under partial install, and physical Android/WebView acceptance. The #14 pack's 33 Token passcode images are absent, and image redistribution rights remain unverified.

### 12.4 Main / PR #3 — exact narrow extraction, not a branch merge

The merge base between current main `e7ecd47924abd2d71ef61b1ba823856528bdbc03` and #2 is `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`. Comparing that base to main confirms exactly three main-side files:
- `.github/workflows/card-regressions.yml` — new targeted workflow.
- `src/data/banlist.ts` — Monster Reborn moves from the current custom GX FORBIDDEN list to LIMITED (one copy).
- `tests/integration/card-regressions.test.ts` — authentic pinned-Core Flute of Summoning Dragon scenario plus Monster Reborn deck-validation/copy-limit regression.

PR #3 is already merged into main at `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. This does not authorize merging main or PR #3 into #2 wholesale.

A source-surface compatibility check on #2 confirms the needed exported APIs still exist: `CARDS`, `NO_DUEL_DATA`, `copyLimit`, `STARTERS`, `validateDeck`, and the `OcgDuel` constructor / `run(core, bundle, debug, first, network)` shape used by the test. This is interface-level compatibility only; the PR #3 regression has not yet been executed on #2.

**Recommended extraction order:**
1. Change only the current GX banlist membership for Monster Reborn; preserve the historical GOAT list and all #2 alias/canonical identity logic.
2. Add the Flute + Monster Reborn regression test as a new file, then adapt only if #2's richer catalog/deck behavior requires it.
3. Add the targeted workflow with its trigger reviewed for #2/PR #2; do not blindly copy the feature-branch-only `push.branches` trigger.
4. Run the targeted test and full #2 quality gate on the exact resulting commit. If it fails, diagnose against #2; do not import any broad main-side code.

### 12.5 Project Control write boundary

The current canonical records still need a coordinated update: TASK-013/FND-010, TASK-008, TASK-010, the state baseline, and append-only run records. The known runs include #1272/#1273/#1276/#1287/#1289/#1290/#1293 and their focused diagnostics, plus the TURN, cross-runner, mixed-version and public Nostr workflows. Do not append only a subset and call the ledger current. Do not hand-edit generated views.

The repository's canonical generator and `--check` have not been executed in this environment during this turn. Therefore the registry remains NOT_RECONCILED even though its older source/generated snapshots may be internally consistent. A future Project Control sync must reconcile the full exact run metadata, update canonical JSON/JSONL, run `node scripts/project-control.mjs`, then `node scripts/project-control.mjs --check`, and inspect the complete generated diff. No CI was started for this follow-up.

### 12.6 Current branch checkpoint

The report's original comparison snapshot used #2 app/test HEAD `f071465c9c810261253947c3313e6a185e36a6a0`. The documentation-only checkpoint advanced #2 to `6e4e4af4a626c6b96ff8467a544b6000be851748`; the four added commits changed only `AUDIT/HANDOFF_LATEST.md` and this reconciliation report. No production or test code changed. CI #1293 / Diagnostic #328 tested the earlier app/test HEAD `f071465c9c810261253947c3313e6a185e36a6a0`, not the documentation-only descendant as a new application test.


## 13. PR #2 merge-queue failure traced to the main-side Monster Reborn policy change (18 December 2026)

### 13.1 Exact failing evidence

GitHub automatically ran PR workflows after the documentation commits; no manual workflow dispatch was performed in this follow-up.

- [CI #1297](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50278646562), tested PR head `6e4e4af4a626c6b96ff8467a544b6000be851748`: Project Control and source-scope jobs passed; unit tests reported 870 pass / 3 fail. The three failures are the same Monster Reborn expectation failures below.
- [CI #1299](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50280543751), tested PR head `d4c91fd3bdc26becd6aeede51aa4f33c363b5c86`: Project Control and source-scope jobs passed; unit tests reported 870 pass / 3 fail. Integration, fuzz, benchmark, production build and browser/network stages were skipped after the unit-test failure.
- [SELECT_SUM Diagnostic #334](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50280543860): SUCCESS on the same PR head `d4c91fd...`.
- [Card regression #447](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50280543816): SUCCESS on the same PR head `d4c91fd...`.

The three unit failures are:
1. `tests/engine/banlist.test.ts:15` — `legalize swaps copies over the limit...`, line 21 expected zero Monster Reborn copies.
2. `tests/engine/banlist.test.ts:35` — Custom GX banlist expectation at line 44 expects Monster Reborn limit 0.
3. `tests/engine/decks.test.ts:190` — the old Yugi starter is asserted to be invalid under the current banlist.

No engine, OCGCore, duel integration, or real-Core failure was reached by CI #1297/#1299. This is a unit-contract / branch-integration incompatibility.

### 13.2 Root cause is proven by Git blob identity

The PR #2 branch's `src/data/banlist.ts` blob is exactly the same as the common merge-base version:
- common merge base `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`: blob `a8fbb7a1fded1cb1704d2afa0c6e4714054b50cd`.
- #2 head `d4c91fd3bdc26becd6aeede51aa4f33c363b5c86`: the same blob `a8fbb7a1fded1cb1704d2afa0c6e4714054b50cd`.

Main changed that file in the already-merged PR #3:
- main HEAD `e7ecd47924abd2d71ef61b1ba823856528bdbc03`: blob `3b7da2448e6263afa765f699bd074a217a106db7`.
- PR #2 synthetic merge commit `55ff602f42ca09d4589fa34b19d97bf7c4105161`: the same main-side blob `3b7da2448e6263afa765f699bd074a217a106db7`.

The synthetic PR merge therefore correctly includes main's newer banlist: Monster Reborn is removed from Custom GX `FORBIDDEN` and added to `LIMITED` with copy limit 1. The PR #2 branch test files remain unchanged and still assert the older limit 0. This explains all three failures without attributing a defect to duel or engine behavior.

### 13.3 Narrow reconciliation required before PR #2 can be considered integration-clean

This is not a reason to merge main wholesale. The minimum compatibility patch should be reviewed as a narrow source slice:

1. Preserve main's intended Custom GX policy: Monster Reborn is LIMITED (1), not FORBIDDEN (0). Preserve the separate historical GOAT list where Monster Reborn remains forbidden.
2. Update `tests/engine/banlist.test.ts` so the legalize test contains an over-limit number of Monster Reborn copies and verifies that exactly one remains; update the Custom GX expected limit to 1. Keep the test that rejects a second copy.
3. Update `tests/engine/decks.test.ts` migration coverage. It must not assume that an old Yugi starter is invalid solely under the current banlist, because one Monster Reborn is now legal. It should instead verify that the exact untouched historical starter snapshot migrates to the current STARTERS snapshot while a user-edited deck remains untouched.
4. Re-run the unit suite first, then the targeted card regression, then the full quality gate on the exact new #2 commit. Verify Flute of Summoning Dragon / Lord of D. / Blue-Eyes and Monster Reborn single-copy / duplicate rejection. Do not treat CI #447's pass as proof that the three old #2 unit assertions have been reconciled.

The additional PR #3 integration test and workflow may be transferred separately only after reviewing their exact triggers and compatibility with #2. Do not overwrite `banlist.ts`, `decks.test.ts`, or any mixed-purpose file wholesale.

### 13.4 Disposition and scope

- Root cause: PROVEN.
- Production engine defect: NOT INDICATED by these runs.
- Main-side Monster Reborn policy: already merged and active on main; do not revert it merely to satisfy stale #2 tests.
- PR #2 integration readiness: BLOCKED until the three stale assertions/migration expectations are reconciled and tested.
- No source or test code was changed by this investigation. No workflow was manually started; the PR event auto-triggered the listed runs.

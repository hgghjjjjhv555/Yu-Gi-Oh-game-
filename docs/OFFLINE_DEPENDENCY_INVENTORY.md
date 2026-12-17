# Offline-first dependency inventory and acceptance — 2026-12-16

**Status:** browser-level warm-cache offline acceptance PASS for Solo, Spell/Trap and Deck Editor create/save/.ydk export/import/reload; Android/native acceptance NOT_RUN.  
**Stack branch:** `perf/pinned-card-textures-20261216`  
**Stack PR:** https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/12 (Draft; stacked on PR #11)  
**Latest offline browser tested head:** `83c53165ca90d158666c898311166b7ac76ae232` (Offline Core Verification #300; two CPU turn cycles, Spell/Trap, Deck Editor and browser-process restart)  
**Latest card/engine regression tested head:** `83c53165ca90d158666c898311166b7ac76ae232` (Card Regression Checks #256)  
**Main/base at PR creation:** `e7ecd47924abd2d71ef61b1ba823856528bdbc03`

## 1. Verified evidence

- Combined card/engine/texture run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49907425620 — PASS; **86 tests passed, 0 failed**, production build completed.
- Player-feedback browser checks in the same run: desktop 1280×800 and mobile 390×844 both PASS for RPS result, addressed PLAYER_HINT, suppression of opponent-only hints, and hint removal; browser errors 0.
- Combined offline browser run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49908122181 — PASS on head `40d2c7c8f5e4b7967164b6845ffbca7ebc5e06e4`.

### Offline browser acceptance

The browser tests first install/cache the application while online, then take the same Chromium context offline and reload it.

- Latest exact-head run #282 precache: **178 cached files / 30.13 MiB**, below the 64 MiB configured ceiling.
- App shell, OCGCore WASM initialization, trimmed duel data and revision: PASS offline.
- Regular Solo: Title -> Solo -> real RPS -> Main Phase 1 -> legal OCGCore Normal Summon -> field projection: PASS offline.
- Real Phaser Spell/Trap flow: Pot of Greed selected from the actual hand sprite/menu; OCGCore's real SELECT_PLACE prompt handled by selecting a legal Spell & Trap Zone; activation event and two additional draw events verified.
- Player summon response: the player Normal Summoned Battle Ox from the real hand menu; OCGCore requested the Normal Summon position; the actual Chain? dialog offered Set Torrential Tribute; the player selected it; OCGCore emitted activation and destroyed the summoned monster.
- The complete tested Spell/Trap scenario remained offline: `navigator.onLine === false`, **zero third-party request attempts**, zero browser errors.
- After the Normal Summon, the Solo browser test also handled a real optional `Chain?` window by clicking its visible `No` control; the test now waits for the next reconciled Main Phase rather than assuming no effect chain can occur.
- The browser acceptance fixture uses a vanilla-only CPU deck only when the test-only `__YGO_DUEL_ACCEPTANCE__` flag is enabled, making the Battle Ox -> Mystical Elf -> Mirror Force scenario deterministic. Normal Debug Duel deck selection is unchanged.
- These are selected-action / two-turn acceptance paths, not a claim that every possible full duel has been completed.

The separate engine action matrix covers:
- Spell activation and two-card draw; card sent to Graveyard.
- Player attack against an opposing monster.
- Set Trap response to an opposing attack and destruction of the attacker.
- Raigeki and Monster Reborn / Graveyard movement.
- Blue-Eyes Tribute Summon using two monsters; both tributes to Graveyard.
- Polymerization, both Fusion Materials, and Flame Swordsman from the Extra Deck.
- Face-up Attack -> Defense, face-down Set snapshot, and Flip Summon on a later turn.

## 2. Offline runtime behavior now gated

The latest branch changes keep optional remote services from starting when `navigator.onLine === false`:

| Feature | Offline behavior |
|---|---|
| Google Tag Manager | Not injected while offline. |
| Google Fonts (Tektur/Cairo) | Not requested while offline; system/Arial fallback is used. |
| Sentry monitoring | Not initialized and no reports sent while offline. |
| Account/profile bootstrap | `loadAccount()` is skipped while offline. |
| YouTube music | Playback start becomes a no-op offline; local game SFX remain separate. |
| Card-face images | The app checks a persistent Cache Storage store first. Images are fetched only when viewed online, saved locally, and reused offline after reload. Uncached faces keep the local card-back fallback; no remote request is attempted offline. Decoded Phaser textures still use a separate bounded in-memory LRU. |
| Remote field artwork | Skipped; procedural field-mat rendering remains available. |
| Hologram artwork | Optional overlays use a separate persistent cache. First view while online may download and cache the hologram; cached overlays can load offline, while uncached overlays are omitted without a network request. They are not part of the bulk card-art pack. |
| Sentry error telemetry | Initialization and report helpers are skipped while offline; no offline error report is sent. |
| OCGCore / local duel | Loads from the precached same-origin WASM and duel-data assets. |

Before adding these gates, the browser captured actual third-party attempts during offline play: Google Tag Manager/Analytics, Google Fonts, Sentry, YouTube IFrame API, and wsrv.nl card art. After the gates, the new exact-head acceptance output reported `externalOfflineRequests: []`.

This is a browser-context test. It does not prove every device/browser implements `navigator.onLine` identically or that no native platform service contacts the network.

## 3. Card artwork and local asset plan

- The application still does **not** contain a full local library of card faces.
- The normal offline fallback is the local card back; official card backs and the procedural field mat are local assets.
- PR #12 adds an in-memory pinned LRU for decoded Phaser textures (12 MiB low-memory, 32 MiB medium, 64 MiB higher-memory heuristics), releases hidden/destroyed image pins, and removes full-deck art prefetch. Visible card art is loaded on demand while online.
- A separate persistent Cache Storage cache (`ygo-card-art-v1`) now stores viewed image files across app restarts. It uses 64 MiB / 300 images on devices reporting ≤2 GiB, 128 MiB / 600 images on devices reporting ≤4 GiB, and 192 MiB / 900 images otherwise. Images larger than 4 MiB are not persisted. Least-recently-used images are evicted when either limit is reached. The Settings panel displays the saved image count/size and can clear only this card-art cache.
- This is a progressive per-device cache; cards not yet viewed online still use the local card-back fallback offline.
- A separate opt-in full-pack downloader now appears in Settings. The current full pack contains **3,151 official full-card artwork URLs** (320 px WebP) plus **36 unique cropped field-art URLs**, for **3,187 unique pack sources**. The 3,151 face URLs cover 3,149 base source cards plus six special cards; one base card has no linked image passcode. Alternate-art variants are not included because the game currently renders one default face per card. Menus, Phaser, field mats and the downloader share the same source builders. The downloader processes at most 20 new items per batch, with at least one second between new network requests, and stores the pack separately from the progressive view cache. New network images are written directly into the pack rather than duplicated in the view cache; already-viewed artwork is copied locally without another request.
- The downloader persists its cursor and last-request timestamp, skips already downloaded images, supports Stop/Resume, checks device/browser storage estimates and per-device limits, and stops before the pack budget would evict earlier pack images. The full-pack download is deliberately user initiated and is not part of the initial app/core precache.
- Unit tests cover the 3,187-source combined pack manifest, parity of all 36 field-art passcodes with `FIELD_MATS`, canonical official full-card WebP URLs, batch resume, abort, pack-first offline reads, hologram/field-art caching, reuse of viewed images without a second network request, and avoiding duplicate storage. Browser E2E proves one real card image (26,646 bytes in the verified run) can be saved online and its bytes restored offline. A full 3,187-source real download has **not** been completed or measured yet.
- Do not bulk-commit the full card-image set into the public repository until provenance and redistribution rights are verified.
- Verify source terms and image permissions before packaging any artwork for redistribution. A device cache and a public repository asset pack are different distribution decisions.
- Localize permitted fonts and licensed field/UI assets separately; current offline fonts intentionally fall back to system fonts.

## 4. Remaining gaps — not proven

- Android APK/Capacitor/WebView packaging and installation: NOT_RUN.
- Browser-process restart with the same persistent profile while offline: PASS in Offline Core Verification #300. First-ever cold launch in airplane mode with no prior online install/cache: NOT_RUN.
- Full natural Solo duel to a win/loss across many cards/effects: NOT_RUN. The bounded offline acceptance now completes three player Main Phase snapshots across two real CPU turn cycles.
- Offline Deck Editor create/save/.ydk export/import/reload and full Chromium-process restart with the persistent profile offline: PASS in Offline Core Verification #300. Storage-corruption recovery, deck-storage low-quota behavior and concurrent-tab conflict recovery: NOT_RUN. Card-art Cache Storage quota eviction is unit-tested PASS (#250); physical-device quota pressure remains NOT_RUN.
- Android physical-device low-storage/quota, process kill/restart, update/rollback, low-memory GPU/texture behavior and physical touch: NOT_RUN. The browser-process restart result does not substitute for Android/WebView evidence.
- Full real-source download of all 3,187 pack sources and validation of missing/broken upstream artwork: NOT_RUN. The Settings downloader and per-device pack cache are implemented, but the full pack has not yet been downloaded on a real device.
- Cropped field-art persistence: IMPLEMENTED in the full pack; online first views cache directly into the pack, and offline loads use the same pack entry. If uncached offline, the duel uses its procedural accent fallback.
- Build with no internet from locally provisioned pinned CardScripts/BabelCDB/Distribution/npm inputs: NOT_RUN. Build preparation still obtains pinned upstream inputs unless local source directories/caches are supplied.
- Online Multiplayer, Workers, APIs, accounts, rooms, messages, relays, TURN, Replay and Spectator remain protected and are not changed by this offline work.

## 5. Performance and maintenance findings

The passing production build still reports oversized chunks:
- `dom`: about 1.91 MB minified.
- `duel`: about 1.40 MB minified.
- OCGCore WASM-related bundles: about 1.28 MB each in the reported build.
- The build warns about chunks above 500 kB. This is not a build failure, but it is a clear optimization target: route-level dynamic imports, avoid loading Deck Editor/catalog-only UI on the Solo boot path, inspect whether both OCGCore module variants are needed in a given runtime, and measure actual cold-start and memory before changing split points.
- CI also reported a transitive `punycode` deprecation and GitHub Actions Node 20 action-runtime deprecation warnings. Neither failed the build; update the affected dependency/actions in a separate compatibility change after identifying exact owners.

## 6. Branch integration plan

- PR #11 contains the offline-core work from PR #10; do not merge both. Keep #10 as the smaller historical slice/reference.
- PR #12 now contains a narrow manual port of PR #7 (HAND_RES / PLAYER_HINT UI events, localization, SELECT_SUM unique-index validation, real-Core tests and desktop/mobile Phaser browser checks) and PR #9 (monotonic attack identity for Smart chain response windows). The combined regression gate passed 86/86 and the combined offline browser gate passed.
- Use PR #7 **or** the separate PR #5 and #6, not both. PR #5/#6 remain source slices; PR #7 is their integrated branch. Do not merge any of these separately on top of PR #12.
- PR #9 remains the source/reference branch for attack-window identity; its narrow change is already in PR #12.
- PR #13 was a mergeability probe for PR #7 into PR #12; it conflicted in overlapping OCGCore/DuelScene/workflow files and was closed without merge after the narrow patch was ported manually.
- PR #2 remains an extraction/audit source, not a wholesale merge candidate. The large `audit/engine-quality-roadmap-20261123` branch is heavily diverged; extract only narrow reviewed changes (e.g. image lifecycle/texture-memory tests, card manifests, specific proven engine fixes).
- PR #4 is documentation/extraction guidance. The standalone offline dependency inventory branch is documentation-only; this updated inventory is now carried in PR #12 and should not be merged separately.

## 7. Safety and merge status

No changes were made to protected Multiplayer, Workers, APIs, accounts, rooms, relays, TURN, chat/messages, Replay or Spectator source. No production secrets were used. PR #11 and PR #12 remain Draft/open. **Nothing has been merged into `main`.**


### 17 December 2026 exact-head confirmation

- Offline Core Verification #282: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49945794745 — **PASS** on `f879fd82473c00c6b343782c4b3c8b8104cb8518`. It verified 178 cached resources / 30.13 MiB, offline OCGCore/WASM/data boot, a real Solo RPS/Main Phase/legal summon/field projection, and the separate real Phaser Debug Duel Spell/Trap path.
- The Spell/Trap path used the real Pot of Greed hand action, real placement selection, two real draw events, a real Battle Ox Normal Summon, a real Torrential Tribute chain response, and real destruction events for both monsters. The final output recorded `navigator.onLine=false`, `externalOfflineRequests=[]`, `browserErrors=[]`, and no failed first-party requests.
- Card Regression Checks #238: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49945794811 — **PASS** on the same exact code commit, including complete unit/integration suites, desktop/mobile Phaser player-feedback checks, and production build. Screenshot artifact: #17065793790.
- The browser suite first cached the app and the tested card art while online, then switched the same context offline. It therefore proves the tested warm-cache offline path, not first-ever cold installation in airplane mode, Android APK/WebView behavior, or a full natural-length duel to win/loss.


### 17 December 2026 — latest exact-head offline and regression confirmation

- Offline Core Verification #289: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49947580151 — **PASS** on `33a24bba1e07ab9a5765c46864d94ae3002bd229`. Offline shell, OCGCore/WASM/data, real Solo RPS/Main Phase/legal summon/field projection and real Pot of Greed/Torrential Tribute UI actions passed.
- The final offline output again recorded **178 cached resources / 30.13 MiB**, `externalOfflineRequests=[]`, `browserErrors=[]`, and no failed first-party requests. The actual event sequence included Pot of Greed activation and two draws, Battle Ox Normal Summon, Torrential Tribute activation, and destruction events.
- Card Regression Checks #245: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49947580116 — **PASS** on the same exact code commit, including the complete unit/integration suite, desktop/mobile Phaser player-feedback browser checks and production build.
- A dedicated offline Deck Editor browser acceptance step (create/save, export a real .ydk, import it, reload and restore) is now included in the workflow, but remains **NOT_RUN** until its first CI result completes.


### 17 December 2026 — latest exact-head offline acceptance including Deck Editor

- Offline Core Verification #291: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49948499505 — **PASS** on `f63902f18bc90187f5d082332832ceb94d94e6aa`. It completed the offline app/OCGCore/WASM/data checks, real Solo turn, real Pot of Greed/Torrential Tribute actions, and the new Deck Editor acceptance.
- Deck Editor test result: `offlineDeckCreateSave=PASS`, `realYdkExport=PASS`, `realYdkImport=PASS`, `reloadRestore=PASS`; two separate decks were restored, including the imported Dark Magician. `externalRequests=[]` and `browserErrors=[]`.
- Card Regression Checks #247: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49948499526 — **PASS** on the same exact code commit, including the full unit/integration suite, desktop/mobile Phaser browser checks and production build.
- Scope remains warm-cache offline browser acceptance. It does not prove first-ever cold install in airplane mode, Android APK/WebView packaging, physical-device storage behavior or full natural-length duels.


### 17 December 2026 — latest exact-head confirmation after quota and chain-harness fixes

- Offline Core Verification #295: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49949867200 — **PASS** on `ec87509d015e48db34df374876c83a78cc84d661`. Real offline Solo, optional CPU Chain? response handling, Pot of Greed/Torrential Tribute, and Deck Editor create/save/.ydk export/import/reload all passed.
- The Deck Editor output again recorded `offlineDeckCreateSave=PASS`, `realYdkExport=PASS`, `realYdkImport=PASS`, `reloadRestore=PASS`, 178 cached resources / 30.13 MiB, `externalRequests=[]`, and `browserErrors=[]`.
- Card Regression Checks #251: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49949867432 — **PASS** on the same exact code commit. The new Cache Storage quota test also passed in the targeted suite on #250; full unit/integration, desktop/mobile Phaser browser checks and production build passed.
- Scope remains warm-cache browser acceptance plus a bounded Cache Storage quota unit test. Android/native storage, cold first install, and physical-device quota behavior remain unverified.


### 17 December 2026 — two real CPU-turn cycles and chain-safe offline acceptance

- Offline Core Verification #298: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49951198559 — **PASS** on `c5b3787b644e9aee406a038296cc9ae5af09c852`.
- The offline Solo scenario now verifies three player Main Phase snapshots across two real CPU turn cycles after a legal Normal Summon. It resolves real optional `Chain?` windows with the actual No button and confirms no external requests, browser errors or failed first-party requests.
- The Spell/Trap scenario resolves a real Mystical Space Typhoon optional chain before checking Pot of Greed's two draw events, then verifies Battle Ox and Torrential Tribute through actual Phaser/OCGCore interactions.
- The same run passed offline Deck Editor create/save, real `.ydk` export/import and reload restoration. It measured 178 cached resources / 30.13 MiB with no external requests or browser errors.
- Card Regression Checks #254: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49951198487 — **PASS** on the same exact code commit, including complete unit/integration suites, desktop/mobile Phaser checks and production build.
- This remains a bounded browser acceptance, not a complete natural duel to win/loss, cold first install in airplane mode, Android APK/WebView or physical-device verification.


### 17 December 2026 — persistent browser profile survives a full process restart offline

- Offline Core Verification #300: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49951797418 — **PASS** on `83c53165ca90d158666c898311166b7ac76ae232`.
- The Deck Editor test now uses a persistent Chromium profile. After saving/exporting/importing two decks, it closes Chromium and relaunches the same profile with the browser explicitly offline. The app shell and OCGCore boot from the existing service-worker cache; the imported deck remains selected and both decks/card data are restored.
- Output: `browserProcessRestartOffline=PASS`, `offlineDeckCreateSave=PASS`, `realYdkExport=PASS`, `realYdkImport=PASS`, `reloadRestore=PASS`, 178 cached resources / 30.13 MiB, `externalRequests=[]`, `browserErrors=[]`.
- Solo output: three real player Main Phase snapshots across two CPU turn cycles, with `navigator.onLine=false`, no external requests and no browser/first-party failures. Spell/Trap also passed with real optional-chain handling.
- Card Regression Checks #256: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49951797582 — **PASS** on the same exact code commit.
- This is a browser warm-cache process restart. First install without an online cache, Android APK/WebView and physical Android process restart remain NOT_RUN.

### 17 December 2026 — full local card-artwork pack reliability follow-up (PR #14)

- Centralized the current playable catalog's image list in `src/ui/cardArtworkCatalog.ts` and the lightweight cropped field-art manifest in `src/ui/fieldArtworkCatalog.ts`. Tests confirm **3,151 unique official full-card URLs + 36 unique cropped field-art URLs = 3,187 pack sources**. The 3,151 face URLs represent one default image per passcode-backed playable card, not every alternate-art variant listed by external databases.
- Settings now measures pack completion against those exact expected URLs. Old/unrelated cache entries cannot make the pack appear complete. A cached response counts only when it is successful, has an image content type, and has a valid non-zero size within the image limit.
- Fixed resume capacity math: Cache Storage's reported usage already includes the existing pack, so its bytes are added back when calculating the pack's total storage ceiling. Compressed artwork storage is now governed by browser storage quota rather than device RAM, with a 64 MiB / 12% reserve, a 1 GiB hard ceiling, and a 128 MiB fallback when quota estimation is unavailable.
- Fixed a no-progress retry loop: if a batch saves no new catalog image (for example, a permanently missing upstream URL while other images are already cached), Settings pauses instead of repeating the same full scan indefinitely. Stop/Resume still uses the persisted cursor and skips images already present.
- Regression coverage now includes the exact 3,187-source pack manifest, field-art manifest parity, stable byte limits across resume, stale extra entries, non-image cache entries, failed missing images after cached entries, and separate persistent hologram caching.
- **Verification on current head `6471ed04f224a740c1fbd32eb61b29bde2172e65`:** Card Regression Checks [run #49968296086](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49968296086) **PASS** — targeted 106/106, complete unit 850/850, integration 65/65, desktop/mobile browser checks, and production build. Offline Core [run #49968296077](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49968296077) **PASS** — real OCGCore Solo reached three player Main Phase snapshots across two CPU turns, real Spell/Trap actions passed, and Deck Editor save/export/import/reload passed. The real image downloader persisted one non-empty artwork response (**26,646 bytes**, image content type) and those same image bytes survived a full Chromium process restart while offline. Offline acceptance reported 177 cached resources / 30.13 MiB, no external requests and no browser errors.
- **Intermediate failure and resolution:** run [#49964218637](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49964218637) timed out when a real CPU Berfomet effect opened a `SELECT_CARD` UI prompt that the acceptance harness did not yet observe. Added acceptance-only `select-prompt` telemetry (gated by `__YGO_DUEL_ACCEPTANCE__`) and made the browser test choose an actual visible legal card through Phaser coordinates. No response was injected into OCGCore and no duel rules/decision logic were changed. The current-head Offline Core run above passes that path.
- **Still NOT_DONE:** the full 3,187-source real download has not been completed or size-measured. The browser acceptance deliberately downloads one real card image and verifies its bytes persist; it is not evidence that all 3,187 sources are present. Hologram overlays are cached on demand, not bulk-downloaded. Android/WebView, cold first install in airplane mode, and physical-device quota behavior remain unverified.
- Artwork remains in the user's persistent per-device Cache Storage pack, not as thousands of binaries committed to the public Git repository. YGOPRODeck documents local download/storage and warns against high-volume request bursts; redistribution rights for a public bundled image archive have not been established. The downloader remains user-started and rate-limited to at least one second between new network requests.
- PR #14 (`feat/local-card-artwork-pack-20261217`) remains Draft/open and stacked on PR #12. No merge to `main`, no deployment, and no protected multiplayer/worker/network code changes.

### 17 December 2026 — latest offline acceptance and real option-prompt handling

- Offline Core Verification [run #49969318885](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49969318885) **PASS** on `4e8d6635390d18769ad39f6db85552c2e6676cb9`.
- The run completed all three browser acceptance stages:
  - Offline Solo: real OCGCore/WASM boot, legal player Normal Summon, three player Main Phase snapshots across two CPU turns, still offline, `externalOfflineRequests=[]`, `browserErrors=[]`, `failedFirstPartyRequests=[]`.
  - Spell/Trap: real Pot of Greed activation and two draws, real Battle Ox summon, real Torrential Tribute chain and destruction, no external requests or browser errors.
  - Deck Editor: create/save, real YDK export/import, reload restore, and full Chromium process restart while offline. One real downloaded artwork image (26,646 bytes, valid image response) survived the restart.
- Intermediate failure [run #49968773757](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49968773757): during a CPU turn, OCGCore reached a generic `option` prompt after `NEW_PHASE` / `SELECT_CHAIN`. The acceptance harness only watched `Chain?`, zone and card-selection prompts, so it waited without interacting with the actual displayed option.
- Resolution: `DuelScene.showOptions()` now emits acceptance-only option labels and real Phaser button coordinates when `__YGO_DUEL_ACCEPTANCE__` is enabled. The offline test selects the first legal visible option by clicking its actual Phaser button and waits for the real `prompt-choice-resolved` event. No OCGCore response is fabricated and no duel rules or CPU decision logic were changed.
- Card Regression Checks [run #49969318882](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49969318882) **PASS** on the same head: targeted 106/106, unit 850/850, integration 65/65, desktop/mobile browser checks, and production build.
- Full artwork status is unchanged: the manifest contains 3,151 default full-card faces plus 36 cropped field-art images (3,187 unique sources). The acceptance test downloaded and persisted **one** real image, not the full pack. Full-catalog download and total size measurement remain NOT_DONE; alternate artwork variants and on-demand hologram overlays are not included in the 3,187-source pack.
- PR #14 remains Draft/open and stacked on PR #12. No merge to `main`, no deployment, and no production duel behavior change from the option telemetry.

### 17 December 2026 — artwork-cache integrity review

- Review performed against branch head `a1cad719c6dbc907899f7415542c8f00ca30345b` (PR #14 stacked on PR #12); no production source was changed during this review.
- **Confirmed implementation gap — invalid existing pack entries can block repair:** `cardArtworkPackCoverage()` validates response status, image content type and byte size, but `downloadNextCardArtworkBatch()` skips a URL using `hasCardArtwork()`, which checks only whether a Cache Storage entry exists. If an expected URL already has a non-image, empty, or otherwise invalid cached response, coverage reports it missing while the downloader treats it as cached and never replaces it. This can leave the pack permanently short of 100% until the player clears the artwork caches.
- **Confirmed validation gap — missing MIME type is accepted:** `cacheableImage()` currently accepts an empty detected content type, and `storedResponse()` labels a Blob without a type as `image/jpeg`. A non-image body returned without a Content-Type header can therefore be stored and later counted by `cardArtworkPackCoverage()` as an image, even though browser image decoding may fail. The full pack completion count is not yet a proof that every stored body is decodable image data.
- **Required verification before production fix:** add a real-browser Cache Storage acceptance that seeds an invalid response for one expected source, runs the actual downloader online against the real source, and verifies replacement plus successful image decode. Add a second browser case for a body with no image MIME type and ensure it cannot be counted as complete. Only change production validation after these runtime cases demonstrate the failure.
- **Current status:** these are code-review findings, not yet recorded as failing runtime tests. Do not mark them fixed. Full 3,187-source download, image byte/decoding audit, alternate-art inventory, cold-airplane-mode install, Android/WebView and physical-device quota checks remain NOT_DONE.
- **Exact-head verification `a1cad719c6dbc907899f7415542c8f00ca30345b`:** Card Regression Checks [#49969742064](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49969742064) and duplicate trigger [#49969736759](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49969736759) **PASS**. Offline Core Verification [#49969742169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49969742169) and duplicate trigger [#49969736746](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49969736746) **PASS**. The offline browser run measured 177 precached resources / 30.13 MiB; real OCGCore Solo, real Spell/Trap UI, Deck Editor save/YDK export/import/reload, Chromium process restart offline, and persistence of one real 26,646-byte artwork image all passed. This remains a one-image artwork test, not the complete pack.
- Repository-wide Actions query returned **zero currently running workflows**. The `main` branch head remained `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #12 and PR #14 remain Draft/open, with no merge or deployment.


### 17 December 2026 — artwork-cache corruption repair and strict MIME validation

- The isolated real-Chromium acceptance on the prior test-only head reproduced the cache-repair bug twice: runs [#49971231466](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971231466) and [#49971225025](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971225025) both seeded the actual pack cache with a corrupt HTML response for card image URL `67105242`, started the real Settings downloader, and observed the same 35-byte `text/html` entry still present and not decodable. These failures reached the dedicated artwork test and are direct runtime proof, not the unrelated earlier Battle Ox offline-test failure.
- Production fix committed as `e4f55ac7b7807aa307f213aef955d00c1ae27f73`: the pack downloader now reuses only bounded, successful image responses; invalid pack/view-cache entries are deleted and can be fetched again. `cacheableImage()` now rejects an empty or non-image MIME type instead of treating an empty type as acceptable.
- Browser acceptance additions committed as `a7417928f6844c8fd3af15fbb8c69d9ef69a09ff` and refined as `0d7ac0854f5a579da3f293eb95c096465fd8da9e`. The test now:
  - corrupts an actual downloaded pack entry and verifies that the real downloader replaces it with bytes that Chromium successfully decodes;
  - intercepts the next actual catalog URL with a successful response whose browser-visible `Content-Type` is exactly empty, then verifies that the downloader does not cache that response.
- **Dedicated artwork integrity verification on exact head `0d7ac0854f5a579da3f293eb95c096465fd8da9e`:** push run [#49971970705](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971970705) and PR run [#49971976036](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971976036) **PASS**. The test confirms both invalid-entry repair and rejection of the truly MIME-less response. Production build passed.
- **Card regression verification on the same exact head:** push run [#49971970717](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971970717) and PR run [#49971976057](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971976057) **PASS**, including targeted tests, full unit/integration suites, desktop/mobile browser checks and production build.
- **Offline Core acceptance is still inconsistent on this head and is not being misreported as PASS:** push run [#49971970738](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971970738) failed in the existing Spell/Trap acceptance because the real OCGCore summon response window did not expose the expected Torrential Tribute activation; PR run [#49971976037](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971976037) failed its first-party request assertion on two `blob:` URLs ending in `net::ERR_ABORTED`. On the immediately preceding head `a7417928f6844c8fd3af15fbb8c69d9ef69a09ff`, the PR-triggered Offline Core run [#49971796551](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971796551) **PASS**, while its duplicate push run [#49971788095](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49971788095) failed at the same Spell/Trap assertion. The independent Solo offline test passed in both latest 0d7ac runs (3 player Main Phase snapshots across 2 CPU cycles; no external requests or browser errors). These are acceptance-harness/runtime-path inconsistencies requiring separate review; no duel production code was changed to hide them.
- Current artwork status remains unchanged: 3,151 default full-card face sources plus 36 field-art crops = 3,187 catalog sources; the browser acceptance downloaded one real card image (26,646 bytes) and separately exercised one intercepted non-image response. The full catalog has **not** been downloaded or size-measured; alternate art variants, hologram bulk assets, cold first install, Android/WebView and physical-device storage remain NOT_DONE.
- PR #14 remains Draft/open on `feat/local-card-artwork-pack-20261217`. No merge to `main`, no deployment, and no protected multiplayer/worker/network source changes.


### 17 December 2026 — repair at full-pack capacity and final exact-head gates

- Added a focused regression for the boundary case where the pack is already at its entry limit and the entry being examined is corrupt. The test-only commit `b7cdb199fc5c878a3564c91b12fbbfb64184c6a8` reproduced a second bug: the downloader deleted the invalid entry but kept using the pre-deletion `packUsage` count, so the freed slot still appeared full and replacement was blocked. Card Regression run [#49972642320](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972642320) failed specifically at the new assertion `the invalid full-cache entry must not consume the only available slot`.
- Fixed in `05e4af4f96e3761add1f3e5e1fe6b5b9314aa489`: the cache inspection now distinguishes valid, missing and invalid entries. When an invalid pack entry is deleted, the downloader refreshes pack usage before applying the entry/byte cap. This prevents stale quota accounting from blocking the replacement.
- **Final push-triggered gates on exact head `05e4af4f96e3761add1f3e5e1fe6b5b9314aa489`:**
  - Artwork cache integrity [#49972754052](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972754052) — **PASS**.
  - Card Regression [#49972753907](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972753907) — **PASS**, including targeted card tests, complete unit/integration suites, desktop/mobile Phaser browser checks and production build.
  - Offline Core [#49972753992](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972753992) — **PASS**. Real offline boot/WASM/data, 3 Solo player Main Phase snapshots across 2 CPU turn cycles, real Pot of Greed/Torrential Tribute UI path, and Deck Editor save/YDK export/import/reload all passed.
- Matching PR-triggered gates: Artwork [#49972762739](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972762739) and Card Regression [#49972762648](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972762648) **PASS**. PR Offline Core [#49972762646](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49972762646) failed only the existing first-party request assertion on a `blob:` URL cancelled with `net::ERR_ABORTED`; the exact same code passed the full push-triggered Offline Core run above. No production duel or offline-network code was changed for this duplicate-trigger discrepancy.
- The earlier capacity-bound test failure is superseded by the passing full regression gate on `05e4af4...`; it is retained here as evidence of the bug and its resolution, not as a current failure.
- **Still NOT_DONE:** the complete 3,187-source pack download, total byte measurement and image-by-image decode audit. Current browser acceptance still stores one real full-card image (26,646 bytes) and verifies cache repair plus rejection of a genuinely MIME-less intercepted response. Alternate-art variants, bulk hologram assets, first-install airplane mode, Android/WebView and physical-device quota remain unverified.
- PR #14 remains Draft/open and stacked on PR #12. No merge to `main`, no deployment, and no protected multiplayer/worker/network source changes.


### 17 December 2026 — image-byte decode validation and offline acceptance stabilization

- A new real-Chromium negative case on test commit `a4a70b8ed95052d37500ce83f6f4492d5d3ae0d9` proved MIME-only validation was insufficient: the pack entry contained only 32 bytes of HTML while claiming `Content-Type: image/jpeg`; Chromium could not decode it, but the downloader treated it as cached. The dedicated run [#49974564904](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49974564904) failed on that exact assertion. This is direct browser-runtime proof of the defect.
- Production fix across `4cea71df3811a54e6b296340a962b40850617016`, `ee42242cfe4013ef7785d716fe6d5c7337617465`, `76d5b33047cfa8a75a0dc2bbcaf008348822508c`, and `80cfe005be67bc894bdcca420e6a8637c473266d`:
  - validate actual image decoding with `createImageBitmap` (and `Image.decode()` fallback) before accepting an unverified cached/downloaded image;
  - delete undecodable pack/view entries so the downloader can fetch replacements;
  - persist a local decoded-validation marker after a successful decode, avoiding repeated decode work on subsequent reads;
  - use the same validation in `readCached`, `hasCardArtwork`, pack repair checks, and pack coverage, so coverage counts decodable images rather than MIME-only entries.
- Browser acceptance now seeds a real catalog cache key with malformed bytes falsely labelled `image/jpeg`, invokes the actual Settings downloader, and verifies the replacement decodes. It also retains the HTML MIME-spoof repair and genuinely MIME-less response rejection checks.
- Offline Spell/Trap acceptance was also hardened without changing duel production code. Real CPU turns can create several optional `Chain?` windows, including a follow-up chain after Torrential Tribute is activated. The browser harness now re-reads live button coordinates, confirms the actual chain choice was submitted, and declines subsequent optional windows through the real `No` button before asserting the destruction event. Earlier failures on `7a5e6b1...` were test-harness cursor/window handling, not an OCGCore production failure; the corrected harness is `f575ebce4eed4500fc80daa249dec87b188bad73`.
- **All three push gates on exact head `f575ebce4eed4500fc80daa249dec87b188bad73`:**
  - Card artwork cache integrity [#49975903337](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49975903337) — **PASS**.
  - Card Regression [#49975903354](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49975903354) — **PASS**.
  - Offline Core [#49975903440](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49975903440) — **PASS**.
- **All three PR gates on the same exact head:** artwork [#49975907727](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49975907727), Card Regression [#49975907830](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49975907830), and Offline Core [#49975908016](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49975908016) — **PASS**.
- The final Offline Core log proves: offline boot and OCGCore/WASM/data, three real Solo Main Phase snapshots over two CPU turn cycles, Pot of Greed draws two, real Battle Ox Normal Summon, Torrential Tribute activation, destruction of Battle Ox and Mystical Elf, no external offline requests, and Deck Editor create/save/YDK export/import/reload/browser-restart. The current browser acceptance still stores only one real card image (26,646 bytes); this is not full-catalog completion.
- Source inventory remains test-verified at **3,151 unique full-card face URLs + 36 cropped field-art URLs = 3,187 sources**. The 3,151 count is one standard URL per unique passcode; alternate-art variants are not enumerated by the current manifest. The hologram shader is separate from this source list and no bulk hologram pack has been built.
- The repository is currently about 110,531 KB on GitHub. No 3,187-image binary pack has been committed into Git history; the full pack's actual total bytes have not yet been measured. Prefer measuring/building a separate generated asset archive or release/build artifact before deciding whether to bundle binaries into the repository or an APK.
- No native Android/Cordova/Capacitor project was found in the inspected tree. Android WebView, APK packaging, first-install airplane mode, and physical-device quota remain NOT_DONE.
- PR #14 remains Draft/open on `feat/local-card-artwork-pack-20261217`. `main` remains unchanged at `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; no merge or deployment.


### 17 December 2026 — reproducible full-catalog artwork archive builder

- Added `scripts/build-card-artwork-pack.mjs` and `.github/workflows/card-artwork-pack.yml` in commit `de457be0fd9ee1193fa3d4ac49ba28e530a2e422`; corrected the source-URL filename parser in `0737f67ffb5f48e71529a5ffb29eee334c7c6e04`.
- The dedicated push workflow opens the project through Vite, imports the real `cardArtworkCache.ts` downloader, uses the exact `cardArtworkPackSources()` catalog, downloads in batches with the app's one-request-per-second throttle, validates each response by browser image decode, retries missing catalog entries, and exports a ZIP plus a SHA-256 manifest. The workflow uploads the generated files as a 30-day GitHub Actions artifact; it does not add thousands of binaries to Git history.
- Full pack build [#49976716237](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49976716237) is **IN_PROGRESS** at the `Download, decode, and export the complete artwork catalog` step. No final saved count, archive size, or full-pack PASS is claimed yet. If the runner reaches its 1 GiB Cache Storage budget or the upstream source rejects entries, the workflow exports a partial manifest and marks the job failed rather than calling it complete.
- This is a build/export artifact only. The current app still uses the user-started Cache Storage downloader; the archive has not yet been wired into a production static-assets path or APK. That integration decision waits for the measured archive size and complete verification result.


### 17 December 2026 — playable-card artwork completeness and HTTP-only offline request accounting

- Added a catalog regression requiring every card in `CARDS` that is not in `NO_DUEL_DATA` to resolve to a passcode-backed full-card artwork source. Card Regression on exact head `fc31fa03f9a51e4eb30f8657007b7cc3509bf434` passed, so the playable-card catalog has no missing passcode-backed artwork IDs. The pack inventory remains 3,151 unique standard card-face URLs plus 36 field-art crops.
- An offline acceptance run exposed a false-positive in the test harness: Chromium reported `net::ERR_ABORTED` for two `blob:` URLs after image object URLs were revoked. Blob/data URLs are in-memory resources, not HTTP requests or external network dependencies. The `requestfailed` collector now scopes first-party network failures to HTTP(S) only; the test still fails on actual first-party HTTP(S) failures and still separately records third-party HTTP(S) attempts.
- A transient syntax error in the first protocol-filter edit was corrected in `fc31fa03f9a51e4eb30f8657007b7cc3509bf434`. No production networking or duel code was changed for this harness correction.
- **All three push gates on exact head `fc31fa03f9a51e4eb30f8657007b7cc3509bf434`:**
  - Card artwork cache integrity [#49977916456](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49977916456) — **PASS**.
  - Card Regression [#49977916460](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49977916460) — **PASS**, including the new playable-card artwork completeness test.
  - Offline Core [#49977916607](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49977916607) — **PASS**. The run proves offline OCGCore/WASM/data, 3 Solo Main Phase snapshots over 2 CPU cycles, Pot of Greed draw-two, Battle Ox summon, Torrential Tribute activation, destruction of Mystical Elf and Battle Ox, zero external offline requests, zero browser errors, and Deck Editor create/save/YDK export/import/reload/browser-restart.
- The Offline Core browser acceptance still stores one real full-card image (26,646 bytes) in its separate fixture. It does not substitute for the 3,187-source full-pack build currently running as [#49976716237](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49976716237).


### 17 December 2026 — final confirmation after HTTP(S)-only request filtering

- The corrected offline request collector and all preceding code passed both push and PR gates on exact head `4571e1a9defb8e7b1fcd4d6e9187c69cf4cf4d87`:
  - Push Card Regression [#49978473356](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49978473356) — **PASS**.
  - Push Offline Core [#49978473284](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49978473284) — **PASS**.
  - Push artwork integrity [#49978473232](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49978473232) — **PASS**.
  - PR Card Regression [#49978479113](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49978479113) — **PASS**.
  - PR Offline Core [#49978479080](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49978479080) — **PASS**.
  - PR artwork integrity [#49978479101](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49978479101) — **PASS**.
- The HTTP(S)-only collector change is therefore accepted by both independent workflow triggers; no first-party network failures or external offline requests were observed in the passing Offline Core run.
- The full 3,187-source image archive build [#49976716237](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49976716237) remains in progress at download/decode/export. Its final count and byte size are still pending.


### 17 December 2026 — documentation-only branch-topology commit revalidated

- Commit `31e61b2425cf79983897a178564eba862197ab08` changes only `docs/BRANCH_INTEGRATION_MAP.md`; it adds the live PR #11 → #12 → #14 dependency chain, divergent/superseded branch classifications, and mandatory no-regression integration rules.
- All six independent push and PR gates passed on that exact commit:
  - Push Offline Core [#49981038147](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49981038147) — PASS.
  - Push Card artwork cache integrity [#49981038119](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49981038119) — PASS.
  - Push Card Regression [#49981038135](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49981038135) — PASS.
  - PR Offline Core [#49981047677](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49981047677) — PASS.
  - PR Card Regression [#49981047686](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49981047686) — PASS.
  - PR Card artwork cache integrity [#49981047698](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49981047698) — PASS.
- These results validate the documentation-only branch update against the current PR stack; they do not mean the three PRs were merged or that the full card-art pack is complete.
- The separate full artwork pack run [#49976716237](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49976716237) remains in its download/decode/export step. It was still in progress at the latest poll; no artifact was available, and no full-catalog completion claim is made.


### 17 December 2026 — complete artwork pack verified and imported into the branch

- Full catalog pack workflow [#49976716237](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49976716237) completed **PASS**. It downloaded and browser-decoded all **3,187 / 3,187** sources: 3,151 full-card WebP faces and 36 cropped field-art JPEGs. There were 0 failed requests, 0 missing images, and no storage-capacity stop. Verified image bytes total **93,909,673 bytes (89.59 MiB)**.
- The workflow produced artifact ID `17082274971`, outer artifact size **189,160,809 bytes**, SHA-256 `a402ce3f316bd173b652ec039e0907553ea020fd42f27edd4b7b24a4baac1086`, retention until 16 January 2027. The nested card-artwork ZIP contains 3,187 image files plus its manifest. An independent container-side verification checked every file's byte count and SHA-256; all 3,187 matched.
- The verified files were imported into the feature branch at `assets/card-artwork/cards/` and `assets/card-artwork/field/`, with `assets/card-artwork/manifest.json`. The Git tree contains exactly **3,188 files**: 3,151 card faces, 36 field-art files, and one manifest; total tracked asset bytes are **94,893,587**. Import commit: `e7b9f5fec2d86fc05742dcc26594b274267f7b49`.
- The application now resolves normal card faces to same-origin `card-artwork/cards/<passcode>.webp` paths and field mats to same-origin `card-artwork/field/<passcode>.jpg` paths. The shared artwork loader permits these bundled same-origin assets to be fetched even when `navigator.onLine` is false, and local bundled downloads bypass the one-request-per-second throttle. Optional hologram overlays remain a separate path and are not included in this 3,187-image pack.
- A catalog regression now reads the committed manifest and hashes all 3,187 files, and checks that every card/field catalog URL maps to one packaged path. The new offline-local fetch/cache unit test passed.
- On exact code/test head `0276a676c85909e29c3ab0c88a84214e270631c2`, Card Regression passed on both push [#49986166110](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49986166110) and PR [#49986172793](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49986172793), including the full unit/integration suites, the 3,187-file manifest/hash test, and production build. The separate full-pack workflow was updated to normalize the Node-side localhost catalog URLs to the Vite test server and to preserve the cards/field passcodes when exporting; its rerun [#49986166104] and the cache-integrity/offline-core runs were still in progress at the time of this documentation update.
- The committed assets are included by Vite's public assets directory, but are intentionally not added to the 64 MiB core offline-precache manifest. The user-controlled Settings pack downloader can cache them into the separate full-pack Cache Storage; the Android/WebView first-install and physical-device behavior still require dedicated tests. This is not yet an APK.
- PR #14 remains Draft/open and unmerged. Main remains unchanged at `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.

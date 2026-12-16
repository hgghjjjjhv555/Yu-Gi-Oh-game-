# Offline-first dependency inventory and acceptance — 2026-12-16

**Status:** browser-level offline acceptance PASS for the tested local Solo paths; Android/native acceptance NOT_RUN.  
**Branch:** `test/offline-ocgcore-runtime-20261216`  
**PR:** https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/11  
**Tested commit:** `1c30b74a793a9e0785f5cd8fc20cec885638bc78`  
**Main/base at PR creation:** `e7ecd47924abd2d71ef61b1ba823856528bdbc03`

## 1. Verified evidence

- Offline core push run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49904133445 — PASS.
- Offline core PR run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49904154772 — PASS.
- Card regression run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49904154782 — PASS; 28 integration tests passed, 0 failed; production build completed.

### Offline browser acceptance

The browser tests first install/cache the application while online, then take the same Chromium context offline and reload it.

- Precache: **174 files / 30.11 MiB**, below the 64 MiB configured ceiling.
- App shell, OCGCore WASM initialization, trimmed duel data and revision: PASS offline.
- Regular Solo: Title -> Solo -> real RPS -> Main Phase 1 -> legal OCGCore Normal Summon -> field projection: PASS offline.
- Real Phaser Spell/Trap flow: Pot of Greed selected from the actual hand sprite/menu; OCGCore's real SELECT_PLACE prompt handled by selecting a legal Spell & Trap Zone; activation event and two additional draw events verified.
- CPU battle response: Battle Ox attacked the player's Mystical Elf; the actual Chain? dialog offered Set Mirror Force; the player selected it; OCGCore emitted activation and destroyed Battle Ox.
- The complete tested Spell/Trap scenario remained offline: `navigator.onLine === false`, **zero third-party request attempts**, zero browser errors.
- These are two-turn / selected-action acceptance paths, not a claim that every possible full duel has been completed.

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
| Card-face images | Remote HTML/Phaser image requests are skipped; the local card back remains the fallback. |
| Remote field artwork | Skipped; procedural field-mat rendering remains available. |
| OCGCore / local duel | Loads from the precached same-origin WASM and duel-data assets. |

Before adding these gates, the browser captured actual third-party attempts during offline play: Google Tag Manager/Analytics, Google Fonts, Sentry, YouTube IFrame API, and wsrv.nl card art. After the gates, the new exact-head acceptance output reported `externalOfflineRequests: []`.

This is a browser-context test. It does not prove every device/browser implements `navigator.onLine` identically or that no native platform service contacts the network.

## 3. Card artwork and local asset plan

- The application still does **not** contain a full local library of card faces.
- The normal offline fallback is the local card back; anime card frames/icons and the procedural field mat are local assets.
- Do not bulk-download and commit the full card-image set into the public repository until provenance and redistribution rights are verified.
- Preferred implementation: a bounded per-device persistent image cache (Cache API/IndexedDB), populated lazily when a card is actually viewed online, with checksums/metadata, quota-aware eviction, request deduplication, CORS/error fallback, and a local card-back fallback. Keep the image cache separate from the essential 64 MiB app/core precache.
- Verify source terms and image permissions before packaging any artwork for redistribution. A device cache and a public repository asset pack are different distribution decisions.
- Localize permitted fonts and licensed field/UI assets separately; current offline fonts intentionally fall back to system fonts.

## 4. Remaining gaps — not proven

- Android APK/Capacitor/WebView packaging and installation: NOT_RUN.
- Cold first launch in airplane mode with no prior online install/cache: NOT_RUN.
- Full multi-turn Solo duel to a natural win/loss, across multiple card/effect combinations: NOT_RUN.
- Offline Deck Editor import/export/save/reload and storage-corruption recovery: NOT_RUN.
- Android low-storage, cache quota, process kill/restart, update/rollback, low-memory GPU/texture behavior and physical touch: NOT_RUN.
- Full card-art local persistence and field-art local persistence: NOT_IMPLEMENTED.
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
- PR #7 is the integrated player-feedback + SELECT_SUM response-validation slice. Use #7 **or** the separate PR #5 and #6, not both.
- PR #9 adds per-attack identity for Smart chain response windows. It overlaps OCGCore adapter files with #7 and #11.
- Integrate #7 and #9 into a fresh branch based on the validated offline branch, in sequence, then run offline-core, card-regression, browser, and combined integration checks together. Do not blindly merge whole files.
- PR #2 remains an extraction/audit source, not a wholesale merge candidate. The large `audit/engine-quality-roadmap-20261123` branch is heavily diverged; extract only narrow reviewed changes (e.g. image lifecycle/texture-memory tests, card manifests, specific proven engine fixes).
- PR #4 is documentation/extraction guidance. The standalone offline dependency inventory branch is documentation-only and should not be merged separately if this document is kept in PR #11.

## 7. Safety and merge status

No changes were made to protected Multiplayer, Workers, APIs, accounts, rooms, relays, TURN, chat/messages, Replay or Spectator source. No production secrets were used. PR #11 remains Draft/open. **Nothing has been merged into `main`.**

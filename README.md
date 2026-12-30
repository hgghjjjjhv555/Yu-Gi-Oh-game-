# YGO Duel Origins — Local Solo Edition

A browser-based Yu-Gi-Oh! solo duel game built around the OCGCore WebAssembly engine and classic-era rules.

This branch is intentionally a **local-only Solo edition**. Its entry points are Solo Duel, Deck Builder, Replays and Settings. Multiplayer, public rooms, lobby chat, relay/TURN services, Discord accounts, online statistics, external music, analytics, geolocation lookups, About and What's New screens are not part of this build.

## What remains available

- Duel a CPU opponent using the OCGCore rules engine and local Lua card scripts.
- Build, edit, import and export decks locally in the browser.
- Watch CPU-versus-CPU duels and use local replay tools.
- Choose the supported interface language, including Arabic RTL.
- Use the locally bundled interface art, fonts, portraits, flags, effects and sound files.
- Continue without card-face images. Card faces intentionally fall back to the local card back; Field Mats use their local procedural appearance. No card-image CDN, proxy or first-run image downloader is used.

## Local runtime and network boundaries

The shipped runtime uses same-origin files only. The production offline build applies a same-origin Content Security Policy and installs a Service Worker for the application shell. After the web app has been loaded and its Service Worker installed once, the cached app can reload offline. An Android WebView package reads its packaged resources without needing a first-launch network fetch.

The trimmed OCGCore runtime data is stored in `assets/ocgcore/duel.json.gz` with a revision stamp, manifest, SHA-256 verification and upstream licence notices. The full upstream database and transient checkouts are not tracked. A clean clone validates and uses this committed runtime bundle; it does not fetch Project Ignis during startup or build.

A source build also needs Node.js 24 and the locked npm dependencies in `package-lock.json`. A clean machine without a package cache may need a one-time npm installation before it can build. These are build-tool requirements; the shipped local runtime does not use external services.

### Requirements

- Node.js 24.x
- npm
- The dependencies in `package-lock.json`

### Run locally

```bash
npm ci
npm run dev
```

To produce an offline production bundle:

```bash
npm run build:offline-app
npm run preview
```

For a pre-provisioned environment, `npm run dev:offline-app` starts the same local-only application. `npm run audit:offline-resources` verifies the bundled engine, local asset groups, manifest and absence of card artwork.

## Offline and Android status

- The Android WebView bundle path is tested in Chromium CI, including OCGCore resources and blocked off-origin requests.
- No APK is built automatically. The Android workflow is manual-only and is not run as part of this code change.
- Physical Android/WebView acceptance still requires a real device test.
- A web-hosted app needs its first same-origin page/resource load before browser offline caching can take over; a packaged Android app does not have that web-host first-load dependency.

See [the local-only release notes](docs/LOCAL_ONLY_RELEASE_AR.md) and [the offline reconciliation audit](AUDIT/OFFLINE_RECONCILIATION_2026-12-30.md) for verified boundaries and remaining build requirements.

## Project structure

- `assets/`: local fonts, portraits, flags, UI art, SFX and translated card text.
- `assets/ocgcore/`: the trimmed, pinned OCGCore runtime bundle and licence metadata.
- `src/engine/`: CPU decisions and the legacy TypeScript simulator.
- `src/ocgcore/`: OCGCore bridge, catalog, choices and duel lifecycle.
- `src/scenes/` and `src/ui/`: Phaser duel scene, local board rendering and controls.
- `src/app/`: title, setup, deck editor, replay and settings screens.
- `scripts/`: provisioning guards, builds, audits and regression tests.
- `tests/`: engine, UI lifecycle, route and offline regression coverage.

## Quality checks

```bash
npm run test:unit
npm run check
npm run test:integration
npm run test:browser:routes
npm run test:worker-disabled
npm run audit:offline-resources
```

## Latest verified local-only status (30 December 2026)

CI [#1483](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52836006644) passed all 36 Node quality-job steps on code/test HEAD `ce091b0186242d53a51bc410fac9c5a9f7049e3a`. The workflow then refreshed OCGCore manifest/revision in [`164f175`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/164f175000861a1360824f73c35a32662571b46d). Full CDB/Lua data is prepared transiently in CI for extended integration tests only; normal local runtime uses the committed trimmed bundle. Card-face art is intentionally omitted and falls back to local visuals. Multiplayer/Discord/relay/TURN are removed from this branch. No APK or physical Android test was performed. See [the full Arabic offline audit](AUDIT/OFFLINE_RECONCILIATION_2026-12-30.md).

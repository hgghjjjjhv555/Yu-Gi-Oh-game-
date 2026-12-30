<div align="center">

<img src="assets/ui/duel-origins-logo.webp" alt="YGO Duel Origins" width="560">

### A browser-based Yu-Gi-Oh! dueling game

Build your deck, pick a duelist, and play against the CPU with a rules engine modelled on 2004-era rules.

![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Phaser](https://img.shields.io/badge/Phaser-3.90-FF4F00)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

**[Play now](https://duelorigins.online)** · [Discord](https://discord.gg/VYfWyXyRuf) · [Trailer](https://github.com/Ademking/YGODuelOrigins/raw/main/docs/media/trailer.mp4) · [YouTube](https://www.youtube.com/watch?v=HZ72t1aUXQE) · [Getting started](#getting-started) · [Scripts](#scripts) · [Changelog](CHANGELOG.md)

</div>

## Project engineering status

For the live branch/CI baseline, ordered next tasks, findings, INBOX and generated mindmap, start at [PROJECT_HUB.md](PROJECT_HUB.md).

## Version 1.5.0 — Accounts and online stats

Discord sign-in, online duel records, dorms and the lobby leaderboard are available through the optional Cloudflare Worker services. Casual peer-to-peer duels remain available without an account. See the [multiplayer deployment and service configuration](docs/MULTIPLAYER.md).

## Version 1.4.0 — Nine languages

The game is translated into Brazilian Portuguese, French, Spanish, German, Italian, Russian, Arabic and Indonesian; pick one with the flag button on the title screen. Card names and text use Konami's official translations in French, German, Italian, Portuguese and Spanish, and the Arab Duelists community's in Arabic, which reads right to left with its own font. See the [changelog](CHANGELOG.md).

## Version 1.3.0 — Phones, speed and smarter CPUs

Every screen has a portrait layout for phones held upright, with the duel board at full width, a larger hand and larger prompts. The engine's card data is about 7x smaller and loads in the background, and the canvas is sized to the screen. CPU opponents now use their traps and pick sensible targets, and Ring of Destruction plays by its 2004 text. See the [changelog](CHANGELOG.md).

## Version 1.2.0 — Online duels

**Online Duel** on the title screen opens a live lobby: pick a name, a deck and an avatar, challenge anyone online or invite a friend with a room link, and duel in real time with chat, GIFs, emotes, per-player clocks and rematches. Players need no account for casual duels, and game decisions are exchanged peer to peer over WebRTC. The repository also includes optional Cloudflare Worker services for the game's relay, TURN credentials, Discord sign-in and online stats; those features need separate Worker/D1 configuration. This is casual play, with no server-enforced anti-cheat. See [multiplayer architecture and limitations](docs/MULTIPLAYER.md).

## Version 1.1.0 — OCGCore duels

Duel Setup and CPU versus CPU use OCGCore WebAssembly through the original Phaser duel scene. Project Ignis Lua handles card effects and legal actions in the browser. Decks retain their existing saved IDs and are mapped to Project Ignis passcodes on duel entry. Duels use the core's GOAT rules flags with Duel Origins' existing deck pool. Card text and rulings come from the pinned Project Ignis revisions, so historical errata can differ from the original simulator.

The original board, card controls, and debug setup are connected to OCGCore through a state and event adapter. The legacy simulator remains in the source tree for its existing tests.

## Trailer

<p align="center">
  <video src="https://github.com/Ademking/YGODuelOrigins/raw/main/docs/media/trailer.mp4" controls width="100%"></video>
</p>

<p align="center">
  <a href="https://www.youtube.com/watch?v=HZ72t1aUXQE">
    <img src="https://img.youtube.com/vi/HZ72t1aUXQE/hqdefault.jpg" alt="Watch on YouTube" width="480">
  </a>
</p>

## Features

- **Duel against the CPU** with a rules engine and AI that follow 2004-era rules. Both players start with five cards. The first player draws during their first Draw Phase but cannot attack on the first turn.
- **Deck editor** with paged card browsing and decks saved in the browser.
- **About 3,150 runtime catalog entries.** Live duels execute Project Ignis Lua card scripts through OCGCore/WASM. [`docs/EFFECTS.md`](docs/EFFECTS.md) distinguishes the live engine from the legacy TypeScript simulator.
- **41 CPU opponent presets**, spanning Duel Monsters and GX characters plus archetype decks, with character portraits and revised themed deck recipes.
- **Holograms** for face-up monsters, toggled from **Menu → Holograms** during a duel.
- **Sound and visual effects**, including a Fusion vortex, Ritual circle, Exodia effects, and a 3D dice roll.

## Rules, formats, and card availability

The default duel uses 2004-era mechanics, including the first-turn draw and turn-player ignition priority after a successful summon. The card pool includes later releases. Every playable card is available in the Deck Editor from the start.

The pool includes cards from 2006 sets such as Cyber Dragon Fusion support in Cyberdark Impact and Destiny HERO support in Enemy of Justice and Power of the Duelist. The original Six Samurai from Strike of Neos are playable. Search for Irou, Kamon, Nisashi, Yaichi, Yariza, or Zanji in the Deck Editor. Grandmaster, Spirit, Chamberlain, Return, Cunning and Six Samurai United are also available.

A Goat preset would use the April 2005 Forbidden and Limited List, the Goat card pool through The Lost Millennium and cards legal at the 2005 World Championship, and period-specific rulings. An Edison fork would use the April 2010 SJC Edison card pool and March 2010 list. The source card definitions and passcode aliases are in `src/data/sourceCards.ts`, `src/data/ygoCatalog.ts` and `src/data/passcodeAliases.ts`; live duel mapping is handled by `src/ocgcore/catalog.ts`. Deck legality is handled by `src/data/decks.ts` and `src/data/banlist.ts`. Live duel timing, effects and summoning legality are handled by OCGCore through `src/ocgcore/`; `src/engine/duel.ts` contains the separate legacy simulator. Implement Synchro Summons and historical card-text variants before treating an Edison fork as format-compatible.

## Getting started

Requirements: [Node.js](https://nodejs.org/) 24.x and Git. The ordinary development and production workflows may use the network during provisioning: npm packages are installed from the lockfile, and the first OCGCore preparation fetches pinned Project Ignis CardScripts, BabelCDB and Distribution revisions. No database server is needed for local Solo play.

For the standard development build:

```bash
npm install
npm run dev
```

Open the URL Vite prints (port 5173 by default).

### Android APK for phone-only installation

A debug APK is built automatically by GitHub Actions on the `audit/engine-quality-roadmap-20261123` branch. On an Android phone, open the repository's **Actions** tab, select **Android APK (offline Solo)**, open the latest successful run, and download the `android-debug-apk` artifact. Extract the ZIP and tap `YGO-Duel-Origins-offline-debug.apk` to install it. Android may ask permission for the Files app or browser to install an APK downloaded from outside Play Store.

The APK bundles the offline app shell and OCGCore data, but not copyrighted card artwork. After first launch, open **Settings → Offline card images** and tap **Download images to this device**. Confirm over Wi-Fi; the complete set is about **462 MB** (3,190 card faces and 36 Field Mat crops). Keep the screen open. The process saves images locally and can resume without downloading already-saved files again. After Settings reports completion, the Solo game can be reopened in Airplane mode.

The offline image setup makes a one-time, user-approved download from the image source into a separate persistent Service Worker cache. Normal gameplay uses same-origin local paths. The app requests persistent storage, but Android/browser storage policies may still evict cached files. Online multiplayer and its online services are not available in this offline-only APK.

This APK is debug-signed for direct installation, not a Play Store release. A future build may have a different temporary signing key and may require uninstalling the prior test APK first; uninstalling clears saved decks and cached images, so export decks before upgrading. Physical Android device acceptance is still pending; a successful GitHub APK build is not proof of a real-device pass. See [Android APK and offline acceptance](docs/ANDROID_WEBVIEW_OFFLINE_ACCEPTANCE.md).

### Network-free / offline-only build

For a desktop build machine, the one-time provisioning command is:

```bash
npm run offline:provision
```

It installs the locked npm dependencies, prepares pinned OCGCore data, downloads and verifies the image pack, and builds the offline-only production app. It needs a connection only for this initial provisioning.

On Android, use the APK instructions above instead of desktop commands. The APK workflow builds OCGCore and the offline app shell in GitHub Actions. It does not include raw card images in the public artifact. The player downloads those images from within Settings once, after installing the APK.

The Service Worker installs and verifies the same-origin app shell before displaying the main menu. It caches approved images separately and survives app-shell cache updates. Missing local resources return explicit 504 diagnostics rather than falling back to a CDN at runtime.

See [the current offline audit](AUDIT/OFFLINE_RECONCILIATION_2026-12-30.md) for the verified boundaries.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the standard development server |
| `npm run build` | Type-check and build the standard game into `dist/` |
| `npm run dev:offline-app` | Start the local-only development variant; requires local OCGCore data |
| `npm run build:offline-app` | Build a local-only production app with a same-origin precache |
| `npm run prepare:ocgcore` | Prepare the pinned OCGCore card database and Lua bundle |
| `npm run cards:images:setup` | One-time download and verification of the local full-card and Field Mat JPEGs |
| `npm run cards:images:restore -- --pack-dir ... --private-key ...` | Decrypt, restore and fully verify the private image pack without downloading artwork |
| `npm run cards:images:verify` | Verify the installed JPEG files, manifest, hashes, sizes and dimensions |
| `npm run preview` | Serve the production build locally |
| `npm run check` | Run the engine self-test |
| `npm test` / `npm run test:unit` | Run source-level unit tests |
| `npm run test:integration` | Prepare pinned OCGCore data, then run tests requiring the real generated duel data/WASM |
| `npm run test:ocgcore` | Run the focused OCGCore Lua and premade-deck integration suite |
| `npm run test:all` | Run unit tests, prepare OCGCore and run the full integration suite |
| `npm run fuzz` | Run randomized duel simulations |
| `npm run coverage` | Regenerate the per-card effect report in `coverage/effects.json` |
| `npm run import:ygo` | Rebuild the card data from bundled sources |
| `npm run import:card-text` | Import official translated card text into `assets/i18n/cards/` (maintenance task; uses external sources) |
| `npm run verify:original` | Compare the engine against the untouched baseline in `.recovery/original/` |

## Project structure

```
assets/              Local fonts, sound effects, UI images and translations (served to the browser)
docs/                Architecture, audit and card-effect documentation
game-data/           Card database files read by importers (not shipped in builds)
scripts/             Card importers, asset downloaders, coverage and verification scripts
src/
  engine/            Duel rules, AI, and self-test
  data/              Card catalog, card effects, and premade decks
  scenes/            Phaser scenes (title, setup, deck editor, duel, watch)
  ui/                Board, card panel, effects, sound, and theme
tests/               Engine, card, scene, offline and integration tests
worker/              Optional Cloudflare Worker, relay, accounts, and TURN endpoints
worker/migrations/   Versioned D1 migrations
wrangler.jsonc       Worker, Durable Object, D1, and rate-limit bindings
wrangler.preview-migrations.jsonc  D1 migration target for the isolated preview database
```

## Card data

The raw data folders (`game-data/`, `.recovery/`) and the `.xlsx` and `.csv` source files are not in this repository. Copy them into the project folder to run the importers, `npm run verify:original`, or `npm run coverage`.

- `src/i18n/` holds interface translations. Card names and text are loaded from local JSON files under `assets/i18n/cards/`; the game falls back to its built-in English text if a translation file is unavailable.
- `src/data/sourceCards.ts` and `src/data/ygoCatalog.ts` hold card names, stats, printed text, and passcodes. They are generated by `npm run import:ygo` from the card database in `game-data/data/`.
- `game-data/online-cards.json` contains extra catalogue cards from the spreadsheet source; regenerate it with `python scripts/xlsx-to-json.py` (requires `openpyxl`).
- `src/data/passcodeAliases.ts` and `src/ocgcore/catalog.ts` map project IDs to OCGCore passcodes. Import tooling reads the original card sources in `game-data/data/`.
- **Live duel card behaviour** is executed by OCGCore/WASM using the pinned Project Ignis database and Lua scripts, with project-specific adjustments in `src/ocgcore/overrides.ts`. `scripts/prepare-ocgcore.mjs` and `scripts/trim-ocgcore.ts` generate the local browser data bundle in `assets/ocgcore/duel.json.gz`. This generated directory is Git-ignored and must be provisioned before a clean offline build.
- Card faces and Field Mat artwork resolve only to same-origin paths: `/cards/full/<passcode>.jpg` and `/cards/cropped/<passcode>.jpg`. There is no runtime YGOPRODeck, wsrv.nl or jsDelivr image fallback. The current image-pack plan is 3,190 unique full faces and 36 cropped Field Mat files; see [assets/cards/README.md](assets/cards/README.md). The actual JPEG folders are not committed to this public repository.
- UI fonts are local Tektur and Cairo files under `assets/fonts/`. Sound effects are local under `assets/sfx/`; card backs, icons and the hologram overlay are local under `assets/ui/`. The current Solo runtime does not require Google Fonts.
- YouTube music, player avatars, GIF search, Discord account features, Nostr relays and WebRTC/TURN are online/optional features. The offline-only build removes or disables those entry points. Sentry and IP geolocation are also disabled by the offline build wrapper unless a different deployment explicitly opts in.

## Deploying

The browser game is built into `dist/` and can be served by a static host. The optional Cloudflare Worker in `worker/index.js` supplies `/relay`, `/turn`, `/auth/*` and `/api/*`; when those features are enabled, route those paths to the Worker at the same origin as the browser app and configure its D1 database and secrets. `wrangler.jsonc` describes the Cloudflare deployment. A static-only host does not provide those Worker-backed services. Opening `index.html` directly as a file is not supported.

Saved decks and settings live in the browser's local storage, so they do not travel with a copied folder.

## Community

Questions, bug reports, and duel partners are welcome on the [Discord server](https://discord.gg/VYfWyXyRuf).

## Disclaimer

This is a fan project for learning and play. It is not affiliated with or endorsed by Konami, Shueisha, or the Yu-Gi-Oh! trading card game. Yu-Gi-Oh! and all card names, artwork, and related trademarks belong to their respective owners.

OCGCore integration was inspired by [RyannDaGreat/YuGiOh](https://github.com/RyannDaGreat/YuGiOh). Dependency and card-data sources are [ocgcore-wasm](https://github.com/n1xx1/ocgcore-wasm), [EDOPro core](https://github.com/edo9300/ygopro-core), and the two pinned Project Ignis repositories in `scripts/prepare-ocgcore.mjs`. The generated bundle includes the CardScripts license.

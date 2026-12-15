# TASK-003 zero-value source preflight and TASK-010 offline runtime inventory

Date: 2026-12-15  
Audited branch: `audit/engine-quality-roadmap-20261123`  
Audited HEAD: `dc40900046dcf46b8513b8a6d72c4c4866eda7f9`  
Pinned CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`

## 1. TASK-003 — zero-contribution source preflight

### Method and boundary

Reviewed the direct official `SelectWithSumEqual` callers identified in the pinned CardScripts source, then fetched their exact files at the pinned revision. Also reviewed the shared `proc_ritual.lua` helper. No Core messages, card values, CDB rows, or cancellation state were fabricated. This was a source-level eligibility preflight, not a live duel test.

### Findings

- No official caller in the reviewed set establishes a valid, selectable zero-valued contribution that could be used as an authentic zero-half/zero-component regression fixture.
- Several callers explicitly require a positive level or a level-bearing card:
  - Puppet Magic (`c40703393.lua`) requires `lv>0` for the selected target and `GetLevel()>0` for removal candidates.
  - Ancient Gear Factory (`c30435145.lua`) uses `HasLevel()` for removal candidates and a positive-level hand target.
  - Tokusano Shinkyojin (`c50357013.lua`) requires `HasLevel()` and eligible Hand/MZONE cards.
  - Speedroid Wheel (`c12148078.lua`) requires `HasLevel()`.
  - Stardust Shimmer (`c89181369.lua`) requires `HasLevel()` on removal candidates.
  - Level Resist Wall (`c86133013.lua`) requires `HasLevel()` on the destroyed target and constrains Deck candidates by level.
  - Spacetime Transcendence (`c39041729.lua`) uses `lv>0` for the target and `HasLevel()` for removal materials.
  - The reviewed Deck summon scripts `c56343672.lua` and `c82197831.lua` explicitly require positive Levels.
- Benghalancer (`c73345237.lua`) and Protectcode Talker (`c58036229.lua`) use `Card.GetLink`, with eligible Link materials and bounded positive Link values. Their existing real-Core tests cover Link-value selection, not a zero Level case.
- Other callers restrict their candidate pools to particular main-Deck or card classes (including Infernoids, Normal Cyberse monsters, FIRE Warriors, Rock monsters, and Nekroz Ritual monsters). The reviewed filters and locations did not yield a defensible official zero-value fixture. Some do not spell out `HasLevel()`; that omission alone is not evidence that a legal zero-value candidate exists.
- The Nekroz Kaleidoscope path (`c51124303.lua`) filters ritual material candidates and, when using Extra Deck material, separately requires `HasLevel()`.
- The generic ritual helper clamps the selected Ritual monster's required Level to at least 1 before its equal/greater selection path. The already-proven Ritual Raven packed positive alternate values remain positive-value evidence, not zero-half evidence.

### Disposition

Zero-contribution: no authentic official-card fixture was established, so no zero-contribution runtime test was added and no production change is justified.

Pointer/zone order now has bounded authentic proof in [Diagnostic #307](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49619227876), with the full application gate also passing in [CI #1272](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49619227886). The diagnostic uses the original pinned Puppet Magic script and real OCGCore WASM. It sets up the same four physical Monster Zone candidates in two different field orders: the semantic candidate set is identical, but Core emits a different candidate order. The natural-order valid response is accepted with zero RETRY; the second duel deliberately submits an invalid control response, receives one natural Core RETRY, then accepts the valid response. Two additional original Tokusano Shinkyojin Hand/Monster-Zone combinations both resolve with zero RETRY. This proves those bounded physical-order and mixed-zone cases; it does not prove every zone/pointer permutation.

The separately labelled in-memory synthetic mandatory-list fixture remains a test-contract check only. It is not evidence of an official card with mandatory SELECT_SUM materials; the pinned official scan still found no such non-empty mandatory caller.

Keep TASK-003 OPEN and SELECT_SUM PARTIAL / NOT_PROVEN because zero-contribution coverage, universal pointer/zone-order coverage, and official mandatory-group behavior remain unresolved. No production change is justified.

Next TASK-003 action: retain the new bounded permutation evidence and continue only if another pinned official script yields a materially different candidate source/zone or pointer-order path. Do not manually reorder Core prompt arrays or manufacture candidate groups.

## 2. TASK-010 — first-pass offline/runtime dependency inventory

### Local resources and engine path

- The app shell, menus, local portraits, card backs, icons, flags, sound effects, God-card artwork, anime card frames, and translation JSON files are in the repository's `assets/` tree.
- OCGCore's full source bundle is prepared at build time. `scripts/build.mjs` trims it for the game and removes the full `dist/ocgcore/data.json.gz`; the runtime uses the trimmed `ocgcore/duel.json.gz` and the pinned `ocgcore-wasm` WASM module.
- `src/ocgcore/runtime.ts` currently fetches the trimmed card/script bundle from `import.meta.env.BASE_URL + ocgcore/duel.json.gz`, and initializes WASM through the bundled WASM URL. The Title screen starts this load in the background after 800 ms. A failed download becomes `DownloadError`.
- Translated card text is loaded from the same-origin `assets/i18n/cards/<locale>.json`; if unavailable, the game falls back to English card text.
- The game has local card backs and local anime frames, but card faces are loaded on demand from the external card-image service. Missing art leaves the card back in place.
- No service-worker, Workbox, or web-app manifest file was found in the audited repository tree. There is no evidenced app-shell/offline cache strategy or guaranteed cold-start offline path.

### Runtime external services and when they are used

| Service / host | Purpose | Trigger observed in source |
|---|---|---|
| Google Tag Manager (`googletagmanager.com`) | Page analytics/tag manager | Script is included directly in `index.html` at page load |
| Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) | Tektur/Cairo interface fonts | Stylesheet/preconnect in `index.html`; Cairo is requested for Arabic text |
| Sentry (`sentry.io`) | Production error and warning telemetry | `initMonitoring()` runs at app boot in production; event delivery is telemetry-dependent |
| YouTube IFrame API (`youtube.com`) | Background music playback | First pointer/keyboard interaction starts playback when saved music state is enabled |
| Card art via `wsrv.nl` → YGOProDeck image host | Card-face images | Lazy/on-demand when cards are shown |
| Discord CDN, `ygopro.online` via `wsrv.nl` | Player avatars | Lobby/player portrait rendering |
| `flagsapi.com` / `flagcdn.com` | Country flag images | Lobby and duel profile rendering |
| `api.country.is` | IP-derived country lookup | Lobby screen calls `lookupCountry()`; result is cached in localStorage |
| Public Nostr relays + `wss://duelorigins.online/relay` | Lobby presence, chat, invites and signaling | Entering the live lobby; signed ephemeral events |
| Trystero relay infrastructure | Peer discovery/signaling | Private room or spectator connection |
| Same-origin `/turn` → Cloudflare Realtime TURN API | Temporary ICE/TURN credentials for relayed WebRTC | Creating/joining a private room or spectator session |
| Same-origin `/api/*` and `/auth/*` → Cloudflare Worker/D1 | Account, team, leaderboard and duel result records | `/api/me` is requested during app boot; writes occur on sign-in/team choice/online duel lifecycle |
| Discord OAuth/API and Discord webhook | Sign-in, guild role, duel result posting | User-initiated sign-in and post-duel/account flows |
| Klipy API and Klipy/GIPHY media CDNs | GIF search and reaction media | GIF picker/search and message rendering |

### Automatic versus optional network activity

- At page load, the HTML requests Google Tag Manager and Google Fonts.
- At app boot, `main.ts` initializes production Sentry and calls `loadAccount()`, which requests same-origin `/api/me` even when the player is signed out.
- The Title screen begins loading the OCGCore runtime and trimmed duel bundle from the deployment's same-origin static assets.
- The music player does not load YouTube immediately at module mount, but its one-time first pointer/keyboard listener starts playback if the saved music state is enabled. This can occur on an unrelated first tap.
- Opening the lobby triggers country lookup and creates the Nostr lobby transport; this is where public relay traffic, player presence and profile images become relevant.
- Creating/joining a private duel or spectating fetches the duel revision and TURN credentials, then uses Trystero/WebRTC.
- Card faces and remote profile images are lazy/on-demand; GIF API calls are tied to the GIF UI.

### Offline readiness conclusion

- Local solo duel logic and trimmed OCGCore data are architecturally separable from accounts, Nostr, Trystero, TURN, Discord, GIFs, country lookup, music and telemetry.
- The current web app is **not cold-start offline-ready**: no service-worker/app-shell cache was found, and the runtime explicitly fetches the trimmed duel bundle from the hosted base URL. A prior browser HTTP cache is not a reliable offline delivery contract.
- Even if the app shell and engine are packaged, card faces, Google fonts, music, analytics/telemetry, country/flags, profile images and GIFs will remain missing or will attempt remote requests unless they are bundled, cached under an explicit policy, or disabled/fallbacked in offline mode.
- Online lobby, matchmaking, spectators, TURN relay, Discord account and server-recorded statistics necessarily remain unavailable without network access.
- Build preparation itself has network dependencies: `scripts/prepare-ocgcore.mjs` fetches pinned ProjectIgnis CardScripts/BabelCDB repositories and ProjectIgnis Distribution locale files unless local source directories are supplied via `OCG_SCRIPTS_DIR`, `OCG_DATABASE_DIR`, and `OCG_LOCALE_DIR`. This is a build-time dependency, distinct from runtime offline behavior.

### Recommended next engineering sequence

1. Define the offline acceptance boundary: solo duel, deck editing, settings and local persistence should work; all online/account/GIF/music/geolocation features should be optional or clearly disabled offline.
2. Remove or gate page-load analytics and external font requests for the offline/privacy build; bundle licensed font files locally.
3. Package the generated trimmed `duel.json.gz`, WASM, app shell and required static assets inside the APK, and replace the hosted-URL-only runtime loading path with a verified local asset path for Android.
4. Decide the card-art policy: package an appropriately licensed local subset/full set, or provide a deliberate cached/lazy fallback. Do not claim all artwork is offline until measured.
5. Add a deterministic cache/package manifest with sizes, hashes, provenance and license records; do not assume browser cache survives installation/restart.
6. Add airplane-mode acceptance: cold launch, engine load, deck open/edit/save/reload, and several complete CPU duels with no external requests. Separately verify graceful absence of optional online features.

### Scope limitations

This is a source/configuration inventory, not a packet capture, APK test, physical Android test, or offline cold-start acceptance run. It does not establish exact APK size, complete asset licensing, or whether every external host is contacted in every deployment. No production source, workflow, main branch, or PR merge was changed by this audit report itself.

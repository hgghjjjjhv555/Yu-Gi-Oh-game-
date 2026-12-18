# TASK-007 — CI #1271 card/CDB/Lua/art/Arabic provenance reconciliation

Date: 2026-12-15  
Branch: `audit/engine-quality-roadmap-20261123`  
Source/test HEAD: `b464a21c13bba14500e6bf04c282331966a960c8`  
Full quality gate: [CI #1271](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49618039458)  
Manifest artifact: `16918181408`, 2,624,177 bytes, SHA-256 `36cbba0a6b755b95c5a4dab8ae47a3cfa6863567fb3db2f06b7004c7e352c9b1`  
Pinned OCGCore bundle source: CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`; BabelCDB `172462f1e7405c7544cc256471d3310df6e6b7c3`.

## 1. Reproducible validation boundary

CI #1271 passed 24/24 application quality steps on the exact HEAD above. It prepared the pinned OCGCore bundle and generated the card coverage manifest from that build. The artifact is the source for the counts below; this report does not treat source references, configured URLs, or names as proof of playable data, successful image retrieval, or licensing.

CI #1271:
- Unit tests: 872 passed, 0 failed, 0 skipped.
- Integration tests: 195 total; 192 passed, 0 failed, 3 skipped.
- Seeded real OCGCore fuzz: 100/100 duels; 71,639 prompts and 71,639 submitted/accepted responses; 0 unanswered; 0 rejected; 0 chain snapshot mismatches; 0 UID-move identity mismatches; 0 field-state mismatches.
- CPU benchmark, production build, browser acceptance, Phaser image-loader regression, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, and coverage/matrix generation all passed.
- The local networking test remains local-runner evidence; it does not replace public NAT/TURN or physical-phone acceptance.

## 2. Runtime catalog and pinned CDB/Lua

The generated manifest contains 3,208 unique IDs:
- 3,155 runtime catalog cards.
- 37 runtime token records.
- 16 source-catalog-only records, not automatically playable.
- 3,201 records with passcodes.

Pinned bundle:
- 3,343 CDB rows.
- 2,683 Lua scripts.
- 3,183 exact passcode-to-CDB matches.
- 16 name-only CDB matches, which remain unverified candidates.
- 9 records with missing CDB rows; all 9 lack an exact Lua script.
- 2,537 exact direct Lua scripts present; 610 normal monsters and 36 tokens are correctly classified as not requiring an effect script.
- The manifest's `exact_cdb_script_missing_review=0` does not erase the 9 CDB-missing rows; it only describes the separate exact-row script check.

### Nine missing CDB rows

1. Armament of the Lethal Lords — no passcode in this source record.
2. Chimaera, the Master of Beasts — passcode 501000006.
3. Emperor of Lightning — 501000007.
4. Glory of the King's Hand — no passcode; source-catalog-only.
5. King of Destruction - Xexex — 501000002.
6. Meteo the Matchless — 501000001.
7. Queen of Fate - Eternia — 501000003.
8. Testament of the Arcane Lords — 501000004.
9. Ulevo — 501000000.

Eight of these are explicitly marked `no_duel_data` in the runtime catalog; Glory of the King's Hand is a source-catalog-only record. Do not invent CDB rows or Lua scripts to make them appear playable. The 16 name-only matches (including legacy duplicate/name variants) also remain unresolved until exact passcode/CDB provenance is established.

## 3. Arabic text

- 3,190 passcode-bearing records have both Arabic name and text.
- 11 passcode-bearing records are missing Arabic name/text coverage:
  - Blue-Eyes White Dragon (legacy record 80906030)
  - Celtic Guardian (90101050)
  - Dark Magician (36996508)
  - Dark Magician (40609080; separate legacy record)
  - Fireball Token (98596597)
  - Flame Swordsman (40502030)
  - Gaia The Fierce Knight (603060)
  - Launcher Spider (80703020)
  - Pendulum Machine (20404030)
  - Polymerization (27847700)
  - Tiger Axe (40907090)
- Seven additional Arabic records have no passcode in the source record: Armament of the Lethal Lords, Glory of the King's Hand, Kuriboh, Obelisk the Tormentor, Slifer the Sky Dragon, The Winged Dragon of Ra, and Thousand Dragon.

A missing Arabic entry means the UI falls back to English; it is a translation coverage gap, not by itself a duel-engine defect. Name-only source records and no-passcode legacy variants must not be silently mapped to a modern CDB row by name.

## 4. Card artwork and local/offline implications

This is the most important finding for TASK-010:
- 775 legacy source-image references exist (mostly old .bmp filenames); those references do not mean the image files are included.
- Runtime art references: 0.
- Local card-image matches: 3 only — Obelisk, Slifer and Ra God-card artwork.
- External image resolver configured: 3,201 records, using `images.ygoprodeck.com` through the `wsrv.nl` proxy.
- External image fetch was not verified for any of the 3,208 manifest records.
- Image license status is `not_verified` for all 3,208 records.

The local card back and anime frames are UI resources, not a local archive of card faces. Consequently, an offline build can still have card backs and the three local God-card images, but the manifest does not support a claim that ordinary card faces are bundled or licensed for redistribution. The current card loader's back-of-card fallback on image failure preserves the visual placeholder; it does not supply missing card artwork.

### Static asset footprint

Git tree inventory at the same source HEAD:
- 186 files under `assets/`, total 33,869,041 bytes (32.30 MiB).
- `assets/sfx`: 10.59 MiB.
- `assets/ui`: 7.01 MiB.
- `assets/portraits`: 5.88 MiB.
- `assets/i18n`: 5.27 MiB.
- `assets/cards`: 0.99 MiB.
- `assets/zone-icons`: 0.83 MiB.
- `assets/gods`: 0.79 MiB.

CI #1271 build output also reports the trimmed OCGCore duel bundle as 0.91 MB and the WASM file as 960.93 kB (338.16 kB gzip). These figures are not an APK measurement; APK compression, native wrapper, selected resources, and any additional packaged files remain unmeasured.

## 5. Consequences and next actions

1. Keep TASK-007 OPEN. Resolve the nine missing CDB records only from authoritative pinned database sources; keep name-only rows separate until exact passcode evidence exists.
2. Close Arabic gaps only from an attributable translation source; preserve the distinction between missing passcode and missing translation.
3. Keep artwork and licensing as separate columns: source reference, local file, verified external fetch, image correctness, and redistribution license. Do not mirror all images from a resolver without a rights review.
4. For offline scope, first decide whether full card-face art is required. If yes, establish a lawful local image source and a hash/size manifest before packaging. If no, explicitly accept card-back placeholders for missing art.
5. Reconcile TASK-007's new manifest metrics into the project-control task records only through the canonical generator workflow. Do not hand-edit generated views or claim Project Control's 279 historical run rows now contain CI #1271.
6. TASK-010 remains OPEN: the separate offline runtime inventory report records the lack of a service-worker/cache strategy and the hosted-URL runtime load path. TASK-009 also remains OPEN because no Android/Capacitor/Gradle project or physical-device result exists.

## 6. Explicit non-claims

- This does not prove every catalog card's effects are correct; smoke exercise and fuzz observation are not exhaustive rule validation.
- Fuzz-observed passcodes come from real OCGCore messages and internal queried-zone snapshots, which can include hidden engine state; they are not a player-visible-card metric.
- Of 651 unique fuzz-observed passcodes, 645 occur in the manifest; six are outside it: 29843092, 29843093, 29843094, 73915053, 73915054, 73915055. Three passcodes have duplicate manifest rows: 29762407, 76792184, 89194033.
- A configured external image resolver does not prove reachability or permission to package its images.
- The 32.30 MiB source-asset total, 0.91 MB duel bundle and 960.93 kB WASM are not a final APK size.
- No Android APK, offline cold-start, airplane-mode duel, or physical WebView test was run here.

No production source, official Lua, CDB, WASM, `main`, or PR merge was changed by this report.

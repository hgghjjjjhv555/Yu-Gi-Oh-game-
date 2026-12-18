# CI #1301 — Full Gate PASS and Card Coverage Findings

**Date:** 18 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123` (#2)  
**Exact tested HEAD:** `df1a8e13d0da50ff02546d75084d32c74459e26c`  
**GitHub Actions run:** [#1301 — Engine and Data Quality Gates](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638)  
**Run ID:** `50300320638` — **completed / success**.

## 1. Why this run matters

The earlier Monster Reborn fix and the Flute regression transfer were implemented but lacked a full quality result on the exact #2 code/test lineage. The quality workflow had previously triggered pushes to `main` only. Its push filter was extended to include `audit/**`, which triggered this run on #2. No change was made to `main`.

The exact tested commit is `df1a8e13...`. It is a documentation/CI-configuration descendant of the code/test head `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`; no production source changes were added after the Monster Reborn/Flute test edits and before this run.

## 2. Gate results

All three jobs completed successfully:

1. Detect source changes since last full validation — PASS.
2. Validate Project Control structured records and generated views — PASS.
3. Node 24 · OCGCore · CPU · build · manifest — PASS.

Detailed app gate:

| Stage | Result |
|---|---:|
| Unit tests | **874 passed / 0 failed / 0 skipped** |
| Project self-check | PASS |
| OCGCore and duel integration | **194 passed / 0 failed / 3 skipped** (197 total) |
| Seeded OCGCore fuzz | **100 / 100 duels completed** |
| Fuzz submitted responses | 72,151 |
| Fuzz accepted / rejected | 72,151 / 0 |
| Fuzz unanswered prompts | 0 |
| Fuzz chain snapshot mismatches | 0 |
| Fuzz UID move identity mismatches | 0 |
| Fuzz field-state mismatches | 0 |
| Fuzz guard surrenders | 0 |
| CPU benchmark | 100 duels; 0 failed; 0 rejected responses |
| Production bundle | PASS |
| Playwright / Chromium install | PASS |
| Phaser Deck-top browser regression | PASS |
| Deck Editor desktop + mobile | PASS |
| App routes / Settings / Duel browser acceptance | PASS |
| Deck Editor import / export / delete | PASS |
| Real Phaser card-image loader regression | PASS |
| Local Worker Relay / Trystero / PrivateRoom / Lockstep | PASS |
| Card/CDB/Lua/image/Arabic manifest generation | PASS |
| OCGCore message/prompt matrix generation | PASS |
| Artifact upload | PASS |

Three integration tests were skipped explicitly by the suite; they are not failures and should remain separately classified until their skip reasons are resolved or permanently justified.

## 3. Monster Reborn and card regression outcomes

The run explicitly reports passing assertions:

- `Monster Reborn is Limited now but remains Forbidden under the historical GOAT list`.
- `Monster Reborn is Limited to one copy and remains accepted by the deck editor`.
- OCGCore board adapter accepts a Graveyard card choice for Monster Reborn.
- `The Flute of Summoning Dragon summons 2 Dragons with Lord of D.`.
- `The Flute of Summoning Dragon summons Blue-Eyes when Lord of D. is face-up`.

**Phase 0 is therefore closed as PASS for the tested changes on #2.** This does not close unrelated engine issues or establish the whole rules corpus.

## 4. Card coverage manifest — 3,208 records

The workflow artifact `card-coverage-manifest` was generated and uploaded:

- Artifact ID: `17228521130`
- Size: `2,633,111` bytes
- ZIP SHA-256: `f0ff41b9b9467f2902ac9cee3ebf858d458a5627eda68766456d91e1ebc32317`
- Expires: 1 January 2027 (see GitHub artifact metadata)
- [Download from Actions run #1301](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638/artifacts/17228521130)

Key manifest totals:

| Measure | Count |
|---|---:|
| Unique manifest records | 3,208 |
| Records with passcode | 3,201 |
| Runtime catalog cards | 3,155 |
| Runtime token records | 37 |
| Source-catalog-only records | 16 |
| Exact CDB passcode matches | 3,183 |
| Name-only CDB candidates (not exact identity proof) | 16 |
| CDB missing/unavailable | 9 |
| Direct Lua scripts present | 2,537 |
| Normal monsters with no script required | 610 |
| Token records with no per-card script required | 36 |
| Exact CDB/script missing review cases | 0 |
| Source image references present | 775 |
| Runtime art references | 0 |
| Local image matches | **3** |
| External image resolver configured | 3,201 |
| Arabic name + text present | 3,190 |
| Arabic passcode records missing name/text | 11 |
| Arabic records without passcode | 7 |
| No-duel-data exclusions | 8 |
| Records in current premade character decks | 653 |
| Smoke-exercised records | 1,115 |

### 4.1 Offline artwork is the largest proven gap

Only three manifest entries match local face-art files:

- Obelisk the Tormentor — `10000000` — `assets/cards/anime/gods/10000000.webp`
- Slifer the Sky Dragon — `10000020` — `assets/cards/anime/gods/10000020.webp`
- The Winged Dragon of Ra — `10000010` — `assets/cards/anime/gods/10000010.webp`

The other image paths have no local runtime-art reference; an external resolver is configured for 3,201 passcoded records. This does **not** prove remote fetch success. The manifest records `external_fetch_verified=false` and `license_status=not_verified`. Browser image-loader E2E used controlled proxy responses to verify CORS/Phaser loader semantics; it did not validate the real upstream provider, the correctness of each image, or redistribution rights.

Therefore, **do not bulk-download and redistribute card art yet**. First establish an approved source, exact asset mapping, copyright/licensing basis, missing-token coverage, file integrity and attribution. Candidate branch #14 is evidence/reference only, not proof of permission or completeness.

### 4.2 Passcode / token reconciliation

The seeded OCGCore run observed 650 unique passcodes. 644 are represented in the manifest; six were outside it:

`29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`.

The pinned ProjectIgnis CardScripts source identifies `29843092` as `TOKEN_OJAMA`. The other five are unresolved in this report; do not assign names or functionality until checked against pinned CDB/script provenance. These observations may arise from internal/hidden queried zones, not necessarily user-visible cards.

Three duplicate passcode groups exist and need canonical alias treatment rather than duplicate card identities:

- `29762407`: Cathedral of Nobles / Temple of the Kings.
- `76792184`: Black Magic Ritual / Dark Magic Ritual.
- `89194033`: Mystical Beast of Serket / Mystical Beast Serket.

### 4.3 Arabic text gaps

The manifest marks 11 passcode entries as missing Arabic name/text:

- `80906030` Blue-Eyes White Dragon
- `90101050` Celtic Guardian
- `36996508` Dark Magician
- `40609080` Dark Magician (separate source record)
- `98596597` Fireball Token
- `40502030` Flame Swordsman
- `603060` Gaia The Fierce Knight
- `80703020` Launcher Spider
- `20404030` Pendulum Machine
- `27847700` Polymerization
- `40907090` Tiger Axe

Seven source records have Arabic text but no passcode key: Armament of the Lethal Lords, Glory of the King's Hand, Kuriboh, Obelisk the Tormentor, Slifer the Sky Dragon, The Winged Dragon of Ra, and Thousand Dragon. Reconciliation must avoid falsely marking distinct printings/records as a single card.

### 4.4 CDB / source-catalog records requiring disposition

Eight entries are explicitly marked `no_duel_data`: Armament of the Lethal Lords, Chimaera the Master of Beasts, Emperor of Lightning, King of Destruction - Xexex, Meteo the Matchless, Queen of Fate - Eternia, Testament of the Arcane Lords, and Ulevo. These may be intentional exclusions; keep them out of playable coverage unless authoritative provenance proves otherwise.

The ninth CDB-missing/unavailable case and the 16 name-only candidates need per-record review. A name match is not an exact passcode identity match and must not be upgraded to verified CDB coverage.

## 5. OCGCore message matrix — baseline for a later phase

The generated static matrix lists 94 message types:

- 21 prompt cases.
- 59 duel-update cases.
- 13 answer branches.
- 2 session-result handlers.
- 67 messages with a test reference.
- 13 messages marked `REVIEW_REQUIRED`.

This is a static source-reference matrix, not runtime proof. A test reference only says a test mentions the type, not that all payload variants or edge cases were exercised. The 13 review entries remain for later OCGCore-message phase; the agreed order is still Offline inventory/runtime before returning to SELECT_SUM and the wider message audit.

## 6. Security and evidence caveats

- The locked app install (`npm ci`) reported **0 vulnerabilities** for the pinned project dependencies in the main job.
- A later temporary E2E tooling install (`playwright@1.65.1` and `wrangler@4.169.0`, with `--no-save --package-lock=false`) emitted **3 high-severity audit findings**. The log does not include advisory identities. Record as a tooling-security follow-up: run a scoped audit for these transient packages and determine whether the warnings concern direct/transitive temporary tooling. Do not apply `npm audit fix --force` without identifying package and compatibility impact.
- Local Worker/Trystero tests validate local relay signaling, local browser WebRTC data channels and fail-closed TURN guards. They do not establish public TURN provider availability across real external NAT/mobile/firewall configurations.
- Fuzz and smoke evidence is bounded and does not prove every card effect, format, UI state, Android runtime or offline flow.

## 7. Project-control / process result

The Project Control validation job passed its structured-record/generated-view checks on the tested commit. However, the canonical records still reference an older validation baseline (`fefb17a...` / 15 December) and do not yet record run #1301. Do not interpret that internal validation PASS as the ledger being current. Reconciliation into canonical JSON/JSONL and regeneration with `node scripts/project-control.mjs` plus `--check` remains a separate task for a proper Node 24 project checkout.

## 8. Next action in the approved order

- **Phase 0 — Monster Reborn + Flute gate:** PASS on exact tested HEAD `df1a8e13...`.
- **Phase 1 — Local/external inventory:** still IN PROGRESS. Append artifact-level provenance, close the six-token discrepancy, classify all image sources and licensing, reconcile Arabic/CDB aliases/exclusions, and run an exhaustive automated network-call scan.
- **Phase 2 — Runtime Offline:** do not start implementation until Phase 1 has a complete resource list and decisions. After that, remove early online account/telemetry/font calls from Solo boot, provision local app shell/Core/art assets, and add offline acceptance scenarios.
- Later phases remain in the master product order and must not jump ahead.


# Card image lifecycle and card-data reconciliation — 2026-11-27

## Scope and safety

This follow-up is isolated to `audit/engine-quality-roadmap-20261123`. No merge to `main`, no production deployment, no OCGCore/rules changes, no CDB row fabrication, no card-text fabrication, and no artwork was downloaded into the repository.

## 1. Preview texture-pin release

The hidden/cleared `CardPanel.show()` path now calls `clearCardImagePreview()`. That helper invokes the existing `releaseCardTexture(img)` binding release before clearing `cardId` and switching to the card back.

A focused test asserts the ordering:
1. release the face-texture pin;
2. clear the preview's `cardId`;
3. switch to the card-back texture.

The existing `PinnedLruTextureCache` tests continue to cover reference-counted pins, multiple live images, budget pressure, and eviction after the final release. The new test verifies that the CardPanel conceal/clear path actually invokes the release operation; the CI run for this new test is still pending.

## 2. Card image loader lifecycle tests

Added `src/ui/cardImageLifecycle.ts`, used by `src/ui/cardLoader.ts`, to own the browser image request's one-shot completion and timeout handling. It sets `crossOrigin = 'anonymous'`, clears handlers on completion, aborts the source on timeout, and returns one of `loaded | error | timeout`.

Added `tests/engine/cardImageLifecycle.test.ts` for:
- successful image load;
- image/network failure;
- timeout and source cancellation;
- two concurrent independent image requests settling independently;
- refusing to apply a late result to a destroyed/inactive Phaser image or an image reassigned to another card;
- preview clear releasing its texture pin before showing the back.

The existing `ScopedInFlight` tests separately verify same-owner/same-key request de-duplication and independent work for different texture managers. These are deterministic unit tests, not proof of internet availability. The new test file and loader integration have not yet been accepted by CI; see the next run.

### Remaining boundary

The stale-result test models the Phaser image's inactive state after destruction. It is not a full browser test that destroys an entire live Phaser Scene while a real network image is pending. The current application guard prevents a late result from being assigned to an inactive image, but the request may still finish and populate the shared Game TextureManager cache. That is a cache-fill behavior, not a destroyed-sprite mutation. A dedicated whole-scene browser scenario remains a useful next strengthening step.

## 3. Bounded external image smoke

Added `npm run smoke:card-image:external`, backed by `scripts/smoke-card-image.mjs`. It makes exactly one request for the known Blue-Eyes White Dragon image (passcode `89631139`), with:
- an 8-second request timeout;
- redirects rejected;
- JPEG content-type validation;
- a 2 MiB maximum response size;
- JPEG signature and dimensions validation;
- no disk write, bulk download, or vendoring.

The configured production resolver defaults to the wsrv.nl proxy. A direct retrieval of the source image at `https://images.ygoprodeck.com/images/cards/89631139.jpg` was independently opened successfully during this review. The web retrieval does not prove the wsrv.nl proxy path, Node script execution, or browser canvas CORS behavior. The repository smoke command must still be run in an environment with outbound network access. The script explicitly reports that CORS and licensing are not tested.

## 4. Arabic text gaps and CDB candidate reconciliation

The CI #609 manifest has 3,208 records, 3,343 CDB rows and 2,683 Lua scripts:
- 3,183 exact passcode-to-CDB matches;
- 16 name-only CDB candidates, still unverified;
- 9 missing CDB rows;
- 2,537 exact per-card Lua scripts;
- 610 normal monsters and 36 tokens classified as not needing a per-card effect script;
- 3,190 Arabic name+text records;
- 11 passcode-bearing records missing both Arabic name and text;
- 7 records without a passcode.

### The 16 name-only CDB candidates

| Runtime/source ID | Name | Passcode | Candidate CDB row |
|---|---|---:|---:|
| ygo_2000 | Blue-Eyes White Dragon | 80906030 | 89631139 |
| ygo_2040 | Celtic Guardian | 90101050 | 91152256 |
| ygo_1210 | Dark Magician | 36996508 | 46986414 |
| ygo_2034 | Dark Magician | 40609080 | 46986414 |
| ygo_103931 | Fireball Token | 98596597 | 23116809 |
| ygo_2014 | Flame Swordsman | 40502030 | 45231177 |
| ygo_2037 | Gaia The Fierce Knight | 603060 | 6368038 |
| ygo_1901 | Kuriboh | — | 40640057 |
| ygo_2389 | Launcher Spider | 80703020 | 87322377 |
| ygo_1910 | Obelisk the Tormentor | — | 10000000 |
| ygo_2387 | Pendulum Machine | 20404030 | 24433920 |
| ygo_1034 | Polymerization | 27847700 | 24094653 |
| ygo_1911 | Slifer the Sky Dragon | — | 10000020 |
| ygo_1912 | The Winged Dragon of Ra | — | 10000010 |
| ygo_2068 | Thousand Dragon | — | 41462083 |
| ygo_2063 | Tiger Axe | 40907090 | 49791927 |

A matching English name is not identity evidence. This is especially clear for the two Dark Magician records with different passcodes and one candidate row. No aliases, CDB rows, or Lua scripts were added. Resolve only with authoritative passcode/printing provenance or source-database evidence that establishes identity.

### The 9 missing CDB records

Eight runtime-catalog entries are explicitly marked `no_duel_data` and one is source-only. The eight runtime entries are:
- Chimaera, the Master of Beasts — 501000006
- Emperor of Lightning — 501000007
- King of Destruction - Xexex — 501000002
- Meteo the Matchless — 501000001
- Queen of Fate - Eternia — 501000003
- Testament of the Arcane Lords — 501000004
- Ulevo — 501000000
- Armament of the Lethal Lords — no passcode

These are not silently promoted into playable runtime cards. Their absence remains an explicit data/availability classification, not an excuse to synthesize database rows.

### The 11 Arabic passcode gaps

| Runtime/source ID | Name | Passcode |
|---|---|---:|
| ygo_2000 | Blue-Eyes White Dragon | 80906030 |
| ygo_2040 | Celtic Guardian | 90101050 |
| ygo_1210 | Dark Magician | 36996508 |
| ygo_2034 | Dark Magician | 40609080 |
| ygo_103931 | Fireball Token | 98596597 |
| ygo_2014 | Flame Swordsman | 40502030 |
| ygo_2037 | Gaia The Fierce Knight | 603060 |
| ygo_2389 | Launcher Spider | 80703020 |
| ygo_2387 | Pendulum Machine | 20404030 |
| ygo_1034 | Polymerization | 27847700 |
| ygo_2063 | Tiger Axe | 40907090 |

The Arabic UI already falls back to the runtime English name/text when a passcode entry is absent. No Arabic translation was inserted from a similarly named but differently coded card. The current Arabic importer and its community source remain the candidate path for verified recovery; each fetched pair must be checked against the exact passcode before it is added. The 7 no-passcode records remain unresolvable by passcode and need a separate stable identity/source decision.

## CI evidence

The preceding source baseline, commit `75f70d427dcc8d8d9dcb51a0bef03e13fb18d55c`, passed CI #609 (all 16 workflow steps). Artifact `15214317678` has SHA-256 `0cbad870c4be376856e37d780c5241ef86c7af63e7a31b04a368166fdac95e98`.

The new lifecycle helper, CardPanel wiring, tests and external smoke command were committed after CI #609. Their final combined branch state still requires a fresh CI run. Do not treat #609 as validation of these newer changes.

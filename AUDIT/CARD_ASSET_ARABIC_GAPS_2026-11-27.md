# Card, image and Arabic coverage review

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Coverage source:** CI #589 artifact `15204684446`  
**Validated code/docs head:** `dafbc24485ab0101a556b4601774be41acc54d9c`  
**Scope:** evidence review only. No card data, passcodes, Lua scripts, translations, images, or runtime code changed.

## 1. Catalog and OCGCore data

| Measure | Artifact result |
|---|---:|
| Unique catalog records | 3,208 |
| Runtime cards | 3,155 |
| Runtime token records | 37 |
| Source-catalog-only records | 16 |
| OCGCore CDB rows | 3,343 |
| OCGCore Lua scripts | 2,683 |
| Exact passcode CDB matches | 3,183 |
| Name-only CDB candidates (unverified) | 16 |
| CDB missing/unavailable | 9 |
| Exact per-card Lua scripts present | 2,537 |
| Normal monsters not requiring a script | 610 |
| Tokens not requiring a script | 36 |
| Name-only Lua candidates (unverified) | 16 |
| Exact CDB/script missing review cases | 0 |

The nine CDB-missing records are not nine playable-card failures:
- Eight runtime records are in `NO_DUEL_DATA` and are blocked by deck validation.
- `Glory of the King's Hand` is source-catalog-only, not in the runtime duel catalog.
- The 16 name-only CDB/Lua matches are candidates only; they must not be converted into passcode/script links without exact evidence.

No CDB row, passcode, or Lua script should be fabricated to make these counts look complete. The eight `NO_DUEL_DATA` exclusions should remain blocked unless exact CDB and script data are sourced and separately validated.

## 2. Arabic card-text gaps

The manifest reports 3,190 records with Arabic name and text, 11 passcode-bearing records missing Arabic, and 7 records without a passcode.

The 11 passcode-bearing gaps are:
- Ten legacy `ygoCatalog`-only records that are not in the runtime duel catalog: Blue-Eyes White Dragon, Celtic Guardian, two distinct Dark Magician source records, Flame Swordsman, Gaia The Fierce Knight, Launcher Spider, Pendulum Machine, Polymerization, and Tiger Axe.
- One runtime-token catalog record: `Fireball Token` (passcode `98596597`). It is token-only, not deckable, and the CI manifest recorded no smoke, fuzz, or test-source observation for it.

The seven records without passcodes are:
- Runtime catalog: `Armament of the Lethal Lords`, already excluded by `NO_DUEL_DATA`.
- Source-only: `Glory of the King's Hand`, `Kuriboh`, `Obelisk the Tormentor`, `Slifer the Sky Dragon`, `The Winged Dragon of Ra`, and `Thousand Dragon`.

Do not guess passcodes for the seven records. The ten source-only translation gaps do not affect the current runtime duel catalog. The Fireball Token gap is real in the token catalog, but the token is not currently exercised by the coverage artifact; no verified Arabic translation was found in the project sources or the checked public card references.

### Translation pipeline blind spot

- `scripts/import-arabic-card-text.ts` builds its requested passcode set from `bundle.cards` and `CARDS`, not the `TOKENS` catalog.
- `scripts/card-text-supplement.ts` builds `englishCards()` from `bundle.cards` and `CARDS`, not `TOKENS`.
- Consequently the “every card the game can show” translation test does not include every token catalog entry. The manifest catches the Fireball Token gap, but the importer/completeness test does not.
- `assets/i18n/cards/ar.json` has no entry for `98596597`; `scripts/card-text-supplement.json` has no Fireball Token Arabic supplement.

This is a test/import coverage blind spot, not a reason to invent a translation. Next safe action: extend token coverage in the manifest/import/test pipeline, then either obtain a verifiable translation source or explicitly report the token's English fallback. Do not label the whole Arabic catalog incomplete because of ten source-only records that are not playable in the current runtime.

## 3. Artwork and remote image resolution

| Measure | Artifact result |
|---|---:|
| Source image references | 775 |
| Explicit runtime art references | 0 |
| Local image matches | 3 |
| External resolver configured | 3,201 passcode-bearing records |
| Remote fetch verified | No |
| Art licensing verified | No |

The three local card-art matches are the Egyptian God cards. Most ordinary card images are expected to load remotely:
- `src/ui/animeCard.ts` defines `CARD_BASE` as `https://wsrv.nl/?url=images.ygoprodeck.com/images/cards/` unless `VITE_CARD_IMAGE_BASE` overrides it.
- `src/ui/cardLoader.ts` appends the resolved passcode and `.jpg`, sets `crossOrigin = 'anonymous'`, and gives each request an 8-second timeout. A failed or timed-out image leaves the card back in place.
- The loader has bounded concurrency and a byte-bounded texture cache; these are local resource safeguards, not proof that the external provider is reachable.

The existing `tests/cards/cardImages.test.ts` validates passcode mappings and token-art mappings; it does not perform a real HTTP fetch of the CDN image. The Phaser Deck-top E2E scenario is not a proof that all remote card art loads. A web inspection of the proxy endpoint was also not sufficient to verify a successful image response.

Do not download or package remote art as local assets until the source, usage rights, attribution and redistribution terms are verified. A configured proxy is not a license grant.

## 4. Coverage evidence and limitations

- 1,115 records were smoke-exercised.
- 650 passcodes were observed in the seeded OCGCore fuzz artifact; observed does not mean behaviorally validated.
- An unobserved card is not automatically broken; a source-name mention is not proof of execution.
- `MODE_GOAT` is the configured Core mode. Catalog presence does not imply modern-format legality or full modern-mechanic support.
- The 16 name-only CDB/Lua matches remain unverified; exact passcode matching is required.
- Remote CDN availability and art licensing remain unverified.

## 5. Safe next steps

1. Extend the manifest/importer/test coverage to include `TOKENS`, without adding an invented Fireball Token translation.
2. Keep the ten source-only Arabic gaps separate from runtime card completeness.
3. Keep all eight `NO_DUEL_DATA` cards blocked; do not add guessed CDB rows or scripts.
4. Run a controlled real-browser image smoke test against a small representative sample (ordinary card, token, alternate art, missing-image case), recording status, decode success and fallback behavior. Keep this separate from the deterministic CI gate if the public proxy is flaky.
5. Verify the image provider/proxy terms and attribution before making any licensing or redistribution claim.
6. Re-run the manifest after any approved translation or image change; compare by passcode and SHA-256, not by display name alone.


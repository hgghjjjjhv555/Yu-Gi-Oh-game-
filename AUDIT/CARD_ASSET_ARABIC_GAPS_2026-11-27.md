# Card, image and Arabic coverage review

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Coverage source:** CI #601 artifact `15206713821`  
**Validated code head:** `24f5b29ee8e5f8b0b9a73a6ff2d93e304b0cf261`  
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

### Token translation coverage — pipeline gap fixed, source gap remains

- Code commit `24f5b29ee8e5f8b0b9a73a6ff2d93e304b0cf261` adds `TOKENS` to `scripts/import-arabic-card-text.ts` and to `englishCards()` in `scripts/card-text-supplement.ts`.
- `tests/i18n.test.ts` now includes displayable tokens and asserts that the only explicitly tracked missing passcode across the six current locale files is `98596597` (Fireball Token). Any additional missing card/token translation fails the test.
- No Arabic or other locale translation was invented. The existing locale files still have no sourced Fireball Token entry; the manifest's Arabic gap count remains 11 because it also includes the ten legacy source-only records.
- The importer now includes token passcodes in its request set; the importer itself was not run against the external translation site in CI.

The previous silent test/import blind spot is fixed. The underlying Fireball Token translation gap remains explicit and bounded to one token in the runtime display catalog. Do not label the ten source-only records as playable runtime translation defects.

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

1. Obtain a verifiable Fireball Token translation source or keep the single `98596597` fallback exception explicit; do not invent text.
2. Keep the ten source-only Arabic gaps separate from runtime card completeness.
3. Keep all eight `NO_DUEL_DATA` cards blocked; do not add guessed CDB rows or scripts.
4. Run a controlled real-browser image smoke test against a small representative sample (ordinary card, token, alternate art, missing-image case), recording status, decode success and fallback behavior. Keep this separate from the deterministic CI gate if the public proxy is flaky.
5. Verify the image provider/proxy terms and attribution before making any licensing or redistribution claim.
6. Re-run the manifest after any approved translation or image change; compare by passcode and SHA-256, not by display name alone.

## 6. CI #601 validation

CI #601 completed successfully on `24f5b29ee8e5f8b0b9a73a6ff2d93e304b0cf261`. Unit tests, self-check, OCGCore/integration, seeded fuzz, CPU benchmark, production build, Chromium E2E, card manifest, OCGCore message matrix and artifact upload all passed. Artifact `15206713821` confirms the same catalog gaps while the revised unit test now includes tokens.



## 7. Official provider guidance checked — 2026-11-27

A fresh review of the providers' own public documentation changes the risk classification of the current remote-art path:

- YGOPRODeck's current API guide explicitly says **not to continually hotlink images**, instructs users to download and re-host them, and warns that failure can result in an IP blacklist. It also says to download/store API data locally to minimize requests. This is provider usage guidance, not a copyright license or permission from the underlying rights holder. Source: https://app.ygoprodeck.com/api-guide/ (checked 2026-11-27; image warning at lines 91–105).
- The application currently uses the default `wsrv.nl` proxy to request YGOPRODeck images dynamically. wsrv.nl states that its free service may be used in products but is provided as-is/best-effort; it caches processed images temporarily (normally 7–31 days), may filter origin domains, and limits uncached requests to 2,500 images per visitor IP per 10 minutes. It does not provide an SLA. Source: https://wsrv.nl/faq/ (checked 2026-11-27; lines 22, 35–40, 48–55, 71–73, 90–106).
- The proxy service's permission to use wsrv.nl does **not** establish permission to copy, transform, cache, redistribute, or bundle the underlying Yu-Gi-Oh! card artwork. The official YGOPRODeck guide itself is not an art-rights grant from KONAMI/4K Media.
- A direct fetch of one public YGOPRODeck image was viewable during this review, but the configured wsrv.nl URL could not be verified through the available web reader. Neither observation is a real app/browser external smoke test, and neither establishes availability for the 3,201 configured passcodes.

### Updated risk and safe action

**Risk: elevated provider-policy and rights uncertainty; not a proven runtime defect.**

Do not bulk-download/re-host artwork or increase remote request volume. Do not remove the existing fallback or change the production URL path solely on this documentation review. Before shipping the current remote-art path broadly, obtain provider clarification/permission for the intended access pattern and obtain a rights basis for the underlying artwork. If permission cannot be established, prefer user-owned/licensed artwork or a neutral local fallback rather than assuming that a proxy or API availability grants image rights.

The deterministic Phase 79 browser test remains valid for loader/CORS lifecycle behavior, but it is deliberately not a substitute for external-provider validation or legal review. No external endpoint was modified, no artwork was downloaded into the repository, and no production code was changed.

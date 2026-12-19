# Local card image pack — standard JPEG decision and evidence

**Date:** 19 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Policy decision:** Keep all current catalogue card faces in an ordinary local JPEG cache. Do not omit a card because its rights status is unresolved. Do not commit the image binaries to this public repository.

## 1. What was actually downloaded and verified

GitHub Actions run [Private official card image pack #14](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50487835993), job `155783706264`, completed successfully on commit `d70561441bf901a28e1b2d3e65e22d8d560b9d6f`.

The job log proves:

| Resource | Requested | Downloaded | Missing at source | Failed | Full decode |
|---|---:|---:|---:|---:|---:|
| Standard full-card faces | 3,190 unique passcodes | 3,190 | 0 | 0 | 3,190 |
| Field Mat cropped art | 36 passcodes | 36 | 0 | 0 | 36 |
| **Total** | **3,226 files** | **3,226** | **0** | **0** | **3,226** |

- The 3,190 full faces are the distinct passcode inventory, not a count of catalogue rows. The later #1378 coverage manifest measured 3,201 passcode-bearing records sharing 3,190 distinct passcodes; five subsequent source-only fallback mappings raise expected passcode-bearing coverage to 3,206 without adding new unique image files (pending CI #1383). Eight legacy game artwork IDs are canonicalized to the equivalent standard OCG/TCG face.
- The downloader includes OCGCore catalogue entries, Tokens and source-only YGO catalogue records when they resolve to a real passcode.
- The current alias inventory reports 174 alternate-art passcode aliases. In the standard-card mode these resolve to the catalogue's canonical face; they are not Anime variants or extra duplicate files.
- The full JPEG decoder, per-file SHA-256/size/dimensions, exact path inventory, no-extra-files check and Field Mat coverage check all passed.
- Total raw JPEG bytes recorded by the verifier: **462,106,508 bytes**.
- The downloader's `rightsStatus` / `rightsNotice` are metadata only. They do not filter the passcode inventory or suppress any requested card.

## 2. Current source and runtime wiring

- Full faces are downloaded from `https://images.ygoprodeck.com/images/cards/<passcode>.jpg`.
- Field Mat crops are downloaded from `https://images.ygoprodeck.com/images/cards_cropped/<passcode>.jpg`.
- Output folders are `assets/cards/full/`, `assets/cards/cropped/` and `assets/cards/manifests/`.
- `vite.config.ts` has `publicDir: 'assets'`.
- `src/data/cardImages.ts` resolves card faces to `/cards/full/` and Field Mat images to `/cards/cropped/`; it explicitly disallows a remote resolver/proxy fallback.
- `.gitignore` excludes the three binary/cache folders so the assets remain local rather than being committed into the public repository.

The two commits after the image-pack run and before current HEAD `9dcb856b87ba625f7ee8e15de32723988f64e9fb` changed only `AUDIT/HANDOFF_LATEST.md`, `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md`, and `scripts/test-app-routes-browser.mjs`. The downloader, verifier, image resolver, Vite public directory and ignore rules were unchanged.

## 3. Important distinction: the current run did not install the files on the user's device

Run #14 created artifact `17309853240`, name `private-official-card-artwork-encrypted`, size `466,382,165` bytes, SHA-256 `a0c2e7eec2e6bfcfb74929f309fd23dd86afec44b9b7bfef6a53fc2c518e53f8`.

The downloaded artifact ZIP contains only:
- `official-card-artwork.tar.enc`
- `key-and-iv.enc`
- `plaintext.sha256`
- `README.txt`

It does **not** contain the ordinary JPEG files directly. The workflow deletes the plaintext working directories after encrypting the tar archive. The private decryption key is not present in the repository or in this working session, so this encrypted artifact has not been decrypted or extracted. It must not be described as an ordinary local asset installation.

The artifact expires on **2 January 2027 at 12:53:22 UTC**. It is a temporary historical hand-off, not the selected long-term method.

## 4. Standard local workflow now documented

A one-command convenience script has been added to `package.json`:

```sh
npm ci
npm run cards:images:setup
```

It:
1. installs pinned `jpeg-js@0.4.4` locally without changing the package lock;
2. downloads all 3,190 current full-card passcodes;
3. downloads all 36 current Field Mat crops;
4. runs `npm run cards:images:verify`.

Valid local JPGs are reused on later runs. The setup command derives the current expected counts from the manifests generated from `CARDS`, `TOKENS`, `YGO_CATALOG` and `FIELD_MATS`; it does not hard-code today's 3,190/36 counts. When new cards are added, rerunning the same command discovers their passcodes and downloads only missing files. The separate GitHub Actions image-pack workflow keeps explicit pinned counts as a review gate for catalog changes. Game runtime reads only local `assets/` paths; internet is needed only to provision new or invalid files.

## 5. Status classification

**PROVEN**
- A complete current catalogue image set was downloaded during CI: 3,190 full faces + 36 Field Mat crops.
- All 3,226 files passed full JPEG decoding and manifest integrity checks; none were missing at source or failed in run #14.
- Runtime URL bases point to local Vite assets, with no remote image fallback.
- Binary image folders are excluded from Git.
- Ordinary local JPG setup is now exposed as `npm run cards:images:setup`.

**NOT YET PROVEN**
- The plain JPEG folders have not yet been installed into the user's own local working copy.
- The full 3,226-file set has not yet been rendered through the actual game UI in a browser with network access denied. The CI image-pack run verified the JPEGs, not every card's visible rendering.
- Cold-start/offline persistence after clearing browser caches remains a separate app-wide offline acceptance test.

**Next validation once the local setup command has run:** rerun the image manifest verifier; build; then use Chromium to exercise Deck Editor, card details, Solo duel, Token cards and Field Mats with external HTTP blocked, checking successful same-origin image responses and non-zero decoded image dimensions.

## 6. Rights boundary

No card was omitted from the local download inventory because of rights metadata. That is separate from permission to publish or redistribute the artwork. The repository is currently public, so the binary JPEG cache remains ignored and is not committed or uploaded as a public artifact. YGOPRODeck documents its image caching process, but that technical instruction is not a blanket copyright licence; Konami's terms state that use of its copyrightable content requires the owner's express permission. See the current references in the handoff for the source guidance and rights boundary.


## 7. Follow-up validation — CI #1378 PASS (19 December 2026)

Quality run [#1378](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50517930009) completed successfully on source/config commit `2dcb01b51bd1b136de917c3677980bde32712e79`, which introduced the `cards:images:setup` convenience script.

- Unit tests: **878 PASS / 0 FAIL**.
- OCGCore and duel integration: **194 PASS / 0 FAIL / 3 SKIP**.
- Seeded OCGCore fuzz: **100/100 duels completed**, **72,151 prompts / 72,151 responses**, **0 rejected responses**, **0 fuzz-guard surrenders**.
- Offline production build, CPU benchmark, application route acceptance, Deck Editor desktop/mobile and I/O, Phaser loader regression, Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and OCGCore message matrix all passed.
- The Phaser card-image browser regression passed all nine lifecycle scenarios (success, request failure, 404, timeout, reassignment and destruction). Its report explicitly says the image bytes are a deterministic PNG fixture intercepted at `/cards/full/`; this is a test of the production Phaser loader, **not** a browser decode of the 3,190 real JPEG files.
- The generated coverage manifest contains 3,208 catalogue records, 3,201 records with a passcode, and **3,190 distinct passcodes**. The 11 extra passcode-bearing records share already-counted canonical images (including the eight legacy IDs mapped to standard OCG/TCG faces); they are not 11 missing images.
- In the CI runner, `local_full_face_match=0` and `local_field_art_crop_match=0`. This is expected because the ignored local JPEG folders are not checked into Git and the quality workflow does not install the private image pack. It independently confirms that CI #1378 did not install the user's local asset cache.
- The new `cards:images:setup` composite npm command itself has not yet been executed as a single clean-machine command. Its underlying download and verifier stages were independently executed successfully in image-pack run #14. A local setup run followed by the real-file browser validation remains open.

## 8. Alternate-art alias check — no runtime defect found

A focused trace checked the apparent gap that `src/data/cardImages.ts` does not directly import `PASSCODE_ALIASES`. This is not a defect in the current deck-import path:

- `src/data/deckCodes.ts` imports `PASSCODE_ALIASES` and `cardForPasscode()` maps an alternate artwork passcode to the canonical card ID before it enters the deck.
- `cardImagePasscode()` then resolves that canonical ID to the selected standard face.
- `tests/engine/deckCodes.test.ts` already covers a YDKE import containing Dark Magician's alternate artwork and asserts that it becomes the canonical Dark Magician card.
- The generated alias table currently contains **174 alternate-art passcode aliases**. These are alternate IDs mapped to a canonical card face, not 174 extra JPEG files. The current image cache therefore provides one selected standard OCG/TCG face per unique project passcode; it does not include every official alternate-art image as a separate selectable variant.

No production change was justified by this investigation. Do not add an image-resolver alias patch unless a real runtime path/test demonstrates that a non-canonical alias ID reaches the image resolver.


## 9. Current catalogue coverage correction and five legacy reference mappings

The earlier encrypted-pack README text saying that 3,190 images covered 3,198 catalogue records was stale. The #1378 coverage artifact gives the precise distinction:

- 3,208 unique catalogue records in the coverage manifest.
- Before the follow-up mapping, 3,201 records had a resolvable passcode; those records collapsed to 3,190 distinct passcodes. Eleven records shared a canonical image passcode.
- A focused inspection found five additional source-only records with no embedded passcode even though their standard official card face was already represented elsewhere in the 3,190-file inventory: Kuriboh, Obelisk the Tormentor, Slifer the Sky Dragon, The Winged Dragon of Ra and Thousand Dragon.
- Added explicit standard-face passcode fallbacks for those five IDs in `src/data/cardImages.ts`, with a regression test in `tests/cards/cardImages.test.ts`. These mappings reuse existing passcodes and therefore should not increase the expected unique file count above 3,190.
- The updated expected inventory is **3,206 passcode-bearing catalogue records → 3,190 unique standard face files**, with 16 repeated records sharing canonical face passcodes. Two records still lack a passcode: `Glory of the King's Hand` (anime-only and outside the user's requested standard-card scope) and `Armament of the Lethal Lords` (a special prize card with no printed password and marked by Konami as unusable in official Duels). Neither is omitted because of rights metadata. The prize-card image needs a separately verified source/path if it is later requested as a non-playable reference asset.
- `SOURCE_CARDS` contains 3,149 records and is included through `CARDS` exported by `src/ocgcore/catalog.ts`; the downloader's loop over `CARDS`, `TOKENS` and `YGO_CATALOG` therefore does not omit the source-card catalogue simply because those IDs are not all present in `YGO_CATALOG`.

**Verification status:** the five mappings and regression test are committed but await the next exact-head CI run. The 3,190 unique-image count is expected to remain stable because all five passcodes already appear in the existing image inventory; CI's dry-run inventory gate must confirm this before the correction is marked verified.


## 10. Local setup is now catalogue-dynamic

The initial `cards:images:setup` command pinned `3190` and `36` in its arguments, and the verifier defaulted to those constants. That would have forced a script edit whenever the project added a new card or Field Mat. This was unnecessary friction for the normal local method.

**Correction committed:**
- `scripts/verify-card-images.mjs` now reads the expected count from each freshly generated manifest by default; optional `EXPECT_FULL_CARD_IMAGES` / `EXPECT_FIELD_MAT_IMAGES` environment values still provide strict overrides.
- `cards:images:setup` no longer passes fixed counts. The downloader computes current unique passcodes from the project catalogues and the current Field Mat list.
- Existing valid files are reused; new or invalid files are downloaded; any source 404/410, failed request, corrupt JPEG, hash mismatch, missing file or unexpected extra file still fails verification.
- The GitHub Actions image-pack workflow retains explicit `--expect-passcodes 3190` / `36` pins as a deliberate CI review gate. A reviewed catalogue change should update those pins; ordinary local setup does not require a user to edit anything.

This change is committed. CI #1383 passed on source/config SHA `c401f1e18026b69aeeef6b2eaf246baa86812cc3`; the later branch commits after that SHA are documentation-only. The local setup command itself still needs one clean end-to-end execution on a machine with the real assets.


## 11. Exact-head quality validation — CI #1383 PASS

[Quality run #1383](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50520060241) completed successfully on source/config SHA `c401f1e18026b69aeeef6b2eaf246baa86812cc3`. The current branch head is later only because of documentation commits; the code/config files in this report are the tested versions.

- Unit tests: **879 PASS / 0 FAIL**. This includes the new five-record image-passcode fallback test.
- OCGCore/duel integration: **194 PASS / 0 FAIL / 3 SKIP** (197 total).
- Seeded OCGCore fuzz: **100/100 duels completed**, **72,151 prompts / 72,151 responses**, **0 rejected responses**, **0 fuzz-guard surrenders**.
- Production build with the OCGCore offline guard: PASS.
- Card-image dry-run inventory: **3,190 full-card passcodes / 3,190 planned files**; Field Mat dry-run: **36 passcodes / 36 planned files**. The five new legacy mappings reused passcodes already in the set; the expected unique full-face count did not increase.
- Runtime guard: official-only local card-image resolver and Anime removal PASS; no remote card-image resolver is configured.
- Browser app routes, Deck Editor desktop/mobile, deck import/export/delete, network-denied route diagnosis, Phaser loader lifecycle, and Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration all PASS.
- The network-denied browser diagnostic reports no off-origin HTTP(S) responses. This proves the tested app routes did not need external HTTP in that test environment; it does not prove every app feature or every third-party service is offline-ready.
- The Phaser loader browser test passed all nine lifecycle scenarios, but it intercepted `/cards/full/` with deterministic PNG fixtures. It validates the real Phaser loader path, not the production JPEG bytes.
- The coverage artifact reports **3,208 catalogue records, 3,206 passcode-bearing records and 3,190 distinct passcodes**. Exactly two records have no passcode: `Armament of the Lethal Lords` and anime-only `Glory of the King's Hand`.
- The coverage artifact reports `local_full_face_match=0` and `local_field_art_crop_match=0` because the ignored JPEG folders are not present in the CI checkout. Therefore CI #1383 did not install or render the actual 3,226 JPEG files.
- The `card-coverage-manifest` artifact is ID `17323056145`, size 3,043,259 bytes, expires 2 January 2027 at 17:59:40 UTC.

**Still open:** run `npm run cards:images:setup` once in the actual local project workspace; run `npm run cards:images:verify`; then inspect real card JPGs in Deck Editor, details, Tokens, Solo duel and Field Mats with external HTTP blocked. Do not claim local assets installed until this is done.

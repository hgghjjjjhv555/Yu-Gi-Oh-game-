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

- The full faces cover **3,198 catalogue records**; eight legacy game artwork IDs are canonicalized to the equivalent standard OCG/TCG face.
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

Valid local JPGs are reused on later runs. The command requires internet only for the initial asset provisioning; game runtime reads the local `assets/` paths. The explicit count gates intentionally fail if the catalogue changes, so an expansion cannot be silently omitted.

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

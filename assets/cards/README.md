# Local standard card artwork (plain JPEG)

The supported day-to-day method is ordinary, unencrypted JPEG files stored on the device running the project. The game reads them from Vite's local `assets/` public directory; it does not decrypt images at runtime and does not fall back to a remote card-image proxy.

## One-time setup — recommended (no key required)

On the computer that will build and run the game, connect to the Internet once and, from the project root, run:

```sh
npm run offline:provision
```

This single command installs the locked npm dependencies, prepares the pinned OCGCore cache, downloads the current full-card faces and Field Mat crops, verifies the images, and builds the offline-only production app. The artwork download is about **462 MB**. It needs Internet only while provisioning; the duel runtime reads the resulting files from the local `assets/cards/` directory.

After it completes, you can disconnect and start the local-only development app with:

```sh
npm run dev:offline-app
```

To rebuild the app after later code changes, use `npm run build:offline-app` while retaining the provisioned `assets/ocgcore/` and `assets/cards/` folders.

The GitHub Actions image-pack workflow separately downloads and validates the same image inventory, builds the offline app while those actual image files are present, and checks that Vite copied every image and both manifests byte-for-byte into `dist/`. The raw artwork is then deleted from the runner; only the encrypted archival pack is uploaded. The repository is public, so the workflow intentionally does not upload plaintext card images or a private key. This CI verification requires no GitHub Actions secret.

## Optional encrypted archive restore (only when you already have the matching private key)

The successful 30 December pack is [Private official card image pack #18](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52735127864). Its encrypted artifact contains 3,190 full faces and 36 Field Mat crops (3,226 JPEGs; approximately 462 MB of original image data). It is encrypted to the public key in `.github/offline-card-pack-public.pem`. **The matching RSA private key is not inside the artifact or the repository.** If you do not already possess that exact private key, you cannot restore pack #18; use the one-time provisioning command above instead. The artifact expires on 13 January 2027.

For a matching key holder only:

1. Download the `private-official-card-artwork-encrypted` artifact from the run page and extract the outer ZIP to a private folder. It contains `official-card-artwork.tar.enc`, `key-and-iv.enc`, `plaintext.sha256` and `README.txt`.
2. Keep the matching RSA private PEM outside the project folder. Never commit it or include it in a public artifact.
3. Ensure Node 24, the locked dependencies, OpenSSL, tar and `jpeg-js@0.4.4` are available.
4. From the project root, run:

```sh
npm run cards:images:restore -- --pack-dir /path/to/extracted-artifact --private-key /secure/path/offline-card-pack-private.pem
```

Use `--replace` only when intentionally replacing existing local artwork directories. The restore tool checks the decrypted SHA-256, rejects unsafe archive entries, restores the ignored folders transactionally, and runs the full 3,190/36 JPEG verifier. It does not download images or copy the private key into the project.

## Local layout and coverage

- `assets/cards/full/<passcode>.jpg`: 3,190 unique standard full-card faces covering 3,206 passcode-bearing catalogue records; 16 catalogue records share canonical face passcodes.
- `assets/cards/cropped/<passcode>.jpg`: 36 cropped images used only for Field Mat backgrounds.
- `assets/cards/manifests/`: per-image source URL, local path, status, dimensions, byte size, fetch time and SHA-256.

The collector includes all 3,149 `SOURCE_CARDS` through the OCGCore `CARDS` export, the six additional runtime special records, all runtime Tokens, and source-only YGO catalogue entries whenever they resolve to a real passcode. Eight legacy video-game artwork IDs are mapped to the corresponding standard OCG/TCG face. Five further source-only reference records with no embedded passcode are now mapped to already-cached standard faces: Kuriboh, Obelisk, Slifer, Ra and Thousand Dragon. The catalogue's 174 alternate-art passcode aliases are used by deck import to normalize imported IDs to canonical cards; this image pack stores one selected standard face per canonical passcode, not every official alternate-art printing. No card is filtered out because of rights metadata. Two catalogue records still have no passcode: `Glory of the King's Hand` (anime-only, excluded by project scope) and `Armament of the Lethal Lords` (a special prize card with no printed password, not part of the normal playable-card image set). A source-level 404/410, invalid image, or a changed unique-passcode count is reported and makes verification fail rather than being silently skipped.

A valid existing JPEG is reused on later runs; the downloader records it as `skipped_existing` and only requests files that are absent or invalid. Therefore, no periodic manual refresh is needed. Run setup once; rerun the same command only when the project adds cards or Field Mats. The setup discovers the new inventory automatically, so the user does not need to edit expected-count constants. The CI workflow separately pins current counts as a regression guard and must be deliberately updated when a reviewed catalogue change changes the unique inventory.

## Runtime paths

- Card faces: `/cards/full/<passcode>.jpg`
- Field Mat artwork: `/cards/cropped/<passcode>.jpg`

`vite.config.ts` sets `publicDir: 'assets'`; `src/data/cardImages.ts` resolves these same-origin paths. The runtime resolver has no remote image proxy fallback.

## Git and artwork rights

The binary folders `full/`, `cropped/` and `manifests/` are intentionally ignored by Git. Keep the ordinary JPEGs in the local working tree; do not force-add them to this public repository or publish them in a public release/artifact. The rights fields in the manifest are provenance notices, not download filters and not a licence. YGOPRODeck's technical caching guidance does not grant the underlying artwork rights, and Konami's terms reserve use of its copyrightable content absent permission. Local caching and technical completeness must not be represented as permission to redistribute or use commercially.

After setup, run:

```sh
npm run cards:images:verify
npm run build
```

# Local standard card artwork (plain JPEG)

The supported day-to-day method is ordinary, unencrypted JPEG files stored on the device running the project. The game reads them from Vite's local `assets/` public directory; it does not decrypt images at runtime and does not fall back to a remote card-image proxy.

## One-time setup

From the repository root, after installing the project's locked dependencies:

```sh
npm ci
npm run cards:images:setup
```

The setup command installs the pinned JPEG verification helper locally without changing `package.json` or `package-lock.json`, computes the current passcode inventory from the project catalogues, downloads all currently resolvable full card faces and Field Mat crops, and verifies the complete file set. Existing valid JPGs are reused, so rerunning after a card-catalogue update downloads only new/missing faces. It needs an internet connection only for new or invalid assets.

Equivalent explicit steps:

```sh
npm run cards:images:download -- --delay-ms 300
npm run cards:field-mats:download -- --delay-ms 300
npm run cards:images:verify
```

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

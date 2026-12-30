# Local standard card artwork

Card faces and Field Mat crops are optional public assets supplied to the build process from a properly licensed local collection. The runtime never resolves card faces through an external image proxy. It only emits `/cards/full/<passcode>.jpg` URLs when the complete local pack is present before the build; otherwise it leaves the local card back in place and does not issue thousands of failing image requests.

The offline-only application does **not** download card faces on first launch. Its generated Service Worker contains no YGOPRODeck request path or artwork-provisioning message handler. When artwork is present locally at build time, Vite copies it into `dist/cards` and the ordinary same-origin offline precache includes those files.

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

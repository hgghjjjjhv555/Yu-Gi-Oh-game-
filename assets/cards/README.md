# Local standard card artwork (plain JPEG)

The supported day-to-day method is ordinary, unencrypted JPEG files stored on the device running the project. The game reads them from Vite's local `assets/` public directory; it does not decrypt images at runtime and does not fall back to a remote card-image proxy.

## One-time setup

From the repository root, after installing the project's locked dependencies:

```sh
npm ci
npm run cards:images:setup
```

The setup command installs the pinned JPEG verification helper locally without changing `package.json` or `package-lock.json`, downloads the full card faces and Field Mat crops, and then verifies the complete file set. It needs an internet connection only during this initial download.

Equivalent explicit steps:

```sh
npm run cards:images:download -- --expect-passcodes 3190 --delay-ms 300
npm run cards:field-mats:download -- --expect-passcodes 36 --delay-ms 300
npm run cards:images:verify
```

## Local layout and coverage

- `assets/cards/full/<passcode>.jpg`: 3,190 unique standard full-card faces covering the current 3,198 catalogue records.
- `assets/cards/cropped/<passcode>.jpg`: 36 cropped images used only for Field Mat backgrounds.
- `assets/cards/manifests/`: per-image source URL, local path, status, dimensions, byte size, fetch time and SHA-256.

The collector includes the current OCGCore catalogue, Tokens and source-only YGO catalogue entries whenever they resolve to a real passcode. Eight legacy video-game artwork IDs are mapped to the corresponding standard OCG/TCG card face. The catalogue's alternate-art passcode aliases are retained as aliases to the standard face; this mode does not substitute Anime artwork or create duplicate files for aliases. No card is filtered out because of the rights metadata. A source-level 404/410, invalid image, or a changed catalogue count is reported and makes verification fail rather than being silently skipped.

A valid existing JPEG is reused on later runs; the downloader records it as `skipped_existing` and only requests files that are absent or invalid. Therefore, setup is a one-time operation for this catalogue snapshot, not a periodic manual task. Rerun it only when the card catalogue or the Field Mat list is intentionally updated.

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

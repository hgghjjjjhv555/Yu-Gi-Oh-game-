# Local card artwork — plain JPEG, no encryption key required

The application reads card faces and Field Mat backgrounds from local assets only:

- Full card faces: `assets/cards/full/<passcode>.jpg` → `/cards/full/<passcode>.jpg`
- Field Mat artwork: `assets/cards/cropped/<passcode>.jpg` → `/cards/cropped/<passcode>.jpg`
- Integrity manifests: `assets/cards/manifests/`

There is no runtime CDN, proxy fallback, decryption step, or private-key requirement. The image directories remain Git-ignored so image binaries are stored in the local working copy and included in the local production build, but are not committed to this public repository.

## One-time local setup

Run these commands from the project root while connected to the internet:

```sh
npm ci
npm run cards:images:setup
```

The setup command installs the pinned JPEG decoder as a temporary, non-lockfile dependency, then downloads the current unique passcode inventory from the same image source used by the previous successful image-pack run:

- Full faces: `https://images.ygoprodeck.com/images/cards/<passcode>.jpg`
- Field Mat crops: `https://images.ygoprodeck.com/images/cards_cropped/<passcode>.jpg`

Downloads are sequential with a 300 ms pause between requests. Valid local JPEGs are reused on later runs. New or invalid files are downloaded again. The generated manifests record the source URL, card IDs/names, byte size, dimensions, SHA-256, HTTP status, and result for each passcode. Missing source images, failed requests, or incomplete inventories cause verification to fail rather than silently accepting a partial pack.

To inspect the planned counts without downloading:

```sh
npm run cards:images:plan
npm run cards:field-mats:plan
```

To verify an already provisioned image set:

```sh
npm install --no-save --ignore-scripts --package-lock=false jpeg-js@0.4.4
npm run cards:images:verify
```

## Build an offline copy

After image setup, the setup command now performs three independent checks: JPEG integrity/SHA-256/decode validation, exact card-ID/name-to-passcode mapping against the live card catalogue and token database, and Field Mat name-to-passcode/texture-key mapping. The generated files remain ordinary, unencrypted JPEGs in the ignored local `assets/cards/` folders.

After image setup, build the local production bundle and audit its resources:

```sh
npm run prepare:ocgcore
npm run build:offline-app
npm run audit:offline-resources
```

The audit should report `cardArtwork.complete=true`, with matching source and `dist/cards/` counts. The app reads those bundled local files at runtime and makes no external image requests. In browser builds, the offline Service Worker precaches the complete `dist/` package in Cache Storage; on the Android WebView packaging path, the same files are bundled into the app and deliberately are not duplicated into Cache Storage.

For a browser-level acceptance test (after installing the pinned Playwright/Chromium tools), run `npm run test:browser:offline-runtime`. It checks the actual card-face and Field Mat image URLs before and after switching the browser offline and reloading. The Android WebView bundle test also fetches a known local card face and Field Mat JPEG and checks their JPEG signatures with all off-origin requests blocked.

Important: `npm run offline:provision` runs `npm ci`, which removes the temporary `jpeg-js` package. If you run that command, run `npm run cards:images:setup` again before the image verifier/audit; existing valid JPEG files are reused, so this does not redownload the complete set.

## Local storage and rights boundary

The folders `assets/cards/full/`, `assets/cards/cropped/`, and `assets/cards/manifests/` are intentionally ignored by Git. Do not commit the image binaries or upload a plaintext image artifact from this public repository. The GitHub Actions provisioning workflow is a disposable verification runner only; it intentionally does not upload the plaintext image set or preserve it as a public artifact. A successful Actions run therefore proves that downloading, mapping and offline bundling work, but it does not place the images on your own computer. Run `npm run cards:images:setup` in the project folder on the computer that will keep/build the game; the unencrypted JPEGs will remain there under `assets/cards/` and be included in subsequent builds. Keep a private backup of those folders. This workflow provisions local assets; it does not grant permission to redistribute, publicly host, or commercially use copyrighted Yu-Gi-Oh! artwork. YGOPRODeck's API guide documents local caching and asks clients not to hotlink or overwhelm its image server; it does not grant artwork ownership or a reproduction licence. Review the applicable rights and permissions before distributing the application with these images.

No encrypted pack, RSA private key, AES key, or decryption command is used by this plain-JPEG setup.

# Android WebView offline acceptance — not yet executed

## Repository state

This branch currently contains a Vite web application and an offline-only Service Worker. It does **not** contain an Android Gradle project, a Capacitor/Cordova wrapper, an APK build workflow, or an instrumented Android WebView test target. The successful CI results use Chromium with desktop/mobile viewport emulation; they are not physical Android WebView evidence.

Do not report an Android/WebView pass until a native host or test harness exists and the test is run on an actual emulator/device.

## Prerequisites for the device test

1. Restore the 3,190 full-card JPEGs and 36 Field Mat crops with `scripts/restore-private-card-pack.mjs`, then verify them.
2. Prepare the pinned OCGCore cache, install locked dependencies and the JPEG verifier before disconnecting.
3. Run `npm run build:offline-app` and copy the complete `dist/` package to the Android host/device. Serve it from a secure same-origin URL such as a packaged WebViewAssetLoader origin or localhost HTTPS; do not open `index.html` through `file://`.
4. The Android wrapper must enable JavaScript, DOM storage, WebAssembly, and Service Worker support, while keeping the WebView origin fixed and local. Do not enable mixed content or universal file access. Restrict network access to the packaged/local origin for the offline-only build.

## Acceptance procedure

- Install/launch the packaged application while connected only to the local host; wait for the Service Worker to become active and control the page.
- Verify the app shell, OCGCore WASM/data, local fonts, SFX, card backs, hologram, all requested card faces and Field Mat crops return successfully from local storage.
- Start a real Solo duel, perform a few turns, open Settings, Deck Editor and Watch, save/reload a deck, and quit/re-enter a second duel.
- Force-stop the app/WebView, enable Airplane mode, reopen and repeat the same scenarios. Repeat a second cold launch.
- Confirm there are no off-origin HTTP(S) or WebSocket attempts, no missing-resource 404/504 responses, no console/page errors, and no stuck loading states. A deliberate missing same-origin cache path should return the documented 504 diagnostic without any network fallback.
- Test app process death, device reboot, low-storage/cache eviction, orientation change, and upgrade from the previous packaged cache. Record Android version, WebView package/version, screen dimensions, and results in the test report (do not record personal device identifiers).

## Closing condition

Attach the native host/test-harness source, the build artifact, emulator/device logs, and a completed run report to this branch. Until that evidence exists, Android WebView remains **NOT TESTED**, not PASS.

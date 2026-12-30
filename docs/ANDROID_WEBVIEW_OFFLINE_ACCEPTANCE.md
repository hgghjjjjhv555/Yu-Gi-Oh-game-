# Android APK and offline WebView acceptance

## Build available for phone-only installation

The repository now defines a reproducible Capacitor Android wrapper in `capacitor.config.json`. GitHub Actions generates the native Android project on a clean runner using pinned Capacitor 8.7.2 tooling, builds the offline-only web bundle, packages it into a debug-signed APK, and publishes an `android-debug-apk` artifact. The APK contains the game shell and locally prepared OCGCore/WASM data; it deliberately does **not** contain the 462 MB card artwork or a decryption key.

To install from an Android phone, open the repository's **Actions** tab, choose **Android APK (offline Solo)**, open the newest successful run on `audit/engine-quality-roadmap-20261123`, and download the `android-debug-apk` artifact. Extract the downloaded ZIP and tap `YGO-Duel-Origins-offline-debug.apk`. Android may ask you to allow the Files app or browser to install this downloaded APK. Confirm only after checking that the file is the YGO Duel Origins APK from this repository.

This is a debug build for direct testing, not a Play Store release. GitHub runners generate a temporary debug signing key; a future build may not install as an in-place update. If Android reports a signature conflict, a previous test build must be uninstalled before installing the new one. Uninstalling clears that app's local decks and cached images, so export decks first and be prepared to download artwork again. A stable release-signing key is intentionally not committed to this public repository.

## One-time artwork setup on the phone

1. Install and open the APK while connected to the Internet.
2. Wait until the main menu appears and the offline app shell has finished its initial cache installation.
3. Open **Settings → Offline card images → Download images to this device**.
4. Confirm the download over Wi-Fi. It downloads up to 3,190 full card images and 36 Field Mat crops (about 462 MB), with a 300 ms interval between image requests. Keep the app open until it finishes. The operation can be resumed; already stored images are skipped.
5. Once Settings reports that all images are saved, close the app, enable Airplane mode and reopen it. Solo duels, the deck editor and replay screens should use the installed local package. Online multiplayer, Discord, GIF search and relays are unavailable in offline-only mode.

Images are downloaded to a separate persistent Cache Storage namespace only after the player explicitly approves the operation. Normal card rendering never hotlinks the image server. The Service Worker serves downloaded artwork on same-origin `/cards/full/` and `/cards/cropped/` paths, and refuses missing local resources rather than silently falling back to the Internet. Browser/device storage policies can still evict site data; the app requests persistent storage but Android may decline it. YGOPRODeck's guidance recommends local caching rather than repeatedly hotlinking images; the downloader throttles requests and allows resuming.

## Local-resource inventory and network policy

The checked-in public asset tree currently contains approximately 33.6 MB across 171 files: local fonts (Cairo, Tektur and Stone Serif), 28 sound effects, portraits, flags, UI textures/icons, Egyptian God artwork, card-text translation JSON, and other menu/duel resources. The pinned OCGCore build step prepares the card/script database during the build; the trimmed bundle and WASM are copied into the installed app, so game runtime reads them from the app package.

The card-art directories are different: `assets/cards/full`, `assets/cards/cropped` and `assets/cards/manifests` are ignored by Git and are not present in the checked-in tree. The expected set is 3,190 canonical full-card JPEGs and 36 Field Mat crops. A build-time check exposes card-image URLs only when both complete sets exist. Partial or absent folders do not produce missing-file requests; the game retains its local card back.

The offline-only variant does not mount the YouTube music player, does not show a card-art download button, and its generated Service Worker has no external image-download handler. Its CSP and fetch policy allow only same-origin resources; the browser regression blocks every off-origin request and verifies startup plus offline reload.

## Android package lifecycle (no first-launch cache copy)

The Android-specific build sets `VITE_ANDROID_APK=true`. In this mode the WebView reads same-origin resources directly from the installed Capacitor application package, so startup skips Service Worker registration and does not copy the bundled resources into Cache Storage. The offline browser build retains the Service Worker path because it is intended for a hosted browser/PWA and must create its local cache once. The offline APK still uses a restrictive same-origin CSP; no external network service is needed for Solo.

## Android asset-path compatibility

Android's asset packaging tool treats pre-gzipped `.gz` assets specially and can publish the decompressed content under the filename without the `.gz` suffix. The Android-specific build now converts the trimmed OCGCore bundle to plain `dist/ocgcore/duel.json` **before** generating the offline precache manifest. The Android runtime is compiled to request that same path, and the APK build verifies both the JSON payload and the Service Worker manifest after packaging. Browser-only builds continue to use `duel.json.gz`; the shared bundle parser accepts either representation.

Startup errors now expose their stage and underlying message on screen (offline resource preparation, language load or app-code import), rather than displaying only a generic retry message.

## What CI validates

- Source-level inventory: exactly 3,190 distinct full-face passcodes and 36 Field Mat passcodes.
- Browser test: a user-initiated no-CORS image response is cached at its same-origin path, rendered locally, and remains renderable after the browser is switched offline.
- Quality CI: offline-only production build, cold-reload Service Worker acceptance, app routes, OCGCore Solo startup, and denial of off-origin HTTP/WebSocket requests outside the explicit artwork provisioning action.
- Android packaging workflow: builds the Capacitor APK from the same offline-only production bundle.

## Physical device acceptance — still required

A successful APK build is not the same as a physical Android/WebView test. No physical device is connected to GitHub Actions or to this ChatGPT session. Before calling Android fully accepted, install the APK on an actual phone and verify first launch, full image download, a Solo duel, force-stop/reopen in Airplane mode, orientation change, low-storage behavior, cache survival and app upgrade. Record the Android version and Android System WebView version, without personal device identifiers. Until then, the physical Android acceptance status remains **NOT TESTED**.

Capacitor 8 supports Android API 24+ and targets API 36; the APK build uses JDK 21 and Android SDK 36. See the [Capacitor Android requirements](https://capacitorjs.com/docs/v8/android) and [environment setup](https://capacitorjs.com/docs/v8/getting-started/environment-setup).

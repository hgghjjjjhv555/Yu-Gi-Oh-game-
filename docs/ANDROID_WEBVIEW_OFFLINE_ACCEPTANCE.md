# Android WebView local-only acceptance

## Current branch behavior

This branch ships a local-only Solo application. The packaged runtime contains the local UI assets and trimmed OCGCore/WASM runtime bundle. It intentionally does not contain card-face JPGs or Field Mat crops. Card faces use the local card back and Field Mats use the procedural local appearance; there is no image downloader, remote image fallback or image-cache provisioning flow.

Multiplayer, public rooms, WebRTC, Nostr/relay, TURN, Discord authentication, online statistics, external GIF search and streamed YouTube music are disabled and are not part of this release.

## Android packaging path

The Android-specific Vite build sets `VITE_ANDROID_APK=true`. In that mode the WebView reads same-origin resources directly from the installed Capacitor application package. It skips Service Worker registration and does not copy the bundled resources into Cache Storage. The Android build converts the trimmed OCGCore gzip bundle into the Android-compatible plain JSON resource before packaging; browser builds keep the gzip representation.

This change did not build an APK. The Android workflow remains manual and was not dispatched. A successful Chromium test of the bundled-resource path is not a physical Android acceptance test.

## Local resource inventory

- Fonts, portraits, flags, UI textures/icons, Egyptian God artwork, SFX and card-text translations are tracked under `assets/`.
- OCGCore runtime data is tracked as a trimmed, verified `assets/ocgcore/duel.json.gz` bundle with a revision stamp, SHA-256/source manifest and upstream licence notices.
- Card-face images and Field Mat crops are intentionally absent.
- No analytics, IP geolocation, YouTube music, account, Discord, relay or TURN service is loaded by the local-only app.

## Offline/network behavior

The packaged Android WebView reads its bundled resources from the application package, so first launch does not need a separate network download for game resources. A web-hosted browser version still requires the first same-origin app download and Service Worker installation before cached reloads can work offline.

The production browser build uses a same-origin CSP and a Service Worker that does not fall back to the network for missing same-origin cache entries. The route/duel browser acceptance blocks off-origin HTTP and WebSocket requests. The Worker test verifies retired account, relay and TURN endpoints return 404 without forwarding to any service binding.

## Required physical device acceptance

No physical Android device test has been performed in this change. Before calling Android fully accepted, install a debug APK on a real phone and verify:

1. First launch with Airplane mode enabled.
2. Solo duel start, gameplay, finish and exit through OCGCore.
3. Deck create/edit/import/export and saved-deck persistence after force-stop/reopen.
4. Arabic RTL, portrait/landscape changes, prompts and touch interaction.
5. Low-storage behavior and app upgrade behavior.
6. No off-origin HTTP/WebSocket attempts in WebView diagnostics.

Record Android and Android System WebView versions, without personal device identifiers. Until this test occurs, physical Android acceptance remains **NOT TESTED**.

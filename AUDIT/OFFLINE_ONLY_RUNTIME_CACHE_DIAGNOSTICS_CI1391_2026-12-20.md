# Offline-only runtime cache diagnostics and CI #1392 reconciliation

Date: 20 December 2026  
Working branch: `audit/engine-quality-roadmap-20261123`  
Code/test commit validated by CI #1392: `945ee0591570d89a16e15a361ad43bdc8abb6569`

## Current verdict

CI #1392 completed successfully. Its three jobs succeeded, and all 30 named steps in the Node 24 / OCGCore / browser / networking / manifest job completed successfully. In particular, step 24, **Verify offline-only production app with all off-origin network blocked**, passed; the remaining DeckEditor I/O, Phaser image-loader, local Worker Relay / Trystero / PrivateRoom / Lockstep, card-coverage manifest, OCGCore message matrix, and artifact-upload steps also passed.

This is strong CI evidence for the tested Chromium production build and the local test environment. It is not proof that the complete project is offline on a physical Android device, that the private card-image pack is installed in the app, or that public-Internet multiplayer works.

## Chronology and failure classification

| Run | Tested commit | Result | Relevant evidence |
|---|---|---|---|
| [CI #1388](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50539526734) | `a99a6b1e0200431ca62a582c6f2fad662807aaa3` | PASS | Previous complete baseline; its offline-only production route acceptance passed. |
| [CI #1389](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50541313889) | `bc660173bc1239ec76e52841e06ffb62efc05ef6` | FAIL | The only failed application step was the dedicated offline-only production test (step 24). |
| [CI #1390](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50542053723) | `4c501a53f145e898e937ceb26d5ac0d2c30ac75c` | FAIL | The same step 24 failed. The contemporaneous diagnostics reported four same-origin JavaScript requests returning HTTP 504; no page errors or off-origin requests were reported. |
| [CI #1391](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50557564501) | `53d7ce62384dbf423ec42b765335518d3fdf6742` | FAIL — validator false-positive | Cache diagnostics showed 201 expected precache entries, 361 cached entries, and an empty missing-URL list. The service-worker controller and expected cache were active. The test failed because it required exact equality between cached and precache counts. |
| [CI #1392](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50566896846) | `945ee0591570d89a16e15a361ad43bdc8abb6569` | PASS | All three jobs succeeded; all 30 application-quality steps succeeded, including the same offline-only production test. |

### Why #1391 was not proof of missing assets

The cache was larger than the precache manifest (361 versus 201) while reporting no missing precache URLs. Runtime cache entries may legitimately make the total cache count larger than the manifest count. Therefore, requiring `cachedCount === precacheCount` was not a valid completeness condition.

Commit [`945ee0591570d89a16e15a361ad43bdc8abb6569`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/945ee0591570d89a16e15a361ad43bdc8abb6569) changed the completeness check to fail when `missingUrls.length > 0`, rather than when the total cache count differs from the precache count. The cache-name and manifest sanity checks remain. CI #1392 then passed the exact step that failed in #1389–#1391.

The diagnostics and same-origin fallback work introduced in the preceding commit (`53d7ce62384dbf423ec42b765335518d3fdf6742`) remains part of the fix history; #1392 validates the subsequent count-check correction.

## Additional evidence included in the #1392 artifact

Artifact: `card-coverage-manifest`  
Artifact ID: `17341593436`  
Size: 5,223,017 bytes  
SHA-256: `bad68859f23d307e133cc4847d9313e9296f1e9ed2cc22d285ad2eab41237903`  
[Workflow run and artifacts](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50566896846)

### Local Worker Relay / Trystero / PrivateRoom / Lockstep

The artifact describes a local Worker + Durable Object relay, real browser WebRTC peers, PrivateRoom and Lockstep clients, and two real OCGCore WASM instances. Reported checks include successful ordered decision exchange (530 packets per peer), matching terminal WIN result, matching projected duel state and event order, opponent-hand privacy, and fail-closed handling of peer departure during an active duel.

Boundary: this was an isolated local relay with an empty ICE-server list. It does not establish public STUN/TURN, independent-NAT traversal, or production Cloudflare deployment.

### Bounded official Ritual Raven SELECT_SUM case

The artifact records an authentic official Ritual Raven / End of the World case using the pinned OCGCore runtime and official scripts. The selected packed alternative was accepted by the adapter and Lockstep; the recorded Core retry count was zero and the Ritual Summon completed.

Boundary: this proves this bounded packed-alternative case only. It does not prove mandatory SELECT_SUM behavior or universal SELECT_SUM parity across all callers and candidate layouts.

### Card / database / script / image / Arabic coverage

The generated manifest reports:

- 3,206 passcode-bearing records and 3,155 runtime-catalogue cards.
- 3,196 exact CDB passcode matches, three name-only matches, and nine CDB records marked missing or unavailable.
- 2,543 direct Lua scripts; 617 normal monsters and 36 token records are classified as not requiring per-card effect scripts.
- Three passcode-bearing records lack Arabic name/text.
- The local image resolver is configured for 3,206 records and the external image resolver count is zero.
- In this quality-gate workspace, the manifest reports zero matched local full-card faces and zero matched local Field Mat crops; runtime art references are also zero.

Important image boundary: a configured local resolver does not prove local image files exist or are packaged. These zero-match fields describe the assets visible to this manifest run; they must not be used to infer that a separately stored/private image-pack artifact was deleted. The actual private pack still needs a separate presence, path, hash, and in-app rendering verification.

## What remains unproven

1. The detailed JSON report for the #1392 offline-only browser run still needs a separate review of its scenario list, cache counts, missing URLs, reload behavior, and network-attempt details. The workflow step itself passed; this report does not claim unreviewed numeric details.
2. Physical Android/WebView cold start, reload, and Solo duel with network disabled remain unproven.
3. Production use of the private full-card JPEG pack and Field Mat assets remains unproven until the files are discovered by the app resolver and rendered from the actual packaged paths.
4. Public-Internet NAT/STUN/TURN and production multiplayer remain unproven.
5. Full card-rule/script parity and the unresolved CDB/Arabic coverage records remain separate audit work.

Accordingly, `OFFLINE_COMPLETE` must remain **PARTIAL / NOT YET PROVEN**.

## Project Control reconciliation still required

At the time of this report, `project-control/state.json` was still last updated on 15 December 2026, its recorded full-quality baseline was CI #1252, and `project-control/runs.jsonl` contained 279 entries with its latest quality and targeted-diagnostic records at #1256 and #291. These structured records do not yet include CI #1388–#1392.

Do not hand-edit the five generated Project Control views. Reconcile the append-only run ledger and canonical state sources, then regenerate all five views with `node scripts/project-control.mjs` and validate with `node scripts/project-control.mjs --check`. Keep the latest targeted diagnostic baseline at #291 until a newer targeted diagnostic is independently verified. A successful full quality run is not a targeted diagnostic.

## Repository guardrails

- `main` remains at `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- PR #2 remains OPEN / DRAFT / NOT MERGED, based on `main`.
- No merge, retarget, deployment, or main-branch change is part of this reconciliation.


## Post-report review of the #1392 offline-only JSON (artifact inspected)

The previously pending detailed JSON review is now complete. File: `app-routes-offline-only-production.json` in artifact `card-coverage-manifest`.

- Status: `passed`; `offlineOnly=true`; `serverMode=preview`; Chromium production dist.
- All 54 named scenarios report PASS.
- Service worker was active and controlled the page. Cache name: `ygo-duel-offline-d93467069e402ce5`; 379 cached files; root and index cached.
- Cold reload from cache with network disabled passed.
- Arabic Cairo font served after cold offline reload (HTTP 200, 599,548 bytes).
- A real OCGCore Solo duel started after cold offline reload and quit successfully while network remained disabled.
- Off-origin HTTP(S) attempts: 0; blocked attempts: 0. No off-origin WebSocket connection; probe was blocked before network access. No uncaught page errors.

### Newly identified warning: local card-image 504 responses

The same report contains **15 console errors**: same-origin requests under `/cards/full/{passcode}.jpg` returned HTTP 504. The failed passcodes were:

`34568403, 91597389, 24317029, 70138455, 66989694, 40591390, 34290067, 55991637, 73481154, 80727036, 12817939, 423705, 51228280, 90147755, 15294090`.

This is important: the Offline-only acceptance step passed and the browser had zero uncaught page errors, but these 15 failed local image requests remain real asset/loading errors and must not be described as a clean zero-console-error run. They are same-origin local image requests, not evidence of off-origin network dependence. Determine whether the responses are expected missing assets, a preview-server timeout, or a cache/asset packaging issue by matching each passcode to the manifest and actual built output. The test's passing Solo duel does not establish that every card face is present.

### Updated offline conclusion

For the tested Chromium production build, the app shell, Arabic font, cold reload, and real OCGCore Solo duel all worked with network disabled. This is stronger than a generic route smoke test. Still, the 15 local JPG 504 errors, zero local full-face/Field Mat matches in the manifest workspace, and absence of physical Android/WebView acceptance mean full offline artwork completeness is **not proven**. The physical-device and multiplayer boundaries above remain unchanged.


## Root-cause classification of the 15 local card-image 504s

The passcode-level coverage records and repository asset policy now narrow the cause substantially:

- All 15 failed passcodes resolve to manifest records whose image.local_status is no_local_match; the manifest summary reports 0 local full-face matches and 0 local Field Mat crop matches across the entire CI manifest.
- The local resolver is configured for these records, but that field only proves the URL is known. It does not prove a corresponding JPEG is present.
- assets/cards/full/, assets/cards/cropped/, and assets/cards/manifests/ are explicitly Git-ignored. The standard full-JPEG pack is intentionally kept in the local working copy and is not committed to this public repository.
- The separate private image-pack workflow downloads and verifies the 3,190 standard full faces and 36 Field Mat crops, then removes the plaintext asset directories before uploading an encrypted hand-off artifact. That workflow is separate from CI #1392's ordinary quality-gate workspace; #1392 did not provision or decrypt the private pack.

**Corrected classification:** the 15 HTTP 504 responses are consistent with the expected absence of ignored local JPEG files in the clean CI runner. They are not evidence that the app is attempting to fetch card art from an external host, nor do they by themselves prove a defect in the card-image resolver. They remain 15 failed same-origin image requests in that CI environment, so the report must retain them as console/resource errors rather than call the run zero-error.

This resolves the main ambiguity in the earlier wording: the strongest supported explanation is **unprovisioned local image assets in the CI workspace**, not an unexplained preview-server failure. It does not establish that the user's local copy currently contains the pack, or that the pack loads successfully after installation. That still requires running the documented one-time cards:images:setup in the actual working copy (or otherwise placing the verified plain JPEGs there), then checking the image verifier, production build, and real-image browser rendering with off-origin network blocked.

The encrypted artifact is not a substitute for the chosen ordinary-JPEG method: it is not directly usable by the runtime and must not be represented as installed. No image binaries were added to the public repository, and no production code change is justified by these 15 CI-only missing-file responses.

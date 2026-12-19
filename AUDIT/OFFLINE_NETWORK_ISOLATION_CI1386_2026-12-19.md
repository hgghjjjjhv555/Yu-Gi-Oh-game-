# Full off-origin network denial in Chromium — CI #1386

**Date:** 19 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Exact tested source head:** `3e88ed2bb88cdce6da062a9b32f48c4760685be5`  
**Workflow:** [Engine and Data Quality Gates #1386](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50530298926)  
**Result:** PASS — all three jobs succeeded; the Node 24 application job completed all 31 steps.

## Why the additional WebSocket gate was needed

CI #1385 made off-origin HTTP(S) denial mandatory and proved the built `dist` Solo path with external HTTP(S) blocked. It also observed WebSocket events, but did not block off-origin WebSocket connections. Therefore `websocketConnectionsBlocked=false` was deliberately recorded in the #1385 network report. Absence of an external WebSocket in that test flow was not treated as proof that other app paths could not open one.

This change closes that gap in the browser diagnostic:

- `APP_NETWORK_POLICY=deny-external-network` now means off-origin HTTP(S) requests and off-origin WebSockets are both denied.
- For backward compatibility, the previous `APP_NETWORK_POLICY=deny-external-http` value is still accepted and maps to the same expanded policy.
- The Playwright browser context intercepts WebSockets before the browser can connect to their remote server. It allows only the app's own matching local endpoint and protocol; in development, that preserves Vite's local HMR WebSocket.
- Each blocked socket is recorded in `blockedExternalWebSockets`, with screen mode, scope, and URL.
- A test-only probe connects to `wss://offline-websocket-probe.invalid/should-be-intercepted`. The route closes it with code 1001. The route handler deliberately does not call `connectToServer()`, so Playwright mocks/intercepts the socket rather than forwarding it to an external server.

Playwright documents `BrowserContext.routeWebSocket` as a routing hook for WebSocket connections, and specifies that the routed socket is not connected to the server unless `connectToServer()` is called: [BrowserContext.routeWebSocket](https://playwright.dev/docs/api/class-browsercontext#browser-context-route-web-socket), [WebSocketRoute](https://playwright.dev/docs/api/class-websocketroute).

## Browser evidence

| Check | Development server | Production `dist` |
|---|---:|---:|
| App route scenarios | 49/49 PASS | 49/49 PASS |
| Network policy | `deny-external-network` | `deny-external-network` |
| WebSocket interception probe | blocked and closed | blocked and closed |
| Probe close code | 1001 | 1001 |
| Off-origin WebSocket connections from tested app flow | 0 | 0 |
| Uncaught JavaScript page errors | 0 | 0 |
| Off-origin HTTP(S) attempts | 1 | 1 |
| Off-origin HTTP(S) attempts blocked | 1 | 1 |
| Off-origin HTTP(S) responses | 0 | 0 |

The development diagnostic recorded two WebSocket events to the local Vite endpoint `ws://127.0.0.1:4180` (initial page and post-reload HMR). Neither was blocked. The production diagnostic recorded no application WebSocket events; the intercepted probe is listed separately in `blockedExternalWebSockets`.

The single HTTP(S) attempt in each denied-network route report was a Discord avatar image while displaying the Multiplayer entry screen. It was aborted before response. This remains an Online/Multiplayer asset dependency; this test does not claim that Multiplayer works offline.

Within the tested local Solo and app routes:
- No off-origin HTTP(S) response was received.
- No off-origin WebSocket was allowed.
- Solo made no external HTTP(S), external WebSocket, TURN or relay service requests.
- No account/auth API or analytics request was made from the local startup/Solo flow.
- No JavaScript page error was recorded.

## Full CI #1386

All three GitHub Actions jobs succeeded:
1. Detect source changes since last full validation.
2. Validate Project Control records and generated views.
3. Node 24 · OCGCore · CPU · build · manifest — all 31 steps succeeded.

Additional results:
- Unit tests: 879 PASS / 0 FAIL.
- OCGCore/Duel integration: 194 PASS / 0 FAIL / 3 SKIP (197 total).
- Seeded OCGCore prompt/response fuzz: 100/100 duels completed; 72,151 prompts; 72,151 submitted responses accepted; 0 rejected; 0 unanswered; 0 fuzz-guard surrenders; 0 field-state mismatches; 0 chain-snapshot mismatches; 0 UID-move identity mismatches.
- CPU benchmark and OCGCore prepared-cache offline reuse: PASS.
- `npm run build:offline` with the CI-only browser hook: PASS.
- Phaser Deck-top: PASS.
- DeckEditor desktop/mobile: PASS.
- App routes/Settings/Duel observe-only browser acceptance: 46 scenarios PASS.
- App routes/Settings/Duel with HTTP(S)+WebSocket denial: 49 scenarios PASS on development and production `dist`.
- DeckEditor import/export/delete: 17 scenarios PASS.
- Phaser card-image loader: 9 scenarios PASS.
- Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep: 39/39 checks PASS, including local Worker relay signalling, two real browser peers, actual PrivateRoom handshake, Lockstep decision packets and two OCGCore WASM duels. This proves the local relay integration test environment, not public NAT/TURN connectivity or offline Multiplayer.
- Card/script/image/Arabic coverage manifest and OCGCore message matrix generation: PASS.

## Artifact and remaining image limitations

- Artifact `card-coverage-manifest`: ID `17326537666`, size 4,161,042 bytes, expires `2027-01-02T19:37:04Z`.
- Manifest: 3,208 unique catalogue IDs; 3,206 passcode-bearing records; 3,190 distinct canonical passcodes.
- The CI runner does not contain the ignored local JPEG folders: `local_full_face_match=0` and `local_field_art_crop_match=0`.
- The Phaser image-loader regression uses deterministic PNG fixtures; it does not prove that the 3,190 production JPGs have been installed or displayed.
- The command `npm run cards:images:setup` has still not been executed on the user's device.

## Scope and status

**Proven:** within the covered Chromium routes, both the development app and built production `dist` deny off-origin HTTP(S) and WebSocket connections. Local development HMR WebSockets remain permitted. The Solo path does not depend on off-origin network responses in these tests.

**Not proven:** Android WebView, physical-device or clean-device cold-start operation without internet, real production JPG visual acceptance, real YouTube streaming while offline, an offline Multiplayer experience, clean-clone OCGCore source provisioning, or permission to redistribute card artwork/BabelCDB.

Current classification:
- `LOCAL_SOLO_BROWSER_NETWORK_ISOLATION`: **PASS** within tested Chromium routes.
- `PRODUCTION_DIST_NETWORK_DENIAL`: **PASS** within tested Chromium routes.
- `OFF_ORIGIN_WEBSOCKET_DENIAL`: **PASS** for the explicit probe and tested app flows.
- `OFFLINE_COMPLETE`: **PARTIAL / NOT YET PROVEN**.
- Local JPG extraction, Android/WebView and independent cold-offline acceptance, clean-clone OCGCore provisioning, and CDB licensing remain **TODO / OPEN**.

No production gameplay, OCGCore, database, Multiplayer protocol, or main-branch change was made by this WebSocket-denial improvement. The code change is confined to the browser acceptance harness and workflow policy.

# TASK-008 Relay Trust and External Connectivity Review — 14 December 2026

## Scope and exact state
- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`; branch: `audit/engine-quality-roadmap-20261123`.
- Source reviewed: `cc45b752622ef51a117e7447f891a22509385bc6`.
- [CI #1184](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49161749789) passed after the Project Control synchronization; 191 run records and five generated views were current.
- [Diagnostic #219](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49161749859) passed on the same synchronization checkpoint. It is SELECT_SUM evidence, not network acceptance.
- PR #2 remains Open / Draft / Not merged; main remains `dea523b07dc69c222358606f8c5887d98094d956`.

## Findings

### Worker Relay
`worker/relay.js` imports `verifyEvent` from `nostr-tools/pure`. EVENT payloads must pass the bounded envelope/game-event checks and cryptographic verification before fan-out. Invalid signatures, altered content, altered IDs and mismatched pubkeys are rejected. The relay forwards only tagged ephemeral game events and bounds message bytes, subscriptions, filters and per-socket rate.

Evidence: `tests/engine/gameRelay.test.ts` explicitly tests invalid signatures, altered event IDs and mismatched pubkeys and asserts no subscriber fan-out. `worker/index.js` additionally rate-limits WebSocket handshakes and fails closed if identity/limiter infrastructure is unavailable; `tests/engine/turn.test.ts` covers those guards.

### Public Lobby receive path
`src/multiplayer/lobby.ts` validates envelope shape/size, game tag, event age and `verifyEvent(event)` before parsing content or changing presence/chat/invites. `tests/engine/lobby.test.ts` mutates the content of a valid signed event and confirms the forged event is ignored; foreign tags, stale events and malformed payloads are also covered.

### Spectator receive path
`src/multiplayer/spectate.ts` verifies the expected host pubkey, lobby kind/tag, watch-code tag/body and Nostr signature before accepting setup/history/decisions/chat/end. Initial setup is additionally bound to a per-viewer random challenge and room peer. The signer interface does not expose its secret key.
**Coverage boundary:** `tests/integration/multiplayer.test.ts` already has a focused test, “spectator rejects unsigned, wrong-host and wrong-challenge setup messages”. It rejects unsigned setup, a valid signature from the wrong host, a correctly signed event with the wrong challenge, and replay from a different room peer. However, that test does not mutate an otherwise valid signed event's content, ID, signature or tags. Add those tampering cases to prove the `verifyEvent` failure branch directly.

### Trystero and private duel packets
`src/multiplayer/client.ts` configures Trystero with the game's Relay plus five public relays. The game's own Relay verifies Nostr events before forwarding. The exact internal receive-verification behavior of pinned `trystero` / `@trystero-p2p/core` 0.27.0 was not independently established from checked-in source in this pass; do not attribute the game's Relay verification to third-party public relays or claim the dependency has been fully audited.
PrivateRoom decisions travel over Trystero peer data channels, not as Nostr-signed lobby events. The project checks room/peer handshake, protocol/revision, message bounds, Lockstep sequence, prompt fingerprint and response type/shape. This is application-level consistency validation, not a per-packet digital signature or a guarantee against a malicious peer controlling its own client.

### STUN/TURN/NAT
- `worker/index.js` implements `/turn`, requests short-lived Cloudflare TURN credentials, filters malformed/unsafe ICE URLs and port 53, and fails closed when rate limiting is unavailable.
- `src/multiplayer/turnServers.ts` validates ICE server configuration, requires credentials for TURN URLs, coalesces requests, applies no-store/timeout behavior, caches valid credentials and retries empty/failed results.
- `tests/engine/turnServers.test.ts` uses stubbed fetch responses for normalization/cache/timeout/retry. `tests/engine/turn.test.ts` mocks provider responses and tests fail-closed behavior.
- `scripts/test-worker-relay.mjs` runs isolated local Wrangler + local Durable Object + Chromium peers. Its own report states both Trystero peers use only the local relay and an empty ICE-server list. It proves local WebRTC data channels and a real OCGCore/Lockstep duel, not public Internet NAT traversal, live TURN allocation, public relay availability or production deployment.

Classification:
- Worker Relay signature verification: SOURCE + NEGATIVE UNIT TEST VERIFIED.
- Public Lobby signature verification: SOURCE + NEGATIVE UNIT TEST VERIFIED.
- Spectator host signature verification: SOURCE + NEGATIVE IDENTITY/CHALLENGE TESTS VERIFIED; direct signed-event tampering case NOT FOUND.
- Trystero Nostr inbound event-signature verification: ABSENT in the pinned 0.27.0 adapter receive handler; AES-GCM room-key encryption and automatic ECDSA/DTLS identity handshake are present in core source, with `identity: 'none'` selecting ephemeral identity rather than disabling handshake.
- PrivateRoom/Lockstep: SOURCE + LOCAL INTEGRATION EVIDENCE; no per-packet Nostr-signature claim.
- Public STUN/TURN/NAT: NOT PROVEN.
- Overall TASK-008 / FND-007 remains OPEN / PARTIAL. No production fix is justified by this evidence.

## Next bounded actions
1. Add a Spectator negative test that mutates signed host event content, ID, pubkey, tags, watch code and challenge; assert no state is accepted.
2. Add a negative integration test that injects a forged Nostr EVENT through the public-relay/Trystero topic receive path, then verifies the encrypted-signal decrypt and peer-identity handshake reject it without connecting or accepting a peer. Exercise the core ECDSA/DTLS handshake and AES-GCM room-key protection through the app's existing `identity: 'none'` / room-code configuration, including attacker-controlled signaling attempts.
3. Test two independently routed devices/networks: same LAN, separate household ISPs, mobile carrier and restrictive/UDP-blocked network. Record ICE candidate types, selected candidate pair, states, TURN relay use, failures and timeouts.
4. Verify live `/turn` response, credential rotation/expiry and actual TURN selection in a production-like environment without logging secrets.
5. Do not change production networking code absent a reproduced defect.

No secrets or credentials were recorded. No deployment, merge, main-branch update or production code edit occurred.

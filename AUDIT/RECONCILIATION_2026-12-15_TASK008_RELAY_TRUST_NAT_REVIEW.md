# TASK-008 — Relay trust boundaries and external NAT/STUN/TURN review

**Review date:** 15 December 2026  
**Audited branch:** `audit/engine-quality-roadmap-20261123`  
**Code/test baseline:** `fefb17a1af47129fa335d32bbe6453bdb8a7b710` (CI #1252 full application gate)  
**Audit head:** `c00758645e8d22a52c500b45abac6ce032a2b378` (documentation-only changes after the tested code baseline)  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` unchanged  
**PR #2:** OPEN / DRAFT / NOT MERGED.

## Executive result

The project has a meaningful local multiplayer security boundary, but external connectivity and production deployment are **not proven**. The local Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep integration passes CI #1252. Code review confirms signed lobby events, NIP-44-encrypted private invitations, password-protected Trystero rooms, signed spectator messages and a non-persistent game relay. It also confirms that the lobby is intentionally public: presence and chat are sent in plaintext to public Nostr relays, and spectator room codes are advertised publicly. Direct peer-to-peer ICE is allowed, so public IP candidates may be exposed to the other peer. The Cloudflare TURN path is implemented but the test suite does not exercise the deployed TURN service or cross-network NAT.

**TASK-008 remains IN_PROGRESS / FND-007 PARTIAL.** No production code was changed in this review.

## 1. External connection inventory

### Lobby discovery and chat

- `src/multiplayer/lobby.ts` defines five destinations: the project's own `wss://duelorigins.online/relay` plus four public relays: `wss://relay.primal.net`, `wss://relay.nostr.net`, `wss://relay.snort.social`, and `wss://offchain.pub`.
- The app publishes and subscribes to the same lobby event stream across all five relays. The event kind is 25050 (ephemeral Nostr range) and the topic tag is `duelorigins-lobby-v1`. Presence is refreshed every 60 seconds; stale peers expire after 150 seconds. The lobby caps the visible peer set at 1,000.
- Signed public presence contains player name, busy/online state, avatar/look data (including country/team fields), and, when spectating is enabled, the watch code and opponent display name. Lobby chat text is also plaintext JSON in the signed event content. A public relay operator or another subscriber can read these values and observe connection metadata/IP/timing.
- Invite and decline payloads are NIP-44 encrypted to the recipient. The sender/recipient public keys and event metadata remain visible, but the invite content/room code is not sent in plaintext. Existing lobby tests assert that the private room code is not present in the relay event content.
- The watch code is intentionally advertised in public presence. Spectating is therefore a public lobby feature, not a private spectator channel. The watch room is limited to the host plus up to eight spectators.

### Private duel signaling and data channel

- `src/multiplayer/client.ts` builds `ROOM_RELAYS` from the project's own relay plus five relays selected from Trystero's default public relay list. This is a separate signaling path from the fixed lobby relay set; some public destinations may overlap.
- The lockfile pins Trystero **0.27.0**. Private rooms pass the 12-character room code as the Trystero password, set `identity: 'none'` (throwaway per-session identity), `maxUsers: 2`, and a 32 KiB receive limit. `newCode()` uses 12 cryptographically random characters from a 32-character alphabet, giving 60 bits of room-code entropy. The invite content carrying that code is NIP-44 encrypted.
- Trystero documents password-derived signaling encryption (PBKDF2-SHA256, 600,000 iterations; AES-256-GCM). The room password protects signaling payloads from relay observers; WebRTC data channels provide the transport encryption after peers connect. The public relay still observes traffic metadata and encrypted signaling volume.
- The app's own relay is not a room-membership authorization server. It forwards valid signed ephemeral Nostr events matching supported topic tags. Room secrecy and peer verification are supplied by Trystero's password/identity protocol and the app's own handshake, not by a relay-side allowlist.
- The app-level hello handshake checks protocol/revision, role, deck and peer state after Trystero has connected. Trystero 0.27.0 introduced a wire protocol incompatible with 0.26.x; the app's `PROTOCOL` constant does not explicitly encode the Trystero package version. Mixed cached clients may therefore fail before the app-level compatibility message is reached. This is a compatibility risk to test, not a reproduced production defect.

### Spectator trust

- Watch-room messages are signed by the host's lobby identity. The spectator client checks the expected host identity and the signed event/message sequence before applying the snapshot. This is stronger than trusting the room peer ID alone.
- Because the watch code is broadcast in public lobby presence, anyone who can read the public lobby stream can attempt to join the advertised spectator room. This is consistent with public spectating; it must not be described as private.

### Cloudflare TURN/STUN

- Private-room creation and spectator joining call the same-origin `/turn` endpoint. The Worker requests Cloudflare Realtime TURN ICE credentials using server-side `TURN_KEY_ID` / `TURN_API_TOKEN` secrets and requests a 24-hour credential TTL. The secret values are not in the repository and cannot be verified from source.
- The browser normalizer filters invalid ICE entries and requires username/credential for TURN entries. Successful results are cached in memory for 12 hours; empty/error results are cached for one minute.
- The Worker returns an empty ICE list when TURN secrets are absent. The client continues without TURN rather than surfacing a distinct “TURN disabled” state. This is a graceful fallback, but a user behind symmetric NAT/firewall may see only a generic connection failure.
- The app does not set `iceTransportPolicy: 'relay'`; direct host/server-reflexive paths remain allowed and are preferred when they work. This preserves lower latency, but does not hide a participant's public candidate IP from the other peer. TURN is a fallback path, not a privacy guarantee.

## 2. Worker Relay trust boundary

- `worker/relay.js` accepts only Nostr ephemeral kinds 20000–29999, requires a `t` topic beginning `duelorigins-` or a non-empty `x` topic, and verifies event ID/signature before fanout. It does not persist events; it forwards to matching live subscriptions.
- It is deliberately open to any valid signer and has no room-membership ACL or per-room authorization. That is acceptable for a public signaling relay only because the application layer uses encrypted Trystero signaling and verifies peer identity. It still leaves an abuse surface: a valid signer can publish arbitrary matching ephemeral events and consume verification/fanout resources.
- Limits visible in source: 64 KiB maximum message; 150 messages per 10 seconds per socket; 16 subscriptions per socket; up to eight filters per subscription; bounded filter keys/values. The Worker edge limiter allows 120 relay connections per minute per account/IP and 60 `/turn` requests per minute per account/IP. Missing rate-limiter bindings fail closed. These are useful controls, but no per-account concurrent-socket cap or global aggregate message budget is evident in this code.
- The relay intentionally ignores `since`/`until` because it stores no event history and client clocks may differ. Lobby clients separately validate signature, kind/tag, payload shape and a ±120-second freshness window. The app receive layer relies on the Nostr pool's duplicate handling; there is no explicit event-ID replay cache in `Lobby.receive`, and current tests do not exercise multi-relay replay/deduplication. This remains a bounded test gap, not a confirmed exploit.
- The production relay is one Durable Object instance, so it is a central availability/scaling dependency. No outage or capacity failure was reproduced.

## 3. What is actually tested

| Test/evidence | What it proves | What it does not prove |
|---|---|---|
| CI #1252 — 24/24 | Local Worker Relay, Trystero/WebRTC, PrivateRoom/Lockstep integration, browser checks and the rest of the listed app gates pass on the exact code/test HEAD. | Public relay availability, real Cloudflare TURN, cross-NAT connectivity or IP privacy. |
| `scripts/test-worker-relay.mjs` | Local Worker relay accepts a valid signed ephemeral event, rejects non-ephemeral events, applies filters/limits, and drives two local browser peers through a PrivateRoom/Lockstep duel. | Public internet relays or Cloudflare TURN. |
| `tests/browser/trystero-peer.html` / `private-room-peer.html` | Real browser peer negotiation through a local relay. | Both use `turnConfig: []`; no TURN path or external NAT is exercised. |
| `tests/engine/turnServers.test.ts` | URL normalization, caching and error handling with mocked fetch responses. | The deployed `/turn` endpoint, live secrets or Cloudflare TURN credentials. |
| `wrangler.turn-guard-test.jsonc` | Missing rate-limiter binding fails closed in the test Worker configuration. | Whether production secrets/bindings are actually configured. |
| `tests/engine/lobby.test.ts` | Forged/foreign/stale/malformed lobby events and private invite encryption are covered. | Multi-relay duplicate/replay behavior and mixed Trystero-version compatibility. |

Therefore the accurate claim is: **local multiplayer integration is automated and passing; public Internet connectivity and production TURN are not yet verified.**

## 4. Trystero version review

- The repository pins Trystero 0.27.0. Its release notes describe throwaway identities and a new wire protocol that is not compatible with 0.26.x clients; this should be included in the app's compatibility policy.
- The older Trystero relay-announcement storm reported in issue #192 was addressed in 0.25.4 by reducing steady-state announcements and backing off rate-limited relays; subsequent releases updated the default relay list and reconnection behavior. The pinned 0.27.0 is newer than that fix, so the old high-frequency announcement issue is **not** established as a current project defect.
- References: [Trystero v0.27.0 release](https://github.com/dmotz/trystero/releases/tag/v0.27.0), [Trystero issue #192](https://github.com/dmotz/trystero/issues/192), [Trystero README](https://github.com/dmotz/trystero).

## 5. Findings and priority

1. **Confirmed privacy behavior (design disclosure):** public lobby presence/chat are plaintext to the selected Nostr relays; watch codes and opponent display names are advertised. Private invites are encrypted. Decide whether the UI clearly tells users that lobby chat and spectator discovery are public.
2. **Confirmed privacy trade-off:** direct P2P is allowed; no relay-only IP-hiding mode exists. Decide whether a user privacy option should force TURN relay, accepting higher latency and bandwidth cost.
3. **External validation gap (P1):** no test proves deployed TURN credentials, public relay availability or connectivity across independent NATs. TASK-008 stays open until this evidence exists.
4. **Relay abuse hardening (P2):** no relay-side room ACL, concurrent-socket cap or global aggregate event budget is visible. Encrypted room signaling mitigates content injection, but rate-limit stress and malformed signed-event fanout need explicit tests.
5. **Compatibility test gap (P2):** Trystero 0.27.0 is wire-incompatible with 0.26.x; no mixed-version client test or explicit Trystero-version handshake field is present.
6. **Replay/dedup test gap (P2):** the app has no explicit event-ID replay cache at `Lobby.receive`; it relies on pool-level deduplication. Verify this behavior with duplicate events delivered from multiple relays before changing code.

## 6. Next actions

- Build an external TURN smoke test that calls the deployed `/turn` endpoint without logging usernames/passwords, forces `iceTransportPolicy: 'relay'` in a test-only peer connection, and confirms a selected relay candidate pair/data-channel exchange.
- Then run two peers from independent egress/NAT paths and record candidate types, selected candidate-pair type, connection state, RTT and whether TURN was used. Keep credentials and candidate IPs redacted in artifacts.
- Add tests for public-relay reconnect/replay/deduplication, malformed-but-validly-signed event fanout and concurrent connection limits.
- Add a mixed-version compatibility test for Trystero 0.26.x versus 0.27.0 or make the transport protocol version explicit in the app handshake.
- Decide whether public lobby chat/watch discovery needs a clear UI notice and whether relay-only IP privacy is a user-selectable mode.

**No production code, Worker configuration, secrets, database, deployment or main branch was changed by this review.**

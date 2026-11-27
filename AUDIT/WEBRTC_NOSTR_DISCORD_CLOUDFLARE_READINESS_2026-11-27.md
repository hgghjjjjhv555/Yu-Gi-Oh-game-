# WebRTC / TURN / Nostr / Discord / Cloudflare Readiness Audit — 2026-11-27

## Scope and evidence

Reviewed the current audit-branch source at `audit/engine-quality-roadmap-20261123`, including:
- `src/multiplayer/client.ts`, `src/multiplayer/relays.ts`, `src/multiplayer/turnServers.ts`
- `src/multiplayer/lobby.ts`, `src/multiplayer/spectate.ts`
- `worker/index.js`, `worker/relay.js`, `worker/accounts.js`, `worker/discord.js`, `wrangler.jsonc`
- `tests/engine/turnServers.test.ts`, `tests/engine/turn.test.ts`, `tests/engine/gameRelay.test.ts`, `tests/engine/lobby.test.ts`, `tests/engine/accounts.test.ts`, `tests/engine/accountsRoutes.test.ts`, and `tests/integration/multiplayer.test.ts`.

No production code, credentials, remote service, remote D1 database, deployment, or public relay was changed or contacted during this review.

## CI #574

GitHub Actions run **#574 / 46006044607** completed with conclusion **success** on exact HEAD `a78a22b8941f42732d7e3b66eefbc5cf5e773599`. Its single quality job completed successfully, including locked install, OCGCore preparation, unit tests, self-check, OCGCore/integration tests, seeded fuzz, CPU benchmark, production build, Chromium browser regression, card manifest, message matrix, and artifact upload.

This is repository CI evidence only; it does not establish public-network connectivity or external-service credentials.

## Connection topology

- Public lobby uses Nostr ephemeral events via `nostr-tools` `SimplePool`, with `enableReconnect: true`, over `LOBBY_RELAYS`: the game's `wss://duelorigins.online/relay` plus four public relay URLs.
- Private duel rooms and spectator rooms use Trystero `joinRoom`; signaling relays are `GAME_RELAY` plus Trystero's configured default relay set. Duel decisions travel peer-to-peer after signaling; the game Worker relay is a Nostr-compatible ephemeral EVENT/REQ/CLOSE relay, not a game-state server.
- Worker relay events are not persisted. The Durable Object fans out matching events to current subscriptions only. The code restricts events to the game's ephemeral event range and expected lobby/Trystero tags, bounds message/filter/subscription sizes, rate-limits sockets, and validates handshake rate-limit availability before accepting a WebSocket upgrade.

## ICE / TURN

- Each room creation and spectator join awaits `relayServers()`, which requests same-origin `GET /turn` with `cache: no-store` and a 5-second overall fetch/body deadline.
- The client validates ICE URL schemes and bounds, rejects port 53, and requires both username and credential for TURN URLs. Valid credentials are cached for 12 hours; empty/failed responses retry after one minute. Concurrent requests share one pending fetch.
- Worker `/turn` returns an empty list when TURN secrets are absent, otherwise rate-limits by authenticated account or Cloudflare client IP and requests Cloudflare Realtime TURN credentials with a 24-hour TTL. Upstream/network failures return no-store 502 with an empty list; missing/broken rate limiting fails closed.
- Room config supplies `turnConfig` only when the returned list is non-empty. Therefore absent/unavailable TURN credentials mean Trystero proceeds with its default/direct ICE configuration; there is no code evidence here of a forced TURN-only mode or guaranteed relay fallback.
- Tests cover URL normalization, concurrent fetch coalescing, cache expiry, retry after empty/failed results, body timeout, Worker route method/rate-limit/upstream handling, and account/IP rate-limit keys. These tests mock fetch and the limiter; they do not prove Cloudflare TURN credentials are provisioned or that real ICE candidate gathering, NAT traversal, UDP/TCP/TLS relay paths succeed.

## Disconnect / reconnect behavior

- `PrivateRoom` accepts the first transport peer and rejects a second peer from inheriting the room. `onPeerLeave` for that peer calls `disconnected()`, which fails and closes the room, aborts Lockstep, closes the spectator host, and tells the user to return to the lobby and create/join a room again.
- This is an intentional fail-closed lifecycle boundary: the code does **not** resume an in-flight duel on a replacement peer or reconstruct OCGCore state after a peer disconnect. Do not describe this as automatic duel reconnect.
- Lobby Nostr transport enables SimplePool reconnect, but the inspected lobby unit tests use an in-memory bus. The inspected test suite does not establish real relay reconnect timing, browser network handoff, peer renegotiation, ICE restart, or reconnection after mobile sleep.
- Existing integration multiplayer tests exercise Lockstep, mirrored OCGCore, and spectator replay using in-memory/test room transports; they are not public WebRTC transport tests.

## Discord OAuth / account service

- Worker implements Discord authorization-code sign-in with `identify` and conditionally `guilds.join`, a cookie-bound OAuth state value, a 30-day HMAC-signed HttpOnly/Secure/SameSite=Lax session cookie, and API endpoints guarded by that session.
- Discord guild join/role assignment and webhook posting are best-effort asynchronous operations; failures do not block sign-in or duel stats.
- Unit tests exercise session signing/tampering/expiry, account routes and method/configuration checks, local SQLite schema/statistics, and Discord guild-role/webhook calls with mocked fetch.
- The inspected route tests do not execute a real Discord browser authorization round-trip, token exchange, production guild membership/role permissions, or webhook delivery. Those remain externally unverified.

## Cloudflare / D1 readiness

- `wrangler.jsonc` declares the Worker, static assets, Durable Object relay, D1 production binding, preview D1 binding, migrations, cron trigger, and relay/TURN/account write rate-limit bindings.
- Local Worker tests use mocked bindings and in-memory SQLite; previous local D1 checks remain local-only. No Preview deployment, remote D1 migration, production binding check, or deployment was run here.
- Configuration presence is not proof that deployed Cloudflare resources, secrets, namespaces, OAuth redirect allowlists, Durable Object migration state, and preview isolation are correctly provisioned.

## Findings and disposition

1. **No confirmed production-code defect was demonstrated by this static review.** No source change is justified without a reproducible failure on the actual transport or a concrete configuration mismatch.
2. **Automatic duel reconnect is not implemented by design in the inspected lifecycle.** A peer leave terminates the room rather than risking divergent in-flight engine state.
3. **Real WebRTC/ICE/TURN remains unverified.** Current tests validate configuration logic and mocked Worker behavior, not public network traversal.
4. **Real Nostr publish/subscribe/reconnect remains unverified.** Current Nostr tests use an in-memory transport or test the Worker relay logic directly.
5. **Real Discord OAuth and deployed Cloudflare Preview/Production/D1 remain unverified.**

## Safe next verification gates

- Use a dedicated, authorized Cloudflare Preview deployment with preview-only D1 and non-production secrets; verify `/turn`, `/relay`, OAuth callback, D1 migrations, Durable Object, and limiter bindings without touching Production.
- Run two real browsers/devices on distinct networks and capture WebRTC `iceConnectionState`, selected candidate pair, candidate type (host/srflx/relay), and data-channel delivery for direct and TURN-assisted cases.
- Test mobile background/foreground, Wi-Fi-to-cellular handoff, relay loss, peer leave, and rejoin. Expected current behavior for an in-flight duel is a clear terminal disconnect and fresh room, not stateful resume.
- Run real Nostr ephemeral event publish/subscribe and reconnect checks against the preview relay and selected public relays, using test identities and no production user data.
- Complete Discord OAuth only with a dedicated test application/guild and preview callback URL.

## Change safety

No code or game-rule changes were made. No external network service was contacted. PR #2 remains open/draft and unmerged; `main` is unchanged.


## Follow-up: Trystero wire compatibility and peer-IP privacy

### Dependency compatibility

- The lockfile pins `trystero@0.27.0`.
- Trystero's 0.27.0 release notes explicitly state that its signaling wire protocol is incompatible with 0.26.x peers. The release also consolidates relay options under `relayConfig`.
- This project uses a shared `APP_ID` namespace and the same signaling relay pool, and `client.ts` contains a comment that older builds still meet on those relays. That statement is only about relay discovery/endpoints; it must not be interpreted as wire compatibility between 0.26.x and 0.27.0.
- The game's `PROTOCOL` and `duel.revision` checks happen in the application hello after Trystero has established its transport. They cannot guarantee that a stale client with an incompatible Trystero wire protocol reaches that hello.
- Repository scan found no registered service worker or custom service-worker/PWA update mechanism. This does not establish the deployed Cloudflare/browser cache policy, nor prove that stale tabs are common; an already-open old tab can nevertheless remain on its loaded JavaScript until reloaded.
- Disposition: compatibility risk for mixed-version open tabs, not a demonstrated current production outage. No protocol/APP_ID change was made because it would alter room discovery and requires a deliberate rollout/compatibility policy.

### Peer IP visibility

- Trystero's current security guidance explains that direct WebRTC peers exchange ICE candidates and can learn each other's public (and sometimes local) IP addresses. TURN-only transport can hide peer addresses from the other participant, but requires working TURN credentials and changes connection routing.
- Current game rooms do not set `rtcConfig.iceTransportPolicy = 'relay'`; they allow normal direct ICE and optionally pass TURN servers. This is appropriate for direct P2P performance but means opponent IP visibility is an inherent privacy trade-off.
- Disposition: document as a product/privacy decision. Do not force relay-only mode without explicit product direction, real TURN availability evidence, and bandwidth/cost/reliability testing.

## Follow-up verification limits

- Source inspection confirms the absence of a service-worker registration in the tracked app entry and Vite config; it cannot determine deployed CDN cache headers or browser tab update behavior.
- The Trystero release compatibility statement is upstream dependency evidence; no real mixed-version browser session was run.


### Trystero room-error and handshake lifecycle follow-up (2026-11-27)

- Reviewed the pinned-client path in `src/multiplayer/client.ts` and its user-facing room UI in `src/app/screens/lobby.ts`.
- `PrivateRoom` registers `room.onError`; the callback translates known transport errors and publishes the message through `onChange`. The lobby renders the error text. For a room with no accepted opponent, the UI offers `Try again` by leaving and recreating/rejoining the same room.
- Transport termination is handled separately: `onPeerLeave` calls `disconnected()`, which routes through `fail()`, aborts Lockstep, closes the watch room, leaves the Trystero room and notifies the duel UI once. Rejected inbound processing and failed sends also route through `fail()`. The host's start/ack handshake has a 20-second timeout; the initial connection waiting notice is scheduled at 30 seconds and cleared after a valid hello.
- A narrow UX limitation remains: after a valid hello, if the host's start acknowledgement times out, `opponent` is already set. The lobby therefore does not render its special `Try again` action (that action is conditional on no opponent); the user can leave and recreate the room manually. This is recoverable UI friction, not evidence of an OCGCore or lockstep correctness defect. No automatic retry was added because retrying a room with a partially completed peer handshake requires proving both peers have released the old room/peer slot first.
- The room error callback itself does not immediately close the room. This is consistent with Trystero's documented distinction between asynchronous room errors (including relay/connectivity diagnostics) and actual peer departure; closing on every error could terminate recoverable relay/connectivity states. Actual peer leave and rejected sends have explicit termination paths.
- The 30-second waiting timer can replace an earlier no-opponent diagnostic with a generic waiting message if the room remains unjoined. This is a minor diagnostic-priority issue; it does not bypass the retry/cancel controls. No user-visible evidence currently demonstrates that it causes a failed duel to be accepted or a partial duel to continue.
- Upstream compatibility reference: Trystero 0.27.0 documents structured `room.onError` codes and rejected action-send errors, and its current connection guide recommends a visible waiting state because not every relay outage yields a join callback: https://github.com/dmotz/trystero/releases/tag/0.27.0 and https://trystero.dev/docs/connections/ .
- Validation boundary: this was a static source review against the pinned repository code and upstream API documentation. It is not a real-browser, two-network WebRTC/ICE/TURN run. No test was added because the observed behavior is currently coherent and no deterministic defect was established. No production source, network protocol, rules, or OCGCore ordering was changed.

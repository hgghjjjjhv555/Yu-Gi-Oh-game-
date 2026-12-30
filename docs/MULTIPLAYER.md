# Multiplayer architecture — archived and disabled in this branch

> **Status (30 December 2026): DISABLED / NOT SHIPPED.** This document is retained only as a historical architecture record. The local-only branch removes the Multiplayer entry point and route loader, the account/Discord/relay Worker modules, TURN and relay deployment bindings, database schemas and migrations, related scheduled workflows, and client access from the shipped title flow. `/relay`, `/turn`, `/auth/*` and `/api/*` now return 404. Do not follow the deployment or setup instructions below for this branch.

The former implementation used Trystero/Nostr for lobby signaling and WebRTC data channels for peer duels. It also had optional Worker-backed relay/TURN and Discord/account features. Those descriptions below document the previous design only; none is an enabled capability of the local Solo product.

## Historical implementation notes

The previous player flow used a shared live lobby, private-room links, peer-to-peer duel state exchange, chat and rematches. It required relay discovery and optional TURN infrastructure, while the Worker optionally supplied Discord authentication, account-linked statistics and relay services.

The previous source layout included `src/multiplayer/`, `src/app/screens/lobby.ts`, a Worker with relay/account modules, Durable Objects and D1 migrations. This branch no longer routes the UI to those features and no longer deploys those Worker endpoints. Existing historical tests and documentation should not be used as acceptance for the local-only build.

## Current product boundary

- Solo CPU duel, Deck Builder, Replays and Settings remain.
- No public lobby, private rooms, WebRTC peer duels, TURN, Nostr relay, Discord login, account statistics, leaderboard, chat, GIF lookup or online reporting.
- Service endpoint tests verify the retired API paths return 404 without forwarding to service bindings.
- The browser network-denial suite verifies that the shipped local-only application makes no off-origin requests.

See [Local-only release notes](LOCAL_ONLY_RELEASE_AR.md) and [offline audit](../AUDIT/OFFLINE_RECONCILIATION_2026-12-30.md).

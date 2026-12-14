# Next Steps — 14 December 2026

## Latest verified gates

- Full quality: [CI #1201](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324), **SUCCESS 24/24** on exact code/test HEAD `6dfbbba31a540dba0f7e59cf3029d06e6106616c`; Project Control 5/5 and source-scope 5/5 also passed.
- Pinned-Core diagnostic: [Diagnostic #236](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450), **SUCCESS 15/15**, including 3/3 focused tests (Puppet Magic, Ferret Flames, Ritual Raven). Diagnostic #236 is separate and did not execute the new Protectcode integration fixture.
- Unit 869/869; OCGCore/Duel integration 188 pass / 0 fail / 3 skip (191 total); real-Core Fuzz 100/100, 71,639 prompts/responses, zero rejected/unanswered, 71,739 snapshots and zero chain/UID/field-state mismatches; 28 raw chain-history count differences remain separately classified.
- CPU benchmark, production build, browser routes/Settings/Duel, Phaser Deck-top, DeckEditor desktop/mobile and IO, card-image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and OCGCore message matrix all passed.
- New Protectcode Talker original Link-value exact-sum test passed in CI #1201: Link-2 + Link-1, amount 3, Adapter/CPU/Lockstep accepted, Core zero RETRY, both materials banished, Protectcode revived. Prior Benghalancer Link-4 and Ritual Raven packed-Level 8 cases remain independently proven.
- Full CI artifact #16736080909 (2,624,274 bytes, SHA-256 `8c20e37ce1aa773940d57fc9dcc678c26dcbcacac80b914a8895e93230a67f21`); diagnostic artifact #16735662282 (4,010 bytes, SHA-256 `8a345a9b36a5092cad99e89c4570608b7c6ee21b196cc88bdbd40d624266f622`).

## Current task sequence

1. **TASK-003 remains active and OPEN:** pinned scan remains 18 official `SelectWithSumEqual` / 5 official `SelectWithSumGreater`, without an official non-empty mandatory SELECT_SUM caller. Authentic runtime cases include Ritual Raven packed alternative, Benghalancer Link-value sum 4, Protectcode Talker Link-value sum 3, Puppet Magic, Tokusano mixed-zone and Ferret Flames opponent-side greater-sum. Next candidate is Level Resist Wall: its original official script selects exact Level sum from Deck after a face-up own monster is destroyed by battle or the opponent's effect. Pinned CDB rows for Level Resist Wall (86133013), Battle Ox (5053103, Level 4), Dark Hole (53129443), and Skelengel (60694662, Level 2) are present. The actual trigger sequence and live Core prompt have not yet been tested.
2. Keep **FND-002 PARTIAL_NOT_PROVEN** until the remaining source-backed cases are either demonstrated or explicitly bounded. Official mandatory groups, same-prompt cross-controller, zero-contribution packed halves, exhaustive pointer/zone parity and universal behavior remain unproven.
3. Keep Fafnir overlay-material **NOT_RUNTIME_PROVEN**: original CDB rows for Drytron Mu Beta Fafnir, Drytron Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei remain absent. No synthetic rows.
4. **TASK-008 remains OPEN / FND-007 PARTIAL:** Worker Relay and Lobby signature checks plus Spectator tampering test are covered; pinned Trystero Nostr receive does not independently verify outer event signatures, while AES-GCM and ECDSA/DTLS peer handshake are separate defenses. Public relay injection, public STUN/TURN allocation, carrier NAT and cross-ISP behavior still require external-network validation.
5. Continue TASK-005 message-handler flags; TASK-006/007 card/CDB/Arabic/art provenance; TASK-009 physical Android/WebView; TASK-010 offline/local-resource completeness; TASK-011 privacy/performance/release gates. TASK-012 CPU strategic quality remains deferred until engine correctness/parity is stable.

## Attempt classification

Earlier CI #1191–#1198 fixture/source matcher failures and superseded/cancelled attempts remain separately recorded. They were test harness/setup issues, not demonstrated production failures. CI #1201 is the latest full application gate and passed all its steps.

No production, Lua, CDB, WASM, main or merge changes. PR #2 remains Open / Draft / Not merged.

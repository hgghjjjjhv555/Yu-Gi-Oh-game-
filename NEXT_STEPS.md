# Next Steps — 14 December 2026

## Latest verified gates

- Full quality: [CI #1207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562), SUCCESS 24/24 on exact code/test HEAD 7ace3252614f9e755607b3b8d26e927835d877fd; Project Control 5/5 and source-scope 5/5.
- Pinned-Core diagnostic: [Diagnostic #242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556), SUCCESS 15/15, with 4/4 focused real-Core tests.
- Unit 869/869; OCGCore/Duel integration 190 PASS / 0 FAIL / 3 SKIP (193 total).
- Real-Core Fuzz 100/100, 71,639 prompts/responses, zero rejected/unanswered; 71,739 snapshots, zero chain/UID/field-state mismatches. The 28 raw chain-history count differences remain separately reported.
- CPU benchmark: 100/100 duels; 50/50 mirrored pairs valid; Hard 79 wins/21 losses, Normal 21/79; no draws or rejected responses.
- Production build, browser routes/settings/duel, DeckEditor desktop/mobile/IO, image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and OCGCore message matrix passed.

## Current task sequence

1. TASK-003 remains OPEN: pinned official scan remains 18 SelectWithSumEqual / 5 SelectWithSumGreater callers, with no official non-empty mandatory SELECT_SUM caller. Five bounded original-script real-Core paths now pass: Ritual Raven packed alternative; Benghalancer Link sum 4; Protectcode Talker Link sum 3; Level Resist Wall exact Level sum 4 from Deck; Jurrac Stego exact Level sum 4 using one Jurrac from Hand and one from Deck. The Jurrac test sent Guaiba Level 4 from Deck to GY, then selected Stauriko Level 2 from Deck + Gallim Level 2 from Hand; Adapter/Lockstep/Core accepted with zero RETRY.
2. Next source-backed candidate: Spacetime Transcendence (official/c39041729.lua). Its original cost selects an exact Level sum from the controller's Monster Zone + Graveyard group (minimum two cards), then may summon a same-Level Dinosaur from Hand or Graveyard. Verify original pinned CDB rows/scripts for the Spell, target Dinosaur and cost materials before constructing the real duel.
3. Keep FND-002 PARTIAL_NOT_PROVEN: official mandatory groups, same-prompt cross-controller groups, zero-contribution packed halves, exhaustive pointer/zone permutations and universal parity remain unproven.
4. Keep Fafnir overlay-material NOT_RUNTIME_PROVEN: four original pinned CDB rows are missing; do not create substitutes.
5. TASK-008 remains OPEN / FND-007 PARTIAL: Worker Relay/Lobby/Spectator signature checks have bounded tests; pinned Trystero 0.27.0 does not verify inbound Nostr event signatures at its receive adapter, while AES-GCM and ECDSA/DTLS are separate protections. Public relay injection, live TURN allocation, cross-ISP/carrier NAT and restrictive UDP/TCP behavior remain unverified.
6. Continue TASK-005 OCGCore message flags; TASK-006/007 card/CDB/Arabic/art provenance; TASK-009 physical Android/WebView; TASK-010 offline/local-resource completeness; TASK-011 privacy/performance/release gates. TASK-012 CPU strategy remains deferred until engine correctness/parity is stable.

## Attempt classification and guardrails

- CI #1205/#1206 and Diagnostic #240/#241 are retained as test-only SELECT_CARD response-shape failures (indices versus indicies). No SELECT_SUM Core failure was demonstrated. Corrected full CI #1207 and Diagnostic #242 pass.
- No production, Core, WASM, official Lua, CDB, UI, main or merge changes. PR #2 remains Open / Draft / Not merged; no deployment.

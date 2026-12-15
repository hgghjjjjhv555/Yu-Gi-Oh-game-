# Next Steps — 15 December 2026

## Latest verified gates

- Full application quality: [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904), SUCCESS 24/24 on exact code/test HEAD `fefb17a1af47129fa335d32bbe6453bdb8a7b710`. Unit 869/869; integration 192 pass / 0 fail / 3 skipped; real-Core fuzz 100/100 with 71,639 prompts/responses and zero rejected/unanswered; CPU benchmark 50/50 mirrored pairs, Hard 79/21 and Normal 21/79; production build, browser, DeckEditor, image loader and local networking passed.
- [Diagnostic #287](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326754) passed 15/15 and five focused pinned-Core tests.
- CI #1252 Project Control and source-scope jobs passed 5/5 each and confirmed 265 run records / five generated views on the tested pre-reconciliation HEAD. This update appends eight records and regenerates views; a fresh docs-only gate remains required for 273 records.

## Current task sequence

1. **TASK-003 (P1) OPEN / FND-002 PARTIAL_NOT_PROVEN.** Eight bounded authentic original-script real-Core SELECT_SUM paths now pass, including the new Subterror Nemesis Warrior + Soul Exchange cross-controller case. The live prompt exposed Dark Magician Level7 + opponent Battle Ox Level4 for amount8 / select_max=1; CPU/Adapter/Lockstep accepted, Core RETRY=0, both materials were released and Ultramafus summoned. ProjectIgnis documents SelectWithSumGreater as greater-than-or-equal. Remaining: source-backed zero-contribution and pointer/zone-order cases, and the universal parity boundary. No official non-empty mandatory SELECT_SUM caller was found. Fafnir remains blocked by four absent original pinned CDB rows. No synthetic cards/prompts/Core messages.
2. **TASK-008 (P1) — relay trust and external connectivity.** Inspect Worker/Trystero/public-relay signature receive paths and bad-signature handling; then validate STUN/TURN/NAT across separate networks. Local relay/host tests are not proof of public connectivity.
3. **TASK-010 / TASK-009 / TASK-011 (P2) — offline, Android, privacy and release readiness.** Inventory runtime resources and service calls, classify local/cloud dependencies, then cold-start/play offline; define and run physical Android/WebView tests; complete telemetry/data minimization, dependency/security, performance/memory and release go/no-go gates. Do not claim APK/offline readiness before real install/cold-start evidence.
4. **TASK-013 (P2) — expose HAND_RES and PLAYER_HINT in duel UI.** Trace Core player indices through local/CPU/Lockstep ownership; display both RPS outcomes; render player-targeted hints with full 64-bit descriptions and correct add/remove lifecycle; clear on end/reset; do not leak opponent-private hints.
5. **TASK-006 / TASK-007 (P2) — data provenance.** Classify six fuzz-observed unmatched passcodes and three duplicate manifest rows; refresh CDB, Arabic text, script and artwork provenance.
6. **TASK-012 (P3) stays DEFERRED** until engine correctness and prompt parity are stable.

## Completed review item

- **TASK-005 DONE:** all 15 OCGCore message flags have individual dispositions. HAND_RES / PLAYER_HINT implementation remains separate under TASK-013/FND-010. Detailed evidence: `AUDIT/RECONCILIATION_2026-12-14_TASK005_OCGCORE_MESSAGE_REVIEW.md`.

## Project Control and governance

- CI #1249/#1250 failed because invasive test-only Lua error probes interrupted callback returns; CI #1251 failed because the test assumed strict greater-than instead of the documented greater-than-or-equal threshold. These are test-fixture/expectation failures, not production defects. CI #1252 is the first full pass after the corrections.
- Append CI #1249–#1252 and Diagnostic #284–#287 to the canonical run ledger; keep all failed attempts. Regenerate the five views and run a fresh Project Control/source-scope validation for the resulting 273-record state.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No production adapter/UI/engine/Core/Lua/CDB/WASM change, merge or deployment.

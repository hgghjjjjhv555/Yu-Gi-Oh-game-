# Next Steps — 15 December 2026

## Latest verified gates

- Full application quality: [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904), SUCCESS 24/24 on exact code/test HEAD `fefb17a1af47129fa335d32bbe6453bdb8a7b710`. Unit 869/869; integration 192 pass / 0 fail / 3 skipped; real-Core fuzz 100/100 with 71,639 prompts/responses and zero rejected/unanswered; CPU benchmark 50/50 mirrored pairs, Hard 79/21 and Normal 21/79; production build, browser, DeckEditor, image loader and local networking passed.
- [Diagnostic #288](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49561436188) passed 15/15 and five focused pinned-Core SELECT_SUM tests.
- Project Control: [CI #1255](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49562656349) passed 5/5 validation and 5/5 source-scope checks, with 275 run records and five generated views current. Application quality job skipped correctly because the diff was documentation-only.
- CI #1253/#1254 were documentation-only generated-view mismatches; both were corrected. The final metadata sync now points to #1255; CI #1256 will verify it.

## Current task sequence

1. **TASK-003 (P1) OPEN / FND-002 PARTIAL_NOT_PROVEN.** Eight bounded authentic original-script real-Core SELECT_SUM paths now pass, including Subterror Nemesis Warrior + Soul Exchange cross-controller material. The live prompt exposed Dark Magician Level7 + opponent Battle Ox Level4 for amount8 / select_max=1; CPU/Adapter/Lockstep accepted, Core RETRY=0, both materials were released and Ultramafus summoned. ProjectIgnis documents SelectWithSumGreater as greater-than-or-equal. Remaining: source-backed zero-contribution and pointer/zone-order cases; no official non-empty mandatory SELECT_SUM caller found. Fafnir remains blocked by four absent original pinned CDB rows. No synthetic cards/prompts/Core messages.
2. **TASK-008 (P1) — relay trust and external connectivity.** Inspect Worker/Trystero/public-relay signature receive paths and bad-signature handling; then validate STUN/TURN/NAT across separate networks. Local relay/host tests are not proof of public connectivity.
3. **TASK-010 / TASK-009 / TASK-011 (P2) — offline, Android, privacy and release readiness.** Inventory runtime resources and service calls, classify local/cloud dependencies, then cold-start/play offline; define physical Android/WebView tests; complete telemetry/data minimization, dependency/security, performance/memory and release go/no-go gates. Do not claim APK/offline readiness before real install/cold-start evidence.
4. **TASK-013 (P2) — HAND_RES and PLAYER_HINT duel UI.** Trace Core player indices through local/CPU/Lockstep ownership; display both RPS outcomes; render player-targeted hints with full 64-bit descriptions and correct add/remove lifecycle; clear on end/reset; do not leak opponent-private hints.
5. **TASK-006 / TASK-007 (P2) — data provenance.** Classify six fuzz-observed unmatched passcodes and three duplicate manifest rows; refresh CDB, Arabic text, script and artwork provenance.
6. **TASK-012 (P3) remains DEFERRED** until engine correctness and prompt parity are stable.

## Governance

- CI #1249/#1250 failed due invasive test-only Lua error probes; #1251 due an incorrect strict-greater-than test assumption. CI #1252 is the full application pass after correction.
- CI #1253/#1254 were Project Control documentation-generation mismatches; CI #1255 confirms the canonical records and generated views were synchronized.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No production code change, merge or deployment.

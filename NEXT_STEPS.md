# Next Steps — 14 December 2026

## Latest verified gates

- Full application quality remains [CI #1230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753), SUCCESS 24/24 on exact code/test HEAD `794939a33888a7be2429ddf93cfadf3ec7b9e0c1`; unit 869, integration 191 pass / 0 fail / 3 skipped, fuzz 100/100 and the listed build/browser/local-networking gates passed.
- [Diagnostic #266](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49367611435) passed 15/15 and five focused pinned-Core tests, including Spirit Elimination MZONE.
- [CI #1231](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49367611463) passed Project Control 5/5 and source-scope 5/5 for 263 run records and five generated views on the preceding docs-only HEAD. Its app job was skipped by scope classification; this is not a new full app validation.

## Current task sequence

1. **TASK-003 (P1) OPEN / FND-002 PARTIAL_NOT_PROVEN.** Seven bounded original-script real-Core SELECT_SUM paths pass. Remaining: same-prompt cross-controller candidates, zero-contribution, exhaustive pointer/zone-order and universal parity. Continue preflight against pinned official scripts/CDB only. Do not synthesize cards, prompts or Core messages. Fafnir remains NOT_RUNTIME_PROVEN because four original pinned CDB rows are absent.
2. **TASK-008 (P1) — relay trust and external connectivity.** Inspect Worker/Trystero/public-relay signature receive paths, then validate STUN/TURN/NAT across separate networks. Local relay/host tests are not proof of public connectivity.
3. **TASK-013 (P2) — expose HAND_RES and PLAYER_HINT in duel UI.** Trace Core player indices through local/CPU/Lockstep ownership; display both RPS outcomes; render player-targeted hints with the full 64-bit description and correct add/remove lifecycle; clear on end/reset; do not leak opponent-private hints.
4. **TASK-006 / TASK-007 (P2) — data provenance.** Classify six fuzz-observed unmatched passcodes and three duplicate manifest rows; refresh CDB, Arabic text, script and artwork provenance.
5. **TASK-009 / TASK-010 / TASK-011 (P2) — platform/offline/release.** Physical Android/WebView/APK, offline cold-start/resource completeness, privacy/performance/security/release gates.
6. **TASK-012 (P3) stays DEFERRED** until engine correctness and prompt parity are stable.

## Completed review item

- **TASK-005 DONE:** all 15 OCGCore message flags have individual dispositions. Two are indirectly covered, two are debug no-ops, seven are deprecated/process-layer/no-writer-found within the reviewed pinned Core files, two do not apply to current match/Tag support, and two are genuine UI visibility gaps moved to TASK-013/FND-010.
- The HAND_RES / PLAYER_HINT tests invoke actual pinned WASM/Core APIs through test-only Lua fixtures. They do not inject Core messages, but they are not original official-card-script gameplay proofs.
- Detailed evidence: `AUDIT/RECONCILIATION_2026-12-14_TASK005_OCGCORE_MESSAGE_REVIEW.md`.

## Project Control and governance

- Append CI #1231 and Diagnostic #266 to the canonical run ledger; retain all earlier failed/cancelled attempts.
- CI #1231 validated the prior 263-record / five-view state. This reconciliation adds two run records, closes TASK-005/FND-004 within scope and adds TASK-013/FND-010. A fresh Project Control/source-scope check is required for the expanded state.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No production adapter/UI/engine/Core/Lua/CDB/WASM change, merge or deployment.

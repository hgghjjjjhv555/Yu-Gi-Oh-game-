# Reconciliation — CI #1249–#1252 / Diagnostics #284–#287 / Subterror cross-controller SELECT_SUM

**Date:** 15 December 2026  
**Validated code/test HEAD:** `fefb17a1af47129fa335d32bbe6453bdb8a7b710`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)  
**PR #2:** Open / Draft / Not merged.

## Final result

[CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904) passed **24/24** steps. [Diagnostic #287](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326754) passed **15/15** steps and five focused pinned-Core tests.

- Unit tests: **869/869**.
- OCGCore/Duel integration: **192 passed, 0 failed, 3 skipped** (195 total).
- Seeded real-Core fuzz: **100/100 duels**, 71,639 prompts and accepted responses, 71,739 field snapshots, zero unanswered/rejected responses, zero chain snapshot mismatches, zero UID-move identity mismatches, zero field-state mismatches. The 28 raw chain-history count differences remain separately classified.
- CPU benchmark: 50/50 valid mirrored pairs; Hard 79 wins / 21 losses, Normal 21 / 79.
- Production bundle, Phaser browser, DeckEditor desktop/mobile and IO, app routes/Settings/Duel, card-image loader, and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep gates passed.
- Coverage artifact #16888287655: 2,614,574 bytes, SHA-256 `b2d414affcf53cfeb331e086eb054aba700361ecbfe39f2c9b8fefc0576c8a80`.
- Diagnostic artifact #16886184816: 6,991 bytes, SHA-256 `5556579e6dab47de25837290ae9527c0683ebc0ce051e076209e095569adf9c9`.

## What the Subterror test now proves

This is an original-script gameplay test against the pinned Project Ignis CardScripts/CDB and real pinned OCGCore WASM, not a synthetic Core message.

1. Soul Exchange (68005187) activates and targets opponent Battle Ox (5053103, Level 4); its original script registers `EFFECT_EXTRA_RELEASE` on that target.
2. Subterror Nemesis Warrior (16719140) activates its original Quick Effect and selects Subterror Behemoth Ultramafus (92970404, Level 12) from the Deck.
3. The live Core emits `SELECT_SUM` with amount 8 and `select_max=1`. The candidate group contains own Dark Magician (46986414, Level 7) and opponent Battle Ox (Level 4), with no mandatory candidates. Each alone is invalid; both together meet the required threshold.
4. CPU, Adapter and Lockstep accept the same two-card response. Core RETRY count is **0**.
5. Dark Magician and Nemesis Warrior are released to player 0's Graveyard; Battle Ox is released to player 1's Graveyard under its original controller; Ultramafus is successfully Special Summoned from player 0's Deck.

The final Core trace records `adapterAccepted=true`, `cpuAccepted=true`, `lockstepAccepted=true`, `retryCount=0`, and `summoned=true`.

## Corrected test assumptions — not production defects

- CI #1249 and #1250 failed because diagnostic `error()` calls were injected inside Lua target/cost callbacks. Those errors abort callback execution and contaminate the observation. The test probes were changed to non-invasive `print()` diagnostics.
- CI #1251 reached the real SELECT_SUM prompt but failed because the fixture assumed `SelectWithSumGreater` meant strict greater-than. The ProjectIgnis API definition says **greater than or equal to**. A Level-8 Blue-Eyes alone is therefore a legal threshold-8 selection; the test expectation was wrong.
- The fixture now uses Level-7 Dark Magician plus Level-4 opponent Battle Ox against threshold 8, making both candidates necessary. CI #1252 passes.
- No production adapter, CPU, Lockstep, duel, OCGCore, WASM, Lua/CDB source data or UI code was changed in this sequence; only the integration test fixture was corrected.

## Attempt ledger

| Run | Result | Classification |
|---|---|---|
| [CI #1249](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49556530588) | FAIL | Invasive test-only Lua error probe interrupted target/cost callbacks. |
| [Diagnostic #284](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49556530369) | PASS | Focused diagnostic build/tests; not the full app gate. |
| [CI #1250](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557294171) | FAIL | Same invasive diagnostic callback issue. |
| [Diagnostic #285](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557294196) | PASS | Focused diagnostic build/tests. |
| [CI #1251](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557675504) | FAIL | Incorrect strict-greater-than assertion; no production defect established. |
| [Diagnostic #286](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557675468) | PASS | Focused diagnostic build/tests. |
| [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904) | PASS | Full 24/24 application gate; authentic cross-controller SELECT_SUM test passed. |
| [Diagnostic #287](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326754) | PASS | Focused 15/15 diagnostic workflow; five tests passed. |

## Scope and next work

TASK-003 remains **OPEN / PARTIAL_NOT_PROVEN**. Eight bounded authentic original-script SELECT_SUM paths are now proven, including this Subterror cross-controller case. This does not prove an official non-empty mandatory-card caller, zero-contribution behavior, exhaustive pointer/zone-order behavior, or universal SELECT_SUM parity. Fafnir remains blocked because four original pinned CDB rows are absent; no synthetic rows are allowed.

Next: source-backed preflight for zero-contribution and pointer/zone-order cases. After this bounded SELECT_SUM review, continue TASK-008 relay trust boundaries and external NAT/STUN/TURN validation, then offline, physical Android and privacy/performance/release gates. Do not claim public Internet connectivity, offline completeness, APK readiness or physical-device acceptance from these CI results.

## Project control

CI #1252's Project Control and source-scope jobs passed 5/5 each on the tested HEAD with 265 ledger records and five generated views current. This reconciliation appends eight run records and regenerates the five views; a new docs-only Project Control/source-scope check is required to synchronize the resulting 273-record ledger.

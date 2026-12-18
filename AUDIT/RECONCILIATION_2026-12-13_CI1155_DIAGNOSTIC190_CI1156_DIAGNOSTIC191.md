# Reconciliation — CI #1155 / Diagnostic #190 / CI #1156 / Diagnostic #191

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Validated code/test HEAD:** `36ae7f5a889381474f4a8ad2a1d663f7e88aa745`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR #2:** OPEN / DRAFT / NOT MERGED

## CI #1155 and Project Control recovery

[CI #1155](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090990583) passed Project Control validation 5/5 and source-scope detection 5/5 on `d0471e2147ebd660ba1582efcfd1919f8536b60e`. It verified 147 run records and all five generated views, source digest `82c9663606b6a0ab921b028cbbed49b0514fe66452f7ff7575f8f2a4e0e42ec6`. The full application job was skipped correctly for docs/control-only changes.

## SELECT_SUM Diagnostic #190

[Diagnostic #190](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090990582) passed 15/15 steps and 2/2 focused pinned-Core tests. Natural exact-sum 4+2 was accepted; a deliberately incomplete 4-only response under permuted candidate order caused Core RETRY, then 3+3 was accepted. Two authentic Tokusano mixed-zone cases had retryCounts [0,0]. The synthetic `must=1` fixture remains API-contract evidence only. Official Ferret Flames proved opponent-side greater-sum selection with three 3000-ATK candidates against 5000; CPU selected two for 6000 and Core accepted without RETRY.

## ANNOUNCE_CARD evaluator test expansion

A test-only addition in `tests/integration/ocgcore.test.ts` covers Core-matched arithmetic, logical/bitwise operations, shifts, metadata predicates, getter opcodes, ISSETCARD subtype matching, alias/token flags and special-card exceptions. No production evaluator, adapter, Core, Lua, CDB, WASM, card data or UI behavior changed.

## Terra Firma Gravity prompt-origin finding

The exact pinned official `official/c26509612.lua` (Terra Firma Gravity, passcode 26509612) registers only `EFFECT_MUST_ATTACK` and `EFFECT_MUST_ATTACK_MONSTER`; it contains no `SELECT_CARD` call.

The 14 selections logged by the existing Terra Firma Gravity fixture were all player 0, `SELECT_CARD`, hint 501, with seven Mirror Force candidates (passcode 44095762). The forced-attack target prompts were player 1, hint 549, with only Elemental HERO Terra Firma (74711057). They are distinct prompt classes. The actual writer/caller for the 14 hint-501 prompts remains unidentified and must not be attributed to Terra Firma Gravity without source evidence.

## CI #1156 — full quality PASS

[CI #1156](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49094304304) passed 24/24 steps on exact HEAD `36ae7f5a889381474f4a8ad2a1d663f7e88aa745`:
- Project Control 5/5 and source-scope 5/5.
- Unit tests: 869 passed, 0 failed.
- OCGCore/Duel integration: 182 passed, 0 failed, 2 diagnostic-only skipped (184 total); the new ANNOUNCE_CARD test passed.
- Seeded real-Core fuzz: 100/100 duels, 0 rejected responses.
- CPU benchmark, production build, browser acceptance suites, local networking integration, coverage manifest and OCGCore message matrix passed.
- Message matrix: 94 types, 15 review-required flags (review items, not confirmed defects).

Artifact [#16667728659](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49094304304/artifacts/16667728659), 2,623,056 bytes, SHA-256 `fca11dbc974e4c2b10e85e76ce99a4ec1ed64e9a59ed69ecb434debad1ef0667`.

## Diagnostic #191

[Diagnostic #191](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49094304243) passed 15/15 steps, including both pinned diagnostic WASM builds and wrapper rebundling, and 2/2 focused tests. It repeated the exact-sum ordering, controlled Core RETRY, mixed-zone cases, synthetic mandatory API contract and official Ferret Flames opponent-side path. No official live non-empty mandatory SELECT_SUM caller is proven.

## Current status

The run ledger grows from 147 to 151 records, preserving #1155, #190, #1156 and #191. State points to the fully validated code/test HEAD `36ae7f5a889381474f4a8ad2a1d663f7e88aa745`, CI #1156 and Diagnostic #191. TASK-003 remains OPEN; FND-002 remains PARTIAL / NOT PROVEN. TASK-004 remains OPEN; FND-003 remains PARTIAL. `main` remains untouched; PR #2 remains OPEN / DRAFT / NOT MERGED.

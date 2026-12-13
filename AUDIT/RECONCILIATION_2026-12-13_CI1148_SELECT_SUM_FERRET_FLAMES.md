# Reconciliation — Ferret Flames opponent-side SELECT_SUM and Project Control recovery

**Date:** 13 December 2026 · **Branch:** `audit/engine-quality-roadmap-20261123`  
**Full quality HEAD:** `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13`  
**Latest diagnostic HEAD:** `d28c1f35fdef714bb95cb6b91ae7f14f29b51270`  
**PR #2:** Open / Draft / Not merged · **main:** unchanged

## Technical result

The official pinned Ferret Flames CardScript `official/c31044787.lua` calls `SelectWithSumGreater(1-tp, Card.GetAttack, diff)`. The real pinned-Core test used player 0 at 4000 LP and three player-1 Blue-Eyes White Dragons at 3000 ATK each. Core issued `SELECT_SUM` to player 1 with threshold 5000 and three candidates all controlled by player 1 in MZONE. Hard CPU selected two (6000 total); Adapter and Lockstep accepted; Core logged `RESULT ACCEPT mode=select_max selected=2 amount=5000`; retryCount=0; chain ended; two cards moved to player 1 Deck (20→22), one remained.

This was repeated successfully:
- [Diagnostic #183](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918384): 15/15 steps, 2/2 tests.
- [Diagnostic #184](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088204797): 15/15 steps, 2/2 tests.
- [Diagnostic #185](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088715666): 15/15 steps, 2/2 tests.
- [Diagnostic #186](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088984526): 15/15 steps, 2/2 tests.
- [Diagnostic #187](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49089414603): 15/15 steps, 2/2 tests; artifact `16665727980`, 2,985 bytes, SHA-256 `11e9d23ea2b6b4cba933f1434dd8ccdd0f8b5afff7b1db33d5efddda473c171d`.

The original test-name pattern omission was corrected before #183. Diagnostic #182 is not evidence for Ferret Flames because its pattern selected only the earlier permutation test.

## Full quality gate

[CI #1148](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918393) passed 24/24 app steps; Project Control and source-scope passed 5/5 each. Unit tests 869 passed, 0 failed; integration 181 passed, 0 failed, 2 skipped (183 total). Fuzz 100/100 duels, 71,639 prompts/responses, 0 rejected/unanswered, 71,739 snapshots, 7,247 UID checks, 2,948,806 projected-card checks and zero chain/UID/field mismatches; 28 raw chain-history count differences remain recorded. CPU benchmark 50/50 valid pairs, Hard 79/21, Normal 21/79, no draws. Production build 445 modules; browser/local relay tests passed with empty pageErrors; coverage 3,208 cards; OCGCore matrix 94 types, 15 review flags.

## Project Control recovery

- [#1149](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088204823) found two stale views: `PROJECT_SNAPSHOT.md` and `PROJECT_MINDMAP.svg`.
- [#1150](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088715652) found only the snapshot stale after SVG correction. The remaining difference was the exact governance-line wording.
- [#1151](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088984518) passed 5/5; source-scope 5/5; validated 135 records and five views (5/5), digest `f64e34ee64c2b919d4fd0bec42bdc093d26f0ae5e07e34e5f76e4deef9114dba`.
- [#1152](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49089414595) passed 5/5; source-scope 5/5; validated 141 records and five views (5/5), digest `caa7cf780675d9eeb1e0731479263a8bcdfaded16b878fcc89643d7e9216d878`.

Two follow-up records (#1152 and Diagnostic #187) are appended here. The ledger now contains 143 records; the next docs-only check must validate all 143 records and five regenerated views.

## TASK-003

TASK-003 remains OPEN. This proves the official opponent-side greater-sum path only. It does **not** prove an official non-empty mandatory (`must`) SELECT_SUM caller. The synthetic mandatory fixture remains API-contract-only. FND-002 and overall SELECT_SUM remain PARTIAL / NOT PROVEN.

Next: identify official CardScript callers that pass a non-empty mandatory group and prove reachability; then test packed/zero-contribution values, mixed-controller ownership, candidate ordering and zone permutations. No production Adapter/Core change without a reproduced source-backed real-runtime mismatch.

No production Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX or task closure. No merge or deployment.

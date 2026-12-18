# Reconciliation — Ferret Flames opponent-side SELECT_SUM and Project Control recovery

**Date:** 13 December 2026 · **Branch:** `audit/engine-quality-roadmap-20261123`  
**Full quality HEAD:** `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13`  
**Latest diagnostic HEAD:** `fda6c33d94d144df6fba3d0540dcd06ec01651e0`  
**PR #2:** Open / Draft / Not merged · **main:** unchanged

## Technical result

The official pinned Ferret Flames CardScript `official/c31044787.lua` calls `SelectWithSumGreater(1-tp, Card.GetAttack, diff)`. With player 0 at 4000 LP and three player-1 Blue-Eyes White Dragons at 3000 ATK each, pinned Core issued `SELECT_SUM` to player 1 with threshold 5000 and three candidates all controlled by player 1 in MZONE. Hard CPU selected two (6000 total); Adapter and Lockstep accepted; Core logged `RESULT ACCEPT mode=select_max selected=2 amount=5000`; retryCount=0; chain ended; two cards moved to player 1 Deck (20→22), one remained.

Repeated successful diagnostic runs:
- [#183](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918384): 15/15 steps, 2/2 tests.
- [#184](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088204797): 15/15 steps, 2/2 tests.
- [#185](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088715666): 15/15 steps, 2/2 tests.
- [#186](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088984526): 15/15 steps, 2/2 tests.
- [#187](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49089414603): 15/15 steps, 2/2 tests.
- [#188](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49089755195): 15/15 steps, 2/2 tests; artifact `16665887805`, 2,985 bytes, SHA-256 `5635f7489e4009ff6639d8f3c35df1e2a1ee2bab6ec4cc0d9c046bea7e487a80`.

The initial #182 run did not select the new test because its pattern was wrong; the pattern was corrected before #183.

## Full quality gate

[CI #1148](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918393) passed 24/24 app steps; Project Control and source-scope passed 5/5 each. Unit 869 passed, 0 failed; integration 181 passed, 0 failed, 2 skipped (183 total). Fuzz 100/100 duels, 71,639 prompts/responses, 0 rejected/unanswered, 71,739 snapshots, 7,247 UID checks, 2,948,806 projected-card checks and zero chain/UID/field mismatches; 28 raw chain-history count differences remain recorded. CPU benchmark 50/50 valid pairs, Hard 79/21, Normal 21/79, no draws. Build 445 modules; browser/local relay tests passed with empty pageErrors; coverage 3,208 cards; OCGCore matrix 94 types, 15 review flags.

## Project Control recovery

- #1149 found stale Snapshot and SVG.
- #1150 found only Snapshot stale.
- [#1151](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49088984518) passed 5/5, validated 135 records and five views.
- [#1152](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49089414595) passed 5/5, validated 141 records and five views.
- [#1153](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49089755134) passed 5/5, validated 143 records and five views; source digest `f2bd581ca451746d647de4c474e1e01589505ecdf6a8fa6c0f91f8b7d04e3118`.

Two additional records (#1153 and Diagnostic #188) are appended in this follow-up. The canonical ledger now contains 145 records. A final docs-only check must validate the resulting 145-record ledger and all five generated views.

## TASK-003

TASK-003 remains OPEN. This proves the official opponent-side greater-sum path only. It does **not** prove an official non-empty mandatory (`must`) SELECT_SUM caller; the synthetic mandatory fixture remains API-contract-only. FND-002 and overall SELECT_SUM remain PARTIAL / NOT PROVEN.

Next: identify official CardScript callers that pass a non-empty mandatory group and prove reachability; then test packed/zero-contribution values, mixed-controller ownership, candidate ordering and zone permutations. No production Adapter/Core change without a reproduced source-backed real-runtime mismatch.

No production Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX or task closure. No merge or deployment.

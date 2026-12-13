# Reconciliation — CI #1148 / SELECT_SUM Diagnostic #183 / Ferret Flames

**Date:** 13 December 2026 · **Branch:** `audit/engine-quality-roadmap-20261123` · **Tested HEAD:** `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13`  
**PR #2:** Open / Draft / Not merged · **main:** unchanged

## Official opponent-side greater-sum result

The pinned Project Ignis CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` contains original `official/c31044787.lua` Ferret Flames, which calls `g:SelectWithSumGreater(1-tp,Card.GetAttack,diff)`.

The real pinned-Core test used player 0 at 4000 LP and three physical player-1 Blue-Eyes White Dragons at 3000 ATK each. The live prompt was `SELECT_SUM`, `player=1`, threshold 5000, three candidates all controlled by player 1 in MZONE, `selects_must=[]`. Hard CPU chose two (6000 total). Adapter and Lockstep accepted. Core logged `RESULT ACCEPT mode=select_max selected=2 amount=5000 min_sum=6000 max_sum=6000`; retryCount=0; chain ended; two selected cards moved into player 1 Deck (20→22), one remained on field.

[Diagnostic #183](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918384): 15/15 steps, 2/2 tests. Artifact `16664143319`, 2,985 bytes, SHA-256 `6e451a3b36764ac6ddade5cd060324816cf081843634460c75d366f58946b21b`.

## Corrected workflow selection

Diagnostic #182 passed its existing permutation test but its initial name pattern did not select the Ferret Flames test; #182 is not evidence for this path. The pattern was corrected in commit `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13`; #183 ran the new test and emitted its explicit report/Core trace. CI #1147 was cancelled after 12/24 steps when the follow-up commit superseded its HEAD.

## Full quality CI #1148

[CI #1148](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918393) passed 24/24 app steps; Project Control and source-scope passed 5/5 each. Unit: 869 passed, 0 failed. Integration: 181 passed, 0 failed, 2 skipped (183 total). Seeded fuzz: 100/100 duels, 71,639 prompts/responses, 0 rejected/unanswered, 71,739 field snapshots, 7,247 UID checks, 2,948,806 projected-card checks, zero chain/UID/field mismatches; 28 raw chain-history count differences remain recorded. CPU: 50/50 valid mirrored pairs; Hard 79/21, Normal 21/79, no draws. Build: 445 modules; browser and local relay tests passed with empty recorded pageErrors. Coverage: 3,208 cards; message matrix: 94 types, 15 review flags.

Limits: no proof of public NAT/STUN/TURN, production multiplayer, physical Android/WebView, APK installation, offline completeness, licensing or exhaustive card-rule parity. CPU benchmark is bounded depth-1.

## Project Control

Six run records appended (#1146, Diagnostic #181, cancelled #1147, Diagnostic #182, Diagnostic #183, CI #1148); canonical ledger now 135 records. CI #1148 validated the preceding 129-record ledger and five views (5/5); a fresh Project Control check is required for the six appended records. State and five generated views have been regenerated from the canonical sources.

## TASK-003

TASK-003 remains OPEN. This proves the official opponent-side greater-sum path only. It does not prove an official non-empty mandatory (`must`) SELECT_SUM caller; the synthetic mandatory fixture remains API-contract-only. FND-002 and overall SELECT_SUM remain PARTIAL / NOT PROVEN.

Next: identify official CardScript callers with a non-empty mandatory group and prove reachability; then test packed/zero-contribution values, mixed-controller ownership, candidate ordering and zone permutations. No production Adapter/Core changes without a reproduced source-backed real-runtime mismatch.

No production Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX or task closure. No merge or deployment.

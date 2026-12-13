# CI #1160 application PASS / Project Control failure / Diagnostic #195

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Tested commit:** `100b501109b3d11ca50302f332b1cbf5be274eeb`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` · **PR #2:** OPEN / DRAFT / NOT MERGED

## CI #1160 split result

[CI #1160](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589710) overall conclusion is **FAILURE**, because the required Project Control check still found four stale generated views. Source-scope detection passed. The separate Node 24 application-quality job passed **24/24**:
- Unit: 869 passed, 0 failed.
- OCGCore/Duel integration: 182 passed, 0 failed, 2 diagnostic-only skipped.
- Seeded real-Core fuzz: 100/100 duels, 0 rejected responses.
- CPU benchmark, production build, all browser acceptance suites, local networking, coverage manifest and OCGCore message matrix passed.
- The new real-Core Terra Firma hand-limit assertion passed. Its captured prompts were all player 0 / SELECT_CARD / hint 501 / min=max=1 / seven Mirror Force candidates.

Coverage artifact [#16668813482](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589710/artifacts/16668813482), 2,622,784 bytes, SHA-256 `38e6dc886857061a8e750247f470c62a1e98d4397f02098ce3dbd660334755ec`.

## Diagnostic #195

[Diagnostic #195](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589715) passed 15/15 steps and 2/2 focused pinned-Core tests. Artifact [#16669287988](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589715/artifacts/16669287988), 2,985 bytes, SHA-256 `863c4652c653199b7eb73da9d478deab2c7645bd46ba52a2504d4b8e30bda3a3`.

## Terra Firma source conclusion

The 14 player-0 hint-501 prompts are end-phase hand-limit discards. Pinned Core Adjust case 20 checks hand size above the default limit of six, emits HINTMSG_DISCARD=501, and asks for exactly `hand_size - limit` cards. The test's seven Mirror Force candidates with min=max=1 match this. The forced attack target prompt is separate: player 1 / hint 549 / Elemental HERO Terra Firma. The pinned Terra Firma Gravity script registers only MUST_ATTACK and MUST_ATTACK_MONSTER.

The regression assertion passed in CI #1159 and #1160 application integration jobs. No production code changed.

## Remaining

TASK-004's prompt-origin subtask is resolved; full ANNOUNCE_CARD parity across official script patterns, human, CPU and Lockstep remains open. TASK-003 remains OPEN / PARTIAL / NOT PROVEN for official non-empty mandatory SELECT_SUM caller reachability. The four generated views still require deterministic regeneration from the digest printed by the Project Control check.

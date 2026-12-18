# CI #1159 application pass / Project Control failure / Diagnostic #194

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Commit tested:** `fa4a3ccf8e1b52de01a27dc816c8f966adfabd14`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` · **PR #2:** OPEN / DRAFT / NOT MERGED

## CI #1159 split result

[CI #1159](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49096496984) has an overall **FAILURE** because the required Project Control gate found four stale generated views:
- `PROJECT_SNAPSHOT.md`
- `PROJECT_INBOX.md`
- `project-control/generated/OPEN_ITEMS.md`
- `project-control/generated/PROJECT_MINDMAP.svg`

Source-scope detection passed. The separate Node 24 application-quality job passed every step (24/24):
- Unit: 869 passed, 0 failed.
- OCGCore/Duel integration: 182 passed, 0 failed, 2 diagnostic-only skipped (184 total).
- The new real-Core hint-501 hand-limit assertion passed.
- Real-Core fuzz: 100/100 duels, 0 rejected responses.
- CPU benchmark, production build, all browser acceptance suites, local networking, coverage manifest and OCGCore message matrix passed.

The overall run must not be labelled PASS because Project Control failed. The application job result is recorded separately in state.

The project-control script was improved to print the canonical source digest before reporting stale views, so the next check can provide the exact digest required for regeneration.

## Terra Firma hint-501 prompt source — resolved

Pinned `ygopro-core` revision `baa3881d0bae48e9994f915f5c931be53c1ba8ef`, `processor.cpp` Adjust processor case 20, checks whether the turn player's hand size exceeds the default limit of six. It copies the hand into the selectable group, emits `HINT_SELECTMSG` with hint 501, computes `to_discard = hand_size - limit`, then requests exactly that many cards. Pinned CardScripts `constant.lua` defines `HINTMSG_DISCARD = 501`; `HINTMSG_CONFIRM = 526`.

The fixture's 14 player-0 prompts each had seven Mirror Force candidates (44095762), min=max=1. This exactly matches a one-card end-phase hand-limit discard. They are not Terra Firma Gravity targets. The forced-attack target prompt is separate: player 1, hint 549, sole candidate Elemental HERO Terra Firma (74711057). Terra Firma Gravity's own script only registers MUST_ATTACK and MUST_ATTACK_MONSTER.

The test now asserts this prompt shape, and the assertion passed in CI #1159's application integration job.

## Diagnostic #194

[Diagnostic #194](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49096497019) passed 15/15 steps and 2/2 focused pinned-Core tests. Artifact [#16668313848](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49096497019/artifacts/16668313848), 2,985 bytes, SHA-256 `d06dae7ce81eb9c9a3460c3b72954adc0e7aad6d3ae75d0b9f266a3923b77975`.

## Remaining

TASK-004's Terra Firma prompt-origin subtask is resolved. TASK-004 remains OPEN for full ANNOUNCE_CARD parity across original scripts, human, CPU and Lockstep. TASK-003 remains OPEN / PARTIAL / NOT PROVEN for official non-empty mandatory SELECT_SUM caller reachability. No production code changed.

# Reconciliation — CI #1165–#1170, SELECT_SUM Diagnostics #200–#205 and ANNOUNCE_CARD source/runtime closure

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Exact code/test HEAD validated by CI #1170 and Diagnostic #205:** `7849d0b07bdeb2e2bf85e98283074d320de12395`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR #2:** OPEN / DRAFT / NOT MERGED

## 1. Intermediate CI attempts — classify accurately

- [CI #1165](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49103832639) failed only because the new Mind Crush test asserted `OcgOpCode.TYPE_EXTRA` and `TYPE_MONSTER`; these are card-type literals/masks, not opcode enum members. The assertion was corrected to compare the actual six-word program with the `OcgType` mask and opcode positions. This was a test assertion defect, not a Core or production defect.
- [CI #1166](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104044042) and [CI #1167](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104161313) were cancelled as newer test-only commits superseded their runs.
- [CI #1168](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104323361) was cancelled almost immediately after a newer test-only commit superseded it.
- [CI #1169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104347272) failed only because the Lockstep test harness supplied a remote packet for ANNOUNCE_CARD but did not answer the other remote prompts in the same duel; Lockstep correctly waited until its timeout. The harness was fixed to supply a shape-valid remote response for every remote prompt while intentionally sending a non-monster code only on the first ANNOUNCE_CARD.
- No production code was changed in any of these iterations.

## 2. CI #1170 — full quality PASS

[CI #1170](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546786) passed all 24/24 workflow steps on exact HEAD `7849d0b07bdeb2e2bf85e98283074d320de12395`:
- Project Control 5/5 and source-scope detection 5/5. At that moment it validated 163 run records and all five generated views; this commit appends the 12 subsequent run records, so another Project Control check is required after synchronization.
- Unit tests: 869 passed, 0 failed.
- OCGCore/Duel integration: 185 passed, 0 failed, 2 diagnostic-only skipped (187 total).
- The three new real-Core tests all passed:
  1. Mind Crush compound `TYPE_EXTRA AND TYPE_MONSTER NOT` filter: Aqua Snake remains declarable, Master of Oz (Extra Deck monster) is excluded, and the named opponent-hand card is discarded.
  2. Question opponent-side `TYPE_MONSTER` declaration: the CPU receives the opponent's prompt, declares a real monster rather than Pot of Greed, and the original script resolves.
  3. Lockstep legality boundary: a shape-valid non-monster ANNOUNCE_CARD packet passes Lockstep's response-shape check; pinned Core emits RETRY; a legal monster declaration then resolves. This proves Core remains the final card-legality authority.
- Seeded real-Core fuzz: 100/100 duels, 0 rejected responses.
- Hard/Normal CPU benchmark, production build, Phaser Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor IO, card-image loader, and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep browser integration passed.
- Coverage manifest: 3,208 cards. OCGCore message matrix: 94 message types, 15 review-required flags (review items, not confirmed bugs).
- Artifact #16672536627: 2,623,527 bytes; SHA-256 `f9ada1cbf788d900e7ca34b8d7ed971a887c3e4db95aad23429c457a67929842`.

## 3. SELECT_SUM Diagnostic #205

[Diagnostic #205](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679) passed 15/15 steps; both pinned diagnostic WASM variants and wrapper rebundling passed, and 2/2 focused real-Core tests passed.
- Natural Puppet Magic exact-sum accepted with retryCount=0.
- The permuted Puppet Magic branch deliberately sends one invalid response first; its single Core RETRY is a negative control, not a spontaneous candidate-order mismatch.
- Two authentic Tokusano Shinkyojin mixed-zone cases had retryCounts [0,0].
- The synthetic mandatory-group case still proves only the in-memory API contract; it is not official live-card caller evidence.
- Official Ferret Flames (31044787) opponent-side greater-sum selected two 3000-ATK monsters for threshold 5000; Adapter/CPU/Lockstep accepted and Core retryCount=0.
- Artifact #16672172569: 2,985 bytes; SHA-256 `e0a9dca7ab37c354176fe56b4718dc9837a54d107ece5278fe01fe3d2ba0dea2`.

## 4. Pinned official SELECT_SUM source scan

Exact source revision: ProjectIgnis/CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

The official directory search returned and the audit fetched all 23 official live call sites:
- 18 `SelectWithSumEqual`: `official/c40703393.lua`, `official/c30435145.lua`, `official/c50357013.lua`, `official/c12148078.lua`, `official/c31548814.lua`, `official/c89181369.lua`, `official/c86133013.lua`, `official/c39041729.lua`, `official/c58036229.lua`, `official/c65196094.lua`, `official/c50548657.lua`, `official/c56343672.lua`, `official/c73345237.lua`, `official/c94689206.lua`, `official/c82197831.lua`, `official/c20568404.lua`, `official/c55749927.lua`, `official/c51124303.lua`.
- 5 `SelectWithSumGreater`: `official/c31044787.lua`, `official/c5556499.lua`, `official/c56863746.lua`, `official/c16719140.lua`, `official/c46033517.lua`.

No reviewed official caller passes a non-empty mandatory group to SELECT_SUM. The two official `Duel.SetSelectedCard` uses are:
- `official/c63972571.lua` (King Beast Barbaros): used in `s.rescon` with `CheckWithSumGreater`, inside `aux.SelectUnselectGroup`.
- `official/c85991529.lua` (Kozmo Dark Planet): used in `s.rescon` with `CheckWithSumGreater`, inside `aux.SelectUnselectGroup`.

The pinned `proc_ritual.lua` also calls `Duel.SetSelectedCard` only in `CheckWithSumGreater`; its `SelectWithSumEqual/Greater` calls pass the Ritual monster as the excluded card argument, not as a mandatory SELECT_SUM group. Therefore the previous source-search action is complete for this pinned official revision. TASK-003 stays OPEN / PARTIAL / NOT PROVEN because mixed controllers, pointer/order permutations and zero-contribution packed alternatives are not exhaustively covered. Do not claim the absence of custom/unofficial/future scripts.

## 5. TASK-004 closure — bounded ANNOUNCE_CARD parity

The reviewed pinned official script patterns now have real runtime coverage:
- D.D. Designator (33423043): human and CPU, `TYPE_EXTRA / ISTYPE / NOT`.
- Prohibition: CPU, unfiltered announcement.
- Mind Crush (15800838): human, compound `TYPE_EXTRA AND TYPE_MONSTER NOT`.
- Question (38723936): opponent-side CPU declaration, `TYPE_MONSTER`.
- Lockstep: response-shape acceptance followed by real Core RETRY for an illegal non-monster code, then legal recovery.
- Pure evaluator tests cover arithmetic, logical/bitwise/shift, metadata predicates, getters, setcode subtype, alias/token flags and special-card exceptions.
- Terra Firma Gravity's 14 player-0 hint-501 prompts are hand-limit discards emitted by pinned Core Adjust case 20, not attack-target prompts; the forced-target prompt is separate.

TASK-004 is marked DONE and FND-003 RESOLVED_WITHIN_REVIEWED_SCOPE. This is bounded to the reviewed pinned script patterns and tested human/CPU/Lockstep paths, not an assertion that every card script or future opcode combination has been exhaustively tested.

## 6. Current sequence and guardrails

1. Continue TASK-003 with reachable official zero-contribution/packed-alternative and mixed-controller/pointer/zone cases only.
2. Then TASK-005: review each of the 15 OCGCore message-handler flags from Core writer through parser, state, UI, CPU, Lockstep and replay.
3. No production change unless a source-backed real pinned-Core mismatch is reproduced. No merge or deployment; `main` remains untouched and PR #2 remains OPEN / DRAFT / NOT MERGED.

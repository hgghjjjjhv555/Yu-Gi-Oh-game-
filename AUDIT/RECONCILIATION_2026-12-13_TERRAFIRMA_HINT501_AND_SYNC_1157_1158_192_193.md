# Terra Firma hint-501 origin and Project Control reconciliation — 13 December 2026

## Corrected artifact record
Diagnostic #190 artifact is [#16666288845](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090990582/artifacts/16666288845), SHA-256 `66924ded73b35fb666bb2a4d466af650a3b3e9ca880e2d11caa7e3d2f2187ea8`. Diagnostic #191 has its separate artifact [#16667488299](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49094304243/artifacts/16667488299).

## Project Control and repeat diagnostics
- CI #1157 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49095531547)) and CI #1158 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49095617374)) both passed Project Control 5/5 and source-scope 5/5, validating 151 records and all five generated views. Source digest: `1ac5cb9686a37a505988a4c54a7fa94270a3242707f02f1477d1692e33c11168`.
- Diagnostic #192 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49095531540)) passed 15/15 and 2/2 focused tests; artifact #16667994223, SHA-256 `0141445c2be257d023745f7321d41d6218f1a8366b94a8bd9a2cc47b7ee7c035`.
- Diagnostic #193 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49095617392)) passed 15/15 and 2/2 focused tests; artifact #16668412002, SHA-256 `5aced2c23b83a5bc4feb2cd1b5d93a469074ba640a7e11e18a6e08528e241043`.
- These diagnostics repeat bounded SELECT_SUM order, controlled Core RETRY, mixed-zone and official Ferret Flames opponent-side greater-sum evidence. No official live non-empty mandatory SELECT_SUM caller is proven.

## Terra Firma prompt origin — resolved
The 14 player-0 `SELECT_CARD` prompts in the Terra Firma Gravity fixture are **end-phase hand-limit discards**:
- At pinned ygopro-core revision `baa3881d0bae48e9994f915f5c931be53c1ba8ef`, `processor.cpp` Adjust processor case 20 (around lines 522–546) checks `hd > limit` (default limit 6), fills `core.select_cards` from the turn player's hand, emits `HINT_SELECTMSG` with hint 501, computes `to_discard = hd - limit`, then enqueues `Processors::SelectCard(player, false, to_discard, to_discard)`.
- Pinned CardScripts `constant.lua` line 806 defines `HINTMSG_DISCARD = 501`; `HINTMSG_CONFIRM = 526`.
- The 14 logged prompts were player 0, seven Mirror Force candidates (44095762), min=max=1: one discard from a seven-card hand.
- Forced attack target prompts are separate: player 1, hint 549, sole candidate Elemental HERO Terra Firma (74711057).
- The pinned Terra Firma Gravity Lua script registers only MUST_ATTACK and MUST_ATTACK_MONSTER; it does not create the hint-501 prompts.

A real-Core fixture assertion was added to verify the player, hint, min/max and seven Mirror Force candidates. This new assertion is **not yet validated**; the next full quality CI will test it.

## Remaining work
TASK-004's prompt-origin subtask is resolved. TASK-004 remains OPEN for full ANNOUNCE_CARD opcode/candidate parity across original scripts, human, CPU and Lockstep. FND-003 remains PARTIAL. TASK-003 remains OPEN / PARTIAL / NOT PROVEN for official non-empty mandatory SELECT_SUM reachability. No production behavior changed.

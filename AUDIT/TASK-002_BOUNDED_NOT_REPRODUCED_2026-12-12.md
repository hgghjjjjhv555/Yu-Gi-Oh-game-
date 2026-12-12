# TASK-002 — Bounded NOT_REPRODUCED report

**Date:** 12 December 2026  
**Outcome:** NOT_REPRODUCED within the bounded original-script/pinned-Core test matrix described below  
**Exact full application test HEAD:** `e9c16b42d7b9d99899671d582dbe61b8157846df`  
**Full application gate:** [CI #1142](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051545), 24/24 workflow steps

## Question and acceptance rule

The bounded investigation asked whether an authentic original-card-script lifecycle that removes the source of a MUST_ATTACK / MUST_ATTACK_MONSTER restriction after target selection causes the pinned OCGCore runtime itself to emit a restricted-target RETRY.

A natural RETRY requires a positive Core rejection observation (`onRejected`) and the exact pending prompt being reissued. An adapter-injected invalid selection is only a negative-control test and is not counted.

## Real original-script / pinned-Core matrix exercised

1. **Volcanic Doomfire — continuous source removed after attack/target selection.** The original source applied mandatory-attack and restricted-target effects. After the first attack selection/target prompt, Compulsory removed Doomfire. Core refreshed the target prompt using remaining legal monsters and let the duel continue. The test passed; no natural Core RETRY was reported.
2. **Taunt source destroyed in the same chain.** Taunt selected a target and registered the restriction; Mystical Space Typhoon destroyed the exact Taunt source in the same chain. Taunt still resolved and later hint-549 prompts retained the selected-target restriction. The attack sequence completed without a rejected response.
3. **Taunt source later banished.** D.D. Crow banished Taunt's registered source from the Graveyard; the named fixture confirmed the restriction persisted. This tests source lifetime after it left the field, not a RETRY.
4. **Malicious Fiend source departure and follow-up attacks.** On exact CI #1142 HEAD, the initial field snapshot contained Evil Hero Malicious Fiend, Blue-Eyes White Dragon, Feral Imp and Kuriboh. Compulsory returned Malicious Fiend to the Extra Deck. Dark Elf attacked Malicious Fiend, then Feral Imp; Feral Imp was destroyed; Battle Ox later attacked Kuriboh. The move list confirms why the earlier CI #1122 final-state assertion was invalid: it expected Feral Imp to remain after it had been destroyed. The corrected fixture captured the initial field and moves and explicitly recorded `rejected=[]`.
5. **Simultaneous source + attacker departure.** In one authentic chain, Compulsory returned the exact Malicious Fiend UID to the Extra Deck while Sakuretsu Armor destroyed the selected Dark Elf attacker UID. Core then offered the remaining Battle Ox, which attacked Feral Imp. Both physical identities and move destinations were captured. `rejected=[]`.
6. **Taunt target-departure controls.** Existing real-Core fixtures cover the selected target leaving before the next BattleCmd and during attack replay. They prevent illegal retargeting in those tested cases. These test target departure, not removal of the restriction source.
7. **Direct pinned-Core cancellation.** A raw `SELECT_CARD:null` cancellation was submitted when Core reported `can_cancel=true`; Core accepted cancellation/recovery and the probe recorded `naturalRetry=false`.
8. **Injected invalid-response negative control.** A separate adapter-injected invalid target/index response does cause Core RETRY and permits legal recovery. It is excluded from the natural lifecycle matrix because the invalid response is deliberately injected by the adapter test.

## Verified result

CI #1142 passed the full Node 24 quality workflow 24/24 on `e9c16b42d7b9d99899671d582dbe61b8157846df`; OCGCore/Duel integration was 181 passed, 0 failed and 1 diagnostic-only skip. The named source-departure cases above recorded `rejected=[]`; direct raw cancellation recorded `naturalRetry=false`. No natural restricted-target Core RETRY was reproduced in this bounded matrix.

The initial CI #1122 Malicious Fiend fixture failure was a test expectation error, not engine evidence: its first setup omitted Kuriboh, and Feral Imp was destroyed by Dark Elf before the post-duel assertion incorrectly demanded it remain. The corrected fixture passed in CI #1142.

## Conclusion and limits

**NOT_REPRODUCED within this bounded search.** This meets TASK-002's bounded-search acceptance criterion, so TASK-002 is complete as an investigation rather than a confirmed engine fix.

This does **not** prove that every official card, script, controller, chain timing, phase, source/attacker combination or attack-replay lifecycle is universally free of restricted-target RETRY. The exact pinned Core, named official scripts and recorded test sequences above define the tested scope. A newly identified source-departure timing or official script may justify a new bounded task.

**FND-001 remains PARTIAL.** No production behavior change, Lua/CDB/WASM change or FIX record is justified. Any future RETRY claim must provide a positive `onRejected` observation and the exact repeated Core prompt fingerprint; injected negative controls remain separate.

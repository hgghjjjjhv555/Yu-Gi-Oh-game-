# TASK-002 addendum — simultaneous source and attacker departure through original Core effects

Date: 2026-12-15  
Branch: `audit/engine-quality-roadmap-20261123`  
Full gate: [CI #1278](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49643825876)  
Focused Core diagnostic: [Diagnostic #313](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49643825871)  
Tested HEAD: `a540249b5239d5110bab3bdc86b007bbe87cdd31`  
Test source blob: `tests/integration/ocgcore.test.ts` — `a0e7ab9d0a22da81186dfbc0099053559714cae8`

## 1. Validation

- CI #1278: SUCCESS, 24/24 workflow steps.
- Unit tests: 872 passed, 0 failed.
- Integration tests: 195 total; 192 passed, 0 failed, 3 skipped.
- Seeded real-Core fuzz: 100/100 duels; 71,639 prompts and 71,639 accepted responses; zero rejected responses.
- Diagnostic #313: SUCCESS, five focused pinned-Core SELECT_SUM tests.

## 2. New bounded lifecycle evidence

The integration test in `tests/integration/ocgcore.test.ts` exercises the simultaneous departure branch with the pinned OCGCore/WASM runtime and the original pinned scripts:

- Evil Hero Malicious Fiend: the fixture checks the original script contains `EFFECT_MUST_ATTACK`, `EFFECT_MUST_ATTACK_MONSTER`, its Monster Zone range and Battle Phase condition.
- Compulsory Evacuation Device: the fixture checks and uses the original `Duel.SendtoHand` script path to return the exact Malicious Fiend UID to the Extra Deck.
- Sakuretsu Armor: the fixture checks and uses the original `Duel.GetAttacker` / `Duel.Destroy` path to destroy the exact attacking monster UID.

The real duel then:
1. lets Core select a physical attacker under Malicious Fiend's original restriction;
2. activates both original traps in the same attack-response chain;
3. resolves Sakuretsu Armor first, removing the exact attacker, then resolves Compulsory Evacuation Device, removing the restriction source;
4. verifies that Core offers the remaining Battle Ox and that CPU selects it;
5. verifies the restriction source is gone, the follow-up hint-549 prompt exposes the remaining legal targets, and Battle Ox completes its attack against Feral Imp;
6. verifies `rejected=[]` for the entire pinned-Core exchange.

The CI log also records the separate Malicious Fiend source-departure path in which Dark Elf attacks Malicious Fiend, then attacks Feral Imp (which leaves the field), after which Battle Ox attacks Kuriboh. The test records the changing legal target lists and does not assume Feral Imp remains available after it has left the field.

## 3. Correct interpretation

This is authentic, useful evidence for two bounded lifecycle cases:
- restriction source and first attacker leave during the same chain;
- a target selected by the first attacker leaves before the next attacker chooses a target.

The Core accepts both tested sequences without a rejected response. This does **not** reproduce a natural Core-generated restricted-target RETRY, and it does not prove every source/attacker/target departure ordering. It supports the prior bounded TASK-002 outcome `NOT_REPRODUCED`; it is not a universal no-defect claim.

No artificial Core messages, edited cancellation sets, fake Core responses or production-source changes were used for these two real-Core scenarios. No production patch is justified by these results.

# Staunch Defender target disappearance — pinned Core Runtime reconciliation

Date: 10 December 2026  
Repository: \`hgghjjjjhv555/Yu-Gi-Oh-game-\`  
Branch: \`audit/engine-quality-roadmap-20261123\`  
Tested HEAD: \`779d1f818abcaa51ea1f0f77f12c5cb6dcdef0fa\`  
Production source baseline: \`0b239393d34b50bada86b48c74e57d5337d02312\`

## Result

**BOUNDED_PASS — one authentic Staunch Defender target-disappearance scenario.** No production defect was identified or patched.

CI [#960](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48507533985) completed SUCCESS on this HEAD (Run \`48507533985\`, Job \`149017124173\`). The OCGCore/Duel integration suite passed **172/172**, including:

\`Staunch Defender releases mandatory Battle Phase when its only target is destroyed\`

## Test construction

- Runs the pinned \`ocgcore-wasm@0.1.6\` OCGCore WASM runtime and the original pinned CardScripts Lua for Staunch Defender (passcode \`92854392\`).
- Player 0 controls Staunch Defender and the only valid restricted attack target, Saggi the Dark Clown. A Blue-Eyes White Dragon decoy also remains on that field.
- Player 1 controls Battle Ox and another Blue-Eyes White Dragon.
- Core prompts are answered through the real duel session. The test activates Staunch, accepts its target selection, observes the CPU's actual attack-target selection, and verifies that the target is destroyed into the Graveyard.
- It then observes a further BattleCmd, checks that the decoy does not become a replacement target, and requires the Core to expose a legal phase exit. All Core responses are checked for RETRY.

## Runtime evidence captured in CI #960

The test trace has 35 entries. Its output summary records:

- \`rejected=[]\`
- \`targetStillInGrave=true\`
- \`remainingCpuMonsters=['Battle Ox','Blue-Eyes White Dragon']\`
- \`decoyStillOnField=true\`

The decisive post-removal Core prompt is:

| Field | Observed value |
|---|---|
| Message | \`SELECT_BATTLECMD\` |
| Player | \`1\` |
| Offered attackers | \`[]\` |
| \`to_m2\` | \`true\` |
| \`to_ep\` | \`true\` |
| \`targetDestroyed\` in test's Core snapshot | \`true\` |

The test then records \`PHASE_EXIT_AVAILABLE_AFTER_TARGET_DESTROYED\` and passes. In this exact state, the mandatory Battle Phase does not trap the CPU with no legal Staunch-restricted target, and the unrelated decoy is not accepted as a replacement.

Full workflow run and logs:
- https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48507533985

## Failed fixture iterations — retained for audit accuracy

- CI [#958](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48414193566), tested commit \`4a073f87f73182e3df8a9df3d07dcebf4da07bfc\`: Unit 869/869; Integration 171/172. The new fixture omitted the required \`debug.hand\` array and failed in \`openDuel\`. Classification: **TEST_FIXTURE_INVALID**.
- CI [#959](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48414718079), tested commit \`42d499347e2dad912fc9dd5606712640986cae62\`: Unit 869/869; Integration 171/172. The fixture setup was repaired, but its diagnostic logger called \`text()\`, unavailable in Node's test runtime. Classification: **TEST_HARNESS_LOGGER_ERROR**; final behavioral assertions had not yet run.
- Commit \`779d1f818abcaa51ea1f0f77f12c5cb6dcdef0fa\` changed only that logger to \`console.info\`. All behavior assertions were retained, and CI #960 passed. No production source, official Lua, CDB data or existing assertions were changed.

## Pinned Core source consistency (static corroboration, not a substitute for Runtime)

Pinned upstream Core commit: \`baa3881d0bae48e9994f915f5c931be53c1ba8ef\`.

- \`field::get_attack_target\` in \`field.cpp\` builds a \`must_attack\` target list from monsters affected by the attacker's \`EFFECT_MUST_ATTACK_MONSTER\`. If the attacker is subject to that effect but no matching target remains, it returns the restricted-target type with an empty candidate vector.
- The Battle Command processor in \`processor.cpp\` skips monsters that have no valid target and are not direct-attackable. It builds the \`must_attack\` vector only from attackable monsters; with no remaining restricted attacker, M2 and EP remain available (unless another independent restriction prevents them).
- This source behavior is consistent with the live Runtime result in CI #960.

Pinned references:
- Original Staunch Defender script: https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c92854392.lua
- Core \`field.cpp\`: https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp
- Core \`processor.cpp\`: https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp

## Limits / remaining MUST_ATTACK work

This result does not close the full MUST_ATTACK family. Still open:

- Multiple overlapping MUST_ATTACK_MONSTER sources/effect groups.
- Target disappearance before the first attack declaration, during attack replay, or while a chain resolves.
- Effect-source departure and attacker departure combinations.
- Natural Core-generated restricted-target RETRY, distinct from adapter-injected invalid-response tests. The current test has zero RETRY and does not claim otherwise.
- Natural Hint 549 cancellation followed by same-turn MZONE leave/return, separately from seeded-marker and REMOVE_CARDS paths.
- Broader controls for alternative legal targets and independent phase restrictions.

No production patch is justified by this one PASS. PR #2 remains Open/Draft/Not merged; main and Production remain untouched.

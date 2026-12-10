# SELECT_SUM pinned-Core order and fixture investigation — 10 December 2026

> Follow-up: The live Core order diagnostic subsequently ran successfully on HEAD 083ca10bad1260222d72c775a2a2ccc10f821e4f. It reached two original Puppet Magic SELECT_SUM prompts with different candidate orders, found no within-duel inversion or Core/Adapter/CPU/Lockstep mismatch, and leaves the status PARTIAL / NOT_PROVEN. See AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md for full traces, snapshots, CI/artifact evidence and the next mixed-location fixture plan.

## Scope and disposition

This is a source-level and test-fixture reconciliation for the still-open SELECT_SUM investigation. It does **not** close the pointer/order differential and does **not** establish a production defect.

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Branch: `audit/engine-quality-roadmap-20261123`
- Source/test baseline: `0b239393d34b50bada86b48c74e57d5337d02312`
- Cleanup HEAD: `67a389c737308d4a2a81936777240eb16169e204`
- Pinned package: `ocgcore-wasm@0.1.6`, lockfile integrity `sha512-fU1LAv3Y48ak1ppkPShN7Qq60rmRN1ZaLOpN1KJiDnPIjl+xgKOUnRbTaEPCHY6ws3fQmtsIm2B1SQjKmUe55Q==`.
- WASM source commit: `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Core submodule commit: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`.
- Locale: `54a6e2395c532648ff762540e9615319fac4f51b`.

## CI #955 diagnostic attempt and cleanup

[CI #955](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48409898504) ran on temporary test commit `706708b5580d91519207ca1444ebcee8a0ea072b`.

- Unit: 869/869 PASS.
- Integration: 171/172 PASS; the one added diagnostic test failed at the fixture assertion requiring the seeded Summoned Skull to be offered as the SELECT_CARD target.
- The failure occurred before the SELECT_SUM prompt. No candidate-order trace, SELECT_SUM response, or Core acceptance/rejection was produced.
- The test altered only an in-memory copy of the Puppet Magic Lua text; no official Lua file, generated production bundle, CDB, production source or existing assertion was changed.
- Classification: **FAIL — TEST_FIXTURE_INVALID**, not a product defect and not evidence for or against the suspected order mismatch.
- The invalid test block was removed in cleanup commit `67a389c737308d4a2a81936777240eb16169e204`. The current source/test tree matches the baseline tree; no production fix was made.

## Pinned Core source findings

The exact pinned upstream source was inspected, not a newer Core branch.

1. `Group.SelectWithSumEqual` in `libgroup.cpp` reads `min/max`, clamps negative min to zero, and normalizes `max < min` to `max = min` **before** calling the precheck and before creating `Processors::SelectSum`.
2. `Group.SelectWithSumGreater` uses its separate `check_with_sum_greater_limit_m` precheck and creates `Processors::SelectSum(playerid, acc, 0, 0)`.
3. The processor in `playerop.cpp` sets the wire `select_max` flag based on its stored `max` before its local min/max write normalization. Because Equal already normalizes max, it does not produce `select_max=1` with a positive min. Greater uses zero for both min and max. Thus the artificial `max=0/min=1` fixture attempted in #955 does not represent a state exposed through these two pinned APIs.
4. Equal precheck uses `check_with_sum_limit_m`; Greater precheck uses `check_with_sum_greater_limit_m`. The test fixture has to reach an actual legal prompt before comparing any adapter behavior.
5. Core emits `must_select_cards` followed by selectable candidates. The selectable candidate vector is sorted by `card::card_operation_sort`, which compares controller, location, and sequence (with special ordering for Deck/Extra/Grave/Removed and overlays). The response parser maps candidate indices back to Core card objects; selected card pointers are then sorted internally. This establishes multiple order transformations, but their existence alone is not a mismatch.
6. For ordinary positive sum components, whether some subset sums exactly to the target is invariant under candidate permutation. An order-sensitive counterexample needs an authentic valid card/value path, such as a genuine alternate component with a zero half or another proven Core rule asymmetry; it must not be invented in the harness.

Pinned source references:
- [WASM package source commit](https://github.com/n1xx1/ocgcore-wasm/commit/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1)
- [libgroup.cpp](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libgroup.cpp)
- [playerop.cpp](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp)
- [card.cpp](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/card.cpp)
- [field.cpp](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp)

## Official script review — bounded, not exhaustive

At the pinned CardScripts revision, the reviewed official `EFFECT_RITUAL_LEVEL` helper `proc_ritual.lua` packs printed and whole-tribute values; the Ritual Raven fixture proves the packed positive values `(1 << 16) | 8`. The shared Ritual level helper clamps a non-zero Level to at least 1.

The reviewed official `EFFECT_SYNCHRO_LEVEL` implementations include:
- Yamatako Orochi: alternate Level 8 plus its printed Level.
- Tuningware: alternate Level 2 plus printed Level.
- Dragunity Couse: alternate Level 4 plus printed Level.
- Road Synchron: uses a target-specific original level or a bounded reduction/alternate value.
- Yummy Link-1 effects: value 1 for the supported Yummy Synchro context and -1 for other Synchro targets, paired with a material restriction.
- The other reviewed official helpers use positive target/original Levels or require `GetSynchroLevel >= 1`.

No valid official positive-use path with a zero low half and positive high half was identified in the reviewed scripts. This is a bounded source review; it is not a complete scan of every script, format or custom card. The Core's own group helper rejects a card whose evaluated `sum_param` equals zero, but that does not answer every packed-half scenario.

## Existing genuine SELECT_SUM Runtime coverage

The existing tests in `tests/integration/ocgcore-runtime-gaps.test.ts` remain in place and passed Integration 171/171 in CI #956:

| Fixture | Proven bounded behavior | Not proven by it |
|---|---|---|
| Puppet Magic of Dark Ruler | Original Lua + live Core; exact sum 4+2 and alternate 3+3 accepted; 4+3 rejected; no Core RETRY; resulting field/banish state checked. | Candidate permutation or pointer/cardid mismatch. |
| Ritual Raven / Contract with the Abyss | Live Core packed dual-value `(1<<16)|8`; Raven's alternate Level 8 accepted; mixing Raven and Level 4 rejected. | Zero-half behavior or permutation mismatch. |
| Black Luster Ritual | Live Core select_max branch with min=0/max=0; two Level 4 materials accepted; insufficient Level 4 alone rejected. | A select_max=1/min>0 branch or order inversion. |

The Adapter, CPU, UI and Lockstep contract tests are useful coverage at their own layer; they do not replace the missing same-prompt real-Core permutation trace.

## Current status and next evidence required

**Status: PARTIAL / NOT_PROVEN. No confirmed SELECT_SUM product bug.**

A valid next differential must:
1. Use the exact pinned runtime and an original supported Lua/CDB path.
2. Reach a live `SELECT_SUM` prompt with a non-empty, legal candidate set; retain exact cards, codes, player, location, sequence and amount values.
3. Construct two real Core states with the same semantic selectable physical cards but demonstrably different candidate order, not manually reorder or fabricate the emitted message.
4. Record precheck eligibility, emitted candidates, UI/CPU/Lockstep choice mapping, raw response indices, Core RETRY/acceptance, final card movement and snapshots for both permutations.
5. Include one valid response and one intentionally invalid response as controls; preserve exact Core logs.
6. If no supported official card/state can produce a meaningful order-sensitive input, record the blocker and keep the pointer-order hypothesis NOT_PROVEN rather than inventing a synthetic official case.

No change to `filter(Boolean)`, `src/ocgcore/choices.ts`, OCGCore, card scripts, CDB, game rules, main or Production was made.

## CI verification after cleanup

[CI #956](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48410356545) completed SUCCESS on cleanup HEAD `67a389c737308d4a2a81936777240eb16169e204`, Job `148683926603`. Unit 869/869, Integration 171/171, Fuzz 100/100, CPU 100/100, build and browser/local-network quality gates passed. Artifact `16336628436`, 2,612,676 bytes, SHA-256 `e551f9080a3d22537ea761281870a6b6e4a0443070249b370720c0e394f5f7d1`.

PR #2 remains Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. No merge or Production deployment.

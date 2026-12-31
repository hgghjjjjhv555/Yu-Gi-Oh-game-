# TASK-003 — SELECT_SUM coverage extension and evidence boundary

**Date:** 31 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Base commit:** `b0c3edbdfca26fdbf9fe4772c52c25e38a1c74f4`  
**Scope:** adapter/unit regression coverage, generated project-control repair and source-backed status review. No production card script, CDB row, WASM or Core semantics are changed by this coverage extension.

## 1. Additional unit regressions

- Duplicate passcodes are now checked across Deck, Hand, Spell/Trap Zone, Graveyard, Banished, Extra Deck and two overlay materials on one physical Xyz host.
- Labels must be unique and carry relative controller, zone and one-based physical/overlay sequence.
- Every selected physical candidate is checked to return its original OCGCore candidate index unchanged.
- Malformed packed values (negative, fractional, NaN, infinity and values beyond uint32) must fail closed in the unpack/feasibility helpers.
- A two-card mandatory-only prefix verifies Core's final-position rule: the low-zero/high-one card may precede a final positive value, but the reversed prefix is invalid when the zero-low card becomes the final candidate. This remains a synthetic API-contract test, not an official-card use case.

These are test assertions only; no production SELECT_SUM arithmetic, response order or card effect was changed.

## 2. Existing bounded real-Core matrix retained

The branch already contains original-script pinned-Core scenarios for:
- Puppet Magic exact-sum candidate permutations and response-order diagnostics.
- Tokusano Shinkyojin Hand/Monster Zone candidate combinations.
- Level Resist Wall candidates taken from Deck.
- Subterror Nemesis Warrior with Soul Exchange allowing an opponent-controlled MZONE candidate.
- Ritual Raven packed whole-level alternative.
- Ferret Flames opponent-side greater-sum selection.
- Benghalancer and Protectcode Link-value selections.
- Jurrac Stego mixed Hand/Deck Level-value selection.
- Spacetime Transcendence selection from Graveyard and, with Spirit Elimination, face-up MZONE.
- Drytron Mu Beta Fafnir overlay-material identity into the Prediction Ritual selection path, using authentic rows from the pinned full BabelCDB staged for CI integration.

Each scenario is evidence only for its own card, script, prompt, controller/zone arrangement and pinned source revision. The Subterror and Fafnir prompts had empty mandatory lists.

## 3. Zero contribution and count boundaries

The pinned-Core trace deliberately injects the packed value `0x00010000` via an in-memory clone of the Puppet Magic Lua callback. It verifies Core RETRY when the zero-low card is submitted in a pointer-resolved over-selection, followed by acceptance of the minimal positive subset. A separate in-memory callback verifies min=2/max=2. These tests prove bounded Core protocol behavior under test-only callbacks; no official card is claimed to produce a zero contribution.

## 4. Official mandatory-list source review

The pinned CardScripts review at `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` covered 18 official `SelectWithSumEqual` and 5 official `SelectWithSumGreater` call sites. No reviewed official call produced a live `SELECT_SUM` prompt with non-empty `selects_must`.

A supplemental source search at CardScripts commit `8767d36053cf3efcc2d2cbd172772921d84c2ffc` inspected the two official `Duel.SetSelectedCard` results:
- `official/c63972571.lua` passes the group to `CheckWithSumGreater`.
- `official/c85991529.lua` passes the group to `CheckWithSumGreater`.
The shared `proc_ritual.lua` likewise uses `SetSelectedCard` before `CheckWithSumGreater`; its later `SelectWithSumEqual/Greater` is a separate selection call. These are not proof of a non-empty mandatory list in a live SELECT_SUM response. The direct official-card mandatory case therefore remains unproven.

## 5. Status and acceptance

- Adapter/UI, packed-value parsing, fixed mandatory-order and physical-label regressions: added in this commit; await CI.
- Original-card Core coverage: bounded cases listed above; no regression is inferred beyond those cases.
- Authentic mandatory `SELECT_SUM`: **NOT PROVEN**.
- Official-card zero contribution: **NOT PROVEN**; current zero-low Core test is synthetic.
- TASK-003 remains **OPEN** and FND-002 remains **PARTIAL_NOT_PROVEN** until a genuine mandatory-list proof or a revised acceptance criterion is documented.
- No main-branch change, PR merge, APK build, deployment, or production gameplay rule modification is part of this change.


## 6. Pinned Core wrapper semantics confirmed after CI #1533

At OCGCore source commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`, `libgroup.cpp` lines 388–428 and 454–487 show that both `SelectWithSumEqual` and `SelectWithSumGreater` throw when the complete packed callback result stored in `sum_param` is zero. Therefore raw callback value `0` cannot produce a valid `SELECT_SUM` prompt. A non-zero packed value such as `0x00010000` is different: its low-half contribution is zero and its high-half alternative is one.

The same Core stores `sum_param` as `uint32_t` (`card.h`) but `playerop.cpp` reads the high half into `int32_t` (`oparam[index] >> 16`). The adapter now mirrors that signed interpretation for exact and greater feasibility. In particular, when bit 31 is set, the high half is not a positive exact-sum alternative; the greater-sum minimum calculation still uses the signed nonzero high half exactly as Core does.

`SelectWithSumGreater` calls `Processors::SelectSum(playerid,acc,0,0)`; tests for that prompt now use the authentic `min=0,max=0` message shape. The previous CI #1533 complete application gate passed on `4b836cd25608bf0649f9747f49dec203db36075f` with 831/831 unit tests; this additional wrapper/signed-half correction requires its own full gate.

Raw callback zero remains unsupported, and the packed low-zero Core exercise remains test-only. Neither is claimed as an official-card behavior.

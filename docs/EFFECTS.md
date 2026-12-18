# Card effects: current live architecture, coverage and verification

## Current decision: OCGCore/WASM is the live duel engine

**This section supersedes the historical TypeScript-only design note that previously headed this document.**

The current browser duel scene uses `OcgDuel` and the embedded `ocgcore-wasm` runtime. The live card behavior comes from the prepared Project Ignis OCGCore database and Lua card scripts, plus the project's explicit overrides. The legacy TypeScript simulator remains in the repository for its own tests, compatibility behavior, self-test and fuzzing; passing a legacy TypeScript effect test alone does **not** prove that the same card works in the live OCGCore duel.

The current live path is:

```text
source card catalog + aliases + special definitions
  → OCGCore card-code mapping
  → pinned upstream database / Lua scripts + project overrides
  → scripts/prepare-ocgcore.mjs + scripts/trim-ocgcore.ts
  → assets/ocgcore/duel.json.gz
  → src/ocgcore/runtime.ts (WASM + prepared data)
  → src/ocgcore/session.ts (real OCGCore session)
  → src/ocgcore/duel.ts (message / board / prompt adapter)
  → src/ocgcore/choices.ts (message and response mapping)
  → src/scenes/DuelScene.ts (menus, card picker, zones, position, banners)
  → user decision → OCGCore response → chain / resolution
  → projected board state, animations and final visible result
```

A card is not proven functional merely because its definition, database row or Lua script exists. A proper live test should verify the legal activation window, cost, targets, response indexes, chain order, resolution, zone movement, final engine state and corresponding UI output.

## Card data and OCGCore bundle

Main source locations:

- `src/data/sourceCards.ts`: source card definitions.
- `src/data/passcodeAliases.ts` and `src/ocgcore/catalog.ts`: source IDs, passcode aliases, special definitions and deck-editor catalog.
- `src/ocgcore/data.ts`: loading and mapping prepared OCGCore rows and descriptions.
- `src/ocgcore/overrides.ts`: explicit project-specific adjustments.
- `scripts/prepare-ocgcore.mjs` and `scripts/trim-ocgcore.ts`: generation of the actual browser bundle.
- `src/ocgcore/runtime.ts` and `src/ocgcore/session.ts`: WASM loading and duel lifecycle.

The current audit branch's coverage generator is `scripts/cardManifest.ts` (`npm run audit:cards`). It separates the source catalog, runtime catalog, exact passcode mapping, CDB rows, Lua scripts, local/external art references and Arabic card text. CI #526 recorded 3,208 unique IDs, 3,155 runtime catalog entries, 37 runtime token records and 1,110 legacy YGO catalog entries; the prepared bundle had 3,343 CDB rows and 2,683 Lua scripts. The manifest counted 3,183 exact CDB passcode matches, 16 name-only candidates that remain unverified, and 9 missing/unavailable CDB matches. It found 2,537 direct Lua scripts, 610 normal monsters and 36 token records that do not require standalone effect scripts, 16 name-only Lua candidates unverified, and zero exact CDB/script-required gaps. These counts describe mapping and file presence, not correctness of every effect.

These are data and script-presence measurements, not proof that every individual card effect has been executed correctly. Normal monsters and Tokens do not require an effect script in the same way as effect-bearing cards. The generated CSV/JSON report should be retained with its workflow artifact and interpreted using each row's status.

The deck legality policy is separate from engine support. For example, `Monster Reborn` is present in the card catalog and live engine data, but the current Custom GX banlist marks it Forbidden. The Deck Editor's zero-copy rejection is therefore expected under that format; do not bypass `copyLimit()` to make an illegal deck appear valid.

Three legacy catalog aliases are now canonicalized by OCGCore passcode (`ygo_720` → `ygo_104727`, `ygo_105231` → `ocg_29762407`, `ygo_105242` → `ocg_89194033`). Existing saved IDs remain readable, the Deck Editor hides duplicate alias entries, passcode-only imports choose canonical IDs, and deck copy limits are counted by physical passcode identity. Unit and live-bundle integration tests verify these mappings.

## Live OCGCore message and prompt path

`src/ocgcore/duel.ts` translates OCGCore messages into board events and typed prompts. `src/ocgcore/choices.ts` maps OCGCore message types to legal responses and selection validators. `DuelScene.handlePrompt()` renders those prompts using actual Phaser controls and passes the chosen response back to the adapter.

Important prompt families include:

- Main-phase and Battle-phase actions, including Normal/Special Summon, Set, position change, activation and attack.
- Chain response windows and Pass.
- Card / Tribute / Sum selections, including costs, targets and material choices.
- Yes/No and effect activation.
- Position, zone and disabled-zone choices.
- Option lists, ordering, counters and card/attribute/race/number declarations.

For each selection family, the adapter must preserve the original offered indexes and reject duplicate, fractional, stale or out-of-range choices before serializing a response. A UI selection that looks correct is not sufficient; the core must accept the response and reach the expected result.

### Activation negation versus effect negation

The OCGCore message stream distinguishes:
- `CHAIN_NEGATED`: the activation of the chain link was negated.
- `CHAIN_DISABLED`: the effect of the chain link was disabled.
- `CHAIN_SOLVED`: the chain link's resolution has completed.

`CHAIN_DISABLED` is an intermediate notice that may be followed by `CHAIN_SOLVED` for the same link. The adapter must preserve the disabled flag until the matching terminal message, then emit one final effect-negated resolution. Treating the intermediate message as final can cause a later normal-looking completion event to overwrite the truth shown in the duel log or banner.

## The legacy TypeScript simulator is a separate test surface

The following legacy files remain useful, but are not the source of truth for live OCGCore duels:

- `src/engine/duel.ts` and `src/engine/types.ts`: legacy simulator state and rules.
- `src/data/effects/`: legacy card behavior definitions and helper operations.
- `scripts/ygo/effects/`: import/reference scripts used by project tooling.

Its tests include `tests/cards/effects*.test.ts`, `tests/cards/online.test.ts`, `tests/cards/smoke.test.ts`, the simulator self-test (`npm run check`) and legacy fuzz (`npm run fuzz`). Report these separately from OCGCore tests. They are valuable for preserving behavior in the legacy simulator, but must not be used alone to certify a live duel effect.

## Required evidence levels

Use the following distinctions in reports:

| Evidence | What it proves | What it does not prove |
|---|---|---|
| Catalog/data mapping | A project card maps to a database row/passcode | The card's effect works |
| Lua script present | The bundle contains the selected script | The script's conditions, costs, targets or resolution are correct |
| Legacy unit test | A legacy TypeScript behavior passes | Live OCGCore behavior |
| OCGCore integration test | A specific scenario runs through real WASM and the prepared bundle | All cards or all possible interactions |
| Browser E2E | The real browser UI renders and accepts a tested interaction | Real Android hardware behavior |
| Mobile Chromium emulation | Touch-like browser events work at the tested viewport | A physical device, operating system keyboard or device-specific performance |

A randomized duel or smoke run is useful sampling, not exhaustive card-effect proof. Record the seed, cards actually involved, raw messages, chosen responses and final engine/UI state for each high-value scenario.

## Focused live interaction scenarios

The current OCGCore integration suite includes real-core scenarios for:

- Flute of Summoning Dragon with face-up Lord of D. and Blue-Eyes White Dragon in hand, plus the invalid case without Lord of D.
- Monster Reborn choosing a legal Graveyard target and completing the Special Summon.
- Mirror Force and attack timing.
- Jinzo and Trap activation restrictions.
- Skill Drain and face-up monster effects.
- Spell Canceller versus Spell activation.
- Imperial Order: Spell activation remains legal but the resolving effect is negated.
- Solemn Judgment: activation / Summon negation and half-LP cost.
- Gravity Bind against Necroshade and Elemental HERO Wildheart.
- Shrink and final ATK value.
- Three-link chains with costs, Counter Trap speed and reverse resolution.
- Option, card, zone and deck-top ordering responses.

These cases cover distinct mechanisms and known interactions; they do not enumerate all card combinations or every official ruling. Extend the matrix whenever a new failure is discovered.

## Browser and touch coverage

The current workflow runs `scripts/test-browser-e2e.mjs` against the built Vite/Phaser app in Chromium at 1440×900 with reduced motion. It verifies Deck-top visibility, card-back concealment, reverse-deck and count-based projections, DRAW lifecycle, shuffle invalidation and spectator reveal boundaries. The test deliberately seeds projected Deck-top markers; it does not replace a live OCGCore trace for each Deck-top transition and does not exercise a real mobile card-effect flow.

The separate R6 branch contains `scripts/browserSmoke.mjs`, a broader 390×844 touch-emulation test for RPS, the first live OCGCore prompt, Deck Editor touch/add/remove/long-press/pointercancel, Flute of Summoning Dragon and Raigeki → Monster Reborn. That script and its Debug-only hit-target diagnostics are **not integrated into the current audit branch**. Port/adapt them before claiming mobile touch or those full Phaser effect flows are verified. Even that test would be Chromium emulation, not a physical Android handset.

## Known limitations and continuation plan

1. Full effect correctness for every card is not established. Script presence and fuzz sampling are not exhaustive execution tests.
2. Pairwise and three-way interactions still need risk-based expansion for activation locks, effect negation, targeting immunity, stat modification, control changes, zone capacity, timing, costs and chain ordering.
3. Smart chain-prompt mode intentionally auto-passes selected optional windows. Compare Smart and Always in the same deterministic scenario before classifying a missing optional prompt as an engine failure.
4. UI/engine/visual parity still needs direct tests for card selection and chain prompts in a live browser duel, followed by an actual Android-device test when available.
5. Multiplayer disconnects remain read-only under the present scope. Do not edit Multiplayer, Worker, API, relay or account code as part of this audit.
6. Keep all unexecuted, blocked and static-only checks explicitly labeled. Do not use overall test counts as a substitute for the per-card and per-interaction coverage matrices.

## Adding or repairing a live effect

1. Reproduce the exact legal state in a deterministic real-OCGCore test.
2. Identify the source card ID, passcode, prepared database row, selected Lua script or override.
3. Capture the raw OCGCore prompt/message sequence.
4. Verify activation eligibility, restrictions, spell speed, costs, targets and chain order against the intended ruleset.
5. Verify the response indexes the actual offered candidates.
6. Verify resolution and final zones, ATK/DEF, LP, counters and persistent restrictions.
7. Verify the Phaser prompt/button and its final visible state in the real browser.
8. Add an independent regression test for both the valid case and an important invalid/prevented case.
9. Re-run the affected unit, OCGCore integration, fuzz, build and browser tests. Re-open every dependent subsystem.

Never change test expectations to conceal a failure. If a card is intentionally simplified or excluded, document that separately from a defect.


## Current verification snapshot — 2026-11-27

- Code HEAD verified by full CI: b50d5230110f5f826219edb7ec07faaf8fddb785, run [#526](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45967523042).
- Unit: 853/853; OCGCore/duel integration: 119/119; project self-check, seeded OCGCore fuzz, CPU benchmark, production build, Chromium Deck-top browser regression, card/resource manifest, OCGCore message/prompt matrix and artifact upload all passed.
- The current browser test remains a Deck-top projection regression. It is not the R6 mobile touch smoke described above.
- CI #525 had one failed historical round-trip expectation because passcode-only imports now return the canonical ID; CI #526 updated the test to compare canonical physical identity and passed all gates. Existing saved IDs are separately tested to remain valid.

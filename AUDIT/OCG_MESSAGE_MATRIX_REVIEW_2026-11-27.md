# OCGCore message matrix — focused review of unreferenced types

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Application review base:** `c667c6f5076af5627c06a26b44cb712023ea11cb`  
**Latest matrix CI:** [#589](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46015103941), commit `dafbc24485ab0101a556b4601774be41acc54d9c`  
**Artifact:** `15204684446` (card-coverage-manifest; includes generated matrix)  
**Pinned package:** `ocgcore-wasm@0.1.6`  
**Pinned wrapper source:** `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`  
**Pinned Core source:** `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`  
**Scope:** static source and parser review. No production/runtime code changed.

## 1. Exact scope and count

The generated matrix reports 94 message types, 21 prompt cases, 55 duel update cases, 12 answer branches, 2 session-result handlers, 2 other runtime references, 66 with test references, and 17 `review_required`.

The exact 17 generated entries are:

`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

**Correction to earlier notes:** `ROCK_PAPER_SCISSORS` is not among these 17. `src/ocgcore/choices.ts` has an explicit prompt adapter mapping `M.ROCK_PAPER_SCISSORS` to `R.ROCK_PAPER_SCISSORS`. `HAND_RES` is the result message for the RPS processor. The previous list that included ROCK_PAPER_SCISSORS and omitted RELEASE_RELATION was incorrect.

`review_required` is a static scanner classification, not a count of confirmed defects and not proof that a message is emitted in the app's configured mode.

## 2. Pinned Core writer / wrapper parser findings

| Message | Evidence in pinned sources | Current disposition |
|---|---|---|
| `AI_NAME` | `libdebug.cpp` exposes `Debug.SetAIName` via a string-message writer; wrapper parses a length-prefixed name | Real writer; usage in shipped Lua and intended UI behavior not yet established |
| `SHOW_HINT` | `libdebug.cpp` exposes `Debug.ShowHint` via a string-message writer; wrapper parses a hint string | Real writer; usage/timing and display semantics need a real trace |
| `PLAYER_HINT` | `field.cpp` emits client-hint add/remove messages for effects with `EFFECT_FLAG_CLIENT_HINT`; payload includes player, operation and description | Stateful player-facing hint lifecycle; do not dismiss without checking loaded scripts and trace |
| `CARD_SELECTED` | `libduel.cpp` emits from `Duel.HintSelection`; `processor.cpp` also emits in an attack-selection path; wrapper parses card locations | Real selection/highlight signal; visibility and spectator privacy must be established |
| `RANDOM_SELECTED` | `libgroup.cpp` emits from `Group.RandomSelect` with player and selected locations | Real random-selection signal; determine reveal/privacy semantics before projection |
| `CHAINED` | `processor.cpp` emits chain count after insertion; wrapper parses `chain_size` | Real chain marker distinct from `CHAINING`; compare ordering and observable state in a real chain trace |
| `DAMAGE_STEP_START` | `processor.cpp` emits at damage-step start; wrapper parses a marker without payload | Real timing marker; verify damage-step windows and chain policy with real traces |
| `HAND_RES` | `playerop.cpp` packs the two RPS results into one byte; wrapper unpacks them | Real RPS result message; determine whether any supported script path invokes the RPS processor |
| `MATCH_KILL` | `operations.cpp` emits when direct battle damage from an effect carrying `EFFECT_MATCH_KILL` reduces LP to zero; payload is the reason card code | Existing real-WASM test observes it before terminal `WIN` and confirms the winner. EDOPro forwards/stores it only for `best_of > 1`; the current app has no multi-duel match controller, so do not add match semantics without a match feature |
| `TAG_SWAP` | `field.cpp` emits during tag swap/relay handling, including deck/hand/Extra information | Real Core writer, but app initializes `MODE_GOAT` and creates cards with `duelist: 0`; tag duels are not configured here |
| `REFRESH_DECK` | Pinned wrapper docs label it “Not used”; parser only exposes the tag | Wrapper-documented unused for this pinned contract |
| `REQUEST_DECK` | Pinned wrapper docs mark it deprecated/not used; no active parser behavior | Wrapper-documented unused for this pinned contract |
| `CREATE_RELATION` | Wrapper parser returns only the type tag; no writer site found in the inspected pinned Core source files | Unresolved dormant/legacy candidate; not yet proven unreachable |
| `RELEASE_RELATION` | Wrapper parser returns only the type tag; no writer site found in the inspected pinned Core source files | Unresolved dormant/legacy candidate; not yet proven unreachable |
| `CUSTOM_MSG` | Wrapper parser returns only the type tag; no writer site found in the inspected pinned Core source files | Unresolved custom-extension candidate; custom Core/Lua producers still need a complete search |
| `START` | Core API enqueues startup processor; no `MSG_START` writer found in inspected Core sources and wrapper `readMessage()` has no START parser case | Likely legacy protocol entry; verify with raw first-batch trace before closing |
| `WAITING` | `OcgProcessResult.WAITING` is handled by `session.advance()`; wrapper `readMessage()` has no WAITING message parser case | Distinguish process status from message union member; verify raw status/message batches |

## 3. Protocol and app-mode distinctions

1. `openDuel()` configures `MODE_GOAT`, loads `constant.lua` and `utility.lua`, creates cards with `duelist: 0`, and calls `startDuel()`. This is evidence about the configured app path, not a global statement about all Core modes.
2. `session.advance()` accumulates every `duelGetMessage()` batch in order. It handles RETRY, WIN/END and the process result `OcgProcessResult.WAITING`. For WAITING it expects the last message to carry a player field and returns that as the prompt.
3. `OcgMessageType.WAITING` is a separate enum member. Do not conflate it with the process status.
4. `ROCK_PAPER_SCISSORS` is already handled by the prompt adapter. `HAND_RES` is its result marker. A script-triggered RPS call may still be possible; loaded-script usage has not yet been proven absent.
5. `MATCH_KILL` is not safely dismissible based on its name. The Core writer ties it to an effect-specific match-kill condition; verify its position relative to LP updates and WIN, plus the app's final winner semantics.
6. `TAG_SWAP` is outside the currently configured tag-duel setup. This does not establish that the Core cannot emit it in other modes.
7. The matrix generator is static. A test reference means a test mentions a message type; it does not prove payload variants or end-to-end behavior.

## 4. Existing real-WASM coverage and client comparison

The current `tests/integration/ocgcore-runtime-gaps.test.ts` already contains real pinned-WASM scenarios for:
- `ROCK_PAPER_SCISSORS` prompt and `HAND_RES` result ordering inside a real damage-step window.
- `CARD_SELECTED` location-only payload and its order relative to `CHAINED`.
- `RANDOM_SELECTED` player/location payload.
- `PLAYER_HINT` add/remove operations, including the full 64-bit description identifier.
- `MATCH_KILL` emitted before terminal `WIN` for the direct-lethal match-kill effect.
- `AI_NAME` and `SHOW_HINT` exact string payloads.
- `CHAINED` and `DAMAGE_STEP_START` ordering markers in the real message timeline.

These tests prove real Core emission, wrapper decoding, and observed order for those scenarios. They do **not** prove that the UI must render every message, nor that every possible card/script can emit them. Do not duplicate these fixtures just to increase counts.

A comparison against EDOPro at `edo9300/edopro@c5a1fcac37fa2bfb4aec6f09b81a569e695d0a7d` clarifies typical client intent (reference only, not a requirement to copy its UI):
- `duelclient.cpp`: `PLAYER_HINT` maintains player description hints; `CARD_SELECTED` and `RANDOM_SELECTED` briefly highlight cards; `CHAINED` commits the current chain link; `MATCH_KILL` stores the reason-card code.
- `single_mode.cpp`: `AI_NAME` updates the CPU opponent name and `SHOW_HINT` displays a popup; `TAG_SWAP` refreshes the tag player's piles.
- `generic_duel.cpp`: `MATCH_KILL` is forwarded to the match layer only when `best_of > 1`; `DAMAGE_STEP_START` refreshes relevant field state, while the main client handler itself is a no-op for that marker.

Current app comparison:
- `CHAINING` already creates the active chain entry and emits the activation/log event; `CHAINED` has no adapter case. The remaining question is chain-history/UI timing, not whether the active link exists.
- `sync()` refreshes the authoritative field after the complete Core message batch; this may cover the field-refresh purpose of `DAMAGE_STEP_START`, but keep that equivalence tied to the tested batch lifecycle.
- No current best-of match controller or tag-duel mode is configured. `MATCH_KILL` and `TAG_SWAP` therefore do not justify changing single-duel rules.

## 5. Next decision gate

1. Do not add duplicate Core fixtures for messages already covered by the real-WASM tests above.
2. Decide whether the product requires visible player-description hints (`PLAYER_HINT`), transient card highlights (`CARD_SELECTED` / `RANDOM_SELECTED`), CPU naming (`AI_NAME`) or script popups (`SHOW_HINT`). If yes, add typed UI state/events with hidden-card privacy preserved and regression tests; if not, document them as deliberate presentation omissions.
3. Keep `CHAINED` as a chain-history/UI timing review. Do not change current `CHAINING`/Core ordering without a trace proving the user-visible defect.
4. Keep `DAMAGE_STEP_START` as a synchronization review only; test that batch-end `sync()` preserves the required MZONE snapshot and prompt timing.
5. Treat `MATCH_KILL` as out of scope for the current single-duel flow unless best-of match support is added. The existing `WIN` path remains authoritative for the duel result.
6. Keep `TAG_SWAP` out of scope while the app initializes `MODE_GOAT` and no tag-duel mode is configured.
7. For `CREATE_RELATION`, `RELEASE_RELATION`, `CUSTOM_MSG`, `START`, and message-type `WAITING`, complete the pinned-source search before classifying them as unreachable or harmless.
8. Regenerate the matrix and run full CI after any adapter or test changes. Do not change Core event order, rules, card data, or test strictness to force a pass.

## 6. CI #589 validation

CI #589 completed with conclusion `success` on `dafbc24485ab0101a556b4601774be41acc54d9c`. All 16 workflow stages passed, including unit/self-check, OCGCore/integration, seeded fuzz, CPU benchmark, production build, Chromium E2E, card coverage manifest, message matrix and artifact upload. Artifact `15204684446` contains the refreshed manifest and matrix. This validates the docs/current code head; it does not close the UI decisions or external integrations.

## References

- Application: `src/ocgcore/session.ts`, `src/ocgcore/duel.ts`, `src/ocgcore/choices.ts`, `scripts/ocgMessageMatrix.ts`.
- Wrapper: `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`, especially message types and parser.
- Core: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`, especially `libdebug.cpp`, `libduel.cpp`, `libgroup.cpp`, `operations.cpp`, `playerop.cpp`, `processor.cpp`, and `field.cpp`.
- Pinned wrapper API docs: https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols


## MATCH_KILL real-WASM regression fixture

- Added `tests/integration/ocgcore.test.ts` coverage that starts the pinned WASM Core, performs a lethal direct attack, and observes the actual `DAMAGE`, `MATCH_KILL`, and `WIN` messages in adapter order.
- The test injects only a minimal Lua effect registration for `EFFECT_MATCH_KILL` into an in-memory copy of the duel bundle. The registration is copied from the official `Victory Dragon` script at CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. It does not replace the WASM Core, fabricate messages, or alter project/runtime assets.
- The fixture asserts the attacker passcode in `MATCH_KILL`, the direct-attack `ATTACK` message, damage recipient/amount, authoritative opponent LP at the `WIN` boundary, raw WIN player/reason, UI winner mapping, and the projected zero-LP display.
- The first CI attempt (#594) exposed a test-harness setup error: the fixture did not drive the CPU side into its Battle Phase. The harness was changed to make the CPU side the first player and to require a raw direct-attack message before accepting the result.
- **Verification status: PASS.** CI #599 ran the corrected test successfully. It observed one direct attack, one 3000-point damage event to Core player 0, `MATCH_KILL.card` equal to passcode `89631139`, then `WIN` for Core player 1; the Core snapshot showed the losing player's LP at or below zero, and the public duel result mapped to UI side 1. The UI projection showed LP 0. No response was rejected. No production code, card data, official Lua assets, or duel rules were changed.

Pinned source references:
- Core writer: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp` — emits `MSG_MATCH_KILL` after lethal direct battle damage when the reason card is affected by `EFFECT_MATCH_KILL`.
- Core constant: `effect_constants.h` defines `EFFECT_MATCH_KILL = 300`.
- Official script: `ProjectIgnis/CardScripts@9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c44910027.lua`.


## MATCH_KILL verification result — CI #599

[CI #599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46017456546) completed with **success** on code commit `c202d2d4dc90a1e7d609fa08bccbcf2b401912e4`. All workflow steps completed successfully:

- Unit tests: success.
- Project self-check: success.
- OCGCore / duel integration: **120/120 passed**, including the new real-WASM MATCH_KILL test.
- Seeded OCGCore fuzz: **100/100 duels completed**, 70,486 prompts and 70,486 responses, zero unanswered or rejected responses, 70,586 field/chain snapshot checks, 7,111 UID identity checks with zero mismatch, 2,856,506 projected-card checks with zero field mismatch, and zero chain snapshot mismatch. Nine unfinished chain sessions occurred only after terminal WIN; zero followed nonterminal termination.
- CPU benchmark: 100/100 duels completed, 50 valid mirrored pairs, Hard 81 wins / Normal 19 wins, zero draws or rejected responses. This is the existing fixed heuristic benchmark, not a general strategic-strength claim.
- Production build: success.
- Chromium browser regression: **12/12 scenarios passed**, no page errors.
- Card manifest and OCGCore message matrix generation: success.
- Artifact `15208290010`, SHA-256 `3762963cde7fe9a156ebc3b006881402da73af9efbbfff87b530091e00611b0b`.

The new test validates the Core's special match-kill message and the duel winner path. It does **not** claim that the application implements a multi-duel match-series controller; the current app-level end event remains a duel result. The other unresolved message rows above remain open and are not closed by this test.

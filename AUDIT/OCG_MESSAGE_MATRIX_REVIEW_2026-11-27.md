# OCGCore message matrix — focused review of unreferenced types

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Application review base:** `c667c6f5076af5627c06a26b44cb712023ea11cb`  
**Latest matrix CI:** [#588](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46014471314), commit `14b89a79fce6657dbcaf5300ec7e7f1a630243cc`  
**Artifact:** `15205152423` (card-coverage-manifest; includes generated matrix)  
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
| `MATCH_KILL` | `operations.cpp` emits when direct battle damage from an effect carrying `EFFECT_MATCH_KILL` reduces LP to zero; payload is the reason card code | Real special match-kill signal; high-priority semantic review against WIN and final winner result |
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

## 4. Required evidence gates — still open

- **Highest priority: `MATCH_KILL`.** Build a deterministic fixture using the actual pinned Core/Lua producer and assert raw message order, LP result, WIN payload, and final winner. Do not fabricate the message in a mock.
- **Chain/timing:** real-WASM traces for `CHAINED` and `DAMAGE_STEP_START`; compare them with existing CHAINING/CHAIN_SOLVING/CHAIN_SOLVED/CHAIN_END and timing-hint behavior.
- **Visibility:** real-WASM producers for `CARD_SELECTED` and `RANDOM_SELECTED`; assert owner/opponent/spectator visibility before adding any UI event.
- **Hints:** establish whether shipped scripts invoke `Debug.SetAIName`, `Debug.ShowHint`, or client-hint effects; then capture payload and timing.
- **RPS:** search loaded scripts for `Duel.RockPaperScissors`; if present, trace `ROCK_PAPER_SCISSORS` and `HAND_RES` end to end.
- **Dormant protocol candidates:** complete pinned-source and loaded-Lua searches for `CREATE_RELATION`, `RELEASE_RELATION`, `CUSTOM_MSG`, `START`, and message-type `WAITING`. Preserve `review_required` until evidence proves a safe classification.
- **Tag mode:** do not add fake tag-mode tests. If tag duels enter product scope, add real initialization and swap fixtures then.
- Regenerate the matrix and run the full CI after any code/test change. Do not change Core event order, rules, card data, or test strictness to force a pass.

## 5. CI #588 validation

CI #588 completed with conclusion `success` on `14b89a79fce6657dbcaf5300ec7e7f1a630243cc`. The workflow job `Node 24 · OCGCore · CPU · build · manifest` completed successfully. Its artifact `15205152423` was uploaded. This validates the workflow on that commit; it does not close the 17 message classifications or prove external integrations.

## References

- Application: `src/ocgcore/session.ts`, `src/ocgcore/duel.ts`, `src/ocgcore/choices.ts`, `scripts/ocgMessageMatrix.ts`.
- Wrapper: `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`, especially message types and parser.
- Core: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`, especially `libdebug.cpp`, `libduel.cpp`, `libgroup.cpp`, `operations.cpp`, `playerop.cpp`, `processor.cpp`, and `field.cpp`.
- Pinned wrapper API docs: https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols

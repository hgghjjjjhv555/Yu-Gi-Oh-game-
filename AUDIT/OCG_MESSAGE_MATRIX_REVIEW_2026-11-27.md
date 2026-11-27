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


## Pinned Core producer-search closure — 2026-11-27

A second, repository-wide top-level C++ producer search was completed against the exact pinned Core revision `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`, using the GitHub source files at that immutable ref (not `master`).

Search coverage included every top-level implementation unit in the repository:
`card.cpp`, `effect.cpp`, `field.cpp`, `interpreter.cpp`, `libcard.cpp`, `libduel.cpp`, `libeffect.cpp`, `libgroup.cpp`, `ocgapi.cpp`, `operations.cpp`, `playerop.cpp`, `processor.cpp`, `processor_visit.cpp`, `scriptlib.cpp`, and `duel.cpp`; the related public/internal headers were also checked, including `ocgapi_constants.h`, `duel.h`, `field.h`, `card.h`, `processor_unit.h`, and `scriptlib.h`.

The exact protocol constants exist in `ocgapi_constants.h`:
- `MSG_WAITING = 3`, `MSG_START = 4`
- `MSG_CREATE_RELATION = 122`, `MSG_RELEASE_RELATION = 123`
- `MSG_CUSTOM_MSG = 180`

But none of those five identifiers appears at a `new_message(...)` producer call in any of the inspected implementation units. The complete top-level `new_message(...)` call-site inventory was reviewed; emitted call sites use other message constants. The only `new_message` occurrence in `duel.cpp` is the generic message-construction function definition, not a producer for one of these five message types.

### Revised disposition

| Message | Pinned-source result | App disposition |
|---|---|---|
| `CREATE_RELATION` | Protocol constant only; no producer call found in the pinned top-level Core implementation | No app adapter justified. Keep the parser-union row documented as legacy/unemitted by this pinned Core build; re-open if a future Core revision adds a writer |
| `RELEASE_RELATION` | Protocol constant only; no producer call found | Same disposition; do not duplicate authoritative equip/target/query projection with a speculative relation event |
| `CUSTOM_MSG` | Protocol constant only; no producer call found in the pinned Core implementation | No custom-message UI path justified. Treat as an extension slot, not an emitted event in this build |
| `START` | Protocol constant only; no `MSG_START` producer call found | No message adapter justified; duel startup is initiated through the Core API's `startDuel` call and processor queue |
| `WAITING` | Protocol constant only; no `MSG_WAITING` producer call found | Do not conflate it with `OcgProcessResult.WAITING`. The latter is the process status handled by `session.advance()` and is how the application receives a pending player prompt |

This closes the **static producer-search** question for these five identifiers at the pinned revision. It does not claim that every possible custom fork, future Core version, or external extension cannot emit them. The wrapper's broad message union can retain legacy variants without requiring the application to handle events the pinned producer does not generate.

### Scope boundary

- This is source-level evidence at the exact pinned Core revision, not a claim about all YGOPro forks.
- No Core, wrapper, application runtime, card data, Lua asset, or rules code was changed.
- No synthetic message was added to prove absence.
- Existing real-WASM integration scenarios continue to exercise the actual `startDuel` / `duelProcess` / prompt lifecycle. The app's `WAITING` handling remains tied to `OcgProcessResult.WAITING`, not an `OcgMessageType.WAITING` event.
- The five rows may be removed from the manual open-investigation list, but the generated matrix can still flag them because it intentionally measures explicit runtime references, not pinned-Core producer reachability. Do not weaken the matrix's static scanner to hide that distinction.


## DuelScene UI adapter review — 2026-11-27

Reviewed the current branch's `src/scenes/DuelScene.ts` event dispatcher (`onDuelEvent`) against `src/ocgcore/duel.ts` and the `UIEvent` union in `src/engine/duel.ts`.

### Confirmed adapter behavior

- `chainTargets` is not an unhandled UI event: `DuelScene` calls `refreshHighlights()`, and that highlight path reads the OCGCore duel's transient `chainTargets` UIDs and applies the chain-target glow to currently projected sprites.
- `activate` refreshes highlights and runs the activation animation; `resolve` displays chain resolution/negation/disabled banners where applicable.
- `log` is handled by refreshing an already-open Duel Log (close/reopen); the log text itself is retained in `duel.logLines`. This is not a missing log path.
- `DAMAGE_STEP_START` has no dedicated `UIEvent` or animation. The Core message batch is processed in order, then `run()` calls `sync()` and `refresh()` before requesting the next player decision. Current UI therefore relies on the authoritative post-batch field snapshot rather than a separate damage-step event.

### Confirmed presentation omissions

The following messages are covered by real pinned-WASM runtime tests for payload decoding/emission, but have no corresponding typed app event or `DuelScene` presentation handler:

- `PLAYER_HINT`: no player-description hint state/display.
- `SHOW_HINT`: no script-provided hint popup.
- `AI_NAME`: no dynamic CPU-name update.
- `CARD_SELECTED` and `RANDOM_SELECTED`: no transient card-selection highlight driven by these Core notifications.
- `CHAINED`: no separate chain-history commit/timing event; active chain activation is already represented by `CHAINING` and its `activate` event.

These are verified UI/presentation omissions, not demonstrated duel-rule or Core-state defects. The current UI already has a persistent Duel Log, chain activation/resolution presentation, and transient chain-target highlighting. No production adapter change is justified without a product decision about which extra hints/highlights/history are required. If implemented later, card-location resolution must preserve hidden-card privacy and avoid exposing codes or identities for facedown opponent cards.

### Verification boundary

- Real-WASM tests in `tests/integration/ocgcore-runtime-gaps.test.ts` cover `CARD_SELECTED` (including attack-processor ordering), `RANDOM_SELECTED`, `PLAYER_HINT`, `AI_NAME`, `SHOW_HINT`, `CHAINED`, and `DAMAGE_STEP_START` payload/order scenarios.
- CI #603 completed successfully with all 16 workflow stages. It validates the current branch head and existing tests; it does not turn the listed presentation omissions into implemented UI features.
- No production code, Core message order, card data, Lua assets, or duel rules were changed during this UI review.

## Follow-up review of remaining message-matrix rows — 2026-11-27

The CI #605 artifact (card-coverage-manifest, artifact ID 15211598577, SHA-256 33a823aae42a135e3a3385f7d1616fc61010d1a1bf680cec84e0f27eacf31b5d) was downloaded and inspected after all 16 workflow stages passed.

### Matrix snapshot

The generated matrix still contains 94 protocol message types: 21 prompt cases, 55 duel-update cases, 12 answer branches, 2 session-result handlers, 2 other runtime references, 67 rows with test references, and 17 rows marked review_required.

The generated manifest is a static source-reference scan, not runtime completeness. Its 17 flagged rows include already-reviewed UI presentation omissions (AI_NAME, CARD_SELECTED, CHAINED, PLAYER_HINT, RANDOM_SELECTED, SHOW_HINT) and previously producer-searched constants (CREATE_RELATION, CUSTOM_MSG, RELEASE_RELATION, START, WAITING). These remain flagged because the generator measures explicit application runtime references; this is not a new finding that the earlier review was invalid.

### Additional pinned-Core producer check

Re-checked the remaining relevant constants against every top-level implementation unit at immutable revision edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef:

- MSG_TAG_SWAP is genuinely emitted twice by field.cpp (tag-player swap/next-player paths). The payload carries player ID, Main Deck size, Extra Deck size, Pendulum Extra count, hand size, optional reversed-deck top code, and replacement hand/Extra Deck card codes and positions. This is a real Core message, unlike the protocol-only constants below.
- MSG_REQUEST_DECK (8) has no producer call in the inspected implementation units.
- MSG_REFRESH_DECK (34) has no producer call in the inspected implementation units.

The current app matrix has no explicit runtime handler or test reference for TAG_SWAP. This is a concrete tag-duel protocol coverage gap if tag duels are intended to be supported; it is not evidence of a defect in the currently exercised standard two-player duel path. No tag-duel feature or product requirement was found in the branch source search, so no speculative adapter was added. A correct future implementation must reconcile all affected zones and hidden-information rules from the complete payload, not simply swap displayed deck counts.

REQUEST_DECK and REFRESH_DECK remain protocol constants without a producer in this pinned Core implementation. They do not justify speculative app handlers for this build.

### Updated disposition

- Keep TAG_SWAP explicitly tracked as a conditional feature gap: unsupported/unverified for tag-duel mode, not a blocker demonstrated in standard duels.
- Keep REQUEST_DECK and REFRESH_DECK classified as protocol constants without a producer in this pinned Core revision.
- Do not lower the generated matrix gate or relabel these rows as handled.
- No production code, Core, wrapper, assets, card data, or rules were changed.

### CI #605 artifact findings

The downloaded artifact confirms:
- OCGCore fuzz: 100/100 duels completed; 70,486 prompts and responses; zero unanswered or rejected responses; 70,586 field/chain snapshot checks; 7,111 UID MOVE identity checks with zero mismatches; 2,856,506 projected-card checks with zero field mismatches; zero chain snapshot mismatches. Nine open chain sessions occurred only after terminal WIN; none after other termination.
- CPU benchmark: 100/100 completed, 50/50 mirrored pairs valid, zero draws/rejections; Hard 81 wins and Normal 19. This remains a paired comparison of the current one-ply policies, not proof of strategic depth.
- Message matrix: 94 message types, 17 still marked for review for the reasons above.
- Card manifest: 3,208 unique records; 3,155 runtime catalog cards and 37 token records; 3,183 exact CDB passcode matches, 16 name-only matches, 9 missing CDB rows; 2,537 exact Lua scripts, 610 normal monsters and 36 tokens needing no per-card script; 11 Arabic passcode records missing Arabic text; 775 source image references but zero runtime art references and only 3 local image matches. External image resolver configuration is not proof of successful remote image retrieval or licensing.

The CI #605 run completed successfully on commit 68c9d81f42164b4031ce30c439f817cbd30264ae: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46025601333. The artifact does not close the remaining card-art, Arabic-text, or tag-duel coverage gaps.
## CI #606 artifact verification and card-data triage — 2026-11-27

[CI #606](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46026676423) completed with **success** on code commit `0aa98585a9e11c057d95874924d325edea07e5aa`. All 16 workflow stages passed, including the Phaser Deck-top browser regression and artifact generation/upload.

Artifact `15211524235` (`card-coverage-manifest`) was downloaded and inspected. SHA-256: `95e44daa7f8cc716ac099fa3078f218927012be27f9d62b7111456f47924da63`.

### CI evidence

- Unit tests, project self-check, OCGCore/integration, seeded fuzz, CPU benchmark, production build, Chromium E2E, card manifest, message matrix and artifact upload: all successful.
- Fuzz: 100/100 duels completed; 70,486 prompts and 70,486 submitted/accepted responses; zero unanswered/rejected responses; 70,586 field snapshots and chain snapshot checks; 7,111 UID MOVE identity checks with zero mismatch; 2,856,506 projected-card checks with zero field-state mismatch; zero chain snapshot mismatches.
- Nine chain sessions had no CHAIN_END, but every one was terminated by terminal WIN; zero such sessions followed other termination. The raw trace includes a terminal ordering where WIN can preempt the normal chain-end marker; do not “fix” this by changing Core message order or erasing duel history.
- CPU: 100/100 duels completed, 50/50 mirrored pairs valid, zero draws and rejected responses. Hard won 81, Normal 19. This compares the existing one-ply heuristic with/without judgement noise; it is not evidence of broad strategic competence.
- Phaser browser regression: 12/12 scenarios passed, no page errors. The test exercises the real Vite app and Phaser DuelScene with seeded projected Deck-top markers; it explicitly does not replace live Core traces for every Deck-top transition.

### Latest card-data classification

The generated manifest contains 3,208 records: 3,155 runtime catalog cards, 37 runtime token records and 16 source-only records. Bundle availability was confirmed (3,343 CDB rows, 2,683 Lua scripts).

- CDB: 3,183 exact passcode matches, 16 name-only candidate matches and 9 missing/unavailable rows.
- Lua: 2,537 exact passcode scripts; 610 normal monsters and 36 tokens are categorized as not requiring per-card scripts; 16 name-only candidates remain unverified. No exact-CDB row was flagged as missing its expected script.
- Arabic: 3,190 records have both Arabic name and text; 11 passcode-bearing records lack Arabic name/text; another 7 records lack a passcode and therefore cannot be assessed by passcode. The 11 passcode-bearing records are legacy catalog entries and a token/legacy mix, including Blue-Eyes White Dragon, Celtic Guardian, Dark Magician (two source IDs), Fireball Token, Flame Swordsman, Gaia The Fierce Knight, Launcher Spider, Pendulum Machine, Polymerization and Tiger Axe. Do not copy a translation between different passcodes solely because the English names match.
- The 9 missing CDB records are not a single undifferentiated runtime failure: 8 runtime-catalog records are explicitly excluded by the manifest as no_duel_data; the remaining record is source-only. Do not add fabricated CDB rows or Lua scripts to make the counts green.
- Images: 775 legacy source image references, zero runtime art references and 3 local filename matches. An external resolver is configured for 3,201 passcode-bearing records, but remote retrieval was not verified and licensing remains unverified. Configuration is not successful-image evidence.

### Interpretation and next gate

The manifest explicitly distinguishes legacy/source-only cards from playable runtime catalog entries and records excluded for lack of duel data. The 16 name-only CDB candidates are not exact passcode matches and must not be converted into aliases without per-record identity evidence; duplicate names can represent different printings/passcodes. Likewise, Arabic gaps and missing art are content/asset work, not justification to alter OCGCore rules.

The next safe work item is a source-level trace of the card-art pipeline from cardImagePasscode() through the Phaser/UI texture loader, including fallback behavior, cache/error handling and actual remote-fetch verification in a controlled CI test. Keep remote image licensing as a separate review. No production code, card data, Lua assets, Core behavior, rules or tests were changed for this artifact review.
## Card-art delivery path review — 2026-11-27

Followed the current branch's card image path from passcode resolution through the Phaser texture loader and menu card panel. This is a source-level review; no remote image fetch was claimed or performed by this review.

### Resolution and delivery path

- `src/data/cardImages.ts` resolves an image passcode in this order: an `ocg_` ID suffix, `CARD_PROVENANCE[id].passcode`, the legacy `YGO_CATALOG` passcode, then the small explicit `CARD_IMAGE_IDS` map. It normalizes the selected value to a decimal string. This is the actual runtime mechanism behind the manifest's external resolver availability; `CardDef.art` is not the source of the normal runtime art URL.
- `src/ui/animeCard.ts` defines `CARD_BASE` from `VITE_CARD_IMAGE_BASE`, defaulting to the wsrv.nl proxy for YGOPRODeck card images. `CROPPED_BASE` derives the cropped-art endpoint by replacing `/cards/` with `/cards_cropped/`. Anime-style cards paint the fetched art under local frames/icons; the three Egyptian God art images are local whole-card assets.
- `src/ui/cardLoader.ts` loads images on demand, sets `crossOrigin='anonymous'`, limits concurrent requests using device policy (2/3/6), times out after 8 seconds, resamples to 300×438, and stores Phaser canvas textures in a byte-bounded pinned LRU cache. A failed/timeout image resolves without a face texture; the card remains on its back. Visible card sprites request textures through `setCardTexture()`; the duel deliberately avoids prefetching both complete decks.
- `DuelScene` calls `setCardTexture()` for visible card sprites and its hologram path separately requests remote hologram PNGs. `CardPanel` also uses `setCardTexture()` for card detail display.

### What is tested, and what is not

- `tests/cards/cardImages.test.ts` verifies token-to-passcode mapping and that effect-created token definitions have image passcodes. It does not issue an HTTP request or prove image bytes are retrievable.
- `tests/engine/cardTextureCache.test.ts` exercises memory policy, pin counts and LRU eviction. It does not test browser Image loading, remote CORS, timeout behavior, stale scene callbacks or fallback rendering.
- The current 12-scenario Phaser Deck-top browser regression tests hidden-card visibility and texture selection with seeded projection markers. It is not a remote card-art download test.
- No dedicated `cardLoader` browser/integration test was found in the branch test tree. The manifest's `external_image_resolver_configured` count therefore remains configuration evidence, not successful retrieval coverage.

### Risk classification and next gate

No demonstrated bug was found in the passcode resolver, on-demand loading strategy or pinned cache from this source review. The confirmed gap is evidence/observability: remote image retrieval, proxy availability, CORS, 404/timeout behavior and licensing are not covered by the current tests. The loader intentionally degrades to a card back on failure, but does not expose a typed failure result to the caller; retry depends on a later call to `setCardTexture()` rather than a dedicated retry policy.

Next safe implementation gate: add focused tests for the loader lifecycle (success, error, timeout, concurrent de-duplication, stale/destroyed Phaser image, cache pin release and retry trigger) without treating fake Image objects as proof of internet integration; then add a separately labelled, bounded real-network smoke check for a small known public card image, recording status, content type, dimensions and CORS behavior. Keep that smoke separate from deterministic core CI if the external provider's availability is not a product-controlled dependency. Do not bulk-download or vendor artwork until source/licensing terms are reviewed.

## Supplemental UI review — HAND_RES, DAMAGE_STEP_START and terminal markers

A final pass compared the flagged protocol rows with the current `OcgDuel.update()`, the typed `UIEvent` union and the `DuelScene.onDuelEvent()` dispatcher.

### HAND_RES — decoded, but no result presentation

- The real-WASM Transmission Gear fixture reaches the live Damage Step, receives two `ROCK_PAPER_SCISSORS` prompts per round, then receives one `HAND_RES` message containing two valid choices (values 1–3).
- `choices.ts` has a prompt adapter for `ROCK_PAPER_SCISSORS`, but `OcgDuel.update()` has no `HAND_RES` case and `UIEvent` has no RPS-result event. The selected choices therefore do not currently produce a result banner/highlight in the duel UI.
- This is a presentation omission only. Core already resolves the effect; do not calculate the winner again in the UI or use the result to change game state. If product UX wants the reveal, add a typed presentation-only event carrying the two selections and test exact message order plus spectator/backlog behavior.

### DAMAGE_STEP_START — no separate event, authoritative batch sync

- The marker itself has no payload and is not converted to a `UIEvent`.
- The duel runner consumes the ordered message batch, then synchronizes the authoritative Core snapshot before the next player decision. Existing real-WASM traces verify post-marker chain windows for Honest, Rush Recklessly and Shrink.
- This supports the current field-state refresh path for the tested windows. It does not prove a dedicated damage-step animation or cover every card/effect window. Do not add a speculative event unless a trace demonstrates stale state or missing user feedback.

### MATCH_KILL — terminal result remains WIN-driven

- The Core emits `MATCH_KILL` before terminal `WIN` in the existing real-WASM regression. The app does not create a separate match-series event from `MATCH_KILL`; the duel result is emitted from the terminal session result.
- This is correct for the currently configured single-duel flow. The message's reason-card code could support future match-series UI, but adding best-of semantics without a match controller would be incorrect.

### Updated presentation decision inventory

The flagged rows with a meaningful product/UI decision are now explicit:
- `AI_NAME`: decide whether Lua-provided CPU naming should override the configured opponent name.
- `SHOW_HINT`: decide whether script-provided hints need a transient popup.
- `PLAYER_HINT`: decide whether effect-provided player descriptions need a persistent add/remove hint surface.
- `CARD_SELECTED` and `RANDOM_SELECTED`: decide whether to add transient selection highlights; keep the payload location-only and never reveal facedown identities.
- `HAND_RES`: decide whether to display the two RPS selections after the real Core result.
- `CHAINED`: decide whether a separate chain-history commit marker is needed beyond the existing `CHAINING` activation and `CHAIN_SOLVED` resolution UI.
- `DAMAGE_STEP_START`: no separate state adapter currently justified by the tested post-batch sync, but a dedicated visual indicator remains a product choice.
- `TAG_SWAP`: implement only if a Tag/Relay duel mode becomes a supported product mode.

No runtime/UI behavior was changed in this supplemental review. No OCGCore message order, duel rules, card data or Lua assets were changed.

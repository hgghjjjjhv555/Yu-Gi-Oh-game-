# OCGCore message matrix — focused review of the 17 unreferenced types

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Reviewed application HEAD:** `c667c6f5076af5627c06a26b44cb712023ea11cb`  
**CI artifact:** #586, artifact `15204484871`  
**Pinned package:** `ocgcore-wasm@0.1.6`  
**Pinned wrapper source:** `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`  
**Pinned Core source:** `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`  
**Scope:** static source and parser review only; no production/runtime code changed.

## 1. Correct scope and count

The CI #586 artifact contains the generated `ocg-message-matrix.json`: 94 message types, 21 prompt cases, 55 duel update cases, 12 answer branches, 2 session-result handlers, 2 other runtime references, 66 with test references, and **17 `review_required`**.

`review_required` means the static scanner did not find an explicit runtime reference in the locations it scans. It is not a defect count and does not prove that a message can occur in the application's configured duel mode.

The exact 17 entries from the artifact are:

`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

**Correction:** `ROCK_PAPER_SCISSORS` is not in the 17 unresolved entries. It has a prompt adapter in `src/ocgcore/choices.ts` (`M.ROCK_PAPER_SCISSORS` → `R.ROCK_PAPER_SCISSORS`) and is therefore classified by the matrix as `prompt_adapter`.

## 2. Core writer and wrapper parser evidence

The pinned Core source and wrapper parser were inspected directly. These findings refine the static matrix but do not, by themselves, prove which messages occur in an ordinary duel.

| Message | Pinned Core source / wrapper evidence | Provisional status |
|---|---|---|
| `AI_NAME` | `libdebug.cpp` exposes `Debug.SetAIName` through `write_string_message<MSG_AI_NAME, 100>`; wrapper parser reads a length-prefixed name | Real Core writer; no UI adapter found. Determine whether shipped scripts invoke it and whether CPU naming should surface |
| `SHOW_HINT` | `libdebug.cpp` exposes `Debug.ShowHint` through `write_string_message<MSG_SHOW_HINT, 1024>`; parser reads a length-prefixed hint string | Real Core writer; no UI adapter found. Determine actual script use and intended display |
| `PLAYER_HINT` | `field.cpp` emits add/remove client hints for player-target effects with `EFFECT_FLAG_CLIENT_HINT`; payload includes player, hint operation and description | Real stateful hint lifecycle; omission may lose player-facing effect hints. Needs a real-WASM test and UI decision |
| `CARD_SELECTED` | `libduel.cpp` emits it from `Duel.HintSelection`; `processor.cpp` also emits it in an attack-selection path. Parser returns card locations | Real selection/highlight signal; inspect visibility and UI semantics before deciding no-op |
| `RANDOM_SELECTED` | `libgroup.cpp` emits it from `Group.RandomSelect` with player and selected card locations | Real random-selection signal; privacy/reveal behavior must be checked before projection |
| `CHAINED` | `processor.cpp` emits it with the chain count after the chain has been inserted; parser reads `chain_size` | Real chain lifecycle marker distinct from `CHAINING`; compare ordering and observable state before deciding it is redundant |
| `DAMAGE_STEP_START` | `processor.cpp` emits it at the start of the damage step; parser represents it as a no-payload marker | Real timing marker. Verify damage-step windows and UI state; do not assume hint timing fully replaces it |
| `HAND_RES` | `playerop.cpp` emits the two RPS values packed into one byte; parser unpacks them to `results` | Real result marker for the RPS processor; no explicit projection case |
| `MATCH_KILL` | `operations.cpp` emits it when direct battle damage from an effect with `EFFECT_MATCH_KILL` reduces LP to zero; payload is the reason card code | Real special win/match signal, not merely a generic match-controller marker. Potential behavior gap; inspect end/result semantics and relevant card coverage |
| `TAG_SWAP` | `field.cpp` emits it from tag swap/relay handling, including new deck/hand/Extra information | Real Core writer, but the app's `openDuel()` config uses `MODE_GOAT` and creates cards with `duelist: 0`; tag-duel support is not configured. Keep unsupported unless product scope changes |
| `REFRESH_DECK` | Pinned wrapper docs label it “Not used”; parser only returns the type tag | Wrapper-documented unused; no adapter needed unless pinned contract changes |
| `REQUEST_DECK` | Pinned wrapper docs mark it deprecated/not used; parser has no case for it | Wrapper-documented unused; no adapter needed unless pinned contract changes |
| `CREATE_RELATION` | Wrapper parser returns only the type tag. No writer site was found in the inspected pinned Core source files | Unresolved dormant/legacy candidate; do not call it unused until the full source reference scan is conclusive |
| `RELEASE_RELATION` | Wrapper parser returns only the type tag. No writer site was found in the inspected pinned Core source files | Unresolved dormant/legacy candidate; do not call it unused until the full source reference scan is conclusive |
| `CUSTOM_MSG` | Wrapper parser returns only the type tag. No writer site was found in the inspected pinned Core source files | Unresolved custom-extension candidate; inspect any custom Core/Lua producers before closure |
| `START` | Core API `OCG_StartDuel` enqueues `Processors::Startup`; no `MSG_START` writer was found in the inspected Core sources, and wrapper `readMessage()` has no START parser case | Likely legacy protocol entry; prove with raw first-batch trace before classifying as unreachable |
| `WAITING` | `OcgProcessResult.WAITING` is a process status. `session.advance()` handles that status and treats the last parsed player-bearing message as the prompt. Wrapper `readMessage()` has no WAITING parser case | Keep the process-status handling; do not mistake it for a projection message. Verify no separate WAITING message is emitted |

## 3. Important distinctions

1. **RPS is already a prompt adapter.** The Core exposes `Duel.RockPaperScissors` via the Lua API, and its processor emits `ROCK_PAPER_SCISSORS` and `HAND_RES`. The app's prompt adapter handles the former; `HAND_RES` is a result/notification message, not the prompt itself. The Core's ordinary `Processors::Startup` path draws opening hands and starts turn 0; it does not itself enqueue the RPS processor. A script-triggered RPS call remains possible and should be tested if such scripts are in scope.
2. **`WAITING` is overloaded terminology.** The app's control flow is driven by `OcgProcessResult.WAITING`; the wrapper's `OcgMessageType.WAITING` is a different enum member and is not parsed by the pinned `readMessage()` implementation.
3. **`MATCH_KILL` is not safely dismissible.** The pinned Core emits it for a direct battle-damage match-kill effect. It must be reviewed alongside `WIN` and the app's duel-end event before declaring such card behavior supported.
4. **Tag mode is a configuration boundary, not a global Core claim.** The app currently initializes GOAT mode with duelist index 0; that does not mean the Core's tag-swap message is unused in other modes.
5. **No source change is justified yet.** A real writer proves a message can be emitted by the Core, but not that every message needs a new UI event. Conversely, lack of an adapter case is not evidence that the message is harmless.

## 4. Required next evidence gate

1. Add or extend real-WASM fixtures for the supported-mode messages that can be induced deterministically: `CHAINED`, `DAMAGE_STEP_START`, `CARD_SELECTED`, `RANDOM_SELECTED`, `PLAYER_HINT`, `AI_NAME`, and `SHOW_HINT`. Use actual pinned Lua/Core producers, not a mock that fabricates a message.
2. Build a real `MATCH_KILL` fixture with the exact effect condition and assert the observed `MATCH_KILL`/LP/`WIN` ordering and final winner semantics.
3. Determine whether any loaded scripts call `Duel.RockPaperScissors`, `Debug.SetAIName`, `Debug.ShowHint`, or `Duel.HintSelection`; do not infer usage from API existence.
4. Establish by full pinned-source search and runtime traces whether `CREATE_RELATION`, `RELEASE_RELATION`, `CUSTOM_MSG`, `START`, and message-type `WAITING` can actually be emitted.
5. Add a mode invariant test for `TAG_SWAP` only if it can be proven through real Core initialization; do not create fake tag-mode coverage while the product does not configure tag duels.
6. Regenerate the matrix and run the full CI after any adapter or test changes. Keep every unproven item under review.

## 5. References inspected

- Application: `package.json`, `src/ocgcore/session.ts`, `src/ocgcore/duel.ts`, `src/ocgcore/choices.ts`, `scripts/ocgMessageMatrix.ts`.
- Wrapper: `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`, especially `src/messages.ts`, `src/type_message.ts`, and `src/responses.ts`.
- Core: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`, especially `libdebug.cpp`, `libduel.cpp`, `libgroup.cpp`, `operations.cpp`, `playerop.cpp`, `processor.cpp`, and `field.cpp`.
- CI #586 artifact: `ocg-message-matrix.json` and `ocg-message-matrix.md`.
- Pinned wrapper API docs: https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols


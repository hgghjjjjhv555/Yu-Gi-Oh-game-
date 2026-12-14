# TASK-005 — Review of all 15 OCGCore message-matrix flags

**Date:** 14 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Reviewed application HEAD:** `af8b0d9ba4ced90db1ad02a0100a3109658c31ed`  
**Pinned OCGCore WASM:** `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`  
**Pinned Core:** `baa3881d0bae48e9994f915f5c931be53c1ba8ef`

## Outcome

All 15 `review_required` flags were individually classified against the pinned Core writer, WASM parser, duel adapter, UI event model and available integration tests. **They are not 15 confirmed runtime defects.**

Two are covered indirectly; two are debug-only no-ops; seven are deprecated, process-layer or have no writer found in the reviewed pinned Core files; two belong to unsupported match-series/Tag modes; and two are actual player-feedback gaps (`HAND_RES` and `PLAYER_HINT`). The two gaps are tracked separately as `FND-010` / `TASK-013`. No production code changed during this review.

## Per-message disposition

| Message | Disposition | Evidence / scope | Follow-up |
|---|---|---|---|
| `AI_NAME` (163) | Intentional debug no-op | Core `libdebug.cpp` uses `Debug.SetAIName`; parser preserves the string. Test-only Lua fixture verifies the payload and absence of a fabricated UI event. | None for current player UX. |
| `CHAINED` (71) | Covered indirectly | Parser retains `chain_size`; tests compare marker count/size against `CHAINING`. Adapter chain projection is driven by `CHAINING` and explicit chain lifecycle messages. | No separate UI event required in current flow. |
| `CREATE_RELATION` (122) | No writer found in reviewed pinned Core paths | Parser type exists, but no writer was found in the reviewed files of the pinned Core revision. Target/equip state is reconstructed from target messages and `TARGET_CARD` / `EQUIP_CARD` queries. | Reopen only on a source-backed writer or reproduced relation regression. |
| `CUSTOM_MSG` (180) | No writer found in reviewed pinned Core paths | Wrapper exposes the message type, but no writer was found in the reviewed pinned Core files and no current application payload path was identified. | Reopen on a source-backed writer or runtime trace. |
| `DAMAGE_STEP_START` (113) | Covered indirectly | Core emits the marker; the current state machine and following Core prompts drive phase flow. Real-Core tests assert subsequent chain windows for the exercised scenarios. | No separate UI event demonstrated as necessary. |
| `HAND_RES` (133) | **UI feedback gap** | Pinned Core `playerop.cpp` writes the result of `Duel.RockPaperScissors`; the WASM parser decodes it. A live WASM/Core test invokes the API via a test-only Lua fixture and verifies result values/order. Adapter has no `HAND_RES` handler or UI event. This is not an injected Core message, but the fixture is not an original official-card-script scenario. | `TASK-013`: surface the RPS result for both players. |
| `MATCH_KILL` (170) | Not applicable to current match flow | Core has a real writer in `operations.cpp`; a test-only Lua effect makes pinned Core emit it before `WIN`. The app ends a single duel on `WIN` and has no best-of-match result manager. | Revisit if match-series scoring is implemented. |
| `PLAYER_HINT` (165) | **UI feedback gap** | Core `field.cpp` writes player-targeted add/remove hints, including player and 64-bit description. A real-Core test via test-only Lua fixture verifies both player ranges, add/remove, value width and ordering. Adapter/UI event model has no handler. This is a display gap, not proof of a rules-engine defect. | `TASK-013`: render targeted hints with correct player scope and removal lifecycle. |
| `REFRESH_DECK` (34) | Deprecated / not used | Pinned WASM type is explicitly marked deprecated/not used; no current writer was found in the reviewed paths. | None unless the pinned dependency changes. |
| `RELEASE_RELATION` (123) | No writer found in reviewed pinned Core paths | Parser type exists, but no writer was found in the reviewed files. Current target/equip relation state is reconstructed from active target messages and card-state query flags. | Reopen on a writer or regression trace. |
| `REQUEST_DECK` (8) | Deprecated / not used | Pinned WASM interface explicitly marks this message deprecated/not used; no current writer path was found. | None unless the pinned dependency changes. |
| `SHOW_HINT` (164) | Intentional debug no-op | Core `libdebug.cpp` implements `Debug.ShowHint`; parser preserves its text. Test-only Lua fixture verifies exact text/order and confirms no fabricated UI event. | None for debug-only behavior. |
| `START` (4) | No writer found in reviewed pinned Core paths | Wrapper interface is declared, but no writer was found in the reviewed pinned Core files and no current application flow consumes it. | Reopen on a source-backed writer. |
| `TAG_SWAP` (161) | Not applicable to current duel mode | Pinned Core has a Tag-mode writer and the parser can decode partner deck/extra/hand state. The app creates ordinary two-player duels and currently uses `MODE_GOAT`; it has no Tag partner/slot state. | Revisit only if Tag Duel mode is implemented. |
| `WAITING` (3) | Process result, not a message | In the pinned WASM API, `OcgProcessResult.WAITING` is the return value of `duelProcess`, not a message for the duel parser. `src/ocgcore/session.ts` consumes it while awaiting a response. | Already handled at process/session layer. |

## Test evidence and qualifications

The following tests exercise the actual pinned WASM/Core writers, but use test-only Lua overrides to invoke the relevant APIs/effects. They do **not** manually inject fake Core messages, but they are not original official-card-script gameplay proofs:

- `HAND_RES`: `tests/integration/ocgcore-runtime-gaps.test.ts` around lines 696–745; calls real `Duel.RockPaperScissors` in a live Damage Step and checks result payload/order.
- `PLAYER_HINT`: same file around lines 4590–4665; checks add/remove, both player ranges and the 64-bit description.
- `MATCH_KILL`: same file around lines 4668–4756; test-only effect reaches the real pinned Core writer before `WIN`.
- `AI_NAME` / `SHOW_HINT`: same file around lines 5463–5538; debug APIs emit actual messages with exact strings and the adapter intentionally emits no player-facing event.
- `CHAINED`: tests align marker count and `chain_size` with `CHAINING`.
- `DAMAGE_STEP_START`: live tests assert subsequent Core chain windows and available responses.

Pinned references:
- [WASM message interfaces](https://github.com/n1xx1/ocgcore-wasm/blob/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1/src/type_message.ts)
- [WASM process result / modes](https://github.com/n1xx1/ocgcore-wasm/blob/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1/src/type_core.ts)
- [Core PLAYER_HINT writer](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp#L1335-L1402)
- [Core HAND_RES writer](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp#L1151)
- [Core MATCH_KILL writer](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L609)
- [Core DAMAGE_STEP_START writer](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L2296)
- [Core CHAINED writer](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L3893)
- [Core AI_NAME / SHOW_HINT writers](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libdebug.cpp#L212-L213)
- [Core TAG_SWAP writer](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp#L1164-L1224)
- [Application adapter](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/af8b0d9ba4ced90db1ad02a0100a3109658c31ed/src/ocgcore/duel.ts)
- [Duel UI event model](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/af8b0d9ba4ced90db1ad02a0100a3109658c31ed/src/engine/duel.ts)

**Scope limit:** “No writer found” applies only to the reviewed files of the exact pinned Core revision; it is not a claim about every fork or future version. Tag Duel and match-series behavior are outside current app support. No adapter, UI, Core, Lua, CDB or WASM production change was made.

## Follow-up

- `TASK-005` is DONE within the reviewed pinned-source/current-mode scope.
- `FND-004` is resolved within that scope; the 15 flags are not 15 confirmed runtime defects.
- The two actionable UI gaps are tracked separately as `FND-010` / `TASK-013`: expose `HAND_RES` RPS outcomes and `PLAYER_HINT` add/remove state without leaking player-scoped hints.
- Continue `TASK-003` SELECT_SUM source-backed coverage and `TASK-008` network trust review. Reopen a protocol flag only with a new pinned writer, reproducible trace or user-visible regression.

# Phase 80 — OCGCore selection-event projection boundary

Date: 2026-11-27

## Scope

Review the first proposed presentation group: `CARD_SELECTED` and `RANDOM_SELECTED`. This phase is deliberately limited to the adapter boundary between pinned OCGCore messages, the app's projected `Card` objects, and Phaser presentation. It does not change Core rules, Lua, message ordering, or card data.

## Source evidence at the reviewed branch head

Reviewed:
- `src/ocgcore/duel.ts`: `update(message)`, `lookup(loc)`, `sync()`, and the `run()` message-batch loop.
- `src/engine/duel.ts`: `UIEvent` union.
- `src/scenes/DuelScene.ts`: `onDuelEvent()` and spectator backlog fast-forward.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: real-WASM fixtures for `CARD_SELECTED` and `RANDOM_SELECTED`.

The existing real-WASM tests establish:
- `CARD_SELECTED` contains only controller/location/sequence/position; no passcode is supplied, including for a facedown opponent card.
- `RANDOM_SELECTED` preserves the recipient player and selected location; a facedown opponent card has no passcode in the message.
- Both notifications occur during chain resolution, after `CHAINED` and before `CHAIN_SOLVED`.
- The attack-processor `CARD_SELECTED` marker occurs before the defending player's `SELECT_CARD` prompt.

## Critical lifecycle finding

The current runner processes each `next.messages` item by awaiting `update(message)`, then calls `sync()` only after the entire message batch has been consumed. Therefore a presentation event emitted directly from `update(CARD_SELECTED/RANDOM_SELECTED)` cannot safely assume the current app-side `Card` objects already reflect all preceding Core messages in that same batch.

Resolving the notification to `Card` objects inside `update()` via `lookup()` risks binding a location to a stale projected card if an earlier message in the batch moved/reordered cards. Resolving by passcode is prohibited: these messages intentionally omit passcodes and must not reveal hidden identities.

## Safe adapter contract

Any future selection presentation must:
1. Preserve the raw location tuple (controller, location, sequence, position) and the `RANDOM_SELECTED.player` recipient as opaque event data; never infer a card identity from a passcode.
2. Resolve locations against the post-batch authoritative projection, not against the partially updated pre-`sync()` arrays.
3. Preserve Core message ordering relative to `CHAINED`, `CHAIN_SOLVED`, and subsequent prompts. A deferred visual must not reorder or delay duel decisions.
4. Be presentation-only: no prompt response, card movement, target selection, or rules state may be changed by the highlight.
5. Clear on the next relevant selection marker, location change, chain completion, terminal WIN, scene teardown, and spectator fast-forward/backlog reconciliation.
6. Render only a location/slot highlight. It must not show a face, name, passcode, tooltip, or card-detail panel for a facedown/unknown card.
7. Include tests for same-batch MOVE/reorder preceding a selection marker, duplicate passcodes, missing/empty locations, cross-controller slots, hidden cards, stale highlight clearing, scene teardown, and spectator backlog.

## Decision

Do not add a naive `Card[]` UI event in this phase. The current event callback is awaited inside the per-message loop, before batch synchronization; a naive lookup would introduce a stale-projection hazard. The correct next implementation must introduce a narrowly scoped post-sync presentation queue or a location-based scene overlay that resolves against the refreshed board, with tests proving message-order preservation. The current branch has no established product requirement for selection animation duration/style, so no arbitrary visual duration is introduced here.

## Verification boundary

This is a source-level lifecycle review backed by the existing real-WASM message fixtures. It is not a new runtime test and does not claim a selection highlight has been implemented. No production code, OCGCore message order, card data, Lua assets, duel rules, or existing tests were changed.

# Phase 81 — post-sync OCGCore selection event queue

Date: 2026-11-27

## Scope

Implement the adapter lifecycle for `CARD_SELECTED` and `RANDOM_SELECTED`. This phase adds no highlight, animation, tooltip, card face, or other visual behavior. It does not modify Core, Lua card data, duel rules, prompt responses, or Core message ordering.

## Implementation

- `OcgDuel.update()` captures only the recipient (for `RANDOM_SELECTED`) and opaque controller/location/sequence tuples.
- Once a selection marker is queued, later UI events in the same Core batch are buffered in their original order. This includes `CHAIN_SOLVED` presentation and log/movement notifications, so the post-sync selection event cannot appear after a later Core marker.
- `run()` calls `sync()`, refreshes the projected board, then flushes the buffered events before it asks the next prompt.
- Locations are resolved only against the synchronized projection. The emitted event contains only projected UID, controller, zone, and sequence; it contains no passcode, name, CardDef, or Card object.
- If a later message in the same batch can change location identity/order (MOVE, REMOVE_CARDS, SWAP, pile/field shuffle, deck reversal, draw, or field reload), earlier pending selection markers are invalidated and a clear event is queued. This fails closed rather than highlighting a different card after a reorder.
- The adapter tracks whether a selection presentation is active across batches. A later MOVE/reorder clears it; a later selection replaces it; CHAIN_END, terminal WIN, and duel teardown clear it. When the clear belongs to the same batch, it is queued after the marker to preserve Core chronology.
- Scene handling deliberately ignores both new event types for now. Visual behavior is deferred to a later phase.

## Real-WASM integration coverage added

1. A real custom Lua effect sends a facedown Spell/Trap card to the Graveyard, then calls `Duel.HintSelection`. The adapter test expects the marker to resolve to the post-sync Graveyard slot, proving MOVE-before-selection handling.
2. The same test runs with `revealAll` enabled and verifies that the UI event still contains only UID/location metadata, never identity.
3. A real `Group:RandomSelect` effect selects a facedown card. The adapter test checks the recipient and location-only event shape under `revealAll`.
4. A real `Duel.HintSelection` followed by `Duel.ShuffleHand` in the same Core batch must invalidate the old slot marker and emit a clear event rather than highlighting a potentially different card.
5. Event assertions check that the selection event precedes the later `CHAIN_SOLVED` presentation and that chain completion clears it.

## Verification status

The integration tests and full quality-gate workflow have been committed to the audit branch. GitHub Actions verification is pending; no local execution is claimed. A successful workflow is required before accepting this phase.

## Boundaries

- No visual effect is enabled.
- No hidden card identity is added to a UI event, including spectator/reveal-all mode.
- No OCGCore message is reordered or delayed inside the Core session; only UI event delivery after a selection marker is buffered until the existing post-batch sync boundary.
- No merge to `main`, deployment, or production service change.

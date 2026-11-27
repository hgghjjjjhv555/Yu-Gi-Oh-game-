# Phase 82 — SHUFFLE_SET_CARD selection-location invalidation

Date: 2026-11-27

## Scope

Add a real-OCGCore-WASM regression for a closed Spell/Trap card selection followed by `SHUFFLE_SET_CARD` in the same message batch. The assertion is that the old location marker is invalidated after the set-card pile is shuffled. No visual behavior, rules, card data, or upstream Lua scripts are changed.

## Fixture and behavior

- The fixture attaches a small test-only Lua effect to Battle Ox.
- The effect obtains the opponent's actual set-card group with `Duel.GetFieldGroup(1-tp, LOCATION_SZONE, 0)`, issues `Duel.HintSelection` for the effect card and one closed card, then passes that real Group to `Duel.ShuffleSetCard`.
- The opponent has two set Traps so the operation is a meaningful set-card shuffle.
- The test uses the real pinned OCGCore WASM runtime and CDB/Lua bundle, not a mocked message emitter.
- It verifies that Core emitted both `CARD_SELECTED` and `SHUFFLE_SET_CARD`, that no stale `selection` UI event survives the shuffle, that `selectionClear` is emitted, and that no prompt response was rejected.

## Type correction found by full build

The first corrected fixture run passed unit tests, self-check, OCGCore integration, fuzz, and CPU benchmark, but the production build exposed a real type mismatch: `CARD_SELECTED` / `RANDOM_SELECTED` carry `OcgLocPos[]`, not `OcgCardLoc[]`. The deferred queue needs only controller/location/sequence and must not depend on a card code. The queue input was corrected to `readonly OcgLocPos[]`; this is more precise and preserves the location-only privacy boundary. No casts or compiler suppressions were added.

## Verification

- [CI #46066573994](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46066573994) succeeded completely on branch head `35ef5db5128529286b25a68bf4830e6a3d4930ac`.
- Successful workflow steps: dependency install, pinned OCGCore preparation, unit tests, project self-check, OCGCore/duel integration tests (including this regression), seeded prompt/response fuzz, CPU benchmark, production build, Chromium install, Phaser Deck-top browser regression, real Phaser card-image loader browser regression, card coverage manifest, OCGCore message matrix, and artifact upload.
- Earlier failed runs are retained as evidence of the fixture API mistake and subsequent type mismatch; the final successful run is the acceptance evidence.

## Boundaries

- No changes to OCGCore WASM, official card Lua scripts, card data, game rules, or engine message ordering.
- The custom Lua script exists only inside the integration test fixture.
- No UI highlight is enabled; selection presentation remains intentionally deferred.
- No merge to `main`, deployment, or production service changes.

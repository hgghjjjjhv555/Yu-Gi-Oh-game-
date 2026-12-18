# Phase 83 — late spectator replay after SHUFFLE_SET_CARD

Date: 2026-11-27

## Scope

Verify that a spectator joining after the host has completed a duel replays the historical decision stream through a second real OCGCore WASM instance, without reviving a stale location-only selection marker for a facedown Spell/Trap card after `SHUFFLE_SET_CARD`.

This is a replay/event-lifecycle regression only. It does not add UI highlights, change duel rules, modify Core message ordering, or change the production spectator protocol.

## Test path

Added an integration test to `tests/integration/ocgcore-runtime-gaps.test.ts`:

`a late spectator replays the real OCGCore set-card shuffle without reviving stale closed-card selections`

- The host duel runs with the pinned real OCGCore WASM and the normal CDB/Lua bundle.
- A test-only Lua effect attached to Battle Ox obtains the opponent's two facedown Trap cards as an actual Group, issues `Duel.HintSelection`, then invokes `Duel.ShuffleSetCard(hidden_group)`.
- The test records the host's ordered prompt/response decisions using the existing prompt fingerprint path.
- It verifies that the host Core emits both `CARD_SELECTED` and `SHUFFLE_SET_CARD`, but the UI event stream contains no stale `selection` event and does contain `selectionClear`.
- A `SpectatorNetwork` receives the completed historical decision sequence before the spectator starts, exercising the late-join backlog path rather than live event forwarding.
- A second `OcgDuel` runs the same pinned WASM/Core session as spectator, replays the buffered decisions, and independently emits the same Core message types.
- The spectator runs with `revealAll` enabled as a stronger privacy boundary check: no stale closed-card selection event is emitted, the clear event is preserved, all backlog packets are consumed, and no prompt response is rejected.

## Verification

- [CI #653](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46068350305) completed with conclusion `success` on commit `f59b487930ff7f5bdd33d7ec57c3133bb794f68e`.
- Every required workflow step succeeded: locked dependency installation, pinned OCGCore preparation, unit tests, project self-check, OCGCore/duel integration tests (including the late-spectator regression), seeded prompt/response fuzz, CPU benchmark, production build, Playwright/Chromium installation, Phaser Deck-top browser regression, real Phaser card-image loader browser regression, card/script/image/Arabic manifest, OCGCore message/prompt matrix, and artifact upload.
- The integration and all subsequent workflow gates passed after the new test was added. This confirms the current late-join replay path for this deterministic closed-card shuffle scenario; it is not a blanket certification of every replay, network, or spectator scenario.

## Boundaries and remaining coverage

- No Core/WASM binaries, official Lua scripts, card data, game rules, or production spectator/network behavior were changed.
- The Lua effect is test-fixture-only.
- No selection visuals are enabled.
- This test covers a complete decision-history backlog delivered before spectator startup. It does not yet prove packet loss/reordering/reconnect behavior, mid-duel joining while a chain is active, or long-running backlog memory bounds.
- No merge to `main`, deployment, or production service changes.

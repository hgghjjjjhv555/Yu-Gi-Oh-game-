# TASK-013 — OCGCore player feedback events

**Date:** 16 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Implementation base:** `8819587352daa9a07df9adf49ca1bfc5d3f030a4`

## Confirmed gap

The pinned OCGCore adapter decoded and consumed `HAND_RES` and `PLAYER_HINT` but did not publish either to the duel UI event stream. Existing integration tests already exercised the pinned WASM/Core writers: Transmission Gear reaches the real `Duel.RockPaperScissors` call during the Damage Step; a test-only Lua effect reaches the real `PLAYER_HINT` add/remove writer. These tests do not inject fabricated Core messages. The PLAYER_HINT fixture is an API/wire-contract fixture, not an official-card scenario.

The title-screen first-player RPS picker is a separate flow and was not the missing path. The gap concerned RPS results generated during card effects in an active duel. The passing RPS integration scenario uses a test-only Lua fixture in a CDB-backed card slot to call the real pinned Core API; it is not proof of the official Transmission Gear script path.

## Changes

- `src/engine/duel.ts`: added typed `rpsResult` and `playerHint` UI events.
- `src/ocgcore/duel.ts`: maps each actual `HAND_RES` pair into the two duel sides; maps PLAYER_HINT ADD (6) / REMOVE (7), target side, full BigInt description ID and optional localized description text.
- `src/scenes/DuelScene.ts`: displays the RPS result from the local player's perspective; displays player hints only to the addressed local side and only when a description can be resolved.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: extends the existing real-Core Transmission Gear and PLAYER_HINT fixtures to assert adapter-to-UI event propagation, side mapping, both RPS choices, 64-bit description preservation and add/remove lifecycle.

No OCGCore rules, official Lua scripts, CDB, WASM, networking or AI behavior was changed.

## Validation status

**PASS — final exact HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`.**

- [CI #1287](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49649678822) passed the implementation commit `2bae2a0f318ddaa728f58ff8ac5b4270ae2f6e9e`; [CI #1289](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49651173787) reran the full gate on the final documentation checkpoint `65399d34f31bab5f7ef5d268de26edc30d6fd8f6` and also passed. Unit suite: 873 passed, 0 failed. OCGCore integration: 192 passed, 3 skipped, 0 failed (195 total). The live-Core Transmission Gear RPS fixture and PLAYER_HINT add/remove fixture both passed with adapter-to-UI event assertions.
- Real-Core fuzz: 100/100 duels completed; 71,639 accepted responses; 0 rejected responses, 0 unanswered prompts, and 0 UID/move identity, field-state or chain-snapshot mismatches.
- CPU benchmark, production bundle, Phaser Deck-top, DeckEditor desktop/mobile, app routes/settings/duel, DeckEditor import/export/delete, real card-image loader, and local Worker Relay/Trystero/PrivateRoom/Lockstep browser integration all passed. Card/script/image/Arabic coverage manifest and OCGCore message matrix were generated and uploaded; card coverage artifact #16932293397.
- [Diagnostic #322](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49649678808) passed 5/5 focused pinned-Core SELECT_SUM diagnostics on the implementation commit; [Diagnostic #324](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49651173648) repeated the 5/5 result on final exact HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`. Both diagnostic WASM variants built. The permutation trace, official Ferret Flames opponent-side SELECT_SUM, and official Ritual Raven packed-alternative scenario passed. Diagnostic artifact #16932497586. These results do not prove a non-empty mandatory official SELECT_SUM caller or universal parity.
- Project Control and source-change classification passed in CI #1289. The final full CI and diagnostic both tested exact HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`.

The two first attempts on intermediate commits were not accepted as validation: #1285 exposed missing locale keys; #1286 exposed a duplicate test-local variable. Both were corrected before the passing exact-HEAD runs.
## Scope and limitations

- RPS result values are shown only when Core provides the valid two-player tuple (1–3).
- PLAYER_HINT is routed by target player; unresolved description IDs are preserved in the event but not rendered as meaningless numeric text.
- The current UI uses a short banner for add/remove feedback. It does not create a persistent status panel for long-lived player hints; if a real official-card scenario demonstrates that such hints must remain visible for their full duration, that is a separate UI enhancement.
- CI compiled and exercised the adapter events, and the general browser acceptance passed, but there is not yet a dedicated browser screenshot/assertion that runs the RPS or PLAYER_HINT effect through the Phaser scene. Treat the Core-to-UI event contract as proven and the dedicated visual presentation as not yet independently browser-verified.
- The test-only PLAYER_HINT script proves the pinned Core message contract and event lifecycle, not that a specific official card currently uses this API. The test description ID (91001) is intentionally unresolved, so the test asserts event preservation rather than visible translated text.
- No merge, deployment, main-branch update, or APK/offline-readiness claim is implied.

## Next

Keep TASK-013 implementation evidence recorded. Add a dedicated real-Core-to-Phaser browser scenario if the UI presentation needs end-to-end visual proof. The project-control task registry still says OPEN; do not hand-edit it without running the project-control generator and validating all generated views. Continue with TASK-008 independent-NAT/public-relay evidence and TASK-003 zero-contribution/pointer-order preflight.

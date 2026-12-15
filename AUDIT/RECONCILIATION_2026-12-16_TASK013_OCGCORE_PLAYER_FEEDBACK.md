# TASK-013 — OCGCore player feedback events

**Date:** 16 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Implementation base:** `8819587352daa9a07df9adf49ca1bfc5d3f030a4`

## Confirmed gap

The pinned OCGCore adapter decoded and consumed `HAND_RES` and `PLAYER_HINT` but did not publish either to the duel UI event stream. Existing integration tests already exercised the pinned WASM/Core writers: Transmission Gear reaches the real `Duel.RockPaperScissors` call during the Damage Step; a test-only Lua effect reaches the real `PLAYER_HINT` add/remove writer. These tests do not inject fabricated Core messages. The PLAYER_HINT fixture is an API/wire-contract fixture, not an official-card scenario.

The title-screen first-player RPS picker is a separate flow and was not the missing path. The gap concerned RPS results generated during card effects in an active duel.

## Changes

- `src/engine/duel.ts`: added typed `rpsResult` and `playerHint` UI events.
- `src/ocgcore/duel.ts`: maps each actual `HAND_RES` pair into the two duel sides; maps PLAYER_HINT ADD (6) / REMOVE (7), target side, full BigInt description ID and optional localized description text.
- `src/scenes/DuelScene.ts`: displays the RPS result from the local player's perspective; displays player hints only to the addressed local side and only when a description can be resolved.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: extends the existing real-Core Transmission Gear and PLAYER_HINT fixtures to assert adapter-to-UI event propagation, side mapping, both RPS choices, 64-bit description preservation and add/remove lifecycle.

No OCGCore rules, official Lua scripts, CDB, WASM, networking or AI behavior was changed.

## Validation status

**PENDING at report creation.** The implementation and assertions must pass the full CI on the final exact HEAD before TASK-013 can be called complete. A run started on an earlier intermediate commit and was superseded by a test-scope correction; it is not accepted as final validation.

## Scope and limitations

- RPS result values are shown only when Core provides the valid two-player tuple (1–3).
- PLAYER_HINT is routed by target player; unresolved description IDs are preserved in the event but not rendered as meaningless numeric text.
- The current UI uses a short banner for add/remove feedback. It does not create a persistent status panel for long-lived player hints; if a real official-card scenario demonstrates that such hints must remain visible for their full duration, that is a separate UI enhancement.
- The test-only PLAYER_HINT script proves the pinned Core message contract and event lifecycle, not that a specific official card currently uses this API.
- No merge, deployment, main-branch update, or APK/offline-readiness claim is implied.

## Next

Run the full Node 24 quality gate and focused diagnostics on the final HEAD. Inspect browser logs and integration results, fix only reproduced issues, then update the task registry/handoff after validation.

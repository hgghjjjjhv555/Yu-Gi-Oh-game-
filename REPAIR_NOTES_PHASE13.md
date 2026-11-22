# YGODuelOrigins — incremental repair notes (Phase 13)

This phase continues from the separate Phase 12 repair archive. The originally uploaded project archive remains unchanged.

## Confirmed interaction defects addressed

- A long-press on a board card on portrait layouts could open a card-details action menu while OCGCore was waiting for a card/target selection. The menu is drawn above the board and can obstruct the active prompt. Long-press details are now suppressed while a field selection, target prompt, modal dialog, or non-main prompt is active.
- Long-press state was a single scene-wide boolean. When a press ended outside the originating card, the flag could remain and consume the next card tap. The state is now associated with the pointer id and cleared on its matching release, including release outside.
- Board cards were registered as draggable unconditionally. They are now draggable only during the main action prompt and only when the card has a legal drag action (hand action or monster attack). Phaser 3.90 documents `setDraggable(gameObject, false)` as the supported way to remove drag behavior.
- Board cards, field-zone selection tiles, prompt card images, summon-position images, RPS choices, pile-zone hit areas, Graveyard/banished/Extra Deck card images, and modal backdrops now require a matching pointer-down before accepting pointer-up. This avoids treating a release that began on a different control as a click.
- The shared button component tracks the pointer that pressed it. It only activates on a matching release; a touch release up to 20 screen pixels outside the hit area is accepted, while larger movement is treated as a drag/scroll rather than a click.
- The small-drift fallback for board and prompt cards is registered through the Scene InputPlugin's global `pointerup` / `pointerupoutside` events, and its listeners are removed when the originating card image is destroyed. It is intentionally restricted to one-card field selection; multi-card selections remain deliberate.
- Phase buttons could look enabled while a non-main prompt was waiting, even though `clickPhase` rejects input outside the Main Phase action prompt. They are now enabled only for phase transitions present in the active legal-action list; the current phase remains a visual status indicator rather than a no-op button.
- A board-zone tap could open a pile (or the Deck's surrender action) while a field-target selector was active, placing a new overlay above the cards the user needed to select. Pile opening and pile-zone actions are now blocked while a field selection or attack-target selection is active.
- The generic paged-list backdrop now also requires a matching pointer-down before dismissing, avoiding a pointer release that began on a child control from closing the picker.

## Prompt-flow audit performed

- `DuelScene.handlePrompt` has explicit UI routes for main actions, chains, card selection, yes/no prompts, announcements, summon positions, zone selection, options, and attack replay.
- `OcgDuel.answer` routes `SELECT_CARD`, `SELECT_TRIBUTE`, and `SELECT_SUM` to the card selector; `SELECT_UNSELECT_CARD` is split between on-field selection and off-field card picking (including Deck/Hand/Graveyard); `SELECT_POSITION` and `SELECT_DISFIELD` have their own selectors.
- For off-field `SELECT_UNSELECT_CARD`, the UI may display the already-selected group first, but the adapter maps the chosen card back to its original OCGCore index. This mapping was inspected in source; it has not been exercised against the prepared WASM runtime in this environment.
- Phase 12 added an OCGCore integration regression for Raigeki followed by Monster Reborn selecting Battle Ox from the Graveyard. It remains unexecuted here; it is not claimed as a passing test.

## Files changed in this phase

- `src/scenes/DuelScene.ts`
- `src/ui/theme.ts`

## Checks performed

- `node --experimental-strip-types --check src/scenes/DuelScene.ts` — passed.
- `node --experimental-strip-types --check src/ui/theme.ts` — passed.
- `node --check worker/accounts.js` — passed (Phase 12 account validation fix retained).
- Direct Node + SQLite smoke exercise of `worker/accounts.js` — passed in Phase 12: a mutually agreed win/loss was counted once, and inherited/non-string result values were rejected.
- Phaser 3.90 API documentation was checked for `InputPlugin.setDraggable(gameObject, value)` and scene/global pointer input events.
- Source inspection traced the OCGCore prompt and response mapping for the selection message types listed above.

## Checks not completed

- The full project test suite/build were not completed. This runtime has Node 22.16.0, but the project declares Node 24.x, and `node_modules` is absent.
- The direct attempt to run the TypeScript account test with Node's built-in type stripping stopped at an extensionless ESM import (`src/multiplayer/profile`); it did not execute the test assertions. The project's intended runner is `tsx`, which is not installed here.
- The OCGCore Graveyard integration regression from Phase 12 remains unexecuted: dependencies and the prepared OCGCore WASM/data bundle are not available in this work environment.
- No real-device Android/WebView test, browser touch test, duel-effect matrix test, online connection test, or performance profile was run. These edits improve identified input-state conflicts but do not prove that every card effect or every control now works.

## Remaining work

1. Run Node 24 install, type-check, all tests, OCGCore preparation/tests, and production build in a suitable environment.
2. Add automated Phaser interaction tests or a controlled browser harness for card pickers, chain prompts, position prompts, zone prompts, multi-select, cancel/finish, paging, rapid taps, long presses, and touch drift.
3. Test representative OCG effects that choose from Graveyard, banished zone, hand, Deck, Extra Deck, and field; then expand coverage by prompt type and card catalog.
4. Add clearer stuck-prompt diagnostics (without auto-answering a live duel prompt) and verify cancellation/scene shutdown resolves pending prompts exactly once.
5. Continue the planned JSON account/deck backup, offline solo-vs-CPU packaging, deck editor redesign, home/screen redesign, and measured low-end-device performance work. Those features are not implemented in this phase.

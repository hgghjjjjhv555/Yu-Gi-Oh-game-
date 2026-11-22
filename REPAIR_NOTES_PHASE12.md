# YGODuelOrigins — incremental repair notes (Phase 12)

This is a separate working copy. The uploaded source archive was not modified.

## Changes in this phase

- `src/scenes/DuelScene.ts`
  - A field-target selection closes a previously open pile/menu/dialog and clears stale field-selection UI before drawing the new target prompt. This prevents an older high-depth overlay from intercepting taps on selectable field cards.
  - A graveyard/deck/hand card selection now also clears a stale pile/menu layer and any stale field-selection layer before drawing the picker.
  - Single-card selections accept a short touch release just outside the card hit area, while preserving the ordinary pointer-up path. The same limited fallback is available for single-card field targets. Multi-card selection deliberately does not use this fallback.
- `tests/integration/ocgcore.test.ts`
  - Added an OCGCore adapter regression scenario that clears opposing monsters with Raigeki, activates Monster Reborn, chooses a specific monster from the Graveyard, and verifies that the chosen card is revived.
- `worker/accounts.js`
  - Match results are now restricted to own string keys in the supported result map. Prototype-inherited values such as `constructor` and `toString` are rejected before database access.
- `tests/engine/accounts.test.ts`
  - Added cases for inherited object-property names and non-string results.

## Checks performed in this environment

- `node --check worker/accounts.js` — passed.
- `node --check worker/relay.js` — passed.
- Node's TypeScript syntax-only checks (`node --experimental-strip-types --check`) for `src/scenes/DuelScene.ts` and `src/ui/theme.ts` — passed.
- A direct Node + SQLite exercise of the account reporting path — passed: a normal matched win/loss counted once, while inherited/non-string result values were rejected without creating report rows.

## Checks not completed

- The full npm test suite and production build were not run: this work environment has Node 22.16.0, while the project declares Node 24.x, and the working copy has no installed `node_modules`. The generated OCGCore runtime bundle is also prepared by the project's setup script and is not present in the checked-in assets directory here.
- The new OCGCore Graveyard regression test is added but could not be executed here for the same dependency/runtime-data reason.
- No real Android handset/browser touch test, WebRTC test, multiplayer relay test, or performance profile was performed. Therefore this phase does not claim that every card effect or every button has been verified.

## Requested future work (not implemented in this phase)

1. Build a versioned JSON backup/restore for local decks and preferences. Never export the HttpOnly login cookie, OAuth credentials, or server-authoritative match statistics; restore should validate schema, card IDs, copy limits, and deck legality.
2. Redesign Deck Builder as a long, continuous vertical workflow with side navigation arrows, while improving card eligibility, filters, sorting, pagination, and feedback for why a card cannot be added.
3. Redesign and test all screens, duel controls, prompt types, dialogs, card effects, responsive layouts, accessibility, and Arabic RTL spacing as one system.
4. Make offline solo-vs-CPU an explicit supported mode by safely caching/preloading the OCGCore WASM, duel data/scripts, and required assets; online account, relay, and WebRTC features must degrade cleanly when offline.
5. Profile frame time, memory, texture loading, AI decision time, and long-duel stability on low-end Android devices before tuning effects and animations.

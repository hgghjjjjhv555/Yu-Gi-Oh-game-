# DeckEditor browser E2E reconciliation — 2026-12-08

## Purpose and scope

This note records the first real browser coverage of the DeckEditor route, the defects found while making the test precise, and the subsequent source/UI changes. It supplements the audit-point reconciliation for #800–#1013. These CI run numbers are a separate numbering system from conversational audit points.

No change was made to `main`, the PR remains Draft, and this work does not change OCGCore, duel rules, card scripts, or card database content.

## Evidence timeline

| CI run | Tested commit | Result | Evidence and interpretation |
|---|---|---|---|
| #895 | `c3542f9f1fd18b49f9f3183d2e127b4c5ac4e3be` | Failed in the new test | The test counted all Settings buttons and expected four. The real Settings panel contains four preference controls plus a separate volume toggle. This was a test expectation error, not an application defect. |
| #896 | `aab4fe90e819e805216f26f26979de7360d46e42` | Failed in the new test | Playwright strict mode found two `[data-stats]` elements: DeckEditor statistics and the card-information panel statistics. The test selector was scoped to `[data-deck] [data-stats]`. A full document reload persistence assertion was also added. |
| #897 | `8f56842e36ef6caebc166ee0bdb9bb7a4db33f57` | Failed; real source defect confirmed | After scoping the test to the deck panel, its statistics remained empty after a card was added. Source inspection showed `renderDeck()` used `q('[data-stats]')` and `refreshStatus()` used `q('[data-name]')`; both selectors matched the earlier card-info sidebar elements first. The DeckEditor header and its own statistics were therefore not updated. |
| #898 | `771d5ae44b6e47d51c2fbc221f5ce7babc893af9` | Cancelled before browser tests | The runner was cancelled during the Playwright/Chromium installation step when the branch advanced. No DeckEditor assertion ran on this commit; do not count it as pass or product-test failure. |

Run evidence:
- #895: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48145574953
- #896: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48146661899
- #897: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48147604494
- #898: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48148727532

## Source correction

Commit `771d5ae44b6e47d51c2fbc221f5ce7babc893af9` changed only the relevant selectors in `src/app/screens/deck.ts`:
- The DeckEditor title update now targets `header [data-name]`.
- The Main Deck statistics update now targets `[data-deck] [data-stats]`.

The browser test now reads the deck title from the header, scopes the Main Deck statistics to the deck panel, and checks persistence after a complete page reload. These corrections were made after the source collision was confirmed; they are not yet considered verified by a passing browser run.

## Mobile Card List improvement

Commit `79e281ffa9425c72e2fa5f81ecf4899383820b21` extends the DeckEditor Card List on narrow screens:
- Six fixed card columns are used below the narrow-panel threshold.
- The card list uses native vertical scrolling rather than intercepting the wheel as a page-turn command.
- Cards are appended in batches of 48 as the player approaches the bottom, avoiding rendering the entire catalogue into the DOM at once.
- Desktop keeps its fit-to-panel page navigation.
- The test asserts six columns, a vertically scrollable container, and that scrolling appends another batch.

This is a source implementation, not a verified acceptance result. The browser test for this current commit must pass before the feature is marked complete.

## Required acceptance evidence

The current DeckEditor Playwright test covers:
1. Title Settings: four saved preference controls and a separate volume toggle.
2. Title → Deck Builder and Setup → Edit Deck routes, including correct Back destinations.
3. Creating a deck, adding/removing a real catalogue card, and Limited/Forbidden copy limits.
4. Saving to the actual browser storage key, renaming while preserving card contents, reopening, and persistence after a full page reload.
5. Dirty-state marker, Keep Editing cancellation, and Discard restoring the saved contents.
6. Mobile six-column layout, vertical overflow, incremental next-batch loading, reachable editor tabs, and absence of uncaught page errors.

Until a run on commit `79e281ffa9425c72e2fa5f81ecf4899383820b21` completes the DeckEditor step successfully, all of the above remain pending browser acceptance. The previous CI #886 Deck-top test did not visit DeckEditor and cannot substitute for this test.

## Current boundary

- `main` stays at `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 remains open and Draft.
- No engine, OCGCore, card database, Lua script, multiplayer, or production service change is included in this DeckEditor work.
- Do not mark the original “pages don't work / cannot enter DeckEditor” concern fixed solely from source inspection; require the successful route and CRUD browser checks above.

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
| #898 | `771d5ae44b6e47d51c2fbc221f5ce7babc893af9` | Cancelled before browser tests | Cancelled during Playwright/Chromium installation; no DeckEditor assertion ran. |
| #899 | `79e281ffa9425c72e2fa5f81ecf4899383820b21` | Cancelled before browser tests | Cancelled during browser dependency installation after a branch update; no DeckEditor result. |
| #900 | `1170d20ab47e164c35185e981d2eef8edce87063` | Failed in test selector | The removal assertion matched two identical card copies. Corrected to click one matching copy with `.first()`. |
| #901 | `b151d88b4ff78530f63a74bbc3c752dc114ce4f9` | Cancelled | A newer branch update arrived while the run was active; no DeckEditor assertion completed. |
| #902 | `a25969d5c7de6c404b6478386c7c3dc1f58d0c36` | Cancelled | Unit/self-check/integration/Fuzz passed; cancelled during CPU benchmark after a newer branch update; no browser test. |
| #903 | `38b35f20f7002613b2e699f8076312f310f4052d` | **FULL SUCCESS** | Dedicated DeckEditor E2E 25/25 on Chromium; all substantive workflow gates passed. See CI #903 report. |
| #904 | `9385092a6159e16743ff0f731fbaace2ceeb63a6` | Failed in test timing | Thirteen DeckEditor assertions passed, including routes, card edits, banlist and Save. Rename changed the visible header, but the test read localStorage immediately after the dialog closed; the dialog close event resolves the async rename handler, so the immediate storage assertion raced the write. No page errors. The browser test now waits for the new key and old-key removal before checking card preservation. This is a test synchronization fix, not a production source change. |

Run evidence:
- #895: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48145574953
- #896: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48146661899
- #897: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48147604494
- #898: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48148727532

## Source correction

Commit `771d5ae44b6e47d51c2fbc221f5ce7babc893af9` changed only the relevant selectors in `src/app/screens/deck.ts`:
- The DeckEditor title update now targets `header [data-name]`.
- The Main Deck statistics update now targets `[data-deck] [data-stats]`.

The browser test reads the title from the editor header, scopes Main Deck statistics to the deck panel, and checks persistence after a complete page reload. CI #903 verifies these source corrections and the complete tested flow: 25/25 passed.

## Mobile Card List improvement

Commit `79e281ffa9425c72e2fa5f81ecf4899383820b21` extends the DeckEditor Card List on narrow screens:
- Six fixed card columns are used below the narrow-panel threshold.
- The card list uses native vertical scrolling rather than intercepting the wheel as a page-turn command.
- Cards are appended in batches of 48 as the player approaches the bottom, avoiding rendering the entire catalogue into the DOM at once.
- Desktop keeps its fit-to-panel page navigation.
- The test asserts six columns, a vertically scrollable container, and that scrolling appends another batch.

This implementation is browser-verified in CI #903: six columns and vertical scrolling pass at 390×844, with incremental rendering increasing from 48 to 96 cards. This is Chromium viewport evidence, not native Android evidence.

## Required acceptance evidence

The current DeckEditor Playwright test covers:
1. Title Settings: four saved preference controls and a separate volume toggle.
2. Title → Deck Builder and Setup → Edit Deck routes, including correct Back destinations.
3. Creating a deck, adding/removing a real catalogue card, and Limited/Forbidden copy limits.
4. Saving to the actual browser storage key, renaming while preserving card contents, reopening, and persistence after a full page reload.
5. Dirty-state marker, Keep Editing cancellation, and Discard restoring the saved contents.
6. Mobile six-column layout, vertical overflow, incremental next-batch loading, reachable editor tabs, and absence of uncaught page errors.

The acceptance suite passed on commit `38b35f20f7002613b2e699f8076312f310f4052d` in CI #903. The earlier CI #886 Deck-top test did not visit DeckEditor and was not a substitute.

## Current boundary

- `main` stays at `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 remains open and Draft.
- No engine, OCGCore, card database, Lua script, multiplayer, or production service change is included in this DeckEditor work.
- Do not mark the original “pages don't work / cannot enter DeckEditor” concern fixed solely from source inspection; require the successful route and CRUD browser checks above.


## Final acceptance result — CI #903 (2026-12-08)

**PASS:** [CI #903](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48160411983), commit `38b35f20f7002613b2e699f8076312f310f4052d`. Dedicated DeckEditor browser JSON reports `status=passed`, **25 passed assertions / 0 failed**, Chromium 1.65.1, no page errors.

- Desktop 1440×900: Deck Builder opens; Card List retains fit-to-panel pagination and both previous/next controls remain visible.
- Route behavior: Title → Deck Builder works; Solo Setup → Edit Deck → Back returns to Setup.
- Group operations: create empty deck, add one and second legal copy, remove one duplicate, refuse second Limited copy and reject Forbidden card.
- Persistence: save to production key `arcana-duel.ygo.decks.premade-v2`; rename; reopen; full `page.reload()` then reopen with name/card count preserved. Test initialization clears localStorage only once per session, so reload persistence is meaningful.
- Unsaved changes: dirty marker appears; Keep Editing cancels Back; Discard removes only the unsaved modification.
- Mobile 390×844: six columns; pool width 372px; scrollHeight 688 / clientHeight 508; native `overflowY=auto`; first 48 cards rendered, next batch appended on scroll (48→96); Deck/Card List tabs reachable.
- Settings: panel opens and exposes four preference controls plus a separate volume toggle. This proves opening/rendering only, not every setting interaction or persistence.

Other CI #903 gates passed: Unit 867/867; OCGCore integration 162/162; Fuzz 100/100; CPU 100/100; Build; Deck-top 12/12; image loader 9/9; local Worker/Relay/WebRTC/Lockstep 39/39; manifest, message matrix and artifact upload.

**Boundaries:** no deck deletion, Import/Export, full-app every-route/button audit, actual setting-change save/restore, native Android/WebView, low-memory or sustained touch testing. The previously reported inability to open DeckEditor is disproven for the two tested entry paths, not for every screen in the application.

Artifact: [CI #903 artifact 16216525462](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48160411983/artifacts/16216525462).

Implementation commits:
- `771d5ae44b6e47d51c2fbc221f5ce7babc893af9`: scope DeckEditor title and stats updates to their correct elements.
- `79e281ffa9425c72e2fa5f81ecf4899383820b21`: six-column mobile list and incremental 48-card batches; its initial panel-width breakpoint was later refined.
- `b151d88b4ff78530f63a74bbc3c752dc114ce4f9`: remove one duplicate card in the browser test.
- `a25969d5c7de6c404b6478386c7c3dc1f58d0c36`: keep localStorage across page.reload in the test setup.
- `38b35f20f7002613b2e699f8076312f310f4052d`: mobile mode only below 1024px viewport width and explicit desktop pagination assertion.


## Final acceptance result — CI #905 (2026-12-08)

**PASS:** [CI #905](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48163973086), run ID `48163973086`, tested HEAD `fb961d0a0cb6f453081c503bed67411688a23b18`. All 19 substantive workflow steps succeeded; no failed or skipped gates.

- DeckEditor browser report: **25/25 PASS**, Chromium 1.65.1, desktop 1440×900 and mobile 390×844, `pageErrors=[]`.
- Routes: Title → Deck Builder; Solo Setup → Edit Deck → Back → Setup.
- CRUD/persistence: create deck; add/remove cards; Limited/Forbidden validation; Save; Rename; reopen; full page reload restores name and card count; dirty marker; Keep Editing; Discard.
- Mobile: six columns; vertical `overflowY=auto`; 48 initial cards; scroll appends 48 more (48→96); editor tabs remain reachable.
- Desktop: fit-to-panel pagination remains active.
- Unit 867/867; OCGCore integration 162/162; Fuzz 100/100; CPU 100/100; Deck-top 12/12; card images 9/9; local Worker/Relay/WebRTC/Lockstep 39/39; production build and manifest/matrix pass.
- Artifact [16219646877](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48163973086/artifacts/16219646877).

#904 is retained as a failed timing assertion in the test. The fix waits for the actual persisted rename state; it does not weaken the assertion or change application rename logic. #905 verifies the corrected test.

**Remaining UI boundaries:** Delete deck, Import/Export, every application route/button, every Settings control's change-and-persist behavior, native Android/WebView, sustained touch, low-memory and device performance are not covered. The original inability to enter DeckEditor is disproven for the two tested entry routes, not for every screen.

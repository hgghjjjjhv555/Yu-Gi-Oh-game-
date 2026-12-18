# P0 Browser Acceptance — CI #949 (2026-12-09)

## Scope and result

**Result: PASS** for the P0 browser-acceptance scope added in this operation. No production/runtime source was changed.

- Tested source/test commit: `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`.
- Workflow: Engine and Data Quality Gates, CI #949.
- Run ID: `48366462087`.
- Job ID: `148526640471`.
- Run URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48366462087
- Unit tests, project self-check, OCGCore/duel integration, seeded fuzz, CPU benchmark, production bundle, Playwright/Chromium setup, existing Deck-top and DeckEditor browser regressions all completed successfully.
- New app route/Settings/Duel acceptance: **24/24 PASS**.
- New DeckEditor import/export/delete acceptance: **17/17 PASS**.
- Phaser card-image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, card coverage manifest and OCGCore message matrix all completed successfully.
- No uncaught browser page errors in either new acceptance script.

## App routes, Settings and Duel — 24/24

Verified in actual Vite + Chromium app flow:

- Title boot and Title → Setup → Title.
- Browser Back/Forward between Title and Setup without NavigationError.
- Title → Watch without starting a replay.
- Title → Multiplayer guest-entry sheet; guest modal Back returns to Title without creating or joining a room.
- Title → DeckEditor → Title and Setup → Edit Deck → Setup.
- Debug remains hidden until Alt+Shift+D, then opens and returns.
- Settings Chain prompts, Speed, Effects and Official/Anime card style write their existing storage keys; volume 37 and mute write their existing keys; full reload restores all six settings.
- Setup → Duel creates an active Phaser DuelScene and OCG duel; Escape opens the menu; Resume closes it; Quit to Home cleans up and returns to Title; a second duel can be entered and quit cleanly.
- No NavigationError and no uncaught browser page errors.

## DeckEditor IO — 17/17

- A real Main Deck card/passcode fixture is selected from the runtime catalogue and canonical passcode map.
- Valid YDK file import and valid YDKE text import persist the mapped card and select the imported deck.
- Invalid import is rejected without replacing the selected deck.
- Text import above 200 KB and a YDK file above 200 KB are rejected.
- Mobile More → Import supports a share link carrying `#deck=`.
- Copy deck code writes the exact `ydke://` payload to the browser clipboard.
- Copy share link writes the exact `#deck=` URL to the browser clipboard.
- Mobile More → Export → Download produces a `.ydk` file whose contents include the expected passcode.
- Delete removes the selected imported deck from the isolated browser's application storage.
- Reload preserves valid YDK/YDKE imports and preserves the deletion.
- No uncaught browser page errors.

## Diagnostic attempts retained

These failed runs are test-harness corrections, not production defect findings:

1. CI #947 — run `48364122714`, job `148518344972`, commit `01755490631199dc898f1ae26f3132dd52049165`: the route test tried to click `#mp-back` while the guest modal `#mp-name-modal` correctly intercepted pointer events. The route test was corrected to use the modal's actual `#mp-name-back` control. The DeckEditor IO step was skipped after the earlier failure.
2. CI #948 — run `48365333366`, job `148522658345`, commit `307d1f9ca0321c9307c2f6b0b57d39beee571850`: app route acceptance passed 24/24; the IO test read the clipboard immediately after the UI action and observed an empty value. The test was corrected to wait for the exact clipboard payload or capture the application's exact fallback prompt.
3. CI #949 is the final successful full run after both test-harness corrections.

## Artifact

- Artifact: `card-coverage-manifest.zip`.
- Artifact ID: `16315522345`.
- Size: `2,399,925 bytes`.
- SHA-256: `7d5c1da9a27127ac555d08b828f459e6d11e85add0a0f9e665efb94bddef4dc7`.
- Artifact URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48366462087/artifacts/16315522345

## Limits and remaining work

- Browser acceptance uses desktop Chromium and mobile viewport emulation; it is not physical Android/WebView acceptance.
- Phaser menu callbacks are exercised through pointerdown/pointerup on the actual interactive Phaser button containers; this does not replace physical mouse/touch hit-testing on devices.
- Multiplayer acceptance stops at guest entry and deliberately does not create/join a room. Local relay/WebRTC tests are separate CI gates; external STUN/TURN/NAT traversal and public relay are not implied.
- This closes the listed P0 browser acceptance gaps only. It does not prove all rules, all routes on every device, offline cold start, accessibility/RTL, security, production networking or release readiness.
- Next priority: P1 SELECT_SUM #955/#963 pinned-Core pointer/order differential. Do not remove `filter(Boolean)` or change production validators without a real Core differential proof. Then continue MUST_ATTACK natural Core retry only if a genuine scenario is found, ANNOUNCE_CARD opcode parity, Terra Firma prompt provenance and remaining audit queues.
- Historical #964 / CI #837 remains 81/100 incomplete; #978 remains UNRECONSTRUCTED; #1013 remains documentation-only. CI numbers do not create new audit points; no #1014 is created.
- PR #2 remains Open/Draft/Not merged, base `main` at `dea523b07dc69c222358606f8c5887d98094d956`. No merge, main change or Production deployment.

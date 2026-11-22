# Phase 48 — deliberate long-press recognition on touch

## Scope

This phase continues the R4 mobile-input work only. It does not modify card rules, OCGCore, Solo, or Multiplayer files.

## Finding

The DuelScene offered card details after a 450 ms hold in portrait mode. The timer was cleared on pointer release and pointer-out, but there was no explicit movement-slop check while the pointer remained over the same card. A finger drifting across a card without crossing Phaser's drag threshold could therefore still be interpreted as a long press and open the details/action sheet.

## Change

- Added `src/ui/longPress.ts` with a small, pure movement predicate.
- Kept the existing 450 ms hold duration unchanged.
- Added a 10 pointer-coordinate-pixel movement slop. Movement beyond that distance cancels the pending long-press timer; small stationary finger jitter remains tolerated.
- Connected the check to the card sprite's `pointermove` path. Existing pointer-out and pointer-release cancellation remain in place.
- Added `tests/engine/longPress.test.ts` for jitter, movement in multiple directions, and caller-supplied thresholds.

## Verification

- Focused input suite: **14/14 PASS** (pointer commit, touch scroll, zone selection, and long-press predicate). Tests were transpiled with the globally available TypeScript 5.8.3 and executed using Node's test runner.
- Strict isolated typecheck of `src/ui/longPress.ts`: **PASS**.
- TypeScript parser sweep: **208 TS/TSX files, 0 parse diagnostics**.
- `npm test` was attempted and stopped before test execution with `tsx: not found` (exit 127).
- `npm run build` was attempted and stopped while preparing OCGCore because DNS could not resolve `github.com`. Environment remains Node 22.16.0 while package engines require Node 24.x; `node_modules` and generated OCGCore assets are absent.
- No browser or Android runtime test was available. The 10 px threshold is a source-level gesture tolerance, not a device-calibrated physical measurement.

## Files changed relative to R4

- `src/scenes/DuelScene.ts`
- `src/ui/longPress.ts` (new)
- `tests/engine/longPress.test.ts` (new)
- `PROJECT_FINDINGS.md`
- `CHANGELOG.md`
- `AUDIT_PHASE48.md`
- `VERIFICATION-AR-R5-2026-11-22.md`

No file under `src/multiplayer/` was changed. No card-effect or OCGCore logic was changed.

## Remaining limits

This phase improves one touch interaction only. It does not prove the 450 ms duration feels correct on every Android device, nor does it verify all button hit targets, drag thresholds, scroll performance, card effect coverage, chain resolution, or mobile frame time. Those require browser/device execution and the real OCGCore bundle.

# Reconciliation — CI #1300 and Monster Reborn policy repair

**Date:** 18 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Target branch:** `audit/engine-quality-roadmap-20261123` (#2)

## 1. Exact failure evidence

CI #1300 — [Engine and Data Quality Gates](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50283629466) ran against #2 head `7389853d35513ad9deefc86f41f69bf5e352cec7`.

- Project Control validation: PASS.
- Source-change classification: PASS.
- Node 24, locked dependency install and pinned Project Ignis OCGCore data preparation: PASS.
- Unit tests: FAIL; all later application, integration, fuzz, benchmark, build and browser steps were skipped.
- The independent Card Regression #448 and SELECT_SUM diagnostic on that same old head succeeded, but neither supersedes the unit failure.

The downloaded job log identifies exactly three failures:

1. `tests/engine/banlist.test.ts:15`: `legalize` expected zero Monster Reborn after processing the fixture; actual was one.
2. `tests/engine/banlist.test.ts:35`: Custom GX expected Monster Reborn limit zero; actual was one.
3. `tests/engine/decks.test.ts:190`: the test asserted that the historical Yugi starter must be illegal; the assertion failed because it was legal under the current one-copy policy.

This is a banlist/test compatibility failure, not evidence of an OCGCore rules defect.

## 2. Root cause independently verified

- #2 before repair had `src/data/banlist.ts` blob `a8fbb7a1fded1cb1704d2afa0c6e4714054b50cd`.
- Current `main` had blob `3b7da2448e6263afa765f699bd074a217a106db7`.
- The only content difference in this file was the placement of Monster Reborn: #2 put it in `FORBIDDEN`; main put it in `LIMITED`.
- PR #3 is merged into main at `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. Its stated policy is Monster Reborn LIMITED to one copy; its targeted integration test verifies Flute of Summoning Dragon with Lord of D. and Blue-Eyes, and one-copy deck validation.
- The historical GOAT list is separate and continues to mark Monster Reborn Forbidden. That distinction must remain.

## 3. Narrow repair applied to #2

Commit: `3a3e8e84e509446c079b07ef0a711f948dbeaa49`

Only these three paths changed:

- `src/data/banlist.ts`: move Monster Reborn from current Forbidden to current Limited, matching main's current policy. `GOAT_BANLIST` remains Forbidden.
- `tests/engine/banlist.test.ts`: the legalize fixture now contains two Monster Reborn copies and expects one retained; Custom GX expects limit 1; an explicit assertion checks current LIMITED versus historical GOAT FORBIDDEN.
- `tests/engine/decks.test.ts`: replace the false assumption that the previous Yugi snapshot must be illegal with assertions that it is a known prior snapshot and differs from the current starter. The existing migration test continues to verify that untouched historical data upgrades while edited user data remains unchanged.

The repair was checked by fetching all three files from the new commit and confirming their blob identities and expected content. No production engine, Lua, CDB, WASM, network, Worker, or main-branch file was changed.

## 4. Test execution status — not yet certified

The documentation checkpoint after the repair is `c2937e1e03816916e4059fe91ef8d9259e4bdfb9`, whose ancestry includes repair commit `3a3e8e8...`.

At the time of this report, GitHub reports no workflow run for the new repair/documentation head. The last full quality result remains CI #1300 on the pre-fix head `7389853...`, so it cannot validate the repair.

The workflow `.github/workflows/quality-gates.yml` supports `workflow_dispatch`; its workflow code explicitly makes manual dispatch run the full gate. A new run must be started with branch `audit/engine-quality-roadmap-20261123` selected. Until that run completes, the repair status is **IMPLEMENTED / NOT_YET_TESTED**, not PASS.

Recommended validation order:

1. Full quality workflow on the current #2 head (Node 24, unit, self-check, pinned Core integration, fuzz, CPU benchmark, build, browser, Worker/relay, manifests).
2. If unit fails, inspect the exact assertion/log and repair only the demonstrated defect.
3. If the full gate passes, add PR #3's Flute + Lord of D. + Blue-Eyes original-card regression to #2 as a separate patch. Reuse #2's existing integration suite; do not copy the PR #3 workflow wholesale without confirming current triggers and duplication.
4. Run the full gate again on the commit containing that integration test.
5. Only after these results update the Project Control run ledger and latest validated HEAD.

## 5. Governance and current boundary

- `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; it was not changed.
- PR #2 remains Open / Draft / Not merged.
- No branch was merged into #2 wholesale.
- No main merge, release or deployment occurred.
- No Project Control canonical JSON/JSONL or generated output was changed in this repair.
- The current Project Control snapshot remains stale relative to the latest branch and must be reconciled using canonical records and the project-control generator in a real project environment. A successful old `--check` is not proof of currentness.

## 6. Follow-up classification

| Item | Status | Next action |
|---|---|---|
| Current Monster Reborn policy in #2 | IMPLEMENTED / NOT_YET_TESTED | Run full quality workflow on current #2 |
| GOAT historical Monster Reborn ban | Preserved in source and explicit unit assertion | Confirm in full unit run |
| Historical Yugi starter migration | Test corrected to assert snapshot identity and preserve edited decks | Confirm in full unit run |
| PR #3 Flute original-card path | NOT_YET_PORTED_TO_#2 | Review and add as isolated real-Core regression after current gate |
| PR #3 separate card-regression workflow | NOT_YET_RECONCILED | Prefer existing #2 quality gate unless a genuine independent trigger is needed |
| Project Control latest SHA/run ledger | STALE | Reconcile canonical records, run generator and --check |


# Reconciliation — PR #3 card regressions ported into #2

**Date:** 18 December 2026  
**Target:** `audit/engine-quality-roadmap-20261123` (#2)

## Change

Commit: `f4e60f2fe6670eb38b5f0fd14aa507250280d0be`

Added one integration file:

- `tests/integration/card-regressions.test.ts`

It contains two bounded tests:

1. **The Flute of Summoning Dragon** with **Lord of D.** face-up and **Blue-Eyes White Dragon** in hand. The test initializes the pinned OCGCore WASM, loads the prepared bundle, drives the real prompt/response path, and asserts that the Dragon is offered and Special Summoned. The test uses the project's current legal Seto Kaiba starter as the base deck.
2. **Monster Reborn** is present in the playable OCGCore catalog, Limited to one, accepted in a legal starter, and rejected when a second copy is added. The duplicate fixture replaces a different card so the main-deck size remains unchanged; the assertion therefore isolates the copy-limit behavior.

The integration test checks `NO_DUEL_DATA` before attempting to use a card. It uses the generated pinned bundle at `assets/ocgcore/duel.json.gz`, which is prepared by the existing `prepare:ocgcore` step.

## Why no separate workflow was copied

The #2 package script `test:integration` runs:

```bash
npm run prepare:ocgcore && tsx --test "tests/integration/**/*.test.ts"
```

The existing `.github/workflows/quality-gates.yml` already prepares OCGCore and runs `npm run test:integration`. The new file is therefore included in the existing full quality gate. Copying PR #3's narrow workflow would duplicate CI paths and add another trigger surface without improving coverage.

## Evidence boundary

- PR #3's earlier workflow result is historical source evidence only; it is not accepted as a test result for #2.
- The new #2 integration test has been reviewed against the current source contract and added, but it has **not yet been executed on #2**.
- The Monster Reborn unit repair and this integration test must be verified together on the current #2 head by a fresh full quality workflow.
- If the Flute test fails, inspect the exact prompt trace and pinned script/CDB bundle. Do not replace the official script with a synthetic Lua fixture to force a pass.

## Next validation

Run the manual `workflow_dispatch` for [Engine and Data Quality Gates](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/workflows/quality-gates.yml), selecting `audit/engine-quality-roadmap-20261123`. Manual dispatch forces the full quality gate. Record the resulting run against the exact tested head, including unit, integration, fuzz, CPU benchmark, build, browser, Worker/relay and artifact results.

## Governance

No main update, PR merge, branch merge, deployment, network code change or production engine/Lua/CDB/WASM change was made by this test addition.

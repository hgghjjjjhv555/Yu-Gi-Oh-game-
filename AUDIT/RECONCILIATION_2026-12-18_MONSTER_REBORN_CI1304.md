# Monster Reborn — reconciliation and current proof (18 December 2026)

**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Development branch:** `audit/engine-quality-roadmap-20261123` (#2)  
**Validated code/test HEAD:** `4da379afae4f84eda1a12ec09b45f1af9c575a77`  
**Full gate:** [CI #1304](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50334672283) — SUCCESS  
**Run ID:** `50334672283`

## Finding

The Monster Reborn integration issue is **resolved for the specific policy and runtime paths tested**. The defect was a branch-integration mismatch: `main` had moved Monster Reborn to Limited (one copy) in the current Custom GX list, while #2 still had older expectations treating it as Forbidden. The repair preserved the current Custom GX policy and did not remove the historical GOAT restriction.

## Verified policy and deck-validation behavior

At the tested SHA:

- `src/data/banlist.ts`: Monster Reborn is in the Custom GX `LIMITED` set; the GOAT historical `GOAT_FORBIDDEN` set still contains Monster Reborn.
- `tests/engine/banlist.test.ts`: the Custom GX list asserts `Monster Reborn: 1`; a separate regression asserts `BANLIST.get('monster reborn') === 1` and `GOAT_BANLIST.get('monster reborn') === 0`.
- `tests/integration/card-regressions.test.ts`: the starter contains exactly one copy; `validateDeck(starter)` accepts it; a same-size deck containing a second copy is rejected specifically for Monster Reborn.
- The general banlist suite also checks online deck validation rejection when the deck exceeds the list.

## Verified real OCGCore path

`tests/integration/ocgcore.test.ts` contains the live test:

`the OCGCore board adapter accepts a Graveyard card choice for Monster Reborn`

It uses `createCore({ sync: true })`, the prepared pinned duel bundle, and a real `OcgDuel` session. The test sequence:

1. Starts from a live duel state with Raigeki and Monster Reborn in the player's hand and Battle Ox plus Feral Imp on the opponent's field.
2. Activates Raigeki through the real OCGCore prompt/action path.
3. Activates Monster Reborn through the real OCGCore action path.
4. Asserts that the resulting candidate list contains only Graveyard cards and includes Battle Ox.
5. Responds with Battle Ox through the board adapter.
6. Asserts that Battle Ox is now present in the activating player's Monster Zone.

This is actual Core-backed effect resolution and card movement, not a mocked message or a shape-only test.

## CI #1304 result

The full Engine and Data Quality Gates run completed successfully on the exact code/test SHA above:

- Unit tests: **874 passed, 0 failed, 0 skipped**.
- OCGCore/Duel integration: **194 passed, 0 failed, 3 skipped** (197 discovered).
- The Monster Reborn GOAT-policy test, deck-editor one-copy/two-copy regression, and live OCGCore Graveyard-selection/summon test all appear as passing lines in the job log.
- The Flute + Lord of D. + Blue-Eyes live OCGCore regression also passed.
- The remaining full workflow gates (seeded OCGCore fuzz, CPU benchmark, production build, browser tests, image loader, local Worker/Relay/Trystero integration, and coverage/matrix generation) completed successfully.

## Applicability to the current #2 HEAD

After CI #1304's tested code/test commit `4da379af...`, the branch advanced to `d8c8fc6b...` through documentation and branch-cleanup records only. The GitHub commit comparison reports only documentation/inventory/hub files changed; no runtime source, tests, workflow, card database, Lua, or WASM paths changed. Therefore the Monster Reborn code/test content at the current documentation head is unchanged from the passing CI #1304 code/test snapshot.

No new CI was needed for the subsequent documentation-only changes. `main` was not modified. PR #2 remains open/draft/not merged.

## Remaining test boundaries

The proven scenario establishes the normal activation → opponent Graveyard candidate → select Battle Ox → Special Summon path. It does not claim exhaustive coverage of every Monster Reborn edge case, including every possible target class/restriction, own-Graveyard selection, multiple candidate ordering, negated activation/effect, or a target becoming unavailable during chain resolution. Those belong to broader Core/card coverage and should be added only where a concrete gap is identified.

## Decision

- **Custom GX copy limit / Deck Editor:** PASS.
- **Historical GOAT banlist policy:** PASS.
- **One real OCGCore Graveyard-to-Monster-Zone resolution path:** PASS.
- **All possible Monster Reborn edge cases:** NOT CLAIMED / broader coverage remains open.
- **Production change after tested snapshot:** none required for this issue.

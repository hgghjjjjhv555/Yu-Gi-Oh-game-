# PR #2 extraction review — 16 December 2026

## Baseline
- Review branch: `audit/pr2-extraction-review-20261216`
- Base: `main` at merge commit `e7ecd47924abd2d71ef61b1ba823856528bdbc03` (PR #3 squash merge).
- Source PR: #2, `audit/engine-quality-roadmap-20261123`, still OPEN / DRAFT / not merged.
- Current compare: 1,583 commits ahead, 3 commits behind, 250 paths listed. GitHub compare per-file statistics report zero for a number of source files whose blob SHAs differ; those zero statistics are not reliable evidence of unchanged content.

## Protected-path inventory
The PR #2 changed-file list includes these protected paths:
- `src/multiplayer/bitSelection.ts`
- `src/multiplayer/client.ts`
- `src/multiplayer/lobby.ts`
- `src/multiplayer/lockstep.ts`
- `src/multiplayer/spectate.ts`
- `src/multiplayer/turnServers.ts`
- `worker/relay.js`

These paths remain read-only and are not copied to this branch. The PR also changes CI workflows for external-turn, public Nostr relay smoke, Trystero mixed-version, quality gates and SELECT_SUM diagnostics; workflow changes are not production code but still require separate review.

## Source patch review
Reviewed patches from PR #2 for:
- `src/engine/duel.ts`
- `src/ocgcore/duel.ts`
- `src/scenes/DuelScene.ts`
- `src/ocgcore/choices.ts`
- `src/ocgcore/cpuPolicy.ts`
- `tests/integration/ocgcore-select-sum-order-diagnostic.test.ts`

The patches are mixed-purpose. `src/ocgcore/duel.ts` combines HAND_RES / PLAYER_HINT event propagation with selection lifecycle, chain state, summon bookkeeping, CPU decisions, public deck-top handling and other behavior. `src/scenes/DuelScene.ts` combines RPS/player-hint presentation with card-texture lifecycle and deck visibility changes. `src/engine/duel.ts` adds event types alongside selection and chain events. Therefore TASK-013 is not a clean cherry-pick from PR #2 as a whole-file change.

## TASK-013 evidence assessment
The PR #2 report `AUDIT/RECONCILIATION_2026-12-16_TASK013_OCGCORE_PLAYER_FEEDBACK.md` records:
- HAND_RES results and PLAYER_HINT ADD/REMOVE mapped to typed UI events.
- Core-backed test fixtures and event lifecycle assertions.
- Full CI #1289 and focused diagnostic #324 reported passing on exact audited HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`.
- The report explicitly says there is no dedicated browser screenshot/assertion for the RPS/PLAYER_HINT presentation through Phaser, and the PLAYER_HINT fixture is test-only rather than an official-card provenance proof.
- The project-control task registry remains OPEN; the generator must be run rather than editing generated views manually.

This is useful evidence, not approval to import the mixed source files. A safe port needs a minimal patch limited to the two message types and their UI handling, a focused real-Core integration test, localization review, and a dedicated Phaser browser assertion. It must be built from this branch's current `main` baseline and must not copy unrelated selection/CPU/chain/deck/texture changes.

## SELECT_SUM disposition
The latest `NEXT_STEPS.md` on PR #2 keeps TASK-003 OPEN / PARTIAL_NOT_PROVEN. Eight bounded authentic original-script SELECT_SUM paths are reported as passing, including Ferret Flames, Ritual Raven and a Subterror cross-controller case. The following remain unproven:
- an official non-empty mandatory SELECT_SUM caller;
- authentic zero-contribution behavior;
- universal pointer/zone-order coverage;
- universal parity across adapter, CPU and Lockstep.

No production SELECT_SUM change is justified from the current evidence alone. Continue only with a source-backed official-card fixture; do not synthesize a Core prompt or reorder arrays to force a pass.

## Merge/extraction decision
- Do not merge PR #2 as a whole.
- Do not copy the seven protected paths.
- Do not bulk-copy its 250-file tree or its entire source files.
- Extract a narrowly scoped change only after a patch-level review and dedicated tests. Keep PR #2 open as the audit/evidence source until its safe and unsafe work is separated.
- This branch is documentation-only and does not change game runtime, multiplayer, Workers, APIs, accounts, rooms, messages, Replay, Spectator, or production secrets.

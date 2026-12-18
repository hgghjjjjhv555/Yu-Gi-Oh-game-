# Live branch and Project Control snapshot — 18 December 2026

**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Snapshot source:** GitHub branches, pull requests, current refs, workflow runs, and canonical Project Control files queried on 18 December 2026.  
**Purpose:** replace stale branch/PR counters with one exact snapshot. This is a read-only reconciliation report.

## 1. Current refs — all 17 branches

All 17 repository branches were returned by the branch listing. Full SHA values are recorded below.

| Branch | HEAD | Role / decision |
|---|---|---|
| `audit/engine-quality-roadmap-20261123` | `ade0bcfbea2a5fb6160907651b9f51fd8715f640` | sole integration centre |
| `audit/pr2-extraction-review-20261216` | `12318c20fa5d3a1c9e9275dfb626d8173525b72d` | documentation/extraction review |
| `audit/r6-forensic-2026-11-22` | `999ba47ae32a166d23565d2040ed6c0e677c3d73` | historical forensic reference |
| `automation/project-control-render-once` | `fe8b1c976ca3f4e7893138621ee46d81f62865cd` | old project-control automation |
| `docs/offline-dependency-inventory-20261216` | `faa478162d8d0a1d107c88e873fdc0e70c13fbf2` | offline dependency documentation |
| `feat/local-card-artwork-pack-20261217` | `32005df159cfff95d529c062562d617ff78e2f09` | PR #14; based on #12 |
| `feat/offline-core-cache-20261216` | `0020228ece52c1056cb9f5010c8a0bcc16782b4e` | PR #10; superseded candidate |
| `feature/ui-arena-polish-20261217` | `f071465c9c810261253947c3313e6a185e36a6a0` | historical alias of earlier #2 head; now behind |
| `feature/ui-arena-redesign-20261217` | `1352cf63868c2295de59b263384b372b21a9fd84` | PR #15; based on #14 |
| `fix/chain-window-attack-identity-20261216` | `b29641301e1845a49fd920f0710729eba65513b6` | PR #9; attack-window candidate |
| `fix/flute-monster-reborn-regression-20261216` | `2b576f560d6599c9885def4f5041e0a2127b2de1` | PR #3 source branch; merged to main |
| `fix/ocgcore-player-feedback-20261216` | `e1fa3f8b29b0001b37071cb5a8d8ff1edb0468a9` | PR #5; feedback source |
| `fix/select-sum-response-validation-20261216` | `9790cfa592abad063794e9dcb3ea371386afd386` | PR #6; SELECT_SUM source |
| `integration/player-feedback-select-sum-20261216` | `8123e4db12daef05c76fa2cf15907fe93dd37416` | PR #7 and closed PR #13 source |
| `main` | `e7ecd47924abd2d71ef61b1ba823856528bdbc03` | current destination baseline; unchanged |
| `perf/pinned-card-textures-20261216` | `de2f9ce33be97ede09b806257e8169a513c65b56` | PR #12; based on #11 |
| `test/offline-ocgcore-runtime-20261216` | `b8de65ed2e48b1b5e98d9c53fc6b7335384e6357` | PR #11; offline Core base |

Important correction: `feature/ui-arena-polish-20261217` was an exact alias of an earlier #2 HEAD (`f071465...`) at the earlier audit checkpoint. It is **not** an alias of the current #2 HEAD `ade0bcf...`; it is now a lagging historical duplicate and must not be treated as a separate active implementation.

No branch in the current listing is protected. That does not authorize merges or weaken the explicit approval boundary.

## 2. Pull request state and dependency graph

| PR | State | Draft | Head → base | Current decision |
|---:|---|---|---|---|
| #2 | OPEN | Yes | #2 → main | Sole integration centre; do not merge without final explicit approval |
| #3 | CLOSED / MERGED | No | fix/flute-monster-reborn → main | Merged at main HEAD `e7ecd479...`; its narrow policy and card regression are being reconciled into #2 |
| #4 | OPEN | Yes | audit/pr2-extraction-review → main | Documentation/extraction reference only |
| #5 | OPEN | Yes | feedback slice → main | Superseded by richer #2 implementation; do not port wholesale |
| #6 | OPEN | Yes | SELECT_SUM validation slice → main | Superseded by richer #2 validation; use only as comparison |
| #7 | OPEN | Yes | combined feedback/SELECT_SUM → main | Reference slice; no wholesale port |
| #9 | OPEN | Yes | attack-window identity → main | Hold: current test is not an authentic official-card/pinned-Core proof |
| #10 | OPEN | Yes | offline-core-cache → main | Earlier offline attempt; prefer #11's fuller runtime evidence |
| #11 | OPEN | Yes | offline-ocgcore-runtime → main | Base candidate for offline extraction |
| #12 | OPEN | Yes | pinned-card-textures → #11 | Combined offline/cache candidate; selective extraction only |
| #13 | CLOSED / NOT MERGED | Yes | combined feedback/SELECT_SUM → #12 | Closed mergeability/integration probe; not a merge source |
| #14 | OPEN | Yes | local-card-artwork-pack → #12 | 3,187-file artwork pack; no whole-branch merge |
| #15 | OPEN | Yes | UI arena redesign → #14 | Separate UI stream; frozen/deferred, based on #14 rather than main |

At the time of this branch snapshot, PR #2 reported 1,603 commits and 257 changed files. This is commit ancestry/PR metadata, not a count of verified repairs; later documentation-only commits advance these counters without adding application fixes. GitHub still reports PR #2's base SHA as `dea523b07dc69c222358606f8c5887d98094d956`, while the actual current `main` ref is `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 is Open/Draft/Not merged; its current `mergeable` field is false. Do not force a rebase, update the base, or merge to resolve this metadata/divergence without a separate ancestry and diff review.

## 3. Latest workflows on #2

Latest available runs for #2 are still associated with pre-repair head `7389853d35513ad9deefc86f41f69bf5e352cec7`:

- Engine and Data Quality Gates #1300 — FAILURE; only three unit assertions failed. The log and root cause are in [CI #1300 Monster Reborn repair](RECONCILIATION_2026-12-18_CI1300_MONSTER_REBORN_POLICY_FIX.md).
- Card Regression #448 — SUCCESS on the same pre-repair head; this does not include the newly ported #2 integration file.
- SELECT_SUM Diagnostic #335 — SUCCESS on the same pre-repair head; bounded diagnostic only.
- No workflow run exists yet for the current #2 head `ade0bcf...` or for repair commit `3a3e8e8...`. The Monster Reborn repair and `tests/integration/card-regressions.test.ts` remain IMPLEMENTED / NOT_YET_TESTED on #2.

The manual full-gate workflow is [quality-gates.yml](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/workflows/quality-gates.yml). Manual dispatch forces the full quality gate. Select `audit/engine-quality-roadmap-20261123`.

## 4. Project Control audit — confirmed stale state

Canonical files were fetched and parsed directly. They are internally consistent with an older snapshot, but not current:

| File | Current content | Assessment |
|---|---|---|
| `project-control/state.json` | `updated_at=2026-12-15T14:35Z`; `branch_head=fefb17a...`; `main_head=dea523b...`; latest full quality #1252 | STALE |
| `project-control/runs.jsonl` | 279 records; last quality CI #1256 and Diagnostic #291 | STALE; does not include #1297–#1300, #332–#335, or Card Regression #448 |
| `project-control/tasks.json` | TASK-013 OPEN; its next_action says HAND_RES/PLAYER_HINT need implementation | STALE relative to #2 source and bounded test evidence |
| `project-control/findings.json` | FND-010 still says HAND_RES/PLAYER_HINT have no player-facing UI | STALE / needs bounded reclassification |
| `project-control/fixes.json` | zero structured fix records | Initial migration is partial; this does not mean the project has no historical fixes |
| `PROJECT_SNAPSHOT.md` | generated 15 December; last validated HEAD fefb17a; old main SHA and old task statuses | STALE |
| `PROJECT_INBOX.md` | generated 15 December; no new captured items | STALE as a current intake view |
| `project-control/generated/*` | last known generation 15 December | STALE pending canonical reconciliation and generator run |

The older CI #1256 Project Control job validated the 275-record state and five generated views on its exact documentation head. The canonical ledger now has 279 records; even that older success does not certify the current 279-record contents or 18 December branch state.

### Required repair sequence

1. Reconcile actual current branch/main refs and the PR #2 base metadata.
2. Append all new CI/diagnostic records, including failures/cancellations, to `runs.jsonl` without rewriting historical rows.
3. Reclassify TASK-013 and FND-010 as implementation present / bounded pinned-Core event contract proven / Phaser visual and official-card proof still open.
4. Update TASK-010 with the #12 warm-cache evidence and its limits; keep cold first-install and physical Android unproven.
5. Update TASK-008 with the latest relay/Nostr/NAT evidence and remaining gaps; do not close it from hosted relay-only smoke alone.
6. Add fix-registry entries only after mapping each fix to an exact commit, finding, regression test and validation run. Migrate historical fixes in a separate, evidence-backed pass; do not invent missing IDs.
7. Run `node scripts/project-control.mjs`, then `node scripts/project-control.mjs --check` in the actual project environment. Do not hand-edit generated views.

## 5. Branch reconciliation conclusions

- #2 remains the only integration destination.
- #5/#6/#7 are not missing implementations to copy wholesale; #2 already has stronger selection validation and feedback paths.
- #11/#12 are offline candidates; #10 is superseded.
- #14 remains an artwork source, but its pack lacks all 33 Token passcodes and licensing is unverified.
- #9 remains held pending an authentic original-card/pinned-Core proof.
- #15 remains deferred until the contextual UI/board requirements are scheduled after engine contracts and real acceptance tests.
- PR #3's Monster Reborn policy is now reconciled in #2's source commit `3a3e8e8...`; the Flute and Monster Reborn integration tests are in `f4e60f2...`. Both await the full gate on #2.

## 6. Governance

No branch was merged, no main commit was created, and no deployment occurred in this snapshot. The next permitted action is a full test run on #2, followed by evidence-driven repair. Main merge remains a separate decision requiring explicit user approval.


## 7. Documentation-only advancement after the branch-list capture

The branch table above records the exact branch refs at the time of the live API inventory; #2 was then at `ade0bcf...`. Subsequent commits on #2 updated the central roadmap, handoff, hub, next-steps, and historical-document pointers only. The latest #2 HEAD immediately before this addendum was `1886f8bf3c011594f860afecdf1393b65ac71f8e`.

The two code/test commits remain:
- Monster Reborn policy + unit-test repair: `3a3e8e84e509446c079b07ef0a711f948dbeaa49`.
- Flute + Monster Reborn pinned-Core integration tests: `f4e60f2fe6670eb38b5f0fd14aa507250280d0be`.

No application source, test source, workflow, Lua, CDB, WASM, assets, network or main-branch changes occurred after those two commits. The post-repair code/test state is still **not tested by a new workflow run**. The docs-only commits do not change that evidence boundary.

## 9. New governing product plan and complete branch register

- The project-wide product order is now centralized in `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`. It supersedes older phase sequencing: Monster Reborn → exhaustive local/external inventory → genuinely Offline runtime → SELECT_SUM → OCGCore messages/engine → AI → performance → APK → UI → release.
- All branch knowledge is consolidated in `AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md`: exact branch heads from the snapshot, PR relationships, what #2 already implements, ideas from each source, known limitations and what to re-prove.
- Initial confirmed external callsites are recorded in the master plan and branch register. They are preliminary, not a complete network scan.
- Current local assets snapshot: 186 tracked `assets/` files, 28 audio files, two local TTFs, local UI/portrait/flag/Anime/God assets. #2 does not yet contain all official full-card face images locally.
- #14 candidate pack: 3,151 card faces +36 field images; 33 Token face images missing; licensing is unverified.
- Freeze rather than delete branches now. Archive/delete candidates are deferred until all unique knowledge and patches have been reconciled and explicit approval is given.


## 10. Current branch/test checkpoint after roadmap creation

- Current #2 HEAD is `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`; latest PR #2 metadata shows Open/Draft/Not merged. Current main remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- The product order and phase status table are now in `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`; the full per-branch idea/source/limitation register is in `AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md`.
- A cleanup commit `ec8adac...` removed a tautological assertion in the legacy Yugi migration test. It does not alter app runtime behavior.
- No workflow run is available on the current #2 head. CI #1300 remains the last full gate and ran on the pre-fix SHA `7389853...`; it failed only in unit tests before downstream steps.
- Local environment check: Node `v22.16.0` is present, while project CI requires Node 24; no repository checkout is mounted. The current GitHub connection has no workflow-dispatch action, so a full Actions run cannot be launched from this session. The workflow remains active and manual dispatch is configured to force the full gate.

> **Latest CPU follow-up — 2 January 2027:** Implemented a fair seeded coin-call choice for explicit OCGCore Heads/Tails prompts, without adding noise to strategic choices. [CI #1684](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53328653459) has passed unit, self-check, OCGCore/Duel integration and seeded fuzz; the 2,304-game benchmark remains in progress at this snapshot. See the [follow-up code](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/0c2687c4bf26b1c41e13b3b3ebe94ec0e8dfa958) and the [full reconciliation](AUDIT/RECONCILIATION_2027-01-02_CI1682_CPU_SUMMON_TRIGGER_AND_STATUS.md).

> **Current status — 2 January 2027 / CI #1682:** [AI-focused CI #1682](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53310449469) SUCCESS on code/test SHA `63bd3fe18e0d150c303b734a435cbd8ab8237313`; all three jobs passed. Fuzz completed 100/100 duels with zero rejected or unanswered responses. The four-level OCGCore benchmark completed 2,304/2,304 games across 16 deck matchups and six paired comparisons, with 576/576 mirrored four-leg blocks and zero rejected responses. Score rates: Easy 51.13%, Normal 48.44%, Hard 50.65%, Expert 49.78%; **all six paired 95% confidence intervals include zero, so the intended difficulty hierarchy is not yet statistically demonstrated.** Current branch HEAD is `9f6646a414b81186c7cc4f7f40d6685ff4596478` after Actions updated only the OCGCore manifest/revision bundle. `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #2 remains OPEN / DRAFT / NOT MERGED. Full evidence and next CPU task: [CI #1682 reconciliation](AUDIT/RECONCILIATION_2027-01-02_CI1682_CPU_SUMMON_TRIGGER_AND_STATUS.md) and [latest handoff](AUDIT/HANDOFF_LATEST.md). Project Control state/ledger/snapshot are stale (ledger ends at #1541-PC, state still references #1538); the #1682 Project Control job checks internal consistency, not freshness against GitHub. Browser, DeckEditor/groups/import-export, offline browser/network/resource and Android WebView/APK gates were skipped under temporary ai-focus and remain deferred, not passed.

**Next CPU slice:** add card-backed pinned-OCGCore cases for `SELECT_OPTION` and `SELECT_EFFECTYN/SELECT_YESNO`, distinguish genuinely random choices such as Heads/Tails from strategic choices, then add context-aware scoring and rerun paired calibration. The latest summon-trigger bonus is text-derived heuristic and still needs an official-card integration proof.

---

> **Current status — 1 January 2027:** [CI #1595](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53149242321) SUCCESS is the latest completed full application quality run: 842/842 unit tests, 153/155 OCGCore integration (two optional skips, zero failures), Fuzz 100/100, and the expanded four-level OCGCore benchmark completed 384/384 games across six difficulty pairs and eight deck matchups, with 96/96 mirrored blocks and zero rejected responses. Browser, DeckEditor, production/offline-only, network denial and Android bundled-dist gates passed. First pilot: Hard and Expert outperform Easy and Normal on this sample, but Easy-vs-Normal and Hard-vs-Expert remain statistically unresolved; [CI #1598](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53150605805) is extending this to 1,152 mirrored games. TASK-013 HAND_RES/PLAYER_HINT UI routing is complete within its tested scope; TASK-003 SELECT_SUM remains OPEN / PARTIAL_NOT_PROVEN; TASK-007 remains OPEN with CDB/Arabic/artwork provenance gaps. [Full task and CI reconciliation](AUDIT/RECONCILIATION_2026-12-31_CI1590_TASK003_TASK007_TASK013_CPU_LEVELS.md). PR #2 remains Open/Draft/Not merged; main is untouched.

This is the entry point for current project navigation. **The structured records under `project-control/` are authoritative for the current active queue and verified control state.** Detailed historical evidence remains in the established audit, repair and phase ledgers; this hub does not replace them.

## Current overview

- [CPU calibration report — CI #1595](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53149242321) — first four-level round-robin pilot: 384/384 OCGCore games, six pairings, eight deck matchups, 96/96 mirrored blocks, zero rejected responses.
- [CPU difficulty profiles and calibration findings](docs/CPU_DIFFICULTY_PROFILES_AR_2026-12-31.md) — actual Easy/Normal/Hard/Expert results, confidence intervals, decision latency, and 1,152-game follow-up plan.
- [CI #1598 extended CPU calibration](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53150605805) — six rounds per matchup, 1,152-game benchmark; current run status should be checked before relying on results.
- [CI #1595 CPU/card coverage artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53149242321/artifacts/18404459924) — includes `ocgcore-cpu-benchmark.json` and card/CDB/Arabic coverage.
- [CI #1595 task and engine reconciliation](AUDIT/RECONCILIATION_2026-12-31_CI1590_TASK003_TASK007_TASK013_CPU_LEVELS.md) — SELECT_SUM proof boundary, HAND_RES/PLAYER_HINT scope, CDB and Arabic provenance gaps.
- [Android APK build and lifecycle audit — 31 Dec 2026](AUDIT/ANDROID_APK_BUILD_2026-12-31.md) — APK workflow #10 SUCCESS, 37,434,406-byte Debug APK, SHA-256 and artifact details; physical-device acceptance remains open.
- [Full application CI #1549](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030258420) — full quality workflow passed on tested HEAD `0228d9764e649ac03a0b280b9197cd17fcc4fa63`; latest full application verification.
- [APK build workflow #10 artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030277237/artifacts/18355538742) — Debug APK, build info and SHA-256 file.
- [Post-cleanup Project Control CI #1550](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53031281423) — Project Control/source-scope passed after the Android workflow was restored to manual-only; application skipped for docs/control-only changes.

- **Project Control chronology and task registry still need synchronization:** `runs.jsonl` remains at 319 records ending with `RUN-CI-1541-PC`; `state.json` still reports #1538 as the latest full application run and #1545 as the latest Project Control validation. The canonical `tasks.json` still has TASK-013 OPEN and TASK-012 DEFERRED from the older registry snapshot, although the tested source and CI #1595 report record the player-feedback UI and four-level CPU benchmark. CI #1595 and its artifact are reconciled in the audit report, but the append-only control ledger, task/finding records and five generated views have not been synchronized to #1595. Treat the audit report and actual source/tests as current implementation evidence; do not treat the generated Snapshot or task registry as current until the control-only migration is regenerated and checked.

- [Latest control-only verification — CI #1548](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53027474687) — Project Control and source-scope passed against the final 319-record ledger; all five generated views were current (canonical digest `295417951b50fbecb2c0f9a9015915a291dad105d2a85b817a086fce335748b6`). The application job was skipped because this run only rechecked project-control/documentation changes; the full application suite remains the CI #1538 result.


- [Final post-sync CI #1545](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53027102174) — 319 records validated; all five generated views current; Project Control 5/5 and source-scope passed.


- [Post-sync CI #1541](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53025853721) — CI #1545 verified 319 records and all five views after recording the #1539 failure and #1541 pass.


- [CI #1538 post-validation and card provenance reconciliation](AUDIT/RECONCILIATION_2026-12-31_CI1538_POST_SYNC_AND_CARD_PROVENANCE.md) — closes TASK-006 only within reviewed scope and itemizes the 12 CDB and five Arabic gaps still tracked by TASK-007.


- [TASK-006 token/CDB/Fuzz-manifest provenance](AUDIT/RECONCILIATION_2026-12-31_TASK006_TOKEN_AND_MANIFEST_PROVENANCE.md) — #1537 confirms six authentic CDB token passcodes outside the manifest; 37 runtime token definitions vs 36 `token_no_script_required` classifications; 13 duplicated observed-passcode keys. The revised audit:cards output will supply exact record IDs and source detail in the next artifact. TASK-006 is DONE within the reviewed token/CDB/Fuzz-manifest provenance scope; follow-on CDB/Arabic/artwork gaps remain under TASK-007.
- [CI #1535–#1537 / TASK-003 source reconciliation](AUDIT/RECONCILIATION_2026-12-31_CI1535_1537_AND_TASK003_SOURCE_REVIEW.md) — append-only ledger reconciliation is included in the current batch; #1537 application job passed, overall workflow failed on two stale generated views. Post-sync Project Control validation was subsequently completed; see CI #1545 and the control-only CI #1550 post-cleanup check.

- [TASK-003 CI #1528–#1530 cross-controller and physical-label reconciliation](AUDIT/RECONCILIATION_2026-12-31_TASK003_CI1528_1530_CROSS_CONTROLLER_LABELS.md) — Subterror cross-controller passed; duplicate-code labels identify physical candidates; mandatory non-empty remains unproven.
- [31 December CI #1520–#1527 + SELECT_SUM #338–#341 reconciliation](AUDIT/RECONCILIATION_2026-12-31_CI1520_1527_PROJECT_CONTROL_SYNC.md) — 306 records; Fafnir overlay-material route passed; non-empty mandatory SELECT_SUM remains unproven.
- [CI #1301 full-gate + card coverage reconciliation](AUDIT/RECONCILIATION_2026-12-18_CI1301_FULL_GATE_AND_CARD_COVERAGE.md) — Monster Reborn/Flute and full quality gate passed on exact #2 HEAD `df1a8e13...`.
- [CI #1301 card coverage artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638/artifacts/17228521130) — 3,208 manifest records; only three local card-face matches, so Offline artwork is still open.

- [Offline resource/dependency inventory (18 Dec 2026)](AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md) — source-backed first-pass scan; current Solo offline readiness is not yet proven.


- [Project Snapshot](PROJECT_SNAPSHOT.md) — generated current status. Its HEAD field is the last fully validated code/test HEAD; documentation-only commits may follow it.
- [Project Mindmap source](project-control/generated/PROJECT_MINDMAP.mmd) · [SVG mindmap](project-control/generated/PROJECT_MINDMAP.svg) — generated visual map from the same task registry.
- [Project Inbox](PROJECT_INBOX.md) — generated capture buffer for new issues and ideas.
- [Open Items](project-control/generated/OPEN_ITEMS.md) — generated actionable queue.
- [Legacy Run Ledger snapshot](project-control/generated/RUN_LEDGER.md) — retained historical view only; not generated or current. The authoritative append-only run history is `project-control/runs.jsonl`.
- [Legacy handoff snapshot](project-control/generated/LATEST_HANDOFF.md) — retained historical snapshot only. Use `PROJECT_SNAPSHOT.md` and `project-control/tasks.json` for current status, and `AUDIT/HANDOFF_LATEST.md` for detailed chronology.

## Canonical records

- [Current state](project-control/state.json)
- [Tasks](project-control/tasks.json)
- [Findings / risks](project-control/findings.json)
- [Fix registry](project-control/fixes.json)
- [Decisions](project-control/decisions.json)
- [Inbox data](project-control/inbox.json)
- [Release gates](project-control/releases.json)
- [Append-only CI and diagnostic run ledger](project-control/runs.jsonl)
- [Data model and operating rules](project-control/README.md)

## Detailed evidence archive

| Master product wishes and execution order | `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md` |
| CI #1300 Monster Reborn root cause and repair | `AUDIT/RECONCILIATION_2026-12-18_CI1300_MONSTER_REBORN_POLICY_FIX.md` |
| PR #3 real-Core card regression port into #2 | `AUDIT/RECONCILIATION_2026-12-18_PR3_CARD_REGRESSION_PORT.md` |
| Historical main merge review — PR #3 vs branch #2, exact files, CI and mergeability conflicts | `AUDIT/RECONCILIATION_2026-12-18_MAIN_MERGE_REVIEW_PR3.md` |
| Purpose | Existing source of detailed evidence |
|---|---|
| Latest verified engine checkpoint — CI #1230 / Diagnostic #266 / Spirit Elimination MZONE SELECT_SUM | `AUDIT/RECONCILIATION_2026-12-14_CI1227_CI1230_DIAGNOSTICS262_265_SPACETIME_MZONE.md` |
| TASK-005 OCGCore message review — all 15 flags dispositioned; HAND_RES / PLAYER_HINT UI follow-up separated | `AUDIT/RECONCILIATION_2026-12-14_TASK005_OCGCORE_MESSAGE_REVIEW.md` |
| Earlier CI #1072 and Diagnostic #107 baseline | `AUDIT/RECONCILIATION_2026-12-11_CI1072_PROJECT_CONTROL_AND_DIAGNOSTIC_107.md` |
| Current/historical engine findings | `AUDIT/MASTER_AUDIT.md` and `AUDIT/HANDOFF_LATEST.md` |
| Inventory and subsystem review | `AUDIT/PROJECT_INVENTORY.md` |
| Audit-point reconstruction and ID boundaries | `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md` |
| Test history and exact outcomes | `PROJECT_TEST_RESULTS.md` and `AUDIT/RECONCILIATION_*.md` |
| Feature coverage and limitations | `PROJECT_FEATURE_MATRIX.md` |
| Repairs and remaining risks | `PROJECT_REPAIR_LOG.md` and `REMAINING_RISKS.md` |
| Project phase history | `docs/PHASE_LEDGER_0_100_2026-11-28.md` |
| Engine quality roadmap | `docs/ENGINE_QUALITY_ROADMAP_AR.md` |
| Full project audit (Arabic) | `docs/COMPLETE_PROJECT_AUDIT_AR.md` |
| Android performance plan | `docs/ANDROID_PERFORMANCE_PLAN_AR.md` |
| Ordered execution plan | `NEXT_STEPS.md` (historical detail retained; use generated Snapshot/Tasks for current active queue) |

## Source-of-truth rules

1. `project-control/*.json` owns the structured project-control state. `state.repository.branch_head` records the latest fully validated code/test HEAD, not necessarily a later documentation-only branch tip.
2. `project-control/runs.jsonl` is append-only and owns newly registered CI/diagnostic run records. Original GitHub run logs and historical reconciliation documents remain the evidence sources.
3. The generated Markdown/mindmap outputs are views, not independent ledgers.
4. Do not copy the same live task status manually into several documents. Link to its stable ID instead.
5. Historical documents are preserved as evidence, even where their old snapshot overlays are superseded. Use the exact current state in the generated Snapshot.
6. Distinguish project audit IDs (`#`), GitHub Actions run numbers, commit ancestry counts and project phase numbers. They are not interchangeable.
7. `node scripts/project-control.mjs --check` validates internal source/output consistency; it does not query GitHub. Before updating the current baseline, reconcile the actual branch, all new run outcomes (including cancellations/failures), and exact tested HEAD from GitHub.
8. No merge to `main`, production deployment or production code changes without the applicable review/approval gates recorded in the project.

## Validation and regeneration

```bash
node scripts/project-control.mjs
node scripts/project-control.mjs --check
```

The checker validates IDs, references, statuses, dates, SHA formats, exact tested HEADs and freshness of generated views. CI runs the same check. The initial registry deliberately covers the current control state and active queue only; bulk historical migration is a separate reconciliation task and must not be guessed.


## Repository branch policy

- Current intended branches: `main` and `audit/engine-quality-roadmap-20261123` (#2) only.
- Secondary branches and their dedicated comparison/archive documents have been removed. Do not follow historical branch inventories or links from archived notes.
- #2 is the sole development and verification branch. No merge or change to `main` without explicit approval.
- **GitHub protection status:** the branch listing returned `protected: false` for both refs. The separate branch-protection details endpoint returned 403 to the connected integration, so no active protection rules were independently inspected. Treat the no-touch rule for `main` as a project/process guardrail, not as a confirmed GitHub-enforced lock.

| Monster Reborn / Flute proof on #2 — CI #1304 | `AUDIT/RECONCILIATION_2026-12-18_MONSTER_REBORN_CI1304.md` |
| External/local resources and branch-knowledge reconciliation | `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` |

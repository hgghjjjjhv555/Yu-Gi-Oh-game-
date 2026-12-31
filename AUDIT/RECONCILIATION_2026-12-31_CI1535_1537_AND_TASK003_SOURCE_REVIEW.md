# CI #1535–#1537 reconciliation and TASK-003 source review

**Date:** 31 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Development branch:** `audit/engine-quality-roadmap-20261123`  
**Branch tip at review:** `f2d557ee10c7a71caf16076be9333650e32f54a3`  
**Last fully successful full workflow:** CI #1534 on tested code/test HEAD `9458a0f73a00a7a8dd7c72794f2734407093d753`  
**PR:** #2 — Open / Draft / Not merged

## 1. Executive status

The latest workflow in this review, CI #1537, is **overall FAILURE**, but its application-quality job completed successfully. The failing job was the separate Project Control freshness check. Do not label the entire workflow successful, and do not treat the Project Control failure as an engine-test failure.

The two stale generated outputs reported by CI #1537 were regenerated in documentation-only commit `f2d557e`. The checker has **not** been rerun on that commit, so post-refresh validation remains pending. The current canonical `project-control/runs.jsonl` still needs an append-only reconciliation entry for #1535–#1537; this report preserves their exact outcomes in the meantime.

## 2. Exact GitHub Actions outcomes

| Run | Tested HEAD | Workflow result | Project Control | Application-quality job |
|---|---|---|---|---|
| [CI #1534](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53005153665) | `9458a0f73a00a7a8dd7c72794f2734407093d753` | **SUCCESS** | PASS (pre-sync 309 records) | PASS |
| [CI #1535](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53006971310) | `fc62e94e2993a6a654f0597b4b7cde0eab71eedf` | **CANCELLED** | FAIL: `RUN-CI-1531.head_sha` did not resolve to a valid Git object | CANCELLED after the Project Control failure |
| [CI #1536](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53007920136) | `988ef409a1672648c1305fd189ddaa91fe9c3a45` | **CANCELLED** | FAIL: generated Project Control views were stale | CANCELLED |
| [CI #1537](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53008281640) | `40a7623d18beed54115c8d2fcd253640d7df2db5` | **FAILURE** | FAIL: `PROJECT_SNAPSHOT.md` and `project-control/generated/OPEN_ITEMS.md` stale or missing | **PASS — all 33 application job steps completed** |

CI #1535 source-scope detection passed; its Project Control validator failed on the malformed historical run SHA. The SHA was corrected in the subsequent source history to the existing commit `b0c3edbdfca26fdbf9fe4772c52c25e38a1c74f4`.

CI #1537's application job reported:
- Unit tests: **831 passed, 0 failed**.
- OCGCore/Duel integration: **153 passed, 0 failed, 2 optional skips** out of 155.
- Seeded OCGCore fuzz: **100/100 duels passed**.
- Production/offline build, self-check, browser/Phaser/DeckEditor regressions, local-only route acceptance, external HTTP/WebSocket denial, offline-only runtime checks and Android bundled-dist Chromium checks all completed successfully in the application job.
- Coverage manifest artifact: [card-coverage-manifest, artifact 18346939546](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53008281640).

The CI #1537 browser log also records a same-origin HTTP **504** in browser diagnostics while the route checks passed and `pageErrors` remained empty. Treat this as a non-blocking diagnostic that should be watched for recurrence, not as proof of zero browser console/network errors. The runner also emitted non-blocking Node deprecation warnings (`punycode`, `url.parse`) and a warning that actions pinned at v4 still target Node 20 while the runner forces Node 24.

## 3. GitHub Actions workflow inventory

The branch contains four workflow definitions, and the GitHub Actions workflow metadata reports all four as **active**:

| Workflow | File | State |
|---|---|---|
| Engine and Data Quality Gates | `.github/workflows/quality-gates.yml` | Active |
| SELECT_SUM pinned-Core order diagnostic | `.github/workflows/select-sum-core-diagnostic.yml` | Active |
| Android APK (offline Solo) | `.github/workflows/android-apk.yml` | Active |
| Local card image provisioning verification | `.github/workflows/local-card-image-setup.yml` | Active |

"Active" is the workflow enabled/disabled state, not a successful recent run. The latest run sequence actually verified here is CI #1534–#1537 for the quality-gates workflow; no APK build or local-card-image provisioning run was triggered during this review.

## 3. Generated-view repair and remaining governance gap

Commit [`f2d557e`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/f2d557ee10c7a71caf16076be9333650e32f54a3), message `fix(project-control): regenerate task projections from source data`, is a documentation-only child of the CI #1537 HEAD. It changes exactly:
- `PROJECT_SNAPSHOT.md`
- `project-control/generated/OPEN_ITEMS.md`

Both now carry the current source digest:
`ae17794a1471921ac4c56ba487fc27e26a92f0260d745ce9f2916e5d1ea0c0a3`.

The other generated views were not named by the CI #1537 freshness error. Because the follow-up commit only changes Markdown, the workflow's Markdown path-ignore means it did not create a fresh Project Control run. Therefore:
1. The two stale generated views are refreshed in Git.
2. A post-`f2d557e` `node scripts/project-control.mjs --check` result is **not yet recorded**.
3. The append-only `project-control/runs.jsonl` still ends at `RUN-CI-1534`; add #1535, #1536 and #1537 as separate historical records, preserving their cancelled/failed conclusions, then regenerate and validate all five project-control projections.
4. Keep `state.repository.branch_head` at the last fully validated code/test HEAD until a full application run verifies a newer code/test SHA. Do not replace it with a documentation-only commit.

No merge, main-branch update, production deployment or APK build was performed.

## 4. TASK-003 — additional source-level trace

Pinned engine source reviewed: [ygopro-core `baa3881d0bae48e9994f915f5c931be53c1ba8ef`](https://github.com/edo9300/ygopro-core/tree/baa3881d0bae48e9994f915f5c931be53c1ba8ef).

The Core implementation confirms that the mandatory-list protocol is real:
- [`libduel.cpp`, SetSelectedCard](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libduel.cpp#L2784) copies a card or group into `core.must_select_cards`.
- [`libgroup.cpp`, SelectWithSumEqual](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libgroup.cpp#L388) and [SelectWithSumGreater](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libgroup.cpp#L454) merge that mandatory group with the selectable candidates, remove duplicates from the optional candidate list, and pass the mandatory count into the Core selection processor.
- [`playerop.cpp`, SelectSum processor](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp#L781) serializes mandatory cards separately in `MSG_SELECT_SUM` and includes them in response validation.

This proves that the pinned Core has a functional mandatory-card protocol. It does **not** prove that an original official card script produces a live non-empty mandatory `SELECT_SUM` prompt.

Supplemental official-script search at CardScripts revision `8767d36053cf3efcc2d2cbd172772921d84c2ffc` returned two official `Duel.SetSelectedCard` call sites:
- [King Beast Barbaros, `official/c63972571.lua`](https://github.com/ProjectIgnis/CardScripts/blob/8767d36053cf3efcc2d2cbd172772921d84c2ffc/official/c63972571.lua#L37) sets the selected group inside an `aux.SelectUnselectGroup` constraint and calls `CheckWithSumGreater`.
- [Kozmo Dark Planet, `official/c85991529.lua`](https://github.com/ProjectIgnis/CardScripts/blob/8767d36053cf3efcc2d2cbd172772921d84c2ffc/official/c85991529.lua#L57) likewise uses `SetSelectedCard` with `CheckWithSumGreater` during `aux.SelectUnselectGroup`.

Neither call site invokes `SelectWithSumEqual` or `SelectWithSumGreater` as the resulting user prompt. The other indexed matches were unofficial scripts or the shared `proc_ritual.lua` helper; they do not establish the requested original official-card proof. This supplemental search does not replace the existing pinned CardScripts scan of 18 equal-sum and 5 greater-sum official call sites.

### TASK-003 disposition

- Mandatory `SELECT_SUM` is confirmed at the Core protocol level.
- An authentic official-card live prompt with non-empty `selects_must` remains **NOT PROVEN**.
- Synthetic callback/packed-value tests remain protocol tests, not evidence of an official card effect.
- TASK-003 stays **OPEN** and FND-002 stays **PARTIAL_NOT_PROVEN**. Do not manufacture CDB/Lua rows or mark it complete.

## 5. Next ordered actions

1. Append CI #1535–#1537 to `project-control/runs.jsonl`, regenerate the five views, and obtain a fresh Project Control check on the updated source.
2. Continue TASK-003 only if a new official script candidate can be traced from `SetSelectedCard` into a real `SelectWithSum*` prompt; otherwise preserve NOT PROVEN and move to the next evidence-backed data-provenance task.
3. Continue TASK-006 / TASK-007 provenance work without inventing card rows or artwork sources.
4. Track the non-blocking same-origin 504 and action/runtime deprecation warnings separately; do not change action versions without a reviewed compatibility update.

## Source references

- [Engine and Data Quality Gates workflow](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/.github/workflows/quality-gates.yml)
- [Project Control data model](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/project-control/README.md)
- [CI #1534](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53005153665)
- [CI #1535](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53006971310)
- [CI #1536](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53007920136)
- [CI #1537](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53008281640)
- [TASK-003 source coverage report](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/AUDIT/RECONCILIATION_2026-12-31_TASK003_SELECT_SUM_COVERAGE_EXTENSION.md)


## Follow-up batch — append-only ledger and post-sync gate

CI #1535–#1537 are now appended as separate immutable records in `project-control/runs.jsonl`. #1535 and #1536 were cancelled; #1537 is overall FAILURE (Project Control stale views) while its independent application job passed 33 substantive steps. The refreshed state/tasks/findings preserve CI #1534 as the last successful end-to-end workflow. Five generated views were regenerated from the canonical source in the same change. A post-sync full workflow remains pending.

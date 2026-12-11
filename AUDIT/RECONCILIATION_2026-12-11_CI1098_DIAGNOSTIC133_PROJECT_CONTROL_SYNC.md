# Reconciliation — CI #1098, SELECT_SUM Diagnostic #133, and Project Control synchronization

**Date:** 11 December 2026 (UTC)  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Latest fully tested code/test HEAD:** `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f`  
**Main HEAD:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR:** [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED

## 1. Disposition

The Project Control source records and current generated views have been reconciled to the latest completed full quality gate and paired pinned-Core diagnostic. The new run ledger preserves every intervening CI and diagnostic attempt from CI #1081 through #1098 and Diagnostic #116 through #133, including failures and cancellations. No failed or cancelled run was rewritten as success or omitted.

The branch is not merged. `main` remains unchanged. The Project Control reconciliation is documentation/control-only apart from a narrow correction to the generator's Release Gates row separator; no application runtime, duel-engine, official Lua, CDB or WASM source was changed in this reconciliation.

## 2. What was out of sync

Before this reconciliation:
- `project-control/state.json` still pointed to CI #1080 / Diagnostic #115 and tested HEAD `d53ee6809796e3dd20a0fe2982cbfff8696ba906`.
- `project-control/runs.jsonl` stopped at those same run records; the subsequent 36 workflow attempts were absent.
- `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md` and the three generated files under `project-control/generated/` reflected the older structured-source digest.
- A successful `--check` only proved that generated files matched the committed JSON/JSONL at that time. It did not prove that those inputs were current relative to GitHub's newer runs.
- `project-control/generated/RUN_LEDGER.md` and `LATEST_HANDOFF.md` were retained old snapshots, not outputs of the current generator. The Hub's previous descriptions could be read as live/generated status and were corrected.
- The generator used a literal backslash-n separator between Release Gate rows. It now uses actual line breaks, and the snapshot is regenerated from the corrected generator.

## 3. Reconciled workflow history

### Full quality workflow runs

| CI #1081 | SUCCESS (docs-only; full gate skipped) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48767054842) |
| CI #1082 | FAILURE (Taunt probe response-shape assertion) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48768057837) |
| CI #1083 | CANCELLED (during integration) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48768522695) |
| CI #1084 | FAILURE (unexpected SELECT_CHAIN prompt in probe) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48768584189) |
| CI #1085 | FAILURE (unexpected SELECT_IDLECMD prompt in probe) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48769108239) |
| CI #1086 | FAILURE (fixture's restricted-target expectation too narrow) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48769750529) |
| CI #1087 | FAILURE (test-file syntax error: unexpected else) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48770434921) |
| CI #1088 | CANCELLED (during integration) | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48775312941) |
| CI #1089 | CANCELLED; Project Control parse job failed | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48775598816) |
| CI #1090 | CANCELLED; Project Control parse job failed | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48775715083) |
| CI #1091 | CANCELLED; generated-output check failed | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48775964429) |
| CI #1092 | CANCELLED before jobs started | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776252199) |
| CI #1093 | SUCCESS, full 24/24 | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271938) |
| CI #1094 | CANCELLED during dependency installation | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778060382) |
| CI #1095 | CANCELLED during initial setup | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778112720) |
| CI #1096 | SUCCESS, full 24/24 | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778254898) |
| CI #1097 | CANCELLED before full gate completed | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785693235) |
| CI #1098 | SUCCESS, full 24/24; Project Control 5/5; scope 5/5 | [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785734258) |

Failure/cancellation classification:
- CI #1082: the Taunt cancellation probe expected a `null` ordinary Cancel response but observed `[0]`; this was an assertion about the probe response representation.
- CI #1084 and #1085: the direct Core probe encountered additional `SELECT_CHAIN / player 0` and `SELECT_IDLECMD / player 1` prompts it did not handle.
- CI #1086: the fixture expected only Feral Imp, while Core returned Feral Imp and Blue-Eyes White Dragon. The narrow expectation was not source-backed for that seeded state.
- CI #1087: `tests/integration/ocgcore.test.ts:5228` contained an unexpected `else`.
- CI #1089 and #1090: overall runs were cancelled; the Project Control validation jobs failed to parse `scripts/project-control.mjs` with `SyntaxError: Unexpected identifier 'project'`.
- CI #1091: the Project Control validator rejected stale `PROJECT_SNAPSHOT.md` and `RUN_LEDGER.md`; the latter was incorrectly treated as part of an earlier output set. It is now explicitly documented as a legacy snapshot, not a current generated output.
- CI #1094 and #1095: cancelled during dependency/initial setup; later quality gates did not complete.
- CI #1092: cancelled before GitHub reported any job.
- CI #1083, #1088 and #1097: cancelled before completion; their partial jobs are preserved in the run records.
- CI #1081: overall success, but the Node 24 full quality job was skipped by documentation-only scope detection. It is not counted as a full quality gate.

### SELECT_SUM diagnostic runs

| Diagnostic #116–#125 | SUCCESS, each focused run 15/15 steps and 1/1 test | Runs #116–#125, exact refs listed in `project-control/runs.jsonl` |
| Diagnostic #126–#127 | CANCELLED before job creation | Runs #126–#127 |
| Diagnostic #128–#129 | SUCCESS, focused pinned-Core diagnostic | [#128](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271843) · [#129](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778060379) |
| Diagnostic #130 | CANCELLED before job creation | Run #130 |
| Diagnostic #131–#133 | SUCCESS, focused pinned-Core diagnostic | [#131](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778254899) · [#132](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785693263) · [#133](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785734259) |

The run records include exact run IDs, job IDs when a job existed, tested commit SHAs, conclusions, source links and artifact IDs/digests where artifacts were available. A cancellation with no job is recorded without inventing a job ID.

## 4. Latest full quality gate — CI #1098

- Run: [48785734258](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785734258); quality job: `149985660039`.
- Exact tested HEAD: `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f`.
- Result: **SUCCESS, all 24/24 named Node 24 quality steps**. Project Control validation: 5/5. Source-scope detection: 5/5.
- Unit tests: **869/869 passed**.
- OCGCore/Duel integration: **177 passed, 0 failed, 1 separately executed diagnostic skip**.
- Seeded real-Core fuzz: **100/100 duels completed**, 71,639 prompts and submitted responses, zero rejected or unanswered responses.
- Projection checks: 71,739 field/chain snapshots; 7,012 Core chain links; 7,012 projected chain links; 7,040 projected chain-history links; 7,247 UID move checks; 2,948,806 projected-card checks; zero recorded chain-snapshot, UID or field-state mismatches.
- Preserved observations: 28 raw chain-history count differences; seven sessions without a separate CHAIN_END, all after terminal wins; zero such sessions after other termination. These are retained observations, not hidden or relabelled as mismatches.
- CPU benchmark: 50 valid mirrored pairs; Hard 79 wins / 21 losses, Normal 21 / 79. This is still the bounded depth-1 heuristic benchmark, not general strategic-quality proof.
- Production build, browser acceptance, DeckEditor, image-loader and local Worker/Relay/WebRTC/PrivateRoom/Lockstep gates passed.
- Manifest: 3,208 cards; 651 unique fuzz-observed passcodes, 645 manifest matches and six outside; three duplicate passcode rows. The six outside codes and duplicate classification remain open. Message matrix: 94 message types, 15 review_required flags; these flags are review prompts, not 15 confirmed defects.
- Artifact: [card-coverage-manifest #16524457033](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785734258/artifacts/16524457033), 2,605,044 bytes, SHA-256 `2cf3cc3dddf24999839e10d432f8fc9a13ec27066b52b783fb1adc65e2438ec8`, expires 25 December 2026 12:56:28 UTC.

## 5. Latest focused diagnostic — SELECT_SUM #133

- Run: [48785734259](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785734259); job: `149986684967`.
- Exact tested HEAD: `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f`.
- Result: **SUCCESS, 15/15 workflow steps and 1/1 focused test**.
- Natural Puppet Magic case: 4+2 exact sum accepted.
- Permuted candidate-order case: incomplete 4-only response caused Core RETRY; legal 3+3 was then accepted.
- Both real-script Mixed Zone cases had zero retries.
- Synthetic mandatory-list case emitted `must=1`; optional-only Level 3 was rejected by Core RETRY; mandatory Level 4 plus optional Level 2 was accepted. Adapter, CPU and Lockstep accepted within this synthetic contract.
- Artifact: [diagnostic #16523016649](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48785734259/artifacts/16523016649), 2,109 bytes, SHA-256 `d41aa4dfb8891937ec1eb0f6168cae52e8ee723f737c9dfc098de5d47da07b7b`, expires 10 January 2027 12:52:16 UTC.

**Scope boundary:** this proves the tested natural/permuted Puppet Magic behavior, two Mixed Zone cases and the synthetic mandatory-list contract only. It does not prove every official caller, mixed-controller combination or all SELECT_SUM branches. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

## 6. Source-change review

GitHub compare from the previously recorded full-gate HEAD `d53ee6809796e3dd20a0fe2982cbfff8696ba906` to `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f` reports 19 commits. In the compared file list, the only test/code path changed is `tests/integration/ocgcore.test.ts`; the other changes are audit documents and Project Control records/generator. No `src/` application runtime path, official Lua script, CDB file or WASM artifact changed in this interval.

The new probe work remains test-only. The Taunt cancellation result is **NOT_REPRODUCED** for a natural restricted-target Core RETRY: ordinary Core cancellation was accepted in the observed sequence. It does not close TASK-002.

## 7. Canonical file ownership and archive classification

| File/group | Owns | Rule |
|---|---|---|
| `project-control/state.json` | PR and last fully validated full/diagnostic baseline | Update only from exact GitHub run/head evidence |
| `project-control/tasks.json` | Active/deferred task queue | Stable TASK IDs; do not duplicate the live queue in historical docs |
| `project-control/findings.json` | Current findings and evidence limits | A finding is not automatically a task or confirmed defect |
| `project-control/fixes.json` | New structured fix records | Empty is intentional until historical fixes are migrated; legacy repairs remain in `PROJECT_REPAIR_LOG.md` and audit reports |
| `project-control/inbox.json` | New emergent items awaiting triage | Empty is intentional; do not move existing roadmap tasks into it |
| `project-control/runs.jsonl` | Append-only CI and diagnostic chronology | Preserve success, failure and cancellation; add corrections as new records |
| Generated five-file set | Snapshot, Inbox, Open Items, mindmap source and SVG | Regenerate from canonical JSON/JSONL; do not edit output manually |
| `generated/RUN_LEDGER.md`, `generated/LATEST_HANDOFF.md` | Old retained snapshots | Not live and not generated by the current script; preserved with explicit archive warnings |
| `AUDIT/HANDOFF_LATEST.md`, reconciliation reports | Detailed chronology and evidence | Append; do not replace the historical record |
| `NEXT_STEPS.md`, `CURRENT_STATE.md`, `PROJECT_TEST_RESULTS.md`, feature/inventory reports | Detailed historical evidence plus links to live control | Their dated historical snapshots are not independent live queues |

### Important validator boundary

`node scripts/project-control.mjs --check` validates record IDs, references, allowed values, exact internal latest-run/state agreement and freshness of the five generated outputs. It **does not query GitHub** and therefore cannot independently detect new external runs or a changed remote branch. The GitHub reconciliation step must happen before source JSON/JSONL is updated and the generator is run.

The field `state.repository.branch_head` is the latest fully validated code/test HEAD recorded by the project. Documentation-only commits may follow it; do not describe it as a live remote-tip query.

## 8. Current task queue and next order

The task registry was already correctly classified and was not rewritten to make the new report look complete:
1. **TASK-001 — DONE**, only for the separate pinned-Core source-departure-during-chain and existing target-departure cases in its recorded acceptance scope. FND-001 remains PARTIAL.
2. **TASK-002 — IN_PROGRESS**, search for a natural Core-generated restricted-target RETRY; keep adapter-injected negatives separate. If the bounded search produces no authentic reproducer, record NOT_REPRODUCED with exact cards/effects/HEAD rather than inventing a pass.
3. TASK-003 — SELECT_SUM official edge/caller reachability.
4. TASK-004 — ANNOUNCE_CARD opcode parity and Terra Firma prompt origin.
5. TASK-008 — relay trust boundaries and external NAT/STUN/TURN.
6. Then P2 data/message, physical Android/WebView, offline/local resources, privacy/performance/release gates; CPU strategy remains deferred until engine correctness is stable.

## 9. Governance and final state

- Current structured ledger has 56 run records: the previous 20 records plus all 18 CI runs #1081–#1098 and all 18 diagnostics #116–#133.
- The current generated source digest and five outputs are regenerated from the same canonical JSON/JSONL inputs.
- No historical audit report or repair history was deleted or bulk rewritten. No historical repairs were falsely imported into the new fixes registry.
- PR #2 remains OPEN / DRAFT / NOT MERGED. `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. No merge or deployment.
- Next engineering work remains TASK-002 after the Project Control synchronization commit is checked. Do not skip the documented evidence boundaries.

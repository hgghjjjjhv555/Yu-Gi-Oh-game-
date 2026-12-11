# Project-control reconciliation — CI #1111 / SELECT_SUM Diagnostic #146

**Date:** 11 December 2026 (GitHub UTC timestamps)  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Work branch:** `audit/engine-quality-roadmap-20261123`  
**Last fully validated code/test HEAD:** `58b336940dbf34cfc59c0e8e35f7a7c6232711d9`  
**Main HEAD:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR #2:** OPEN / DRAFT / NOT MERGED; no review submissions or threads observed.

## Executive result

The actual GitHub Actions history was reconciled against the structured project-control registry. The prior ledger had 58 records and stopped at CI #1099 / Diagnostic #134; this update appends every run from CI #1100–#1111 and Diagnostic #135–#146, including failures and cancellations. The ledger now has 82 records. Historical records were not rewritten or removed.

- [CI #1111](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411934) passed all 24/24 full-quality workflow steps on exact HEAD `58b336940dbf34cfc59c0e8e35f7a7c6232711d9`. Unit tests: 869/869; integration: 178 passed, 0 failed, 1 separately identified diagnostic skip (179 total); seeded OCGCore fuzz completed 100/100. The uploaded coverage artifact is ID `16552080040`, 2,623,334 bytes, ZIP SHA-256 `a53d97899c2d5dc44eb6805cbc375052e7fbb47e083aa806dcf899e1ca387f27`.
- [SELECT_SUM Diagnostic #146](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897) passed 15/15 workflow steps and 1/1 focused diagnostic test on the same exact HEAD. Artifact ID `16550386116`, 2,117 bytes, ZIP SHA-256 `522e564106c4179176948959256f3d7988ebf3ead98df4d3a8ec4e69cc368083`.
- CI #1111 changed only the test file `tests/integration/ocgcore.test.ts`; no production engine, official Lua, CDB, WASM or OCGCore source change is present in that commit.
- `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Draft/Open/Not merged; no deployment is evidenced.

## Full run reconciliation

All run numbers below are GitHub Actions numbers, not project audit-point IDs. Failed and cancelled attempts remain first-class records; they are not silently omitted.

| Workflow | Result | Run ID | Tested HEAD | Classification |
|---|---|---:|---|---|
| Diagnostic #135 | SUCCESS | [48824471709](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48824471709) | `be3095d14f2a` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1100 | FAILURE | [48824471726](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48824471726) | `be3095d14f2a` | Project-control generated-view validation failed; the full Node 24 application quality job was skipped. This is a documentation/control-output failure, not an engine test result. |
| Diagnostic #136 | SUCCESS | [48824746440](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48824746440) | `bdf9a67e109e` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1101 | FAILURE | [48824746623](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48824746623) | `bdf9a67e109e` | Project-control generated-view validation failed; the full Node 24 application quality job was skipped. This is a documentation/control-output failure, not an engine test result. |
| CI #1102 | FAILURE | [48824950669](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48824950669) | `e87b37833d33` | Project-control generated-view validation failed; the full Node 24 application quality job was skipped. This is a documentation/control-output failure, not an engine test result. |
| Diagnostic #137 | SUCCESS | [48824950903](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48824950903) | `e87b37833d33` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| Diagnostic #138 | CANCELLED | [48825136473](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825136473) | `4e8d9827a60d` | Workflow cancelled before a job was created; no diagnostic test result is available. |
| CI #1103 | FAILURE | [48825136538](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825136538) | `4e8d9827a60d` | Project-control generated-view validation failed; the full Node 24 application quality job was skipped. This is a documentation/control-output failure, not an engine test result. |
| Diagnostic #139 | CANCELLED | [48825321313](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825321313) | `a91ff71d5b75` | Workflow cancelled before a job was created; no diagnostic test result is available. |
| CI #1104 | FAILURE | [48825321317](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825321317) | `a91ff71d5b75` | Project-control generated-view validation failed; the full Node 24 application quality job was skipped. This is a documentation/control-output failure, not an engine test result. |
| Diagnostic #140 | SUCCESS | [48825505981](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825505981) | `21a7eeca3854` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1105 | FAILURE | [48825505984](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825505984) | `21a7eeca3854` | Project-control generated-view validation failed; the full Node 24 application quality job was skipped. This is a documentation/control-output failure, not an engine test result. |
| Diagnostic #141 | SUCCESS | [48825613435](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825613435) | `dbaad12ea953` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1106 | SUCCESS | [48825613441](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48825613441) | `dbaad12ea953` | Project-control validation and source-scope detection succeeded; the full Node 24 quality job was skipped because the change set was documentation/project-control-only. |
| Diagnostic #142 | SUCCESS | [48830970356](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48830970356) | `992676f2c0f7` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1107 | SUCCESS | [48830970437](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48830970437) | `992676f2c0f7` | Project-control validation and source-scope detection succeeded; the full Node 24 quality job was skipped because the change set was documentation/project-control-only. |
| Diagnostic #143 | SUCCESS | [48831819328](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48831819328) | `8f898dea74c6` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1108 | CANCELLED | [48831819354](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48831819354) | `8f898dea74c6` | Project-control and source-scope jobs passed; Node 24 quality job was cancelled during initial setup before engine/browser tests. |
| Diagnostic #144 | SUCCESS | [48831889105](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48831889105) | `8392cad05726` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| CI #1109 | FAILURE | [48831889155](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48831889155) | `8392cad05726` | Integration suite failed on a test-fixture identifier passed as a card passcode: BigInt('TASK002') threw in OcgDuel.run. This is a test harness defect, not evidence of a production engine mismatch. |
| CI #1110 | FAILURE | [48832527074](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48832527074) | `fc1b13ebb525` | Integration suite failed because the fixture expected Compulsory Evacuation Device to return Fusion Monster Elemental Hero Terra Firma to the human hand. The expected destination was wrong; the Fusion Monster must return to the Extra Deck. This is a fixture assertion error, not a demonstrated engine defect. |
| Diagnostic #145 | SUCCESS | [48832527247](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48832527247) | `fc1b13ebb525` | Focused pinned-Core SELECT_SUM diagnostic completed successfully; evidence is bounded to the cases in its artifact and does not prove overall SELECT_SUM parity. |
| Diagnostic #146 | SUCCESS | [48833411897](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897) | `58b336940dbf` | Pinned-Core diagnostic passed 15/15 workflow steps and 1/1 test. Natural Puppet Magic 4+2 accepted; permuted incomplete 4-only response caused Core RETRY then legal 3+3 accepted; authentic Mixed Zone retry counts [0,0]; synthetic must=1 contract rejected optional-only then accepted mandatory 4+optional 2. Adapter/CPU/Lockstep accepted within the synthetic contract. |
| CI #1111 | SUCCESS | [48833411934](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411934) | `58b336940dbf` | Full Node 24 quality gate passed 24/24 steps on the exact tested HEAD. |

### CI interpretation

- CI #1100–#1105 failed in project-control generated-view validation; the full application job was skipped. These were stale generated-output failures, not engine regressions. The #1100 log explicitly identified stale `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md` and `project-control/generated/PROJECT_MINDMAP.svg`.
- CI #1106 and #1107 passed project-control validation and source-scope detection. Their full Node 24 application job was skipped by the workflow's documentation-only classifier; they are not full app-quality passes.
- CI #1108 was cancelled during Node 24 setup. CI #1109 failed because a test fixture passed `TASK002` where `OcgDuel.run` converts card passcodes to BigInt. CI #1110 failed because the test expected a Fusion Monster to enter the hand; the correct destination is the Extra Deck. Neither failure demonstrates a production engine defect.
- CI #1111 corrected the test-only fixture and passed the complete gate.

### Diagnostic interpretation

Diagnostics #135–#137 and #140–#146 completed successfully. Diagnostics #138 and #139 were cancelled before GitHub created a job; no diagnostic test result exists for those two attempts. Diagnostic #146's trace records natural Puppet Magic exact-sum acceptance, a Core RETRY for the deliberately incomplete permuted response followed by legal 3+3 acceptance, zero RETRY in the two authentic Mixed Zone cases, and a separate synthetic mandatory-list contract. Synthetic mandatory-list evidence is not official-card caller evidence.

## MUST_ATTACK / TASK-002 evidence

CI #1111's test-only pinned-Core scenario exercises Terra Firma Gravity and Compulsory Evacuation Device after Core has selected the original restricted attack target. The Fusion target Elemental Hero Terra Firma leaves the field and returns to the Extra Deck; Blue-Eyes White Dragon remains as a decoy. Core does not reopen the original hint-549 target prompt, does not offer the remaining attackers against the decoy, and produces no rejected response in this scenario.

**Classification:** bounded NOT_REPRODUCED for this exact legal sequence. This does not prove that all MUST_ATTACK effects or lifecycle branches are free of natural RETRY. TASK-002 remains IN_PROGRESS; continue the bounded source-backed search and keep adapter-injected invalid responses as separate negative controls.

## SELECT_SUM / TASK-003 evidence

Diagnostic #146 preserves the same bounded distinctions: natural 4+2 exact-sum acceptance; candidate-permuted incomplete 4-only response -> Core RETRY -> legal 3+3 acceptance; two authentic Tokusano Mixed Zone cases with retry counts [0,0]; and a synthetic `must=1` fixture where optional-only selection retries and mandatory Level 4 + optional Level 2 is accepted. Adapter, CPU and Lockstep acceptance applies only to the tested synthetic contract. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

## Project-control synchronization

- Canonical state, task and finding records now point to exact tested HEAD `58b336940dbf34cfc59c0e8e35f7a7c6232711d9` and latest gates CI #1111 / Diagnostic #146.
- `runs.jsonl` is append-only: 24 records were added; previous 58 records were preserved. Total: 82.
- The five generated views were regenerated from canonical JSON/JSONL; the source digest is `3896d44a852007de87486ae5769902495c888111edb70aa5871a767c38f8bed4`.
- Historical migration remains `INITIAL_INDEX_ONLY`; this checkpoint does not claim every legacy audit/fix has been migrated. `PROJECT_INBOX.md` remains intentionally empty; no speculative items were promoted.
- Project-control validation in CI #1111 passed. The generated views are maintained as derived outputs, not edited as independent sources.

## Next steps

1. Continue TASK-002: source-backed search for a natural pinned-Core restricted-target RETRY; document searched effects/cards and exact HEAD. Do not promote adapter-injected invalid responses as natural Core behavior.
2. Continue TASK-003: real pinned-Core SELECT_SUM edge coverage, prioritizing mixed controllers, official non-empty mandatory caller reachability, pointer/order and zero-contribution boundaries.
3. Keep TASK-004/005 (ANNOUNCE_CARD and 15 message flags), TASK-006/007 (fuzz/CDB/Arabic/art provenance), TASK-008 (external network trust and NAT/TURN), TASK-009/010 (physical Android and offline/local resources), and TASK-011 (privacy/performance/release) in the ordered queue.
4. Keep TASK-012 CPU strategy work deferred until rules and prompt parity are stable.

## Scope and non-actions

This reconciliation changes project-control records and their generated documentation only. It does not change production behavior, official scripts, CDB, WASM, Core, dependencies or deployment configuration. No merge, main update or deployment was performed. PR #2 remains Open / Draft / Not merged.


## Follow-up validation of this reconciliation — CI #1112 / Diagnostic #147

- [CI #1112](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48845578365), job `150196915326`, completed SUCCESS on documentation HEAD `0b5848929f998cc0f10fb6459a7647760b99fd64`. The project-control validator and generated-view check passed; source-scope detection passed; the full Node 24 application quality job was skipped by the documentation-only classifier. This is a control/docs validation, not a second full app gate.
- [SELECT_SUM Diagnostic #147](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48845578392), job `150196915766`, completed SUCCESS (15/15 workflow steps; 1/1 test) on the same exact HEAD. Artifact `16556995576`, 2,109 bytes; ZIP SHA-256 `90c43e2840ad349c6892de69e9624ba504e8749f56c57a97c2c54fa2656bb64c`.
- Diagnostic #147 again records natural Puppet Magic 4+2 acceptance; a deliberately incomplete permuted 4-only response causes Core RETRY and legal 3+3 is accepted; the two authentic Mixed Zone cases report retry counts [0,0]. The synthetic `must=1` case separately retries an optional-only response then accepts mandatory Level 4 + optional Level 2; Adapter/CPU/Lockstep accept within that test contract. This remains synthetic contract evidence, not official-card caller reachability. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
- The structured ledger now contains 84 records, including CI #1112 and Diagnostic #147. Source digest after this append: `4349111f645256881208d315e9e9541a6e1d3de021917629105d24b244687b99`.
- No production source, official Lua, CDB, WASM or OCGCore change; no merge or deployment.

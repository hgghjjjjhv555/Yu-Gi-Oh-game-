# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-12T09:05:59Z · Source SHA-256: `c066a5d46ed38e7ea1cd089cc708053aa647dea6334360e01b13a52e0d7d0837`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Last fully validated code/test HEAD | `0c2d156b3d4377200c265317fc4c097171317645` |
| Main HEAD | `dea523b07dc69c222358606f8c5887d98094d956` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | Bounded search for a natural pinned-Core restricted-target RETRY after closing TASK-001 |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `0c2d156b3d4377200c265317fc4c097171317645` | [CI #1123](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467374) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `68f0de7500208dcefcb17120ee34c6ad74d20d4a` | [Diagnostic #159](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48955589561) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-002 — Search for a natural Core-generated restricted-target RETRY** (P1, IN_PROGRESS)

Continue the bounded search for a natural pinned-Core restricted-target RETRY after the new Malicious Fiend source-departure follow-up fixture passed CI #1123. The exact #1123 trace proves that after Compulsory Evacuation Device removes Malicious Fiend, Core offers the remaining Battle Ox and legal targets; Battle Ox attacks Kuriboh. No natural rejected response/RETRY occurred. Next probe source departure later during attack replay and simultaneous source+attacker departure using original pinned scripts; keep adapter-injected invalid-response controls separate. Do not close TASK-002 unless a natural Core RETRY is reproduced or the bounded search is formally concluded with a NOT_REPRODUCED report.

Evidence: `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`, `AUDIT/RECONCILIATION_2026-12-11_CI1080_TAUNT_CHAIN_AND_DECKEDITOR_SCROLL.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764458029`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411934`, `58b336940dbf34cfc59c0e8e35f7a7c6232711d9`, `AUDIT/RECONCILIATION_2026-12-12_CI1121_DIAGNOSTIC156_CI1122_DIAGNOSTIC157_CI1123_DIAGNOSTIC158_PROJECT_CONTROL_SYNC.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48953996987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467374`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467387`, `0c2d156b3d4377200c265317fc4c097171317645`

## Open task queue

| ID | Priority | State | Area | Task |
|---|---:|---|---|---|
| TASK-002 | P1 | IN_PROGRESS | Engine | Search for a natural Core-generated restricted-target RETRY |
| TASK-003 | P1 | OPEN | OCGCore | Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes |
| TASK-004 | P1 | OPEN | OCGCore | Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin |
| TASK-008 | P1 | OPEN | Network | Audit relay trust boundaries and external NAT/STUN/TURN behavior |
| TASK-005 | P2 | OPEN | OCGCore | Review all 15 OCGCore message-handler review_required flags |
| TASK-006 | P2 | OPEN | Data | Reconcile OCGCore fuzz passcode provenance and manifest exceptions |
| TASK-007 | P2 | OPEN | Data | Reconcile card CDB, Arabic text and artwork provenance |
| TASK-009 | P2 | OPEN | Platform | Validate real Android and WebView behavior on physical devices |
| TASK-010 | P2 | OPEN | Offline | Establish offline and local-resource completeness |
| TASK-011 | P2 | OPEN | Release | Define privacy, performance and release-readiness gates |

## Findings requiring attention

| ID | State | Area | Finding |
|---|---|---|---|
| FND-001 | PARTIAL | Engine | MUST_ATTACK effect-source/target lifecycle is not exhaustively covered |
| FND-002 | PARTIAL_NOT_PROVEN | OCGCore | SELECT_SUM overall parity remains PARTIAL / NOT_PROVEN |
| FND-003 | PARTIAL | OCGCore | ANNOUNCE_CARD opcode parity and Terra Firma prompt origin remain open |
| FND-004 | REVIEW_QUEUE | OCGCore | 15 OCGCore message matrix flags require review |
| FND-005 | COUNTS_RECONFIRMED_CLASSIFICATION_OPEN | Data | Fuzz-observed passcode provenance has unmatched entries to reconcile |
| FND-006 | LATEST_INVENTORY_REFRESHED_RECONCILIATION_OPEN | Data | CDB, Arabic text and artwork inventory needs refreshed provenance |
| FND-007 | PARTIAL | Network | Local multiplayer tests do not establish external relay trust or Internet NAT/TURN |
| FND-008 | NOT_RUN | Platform | Physical Android/WebView acceptance remains unverified |
| FND-009 | OPEN | Offline | Offline/local-resource completeness, privacy and release criteria remain open |

## Completed / deferred items

- TASK-001: Test MUST_ATTACK source and target departure through chain/replay (DONE)
- TASK-012: Improve CPU/AI strategic quality after engine rule correctness is stable (DEFERRED)

## Release gates

| Gate | State | Acceptance criterion |
|---|---|---|
| REL-GATE-001 — Automated build and browser regression baseline | BOUNDED_PASS | Exact tested HEAD passes full quality workflow including production build, app route tests, DeckEditor IO, image loader and automated browser checks. |
| REL-GATE-002 — Engine rule correctness and OCGCore parity | OPEN | All prioritized engine findings have reproduced regressions, source-backed behavior, real pinned-Core evidence and explicit bounded coverage; no unresolved critical rules mismatch remains. |
| REL-GATE-003 — External multiplayer security and connectivity | NOT_VERIFIED | Bad-signature and trust-boundary checks pass on every public receive path, with controlled external STUN/TURN/NAT validation and documented production-like evidence. |
| REL-GATE-004 — Physical Android/WebView and installable package | NOT_RUN | A reproducible installable build is tested on a documented physical Android device matrix, including touch, lifecycle, memory, assets and network transitions. |
| REL-GATE-005 — Offline/local resources and cold-start | NOT_RUN | All required runtime assets and dependencies are classified; cold start and representative duels pass without a network connection under declared offline scope. |
| REL-GATE-006 — Privacy, performance, dependency and release controls | OPEN | Privacy/data-minimization review, dependency/security review, cold-start/memory/frame-time budgets, artifact provenance and go/no-go rules are documented and measured. |

## Governance guardrails

- Historical reconciliation reports remain authoritative for their detailed evidence; this snapshot is a navigational/status index.
- Audit point IDs (#), GitHub Actions run numbers, Git commit counts, and project phases are separate counters.
- A test result is never generalized beyond its tested scenario and exact HEAD.
- INBOX capture does not automatically change the active roadmap.
- Generated output is reproducible; update source JSON/JSONL, then regenerate.

## Recent run ledger

| Record | Result | Run ID | Tested HEAD |
|---|---|---:|---|
| RUN-SELECT-SUM-159 | SUCCESS | 48955589561 | `68f0de750020` |
| RUN-CONTROL-1124 | SUCCESS | 48955589452 | `68f0de750020` |
| RUN-SELECT-SUM-158 | SUCCESS | 48954467387 | `0c2d156b3d43` |
| RUN-CI-1123 | SUCCESS | 48954467374 | `0c2d156b3d43` |
| RUN-CI-1122 | FAILURE | 48953996987 | `e3d4ceabbf42` |
| RUN-SELECT-SUM-157 | SUCCESS | 48953996979 | `e3d4ceabbf42` |

# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-13T09:08:01.987Z · Source SHA-256: `82c9663606b6a0ab921b028cbbed49b0514fe66452f7ff7575f8f2a4e0e42ec6`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Last fully validated code/test HEAD | `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13` |
| Main HEAD | `dea523b07dc69c222358606f8c5887d98094d956` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | Continue real pinned-Core SELECT_SUM parity work. First identify official Project Ignis CardScript callers that pass a non-empty mandatory (must) group; trace exact Lua caller arguments and whether its reachable field setup is reproducible. Then cover mixed controllers, card-pointer/candidate ordering, zone permutations and zero-contribution boundaries. Keep synthetic in-memory mandatory-list fixtures separate from official caller evidence. Prediction Ritual → Tarotrei greater-sum is evidence for an empty mandatory list only. Do not change production Adapter/Core behavior until a source-backed real-runtime mismatch is reproduced. |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13` | [CI #1148](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49086918393) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `b1ecccec42be3180cd16f36bef7258c34d29db2e` | [Diagnostic #189](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137147) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes** (P1, OPEN)

Continue real pinned-Core SELECT_SUM parity work. First identify official Project Ignis CardScript callers that pass a non-empty mandatory (must) group; trace exact Lua caller arguments and whether its reachable field setup is reproducible. Then cover mixed controllers, card-pointer/candidate ordering, zone permutations and zero-contribution boundaries. Keep synthetic in-memory mandatory-list fixtures separate from official caller evidence. Prediction Ritual → Tarotrei greater-sum is evidence for an empty mandatory list only. Do not change production Adapter/Core behavior until a source-backed real-runtime mismatch is reproduced.

Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`

## Open task queue

| ID | Priority | State | Area | Task |
|---|---:|---|---|---|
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
- TASK-002: Search for a natural Core-generated restricted-target RETRY (DONE)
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
| RUN-CONTROL-1154 | FAILURE | 49090137158 | `b1ecccec42be` |
| RUN-SELECT-SUM-189 | SUCCESS | 49090137147 | `b1ecccec42be` |
| RUN-SELECT-SUM-188 | SUCCESS | 49089755195 | `fda6c33d94d1` |
| RUN-CONTROL-1153 | SUCCESS | 49089755134 | `fda6c33d94d1` |
| RUN-SELECT-SUM-187 | SUCCESS | 49089414603 | `d28c1f35fdef` |
| RUN-CONTROL-1152 | SUCCESS | 49089414595 | `d28c1f35fdef` |

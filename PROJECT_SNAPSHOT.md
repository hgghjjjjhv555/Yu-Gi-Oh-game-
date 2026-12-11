# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-11T00:00:00Z · Source SHA-256: `6ffa8561a3f17b5820e56632bb6fdbe4fc00ce20e55b07330054b4faacf1bf86`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Branch HEAD recorded at snapshot | `c220e1a9b97362cb094b8996e0ae48114062d51e` |
| Main HEAD | `dea523b07dc69c222358606f8c5887d98094d956` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | MUST_ATTACK effect-source and target departure lifecycle through chain resolution and battle replay |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `4a86fc19c08aa2370720b5b3e12c0135130dd94d` | [CI #1072](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289345) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `c220e1a9b97362cb094b8996e0ae48114062d51e` | [Diagnostic #110](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48700897931) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-001 — Test MUST_ATTACK source and target departure through chain/replay** (P1, READY)

Add separate pinned-Core, test-only cases: (A) the effect source leaves before or during chain resolution while its target remains; (B) the target leaves while the source remains and the attack selection/replay is pending. Capture Core message order, physical field IDs, BattleCmd, target resolution and end state.

Evidence: `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`, `AUDIT/HANDOFF_LATEST.md`

## Open task queue

| ID | Priority | State | Area | Task |
|---|---:|---|---|---|
| TASK-001 | P1 | READY | Engine | Test MUST_ATTACK source and target departure through chain/replay |
| TASK-002 | P1 | OPEN | Engine | Search for a natural Core-generated restricted-target RETRY |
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

- TASK-012: Improve CPU/AI strategic quality after engine rule correctness is stable (DEFERRED)

## Release gates

| Gate | State | Acceptance criterion |
|---|---|---|
| REL-GATE-001 — Automated build and browser regression baseline | BOUNDED_PASS | Exact tested HEAD passes full quality workflow including production build, app route tests, DeckEditor IO, image loader and automated browser checks. |\n| REL-GATE-002 — Engine rule correctness and OCGCore parity | OPEN | All prioritized engine findings have reproduced regressions, source-backed behavior, real pinned-Core evidence and explicit bounded coverage; no unresolved critical rules mismatch remains. |\n| REL-GATE-003 — External multiplayer security and connectivity | NOT_VERIFIED | Bad-signature and trust-boundary checks pass on every public receive path, with controlled external STUN/TURN/NAT validation and documented production-like evidence. |\n| REL-GATE-004 — Physical Android/WebView and installable package | NOT_RUN | A reproducible installable build is tested on a documented physical Android device matrix, including touch, lifecycle, memory, assets and network transitions. |\n| REL-GATE-005 — Offline/local resources and cold-start | NOT_RUN | All required runtime assets and dependencies are classified; cold start and representative duels pass without a network connection under declared offline scope. |\n| REL-GATE-006 — Privacy, performance, dependency and release controls | OPEN | Privacy/data-minimization review, dependency/security review, cold-start/memory/frame-time budgets, artifact provenance and go/no-go rules are documented and measured. |

## Governance guardrails

- Historical reconciliation reports remain authoritative for their detailed evidence; this snapshot is a navigational/status index.
- Audit point IDs (#), GitHub Actions run numbers, Git commit counts, and project phases are separate counters.
- A test result is never generalized beyond its tested scenario and exact HEAD.
- INBOX capture does not automatically change the active roadmap.
- Generated output is reproducible; update source JSON/JSONL, then regenerate.

## Recent run ledger

| Record | Result | Run ID | Tested HEAD |
|---|---|---:|---|
| RUN-SELECT-SUM-110 | SUCCESS | 48700897931 | `c220e1a9b973` |
| RUN-CI-1075 | FAILURE | 48700897919 | `c220e1a9b973` |
| RUN-CI-1074 | FAILURE | 48700350414 | `6e9d4bda39de` |
| RUN-SELECT-SUM-109 | SUCCESS | 48700350412 | `6e9d4bda39de` |
| RUN-CI-1073 | FAILURE | 48700211976 | `f1d064af6517` |
| RUN-SELECT-SUM-108 | SUCCESS | 48700211963 | `f1d064af6517` |

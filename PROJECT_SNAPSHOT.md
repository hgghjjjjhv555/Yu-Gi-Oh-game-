# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-15T14:35:00.000Z · Source SHA-256: `ab6e4ee1b9d9b8f7f254101c099532a380c5e6aa97e3c78daaaa8f448080e9e4`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Last fully validated code/test HEAD | `fefb17a1af47129fa335d32bbe6453bdb8a7b710` |
| Main HEAD | `dea523b07dc69c222358606f8c5887d98094d956` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | TASK-008 IN_PROGRESS — relay trust boundaries reviewed; external Cloudflare TURN and independent-NAT proof remains outstanding. TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN for zero-contribution and pointer/zone-order cases. |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `fefb17a1af47129fa335d32bbe6453bdb8a7b710` | [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `c00758645e8d22a52c500b45abac6ce032a2b378` | [Diagnostic #291](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039212) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-008 — Audit relay trust boundaries and external NAT/STUN/TURN behavior** (P1, IN_PROGRESS)

Build an external TURN smoke test against the deployed /turn endpoint without logging credentials; force relay-only ICE in the test, confirm a real TURN candidate pair/data-channel exchange, then run two peers on independent egress/NAT paths. Also test multi-relay replay/dedup and Trystero 0.26.x/0.27.0 compatibility. Keep TASK-008 open until public relay and cross-NAT evidence exists.

Evidence: `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`, `AUDIT/HANDOFF_LATEST.md`, `AUDIT/RECONCILIATION_2026-12-15_TASK008_RELAY_TRUST_NAT_REVIEW.md`, `src/multiplayer/lobby.ts`, `src/multiplayer/client.ts`, `src/multiplayer/relays.ts`, `src/multiplayer/turnServers.ts`, `worker/index.js`, `worker/relay.js`, `wrangler.jsonc`, `scripts/test-worker-relay.mjs`, `tests/engine/turnServers.test.ts`, `tests/engine/lobby.test.ts`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039188`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039212`

## Open task queue

| ID | Priority | State | Area | Task |
|---|---:|---|---|---|
| TASK-003 | P1 | OPEN | OCGCore | Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes |
| TASK-008 | P1 | IN_PROGRESS | Network | Audit relay trust boundaries and external NAT/STUN/TURN behavior |
| TASK-006 | P2 | OPEN | Data | Reconcile OCGCore fuzz passcode provenance and manifest exceptions |
| TASK-007 | P2 | OPEN | Data | Reconcile card CDB, Arabic text and artwork provenance |
| TASK-009 | P2 | OPEN | Platform | Validate real Android and WebView behavior on physical devices |
| TASK-010 | P2 | OPEN | Offline | Establish offline and local-resource completeness |
| TASK-011 | P2 | OPEN | Release | Define privacy, performance and release-readiness gates |
| TASK-013 | P2 | OPEN | OCGCore | Expose HAND_RES and PLAYER_HINT feedback in the duel UI |

## Findings requiring attention

| ID | State | Area | Finding |
|---|---|---|---|
| FND-001 | PARTIAL | Engine | MUST_ATTACK effect-source/target lifecycle is not exhaustively covered |
| FND-002 | PARTIAL_NOT_PROVEN | OCGCore | SELECT_SUM overall parity remains PARTIAL / NOT_PROVEN |
| FND-003 | RESOLVED_WITHIN_REVIEWED_SCOPE | OCGCore | ANNOUNCE_CARD reviewed opcode/filter paths pass bounded pinned-Core parity |
| FND-004 | RESOLVED_WITHIN_REVIEWED_SCOPE | OCGCore | 15 OCGCore message matrix flags require review |
| FND-005 | COUNTS_RECONFIRMED_CLASSIFICATION_OPEN | Data | Fuzz-observed passcode provenance has unmatched entries to reconcile |
| FND-006 | LATEST_INVENTORY_REFRESHED_RECONCILIATION_OPEN | Data | CDB, Arabic text and artwork inventory needs refreshed provenance |
| FND-007 | PARTIAL | Network | Local multiplayer tests do not establish external relay trust or Internet NAT/TURN |
| FND-008 | NOT_RUN | Platform | Physical Android/WebView acceptance remains unverified |
| FND-009 | OPEN | Offline | Offline/local-resource completeness, privacy and release criteria remain open |
| FND-010 | OPEN | OCGCore | HAND_RES and PLAYER_HINT are parsed but have no player-facing duel UI |

## Completed / deferred items

- TASK-001: Test MUST_ATTACK source and target departure through chain/replay (DONE)
- TASK-002: Search for a natural Core-generated restricted-target RETRY (DONE)
- TASK-004: Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin (DONE)
- TASK-005: Review all 15 OCGCore message-handler review_required flags (DONE)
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
| RUN-SELECT-SUM-291 | SUCCESS | 49563039212 | `c00758645e8d` |
| RUN-CI-1256 | SUCCESS | 49563039188 | `c00758645e8d` |
| RUN-CI-1255 | SUCCESS | 49562656349 | `c0ec4b72e577` |
| RUN-CI-1254 | FAILURE | 49562437351 | `49ee7527f1a5` |
| RUN-SELECT-SUM-288 | SUCCESS | 49561436188 | `23230b5f6833` |
| RUN-CI-1253 | FAILURE | 49561435381 | `23230b5f6833` |

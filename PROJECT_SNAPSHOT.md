# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-14T19:02:27.310Z · Source SHA-256: `696a6244bd20a43a40d460a6266766aaf9a16386a6ba483970319d3f9d350f67`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Last fully validated code/test HEAD | `794939a33888a7be2429ddf93cfadf3ec7b9e0c1` |
| Main HEAD | `dea523b07dc69c222358606f8c5887d98094d956` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN after seven bounded original-script real-Core SELECT_SUM paths: Ritual Raven packed [8,1]; Benghalancer Link4; Protectcode Link3; Level Resist Wall Deck Level4; Jurrac Stego mixed Hand/Deck Level4; Spacetime GY Level4; Spirit Elimination-enabled Spacetime MZONE Level4. CI #1230 24/24 and Diagnostic #265 15/15 passed on exact HEAD 794939a33888a7be2429ddf93cfadf3ec7b9e0c1. Spirit Elimination moves Hand→SZONE→GY; its player effect enables face-up MZONE Level-2 Dinosaurs for Spacetime; Gallim+Stauriko accepted, retry0, both costs left MZONE, Stego summoned. The pinned scan of 18 Equal / 5 Greater callers found no official non-empty mandatory SELECT_SUM caller. Remaining: cross-controller, zero-contribution, exhaustive pointer/zone and universal parity. Next: source-backed preflight only, then TASK-005 15-message review. Fafnir remains blocked by four absent original CDB rows. |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `794939a33888a7be2429ddf93cfadf3ec7b9e0c1` | [CI #1230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `794939a33888a7be2429ddf93cfadf3ec7b9e0c1` | [Diagnostic #265](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes** (P1, OPEN)

Pinned official scan: 18 SelectWithSumEqual / 5 SelectWithSumGreater callers; no official non-empty mandatory SELECT_SUM caller. Seven bounded authentic original-script real-Core paths now pass: Ritual Raven packed [8,1]; Benghalancer Link4; Protectcode Talker Link3; Level Resist Wall Deck Level4; Jurrac Stego mixed Hand/Deck Level4; Spacetime GY Level4; Spirit Elimination-enabled Spacetime MZONE Level4. CI #1230 24/24 and Diagnostic #265 15/15 passed on exact HEAD 794939a33888a7be2429ddf93cfadf3ec7b9e0c1. MZONE trace: Spirit Elimination 69832741 Hand→SZONE→GY, live SELECT_SUM amount4/min2/max99, mandatory=[], Gallim+Stauriko Level2 from face-up MZONE, CPU/Adapter/Lockstep accepted, Core RETRY=0, materials left MZONE and Level4 Stego summoned. Next: source-backed preflight only for cross-controller/zero-contribution/pointer-zone cases; if no authentic official path exists, record boundary and proceed to TASK-005 15-message review. Keep OPEN / FND-002 PARTIAL_NOT_PROVEN. Fafnir blocked by four missing original CDB rows; no synthetic data or production change without reproduced mismatch.

Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`, `AUDIT/RECONCILIATION_2026-12-13_CI1162_DIAGNOSTIC196_197.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748`, `AUDIT/RECONCILIATION_2026-12-13_CI1165_1170_DIAGNOSTICS200_205.md`, `https://github.com/ProjectIgnis/CardScripts/tree/9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679`, `AUDIT/RECONCILIATION_2026-12-13_CI1171_1175_DIAGNOSTICS207_210.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121641906`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c1174075.lua`, `AUDIT/RECONCILIATION_2026-12-13_CI1182_DIAGNOSTIC217_RITUAL_RAVEN_PACKED_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266039`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266046`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c34334692.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c8198712.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1199_DIAGNOSTIC234_BENGHALANCER_LINK_VALUE.md`, `tests/integration/ocgcore-select-sum-link-value.test.ts`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c44478599.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c93896655.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c73345237.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c53129443.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c58036229.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1201_DIAGNOSTIC236_PROTECTCODE_LINK_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c86133013.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1203_DIAGNOSTIC238_LEVEL_RESIST_WALL_DECK_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882`, `AUDIT/RECONCILIATION_2026-12-14_CI1207_DIAGNOSTIC242_JURRAC_STEGO_MIXED_HAND_DECK.md`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c20568404.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c11012887.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c43332022.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c48411996.lua`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556`, `AUDIT/RECONCILIATION_2026-12-14_CI1212_CI1218_DIAGNOSTICS247_253_SPACETIME_TRANSCENDENCE.md`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c39041729.lua`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834165`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834252`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49307307796`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49307307786`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49308124398`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49308124034`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309143869`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309144002`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309668393`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309668311`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310210815`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310210764`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310745353`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310745137`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817549`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817558`, `project-control/generated/OPEN_ITEMS.md`, `AUDIT/RECONCILIATION_2026-12-14_CI1227_CI1230_DIAGNOSTICS262_265_SPACETIME_MZONE.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751`

## Open task queue

| ID | Priority | State | Area | Task |
|---|---:|---|---|---|
| TASK-003 | P1 | OPEN | OCGCore | Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes |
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
| FND-003 | RESOLVED_WITHIN_REVIEWED_SCOPE | OCGCore | ANNOUNCE_CARD reviewed opcode/filter paths pass bounded pinned-Core parity |
| FND-004 | REVIEW_QUEUE | OCGCore | 15 OCGCore message matrix flags require review |
| FND-005 | COUNTS_RECONFIRMED_CLASSIFICATION_OPEN | Data | Fuzz-observed passcode provenance has unmatched entries to reconcile |
| FND-006 | LATEST_INVENTORY_REFRESHED_RECONCILIATION_OPEN | Data | CDB, Arabic text and artwork inventory needs refreshed provenance |
| FND-007 | PARTIAL | Network | Local multiplayer tests do not establish external relay trust or Internet NAT/TURN |
| FND-008 | NOT_RUN | Platform | Physical Android/WebView acceptance remains unverified |
| FND-009 | OPEN | Offline | Offline/local-resource completeness, privacy and release criteria remain open |

## Completed / deferred items

- TASK-001: Test MUST_ATTACK source and target departure through chain/replay (DONE)
- TASK-002: Search for a natural Core-generated restricted-target RETRY (DONE)
- TASK-004: Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin (DONE)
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
| RUN-CI-1230 | SUCCESS | 49342865753 | `794939a33888` |
| RUN-SELECT-SUM-265 | SUCCESS | 49342865751 | `794939a33888` |
| RUN-CI-1229 | FAILURE | 49342002458 | `693d52479228` |
| RUN-SELECT-SUM-264 | FAILURE | 49342002432 | `693d52479228` |
| RUN-SELECT-SUM-263 | SUCCESS | 49340733804 | `a565840062b3` |
| RUN-CI-1228 | SUCCESS | 49340733773 | `a565840062b3` |

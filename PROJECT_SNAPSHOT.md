# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-31T19:40:00.000Z · Source SHA-256: `96f77046ba1b748d444c0043da2bf965d0d7d7a934a016b6551266bef1b089b4`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Last fully validated code/test HEAD | `0376b3ba8b0243276353e77ad58b640989d1501d` |
| Main HEAD | `e7ecd47924abd2d71ef61b1ba823856528bdbc03` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | CI #1538 full application quality passed on 0376b3ba8b0243276353e77ad58b640989d1501d. CI #1541 verified the 317-record post-sync ledger and five views; #1539 and #1541 verification records are now included in the ledger (319 total), so revalidation of this extended ledger is pending. TASK-006 DONE within reviewed provenance scope; TASK-003 OPEN / FND-002 PARTIAL_NOT_PROVEN; TASK-007 OPEN. |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `0376b3ba8b0243276353e77ad58b640989d1501d` | [CI #1538](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53018411413) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `d4e60f5bb6d3388f42537485756016fe13f99688` | [Diagnostic #341](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52968774700) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes** (P1, OPEN)

CI #1538 is the latest fully successful end-to-end workflow on tested HEAD 0376b3ba8b0243276353e77ad58b640989d1501d (831/831 unit; 153/155 integration with two optional skips; Fuzz 100/100; CPU 50/50; browser/offline/network-denial and Android bundled-dist Chromium passed). The pinned-source review still finds no authentic official non-empty SELECT_SUM selects_must prompt among 23 SelectWithSum* call sites and two SetSelectedCard scripts. Keep OPEN / FND-002 PARTIAL_NOT_PROVEN; continue only with source-backed official evidence.

Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`, `AUDIT/RECONCILIATION_2026-12-13_CI1162_DIAGNOSTIC196_197.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748`, `AUDIT/RECONCILIATION_2026-12-13_CI1165_1170_DIAGNOSTICS200_205.md`, `https://github.com/ProjectIgnis/CardScripts/tree/9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679`, `AUDIT/RECONCILIATION_2026-12-13_CI1171_1175_DIAGNOSTICS207_210.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121641906`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c1174075.lua`, `AUDIT/RECONCILIATION_2026-12-13_CI1182_DIAGNOSTIC217_RITUAL_RAVEN_PACKED_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266039`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266046`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c34334692.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c8198712.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1199_DIAGNOSTIC234_BENGHALANCER_LINK_VALUE.md`, `tests/integration/ocgcore-select-sum-link-value.test.ts`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c44478599.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c93896655.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c73345237.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c53129443.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c58036229.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1201_DIAGNOSTIC236_PROTECTCODE_LINK_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c86133013.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1203_DIAGNOSTIC238_LEVEL_RESIST_WALL_DECK_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882`, `AUDIT/RECONCILIATION_2026-12-14_CI1207_DIAGNOSTIC242_JURRAC_STEGO_MIXED_HAND_DECK.md`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c20568404.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c11012887.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c43332022.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c48411996.lua`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556`, `AUDIT/RECONCILIATION_2026-12-14_CI1212_CI1218_DIAGNOSTICS247_253_SPACETIME_TRANSCENDENCE.md`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c39041729.lua`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834165`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834252`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49307307796`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49307307786`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49308124398`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49308124034`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309143869`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309144002`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309668393`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49309668311`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310210815`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310210764`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310745353`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310745137`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817549`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817558`, `project-control/generated/OPEN_ITEMS.md`, `AUDIT/RECONCILIATION_2026-12-14_CI1227_CI1230_DIAGNOSTICS262_265_SPACETIME_MZONE.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751`, `AUDIT/RECONCILIATION_2026-12-15_CI1249_1252_DIAGNOSTICS284_287_SUBTERROR_CROSS_CONTROLLER_SELECT_SUM.md`, `tests/integration/ocgcore-ritual-forced-material.test.ts`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49556530588`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557294171`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557675504`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49556530369`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557294196`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49557675468`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326754`, `https://github.com/ProjectIgnis/scrapiyard/blob/681aacca04afd1b2dcaaf207d764fce6e50b3794/api/functions/Group/SelectWithSumGreater.yml`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c16719140.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c68005187.lua`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49561435381`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49561436188`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49562437351`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49562656349`, `AUDIT/RECONCILIATION_2026-12-31_CI1509_OFFLINE_LIFECYCLE.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52891083634`, `AUDIT/RECONCILIATION_2026-12-31_CI1510_PROJECT_CONTROL.md`, `AUDIT/RECONCILIATION_2026-12-31_CI1515_DIAGNOSTIC337_SELECT_SUM_TRACE.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435/artifacts/18302500248`, `AUDIT/RECONCILIATION_2026-12-31_CI1520_1527_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-31_TASK003_CDB_AND_ZERO_LOW_CORRECTION.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52970824932`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52907580215`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52967560138`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52968285184`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52968774700`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52995525905`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52998391551`, `src/ocgcore/choices.ts`, `tests/engine/selectSum.test.ts`, `src/i18n/locales/ar.ts`, `src/i18n/locales/de.ts`, `src/i18n/locales/es.ts`, `src/i18n/locales/fr.ts`, `src/i18n/locales/id.ts`, `src/i18n/locales/it.ts`, `src/i18n/locales/pt-BR.ts`, `src/i18n/locales/ru.ts`, `AUDIT/RECONCILIATION_2026-12-31_TASK003_CI1528_1530_CROSS_CONTROLLER_LABELS.md`, `AUDIT/RECONCILIATION_2026-12-31_TASK003_SELECT_SUM_COVERAGE_EXTENSION.md`, `AUDIT/RECONCILIATION_2026-12-31_CI1531_1534_SELECT_SUM.md`, `src/ocgcore/selectSum.ts`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53003803992`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53005153665`, `https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libgroup.cpp`, `https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp`, `AUDIT/RECONCILIATION_2026-12-31_CI1535_1537_AND_TASK003_SOURCE_REVIEW.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53018411413`, `AUDIT/RECONCILIATION_2026-12-31_CI1538_POST_SYNC_AND_CARD_PROVENANCE.md`

## Open task queue

| ID | Priority | State | Area | Task |
|---|---:|---|---|---|
| TASK-003 | P1 | OPEN | OCGCore | Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes |
| TASK-007 | P2 | OPEN | Data | Reconcile card CDB, Arabic text and artwork provenance |
| TASK-009 | P2 | OPEN | Platform | Validate real Android and WebView behavior on physical devices |
| TASK-011 | P2 | OPEN | Release | Define privacy, performance and release-readiness gates |
| TASK-013 | P2 | OPEN | OCGCore | Expose HAND_RES and PLAYER_HINT feedback in the duel UI |

## Findings requiring attention

| ID | State | Area | Finding |
|---|---|---|---|
| FND-001 | PARTIAL | Engine | MUST_ATTACK effect-source/target lifecycle is not exhaustively covered |
| FND-002 | PARTIAL_NOT_PROVEN | OCGCore | SELECT_SUM overall parity remains PARTIAL / NOT_PROVEN |
| FND-003 | RESOLVED_WITHIN_REVIEWED_SCOPE | OCGCore | ANNOUNCE_CARD reviewed opcode/filter paths pass bounded pinned-Core parity |
| FND-004 | RESOLVED_WITHIN_REVIEWED_SCOPE | OCGCore | 15 OCGCore message matrix flags require review |
| FND-005 | RESOLVED_WITHIN_REVIEWED_SCOPE | Data | Fuzz-observed passcode and manifest identities reconciled within reviewed scope |
| FND-006 | CI_1538_ITEM_LEVEL_GAPS_REFRESHED_REMAIN_OPEN | Data | CDB, Arabic text and artwork inventory needs refreshed provenance |
| FND-007 | DEFERRED_FEATURE_REMOVED | Network | Local multiplayer tests do not establish external relay trust or Internet NAT/TURN |
| FND-008 | PARTIAL | Platform | Physical Android/WebView acceptance remains unverified |
| FND-009 | PARTIAL_BOUNDED_PASS | Offline | Offline/local-resource completeness, privacy and release criteria remain open |
| FND-010 | OPEN | OCGCore | HAND_RES and PLAYER_HINT are parsed but have no player-facing duel UI |

## Completed / deferred items

- TASK-001: Test MUST_ATTACK source and target departure through chain/replay (DONE)
- TASK-002: Search for a natural Core-generated restricted-target RETRY (DONE)
- TASK-004: Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin (DONE)
- TASK-005: Review all 15 OCGCore message-handler review_required flags (DONE)
- TASK-006: Reconcile OCGCore fuzz passcode provenance and manifest exceptions (DONE)
- TASK-010: Establish offline and local-resource completeness (DONE)
- TASK-008: Audit relay trust boundaries and external NAT/STUN/TURN behavior (DEFERRED)
- TASK-012: Improve CPU/AI strategic quality after engine rule correctness is stable (DEFERRED)

## Release gates

| Gate | State | Acceptance criterion |
|---|---|---|
| REL-GATE-001 — Automated build and browser regression baseline | BOUNDED_PASS | Exact tested code/test HEAD passes all 36 Node quality-job steps: unit tests, full-source OCGCore/Duel integration, seeded fuzz, CPU benchmark, production/offline builds, Phaser/DeckEditor/app-route/DeckEditor IO/card-loader browser regressions, HTTP/WebSocket isolation, disabled Worker endpoint tests, Android WebView bundled-dist Chromium checks and generated coverage/message matrices. |
| REL-GATE-002 — Engine rule correctness and OCGCore parity | OPEN | All prioritized engine findings have reproduced regressions, source-backed behavior, real pinned-Core evidence and explicit bounded coverage; no unresolved critical rules mismatch remains. |
| REL-GATE-003 — External multiplayer security and connectivity | DEFERRED_FEATURE_REMOVED | Not applicable to this local-only Solo branch: no Multiplayer, public lobby, Nostr/WebRTC, TURN/relay, Discord account or online-statistics endpoints are shipped. Reopening requires a separate approved online-product scope and new external trust/NAT evidence. |
| REL-GATE-004 — Physical Android/WebView and installable package | NOT_RUN | A reproducible installable build is tested on a documented physical Android device matrix, including touch, lifecycle, memory, assets and network transitions. |
| REL-GATE-005 — Offline/local resources and cold-start | BOUNDED_PASS | Within local-only Solo scope, required runtime resources are local; trimmed OCGCore/WASM, UI/font/SFX/text assets, offline cache and Android WebView bundled-dist path load without runtime off-origin requests. Missing card-face art is an explicit supported fallback, not a required resource. |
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
| RUN-CI-1541-PC | SUCCESS | 53025853721 | `43d013dbc1ba` |
| RUN-CI-1539-PC | FAILURE | 53025040286 | `b16e9d9dc20d` |
| RUN-CI-1538 | SUCCESS | 53018411413 | `0376b3ba8b02` |
| RUN-CI-1537 | FAILURE | 53008281640 | `40a7623d18be` |
| RUN-CI-1536 | CANCELLED | 53007920136 | `988ef409a167` |
| RUN-CI-1535 | CANCELLED | 53006971310 | `fc62e94e2993` |

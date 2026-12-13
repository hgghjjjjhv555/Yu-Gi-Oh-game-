# Project Snapshot

> Generated from `project-control/*.json` and `runs.jsonl`. Do not edit manually.
> Updated: 2026-12-13T11:39:07Z · Source SHA-256: `99da6ad2782546ad4ea98398a777dc41ff5647ddd8dc26086a5333f9775aca8e`

## Current repository state

| Field | Verified value |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| Last fully validated code/test HEAD | `7849d0b07bdeb2e2bf85e98283074d320de12395` |
| Main HEAD | `dea523b07dc69c222358606f8c5887d98094d956` |
| PR | [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) — OPEN / DRAFT / NOT MERGED |
| Active workstream | Pinned CardScripts revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6 was source-scanned across all 18 official SelectWithSumEqual and 5 official SelectWithSumGreater call sites (23 official scripts; exact file list in the reconciliation report). None passes a non-empty mandatory group to SELECT_SUM. The only two official Duel.SetSelectedCard sites (King Beast Barbaros c63972571 and Kozmo Dark Planet c85991529) are used inside aux.SelectUnselectGroup with CheckWithSumGreater, not SELECT_SUM; proc_ritual.lua also uses SetSelectedCard only in CheckWithSumGreater and passes the ritual card as an exclusion to SelectWithSum*. Stop repeating the same caller search. Next investigate zero-contribution/packed alternate boundaries and mixed-controller/pointer/zone permutations only where an authentic official script can reach them; keep synthetic mandatory-list evidence API-contract-only and do not change production without a real Core mismatch. |

## Latest verified gates

| Gate | Result | Tested HEAD | Run |
|---|---|---|---|
| Full quality gate | SUCCESS | `7849d0b07bdeb2e2bf85e98283074d320de12395` | [CI #1170](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546786) |
| SELECT_SUM pinned-Core diagnostic | SUCCESS — bounded evidence | `7849d0b07bdeb2e2bf85e98283074d320de12395` | [Diagnostic #205](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679) |

**Full-gate boundary:** a passing workflow confirms its listed automated gates on this exact commit. It does not establish public Internet NAT/STUN/TURN, production deployment, physical Android/WebView acceptance, offline completeness, licensing, or exhaustive card-rule parity.

## Immediate next task

**TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes** (P1, OPEN)

Pinned CardScripts revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6 was source-scanned across all 18 official SelectWithSumEqual and 5 official SelectWithSumGreater call sites (23 official scripts; exact file list in the reconciliation report). None passes a non-empty mandatory group to SELECT_SUM. The only two official Duel.SetSelectedCard sites (King Beast Barbaros c63972571 and Kozmo Dark Planet c85991529) are used inside aux.SelectUnselectGroup with CheckWithSumGreater, not SELECT_SUM; proc_ritual.lua also uses SetSelectedCard only in CheckWithSumGreater and passes the ritual card as an exclusion to SelectWithSum*. Stop repeating the same caller search. Next investigate zero-contribution/packed alternate boundaries and mixed-controller/pointer/zone permutations only where an authentic official script can reach them; keep synthetic mandatory-list evidence API-contract-only and do not change production without a real Core mismatch.

Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`, `AUDIT/RECONCILIATION_2026-12-13_CI1162_DIAGNOSTIC196_197.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748`, `AUDIT/RECONCILIATION_2026-12-13_CI1165_1170_DIAGNOSTICS200_205.md`, `https://github.com/ProjectIgnis/CardScripts/tree/9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679`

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
| RUN-CI-1170 | SUCCESS | 49104546786 | `7849d0b07bde` |
| RUN-SELECT-SUM-205 | SUCCESS | 49104546679 | `7849d0b07bde` |
| RUN-CI-1169-ATTEMPT | FAILURE | 49104347272 | `e7cef63f9e19` |
| RUN-SELECT-SUM-204 | SUCCESS | 49104347193 | `e7cef63f9e19` |
| RUN-SELECT-SUM-203-ATTEMPT | CANCELLED | 49104323380 | `863302823407` |
| RUN-CI-1168-ATTEMPT | CANCELLED | 49104323361 | `863302823407` |

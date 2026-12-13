# Open Items Index

> Generated. Detailed evidence remains in the linked source reports.
> Source SHA-256: `f54692d719cac1012d27693114ae75ff9002317fa08843305b6c57917bc3f329`

## TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes

- Priority/state: P1 / OPEN
- Area: OCGCore
- Next action: The latest pinned-Core diagnostics confirm the natural Puppet Magic exact-sum order is accepted. The second permutation's single RETRY is deliberately induced by rejectFirst=true sending a known-invalid response before the valid response; it is not an order-caused mismatch. Ferret Flames is an authentic official opponent-side greater-sum path. No official live non-empty mandatory SELECT_SUM caller has been found in the reviewed pinned scripts; the synthetic mandatory group remains API-contract-only. Continue exact-revision caller scanning for non-empty must groups and zero-contribution packed alternatives, then build authentic pointer/zone permutations only from reachable official scripts. Do not change production behavior without a real-runtime mismatch.
- Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`, `AUDIT/RECONCILIATION_2026-12-13_CI1162_DIAGNOSTIC196_197.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748`
- Findings: FND-002

## TASK-004 — Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin

- Priority/state: P1 / OPEN
- Area: OCGCore
- Next action: Terra Firma prompt origin is resolved and the real-Core assertion passes. Existing official-script runtime coverage includes D.D. Designator (CPU and human, TYPE_EXTRA/ISTYPE/NOT) and Prohibition (CPU); pure evaluator tests cover arithmetic, logical/bitwise/shift, metadata predicates, getters, setcode subtype, alias/token flags and special exceptions. Next add real-Core coverage for Mind Crush's compound TYPE_EXTRA AND TYPE_MONSTER NOT filter and Question's opponent-side TYPE_MONSTER declaration, then verify Lockstep's shape-only acceptance followed by Core RETRY for an invalid declared code. Keep this task open until live script, human, CPU and Lockstep parity is evidenced.
- Evidence: `PROJECT_FEATURE_MATRIX.md`, `AUDIT/HANDOFF_LATEST.md`, `AUDIT/RECONCILIATION_2026-12-13_TERRAFIRMA_HINT501_AND_SYNC_1157_1158_192_193.md`, `https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L522-L546`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/constant.lua#L806`, `AUDIT/RECONCILIATION_2026-12-13_CI1159_APP_PASS_CONTROL_STALE_DIAGNOSTIC194.md`, `AUDIT/RECONCILIATION_2026-12-13_CI1160_APP_PASS_CONTROL_STALE_DIAGNOSTIC195.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589710`, `AUDIT/RECONCILIATION_2026-12-13_CI1162_DIAGNOSTIC196_197.md`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c33423043.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c15800838.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c38723936.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c64964750.lua`
- Findings: FND-003

## TASK-008 — Audit relay trust boundaries and external NAT/STUN/TURN behavior

- Priority/state: P1 / OPEN
- Area: Network
- Next action: Inspect bad-signature handling across Worker, Trystero and public-relay receive paths, then design external-network validation for STUN/TURN/NAT; do not treat local host-candidate success as public connectivity proof.
- Evidence: `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`, `AUDIT/HANDOFF_LATEST.md`
- Findings: FND-007

## TASK-005 — Review all 15 OCGCore message-handler review_required flags

- Priority/state: P2 / OPEN
- Area: OCGCore
- Next action: For each flagged message, trace Core writer to parser, state projection, UI, CPU, Lockstep and replay; classify it as covered, missing, or not applicable. A review flag is not automatically a confirmed defect.
- Evidence: `PROJECT_TEST_RESULTS.md`, `PROJECT_FEATURE_MATRIX.md`
- Findings: FND-004

## TASK-006 — Reconcile OCGCore fuzz passcode provenance and manifest exceptions

- Priority/state: P2 / OPEN
- Area: Data
- Next action: Classify the six observed-but-unmatched passcodes (29843092, 29843093, 29843094, 73915053, 73915054, 73915055) against their authoritative catalogue/CDB/script source and explain the three duplicate manifest rows; do not silently merge duplicate or external identities.
- Evidence: `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289345`, `PROJECT_TEST_RESULTS.md`, `AUDIT/PROJECT_INVENTORY.md`
- Findings: FND-005

## TASK-007 — Reconcile card CDB, Arabic text and artwork provenance

- Priority/state: P2 / OPEN
- Area: Data
- Next action: Recompute the catalogue/CDB/Arabic/art inventory from the latest manifest; classify name-only matches, missing rows, Arabic gaps, source-only art references, local file matches, remote fetchability and licensing as separate evidence categories.
- Evidence: `AUDIT/PROJECT_INVENTORY.md`, `PROJECT_FEATURE_MATRIX.md`
- Findings: FND-006

## TASK-009 — Validate real Android and WebView behavior on physical devices

- Priority/state: P2 / OPEN
- Area: Platform
- Next action: Define device/browser matrix, touch flows, memory constraints, lifecycle/background-resume behavior, asset loading and network transition tests; run on physical Android hardware rather than relying on desktop mobile emulation.
- Evidence: `PROJECT_FEATURE_MATRIX.md`, `AUDIT/HANDOFF_LATEST.md`
- Findings: FND-008

## TASK-010 — Establish offline and local-resource completeness

- Priority/state: P2 / OPEN
- Area: Offline
- Next action: Inventory every runtime resource and service call, classify local versus cloud dependency, then cold-start and play representative duels offline with missing-resource instrumentation and reproducible asset provenance.
- Evidence: `PROJECT_FEATURE_MATRIX.md`, `AUDIT/PROJECT_INVENTORY.md`
- Findings: FND-009

## TASK-011 — Define privacy, performance and release-readiness gates

- Priority/state: P2 / OPEN
- Area: Release
- Next action: Create explicit release checks for telemetry/data minimization, dependency/security review, cold-start and memory budgets, offline behavior, physical Android, network security, engine regression status and reproducible artifacts.
- Evidence: `REMAINING_RISKS.md`, `PROJECT_FEATURE_MATRIX.md`
- Findings: FND-009

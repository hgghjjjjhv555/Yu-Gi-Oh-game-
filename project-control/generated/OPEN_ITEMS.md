# Open Items Index

> Generated. Detailed evidence remains in the linked source reports.
> Source SHA-256: `5805fcb2065f8a5e0b258b211bac259f5076f5cac8dc0ef76e23d16c6e7fc4d3`

## TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes

- Priority/state: P1 / OPEN
- Area: OCGCore
- Next action: Pinned official scan remains 18 SelectWithSumEqual / 5 SelectWithSumGreater with no official non-empty mandatory SELECT_SUM caller. Five distinct authentic real-Core paths are proven: Ritual Raven packed alternative [8,1] sum 8; Benghalancer Link sum 4; Protectcode Talker Link sum 3; Level Resist Wall Deck-zone Level sum 4; Jurrac Stego exact Level sum 4 using one Jurrac from Hand and one from Deck after sending Jurrac Guaiba (Level 4) from Deck to GY. Jurrac prompt: Stauriko (Level 2, Deck) + Gallim (Level 2, Hand), no mandatory; Hard CPU/Adapter/Lockstep accepted; Core ACCEPT selected=2 mandatory=0 amount=4, retryCount=0. CI #1207 passed 24/24; Diagnostic #242 passed 15/15 and 4/4 focused tests. Next candidate: Spacetime Transcendence (official/c39041729.lua), cost selects exact Level sum from controller MZONE|GRAVE (minimum 2). Verify original pinned CDB rows for Spell, target Dinosaur and cost materials before building a real duel. Keep TASK-003 OPEN / FND-002 PARTIAL_NOT_PROVEN; no production change without reproduced mismatch. Fafnir remains NOT_RUNTIME_PROVEN due four missing original pinned CDB rows.
- Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`, `AUDIT/RECONCILIATION_2026-12-13_CI1162_DIAGNOSTIC196_197.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748`, `AUDIT/RECONCILIATION_2026-12-13_CI1165_1170_DIAGNOSTICS200_205.md`, `https://github.com/ProjectIgnis/CardScripts/tree/9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679`, `AUDIT/RECONCILIATION_2026-12-13_CI1171_1175_DIAGNOSTICS207_210.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121641906`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c1174075.lua`, `AUDIT/RECONCILIATION_2026-12-13_CI1182_DIAGNOSTIC217_RITUAL_RAVEN_PACKED_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266039`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266046`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c34334692.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c8198712.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1199_DIAGNOSTIC234_BENGHALANCER_LINK_VALUE.md`, `tests/integration/ocgcore-select-sum-link-value.test.ts`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c44478599.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c93896655.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c73345237.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c53129443.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c58036229.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1201_DIAGNOSTIC236_PROTECTCODE_LINK_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c86133013.lua`, `AUDIT/RECONCILIATION_2026-12-14_CI1203_DIAGNOSTIC238_LEVEL_RESIST_WALL_DECK_SUM.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882`, `AUDIT/RECONCILIATION_2026-12-14_CI1207_DIAGNOSTIC242_JURRAC_STEGO_MIXED_HAND_DECK.md`, `tests/integration/ocgcore-select-sum-link-value.test.ts`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c20568404.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c11012887.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c43332022.lua`, `https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c48411996.lua`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556`
- Findings: FND-002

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
- Next action: Recompute the catalogue/CDB/Arabic/art inventory from the latest manifest. Include the pinned-bundle gap: original CDB rows are absent for Drytron Mu Beta Fafnir, Drytron Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei, blocking the proposed real overlay-material ritual fixture. Classify name-only matches, missing rows, Arabic gaps, source-only art references, local file matches, remote fetchability and licensing as separate evidence categories; do not synthesize CDB rows.
- Evidence: `AUDIT/PROJECT_INVENTORY.md`, `PROJECT_FEATURE_MATRIX.md`, `AUDIT/RECONCILIATION_2026-12-13_CI1171_1175_DIAGNOSTICS207_210.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121641906`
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

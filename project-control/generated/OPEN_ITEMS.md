# Open Items Index

> Generated. Detailed evidence remains in the linked source reports.
> Source SHA-256: `48003d8cb198e522b9a5af005de05eb2d94bff010ec6f8f5475f98177f1ae10a`

## TASK-002 — Search for a natural Core-generated restricted-target RETRY

- Priority/state: P1 / IN_PROGRESS
- Area: Engine
- Next action: CI #1122 failed only this fixture at tests/integration/ocgcore.test.ts:6388 (exact HEAD e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0). It expected both Feral Imp and Kuriboh to remain in the post-source-departure hint-549 candidates; the actual Core trace exposed only Blue-Eyes White Dragon and Feral Imp. Dark Elf then attacked Feral Imp; the later Battle Ox prompt offered only Battle Ox and CPU selected no attack. rejected=[] throughout. The fixture title says natural Core retry, but the test never asserts a positive rejected response; this run neither reproduces RETRY nor proves the intended remaining-attacker follow-up. Treat this as a test setup/expectation mismatch, not a production defect. Before changing anything, capture/assert the initial field and card-move events to determine why Kuriboh is absent. If the goal is source-departure continuation, make that a separate bounded assertion with a verified legal decoy remaining; a natural-RETRY test must explicitly require rejected.length > 0 and record the exact repeated prompt fingerprint. Do not change production code without a real runtime regression.
- Evidence: `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`, `AUDIT/RECONCILIATION_2026-12-11_CI1080_TAUNT_CHAIN_AND_DECKEDITOR_SCROLL.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764458029`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411934`, `58b336940dbf34cfc59c0e8e35f7a7c6232711d9`, `AUDIT/RECONCILIATION_2026-12-12_CI1121_DIAGNOSTIC156_CI1122_DIAGNOSTIC157_CI1123_DIAGNOSTIC158_PROJECT_CONTROL_SYNC.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48953996987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467374`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467387`, `0c2d156b3d4377200c265317fc4c097171317645`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956583851`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956583874`, `4c95dead5de9e612e651a74c0f8e938db2082545`, `AUDIT/RECONCILIATION_2026-12-12_CI1128_DIAGNOSTIC163_PROJECT_CONTROL_SYNC.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48964573323`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48964573410`, `576a7719d5e06fd23b7147dd3c0176beaf967cc1`
- Findings: FND-001

## TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes

- Priority/state: P1 / OPEN
- Area: OCGCore
- Next action: Continue real pinned-Core investigation of mixed controllers, non-empty official mandatory groups, candidate/card-pointer ordering, zero-contribution boundaries and caller reachability. New bounded evidence: CI #1132 proved the authentic Prediction Ritual → Tarotrei SELECT_SUM greater-sum caller (amount=9, select_max=1) with an empty official mandatory list; Diagnostics #165/#168/#169 repeated Puppet Magic pointer-order/Core RETRY and Tokusano Mixed Zone cases. The synthetic mandatory-list fixture remains API-contract-only, not official caller evidence. Keep TASK-003 OPEN and SELECT_SUM PARTIAL / NOT_PROVEN until each required edge is supported by official source and a real Core trace.
- Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411897`, `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`, `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517`, `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`, `ada78f92ccce426a80951d389fa25b052435480f`, `3275094111c9df83c76da0f65565ee3885d6972d`
- Findings: FND-002

## TASK-004 — Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin

- Priority/state: P1 / OPEN
- Area: OCGCore
- Next action: Build the opcode/candidate matrix across original scripts, local evaluator, human prompt, CPU and Lockstep; trace the 14 Terra Firma-related SELECT_CARD prompts to their actual writer/caller and classify each candidate.
- Evidence: `PROJECT_FEATURE_MATRIX.md`, `AUDIT/HANDOFF_LATEST.md`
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

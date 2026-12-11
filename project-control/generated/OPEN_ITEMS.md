# Open Items Index

> Generated. Detailed evidence remains in the linked source reports.
> Source SHA-256: `ef7ac3d1bbadc2e55f7bc0359c0ac8d42448f4cb1da8d39093d1181c08d56eb4`

## TASK-002 — Search for a natural Core-generated restricted-target RETRY

- Priority/state: P1 / IN_PROGRESS
- Area: Engine
- Next action: Continue a bounded source-backed search for an authentic legal effect sequence that makes pinned OCGCore reject a response with a restricted-target RETRY. Record Core's actual prompt/response order and reject reason; keep any adapter-injected invalid response as a separate negative control. If no legal natural reproducer is found in the bounded scope, document NOT_REPRODUCED with searched cards/effects and exact HEAD.
- Evidence: `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`, `AUDIT/RECONCILIATION_2026-12-11_CI1080_TAUNT_CHAIN_AND_DECKEDITOR_SCROLL.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764458029`
- Findings: FND-001

## TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes

- Priority/state: P1 / OPEN
- Area: OCGCore
- Next action: Continue real pinned-Core investigation of mixed controllers, non-empty official mandatory groups, candidate/card-pointer ordering, zero-contribution boundaries and caller reachability. Keep synthetic API-contract tests distinct from official live script evidence.
- Evidence: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`, `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`, `AUDIT/HANDOFF_LATEST.md`, `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893`, `AUDIT/RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md`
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

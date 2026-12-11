# Latest project handoff

> Generated for accurate continuation. Do not edit manually.
> Updated: 2026-12-11T02:33:21Z · Source SHA-256: `524d645a8d071af1fcef9e39aac4e203d25f4218c202090c3235322368a9c193`

## Repository baseline

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Branch: `audit/engine-quality-roadmap-20261123`
- Latest fully validated HEAD: `4a86fc19c08aa2370720b5b3e12c0135130dd94d`
- Main HEAD: `dea523b07dc69c222358606f8c5887d98094d956`
- PR #2: OPEN / DRAFT / NOT MERGED — https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2
- Latest full CI: [#1072](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289345) — SUCCESS
- Latest targeted diagnostic: [#107](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289349) — SUCCESS, bounded evidence

## Active workstream

**TASK-001 — Test MUST_ATTACK source and target departure through chain/replay** (P1/READY)

Add separate pinned-Core, test-only cases: (A) the effect source leaves before or during chain resolution while its target remains; (B) the target leaves while the source remains and the attack selection/replay is pending. Capture Core message order, physical field IDs, BattleCmd, target resolution and end state.

Acceptance: Each scenario is an isolated real pinned-Core regression fixture; expected rule behavior is established from original scripts; no production patch is made unless an official-rules mismatch is reproduced.

## Next queued work

1. **TASK-002 — Search for a natural Core-generated restricted-target RETRY** (P1/OPEN): Use a real legal effect and authentic prompt path; distinguish a natural player response rejected by Core from an Adapter-injected negative-control response. If no valid reproducer is found within a documented bounded search, record NOT_REPRODUCED rather than claiming coverage.

2. **TASK-003 — Extend SELECT_SUM real-Core edge coverage without overgeneralizing bounded passes** (P1/OPEN): Continue real pinned-Core investigation of mixed controllers, non-empty official mandatory groups, candidate/card-pointer ordering, zero-contribution boundaries and caller reachability. Keep synthetic API-contract tests distinct from official live script evidence.

3. **TASK-004 — Complete ANNOUNCE_CARD opcode parity and identify Terra Firma prompt origin** (P1/OPEN): Build the opcode/candidate matrix across original scripts, local evaluator, human prompt, CPU and Lockstep; trace the 14 Terra Firma-related SELECT_CARD prompts to their actual writer/caller and classify each candidate.

4. **TASK-008 — Audit relay trust boundaries and external NAT/STUN/TURN behavior** (P1/OPEN): Inspect bad-signature handling across Worker, Trystero and public-relay receive paths, then design external-network validation for STUN/TURN/NAT; do not treat local host-candidate success as public connectivity proof.

## Findings that must not be overclaimed

- **FND-001 — MUST_ATTACK effect-source/target lifecycle is not exhaustively covered: PARTIAL.** Do not generalize the tested Taunt activation-turn scenario to the complete MUST_ATTACK lifecycle.
- **FND-002 — SELECT_SUM overall parity remains PARTIAL / NOT_PROVEN: PARTIAL_NOT_PROVEN.** A successful diagnostic is not proof of universal SELECT_SUM correctness or official script reachability for every tested API contract.
- **FND-003 — ANNOUNCE_CARD opcode parity and Terra Firma prompt origin remain open: PARTIAL.** Do not infer full opcode coverage from the D.D. Designator/Prohibition/Terra Firma bounded cases.
- **FND-004 — 15 OCGCore message matrix flags require review: REVIEW_QUEUE.** Each flag needs writer/parser/UI/CPU/Lockstep/replay disposition before classification as a defect.
- **FND-005 — Fuzz-observed passcode provenance has unmatched entries to reconcile: COUNTS_RECONFIRMED_CLASSIFICATION_OPEN.** Keep unique observed codes, manifest rows and duplicate rows as separate denominators.
- **FND-006 — CDB, Arabic text and artwork inventory needs refreshed provenance: LATEST_INVENTORY_REFRESHED_RECONCILIATION_OPEN.** A resolver configured, source filename, or catalog row does not prove remote fetchability, local bundling, image correctness or licensing.
- **FND-007 — Local multiplayer tests do not establish external relay trust or Internet NAT/TURN: PARTIAL.** A local host-candidate test is not production network acceptance.
- **FND-008 — Physical Android/WebView acceptance remains unverified: NOT_RUN.** No physical device acceptance claim is made in this registry.
- **FND-009 — Offline/local-resource completeness, privacy and release criteria remain open: OPEN.** Do not claim full offline or release readiness from the current browser build or automated unit/integration gates.

## Evidence and history

- Detailed historical audit and repairs remain in `AUDIT/MASTER_AUDIT.md`, `AUDIT/HANDOFF_LATEST.md`, `AUDIT/PROJECT_INVENTORY.md`, `PROJECT_REPAIR_LOG.md` and the dated reconciliation reports.
- Audit point IDs, GitHub Actions run numbers, commit counts and project phase IDs are separate systems.
- The initial structured migration is intentionally partial; an empty fixes or inbox list is not evidence that no historical items exist.

## Execution guardrails

- Keep work on the audit branch; do not merge PR #2 or change main without explicit approval.
- Do not modify production engine/card scripts without a reproducible source-backed mismatch and a pinned-Core regression.
- Preserve failed fixture attempts and classify them accurately.
- Do not promote INBOX items into the roadmap without triage.
- Freeze branch writes during a full CI run because concurrency cancels prior runs on this branch.

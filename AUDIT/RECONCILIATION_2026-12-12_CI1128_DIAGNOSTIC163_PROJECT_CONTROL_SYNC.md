# Reconciliation — CI #1128 / Diagnostic #163 / Project Control Sync

Date: 12 December 2026  
Branch: `audit/engine-quality-roadmap-20261123`  
Validated code/test HEAD: `576a7719d5e06fd23b7147dd3c0176beaf967cc1`  
Main HEAD: `dea523b07dc69c222358606f8c5887d98094d956`  
PR #2: Open / Draft / Not merged

## Executive result

[CI #1128](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48964573323) passed all 24/24 quality workflow steps on exact HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`. [SELECT_SUM Diagnostic #163](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48964573410) passed all 15/15 workflow steps and its 1/1 focused test on the same HEAD.

CI #1128 passed 869/869 unit tests. OCGCore/Duel integration had 181 tests: 180 passed, zero failed, and one diagnostic-only skip. The new authentic pinned-Core simultaneous source/attacker departure fixture passed. It did **not** reproduce a natural restricted-target Core RETRY: Core accepted the responses, the remaining Battle Ox attacked Feral Imp, and the trace recorded `rejected=[]`. TASK-002 therefore remains IN_PROGRESS and FND-001 remains PARTIAL.

Diagnostic #163 repeated bounded SELECT_SUM evidence: Puppet Magic natural exact-sum 4+2 accepted; a permuted incomplete 4-only response caused Core RETRY and the subsequent valid 3+3 response was accepted; both authentic Tokusano Mixed Zone cases had zero RETRY. The mandatory-list fixture is synthetic API-contract evidence only. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.

## CI #1128 — full quality PASS

- Run ID `48964573323`; full Node 24 job `150601364232`; created `2026-12-12T10:42:14Z`, completed `2026-12-12T10:47:49Z`.
- Project Control job `150601301027` and source-scope job `150601301134` also completed successfully. These two jobs checked the pre-refresh 100-record ledger and generated views; they do not validate the 102-record reconciliation in this report.
- Exact tested HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`; **24/24 quality steps passed**.
- Unit: 869/869 PASS. Project self-check: 60 duels; P0 34 wins, P1 26 wins, 0 draws; average 12.7 turns.
- OCGCore/Duel integration: 181 total, 180 PASS, 0 FAIL, 1 diagnostic-only SKIP.
- Seeded real-Core fuzz: 100/100 duels; 71,639 submitted responses accepted; 0 rejected/unanswered; 71,739 snapshots; 7,012 Core/projected chain links; 7,040 projected chain-history links; 7,247 UID move identity checks; 2,948,806 projected-card checks; zero recorded mismatches. Retain 28 raw chain-history count differences and seven sessions without a separate CHAIN_END before terminal WIN as observations. The run observed 651 unique card codes.
- CPU benchmark: 50/50 valid mirrored pairs; Hard 79 wins / 21 losses; Normal 21 / 79; no draws. This remains the bounded depth-1 heuristic comparison.
- Production build passed. Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, Phaser image loader and local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep gates passed. Coverage manifest and message matrix generated.
- Manifest/matrix: 3,208 card records; 94 OCGCore message types; 15 review-required flags. These are review items, not 15 confirmed defects.
- Coverage artifact `16612363811`: 2,623,614 bytes; SHA-256 `f1a212d572b6c7b398861344cbe8095f2303084ceef7513831ceb3d097158acb`; expiry `2026-12-26T10:47:43Z`.

### New simultaneous MUST_ATTACK source + attacker departure case

Test: `pinned Core handles source and restricted attacker departure in the same authentic attack chain`, in `tests/integration/ocgcore.test.ts`.

The pinned original-script trace shows Dark Elf attacked Evil Hero Malicious Fiend. Compulsory Evacuation Device and Sakuretsu Armor were activated in the same attack-response chain. Sakuretsu resolved first and destroyed the exact Dark Elf attacker UID; Compulsory resolved second and returned the exact Malicious Fiend source UID to the Extra Deck. Core then offered the remaining Battle Ox; the follow-up hint-549 prompt exposed Blue-Eyes White Dragon, Feral Imp and Kuriboh; Battle Ox completed its attack against Feral Imp. The trace recorded `rejected=[]`.

This is a bounded PASS for this exact simultaneous departure/continuation case. It does not close all later replay-source-departure or natural Core RETRY variants.

## Diagnostic #163 — bounded SELECT_SUM PASS

- Run ID `48964573410`; job `150601317981`; completed `2026-12-12T10:44:21Z`; exact tested HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`.
- **15/15 workflow steps and 1/1 focused test passed**; both pinned diagnostic WASM variants built, wrappers were rebundled, and Core traces/field snapshots uploaded.
- Puppet Magic natural 4+2: ACCEPT. Permuted incomplete 4-only: Core RETRY; valid 3+3: ACCEPT.
- Two authentic Tokusano Mixed Zone cases: retry counts `[0,0]`.
- Synthetic mandatory-list API contract: optional-only RETRY, mandatory-plus-optional ACCEPT. This is not proof of an official live caller supplying a mandatory group.
- Trace: 95 Core lines and 38 Mixed Zone lines.
- Artifact `16612896225`: 2,109 bytes; ZIP SHA-256 `2e4adaaee79e7991ef03cdd2311bf4ebc7725be27ea212c26220fd78c7202eb1`; expiry `2027-01-11T10:44:16Z`.
- Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

## Project Control reconciliation

- Append-only ledger grew from 100 to **102 records** by adding `RUN-CI-1128` and `RUN-SELECT-SUM-163`. Earlier attempts and failures are preserved verbatim.
- `state.json` now records CI #1128 and Diagnostic #163 on exact tested code/test HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`. The later documentation commit is not substituted for the tested HEAD.
- TASK-002 incorporates the simultaneous departure evidence but remains IN_PROGRESS. FND-001 remains PARTIAL; FND-002 remains PARTIAL / NOT_PROVEN.
- REL-GATE-001 evidence is refreshed to CI #1128 but stays BOUNDED_PASS with the same external/device/offline limitations.
- No FIX record was added because this is test coverage, not a confirmed production repair. The historical fix corpus remains outside the initial migration. The empty INBOX is intentional and is not evidence that historical ideas or tasks do not exist.
- Expected counts: 12 tasks, 9 findings, 0 structured fixes, 4 decisions, 0 inbox items, 6 release gates and 102 run records.
- The five generated views are regenerated from the canonical JSON/JSONL sources using the repository generator's exact serialization and layout rules.

## Next sequence

1. TASK-002: probe source departure later during attack replay / remaining authentic original-script lifecycle cases. Keep Core RETRY distinct from injected negative controls. If the bounded search finds no reproducer, document the scope as NOT_REPRODUCED instead of claiming universal closure.
2. TASK-003: SELECT_SUM official caller reachability, mixed controllers, mandatory groups, pointer/order and zero-contribution boundaries.
3. TASK-004: ANNOUNCE_CARD opcode/candidate parity and Terra Firma prompt origin.
4. TASK-008: relay trust/signature boundaries and external NAT/STUN/TURN.
5. TASK-005: individually review the 15 OCGCore message-handler flags.
6. TASK-006/007: passcode, CDB, Arabic text, artwork provenance/fetchability/licensing.
7. TASK-009/010/011: physical Android/WebView, offline/local resources, privacy/performance and release gates. CPU strategy improvement TASK-012 stays deferred.

Local relay/WebRTC suites do not prove public networking. Chromium mobile emulation is not physical Android/APK acceptance. No offline-completeness, licensing, exhaustive rule parity or release-readiness claim is made.

PR #2 remains Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. No merge, main edit, production deployment or production-runtime change occurred.

## Required post-sync validation

CI #1128's Project Control check preceded this append and validated the prior 100-record source set, not the 102-record ledger and refreshed generated views. A follow-up documentation-only PR check must pass the structured-record validator, source-scope detector and all five generated-view checks before these files are considered verified.

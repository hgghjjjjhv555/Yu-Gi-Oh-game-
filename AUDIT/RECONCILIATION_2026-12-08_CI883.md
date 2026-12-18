# Reconciliation audit — 2026-12-08 (CI #883)

## Scope and evidence rules

This is a repository-backed reconciliation of the live audit branch, the other published branches, the audit ledgers, the relevant OCGCore/CPU source and integration fixtures, GitHub Actions run #883, its complete job-step list, job log and uploaded artifact metadata. It is not a claim that every one of the 3,208 cards or every possible OCGCore message/effect has been exhaustively behavior-tested.

Statuses used here:
- **PASS** — executed and passed on the named commit/run.
- **FAIL** — an executed assertion or gate failed; distinguish a test/fixture defect from a product defect.
- **CANCELLED / BLOCKED** — execution did not complete; never count as pass or code failure without evidence.
- **NOT_RUN / STATIC_ONLY** — not executed against the real runtime.
- **OPEN / NOT_PROVEN** — insufficient evidence to close the finding.

## 1. Repository and branch snapshot

Verified from GitHub at 2026-12-08:

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`.
- Active audit branch: `audit/engine-quality-roadmap-20261123`.
- Branch HEAD at the start of this reconciliation: `d07a3243543efb32bf352c79e5a6eeb01f8c44d9`.
- Latest source-code commit identified in the recent history: `4e422cca0c59be4cb29d07d9e0388a21fb1afce4` (ANNOUNCE_CARD human candidate filtering).
- Latest test/diagnostic commit exercised by CI #883: `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`.
- Comparing `f65f88d` to the branch HEAD shows exactly two later commits and only `AUDIT/HANDOFF_LATEST.md` and `AUDIT/MASTER_AUDIT.md` changed. No later source or test file change was found in that delta.
- Recursive tree: 638 paths; 3 branches exist: the active audit branch, `audit/r6-forensic-2026-11-22`, and `main`.
- Current compare to `main`: diverged, **1077 ahead / 2 behind**, merge base `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`; `main` HEAD `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 remains Open / Draft / Not merged. No merge, main update, or Production deployment is evidenced here.

The 1077-ahead value is Git ancestry only. It is not 1077 completed audit findings, nor does it establish that the conversational audit counter reached any particular number.

## 2. Full latest CI run — verified directly from run and job logs

**GitHub Actions #883** — run ID `48079343191`, created 2026-12-08 14:15:49 UTC, conclusion **SUCCESS**.

- Branch source/test head: `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`.
- PR workflow checked out merge ref `b18f7b365048cb59e3ce49346b561dc409007334` (PR #2 merge with current main base); this distinction matters when identifying the exact tested commit.
- Job `147522784443`: every listed step completed successfully, including Node 24 setup, locked install, pinned OCGCore data preparation, Unit, self-check, OCGCore/duel integration, seeded fuzz, CPU benchmark, production build, both Chromium browser regressions, Worker Relay, card manifest, message matrix, and artifact upload.
- Environment: Node `v24.22.3`, npm `11.19.1`; pinned ProjectIgnis data preparation reported 3,343 CDB rows and 2,683 Lua scripts.

### Executed results

| Gate | Actual result | Evidence |
|---|---:|---|
| Unit | **867/867 PASS** | 0 failed, cancelled or skipped |
| Project self-check | **PASS** | workflow step completed successfully |
| OCGCore + duel integration | **162/162 PASS** | 0 failed, cancelled or skipped |
| Seeded real OCGCore fuzz | **100/100 duels PASS** | 71,639 prompts/responses; 0 rejected; 0 unanswered |
| CPU benchmark | **100/100 PASS** | 50 mirrored pairs; 0 draws/rejections |
| Production build | **PASS** | build step completed successfully |
| Deck-top browser regression | **12/12 PASS** | real Vite app + Phaser DuelScene in Chromium |
| Card-image loader browser regression | **9/9 PASS** | real Phaser loader and local cross-origin HTTP fixture |
| Worker Relay / WebRTC / PrivateRoom / Lockstep | **PASS** | real local workerd, Durable Object, Trystero, Chromium WebRTC and real OCGCore WASM |
| Card manifest | **PASS / generated** | 3,208 catalog IDs |
| OCGCore message matrix | **PASS / generated** | 94 message types; 15 flagged for handler review |
| Artifact upload | **PASS** | artifact ID `16176541993`, 911,309 bytes; SHA-256 `7e46db3880a4692f8faa8915e1553f0f89a0e3f9a83eb3b80201bf2311b523aa` |

### Fuzz evidence — preserve the distinctions

- 100 requested / 100 run / 100 completed; 0 incomplete.
- 71,639 prompts, submitted responses and decision packets; 0 rejected and 0 unanswered.
- 71,739 field snapshots and chain snapshot checks; 0 chain snapshot mismatches.
- 7,012 Core chain links and 7,012 projected chain links checked; 7,040 projected chain-history links.
- 28 raw chain snapshot count differences were recorded, but the mismatch counter was **0**. These are not 28 state mismatches.
- 7,247 UID move-identity checks; 0 mismatches.
- 2,948,806 projected cards checked; 0 field-state mismatches.
- 74 negative Core LP snapshots were observed; these are engine-state observations and are not themselves a mismatch.
- 651 unique raw observed card codes; 0 repeated identical BattleCmd prompts beyond one.
- Seven chain sessions had no CHAIN_END because the duel reached terminal WIN; zero were left open after any other termination. Do not classify terminal WIN preemption as an orphan chain defect.

### CPU benchmark interpretation

- 50/50 valid mirrored pairs; each difficulty started first in 50 games.
- Hard: 79 wins; Normal: 21 wins; 0 draws; 0 incomplete pairs; 0 rejected responses.
- This is a comparative benchmark for the current one-ply CPU heuristic and test decks. It is not proof of optimal play, general AI strength, or balance across all decks/formats.

### Browser image-test boundary

The 9/9 browser image-loader scenarios prove CORS, decode, texture replacement, timeout, and destruction/lifecycle semantics using a deterministic local PNG fixture. The log explicitly says this does **not** prove external `wsrv.nl` availability, reliability, production artwork correctness, or licensing.

## 3. Terra Firma Gravity prompt investigation — diagnostic result now available

The #883 log printed the metadata that #882 had collected but not emitted:

- 14 repeated human selection prompts.
- Core message type: `SELECT_CARD`.
- Core player: `0`.
- Selection hint: `501`.
- Seven candidates per prompt; all seven candidate codes were `44095762`, mapped by the fixture to **Mirror Force**.
- The Terra Firma Gravity assertions themselves passed: original pinned Lua script present; Trap activated; both eligible Level-4 CPU monsters appeared in the real BattleCmd; M2 and EP exits were false while the forced attackers remained; hint-549 target list contained only Elemental Hero Terra Firma; both attacks resolved to that target; no Core RETRY.

**Classification:** the 14 prompts are no longer metadata-unknown. Their exact type/player/hint/candidate-code shape is known. Their causal origin and whether the fixture should answer them differently are still **OPEN / NOT_PROVEN**. The fixture's inert deck is made of Mirror Force copies, so the candidate identity alone does not establish a product defect or a Terra Firma effect interaction. Do not remove instrumentation or narrow the responder until the call path and prompt semantics are traced.

## 4. Data and asset reconciliation from #883 manifest

- Catalog: 3,208 unique IDs; runtime catalog 3,155; runtime token records 37; source-catalog-only records 16.
- Pinned OCGCore bundle: 3,343 CDB rows; 2,683 Lua scripts.
- 3,201 cards with passcodes; 3,183 exact CDB passcode matches; 16 name-only CDB matches remain unverified; 9 CDB missing/unavailable.
- 2,537 direct Lua scripts; 610 normal monsters and 36 tokens do not require per-card effect scripts.
- 775 source image references; 0 runtime art references in this manifest; 3 local filename/reference matches; external resolver configured for 3,201.
- Arabic name/text present for 3,190 passcode records; 11 passcode records lack Arabic text; 7 Arabic records have no passcode.
- Smoke exercised 1,115; OCGCore fuzz observed 648 cards.
- Manifest limitations are explicit: source image references do not mean local artwork exists; resolver configuration does not prove remote fetch success; name-only CDB/Lua matches are not verified; observed fuzz cards are not thereby behaviorally validated; MODE_GOAT/catalog presence does not imply modern format legality.

These are concrete data-reconciliation gaps, not all confirmed runtime defects. Prioritize exact missing CDB rows and Arabic passcodes, then image availability/licensing with real asset checks.

## 5. Worker Relay / Phase 100 evidence and boundary

The #883 Worker test passed using local Wrangler workerd, a real local Durable Object, local relay WebSocket, Trystero, Chromium WebRTC, PrivateRoom/Lockstep clients, and the pinned real OCGCore WASM:

- Two peers completed signaling, handshake and Lockstep exchange.
- Both peers reached ICE/connection connected states; the recorded successful candidate types were host/host and host/prflx. The ICE server list was empty.
- Both peers ran a real OCGCore duel through turn 85; each applied the same 530 ordered decision packets and agreed on terminal WIN/winner and public LP/deck/hand/field/graveyard/banished state.
- Mid-duel peer departure caused exactly one fail-closed host end; the peer connection closed.
- Local Worker /turn fallback, GET-only guard and fail-closed missing-rate-limiter guard passed.

**Not proven:** public STUN/TURN, relay candidates, Internet NAT traversal, separate physical networks/devices, production Cloudflare deployment/secrets, public Nostr relay, Discord OAuth/live auth, or production D1. Local host/prflx ICE is not TURN evidence. This run proves the local integration path only.

## 6. Reconciliation of prior failures and cancellations

Do not convert these attempts into product failures or erase them:

- CI #874: SELECT_SUM test assertion expected a boolean but the pinned Core emitted numeric `select_max=1`; the test contract was corrected and #875 passed. This was an assertion/fixture mismatch, not a confirmed engine defect.
- CI #878: test fixture lacked an event callback.
- CI #879: the optional losing-attack premise never reached target selection.
- CI #880: the human selection prompt was not handled by the fixture.
- CI #881/#882/#883 subsequently passed the Terra Firma runtime assertions and diagnostic sequence.
- CI #835/#836 were cancelled/incomplete around the long-running Fuzz stage; the later #883 run completed all 100 fuzz duels and every full-gate step. The earlier cancellation remains historical evidence and is not a current test failure.
- Earlier CI attempts #849/#850 also recorded fixture/test failures during ANNOUNCE_CARD coverage; later corrected test runs #851 and #883 passed the relevant full gate. Preserve failed attempts as history, but do not leave their superseded status as current.

## 7. Findings still open after the successful full gate

A green general-purpose CI suite does not close scenarios it did not exercise.

1. **CPU cancelled-attacker same-turn leave/return:** the `cancelledCpuAttacks` UID lifecycle remains STATIC_ONLY / NOT_PROVEN for a real Core sequence in which the CPU cancels a target, the same card leaves and returns, and Core grants a new legal attack. No production cleanup/change is justified yet.
2. **MUST_ATTACK_MONSTER matrix:** Taunt and Volcanic Doomfire/Terra Firma paths have real Core passes for the named scenarios. Still NOT_RUN: handler/effect source removal or expiry while attackers remain; multiple independent effect groups; restricted-target RETRY/stale identity; explicit CANNOT_M2 versus EP controls; Staunch Defender's attack-announcement/replay path; remaining no-target boundary.
3. **SELECT_SUM:** real tests cover Puppet Magic exact Level, Ritual Raven packed dual Ritual Level, and Black Luster Ritual numeric `select_max`. Full pointer-sorted/permutation parity, authentic zero-contribution and mandatory-selection edge cases, and consistent UI/CPU/Lockstep differential coverage remain open. Do not apply a simplistic zero-preserving sum algorithm.
4. **ANNOUNCE_CARD:** local opcode evaluator and human/CPU candidate filtering are implemented; D.D. Designator has real-Core coverage. Exhaustive parity for every opcode/flag used by all bundled scripts (including Prohibition and alias/token behavior) remains open.
5. **OCGCore message matrix:** 94 message types, 15 review flags. This is a static review queue, not 15 confirmed missing handlers. Each requires trace from Core output through parser/projection/UI/replay and an appropriate runtime test.
6. **Raw Fuzz codes:** six codes previously noted as not mapped to manifest passcodes remain unclassified; determine whether they are tokens/internal/aliases or missing catalog identities before edits.
7. **Data/assets:** 9 CDB missing/unavailable, 16 name-only unverified matches, 11 Arabic passcode gaps, 7 Arabic entries without passcodes, 0 runtime image refs in manifest and only 3 local image matches; validate source/license/actual fetch separately.
8. **External integrations and release:** public NAT/TURN, production Cloudflare, external auth/services, physical Android, offline asset completeness, low-end-device performance, APK/release validation remain unproven or not run.

## 8. Audit-number reconciliation (#964, #1013, #1050)

The repository's Master Audit contains a cumulative post-#963 appendix and explicitly records #964–#1013, including #968, #1013 reconciliation commit `82276ee8dd3d0f42fd28ed61db90b4ad5029639b`, and later M. sections. The current Master Audit/Handoff snapshots inspected here do not provide a source-backed individual ledger entry for **#1050**. GitHub's commit-ahead count (1077) and Actions run number (#883) are different counters and must not be used to infer the conversational audit number. Therefore #1050 is **not reconstructed from the repository evidence in this reconciliation**; this is a documentation traceability gap, not a claim that the work never happened.

## 9. Correct next execution order

1. Trace the 14 `SELECT_CARD/player=0/hint=501` Mirror Force prompts from Core request to the original script/call site; add a narrowly scoped assertion or fixture adjustment only after semantics are established.
2. Build the pinned-WASM `cancelledCpuAttacks` same-turn leave/return test. Capture raw Core BattleCmd list, phase-exit flags, card UID/object identity, accepted/rejected responses and post-return attack eligibility.
3. Continue MUST_ATTACK_MONSTER in source-backed order: Staunch Defender replay, effect-source removal/expiry, multiple independent effect groups, restricted RETRY and no-target/CANNOT_M2 controls.
4. Complete SELECT_SUM differential testing against exact pinned Core order and wire types across UI, CPU and both Lockstep decision paths.
5. Complete ANNOUNCE_CARD opcode-to-Core differential matrix for every bundled script usage; preserve D.D. Designator as already passing.
6. Classify the six raw codes and close exact CDB/Arabic gaps; then verify local/offline images and licensing rather than assuming the external resolver is sufficient.
7. Work through the 15 message-matrix review flags with runtime evidence; only then move to public integration tests with dedicated test credentials and explicit external environment.
8. After engine/data evidence is stable, proceed to Android physical-device, offline and release gates. Do not prioritize APK/UI polish ahead of these engine correctness gaps.

## 10. Repository changes made by this reconciliation

This report and linked ledger addenda are documentation-only. No `src/`, `tests/`, `main`, PR merge, deployment, or production behavior is changed. The exact documentation commit SHA is recorded by GitHub after the update; CI #883 remains the full-gate evidence for the unchanged source/test tree at `f65f88d`.

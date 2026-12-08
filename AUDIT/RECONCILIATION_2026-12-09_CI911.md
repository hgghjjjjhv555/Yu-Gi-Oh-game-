# CI #911 and current audit reconciliation — 2026-12-09

## Purpose and evidence boundary

This document reconciles the live audit branch after CI #911. It supersedes older status summaries that ended at CI #905 or described the cancelled-attacker same-turn leave/return test as absent. It does **not** rewrite historical findings, convert a CI run number into a conversational audit-point number, or claim that every untested route is closed.

Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`  
Branch: `audit/engine-quality-roadmap-20261123`  
Code/test head exercised by CI #911: `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`  
Workflow run: [CI #911 — 48175751264](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48175751264)  
Recorded workflow result: `completed / success`, 2026-12-08 22:22:59Z–22:36:40Z.  
Pull request: [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2), Open / Draft / Not merged.  
Main at this snapshot: `dea523b07dc69c222358606f8c5887d98094d956`. No merge, main update, or Production deployment is recorded.

The current branch tip was verified as `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42` immediately before this documentation-only reconciliation. The branch comparison at that check was 1126 ahead / 2 behind main; this is Git ancestry, not a count of completed findings. The documentation commit adding this report advances branch ancestry only.

## 1. CI #911 — exact run and gates

GitHub Actions identifies:
- Run number: **#911**; run ID: `48175751264`.
- Head branch: `audit/engine-quality-roadmap-20261123`.
- Exact tested HEAD: `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`.
- Event: `pull_request`; PR #2.
- Job: `147865192506`, completed successfully.
- All 19 substantive workflow steps completed successfully, including dependency lock install, pinned Project Ignis OCGCore preparation, unit/self-check/integration, Fuzz, CPU benchmark, production build, browser regressions, local relay integration, manifests and artifact upload.

| Gate | CI #911 result |
|---|---:|
| Unit tests | 867/867 PASS |
| Project self-check | PASS |
| OCGCore / duel integration | 163/163 PASS |
| Seeded OCGCore Fuzz | 100/100 duels PASS |
| CPU benchmark | 100/100 duels PASS |
| Production bundle | PASS (warnings noted below) |
| Phaser Deck-top browser | 12/12 PASS |
| DeckEditor desktop/mobile browser | PASS; 25 assertions, 0 failed |
| Phaser card-image loader browser | 9/9 PASS |
| Local Worker / Relay / Trystero / WebRTC / PrivateRoom / Lockstep | 39/39 PASS |
| Card/script/image/Arabic manifest | Generated |
| OCGCore message matrix | Generated: 94 types / 15 review-required |
| Artifact upload | PASS |

### Fuzz evidence

The CI log records:
- 100 requested / 100 run / 100 completed duels.
- 71,639 prompts, submitted responses and decision packets.
- 0 rejected responses; 0 unanswered prompts; 0 fuzz-guard surrenders.
- 0 BattleCmd no-progress duels; maximum identical BattleCmd prompts in one turn: 1.
- 71,739 field/chain snapshot checks; 0 normalized chain snapshot mismatches. The 28 raw count differences are normalized snapshot-count differences, not counted as mismatches by the enabled comparison gate.
- 7,247 UID move-identity checks; 0 mismatches.
- 2,948,806 projected cards checked; 0 field-state mismatches.
- 651 unique raw observed card codes.

These are strong aggregate regression results for the seeded corpus and the assertions that ran. They do not prove every card, prompt, or rules interaction.

### CPU benchmark boundary

The 100-duel comparison completed without draws or rejected responses. Hard recorded 79 wins / 21 losses; Normal recorded 21 wins / 79 losses. The benchmark uses the current depth-1 heuristic and judgement-noise distinction. It is not proof of optimal play, deep search, or universal AI strength.

### Browser scope

DeckEditor browser E2E passed 25 assertions in Chromium at desktop 1440×900 and mobile 390×844. Covered flows include startup, Title → Deck Builder, Setup → Edit Deck → Back, deck creation, card add/remove, Limited/Forbidden enforcement, save, rename, reopen, full reload persistence, dirty-state / keep-editing / discard, six-card mobile horizontal layout and vertical catalogue scrolling with incremental card batches. No uncaught browser page errors were reported.

The Settings assertion verifies that the panel opens and displays four saved preference controls plus a separate volume toggle; it does **not** prove that every setting can be changed and persisted. Delete deck, Import/Export, every other app route, native Android/WebView and physical-device behavior remain outside this gate. The Deck-top browser suite is 12/12; it is not a substitute for every live OCGCore transition.

### Local networking boundary

Worker / relay / Trystero / WebRTC / PrivateRoom / Lockstep passed 39/39 in the local test harness. Both browser peers use the local Worker relay and an empty ICE-server list. This does not prove public STUN/TURN, Internet NAT traversal across independent networks, production Cloudflare/D1, live OAuth, or public Nostr relay behavior.

### Build and artifact

Production build passed. The log still reports Vite configuration compatibility warnings and generated JavaScript chunks larger than 500 kB; these are follow-up performance/build hygiene, not a failed build.

- Artifact: `card-coverage-manifest`
- Artifact ID: `16224183945`
- Size: `1,309,625 bytes`
- ZIP SHA-256: `9fc721e555647ff4016b8a00f7c2ac63166fa949169ea5ba6e727353cc23235a`
- [Run and artifact area](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48175751264)

### Manifest and message inventory

The generated manifest reports:
- 3,208 unique IDs; 3,155 runtime catalogue cards and 37 token records.
- 3,343 CDB rows; 2,683 Lua scripts.
- 3,183 exact passcode/CDB matches; 16 name-only candidates remain unverified; 9 CDB records are missing/unavailable.
- 775 source image references, 0 runtime art references, 3 local image matches.
- 3,190 Arabic name/text records; 11 passcode gaps and 7 Arabic records without passcodes.
- Fuzz raw unique-code counter: 651; manifest OCGCore-fuzz-observed counter: 648. These counters have different aggregation semantics in the generated reports and remain an identity/provenance reconciliation item; do not subtract them and claim a definitive number of missing cards.
- Message matrix: 94 types, 15 review-required entries. These are review flags, not 15 confirmed product defects.

## 2. CPU cancelled-attacker lifecycle — updated source and test status

### Production source change

Commit `fb0ae063d0dfe7f942a99a309e43ff935705e0f2` modifies `src/ocgcore/duel.ts`:
- When an OCGCore `REMOVE_CARDS` message removes a card, its UID is removed from `cancelledCpuAttacks`.
- When an OCGCore `MOVE` moves a card from MZONE to a non-MZONE zone, the pending summon and cancelled-attacker marker for that physical card are cleared.
- The code comment records the intended lifecycle: leaving the Monster Zone and later returning makes that physical card eligible as a fresh Core-legal attacker.

The test was added/refined in `tests/integration/ocgcore.test.ts`; final test commit is `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`.

### What CI #911 actually proves

The test name is:

`a seeded cancelled CPU attacker is eligible again after same-turn MZONE leave and return`

The test uses the pinned OCGCore WASM for the actual duel and real Core MOVE / SELECT_BATTLECMD transitions. It captures one Battle Ox UID, places that UID into the adapter cancellation set directly as fixture setup, then uses a test-only in-memory Compulsory Evacuation Device script to return that same physical monster from hand to MZONE during the same turn. The test asserts:
- The card leaves MZONE and returns to MZONE.
- Both move events retain the same projected physical UID.
- The marker is absent after the return.
- The raw Core `SELECT_BATTLECMD` re-offers that same UID while face-up in Attack Position.
- The CPU accepts the attacker, receives the real target prompt, attacks Saggi the Dark Clown, and no Core RETRY occurs.

The test-only script is injected into the in-memory test bundle; this is not a change to the production card-script bundle.

### Exact status — do not overstate closure

| Sub-case | Status after CI #911 |
|---|---|
| Clear cancellation marker on MZONE → non-MZONE MOVE | PASS in the tested same-turn sequence |
| Clear marker on REMOVE_CARDS in production source | Implemented; no isolated regression assertion identified in this test |
| Preserve UID across the tested leave/return pair | PASS |
| Core re-offers the same returned face-up Attack-position attacker | PASS |
| CPU accepts and completes the returned attack without RETRY | PASS |
| Create the cancellation marker through a natural CPU Hint 549 target-cancel path, then leave/return | NOT_RUN / NOT_PROVEN |
| Prove the complete real-world sequence from natural cancellation through return | NOT CLOSED |

Therefore record this as **FIXED / RUNTIME-TESTED FOR SEEDED SAME-TURN MZONE RE-ENTRY**, not as proof that every natural hint-549 cancellation lifecycle has been exercised. The test is not a mocked message sequence; its setup seeds one internal state marker, while the card movements and Core choices are real.

The broader `#966` theory of a generic mandatory-attacker cancellation loop remains **NOT CONFIRMED AS A PRODUCT DEFECT**. The ordinary losing optional-attack fixture did not reach hint 549 because Core offered a phase exit. The Berserk Gorilla real-Core test covers its specific generic `EFFECT_MUST_ATTACK` case with `can_cancel=true`, valid target selection and no RETRY. Neither result proves all possible attack/replay transitions.

## 3. Reconciliation of the inherited findings

| Workstream | Current classification |
|---|---|
| #949–#954 / #962 ANNOUNCE_CARD | Local evaluator and human/CPU opcode filtering implemented; D.D. Designator real-Core CPU and human paths tested. Full parity across all opcodes used by bundled scripts remains OPEN. |
| #955 / #963 SELECT_SUM | Real pinned-Core Ritual Raven packed dual-value and Black Luster Ritual `select_max` tests pass; Puppet Magic prior test also exists. Core pointer/order permutation parity remains OPEN. |
| SELECT_SUM `selects_must` | No current bundled official/pre-errata script path was found that supplies forced materials immediately before a live SELECT_SUM prompt; retain STATIC_ONLY / NOT EXERCISED rather than inventing a card test. |
| SELECT_SUM zero contribution | Core rejects all-zero sum_param before emitting a prompt; official packed Ritual helper uses a positive low-half target level. A low-half-zero/high-half-positive official-card path was not found. No speculative production change. |
| #965–#967 MUST_ATTACK | Distinguish generic MUST_ATTACK from MUST_ATTACK_MONSTER. Specific Berserk Gorilla and Volcanic Doomfire assertions pass; not a complete transition matrix. |
| MUST_ATTACK_MONSTER | Volcanic Doomfire, Taunt restriction/phase exits/target departure/replay, and Terra Firma base assertions have Runtime evidence. Staunch Defender, effect-source removal, multiple groups and restricted RETRY remain open. |
| #966 cancellation loop | Candidate hypothesis, not a confirmed defect. Keep historic analysis; do not patch solely from the old theory. |
| cancelledCpuAttacks | Updated as described in section 2; natural Hint 549 origin path remains NOT_RUN. |
| #968 Fuzz diagnostics | Implemented in `tests/ocgFuzz.ts`: actor, prompt, response, BattleCmd fingerprint, attacker detail and repeat/no-progress guard. Present CI logs contain actor/prompt/response fields. No need to reimplement. |
| #964 / old Fuzz #837 | The historical 81/100 result remains historically true. Later 100/100 runs do not retroactively rewrite that run. |
| Terra Firma prompt origin | CI #883 trace classified 14 generic human prompts as SELECT_CARD, player 0, hint 501, seven Mirror Force candidates (code 44095762) each. Their origin remains OPEN / NOT_PROVEN; keep the trace until classified. |
| OCGCore message matrix | 94 message types / 15 review_required; review queue, not a count of defects. |
| Raw Fuzz / manifest | 651 vs 648 different counters; provenance reconciliation remains open. |
| #978 | No standalone verifiable entry was found in the reviewed central ledger; UNRECONSTRUCTED, not fabricated. |
| #1013 | Documentation reconciliation only; not a new Runtime test or production fix. |

Conversational audit point IDs, Git commit counts, Phase numbers and CI run numbers remain separate namespaces. CI #911 does **not** create a new conversational point #1014.

## 4. Corrected next-work order

1. **Staunch Defender real pinned-script attack-announcement/replay regression.** Capture the actual Core target list before/after replay, `can_cancel`, M2/EP flags, attacker and target identity, accepted response, RETRY behavior and final board. Do not assume generic MUST_ATTACK and MUST_ATTACK_MONSTER have identical phase-exit behavior.
2. **Finish the remaining MUST_ATTACK_MONSTER differential matrix:** Volcanic Doomfire continuous source removal, multiple independent effect groups, restricted-target RETRY, attacker/source removal and explicit CANNOT_M2 / EP controls. Keep each fixture tied to a current catalogue card and original pinned script where available.
3. **Complete cancelledCpuAttacks lifecycle coverage:** determine whether a natural hint-549 target cancellation can be combined with same-turn MZONE leave/return. Add a focused test only if the Core sequence is reachable; otherwise document NOT_APPLICABLE with raw Core prompts. Add an isolated REMOVE_CARDS cleanup assertion if that branch remains uncovered.
4. **SELECT_SUM order/permutation differential:** compare adapter validity and response indices against pinned Core prompt order. Do not manufacture an official `selects_must` or zero-contribution card case absent a bundled source path.
5. **ANNOUNCE_CARD opcode parity:** map opcode sequences actually emitted by bundled scripts to evaluator coverage and real-Core differential tests. Separately review whether CPU access to the opponent's deck list matches the intended game-information model.
6. **Terra Firma prompt trace:** identify the source of the 14 SELECT_CARD/hint-501 prompts before removing diagnostic logging or narrowing the responder.
7. **Data/message/security:** classify the 15 review flags individually; reconcile raw Fuzz code provenance; add direct bad-signature assertions for Worker and Trystero/public receive paths; preserve CDB/Arabic/art/licensing gaps.
8. **Remaining release proof:** exercise delete and Import/Export, all app routes and mutable Settings; Android/WebView and physical device; offline cold start; public STUN/TURN/NAT and production providers; RTL/accessibility and sustained performance.

### Guardrails

- No production rule change without a focused real pinned-Core regression and evidence of a mismatch.
- Do not weaken assertions to make CI green.
- Keep diagnostics that are still resolving an origin question.
- CI #911 remains valid for the exact source/test tree at `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`; the documentation-only reconciliation must not be described as a new source/test CI run.
- No main change, PR merge, Production deploy or external service use is implied by this report.

## 5. Canonical files and evidence links

- `AUDIT/MASTER_AUDIT.md` — M.26 current reconciliation.
- `AUDIT/HANDOFF_LATEST.md` — §55 next handoff.
- `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md` — post-range CI evidence addendum; no fabricated #1014.
- `AUDIT/PROJECT_INVENTORY.md` — latest CI inventory addendum.
- [CI #911](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48175751264)
- [Source fix fb0ae063](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/fb0ae063d0dfe7f942a99a309e43ff935705e0f2)
- [Test commit b56cdb7](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/b56cdb7367f11fdac659ceb88c7d4debbc2e5e42)
- [PR #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2)

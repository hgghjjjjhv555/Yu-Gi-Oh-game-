# Staunch Defender real-Core regression attempt — 2026-12-09

## Status at this snapshot

**Test committed; CI #912 in progress; no pass/fail conclusion yet.**

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Branch: `audit/engine-quality-roadmap-20261123`
- Test commit: `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`
- Changed source path: `tests/integration/ocgcore.test.ts` only.
- Workflow: [CI #912](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48189607022), run ID `48189607022`.
- Job ID: `147913667480`; observed status: `in_progress` at 2026-12-08 23:44:53Z. Logs were not yet downloadable at the time of this entry.
- PR #2 remains Open / Draft / Not merged. No production source, `main`, or Production deployment change.

This entry preserves the attempt and its pending state. It must not be described as a passing test until CI reports the final outcome.

## 1. Pinned original script evidence

The bundled project revision is ProjectIgnis/CardScripts commit `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

At that exact revision:
- Card: **Staunch Defender**.
- Project catalogue ID: `ygo_105737`.
- OCGCore passcode: `92854392`.
- Original script: `official/c92854392.lua`.
- Git blob: `2e678bdb9c6b0a37cd660007bc856e5920f4710e`.

Source behavior confirmed in the pinned script:
- Activation event: `EVENT_ATTACK_ANNOUNCE`.
- Condition: the current turn belongs to the opponent of the Trap controller.
- Target: one face-up monster controlled by the Trap player.
- On resolution, registers both `EFFECT_MUST_ATTACK` and `EFFECT_MUST_ATTACK_MONSTER` for the opponent's monsters.
- The target restriction uses `GetRealFieldID()` and the effect resets at the end of the Battle Phase.

The production card script was not edited or replaced.

## 2. Test fixture committed

New integration test:

`Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore`

The test:
- Asserts that the loaded bundle contains the original Staunch Defender passcode and the expected event/effect markers.
- Uses two CPU Battle Ox monsters and two face-up human monsters: Marshmallon and Blue-Eyes White Dragon.
- Lets the CPU announce a real attack, then activates Staunch Defender in the human chain window.
- Selects Blue-Eyes White Dragon through the actual human target prompt.
- Captures subsequent raw CPU `SELECT_BATTLECMD` messages and phase-exit flags.
- Captures actual CPU target prompts tagged with hint 549.
- Asserts that a mandatory attacker remains while `to_m2` and `to_ep` are false, that the Core target list is restricted to the selected Blue-Eyes, that a CPU attack resolves against that selected target, and that no Core response rejection / RETRY is observed.

The test uses the real pinned OCGCore WASM, original bundled card scripts and CDB. No mock Core messages and no production-code modification were added.

## 3. Current classification

| Item | Status |
|---|---|
| Exact pinned Staunch Defender script identified | PASS — SOURCE |
| Test code committed | PASS — COMMITTED |
| Local execution in this environment | NOT_RUN |
| CI #912 final result | PENDING / IN_PROGRESS |
| Production defect demonstrated | NOT ESTABLISHED |
| Production source change | NONE |

The test is intended to establish Core's actual post-announcement behavior. If CI fails, first classify whether the test premise/responder/expected replay timing is wrong or whether a genuine Core/adapter mismatch is demonstrated. A failed fixture alone is not a product defect.

## 4. Required follow-through

1. Read the complete CI #912 job log and identify the new Staunch Defender test line.
2. Verify the actual Core prompts, selected target, `to_m2` / `to_ep`, target list, attack events and RETRY/rejection outcome.
3. If the fixture assumption fails, preserve the failed attempt and refine only the test based on raw Core evidence.
4. Do not change `src/ocgcore/duel.ts`, `choices.ts`, or card scripts unless a specific production mismatch is demonstrated by a focused regression.
5. After a final test result, update MASTER_AUDIT, HANDOFF, PROJECT_INVENTORY and the audit-point reconciliation without creating a conversational point number from CI #912.

## 5. Links

- [CI #912](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48189607022)
- [Test commit](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf)
- [Pinned ProjectIgnis script](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c92854392.lua)
- [PR #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2)


## Outcome update — CI #912 failure and tracing follow-up (2026-12-09)

The earlier section 3 pending status is now superseded by the following exact result:

- CI #912 completed **FAILURE** on test commit `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`: Unit 867/867 PASS; project self-check PASS; OCGCore integration 163/164. The failing assertion was `Staunch Defender must offer the selected face-up Blue-Eyes target` inside the human select callback, `tests/integration/ocgcore.test.ts:3697`. The callback threw before printing any prompt candidates. Fuzz, CPU benchmark, build, browser, relay and manifest gates were skipped.
- This failure identifies a **test prompt-assumption gap**, not a proven engine defect. The raw failing run did not reveal whether the select prompt was Staunch Defender's own target request or another human selection.
- Trace follow-up test commit: `8c02262bf468a7bbb0228bebb4f9086fc6ebf727`. It captures prompt text/kind/candidates and raw SELECT_CARD / SELECT_CHAIN candidate details, and selects a legal fallback if Blue-Eyes is absent, so the later assertion can print the trace.
- No CI result was observed for the trace commit when this update was written. Its status remains **COMMITTED / CI NOT OBSERVED**. It is not a passing test.
- No production source changed. Keep the original failing attempt; do not erase it or turn it into a product bug claim.


## Operational correction — CI #913 cancellation

- CI #913 did start on trace-test commit `8c02262bf468a7bbb0228bebb4f9086fc6ebf727`, but it completed **CANCELLED**; Unit Tests were cancelled and every later test gate skipped. It is not PASS or FAIL.
- The workflow at `.github/workflows/quality-gates.yml` defines a branch-scoped concurrency group with `cancel-in-progress: true`. The audit branch was advanced to documentation commit `08df589b` while #913 was active, a timing consistent with this cancellation behavior.
- No source/test code changed in that docs commit. A current reconciliation commit triggers the next run on the latest PR head. Freeze all branch writes until it completes to avoid another concurrency cancellation.


## Final outcome — CI #916 PASS (2026-12-09)

This section supersedes all earlier pending/not-validated status language in this report; the chronology of failed and cancelled attempts remains intact.

### Exact CI result

- [CI #916](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48195168396): **SUCCESS**, run ID `48195168396`, tested code/test HEAD `33df45e662e4f5afc9856d91cbc93a559abd134b`, job `147932925464`.
- Unit 867/867 PASS; project self-check PASS; OCGCore integration 164/164 PASS; seeded Fuzz 100/100 PASS; CPU benchmark 100/100 PASS; production build PASS; Deck-top browser 12/12 PASS; DeckEditor 25 assertions / 0 failed PASS; image loader 9/9 PASS; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep gate PASS; manifest, message matrix and artifact upload PASS.
- The test line is recorded as: `✔ Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore`. Integration summary: 164 tests, 164 pass, 0 fail, 0 cancelled, 0 skipped.

### What the passing Staunch test demonstrates

The source is the original pinned `official/c92854392.lua` at ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`; catalogue `ygo_105737`, passcode `92854392`. It registers `EFFECT_MUST_ATTACK` and `EFFECT_MUST_ATTACK_MONSTER` for the selected face-up monster's real field ID after `EVENT_ATTACK_ANNOUNCE`.

CI #915 showed the first target prompt had `[Marshmallon, Blue-Eyes White Dragon]`, followed by two prompts containing `[Blue-Eyes White Dragon]` only. The first prompt occurs before the Staunch chain has resolved; the test's former assertion had incorrectly included it in the post-effect group. Commit `33df45e6` now traces the Staunch `SELECT_CHAIN` response and tests only hint-549 prompts after that response. CI #916 passes the corrected fixture, confirms the two post-effect target prompts are restricted to Blue-Eyes, verifies no M2/EP phase exit while the mandatory attacker remains, observes the attack, and records no Core RETRY/rejected response.

Classification: **PASS for this card-specific pinned-script scenario**. It does not close all MUST_ATTACK_MONSTER source-removal, multi-group, target disappearance, attacker removal, replay, or restricted RETRY cases. No production source change was made for this test.

### Aggregate regression details and remaining boundaries

- Fuzz: 100/100 duels complete; 71,639 prompt/responses; 0 rejected/unanswered/guard-surrenders; 0 BattleCmd no-progress; max repeat count 1; 71,739 snapshots / 0 normalized chain mismatch; 7,247 UID checks / 0 mismatch; 2,948,806 projected-card checks / 0 field mismatch; 651 unique raw observed codes. Seven chain sessions without end all followed terminal WIN; none occurred after any other termination.
- CPU: 50 mirrored pairs; Hard 79 wins / 21 losses; Normal 21 / 79; no draws; depth-1 heuristic only.
- DeckEditor: 25 assertions on Chromium desktop 1440×900 and mobile 390×844; covers entry routes, create/add/remove, banlist, persistence, rename/reopen/reload, dirty keep/discard, six-card mobile layout and scrolling. Delete, Import/Export, all routes and all Settings mutations remain outside the suite.
- Deck-top 12/12; card-image loader 9/9 with local cross-origin HTTP server; this is not proof of production art CDN availability.
- Manifest counts: 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact matches; 16 name-only unverified; 9 unavailable; Arabic gaps 11 + 7; 775 source image refs; 0 runtime art refs; 3 local matches. Matrix 94 message types / 15 review_required. Raw Fuzz 651 vs manifest Fuzz-observed 648 are distinct counters; provenance mapping remains open.
- Artifact ID `16234696629`, size `1,309,592 bytes`, SHA-256 `f1e2bd8281808c6b99264e57d86f243854a6fe6606ab5e20762ae099fc8ce841`.
- Build warning: Vite JSON import compatibility and chunks >500 kB; Node/dependency deprecation warnings. Build passed. Local relay test does not prove public STUN/TURN/NAT or Production services. Android/WebView/device, offline, RTL/accessibility and sustained profiling remain NOT_RUN.

### Chronology retained

- CI #912: first test fixture failed because it assumed the first generic human select prompt was the Staunch target.
- CI #913 and #914: cancelled during Unit Tests; workflow branch concurrency uses `cancel-in-progress: true` and branch moved while those runs were active.
- CI #915: diagnostic trace identified the pre-chain hint-549 target prompt being misclassified as post-effect.
- CI #916: complete PASS of the corrected test and all quality gates.

### Next

Continue the remaining MUST_ATTACK_MONSTER matrix: effect-source removal, multiple independent groups, target/source departure, restricted RETRY and target disappearance. Then close only reachable natural cancelledCpuAttacks Hint 549 lifecycle cases and test REMOVE_CARDS separately; follow with SELECT_SUM order/permutation, ANNOUNCE_CARD opcode parity, Terra Firma prompt origin, message/data/security queues and external/device/release acceptance.

PR #2 remains Open / Draft / Not merged. Main is unchanged. This report and the other appended audit files do not imply merge or Production deployment.

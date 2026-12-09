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

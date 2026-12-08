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

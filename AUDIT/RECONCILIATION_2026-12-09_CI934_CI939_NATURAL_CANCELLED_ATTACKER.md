# Reconciliation — CI #934–#939: natural Hint 549 cancellation and same-turn MZONE leave/return

Date: 2026-12-09
Repository: hgghjjjjhv555/Yu-Gi-Oh-game-
Branch: audit/engine-quality-roadmap-20261123
Final tested source/test HEAD: f1639c9b860c80b78d3c67e7ca24879370e97767
Final CI: #939 / run ID 48294166601 / job 148269070427
Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48294166601
PR #2: Open / Draft / Not merged
Main SHA: dea523b07dc69c222358606f8c5887d98094d956
Production source modifications: none

## Executive conclusion

**PASS — natural Core-accepted Hint 549 cancellation creates cancelledCpuAttacks marker; a same-turn MZONE departure clears the marker, and the same physical attacker returns to MZONE.**

CI #939 passed the new integration case and the complete quality workflow. This is bounded evidence for one pinned-Core scenario. It does not prove every cancelledCpuAttacks lifecycle, every re-entry ordering, or the separate REMOVE_CARDS cleanup path.

## Exact final test scenario

Test title:
a natural Hint 549 cancellation marker is cleared by same-turn MZONE leave and return

Pinned cards / roles:
- Original Taunt, verified against pinned bundled script for EFFECT_MUST_ATTACK_MONSTER and GetRealFieldID().
- Blue-Eyes White Dragon: selected target of the original Taunt effect.
- Feral Imp: attractive but disallowed decoy for the CPU target-scoring decision.
- Battle Ox: CPU attacker being tracked.
- Pot of Greed: activated in Main Phase 2 to open a real chain window after the natural cancellation.
- Compulsory Evacuation Device card identity: used as the carrier for a test-only, in-memory replacement Lua script; the replacement is not the official card script/effect.

Observed assertions:
1. Taunt resolves and the human selects Blue-Eyes.
2. CPU Battle Ox reaches the real Core hint-549 target-selection prompt.
3. The real Core legal list contains only Blue-Eyes White Dragon; can_cancel is true.
4. The adapter's ordinary AI answer naturally returns SELECT_CARD with indicies=null. No invalid response is injected, and cancelledCpuAttacks is not pre-seeded.
5. After Core accepts that null-index response, the cancelled attacker marker exists before Main Phase 2.
6. Pot of Greed is activated in Main Phase 2, allowing a genuine chain window.
7. The test replaces Compulsory Evacuation Device Lua in the in-memory bundle only with a purpose-built return effect that sends Battle Ox from MZONE to its owner's hand and SpecialSummons the same card back face-up in Attack Position. This test-only script is neither committed as an original card script nor written to production assets.
8. The event observer records exactly two MOVE events for the same pre-captured physical UID: MZONE → HAND, followed by HAND → MZONE.
9. The marker is absent when the return MOVE event is observed.
10. The turn at natural cancellation and the turn at return are equal. Core rejected responses = 0.

Important evidence boundary:
- This test verifies marker creation from a real accepted Core cancellation and verifies marker cleanup on the same-turn MZONE departure/return.
- It does not itself make the returned attacker attack again or assert that it is listed in another BattleCmd after return.
- Existing seeded-marker re-entry test is separate: it proves re-entry eligibility when the test seeds the marker. Do not combine the two tests into a broader claim than either supports.
- This test uses a synthetic in-memory return script only to generate the real Core zone transitions after cancellation. It does not claim the original Compulsory Evacuation Device returns a monster.

## Diagnostic chronology: CI #934–#938

All six source/test commits in this sequence changed tests/integration/ocgcore.test.ts only. No production source was changed.

### CI #934 — unrestricted fixture could not reach hint 549
- Commit: d10ba4b9460aa704d3d972eae7fac9c34e1edf5f
- Run ID: 48291752948
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48291752948
- Conclusion: FAILURE.
- Initial test had no Taunt target restriction. CPU removes losing attack pairs while constructing BattleCmd candidates and exits toward Main Phase 2 before Core requests a hint-549 target choice. Thus no natural cancel prompt existed.
- Classification: test-design/fixture limitation, not product defect.

### CI #935 — Taunt added, but Battle Phase was forced too early only once
- Commit: 9dce63eb7379607f7488540db1f141175de6b420
- Run ID: 48292254099
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48292254099
- Conclusion: FAILURE.
- Original Taunt and restricted Blue-Eyes target were added, but the test forced TO_BP before Taunt's activation chain. When Taunt's chain resolved, Core returned to a CPU M1 idle prompt. The test did not force Battle Phase again, and CPU selected Pot of Greed instead of attempting battle.
- Classification: test orchestration/phase-order issue.

### CI #936 — focused observer showed the target prompt was not reached
- Commit: 5f037a891b9c0636a052c52f069392b082462d9d
- Run ID: 48292762563
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48292762563
- Conclusion: FAILURE.
- Added focused trace for CPU BattleCmd and SELECT_CARD. The observer had no matching CPU BattleCmd or hint-549 target prompt. This confirmed the missing path rather than revealing a production mismatch.
- Classification: test observer/flow diagnosis; no product defect demonstrated.

### CI #937 — raw protocol trace identified the M1 re-entry
- Commit: 1bfe791d40ec4fe03b7ee5e2833ab5ffb5aa2c98
- Run ID: 48293153898
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48293153898
- Conclusion: FAILURE.
- Added raw message tracing for all players and all relevant prompt kinds. It showed:
  - Taunt's human target prompt was SELECT_CARD hint 514, with Blue-Eyes and Feral Imp candidates.
  - After Taunt resolution, another CPU SELECT_IDLECMD occurred while to_bp=true and Pot of Greed remained available.
  - No SELECT_BATTLECMD / hint-549 target prompt had been reached.
- This made clear that the first TO_BP response was followed by Taunt's activation chain, which returned Core to the M1 idle prompt.
- Classification: diagnostic/test flow issue.

### CI #938 — enum-labelled raw trace, no phase re-entry fix yet
- Commit: b1be59e004edb623e13b05c40294a5125897daaf
- Run ID: 48293704977
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48293704977
- Conclusion: FAILURE.
- Added explicit OcgMessageType enum names to raw trace. This improved message identification but did not yet repeat TO_BP after Taunt chain resolution, so the natural hint-549 prompt remained unreachable.
- Classification: diagnostic-only iteration, not production defect.

### CI #939 — repeated Battle Phase entry after Taunt chain; final PASS
- Commit: f1639c9b860c80b78d3c67e7ca24879370e97767
- Run ID: 48294166601
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48294166601
- Conclusion: SUCCESS.
- The fixture now returns TO_BP again when Taunt's chain has completed and Core requests another CPU M1 idle response; this stops after Main Phase 2. The actual BattleCmd and natural hint-549 prompt are then reached.
- New lifecycle test passed in 99.516833 ms.

## CI #939 full quality evidence

- All 19 substantive workflow gates passed, including pinned data setup, unit, self-check, integration, seeded Fuzz, CPU benchmark, production build, browser, local networking, manifest, message matrix and artifact upload.
- Unit: 867/867 PASS.
- OCGCore integration: 170/170 PASS; 0 failures / 0 cancelled / 0 skipped.
- Seeded Fuzz: 100/100 duels complete; 71,639 prompts and responses; zero unanswered, zero rejected responses, zero guard surrender; zero BattleCmd no-progress; maximum identical repeated BattleCmd prompt count 1.
- State checks: 71,739 field/chain snapshots / zero normalized chain mismatch; 7,247 UID move identity checks / zero mismatch; 2,948,806 projected-card checks / zero field-state mismatch; raw unique observed card codes 651. Seven chain sessions remained open only after terminal WIN; zero after other termination.
- CPU benchmark: 50 mirrored pairs / 100 duels; Hard 79 wins / 21 losses / 0 draws; Normal 21 wins / 79 losses / 0 draws; zero rejected responses. Depth-1 heuristic benchmark only, not an optimal-play proof.
- Production build PASS.
- Deck-top browser PASS.
- DeckEditor desktop 1440×900 and mobile 390×844 PASS.
- Real Phaser image-loader browser PASS.
- Local Worker / Relay / Trystero / WebRTC / PrivateRoom / Lockstep PASS. This is local test evidence only, not public NAT or production provider proof.
- Manifest and OCGCore message matrix generation PASS. The matrix remains 94 message types / 15 handler-review flags; these are review flags, not confirmed bugs.

## Artifact

- Artifact name: card-coverage-manifest
- Artifact ID: 16278869824
- Size: 1,309,596 bytes
- ZIP SHA-256: b26f552a789de135fff96cd5846c81d4fce0ebb765527309c7dfa837cd6d01cf
- Download: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48294166601/artifacts/16278869824

## Remaining data and release limitations

- Raw Fuzz unique code count 651 vs manifest Fuzz-observed count 648 remains an unresolved provenance difference.
- Last reconciled manifest snapshot remains 3,208 catalogue IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact passcode matches; 16 name-only unverified; 9 unavailable; Arabic gaps 11 + 7; 775 source image references; 0 runtime art references; 3 local image matches.
- Local relay/ICE does not prove public STUN/TURN/NAT traversal, Production Worker/D1, OAuth or Nostr.
- Android/WebView and physical devices, offline cold start, RTL/accessibility, sustained profiling, DeckEditor delete, Import/Export, all routes and mutable Settings remain NOT_RUN or incomplete.
- Separate cancelledCpuAttacks cleanup on REMOVE_CARDS is still OPEN / NOT_PROVEN. The MZONE move assertion does not cover it.

## Next operation — REMOVE_CARDS only

1. Trace the exact pinned OCGCore paths that emit the REMOVE_CARDS message. Search original card scripts or Core processor behavior and verify the real emitted message with the pinned WASM.
2. Reuse or extend a real fixture that reaches that path while a cancelledCpuAttacks marker exists.
3. Assert the real message clears that marker, then show subsequent CPU BattleCmd eligibility only if the Core replay sequence actually provides it.
4. Do not inject a fake REMOVE_CARDS into the adapter, do not claim static cleanup code as runtime proof, and do not alter production unless a real mismatch is shown.

## Repository safety

- Only branch: audit/engine-quality-roadmap-20261123.
- PR #2 remains Open / Draft / Not merged.
- Main SHA remains dea523b07dc69c222358606f8c5887d98094d956.
- No merge, main edit, production code change, original card script change or Production deployment.
- CI #934–#939 all changed test code only.
- The workflow concurrency group cancels in-progress runs when the branch changes; freeze the branch until each CI result completes.

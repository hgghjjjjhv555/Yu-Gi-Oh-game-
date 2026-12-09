# Reconciliation — CI #933: adapter-injected restricted-target RETRY (2026-12-09)

Repository: hgghjjjjhv555/Yu-Gi-Oh-game-
Branch: audit/engine-quality-roadmap-20261123
Exact tested source/test HEAD: 555834fadf79f00a03cc8f0ead021b2c846e864c
CI: #933 / run ID 48289715921 / job 148253661272
Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48289715921
PR #2: Open / Draft / Not merged
Main SHA: dea523b07dc69c222358606f8c5887d98094d956
Production source change: none

## Result

**PASS — adapter-injected Core RETRY / re-prompt / legal fallback recovery** for the specific Taunt hint-549 target-selection path.

This test deliberately injects an invalid response from the adapter exchange callback. It does not represent a normal player-legal choice and is not evidence of a naturally occurring exploit or a spontaneous Core RETRY during ordinary play.

## Test design and exact assertions

New test in tests/integration/ocgcore.test.ts:

adapter-injected invalid Taunt target response exercises Core RETRY and legal recovery

The test:
1. Loads the original pinned Taunt script and verifies passcode 90740329, EFFECT_MUST_ATTACK_MONSTER and GetRealFieldID().
2. Uses Feral Imp as the target selected by Taunt, Blue-Eyes White Dragon as an unrelated decoy, and Battle Ox as the CPU attacker.
3. Observes the real Core hint-549 SELECT_CARD prompt for CPU player 1. The initial legal candidate list must be exactly [Feral Imp].
4. Calls the ordinary adapter answer function and verifies that its proposed response is SELECT_CARD with indices [0].
5. Explicitly injects SELECT_CARD with indices [999] once. The source comment labels this as adapter-response fault injection and explicitly says not to describe it as a natural game action.
6. Asserts that Core rejects this response exactly once and the wrapper reports SELECT_CARD#1.
7. Captures the subsequent retry prompt and verifies its legal candidate list remains exactly [Feral Imp].
8. Verifies the fallback response is a valid SELECT_CARD [0].
9. Verifies the actual attack event is Battle Ox -> Feral Imp and Blue-Eyes remains on the field.

The test passed in 92.58557 ms. The complete integration test file reported 169 tests, 169 pass, 0 fail, 0 cancelled, 0 skipped.

## CI identity and complete quality result

- Commit 555834fadf79f00a03cc8f0ead021b2c846e864c changed only tests/integration/ocgcore.test.ts.
- CI #933 / run 48289715921 / job 148253661272 completed SUCCESS.
- Unit tests 867/867 PASS.
- Project self-check PASS.
- Pinned OCGCore integration 169/169 PASS.
- Seeded OCGCore Fuzz 100/100 PASS.
- CPU benchmark 100/100 duel outcomes across 50 mirrored pairs PASS.
- Production build PASS.
- Playwright/Chromium setup PASS.
- Deck-top browser PASS.
- DeckEditor desktop/mobile browser PASS.
- Real Phaser card-image loader browser PASS.
- Local Worker Relay / Trystero WebRTC / PrivateRoom / Lockstep integration PASS.
- Card/script/image/Arabic manifest generation PASS.
- OCGCore message matrix generation PASS.
- Artifact upload PASS.
- All 19 substantive workflow steps passed.

## Fuzz evidence

- 100/100 duels completed.
- 71,639 prompts and 71,639 submitted responses.
- Unanswered prompts: 0.
- Rejected responses: 0.
- Fuzz guard surrenders: 0.
- BattleCmd no-progress duels: 0.
- Maximum identical repeated BattleCmd prompt count: 1.
- 71,739 field/chain snapshots; normalized chain mismatches: 0.
- 7,247 UID move identity checks; mismatches: 0.
- 2,948,806 projected-card checks; field-state mismatches: 0.
- 651 raw unique observed card codes.
- Seven chain sessions remained without CHAIN_END only after terminal WIN; zero remained open after another termination.

## CPU benchmark

- 50 valid mirrored pairs, 100 completed duels.
- Hard: 79 wins / 21 losses / 0 draws.
- Normal: 21 wins / 79 losses / 0 draws.
- Rejected responses: 0.
- This remains a depth-1 heuristic benchmark, not proof of optimal play or general strategic correctness.

## Browser, network and data gates

- DeckEditor Chromium E2E passed on desktop 1440×900 and mobile 390×844.
- Deck-top browser regression passed.
- Real Phaser image-loader browser test passed against a local cross-origin HTTP server; it is not a remote production CDN test.
- Local Worker Relay / Trystero / Chromium WebRTC / PrivateRoom / Lockstep passed. The run is explicitly local; it does not prove public STUN/TURN/NAT traversal, Production Worker/D1 or external provider readiness.
- OCGCore message matrix: 94 message types; 15 require handler review. The 15 are review flags, not 15 confirmed defects.
- The most recently reconciled manifest snapshot remains: 3,208 catalogue IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact passcode matches; 16 name-only unverified; 9 unavailable; Arabic gaps 11 + 7; 775 source image references; 0 runtime art references; 3 local image matches. CI #933 regenerated the artifact/manifest, but no claim is made that those unresolved categories are closed.
- Raw Fuzz unique codes 651 vs manifest Fuzz-observed 648 remains a provenance discrepancy requiring separate reconciliation.

## Artifact

- Artifact name: card-coverage-manifest
- Artifact ID: 16276795769
- Size: 1,309,616 bytes
- ZIP SHA-256: e066994a826138beba74ebfe2580759ac6cfb904e455001cb31d25ffc737b847
- Download: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48289715921/artifacts/16276795769

## Classification limits

This PASS proves only the adapter-injected rejection/recovery path for this specific restricted target prompt. It does NOT prove:
- that a normal legal player choice can naturally trigger this RETRY;
- every OCGCore retry type, selection prompt or fallback branch;
- natural Hint 549 cancellation followed by same-turn MZONE leave/return;
- the separate REMOVE_CARDS cleanup branch;
- all source/attacker/target departure orderings or all mandatory-attack card families.

Do not treat index 999 as a legal user choice. The test is deliberately a fault-injection regression for the adapter/core boundary.

## Next ordered operations

1. Natural cancelledCpuAttacks lifecycle: establish from pinned Core whether a real Hint 549 cancellation can be accepted and then followed by same-turn MZONE leave/return. Keep distinct from the existing seeded-marker re-entry test.
2. Establish an actual real-Core REMOVE_CARDS path and add an isolated cleanup assertion.
3. Keep natural restricted-target RETRY as NOT_PROVEN unless a valid Core-generated case is found.
4. SELECT_SUM Core pointer/order permutation differential.
5. ANNOUNCE_CARD exhaustive opcode parity and information-policy review.
6. Terra Firma prompt-origin tracing, message review classification and Fuzz/manifest provenance reconciliation.
7. Public networking/provider, Android/device, offline, RTL/accessibility, performance and release acceptance.

## Repository safety

- All work remains on audit/engine-quality-roadmap-20261123.
- PR #2 remains Open / Draft / Not merged.
- Main remains dea523b07dc69c222358606f8c5887d98094d956.
- No production source, card data, workflow, main branch or Production deployment changed.
- CI run number #933 does not create a new conversational audit-point number.
- Workflow concurrency uses cancel-in-progress; freeze branch commits during each run.

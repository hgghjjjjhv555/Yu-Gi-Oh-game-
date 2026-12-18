# CI #926 — Two independent Taunt / MUST_ATTACK_MONSTER groups

Date: 2026-12-09  
Branch: `audit/engine-quality-roadmap-20261123`  
Exact tested HEAD: `154b1ded161d668cb668047217f955a383327468`  
Workflow: [CI #926](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557)  
Run ID: `48255797557` · Job ID: `148137072543`  
Result: **SUCCESS** · completed 2026-12-09 07:57:44 UTC

## Scope and test identity

New pinned-WASM integration test:

`two independent Taunt effects preserve both selected targets in pinned OCGCore`

File: `tests/integration/ocgcore.test.ts`  
Runtime: 68.180 ms  
Card: Taunt, passcode `90740329`  
Original script: `official/c90740329.lua`  
Pinned Project Ignis scripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`

The fixture uses two set copies of the original Taunt card, two distinct face-up targets (Marshmallon and Blue-Eyes White Dragon), and a third unrelated face-up Defense Position monster (Saggi the Dark Clown). The CPU controls Battle Ox and Dark Elf. No synthetic card script is substituted.

## Verified behavior — bounded PASS

- Both original Taunt traps are offered and accepted during the opponent's Main Phase 1.
- The two activations select different physical target cards: Marshmallon and Blue-Eyes White Dragon.
- The fixture observes the raw Core selection prompt for the defending player (player 0). With multiple distinct `EFFECT_MUST_ATTACK_MONSTER` effect objects, Core asks the defender to choose which effect target the attacker must attack; this is not the same prompt direction as the single-effect hint-549 case.
- Each of the two CPU attack-target decisions exposes exactly the two independent effect targets. The unrelated Saggi is excluded.
- The defender's response is one of the raw Core choices; CPU attacks resolve against a selected target. No rejected response / RETRY occurs.
- `to_m2` and `to_ep` remain true in this Taunt-only fixture. Taunt's original script registers `EFFECT_MUST_ATTACK_MONSTER` but not generic `EFFECT_MUST_ATTACK`; the test intentionally prevents conflating those semantics.

**Conclusion:** PASS for two concurrent original Taunt effects with different physical target IDs in the pinned Core. This confirms the Core's multiple-effect target-choice path and the adapter's handling of the defender-side prompt for this exact fixture.

It does **not** close all `MUST_ATTACK_MONSTER` behavior, mixed effect families, multiple groups with different source scripts, source/attacker departure, target disappearance, restricted RETRY, or the natural `cancelledCpuAttacks` lifecycle.

## CI #926 complete quality gates

- Unit: 867/867 PASS.
- Project self-check: PASS.
- Pinned OCGCore / duel integration: **166/166 PASS** (previously 165/165).
- Seeded Fuzz: 100/100 duels completed; 71,639 prompts and 71,639 submitted responses; zero unanswered prompts, zero rejected responses, zero fuzz-guard surrender, zero BattleCmd no-progress; maximum identical BattleCmd prompt count 1.
- Fuzz state checks: 71,739 snapshots / zero normalized chain mismatch; 7,247 UID movement identity checks / zero mismatch; 2,948,806 projected-card checks / zero field-state mismatch; 651 unique raw observed card codes. Seven chain sessions without standalone CHAIN_END all occurred after terminal WIN; zero occurred after other termination.
- CPU benchmark: 100/100 duels completed; 50 valid mirrored pairs; Hard 79 wins / 21 losses; Normal 21 wins / 79 losses; zero draws and zero rejected responses; average 16.6 turns. This remains a depth-1 heuristic comparison, not optimal-play proof.
- Production build: PASS. Non-blocking warnings include Vite JSON-import compatibility and large chunks.
- Deck-top Chromium: 12/12 PASS.
- DeckEditor Chromium: desktop 1440×900 and mobile 390×844 regression PASS (25 assertions).
- Real Phaser card-image loader: 9/9 PASS using a local cross-origin HTTP server; this is not external CDN availability or image-license proof.
- Local Worker / Relay / Trystero WebRTC / PrivateRoom / Lockstep: PASS. Local execution does not prove public STUN/TURN, Internet NAT traversal, or Production relay/provider behavior.
- Card/script/image/Arabic manifest, OCGCore message matrix and artifact upload: PASS. Manifest snapshot: 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact matches; 16 name-only unverified; 9 unavailable; Arabic gaps 11 with passcode + 7 without passcode; 775 source image refs; 0 runtime art refs; 3 local matches. Message matrix: 94 message types / 15 review_required. Fuzz raw unique codes 651 versus manifest counter 648 remains a provenance reconciliation item, not a list of three missing cards.

## Artifact

- Artifact ID: `16259559888`
- Size: `1,309,572 bytes`
- ZIP SHA-256: `2a3bc9b9d0c0cd696f2f60533ac9de20c4f6126e6aa7a9976c10fbb44701c0c8`
- [Download CI artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557/artifacts/16259559888)

## Test-development chronology and retained failures

The exploratory test iterations are retained in GitHub Actions history; they were test-fixture or observation mistakes, not production-source failures:

- CI #919–#922 explored a mixed Taunt + Staunch Defender setup. The fixture did not reliably isolate the active Battle Phase window and its assertions over-specified how two different effect families should combine. No production defect was established.
- CI #923 and #925 used a target-prompt observer on the CPU side. The multiple-distinct-effect path actually asks the defending player to choose among effect targets, so the observer watched the wrong player. #924 was cancelled when the branch advanced under the workflow's configured cancel-in-progress behavior.
- CI #926 corrected the observer to player 0, verified the two-target prompt and completed every quality gate successfully.

The mixed Taunt + Staunch interaction remains **NOT_PROVEN / OPEN**. It must not be described as a confirmed Core bug or as a passing multiple-family scenario. The passing two-Taunt test is deliberately narrower and better isolated.

## Next ordered work

1. Continue the `MUST_ATTACK_MONSTER` differential: mixed effect families, target disappearance before/during attack replay, effect-source departure, attacker departure, and restricted-target RETRY. Preserve the two-Taunt bounded PASS.
2. `cancelledCpuAttacks`: natural Hint-549 cancellation → same-turn MZONE leave/return; separate direct assertion for `REMOVE_CARDS`.
3. `SELECT_SUM`: Core pointer/order permutation.
4. `ANNOUNCE_CARD`: exhaustive opcode parity against bundled official scripts.
5. Terra Firma Gravity's 14 unexpected SELECT_CARD prompts; 15 message `review_required` entries; Fuzz 651 versus manifest 648 provenance.
6. External public networking/provider tests, Android/WebView/device, offline cold start, RTL/accessibility and sustained profiling.

## Repository safety and numbering

- All commits for this test-development sequence changed `tests/integration/ocgcore.test.ts` only; no production source patch was made.
- Current branch HEAD before this report: `154b1ded161d668cb668047217f955a383327468`.
- PR #2 remains Open / Draft / Not merged. `main` remains `dea523b07dc69c222358606f8c5887d98094d956`.
- CI #919–#926 are GitHub workflow run numbers, not conversational audit-point numbers. This report creates no #1014 or other new audit-point number.
- No merge, Production deployment, or main-branch change.

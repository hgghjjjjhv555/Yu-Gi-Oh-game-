# Reconciliation — CI #929–#932: Taunt attacker departure (2026-12-09)

Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
Branch: `audit/engine-quality-roadmap-20261123`
Main: `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)
PR #2: Open / Draft / Not merged
Production source change in this sequence: **none**

## Executive result

The attacker-departure scenario is now **PASS within the tested ordering** on pinned OCGCore, CI #932. Two earlier failures (#930 and #931) were failures in test observation assumptions about the hidden opponent-hand projection. Those attempts remain recorded and are not treated as product defects or deleted.

The validated sequence is narrow:
1. Original Taunt selects Feral Imp as the mandatory attack target.
2. One CPU attacker declares an attack.
3. Original Compulsory Evacuation Device moves that exact attacker from MZONE to HAND.
4. Core requests a fresh BattleCmd; the remaining CPU attacker is offered and selected.
5. The subsequent hint-549 target prompt remains restricted to Feral Imp; Blue-Eyes White Dragon is excluded.
6. The remaining attacker attacks Feral Imp. No Core response is rejected.

No production patch, card-script edit, CDB change, workflow change or main-branch change was made.

## Run chronology

### CI #929 — baseline full pass

- Run ID: `48282804451`
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48282804451
- Conclusion: **SUCCESS**
- Triggering commit: docs-only `c16864bd917719476cc3618b01c2500b56f77013`
- Exact source/test code remained `3c09db6140b92f4ba6bb5546b98b89caae66f1cc`.
- Unit: 867/867; OCGCore integration: 167/167.
- All 19 substantive quality-gate steps passed: setup, pinned data, unit, self-check, integration, seeded fuzz, CPU benchmark, production build, Deck-top browser, DeckEditor desktop/mobile, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact.
- Artifact: `16272462764`, 1,309,610 bytes, SHA-256 `8999e9108cd5d917cb2a5992b1b8174875b7c317523ab061cd568264571216af`.

### CI #930 — first attacker-departure fixture failure

- Test-only commit: `2a4b6730871916d4ee0d15f381c313d48be50967`.
- Run ID: `48285822494`; URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48285822494
- Conclusion: **FAILURE**.
- Unit: 867/867 PASS; self-check PASS; integration: 167 passed / 1 failed.
- Failure assertion: expected `duel.players[1].hand.some(card => card.def.name === chosenAttacker)`.
- Cause: opponent-hand privacy anonymizes card definitions after MZONE → HAND, so checking the hidden card by its face-up name is invalid.
- Classification: **TEST FIXTURE / UI-PROJECTION ASSUMPTION FAILURE**. This run does not prove Compulsory failed to move the card, and it does not prove a Core/adapter defect.
- Fuzz, CPU benchmark, build, browser, Worker/Relay and manifest/matrix substantive gates were skipped after integration failed. Artifact upload step reported success, but that artifact upload is not a full quality-gate pass.

### CI #931 — UID projection assumption failure

- Test-only commit: `3758cefe04398959ade737fd7f2993a9d37ae4a6`.
- Run ID: `48287684124`; URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48287684124
- Conclusion: **FAILURE**.
- Unit: 867/867 PASS; self-check PASS; integration: 167 passed / 1 failed.
- The fixture captured the pre-move UID and observed a MOVE event for that UID, but then also assumed the anonymized hand projection would still expose that same UID. The assertion `duel.players[1].hand.some(card => card.uid === chosenAttackerUid)` failed.
- Classification: **SECOND TEST OBSERVER / PROJECTION ASSUMPTION FAILURE**. The hand projection is not the authoritative proof for the physical Core move.
- Fuzz, CPU benchmark, build, browser, Worker/Relay and manifest/matrix substantive gates were skipped after integration failed. No production change.

### CI #932 — corrected raw-MOVE assertion; complete pass

- Test-only commit: `0f8178fe0013ff200044d09413d5b68bf328b73e`.
- Run ID: `48288074130`; job `148247963306`; URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48288074130
- Conclusion: **SUCCESS**.
- New test line passed: `Taunt keeps its mandatory target restriction when the selected CPU attacker leaves MZONE`.
- Unit: 867/867; self-check PASS; OCGCore integration: **168/168**, zero failures/cancelled/skipped.
- The fixture asserts the emitted MOVE event for the exact pre-captured UID with `from === 'mzone'` and `to === 'hand'`; it no longer asserts name or UID membership in the hidden hand projection. It also asserts the remaining attacker is offered **and chosen**, and that the resulting attack remains directed at Feral Imp, not Blue-Eyes.
- All 19 substantive quality-gate steps completed successfully.

## CI #932 quality evidence

### Seeded OCGCore fuzz

- 100/100 duels completed.
- 71,639 prompts and 71,639 submitted responses.
- Unanswered: 0; rejected responses: 0; fuzz guard surrender: 0.
- BattleCmd no-progress duels: 0; maximum repeated identical BattleCmd prompt count: 1.
- Field/chain snapshots: 71,739; normalized chain mismatches: 0.
- UID move identity checks: 7,247; mismatches: 0.
- Projected cards checked: 2,948,806; field-state mismatches: 0.
- Raw unique observed card codes: 651.
- Seven chain sessions had no CHAIN_END only after terminal WIN; zero had unfinished sessions after another termination.

### CPU benchmark

- 50 valid mirrored pairs / 100 completed duels.
- Hard: 79 wins / 21 losses; Normal: 21 wins / 79 losses; draws: 0; rejected responses: 0.
- This is a depth-1 heuristic benchmark, not an optimal-play proof or comprehensive strategic-strength result.

### Browser, network and data gates

- Production build: PASS.
- Deck-top browser: PASS.
- DeckEditor Chromium: PASS on desktop 1440×900 and mobile 390×844.
- Real Phaser card-image loader: PASS, 9 scenarios, local cross-origin HTTP server.
- Local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep: PASS.
- Card/script/image/Arabic coverage manifest: PASS.
- OCGCore message matrix: 94 message types; 15 flagged for handler review. These 15 are review flags, not confirmed bugs.
- Artifact: `16276061823`, 1,309,590 bytes, SHA-256 `7cba1ade197eae5a42e718c80c614e68b4d718a4bc0117f67b56722e000c7e18`.

Manifest baseline reported by the run: 3,208 catalogue IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact passcode matches; 16 name-only unverified; 9 unavailable; 11 Arabic gaps among passcode records plus 7 no-passcode records; 775 source image references; 0 runtime art references; 3 local image matches. Raw fuzz unique codes 651 and manifest fuzz-observed count 648 remain differently aggregated; provenance reconciliation is still OPEN.

## Scope and limitations

This result closes **one attacker-departure ordering**, not all departure/replay cases:
- It does not prove every ordering of attacker/source/target leave events.
- It does not close restricted-target RETRY/re-prompt/legal recovery.
- It does not close natural Hint 549 cancellation → same-turn MZONE leave/return.
- It does not replace the existing seeded-marker re-entry test; that test deliberately seeds the marker.
- An isolated REMOVE_CARDS cleanup assertion remains OPEN unless an existing real-Core test is found that demonstrably exercises that message path.
- It does not establish the generic #966 mandatory-attack-loop theory as a product defect.

The local Worker/ICE test does not prove public STUN/TURN/NAT traversal, Production Worker/D1, OAuth or Nostr relay operation. Android/WebView, physical-device performance, offline cold start, RTL/accessibility and sustained profiling remain NOT_RUN. DeckEditor delete, Import/Export, every application route and all mutable Settings remain untested.

## Ordered next work

1. Restricted-target RETRY/re-prompt/legal recovery. If the test injects an out-of-range response, label it explicitly as adapter-rejection-path injection; do not represent it as a legal player choice or a naturally occurring exploit.
2. Natural Hint 549 cancellation → same-turn MZONE leave/return; preserve distinction from seeded-marker coverage. Independently establish REMOVE_CARDS path before adding its cleanup assertion.
3. SELECT_SUM Core pointer/order permutation differential.
4. ANNOUNCE_CARD exhaustive opcode-to-pinned-Core parity and information-policy review.
5. Terra Firma 14 prompt-origin tracing; message-review flags; Fuzz/manifest card-code provenance.
6. External networking/provider, Android/device, offline, RTL/accessibility, performance and release acceptance.

## Repository safety

- Branch only: `audit/engine-quality-roadmap-20261123`.
- PR #2 remains Draft/Open/Not merged.
- Main SHA remains `dea523b07dc69c222358606f8c5887d98094d956`.
- No merge, main change, Production deployment or production-code change was made.
- Workflow concurrency uses `cancel-in-progress: true`; freeze branch changes during each CI run.
- CI run numbers are not audit-point numbers.

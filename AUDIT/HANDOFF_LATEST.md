# YGO Duel Origins — Master Audit Handoff

Last verified: 2026-12-03
Repository: hgghjjjjhv555/Yu-Gi-Oh-game-
Active branch: audit/engine-quality-roadmap-20261123
Latest inspected source state: d261ad866b4479fb85a66d00d042f16d7816f26c (documentation-only child of the source baseline)
Source/CI baseline: 47f55995790cafb8bff18c40c771a35180eca13b
The active branch HEAD is the latest audit-handoff documentation commit; verify the live branch ref for its exact SHA.
PR: #2 — Draft / Open / Not merged
Main: not modified in this session

## 1. Operating Rules

- Work only on audit/engine-quality-roadmap-20261123.
- Never merge PR #2 or modify main without explicit authorization.
- Audit first; repair only confirmed defects.
- Continue audit and test planning without asking for approval at every step. Show the complete diff before repository writes.
- Repair only confirmed defects; run the relevant real tests before committing production-code changes.
- Never weaken assertions or fabricate OCGCore, card data, or test success.
- Preserve existing audit evidence and historical records.
- Separate GitHub CI evidence from historical Manus-local evidence.
- Every result must identify commit, environment, test, and evidence.
- Status values: PASS / FAIL / BLOCKED / NOT_RUN / STATIC_ONLY.
- Manus quota was exhausted; do not claim access to its local workspace.

## 2. Current Repository State

Verified on 2026-12-03 from GitHub:
- Branch: audit/engine-quality-roadmap-20261123
- Source baseline: 47f55995790cafb8bff18c40c771a35180eca13b.
- d261ad866b4479fb85a66d00d042f16d7816f26c is a documentation-only child of 47f5599.
- 2c2f4adbca419f5181297fcfc1a040378e501e9b adds the CPU Retry handoff section; it changes documentation only.
- 85c9b6f6f2bd21d4a56a715dbfdab98bd1f78399 corrects workflow status in the handoff; it also changes documentation only.
- No production, source, or test code changed after 47f5599.
- PR workflow #768 (run ID 46889398876) on d261ad8 completed SUCCESS.
- PR workflow #769 (run ID 47080575765) on 2c2f4ad completed CANCELLED. Its Node/dependency setup, OCGCore data preparation, and unit-test step completed successfully; project self-check was cancelled; OCGCore integration, fuzz, CPU benchmark, build, browser, and Worker Relay steps were skipped.
- No workflow run was returned for 85c9b6f at the last query.
- CI #767 remains the latest fully completed full quality-gate run on source-code baseline 47f5599; #768 is a successful run on a docs-only child.
- PR #2: Draft, Open, Not merged.

## 3. Latest CI Evidence

Workflow: Engine and Data Quality Gates
Run: #767
Run ID: 46157646099
Attempt: 2
Commit: 47f55995790cafb8bff18c40c771a35180eca13b
Date: 2026-12-02
Conclusion: SUCCESS

Job:
Node 24 · OCGCore · CPU · build · manifest
Job ID: 143462497413
All reported job steps completed successfully.

Verified gates include:
- Node.js 24 setup and locked dependency installation.
- Pinned Project Ignis OCGCore preparation.
- Unit tests and project self-check.
- OCGCore and duel integration tests.
- Seeded OCGCore prompt/response fuzz.
- CPU benchmark.
- Production build.
- Phaser Deck-top browser regression.
- Phaser card-image loader browser regression.
- Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep integration.
- Card coverage manifest and OCGCore message matrix generation.
- Artifact upload.

Artifact:
- Name: card-coverage-manifest
- Artifact ID: 15601324728
- Reported size: 863240 bytes
- Download: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46157646099/artifacts/15601324728

CI #767 proves these gates passed on source-code commit 47f5599. PR workflow #768 completed SUCCESS on documentation-only child d261ad8. PR workflow #769 on documentation-only child 2c2f4ad completed CANCELLED after unit tests passed; self-check was cancelled and downstream integration/build/browser gates were skipped. These workflow results do not prove production deployment, public NAT/TURN traversal, physical Android operation, or all-card behavioral correctness.

## 4. Worker Relay Evidence

The CI integration report records:
- Local Wrangler workerd and a real local Durable Object.
- Trystero signaling and Chromium WebRTC.
- A real OCGCore WASM duel using the pinned engine and duel data.
- Both peers reached connected/completed ICE state.
- 539 ordered decision packets per peer.
- Duel state matched by player identity: LP, deck, hand, field, graveyard and banished.
- Peer departure closed the RTCPeerConnection.
- Fatal peer-error handling was exercised.

Limitations:
- Both peers used a local relay and an empty ICE-server list.
- Observed candidates were host candidates.
- No public STUN/TURN or Internet NAT traversal proof.
- No production Cloudflare namespace, credentials, or deployment was used.

## 5. Latest Card/Data Coverage

From the CI #767 card manifest:
- Catalog records: 3,208
- CDB rows: 3,343
- Lua scripts: 2,683
- Cards with passcode: 3,201
- Runtime catalog cards: 3,155
- Exact CDB passcode matches: 3,183
- Name-only unverified matches: 16
- CDB missing or unavailable: 9
- Direct Lua scripts present: 2,537
- Normal monsters requiring no effect script: 610
- Runtime tokens requiring no effect script: 36
- OCGCore fuzz-observed passcodes: 650
- Local image matches: 3
- Runtime art references: 0
- External image resolver configured: 3,201

Important limitations:
- A fuzz-observed card is not thereby behaviorally validated.
- A configured external image resolver does not prove remote availability.
- Source image references do not prove local artwork is bundled.
- Image matches still require content and licensing review.
- Catalog presence does not prove format legality or full mechanic support.
- Current OCGCore mode reported by the manifest is MODE_GOAT.

## 6. OCGCore Message Matrix

Latest CI #767:
- 94 message types.
- 15 require handler review.

review_required is a review queue, not a confirmed bug count.
Trace each message through:
OCGCore output -> parser -> state projection -> UI consumer -> replay.
Do not mark a message complete without source and test evidence.

## 7. Phase 100 Status

CI #767 passed on source baseline 47f55995790cafb8bff18c40c771a35180eca13b and its Worker Relay integration gate passed. PR workflow #768 completed SUCCESS on documentation-only child d261ad866b4479fb85a66d00d042f16d7816f26c. PR workflow #769 on documentation-only child 2c2f4adbca419f5181297fcfc1a040378e501e9b completed CANCELLED: unit tests passed, project self-check was cancelled, and subsequent integration/build/browser gates were skipped.

Do not declare Phase 100 globally closed until the phase-specific assertions and evidence are reviewed, including:
- Timeout assertions in the current test source.
- Fresh-room isolation/recreation assertions.
- ICE/connection telemetry and peer-close evidence.
- Any remaining phase-specific acceptance criteria.

Historical Phase 99 success is separate evidence and must not be conflated with Phase 100.

## 8. Historical Manus-Local Results (Not Current CI)

Previously reported local results on commit 47f5599 in a separate Manus worktree:
- npm test: 863/863
- npm run check: 60 matchups
- npm run test:ocgcore: 36/36
- npm run test:integration: 141/141
- npm run test:browser: passed
- npm run test:browser:images: passed
- npm run test:worker-relay: passed

The historical local production build failed on two Timeout type errors in src/app/screens/deck.ts. CI #767 later passed the production build on the same HEAD. Do not assume the historical failure still reproduces and do not change deck.ts without a newly confirmed failure.

These are historical Manus-local results, not GitHub CI results. Manus quota was exhausted; no current access to that local workspace is claimed.

## 9. Existing Audit Documents

- AUDIT/PROJECT_INVENTORY.md
- docs/PHASE_LEDGER_0_100_2026-11-28.md
- AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md
- AUDIT/CARD_ASSET_ARABIC_GAPS_2026-11-27.md
- AUDIT/CARD_IMAGE_LIFECYCLE_AND_DATA_RECONCILIATION_2026-11-27.md
- AUDIT/CHAIN_EQUIP_TARGET_LIFECYCLE_2026-11-27.md
- AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md
- AUDIT/WEBRTC_NOSTR_DISCORD_CLOUDFLARE_READINESS_2026-11-27.md

The inventory and phase ledger contain historical snapshots. This handoff is the current navigation and status index; it does not replace or erase detailed evidence.

## 10. Outstanding Work — Ordered

1. Review Phase 100 source assertions and artifacts; record explicit closure criteria.
2. Review all 15 OCGCore message handlers.
3. Trace Core / Projection / Replay / Lockstep: event order, UID lifecycle, hidden information, and replay determinism.
4. Review card database gaps, Lua coverage, Arabic text, image lifecycle, and asset licensing.
5. Audit external services separately: public WebRTC/NAT/TURN, Nostr, Discord OAuth, and Cloudflare deployment.
6. Close the CPU Retry/fallback context audit and add real-Core regression coverage before resuming broader CPU strategy and ruling coverage.
7. Start Android, offline, and performance work after engine/data gates.
8. Perform release-readiness audit only after outstanding gaps are resolved.

## 11. Change Log

2026-12-02:
- Verified CI #767 attempt 2 success on 47f5599.
- Verified Worker Relay report: 539 ordered packets per peer.
- Verified 94 OCG message types / 15 requiring handler review.
- Verified card manifest generation and artifact upload.
- Added this handoff file on the audit branch only.


## 12. CPU Retry / Fallback Context Audit (2026-12-03)

Audit status: STATIC_ONLY.
Audited ref: audit/engine-quality-roadmap-20261123.
Audited source baseline: 47f55995790cafb8bff18c40c771a35180eca13b.
Current branch HEAD at audit time: d261ad866b4479fb85a66d00d042f16d7816f26c (documentation-only child).
Environment: GitHub source inspection through connected repository tools. No local Node runtime, OCGCore WASM, or real duel execution was available in this audit session. No source or test files were changed, and no test result is claimed.

### Retry control flow observed in source

- src/ocgcore/session.ts preserves the last player prompt when OCGCore emits RETRY; the next advance returns that same prompt with retry=true.
- src/ocgcore/duel.ts run() increments the consecutive rejection counter, reports onRejected, and throws when the counter exceeds three. A non-retry advance resets the counter.
- On retry, run() clears slot, choosingAttack, and attackTarget, then chooses fallback for a CPU prompt. The fallback path calls cpuChoice() directly rather than re-running the specialized branches in answer().
- The current Session unit test verifies prompt preservation across RETRY. The integration retry test injects an invalid SELECT_IDLECMD answer for the human seat; it does not exercise CPU fallback or the four-rejection boundary.

### CPU context risks identified — all STATIC_ONLY, not runtime-confirmed

1. Attack selection context:
   - The specialized SELECT_BATTLECMD branch writes cpuAttacker before Core accepts the response.
   - On RETRY, choosingAttack and attackTarget are cleared, but cpuAttacker is retained.
   - Generic fallback can select a different attack because choices.ts gives each attack the same score.
   - The later SELECT_CARD hint 549 handler reads cpuAttacker without requiring choosingAttack to be true.
   - Exact matching Core source confirms the sequence: playerop.cpp rejects an invalid SelectBattleCmd response with MSG_RETRY; processor.cpp later resolves the accepted BattleCmd index into core.attacker, then emits hint 549 before the target SelectCard prompt.
   - Because fallback() does not update cpuAttacker, the core-selected attacker can differ from the stale JS Card reference used by the hint-549 scorer. sync() reuses the current Card object at the same zone, so this can be a valid object with the wrong semantic identity, not merely a deleted reference.
   - Candidate regression: two CPU attackers (Battle Ox and Blue-Eyes White Dragon) against Dark Magician and Saggi the Dark Clown; inject one invalid SELECT_BATTLECMD response and compare the accepted attacker with the attacker used to score the later target. Capture actual message.attacks order; do not assume slot/list order.

2. Panther Warrior attack-cost Retry:
   - Exact card script pinned by scripts/prepare-ocgcore.mjs is ProjectIgnis/CardScripts revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6, file official/c42035044.lua.
   - On the first unpaid attack-cost prompt, the script passes Duel.IsAttackCostPaid()==0 as BOTH finishable and cancelable arguments to SelectUnselect.
   - The exact ocgcore-wasm@0.1.6 parser maps these to can_finish and can_cancel. The response serializer maps index:null to -1.
   - The matching Core's SelectUnselectCard processor accepts -1 when cancelable OR finishable is true; the Lua bridge returns nil to the card script for that result.
   - Therefore a fallback null response is legal. Because can_finish is true, choices.ts labels it Confirm and scores it +3, versus +1 for choosing a tribute. Hard deterministically chooses Confirm; normal/easy may also choose it due independent noise.
   - Panther Warrior's script handles nil by calling Duel.AttackCostPaid(2). The matching Core's battle processor sees attack_cost_paid != 1 while attack_cancelable is false and restarts the BattleCmd process. This cancels the current attack attempt rather than executing it. The attack counter is incremented later, after this check, so the canceled attempt is not counted as an attack.
   - Thus the static evidence proves a fallback decision that cancels the current attack attempt, but does NOT prove a permanent gameplay failure: Core returns to battle-command selection, after which the specialized CPU path can choose the attack again and pay the tribute. Treat this as a fallback-quality/re-prompt behavior to verify, not a confirmed rules bug.
   - Existing Panther Warrior integration coverage tests only the no-Retry path.
   - Candidate real-Core regression: inject one invalid response at Panther's first SELECT_UNSELECT_CARD prompt; verify the fallback null is accepted, Core returns to SELECT_BATTLECMD, CPU chooses again, pays exactly one tribute, and emits exactly one actual ATTACK event without looping.

3. Power Bond Fusion target context:
   - cpuFusionTarget() writes cpuFusionMaterialTarget while constructing the specialized response, before Core acceptance.
   - If the specialized response selects Cyber Twin Dragon and is rejected, the stored value becomes null.
   - Generic fallback for SELECT_CARD uses chooseCpuSelection(); normal/hard select the first valid index. If that index is Chimeratech Overdragon, fallback can summon Overdragon while the stored context still says the selected target was not Overdragon.
   - cpuOverdragonMaterialResponse() treats null differently from undefined and therefore will not apply its Overdragon-specific material policy in that mismatch.
   - Existing Zane tests cover normal Cyber Twin selection and an Overdragon-only Extra Deck material decision, but not both targets plus RETRY.
   - Candidate test: expose both targets in the real Core prompt, verify their actual order rather than assuming Extra Deck order, inject one invalid target response, verify fallback's accepted target, then inspect actual Overdragon material count and summon.

4. SELECT_CHAIN / effect context:
   - answer() stores cpuEffect for selected chain responses before the next Core advance confirms acceptance.
   - fallback() returns cpuChoice() directly and does not rebuild cpuEffect from its final response.
   - A rejected chain response followed by a different fallback chain choice can leave target-selection logic referring to the rejected effect. This remains a conditional STATIC_ONLY risk; no real chain Retry test was run.

5. Other speculative state:
   - cancelledCpuAttacks can be mutated before the corresponding cancel response is confirmed.
   - cpuEffect and cpuFusionMaterialTarget are cleared on CHAIN_END, not specifically rolled back on RETRY.
   - These fields need explicit accepted/pending semantics; indiscriminately clearing all state on RETRY would also erase previously accepted effect context.

### Test coverage reviewed

- tests/engine/choices.test.ts verifies SELECT_UNSELECT_CARD response indexes, but not mandatory-cost Cancel scoring under difficulty noise.
- tests/engine/cpuPolicy.test.ts verifies noise and legal-selection behavior, but not the attack-cost prompt.
- tests/engine/ocgcoreSession.test.ts verifies the Session prompt is preserved across RETRY.
- tests/integration/ocgcore.test.ts contains a rejected-answer test for human SELECT_IDLECMD, a normal Panther Warrior tribute test, normal Cyber Twin Power Bond coverage, and Overdragon-only material coverage.
- tests/integration/ocgcore.test.ts also special-cases one SELECT_UNSELECT_CARD attack-cost shape in the direct Core CPU smoke test; that is not a test of OcgDuel.run() fallback.
- tests/integration/cpu.test.ts does not add CPU Retry coverage.
- These files were inspected statically in this session; their tests were not executed here.

### Recommended repair architecture

Use a per-response pending CPU context and a previously accepted active context.

- Derive the pending context from the final response returned by network.exchange(), not from the original answer() response before a possible replacement.
- On the next session.advance(): discard pending context when retry=true; promote it when retry=false, before handling the next prompt's messages.
- Have both answer() and fallback() produce context deltas. Fallback must describe the actual response it returns.
- Preserve already accepted contexts, such as an accepted Power Bond chain link, while discarding only the rejected decision's pending delta.
- Do not update local CPU context for human or remote-player responses. Use prompt/player-to-side mapping, not the network local boolean alone.

### Ordered next tests

1. Deterministic unit test: SELECT_UNSELECT_CARD with one selectable card, no unselectable cards, min=max=1, can_finish=true, can_cancel=true; verify null/Confirm is scored +3 and is selected by Hard, and characterize deterministic Normal/Easy seeds.
2. Real-Core Panther Warrior Retry integration test for the cancel-and-reprompt sequence described above.
3. Real-Core two-attacker SELECT_BATTLECMD Retry test with hint 549 target verification.
4. Real-Core Power Bond Retry test with Overdragon and Cyber Twin both actually offered.
5. SELECT_CHAIN Retry test proving the fallback-selected effect and subsequent target handler use the same card.
6. run() retry-boundary tests: three consecutive rejections are retried, the fourth throws, and a successful advance resets the counter.

Do not mark any candidate above as a confirmed gameplay defect until a real-Core regression test demonstrates it. Do not begin broader generic chain audit before this CPU Retry group is closed.

## 13. Audit Change Log — 2026-12-03

- Verified d261ad866b4479fb85a66d00d042f16d7816f26c as a documentation-only child of CI source baseline 47f55995790cafb8bff18c40c771a35180eca13b.
- Verified PR workflow #768 on d261ad8 completed SUCCESS.
- Verified PR workflow #769 on 2c2f4ad completed CANCELLED. Unit tests passed; project self-check was cancelled; OCGCore integration, fuzz, benchmark, build, browser, and Worker Relay steps were skipped.
- No workflow run was returned for documentation correction commit 85c9b6f at the last query.
- Reviewed duel.ts, session.ts, choices.ts, cpuPolicy.ts, Panther Warrior and Zane integration tests, CPU policy/choices tests, and Session RETRY tests.
- Recorded CPU Retry/fallback context candidates as STATIC_ONLY.
- No production or test code changed; no OCGCore execution or test run was performed in this session.


## 14. Workflow Status Correction — 2026-12-03

A previous check queried only push-event runs and incorrectly stated that no workflow run existed for d261ad8. The pull_request-event checks established:
- Run #768 / ID 46889398876, head d261ad866b4479fb85a66d00d042f16d7816f26c: completed SUCCESS.
- Run #769 / ID 47080575765, head 2c2f4adbca419f5181297fcfc1a040378e501e9b: completed CANCELLED.
For run #769, the unit-test step completed SUCCESS, project self-check was CANCELLED, and OCGCore integration, fuzz, CPU benchmark, production build, browser, and Worker Relay steps were SKIPPED. Do not treat this as a full quality-gate pass.
The run #768 and #769 commits are documentation-only descendants of source baseline 47f5599. No workflow run was returned for docs-only correction commit 85c9b6f at the last query.


## 15. Audit Change Log — CI Follow-up

- Corrected the earlier event-filtered CI observation: d261ad8 had PR workflow #768, which completed SUCCESS.
- Retrieved job details for workflow #769: unit tests succeeded, self-check was cancelled, and all later execution gates were skipped.
- Kept all CPU Retry findings at STATIC_ONLY; workflow #769 did not execute OCGCore integration tests.


## 16. Exact OCGCore 0.1.6 Retry Source Verification — 2026-12-03

The project's package.json pins ocgcore-wasm 0.1.6. The matching upstream package release commit is 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1 (package.json version 0.1.6). Its cpp/ygo submodule points to edo9300/ygopro-core commit baa3881d0bae48e9994f915f5c931be53c1ba8ef. The project's scripts/prepare-ocgcore.mjs separately pins ProjectIgnis/CardScripts revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6.

### Retry message shape

- In the matching Core's playerop.cpp, invalid SelectBattleCmd responses append MSG_RETRY and return FALSE.
- Invalid SelectUnselectCard responses (disallowed null, malformed response flag, or out-of-range card index) append MSG_RETRY and return FALSE.
- These invalid-response branches return immediately; they do not append a board-change or accepted-choice message in the same branch.
- The matching WASM messages.ts maps MSG_RETRY to OcgMessageType.RETRY and decodes SelectUnselectCard flags as can_finish and can_cancel. responses.ts serializes index:null as -1.
- For these specific invalid SELECT_BATTLECMD and SELECT_UNSELECT_CARD paths, run()'s update(next.messages) before its retry branch has no projected state-changing message to process: session.advance() removes RETRY from returned messages, leaving an empty message list. Do not classify this ordering as a bug based on these paths.

### Panther Warrior's exact cancellation semantics

- Pinned script official/c42035044.lua passes Duel.IsAttackCostPaid()==0 for both finishable and cancelable on the first unpaid attack-cost selection.
- Matching Core libgroup.cpp reads those flags, queues SelectUnselectCard, then returns nil to Lua when return_cards.canceled is true.
- The script calls Duel.AttackCostPaid(2) on nil.
- Matching Core libduel.cpp writes that value to core.attack_cost_paid.
- Matching Core processor.cpp cancels/restarts the current battle-command attempt when attack_cost_paid != 1 and attack_cancelable is false. It increments the actual attack-state count and attack announce count later, after that check.
- This confirms fallback can validly cancel the current attempt, but the processor re-prompts for battle commands; it does not establish a permanent lost attack. The required regression test is cancel -> re-prompt -> specialized retry pays tribute -> one actual attack.

Exact upstream source references:
- ocgcore-wasm 0.1.6 release: https://github.com/n1xx1/ocgcore-wasm/commit/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1
- pinned ygopro-core: https://github.com/edo9300/ygopro-core/tree/baa3881d0bae48e9994f915f5c931be53c1ba8ef
- Panther Warrior pinned script: https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c42035044.lua

Status: exact-source STATIC_ONLY verification; no OCGCore binary was run in this session.


## 17. SELECT_BATTLECMD / Hint 549 Context Correlation — 2026-12-03

The pinned Core source at edo9300/ygopro-core commit baa3881d0bae48e9994f915f5c931be53c1ba8ef confirms:
- playerop.cpp SelectBattleCmd validates the submitted command index and emits only MSG_RETRY for an invalid index.
- processor.cpp battle-command step 1 consumes the accepted index and sets core.attacker from core.attackable_cards[sel].
- The battle processor later emits HINT_SELECTMSG with hint 549 and queues SelectCard for the actual Core attacker’s target selection.
- The project answer() path uses its separate cpuAttacker field when handling hint 549. The retry fallback path does not refresh that field from the final fallback SELECT_BATTLECMD response.
This establishes the static mismatch path. It does not prove a live wrong target until a real-Core test demonstrates it.

Recommended real-Core fixture:
- CPU side has Battle Ox (1700 ATK) and Blue-Eyes White Dragon (3000 ATK), with no attack-cost effects.
- Opponent side has Dark Magician (2500 ATK) and Saggi the Dark Clown (600 ATK).
- Capture the actual SELECT_BATTLECMD attacks order and make the specialized response choose Blue-Eyes, then inject one invalid response.
- Capture fallback's accepted attack index and identify its actual attacker from the Core message order.
- Capture the following hint-549 prompt, the response, and the actual ATTACK event.
- If fallback selected Battle Ox but hint scoring still treats the attacker as Blue-Eyes, the stale attacker may rank Dark Magician above Saggi; the actual Battle Ox should prefer Saggi.
- Assert that the chosen target is legal and the selected target maximizes the actual attacker's battleScore; include the expected target under the recorded real prompt order.
Status: STATIC_ONLY; the real Core duel test remains NOT_RUN.

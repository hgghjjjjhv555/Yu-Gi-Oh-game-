# CI #1093 and SELECT_SUM Diagnostic #128 — final verification (11 December 2026)

## Exact repository and PR state

- Branch: `audit/engine-quality-roadmap-20261123`
- Exact tested HEAD: `3f5aceedf41e47ebbb60145908c3ddf06db08a70`
- PR #2: Open / Draft / Not merged; base `main` remains `dea523b07dc69c222358606f8c5887d98094d956`.
- CI #1093: [run 48776271938](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271938), full conclusion SUCCESS.
- SELECT_SUM Diagnostic #128: [run 48776271843](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271843), full conclusion SUCCESS.
- Both workflows tested the exact same HEAD above. Neither run was cancelled or inferred from a different commit.

## CI #1093 — complete quality gate

All three jobs succeeded:

1. Project Control validation: 5/5 steps; structured-record and generated-view `--check` passed.
2. Source-change detection: 5/5 steps; correctly selected the full quality job.
3. Node 24 · OCGCore · CPU · build · manifest: all 24/24 named steps succeeded.

Detailed checks:
- Pinned Project Ignis preparation: 3,343 cards and 2,683 scripts in the duel bundle.
- Unit tests: 869/869 PASS, zero failures/skips.
- Project self-check: PASS.
- OCGCore/Duel integration: 178 tests; 177 PASS, 0 FAIL, 0 cancelled, 1 intentionally skipped diagnostic-only test.
- The integration suite re-executed the existing Taunt/MUST_ATTACK bounded cases, including source destruction during chain resolution, target departure before the next BattleCmd, target departure during attack replay, source banishment, natural Hint 549 cancellation marker cleanup, real REMOVE_CARDS cleanup, multiple simultaneous restrictions, and the separate adapter-injected invalid-response recovery.
- Seeded OCGCore prompt/response fuzz gate: 100/100 run completed; 71,639 prompts and submitted responses; zero rejected and zero unanswered responses. The artifact continues to report 651 raw observed unique passcodes versus 645 unique passcodes represented in the manifest, six outside-manifest codes, and three duplicate manifest rows. These remain provenance work, not confirmed card defects.
- CPU benchmark: PASS under the existing bounded depth-1 benchmark. It is not evidence of broad strategic quality or optimal play.
- Production bundle: PASS; 445 modules transformed.
- Browser acceptance: Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, and Phaser card-image loader all passed.
- Local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration passed. This is local integration evidence only; it does not establish public NAT/STUN/TURN or production relay behavior.
- Card/script/image/Arabic coverage manifest and OCGCore message/prompt matrix generated and uploaded.

Artifact:
- ID `16518707301`, 1,896,950 bytes.
- ZIP SHA-256: `afd3edc152fed027ebbfc84b60669a6b0041c80d4324f5e7cc1be1be7002e24e`.

## SELECT_SUM Diagnostic #128 — bounded real-Core result

- Run [48776271843](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271843), job `149952952890`.
- All 15 workflow steps passed; the real-Core diagnostic test passed 1/1.
- Natural Puppet Magic exact-sum case: candidate amounts 4, 2, 3, 3; selected 4+2; Core accepted.
- Permuted candidate order: the deliberately incomplete 4-only response produced a real Core `RETRY`; the legal 3+3 response was then accepted. The candidate identities and prompt order remained traceable through precheck, pre-sort, final prompt and response layers.
- Mixed-zone diagnostic counts: zero retries in both tested mixed-zone traces.
- Synthetic non-empty mandatory-list contract: an optional-only response was rejected with Core RETRY; a response including the mandatory Level-4 candidate plus optional Level-2 candidate was accepted. Adapter, CPU and Lockstep accepted the tested contract.
- Artifact ID `16518397051`, 2,109 bytes; ZIP SHA-256 `639e71e8c382d6f6b7a57687499bbffa7ba50125e1a0db7792d3702669fcd906`.

**Classification remains bounded.** Natural/permuted Puppet Magic verifies candidate-order and exact-sum behavior for those fixtures. The mixed-zone traces cover only their two fixtures. The mandatory-list test is synthetic API-contract evidence, not proof that an active official CardScripts caller supplies a non-empty mandatory list. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

## Task and issue classification

- TASK-001 MUST_ATTACK: DONE within its recorded bounded scope. CI #1093 re-ran those tests successfully; this does not close every possible MUST_ATTACK lifecycle combination.
- TASK-002 natural Core-generated restricted-target RETRY: remains IN_PROGRESS. The separate adapter-injected invalid Taunt response is a negative control, not a natural reproducer. The current direct pinned-Core Taunt cancellation probe records whether Core emits RETRY; do not claim a natural restricted-target RETRY unless its captured trace demonstrates one.
- FND-001 remains PARTIAL.
- TASK-003 / FND-002 SELECT_SUM remains OPEN / PARTIAL_NOT_PROVEN.
- ANNOUNCE_CARD parity, Terra Firma prompt origin, 15 message review flags, fuzz/CDB/Arabic/art provenance, external networking, physical Android/WebView, offline/local resources, privacy/performance/release remain open in their existing sequence.

## Project Control synchronization boundary

CI #1093 confirms the five generated Project Control views match the currently committed structured sources. It does **not** make those sources current by itself:
- `project-control/state.json` still records branch HEAD `d53ee6809796e3dd20a0fe2982cbfff8696ba906`, CI #1080 and Diagnostic #115.
- `project-control/runs.jsonl` still ends at those recorded runs (20 records).
- The actual branch HEAD and latest verified runs are now `3f5aceedf41e47ebbb60145908c3ddf06db08a70`, CI #1093 and Diagnostic #128.
- Therefore the Project Control source registry and generated snapshot/mindmap remain stale relative to current GitHub history, despite the validator passing against those old sources. The next documentation-control operation must append the intervening CI/diagnostic records (including failures and cancellations with their true conclusions), update state to the exact latest successful runs and branch HEAD, then run the actual generator and `--check`. Do not hand-edit generated outputs or claim synchronization before that occurs.
- The historical repair log and audit reports remain authoritative. Empty `fixes.json` and `inbox.json` are still initial-migration/capture-buffer states, not evidence that historical fixes or ideas never existed.

## Boundaries

No production engine, CPU, UI, Lua, CDB, WASM or deployment change is asserted by this reconciliation. No merge or main-branch change. Preserve failed/cancelled run history and the exact scope boundaries above.


## Direct natural Taunt cancellation probe — exact observed result

The CI #1093 integration log emitted `DIRECT_NATURAL_TAUNT_CANCEL_PROBE` with:
- Player 0's real Core hint-549 prompt had `can_cancel: true`.
- Candidate list contained both Feral Imp (the selected Taunt target) and Blue-Eyes White Dragon (the unrelated decoy).
- The probe submitted the ordinary `SELECT_CARD:null` cancellation response.
- `naturalRetry: false`; `legalRecoveryAccepted: true` (no recovery prompt was needed).
- The prompt/response trace reached the authentic Battle Ox attack → original Taunt activation/target selection → hint-549 target prompt. The raw trace ended at that prompt because Core accepted the cancellation without issuing RETRY.

This is direct negative evidence for this exact natural Taunt cancellation sequence: **Core permits cancellation and does not emit RETRY in this fixture.** It is not evidence that no natural restricted-target RETRY exists in all card scripts or lifecycle combinations. TASK-002 therefore remains IN_PROGRESS, with this sequence recorded as searched / NOT_REPRODUCED. The next bounded search should vary only source-backed legal effect/lifecycle conditions that can plausibly change the restricted target set (for example, target/source/attacker departure order and simultaneous effects), and capture Core prompt, response and retry boundaries. Do not manufacture a RETRY by injecting an invalid response and label it natural.

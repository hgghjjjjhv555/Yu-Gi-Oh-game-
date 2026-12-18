# Reconciliation — CI #1121 / Diagnostic #156, CI #1122 / Diagnostic #157, CI #1123 / Diagnostic #158, and Project Control Sync

Date: 12 December 2026  
Branch: `audit/engine-quality-roadmap-20261123`  
Validated code/test HEAD: `0c2d156b3d4377200c265317fc4c097171317645`  
Main HEAD: `dea523b07dc69c222358606f8c5887d98094d956`  
PR #2: Open / Draft / Not merged

## Executive result

The latest full quality gate, CI #1123, passed all 24/24 workflow steps on exact HEAD `0c2d156b3d4377200c265317fc4c097171317645`. The accompanying SELECT_SUM diagnostic #158 passed all 15 workflow steps and its 1/1 focused test on the same HEAD.

The #1123 run validates the revised Malicious Fiend source-departure test, including a real follow-up attack by the remaining CPU attacker after the source monster leaves the field. The trace contains no rejected response and no natural Core RETRY. Therefore TASK-002 remains IN_PROGRESS and FND-001 remains PARTIAL; the successful scenario must not be promoted into proof of a natural restricted-target RETRY.

CI #1122's integration-test failure is retained as a failed run. Its failure came from an incorrect fixture expectation: the first CPU attacker, Dark Elf, destroyed Feral Imp, so the test could not expect Feral Imp to remain available for Battle Ox. The follow-up fixture adds Kuriboh as a second weak target. No engine, Lua, CDB, WASM, OCGCore, dependency, or production-runtime code was changed in this repair.

## Run chronology and exact provenance

### CI #1121 — full quality PASS

- Run: [CI #1121](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48882055349), ID `48882055349`; full Node 24 job `150326064775`.
- Exact tested HEAD: `6137a84e44aebaa868f94373a6fe717596f9aa97`.
- Result: full quality workflow 24/24; Project Control validation 5/5; source-scope detection 5/5.
- Unit suite: 869/869 passed. OCGCore/Duel integration: 179 passed, 0 failed, 1 diagnostic-only skip (180 total).
- Seeded OCGCore fuzz: 100/100 duels completed; 71,639 prompts and submitted responses accepted; 0 unanswered prompts. Recorded field snapshots: 71,739.
- CPU benchmark, production build, Deck-top browser regression, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, Phaser image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and message matrix completed successfully.
- Coverage artifact: ID `16572299773`, `2,622,220` bytes, SHA-256 `d90eb305103579fa0c80a3ba70f34fc6a09a5be9535a2f8125def6fdc08e723e`, expiry `2026-12-25T21:48:47Z`.
- Manifest: 3,208 records; 3,201 with passcode; 3,183 exact CDB passcode matches; 16 name-only matches; 9 missing/unavailable CDB entries; 11 Arabic records missing for passcodes; 7 Arabic records without passcodes. Fuzz provenance shows 651 unique observed passcodes, 645 unique represented in the manifest, 6 outside it, and 3 duplicate manifest rows.
- OCGCore message matrix: 94 message types; 15 review-required flags. These are review items, not 15 confirmed runtime bugs.

### Diagnostic #156 — bounded SELECT_SUM PASS

- Run: [Diagnostic #156](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48882055288), ID `48882055288`; job `150326387791`.
- Exact tested HEAD: `6137a84e44aebaa868f94373a6fe717596f9aa97`.
- Result: 15/15 workflow steps and 1/1 focused diagnostic test passed.
- Natural Puppet Magic exact-sum 4+2 was accepted. Under permuted candidate order, an incomplete 4-only response caused a real Core RETRY, then the valid 3+3 response was accepted. The two authentic Tokusano Mixed Zone cases recorded retry counts [0,0].
- A separately labelled synthetic mandatory-list contract case retried optional-only and accepted mandatory Level 4 + optional Level 2. This is synthetic API-contract evidence, not proof that an official live script caller supplies a non-empty mandatory group.
- Artifact: ID `16571614151`, 2,112 bytes, SHA-256 `05aeaf361c0ef66ca3beaaacaef101efa2cb3a602a3b1f4a7dc4cf9d277a2dbe`, expiry `2027-01-10T21:46:28Z`.

### CI #1122 — retained integration-test FAILURE

- Run: [CI #1122](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48953996987), ID `48953996987`; full quality job `150567653033`.
- Exact tested HEAD: `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0`.
- Project Control validation and source-scope detection both passed 5/5. Unit tests passed (178 passed; 1 skipped). The OCGCore/Duel integration step failed at `Evil Hero Malicious Fiend source departure records natural Core retry behavior`; subsequent quality steps were skipped.
- Failure trace: Dark Elf was the first attacker and attacked Malicious Fiend. After the source-removal effect, Dark Elf attacked Feral Imp and destroyed it. The fixture then incorrectly asserted that both Feral Imp and Blue-Eyes remained on the field for the next attacker. Battle Ox was offered, but the weak target expected by the fixture was no longer present. The trace showed `rejected=[]`; this was not evidence of a Core-generated RETRY or a production engine defect.
- The failure is retained here and in the append-only run ledger; it is not overwritten by the later successful rerun.

### Diagnostic #157 — bounded SELECT_SUM PASS

- Run: [Diagnostic #157](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48953996979), ID `48953996979`; job `150567582479`.
- Exact tested HEAD: `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0`.
- Result: 15/15 workflow steps and 1/1 focused test passed.
- The same bounded result was observed: natural Puppet Magic 4+2 ACCEPT; permuted incomplete 4-only response caused Core RETRY followed by legal 3+3 ACCEPT; two authentic Mixed Zone cases had retry counts [0,0]; synthetic mandatory-list behavior remains test-only.
- Artifact: ID `16608221512`, 2,109 bytes, SHA-256 `9d2599a50010bc0d483e966b7a0d916f63d65bd113b1df3801c53184e99b4246`, expiry `2027-01-11T08:47:43Z`.

### Fixture repair and CI #1123 — full quality PASS

Commit: [`0c2d156b3d4377200c265317fc4c097171317645`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/0c2d156b3d4377200c265317fc4c097171317645)  
Changed file: `tests/integration/ocgcore.test.ts` only.

The fixture adds Kuriboh as a second weak target while retaining Feral Imp and Blue-Eyes. This avoids assuming that the first weak target survives the initial attack and gives the remaining attacker a distinct legal target to attack.

- Run: [CI #1123](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467374), ID `48954467374`; full quality job `150569128048`.
- Exact tested HEAD: `0c2d156b3d4377200c265317fc4c097171317645`.
- Result: **SUCCESS, 24/24 workflow steps**. Project Control validation and source-scope detection each passed 5/5 on the pre-reconciliation HEAD.
- Unit suite passed 869/869. OCGCore/Duel integration: 179 passed, 0 failed, 1 diagnostic-only skip (180 total). Seeded OCGCore fuzz: 100/100 duels; 71,639 prompts/responses accepted; 0 unanswered; 0 rejected responses; 71,739 field snapshots.
- CPU benchmark and production build passed. Deck-top, DeckEditor desktop/mobile, routes/Settings/Duel, DeckEditor import/export/delete, real Phaser card-image loader, and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration passed. Coverage manifest and OCGCore message matrix generated and uploaded.
- New Malicious Fiend trace: first attacker Dark Elf; remaining attacker Battle Ox. Compulsory Evacuation Device removed Malicious Fiend to the Extra Deck. After this, Core exposed the remaining legal targets; Battle Ox was offered and selected Kuriboh. The observed attacks were Dark Elf -> Malicious Fiend, Dark Elf -> Feral Imp, and Battle Ox -> Kuriboh. The final target set included Blue-Eyes and Kuriboh. `rejected=[]`; no natural Core RETRY occurred.
- This proves the tested follow-up attack path after the restriction source leaves; it does not prove every source/attacker/replay lifecycle or a natural restricted-target RETRY.
- Coverage artifact: ID `16609090261`, 1,896,850 bytes, SHA-256 `1700f34609acaa5bbad7ee44254339a65d5568d8850e43ddd06e432caea917e7`, expiry `2026-12-26T08:57:35Z`.
- Coverage/message-matrix boundaries remain: 94 message types with 15 review-required flags; six unmatched observed passcodes and three duplicate manifest rows remain reconciliation items; Arabic/CDB/art provenance remains open. Local networking is not public Internet NAT/STUN/TURN acceptance. Chromium mobile emulation is not physical Android/WebView acceptance.

### Diagnostic #158 — bounded SELECT_SUM PASS

- Run: [Diagnostic #158](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48954467387), ID `48954467387`; job `150569080878`.
- Exact tested HEAD: `0c2d156b3d4377200c265317fc4c097171317645`.
- Result: 15/15 workflow steps and 1/1 focused test passed, including both diagnostic WASM builds, rebundling, real Puppet Magic and Tokusano Mixed Zone permutations, and artifact upload.
- Natural Puppet Magic 4+2 accepted; permuted incomplete 4-only caused Core RETRY then legal 3+3 accepted; two authentic Mixed Zone retry counts [0,0]. Synthetic mandatory-list contract separately retried optional-only and accepted mandatory + optional. The overall SELECT_SUM finding remains **PARTIAL / NOT_PROVEN**.
- Artifact: ID `16608816537`, 2,179 bytes, SHA-256 `82ec1da4492be41f5107412c58b748b89283a52608b1be36de0630d1dcfd4f51`, expiry `2027-01-11T08:53:29Z`.

## Project Control synchronization

- The canonical run ledger had 88 records before this reconciliation. Six records have been appended: CI #1121, Diagnostic #156, CI #1122 (failure retained), Diagnostic #157, CI #1123, and Diagnostic #158. Expected ledger count after this change: 94.
- `state.json` now points to the latest fully validated code/test HEAD `0c2d156b3d4377200c265317fc4c097171317645`, full quality CI #1123 and diagnostic #158. This is the last validated code/test HEAD, not the eventual documentation commit SHA.
- `tasks.json` keeps TASK-002 IN_PROGRESS and updates its next action to the remaining source/replay branches. `findings.json` keeps FND-001 PARTIAL and records the new bounded follow-up evidence.
- The six historical runs are preserved with their exact conclusions; no prior record is rewritten.
- The five generated views are regenerated from canonical JSON/JSONL using `scripts/project-control.mjs` semantics. The generated source digest must match the canonical files exactly; generated files are not hand-edited.
- The CI #1123 Project Control check ran before this reconciliation commit. It is not treated as validation of the newly synchronized files. The new documentation/control commit must receive its own Project Control validation.

## Current open work and boundaries

1. TASK-002 remains IN_PROGRESS: test source departure later during attack replay and simultaneous source+attacker departure; search only authentic legal source-backed sequences for a natural Core RETRY. If the bounded search is eventually closed without a reproducer, document scope-specific NOT_REPRODUCED rather than claiming universal proof.
2. TASK-003 / SELECT_SUM remains PARTIAL / NOT_PROVEN: continue official caller reachability, mandatory-group, controller/zone and pointer/order edge coverage. Keep synthetic API-contract evidence separate.
3. ANNOUNCE_CARD parity, the 15 OCGCore message-handler review flags, passcode provenance, CDB/Arabic/art provenance, external relay trust/NAT/STUN/TURN, physical Android/WebView, offline/local-resource completeness, privacy/performance and release gates remain open as tracked.
4. PR #2 remains Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. No deployment or production runtime change occurred.


## Post-sync verification — CI #1124 and Diagnostic #159 (12 December 2026)

### CI #1124 — Project Control validation PASS

- Run: [CI #1124](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48955589452), ID `48955589452`, exact HEAD `68f0de7500208dcefcb17120ee34c6ad74d20d4a`.
- Project Control validator job `150572697299` passed 5/5. Source-scope job `150572696905` passed 5/5. The validator reported 12 tasks, 9 findings, 0 fixes, 4 decisions, 0 inbox items, 6 release gates, 94 run records, generated source digest `6dde978218c76427c700abb8d6c562234b6154f7cf69997c08495bdf1f37e8ee`, and all 5/5 generated views current.
- Full Node 24 engine/browser job `150572753175` was correctly skipped because the commit changed documentation and Project Control files only. This is not a full engine/application gate.

### Diagnostic #159 — bounded SELECT_SUM PASS

- Run: [Diagnostic #159](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48955589561), ID `48955589561`, exact HEAD `68f0de7500208dcefcb17120ee34c6ad74d20d4a`.
- Result: 15/15 workflow steps and 1/1 focused test passed. Both diagnostic WASM variants built, wrappers were rebundled, real Puppet Magic and Tokusano Mixed Zone permutations ran, and full Core traces/field snapshots were uploaded.
- The bounded outcomes remained unchanged: natural Puppet Magic 4+2 ACCEPT; permuted incomplete 4-only caused Core RETRY then legal 3+3 ACCEPT; authentic Mixed Zone retry counts [0,0]; synthetic mandatory-list contract remains test-only. SELECT_SUM remains PARTIAL / NOT_PROVEN.
- Artifact ID `16608464740`, 2,109 bytes, SHA-256 `03bd39fd8960b1b92684f835f69071f5caf8857d44b515603f3bca922315d429`, expires `2027-01-11T09:05:54Z`.

These two post-sync runs are now added as records 95 and 96 in the append-only ledger. The generated views are being regenerated from the extended ledger; CI #1124 validated the previous 94-record snapshot, not this final 96-record refresh. A subsequent docs-only Project Control check is required for the extended source set.


## 77. Follow-up validation and complete run reconciliation — CI #1125–#1126 / Diagnostics #160–#161 (12 December 2026)

### CI #1125 — Project Control-only validation PASS

- [CI #1125](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956135391), validator job `150574468316`, exact HEAD `3d41f85c303b620f4a77e2a3d2dfcb2a4d3b4f9c`.
- Project Control validator 5/5; source-scope detection 5/5. Confirmed 12 tasks, 9 findings, 0 fixes, 4 decisions, 0 inbox items, 6 release gates, 96 run records and five generated views current; digest `c066a5d46ed38e7ea1cd089cc708053aa647dea6334360e01b13a52e0d7d0837`.
- Full Node 24 engine/browser job was correctly skipped for documentation/control-only changes; this is not a full application quality gate.

### Diagnostic #160 — bounded SELECT_SUM PASS

- [Diagnostic #160](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956135364), job `150574468059`, exact HEAD `3d41f85c303b620f4a77e2a3d2dfcb2a4d3b4f9c`.
- Passed 15/15 workflow steps and 1/1 focused diagnostic test. Both pinned diagnostic WASM variants built; real Puppet Magic and Tokusano Mixed Zone permutations ran and traces were uploaded.
- Artifact `16608434018`, 2,109 bytes, ZIP SHA-256 `ebf8718613463fbfe1b6bbab7deaf1709737e3b521c3a73cfef6fd3249edca59`, expiry `2027-01-11T09:11:55Z`. SELECT_SUM remains PARTIAL / NOT_PROVEN.

### CI #1126 — full quality PASS

- [CI #1126](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956583851), full quality job `150575966889`; Project Control job `150575908197`; source-scope job `150575908483`.
- Exact code/test HEAD `4c95dead5de9e612e651a74c0f8e938db2082545`. Full workflow SUCCESS, 24/24; Project Control and source-scope jobs each passed 5/5.
- Unit suite: 869 passed. OCGCore/Duel integration: 181 total, 180 passed, 0 failed, 1 diagnostic-only skip. Seeded fuzz: 100 duels, 71,639 prompts/responses accepted, 0 unanswered, 71,739 field snapshots. CPU benchmark, production build, browser gates, local networking, coverage manifest and OCGCore message matrix completed.
- Original-script Malicious Fiend sequence: Dark Elf attacked Malicious Fiend; Compulsory Evacuation Device returned Malicious Fiend to the Extra Deck; Core exposed remaining legal targets; Battle Ox attacked Kuriboh. Trace `rejected=[]`; no natural Core-generated restricted-target RETRY was reproduced. This is bounded evidence, not exhaustive lifecycle proof.
- Artifact `16610045044`, 2,625,072 bytes, SHA-256 `f02c29f9f41fb57a110ea0049400e66609f75be84c1834ef927d0d1e1bfc1eb5`, expiry `2026-12-26T09:20:01Z`.

### Diagnostic #161 — bounded SELECT_SUM PASS

- [Diagnostic #161](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956583874), job `150575907890`, exact HEAD `4c95dead5de9e612e651a74c0f8e938db2082545`.
- Passed 15/15 workflow steps and 1/1 focused test. Both diagnostic WASM variants built, wrappers were rebundled, real Puppet Magic and Tokusano Mixed Zone permutations ran, and Core traces/field snapshots were uploaded.
- Artifact `16609690349`, 2,109 bytes, SHA-256 `59e123cea5a20e4d3102df8681b65360ac069dae272066f9dd717d048629e52a`, expiry `2027-01-11T09:16:36Z`. SELECT_SUM remains PARTIAL / NOT_PROVEN.

### Canonical ledger and status reconciliation

- Four run records are appended without rewriting prior history: CI #1125, Diagnostic #160, CI #1126 and Diagnostic #161. The ledger grows from 96 to 100 records. Earlier failures, including CI #1122, remain intact.
- Last fully validated code/test HEAD remains `4c95dead5de9e612e651a74c0f8e938db2082545`; the documentation reconciliation commit must not replace this field. TASK-002 remains IN_PROGRESS; FND-001 remains PARTIAL; SELECT_SUM remains PARTIAL / NOT_PROVEN.
- PR #2 remains Open / Draft / Not merged; main remains `dea523b07dc69c222358606f8c5887d98094d956`; no production runtime change or deployment.
- CI #1126's Project Control job validated the pre-refresh 96-record set, not the four records added here. A fresh docs-only check must validate the 100-record ledger and all five regenerated views on the reconciliation commit.
- Local relay does not prove public NAT/STUN/TURN; Chromium emulation is not physical Android/WebView acceptance; offline completeness, provenance and exhaustive rule parity remain open.

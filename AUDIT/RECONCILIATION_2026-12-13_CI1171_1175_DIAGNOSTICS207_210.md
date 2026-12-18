# Reconciliation — CI #1171–#1175, SELECT_SUM Diagnostics #207–#210 and Drytron CDB availability

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Exact code/test HEAD validated by CI #1175 and Diagnostic #210:** `766a575a4b6f29dd843ff59dbce1b2c500413396`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR #2:** OPEN / DRAFT / NOT MERGED

## 1. Prior Project Control checkpoint

[CI #1171](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49105399231) was documentation/control-only. Project Control passed 5/5, source-scope passed, 175 run records were valid and all five generated views were current. The full application job was skipped correctly. The generated source digest at that checkpoint was `99da6ad2782546ad4ea98398a777dc41ff5647ddd8dc26086a5333f9775aca8e`.

## 2. Drytron Mu Beta Fafnir overlay-material attempt — evidence and limits

Pinned official CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

The official `official/c1174075.lua` script is Drytron Mu Beta Fafnir (passcode 1174075). It registers `EFFECT_EXTRA_RITUAL_MATERIAL` and its filter checks `e:GetHandler():GetOverlayGroup():IsContains(c)`; this is a genuine official Xyz-overlay-as-Ritual-material source path. The test scenario attempted to use original Fafnir, Alpha Thuban, Zeta Aldhibah, Prediction Ritual, Tarotrei and Blue-Eyes cards with the pinned OCGCore bundle.

The three test attempts are classified separately:
- [CI #1172](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49106290503) failed before duel setup because the test used the deck-editor `CARDS` catalog helper, which does not expose Fafnir.
- [CI #1173](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121190628) removed that dependency and looked up names directly in the pinned CDB. It established that the pinned CDB has no original rows for **Drytron Mu Beta Fafnir, Drytron Zeta Aldhibah, Prediction Ritual or Prediction Princess Tarotrei**.
- [CI #1174](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121444623) was an intermediate test-authoring syntax failure (`Expected ; but found Record`) in a split TypeScript assertion; it was corrected immediately.

No synthetic card rows were added. The final test explicitly skips the real duel if required original CDB rows are missing. Therefore the Fafnir overlay-material SELECT_SUM path remains **NOT RUNTIME PROVEN** on the current pinned bundle. This is a data availability limitation to classify under TASK-007, not evidence of an OCGCore or SELECT_SUM defect.

## 3. CI #1175 — full quality PASS

[CI #1175](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121641906) passed all 24/24 workflow steps on exact HEAD `766a575a4b6f29dd843ff59dbce1b2c500413396`:
- Project Control 5/5 and source-scope detection passed; at validation time the ledger had 175 records and all five generated views were current.
- Unit tests: 869 passed, 0 failed.
- OCGCore/Duel integration: 185 passed, 0 failed, 3 skipped (188 total). Two are diagnostic-only; the third is the explicit Fafnir fixture skip because the four original CDB rows above are unavailable.
- Seeded real-Core fuzz: 100/100 duels, 0 rejected responses.
- Hard/Normal CPU benchmark, production build, Phaser Deck-top, DeckEditor desktop/mobile, complete app routes/Settings/Duel, DeckEditor import/export/delete, real card-image loader, and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration passed.
- Coverage manifest and OCGCore message matrix generated: 94 message types, 15 review-required flags (review items, not confirmed defects).

Artifact #16680045231: 2,623,025 bytes, SHA-256 `c03695d13a7559405aa716a5d10a9bf0e8cb66577183710eddcb7ea1d6a70814`.

## 4. SELECT_SUM diagnostics #207–#210

All four pinned-Core diagnostic workflows passed their focused real-Core tests:
- [#207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49106290499): 15/15 steps, 2/2 tests; artifact #16673106791, SHA-256 `58472a4e76bf8dca6f1e235f1fc6221930c33d1d3206d256cef8020fb081d4aa`.
- [#208](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121190621): 15/15 steps, 2/2 tests; artifact #16679665581, SHA-256 `9e8ed0c285a10c4dd8f4e28d16c4e36aa919b9c3afb7c7594a15a3d6c0c4484a`.
- [#209](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121444717): 15/15 steps, 2/2 tests; artifact #16678933187, SHA-256 `2a8eb2a5804d59491f9680f9301355ae2fdad1a5179a49a9e63902f1a2444321`.
- [#210](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49121641941): 15/15 steps, 2/2 tests; artifact #16678993419, SHA-256 `4b91f20dc53450197255394476e7169d58fa43ba209c7a3938ce230c154dfd9f`.

Diagnostic #210's official Ferret Flames trace confirms the opponent-side greater-sum path: player 1 controlled three 3000-ATK candidates, CPU/Adapter/Lockstep selected two, pinned Core accepted the 6000 sum against threshold 5000, moved the selected physical cards to the opponent Deck, and emitted no RETRY. This remains evidence for opponent-side greater-sum, not for non-empty mandatory SELECT_SUM groups.

## 5. Current work state

- TASK-003 remains OPEN; FND-002 remains PARTIAL / NOT PROVEN. The pinned official caller scan is complete; do not repeat it. Next work is reachable zero-contribution/packed-alternative and mixed-controller/pointer/zone boundaries only where the pinned bundle contains the authentic source cards.
- TASK-004 is DONE within its reviewed pinned-script/runtime scope; FND-003 is RESOLVED_WITHIN_REVIEWED_SCOPE.
- TASK-007 now includes the four missing CDB rows as an explicit data-inventory item. No CDB rows were fabricated.
- TASK-005 (15 message-matrix review flags) remains next after TASK-003.
- No production source, OCGCore adapter, Core, Lua, CDB, WASM, card data or UI behavior changed in this batch; only test-fixture logic and documentation/control records changed.
- `main` remains untouched; PR #2 remains OPEN / DRAFT / NOT MERGED.


---

## Follow-up — Project Control retry #1176, final check #1177 and Diagnostic #211

- [CI #1176](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49122915992) passed source-scope detection but failed Project Control because four generated views still carried an incorrect source digest: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `OPEN_ITEMS.md` and `PROJECT_MINDMAP.svg`. The Mermaid mindmap was already current. This was a documentation-generation mismatch; the application job was skipped.
- The validator printed the canonical digest `245ceb1d82d4fae2f382fb2da784631b7e3c40d93593b4a42c059ce48d0612b9`. The four views were regenerated against that exact digest.
- [CI #1177](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49123083505) then passed Project Control 5/5 and source-scope detection; it validated 183 run records and all five generated views current. The full application job was skipped correctly for docs/control-only changes.
- [Diagnostic #211](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49122915681) passed 15/15 steps and 2/2 focused real-Core tests; artifact #16679453522, SHA-256 `68fea7f2d80163690d4c6dda2d8d10789326ff948e8aa11865d56ae560d00f45`. Natural Puppet Magic exact-sum had retryCount=0. The permuted negative-control branch deliberately sent an incomplete response and observed Core RETRY before valid recovery. Two authentic Tokusano mixed-zone cases had retryCounts [0,0]. Synthetic mandatory-group instrumentation remains API-contract-only, not official caller evidence. Ferret Flames opponent-side greater-sum passed with Core retryCount=0.
- TASK-003/FND-002 remain OPEN / PARTIAL_NOT_PROVEN. No production change; main and PR #2 unchanged.

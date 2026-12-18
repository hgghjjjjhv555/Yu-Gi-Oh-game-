# Reconciliation — CI #1142 / SELECT_SUM Diagnostic #177 / TASK-002 test confirmation — 12 December 2026

## Verified workflow results

- CI #1142: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051545), exact HEAD `e9c16b42d7b9d99899671d582dbe61b8157846df`; full Node 24 quality workflow passed **24/24** steps. Project Control validation and source-scope detection also passed.
- Unit tests: **869 passed, 0 failed**.
- OCGCore/Duel integration: **181 passed, 0 failed, 1 diagnostic-only skip** (182 total).
- Project self-check: 60 duels; P0 wins 34, P1 wins 26, draws 0, average 12.7 turns.
- Seeded OCGCore fuzz: **100/100 completed**, 0 rejected responses, 0 unanswered prompts, 0 field-state mismatches, 0 UID-move identity mismatches and 0 chain-snapshot mismatches.
- CPU benchmark: 100/100 duels and 50 paired comparisons completed; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses, no draws or rejected responses.
- Production build, Playwright/Chromium, Phaser Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, card-image loader, and local Worker Relay/Trystero WebRTC/PrivateRoom/Lockstep checks all passed.
- Card manifest: 3,208 cards; 651 fuzz-observed unique passcodes, 645 manifest matches, 6 outside-manifest observations, 3 duplicate manifest rows. These are provenance/inventory differences, not automatically confirmed card defects.
- OCGCore message matrix: 94 message types, 15 review-required handlers.
- Coverage artifact: [card-coverage-manifest #16629163178](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051545/artifacts/16629163178), SHA-256 `58d222e01d475ae48e078b6a2c59fe9b14a1a237df0098fa7e7eefd124a84bc1`.

## TASK-002 / Malicious Fiend confirmation

The renamed test `Evil Hero Malicious Fiend source departure preserves the follow-up attack without Core retry` passed on real pinned OCGCore WASM. Its trace captured the initial field of Malicious Fiend, Blue-Eyes White Dragon, Feral Imp and Kuriboh; Compulsory moved the Fusion source to the Extra Deck. Dark Elf attacked Malicious Fiend, then Feral Imp; Battle Ox subsequently attacked Kuriboh. The move trace explains the previously failing final-state assertion: Feral Imp was legitimately destroyed after source departure. The run records `rejected=[]` and explicitly treats this as a no-RETRY continuation, not as a natural Core RETRY reproduction.

The separate simultaneous source+attacker departure integration fixture also passed: Compulsory returned the exact Malicious Fiend source to Extra Deck while Sakuretsu Armor destroyed the selected Dark Elf; Core then offered Battle Ox and it attacked Feral Imp. This case also had `rejected=[]`.

These are bounded original-script continuations without RETRY. TASK-002 stays IN_PROGRESS and FND-001 stays PARTIAL because later source departure during attack replay and a genuine natural restricted-target Core RETRY remain unproven.

## SELECT_SUM Diagnostic #177

- [Diagnostic #177](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051484), exact HEAD `e9c16b42d7b9d99899671d582dbe61b8157846df`; **15/15** workflow steps and **1/1** focused test passed.
- Both pinned diagnostic WASM variants built, npm wrapper rebundled, and trace/field snapshots uploaded.
- Puppet Magic exact 4+2 accepted; permuted incomplete 4-only caused genuine pinned-Core RETRY followed by valid 3+3 acceptance.
- Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`.
- Synthetic mandatory-list fixture used `must=1`; optional-only caused Core RETRY and mandatory-plus-optional was accepted by Adapter/CPU/Lockstep. This is API-contract evidence only; official live CardScript caller reachability remains unproven.
- Artifact `16629197962`, SHA-256 `2a1e96157a6099c84b8d272dfcadff625a5f1f0fc2a22e50b4c5f4fe52d42497`.

TASK-003 remains OPEN, FND-002 remains PARTIAL_NOT_PROVEN, and overall SELECT_SUM remains PARTIAL / NOT_PROVEN.

## Project Control synchronization

- Appended `RUN-CONTROL-1142`, `RUN-CI-1142` and `RUN-SELECT-SUM-177`; ledger increases from 122 to **125 records**.
- Updated canonical state to CI #1142 and Diagnostic #177, and promoted the exact fully validated code/test HEAD to `e9c16b42d7b9d99899671d582dbe61b8157846df`.
- Regenerated all five derived views from canonical JSON/JSONL: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, `project-control/generated/PROJECT_MINDMAP.mmd`, and `project-control/generated/PROJECT_MINDMAP.svg`.
- A new Project Control/source-scope validation is required for this 125-record synchronization commit.

## Next actions

1. Validate the 125-record ledger and five regenerated views with a fresh Project Control `--check` and source-scope CI.
2. Continue TASK-002's bounded search for authentic original-script source departure later during attack replay and a genuine natural restricted-target Core RETRY; require a positive `onRejected` event and exact repeated-prompt fingerprint before claiming reproduction.
3. Continue TASK-003's official non-empty mandatory-group caller reachability and remaining SELECT_SUM controller/zone/order/zero-contribution coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure is warranted. PR #2 remains OPEN / DRAFT / NOT MERGED; main remains unchanged; no deployment occurred.

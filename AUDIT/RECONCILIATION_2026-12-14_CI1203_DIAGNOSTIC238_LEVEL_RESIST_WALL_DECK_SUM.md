# Reconciliation — CI #1203 / Diagnostic #238 / Level Resist Wall Deck-zone SELECT_SUM

**Date:** 14 December 2026  
**Exact tested code/test HEAD:** `48b04f4a85ce4781f4ae605db66df6f4fd210072`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)  
**PR #2:** Open / Draft / Not merged.

## Outcome

- [CI #1203](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878) passed the full quality workflow **24/24**, Project Control **5/5** and source-scope detection **5/5**.
- Unit tests: **869 passed / 0 failed**.
- OCGCore/Duel integration: **189 passed / 0 failed / 3 skipped** (192 total). The new Level Resist Wall test, Protectcode test and Benghalancer test all passed.
- Seeded Core fuzz: **100/100 duels**, 71,639 prompts/responses, 0 rejected, 0 unanswered, 71,739 field snapshots; 0 chain-snapshot mismatches, 0 UID identity mismatches and 0 field-state mismatches. Twenty-eight raw chain-history count differences remain separately classified.
- CPU benchmark, production build, browser suites, DeckEditor desktop/mobile and IO, card-image loader, local Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep, coverage manifest and OCGCore message matrix passed.
- [Diagnostic #238](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882) passed **15/15** and **3/3** focused diagnostics: Puppet Magic, Ferret Flames and Ritual Raven. It did **not** run Level Resist Wall; that runtime proof is from the OCGCore/Duel integration test in CI #1203.
- CI artifact #16737381679: 2,624,098 bytes; SHA-256 `f19bd12077271302cf612ee36058d0e8ad08517676f841d5c5da03a08764e81d`.
- Diagnostic artifact #16737855382: 4,007 bytes; SHA-256 `44551f6a8a48d2afb81abca82e1d9f23e3027f1a17da585a87b690669e658657`.

## Original pinned source and cards

- CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- BabelCDB revision: `172462f1e7405c7544cc256471d3310df6e6b7c3`.
- Runtime: `ocgcore-wasm@0.1.6`; WASM source `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- Original scripts: [Level Resist Wall](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c86133013.lua) and [Dark Hole](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c53129443.lua).
- Original pinned CDB rows verified: Level Resist Wall (86133013); Battle Ox (5053103, Level 4); Dark Hole (53129443); Skelengel (60694662, Level 2). No synthetic card rows or replacement Lua scripts were used.

## Real opponent-turn destruction and Deck prompt

Test: `tests/integration/ocgcore-select-sum-link-value.test.ts`.

1. The real duel starts with Battle Ox face-up on player 0's field and Level Resist Wall set in player 0's Spell/Trap Zone. The opponent's original Dark Hole is in player 1's hand. Player 0 ends the opening turn; the test records a genuine NEW_TURN for player 1.
2. Player 1 activates the original Dark Hole during its own turn. OCGCore destroys the face-up Level-4 Battle Ox by the opponent's effect, moving it from MZONE to Graveyard.
3. The original Level Resist Wall `EVENT_DESTROYED` trap is offered and selected. Its original filter checks previous controller, previous face-up field state and opponent-caused destruction.
4. The original operation uses the destroyed Battle Ox's Level (4), builds candidates from player 0's Deck, and calls `SelectWithSumEqual(tp,Card.GetLevel,lv,1,ft)`.
5. Core emits one live SELECT_SUM to player 0:
   - exact amount: **4**
   - min: **1**
   - mandatory list: empty
   - candidates: two physical Skelengel copies, each Level **2**, both in the **Deck**
   - only those two candidates are present; Blue-Eyes Level 8 is excluded by the original `IsLevelBelow(4)` filter.
6. A single Level-2 candidate is invalid; both Level-2 copies together are a valid exact sum. Hard CPU selects both; Adapter and Lockstep accept.
7. Core accepts without RETRY; both original Skelengel cards move from Deck and are Special Summoned face-up in Defense Position. Battle Ox and Level Resist Wall reach the Graveyard. The chain ends.

This proves an **authentic original Deck-zone exact-Level SELECT_SUM path**, after a real opponent-turn destruction event. It does not use injected Core messages or an altered official script.

## TASK-003 disposition and next bounded case

TASK-003 remains **OPEN** and FND-002 remains **PARTIAL_NOT_PROVEN**. The pinned official scan remains 18 official `SelectWithSumEqual` and 5 official `SelectWithSumGreater` call sites with no official non-empty mandatory SELECT_SUM caller established.

The bounded real-Core corpus now includes:
- Ritual Raven: packed whole-level alternative raw 65544 -> [8,1], exact amount 8 (CI #1182 / Diagnostic #217).
- Benghalancer: exact Link-value sum 4, Link-3 + Link-1 (CI #1199).
- Protectcode Talker: exact Link-value sum 3, Link-2 + Link-1 (CI #1201).
- Level Resist Wall: exact Level sum 4 from Deck, two Level-2 cards after opponent-caused destruction (CI #1203).
- Earlier separate cases: Puppet Magic candidate ordering/exact-sum; Tokusano same-controller mixed-zone; Ferret Flames opponent-side greater-sum.

These are bounded source-backed examples, not proof of overall parity. Official non-empty mandatory groups, same-prompt mixed-controller candidates, zero-contribution packed halves, exhaustive pointer/zone permutations and universal SELECT_SUM behavior remain unproven. The Fafnir overlay-material test remains skipped because four original CDB rows are absent.

**Next bounded candidate:** `official/c20568404.lua` (Jurrac Stego), whose effect builds a Jurrac candidate group from Hand and Deck after sending a Dinosaur from Deck to Graveyard. First verify original pinned CDB rows for Jurrac Stego, the Level-4 Dinosaur to be sent to Graveyard, and two original Jurrac Level-2 monsters (one in Hand and one in Deck). Only then construct a real Core test for the genuine mixed Hand/Deck selection path. This path is a candidate only; it has not been runtime-tested.

No production source, OCGCore, WASM, official Lua, CDB, UI or game behavior changed. The only code change in this checkpoint is the test in `tests/integration/ocgcore-select-sum-link-value.test.ts`. No merge or deployment occurred.

# Reconciliation — CI #1201 / Diagnostic #236 / Protectcode Talker Link-value SELECT_SUM

**Date:** 14 December 2026  
**Exact tested code/test HEAD:** `6dfbbba31a540dba0f7e59cf3029d06e6106616c`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)  
**PR #2:** Open / Draft / Not merged.

## Outcome

- [CI #1201](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324) passed the full quality workflow **24/24**, plus Project Control **5/5** and source-scope **5/5**.
- Unit tests: **869 passed / 0 failed**.
- OCGCore/Duel integration: **188 passed / 0 failed / 3 skipped** (191 total). The new Protectcode test and the earlier Benghalancer test both passed.
- Seeded real-Core fuzz: **100/100 duels**, 71,639 prompts/responses, 0 rejected, 0 unanswered, 71,739 field snapshots, 0 chain-snapshot mismatches, 0 UID identity mismatches and 0 field-state mismatches. The 28 raw chain-history count differences remain separately classified.
- CPU benchmark, production build, browser suites (Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, card-image loader), local Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep integration, card/script/image/Arabic manifest and OCGCore message matrix passed.
- [SELECT_SUM Diagnostic #236](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450) passed **15/15** steps and **3/3** focused diagnostics. It reran Puppet Magic, Ferret Flames and Ritual Raven; **it did not execute the Protectcode fixture**. Protectcode's runtime proof is from full CI #1201's OCGCore/Duel integration job.
- CI #1201 card coverage artifact #16736080909: 2,624,274 bytes; SHA-256 `8c20e37ce1aa773940d57fc9dcc678c26dcbcacac80b914a8895e93230a67f21`.
- Diagnostic #236 artifact #16735662282: 4,010 bytes; SHA-256 `8a345a9b36a5092cad99e89c4570608b7c6ee21b196cc88bdbd40d624266f622`.

## Original pinned source and data

- CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`, source file `cards.cdb` Git blob `d03b6cc21125cdc000bad055afb7f409a8b2c800`.
- Runtime: `ocgcore-wasm@0.1.6`; WASM source `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- Original official script: [Protectcode Talker — c58036229.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c58036229.lua). It checks for a face-up Firewall Link Monster and selects Link Monsters from its controller's Graveyard using `SelectWithSumEqual(tp,Card.GetLink,3,1,3)`.
- Original supporting scripts: [Firewall Dragon](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c5043010.lua), [I:P Masquerena](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c65741786.lua), [Linkuriboh](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c41999284.lua), and [Forbidden Droplet](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c24299458.lua).
- The five required original CDB rows were verified in the pinned `cards.cdb`: Protectcode Talker (58036229, Link-3), Firewall Dragon (5043010, FIREWALL setcode 400), I:P Masquerena (65741786, Link-2), Linkuriboh (41999284, Link-1), and Forbidden Droplet (24299458). No synthetic rows or substituted card identities were added.

## Real pinned-Core duel and prompt

Test: `tests/integration/ocgcore-select-sum-link-value.test.ts`.

1. The test initializes a real OCGCore duel with Firewall Dragon, I:P Masquerena and Linkuriboh on the controller's field; Forbidden Droplet in hand; I:P Masquerena on the opponent's field; Protectcode Talker in the Extra Deck.
2. OCGCore offers the original Protectcode Link Summon. The test completes the actual material-selection and confirmation prompts using I:P (Link-2) + Linkuriboh (Link-1).
3. The original Forbidden Droplet is activated; its real cost-selection prompt sends the summoned Protectcode Talker to the Graveyard and chooses the opponent's I:P Masquerena as the target.
4. Firewall Dragon remains face-up, satisfying Protectcode's original condition. The original Graveyard effect becomes available and Core emits one live `SELECT_SUM`:
   - player: 0
   - exact amount: **3**
   - min: **1**
   - max: **3**
   - mandatory list: empty
   - candidates: I:P Masquerena (Link-2) and Linkuriboh (Link-1), and no other candidate.
5. The Adapter rejects either single candidate (sum 2 or sum 1) and accepts the pair. Hard CPU produces both indices; Adapter and Lockstep accept the same prompt/response.
6. Core accepts without RETRY, banishes both physical Link materials, revives Protectcode from the Graveyard, and ends the effect chain. Firewall Dragon remains on the field and the opposing I:P remains on its controller's field.

This is an **authentic exact Link-value sum-3 path from the official Protectcode script**. It is distinct from the prior Benghalancer Link-value sum-4 path and Ritual Raven packed-level sum-8 path.

## Test-run boundaries

- Full CI #1201 is the evidence for the Protectcode integration test. Diagnostic #236 separately repeats 3 bounded diagnostics and must not be cited as running Protectcode.
- Three integration skips remain two separately executed diagnostic-only cases and the Fafnir overlay-material case. The latter remains blocked by absent original CDB rows for Drytron Mu Beta Fafnir, Drytron Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei; no synthetic rows were created.
- The full gate's local WebRTC checks do not prove public NAT/STUN/TURN or cross-carrier connectivity; desktop Chromium does not prove physical Android/WebView behavior.

## TASK-003 disposition and next bounded case

TASK-003 remains **OPEN** and FND-002 remains **PARTIAL_NOT_PROVEN**. The pinned official scan remains 18 official `SelectWithSumEqual` and 5 official `SelectWithSumGreater` callers, with no official non-empty mandatory SELECT_SUM caller established. The combined bounded runtime corpus now includes:
- Ritual Raven: authentic packed whole-level alternative, raw 65544 -> [8,1], amount 8 (CI #1182 / Diagnostic #217).
- Benghalancer: exact Link-value sum 4, Link-3 + Link-1 (CI #1199).
- Protectcode Talker: exact Link-value sum 3, Link-2 + Link-1 (CI #1201).
- Earlier separate cases remain: Puppet Magic exact-sum/order, Tokusano same-controller mixed-zone and Ferret Flames opponent-side greater-sum.

These cases do not prove official non-empty mandatory groups, cross-controller candidate groups in one prompt, zero-contribution packed halves, every pointer/zone permutation, or universal SELECT_SUM parity.

**Next source-backed candidate:** [Level Resist Wall — c86133013.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c86133013.lua). Its original effect selects an exact Level sum from the controller's Deck after a face-up monster is destroyed by battle or the opponent's effect, then Special Summons the selected cards in face-up Defense. The pinned CDB has original rows for Level Resist Wall (86133013), Battle Ox (5053103, Level 4), Dark Hole (53129443), and Skelengel (60694662, Level 2). A real test can investigate an opponent's original Dark Hole destroying Battle Ox, followed by two physical Skelengel candidates from the Deck. This is a **candidate only**: the live duel, trigger/turn sequence, prompt, CPU/Adapter/Lockstep mapping and Core acceptance have not yet been tested.

No production source, OCGCore, WASM, official Lua, CDB, UI or game behavior changed. The only code change in this checkpoint is the test in `tests/integration/ocgcore-select-sum-link-value.test.ts`. No merge or deployment occurred.

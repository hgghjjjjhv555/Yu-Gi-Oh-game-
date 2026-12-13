# Reconciliation — CI #1199 / Diagnostic #234 / Benghalancer Link-value SELECT_SUM

**Date:** 14 December 2026  
**Tested code/test HEAD:** `14ef24853dcf4d44e778e12cd66fc861b103614e`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)  
**PR #2:** Open / Draft / Not merged.

## Outcome

- [CI #1199]( https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420 ) passed the full quality workflow **24/24**.
- Unit tests: **869 passed / 0 failed**.
- OCGCore/Duel integration: **187 passed / 0 failed / 3 skipped** (190 total). The new Benghalancer integration test is among the passing tests.
- Seeded real-Core fuzz: **100/100 duels**, 71,639 prompts/responses, zero rejected or unanswered responses, 71,739 field snapshots, zero chain-snapshot mismatches, zero UID identity mismatches and zero field-state mismatches. The 28 raw chain-history count differences remain separately classified; they are not promoted to state mismatches.
- CPU benchmark: 100 duels across 50 mirrored pairs; Hard 79/21 and Normal 21/79, no draws or rejected responses.
- Production build, browser suites, DeckEditor IO, image loader, local Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep integration, coverage and OCGCore message-matrix jobs passed.
- [SELECT_SUM Diagnostic #234](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409) passed **15/15** workflow steps and **3/3** focused pinned-Core tests: Puppet Magic exact-sum/negative control, Ferret Flames opponent-side greater-sum, and Ritual Raven packed-alternative exact-sum.
- CI #1199 coverage artifact: #16703215088, 2,629,072 bytes, SHA-256 `dbd1029370dc7d32fff021fbd13c8a062105473303e9a9858ad0abed90b71b48`.
- Diagnostic #234 artifact: #16702133739, 4,007 bytes, SHA-256 `44d3f85dcaac17a6ea1fdb89f32b5dbaac1b81cca4e515ec2d637a31afcc5a6c`.

## Original card-script path

Pinned source revision: ProjectIgnis/CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

- [Benghalancer the Resurgent — c73345237.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c73345237.lua) uses `SelectWithSumEqual(tp,Card.GetLink,4,2,4)` and filters the controller's Graveyard for Link monsters that can be banished as cost.
- [Sunavalon Melias — c44478599.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c44478599.lua) is a Link-3 Plant.
- [Sunavalon Dryas — c93896655.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c93896655.lua) is a Link-1 Plant.
- [Dark Hole — c53129443.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c53129443.lua) supplies the original destruction step.
- Sunseed Genius Loci (27520594) is the non-Link Plant material used for the Benghalancer Link Summon.

## Real pinned-Core duel

The test is `tests/integration/ocgcore-select-sum-link-value.test.ts`. It reads both the generated runtime duel bundle and the pinned full CDB/script bundle; it does not inject Core messages or synthetic SELECT_SUM candidates.

1. Start with Sunavalon Melias (Link-3 Plant) and Sunseed Genius Loci (normal Plant) on the field; Sunavalon Dryas (Link-1) in the Graveyard; Benghalancer in the Extra Deck; Dark Hole in hand.
2. Core offers the original Benghalancer Link Summon. The test completes the live material toggle/confirmation and zone-placement prompts. Melias (3) + Sunseed (1) provide the Link-4 summon value.
3. Activate original Dark Hole. Core moves Benghalancer from the Monster Zone to the Graveyard.
4. Benghalancer's original Graveyard effect becomes available and emits a live `SELECT_SUM` prompt: exact amount **4**, minimum **2**, maximum **4**, no mandatory cards.
5. The only eligible Link-value cost candidates are Melias (Link-3) and Dryas (Link-1). The test verifies their original card identities and decoded Link values.
6. Adapter rejects selecting only one candidate and accepts both. Hard CPU produces the two-index response; Adapter and Lockstep both accept the same live prompt/response pair.
7. Core accepts the response with **zero RETRY**, banishes both Link materials, Special Summons Benghalancer from the Graveyard, and ends the effect chain.

This is an **authentic exact Link-value sum-4 path**. It is distinct from the Ritual Raven packed whole-level path proven in CI #1182 / Diagnostic #217.

## Intermediate attempts and classification

The additional CI attempts were retained in the run ledger rather than hidden:

- #1183: Project Control detected stale generated views after the run ledger changed; documentation regeneration issue.
- #1191: test-routing check required the runtime `duel.json.gz` dependency in the new integration fixture.
- #1192: test source matcher expected the wrong local variable spelling for the original `SelectWithSumEqual` call.
- #1193 and #1197: superseded/cancelled after corrected test commits.
- #1194 and #1198: initial Benghalancer fixture did not expose the intended Graveyard activation; the material/value fixture was revised using the original Link-3 plus Link-1 pair.
- #1195 and #1196: the test initially assumed the wrong first `SELECT_UNSELECT_CARD` toggle state; the final test explicitly selects and confirms the live Core material set.

These were test-fixture, source-matcher or superseded-run outcomes. They do **not** establish a production defect. The final exact fixture passes on the tested HEAD.

## Remaining limits

- This proves one official `Card.GetLink` exact-sum path only; it does not establish universal SELECT_SUM parity.
- No official non-empty mandatory SELECT_SUM caller was found in the pinned 23-script source scan.
- Cross-controller SELECT_SUM, zero-contribution, all pointer-order and zone-order branches remain unproven.
- Fafnir overlay-material remains **NOT_RUNTIME_PROVEN** because the pinned CDB lacks original rows for Fafnir, Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei. No synthetic rows were added.
- Local WebRTC success is not public NAT/STUN/TURN reachability; CI is not physical Android/WebView acceptance or offline completeness.

## Next source-backed candidate

[Protectcode Talker — c58036229.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c58036229.lua) is another original `Card.GetLink` sum-3 Graveyard effect, conditioned on a face-up Firewall monster. Before building its duel, verify original pinned CDB rows for Protectcode Talker, Firewall Dragon, I:P Masquerena, Linkuriboh and Forbidden Droplet. If all rows exist, construct the real Link-2 + Link-1 material path while keeping a Firewall monster on the field; otherwise record the precise data limitation and do not synthesize rows.

**No production, Core, WASM, Lua, CDB or UI behavior was changed.** No merge or deployment; main and PR #2 remain untouched.

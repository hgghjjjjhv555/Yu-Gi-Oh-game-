# Reconciliation — CI #1212–#1218 / SELECT_SUM Diagnostics #247–#253 / Spacetime Transcendence

**Date:** 14 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Validated code/test HEAD:** `f028654ff1ae819d5c31f0b87eeb224b77f6e919`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)  
**PR #2:** OPEN / DRAFT / NOT MERGED

## 1. Final disposition

The sixth bounded official-card SELECT_SUM path is proven on the real pinned OCGCore WASM runtime. Spacetime Transcendence (39041729) announced Level 4, then Core emitted SELECT_SUM amount 4, minimum 2, with original Level-2 Dinosaurs Jurrac Gallim (43332022) and Jurrac Stauriko (48411996) in the controller's Graveyard. CPU choice, adapter mapping and Lockstep response shape accepted the same pair. Core accepted with **zero RETRY**; both materials left the Graveyard; the Spell moved Hand → Spell/Trap Zone → Graveyard; and Jurrac Stego (20568404, Level 4) was selected from Hand and Special Summoned.

This is bounded source-backed evidence, not complete SELECT_SUM parity.

## 2. Exact source and fixture boundary

Pinned revisions:
- ProjectIgnis/CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- ProjectIgnis/BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`
- ocgcore-wasm: `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`
- Core submodule: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`
- Original card script: [official/c39041729.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c39041729.lua)

All four required rows and per-card scripts exist in the pinned full CDB/script bundle: Spell 39041729, target Stego 20568404, Gallim 43332022 and Stauriko 48411996. Missing rows/scripts: 0. Type, Level and Dinosaur race checks passed.

The first proposed mixed MZONE+Graveyard fixture was invalid. The original script calls `aux.SpElimFilter(c,true)`. In the pinned `cards_specific_functions.lua`, the ordinary branch selects Graveyard monsters; when Spirit Elimination effect code `69832741` applies, the filter selects Monster Zone monsters instead. Eligible locations are conditional and mutually exclusive in these two states. The passing fixture correctly tests the ordinary Graveyard branch using two Level-2 Dinosaurs from GY. **The Spirit Elimination / Monster Zone branch remains untested.**

The only fixture-support change is that debug-seeded Graveyard cards use face-up position and the test asserts both physical materials start in GY. The official Lua, CDB, WASM/Core and production gameplay rules were not changed.

## 3. Live Core trace

| Check | Observed result |
|---|---|
| Original Spell activation | Accepted |
| ANNOUNCE_NUMBER | Player 0; option 4 |
| SELECT_SUM | Player 0; amount4; min2; max99 |
| Mandatory group | Empty |
| Candidate A | Jurrac Stauriko 48411996; Level2; Graveyard |
| Candidate B | Jurrac Gallim 43332022; Level2; Graveyard |
| CPU selection | Both candidates |
| Adapter validation | Accepted |
| Lockstep response validation | Accepted |
| Core RETRY | 0 |
| Physical costs | Both left Graveyard |
| Spell movement | Hand → SZONE → Graveyard |
| Effect target | Jurrac Stego 20568404 from Hand |
| Resolution | Stego Special Summoned; Chain ended |

Diagnostic output: 5 focused tests passed, 0 failed, 0 skipped. The focused set included permutation, Ferret Flames opponent-side, Ritual Raven packed alternative, Jurrac Stego mixed Hand/Deck and Spacetime.

## 4. Attempt chronology — failures retained

| Run | Result | Classification |
|---|---|---|
| CI #1212 / Diagnostic #247 | FAIL | Initial mixed-zone fixture contradicted pinned filter eligibility; did not prove a Core rejection. |
| CI #1213 / Diagnostic #248 | FAIL | Preflight assertion temporarily attached to unrelated Protectcode test; harness issue. |
| CI #1214 / Diagnostic #249 | FAIL | Test queried support helper in per-card bundle map; helper is in pinned source but not exposed in that map. |
| CI #1215 / Diagnostic #250 | FAIL | Same unsupported helper lookup; not a Core failure. |
| CI #1216 / Diagnostic #251 | FAIL | Real SELECT_SUM and summon worked; final assertion incorrectly expected direct Hand→GY Spell movement instead of Hand→SZONE→GY. |
| CI #1217 / Diagnostic #252 | CANCELLED / FAIL | Intermediate fixture patch was malformed and superseded. |
| CI #1218 | PASS | Full quality 24/24 on exact HEAD. |
| Diagnostic #253 | PASS | 15/15 steps and 5/5 focused tests; Spacetime GY branch accepted without RETRY. |

All 14 records are appended to `project-control/runs.jsonl`. Intermediate failures are not rewritten as successes; none establishes a production OCGCore mismatch.

## 5. Full quality result

[CI #1218](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834165) passed 24/24 on `f028654ff1ae819d5c31f0b87eeb224b77f6e919`:
- Unit: 869 passed, 0 failed.
- OCGCore/Duel integration: 194 total; 191 passed, 0 failed, 3 skipped.
- Real-Core fuzz: 100/100 duels; 71,639 prompts/responses; zero rejected/unanswered; 71,739 field snapshots; zero chain snapshot mismatches, zero UID identity mismatches and zero field-state mismatches. The 28 raw chain-history count differences remain separately classified.
- CPU benchmark: 100/100 duels, 50/50 mirrored pairs valid; Hard 79 wins / 21 losses; Normal 21 / 79; no draws or rejected responses.
- Production build, browser, DeckEditor, Phaser card-image loader, local Worker Relay, Trystero WebRTC, PrivateRoom and Lockstep passed.
- Three integration skips: two diagnostic-only and Fafnir blocked by four absent original pinned CDB rows. No synthetic rows were created.

[Diagnostic #253](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834252) passed 15/15. GitHub Actions artifacts: quality manifest #16764296251 and diagnostic #16764630826.

## 6. Bounded SELECT_SUM coverage

Six original-script real-Core paths are now proven:
1. Ritual Raven — packed alternative `[8,1]`, exact sum 8.
2. Benghalancer — Link-value sum 4.
3. Protectcode Talker — Graveyard Link-value sum 3.
4. Level Resist Wall — Deck Level sum 4.
5. Jurrac Stego — mixed Hand/Deck Level sum 4.
6. Spacetime Transcendence — Graveyard Level sum 4, followed by Level-4 Dinosaur summon from Hand.

Still open: Spirit Elimination MZONE branch; official non-empty mandatory groups (pinned scan reviewed 18 `SelectWithSumEqual` and 5 `SelectWithSumGreater` call sites and found no official non-empty mandatory SELECT_SUM caller); same-prompt cross-controller candidates; zero-contribution cases; broad pointer/zone order; Fafnir/overlay-material behavior where original CDB rows are unavailable; universal parity. TASK-003 remains OPEN and FND-002 remains PARTIAL_NOT_PROVEN.

## 7. Comparison with open-source projects — lessons applied

- **EDOPro / ygopro-core:** preserve rules-engine/client separation. Core determines legality; UI/CPU chooses among Core-presented options; networking/Lockstep checks response integrity, not game rules.
- **ocgcore-wasm:** keep the real WebAssembly runtime as integration authority. Synthetic prompt tests may validate adapter contracts but cannot replace an original-card duel and physical movement trace.
- **ProjectIgnis CardScripts/BabelCDB:** pin source and database revisions. Prove original script, CDB rows, live prompt, response and physical movement separately.
- **WindBot Ignite:** deck/archetype-specific CPU modules are a later design option, not a substitute for Core legality or a reason to prioritize AI strategy before engine correctness.

These comparisons do not justify copying another client's UI wholesale or replacing our Core. They support the existing sequence: rules/data provenance first, protocol coverage next, then network/device/offline and AI.

## 8. Project-control and next step

Canonical records now include every CI/diagnostic attempt #1212–#1218 / #247–#253, the six-path bounded status and source-filter decision. Five generated views must be regenerated from JSON/JSONL and checked against the same source digest. Historical evidence remains intact.

Next for TASK-003: preflight an authentic Spirit Elimination card/effect and original pinned CDB rows for the separate MZONE branch. If that cannot be tested without synthetic setup, leave it NOT_RUNTIME_PROVEN and choose another source-backed caller. Then continue TASK-005's review of the 15 OCGCore messages marked review_required.

No production code, official Lua, CDB, WASM/Core or UI behavior was changed. No main update, merge or deployment.


## 9. Follow-up reconciliation — CI #1226 / Diagnostic #261 / regenerated views (14 December 2026)

- [CI #1226](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817549) failed only in Project Control at `Validate structured records and generated files`. Source-scope discovery passed. The failure named only `project-control/generated/OPEN_ITEMS.md`: its prior digest was `9f1a6da7...`, whereas CI's canonical source digest was `cfc47dbe3aa7493368d5a1ccbde1f624bfaeb008711f6a66ac1d489fb1eca0b6`. The application job was skipped by the failed dependency; this was not an app/engine failure.
- Corrective change: `OPEN_ITEMS.md` was regenerated from the canonical task registry with the required digest. The four other generated views already used that canonical digest. A clean follow-up Project Control recheck is still required.
- [Diagnostic #261](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817558) passed 15/15 workflow steps and five focused real-Core tests. It repeated the same Spacetime Graveyard scenario (amount4/min2, mandatory empty, two Level2 GY Dinosaurs, CPU/Adapter/Lockstep accepted, zero RETRY, actual material movement and Stego summon); it is repeat confirmation, not a seventh scenario. Artifact `16768331718` (6,775 bytes).
- The append-only ledger now has 255 records. CI #1218 remains last full application quality PASS (24/24) at code/test HEAD `f028654ff1ae819d5c31f0b87eeb224b77f6e919`; latest targeted diagnostic is #261. CI #1226's app job did not run.

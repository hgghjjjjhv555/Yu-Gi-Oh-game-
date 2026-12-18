# Reconciliation — CI #1207 / Diagnostic #242 / Jurrac Stego mixed Hand and Deck SELECT_SUM

**Date:** 14 December 2026  
**Branch:** audit/engine-quality-roadmap-20261123  
**Exact fully tested code/test HEAD:** 7ace3252614f9e755607b3b8d26e927835d877fd  
**Main:** dea523b07dc69c222358606f8c5887d98094d956  
**PR #2:** OPEN / DRAFT / NOT MERGED

## Outcome

OFFICIAL_JURRAC_STEGO_MIXED_HAND_DECK_LEVEL_SUM_REAL_CORE_PASS — one authentic original-script mixed Hand/Deck path was exercised by a real pinned OCGCore duel. Only the test suite and diagnostic workflow changed; no production, Core, Lua, CDB, WASM or card behavior changed.

## Original source and pinned data

- ProjectIgnis/CardScripts: 9a5738639924bbbf3b86c4599f3f7e70ea8711a6
- ProjectIgnis/BabelCDB: 172462f1e7405c7544cc256471d3310df6e6b7c3
- ocgcore-wasm@0.1.6; WASM source 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1; Core submodule baa3881d0bae48e9994f915f5c931be53c1ba8ef

| Card | Code | Level | Original CDB row | Official Lua |
|---|---:|---:|---|---|
| Jurrac Stego | 20568404 | 4 | present | present |
| Jurrac Guaiba | 11012887 | 4 | present | present |
| Jurrac Gallim | 43332022 | 2 | present | present |
| Jurrac Stauriko | 48411996 | 2 | present | present |

The test preflight confirms all four original rows and scripts are present, with no missing rows, scripts or expected Level values. No substitute card rows, custom scripts or injected Core messages were used.

Original source: [Jurrac Stego — official/c20568404.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c20568404.lua). Its effect destroys one card controlled by its player, sends a Dinosaur from that player's Deck to the Graveyard, then forms a Jurrac candidate group from Hand and Deck and calls SelectWithSumEqual(Card.GetLevel,lvl,1,ft).

## Real duel sequence and live Core prompt

Test: tests/integration/ocgcore-select-sum-link-value.test.ts.

1. Player 0 controls original Jurrac Stego and has Jurrac Gallim in Hand. Jurrac Guaiba and Jurrac Stauriko are physical cards in the same player's Deck.
2. Player 0 activates the original Jurrac Stego effect. The first genuine SELECT_CARD prompt selects Stego itself for destruction. The next genuine SELECT_CARD prompt selects Guaiba from Deck.
3. Core moves Guaiba from Deck to Graveyard. The test accepts the original optional Special Summon prompt.
4. Original Lua builds the candidate group from Hand and Deck. Core emits a live SELECT_SUM:

| Field | Value |
|---|---|
| Player | 0 |
| Exact sum | 4 |
| Minimum | 1 |
| Maximum | 5 |
| Mandatory cards | none |
| Candidate 1 | Jurrac Stauriko — Level 2 — Deck |
| Candidate 2 | Jurrac Gallim — Level 2 — Hand |

5. Each candidate alone is invalid for exact sum 4; the pair is valid. Hard CPU chooses both physical candidates. Adapter validation and Lockstep validation both return true.
6. Instrumented pinned Core trace records RESPONSE_SELECTED count=2 and RESULT ACCEPT mode=exact_sum selected=2 mandatory=0 amount=4. Core retry count is zero.
7. Both cards physically move to the Monster Zone: Gallim from Hand and Stauriko from Deck. Guaiba remains in Graveyard; the chain ends; the test confirms both original cards in the final field.

The exact diagnostic JSON is included in [Diagnostic #242 artifact #16746211479](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556/artifacts/16746211479).

## Corrective test attempts, classified accurately

The first CI/diagnostic attempt pair (#1205 / #240) failed only in the new fixture at the assumed Dinosaur-to-Graveyard selection. A second pair (#1206 / #241) added detailed logging and showed the prompt was still the Stego-destruction selection; Guaiba and Stauriko remained in Deck.

The exact cause was a test response-shape typo: SELECT_CARD used the property indices rather than the OCGCore wrapper's indicies property. The wrapper did not apply the Stego-destruction choice, so the same prompt was returned. These attempts failed before SELECT_SUM and did not show a Core or production defect.

The test corrected both SELECT_CARD responses to use indicies. The next exact-head runs passed: CI #1207 full quality 24/24; Diagnostic #242 diagnostic workflow 15/15, with all four focused diagnostics passing.

## Full quality and diagnostic evidence

### [CI #1207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562)

Exact HEAD 7ace3252614f9e755607b3b8d26e927835d877fd, SUCCESS 24/24:
- Project Control 5/5 and source-scope detection 5/5.
- Unit tests: 869 passed / 0 failed.
- OCGCore/Duel integration: 190 passed / 0 failed / 3 skipped (193 total). Jurrac Stego is among the passing integration tests.
- Seeded real-Core fuzz: 100/100 duels; 71,639 prompts/responses; zero rejected/unanswered; 71,739 snapshots; zero chain-snapshot, UID identity or field-state mismatches. Twenty-eight raw chain-history count differences remain separately recorded.
- CPU benchmark: 100/100 duels; 50/50 mirrored Hard/Normal pairs valid; Hard 79 wins / 21 losses, Normal 21 / 79, zero draws and rejected responses.
- Production build, Phaser Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor IO, card-image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and OCGCore message matrix all passed.
- Coverage artifact #16748615405: 2,613,187 bytes; SHA-256 130bc3fdf52cccd5dd23945a75b5955df0fed38de528fa4c946afaee286b82b0; expires 28 December 2026.

### [Diagnostic #242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556)

SUCCESS 15/15 and 4/4 focused real-Core tests: SELECT_SUM natural/permutation diagnostic, Ferret Flames opponent-side greater-sum, Ritual Raven packed alternative, and Jurrac Stego mixed Hand/Deck exact-Level sum.

Artifact #16746211479: 5,046 bytes; SHA-256 b52be64d922020244f360fc414288fd764121c4ecdeb9235892806033afb4e0b; expires 13 January 2027.

## TASK-003 disposition and next candidate

TASK-003 remains OPEN and FND-002 remains PARTIAL_NOT_PROVEN. Five bounded original-script paths now have authentic real-Core evidence:
- Ritual Raven: packed whole-level alternative [8,1], exact sum 8.
- Benghalancer: Link-value sum 4, Link-3 + Link-1.
- Protectcode Talker: Link-value sum 3, Link-2 + Link-1.
- Level Resist Wall: exact Level sum 4 from Deck after opponent-caused destruction.
- Jurrac Stego: exact Level sum 4 from one Jurrac in Hand + one Jurrac in Deck after sending a Level-4 Dinosaur from Deck to Graveyard.

Earlier separate tests cover Puppet Magic ordering, Tokusano same-controller mixed zones and Ferret Flames opponent-side greater sum.

The pinned scan remains 18 official SelectWithSumEqual and 5 official SelectWithSumGreater callers; it has not established an official non-empty mandatory SELECT_SUM caller. These paths do not prove cross-controller candidates in one prompt, every zone/pointer ordering, zero-contribution packed halves or universal parity. Fafnir remains NOT_RUNTIME_PROVEN because four required original CDB rows are absent.

Next source-backed candidate: [Spacetime Transcendence — official/c39041729.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c39041729.lua). Its original cost selects an exact Level sum of at least two Dinosaur monsters from the controller's Monster Zone and Graveyard, then can Special Summon a Dinosaur of the announced Level from Hand or Graveyard. First confirm original pinned CDB rows/scripts for the Spell, target Dinosaur and cost materials. This is a candidate only until its live prompt and Core acceptance are recorded.

## Guardrails

No production code, OCGCore, WASM, official Lua, CDB, UI or game behavior changed. Main remains untouched; PR #2 remains Open / Draft / Not merged. No merge or deployment.
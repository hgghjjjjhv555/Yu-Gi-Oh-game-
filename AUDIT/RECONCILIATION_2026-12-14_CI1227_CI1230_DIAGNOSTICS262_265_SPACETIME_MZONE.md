# Reconciliation — CI #1227–#1230 / Diagnostics #262–#265 / Spirit Elimination MZONE SELECT_SUM

**Date:** 14 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Latest code/test HEAD:** `794939a33888a7be2429ddf93cfadf3ec7b9e0c1`  
**Main HEAD:** `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)  
**PR #2:** Open / Draft / Not merged.

## 1. Result

The separate original Spirit Elimination / Spacetime Transcendence Monster Zone branch is now **BOUNDED REAL-CORE PASS**. Original pinned CardScripts/CDB rows and the pinned OCGCore/WASM runtime were used. No synthetic Core prompts, card rows, official Lua edits or production changes were used.

[CI #1230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753) passed 24/24. [Diagnostic #265](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751) passed 15/15 workflow steps and five focused tests (5 pass, 0 fail, 0 skipped), including the MZONE case.

## 2. Original source and data boundary

Pinned revisions: CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`; BabelCDB `172462f1e7405c7544cc256471d3310df6e6b7c3`; ocgcore-wasm `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.

All original CDB rows/scripts were present for Spirit Elimination `69832741`, Spacetime Transcendence `39041729`, Jurrac Stego `20568404`, Jurrac Gallim `43332022` and Jurrac Stauriko `48411996`.

Original Spacetime calls `aux.SpElimFilter(c,true)`. The pinned helper selects Graveyard monsters normally, but selects face-up Monster Zone monsters while Spirit Elimination's player effect `69832741` applies. These are separate branches, not an unrestricted mixed MZONE+GY pool.

## 3. Live Core trace

Spirit Elimination was activated from Hand and physically moved Hand→SZONE→GY after resolving; its registered player effect remained effective for Spacetime. Spacetime then emitted ANNOUNCE_NUMBER 4 and SELECT_SUM amount4/min2/max99, mandatory=[]. Exactly Gallim 43332022 and Stauriko 48411996 (Level2 Dinosaurs) appeared as candidates from controller face-up MZONE; no Graveyard candidates were present. CPU, Adapter and Lockstep accepted. Core returned ACCEPT selected=2/mandatory=0/amount=4, RETRY=0. Both materials left MZONE, Spacetime moved Hand→SZONE→GY, Level4 Stego was selected from Hand and Special Summoned, and the chain ended.

## 4. Attempt chronology

| Run | Result | Interpretation |
|---|---|---|
| CI #1227 | PASS | Project Control + source-scope passed; application job skipped for documentation-only change. |
| Diagnostic #262 | PASS | Pinned-Core diagnostic 15/15. |
| CI #1228 | PASS | Project Control + source-scope passed; application job skipped for documentation-only change. |
| Diagnostic #263 | PASS | Pinned-Core diagnostic 15/15. |
| CI #1229 | FAIL | Unit869/869 passed; integration190 pass, 1 fail, 3 skip. Sole failure expected the Normal Spell to stay in SZONE after resolution. |
| Diagnostic #264 | FAIL | Four of five focused tests passed; MZONE test failed the same SZONE postcondition. |
| CI #1230 | PASS | Full24/24; integration191 pass, 0 fail, 3 skip. |
| Diagnostic #265 | PASS | 15/15; five focused tests passed, 0 fail, 0 skip including MZONE. |

Failures are test-assertion errors, not reproduced engine failures. Spirit Elimination is a Normal Spell and correctly leaves SZONE for the Graveyard after resolving. The test now asserts physical movement and separately verifies its player effect. No production changes.

## 5. Full CI #1230 result

- Project Control5/5; source-scope5/5; unit869 passed, 0 failed.
- OCGCore/Duel integration194 total; 191 passed, 0 failed, 3 skipped.
- Seeded OCGCore fuzz100/100; 71,639 prompts/responses; 0 rejected/unanswered; 71,739 snapshots; 7,247 UID checks/0 mismatches; 2,948,806 projected-card checks/0 field mismatches; 0 chain snapshot mismatch. Twenty-eight raw chain-history differences remain separately classified; seven missing CHAIN_END sessions occurred only after terminal WIN, zero after other termination.
- CPU100/100 duels; 50/50 mirrored pairs; Hard79/21, Normal21/79; no draws/rejected responses.
- Production build, browser routes/settings/duel, DeckEditor desktop/mobile/IO, Phaser image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage and message matrix passed.
- Manifest: 3,208 IDs; 3,183 exact CDB matches; 11 Arabic passcode gaps; 775 source image refs, 0 runtime art refs and 3 local filename matches. Six unmatched fuzz-observed passcodes and three duplicate rows remain TASK-006; source refs/resolver do not prove local art or licensing.

Artifacts: CI manifest [16787487193](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753/artifacts/16787487193), 2,410,719 bytes, SHA-256 `1b90d002a9226c1ad397fd1f7ccd26d9e0a214aa82a209cf9c7c2e62a31b566e`, expires 28 Dec 2026. Diagnostic [16786300475](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751/artifacts/16786300475), 6,991 bytes, SHA-256 `05f9dbc246d4fe69ede43978a4c36bbfe02827163675790ddd615978e35bc210`, expires 13 Jan 2027.

## 6. SELECT_SUM boundary

Seven bounded original-script real-Core paths: Ritual Raven packed [8,1]; Benghalancer Link4; Protectcode Link3; Level Resist Wall Deck Level4; Jurrac Stego mixed Hand/Deck Level4; Spacetime GY Level4; Spacetime + Spirit Elimination MZONE Level4.

The pinned scan still covers 18 `SelectWithSumEqual` and 5 `SelectWithSumGreater` call sites and found no official non-empty mandatory SELECT_SUM caller. Same-prompt cross-controller groups, zero-contribution, exhaustive pointer/zone-order and universal parity remain unproven. Fafnir remains NOT_RUNTIME_PROVEN because four original pinned CDB rows are absent. **TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN.**

Next: source-backed preflight only for distinct cross-controller, zero-contribution and pointer/zone cases. If no authentic pinned official path exists, record that limit instead of creating synthetic fixtures, then proceed to TASK-005's 15 message reviews.

## 7. Project control and governance

The append-only ledger adds CI #1227–#1230 and Diagnostics #262–#265. Snapshot, Inbox, Open Items and both mindmaps are regenerated from canonical JSON/JSONL. CI #1230 validated the earlier 255-record state; the eight appended records and regenerated views require a fresh Project Control check on this reconciliation commit.

PR #2 remains Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. No production source, Lua, CDB, WASM/Core, UI behavior, merge or deployment change.

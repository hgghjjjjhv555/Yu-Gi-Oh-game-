# Reconciliation — CI #1182 / Diagnostic #217 / Ritual Raven packed SELECT_SUM

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Exact fully tested HEAD:** `64363f1b83ae0a0ddf0ed77c43a1615f01a75f52`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR #2:** OPEN / DRAFT / NOT MERGED

## Result

**OFFICIAL_RITUAL_WHOLE_LEVEL_PACKED_ALTERNATIVE_REAL_CORE_PASS** for one bounded original-card/script path. No production defect was demonstrated and no production behavior changed.

## Authentic source and pinned runtime

- Ritual Raven (34334692), original pinned `official/c34334692.lua`, registers `Ritual.AddWholeLevelTribute` for DARK Ritual materials.
- End of the World (8198712), original pinned `official/c8198712.lua`, registers Demise, King of Armageddon (72426662) as the original Ritual target.
- The shared official `proc_ritual.lua` helper encodes natural and whole-Ritual-Level alternatives as `(lv << 16) | clv`.
- CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`; `ocgcore-wasm@0.1.6`; WASM source `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`; CDB `172462f1e7405c7544cc256471d3310df6e6b7c3`.
- Required original rows/scripts were present. No CDB/script rows were fabricated.

## Exact live Core prompt and acceptance

The live Core prompt was player 0, exact-sum amount 8, minimum 1, maximum 2, with no mandatory cards:

| Candidate | Code | Raw amount | Decoded alternatives | Location |
|---|---:|---:|---|---|
| Blue-Eyes White Dragon | 89631139 | 8 | [8] | Hand |
| Ritual Raven | 34334692 | 65544 | [8, 1] | Monster Zone |

The response selected **Ritual Raven alone**. The diagnostic Core trace recorded one selected physical card and `RESULT ACCEPT mode=exact_sum selected=1 mandatory=0 amount=8`. Adapter and Lockstep both accepted; Core retries were **zero**. End of the World chain ended, Demise was summoned, and the exact Ritual Raven moved to a Graveyard.

## Workflow evidence

### Full quality — CI #1182

[CI #1182](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266039) passed **24/24** steps on exact HEAD `64363f1b83ae0a0ddf0ed77c43a1615f01a75f52`:

- Project Control 5/5 and source-scope 5/5.
- Unit tests: 869 passed, 0 failed.
- OCGCore/Duel integration: 186 passed, 0 failed, 3 skipped (189 total). Two skips remain diagnostic-only; the Fafnir overlay-material test remains skipped because four original pinned CDB rows are absent.
- Real-Core fuzz: 100/100 duels; 71,639 prompts/responses; 0 unanswered and 0 rejected; 71,739 field snapshots; zero chain snapshot, UID identity and field-state mismatches. Twenty-eight raw chain-history count differences and seven chain sessions without a separate `CHAIN_END` remain; all seven ended after terminal `WIN`.
- CPU benchmark: 100/100 duels, 50/50 mirrored pairs valid; Hard 79 wins / 21 losses, Normal 21 / 79; no draws or rejected responses.
- Production build (445 modules), browser suites, DeckEditor IO, image loader and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration passed.
- Coverage manifest: 3,208 card IDs. OCGCore message matrix: 94 message types, 15 review flags (review items, not 15 confirmed defects).
- Artifact #16696270470: 2,624,876 bytes; SHA-256 `a690c90c72ccf24ad21b721c3649cdada1285245fa9ab029b89d89d710b50e4a`; expiry 27 December 2026.

### Pinned-Core diagnostic — #217

[Diagnostic #217](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266046) passed **15/15** steps and all three focused real-Core tests: Puppet Magic candidate order/negative control, Ferret Flames opponent-side greater-sum, and Ritual Raven whole-level packed alternative.

Artifact #16695388271: 4,010 bytes; SHA-256 `52522de348d8d9c68991bfbcd3b3d20ab80cdee4d7e198caf027ca2a64755abf`; expiry 12 January 2027.

## Intermediate attempts retained

- CI #1180 and Diagnostic #215 first assumed Ritual Raven was the only candidate. Core correctly exposed Blue-Eyes as a second candidate; the assertion stopped before a response. This was a fixture assumption, not a Core RETRY.
- CI #1181 was cancelled after a newer corrective commit superseded it.
- Diagnostic #216 built the instrumented WASM and passed its two existing tests, but the new fixture used the default WASM path and failed before duel setup. It was corrected to load the pinned synchronous WASM file explicitly and pass `locateFile`.
- Corrected CI #1182 and Diagnostic #217 passed on the exact HEAD above. All six attempts/results are retained separately in `project-control/runs.jsonl`.

## TASK-003 disposition and remaining limits

TASK-003 remains **OPEN** and FND-002 remains **PARTIAL_NOT_PROVEN**. The new test proves one authentic whole-level packed-alternative path only. It does not establish an official non-empty mandatory SELECT_SUM caller, mixed-controller SELECT_SUM, all zero-contribution or pointer/zone permutations, or universal SELECT_SUM/card-rule parity. The pinned scan of 18 official `SelectWithSumEqual` and five `SelectWithSumGreater` sites remains the reviewed scope; no official non-empty mandatory caller was established. The Fafnir overlay-material scenario remains NOT_RUNTIME_PROVEN because the pinned CDB lacks original rows for Fafnir, Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei.

**Next action:** search only for another authentic official script/card present in the pinned bundle that exercises a distinct zero/packed-value or controller/pointer/zone edge. Do not synthesize a mandatory group or change production code to manufacture coverage. If no authentic source/data path exists, retain that branch as an evidence limitation, not a pass or defect.

## Guardrails

Only integration-test/workflow wiring and audit/control documentation changed. No Adapter, CPU, Core, Lua, CDB, WASM, card data, production UI or game-rule behavior changed. `main` remains untouched; PR #2 remains Open / Draft / Not merged; no merge or deployment occurred.

# CI #1096 and SELECT_SUM Diagnostic #131 — final verification (11 December 2026)

## Exact repository state

- Branch: `audit/engine-quality-roadmap-20261123`
- Exact shared tested HEAD: `0d0bd71c0386a3eeceece5ca4d1d2601f0af5b3c`
- CI #1096: [run 48778254898](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778254898) — SUCCESS.
- SELECT_SUM Diagnostic #131: [run 48778254899](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778254899) — SUCCESS.
- Both tested the exact same HEAD. PR #2 remains open/draft/not merged; no main-branch change.

## CI #1096 — all quality jobs succeeded

- Project Control validation: 5/5 steps succeeded.
- Source-change detection: 5/5 steps succeeded.
- Node 24 full quality job: all 24/24 named steps succeeded.
- Unit tests: 869 passed, 0 failed, 0 skipped.
- OCGCore/Duel integration: 178 tests, 177 passed, 0 failed, 1 intentionally skipped diagnostic-only test.
- The direct natural Taunt cancellation probe emitted this exact result: Core hint 549, player 0, `can_cancel=true`, candidate list [Feral Imp, Blue-Eyes White Dragon], submitted `SELECT_CARD:null`, `naturalRetry=false`, `legalRecoveryAccepted=true`. Thus this exact natural sequence does **not** produce Core RETRY; it remains a negative result for the bounded search, not proof that all natural restricted-target retry paths are absent.
- Seeded OCGCore fuzz: 100/100 duels; 71,639 prompts, 71,639 submitted responses, 71,639 accepted responses; zero rejects and zero unanswered prompts.
- State projection checks: 71,739 field snapshots; 7,012 Core/projected chain links; 7,040 projected history links; zero chain snapshot mismatches; 7,247 UID move identity checks, zero mismatches; 2,948,806 projected-card checks, zero field-state mismatches.
- CPU paired benchmark: 50 valid mirrored pairs, 29 hard-sweep pairs and 21 split pairs; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses, no draws. This is the existing depth-1 heuristic benchmark, not proof of broad strategic quality.
- Production build: 445 modules transformed. Browser acceptance and local network integration jobs all succeeded, including Deck-top, DeckEditor desktop/mobile, routes/Settings/Duel, DeckEditor IO, Phaser image loader and local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep.
- Scope boundaries remain: local network integration is not public NAT/STUN/TURN/production relay acceptance; desktop mobile emulation is not physical Android/WebView/APK acceptance; build success is not offline completeness.
- Coverage artifact ID `16520515490`, 1,897,084 bytes, SHA-256 `431a4c4b09703dc1cd0897bc5301dbe13bc1cb7eaae884f602b37afb0fd80f70`, expires 2026-12-25.

## SELECT_SUM Diagnostic #131 — bounded real-Core trace

- All 15 workflow steps succeeded; the real-Core permutation test passed 1/1.
- Natural Puppet Magic candidates (4, 2, 3, 3): Core accepted 4+2 for exact sum 6, with no RETRY.
- Permuted candidate order (3, 3, 2, 4): the incomplete 4-only response produced a real Core RETRY; the legal 3+3 response was accepted. Trace captured precheck, pre-sort, prompt order, selected response and Core ACCEPT/RETRY result.
- Mixed-zone fixtures: retryCounts [0, 0] for the two tested traces.
- Synthetic mandatory-list fixture: mandatory candidate was retained; optional-only response generated RETRY and the tested valid mandatory+optional response was accepted. Adapter, CPU and Lockstep accepted the tested contract. This is synthetic API-contract evidence, not proof of an active official CardScripts caller supplying a non-empty mandatory list.
- Diagnostic artifact ID `16518778788`, 2,109 bytes, SHA-256 `530ae3b11346ee7fdb370e2600f50e254ec7cef520b18eabc802ba5e01084350`.

## Intervening workflow history

- CI #1094 (run `48778060382`, HEAD `102095abba900ed7fb63b12a7607b4cdc5391b18`): cancelled. Project Control validation and source-scope detection succeeded; full Node 24 job cancelled before dependency installation completed.
- Diagnostic #129 (run `48778060379`, same HEAD): SUCCESS, 15 steps; artifact `16518229145`, SHA-256 `c65c6f3427106cb9e453bd02a38c97e5d322728a5180b857270e6cbfbaeefbba`.
- CI #1095 (run `48778112720`, HEAD `5b86821a2cfcab03f90bdd47e0012b6876fc2ef5`): cancelled. Project Control validation and source-scope detection succeeded; full Node 24 job cancelled during dependency installation.
- Diagnostic #130 (run `48778112728`, same HEAD): cancelled before a diagnostic job was available.
- CI #1096 and Diagnostic #131 are the latest complete successful gates on the current branch HEAD.

## Project Control remains a separate incomplete operation

CI #1096's Project Control check passed against the currently committed source JSON/JSONL and generated files. However, `state.json` and `runs.jsonl` are still behind actual GitHub history (still showing CI #1080 / Diagnostic #115 and the older branch HEAD). Thus validation success must not be misreported as current-state synchronization.

Next governance operation:
1. Append accurate run records for #1093–#1096 and diagnostics #128–#131, retaining cancelled attempts as cancelled and all exact tested SHAs.
2. Update state to current branch HEAD `0d0bd71c0386a3eeceece5ca4d1d2601f0af5b3c`, latest complete successful CI #1096 and diagnostic #131, and retain migration status `INITIAL_INDEX_ONLY`.
3. Run the actual generator to regenerate the five views and then run `--check`. Do not hand-edit generated outputs.
4. Historical FIX migration remains open; empty fixes/inbox registries are not evidence that no historical repairs or ideas exist.

## Task boundaries

- TASK-001 MUST_ATTACK: DONE within documented bounded scope only.
- TASK-002 natural Core-generated restricted-target RETRY: IN_PROGRESS. The natural Taunt hint-549 cancellation fixture was NOT_REPRODUCED (Core accepted cancellation without RETRY); search remains open for other source-backed lifecycle/effect combinations.
- TASK-003 SELECT_SUM: OPEN / PARTIAL_NOT_PROVEN despite successful bounded real-Core permutation evidence.
- No production engine, CPU, UI, Lua, CDB, WASM or deployment changes were made in this reconciliation. No merge.

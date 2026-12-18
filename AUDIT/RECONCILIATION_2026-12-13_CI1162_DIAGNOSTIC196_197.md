# Final synchronization checkpoint — CI #1162 and diagnostics #196–#197

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Validated HEAD:** `58992a66f92cba6233afa8361526a80891753b9a`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956`  
**PR #2:** OPEN / DRAFT / NOT MERGED

## CI #1161 intermediate cancellation
[CI #1161](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089891) was cancelled after the Project Control gate failed on the intermediate commit while generated views were being regenerated. Source-scope passed; the application job was cancelled when the newer commit superseded it. This is not an application test failure.

## CI #1162 — overall SUCCESS
[CI #1162](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187758) passed all required gates:
- Project Control 5/5 and source-scope 5/5.
- 159 run records and all five generated views current; digest `3fb315c11a679699363afa70b8d922111f8a744412c0064ba43865fe3757c246`.
- Application quality 24/24.
- Unit 869 passed, 0 failed.
- Integration 182 passed, 0 failed, 2 diagnostic-only skipped.
- Seeded real-Core fuzz 100/100, 0 rejected responses.
- CPU benchmark, production build, browser acceptance, DeckEditor IO, Phaser card-image loader and local Worker Relay/Trystero/PrivateRoom/Lockstep integration passed.
- Coverage manifest and OCGCore message matrix generated; 94 message types, 15 review flags.
- Coverage artifact #16669556954, SHA-256 `f03d8dd54b625b3e616bcb2d20599da800d61bbe057b593d8c4fd7e7fea27471`.

## SELECT_SUM diagnostics
- Diagnostic #196: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925), 15/15 steps and 2/2 focused tests; artifact #16670050005, SHA-256 `a67882abaf6a833b2ae16d97032300be3c83a733d2f6a6c8afe94498578f5047`.
- Diagnostic #197: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748), 15/15 steps and 2/2 focused tests; artifact #16669299323, SHA-256 `2a0381415860523030dc9e36d1fb4facf04e818ccd6d2d012f39d63f40a5b38d`.
- The exact-sum diagnostic's `retryCounts=[0,1]` is intentional: the second run uses `rejectFirst=true` to send a known-invalid response, asserts the Core RETRY, then sends the valid response. It is not a spontaneous candidate-order failure.
- Synthetic mandatory-group injection modifies only an in-memory Puppet Magic Lua copy and proves API contract only. It does not establish an official live non-empty mandatory caller.
- Authentic Ferret Flames opponent-side greater-sum is proven: player 1 controls all candidates; CPU/Adapter/Lockstep accept two 3000-ATK monsters for threshold 5000; Core accepts without RETRY and moves those physical monsters to the opponent Deck.
- TASK-003 remains OPEN / PARTIAL / NOT PROVEN.

## ANNOUNCE_CARD source matrix
Pinned official scripts reviewed:
- D.D. Designator (33423043): `TYPE_EXTRA, ISTYPE, NOT`; real-Core CPU and human tests exist.
- Mind Crush (15800838): compound `TYPE_EXTRA, ISTYPE, TYPE_MONSTER, ISTYPE, AND, NOT`; live runtime test remains open.
- Archfiend's Oath (22796548): `TYPE_EXTRA, ISTYPE, NOT`.
- Cloak and Dagger (08323633): `TYPE_MONSTER, ISTYPE`.
- Question (38723936): opponent-side `TYPE_MONSTER, ISTYPE`; runtime path remains open.
- Sales Ban (64964750): unfiltered announce.
- Existing Prohibition CPU integration test exercises another official ANNOUNCE_CARD script. Pure evaluator tests cover arithmetic, logical/bitwise/shift, metadata predicates, getters, setcode subtype, alias/token flags and special-card exceptions.
- Lockstep currently validates response shape/range while Core is the final legality validator. Add a real remote invalid-declaration/Core-RETRY test before changing that boundary.

## Terra Firma prompt origin
The 14 player-0 hint-501 SELECT_CARD prompts are end-phase hand-limit discards. Pinned Core Adjust case 20 checks hand size above the default six, emits `HINTMSG_DISCARD=501`, and requests `hand_size - limit` cards. All 14 logged prompts had seven Mirror Force candidates and min=max=1. The real-Core assertion passed in CI #1159, #1160 and #1162. The separate forced-attack target prompt is player 1 / hint 549 / sole candidate Elemental HERO Terra Firma.

## Next technical work
1. Continue TASK-003 source reachability: official non-empty mandatory SELECT_SUM caller and zero-contribution packed alternatives; keep synthetic evidence separate.
2. Continue TASK-004 with real-Core Mind Crush compound filter, Question opponent-side declaration and Lockstep invalid-response/Core-RETRY.
3. No production change until a genuine pinned-Core mismatch is reproduced.

# CI #943 — real pinned-Core REMOVE_CARDS cleanup after natural Hint 549 cancellation

Date: 2026-12-09
Repository: hgghjjjjhv555/Yu-Gi-Oh-game-
Branch: audit/engine-quality-roadmap-20261123
Tested source/test HEAD: 70fb616ecb6a2a4380c65da0a04e5f520483b88e
Test commit: 70fb616ecb6a2a4380c65da0a04e5f520483b88e
Parent: 3411efaa830b5abeb048f74001c8debb3ad91794
Commit message: test(ocgcore): observe raw REMOVE_CARDS before adapter application
Changed file: tests/integration/ocgcore.test.ts only
CI: #943
Run ID: 48298168418
Job ID: 148282984683
Run URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48298168418
Final conclusion: SUCCESS

## Executive result

**PASS — the real pinned OCGCore REMOVE_CARDS message is emitted for the naturally cancelled CPU attacker, and the adapter clears the cancelledCpuAttacks marker while removing that physical attacker from projected MZONE.**

The test does not synthesize or inject an OCGCore message. It observes raw REMOVE_CARDS at the real OcgDuel.update boundary before calling the original adapter handler. The effect used to make Core emit REMOVE_CARDS is a purpose-built in-memory Lua replacement in the test bundle only; it is not the official Compulsory Evacuation Device effect and is never written to production assets.

## Exact test and assertions

Test title: real Core REMOVE_CARDS message clears a naturally cancelled CPU attacker marker

Runtime in CI #943: 83.211016 ms.

Pinned/runtime fixture:
- Real pinned OCGCore WASM and generated duel bundle.
- Original bundled Taunt script, checked for EFFECT_MUST_ATTACK_MONSTER and GetRealFieldID().
- Battle Ox is the CPU attacker whose physical UID is tracked.
- Blue-Eyes White Dragon is the mandatory target selected by Taunt.
- Feral Imp is an attractive but disallowed decoy.
- Pot of Greed opens a real Main Phase 2 chain window.
- Compulsory Evacuation Device is used only as the card identity carrying a test-only in-memory script that calls Duel.RemoveCards(target).

Verified sequence:
1. Original Taunt activates and selects Blue-Eyes White Dragon.
2. CPU Battle Ox reaches the real Core SELECT_CARD Hint 549 target prompt.
3. The CPU's ordinary adapter response is the cancelable null-index response; the test does not inject an invalid index and does not seed cancelledCpuAttacks manually.
4. After Core accepts the natural cancellation, the test captures the Battle Ox physical UID and verifies the marker exists before Main Phase 2.
5. The duel reaches Main Phase 2; Pot of Greed is activated to open a real chain.
6. The human activates the test-only RemoveCards carrier effect, which invokes Duel.RemoveCards on Battle Ox.
7. The test intercepts the raw Core message at duel.update before the original adapter handler runs.
8. Exactly one real REMOVE_CARDS message is observed.
9. Immediately before applying it, the cancelledCpuAttacks marker exists and the same UID is still present in the CPU MZONE.
10. The Core payload identifies exactly that face-up Attack Position MZONE card: controller 1, MZONE, its observed sequence, position 1.
11. After the original adapter handler applies the message, the marker is absent and the same physical attacker is absent from projected MZONE.
12. The removal resolves during the same turn as the natural Hint 549 cancellation.
13. Rejected responses / RETRY = 0.

The observer is installed on update because OcgDuel.run forwards only the active player prompt to exchange(); raw Core messages are applied through update(). The test therefore observes the correct protocol boundary rather than relying on the prompt callback to see a non-prompt message.

## Diagnostic chronology

### CI #942 — retained fixture/observer failure
- Run ID: 48297411359
- Parent test commit: 3411efaa830b5abeb048f74001c8debb3ad91794
- Result: FAILURE at OCGCore integration, 170/171 passed.
- Unit tests: 867/867 PASS.
- The new test failed because its observer saw zero REMOVE_CARDS messages (expected one). The assertion was 0 !== 1. The test was observing through the prompt exchange callback, but REMOVE_CARDS is applied through duel.update rather than delivered as the active player prompt.
- This is a test-observation-boundary failure, not evidence that the production adapter failed to clean the marker. The later test commit corrects the observation point and adds explicit before/after assertions.
- Later quality gates were skipped after the integration failure. Do not count #942 as a full quality-gate pass.

### CI #943 — corrected raw-message observation; final PASS
- Commit: 70fb616ecb6a2a4380c65da0a04e5f520483b88e
- The test wraps duel.update, records raw Core message names, captures marker/card state before applying REMOVE_CARDS, calls the original update handler, then captures marker/card state after application.
- The isolated test passes in 83.211016 ms.
- Integration: 171/171 PASS, 0 failed, 0 cancelled, 0 skipped.
- Unit: 867/867 PASS, 0 failed, 0 cancelled, 0 skipped.
- Project self-check: PASS.
- All 19 substantive quality-gate steps completed successfully, including locked dependency install, pinned Project Ignis data, Unit, self-check, OCGCore integration, seeded Fuzz gate, CPU benchmark, production build, Playwright/Chromium setup, Deck-top browser, DeckEditor desktop/mobile browser, Phaser image-loader browser, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact upload.

## Artifact and data snapshot

- Artifact name: card-coverage-manifest
- Artifact ID: 16281776907
- Size: 1,309,556 bytes
- SHA-256: f1e67139f9e42682e652c0aa66b67db06a2d748a9906af8f7e6bcd93f3754227
- Artifact URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48298168418/artifacts/16281776907
- Manifest generation: 3,208 catalogue IDs.
- OCGCore message matrix: 94 message types; 15 require handler review. These are review flags, not 15 confirmed defects.
- Recorded manifest fuzz-observed counter: 648. The separate raw Fuzz unique-code counter 651 remains an unresolved provenance reconciliation; do not subtract them and invent three missing cards.

The CI log confirms the 867 unit tests and 171 integration tests passed. Fuzz, CPU benchmark, build, browser, local networking, manifest, message-matrix and artifact steps all completed successfully. This report does not claim additional Fuzz/CPU numeric details beyond the CI evidence recorded above.

## Scope and non-claims

This PASS closes the isolated REMOVE_CARDS cleanup assertion for the naturally created cancellation marker. It does not prove:
- the removed attacker returns to MZONE with the same UID after REMOVE_CARDS;
- a removed attacker is offered another attack;
- every possible REMOVE_CARDS payload/controller/location/sequence permutation;
- the official Compulsory Evacuation Device script has this test-only effect;
- every cancelledCpuAttacks lifecycle or every MUST_ATTACK_MONSTER case;
- exhaustive card correctness, external networking, production providers, Android/WebView, offline, accessibility or release readiness.

The test-only in-memory script is deliberately disclosed because it is not the official card effect. No production source, official Lua, CDB, workflow, main branch or deployed asset changed in the test commit.

## Reconciled engine evidence baseline

The following are distinct bounded results and must remain separate:
- CI #911: seeded-marker same-turn MZONE leave/return; same physical UID offered by Core BattleCmd and accepted attack. Marker was seeded by the fixture.
- CI #928: mixed original Taunt + Staunch Defender target groups and the documented target-disappearance scenarios, bounded to those fixtures.
- CI #932: attacker departure under Taunt, bounded scenario.
- CI #933: adapter-injected restricted-target RETRY and legal recovery. This is not a natural Core-triggered RETRY proof.
- CI #939: natural Core-accepted Hint 549 cancellation creates the marker; same-turn MZONE leave/return clears it. It does not itself assert a second attack offer after re-entry.
- CI #943: natural Hint 549 cancellation followed by a real Core REMOVE_CARDS message clears the marker and removes the physical attacker from projected MZONE.

These results collectively improve the lifecycle evidence but do not justify a broad claim that all mandatory-attack/replay/cancellation behavior is closed.

## Historical audit-point range #964–#1013

The existing audit-point reconstruction remains the governing index:
- #964: historical Fuzz #837 remains incomplete at 81 duels; later 100/100 Fuzz runs do not rewrite that historical result.
- #965–#967: MUST_ATTACK / MUST_ATTACK_MONSTER semantics and bounded real-Core scenarios; the complete transition matrix remains open.
- #968: Fuzz diagnostic fingerprints and no-progress guard are implemented and CI-verified; do not recreate them.
- #949–#954 and #960–#962: ANNOUNCE_CARD evaluator, CPU/human legality and ANNOUNCE_RACE work have bounded evidence; exhaustive opcode parity remains open.
- #955/#963: Ritual SELECT_SUM cases have runtime evidence, including packed dual values and select_max; Core pointer/order permutation remains open. Do not fabricate official selects_must or zero-value examples.
- #956–#959: data/import/security findings remain mixed; each claim must retain its own source/runtime/fix status.
- #966/#1013: no-target/replay boundary is not a universal runtime closure; commit #1013 is documentation-only.
- #978: no independently verifiable standalone entry was found in the central ledgers reviewed; keep UNRECONSTRUCTED rather than inventing its content.
- #800–#904: not individually reconstructable from the currently preserved central records; retain UNKNOWN/UNRECONSTRUCTED where evidence is absent.
- CI run numbers, commits, Phase 0–100 and conversational audit points are separate counters. CI #943 does not create audit point #1014.

## Next ordered work

1. Freeze and retain the CI #943 tested baseline. No duplicate REMOVE_CARDS test and no production change for this closed case.
2. Complete the remaining pinned-Core MUST_ATTACK_MONSTER differential: natural Core-driven restricted-target RETRY distinct from injected #933; effect-source and attacker departure combinations; any uncovered replay/target-order boundaries. Reuse existing fixtures and do not repeat bounded PASS cases.
3. SELECT_SUM: compare raw Core pointer/order semantics against adapter/UI/CPU/Lockstep; cover existing Ritual Raven packed values and select_max; investigate only authentic pinned-script selects_must/zero-contribution cases.
4. ANNOUNCE_CARD: exhaustive opcode-to-Core-enum/script matrix for bundled official scripts, human/CPU parity and hidden-opponent-information boundaries.
5. Terra Firma Gravity: identify the source of the 14 SELECT_CARD / player 0 / hint 501 prompts.
6. Reconcile all 15 OCGCore message review flags individually; keep review flags separate from confirmed defects.
7. Reconcile raw Fuzz 651 versus manifest 648 by exact identity/provenance.
8. Data and assets: CDB missing/name-only, Arabic text gaps, runtime artwork references and licensing/source provenance.
9. App/browser: every route and screen, DeckEditor delete/import/export, settings mutations/persistence, responsive mobile, RTL/accessibility and error/empty states.
10. External/release: public STUN/TURN/NAT, production relay/D1, OAuth/Nostr, Android/WebView/physical device, offline cold start, sustained profiling and final release acceptance.
11. Run a final frozen full CI and publish a coverage matrix linking each accepted requirement to source, test, exact SHA, CI, artifact/hash and remaining boundary.

## Repository safety

- PR #2 remains Open / Draft / Not merged.
- main remains dea523b07dc69c222358606f8c5887d98094d956.
- At the time of this tested HEAD, PR #2 had 1,170 commits and the branch comparison was 1,170 ahead / 2 behind, diverged.
- CI #943 test commit changed tests/integration/ocgcore.test.ts only.
- No merge, main edit, production code patch, official Lua/CDB change or Production deployment.
- Workflow concurrency uses cancel-in-progress. Freeze the branch during every quality run and inspect the exact tested HEAD before accepting results.


## Revalidation of earlier #955/#963 and ANNOUNCE_CARD workstreams on CI #943

CI #943 ran the complete integration glob (171/171 PASS). The Actions log explicitly records these existing real pinned-Core tests as PASS on the same tested HEAD d50effc564209f98371c67f6bba11183aeaf7b93:

### SELECT_SUM — existing real-Core cases re-executed
- The Puppet Magic of Dark Ruler selects an exact Level sum through original Lua and live OCGCore — PASS, 53.907990 ms.
- Ritual Raven exercises packed dual-value Ritual Level through Contract with the Abyss and live SELECT_SUM — PASS, 67.281620 ms.
- Black Luster Ritual exercises the pinned Core select_max branch through live SELECT_SUM — PASS, 61.971645 ms.

These revalidate the exact Level sum, packed alternate Ritual Level and select_max minimal-group cases. They do not cover Core pointer/order permutation. The separate source audit still finds no current bundled official path for live selects_must, and no authentic official low-half-zero/high-half-positive case. Keep those NOT_RUN / NOT_FOUND / STATIC_ONLY as applicable; do not fabricate card behavior.

### ANNOUNCE_CARD — existing real-Core cases re-executed
- CPU obeys D.D. Designator ANNOUNCE_CARD non-Extra filter through OCGCore — PASS, 59.562021 ms.
- human D.D. Designator ANNOUNCE_CARD menu only offers Core-legal cards — PASS, 74.182186 ms.
- CPU answers a real Prohibition ANNOUNCE_CARD prompt through OCGCore and Lua — PASS, 60.135521 ms.

These revalidate bounded CPU/human legality and Prohibition prompt handling. They do not establish exhaustive opcode parity across all bundled official scripts or close the opponent-information policy review.

### Historical numbering and limits

This is current execution evidence attached to existing workstreams #955/#963 and #949–#954/#960–#962. It does not reconstruct each conversational point one-to-one and does not create #1014. CI #943 remains a GitHub Actions run number. The historical CI #837 result referenced by #964 remains 81 duels/incomplete; the new CI #943 Fuzz gate is a separate current run and does not rewrite #837.

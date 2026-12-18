# Reconciliation — CI #1080 and Taunt/MST source departure (11 December 2026)

## Verified checkpoint

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Work branch: `audit/engine-quality-roadmap-20261123`
- Exact tested HEAD: `d53ee6809796e3dd20a0fe2982cbfff8696ba906`
- [Engine and Data Quality Gates — CI #1080](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764458029): **SUCCESS, 24/24 Node 24 quality steps**. The two companion validation jobs (source-change detection and Project Control) also passed 5/5 each.
- [SELECT_SUM pinned-Core diagnostic #115](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764457930): **SUCCESS, 15/15 steps** on the same exact HEAD. This is a bounded diagnostic; it does not close the overall SELECT_SUM finding.
- PR #2 remains open and Draft. `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. Nothing was merged or deployed.

## FND-001 / TASK-001 — bounded MUST_ATTACK lifecycle evidence

### New same-chain source-departure fixture

Added a test-only real pinned-OCGCore integration fixture in `tests/integration/ocgcore.test.ts`:

`Taunt resolves its original target restriction after Mystical Space Typhoon destroys the source in the same chain`

The fixture checks the original bundled scripts without rewriting them:

- Taunt passcode/script: `90740329`; its original script uses `EFFECT_MUST_ATTACK_MONSTER`, `GetRealFieldID()` and a handler-bound `Effect.CreateEffect(e:GetHandler())`.
- Mystical Space Typhoon passcode/script: `5318639`; the original script performs destruction through `Duel.Destroy`.
- Taunt's target is selected at activation. The test captures the physical target UID/field slot and the exact physical Taunt source UID/Spell-Trap slot before the chain resolves.
- The CPU activates Mystical Space Typhoon as Chain Link 2 and selects that same Taunt source. Core emits the move of the captured source UID from the Spell/Trap Zone to the Graveyard.
- The observed chain order is Taunt activation, Mystical Space Typhoon activation, Mystical Space Typhoon resolution, then Taunt resolution. The higher link destroys the source before the original Taunt link resolves.
- Afterward, the real hint-549 attack-target prompts contain only the originally selected Marshmallon at its captured field slot; the Blue-Eyes White Dragon decoy is not offered. Both CPU attackers attack Marshmallon. The exact Taunt source remains in the Graveyard and the test observes no rejected/RETRY response.

This is evidence for this exact original-script/pinned-Core sequence. It is not a claim that every `MUST_ATTACK_MONSTER` lifetime branch is now covered.

### Existing real-Core target-departure fixtures revalidated

The same CI integration run also passes both prior isolated target-departure cases:

1. `Taunt does not offer another monster after its selected target leaves before the next BattleCmd`: the first Battle Ox attacks Feral Imp; after Feral Imp leaves, the remaining attacker is not offered the Blue-Eyes decoy.
2. `Taunt target leaving during attack replay does not permit retargeting to another monster`: after a real attack choice, Compulsory Evacuation Device returns Feral Imp to the hand; replay does not offer Blue-Eyes as a replacement target.

Because the source-departure case and target-departure cases now have separate, real pinned-Core fixtures, **TASK-001 is marked DONE for its stated bounded acceptance criteria**.

### Remaining FND-001 limits

FND-001 remains **PARTIAL**, not closed. Still open:

- source departure later during the attack-replay window (distinct from departure during chain resolution);
- simultaneous source and attacker departure;
- a natural Core-generated restricted-target `RETRY` with a legal original-effect sequence.

These are not inferred from the tests above. TASK-002 is now the active work item for the natural-Core-`RETRY` search.

## CI #1080 — verified test and artifact results

| Area | Exact result |
|---|---:|
| Unit tests | 869/869 passed, 0 failed, 0 skipped |
| OCGCore/Duel integration | 176 passed, 0 failed, 1 diagnostic skip |
| Seeded real-Core fuzz | 100/100 duels completed |
| Fuzz prompts / submitted responses | 71,639 / 71,639 |
| Rejected / unanswered responses | 0 / 0 |
| Field snapshots checked | 71,739; 0 chain snapshot mismatches |
| UID-move identity checks | 7,247; 0 mismatches |
| Projected cards checked | 2,948,806; 0 field-state mismatches |
| CPU benchmark | 100/100 duels; 50 valid mirrored pairs; Hard 79–21, Normal 21–79 |
| Deck-top browser regression | Passed |
| DeckEditor desktop/mobile browser regression | 25/25 passed |
| App routes, Settings and Duel browser acceptance | 25/25 passed |
| DeckEditor import/export/delete | 17/17 passed |
| Real Phaser card-image loader | 9/9 passed |
| Local Worker Relay + WebRTC + PrivateRoom/Lockstep | 39/39 passed |
| Card coverage manifest | 3,208 unique IDs |
| OCGCore message matrix | 94 message types; 15 still flagged for review |

### DeckEditor mobile-scroll regression and correction

CI #1079 failed in `scripts/test-deck-editor-browser.mjs`, not in DeckEditor application code. The old test assigned `scrollTop` and dispatched a synthetic `Event('scroll')`; Chromium did not treat that as native wheel input, so the expected next batch never appeared before the timeout.

The test was corrected to hover the card-pool viewport and use Playwright's real `page.mouse.wheel` gesture. It then verifies both a positive native `scrollTop` and an increased rendered-card count. CI #1080's report confirms:

- before scroll: 48 rendered cards;
- after the native wheel gesture: 96 rendered cards;
- `scrollTop = 180`, `scrollHeight = 1365`, `clientHeight = 508`;
- all 25 DeckEditor browser scenarios passed.

No DeckEditor production implementation change was made.

### Coverage and test boundaries

The CI #1080 manifest reports 3,208 unique IDs, 3,343 CDB rows, 2,683 Lua scripts, 3,183 exact CDB passcode matches, 16 name-only matches and 9 CDB missing/unavailable. It reports 11 Arabic records missing for passcodes and 7 Arabic records without passcodes. It also observes 651 unique fuzz passcodes, of which 645 occur in the manifest; six are outside it (`29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`). Three duplicate manifest rows remain to classify (`29762407`, `76792184`, `89194033`). These discrepancies remain open under FND-005/FND-006.

The 39/39 multiplayer checks use local Wrangler/workerd, a real local Durable Object, Trystero and Chromium WebRTC. The run explicitly does **not** prove public Internet NAT traversal, public STUN/TURN, production relay deployment or production credentials. Browser mobile emulation is not physical Android/WebView or APK acceptance. The Phaser image test proves the tested loader behavior against its controlled local fixture, not external image fetchability, offline bundling or licensing.

The CPU benchmark is a depth-1 legal-choice heuristic with no tree search. Its paired result must not be presented as proof of broad strategic AI quality. Fuzz recorded seven chain sessions without CHAIN_END only after terminal WIN; there were zero such cases after other termination. The 28 raw chain-history count differences did not produce a chain snapshot mismatch. Keep these observations visible.

### Failed intermediate runs — correctly classified

- CI #1076 succeeded at source-change and Project Control validation, but its Node 24 full-quality job was **skipped**. It is not a full engine gate.
- CI #1077 failed because the initial fixture selected MST in an earlier optional CPU chain window before Taunt had activated. The test harness timing was corrected.
- CI #1078 failed because the fixture incorrectly expected Taunt to select its target after chain resolution. The original Taunt script selects its target at activation; the fixture was corrected to reflect that order.
- CI #1079 passed the engine integration, fuzz, benchmark, build and earlier browser checks, but timed out at the synthetic DeckEditor scroll test. CI #1080's native-wheel version passed 25/25.

The intermediate failures are retained in `project-control/runs.jsonl`; they are not erased or relabelled as successful runs.

## Next controlled action

- `TASK-001`: **DONE** within the isolated source-departure and target-departure scenarios above.
- `TASK-002`: **IN_PROGRESS** — search for a natural Core-generated restricted-target `RETRY` using an authentic prompt/response sequence and legal original effect. Any adapter-injected invalid response remains a separate negative control. If no natural reproducer is found in the bounded search, document `NOT_REPRODUCED` with the exact searched scope and tested HEAD.
- `FND-001` stays PARTIAL; FND-002 SELECT_SUM stays PARTIAL / NOT PROVEN; the data, message-matrix, external-network, Android, offline and release workstreams remain open according to their registries.

## Governance

Only tests, project-control records, this audit report, the handoff and generated status views are changed in this reconciliation. No engine, CPU implementation, UI implementation, card Lua script, CDB, WASM, production database, production relay or deployment was changed. PR #2 remains Draft and unmerged; `main` is unchanged.

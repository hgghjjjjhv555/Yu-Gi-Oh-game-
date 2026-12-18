# CI artifact review — OCGCore fuzz, message matrix, card coverage, CPU and browser (2026-11-27)

## Scope and provenance

Reviewed the downloadable `card-coverage-manifest` artifact from GitHub Actions run #578:
- Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46009225370
- Tested commit: `b04b773e27aacf27769a40634251cb683949c21d`
- Artifact ID: `15203865693`
- Artifact SHA-256: `16a85ab8d2b98d526a65e9ac84eff5175e26d4136709242d3338b07ab89524a0`
- The artifact contains the generated card manifest, OCGCore message matrix, seeded fuzz report, CPU benchmark, and Phaser browser regression report.

This is a review of the generated evidence. It does not claim external network, remote Cloudflare, OAuth, Android, or production validation.

## Seeded OCGCore fuzz evidence

Configuration: 100 duels, seed `20261123`, random legal human choices against the current CPU policy.

| Measure | Result |
|---|---:|
| Completed duels | 100 / 100 |
| Prompts / submitted responses | 70,486 / 70,486 |
| OCGCore-rejected responses | 0 |
| Field snapshots | 70,586 |
| Projected cards checked | 2,856,506 |
| Field-state mismatches | 0 |
| Core/projected unresolved chain-link mismatches | 0 |
| UID continuity checks for unambiguous MOVE destinations | 7,111 |
| UID continuity mismatches | 0 |
| Unique observed card passcodes | 653 |
| Fuzz guard surrenders | 0 |

The 35 raw Core-vs-adapter chain-count differences are diagnostic history-count differences: the adapter intentionally retains solved links as chain history until `CHAIN_END`; after excluding link IDs already marked `CHAIN_SOLVED`, the compared unresolved counts matched in all 70,586 snapshots.

### Terminal chain-session analysis

Nine chain sessions in the seeded run had no `CHAIN_END` before the duel terminated. All nine ended with a terminal `WIN`; there were zero such sessions after any other termination. Several traces end with `CHAIN_SOLVED` immediately followed by `WIN`; one trace contains a `CHAINED` marker after `WIN` in the same message batch.

This matches the current lifecycle contract in `src/ocgcore/duel.ts`:
- The adapter processes every Core message in the returned batch in order before checking `next.ended`.
- `WIN` clears only transient chain-target overlay state and preserves chain history while the terminal batch is consumed.
- `CHAIN_END` clears the chain history and transient chain flags when Core emits it.
- `src/ocgcore/session.ts` marks the session ended when it sees `WIN` or process status END; `OcgDuel.run()` closes the WASM session in `finally`.

Conclusion: these nine observations are terminal WIN preemptions, not evidence of a nonterminal chain leak. Preserving chain history through the final event batch is deliberate. The audit must not synthesize `CHAIN_END` or clear chain history early merely to make the counters equal.

### New fail-closed fuzz assertion

The fuzz runner now fails if any chain session remains open after a nonterminal termination. Terminal WIN preemption remains separately counted and permitted. This strengthens the gate without excluding terminal cases or lowering any existing assertions.

The assertion was added after run #578, so it is **not yet validated by that run**. A new CI run is required before accepting the change.

## OCGCore message matrix

The generated matrix reports 94 message types:
- 21 prompt adapters
- 55 duel update cases
- 12 answer branches
- 2 session-result cases
- 2 other runtime references
- 66 message types mentioned by tests
- 17 types still requiring explicit classification

The 17 review entries are:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

Important interpretation:
- The matrix uses static source-reference matching. A missing explicit reference is a review flag, not proof that the Core emits the message or that a handler is missing.
- `WAITING` is handled through `OcgProcessResult.WAITING` in `openDuel().advance()`, which requires the last message to be a player prompt; it is not an ordinary board update.
- The pinned wrapper documentation labels `REQUEST_DECK` and `REFRESH_DECK` as “Not used”; this should be verified against the exact pinned `ocgcore-wasm` version before removing their review status.
- The application creates `MODE_GOAT` duels and initializes both players with duelist index 0. This is evidence that tag-duel behavior is not configured in the current session setup, but it does not by itself classify every tag-related message.
- Relation notifications may overlap with authoritative equip/target relationships reconstructed from Core location queries; they still need payload-level confirmation before being marked safely ignored.
- `CUSTOM_MSG`, `MATCH_KILL`, UI hint/selection markers, and `DAMAGE_STEP_START` remain explicitly unclassified. Do not add blanket ignore cases without confirming the pinned Core's writer semantics and intended UI behavior.

No production adapter handler was changed as part of this review. The 17 entries remain open review items, not 17 confirmed defects.

## Card / CDB / Lua / Arabic / image coverage

The artifact contains 3,208 source records:
- 3,155 runtime catalog cards
- 37 runtime token records
- 16 legacy source-only records (not automatically playable)

CDB/Lua:
- 3,183 exact passcode-to-CDB matches
- 16 name-only CDB matches, all source-only legacy entries; these are not accepted as exact identity matches
- 9 records with no exact CDB row
- 2,537 exact Lua script matches
- 610 normal monsters and 36 tokens correctly classified as not requiring an individual effect script
- 16 name-only Lua candidates remain unverified
- No exact-CDB runtime card was reported as missing a required Lua script

The nine CDB-missing records are:
- Armament of the Lethal Lords (runtime record without passcode)
- Chimaera, the Master of Beasts
- Emperor of Lightning
- Glory of the King's Hand (legacy source-only record)
- King of Destruction - Xexex
- Meteo the Matchless
- Queen of Fate - Eternia
- Testament of the Arcane Lords
- Ulevo

These are unresolved source-data records, not authorization to fabricate CDB rows or scripts. Confirm provenance and intended runtime availability first.

Arabic:
- 3,190 records have Arabic name and text
- 11 passcode-bearing records lack a matching Arabic translation
- 7 records have no passcode and therefore cannot be safely joined by passcode

The 11 missing passcode translations are:
`80906030` Blue-Eyes White Dragon (legacy source record),
`90101050` Celtic Guardian (legacy source record),
`36996508` Dark Magician (legacy source record),
`40609080` Dark Magician (legacy source record),
`98596597` Fireball Token,
`40502030` Flame Swordsman (legacy source record),
`603060` Gaia The Fierce Knight (legacy source record),
`80703020` Launcher Spider (legacy source record),
`20404030` Pendulum Machine (legacy source record),
`27847700` Polymerization (legacy source record),
`40907090` Tiger Axe (legacy source record).

The source image inventory has 775 references but zero explicit runtime art references; only three local filename matches were found. An external resolver is configured, but the artifact does not prove successful image fetches or licensing. Do not mark art coverage complete from resolver configuration alone.

The seeded fuzz run observed 653 unique card passcodes. The artifact's `smoke_exercised=1115` and `ocgcore_fuzz_observed=653` are coverage observations, not a proof that every card effect is correct. Unobserved cards are not automatically broken.

## CPU benchmark evidence

The benchmark completed 100 mirrored duels (50 paired matchups, seed `20261123`):
- Hard policy: 81 wins, 19 losses
- Normal policy: 19 wins, 81 losses
- Draws: 0
- Rejected responses: 0
- 31 hard sweeps, 19 split pairs, 0 normal sweeps

The two policies use the same legal-choice scoring heuristic; “normal” adds ±120 judgement noise. Search depth is 1 and tree search is disabled. This demonstrates that the current deterministic policy beats its noisier variant in this sample; it is not a broad strategic-strength benchmark, not a matchup-generalization claim, and not an Android performance measurement.

## Phaser browser regression

The Playwright 1.65.1 Chromium run passed 12 Deck-top visibility/lifecycle scenarios with zero page errors. It exercised the real Vite app and Phaser DuelScene, including hidden Deck cards, announced top cards, draws, shuffle invalidation, and spectator visibility boundaries.

The test seeds projected Deck-top markers to exercise rendering and visibility. It does not replace live OCGCore message traces for every transition; those remain covered separately by integration tests.

## Required follow-up

1. Run CI on the new nonterminal-chain fuzz assertion and inspect the generated artifact.
2. Classify the 17 OCGCore message types using the exact pinned wrapper/Core source and payload-level runtime evidence; retain unresolved status until proven.
3. Resolve the nine CDB-missing records and 16 legacy name-only rows by provenance, not by guessing passcodes or scripts.
4. Fill the 11 exact-passcode Arabic translation gaps and separately decide what to do with seven no-passcode records.
5. Verify image fetch success, runtime references, and licensing; the current artifact does not prove these.
6. Continue separate real-device/network checks for WebRTC, TURN, public relays, OAuth, Cloudflare Preview, Android, and offline cold start.

## Final assessment

Run #578 is strong evidence for the tested seeded adapter paths, CPU policy comparison, and Deck-top browser rendering. It does not close the 17-message classification, card-data provenance, art/licensing, broad rules coverage, or external integration gates. No card data, ruling, OCGCore event order, or production network behavior was changed in this review.


## CI #582 verification of the strengthened chain gate — 2026-11-27

- The new nonterminal unterminated-chain assertion in `tests/ocgFuzz.ts` was exercised by [CI #582](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754) on commit `7a25a9db43a52bf01ff3ba0eb1b6b05127786006`; all 16 workflow steps passed.
- Artifact `15203942626`, SHA-256 `7d332ed6cae97de56f3244bed13dcf833ae40b331f213bd03e00e78eaf70807c`.
- Fuzz output confirms 100/100 duels completed, 70,486 prompts and responses, zero rejected/unanswered responses, zero field-state mismatches, 7,111 UID MOVE checks with zero mismatches, and `chain_sessions_without_end_after_other_termination=0`. The nine unterminated chain sessions remain exclusively terminal WIN preemptions; the new gate passed with `failures=[]`.
- Browser regression passed 12/12 scenarios; CPU benchmark completed 100 mirrored duels with Hard 81 wins / Normal 19 wins / zero draws or rejected responses. The policies share the same depth-1 heuristic; Normal adds ±120 judgement noise, so this is a comparative sample only.
- Card-data nuance confirmed from `src/ocgcore/catalog.ts` and `src/data/decks.ts`: eight of the nine CDB-missing runtime records are listed in `NO_DUEL_DATA` and rejected by deck validation; the ninth, `Glory of the King's Hand`, is source-only and absent from the runtime catalog. The 16 name-only CDB candidates are also legacy source-only records. No speculative CDB rows, scripts, or passcodes were added.
- This CI verifies the strengthened fuzz gate and documentation head; it does not close the 17 message classifications, all-card/ruling coverage, image fetching/licensing, or external network/mobile gates.


## CI #584 — no-duel-data deck guard and full verification (2026-11-27)

- Added a focused unit test in `tests/engine/decks.test.ts` that locks the expected eight `NO_DUEL_DATA` IDs, verifies each remains in the reference catalog, and verifies `validateDeck` rejects it from a playable deck. This guards the existing policy without removing reference data or inventing CDB rows.
- [CI #584](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211) passed all 16 workflow steps on `3970eeff470b54dfbdf8b9912396061f39afa480`, including the new Unit test and the strengthened OCGCore fuzz gate.
- Artifact `15204408523`, SHA-256 `65262915e817f222ac966223c67ba104cffc7662b84696fc8d9682d59a2cfc98`.
- Fuzz artifact: 100/100 duels; 70,486 prompts/responses; zero rejected/unanswered; 70,586 snapshots; 2,856,506 projected cards; zero field, chain, or UID mismatches; 7,111 UID checks; zero nonterminal open chain sessions; nine terminal WIN preemptions; `failures=[]`.
- Browser regression passed; the matrix remains 94 message types / 17 review_required. This does not close the message classification, all-card/ruling, image fetch/licensing, or external integration gates.

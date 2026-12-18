# Reconciliation report — CI #886 and 250 recent workflow runs (supplemental CI data only)

> **Scope correction (2026-12-08):** the user's “last 250#” means conversational audit points #800–#1000 and beyond, not the last 250 GitHub Actions runs. This report's #637–#886 statistics are a supplementary workflow-history measure only. The authoritative point-by-point/ grouped audit reconciliation is `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`. Do not use CI run numbers to infer missing conversational audit-point numbers.


**Snapshot date:** 2026-12-08  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Audit branch:** `audit/engine-quality-roadmap-20261123`  
**Branch HEAD at snapshot:** `4f671791f1a31e7987c26f7f2be6260f6a825ae4`  
**Latest production-source commit identified by branch comparison:** `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`  
**Latest test/diagnostic commit:** `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`  
**Latest full gate:** [CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935), run `48126338935`, SUCCESS.  
**PR:** #2 remains Draft / Open / Not merged. `main` remains unchanged.

## 1. Scope and provenance

This report is a reconciliation of GitHub Actions run records, the full job log for #886, its uploaded artifact, the repository tree, the workflow definition, and the existing audit ledgers. It is not a claim that every application feature, every card, every rules interaction, or every external integration has been exhaustively tested.

The #886 run reports branch head `4f671791...`; the Actions log shows the PR merge checkout `d64088270051b1a07ae0305009e483647f70c431`. The branch compare from test/diagnostic commit `f65f88d4...` to snapshot HEAD `4f671791...` is 9 commits ahead / 0 behind, and those intervening commits touch only audit documentation. The compare from production-source commit `4e422cca...` to snapshot HEAD shows no `src/` changes; the changed test files are `tests/integration/ocgcore-runtime-gaps.test.ts`, `tests/integration/ocgcore.test.ts`, and `tests/ocgFuzz.ts`, with the remaining changes in audit records. This is why the green run is applicable to the current source/test tree, while its evidence does not close untested findings.

## 2. Last 250 GitHub Actions runs

The 250 most recent run records of workflow **Engine and Data Quality Gates** are run numbers **#637–#886**, all triggered by `pull_request`:

| Conclusion | Count | Interpretation |
|---|---:|---|
| success | 60 | Workflow job completed all gates successfully |
| failure | 92 | Workflow recorded a failure; failure cause must be read from the failed step/log |
| cancelled | 98 | Workflow was cancelled; this is not equivalent to a test assertion failure |
| **Total** | **250** | |

All 250 runs have distinct head SHAs. The workflow defines `concurrency.cancel-in-progress: true`, so overlapping runs on the same ref can be cancelled as newer commits arrive. That explains why cancellation is a distinct operational outcome, but this aggregate does not prove the reason for every individual cancellation.

Do not interpret the 92 failures as 92 confirmed product defects. A review of documented, representative recent failures found test-fixture/assertion failures:
- #874: the test expected Boolean `true`, while the pinned Core wire value was numeric `1`; the test assertion was corrected and #875 passed.
- #878: test fixture omitted an event-emitter callback.
- #879: the optional losing-attack premise did not reach the assumed target-selection prompt.
- #880: the Terra Firma fixture did not handle a human `SELECT_CARD` prompt; #881 added a bounded responder and passed.
- Earlier ANNOUNCE_CARD fixture failures #849/#850 were followed by corrected #851/#883 full passes, as recorded in the audit ledger.

These examples are not a complete root-cause classification of all 92 failed runs. The raw outcome counts are complete for the 250-run window; failures not individually associated with an inspected job/log remain **unclassified**, not silently attributed to either product or infrastructure.

## 3. CI #886 — observed execution

Run #886 completed on 2026-12-08. The actual runner log confirms Ubuntu 26.04.1, Node.js 24.22.3 and npm 11.19.1. `npm ci` installed 58 packages and reported 0 vulnerabilities for the audited dependency set (65 packages). OCGCore preparation generated 3,343 selected CDB rows from 14,714 source rows and 2,683 Lua scripts.

| Gate | Actual result |
|---|---:|
| Unit tests | **867/867 PASS** |
| Project self-check | PASS |
| OCGCore / duel integration | **162/162 PASS** |
| Seeded real-OCGCore Fuzz | **100/100 duels completed; 0 failures** |
| OCGCore CPU benchmark | **100/100 duels completed; 0 failures/draws/rejected responses** |
| Production Vite build | PASS; large-chunk warning remains |
| Deck-top browser regression | **12/12 PASS** |
| Phaser card-image loader browser regression | **9/9 PASS** |
| Local Worker / Relay / Trystero / PrivateRoom / Lockstep integration | **39/39 PASS** |
| Card/data coverage manifest generation | PASS |
| OCGCore message matrix generation | PASS; 94 message types, 15 review flags |
| Artifact upload | PASS |

The exact Unit and Integration summaries are present in the #886 job log: 867 tests / 867 pass / 0 fail, and 162 tests / 162 pass / 0 fail. All 18 listed workflow steps completed successfully.

### 3.1 Seeded OCGCore Fuzz details

Artifact: `ocgcore-fuzz.json`, generated 2026-12-08 18:09:21Z, configuration `100 duels`, seed `20261123`.

- 100 requested / 100 run / 100 completed; no incomplete duel and no failures.
- 71,639 prompts, 71,639 submitted responses and decision packets; 0 unanswered and 0 rejected responses.
- 71,739 field snapshots and chain snapshot checks; 0 chain snapshot mismatches.
- 28 raw chain-count differences were recorded separately; the mismatch gate still reported 0 mismatches. Do not relabel the raw-count differences as mismatches.
- 7,247 UID movement/identity checks; 0 identity mismatches.
- 2,948,806 projected-card checks; 0 field-state mismatches.
- 651 unique OCGCore-observed card codes; this is observation coverage, not proof that every observed card effect is correct or that unobserved cards are defective.
- Seven chain sessions ended without a separate chain-end event after terminal WIN; all seven are explicitly classified as terminal-WIN preemptions. Zero chain sessions remained open after another/nonterminal termination.
- Average duel length: 34.93 turns.

### 3.2 CPU benchmark

Artifact: `ocgcore-cpu-benchmark.json`, 100 duels across 50 valid mirrored pairs, fixed seed series starting at `2026112300000`.

- 100/100 completed; 0 failures, 0 draws, 0 rejected responses; average 16.6 turns.
- Hard policy: 79 wins / 21 losses; Normal: 21 wins / 79 losses.
- Pair validation: 50/50 valid; Hard sweep 29, split 21, Normal sweep 0.
- Both use the same depth-1 legal-choice heuristic; Normal adds ±120 judgement noise. No tree search is used. This is a comparative benchmark under these specific fixtures, not proof of general competitive strength or strategy completeness.

### 3.3 Browser and networking checks

**Deck-top browser:** real Vite app and Phaser DuelScene in Chromium; 12 scenarios passed, zero page errors. The test seeds projected Deck-top markers to exercise visibility and rendered textures. Runtime Core message ordering is covered separately by integration tests; this browser test is not an end-to-end walkthrough of every screen.

**Card images:** 9/9 scenarios passed using the production loader path and real Phaser TextureManager. The test used controlled local HTTP proxy responses and deterministic PNG bytes. It verifies CORS handling, 404, timeout, reassignment, late completion and destruction lifecycle. It does **not** verify external wsrv.nl/CDN availability, real card-art correctness, full catalogue loading, or licensing.

**Worker / Trystero / WebRTC:** 39/39 checks passed with local Wrangler workerd, a local Durable Object and relay, Node WebSocket, Chromium peers and real pinned OCGCore WASM. The recorded duel reached turn 86, both peers applied the same 568 ordered decision packets and 1,041 projected events, agreed on terminal winner/public duel state, and the disconnect/fatal-error cases failed closed exactly once. The ICE server list was empty; candidates were local host/prflx, not TURN relay. This proves the local integration path only, not public-Internet NAT traversal, public STUN/TURN, separate physical networks, Cloudflare production/D1, or a public Nostr relay.

## 4. Artifact and reproducibility pointer

The #886 workflow uploaded artifact **card-coverage-manifest**:
- Artifact ID: `16197259698`
- Size: `911,272` bytes
- SHA-256: `79d0a2da4167b41c114c7b4608524f21853e1b31640405796930ded360b6e440`
- Created: `2026-12-08T18:11:51Z`
- Expires: `2026-12-22T18:11:51Z`

The artifact was downloaded and inspected. It contains the card coverage manifest, message matrix, OCGCore fuzz data, CPU benchmark, spectator measurements/boundaries, Deck-top browser JSON and screenshot, card-image browser JSON, and Worker Relay integration JSON.

## 5. Current data and message-matrix reconciliation

From the #886 `card-coverage-manifest.json`:

| Measure | Current observed value |
|---|---:|
| Unique IDs | 3,208 |
| Passcode-bearing records | 3,201 |
| Runtime catalogue cards | 3,155 |
| Runtime token records | 37 |
| Source-only records | 16 |
| CDB rows | 3,343 |
| Exact passcode-to-CDB matches | 3,183 |
| Name-only, unverified CDB candidates | 16 |
| CDB missing/unavailable | 9 |
| No-duel-data exclusions among missing | 8 |
| Exact CDB/script missing review | 0 |
| Arabic name + text present | 3,190 |
| Arabic gaps for passcode records | 11 |
| Arabic records without passcode | 7 |
| Source image references | 775 |
| Runtime art references | 0 |
| Local image matches | 3 |
| External image resolver configured | 3,201 |
| Smoke exercised | 1,115 |
| OCGCore fuzz-observed | 648 |

The 9 CDB missing/unavailable, 16 name-only candidates, 11 Arabic passcode gaps, 7 no-passcode Arabic records and image gaps remain data/provenance work. Eight CDB-missing items are excluded by `NO_DUEL_DATA`; the ninth is source-only. Resolver configuration is not proof of fetch success. Source image references are not included art files. Licensing is unverified. A card observed by Fuzz is not thereby behaviorally verified.

From the generated `ocg-message-matrix.json`:
- 94 message types total; 21 prompt cases, 57 duel-update cases, 13 answer branches.
- 67 types have some test reference; a test reference alone does not prove payload/edge-case coverage.
- **15** types require handler review: `AI_NAME`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.
- These 15 are static review flags, not 15 confirmed bugs or missing handlers. Older ledgers that say 17 are superseded by the generated #886 matrix.

## 6. Reconciliation of stale claims and status conflicts

1. Historical environment entries in `PROJECT_TEST_RESULTS.md` and `PROJECT_FEATURE_MATRIX.md` dated 2026-11-20/21 describe a local Node 22 / missing-dependency / absent-bundle environment. Those facts were accurate for those old snapshots; they are **not** the current remote CI environment. #886 proves Node 24 install, OCGCore preparation, tests and build in GitHub Actions.
2. Earlier records stating OCGCore/WASM or Browser/Worker tests were blocked must remain historical entries, but their **current status** is superseded by #886 for the exact gates that ran. Do not erase the history.
3. Earlier records describing Phase 100's local Worker/Chromium checks as waiting for a successful runner are superseded by #886's 39/39 local integration run, while public TURN/NAT and production deployments remain open.
4. The current message-matrix review count is 15, not 17.
5. #886's CPU benchmark does not prove broad AI quality; the test policy is depth 1 and the match set is finite.
6. The project build succeeded but emits a chunk-size warning (>500 kB; largest generated JS chunks are materially over that threshold). This is a performance/packaging issue to investigate, not a build failure.
7. The current Deck-top browser test does **not** prove all screen navigation. It enters Title → Setup → Duel and checks the DuelScene Deck-top projections. It does not open DeckEditor or validate deck creation/edit/save/delete, settings, Lobby/Watch/Debug screen routes, mobile six-column rendering, or all navigation buttons. The four pure route-stack unit tests are not screen-level browser proof.

## 7. Confirmed open findings after #886

These remain OPEN / NOT_PROVEN unless a focused test below demonstrates otherwise:
1. CPU `cancelledCpuAttacks` same-turn leave/return identity lifecycle.
2. Remaining `MUST_ATTACK_MONSTER` cases: effect-source removal/expiry while attackers remain, multiple independent effect groups, restricted-target retry/stale identity, phase-exit flags and Staunch Defender attack-announcement/replay.
3. `SELECT_SUM` zero-contribution, mandatory/permutation, and UI/CPU/Lockstep parity cases beyond the real-Core fixtures already named in the prior ledger.
4. Exhaustive `ANNOUNCE_CARD` opcode/flag parity across bundled scripts, including aliases/tokens and all filter combinations.
5. Fifteen OCGCore message review flags listed above.
6. Six raw Fuzz codes still need identity/provenance classification against the manifest.
7. CDB, Arabic translation, real-image fetch, runtime art reference and licensing gaps listed above.
8. Public STUN/TURN, Internet NAT traversal, production Cloudflare/D1, live Discord OAuth, public Nostr relay and external-provider behavior.
9. Android/APK, physical touch/device matrix, offline cold-start, visual RTL/LTR/accessibility, and sustained CPU/heap/performance profiling.
10. Complete UI navigation and DeckEditor CRUD browser tests remain absent from the current browser gate. This is especially important given the reported inability to reach the deck editor; source wiring and pure route-stack tests do not establish that the screen is usable.

## 8. Ordered next plan

**P0 — Verify the user-facing route/editor issue first**
1. Add a Chromium end-to-end suite for Title → Setup → DeckEditor; create a deck, add/remove cards, validate counts/banlist, save, reopen, rename, create second deck, cancel/back, and confirm persistence after reload.
2. Cover every reachable screen route (Title, Setup, DeckEditor, Duel, Lobby, Watch, Debug, Settings) through actual UI interactions and assert no page errors, missing screen root, or inert buttons.
3. Add mobile viewport cases including the requested six-card horizontal row with vertical page scroll, keyboard/touch reachability and settings/menu access. Do not mark the issue fixed until the actual browser scenarios pass.

**P1 — Finish focused rules/engine gaps**
4. Add the pinned-Core cancelled-attacker leave/return regression, then close the remaining MUST_ATTACK_MONSTER matrix.
5. Complete SELECT_SUM boundary/permutation differentials and ANNOUNCE_CARD opcode coverage using real pinned Core prompts; keep test harness assertions tied to actual wire types.
6. Trace the 14 Terra Firma human `SELECT_CARD` prompts (player 0, hint 501, seven Mirror Force candidates) to their source before changing responder or production logic.

**P1 — Resolve data and protocol queues**
7. Classify the 6 unmatched raw Fuzz codes; resolve the 9 CDB, 16 name-only and 11 Arabic passcode gaps only from trusted provenance.
8. Review each of the 15 message flags from Core producer through runtime adapter, projection, UI/replay and runtime evidence.

**P2 — External/release acceptance**
9. Run TURN/public NAT traversal across separate networks/devices; validate production Cloudflare D1/Worker with explicit preview credentials; run live OAuth/Nostr cases without touching production data.
10. Validate actual external card-image samples and licensing; add runtime artwork refs only after provenance is established.
11. Run Android/device, offline cold-start, visual accessibility/RTL and sustained memory/CPU profiles.
12. Only after these gates and independent review, reassess PR #2; do not merge or deploy automatically.

## 9. Final status

- **CI status:** latest complete quality workflow is GREEN (#886) on the current PR source/test tree.
- **Source changes:** no production `src/` changes occurred in the audit/test delta reviewed here.
- **Tests:** unit, OCGCore integration, seeded Fuzz, CPU benchmark, build, specified browser suites and local Worker/WebRTC suite passed as quantified above.
- **Failed attempts:** preserve the 92 failure conclusions in the 250-run history; representative causes include test-fixture/assertion failures. Unclassified runs remain unclassified.
- **Cancelled:** 98 cancelled workflows are not test failures.
- **UI/editor status:** NOT VERIFIED end-to-end; do not claim all pages or DeckEditor are fixed.
- **Open work:** engine edges, 15 message reviews, data/assets, external providers, Android/offline/performance, and full UI navigation remain open.
- **Release status:** PR #2 Draft/Open/Not merged; `main` unchanged; no Production deployment.

This report supersedes older current-status snapshots where they conflict with #886 evidence, while retaining historical run records and their exact original outcomes.

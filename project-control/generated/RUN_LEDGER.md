# Project run ledger

> Generated from append-only `project-control/runs.jsonl`. Do not edit manually.
> Updated: 2026-12-11T02:33:21Z · Source SHA-256: `524d645a8d071af1fcef9e39aac4e203d25f4218c202090c3235322368a9c193`

| Record | Workflow | Run # | Result | Tested HEAD | Job | Artifact | Run URL |
|---|---|---:|---|---|---:|---|---|
| RUN-CI-1071 | Engine and Data Quality Gates | 1071 | SUCCESS | `276f36c1dd4d` | 149653537011 | 16475762135 / 90d9f63cf0b41f242f5b067bcccebde68228fbd33702b62c4456e452416b2658 | [Open](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48687370740) |
| RUN-SELECT-SUM-106 | SELECT_SUM pinned-Core order diagnostic | 106 | SUCCESS | `276f36c1dd4d` | 149654269943 | 16475001834 / edbf1548be71bfcc6f7a9b09d59268733f8b159c271ae8b1d56a2dbd0066c489 | [Open](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48687370854) |
| RUN-CI-1072 | Engine and Data Quality Gates | 1072 | SUCCESS | `4a86fc19c08a` | 149691240749 | 16480327768 / 9f0de3f2e27d54779eb49211b0acefd3b539580177ceca19fc1f1f7e93e5917d | [Open](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289345) |
| RUN-SELECT-SUM-107 | SELECT_SUM pinned-Core order diagnostic | 107 | SUCCESS | `4a86fc19c08a` | 149691064335 | 16479452946 / 810ffd9db4e2fa81e7648372b3f25a763ddf36d90b71a125754e75060c002fbf | [Open](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289349) |

## RUN-CI-1071 — Engine and Data Quality Gates

- Tested HEAD: `276f36c1dd4d62a698965adb7a8a5390c5abe9d2`
- Scope: Node 24 and npm ci; Pinned OCGCore preparation; Unit tests and project self-check; OCGCore/Duel integration; Seeded real-Core fuzz; CPU benchmark; Production bundle build; Deck-top browser regression; DeckEditor desktop/mobile browser regression; App routes, Settings and Duel browser acceptance; DeckEditor import/export/delete browser acceptance; Phaser card-image loader browser regression; Local Worker Relay, Trystero WebRTC, PrivateRoom and Lockstep integration; Card coverage manifest generation; OCGCore message/prompt matrix generation
- Limits: Does not prove public Internet NAT/STUN/TURN or production multiplayer behavior; Does not prove physical Android/WebView acceptance or APK installation; Does not prove offline completeness, image licensing, or every card/script rule; CPU benchmark remains a bounded depth-1 heuristic comparison
- Notes: All 24 named workflow steps reported success. Job logs show app/DeckEditor/network pageErrors arrays empty in the recorded browser reports. Node 20 deprecation warnings for actions targeting Node 20 and punycode/url.parse deprecation warnings remain maintenance observations.

## RUN-SELECT-SUM-106 — SELECT_SUM pinned-Core order diagnostic

- Tested HEAD: `276f36c1dd4d62a698965adb7a8a5390c5abe9d2`
- Scope: Exact pinned OCGCore/WASM revision checkout and assertions; Compile-time-only trace patch; Two WASM builds and wrapper rebundle; Natural Puppet Magic SELECT_SUM case; Permuted Puppet Magic candidate-order case; Synthetic non-empty mandatory-list contract
- Limits: Synthetic mandatory-list behavior is not proof that an active official caller supplies a non-empty mandatory list; Puppet Magic and permutation traces do not exhaust SELECT_SUM controller/zone/order/zero-value behaviors; Overall SELECT_SUM remains PARTIAL / NOT_PROVEN
- Notes: The natural 4+2 case was accepted. A deliberately incomplete 4-only response under permuted candidate order caused Core RETRY, then the legal 3+3 response was accepted. The synthetic mandatory case rejected optional-only response and accepted the mandatory Level-4 choice. Adapter/CPU/Lockstep accepted within the tested contract.

## RUN-CI-1072 — Engine and Data Quality Gates

- Tested HEAD: `4a86fc19c08aa2370720b5b3e12c0135130dd94d`
- Scope: Node 24 and npm ci; Pinned OCGCore preparation; Unit 869/869, 0 failures, 0 skips; OCGCore/Duel integration 175 pass, 0 failures, 1 diagnostic skip; 100/100 seeded real-Core fuzz duels; 71,639 prompts and responses; 0 rejected and 0 unanswered; 71,739 field snapshots; 7,012 Core/projected chain-link checks; 7,040 projected chain-history links; 7,247 UID move identity checks; 2,948,806 projected card checks; zero recorded chain snapshot, UID move or field-state mismatches; CPU benchmark: 50 valid mirrored pairs; Hard 79 wins/21 losses, Normal 21/79; no draws; Production build: 445 modules transformed; build completed; Deck-top, DeckEditor desktop/mobile, app routes, DeckEditor IO, image loader and local Worker/Relay/WebRTC/PrivateRoom/Lockstep tests; Coverage manifest: 3,208 cards; 94 OCGCore message types, 15 require handler review
- Limits: Automated Chromium route/browser checks are bounded and do not prove every browser/device interaction. Recorded app/DeckEditor/network pageErrors arrays were empty.; Public Internet NAT/STUN/TURN, production multiplayer behavior and bad-signature handling across all live public receive paths are not established by local relay tests.; Physical Android/WebView acceptance, APK installation, offline completeness, art correctness/licensing and exhaustive card/script parity are not established.; CPU benchmark is a bounded depth-1 heuristic comparison; not evidence of broad strategic quality.; Fuzz metrics include 28 raw chain-history count differences but zero chain snapshot mismatches; seven sessions did not emit CHAIN_END before terminal win. Keep these as observations, not silently discarded.
- Notes: All 24 named full-quality workflow steps succeeded. Project-control validator and source-scope detector also succeeded (5/5 steps each). The full workflow was correctly run because the commit changed the quality-gates workflow. Browser reports included pageErrors: []. Build warnings remain: node actions targeting Node 20 forced to Node 24; punycode/url.parse deprecations; Vite/native config/chunk size warnings. These are maintenance observations, not CI failures.

## RUN-SELECT-SUM-107 — SELECT_SUM pinned-Core order diagnostic

- Tested HEAD: `4a86fc19c08aa2370720b5b3e12c0135130dd94d`
- Scope: Pinned Core and compile-time-only trace instrumentation; Natural Puppet Magic 4+2 exact-sum acceptance; Permuted Puppet Magic candidate order and incomplete 4-only response; Synthetic non-empty mandatory-list contract; Adapter, CPU and Lockstep contract acceptance
- Limits: Synthetic mandatory-list behavior is not proof that an active official script caller supplies a non-empty mandatory list.; The natural/permuted Puppet Magic cases do not exhaust SELECT_SUM controller, zone, pointer/order or zero-value behavior.; Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
- Notes: All 15 workflow steps and the 1/1 targeted diagnostic test succeeded. Exact tested HEAD matches CI #1072.

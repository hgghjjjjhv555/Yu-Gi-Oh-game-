# Governing product sequence — updated 18 December 2026

**The current user-approved order is now defined by [MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md](MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md).** It supersedes earlier ordering in this file where they conflict.

1. Finish Monster Reborn policy and Flute regression by full CI on #2.
2. Create the exhaustive local/external dependency/resource inventory.
3. Make runtime genuinely Local-first/Offline: card art, 33 Tokens, fields, fonts, sound/music, effects, card data, CDB/Lua, OCGCore/WASM, UI assets, local storage/cache, and no hidden runtime calls.
4. Complete real-Core SELECT_SUM coverage.
5. Complete OCGCore message handling and remaining engine/rule gaps.
6. Improve CPU/AI strategy.
7. Measure and improve performance/memory.
8. Android/WebView/APK.
9. UI/duel-board redesign and all contextual controls.
10. Release/security/licensing/privacy gates.

Branch information and source candidates are catalogued in [BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md](AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md). Branches are inputs only; #2 is the single development branch. No branch deletion or main merge is authorized by this plan.

Latest code/test status (source-of-truth head when this note was written: `bfb82ed228ca42f1b775cc4ff9c68a49b40da10d`; documentation-only inventory follow-up follows):
- Monster Reborn source/unit fix: `3a3e8e84e509446c079b07ef0a711f948dbeaa49`.
- Flute + Monster Reborn real-Core integration tests: `f4e60f2fe6670eb38b5f0fd14aa507250280d0be`.
- They are implemented but still awaiting a workflow run on #2. Do not label them PASS.
- Test migration assertion cleanup: `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`; current #2 branch head at the earlier checkpoint was `ec8adac...`; subsequent documentation and audit commits are recorded below. No push or pull_request workflow run is available on the code/test HEAD or current documentation HEAD. The workflow is not present on main, and no connected workflow-dispatch action is available; manual dispatch must be done from GitHub Actions by a repository user.
- Offline inventory report: [AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md](AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md), status FIRST PASS / NOT COMPLETE; detailed callsites and next inventory work are listed there.
- Current workflow entry: [Engine and Data Quality Gates](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/workflows/quality-gates.yml). The workflow's manual dispatch forces the full gate.


## Offline inventory update — 18 December 2026

- Added [AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md](AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md), captured from #2 code HEAD `e05398c1817d3b9ca4bc08064a8e7f62680ee3f1`.
- Initial asset baseline: 186 files / 33,869,041 bytes under assets; 28 local SFX; 2 fonts; 6 translated-card data files; no local complete card-face pack; no Service Worker/PWA manifest.
- External calls classified include startup GTM/fonts/account/Sentry, user-triggered YouTube, card/field art, lobby profile/country/flags, KLIPY, Nostr/WebRTC/TURN and Discord.
- OCGCore prep script supports pinned local inputs through OCG_*_DIR environment variables; true offline npm install/build remains untested.
- This is a first-pass inventory only; the automatic exhaustive scan and offline browser acceptance remain TODO. Monster Reborn full CI remains first priority and unverified on the current code head.
- CI check: no push or pull_request run was found for exact head `e05398c...`; main was not touched to force CI.

---

# Latest execution checkpoint — 18 December 2026

> This addendum supersedes the older 16 December status below where they conflict. Detailed ordered phases and branch-transfer rules now live in [the 18 December integration and product roadmap](docs/BRANCH_INTEGRATION_AND_PRODUCT_ROADMAP_AR_2026-12-18.md).

- Current engine-quality branch: `audit/engine-quality-roadmap-20261123` (#2). `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #2 remains Open / Draft / Not merged.
- Monster Reborn policy/test repair is implemented in commit `3a3e8e84e509446c079b07ef0a711f948dbeaa49`: current Custom GX policy is Limited to one, while GOAT historical policy remains Forbidden. The Yugi historical-deck test now checks migration identity rather than assuming that one Monster Reborn copy is illegal.
- Exact CI #1300 failure and root-cause log: [CI1300 Monster Reborn repair reconciliation](AUDIT/RECONCILIATION_2026-12-18_CI1300_MONSTER_REBORN_POLICY_FIX.md). CI #1300 failed only three unit assertions on pre-fix HEAD `7389853...`; later Core integration/fuzz/build/browser steps were skipped.
- **The repair has not yet been tested by a new workflow run.** The latest available full gate is still #1300 on the old pre-fix SHA. Do not call the repair PASS until a full quality run finishes on the current #2 branch.
- Manual workflow dispatch is available in [Engine and Data Quality Gates](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/workflows/quality-gates.yml). Select branch `audit/engine-quality-roadmap-20261123`; the workflow is configured to run the full gate for manual dispatch.
- PR #3's Flute + Lord of D. + Blue-Eyes original-card regression and a stronger Monster Reborn deck-limit regression are now in `tests/integration/card-regressions.test.ts` (commit `f4e60f2...`). They are pending execution on #2; the existing `test:integration` glob includes them, so no duplicate workflow was copied. See [port report](AUDIT/RECONCILIATION_2026-12-18_PR3_CARD_REGRESSION_PORT.md).
- Project Control canonical records and generated views remain stale. Do not hand-edit generated files; reconcile canonical JSON/JSONL and run the generator plus `--check` in the project environment.
- Work order and all product wishes (engine, local artwork/offline, card data/Arabic, CPU, UI, multiplayer/privacy, performance/Android) are sequenced in the linked roadmap. No whole-branch merge, main update, release or deployment is authorized.
- The live 17-branch/PR and Project Control staleness inventory is [here](AUDIT/RECONCILIATION_2026-12-18_LIVE_BRANCH_AND_PROJECT_CONTROL_SNAPSHOT.md); it supersedes older branch-count/base-SHA snapshots where they differ.

---

# Next Steps — 16 December 2026

## Latest verified gates

- Full application quality: [CI #1289](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49651173787), SUCCESS on final exact HEAD `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`. Unit 873/873; integration 192 passed / 3 skipped / 0 failed; real-Core fuzz 100/100 with 71,639 accepted responses, zero rejected/unanswered, and zero UID/move, field-state or chain-snapshot mismatches. CPU benchmark, production build, all browser acceptance, local Worker Relay/Trystero/PrivateRoom/Lockstep integration, coverage manifest and OCGCore message matrix passed.
- [Diagnostic #324](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49651173648) passed 5/5 focused pinned-Core SELECT_SUM diagnostics and built both diagnostic WASM variants. Its bounded cases include permutation traces, official Ferret Flames opponent-side SELECT_SUM and official Ritual Raven packed alternatives; mandatory official SELECT_SUM and universal parity remain unproven.
- CI #1289 Project Control and source-scope checks passed. CI #1287 had already validated the TASK-013 code commit; #1289 repeats the full gate on the final documentation checkpoint.

## Current workstream

1. **TASK-008 (P1) IN_PROGRESS — relay trust and external connectivity.** Deployed TURN and cross-runner relay-only Trystero proof already exist. Public Nostr Relay Smoke #4 connected to and received publish acknowledgements from all five configured relays; two independent subscriptions each received one copy of the isolated ephemeral event (no per-relay delivery attribution). CI #1290 passed local Worker Relay, Trystero WebRTC, PrivateRoom and Lockstep integration; the 150-message per-connection valid-event cap and distinct signed-decline rate limit tests pass. Remaining: real home/mobile/corporate NAT coverage, public-relay interruption/reconnect over time, concurrent multi-connection Worker stress, malformed-but-valid payload handling and Trystero compatibility beyond the tested 0.26.0/0.27.0 pair. Hosted relay smoke is not household/mobile NAT proof.
2. **TASK-003 (P1) remains OPEN / FND-002 PARTIAL_NOT_PROVEN.** Eight bounded authentic original-script real-Core SELECT_SUM paths pass. Diagnostic #322 adds focused permutation, Ferret Flames opponent-side and Ritual Raven packed-alternative evidence. Zero-contribution and pointer/zone-order cases remain; no mandatory official SELECT_SUM caller is proven.
3. **TASK-010 / TASK-009 (P2) — offline and Android.** The source inventory says the app remains web-only, without an Android wrapper or service-worker cold-start path. Continue local resource packaging, remote-call gating, then airplane-mode cold-start/play tests and physical Android/WebView tests. Do not claim APK/offline readiness.
4. **TASK-011 (P2) — privacy, performance and release gates.** Public lobby presence/chat are plaintext to public relays; private invitations are encrypted; spectator codes are public; direct P2P may expose peer IP. Decide disclosure/consent and whether relay-only IP privacy is required, then complete telemetry/data minimization, dependency/security, performance/memory and release gates.
5. **TASK-013 (P2) — implementation validated.** HAND_RES RPS results and PLAYER_HINT ADD/REMOVE now reach typed UI events; scene presentation is implemented and CI #1287 passes the real-Core adapter event assertions. Remaining proof: dedicated Phaser browser visual scenario, official-card PLAYER_HINT provenance if one is identified, and task-registry closure after the project-control generator is run. See `AUDIT/RECONCILIATION_2026-12-16_TASK013_OCGCORE_PLAYER_FEEDBACK.md`.
6. **TASK-006 / TASK-007 (P2) — data provenance.** Classify six fuzz-observed unmatched passcodes and three duplicate manifest rows; refresh CDB, Arabic text, script and artwork provenance.
7. **TASK-012 (P3) remains DEFERRED** until engine correctness and prompt parity are stable.

## Governance

- CI #1290 and Diagnostic #325 passed on source-code baseline `04f43e56a985bf444b8005781475e2d85c5ea0dc`; Diagnostic #326 passed on workflow-only commit `f1596fd36605e03a3f06f7eff7ff1cdffb6674bd`. Public Nostr Relay Smoke #4 passed on `aa8d39f72b84d1d9983d0273dce8997efc7064c6`. CI #1291 was cancelled after all code-facing stages through production build passed, before browser steps; it is not counted as full validation. No workflows remain active at this checkpoint.
- CI #1285 exposed missing locale keys and #1286 exposed a duplicate test-local declaration; both were corrected before #1287. Neither is treated as a pass.
- Project-control task registry still shows TASK-013 OPEN because the generator has not been run in the project environment. Do not edit the registry or generated views by hand; synchronize them together when the generator is available.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No main update, merge or deployment.

## Detailed evidence

See `AUDIT/RECONCILIATION_2026-12-15_TASK008_RELAY_TRUST_NAT_REVIEW.md`, `AUDIT/RECONCILIATION_2026-12-15_TASK008_NOSTR_PUBLIC_RELAY_TRYSTERO_FOLLOWUP.md`, `AUDIT/RECONCILIATION_2026-12-16_TASK013_OCGCORE_PLAYER_FEEDBACK.md`, and `AUDIT/HANDOFF_LATEST.md`.

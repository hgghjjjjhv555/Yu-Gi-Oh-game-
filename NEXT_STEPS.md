# Current checkpoint — 1 January 2027 (supersedes the older sequence below)

**Latest complete application gate:** [CI #1634](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53175195680), SUCCESS on code/test SHA `85aa73ae7b0235bf65c283ea07cdaab81acdccc5`; all 36 quality steps passed. The Actions workflow then committed the verified local OCGCore manifest/revision, leaving branch head `1a49d80560c2d58d15fe86bdf4f75cb3f87529ae`.

**CPU checkpoint:** the four-level paired benchmark ran 1,152 games across six comparisons. Every paired 95% confidence interval includes zero, so the strength hierarchy is not yet proven. The main next engineering gap is that Normal/Hard/Expert still use the same shortest-valid generic selection policy for many `SELECT_SUM` / `SELECT_TRIBUTE` prompts. Implement Core-validator-backed strategic ranking before claiming a level is stronger. Details: `docs/CPU_DIFFICULTY_PROFILES_AR_2026-12-31.md` and `AUDIT/RECONCILIATION_2027-01-01_CI1633_1634_CPU_DIFFICULTY_AND_PROJECT_STATE.md`.

**Project Control remains stale:** `state.json` still points to #1538 / 0376b3…, and `runs.jsonl` still ends at #1541-PC (319 records); #1633/#1634 are not recorded. CI #1634's Project Control pass validates internal source/generated consistency, not remote run synchronization. Do not edit generated views manually; update canonical records and run `node scripts/project-control.mjs`, then `--check`.

**Open work:** TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN (no official non-empty mandatory SELECT_SUM prompt proven); TASK-007 card-data/Arabic/artwork provenance gaps; TASK-009 physical Android/WebView acceptance; TASK-011 privacy/performance/release gates. TASK-012 is still DEFERRED in the registry despite active CPU work; TASK-013 remains OPEN in the registry although HAND_RES/PLAYER_HINT UI lifecycle is implemented within its documented scope, with no original-card PLAYER_HINT trigger proven. Reconcile task states through the Project Control generator.

**Governance:** PR #2 remains OPEN / DRAFT / not merged; branch is 2,205 commits ahead and 3 behind main at this checkpoint. No merge, APK, physical-device validation, deployment or release was performed. CI docs-only paths are ignored, so this documentation update does not itself rerun the application gate.

---

# Governing product sequence — updated 18 December 2026

**The current user-approved order is now defined by [MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md](MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md).** It supersedes earlier ordering in this file where they conflict.

1. **Phase 0 PASS:** Monster Reborn policy/current-vs-GOAT legality and Flute/Lord of D./Blue-Eyes Core regression — CI #1301 on exact HEAD `df1a8e13d0da50ff02546d75084d32c74459e26c`.
2. Complete the exhaustive local/external dependency and asset inventory; reconcile card-art provenance, six observed token/passcode gaps, duplicate aliases, Arabic gaps, CDB exclusions and all network callsites.
3. Make runtime genuinely Local-first/Offline: full local card art and 33 Tokens, fields, fonts, sound/music, effects, card data, CDB/Lua, OCGCore/WASM, UI assets, local storage/cache and no hidden Solo runtime requests.
4. Complete real-Core SELECT_SUM coverage.
5. Complete OCGCore message handling and remaining engine/rule gaps.
6. Improve CPU/AI strategy.
7. Measure and improve performance/memory.
8. Android/WebView/APK.
9. UI/duel-board redesign and all contextual controls.
10. Release/security/licensing/privacy gates.

The secondary branches and their dedicated comparison/archive records have been removed. Only `main` and #2 remain. Historical branch-derived findings may be retained as unverified leads, but no deleted branch, code, test, asset, or CI result is an active source of truth. Re-establish every required behavior on #2.

## Latest exact test result
- Full gate: [CI #1301](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638), run ID `50300320638`, completed SUCCESS on `df1a8e13d0da50ff02546d75084d32c74459e26c`.
- Unit 874/874; integration 194 pass, 3 skipped, 0 fail; Fuzz 100/100, 72,151 accepted, 0 rejected/unanswered; CPU benchmark 100 duels; build, browser E2E, image loader, local Worker/Trystero all pass.
- Monster Reborn current Limited + GOAT Forbidden and Flute/Lord of D./Blue-Eyes Core tests are proven PASS.
- Card coverage artifact: [card-coverage-manifest.zip](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638/artifacts/17228521130). It reveals only 3 local card-face matches, 3,201 external image resolver entries, 11 Arabic passcode gaps, six fuzz-observed passcodes outside the manifest, three duplicate passcode groups and nine CDB missing/unavailable entries. Exact dispositions and caveats are in `AUDIT/RECONCILIATION_2026-12-18_CI1301_FULL_GATE_AND_CARD_COVERAGE.md`.
- Phase 1 is still open. No offline runtime implementation or cold-offline acceptance has been proved.
- Project Control canonical run ledger still needs reconciliation for #1301; the job validated the existing records but did not make stale 15-Dec data current.
- Locked `npm ci` reported 0 vulnerabilities; temporary E2E tooling install reported 3 high-severity findings without advisory IDs. Audit those packages separately; no `--force` remediation.

## Offline inventory progress
- [AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md](AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md) — initial network/resource scan plus CI manifest results. Status FIRST PASS / NOT COMPLETE.
- Continue Phase 1 before starting Phase 2 Offline. Do not jump to SELECT_SUM before the agreed Offline phase.

---

# Latest execution checkpoint — 18 December 2026

> This addendum supersedes the older 16 December status below where they conflict. The governing product priorities and execution order are maintained in `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`. The deleted branch-integration roadmap is not a current reference.

- Current engine-quality branch: `audit/engine-quality-roadmap-20261123` (#2). `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #2 remains Open / Draft / Not merged.
- Monster Reborn policy/test repair is implemented in commit `3a3e8e84e509446c079b07ef0a711f948dbeaa49`: current Custom GX policy is Limited to one, while GOAT historical policy remains Forbidden. The Yugi historical-deck test now checks migration identity rather than assuming that one Monster Reborn copy is illegal.
- Exact CI #1300 failure and root-cause log: [CI1300 Monster Reborn repair reconciliation](AUDIT/RECONCILIATION_2026-12-18_CI1300_MONSTER_REBORN_POLICY_FIX.md). CI #1300 failed only three unit assertions on pre-fix HEAD `7389853...`; later Core integration/fuzz/build/browser steps were skipped.
- **The repair has not yet been tested by a new workflow run.** The latest available full gate is still #1300 on the old pre-fix SHA. Do not call the repair PASS until a full quality run finishes on the current #2 branch.
- Manual workflow dispatch is available in [Engine and Data Quality Gates](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/workflows/quality-gates.yml). Select branch `audit/engine-quality-roadmap-20261123`; the workflow is configured to run the full gate for manual dispatch.
- PR #3's Flute + Lord of D. + Blue-Eyes original-card regression and a stronger Monster Reborn deck-limit regression are now in `tests/integration/card-regressions.test.ts` (commit `f4e60f2...`). They are pending execution on #2; the existing `test:integration` glob includes them, so no duplicate workflow was copied. See [port report](AUDIT/RECONCILIATION_2026-12-18_PR3_CARD_REGRESSION_PORT.md).
- Project Control canonical records and generated views remain stale. Do not hand-edit generated files; reconcile canonical JSON/JSONL and run the generator plus `--check` in the project environment.
- Work order and all product wishes (engine, local artwork/offline, card data/Arabic, CPU, UI, multiplayer/privacy, performance/Android) are sequenced in the linked roadmap. No whole-branch merge, main update, release or deployment is authorized.
- Repository cleanup status: only `main` and #2 remain; the old 17-branch snapshot was removed and must not be used as current status.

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

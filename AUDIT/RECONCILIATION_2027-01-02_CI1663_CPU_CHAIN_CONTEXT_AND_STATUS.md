# Reconciliation — 2 January 2027: CI #1663, CPU chain context and remaining engine work

## Scope and verified references

- Repository: [hgghjjjjhv555/Yu-Gi-Oh-game-](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-).
- Work branch: `audit/engine-quality-roadmap-20261123`.
- Current branch HEAD before this reconciliation commit: `6ec5ed9472bcefe883ebba771e23ee8367d12a5e`.
- Parent code/test HEAD validated by the full workflow: `10b81c81c98abc177bb0443dd07e14c676d7495a`.
- Main remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- PR [#2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) remains OPEN / DRAFT / NOT MERGED. No merge, rebase, retarget or main-branch write was performed.

## CI #1663 — complete pass

[Engine and Data Quality Gates #1663](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53200181731) completed SUCCESS on exact code/test HEAD `10b81c81c98abc177bb0443dd07e14c676d7495a`. The workflow reported 36/36 steps successful, with no failed or cancelled steps in that run.

The completed scope included:

- Node 24 locked dependency install, pinned full OCGCore data preparation and offline cache reuse.
- Unit tests, project self-check, OCGCore/Duel integration, seeded prompt/response fuzz and four-level CPU benchmark.
- Production build, Phaser Deck-top and real card-image loader browser checks, DeckEditor desktop/mobile and import/export/delete acceptance.
- Routes/Settings/Duel browser acceptance, off-origin HTTP/WebSocket denial, offline-only production runtime checks and disabled Multiplayer/TURN/Discord endpoint checks.
- Android WebView bundled-dist build and Chromium acceptance with packaged resources, no Service Worker dependency and no off-origin requests.
- Card/script/image/Arabic coverage manifest generation, OCGCore message/prompt matrix generation, artifact upload and verified runtime-bundle commit.

Coverage artifact: [card-coverage-manifest #18425577856](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53200181731/artifacts/18425577856), 2,243,012 bytes, expiry 15 January 2027. This report records artifact metadata only; it does not infer item-level coverage counts without parsing the artifact contents.

After the successful workflow, its bundle step created commit [`6ec5ed9`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/6ec5ed9472bcefe883ebba771e23ee8367d12a5e) — `Bundle verified local OCGCore runtime data`. That follow-up commit changed `assets/ocgcore/duel.manifest.json` and `assets/ocgcore/duel.revision`; it is a generated resource-manifest/revision update, not a new CPU/source-code change. Consequently the current branch HEAD is `6ec5ed9472bcefe883ebba771e23ee8367d12a5e`, while the validated code/test HEAD remains `10b81c8`.

Runs #1660, #1661 and #1662 were cancelled when later commits superseded their heads. They are superseded attempts, not evidence of failing test suites. CI #1663 is the completed full validation for the resulting source state.

## CPU chain decision improvements

Commits #1660–#1663 introduced and validated a context-aware chain response layer:

1. Chain value still starts from the candidate card's effect text/type baseline.
2. Extra value is added when a negation responds to an incoming effect classified as material, or removal targets correspond to visible opposing monsters/backrow.
3. Draw/search value depends on the CPU's own hand pressure; Special Summon value depends on its own free Monster Zones.
4. Explicit LP payments are compared with the CPU's own LP reserve. The last commit corrected a doubly escaped regular expression that had been matching escaped text rather than ordinary card text.
5. The context features use the incoming public chain link, visible opposing cards/ATK and the CPU's own resources. They do not inspect the opponent's hidden hand or facedown card identities.

This remains a heuristic evaluator driven partly by effect-text classification. It is not proof that every card effect has been semantically parsed correctly, and it is not multi-ply search. The CPU benchmark step passed in #1663, but no new exact pairwise win-rate numbers are asserted here. The last quantitatively documented benchmark remains CI #1659: all pairwise 95% cluster intervals crossed zero, so the intended Easy < Normal < Hard < Expert strength ordering was not statistically established. Keep that limitation visible.

## Additional regression hardening in this reconciliation

The final #1663 fix corrected the LP text expression at the integration point. The parser previously had no isolated unit test for fixed costs versus half-LP costs. This reconciliation extracts that deterministic parsing into `cpuLifePointCost` and adds direct cases for:

- Fixed payments (including a second numeric amount).
- Half-current-LP payments, including odd LP totals (rounded up, preserving the existing behavior).
- Unrelated recovery text, unsupported six-digit costs and invalid LP input.

The new parser test and the refactor are included in this branch commit. They are **not yet CI-verified** at the time this report is authored; the new branch run must pass before this hardening is treated as validated.

## Project Control and task-registry drift

The latest full workflow's Project Control validation step passed, but the source registry itself is stale relative to the live branch. The validation script checks schema, the selected run IDs recorded in `runs.jsonl`, and whether the generated views match the current Project Control source digest; it does not query GitHub to compare the stored branch HEAD/latest run against the live refs.

Observed source state before this report:

- `project-control/state.json` says `updated_at=2026-12-31T19:44:00Z`, branch HEAD `0376b3ba8b0243276353e77ad58b640989d1501d`, and latest full quality run #1538.
- `project-control/runs.jsonl` contains 319 records; its tail stops at #1541 Project Control validation. It has no records for #1660–#1663 or the generated bundle commit.
- `TASK-003` and `TASK-007` action text still cites the #1538 checkpoint.
- `TASK-013` remains OPEN and `FND-010` remains OPEN in structured records, although the [#1590 reconciliation](RECONCILIATION_2026-12-31_CI1590_TASK003_TASK007_TASK013_CPU_LEVELS.md) documents the player-facing HAND_RES / PLAYER_HINT UI and lifecycle work as DONE within that bounded scope. That closure is not proof of an original official-card PLAYER_HINT trigger; its test-only Lua fixture limitation remains explicit.
- `TASK-012` is still DEFERRED in the structured registry, while the branch now contains live CPU context scoring and repeatable paired benchmarks. It must not be marked DONE: current work is still heuristic, the benchmark is limited to eight curated deck matchups, and deeper search / wider validation remains outstanding.

Do not edit generated Project Control views by hand. Follow-up must update the canonical task/state/run sources, record the superseded cancelled runs as such, append the #1663 success and bundle-commit evidence, correct TASK-013's bounded completion and TASK-012's active/deferred classification, then run `node scripts/project-control.mjs` to regenerate and revalidate all five views. That synchronization is still OPEN; the green Project Control check in #1663 is not a substitute for live-ref freshness.

## Remaining engine and release work

| Item | State | Evidence-based next step |
|---|---|---|
| TASK-003 / FND-002 — SELECT_SUM | OPEN / PARTIAL_NOT_PROVEN | Continue only with source-backed original-card cases. The 23 reviewed official SelectWithSum* call sites still do not establish a non-empty mandatory `selects_must` prompt; synthetic mandatory injection is API-contract coverage, not official-card proof. |
| TASK-007 / FND-006 — CDB, Arabic and artwork provenance | OPEN | Parse the newest CI #1663 manifest item-by-item, resolve remaining CDB and Arabic gaps, and keep artwork downloadability/licensing separate from source references. |
| TASK-009 / FND-008 — Android | OPEN | #1663 proves the bundled WebView distribution under Chromium; it does not prove an installable APK or physical-device lifecycle, touch, RTL, storage and offline acceptance. |
| TASK-011 / FND-009 — release readiness | OPEN | Triage dependency/security findings, privacy/storage behavior, chunk sizes, low-end startup/memory/frame-time budgets and measurable release go/no-go criteria. |
| TASK-012 — CPU strategy | ACTIVE WORK / ACCEPTANCE NOT MET | Extend effect semantics and strategic decisions with broader paired seeds/decks; retain per-level decision metrics and confidence intervals; investigate deeper search only against performance and memory budgets. Do not claim the desired difficulty ladder until results support it. |
| TASK-013 / FND-010 — HAND_RES / PLAYER_HINT UI | IMPLEMENTED IN BOUNDED SCOPE; REGISTRY NEEDS SYNC | Update the structured registry and finding state to match the #1590 report, while retaining the original-card proof limitation. |

## Guardrails retained

- No main-branch changes, merge or PR promotion.
- No claim that the four CPU difficulty levels have proven a statistical strength hierarchy.
- No claim of physical Android acceptance or APK validation from Chromium bundled-dist tests.
- No synthetic mandatory SELECT_SUM fixture presented as official-card proof.
- No redistribution or licensing claim inferred from artwork/CDB inventory alone.

## CI #1667 — fixture regression and correction

[CI #1667](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53201855359) reached the unit-test gate on exact HEAD `fe18f76fdc9a159d6f3c93437f48af69f4ea0370` and reported 859/860 tests passing. The newly added `cpuLifePointCost` unit test passed. The sole failure was the existing chain-score profile-order test: its shared `base` fixture did not initialize the newly required incoming-source fields (`incomingSourceImpact` was undefined), so the policy's finite-input guard returned 0 for all four profiles and invalidated the old monotonicity assertion. This was a stale test fixture, not evidence that the LP parser or strategic weights regressed.

Correction on the follow-up commit: initialize the shared fixture with `negatesIncomingActivation=false`, `removesIncomingSource=false`, `incomingSourceKind='other'` and `incomingSourceImpact=0`. The tests for a linked high-impact source, an unrelated window and a weak source remain intact. This correction requires a fresh CI run; no pass is claimed until that run completes.

# Reconciliation — CI #1072, SELECT_SUM Diagnostic #107 and Project Control Baseline

**Date:** 11 December 2026 (UTC)  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Exact tested HEAD:** `4a86fc19c08aa2370720b5b3e12c0135130dd94d`  
**PR:** #2, Open / Draft / Not merged  
**Main HEAD:** `dea523b07dc69c222358606f8c5887d98094d956`

## 1. What changed

Commit `4a86fc19c08aa2370720b5b3e12c0135130dd94d` introduced the project-control registry, generated status and mindmap views, INBOX capture model, and an always-on structured-data validation job. It also modified the quality-gates workflow to classify changed paths since the last fully validated HEAD. The commit changed documentation, project-control data, generator code and CI workflow only; it did not change application runtime, duel engine, card scripts, CDB, WASM or test source.

The source-scope classifier correctly chose to run the full gate because `.github/workflows/quality-gates.yml` itself changed. The project-control validator also ran independently.

## 2. Full quality gate — CI #1072

- Run: [48698289345](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289345)
- Job: `149691240749`
- Result: **SUCCESS — all 24 named workflow steps succeeded**.
- Start: `2026-12-11T02:27:39Z`; completion: `2026-12-11T02:33:21Z`.
- Exact tested HEAD: `4a86fc19c08aa2370720b5b3e12c0135130dd94d`.
- Project-control validator job `149691064101`: SUCCESS, 5/5 steps.
- Source-scope detector job `149691064479`: SUCCESS, 5/5 steps; correctly ran the full gate.

### Test and runtime evidence

- Unit: **869 passed, 0 failed, 0 skipped**.
- OCGCore/Duel integration: **175 passed, 0 failed, 1 diagnostic skip** (176 total, same separation used by earlier runs).
- Production build: 445 modules transformed and build completed.
- Browser coverage: Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete and Phaser image-loader scenarios passed. The recorded app/DeckEditor/network browser reports contained `pageErrors: []`.
- Local multiplayer integration: Worker Relay, Trystero WebRTC, PrivateRoom and Lockstep tests passed. This is local integration evidence, not external Internet/NAT proof.

### Seeded OCGCore fuzz

- **100/100 duels completed**; 71,639 prompts, 71,639 submitted responses; 0 rejected responses and 0 unanswered prompts.
- 71,739 field snapshots and 71,739 chain-snapshot checks.
- 7,012 Core chain-link checks, 7,012 projected chain-link checks and 7,040 projected chain-history links.
- 28 raw chain-history count differences were recorded, but **0 chain snapshot mismatches**.
- 7,247 UID move identity checks; 0 UID mismatches.
- 2,948,806 projected-card checks; 0 field-state mismatches.
- 651 unique observed card codes.
- Seven chain sessions did not emit `CHAIN_END` before duel finish; all seven corresponded to terminal wins, and none followed other termination. Preserve as an observation; the green gate does not erase this diagnostic detail.

### CPU benchmark

- 50/50 mirrored pairs valid; no incomplete or invalid pairs.
- Hard: 79 wins / 21 losses / 0 draws. Normal: 21 wins / 79 losses / 0 draws.
- This remains a bounded depth-1 heuristic benchmark and is not broad strategic-quality proof.

### Manifest and message matrix

- Generated manifest: 3,208 cards; 3,201 catalogue entries with passcodes; 3,183 exact CDB passcode matches.
- Arabic data: 11 passcode records missing Arabic text; 7 Arabic records without passcodes.
- Fuzz-observed passcodes: 651 unique, of which 645 appeared in the manifest. Six were outside the manifest: `29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`.
- Three duplicate manifest passcodes were recorded: `29762407`, `76792184`, `89194033`.
- OCGCore message matrix: 94 message types; 15 require handler review. Those 15 flags are review prompts, not 15 proven runtime defects.

### Artifact

- [card-coverage-manifest artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289345/artifacts/16480327768)
- Artifact ID: `16480327768`; size: 2,623,403 bytes.
- SHA-256: `9f0de3f2e27d54779eb49211b0acefd3b539580177ceca19fc1f1f7e93e5917d`.
- Expiry: `2026-12-25T02:33:17Z`.

## 3. Targeted SELECT_SUM diagnostic — #107

- Run: [48698289349](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48698289349)
- Job: `149691064335`
- Result: **SUCCESS — 15/15 workflow steps; 1/1 diagnostic test**.
- Exact tested HEAD: `4a86fc19c08aa2370720b5b3e12c0135130dd94d`.
- Artifact ID: `16479452946`; size 2,109 bytes; SHA-256 `810ffd9db4e2fa81e7648372b3f25a763ddf36d90b71a125754e75060c002fbf`; expiry `2027-01-10T02:29:52Z`.
- Natural Puppet Magic 4+2 accepted. Under permuted candidate order, the incomplete 4-only answer produced Core `RETRY`, then legal 3+3 was accepted.
- Synthetic mandatory-list contract with `must=1` rejected optional-only response, then accepted mandatory Level 4 plus optional Level 2.
- Adapter/CPU/Lockstep accepted within these tested contracts.
- This does not prove that an official active caller supplies a non-empty mandatory list and does not exhaust controller, zone, pointer-order or zero-contribution cases. **Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.**

## 4. Maintenance warnings and evidence boundaries

The successful logs still include warnings: `actions/checkout@v4`, `setup-node@v4` and `upload-artifact@v4` target Node 20 and were forced onto Node 24; `punycode` and `url.parse()` deprecations; Vite/native-config and bundle chunk-size warnings. These did not fail the gate and should remain maintenance items, not be misclassified as duel-engine defects.

The automated gate does not establish public Internet NAT/STUN/TURN connectivity, production multiplayer security, physical Android/WebView acceptance, an installable APK, offline completeness, image licensing/correctness, or exhaustive card-rule parity.

## 5. Project-control migration boundary

The structured project-control registry now points to these exact successful runs and their tested SHA. The initial migration contains 12 tasks, 9 findings, 4 decisions, 6 release gates, 4 append-only run records (CI #1071/#1072 and Diagnostic #106/#107), zero fixes imported, and an intentionally empty INBOX. Zero structured fixes does **not** mean there were no historical repairs: `PROJECT_REPAIR_LOG.md` and all existing reconciliation reports remain intact. The historical corpus was not bulk rewritten or deleted.

Generated views are projections of the canonical JSON/JSONL records. The updated generator checks seven outputs and is run locally before commit and again in CI. New run records are appended; prior records are not rewritten.

## 6. Current next engineering work

`TASK-001` remains the active next task: add isolated pinned-Core, test-only coverage for (A) effect source departure while its target remains through chain resolution/replay, and (B) target departure while the effect source remains during pending attack selection/replay. Existing attacker-departure, Staunch Defender target-disappearance and Adapter-injected RETRY tests must not be duplicated or mislabeled. Keep the combined source+attacker case separate, and do not claim a natural Core-generated restricted-target RETRY unless reproduced. No production engine/Lua change is justified without a source-backed mismatch and a regression.

**No merge, deployment or main-branch change was performed.**

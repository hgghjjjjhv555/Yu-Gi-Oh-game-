# Reconciliation — CI #1099 / SELECT_SUM Diagnostic #134 and project-control update

Date: 2026-12-11

## 1. Exact GitHub evidence

- Branch: `audit/engine-quality-roadmap-20261123`
- Documentation/project-control commit under validation: `80509719eb01bdefdf87e475897aa9e116de58bd`
- CI #1099: SUCCESS. Source-scope detector and project-control validator both succeeded. The Node 24 / OCGCore / CPU / build / manifest job was skipped by source-scope classification because this commit only changes project-control/documentation outputs and records.
- SELECT_SUM Diagnostic #134: SUCCESS. All 14 workflow steps completed successfully.
- PR #2 remains OPEN / DRAFT / NOT MERGED. No merge, deployment, or main-branch update.

## 2. Diagnostic #134 evidence

Artifact: `select-sum-pinned-core-order-diagnostic`, ID `16539206780`, 2,109 bytes, SHA-256 `057303a2ac8a401b977dd64ef72679b456dfe9e2b1c569ee273f6f671308df66`.

Pinned inputs:
- ocgcore-wasm@0.1.6
- WASM source `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`
- Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`
- CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- CDB `172462f1e7405c7544cc256471d3310df6e6b7c3`

### Authentic-card bounded cases
- Puppet Magic natural exact-sum case accepted the legal 4+2 selection without retry.
- Under candidate permutation, Core rejected the deliberately incomplete 4-only response with an exact-sum RETRY, then accepted the legal 3+3 response.
- Two authentic Tokusano Shinkyojin mixed-zone cases completed, accepted by Adapter/CPU/Lockstep, with zero retries and the expected before/after hand/field/grave snapshots.

### Synthetic API-contract case — explicitly separate
A cloned in-memory Puppet Magic script set Battle Ox as mandatory immediately before the original SelectWithSumEqual call. The fixture was labelled `TEST_ONLY_IN_MEMORY_LUA_INJECTION`; no checked-in Lua or production asset changed. Core retried an optional-only response and accepted the mandatory choice. This is API-contract evidence only, not an official-card behavior claim and not proof that a live official caller supplies a non-empty mandatory list.

### Classification and limits
Artifact classification: `PARTIAL_BOUNDED_PASS_WITH_SYNTHETIC_MANDATORY_CONTRACT`.
SELECT_SUM remains `PARTIAL / NOT_PROVEN`. Mixed controllers, all relevant zones, zero-contribution boundaries, complete pointer/order permutations, and official mandatory-list caller reachability remain open. No universal parity claim is made.

## 3. Project-control record synchronization

- Appended exactly two run records: `RUN-CI-1099` and `RUN-SELECT-SUM-134`.
- Total canonical run records: 58 (56 previous + 2).
- Updated `state.json` diagnostic pointer to #134 and its exact tested HEAD/artifact metadata.
- Updated FND-002 with the newly evidenced bounded cases and explicit limits.
- Linked Diagnostic #134 to TASK-003 evidence; current active task remains TASK-002 and is not silently reordered.
- The full quality gate remains CI #1098 on `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f` (24/24). CI #1099 is not misrepresented as a full application test.

## 4. Generated views and governance

Regenerated all five canonical projections from JSON/JSONL: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, `PROJECT_MINDMAP.mmd`, and `PROJECT_MINDMAP.svg`. Source digest: `ef7ac3d1bbadc2e55f7bc0359c0ac8d42448f4cb1da8d39093d1181c08d56eb4`.

Historical reports and the intentionally partial initial migration boundary are preserved. No historical repairs were invented or bulk-imported. INBOX remains capture-only. `state.repository.branch_head` continues to mean the last fully validated code/test HEAD, not the current documentation branch tip.

## 5. Next work

1. Continue TASK-002's bounded natural restricted-target RETRY search; keep adapter-injected invalid responses separate.
2. Continue TASK-003's SELECT_SUM caller-reachability and remaining edge coverage; do not close FND-002.
3. Preserve the existing order for ANNOUNCE_CARD, message-handler review, data provenance, network trust, Android/WebView, offline/local resources, privacy/performance and release gates.
4. Before any merge, run the full quality workflow on the final code/test HEAD and require explicit approval.

## Final disposition

Project-control records and generated views are synchronized to the verified #1099/#134 evidence. CI #1099 and Diagnostic #134 passed. The full application quality baseline remains #1098. PR #2 remains draft/open/unmerged; main and production were not changed.

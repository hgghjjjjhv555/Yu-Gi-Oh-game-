# Next Steps — after CI #1140 / Diagnostic #175 (12 December 2026)

Diagnostic #175 passed on exact HEAD `866dceaebf916666bb8f8181366976d77846ac7b`: 15/15 workflow steps, 1/1 focused test, both diagnostic WASM variants built, npm wrapper rebundled, and Core traces/field snapshots uploaded. Puppet Magic exact 4+2 accepted; permuted incomplete 4-only caused genuine Core RETRY followed by accepted 3+3. Two authentic Tokusano Mixed Zone cases had no RETRY. Synthetic mandatory-list evidence remains API-contract-only; official live caller reachability is unproven. TASK-003 remains OPEN and FND-002 PARTIAL_NOT_PROVEN.

CI #1140 passed Project Control and source-scope checks: 118 records, five generated views current. This update appends #1140/#175, so the 120-record ledger requires fresh docs-only validation. CI #1134 remains the latest full application quality gate (24/24) on code/test HEAD `3275094111c9df83c76da0f65565ee3885d6972d`.

TASK-002 fixture review: CI #1122's Malicious Fiend test did not reproduce a natural Core RETRY; `rejected=[]`. Its observed hint-549 candidates after the source left differed from the test's assumption (Blue-Eyes White Dragon and Feral Imp were offered, Kuriboh was not), Dark Elf attacked Feral Imp, and the follow-up Battle Ox prompt was declined. Treat this as a fixture/expectation mismatch, not a production defect. Next, add test-only initial-field and move-event observation to establish why Kuriboh is absent; separate source-departure continuation assertions from a natural-RETRY test, which must require an actual positive rejected-response record and exact repeated-prompt fingerprint.

1. Validate 120 records and five generated views with fresh Project Control `--check` and source-scope CI.
2. TASK-002: investigate authentic original-script source departure later during attack replay with test-only instrumentation; do not change production behavior without a reproduced runtime regression.
3. TASK-003: continue official caller reachability, mixed controllers, non-empty official mandatory groups, candidate/card-pointer ordering and zero-contribution boundaries.
4. Then TASK-004, TASK-008, TASK-005, TASK-006/007, TASK-009/010/011. TASK-012 CPU strategy remains deferred until engine correctness/parity is stable.

No production code, Lua, CDB, WASM, main or merge changes. PR #2 remains Open / Draft / Not merged.

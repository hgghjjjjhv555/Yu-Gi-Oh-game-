# YGO Duel Origins — Phase 36: Fixed-width CDB integer validation

**Date:** 2026-11-20
**Base:** Phase 35 archive, checksum-verified before extraction.
**Scope:** Validate numeric field ranges in `src/ocgcore/bundle.ts` before `cardData()` converts Project Ignis CDB values to WASM integer fields.

## Confirmed gap

Phase 35 verified that required fields were integers, but did not constrain their storage/ABI widths. JSON strings such as values larger than 64 bits or unsigned fields below zero could pass the validator and later be truncated, wrapped, or rejected only when the card is passed to OCGCore.

## Change

- Added exact integer parsing through `BigInt`; safe JS integers and decimal strings are accepted without precision loss.
- Enforced the CDB/WASM field widths consumed by `cardData()`:
  - `alias`, `type`, `level`, `attribute`: unsigned 32-bit.
  - `setcode`, `race`: signed 64-bit SQLite integer range.
  - `atk`, `def`: signed 32-bit.
- Kept passcode validation and uniqueness checks from Phase 35.
- Error messages distinguish malformed integer values from out-of-range values.

## Tests and verification

- `tests/engine/bundleValidation.test.ts`: **8/8 passed** through Node 22.16.0 native TypeScript stripping. New cases reject underflow/overflow on each constrained field and accept legal integer boundaries, including values beyond JavaScript's safe-number range represented as decimal strings.
- Focused independent tests: bundle validation (8), content fingerprint (3), and fetch timeout lifecycle (3): **14/14 passed** using a temporary local extension resolver only to compensate for this project's extensionless TypeScript imports under Node's native loader.
- Global TypeScript 5.8.3 parser: **197 TS/TSX files, zero parse diagnostics**.
- ZIP/source baseline SHA verification: passed before work; archive/patch reapplication checks are recorded in the delivered phase report.

## Environment limits

- Official `npm test` stops before running tests: `tsx: not found` (exit 127). There is no `node_modules`, and the npm cache is empty.
- Project requires Node 24.x; available runtime is Node 22.16.0.
- Network DNS is unavailable, so dependencies, pinned Project Ignis repositories, and Node 24 could not be downloaded.
- `assets/ocgcore/duel.json.gz` and `data.json.gz` are intentionally absent from this archive. Therefore these checks use fixtures and do not prove the real Project Ignis bundle passes the new ranges.
- No WASM/OCGCore, Lua, browser, WebRTC, or device integration was run. P1-01/P1-02/P1-03 remain open.

## Status

Phase 36 closes the fixed-width integer validation gap at source/fixture level. It does not close real-bundle compatibility or the broader OCGCore acceptance criteria.

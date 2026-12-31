# TASK-003 follow-up — Full CDB source correction and zero-low pointer ordering

**Date:** 31 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Base commit:** `a0f763dc30a1f79a2e68eef4b899ed34681d7740`

## 1. Original card rows are in the pinned official CDB

The pinned BabelCDB revision in `scripts/prepare-ocgcore.mjs` is now `7511a6c94794fb69d437744ee98af42a852ce138` (25 December 2026). I inspected the SQLite tables in the upstream `cards.cdb` at that exact revision, rather than inferring from a card-script filename.

The official `cards.cdb` contains these four original rows:

| Card | Passcode | Official CDB row |
|---|---:|---|
| Drytron Mu Beta Fafnir | 1174075 | Present |
| Drytron Zeta Aldhibah | 96026108 | Present |
| Prediction Ritual | 30392583 | Present |
| Prediction Princess Tarotrei | 94997874 | Present |

The upstream `cards.cdb` Git blob is `f6e9430b95bc3efc6fef521c29d6159ca5f18004`. No row was created, altered, or copied from an unofficial database.

## 2. Why CI #1521 reported the four rows missing

The integration test was reading `assets/ocgcore/duel.json.gz` through `readBundle()`. That file is intentionally trimmed for the runtime: the preparation log reported **3,343 of 14,808 cards**. The off-catalog Drytron/Ritual cards are not in the game catalog, so their omission from this slim runtime bundle is expected and is not proof that their source rows are missing.

The full source file `assets/ocgcore/data.json.gz` is generated from the pinned full CDB and retains the complete card table and scripts. The Drytron overlay-material integration now reads this full source bundle, asserts the four exact original passcodes, and fails explicitly if any required source row is absent. It no longer silently skips because the slim runtime excludes off-catalog cards.

This is a test-fixture source-selection correction, not a request to expand the local runtime bundle with off-catalog cards. The small `duel.json.gz` output remains deliberately trimmed.

## 3. Zero-low callback test: Core orders physical card objects

CI #1521's one failing assertion expected an inverted response-index list to place the packed `0x00010000` candidate last in the order consumed by Core. That assumption was invalid.

The pinned `parse_response_cards` implementation resolves response indices to `card*` objects and then sorts the selected pointer list before `SelectSum` validates the sum. Therefore the caller's submitted index sequence is not the final sequence checked by Core. The test now makes the physical candidate allocation/order explicit by placing the two Level-3 monsters before Battle Ox in the field setup. It deliberately over-selects the packed-zero card plus both Level-3 cards, expects Core RETRY when its pointer-sorted final candidate contributes zero after the sum is complete, then submits the minimal two-Level-3 exact subset and verifies that Core accepts it while Battle Ox stays on the field.

The Lua callback remains an in-memory test-only modification of the original Puppet Magic script. It is not evidence that Battle Ox, Puppet Magic, or any other official card naturally returns `0x00010000`. The local Adapter currently recognizes the over-selected set as mathematically orderable even though Core's pointer-ordered validation retries it; this test records that boundary explicitly. A universal ordering-parity claim is not made.

## 4. Scope and acceptance

- The four original card rows are confirmed in the pinned official upstream `cards.cdb`.
- The Drytron test reads the full prepared source bundle and checks exact passcodes; CI must still execute the duel.
- Zero-low Core retry is now tested against physical pointer ordering, followed by a minimal accepted subset; CI must still confirm the scenario.
- Candidate identity/zone/controller assertions and min/max integration boundaries from the previous commit are retained.
- No card row, official Lua script, production runtime card catalog, gameplay implementation, or `main` branch was modified.
- `TASK-003` remains OPEN and `FND-002` remains PARTIAL / NOT PROVEN until the updated full gate succeeds and a genuine original-card mandatory `SELECT_SUM` prompt is demonstrated.


## CI #1522 follow-up

CI #1522 confirmed that the full CDB contains the four original card rows and reached the live Drytron SELECT_SUM prompt. The test then selected the first Blue-Eyes copy by passcode alone; the opening draw can expose another physical copy in Hand. The assertion now locates the Blue-Eyes candidate by both passcode and Monster Zone location.

The zero-low diagnostic no longer assumes the Adapter places the zero contribution first. It checks that the Adapter preserves the selected physical set, then uses the compile-time-only Core trace to assert the actual pointer-resolved `RESPONSE_CARD` order of the rejected over-selection. The diagnostic workflow's test-name filter is updated to include this renamed zero-low test, so the trace gate actually executes it.


## CI #1524 follow-up — Xyz overlay decoding and material procedure

The pinned `ocgcore-wasm@0.1.6` message parser intentionally normalizes an overlay card's encoded location. `parseInfoLocation` removes the `LOCATION_OVERLAY` bit from `location`, returns the parent Monster Zone as `location`, and stores the physical overlay index in `overlay_sequence`. The SELECT_SUM assertion now checks `location === MZONE`, a valid `overlay_sequence`, and distinct physical overlay indices for Drytron Alpha Thuban and Zeta Aldhibah. It no longer tests the raw Core overlay bit after the wrapper has decoded it.

The official Xyz procedure uses `SELECT_UNSELECT_CARD` through `Group.SelectUnselect`, not a single `SELECT_CARD` list. The integration test now selects Alpha and Zeta individually through that real procedure and marks Fafnir as summoned only after the live field/overlay state confirms both materials are actually attached. This prevents an early boolean flag from confusing "summon requested" with "Xyz summon completed".


## CI #1525 follow-up — query Xyz materials using the parent-zone mask

The `ocgcore-wasm` wrapper forwards the location passed to `duelQueryLocation` as the query's location mask. The Xyz-material query must include the parent Monster Zone and the Overlay bit together. Querying `OVERLAY` alone is not a valid location query and produced the native buffer `Error: eof` at `duelQueryLocation`.

Both the in-progress Xyz completion check and final post-Ritual overlay snapshot now query `MZONE | OVERLAY`. The separate SELECT_SUM prompt still validates the wrapper-decoded `MZONE` location and `overlay_sequence` values.


## CI #1526 follow-up — inspect overlay cards through the parent Xyz monster

The first combined-location query no longer produced `Error: eof`, but it did not return attached material codes as standalone card rows, so the test never marked the Xyz Summon complete. The pinned `ocgcore-wasm` query protocol returns attached material passcodes in the parent monster's `overlayCards` field when `OcgQueryFlags.OVERLAY_CARD` is requested.

The session card snapshot now requests `OVERLAY_CARD`. The Drytron test checks the Fafnir MZONE card's `overlayCards` list during the duel and after resolution. It requires Alpha and Zeta to be attached before Ritual activation, and verifies the selected Alpha leaves for the Graveyard while the unselected Zeta remains attached.

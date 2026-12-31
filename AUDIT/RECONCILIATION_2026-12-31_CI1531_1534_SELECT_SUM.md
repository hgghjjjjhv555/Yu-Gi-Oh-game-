# TASK-003 — CI #1531–#1534 SELECT_SUM close-out and follow-up

**Date:** 31 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Code/test head validated by CI #1534:** `9458a0f73a00a7a8dd7c72794f2734407093d753`  
**Post-run data bundle commit:** `d7a9d9029c323001f5661c0ecdd0b634cc9ee3c2` (CI-generated, verified local OCGCore runtime only).

## CI reconciliation

| CI | Head | Result | Detail |
|---|---|---|---|
| #1531 | `b0c3edbdfca26fdbf9fe4777f49de872d46dcdf2d` | Workflow failure / app passed | Project Control found two stale generated projections (Snapshot and Inbox); Node app passed 829/829 unit and 153/155 integration with two optional skips. |
| #1532 | `da81c7f2c08c20cc56048671bcfa942d8b9b02f4` | Workflow failure | Project Control passed. One unit assertion used an incorrect premise about reversed mandatory order with a still-positive optional card; 830/831 assertions passed and the failing assertion was corrected to the pinned Core final-position edge. |
| #1533 | `4b836cd25608bf0649f9747f49dec203db36075f` | Full workflow success | Project Control 5/5, source scope 5/5, application 36/36; 831/831 unit, 153/155 integration (two optional skips), Fuzz 100/100, 72,151 accepted responses, zero rejects/unanswered, 72,251 snapshots and zero mismatches; CPU 50/50. |
| #1534 | `9458a0f73a00a7a8dd7c72794f2734407093d753` | Full workflow success | Project Control 5/5, source scope 5/5, application 36/36; 831/831 unit, 153/155 integration (two optional skips), Fuzz 100/100, 72,151 accepted responses, zero rejects/unanswered, 72,251 snapshots and zero mismatches; CPU 50/50. Production/offline build, browser, Phaser, DeckEditor, network-denial and Android bundled-dist Chromium gates passed. |

CI #1534 artifact: [card coverage manifest](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53005153665/artifacts/18346002851), 2,200,129 bytes, expires 14 January 2027. The workflow verified the local OCGCore bundle (3,343 cards, 2,683 scripts, SHA-256 `264d021917a0aa690cbd5c255c8d8dc7dee6ed08d64122fa87ef6042c725ad63`) and committed that bundle separately; no APK was built.

## Adapter parity correction

Pinned OCGCore source revision: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.

- `libgroup.cpp` rejects a callback result whose complete packed `sum_param` is zero. The adapter now rejects raw `0`, rather than incorrectly allowing it as a low-zero contribution.
- `0x00010000` remains a valid nonzero packed word whose low half is zero and high alternative is one. This has only been exercised through a test-only in-memory callback, not an official card effect.
- `card.h` stores the packed value as `uint32_t`, while `playerop.cpp` reads the upper half into `int32_t`. The adapter now uses signed high-half interpretation, including the `0x80000001` case; exact and greater feasibility tests reflect Core.
- `SelectWithSumGreater` calls `Processors::SelectSum(playerid, acc, 0, 0)`. Greater prompt tests now use `min=0,max=0`, matching the actual Core protocol.

## Coverage retained

Physical duplicate-code labels identify controller, zone, physical sequence and overlay sequence without changing Core indices. Tests cover Deck, Hand, Spell/Trap Zone, Graveyard, Banished, Extra Deck, two overlay slots, malformed packed values, mandatory order and Greater bounds. Original-card real-Core paths include Fafnir overlay-material, Subterror cross-controller, Ritual Raven packed alternative, Level Resist Wall Deck, Benghalancer/Protectcode Link values, Jurrac mixed Hand/Deck and Spacetime GY/MZONE branches. Each remains bounded to its exact card/script/zone/prompt and source revision.

## Remaining acceptance boundary

The pinned CardScripts review still covers 18 official `SelectWithSumEqual` and 5 official `SelectWithSumGreater` call sites without finding an authentic live `SELECT_SUM` prompt with non-empty `selects_must`. Official `SetSelectedCard` uses observed in Barbaros, Kozmo Dark Planet and Ritual procedures are paired with `CheckWithSumGreater`/selection-unselection logic, not proof of a mandatory list in SELECT_SUM.

Therefore **TASK-003 remains OPEN** and **FND-002 remains PARTIAL_NOT_PROVEN**. Synthetic mandatory injection and packed low-zero tests are API/protocol diagnostics only. No card script, CDB row or Core binary was fabricated or modified. No main change, PR merge, APK, or physical-device acceptance occurred.


## Post-sync Project Control correction

CI #1535 (run 53006971310) passed source-scope but its Project Control job found one invalid ledger field: RUN-CI-1531 contained a mistyped `head_sha`. The correct commit was verified directly through the Git object API: `b0c3edbdfca26fdbf9fe4772c52c25e38a1c74f4`. The five generated views were otherwise current; the corrected ledger and regenerated projections require a fresh validation. The separate Node application job was still running at the time of this report update; no application result is inferred from the Project Control failure.

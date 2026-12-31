# CI #1538 — post-validation reconciliation and card provenance

**Date:** 31 December 2026
**Branch:** `audit/engine-quality-roadmap-20261123`
**Tested HEAD:** `0376b3ba8b0243276353e77ad58b640989d1501d`
**Workflow:** [Engine and Data Quality Gates #1538](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53018411413)
**Artifact:** [card-coverage-manifest #18352695380](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53018411413/artifacts/18352695380) — 2,236,413 bytes; expires 14 January 2027.

## CI #1538 result

All three workflow jobs passed: Project Control 5/5, source-scope 5/5 and application 36/36 (46 successful steps total). Unit tests 831/831; OCGCore/Duel integration 153/155 with zero failures and two optional skips; Fuzz 100/100 duels, 62,100 accepted responses, zero rejected/unanswered; 62,200 field snapshots, zero chain/state mismatches; CPU 100 duels and 50/50 mirrored pairs valid. Browser, build, offline, network-denial and Android bundled-dist Chromium checks passed.

Project Control evaluated the pre-sync source: 316 runs and five current views, digest 46b14611494481048c1550b7cc1af19b133f047945e488b1b3a79e918714d534. This sync appends RUN-CI-1538 (317 records) and regenerates the views. Post-sync verification then ran: CI #1539 initially failed because four views carried a mismatched manually-derived source digest. Those four digest references were corrected to the official Node-generated value. CI #1541 subsequently passed Project Control 5/5 and source-scope validation, confirming 317 run records and all five generated views current. The ledger now also includes explicit records for the #1539 failure and #1541 successful retry (319 records total), and the expanded ledger was revalidated by CI #1545: Project Control 5/5, source-scope passed, 319 records validated, and all five generated views current (canonical digest 96f77046ba1b748d444c0043da2bf965d0d7d7a934a016b6551266bef1b089b4).

## TASK-006 — done within reviewed provenance scope

Six Fuzz-outside passcodes are exact pinned-CDB token rows: Ojama Token 29843092/293/294 and Sheep Token 73915053/054/055, all type flags 16401. There are 37 runtime token records: 36 exact CDB / token_no_script_required; Fireball Token ygo_103931 / 98596597 is name_match_only_candidate_unverified with candidate CDB row 23116809 and candidate Lua c23116809.lua, not an exact passcode match. No data was fabricated.

| Passcode | Record 1 | Record 2 |
|---|---|---|
| 10000000 | ygo_1910 Obelisk the Tormentor | god_obelisk Obelisk the Tormentor |
| 10000010 | ygo_1912 The Winged Dragon of Ra | god_ra The Winged Dragon of Ra |
| 24433920 | ygo_387 Pendulum Machine | ygo_2387 Pendulum Machine |
| 29762407 | ygo_105231 Cathedral of Nobles | ocg_29762407 Temple of the Kings |
| 40640057 | ygo_57 Kuriboh | ygo_1901 Kuriboh |
| 41462083 | ygo_68 Thousand Dragon | ygo_2068 Thousand Dragon |
| 45231177 | ygo_14 Flame Swordsman | ygo_2014 Flame Swordsman |
| 46986414 | ygo_34 Dark Magician | ygo_2034 Dark Magician |
| 76792184 | ygo_720 Dark Magic Ritual | ygo_104727 Black Magic Ritual |
| 87322377 | ygo_389 Launcher Spider | ygo_2389 Launcher Spider |
| 89194033 | ygo_105242 Mystical Beast Serket | ocg_89194033 Mystical Beast of Serket |
| 89631139 | ygo_0 Blue-Eyes White Dragon | ygo_2000 Blue-Eyes White Dragon |
| 91152256 | ygo_40 Celtic Guardian | ygo_2040 Celtic Guardian |

All 13 duplicated passcode keys now expose two manifest identities, names and sources. TASK-006 and FND-005 close only within reviewed provenance. Do not delete/merge IDs before compatibility review of saved decks, effects, aliases and persisted data.

## TASK-007 — still open

| Measure | Result |
|---|---:|
| Catalogue IDs / passcode records | 3,208 / 3,206 |
| Exact CDB / name-only / missing-unavailable | 3,196 / 3 / 9 |
| Direct Lua / normal monsters | 2,543 / 617 |
| Exact-CDB no-script-required tokens | 36 |
| Art references without local full-face image | 775 |

| CDB gap record | Name | Passcode | Status | NO_DUEL_DATA |
|---|---|---:|---|---|
| ygo_106959 | Armament of the Lethal Lords | — | missing / no passcode | yes |
| ygo_107374 | Chimaera, the Master of Beasts | 501000006 | missing | yes |
| ygo_1210 | Dark Magician | 36996508 | name_match_only | no |
| ygo_107375 | Emperor of Lightning | 501000007 | missing | yes |
| ygo_103931 | Fireball Token | 98596597 | name_match_only | no |
| ygo_1903 | Glory of the King's Hand | — | missing / no passcode | no |
| ygo_106533 | King of Destruction - Xexex | 501000002 | missing | yes |
| ygo_105929 | Meteo the Matchless | 501000001 | missing | yes |
| ygo_1034 | Polymerization | 27847700 | name_match_only | no |
| ygo_106534 | Queen of Fate - Eternia | 501000003 | missing | yes |
| ygo_106958 | Testament of the Arcane Lords | 501000004 | missing | yes |
| ygo_105925 | Ulevo | 501000000 | missing | yes |

Eight of nine missing records are NO_DUEL_DATA; Glory of the King's Hand is the remaining source-only record without that exclusion.

| Arabic gap record | Name | Passcode | Status |
|---|---|---:|---|
| ygo_106959 | Armament of the Lethal Lords | — | no_passcode |
| ygo_1210 | Dark Magician | 36996508 | missing_for_passcode |
| ygo_103931 | Fireball Token | 98596597 | missing_for_passcode |
| ygo_1903 | Glory of the King's Hand | — | no_passcode |
| ygo_1034 | Polymerization | 27847700 | missing_for_passcode |

Three Arabic gaps are passcode-specific and two lack a passcode. The 775 art references do not prove downloadability, local availability, correctness or licensing.

## Remaining roadmap

- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. Review covered 23 official SelectWithSum* call sites and two SetSelectedCard scripts; no authentic official non-empty selects_must prompt was proven. Synthetic mandatory fixtures are protocol-only evidence.
- TASK-006 is DONE within reviewed provenance / FND-005 RESOLVED_WITHIN_REVIEWED_SCOPE.
- TASK-007 remains OPEN / FND-006 refreshed but unresolved, including Glory of the King's Hand, Arabic text, local artwork and licensing.

No CDB row, Lua script, catalogue ID, passcode, artwork or license was fabricated or changed. No duplicate IDs were deleted/merged. Android is bundled-dist Chromium only; no APK/physical-device test. PR #2 remains open/draft/unmerged; main unchanged; no deployment.

 
## Final verification addendum — CI #1548

After the state metadata was updated to record the post-sync pass and the Project Snapshot was regenerated from the exact Node template, CI #1548 ran on the final branch head `ccd68777fbaa37feb3ba4371d2314874b69fa77e`.

- Project Control: **success**.
- Source-scope detection: **success**.
- Application job: skipped because the change was limited to project-control and documentation files.
- The official log reported **319 run records** and **all five generated views current (5/5)**.
- Canonical source digest: `295417951b50fbecb2c0f9a9015915a291dad105d2a85b817a086fce335748b6`.

This is the latest successful project-control verification. The last full application/engine quality run remains CI #1538 on `0376b3ba8b0243276353e77ad58b640989d1501d`; the control-only CI #1548 was not an application test run.

Run link: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53027474687

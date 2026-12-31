# TASK-006 — Token/CDB/Fuzz-manifest provenance reconciliation

**Date:** 31 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Evidence run:** [CI #1537](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53008281640)  
**Tested code/test HEAD:** `40a7623d18beed54115c8d2fcd253640d7df2db5`  
**Artifact:** `card-coverage-manifest`, ID `18346939546`, 2,211,220 bytes  
**Pinned upstream data:** BabelCDB revision `7511a6c94794fb69d437744ee98af42a852ce138`; CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

## 1. Current Fuzz-to-manifest totals

CI #1537's generated manifest reported:

| Measure | Current result |
|---|---:|
| Unique passcodes observed by OCGCore Fuzz | 650 |
| Unique observed passcodes found in the manifest | 644 |
| Observed passcodes outside the manifest | 6 |
| Manifest records with an observed passcode | 657 |
| Unique matched observed passcodes | 644 |
| Excess manifest records above unique matches | 13 |
| Duplicate passcode keys reported | 13, each with 2 manifest records |

The current result supersedes the older inventory sentence copied from CI #1060 ("651 observed = 645 matched + 6 outside; 648 manifest rows include 3 duplicate passcodes"). That was a different, older generated manifest. Do not combine those counts or keep the old "three duplicates" statement as the current status.

## 2. Six Fuzz-observed codes outside the current manifest

CI #1537 checked the pinned full CDB for every one of the six codes. All six have an exact CDB row, with the same type flags `16401`:

| Passcode | CDB name | Exact CDB row | Type flags |
|---|---|---|---:|
| 29843092 | Ojama Token | Present | 16401 |
| 29843093 | Ojama Token | Present | 16401 |
| 29843094 | Ojama Token | Present | 16401 |
| 73915053 | Sheep Token | Present | 16401 |
| 73915054 | Sheep Token | Present | 16401 |
| 73915055 | Sheep Token | Present | 16401 |

This is not six missing database rows. It is six authentic CDB token passcodes observed by Core but not represented as separate passcode records in the game's current manifest. The log proves the names and flags above; it does not, by itself, prove the exact print/artwork identity or how each variant is generated in a duel. Do not add six new deckable cards or manufacture data rows from these observations.

## 3. Runtime token catalogue identity

The current source has two token inputs:

- `src/data/sourceCards.ts` defines **33** explicit `SOURCE_TOKENS` records. This set includes one runtime definition named `Ojama Token`, ID `ygo_103915`.
- `src/data/ygoCatalog.ts` defines **4** legacy token placeholders: Insect Monster Token (`ygo_1920`), Kuriboh Token (`ygo_1921`), Sheep Token (`ygo_1922`) and Slime Token (`ygo_1923`). Their catalog passcode fields are empty.

Those two sets have distinct names in the current source, producing **37** runtime token definitions. `src/data/cards.ts` builds `TOKENS` by token name, not by every possible physical CDB passcode. It merges the source token definitions into the four legacy catalog placeholders; it does not create a separate playable token definition for every print/passcode variant. Runtime tokens are explicitly documented in code as effect-generated and not part of a Deck.

The face lookup is a separate concern. `src/data/cardImages.ts` maps:
- `ygo_103915` (Ojama Token) to image passcode `14470846`.
- `ygo_1922` (Sheep Token) to image passcode `73915052`.

Those artwork mappings are not the six Fuzz-observed CDB identifiers listed above. A face passcode mapping must not be mistaken for proof that all CDB token rows are in the runtime catalogue.

## 4. Why 37 runtime token records but only 36 "token no script required"

The CI summary reports 37 runtime token records and 36 records classified as `token_no_script_required`. The classifier in `scripts/cardManifestHelpers.ts` checks exact CDB match first, then exact Lua-script presence, then the token exemption. Therefore a token can fall into a different status if its exact CDB row is unavailable or an exact script is present.

The aggregate artifact log does not identify which of the 37 token records accounts for the one-record difference. That needs a per-record manifest export or a deterministic local re-run against the same pinned full CDB/CardScripts bundle. Do not assume the missing classification is a defect, and do not mark all 37 as no-script-required until the row is identified.

## 5. Duplicate manifest passcodes — current evidence

CI #1537 reported 13 duplicated passcode keys, with two manifest records per key:

`10000000`, `10000010`, `24433920`, `29762407`, `40640057`, `41462083`, `45231177`, `46986414`, `76792184`, `87322377`, `89194033`, `89631139`, `91152256`.

Static source inspection confirms several documented identity/legacy-catalog overlaps, for example:
- `10000000`: legacy `ygo_1910` Obelisk reference and runtime `god_obelisk`.
- `10000010`: legacy `ygo_1912` Ra reference and runtime `god_ra`.
- `24433920`: two Pendulum Machine catalog IDs (`ygo_387`, `ygo_2387`).
- `40640057`: two Kuriboh catalog IDs (`ygo_57`, `ygo_1901`).
- `41462083`: Thousand Dragon records (`ygo_68`, `ygo_2068`).
- `45231177`: Flame Swordsman records (`ygo_14`, `ygo_2014`).
- `46986414`: Dark Magician records (`ygo_34`, `ygo_2034`).
- `76792184`: two Ritual spell catalog records (`ygo_720`, `ygo_104727`).
- `87322377`: Launcher Spider records (`ygo_389`, `ygo_2389`).
- `89631139`: Blue-Eyes White Dragon records (`ygo_0`, `ygo_2000`).
- `91152256`: Celtic Guardian records (`ygo_40`, `ygo_2040`).

The current static source trace did not identify a second record for `29762407` or `89194033`. In addition, the CI aggregate reports only the passcode and record count, not the two manifest record IDs for each key. The artifact needs to be expanded to include those record IDs and source provenance before all 13 duplicates can be called fully reconciled. The above list is evidence of repeated catalogue identities, not proof that every duplicate is safe or equivalent.

## 6. Required next steps

1. Extend `scripts/cardManifest.ts` output to include the exact manifest record IDs, names and source list for each duplicate observed passcode; retain the raw report for audit.
2. Export the 37 token manifest rows with passcode, CDB row result, type flags, exact script filename/status and record source. Identify the one row not counted as `token_no_script_required`.
3. Re-run the manifest against the same pinned full CDB/CardScripts revisions and record the generated artifact SHA-256 plus the exact tested HEAD.
4. Decide whether duplicate records are intentional legacy aliases, duplicate catalogue entries to normalize, or unresolved source errors. Do not delete or merge card IDs until references in decks, effects, aliases and saved data have been checked.
5. Keep TASK-006 **OPEN** and FND-005 unresolved until the above item-level evidence is recorded.

## 7. Boundaries

- No CDB row, Lua script, token definition, passcode or artwork was fabricated or changed.
- The six out-of-manifest codes are authentic rows in the pinned CDB according to the CI #1537 manifest run.
- The runtime token catalogue remains keyed by token name and is not a complete inventory of all CDB token print/passcode variants.
- The older "three duplicate passcodes" summary is stale for the current CI #1537 dataset.
- CI #1537's application-quality job passed, but its overall workflow failed in the separate Project Control freshness job. This report does not convert that run into a full workflow success.
- No main-branch change, PR merge, deployment or APK build was performed.

## Sources
- [CI #1537 and coverage artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53008281640)
- [CI #1537 artifact ID 18346939546](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53008281640)
- [`scripts/cardManifest.ts`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/scripts/cardManifest.ts)
- [`scripts/cardManifestHelpers.ts`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/scripts/cardManifestHelpers.ts)
- [`src/data/cards.ts`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/src/data/cards.ts)
- [`src/data/sourceCards.ts`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/src/data/sourceCards.ts)
- [`src/data/ygoCatalog.ts`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/src/data/ygoCatalog.ts)
- [`src/data/cardImages.ts`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/blob/audit/engine-quality-roadmap-20261123/src/data/cardImages.ts)
- [Pinned BabelCDB source revision](https://github.com/ProjectIgnis/BabelCDB/tree/7511a6c94794fb69d437744ee98af42a852ce138)
- [Pinned CardScripts source revision](https://github.com/ProjectIgnis/CardScripts/tree/9a5738639924bbbf3b86c4599f3f7e70ea8711a6)


## Follow-up batch — item-level provenance export

The updated `scripts/cardManifest.ts` emits item-level duplicate passcode identities and CDB row details, all 37 runtime token records with exact CDB/Lua status, records lacking exact CDB passcode matches, Arabic records without passcode/name/text coverage, and source-art references without local full-face files. Inspect the next full-gate artifact before closing TASK-006 or resolving remaining duplicate identities. No card row, passcode, artwork, ID or license was changed.

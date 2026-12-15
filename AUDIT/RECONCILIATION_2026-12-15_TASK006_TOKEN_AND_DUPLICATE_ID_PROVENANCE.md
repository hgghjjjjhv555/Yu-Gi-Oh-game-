# TASK-006 — Resolve observed passcodes and duplicate manifest identities

Date: 2026-12-15  
Branch: `audit/engine-quality-roadmap-20261123`  
Manifest source: [CI #1276 artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623467752), artifact `16920786520`  
Artifact ZIP: 2,622,908 bytes; SHA-256 `b0f857daea94dac70cbe998da6d3936573d446957d1e61b48e2f16bc02e4fccf`  
Manifest generated: 2026-12-15T19:18:14.193Z  
Pinned CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`  
Pinned BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`

## 1. Six fuzz-observed IDs outside the card manifest are generated token IDs

The manifest has 3,208 records and the real-Core fuzz observed 651 unique passcodes. 645 are represented in the manifest; six are not:

| ID | Fuzz observations | Source-backed classification |
|---|---:|---|
| 29843092 | 616 | Ojama Token instance 1 |
| 29843093 | 727 | Ojama Token instance 2 |
| 29843094 | 619 | Ojama Token instance 3 |
| 73915053 | 3,532 | Sheep Token instance 2 |
| 73915054 | 4,127 | Sheep Token instance 3 |
| 73915055 | 2,618 | Sheep Token instance 4 |

These are not six missing ordinary deck cards:

- Pinned [`official/c29843091.lua` — Ojama Trio](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c29843091.lua) declares `s.listed_names={TOKEN_OJAMA}` and creates three tokens using `Duel.CreateToken(tp,TOKEN_OJAMA+i)` for `i=0,1,2`.
- Pinned [`card_counter_constants.lua`](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/card_counter_constants.lua) defines `TOKEN_OJAMA = 29843092`. The script therefore creates IDs 29843092, 29843093 and 29843094.
- Pinned [`official/c73915051.lua` — Scapegoat](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c73915051.lua) creates four tokens using `Duel.CreateToken(tp,id+i)` for `i=1..4`. Since Scapegoat's ID is 73915051, those are 73915052–73915055.
- The manifest already contains 73915052 as the Sheep Token runtime-token record; 73915053–73915055 are the additional token instance identifiers. None of these generated identifiers should be promoted into the ordinary playable-card catalog merely because fuzz saw them in OCGCore state.

The counts come from real OCGCore fuzz messages and queried-zone snapshots. They are runtime observation counts, not player-visible-card counts.

## 2. Three duplicate passcodes are historical/source naming variants

The manifest contains two records for each of these passcodes. In each case the records resolve to one exact pinned CDB row, not two separate playable card identities:

| Passcode | Manifest names | Exact pinned CDB name | Provenance |
|---|---|---|---|
| 29762407 | Cathedral of Nobles / Temple of the Kings | Temple of the Kings | Cathedral of Nobles is a historical video-game name variant. [Yugipedia's Temple of the Kings page](https://yugipedia.com/wiki/Temple_of_the_Kings) lists it as an alternate name; [GX1 record](https://yugipedia.com/wiki/Cathedral_of_Nobles_%28GX1%29) carries the same password. |
| 76792184 | Dark Magic Ritual / Black Magic Ritual | Black Magic Ritual | Dark Magic Ritual is used by earlier video-game releases; the [DM4 record](https://yugipedia.com/wiki/Dark_Magic_Ritual_%28DM4%29) and the [canonical Black Magic Ritual page](https://yugipedia.com/wiki/Black_Magic_Ritual) share the same password. |
| 89194033 | Mystical Beast Serket / Mystical Beast of Serket | Mystical Beast of Serket | The [official Yu-Gi-Oh! card profile](https://www.yugioh.com/cards/mystical-beast-serket) uses “Mystical Beast Serket” and explicitly notes the TCG name “Mystical Beast of Serket”; the [official Neuron database](https://www.db.yugioh-card.com/yugiohdb/card_search.action?cid=5242&ope=2&request_locale=en) uses the TCG name. |

Do not merge the source records destructively: preserve their original source identifiers, name, source membership and provenance. Any future normalized UI view may group them by the exact CDB/passcode identity while retaining aliases.

## 3. TASK-006 disposition

The acceptance question is now answered for all nine discrepancies previously listed under TASK-006:
- six observed-but-unmatched IDs are explained by two pinned official token-creation scripts;
- three duplicate passcodes are explained by historical/official name variants that map to one exact CDB row each.

**Evidence disposition: READY_TO_CLOSE.** No missing ordinary card or new CDB row is inferred from these six token IDs. No CDB, Lua, runtime catalog or production code was changed.

The canonical `project-control/tasks.json` status remains OPEN until the Project Control source records and all generated views can be reconciled together with the official generator. Do not claim the registry is synchronized merely from this report.

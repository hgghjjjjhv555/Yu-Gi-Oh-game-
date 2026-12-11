# TASK-002 — pinned MUST_ATTACK candidate scan (static-only)

Date: 2026-12-11

## Disposition

**STATIC_ONLY / runtime NOT_RUN.** This is a bounded source review to identify additional official-card scenarios for the active search for a natural Core-generated restricted-target `RETRY`. It does not reproduce a defect, close TASK-002, or establish that all official `EFFECT_MUST_ATTACK_MONSTER` patterns have been tested.

No application source, test, Lua script, CDB, WASM, OCGCore binary, or generated project-control file was changed by this review.

## Exact repository and dependency baseline

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Branch reviewed: `audit/engine-quality-roadmap-20261123`
- Branch HEAD at review: `dbaad12ea9536d9280fd206a2597f68d4dcb6bd2`
- Pinned CardScripts revision read from `scripts/prepare-ocgcore.mjs`: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- Pinned BabelCDB revision read from the same preparation script: `172462f1e7405c7544cc256471d3310df6e6b7c3`
- Pinned-source script URLs were fetched at the exact CardScripts revision above; this is not a scan of the moving default branch.

## Existing TASK-002 evidence retained

The current branch contains distinct evidence classes which must not be conflated:

1. The direct pinned-Core Taunt target-cancel probe sends a legal `SELECT_CARD:null` response when Core marks the hint-549 target prompt cancellable. In the tested setup Core accepts the cancellation and reports `naturalRetry=false`. This is a bounded negative result for that exact legal cancellation path.
2. A separate adapter-injected invalid target index (`999`) produces a Core retry and then accepts a legal recovery index. This is a deliberate negative control; it is **not** a natural rules-valid Core rejection.
3. Existing Taunt fixtures cover bounded source/target lifecycle cases, including target departure before the next BattleCmd, target departure during attack replay, and source removal after resolution within the same turn. Those cases were accepted without Core RETRY and do not prove general lifecycle coverage.
4. SELECT_SUM Diagnostic #141 is a separate workstream. It does not test TASK-002 or count as restricted-target evidence.

## Additional official script patterns found

The following scripts were fetched from the pinned revision and inspected. They are candidate inventory only; no new duel was run.

| Card / script | Pinned behavior relevant to attack restrictions | Potential test value |
|---|---|---|
| Cyberse Wizard — `official/c36033786.lua` | Targets one opposing face-up Attack Position monster, changes it to face-up Defense, and registers a field `EFFECT_MUST_ATTACK_MONSTER` whose callback matches the exact target object held in `SetLabelObject(tc)`; resets at End Phase. | Tests a target-object reference and position change, distinct from Taunt's handler-bound effect and real-field-ID label. |
| Terra Firma Gravity — `official/c26509612.lua` | During the opponent's Battle Phase, opponent monsters Level 4 or lower must attack card code `74711057`; both must-attack and target restriction reset at the end of the Battle Phase. | Tests a card-code predicate plus a bounded Battle Phase lifetime. |
| Triamid Sphinx — `official/c68406755.lua` | While the required Triamid field condition holds, opposing monsters must attack the Triamid Sphinx itself. | Tests self-targeting restriction and the condition becoming false when the supporting field state changes. |
| Elfnote: Rhapsodia of Madness — `official/c24092792.lua` | While its controller has a monster in Main Monster Zone sequence 2, opposing monsters' target predicate is also sequence 2. | Tests a location/sequence-dependent target set and a dynamic condition. |
| Magnet Warrior Sigma Plus — `official/c51826619.lua` | While its controller has a face-up EARTH monster, opposing monsters must attack EARTH monsters. | Tests an attribute-based dynamic set whose supporting monster can leave before target selection. |
| Chevreuil, Hunting Scout of the Deep Forest — `official/c13023431.lua` | Opposing monsters must attack the highest-ATK face-up monster controlled by the Fusion monster's controller; ties remain a group. | Tests a recomputed max-ATK set rather than a fixed card identity. |
| Cerynemesia, Mystical Beast of the Forest — `official/c43632709.lua` | Uses the same highest-ATK face-up target-group pattern. | Independent official caller for the dynamic max-ATK pattern. |
| Nightmare Pain — `official/c65261141.lua` | Opposing monsters must attack a Yubel monster while the Field Spell's condition holds. | Tests a type/series-filtered dynamic set and field-condition loss. |
| G Golem Invalid Dolmen — `official/c24151924.lua` | Opposing monsters must attack the card itself. | Additional exact-self-target pattern. |
| A.I. Shadow — `official/c77421977.lua` | Persistent-target filter controls both MUST_ATTACK and MUST_ATTACK_MONSTER on the opponent's turn. | Tests a condition derived from persistent card-target relations. |

Other pinned scripts inspected include `c48582558.lua`, `c69058960.lua`, `c95442074.lua`, `c67231737.lua`, `c17255673.lua`, and `c85758066.lua`; these further confirm that exact-card field IDs, target objects, and dynamic groups occur in the official script set. This list is a selected sample, not an exhaustive count or a claim about every caller.

## Adapter path inspection

In `src/ocgcore/duel.ts`, the CPU's hint-549 branch reads the current `message.selects`, ranks those entries, and returns the selected entry's original `index` from that same Core-provided array. The branch does not reconstruct the target list by passcode or sort the response indices independently of Core's current prompt. If the best target cannot be beaten and Core allows cancellation, the CPU may return `SELECT_CARD:null` only when its current attack policy also permits cancellation.

This narrow code read does not rule out every possible projection, timing, or stale-state defect. A runtime trace is still required to establish any actual Core retry and its reason.

## Recommended next bounded runtime probes

Prioritise isolated probes which vary one condition at a time:

1. **Dynamic condition loss:** use Magnet Warrior Sigma Plus (`c51826619`) or Elfnote: Rhapsodia of Madness (`c24092792`), establish the real restriction, then legally remove the last EARTH support monster or the center-zone monster during the attack-response chain before Core issues the target prompt. Record the complete Core message order, target candidates, response, retry flag and before/after physical card identities.
2. **Dynamic candidate recomputation:** use Chevreuil (`c13023431`) with multiple face-up monsters, then legally change/remove the current maximum-ATK target before the target prompt. Check ties and the exact offered group.
3. **Object-bound target:** use Cyberse Wizard (`c36033786`) to test the target object after a legal move, while preserving a decoy and recording its field UID/slot.

For each probe, use the exact pinned scripts and Core inputs, keep any injected invalid response in a separate negative-control test, and do not change production code unless a legal reproducible mismatch is observed.

## Verification boundary and next action

- This report itself is a static source inventory; no candidate above is marked runtime PASS or FAIL.
- TASK-002 remains **IN_PROGRESS**.
- FND-001 remains **PARTIAL**.
- The latest full application quality gate remains CI #1098 on `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f` (24/24); CI #1106 is Project Control/source-scope validation only because its full Node 24 job was skipped.
- SELECT_SUM Diagnostic #141 passed separately on branch HEAD `dbaad12ea9536d9280fd206a2597f68d4dcb6bd2`; its scope remains SELECT_SUM and it is not TASK-002 evidence.
- PR #2 remains open/draft/not merged. No merge, main update, deployment, or production patch is implied.

The next execution step is a single-variable pinned-Core dynamic-condition-loss probe, preferably starting with Magnet Warrior Sigma Plus or Elfnote Rhapsodia. A positive result must include a genuine Core `RETRY` and the exact prompt/response trace; otherwise record the bounded negative result and continue to the next distinct official pattern.

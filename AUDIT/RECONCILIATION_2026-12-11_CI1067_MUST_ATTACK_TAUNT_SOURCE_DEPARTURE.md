# MUST_ATTACK Taunt source-departure reconciliation — CI #1064–#1067 (11 December 2026)

## Disposition

**Result: BOUNDED PASS for the exact same-turn Taunt source-banishment scenario.** The pinned official Taunt and D.D. Crow scripts are used without rewriting the effect lifetime. The test now stops after the two remaining CPU attacks in Taunt's activation turn. This does not establish blanket source/target lifecycle, chain/replay, or natural Core-RETRY coverage.

No production fix is justified by this case. The final tested HEAD changes only the integration test; no production source, official Lua, CDB, WASM or OCGCore source change remains in the final tree.

## Exact provenance

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Branch: `audit/engine-quality-roadmap-20261123`
- Final tested HEAD: `a8bbf17d19e3d6dc3a5d65ff329f0b05944e935b`
- Final commit: `a8bbf17d19e3d6dc3a5d65ff329f0b05944e935b` — `test(ocgcore): scope Taunt source-removal proof to activation turn`
- Final changed file: `tests/integration/ocgcore.test.ts` only.
- CI #1067: [Run 48680394195](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394195), Job `149629403053`, SUCCESS, 24/24 steps, exact HEAD above.
- SELECT_SUM Diagnostic #102: [Run 48680394113](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394113), Job `149629402464`, SUCCESS, 15/15 workflow steps, 1/1 diagnostic test, same exact HEAD.
- CI artifact: `16472326281`, `card-coverage-manifest`, 2,602,944 bytes.
- Diagnostic artifact: `16470443825`, `select-sum-pinned-core-order-diagnostic`, 2,109 bytes.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged.

## What changed in the test

The regression uses original pinned scripts for Taunt (passcode `90740329`) and D.D. Crow (`24508238`). It activates Taunt, selects Marshmallon as the restricted target, resolves the chain, then activates D.D. Crow and banishes the physical Taunt card from the Graveyard. The test records Core hint-549 target prompts, card zones, turn/phase, response selection and attacks.

The final assertions require:
- exactly two hint-549 prompts after source banishment;
- both prompts occur in turn 2 / Battle Phase, while Taunt's “this turn” restriction is still in force;
- Taunt is banished, not in the Graveyard;
- Core exposes only Marshmallon in both prompts, excluding the present Blue-Eyes White Dragon decoy;
- Adapter selects the sole legal Core-provided candidate;
- Battle Ox and Dark Elf both attack Marshmallon;
- both Marshmallon and Blue-Eyes remain on the field, so exclusion is due to the active restriction rather than target absence.

The fixture stops once both CPU attacks resolve. It does not carry the duel into later turns, where Taunt's end-of-turn expiration makes the decoy legal again.

## Failed attempts and correction history

- CI #1064 (run `48677894931`), #1065 (`48679139956`) and #1066 (`48679831822`) each failed at the same new integration assertion. The trace showed the test continued to turns 4 and 6 and still expected Taunt's target restriction to apply. This contradicted the official card's “this turn” duration; it was an over-broad test expectation, not a demonstrated engine defect.
- During the investigation, commit `e740c8eefaa1f4c0a52ee2e95ae969b763e845eb` temporarily introduced a generated-script transformation changing Taunt's `Effect.CreateEffect(e:GetHandler())` to `Effect.GlobalEffect()`. This was an exploratory production-bundle patch, not accepted as a fix.
- Commit `d68ed5213ded8da540bc522624d6025ece83fb94` explicitly reverted that transformation. The final test also asserts the pinned original Taunt script contains `Effect.CreateEffect(e:GetHandler())` and does not contain `Effect.GlobalEffect()`.
- Final test-only correction: after two attacks, stop the fixture; assert exactly two same-turn prompts and both targets; capture hint 549 narrowly. CI #1067 passed.
- Do not erase #1064–#1066 from the audit trail or describe them as production regressions.

## CI #1067 quality-gate detail

- Workflow: 24/24 steps SUCCESS.
- Unit tests: 869/869 PASS, 0 FAIL.
- OCGCore/Duel integration: 176 tests; 175 PASS, 0 FAIL, 1 diagnostic test SKIP (the separately executed diagnostic).
- Seeded OCGCore fuzz: 100/100 duels completed; 71,639 prompts and 71,639 submitted responses; 0 unanswered prompts, 0 rejected responses, 0 guard surrenders.
- Snapshot / projection checks: 71,739 field snapshots; 7,247 UID move-identity checks, 0 mismatches; 2,948,806 projected-card checks, 0 field-state mismatches; 7,012 Core/projected chain links; 7,040 projected chain-history links; 28 raw chain-history count differences retained as observations, with 0 chain-snapshot mismatches.
- Fuzz provenance: 651 unique observed passcodes; 645 unique manifest matches; six outside-manifest codes: `29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`. Manifest row count 648 is not the distinct-code count; it includes three duplicate rows.
- CPU benchmark: 100 duels / 50 mirrored pairs; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses, no draws. This is still the depth-1 heuristic benchmark, not proof of general strategic strength.
- Production build, Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage manifest and message matrix all passed. App route logs reported `pageErrors: []`.
- The local-network and Chromium gates do not establish public NAT/STUN/TURN or physical Android/WebView acceptance. The Phaser image test uses a deterministic PNG fixture, not proof of external artwork availability/licensing.

## Separate SELECT_SUM Diagnostic #102 result

The separate run on the same HEAD re-exercised real pinned-Core Puppet Magic natural/permuted order cases and a synthetic mandatory-list contract:
- Natural candidate order: legal 4+2 accepted.
- Permuted order: deliberately incomplete 4-only response caused Core `RETRY`; subsequent 3+3 accepted.
- Synthetic mandatory list: `must=1`; invalid optional-only choice caused Core `RETRY`; mandatory Level 4 plus optional Level 2 accepted.
- Adapter, CPU and Lockstep accepted the valid combined selection.
- Diagnostic test 1/1 PASS; artifact `16470443825`.
- This is bounded diagnostic evidence only. SELECT_SUM remains **PARTIAL / NOT_PROVEN** overall; it does not establish every official-card caller, controller combination, zone combination or prompt order.

## Remaining MUST_ATTACK work

Still open and not implied closed by this result:
1. Source departure during chain resolution / attack replay, with exact event ordering and field IDs.
2. Target departure while waiting for target selection or before attack confirmation, with a decoy and fresh Core prompt trace.
3. Combined source departure plus attacker departure, isolated from the two single-variable cases.
4. A natural Core-generated restricted-target `RETRY`, if a genuine rules-valid caller and scenario can be found. Adapter-injected invalid response is not equivalent.
5. Confirm the effect's proper duration/expiration across phase and turn boundaries, without asserting that Taunt survives beyond its printed duration.

Next work should add one isolated pinned-Core integration fixture at a time, capture the original Core messages and physical card identities, and avoid production changes unless a reproducible mismatch against the official card script and rules is demonstrated.

## Final classification

- Taunt source banished by D.D. Crow during the same activation turn: **BOUNDED PASS**.
- Taunt restriction beyond its printed duration: **not required and must not be asserted**.
- General MUST_ATTACK lifecycle: **PARTIAL / OPEN**.
- SELECT_SUM: **PARTIAL / NOT_PROVEN**.
- Production patch: **none in final HEAD**.
- Merge / deployment: **none**.

# TASK-003 — SELECT_SUM mandatory search, physical-order coverage, zero/bounds and CDB refresh

**Date:** 31 December 2026  
**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Scope:** bounded source investigation and test-only diagnostics; no gameplay rule, official Lua, production data row, or main-branch change is intended.

## 1. Official-card mandatory SELECT_SUM search

### What the wire protocol means

The pinned OCGCore implementation stores cards passed to `Duel.SetSelectedCard(group)` in `core.must_select_cards`. `Group.SelectWithSumEqual` / `SelectWithSumGreater` place those cards in the mandatory prefix of the Core candidate vector; the resulting `SELECT_SUM` prompt serializes that mandatory prefix separately from optional candidates.

The extra trailing argument `tc` used by the standard Ritual helper is an extra argument to the value callback. It is not the mandatory group.

### Why the Ritual helper is not proof

The pinned `proc_ritual.lua` has `Duel.SetSelectedCard(sg)` in `Ritual.Check` and `Ritual.Finishcon`, immediately before `sg:CheckWithSumGreater(...)`. The pinned Core implementation of `CheckWithSumGreater` consumes and clears `core.must_select_cards` before returning. The standard direct Ritual selection path later calls `mg:SelectWithSumEqual` or `mg:SelectWithSumGreater` without that previous mandatory state. The apparent pair is therefore a check-time constraint, not a live mandatory `SELECT_SUM` response.

Two official scripts returned by the pinned-source search (`official/c63972571.lua` and `official/c85991529.lua`) likewise use `SetSelectedCard` with `CheckWithSumGreater` in their selection-group conditions; they do not establish a non-empty mandatory list on the subsequent `SELECT_SUM` prompt.

The only direct pairing found in the reviewed source search was `unofficial/c511600133.lua`. It is explicitly excluded as evidence for an official card. The existing in-memory Puppet Magic callback test is also explicitly synthetic and remains test-only.

### Result and evidence boundary

**No official card has yet been proven to produce a live pinned-Core `SELECT_SUM` prompt with non-empty `selects_must`.** This is a bounded negative search over the pinned source call sites inspected, not a claim that no such script can exist in every future database/script revision. `TASK-003` stays OPEN and `FND-002` stays PARTIAL / NOT PROVEN.

An authentic official Subterror Nemesis Warrior case does prove a mixed-controller prompt after Soul Exchange, but its live prompt has `selects_must.length === 0`. It is a controller/eligibility proof, not mandatory-list proof.

## 2. Physical candidate identity, zones and controller ordering

The existing official/integration matrix already included:
- Tokusano Shinkyojin: mixed Hand / Monster Zone Level-10 exact-sum cases in both Hand/field arrangements.
- Level Resist Wall: two physical Skelengel copies selected from Deck after opponent-caused destruction.
- Subterror Nemesis Warrior + Soul Exchange: own and opponent Monster Zone candidates in one live greater-sum prompt.
- Natural and permuted Puppet Magic candidate ordering, with adapter / CPU / Lockstep / Core traces.

This update strengthens these cases to retain and assert the candidate's passcode, amount, controller, location and physical sequence. Same-passcode cards are checked as distinct physical indices; cross-controller Monster Zone candidates are keyed by controller/location/sequence; Tokusano tests verify which actual candidate originated in Hand versus Monster Zone. The order diagnostic also retains the intentional invalid-order control separately from the accepted normalized order.

These checks do not convert an ordinary selectable candidate into a mandatory candidate.

## 3. Zero contribution and count boundaries

### Unit coverage

Additional unit cases cover:
- duplicate passcodes backed by distinct physical candidate indices;
- zero-low packed alternative ordering, ensuring it is not submitted as the final Core candidate;
- mandatory prefix staying fixed while optional indices are selected;
- `min` rejecting too few optional cards and `max` rejecting too many optional cards;
- response-validator agreement with the UI/adapter constraints.

### Pinned-Core diagnostics

The integration diagnostic keeps its zero-low card-value callback inside an in-memory clone of the original Puppet Magic script. The negative-control response deliberately places the packed zero-low candidate last; the test expects Core RETRY, then submits the normalized order and expects acceptance. This is evidence about the pinned Core contract under a test-only callback, not evidence that the official Puppet Magic card supplies the zero-low value.

A second in-memory callback fixture constrains `min=2,max=2` and combines one packed zero-low candidate with two Level-3 candidates. It checks that the mathematically exact three-candidate set is rejected by `max=2`, while the two Level-3 candidates are accepted. These are focused protocol-boundary tests, not official card-script gameplay claims.

## 4. Original CDB refresh for Drytron Mu Beta Fafnir

The previous pinned BabelCDB revision in `scripts/prepare-ocgcore.mjs` was `172462f1e7405c7544cc256471d3310df6e6b7c3` (15 August 2026). Upstream BabelCDB's `cards.cdb` was updated again at `7511a6c94794fb69d437744ee98af42a852ce138` (25 December 2026), including official release database updates.

The CDB pin is refreshed to that upstream revision only. No card row, name, passcode, script, or level is manually inserted. The next full CI integration run is the authoritative preflight for whether this refreshed `cards.cdb` now includes the exact original rows required for:
- Drytron Mu Beta Fafnir (1174075)
- Drytron Zeta Aldhibah (96026108)
- Prediction Ritual (30392583)
- Prediction Princess Tarotrei (94997874)

The current preparation script reads `cards.cdb` only. BabelCDB documents that prerelease and region-specific products may live in separate database files. If these exact rows remain missing after the updated official `cards.cdb` is tested, the next action is to trace their authoritative upstream database file and determine whether that file belongs in the runtime CDB merge. Do not copy or synthesize rows to force the test.

## 5. Acceptance status

- Official live mandatory `SELECT_SUM`: **NOT PROVEN**; continue bounded source search.
- Candidate ordering / physical identity / zones / controllers: bounded original-script cases passed CI #1528; duplicate-code physical labels and eight-locale coverage passed CI #1530.
- Zero-low final-position retry and min/max boundary: pinned-Core test-only callback diagnostics passed CI #1528; not official-card zero-contribution proof.
- Updated official CDB pin: four authentic Fafnir/Ritual rows confirmed in pinned full CDB; original scenario passed CI #1527.
- `TASK-003`: remains OPEN until remaining evidence is collected and interpreted.
- `FND-002`: remains PARTIAL / NOT PROVEN; no universal parity claim is made.
- `main`, PR merge state, production engine and official card scripts remain unchanged.


## CI #1528–#1530 — cross-controller and physical SELECT_SUM labels

CI #1528 app-quality job passed. The original Subterror Nemesis Warrior + Soul Exchange case emitted a live greater-sum-8 prompt for player 0 containing own Dark Magician Level 7 MZONE and opponent Battle Ox Level 4 MZONE. Each alone invalid; pair valid. Adapter, Hard CPU and Lockstep accepted; Core retryCount zero; material moves preserved original controllers and Ultramafus was summoned. Mandatory list empty; this is a bounded cross-controller proof only.

CI #1529 exposed missing locale keys for five new labels; keys were added to ar/de/es/fr/id/it/pt-BR/ru. CI #1530 passed the application job on 2c9c54b: 829/829 unit, 153/155 integration (2 optional skips), Fuzz 100/100, 72,151 accepted, 0 rejected/unanswered, 72,251 snapshots, zero chain/state mismatches, CPU 50/50; production/offline, browser, Phaser/DeckEditor, network denial and Android bundled-dist Chromium passed.

Duplicate-code labels now show relative controller, zone and physical sequence without changing Core order or response indices. Unit regression and all locales passed. Official non-empty mandatory SELECT_SUM remains NOT PROVEN after reviewing 23 official SelectWithSum* calls; TASK-003 remains OPEN and FND-002 PARTIAL_NOT_PROVEN.

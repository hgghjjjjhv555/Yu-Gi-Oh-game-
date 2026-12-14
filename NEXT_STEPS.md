# Next Steps — 14 December 2026

## Latest verified gates

- Full quality: [CI #1230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753), SUCCESS24/24 on exact HEAD `794939a33888a7be2429ddf93cfadf3ec7b9e0c1`; Project Control5/5 and source-scope5/5.
- Pinned-Core diagnostic: [Diagnostic #265](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751), SUCCESS15/15 and five focused tests passed, including Spirit Elimination / Spacetime MZONE.
- Unit869; integration191 PASS/0 FAIL/3 SKIP; fuzz100/100; 71,639 prompts/responses, no rejected/unanswered; 71,739 snapshots; 7,247 UID checks and 2,948,806 projected-card checks with zero mismatches. Twenty-eight raw chain-history differences remain separately classified.
- CPU100 duels; 50/50 mirrored pairs; Hard79–21, Normal21–79; no draws/rejected responses.
- Build, browser, DeckEditor desktop/mobile/IO, image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest and message matrix passed.
- CI #1229 / Diagnostic #264 were test-assertion failures: test incorrectly expected Spirit Elimination (Normal Spell) to remain SZONE after resolution. Corrected physical movement assertions pass in #1230/#265.

## Current task sequence

1. **TASK-003 OPEN / FND-002 PARTIAL_NOT_PROVEN.** Seven bounded real-Core paths: Ritual Raven packed [8,1], Benghalancer Link4, Protectcode Link3, Level Resist Wall Deck Level4, Jurrac Stego mixed Hand/Deck Level4, Spacetime GY Level4, Spacetime + Spirit Elimination MZONE Level4. Spirit Elimination moves Hand→SZONE→GY; its player effect enables `aux.SpElimFilter(c,true)` MZONE candidates; SELECT_SUM amount4/min2/max99, mandatory=[], Gallim+Stauriko Level2, CPU/Adapter/Lockstep accepted, retry0, both costs left MZONE, Stego summoned.
2. **Remaining SELECT_SUM:** scan of 18 Equal / 5 Greater official callers found no non-empty mandatory SELECT_SUM caller. Same-prompt cross-controller, zero-contribution, exhaustive pointer/zone order and universal parity remain unproven. Continue authentic pinned-source/CDB preflight only. Fafnir NOT_RUNTIME_PROVEN due four missing original CDB rows; no synthetic cards/prompts/Core messages.
3. **TASK-005:** review 15 OCGCore message-handler `review_required` flags from Core writer through parser, projection, UI, CPU, Lockstep and replay. Classify covered/missing/not applicable; review flags are not confirmed defects.
4. **TASK-008 (P1):** Worker/Trystero/public-relay signature receive paths, then actual cross-network STUN/TURN/NAT tests; local networking is not proof of public connectivity.
5. **TASK-006 / TASK-007:** classify six unmatched fuzz passcodes and three duplicate manifest rows; refresh CDB, Arabic, script and artwork provenance.
6. **TASK-009 / TASK-010 / TASK-011:** physical Android/WebView/APK, offline cold-start/resource completeness, privacy/performance/security/release gates.
7. **TASK-012:** CPU/AI remains DEFERRED until engine correctness and prompt parity are stable.

## Project-control and governance

- Append CI #1227–#1230 and Diagnostics #262–#265; preserve prior failures/cancellations.
- Update canonical state/tasks/findings and regenerate five Project Control views.
- CI #1230 validated the prior 255-record registry. This sync adds eight entries and requires fresh post-sync Project Control validation.
- No production engine, official Lua, CDB, WASM/Core or UI change. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 Open / Draft / Not merged; no deployment.

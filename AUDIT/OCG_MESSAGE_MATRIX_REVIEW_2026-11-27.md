# OCGCore message matrix — focused review of the 17 unreferenced types

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Reviewed HEAD:** `c667c6f5076af5627c06a26b44cb712023ea11cb`  
**Pinned package:** `ocgcore-wasm@0.1.6` (`package.json`)  
**Scope:** static review of `src/ocgcore/duel.ts`, `src/ocgcore/session.ts`, and `scripts/ocgMessageMatrix.ts`. No production/runtime code changed.

## Why this report exists

The generated message matrix has 94 message types and 17 entries marked `review_required`. That status is generated when the scanner finds no explicit adapter/runtime reference. It is not a defect count, and it does not prove that Core emits a message in this application's configured duel mode.

The 17 names below were re-counted from the matrix definition. This report separates what the pinned wrapper documents, what the current session configuration excludes, and what still needs payload-level evidence.

## Findings

| Message | Current source evidence | Provisional classification | Required proof before closure |
|---|---|---|---|
| `REFRESH_DECK` | Pinned 0.1.6 JSR symbol documentation says “Not used”; no adapter case | Wrapper-documented unused | Keep no-op; verify package version remains pinned and no fork changes the contract |
| `REQUEST_DECK` | Pinned 0.1.6 JSR symbol documentation says “Not used”; no adapter case | Wrapper-documented unused | Same as above |
| `WAITING` | `session.advance()` branches on `OcgProcessResult.WAITING`, then treats the final message as the player prompt; this is process status handling, not a `duel.ts` projection case | Control-flow distinction; message-union variant remains unclassified | Capture raw `duelProcess` status plus complete `duelGetMessage()` batch for every wait path; prove whether a separate WAITING message is ever emitted |
| `TAG_SWAP` | `openDuel()` sets `OcgDuelMode.MODE_GOAT`; initial cards are created with `duelist: 0`; no tag-duel relay mode is configured | Outside the currently configured duel mode | Add a guard/fixture proving TAG_SWAP cannot occur under this mode; do not claim support for tag duels |
| `MATCH_KILL` | No explicit adapter case in `duel.ts`; no semantics inferred from the enum name alone | Unresolved match-level message | Inspect pinned Core writer and reproduce a real emitting scenario; determine whether app has match-level semantics that must be surfaced |
| `AI_NAME` | Wrapper exposes a name string payload; no adapter case | Unresolved informational/UI message | Capture source writer and determine whether it affects CPU identity, lobby identity, or display only |
| `SHOW_HINT` | No adapter case | Unresolved hint/UI message | Inspect writer, hint payload, timing and user-visible behavior |
| `PLAYER_HINT` | No adapter case | Unresolved player-scoped hint | Inspect player-hint type/value semantics and whether it carries state needed by the UI |
| `START` | Session calls `core.startDuel(handle)`; no explicit update case | Possible initialization marker, not yet proven redundant | Capture exact initial message batch and compare with initialization/query snapshot; verify no event is lost |
| `CHAINED` | Payload includes `chain_size`; adapter handles `CHAINING`, `CHAIN_SOLVING`, `CHAIN_SOLVED`, `CHAIN_END`, but not CHAINED | Unresolved chain protocol marker | Inspect pinned Core writer and capture a real chain trace; prove whether it is redundant acknowledgement or carries a transition not represented elsewhere |
| `CREATE_RELATION` | No explicit adapter case | Unresolved relation lifecycle message | Inspect Core writer and compare relation semantics with query flags, target/equip relations and field snapshots; do not assume it is redundant |
| `CARD_SELECTED` | Wrapper payload exposes selected card locations; no adapter case | Unresolved selection/reveal marker | Reproduce a Core emission and establish visibility/privacy semantics for both players and spectators |
| `RANDOM_SELECTED` | Wrapper payload exposes locations; no adapter case | Unresolved random-selection marker | Reproduce a Core emission and determine whether it conveys public reveal, animation, or state not available from query |
| `DAMAGE_STEP_START` | No adapter case; existing chain-window policy checks timing hints for damage-step windows | Unresolved battle-timing marker | Capture real traces around damage-step start and verify chain-window/prompt policy does not depend on a missing event |
| `HAND_RES` | Wrapper exposes RPS results; no adapter case | Unresolved opening-hand/RPS result | Trace initial duel startup and determine whether this application intentionally replaces the Core result with its seeded/random first-player selection |
| `ROCK_PAPER_SCISSORS` | Wrapper exposes RPS results; no adapter case | Unresolved opening-hand/RPS prompt/result | Capture startup protocol and prove whether RPS is disabled, bypassed, or must be presented to players |
| `RELEASE_RELATION` | No explicit adapter case | Unresolved relation lifecycle message | Inspect Core writer and test relation cleanup through moves, resets and field reload; compare with current target/equip cleanup |
| `CUSTOM_MSG` | No adapter case; payload is custom | Unresolved custom protocol extension | Enumerate custom message IDs and their Lua/Core producers in the pinned assets; do not silently ignore unknown custom payloads without establishing safety |

## Important source observations

1. `src/ocgcore/session.ts` initializes the Core with `MODE_GOAT`, loads `constant.lua` and `utility.lua`, creates both duelists' cards with `duelist: 0`, and calls `startDuel()`.
2. `session.advance()` accumulates each `duelGetMessage()` batch after `duelProcess()`. It recognizes RETRY, WIN/END and the process result WAITING. For WAITING it requires the final message to carry a player field and returns it as the prompt.
3. `src/ocgcore/duel.ts` consumes the complete returned message batch in order before synchronizing the authoritative Core field snapshot. The existing explicit cases include CHAINING/CHAIN_SOLVING/CHAIN_SOLVED/CHAIN_END, CARD_TARGET/CANCEL_TARGET, BECOME_TARGET, DAMAGE/RECOVER/LPUPDATE/PAY_LPCOST, and the deck/field shuffle messages.
4. The matrix generator `scripts/ocgMessageMatrix.ts` is a static reference scanner. Its `review_required` field means “no explicit runtime reference found”; it cannot determine whether a message is impossible under the configured mode, harmless metadata, or a real missing behavior.
5. The wrapper documentation for the pinned `@n1xx1/ocgcore-wasm@0.1.6` labels REFRESH_DECK and REQUEST_DECK “Not used”. This is the only pair in this set with an explicit unused classification from the pinned wrapper docs.

## What is not concluded

- No conclusion that the remaining messages are safe to ignore.
- No claim that tag duels, match duels, or the RPS startup protocol are supported.
- No changes to Core event ordering, card rules, adapter behavior, or tests.
- No claim that static matrix coverage equals runtime coverage.

## Next evidence gate

1. Read the exact pinned Core source/writer for each unresolved message.
2. Add deterministic real-WASM traces only for messages that the configured mode can emit; preserve raw message order and payloads.
3. For each candidate intentional no-op, add a test asserting the relevant mode/protocol invariant, not a mock that merely fabricates the message.
4. For any message that affects projection, UI, privacy or chain timing, add the smallest typed adapter behavior and regression fixture.
5. Regenerate the matrix and run full CI; keep every unproven row under review.

## References

- `package.json` — exact `ocgcore-wasm@0.1.6` pin.
- `src/ocgcore/session.ts` — Core initialization and process-result handling.
- `src/ocgcore/duel.ts` — ordered message projection and current explicit handlers.
- `scripts/ocgMessageMatrix.ts` — static reference-scanner semantics.
- Pinned wrapper API docs: https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols
- Wrapper source revision recorded in the project inventory: `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.


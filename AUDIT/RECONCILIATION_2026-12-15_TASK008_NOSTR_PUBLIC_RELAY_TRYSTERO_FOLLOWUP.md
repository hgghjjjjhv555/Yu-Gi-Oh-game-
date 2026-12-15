# TASK-008 follow-up — Nostr client, public relay smoke and mixed Trystero validation

Date: 2026-12-15 (Baghdad time)
Branch: `audit/engine-quality-roadmap-20261123`
Verified HEAD: `c278fa183047f651150a8d91e2d6e33a9109116c`
Main HEAD: `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)
PR #2: OPEN / DRAFT / NOT MERGED.

## 1. Decline rate-limit patch verification

- CI #1266: SUCCESS on `d4eeea13c5c720d36ec6ae63c1dcc09c8c1b9487`; the complete application gate passed.
- Diagnostic #301: SUCCESS on the same HEAD.
- The preceding direct Lobby test proved that two different valid signed NIP-44 decline events from one peer could invoke `onDecline` twice. The bounded per-peer 10-second decline limiter and its regression test are included in the tested code.
- This validates the change against the CI suite; it is not a general proof against every relay abuse or denial-of-service pattern.

## 2. Pinned Nostr SimplePool runtime behavior

- `tests/engine/nostrPool.test.ts` exercises the actual lockfile-pinned `nostr-tools@2.26.0` SimplePool implementation with controlled fake WebSockets.
- It verifies that a forged copy does not reserve an event ID, the authentic signed copy from another relay is accepted, later duplicates of the verified ID are suppressed, and reconnect/re-subscription preserves the verified-ID dedup state.
- CI #1272 and #1273 both passed this test in their unit suites.
- Worker behavior is intentionally different: `tests/engine/gameRelay.test.ts` confirms that Worker relay fan-out remains per matching subscription ID. Two publishes to two matching subscription IDs yield four deliveries. No Worker-side event-ID cache was added; client subscription dedup remains the tested boundary.
- An intermediate CI #1267 failed only at the test harness assertion that reached into SimplePool's private `relays` map before it was observable. Commit `c89a758568c600d3302f2d8cc79c4cc78f5b64ca` changed the test to capture the relay through an `ensureRelay` override. Later full gates #1269, #1270, #1272, #1273 and #1276 passed. This was a test-harness issue, not evidence of a production networking defect.

## 3. Mixed Trystero versions over TURN

- Mixed-version Trystero TURN Compatibility #1: SUCCESS.
- Host used Trystero/Core 0.26.0 on one hosted runner; guest used 0.27.0 on a separate hosted runner.
- Both forced TURN relay-only ICE. The peers connected and completed the ping/pong/finish/ack/done exchange.
- This proves this exact 0.26.0 ↔ 0.27.0 pair in the tested room/transport flow. It does not establish compatibility for every 0.26.x release or all browser/device combinations.

## 4. Public Nostr relay smoke #2

Workflow: [Public Nostr Relay Smoke #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623460286), exact HEAD `c278fa183047f651150a8d91e2d6e33a9109116c`.

- All five configured relay WebSocket connections succeeded: project relay, Primal, Nostr.net, Snort and Offchain.
- Publish acknowledgement succeeded on four relays: project relay, Primal, Snort and Offchain.
- Nostr.net's publish attempt timed out; the workflow remained PASS because its explicit acceptance criterion is at least one accepted relay and exactly one received copy.
- The isolated ephemeral kind-25050 smoke event was received exactly once (`receivedCount=1`); no player presence, chat, invite, room code or private content was published.
- The redacted report artifact is #16919467325 (729 bytes; SHA-256 `26d4db626aa89e9d8eaf159c7c097ab364e4922a96ec8909e94e56c3d4427167`).
- This is a single hosted-runner connectivity sample, not a relay availability SLA, persistence test, residential/mobile NAT test, or long-duration reconnect test. The Nostr.net timeout is recorded as a partial relay availability observation, not hidden by the overall PASS.

## 5. Latest full gates on the current branch head

- [CI #1276](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623467752): SUCCESS, 24/24 workflow steps on exact HEAD `c278fa183047f651150a8d91e2d6e33a9109116c`.
  - Unit: 872 passed, 0 failed.
  - Integration: 195 total; 192 passed, 3 skipped, 0 failed.
  - Seeded real-Core fuzz: 100/100 duels; 71,639 prompts and 71,639 accepted responses; zero unanswered or rejected responses; zero chain snapshot, UID-move identity or field-state mismatches.
  - Production build, browser suites, DeckEditor, card-image loader, local Worker Relay/Trystero/PrivateRoom/Lockstep and coverage/message-matrix generation passed.
- [SELECT_SUM Diagnostic #311](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623467413): SUCCESS, 15/15 workflow steps and five focused pinned-Core tests. This is bounded SELECT_SUM evidence, not universal coverage.
- CI #1266/#301 are the post-decline-patch gates; #1276/#311 are the latest full/focused gates on the current branch head.
- CI emitted non-failing maintenance warnings for Node 20-targeted GitHub Actions being forced to Node 24, plus Node `punycode` and `url.parse()` deprecations and Vite chunk-size warnings. No failure was attributed to these warnings.

## 6. Remaining TASK-008 scope

Keep TASK-008 IN_PROGRESS / FND-007 PARTIAL. The remaining evidence gap is real-world network diversity and public-relay resilience:
- home Wi-Fi to home Wi-Fi across independent household NATs;
- mobile-carrier NAT and restrictive corporate/firewall paths;
- physical Android/WebView background-resume and reconnect;
- repeated live relay interruption/reconnect and availability sampling over time;
- malformed-but-valid signed-event fan-out and concurrent Worker relay rate-limit stress.

Hosted runners and the one-shot relay smoke do not replace those tests. Do not claim universal multiplayer connectivity or IP privacy.

## 7. Project Control synchronization caveat

The Project Control validation jobs in recent CI runs pass, but the source records are still behind the actual GitHub activity: `state.json` still points to CI #1252 / Diagnostic #291 and `runs.jsonl` ends around CI #1256 / Diagnostic #291 (279 records). The generated views agree with those stale source records; a passing `--check` does not mean the ledger contains #1266–#1276, Diagnostics #301–#311, the mixed-version run or public relay smoke #2.

Do not hand-edit generated views or partially update JSON/JSONL. Reconcile canonical source records and regenerate all five views with `node scripts/project-control.mjs`, then run `node scripts/project-control.mjs --check` before claiming Project Control is current. The available GitHub connection does not provide a Node/filesystem runner for that generator, so this reconciliation remains pending.

No main-branch change, PR merge, production deployment, Worker configuration/secret change, CDB/Lua/WASM modification or Android/offline release was performed in this follow-up.

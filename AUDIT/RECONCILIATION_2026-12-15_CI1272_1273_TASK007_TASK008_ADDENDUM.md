# Cross-task addendum — CI #1272/#1273, card provenance, Nostr dedup and mixed Trystero

Date: 2026-12-15  
Branch: `audit/engine-quality-roadmap-20261123`  
Latest audited HEAD: `0ad001a426965891fc1bbf09a76702aaf1be6d60`  
Main HEAD: `dea523b07dc69c222358606f8c5887d98094d956` unchanged  
PR #2: OPEN / DRAFT / NOT MERGED.

This addendum supersedes older statements in the 15 December TASK-008 relay review that said there was no client-side multi-relay replay/dedup test or mixed Trystero-version test. It also clarifies a separate pinned-CDB blocker for TASK-007 that is outside the generated runtime-catalog missing-row count.

## 1. Latest full and focused validation

- [CI #1272](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49619227886): SUCCESS, 24/24 application quality steps, Project Control 5/5 and source-scope 5/5, tested HEAD `688834c511555d3149fcf157e685246334edc936`.
- [Diagnostic #307](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49619227876): SUCCESS, five focused pinned-Core tests, tested the same HEAD.
- [CI #1273](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49620202179): SUCCESS, 24/24 application quality steps, Project Control 5/5 and source-scope 5/5, tested HEAD `0ad001a426965891fc1bbf09a76702aaf1be6d60`.
- [Diagnostic #308](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49620202195): SUCCESS, five focused pinned-Core tests, tested the same HEAD as CI #1273.

CI #1273's real-Core fuzz completed 100/100 duels with 71,639 prompts, 71,639 submitted/accepted responses, zero unanswered, zero rejected, zero chain snapshot mismatches, zero UID-move identity mismatches and zero field-state mismatches. Production build, browser suites, Phaser card-image loader regression, local Worker Relay/Trystero/PrivateRoom/Lockstep integration, and coverage/message-matrix generation passed. The card-image browser regression uses a controlled local proxy fixture; it does not verify external image host reachability or licensing.

## 2. TASK-008 — Nostr client dedup is now tested at library-runtime level

The earlier review's statement that multi-relay deduplication was not tested is no longer current.

`tests/engine/nostrPool.test.ts` executes the actual pinned `nostr-tools/pool` `SimplePool` implementation (lockfile version 2.26.0) with a deterministic fake WebSocket implementation. CI #1272 and #1273 both include the test in the passing unit suite. It verifies:

1. A forged event copy from relay one retains the valid event's ID but has altered content/invalid signature; it does not reserve that ID or block the authentic signed copy delivered by relay two.
2. Once the authentic event ID is verified and delivered, repeated copies from the other relay are deduplicated.
3. After relay one disconnects and `SimplePool` reconnects/resubscribes, replay of the already-verified event ID is ignored.

This is a meaningful runtime test of the actual Nostr client library's verification/dedup/reconnect behavior. The WebSocket transport is controlled by a fake socket, so it is **not** a public-relay or live-network integration test.

Related boundaries also pass:
- `tests/engine/gameRelay.test.ts` verifies that the Worker intentionally forwards repeated IDs to each matching subscription; with two matching subscriptions and two publishes, four deliveries are expected. Deduplication belongs at the client subscription layer, not in Worker fanout.
- `tests/engine/lobby.test.ts` verifies that two distinct, validly signed NIP-44 decline events from the same peer are rate-limited so the callback is delivered only once within the interval.
- No unbounded Worker event-ID cache was added; no production relay dedup change is justified by these results.

### TASK-008 — mixed Trystero versions

[Mixed-version Trystero TURN Compatibility #1](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49613119406) passed with:
- Host: Trystero/core 0.26.0 on one hosted runner.
- Guest: Trystero/core 0.27.0 on a separate hosted runner.
- Both forced to TURN relay-only ICE.
- Peer connected, relay-only candidate path confirmed, and the complete ping/pong/finish/ack/done exchange succeeded.

This is direct evidence that this exact 0.26.0 ↔ 0.27.0 pair interoperates in the tested room/transport flow. It supersedes the earlier speculative concern that this exact pair necessarily fails because of the 0.27 protocol change. It does not prove all 0.26.x versions, all future versions, or all browser/cache combinations.

### What TASK-008 still lacks

Keep TASK-008 IN_PROGRESS / FND-007 PARTIAL. The remaining gap is real-world network diversity and public-relay resilience:
- home Wi-Fi to home Wi-Fi across independent household NATs;
- mobile-carrier NAT and a restrictive corporate/firewall case;
- physical Android/WebView reconnect/background-resume;
- live public Nostr relay availability, reconnect and duplicate delivery under real network interruption.

The hosted GitHub runner tests prove independent runner instances and a successful relay-only TURN exchange, not residential/carrier NAT behavior. No production trust or IP-privacy claim should be made from them.

## 3. TASK-007 — distinguish manifest gaps from the separate overlay fixture blocker

The [CI #1271 card provenance report](AUDIT/RECONCILIATION_2026-12-15_TASK007_CI1271_CARD_CDB_ART_ARABIC_PROVENANCE.md) records the reproducible manifest results:
- 3,208 unique manifest IDs; 3,155 runtime catalog cards; 37 runtime token records; 16 source-catalog-only records.
- 9 missing CDB rows in that manifest, eight explicitly excluded from duel data and one source-only record.
- 16 name-only CDB matches remain unverified.
- 11 passcode-bearing records lack Arabic name/text coverage; seven additional Arabic records have no passcode.
- 3 local card-image matches only (Obelisk, Slifer and Ra); 3,201 external image resolvers configured; zero external fetches verified; image licensing is not verified for any manifest record.

There is also a separate, already identified pinned-bundle fixture blocker not counted in those nine manifest rows: the original pinned CDB lacks rows for **Drytron Mu Beta Fafnir, Drytron Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei**. These four missing rows continue to block the proposed authentic overlay-material/ritual fixture. Do not create synthetic CDB rows or replace them with name-only matches.

## 4. TASK-003 — bounded order evidence, still not a universal proof

Diagnostic #307/#308 use the pinned OCGCore WASM and original Puppet Magic script. The same four physical Monster Zone candidates are placed in two different orders:
- natural order: the valid exact-sum response is accepted without RETRY;
- alternate physical order: a deliberately invalid control response receives a natural Core RETRY, then the valid response is accepted;
- two original Tokusano Shinkyojin Hand/Monster-Zone combinations also resolve without RETRY.

This is bounded authentic evidence that physical field order changes the Core candidate prompt order while preserving the same semantic candidate set. It does not prove every pointer/zone permutation. The separately labelled in-memory mandatory-list fixture remains a test-contract check, not an official-card behavior claim. The pinned official scan still found no non-empty mandatory SELECT_SUM caller, and no source-backed zero-contribution fixture was found. Keep TASK-003 OPEN / PARTIAL_NOT_PROVEN.

## 5. TASK-010 — offline decision remains blocked by resource/provenance work

The first-pass runtime inventory is in [the offline runtime inventory report](AUDIT/RECONCILIATION_2026-12-15_TASK003_ZERO_VALUE_PREFLIGHT_TASK010_OFFLINE_RUNTIME_INVENTORY.md). Key measured facts:
- 186 tracked files under `assets/`, 32.30 MiB total.
- OCGCore trimmed duel bundle: approximately 0.91 MB; WASM: 960.93 kB (338.16 kB gzip).
- Most card faces are remote; only three local card-image matches are identified in the manifest and licensing is unverified.
- No service worker, Workbox/PWA manifest, Android/Capacitor/Gradle wrapper or installable APK project exists in the audited tree.
- Runtime still fetches the trimmed duel bundle from the hosted base URL; browser cache is not a cold-start offline guarantee.

Therefore an offline APK is not yet a packaging-only task. Before implementation, decide whether missing card faces may use the local card-back fallback or whether a lawful, attributable local artwork set is required. The app shell, trimmed data, WASM, fonts, sound, translation set and optional online features need an explicit packaging/cache policy. TASK-009 physical Android validation and TASK-007 provenance remain prerequisites for the full TASK-010 acceptance claim.

## 6. Project Control caveat

The Project Control gate passed on CI #1272 and #1273, but the source records are still stale relative to the actual GitHub runs: `state.json` still points to CI #1252 / Diagnostic #291, and `runs.jsonl` still has 279 records ending at CI #1256 / Diagnostic #291. A passing `--check` proves the committed source records and generated views agree with each other; it does not mean they include CI #1272/#1273, Diagnostic #307/#308, the mixed-version run, or the external TURN evidence. Do not hand-edit generated files. Reconcile source JSON/JSONL and regenerate using the canonical `node scripts/project-control.mjs` workflow before claiming Project Control is current.

No main-branch change, PR merge, production-code change, Worker deployment, CDB/Lua modification, Android build, or offline cold-start test was performed by this addendum.

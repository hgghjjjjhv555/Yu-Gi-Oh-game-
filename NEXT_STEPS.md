# Next Steps — 15 December 2026

## Latest verified gates

- Full application quality: [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904), SUCCESS 24/24 on code/test HEAD `fefb17a1af47129fa335d32bbe6453bdb8a7b710`. Unit 869/869; integration 192 pass / 0 fail / 3 skipped; real-Core fuzz 100/100 with 71,639 prompts/responses and zero rejected/unanswered; CPU benchmark 50/50 mirrored pairs, Hard 79/21 and Normal 21/79; production build, browser, DeckEditor, image loader and local networking passed.
- [Diagnostic #291](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039212) passed 15/15 and five focused pinned-Core SELECT_SUM tests.
- [Project Control #1256](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039188) passed 5/5 plus source-scope 5/5, with 275 run records and five generated views current. Application quality was skipped correctly because this was a docs-only diff.

## Current workstream

1. **TASK-008 (P1) IN_PROGRESS — relay trust and external connectivity.** Source review confirms: five public Nostr relays for lobby; a separate five-public-relay Trystero signaling set; signed public presence/chat (plaintext); NIP-44 encrypted invites; public spectator codes; password-protected Trystero 0.27.0 rooms; host-signed spectator messages; non-persistent Worker relay with signature checks and rate limits; Cloudflare TURN credentials with 24-hour TTL and 12-hour client cache. Existing local tests pass, but no deployed TURN, public relay, or independent-NAT evidence exists. Next: credential-redacted forced-relay smoke test, then two peers on independent egress/NAT paths; add multi-relay replay/dedup and mixed-version compatibility tests. Keep open until verified.
2. **TASK-003 (P1) remains OPEN / FND-002 PARTIAL_NOT_PROVEN.** Eight bounded authentic original-script real-Core SELECT_SUM paths now pass, including Subterror Nemesis Warrior + Soul Exchange cross-controller material. Zero-contribution and pointer/zone-order cases remain.
3. **TASK-010 / TASK-009 (P2) — offline and Android.** Inventory runtime resources and service calls, classify local/cloud dependencies, then cold-start/play offline; define physical Android/WebView tests. Do not claim APK/offline readiness before real install/cold-start evidence.
4. **TASK-011 (P2) — privacy, performance and release gates.** Public lobby presence/chat are plaintext to public relays; private invitations are encrypted; spectator codes are public; direct P2P may expose peer IP. Decide disclosure/consent and whether relay-only IP privacy is required, then complete telemetry/data minimization, dependency/security, performance/memory and release gates.
5. **TASK-013 (P2) — HAND_RES and PLAYER_HINT duel UI.** Trace Core player indices through local/CPU/Lockstep ownership; display RPS outcomes; render player-targeted hints with full 64-bit descriptions and correct lifecycle; clear on end/reset; do not leak opponent-private hints.
6. **TASK-006 / TASK-007 (P2) — data provenance.** Classify six fuzz-observed unmatched passcodes and three duplicate manifest rows; refresh CDB, Arabic text, script and artwork provenance.
7. **TASK-012 (P3) remains DEFERRED** until engine correctness and prompt parity are stable.

## Governance

- CI #1249/#1250 were test-instrumentation failures; #1251 was a wrong threshold assumption; CI #1252 is the full application pass.
- CI #1253/#1254 were generated-document mismatches; #1255/#1256 passed Project Control/source-scope checks. These were documentation-only gates, not new full app tests.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No production code change, merge or deployment.

## Detailed evidence

See `AUDIT/RECONCILIATION_2026-12-15_TASK008_RELAY_TRUST_NAT_REVIEW.md` and `AUDIT/HANDOFF_LATEST.md`.

# Reconciliation — CI #1276, Diagnostic #311 and public Nostr relay smoke

Date: 2026-12-15  
Branch: `audit/engine-quality-roadmap-20261123`  
Tested HEAD: `c278fa183047f651150a8d91e2d6e33a9109116c`  
Main HEAD remains: `dea523b07dc69c222358606f8c5887d98094d956`  
PR #2 remains OPEN / DRAFT / NOT MERGED.

## 1. Full application quality gate

[CI #1276](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623467752) completed SUCCESS on exact HEAD `c278fa183047f651150a8d91e2d6e33a9109116c`.

- Project Control validation job: success.
- Source-scope discovery job: success.
- Application quality job: success.
- Unit tests: 872 passed, 0 failed.
- Integration tests: 195 total, 192 passed, 0 failed, 3 skipped.
- Seeded OCGCore fuzz: 100/100 duels; 71,639 prompts, 71,639 submitted responses and 71,639 accepted responses; zero rejected responses.
- CPU benchmark, production build, browser acceptance, DeckEditor, Phaser card-image loader regression, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, card coverage manifest and OCGCore message/prompt matrix completed successfully.
- The Worker/Trystero integration log also records a complete real OCGCore WASM duel, peer departure fail-closed handling and fatal peer-error handling.

The passing Phaser image-loader regression uses a controlled local proxy/fixture environment. It does not verify the reachability or licensing of the configured external card-art sources.

## 2. Diagnostic #311 — additional original-card SELECT_SUM paths

[Diagnostic #311](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623467413) passed all five focused tests on the same tested HEAD. The run log includes these source-backed real pinned-Core outcomes:

1. **Jurrac Stego mixed Hand/Deck Level sum** — original script and pinned CDB rows; one physical Dinosaur is sent from Deck to GY, then a Level-2 monster from Hand and another from Deck are selected. Adapter and Lockstep accept; Core RETRY=0.
2. **Spacetime Transcendence / Spirit Elimination Monster Zone branch** — original script helper and pinned rows; after the required player effect is active, SELECT_SUM exposes the controller's two face-up Level-2 Dinosaurs in MZONE, with no Graveyard materials. CPU, Adapter and Lockstep accept; Core RETRY=0; both selected physical monsters leave MZONE and the follow-up summon resolves.
3. **Ferret Flames opponent-side greater-sum path** — original official script; opponent player 1 controls the candidates. CPU, Adapter and Lockstep accept the selected physical monsters; Core RETRY=0.
4. **Ritual Raven packed alternatives** — original Ritual Raven and End of the World scripts with original pinned CDB rows; exact packed two-value prompt is accepted by Adapter and Lockstep; Core retries=0 and the Ritual Summon resolves.
5. **Puppet Magic order diagnostic** — authentic pinned-Core trace shows natural physical order accepted directly; a different physical order changes prompt order, and an intentionally invalid selection receives a natural Core RETRY before the valid selection is accepted.

These tests expand coverage of Hand/Deck, MZONE, opponent-controlled candidates and packed alternative values. They do not prove every zone combination, all permutations, an official non-empty mandatory SELECT_SUM caller, or zero-contribution behavior. The synthetic mandatory-list diagnostic remains a test-contract check only, not official-card behavior evidence. TASK-003 remains OPEN / PARTIAL_NOT_PROVEN.

## 3. Public Nostr relay smoke

Both public-relay smoke runs passed:

- [Smoke #1](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49622363296)
- [Smoke #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49623460286)

Each run connected to all five configured relays, received one copy of its ephemeral test event, and had four relay publication acknowledgements. `wss://relay.nostr.net` connected but did not acknowledge publication before the timeout. The workflow therefore reports PASS because at least one relay accepted publication and exactly one matching event was received.

The test uses a temporary signing key and an ephemeral kind 25050 event with a CI-only topic; it does not publish presence, chat, invitations or room codes. The callback does not identify which relay delivered the event. Existing pinned SimplePool fake-socket tests separately cover verified-event deduplication and reconnect replay.

These hosted-runner checks are not proof of household/carrier NAT, physical Android/WebView background-resume, or universal public-relay availability.

## 4. Network compatibility evidence carried forward

- Mixed-version Trystero compatibility #1 passed for 0.26.0 host ↔ 0.27.0 guest on separate hosted runners, forced through TURN relay-only ICE, with the complete peer/data-channel exchange.
- Earlier External TURN Smoke #3 and Cross-runner TURN + Trystero Smoke #3 passed their deployed credential and relay-only data-channel checks.
- The exact version pair and hosted-runner paths are proven only within those scenarios. Independent household NAT and mobile-carrier behavior remain untested.

TASK-008 remains IN_PROGRESS. The remaining work is physical/network diversity: separate residential networks, mobile carrier, restrictive firewall, and Android/WebView reconnect/background lifecycle. Do not claim broad IP privacy or universal connectivity from hosted runners.

## 5. Project Control freshness discrepancy

The application and focused diagnostic runs are current on HEAD `c278fa183047f651150a8d91e2d6e33a9109116c`, but the canonical Project Control source registry was not updated by these runs:

- `state.json` still points to CI #1252 / Diagnostic #291 and an earlier branch HEAD.
- `runs.jsonl` contains 279 records and ends at CI #1256 / Diagnostic #291.
- `tasks.json` still describes external TURN, public relay and Trystero compatibility work as not yet performed, although those bounded tests have since passed.
- CI #1276's Project Control job passing only means the existing records and generated views are internally consistent; it does not mean they are synchronized with the latest GitHub runs.

Do not hand-edit generated views. The canonical source records need a controlled reconciliation followed by `node scripts/project-control.mjs` and `node scripts/project-control.mjs --check`. Until that is executed and the generated files are committed, Project Control freshness is explicitly NOT CURRENT even though its current consistency gate passes.

## 6. Non-changes and remaining boundaries

No production source, official Lua, CDB, WASM, `main`, or PR merge was changed by this reconciliation. No Android APK, physical-device run, offline cold-start, public home-NAT test, card-art licensing determination, or exhaustive SELECT_SUM proof is claimed.

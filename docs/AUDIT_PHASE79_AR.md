# Phase 79 — Card image browser lifecycle verification

**Date:** 2026-11-27  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Code commit:** `695679a7e47a04aa596f9d91d17fedeeb6417cf9`  
**CI:** [Run #630](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46052120810) — **success**  
**Artifact:** [card-coverage-manifest #15223894942](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46052120810/artifacts/15223894942)  
**Artifact SHA-256:** `103032b9e85d1f242ca6590b88e81006ed8eb9d9170aa397efc90415aa890fbf`

## Scope

Added a deterministic Chromium browser regression that launches the actual Vite application and Phaser Duel scene, imports the production `setCardTexture()` / `loadCard()` path, and uses the real Phaser TextureManager. A local cross-origin HTTP server supplies deterministic image responses and failure modes. No production card artwork is downloaded or bundled.

## Browser scenarios — 9/9 passed

1. Valid cross-origin image with CORS headers decodes and creates a 300×438 Phaser texture.
2. The card GameObject changes from the card-back texture to the face texture.
3. Missing `Access-Control-Allow-Origin` is rejected; no texture is created and the failed card binding is cleared.
4. HTTP 404 settles as a failure without creating a texture.
5. A stalled request settles at the configured 8-second loader timeout.
6. Reassignment to a newer card loads the new card texture.
7. A late completion for the earlier card cannot replace the currently assigned face.
8. Phaser destroys the GameObject while its image request is pending.
9. Late completion does not mutate the destroyed GameObject.

The first attempt exposed an incorrect test assumption about Phaser's destroyed-object state: Phaser sets `active=false` and `scene=undefined`, not `scene=null`. The assertion was corrected to match the actual Phaser lifecycle contract; no runtime behavior or test coverage was weakened.

## Full CI result

Run #630 completed successfully. Every workflow stage passed:
- locked dependency installation and pinned OCGCore preparation
- unit tests and project self-check
- OCGCore and duel integration tests
- seeded OCGCore prompt/response fuzz gate
- CPU benchmark
- production build
- Chromium installation and existing Phaser Deck-top browser regression
- new real Phaser card-image browser regression
- card/script/image/Arabic coverage manifest
- OCGCore message matrix generation
- artifact upload

The refreshed matrix still reports 94 message types and 17 `review_required` static-scanner rows. This classification is not a count of confirmed defects; see `AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md` for the source-level dispositions and UI omissions.

## Evidence boundaries and remaining work

- The test verifies real browser CORS enforcement and the production loader/Phaser integration against a controlled local HTTP server.
- It does **not** establish external wsrv.nl/CDN availability, reliability, response quality, or content correctness.
- The fixture is a deterministic 1×1 PNG resampled by the production loader; it is not actual card artwork.
- Image licensing and the right to redistribute card art remain unverified.
- The manifest still reports 775 legacy source image references, zero runtime art references, and 3 local filename matches. External resolver configuration for 3,201 passcodes is not proof of successful remote retrieval.
- A separately bounded, opt-in external smoke check is still needed to measure the configured provider without making external availability a deterministic CI dependency.

No Yu-Gi-Oh! rules, OCGCore event order, official Lua scripts, card data, or production network services were changed. PR #2 remains Draft; `main` was not modified or merged.

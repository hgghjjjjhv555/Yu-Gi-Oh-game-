# CI #1520–#1527 and SELECT_SUM Diagnostics #338–#341 — Project Control Reconciliation

Date: 31 December 2026 · Branch `audit/engine-quality-roadmap-20261123` · Prior tip `33f7833ec9b68c229cbdd0b2c5809fa2b9a6c3c6` · Tested code/test HEAD `f3463698fecc3837445598b989de872d46dcdf2d` · PR #2 Open/Draft/Not merged.

## Reconciliation

Append-only ledger grows from 294 to **306 records**: eight quality gates (#1520–#1527) and four targeted SELECT_SUM diagnostics (#338–#341). Tasks/findings/fix records are refreshed and the five Project Control views regenerated.

CI #1527's Project Control job validated only the pre-sync 294-record/five-view source. It does not validate this 306-record state. Post-sync remains `PENDING_POST_SYNC_CI` until a new push validates it.

## CI sequence

| Run | Tested HEAD | Result | Explanation |
|---|---|---|---|
| [#1520](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52905514999) | `ae894739b82706888ec4d75a9f5738d7837060cc` | SUCCESS, docs-only | Project Control passed; Node job skipped. |
| [#1521](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52907580184) | `a0f763dc30a1f79a2e68eef4b899ed34681d7740` | FAILURE | Submitted index order confused with Core pointer order. |
| [#1522](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52967560180) | `9f87b44987a8c47e6ceaf0d5eb1b0975f0039643` | FAILURE | Blue-Eyes must be in MZONE; pointer order must reflect Core. |
| [#1523](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52968285192) | `b02f233549df4fc424955fb1c1e30246baf65cee` | FAILURE | Wrapper normalizes overlay location and exposes overlay_sequence. |
| [#1524](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52968774702) | `d4e60f5bb6d3388f42537485756016fe13f99688` | FAILURE | Xyz materials use SELECT_UNSELECT_CARD through Group.SelectUnselect. |
| [#1525](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52969671209) | `3fe78fe55d08a449bacca83aa20a30c7f13f6ec9` | FAILURE | OVERLAY-only query invalid; native Error: eof. |
| [#1526](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52970306917) | `d92129107c941d0fcfc2d58f2b01a98a498c3e44` | FAILURE | Parent Xyz query needs OcgQueryFlags.OVERLAY_CARD. |
| [#1527](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52970824932) | `f3463698fecc3837445598b989de872d46dcdf2d` | **SUCCESS 33/33** | Three jobs passed, including Fafnir overlay-material → Ritual SELECT_SUM. |

CI #1521–#1526 failed during integration; downstream Fuzz/CPU/build/browser/Android steps skipped.

## CI #1527 coverage

- Unit: 828/828 passed.
- OCGCore/Duel integration: 153/155 passed, 2 skipped, zero failed.
- Fuzz: 100/100 duels, 72,151 accepted responses, zero rejected/unanswered, 72,251 snapshots, zero chain/state mismatches.
- CPU: 100 duels; 50/50 mirrored pairs valid.
- Production/offline builds, browser routes, Phaser, DeckEditor, off-origin HTTP/WebSocket denial, Worker-disabled paths and Android bundled-dist Chromium passed.
- [Artifact #18331443564](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52970824932/artifacts/18331443564): 2,210,276 bytes; expires 14 Jan 2027. No APK or physical Android test.

## Diagnostics #338–#341

All passed 5/5, 5/5, 6/6 and 6/6. #341 artifact is 8,590 bytes; SHA-256 `b38e67246f605537739f3a6cccf77c2bd21e21104b3e99d426a0a4a19b3fa5d6`. Coverage includes pointer permutation/order, Ferret Flames opponent greater-sum, Ritual Raven packed alternative, Jurrac Stego mixed Hand/Deck sum, and Spacetime + Spirit Elimination MZONE.

## Fafnir and overlay snapshot correction

The four authentic rows exist in pinned full CDB revision `7511a6c94794fb69d437744ee98af42a852ce138`:
- Drytron Mu Beta Fafnir 1174075
- Drytron Zeta Aldhibah 96026108
- Prediction Ritual 30392583
- Prediction Princess Tarotrei 94997874

They are absent from trimmed runtime, not full source. CI stages full source transiently. The test uses SELECT_UNSELECT_CARD for Xyz materials and OcgQueryFlags.OVERLAY_CARD to expose parent Xyz overlayCards. Alpha moves to GY; Zeta remains attached; Blue-Eyes MZONE selected; Tarotrei summoned; Core accepts without RETRY. FIX-001 records the correction in `src/ocgcore/session.ts`; regression in `tests/integration/ocgcore-runtime-gaps.test.ts`.

**Boundary:** authentic prompt had `selects_must=[]`; it proves this overlay-material route, not non-empty mandatory SELECT_SUM. Pinned scan of 23 SelectWithSum* call sites found no original non-empty mandatory caller. Synthetic mandatory fixture is API-contract-only. FND-002/TASK-003 remain PARTIAL_NOT_PROVEN/OPEN. Packed zero-low `0x00010000` is test-only in-memory callback evidence.

## Card/CDB inventory

CI #1527: 3,208 catalogue IDs; 3,206 passcode records; 3,196 exact CDB matches; 3 name-only; 9 missing/unavailable; 2,543 Lua matches; 617 normal monsters; 36 tokens; 3 Arabic gaps among passcode records; 2 no-passcode records. 775 source-art references, zero local full card faces and zero Field Mat crops.

Fuzz saw 650 passcodes; 644 in manifest, six outside: 29843092/29843093/29843094 are Ojama Token variants; 73915053/73915054/73915055 are Sheep Token variants. All six authentic pinned CDB rows (type flags 16401). Three duplicate manifest rows remain.

## Remaining

1. TASK-003: more source-backed pointer/zone/controller, zero-contribution and genuine non-empty mandatory cases, if present in pinned official scripts. No fabricated data.
2. TASK-006/007: token identities/duplicates, nine CDB gaps, Arabic, artwork presence/fetchability and licensing.
3. TASK-009 physical Android/WebView; TASK-011 privacy/performance/release; TASK-013 HAND_RES/PLAYER_HINT UI.
4. No main change, PR merge, deployment, APK or physical-device test.
5. Fresh Project Control CI must validate 306 records and five views; pending until then.

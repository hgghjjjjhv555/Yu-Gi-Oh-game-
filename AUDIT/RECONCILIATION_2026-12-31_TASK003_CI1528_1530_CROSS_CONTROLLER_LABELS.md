# TASK-003 — CI #1528–#1530 cross-controller proof and physical candidate labels

**Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**Branch:** `audit/engine-quality-roadmap-20261123`  
**Application-tested HEAD:** `2c9c54b2df4e243ed1fd3d69c14c8d9fd4deb82b`  
**Runtime bundle commit:** `21956caa398c69b70665b80475031baa4636457c`

## CI #1528 — original cross-controller SELECT_SUM

[CI #1528](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52995525905) passed the Node 24 application job. Overall workflow failed because its separate Project Control job found four stale views.

The original Subterror Nemesis Warrior (16719140) + Soul Exchange (68005187) case emitted a live greater-sum prompt for player 0 with threshold 8 and empty mandatory list. Candidates: own Dark Magician 46986414 (Level 7, controller 0, MZONE) and opponent Battle Ox 5053103 (Level 4, controller 1, MZONE). Each alone invalid; pair valid. Adapter, Hard CPU and Lockstep accepted; Core retryCount zero; MOVE traces preserved each controller's Graveyard; Ultramafus 92970404 summoned from player 0 Deck.

This closes one authentic same-prompt cross-controller evidence gap. It does not prove non-empty mandatory SELECT_SUM or every mixed-controller/zone combination.

## CI #1529 — locale completeness

[CI #1529](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52998063386) blocked the first UI label implementation because Banished, Extra Deck, Graveyard, Hand and Material were missing from all eight locale dictionaries. They were added to ar, de, es, fr, id, it, pt-BR and ru, and the test uses localized strings.

## CI #1530 — application gate passed

[CI #1530](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52998391551) passed the Node 24 application job on exact HEAD `2c9c54b2df4e243ed1fd3d69c14c8d9fd4deb82b`:
- Unit tests: **829/829 passed**.
- OCGCore/Duel integration: **153/155 passed**, zero failed, two optional diagnostics skipped.
- Fuzz: **100/100 duels**, 72,151 accepted responses, zero rejected/unanswered, 72,251 snapshots, zero chain/state mismatches.
- CPU: 50/50 mirrored pairs valid.
- Production/offline builds, browser routes, Phaser, DeckEditor, external HTTP/WebSocket denial, offline-only production and Android bundled-dist Chromium passed.
- Artifact [#18343831493](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52998391551/artifacts/18343831493): 2,199,688 bytes; expires 14 January 2027.

The overall workflow remains marked FAILURE only because Project Control still compared four stale generated outputs; this commit regenerates them.

## SELECT_SUM physical identity

Duplicate passcodes previously rendered identical name/amount labels even when response indices represented different physical cards. The new label adds relative controller, zone and physical sequence only for duplicate-code prompts. It does not reorder candidates or alter Core response indices. Regression covers one passcode in own MZONE, opponent MZONE and own Hand; selecting the opponent copy still returns original index 1. All five strings exist in all eight locales.

FIX-002 records this bounded presentation fix. It does not change Core arithmetic or mandatory-group semantics.

## Mandatory-list conclusion

Pinned official-source review covers 18 SelectWithSumEqual and 5 SelectWithSumGreater call sites (23 scripts) and still has no authentic live SELECT_SUM prompt with non-empty `selects_must`. Both Fafnir/Ritual and Subterror cross-controller prompts use empty mandatory lists. Synthetic API fixtures remain synthetic.

- Cross-controller candidates: one authentic real-Core case proven.
- Duplicate-code labels: passed CI #1530.
- Zero-low/min/max: passed as pinned-Core test-only callback diagnostics, not official-card zero-value proof.
- Official non-empty mandatory SELECT_SUM: **NOT PROVEN**.
- TASK-003 remains OPEN; FND-002 remains PARTIAL_NOT_PROVEN.

No CDB/Lua row was fabricated. No main update, merge, deployment, APK build or physical Android-device test is claimed.

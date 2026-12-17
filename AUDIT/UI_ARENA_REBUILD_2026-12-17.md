# Duel UI rebuild — 2026-12-17

## Changes in this slice
- Preserve the project's indigo, dark-glass and brass identity and its existing original procedural arena shader. No other game's interface, card art, characters or backgrounds are copied.
- Strengthen the ground-plane perspective while balancing the horizon distance so the near Monster Zone stays separate from the player's hand.
- Derive board card height from the actual 300×438 texture and fit both Attack and rotated Defense cards against projected tile width and height.
- Move phase controls from the mat centre to a right-edge vertical rail, preserve legal phase actions, and add a persistent pause-menu toggle.
- Classify card-menu headings from card kind, field zone, face state and current OCGCore actions. Game actions still pass the exact original Action objects to the engine; Details and Cancel are presentation-only.
- Give attack, position, normal summon, tribute, Extra Deck, Spell, Trap, facedown activation and set-only contexts distinct headings. Centre action menus over playable field; expose Details in both orientations; provide a cancellable target-selection notice.
- Dock Graveyard/Banished/Extra Deck browsing at the right in landscape; retain a centred, scrollable portrait sheet.
- Add subtype-aware Monster/Spell/Trap filters in Deck Builder. Quick-Play maps to the catalog's `quick` value.
- Remove Discord invite/promo blocks and branded login visuals. Keep the current account endpoint internally because online profile/avatar/statistics still depend on it, but label the action generically.
- Keep Online Duel, Solo Duel, Deck Builder, Profile and Settings as the main home controls; About/News remain secondary utilities.

## Prompt coverage retained
Chain, yes/no, option, card selection, field selection, position, zone placement, announce and replay prompts continue through the existing OCGCore response handler. This slice changes how they are presented, not the engine's legal responses.

## Orientation and non-goals
- No OCGCore/Lua, card rules, database or multiplayer protocol changes.
- No edits to `main`; branch is based on `feat/local-card-artwork-pack-20261217` to keep local card artwork improvements.
- Landscape is primary for phone duels; portrait remains a responsive fallback because browser/WebView orientation locking is not universally available.

## Validation
- Added unit tests for contextual menu classification and card tile fit.
- Extended the real offline OCGCore browser flow to assert Spell/Monster menu context, Details and Cancel while retaining real activation and summon paths.
- Build, unit, integration and real-browser CI must pass before merge. No PASS is claimed in advance.

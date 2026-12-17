# Full-project UI, interaction and mobile landscape roadmap
Date: 2026-12-17
Branch: `feature/ui-arena-redesign-20261217`
Base: `feat/local-card-artwork-pack-20261217`
Status: active implementation plan; acceptance is evidence-driven. Nothing here is a claim that every item is already complete.

## Product-wide acceptance contract
- Every visible button, tab, filter, selector, card action, back action and navigation item must have a verified action; no decorative control may look interactive.
- UI actions that affect a duel must submit the exact legal action supplied by the real OCGCore prompt. Presentation-only actions (Details, Cancel, browsing) must not fabricate engine responses.
- Life points, turn number, current phase, player/opponent labels, card counters, pile counts and status text must update from live duel state, not stale DOM or cached display values.
- All screen labels, titles, placeholders, empty states, validation messages, dynamic counts, phase names, card-menu headings and accessibility labels must be translated. RTL must mirror layout and align text without reversing the actual board/player semantics.
- All screens must fit phone landscape viewports without clipped primary actions, overlapping controls, accidental page scrolling or unusably small touch targets. Portrait fallback must remain usable; orientation locking is best-effort only and must not be assumed available in browser/WebView.
- Every layout change must be tested with touch input (tap, drag, long press, scroll, back), mouse/keyboard, reduced motion, narrow and wide viewports, RTL and every supported locale.
- Existing online play, private rooms, spectator/replay, profile and account flows must not be broken while removing Discord promotion.

## Inventory — current structure confirmed
- App screens already exist: Title/Home, Lobby, Setup, Deck Builder, Duel, Watch/Replay and Debug.
- Shared app infrastructure already exists: navigation/back stack, settings, offline support, dialogs, duelist/profile helpers and common CSS.
- Supported locales currently declared: English, Brazilian Portuguese, Spanish, French, German, Italian, Russian, Arabic and Indonesian.
- Duel scene is Phaser-based and OCGCore prompt-driven. The current redesign changes presentation while retaining legal engine actions.
- Current phase UI is a right-edge vertical rail with a persistent on/off preference. Alternative phase-control placements/styles are still TODO.
- PR #15 remains a draft and is not merged. Keep the PR based on the local-card-artwork branch; do not retarget to main or the old audit branch.

## Ordered implementation plan

### Stage 0 — Build and input foundation
- [ ] Restore clean TypeScript production build after acceptance-only Phaser hit-target telemetry.
- [ ] Run unit, integration, real OCGCore WASM, production build and browser E2E on the same head SHA.
- [ ] Diagnose phase-button hit testing from actual Phaser hit-stack telemetry; remove temporary diagnostics after root cause is proven and regression coverage is added.
- [ ] Verify scene resize lifecycle, pointer capture/release, touch cancellation, z-order, modal blockers and destruction cleanup.
- [ ] Ensure diagnostics are acceptance-mode-only and cannot change normal duel behaviour.

### Stage 1 — Full duel action and prompt coverage
- [ ] Enumerate every real OCGCore prompt and response shape: main, chain, yes/no, option, select card, select sum, tribute, position, field/zone, announce, sort, counter, place, battle/attack, confirm cards and replay.
- [ ] Map every action to its actual engine action object; verify no action is inferred from translated labels or array position.
- [ ] Verify monster standby menu, Attack mode menu, target selection and cancellation.
- [ ] Verify face-down Spell/Trap activation only when Core offers an activation action; otherwise offer Set/Details as legal.
- [ ] Verify normal summon, tribute summon, special summon, Extra Deck summon, set, position chooser and details.
- [ ] Verify hand, field, graveyard, banished and Extra Deck browsing and card selection.
- [ ] Verify every modal has correct title, legal options, cancel/back behaviour, scrolling and focus/touch handling.
- [ ] Verify attack target selection and cancellation; never allow a stale target prompt after a phase/turn change.
- [ ] Keep tests on actual card scripts, pinned card database and real OCGCore WASM; no synthetic Core messages or manually altered cancellation state.

### Stage 2 — Phase / turn control preferences
- [ ] Add a persisted, translated preference for phase-control presentation: right-edge circular controls, current right-edge rail, or a centered layout.
- [ ] Ensure each presentation invokes the same legal phase actions from the active Core prompt and disables unavailable transitions.
- [ ] Decide and implement a clear representation for Attack / Battle Phase / Main Phase / End Turn without duplicating actions or implying an illegal transition.
- [ ] Check safe areas, card overlap, modal visibility, touch target sizes and landscape/portrait placement for each style.
- [ ] Verify the preference survives reload and changes immediately without restarting a duel.

### Stage 3 — Live duel HUD and board
- [ ] Audit life-point rendering for both players: every damage, recovery, payment, cost, direct update, end state and replay update.
- [ ] Verify numeric formatting and translated labels for all locales; handle RTL digits and text without swapping player identity or LP ownership.
- [ ] Verify turn/phase/status labels, deck/hand/graveyard/banished/Extra Deck counts and prompt messages update on every Core event.
- [ ] Validate board perspective, card aspect ratio, zone geometry, gaps, attack/defense rotation, selection highlights and card stacking.
- [ ] Verify no duplicate panels, overlapping controls or hidden cards at supported phone dimensions.
- [ ] Keep Details independent on the left and pile browser on the right in landscape; portrait may use a scrollable sheet.

### Stage 4 — Landscape-first app shell and responsive navigation
- [ ] Audit every screen, not just Duel: Home, Lobby, online room, Setup, Deck Builder, Profile, Settings, About/News, Watch/Replay and dialogs.
- [ ] Set landscape as the preferred phone experience where the host/browser supports it; provide a clear rotate-device hint only when needed and a usable portrait fallback.
- [ ] Verify Android browser/WebView safe areas, browser chrome, notches, virtual keyboard and viewport resizing.
- [ ] Verify Back, Escape, browser history, nested modal close, screen return and forward navigation.
- [ ] Check all screen titles, headings, button labels, page descriptions and empty/loading/error states in every locale.
- [ ] Check RTL flow, icon placement, alignment, scrolling direction and long translated labels.

### Stage 5 — Lobby and online flows
- [x] Lobby screen exists in the current application.
- [ ] Re-audit its complete visual redesign and confirm it matches the new home/duel visual language.
- [ ] Verify room creation, join by code, room list, ready state, deck validation, player identity, reconnect, disconnect, forfeit and error feedback.
- [ ] Verify no Discord promotion or Discord dependency remains in the user-facing flow; preserve the actual online networking and account features.
- [ ] Verify lobby background/artwork, responsive layout, touch controls and locale-specific titles.

### Stage 6 — Deck Builder, filters and catalog
- [ ] Audit all Monster / Spell / Trap subtype filters against the catalog's actual normalized types.
- [ ] Verify search text, sort order, filters, pagination/virtualization, deck limits, banlist, extra deck, side deck and deck save/load.
- [ ] Verify filter combinations, clearing filters, empty states, keyboard/touch input, selected card details and back navigation.
- [ ] Verify card names, descriptions, type labels and translated catalog strings; do not translate card names incorrectly where official names are required.
- [ ] Verify all buttons and dropdowns call the real deck model and persist the correct deck.

### Stage 7 — Settings, profile, language and accessibility
- [ ] Add the three phase-control layout preferences and verify persistence.
- [ ] Verify locale switching refreshes the active screen immediately or via a deliberate safe screen rebuild.
- [ ] Audit all dictionaries for missing/incorrect translations and placeholder mismatches.
- [ ] Verify profile, avatar, country, statistics, account state and offline/error modes.
- [ ] Verify sound/music, effects, holograms, reduced motion, graphics/performance and touch preferences.
- [ ] Verify focus visibility, semantic labels, contrast, scalable text and minimum touch targets.

### Stage 8 — Final coverage, performance and release gate
- [ ] Run real-device or browser emulation matrix: narrow landscape, standard landscape, wide landscape, portrait fallback, RTL and low-memory/reduced-motion.
- [ ] Run end-to-end navigation across every screen and all primary/secondary actions.
- [ ] Check console errors, unhandled rejections, missing assets, failed imports, incorrect routes and stale translations.
- [ ] Check frame pacing, memory growth, texture/cache cleanup and long-session stability on phone-class hardware.
- [ ] Update this file and the focused audit report with proven / failed / TODO / superseded status and exact CI run IDs.
- [ ] Keep PR #15 Draft until all blocking acceptance criteria pass; no merge to main as part of this audit.

## Evidence log
- 2026-12-17: Existing screen inventory and locale list confirmed from source tree.
- 2026-12-17: Existing lobby screen confirmed at `src/app/screens/lobby.ts`; redesign/functional acceptance remains pending.
- 2026-12-17: Existing phase rail preference confirmed in `src/scenes/DuelScene.ts`; alternative circular/centered styles remain pending.
- 2026-12-17: Recent acceptance telemetry commits are being validated. CI failures on earlier commits were TypeScript errors in the temporary diagnostic code, not OCGCore rule failures. Do not count those runs as a UI acceptance pass.

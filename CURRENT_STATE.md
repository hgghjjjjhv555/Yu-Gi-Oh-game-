> **Live status and active execution queue:** use [PROJECT_HUB.md](PROJECT_HUB.md) and [PROJECT_SNAPSHOT.md](PROJECT_SNAPSHOT.md). These are the current navigational/status views generated from the structured project-control records.
> This document preserves detailed and historical evidence. Sections labelled “current/latest” below refer to their own dated evidence baseline and are not automatically refreshed; consult the Snapshot before acting.

---

## Historical verification snapshot — CI #1067 / SELECT_SUM Diagnostic #102 (11 December 2026; superseded by the live Project Snapshot)

- Latest tested HEAD: `a8bbf17d19e3d6dc3a5d65ff329f0b05944e935b` on `audit/engine-quality-roadmap-20261123`.
- [CI #1067](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394195), Run `48680394195`, Job `149629403053`: **SUCCESS, 24/24 steps**. Unit 869/869; OCGCore/Duel integration 175 PASS / 0 FAIL / 1 separately executed diagnostic SKIP (176 total); seeded Core fuzz 100/100, 71,639 prompts/responses, 0 rejected/unanswered; 71,739 field snapshots, 7,247 UID checks and 2,948,806 projected-card checks with zero recorded mismatch; CPU 100/100 / 50 mirrored pairs (Hard 79–21, Normal 21–79); production build, browser, image-loader, local networking and coverage gates passed.
- [SELECT_SUM Diagnostic #102](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394113), Run `48680394113`, Job `149629402464`: **SUCCESS, 15/15 steps, 1/1 diagnostic test** on the same exact HEAD. Natural 4+2 accepted; permuted incomplete 4-only response produced Core RETRY then 3+3 accepted; synthetic `must=1` rejected an optional-only response then accepted mandatory Level 4 + optional Level 2. Adapter/CPU/Lockstep accepted. This is bounded evidence; overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- MUST_ATTACK: Taunt source-banished by D.D. Crow is **BOUNDED PASS only within the activation turn**. The final test uses the original pinned Taunt/D.D. Crow scripts, requires two same-turn hint-549 prompts with Marshmallon as the sole target, and stops after both CPU attacks. It does not assert the restriction after Taunt's printed duration.
- CI #1064–#1066 failed the over-broad test assertion that improperly continued expecting Taunt's restriction in later turns. A temporary generated-script `Effect.GlobalEffect()` transformation was explicitly reverted; final HEAD changes only `tests/integration/ocgcore.test.ts`. No production/Lua/CDB/WASM/Core change remains in this round.
- Detailed MUST_ATTACK chronology, test trace, attempt classification and remaining lifecycle cases: `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`. SELECT_SUM trace addendum is in `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`.
- CI artifact `16472326281` (2,602,944 bytes); Diagnostic artifact `16470443825` (2,109 bytes).
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged; no deployment. No GitHub Actions run is currently queued or in progress at the time of this audit.
- Next: test MUST_ATTACK source departure during chain/replay, target departure during pending attack selection, then combined source+attacker departure; search for a genuine natural Core-generated restricted-target RETRY. Keep each fixture isolated and test-only. Do not modify production without a reproducible official-rules mismatch.

---

# لقطة تاريخية للحالة — 11 ديسمبر 2026 (CI #1060 + Diagnostic #95؛ المرجع الحي في PROJECT_SNAPSHOT.md)

**Latest tested HEAD:** `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20` على `audit/engine-quality-roadmap-20261123`؛ CI #1060 وDiagnostic #95 نجحا على SHA نفسه.
**CI #1060:** [Run 48666938091](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938091) — SUCCESS، 24/24. Unit 869/869؛ Integration 174 PASS / 0 FAIL / 1 SKIP من 175؛ Fuzz 100/100؛ CPU 100/100 / 50 mirrored pairs؛ build/browser/local-network/manifest gates PASS.
**MUST_ATTACK triple-effect:** test two Taunts + Staunch Defender PASS. Core exposed three independent permitted target monsters, excluded Saggi decoy, maintained Staunch Battle Phase mandatory attack, both CPU attackers attacked only allowed targets; no rejected responses. Test-only change, no engine/Lua/CDB/WASM/Core production change.
**Diagnostic #95:** [Run 48666938008](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938008) — SUCCESS، 15/15 steps and diagnostic test 1/1. SELECT_SUM remains PARTIAL / NOT_PROVEN overall.
**Fuzz:** 71,639 prompts/responses؛ 0 rejected/unanswered؛ 71,739 snapshots؛ 7,012 Core/projected links؛ 7,247 UID checks؛ 2,948,806 projected checks؛ 0 recorded chain/UID/field mismatch. 28 raw history count differences and 7 sessions without separate CHAIN_END only after terminal WIN remain observations.
**CPU:** 100/100؛ Hard 79–21 vs Normal 21–79؛ average 16.6 turns؛ 50 valid mirrored pairs؛ depth-1 heuristic only.
**Artifacts:** CI #1060 `16466565473`, 1,897,628 bytes, SHA256 `3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263`. Diagnostic #95 `16465990703`, 2,109 bytes, SHA256 `fdeb81adfb687badc6e0675c55a84fa2351dc6d94811addd0f6a69e0c234ce75`.
**Prior attempts:** #1058 failed from wrong adapter CardDef lookup `card.id`; #1059 then exposed untargetable Obelisk in test fixture. Neither demonstrated Core bug. Replaced with `card.def.id` and targetable Goblin Attack Force; #1060 passed.
**Open tasks:** MUST_ATTACK source/target departure through chain/replay and natural Core-generated RETRY; ANNOUNCE_CARD/Terra Firma; 15 message flags; six outside-manifest codes; CDB/Arabic/art; public NAT/TURN; physical Android/WebView; offline/local resources; privacy/performance/release.
**Production delta:** no production/Lua/CDB/WASM/Core change in this round. **Main:** `dea523b07dc69c222358606f8c5887d98094d956` unchanged. **PR #2:** Open / Draft / Not merged. No deployment.


---

## Baseline سابق محفوظ — CI #992 (تاريخي، تجاوزه CI #1004)

**آخر code/test HEAD تم التحقق منه:** 9f4507f5870de254291651bda470bd79f19558c9 على audit/engine-quality-roadmap-20261123؛ تغييرات التوثيق التالية لا تمس الاختبارات أو الإنتاج.
**آخر بوابة جودة كاملة:** [CI #992](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48544708806) — SUCCESS، Job 149145656324، على نفس code/test HEAD.
**إعادة تشخيص SELECT_SUM:** [diagnostic run 27](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48544708815) — SUCCESS على نفس HEAD؛ أعاد بناء Core التشخيصي وشغّل المبارزتين الأصليتين.
**Production source baseline:** 0b239393d34b50bada86b48c74e57d5337d02312؛ لا تغييرات في كود الإنتاج بهذه الجولة.
**Main:** dea523b07dc69c222358606f8c5887d98094d956 دون تغيير.
**PR #2:** Open / Draft / Not merged؛ لا دمج ولا نشر Production.

**CI #992:** Unit 869/869؛ Integration 172 PASS و1 diagnostic test intentionally skipped في البوابة العامة (يُنفذ منفصلاً بنجاح في workflow التشخيص)؛ Fuzz 100/100، 71,639 Prompt/Response، 0 rejected/unanswered، 71,739 snapshots، 7,247 UID checks و2,948,806 projected-card checks بلا mismatch؛ CPU 100/100، Hard 79–21 مقابل Normal 21–79، depth 1؛ build PASS؛ Deck-top 12/12؛ routes 24/24؛ DeckEditor IO 17/17؛ image loader 9/9؛ DeckEditor desktop/mobile PASS؛ local Worker/Relay/WebRTC/PrivateRoom/Lockstep PASS.
**Artifact CI #992:** 16404818802، 2,612,953 bytes، SHA-256 e7475c5c47330674da408afb8b537d931e87d1325e174ff409451c2271872b08.

**SELECT_SUM:** حالتان حقيقيتان Puppet Magic وصلتا إلى Prompt بترتيبين مختلفين لنفس مجموعة الأكواد والقيم. سجل Core precheck وprocessor pre-sort وfinal prompt order متطابق داخل كل حالة؛ لم يظهر inversion داخلي أو mismatch. CPU اختار 4+2 في الطبيعية و3+3 في المعكوسة؛ Adapter تحقق من صحة رد CPU، وLockstep تحقق مستقلاً من الرد، وCore قبله. RETRY الوحيد كان control غير قانوني متعمداً. النتيجة PARTIAL / NOT_PROVEN، لا Bug مثبت ولا إصلاح إنتاجي. أُعيد التشخيص ونجح في run 27. التقرير: AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md.
**MUST_ATTACK:** Staunch Defender target-disappearance يبقى BOUNDED_PASS للحالة المحددة فقط؛ بقية المصادر/replay/natural RETRY مفتوحة.
**الفجوات التالية:** SELECT_SUM mixed-zone/controller/mandatory-group trace؛ ANNOUNCE_CARD/Terra Firma؛ 15 message-handler review flags؛ Fuzz 651/648 provenance؛ CDB/Arabic/art؛ relay trust/security وpublic NAT/TURN؛ Android/WebView؛ offline/local assets؛ privacy/performance.
**تنبيه العدادات:** CI #992 رقم تشغيل GitHub Actions، وليس نقطة تدقيق حوارية مثل #964 أو رقم Phase.

## سجل تاريخي — ما أثبته CI #905

## سجل تاريخي — ما أثبته CI #905

- Unit **867/867**؛ OCGCore/Duel Integration **162/162**؛ self-check: 60 duels، P0 34 wins وP1 26.
- Seeded OCGCore Fuzz **100/100**؛ 71,639 prompt/response؛ 0 rejected/unanswered؛ 7,247 UID checks و2,948,806 projected-card checks بلا mismatch.
- CPU benchmark **100/100**؛ 50 mirrored pairs valid؛ Hard 79 wins مقابل Normal 21، depth 1 فقط.
- Production build PASS؛ Deck-top **12/12**؛ DeckEditor **25/25**؛ card-image loader **9/9**؛ local Worker/Relay/Trystero/PrivateRoom/Lockstep **39/39**.
- Manifest ومصفوفة الرسائل: 3,208 IDs؛ 94 message types و15 review flags. Artifact [16219646877](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48163973086/artifacts/16219646877).
- #904 كان سباق توقيت في assertion إعادة التسمية؛ #905 اجتاز الاختبار بعد انتظار حالة التخزين الفعلية. لا تخفيض للـassertion ولا تغيير منطق rename.

## ما لم يُغلق

- DeckEditor: Delete deck، Import/Export، جميع مسارات التطبيق والأزرار، حفظ/استرجاع كل إعدادات Settings، Android/WebView فعلي، touch soak وlow-memory.
- المحرك: cancelledCpuAttacks same-turn leave/return؛ بقية MUST_ATTACK_MONSTER؛ SELECT_SUM zero/pointer-order؛ exhaustive ANNOUNCE_CARD parity.
- الأمن والبيانات: bad-signature direct test، Trystero/public-relay trust path، فرق 651 raw Fuzz codes مقابل 648 manifest fuzz-observed، CDB/Arabic/art gaps و15 message review flags.
- الخارج: public STUN/TURN/NAT، شبكتان/جهازان فعليان، Cloudflare/D1 production، public Nostr، Discord OAuth، Android/APK، offline cold-start.
- CPU benchmark عمقه 1 فقط ولا يثبت جودة استراتيجية عامة.

## فصل العدادات

نقاط التدقيق الحوارية #800–#1013، Phases 0–100، Git commits/ahead count، وأرقام CI مثل #905 عدادات مختلفة. #800–#904 لا يمكن إعادة بنائها فردياً بالكامل؛ #978 UNRECONSTRUCTED؛ #1013 توثيق handoff وليس اختباراً مستقلاً. CI #905 لا يملأ هذه الفجوات.

الملفات التاريخية أدناه محفوظة كدليل زمني، ولا تتقدم على هذه اللقطة الحالية.

# الحالة المركزية المثبتة — 28 نوفمبر 2026

- **HEAD قبل هذا التحديث الأخير:** `0f49238be5033a44e045401539bd955b2b85cf69` على `audit/engine-quality-roadmap-20261123`. هذا commit توثيقي جديد للحالة.
- **CI #758 على HEAD أعلاه:** run `46127128374`; job `140924100698` انتهى failure مع `steps=[]`، ولا يوجد log قابل للتنزيل. لم يبدأ checkout أو تنفيذ tests وفق بيانات الوظيفة. [CI #758](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46127128374).
- **PR #2:** Open / Draft / Not merged. لا تعديل أو دمج في `main`.
- **Phase 100:** أضيف ICE/RTCPeerConnection instrumentation؛ fresh-room test ينشئ غرفتين مستقلتين ويتحقق من peer identity وReady/Start وLockstep exchange وleave، ومن تطابق seed داخل كل غرفة واختلافه عن seed الغرفة السابقة والغرفة الأخرى. أضيف unit fake-timer coverage لتحذير الاتصال 30s ومصافحة البداية 20s.
- **حدود الإثبات:** لم ينفذ Runner الاختبارات الجديدة؛ لا ICE/worker artifact ناجح تمت مراجعته؛ Rematch timeout 20s غير مختبرة منفصلة؛ لا public NAT/STUN/TURN proof. Phase 100 غير مكتملة.
- **Runner blocker:** #735–#758 تكررت فيها وظائف تنتهي بلا خطوات وسجلات؛ هذا لا يثبت فشل الكود أو نجاحه. لا نستمر في rerun غير محدود ولا نخفف الاختبارات.
- **المراجع:** `NEXT_STEPS.md`, `AUDIT/PROJECT_INVENTORY.md`, `docs/AUDIT_PHASE100_AR.md` و`docs/PHASE_LEDGER_0_100_2026-11-28.md`.
- **الترتيب:** إغلاق Phase100 وCI/artifacts → OCGCore Message Matrix → Core/Projection/Replay → card/data/localization/art → external test integrations → CPU/rulings → Android/offline/performance → release gate.
- **Phase ledger:** فهرس تقارير لا إعادة تنفيذ شاملة؛ فجوات 0–18 و20 و24 و29 و38 غير مثبتة.
- **القيود:** لا دمج R6 أو PR، لا تعديل main، لا Production، لا أسرار حقيقية، لا تخفيف assertions، ولا تغيير قواعد Yu-Gi-Oh! أو ترتيب OCGCore.

---

# الحالة المركزية المثبتة — 28 نوفمبر 2026

- **HEAD قبل مزامنة الحالة النهائية:** `223d041edeea55e1e069b11d0e9aa786611f07bc`. هذا التحديث توثيقي ولا يغير كود اللعبة.
- **فرع العمل:** `audit/engine-quality-roadmap-20261123`. **PR #2:** Open / Draft / Not merged. لا تعديل أو دمج في `main`.
- **Phase 100:** أضيف ICE/RTCPeerConnection telemetry؛ browser fresh-room test ينشئ غرفتين جديدتين، يثبت peer identity وReady/Start وLockstep exchange وleave، ويتحقق من seed متطابق بين طرفي الغرفة ومختلف عن seed الغرفة المنتهية والغرفة الجديدة الأخرى. أضيف unit fake-timer test لمهلة انتظار الاتصال 30s ومهلة المصافحة الابتدائية 20s.
- **حدود الإثبات:** اختبار fake-timer يثبت semantics للمؤقتات وليس النقل الحقيقي. Browser test يستخدم Chromium/Trystero/Worker relay المحلي لكنه لم يعمل على Runner ناجح. Rematch timeout لم تختبر منفصلة. Phase 100 غير مكتملة.
- **CI #753:** run `46127031060` على `400a51d7f9f48dff25c51c4b4ca4c6365e2463f3`; job `140923794534` انتهى failure مع `steps=[]`. التغييرات الأحدث الخاصة بالـseed لم يشغلها CI. CI #749–#752 أيضاً بلا خطوات؛ Runner provisioning blocker متكرر، وليس فشل كود مثبتاً أو نجاحاً.
- **المراجع المركزية:** `NEXT_STEPS.md`, `AUDIT/PROJECT_INVENTORY.md`, `docs/AUDIT_PHASE100_AR.md`. راجع Phase 100 report لتفاصيل commits وحدود الإثبات.
- **الترتيب التالي:** إثبات CI/artifacts على HEAD → OCGCore Message Matrix → Core/Projection/Replay → بيانات/بطاقات/ترجمة/صور → التكاملات الخارجية test-only → CPU/rulings → Android/offline/performance → release gate.
- **Phase Ledger 0–100:** فهرس أدلة وليس إعادة تنفيذ كاملة؛ فجوات 0–18 و20 و24 و29 و38 لا تزال غير مثبتة.
- **قيود ثابتة:** لا merge إلى main، لا دمج R6، لا Production، لا أسرار حقيقية، لا تخفيف اختبارات، ولا تغيير قواعد Yu-Gi-Oh! أو ترتيب OCGCore.

---

# الحالة المركزية المثبتة — 28 نوفمبر 2026

- **HEAD عند آخر مراجعة للحالة:** `a16c39e53ad904641cb384a8258bbb64a47e0917` على `audit/engine-quality-roadmap-20261123`. هذا التحديث توثيقي فقط.
- **PR #2:** Open / Draft / Not merged. base `main`; لا تعديل أو دمج لـ`main`.
- **CI #752:** run `46126984195` على HEAD أعلاه انتهى failure؛ job `140923642802` بلا خطوات (`steps=[]`). لا سجل تنفيذ متاح. بالتالي لم يبدأ checkout/tests وفق الأدلة الظاهرة؛ لا نعتبره نجاحاً أو فشل كود.
- **CI #748** على كود timeout tests commit `df8c2b8ebb10d0ff9cfc3edfb3f61e95ebf520be` ومحاولة rerun أيضاً بلا خطوات. #749–#752 تكررت فيها الوظائف الفاشلة بلا خطوات. Runner provisioning هو العائق المثبت، وليس لدينا log يسمح بتشخيص سبب داخلي أعمق.
- **Phase 100:** ICE/RTCPeerConnection instrumentation، fresh-room isolation browser scenario، وunit fake-timer coverage لحد 30s connection warning و20s initial handshake timeout موجودة. التغييرات test/fixture/docs فقط.
- **Phase 100 غير مكتملة:** لا Runner ناجح نفذ الاختبارات، لا ICE/worker artifact ناجح تمت مراجعته، ولا إثبات public NAT/STUN/TURN. Rematch timeout 20s غير مغطاة منفصلاً.
- **الملفات المركزية:** `NEXT_STEPS.md`, `AUDIT/PROJECT_INVENTORY.md`, `docs/AUDIT_PHASE100_AR.md` تحتوي الترتيب التفصيلي وتفاصيل الاختبارات وحدود الإثبات.
- **بعد إغلاق Phase 100 وCI:** OCGCore Message Matrix → Core/Projection/Replay → بيانات/بطاقات/ترجمة/صور → التكاملات الخارجية test-only → CPU/rulings → Android/offline/performance → release gate.
- **Phase Ledger 0–100:** فهرس تقارير لا إعادة تنفيذ كاملة؛ فجوات 0–18 و20 و24 و29 و38 لا تزال غير مثبتة.
- **القيود:** لا دمج R6 أو PR، لا تعديل main، لا Production، لا أسرار حقيقية، لا تخفيف اختبارات، ولا تغيير قواعد Yu-Gi-Oh! أو ترتيب OCGCore.

---

# الحالة المركزية المثبتة — 28 نوفمبر 2026

- **HEAD قبل هذا التحديث المركزي الأخير:** `7360c41a85d6f3048cd23eeb653c3d05a340f49e`. هذا التحديث يوحد سجل الحالة بعد تغييرات Phase 100 الاختبارية؛ لا يغير كود اللعبة.
- **فرع العمل:** `audit/engine-quality-roadmap-20261123`. **PR #2:** Open / Draft / Not merged. **main:** لم يعدل أو يدمج.
- **Phase 100:** أضيف ICE/RTCPeerConnection telemetry في Chromium؛ اختبار fresh-room browser ينشئ غرفتين مستقلتين بأسماء/رموز مختلفة، ويتحقق من النظير الصحيح وReady/Start وLockstep exchange وleave؛ اختبار مؤقتات unit-level يثبت تحذير انتظار 30s دون إغلاق تلقائي، ومهلة المصافحة الابتدائية 20s عند غياب ACK مع fail/leave/end once.
- **حدود الاختبارات:** مؤقتات unit تستخدم fake timers وfactory مضبوط؛ ليست إثباتاً للنقل الحقيقي. اختبار الغرفتين وICE يستخدم Chromium/Trystero/Worker relay المحلي لكنه لم ينفذ على Runner ناجح بعد. مهلة Rematch 20s لم تختبر منفصلة.
- **CI #748:** run `46126873648` على commit `df8c2b8ebb10d0ff9cfc3edfb3f61e95ebf520be`; job `140923308264` فشل بلا خطوات؛ rerun job `140923421890` أيضاً بلا خطوات. Logs endpoint BlobNotFound. هذا لا يثبت فشل TypeScript/tests أو نجاحها.
- **CI #741–#748:** عدة runs على HEADs متعاقبة انتهت قبل ظهور أي خطوة؛ Runner allocation/provisioning ما زال عائقاً خارج الاختبارات. لا نكرر المحاولات بلا نهاية، ولا نعتبرها نجاحاً.
- **الملفات المركزية المتزامنة:** `NEXT_STEPS.md`, `AUDIT/PROJECT_INVENTORY.md`, `docs/AUDIT_PHASE100_AR.md`. خطة العمل التالية مفصلة في `NEXT_STEPS.md`.
- **الخطوة التالية:** بمجرد توفر Runner، تشغيل CI الكامل على HEAD الحالي وفحص ICE/worker artifacts؛ بعد إثبات ذلك ننتقل إلى OCGCore Message Matrix ثم Core/Projection/Replay. إذا استمر Runner blocker، لا نزعم الإغلاق ولا نغير ترتيب الأولويات من دون تسجيل السبب.
- **مراحل 0–100:** `docs/PHASE_LEDGER_0_100_2026-11-28.md` فهرس تقارير لا إعادة تدقيق كاملة؛ فجوات المراحل 0–18 و20 و24 و29 و38 ما زالت GAP حتى استرجاع الأدلة.
- **قيود:** لا دمج R6 أو PR، لا تعديل main، لا Production، لا أسرار حقيقية، لا تخفيف اختبارات، لا تغيير قواعد Yu-Gi-Oh! أو ترتيب OCGCore.

---

# الحالة المركزية المثبتة — 28 نوفمبر 2026

- **HEAD قبل آخر مزامنة توثيقية:** `4e511360e2bf3cdc73478e33da2f374de91c2450` على `audit/engine-quality-roadmap-20261123`. هذا التحديث نفسه ينشئ commit توثيقياً جديداً؛ لا يغيّر كود اللعبة.
- **PR #2:** Open / Draft / Not merged؛ base `main` عند `dea523b07dc69c222358606f8c5887d98094d956` وفق PR metadata التي فُحصت. لا دمج ولا تعديل لـ`main`.
- **CI #741:** run `46125607569` على HEAD `6ce4341f8fdf9b11e1603e4ffb7afb0fa7c4fcef`; job `140919407404` أنهى failure بلا خطوات (`steps=[]`) وسجل غير موجود (BlobNotFound). لا يثبت فشل الكود أو نجاحه؛ لم نحصل على تنفيذ اختبارات قابل للمراجعة. [رابط التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46125607569).
- **CI #738/#739:** محاولات على commits سابقة انتهت كذلك بلا خطوات؛ rerun #739 لم ينتج سجلاً.
- **Phase 100:** أضيف ICE/RTCPeerConnection instrumentation، وfresh-room isolation scenario بغرفتين مختلفتين، وأسماء مشاركين محددة، Ready/Start وLockstep exchange وleave. التغييرات test/fixture/docs وليست تعديلاً لمنطق الإنتاج. راجع `docs/AUDIT_PHASE100_AR.md`.
- **Phase 100 ما زالت غير مكتملة:** لا تشغيل ناجح للاختبارات الجديدة؛ handshake timeout 20s وconnection waiting timeout 30s غير مثبتين؛ artifact ICE غير متاح من CI ناجح؛ لا إثبات NAT/STUN/TURN عام أو شبكتين فعليتين.
- **الحالة التاريخية:** CI #584/#585/#721 نجح على commits أقدم ونطاقات محددة. لا يعتبر إثباتاً لHEAD الحالي.
- **سجل المراحل 0–100:** `docs/PHASE_LEDGER_0_100_2026-11-28.md` فهرس وجود أدلة وتقارير وليس إعادة تنفيذ لكل مرحلة؛ الفجوات 0–18 و20 و24 و29 و38 تظل غير مثبتة ما لم نسترجع أدلتها.
- **مصدر الخطة والحالة:** `NEXT_STEPS.md` و`AUDIT/PROJECT_INVENTORY.md` تمت مزامنتهما مع هذا التحديث، مع إبقاء السجلات التاريخية أدناه.
- **الترتيب المعتمد:** Phase 100 → CI/artifacts → OCGCore Message Matrix → Core/Projection/Replay → بيانات/ترجمة/صور → تكاملات خارجية test-only → CPU والقواعد/rulings → Android/offline/performance → release gate.
- **القيود:** لا merge إلى `main`، لا نشر Production، لا أسرار حقيقية، لا تخفيف اختبارات أو تغيير قواعد Yu-Gi-Oh!/ترتيب أحداث OCGCore.

---

# الحالة المركزية المثبتة — 28 نوفمبر 2026 / HEAD 6ce4341f8fdf9b11e1603e4ffb7afb0fa7c4fcef

- **HEAD الفعلي لفرع التدقيق:** `6ce4341f8fdf9b11e1603e4ffb7afb0fa7c4fcef` على `audit/engine-quality-roadmap-20261123` (رأس PR #2 وفق بيانات تشغيل GitHub Actions #741).
- **PR #2:** Open / Draft / Not merged؛ base `main` عند `dea523b07dc69c222358606f8c5887d98094d956` وفق بيانات PR الحالية. لا تعديل أو دمج في `main`.
- **CI #741:** run `46125607569` على HEAD أعلاه؛ الوظيفة `140919407404` انتهت failure بلا أي خطوات (`steps=[]`) وسجلها غير متاح (`BlobNotFound`). لا يمكن تصنيفها فشلاً برمجياً أو نجاحاً؛ Runner لم يقدم سجلاً يثبت بدء checkout/tests. راجع [CI #741](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46125607569).
- **CI #738/#739:** على commits `7f9adfb` و`5f700e3`، انتهت الوظائف قبل الخطوات؛ محاولة إعادة تشغيل #739 أيضاً بلا خطوات. تكرار المشكلة موثق.
- **Phase 100:** أضيف instrumentation لحالات ICE/RTCPeerConnection وcandidate pair، واختبار غرفتين جديدتين مستقلتين مع أسماء ورموز مختلفة، ready/start handshake وتبادل Lockstep، وإغلاق صريح للغرف. commits: `2340f061`, `7f9adfb9`, `5f700e39`; تحديث تقرير المرحلة: `6ce4341f`. كل ذلك test/fixture/docs؛ لم يتغير منطق الإنتاج.
- **Phase 100 غير مكتملة:** الاختبارات الجديدة لم تحصل على Runner ناجح؛ لم تُثبت بعد حدود handshake 20s وconnection-wait 30s، ولا ICE artifact ناجح. لا إثبات NAT/STUN/TURN عام أو أجهزة على شبكتين.
- **تعارض السجل عولج في هذه الجولة:** النسخ السابقة من CURRENT_STATE/NEXT_STEPS/PROJECT_INVENTORY كانت تشير إلى HEAD أقدم؛ هذا التحديث يجعلها تشير إلى الرأس أعلاه مع إبقاء السجل التاريخي أدناه.
- **CI ناجح سابقاً:** #584/#585 ونتائج #721 تخص commits أقدم ومحددة النطاق؛ لا تعتبر بوابة CI ناجحة لـHEAD الحالي.
- **القرار:** لا merge، لا production، لا أسرار، لا تغيير قواعد اللعبة. أكمل Phase 100، ثم Message Matrix، Core/Projection/Replay، بيانات البطاقات والترجمة والصور، التكاملات الخارجية في بيئات اختبار مصرح بها، وبعدها CPU/rulings، ثم Android/offline/performance.

---

# تحديث الحالة — 28 نوفمبر 2026 / CI #726 وPhase 100

- **HEAD الحالي:** `4119a23bc1f7611f336716971e6b28ce70bce09a` على `audit/engine-quality-roadmap-20261123`.
- **PR #2:** Draft/Open/Not merged؛ قاعدة PR هي `main`. لم يحدث دمج أو تعديل لـ`main`.
- **CI #726:** أربع محاولات للوظيفة نفسها انتهت قبل تنفيذ أي خطوة. GitHub API أظهر لكل محاولة `runner_id=0`, واسم Runner فارغاً، و`steps=[]`، وزمن تنفيذ 1–2 ثانية. تنزيل السجل يعيد `404 BlobNotFound`. هذا يثبت فشل تخصيص Runner قبل بدء job، وليس فشل كود أو اختبار. لا يوجد إصلاح برمجي لهذا السبب.
- **Phase 100:** أضيف قياس حقيقي لحالات ICE وRTCPeerConnection داخل Chromium إلى `scripts/test-worker-relay.mjs`: connected/completed للطرفين، وclosed للطرف المغادر، مع جمع selected candidate pair عند توفره. التغيير test-only ولم يغير كود الإنتاج.
- **CI على HEAD الحالي:** لا يوجد تشغيل؛ استعلام Actions حسب HEAD أعاد `total_count=0`. لم تتوفر في جلسة GitHub أداة إنشاء workflow_dispatch على HEAD الجديد، لذلك لا أدعي اجتياز الاختبارات أو اكتمال Phase 100.
- **المراجع:** `docs/AUDIT_PHASE100_AR.md` للتفاصيل وحدود الإثبات. لا يثبت الاختبار المحلي NAT/STUN/TURN عاماً أو Cloudflare Production أو same-session reconnect أو انتهاء مهلات 20/30 ثانية.
- **الخطوة التالية:** تشغيل `Engine and Data Quality Gates` يدوياً من GitHub Actions على HEAD الحالي، ثم مراجعة أول خطوة فاشلة/كل النتائج وartifact `worker-relay-integration`. لا تكتمل Phase 100 قبل نجاح القياسات والبوابات.

---

# آخر تحقق مثبت — 27 نوفمبر 2026 بعد CI #585

- **آخر HEAD كود تم اختباره:** `3970eeff470b54dfbdf8b9912396061f39afa480`، ويتضمن اختبار حماية بطاقات `NO_DUEL_DATA` الثماني.
- **[CI #584 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211)** على HEAD الكود أعلاه؛ جميع خطوات workflow الـ16 نجحت.
- **[CI #585 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012936274)** على تحديث التوثيق `44065499a279e44151535bb92e2b40be2cbc5600`؛ جميع الخطوات الـ16 نجحت، ولم يتغير كود اللعبة بين #584 و#585.
- **اختبار NO_DUEL_DATA:** يثبت أن المعرفات الثمانية المحددة تبقى في كتالوج المراجع لكنها تُرفض من Deck المبارزة؛ اجتاز Unit في #584 و#585.
- **Fuzz:** 100/100 مبارزة مكتملة؛ 70,486/70,486 prompt-response؛ 0 rejected/unanswered؛ 70,586 snapshots؛ 2,856,506 projected-card checks؛ 0 field mismatch؛ 7,111 UID MOVE checks و0 mismatch؛ 0 nonterminal open chain sessions؛ 9 terminal WIN preemptions فقط.
- **CPU:** 100 مبارزة؛ Hard 81 فوزاً و19 خسارة، Normal 19 فوزاً و81 خسارة؛ 0 تعادل/رفض. heuristic نفسها بعمق 1، وNormal يضيف ±120 noise؛ ليست قوة استراتيجية عامة.
- **Browser:** 12/12 Chromium Deck-top scenarios، دون page errors؛ markers مزروعة في Projection.
- **Manifest / Matrix:** 3,208 records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only legacy candidates؛ 9 بلا CDB exact؛ 11 Arabic passcode gaps؛ 775 legacy image refs و0 runtime art refs و3 local matches. Matrix 94 message types / 17 review_required.
- ثمانية من التسعة runtime records بلا CDB exact match محظورة عبر `NO_DUEL_DATA`؛ التاسع `Glory of the King's Hand` source-only. لا بيانات أو scripts تخمينية.
- PR #2 ما زال Open/Draft/Not merged؛ لا دمج أو نشر أو تعديل `main`. الخدمات الخارجية، Android، Offline، WebRTC/ICE/TURN، Nostr publish/receive، Discord OAuth وCloudflare Preview/Production/D1 ما زالت غير مثبتة.
- لا يثبت هذا اكتمال سجل 0#–449؛ Git history المتاح يبدأ من root snapshot ولا يتيح إثبات المراحل القديمة غير الموجودة.

# الحالة المثبتة الأحدث — 27 نوفمبر 2026 بعد CI #584

- **HEAD الحالي على فرع التدقيق:** `3970eeff470b54dfbdf8b9912396061f39afa480`؛ PR #2 ما زال Draft ومفتوحاً وغير مدمج.
- **[CI #584 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211):** جميع خطوات الـworkflow الـ16 نجحت على HEAD أعلاه، بما فيها Unit وSelf-check وOCGCore Integration وFuzz وCPU benchmark وProduction build وChromium Browser E2E وManifest وMessage Matrix وArtifact upload.
- **اختبار حماية بيانات البطاقات:** أضيف في `tests/engine/decks.test.ts` اختبار يثبت أن مجموعة `NO_DUEL_DATA` تضم المعرفات الثمانية المتوقعة، وأن كل بطاقة تبقى في كتالوج المراجع لكنها تُرفض في Deck المبارزة. اجتاز Unit في CI #584؛ لم تتغير قواعد اللعب أو بيانات البطاقات.
- **Fuzz gate:** 100/100 مبارزة مكتملة؛ 70,486/70,486 prompt-response؛ صفر استجابة مرفوضة أو غير مجابة؛ 70,586 snapshots؛ 2,856,506 projected cards؛ صفر field-state mismatch؛ 7,111 UID MOVE checks دون mismatch؛ 653 passcodes مرصودة؛ `failures=[]`.
- **Chain lifecycle:** 9 جلسات بلا `CHAIN_END` فقط عند terminal `WIN`؛ صفر جلسات مفتوحة بعد إنهاء غير نهائي. بوابة Fuzz الجديدة تفشل عند أي nonterminal open chain وقد اجتازت CI #582 و#584.
- **CPU benchmark:** 100 مبارزة مزدوجة؛ Hard 81 فوزاً و19 خسارة، Normal 19 فوزاً و81 خسارة، صفر تعادل/رفض. نفس heuristic بعمق 1، مع ضوضاء ±120 في Normal؛ ليست إثباتاً لتفوق استراتيجي عام.
- **Browser E2E:** 12/12 سيناريو Chromium ناجح، بلا page errors؛ Deck-top markers تُزرع في Projection لاختبار الرندر/الإخفاء.
- **Manifest:** 3,208 records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only legacy candidates؛ 9 بلا CDB مطابق؛ 2,537 exact Lua scripts؛ 11 passcode-specific Arabic gaps؛ 775 legacy image refs و0 runtime art refs و3 local matches.
- **تفسير CDB الناقص:** ثمانية من التسعة runtime records بلا CDB exact match موجودة في `NO_DUEL_DATA` ويمنعها Deck validation؛ التاسع `Glory of the King's Hand` source-only وليس runtime card. لا نضيف CDB/Lua/passcodes تخميناً.
- **Message Matrix:** 94 نوعاً؛ 17 review_required. هذه حالات source-reference تحتاج تصنيفاً وليست 17 عيباً مثبتاً.
- **Artifact #584:** [تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211)، artifact ID `15204408523`, SHA-256 `65262915e817f222ac966223c67ba104cffc7662b84696fc8d9682d59a2cfc98`.
- **CI #583** اجتاز أيضاً تحديثات الحالة/التوثيق على commit `36b3c153dcd47c6644d787305581f21ab02c7f2d`.
- `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956`. لا دمج أو نشر أو اتصال بخدمات Production.
- غير مثبت: Android/WebView/APK، Offline cold-start، WebRTC/ICE/TURN بين شبكتين فعليتين، Nostr signed publish/receive، Discord OAuth الحقيقي، Cloudflare Preview/Production/D1 البعيد، وجميع البطاقات/rulings.
- لا يثبت ذلك اكتمال سجل 0#–449؛ Git history المتاح يبدأ من root snapshot ولا يتيح إثبات المراحل القديمة غير الموجودة في الشجرة.

# الحالة المثبتة الأحدث — 27 نوفمبر 2026 بعد CI #582

- **رأس فرع التدقيق:** `7a25a9db43a52bf01ff3ba0eb1b6b05127786006` على `audit/engine-quality-roadmap-20261123`.
- **[CI #582 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754):** جميع خطوات الـworkflow الـ16 نجحت على الرأس أعلاه، بما فيها Unit وSelf-check وOCGCore Integration وFuzz وCPU benchmark وProduction build وChromium Browser E2E وManifest وMessage Matrix ورفع Artifact.
- **Fuzz gate الجديد مُختبر بنجاح:** 100/100 مبارزة مكتملة؛ 70,486/70,486 prompt-response؛ صفر استجابة مرفوضة أو غير مجابة؛ 70,586 snapshots؛ 2,856,506 projected cards؛ صفر field-state mismatch؛ 7,111 UID MOVE checks دون mismatch؛ 653 passcodes مرصودة.
- **Chain lifecycle:** 9 جلسات انتهت دون `CHAIN_END`، وجميعها سبقتها/رافقتها رسالة `WIN` نهائية؛ صفر جلسات مفتوحة بعد إنهاء غير نهائي. بوابة Fuzz الآن تفشل عند أي جلسة غير منتهية بعد إنهاء غير نهائي، وCI #582 أكد نجاحها. لا نفرض `CHAIN_END` اصطناعياً ولا نمسح chain history قبل استهلاك دفعة الرسائل النهائية.
- **CPU benchmark:** 100 مبارزة مزدوجة؛ Hard 81 فوزاً و19 خسارة، Normal 19 فوزاً و81 خسارة، صفر تعادل/رفض. المقارنة بين heuristic نفسها مع ضوضاء ±120 في Normal وعمق 1 فقط؛ ليست إثباتاً لتفوق استراتيجي عام.
- **Browser E2E:** 12/12 سيناريو Chromium ناجح، بلا page errors؛ Deck-top markers تُزرع في Projection لاختبار الرندر/الإخفاء، ولا تغني عن traces حية لكل انتقال Core.
- **Manifest:** 3,208 records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only legacy candidates؛ 9 بلا CDB مطابق؛ 2,537 exact Lua scripts؛ 610 Normal monsters و36 Tokens لا تحتاج سكربتاً منفصلاً؛ 11 passcode-specific Arabic gaps؛ 775 legacy image references و0 runtime art refs و3 local image matches.
- **تفسير CDB الناقص:** ثمانية من التسعة runtime records بلا CDB exact match موجودة في `NO_DUEL_DATA` ويمنعها تحقق Deck من اللعب؛ التاسع `Glory of the King's Hand` سجل source-only غير موجود في runtime catalog. لا نضيف CDB أو Lua أو passcodes تخميناً.
- **Message Matrix:** 94 نوعاً؛ 17 review_required. هذه حالات source-reference تحتاج تصنيفاً وليست 17 عيباً مثبتاً.
- **Artifact #582:** [تحميل/عرض التقارير من CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754)، artifact ID `15203942626`, SHA-256 `7d332ed6cae97de56f3244bed13dcf833ae40b331f213bd03e00e78eaf70807c`.
- PR #2 ما زال Open/Draft/Not merged؛ `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956`. لم يحدث دمج أو نشر أو اتصال بخدمات Production.
- غير مثبت حتى الآن: Android/WebView على جهاز فعلي، WebRTC/ICE/TURN بين شبكتين فعليتين، Nostr signed publish/receive، Discord OAuth حقيقي، Cloudflare Preview/Production/D1 البعيد، Offline cold-start، وجميع بطاقات/rulings.
- لا يثبت CI #582 اكتمال سجل 0#–449؛ Git history المتاح يبدأ من root snapshot ولا يتيح إثبات المراحل القديمة غير الموجودة في الشجرة.

# CURRENT_STATE — Yu-Gi-Oh Game


## الحالة الحالية المثبتة — 2026-11-27 / CI #544

- **HEAD المختبر:** `e30a89fb6393c4fda4597f01b084240abd18b080` على فرع `audit/engine-quality-roadmap-20261123`.
- **[CI #544 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619):** Run ID `45986538619`، جميع خطوات الـworkflow نجحت، وDeploy Preview status = success.
- **Unit:** 855/855؛ **OCGCore/Duel Integration:** 119/119؛ Self-check نجح؛ Production Build نجح؛ Playwright/Chromium Deck-top browser regression نجح 12/12.
- **OCGCore seeded fuzz:** 100/100 مبارزة اكتملت؛ 70,486 prompt و70,486 response، صفر unanswered وzero rejected responses وzero fuzz guard surrender؛ 70,586 field snapshots؛ 6,991/6,991 Core/Projection chain links؛ 7,111 UID move identity checks دون mismatch؛ 2,856,506 projected-card checks دون field-state mismatch؛ 653 بطاقة مرصودة في رسائل/Prompts/لقطات المحرك. بقيت 35 فروق raw chain snapshot counts موثقة، مع صفر chain snapshot mismatches.
- **CPU benchmark الداخلي:** 50 زوجاً صالحاً؛ Hard بدأ أولاً 50 مرة وNormal 50 مرة. النتيجة Hard 81 فوزاً / 19 خسارة / 0 تعادل، وNormal 19 فوزاً / 81 خسارة / 0 تعادل؛ متوسط زمن القرار 0.3246ms و0.2777ms، وp95 1.1149ms و1.1129ms. هذه مقارنة benchmark داخلية ولا تثبت عمق بحث أكبر أو تفوقاً عاماً خارج Decks/Seeds/البيئة المحددة.
- **Browser E2E:** 12/12 في Chromium 1.65.1، Canvas 1440×900، pageErrors=[]، overlayCleared=true. الاختبار يشغل Vite وPhaser الحقيقيين لكنه يزرع Deck-top markers في Projection؛ لا يحل محل trace حي لكل انتقال DECK_TOP.
- **Manifest:** 3,208 unique IDs؛ CDB 3,343 rows؛ Lua 2,683 scripts؛ 3,183 exact CDB passcode matches؛ 16 name-only candidates غير مثبتة؛ 9 missing/unavailable؛ 775 source image references مقابل 3 local image matches و0 runtime art refs؛ 3,190 سجل اسم/نص عربي و11 بطاقة ذات passcode بلا Arabic match. هذه أرقام تغطية وليست دليلاً على صلاحية كل بطاقة/صورة.
- **Message Matrix:** 94 نوعاً، 17 `review_required`؛ تصنيف مراجعة ساكن وليس 17 Bug.
- **Artifact:** [card-coverage-manifest #15192146169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619/artifacts/15192146169)، 855,201 bytes، SHA256 `b12499aa7a489c24e551a6848394b14432db9a4fadb180edbc8aade525175447`.
- **Type cleanup:** `tests/integration/ocgcore-runtime-gaps.test.ts` أصبح يحتوي 0 annotation من نوع `: any` و0 `as any`; جميع Unit/Integration وCI #544 اجتازت بعد التغييرات. التعديلات test-only، ولم تتغير قواعد المبارزة أو ملفات الإنتاج.
- PR #2 لا يزال Open/Draft/Not merged، ورأسه `e30a89f` وقاعدته `main`. لا دمج ولا تعديل main.
- **غير مثبت:** Android/WebView على جهاز فعلي، R6 mobile touch smoke على الفرع الحالي، WebRTC/ICE/TURN بين أجهزة عامة، Nostr signed publish/receive، Discord OAuth الحقيقي، Cloudflare Production/D1 البعيد، جميع البطاقات/rulings، replay/lockstep بين عميلين عامين.
- لا يثبت هذا التشغيل تدقيق commits أو مراحل 0–449 كاملة؛ تاريخ المستودع المتاح يبدأ من root snapshot المذكور في الجرد.
## سجل سابق — الحالة بعد CI #532

- **Code HEAD المختبر:** 41d60622fdd737a4bbdbf50417d103c32e141105.
- **[CI #532 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45973729373):** Unit 854/854، OCGCore/duel integration 119/119، Self-check، seeded prompt/response fuzz، CPU benchmark، Production build، Chromium Deck-top browser regression، Card Manifest (3,208 cards)، OCGCore Message/Prompt Matrix (94 types / 17 review_required) وArtifact upload كلها نجحت.
- إصلاح جديد مثبت: توحيد ثلاث مجموعات معرفات بطاقات قديمة/حديثة حسب OCGCore passcode، مع الحفاظ على IDs القديمة في saved decks، إخفاء duplicate alias من Deck Editor، canonical IDs عند الاستيراد، واحتساب copy limits حسب الهوية الفيزيائية. الاختبارات تغطي alias mapping، deck validation، strictest limit، passcode import، وlive CDB mapping.
- CI #525 فشل في اختبار round-trip واحد فقط (852/853) لأن الاختبار توقع ID قديم حرفياً بعد استيراد passcode؛ لم يكن فشل محرك أو قانونية. صُحح الاختبار للمقارنة بهوية البطاقة canonical مع إبقاء اختبار حفظ IDs القديمة، ثم نجح #526 بالكامل.
- PR #2 ما زال Open/Draft/Not merged، وHEAD الحالي ضمن فرع التدقيق فقط. قاعدة PR هي main؛ لا دمج ولا تعديل لـmain.
- **حدود مهمة:** شجرة Git المتاحة تبدأ من root commit ce20a1e بتاريخ 2026-11-22 بلا parents؛ لا يوجد Git history أقدم في هذا المستودع يمكنه إثبات مراحل المشروع قبل هذا الاستيراد. ملفات المراحل 0–18 أرشيفية، و19–48 فيها فجوات تقارير؛ لذلك لا أدعي أن كل «0–449» أعيدت مراجعته commit-by-commit.
- **ما لم يثبت:** Android فعلي؛ R6 mobile browser smoke على فرعنا الحالي؛ WebRTC/ICE/TURN بين جهازين على الإنترنت؛ Nostr signed publish/receive؛ Discord OAuth حقيقي؛ Cloudflare Preview/Production/D1 بعيد؛ كل بطاقة/ruling؛ replay/lockstep بين عميلين عامين. راجع الجرد المركزي للقائمة التفصيلية.

- أزال commit 61570793078aa04785d513a2975ea2f4fad85c72 10 من أصل 20 as any من OCGCore runtime integration tests. أضيف projectionSetEngineFirst() وprojectionAttachSession() مع runtime guards واختبار سلبي؛ واستخدمت helpers typed الحالية لـupdate/sync. بقيت 10 casts. لا تغييرات production.
- npm أصدر warning غير مانع لـesbuild@0.28.2 install script غير المدرج في allowScripts؛ CI والـbuild نجحا.
- أزال commit 2e26e19bb981747221863bbea25df39ec4849c92 استعمالين من as any باستعمال projectionWrapUpdate typed لمراقبي update. بقيت 8 من أصل 20 casts في ملف Integration؛ لا تغييرات production. CI #530 اجتاز 854/854 Unit و119/119 Integration وكل بوابات workflow.
- npm warning الخاص بـesbuild@0.28.2 install script ما زال غير مانع؛ CI وProduction build نجحا.

- أزال commit 41d60622fdd737a4bbdbf50417d103c32e141105 ثلاثة casts أخرى باستعمال narrowing discriminated unions لـOcgMessage/OcgResponse؛ بقيت 5 `as any` من أصل 20. CI #532 أكد 854/854 Unit و119/119 Integration وكل بوابات workflow. لا تغييرات Production.

سجل تاريخي بتاريخ 2026-11-26: الملخص التالي كان آخر حالة عند CI #484؛ لا يُستخدم بديلاً عن الحالة الحالية المثبتة أعلاه. التفاصيل التاريخية محفوظة في `AUDIT/PROJECT_INVENTORY.md`.


## سجل تاريخي — الحالة بعد CI #484

- أحدث بوابة مكتملة على HEAD الحالي: [CI #484]( https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45879396080 ) — نجاح كامل.
- Fuzz وCPU benchmark وProduction build وBrowser E2E وManifest وMessage Matrix نجحت؛ لا تزال 9 Chain sessions تنتهي عند terminal WIN دون CHAIN_END، كما هو موثق بالقسم 49 من الجرد المركزي.
- أبرز الأعمال المفتوحة: إزالة 301 استخدام `any` المضافة في PR #2؛ مراجعة رسائل CREATE_RELATION/RELEASE_RELATION؛ تحسين static Message Matrix؛ واختبار Chain terminal ordering.
- لا يوجد إثبات Android/WebView أو WebRTC/TURN بين عميلين مستقلين أو Discord OAuth/Cloudflare Production/D1 حي.

## سجل تاريخي — المرحلة 76 / SELECT_SUM عبر The Puppet Magic of Dark Ruler — CI #449

- **الحالة: منفذ ومختبر لسيناريو Runtime محدد.** الاختبار يستخدم The Puppet Magic of Dark Ruler (40703393) وسكربتها الأصلية من حزمة OCGCore المثبتة؛ لا Lua fixture بديل.
- تتبع الاختبار: تفعيل البطاقة، اختيار Summoned Skull (70781052) من المقبرة، ثم Core يرسل SELECT_SUM للمستوى 6 مع Battle Ox L4 وSkelengel L2 واثنين Giant Soldier of Stone L3. يثبت الاختبار أن 4+2 و3+3 صالحان، وأن 4+3 غير صالح، ويرسل استجابة Adapter بفهرسة Core.
- Core يقبل الاستجابة دون RETRY، وتنتهي السلسلة. الأثر المرصود: Battle Ox وSkelengel يُنفيان؛ Summoned Skull يُستدعى من المقبرة؛ الوحشان Giant Soldier غير المختارين يبقيان؛ والبطاقة السحرية تصل إلى المقبرة.
- [CI #449](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904) اكتمل success على [Commit e053947268f4fd0d17645b9262de64fbc5efb4bf](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/e053947268f4fd0d17645b9262de64fbc5efb4bf). نجحت خطوات Unit، Self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Chromium browser regression، card/script/image/Arabic manifest، message/prompt matrix ورفع artifact. سجل الـjob يعرض نجاح اختبار SELECT_SUM نفسه.
- إصلاح الاختبار في هذا الـcommit كان test harness فقط: تجاهل خانات Core الفارغة (null) عند بناء قوائم MZONE/GRAVE/REMOVED من snapshot. لم يتغير Core أو Adapter. CI #448 مرّ فيه اختبار SELECT_SUM ثم فشل assertion لاحق بسبب افتراض أن الخانات خالية من null؛ لا يُنسب ذلك إلى خلل قواعد.
- Artifact CI #449: [15110219845](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904/artifacts/15110219845)، الحجم 855,208 bytes.
- **حدود الإثبات:** يغطي هذا سيناريو واحداً من SELECT_SUM عبر البطاقة الأصلية، ومجموعة بعينها من المستويات. لا يثبت كل استخدامات SELECT_SUM أو كل قواعد المجموع/المواد. P1-01/P1-02 الأوسع يظلان جزئيين.
- لا تغيير إنتاجي أو Core/Adapter أو CPU policy. PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ أساس PR هو main عند dea523b07dc69c222358606f8c5887d98094d956.
- التفاصيل: docs/AUDIT_PHASE76_AR.md.

## المرحلة 75 — ANNOUNCE_NUMBER عبر Wall of Revealing Light الأصلية — CI #444

- **الحالة: منفذ ومختبر لسيناريو محدد.** أُضيف اختبار Integration واحد في tests/integration/ocgcore-runtime-gaps.test.ts. البطاقة Wall of Revealing Light (17078030) موجودة في CDB المثبتة، ويستخدم الاختبار سكربتها الأصلية من Bundle، دون Lua fixture.
- Core أصدر ANNOUNCE_NUMBER بخيارات 1000–8000 للاعب 0. اختيار 2000 ولّد response value=1 (فهرس صفري)، وليس 2000. قبِل Core الرد دون RETRY وأصدر HINT_NUMBER بالقيمة 2000.
- الأثر بعد الحل: تكلفة LP المدفوعة 2000؛ LP اللاعب انخفض 8000→6000، وبقي الخصم 8000.
- [CI #444](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785) على [Commit 8e54880ea92d180d1ed5eb64158a79072fe661ee](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/8e54880ea92d180d1ed5eb64158a79072fe661ee) نجح بالكامل: Unit 841/841؛ Self-check 60/60 (P0=34، P1=26، تعادل=0)؛ Integration 116/116؛ Fuzz 100/100؛ 70,486/70,486 رد Prompt مقبول، صفر rejected/unanswered؛ 70,586 snapshots؛ 6,991/6,991 Core/Projection active links؛ 35 raw-history differences معروفة و0 chain mismatch؛ 7,111 UID checks دون mismatch؛ 2,856,506 projected-card checks دون field mismatch؛ CPU benchmark 100/100؛ Build وChromium E2E وManifest وMatrix وArtifact upload نجحت.
- CPU داخلي: Hard 81/19 (avg 0.3189 ms، p95 1.0999 ms)؛ Normal 19/81 (avg 0.2704 ms، p95 1.0973 ms). لا يثبت ذلك تفوقاً خارجياً أو بحثاً أعمق.
- Browser E2E: 12/12 في Chromium، Canvas 1440×900، pageErrors=[]؛ التطبيق Vite/Phaser حقيقي لكن Deck-top markers مزروعة في Projection.
- Manifest 3,208 IDs فريدة؛ CDB 3,343 rows؛ Lua 2,683 scripts؛ 3,183 exact passcode، 16 name-only، 9 missing/unavailable. Matrix 94/17؛ 17 تصنيف review_required وليست 17 Bug.
- [Artifact 15109080551](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785/artifacts/15109080551) — 855,187 bytes.
- فشل CI #443 لأن المرشح الأول Side Effects? (30922149) لم يكن له صف في CDB، فتوقف الاختبار عند التهيئة قبل Core. استُبدل بـWall of Revealing Light بعد إثبات وجود صف CDB والسكربت الرسمي؛ لم يكن ذلك خللاً في Core أو Adapter.
- **حدود الإثبات:** هذه حالة واحدة لاستخدام ANNOUNCE_NUMBER واختيار 2000. لا تثبت كل القيم أو كل البطاقات التي تستدعي Duel.AnnounceNumber. P1-01/P1-02 الأوسع يظلان جزئيين.
- لا تغيير إنتاجي أو Adapter/Core/Wrapper أو CPU policy؛ Test-only. PR #2 يبقى Draft ومفتوحاً وغير مدمج؛ main ثابت على dea523b07dc69c222358606f8c5887d98094d956.
- التفاصيل: docs/AUDIT_PHASE75_AR.md.

## المرحلة 74 — ANNOUNCE_RACE مع The Regulation of Tribe الأصلية — CI #438

- **الحالة: منفذ ومختبر** لسيناريو إعلان Dragon بواسطة البطاقة الأصلية The Regulation of Tribe (Passcode 296499؛ السكربت `c296499.lua`). اختبار Unit السابق بقي كما هو؛ أُضيف Integration واحد في `tests/integration/ocgcore-runtime-gaps.test.ts` يشغّل Core/WASM وBundle وLua الأصليين.
- Core أصدر `ANNOUNCE_RACE` للاعب 1 مع `count=1` وrace mask يحتوي Dragon. Adapter أعاد `ANNOUNCE_RACE` مع `races: [DRAGON]`؛ Core قبل الرد دون `RETRY` وأصدر `HINT_RACE` بقيمة Dragon.
- تحقق الأثر بعد الحل: في `SELECT_BATTLECMD` لم يُعرض Blue-Eyes White Dragon (Dragon) للهجوم، وبقي Battle Ox (Beast-Warrior) قانونياً. قائمة إجراءات اللاعب احتوت Battle Ox فقط.
- [CI #438](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350) على Commit `ed5cd15555ee0eb22b00ac5c368a90300bee623b` نجح بالكامل: Unit **841/841**؛ Self-check **60/60** (P0=34، P1=26، تعادل=0)؛ Integration **115/115**؛ Fuzz **100/100**، و**70,486/70,486** Prompt responses، صفر rejected/unanswered؛ **70,586** snapshots، **6,991/6,991** active chain links، **7,111** UID checks و**2,856,506** projection checks، صفر UID/field/chain mismatch؛ CPU **100/100** بلا تعادل؛ Build وBrowser E2E وManifest وMatrix وArtifact upload نجحت.
- CPU benchmark داخلي: Hard **81/19** وNormal **19/81**؛ متوسط القرار **0.3366/0.2894 ms** وp95 **1.1355/1.1329 ms**. لا يُستنتج منه تفوق خارجي أو عمق بحث أكبر.
- Card Manifest: **3,208** records فريدة؛ OCGCore bundle **3,343 CDB rows** و**2,683 Lua scripts**. Message Matrix بقيت **94/17**؛ 17 هي `review_required` وليست Bugs.
- Artifact [15102460825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350/artifacts/15102460825) — **855,219 bytes**.
- لا تغيير في كود الإنتاج أو Core/Wrapper/Parser/Adapter أو CPU policy؛ التغيير في اختبار التكامل فقط. CI #437 أُلغي قبل تشغيل الاختبارات عند وصول تصحيح driver، ولا يُسجل كفشل اختبار.
- **حدود الإثبات:** يغطي هذا الاختبار البطاقة الأصلية وإعلان race واحد (Dragon) بكمية واحدة، ثم أثر منع الهجوم لهذا النوع على وحشين محددين. لا يثبت كل race masks أو counts متعددة أو كل استعمالات `Duel.AnnounceRace`. P1-01/P1-02 الأوسع يظلان جزئيين.
- التقرير التفصيلي: `docs/AUDIT_PHASE74_AR.md`. PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` لم يتغير عن `dea523b07dc69c222358606f8c5887d98094d956`.

## تحقق سابق — SELECT_COUNTER / المرحلة 73 — CI #427 (26 نوفمبر 2026 UTC)

- Unit **841/841**؛ OCGCore Integration **114/114**؛ CI #427 كامل ناجح.
- Armor Exe (7180418) سببت `SELECT_COUNTER` الحقيقي مع مصدرين Magical Marionette (8034697). Adapter أعاد `counters: [1,0]`، Core قبل الرد دون `RETRY`، والعدادات النهائية `[0,1]`.
- لا تغيير إنتاجي. تفاصيل الاختبار وحدوده في `docs/AUDIT_PHASE73_AR.md`؛ P1-01/P1-02 الأوسع يبقيان جزئيين.


- [CI #423 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) على Commit `2604b365a98a21c6546ecc3b0559be9dea82d557`. نجحت كل الخطوات: Node 24، npm ci، تجهيز OCGCore المثبت، Unit، Self-check، Integration، Fuzz، CPU Benchmark، Production Build، Chromium Browser E2E، Manifest، Message Matrix وArtifact upload.
- **P1-01 — تغطية Runtime محددة لـSELECT_DISFIELD:** Ground Collapse الأصلية (90502999) تُشغّل `Duel.SelectDisableField` على OCGCore المثبت. الاختبار يمر بالترتيب الحقيقي `SELECT_PLACE` لوضع Spell ثم `SELECT_DISFIELD` لاختيار MZONE1/P0 وMZONE3/P1، ويرد بنوع `SELECT_DISFIELD` وثلاثيات صحيحة. Core أصدر `FIELD_DISABLED` بالقناع الدقيق `(1<<1)|(1<<(16+3))`، وAdapter `disabledZones` يطابقه، دون `RETRY`.
- Unit **841/841**؛ Self-check **60/60** مبارزة (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **113/113**. Regression Ground Collapse ناجح.
- Fuzz **100/100**؛ **70,486/70,486** رد Prompt مقبول؛ صفر rejected/unanswered/guard surrender. **70,586** snapshots؛ Core/Projection active links **6,991/6,991**؛ **35** فروق raw-history مفهومة حتى `CHAIN_END`؛ **7,111** UID checks؛ **2,856,506** projected-card checks؛ صفر UID/field/chain mismatch.
- CPU benchmark **100/100** بلا تعادل: Hard **81/19** بمتوسط **0.3351 ms** وp95 **1.1361 ms**؛ Normal **19/81** بمتوسط **0.2882 ms** وp95 **1.1339 ms**. Benchmark داخلي لا يثبت بحثاً أعمق أو تفوقاً خارجياً.
- Production Build وChromium Browser E2E وManifest وMatrix نجحت. Browser **12/12**، Canvas **1440×900**، `overlayCleared=true` و`pageErrors=[]`. Manifest **3,208** بطاقة؛ Matrix **94/17** (17 مراجعة تصنيف، لا 17 Bug). Artifact [15090623620](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718/artifacts/15090623620) — **855,189 bytes**.
- **حد النطاق:** إثبات `SELECT_DISFIELD` خاص بـGround Collapse واختيار Monster Zones من المتحكمين. لم تُغطَّ بعد كل أشكال تعطيل SZONE/Pendulum/`all_field` أو كل البطاقات التي تستخدم API؛ ولا يُغلق P1-01 أو P1-02 بالكامل.
- PR #2 بقي Draft ومفتوحاً وغير مدمج؛ `main` لم يتغير عن `dea523b07dc69c222358606f8c5887d98094d956`.


## تحقق سابق — SELECT_DISFIELD / المرحلة 72 — CI #423

- [CI #423 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) على Commit `2604b365a98a21c6546ecc3b0559be9dea82d557`. نجحت خطوات Node 24 وnpm ci وPrepare OCGCore وUnit وSelf-check وIntegration وFuzz وCPU benchmark وBuild وChromium E2E وManifest وMatrix وArtifact upload.
- Ground Collapse الأصلية (90502999) تنفذ `Duel.SelectDisableField`. Core طلب `SELECT_PLACE` أولاً لوضع Spell في SZONE0، ثم `SELECT_DISFIELD` لاختيار P0 MZONE sequence 1 وP1 MZONE sequence 3. Adapter أعاد الثلاثيات الصحيحة؛ Core أصدر `FIELD_DISABLED` بالقناع `(1<<1)|(1<<(16+3)))، دون `RETRY`.
- Unit **841/841**؛ Self-check **60/60** (P0=34، P1=26، تعادل=0)؛ Integration **113/113**.
- Fuzz **100/100**؛ **70,486/70,486** Prompt responses؛ صفر rejected/unanswered؛ 70,586 snapshots؛ 6,991 Core/Projection active links؛ 35 raw-history differences مفهومة حتى `CHAIN_END`؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ صفر UID/field/chain mismatch.
- CPU benchmark **100/100** بلا تعادل: Hard 81/19 avg 0.3351ms p95 1.1361ms؛ Normal 19/81 avg 0.2882ms p95 1.1339ms. Browser **12/12**؛ Manifest 3,208؛ Matrix 94/17. Artifact [15090623620](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718/artifacts/15090623620) — 855,189 bytes.
- حدود الإثبات: السيناريو يغطي MZONE من المتحكمين عبر Ground Collapse فقط؛ لا يغطي SZONE/Pendulum/`all_field` أو كل استخدامات API. P1-01/P1-02 يبقيان جزئيين.

## تحقق سابق — CI #419 / المرحلة 71

- [CI #419 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599) على Commit `6a8cdd98be933c41c17570c2abc98aab31a3bcdc`. نجحت جميع خطوات Job: Node 24، تثبيت نظيف، إعداد OCGCore المثبت، Unit، Self-check، Integration، Fuzz، CPU Benchmark، Production Build، تثبيت Chromium، Browser E2E، Manifest، Message Matrix وArtifact upload.
- **P1-02c مغلق:** Browser/Phaser E2E في Chromium/Playwright 1.65.1، التطبيق الفعلي عبر Vite، شاشة Title ثم Setup ثم DuelScene حقيقية؛ **12/12** Assertions ناجحة، Canvas **1440×900**، `overlayCleared=true` و`pageErrors=[]`. صورة الشاشة والتقرير داخل Artifact [15088980640](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599/artifacts/15088980640).
- حالات المتصفح: الإخفاء الابتدائي؛ كشف أعلى Deck فقط بعد reversal؛ بقاء المجاورات غير المعلنة backs؛ count=3 قبل/بعد إزالة البطاقات العليا؛ الكشف الفردي خارج top؛ إخفاء الهوية بعد دخول اليد؛ إبطال الكشف بعد shuffle؛ إظهار الإعلان العام للمشاهد ومنع reveal-all من تسريب غير المعلن.
- **حد الإثبات:** المتصفح يزرع Projection markers بعد بدء التطبيق الحقيقي؛ لا يدّعي إنشاء رسائل Core الحية لكل انتقال. Writers/Payload/الترتيب تبقى مثبتة باختبارات OCGCore Integration (CI #399/#414)؛ Browser E2E يثبت العرض والخصوصية في Phaser.
- Unit/Self-check/Integration/Fuzz/Benchmark/Build/Manifest/Matrix: جميعها نجحت في CI #419. Fuzz 100/100، 70,486/70,486 Prompt، 70,586 snapshots، 7,111 UID checks، 2,856,506 projected cards، صفر UID/field/chain mismatch؛ 35 raw-history differences مفهومة حتى CHAIN_END.
- CPU benchmark: Hard 81/19، Normal 19/81، 100 مباراة بلا تعادل؛ مقياس داخلي للسياسات الحالية وليس مقارنة خارجية أو عمق بحث.
- Manifest **3,208** بطاقة؛ Matrix **94/17** (17 مراجعة تصنيف وليست 17 Bug). Artifact مضغوط **855,213 bytes**.
- القيود: Chromium Desktop على 1440×900 فقط؛ لا Android/WebView أو PSS/RSS/FPS/حرارة أو APK نهائي.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` لم يتغير عن `dea523b07dc69c222358606f8c5887d98094d956`.

## تحقق سابق — CI #414 (26 نوفمبر 2026 UTC)

- [CI #414 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571) على الفرع `audit/engine-quality-roadmap-20261123` وCommit `699ea4e487770609a875567214e96cc69ec0b80f`: Unit **840/840**، Self-check **60/60**، OCGCore Integration **112/112**، Fuzz **100/100** مبارزة و**70,486/70,486** رد Prompt مقبول، CPU Benchmark **100/100**؛ Production Build وManifest وMessage Matrix وArtifact upload نجحت.
- Fuzz: **70,586** field/chain snapshot checks؛ Core **6,991** unresolved links مقابل Projection **6,991** active links؛ **0** chain mismatch. **35** raw-history differences متوقعة بسبب الاحتفاظ بروابط `CHAIN_SOLVED` حتى `CHAIN_END`. UID MOVE checks **7,111**، projected-card checks **2,856,506**، وصفر UID أو field-state mismatch.
- Prompt/Fuzz: **70,486/70,486** رد مقبول؛ صفر rejected، صفر unanswered، وصفر fuzz-guard surrender. ظهرت **74** لقطة LP سالبة لأغراض التشخيص؛ لم تنتج mismatch بعد التفسير signed 32-bit والتطبيع المقصود.
- CPU Benchmark: **100/100** مبارزة مكتملة، صفر تعادل. Hard **81 فوزاً/19 خسارة**، متوسط القرار **0.3256ms** وp95 **1.119ms**؛ Normal **19 فوزاً/81 خسارة**، متوسط القرار **0.2795ms** وp95 **1.1173ms**. هذه أرقام داخلية لا تثبت تفوقاً خارجياً أو بحثاً أعمق.
- Card Manifest: **3,208** بطاقة؛ الحزمة المثبتة في هذه الجولة **3,343** CDB rows و**2,683** Lua scripts؛ تفاصيل التطابق اللغوي/CDB/Lua في Artifact ولا تستنتج منها صحة كل تأثير.
- OCGCore Message Matrix: **94** نوعاً، منها **17** تحتاج Handler review؛ هذا تصنيف مراجعة وليس 17 Bug مثبتة.
- Artifact: [card-coverage-manifest — 15087542204](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571/artifacts/15087542204) — **283,595 bytes**.
- تحذيرات غير مانعة: Vite JSON import في `vite.config.ts` دون import attributes، وبعض chunks تتجاوز 500 kB؛ وGitHub Actions أجبر بعض actions على Node 24 مع تحذير Node 20 deprecation. لم تمنع أي بوابة من النجاح.

## P1-01 — إثبات Runtime لـSELECT_DISFIELD

- **منفذ ومختبر لسيناريو محدد:** Ground Collapse الأصلية Passcode `90502999` تنفذ `Duel.SelectDisableField(tp, 2, LOCATION_MZONE, LOCATION_MZONE, 0)` على Core المثبت.
- يثبت Integration أن Core يطلب `SELECT_PLACE` أولاً لاختيار موضع البطاقة، ثم `SELECT_DISFIELD` للاختيار المنفصل. يختار P0 MZONE sequence 1 وP1 MZONE sequence 3.
- رد Adapter من نوع `SELECT_DISFIELD` يحمل player/location/sequence الصحيح لكل منطقة؛ Core يقبل الرد دون `RETRY` ويصدر `FIELD_DISABLED` بالقناع `(1<<1)|(1<<(16+3))`، ويطابقه إسقاط `disabledZones`.
- Unit **841/841** وIntegration **113/113** في CI #423؛ التفاصيل في [تقرير المرحلة 72](docs/AUDIT_PHASE72_AR.md).
- **القيد:** لا يثبت هذا كل أشكال `Duel.SelectDisableField` (SZONE/Pendulum/`all_field`) أو جميع البطاقات التي تستخدم API. P1-01 يظل جزئياً لبقية Prompts وEffects.

## P1-02a — Runtime contract لـDECK_TOP

- اختبار Convulsion of Nature الأصلي المثبت يشغل Core عبر Main Phase prompt حقيقي؛ Core يصدر `REVERSE_DECK` ثم رسالتَي `DECK_TOP`، واحدة لكل لاعب.
- `player` و`code` يطابقان Deck owner والبطاقة العليا الفعلية في إعداد الاختبار، و`count=0`. يبقى `position=FACEDOWN_DEFENSE` رغم إعلان الهوية بسبب reversal.
- #399 أصلح افتراض Deck size ثابتاً 20 بمقارنة Snapshot قبل/بعد reversal؛ لا Bug Core مثبت. التفاصيل في [المرحلة 69](docs/AUDIT_PHASE69_AR.md).

## P1-02b — Deck-top projection/display

- **منفذ ومختبر:** Adapter يربط `DECK_TOP.count` بالـplaceholder الفيزيائي الموجود عند الإزاحة `deck.length - 1 - count`، ويحتفظ بهوية البطاقة المعلنة وحدها دون تخمين هويات بقية Deck.
- **منفذ ومختبر:** `REVERSE_DECK` يعكس placeholder order للاعبين، ويمحو الكشف الناتج عن reversal السابق مع حفظ كشف البطاقة الفردية face-up. `DRAW` و`MOVE` و`REMOVE_CARDS` و`SHUFFLE_DECK` تبطل الهوية القديمة عند مغادرة البطاقة أو فقدان موضعها المعروف.
- **منفذ ومختبر:** `DuelScene` يظهر الوجه المعلن فقط؛ البطاقات الأخرى تظل مخفية. كشف البطاقة العام يظهر للطرفين وللمشاهد، ويظل Deck غير المعلن مخفياً.
- Unit **840/840** وIntegration **112/112** ضمن CI #414؛ يتضمن الاختبار count=3 قبل ثلاث رسائل MOVE، و`ReverseInDeck()` دون reversal، وDRAW/SHUFFLE، وإبطال الكشف، وفحص استمرار placeholder count وعدم كشف غير المعلن.
- **إثبات العرض في المتصفح:** أُغلق في المرحلة 71 / CI #419؛ 12/12 assertions وScreenshot حي من Phaser، على Chromium 1440×900. لا يعني ذلك اختبار Android/WebView أو كل أبعاد الشاشات.

## خلاصة P1-02

- LP snapshot/projection: مقارنة signed 32-bit مع clamp المقصود؛ لا mismatch في Fuzz #423.
- Chain active-link count: Core وProjection متطابقان في 70,586 Snapshot؛ 35 raw-history differences مفهومة ومفصولة عن mismatch.
- انتقالات MZONE→HAND→MZONE (#288)، وMZONE→REMOVED face-down→MZONE (#294)، وEquip/control transfer (#305) لها تغطيتها السابقة؛ لا تكررها.
- DECK_TOP Runtime contract وprojection/display وBrowser/Phaser visual E2E: **منفذة ومختبرة** في المراحل 69–71. تبقى بقية حقول Snapshot/الرسائل/الانتقالات خارج نطاق Deck-top مفتوحة.

## الخطوة التالية

**Deck-top P1-02a/b/c مكتمل** في المراحل 69–71، و**SELECT_DISFIELD على Ground Collapse مكتمل** في المرحلة 72، و**SELECT_COUNTER عبر Armor Exe مكتمل** في المرحلة 73 كسيناريو Runtime محدد. لا تُعَد هذه الاختبارات. المهمة التالية: اختيار Prompt/انتقال آخر من Message Matrix مع مسار أصلي قابل للوصول، وإثبات فجوة قبل إضافة Regression.

P1-01/P1-02 الأوسع ما زالا جزئيين؛ Matrix 94/17 تصنيف مراجعة وليس عدداً للأخطاء. لا تضف Handlers تخمينية. Android/WebView والأداء على جهاز 2 GB مسار مستقل وغير منجز.

## حالة المستودع

- Branch: `audit/engine-quality-roadmap-20261123`; Commit الكود/الاختبارات الذي اجتاز CI #423: `2604b365a98a21c6546ecc3b0559be9dea82d557`.
- PR #2 Draft ومفتوح وغير مدمج.
- `main` ثابت على `dea523b07dc69c222358606f8c5887d98094d956`.
- في المرحلة 72 لم يتغير OCGCore Core أو Wrapper أو Parser أو Adapter أو production behavior؛ التغييرات في اختبارات Unit/Integration فقط.

## سجل تحقق سابق — CI #387 (25 نوفمبر 2026 UTC)

- [CI #387 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45639309230)، المحاولة 1، على الفرع `audit/engine-quality-roadmap-20261123` والـCommit `16ce3ef4e1723f88dc2c57d4d756adb60634996b`. كل خطوات Job نجحت: Node 24، تثبيت الاعتماديات، تجهيز OCGCore المثبت، Unit، Self-check، OCGCore Integration، Fuzz، CPU Benchmark، Production Build، Card/Script/Image/Arabic Manifest، OCGCore Message/Prompt Matrix ورفع Artifact.
- Unit **838/838**؛ Self-check **60/60** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **108/108**.
- Fuzz: **100/100** مبارزة مكتملة؛ **70,486/70,486** رد Prompt مقبول؛ صفر ردود مرفوضة أو غير مجابة، وصفر اختلافات حالة ملعب. سُجلت **74** لقطة LP سالبة لأغراض التشخيص، و**9** جلسات Chain بلا `CHAIN_END` بعد فوز نهائي فقط؛ صفر بعد إنهاء غير نهائي. هذه مؤشرات تشخيصية وليست إثباتًا مستقلًا على خلل LP أو تعليق.
- CPU Benchmark: **100/100** مبارزة مكتملة، بلا فشل أو ردود مرفوضة. Hard: **81 فوزًا/19 خسارة**، متوسط القرار **0.3197ms** وp95 **1.1021ms**؛ Normal: **19 فوزًا/81 خسارة**، متوسط القرار **0.2734ms** وp95 **1.1006ms**. هذه أرقام داخلية للإعدادين الحاليين وليست مقارنة خارجية أو إثباتًا لعمق بحث أوسع.
- آخر تغيير قبل هذا التحقق كان توثيقياً فقط: تصحيح ترويسة `NEXT_STEPS.md`. لم يتغير سلوك اللعبة أو Core/Adapter/Parser. CI #387 لا يثبت إغلاق Mixed Triggers بالإنتاجية؛ اجتماع Mandatory وOptional من الطرفين في سكربتات أصلية ضمن نافذة واحدة ما زال غير متحقق منه.
- OCGCore Message Matrix: **94** نوعًا، منها **17** تحتاج مراجعة Handler؛ هذا تصنيف مراجعة وليس عدد Bugs مثبتة.
- Artifact [card-coverage-manifest](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45639309230/artifacts/15034952533) — **282,108 bytes**.
- PR #2 ما زال Draft ومفتوحًا وغير مدمج؛ `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.

## سجل تحقق سابق — CI #340 / المرحلة 64 (24 نوفمبر 2026 UTC)

- [CI #340 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072) على Commit الكود `608c7a1a596eab3b5adcc0e0fda5e1ec741f3379`، على فرع `audit/engine-quality-roadmap-20261123`. جميع خطوات Job على Node 24 نجحت: تثبيت نظيف، إعداد OCGCore المثبّت، Unit، Self-check، OCGCore Integration، Fuzz، CPU Benchmark، Production Build، Card Manifest، OCGCore Message Matrix ورفع Artifact.
- Unit **837/837**؛ Self-check **60 مبارزة** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **103/103**.
- Regression Time Wizard: ثبت أولاً أن Core يعرض البطاقة في `SELECT_IDLECMD` باستخدام Passcode الصحيح **71625222**، وأن CPU يفعّلها في موقف منخفض القيمة (Time Wizard + Blue-Eyes مقابل Battle Ox). السياسة الجديدة تحفظ التأثير هناك. اختبار OCGCore ثانٍ يثبت أن CPU يستخدمها في موقف تكون فيه قوة خصومه أعلى بوضوح من كلفة المخاطرة. كلا الاختبارين نجحا في Integration.
- Fuzz: **100/100** مبارزة مكتملة؛ **70,784** field snapshots؛ **2,882,568** projected-card checks؛ **7,141** UID MOVE identity checks؛ **70,684/70,684** Prompt/response؛ صفر UID mismatch وfield-state mismatch وrejected responses وunanswered prompts وfuzz-guard surrender. سجل التقرير **71** snapshot بقيم LP سالبة لأغراض التشخيص، و**9** chain sessions لم يظهر لها `CHAIN_END` بعد فوز نهائي فقط؛ **0** جلسات مفتوحة بعد إنهاء غير نهائي.
- CPU Benchmark: **50/50** زوجاً صالحاً (100 مبارزة مكتملة، صفر تعادل)؛ Hard **80 فوزاً/20 خسارة**، متوسط القرار **0.3350ms** وp95 **1.1333ms**؛ Normal **20 فوزاً/80 خسارة**، متوسط القرار **0.2899ms** وp95 **1.1306ms**. هذه أرقام Benchmark داخلي للإعدادين الحاليين، ولا تثبت بحثاً أعمق أو تفوقاً خارجياً.
- Production build نجح. ظهرت تحذيرات Vite غير المانعة حول استيراد `package.json` دون import attributes وحجم بعض chunks الأكبر من 500 kB.
- Card Manifest: **3,208** معرفاً فريداً، منها **3,201** ذات Passcode؛ **3,183** تطابق CDB دقيق، و16 مطابقة اسم غير محسومة، و9 سجلات بلا CDB متاح؛ **2,537** سكربت Lua مطابقاً مباشرة، و11 Passcode بلا ترجمة عربية. الجرد يوضح أن المطابقة لا تثبت وحدها صحة السلوك أو جلب الصور.
- OCGCore Message Matrix بقيت **94** نوعاً، منها **17** `review_required`; هذا تصنيف للمراجعة وليس 17 Bug مثبتاً. لا Handler جديد ولا تغيير Parser.
- Artifact [14971721659](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072/artifacts/14971721659) — **282,147 bytes**.
- [تقرير المرحلة 64](docs/AUDIT_PHASE64_AR.md) يوثق Regression وقرار السياسة وحدود الاستنتاج وتتابع CI.
- التغييرات الإنتاجية محصورة في `src/ocgcore/cpuPolicy.ts` و`src/ocgcore/duel.ts`، مع Unit/Integration coverage في `tests/engine/cpuPolicy.test.ts` و`tests/integration/ocgcore.test.ts`. لا تعديل في Core أو Adapter أو Parser أو card scripts/rules.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.

## سجل تحقق سابق — Run #326 / المرحلة 63 (24 نوفمبر 2026 UTC)

- [Run #326 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806) على Commit الكود `7bf4669faa33dddc1e25471335a1fbe0e40a00ad`. جميع خطوات CI على Node 24 نجحت: npm ci، إعداد OCGCore المثبت، Unit، Self-check، OCGCore Integration، Fuzz، CPU Benchmark، Production Build، Card Manifest، OCGCore Message Matrix ورفع Artifact.
- Unit **836/836**؛ Self-check **60 مبارزة مكتملة** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **101/101**.
- Fuzz: **100/100** مبارزة مكتملة؛ **71,019** field snapshots؛ **2,902,362** projected-card checks؛ **7,173** UID MOVE identity checks؛ صفر UID mismatch وصفر field-state mismatch؛ **70,919/70,919** Prompt/response؛ صفر rejected responses، وصفر unanswered prompts، وصفر fuzz-guard surrender. رُصدت 71 لقطة LP سالبة تشخيصياً؛ لم تنتج اختلاف حالة في البوابة. تسع chain sessions لم تصدر CHAIN_END إلا بعد فوز نهائي؛ صفر جلسات بلا نهاية بعد إنهاء غير نهائي.
- CPU benchmark: **50/50** زوجاً صالحاً (100 مبارزة مكتملة، صفر تعادل)؛ Hard **79 فوزاً/21 خسارة**، متوسط القرار **0.3328ms** وp95 **1.1305ms**؛ Normal **21 فوزاً/79 خسارة**، متوسط القرار **0.2884ms** وp95 **1.1294ms**. هذا Benchmark داخلي لإعدادَي CPU الحاليين، وليس مقارنة خارجية ولا يثبت بحثاً أعمق.
- Production build نجح؛ Card Manifest **3,208** بطاقة؛ Message Matrix **94** نوعاً / **17** `review_required`. Artifact [14966207975](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806/artifacts/14966207975) — **282,207 bytes**.
- [تقرير المرحلة 63](docs/AUDIT_PHASE63_AR.md): أثبت Prompt `SELECT_UNSELECT_CARD` أن Core يسمح بالتأكيد بعد أربع مواد مع بقاء خامسة قانونية؛ CPU كان يرسل `index:null`. Regression الأحمر سبق السياسة، ثم أثبت الاختبار النهائي اختيار `index:0` للخامسة واستخدام المواد الخمس فعلياً في Chimeratech Overdragon.
- السياسة Deck-specific: Power Bond + Chimeratech Overdragon فقط؛ تختار المادة الإضافية عندما تفتح هجمة على وحش خصم إضافي، ويظل LP بعد ضرر Power Bond المتوقع فوق حد الأمان 1000. تعرّف أيضاً حالة هدف Fusion الوحيد الذي يحسمه Core ضمنياً. أضيفت Unit coverage وRegression Integration.
- التغيير في `src/ocgcore/cpuPolicy.ts` و`src/ocgcore/duel.ts` واختبارات `tests/engine/cpuPolicy.test.ts` و`tests/integration/ocgcore.test.ts`. لا تغيير في Core أو Adapter أو Parser أو card scripts/rules. لا تعميم على Fusion Decks الأخرى.
- Matrix بقيت **94/17**؛ لا Handler جديد ولا تعديل Parser. PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.

## سجل تحقق سابق — Run 45462890345 (24 نوفمبر 2026)

- [Run 45462890345 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345) على Commit `8583585e4742c6be2195ff78df1640cfb3642628`. نجحت جميع مراحل CI على Node 24: تثبيت lockfile، إعداد OCGCore المثبت، Unit، Self-check، Integration، Fuzz، CPU benchmark، Production build، Manifest، Message Matrix ورفع Artifact.
- Unit **835/835**؛ Self-check **60 مبارزة مكتملة** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **100/100**.
- Fuzz: **100/100** مبارزة مكتملة؛ **69,538** Field snapshots؛ **2,789,295** مقارنة بطاقة/موضع؛ **7,002** UID MOVE checks؛ صفر اختلاف UID وصفر اختلاف حالة ملعب؛ **69,438/69,438** Prompt/response؛ صفر رد مرفوض وصفر Prompt بلا إجابة وصفر Fuzz guard surrender.
- CPU benchmark: **50/50** زوجاً صالحاً (100 مبارزة مكتملة)؛ Hard **79 فوزاً/21 خسارة**، متوسط القرار **0.3247ms** وp95 **1.1131ms**؛ Normal **21 فوزاً/79 خسارة**، متوسط القرار **0.2807ms**. هذا اختبار داخلي لسياسات المشروع وليس مقارنة خارجية؛ Hard وNormal ما زالا على heuristic من طبقة واحدة، ولا يعني التحسين أن Hard يجري بحثاً أعمق.
- Production build نجح؛ Card Manifest **3,208** معرفاً فريداً؛ Message Matrix **94** نوعاً / **17** `review_required`. Artifact [14954506381](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345/artifacts/14954506381) — **281,992 bytes**.
- [تقرير المرحلة 62](docs/AUDIT_PHASE62_AR.md): كشف تتبع OCGCore الخام أن CPU كان يختار أول Fusion Monster في SELECT_CARD، أي Chimeratech Overdragon، دون مقارنة قيمة الأهداف. التغيير يقيّم ضغط الهجوم المتوقع، ويتعامل مع Power Bond ×2 والهجوم المزدوج وATK المتغير المرتبط بعدد المواد؛ في الحالة المثبتة اختار Cyber Twin Dragon بدلاً من Chimeratech Overdragon.
- Regression حقيقي على Deck زين وOCGCore/WASM: Power Bond يُفعّل مرة واحدة؛ Fusion Target هو Cyber Twin Dragon؛ المواد الفعلية Cyber Dragon ×2؛ Cyberdark Edge لا يظهر ضمن مواد Fusion أو GY؛ Power Bond ينتقل إلى GY بعد الحل؛ صفر ردود مرفوضة. أضيف اختبار وحدة مستقل لتقييم درجات Fusion.
- التغيير الإنتاجي محدود في `src/ocgcore/cpuPolicy.ts` و`src/ocgcore/duel.ts` مع تغطية في `tests/engine/cpuPolicy.test.ts` و`tests/integration/ocgcore.test.ts`. لا تغيير في Core أو Adapter أو Parser أو قواعد البطاقات.
- Matrix بقيت **94/17**؛ لم يُضف Handler تخميني. بقيت تحذيرات البناء غير المانعة المعروفة إن ظهرت في Vite.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.

## سجل تحقق سابق — Run 45451988071 (24 نوفمبر 2026)

- [Run 45451988071 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071) على Commit الكود `cf5401bfb9e67eef21121fca379db39fadc6a551`. نجحت جميع خطوات Job على Node 24، بما فيها تثبيت lockfile وتجهيز OCGCore المثبت.
- Unit **834/834**؛ Self-check **60 مبارزة مكتملة** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **98/98**.
- Fuzz: **100/100** مبارزة مكتملة؛ **70,729** Field snapshots؛ **2,867,898** مقارنة بطاقة/موضع؛ **7,112** UID MOVE checks؛ صفر اختلاف UID وصفر اختلاف Projection/حالة ملعب؛ **70,629/70,629** Prompt/response؛ صفر rejected وصفر unanswered.
- CPU benchmark: **50/50** زوجاً صالحاً (100 مبارزة مكتملة)، 30 Hard sweeps و20 split؛ Hard 80 فوزاً/20 خسارة، متوسط القرار 0.3328ms وp95=1.1309ms؛ Normal 20 فوزاً/80 خسارة، متوسط القرار 0.2890ms وp95=1.1302ms. هذه مقارنة داخلية لإعدادَي CPU الحاليين، لا تقيس منافسة خارجية أو عمق بحث أكبر.
- Production build نجح؛ Card Manifest **3,208**؛ Message Matrix **94** نوعاً / **17** `review_required`. Artifact [14947008801](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071/artifacts/14947008801) — **282,106 bytes**.
- اختبار جديد مستقل يثبت مزج تسعة Trigger Effects مع عكس صاحب الدور إلى P1: ترتيب المجموعات P1 Mandatory ثم P0 Mandatory ثم P1 Optional ثم P0 Optional، يتبعها Quick Effect من Battle Ox التابع لـP1. P1 يستلم `NEW_TURN` حقيقياً قبل Dark Hole.
- ترتيب المتحكمين لكل روابط السلسلة الإحدى عشرة مطابق؛ `CHAINED` يطابق `CHAINING`، والحل `[1,10,9,8,7,6,5,4,3,2,1]`، و`CHAIN_NEGATED=[9]` على UFO Turtle وحده، و0 RETRY و2 `CHAIN_END`. Snapshots تحفظ Trigger cards في مناطق مالكيها وBattle Ox في MZONE لدى P1.
- اختبار P0 السابق ما زال موجوداً. اختبار P1 أضاف 279 سطراً إلى `tests/integration/ocgcore-runtime-gaps.test.ts` فقط؛ لا تغيير Core أو Adapter أو سلوك اللعبة. Lua fixtures تختبر Runtime الحقيقي ولا تدعي تمثيل نصوص البطاقات المطبوعة.
- Matrix بقيت **94/17**؛ لم يُضف Handler تخميني. تمت مراجعة Parser المثبت وتوثيق شكل Payload والفصل بين وجود Parser branch وبين وجود Writer/رسالة Runtime.
- بقي تحذيرا Vite غير المانعين: JSON import بلا import attributes وchunks أكبر من 500 kB. لم تفشل أي بوابة.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` لم يتغير.

## سجل تحقق سابق — Run 45446276622 (24 نوفمبر 2026)

- [Run 45446276622 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622) على HEAD 2f9a62f9620988b68fd05dfc787365d9e7a039c9؛ جميع خطوات Job الجودة نجحت على Node 24، بما فيها npm ci وتهيئة بيانات OCGCore المثبتة.
- Unit **834/834**؛ Self-check **60 مبارزة مكتملة** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **97/97**.
- Fuzz: **100/100** مبارزة مكتملة؛ **70,729** Field snapshots؛ **2,867,898** مقارنة بطاقة/موضع؛ **7,112** UID MOVE checks؛ صفر اختلاف UID وصفر اختلاف حالة ملعب؛ **70,629/70,629** Prompt/response، و0 rejected و0 unanswered.
- CPU benchmark: **50/50** زوجاً صالحاً (100 مبارزة مكتملة)، 30 Hard sweeps و20 split؛ Hard 80 فوزاً و20 خسارة، Normal 20 فوزاً و80 خسارة. هذا Benchmark داخلي لإعدادَي CPU الحاليين وليس مقارنة خارجية أو دليلاً على عمق بحث أكبر.
- Production build وCard Manifest وMessage Matrix نجحت؛ manifest **3,208** بطاقة، والمصفوفة **94** نوعاً / **17** review_required.
- Artifact: [14943904770](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622/artifacts/14943904770) — **282,116 bytes**.
- [CI #294](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45445356195): اختبار مستقل لبطاقة مستهدفة تُنفى مقلوبة ثم تعود إلى MZONE قبل حل رابط أقدم؛ يثبت الإخفاء في REMOVED، وملكية البطاقة في Core snapshot، وبقاء UID عبر MOVE، وانتهاء علاقة Book القديمة. استُبدلت سكربتات Book of Moon وCompulsory في الاختبار بـLua fixtures؛ لا يُنسب إليه إثبات سكربتاتهما الأصلية.
- [CI #295](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622) و[CI #298](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071): مزج تسعة Trigger links عبر مجموعات SEGOC الأربع مع Quick Effect، وعكس أولوية المقاعد. الاختبارات تستخدم Lua fixtures لقياس ترتيب Core ورسائل Prompt/Response.
- الاختبار الثاني يثبت ترتيب المجموعات P0 mandatory → P1 mandatory → P0 optional → P1 optional، وتسعة Trigger links ثم Battle Ox Quick Effect؛ CHAINED aligned مع كل CHAINING، والحل [1,10,9,8,7,6,5,4,3,2,1]، وCHAIN_NEGATED=[9] على UFO Turtle، و0 RETRY، و2 CHAIN_END.
- كلا الاختبارين يستخدم Lua fixtures لاختبار سلوك Core/Parser/Adapter الفعلي، ولا يدعي تمثيل النص المطبوع للبطاقات المعدلة. الـCommit الأخير Test-only: غيّر tests/integration/ocgcore-runtime-gaps.test.ts فقط (+271 سطراً)، دون تغيير Core أو Adapter أو قواعد اللعبة.
- تحذيرات البناء بقيت غير مانعة: JSON import في Vite بلا import attributes، وتحذير chunks أكبر من 500 kB. لم تفشل أي بوابة.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ main لم يتغير.

## سجل تحقق سابق — CI #288

- [Run 45436233885 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885) على Commit `c0d09b22545cfe4b9e580c87fa5175fdcbde7687`.
- Unit **834/834**؛ Self-check **60/60**؛ OCGCore Integration **95/95**؛ Fuzz **100/100** مبارزة مكتملة؛ CPU benchmark **50/50** زوجاً صالحاً.
- Fuzz: **70,729** Field snapshots؛ **2,867,898** مقارنة بطاقة/موضع؛ **7,112** فحص UID عبر MOVE واضح، **0** اختلاف UID و**0** اختلاف Projection/حالة ملعب.
- Prompts/responses: **70,629/70,629**؛ **0** رد مرفوض و**0** Prompt بلا إجابة؛ **100/100** مبارزة مكتملة و**0** فشل.
- Production build وCard Manifest وMessage Matrix نجحت؛ manifest **3,208** بطاقة، والمصفوفة **94** نوعاً / **17** `review_required`.
- Artifact: [14942395412](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885/artifacts/14942395412) — **282,106 bytes**.
- الاختبار الجديد مستقل ويثبت: Pot of Greed ثم Book of Moon ثم Compulsory Evacuation Device؛ Compulsory ينقل Battle Ox من MZONE إلى اليد ثم يعيده بـSpecial Summon إلى MZONE خلال السلسلة ذاتها؛ عند حل Book تكون `IsRelateToEffect` القديمة false، فلا يقلب الوحش، بينما يبقى UID نفسه وتُثبت رسائل MOVE بالترتيب وحدث الاستدعاء وSnapshots.
- اختبار العودة يستخدم Lua fixtures مخصصة لاستجواب علاقة Core؛ لا يدعي أن التأثيرات المعدّلة تمثل النص المطبوع للبطاقتين. لم يتغير Core أو Adapter.
- CI #283 السابق ما زال يحفظ اختبار Quick Effectين المتقاطعين بعد Optional SEGOC، وCI #281 يثبت رسالتي `AI_NAME/SHOW_HINT` Debug-only. Integration ارتفع من 94 إلى 95 لأن الاختبار الجديد أضيف دون حذف السيناريوهات السابقة.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج. `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.


## Runtime evidence — خروج الهدف وعودته قبل حل السلسلة — CI #288

- Commit: `c0d09b22545cfe4b9e580c87fa5175fdcbde7687`.
- السلسلة: `Pot of Greed → Book of Moon → Compulsory Evacuation Device`; الحل `[3,2,1]`.
- في رابط Compulsory: يثبت `IsRelateToEffect` صحة العلاقة قبل الحركة، ثم `Duel.SendtoHand` ينقل Battle Ox من MZONE إلى HAND، و`Duel.SpecialSummon` يعيده إلى MZONE خلال حل الرابط نفسه.
- عند حل Book: `IsRelateToEffect` للعلاقة القديمة أصبح false؛ HINT sentinel 98103 صدر بعد MOVE العودة وقبل `CHAIN_SOLVED` للرابط 2، ولم يصدر sentinel 98104 الذي يعني تطبيق Book.
- Battle Ox عاد مكشوفاً في MZONE وبنفس UID الفيزيائي؛ MOVE order MZONE→HAND ثم HAND→MZONE، وAdapter أرسل summon event، وSnapshots/UID audit نجحت، ولا rejected responses.
- تُحقن Lua fixtures مخصصة لاختبار قواعد علاقة Core والانتقالات؛ لا تدعي تمثيل النصوص المطبوعة للبطاقات، ولم يتغير Core أو Adapter.
- CI #288 Integration **95/95**، مع إبقاء جميع الاختبارات السابقة؛ Unit 834/834، Self-check 60/60، Fuzz 100/100، CPU 50/50، build/manifest/matrix ناجحة. المصفوفة ثابتة: 94/17.
- Fuzz: 70,729 snapshots؛ 2,867,898 comparisons؛ 7,112 UID MOVE checks، صفر mismatch؛ 70,629 prompts/responses، صفر rejected/unanswered.
- Artifact [14942395412](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885/artifacts/14942395412) — 282,106 bytes.
## المستودع والفرع
- المستودع: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- آخر Commit كود اجتاز CI الكامل: `c0d09b22545cfe4b9e580c87fa5175fdcbde7687` عبر CI #288.
- CI #259 يثبت Quick Effect ثانياً عابراً للمتحكمين؛ CI #265 يثبت Quick Effect ضد Optional Trigger؛ CI #283 يجمع Optional SEGOC مع Quick Effectين متقاطعين بكلفتين مستقلتين؛ CI #288 يثبت خروج الهدف ثم عودته مع بقاء UID وانتهاء علاقة السلسلة القديمة؛ CI #277 يثبت `MISSED_EFFECT` وحارس خصوصية اليد؛ CI #281 يثبت `AI_NAME/SHOW_HINT`.
- Commit `c0d09b2` يضيف اختبار Runtime مستقلاً لخروج الهدف من MZONE إلى اليد ثم عودته إلى MZONE قبل حل رابط Book، مع بقاء UID وفشل `IsRelateToEffect` القديم؛ لا تغيير Core أو Adapter. اختبارات CI #265 و#283 و#281 محفوظة.
- PR #2 مفتوح بوضع Draft وغير مدمج إلى `main`.
- لم تُجرَ أي تغييرات على `main` ولم يُدمج PR.

## Runtime evidence — Optional SEGOC مع Quick Effectين متقاطعين — CI #283

- Commit: `c85cb070b57e71a1f7fb97d4847ba1fab60a4058`.
- بعد سلسلة Dark Hole المستقلة، يرتب Core Mandatory Sangan/Witch ثم Optional UFO Turtle/Mystic Tomato؛ بعدها Battle Ox لدى P1 يفعّل Quick Effect بكلفة 500 LP، ويرد Kuriboh لدى P0 بكلفة 300 LP وينفي تفعيل Battle Ox.
- ترتيب الروابط: `Dark Hole → Sangan → Witch → UFO Turtle → Mystic Tomato → Battle Ox → Kuriboh`; المتحكمون `[1,0,0,1,0,1,0]`.
- `CHAIN_SOLVED=[1,6,5,4,3,2,1]`; `CHAIN_NEGATED=[5]`. Mystic Tomato يحل لأن Kuriboh ألغى Battle Ox قبل أن ينفذ إبطاله؛ الكلفتان تظهران بالترتيب P1=500 ثم P0=300.
- Snapshots عند كل `session.advance()` تحفظ وجود كل Trigger card مرة واحدة في MZONE أو Graveyard، وبقاء Battle Ox وKuriboh على الملعب.
- الاختبار الجديد مستقل عن اختبار CI #265 الأصلي، وكلاهما ناجح في Integration **94/94**. يستخدم Lua fixtures لاختبار Core chain/priority/cost/negation؛ لا يدعي أن هذه تأثيرات البطاقات المطبوعة.
- CI #283: Unit 834/834؛ Self-check 60/60؛ Integration 94/94؛ Fuzz 100/100؛ CPU 50/50؛ build وmanifest وmatrix ناجحة؛ manifest 3,208 وmatrix 94/17.
- Fuzz: 70,729 snapshots، 2,867,898 card/position comparisons، 7,112 UID MOVE checks، صفر UID/field mismatch، 70,629 prompts/responses، صفر unanswered/rejected.
- Artifact [14940655167](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45432581539/artifacts/14940655167) — 282,128 bytes.

## التحقق السابق للكود — CI #277 (سجل تاريخي)
- [Run 45425389761 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761).
- Commit المختبر: `f266d99844c8da565c13c8d12a47b502fafc9801` (اختبار `MISSED_EFFECT` مع Trigger مؤجل وخصوصية يد الخصم).
- CI #277: Unit 834/834؛ Self-check 60/60؛ OCGCore Integration **92/92**؛ Fuzz 100/100؛ Production build وManifest وMatrix نجحت.
- Unit: **834/834**.
- Self-check: **60/60**.
- OCGCore Integration: **92/92**.
- Fuzz: **100/100** مبارزة مكتملة، 0 غير مكتملة.
- Production build: نجاح؛ بقي تحذير Vite بشأن JSON import دون import attributes وتحذيرات حجم chunks، ولم تمنع البناء.

## Fuzz — تطابق الحالة والهوية — CI #277
- 70,729 لقطة ملعب.
- 2,867,898 مقارنة بطاقة/موضع.
- 7,112 فحص UID عبر انتقالات MOVE واضحة؛ 0 اختلاف.
- 0 اختلاف Projection.
- 70,629 Prompt و70,629 رد؛ 0 رد مرفوض و0 Prompt بلا إجابة.
- 0 Fuzz Guard surrender.
- 11,520 حدث سلسلة؛ 2,308 تفعيل روابط؛ 2,267 جلسة سلسلة بدأت؛ 2,259 أصدرت `CHAIN_END`.
- الجلسات الثماني المتبقية انتهت جميعها بفوز نهائي من Core؛ 0 جلسات غير نهائية معلقة.
- 71 لقطة LP سالبة رُصدت في المقياس التشخيصي؛ لم تُنتج إخفاقاً أو اختلاف حالة في بوابة Fuzz. لا تُفسر وحدها كعيب دون فحص سياق كل لقطة.

## CPU benchmark — CI #277
- Hard: 80 فوزاً، 20 خسارة، 0 تعادل؛ متوسط القرار 0.3209ms، p50=0.0199ms، p95=1.1112ms، p99=1.1447ms.
- Normal: 20 فوزاً، 80 خسارة، 0 تعادل؛ متوسط القرار 0.2769ms، p50=0.0192ms، p95=1.1106ms، p99=1.1422ms.
- 50 زوجاً صالحاً، Hard بدأ أولاً في 50 وNormal في 50؛ 30 Hard sweep و20 split و0 Normal sweep.
- هذه مقارنة داخلية بين إعدادَي CPU الحاليين؛ Hard وNormal يشتركان في Heuristic من خطوة واحدة. لا تثبت بحثاً أعمق أو تفوقاً على Bots خارجية أو أداء Android.

## Card manifest وMatrix — CI #277
- Card manifest: **3,208** معرف بطاقة فريد.
- OCGCore message matrix: **94** نوعاً؛ **17** تتطلب مراجعة Handler.
- Artifact: [14935003830](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761/artifacts/14935003830)، الحجم 282,088 bytes.
- قائمة الـ17 الحالية: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.
`CHAINED` و`HAND_RES` لهما Runtime assertions على Payload والترتيب من CI #195. مسارا `CARD_SELECTED` (Lua وAttack Processor) مثبتان في CI #203 و#237. `RANDOM_SELECTED` يثبت recipient وموقع Set دون Passcode في CI #209؛ و`PLAYER_HINT` مثبت في CI #225؛ و`MATCH_KILL` في CI #232. CI #239 يثبت عكس أولوية SEGOC؛ CI #241 يثبت Quick Effect ضد Trigger واحد؛ CI #246 يثبت Quick Effect ينتقي رابطاً محدداً من عدة Trigger links للاعب واحد؛ وCI #251 يثبت Triggerين من متحكمين مختلفين في السلسلة نفسها، مع إبطال Trigger الخصم فقط. CI #256 يضيف Quick Effect بكلفة مركبة Discard ثم PAY_LPCOST=1000؛ CI #259 يضيف Quick Effect ثانياً من المتحكم المقابل يرد على Battle Ox ويدفع 500 LP؛ CI #265 يثبت Quick Effect يرد على Mystic Tomato optional Trigger بعد ترتيب SEGOC؛ CI #277 يثبت `MISSED_EFFECT` عند `Duel.BreakEffect` مع بقاء Dandylion المؤجل ومنع كشف Witch في يد الخصم. Matrix تبقى 17 لأن الفحص الساكن يقيس مراجع Adapter لا تغطية السلوك.
- العدد 17 ليس 17 Bug مثبتاً.

## إصدار Core الفعلي داخل WASM
- Lockfile يثبت `ocgcore-wasm@0.1.6`.
- Wrapper: `n1xx1/ocgcore-wasm` commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Gitlink `cpp/ygo` داخل شجرة الحزمة: `edo9300/ygopro-core` commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- المرجع السابق `1e3bcfd...` متقدم بخمسة Commits؛ المقارنة لم تظهر تغيير Writers الرسائل المدققة، وتم التحقق مباشرة من Writers في Gitlink المطابق للحزمة.
- تفاصيل الرسائل والمواضع الدقيقة في `docs/OCG_MESSAGE_AUDIT_AR.md`.

## أدلة Runtime للمحرك
1. `SORT_CHAIN`: رسالة Runtime فعلية عند تزامن تأثيري `EFFECT_ATTACK_COST`، مع اختيار ترتيب قانوني والتحقق من Marker التنفيذ.
2. سلسلة متعددة الروابط تشمل Quick-Play وDiscard وتكاليف LP وإبطال تفعيلين، مع الحل العكسي الصحيح.
3. Sangan وWitch of the Black Forest وDandylion تتزامن بعد تدمير واحد؛ يعرض Core التأثيرات الثلاثة في اختيار إجباري ثم تتحول إلى روابط.
4. Damage Step: Honest وShrink وRush Recklessly عبر سكربتات Core/Lua.
5. Snatch Steal: نقل سيطرة Battle Ox ثم إعادته بعد تدمير Equip، مع بقاء UID ومراجعة علاقة Equip.
6. Book of Moon + Compulsory Evacuation Device: يغادر الهدف MZONE قبل حل Book، ويثبت الحل العكسي وعدم تطبيق التأثير على هدف خرج من الملعب.
7. `Duel.SwapSequence`: تبادل موضعي Blue-Eyes وBattle Ox مع استمرار UID الفيزيائي وعلاقة Equip الصحيحة، ثم تدمير Equip دون فقد UID.
8. `ANNOUNCE_ATTRIB`: Earthshaker Lua الحقيقي يصدر Prompt ويقبل إجابة الطرفين.
9. `ROCK_PAPER_SCISSORS`: Transmission Gear يصل إلى Prompt داخل Damage Step في WASM الحقيقي؛ CI #195 يثبت كذلك `HAND_RES` لكل جولة، tuple اللاعبين، والقيم 1–3 مع تكرار التعادل.
10. `CHAINED`: CI #195 يثبت Payload `chain_size` ومطابقته لترتيب `CHAINING` في سلسلة خمس روابط.
11. `CARD_SELECTED`: CI #203 يثبت مسار Lua `Duel.HintSelection`، وCI #237 يثبت مسار Attack Processor/Patrician؛ كلاهما يعيد locations فقط بلا Passcodes. الرسالة إشارة عرض عابرة ولا تغير حالة الملعب؛ قرار التمييز البصري المؤقت منفصل عن مزامنة الحالة.
12. `RANDOM_SELECTED`: CI #209 يثبت `Group.RandomSelect`، recipient=1، موقع Set عشوائي واحد مع موضع مقلوب ودون Passcode.
13. علامات الاستدعاء: Core يصدر `SUMMONING` قبل حسم نجاح Normal Summon، ولا يصدر `SUMMONED` عند إبطال الاستدعاء. يصدر `SUMMONED` بعد النجاح. Adapter الآن يؤخر حدث UI والسجل حتى علامة النجاح، ويلغي المحاولة المعلقة عند خروج البطاقة من MZONE.
14. `PLAYER_HINT`: CI #225 يثبت أربع رسائل ADD/REMOVE للاعبين 0 و1، مع وصف 64-bit ثابت وترتيب صحيح أثناء حل السلسلة.
15. `MATCH_KILL`: CI #232 يثبت رسالة واحدة بعد DAMAGE المباشر القاتل وقبل WIN، مع Passcode المهاجم.
16. التداخل متعدد الروابط من جهة لاعب واحد: CI #246 يثبت `Raigeki → Sangan → Witch of the Black Forest → Battle Ox`، و`CHAIN_NEGATED` على Witch link 2 فقط، وكلفة 1000 LP.
17. التداخل العابر للاعبين بTrigger واحد لكل جهة: CI #251 يثبت `Dark Hole → Witch → Sangan → Battle Ox`؛ `triggering_controller=[1,1,0,1]` و`CHAIN_NEGATED=[2]` على Trigger الخصم.
18. مجموعتا Mandatory Triggers من متحكمين مختلفين: CI #253 يثبت `Dark Hole → Witch → UFO Turtle → Shining Angel → Sangan → Battle Ox`؛ ترتيب Prompt المجموعتين P1 ثم P0، والاختيار Witch ثم Shining Angel، ثم auto-chain للباقي. `triggering_controller=[1,1,1,0,0,1]`، `CHAIN_NEGATED=[4]` على Sangan، كلفة 1000 LP.
19. كلفة Quick Effect مركبة: CI #256 يثبت Prompt Discard للاعب 1، وانتقال Blue-Eyes إلى مقبرة P1 ككلفة، ثم دفع 1000 LP، ثم إبطال Trigger Sangan link 4 فقط؛ ترتيب MOVE قبل PAY_LPCOST وقبول جميع الردود دون RETRY.
20. Quick Effect ثانٍ عابر للاعبين: CI #259 يثبت Kuriboh لدى P0 يرد على Quick Effect Battle Ox لدى P1 بكلفة 500 LP ويبطل تفعيله وحده؛ Battle Ox دفع 1000 LP، وتستمر Trigger effects الأخرى بالحل. Integration 90/90.
21. Quick Effect ضد Optional Trigger: CI #265 يثبت `Dark Hole → Sangan → Witch → UFO Turtle → Mystic Tomato → Battle Ox`؛ ترتيب الفئات Mandatory opponent ثم Optional turn player ثم Optional opponent. Battle Ox يدفع 500 LP ويبطل Mystic Tomato link 4 فقط؛ Sangan وWitch وUFO Turtle تحل. Integration 91/91.
22. `MISSED_EFFECT`: CI #277 يثبت رسالتين لTrigger غير مؤجل (Sangan في GY وWitch في يد الخصم) بعد `Duel.BreakEffect`؛ يظهر في Duel Log اسم Sangan العام فقط، وتُسقط هوية Witch إلى `Face-down card`، بينما Dandylion ذي `EFFECT_FLAG_DELAY` يُعرض عبر `SELECT_EFFECTYN` ثم `CHAINING` ويحل. Integration 92/92.

## إصلاح علامات Summon في Adapter
- مصدر Core المطابق لحزمة WASM: `edo9300/ygopro-core` commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef` (ضمن `ocgcore-wasm@0.1.6`).
- `operations.cpp`: `MSG_SUMMONING` عند السطر 2239 يسبق نافذة إبطال الاستدعاء، بينما `MSG_SUMMONED` عند 2309 يصدر بعد النجاح. النمط نفسه في Flip وSpecial Summon. هذه المواضع متحققة في Gitlink Core المطابق للحزمة `baa3881...`.
- كان Adapter يسجل `SUMMONING` كأنه استدعاء ناجح، فيمكن أن يصدر UI event وسجل نجاح لاستدعاء تم إبطاله.
- أضيف `pendingSummons` مع إكمال الحدث فقط عند `SUMMONED` أو `SPSUMMONED` أو `FLIPSUMMONED`. تزال المحاولة المعلقة إذا غادرت البطاقة MZONE أو أزيلت، أو عاد Flip Summon إلى وضع مقلوب.
- بقي عداد `summonAttempts` مستقلاً حتى لا تتغير مفاتيح نوافذ استجابة CPU عند فشل محاولة الاستدعاء.
- اختبار Runtime يثبت حالتي الإبطال والنجاح، واختبار Projection يهيئ الحالة الجديدة. CI #190: 834/834 Unit و78/78 Integration.

## تحسينات تحميل صور البطاقات على الأجهزة منخفضة الذاكرة — منفذة مصدرياً، غير مختبرة على هاتف

- src/ui/cardTextureCache.ts: عند deviceMemory <= 2 تُستخدم طلبات متوازية بحد **2** وميزانية **12 MiB** للصور غير المثبتة؛ الفئتان المتوسطة/العالية تستخدمان 3/6 طلبات و32/64 MiB. الـvisible Phaser images تُبقي texture مثبتة؛ لذلك قد يتجاوز الإجمالي حد cache مؤقتاً بعدد الصور المعروضة.
- src/ui/cardLoader.ts: طلب صور الوجه عند الحاجة، dedup للطلبات الجارية، وتحرير pin عندما تصبح البطاقة مخفية أو تُدمّر صورة Phaser؛ لا يتم prefetch لكامل وجهي الدكتين.
- BootScene يحمّل صور المبارزين النشطين فقط. توجد Unit tests في tests/engine/cardTextureCache.test.ts.
- **قيد:** عند غياب navigator.deviceMemory يعتمد fallback على hardwareConcurrency؛ جهاز بثماني أنوية قد يأخذ سياسة Medium. يجب قياس توفر/دقة deviceMemory على Chrome Android المستهدف.
- لا توجد قياسات PSS/RSS أو JS heap أو FPS أو حرارة على جهاز 2 GB. خطة القياس ومعيار القبول في docs/ANDROID_PERFORMANCE_PLAN_AR.md، ولا يجوز اعتبار حد 12 MiB سقفاً مطلقاً للصور الظاهرة المثبتة.

## ما لا يزال مفتوحاً
- Matrix الحالية تسجل 94 نوعاً و17 `review_required`؛ 10 لها Writers في Core و7 لا يظهر لها Writer في المصدر المثبت. التصنيف التفصيلي موجود في `OCG_MESSAGE_AUDIT_AR.md`، والعدد 17 ليس عدد Bugs.
- `CARD_SELECTED` اكتمل فحص مساري Lua وProcessor في CI #203 و#237؛ لا يوجد تغيير دائم للحالة ليتطلب Adapter state. تبقى فقط مسألة UI اختيارية لعرض تمييز عابر. `CHAINED` و`HAND_RES` Markers/نتائج Payload مثبتة دون حاجة إلى state handler. `MATCH_KILL` و`PLAYER_HINT` و`RANDOM_SELECTED` لها Runtime assertions؛ أي UI مستقبلية لـ`RANDOM_SELECTED` يجب أن تحترم recipient. `DAMAGE_STEP_START` Marker توقيت.
- `TAG_SWAP` موجود في Core لمسار Tag Duel، لكن Tag Duel غير مدعوم في واجهة اللعبة الحالية.
- `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer في Core المصدر المثبت؛ علاقات Equip/Target الفعلية تتم مزامنتها من Query Snapshot. لا تضف handlers تخمينية.
- `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المصدر المثبت؛ `WAITING` حالة انتظار في API وليست رسالة Runtime.
- اختُبر عكس SEGOC الأساسي في CI #239، ومزج تسعة Triggers مع Quick Effect عند أولوية P0 في CI #454462، ثم الأولوية المعكوسة P1 في CI #454519؛ لا تكرر تلك الحالات. CI #283 يثبت Quick Effectين متقاطعين بعد mixed SEGOC، والفرق بين `CHAIN_DISABLED` و`CHAIN_NEGATED` مثبت. [CI #305](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384) يغلق حالة Equip/Target: السيطرة تنتقل عبر Enemy Controller في سلسلة يكون رابط MST الأقدم فيها يستهدف الـEquip؛ بقاء UID وعلاقة Equip مثبت أثناء MZONE→MZONE، ثم إزالة العلاقة عند SZONE→GY. لا تكرر Snatch Steal/SWAP/Equip destruction أو هذه الحالة الجديدة. CI #454628 يغلق أيضاً اختيار Fusion Target في حالة Zane/Power Bond: بدلاً من أخذ أول Extra Deck candidate، يقيّم CPU ضغط الهجوم المتوقع ويختار Cyber Twin Dragon بالمواد الصحيحة. لا تكرر هذا السيناريو كاختبار جديد؛ وسّع التغطية فقط بحالة Deck-specific مختلفة.
- `MISSED_EFFECT` أُغلق Runtime في CI #277: رسالتا non-DELAY حقيقيتان، Trigger DELAY يبقى قابلاً للتفعيل والحل، والبطاقة في يد الخصم تبقى مجهولة في Adapter/Duel Log. لا يوجد تعديل Core أو Adapter.
- لا يوجد اختبار Android/WebView فعلي موثق، ولا APK نهائي أو Offline package. نجاح Chromium Desktop في المرحلة 71 لا يغلق هذا المسار. يظل ذلك مؤجلاً حتى استقرار المحرك والموارد وقياس WebView على جهاز حقيقي.
- الصور: آخر جرد أظهر 3 صور محلية مطابقة مقابل 775 مرجعاً قديماً، و0 Runtime art references صريحة.

## ملفات المتابعة
- `docs/AUDIT_PHASE74_AR.md`
- `docs/AUDIT_PHASE73_AR.md`
- `docs/AUDIT_PHASE72_AR.md`
- `docs/AUDIT_PHASE62_AR.md`
- `docs/AUDIT_PHASE61_AR.md`
- `docs/OCG_MESSAGE_AUDIT_AR.md`
- `docs/ENGINE_QUALITY_ROADMAP_AR.md`
- CI #454628: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345
- Artifact #454628: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345/artifacts/14954506381
- CI #454572: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384
- Artifact #454572: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384/artifacts/14950488455
- CI #454519: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071
- Artifact #454519: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071/artifacts/14947008801
- CI #277: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761
- Artifact #277: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761/artifacts/14935003830
- CI #256: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864
- Artifact #256: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864/artifacts/14931870360
- CI #253: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528
- Artifact #253: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528/artifacts/14927843098
- CI #251: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623
- Artifact #251: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623/artifacts/14927137175
- CI #249: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45408295265 (target departure Snapshot)
- CI #246: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406960891
- CI #244: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406301198 (multi-trigger + single-controller quick negate)
- CI #241: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458
- CI #239: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45401116422
- CI #237: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148 (CARD_SELECTED Processor proof).

 
## تحديث الحالة — 2026-11-27 / CI #549

- Commit الإصلاح: `2f2295e70dc037e4bcfd94ab43de3237b2d5fb5a`; CI #549 Run ID `45991398998` اكتمل بنجاح.
- اجتازت جميع خطوات Workflow: `npm ci` (0 vulnerabilities)، تحضير OCGCore المثبت، Unit **855/855**، Self-check، OCGCore/Duel Integration **119/119**، seeded prompt/response fuzz، CPU benchmark، Production Build، Chromium/Phaser Deck-top **12/12**، Card Manifest، Message Matrix ورفع Artifact.
- Fuzz: **100/100** مبارزة مكتملة؛ **70,486/70,486** استجابة مقبولة؛ 0 unanswered و0 rejected؛ **2,856,506** projected-card checks. هذه عينة seeded وليست إثباتاً لكل البطاقات أو كل مسارات الشبكة.
- Manifest: 3,208 unique IDs؛ CDB 3,343 rows؛ 2,683 Lua scripts؛ 3,183 exact CDB passcode matches؛ 16 name-only candidates غير متحققة؛ 9 missing/unavailable؛ 775 source image references مقابل 3 local matches و0 runtime art references؛ 11 passcodes بلا Arabic match.
- Message Matrix: 94 نوع رسالة؛ 17 static handler-review classifications، وليست 17 عيوباً مثبتة.
- Browser E2E: 12/12؛ Chromium/Playwright 1.65.1؛ لا page errors. الاختبار يشغل Vite/Phaser الحقيقيين لكنه يزرع projected Deck-top markers؛ لا يحل محل live trace لكل انتقال Core.
- CI #548 كان قد فشل بسبب assertion جديدة تفترض ظهور targetCards في query row؛ حُذفت تلك الفرضية غير المثبتة فقط في commit #549. بقيت assertions الحية لـ IsRelateToEffect وإبطال العلاقة وترتيب MOVE وثبات UID ومصالحة Projection. لا تغيير Production أو قواعد اللعبة.
- [CI #549](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45991398998)؛ [Artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45991398998/artifacts/15193803105).
- حدود الإثبات الخارجية ما زالت قائمة: Android/WebView فعلي، WebRTC/ICE/TURN بين أجهزة عامة، Nostr signed publish/receive، Discord OAuth الحقيقي، Cloudflare Preview/Production وD1 البعيدة، واختبار عميلين عبر شبكة عامة.
- PR #2 يبقى Open/Draft/Not merged؛ لا تغيير في main أو Production.

 
## تصحيح عقد لقطة الحقل ونتيجة CI #45994175932 — 2026-11-27

- **CI #459941 ناجح بالكامل** على `25b19dc3656f9a0324eb784fc328ee34676d1a52`: [التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45994175932).
- Unit **855/855**؛ Self-check ناجح؛ OCGCore/Duel Integration **119/119**؛ Fuzz **100/100** مبارزة مكتملة؛ CPU benchmark؛ Production Build؛ Chromium/Phaser browser **12/12**؛ Manifest وMessage Matrix ورفع Artifact جميعها ناجحة.
- تصحيح مهم: `session.field()` يحتفظ بكامل نتيجة `duelQueryField` الأصلية، بما فيها LP وhand sizes وسائر الحقول. لا تختزل واجهة الجلسة الأصلية إلى deck_size؛ بعض مستهلكيها واختبارات OCGCore تعتمد حقولاً أخرى. العقد `OcgProjectionField` في المقابل هو واجهة Fixture ضيقة فقط للحقول التي يستهلكها `OcgDuel.sync()`. اختبار `fakeCore` أصبح يعيد لاعبين اثنين وdeck_size واقعيين. هذا يصحح الافتراض السابق بأن كل field snapshot يمكن اختزاله إلى deck_size.
- Fuzz: **70,486** prompt/response؛ 0 unanswered و0 rejected؛ **70,586** field snapshot checks؛ **6,991** Core/Projection chain links؛ **7,111** UID move checks بلا mismatch؛ **2,856,506** projected-card checks بلا field-state mismatch. توجد **35** raw chain snapshot count differences، لكن **0** chain snapshot mismatches؛ فروق العدّ الخام تشخيصية لأن Adapter يحتفظ بالروابط المحلولة كسجل حتى CHAIN_END.
- ملاحظة مراجعة: رصد Fuzz **9** chain sessions لا تصل إلى CHAIN_END، وكلها بعد terminal WIN، مقابل **0** بعد أي termination آخر. المبارزات المعنية اكتملت ورُصد WIN؛ هذا لا يثبت وحده خللاً، لكنه يبقى نقطة مراجعة لسلوك إغلاق chain history عند نهاية المبارزة ولا يجوز إخفاؤه ضمن نجاح Fuzz.
- CPU sample: 100 مبارزة، 50 لكل ترتيب بداية؛ Hard 81 فوزاً / 19 خسارة / 0 تعادل؛ Normal 19 / 81 / 0. متوسط قرار 0.3352ms مقابل 0.2877ms، وp95 1.1323ms مقابل 1.1309ms. هذه عينة داخلية محدودة وليست حكماً عاماً على قوة CPU.
- Browser E2E: **12/12** على Chromium وPlaywright 1.65.1، canvas 1440×900، `pageErrors=[]` و`overlayCleared=true`. الاختبار يشغّل Vite/Phaser الحقيقيين لكنه يزرع projected Deck-top markers؛ live Core writer/payload له تغطية Integration منفصلة.
- Manifest: 3,208 unique IDs؛ 3,343 CDB rows؛ 2,683 Lua scripts؛ 16 name-only Lua candidates غير متحققة؛ 9 missing/unavailable؛ 775 source image references مقابل 3 local matches و0 runtime art refs؛ 11 passcodes بلا Arabic match. Message Matrix: 94 نوعاً، 17 review_required classifications وليست عيوباً مؤكدة.
- Artifact #15195038058 (855,206 bytes، 8 files): [تحميل تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45994175932/artifacts/15195038058).
- التغييرات محصورة في عقد types/fixtures واختبارات، دون تغيير قواعد اللعبة أو Lua أو سلوك OCGCore. PR #2 ما زال Open/Draft/Not merged؛ main وProduction لم يتغيرا.
- التالي: مراجعة terminal chain-session accounting بعد WIN، ثم متابعة تدقيق query relationship mapping وحقول equip/target من مصدر Core دون افتراضات غير مدعومة.

 
## إعادة تحقق مستقلة بعد توثيق عقد field — CI #45994831740 (2026-11-27)

- أعاد GitHub Actions تشغيل جميع بوابات CI على رأس الفرع `7c62241d7224f621cbfdba6c01b1b17ad79f11ab` ونجحت جميع الخطوات: Unit، Self-check، OCGCore/Duel Integration، seeded fuzz، CPU benchmark، Production Build، Playwright/Chromium Phaser regression، coverage manifest، message matrix، artifact upload. [CI #459948](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45994831740).
- هذا يثبت أن توثيق نتائج #459941 لا يترك شجرة الفرع في حالة CI مكسورة. لا يضيف دليلاً جديداً على تغطية الأجهزة/الشبكات/Production.
- راجعت مسار `OcgDuel.sync()`: يقرأ كامل `duelQueryField`، ويقرأ MZONE/SZONE لكلا اللاعبين مع أعلام `EQUIP_CARD` و`TARGET_CARD`، يبني جميع بطاقات المواقع أولاً، ثم يحل controller/location/sequence إلى UIDs في pass ثانٍ. هذا الترتيب يحمي العلاقات العابرة بين اللاعبين من فشل lookup بسبب ترتيب الإسقاط.
- اختبارات Integration الحية موجودة فعلاً: تدقيق كل snapshot يطابق علاقات equip/target بين Query وProjection؛ سيناريو Black Pendant + SWAP يثبت ثبات Equip relation بعد تبديل تسلسل الوحوش؛ وسيناريو Enemy Controller + MST يثبت استمرار العلاقة عبر انتقال التحكم ثم إزالتها فقط عند مغادرة Equip لـSZONE. لذلك لا أضيف assertion اصطناعياً بأن `targetCards` يجب أن يظهر في كل chain-target scenario؛ رسالة `BECOME_TARGET` هي مسار مستقل للأهداف المؤقتة.
- Fuzz يرصد 9 chain sessions غير متبوعة بـ`CHAIN_END`، وكلها بعد terminal `WIN`، ولا توجد حالات غير نهائية. فحص adapter يؤكد أنه يمسح chain/negated/disabled/solving state عند `CHAIN_END`، بينما لا توجد حالة `WIN` في switch الحالي. لا نغيّر ذلك الآن: قد يكون OCGCore ينهي المبارزة قبل إرسال CHAIN_END، وقد تكون إبقاء آخر chain history بعد WIN مقصودة للعرض. تبقى هذه ملاحظة بروتوكول/UX تحتاج trace محدداً قبل أي تغيير، وليست فشلاً في CI ولا دليل فساد حالة.
- النتيجة: لا تعديل إنتاجي جديد في هذه الدورة؛ الحفاظ على full field snapshot والعلاقات الحالية. المرحلة التالية: فحص lifecycle عند terminal WIN مع تتبع raw Core message order وتحديد ما إذا كان chain history مطلوباً بعد النهاية، ثم الانتقال إلى تغطية الشبكات/التشغيل الخارجي التي لا تثبتها اختبارات CI المحلية.


## ProjectionSessionFixture — رفض أشكال السجلات غير الصالحة وCI #45996540148 (2026-11-27)

- أضيفت حواجز عند حدود سجلات الاختبار: `isRecord` يرفض Arrays، واختبارات `projectionReadSessionField` ترفض snapshot كـArray، وأعداد اللاعبين غير 2، وصفوف اللاعبين غير الكائنية، وقيم `deck_size` السالبة/الكسرية/غير الآمنة/النصية.
- لم يتغير أي كود إنتاجي في هذه الدفعة؛ التعديل في helper واختبارات Projection فقط. لم يتم تعديل قواعد Yu-Gi-Oh! أو Lua أو ترتيب رسائل OCGCore.
- **CI #459965 ناجح بالكامل** على رأس الفرع `be0c39281a01b0b273a12d3128a2d0fbd8d97463`: Unit، Self-check، OCGCore/Duel Integration، seeded fuzz، CPU benchmark، Production Build، Playwright/Chromium Deck-top regression، coverage manifest، OCGCore message matrix، وArtifact upload. [CI #459965](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45996540148).
- Artifact #15195908182 (`card-coverage-manifest`, 855,215 bytes): [تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45996540148/artifacts/15195908182).
- فرع التدقيق منفصل عن `main`؛ PR #2 ما زال Open/Draft/Not merged. لم يحدث نشر أو اتصال Production.
- التالي: تدقيق lifecycle لسلاسل Chain بعد terminal WIN من raw Core message trace، ثم استكمال تدقيق query relationship mapping وواجهات الاتصال الخارجية. لا نغيّر حالة chain أو سلوك المبارزة بناءً على عداد Fuzz وحده.


## تنظيف Target Overlay عند WIN — CI #45997550262 (2026-11-27)

- أظهر Fuzz trace أن **9** جلسات Chain لم تستقبل `CHAIN_END` قبل نهاية المبارزة، وجميعها انتهت بـ`WIN`. في seed `2026112300066` ظهرت `BECOME_TARGET` في آخر chain قبل `CHAIN_SOLVED` ثم `WIN`، ما كان يترك overlay الهدف المؤقت قائماً لأن التنظيف السابق كان مرتبطاً بـ`CHAIN_END` فقط.
- أضيفت معالجة `M.WIN` في `OcgDuel.update()` لمسح `chainTargets` وإرسال `chainTargets: []` عند وجود overlay. لا تمسح هذه المعالجة chain history أو negated/disabled flags أثناء استكمال بقية رسائل Core في الدفعة، ولا تغيّر قواعد اللعبة أو ترتيب الرسائل أو بيانات البطاقات.
- أضيف اختبار Projection يثبت أن WIN يمسح التمييز المؤقت ويرسل حدث الإزالة. **CI #459975 ناجح بالكامل** على `078ffb3a42c6f3e4f1815a81db30f01d1eaef176`: Unit، Self-check، OCGCore/Duel Integration، seeded fuzz، CPU benchmark، Production Build، Playwright/Chromium Deck-top، coverage manifest، message matrix، ورفع Artifact. [CI #459975](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45997550262).
- Fuzz: **100/100** مبارزة مكتملة، **70,486** prompt/response، 0 unanswered، 0 rejected، **70,586** field snapshot checks، **6,991** Core/Projection chain links، 0 chain snapshot mismatch، **7,111** UID move checks بلا mismatch، و**2,856,506** projected-card checks بلا field mismatch. بقاء 9 جلسات دون CHAIN_END بعد WIN يظل ملاحظة lifecycle، وليس دليلاً على أن الرسائل غير صحيحة؛ التنظيف المرئي للـoverlay أصبح مغطى.
- Browser E2E **12/12** على Chromium؛ `pageErrors=[]` و`overlayCleared=true`. الاختبار يشغّل Vite/Phaser الحقيقيين ويزرع projected Deck-top markers؛ لا يستبدل live Core trace.
- Artifact #15195864806 (`card-coverage-manifest`, 855,206 bytes، 8 ملفات): [تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45997550262/artifacts/15195864806).
- PR #2 لا يزال Open/Draft/Not merged؛ رأس فرع التدقيق مستقل عن `main`. لا نشر ولا تغييرات Production.
- التالي: مواصلة فحص lifecycle الداخلي بعد WIN دون تغيير جديد قبل trace واختبار محددين، ثم الانتقال إلى إثبات تكامل WebRTC/ICE/TURN وNostr publish/receive وDiscord OAuth وCloudflare Preview/remote D1 ببيئات اختبار مصرح بها فقط.

## تحديث 2026-11-28 — الحالة بعد Phase 86 و87

- Phase 86: اختبار انتظار sequence المفقود واستئناف الترتيب اجتاز CI #661 بالكامل على كود commit 970c25ee71e82e0dbba6f5caa383f653c8c23b0e.
- توثيق Phase 86 والفهرس اجتازا CI #660 بالكامل على commit 3574ba4c2c4e765ece6bbc93598b376afe7b6c9b.
- Phase 87: تحليل مصدري يؤكد أن disconnect ينهي PrivateRoom، وLockstep pause/resume ليس reconnect، وأن حدود spectator الحالية عددية/لكل رسالة ولا تشكل byte budget إجمالية. التقرير: docs/AUDIT_PHASE87_AR.md.
- PR #2 ما زال Draft/Open/Not merged؛ main لم يتغير ولا نشر Production.
- التدقيق التاريخي من قبل Root Commit ce20a1e لا يمكن إثباته عبر git history الأصلي؛ تقرير COMPLETE_PROJECT_AUDIT يقدم جدولاً أرشيفياً 0–48، لكن توجد فجوات مستقلة للمراحل 0 و17 و20 و24 و29 و38، وبعض 1–18 مصدرها أرشيفات قديمة. لم يكتمل تعداد كل commit/CI تاريخياً.
- لا تزال WebRTC/ICE/TURN بين شبكتين، Nostr publish/receive، Discord OAuth، Cloudflare Preview/D1، Android/APK، offline cold-start، والاختبار على أجهزة فعلية غير مثبتة. لا ندّعي اكتمال المشروع كمنتج.
## تحديث 2026-11-28 — Phase 88

- CI #666 نجح بالكامل على 93bea90bd0caab16b4a8c6d061860869a135903a، بما في ذلك اختبار القياس الجديد وتكامل OCGCore وFuzz وCPU وBuild وChromium وManifest/Matrix وartifact upload.
- القياس الحقيقي الأول: 85 دوراً و518 DecisionPacket؛ 39,750 bytes إجمالي JSON UTF-8؛ max 112 bytes؛ mean 76.74 bytes. Artifact 15234810013.
- هذه عينة واحدة مع in-memory transport وليست حد ذاكرة شامل أو اختبار شبكة حقيقية. لا نعتمد سقف bytes منها وحدها.
- التالي: قياس Fuzz متعدد المباريات والـdecks/seeds، ثم قياس backlog أثناء catch-up.
## تحديث 2026-11-28 — Phase 89

- CI #668 نجح بالكامل على 7ea536729e62bcbe11fd3203cae5124ff2e9b4bb.
- قياس 100 مبارزة OCGCore/WASM Fuzz: 70,486 DecisionPacket، إجمالي 5,484,811 bytes، mean 77.81 B، P95 111 B، P99 112 B، max 113 B، أكبر duel aggregate 116,521 B.
- 100/100 duels completed و0 rejected responses. القياس يشمل 16 Prompt family، وبعضها نادر.
- هذه أحجام serialized payload وليست heap/network envelope؛ لا تثبت catch-up backlog أو أقصى كل response قانوني. byte budgets ما زالت غير معتمدة.

## تحديث استعادة أدلة المراحل من R6 — 28 نوفمبر 2026

- فُحصت الشجرة الكاملة لفرع `audit/r6-forensic-2026-11-22` عند `999ba47ae32a166d23565d2040ed6c0e677c3d73` (566 مساراً، دون truncation). لم تظهر تقارير مرقمة جديدة للمراحل الناقصة.
- عُثر على أدلة مساندة غير مرقمة: `AUDIT_MASTER_FINDINGS.md` (ملخص مطالبات المراحل 16–24 وتحديثات 26–48)، `PROJECT_REPAIR_LOG.md`، `PROJECT_AUDIT.md`، `DEEP_AUDIT_REPORT.md`، `INTEGRATION_AND_PATH_AUDIT.md`، و`audit/NOT_VERIFIED.md`. كما توجد ملاحظات إصلاح Phase 12/13.
- التفسير: Phase 12/13 لهما ملاحظات إصلاح جزئية؛ Phase 20 و24 لهما ادعاءات ثانوية في سجل المشاكل؛ أما 0–11 و14–18 و29 و38 فما زالت غير مستعادة بأدلة مرحلة كافية. لا يجوز تحويل الملخصات إلى تقارير مكتملة أو استنتاج PASS.
- أضيفت تفاصيل الاستعادة وحدودها إلى `docs/PHASE_LEDGER_0_100_2026-11-28.md` في commit `4fd6ceefbd3a27d7eb44dadfe2b5469feec0b476`.
- CI #760 على commit `4fd6ceefbd3a27d7eb44dadfe2b5469feec0b476` انتهى failure؛ الوظيفة `140927943128` أرجعت `steps=[]`، مثل نمط runner provisioning السابق. لم يبدأ checkout أو الاختبارات؛ لا يصنف كفشل كود ولا نجاح.
- يظل فرع Engine Quality هو فرع العمل الوحيد؛ R6 مصدر استدلال تاريخي فقط. لا cherry-pick/merge تلقائي ولا تغيير لـ`main`.


---

## تحديث متابعة — 28 نوفمبر 2026، 12:13 (Asia/Baghdad)

- **HEAD المتحقق:** `fce093d735f4a117b7730efa9e076a9fd8e63d64` على `audit/engine-quality-roadmap-20261123`.
- **CI #761:** run `46128433487` على HEAD أعلاه؛ job `140928114991` انتهى `failure` مع `steps=[]`. إعادة جلب ملخص الخطوات أعادت مصفوفة فارغة، وسجل الوظيفة غير متاح (BlobNotFound). لا يوجد دليل على بدء checkout أو npm أو الاختبارات؛ لذلك التصنيف **RUNNER/PROVISIONING BLOCKED — NOT A CODE FAILURE, NOT A PASS**.
- **PR #2:** ما زال Open / Draft / Not merged. لا تغيير في `main`.
- **استعادة أدلة المراحل من R6:** `PROJECT_REPAIR_LOG.md` يحتوي قسمين مرقمين صراحةً: 11 (تمرير وصف البطاقة وتنظيف مستمعات الواجهة) و12 (تصحيح إلغاء اللمس في Phaser واختيار المناطق). نتائج القسمين كانت اختبارات مساعدة/مجموعات مختارة، لا npm CI أو Browser/Android E2E؛ لذا يسجلان **HISTORICAL REPAIR EVIDENCE — REVALIDATION REQUIRED** ولا يغلقان المرحلتين.
- `AUDIT_MASTER_FINDINGS.md` يسند ادعاءات إصلاح للمراحل 20 و24، لكنه سجل تجميعي وليس تقريري المرحلة الأصليين. تبقى هذه الأدلة **SECONDARY HISTORICAL CLAIMS** حتى مطابقة commits والاختبارات.
- لم يُعثر على تقارير مرحلة أصلية أو دليل قابل للنسبة بثقة للمراحل 0–10 و14–18 و29 و38. لا تُملأ هذه الفجوات بالتخمين. المراحل 12–13 لها Repair Notes فقط، لا تقارير تحقق كاملة.
- **Phase 100:** لا تغيير في الحالة؛ لم ينفذ Runner ناجح اختبارات Phase 100 أو أنتج artifacts قابلة للمراجعة. تبقى غير مكتملة.
- **القرار التالي:** لا نكرر rerun بلا نهاية ولا نعدل workflow أو نخفي فشل provisioning دون دليل. نحتفظ بالترتيب: الحصول على CI runner ينفذ الخطوات على HEAD الحالي → إكمال Phase 100 والتحقق من artifacts → OCGCore Message Matrix → Core/Projection/Replay. لا دمج، لا نشر، ولا تخفيف assertions.


---

## تحديث متابعة — 28 نوفمبر 2026، 12:30 (Asia/Baghdad)

- **HEAD موثق:** `b2cf70255119fd901345470444307624451f1200` على `audit/engine-quality-roadmap-20261123`.
- **CI #762:** run `46129548175` على هذا HEAD؛ الوظيفة `140931493656` انتهت `failure` مع `steps=[]`، وطلب السجل أعاد `404 BlobNotFound`. لم يبدأ Checkout أو إعداد Node أو npm وفق البيانات المتاحة. التصنيف: **RUNNER/PROVISIONING BLOCKED — NOT A CODE FAILURE, NOT A PASS**. [CI #762](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46129548175).
- **مراجعة workflow:** `.github/workflows/quality-gates.yml` يحتوي خطوة واحدة للـjob على `ubuntu-latest`، وصلاحية `contents: read`، وتسلسل بوابات الاختبار والبناء وChromium/Worker وMessage Matrix. لا يوجد في سجل الوظيفة ما يثبت بدء أي خطوة؛ لذلك لا يمكن نسبة العطل إلى YAML أو المشروع. أداة GitHub المتاحة هنا لا توفر إنشاء `workflow_dispatch` جديد.
- **استكمال تدقيق مؤقتات Phase 100:** المصدر يحدد مهلة Rematch مستقلة قدرها 20,000ms عبر `dealRematch()`، لكن الاختبار الحالي في `tests/integration/multiplayer.test.ts` يغطي تحذير الاتصال 30,000ms ومصافحة البداية 20,000ms فقط؛ لا توجد حالة منفصلة لمهلة Rematch. هذا نقص تغطية اختبارية، لا خلل إنتاج مثبت. لا تُغلق Phase 100.
- **القيود والحالة:** لا ICE artifact جديد، لا اختبارات منفذة، لا تغيير في كود اللعبة أو workflow، ولا تعديل لـ`main` أو دمج PR #2.
- **الخطوة التالية:** إضافة اختبار Rematch timeout منفصل مع إقرار البداية الطبيعي ثم إسكات ACK الخاص ببدء Rematch، ثم CI فعلي على HEAD يتضمنه؛ بالتوازي يلزم حل تخصيص Runner من إعدادات GitHub/الحساب، وهو غير قابل للتغيير من أدوات الجلسة الحالية.


---

## متابعة اختبار Rematch وCI — 28 نوفمبر 2026

- أضيف اختبار مستقل في `tests/integration/multiplayer.test.ts`: `private-room rematch handshake timeout closes the room exactly once`. يبدأ الاختبار بمصافحة مبارزة ناجحة، يطلب الطرفان Rematch، ثم يمنع ACK الخاص بالضيف عند مصافحة Rematch فقط؛ يتحقق من بقاء المضيف منتظراً حتى 19,999ms، ثم فشل المهلة عند 20,000ms، واستدعاء `onEnd` مرة واحدة وإغلاق الغرفة مرة واحدة، مع اختبار idempotent للـleave.
- commit الاختبار: `47d19383198f383792436d26099edf907bcd10b0`.
- **CI #765** على commit الاختبار: run `46131230967`، job `140936597155`؛ الحالة `failure`، لكن ملخص الخطوات `[]` والسجل `BlobNotFound`. لم يبدأ Checkout أو الاختبارات؛ التصنيف **RUNNER/PROVISIONING BLOCKED — NOT A CODE FAILURE, NOT A PASS**. [CI #765](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46131230967).
- لم تتوفر في هذه الجلسة بيئة تنفيذ محلية لتشغيل الاختبار. لذلك الاختبار **مضاف وغير متحقق بالتنفيذ**. لا نغلق Phase 100 حتى نجاح CI الذي ينفذه، وفحص artifact الخاص بمتصفح/Worker وICE.
- لا تعديل على منطق الإنتاج أو Workflow، ولا تغيير لقواعد اللعبة، ولا دمج PR أو تعديل `main`.
- عائق Runner مستمر عبر #761 و#762 و#765؛ لا يمكن تغيير إعدادات Runner/الحساب أو billing من واجهة GitHub المتاحة في هذه الجلسة، ولا توجد أداة workflow-dispatch متاحة هنا. يلزم فحص Actions runner availability/usage limits وسياسات المؤسسة/المستودع من إعدادات GitHub بواسطة مالك لديه صلاحية الإدارة، دون تغيير صلاحيات المشروع عشوائياً.


---

## أحدث حالة موثقة — 9 ديسمبر 2026 (بعد CI #917)

هذا الملحق الزمني أحدث من لقطات الحالة التاريخية أعلاه، ولا يحذفها:

- الفرع audit/engine-quality-roadmap-20261123 عند 3ee71741bf2b13f1afd6486866be1597eecc39b1 قبل تحديثات التوثيق.
- CI #917 / run 48196776883 اكتمل SUCCESS على هذا الـHEAD؛ Unit 867/867، OCGCore Integration 165/165، Fuzz 100/100، CPU 100/100، Build، Deck-top 12/12، DeckEditor browser، image loader 9/9، local relay, manifest, matrix, artifact PASS.
- اختبار Volcanic Doomfire source-removal نجح على pinned Core؛ بعد Compulsory Evacuation Device وإخراج Doomfire من MZONE، تغيرت قائمة Core إلى Saggi/Feral Imp وعادت مخارج M2/EP، ثم نفذ CPU هجوماً بلا RETRY.
- Commit الاختبار غيّر tests/integration/ocgcore.test.ts فقط؛ لا تعديل إنتاجي.
- main لا يزال dea523b07dc69c222358606f8c5887d98094d956؛ PR #2 Open/Draft/Not merged.
- لا تزال تغطية MUST_ATTACK_MONSTER العامة، دورة cancelledCpuAttacks الطبيعية، SELECT_SUM permutation، ANNOUNCE_CARD parity، Terra Firma prompt origin، public networking/providers، Android/WebView/offline/accessibility/RTL غير مغلقة.
- المرجع التفصيلي: AUDIT/RECONCILIATION_2026-12-09_CI917.md. CI run number ليس رقم نقطة تدقيق حوارية.

---

## Latest verified state — 2026-12-09 after CI #926

- Branch `audit/engine-quality-roadmap-20261123` tested at `154b1ded161d668cb668047217f955a383327468`; CI #926 completed SUCCESS, Run ID 48255797557 / Job 148137072543.
- Unit 867/867; self-check; pinned OCGCore integration 166/166; Fuzz 100/100; CPU benchmark 100/100; Build; Deck-top 12/12; DeckEditor desktop/mobile; image loader 9/9; local Worker/Relay/WebRTC/Lockstep; manifest, matrix and artifact PASS.
- New bounded runtime test: two original Taunt copies create distinct `MUST_ATTACK_MONSTER` effects; Core asks defending player 0 to choose between Marshmallon and Blue-Eyes, excluding unrelated Saggi. Both CPU attack prompts expose both effect targets; no RETRY. Taunt does not add generic `MUST_ATTACK`, so M2/EP remain available.
- No production source change; only `tests/integration/ocgcore.test.ts` changed during test development. Mixed Taunt + Staunch behavior remains NOT_PROVEN; no bug conclusion.
- Artifact 16259559888 / 1,309,572 bytes / SHA-256 2a3bc9b9d0c0cd696f2f60533ac9de20c4f6126e6aa7a9976c10fbb44701c0c8.
- Fuzz counters and CPU outcomes are recorded in `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`; 651 raw Fuzz codes versus manifest 648 remains a provenance issue.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 Open/Draft/Not merged. No Production deployment.
- Next: mixed effect families, target disappearance, source/attacker departure, restricted RETRY; then natural cancelledCpuAttacks lifecycle and isolated REMOVE_CARDS; SELECT_SUM permutation; ANNOUNCE_CARD parity; Terra Firma prompts; data/message/network/device/release.
- CI #926 is a GitHub workflow number, not conversational audit point #1014. No new conversational point number was created.



---

## Latest verified state — CI #943 (2026-12-09)

- Repository: hgghjjjjhv555/Yu-Gi-Oh-game-; branch: audit/engine-quality-roadmap-20261123.
- Latest tested source/test HEAD: 70fb616ecb6a2a4380c65da0a04e5f520483b88e; commit changes tests/integration/ocgcore.test.ts only.
- CI [#943](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48298168418), Run ID 48298168418 / Job 148282984683: SUCCESS.
- Unit: 867/867 PASS. Pinned OCGCore integration: 171/171 PASS. Project self-check PASS. All 19 substantive workflow gates succeeded, including seeded Fuzz, CPU benchmark, production build, browser regressions, local Worker/Relay/WebRTC/Lockstep, manifest, message matrix and artifact upload.
- New runtime proof: real pinned-Core REMOVE_CARDS after a natural Hint 549 cancellation clears cancelledCpuAttacks and removes the same physical attacker from projected MZONE. The raw message is observed at duel.update before adapter application. The removal carrier Lua is a disclosed in-memory test-only replacement, not the official Compulsory effect.
- Artifact 16281776907; 1,309,556 bytes; SHA-256 f1e67139f9e42682e652c0aa66b67db06a2d748a9906af8f7e6bcd93f3754227.
- CI #942 is retained as a failed fixture-observer attempt (170/171); CI #943 corrected the observation point and passed. No production defect was established by #942.
- Main remains dea523b07dc69c222358606f8c5887d98094d956. PR #2 remains Open/Draft/Not merged. Compare: diverged, 1,170 ahead / 2 behind. No merge, main edit or Production deployment.
- Detailed result: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md. This CI number is not a conversational audit point; no #1014 is inferred.


## Latest branch-wide revalidation — CI #945 (2026-12-09)

- CI #945: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48347481651
- Run ID 48347481651; Job ID 148458579909; exact tested branch HEAD 2239b008ff3cefc5eea77d1b6a4f70ed1cc4b084; SUCCESS.
- All 19 substantive quality-gate steps completed successfully. Unit 867/867 PASS; project self-check PASS; pinned OCGCore integration 171/171 PASS, 0 failures. Seeded Fuzz, CPU benchmark, production build, Playwright/Chromium, Deck-top, DeckEditor desktop/mobile, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact upload all passed.
- CI #945 explicitly re-ran the new natural-cancellation + REMOVE_CARDS test (80.895198 ms), the three SELECT_SUM fixtures (Puppet Magic 58.515835 ms; Ritual Raven packed dual value 64.813206 ms; Black Luster Ritual select_max 48.785380 ms), and three ANNOUNCE_CARD fixtures (CPU D.D. Designator 63.298822 ms; human D.D. Designator 72.018052 ms; CPU Prohibition 61.960622 ms).
- CI #945 also reran DeckEditor browser E2E and Deck-top browser regression. Existing DeckEditor script covers 25 assertions; Deck-top is 12/12. This does not cover every screen route, DeckEditor delete/import/export, or Settings mutations/persistence.
- CI #944 (run 48346974151) was CANCELLED by workflow cancel-in-progress when the follow-up documentation commit superseded its branch head. It is an operational cancellation, not a test failure. CI #945 is the complete successful run on the final documentation head at this point.
- Latest branch head at this record: 2239b008ff3cefc5eea77d1b6a4f70ed1cc4b084; latest tested source/test head remains 70fb616ecb6a2a4380c65da0a04e5f520483b88e because subsequent commits are documentation-only.
- PR #2 Open/Draft/Not merged; main remains dea523b07dc69c222358606f8c5887d98094d956; branch comparison 1,172 ahead / 2 behind. No merge, main edit or Production deployment.


## Latest verified update — P0 browser acceptance / CI #949 (2026-12-09)

- **P0 browser acceptance passed** on tested code/test commit `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`; full CI #949 run `48366462087`, job `148526640471`, SUCCESS.
- App routes, Settings and Duel acceptance: **24/24 PASS**. This includes Title/Setup browser history, Watch, Multiplayer guest modal without room creation, DeckEditor from Title and Setup, Debug shortcut, six Settings preferences and reload persistence, two actual OCG DuelScene entries, Escape/Resume/Quit cleanup and zero page errors.
- DeckEditor IO acceptance: **17/17 PASS**. YDK/YDKE/share-link imports, invalid and oversized text/file rejection, exact clipboard exports, downloaded YDK content, deck deletion and reload persistence.
- Existing DeckEditor desktop/mobile and Deck-top browser regressions passed again. Phaser card-image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, manifest, message matrix and artifact upload also passed.
- Artifact `16315522345`, 2,399,925 bytes, SHA-256 `7d5c1da9a27127ac555d08b828f459e6d11e85add0a0f9e665efb94bddef4dc7`. Full report: `AUDIT/RECONCILIATION_2026-12-09_P0_BROWSER_ACCEPTANCE_CI949.md`.
- CI #947 and #948 exposed two test-harness issues (modal intercept; immediate clipboard read). Both were corrected in test code; CI #949 is the full successful confirmation. No product defect was established by those earlier failures.
- P0 browser acceptance is now verified; this does not replace physical Android/WebView, accessibility/RTL, external NAT/TURN or release testing. Next priority is P1 SELECT_SUM #955/#963 pointer/order differential, preserving the requirement for a real pinned-Core mismatch before any production change.
- PR #2 remains Open/Draft/Not merged; main unchanged; no Production deployment. No new audit point #1014 is created.


## CI #952 — 2026-12-09

Run 48399400627 / Job 148644615240 — SUCCESS على doc HEAD `c06e9478e7b4f1ea711adbdabbfadad62098af5d`، source/test HEAD `0b239393d34b50bada86b48c74e57d5337d02312`. Unit 869/869، integration 171/171، Fuzz 100/100 (71,639 responses، 0 rejected، 71,739 snapshots، 7,247 UID، 2,948,806 projected checks)، CPU 50 pairs/100 duels Hard 79–21/Normal 21–79، Build PASS؛ route 24/24، DeckEditor IO 17/17، Deck-top 12/12، images 9/9، local networking 39/39. Artifact `16332458243`, SHA-256 `b0a42eca86ce1081ed3e726364b20ddaa61d97bad9776bc2736b2ab2872d4e75`. لا يثبت Android فعلياً أو NAT/TURN عاماً أو Offline cold start.



## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.



## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.

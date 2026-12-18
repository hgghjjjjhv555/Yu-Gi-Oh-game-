## SELECT_SUM — Jurrac Stego mixed Hand/Deck exact-Level path (14 December 2026)

- Original Jurrac Stego (20568404) sent Jurrac Guaiba (11012887, Level 4) from Deck to GY after its original effect destroyed Stego. Original Lua then produced exact SELECT_SUM amount 4 with Stauriko (48411996, Level 2) in Deck and Gallim (43332022, Level 2) in Hand.
- No mandatory cards. Hard CPU selected both physical cards; Adapter and Lockstep accepted; pinned Core accepted with selected=2, mandatory=0, amount=4 and zero RETRY. Both cards were Special Summoned.
- [CI #1207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562) passed 24/24; [Diagnostic #242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556) passed 15/15 and 4/4 focused tests.
- Evidence: AUDIT/RECONCILIATION_2026-12-14_CI1207_DIAGNOSTIC242_JURRAC_STEGO_MIXED_HAND_DECK.md. This adds one original same-controller mixed Hand/Deck case only; it does not prove mandatory groups, cross-controller candidates in one prompt, all zone orders or universal parity. TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN.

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

# Historical evidence overlay — 11 December 2026 / CI #1060 + Diagnostic #95

**This overlay supersedes conflicting status in the historical baseline matrix below.** The dated base table remains preserved.

- CI #1060 on `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20`: unit 869/869; integration 174 PASS / 1 diagnostic SKIP; Fuzz 100/100; CPU 100/100 / 50 mirrored pairs; build/browser/Phaser image-loader/local relay/Lockstep/coverage gates PASS.
- New authentic-script MUST_ATTACK test: two Taunt copies + Staunch Defender; Core exposes three distinct allowed targets to defender, excludes Saggi decoy; two CPU attackers remain able to attack in same Battle Phase and choose only permitted targets; no rejected response. BOUNDED PASS for this fixture.
- MUST_ATTACK still does not prove source/target departure during all chain/replay timings or natural Core-generated restricted-target RETRY.
- SELECT_SUM synthetic non-empty mandatory-list remains BOUNDED PASS (#88–#95); official-card non-empty mandatory call-site and full family remain PARTIAL / NOT_PROVEN.
- #1058/#1059 were test-fixture errors (wrong CardDef accessor and untargetable Obelisk), fixed test-only; #1060 passes. No production engine change.
- Browser acceptance is Chromium; mobile emulation is not real Android/WebView. Local relay is not public STUN/TURN/NAT or production acceptance. YouTube streaming is not tested, only stubbed callback behavior.
- Fuzz provenance: 651 distinct observed, 645 unique catalogue matches, six outside; 648 manifest rows include duplicates. Message matrix 94 types / 15 review flags, not confirmed bugs.
- CI artifact `16466565473`; Diagnostic artifact `16465990703`. Detailed results and plan in `NEXT_STEPS.md`.

---

# Historical evidence overlay — 11 December 2026 / CI #1056 + Diagnostic #91

**This overlay supersedes conflicting status in the historical baseline matrix below.** The dated base table remains preserved for traceability; it is not the latest acceptance result.

- Real pinned OCGCore/WASM is exercised through integration tests and a complete two-peer PrivateRoom/Lockstep browser test; this is stronger than source-only/enum-only evidence. It does not mean every game rule, card script or prompt is completely covered.
- CI #1056 on `3c0282a028d8f5e181d551e210a2be61adaa5291`: unit 869/869; integration 173 PASS / 1 diagnostic SKIP; Fuzz 100/100; CPU 100/100; build, browser, Phaser image loader and local networking/coverage gates PASS.
- DeckEditor desktop/mobile flows, app routes/Settings/Duel, DeckEditor import/export/delete and image-loader lifecycle have automated Chromium evidence. Chromium emulation does not equal physical Android/WebView acceptance.
- YouTube callback guard has a deterministic test with a stubbed IFrame API; real YouTube streaming is not tested.
- SELECT_SUM non-empty mandatory-list API is BOUNDED PASS in synthetic pinned-Core tests #88–#91; official-card non-empty mandatory-list use remains unestablished; family remains PARTIAL / NOT_PROVEN.
- MUST_ATTACK has bounded real-script passes (#926/#928/#932/#933/#939/#943/#960); multi-effect groups beyond two, some replay/chain departures and natural Core-generated RETRY remain open.
- Local relay/Trystero/WebRTC/PrivateRoom/Lockstep is CI-local evidence, not public NAT/STUN/TURN or production Cloudflare acceptance.
- Manifest provenance: 651 distinct observed, 645 unique catalogue matches, six outside; 648 denotes rows including three duplicate IDs. Message matrix 94 types, 15 review flags (not confirmed defects).
- Full current queue and limitations: `NEXT_STEPS.md`. CI artifact `16460138164`; Diagnostic artifact `16461032176`.

---

# YGO Duel Origins — Feature Matrix

**تاريخ آخر تحديث للمصفوفة الأساسية:** 2026-11-21.  
**أحدث طبقة أدلة:** 2026-12-10 / CI #992 وSELECT_SUM Diagnostic Run 27. الحالات هنا تصف ما أمكن إثباته من المصدر والاختبارات المتاحة، لا مجرد وجود اسم الميزة أو واجهتها.

| النظام/الوظيفة | موجودة بالمصدر | وصول/تدفق الاستخدام | مستوى الدليل في هذه المراجعة | الحالة/النقص |
|---|---|---|---|---|
| بدء التطبيق واختيار الشاشة | نعم | مهيأ عبر `src/main.ts` و`src/app` | مراجعة مصدر | موجود؛ لم يُنفذ E2E متصفح |
| مشهد التحميل والموارد | نعم | `BootScene` يحمل الموارد وينتقل للمشهد | مراجعة مصدر | موجود؛ لم يختبر تحميل كامل على متصفح/هاتف |
| لوحة Phaser | نعم | `DuelScene` | مراجعة مصدر واختبارات مساعدة للمؤشر/اللمس | موجود؛ الاستجابة البصرية الكاملة غير متحققة على أجهزة |
| محرك OCGCore/WASM | نعم | `src/ocgcore/session.ts` و`duel.ts` | مراجعة مصدر فقط في هذه الجولة | BLOCKED: غياب الحزم و`duel.json.gz` يمنع اختبار التشغيل الحقيقي |
| تحميل بيانات المحرك وLua | نعم عبر سكربت التحضير | `prepare-ocgcore.mjs` و`trim-ocgcore.ts` | مراجعة سكربت/عقد الحزمة | BLOCKED: ملف الحزمة غير مولد ولا يوجد اتصال تنزيل |
| تدفق رسائل OCGCore | معالجات عدة موجودة | `src/ocgcore/duel.ts` | مراجعة ساكنة + 39 Projection tests مع enum-only adapter | سياسة UID بعد SHUFFLE_HAND/EXTRA/SET أصبحت لا تحتفظ بالهوية إلا عند Passcode فريد في اللقطتين؛ التشغيل الأصلي غير مثبت؛ `DECK_TOP` لا يزال مفتوحًا |
| Prompts واختيارات المحرك | نعم | تحويل رسائل SELECT إلى واجهة قرار | مراجعة مصدر؛ اختبارات خيارات مستقلة | متحقق جزئيًا؛ لا توجد جلسة WASM فعلية |
| قواعد المبارزة في محاكي TS | نعم | `src/engine/` | 22 اختبار قواعد اجتاز | UNIT_VERIFIED لمجموعة القواعد المختبرة فقط؛ ليس بديل OCGCore |
| CPU في المحاكي | نعم | سياسات CPU وسيناريوهات duel | 4 سيناريوهات duel وملفات سياسة CPU اجتازت ضمن مجموعات الاختبار | تحقق محدود؛ لا يثبت جودة CPU على كل البطاقات/المحرك الحقيقي |
| إدارة البطاقات والكتالوج | نعم | `src/data/` | جزء من اختبارات Deck/banlist/metadata | متحقق جزئيًا؛ لم يعاد بناء كتالوج OCGCore كاملًا |
| Deck validation/banlist/codes | نعم | `src/data/` | اختبارات banlist/decks/deckCodes | 31 اختبارًا ضمن المجموعة ذات الصلة نجح؛ لا يثبت كل مدخلات الاستيراد |
| بيانات البطاقة والنصوص المحلية | نعم | `src/i18n/` و`src/data` | فحوص قواميس واختبار بطاقات | القواميس مكتملة بعد الإصلاح؛ تغطية نص كل بطاقة BLOCKED بغياب الحزمة |
| لغات الواجهة وRTL/LTR | 9 ملفات لغات تشمل الإنجليزية fallback و8 قواميس | نظام i18n، والعربية RTL | اختبارات مفاتيح/متغيرات وتوافق | UNIT_VERIFIED لقواميس اللغات؛ تدقيق مرئي شامل غير منفذ |
| مؤثرات/تغطية البطاقات | نعم | بيانات effects وتوثيقها | تقرير تاريخي بتاريخ 2026-11-09 | ليس إعادة تحقق حالية؛ `coverage/effects.json` أقدم من هذا التدقيق |
| Multiplayer lobby وNostr | نعم | `src/multiplayer/lobby.ts` وما يرتبط به | مراجعة مصدر؛ اختبارات جديدة لحدود الحدث وإغلاق transport مضافة لكن غير مشغّلة | تم تحصين envelope والتحقق من tags/content وحدودها، وأصبح الإغلاق لا ينتظر publish؛ `lobby.test.ts` BLOCKED حتى توفر `nostr-tools`، ولا يوجد تحقق Relay حي |
| تحدي/غرفة خاصة/WebRTC | نعم | Trystero وroom protocol | مراجعة مصدر ووثائق | BLOCKED: لا اختبار browser-to-browser عبر شبكات مستقلة |
| lockstep ومزامنة القرارات | نعم | fingerprints/sequences/timeouts | مراجعة مصدر + focused harness لثلاث حالات Lockstep | إصلاح رفض packet الذي يصل في دور محلي جارٍ؛ تبادل class-level اجتاز، لكن لا تشغيل OCGCore mirrored duel أو WebRTC حقيقي |
| Spectator/watch | نعم | وحدات watch/playback وواجهاته | مراجعة مصدر وبعض اختبارات replay intent | متحقق جزئيًا؛ لم يختبر تدفق live كاملًا عبر WebRTC |
| استئناف المبارزة بعد الانقطاع | غير مدعوم بحسب الوثائق | بعد الانقطاع ينشئ اللاعب غرفة جديدة | وثيقة multiplayer | ACCEPTED_LIMITATION؛ ليس خللًا خفيًا بحسب العقد المعلن |
| Chat / GIF / Emotes | نعم | lobby وduel chat | مراجعة المصدر والوثائق واختبارات ذات صلة لبعض المسارات | لم يختبر مزود GIF خارجيًا أو على متصفح حي |
| TURN credentials | مسار Worker اختياري | `/turn` مع إعداد أسرار Cloudflare | اختبارات Worker المتاحة | endpoint محليًا قابل للاختبار؛ TURN الفعلي BLOCKED دون إعداد Cloudflare |
| Cloudflare Worker / D1 / Relay | نعم | `worker/index.js`, Durable Object, schema/migrations | 9 اختبارات Worker/Relay اجتازت | اختبارات محلية فقط؛ migrations/deploy الإنتاج لم تُنفذ |
| Discord OAuth / session | نعم | مسارات OAuth وsession في Worker | اختبارات حسابات وRoutes | Unit/route verified بقدر المجموعة المتاحة؛ لم يختبر مزود Discord حيًا |
| الإحصاءات/نتائج المباريات | نعم | endpoints وD1 | مراجعة مصدر/اختبارات Worker | النتائج self-reported بحسب التصميم؛ لا anti-cheat خادمي تنافسي |
| Audio/music | موارد وتهيئة موجودة | طبقة التطبيق/المشهد | مراجعة مصدر جزئية | لم ينفذ اختبار صوت/سياسة autoplay على المتصفحات |
| Android / mobile touch | دعم إدخال لمس في المصدر | `DuelScene` وأدوات التفاعل | اختبارات touch utility | جزئي؛ لم يجر اختبار Android فعلي أو matrix مقاسات |
| حفظ الإعداد/اسم اللاعب | نعم | localStorage ومسارات التطبيق | مراجعة مصدر واختبارات محدودة | لا اختبار تعطل/استعادة end-to-end |
| بناء الإنتاج | نعم | `scripts/build.mjs` + TypeScript + Vite | لم يكتمل | BLOCKED بإصدار Node والحزم والحزمة الخارجية |

## ملاحظات تفسيرية

1. `وجود بالمصدر` لا يعني أن المستخدم يستطيع دائمًا الوصول إلى الوظيفة أو أن جميع الحالات مدعومة.
2. اختبارات `src/engine` تثبت سلوك المحاكي القديم/المكتوب بـTypeScript فقط؛ لا تعطي شهادة لمحرك `ocgcore-wasm`.
3. نتائج Worker المحلية لا تثبت تشغيل الخدمات على Cloudflare أو وصول WebRTC بين شبكتين فعليتين.
4. نقص `assets/ocgcore/duel.json.gz` يمنع استنتاج نقص بطاقات أو نصوص بعينها؛ لهذا صُنفت تغطية نصوص البطاقات كحالة محجوبة لا كخلل مثبت.
5. حدود عدم استئناف المبارزة بعد الانقطاع وغياب anti-cheat المركزي موثقة في `docs/MULTIPLAYER.md`، لذلك لا تصنف كأعطال غير متوقعة.

## تحديث الجولة الثانية

- تم تدقيق سياسة UID في إسقاطات اليد وExtra Deck وMZONE/SZONE بعد إعادة الترتيب؛ Passcode المكرر/المخفي لم يعد يستخدم لتخمين النسخة الفيزيائية.
- تم إصلاح فجوة تزامن في Lockstep عند وصول قرار للرقم المحلي الجاري أثناء انتظار واجهة الاختيار.
- أُعيد تشغيل اختبارات CPU policy وfield placement، واجتازت مجموعاتها المحددة؛ لا تُعد هذه شهادة على سلوك CPU أو محرك OCGCore الفعلي.
- لا تزال وظائف المحرك والشبكات الحقيقية، والمتصفح/Android، والبناء الرسمي بحالة BLOCKED حسب القيود الموضحة في `PROJECT_TEST_RESULTS.md`.


## تحديث الجولة الثالثة

- تم تقوية حد الثقة عند استقبال أحداث Nostr في Lobby قبل قراءة أي حقول Relay، مع حدود واضحة للوسوم والمحتوى وتحمّل أخطاء التحقق.
- أصبح `Lobby.close()` يغلق transport بعد مهلة مستقلة حتى عند تعطل نشر رسالة المغادرة؛ الاختبار المضاف ينتظر هذا السيناريو لكنه لم يُشغّل بعد بسبب نقص `nostr-tools`.
- فحص Lockstep مقابل `choices.ts` لم يكشف عدم تطابق مثبتًا في عقد استجابات الاختيار؛ لذلك لم يُغيّر هذا الجزء.

## تحديث الجولة الرابعة — إعادة التحقق من نسخة handoff (2026-11-20)

| الوظيفة | الحالة الحالية | الدليل | الحدود |
|---|---|---|---|
| Ritual selftest validation | PASS — UNIT_VERIFIED | regression 2/2 + selftest 60 duel | selftest للمحرك المحلي، لا OCGCore |
| Legacy CPU simulator Deck pool | PASS — UNIT_VERIFIED | فلترة Decks حسب CARD_MAP واختبار عدم تعديل المصدر | Decks OCG-only تبقى بحاجة اختبار OCGCore الحقيقي |
| اختبارات بطاقات محلية | PASS | 514/514 | محرك TypeScript المحلي وليس قاعدة OCG الرسمية |
| CPU/Fuzz المحلي | PASS | 60 selftest duel و50 fuzz duels | لا يقيس جودة أو صحة CPU على Core الحقيقي |
| Worker/D1 harness | PASS محليًا | accounts 19/19، account routes 4/4، GameRelay 12/12، turn 9/9 | لا Cloudflare Remote/Production |
| i18n | PASS جزئي | 19/20 | فشل supplement بسبب غياب duel.json.gz |
| TypeScript/build | BLOCKED | Node 22 مقابل متطلب 24؛ حزم وأنواع غير مثبتة | لا شهادة build |
| OCGCore/WASM/Lua/CDB | BLOCKED | assets/ocgcore فارغ والتحضير فشل عند GitHub DNS | لا Core tests فعلية |
| Lobby/Nostr/Lockstep network | BLOCKED/NOT TESTED | مراجعة مصدر فقط وغياب الحزم/العميلين | لا WebRTC أو event حي |
| Browser E2E/Android | NOT TESTED | لا Browser runtime فعلي | يتطلب build/متصفح |

تفاصيل الحدود والأوامر في `PROJECT_TEST_RESULTS.md` و`REMAINING_RISKS.md`.

### ملحق الجولة الثانية — Multiplayer response validation

- Race/Attribute response bit-mask validation: موجودة وقابلة للوصول عبر `validResponseFor`; تم إصلاح قبول flags أعلى من 31-bit واختبار helper 4/4. اختبار Lockstep integration الذي يربطها بعقد OCGCore أضيف لكنه BLOCKED لغياب الحزم؛ الحالة UNIT_VERIFIED وليست E2E_VERIFIED.

## تحديث الجولة السادسة — إعادة التحقق من الأرشيف الحالي (2026-11-21)

| الوظيفة | الحالة بعد إعادة التحقق | الدليل | الحدود |
|---|---|---|---|
| Unit tests للمحاكي والواجهة | 198/203 PASS؛ 5 وحدات لم تُحمّل | `audit-evidence/2026-11-21/native_ts_engine_suite.log` | Node loader احتياطي؛ 4 missing packages و`duel.json.gz` غير موجود |
| اختبارات البطاقات | 514/514 PASS | `native_ts_cards_suite.log` | ليست OCGCore |
| Regression helpers | 16/16 PASS | `native_ts_regressions.log` | helper/unit only |
| Legacy CPU | 60 selftest duels + 300 Fuzz duels | `legacy_selftest.log`, `legacy_fuzz_300.log` | محرك TS القديم؛ لا تثبت CPU على OCGCore |
| Worker/D1/Relay | 44/44 PASS محلياً | `worker_44.log` | لا Remote D1 / Cloudflare / Discord OAuth حي |
| Relative import paths | 604/604 في `src` و`tests`؛ 4/4 Worker | فحص مسارات ساكن | لا يحل external dependencies ولا يؤكد build output |
| Runtime UI assets | 123/123 موجود | static asset existence scan | لا Browser network/render proof |
| `npm test`, `npm run check`, build | BLOCKED | `tsx` missing؛ prepare OCGCore يفشل DNS | لا full TypeScript/Vite build |
| OCGCore وmultiplayer peer | BLOCKED / NOT TESTED | assets/dependencies missing | لا OCGCore prompt أو mirrored duel أو WebRTC |
| Browser/Android E2E | NOT TESTED | لم يتوفر تشغيل متصفح/Android | لا E2E_VERIFIED |

تم تصحيح نطاق عد الاستيرادات في هذه الجولة: المسح السابق كان على مجموعة أضيق؛ الفحص الحالي حسب ملفات TypeScript/JavaScript داخل المصدر والاختبارات بلغ 413 + 191 = 604 إحالة نسبية بلا missing.


### تحديث الجولة السابعة — 2026-11-21

| الوظيفة | حالة المصدر الآن | ما ثبت | ما لم يثبت |
|---|---|---|---|
| TURN ICE configuration | loader مستقل ومرتبط بـ`PrivateRoom` و`Spectator` | retry/cache/concurrency/invalid-shape/body-timeout 5/5؛ Worker contract مجموعة 9/9 | ICE/TURN على شبكة عامة وCloudflare remote BLOCKED |
| Multiplayer duel build compatibility | handshake يقرأ `/ocgcore/duel.revision`؛ مولد v3 يضم upstream revision وocgcore-wasm lock identity | URL/format validation وruntime lock parser 6/6؛ syntax 12/12 | إنتاج `duel.revision` بعد trim وبناء/handshake بين عميلين BLOCKED |
| Account/profile/GIF/card-text API body | مستهلكو JSON تستخدم `fetchAndReadWithTimeout` | helper timeout/body regression 6 حالات؛ syntax call sites PASS | backend/API/browser E2E NOT TESTED |


### تحديث الجولة الثامنة — موثوقية تحضير أصول المحرك

| الوظيفة | الحالة | الدليل | الحدود |
|---|---|---|---|
| Cache validity لـ`data.json.gz` و`duel.json.gz` | PASS — UNIT_VERIFIED | `stampedOutput.test.ts` 5/5؛ prepare وtrim يستخدمان helper واحداً | لم ينفذ CDB/Lua preparation أو trim فعلياً في غياب Node24/deps/assets |
| Multiplayer TURN recovery | PASS — UNIT_VERIFIED | `turnServers.test.ts` 6/6 وWorker contract 9/9 | لا Cloudflare أو ICE relay حي |
| Duel build fingerprint | FIXED / UNIT_VERIFIED | `duelRevision` + `ocgcoreRuntimeIdentity` tests 6/6 | لا dist asset أو peer handshake حقيقي |
| JSON response body deadlines | PASS — helper UNIT_VERIFIED | `fetchWithTimeout.test.ts` 6/6 | لم تختبر شاشات API في Browser |


## تحقق إعادة التنفيذ — 2026-11-21

| المجال/الميزة | الحالة الحالية | مستوى الدليل |
|---|---|---|
| تثبيت الحزم وتشغيل البيئة | PASS | Node 24.22.3؛ npm ci وnpm ls نجحا، مع تحذير esbuild scripts غير المعتمد. |
| إنشاء حزمة OCGCore | PASS | مصادر revisions المثبتة؛ 14,714/13,532/837 للبيانات الكاملة و3,343/2,683/837 لحزمة المبارزة؛ gzip وSHA موثقان في سجل الاختبارات. |
| TypeScript + Vite production build | PASS | build شغّل tsc ثم Vite؛ تحذير chunk size >500KB. |
| اختبارات الوحدة | PASS | `npm test` 787/787. |
| selftest/CPU القديم | PASS (نطاق محدود) | 60 مباراة للمحاكي القديم؛ لا يثبت CPU على OCGCore. |
| OCGCore WASM الفعلي | FAIL | 11/19؛ ثمانية فشل موثقة في PROJECT_TEST_RESULTS.md. |
| تكامل اللعبة/CPU/lockstep/replay | FAIL | 38/54؛ 16 فشل تشمل OCGCore والمزامنة والمشاهدين. |
| Fuzz/smoke | PASS جزئي | fuzz 300 وsmoke 2,408 بطاقة؛ coverage النهائي تعطل لغياب online-cards.json. |
| معاينة Browser | PASS محدود | Chromium headless وHTTP للأصول؛ لا رحلة duel تفاعلية. |
| Multiplayer بين عميلين وICE/TURN | NOT TESTED | لا إثبات handshake/mirrored duel/data-channel/relay candidate حقيقي. |
| Worker محلي مقابل Cloudflare/D1 وDiscord OAuth | BLOCKED | لا preview authorization/test credentials؛ لم يُتصل بالإنتاج. |
| Android | BLOCKED | لا محاكي أو جهاز اختبار. |
| Baseline/patch | BLOCKED | ZIP المصدر دون Git أو recovery.


**إضافة دليل CPU — 2026-11-21:** اجتاز `npm run fuzz:ocgcore` 100 مباراة كاملة باستخدام OCGCore WASM الحقيقي وCDB/Lua pinned؛ 100/100 أنهت المبارزة، متوسط 36.1 دوراً، 0 مشاكل. التصنيف: INTEGRATION_VERIFIED لسيناريو fuzz CPU مقابل قرارات بشرية عشوائية فقط؛ لا يثبت بقية حالات cards/strategy أو multiplayer بين عميلين.


## إعادة تقييم الميزات بعد إعادة الاختبارات ذات البذور الثابتة — 2026-11-21

| الوظيفة | الحالة الحالية | الدليل والحدود |
|---|---|---|
| أصول OCGCore/CDB/Lua | PASS لتحضير الأصول من revisions المثبتة | counts والبصمات في `PROJECT_TEST_RESULTS.md`؛ هذا لا يثبت صحة كل تفاعل |
| OCGCore/WASM الحقيقي | **FAIL / INVESTIGATING** | 12/19 في تشغيلين ثابتين؛ سبعة إخفاقات مطابقة. لا يمكن إعلان توافق البطاقات/الـprompts |
| تكامل CPU/Lockstep/Replay/Spectator | **FAIL / INVESTIGATING** | `test:integration` 38/54 في تشغيلين؛ 16 إخفاقًا متطابقًا. ليس اختبار عميلين مستقلين |
| Unit/build/legacy simulator | PASS ضمن الحدود | `npm test` 787/787، build TypeScript/Vite PASS مع تحذير chunk، selftest/fuzz المحلي ناجحان؛ المحاكي المحلي ليس OCGCore |
| WebRTC بين عميلين وICE/TURN حي | NOT TESTED | لا متصفحين/شبكتين مستقلتين ولا اختبار ICE candidate |
| Cloudflare Preview/D1/Discord OAuth | BLOCKED / NOT TESTED | لا تفويض أو اعتماديات اختبار؛ لا اتصال بالإنتاج |
| Browser تفاعلي/Android/performance profiling | NOT TESTED | صفحة production حُمّلت headless فقط؛ لا رحلة لعب أو جهاز Android أو heap/CPU profile |

إضافة البذور محصورة في fixtures ولا تغيّر القواعد أو assertions. القائمة الكاملة للأخطاء المتكررة وسجلاتها في `PROJECT_TEST_RESULTS.md`.

## Current evidence reconciliation — CI #886 (2026-12-08)

The feature rows above contain historical statements dated 2026-11-21 and must be read as a dated snapshot, not as the current CI state. The latest workflow is [CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935); detailed measurements are in `AUDIT/RECONCILIATION_2026-12-08_CI886.md`.

| Feature / system | Current verified status | What is actually established | Remaining boundary |
|---|---|---|---|
| Node 24 dependencies / OCGCore data preparation | PASS in CI #886 | Clean npm ci; pinned data preparation; trimmed bundle generated | Reproducibility on local developer devices is not this CI result |
| Unit tests | PASS 867/867 | Current test suite in #886 | Not complete behavioral coverage of all cards |
| OCGCore / duel integration | PASS 162/162 | Real pinned OCGCore WASM integration tests | Does not cover every rules edge/card |
| Seeded Core fuzz | PASS 100/100 | 71,639 prompts/responses; no rejection/unanswered, and projection/UID mismatch gates zero | Observed cards are not a correctness proof for every card |
| CPU benchmark | PASS 100/100 | 50 mirrored pairs; Hard 79 / Normal 21 | Depth-1 heuristic only, no tree search; not broad strategic validation |
| Production bundle | PASS | CI build created dist | Bundle-size warnings >500 kB; performance profiling open |
| Deck-top rendering | PASS 12/12 Chromium cases | Real app/Phaser DuelScene visibility projection cases | Not a full duel journey or all screen route validation |
| Card image loading | PASS 9/9 Chromium cases | Production loader + Phaser TextureManager with controlled local responses | External CDN, real-art correctness and licensing not proven |
| Local multiplayer / Worker / WebRTC | PASS 39/39 | Local workerd + Durable Object + local relay + Chromium peers + real OCGCore duel | Empty ICE server list; no public STUN/TURN, Internet NAT, Production, or separate-device validation |
| DeckEditor tested entry/CRUD flows | PASS — CI #903 Chromium 25/25 | Title → Deck Builder; Setup → Edit Deck → Back; create/add/remove; Limited/Forbidden; save/rename/reopen/full reload; dirty/keep/discard | Delete deck, Import/Export, all app routes and actual Settings changes/saved preferences are not covered |
| Mobile DeckEditor six-column list | PASS — CI #903 Chromium 390×844 | Six columns; native vertical scrolling; incremental append 48→96; tabs reachable | Chromium emulation only; no Android/WebView, low-memory or physical-device soak test |
| Data / localization / artwork | PARTIAL | Latest manifest counts and gaps are recorded in reconciliation | 9 CDB unavailable, 16 name-only unverified, 11 Arabic passcode gaps, 7 no-passcode Arabic, 0 runtime art refs, 3 local matches, CDN/license not verified |
| OCGCore message matrix | REVIEW REQUIRED | 94 types, 15 static flags | Flags are not confirmed defects; trace each through actual runtime |
| External services / Android / offline / accessibility | NOT TESTED / BLOCKED | No #886 external credentials/public relay/device runs | Public TURN/NAT, Cloudflare production/D1, live OAuth/Nostr, Android, offline cold-start, RTL/accessibility, sustained profiling |

**Important disposition:** DeckEditor reachability and the listed create/edit/save/reopen/mobile flows are now PASS in CI #903 (25/25 Chromium scenarios). This supersedes the older #886-only statement. Do not extend this pass to Delete, Import/Export, every route/settings action, Android or production flows.


## Current audit-point baseline — 2026-12-08

The current audit-point history is consolidated in `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`. Its numbering is separate from Phase 0–100, Git commits and CI workflow run numbers. The last 250 Actions run count in CI886 reporting is supplemental and is not the range of conversational audit points requested.

Current boundary: DeckEditor tested entry paths and six-column mobile layout are verified by CI #903; the rest of full-app navigation, settings behavior, delete/import/export and Android behavior remain outside the test.


## Current evidence addendum — CI #943 (2026-12-09)

| Feature / system | Latest verified status | Exact evidence | Remaining boundary |
|---|---|---|---|
| Unit suite | PASS 867/867 | CI #943, tested HEAD 70fb616ecb6a2a4380c65da0a04e5f520483b88e | Not exhaustive behavioral coverage |
| OCGCore integration | PASS 171/171 | Real pinned OCGCore/WASM; CI #943 | Does not cover every card or rules edge |
| cancelledCpuAttacks natural cancellation + MZONE leave/return | BOUNDED PASS | CI #939: natural Hint 549 creates marker; same-turn MZONE leave/return clears it | Does not itself assert second attack offer after return |
| cancelledCpuAttacks + REMOVE_CARDS | BOUNDED PASS | CI #943: natural Hint 549 cancellation, real raw REMOVE_CARDS at duel.update, marker/card removed after adapter application | Test-only in-memory effect carrier; does not prove re-entry after removal or official Compulsory effect |
| Seeded OCGCore Fuzz / CPU benchmark / build | PASS gates in CI #943 | All corresponding workflow steps completed successfully | Do not infer exhaustive card correctness or optimal CPU play |
| Browser / local networking / manifest / message matrix | PASS gates in CI #943 | Deck-top, DeckEditor desktop/mobile, Phaser loader, local Worker/WebRTC/Lockstep, manifest and 94-type matrix generated | Public STUN/TURN/NAT, Production, Android/WebView, full routes/settings, offline/accessibility remain open |
| OCGCore message matrix | REVIEW REQUIRED | 94 types / 15 handler-review flags | Flags are not confirmed defects |
| Card/Fuzz provenance | PARTIAL | Manifest 3,208 IDs; manifest Fuzz-observed 648 | Raw Fuzz 651 vs manifest 648 requires identity reconciliation |
| Audit point range #964–#1013 | PARTIALLY RECONSTRUCTED | Master Appendix M, Handoff §§25–66, audit-point reconciliation | #978 UNRECONSTRUCTED; #1013 docs-only; not one-to-one per number |

PR #2 remains Draft/Open/Not merged; main unchanged. See AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md and the authoritative NEXT_STEPS.md order.


## Latest evidence reconciliation — CI #952 (2026-12-09; supersedes older dated snapshots above)

| Feature / system | Latest verified result | Exact boundary still open |
|---|---|---|
| Unit / OCGCore integration | 869/869 Unit and 171/171 real pinned OCGCore integration PASS in CI #952 | Does not prove every card, script, ruling or all interactions |
| Seeded Core fuzz | 100/100 duels, 71,639 prompts/responses, 0 rejects/unanswered, 71,739 snapshots, 7,247 UID checks, 2,948,806 projected cards, zero mismatch gates | Fuzz sampling is not exhaustive card correctness; raw 651 vs Manifest 648 identity delta is unresolved |
| CPU benchmark | 100/100; Hard 79 wins/21 losses, Normal 21/79; no draws/rejections | Depth-1 heuristic only; strategy, archetype matchup and broader Elo comparison remain open |
| Browser routes / Settings / Duel | 24/24 PASS; real routes, settings persistence and Phaser DuelScene lifecycle | Chromium route run; no physical touch or Android/WebView certification |
| DeckEditor IO | 17/17 PASS for YDK/YDKE/share import, invalid/oversized rejection, export, delete and reload persistence | Does not cover every import/export edge or physical file picker |
| DeckEditor desktop/mobile and Deck-top | Existing browser regressions pass; Deck-top 12/12 | Mobile viewport is emulation; live effect touch flows and real Android hit-testing remain open |
| Card-image loading | Phaser loader 9/9 PASS against controlled local responses | Does not prove all remote art availability, offline local assets or image licensing |
| Local multiplayer | Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep 39/39 PASS with real local Chromium peers and OCGCore | Local host candidates only; public STUN/TURN/NAT, separate physical networks/devices and Production services remain open |
| Data and localization | Manifest 3,208 IDs; 3,183 exact CDB matches; 16 name-only; 9 unavailable; Arabic gaps 11 + 7; 775 source image refs / 0 runtime refs / 3 local matches | Provenance and translation gaps remain; image source/license and local resource-pack coverage unresolved |
| OCGCore message matrix | 94 types; 15 handler-review flags | Flags are review queue, not 15 confirmed bugs; trace each producer/consumer |
| Audio/music and browser autoplay | Volume/mute preference persistence is verified in P0 | Actual playback, autoplay restrictions, scene teardown and mobile audio policy not verified |
| GIF/chat/emotes/avatar/flags | Source paths and fallback behavior are documented in `docs/MULTIPLAYER.md` | External providers, actual media bytes, licensing, privacy, CORS/cache and Offline fallback need validation |
| Offline and physical mobile | NOT VERIFIED as complete | Service Worker/resource packs/cold start/Airplane mode, Android/WebView physical device, PSS/RSS/FPS/thermal/soak tests remain open |

P0 browser acceptance is closed only for the scenarios listed in CI #952; see `AUDIT/RECONCILIATION_2026-12-09_CI952_ROADMAP.md`. The authoritative future order and acceptance criteria are in `NEXT_STEPS.md`. PR #2 remains Draft/Open/Not merged; main unchanged.


## Latest evidence reconciliation — CI #992 (2026-12-10; supersedes the CI #952 overlay above)

This addendum updates only the evidence layer. The original 2026-11-21 feature review and the CI #886/#903/#943/#952 historical reconciliations remain preserved. A passing gate updates only the scenarios it actually exercised; it does not convert untested device, offline, external-service or card-rule coverage into PASS.

| Feature / system | Latest verified result | Exact evidence | Remaining boundary |
|---|---|---|---|
| Unit suite | PASS 869/869 | CI #992, tested code/test HEAD `9f4507f5870de254291651bda470bd79f19558c9` | Not exhaustive behavioral coverage |
| OCGCore / duel integration | 172 PASS; one diagnostic case intentionally skipped in the general gate and executed separately | CI #992; dedicated diagnostic Run 27 | Not every card, prompt, ruling or interaction |
| Seeded Core fuzz | PASS 100/100; 71,639 Prompt/Response; 0 rejected/unanswered; 71,739 snapshots; 7,247 UID checks; 2,948,806 projected-card checks without mismatch | CI #992 | Sampling is not exhaustive; raw 651 vs manifest 648 identity delta remains unresolved |
| CPU benchmark | PASS 100/100; 50 mirrored pairs; Hard 79–21; Normal 21–79 | CI #992 | Depth-1 heuristic only; no proof of strategic completeness or optimal play |
| Production build | PASS | CI #992 | Does not establish Android/APK release readiness |
| Browser routes / Settings / Duel | PASS 24/24 | CI #992 | Chromium coverage only; not physical-device certification |
| DeckEditor IO | PASS 17/17 | CI #992 | Not every import/export edge or physical file-picker behavior |
| Deck-top | PASS 12/12 | CI #992 | Not all scenes or complete duel journeys |
| Phaser image loader | PASS 9/9 | CI #992 | Controlled local responses; not complete remote art, licensing or offline resource proof |
| DeckEditor desktop/mobile | PASS in the recorded browser gate | CI #992 | Mobile viewport/emulation is not physical Android/WebView |
| Local multiplayer | PASS in local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep gates | CI #992 | No public STUN/TURN/NAT, separate physical networks or Production proof |
| MUST_ATTACK / Staunch Defender target disappearance | BOUNDED_PASS | Real pinned-Core test; target destroyed, no illegal decoy target, phase exit available | Does not close other effect sources, Replay, attacker departure or natural RETRY |
| SELECT_SUM | PARTIAL / NOT_PROVEN | Diagnostic Run 27: two real Puppet Magic duels; Core candidate-order trace aligned; legal choices accepted | Mixed-zone/controller/mandatory-group scenario remains next; no production bug demonstrated |
| OCGCore message matrix | 94 types / 15 review_required flags | Current generated matrix and CI #992 evidence | Review flags are not 15 confirmed bugs |
| Card/data provenance | PARTIAL | Manifest 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact matches; 16 name-only; 9 unavailable; Arabic gaps 11 + 7; 775 source image refs / 0 runtime refs / 3 local matches | 651 raw Fuzz-observed vs 648 manifest-observed still requires identity reconciliation |
| Android / Offline / physical devices | NOT VERIFIED as complete | No physical Android/WebView or offline cold-start acceptance in CI #992 | Service Worker/resource packs/Airplane mode/physical touch/low-memory remain open |
| Public networking / Production services | NOT PROVEN | CI #992 local gates only | Public NAT/STUN/TURN, Cloudflare Production/D1, live OAuth/Nostr and relay trust remain open |
| Privacy / performance / release | NOT COMPLETE | No comprehensive current release gate | Profiling, memory/thermal/soak, privacy/security and release acceptance remain open |

**CI provenance:** [CI #992](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48544708806), Job `149145656324`, tested HEAD `9f4507f5870de254291651bda470bd79f19558c9`; Artifact `16404818802`, SHA-256 `e7475c5c47330674da408afb8b537d931e87d1325e174ff409451c2271872b08`.

**SELECT_SUM provenance:** [Diagnostic Run 27](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48544708815); detailed report `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`.

The next engine test is SELECT_SUM mixed-zone / mixed-controller / mandatory-group using a real supported card/script scenario. Do not repeat the completed Puppet Magic ordering diagnostic or modify production code without a reproducible Core mismatch.


## Latest evidence reconciliation — CI #1004 + SELECT_SUM Diagnostic Run #39 (2026-12-10; supersedes the CI #992 overlay above)

| Feature / system | Latest result | Evidence | Remaining boundary |
|---|---|---|---|
| Unit suite | PASS 869/869 | CI #1004 | Not exhaustive behavioral coverage |
| OCGCore / Duel integration | 172 PASS, 0 FAIL, 1 diagnostic-only SKIP | CI #1004 | One separate trace-only case; not every card/ruling/interaction |
| Seeded Core Fuzz | PASS 100/100; 71,639 prompts/responses; 0 rejected/unanswered; 71,739 snapshots; 7,247 UID; 2,948,806 projected checks; 0 field/chain mismatches | CI #1004 | 651 observed vs 648 manifest; 28 raw chain count differences; 7 terminal-WIN sessions lacked separate CHAIN_END |
| CPU benchmark | PASS 100/100, 50/50 valid mirrored pairs; Hard 79–21 vs Normal 21–79 | CI #1004 | One-ply heuristic only, no tree search or external-bot comparison |
| Production build | PASS | CI #1004 | Does not establish mobile release readiness |
| Browser routes / Settings / Duel | PASS 24/24; pageErrors empty | CI #1004 | CI #1002 recorded one transient `video_id` error; not reproduced in #1004. Not physical Android/WebView |
| DeckEditor desktop/mobile | PASS, 25 scenarios | CI #1004 | Chromium emulation, not physical device |
| DeckEditor IO | PASS 17/17 | CI #1004 | File-system and clipboard platform variations remain |
| Deck-top | PASS 12/12 | CI #1004 | Does not cover all Duel UI flows |
| Phaser image loader | PASS 9/9 | CI #1004 | Controlled sources; not full remote art/offline/licensing proof |
| Local multiplayer | PASS 39/39 Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep | CI #1004 | Local relay/empty ICE list only; no public NAT/STUN/TURN |
| MUST_ATTACK / Staunch Defender | BOUNDED_PASS for its exact prior test | Real pinned-Core case | Other effect groups/source/attacker departure/replay/natural RETRY open |
| SELECT_SUM overall | PARTIAL / NOT_PROVEN | Run #27 Puppet Magic ordering + Run #39 authentic Tokusano Mixed Zone | Two Mixed Zone cases are BOUNDED_PASS only; mixed-controller, mandatory-group, full pointer/order matrix remain open |
| Card/data manifest | PARTIAL | 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB; 16 name-only; 9 unavailable; Arabic 11 missing + 7 without passcodes; 775 source refs / 0 runtime refs / 3 local matches | 651 vs 648 Fuzz provenance remains unresolved |
| OCGCore message matrix | 94 message types; 21 prompt cases; 57 update cases; 13 answer branches; 15 review_required | CI #1004 | Review flags are not 15 confirmed bugs |
| Background music / YouTube | No recurring route error in #1004; pageErrors empty | CI #1004 after test-only stack-capture addition; previous CI #1002 one-off pageerror | Candidate reads in `src/app/music.ts` unguarded; not attributed or fixed; real playback/offline/autoplay unverified |
| Android / Offline / physical devices | NOT VERIFIED complete | No physical device or cold-start acceptance in CI #1004 | Android/WebView, Airplane mode, resource packs, low-memory/touch/thermal |
| Public networking / production services | NOT PROVEN | CI #1004 local tests only | Public NAT/STUN/TURN, production namespaces, OAuth/Nostr and trust/signature checks |
| Privacy / performance / release | NOT COMPLETE | No full release gate | Security/privacy audit, profiling, memory/thermal/soak, release criteria |

**CI #1004 provenance:** [workflow](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988627), Job `149242299555`, HEAD `ae97204636293a391faee5ae5ead3f62373ad6df`; artifact `16419070419`, SHA-256 `e3189cdaba700e7759a2d1d3cc92435ccdd77fe9fa85f84c9d4f0f2a46dc70d2`.

**SELECT_SUM Mixed Zone provenance:** [Diagnostic Run #39](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988804), artifact `16417921233`; extracted strict JSON SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`. See `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`.

Next engine fixture: authenticate SELECT_SUM mixed-controller or non-empty mandatory-group behavior from a real official card script. Do not close SELECT_SUM or change production on the strength of these two cases.


## Revalidation of documented branch head — CI #1007 / Diagnostic Run #42

## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.


## Latest branch-head validation — CI #1010 / Diagnostic Run #45

## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.


---

## Current follow-up — ANNOUNCE_CARD and Terra Firma prompt provenance (13 December 2026)

- CI #1156 on exact HEAD `36ae7f5a889381474f4a8ad2a1d663f7e88aa745` passed 24/24 workflow steps. Unit 869/869; OCGCore/Duel integration 182 passed, 0 failed, 2 diagnostic-only skipped; fuzz 100/100; production build and browser/local-networking suites passed.
- The ANNOUNCE_CARD evaluator test covers arithmetic, logical/bitwise/shift operations, metadata predicates, getter opcodes, ISSETCARD subtype matching, alias/token flags and special-card exceptions. This remains evaluator-level coverage, not exhaustive live-script/human/CPU/Lockstep parity.
- The pinned Terra Firma Gravity script registers MUST_ATTACK and MUST_ATTACK_MONSTER only. It does not call SELECT_CARD.
- Fourteen captured SELECT_CARD prompts were player 0, hint 501, seven Mirror Force candidates (44095762). The forced-target prompts were player 1, hint 549, with only Elemental HERO Terra Firma (74711057). The origin of the hint-501 prompts remains unresolved.
- TASK-004 / FND-003 remain OPEN / PARTIAL. Next evidence step is to instrument the hint-501 SELECT_CARD writer/caller and record full candidate locations and origin.



---

## Correction — Terra Firma fixture hint-501 prompt source (13 December 2026)

The 14 player-0 `SELECT_CARD` prompts are **end-phase hand-limit discards**, not Terra Firma Gravity target prompts:
- Pinned `ygopro-core` `processor.cpp`, Adjust case 20 checks hand size above the limit (default 6), sets `core.select_cards` to the full hand, sends hint 501, and requests exactly `hd - limit` cards through `Processors::SelectCard`.
- Pinned CardScripts `constant.lua` defines `HINTMSG_DISCARD = 501`; `HINTMSG_CONFIRM = 526`.
- The fixture logged 14 player-0 prompts with seven Mirror Force candidates and min=max=1, matching one discard from a seven-card hand.
- Forced attack targets are separately player 1 / hint 549 / Elemental HERO Terra Firma only. Terra Firma Gravity's script contains no SELECT_CARD call.
- The integration test now asserts the hint-501 prompt shape. Broader ANNOUNCE_CARD parity across live scripts, human, CPU and Lockstep remains open.


---

## Follow-up — CI #1159 app-job pass and Project Control generated-view diagnosis (13 December 2026)

- CI #1159 application-quality job passed all steps on `fa4a3ccf8e1b52de01a27dc816c8f966adfabd14`: unit 869/869; integration 182 passed, 0 failed, 2 diagnostic-only skipped; real-Core fuzz 100/100; build, browser and local-networking suites passed.
- The new real-Core assertion classifying hint-501 player-0 prompts as one-card hand-limit discards passed.
- Overall workflow #1159 is still FAILURE because Project Control detected four stale generated views; this is a documentation/control gate failure, not an application test failure.
- Diagnostic #194 passed 15/15 and 2/2 focused tests; artifact #16668313848, SHA-256 `d06dae7ce81eb9c9a3460c3b72954adc0e7aad6d3ae75d0b9f266a3923b77975`.
- The project-control script now prints the canonical source digest even when stale views cause --check to fail, making the next regeneration deterministic.



---

## Follow-up — CI #1160 application-quality result and Diagnostic #195 (13 December 2026)

- CI #1160 application-quality job passed 24/24 steps on exact HEAD `100b501109b3d11ca50302f332b1cbf5be274eeb`: unit 869/869; integration 182 passed, 0 failed, 2 diagnostic-only skipped; fuzz 100/100; CPU benchmark, build, browser and local-networking suites passed.
- The new Terra Firma hand-limit assertion passed; all 14 logged prompts matched player 0 / SELECT_CARD / hint 501 / min=max=1 / seven Mirror Force candidates.
- Overall workflow #1160 remains FAILURE only because Project Control still detected four stale generated views.
- Diagnostic #195 passed 15/15 and 2/2 focused tests; artifact #16669287988, SHA-256 `863c4652c653199b7eb73da9d478deab2c7645bd46ba52a2504d4b8e30bda3a3`.



---

## Verified checkpoint — CI #1162 / Diagnostics #196–#197 (13 December 2026)

- CI #1162 passed 24/24 application steps and all required gates: Project Control 5/5, source-scope 5/5, unit 869/869, integration 182 passed / 0 failed / 2 diagnostic-only skipped, real-Core fuzz 100/100 with 0 rejected responses, CPU benchmark, build, browser acceptance, local networking, coverage and message matrix.
- Project Control validated 159 records and all five generated views; digest `3fb315c11a679699363afa70b8d922111f8a744412c0064ba43865fe3757c246`.
- Coverage artifact #16669556954, SHA-256 `f03d8dd54b625b3e616bcb2d20599da800d61bbe057b593d8c4fd7e7fea27471`.
- Diagnostics #196 and #197 each passed 15/15 steps and 2/2 focused real-Core tests. Artifacts #16670050005 (SHA `a67882abaf6a833b2ae16d97032300be3c83a733d2f6a6c8afe94498578f5047`) and #16669299323 (SHA `2a0381415860523030dc9e36d1fb4facf04e818ccd6d2d012f39d63f40a5b38d`).
- SELECT_SUM retry count [0,1] includes one deliberately injected invalid response in the diagnostic's `rejectFirst` branch; it is not a spontaneous order defect. Synthetic mandatory-card instrumentation remains API-contract-only. Ferret Flames is the authentic official opponent-side greater-sum proof; no official live non-empty mandatory caller is established.
- Terra Firma's 14 hint-501 prompts are verified hand-limit discards, with a passing real-Core assertion. TASK-004 next targets Mind Crush compound AND/NOT, Question opponent-side and Lockstep invalid-response/Core-RETRY tests.
- Main untouched; PR #2 remains draft/open; no production behavior changed.


---

## ANNOUNCE_CARD / SELECT_SUM follow-up — 13 December 2026

- CI #1170 on exact HEAD `7849d0b07bdeb2e2bf85e98283074d320de12395` passed 24/24; unit 869/869; integration 185 passed, 0 failed, 2 diagnostic-only skipped; real-Core fuzz 100/100, 0 rejected responses; build, CPU benchmark, browser and local networking passed.
- Real pinned-Core ANNOUNCE_CARD tests now cover D.D. Designator (human+CPU), Prohibition (CPU/unfiltered), Mind Crush (human/compound TYPE_EXTRA AND TYPE_MONSTER NOT), and Question (opponent-side CPU/TYPE_MONSTER). Lockstep accepts the response shape, then pinned Core rejects an illegal non-monster declaration with RETRY and accepts the legal recovery. TASK-004 DONE within this reviewed scope; FND-003 resolved within scope.
- The official pinned CardScripts revision scan covered 18 official SelectWithSumEqual and 5 official SelectWithSumGreater call sites; none supplies a non-empty mandatory SELECT_SUM group. The two official SetSelectedCard scripts use CheckWithSumGreater inside SelectUnselectGroup. TASK-003 remains OPEN / PARTIAL / NOT PROVEN; next work is reachable zero-contribution/packed alternative and mixed-controller/pointer/zone cases.
- Diagnostic #205 passed 15/15 and 2/2 focused tests; Ferret Flames opponent-side greater-sum, Puppet Magic exact-sum and Tokusano mixed-zone bounded cases passed. The one Puppet Magic RETRY is deliberately induced by the negative-control response.
- The 15 OCGCore message-matrix flags remain review items, not confirmed defects; TASK-005 is next after TASK-003.


---

## ANNOUNCE_CARD closure and SELECT_SUM/CDB follow-up — 13 December 2026

- CI #1170 passed 24/24 with 185 integration tests passing, 0 failing and 2 diagnostic-only skips. TASK-004 / FND-003 are DONE / RESOLVED_WITHIN_REVIEWED_SCOPE after real-Core D.D. Designator, Prohibition, Mind Crush, Question and Lockstep legality/RETRY coverage.
- CI #1175 on exact HEAD `766a575a4b6f29dd843ff59dbce1b2c500413396` passed 24/24: unit 869/869; integration 185 passed, 0 failed, 3 skipped; real-Core fuzz 100/100, 0 rejected; CPU benchmark, production build, browser acceptance, local networking and coverage/matrix passed.
- The third integration skip is the Drytron Mu Beta Fafnir overlay-material SELECT_SUM scenario. Pinned official `official/c1174075.lua` grants extra Ritual materials from its own Xyz overlay group, but the current pinned CDB lacks original rows for Fafnir, Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei. No synthetic rows were introduced. The path remains NOT_RUNTIME_PROVEN and is tracked in TASK-007.
- CI #1172/#1173 exposed the test's catalog dependency and the missing CDB rows; #1174 was a temporary TypeScript syntax error. These were corrected/classified as test/data setup issues; final CI #1175 passes with an explicit skip.
- Diagnostics #207–#210 passed 15/15 steps and 2/2 focused real-Core tests. Ferret Flames opponent-side greater-sum accepted two 3000-ATK candidates against threshold 5000 without Core RETRY.
- TASK-003 remains OPEN / PARTIAL / NOT PROVEN: no official live non-empty mandatory SELECT_SUM caller; continue only reachable zero-contribution/packed-alternative and mixed-controller/pointer/zone branches. TASK-005 is next after TASK-003.
- No production, CDB, Lua, Core, WASM or UI behavior changed.


---

## Follow-up — Project Control retry #1176, final check #1177 and Diagnostic #211

- [CI #1176](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49122915992) passed source-scope detection but failed Project Control because four generated views still carried an incorrect source digest: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `OPEN_ITEMS.md` and `PROJECT_MINDMAP.svg`. The Mermaid mindmap was already current. This was a documentation-generation mismatch; the application job was skipped.
- The validator printed the canonical digest `245ceb1d82d4fae2f382fb2da784631b7e3c40d93593b4a42c059ce48d0612b9`. The four views were regenerated against that exact digest.
- [CI #1177](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49123083505) then passed Project Control 5/5 and source-scope detection; it validated 183 run records and all five generated views current. The full application job was skipped correctly for docs/control-only changes.
- [Diagnostic #211](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49122915681) passed 15/15 steps and 2/2 focused real-Core tests; artifact #16679453522, SHA-256 `68fea7f2d80163690d4c6dda2d8d10789326ff948e8aa11865d56ae560d00f45`. Natural Puppet Magic exact-sum had retryCount=0. The permuted negative-control branch deliberately sent an incomplete response and observed Core RETRY before valid recovery. Two authentic Tokusano mixed-zone cases had retryCounts [0,0]. Synthetic mandatory-group instrumentation remains API-contract-only, not official caller evidence. Ferret Flames opponent-side greater-sum passed with Core retryCount=0.
- TASK-003/FND-002 remain OPEN / PARTIAL_NOT_PROVEN. No production change; main and PR #2 unchanged.


---

## SELECT_SUM packed alternative — bounded real-Core proof (13 December 2026)

- Ritual Raven (34334692) + End of the World (8198712) + Demise (72426662) reached an authentic pinned-Core exact SELECT_SUM prompt for amount 8.
- Ritual Raven carried raw packed amount 65544 = alternatives [8,1]. Blue-Eyes (amount 8) was a second candidate; the test selected Raven alone. Adapter/Lockstep accepted, Core accepted with zero RETRY, Demise was summoned and Raven reached a Graveyard.
- CI #1182 passed 24/24; Diagnostic #217 passed 15/15 and 3/3 focused real-Core tests. Evidence: `AUDIT/RECONCILIATION_2026-12-13_CI1182_DIAGNOSTIC217_RITUAL_RAVEN_PACKED_SUM.md`.
- Scope remains bounded: no official non-empty mandatory caller, mixed-controller SELECT_SUM, all zero-contribution/pointer/zone branches or universal effect parity established. TASK-003 remains OPEN / PARTIAL / NOT PROVEN; no production behavior changed.


---

## 14 December 2026 — Benghalancer original Link-value exact-sum path

- New real-Core integration test: `tests/integration/ocgcore-select-sum-link-value.test.ts`. It uses the pinned original Benghalancer script (73345237), Link Summon from Melias Link-3 + Sunseed Genius Loci, original Dark Hole to send Benghalancer to the Graveyard, then the original `SelectWithSumEqual(Card.GetLink,4,2,4)` effect with Melias Link-3 + Dryas Link-1 as cost.
- Core emitted exact SELECT_SUM amount 4, min 2, max 4, no mandatory cards. Hard CPU selected both candidates; Adapter and Lockstep accepted; Core accepted with zero RETRY; both materials were banished and Benghalancer was revived.
- [CI #1199](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420) passed 24/24: unit 869/869, integration 187 passed / 0 failed / 3 skipped, fuzz 100/100, CPU benchmark, production build, browser and local-network suites. [Diagnostic #234](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409) passed 15/15 and 3/3 focused tests.
- This adds one authentic exact Link-value path; it does not close overall SELECT_SUM parity. No official non-empty mandatory caller, cross-controller path, zero-contribution or exhaustive pointer/zone coverage is proven. Fafnir remains skipped because four original pinned CDB rows are absent.
- TASK-003 / FND-002 remain OPEN / PARTIAL_NOT_PROVEN. Next source-backed candidate: Protectcode Talker (c58036229.lua), after verifying all required original pinned CDB rows. No production change.

 
## 14 December 2026 — Protectcode Talker exact Link-value SELECT_SUM

- [CI #1201](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324) passed 24/24 on exact HEAD `6dfbbba31a540dba0f7e59cf3029d06e6106616c`; new integration test `tests/integration/ocgcore-select-sum-link-value.test.ts` passed with original pinned Protectcode Talker, Firewall Dragon, I:P Masquerena, Linkuriboh and Forbidden Droplet rows/scripts.
- Live Core prompt: SELECT_SUM amount 3, min 1, max 3, no mandatory cards; only I:P Link-2 and Linkuriboh Link-1; CPU/Adapter/Lockstep accept; Core zero RETRY; both materials banished and Protectcode revived.
- Diagnostic #236 separately passed the Puppet Magic, Ferret Flames and Ritual Raven diagnostics; it did not execute Protectcode.
- SELECT_SUM remains PARTIAL / NOT_PROVEN. No official non-empty mandatory caller, same-prompt mixed-controller, zero-contribution packed half or exhaustive pointer/zone parity established.

 
## 14 December 2026 — Level Resist Wall Deck-zone exact-Level SELECT_SUM

- [CI #1203](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878) passed 24/24 on exact HEAD `48b04f4a85ce4781f4ae605db66df6f4fd210072`; new real-Core integration test uses original Level Resist Wall (86133013) and Dark Hole (53129443).
- Player 1's original Dark Hole destroys player 0's face-up Battle Ox (Level 4) on a real opponent turn. The original trap emits SELECT_SUM amount 4/min 1 with exactly two physical Skelengel Level-2 candidates from player 0's Deck. Hard CPU, Adapter and Lockstep accept; Core zero RETRY; both cards are Special Summoned face-up in Defense.
- [Diagnostic #238](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882) separately passes Puppet Magic, Ferret Flames and Ritual Raven; it does not run Level Resist Wall.
- This is one authentic Deck-zone Level-sum branch. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN; mandatory, same-prompt mixed-controller, zero-contribution and exhaustive pointer/zone behavior remain unproven.

# تقرير المرحلة 71 — Browser/Phaser visual E2E لـDECK_TOP

**التاريخ:** 26 نوفمبر 2026 (بتوقيت بغداد)  
**الحالة:** P1-02c منفذ ومختبر على Chromium؛ جميع السيناريوهات الـ12 نجحت.  
**Commit الاختبار:** `6a8cdd98be933c41c17570c2abc98aab31a3bcdc`  
**CI:** [#419 — Run 45758357599، نجاح كامل](${runUrl})  
**Artifact:** [card-coverage-manifest — 15088980640](${artifactUrl}) ويحتوي `deck-top-browser-e2e.json` و`deck-top-browser-e2e.png`.

## 1. النتيجة

أُغلقت خطوة **P1-02c**: التطبيق الحقيقي يُفتح عبر Vite داخل Chromium، وتبدأ شاشة Title ثم Setup ثم مبارزة فعلية تُنشئ Phaser `DuelScene`. بعد تهيئة المشهد، يختبر السائق إسقاط Deck-top وعرض الـTextures على اللوحة الحقيقية.

تقرير المتصفح النهائي يثبت:
- Browser: Chromium، عبر Playwright **1.65.1**.
- Canvas: **1440×900**.
- Assertions: **12/12 ناجحة**.
- `overlayCleared=true`: لا توجد Dialog أو Overlay تغطي الملعب عند التقاط الصورة.
- `pageErrors=[]`: لا توجد أخطاء JavaScript في الصفحة.
- الصورة النهائية محفوظة في Artifact باسم `deck-top-browser-e2e.png`، والتقرير المنظم في `deck-top-browser-e2e.json`.

## 2. ما يختبره Browser E2E

الاختبار يفتح التطبيق ومشهد Phaser الفعليين، وينشئ Texture وجه محلية deterministic داخل Texture Manager حتى لا يعتمد الاختبار على CDN أو صورة خارجية متغيرة. ثم يتحقق من الحالات التالية:

1. بداية المبارزة: هويات Deck غير المعلنة تبقى مخفية لدى الطرفين.
2. إسقاط `REVERSE_DECK`: البطاقة العليا المعلنة فقط تظهر بوجهها لكل لاعب.
3. البطاقات المجاورة غير المعلنة تظل بظهر البطاقة.
4. `DECK_TOP count=3`: البطاقة الرابعة لا تظهر قبل خروج البطاقات الثلاث التي تعلوها.
5. بعد انتقال البطاقات الثلاث من Deck، تظهر البطاقة المعلنة التي أصبحت في الأعلى.
6. كشف `ReverseInDeck()` الفردي يظهر حتى عندما لا يكون في أعلى Deck.
7. بقية بطاقات Deck تظل مخفية في حالة الكشف الفردي.
8. عند دخول البطاقة المكشوفة إلى يد الخصم، تُخفى هويتها ويعود عرض الظهر.
9. البطاقة العليا المعلنة تظهر قبل الخلط.
10. بعد `SHUFFLE_DECK` لا تبقى هوية Deck-top القديمة ظاهرة.
11. المشاهد يرى الإعلان العام للبطاقة العليا.
12. وضع `revealAll` للمشاهد لا يكشف هويات Deck التي لم يعلنها Core.

## 3. فصل دليل المتصفح عن دليل Core

**حد مهم في تفسير هذا الاختبار:** Browser E2E يهيئ علامات Deck-top في Projection مباشرة بعد أن يبدأ التطبيق الحقيقي وPhaser scene. لذلك هو يثبت مسار العرض والخصوصية وتركيب الـTextures في المتصفح؛ ولا يدّعي أنه أنتج كل انتقال من رسائل Core الحية داخل جلسة المتصفح نفسها.

تبقى Writers وPayload وترتيب رسائل `DECK_TOP` و`REVERSE_DECK` وMOVE/DRAW/SHUFFLE مثبتة في اختبارات OCGCore Unit/Integration السابقة، خصوصاً CI #399 و#414، وفي دورة الحياة في `tests/integration/deck-top-lifecycle.test.ts`. Browser regression مكمل لهذه الأدلة ولا يحل محلها.

## 4. تصحيح لقطة الشاشة والتحقق النهائي

النسخة الأولى من الاختبار اجتازت Assertions، لكن مراجعة الصورة أظهرت أن نافذة اختيار Rock Paper Scissors غطت لوحة المبارزة. لم نعتبر تلك الصورة دليلاً مرئياً كافياً.

في Commit الاختبار النهائي `6a8cdd9` أُغلقت طبقات Dialog/Menu بعد إيقاف المبارزة التجريبية، وأضيف Assertion يمنع حفظ الصورة إذا بقيت `dialog` أو `overlay` أو `minimizedDialog`. CI #419 أعاد الاختبار ونجح؛ تقرير JSON النهائي يؤكد `overlayCleared=true` و12 حالة ناجحة و0 page errors.

## 5. بوابات CI #419

[CI #419](${runUrl}) اكتمل بنجاح على Commit الاختبار أعلاه. كل خطوات Job نجحت:
- Unit tests.
- Project self-check.
- OCGCore/duel Integration.
- Seeded OCGCore Fuzz.
- CPU benchmark.
- Production build.
- تثبيت Playwright وChromium.
- Phaser Deck-top browser regression.
- Card/Script/Image/Arabic manifest.
- OCGCore message/prompt matrix.
- Artifact upload.

تفاصيل البوابات الموجودة في Artifact:
- Fuzz: **100/100** مبارزة مكتملة؛ **70,486/70,486** رد Prompt مقبول؛ صفر rejected/unanswered وzero fuzz-guard surrender.
- **70,586** field/chain snapshots؛ **6,991** Core unresolved links مقابل **6,991** projected active links؛ **35** فروق raw-history معروفة بسبب الاحتفاظ بروابط CHAIN_SOLVED إلى CHAIN_END، و**0** chain mismatch.
- **7,111** UID MOVE checks؛ **2,856,506** projected-card checks؛ صفر UID mismatch وصفر field-state mismatch.
- CPU benchmark: **100/100** مبارزة مكتملة بلا تعادل؛ Hard **81 فوزاً/19 خسارة**، Normal **19 فوزاً/81 خسارة**. السياسات تشترك في heuristic من طبقة واحدة، ولذلك لا تثبت النتيجة بحثاً أعمق أو تفوقاً خارجياً.
- Manifest: **3,208** بطاقة.
- Message Matrix: **94** نوعاً؛ **17** `review_required`. العدد 17 تصنيف مراجعة ساكن وليس 17 Bug مثبتة.
- Artifact: **855,213 bytes**.

## 6. الحدود التي ما زالت مفتوحة

- هذا الاختبار على Chromium Desktop وViewport واحد **1440×900**؛ لا يثبت كل أبعاد الهاتف أو تبديل portrait/landscape.
- لا توجد قياسات فعلية على Android/WebView أو PSS/RSS/JS heap/FPS/حرارة، ولا APK نهائي.
- انتقالات Core الحية في المتصفح ليست جزءاً من هذا السائق؛ اختبار المتصفح يزرع Projection markers، بينما ترتيب رسائل Core مؤكد باختبارات Integration المنفصلة.
- لا يغير هذا العمل Core أو Wrapper أو Parser أو CardScripts أو سياسة CPU.
- لا يغلق P1-02 الأوسع من ناحية كل حقول Snapshot والرسائل والانتقالات؛ الذي أُغلق هنا هو فرع Deck-top المحدد P1-02c.

## 7. حالة المستودع

- Branch: `audit/engine-quality-roadmap-20261123`.
- Commit الكود/الاختبار المصدق: `6a8cdd98be933c41c17570c2abc98aab31a3bcdc`.
- PR #2 بقي Draft ومفتوحاً وغير مدمج.
- `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956`.
- الملفات المضافة/المعدلة للاختبار: `scripts/test-browser-e2e.mjs`، `package.json`، `.github/workflows/quality-gates.yml`. يُثبّت CI Playwright بصورة transient دون تعديل package-lock أو إدخال اعتماد إنتاجي.

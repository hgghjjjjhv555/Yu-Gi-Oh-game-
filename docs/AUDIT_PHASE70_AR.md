# تقرير المرحلة 70 — DECK_TOP projection ودورة حياة الكشف

**التاريخ:** 26 نوفمبر 2026 (بتوقيت بغداد)  
**الحالة:** الإسقاط والعرض البرمجي منفذان ومختبران على OCGCore الحقيقي؛ فحص Browser/Phaser بصري مستقل ما زال غير متحقق منه.  
**Commit المصدر المختبر:** `699ea4e487770609a875567214e96cc69ec0b80f`  
**CI:** [#414 — Run 45755903571، نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571)  
**Artifact:** [card-coverage-manifest — 15087542204](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571/artifacts/15087542204)

## 1. النتيجة

أُغلقت فجوة P1-02b على مستوى Adapter/Projection ومسار العرض في Phaser. لم نعد نتجاهل `DECK_TOP`: أصبح الإعلان يربط هوية البطاقة بموضع placeholder الموجود في Deck، مع إبقاء البطاقات الأخرى مخفية، وتحديث/إبطال هذا الكشف حسب رسائل Core اللاحقة.

لم يتغير OCGCore Core أو Wrapper أو Parser أو CDB أو Lua production scripts أو سياسة CPU. التغييرات البرمجية اقتصرت على:
- `src/ocgcore/duel.ts`: الإسقاط وإدارة دورة حياة هوية Deck-top.
- `src/scenes/DuelScene.ts`: إظهار وجه البطاقة التي أعلن Core كشفها فقط، بما في ذلك العرض للمشاهد.
- `tests/engine/ocgcoreProjection.test.ts`: اختبارات Unit للإزاحة والإبطال وترتيب placeholder.
- `tests/integration/deck-top-lifecycle.test.ts`: اختبارات Core Runtime لدورة الحياة.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: توسيع اختبار Convulsion الأصلي ليقارن الإسقاط بالرسائل.

## 2. عقد الرسالة الذي بُني عليه التنفيذ

من Core المثبّت `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef` وWrapper `ocgcore-wasm@0.1.6`:
- `DECK_TOP` يحمل `player`, `count`, `code`, `position`.
- `count` إزاحة من أعلى Deck، وليست عدد البطاقات في الرزمة. يحدد placeholder عند `deck.length - 1 - count` في ترتيب اللحظة التي تصل فيها الرسالة.
- قد يرسل Core `DECK_TOP` قبل رسائل `MOVE` التي تزيل البطاقات الموجودة فوق البطاقة المعلنة؛ لذلك يحتفظ Adapter بالهوية على placeholder الصحيح أولاً، ثم تعكس رسائل الحركة ترتيب Deck الفعلي.
- `REVERSE_DECK` علامة تبديل لترتيب القائمتين؛ لا تحمل Passcodes. يعكس الإسقاط مصفوفتي placeholders للاعبين ويحافظ على UIDs الموجودة.
- `position=FACEDOWN_DEFENSE` لا يمنع عرض أعلى Deck إذا كان Core قد كشف هويته بسبب Deck reversal. أما `FACEUP_DEFENSE` فيشير إلى كشف البطاقة نفسها بصورة مستقلة عن reversal.

## 3. التنفيذ وسرية المعلومات

- عند `DECK_TOP`، يربط Adapter Passcode بالـplaceholder الموجود عند الإزاحة المحددة، ويحفظ علامات `deckTopPublic` وسبب الظهور ومعلومات الموضع. لا ينشئ Card UID جديداً، ولا يملأ بقية Deck من CDB أو من قائمة Deck الأصلية.
- عند `REVERSE_DECK`، يعكس ترتيب placeholder لكل لاعب، ويمسح الكشف الناتج عن reversal السابق؛ ويحتفظ بكشف بطاقة فردية إذا كان موضعها الفيزيائي face-up بصورة مستقلة.
- عند `DRAW` أو `MOVE`/ `REMOVE_CARDS` التي تخرج البطاقة من Deck، تُمحى هوية Deck-top عنها قبل إعادة إسقاطها في المنطقة الجديدة. عند `SHUFFLE_DECK` تُمحى كل هويات Deck-top القديمة لأن ترتيب البطاقات الفيزيائي لم يعد قابلاً للربط بالترتيب السابق؛ ولا تعود هوية أعلى Deck إلا برسالة Core جديدة.
- في `DuelScene` لا يظهر الوجه إلا للـplaceholder المعلن، إذا كان face-up فعلياً أو أصبح هو أعلى Deck ضمن كشف reversal. جميع placeholders الأخرى تبقى بظهر البطاقة. الإعلان عام؛ لذلك يستطيع المشاهد رؤية الإعلان العام، ولا يستطيع رؤية هوية Deck غير المعلنة.
- لا يوجد استعلام شامل لهويات Deck المخفية، ولا تعميم لهوية Passcode على بطاقة مادية دون رسالة Core.

## 4. اختبارات الإثبات

### Unit — Projection
في `tests/engine/ocgcoreProjection.test.ts`:
1. `count=1` يربط الهوية بالبطاقة الثانية من أعلى Deck لا بالبطاقة العليا الحالية.
2. `count=0` مع position facedown يسجل كشفاً ناتجاً عن reversal؛ وعند `REVERSE_DECK` التالي يعكس ترتيب UIDs ويمسح هذا الكشف.
3. يحتفظ بكشف البطاقة الفردية ذات position face-up خلال reversal.
4. عند `DRAW` للبطاقات الواقعة فوق بطاقة معلنة ذات offset موجب، يتحرك placeholder المعلن إلى أعلى Deck وتبقى هويته عليه، بينما تفقد البطاقة المسحوبة علامة Deck-top.
5. `SHUFFLE_DECK` و`MOVE` خارج Deck يبطلان هوية Deck-top القديمة.

### Integration — Core Runtime
في `tests/integration/deck-top-lifecycle.test.ts`:
- حالة `count=3`: Core يعلن البطاقة الرابعة من أعلى Deck قبل رسائل إزالة الثلاث بطاقات؛ يطابق Passcode البطاقة المتوقعة من ترتيب Deck المثبت، ثم تصبح البطاقة المعلنة أعلى المجموعة بعد حركات Core.
- تفعيل Convulsion of Nature الأصلي يفعّل reversal؛ fixture الاختبار يزيل البطاقة المستمرة نفسها من SZONE لإجبار Core على فحص reversal-off في دورة Adjustment التالية. يثبت الاختبار إبطال الكشف وعدم بقاء هوية قديمة.
- حالة `ReverseInDeck()` منفردة: تكشف البطاقة العليا بوضع face-up دون `REVERSE_DECK`، ثم يسحبها Core ويخلط Deck. يطابق Passcode في `DRAW` البطاقة نفسها، ولا يعاد إعلان هوية البطاقة التي خرجت من Deck.
- الاختبار الأصلي لConvulsion في `ocgcore-runtime-gaps.test.ts` يتأكد الآن أن placeholder الأعلى فقط يحمل Passcode المعلن وأن بقية placeholders تبقى مخفية مع ثبات Deck counts.

**حد مهم:** سيناريو `ReverseInDeck()` استخدم Lua fixture للاختبار لاستدعاء API الحقيقية على Core المثبّت؛ لا ندعي أنه اختبار لسكربت بطاقة إنتاجي أصلي في حالة no-reversal. سيناريو Convulsion وحده يستخدم سكربت البطاقة الأصلي المثبّت.

## 5. بوابات CI #414

[CI #414](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571) اكتمل بنجاح على Commit المصدر أعلاه:
- Unit: **840/840**.
- Self-check: **60/60**.
- OCGCore Integration: **112/112**.
- Fuzz: **100/100** مبارزة؛ **70,486/70,486** رد مقبول، صفر rejected/unanswered، صفر fuzz-guard surrender.
- Snapshot/Fuzz: **70,586** field وchain snapshot checks؛ **7,111** UID MOVE identity checks؛ **2,856,506** projected-card checks؛ صفر UID mismatch، وصفر field-state mismatch، وصفر chain snapshot mismatch.
- Chain active links: Core **6,991** مقابل Projection **6,991**؛ **35** raw-history count differences معروفة بسبب الاحتفاظ بـ`CHAIN_SOLVED` حتى `CHAIN_END` وليست active-link mismatch.
- سُجلت **74** negative LP snapshots لأغراض التشخيص؛ بوابة المقارنة نجحت ولم تنتج mismatch.
- CPU Benchmark: **100/100** مبارزة مكتملة، صفر تعادل. Hard **81 فوزاً/19 خسارة** ومتوسط قرار **0.3256 ms** وp95 **1.119 ms**؛ Normal **19 فوزاً/81 خسارة** ومتوسط قرار **0.2795 ms** وp95 **1.1173 ms**. هذه أرقام Benchmark داخلي وليست مقارنة خارجية أو دليلاً على عمق بحث أوسع.
- Production Build وCard/Script/Image/Arabic Manifest وMessage Matrix وArtifact upload: **نجحت**. Manifest **3,208** بطاقة؛ Matrix **94** نوع رسالة و**17** `review_required` (تصنيف مراجعة، لا يعني 17 Bug). Artifact حجمه **283,595 bytes**.

## 6. ما لم يُثبت

- لم يُجر Browser/Phaser visual E2E أو فحص Screenshot يدوي يثبت هيئة البطاقة المكشوفة فوق مجموعة Deck على أحجام الشاشات المختلفة؛ نجاح Build/Integration لا يساوي فحصاً بصرياً حياً.
- لم تُجر قياسات Android/WebView أو PSS/RSS/FPS.
- لا يثبت الاختبار أن كل البطاقات face-up داخل Deck يمكن إسقاطها من رسالة واحدة؛ العقد الحالي يعرض فقط الهويات التي أعلنها Core صراحةً.
- لا يغير هذا العمل Matrix أو عدد `review_required` ولا يغلق أي فئة رسائل أخرى.

## 7. حالة المستودع والقرار التالي

- Branch: `audit/engine-quality-roadmap-20261123`.
- PR #2 يبقى Draft ومفتوحاً وغير مدمج.
- `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.
- الخطوة التالية المحددة: **P1-02c — Browser/Phaser visual E2E** لإثبات أن وجه Deck-top المعلن يظهر لكلا الطرفين والمشاهد، وأن البطاقات غير المعلنة تبقى بظهرها، عبر `REVERSE_DECK` و`count>0` و`DRAW` و`SHUFFLE_DECK`. افحص أولاً وسائل Browser E2E المتاحة في المستودع قبل إضافة اعتماد جديد.

# تقرير المرحلة 67 — Mixed Mandatory/Optional Triggers بالسكربتات الأصلية

**التاريخ:** 25 نوفمبر 2026 (بتوقيت بغداد)  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit المختبر:** `400f2ddfe16fd91af317b59c014178deb07e0649`  
**CI:** [Run #391 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566)  
**Artifact:** [card-coverage-manifest — 15042876282](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566/artifacts/15042876282) — 282,114 bytes

## 1. الفجوة التي كان يجب إثباتها

اختبارات SEGOC السابقة تغطي ترتيب المجموعات الأربع، عكس أولوية اللاعبين، سلاسل متعددة وQuick Effects، لكنها تستبدل بعض CardScripts بـLua fixtures. اختبار Marie the Fallen One مع Sinister Serpent يستخدم السكربتات الأصلية، لكنه يثبت `PhaseEvent`: حل Marie الإجباري أولاً في سلسلة منفصلة، ثم إعادة فحص Standby Phase وحل Sinister Serpent الاختياري في سلسلة مستقلة. المطلوب كان حالة `PointEvent` واحدة تُشغّل Mandatory وOptional من كلا المتحكمين باستخدام scripts أصلية مثبتة.

## 2. اختيار السيناريو الإنتاجي

الاختبار يستخدم Core/CardScripts المثبتة من Project Ignis revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`:

- **Dark Hole:** يدمر وحوش الطرفين في حدث واحد من `EVENT_TO_GRAVE`.
- **Sangan:** سكربت البطاقة الأصلي يسجل `EFFECT_TYPE_TRIGGER_F` عند `EVENT_TO_GRAVE` (Mandatory).
- **Witch of the Black Forest:** سكربت البطاقة الأصلي يسجل `EFFECT_TYPE_TRIGGER_F` عند `EVENT_TO_GRAVE` (Mandatory).
- **Peten the Dark Clown:** سكربت البطاقة الأصلي يسجل `EFFECT_TYPE_TRIGGER_O` عند `EVENT_TO_GRAVE` ويطلب `Cost.SelfBanish` (Optional).

لا تستبدل حزمة الاختبار سكربتات Dark Hole أو Sangan أو Witch أو Peten. ويتحقق الاختبار من payloads النصية للسكريبتات قبل بدء المبارزة، حتى لا يصبح نجاحه معتمداً على fixture مموه.

## 3. إعداد المبارزة والاستجابة

- P0 هو صاحب الدور، وفي يده Dark Hole.
- على ملعب كل لاعب: Sangan وWitch of the Black Forest وPeten×2.
- Deck كل لاعب يحتوي Peten×2 لتفعيل تأثيرات الاستدعاء وKuriboh×2 لتوفير أهداف البحث الخاصة بـSangan/Witch، مع بطاقات filler.
- تبدأ المبارزة عبر OCGCore/WASM المثبتة؛ يقرأ الاختبار Raw Prompts ويختار Witch أولاً من كل مجموعة Mandatory، ثم يختار نسختَي Peten لكل مجموعة Optional.
- لا تُستبدل scripts ولا يُغيّر Core أو Adapter أو Parser أو سياسة CPU.

## 4. النتيجة الحية وترتيب المجموعات

تم تفعيل Dark Hole كرابط أول في سلسلة مستقلة من رابط واحد. بعد حله أنشأ Core نافذة `PointEvent` للمؤثرات التي أُرسلت إلى GY؛ وجاء ترتيب الروابط:

1. P0 Mandatory: Witch of the Black Forest ثم Sangan.
2. P1 Mandatory: Witch of the Black Forest ثم Sangan.
3. P0 Optional: Peten the Dark Clown ثم Peten the Dark Clown.
4. P1 Optional: Peten the Dark Clown ثم Peten the Dark Clown.

- `triggering_controller` للروابط الثمانية هو `[0,0,1,1,0,0,1,1]`.
- مجموع الروابط في المبارزة: 9، Dark Hole أولاً ثم ثمانية Trigger links أصلية.
- كل رسالة `CHAINED` طابقت `CHAINING` المقابل في chain_size.
- أحجام الروابط عند الحل: `[1,8,7,6,5,4,3,2,1]`؛ سلسلة Dark Hole منفردة ثم سلسلة SEGOC من ثمانية روابط تحل بترتيب عكسي.
- ظهرت مجموعتا السلاسل وإغلاقاتهما كما هو متوقع.
- بعد SelfBanish لحساب Peten، استعاد كل لاعب نسختَي Peten إلى MZONE من Deck.

هذه Assertions ليست مجرد توقعات fixture؛ الاختبار يمرر استجابات OCGCore الحقيقية ويقرأ الرسائل الخام ومناطق Core النهائية.

## 5. معالجة فشل سائق الاختبار في CI #390

- [CI #390](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655006425) نجح في Unit 838/838 وSelf-check 60/60، لكنه أظهر 108/109 Integration.
- وصل الاختبار إلى نهاية assertions الخاصة بترتيب مجموعات SEGOC، اختيار الروابط، تسعة CHAINING/CHAINED، وحل السلاسل، ثم تعثر عند عد Peten في MZONE لأن `session.cards()` يعيد خانات فارغة `null`، بينما قرأ filter قيمة `row.code` بلا حارس.
- أُصلح Driver فقط إلى null-safe filter (`row?.code`) دون حذف أو تخفيف assertions. لا يدل ذلك على Bug Core.

## 6. التحقق النهائي — CI #391

[CI #391](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566) نجح بالكامل على Commit `400f2ddfe16fd91af317b59c014178deb07e0649`: 

- Unit **838/838**؛ Self-check **60/60** (P0=34، P1=26، draw=0)؛ OCGCore Integration **109/109**.
- Fuzz **100/100** مبارزة مكتملة؛ **70,486/70,486** رد Prompt؛ صفر rejected/unanswered؛ **70,586** snapshots، **7,111** UID checks، **2,856,506** projected-card checks؛ صفر UID/field mismatch.
- CPU Benchmark **100/100** مبارزة و**50/50** زوجاً صالحاً؛ Hard 81/19 (فوز/خسارة)، avg 0.3344ms، p95 1.1357ms؛ Normal 19/81، avg 0.2876ms، p95 1.1332ms.
- Production build وCard Manifest **3,208** وMessage Matrix **94/17** ورفع Artifact نجحت.

## 7. حدود الاستنتاج والقرار

**مغلق:** لدينا الآن مثال `PointEvent` واحد حقيقي يجمع Mandatory وOptional Triggers من المتحكمين باستخدام السكربتات الأصلية المثبتة، ويثبت المجموعات الأربع ورسائل السلسلة والنتيجة النهائية.

**لا يعني:** أن كل بطاقات Trigger أو كل شروط التوقيت/التأخير/المناطق غُطيت. تظل اختبارات Lua fixtures مفيدة لعزل ترتيب Core، بينما هذا الاختبار يثبت هذا التفاعل الأصلي المحدد.

لم يتغير Core أو Adapter أو Parser أو CardScripts أو سياسة CPU. التغيير اختبار Regression وتوثيق فقط.

## 8. المهمة التالية

الانتقال إلى **P1-02 — مزامنة حالة OCGCore مع Projection/اللوحة**. يبدأ العمل بتدقيق تغطية المراحل 39–47 واختبارات CI #288/#294/#305، ثم اختيار فجوة غير مغطاة في مناطق البطاقات وDeck-top والـLP والانتقالات المتتابعة. لا تعِد كتابة الاختبارات المثبتة ولا تعدّل Adapter قبل مقارنة Raw Core message/snapshot مع projection وإثبات الفرق.

PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` لم يتغير.

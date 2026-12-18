# تقرير المرحلة 68 — P1-02: مطابقة Chain Snapshot مع Projection

**التاريخ:** 25 نوفمبر 2026 (بتوقيت بغداد)  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit المختبر:** `36b169d9a397ccfa990265fcbfaa94d57d9b6a1f`  
**CI:** [Run #395 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45660065616)  
**نوع التغيير:** اختبار Fuzz فقط؛ لا تغيير في كود الإنتاج.

## 1. السؤال

هل عدد روابط Chain الذي يعيده `OcgFieldState.chain` من OCGCore يطابق عدد الروابط النشطة في `OcgDuel.chain` بعد كل `sync()`؟ لا تكفي مقارنة عدد الرسائل أو سلسلة الأحداث وحدها لإثبات ذلك.

## 2. تعريف المقارنة

- يُقارن `field.chain.length` مع عدد روابط Adapter بعد استبعاد الروابط التي وصلها `CHAIN_SOLVED`.
- يحتفظ Adapter بالروابط المحلولة كسجل تاريخي للواجهة حتى `CHAIN_END`؛ لذلك يُسجّل اختلاف العدّ الخام كتشخيص، ولا يُعامل تلقائياً كخلل.
- يسجل Fuzz سياق رسائل Chain عند أي اختلاف، مع فصل `chain_snapshot_mismatches` عن `chain_snapshot_raw_count_differences`.

## 3. النتيجة

CI #395 نجح بالكامل:

- Unit **838/838**؛ Self-check **60/60**؛ OCGCore Integration **109/109**.
- Fuzz **100/100** مبارزة مكتملة؛ **70,486/70,486** رد Prompt؛ صفر rejected/unanswered.
- **70,586** Snapshot ومقارنة Chain.
- Core unresolved links: **6,991**؛ Projection active links: **6,991**؛ **0** active-link mismatches.
- **35** raw-count differences بسبب وجود solved links في history قبل `CHAIN_END`; ليست mismatches في عدد الروابط النشطة.
- بقية المقارنات: **7,111** UID MOVE checks، **2,856,506** projected-card checks، صفر UID mismatch وصفر field-state mismatch.
- CPU Benchmark **100/100** مبارزة؛ Production Build وManifest وMessage Matrix نجحت.

## 4. الاستنتاج والحدود

**متحقق:** لا يكشف هذا Fuzz run اختلافاً في عدد Chain links غير المحلولة بين Core وProjection عند نقاط sync التي اختبرها.

**غير مثبت:** هذا لا يثبت تطابق كل بيانات كل Chain Link، أو صحة كل التوقيتات/الرسائل، أو كل السيناريوهات الممكنة. المقارنة الحالية عددية وتعمل على 100 seeded duels؛ ليست مقارنة دلالية كاملة لكل حقل داخل `OcgChain`.

**قرار:** لا تعديل إنتاجي ولا Regression خاص بخلل غير مثبت. تبقى P1-02 مفتوحة للفجوات الأخرى.

## 5. تصحيحات نطاق P1-02

- `DECK_TOP` **غير محسوم**: اختبار الإسقاط الحالي يثبت أن الرسالة لا تغيّر placeholders فقط. مصدر OCGCore يرسل code/position عند Deck reversal أو عندما تكون البطاقة العليا face-up؛ يلزم اختبار حقيقي لتحديد ما يجب عرضه ولمن.
- LP ليست غائبة عن Snapshot: Fuzz يقرأ `OcgFieldState.players[].lp` ويقارنها مع LP المعروضة بعد signed 32-bit interpretation وclamp المقصود؛ **74** لقطة LP سالبة لم تنتج mismatch.
- حالات MZONE→HAND→MZONE (#288)، MZONE→REMOVED face-down→MZONE (#294)، وEquip/control transfer (#305) لها تغطية قائمة؛ لا تُكرر.

## 6. الخطوة التالية

اختبار `DECK_TOP` من OCGCore الحقيقي في حالة Deck معكوس/بطاقة عليا face-up، ثم مقارنة Raw message وsnapshot وprojection والواجهة. لا تعديل إنتاجي قبل إثبات ما يجب عرضه ولمن.
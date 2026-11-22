# YGO Duel Origins — تقرير التدقيق والإصلاح: المرحلة 45

**النطاق:** مصالحة snapshot الحقل مع البطاقات المخفية في MZONE/SZONE، مع فحص إعادة إسقاط الهوية والموضع في `sync()`.
**الأساس:** `YGODuelOrigins-main-repair-phase44.zip`.

## 1. العيب المؤكد

كان `sync()` يعامل `row.code === 0` في الخانات المفتوحة MZONE/SZONE كأن الخانة فارغة، ويزيل كائن البطاقة الحالي من النموذج ومن `ids`. لكن وجود صف query بموضع facedown مع code صفر قد يمثل بطاقة موجودة مخفية الهوية، لا خانة فارغة. التمييز الآمن هو وجود/غياب صف الاستعلام، وليس قيمة رمز البطاقة وحدها.

## 2. الإصلاح

في `src/ocgcore/duel.ts`:
- أصبحت إزالة البطاقة من الخانة المفتوحة مشروطة بغياب `row` فقط.
- الصف الموجود مع code صفر يظل بطاقة مشغولة؛ يتم إسقاط تعريف مخفي مع الاحتفاظ بكائن البطاقة وUID.
- أضيف تعليق يشرح أن code-zero قد يكون passcode مخفيًا، وليس دلالة empty slot.

## 3. اختبار الانحدار

أضيف اختبار `authoritative snapshot preserves occupied facedown slots when the core hides code as zero` إلى `tests/engine/ocgcoreProjection.test.ts`. يهيئ بطاقة موجودة في MZONE ثم يعيد query row برمز صفر وFACEDOWN_DEFENSE؛ ويثبت بقاء نفس object/UID، وإخفاء الاسم، وتحديث الوجه/المنطقة.

## 4. النتائج

- Projection harness على المصدر الفعلي مع stubs: **22/22 PASS**.
- TypeScript/TSX syntax parse: **184 ملفًا، صفر أخطاء صياغة**.
- JavaScript/MJS/CJS node check: **8/8 PASS**.
- JSON parse: **13/13 PASS**.
- Patch من Phase44 يطبق على استخراج نظيف وينتج شجرة مطابقة: PASS.
- ZIP integrity وSHA-256: PASS.
- `npm test`: لم يبدأ، `tsx` غير مثبت (exit 127).
- TypeScript semantic check غير قابل للاعتماد بسبب الاعتماديات/الأنواع الخارجية غير المثبتة. لم يُشغّل WASM أو CDB حقيقي.

## 5. حدود التدقيق

هذا الإصلاح يفترض أن `duelQueryLocation` يعيد صفًا للخانة المشغولة حتى لو أخفى CODE. الاختبار الاصطناعي يثبت سلوك projection عند هذا العقد، لكنه لا يثبت أن إصدار WASM المولّد يعيد الصف بهذا الشكل؛ يجب التحقق في runtime الحقيقي. كذلك لم تتوفر تعريفات/اعتماديات الحزمة لتأكيد رسائل SWAP/RELOAD_FIELD/SHUFFLE_SET_CARD؛ لم يتم اختلاق معالجات لها.

## 6. حالة المشاكل

- مشكلة إسقاط البطاقة facedown ذات code صفر: **مغلقة مصدريًا واختبارًا معزولًا**؛ تأكيد WASM حي مطلوب.
- P1-02: ما زال مفتوحًا جزئيًا حتى مطابقة snapshots حقيقية لكل المناطق والحالات.
- P1-01/P1-03/P1-04 وP2-02/P2-10/P2-12: لا تغيير في حالة الإغلاق.

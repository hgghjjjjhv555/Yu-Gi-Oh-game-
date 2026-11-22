# YGO Duel Origins — تقرير التدقيق والإصلاح: المرحلة 41

**النطاق:** مزامنة علاقات البطاقة (Equip / Target) من لقطة OCGCore إلى نموذج `Card`، مع المحافظة على هوية UID المحلية وعدم الاعتماد على ترتيب إسقاط اللاعبين.
**الأساس:** أرشيف المرحلة 40 `YGODuelOrigins-main-repair-phase40.zip`.

## 1. المشكلة المثبتة

- `session.cards()` كان يطلب `CODE/POSITION/ATTACK/DEFENSE/IS_PUBLIC/OWNER/COUNTERS`، ولا يطلب `EQUIP_CARD` أو `TARGET_CARD`.
- نموذج `Card` يحتوي `equipTo` ويستخدمه منطق اللعبة (`equipsOf`, `equippedTo`, حساب التأثيرات)، لكن مزامنة `OcgDuel.sync()` لم تكن تعيد بناء هذه العلاقة من لقطة المحرك. كان التحديث يعتمد فقط على رسالة `M.EQUIP`.
- لا يحتوي نموذج البطاقة حقلًا صريحًا يحفظ مراجع أهداف البطاقة المعتمدة من المحرك. وهذا يمنع الاحتفاظ بهذه العلاقة بعد إعادة الإسقاط/reconciliation.
- مراجع الحزمة ليست UIDs؛ `OcgCardQueryInfoCard` يعيد `controller/location/position/sequence`. لذلك لا يجوز تخزين `sequence` كهوية دائمة، لأن البطاقة قد تنتقل وتتغير خاناتها.

تمت مطابقة ذلك مع واجهة `ocgcore-wasm` المحددة في `package.json` (`0.1.6`): أعلام الاستعلام تشمل `EQUIP_CARD` و`TARGET_CARD`، وحقول `OcgCardQueryInfo` هي `equipCard` و`targetCards`. كائن المرجع يحوي controller/location/position/sequence.
مرجع العقد: https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols

## 2. الإصلاح

1. أضيف `OcgQueryFlags.EQUIP_CARD | OcgQueryFlags.TARGET_CARD` إلى استعلامات `session.cards()`، إلى جانب أعلام المزامنة السابقة.
2. أضيف `Card.targetedCards?: number[]` لتخزين UIDs البطاقات التي يستهدفها هذا الكائن وفق لقطة OCGCore. لا يُخلط هذا الحقل مع `boundTo`؛ ذلك الحقل له غرض قواعدي مختلف في منطق المشروع.
3. يجمع `OcgDuel.sync()` مراجع Equip وTarget المؤقتة أثناء إسقاط جميع المواقع للاعبين الاثنين.
4. بعد اكتمال الإسقاط على الجانبين، تُحل المراجع من `controller/location/sequence` إلى كائن `Card` الحالي ثم إلى UID. هذا يمنع فقد العلاقات العابرة بين اللاعبين بسبب ترتيب المرور على المناطق.
5. تستبدل `equipTo` و`targetedCards` بالقيم الموجودة في snapshot، وتحذف القيم القديمة عند غياب العلاقة أو خلو قائمتها. تُهمل المراجع التي لا يمكن حلها أو التي تشير إلى البطاقة نفسها.

## 3. حدود النطاق

- لم يُضف دعم Overlay/Xyz إلى نموذج المشروع: المبارزة الحالية تعمل في `MODE_GOAT`، ولا يوجد نموذج بطاقة/عرض Overlay مستعمل في المشروع. كما أن عقد `overlayCards` يعيد أكواد البطاقات وليس مراجع مواضع تكفي وحدها لاستعادة UIDs محلية دون تتبع إضافي.
- `targetedCards` يحفظ العلاقة في نموذج المحرك/البطاقة، لكنه لا يضيف رسومات Target indicators جديدة إلى Phaser. ذلك تحسين عرض مستقل يحتاج تصميمًا واختبارًا بصريًا.
- لم يُغيّر سلوك `boundTo` أو منطق تأثيرات اللعبة. ولم تُدّع مزامنة كل أنواع الارتباط أو كامل سلسلة السلسلة (Chain).

## 4. الملفات المتغيرة

| الملف | التغيير |
|---|---|
| `src/engine/duel.ts` | إضافة `Card.targetedCards` لحفظ أهداف OCGCore كـUIDs |
| `src/ocgcore/session.ts` | طلب `EQUIP_CARD` و`TARGET_CARD` في location query |
| `src/ocgcore/duel.ts` | تجميع مراجع العلاقات وحلها بعد إسقاط كلا اللاعبين، ومحو العلاقات القديمة |
| `tests/engine/ocgcoreProjection.test.ts` | اختبارات ربط Equip/Target بين الجانبين، ومحو المراجع القديمة |
| `tests/engine/ocgcoreSession.test.ts` | اختبار أن query يطلب أعلام EQUIP_CARD وTARGET_CARD وCOUNTERS |
| `AUDIT_MASTER_FINDINGS.md` | تحديث حالة P1-02 وسجل المرحلة |
| `AUDIT_PHASE41.md` | هذا التقرير |

## 5. الاختبارات والنتائج

- Harness معزول حمّل `OcgDuel.sync()` و`openDuel().cards()` من المصدر الفعلي باستخدام TypeScript transpile واعتماديات mock: **4/4 PASS**.
  - مرجع Equip من اللاعب الأول إلى بطاقة في حقل اللاعب الثاني يُحل بعد اكتمال الإسقاطين.
  - Target references تتحول من مواقع engine إلى UIDs محلية مستقرة.
  - snapshot بلا علاقات يزيل equip/target references القديمة.
  - session query يطلب COUNTERS وEQUIP_CARD وTARGET_CARD.
- فحص TypeScript/TSX parser: **200 ملفًا، صفر أخطاء تحليل**.
- `node --check` لملفات JS/MJS/CJS في worker/scripts: **8/8 PASS**.
- JSON parsing: **13/13 PASS**.
- `npm test`: لم يبدأ الاختبارات؛ انتهى بـ`tsx: not found` (exit 127). لا توجد `node_modules`.

## 6. ما لم يُختبر

- Node المتاح `22.16.0` بينما `package.json` يطلب `24.x`.
- لا توجد حزمة `assets/ocgcore/duel.json.gz`، ولم يشغّل OCGCore WASM أو Project Ignis CDB فعليًا.
- لم تُشغّل Phaser/browser E2E أو Android.
- لذلك 4/4 تعني اختبار دوال المصدر الفعلية بمُحاكي OCGCore؛ لا تعني اختبار محرك حي أو إغلاق P1-02 بالكامل.

## 7. حالة سجل المشاكل

- أغلقت فجوة طلب/إسقاط علاقات Equip وTarget على مستوى المصدر والـharness.
- `P1-02` يبقى **مفتوحًا جزئيًا**: يلزم اختبار WASM/CDB كامل لمقارنة LP ورسائلها، كل المناطق وأحجامها، السلسلة وترتيبها، والعلاقات ضمن سيناريوهات مبارزة فعلية.
- `P1-01` و`P1-03` و`P1-04` باقية مفتوحة كما في المرحلة 40. وبنود P2 الخاصة باختبار الخلفية والشبكة الحية واستئناف المباراة نفسها لم تتغير.

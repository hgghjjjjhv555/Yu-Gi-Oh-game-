# YGO Duel Origins — تقرير التدقيق والإصلاح: المرحلة 40

**النطاق:** إعادة مزامنة metadata العداد على البطاقات من لقطة OCGCore، وربط حقول الاستعلام المطلوبة بما يعرضه نموذج Card/Phaser. بُنيت المرحلة فوق أرشيف المرحلة 39.

## 1. المشكلة المثبتة

- يحدّث `OcgDuel.update()` عدادات البطاقة عند وصول `M.ADD_COUNTER` و`M.REMOVE_COUNTER` إلى `card.data.ctr`.
- لكن `openDuel().cards()` في `src/ocgcore/session.ts` لم يكن يطلب `OcgQueryFlags.COUNTERS`، وبالتالي لا يستطيع snapshot إرجاع `counters`.
- `OcgDuel.sync()` كان يعيد إسقاط الاسم/الموقع/الوضع/ATK/DEF والمالك، لكنه لا يعيد بناء عدادات البطاقة ولا يحذف خريطة عدادات قديمة اعتمادًا على OCGCore.
- عقد `ocgcore-wasm@0.1.6` يعرّف `OcgCardQueryInfo.counters` كحقل يُطلب عبر `OcgQueryFlags.COUNTERS`. كما أن OcgFieldPlayer snapshot لا يعرّف LP؛ لذلك لم أضف مصدر LP متخيّلًا إلى المزامنة.

## 2. الإصلاح

1. أضيف `OcgQueryFlags.COUNTERS` إلى union أعلام `duelQueryLocation` في `session.cards()`.
2. أثناء `sync()`، تستبدل `card.data.ctr` بالقيم الموجبة الصحيحة التي أعادها query، بدل دمجها مع map قديمة.
3. تحذف `card.data.ctr` عند خلو snapshot، حتى لا تبقى عدادات قديمة بعد إزالة آخر عداد.
4. تستمر رسائل ADD_COUNTER/REMOVE_COUNTER بالتحديث اللحظي بين snapshots؛ تظل snapshot هي مرجع reconciliation بعد كل دورة معالجة.

## 3. الملفات المتغيرة

| الملف | التغيير |
|---|---|
| `src/ocgcore/session.ts` | طلب COUNTERS ضمن استعلام البطاقات |
| `src/ocgcore/duel.ts` | مزامنة map العداد من snapshot وحذف stale/empty values |
| `tests/engine/ocgcoreProjection.test.ts` | اختبار استبدال/مسح counter map ضمن sync |
| `tests/engine/ocgcoreSession.test.ts` | اختبار تضمين OcgQueryFlags.COUNTERS في الاستعلام |
| `AUDIT_MASTER_FINDINGS.md` | تحديث P1-02 وإضافة نتيجة المرحلة 40 |
| `AUDIT_PHASE40.md` | تقرير المرحلة |

## 4. الاختبارات

- Harness معزول حمّل المصدر الفعلي بعد TypeScript transpile مع mocks للاعتماديات الخارجية: **4/4 PASS**.
- الحالات: الطلب يتضمن COUNTERS؛ snapshot يستبدل map stale بدل دمجها؛ snapshot فارغ يحذف العدادات القديمة؛ مزامنة metadata تحافظ على إعادة تعريف Token عند تبدل code مع العداد.
- أضيفت اختبارات Node إلى `tests/engine/ocgcoreSession.test.ts` و`tests/engine/ocgcoreProjection.test.ts`، لكن لم يمكن تشغيل npm test الرسمي بسبب غياب `tsx` و`node_modules`.
- تم التحقق من عقد `ocgcore-wasm@0.1.6` المنشور الذي يذكر counters ضمن query info وأنه مطلوب عبر COUNTERS flag. هذا تحقق من العقد وليس تشغيلًا للـWASM.

## 5. حدود ما لم يُنجز

- `P1-02` ما زال مفتوحًا جزئيًا: لا توجد مقارنة كاملة لـLP/المناطق/السلسلة/تبعيات equip/overlay مع حالة المحرك بعد كل خطوة. كما أن `OcgFieldPlayer` المنشور لا يعرض LP في snapshot، لذلك تبقى LP مستمدة من رسائل المحرك.
- لم تتوفر `assets/ocgcore/duel.json.gz` أو `node_modules` أو Node 24؛ لم يُشغّل OCGCore WASM أو Project Ignis CDB حقيقيين.
- لم تُجر اختبارات Phaser E2E أو Browser أو Android.
- لا يصح اعتبار 4/4 harness بديلًا عن `npm test` أو تكامل المحرك الحي.

## 6. بيئة التحقق

- Node المتاح: 22.16.0؛ المطلوب حسب `package.json`: 24.x.
- `npm test`: لم يبدأ بسبب عدم وجود `tsx` (exit 127 عند محاولة تشغيل runner).
- لا يوجد `node_modules` ولا OCGCore bundle مولدة.
- اختبارات harness: 4/4.

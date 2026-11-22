# YGO Duel Origins — تقرير المرحلة 26

**التاريخ:** 20 نوفمبر 2026  
**القاعدة:** شجرة المرحلة 25 بعد إصلاح سياسة صعوبة CPU  
**المجال:** فصل اختبارات الوحدات عن اختبارات OCGCore التي تتطلب قاعدة المبارزة المولدة.

## 1. المشكلة التي جرى التحقق منها

كانت `package.json` تحتوي `pretest` ينفذ `npm run prepare:ocgcore`. وبذلك كان `npm test` يشغل تجهيزًا خارجيًا يعتمد على مستودعات Project Ignis وملفات قاعدة البطاقات، حتى عند رغبة المطور في تشغيل اختبارات لا تحتاج قاعدة المبارزة المولدة. هذا يضعف الاختبارات السريعة والعمل دون اتصال ويخلط بين اختبارات المصدر واختبارات المحرك المتكاملة.

## 2. التعديلات

- حذف `pretest` حتى لا يعمل تجهيز OCGCore ضمنيًا عند `npm test`.
- أصبح `npm test` مجرد alias إلى `npm run test:unit`.
- إضافة `test:unit` لتشغيل اختبارات البطاقات والمحرك والترجمة والمشاهد.
- إضافة `test:integration` لتشغيل `prepare:ocgcore` صراحةً ثم اختبارات `tests/integration/**/*.test.ts`.
- الإبقاء على `test:ocgcore` كمسار مركز للاختبارات الأساسية التي تشغل OCGCore/WASM.
- إضافة `test:all` لتشغيل الوحدات أولًا ثم التكامل.
- نقل `tests/engine/bundle.test.ts` إلى `tests/integration/bundle.test.ts`.
- نقل اختبار `exactly the cards without duel-engine data are kept out of decks` من `tests/engine/decks.test.ts` إلى `tests/integration/decksCatalog.test.ts`؛ وبذلك تبقى اختبارات الدكات الاثنا عشر الباقية لا تقرأ ملف OCGCore المولد.
- نقل اختبارات المبارزة القديمة والردهة `duels.test.ts` و`lobby.test.ts` إلى `tests/engine/` لأنها لا تقرأ `duel.json.gz`.
- تحديث README لشرح الفرق بين الأوامر.
- إضافة `tests/engine/testRouting.test.ts` لحراسة عدم عودة `pretest` والتحقق من عزل اختبارات OCGCore.

## 3. مسارات التشغيل الناتجة

| الأمر | السلوك |
|---|---|
| `npm test` | يشغل اختبارات الوحدات فقط |
| `npm run test:unit` | نفس مجموعة الوحدات دون إعداد OCGCore |
| `npm run test:integration` | يجهز البيانات المولدة ثم يشغل مجموعة التكامل كاملة |
| `npm run test:ocgcore` | يجهز البيانات ويشغل مجموعة OCGCore المركزة |
| `npm run test:all` | الوحدات ثم التكامل |

الاختبارات التي ما زالت تتطلب ملفات OCGCore المولدة هي: `bundle.test.ts`, `decksCatalog.test.ts`, `cpu.test.ts`, `multiplayer.test.ts`, `ocgcore.test.ts`، وكلها أصبحت داخل `tests/integration/`.

## 4. نتائج التحقق

- اختبارات توجيه الاختبار والانحدار المحددة: **45/45 ناجحة**.
- اختبارات `tests/engine/decks.test.ts` بعد فصل اختبار البيانات المولدة: **11/11 ناجحة**.
- بحث مراجع الملفات أكد عدم وجود قراءة مباشرة لـ`assets/ocgcore/duel.json.gz` ضمن `tests/engine/` و`tests/cards/` وملفات `i18n` والمشاهد.
- كل ملفات `tests/integration/*.test.ts` الخمسة تشير صراحةً إلى `duel.json.gz`، ويتحقق اختبار التوجيه من هذا الشرط.
- ملفات JavaScript وMJS اجتازت `node --check`.
- ملف `package.json` اجتاز تحليل JSON، وفحص صياغة TypeScript شمل 196 ملفًا دون تشخيصات parser.

## 5. حدود التحقق

لم يُشغّل `npm test` الرسمي أو `npm run test:integration` عبر npm؛ `node_modules` غير موجود و`tsx` غير مثبت في بيئة التدقيق. كما لم تُشغل `prepare:ocgcore`، ولا اختبارات WASM الفعلية، ولا build. البيئة الحالية Node 22.16.0 بينما المشروع يحدد Node 24.x. لذلك أثبتت هذه المرحلة سلامة تقسيم الملفات والإعدادات والفحوص المستقلة، لكنها لا تدعي نجاح دورة CI كاملة.

## 6. القرار

تم إصلاح ربط كل الاختبارات بإعداد OCGCore على مستوى `package.json`، ونقل الاختبارات المعتمدة على البيانات المولدة إلى طبقة التكامل، وإضافة حارس يمنع رجوع المشكلة. يبقى التحقق النهائي تشغيل `npm ci` و`npm test` و`npm run test:integration` و`npm run test:all` على Node 24 في بيئة تحتوي اتصالًا/مصادر OCGCore المطلوبة.

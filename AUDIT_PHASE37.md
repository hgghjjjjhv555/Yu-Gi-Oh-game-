# تقرير المرحلة 37 — تغطية مهلة تنزيل OCGCore لجسم الاستجابة

**التاريخ:** 20 نوفمبر 2026
**الأساس:** `YGODuelOrigins-main-repair-phase36.zip` بعد فحص سلامة ZIP وبصمة الملف.
**النطاق:** معالجة توقف تنزيل `ocgcore/duel.json.gz` بعد وصول HTTP headers.

## 1. المشكلة المؤكدة

كان `fetchWithTimeout()` ينشئ مؤقت إلغاء ثم ينهيه في `finally` فور انتهاء `fetch()` وإرجاع `Response`. لكن `src/ocgcore/runtime.ts` كان يقرأ محتوى `duel.json.gz` بعد ذلك باستدعاء `download(response)`. لذلك كانت مهلة الـ90 ثانية لا تغطي قراءة جسم الاستجابة؛ إذا وصلت الترويسات ثم توقف نقل البيانات، يمكن أن يبقى `reader.read()` منتظرًا بلا حد زمني.

## 2. الإصلاح

- أضيف `fetchAndReadWithTimeout<T>()` في `src/fetchWithTimeout.ts`.
- تستمر مهلة الإلغاء وتمرير `AbortSignal` الأب حتى تكتمل دالة استهلاك جسم الاستجابة، وليس فقط حتى وصول الترويسات.
- يُلغى جسم الاستجابة غير المقروء قدر الإمكان عند فشل المستهلك، ويُزال المؤقت ومستمع إلغاء المستدعي دائمًا.
- استُخدم المسار الجديد لتنزيل `ocgcore/duel.json.gz` في `src/ocgcore/runtime.ts`.
- بقي بناء `cardData` داخل `runtime ??=`؛ لذلك لا تنشأ تنزيلات مكررة عند استدعاء `loadRuntime()` أكثر من مرة بينما الوعد المشترك يعمل أو بعد جاهزيته.
- تُلغى استجابة HTTP غير الناجحة قبل إرجاع خطأ الحالة، ولا يُحوّل خطأ HTTP إلى `DownloadError` الشبكي العام.

## 3. الاختبارات

- `fetchWithTimeout.test.ts`: **6/6 PASS**، بما فيها الاختبارات الثلاثة الأصلية والثلاثة الجديدة (تعليق الجسم بعد headers، إلغاء المستدعي أثناء قراءة الجسم، واكتمال consumer).
- `bundleValidation.test.ts`: **8/8 PASS**.
- `contentFingerprint.test.ts`: **3/3 PASS**.
- الإجمالي المركز: **17/17 PASS** باستخدام Node 22.16.0 native TypeScript stripping ومُحمّل محلي صغير لحل الامتدادات النسبية.
- `tsc --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM --strict src/fetchWithTimeout.ts`: PASS.
- TypeScript parser: **198 ملف TS/TSX، 0 syntax diagnostics**.
- JS/MJS/CJS `node --check`: **8/8**.
- JSON parse: **13/13**.

## 4. القيود

- `npm test` الرسمي لم يبدأ: `tsx: not found` (exit 127).
- لا توجد `node_modules`؛ Node المتاح 22.16.0، بينما `package.json` يطلب Node 24.x.
- لا توجد `assets/ocgcore/duel.json.gz` أو `data.json.gz`، ولا WASM/Lua runtime المولد. لم يتم تشغيل المبارزة الفعلية.
- الاختبارات تستخدم ReadableStream وfetch محاكيين لاختبار timeout/cancel، ولا تثبت أداء الخادم أو المتصفح أو الهاتف على شبكة حقيقية.

## 5. حالة السجل بعد المرحلة 37

- **P1-06 — مهلة تنزيل OCGCore لا تشمل جسم الاستجابة:** مغلق مصدريًا باختبارات محاكاة؛ يتبقى اختبار شبكة حي على متصفح/جهاز.
- **P1-01 — تكامل OCGCore/WASM والاختيارات الحقيقية:** مفتوح.
- **P1-02 — إثبات صحة القواعد ومصدر الحقيقة عبر `session.field()`:** مفتوح.
- **P1-03 — مباريات CPU الحقيقية ومستويات الصعوبة:** مفتوح.
- **P1-04 — Node 24 و`npm ci` والاختبارات والبناء الرسمي:** مفتوح.
- **P1-05 — سلامة Bundle:** مغلق مصدريًا على fixtures عبر المرحلتين 35–36؛ توافق Project Ignis الحقيقي لم يثبت.
- **P2-02/P2-10/P2-12:** ما زالت مفتوحة وفق السجل: دورة حياة الهاتف/المتصفح، خدمات Nostr/WebRTC/TURN الحية، واستئناف نفس حالة المبارزة بعد الانقطاع.

**الخلاصة:** أُغلقت فجوة مهلة نقل جسم حزمة OCGCore في المصدر واختبارات المحاكاة، مع الحفاظ على single-flight في `loadRuntime()`. لا تُعد هذه المرحلة إثباتًا لتكامل OCGCore/WASM الحقيقي أو جاهزية البناء والنشر.

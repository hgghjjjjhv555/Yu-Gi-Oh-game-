# تشغيل المشروع وإعادة التحقق

## المتطلبات

- Node.js 24.x (المشروع يصرح `engines.node = 24.x`) وnpm المرفق معه.
- اتصال شبكة أثناء تجهيز أصول OCGCore من revisions المحددة في المشروع، ما لم تكن الأصول قد جُهزت مسبقًا.
- لا يلزم نسخ أسرار أو بيانات إنتاج لتشغيل اختبارات المشروع المحلية.

## تثبيت وتشغيل التطوير

```bash
nvm install 24
nvm use 24
npm ci
npm run dev
```

يفعّل `npm run dev` مرحلة `prepare:ocgcore` تلقائيًا، ويجهز الأصول اللازمة من المصادر المثبتة. إعداد الحزمة في بيئة Linux التي جرى التحقق عليها أظهر تحذير npm 11 بشأن postinstall `esbuild@0.28.2` غير المعتمد عبر allowScripts؛ راجع `AUDIT_FINAL_REPORT.md`. لا تغيّر سياسة allowScripts آليًا دون مراجعة وثوقية الحزمة.

## إعادة الفحوص

شغّل الأوامر التالية بالتتابع، لأن `test:ocgcore` و`test:integration` يعيدان تجهيز bundle:

```bash
npm test
npm run check
npm run test:ocgcore
npm run test:integration
npm run build
npm audit
npm audit --omit=dev
```

للتحقق الدلالي الصريح من كامل tsconfig الافتراضي:

```bash
./node_modules/.bin/tsc -p tsconfig.json --noEmit
```

## تقرير تغطية البطاقات

```bash
npm run coverage
```

يشغّل هذا الأمر smoke ثم 300 مباراة fuzz ثم يولد ملف التغطية. في نسخة التدقيق الحالية نجح smoke وfuzz، لكن التوليد توقف لأن `game-data/online-cards.json` غير موجود. يلزم توفير الملف الرسمي من المصدر المعتمد قبل اعتبار coverage الكامل ناجحًا. لا تنشئ JSON فارغًا ولا تختلق قائمة بديلة؛ سيتوقف المولد برسالة `Coverage blocked` صريحة.

ملف `coverage/effects.json` المرفق تاريخي من 2026-11-09، وليس ملخص تغطية حديثًا. الحقول القديمة فيه لا تُستخدم كدليل للاختبارات أو الإصدار الحالي.

## مخرجات البناء

ينشئ `npm run build` مجلد `dist/`. اجتاز هذا الأمر على Linux x64 بعد إعداد أصول OCGCore؛ ظهرت تحذيرات من بعض JS chunks الأكبر من 500KB. لم يُنفذ اختبار تفاعلي بالمتصفح أو تحليل أداء بعد البناء.

## ما لا تغطيه هذه الأوامر

اجتياز الاختبارات المحلية لا يثبت عمل UI على Android أو شاشة لمس، ولا اتصال WebRTC بين عميلين مستقلين، أو TURN/ICE خلف NAT، أو خدمة Cloudflare/relay منشورة، أو صحة إعدادات إنتاج. لا تنشر إلى Cloudflare ولا تعدّل قاعدة بيانات إنتاج كجزء من هذه التعليمات. حدود التحقق مسجلة بالتفصيل في `AUDIT_FINAL_REPORT.md`.

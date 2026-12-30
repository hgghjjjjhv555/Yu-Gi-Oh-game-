# إصدار Solo المحلي فقط — حالة التحقق 30 ديسمبر 2026

## نطاق الإصدار
شاشة البداية تعرض Solo Duel وDeck Builder وReplays وSettings فقط. تم إخراج Multiplayer واللوبي والدردشة والمشاهدة وDiscord وNostr وWebRTC وTURN/relay وخدمات الحسابات والإحصاءات من هذا الفرع. كما أزيل مشغل YouTube وتهيئة Sentry وIP geolocation.

## الموارد داخل المستودع
- `assets/`: 177 ملفاً، 34,524,519 bytes.
- `assets/ocgcore/duel.json.gz`: 905,389 bytes، يحتوي 3,343 سجل بطاقة و2,683 نص Lua.
- ترافقه `duel.revision` و`duel.manifest.json` وملفا الترخيص.
- SHA-256: `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`.
- بصمة المصادر: `61442c04ea9b750438bc68dc7c21f23e668d9fc99e8767765cda6e49c0a0299a`.
- صور وجوه البطاقات وField Mat crops غير مضمنة. لا CDN أو proxy أو تنزيل تلقائي؛ يستخدم التطبيق ظهر البطاقة والمظهر الإجرائي المحلي.

## نتيجة CI
[CI #1483](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52836006644) نجح في 36/36 خطوة على code/test HEAD `ce091b0186242d53a51bc410fac9c5a9f7049e3a`. ثم حدّث workflow نفسه manifest/revision في [commit `164f175`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/164f175000861a1360824f73c35a32662571b46d).
- 815 unit tests ناجحة، 0 fail، 0 skipped.
- 150 integration tests ناجحة، 3 skipped، 0 fail.
- 100 seeded fuzz duels؛ 72,151 response مقبولة، 0 مرفوضة أو بلا إجابة.
- CPU benchmark: 100 مبارزة و50 زوجاً متناظراً صالحاً.
- الإنتاج/offline build والمتصفح وDeckEditor وRoutes/Settings وSolo duel وDeckEditor IO اجتازت.
- كل طلبات HTTP/WebSocket خارج الأصل محظورة في اختبارات التطوير والإنتاج.
- مسارات Worker القديمة /relay و/turn و/auth/* و/api/* أعادت 404 دون forwarding.
- Android WebView bundled dist اجتاز Chromium checks دون Service Worker أو اتصالات خارجية.

## تجهيز الاختبارات مقابل تشغيل اللعبة
تستخدم اللعبة والحزم المحلية حزمة OCGCore المختصرة المتعقبة. بعض اختبارات التكامل المتقدمة تحتاج مصادر CDB/Lua كاملة لبطاقات خارج الكتالوج المختصر؛ لذلك تضبط CI فقط `OCGCORE_REQUIRE_FULL_SOURCE=true` في خطوة تجهيز الاختبارات، وتظل الملفات الكاملة مؤقتة وغير متعقبة ولا تدخل في الحزم. الأوامر المحلية العادية لا تطلب المصادر الكاملة تلقائياً.

## التشغيل
يتطلب إعداد المصدر Node.js 24 وتوفر حزم npm المقفلة:
```sh
npm ci
npm run dev
npm run build:offline-app
npm run audit:offline-resources
```
نسخة الويب تحتاج تحميلها من أصل التطبيق للمرة الأولى وتثبيت Service Worker قبل إعادة تحميلها offline. أما WebView المعبأ فيقرأ موارده من الحزمة؛ اختبر CI مساره في Chromium.

## حدود معروفة
- لا صور وجوه بطاقات ولا Field Mat crops؛ هذا مقصود وتوجد بدائل محلية.
- لا Multiplayer أو Discord أو Relay/TURN في هذا الفرع؛ الاتصال الخارجي لم يُختبر لأنه خارج المنتج.
- لا APK ولا اختبار Android فعلي في هذه الدفعة. TASK-009 يبقى OPEN.
- مصدر نظيف بلا npm cache قد يحتاج registry لتثبيت الاعتماديات؛ هذا إعداد البناء وليس اتصالاً أثناء اللعب.
- SELECT_SUM ما زال جزئياً، و13 من 94 OCGCore message types معلّمة للمراجعة. بيانات CDB/العربية وHAND_RES/PLAYER_HINT لها مهام مفتوحة.
- نجاح Chromium لا يثبت سلوك جهاز Android فعلي أو أداءه أو دورة حياته.

راجع `AUDIT/OFFLINE_RECONCILIATION_2026-12-30.md` و`AUDIT/HANDOFF_LATEST.md` للأدلة.

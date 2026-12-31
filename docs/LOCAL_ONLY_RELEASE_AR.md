# إصدار Solo المحلي فقط — حالة التحقق 31 ديسمبر 2026

## تحديث أحدث — CI #1515 وSELECT_SUM Diagnostic #337

[CI #1515](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52896132474) نجح على `abc1ee6ded08c70629facf813a6d553a9643fbf4`: 33/33 خطوة تنفيذية، 826 وحدة ناجحة، 151/154 تكامل (3 تخطيات)، 100 مبارزة Fuzz مع 72,151 رداً مقبولاً و0 مرفوض/بلا إجابة، 72,251 لقطة حالة من دون chain/state mismatches، و100 CPU benchmark مع 50/50 زوجاً متناظراً صالحاً. تدقيق الموارد في هذا التشغيل: 179 ملف مصدر و41,368,362 bytes، و203 ملفات dist و46,265,671 bytes؛ طلبات Offline Worker الخارجية = 0.

[SELECT_SUM Diagnostic #337](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435) نجح 6/6 بعد إصلاح workflow ليطلب CDB/Lua الكامل المثبت في CI. [الأثر JSON #18302500248](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435/artifacts/18302500248) يضم ستة ملفات تتبع؛ الحالة `0x00010000` test-only في الذاكرة، لا تثبت مسار بطاقة أصلي أو universal parity. الحالة العامة تبقى PARTIAL / NOT PROVEN.

التنبيهات: `npm ci` = 0 ثغرات؛ تثبيت Playwright/Wrangler مؤقتاً خارج lockfile أظهر 3 High advisories غير منسوبة تفصيلاً. تحذيرات chunks فوق 500 kB باقية. صور وجوه البطاقات وField Mat crops غير مضمنة، واختبار Android ما زال Chromium فقط بلا APK أو جهاز فعلي.


## نطاق الإصدار
شاشة البداية تعرض Solo Duel وDeck Builder وReplays وSettings فقط. Multiplayer واللوبي والدردشة والمشاهدة وDiscord وNostr وWebRTC وTURN/relay وخدمات الحسابات المرتبطة بها خارج هذا الفرع. لا تعتبر إزالة هذه المسارات إصلاحاً لخدمات الاتصال الخارجي أو إثباتاً لقبولها.

## الموارد داخل المستودع والبناء
- جرد CI #1509: `assets/` = **179 ملفاً، 41,368,362 bytes**.
- `dist/` = **203 ملفات، 41,461,629 bytes** في تدقيق الموارد نفسه.
- `assets/ocgcore/duel.json.gz`: **905,389 bytes**، وبه **3,343 سجل بطاقة** و**2,683 نص Lua**.
- SHA-256: `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`.
- بصمة المصادر في تقرير الحزمة #1509: `05a8cfeb690638ac6819f37a886ed10c75a7cf36d08428d47d0b9915fbd3296e`.
- صور وجوه البطاقات وField Mat crops غير مضمنة في حزمة CI: `local_full_face_match=0`, `local_field_art_crop_match=0`. لا CDN أو proxy أو تنزيل صور أثناء التشغيل؛ يظهر ظهر البطاقة والمظهر الإجرائي المحلي.

## نتيجة CI الأحدث
[CI #1509](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405) اكتمل **success**. اجتازت الوظائف الثلاث، و**33/33 خطوة** في بوابة Node 24. اختُبر الكود على `acb6bb798d217a7528e4609dad902451506d5abb`. وبعد التحقق أنشأ workflow commit `2807cdfa72514a17c617ad400f4c60c0e581ba14` لتحديث `duel.manifest.json` و`duel.revision` فقط.

- Unit: **826 ناجحاً، 0 فشل، 0 تخطٍ**.
- OCGCore/Duel integration: **154 إجمالاً؛ 151 ناجحاً، 0 فشل، 3 تخطٍ**.
- Seeded Fuzz: **100 مبارزة مكتملة**، **72,151 رداً مقبولاً**، **0 مرفوضاً أو بلا إجابة**.
- CPU benchmark: **100 مبارزة** و**50 زوجاً متناظراً صالحاً**؛ هذه عينة benchmark وليست إثباتاً لتفوق AI لكل Deck أو FPS على هاتف.
- Production وOffline-only build، Phaser، DeckEditor desktop/mobile وعمليات IO، Routes/Settings/Solo duel اجتازت.
- عُزلت طلبات HTTP وWebSocket الخارجية؛ `externalRequestsInOfflineWorker=0`.
- حزمة Android WebView المضمّنة اجتازت مسار Chromium بلا Service Worker أو اتصالات خارجية.

## تدقيق المسارات ودورة الحياة
- مسار offline runtime ينتظر تهيئة Service Worker وفحص موارد manifest قبل إعلان جاهزية cache؛ ومسار Android المعبأ يعتمد الموارد bundled ولا يحتاج Service Worker.
- route history يتحقق من شكل/هوية route state، ويغطي push/replace/back/forward، مع منع تكرار Back أثناء انتظار popstate.
- `sceneWait` ينظف المؤقت ومستمعي shutdown/destroy/abort عند اكتمال أو إلغاء الانتظار.
- DuelScene يربط مستمعي window/resize/postupdate بدورة المشهد وينظفها عند shutdown، ويغلق جلسة المبارزة المعلقة.
- Card texture cache معزول لكل TextureManager، ويستخدم pins وLRU وحداً للذاكرة، ومُحمل الصور يحد التوازي ويضع مهلة للطلب ويزيل handlers عند اكتماله.
- اختبارات CI شغّلت مسارات DeckEditor وRoutes وSettings والمبارزة وإعادة التحميل دون اتصال. لم يظهر خلل جديد محدد وقابل لإعادة الإنتاج في هذه الجولة؛ لم تُجرَ تغييرات مصدر تخمينية.

## SELECT_SUM والاختبارات المتخطاة
- نجح اختبار packed zero-low على Core المثبت عبر Lua callback خاص بالاختبار؛ وهو إثبات محدود لقبول Core لهذه القيمة المعبأة، وليس بطاقة أصلية أو إثباتاً لكل ترتيبات المواد.
- تخطى CI حالة Drytron Mu Beta Fafnir لأن صفوف CDB الأصلية للبطاقات الأربع المطلوبة غير موجودة في نسخة Core المثبتة، وتخطى تشخيص permutation الاختياري وتشخيص Ferret Flames الاختياري.
- لذلك لا تزال حالة `SELECT_SUM` **PARTIAL / NOT PROVEN**؛ لا يُعلن اكتمال تغطية كل mandatory/mixed-controller/zone-order/pointer cases.

## الإعداد والتشغيل
يتطلب إعداد المصدر Node.js 24 وتوفر حزم npm المقفلة:
```sh
npm ci
npm run dev
npm run build:offline-app
npm run audit:offline-resources
```
نسخة الويب تحتاج تحميلها من أصل التطبيق للمرة الأولى وتثبيت Service Worker قبل إعادة التحميل offline. أما WebView المعبأ فيقرأ موارده من الحزمة. تجهيز clone نظيف قد يحتاج registry عند غياب npm cache؛ هذا إعداد بناء وليس اتصالاً مطلوباً أثناء تشغيل التطبيق المجهز.

## الحدود المفتوحة
- لا صور وجوه بطاقات ولا Field Mat crops في نسخة CI؛ البدائل محلية ولا يوجد مسار صورة خارجي.
- لا Multiplayer أو Discord أو Relay/TURN في هذا الفرع.
- لا APK ولا اختبار Android فعلي؛ قبول Chromium لا يثبت WebView على هاتف حقيقي. `TASK-009` يبقى OPEN.
- `SELECT_SUM` غير مثبت بالكامل، و13 من 94 OCGCore message types ما زالت معلّمة لمراجعة handlers.
- بيانات CDB/العربية و`HAND_RES`/`PLAYER_HINT` لها أعمال مفتوحة.
- بناء Android الفيزيائي، قياس الذاكرة/FPS على جهاز ضعيف، وتحليل حجم chunks ما زالت خارج قبول هذه الجولة.
- ملف `project-control/state.json` وسجل `project-control/runs.jsonl` لم تتم مزامنتهما إلى #1509 في هذا التحديث؛ هذا اختلاف توثيقي معروف، بينما سجل handoff والتقرير أدناه يعرضان التشغيل الأحدث. لا تعتمد على Project Snapshot القديم كمرجع لآخر CI حتى تُستكمل مزامنته.

## الأدلة
- [CI #1509](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405)
- [Card coverage artifact #1509](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405/artifacts/18297841369) — 2,211,158 bytes، ينتهي الاحتفاظ في 14 يناير 2027.
- [Branch](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/tree/audit/engine-quality-roadmap-20261123)

راجع `AUDIT/RECONCILIATION_2026-12-31_CI1509_OFFLINE_LIFECYCLE.md` للتفاصيل والتسلسل بين رأس الاختبار ورأس الفرع.

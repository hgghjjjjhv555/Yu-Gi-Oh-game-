# إصدار Solo المحلي فقط — حالة التحقق 31 ديسمبر 2026

## تحديث محرك CPU وواجهة رسائل المبارزة — CI #1590

[CI #1590](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53036535545) نجح بعد تحديث ملفات OCGCore وCardScripts وطبقة واجهة المبارزة. أصبحت شاشة Setup تعرض أربعة مستويات CPU قابلة للحفظ: Easy / Normal / Hard / Expert. الاختبارات تحققت من بقاء الاختيار بعد الانتقال إلى Deck Editor ومن وصول Expert إلى جلسة المبارزة. هذا تنفيذ أولي لملفات السلوك، وليس معايرة كاملة لقوة المستويات؛ benchmark الحالي لا يزال يقارن Hard مع Normal فقط.

أصبحت نتائج `HAND_RES` تعرض اختياري RPS والنتيجة، وتظهر `PLAYER_HINT` في لوحة تلميحات مرتبطة بمعرّف 64-bit وبمقعد اللاعب المستهدف، وتستمر حتى رسالة الإزالة المطابقة. تغطية المتصفح والتحقق من دورة حياة الواجهة نجحا. اختبار PLAYER_HINT الخاص بالمحرك يستعمل Lua fixture اختبارياً لاستدعاء Core API، ولا يدعي وجود بطاقة رسمية معروفة تطلق الرسالة.

- TASK-013: اكتمل ربط الرسائل بالواجهة ضمن نطاق الاختبارات؛ لم يعد مسار UI/Lifecycle مفتوحاً.
- TASK-003: SELECT_SUM ما زال PARTIAL_NOT_PROVEN لغياب دليل بطاقة رسمية ذات mandatory prompt غير فارغ.
- TASK-007: CDB/Arabic/artwork provenance ما زالت مفتوحة: 12 CDB gaps، و5 Arabic gaps، و775 source-art refs دون وجوه محلية.
- تفاصيل مستويات CPU وخطة المعايرة: [CPU_DIFFICULTY_PROFILES_AR_2026-12-31.md](CPU_DIFFICULTY_PROFILES_AR_2026-12-31.md).
- تفاصيل الأدلة والمهام: [تقرير مصالحة CI #1590](../AUDIT/RECONCILIATION_2026-12-31_CI1590_TASK003_TASK007_TASK013_CPU_LEVELS.md).


## تحديث Android — 31 ديسمبر 2026

تم بناء APK قابل للتثبيت بنجاح كحزمة **Debug** عبر [Android workflow #10](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030277237)، والـArtifact هو [android-debug-apk · 18355538742](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030277237/artifacts/18355538742). حجم APK هو 37,434,406 bytes، ومعرّف التطبيق `com.duelorigins.offline`، وتوقيعه بمفتاح Debug أنشأه Runner. بصمة SHA-256:

`aeb76a5256b57cc0ffb3a1cd852b51e5eaae069eb7100fc30b8dfc914c8661af`

اجتاز بناء Capacitor/Gradle وفحص محتويات APK ورزمة OCGCore المحلية. الحزمة لا تتضمن صور وجوه البطاقات ولا Field Mat crops؛ تستخدم البدائل المحلية المعلنة. هذا ليس Release APK بتوقيع إنتاجي. لم يتم تثبيت الحزمة أو اختبارها على هاتف فعلي، لذلك تظل Airplane-mode first launch ودورة حياة Android واللمس والتدوير والذاكرة والاستئناف والاحتفاظ بالدِكات بعد force-stop عناصر قبول مفتوحة. راجع [تقرير بناء APK وتدقيق دورة الحياة](../AUDIT/ANDROID_APK_BUILD_2026-12-31.md) و[قبول Android/WebView](ANDROID_WEBVIEW_OFFLINE_ACCEPTANCE.md).

أُعيد Workflow البناء إلى `workflow_dispatch` فقط بعد إتمام التشغيل المؤقت؛ لا يوجد trigger تلقائي مستمر للبناء.


## تحديث أحدث — CI #1517 وSELECT_SUM Diagnostic #337

[CI #1517](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469) نجح على كود/اختبارات الرأس `cd12b44ba65e35baddbfcf8464dcebe4928ae175`: الوظائف الثلاث ناجحة و36/36 خطوة Node 24 مكتملة. اجتازت 826 وحدة، و151/154 اختبار تكامل (3 تخطيات)، و100 مبارزة Fuzz مع 72,151 رداً مقبولاً و0 مرفوض/بلا إجابة، و72,251 لقطة حالة بلا chain/state mismatch، و100 CPU benchmark مع 50/50 زوجاً متناظراً صالحاً. تدقيق الأوفلاين أكد `externalRequestsInOfflineWorker=0` وحجب HTTP/WebSocket الخارجي. رأس الفرع الحالي `078d8c3b676b8f842df740d301d7cf9260385021` يحتوي توثيقاً فقط بعد التحقق.

[SELECT_SUM Diagnostic #337](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435) نجح 6/6 بعد إجبار تحضير CDB/Lua الكامل المثبت في CI التشخيصي فقط. [الأثر JSON #18302500248](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435/artifacts/18302500248) يضم ستة ملفات تتبع مفحوصة، بينها `zero-low` test-only في الذاكرة؛ لا يثبت مسار بطاقة أصلي أو universal parity. الحالة العامة تبقى PARTIAL / NOT PROVEN.

[Artifact بطاقة التغطية #1517](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469/artifacts/18302303588) حجمه 2,199,927 bytes. التنبيهات: `npm ci` = 0 ثغرات؛ تثبيت Playwright/Wrangler مؤقتاً خارج lockfile أظهر 3 High advisories غير منسوبة تفصيلاً. تحذيرات chunks فوق 500 kB باقية. صور وجوه البطاقات وField Mat crops غير مضمنة، واختبار Android ما زال Chromium فقط بلا APK أو جهاز فعلي.

> Project Control validator اجتاز 283 سجلاً و5/5 views في #1517، لكن `runs.jsonl` و`state.json` لم يكونا محدثين لتضمين تشغيلات #1511–#1517 وDiagnostic #336/#337. يجب إكمال المزامنة وتوليد الإسقاطات والتحقق منها؛ لا تعتبر حالة Project Snapshot الحالية متزامنة.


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

[CI #1517](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469) اكتمل **success**؛ الوظائف الثلاث اجتازت، و36/36 خطوة Node 24 نجحت. اختُبر كود/اختبارات `cd12b44ba65e35baddbfcf8464dcebe4928ae175`، ثم أضيف commit توثيق فقط إلى الفرع.

- Unit: **826 ناجحاً، 0 فشل، 0 تخطٍ**.
- OCGCore/Duel integration: **154 إجمالاً؛ 151 ناجحاً، 0 فشل، 3 تخطٍ**.
- Seeded Fuzz: **100 مبارزة مكتملة**، **72,151 رداً مقبولاً**، **0 مرفوضاً أو بلا إجابة**، **72,251** لقطة حقل وصفر chain/state snapshot mismatch.
- CPU benchmark: **100 مبارزة** و**50/50 زوجاً متناظراً صالحاً**.
- Production وOffline-only build وPhaser وDeckEditor desktop/mobile وعمليات IO وRoutes/Settings/Solo duel اجتازت.
- حُجبت طلبات HTTP/WebSocket الخارجية؛ `externalRequestsInOfflineWorker=0`، واجتاز Offline-only production مع حظر الاتصالات off-origin.
- Android WebView bundled-dist بُني واجتاز Chromium acceptance فقط؛ **لا APK ولا اختبار جهاز Android فعلي**.
- Artifact التغطية #1517: [18302303588](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469/artifacts/18302303588)، 2,199,927 bytes.
- Diagnostic #337: [نجاح 6/6](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435)، وArtifact [18302500248](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435/artifacts/18302500248).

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

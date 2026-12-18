# أمنيات المنتج الرئيسية وخطة التنفيذ بالترتيب — YGO Duel Origins

**التاريخ:** 18 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**فرع التنفيذ الوحيد:** `audit/engine-quality-roadmap-20261123` (#2)  
**نوع الوثيقة:** المرجع الأعلى لترتيب أمنيات المنتج ومراحل إنجازها.  
**حالة الخطة:** معتمدة كترتيب عمل مبدئي؛ كل بند يبقى مفتوحاً حتى إثباته باختبار على #2.

> هذه الوثيقة تنظّم ما نريد أن يصبح عليه المنتج. لا تجعل أي ميزة مكتملة لمجرد وجودها في فرع آخر. الفروع الأخرى تعطينا أفكاراً وخرائط وملاحظات وأحياناً اختبارات مرشحة؛ أما القرار النهائي فيأتي من تدقيق #2 وتنفيذ أفضل منه واختباره عليه.

---

## آخر حالة تنفيذ — 18 ديسمبر 2026

- آخر رأس فرع #2 بعد جولة الاختبارات والتوثيق الجاري: سيُثبّت SHA الالتزام الناتج من هذا التحديث في سجل التسليم.
- رأس الشيفرة/الاختبارات الذي اجتاز البوابة كاملة: `df1a8e13d0da50ff02546d75084d32c74459e26c`.
- `main` لم يتغير: `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 يبقى Open/Draft/Not merged ولا دمج أو حذف لأي فرع.
- **المرحلة 0 — Monster Reborn + Flute: PASS.** CI #1301 (run ID `50300320638`) اجتاز 874/874 وحدة، 194 تكامل مع 3 skips و0 failures، Fuzz 100/100 و72,151 استجابة بلا رفض/فقد، benchmark/build/browser/image-loader/local relay tests كلها PASS. التفاصيل في `AUDIT/RECONCILIATION_2026-12-18_CI1301_FULL_GATE_AND_CARD_COVERAGE.md`.
- **المرحلة 1 — جرد الموارد: IN PROGRESS.** يوجد جرد أولي + manifest لـ3,208 سجلات. فقط 3 صور بطاقات لها تطابق محلي؛ resolver خارجي مضبوط لـ3,201؛ Arabic gaps 11 passcodes؛ 6 passcodes لوحظت في fuzz خارج manifest؛ 3 مجموعات duplicate passcodes؛ 9 CDB missing/unavailable. راجع تقرير CI/manifest.
- لم يبدأ تنفيذ Offline بعد: لا Service Worker/PWA في #2، ولا اختبار cold/offline acceptance. الترخيص ومصدر صور البطاقات غير متحققين.
- سجل Project Control يظل بحاجة إلى reconciliation للـcanonical JSON/JSONL مع نتيجة #1301؛ نجاح الـvalidator لا يعني أن run ledger صار حديثاً.

## 1. الهدف النهائي للمشروع

نريد تحويل YGO Duel Origins إلى لعبة مكتملة ومستقرة، تعمل محلياً قدر الإمكان، ويستطيع المستخدم تشغيل المبارزة الفردية ومحرر المجموعات والبيانات والصور والمؤثرات دون اعتماد أساسي على خدمات خارجية أو اتصال إنترنت.

الأهداف الكبرى:

1. **صحة المبارزة:** OCGCore ورسائله واختياراته وسلاسله وحركة البطاقات والـUID وحالة اللوحة تعمل بدقة، ولا تظهر قرارات CPU أو الواجهة خارج ما يسمح به Core.
2. **تشغيل Offline حقيقي:** صور البطاقات والبيانات والسكريبتات والمحرك والخطوط والصوت والمؤثرات والخلفيات والموارد والواجهة محلية. لا تتطلب المبارزة الفردية أو محرر المجموعات الإنترنت بعد تجهيز الحزمة.
3. **عدم الاعتماد الخفي على الشبكة:** كل طلب خارجي معروف ومصنّف؛ الوظائف الخارجية اختيارية أو مستضافة محلياً أو معطلة في Offline، ولا توجد اتصالات مفاجئة عند فتح التطبيق.
4. **تغطية أعمق من الفروع التجريبية:** لا نكتفي بنقل ما أضافه #11/#12/#14 أو غيرها؛ نستخدم ما تعلمناه منها ونكمل النواقص ونصلح أخطاءها ونختبر الحالات التي لم تختبرها.
5. **ذكاء اصطناعي حقيقي:** CPU قانوني أولاً، ثم استراتيجي حسب المجموعة والبطاقات والموارد، مع مستويات مختلفة مقاسة.
6. **أداء وهواتف:** ذاكرة وصور وFPS وسرعة قرار CPU مستقرة على أجهزة محدودة المواصفات.
7. **Android/APK:** حزمة قابلة للتثبيت بعد نجاح المحرك والموارد والـOffline، واختبار WebView على أجهزة فعلية.
8. **واجهة مكتملة لاحقاً:** لوحة دقيقة، قوائم سياقية، أزرار تعمل فعلاً، لمس ووضع أفقي، تعريب صحيح وتحديث الحالة دون تكرار أو تداخل.
9. **توثيق يمكن استئناف العمل منه:** مرجع واحد للأمنيات، ومرجع واحد لمعلومات الفروع، وسجل أدلة/اختبارات يوضح ما أُنجز وما لم يثبت وما التالي.

## 2. معنى «كل المشروع Offline»

يجب ألا نخلط بين ثلاثة مستويات مختلفة:

### A. Offline أثناء تشغيل اللعبة — الهدف الأساسي

بعد تثبيت/تجهيز التطبيق وحزم موارده محلياً:

- يفتح التطبيق ويعمل دون إنترنت.
- يفتح محرر المجموعات، ويعرض البطاقات وتفاصيلها، وينشئ ويحفظ ويستورد ويصدر محلياً.
- تبدأ مبارزة Solo ضد CPU باستخدام OCGCore/WASM والـCDB والـLua واللغة المحلية.
- كل وجوه البطاقات والظهر وTokens وصور الميادين والشخصيات والخلفيات والأيقونات محلية.
- الخطوط والأصوات والمؤثرات والموسيقى التي نملك حق استخدامها محلية.
- لا يطلب التطبيق خطوط Google أو YouTube أو صوراً من YGOPRODeck/wsrv أو flags/avatars خارجية كي يعرض الواجهة أو المبارزة.
- لا يجري Analytics/telemetry أو تحديد دولة أو طلب حساب أو اتصال Relay في وضع Offline.
- إذا كانت ميزة تحتاج الإنترنت فعلاً، تُعطّل بوضوح أو تعرض أن الميزة Online-only؛ لا تفشل أجزاء Solo بسببها.

### B. Offline من أول تشغيل على جهاز جديد

هذا أقوى من Warm-cache. يجب أن تكون الأصول الضرورية موجودة داخل حزمة التثبيت أو ملفات محلية سبق نسخها إلى الجهاز. تطبيق PWA لا يستطيع ضمان أول تثبيت دون اتصال إذا لم يكن التطبيق قد زار الموقع وحمّل Service Worker وموارده سابقاً. لذلك نختبر مسارين منفصلين:
- PWA بعد تثبيت/زيارة أولى متصلة ثم قطع الشبكة.
- Android/package يحتوي الموارد الأساسية ثم أول تشغيل في وضع الطيران.

### C. بناء المشروع وتحديث بياناته دون إنترنت

هذا مستوى لاحق لكنه مطلوب ضمن «كل شيء محلي» قدر الإمكان:
- Node 24 وnpm dependencies من cache/registry محلي أو أرشيف حزم معتمد.
- ProjectIgnis CardScripts وBabelCDB وDistribution عند revisions مثبتة، محفوظة محلياً مع SHA-256 وملفات LICENSE/COPYING.
- إعداد البناء لا يحتاج `git fetch` أو تنزيل ملفات من GitHub وقت البناء عندما تكون النسخ المحلية جاهزة.
- إعادة بناء `duel.json.gz` والموارد من البيانات المحلية بشكل قابل للتكرار.

**حد وظيفي لا يمكن إلغاؤه بمجرد جعل الملفات محلية:** اللعب الجماعي العالمي، Discord OAuth، خدمات الحسابات، Nostr public relays، TURN الخارجي، Cloudflare API وDiscord webhook تحتاج اتصالاً بخوادم. الحل الصحيح هو فصلها عن Offline وتقديم Solo/Deck Editor محلي كامل؛ ثم نقرر لاحقاً هل نحتاج LAN محلياً أو خادماً ذاتياً اختيارياً. لا نزعم أن Multiplayer عالمي يعمل بلا شبكة.

---

## 3. ترتيب التنفيذ الإلزامي

هذه هي الأولوية التي سنمشي عليها. لا نبدأ تحسيناً كبيراً في مرحلة لاحقة قبل تثبيت بوابة المرحلة السابقة، إلا إذا ظهر عائق P0 موثق.

## المرحلة 0 — Monster Reborn وإغلاق بوابة التكامل الحالية

**الأولوية:** P0 — أول عمل الآن.

### المطلوب
- تثبيت أن Monster Reborn في القائمة الحالية LIMITED (نسخة واحدة) كما في سياسة `main`.
- إبقاء Monster Reborn FORBIDDEN في قائمة GOAT التاريخية.
- التأكد أن Deck Editor يقبل نسخة واحدة ويرفض الثانية.
- التأكد أن النسخ التاريخية من Yugi Starter تترحل إلى الحالية فقط إن لم يعدّل اللاعب مجموعته؛ وألا تمسح تغييرات اللاعب.
- اختبار تأثير The Flute of Summoning Dragon مع Lord of D. وBlue-Eyes White Dragon باستخدام السكربت الأصلي وOCGCore الحقيقي.
- إصلاح أي فشل جديد يظهر في #2 فقط، ثم إعادة الاختبار على commit الإصلاح الجديد.

### الحالة الحالية
- السياسة والإصلاحات: commits `3a3e8e84...`, `f4e60f2...`, `ec8adac...`.
- **PASS — CI #1301** على `df1a8e13d0da50ff02546d75084d32c74459e26c`: 874 unit pass / 0 fail؛ 194 integration pass / 3 skipped / 0 fail؛ Fuzz 100/100 و72,151 accepted / 0 rejected / 0 unanswered؛ CPU benchmark 100 duels؛ production build؛ browser E2E؛ Phaser real card loader؛ local Worker/Trystero.
- اختبارات Monster Reborn Limited الآن وForbidden في GOAT التاريخية، وFlute/Lord of D./Blue-Eyes على Core الحقيقي، ظهرت صراحة ضمن passing assertions.
- سجل الإثبات: `AUDIT/RECONCILIATION_2026-12-18_CI1301_FULL_GATE_AND_CARD_COVERAGE.md`.

### اختبارات القبول
1. Full quality gate على #2: Unit، Self-check، OCGCore integration، Fuzz، CPU benchmark، build، browser، image loader، Worker/relay، manifests.
2. قراءة سجل CI وأثره وربطه بالـSHA نفسه.
3. إذا فشل: نصلح السبب الحقيقي ولا نخفف assertion.
4. لا تبدأ المرحلة التالية باعتبار Monster Reborn مغلقة حتى PASS كامل على HEAD الحالي، أو توثيق حدود فشل غير متعلق بالإصلاح.

## المرحلة 1 — جرد كامل لكل ما هو محلي وما يحتاج اتصالاً

**الأولوية:** P0 بعد إغلاق المرحلة 0. هذه مرحلة معرفة وتصنيف وليست إعادة تصميم.

### ما سنجرده
- كل `fetch` وXHR وWebSocket وEventSource وWebRTC وService Worker وWorker.
- كل URL خارجي في TypeScript/JavaScript/HTML/CSS/JSON.
- الخطوط والصور وصور البطاقات والـtokens والميادين والشخصيات والأعلام والـavatars والخلفيات والإطارات والأيقونات.
- الأصوات والمؤثرات والموسيقى والفيديو/YouTube.
- بيانات البطاقات: CDB وLua والـlocale والنصوص والـPasscodes والـaliases والـBanlists.
- OCGCore WASM والـtrimmed bundle وأي ملفات تحميل/تهيئة.
- مكتبات npm وتبعيات البناء ووقت تشغيل Browser.
- خدمات الحساب وDiscord OAuth/Stats وNostr وTrystero وTURN وCloudflare Worker/D1 وAnalytics/monitoring.
- التخزين المحلي وIndexedDB وCache Storage وService Worker ومفاتيح الإصدارات والـquota.
- API endpoints وطلبات التحديث والـversion checks والتوجيه إلى CDN/proxies.

### تصنيف كل عنصر
كل عنصر يحصل على:
1. الاسم والمسار والوظيفة.
2. محلي أم خارجي أم يولّد محلياً من مصدر خارجي.
3. هل هو ضروري لـSolo/Deck Editor/Boot أم اختياري أو Online-only أو Build-time.
4. مصدره وإصداره وحقوقه/ترخيصه.
5. المسارات والدوال التي تستخدمه.
6. البديل المحلي أو قرار تعطيله أو الإبقاء عليه في Online فقط.
7. اختباره وطريقة كشف أي اتصال غير متوقع.
8. الحالة: PROVEN_LOCAL / EXTERNAL_REQUIRED / OPTIONAL_EXTERNAL / BUILD_TIME_EXTERNAL / UNKNOWN / BLOCKED.

### الجرد الأولي المؤكد من #2 — ليس الجرد النهائي

| المجال | ما ظهر في المصدر الحالي | الإجراء المستهدف |
|---|---|---|
| Google Tag Manager | تحميل من `index.html` | إزالة الاتصال غير الضروري أو تعطيله صراحة في Offline؛ تحديد ما إذا كان Analytics مطلوباً أصلاً |
| Google Fonts | `fonts.googleapis.com` و`fonts.gstatic.com` لخطّي Tektur وCairo | تضمين الخطوط محلياً ومراجعة ملفات الترخيص والأوزان والـfallback |
| صور ميادين Field Spell | `src/ui/fieldMat.ts` يستخدم `wsrv.nl` فوق صور YGOPRODeck عند عدم وجود texture | حزمة محلية لكل Field Mat مطلوبة، أو fallback محلي مصمم؛ لا طلب بعيد أثناء المبارزة Offline |
| موسيقى الخلفية | `src/app/music.ts` يستخدم YouTube IFrame API و`youtube.com/iframe_api` | استبدالها بمكتبة موسيقى محلية مرخصة/أصلية، أو تعطيل البث الخارجي في Offline |
| صور اللاعبين | `src/multiplayer/profile.ts` يستخدم صور Discord وwsrv وبعض صور avatar الخارجية | صور/avatars افتراضية محلية؛ صورة Discord لا تكون شرطاً للواجهة |
| أعلام الدول | `flagsapi.com` و`flagcdn.com`، مع وجود مجموعة أعلام محلية محدودة | تضمين جميع الأعلام المطلوبة محلياً أو استخدام رمز/علم محلي بديل |
| تحديد الدولة | `https://api.country.is/` | جعله اختيارياً، مع اختيار يدوي/محلي؛ لا lookup IP في وضع Offline |
| Lobby وSignaling | Nostr على `duelorigins.online/relay` والخمس relays العامة في `src/multiplayer/lobby.ts` | Online-only؛ لا تُفتح sockets في Offline |
| WebRTC/TURN | `/turn` وTrystero/WebRTC؛ Worker يطلب بيانات TURN من Cloudflare Realtime API | Online-only؛ لا تجعل فشل TURN يؤثر على Solo |
| حسابات Discord | `worker/accounts.js` وOAuth وDiscord API؛ وإحصاءات D1 | Online-only؛ الاحتفاظ بملف محلي ومجموعات المستخدم دون حساب خارجي |
| Discord bot/webhook | `worker/discord.js` يتصل بـDiscord API/Webhook | Online-only، ولا يكون شرطاً لإنهاء المبارزة |
| تحضير OCGCore | `scripts/prepare-ocgcore.mjs` يجلب CardScripts وBabelCDB وDistribution من GitHub عند التحضير | حفظ revisions/archives محلياً مع provenance وhash، وتمكين build بلا git/network |
| npm packages | `package-lock.json` يثبت الإصدارات، لكن التثبيت العادي يحتاج registry ما لم تكن الحزم في cache | إنشاء مسار provisioning/build offline مثبت وقابل للتكرار |
| Sentry package | `@sentry/browser` موجود ضمن dependencies؛ لم نثبت في هذه الجولة callsite نشطاً له | البحث عن كل import/init/runtime use قبل اعتباره اتصالاً قائماً أو حذفه |
| Social preview metadata | `og:url` و`og:image` في `index.html` | تمييز metadata التي لا تحمل داخل واجهة التطبيق عن طلبات runtime |

### الموجود محلياً حالياً
جرد شجرة #2 أظهر 186 ملفاً داخل `assets/`، تتضمن:
- 27 ملف WAV وملف MP3 واحد للمؤثرات/الصوت (28 ملفاً محلياً).
- خطين TTF: `matrix-book.ttf` و`stone-serif-sc-bold.ttf`.
- 10 أعلام محلية ضمن `assets/flags`، وصور شخصيات ضمن `assets/portraits`.
- صور UI وSVG وأيقونات وإطارات وصور Anime/God محلية.
- أصول محلية موجودة لا تعني اكتمال صور الوجوه الرسمية لكل البطاقات.

### فجوة صور البطاقات التي نبدأ منها
- #2 لديه resolver/passcode والـtexture cache والـimage lifecycle؛ هذا لا يعني أنه يحتوي كل وجوه البطاقات كملفات محلية.
- مرشح #14 يحمل 3,151 وجه بطاقة +36 صورة ميدان =3,187 ملفاً.
- التقرير السابق أثبت أن ملفات 33 Token passcodes غير موجودة في pack (0/33).
- Alternate art وAnime crops ليست كاملة في الحزمة، وحقوق/تراخيص إعادة التوزيع غير مثبتة.
- المطلوب ليس مجرد نقل pack: نعيد بناء Catalog أشمل من مصادر المشروع، نضيف Tokens، نطابق كل passcode ومسار، نتحقق من الصور التالفة/المفقودة والتكرارات والأبعاد والحجم والحقوق، ثم ننفذ التحميل المحلي والاختبارات.

**مخرج المرحلة 1:** ملف جرد شامل مولّد من المصدر، مع جدول الاتصالات، وجدول الأصول المحلية/الناقصة، ومخطط تدفق لكل اتصال، وقائمة إجراءات المرحلة 2.

## المرحلة 2 — تحويل تشغيل اللعبة إلى Local-first / Offline فعلي

**الأولوية:** P1 — أول مشروع كبير بعد الجرد.

### 2.1 صور البطاقات وكل الصور
- كل بطاقة قابلة للعرض تحصل على صورة وجه محلية أو fallback محلي معلن؛ لا نعتمد على URLs خارجية في Solo أو Deck Editor.
- تضمين Tokens الـ33 وكل بطاقة runtime مطلوبة، field art، الظهر، Alternate Art المعتمدة، Anime crops إذا كانت جزءاً من إعداد Anime، صور الشخصيات، صور الأعلام، صور المساعدة والخلفيات.
- حفظ Manifest يحوي Card ID/Passcode/source URL/source revision/license status/width/height/bytes/SHA-256/file path.
- التحقق من كل Path واسم ملف وامتداد وhash، وإصلاح الـresolver والـcatalog والدوال التي تستخدمه في DeckEditor وDuelScene وCardPanel وBootScene والـpreviews.
- لا صورة مفقودة تتحول إلى طلب خارجي خفي؛ fallback محلي واضح مع log محدود.
- إكمال دورة حياة الصور: load/unload/pin/LRU/inflight cancellation/cache quotas؛ منع حذف texture مستخدم حالياً ومنع تضاعف Cache Storage وIndexedDB دون داعٍ.
- تنزيل/تثبيت الحزم يكون قابل للاستئناف ومصحوباً بنسبة تقدم وحجم وتحقق Hash وفشل قابل للاستعادة/rollback.

### 2.2 بيانات البطاقات والمحرك محلياً
- تضمين OCGCore WASM وكل data/JSON/GZIP المطلوب تشغيله.
- تضمين CDB وCardScripts وdependencies وlocales والنصوص المطلوبة من revisions مثبتة.
- لا تعتمد المبارزة على طلب تحميل Lua/CDB أو card lookup من خادم.
- فصل بيانات Deck Editor المرجعية عن Runtime data؛ لا نسمح ببطاقات بلا CDB/script مناسب أن تدخل المبارزة.
- إنشاء manifest موحد يربط passcode وcard ID وaliases وCDB row وLua files وimages والنص العربي.

### 2.3 الخطوط والصوت والمؤثرات والواجهة
- نقل Tektur وCairo إلى ملفات محلية متوافقة مع التراخيص والأوزان المستخدمة.
- الإبقاء على المؤثرات الصوتية المحلية الـ28 وفحص كل مسار وصيغة؛ أي مؤثر مفقود لا يسبب تعليقاً.
- الموسيقى الخارجية تُستبدل بمسارات محلية أصلية أو مرخصة، مع تحكم كامل في التشغيل والإيقاف والتحميل. لا ننسخ موسيقى محمية من YouTube محلياً دون حقوق.
- جميع صور الأزرار والخلفيات والأيقونات والـportraits والـflags والـAnime/Gods/Frames محلية.
- المؤثرات البصرية/Shader/animations يجب أن تعمل دون مكتبة خارجية وقت التشغيل.
- لا تحميل خطوط أو صور أو audio من CDN/Proxy في Offline.

### 2.4 إزالة الاعتماد الشبكي الخفي
- Offline mode لا يطلب Google Fonts/GTM/YouTube/country lookup/avatar/flags/field art/analytics.
- منع boot/account services من عرقلة الدخول إلى Solo.
- إيقاف WebSocket/Relay/Turn/Discord endpoints عند Offline.
- فصل Online services خلف اختيار/وضع Online واضح؛ لا تتصل قبل تفعيل ميزة تحتاجها.
- تخزين إعدادات المستخدم والدكات محلياً مع export/import ونسخ احتياطي.

### 2.5 Service Worker وCache
- ندرس #11/#12 كمصدر أفكار، لكن نعيد التصميم حسب قيود #2.
- تصنيف required core / optional assets / artwork packs / online resources.
- لا نستخدم `cache.addAll` لمجموعة إلزامية ضخمة دون معالجة فشل جزئي واستعادة.
- تحديث ذري بإصدارات وSHA-256 وrollback إلى آخر حزمة صالحة.
- إدارة quota/eviction وLRU مع عدم حذف الصور المثبتة، ولا نكرر التخزين في عدة Cache stores.
- إصلاح سلوك قراءة Cache عند `navigator.onLine=false`؛ يجب فحص المحلي قبل رفض الطلب.
- منع مشاركة inflight request بطريقة تربط AbortSignal لمستخدم بآخر أو تتسبب في إلغاء غير متوقع.
- وضوح حالة Offline readiness: ما الذي ثُبت وما المفقود وما حجم التخزين.

### 2.6 الاختبارات
1. Browser network audit: منع كل الاتصالات الخارجية أثناء Offline وتسجيل أي محاولة.
2. Warm-cache offline: قطع الإنترنت بعد تحميل الحزمة.
3. Cold-start offline: حزمة APK/أصول مثبتة محلياً ثم أول تشغيل دون إنترنت.
4. Solo duel حقيقي ببطاقات تعتمد على Lua/CDB محليين، وليس Demo.
5. Deck Editor: عرض الصور والبحث والتعديل والحفظ والاستيراد/التصدير وإعادة التشغيل.
6. جميع الصور في اليد/الملعب/المقبرة/المنفي/المعاينة والـtokens.
7. الموسيقى والمؤثرات والخطوط واللغة العربية/RTL.
8. اختبار فقد ملف/Hash خاطئ/Cache quota/تحديث فاشل/rollback.
9. تأكيد أن الاتصالات Online-only لا تُنشأ إطلاقاً في Offline.

**مخرج المرحلة 2:** لعبة Solo وDeck Editor تعملان دون إنترنت ولا تعتمد وظائفهما الأساسية على أي خدمة خارجية.

## المرحلة 3 — SELECT_SUM: تغطية فعلية أعلى من الفروع

**الأولوية:** P1 بعد Local-first الأساسي.

### ما هو موجود
- #2 لديه `validUniqueIndices()` والتحقق من index uniqueness/range في `src/ocgcore/choices.ts`؛ لا نستبدله بإصدارات أقل اكتمالاً من #5/#6/#7.
- هناك ثمانية مسارات أصلية bounded تم توثيقها: Ritual Raven packed values، Benghalancer Link4، Protectcode Talker Link3، Level Resist Wall من Deck، Jurrac Stego mixed Hand/Deck، Spacetime Graveyard، Spirit Elimination MZONE، وSubterror Nemesis Warrior مع Soul Exchange cross-controller.
- لا نعلن اكتمال SELECT_SUM. نتائج الفروع الأخرى لا تغلق المهمة على #2 إلا بعد إعادة تشغيل نفس الحالة على HEAD الحالي.

### ما سنكمله
1. مسح جميع `SelectWithSumEqual` و`SelectWithSumGreater` في scripts revision المثبتة وربط كل caller باختبار أو سبب استبعاد.
2. mandatory groups الحقيقية إن وجدت أو إثبات عدم وجودها في revision المحدد مع عدم التعميم على جميع الإصدارات.
3. zero-contribution candidates ومواد القيمة صفر، وmin/max/mandatory semantics.
4. ترتيب المؤشرات/المؤشرات الفيزيائية/الـpointer ordering والـzone ordering.
5. hand/deck/grave/banished/extra/field ومناطق متعددة في Prompt واحد.
6. same-controller وcross-controller، تأثيرات الإذن بالتضحية/المواد، ومصدر التحكم الأصلي.
7. permutation/order cases والاختيارات الجزئية/الإجبارية/الاختيارية.
8. CPU/Adapter/Lockstep acceptance مقابل Core acceptance وRETRY trace.
9. تصحيح UI/response handling فقط إذا أثبت test أصلي أن عقدة #2 خاطئة.

### قواعد الإثبات
- Official pinned Lua + pinned CDB + real OCGCore WASM عند ادعاء صحة تأثير بطاقة.
- Lua fixture معدلة + pinned Core مسموحة لاختبار API/contract فقط، وتوصف كذلك.
- لا Inject لرسائل Core يدوياً، ولا تغيير cancellation sets، ولا fake prompts، ولا شكل اختبار يعيد نفس النتيجة دون تشغيل المسار.
- كل سيناريو يحدد prompt fields، source card، physical card locations، CPU response، Adapter، Lockstep، Core acceptance/retry وحالة ما بعد الحل.

**بوابة الإغلاق:** كل caller مصنف، كل حالة مهمة ذات دليل، لا mismatch غير مفسر، ولا ادعاء universal إذا بقيت عائلة غير مغطاة.

## المرحلة 4 — رسائل OCGCore والمحرك وقواعد المبارزة

**الأولوية:** P1.

- إعادة بناء Message Matrix على HEAD الحالي (عدد الأنواع/flags لا يُنسخ من snapshot قديم).
- لكل رسالة: payload، source opcode، تأثيرها على Snapshot، projection، event/UI، هل تتطلب Prompt، response schema، cancellation/retry/timeout.
- مراجعة DECK_TOP وREVERSE_DECK، SHUFFLE، MOVE، POS_CHANGE، DRAW، SUMMON/SET، DESTROY/REMOVE، RELOAD_FIELD، CHAIN/CHAIN_DISABLED، Equip/Target، Counters/Overlay، Tokens، LP والهوية UID.
- HAND_RES وPLAYER_HINT: التنفيذ موجود في #2؛ المتبقي إثبات Phaser visual path وsource card path الرسمي إن وجد، وتحديث TASK/FND القديمة التي لا تزال تقول إنه غير موجود.
- مراجعة SELECT_CARD/TRIBUTE/PLACE/POSITION/CHAIN/ANNOUNCE/RPS/PLAYER_HINT وكل الـprompts، والتأكد أن كل زر وCPU يرسل الرد الصحيح.
- إكمال MUST_ATTACK source/target departure وchain/replay وnatural Core RETRY cases عند وجود source path حقيقي.
- اختبار summon/tribute/flip/position/Spell/Trap/chain/cost/target/equip/special summon وكل ما يظهر من بطاقات عينة واقعية.
- عدم تعديل الإنتاج إلا بوجود failure قابل لإعادة الإنتاج على Core حقيقي؛ وكتابة regression قبل/مع الإصلاح.

**بوابة الإغلاق:** لا رسالة غير مصنفة؛ لا Prompt بلا response contract؛ لا UI event بلا consumer أو قرار intentional no-op؛ لا mismatch غير مفسر في الحالة.

## المرحلة 5 — ذكاء CPU والاستراتيجية

**الأولوية:** P2.

1. سلامة كاملة أولاً: لا Prompt غير مدعوم أو استثناء أو رد مرفوض أو انتظار لا نهائي.
2. بناء تقييم موحد للبطاقات والموارد والـtempo والـLP والتهديد والنجاة والـlethal والـnegation والمقبرة والـonce-per-turn.
3. سياق Chain/turn/timing؛ تنظيفه بشكل صحيح بعد الحل والإلغاء وتغيير المرحلة.
4. ملفات Strategy حسب deck/archetype: starter/extender/boss/combo/payoff/defensive plan.
5. الوعي بالبطاقات المكشوفة وموارد الخصم دون الاطلاع على بطاقاته المخفية.
6. بحث قصير مضبوط/beam search عندما تكون state cloning/replay موثوقة ومقاسة.
7. مستويات Beginner/Normal/Hard/Expert تختلف استراتيجياً، لا بمجرد Noise أو عمق غير مثبت.
8. شخصيات AI تتصرف بما يلائم مجموعاتها مع بقاء قواعد Core مصدر الحقيقة.
9. Benchmark بعدد كبير من seeds وmatchups وpaired games، مع win rate/confidence intervals وdecision latency وmemory.
10. Offline دائم: لا يحتاج CPU إلى نموذج سحابي أو API خارجي كي يلعب.

**بوابة الإغلاق:** ردود قانونية دائماً، تحسن مثبت عبر مباريات قابلة للتكرار، لا تدهور في الأداء أو صحة المحرك.

## المرحلة 6 — الأداء والذاكرة والاستقرار

**الأولوية:** P2.

- قياس cold/warm boot وWASM init وCDB/Lua load ووقت أول مبارزة.
- memory accounting: JS heap، textures decoded RGBA، GPU estimate، Cache Storage، IndexedDB، WASM heap، Worker memory.
- منع تسرب textures/audio/timers/workers بعد ترك المشاهد أو إنهاء المبارزة.
- تحميل الصور بالطلب وبالتوازي المحدود؛ عدم تحميل كامل كتالوج الصور عند Boot.
- اختبار صور متزامنة/إلغاء تحميل/تبديل Anime/تغيير الميدان/إغلاق المبارزة.
- CPU latency median/p95/p99.
- FPS/frame time/Long Tasks في مبارزات عادية وطويلة ومؤثرات متعددة.
- هدف الأجهزة: 2–3 GB RAM ثم 4–6 GB ثم أعلى؛ هدف 100–300 MB متاحة هو سيناريو اختبار وليس ضماناً.
- قياس على أجهزة فعلية وعدم تعميم GitHub runner إلى Android.

**بوابة الإغلاق:** لا نمو ذاكرة غير محدود، لا إعادة تحميل/تعطل في دورات لعب طويلة، وميزانيات مشتقة من أجهزة القياس الفعلية.

## المرحلة 7 — Android وAPK / WebView

**الأولوية:** P2 بعد استقرار Offline والأداء.

- تحديد خيار التغليف (مثل Capacitor أو WebView shell) بعد دراسة مخاطر الصلاحيات والتخزين والتحديث.
- smoke APK مبكر فقط لفحص WebView/Storage/Touch/Offline، وليس إصداراً نهائياً.
- تضمين OCGCore والبيانات والصور والخطوط والصوت ضمن الحزمة أو موارد محلية قابلة للتحديث.
- إدارة حفظ الملفات والاستيراد/التصدير والنسخ الاحتياطي والتحديث والترحيل.
- اختبار Android versions / WebView versions / devices منخفضة الذاكرة.
- touch landscape وorientation وsafe area وbackground/resume/audio focus.
- اختبارات airplane mode وcold-start و10 مبارزات متتالية و30 دقيقة soak.
- توقيع وحماية الحزمة وسلامة التحديث/rollback.

**بوابة الإغلاق:** APK قابل للتثبيت والتحديث والرجوع، ويشغل مبارزة محلية حقيقية دون شبكة على جهاز فعلي.

## المرحلة 8 — الواجهة وتجربة المستخدم (تأتي بعد تثبيت الأساس الوظيفي)

**الأولوية:** P2.

- الحفاظ على أسلوب المشروع، واستخدام MDPro4/Master Duel كمرجع سلوكي وهندسي وليس نسخاً شكلياً.
- تصحيح منظور Board ومناطق البطاقات وأبعادها وتباعدها وطبقات الخلفية.
- فصل القوائم حسب السياق: Monster standby، Attack، Face-down activation، Summon، Set، Details؛ عدم عرض أوامر غير قانونية.
- ربط كل زر بفعل محرك صحيح مع منع double-submit وإظهار Loading/disabled/accepted/rejected.
- Summon/Tribute/selection/highlight/confirmation/cancel/Details/Set/Activate.
- تحديث LP والعدادات والعناوين واسم اللاعب والموقع/الاتجاه حسب اللغة فور الحالة الحقيقية.
- اللمس والوضع الأفقي على جميع الشاشات: Home، Deck Editor، Lobby، Duel، Settings.
- Deck Editor هاتف: شبكة 6 بطاقات أفقياً عندما تسمح الأبعاد، مع scroll/filters/search/selection مستقرة.
- العربية RTL والأسماء الطويلة وتبديل اللغة واتجاه layout والأرقام والأزرار.
- الانتقالات والحركة والمؤثرات مع تقليل Motion واحترام الأداء.
- نموذج BLACK GLASS / paper-glass وتصميم الصفحة الرئيسية مجرد مقترح تصميم مؤجل للمراجعة، وليس تغييرا تلقائياً.

**بوابة الإغلاق:** كل زر يعمل، كل حالة قائمة صحيحة، لا تداخل/قص/تكرار، واختبارات متصفح ولمس/Android مع صور قبول.

## المرحلة 9 — الأمن والخصوصية والإصدار

- مراجعة الاعتمادات/licensing لكل صورة وخط وموسيقى وخطوط/بيانات بطاقات.
- مراجعة الاتصالات والخصوصية وIP exposure وpublic relays وDiscord.
- dependency/security scan وCSP/headers وتخزين الأسرار وWorker rate limits.
- release manifest/SHA-256 وSBOM ومصدر كل ملف.
- تحديث/migration/rollback، backup، recovery، error reporting opt-in.
- RC gate ثم موافقة المستخدم النهائية قبل main merge أو النشر.

---

## 4. ما الذي نأخذه من الفروع — وما الذي يجب أن نتجاوزه

**قاعدة ثابتة:** الفروع لا تحدد ترتيب الأمنيات. هذه الوثيقة تحدد الترتيب. نرجع إلى branch dossier لمعرفة مصدر كل فكرة، ثم نعيد التنفيذ والتحقق على #2.

| الموضوع | معلومات الفرع/المصدر التي نستفيد منها | ما ينقصنا لنكون أفضل منه |
|---|---|---|
| Monster Reborn | PR #3 merged إلى main؛ policy + Flute test | اختبرنا تعديل policy في #2 بإضافة unit + authentic pinned-Core integration ونشغل full gate قبل الإغلاق |
| Offline Core | #11 | لا نكتفي بتهيئة Core offline؛ نريد Solo + Deck Editor + data + assets + cold/warm acceptance |
| Offline shell/cache | #11/#12 | إصلاح all-or-nothing cache install، readiness/recovery، quotas، duplicate stores، abort coupling، offline cache lookup |
| Card artwork | #14 | سد 33 Token gap، Alternate Anime assets، provenance/license، تحقق كل path وhash وتحميل كل الصور في كل المشاهد |
| Texture LRU | #2 already has pinned texture cache and lifecycle helpers matching #12 | لا ننقل duplicate code؛ نوسع الاختبار والتكامل وقياس الذاكرة |
| SELECT_SUM | #5/#6/#7 مصدر مقارن | #2 لديه validUniqueIndices؛ نضيف الحالات غير المغطاة ببطاقات أصلية وCore حقيقي |
| HAND_RES/PLAYER_HINT | #5/#7 مصدر تاريخي | التنفيذ موجود في #2؛ نكمل visual proof وofficial source attribution بدلاً من إعادة تنفيذ أضعف |
| Attack sequence | #9 | لا نعتمد synthetic adapter assertion؛ نحتاج بطاقة أصلية وCore trace لمهاجم/هدف متكرر |
| UI arena | #15 | لا ننقل الشجرة كاملة؛ ننفذ بعد تثبيت events/commands ونختبر اللمس والزر والسياق |
| Deck Editor legacy | R6 و#2 history | نحتفظ بحماية #2 الحالية ونراجع أي فكرة مفيدة فقط، دون استعادة نسخ قديمة |
| Project Control | branch automation + current generator | نحدث canonical records من المصدر ولا ننسخ generated files أو نعدّلها يدوياً |

### أشياء يجب أن نضيفها فوق ما في الفروع

- **Offline حقيقي أول تشغيل** وليس فقط warm-cache.
- كل Tokens والـAnime crops وAlternate art المطلوبة في كتالوج الصور.
- Local fonts/music/effects/flags/avatars/field images؛ لا تقتصر الصور على card faces.
- Build offline/provisioning offline لمصادر OCGCore وnpm packages.
- Network denial test على كامل التطبيق مع قائمة allowlist.
- Cache update rollback وpartial failure وstorage quota وrecovery.
- Manifest موحد لكل أصل يربط source/license/hash/path/consumer.
- اختبار كل الأزرار والمسارات والبطاقات من المصدر الأصلي.
- مزامنة فرع واحد فقط وسجل إصلاحات ثابت يمنع فقد إصلاح.
- قياس الأجهزة والذاكرة الحقيقية قبل إعلان APK أو الأداء جيداً.

---

## 5. آلية العمل لكل أمنية / إصلاح

كل عمل جديد يحصل على سجل صغير بهذه الحقول:

| الحقل | المحتوى |
|---|---|
| ID | WISH-### أو FIX-### |
| المرحلة | رقم المرحلة أعلاه |
| الحالة الحالية | NOT_STARTED / INVENTORY / IMPLEMENTED / TESTING / PASS / PARTIAL / BLOCKED |
| مصدر الفكرة | الفرع/الملف/الاختبار أو احتياج المنتج |
| حقيقة #2 قبل التنفيذ | ما هو موجود فعلياً في #2 مع المسار/الدالة |
| الفجوة | ما ينقص أو ما يسبب المشكلة |
| التنفيذ الأفضل | التغيير المقترح وتبعاته |
| الاختبار | Unit/Core/Official card/Browser/Device |
| Tested SHA | رأس #2 الذي شُغّل فعلياً |
| Result | نتيجة CI وArtifact وقيود الإثبات |
| المتبقي | الحالات التي لم تغطّ |
| التوثيق | رابط التقرير وProject Control ID |

### حالات الأدلة

- **PROVEN:** المسار نفسه اجتاز اختباراً صحيحاً على #2، مع SHA ودليل.
- **PARTIAL:** جزء محدد اجتاز، وتبقى حالات معلومة.
- **NOT_REPRODUCED:** بحث محدد لم يعِد إنتاج المشكلة؛ لا يعني استحالة وجودها.
- **NOT_TESTED:** التغيير موجود ولم يجر اختباره بعد.
- **BLOCKED:** لا تتوفر بيانات/أصول/جهاز/ترخيص/بيئة لإجراء الاختبار.
- **SUPERSEDED:** المعلومة قديمة أو وصف سابق تجاوزه مصدر أحدث.
- **APPROVED_FOR_INTEGRATION:** قرار نقل patch فقط بعد مراجعة diff؛ لا يعني دمج الفرع.

### قاعدة اختبار لا تتغير
نجاح CI لفرع آخر ليس PASS لـ#2. كل patch أو تحسين يعاد اختباره على #2. لا نغيّر الإنتاج بسبب unit shape tests أو fake Core messages. اختبارات القواعد الحقيقية تستعمل OCGCore/WASM والسكريبتات الأصلية والـCDB المثبتة.

---

## 6. تنظيف الفروع: التوصية

**لا أنصح بحذف جميع الفروع الآن.** لدينا معلومات مفيدة في #11/#12/#14/#15 و#9 وبعض الفروع التاريخية، وبعض العلاقات لا تزال مفيدة لفهم مصدر التغيير وسبب ظهوره. الحذف قبل استخراج كل ما يلزم قد يضيّع patch أو دليل أو اختباراً لم نراجعه.

الخيار الأنظف والأقل تعقيداً:

1. #2 فقط هو فرع العمل النشط.
2. كل الفروع الأخرى تصبح READ-ONLY / FROZEN عملياً؛ لا نضيف إليها إصلاحات جديدة.
3. نكمل هذا الفرع ونسجل في branch dossier ماذا أخذنا/رفضنا/ما بقي.
4. بعد كل مصدر نتحقق منه على #2 ونحفظ SHA وdiff والتقرير، يمكن إغلاق PRs التجريبية غير المطلوبة.
5. بعد مراجعة كل الفروع والـrefs، نجهز قائمة archive/delete، ثم نطلب موافقة منفصلة قبل حذف أي Branch أو PR.
6. لا نحذف #3 history أو أي source branch قبل توثيق patch والاختبارات/المخرجات التي نحتاجها.

بهذا نزيل التعقيد التشغيلي دون تدمير أدلة قبل أوانها. لا نحتاج إلى تشغيل تطوير متوازٍ؛ نحتاج إلى **مصادر معرفة ثابتة، وفرع واحد ينجز العمل**.

## 7. الملفات المرجعية المكملة

- ملف الفروع والتوصيات التفصيلية: `AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md`.
- تقرير الحالة الحية للفروع وPRs وProject Control: `AUDIT/RECONCILIATION_2026-12-18_LIVE_BRANCH_AND_PROJECT_CONTROL_SNAPSHOT.md`.
- مقارنة البنية والميزات الموجودة في #2: `AUDIT/RECONCILIATION_2026-12-18_BRANCH_RECONCILIATION_AND_ROADMAP.md`.
- سجل Monster Reborn: `AUDIT/RECONCILIATION_2026-12-18_CI1300_MONSTER_REBORN_POLICY_FIX.md`.
- نقل اختبارات Flute: `AUDIT/RECONCILIATION_2026-12-18_PR3_CARD_REGRESSION_PORT.md`.
- آخر handoff: `AUDIT/HANDOFF_LATEST.md`.
- Project Hub: `PROJECT_HUB.md`.

## 8. لوحة التقدم الحالية — 18 ديسمبر 2026

هذه اللوحة تصف ما تم إثباته أو إضافته على #2 في هذه اللقطة، ولا تخلط بين وجود التنفيذ ونجاح الاختبار.

| الترتيب | المرحلة | الحالة | ما نعرفه الآن | الخطوة التالية |
|---:|---|---|---|---|
| 0 | Monster Reborn + Flute regression | IMPLEMENTED / NOT_YET_TESTED | سياسة Monster Reborn والاختبارات على #2؛ اختبار Flute الحقيقي مضاف؛ أزلنا assertion شكلياً من اختبار ترحيل Yugi. لا يوجد CI جديد على الرأس الحالي | Full quality gate على #2 ثم إصلاح أي فشل حقيقي |
| 1 | جرد كل المحلي والخارجي | PRELIMINARY / IN_PROGRESS | أول scan مصدر أكد GTM/Google Fonts/YouTube/field-art proxy/avatars/flags/country API/Nostr/Trystero/TURN/Discord/ProjectIgnis/npm | جرد آلي شامل لكل URLs/requests/assets/dependencies، مع path/consumer/status |
| 2 | جعل التشغيل Local-first/Offline | NOT_STARTED_AS_A_COMPLETE_FEATURE | توجد أصول محلية وtexture cache في #2؛ لا توجد بعد حزمة شاملة لكل الوجوه/الخطوط/الموسيقى/البيانات وcold-start offline؛ مرشح #14 ناقص 33 Tokens والترخيص غير محسوم | تنفيذ بعد اكتمال الجرد، مع warm/cold/network-denial tests |
| 3 | SELECT_SUM | PARTIAL / NOT_PROVEN | ثمانية سيناريوهات أصلية bounded موثقة من أعمال سابقة؛ Task-003 ما زال مفتوحاً ولا يثبت اكتمال العائلة | إعادة التشغيل على #2 ثم إضافة mandatory/zero-contribution/pointer-zone cases |
| 4 | OCGCore messages and other engine rules | PARTIAL | HAND_RES/PLAYER_HINT موجودان في #2؛ Message Matrix/SNAPSHOT tests وvisual proof تحتاج تحديثاً وإعادة تحقق؛ بعض حالات MUST_ATTACK تبقى bounded | إعادة جرد matrix وكتابة اختبارات core/visual محددة |
| 5 | CPU / AI strategy | BASELINE / NOT_STRATEGICALLY_PROVEN | CPU القانوني موجود؛ تحسين التقييم والبحث/الشخصيات لم يثبت بعد | قياس baseline ثم استراتيجية متعددة الطبقات |
| 6 | Performance / memory | PARTIAL TOOLING / DEVICE_NOT_TESTED | LRU/cache helpers موجودة؛ لا توجد قياسات قبول على أجهزة Android فعلية منخفضة الذاكرة | قياس frame-time/memory/CPU p95/p99 |
| 7 | Android / APK | NOT_STARTED / NO_PHYSICAL_ACCEPTANCE | لم يثبت wrapper/APK قبول فعلي في هذه الجولة | WebView smoke ثم تغليف واختبارات جهاز حقيقي |
| 8 | UI / duel-board redesign | DEFERRED | #15 مصدر تصميم فقط؛ لا ندمج أعماله الآن | بعد استقرار المحرك والـOffline/APK، ننفذ القوائم والساحة واللمس |
| 9 | Release/security/licensing/privacy | NOT_STARTED_AS_RELEASE_GATE | حقوق pack وبعض خدمات Online والخصوصية تحتاج قرارات | جمع الأدلة والمراجعة قبل RC |

### رؤوس GitHub الحالية

- #2 branch HEAD: `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`.
- آخر تغيير وظيفي/اختباري: `ec8adac...`، وهو تنظيف assertion اختبار ترحيل Yugi كي لا يعتمد على مقارنة النسخة بنفسها.
- Monster Reborn source/unit repair: `3a3e8e8...`.
- Flute + Monster Reborn pinned-Core integration tests: `f4e60f2...`.
- main HEAD: `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- PR #2: Open / Draft / Not merged؛ base metadata ما زال `dea523b...` ويحتاج مراجعة ancestry منفصلة.
- لا يوجد تشغيل Workflow جديد على #2 HEAD الحالي. آخر Full Gate #1300 فشل على HEAD السابق `7389853...` بسبب assertions الثلاثة القديمة، وتجاوز خطوات Core/Fuzz/Build/Browser بسبب فشل الوحدة.
- البيئة الحالية لا تحتوي نسخة المستودع أو Node 24 (المتاح Node 22.16)، واتصال GitHub المتاح يسمح بقراءة/تحديث ملفات وليس ببدء `workflow_dispatch`. لذلك لا أصف أي اختبار محلي/CI جديد بأنه تم.

## 8. نقطة الانطلاق التالية

**لا نبدأ تحسيناً جديداً قبل إثبات المرحلة 0.** الخطوة التالية هي تشغيل Full Engine and Data Quality Gate على آخر HEAD في #2 الذي يتضمن تعديل Monster Reborn واختبار Flute، ثم تفحص كل الخطوات والـlogs/artifacts. بعد PASS نبدأ المرحلة 1 بجرد الموارد والاتصالات، ثم المرحلة 2 لتوطين المشروع، وبعدها SELECT_SUM ورسائل المحرك وبقية المراحل بالترتيب أعلاه.

هذه الخطة تتسع لأمنيات جديدة: كل اكتشاف جديد يدخل مرحلة الجرد/Inbox، ويصنف، ثم يضاف للمرحلة المناسبة دون تغيير الترتيب عشوائياً أو إهمال بند سابق.


## تحديث جرد Offline الأولي — 18 ديسمبر 2026

- أُنشئ [جرد الموارد والاتصالات المحلية/الخارجية](AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md) بعد فحص شجرة #2 عند `e05398c...` وتدقيق مسارات الإقلاع والبطاقات والصوت والشبكة والبناء.
- تأكد وجود GTM وGoogle Fonts، مراقبة Sentry في الإنتاج، طلب `/api/me` المبكر، ومصادر بعيدة لصور البطاقات وField Mat والموسيقى والأفاتارات والأعلام وبلد IP وGIF والاتصالات الأونلاين.
- أصول #2 المحلية وقت الفحص: 186 ملفاً تحت assets بحجم 33,869,041 بايت، 28 ملف SFX، خطان، 6 ملفات ترجمة بطاقات، ولا توجد وجوه بطاقات محلية كاملة أو Service Worker/manifest.
- سكربت `prepare-ocgcore.mjs` يدعم مدخلات محلية مثبتة عبر `OCG_SCRIPTS_DIR` و`OCG_DATABASE_DIR` و`OCG_LOCALE_DIR`. لا يزال npm provisioning وبناء دون شبكة غير مختبرين.
- هذا **جرد أولي** فقط: لم تُغلق المرحلة 1 حتى ينتهي المسح الآلي الشامل ويُختبر انعدام الطلبات في Solo/Deck Editor. أولوية Monster Reborn لم تتغير، وإصلاحاته ما زالت بانتظار تشغيل على SHA مطابق.
- الرأس الذي استُخدم كمرجع للجرد: `e05398c1817d3b9ca4bc08064a8e7f62680ee3f1`; أُضيف مستند الجرد في `bfb82ed...`. لا تغيير على main أو دمج أو حذف فروع.

---

## تثبيت حوكمة الخطة ومركز التطوير — 18 ديسمبر 2026

هذا القسم هو **التصحيح الحاكم الأحدث** لأي حالة أو ترتيب أقدم متعارض داخل هذه الوثيقة أو في الملفات المرتبطة بها. تبقى السجلات التاريخية كما هي لإثبات ما حدث، لكن لا تُستخدم الحالات القديمة لتحديد نقطة العمل الحالية.

### أ. مركز التطوير ومصدر ترتيب العمل

1. فرع التطوير والتكامل الوحيد هو `audit/engine-quality-roadmap-20261123` (#2). الأولوية الدائمة هي تدقيق #2 نفسه وتحسينه؛ لا يُستبدل بأي فرع آخر ولا يُعاد تأسيس المشروع على #11 أو #12 أو #14 أو غيرها.
2. يبقى `main` فرع GitHub الافتراضي المحفوظ دون تعديل أو حذف أو دمج غير مصرح به. الهدف التنظيمي بعد حفظ الأدلة هو إبقاء `main` و#2 فقط.
3. المرجع الوحيد لترتيب الأمنيات هو هذا الملف. يبدأ العمل من المرحلة 0 (Monster Reborn وFlute)، ثم المرحلة 1 (الجرد المحلي/الخارجي)، ثم المرحلة 2 (Offline/Local-first)، ثم SELECT_SUM، ورسائل/قواعد OCGCore، والذكاء الاصطناعي، والأداء والذاكرة، وAndroid/APK، والواجهة، ثم بوابات الإصدار.
4. ملف `AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md` هو **دفتر التجارب والاستخبارات المجمّع للفروع**. يُراجع عند كل أمنية ذات صلة لاستخراج الدليل والأفكار والاختبارات والنواقص، ولا يمنح أي فرع أولوية أو صفة قاعدة تكامل.
5. لا يُنقل فرع أو PR كاملاً. نراجع الملف/الدالة/الاختبار المحدد مقابل #2، ونصنفه: موجود بالفعل، مرشح لتحسين، غير صالح/أضعف، غير مثبت، أو مؤجل. بعد ذلك فقط ننشئ patch محدوداً على #2 ونختبره على رأسه الدقيق.
6. بعد كل خطوة مكتملة نحدّث هذا الملف وسجل التجارب وProject Control وسجل التسليم؛ وتُسجل الإخفاقات والمحاولات الملغاة والنتائج الجزئية كما هي.

### ب. تحويل معرفة الفروع إلى خطوات ضمن ترتيب الأمنيات

المعلومات المتراكمة من الفروع لا تتحول إلى فروع عمل بديلة. توزّع كمدخلات ومهام ضمن المراحل الأصلية كما يلي:

| المصدر الذي جُمعت منه التجارب | مكان الاستفادة ضمن خطة #2 | القاعدة |
|---|---|---|
| PR #3 / فرع Flute وMonster Reborn | المرحلة 0 | السياسة الحالية Limited والـGOAT التاريخية Forbidden، واختبارات Flute الأصلية ورفض النسخة الثانية؛ PASS لا يُنسب إلا إلى تشغيل #2 |
| #11 و#12 و#10 | المرحلتان 1 و2 | جرد واعتماد انتقائي لأفكار Offline وService Worker وCore cache واختبارات Solo/Deck Editor؛ معالجة حدود cache والاسترداد والحصة والإلغاء والبناء دون شبكة |
| #14 | المرحلتان 1 و2 | صور البطاقات والميادين وManifest والتنزيل القابل للاستئناف؛ سد Tokens وAlternate/Anime والتحقق من المصدر والترخيص وhash والمسارات قبل إدخال الأصول |
| #5 و#6 و#7 | المرحلتان 3 و4 | مقارنة SELECT_SUM والتحقق من الإجابات وHAND_RES/PLAYER_HINT؛ عدم إعادة استيراد ما هو موجود بصورة أقوى في #2، واستكمال الإثباتات الناقصة فقط |
| #9 | المرحلة 4 | مراجعة هوية نافذة الهجوم، ولا يُعتمد أي تعديل إنتاجي قبل إثبات بطاقة/سكريبت أصلي وCore trace؛ الاختبار الاصطناعي وحده لا يكفي |
| #15 | المرحلة 8 | مواصفات الساحة والقوائم السياقية والهاتف واللمس وRTL؛ يُحفظ كمرجع مؤجل ولا يسبق تثبيت المحرك وOffline |
| R6 و#4 | حسب المرحلة ذات الصلة | أدلة تاريخية وحماية المسارات ومراجعة الادعاءات القديمة؛ كل نتيجة قديمة يعاد تصنيفها وفق دليل #2 |
| فرع جرد Offline وفرع Project Control القديم | المرحلتان 1 وإدارة المشروع | استخراج ما لا يزال صحيحاً فقط؛ المرجع التقني والـgenerator الحالي في #2 هو المعتمد |

### ج. حالة التنفيذ الحية التي تحل محل الجداول القديمة

- رأس #2 الحالي في لقطة GitHub: `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5`.
- رأس `main`: `e7ecd47924abd2d71ef61b1ba823856528bdbc03`؛ لم يتغير ضمن هذه الجولة.
- **المرحلة 0 — PASS:** أحدث بوابة كاملة على رأس #2 الحالي هي CI #1302، التشغيل `50302615482`، على SHA `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5`. اكتملت وظائف اكتشاف نطاق التغيير والتحقق من Project Control وبوابة Node 24/OCGCore/CPU/build/browser/manifest بنجاح. CI #1301 السابق اجتاز أيضاً إصلاح Monster Reborn واختبارات Flute على السلف `df1a8e13d0da50ff02546d75084d32c74459e26c`.
- لا تُستخدم عبارة IMPLEMENTED / NOT_YET_TESTED القديمة للمرحلة 0؛ أصبحت SUPERSEDED بنتائج #1301 و#1302.
- **المرحلة 1 — IN PROGRESS وليست مكتملة:** جرد Offline الأولي وManifest موجودان، لكن المسح الآلي الشامل لكل الاتصالات والأصول والتبعيات والتراخيص واختبارات منع الشبكة لم يكتمل.
- في Manifest #1301: 3,208 سجلات، 3 صور وجوه بطاقات محلية مطابقة في #2، و3,201 سجل لديه Resolver خارجي؛ هذه الأرقام لا تثبت نجاح الجلب الخارجي ولا حقوق إعادة التوزيع. يوجد 33 Token passcodes ناقصاً من حزمة #14، و6 passcodes شوهدت في fuzz خارج Manifest، و3 مجموعات رموز مكررة، و11 فجوة نص عربي، و9 حالات CDB مفقودة/غير متاحة.
- **المرحلة 2 — لم تبدأ كميزة مكتملة:** لا يُعلن Offline جاهزاً، ولا يوجد إثبات cold-start بلا شبكة أو Android فعلي. يجب أولاً إكمال مخرجات المرحلة 1، ثم تنفيذ واختبار جميع موارد ومسارات Solo وDeck Editor محلياً.
- تشغيل #1302 لم يبدأ في هذه الجلسة؛ كان موجوداً ومكتمل النجاح عند الفحص. لا توجد عمليات Actions جارية في لقطة الفحص.

### د. ضوابط تنظيف الفروع والملفات

- الهدف التنظيمي بعد حفظ كل ما يلزم هو الاحتفاظ بفرعي `main` و#2 فقط. لا يُحوّل أي PR أو branch آخر إلى مركز التطوير.
- قبل حذف أي ref ثانوي، يجب التأكد أن معرفته أصبحت خطوات صريحة في هذا الملف، وأن الكود/الاختبارات/الأصول الفريدة التي لم تدخل #2 حُفظت في أرشيف قابل للاسترجاع أو نُقلت لاحقاً بقرار واختبار منفصلين. مجرد كتابة اسم الميزة في الخطة لا تحفظ محتوى patch أو الصور.
- لا تُحذف تقارير الاختبارات والتدقيق التاريخية ولا سجلات المشروع القديمة لمجرد أنها تذكر أسماء فروع؛ هذه أدلة على ما جرى. تُزال فقط الملخصات التشغيلية المكررة أو الجداول الحية المتقادمة بعد نقل معلوماتها الصحيحة إلى هذا الملف وتوثيق مرجعها.
- الملفات المرجعية الحالية ووظيفة كل منها:
  - `AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md`: دفتر التجارب المقارن؛ يحوي الفروع الـ17، علاقاتها، ما هو موجود في #2، المرشحات والقيود. يُحفظ حتى اكتمال جرد المصادر والـpatches.
  - `AUDIT/RECONCILIATION_2026-12-18_BRANCH_RECONCILIATION_AND_ROADMAP.md`: التحليل الفني التفصيلي لاختلافات #2 ومصادر التغييرات؛ سجل إثبات لا فرع بديل.
  - `AUDIT/RECONCILIATION_2026-12-18_LIVE_BRANCH_AND_PROJECT_CONTROL_SNAPSHOT.md`: لقطة تاريخية للفروع وPRs وحالة Project Control؛ لا تُعامل كحالة حية بعد تاريخها، وتُحدّث أو تُوسم تاريخياً عند كل تنظيف.
  - `docs/BRANCH_INTEGRATION_AND_PRODUCT_ROADMAP_AR_2026-12-18.md`: خطة تقنية تفصيلية أقدم/مساندة؛ ترتيب التنفيذ فيه تابع لهذا الملف، لا مرجعاً منافساً.
  - `docs/BRANCH_RECONCILIATION_2026-11-28.md`: مقارنة تاريخية مبكرة لفرعي التدقيق؛ تحفظ كوثيقة قديمة.
  - `AUDIT/HANDOFF_LATEST.md` وتقارير `AUDIT/RECONCILIATION_*.md`: السجل الزمني والأدلة التفصيلية؛ لا تُحذف عند تنظيف ملخصات الفروع.
  - `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` وتقارير CI #1301/PR #3: جرد الموارد ونتائج البوابة ومصدر الاختبارات؛ تحفظ وتُحدّث بالنتائج الجديدة.
  - `NEXT_STEPS.md` و`PROJECT_HUB.md`: فهارس تنقل وترتيب؛ يجب أن تشير إلى هذا المرجع وألا تحتفظ بحالة أقدم متعارضة.
  - `project-control/*.json` و`runs.jsonl`: السجلات المنظمة الأصلية؛ تُحفظ وتُصالح مع GitHub ثم يعاد توليد العروض آلياً، ولا تُحذف لتنظيف المشروع.

### هـ. حدود هذه الموافقة

هذه الخطة تعتمد ترتيب العمل ومركز التطوير الواحد وسياسة الاستفادة من الفروع. وهي لا تعتبر الكود الفريد في #11/#12/#14/#15 قد دخل #2 لمجرد إدراجه كخطوة، ولا تبيح فقده قبل حفظه. كما أن اعتماد الخطة لا يساوي إذناً بدمج #2 إلى `main` أو حذف الوثائق التاريخية أو حذف ملفات المصدر والأصول.

### تحديث حفظ الفروع الثانوية — 18 ديسمبر 2026

- أُنشئ سجل الحفظ التفصيلي في `AUDIT/SECONDARY_BRANCH_ARCHIVE_AND_PRESERVATION_PLAN_2026-12-18.md`، ويرتبط به من `PROJECT_HUB.md` وسجل استخبارات الفروع.
- قورنت الرؤوس الفعلية للفروع الثانوية مع #2 على SHA `bcbe7c512826977c018ccd47ea08f3469a557d13`، وجرى فحص blobs للتمييز بين المحتوى الفريد والمحتوى الموجود بالفعل في #2.
- ثبت أن فرعي #14 و#15 يحتويان على 3,151 صورة بطاقة متطابقة بالبصمة؛ الحزمة تحفظ مرة واحدة فقط. Manifest #14 يعلن 3,187 مورداً و93,909,673 بايت، لكن الترخيص غير محسوم، لذلك لا تستورد الأصول إلى #2 حتى التحقق من شروط إعادة التوزيع.
- ثبت أن تنفيذ Offline في #11/#12 غير موجود كاملاً في #2؛ يجب حفظه واستخراجه لاحقاً للمرحلتين 1–2 واختباره على #2، ولا يعتبر وجوده في فرع آخر دليلاً على جاهزية Offline.
- ثبت أن `src/ui/cardTextureCache.ts` و`src/ui/cardImageLifecycle.ts` موجودان في #2 بنفس المحتوى، فلا تعاد إضافتهما من #12.
- الملفات الفريدة في #15 تُحفظ كـpatch مؤجل للمرحلة 8، واختبارات #5/#6/#7 تحفظ وتراجع لاستخراج الحالات الإضافية فقط. #9 يبقى HOLD إلى حين إثبات مصدر بطاقة رسمية وCore trace.
- آخر SHA اجتاز بوابة التطبيق الكاملة المعروفة ما زال `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5` في CI #1302. تحديثات هذه الوثيقة توثيقية فقط ولا تغير كود التشغيل أو الاختبارات. `main` ما زال `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- لم تُحذف فروع أو ملفات أو PRs، ولم تُنشأ tags أو git bundle؛ عملية إنشاء tags وحذف branch refs غير متاحة في اتصال GitHub الحالي. لا يتم حذف أي ref قبل تنفيذ خطة الأرشفة والتحقق منها.

### أداة أرشفة الفروع — 18 ديسمبر 2026

- أضيف `scripts/archive-secondary-branches.sh` إلى #2. يبدأ بـdry-run ويثبت أن SHA لكل فرع ثانوي وmain و#2 لم تتغير، ثم يسمح بوضع `--apply` لإنشاء annotated tags وGit bundle والتحقق منهما.
- السكربت لا يحذف refs ولا يغلق PRs؛ حذف الفروع خطوة منفصلة بعد تحقق الأرشيف ومراجعة حالة PRs. لم يُشغّل في بيئة clone محلية، لذلك لم تنشأ tags أو bundle بعد.

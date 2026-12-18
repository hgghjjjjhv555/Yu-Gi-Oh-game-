# أمنيات المنتج الرئيسية وخطة التنفيذ بالترتيب — YGO Duel Origins

**التاريخ:** 18 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**فرع التنفيذ الوحيد:** `audit/engine-quality-roadmap-20261123` (#2)  
**نوع الوثيقة:** المرجع الأعلى لترتيب أمنيات المنتج ومراحل إنجازها.  
**حالة الخطة:** معتمدة كترتيب عمل مبدئي؛ كل بند يبقى مفتوحاً حتى إثباته باختبار على #2.

> هذه الوثيقة تنظّم ما نريد أن يصبح عليه المنتج. لا تُعد أي ميزة مكتملة لمجرد وجود وصف أو ادعاء تاريخي عنها؛ القرار النهائي يأتي من تدقيق #2 وتنفيذها واختبارها عليه.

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
4. **تغطية أعمق:** نغطي الحالات الواقعية الناقصة ونصلح العيوب ونختبر الحالات التي لم تثبت بعد على #2.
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
- توجد أرقام تاريخية لحزم صور مرشحة في سجلات التدقيق السابقة؛ لا تُعد هذه الأرقام دليلاً على وجود الأصول في #2 أو صلاحية استخدامها. أعد جرد الأصول من شجرة #2 ومصادرها.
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
- أي ملاحظات تاريخية عن التخزين المؤقت أو العمل دون اتصال هي فرضيات تدقيق فقط؛ أعد التحقق من التنفيذ الحالي على #2.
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
- لا نعلن اكتمال SELECT_SUM إلا بعد تشغيل اختبارات OCGCore/WASM الحقيقية على HEAD الحالي من #2.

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

**قاعدة ثابتة:** هذه الوثيقة تحدد ترتيب الأمنيات. لا توجد فروع ثانوية نشطة أو ملفات branch dossier مرجعية؛ كل بند يُعرّف ويُنفذ ويُتحقق منه على #2.

| الموضوع | معلومات الفرع/المصدر التي نستفيد منها | ما ينقصنا لنكون أفضل منه |
|---|---|---|
| Monster Reborn | PR #3 merged إلى main؛ policy + Flute test | اختبرنا تعديل policy في #2 بإضافة unit + authentic pinned-Core integration ونشغل full gate قبل الإغلاق |
| Offline Core | #2 audit | نريد Solo + Deck Editor + data + assets + cold/warm acceptance مثبتة على #2 |
| Offline shell/cache | #2 audit | تدقيق all-or-nothing cache install، readiness/recovery، quotas، duplicate stores، abort coupling، offline cache lookup |
| Card artwork | #2 audit | جرد تغطية الصور وToken/Alternate Anime وprovenance/license والتحقق من كل path وhash وتحميل الصور في كل المشاهد |
| Texture LRU | #2 | تدقيق pinned texture cache وlifecycle helpers؛ توسيع الاختبار والتكامل وقياس الذاكرة |
| SELECT_SUM | #5/#6/#7 مصدر مقارن | #2 لديه validUniqueIndices؛ نضيف الحالات غير المغطاة ببطاقات أصلية وCore حقيقي |
| HAND_RES/PLAYER_HINT | #5/#7 مصدر تاريخي | التنفيذ موجود في #2؛ نكمل visual proof وofficial source attribution بدلاً من إعادة تنفيذ أضعف |
| Attack sequence | #9 | لا نعتمد synthetic adapter assertion؛ نحتاج بطاقة أصلية وCore trace لمهاجم/هدف متكرر |
| UI arena | #2 audit | ننفذ بعد تثبيت events/commands ونختبر اللمس والزر والسياق |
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

## 6. سياسة الفروع ومصادر المعرفة

- فرع التطوير الوحيد هو `audit/engine-quality-roadmap-20261123` (#2)، و`main` يبقى مستقلاً دون تعديل أو دمج إلا بموافقة صريحة.
- لا نعتمد كوداً أو اختباراً أو أصلاً من فرع آخر بوصفه صحيحاً أو منجزاً. أي حاجة أو إصلاح يعاد تعريفه في سياق #2، ثم ينفذ ويختبر على #2 نفسه باستخدام المسارات والبيانات والمحرك الحقيقي حيث يلزم.
- نجاح CI في فرع آخر لا يثبت النجاح في #2. يسجل الاعتماد فقط مع SHA #2 المختبر، ونتيجة التشغيل الفعلية، وسجلاته وأدلته.
- لا نحتاج إلى استيراد patches أو ملفات من الفروع الأخرى. نستفيد من المعرفة العامة التي اكتسبناها، ثم نعيد بناء ما نحتاجه بصورة مستقلة ونثبت صحته.
- لا نحتفظ بملخصات مقارنة متوازية أو سجلات فروع تشغيلية. ترتيب المراحل والنتائج المعتمدة في هذا الملف وسجلات الاختبارات الفعلية على #2 هي المرجع.

## 7. الملفات المرجعية المكملة

- تقرير Monster Reborn ونتائج CI المرتبطة به.
- تقرير نقل اختبارات Flute ونتائجها على #2.
- جرد الموارد والاتصالات Offline.
- `AUDIT/HANDOFF_LATEST.md` وسجلات الاختبارات الفنية ذات الصلة.
- `PROJECT_HUB.md` بوصفه فهرس تنقل فقط.

## 8. لوحة التقدم الحالية — 18 ديسمبر 2026

هذه اللوحة تصف ما تم إثباته أو إضافته على #2 في هذه اللقطة، ولا تخلط بين وجود التنفيذ ونجاح الاختبار.

| الترتيب | المرحلة | الحالة | ما نعرفه الآن | الخطوة التالية |
|---:|---|---|---|---|
| 0 | Monster Reborn + Flute regression | IMPLEMENTED / NOT_YET_TESTED | سياسة Monster Reborn والاختبارات على #2؛ اختبار Flute الحقيقي مضاف؛ أزلنا assertion شكلياً من اختبار ترحيل Yugi. لا يوجد CI جديد على الرأس الحالي | Full quality gate على #2 ثم إصلاح أي فشل حقيقي |
| 1 | جرد كل المحلي والخارجي | PRELIMINARY / IN_PROGRESS | أول scan مصدر أكد GTM/Google Fonts/YouTube/field-art proxy/avatars/flags/country API/Nostr/Trystero/TURN/Discord/ProjectIgnis/npm | جرد آلي شامل لكل URLs/requests/assets/dependencies، مع path/consumer/status |
| 2 | جعل التشغيل Local-first/Offline | NOT_STARTED_AS_A_COMPLETE_FEATURE | توجد أصول محلية وtexture cache في #2؛ لا توجد بعد حزمة شاملة لكل الوجوه/الخطوط/الموسيقى/البيانات وcold-start offline؛ سجل تاريخي ذكر فجوة Token في حزمة لم تعد موجودة؛ يلزم جرد جديد للأصول الفعلية في #2 والترخيص | تنفيذ بعد اكتمال الجرد، مع warm/cold/network-denial tests |
| 3 | SELECT_SUM | PARTIAL / NOT_PROVEN | ثمانية سيناريوهات أصلية bounded موثقة من أعمال سابقة؛ Task-003 ما زال مفتوحاً ولا يثبت اكتمال العائلة | إعادة التشغيل على #2 ثم إضافة mandatory/zero-contribution/pointer-zone cases |
| 4 | OCGCore messages and other engine rules | PARTIAL | HAND_RES/PLAYER_HINT موجودان في #2؛ Message Matrix/SNAPSHOT tests وvisual proof تحتاج تحديثاً وإعادة تحقق؛ بعض حالات MUST_ATTACK تبقى bounded | إعادة جرد matrix وكتابة اختبارات core/visual محددة |
| 5 | CPU / AI strategy | BASELINE / NOT_STRATEGICALLY_PROVEN | CPU القانوني موجود؛ تحسين التقييم والبحث/الشخصيات لم يثبت بعد | قياس baseline ثم استراتيجية متعددة الطبقات |
| 6 | Performance / memory | PARTIAL TOOLING / DEVICE_NOT_TESTED | LRU/cache helpers موجودة؛ لا توجد قياسات قبول على أجهزة Android فعلية منخفضة الذاكرة | قياس frame-time/memory/CPU p95/p99 |
| 7 | Android / APK | NOT_STARTED / NO_PHYSICAL_ACCEPTANCE | لم يثبت wrapper/APK قبول فعلي في هذه الجولة | WebView smoke ثم تغليف واختبارات جهاز حقيقي |
| 8 | UI / duel-board redesign | DEFERRED | تؤجل إعادة تصميم الواجهة حتى استقرار المحرك وOffline/APK؛ لا توجد حزمة تصميم فرعية مرجعية | بعد استقرار المحرك والـOffline/APK، ننفذ القوائم والساحة واللمس |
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

1. فرع التطوير والتكامل الوحيد هو `audit/engine-quality-roadmap-20261123` (#2). الأولوية الدائمة هي تدقيق #2 نفسه وتحسينه؛ ولا يُستبدل بأي فرع آخر.
2. يبقى `main` فرع GitHub الافتراضي المحفوظ دون تعديل أو دمج غير مصرح به. الهدف التنظيمي المتحقق هو إبقاء `main` و#2 فقط؛ وقد حُذفت refs الفروع الثانوية.
3. المرجع الوحيد لترتيب الأمنيات هو هذا الملف. يبدأ العمل من المرحلة 0 (Monster Reborn وFlute)، ثم المرحلة 1 (الجرد المحلي/الخارجي)، ثم المرحلة 2 (Offline/Local-first)، ثم SELECT_SUM، ورسائل/قواعد OCGCore، والذكاء الاصطناعي، والأداء والذاكرة، وAndroid/APK، والواجهة، ثم بوابات الإصدار.
4. لا نعتمد أي كود أو اختبار أو أصل من الفروع الأخرى. إذا احتجنا ميزة أو إصلاحاً، نعيد تحديده وتنفيذه واختباره على #2 نفسه.
5. لا يُعتبر نجاح فرع آخر دليلاً على نجاح #2، ولا نهيئ الاختبارات لتطابق نتائج فرع سابق؛ نكتب اختبارات قبول مستقلة تعكس السلوك الحقيقي المطلوب.
6. بعد كل خطوة نحدّث هذا الملف وProject Control وسجل التسليم بنتائج #2 الفعلية، بما فيها الإخفاقات والمحاولات الملغاة والنتائج الجزئية.

### ب. قاعدة إعادة البناء المستقل

لا توجد قائمة فروع أو patches يجب استيرادها. نستخدم خبرتنا السابقة فقط لتحديد الأسئلة والمخاطر المحتملة، ثم نعيد بناء كل ميزة لازمة من داخل #2. لا يُنقل أي كود أو اختبار أو أصل تلقائياً، ولا يُعتمد أي ادعاء إلا بعد اختبار فعلي على #2.

### ج. حالة التنفيذ الحية التي تحل محل الجداول القديمة

- رأس #2 الحالي في لقطة GitHub: `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5`.
- رأس `main`: `e7ecd47924abd2d71ef61b1ba823856528bdbc03`؛ لم يتغير ضمن هذه الجولة.
- **المرحلة 0 — PASS:** أحدث بوابة كاملة على رأس #2 الحالي هي CI #1302، التشغيل `50302615482`، على SHA `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5`. اكتملت وظائف اكتشاف نطاق التغيير والتحقق من Project Control وبوابة Node 24/OCGCore/CPU/build/browser/manifest بنجاح. CI #1301 السابق اجتاز أيضاً إصلاح Monster Reborn واختبارات Flute على السلف `df1a8e13d0da50ff02546d75084d32c74459e26c`.
- لا تُستخدم عبارة IMPLEMENTED / NOT_YET_TESTED القديمة للمرحلة 0؛ أصبحت SUPERSEDED بنتائج #1301 و#1302.
- **المرحلة 1 — IN PROGRESS وليست مكتملة:** جرد Offline الأولي وManifest موجودان، لكن المسح الآلي الشامل لكل الاتصالات والأصول والتبعيات والتراخيص واختبارات منع الشبكة لم يكتمل.
- في Manifest #1301: 3,208 سجلات، 3 صور وجوه بطاقات محلية مطابقة في #2، و3,201 سجل لديه Resolver خارجي؛ هذه الأرقام لا تثبت نجاح الجلب الخارجي ولا حقوق إعادة التوزيع. ورد تاريخياً أن 33 Token passcodes لم تكن في حزمة صور مرشحة محذوفة؛ لا يُسقط ذلك على أصول #2 الحالية دون جرد جديد، و6 passcodes شوهدت في fuzz خارج Manifest، و3 مجموعات رموز مكررة، و11 فجوة نص عربي، و9 حالات CDB مفقودة/غير متاحة.
- **المرحلة 2 — لم تبدأ كميزة مكتملة:** لا يُعلن Offline جاهزاً، ولا يوجد إثبات cold-start بلا شبكة أو Android فعلي. يجب أولاً إكمال مخرجات المرحلة 1، ثم تنفيذ واختبار جميع موارد ومسارات Solo وDeck Editor محلياً.
- تشغيل #1302 لم يبدأ في هذه الجلسة؛ كان موجوداً ومكتمل النجاح عند الفحص. لا توجد عمليات Actions جارية في لقطة الفحص.

### د. قاعدة الإثبات على #2

- لا تُنقل نتائج اختبارات أو ادعاءات نجاح من فرع آخر إلى سجل الإنجاز.
- كل ميزة أو إصلاح يعاد تقييمه وتنفيذه واختباره على #2.
- يسجل لكل بوابة: SHA الدقيق، CI/run ID، الاختبارات التي اكتملت أو تخطت أو فشلت، artifacts، والقيود المتبقية.
- لا يُحذف أو يُعدل `main`، ولا يحدث دمج إليه دون موافقة صريحة.
- تم حذف الفروع الثانوية وملفات المقارنة المخصصة لها. لا تُعد الإشارات التاريخية في ملفات الأرشيف دليلاً على وجود تلك الفروع أو مرجعاً تنفيذياً.


---

## 9. تسوية معرفة الفروع وطلبات السحب المغلقة — تحديث 18 ديسمبر 2026

تمت مراجعة سجلات PR #4–#15 بعد حذف الفروع الثانوية. **الإغلاق ليس دمجاً**: PR #3 هو الدمج المؤكد من هذه المجموعة؛ أما PR #4 و#5 و#6 و#7 و#9 و#10 و#11 و#12 و#13 و#14 و#15 فهي مغلقة دون دمج. PR #2 لا يزال مفتوحاً كمسودة، وrefs الحالية تقتصر على `main` و#2.

أهم النتائج التي يجب ألا تضيع:
- #2 يحتوي بالفعل على أجزاء HAND_RES/PLAYER_HINT والتحقق من مؤشرات SELECT_SUM؛ لكن اختبارات PR المحددة ليست موجودة كلها في #2، ويلزم إثبات التغطية المكافئة.
- إصلاح هوية كل ATTACK من PR #9 يحتاج مقارنة سلوكية مستقلة قبل اعتباره موجوداً.
- حزمة Offline من #10–#12 ليست موجودة في #2: لا يوجد `src/app/offline.ts` أو `assets/site.webmanifest` أو مولّد precache المحدد. اختبارات Warm-cache في PR #12 ليست إثباتاً لـcold install أو Android أو Offline كامل.
- حزمة الصور #14 (3,187 ملفاً: 3,151 وجهاً و36 صورة ميدان) ليست في #2؛ ملفاتها وManifest غير موجودة في شجرته. نتائج تنزيلها في PR لا تعني أن الأصول انتقلت، كما أن الترخيص العام لإعادة التوزيع يحتاج حسمه.
- تحسينات واجهة المبارزة #15 ليست في #2 كحزمة مستقلة؛ يجب إعادة تصميمها لاحقاً على #2 دون نسخ `DuelScene` كاملاً أو التأثير على أوامر Core.

التفاصيل وفحص المسارات والحدود محفوظة في:
`AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md`، القسم 10.

### نقطة العمل التالية بعد تسوية الفروع

لا نعيد إنشاء الفروع المحذوفة ولا ندمج PRs المغلقة. نتابع على #2 فقط:
1. إغلاق أي نقص توثيقي/Project Control يمنع معرفة الحالة الحالية.
2. إكمال المرحلة 1: المسح الآلي الشامل للاتصالات والأصول والتبعيات والتراخيص، مع فصل Online-only عن Solo.
3. بدء المرحلة 2: بناء Offline/Local-first على #2، بما يشمل حزمة الصور بعد مراجعة الترخيص، والـService Worker/cache والبيانات والخطوط والصوت والمؤثرات.
4. ثم SELECT_SUM ورسائل المحرك، فالذكاء الاصطناعي، والأداء والذاكرة، وAndroid، ثم الواجهة، وفق ترتيب الأقسام أعلاه.

هذا التحديث يحل فجوة **معرفة ما كانت تحويه PRs المغلقة** ويمنع الخلط بين وصف الميزة ووجودها. لكنه لا يعني أن كل تلك الميزات نُقلت أو أن الجرد أو Offline اكتمل.

---

## 10. تصحيح بوابة Monster Reborn — CI #1304 (18 ديسمبر 2026)

**المرحلة 0 أصبحت PASS على #2.** كان سجل سابق يقول إن اختبار Flute/Monster Reborn لم يُشغّل على #2؛ هذا الوصف تجاوزه التشغيل الكامل اللاحق CI #1304.

- Exact tested code/test SHA: `4da379afae4f84eda1a12ec09b45f1af9c575a77`; run ID `50334672283`; full result SUCCESS.
- Unit: 874 PASS / 0 FAIL / 0 SKIP. OCGCore/Duel integration: 194 PASS / 0 FAIL / 3 SKIP.
- Monster Reborn في Custom GX Limited إلى نسخة واحدة؛ تبقى Forbidden في GOAT التاريخية.
- Deck Editor يقبل نسخة واحدة ويرفض الثانية مع الحفاظ على حجم المجموعة في اختبار regression.
- اختبار OCGCore الحقيقي في `tests/integration/ocgcore.test.ts` يفعّل Raigeki ثم Monster Reborn، يعرض مرشحي المقبرة الأصليين، يختار Battle Ox عبر الـadapter، ويتحقق من انتقاله إلى Monster Zone للاعب الذي فعّل البطاقة.
- اختبار Flute + Lord of D. + Blue-Eyes اجتاز أيضاً على Core الحقيقي.
- بقية بوابة CI #1304 (fuzz، CPU، production build، browser، image loader، local Worker/Relay/Trystero والـcoverage matrices) PASS.
- بعد SHA المختبر، التغييرات حتى `d8c8fc6b...` وثائقية/تنظيمية فقط. لا تغييرات source/tests/workflows/CDB/Lua/WASM بعد رأس CI #1304؛ لذلك حالة الكود/الاختبارات الحالية لم تتغير عن الحالة الناجحة.

التقرير التفصيلي: `AUDIT/RECONCILIATION_2026-12-18_MONSTER_REBORN_CI1304.md`.

**حدود الإثبات:** نثبت سياسة النسخ، Deck Editor، واختيار/إحياء Battle Ox من مقبرة الخصم بسيناريو Core حقيقي واحد. لا ندعي تغطية كل حالات الهدف والقيود وإبطال التأثير وكل تفرعات البطاقة. تضاف حالات إضافية عند ظهور فجوة محددة.

قرار ترتيب الخطة: المرحلة 0 مغلقة PASS؛ العمل الحالي ينتقل إلى إكمال المرحلة 1 (جرد الاتصالات والموارد)، ثم المرحلة 2 Offline. لا تغيير أو دمج في `main`.
---

## 11. تقدم المرحلة 1 — مسح 197 ملف مصدر/إعدادات (18 ديسمبر 2026)

تم إكمال مسح نصي موجّه على شجرة #2 عند `a22cec5238ec82eb57ad7e7cbb56ee2e47270588`: 197 ملفاً من المصدر والبناء والـWorkers وCI، مع 15 ملف SVG/JSON إضافياً للأصول. لا توجد حالات فشل جلب ضمن النطاق. تفاصيل المضيفين والمسارات والتصنيفات في `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md`، القسم 12.

**اكتشاف P0:** `src/main.ts` يستدعي `loadAccount()` عند الإقلاع، ما يطلق `/api/me` حتى قبل اختيار Lobby. يجب فصله عن Boot المحلي قبل إعلان Solo/Deck Editor خاليين من الاتصالات.

**المكتشفات الأساسية:** GTM وGoogle Fonts في صفحة الإقلاع؛ Sentry في production؛ صور البطاقات وField Mat وholograms من مصادر خارجية؛ YouTube للموسيقى؛ CDN للصور والأعلام؛ country lookup؛ Nostr/Trystero/TURN/Discord/KLIPY/GIPHY للميزات Online؛ وGitHub/ProjectIgnis وnpm registry لأعمال build/maintenance.

**ما ثبت محلياً:** 186 ملف assets / 33,869,041 بايت، 28 ملف صوت محلي وخطان TTF؛ لكن Manifest #1301 وجد 3 تطابقات محلية فقط لوجوه البطاقات، و3,201 سجلاً مع external image resolver. إعدادات OCGCore runtime وcard-text تستخدم same-origin URLs لكنها غير مخزنة مسبقاً؛ لا Service Worker/PWA/precache في #2.

**الحالة: المرحلة 1 ما زالت IN_PROGRESS.** مسح المصدر لا يغني عن اختبار Network-denial فعلي وRequest recorder في Boot/Solo/Deck Editor، ولا عن مراجعة الترخيص وتدقيق طلبات المكتبات الديناميكية. المخرج التالي هو Network Modes matrix + request-denial browser acceptance، ثم فصل الاتصالات التلقائية قبل إعلان الجرد مغلقاً. لا تبدأ المرحلة 2 التنفيذية قبل هذا المخرج إلا بإصلاح P0 معزول وموثق.

لم يتغير ترتيب الخطة: المرحلة 0 Monster Reborn/Flute PASS حسب CI #1304؛ المرحلة 1 ما زالت مفتوحة؛ بعدها Offline/Local-first ثم SELECT_SUM ورسائل Core وبقية المراحل.
## 12. فصل حساب Online عن الإقلاع المحلي — CI #1307

- التغيير: حذف `loadAccount()` من `src/main.ts`؛ تحميل الحساب يبقى داخل شاشة Multiplayer. الهدف منع `/api/me` من العمل أثناء Boot/Title/Deck Editor/Solo.
- أضيف مراقب طلبات إلى `scripts/test-app-routes-browser.mjs` يرصد `/api/*` و`/auth/*` ويختبر عدم حدوثها في Boot/Title وDeck Editor وSolo.
- CI #1307 run `50354154768` على SHA `401571eb8f7c9ade0c49f0f3c790e548b896e3b7`: Project Control وscope detection والوحدة PASS، تكامل OCGCore كان جارياً عند تسجيل هذا التحديث؛ اختبار المتصفح لم يصل بعد.
- الحالة **IMPLEMENTED / VALIDATION_PENDING** وليست PASS حتى يكتمل CI ويُفحص app-routes browser step.
- لا يحل هذا التغيير اتصالات GTM/Fonts/Sentry أو صور البطاقات البعيدة أو Offline. يظل الجرد واختبار Network-denial الكامل مطلوبين.
## 13. تصحيح اختبار عزل الشبكة المحلي — CI #1307 / #1308

- محاولة #1307 أخفقت في assertion المتصفح بعد اجتياز unit/self-check/OCGCore/fuzz/CPU/build وPhaser + DeckEditor desktop/mobile. كان السبب اختبارياً: سجل الطلبات جمع أيضاً `/api/me` و`/api/leaderboard` من شاشة Multiplayer التي دخلها الاختبار عمداً، ثم أعاد استخدام العداد نفسه عند اختبار Deck Editor.
- لا توجد أخطاء JavaScript غير ممسوكة في ذلك السيناريو (`pageErrors: []`). ووجود الطلبين في Multiplayer متوقع؛ لا نريد تعطيل الحساب داخل هذه الشاشة.
- تم فصل مراقبة الطلبات إلى وضعين: `local` لمسارات Boot/Title/DeckEditor/Solo، و`multiplayer` للشاشة Online؛ ثم يُعاد قياس المسارات المحلية بعد الخروج من اللوبي.
- التصحيح الحالي في `scripts/test-app-routes-browser.mjs` commit `ea39170...`. CI #1308 run `50354909464` على SHA `ea39170ce909ca9da512c7d2841359822d8b636a` جارٍ وقت التوثيق. الحالة **VALIDATION_PENDING** إلى أن نقرأ app-routes step والنتيجة النهائية.
- `src/main.ts` لا يستدعي `loadAccount()` عند Boot. لا نعتبر الفصل مكتملاً قبل اجتياز الاختبار بعد هذا التصحيح.
## 14. إثبات فصل حساب Online عن الإقلاع المحلي — CI #1308

- **P0 account bootstrap isolation: PASS للنطاق المختبر.** أزيل `loadAccount()` من `src/main.ts` وبقي في شاشة Multiplayer.
- CI #1308 run `50354909464` نجح على exact code/test SHA `ea39170ce909ca9da512c7d2841359822d8b636a`.
- Browser report: `accountRequests: []`, `pageErrors: []` لمسارات Boot/Title/Deck Editor وSolo. أما Multiplayer فسجل `GET /api/leaderboard` و`GET /api/me` في سجل منفصل؛ أي إن اللوبي بقي Online ولم تتلوث به اختبارات الوضع المحلي.
- كل بوابات CI #1308 الأخرى اجتازت: 874 وحدة، 194 تكامل + 3 skips، Fuzz 100/100، benchmark 100 مبارزة، build، جميع اختبارات المتصفح والـimage loader والشبكة المحلية وManifest/Message Matrix.
- فشل #1307 السابق كان بسبب عدّاد اختبار مشترك لم يفصل مرور المستخدم في Multiplayer؛ لم يكن خطأ runtime. التصحيح mode-aware اجتاز #1308.

### تحديث المرحلة 1

تم إغلاق فجوة بدء اتصال الحساب عند Boot فقط. ما زالت المرحلة 1 مفتوحة بسبب GTM وGoogle Fonts وSentry، صور البطاقات/الميادين/holograms البعيدة، YouTube، avatars/flags وGeo lookup، إضافة إلى الحاجة إلى Request Recorder + Network-denial test كامل. التفاصيل في `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md`.

### استرداد مورد صور PR #14

- استعيدت بيانات Manifest وحزمة GitHub Actions artifact الخاصة بـPR #14 إلى مساحة فحص مؤقتة من دون إعادة إنشاء الفرع أو نسخ الأصول إلى #2.
- الحزمة 3,187 صورة (3,151 وجهاً + 36 ميداناً)، 93,909,673 بايت خام؛ SHA-256 للأرشيف `a402ce3f316bd173b652ec039e0907553ea020fd42f27edd4b7b24a4baac1086` مطابق لبصمة artifact.
- المصدر عبر `wsrv.nl` إلى YGOPRODeck؛ دليل YGOPRODeck يوصي بالتخزين المحلي لتجنب hotlinking، لكنه لا يقدم وحده ترخيص إعادة توزيع. إشعار حقوق الموقع ينسب صور البطاقات إلى Konami. لذلك الحزمة **RECOVERED_FOR_REVIEW / NOT_IMPORTED** حتى يُحسم الإذن أو يتوفر مصدر مرخّص.
## 15. توسيع مراقبة الشبكة — CI #1309

- أضيف مسجل شامل في اختبار app-routes لرصد كل طلب خارجي (URL/method/resource type/frame URL/mode)، وWebSocket، وطلبات `/turn` و`/relay` المحلية.
- يميّز القياس بين مسارات التشغيل المحلي وMultiplayer، ولا يحجب الطلبات في هذه الجولة؛ الهدف التقاط القائمة الحقيقية قبل network-denial.
- CI #1309 run `50356484543` على SHA `d13aca263539cab983ace570fad9bb6bbfdd2964` جارٍ وقت التسجيل. لا نغلق المرحلة 1 قبل تحليل تقريره وبناء سياسة الحجب.
## 16. نتائج الاتصالات الفعلية — CI #1309

- اكتمل مسجل الشبكة في CI #1309 (`50356484543`) بنجاح على SHA `d13aca263539cab983ace570fad9bb6bbfdd2964`.
- رصد 208 طلبات cross-origin: 199 أثناء `local` و9 أثناء Multiplayer.
- `wsrv.nl`: 197 صورة (189 local + 8 Multiplayer)؛ 165 passcodes فريدة و32 تكرار طلب ضمن جلسة الاختبار.
- `googletagmanager.com`: طلبا script؛ `google-analytics.com`: 3 POST collect (page_view/scroll حقيقية في local)؛ `fonts.googleapis.com`: طلبا CSS؛ `fonts.gstatic.com`: 3 ملفات خطوط؛ `api.country.is`: طلب واحد عند دخول Multiplayer.
- الحساب المحلي: `accountRequests: []`، وأخطاء الصفحة `pageErrors: []`. طلبا `/api/leaderboard` و`/api/me` ظهرا فقط في قائمة Multiplayer المنفصلة. لم تظهر طلبات `/turn` أو `/relay` من نفس الأصل في هذا السيناريو.
- لا ننسب كل صور 189 إلى شاشة واحدة؛ المسجل الحالي يجمع Title/DeckEditor/Solo تحت `local`. ولم يختبر تشغيل YouTube حقيقياً أو إطلاق حدث Sentry، لذلك لا نصنفهما غائبين.

الأولوية العملية من الدليل: حذف Analytics غير الضروري من الإقلاع المحلي؛ إضافة Tektur/Cairo محلياً؛ ثم اعتماد حزمة صور بترخيص مقبول؛ وأخيراً جعل country/avatar/flag Online-only مع بدائل محلية. المرحلة 1 ما زالت IN_PROGRESS إلى أن نضيف network-denial فعلياً ونختبر كل مسار.
## 17. إزالة Analytics وتوطين الخطوط — CI #1319

- حُذف GTM وتهيئة `dataLayer/gtag` من `index.html` بعد أن أثبت CI #1309 إرسال Analytics فعلياً أثناء Boot/Title/Deck Editor/Solo. إزالة التتبع لا تؤثر في منطق المبارزة.
- حُذفت Google Fonts preconnect وstylesheet؛ أضيف Tektur variable (163,160 B) وCairo variable (599,548 B) إلى `public/fonts/`، مع رخص SIL OFL 1.1 الأصلية لكل خط. المصدر مثبت إلى Google Fonts revision `f8656d9819bfc7754f09a597410c58825a5efcfc` وSHA للملفات في `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md`.
- `src/app/app.css` يعرّف `@font-face` محلياً؛ `src/ui/theme.ts` يحدث وصف التحميل في Phaser.
- أضيفت assertions إلى متصفح Chromium لتحميل Tektur/Cairo للعربية واللاتينية والتأكد من غياب GTM/GA/Google Fonts requests. CI #1319 run `50359126297`, SHA `4f7a8cd388093fa0ba4ab65894b555347cd79b6a`, قيد التنفيذ؛ لم نسجل PASS قبل قراءة النتيجة.
- تبقى صور البطاقات/الميادين، Sentry، YouTube، الصور الشخصية والأعلام وGeo وNetwork-denial الشامل مفتوحة. المرحلة 1 لا تزال IN_PROGRESS.
## 18. جرد الصور المحلي — لا توجد حزمة صور بطاقات بعد

- أظهر جرد #2 وجود 145 صورة محلية في `assets/` (14,760,175 bytes): 20 من عناصر Anime card style، 79 portrait، 18 flags، 18 UI، 4 zone icons، و3 God art. لا توجد حزمة full-card passcodes ولا cropped card art محلية.
- مصدر صور البطاقات الحالي هو `wsrv.nl` proxy أمام `images.ygoprodeck.com`; مسار Field Mat يطلب `cards_cropped` بصورة منفصلة. كلا المسارين يحتاجان إلى تحويل محلي.
- وثائق YGOPRODeck تشجع تنزيل الصور وتخزينها محلياً، لكن لا تمنح وحدها ترخيصاً عاماً لإعادة توزيع الصور؛ ممثل YGOPRODeck أوضح أن الصور مملوكة لـKonami. لذلك لا نضيف حزمة صور ضخمة إلى المستودع العام قبل إثبات إذن إعادة التوزيع. نجهز manifest وأداة تنزيل قابلة للاستئناف للحزمة المصرح بها أو الملفات التي يزودنا بها المستخدم.
- لا نعتبر Offline Solo مكتملاً قبل اختبار Network offline على cold start وفتح الصور وField Mats دون أي طلب خارجي. التفاصيل في `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` §20.
## 19. اكتمال التحقق الحالي وتثبيت خط أساس الصور

- CI #1321 اكتمل `SUCCESS` على SHA الكود `261dc52e1016643a6eb48ae009e9c915da48a2a0`؛ كل 24 خطوة workflow اجتازت، بما فيها اختبارات المحرك والمتصفح والاتصال المحلي وملفات التغطية.
- Manifest الفعلي: 3,208 سجل، 3,201 ذات passcode، 3,198 passcodes فريدة؛ 3 فقط لها صور محلية (الآلهة المصرية الثلاثة)، و3,205 بلا صورة محلية. كل 3,201 external resolver configured لكن fetch غير متحقق، وجميع سجلات الترخيص `not_verified`.
- ستة passcodes ظهرت في OCGCore fuzz لكنها خارج manifest؛ يجب تسوية فجوة manifest قبل تنزيل حزمة الصور.
- إذن ننتقل الآن من مجرد إثبات أن مسارات الصور تعمل إلى خطة استكمال الموارد: أولاً قائمة صور دقيقة + مراجعة حقوقها، ثم حزمة محلية قابلة للتنزيل/الاستئناف واختبارات Offline cold-start. لا نعلن اكتمال Offline بعد.
> **تنبيه الحداثة — 2026-12-08:** هذا handoff لقطة تاريخية 20 نوفمبر 2026. استخدم `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md` لإعادة بناء نطاق نقاط التدقيق الأحدث، و`AUDIT/RECONCILIATION_2026-12-08_CI886.md` للأدلة التشغيلية الحديثة. المحتوى القديم محفوظ كسياق تاريخي ولا يحل محل الحالة الحالية.

# تقرير HANDOFF AUDIT — YGO Duel Origins

**التاريخ:** 20 نوفمبر 2026 (UTC)  
**المصدر:** `/home/ubuntu/upload/YGODuelOrigins-audit-repaired.zip`  
**النطاق المقروء:** الأرشيف كاملًا، جرد واستخراج **449 ملفًا** ومجلدات المشروع؛ قراءة `package.json` وREADME والوثائق وسجلات التدقيق حتى المرحلة 47، وفحص ملفات إعداد Worker ومسارات الحسابات/الترحيل/الاختبارات وملفات واجهة/محرك متعددة.  
**حالة سلامة المصدر:** لم تُعدّل أو تُحذف أو تُعاد تسمية أي ملفات في الأرشيف الأصلي. جرى الاستخراج إلى مساحة مؤقتة، وفحوص build/test التي نفذت كانت داخلها. التقرير وZIP مخرجات جديدة للتسليم وليسا إصلاحًا للمشروع.

## 1. ملخص الحالة

المشروع تطبيق مبارزة Yu-Gi-Oh! للمتصفح مبني على TypeScript/Vite/Phaser، يضم محركًا قديمًا مكتوبًا بالمشروع، وتكاملًا أحدث مع OCGCore/WASM وبيانات Lua/CDB تُجلب وتُبنى وقت التحضير، وواجهات لعب فردي ومتعدد اللاعبين. كما يحتوي على واجهة متعددة اللغات، محرر دكات، CPU، غرف P2P/مشاهدة، وخدمات Cloudflare Worker اختيارية للمصادقة والإحصاءات والـrelay وTURN.

**لم يثبت في هذه الجولة تشغيل المنتج أو نجاح أي تكامل حي.** أوامر `npm test` و`npm run check` توقفت قبل الاختبار لأن `tsx` غير مثبت؛ أمر البناء بدأ لكنه توقف عند غياب `tsx` في خطوة تهيئة OCGCore. نسخة Node المتوفرة `v22.23.4` بينما `package.json` يشترط Node `24.x`. لا توجد `node_modules` ولا الحزمة المولّدة `assets/ocgcore/duel.json.gz` ولا مجلدا `game-data/` و`.recovery/`. وعليه لا يوجد دليل E2E أو تكامل OCGCore/Worker/Discord/Nostr/WebRTC ناجح في هذه الجولة.

السجلات المرفقة مفيدة وتصف إصلاحات/اختبارات مصدرية سابقة؛ المرحلة 47 تسجل **38/38** لحالات إسقاط بمصدر TypeScript مع stubs، لا OCGCore حقيقي. هذه نتيجة من تقرير المشروع المرفق ولم تُعد تشغيلها هنا. توصية التسليم: اعتبر حالة المشروع **PARTIAL** حتى تثبيت بيئة مطابقة، وتشغيل الاختبارات الرسمية، واختبار تكامل حقيقي ثم اختبار متصفح/Worker إنتاجي مضبوط.

## 2. المنهج والحدود

- جرى استخراج الأرشيف إلى `/tmp/handoff_audit_src/ygo_audit_work` وفهرسة محتوياته كاملةً، ثم الاطلاع على المصادر/الإعدادات ذات الأثر المعماري والأمني، لا على كل سطر من 449 ملفًا على نحو يدوي.
- لم تُثبت اعتماديات، ولم تُجر اتصالات إلى خدمات الإنتاج، ولم تُضبط أسرار أو حسابات، ولم تُجر تغييرات على الكود.
- الفحص الآلي البسيط أشار إلى سطرين في اختبارات حسابات/جلسات يطابقان شكلًا عامًا لبيانات سرية؛ السياق يبدو بيانات اختبارية، ولم تُكشف أي قيمة في هذا التقرير. لا يوجد ملف باسم `.env*` أو credential/key/secret/token ظاهر في الأرشيف، لكن هذا **ليس ضمانًا تشفيريًا لغياب الأسرار**. ZIP التسليم يستبعد ملفات البيئة/مفاتيح خاصة بالاسم، كما يخلو المشروع من `.git` و`node_modules` في المصدر.
- ملفات الصور والصوت والفيديو بيانات ثنائية ولم تُحلل محتوياتها بصريًا/سمعيًا؛ جرى فهرستها لا تدقيق حقوقها أو سلامتها.
- لم تُفحص بيئة Cloudflare الفعلية ولا DNS/الحسابات/المتغيرات السرية ولا Discord OAuth أو TURN ولا مواقع Nostr/WebRTC الحية.

### معنى الحالات المستخدمة

الحالات محصورة في `FIXED`, `UNIT_VERIFIED`, `INTEGRATION_VERIFIED`, `E2E_VERIFIED`, `PARTIAL`, `BLOCKED`, `NOT_IMPLEMENTED`. لم أستخدم `INTEGRATION_VERIFIED` أو `E2E_VERIFIED` لغياب اختبار حقيقي ناجح في الجولة. `FIXED` لا يُمنح بناءً على سجل إصلاح أو قراءة كود وحدها؛ لا توجد ميزة مصنفة به هنا. الحالات السابقة في تقارير المشروع ليست تحققًا مستقلًا مني.

## 3. البنية والمعمارية والتقنيات

| الطبقة | الموجود حسب الشجرة/التكوين | الحالة التشغيلية في هذه الجولة |
|---|---|---|
| المتصفح/واجهة المستخدم | `src/app/`, `src/app/screens/`, `src/ui/`, `src/scenes/`; HTML/CSS وPhaser؛ `src/main.ts` نقطة دخول | PARTIAL — لم يُشغّل المتصفح |
| محرك المبارزة | `src/engine/` (محرك/AI/أنواع/selftest) و`src/ocgcore/` (adapter، جلسة، bundle، اختيارات) | PARTIAL — selftest الرسمي blocked، وOCGCore الحقيقي غير متاح |
| بيانات البطاقات والدكات | `src/data/`, `scripts/`, بيانات/نصوص وملفات تغطية؛ المصدر الخام غير مدرج | PARTIAL — استيراد/إعادة إنتاج بيانات البطاقات غير قابل للتحقق |
| تعدد اللاعبين | `src/multiplayer/`: client/lobby/protocol/room/account/spectate/clock؛ Trystero/WebRTC وNostr | PARTIAL — اختبارات/اتصالات حيّة لم تعمل |
| API والخدمات الخلفية | `worker/index.js`, `accounts.js`, `discord.js`, `relay.js`; Cloudflare Worker/Durable Object/D1 وSQL migration | PARTIAL — لم يُشغّل Wrangler أو Worker فعليًا |
| التوطين | `src/i18n/locales/` (ar,de,es,fr,id,it,pt-BR,ru وغيرها) وملفات ترجمة البطاقات | PARTIAL — توجد اختبارات i18n لكن suite لم تعمل |
| الأصول | صور بطاقات/شخصيات/UI وأصوات/خطوط وفيديو | موجودة داخل الحزمة؛ سلامة وحقوق الاستخدام غير متحقق منهما |
| البناء | Vite و` scripts/build.mjs`، مع تحضير OCGCore وTypeScript | BLOCKED — `tsx` مفقود، Node غير مطابق، بيانات core غير موجودة |

**الإصدارات المحددة:** اسم الحزمة `arcana-duel`، `1.5.0`؛ Node `24.x` مطلوب. TypeScript `^5.6.3`، Vite `^5.4.11`، Phaser `^3.90.0`، Tailwind `4.3.5` وplugin `4.3.5`، `tsx ^4.19.2`، `ocgcore-wasm 0.1.6`، `nostr-tools ^2.26.0`، `trystero 0.27.0`، `@trystero-p2p/core 0.27.0`، `fflate ^0.8.2`، `@sentry/browser 11.12.0`. ملف lock هو npm lockfile v3، ويحتوي 156 مدخل package وفق قراءة lock. الإصدارات الفعلية المثبتة غير قابلة للإثبات لعدم وجود `node_modules`.

## 4. مصفوفة جميع مجموعات الميزات والمكونات

الحالة أدناه تقييم هذا التسليم من الأدلة الموجودة، وليست ادعاءً بأن الوظائف تعمل فعليًا.

| الميزة/المكوّن | الحالة | الأساس والحدود |
|---|---|---|
| تشغيل لعبة المتصفح/Phaser والتنقل بين الشاشات | PARTIAL | ملفات `src/app/`, `src/scenes/`, `src/main.ts` موجودة؛ لا تشغيل UI أو E2E. |
| مبارزة محلية ضد CPU بالمحرك القديم | PARTIAL | `src/engine/duel.ts`, `ai.ts`, selftest واختبارات؛ لم يبدأ `npm run check` أو suite. |
| تكامل مبارزة OCGCore/WASM/Lua | BLOCKED | adapter موجود، لكن `assets/ocgcore/duel.json.gz` وبيانات توليد الحزمة غائبة، ولم تشغّل WASM/Lua. |
| إسقاط رسائل OCGCore إلى حالة واجهة اللعب | PARTIAL | تقرير `AUDIT_PHASE47.md` يسجل harness **38/38** بـstubs، لا اختبار محرك حقيقي؛ لم يعاد التشغيل. |
| AI للمحرك OCGCore ومستويات CPU | PARTIAL | سياسة CPU واختبارات موجودة؛ لم تُجر مباريات OCGCore فعلية. |
| محرر الدكات/الحفظ المحلي/التحقق من deck | PARTIAL | وحدات الشاشات والبيانات واختبارات decks موجودة؛ لا تنفيذ اختبارات/متصفح. |
| كتالوج البطاقات ومستورِداتها | BLOCKED | `game-data/` و`.recovery/` غير موجودين حسب الشجرة وREADME، ما يمنع إعادة توليد/مقارنة المصادر الخام. |
| الترجمة وRTL العربية | PARTIAL | ملفات ar وغيرها موجودة؛ لا اختبار i18n فعلي. |
| الأصول المرئية/الصوتية والموسيقى | PARTIAL | أصول محلية موجودة؛ روابط صور البطاقات والخطوط الخارجية تعتمد على الشبكة/المضيف؛ لا تحميل/تشغيل متحقق. |
| لعب P2P وغرف ودعوات/مزامنة | PARTIAL | كود Trystero/WebRTC وبروتوكول موجود؛ لا اتصال peer حقيقي في هذه الجولة. |
| Lobby عبر Nostr/relay | PARTIAL | عميل Nostr ونقطة Worker `/relay` موجودان؛ endpoints وrelays لم تُختبر حيًا. |
| مشاهدة المبارزة وتوثيق مضيف المشاهدة | PARTIAL | `src/multiplayer/spectate.ts` واختبارات ضمنية؛ سجلات المرحلة 30 تقول harness وليس relay/WebRTC حيًا. |
| حسابات Discord OAuth والجلسات | PARTIAL | كود Worker موجود، session cookie ومقارنة OAuth state بحسب قراءة السطر 45 وما حوله في `worker/accounts.js`; لا OAuth فعلي ولا فحص secrets. |
| إحصاءات المباريات/leaderboard وD1 | BLOCKED | الجداول/migration موجودة، لكن D1 غير موصول ولا ترحيل إنتاج مثبت؛ migration لا تُعتبر مطبقة. |
| TURN credentials / Discord guild integration | BLOCKED | نقاط `/turn` وواجهات Discord موجودة؛ تتطلب bindings/secrets خارجية غير متاحة، لم تختبر. |
| Relay rate limiting وقيود الرسائل | PARTIAL | Worker/config فيه bindings وحدود بحسب المصدر؛ لا اختبار Cloudflare حي؛ الوثائق السابقة تحذر من حدود تقريبية/نقطة DO وحيدة. |
| استعادة اتصال لاعب داخل نفس المباراة | NOT_IMPLEMENTED | سجلات المشروع (Phase31/35) تصرح بعدم وجود in-match reconnect/snapshot آمن. |
| عرض بطاقة Deck العليا المكشوفة (`DECK_TOP`) | NOT_IMPLEMENTED | تقرير Phase47 يسجل أن المشهد لا يعرض الوجه المكشوف؛ بند مفتوح P2-13. |
| حماية تنافسية/Anti-cheat للمباراة | NOT_IMPLEMENTED | README يصف اللعب بأنه casual وقرارات اللعب P2P دون إنفاذ خادمي. |
| تتبع الأخطاء Sentry | PARTIAL | `src/monitoring.ts` واعتمادية Sentry موجودة؛ لا إعداد/إرسال فعلي متحقق. |
| التثبيت النظيف والبناء الإنتاجي | BLOCKED | لم يكتمل install/build؛ بيئة Node غير مطابقة و`tsx` وبيانات OCGCore مفقودة. |
| النشر Cloudflare/مضيف static | BLOCKED | `wrangler.jsonc` موجود؛ لا validate/deploy ولا فحص بيانات D1/Worker الفعلية. |

## 5. جدول الاختبارات والنتائج الفعلية

| الأمر/التحقق | النتيجة الفعلية | الدلالة |
|---|---|---|
| `npm test` | فشل قبل بدء الاختبارات: `sh: 1: tsx: not found`, exit 127 | لا نتيجة نجاح/فشل لاختبارات الوحدة. |
| `npm run check` | فشل قبل التشغيل للسبب نفسه، exit 127 | selftest لم يُنفذ. |
| `npm run build` | فشل عند `scripts/build.mjs` أثناء تحضير OCGCore: `ERR_MODULE_NOT_FOUND` لحزمة `tsx`، exit 1 | لم يكتمل typecheck أو Vite build؛ أي أثر توليد كان في نسخة الاستخراج فقط. |
| `npm run test:integration` / `test:ocgcore` / `test:all` | لم تُشغّل | تتطلب إعداد البيانات والاعتماديات؛ حزمة OCGCore غير موجودة. |
| browser/Phaser E2E | لم يُشغّل | لا متصفح أو بيئة مستخدم/Worker حيّة ضمن هذا الفحص. |
| `git status` و`git log` | `fatal: not a git repository` | الأرشيف لا يتضمن `.git`؛ لا تاريخ commit ولا إثبات تعديلات حديثة من VCS. |
| جرد ZIP | 449 ملفًا؛ استخراج/قراءة كامل قائمة الملفات | دليل سلامة الوصول للأرشيف نفسه فقط، لا اختبار وظيفي. |
| `AUDIT_PHASE47.md` (تاريخ مرفق) | يذكر 38/38 projection harness، syntax parsing، JS 8/8، JSON 13/13؛ ويصرّح أن npm test لم يبدأ وtsc غير مكتمل | أدلة تاريخية من سجل المشروع، لم أعد إنتاجها؛ harness ليس تكامل OCGCore/WASM. |
| `PROJECT_AUDIT.md`, `PROJECT_TEST_RESULTS.md`, `AUDIT_MASTER_FINDINGS.md` | سجلات مراحل سابقة كثيرة تسجل أعداد PASS محلية/mock وشروطًا مفتوحة | ليست سجل CI موثوقًا لهذه الجولة؛ ارجع للسجلات الأصلية وتواريخها وقيود كل حالة. |

**سجل أوامر الجولة:**
```text
npm test
  tsx --test ...
  sh: 1: tsx: not found
  EXIT=127

npm run check
  tsx src/engine/selftest.ts
  sh: 1: tsx: not found
  EXIT=127

npm run build
  Building from ...
  Preparing OCGCore card data with Node v22.23.4
  ERR_MODULE_NOT_FOUND: Cannot find package 'tsx'
  EXIT=1

node --version => v22.23.4   (package requires 24.x)
npm --version  => 10.9.9
node_modules => absent
assets/ocgcore/duel.json.gz => absent
game-data/ => absent
.recovery/ => absent
```

## 6. الواجهات، المصادقة، الأمان والخصوصية

**مرصود من الكود/الإعداد:** الواجهة تنادي `/turn`, `/api/me`, `/api/team`, `/api/leaderboard`, `/api/start`, `/api/result`, `/auth/logout`, وتبدأ تسجيل الدخول من `/auth/discord`. Worker يدير `/relay`، TURN، auth وحسابات وفق `worker/index.js` و`worker/accounts.js`. إعداد Wrangler يربط Cloudflare Worker بأصول `dist` وDurable Object `GameRelay` وD1 DB ومحددات معدل.

- يظهر في `worker/accounts.js` cookie مع `HttpOnly; Secure; SameSite=Lax` (السطر 45 بحسب rg) واستخدام OAuth `state` عشوائي (من Web Crypto) ومقارنته في callback (نحو الأسطر 176–184). هذا مؤشر مراجعة مصدر، لا مصادقة ناجحة أو اختبار CSRF كامل.
- المشروع يعتمد على localStorage لإعدادات وdeck/profile/لغة، وsessionStorage لحفظ hash دعوة تسجيل الدخول (`src/app/settings.ts`, `src/app/returnHash.ts`, `src/multiplayer/profile.ts`). البيانات محلية، وقد تبقى على الجهاز؛ لا توجد مراجعة حذف/مدة احتفاظ أو نموذج خصوصية كامل ضمن هذه الجولة.
- محادثات/رسائل قرار اللعب تنتقل P2P حسب README؛ لا anti-cheat خادمي. لا تخلط إحصاءات D1 الموثقة باتفاق الطرفين مع إثبات نزاهة المباراة.
- توجد نقاط اعتماد خارجية: Discord OAuth/API وwebhook، Cloudflare TURN API، relays Nostr، WebRTC signaling/trystero، CDN صور YGOPRODeck عبر wsrv.nl، jsDelivr وGoogle Fonts وKlipy API، وSentry إذا ضُبط.
- يجب التحقق قبل الإنتاج من إعدادات CORS/CSP/security headers، حدود حجم الطلب، CSRF لكل mutation، تدوير الأسرار، إدارة webhook، سياسة التسجيل/PII، إعدادات CORS للصورة، وتحديد مخاطر Relay/DO. لا يمكنني اعتبارها مشاكل مؤكدة دون مراجعة شاملة لكل مسار وتهيئة النشر الفعلية.
- `wrangler.jsonc` يتضمن أسماء قواعد/معرفات وnamespace IDs (ليست بحد ذاتها أسرارًا)، لكن نشره يتطلب مراجعة المالك. لا يظهر ملف `.env` في الأرشيف ولا أُظهر أي قيمة محتملة عثر عليها في fixture.

## 7. قائمة الأخطاء والمخاطر المفتوحة

1. **P0/حاجز تسليم التشغيل:** Node أقل من المطلوب، ولا `node_modules`؛ الاختبارات والبناء لا يبدأان. (مؤكد من الأوامر).
2. **P1/OCGCore غير قابل للتحقق:** bundle المولدة ومصادر البيانات الغائبة تمنع اختبار المبارزات ومصفوفة آثار البطاقات؛ أخطاء الإسقاط/التزامن المحتملة لا تزال مفتوحة بحسب Phase47.
3. **P1/بيانات مصدر غير متاحة:** README يصرح أن raw `game-data/` و`.recovery/` وملفات CSV/XLSX غير مدرجة؛ لا يمكن إعادة بناء الكتالوج أو `verify:original`/coverage كاملة.
4. **P1/حالة Worker/D1 غير معروفة:** لا Wrangler CLI/بيئة حية أو إثبات migrations؛ يلزم التأكد من تطبيق migration `0001_match_stats.sql` على قاعدة الهدف الفعلية، وليس preview فقط.
5. **P1/اختبارات متعددة اللاعبين غير حية:** لا اتصال WebRTC/Nostr/TURN ولا فحص NAT/قطع الشبكة/عودة foreground على هاتف حقيقي.
6. **P1/اعتمادية تطوير:** النسخة المرفقة غير Git repo؛ يتعذر تعيين تغييرات المرحلة/التاريخ أو التحقق من diff نظيف.
7. **P2/ميزة مفقودة:** استعادة نفس مباراة OCGCore بعد قطع peer غير مدعومة حسب السجل السابق.
8. **P2/عرض:** `DECK_TOP` المكشوف لا يظهر في الواجهة بحسب Phase47؛ يلزم قرار UI/privacy قبل تطويره.
9. **P2/نزاهة النتائج:** إحصاءات اللعب P2P/تقارير اللاعبين ليست تحققًا من سير المبارزة؛ لا تستخدم كترتيب تنافسي موثوق دون تصميم server authority.
10. **P2/خدمات خارجية:** اعتماد الصور/الخطوط/GIFs على أطراف خارجية يضيف مخاطر إتاحة/خصوصية/ترخيص/حجب، ولم تختبر fallback لكل خدمة.
11. **P2/الأسرار:** لا ملفات بيئة واضحة، لكن مسح الأنماط ليس secret scanner شاملًا؛ ينبغي تنفيذ secret scanning موثوق على repo قبل النشر. ZIP التسليم يستبعد الأنواع الواضحة فقط.
12. **P3/تغطية/صيانة:** ملفات التغطية وتقارير التدقيق موجودة لكن freshness وعلاقة كل تقرير برقم commit غير معروفة، بسبب غياب `.git`.

## 8. متطلبات البيئة وإجراءات التشغيل والبناء

من `README.md` و`package.json`: Node.js `24.x`، Git، اتصال إنترنت؛ لا يلزم database محلي للمبارزة المحلية. التثبيت المتوقع `npm install` (أو الأفضل للتكرارية `npm ci` بعد تثبيت Node 24)، ثم `npm run dev`. أول تشغيل dev/build يجلب revisions مثبتة من CardScripts وBabelCDB عبر `scripts/prepare-ocgcore.mjs` ويبني bundle؛ `npm run build` ينتج `dist/`، و`npm run preview` للمعاينة. `npm run test:unit` للاختبارات التي لا تحتاج bundle، و`npm run test:integration` يحضّر OCGCore أولًا. النشر الثابت وحده لا يوفر Worker endpoints.

خدمات الإنتاج الاختيارية تحتاج Cloudflare Worker وD1 وDurable Object والـrate-limit bindings، إعداد Discord OAuth وredirect URI، secrets الخاصة بالجلسة وDiscord وTURN وwebhook، مسارات `/relay`, `/turn`, `/auth/*`, `/api/*` على نفس الأصل، وتنفيذ migrations على DB الصحيحة. لا توجد هذه المتطلبات/الأسرار ضمن ZIP ولا يجوز وضعها فيه.

## 9. الملفات المهمة والملفات الحديثة

**أهم ملفات نقطة البداية والتكوين:** `package.json`, `package-lock.json`, `README.md`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `scripts/build.mjs`, `scripts/prepare-ocgcore.mjs`, `wrangler.jsonc`, `wrangler.preview-migrations.jsonc`.

**نطاقات المصدر:** `src/app/`, `src/scenes/`, `src/ui/`, `src/engine/`, `src/ocgcore/`, `src/multiplayer/`, `src/data/`, `src/i18n/`.

**الخلفية:** `worker/index.js`, `worker/accounts.js`, `worker/discord.js`, `worker/relay.js`, `worker/schema.sql`, `worker/migrations/0001_match_stats.sql`.

**الاختبارات والوثائق:** 52 ملفًا تحت `tests/` (بما فيها helpers/fuzz)، `docs/MULTIPLAYER.md`, `docs/EFFECTS.md`, `PROJECT_*`, `AUDIT_MASTER_FINDINGS.md`, وسجلات `AUDIT_PHASE*` حتى 47.

**أحدث أثر يمكن إثباته داخل الأرشيف:** `AUDIT_PHASE47.md` أحدث سجل مرحلة مُرقّم ظاهر ويصف إسقاط رسائل OCGCore؛ `PROJECT_REPAIR_LOG.md` و`CHANGELOG.md` مصادر إضافية. لا يمكن وصف الملفات بأنها «معدلة مؤخرًا» بحسب وقت تعديل نظام الملفات لأن ZIP لا يحفظ تاريخ Git/commit ولا جرى الوثوق بأوقات الأرشيف باعتبارها تاريخ تطوير. لا يوجد `.git`، لذا لا يمكن استخراج commits أو قائمة تعديلات دقيقة.

## 10. الملفات/الموارد التي تعذر الوصول إليها

لا توجد ملفات في الأرشيف تعذر فكها أو الوصول إليها ضمن جرد الأرشيف. لكن الموارد **غير المدرجة أصلًا** والتي تمنع التحقق هي:

- `node_modules/` (اعتماديات runtime/dev)؛
- `assets/ocgcore/duel.json.gz` وأي bundle مولدة لـOCGCore؛
- `game-data/` وقواعد البيانات/ملفات المصادر الخام التي يذكرها README؛
- `.recovery/` وbaseline المطلوب لـ`npm run verify:original`؛
- `.git/` وسجل commits/patches؛
- بيانات/حساب Cloudflare الفعلية، D1، secrets، OAuth app credentials، TURN keys، Discord webhook، وأي خدمات خارجية؛
- متصفح جهاز/Android، relay حي، peer WebRTC حي، ومضيف الإنتاج.

لذلك الإجابة الدقيقة: **تمكنّت من الوصول إلى كامل قائمة ملفات الأرشيف واستخراجها وجرد كل المجلدات، لكن لم أتمكن من فحص المشروع بالكامل بمعنى التحقق التنفيذي الشامل لكل ملف/خدمة أو اختبار جميع مسارات التشغيل الحية.** لم تُمنع قراءة أي مسار داخل الأرشيف؛ الذي تعذر هو الموارد غير المشمولة والاختبار التشغيلي الكامل.

## 11. خطة العمل المرتبة

1. استرجاع repo Git الكامل من المالك، تثبيت الفرع/commit المقصود، ومقارنة الأرشيف معه؛ الحصول على `game-data/` و`.recovery/` وملفات raw المرخصة من المصدر الداخلي دون تضمين أسرار.
2. بيئة نظيفة بـNode 24.x و`npm ci`، ثم `npm test`, `npm run check`, typecheck/build؛ احفظ سجل الخرج والإصدارات. لا تبدأ إصلاحات قبل توثيق baseline فاشل/ناجح.
3. توليد OCGCore bundle من revisions المقفلة، تشغيل `test:integration` و`test:ocgcore` وfuzz/corpus، ثم اختبار مباريات حقيقية عبر WASM/Lua وقارن حالة المحرك مع adapter بعد كل انتقال.
4. مراجعة أمنية مخصصة لكل worker route: OAuth/state/session/cookie، التفويض للـmatch/report/team، rate limiting، validation/size/timeouts، privacy/logging، headers وCSP/CSRF؛ تشغيل فحوص dependency/license/secret scan مع حجب نتائج الأسرار.
5. تحقق Preview منفصل: Wrangler validation ومهاجرات D1 على قاعدة preview، اختبار Worker/Durable Object/limits؛ لا تطبق migration أو تنشر على production دون مراجعة واعتماد المالك.
6. اختبارات تكامل شبكات حقيقية: Nostr relay وWebRTC/TURN، انقطاع/إعادة اتصال/خلفية هاتف، watch host/replay وسلامة sequence؛ لا تعتبر mock/harness بديلًا.
7. E2E متصفح على desktop/mobile يشمل onboarding، deck، كل أنماط المبارزة، اللغة/RTL، فشل الشبكة، التخزين المحلي، OAuth والـleaderboard في بيئة preview.
8. حسم المخاطر الوظيفية: استراتيجية reconnect للمباراة (أو توثيق عدم دعمها)، حماية نزاهة الإحصاءات ضمن وصف casual، وقرار خصوصية وعرض `DECK_TOP`.
9. مراجعة الأسرار وحقوق الأصول ومصادر صور/خطوط/GIFs، تحديث docs/feature matrix وتوليد تقرير handoff جديد مربوط بـcommit ونتائج CI.

## 12. مراجع أساسية داخل المشروع

- `package.json:1-39` — scripts، الإصدارات، dependencies، Node 24.x.
- `README.md` — نطاق المنتج، المتطلبات، التشغيل، البيانات الغائبة، التكاملات ومحدوديات اللعب.
- `scripts/build.mjs` و`scripts/prepare-ocgcore.mjs` — مسار بناء/توليد البيانات.
- `src/ocgcore/duel.ts` — adapter والحالة المرسومة (تقرير المرحلة 47 يحدد العمل حول shuffle/swap/snapshot).
- `src/multiplayer/client.ts`, `lobby.ts`, `spectate.ts`, `protocol.ts` — اتصالات وبروتوكول P2P/Nostr.
- `worker/index.js:21-70` — المسارات العامة/relay/TURN وrate limiting؛ `worker/accounts.js:45,176-232` — cookie/OAuth وكتابات الحسابات؛ `worker/relay.js` — Durable Object relay.
- `wrangler.jsonc` — binding/config deployment (لا يثبت إعداد الحساب الفعلي).
- `worker/schema.sql`, `worker/migrations/0001_match_stats.sql` — schema وترحيل الإحصاءات.
- `tests/` — 52 ملفًا مفهرسًا، منها وحدات ومجموعة `tests/integration/`؛ لم تبدأ suite الرسمية بسبب غياب `tsx`.
- `AUDIT_PHASE47.md` — نتائج harness المرفقة والقيود المرحلية، بما فيها P2-13 ومخاطر OCGCore الحقيقية.

---

**قرار التسليم:** التقرير جاهز للمراجعة، لكن لا ينبغي اعتبار المنتج «متحققًا بالكامل» أو البدء بإصلاح اعتمادًا على نجاح الاختبارات قبل تأسيس baseline runnable على Node 24 واسترجاع البيانات المفقودة. لا توجد ادعاءات `INTEGRATION_VERIFIED` أو `E2E_VERIFIED` في هذا التقرير.

# Integration & Path Audit — YGO Duel Origins

**تاريخ آخر تحديث:** 2026-11-21
**الأساس:** تحليل AST للمسارات النسبية، فحص بنية المشروع، ومراجعة مصدر؛ ليس اختبار نشر أو متصفح حي.

## 1. نتيجة المسارات والاستيرادات

| الفحص | النتيجة | الحد |
|---|---|---|
| ملفات TypeScript/TSX | 201 ملف عُولجت عبر TypeScript parser؛ 0 syntax diagnostics | لا يثبت صحة الأنواع أو resolution لحزم runtime |
| JavaScript/MJS | `node --check` على 8/8 ملفات | لا يثبت endpoints منشورة |
| JSON | 14/14 ملفات تم تحليلها | لا يشمل صحة البيانات الدلالية لكل بطاقات |
| أهداف imports/exports النسبية النشطة | 156 هدفًا؛ 0 مسارات مفقودة | تم استبعاد import strings المولّدة كنصوص وأرشيف effects التي تقرؤها أدوات الاستيراد لا runtime |
| مسارات OCGCore | `assets/ocgcore` لا يحتوي ملفات | BLOCKED لغياب WASM/CDB/Lua/bundles |

ظهرت في مسح أولي نصوص imports داخل `scripts/import-ygo.ts` و`import-ygo-catalog.ts` تمثل قوالب ملفات ناتجة، وبعض `scripts/ygo/effects/*.ts` عبارة عن مقتطفات أرشيفية تقرؤها أداة استيراد؛ لا تُعد targets runtime مفقودة. فحص AST لمسارات الاستيراد النشطة في `src`, `worker`, `scripts` لم يكشف مسارًا نسبيًا غير موجود.

## 2. خريطة المكونات الفعلية

- **Entry/UI:** `index.html` و`src/main.ts` ثم إعداد Phaser والمشاهد `src/scenes/BootScene.ts` و`DuelScene.ts` وشاشات `src/app/screens/` (title/lobby/setup/duel/deck/watch/debug).
- **Legacy engine:** `src/engine/duel.ts` و`ai.ts` و`src/data/cards.ts`؛ له CARD_MAP وDeck simulation محلي.
- **OCGCore engine:** `src/ocgcore/runtime.ts` يحمل `ocgcore-wasm` وملف wasm URL ثم bundle/card/script readers؛ `session.ts` يدير جلسة Core وتهيئتها وإغلاقها؛ `duel.ts` يحلل رسائل Core ويُسقط الحالة وPrompts.
- **Data:** `src/data/decks.ts` يستخدم كتالوج OCG/Decks، أما `src/data/cards.ts` فمصدر بطاقات المحاكي القديم. التعديل الحالي يجعل حد التوافق بين الاثنين صريحًا في selftest فقط.
- **Multiplayer:** `src/multiplayer/lobby.ts` للغرف/الهوية ورسائل lobby؛ `lockstep.ts` للقرارات/التسلسل؛ `spectate.ts` لرسائل المشاهد؛ Trystero/Nostr هي حزم النقل/التوقيع المشار إليها في الحزم.
- **Worker:** `worker/index.js` route dispatcher؛ `accounts.js` OAuth/session/stat routes؛ `relay.js` و`GameRelay` Durable Object؛ `worker/schema.sql` و`worker/migrations/0001_match_stats.sql` مخطط D1 والهجرة.
- **I18n:** `src/i18n/locales/` يحتوي 8 قاموس لغة (ar,de,es,fr,id,it,pt-BR,ru) مع English fallback.

## 3. موارد التشغيل والاعتماديات

- `package.json` يحدد `engines.node = 24.x`، بينما كانت البيئة Node `v22.16.0` وnpm `10.9.2`؛ لا تطابق بيئة التشغيل المحلية مع المطلوب.
- `npm ci` لم يكتمل بسبب تعذر الوصول إلى `registry.npmjs.org`/DNS، و`npm ci --offline` انتهى بـ`ENOTCACHED` لحزمة غير موجودة في cache.
- `npm run prepare:ocgcore` يثبت revisions Git لمصادر CardScripts وBabelCDB وDistribution، لكن الجلب فشل عند GitHub DNS؛ لا assets حالية للمحرك.
- لا `node_modules` صالحة مكتملة. مجلد جزئي أنشأته محاولة npm لم يُضمّن في التسليم.
- `vite.config.ts`, `tsconfig.build.json`, `wrangler.jsonc` و`wrangler.preview-migrations.jsonc` موجودة. البناء يمر أولاً بتحضير أصول OCGCore ثم trimming وTypeScript وVite، لذا فشل التحضير يمنع إثبات bundle النهائية.

## 4. Worker وD1 integration

المخطط المحلي يحتوي users/reports/starts/matches ومؤشر/trigger لإحصاءات المستخدمين. اختبارات accounts وRoutes وGameRelay وturn اجتازت بواسطة harness محلي. تم التحقق من أن Worker source يربط Durable Object وD1 ومحددات معدل، لكن لا Cloudflare credentials ولا اختبار Remote Preview أو Production. لم يتم تطبيق migrations على قاعدة حية ولم يحصل نشر.

## 5. API/Auth/Network integration

| التكامل | الحالة | ملاحظات |
|---|---|---|
| HTTP Worker routes محليًا | PASS في الاختبارات المحددة | harness محلي، لا Worker منشور |
| D1 schema/migration/trigger | PASS محليًا في اختبارات accounts | لا Remote D1 |
| Discord OAuth | BLOCKED/NOT TESTED خارجيًا | اختبارات إعداد/مسارات محلية لا تتصل بمزود الهوية |
| Nostr event signature / Relay | BLOCKED | `nostr-tools` غير مثبت، ولا إرسال event حقيقي |
| Trystero/WebRTC P2P | NOT TESTED | لا عميلين متصفحين مستقلين |
| STUN/TURN | BLOCKED | لا credentials ولا اختبار ICE حقيقي |
| Replay/Spectator live | BLOCKED | لا مسار live كامل |
| Cloudflare production | NOT TESTED | غير مصرح ولا تم الاتصال به |

## 6. رسائل OCGCore والإسقاط

المسارات الفعلية موجودة في `src/ocgcore/duel.ts` وتشمل إعادة ترتيب piles/field وعمليات swap/reset/sync والرسائل التي يترجمها adapter. لكن لا توجد CDB أو Lua أو WASM أو Core session في هذه البيئة. لا يمكن اعتماد تحليل payload أو عدد bytes أو field sequence أو prompt zone أو UID preservation أمام OCGCore الحقيقي. اختبارات Projection السابقة الموثقة في السجل التاريخي ليست إعادة اختبار لهذه الجولة.

## 7. الملفات الحساسة/التهيئة

- إعداد Wrangler يربط Worker وD1 وDurable Object وRate Limit bindings؛ identifiers التشغيلية ليست إثبات مصادقة أو نشر.
- لم يتم تسريب قيم أسرار بيئة فعلية داخل التقارير؛ لم يتم الاتصال بخدمة إنتاجية.
- مفتاح KLIPY في واجهة المستخدم معرّف في المشروع كمفتاح عميل عام وليس secret خادم؛ ينبغي تقييد quota/domain في المزود.
- أصول البطاقة/الصوت/الخطوط ضمن `assets` تم فحص وجود شجرة الأصول، لكن لا يوجد اختبار browser network لمراقبة 404 أو MIME أو CORS.

## 8. الاستنتاج

لا مسار استيراد نسبي مفقود ظهر في التحليل الساكن. العائق الأساسي للتكامل ليس مسار import محليًا، بل غياب اعتماديات Node والحزمة وملفات OCGCore المولدة والاتصال اللازم لجلب مصادرها. يجب إعادة الاختبارات بعد استعادة هذه المتطلبات، وعدم تحويل فحوص المسارات الثابتة إلى ادعاء نجاح تشغيل متكامل.

## إضافة الجولة الثانية: Lockstep bit-mask validator

- أضيفت علاقة استيراد محلية: `src/multiplayer/lockstep.ts` → `src/multiplayer/bitSelection.ts`.
- يُستدعى `validUniqueBitSelection` في مساري `ANNOUNCE_ATTRIB` و`ANNOUNCE_RACE`، وتستخدم `validResponseFor` بواسطة Lockstep وSpectator؛ لذلك تشترك الجهتان في التحقق نفسه.
- اختبار helper المستقل اجتاز 4/4. أضيفت حالات Galaxy إلى `tests/integration/multiplayer.test.ts` لكن الاختبار لم يبدأ لغياب حزمة `ocgcore-wasm`، فلا توجد شهادة تكامل بعد.

## إضافة الجولة الثالثة — OCGCore projection scope

### مسار الاعتماد الجديد

`src/ocgcore/duel.ts` → `src/ocgcore/setShuffleScope.ts` → لا توجد تبعيات runtime خارجية.

الملف الجديد يقرأ حقول `from/to` المحددة في رسالة `SHUFFLE_SET_CARD` ويعيد نطاقاً محلياً من قوائم sequence. اختبارات الوحدة موجودة في `tests/engine/setShuffleScope.test.ts`. مسار الاستدعاء الفعلي هو `update(SHUFFLE_SET_CARD)` → `pendingSetShuffles` → `sync()` → `reorderFieldBySnapshot()`.

### التحقق من التكامل

- `createSetShuffleScope` يحدد الخانات لكل controller على حدة؛ و`mergeSetShuffleScopes` يحتفظ بنطاق الرسائل المتعددة ويجعل fallback شاملاً إذا ظهرت حمولة غير موثوقة.
- `sync()` يعالج نطاق MZONE/SZONE مرة لكل متحكم، لكنه لا يستدعي إعادة ترتيب المصفوفة لذلك المتحكم عندما تكون قائمة الخانات المتأثرة فارغة.
- `reorderFieldBySnapshot()` يحتفظ بالخانات خارج نطاق الرسالة كما هي؛ أما داخل النطاق، فيتطلب تطابقاً فريداً للـpasscode القديم والجديد قبل الاحتفاظ بالـUID.
- أضيفت حالة SZONE/Field Zone للتأكد من أن Field Zone تظل sequence 5 ولا يحدث تحريك اندكسي غير صحيح.
- اختبارات الإسقاط 40/40 اجتازت باستخدام OCGCore enum stub خارج المشروع؛ لذلك التحقق يثبت الكود المحلي للـadapter فقط ولا يثبت شكل الرسائل على WASM الحقيقي.

### الملفات والمسارات

- import نسبي `./setShuffleScope` يحل إلى ملف المصدر الجديد في شجرة العمل.
- لا يوجد تغيير في `package.json` أو `package-lock.json` أو alias/config أو build scripts بسبب هذا الإصلاح.
- ما زالت ملفات OCGCore التشغيلية (`duel.json.gz` وملفات WASM/CDB/Lua المولدة) غير موجودة؛ لا يمكن اختبار تحميل الموارد أو MIME أو Worker/browser initialization.
- `assets/portraits`, `assets/ui`, `assets/zone-icons`, `assets/gods`, `assets/flags` ما زالت ضمن تدقيق الوجود الساكن السابق؛ هذا لا يثبت تحميل الشبكة في متصفح.

### الحالة

مسار المصدر الجديد محلياً: PASS. اختبار helper/adapter: PASS ضمن حدود الاختبار. ربط adapter مع OCGCore runtime والرسالة الثنائية الفعلية: BLOCKED. تفاصيل أوامر الاختبار في `REGRESSION_TEST_REPORT.md`.

### إعادة مسح الاستيرادات في شجرة المصدر الحالية

استُخدم TypeScript module resolver وفق `tsconfig.build.json` على ملفات المصدر المشمولة: 135 ملف TS/TSX و430 تصريح استيراد/تصدير/استيراد ديناميكي. عند حصر الفحص على المسارات النسبية داخل المصدر، حُلّت **400/400** إحالة نسبية دون مسار مفقود. استُبعد CSS من resolver لأنه يُحمّل عبر Vite، أما الحزم الخارجية (Phaser/Trystero/Nostr/OCGCore/Sentry/fflate) فلم تُحل لأن `node_modules` غير مثبت؛ وهذا BLOCKED dependency resolution وليس مسارات نسبية مكسورة.


## إضافة الجولة الرابعة — Race label path / i18n

- مسار العرض: `OcgMessage.ANNOUNCE_RACE` → `decision()` في `src/ocgcore/choices.ts` → `ocgRaceParse()` → `ocgRaceName()` في `src/ocgcore/raceNames.ts` → `t(label)` → قاموس اللغة المحدد.
- أضيف استيراد نسبي واحد من `choices.ts` إلى `raceNames.ts`، ولا يعتمد helper على مكتبات خارجية.
- أضيفت مفاتيح الستة Race إلى `DYNAMIC_KEYS` في `src/i18n/dynamic.ts` وإلى القواميس الثمانية. فحص مستقل أثبت وجود 32/32 مفتاح Race في 8/8 ملفات لغة.
- لا يثبت هذا فحص Vite bundle أو تبديل اللغة في متصفح حي؛ البناء والمتصفح ما زالا BLOCKED/NOT TESTED.

## إضافة جرد رسائل OCGCore — الجولة الرابعة

- تمت مطابقة union `OcgMessage` في توثيق `ocgcore-wasm@0.1.6` مع فروع `decision()`, `OcgDuel.update()` و`session.advance()`.
- كل أنواع prompts التي تدعمها `decision()` لها فروع صريحة؛ prompt غير معروف يؤدي إلى Error واضح، لا تجاهل صامت.
- 18 نوع event موثق لا يظهر له مستهلك صريح في `src/`، وسُجلت كـ`NOT TESTED / UNCLASSIFIED` في `REMAINING_RISKS.md`. لا يُفترض أنها أخطاء قبل إثبات إرسالها في وضع اللعبة الحالي.
- يلزم تشغيل WASM الفعلي وتوليد كل نوع رسالة ومقارنة snapshot قبل/بعد لتحديد هل هي علامة داخلية أو حدث عرض أو تغيير حالة.

## إضافة الجولة الخامسة — Lobby presence capacity قبل rate allocation

- مسار المعالجة السابق: `Lobby.receive(presence)` → `allow(peer + ':presence')` (يكتب في `rate`) → التحقق من `MAX_PEERS`. عند امتلاء 1000 peer كانت الهويات المرفوضة تترك مفاتيح rate غير قابلة للتنظيف عبر `drop()`.
- المسار الحالي: `Lobby.receive(presence)` → `allowPresence()` في `src/multiplayer/lobbyPresence.ts` → يتحقق من `peers.has(peer) || peers.size < MAX_PEERS` قبل تحديث `rate`.
- يظل peer معروف قادرًا على تحديث presence عند امتلاء الصالة، وتظل مهلة 2 ثانية كما كانت.
- import نسبي جديد `./lobbyPresence`؛ فحص strict TypeScript للـhelper PASS واختبار helper 3/3 PASS. لا يتطلب helper اعتمادًا خارجياً.
- تكامل `Lobby` الكامل واختبار `nostr-tools` غير منفذين هنا بسبب missing dependencies؛ وNostr/WebRTC/Browser runtime ما زال NOT TESTED.

## إعادة فحص مستقلة للمسارات والتكامل — 2026-11-21

- فحصت الاستيرادات النسبية داخل `src` و`tests` بعد توسيع الامتدادات: 413 إحالة في 137 ملف مصدر، و191 إحالة في 57 ملف اختبار؛ unresolved=0 (604/604). هذا لا يثبت حل الحزم الخارجية لأن `node_modules` غير مثبت.
- كشف الفحص النصي الأوسع 23 مطابقة تشبه الاستيراد في مجلد scripts؛ جرى فرزها: 21 داخل ملفات `scripts/ygo/effects/*.ts` التي يقرأها `scripts/import-ygo.ts` عبر `fs.readFileSync` كنصوص للبحث عن أسماء effects، ولا تدخل `tsconfig` ولا تُستورد كوحدات runtime. والمطابقتان الباقيتان داخل template literals لتوليد `src/data/sourceCards.ts` و`src/data/ygoCatalog.ts`. لذلك لا تمثل هذه المطابقات الـ23 مسارات import فعلية مكسورة.
- أربعة imports نسبية في ملفات Worker حُلّت (4/4). 8 ملفات JavaScript/MJS من Worker وbuild/prepare/check scripts اجتازت `node --check`.
- أظهر فحص مراجع Boot/UI/portraits/SFX/fonts/icons أن 123/123 مساراً ثابتاً فريداً موجود على القرص. لم يجر تحميلها من متصفح أو التحقق من MIME/CORS/CDN.
- `assets/ocgcore` فارغ؛ لا WASM/CDB/Lua أو `data.json.gz` و`duel.json.gz`. `prepare:ocgcore` يتطلب GitHub fetch pinned sources وقد تعثر DNS؛ لذلك لا يمكن اختبار URLs أو حزمة النشر أو تحميل bundle.
- لا يوجد تغيير في aliases أو `package.json` أو `package-lock.json` خلال هذه الجولة. عقد lockfile v3 وبيانات root metadata متوافقة بنيوياً مع package.json.
- أداة `verify:original` موجودة لكن `.recovery/original` غير مشمول؛ فشل الأمر عند غياب `src/engine/types.ts` داخل مجلد الاستعادة. لم تُنشأ نسخة استعادة تخمينية.
- الأمن والخصوصية: لا توجد ملفات `.env`, `.pem`, `.key`, `.p12` أو SQLite ضمن مسح الامتدادات المحددة؛ هذا ليس secret scan شاملاً. لم يُرسل أي event إلى Nostr أو Cloudflare ولم يتم الاتصال بـProduction.


## تحديث الجولة السابعة — 2026-11-21

### Multiplayer build compatibility path

`npm run build` (وفق `scripts/build.mjs`) يشغّل `prepare-ocgcore.mjs` أولًا، الذي ينتج `assets/ocgcore/revision`، ثم `trim-ocgcore.ts` الذي ينتج `assets/ocgcore/duel.json.gz` و`assets/ocgcore/duel.revision`. `vite.config.ts` يحدد `publicDir: 'assets'`؛ لذا يكون مسار المستند النهائي `/ocgcore/duel.revision`. تم تغيير `src/multiplayer/client.ts` ليقرأ هذا الملف بدل `/ocgcore/revision`.

لتجنب إسقاط هوية inputs upstream أو حزمة WASM عند استخدام stamp المشتق، أصبح مولد v3 يضم `assets/ocgcore/revision` ضمن `fingerprintInputs`، ويضم `ocgcore-wasm` lock identity (`version` + `integrity`) ضمن fingerprint context، ويضم helper نفسه ضمن input. يرفض `ocgcoreRuntimeIdentity.mjs` غياب package record أو version/integrity. هذه سلسلة تدفق استنتاجها من إعداد build والمسارات؛ لم تُشغّل فعليًا لأن بيانات `assets/ocgcore` و`node_modules` غير موجودة.

### Response body deadline path

تم تتبع مستهلكات JSON التي تستخدم timeout: `/api/me`, `/api/team`, `/api/leaderboard`, `https://api.country.is/`, KLIPY وملف card text. أصبحت جميعها تمر عبر `fetchAndReadWithTimeout`, الذي لا يزيل Abort timer إلا بعد اكتمال consumer. الاستخدامات المتبقية لـ`fetchWithTimeout` محدودة بـ`HEAD` أو endpoints fire-and-forget التي لا تستهلك body، وطلب `/relay` الذي يستخدم `Date` header فقط. مسح call sites محفوظ في `audit-evidence/2026-11-21/remaining_fetch_consumers.log`.

### TURN path

يتلقى `PrivateRoom.create()` و`watchDuel()` `relayServers()`، ويُمرر `turnConfig` إلى Trystero عند توفر servers فقط. بعد التغيير، استجابة empty/error/timeout لا تبقى cache 12 ساعة؛ يتم retry بعد 60 ثانية، والنتيجة الصالحة cache 12 ساعة. Worker نفسه يبقى خدمة اختيارية؛ لا يوجد اختبار Remote أو ICE فعلي.

### Verification

المجموعة المركزة 27/27 PASS، strict helpers PASS، syntax 12/12 PASS. لا Browser build، لا generated assets ولا WebRTC integration؛ يجب إبقاء هذه الحالات BLOCKED.

إضافة إلى فحص المسارات السابق، أُجري AST scan بعد تغييرات الجولة السابعة على 199 ملفًا تحت `src` و`tests`: 597 استيرادًا/تصديرًا نسبيًا، دون مسار مفقود. مسح `scripts/` بصورة عمياء ينتج إشارات زائفة من `scripts/ygo/effects/*.ts` (21 specifier)؛ هذه الملفات يقرأها `scripts/import-ygo.ts` بواسطة `readFileSync` كنصوص بيانات لتحديد provenance ولا تُحمّل كوحدات runtime. لم يُعد تصميم أو حذف هذه data-source files.


## تحديث الجولة الثامنة — استرداد توليد الأصول عند تلف/غياب الناتج

تحليل شروط cache في `prepare-ocgcore.mjs` و`trim-ocgcore.ts` كشف عدم تماثل: الأول يطلب وجود output لكن لا يرفض صفر حجمه؛ الثاني يكتفي بمطابقة stamp حتى عند غياب `duel.json.gz`. أضيف `scripts/stampedOutput.mjs` ويستخدمه المساران؛ يتحقق من regular file + size > 0 + مطابقة stamp. عند نقص أحد الشروط يعاد التوليد.

اختبارات الملفات المؤقتة 5/5؛ فحص syntax للـMJS PASS، وTypeScript transpile لـtrim PASS. أُعيد فحص AST في `src` و`tests`: 199 ملفاً، 598 import/export نسبي، 0 missing. لم يمكن اختبار build وإعادة التوليد عبر أدوات المشروع الرسمية أو أصول فعلية بسبب Node/dependency/OCGCore blockers.

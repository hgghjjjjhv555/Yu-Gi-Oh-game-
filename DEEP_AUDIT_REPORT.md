# YGO Duel Origins — Deep Audit Report

**تاريخ آخر تحديث:** 2026-11-21
**النطاق الحالي:** الأرشيف الحالي المرفق بهذه الجولة، SHA256 `1ac73b3d4ac9e472360149972a4e261b40b4480e6af521fcaa0dd51eb844198e`؛ لا يدعي هذا السجل مطابقة Phase47 أو handoff تاريخي غير مطابق
**حالة التقرير:** تدقيق عميق مع إصلاح محدود مثبت جزئيًا؛ لا يمثل شهادة إطلاق أو خلو من العيوب.

## 1. الملخص التنفيذي

فُحص الأرشيف واستخراج نسخة مرجعية غير معدلة، ثم نُفذت مراجعة للمعمارية ومسارات الاستيراد والأصول والاختبارات والمناطق الحساسة في محرك المبارزة والـmultiplayer والـWorker. أُعيد إنتاج عيب في selftest الخاص بأهداف Ritual، ثم عُدّل فحص selftest ليقبل هدفًا نصيًا محددًا أو predicate حقيقيًا على بطاقة محرك، وأضيف اختبار انحدار. كما عُزلت محاكاة المحرك القديم عن Decks الخاصة بـOCGCore التي لا يدعمها Card Pool المحلي، مع إبقاء التحقق من Decks الأصلية كما هو.

**النتيجة الأساسية:** اجتازت اختبارات وحدات محلية مختارة، واختبارات البطاقات، و60 مباراة CPU في المحرك القديم، و50 مباراة Fuzz. لكن البيئة لا توفر Node 24 أو اعتماديات npm أو موارد OCGCore المولدة، ولا يوجد اتصال خارجي صالح لجلبها؛ لذلك تعذر تشغيل OCGCore/WASM/CDB/Lua الفعلي، واختبار التكامل الكامل والبناء الإنتاجي والمتصفح أو WebRTC الحقيقي.

لا يوجد دليل حالي كافٍ لإعلان سلامة OCGCore الحقيقي أو تطابق حالات الطرفين أو اكتمال الوظائف من طرف إلى طرف. لا يوجد P0 مثبت ضمن الأدلة التي أمكن جمعها، لكن توجد حواجز P1 غير مغلقة تتطلب بيئة التشغيل الصحيحة.

## 2. خط الأساس وسلامة المصدر

- الأرشيف الأصلي: `YGODuelOrigins-handoff-clean.zip`.
- SHA256 الأصلي: `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`.
- فحص `unzip -t`: PASS؛ 495 مدخلًا، بحجم غير مضغوط يقارب 119.2 MB.
- أُنشئ استخراج مرجعي غير معدل منفصل عن مجلد العمل، وحُفظت بصمات الملفات في `YGODuelOrigins-baseline.sha256` خارج شجرة المشروع أثناء التدقيق.
- لا يحتوي الأرشيف على `.git`؛ لا يوجد commit أو تاريخ Git يمكن استخدامه لمراجعة authorship أو استعادة تغييرات تاريخية. لذلك عومل الأرشيف المرفق وحده باعتباره خط الأساس القابل للإثبات.
- لا توجد `.recovery/original` في الحزمة، لذلك لم تنجح أداة `scripts/verify-original.mjs`. لم تُخترع نسخة Phase47 أو نسخة تاريخية غير متاحة.
- لا يتضمن التسليم النهائي `node_modules` أو مخلفات البناء المؤقتة.

## 3. خريطة الأنظمة ومسارات البيانات

| النظام | الدخول/المكونات الفعلية | تدفق البيانات ومصدر الحقيقة | نتيجة التدقيق الحالية |
|---|---|---|---|
| التطبيق والواجهة | `index.html`, `src/main.ts`, `src/scenes/*`, `src/app/screens/*`, Phaser/UI | تهيئة الواجهة → المشاهد والشاشات → واجهات المحرك والخدمات | بنية ومسارات ثابتة مفحوصة؛ لم يُشغّل Browser E2E |
| محرك المحاكاة القديم | `src/engine/duel.ts`, `src/engine/ai.ts`, `src/data/cards.ts` | تعريفات البطاقات المحلية → حالة Duel/CPU → نتائج selftest | اختبارات محلية ومباريات CPU/Fuzz اجتازت؛ لا يمثل قواعد OCGCore كاملة |
| OCGCore | `src/ocgcore/runtime.ts`, `session.ts`, `duel.ts`, `choices.ts`، وحزمة `ocgcore-wasm` | تحميل WASM وBundle/CDB/Lua → رسائل Core وPrompts → Projection ثم العرض | مسار المصدر تمت مراجعته؛ لا WASM أو CDB أو Lua أو gzip assets حاليًا؛ التشغيل الحقيقي BLOCKED |
| إسقاط المبارزة | `src/ocgcore/duel.ts` | رسائل Core → كائنات البطاقة/UID/المناطق → snapshot/واجهة Phaser | كود معالجة إعادة الترتيب وUID تمت مراجعته ساكنًا؛ لا إعادة اختبار على الرسائل الحقيقية |
| Decks/قاعدة البطاقات | `src/data/decks.ts`, `src/data/cards.ts`, `src/data/effects/*` | OCG catalog وCard Pool الخاص بالمحرك المحلي | Deck validation واختبارات البطاقات اجتازت محليًا؛ CDB الرسمية غير متاحة |
| Multiplayer/Lockstep | `src/multiplayer/lobby.ts`, `lockstep.ts`, `spectate.ts`, Trystero/Nostr | قرارات ومزامنة/رسائل موقعة → تحقق وهوية → نقل/مشاهد | مراجعة مصدرية؛ اختبارات بعض العقود محجوبة باعتماديات غائبة؛ لا عميلان حقيقيان أو WebRTC/TURN |
| Worker/D1/Relay | `worker/index.js`, `accounts.js`, `relay.js`, `schema.sql`, migrations | HTTP → تحقق وصلاحية/محدد معدل → Durable Object/D1 | اختبارات محلية لوحدات ومسارات Worker اجتازت؛ لا Cloudflare Remote/Production |
| الحساب والمصادقة | Discord OAuth/session في Worker | state/OAuth → جلسة HMAC موقعة وCookie | مراجعة مصدر واختبارات route محلية؛ لم يُتصل بمزود Discord |
| Replay/Spectator | مسارات replay/playback وNostr spectator | أحداث/سجل المبارزة → تحقق تسلسلي وهوية وتطبيق عرض | وحدات playback محددة اجتازت؛ تدفق live end-to-end BLOCKED |
| i18n | `src/i18n/locales/*.ts` | قاموس اللغة → fallback/متغيرات العرض وRTL/LTR | 8 قواميس محلية + English fallback؛ 19/20 اختبار i18n، والفشل لملف بطاقة OCG مفقود |
| الاختبارات والبناء | `tests/**`, `scripts/build.mjs`, Vite, TypeScript | npm scripts → prepare assets → TypeScript → Vite | الاختبارات الرسمية تتعطل قبل التنفيذ؛ الفحوص البديلة موضحة في التقرير |

## 4. إعادة التحقق من المشكلات المعروفة

### 4.1 TypeScript / lockstep

- لم يظهر تشخيص `bigint` إلى `number` المشار إليه في `src/multiplayer/lockstep.ts:156` ضمن المصدر الحالي؛ ذلك السطر تغيّر، والتنفيذ الحالي يستخدم فحوص safe-integer في تسلسل الرسائل مع مسار ترميز BigInt مستقل.
- هذا **ليس PASS للـtypecheck**: TypeScript العالمي 5.8.3 انتهى بـ576 تشخيصًا، أغلبها يبدأ من غياب تعريفات ووحدات الحزم الخارجية (`phaser`, `ocgcore-wasm`, `nostr-tools`, `trystero`, `@sentry/browser`, `fflate`) ويتبعه أخطاء implicit-any و`ImportMeta` مشتقة من فقد الأنواع.
- الخلاصة: خطأ bigint التاريخي **غير معاد إنتاجه في المصدر الحالي**؛ فحص الأنواع الكامل BLOCKED، ولا يصح إعلان خلو TypeScript.

### 4.2 Lobby Watch Identity / Privacy

- المصدر الحالي في `src/multiplayer/lobby.ts` يعيد الهوية فقط عند وجود تطابق وحيد، ويرفض التطابق الملتبس. توقيع رسالة المشاهد يتم دون نشر رسالة المشاهد علنًا.
- مسار `spectate.ts` يتحقق من host المتوقع والتوقيع والوسوم والنطاق والتحدي والمراجعة/التسلسل.
- اختبارات `lobby.test.ts` موجودة، لكن تعذر تشغيلها بسبب اعتماد `nostr-tools` غير المثبت. الحالة STATIC_REVIEWED / BLOCKED_RETEST، لا UNIT_VERIFIED في هذه الجولة.

### 4.3 Ritual selftest — تم إصلاحه واختباره بوحدة محلية

- أعيد إنتاج `bad ritual ygo_105784` في الفحص السابق على التعديل.
- البطاقة `Contract with the Abyss` تستخدم predicate لاختيار وحوش Ritual من DARK attribute، وليس اسم بطاقة واحدًا.
- أضيف `src/engine/selftestValidation.ts` لفحص الهدف النصي المحدد أو predicate على كائنات `Card` حقيقية، وأضيف `tests/engine/selftestValidation.test.ts` لحالات النجاح والرفض والبطاقة الفعلية.
- تشغيل اختبار الانحدار عبر محمّل TypeScript بديل: 2/2 PASS.
- تشغيل selftest للمحرك المحلي لـ60 مباراة: PASS. هذا لا يثبت OCGCore.

### 4.4 OCGCore — حالات Prompt الست

لم يبدأ OCGCore الفعلي في هذه البيئة، لذلك لم تتم إعادة إنتاج أو تصحيح أي من الحالات التالية على WASM/CDB/Lua حقيقية: Monster Reborn graveyard choice، Panther Warrior tribute/target، Pot of Greed + Trap، Card Trooper declared number، Second Continuous Trap activation، Big Eye deck-top sorting. الاختبارات الموجودة معتمدة على تجهيز OCGCore أو الحزمة، وهذا التجهيز فشل قبل التشغيل. تظل هذه الحالات BLOCKED ولا يجوز اعتماد أي توقع/تعديل من دون التقاط رسائل Core الحقيقية.

### 4.5 Integration / Lockstep / Replay

المجموعات الرسمية `test:integration` و`test:ocgcore` لم تتجاوز خطوة تجهيز OCGCore. لذلك لا توجد نتيجة جديدة صالحة لتسلسل CPU lockstep، Replay chunking، mirrored duel، spectator replay، أو الشبكة. يجب إعادة تشغيلها بعد استعادة الحزم والأصول في بيئة صحيحة.

### 4.6 أصول OCGCore

كان مجلد `assets/ocgcore` فارغًا (0 ملفات) وقت الفحص؛ لا `data.json.gz` أو `duel.json.gz` أو `cards.cdb` أو Lua scripts أو WASM محلية. فشل التحضير عند `git fetch` من `github.com` بسبب تعذر DNS. لا يمكن مقارنة أعداد البطاقات أو الـhashes التاريخية أو الـrevisions المرجعية للبيانات في غياب الملفات الحالية.

### 4.7 Worker / D1

اختبارات محلية منفصلة: accounts 19/19، account routes 4/4، GameRelay harness 12/12، turn routes 9/9. تغطي هذه اختبارات محلية/محاكاة بيئة Worker وليست Cloudflare Remote أو Production. لا اتصال إنتاجي أو تعديل قاعدة بيانات حية.

### 4.8 الشبكات والخدمات الخارجية

لا يوجد إثبات لجلسة WebRTC P2P مستقلة، ولا TURN credential حي، ولا Nostr event فعلي أو Relay بروتوكولي مصادق، ولا Discord OAuth خارجي، ولا تشغيل Worker عن بعد. الحالة BLOCKED أو NOT TESTED وفق التفاصيل في `REMAINING_RISKS.md`.

## 5. الإصلاحات الفعلية في هذه الجولة

1. **Ritual target validator:** إصلاح افتراض أن `ritual.name` نص دائمًا؛ يقبل الآن الاسم النصي أو دالة predicate على كائنات بطاقة محرك، دون تخفيض شرط `mtype === 'ritual'`.
2. **Legacy engine deck boundary:** تم التحقق من كل OCG premade Decks كما كان، لكن محاكاة `src/engine/duel.ts` تستخدم فقط Decks التي تحتوي كل IDs الخاصة بها في `CARD_MAP` الخاص بها. Decks غير المدعومة لا تُعاد كتابتها أو حذفها من المصدر؛ تُستبعد من محاكاة المحرك القديم ويظهر تحذير بالأسماء.
3. **Regression tests:** أضيفت حالتان لاختبار أهداف Ritual ودعم Deck ID. الاختبارات تتحقق من predicate `Contract with the Abyss`، والاسم المحدد، والرفض، وعدم تغيير Deck المصدر.

لم تُعدّل قواعد Yu-Gi-Oh!، أو رسائل OCGCore، أو CDB/Lua، أو Network protocol في هذه الجولة.

## 6. نتائج الاختبارات القابلة للإثبات

- 514/514 اختبار بطاقة: PASS عبر Node test runner ومحمّل TypeScript احتياطي.
- 2/2 اختبار `selftestValidation`: PASS.
- 60 مباراة CPU في المحرك القديم: PASS، 34 فوز P0 و26 فوز P1 و0 تعادل، متوسط 12.7 دور؛ لا تستخدم هذه النتيجة كشهادة OCGCore.
- 50 مباراة Fuzz للمحرك القديم: PASS، متوسط 14 دور، 243 بطاقة مختلفة حُلت تأثيراتها في المجموعة.
- مجموعات منفصلة مختارة للـWorker والـCPU والـEngine والـUI والـdeck validation والـtouch والـscene lifecycle: اجتازت المجموعات المنفذة كما يسجلها `PROJECT_TEST_RESULTS.md`.
- i18n: 19/20؛ الفشل الوحيد في إثراء نصوص البطاقات بسبب غياب `assets/ocgcore/duel.json.gz`، وليس فشل مفتاح ترجمة عادي.
- Static scan: 201 ملف TS/TSX دون أخطاء syntax؛ 8/8 ملفات JS/MJS نجحت `node --check`؛ 14/14 ملفات JSON تم تحليلها؛ 156 هدف استيراد نشط نسبيًا لم يظهر بينها مسار مفقود.

كل اختبارات TypeScript البديلة نُفذت بمحمّل خارجي يستخدم TypeScript العالمي؛ هذا يسمح بتشغيل ملفات الاختبار/المحرك المحلي لكنه لا يعوض `tsx` الرسمي أو `tsc` أو بناء Vite. راجع جدول جميع الأوامر في `PROJECT_TEST_RESULTS.md`.

## 7. الأمن والخصوصية

مراجعة مصدر محلية لمسارات الجلسة والـWorker والـLobby والـSpectator وحدود الرسائل؛ لم يثبت استغلال خارجي. يظهر في Worker تصميم Cookie جلسة HttpOnly/Secure/SameSite=Lax مع HMAC، وحدود حجم الطلبات وContent-Type وrate limits، لكن اختبارها هنا محلي فقط. مفتاح KLIPY المشار إليه في المشروع مصمم كمفتاح browser-public حسب الوثائق، وليس سر خادم؛ يبقى معرضًا لاستهلاك الحصة/الإساءة إذا لم تُضبط قيود المزود. لم تُجر اختبارات اختراق على خدمات خارجية.

## 8. الأداء والموارد والواجهة

اجتازت مجموعات محلية محددة لدورة حياة الحوار/المشهد واللمس والـtween والـfetch timeout والـLRU. لم تقاس ذاكرة/CPU في متصفح حقيقي أو زمن startup أو bundle size؛ ولا توجد رحلة Android أو ضغط على مباراة OCGCore طويلة. لذلك الأداء العام وتهريب الذاكرة في runtime الحقيقي غير معتمدين.

## 9. القيود والقرار

الحواجز الرئيسية: Node 24 غير متاح (البيئة Node 22.16.0/npm 10.9.2)، npm registry وGitHub غير قابلين للوصول بسبب DNS، لا أصول OCGCore جاهزة، لا `.git` أو `.recovery/original`، ولا متصفح/عميلان مستقلان/Cloudflare مصادق عليهما. لا يجوز اعتبار ذلك نجاحًا أو فشلًا سلوكيًا للمكونات المحجوبة.

**قرار التسليم:** تسليم ZIP وPatch قابل للتطبيق على خط الأساس المرفق، مع توثيق صريح بأن البناء الرسمي وOCGCore الحقيقي وE2E والشبكات الخارجية ما زالت BLOCKED أو NOT TESTED. لا يُنصح بإطلاق إنتاجي قبل إغلاق حواجز P1 في `REMAINING_RISKS.md`.

## 10. التحقق من حزمة التسليم

- أُنشئ أرشيف ZIP واحد بالجذر الأصلي `project/`، واجتاز `unzip -t` دون أخطاء.
- فُك الأرشيف في مسار تحقق منفصل؛ تطابقت بصمات جميع الملفات الـ457 مع شجرة التسليم، ولم تُضمّن `node_modules` أو ملفات البيئة/الأسرار أو سجلات الاختبار المؤقتة.
- شُغّل من النسخة المستخرجة اختبار الانحدار الجديد 2/2، كما اجتازت 6 مباريات selftest محلية.
- أُنشئ Patch ثنائي من استخراج الأرشيف الأصلي إلى التسليم النهائي. اجتاز `git apply --check` بلا تحذيرات، وطُبق على استخراج نظيف؛ تطابقت شجرة ملفات الناتج الـ457 مع شجرة التسليم النهائية.
- هذا يثبت قابلية Patch للتطبيق على الأرشيف المرفق نفسه، وليس على commit Git خارجي أو نسخة تاريخية غير متاحة.

## 11. جولة ثانية مستقلة — اكتشاف وإصلاح Lockstep Race mask

أعادت الجولة الثانية تشغيل اختباري Ritual، واختبرت selftest المحلي، وفحصت بصورة مستقلة عقد `ANNOUNCE_RACE`. ظهر عيب جديد: `lockstep.ts` كان يحد Race flags عند `0x7fffffff` ويستخدم Number bitwise، مع أن تعريف OCGCore 0.1.6 يعرض `GALAXY = 2147483648`. أدى ذلك إلى رفض اختيار Race صحيح ضمن القناع المتاح. تم نقل التحقق إلى `src/multiplayer/bitSelection.ts` ويستخدم BigInt بعد التحقق من نوع القناع والقيم وحدودها، مع الحفاظ على wire response.

الاختبارات المكتملة في الجولة الثانية: helper 4/4، selftest validator 2/2، selftest local 6/6 و60/60، وstrict TypeScript للـhelper. أضيفت assertions لحالة Galaxy إلى Multiplayer integration، لكن تشغيل ملف integration توقف قبل تنفيذ الحالات بسبب `ERR_MODULE_NOT_FOUND: ocgcore-wasm`. `npm test` الرسمي ما زال يفشل قبل بدء suite بسبب غياب `tsx`. لذلك الإصلاح `UNIT_VERIFIED` فقط، وتكامل Lockstep/Spectator/OCGCore لا يزال BLOCKED.

راجع `SECOND_ROUND_AUDIT.md` للتفاصيل، وحدود الإثبات، ومصدر تعريفات OCGCore، والاختبارات المحجوبة.

## 12. جولة الاستمرار الثالثة — نطاق SHUFFLE_SET_CARD وحماية هوية الجهة غير المتأثرة

**المعرّف:** `YGO-OCG-SHUFFLE-SCOPE-001` — **الأولوية:** P2 — **الحالة:** إصلاح منفذ، واختبارات adapter/helper ناجحة؛ توافق OCGCore الفعلي BLOCKED.

### المشكلة والسبب الجذري

كان `OcgDuel.update()` يتعامل مع `SHUFFLE_SET_CARD` على أنه إشارة عامة إلى موقع `MZONE` أو `SZONE`، ويؤجل مصالحة الموقع كاملاً لدى كلا المتحكمين. لكن صيغة الرسالة في واجهة `ocgcore-wasm` 0.1.6 تتضمن `cards[]` ولكل عنصر `from` و`to` من نوع `OcgLocPos`، أي أن الحمولة تحدد مواضع البطاقات المتأثرة. تجاهل هذه الحمولة كان قد يؤدي إلى إسقاط UID لبطاقات مقلوبة لدى المتحكم الآخر، حتى عندما لا تشير الرسالة إلى أي خانة لديه.

### الإصلاح

- إضافة `src/ocgcore/setShuffleScope.ts` لبناء نطاق مصالحة حسب `controller` و`location` و`sequence` من `from/to` فقط.
- تخزين النطاقات المعلقة في `Map` حسب موقع الحقل ودمج رسائل الخلط المتعددة قبل `sync()`.
- تغيير `reorderFieldBySnapshot()` ليحافظ على كائنات الخانات التي لا تقع ضمن النطاق المتأثر، بما فيها البطاقات المخفية؛ أما الخانات المتأثرة فلا يحتفظ بهويتها إلا عند تطابق passcode فريد في اللقطتين.
- الحمولة الفارغة أو غير المكتملة أو غير الصالحة أو التي لا تحدد أي خانة في الموقع المطلوب لا تؤدي إلى تضييق غير آمن؛ تعود إلى المصالحة الكاملة المحافظة.
- لا يُستخدم `from/to` لتحديد هوية بطاقة مخفية، ولا تُغيّر قواعد اللعب أو رسائل المحرك أو بروتوكول الشبكة.

### الأدلة والاختبارات

- `tests/engine/setShuffleScope.test.ts`: 4/4 PASS عبر Node test runner ومحمّل TypeScript احتياطي.
- `tests/engine/ocgcoreProjection.test.ts`: 40/40 PASS باستخدام وحدة `ocgcore-wasm` اختبارية مؤقتة خارج المشروع لتوفير enum values اللازمة للـadapter tests. شمل ذلك إعادة تشغيل حالات الإسقاط السابقة وحالة جديدة تثبت أن UID البطاقة المخفية لدى المتحكم غير المذكور في `from/to` يبقى محفوظاً. **هذه نتيجة اختبار adapter فقط وليست اختبار OCGCore/WASM.**
- TypeScript strict check للملف المستقل `src/ocgcore/setShuffleScope.ts`: PASS.
- فحص transpile syntax لملفات الإصلاح والاختبارات الأربعة: دون أخطاء syntax.
- الاختبار الفعلي المرتبط بحزمة `ocgcore-wasm` لم يبدأ في بيئة التسليم دون stub بسبب عدم تثبيت الحزمة؛ لذلك توافق الرسالة مع WASM الفعلي وإسقاط الحالة الحقيقية ما زالا BLOCKED.

## 13. نتائج إضافية للترابط والأنظمة

- مجموعات اختبارات مستقلة للـLockstep bit selection وselftest validation وWorker accounts/routes/GameRelay/TURN: 50/50 PASS عبر loader محلي. هذه اختبارات وحدات/مسارات محلية؛ لا تمثل اتصالاً بخدمات Cloudflare أو WebRTC/Relay حقيقي.
- اختبارات مفاتيح الترجمات والـplaceholders والـfallback للغات الثماني اجتازت 19 حالة. الحالة العشرون لم تتمكن من إكمال إثراء نص البطاقة لغياب `assets/ocgcore/duel.json.gz`؛ لا تُصنف كفشل في مفاتيح الترجمات.
- اختبارات JavaScript syntax لملفات Worker الأربعة المستهدفة (`worker/index.js`, `accounts.js`, `relay.js`, `discord.js`) اجتازت `node --check`.
- محاولة `npm test` الرسمية لم تصل إلى الاختبارات: `tsx: not found`. وفحص `tsc --project tsconfig.build.json --pretty false --noEmit` فشل بسبب 576 تشخيصاً، معظمها نتيجة غياب حزم المشروع وأنواعها؛ ظهر أيضاً عدم حل `ocgcore-wasm`. لا يجوز اعتبار الفحص الكامل للأنواع ناجحاً أو نسبة كل التشخيصات إلى عيب مصدر.

## 14. هوية خطوط الأساس وحدود المقارنة المطلوبة

لم تتوفر في مساحة العمل الأرشيفات المسماة `YGODuelOrigins-main-repair-phase47.zip` و`YGODuelOrigins-refined.zip` ولا ملف `YGODuelOrigins-refinement.patch`. الأرشيف المتاح `YGODuelOrigins-handoff-clean.zip` بصمته `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`، وهي لا تطابق بصمة Phase47 المرجعية التي قدمها المستخدم (`a7371e914d29ba57f64b37f72d56a76d3ad28422f4fdf5d2838df55f8bd6295b`). لذلك فإن أي Patch/ZIP مشتق في هذه الجولة يخص خط أساس handoff المتاح حصراً، ولا يدعي التوافق مع نسخة Phase47 غير المتاحة.

## 15. قرار الحالة بعد جولة الاستمرار

أُصلح عيب نطاق مصالحة `SHUFFLE_SET_CARD`، وتوجد أدلة unit/adapter قابلة للمراجعة. لكن شرط إثبات المشروع كاملاً غير متحقق: Node 24 والتبعيات الرسمية، أصول OCGCore، CDB/Lua/WASM، البناء الرسمي، اختبار المحرك الحقيقي، وبيئات Browser/WebRTC/Cloudflare غير متوفرة. حالة التسليم تبقى **غير معتمدة للإطلاق الإنتاجي** إلى حين إغلاق المخاطر ذات الأولوية العالية في `REMAINING_RISKS.md`.

### نتيجة مسح مسارات المصدر

أعاد TypeScript resolver فحص ملفات `tsconfig.build.json`: 135 ملف TS/TSX، و430 import/export/dynamic import. من بينها 400 مرجع نسبي؛ **400/400 محلولة** في شجرة المصدر الحالية (مرجع CSS محمّل عبر Vite خارج module resolver). بقية الإحالات تشمل حزم خارجية لم تُثبت، فلا تُصنف على أنها مسارات مشروع داخلية مكسورة.

## 15.1 جرد أنواع رسائل OCGCore للإصدار 0.1.6

قورنت قائمة `OcgMessage` المنشورة مع `decision()` و`OcgDuel.update()` و`session.advance()` في المصدر. هذه مطابقة ساكنة لعقد الإصدار المثبت في `package-lock.json`؛ لم تُلتقط كل الرسائل من WASM حي بسبب غياب الموارد.

| طبقة المعالجة | أنواع الرسائل/المسؤولية | الحكم |
|---|---|---|
| قرارات اللاعب `decision()` | `SELECT_IDLECMD`, `SELECT_BATTLECMD`, `SELECT_CHAIN`, `SELECT_CARD`, `SELECT_TRIBUTE`, `SELECT_UNSELECT_CARD`, `SELECT_POSITION`, `SELECT_EFFECTYN`, `SELECT_YESNO`, `SELECT_OPTION`, `SELECT_PLACE`, `SELECT_DISFIELD`, `SELECT_SUM`, `SELECT_COUNTER`, `SORT_CARD`, `SORT_CHAIN`, `ANNOUNCE_NUMBER`, `ANNOUNCE_ATTRIB`, `ANNOUNCE_RACE`, `ANNOUNCE_CARD`, `ROCK_PAPER_SCISSORS` | كل أنواع prompts المعرّفة في `decision()` لها فرع صريح؛ default يرمي خطأ Unsupported prompt بدل إسقاط prompt بصمت. STATIC_REVIEWED |
| إسقاط الحالة `OcgDuel.update()` | `FIELD_DISABLED`, `UPDATE_DATA`, `UPDATE_CARD`, `ADD_COUNTER`, `REMOVE_COUNTER`, `CARD_HINT`, `HINT`, `NEW_TURN`, `NEW_PHASE`, `DRAW`, `MOVE`, `POS_CHANGE`, `SET`, `SUMMONING`, `SPSUMMONING`, `FLIPSUMMONING`, `CARD_TARGET`, `CANCEL_TARGET`, `BECOME_TARGET`, `BE_CHAIN_TARGET`, `CHAINING`, `CHAIN_SOLVING`, `CHAIN_SOLVED`, `CHAIN_NEGATED`, `CHAIN_END`, `BATTLE`, `ATTACK_DISABLED`, `DAMAGE_STEP_END`, `ATTACK`, `EQUIP`, `LPUPDATE`, `DAMAGE`, `RECOVER`, `PAY_LPCOST`, `CONFIRM_CARDS`, `CONFIRM_DECKTOP`, `SHUFFLE_DECK`, `SHUFFLE_HAND`, `SHUFFLE_EXTRA`, `SHUFFLE_SET_CARD`, `SWAP`, `SWAP_GRAVE_DECK`, `REVERSE_DECK`, `DECK_TOP`, `RELOAD_FIELD`, `TOSS_COIN`, `TOSS_DICE` | لها فروع مباشرة أو معالجة موثقة كعلامات/مصالحة لاحقة؛ STATIC_REVIEWED، لا runtime proof |
| دورة الجلسة `session.advance()` | `RETRY`, `WIN`، وحالات `WAITING/END` من `duelProcess` | معالجة قبل/خارج `update()`؛ STATIC_REVIEWED |
| رسائل لا يظهر لها مستهلك صريح في `src/` | `REFRESH_DECK`, `CONFIRM_EXTRATOP`, `CHAINED`, `CHAIN_DISABLED`, `CARD_SELECTED`, `RANDOM_SELECTED`, `DAMAGE_STEP_START`, `MISSED_EFFECT`, `CREATE_RELATION`, `RELEASE_RELATION`, `HAND_RES`, `TAG_SWAP`, `AI_NAME`, `SHOW_HINT`, `PLAYER_HINT`, `MATCH_KILL`, `CUSTOM_MSG`, `REMOVE_CARDS` | **NOT TESTED / UNCLASSIFIED**: لم يثبت من المصدر وحده هل هي غير مستخدمة في MODE_GOAT أو علامات داخلية أو أحداث تحتاج عرضًا/تحديثًا. لا أزعم أنها أخطاء مؤكدة؛ يلزم التقاطها من Core الحقيقي وتحديد دلالتها قبل إضافة معالجات. |

تظل رسائل `UPDATE_DATA` و`UPDATE_CARD` و`BE_CHAIN_TARGET` و`REVERSE_DECK` و`DECK_TOP` و`RELOAD_FIELD` موثقة في الكود كعلامات لا يُستخرج منها state مستقل؛ بعض هذه الحالات يعقبها `sync()` من استعلام المحرك. هذا التصميم يحتاج إعادة تأكيد على الإصدار الثنائي الفعلي.

## 16. جولة الاستمرار الرابعة — تغطية أنواع OCG Race والترجمة

### الاكتشاف

- في `src/ocgcore/choices.ts` كانت قائمة أسماء `ANNOUNCE_RACE` تغطي 26 نوعًا فقط، بينما عقد `ocgcore-wasm@0.1.6` يعرّف 32 علم Race منفصلًا، حتى `GALAXY = 2147483648`. الأنواع الستة الأخيرة كانت تسقط إلى تمثيل رقمي بدل اسم مفهوم.
- مصدر المراجعة: تعريف `OcgRace` و`ocgRaceParse` في وثائق الإصدار 0.1.6. لم يُفترض أن هذا وحده يثبت ظهور كل نوع في كل Duel؛ الإصلاح يجعل واجهة الإعلان كاملة عندما يرسل المحرك أي علم معروف.

### الإصلاح

- إضافة `src/ocgcore/raceNames.ts` بخريطة صريحة لجميع 32 قيمة Race؛ القيم المستقبلية غير المعروفة تبقى مرئية كقيمة رقمية بدلاً من `undefined`.
- تعديل `src/ocgcore/choices.ts` لاستخدام الخريطة بدلاً من فهرسة الاسم عبر `Math.log2` وقائمة قصيرة.
- إضافة المفاتيح الستة الناقصة (`Cyborg`, `Magical Knight`, `High Dragon`, `Omega Psychic`, `Celestial Warrior`, `Galaxy`) إلى اللغات الثماني في `src/i18n/locales/` وإلى `RACES` في `src/i18n/dynamic.ts`.
- إضافة `tests/engine/raceNames.test.ts` لتغطية الأعلام الـ32 وقيمة غير معروفة.

### الأدلة والحدود

- تشغيل helper بعد ترجمة الملف بـTypeScript العالمي: 3/3 subtests PASS (545 assertions): 32 علمًا + fallback unknown + فحص الترجمات الثماني.
- فحص locale مستقل عبر `transpileModule` ثم تقييم قاموس كل ملف: 32/32 race keys موجودة وغير فارغة في 8/8 لغات.
- TypeScript syntax transpile لملفات choices/helper/dynamic/test: 4/4 دون diagnostics.
- هذا ليس تشغيلًا لاختبار `tests/i18n.test.ts` الرسمي ولا typecheck للمشروع كله؛ ذلك ما زال BLOCKED بسبب Node 24 والاعتماديات المفقودة.

## 16.1. تحقق حزمة التسليم السابقة للجولة الخامسة

- خط الأساس هو `YGODuelOrigins-handoff-clean.zip`، SHA256: `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`.
- إصدار ZIP السابق كان يحتوي 465 ملفاً قبل إضافة `lobbyPresence.ts` و`lobbyPresence.test.ts`.
- في ذلك الإصدار، أعيد تشغيل `raceNames.test.ts` و`setShuffleScope.test.ts` من النسخة المستخرجة: 7/7 PASS، مع strict TypeScript للملفين المساعدين.
- اختبارات OCGCore/WASM وNostr/WebRTC الحية لم تكن متاحة. تفاصيل التحقق الخاص بالإصدار التالي مثبتة في نهاية هذا التقرير بعد إتمام إعادة الحزم.
- لا يمكن إعادة نسبة Patch إلى Phase47: هذا الأرشيف المرجعي غير متاح، وبصمته المعلنة لا تطابق handoff. Patch يخص handoff المبين فقط.

## 17. جولة الاستمرار الخامسة — سقف الذاكرة لخريطة rate في حضور Lobby

**المعرّف:** `YGO-LOBBY-PRESENCE-RATE-001` — **الأولوية:** P2 — **الحالة:** FIXED / UNIT_VERIFIED.

### الخلل

في `Lobby.receive()` كان ترتيب معالجة `presence` هو: إنشاء/تحديث مفتاح `peer + ':presence'` في خريطة `rate`، ثم التحقق من `MAX_PEERS`. عند امتلاء `peers` (1000 هوية) كان كل ناشر يستطيع إنشاء هوية Nostr جديدة وإرسال `presence` صحيحة موقعة؛ يرفضها العميل بسبب السقف، لكنه يحتفظ بمفتاح rate الخاص بها. ولأن هذه الهويات لم تُضف إلى `peers`، لم يصل إليها مسار `drop()` الذي يحذف مفاتيح rate عند انتهاء المهلة. النتيجة المحتملة نمو غير محدود لخريطة `rate` في كل عميل يشاهد الصالة.

### الإصلاح

- إضافة helper مستقلة `src/multiplayer/lobbyPresence.ts` باسم `allowPresence()`.
- تنفذ helper فحص السعة قبل كتابة مفتاح per-peer داخل `rate`، وتسمح للهوية الموجودة مسبقًا بتحديث حضورها حتى عند بلوغ السقف، مع الإبقاء على مهلة 2000 ms.
- استخدام helper في `Lobby.receive()`، وإزالة الكتابة السابقة في rate قبل فحص السعة.
- لا يتغير حد اللاعبين أو تنسيق Nostr أو توقيع الأحداث أو قواعد الاتصال.

### التحقق

- `node --loader /tmp/ygo-ts-loader.mjs --test tests/engine/lobbyPresence.test.ts`: **3/3 PASS**؛ الحالات تغطي رفض هوية جديدة عند امتلاء الصالة دون إنشاء rate entry، السماح للهوية المعروفة عند السقف مع احترام rate limit، وقبول هوية جديدة عند وجود سعة.
- `tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/multiplayer/lobbyPresence.ts`: **PASS** للـhelper وحدها.
- `node --check` لملفات Worker الأربع: **4/4 PASS**؛ لم يتغير Worker.
- `tests/engine/lobby.test.ts` لم يُشغّل في هذه البيئة لأن `nostr-tools` و`tsx` غير مثبتين؛ لذلك لا ندعي إثبات تكامل helper مع Nostr relay حي أو اختبار ذاكرة متصفح end-to-end.

المخاطرة المحددة لخريطة `rate` أُغلقت على مستوى الكود المساعد واختباره. تبقى مخاطر Nostr/WebRTC/Browser الحية في أقسامها السابقة دون تغيير.

## 18. تحقق تسليم الجولة الخامسة

- الإصدار الحالي مشتق من `YGODuelOrigins-handoff-clean.zip` ذي SHA256 `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`، ولا يدعي التوافق مع Phase47 غير المتاحة.
- يتضمن ZIP الحالي **467 ملف مشروع** بعد إضافة `lobbyPresence.ts` و`lobbyPresence.test.ts` وتقارير الجولة الخامسة.
- `unzip -t` و`ZipFile.testzip()` اجتازا دون أخطاء، وتطابقت بصمات ملفات ZIP الـ467 مع شجرة المشروع.
- `git apply --check` والتطبيق الفعلي نجحا على استخراج نظيف من handoff؛ تطابقت ملفات الشجرة الناتجة **467/467** مع نسخة ZIP.
- بعد استخراج ZIP النهائي في مسار تحقق مستقل، اجتاز `lobbyPresence.test.ts` **3/3**، واجتاز `raceNames.test.ts` و`setShuffleScope.test.ts` معًا **7/7**؛ واجتاز strict TypeScript الملفات المساعدة الثلاثة `lobbyPresence.ts`, `raceNames.ts`, `setShuffleScope.ts`. كما اجتاز فحص صياغة `lobby.ts` مع TypeScript strip-types.
- ملفات SHA256 النهائية الخاصة بالأساس والـZIP والـPatch موجودة في `YGODuelOrigins-SHA256SUMS.txt` خارج الأرشيف لتجنب البصمة الذاتية.
- لا يتضمن الأرشيف `node_modules` أو ملفات `.env` أو `coverage/smoke.json`. الاختبارات الرسمية وOCGCore الحقيقي وNostr/WebRTC وBrowser E2E ما زالت BLOCKED/NOT TESTED كما هو موضح سابقًا.

## 19. جولة إعادة التدقيق المستقلة على الأرشيف المرفق — 2026-11-21

### خط الأساس والبيئة

- الأرشيف الذي أعيد فحصه هو `YGODuelOrigins-deep-audit.zip` كما ورد في المحادثة، SHA256: `1ac73b3d4ac9e472360149972a4e261b40b4480e6af521fcaa0dd51eb844198e`، واختبار ZIP integrity نجح قبل الاستخراج.
- عند المقارنة مع `YGODuelOrigins-handoff-clean.zip` المتاح فعلياً (SHA256: `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`): الأساس 450 ملفاً، والأرشيف الحالي 467 ملفاً؛ 17 ملفاً مضافاً، 21 معدلاً، ولا ملفات محذوفة. لم يتوفر Git metadata في الأرشيف، لذلك تمت المقارنة ببصمات الملفات لا بـ`git status`. Phase47/refined archives غير متاحة ولم تتم مقارنتها.
- البيئة الفعلية: Node `v22.16.0`، npm `10.9.2`، و`tsc` عالمي `5.8.3`. `package.json` يشترط Node `24.x`.
- `npm ci --no-audit --no-fund` لم يكتمل خلال حد التنفيذ وظهر تحذير EBADENGINE؛ كما أكد `npm ping` تعذر DNS `EAI_AGAIN registry.npmjs.org`. التشغيل offline تعذر بسبب حزمة غير مخزنة (`web-vitals@6.2.3`). `npm ls --depth=0` أظهر 12 اعتماداً مباشرة غير مثبتة. لا توجد `node_modules` صالحة للاستخدام. لم يتم اعتماد install scripts إضافية؛ lockfile يسجل `esbuild@0.23.1` و`esbuild@0.21.5` كحزم ذات install scripts.
- حقول الاعتماديات و`engines` في `package-lock.json` متطابقة مع `package.json` بعد المقارنة البنيوية (lockfile v3). لا يوجد تعديل على package أو lockfile.

### خريطة النظام التي أُعيد التحقق منها

| الطبقة | نقطة الدخول/مصدر الملفات | المسار الفعلي/الحالة |
|---|---|---|
| تهيئة التطبيق | `src/main.ts`, `src/app/*` | تهيئة التطبيق وواجهات HTML/DOM؛ لم يجر Browser E2E |
| Phaser والواجهة | `src/scenes/BootScene.ts`, `src/scenes/DuelScene.ts`, `src/ui/*` | مشاهد التحميل والمبارزة وعناصر العرض/اللمس؛ مراجعة مصدر واختبارات مساعدة فقط |
| المحاكي المحلي وCPU | `src/engine/*` | محرك TypeScript القديم، selftest وFuzz قابلان للتشغيل بمعزل عن OCGCore |
| OCGCore | `src/ocgcore/runtime.ts`, `session.ts`, `duel.ts`, `choices.ts` | تحميل WASM/CDB/Lua ورسائل المحرك؛ التشغيل الحقيقي BLOCKED لغياب الاعتمادية والموارد |
| بيانات البطاقات وDecks | `src/data/*`, `src/ocgcore/catalog.ts` | catalog/Deck/banlist/effects؛ تغطية Core الكاملة تعتمد على bundle غير متاح |
| Multiplayer | `src/multiplayer/lobby.ts`, `client.ts`, `lockstep.ts`, `spectate.ts` | Nostr presence/invites، Trystero peer session، lockstep/watch/replay؛ اختبار relay/peer حي NOT TESTED |
| Worker/الحسابات | `worker/index.js`, `accounts.js`, `discord.js`, `relay.js` | endpoints وDurable Object/Auth/Relay |
| قاعدة البيانات | `worker/schema.sql`, `worker/migrations/0001_match_stats.sql` | مخطط D1 وترحيل؛ اختبار محلي 44/44 عبر Node harness، لا Cloudflare remote |
| الترجمة | `src/i18n/*`, `src/i18n/locales/*.ts` | 8 قواميس ولغة fallback؛ اختبارات keys/labels محلية، عرض RTL الفعلي NOT TESTED |
| الأصول | `assets/*` و`assets/ocgcore/*` | 123/123 من مراجع موارد Boot/UI/portraits/sfx/fonts الموجودة؛ `assets/ocgcore` فارغ |
| البناء | `scripts/build.mjs`, `vite.config.ts`, `tsconfig.build.json` | build يبدأ بتحضير OCGCore؛ فشل prep يمنع الوصول إلى TypeScript/Vite |

### نتائج الاختبارات التي أعيد تشغيلها

| الفحص | النتيجة | حالة الإثبات |
|---|---:|---|
| `npm test` | لم يبدأ؛ `tsx: not found` (exit 127) | BLOCKED |
| `npm run check` | لم يبدأ؛ `tsx: not found` (exit 127) | BLOCKED |
| `npm run prepare:ocgcore` | فشل تنزيل CardScripts من GitHub بسبب DNS | BLOCKED |
| `npm run test:ocgcore` | توقف في `prepare:ocgcore` قبل الاختبارات | BLOCKED |
| `npm run test:integration` | توقف في `prepare:ocgcore` قبل الاختبارات | BLOCKED |
| `npm run build` | توقف داخل `scripts/build.mjs` عند `prepare:ocgcore`؛ لا نتيجة Vite build | BLOCKED |
| Engine/i18n/scene مع Node loader بديل | 198 PASS من 203؛ 5 تعذر تحميلها (4 imports خارجية وملف bundle مفقود) | UNIT_VERIFIED جزئياً؛ مشغل غير رسمي |
| `tests/cards/**/*.test.ts` | 514/514 PASS | UNIT_VERIFIED للمحاكي المحلي |
| Regression مركّز للإصلاحات | 16/16 PASS | UNIT_VERIFIED |
| Worker/accounts/routes/relay/turn محلي | 44/44 PASS | UNIT_VERIFIED؛ ليس D1/Cloudflare remote |
| `src/engine/selftest.ts` | 60 مبارزة محلية؛ 34/26/0؛ متوسط 12.7 دور | محاكي TypeScript فقط |
| `tests/fuzz.ts 300` | 300 مبارزة عشوائية؛ متوسط 15.3 دور؛ 818 بطاقة مختلفة نفذت آثارها | محاكي TypeScript فقط |
| Strict TS للـhelpers الخمسة | PASS | فحص معزول: `selftestValidation`, `bitSelection`, `lobbyPresence`, `raceNames`, `setShuffleScope` |
| Full project `tsc` | 576 diagnostic مع غياب 12 حزمة وأنواعها | ليس PASS؛ النتيجة غير قابلة للعزل في هذه البيئة |
| JS syntax checks | 8/8 | PASS للصياغة فقط |
| Static relative import scan | `src`: 413/413، `tests`: 191/191، بلا مسارات نسبية غير محلولة | PASS للمسارات النسبية داخل هذين الجذرين |
| Runtime UI resource existence | 123/123 | PASS لوجود الملفات فقط، لا لتحميل المتصفح |
| `npm run verify:original` | `.recovery/original/src/engine/types.ts` غير موجود | BLOCKED |

### حالات الوحدة الخمس التي لم تعمل في مشغل Node البديل

1. `tests/engine/choices.test.ts` — dependency `ocgcore-wasm` غير موجودة.
2. `tests/engine/lobby.test.ts` — `nostr-tools/pure` غير موجودة؛ لذلك اختبار watch identity/signing ليس مُعاد التشغيل.
3. `tests/engine/ocgcoreProjection.test.ts` — `ocgcore-wasm` غير موجودة.
4. `tests/engine/ocgcoreSession.test.ts` — `ocgcore-wasm` غير موجودة.
5. `tests/i18n.test.ts` — لا يوجد `assets/ocgcore/duel.json.gz`.

### إعادة حصر اختبارات OCGCore المعروفة من المصدر

الاختبارات الدقيقة في `tests/integration/ocgcore.test.ts` التي كانت معروفة من السجل السابق لم يمكن إعادة تشغيلها هذه الجولة لأن التحضير توقف قبل test runner:

- `the OCGCore board adapter accepts a Graveyard card choice for Monster Reborn` (line 33).
- `CPU resolves Panther Warrior tribute before selecting its attack target` (line 226).
- `CPU activates Pot of Greed from hand and sets its Trap` (line 280).
- `Card Trooper accepts every declared number` (line 298).
- `CPU does not activate a second copy of a Continuous Trap it already has face-up` (line 326).
- `CPU answers a deck-top sort (Big Eye) without OCGCore rejecting it` (line 460).

ومجموعة `tests/integration/cpu.test.ts` لم تبدأ أيضاً؛ تشمل حالات Future Fusion وCyber Jar وSinister Serpent وMask of the Accursed وToon World وExodia. لا نعيد تصنيف توقعات هذه الاختبارات ولا نغيّرها دون التقاط رسائل OCGCore الحقيقي.

### مراجعة الهوية والخصوصية والـLobby

- `Lobby.watchHost(code, name?)` تختار هوية المضيف فقط عندما يكون عدد المطابقات واحداً؛ تمرير الاسم يضيف محدداً، أما عدم تمريره مع مضيفين اثنين فيعيد `undefined`. التطابق الملتبس يفشل مغلقاً في المصدر.
- `signWatchMessage()` يوقّع event بهوية Lobby دون استدعاء `publish()`؛ اختبار `lobby.test.ts` الذي يثبت ذلك غير قابل للتشغيل لغياب `nostr-tools`. لم يُرسل أي event إلى relay خلال هذه الجولة.
- إصلاح `YGO-LOBBY-PRESENCE-RATE-001` حاضر في الأرشيف الحالي؛ اختبار helper الخاص به ضمن المجموعة 16/16. تكامل `Lobby` الكامل/Relay الحقيقي لا يزال BLOCKED.
- اختبارات Worker/D1/Relay الـ44 اجتازت محلياً، ولا تثبت Cloudflare D1 أو OAuth أو TURN منشوراً. لا يوجد استخدام لـwrangler remote أو Production.

### فحص المسارات والأصول والأمان

- حُلّت كل الاستيرادات النسبية التي عثر عليها الفحص داخل `src` و`tests` (604 إحالة). لا يشمل ذلك حل الاعتماديات الخارجية؛ npm install لم ينجح.
- رصد الفحص الأوسع نصوصاً شبيهة بالاستيراد في `scripts/ygo/effects/*.ts`؛ هذه الملفات تُقرأ كنص بواسطة `scripts/import-ygo.ts` لفحص أسماء البطاقات، ولا تدخل `tsconfig` ولا تُستورد كوحدات وقت التشغيل. كما أن بعض `import type` الظاهرة نصوص داخل templates لتوليد `src/data/*.ts`. لا تُصنف هذه المطابقات وحدها كمسارات Runtime مكسورة.
- 123 مسار مورد ثابتاً فريداً (ظهر البطاقة، موارد Boot/UI، الصور الشخصية، الأصوات، الخط، الأعلام وأصول الأنمي) فُحص وجودها؛ جميعها موجودة. أضيفت 9 أيقونات قائمة مضمنة في الشيفرة. لا يثبت ذلك CORS/MIME أو CDN أو طلب متصفح فعلي.
- لم تظهر ملفات `.env`, `.pem`, `.key`, `.p12` أو قواعد SQLite ضمن المسح المحدد في شجرة المشروع. لا يُعد هذا بديلاً عن secret scanner أو فحص كل تاريخ Git (غير موجود).

### TypeScript: تفسير نتيجة الفحص الكامل

أنتج `tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict --skipLibCheck --typeRoots /tmp/ygo-empty-types` عدد 576 تشخيصاً: TS2339 (407)، TS7006 (89)، TS2345 (36)، TS2307 (30)، TS7031 (10)، TS7053 (2)، TS18046 (1)، TS2503 (1). أغلبها يتبع فقدان أنواع Phaser/OCGCore/Nostr/Trystero/Sentry/fflate، ولا يجوز اعتمادها كقائمة أخطاء مصدر مستقلة قبل تثبيت الاعتماديات. ظهر أيضاً تشخيص `src/ocgcore/duel.ts:1000` عند استدعاء `selectedCpuEffect` بسبب فقد نوع `ocgcore-wasm` upstream؛ لم يُجر cast أو تعديل لسكات الخطأ. تشخيص Lockstep التاريخي `src/multiplayer/lockstep.ts:156:49` لم يظهر بهذا الموضع في هذا الفحص الجزئي، لكن عدم ظهوره مع غياب dependency types ليس دليلاً على نجاح typecheck كامل.

### النتيجة والتغيير في هذه الجولة

لم يُنفذ تعديل على ملفات المنتج أو قواعد اللعب في هذه الجولة؛ أُعيد الاختبار والمراجعة المستقلة، وأضيفت ملاحق التقارير وملفات الدليل الخام تحت `audit-evidence/2026-11-21/`. لذلك حالة إصلاحات المصدر السابقة لم ترتقِ إلى Integration/E2E بهذه الجولة. لا يوجد دليل E2E فعلي، ولا OCGCore/WASM حقيقي، ولا اتصال Nostr/WebRTC/TURN حي، ولا Remote D1/Discord OAuth، ولا قياس performance/heap من متصفح.

## 20. تحقق التسليم لهذه الجولة

- تم توليد Patch على أساس الأرشيف المرفق نفسه (SHA256 `1ac73b3d4ac9e472360149972a4e261b40b4480e6af521fcaa0dd51eb844198e`)، وليس على Phase47 أو handoff أقدم.
- بعد إضافة الأدلة الخام صراحةً رغم قاعدة `.gitignore` التي تستثني `*.log`، نجح `git apply --check` والتطبيق الفعلي على استخراج نظيف من الأرشيف الحالي؛ تطابقت شجرة Patch مع شجرة الإصدار **503/503 ملفاً**.
- يتكون الإصدار من ملفات الأرشيف السابقة (مع الحفاظ على `coverage/effects.json`) وملاحق التقارير و36 ملفاً جديداً في `audit-evidence/2026-11-21/`. لم تدخل `node_modules` أو `.git` أو ملفات `coverage/smoke.json` / `coverage/exercised.json` التي ولّدتها محاولات الاختبار أثناء هذه الجولة.
- الـPatch خاص بالتوثيق وملفات الأدلة لهذه الجولة؛ لم تتغير ملفات source/product في هذه الجولة. ملفات الإصلاحات البرمجية السابقة بقيت كما كانت في الأرشيف المرفق.
- اختُبر ZIP النهائي بـ`ZipFile.testzip()`، وأُعيد استخراجُه إلى مجلد تحقق مستقل، وأُعيد تشغيل مجموعة اختبارات مركزة منه. SHA256 للـZIP والـPatch في `YGODuelOrigins-SHA256SUMS.txt` خارج الأرشيف.

### استكمال قائمة أوامر الحزمة بعد التحقق من الأرشيف النهائي

جرّبت أيضاً `npm run coverage`, `npm run fuzz`, و`npm run fuzz:ocgcore` من النسخة المستخرجة النهائية؛ الثلاثة BLOCKED قبل بدء الاختبار لأن `tsx` غير موجود (exit 127). لا يعرّف `package.json` أي script باسم `lint`، لذا يصنف NOT APPLICABLE. أعدت تشغيل المجموعات المستقلة على النسخة المستخرجة: Regression 16/16، Worker 44/44، cards 514/514، strict helper typecheck PASS؛ مجموعة engine/i18n/scene لا تزال 198/203 بسبب 5 ملفات تعتمد على موارد/اعتماديات مفقودة. السجلات الخام موجودة في `audit-evidence/2026-11-21/`.


## الجولة السابعة — 2026-11-21: اكتشافات شبكية وتوافق الإصدارات

### نتائج مؤكدة من تتبع المصدر

1. **YGO-MP-TURN-RECOVERY-001 (P2):** عميل TURN كان يحتفظ باستجابة فارغة/فاشلة في cache بنفس مدة اعتمادات Cloudflare (12 ساعة)، وكان `fetchWithTimeout` ينهي المؤقت عند وصول headers مع أن `response.json()` قد يبقى معلقًا. نُقلت العملية إلى `src/multiplayer/turnServers.ts`، مع تحقق شكل ICE servers، دمج الطلبات المتزامنة، cache 12 ساعة للنتائج الصالحة و60 ثانية للنتائج الفارغة أو الفاشلة.
2. **YGO-MP-DUEL-FINGERPRINT-001 (P1):** المصافحة كانت تقارن `/ocgcore/revision`، بينما الملف الذي ينشئه `trim-ocgcore.ts` هو `/ocgcore/duel.revision` ويصف bundle النهائي. حدث اختلاف في مستوى البيانات المفحوصة: upstream revision لم يكن يلتقط تغييرات catalog/overrides/projection/text المضمنة في bundle النهائي. أُضيف `src/multiplayer/duelRevision.ts`، وتحوّل العميل إلى قراءة البصمة النهائية والتحقق من صيغة versioned SHA-256. كذلك عُدّل مولّد `duel.revision` ليضم ملف upstream `revision` وهوية `ocgcore-wasm` المقفلة من `package-lock.json` (version + integrity)؛ تنسيق البصمة الآن `3-<sha256>`.
3. **YGO-HTTP-BODY-DEADLINE-001 (P2):** عدة مستهلكات JSON كانت تنهي timeout عند headers ثم تنتظر body بلا حد. نُقلت قراءة أجسام `/api/me`, `/api/team`, `/api/leaderboard`, `api.country.is`, KLIPY وملفات card text إلى `fetchAndReadWithTimeout`. بقيت طلبات `HEAD` وطلبات الإشعار التي لا تقرأ جسمًا على `fetchWithTimeout`.

### الإصلاحات والاختبارات

- ملفات جديدة: `src/multiplayer/turnServers.ts`, `src/multiplayer/duelRevision.ts`, `scripts/ocgcoreRuntimeIdentity.mjs`, `tests/engine/turnServers.test.ts`, `tests/engine/duelRevision.test.ts`, `tests/engine/ocgcoreRuntimeIdentity.test.ts`.
- ملفات معدلة: `src/multiplayer/client.ts`, `src/multiplayer/account.ts`, `src/multiplayer/profile.ts`, `src/multiplayer/ui.ts`, `src/i18n/cards.ts`, `scripts/trim-ocgcore.ts`.
- اختبار الشبكة المركّز: 27/27 PASS باستخدام Node Type Stripping وloader احتياطي. `tsc --strict` للثلاثة helpers المستقلة PASS. تحليل syntax لـ12 ملفًا PASS.
- هذا لا يثبت أن `duel.revision` يُولّد ويُخدم عبر build فعلي؛ لم تتوفر dependencies أو OCGCore bundle ولا Node 24. كما لم يتوفر اختبار ICE/TURN أو browser peer حقيقي.

### حدود التغيير

لا يتغير wire protocol أو قواعد المبارزة أو منطق البطاقات. مصافحة multiplayer ما زالت تعتمد على `PROTOCOL` المنفصل لحماية تغييرات البروتوكول، بينما `duel.revision` يغطي bundle البيانات والكود الذي يؤثر في بطاقات/إسقاط OCGCore واللغات، upstream inputs، وهوية إصدار حزمة OCGCore WASM المقفلة. لا تدعي هذه الجولة أن البصمة تغطي كل سطر في الواجهة أو أن الاتصال الحقيقي قد اختُبر.


## الجولة الثامنة — 2026-11-21: منع تخطي بناء مخرجات OCGCore المفقودة

**المعرف:** `YGO-BUILD-STAMP-OUTPUT-001` — P2 — `FIXED / UNIT_VERIFIED`.

**المشكلة:** كان `scripts/trim-ocgcore.ts` يخرج مبكراً إذا تطابق نص `duel.revision` مع البصمة المتوقعة، من دون فحص `duel.json.gz`. إذا حذف ملف البيانات أو أصبح فارغاً وبقي stamp، اعتقد مسار build أن المخرجات محدثة وتخطى إنشاء الملف اللازم. في المقابل، `prepare-ocgcore.mjs` تحقق من وجود `data.json.gz` فقط ولم يرفض ملفاً صفري الحجم.

**الإصلاح:** helper مشترك `scripts/stampedOutput.mjs` يستخدم في prepare وtrim؛ يشترط تطابق stamp حرفياً ووجود output كملف عادي بحجم أكبر من صفر. عند الغياب أو الملف الفارغ أو stale stamp يعاد مسار التوليد بدلاً من الخروج المبكر. لم يتغير محتوى CDB أو Lua أو قواعد اللعب.

**الاختبار:** أضيف `tests/engine/stampedOutput.test.ts` بخمسة سيناريوهات على ملفات حقيقية ضمن مجلد مؤقت. مجموعة الشبكة والبناء المركزة بعد إعادة التشغيل أصبحت 32/32 PASS. `node --check` لملفي `stampedOutput.mjs` و`prepare-ocgcore.mjs` PASS؛ فحص transpile للملفات المعدلة/الجديدة 15/15 PASS؛ AST path audit 598/598 بلا missing.

**حدود الإثبات:** لم يمكن تشغيل `prepare-ocgcore.mjs` أو `trim-ocgcore.ts` على أصول حقيقية بسبب Node 22 بدلاً من 24، الاعتماديات غير المثبتة، وغياب `assets/ocgcore/data.json.gz` وموارد CDB/Lua. لذلك الحالة `UNIT_VERIFIED` فقط؛ لا ادعاء build أو OCGCore integration.


### سلامة النسخة والـPatch بعد الجولة الثامنة

- خط الأساس الدقيق هو شجرة الأرشيف المرفق ببصمة `1ac73b3d4ac9e472360149972a4e261b40b4480e6af521fcaa0dd51eb844198e`، وقد حُفظ استخراج نظيف قبل التعديل. لا توجد ملفات تم حذفها من هذه الشجرة.
- شجرة العمل النهائية تضم 523 ملفاً: 56 ملفاً مضافاً و17 ملفاً معدلاً مقارنةً بالأساس ذي 467 ملفاً، دون حذف.
- طُبّق Patch فعلياً على استخراج نظيف؛ طابقت manifest بصمات الملفات 523/523. تفاصيل ZIP وSHA256 تسجل بعد بناء حزمة التسليم.

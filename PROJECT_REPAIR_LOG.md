# YGO Duel Origins — Repair Log

**تاريخ آخر تحديث:** 2026-11-21
**مبدأ التنفيذ:** إصلاح محدود للعيوب التي دعمها المصدر أو الاختبارات. لم تتم إعادة كتابة الوحدات المركزية، ولم تُحذف التقارير التاريخية، ولم تُغيّر قواعد المبارزة عمدًا.

## 1. معالجة أخطاء حزمة بيانات OCGCore

**الملف:** `src/ocgcore/bundle.ts`
**السبب:** `tsconfig.build.json` يحدد `lib` إلى ES2020، بينما صيغة `Error` ذات الخيار `{ cause }` تحتاج تعريف ES2022.ErrorOptions.
**التعديل:** إنشاء Error برسالة واضحة، ثم إرفاق السبب الأصلي كخاصية `cause` باستخدام `Object.defineProperty`. يحافظ هذا على سلسلة السبب دون توسيع target/lib.
**الاختبار:** `tests/engine/bundleValidation.test.ts` أضيفت/عززت assertions التي تتحقق من `cause` عند JSON malformed وgzip تالف، مع استمرار اختبارات parsing/validation.
**الحد:** هذا يثبت سلوك parser بعينات JSON/gzip صغيرة، لا تحميل حزمة OCGCore الفعلية.

## 2. ضبط نوع اختيار مناطق الحقل

**الملفات:** `src/ocgcore/fieldPlacement.ts`, `src/ocgcore/duel.ts`
**السبب:** واجهة التحويل تتعامل مع كائنات OCGCore التي تتضمن `location`، وكان عقد النوع لا يصرح به؛ كما أن تحويل المناطق كان أوسع من المناطق التي تقبلها واجهة لوحة اللعبة.
**التعديل:** إضافة `location: number | string` إلى `FieldPlaceLike`، وإضافة `placementZoneOf` محلي يعيد فقط `PlacementZone` المناسبة للمناطق المرئية (MZONE/SZONE/Field Zone) أو `undefined` لغيرها. تم استخدامه في SELECT_PLACE وSELECT_DISFIELD.
**الاختبار:** مجموعة `fieldPlacement.test.ts` اجتازت؛ اختبار التكامل مع محرك OCGCore لم يتوفر.

## 3. تثبيت تضييق nullable في الاختيارات والمؤشرات

**الملفات:** `src/ocgcore/duel.ts`, `src/scenes/DuelScene.ts`
**السبب:** يجب عدم افتراض وجود اختيار معلّق أو pointer-start بعد فحص اختياري غير كافٍ.
**التعديل:** أخذ snapshot من `selectionHint` والتحقق من وجوده ومطابقة اللاعب قبل قراءة `id`؛ والتحقق صراحة من وجود `start` ومن مطابقة pointer id قبل استخدامه في مسار التفاعل.
**الاختبار:** التحليل النحوي وملفات الاختبارات المساعدة المتاحة اجتازت. لم يُثبت بناء Phaser/OCGCore الكامل بسبب عائق الاعتماديات.

## 4. استكمال القواميس الثمانية

**الملفات:**

- `src/i18n/locales/ar.ts`
- `src/i18n/locales/de.ts`
- `src/i18n/locales/es.ts`
- `src/i18n/locales/fr.ts`
- `src/i18n/locales/it.ts`
- `src/i18n/locales/pt-BR.ts`
- `src/i18n/locales/ru.ts`
- `src/i18n/locales/id.ts`

**السبب:** كشف اختبار القواميس تسع رسائل مستخدمة في المصدر لكنها غائبة عن هذه الملفات الثمانية، مع وجود مفتاح قديم لا يعود له استخدام في المصدر.
**التعديل:** إضافة ترجمة الرسائل التسع بكل لغة، وحذف المفتاح القديم. لم يتم تغيير نصوص البطاقات أو اختراع بيانات CDB.
**الاختبار:** فحوص اكتمال مفاتيح القواميس، وتطابق placeholders، وعدم وجود مفاتيح قديمة اجتازت. اختبار تغطية كل نصوص البطاقات بقي محجوبًا بغياب ملف `assets/ocgcore/duel.json.gz`.

## 5. المشكلات التي لم تُعدل عمدًا

- `DECK_TOP`: لم تتم إضافة رسم وجه أعلى المجموعة؛ لا تتوفر في هذه البيئة أدلة موثوقة كافية على قواعد كشف البطاقة حسب اللاعب/المنطقة/الخصوصية. التغيير التخَميني قد يكشف بطاقة مخفية أو يعرض هوية غير موثوقة. سجلت الحالة في `PROJECT_FINDINGS.md` كعنصر مفتوح.
- عدم دعم استئناف المبارزة: موثق في `docs/MULTIPLAYER.md` كحد منتج معلن، وليس خللًا بالنسبة للتدفق الحالي.
- عدم وجود anti-cheat خادمي تنافسي: موثق بوضوح كحد تصميم casual P2P.
- لم تُجر تغييرات على Worker حي أو D1 إنتاجي أو OAuth/Discord أو إعدادات Cloudflare.

## ملخص الملفات

**ملفات المصدر والاختبار المعدلة:** موضحة بحسب المسارات في أقسام الإصلاح 1–9؛ لا يعتمد هذا السجل على عدّ تاريخي قديم للملفات.
**ملفات توثيق جديدة:** `PROJECT_AUDIT.md`, `PROJECT_FEATURE_MATRIX.md`, `PROJECT_FINDINGS.md`, `PROJECT_REPAIR_LOG.md`, `PROJECT_TEST_RESULTS.md`.

لم تُحذف الملفات التاريخية أو تقارير المراحل السابقة.

## 6. منع ربط هويات البطاقات المتطابقة عشوائيًا أثناء إعادة الترتيب

**الملفات:** `src/ocgcore/duel.ts`, `tests/engine/ocgcoreProjection.test.ts`
**السبب الجذري:** كان `reorderPileByCodes` و`reorderFieldBySnapshot` يبحثان عن أول بطاقة تحمل الـPasscode نفسه. هذا يعرّف CardDef فقط ولا يميز النسخة الفيزيائية بين نسخ متطابقة؛ الاحتفاظ بالـUID بهذه الطريقة قد يربط علاقات Equip/Target أو Counters/حالة البطاقة بالنسخة الخطأ.
**الإصلاح:** أصبح الحفاظ على الهوية مشروطًا بأن يكون الـPasscode معروفًا وموجبًا وفريدًا في الحالة السابقة والـsnapshot الجديد معًا. النسخ المكررة أو المخفية/المجهولة تفقد UID السابق، ثم يُنشئ `sync()` كائنات إسقاط جديدة من snapshot المحرك. تم تطبيق السياسة على SHUFFLE_HAND وSHUFFLE_EXTRA وSHUFFLE_SET_CARD.
**الاختبارات:** `ocgcoreProjection.test.ts` اجتاز 39/39، بما يشمل نسخًا مكررة في اليد والحقل، الرموز المخفية، والحفاظ على UID للبطاقة ذات الرمز الفريد. الاختبار استُخدم مع enum-only adapter مؤقت لأن حزمة OCGCore الفعلية غير متاحة؛ لذلك لا يدعي تحقق تشغيل WASM أو CDB الأصلي. كما صُحح fixture قديم كان يرسل الرسالة إلى جانب غير الجانب الذي بُنيت فيه البطاقات.

## 7. رفض قرارات الخصم التي تصل أثناء اختيار محلي جارٍ

**الملفات:** `src/multiplayer/lockstep.ts`, `tests/integration/multiplayer.test.ts`
**السبب الجذري:** لم يكن Lockstep يسجل أن التسلسل الحالي مملوك لاختيار محلي غير منتهٍ؛ packet من الخصم للـseq الحالي أثناء انتظار واجهة الاختيار كان يمكن أن يُخزن في queue.
**الإصلاح:** إضافة `localDecision`، ضبطه طوال اختيار اللاعب المحلي وإرسال القرار، وفحصه مبكرًا داخل `receive()`. packet غير المنتظر لهذا الدور يسبب إيقافًا واضحًا بدل ترك رسالة stale في queue. أضيف اختبار regression إلى ملف Multiplayer integration.
**التحقق:** اختبار موجّه للفئة الحقيقية `Lockstep` اجتاز ثلاث حالات: وصول out-of-turn أثناء انتظار callback، packet out-of-turn كان مخزنًا قبل exchange، وتبادل mirrored طبيعي بين طرفين. الملف الكامل `tests/integration/multiplayer.test.ts` لم يُشغّل لأن `nostr-tools` وOCGCore وبقية الاعتماديات غير مثبتة؛ لا يعني نجاح الاختبار الموجه إثبات WebRTC/Nostr أو اتصال حقيقي.

## 8. نطاق التحقق بعد الإصلاحات

- `tests/engine/ocgcoreProjection.test.ts`: 39/39.
- `tests/engine/cpuPolicy.test.ts`: 13/13 (إعادة تشغيل تحقق، وليس 13 اختبارًا إضافيًا إلى إجمالي سابق).
- `tests/engine/fieldPlacement.test.ts`: 2/2 (إعادة تشغيل تحقق، وليس إضافة إلى إجمالي سابق).
- Lockstep focused harness: 3 سيناريوهات موجهة اجتازت؛ لا تُضاف إلى أعداد اختبارات `node:test` الرسمية.
- `node --check` لملفات Worker الثلاثة (`index.js`, `relay.js`, `accounts.js`) اجتاز.
- لم يتغير محرك المبارزة نفسه ولا قواعد OCG؛ التعديل يخص سياسة الثقة في هوية الإسقاط المحلية وتسلسل رسائل lockstep فقط.


## 9. تحصين استقبال أحداث Lobby وإغلاق النقل

**الملفات:** `src/multiplayer/lobby.ts`, `tests/engine/lobby.test.ts`

**السبب الجذري:** أحداث Nostr تصل من Relay خارجي غير موثوق. كان `receive()` يقرأ `event.content` ويمرر `event.tags` إلى `some()` قبل فحص نوع الحقول، كما كان التحقق من التوقيع يأتي بعد ذلك. كان ذلك يسمح لحدث مشوه (مثل `content: null` أو tag غير مصفوفة) بإلقاء استثناء داخل callback. كذلك كان `close()` يربط إغلاق `transport` بإنهاء Promise نشر `leave`؛ Promise المعلّق إلى ما لا نهاية كان يمنع إغلاق الاتصال.

**الإصلاح:** إضافة `isLobbyEvent()` للتحقق من بنية الحدث وhex id/pubkey/signature و`created_at` وkind ونوع/حجم content وعدد tags وأجزائها وأطوالها قبل قراءة أي حقل أو استدعاء `verifyEvent`. تم احتواء استثناءات `verifyEvent` ورفض JSON غير الكائني. أضيف مؤقت بدء واضح يُلغى عند الإغلاق، وأصبح إرسال `leave` best-effort مع إغلاق النقل بعد مهلة ثابتة لا تعتمد على نتيجة النشر.

**الاختبارات:** أضيفت حالات regression للأغلفة المشوهة والحدود القصوى، وحالة `publish()` لا تحل أبدًا. فحص TypeScript transpile للصياغة عبر ملفات `lobby.ts` والاختبار لا يظهر أخطاء. تعذر تشغيل `lobby.test.ts` لأن اعتماد `nostr-tools` غير مثبت؛ لا تُصنف هذه الاختبارات UNIT_VERIFIED إلى أن تُشغّل في بيئة الاعتماديات الرسمية.

**حدود التعديل:** لا يغير صيغة رسائل Lobby الصحيحة أو أسماء tags أو شروط الدعوات؛ يرفض فقط envelopes غير الصحيحة أو خارج حدود البروتوكول.

## 10. إصلاح Ritual selftest وفصل Decks بين المحركين (الجولة الرابعة)

**السبب الجذري الأول:** كان فحص Ritual يتعامل مع `op.name` باعتباره اسمًا نصيًا دائمًا. تعريف `Contract with the Abyss` يستخدم predicate يختار وحوش Ritual من DARK attribute. لذلك فشل selftest بـ`bad ritual ygo_105784` مع أن شكل العملية صحيح.

**الإصلاح:** أضيف `src/engine/selftestValidation.ts` وفيه `hasRitualMonsterTarget`؛ يفحص candidate Card بحيث يجب أن يكون Monster وRitual، ثم يطابق الاسم أو ينفذ predicate. في `selftest.ts` تُنشأ candidate cards عبر `Duel.mkCard` من تعريفات Ritual الحقيقية.

**السبب الجذري الثاني:** يتم التحقق من Decks OCG المستوردة في selftest ثم تمريرها أيضًا إلى المحرك المحلي القديم، رغم أن الأخير يملك `CARD_MAP` مستقلاً ولا يحتوي كل OCG-only IDs.

**الإصلاح:** جميع Decks تظل خاضعة للتحقق السابق، لكن محاكاة legacy Duel تستخدم فقط `legacyDecks` التي تحتوي IDs معروفة كلها داخل `CARD_MAP`. Decks غير المدعومة لا تُحذف أو تُعدل؛ تظهر في تحذير وتُترك لاختبارات OCGCore عندما تتوفر بيئته.

**الاختبارات:** `selftestValidation.test.ts` عدد 2/2 PASS باستخدام Node test runner ومحمّل TypeScript احتياطي؛ selftest المحلي 60 مباراة PASS (34/26/0، متوسط 12.7 دور). Fuzz محلي 50 مباراة PASS. هذه النتائج لا تعتبر اختبار OCGCore.

**الملفات:** `src/engine/selftest.ts`, `src/engine/selftestValidation.ts`, `tests/engine/selftestValidation.test.ts`.

**الحالة:** FIXED + UNIT_VERIFIED ضمن محرك TypeScript المحلي. `npm run check` الرسمي ما زال BLOCKED لأن `tsx` غير مثبت بسبب تعذر npm registry.

## 8. إصلاح قناع Race في Lockstep بعد اكتشاف الجولة الثانية

**المعرف:** `YGO-LOCKSTEP-RACE-001` — **الأولوية:** P1 — **الحالة:** UNIT_VERIFIED، تكامل Lockstep BLOCKED.

**الملفات:** `src/multiplayer/bitSelection.ts` (جديد)، `src/multiplayer/lockstep.ts`، `tests/engine/bitSelection.test.ts` (جديد)، `tests/integration/multiplayer.test.ts`.

**السبب الجذري:** استخدم مدقق `ANNOUNCE_RACE` حدًا أعلى `0x7fffffff` وعملية Number bitwise. واجهة OCGCore 0.1.6 تعرض Race `GALAXY = 2147483648`؛ وهذا يتجاوز الحد كما أن معاملات JavaScript bitwise تفسر القيم عبر 32-bit signed.

**الإصلاح:** نقل فحص البت المفرد والقناع إلى `validUniqueBitSelection` التي تعمل بـBigInt بعد التحقق من مدخلات number/bigint غير السالبة. استُخدمت في `ANNOUNCE_ATTRIB` (حد 64 كما كان) و`ANNOUNCE_RACE` (حد Number.MAX_SAFE_INTEGER مع اشتراط وجود البت داخل قناع المحرك). `validResponseFor` ما زالت مشتركة بين Lockstep وSpectator؛ لم يتغير wire protocol أو ترتيب رسائل OCGCore.

**التحقق:** `bitSelection.test.ts` 4/4 PASS؛ `selftestValidation.test.ts` 2/2 PASS؛ selftest محلي 6/6 و60/60 PASS؛ TypeScript strict للملف helper وحده PASS. أضيفت حالة Galaxy داخل `tests/integration/multiplayer.test.ts` لكنها لم تبدأ لأن `ocgcore-wasm` غير مثبت (`ERR_MODULE_NOT_FOUND`). لا يُدعى تكامل أو E2E للخلل.

## الجولة الخامسة — `YGO-LOBBY-PRESENCE-RATE-001`

- **الملفات:** جديد `src/multiplayer/lobbyPresence.ts`, `tests/engine/lobbyPresence.test.ts`; تعديل `src/multiplayer/lobby.ts`.
- **العطل:** قبول event `presence` كان يضيف مفتاح rate لكل pubkey قبل فحص حد peer؛ الـpubkeys الزائدة تترك مفاتيح orphan لا يحذفها `drop()`، فتتراكم الذاكرة محلياً في الصالة.
- **الإصلاح:** helper تفحص السعة قبل `rate.set()`، وتُبقي peer الموجود قابلاً للتحديث عند بلوغ السقف.
- **الاختبارات:** 3/3 helper tests PASS؛ strict TypeScript helper PASS؛ lobby integration/relay الحقيقي BLOCKED لغياب `nostr-tools`/`tsx`.

## الجولة السادسة — 2026-11-21: إعادة تدقيق واختبارات مستقلة دون تعديل مصدر

- تم فحص الأرشيف الحالي ببصمته `1ac73b3d4ac9e472360149972a4e261b40b4480e6af521fcaa0dd51eb844198e` ومقارنته بخط أساس handoff المتاح؛ 17 إضافة و21 تعديلاً و0 حذف.
- لم يُنفذ تعديل source أو تغيير لقواعد المبارزة؛ لم يظهر في الفحص الحالي سبب كافٍ لإضافة patch سلوكي دون تشغيل OCGCore الحقيقي.
- إعادة اختبارات: 514/514 cards، 16/16 regressions، 44/44 Worker local tests، selftest 60 duel، Fuzz 300 duel، و198/203 من مجموعة engine/i18n/scene (5 محجوبة بسبب deps/assets).
- Full test/check/build/OCGCore/integration لم تنجح في الوصول إلى runner بسبب Node 22 بدلاً من 24، وغياب الاعتماديات، وتعذر DNS لـregistry.npmjs.org وgithub.com.
- أضيفت سجلات خام مختارة إلى `audit-evidence/2026-11-21/`، مع تفصيل النتائج والقيود في التقارير التسعة المطلوبة.


## الجولة السابعة — 2026-11-21: مهلات JSON وTURN ومصالحة بصمة OCGCore

### YGO-MP-TURN-RECOVERY-001 (P2)
- **الجذر:** `client.ts` كان يثبت `relay` Promise لمدة 12 ساعة حتى عند `[]` أو HTTP failure. `fetchWithTimeout` يوقف المؤقت عند وصول response headers ولا يضمن قراءة JSON.
- **الإصلاح:** نقل التحميل إلى `src/multiplayer/turnServers.ts`. يتم تنظيف ICE server shape والبروتوكولات، coalescing للطلبات المتزامنة، cache للاعتمادات غير الفارغة 12 ساعة، وإعادة محاولة empty/failure بعد 60 ثانية. timeout واحد يغطي headers وbody.
- **اختبارات:** `tests/engine/turnServers.test.ts` يغطي cache والطلبات المتزامنة وretry والتعافي والـbody stall والـmalformed URLs. 6 حالات؛ المجموعة المركزة الجديدة 27/27.

### YGO-MP-DUEL-FINGERPRINT-001 (P1)
- **الجذر:** handshake كان يستخدم `/ocgcore/revision` الذي ينتجه `prepare-ocgcore.mjs`، وليس `duel.revision` الذي ينتجه `trim-ocgcore.ts` للـbundle الذي يحمله العميل.
- **الإصلاح الأول:** إضافة `src/multiplayer/duelRevision.ts` لطلب `/ocgcore/duel.revision` مع no-store، مهلة للـbody، وفشل مغلق عند غياب/فساد النص. ربط `client.ts` بمساعد البصمة.
- **تعزيز إضافي بعد مراجعة مستقلة:** `duel.revision` كان لا يضم صراحةً ملف `assets/ocgcore/revision` أو هوية `ocgcore-wasm` من lockfile. أضيف `scripts/ocgcoreRuntimeIdentity.mjs`؛ يرفض lockfile الناقص ويحوّل version + integrity إلى جزء من سياق fingerprint. يضم `trim-ocgcore.ts` ملف upstream revision ومصدر helper إلى hash inputs، وتغير format إلى `3-<sha256>`.
- **اختبارات:** `tests/engine/duelRevision.test.ts` (3 حالات) و`tests/engine/ocgcoreRuntimeIdentity.test.ts` (3 حالات). 6 حالات، إضافة إلى fetch timeout regression الموجودة. الـgenerator/build الفعلي لم يبدأ لغياب Node24 والاعتماديات/OCGCore assets، لذلك الحالة FIXED، وليست INTEGRATION_VERIFIED.

### YGO-HTTP-BODY-DEADLINE-001 (P2)
- **الجذر:** `fetchWithTimeout` ينهي المؤقت بعد headers؛ عديد من المستهلكات تنفذ `response.json()` بعده.
- **الإصلاح:** نقل `/api/me`, `/api/team`, `/api/leaderboard`, Country lookup, KLIPY GIF وcard text JSON إلى `fetchAndReadWithTimeout`. بقيت طلبات HEAD والإشعارات التي لا تقرأ body في مسارها الحالي.
- **اختبارات:** helper `fetchAndReadWithTimeout` يغطي timeout على body، وتؤكد اختبارات 6 fetch contract السابقة السلوك. أُعيد تحليل syntax لـ12 ملفًا؛ استدعاءات المستهلكات الفعلية لم تختبر مع backend/browser حي.

**ملفات جديدة:** `src/multiplayer/turnServers.ts`, `src/multiplayer/duelRevision.ts`, `scripts/ocgcoreRuntimeIdentity.mjs`, `tests/engine/turnServers.test.ts`, `tests/engine/duelRevision.test.ts`, `tests/engine/ocgcoreRuntimeIdentity.test.ts`.

**ملفات معدلة:** `src/multiplayer/client.ts`, `account.ts`, `profile.ts`, `ui.ts`, `src/i18n/cards.ts`, `scripts/trim-ocgcore.ts`. لا تعديل في قواعد المبارزة أو cards CDB أو Lua أو wire protocol أو Lockfile.


## الجولة الثامنة — صلاحية مخرجات بناء البيانات الموقعة

**المعرف:** `YGO-BUILD-STAMP-OUTPUT-001` — P2.

**السبب الجذري:** شرط التخطي المبكر في `trim-ocgcore.ts` كان يقارن `duel.revision` فقط ولا يتحقق من `duel.json.gz`. أما `prepare-ocgcore.mjs` فيتحقق من وجود `data.json.gz` مع stamp مطابق، لكنه لا يستبعد الملف الفارغ. يمكن أن تبقى بصمة صحيحة مع ناتج محذوف/فارغ، فيتخطى البناء خطوة كان يجب أن تعيد إنشاء الأصل.

**التغيير:** إضافة `scripts/stampedOutput.mjs:isStampedOutputUsable(outputPath, stampPath, expectedStamp)`، ويعيد true فقط عندما يكون الناتج regular file وحجمه أكبر من صفر وتطابق محتويات stamp التوقع حرفياً. استُخدم في `prepare-ocgcore.mjs` و`trim-ocgcore.ts`. لا يتغير أي ملف أصل أو بطاقة؛ التعديل يغير قرار cache skip فقط.

**Regression:** إضافة `tests/engine/stampedOutput.test.ts` (5 سيناريوهات: صالح، missing output، missing stamp، zero-byte output، stale stamp/directory، وempty expected stamp). مجموعة الجولة 32/32 PASS. سكربتا mjs اجتازا `node --check`؛ ملفات TypeScript/MJS المرتبطة اجتازت syntax transpile 15/15.

**الحالة:** FIXED / UNIT_VERIFIED. لا يمكن إغلاق تكامل build حتى تشغيل `prepare:ocgcore` وtrim على Node24 مع ملفات OCGCore الحقيقية.


## جلسة التنفيذ والتحقق — 2026-11-21

- **بيئة البناء — INTEGRATION_VERIFIED:** Node `v24.22.3`، npm `11.19.1`؛ DNS/HTTPS لـnpm وGitHub نجحا. `npm ci --no-audit --no-fund` أضاف 59 حزمة و`npm ls --depth=0` نجح. بقي تحذير npm بشأن postinstall غير المعتمد لـesbuild 0.23.1 و0.21.5؛ لم تُعتمد scripts عشوائياً، والحزمة `@esbuild/linux-arm64` تعمل والبناء اجتاز.
- **أصول OCGCore — INTEGRATION_VERIFIED للتحضير:** `npm run prepare:ocgcore` حمّل revisions المثبتة وأنتج CDB/Lua/locale bundle الحقيقي. الأعداد والبصمات في `PROJECT_TEST_RESULTS.md`.
- **اختبار Lobby — UNIT_VERIFIED:** `tests/engine/lobby.test.ts` ينتظر 2100ms قبل تحديث presence الثاني لمراعاة حد معدل الثانيتين. لم يتغير assertion fail-closed. `npm test`: 787/787.
- **الإنتاج — INTEGRATION_VERIFIED:** `npm run build` اجتاز TypeScript وVite (439 modules)، مع تحذير chunk أكبر من 500KB.
- **المحرك والتكامل:** `npm run test:ocgcore` فشل 8/19؛ `npm run test:integration` فشل 16/54. لا تعديلات على توقعات قواعد اللعبة أو البيانات لإخفاء ذلك.
- **حدود:** coverage النهائي حُجب بغياب `game-data/online-cards.json`؛ لا Git ولا `.recovery/original`. لم يتوفر تفويض Cloudflare/Discord أو Android أو عميلان مستقلان لاختبار ICE/TURN. لا patch موثوق دون خط أساس مطابق.


- **CPU على OCGCore الحقيقي — INTEGRATION_VERIFIED (مسار fuzz):** `npm run fuzz:ocgcore` أنهى 100/100 مباراة، متوسط 36.1 دوراً، وصفر مشاكل؛ seeds 100000–100099. هذه نتيجة مستقلة عن selftest المحاكي القديم. سجل التشغيل: `audit-evidence/2026-11-21/npm-fuzz-ocgcore-current.log`؛ لا يحتوي runner على transcript كامل لكل قرار إلا في وضع replay المخصص.


## متابعة جلسة التنفيذ — تثبيت بذور اختبارات OCGCore والتكامل (2026-11-21)

- **الدافع:** اختلفت أسماء إخفاقات `test:ocgcore` بين تشغيلات سابقة مع أن البيئة والأصول ثابتة. يستخدم `OcgDuel.run` `Math.random` عند غياب `DuelNetwork.seed`، وكانت fixtures المعنية لا تمرر seed.
- **التعديل المحدود:** أضيف seed ثابت `['20261121', '0', '0', '0']` إلى 15 استدعاءً في `tests/integration/ocgcore.test.ts` وإلى الاستدعاء الوحيد في `tests/integration/cpu.test.ts`. تمرير `exchange` للاختبارات يستدعي `answer()` مباشرة. لم يتغير `src/` أو منطق OCGCore أو CDB/Lua أو أي assertion أو قاعدة Yu-Gi-Oh!.
- **النتيجة:** `npm run test:ocgcore` تكرر 12/19 في تشغيلين متتالين مع الإخفاقات السبعة نفسها؛ `npm run test:integration` تكرر 38/54 في تشغيلين مع مجموعة الإخفاقات الست عشرة نفسها. تثبيت البذرة حسّن قابلية إعادة إنتاج هذه المجموعة فقط؛ لا يثبت أن كل مصادر العشوائية حُصرت ولا يحل الإخفاقات.
- **إعادة فحوص غير متأثرة:** `npm test` 787/787، `npm run check` 60/60 للمحاكي المحلي، `npm run fuzz -- 300` 300/300 للمحاكي المحلي، و`npm run build` اجتاز TypeScript/Vite مع تحذير chunks >500KB.
- **الحكم:** التغيير مساعد للتحقيق في الاختبارات، وليس إصلاحًا لخلل لعبة. لم تُخفّف التوقعات؛ محاور OCGCore والتكامل تبقى **FAIL / INVESTIGATING**. السجلات والبذور مذكورة في `PROJECT_TEST_RESULTS.md`.


## الإغلاق النهائي — 2026-11-21 (هذه الفقرة أحدث من سجلات الحالات السابقة)

- **DEF-01:** `canTrigger` يعيد التحقق من منطقة `eff.from` الحالية. Regression لـBurning Algae يختبر نقل المصدر من المقبرة قبل settle وبقاءه فيها.
- **DEF-02:** `resetFieldState` يحفظ `equipTo` كـUID في `data.eqTo` قبل المسح. Regression لـAmplifier/Jinzo يغطي مغادرة Equip وتنفيذ الأثر.
- **DEF-03:** `properly` لا تثبت لاستدعاءات Fusion/Ritual/procedure إلا بعد نجاح نافذة إلغاء الاستدعاء. اختبارات Fusion الملغى والناجح وRitual الملغى اجتازت.
- **DEF-04:** الفرز والعدّ وعرض محرر Deck لا يفترض وجود كل UID قديم في `CARD_MAP`؛ المعرف المجهول يبقى محفوظًا ويظهر كعنصر إصلاح صريح بدل الحذف الصامت. Unit regression للبيانات اجتاز؛ واجهة المتصفح الفعلية لم تُختبر.
- **DEF-05:** وثائق multiplayer حدّثت لتطابق ثوابت التنفيذ، وأضيف اختبار اتساق للنص.
- **تغطية:** عُدّل مولّد coverage ليفصل مرجع الاسم في source عن smoke/fuzz execution evidence، ويعطي BLOCKED واضحًا عند غياب catalog الرسمي. لا يُعامل `coverage/effects.json` التاريخي كدليل حديث.
- **اعتماديات:** تمت ترقية Vite إلى `^8.3.8`، ونجح `npm audit` دون ثغرات مبلغ عنها. تم تثبيت نظيف على Node 24 ثم إعادة suite.
- **التحقق النهائي:** `npm test` 797/797؛ `npm run check` 60 مباراة محلية؛ `npm run test:ocgcore` 19/19؛ `npm run test:integration` 54/54؛ `tsc -p tsconfig.json --noEmit` PASS؛ `npm run build` PASS مع تحذير chunks كبيرة؛ `npm audit` صفر vulnerabilities.
- **حاجز قائم:** `npm run coverage` اجتاز smoke (2408 effect cards) وfuzz (300 مبارزة) ثم توقّف BLOCKED بسبب غياب `game-data/online-cards.json`. لا تُصطنع بيانات بديلة.
- **غير متحقق منه:** browser/Android، أجهزة لمس فعلية، عميلان مستقلان/WebRTC/TURN، relay/Worker/D1/OAuth عن بعد، profiling طويل، ومقارنة Git/recovery.
- التقرير المعتمد للحالة والأوامر والحدود هو `AUDIT_FINAL_REPORT.md`؛ خطوات الإعادة في `RUN_AND_VERIFY.md`.


## 11. إصلاح تمرير وصف البطاقة وتنظيف مستمعات الواجهة — 2026-11-22

**النطاق:** واجهة البطاقة وأدوات التمرير المشتركة فقط. لم تُعدّل ملفات `src/multiplayer/` أو منطق Solo، ولم تُحذف أو تُعطّل أي وظيفة لعب.

**الملفات:** `src/ui/CardPanel.ts`, `src/ui/touchScroll.ts`, `src/ui/theme.ts`, `tests/engine/touchScroll.test.ts`.

**الخلل الأول:** كان وصف البطاقة يعتمد على `pointermove` و`pointerout` الخاصين بمنطقة النقر نفسها. عند تحرك الإصبع خارج حدود المنطقة أثناء السحب، كان `pointerout` يمسح موضع الإصبع ويوقف التمرير قبل رفعه.

**الإصلاح:** أصبح بدء اللمس مرتبطًا بمنطقة البطاقة، بينما تُتبع الحركة والإفلات/الإلغاء عبر إدخال المشهد. أضيف تمييز اتجاه الإيماءة وحدّ حركة صغير لتجنب تحويل النقرات والسحب الأفقي إلى تمرير، مع دعم الإفلات خارج المنطقة و`pointercancel`.

**الخلل الثاني:** أدوات `onWheelIn` و`onTouchScrollIn` كانت تزيل مستمعات الإدخال عند تدمير المالك أو إغلاق المشهد، لكنها لا تزيل مستمع دورة الحياة المقابل من الطرف الآخر. تكرار إنشاء واجهات مؤقتة قد يترك callbacks محتفظًا بها حتى الحدث الثاني.

**الإصلاح:** أضيف `bindSceneScopedCleanup` لإزالة مستمعي `destroy` و`shutdown` معًا عند أول حدث، واستُخدم في أدوات التمرير المشتركة وفي ربط تمرير وصف البطاقة.

**اختبارات الانحدار:** أضيفت حالات تغطي استمرار السحب بعد `pointerout`، الإفلات خارج منطقة البطاقة، الإلغاء، تمييز اتجاه الإيماءة، واستعادة التمرير بعد الإلغاء، والتنظيف عند تدمير العنصر أو إغلاق المشهد.

**التحقق المنفذ في هذه الجولة:**
- `tests/engine/touchScroll.test.ts`: **7/7 PASS**.
- مجموعة مختارة من اختبارات البطاقات والمحرك والواجهة: **631/631 PASS** عبر تشغيل ملفات TypeScript مباشرةً بـNode 22 وتحويل الأنواع المدمج مع resolver مؤقت للاستيرادات النسبية. هذه مجموعة مختارة وليست `npm test` الرسمي.
- اختبارات إضافية للمحرك المحلي وملفات الحقول والصور والأصوات: **27/27 PASS** بالطريقة نفسها.
- اختبارات قائمة الحظر واختيار الرايات الثنائية: **9/9 PASS** بالطريقة نفسها.
- فحص TypeScript صارم مستقل لـ`src/ui/touchScroll.ts`: **PASS**. فحوص الصياغة لـ`CardPanel.ts` و`theme.ts` و`touchScroll.ts`: **PASS**.

**قيود التحقق:** لم يمكن تشغيل `npm ci` أو `npm test` الرسمي أو Vite build أو `prepare:ocgcore`؛ البيئة الحالية Node 22 بينما المشروع يطلب Node 24، واعتماديات npm غير مثبّتة والوصول إلى السجل غير متاح. حزمة `assets/ocgcore/duel.json.gz` المولّدة غير موجودة في baseline، لذا تبقى اختبارات التكامل التي تتطلبها محجوبة. لم يُنفّذ Browser E2E أو Android test. لا تعني نتائج هذه الجولة أن محرك OCGCore أو كل قواعد البطاقات تم التحقق منها بالكامل.

## 12. تصحيح مسار إلغاء اللمس في Phaser واختيار مناطق الملعب — 2026-11-22

**المعرّف:** `YGO-INPUT-PHASER-TOUCHCANCEL-001` — P1 (سلامة إدخال اللمس).

**إعادة التحقق من السبب الجذري:** المشروع مثبت على Phaser `3.90.0`. كان التنفيذ السابق يربط `pointercancel` على `Scene InputPlugin` ويختبره عبر EventEmitter اصطناعي. هذا الحدث ليس حدثًا تصدره Phaser InputPlugin. في Phaser 3.90، يستقبل `InputManager.onTouchCancel` حدث DOM ثم يمرر `TOUCH_CANCEL` إلى `InputPlugin.update`؛ وهذا المسار ينفذ `processUpEvents`، ويضبط Pointer الخاص باللمس على `wasCanceled=true`. بالتالي يصل الإلغاء إلى callbacks العادية كـ `pointerup` أو `pointerupoutside`، مع علامة `wasCanceled`، ولا يصل كحدث مشهد `pointercancel`.

**أثر الخلل:** اختبارات الإصلاح السابق كانت تصطنع حدثًا غير مطابق لسلوك Phaser، لذلك لم تثبت مسار إلغاء اللمس الحقيقي. والأخطر أن اختيار منطقة الملعب في `DuelScene` كان يملك handler لـ`pointercancel` لن يُستدعى من Phaser؛ وكان يمكن أن يعامل الإلغاء الواصل عبر `pointerup` على أنه إفلات عادي فيختار منطقة دون قصد.

**الإصلاح:**
- `src/ui/touchScroll.ts` و`src/ui/theme.ts`: إزالة تسجيل/إزالة مستمع `pointercancel` غير المدعوم، ومعالجة علامة `pointer.wasCanceled` داخل مسار الإنهاء `pointerup` / `pointerupoutside` لإعادة ضبط الإيماءة.
- `src/scenes/DuelScene.ts`: إلغاء الاعتماد على حدث `pointercancel`، ومنع تثبيت اختيار المنطقة عند `wasCanceled`.
- `src/ui/zoneSelection.ts`: إضافة دالة نقية لاتخاذ قرار اعتماد الاختيار، تفحص الإلغاء قبل فحص موقع الإصبع/هامش انجراف اللمس.
- `tests/engine/touchScroll.test.ts` و`tests/engine/zoneSelection.test.ts`: تحويل الاختبار من حدث اصطناعي `pointercancel` إلى مسار Phaser الطبيعي `pointerup` مع `wasCanceled=true`، وإضافة اختبارات تمنع اعتماد اللمسة الملغاة.

**تمييز مهم:** أبقينا `pointercancel` في `src/app/screens/deck.ts` لأنه مستمع DOM على HTML element ويتلقى Pointer Events من المتصفح؛ هذا مسار مختلف وصحيح، وليس Phaser InputPlugin.

**التحقق الحالي:**
- اختبارات اللمس واختيار المناطق: **9/9 PASS** في تشغيل مباشر لملفي الاختبار عبر loader محلي مؤقت لـTypeScript.
- `tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler src/ui/touchScroll.ts src/ui/zoneSelection.ts`: **PASS**.
- فحص الصياغة بترحيل TypeScript (مع compiler diagnostics) للملفات السبعة المتأثرة `CardPanel.ts`, `touchScroll.ts`, `theme.ts`, `DuelScene.ts`, `zoneSelection.ts`, وملفي الاختبار: **7/7 PASS**. هذا فحص syntax/transpile وليس type-check للمشروع كله.
- محاولة إعادة جولة أوسع على 56 ملف اختبار وصلت إلى 547 نتيجة `ok` وصفر `not ok` قبل أن تتجاوز العملية حد التنفيذ؛ لم يظهر summary نهائي، لذا تصنف **INCOMPLETE / NOT A PASS** ولا تستخدم لإعلان نجاح المجموعة.

**حدود التحقق:** لا توجد حزمة `node_modules` في بيئة العمل، ولا تتوفر بيئة Phaser runtime أو متصفح لتشغيل سيناريو DOM `touchcancel` فعليًا. يستند توصيف مسار Phaser إلى مصدر v3.90.0 الرسمي، والاختبارات الحالية تثبت قرار المنطق المعزول لا تشغيل مشهد Phaser حي. إعادة تشغيل الاختبارات الرسمية والبناء واختبار متصفح حقيقي تبقى BLOCKED / NOT RUN.

**النطاق:** لا تغيير في قواعد البطاقات أو OCGCore أو `src/multiplayer/`؛ لا حذف أو تعطيل لأي وضع لعب. التغيير في معالجة إدخال اللمس العام واختيار منطقة في واجهة المبارزة فقط.

**المراجع الفنية:**
- Phaser v3.90 InputPlugin: https://github.com/phaserjs/phaser/blob/v3.90.0/src/input/InputPlugin.js (TOUCH_CANCEL يمر إلى processUpEvents، ثم POINTER_UP / POINTER_UP_OUTSIDE).
- Phaser v3.90 Pointer: https://github.com/phaserjs/phaser/blob/v3.90.0/src/input/Pointer.js (خاصية wasCanceled وتعيينها في touchcancel).
- Phaser v3.90 InputManager: https://github.com/phaserjs/phaser/blob/v3.90.0/src/input/InputManager.js (onTouchCancel يمرر TOUCH_CANCEL).

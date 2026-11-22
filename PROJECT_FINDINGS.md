# YGO Duel Origins — Findings Register

**تاريخ آخر تحديث:** 2026-11-21.
الأولوية: P0 حرج، P1 مرتفع، P2 متوسط/مهم، P3 محدود، P4 اختياري.
الحالة: OPEN / INVESTIGATING / FIXED / UNIT_VERIFIED / INTEGRATION_VERIFIED / E2E_VERIFIED / BLOCKED / ACCEPTED_LIMITATION.

| ID | الأولوية | النوع | الموقع | الوصف والسبب | إعادة الإنتاج/الدليل | الإصلاح أو الإجراء | الحالة |
|---|---:|---|---|---|---|---|---|
| YGO-AUD-001 | P2 | خلل ظاهر/ترجمة | `src/i18n/locales/*.ts` (8 لغات) | كانت 9 رسائل مستخدمة في المصدر غير موجودة في كل قاموس من القواميس الثمانية، مع مفتاح قديم لم يعد مستخدمًا. يؤدي ذلك إلى fallback غير مقصود للإنجليزية أو عدم اتساق الترجمة. | اختبار `tests/i18n.test.ts` يستخرج مفاتيح المصدر ويقارنها بالقواميس؛ بعد الإصلاح اجتازت فحوص completeness/placeholders/stale keys. | إضافة الترجمات التسع المناسبة لكل لغة وإزالة المفتاح القديم. | UNIT_VERIFIED |
| YGO-AUD-002 | P1 | عائق بناء/توافق TypeScript | `src/ocgcore/bundle.ts` | استخدام `new Error(message, { cause })` لا يتوافق مع `lib: ES2020` في `tsconfig.build.json`، وكان ينتج TS2554 في فحص TypeScript المتاح. البناء الرسمي يشغل `tsc` قبل Vite، لذا هذا الخطأ يمنع مرحلة الفحص عند اكتمال بيئة الاعتماديات. | تشخيص TypeScript قبل الإصلاح أظهر عدم توافق وسيط `ErrorOptions` مع ES2020؛ لا يزال البناء الكامل محجوبًا لأسباب بيئية أخرى. | إنشاء Error عادي وإرفاق `cause` بواسطة `Object.defineProperty` مع الحفاظ على السبب الأصلي. | UNIT_VERIFIED |
| YGO-AUD-003 | P2 | مشكلة strict typing/حالة طرفية | `src/ocgcore/duel.ts`, `src/scenes/DuelScene.ts` | تضييق النوع للحالة الاختيارية `selectionHint` ومؤشرات pointer لم يكن صريحًا بما يكفي في مواضع محددة، ما قد ينتج تشخيصات strict/nullability أو قراءة حالة غير موجودة. | فحص TS السابق أظهر nullable diagnostic عند قراءة الاختيار؛ راجع guard في callback للمؤشر. لم يتوفر build كامل بعد الإصلاح. | أخذ snapshot محلي لـ`selectionHint` مع guard، والتحقق الصريح من وجود pointer-start ومطابقة id قبل الاستخدام. | FIXED |
| YGO-AUD-004 | P3 | عقد نوع/حدود مواضع الحقل | `src/ocgcore/fieldPlacement.ts`, `src/ocgcore/duel.ts` | موضع OCGCore الوارد إلى تحويل مناطق الحقل لم يكن ممثلًا صراحة في عقد `FieldPlaceLike`، كما كان نوع منطقة الخريطة أوسع من أنواع المناطق التي تعرضها واجهة الاختيار. | اختبارات `fieldPlacement.test.ts` تغطي التصفية وإرجاع الفهارس الأصلية؛ لم يتوفر OCGCore runtime لإثبات جميع أشكال الرسائل. | تعريف `location: number | string` في عقد الموضع، واستخدام `PlacementZone` محدود بـmzone/szone/fzone في تحويل الاختيار. | UNIT_VERIFIED |
| YGO-AUD-005 | P2 | وظيفة جزئية/تناقض عرض | `src/ocgcore/duel.ts`, `src/scenes/DuelScene.ts` | رسالة `DECK_TOP` تُستقبل في مسار المحرك، لكن واجهة المجموعة تعرض العدد فقط ولا تعرض وجه بطاقة أعلى المجموعة. هذا نقص محتمل في تجربة المستخدم/مزامنة العرض بحسب ما تسمح به قواعد الخصوصية. | تمت إعادة مراجعة dispatch في `duel.ts` وطريقة رسم deck في `DuelScene`؛ لم يوجد مسار عرض للوجه ضمن التدفق المرصود. لم يتم إثبات دلالة كشف البطاقة لكل لاعب أو وقت الكشف. | لا تنفذ إظهار الوجه قبل تثبيت عقد الرؤية والخصوصية مع OCGCore/البروتوكول؛ يلزم اختبار محرك حقيقي يحدد اللاعب/المنطقة/العدد والبيانات المسموح كشفها. | OPEN |
| YGO-AUD-006 | P1 | عائق تحقق خارجي | OCGCore/WASM/CDB/Lua | لم يمكن تشغيل اختبارات OCGCore أو التكامل الحقيقي بسبب عدم وجود الاعتماديات (`ocgcore-wasm`) والحزمة المحضرة `assets/ocgcore/duel.json.gz`. | محاولات تشغيل الاختبارات تعثرت عند تحميل الحزم/الملف؛ سكربت التحضير يحتاج تنزيل بيانات خارجية. | لا بديل Mock؛ أعد تشغيل `npm run prepare:ocgcore`, `npm run test:ocgcore`, `npm run test:integration` بعد توفر Node24 والحزم والملف. | BLOCKED |
| YGO-AUD-007 | P1 | عائق تحقق شبكي | Nostr/Trystero/WebRTC/STUN/TURN | لم ينفذ اختبار نهاية إلى نهاية بين متصفحين/شبكتين مستقلتين؛ اختبارات Relay محلية لا تثبت الوصول الحقيقي أو الاستقرار خلف NAT. كما تعذر تحميل مجموعة Nostr المحتاجة إلى الاعتمادية. | اجتازت اختبارات Worker/Relay المتاحة؛ لم تتوفر حزم Nostr ولا بيئة متصفح/خدمة حية. | اختبر اكتشاف اللاعبين، إنشاء/انضمام الغرفة، تبادل قرارات المحرك، loss/reconnect/timeouts وTURN على شبكتين فعليتين بعد توفر الخدمة. | BLOCKED |
| YGO-AUD-008 | P2 | عائق تحقق بيانات | `assets/ocgcore/duel.json.gz`, `tests/i18n.test.ts`, `coverage/effects.json` | اختبار «كل بطاقة يمكن للعبة عرضها لها نص» لم يتمكن من قراءة حزمة بيانات المحرك الغائبة؛ لذلك لا يمكن الجزم بتغطية نصوص جميع البطاقات. تقرير `coverage/effects.json` المرفق مولد بتاريخ 2026-11-09 وليس إعادة قياس بتاريخ التدقيق. | الاختبار الوحيد غير المكتمل في `tests/i18n.test.ts` فشل بسبب ENOENT للملف المولد، لا بسبب نقص نص بطاقة محددة. | لا تصنف البطاقات ناقصة دون الحزمة؛ أعد بناء تقرير coverage من مصدر CDB/Lua المثبت بعد التحضير. | BLOCKED |
| YGO-AUD-009 | P1 | عائق بيئة بناء | Node/npm/dependencies | المشروع يحدد Node 24.x بينما البيئة Node 22.16.0، وفشل اتصال DNS إلى `registry.npmjs.org` منع تثبيت lockfile dependencies. | `npm ci` لم يكتمل و`npm ping` انتهى بـ`EAI_AGAIN`; لا توجد اعتماديات الإنتاج. استُخدم لاحقًا adapter مؤقت لثوابت Enums في اختبارات إسقاط محددة فقط، ولا يمثل حزمة OCGCore. | أعد `npm ci` على Node 24 في بيئة تملك اتصال registry، ثم شغّل `npm test` و`npm run build`. | BLOCKED |
| YGO-AUD-010 | P2 | اختبار غير مكتمل | UI/Android/browser | لا توجد نتائج E2E من متصفح فعلي ولا تحقق مرئي لمقاسات متعددة أو Android في هذه الجولة. | فحص المصدر وبعض اختبارات scene/touch فقط؛ لا browser automation/browser runtime متاح. | نفذ مصفوفة المتصفح/الجوال، اللمس والسحب، resize، RTL، انتقال المشاهد، reload، focus/visibility بعد تثبيت البيئة. | BLOCKED |
| YGO-AUD-011 | P3 | أداء/قياس | Phaser/session/network lifecycle | لم تتوفر قياسات profile أو جلسات طويلة كافية لإثبات تسرب ذاكرة أو تحسن أداء؛ الفحص كان ساكنًا. | لا توجد لقطات heap/profile أو أرقام frame-time في هذه المهمة. | قياس heap/CPU/frame time قبل/بعد على مبارزات طويلة وانتقالات مشاهد متكررة قبل أي تحسين أداء إضافي. | OPEN |

## حدود معلنة وليست عيوبًا مؤكدة

| ID | التصنيف | ما تقوله الوثائق | القرار |
|---|---|---|---|
| YGO-LIMIT-001 | استعادة/استئناف | `docs/MULTIPLAYER.md` يذكر عدم دعم استئناف المبارزة في منتصفها؛ إعادة الاتصال تعني إنشاء غرفة جديدة. | ACCEPTED_LIMITATION؛ يمكن تطويرها مستقبلًا كميزة منفصلة، لكن لا يصح تسجيلها كخلل بالنسبة للعقد الحالي. |
| YGO-LIMIT-002 | أمان اللعب التنافسي | اللعب مصمم كـcasual peer-to-peer، وكلا العميلين يتلقى بيانات deck/seed، ونتائج الحسابات ذاتية الإبلاغ؛ لا يوجد تحقق خادمي تنافسي/anti-cheat. | ACCEPTED_LIMITATION موثقة؛ لا تستخدم الإحصاءات الحالية باعتبارها نتائج مقاومة للغش. |
| YGO-LIMIT-003 | TURN / NAT | TURN اختياري؛ قد تفشل الاتصالات من شبكات NAT مقيدة عند غياب TURN. | ACCEPTED_LIMITATION إعدادية؛ ينبغي اختبار وتوثيق إعداد TURN في النشر المستهدف. |

## ملاحظة الإغلاق

لا يوجد P0 مؤكد في نطاق الأدلة المتاحة. العوائق P1 أعلاه تتعلق بإثبات المحرك/الشبكة والبناء في البيئة، ولا تعني تلقائيًا وجود عطل إنتاجي في هذه الأنظمة. تبقى YGO-AUD-005 وYGO-AUD-011 مفتوحتين، وتبقى العناصر المصنفة BLOCKED بحاجة إلى بيئة صحيحة لا إلى اختبار بديل اصطناعي.

## نتائج الجولة الثانية المستقلة (2026-11-20)

| ID | الأولوية | النوع | الموقع | الوصف والسبب | إعادة الإنتاج/الدليل | الإصلاح أو الإجراء | الحالة |
|---|---:|---|---|---|---|---|---|
| YGO-AUD-012 | P2 | خلل هوية/اتساق إسقاط الحالة | `src/ocgcore/duel.ts` (`reorderPileByCodes`, `reorderFieldBySnapshot`) | كان مسار shuffle يعيد ربط Card UID بالـPasscode عبر أول تطابق، وهو غير كافٍ عند وجود نسخ فيزيائية متطابقة أو رمز مخفي/غير معروف. Passcode يعرّف CardDef ولا يثبت أي نسخة مادية بعينها؛ استمرار UID قد ينقل counters/relations/metadata إلى نسخة مختلفة. | أُعيد إنتاج الحالة ببطاقتين تحملان Passcode نفسه في اليد والحقل، ثم ترتيب snapshot مختلف. كما كُشف أن fixture اختبار all-hidden كان يضيف البطاقات إلى side 0 لكنه يرسل الرسالة إلى side 1، لذلك لم يكن يختبر الحالة المقصودة. | لا يُحتفظ بالـUID إلا إذا كان الـPasscode موجبًا وفريدًا في snapshot القديم والجديد؛ أما النسخ المكررة أو المخفية/المجهولة فتُبطل هوياتها القديمة ويُنشئ `sync()` إسقاطات جديدة. صُحح fixture الخاص بالبطاقات المخفية ليتعامل مع اللاعب/الجانب الصحيح. | UNIT_VERIFIED؛ 39/39 إسقاط/Projection tests، وليس تحققًا من OCGCore الأصلي. |
| YGO-AUD-013 | P2 | خلل تسلسل/تزامن شبكة | `src/multiplayer/lockstep.ts` | كان يمكن لرسالة من الخصم للرقم التسلسلي الحالي أن تصل أثناء انتظار إجابة المستخدم المحلي؛ لعدم تمثيل حالة «القرار الحالي محلي» كان `receive()` يخزنها كرسالة مبكرة بدل رفضها، ما يترك إدخالًا قديمًا بعد تقدم التسلسل. | اختبار سباق: إبقاء `answer()` معلّقًا، ثم حقن packet للـ`seq` نفسه قبل حل الإجابة. كما اختبر pre-queued packet قبل بداية الاختيار. | إضافة `localDecision` طوال فترة الاختيار والإرسال، ورفض packet الذي يطابق القرار المحلي الجاري مع `abort(..., true)`؛ كما أصبح فحص packet الموجود مسبقًا ينهي الجلسة برسالة out-of-turn واضحة. | UNIT_VERIFIED باختبار موجه للـLockstep class؛ اختبار تكامل Nostr/WebRTC الكامل BLOCKED. |
| YGO-AUD-014 | P2 | جودة اختبار/تغطية زائفة | `tests/engine/ocgcoreProjection.test.ts` | اختبار SHUFFLE_HAND الخاص بالرموز المخفية كان يستخدم جانبًا مختلفًا عن الجانب الذي أُنشئت فيه البطاقات؛ لذلك لم يكن يثبت أن هويات بطاقات ذلك الجانب أُبطلت، رغم أن الاختبار قد يمر. | مراجعة fixture كشفت عدم تطابق `player` مع `players[side]` و`engineFirst`. | تصحيح اللاعب في الرسالة، وتعزيز assertions لتثبت إسقاط كل UID قديم مع بقاء بطاقات مخفية صالحة في الجانب الصحيح. | UNIT_VERIFIED ضمن 39/39 Projection tests. |
| YGO-AUD-015 | P2 | حدود ثقة/استقرار Lobby | `src/multiplayer/lobby.ts`, `tests/engine/lobby.test.ts` | كان `receive()` يتعامل مع كائن Relay كما لو كان `Event` صحيحًا قبل فحص شكل الغلاف؛ قيم `content` أو `tags` غير الصحيحة يمكن أن ترمي استثناءً داخل callback، كما لم تكن حدود عدد الوسوم وأطوالها صريحة قبل التحقق من التوقيع. وكان `close()` ينتظر `publish(leave)` عبر `finally`؛ إذا بقي Promise معلقًا فقد لا يُغلق النقل أبدًا. | أضيفت اختبارات malformed-event (null/content/tags/حدود حجم) واختبار نقل لا ينتهي `publish` فيه؛ لم تُشغّل هذه الاختبارات لأن `nostr-tools` غير مثبتة في البيئة. فحص الصياغة للمصدر والاختبار اجتاز. | التحقق من envelope محدودًا قبل قراءة tags/content أو `verifyEvent`، واحتواء استثناءات التحقق، وجعل إغلاق النقل مستقلًا عن نتيجة publish مع مهلة ثابتة، وإلغاء مؤقت بدء الاشتراك عند الإغلاق. | FIXED؛ اختبار Nostr lobby BLOCKED بسبب الاعتمادية المفقودة. |

### حالات ما زالت مفتوحة بعد الجولة الثانية

- `YGO-AUD-005`: عرض `DECK_TOP` لا يزال غير محسوم لأن عقد كشف البيانات حسب اللاعب/المنطقة لم يُثبت من OCGCore الحقيقي.
- `YGO-AUD-006` و`007` و`008` و`009` و`010`: لا تزال محجوبة ببيئة المحرك/الاعتماديات/الشبكة/المتصفح.
- `YGO-AUD-011`: لا توجد قياسات CPU/heap/frame-time لجلسة لعب حقيقية؛ لا يصح ادعاء تحسن أداء.

لم تظهر خلال الجولة الثانية أدلة كافية لتسجيل عيب إنتاجي إضافي في Worker أو OAuth أو حدود مدخلات بروتوكول الغرف. هذه مراجعة ساكنة واختبارات محلية، وليست شهادة أمان أو اختبار اختراق لخدمات منشورة.


### نتائج الجولة الثالثة المستقلة (2026-11-20)

- `YGO-AUD-015`: تم تحصين حدود حدث Nostr في Lobby ضد الغلاف المشوه والوسوم/المحتوى غير المحدود، وأصبح إغلاق النقل لا يعتمد على انتهاء Promise نشر رسالة المغادرة. حالة المصدر `FIXED`؛ اختبار `tests/engine/lobby.test.ts` مضاف لكنه `BLOCKED` حتى تثبيت `nostr-tools`، فلا يدّعى أنه اجتاز.
- لم تظهر أدلة كافية لتغيير `validResponseFor` أو سياسة `SELECT_SUM` بعد مقارنة عقد Lockstep مع مولّد الاختيارات `src/ocgcore/choices.ts`؛ لا تغيير دون سيناريو مخالف قابل لإعادة الإنتاج.
- تمت إعادة مراجعة قنوات spectator/client ونتائج Worker/Deck lifecycle؛ لم يُسجل خلل إنتاجي إضافي مؤكد في هذه الجولة.

### نتائج الجولة الرابعة — إعادة فحص نسخة التسليم وإصلاح selftest (2026-11-20)

| ID | الأولوية | النوع | الموقع | الوصف والسبب | إعادة الإنتاج/الدليل | الإصلاح أو الإجراء | الحالة |
|---|---:|---|---|---|---|---|---|
| YGO-AUD-016 | P2 | خطأ تحقق ذاتي / false negative | `src/engine/selftest.ts`, `src/engine/selftestValidation.ts` | validator افترض أن كل Ritual op يحمل اسم بطاقة نصيًا، بينما `Contract with the Abyss` يحدد فئة وحوش Ritual عبر predicate DARK. أدى ذلك إلى `bad ritual ygo_105784` رغم صحة عقد التأثير | أُعيد تشغيل selftest قبل التعديل وفشل بالرسالة المذكورة؛ قُرئ تعريف البطاقة والتأثير | إضافة `hasRitualMonsterTarget` لتقييم النص أو predicate على Card حقيقية من Duel، مع regression للاسم والـpredicate والبطاقة الفعلية | FIXED / UNIT_VERIFIED (2/2)؛ selftest 60 duel PASS |
| YGO-AUD-017 | P2 | خلط Card Pools بين محركين في أداة اختبار | `src/engine/selftest.ts`, `src/engine/selftestValidation.ts` | قائمة OCG STARTERS/OPPONENTS تُمرر إلى محرك Duel قديم لا يعرف كل OCG-only IDs مثل `ocg_89194033`، فيفشل استدعاء Card lookup. هذا ليس نقصًا في OCG catalog ولا إثبات فشل OCGCore | إعادة إنتاج مسار selftest ومقارنة `CARD_MAP` مع OCG Deck IDs؛ تحقق من أن المصدر يحتوي IDs خارج CARD_MAP | إبقاء تحقق كل OCG Decks، ثم قصر المحاكاة القديمة على Decks التي كل IDs فيها موجودة في CARD_MAP؛ تحذير بأسماء المستبعدة من المحاكاة دون تعديل بيانات المصدر | FIXED / UNIT_VERIFIED؛ selftest محلي 60 مباراة PASS، لا يثبت Decks المستبعدة في OCGCore |

### ملاحظات إعادة التحقق

- `YGO-AUD-016` و`YGO-AUD-017` عيوب في مسار selftest/حدود محركين وليسا تغييرًا في قواعد اللعبة.
- خطأ TypeScript التاريخي `bigint` في سطر lockstep القديم لم يظهر في source line الحالي، لكن typecheck الكامل BLOCKED بنقص dependencies؛ لا يغلق ذلك اختبار الأنواع.
- اختبار هوية المشاهد وNostr، إسقاط OCGCore الحقيقي، وعمليات Prompt الست لم يمكن إعادة تشغيلها؛ راجع مخاطر P1.
- لا يوجد P0 مثبت بهذه الجولة؛ لا تُعد المشكلات المحجوبة دليلًا على سلامة هذه الوظائف.

## نتائج الجولة الثانية

| ID | الأولوية | النوع | الموقع | الوصف والسبب | الإصلاح/الاختبار | الحالة |
|---|---:|---|---|---|---|---|
| YGO-LOCKSTEP-RACE-001 | P1 | Lockstep response validation | `src/multiplayer/lockstep.ts`, `src/multiplayer/bitSelection.ts` | الحد القديم `0x7fffffff` وNumber bitwise رفضا `OcgRace.GALAXY = 2147483648` رغم وجوده في OCGCore 0.1.6. | BigInt bit-mask validator؛ `tests/engine/bitSelection.test.ts` 4/4 PASS. أضيف integration assertion لكنه BLOCKED بسبب الحزمة الغائبة. | UNIT_VERIFIED; INTEGRATION_VERIFIED BLOCKED |

## إضافة الجولة الخامسة — Lobby presence rate-map growth

**YGO-LOBBY-PRESENCE-RATE-001 (P2, FIXED / UNIT_VERIFIED):** `Lobby.receive()` كان يخصص مفتاح `peer:presence` في خريطة `rate` قبل التحقق من `MAX_PEERS`. الهويات الجديدة التي تُرفض عند امتلاء الصالة لم تُضف إلى `peers`، ولذلك لا ينظفها `drop()`؛ وهذا يسمح بتراكم مفاتيح rate. أضيف `allowPresence()` في `src/multiplayer/lobbyPresence.ts` لنقل فحص السعة إلى ما قبل التخصيص، مع الحفاظ على السماح للهوية الموجودة ومهلة 2 ثانية. اختبار helper 3/3 PASS وstrict TypeScript للملف المستقل PASS. اختبار Nostr/Browser الحي ما زال غير منفذ.

## إعادة تحقق الجولة السادسة — 2026-11-21

- لم يظهر عيب منتج جديد مثبت بما يكفي لإجراء تعديل مصدر آمن في هذه الجولة. لا يعني ذلك خلو المشروع من العيوب؛ اختبارات OCGCore والـbuild لم تبدأ بسبب البيئة.
- إعادة تشغيل `lobby.test.ts` ما زالت BLOCKED؛ لذلك سلوك watch identity fail-closed وغياب publish مثبتان بمراجعة المصدر فقط في هذه الجولة، وليس باختبار Nostr مفعّل.
- المجموعة المحلية المستقلة: cards 514/514، Worker 44/44، regressions 16/16، selftest 60 duel، Fuzz 300 duel. حدود المحاكي المحلي موضحة في `PROJECT_TEST_RESULTS.md`.
- المجموعة الأوسع engine/i18n/scene عبر Node loader: 198 PASS/203؛ 5 ملفات لم تُحمّل لغياب `ocgcore-wasm`, `nostr-tools/pure` و`assets/ocgcore/duel.json.gz`.
- full `tsc` لم يكن قابلاً للحسم: 576 تشخيصاً مع عدم وجود types للحزم. لا تُنسب هذه التشخيصات كلها إلى أخطاء مصدر، ولا تُعتبر build ناجحاً.
- `npm run build`, `npm run test:ocgcore`, `npm run test:integration` توقفت عند تحضير OCGCore/DNS؛ الاختبارات الستة المعروفة بقيت NOT RE-RUN/BLOCKED.
- سجلات التشغيل الخام لهذه الجولة في `audit-evidence/2026-11-21/`.


## اكتشافات الجولة السابعة — 2026-11-21

| ID | الأولوية | النوع | الموقع | الوصف والسبب | الإصلاح/الدليل | الحالة |
|---|---:|---|---|---|---|---|
| YGO-MP-TURN-RECOVERY-001 | P2 | Multiplayer reliability | `src/multiplayer/client.ts`, `src/multiplayer/turnServers.ts` | الاستجابة الفارغة أو الفاشلة من `/turn` كانت تبقى في cache حتى 12 ساعة؛ وقراءة الجسم لم تكن ضمن مهلة الشبكة. عند تعافي Worker لا يستعيد العميل TURN حتى انتهاء cache، وقد يُحتجز الطلب إذا توقف body. | helper جديد يتحقق من `RTCIceServer`, يدمج الطلبات المتزامنة، يعيد المحاولة بعد 60 ثانية عند empty/error/timeout ويخزن credentials صالحة 12 ساعة. اختبار `turnServers.test.ts` 6/6 ضمن مجموعة 27/27، ويُسقط TURN غير المزود بـusername+credential مع الإبقاء على STUN الصالح. | UNIT_VERIFIED |
| YGO-MP-DUEL-FINGERPRINT-001 | P1 | Multiplayer compatibility / data integrity | `src/multiplayer/client.ts`, `src/multiplayer/duelRevision.ts`, `scripts/trim-ocgcore.ts` | handshake كان يقرأ upstream `/ocgcore/revision` بدل بصمة `duel.json.gz` المشتقة. تغييرات catalog/overrides/projection/card text قد لا تُكتشف، فيُسمح بربط عميلين بإصداري duel bundle مختلفين. | أصبح handshake يقرأ `/ocgcore/duel.revision`. المولّد يضم upstream `revision` وهوية `ocgcore-wasm` المقفلة (version/integrity) إلى البصمة النهائية ويرفع التنسيق إلى v3. اختبارات fetch/validation وlock identity 6 حالات في مجموعة 27/27؛ build artifact والـpeer handshake غير مختبرين. | FIXED |
| YGO-HTTP-BODY-DEADLINE-001 | P2 | Reliability / request lifecycle | `src/multiplayer/account.ts`, `profile.ts`, `ui.ts`, `src/i18n/cards.ts` | مستهلكات JSON كانت تستخدم مهلة تصل إلى headers فقط ثم تقرأ body خارجها؛ استجابة headers مع body متوقف قد تعلق عملية حساب/ترجمة/GIF حتى انتهاء غير محدد. | استخدام `fetchAndReadWithTimeout` لمستهلكات JSON، مع إلغاء body عند status غير صالح. اختبار helper السابق 6 حالات ضمن مجموعة 27/27؛ فحص syntax 12/12، دون استدعاء متصفح/خدمات حية. | FIXED |

**حدود تحقق هذه النتائج:** المجموعة 27/27 هي اختبار وحدة عبر Node loader بديل، وليست `npm test` الرسمي. الـduel fingerprint generator لم يُنفذ بسبب عدم وجود Node 24/dependencies/assets؛ وTURN لم يُختبر ضد Cloudflare أو ICE حقيقي.


## اكتشافات الجولة الثامنة — 2026-11-21

| ID | الأولوية | النوع | الموقع | الوصف والسبب الجذري | الإصلاح/الاختبار | الحالة |
|---|---:|---|---|---|---|---|
| YGO-BUILD-STAMP-OUTPUT-001 | P2 | موثوقية build/cache | `scripts/prepare-ocgcore.mjs`, `scripts/trim-ocgcore.ts` | تطابق stamp كان يسمح بتخطي التوليد حتى لو ملف `data.json.gz` أو `duel.json.gz` مفقود/صفري الحجم؛ prepare لم يفحص إلا الوجود بينما trim لم يفحص output إطلاقاً. | helper مشترك `scripts/stampedOutput.mjs` يشترط stamp مطابقاً وoutput regular file غير فارغ؛ `tests/engine/stampedOutput.test.ts` 5/5 PASS على ملفات مؤقتة. المجموعة المركزة الكاملة 32/32 PASS. | UNIT_VERIFIED؛ تنفيذ prepare/trim الفعلي BLOCKED بغياب Node24/deps/assets |

لا توجد ادعاءات حول صحة محتوى قاعدة البيانات الناتجة أو اكتمال CDB/Lua؛ الإصلاح يعالج قرار cache skip فقط.


## نتائج إعادة التنفيذ على بيئة مجهزة — 2026-11-21

| المعرّف | الأولوية | الحالة | النتيجة الحالية |
|---|---:|---|---|
| YGO-AUD-009 | P1 | INTEGRATION_VERIFIED مع تحذير | Node 24.22.3 وnpm 11.19.1؛ npm ci وnpm ls نجحا. بقي تحذير esbuild postinstall غير المعتمد، مع توفر binary Linux ARM64 ونجاح build. |
| YGO-AUD-006 | P1 | INTEGRATION_VERIFIED للأصول / FAIL للسلوك | مصادر المحرك pinned أنتجت أصولاً حقيقية بالcounts المرجعية؛ `test:ocgcore` 11/19 وintegration 38/54. لا يغلق العائق الوظيفي. |
| YGO-AUD-010 | P2 | BLOCKED جزئياً | Chromium headless حمّل production preview بلا استثناء JS ظاهر؛ لا رحلة لعب تفاعلية أو Android. |
| YGO-LOBBY-WATCH-TEST-001 | P2 | UNIT_VERIFIED | الاختبار كان يرسل presence إضافياً أثناء مهلة rate limit ذات 2s. أضيف انتظار 2100ms في `tests/engine/lobby.test.ts`؛ assertion الغموض fail-closed لم يتغير؛ npm test 787/787. |
| YGO-OCGCORE-FAILURES-20261121 | P1 | INVESTIGATING | ثمانية إخفاقات في suite المحرك، و16 في integration. خمسة من الحالات التاريخية الست ما زالت فاشلة (Monster Reborn، Pot of Greed، Card Trooper، trap إضافية، Big Eye)؛ Panther المحدد PASS. راجع stack/assertions في `PROJECT_TEST_RESULTS.md`. لا يوجد root cause أو إصلاح مثبت بعد. |
| YGO-COVERAGE-INPUT-001 | P2 | BLOCKED | smoke لـ2408 بطاقة وfuzz لـ300 اجتازا؛ مرحلة coverage توقفت لغياب `game-data/online-cards.json`. |
| YGO-BASELINE-001 | P3 | BLOCKED | لا `.git` ولا `.recovery/original` في الأرشيف؛ لا patch يمكن إثبات سلامته. |

لا تُستخدم هذه النتائج لإعلان نجاح WebRTC/TURN أو Cloudflare/OAuth أو Android أو مطابقة state بين عميلين مستقلين.


| YGO-CPU-OCG-FUZZ-001 | P1 | INTEGRATION_VERIFIED (نطاق fuzz) | `tests/ocgFuzz.ts` | شُغلت 100 مباراة CPU مقابل لاعب عشوائي عبر WASM/CDB/Lua حقيقية: كل المباريات انتهت، متوسط 36.1 دوراً، دون رفض/استثناء. Seed range 100000–100099. لا يُغلق هذا إخفاقات اختبارات OCGCore المحددة أو جودة كل استراتيجيات CPU.


## نتيجة التحقيق الإضافية — تباين اختبارات OCGCore (2026-11-21)

| ID | الأولوية | النوع | الموقع | الوصف والدليل | الإجراء | الحالة |
|---|---:|---|---|---|---|---|
| YGO-TEST-OCGCORE-SEED-001 | P1 | قابلية إعادة إنتاج الاختبارات | `tests/integration/ocgcore.test.ts`, `tests/integration/cpu.test.ts`, `src/ocgcore/duel.ts` | كانت بعض استدعاءات `OcgDuel.run` لا تمرر `DuelNetwork.seed`، بينما يستخدم المحرك `Math.random` عند غيابها. اختلفت مجموعات الإخفاق بين تشغيلات سابقة. بعد تمرير seed ثابت إلى 16 fixture صار `test:ocgcore` يعيد 12/19 في تشغيلين بالقائمة نفسها، و`test:integration` 38/54 في تشغيلين بالقائمة نفسها. | أضيفت بذور ثابتة للاختبار فقط؛ لم تتغير قواعد اللعبة أو assertions أو مصدر runtime. يلزم فحص كل الإخفاقات مقابل حالة المحرك/البيانات وfixtures قبل أي إصلاح؛ لا دليل بعد أن هذا هو مصدر كل التذبذب أو أن الحالات الفاشلة كلها عيب إنتاجي. | **INVESTIGATING**؛ الحالة التنفيذية للمجموعتين **FAIL**، وليست PASS. |

سجلات التشغيلين وبقية إعادة التحقق تحت `audit-evidence/2026-11-21/`؛ تفاصيل الأسماء والحدود في `PROJECT_TEST_RESULTS.md`. لا يستنتج من mirrored client test المحلي نجاح عميلين مستقلين أو WebRTC حي.
| YGO-AUD-016 | P3 | سلوك الضغط المطوّل باللمس | `src/scenes/DuelScene.ts`, `src/ui/longPress.ts` | كان مؤقت الضغط المطوّل (450ms) يمكن أن يستمر مع انجراف الإصبع داخل البطاقة إذا لم يصل إلى drag threshold ولم يخرج المؤشر من البطاقة. | أضيف حد حركة 10px في إحداثيات المؤشر، مع اختبارات jitter والحركة متعددة الاتجاهات. | إلغاء مؤقت الضغط المطوّل عند تجاوز الحد، مع إبقاء المدة الحالية 450ms دون تغيير. | UNIT_VERIFIED؛ يلزم Android E2E لمعايرة الإحساس الفعلي. |

# Modification Verification — YGO Duel Origins

**تاريخ آخر تحديث:** 2026-11-21
**خط الأساس الحالي لهذا الإصدار:** الأرشيف المرفق بهذه الجولة، SHA256 `1ac73b3d4ac9e472360149972a4e261b40b4480e6af521fcaa0dd51eb844198e`. بصمة `YGODuelOrigins-handoff-clean.zip` (71ad9b4c...) تخص خط أساس تاريخيًا مختلفًا ولا تمثل مدخل Patch الحالي.

## 1. حدود التحقق من التاريخ

الأرشيف لا يحتوي `.git` ولا commit IDs؛ لذلك لا يمكن استخراج سجل تاريخي شامل لكل تعديل مستخدم أو إثبات مؤلف/تاريخ كل سطر. تمت مقارنة الشجرة الحالية مباشرة بالاستخراج المرجعي الأصلي. ما يلي يفرق بين تعديلات هذه الجولة وبين التعديلات التي كانت موجودة قبل استلام الملف.

## 2. التعديلات الجديدة في هذه الجولة

| التعديل | الملف | الغرض | الفحص المستقل | الاختبار | النتيجة |
|---|---|---|---|---|---|
| Validator لهدف Ritual | `src/engine/selftestValidation.ts` (جديد) | دعم اسم وحش Ritual أو predicate على Card حقيقية | راجعت contract في effect لـContract with the Abyss وأن predicate يختار DARK Ritual monsters | `tests/engine/selftestValidation.test.ts` | UNIT_VERIFIED (2/2 عبر loader احتياطي) |
| استخدام Validator في selftest | `src/engine/selftest.ts` | إزالة افتراض أن اسم Ritual نص دائمًا | أعيد إنتاج `bad ritual ygo_105784` قبل التعديل ثم شُغل selftest بعده | selftest 60 duel، مع tests أعلاه | UNIT_VERIFIED + selftest PASS؛ ليس OCGCore |
| فصل Deck pool للمحرك المحلي | `src/engine/selftest.ts`, `src/engine/selftestValidation.ts` | منع إرسال OCG-only deck IDs إلى legacy Duel simulator | مراجعة مصدر OCG `STARTERS/OPPONENTS` وCARD_MAP وحدود المحرك | regression يثبت الاستبعاد دون تعديل المصدر؛ selftest 60 duel | UNIT_VERIFIED؛ نطاقه legacy simulator فقط |
| Regression coverage | `tests/engine/selftestValidation.test.ts` (جديد) | منع عودة خطأي التحقق والخلط بين Card Pools | تغطية name/predicate/negative/source immutability | 2/2 PASS | UNIT_VERIFIED |

### Diff الحالي

في الجولة الأولى كان التغيير البرمجي محصورًا في ثلاثة ملفات: ملفان جديدان وملف selftest قائم. أضيف لاحقًا تغيير Lockstep المستقل في القسم 6 أدناه. لا تعديل لهذه الجولة على قواعد اللعبة أو OCGCore message decoder أو CDB/Lua أو بروتوكول الشبكة أو ملفات الأسرار. أُضيفت ملفات التوثيق المطلوبة، وأُلحق سجل الجولة بالوثائق السابقة دون حذف تاريخها.

## 3. مراجعة مستقلة لتعديلات سابقة كانت موجودة عند الاستلام

| التعديل السابق | الملف/المجموعة | الغرض الموثق في تقارير المشروع الموجودة | الفحص المستقل في هذه الجولة | النتيجة الحالية |
|---|---|---|---|---|
| UID-safe projection بعد shuffle/snapshot | `src/ocgcore/duel.ts`, `tests/engine/ocgcoreProjection.test.ts` | الاحتفاظ بالـUID فقط حين يكون passcode مرئيًا وفريدًا في اللقطتين؛ إبطال UID للنسخ المكررة/المخفية | مراجعة ساكنة لمسارات `reorderPileByCodes`, `reorderFieldBySnapshot`, `sync`, ورسائل shuffle/swap/reload | STATIC_REVIEWED؛ إعادة اختبار الرسائل على OCGCore الحقيقي BLOCKED. أرقام 39/39 في سجل الجولة السابقة لا تُعاد نسبتها لهذه الجولة |
| Lockstep local-decision race | `src/multiplayer/lockstep.ts` واختبارات lockstep | رفض packet للـseq المحلي أثناء انتظار اختيار المستخدم | مراجعة ساكنة لتسلسل seq والتحقق من safe integer/response/fingerprint/queue bounds | STATIC_REVIEWED؛ اختبار ربط OCGCore والشبكة BLOCKED. خطأ bigint القديم لم يظهر بموقعه الحالي لكنه لم يُعتمد typecheck كامل |
| Bounded Lobby event + close timeout | `src/multiplayer/lobby.ts`, `tests/engine/lobby.test.ts` | validate envelope قبل قراءة tags/content أو verifyEvent، وإغلاق النقل حتى لو publish معلق | مراجعة ساكنة للحدود والإغلاق fail-safe | STATIC_REVIEWED؛ الاختبار الرسمي BLOCKED لغياب `nostr-tools` |
| Watch identity unique / fail-closed | `src/multiplayer/lobby.ts`, `src/multiplayer/spectate.ts` | لا هوية عند تطابق مضيف ملتبس، والتحقق من مصدر وتوقيع رسالة المشاهد | مراجعة ساكنة لمنطق exactly-one وexpectedHost والتوقيع/الوسوم/التحدي/التسلسل | STATIC_REVIEWED؛ لم تُشغّل اختبارات الهوية بسبب الاعتمادية المفقودة |
| Worker session/rate-limits/D1 trigger | `worker/accounts.js`, `worker/index.js`, `worker/relay.js`, schema/migrations | Cookie HMAC وحدود الطلبات والـrate limit والإحصاءات idempotent | مراجعة محلية واختبارات Worker الحالية | 44 اختبارًا منفصلًا في مجموعات Worker المذكورة بـ`PROJECT_TEST_RESULTS.md` اجتازت ضمن harness محلي؛ لا Cloudflare Remote |
| ملفات الاستعادة التاريخية | `scripts/verify-original.mjs` | مقارنة مع `.recovery/original` | تحقق من عدم وجود `.recovery/original` داخل الأرشيف | BLOCKED؛ لا توجد نسخة مرجعية تاريخية متاحة |

## 4. فحوص التغييرات والآثار الجانبية

- تم إبقاء تعريفات OCG decks وCard data كما هي؛ فلتر `legacyDecks` يحدد فقط ما يمكن للمحرك القديم تنفيذه.
- تم إنشاء كائنات `Card` عبر `Duel.mkCard` لتقييم predicates؛ لم تُستبدل predicates بتوقعات نصية أو mocks.
- لم تُستخدم `any` أو `@ts-ignore` أو تعطيل TypeScript في ملفات الإصلاح الجديدة. يوجد استخدام `any` سابق في مواضع أخرى من المشروع، ولم يُستخدم لإسكات خطأ التعديل.
- لم تُحذف اختبارات قائمة ولم تُخفض assertions.
- الاختبار الكامل الرسمي ما زال محجوبًا؛ لا يعني نجاح الاختبارات المحددة عدم وجود Regression في كل المشروع.

## 5. مصدر كل تغيير

كل تغيير في الجولة الحالية مصدره إعادة إنتاج `bad ritual ygo_105784`، وملاحظة استخدام OCG deck IDs خارج CARD_MAP للمحرك القديم. أما تعديلات projection/lockstep/lobby/Worker فكانت في الأرشيف قبل استلامه؛ تم توثيقها من السجلات المصدرية الموجودة، ولم يمكن إثبات سلسلة Git أو توقيت إدخالها بسبب غياب `.git`.

## 6. تغيير الجولة الثانية — قناع ANNOUNCE_RACE

| التعديل | الملف | الغرض | الفحص المستقل | الاختبار | النتيجة |
|---|---|---|---|---|---|
| BigInt bit mask validation | `src/multiplayer/bitSelection.ts` (جديد) | دعم Race flags أعلى من signed 32-bit، والتحقق من قناع المحرك دون Number bitwise | مطابقة `OcgMessageAnnounceRace.available` و`OcgResponseAnnounceRace.races` مع وثائق upstream 0.1.6؛ تأكيد `GALAXY=2147483648`؛ مراجعة مستهلكي `validResponseFor` في Lockstep وSpectator | `tests/engine/bitSelection.test.ts` 4/4; strict `tsc` للملف | UNIT_VERIFIED |
| تكامل validator | `src/multiplayer/lockstep.ts`; `tests/integration/multiplayer.test.ts` | ربط validator بفرعي ANNOUNCE_ATTRIB/RACE وتغطية حالة Galaxy | transpile syntax only؛ الملف integration يستورد `ocgcore-wasm` و`nostr-tools` | assertions موجودة، لكن التشغيل فشل قبل الاختبارات بسبب `ERR_MODULE_NOT_FOUND: ocgcore-wasm` | FIXED / INTEGRATION BLOCKED |

**قيد مصدر النوع:** lockfile يثبت npm package `ocgcore-wasm@0.1.6`، لكن الحزمة لم تكن محمّلة محليًا، لذلك تعذّر فحص `.d.ts` من tarball نفسه. استُخدمت وثائق upstream `@n1xx1/ocgcore-wasm@0.1.6` المرتبطة بالمشروع كمصدر عقد واجهة، مع التصريح بهذا الحد.

## 7. جولة الاستمرار الثالثة — SHUFFLE_SET_CARD scope

| التعديل | الملف | سبب التغيير | التحقق المستقل | الاختبار | النتيجة |
|---|---|---|---|---|---|
| محلل نطاق الخلط | `src/ocgcore/setShuffleScope.ts` (جديد) | تحويل أزواج `from/to` إلى خانات متأثرة حسب controller/location/sequence، مع fallback آمن للحمولات المشوهة | راجعت نوع OcgLocPos وحقول `cards[]` في عقد 0.1.6؛ strict TypeScript على الملف | `tests/engine/setShuffleScope.test.ts` | PASS 4/4 |
| حفظ UID للخانات غير المتأثرة | `src/ocgcore/duel.ts` | منع إعادة ترتيب/إبطال هوية كامل الموقع لدى متحكم لا تشمله الرسالة | مراجعة مسار update → pending scope → sync لكل متحكم، والتحقق من unique passcode للخانات المتأثرة | Projection adapter suite | PASS 40/40 مع OCGCore enum stub مؤقت؛ لا يمثل WASM حقيقياً |
| دمج رسائل الخلط المعلقة | `src/ocgcore/duel.ts`, `src/ocgcore/setShuffleScope.ts` | لا تسقط خانات الرسائل السابقة إذا وصل أكثر من حدث قبل sync | اختبار merge scope وحالة fallback | `setShuffleScope.test.ts` | PASS ضمن 4/4 |
| منع regression للجهة الأخرى | `tests/engine/ocgcoreProjection.test.ts` | حالة سابقة غير مغطاة: بطاقة مقلوبة لدى المتحكم الثاني خارج `from/to` | إعداد fixture يضع بطاقتين في MZONE للاعب 0 وبطاقة مخفية لدى اللاعب 1، ثم يرسل swap slots للاعب 0 فقط | الاختبار `SHUFFLE_SET_CARD preserves hidden cards on the unaffected controller` ضمن 40 اختباراً | PASS بالـadapter stub؛ OCGCore الحقيقي BLOCKED |

### 8. إعادة التحقق من التعديلات السابقة في هذه الجولة

| التعديل | إعادة الفحص الحالية | الدليل/النتيجة |
|---|---|---|
| Lockstep `ANNOUNCE_RACE` BigInt | إعادة تشغيل helper وطبقات Lockstep المتاحة | ضمن 50/50 اختباراً محلياً؛ strict helper السابق PASS. Multiplayer مع OCGCore/nostr الحقيقي BLOCKED |
| Ritual selftest validator وفصل Deck pool | إعادة تشغيل اختبارات validator | ضمن 50/50 اختباراً محلياً؛ لا يثبت صحة قواعد OCGCore |
| Worker accounts/routes/GameRelay/TURN | إعادة تشغيل الاختبارات المحددة، وفحص `node --check` لملفات Worker الأربعة | PASS محلياً؛ Remote Cloudflare/OAuth/Relay NOT TESTED |
| إسقاط OCGCore السابق | أُعيد تشغيل adapter projection suite بعد الإصلاح الحالي | 40/40 مع stub؛ لا يُنسب إلى OCGCore حقيقي |
| اتساق الترجمات | إعادة تشغيل `tests/i18n.test.ts` | 19 حالة PASS؛ حالة supplement BLOCKED بسبب ملف CDB مضغوط مفقود |
| البناء والنوعيات الرسمية | أُعيدت محاولة `npm test` و`tsc --project tsconfig.build.json` | `npm test` BLOCKED قبل الاختبارات لغياب tsx؛ full typecheck FAIL/BLOCKED بسبب 576 missing dependency/cascade diagnostics، لا إعلان PASS |

### 9. ملفات الجولة الثالثة

- جديد: `src/ocgcore/setShuffleScope.ts`
- جديد: `tests/engine/setShuffleScope.test.ts`
- معدل: `src/ocgcore/duel.ts`
- معدل: `tests/engine/ocgcoreProjection.test.ts`
- تقارير هذه الجولة: `REGRESSION_TEST_REPORT.md` والإضافات في هذا الملف و`DEEP_AUDIT_REPORT.md` و`INTEGRATION_AND_PATH_AUDIT.md` و`REMAINING_RISKS.md` و`FINAL_CHANGELOG.md`.

لا تتوفر سلسلة commits لهذه الملفات في الأرشيف؛ مصدر التغيير الجديد هو النتيجة المباشرة لمراجعة `SHUFFLE_SET_CARD` والتعارض بين نطاق payload ونطاق المصالحة السابق. التعديلات التاريخية السابقة لا يمكن نسبتها إلى commit أو مؤلف لعدم وجود `.git` في خط الأساس.

## 10. تحقق النسخة النهائية بعد الاستخراج

- بُني ZIP من شجرة التسليم نفسها التي نتجت عن Patch؛ 465 ملف مشروع.
- `unzip -t` وSHA256 لكل ملف: PASS، 0 mismatch.
- `git apply --check` و`git apply` على نسخة handoff نظيفة: PASS؛ 465 ملفاً بعد التطبيق وتطابق كامل مع ZIP.
- الاختبارات المنفذة من النسخة المستخرجة السابقة: setShuffleScope 4/4، Projection adapter 40/40 مع enum stub، والمجموعة متعددة الوحدات 50/50. من النسخة المحدثة الحالية أعيد تشغيل raceNames وsetShuffleScope معًا 7/7؛ لم تُعد Projection أو مجموعة 50 في هذه الجولة الرابعة.
- خط الأساس المؤكد: `YGODuelOrigins-handoff-clean.zip` SHA256 `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`؛ لا يطابق Phase47 hash الذي أورده المستخدم.


## 11. جولة الاستمرار الرابعة — Race labels وi18n

| التعديل | الملف | سبب التغيير | التحقق المستقل | الاختبار | النتيجة |
|---|---|---|---|---|---|
| جدول أسماء Race كامل | `src/ocgcore/raceNames.ts` (جديد) | القائمة السابقة في `choices.ts` كانت 26 اسمًا فقط مقابل 32 علمًا في عقد OCGCore 0.1.6؛ آخر 6 أنواع كانت تظهر كأرقام | مطابقة القيم 1 إلى 2^31 مع جدول `OcgRace` المنشور، واستخدام fallback رقمي للقيمة غير المعروفة | 32 flag + unknown fallback | 3/3 subtests PASS (545 assertions)؛ strict TypeScript للملف المساعد |
| ربط أسماء Race بالـprompt | `src/ocgcore/choices.ts` | منع `undefined`/القيمة الرقمية للأنواع المعروفة | مراجعة المستهلك `ANNOUNCE_RACE`؛ transpile syntax دون diagnostics | تغطية helper؛ OCGCore prompt الحقيقي غير متاح | SOURCE_UPDATED / RUNTIME BLOCKED |
| إكمال مفاتيح الترجمة | `src/i18n/dynamic.ts`, `src/i18n/locales/*.ts` (8 لغات) | إضافة ستة أنواع مفقودة لقائمة dynamic keys ولكل قاموس | تقييم القواميس الثمانية بعد TypeScript transpile وفحص 32 race key لكل لغة | 32/32 × 8 locales | PASS بالفحص المستقل؛ الاختبار الرسمي i18n ما زال BLOCKED جزئيًا بملف CDB المفقود |
| Regression test | `tests/engine/raceNames.test.ts` (جديد) | تثبيت تغطية كل علم Race والـfallback | test source transpile؛ helper compiled/run | 545 assertions عبر 3 subtests | PASS عبر Node test runner مع loader TypeScript احتياطي؛ مشغّل المشروع الرسمي غير متوفر |

لم تُغيّر قيم Race أو قواعد اللعب أو بروتوكول الاستجابة؛ التغيير يقتصر على العرض/التسمية والترجمة.

## 12. جولة الاستمرار الخامسة — `YGO-LOBBY-PRESENCE-RATE-001`

| التغيير | الملف | السبب | دليل التحقق | النتيجة |
|---|---|---|---|---|
| فحص السعة قبل تخصيص rate key | `src/multiplayer/lobbyPresence.ts` (جديد) | منع مفاتيح هوية مرفوضة من التسرب في خريطة rate عندما تصل Lobby إلى MAX_PEERS | اختبار رفض peer غير معروف عند امتلاء Map دون زيادة `rate.size` | 3/3 PASS؛ strict TS للhelper |
| وصل helper بمسار presence | `src/multiplayer/lobby.ts` | نقل السعة قبل rate allocation مع إبقاء peer المعروف قابلًا للتحديث | مراجعة تدفق المصدر؛ test helper يغطي السياسة | SOURCE_UPDATED؛ Lobby/Nostr integration BLOCKED |
| regression coverage | `tests/engine/lobbyPresence.test.ts` (جديد) | تثبيت سلوك السعة/التوقيت | Node built-in test مع strip-types | 3/3 PASS |

لم يتغير `MAX_PEERS=1000` أو معدل حضور 2000 ms أو صيغة event أو قواعد اللعبة. لا تُعد اختبارات helper قياس heap في متصفح أو اختبار Nostr relay حي.

## 13. إعادة مراجعة مستقلة على الأرشيف المرفق — 2026-11-21

| التعديل السابق | الملفات | المراجعة المستقلة في هذه الجولة | إعادة الاختبار | الحالة الدقيقة |
|---|---|---|---|---|
| Ritual validator / legacy Deck isolation | `src/engine/selftestValidation.ts`, `src/engine/selftest.ts`, `tests/engine/selftestValidation.test.ts` | راجعت مسار بيانات Card/validator ومصدر الاستبعاد لDecks OCG-only | helper داخل المجموعة المركزة 16/16؛ selftest المحلي 60 duel | UNIT_VERIFIED في المحاكي المحلي؛ لا OCGCore |
| BigInt Race mask | `src/multiplayer/bitSelection.ts`, `src/multiplayer/lockstep.ts`, tests | راجعت استخدام BigInt ونطاق flags؛ لا تغيير في wire protocol | 4 حالات helper ضمن 16/16، strict TS helper | UNIT_VERIFIED؛ Lockstep مع محرك/شبكة حقيقية BLOCKED |
| SHUFFLE_SET_CARD scope | `src/ocgcore/setShuffleScope.ts`, `src/ocgcore/duel.ts`, tests | أُعيدت مراجعة نطاق controller/location/sequence وfallback malformed | helper ضمن 16/16؛ اختبارات projection المرتبطة لا تبدأ الآن لأن `ocgcore-wasm` مفقودة | UNIT_VERIFIED للـhelper؛ Core integration BLOCKED |
| Race names and locale keys | `src/ocgcore/raceNames.ts`, `choices.ts`, `src/i18n/dynamic.ts`, 8 locale files | جدول 32 race وfallback؛ فحص locale keys السابق محفوظ | helper ضمن 16/16؛ اختبار i18n الشامل يتعثر فقط عند `duel.json.gz` | UNIT_VERIFIED للتسمية؛ prompt الحقيقي BLOCKED |
| Lobby presence capacity | `src/multiplayer/lobbyPresence.ts`, `lobby.ts`, test | راجعت ترتيب capacity قبل rate allocation وعدم تغيير max/interval | helper ضمن 16/16 وstrict TS | UNIT_VERIFIED؛ Nostr integration BLOCKED |
| Lobby watch identity and private signing | `src/multiplayer/lobby.ts`, `src/multiplayer/spectate.ts`, `tests/engine/lobby.test.ts` | مراجعة ساكنة تؤكد اختيار الهوية إذا كانت وحيدة والعودة `undefined` عند الالتباس؛ التوقيع لا ينشر | `lobby.test.ts` لم يعمل بسبب missing `nostr-tools/pure` | SOURCE_REVIEWED فقط؛ لا UNIT_VERIFIED لهذه المجموعة في هذه الجولة |
| Worker Auth/Routes/Relay/D1 | `worker/*.js`, schema/migration, engine tests | مراجعة HMAC/session/method/size/rate-limit/reciprocal reports/trigger behavior | 44/44 محلياً؛ `node --check` 8/8 scripts/worker | UNIT_VERIFIED محلياً؛ Cloudflare remote NOT TESTED |
| UI/scene lifecycle helpers | `src/ui/*`, scenes and scene tests | راجعت مجموعة scene tests ضمن runner البديل | scene tests included في مجموعة 203؛ لم تُثبت browser rendering | UNIT_VERIFIED للمساعدات فقط |

### ملاحظات الحدود

- الاختبارات المركزة الخمسة (selftestValidation, bitSelection, lobbyPresence, raceNames, setShuffleScope) اجتازت strict TypeScript المعزول، واجتازت مجموعة regression 16/16.
- لا يوجد تعديل منتج جديد في هذه الجولة. الأرشيف المرفق سبق أن احتوى إصلاح Lobby presence من الجولة السابقة؛ لا يُعاد نسبته على أنه إصلاح هذه الجولة.
- لم يتم التحقق من جميع التعديلات التاريخية عبر `npm test` الرسمية؛ `tsx` غير مثبت. مجموعة Node البديلة فشلت تحميل خمسة ملفات لأسباب اعتمادات/موارد مفقودة، ونجحت 198/203 فقط.


## 10. تعديلات الجولة السابعة (2026-11-21)

| التعديل | الملفات | التحقق المستقل | الحالة | حدود التحقق |
|---|---|---|---|---|
| TURN retry/cache and body deadline | `src/multiplayer/turnServers.ts` (جديد), `src/multiplayer/client.ts`, `tests/engine/turnServers.test.ts` | 6/6 tests؛ المجموعة الشبكية 27/27؛ strict TS helper PASS | UNIT_VERIFIED | لا Cloudflare credentials أو ICE/P2P حي |
| exact duel-bundle revision handshake | `src/multiplayer/duelRevision.ts` (جديد), `src/multiplayer/client.ts`, `tests/engine/duelRevision.test.ts` | 3/3 tests؛ format fails closed؛ body timeout covered | FIXED | لم يُنتج `duel.revision` بعد في build حقيقي، ولم يختبر عميلان |
| full duel revision input identity | `scripts/ocgcoreRuntimeIdentity.mjs` (جديد), `scripts/trim-ocgcore.ts`, `tests/engine/ocgcoreRuntimeIdentity.test.ts` | 3/3 tests على lockfile identity؛ syntax check للـtrim script | FIXED | لم ينفذ trim على بيانات OCGCore الفعلية بسبب غياب resources/dependencies |
| bounded JSON response consumers | `src/multiplayer/account.ts`, `profile.ts`, `ui.ts`, `src/i18n/cards.ts` | fetch/body helper tests 6 حالات؛ call-site syntax 12/12 | FIXED | call sites لم تُختبر مع browser أو remote APIs |

لا يُرفع أي تعديل من أعلاه إلى INTEGRATION_VERIFIED أو E2E_VERIFIED.


## 11. تعديلات الجولة الثامنة (2026-11-21)

| التعديل | الملفات | الفحص المستقل | الحالة | القيد |
|---|---|---|---|---|
| منع تخطي بناء أصل مفقود/فارغ عند تطابق stamp | جديد `scripts/stampedOutput.mjs`, `tests/engine/stampedOutput.test.ts`; تعديل `scripts/prepare-ocgcore.mjs`, `scripts/trim-ocgcore.ts` | `stampedOutput.test.ts` 5/5 على ملفات حقيقية مؤقتة؛ `node --check` للـMJS PASS؛ syntax transpile 15/15 | UNIT_VERIFIED | prepare/trim لم يشتغلا على OCGCore الحقيقي، لا build integration |

الاختبار يثبت صلاحية شرط التخطي فقط؛ لا يثبت أن المخرجات الناتجة عند إعادة التوليد صحيحة أو متوافقة مع OCGCore.


## مراجعة مستقلة لإعادة التنفيذ — 2026-11-21

مصدر العمل هو ZIP المرفق مستخرجاً في `/home/ubuntu/work/ygo-audit`؛ لا `.git` ولا recovery baseline. لذلك تعذرت مقارنة تاريخية كاملة لكل تغييرات المصدر، ولا يمكن إصدار patch موثوق.

التعديل الجديد الوحيد في المصدر هو `tests/engine/lobby.test.ts`: ينتظر 2100ms قبل presence الثانية في اختبار identity الملتبس، اتساقاً مع `allowPresence(..., interval=2000)`. بقي شرط fail-closed نفسه؛ `npm test` 787/787، والتصنيف UNIT_VERIFIED. لم تُغير قواعد المبارزة أو CDB/Lua أو توقعات الحالات الفاشلة.

أُنشئت أصول OCGCore من revisions المثبتة في `prepare-ocgcore.mjs`؛ hashes/counts في `PROJECT_TEST_RESULTS.md`. التحضير INTEGRATION_VERIFIED، لكن اختبارات OCGCore 11/19 والتكامل 38/54، لذا لا يصح وصف سلوك Core بأنه ناجح.

`npm run build` اجتاز TypeScript وVite (439 modules)، مع تحذير chunk >500KB؛ `dist` نحو 42MB. Chromium headless حمّل production preview ولم يرصد استثناء JavaScript؛ رسائل software WebGL/عتاد موجودة. هذا تحميل تطبيق وليس E2E للعب.

لم تختبر هذه الجولة عميلين مستقلين أو ICE/TURN حي أو Cloudflare/D1/Discord OAuth أو Android أو profiling طويل. `verify:original` تعطل لغياب `.recovery/original/src/engine/types.ts`. لم تُضف أسرار ولم يُتصل بالإنتاج. الحكم: بيئة البناء والبيانات تحققت، أما إصدار نهائي فيبقى غير جاهز حتى تفسير وإصلاح فشل التكامل وإغلاق الاختبارات الخارجية.


## تحقق إضافي — seed حتمي لاختبارات OCGCore (2026-11-21)

تعديل الاختبار الوحيد بعد مراجعة القسم السابق هو تمرير `DuelNetwork` ببذرة ثابتة إلى 15 استدعاء OCGCore في `tests/integration/ocgcore.test.ts` واستدعاء واحد في `tests/integration/cpu.test.ts`. هذه إضافة test-only لتحسين قابلية إعادة الإنتاج؛ لا تغيير في `src/` أو قواعد اللعبة أو التوقعات. callback `exchange` يمرر callback المحرك `answer()` مباشرة، ولم يُستبدل محرك WASM أو البيانات أو Lua.

تحقق مستقل بالتكرار على Node 24.22.3: OCGCore **12/19** في تشغيلين بالقائمة نفسها من 7 إخفاقات؛ integration **38/54** في تشغيلين بالقائمة نفسها من 16 إخفاقًا. لا تسجل المجموعة INTEGRATION_VERIFIED لمجرد أنها شغلت: هي **FAIL / INVESTIGATING**. `npm test` 787/787 و`npm run build` PASS، مع قيد تحذير chunk. لم يُغيّر أي assertion ولم يُخفَ فشل.

لا Git metadata ولا `.recovery/original`؛ لذلك لا يوجد diff تاريخي/patch يمكن نسبته بثقة إلى baseline أو تطبيقه عليه. الأرشيف المحدث تسليم تدقيق غير معتمد للإطلاق، وليس إعلان اكتمال.
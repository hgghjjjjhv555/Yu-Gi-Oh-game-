> **تحديث الحداثة — 2026-12-08:** هذا الملف لقطة تاريخية حتى CI #464 كما هو مذكور في عنوانه، ولا يمثل الحالة الحالية. راجع `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md` لإعادة بناء نقاط التدقيق الحوارية #800–#1013، و`AUDIT/RECONCILIATION_2026-12-08_CI886.md` لأحدث بوابات CI الفعلية. لا تخلط أرقام CI مع نقاط الحوار أو Phase 0–100. تبقى تفاصيل هذا التقرير صالحة كسجل تاريخي بحدودها، ولا تُستعمل وحدها لاتخاذ حالة حالية.
>
> **تصحيح الفروع — 18 ديسمبر 2026:** كان `audit/r6-forensic-2026-11-22` فرعاً منفصلاً عند إنشاء هذه اللقطة، لكنه حُذف لاحقاً مع الفروع الثانوية. أي إشارة إليه أو إلى مقارنة أشجاره في هذا التقرير توثيق تاريخي فقط؛ الفروع التي أعادها GitHub الآن هي `main` و`audit/engine-quality-roadmap-20261123` (#2). لا تستعمل نتائج R6 كدليل على #2 الحالي.

# التدقيق الشامل لمشروع YGO Duel Origins — لقطة تاريخية حتى CI #464

**تاريخ التقرير:** 26 نوفمبر 2026 UTC  
**تنبيه حداثة:** هذا التقرير لقطة تاريخية حتى CI #464، وليس بيان الحالة الحالي. أحدث تحقق مكتمل لاحقاً هو CI #484؛ راجع `AUDIT/PROJECT_INVENTORY.md` للأرقام والمخاطر الحالية.  
**المستودع:** https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-  
**فرع التدقيق المراجع:** audit/engine-quality-roadmap-20261123  
**HEAD عند بدء المراجعة:** 8b2f9cc37502589a62f995197fa959c0dbaa7c40  
**main عند بدء المراجعة:** dea523b07dc69c222358606f8c5887d98094d956  
**PR #2:** Draft، مفتوح وغير مدمج.

هذا ملف تجميعي يربط تقارير المراحل والكود والاختبارات وGitHub Actions. أرقام CI فيه تخص Workflow «Engine and Data Quality Gates»، ولا تعني رقم المرحلة الهندسية.

---

## 1. الخلاصة التنفيذية

المشروع انتقل من حزمة R6 التي كان تشغيل المحرك الحقيقي فيها محجوبًا في بيئة التدقيق، إلى فرع يحتوي اختبارات OCGCore/WASM حقيقية، Fuzz، مقارنة Core/Projection، CPU benchmark، Production Build وChromium Browser E2E.

آخر تشغيل كامل ناجح عند بدء هذا التقرير هو **CI #464** على Commit **8b2f9cc37502589a62f995197fa959c0dbaa7c40**. جميع خطواته نجحت، بما فيها تشغيل الاختبار الجديد لبطاقات Dark Hole وSangan وWitch وPeten الأصلية.

| المجال | الحالة المدعومة بالأدلة |
|---|---|
| Unit | 841/841 في CI #464 |
| Self-check للمحرك القديم | 60 مباراة؛ 34 فوز P0 و26 فوز P1 و0 تعادل |
| OCGCore/duel Integration | 118/118 |
| OCGCore Fuzz | 100/100 مبارزة مكتملة؛ 70,486/70,486 رد Prompt؛ صفر رد مرفوض أو بلا إجابة |
| Core/Projection | 70,586 Snapshot؛ صفر Chain/UID/Field mismatch في العينة |
| CPU benchmark | 100 مباراة / 50 زوجًا؛ Hard 81 فوزًا و19 خسارة، Normal 19 فوزًا و81 خسارة |
| Browser E2E | 12/12 حالة Chromium؛ Canvas 1440×900 |
| Card manifest | 3,208 معرفات فريدة |
| OCGCore Matrix | 94 نوع رسالة و17 review_required؛ ليست 17 Bug |
| Android/WebView/APK | غير متحقق عمليًا |
| Offline cold start | غير مثبت |
| Multiplayer على شبكتين/أجهزة حقيقية | غير مثبت بهذا التدقيق |
| كل مؤثرات كل البطاقات | غير مكتمل |

### تمييز المصطلحات

- «مرحلة #» تعني رقم تقرير هندسي، مثل المرحلة 76.
- «CI #» يعني رقم تشغيل Workflow؛ لهذا السجل 464 تشغيلًا من #1 إلى #464.
- نجاح Unit أو Harness لا يساوي OCGCore Runtime.
- Runtime proof لبطاقة واحدة لا يثبت كل بطاقات API نفسها.
- Fuzz لا يثبت كل القواعد أو كل التأثيرات.
- صورة Resolver خارجي ليست ملفًا محليًا ولا إثبات Fetch أو ترخيص.
- CI الملغى ليس فشل اختبار. وفشل Driver لا يعني تلقائيًا Bug في Core.

---

## 2. مصدر الحقيقة وحدود التاريخ

### Git والفروع

- Root Commit الحالي هو ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081 برسالة Add verified R6 project بتاريخ 22 نوفمبر 2026، وهو بلا Parent.
- فرع التدقيق كان يملك 497 Commit في تاريخه عند بدء المراجعة، ومقارنة GitHub أظهرت 496 Commit متقدمًا عن main و2 خلفه؛ الفرعان متباعدان.
- main بقي عند dea523b07dc69c222358606f8c5887d98094d956، وهو ليس رأس العمل الجاري.
- فرع audit/r6-forensic-2026-11-22 منفصل ويحتوي تاريخ تدقيق R6.
- PR #2 مفتوح Draft وغير مدمج.
- لم يُعدّل هذا التقرير main ولم يدمج PR.

### حدود ما قبل R6

Git الحالي يبدأ من استيراد حزمة R6؛ لا يحتوي تاريخ Git الأصلي قبلها. ملفات R4/R5/R6 والتقارير القديمة تعطي أدلة أرشيفية، لكنها لا تعوض Commits أصلية غير موجودة. لذلك يمكن إعادة بناء النتائج المدونة، لكن لا يمكن إثبات كامل التطوير القديم باستخدام git log.

هناك فجوات في ملفات المراحل: لا يوجد تقرير مستقل للمرحلة 0، ولا تقارير مستقلة في الشجرة للأرقام 20 و24 و29 و38، وبعض 1–18 ليست متاحة كل مرحلة على حدة. Phase21 يذكر أن المراحل 1–11 و14–18 موجودة في أرشيفات أقدم، والمرحلتان 12 و13 لهما ملاحظات إصلاح. هذا نقص في مصدر السجل وليس دليلًا على عدم حدوث تلك المراحل.

---

## 3. معنى الحالات

| الحالة | التعريف |
|---|---|
| مثبت | دليل مباشر من Writer/Parser/Runtime أو اختبار أو CI مناسب |
| منفذ | التعديل موجود في المصدر أو Commit، دون أن يثبت ذلك وحده صحته التشغيلية |
| مختبر | الاختبار نفذ بنجاح مع تحديد نوعه: Unit أو Harness أو Integration أو Browser |
| جزئي | السيناريو المحدد نجح، لكن المجال الأوسع لم يُغطَّ |
| غير متحقق | لم يظهر دليل تشغيل كاف |
| محجوب/لم ينفذ | لم يبدأ أو تعذر بسبب البيئة/البيانات |
| يحتاج مراجعة | تداخل أو حد أو تناقض يحتاج قرارًا، ولا يعني Bug |

---

## 4. تاريخ المنتج قبل تدقيق المحرك

وفق CHANGELOG:

| الإصدار | التاريخ | مضمون التغيير |
|---|---|---|
| 1.1.0 | 14 نوفمبر 2026 | OCGCore WebAssembly وProject Ignis Lua للمبارزات، تحسينات CPU والاختيارات وواجهة اللعب |
| 1.2.0 | 15 نوفمبر 2026 | Online Duel وNostr Lobby وغرف WebRTC |
| 1.3.0 | 15 نوفمبر 2026 | Portrait للهواتف وتحسين السرعة وقرارات CPU |
| 1.4.0 | 16 نوفمبر 2026 | تسع لغات ونصوص بطاقات وRTL عربي |
| 1.4.1 | 17 نوفمبر 2026 | إعادة تصميم الواجهة والبطاقات والموسيقى والمؤثرات |
| 1.4.2 | 18 نوفمبر 2026 | Relay/TURN واتصال الشبكات الصعبة |
| 1.4.3 | 19 نوفمبر 2026 | Deck import/export وتحسينات لمس الهاتف |
| 1.4.4 | 19 نوفمبر 2026 | Banlist مخصص للأونلاين وإصلاحات الهاتف |
| 1.5.0 | 19 نوفمبر 2026 | حسابات Discord وإحصاءات وLeaderboard |

هذه قائمة CHANGELOG وليست شهادة أن كل خدمة إنتاجية أو جهاز جُرّب حيًا.

---

## 4A. التدقيق النهائي قبل R6 — 21 نوفمبر 2026

هذا القسم يضيف خط أساس كان ينبغي فصله بوضوح عن مراحل 0–48 و49–76. مصدره الأساسي `AUDIT_FINAL_REPORT.md` وملحق الجولة النهائية في `PROJECT_TEST_RESULTS.md`، وليس Git history أصليًا؛ الأرشيف المدقق لم يحتوِ `.git`.

**الأرشيف المدقق:** `YGODuelOrigins-audited.zip`  
**SHA-256 المسجل:** `2ad6a0d632d0ecd293422edba64bbf6c0d9c3de92003c3b9c336b39bfd5c3a14`  
**بيئة الجولة النهائية:** Node.js 24.22.3، npm 11.19.1، Linux x64.

### خمسة عيوب أعيد إنتاجها وأصلحت قبل اعتماد الجولة النهائية

| ID | العيب المثبت | الإصلاح الموثق | الاختبار الذي يدعمه |
|---|---|---|---|
| DEF-01 | Trigger مقيد بمنطقة المصدر قد ينفذ بعد أن تغادر البطاقة تلك المنطقة؛ مثال Burning Algae تغادر GY قبل settle | إعادة فحص منطقة المصدر الحالية عند تنفيذ Trigger مع الاحتفاظ ببيانات الحدث اللازمة | حالات خروج البطاقة من GY وبقائها فيها |
| DEF-02 | `resetFieldState` يمحو `equipTo` قبل حفظ هدف Equip في الحالة السابقة | حفظ UID الهدف في `data.eqTo` قبل تصفير المرجع | Amplifier على Jinzo عند مغادرة Amplifier، مع التحقق من علاقة الهدف |
| DEF-03 | Fusion/Ritual كان يعتبر المستدعى صحيحًا قبل انتهاء نافذة إلغاء الاستدعاء | نقل تثبيت `properly=true` إلى ما بعد التأكد من عدم الإلغاء | Fusion ناجح، Fusion ملغى، Ritual ملغى، واستبعاد Fusion الملغى من Monster Reborn |
| DEF-04 | UID مجهول غير موجود في CARD_MAP يكسر فرز/عدّ Deck المحفوظة | فرز وعدّ آمنان والاحتفاظ بالمعرف المجهول لإصلاح يدوي بدل إسقاطه، مع tile توضيحي قابل للإزالة | حفظ Deck وفرزها وعدّها وبقاء UID المجهول |
| DEF-05 | وثائق Lobby لا تطابق قيم heartbeat/expiry/peer cap وحد عمر الحدث في الكود | تحديث الوثائق وإضافة اختبار يطابق الثوابت مع القيم الموثقة | `lobbyDocs.test.ts`؛ لا يثبت اتصال Relay حيًا |

### نتائج الاختبارات النهائية — 21 نوفمبر

| الفحص | النتيجة | حدود الإثبات |
|---|---:|---|
| `npm ci --no-audit --no-fund` | PASS؛ 58 حزمة | ظهر تحذير npm 11 بشأن موافقة postinstall لـesbuild؛ الاختبار والبناء اجتازا على Linux x64 |
| `npm test` | 797/797 PASS | Unit/regression suite؛ لا يثبت كل قاعدة أو تشغيل واجهة |
| `npm run check` | 60/60 مباراة | المحاكي المحلي، لا OCGCore؛ P0=34، P1=26، Draw=0، متوسط 12.7 دور |
| `npm run test:ocgcore` | 19/19 PASS | OCGCore/WASM بالأصول المثبتة؛ 3,343 CDB records من 14,714 المصدرية و2,683 Lua scripts؛ سيناريوهات مختارة وليست كل البطاقات |
| `npm run test:integration` | 54/54 PASS | تكامل محلي بمزيج من WASM والأصول والـfixtures؛ لا يثبت WebRTC/Relay أو أجهزة مستقلة |
| `tsc -p tsconfig.json --noEmit` | PASS | TypeScript semantic check للـtsconfig الافتراضي |
| `npm run build` | PASS | تحذير بعض chunks أكبر من 500KB؛ لا profiling |
| `npm audit` و`npm audit --omit=dev` | صفر advisories معروفة وقت التشغيل | ليست ضمانة دائمة لانعدام الثغرات |
| Regression المستهدف | 113/113 PASS | مشمول ضمن suite الوحدة النهائي |
| `npm run coverage` | **BLOCKED جزئيًا، ليس PASS** | Smoke شغّل 2,408 بطاقة تأثير دون خطأ؛ Fuzz شغّل 300 مباراة بمتوسط 15.4 دور ورصد 818 بطاقة ذات تأثير؛ توليد التقرير الكامل توقف لغياب `game-data/online-cards.json` |

### تسلسل المحاولات السابقة والنتيجة النهائية

سجلات `PROJECT_TEST_RESULTS.md` و`REMAINING_RISKS.md` تحتفظ بلقطات أقدم من 21 نوفمبر، منها:
- بيئة Node22 دون dependencies/OCGCore data، حيث كانت npm test وbuild وWASM blocked.
- لقطة وسيطة بعد تجهيز البيانات أظهرت OCGCore 12/19 وIntegration 38/54 مع إخفاقات متكررة. صنفت حينها FAIL/INVESTIGATING لا BLOCKED.
- بعدها جاء `AUDIT_FINAL_REPORT.md` ببيئة Node24 نظيفة وأصول pinned ونتيجة نهائية 19/19 و54/54، إضافة إلى 797/797 Unit وbuild وtsc PASS.

**الاعتماد التاريخي:** نتيجة التقرير النهائي 21 نوفمبر هي المرجع المقبول لتلك الجولة، وتسبقها المحاولات الفاشلة في التسلسل بدل محوها. لا تُنسب الإخفاقات الوسيطة إلى المحرك بعد أن نجحت suite النهائية على الأصول نفسها، لكن لا ينبغي حذف تاريخها.

### ما بقي غير متحقق في تقرير 21 نوفمبر

لم تُنفذ تفاعلات Browser E2E/لمس/قارىء شاشة/RTL كاملة، ولا Android فعلي، ولا WebRTC/ICE/STUN/TURN عبر شبكتين مستقلتين، ولا Cloudflare/D1/Discord/OAuth بعيد، ولا coverage report كامل، ولا profiling طويل المدى. هذه ليست PASS في تلك الجولة.


## 5. مراجعة المراحل 0–48

### المراحل 0–18

| المرحلة | الدليل المتاح | الحكم |
|---:|---|---|
| 0 | لا يوجد تقرير Phase 0 أو CI 0 في المستودع | غير متوفر |
| 1 | مذكورة ضمن الأرشيفات السابقة في Phase21؛ لا تقرير منفصل هنا | أرشيفي |
| 2 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 3 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 4 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 5 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 6 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 7 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 8 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 9 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 10 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 11 | لا تقرير مستقل قابل للمطابقة | أرشيفي |
| 12 | توجد REPAIR_NOTES_PHASE12.md، وPhase21 يقول إن ملاحظات الإصلاح وآثارها بقيت في الأرشيفات اللاحقة | سجل إصلاح، لا Git history أصلية |
| 13 | توجد REPAIR_NOTES_PHASE13.md مع ملاحظات الإصلاح | سجل إصلاح، لا Git history أصلية |
| 14 | Phase21 يضعها ضمن الأرشيف السابق، دون تقرير مستقل هنا | أرشيفي |
| 15 | تحسين التنقل/السحب في محرر Deck؛ Phase21 يذكر pointerId والاتجاه وإلغاء pointercancel | مصدر محفوظ؛ لا يثبت لمس جميع الهواتف |
| 16 | صعوبة CPU كانت تصل إلى إعداد المبارزة ولا تصل إلى سياسة OCGCore الحية؛ المرحلة 25 عالجت الربط مصدريًا لاحقًا | عيب تاريخي موثق، أصلح مصدره لاحقًا |
| 17 | لا تقرير مستقل كافٍ ولا وصف يسمح بإسناد نتيجة اختبار | غير متحقق |
| 18 | Phase21 يصف 16–18 كتدقيقات دون ادعاء تغييرات مصدرية | تدقيق أرشيفي |

### المراحل 19–48

| المرحلة | الإنجاز / النطاق | نتيجة التحقق وحدوده |
|---:|---|---|
| 19 | حفظ Decks، Cache صور، مؤقتات محرر Deck، اختيارات OCGCore، موسيقى ونتائج/فرز | آثار مصدرية واختبارات مركزة؛ لم تعمل npm test وbuild الرسميتان في بيئة Phase21 |
| 20 | sceneWait وربط انتظار المشاهد وBootScene | Phase21 يثبت وجود التعديلات في أرشيف المرحلة 20؛ لا تقرير مستقل |
| 21 | مطابقة عكسية للأرشيفات 12–20 | اختبارات مساعدة 16/16 وnode syntax؛ البيئة Node22 دون npm test أو build رسمي |
| 22 | sceneTween وإغلاق LoadingScreen ودورة حياة DuelScene | 15/15 اختبارًا مركزًا؛ لا يثبت Phaser على هاتف |
| 23 | إصلاح اشتراكات Relay ومرشحات Nostr، ترتيب علامة SEEN بعد حفظ Deck، وخرائط CARD_MAP/TOKENS ذات prototype عادي | اختبارات Node مركزة؛ لا Cloudflare حي ولا build كامل وقت الجولة |
| 24 | لا يوجد AUDIT_PHASE24.md؛ مذكورة كقاعدة قبل Phase25 | سجل مستقل غير متوفر |
| 25 | تمرير صعوبة CPU إلى OCGCore وسياسة قرار مستقلة مع حماية قانونية الرد | تنفيذ واختبارات سياسة مصدرية؛ WASM الحقيقي لم يعمل في هذه الجولة |
| 26 | فصل Unit عن Integration ونقل الاختبارات المعتمدة على ملفات OCGCore المولدة إلى طبقة Integration | تغيير تنظيم scripts/paths؛ npm الرسمي وWASM لم يُشغلا |
| 27 | حفظ سياق البطاقة في السلاسل الإلزامية وإزالة استبعاد وحوش CPU من ردود السلاسل | إصلاح مصدري؛ Monster response ظل heuristic |
| 28 | Worker/Accounts/D1/Relay: تطابق تقارير النتائج، إحصاءات المعاملات، حدود الرسائل بالبايتات، حد الاتصالات وUpgrade header | اختبارات محلية/mock؛ لا نشر Cloudflare ولا D1/Discord/TURN حي |
| 29 | لا يوجد تقرير مستقل؛ Phase30 تشير لقاعدة مرحلة 29 | سجل مستقل غير متوفر |
| 30 | Signed spectator host challenge، Catch-up/Replay وقيود overflow | Harness معزول؛ لا Relay/WebRTC حي |
| 31 | إنهاء PrivateRoom وتنظيف Lockstep وحراسة peer reservation | Mock harness 9/9؛ لا WebRTC فعلي ولا reconnect |
| 32 | Watchdog/Lockstep بعد تعليق الصفحة | Harness 22/22؛ لا استعادة عملية مقتولة أو Duel state بعد process death |
| 33 | محقق مركزي لعقود Prompt/Response وأنواع الاختيار | Harness 22/22 مع mock؛ لا WASM Runtime |
| 34 | تجميع مراجعة المراحل 30–33 وتحديث سجل المخاطر | إصلاحات مصدرية/harness، مع إبقاء WebRTC وOCGCore الحقيقي وAndroid مفتوحة |
| 35 | Bundle validation: Passcodes المكررة/غير الصحيحة، Lua paths، Bundle الفارغة/المبتورة | 6/6 Node tests مركزة؛ لا npm test أو WASM |
| 36 | CDB fixed-width integer bounds وحماية ABI overflow/underflow | 8/8 و14/14 اختبارات مساعدة؛ npm test وWASM blocked |
| 37 | timeout أثناء تنزيل جسم OCGCore وتنظيف lifecycle | 17/17 اختبارات مركزة وstrict typecheck helper؛ لا OCGCore Runtime |
| 38 | لا يوجد AUDIT_PHASE38.md | سجل مستقل غير متوفر |
| 39 | تدقيق Token/Passcode classification | مصدر وUnit helper؛ لا تغطية كل Token effects |
| 40 | Counters source/Projection sync | Harness محدود؛ لا Runtime شامل |
| 41 | Equip/Target references | Harness مصدر محدود |
| 42 | Query Snapshot/Equip/Target والهوية | Source/projection؛ لا WASM حي |
| 43 | تنظيف علاقات Equip/Target | 17/17 Harness/Unit؛ لا تكامل حي وقتها |
| 44 | DRAW ومواقع البطاقات/Snapshot | 21/21 Harness؛ لا WASM Runtime |
| 45 | هوية البطاقات المغلقة/code=0 | 22/22 Projection harness؛ لا Core Runtime proof |
| 46 | shuffle hand/extra والحفاظ على UID | 28/28 Projection harness؛ لا npm test شامل |
| 47 | SHUFFLE_SET_CARD/SWAP وإعادة ترتيب الرسائل واللقطات | 38/38 Projection harness؛ npm test الرسمي وtypecheck الكامل غير مثبتين |
| 48 | long-press وسلوك لمس البطاقة عند حركة الإصبع | 14/14 اختبارات معزولة وtypecheck للمساعد؛ لا جهاز Android |

**حكم هذا الجزء:** المراحل 19–48 حفظت إصلاحات كثيرة ومفيدة في واجهة اللعب وWorker وProjection، لكن أغلبها لم يكن وحده دليلًا على صحة OCGCore/WASM والرسائل الحية. لذلك كان الانتقال إلى بوابات Node24/WASM في المرحلة 54 ضروريًا.

---

## 6. المراحل 49–76: اختبارات المحرك الفعلية

| المرحلة | الموضوع | CI والنتيجة | حد الإثبات |
|---:|---|---|---|
| 49 | جرد بيانات البطاقات وProhibition/ANNOUNCE_CARD | CI run 45197631324؛ Unit 816/816؛ self-check 60/60؛ Integration 55/55؛ Build وManifest | Runtime محدد لإعلان البطاقة؛ خط أساس للتغطية |
| 50 | CPU تكتيكي ومصفوفة رسائل OCGCore | CI run 45201789177؛ Unit 817/817؛ Integration 57/57؛ Build؛ Manifest 3,208 | تحسينات تكتيكية محدودة. ملاحظة: عنوان CI في النص يختلف عن run ID في الرابط، وسجل Actions هو المرجع |
| 51 | فصل CHAIN_DISABLED عن CHAIN_NEGATED | CI run 45211109725؛ Unit 817/817؛ Integration 58/58 | حالة تعطيل الأثر مقابل إبطال التفعيل |
| 52 | REMOVE_CARDS وحماية UID/العلاقات | CI run 45212052595؛ Unit 818/818؛ Integration 58/58 | حذف متعدد ومواقع/علاقات محددة |
| 53 | CONFIRM_EXTRATOP | CI run 45212774599؛ Unit 819/819؛ Integration 58/58 | دعم عرض محدود؛ لا يثبت أن كل بطاقة ذات API قابلة للعب |
| 54 | OCGCore Fuzz وخط أساس CPU وCore/Projection | CI #82؛ 25 مبارزة Fuzz و24 benchmark | بداية اختبار WASM حي؛ Hard/Normal one-ply heuristic |
| 55 | chain metrics ورابطان وخطة الهاتف | CI #90؛ Fuzz 25/25 وIntegration 58/58 | تصحيح قياس السلسلة؛ خطة هاتف لا اختبار هاتف |
| 56 | Book of Moon/negation lifecycle وFuzz100/Benchmark100 | CI #106؛ Unit824؛ Integration60 | تحسين legality وردود CPU |
| 57 | Runtime Prompts وUID | CI #131؛ Unit834؛ Integration66؛ Fuzz100 | ANNOUNCE_ATTRIB وROCK_PAPER_SCISSORS حيان؛ SORT_CHAIN تأخر حتى Phase61 |
| 58 | 4-link chain وCounter Trap costs | CI #134؛ Integration67؛ Fuzz100 | أربعة روابط وتكاليف وإبطال على WASM الحقيقي |
| 59 | Shrink داخل Damage Step | CI #145؛ Integration68؛ Unit834؛ Fuzz100 | سكربت Shrink الأصلي |
| 60 | Rush Recklessly داخل Damage Step | CI #148؛ Integration69؛ Unit834؛ Fuzz100 | سكربت Rush Recklessly الأصلي |
| 61 | SORT_CHAIN/Chains/Triggers/Equip/Target/UID ورسائل Runtime | CI #167 وما تلاه من #180/#190/#195/#203/#209/#223/#225/#232/#237/#239/#241/#246/#251/#253/#256/#259/#265/#277/#281/#283/#288/#294/#305 | أكثر مرحلة بها متابعات متعددة؛ تفاصيل أدناه |
| 62 | Fusion Target selection في Deck Zane/Power Bond | CI run 45462890345 | كشف اختيار أول Candidate بدل التقييم؛ إصلاح Deck-specific |
| 63 | Fusion material conservation/Overdragon | CI #326؛ Unit836؛ Integration101 | اختيار مادة خامسة إذا حسّنت ضغط الهجوم مع حد LP آمن |
| 64 | Time Wizard resource preservation | CI #340؛ Unit837؛ Integration103؛ Fuzz100 | سياسة ATK proxy بعتبة 1.5×؛ محدودة ببطاقة واحدة |
| 65 | Doom Lord once-per-turn preservation | CI #374؛ Unit838؛ Integration107؛ Fuzz100؛ Benchmark100 | يحفظ التأثير ضد هدف ضعيف ويستخدمه ضد تهديد أقوى |
| 66 | Lava Golem/Marik CPU evaluation | CI #384 النهائي، ثم #389/#391 | Regression أحمر قبل الإصلاح؛ #379–#383 كانت Driver issues لعقد Prompt وليس عيب Core مثبت |
| 67 | Mixed Mandatory/Optional Triggers بالسكربتات الأصلية | CI #391؛ Unit838؛ Integration109 | Dark Hole + Sangan + Witch + Peten؛ ثمانية Trigger links بالإضافة إلى Dark Hole |
| 68 | Core/Projection chain snapshots | CI #395 | 6,991 active links مطابقة؛ 35 raw-history differences معروفة |
| 69 | DECK_TOP Runtime عبر Convulsion of Nature | CI #399؛ Integration110 | Core Writer/offset/payload مثبت |
| 70 | DECK_TOP projection lifecycle | CI #414؛ Unit840؛ Integration112 | الهوية المعلنة فقط؛ بقية Deck مخفية وإبطال الكشف عند transitions |
| 71 | Browser/Phaser E2E | CI #419؛ 12/12 Chromium | Desktop 1440×900؛ Projection markers مزروعة |
| 72 | SELECT_DISFIELD/Ground Collapse | CI #423؛ Unit841؛ Integration113 | SELECT_PLACE ثم SELECT_DISFIELD؛ FIELD_DISABLED mask مطابق؛ حالة MZONE |
| 73 | SELECT_COUNTER/Armor Exe | CI #427؛ Unit841؛ Integration114 | counters [1,0]؛ Core قبل دون RETRY؛ Snapshot [0,1] |
| 74 | ANNOUNCE_RACE/The Regulation of Tribe | CI #438؛ Unit841؛ Integration115 | Dragon announced وHINT_RACE مطابق؛ منع هجوم Dragon |
| 75 | ANNOUNCE_NUMBER/Wall of Revealing Light | CI #444؛ Unit841؛ Integration116 | 2000 يعيد index=1 وHINT_NUMBER=2000؛ LP 8000→6000 |
| 76 | SELECT_SUM/The Puppet Magic of Dark Ruler | CI #449؛ Unit841؛ Integration117 | مجموع Level 6؛ 4+2 و3+3 صالحان و4+3 مرفوض؛ no RETRY |

### 6.1 تفاصيل متابعات المرحلة 61

| CI | ما ثبت |
|---|---|
| #167 | SORT_CHAIN Runtime وسلسلة متعددة الروابط مع تكاليف/إبطال وEquip/Target |
| #180 | SWAP وتغير sequence/UID |
| #190 | الفصل بين SUMMONING وSUMMONED ومنع UI success بعد استدعاء ملغى |
| #195 | CHAINED chain_size وHAND_RES/RPS متعدد الجولات وتثبيت Wrapper/Core |
| #203 | CARD_SELECTED من Lua HintSelection؛ locations فقط دون Passcode |
| #209 | RANDOM_SELECTED من Group.RandomSelect؛ recipient/location دون هوية |
| #223 | SEGOC الأربع مجموعات |
| #225 | PLAYER_HINT ADD/REMOVE |
| #232 | MATCH_KILL قبل WIN عند ضربة مباشرة قاتلة |
| #237 | CARD_SELECTED من Attack Processor |
| #239 | عكس أولوية turn-player |
| #241/#246 | Quick Effect ضد Trigger واختيار رابط من عدة روابط |
| #251/#253 | Triggers عبر الطرفين ومجموعات Mandatory |
| #256/#259 | Quick Effects بكلف Discard وLP |
| #265/#277 | Quick Effect بعد Optional Trigger وMISSED_EFFECT/خصوصية اليد |
| #281/#283 | AI_NAME/SHOW_HINT debug-only وQuick Effects متقاطعة |
| #288/#294/#305 | target re-entry، face-down banish/return، Equip/Target عبر نقل السيطرة |

### 6.2 تصنيف 17 رسالة review_required

العدد 17 ليس Bug count. المراجعة المصدرية تفرق بين Writer فعلي، Parser payload، Marker، حالة API، Tag Duel غير مدعوم، أو نوع لا يظهر له Writer في Core المثبت. من الحالات المثبتة أو المصنفة:
- ANNOUNCE_ATTRIB وROCK_PAPER_SCISSORS وSORT_CHAIN لها Runtime evidence.
- CHAINED/HAND_RES payloads مثبتة.
- CARD_SELECTED له مسار Lua ومسار Attack Processor.
- RANDOM_SELECTED يثبت recipient وموقع Set دون كشف Passcode.
- PLAYER_HINT وMATCH_KILL مثبتان.
- SUMMONING/SUMMONED markers مفصولة في Adapter.
- TAG_SWAP موجود لمسار Tag Duel، لكن اللعبة الحالية 1v1.
- CREATE_RELATION/RELEASE_RELATION لا Writer مثبت لهما في Core المثبت؛ العلاقات تُصالح من Query Snapshot.
- CUSTOM_MSG وREFRESH_DECK وREQUEST_DECK وSTART لا Writer مثبت؛ WAITING حالة API/session.

---

## 7. آخر تقدم بعد المرحلة 76: CI #450–#464

يوجد اختبار جديد في رأس الفرع بعنوان:

**Dark Hole queues original EVENT_TO_GRAVE triggers through PointEvent across both controllers**

يستخدم Dark Hole وSangan وWitch of the Black Forest وPeten the Dark Clown وMystic Tomato من CDB/Lua الأصلية للحزمة المثبتة. لا يستبدل السكربتات الأصلية بـfixtures.

يتتبع:
1. تفعيل Dark Hole.
2. مجموعتي Mandatory بين turn-player/opponent.
3. مجموعتي Optional بين turn-player/opponent.
4. CHAINING/CHAINED/CHAIN_SOLVED/CHAIN_END.
5. SELECT_PLACE وSELECT_POSITION وSELECT_CARD.
6. Peten SelfBanish والاستدعاء من Deck.
7. البحث إلى اليد وقياس baseline بعد السحب الافتتاحي.
8. عدم حدوث RETRY في السيناريو.

### علاقته بالمرحلة 67

- Phase67 يختبر حالة أوسع عدديًا: Dark Hole + ثمانية Trigger links، مع Peten×2 لكل متحكم، ويثبت المجموعات الأربع وحل الروابط ونتيجة استدعاء Peten.
- الاختبار الجديد يختبر Dark Hole + ستة Trigger links، مع Peten واحد لكل لاعب، لكنه يضيف chronology أدق لطلبات الاختيار ومطالبات المنطقة/الموضع والبحث وHand baseline.
- هناك تداخل واضح في البطاقات وPointEvent، لكنه ليس مطابقًا تمامًا في Assertions. لا أسجله كميزة Mixed Triggers مستقلة بلا تحفظ.
- القرار التالي هو مراجعة ما الذي يضيفه الاختبار الجديد فعلًا؛ ثم إما الاحتفاظ بالحالتين مع توثيق scope، أو دمج Assertions الفريدة في اختبار واحد دون حذف التغطية.

لا يوجد ملف AUDIT_PHASE77_AR.md عند HEAD الذي تمت مراجعته. لذلك أسجلها كـ**مرشح المرحلة 77: اختبار منفذ ومختبر في CI #464، لكن تقرير المرحلة المستقل وتحديث ملفات CURRENT_STATE/NEXT_STEPS لم يُنجزا بعد**.

### سلسلة فشل #453–#463 قبل نجاح #464

الإخفاقات التي أمكن تتبعها في السجل الأخير تركزت في Integration Driver: توقع ترتيب/نوع Prompt، SELECT_PLACE، SELECT_POSITION، وعدد البحث مع سحب افتتاحي. تمت معالجة افتراضات Driver عبر عدة commits، ثم اجتاز CI #464 جميع الاختبارات. لا يوجد ما يسمح بتحويل هذه الإخفاقات إلى عيب Core مثبت؛ لكنها تبقى في التاريخ ولا تُحذف.

---

## 8. CI #464: النتائج التفصيلية

**الرابط:** https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45821897334  
**Commit:** 8b2f9cc37502589a62f995197fa959c0dbaa7c40  
**النتيجة:** success. جميع خطوات الـworkflow الـ19 نجحت.

| البوابة | نتيجة CI #464 |
|---|---:|
| Unit | 841/841 |
| Self-check | 60/60؛ P0=34؛ P1=26؛ Draw=0 |
| OCGCore/duel Integration | 118/118 |
| Fuzz | 100/100 مبارزة مكتملة |
| Prompts | 70,486/70,486 رد مقبول؛ 0 reject؛ 0 unanswered |
| Field/Chain snapshots | 70,586 |
| Core/Projection active links | 6,991/6,991 |
| Raw history differences | 35 |
| Chain mismatch | 0 |
| UID MOVE checks | 7,111؛ 0 mismatch |
| Projected cards checked | 2,856,506؛ 0 field-state mismatch |
| Negative Core LP snapshots | 74؛ diagnostic only |
| Unique observed card codes | 653؛ ليست عدد البطاقات التي ثبتت كل تأثيراتها |
| CPU benchmark | 100/100 مباراة؛ 50 زوجًا |
| Hard | 81 win / 19 loss / 0 draw؛ average 0.3401 ms؛ p95 1.1356 ms |
| Normal | 19 win / 81 loss / 0 draw؛ average 0.2919 ms؛ p95 1.1330 ms |
| Browser E2E | 12/12 |
| Browser | Chromium / Playwright 1.65.1 / Canvas 1440×900 / pageErrors=[] |
| Card manifest | 3,208 unique IDs |
| Runtime Catalog / Tokens | 3,155 / 37 |
| OCGCore data | 3,343 CDB rows / 2,683 Lua scripts |
| CDB matches | 3,183 exact / 16 name-only unverified / 9 missing-unavailable |
| Exact Lua direct scripts | 2,537 |
| Exact-CDB required script missing | 0 |
| Arabic names/text | 3,190؛ 11 missing Passcode mappings؛ 7 records without Passcode |
| Source image refs / Local image matches | 775 / 3 |
| OCGCore Matrix | 94 types / 17 review_required |
| Artifact | 15117703982؛ 855,189 bytes |

**حدود:** الـCPU benchmark داخلي؛ Hard/Normal ما زالا one-ply heuristic. Browser E2E يزرع Projection markers في Vite/Phaser، ولا يحاكي جميع انتقالات Core الحية. لا Android ولا WebView ولا قياس PSS/RSS/FPS/حرارة ولا APK نهائي. كما لا يوجد إثبات Offline cold start أو شبكتين WebRTC فعليتين في هذا التشغيل.

---

## 9. الاختبارات حسب المجال

| المجال | ما ثبت | ما لم يُغلق |
|---|---|---|
| Prompts | حالات أصلية لـANNOUNCE_CARD/ATTRIB/RACE/NUMBER وSELECT_COUNTER/DISFIELD/SUM ورسائل فرز واختيار متعددة | كل APIs وكل بطاقات استخدامها ليست مغطاة |
| Chain | عدة روابط، costs، negation/disabled، SEGOC، Quick Effects، Trigger groups | جميع Rulings والتوقيتات وكل CardScripts ليست مغطاة |
| Field/UID | MOVE/SHUFFLE/SWAP وEquip/Target/target re-entry/Deck-top | P1-02 لا يزال جزئيًا عبر كل الحالات الممكنة |
| CPU | Book of Moon وTime Wizard وDoom Lord وLava Golem وVolcanic Shell وPower Bond/Overdragon | ليست استراتيجية شاملة ولا بحثًا عميقًا |
| Data | Manifest/CDB/Lua/Token matching | 16 name-only و9 missing/unavailable و775 image refs، مع مراجعة تراخيص/جلب |
| Browser | Chromium E2E 12/12 لـDECK_TOP | Desktop فقط، لا Android/rotations |
| Multiplayer | Source tests/Harness للغرف والمشاهدة والرسائل | لا WebRTC/TURN/Nostr live ولا reconnect لنفس OCGCore state |
| Offline | Cache/image paths مصدرية | لا cold offline start كامل |
| Android | تحسينات مصدرية للمس وcache وخطة قياس | لا WebView فعلي ولا APK ولا RAM/FPS/thermal metrics |

---

## 10. القضايا المفتوحة وترتيب الأولويات

### P1-01: Prompts والرسائل

- الاستمرار في Writer → Parser/Serializer → Adapter → Runtime.
- اختيار API غير مثبت ببطاقة أصلية وصف CDB/Scripts متوفرين في Bundle الحالية.
- لا إضافة Handler لمجرد 17 review_required.
- اختبار كل حالة يثبت نطاقه فقط، مثل Dragon واحد أو 2000 LP أو Level sum 6.

### P1-02: Core مقابل Projection

- Fuzz الأخير لم يرصد mismatch ضمن snapshots المحددة.
- 6,991 active chain links متطابقة؛ 35 اختلاف Raw-history معروفة في العدّ التاريخي حتى CHAIN_END.
- مطلوب مواصلة مراجعة الانتقالات والمناطق والـUID والعلاقات والسرية، وعدم استنتاج إغلاق شامل من عينة Fuzz.

### CPU

- السياسة الحالية one-ply heuristic مع Deck-specific guards.
- كل توسعة تبدأ بRegression أحمر على Prompt حقيقي قبل أي تعديل.
- لا تكرر Power Bond/Overdragon أو Time Wizard أو Doom Lord أو Lava Golem أو Volcanic Shell دون اختلاف جوهري مثبت.

### Android/Offline/Multiplayer

- Android يحتاج WebView فعليًا وقياس أداء/ذاكرة/لمس/اتجاه الشاشة.
- Offline يحتاج حزم CDB/Lua/صور/نصوص محلية وتحديثات وسلامة وترخيص.
- Multiplayer يحتاج عميلين مستقلين، شبكتين، NAT/ICE/TURN، قطع واستئناف.
- Worker يحتاج Preview/Production وربط D1 migrations/Secrets.

---

## 11. ما ينبغي فعله تاليًا

1. توحيد CURRENT_STATE.md وNEXT_STEPS.md وAUDIT_MASTER_FINDINGS.md وENGINE_QUALITY_ROADMAP_AR.md مع CI #464، وتسجيل اختبار Dark Hole الأخير وحدوده.
2. توثيق مرشح المرحلة 77 إذا اعتمدت المرحلة رسميًا، مع بيان تداخله مع المرحلة 67.
3. تقرير هل الاختباران يجب أن يبقيا منفصلين أم تُدمج Assertions الفريدة دون إضعاف عدد الروابط/Trigger coverage.
4. العودة إلى P1-02 واختيار انتقال واحد غير مغطى بعد مراجعة Raw Core messages/Snapshots.
5. بعد ذلك فقط اختيار Prompt/Message جديد لـP1-01 أو CPU Deck-specific case.
6. تأجيل Android/APK/Offline التام حتى استقرار المحرك والقياس الفعلي.

**لا أوصي الآن ببدء AI search أعمق أو APK قبل توحيد الأدلة واستكمال P1-02.**

---

## 12. مشاكل في توثيق المشروع الحالي

- رأس CURRENT_STATE.md يعرض CI #444، رغم أن الملف يضم Phase76/CI449 والفرع تقدم إلى CI464.
- رأس NEXT_STEPS.md قديم، وفيه مهمة Dark Hole الأصلية كأنها تنتظر التحقق؛ اختبار أحدث موجود ونجح في CI464.
- ENGINE_QUALITY_ROADMAP_AR.md يتوقف عند المرحلة 76؛ لا تقرير مرحلة 77.
- Phase50 يحتوي اختلافًا بين label CI والرابط: النص يعرض 45203501858 بينما URL يشير إلى run ID 45201789177؛ يجب تصحيح التوثيق بالاعتماد على سجل Actions الفعلي.
- ملفات المراحل القديمة ذات الفجوات لا تسمح بإعادة إنشاء كل اختبار قبل R6 من Git history.

---

## 13. أوامر التحقق الرسمية

بحسب package.json وquality-gates.yml، workflow Node24 يشغّل:

- npm ci
- npm run prepare:ocgcore
- npm run test:unit
- npm run check
- npm run test:integration
- npm run fuzz:ocgcore -- 100 20261123
- npm run benchmark:ocgcore -- 100 20261123
- npm run build
- npm run test:browser
- npm run audit:cards
- npm run audit:ocg-messages

لم أشغّل هذه الأوامر محليًا؛ نتائج CI المذكورة هي نتائج GitHub Actions على runner Node24.

---

## 14. ملحق A — فهرس كل تشغيل CI من #1 إلى #464

الجدول التالي يسرد تشغيلات Workflow Engine and Data Quality Gates التي ظهرت عند إنشاء التقرير. يحتوي كل صف على رقم CI ورقم GitHub Run الفعلي والرابط والوقت والـCommit والفرع والنتيجة. الإلغاءات لا تُحسب فشلًا.

**الإجمالي: 464 تشغيلًا؛ نجاح 148؛ فشل 156؛ إلغاء 160.**

| CI | GitHub Run ID | بدء UTC | Commit | الفرع | النتيجة |
|---:|---:|---|---|---|---|
| 1 | [45192857093](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45192857093) | 2026-11-23 14:18:53 UTC | 8d8a24fe2390 | audit/engine-quality-roadmap-20261123 | failure |
| 2 | [45192876087](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45192876087) | 2026-11-23 14:18:59 UTC | 8d8a24fe2390 | audit/engine-quality-roadmap-20261123 | failure |
| 3 | [45193190439](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193190439) | 2026-11-23 14:20:43 UTC | 7390fe2dc7c2 | audit/engine-quality-roadmap-20261123 | cancelled |
| 4 | [45193201719](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193201719) | 2026-11-23 14:20:47 UTC | fcae06402007 | audit/engine-quality-roadmap-20261123 | cancelled |
| 5 | [45193212046](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193212046) | 2026-11-23 14:20:50 UTC | fcae06402007 | audit/engine-quality-roadmap-20261123 | cancelled |
| 6 | [45193212202](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193212202) | 2026-11-23 14:20:50 UTC | 470cfd555916 | audit/engine-quality-roadmap-20261123 | cancelled |
| 7 | [45193218719](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193218719) | 2026-11-23 14:20:52 UTC | 4076a61ff23a | audit/engine-quality-roadmap-20261123 | cancelled |
| 8 | [45193221174](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193221174) | 2026-11-23 14:20:53 UTC | 470cfd555916 | audit/engine-quality-roadmap-20261123 | cancelled |
| 9 | [45193224361](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193224361) | 2026-11-23 14:20:54 UTC | e6e17df47388 | audit/engine-quality-roadmap-20261123 | cancelled |
| 10 | [45193230233](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193230233) | 2026-11-23 14:20:57 UTC | 66e2d43e8379 | audit/engine-quality-roadmap-20261123 | cancelled |
| 11 | [45193238093](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193238093) | 2026-11-23 14:20:59 UTC | b453df2b92f5 | audit/engine-quality-roadmap-20261123 | cancelled |
| 12 | [45193241430](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193241430) | 2026-11-23 14:21:01 UTC | 66e2d43e8379 | audit/engine-quality-roadmap-20261123 | cancelled |
| 13 | [45193245175](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193245175) | 2026-11-23 14:21:02 UTC | b429fdb4aa81 | audit/engine-quality-roadmap-20261123 | cancelled |
| 14 | [45193253792](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193253792) | 2026-11-23 14:21:05 UTC | ef39dcf53146 | audit/engine-quality-roadmap-20261123 | failure |
| 15 | [45193265097](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193265097) | 2026-11-23 14:21:08 UTC | ef39dcf53146 | audit/engine-quality-roadmap-20261123 | failure |
| 16 | [45193584666](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193584666) | 2026-11-23 14:22:54 UTC | 9131422594ec | audit/engine-quality-roadmap-20261123 | failure |
| 17 | [45193597448](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45193597448) | 2026-11-23 14:22:58 UTC | 9131422594ec | audit/engine-quality-roadmap-20261123 | failure |
| 18 | [45194049098](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45194049098) | 2026-11-23 14:25:30 UTC | d2fb715a261c | audit/engine-quality-roadmap-20261123 | success |
| 19 | [45194064787](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45194064787) | 2026-11-23 14:25:35 UTC | d2fb715a261c | audit/engine-quality-roadmap-20261123 | success |
| 20 | [45195040727](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195040727) | 2026-11-23 14:31:00 UTC | 5f060754980d | audit/engine-quality-roadmap-20261123 | cancelled |
| 21 | [45195047883](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195047883) | 2026-11-23 14:31:03 UTC | 9e245c5c1582 | audit/engine-quality-roadmap-20261123 | cancelled |
| 22 | [45195057770](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195057770) | 2026-11-23 14:31:06 UTC | 9e245c5c1582 | audit/engine-quality-roadmap-20261123 | cancelled |
| 23 | [45195157091](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195157091) | 2026-11-23 14:31:40 UTC | a0393b85ad4f | audit/engine-quality-roadmap-20261123 | failure |
| 24 | [45195172289](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195172289) | 2026-11-23 14:31:46 UTC | a0393b85ad4f | audit/engine-quality-roadmap-20261123 | cancelled |
| 25 | [45195224099](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195224099) | 2026-11-23 14:32:03 UTC | acabfade5773 | audit/engine-quality-roadmap-20261123 | failure |
| 26 | [45195602716](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45195602716) | 2026-11-23 14:34:10 UTC | fd78967cc98f | audit/engine-quality-roadmap-20261123 | success |
| 27 | [45196176382](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45196176382) | 2026-11-23 14:37:21 UTC | 41c5eaaff81a | audit/engine-quality-roadmap-20261123 | cancelled |
| 28 | [45196423113](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45196423113) | 2026-11-23 14:38:44 UTC | 12b210115a12 | audit/engine-quality-roadmap-20261123 | cancelled |
| 29 | [45196450045](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45196450045) | 2026-11-23 14:38:53 UTC | 4340c9c1ecda | audit/engine-quality-roadmap-20261123 | failure |
| 30 | [45196759066](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45196759066) | 2026-11-23 14:40:39 UTC | f8ca463f9c96 | audit/engine-quality-roadmap-20261123 | success |
| 31 | [45197209217](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45197209217) | 2026-11-23 14:43:13 UTC | c4eafd3ec7ba | audit/engine-quality-roadmap-20261123 | cancelled |
| 32 | [45197243310](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45197243310) | 2026-11-23 14:43:24 UTC | 95a9af267507 | audit/engine-quality-roadmap-20261123 | failure |
| 33 | [45197631324](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45197631324) | 2026-11-23 14:45:35 UTC | 65ea9edfe539 | audit/engine-quality-roadmap-20261123 | success |
| 34 | [45198151513](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45198151513) | 2026-11-23 14:48:25 UTC | 9520f376e87b | audit/engine-quality-roadmap-20261123 | cancelled |
| 35 | [45198237867](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45198237867) | 2026-11-23 14:48:54 UTC | 078799cb9526 | audit/engine-quality-roadmap-20261123 | success |
| 36 | [45198783534](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45198783534) | 2026-11-23 14:51:54 UTC | a913f3e11560 | audit/engine-quality-roadmap-20261123 | cancelled |
| 37 | [45198877364](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45198877364) | 2026-11-23 14:52:25 UTC | 0cfc10ece72c | audit/engine-quality-roadmap-20261123 | cancelled |
| 38 | [45198919147](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45198919147) | 2026-11-23 14:52:40 UTC | 7343a648aa65 | audit/engine-quality-roadmap-20261123 | failure |
| 39 | [45199325476](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45199325476) | 2026-11-23 14:54:54 UTC | 469920d1e727 | audit/engine-quality-roadmap-20261123 | success |
| 40 | [45199862634](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45199862634) | 2026-11-23 14:57:49 UTC | 0e4dfd90d2c0 | audit/engine-quality-roadmap-20261123 | success |
| 41 | [45200721776](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45200721776) | 2026-11-23 15:02:28 UTC | 7a7d397f3885 | audit/engine-quality-roadmap-20261123 | cancelled |
| 42 | [45200764761](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45200764761) | 2026-11-23 15:02:41 UTC | 7c86cea0b0bd | audit/engine-quality-roadmap-20261123 | cancelled |
| 43 | [45200804029](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45200804029) | 2026-11-23 15:02:55 UTC | 126ffde5fe18 | audit/engine-quality-roadmap-20261123 | cancelled |
| 44 | [45200830527](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45200830527) | 2026-11-23 15:03:03 UTC | 9d4047274399 | audit/engine-quality-roadmap-20261123 | cancelled |
| 45 | [45200877728](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45200877728) | 2026-11-23 15:03:19 UTC | 95bea67ff0ff | audit/engine-quality-roadmap-20261123 | failure |
| 46 | [45201379164](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45201379164) | 2026-11-23 15:06:01 UTC | f3555c047bb7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 47 | [45201427064](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45201427064) | 2026-11-23 15:06:16 UTC | 80ee6be6e549 | audit/engine-quality-roadmap-20261123 | failure |
| 48 | [45201789177](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45201789177) | 2026-11-23 15:08:11 UTC | a4c5640db51a | audit/engine-quality-roadmap-20261123 | success |
| 49 | [45202341822](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45202341822) | 2026-11-23 15:11:04 UTC | 429f95f8ab94 | audit/engine-quality-roadmap-20261123 | cancelled |
| 50 | [45202638828](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45202638828) | 2026-11-23 15:12:37 UTC | 84fc710dc4ef | audit/engine-quality-roadmap-20261123 | failure |
| 51 | [45203024169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45203024169) | 2026-11-23 15:14:40 UTC | 194be848e05c | audit/engine-quality-roadmap-20261123 | failure |
| 52 | [45203501858](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45203501858) | 2026-11-23 15:17:08 UTC | 1a757fa45e0a | audit/engine-quality-roadmap-20261123 | success |
| 53 | [45203975752](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45203975752) | 2026-11-23 15:19:42 UTC | dd726f5e4b47 | audit/engine-quality-roadmap-20261123 | cancelled |
| 54 | [45204013229](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45204013229) | 2026-11-23 15:19:53 UTC | e268d1a254c9 | audit/engine-quality-roadmap-20261123 | success |
| 55 | [45209985988](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45209985988) | 2026-11-23 15:51:55 UTC | b539798d0f43 | audit/engine-quality-roadmap-20261123 | failure |
| 56 | [45210388278](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45210388278) | 2026-11-23 15:54:07 UTC | ccafe7dd14e7 | audit/engine-quality-roadmap-20261123 | failure |
| 57 | [45210778301](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45210778301) | 2026-11-23 15:56:10 UTC | cad77839aeeb | audit/engine-quality-roadmap-20261123 | failure |
| 58 | [45211109725](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45211109725) | 2026-11-23 15:58:00 UTC | 046336be3710 | audit/engine-quality-roadmap-20261123 | success |
| 59 | [45211692492](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45211692492) | 2026-11-23 16:01:07 UTC | d26d58ebcc67 | audit/engine-quality-roadmap-20261123 | cancelled |
| 60 | [45211781789](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45211781789) | 2026-11-23 16:01:35 UTC | 8251e9bc86da | audit/engine-quality-roadmap-20261123 | cancelled |
| 61 | [45212052595](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212052595) | 2026-11-23 16:03:01 UTC | 47c7496dc944 | audit/engine-quality-roadmap-20261123 | success |
| 62 | [45212558353](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212558353) | 2026-11-23 16:05:40 UTC | 7620f4c933b8 | audit/engine-quality-roadmap-20261123 | cancelled |
| 63 | [45212611529](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212611529) | 2026-11-23 16:05:56 UTC | 337cea13f5d7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 64 | [45212774599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212774599) | 2026-11-23 16:06:47 UTC | 1e9bb0d57285 | audit/engine-quality-roadmap-20261123 | success |
| 65 | [45213303825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45213303825) | 2026-11-23 16:09:31 UTC | 420f09b56e00 | audit/engine-quality-roadmap-20261123 | cancelled |
| 66 | [45213576453](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45213576453) | 2026-11-23 16:10:56 UTC | 4abe4b59ce52 | audit/engine-quality-roadmap-20261123 | success |
| 67 | [45223374716](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45223374716) | 2026-11-23 17:03:19 UTC | f9a50653e819 | audit/engine-quality-roadmap-20261123 | cancelled |
| 68 | [45223489899](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45223489899) | 2026-11-23 17:03:55 UTC | 939d06594dc7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 69 | [45223540367](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45223540367) | 2026-11-23 17:04:11 UTC | b453481e27cc | audit/engine-quality-roadmap-20261123 | cancelled |
| 70 | [45223569399](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45223569399) | 2026-11-23 17:04:20 UTC | 4295c70684dc | audit/engine-quality-roadmap-20261123 | cancelled |
| 71 | [45223688957](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45223688957) | 2026-11-23 17:05:00 UTC | 8f8d41144213 | audit/engine-quality-roadmap-20261123 | success |
| 72 | [45224458736](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45224458736) | 2026-11-23 17:09:06 UTC | ba1e0fc92fc7 | audit/engine-quality-roadmap-20261123 | success |
| 73 | [45225344509](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45225344509) | 2026-11-23 17:13:47 UTC | f333655c509a | audit/engine-quality-roadmap-20261123 | success |
| 74 | [45225903493](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45225903493) | 2026-11-23 17:16:43 UTC | db3f7f0cca88 | audit/engine-quality-roadmap-20261123 | cancelled |
| 75 | [45225944599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45225944599) | 2026-11-23 17:16:57 UTC | 4894b587717f | audit/engine-quality-roadmap-20261123 | success |
| 76 | [45226492822](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45226492822) | 2026-11-23 17:19:57 UTC | 750993f86876 | audit/engine-quality-roadmap-20261123 | cancelled |
| 77 | [45226569481](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45226569481) | 2026-11-23 17:20:21 UTC | 041595787324 | audit/engine-quality-roadmap-20261123 | success |
| 78 | [45227124703](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45227124703) | 2026-11-23 17:23:23 UTC | 1489a04f083c | audit/engine-quality-roadmap-20261123 | cancelled |
| 79 | [45227201801](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45227201801) | 2026-11-23 17:23:47 UTC | 3a65af52ca67 | audit/engine-quality-roadmap-20261123 | failure |
| 80 | [45227645811](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45227645811) | 2026-11-23 17:26:13 UTC | 027b41ed9358 | audit/engine-quality-roadmap-20261123 | success |
| 81 | [45228107994](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45228107994) | 2026-11-23 17:28:48 UTC | fc5497a917eb | audit/engine-quality-roadmap-20261123 | cancelled |
| 82 | [45228132058](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45228132058) | 2026-11-23 17:28:57 UTC | 0dfcc1883200 | audit/engine-quality-roadmap-20261123 | success |
| 83 | [45228783386](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45228783386) | 2026-11-23 17:32:32 UTC | 78893486ff67 | audit/engine-quality-roadmap-20261123 | cancelled |
| 84 | [45229198655](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45229198655) | 2026-11-23 17:34:48 UTC | fe1ac4f05f5e | audit/engine-quality-roadmap-20261123 | success |
| 85 | [45237183040](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45237183040) | 2026-11-23 18:19:39 UTC | 86a2974606f7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 86 | [45237211107](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45237211107) | 2026-11-23 18:19:48 UTC | 74f91e850815 | audit/engine-quality-roadmap-20261123 | success |
| 87 | [45237703813](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45237703813) | 2026-11-23 18:22:33 UTC | 036c55c7c375 | audit/engine-quality-roadmap-20261123 | cancelled |
| 88 | [45238014765](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45238014765) | 2026-11-23 18:24:17 UTC | fe51c64e1a14 | audit/engine-quality-roadmap-20261123 | success |
| 89 | [45238582600](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45238582600) | 2026-11-23 18:27:26 UTC | 656b17bc2143 | audit/engine-quality-roadmap-20261123 | success |
| 90 | [45239007201](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45239007201) | 2026-11-23 18:29:50 UTC | 0d506b80ecf5 | audit/engine-quality-roadmap-20261123 | success |
| 91 | [45239497257](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45239497257) | 2026-11-23 18:32:34 UTC | b1fe94160e44 | audit/engine-quality-roadmap-20261123 | cancelled |
| 92 | [45239552269](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45239552269) | 2026-11-23 18:32:52 UTC | 2fd943a76509 | audit/engine-quality-roadmap-20261123 | success |
| 93 | [45242040534](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45242040534) | 2026-11-23 18:47:07 UTC | d2c30ba96430 | audit/engine-quality-roadmap-20261123 | failure |
| 94 | [45242419690](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45242419690) | 2026-11-23 18:49:20 UTC | 2716c53ada0e | audit/engine-quality-roadmap-20261123 | failure |
| 95 | [45242878555](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45242878555) | 2026-11-23 18:52:00 UTC | 77ce2e784aff | audit/engine-quality-roadmap-20261123 | failure |
| 96 | [45243224450](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45243224450) | 2026-11-23 18:54:01 UTC | be11539b0dae | audit/engine-quality-roadmap-20261123 | cancelled |
| 97 | [45243359062](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45243359062) | 2026-11-23 18:54:48 UTC | 64e38aa09590 | audit/engine-quality-roadmap-20261123 | cancelled |
| 98 | [45243539355](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45243539355) | 2026-11-23 18:55:50 UTC | a6240d9957c6 | audit/engine-quality-roadmap-20261123 | success |
| 99 | [45244482102](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45244482102) | 2026-11-23 19:01:14 UTC | 5d999c6bb2ac | audit/engine-quality-roadmap-20261123 | failure |
| 100 | [45245214970](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45245214970) | 2026-11-23 19:05:22 UTC | b9364999f30e | audit/engine-quality-roadmap-20261123 | cancelled |
| 101 | [45245528269](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45245528269) | 2026-11-23 19:07:06 UTC | 52514f5b48a1 | audit/engine-quality-roadmap-20261123 | success |
| 102 | [45246845402](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45246845402) | 2026-11-23 19:14:27 UTC | d17f6062efb2 | audit/engine-quality-roadmap-20261123 | success |
| 103 | [45247693925](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45247693925) | 2026-11-23 19:19:15 UTC | e86593319837 | audit/engine-quality-roadmap-20261123 | success |
| 104 | [45248328838](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45248328838) | 2026-11-23 19:22:50 UTC | c1b581cd5b48 | audit/engine-quality-roadmap-20261123 | cancelled |
| 105 | [45248504500](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45248504500) | 2026-11-23 19:23:49 UTC | 7087fbc2fb85 | audit/engine-quality-roadmap-20261123 | cancelled |
| 106 | [45248542368](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45248542368) | 2026-11-23 19:24:02 UTC | 682050bb6d4e | audit/engine-quality-roadmap-20261123 | success |
| 107 | [45249434831](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45249434831) | 2026-11-23 19:29:14 UTC | 8ac7f1877a3f | audit/engine-quality-roadmap-20261123 | success |
| 108 | [45250853829](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45250853829) | 2026-11-23 19:37:23 UTC | 1ba8b293db47 | audit/engine-quality-roadmap-20261123 | cancelled |
| 109 | [45250960746](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45250960746) | 2026-11-23 19:38:01 UTC | 55ece0a0192b | audit/engine-quality-roadmap-20261123 | cancelled |
| 110 | [45251010206](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45251010206) | 2026-11-23 19:38:19 UTC | 1c41f3fd22d4 | audit/engine-quality-roadmap-20261123 | cancelled |
| 111 | [45251113364](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45251113364) | 2026-11-23 19:38:55 UTC | f7ea06f2bf28 | audit/engine-quality-roadmap-20261123 | success |
| 112 | [45263983298](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45263983298) | 2026-11-23 20:53:21 UTC | 7af11bed6d5d | audit/engine-quality-roadmap-20261123 | cancelled |
| 113 | [45264003416](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45264003416) | 2026-11-23 20:53:28 UTC | 54c2216dc531 | audit/engine-quality-roadmap-20261123 | cancelled |
| 114 | [45264056966](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45264056966) | 2026-11-23 20:53:48 UTC | 91b9b5d99054 | audit/engine-quality-roadmap-20261123 | cancelled |
| 115 | [45264070841](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45264070841) | 2026-11-23 20:53:53 UTC | b5d5a3e889c6 | audit/engine-quality-roadmap-20261123 | cancelled |
| 116 | [45264140217](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45264140217) | 2026-11-23 20:54:17 UTC | 28028df326aa | audit/engine-quality-roadmap-20261123 | failure |
| 117 | [45265912923](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45265912923) | 2026-11-23 21:04:39 UTC | f2a9392a15ae | audit/engine-quality-roadmap-20261123 | success |
| 118 | [45267682344](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45267682344) | 2026-11-23 21:14:47 UTC | 6542c35d6e4f | audit/engine-quality-roadmap-20261123 | cancelled |
| 119 | [45267767362](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45267767362) | 2026-11-23 21:15:17 UTC | 7197d2074157 | audit/engine-quality-roadmap-20261123 | cancelled |
| 120 | [45267823109](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45267823109) | 2026-11-23 21:15:35 UTC | c1ffcdb6382b | audit/engine-quality-roadmap-20261123 | failure |
| 121 | [45268437715](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45268437715) | 2026-11-23 21:19:13 UTC | 92864af472eb | audit/engine-quality-roadmap-20261123 | cancelled |
| 122 | [45268464469](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45268464469) | 2026-11-23 21:19:23 UTC | ee22ae33bea6 | audit/engine-quality-roadmap-20261123 | failure |
| 123 | [45268736289](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45268736289) | 2026-11-23 21:20:58 UTC | 8e881dd52eeb | audit/engine-quality-roadmap-20261123 | cancelled |
| 124 | [45268858855](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45268858855) | 2026-11-23 21:21:42 UTC | 3a2329a78d7c | audit/engine-quality-roadmap-20261123 | cancelled |
| 125 | [45268904278](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45268904278) | 2026-11-23 21:21:58 UTC | 680f0cf429a3 | audit/engine-quality-roadmap-20261123 | cancelled |
| 126 | [45269137454](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45269137454) | 2026-11-23 21:23:19 UTC | 9d4d4e8e25f0 | audit/engine-quality-roadmap-20261123 | failure |
| 127 | [45269618043](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45269618043) | 2026-11-23 21:26:06 UTC | 92cc41ff059a | audit/engine-quality-roadmap-20261123 | failure |
| 128 | [45269994673](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45269994673) | 2026-11-23 21:28:20 UTC | 376dd5e11891 | audit/engine-quality-roadmap-20261123 | failure |
| 129 | [45270265764](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45270265764) | 2026-11-23 21:30:00 UTC | da85868bc620 | audit/engine-quality-roadmap-20261123 | failure |
| 130 | [45270626870](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45270626870) | 2026-11-23 21:32:01 UTC | 75c93a68fade | audit/engine-quality-roadmap-20261123 | failure |
| 131 | [45271188853](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45271188853) | 2026-11-23 21:35:18 UTC | 62ec0143f1a4 | audit/engine-quality-roadmap-20261123 | success |
| 132 | [45271782506](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45271782506) | 2026-11-23 21:38:47 UTC | b9fab75c746c | audit/engine-quality-roadmap-20261123 | cancelled |
| 133 | [45271853778](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45271853778) | 2026-11-23 21:39:14 UTC | 2f28c9955b58 | audit/engine-quality-roadmap-20261123 | success |
| 134 | [45273585850](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45273585850) | 2026-11-23 21:49:39 UTC | 86d7e76dbb77 | audit/engine-quality-roadmap-20261123 | success |
| 135 | [45274270417](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45274270417) | 2026-11-23 21:53:49 UTC | 32dbbe9042c0 | audit/engine-quality-roadmap-20261123 | cancelled |
| 136 | [45274299100](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45274299100) | 2026-11-23 21:54:00 UTC | f4e250d1451e | audit/engine-quality-roadmap-20261123 | cancelled |
| 137 | [45274303644](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45274303644) | 2026-11-23 21:54:02 UTC | 961c92d2c29e | audit/engine-quality-roadmap-20261123 | success |
| 138 | [45279021003](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45279021003) | 2026-11-23 22:22:18 UTC | fe0744db8b27 | audit/engine-quality-roadmap-20261123 | failure |
| 139 | [45279365275](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45279365275) | 2026-11-23 22:24:25 UTC | 83bc0156ff34 | audit/engine-quality-roadmap-20261123 | failure |
| 140 | [45279668001](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45279668001) | 2026-11-23 22:26:16 UTC | 6290d2a7b5c0 | audit/engine-quality-roadmap-20261123 | failure |
| 141 | [45279948129](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45279948129) | 2026-11-23 22:28:03 UTC | a48bf78277cc | audit/engine-quality-roadmap-20261123 | failure |
| 142 | [45280344053](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45280344053) | 2026-11-23 22:30:33 UTC | a8fc3ab51197 | audit/engine-quality-roadmap-20261123 | failure |
| 143 | [45280682064](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45280682064) | 2026-11-23 22:32:39 UTC | 3841887f1fb9 | audit/engine-quality-roadmap-20261123 | failure |
| 144 | [45281069928](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45281069928) | 2026-11-23 22:35:06 UTC | f830d921b10e | audit/engine-quality-roadmap-20261123 | cancelled |
| 145 | [45281273269](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45281273269) | 2026-11-23 22:36:22 UTC | b0e1873d2c2c | audit/engine-quality-roadmap-20261123 | success |
| 146 | [45281984502](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45281984502) | 2026-11-23 22:40:57 UTC | de05232964d6 | audit/engine-quality-roadmap-20261123 | cancelled |
| 147 | [45282008914](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45282008914) | 2026-11-23 22:41:06 UTC | 1152100109c8 | audit/engine-quality-roadmap-20261123 | success |
| 148 | [45283792532](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45283792532) | 2026-11-23 22:52:43 UTC | d410b7c9d0a6 | audit/engine-quality-roadmap-20261123 | success |
| 149 | [45284238876](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45284238876) | 2026-11-23 22:55:40 UTC | f9af7b166a85 | audit/engine-quality-roadmap-20261123 | cancelled |
| 150 | [45284263275](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45284263275) | 2026-11-23 22:55:50 UTC | 313ed9409767 | audit/engine-quality-roadmap-20261123 | success |
| 151 | [45288334274](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45288334274) | 2026-11-23 23:23:05 UTC | eddd27ed9e0a | audit/engine-quality-roadmap-20261123 | failure |
| 152 | [45288732119](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45288732119) | 2026-11-23 23:25:47 UTC | c83a41dca2f9 | audit/engine-quality-roadmap-20261123 | failure |
| 153 | [45289234567](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45289234567) | 2026-11-23 23:29:22 UTC | b87eb3b01cef | audit/engine-quality-roadmap-20261123 | cancelled |
| 154 | [45289269428](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45289269428) | 2026-11-23 23:29:37 UTC | 50ef9fea88ac | audit/engine-quality-roadmap-20261123 | failure |
| 155 | [45289673672](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45289673672) | 2026-11-23 23:32:21 UTC | 7bd4c87a89f7 | audit/engine-quality-roadmap-20261123 | failure |
| 156 | [45290084561](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45290084561) | 2026-11-23 23:35:08 UTC | c80b9c809311 | audit/engine-quality-roadmap-20261123 | failure |
| 157 | [45290402680](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45290402680) | 2026-11-23 23:37:17 UTC | 9ffbde1e589e | audit/engine-quality-roadmap-20261123 | failure |
| 158 | [45290719040](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45290719040) | 2026-11-23 23:39:36 UTC | 6c204f636644 | audit/engine-quality-roadmap-20261123 | failure |
| 159 | [45290995857](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45290995857) | 2026-11-23 23:41:35 UTC | 5a7a070018fd | audit/engine-quality-roadmap-20261123 | failure |
| 160 | [45291319406](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45291319406) | 2026-11-23 23:43:55 UTC | 5ecfc6d633f5 | audit/engine-quality-roadmap-20261123 | failure |
| 161 | [45291634137](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45291634137) | 2026-11-23 23:46:09 UTC | bcdcaf1ded21 | audit/engine-quality-roadmap-20261123 | failure |
| 162 | [45291915312](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45291915312) | 2026-11-23 23:48:12 UTC | d1981f6d6a43 | audit/engine-quality-roadmap-20261123 | failure |
| 163 | [45293432747](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45293432747) | 2026-11-23 23:59:31 UTC | 06c63bbaed13 | audit/engine-quality-roadmap-20261123 | failure |
| 164 | [45293947202](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45293947202) | 2026-11-24 00:03:12 UTC | 8ec8e47608c5 | audit/engine-quality-roadmap-20261123 | failure |
| 165 | [45294216078](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294216078) | 2026-11-24 00:05:08 UTC | 0fa0f7b63f44 | audit/engine-quality-roadmap-20261123 | failure |
| 166 | [45294513523](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294513523) | 2026-11-24 00:07:15 UTC | 6d1e2944aee8 | audit/engine-quality-roadmap-20261123 | cancelled |
| 167 | [45294576817](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294576817) | 2026-11-24 00:07:41 UTC | dcd8edf80ab0 | audit/engine-quality-roadmap-20261123 | success |
| 168 | [45295184272](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45295184272) | 2026-11-24 00:12:00 UTC | 15e996731738 | audit/engine-quality-roadmap-20261123 | cancelled |
| 169 | [45295211134](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45295211134) | 2026-11-24 00:12:12 UTC | 27c03dead191 | audit/engine-quality-roadmap-20261123 | cancelled |
| 170 | [45295231429](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45295231429) | 2026-11-24 00:12:21 UTC | 5b7e3d4a62ae | audit/engine-quality-roadmap-20261123 | success |
| 171 | [45295951908](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45295951908) | 2026-11-24 00:17:28 UTC | 49c0206e4fe2 | audit/engine-quality-roadmap-20261123 | success |
| 172 | [45296445559](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45296445559) | 2026-11-24 00:21:07 UTC | bb1d9c9bb70b | audit/engine-quality-roadmap-20261123 | success |
| 173 | [45296796331](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45296796331) | 2026-11-24 00:23:44 UTC | e615d703cbd4 | audit/engine-quality-roadmap-20261123 | failure |
| 174 | [45297181419](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45297181419) | 2026-11-24 00:26:33 UTC | fb6c5d82415a | audit/engine-quality-roadmap-20261123 | failure |
| 175 | [45297647629](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45297647629) | 2026-11-24 00:30:04 UTC | e31d65429543 | audit/engine-quality-roadmap-20261123 | success |
| 176 | [45300655628](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45300655628) | 2026-11-24 00:52:24 UTC | 607b06cfefd9 | audit/engine-quality-roadmap-20261123 | failure |
| 177 | [45300970708](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45300970708) | 2026-11-24 00:54:49 UTC | 6b884319bea1 | audit/engine-quality-roadmap-20261123 | failure |
| 178 | [45301216474](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301216474) | 2026-11-24 00:56:41 UTC | 5bb2513decd9 | audit/engine-quality-roadmap-20261123 | failure |
| 179 | [45301528449](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301528449) | 2026-11-24 00:59:14 UTC | 07959f08e63f | audit/engine-quality-roadmap-20261123 | failure |
| 180 | [45301816546](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546) | 2026-11-24 01:01:22 UTC | d09bae019280 | audit/engine-quality-roadmap-20261123 | success |
| 181 | [45302537082](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45302537082) | 2026-11-24 01:06:52 UTC | e92f04a91b91 | audit/engine-quality-roadmap-20261123 | success |
| 182 | [45303022713](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45303022713) | 2026-11-24 01:10:33 UTC | aed8b90a6c9a | audit/engine-quality-roadmap-20261123 | success |
| 183 | [45383936847](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45383936847) | 2026-11-24 11:24:48 UTC | 79e62a7b9e93 | audit/engine-quality-roadmap-20261123 | success |
| 184 | [45384700116](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45384700116) | 2026-11-24 11:29:53 UTC | 8269d6b0ca7f | audit/engine-quality-roadmap-20261123 | cancelled |
| 185 | [45384755353](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45384755353) | 2026-11-24 11:30:14 UTC | 1488bcb563a0 | audit/engine-quality-roadmap-20261123 | cancelled |
| 186 | [45384840250](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45384840250) | 2026-11-24 11:30:44 UTC | 638fc206dc79 | audit/engine-quality-roadmap-20261123 | failure |
| 187 | [45385232429](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45385232429) | 2026-11-24 11:33:17 UTC | 23a05c1578a3 | audit/engine-quality-roadmap-20261123 | cancelled |
| 188 | [45385290453](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45385290453) | 2026-11-24 11:33:39 UTC | 272f18cc72ea | audit/engine-quality-roadmap-20261123 | failure |
| 189 | [45385727447](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45385727447) | 2026-11-24 11:36:29 UTC | 21a12a8a323a | audit/engine-quality-roadmap-20261123 | failure |
| 190 | [45386219976](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976) | 2026-11-24 11:39:44 UTC | a58ffbcbf302 | audit/engine-quality-roadmap-20261123 | success |
| 191 | [45387271256](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45387271256) | 2026-11-24 11:46:36 UTC | 92b192e94e71 | audit/engine-quality-roadmap-20261123 | success |
| 192 | [45387695441](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45387695441) | 2026-11-24 11:49:24 UTC | d14aafe16cd9 | audit/engine-quality-roadmap-20261123 | success |
| 193 | [45388241491](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45388241491) | 2026-11-24 11:52:59 UTC | ac5b4688659b | audit/engine-quality-roadmap-20261123 | failure |
| 194 | [45389141710](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45389141710) | 2026-11-24 11:58:54 UTC | 9fd19564a4b8 | audit/engine-quality-roadmap-20261123 | cancelled |
| 195 | [45389205923](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45389205923) | 2026-11-24 11:59:20 UTC | 3be81139b41d | audit/engine-quality-roadmap-20261123 | success |
| 196 | [45390134457](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45390134457) | 2026-11-24 12:05:13 UTC | 868edd1117dd | audit/engine-quality-roadmap-20261123 | cancelled |
| 197 | [45390202623](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45390202623) | 2026-11-24 12:05:38 UTC | c0c74429903f | audit/engine-quality-roadmap-20261123 | cancelled |
| 198 | [45390261928](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45390261928) | 2026-11-24 12:06:01 UTC | fb4306b0d563 | audit/engine-quality-roadmap-20261123 | cancelled |
| 199 | [45390334005](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45390334005) | 2026-11-24 12:06:27 UTC | 986c39da9fa1 | audit/engine-quality-roadmap-20261123 | cancelled |
| 200 | [45390428175](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45390428175) | 2026-11-24 12:07:03 UTC | ca6183861bd8 | audit/engine-quality-roadmap-20261123 | cancelled |
| 201 | [45390460059](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45390460059) | 2026-11-24 12:07:14 UTC | 139a56b7cc7f | audit/engine-quality-roadmap-20261123 | success |
| 202 | [45391089816](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45391089816) | 2026-11-24 12:11:15 UTC | 503d5ce2f6b0 | audit/engine-quality-roadmap-20261123 | failure |
| 203 | [45391384635](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45391384635) | 2026-11-24 12:13:09 UTC | 771c0b1a5640 | audit/engine-quality-roadmap-20261123 | success |
| 204 | [45391913495](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45391913495) | 2026-11-24 12:16:29 UTC | b3fd14daa19c | audit/engine-quality-roadmap-20261123 | cancelled |
| 205 | [45391992009](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45391992009) | 2026-11-24 12:16:59 UTC | 124219f660a5 | audit/engine-quality-roadmap-20261123 | cancelled |
| 206 | [45392023862](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45392023862) | 2026-11-24 12:17:10 UTC | 75e5945735d1 | audit/engine-quality-roadmap-20261123 | cancelled |
| 207 | [45392128283](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45392128283) | 2026-11-24 12:17:51 UTC | 5262a805312d | audit/engine-quality-roadmap-20261123 | cancelled |
| 208 | [45392412136](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45392412136) | 2026-11-24 12:19:35 UTC | 261ee6ab31cc | audit/engine-quality-roadmap-20261123 | cancelled |
| 209 | [45392483785](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45392483785) | 2026-11-24 12:20:03 UTC | 54353a6f8f5e | audit/engine-quality-roadmap-20261123 | success |
| 210 | [45393046484](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393046484) | 2026-11-24 12:23:31 UTC | da86b3296d1a | audit/engine-quality-roadmap-20261123 | cancelled |
| 211 | [45393083587](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393083587) | 2026-11-24 12:23:45 UTC | ea6616f5973c | audit/engine-quality-roadmap-20261123 | cancelled |
| 212 | [45393115052](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393115052) | 2026-11-24 12:23:57 UTC | 015d41f08683 | audit/engine-quality-roadmap-20261123 | cancelled |
| 213 | [45393171174](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393171174) | 2026-11-24 12:24:17 UTC | 6834df073f24 | audit/engine-quality-roadmap-20261123 | cancelled |
| 214 | [45393240536](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393240536) | 2026-11-24 12:24:44 UTC | 951f92dcdd38 | audit/engine-quality-roadmap-20261123 | cancelled |
| 215 | [45393451326](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393451326) | 2026-11-24 12:26:01 UTC | db11e984b8ab | audit/engine-quality-roadmap-20261123 | failure |
| 216 | [45393886740](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45393886740) | 2026-11-24 12:28:45 UTC | 6d7c398ecc30 | audit/engine-quality-roadmap-20261123 | failure |
| 217 | [45394209695](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45394209695) | 2026-11-24 12:30:43 UTC | 445bc502c58a | audit/engine-quality-roadmap-20261123 | cancelled |
| 218 | [45394225035](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45394225035) | 2026-11-24 12:30:48 UTC | d94e805fcfcd | audit/engine-quality-roadmap-20261123 | cancelled |
| 219 | [45394327401](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45394327401) | 2026-11-24 12:31:25 UTC | 87819c8d8f9d | audit/engine-quality-roadmap-20261123 | failure |
| 220 | [45394750262](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45394750262) | 2026-11-24 12:34:04 UTC | 86de27e76e1c | audit/engine-quality-roadmap-20261123 | failure |
| 221 | [45395083562](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45395083562) | 2026-11-24 12:36:06 UTC | 4153fbef692f | audit/engine-quality-roadmap-20261123 | cancelled |
| 222 | [45395100984](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45395100984) | 2026-11-24 12:36:12 UTC | dbb78fbd6536 | audit/engine-quality-roadmap-20261123 | failure |
| 223 | [45395451468](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45395451468) | 2026-11-24 12:38:23 UTC | ca5555bec96a | audit/engine-quality-roadmap-20261123 | success |
| 224 | [45396016313](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396016313) | 2026-11-24 12:41:51 UTC | e69a458555fd | audit/engine-quality-roadmap-20261123 | cancelled |
| 225 | [45396072454](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396072454) | 2026-11-24 12:42:12 UTC | 3cdd9fd79aa7 | audit/engine-quality-roadmap-20261123 | success |
| 226 | [45396670519](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396670519) | 2026-11-24 12:45:53 UTC | 623a0ff036ab | audit/engine-quality-roadmap-20261123 | cancelled |
| 227 | [45396712435](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396712435) | 2026-11-24 12:46:08 UTC | 95f9ddbb0c90 | audit/engine-quality-roadmap-20261123 | cancelled |
| 228 | [45396751884](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396751884) | 2026-11-24 12:46:21 UTC | 4d634f02a9c1 | audit/engine-quality-roadmap-20261123 | cancelled |
| 229 | [45396829629](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396829629) | 2026-11-24 12:46:52 UTC | 50ddf926526f | audit/engine-quality-roadmap-20261123 | cancelled |
| 230 | [45397057497](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397057497) | 2026-11-24 12:48:16 UTC | 2f9ba23917c5 | audit/engine-quality-roadmap-20261123 | cancelled |
| 231 | [45397275606](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397275606) | 2026-11-24 12:49:38 UTC | 864e82d9d041 | audit/engine-quality-roadmap-20261123 | cancelled |
| 232 | [45397373589](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589) | 2026-11-24 12:50:14 UTC | 8f5724ff957c | audit/engine-quality-roadmap-20261123 | success |
| 233 | [45398044919](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45398044919) | 2026-11-24 12:54:24 UTC | 77b91109f50b | audit/engine-quality-roadmap-20261123 | cancelled |
| 234 | [45398088293](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45398088293) | 2026-11-24 12:54:40 UTC | 8c30f40d2da2 | audit/engine-quality-roadmap-20261123 | cancelled |
| 235 | [45398124787](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45398124787) | 2026-11-24 12:54:53 UTC | e941ded2523a | audit/engine-quality-roadmap-20261123 | cancelled |
| 236 | [45398183020](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45398183020) | 2026-11-24 12:55:14 UTC | 783c3bdbb1db | audit/engine-quality-roadmap-20261123 | success |
| 237 | [45399486148](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148) | 2026-11-24 13:03:17 UTC | 1c5905d30727 | audit/engine-quality-roadmap-20261123 | success |
| 238 | [45400633689](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45400633689) | 2026-11-24 13:10:06 UTC | 224e15e2581a | audit/engine-quality-roadmap-20261123 | cancelled |
| 239 | [45401116422](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45401116422) | 2026-11-24 13:12:55 UTC | 43feff85416c | audit/engine-quality-roadmap-20261123 | success |
| 240 | [45401943279](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45401943279) | 2026-11-24 13:17:45 UTC | c8ab85fef94f | audit/engine-quality-roadmap-20261123 | failure |
| 241 | [45402319458](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458) | 2026-11-24 13:19:57 UTC | 31cb29ddb9e0 | audit/engine-quality-roadmap-20261123 | success |
| 242 | [45403191003](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45403191003) | 2026-11-24 13:24:56 UTC | 2307b6266029 | audit/engine-quality-roadmap-20261123 | success |
| 243 | [45406025259](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406025259) | 2026-11-24 13:41:23 UTC | 94f540e611e1 | audit/engine-quality-roadmap-20261123 | failure |
| 244 | [45406301198](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406301198) | 2026-11-24 13:42:58 UTC | d98645bf8399 | audit/engine-quality-roadmap-20261123 | success |
| 245 | [45406930858](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406930858) | 2026-11-24 13:46:37 UTC | 96c06e892c7d | audit/engine-quality-roadmap-20261123 | cancelled |
| 246 | [45406960891](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406960891) | 2026-11-24 13:46:48 UTC | f5190ff2dd9d | audit/engine-quality-roadmap-20261123 | success |
| 247 | [45407796060](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45407796060) | 2026-11-24 13:51:36 UTC | e69a0f514103 | audit/engine-quality-roadmap-20261123 | cancelled |
| 248 | [45407916248](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45407916248) | 2026-11-24 13:52:17 UTC | 62b94de06bcc | audit/engine-quality-roadmap-20261123 | failure |
| 249 | [45408295265](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45408295265) | 2026-11-24 13:54:30 UTC | 3e329897ea33 | audit/engine-quality-roadmap-20261123 | success |
| 250 | [45408928218](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45408928218) | 2026-11-24 13:58:12 UTC | ee655b74fe80 | audit/engine-quality-roadmap-20261123 | failure |
| 251 | [45409429623](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623) | 2026-11-24 14:01:01 UTC | 52490fb0e42b | audit/engine-quality-roadmap-20261123 | success |
| 252 | [45410791981](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45410791981) | 2026-11-24 14:08:31 UTC | 9edb920f5ad2 | audit/engine-quality-roadmap-20261123 | success |
| 253 | [45411504528](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528) | 2026-11-24 14:12:26 UTC | a82110f5eb84 | audit/engine-quality-roadmap-20261123 | success |
| 254 | [45412573786](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45412573786) | 2026-11-24 14:18:13 UTC | 9275afb0d6fb | audit/engine-quality-roadmap-20261123 | cancelled |
| 255 | [45412942150](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45412942150) | 2026-11-24 14:20:13 UTC | b98133d7c187 | audit/engine-quality-roadmap-20261123 | failure |
| 256 | [45413514864](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864) | 2026-11-24 14:23:18 UTC | 6a33ae50976b | audit/engine-quality-roadmap-20261123 | success |
| 257 | [45414626781](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45414626781) | 2026-11-24 14:29:17 UTC | 4a13b3eed934 | audit/engine-quality-roadmap-20261123 | success |
| 258 | [45416897987](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45416897987) | 2026-11-24 14:41:22 UTC | b2b27d112c67 | audit/engine-quality-roadmap-20261123 | failure |
| 259 | [45417266833](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45417266833) | 2026-11-24 14:43:22 UTC | 03aa85669bc2 | audit/engine-quality-roadmap-20261123 | success |
| 260 | [45418430890](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45418430890) | 2026-11-24 14:49:38 UTC | 1e5790332121 | audit/engine-quality-roadmap-20261123 | cancelled |
| 261 | [45418516425](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45418516425) | 2026-11-24 14:50:06 UTC | 229881df9eb0 | audit/engine-quality-roadmap-20261123 | cancelled |
| 262 | [45418830653](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45418830653) | 2026-11-24 14:51:46 UTC | 7f4f6105486f | audit/engine-quality-roadmap-20261123 | failure |
| 263 | [45419279601](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45419279601) | 2026-11-24 14:54:12 UTC | f5eef4c8a990 | audit/engine-quality-roadmap-20261123 | failure |
| 264 | [45419686766](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45419686766) | 2026-11-24 14:56:21 UTC | fe6eb20a08cb | audit/engine-quality-roadmap-20261123 | cancelled |
| 265 | [45419798576](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45419798576) | 2026-11-24 14:56:58 UTC | 5285a32031c2 | audit/engine-quality-roadmap-20261123 | success |
| 266 | [45420738773](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45420738773) | 2026-11-24 15:01:52 UTC | 66e5202ef1d7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 267 | [45420964651](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45420964651) | 2026-11-24 15:03:03 UTC | 96ca8f62e52d | audit/engine-quality-roadmap-20261123 | success |
| 268 | [45421765916](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45421765916) | 2026-11-24 15:07:11 UTC | 9e305d22c653 | audit/engine-quality-roadmap-20261123 | cancelled |
| 269 | [45421828007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45421828007) | 2026-11-24 15:07:30 UTC | da226b37f8f6 | audit/engine-quality-roadmap-20261123 | failure |
| 270 | [45422366714](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45422366714) | 2026-11-24 15:10:17 UTC | b696a55c4994 | audit/engine-quality-roadmap-20261123 | failure |
| 271 | [45422848577](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45422848577) | 2026-11-24 15:12:44 UTC | 901a309f3575 | audit/engine-quality-roadmap-20261123 | failure |
| 272 | [45423263751](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45423263751) | 2026-11-24 15:14:52 UTC | 01efbe05922e | audit/engine-quality-roadmap-20261123 | failure |
| 273 | [45423620324](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45423620324) | 2026-11-24 15:16:38 UTC | 2957be426467 | audit/engine-quality-roadmap-20261123 | failure |
| 274 | [45424060430](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45424060430) | 2026-11-24 15:18:56 UTC | 57cc69651906 | audit/engine-quality-roadmap-20261123 | failure |
| 275 | [45424474881](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45424474881) | 2026-11-24 15:21:01 UTC | 167a60e1cccf | audit/engine-quality-roadmap-20261123 | failure |
| 276 | [45424942436](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45424942436) | 2026-11-24 15:23:27 UTC | 9e6854b64e34 | audit/engine-quality-roadmap-20261123 | failure |
| 277 | [45425389761](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761) | 2026-11-24 15:25:43 UTC | f266d99844c8 | audit/engine-quality-roadmap-20261123 | success |
| 278 | [45426403610](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45426403610) | 2026-11-24 15:30:59 UTC | 10aaeea381da | audit/engine-quality-roadmap-20261123 | success |
| 279 | [45427283601](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45427283601) | 2026-11-24 15:35:29 UTC | a426d0679c00 | audit/engine-quality-roadmap-20261123 | cancelled |
| 280 | [45427358854](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45427358854) | 2026-11-24 15:35:53 UTC | 3ad8bcf936de | audit/engine-quality-roadmap-20261123 | failure |
| 281 | [45427795617](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45427795617) | 2026-11-24 15:38:07 UTC | 750b5cb8f8b4 | audit/engine-quality-roadmap-20261123 | success |
| 282 | [45431868458](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45431868458) | 2026-11-24 15:59:30 UTC | b53cd58c1f5c | audit/engine-quality-roadmap-20261123 | success |
| 283 | [45432581539](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45432581539) | 2026-11-24 16:03:07 UTC | c85cb070b57e | audit/engine-quality-roadmap-20261123 | success |
| 284 | [45433538518](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45433538518) | 2026-11-24 16:08:00 UTC | 01c3508d6e86 | audit/engine-quality-roadmap-20261123 | success |
| 285 | [45434658210](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45434658210) | 2026-11-24 16:13:47 UTC | 04ae238d7f4c | audit/engine-quality-roadmap-20261123 | failure |
| 286 | [45435370461](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45435370461) | 2026-11-24 16:17:21 UTC | 0008859b3918 | audit/engine-quality-roadmap-20261123 | failure |
| 287 | [45435800941](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45435800941) | 2026-11-24 16:19:34 UTC | 68f7fdeb6ef2 | audit/engine-quality-roadmap-20261123 | failure |
| 288 | [45436233885](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885) | 2026-11-24 16:21:48 UTC | c0d09b22545c | audit/engine-quality-roadmap-20261123 | success |
| 289 | [45437185979](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45437185979) | 2026-11-24 16:26:41 UTC | 2f7f5ff12240 | audit/engine-quality-roadmap-20261123 | success |
| 290 | [45437936953](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45437936953) | 2026-11-24 16:30:33 UTC | f9091688f08e | audit/engine-quality-roadmap-20261123 | success |
| 291 | [45444400651](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45444400651) | 2026-11-24 17:04:16 UTC | 9ee112a23984 | audit/engine-quality-roadmap-20261123 | failure |
| 292 | [45444783759](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45444783759) | 2026-11-24 17:06:13 UTC | 724235fc513e | audit/engine-quality-roadmap-20261123 | failure |
| 293 | [45445227893](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45445227893) | 2026-11-24 17:08:39 UTC | aaa719bbc5b1 | audit/engine-quality-roadmap-20261123 | cancelled |
| 294 | [45445356195](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45445356195) | 2026-11-24 17:09:19 UTC | 0d9716e09f7a | audit/engine-quality-roadmap-20261123 | success |
| 295 | [45446276622](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622) | 2026-11-24 17:14:08 UTC | 2f9a62f96209 | audit/engine-quality-roadmap-20261123 | success |
| 296 | [45450553739](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45450553739) | 2026-11-24 17:37:06 UTC | 6b7d6dbd75b2 | audit/engine-quality-roadmap-20261123 | cancelled |
| 297 | [45450760207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45450760207) | 2026-11-24 17:38:14 UTC | 353052ca526c | audit/engine-quality-roadmap-20261123 | success |
| 298 | [45451988071](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071) | 2026-11-24 17:45:01 UTC | cf5401bfb9e6 | audit/engine-quality-roadmap-20261123 | success |
| 299 | [45452997706](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45452997706) | 2026-11-24 17:50:34 UTC | c2b0cca46f4a | audit/engine-quality-roadmap-20261123 | cancelled |
| 300 | [45453118636](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45453118636) | 2026-11-24 17:51:16 UTC | ce0b0c968c38 | audit/engine-quality-roadmap-20261123 | success |
| 301 | [45455319200](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45455319200) | 2026-11-24 18:03:26 UTC | 2faa04812f45 | audit/engine-quality-roadmap-20261123 | failure |
| 302 | [45455731766](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45455731766) | 2026-11-24 18:05:38 UTC | 7175ac9973da | audit/engine-quality-roadmap-20261123 | failure |
| 303 | [45456224980](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45456224980) | 2026-11-24 18:08:20 UTC | 444cd94252a6 | audit/engine-quality-roadmap-20261123 | failure |
| 304 | [45456746859](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45456746859) | 2026-11-24 18:11:14 UTC | b73e1428b791 | audit/engine-quality-roadmap-20261123 | failure |
| 305 | [45457275384](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384) | 2026-11-24 18:14:05 UTC | 10ed1b202d89 | audit/engine-quality-roadmap-20261123 | success |
| 306 | [45458430604](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45458430604) | 2026-11-24 18:20:19 UTC | 9bd5455830c5 | audit/engine-quality-roadmap-20261123 | success |
| 307 | [45460153036](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45460153036) | 2026-11-24 18:29:48 UTC | d65411626b15 | audit/engine-quality-roadmap-20261123 | failure |
| 308 | [45460650953](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45460650953) | 2026-11-24 18:32:37 UTC | 08e10219cd11 | audit/engine-quality-roadmap-20261123 | failure |
| 309 | [45461427743](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45461427743) | 2026-11-24 18:36:52 UTC | 09447f25ebe1 | audit/engine-quality-roadmap-20261123 | failure |
| 310 | [45462545411](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462545411) | 2026-11-24 18:43:14 UTC | eba7cef799fa | audit/engine-quality-roadmap-20261123 | failure |
| 311 | [45462890345](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345) | 2026-11-24 18:45:10 UTC | 8583585e4742 | audit/engine-quality-roadmap-20261123 | success |
| 312 | [45463833802](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45463833802) | 2026-11-24 18:50:29 UTC | a5092ba2d587 | audit/engine-quality-roadmap-20261123 | success |
| 313 | [45471913061](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45471913061) | 2026-11-24 19:35:58 UTC | 835d07276969 | audit/engine-quality-roadmap-20261123 | failure |
| 314 | [45472417906](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45472417906) | 2026-11-24 19:38:52 UTC | 882f1b71981b | audit/engine-quality-roadmap-20261123 | success |
| 315 | [45473234946](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45473234946) | 2026-11-24 19:43:32 UTC | e3551221fdb8 | audit/engine-quality-roadmap-20261123 | success |
| 316 | [45474066927](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45474066927) | 2026-11-24 19:48:15 UTC | cf2dfe772839 | audit/engine-quality-roadmap-20261123 | failure |
| 317 | [45474739866](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45474739866) | 2026-11-24 19:52:07 UTC | 18808ab12b00 | audit/engine-quality-roadmap-20261123 | success |
| 318 | [45475509774](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45475509774) | 2026-11-24 19:56:33 UTC | 82171cf3cf45 | audit/engine-quality-roadmap-20261123 | success |
| 319 | [45476275755](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45476275755) | 2026-11-24 20:00:59 UTC | 2574e8d643a7 | audit/engine-quality-roadmap-20261123 | failure |
| 320 | [45491063018](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45491063018) | 2026-11-24 21:26:08 UTC | 6b183ef2046b | audit/engine-quality-roadmap-20261123 | failure |
| 321 | [45491565316](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45491565316) | 2026-11-24 21:29:12 UTC | 5c125b886bf7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 322 | [45491581958](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45491581958) | 2026-11-24 21:29:19 UTC | 4c6683c3f9af | audit/engine-quality-roadmap-20261123 | cancelled |
| 323 | [45491634059](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45491634059) | 2026-11-24 21:29:37 UTC | 4d25bf9b0430 | audit/engine-quality-roadmap-20261123 | cancelled |
| 324 | [45491687444](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45491687444) | 2026-11-24 21:29:56 UTC | 951b57b3e810 | audit/engine-quality-roadmap-20261123 | failure |
| 325 | [45492139830](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492139830) | 2026-11-24 21:32:32 UTC | f3c4389ddc4a | audit/engine-quality-roadmap-20261123 | failure |
| 326 | [45492444806](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806) | 2026-11-24 21:34:19 UTC | 7bf4669faa33 | audit/engine-quality-roadmap-20261123 | success |
| 327 | [45493201528](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45493201528) | 2026-11-24 21:38:52 UTC | 75a7284f636b | audit/engine-quality-roadmap-20261123 | cancelled |
| 328 | [45493240229](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45493240229) | 2026-11-24 21:39:06 UTC | c20dcae71f80 | audit/engine-quality-roadmap-20261123 | cancelled |
| 329 | [45493276187](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45493276187) | 2026-11-24 21:39:20 UTC | 41533fb4e06c | audit/engine-quality-roadmap-20261123 | success |
| 330 | [45494807980](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45494807980) | 2026-11-24 21:48:39 UTC | f05d96b677fa | audit/engine-quality-roadmap-20261123 | failure |
| 331 | [45495143649](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45495143649) | 2026-11-24 21:50:43 UTC | 89edc9c7c3bf | audit/engine-quality-roadmap-20261123 | failure |
| 332 | [45499388388](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45499388388) | 2026-11-24 22:16:39 UTC | 9d0ad6b0eba4 | audit/engine-quality-roadmap-20261123 | failure |
| 333 | [45500451757](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45500451757) | 2026-11-24 22:23:17 UTC | d89431f70148 | audit/engine-quality-roadmap-20261123 | failure |
| 334 | [45500848356](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45500848356) | 2026-11-24 22:25:46 UTC | 26024ceb0173 | audit/engine-quality-roadmap-20261123 | failure |
| 335 | [45501157006](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45501157006) | 2026-11-24 22:27:47 UTC | 700407cbd2c1 | audit/engine-quality-roadmap-20261123 | failure |
| 336 | [45501517501](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45501517501) | 2026-11-24 22:30:12 UTC | 253b8ce7d381 | audit/engine-quality-roadmap-20261123 | cancelled |
| 337 | [45501528823](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45501528823) | 2026-11-24 22:30:16 UTC | 89992314bd88 | audit/engine-quality-roadmap-20261123 | success |
| 338 | [45502192672](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502192672) | 2026-11-24 22:34:28 UTC | 48724d1f3846 | audit/engine-quality-roadmap-20261123 | failure |
| 339 | [45502579426](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502579426) | 2026-11-24 22:36:55 UTC | 7e1f7f327cc7 | audit/engine-quality-roadmap-20261123 | cancelled |
| 340 | [45502743072](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072) | 2026-11-24 22:38:00 UTC | 608c7a1a596e | audit/engine-quality-roadmap-20261123 | success |
| 341 | [45503534477](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45503534477) | 2026-11-24 22:43:11 UTC | 57d9f28fbba1 | audit/engine-quality-roadmap-20261123 | cancelled |
| 342 | [45503613084](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45503613084) | 2026-11-24 22:43:43 UTC | 84eb64f647de | audit/engine-quality-roadmap-20261123 | cancelled |
| 343 | [45503681289](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45503681289) | 2026-11-24 22:44:10 UTC | 638d354fc38f | audit/engine-quality-roadmap-20261123 | cancelled |
| 344 | [45503777762](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45503777762) | 2026-11-24 22:44:48 UTC | d62e774782e1 | audit/engine-quality-roadmap-20261123 | success |
| 345 | [45505095335](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45505095335) | 2026-11-24 22:53:31 UTC | cc52146a390d | audit/engine-quality-roadmap-20261123 | cancelled |
| 346 | [45505149689](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45505149689) | 2026-11-24 22:53:53 UTC | 6d12bd05703a | audit/engine-quality-roadmap-20261123 | cancelled |
| 347 | [45505251960](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45505251960) | 2026-11-24 22:54:34 UTC | a84a1915f9d6 | audit/engine-quality-roadmap-20261123 | failure |
| 348 | [45505676819](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45505676819) | 2026-11-24 22:57:28 UTC | 5e37bbf574ff | audit/engine-quality-roadmap-20261123 | cancelled |
| 349 | [45505824797](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45505824797) | 2026-11-24 22:58:28 UTC | 0c037b89bc4b | audit/engine-quality-roadmap-20261123 | failure |
| 350 | [45508084145](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45508084145) | 2026-11-24 23:13:22 UTC | 2dfe01167c81 | audit/engine-quality-roadmap-20261123 | failure |
| 351 | [45510224801](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45510224801) | 2026-11-24 23:28:13 UTC | addd75529ee6 | audit/engine-quality-roadmap-20261123 | cancelled |
| 352 | [45510243798](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45510243798) | 2026-11-24 23:28:21 UTC | 0797613d3bd7 | audit/engine-quality-roadmap-20261123 | failure |
| 353 | [45510863685](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45510863685) | 2026-11-24 23:32:44 UTC | fdf0b80ebd33 | audit/engine-quality-roadmap-20261123 | failure |
| 354 | [45511147250](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45511147250) | 2026-11-24 23:34:42 UTC | 11b61c837f03 | audit/engine-quality-roadmap-20261123 | cancelled |
| 355 | [45511191701](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45511191701) | 2026-11-24 23:34:59 UTC | e8697336f7a3 | audit/engine-quality-roadmap-20261123 | success |
| 356 | [45511697086](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45511697086) | 2026-11-24 23:38:38 UTC | 9d6e3b083f60 | audit/engine-quality-roadmap-20261123 | success |
| 357 | [45512144608](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45512144608) | 2026-11-24 23:41:59 UTC | 06a48c07f554 | audit/engine-quality-roadmap-20261123 | failure |
| 358 | [45512442471](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45512442471) | 2026-11-24 23:44:11 UTC | f327e24354fa | audit/engine-quality-roadmap-20261123 | success |
| 359 | [45512893611](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45512893611) | 2026-11-24 23:47:27 UTC | 6dab4cdc4c35 | audit/engine-quality-roadmap-20261123 | cancelled |
| 360 | [45512910455](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45512910455) | 2026-11-24 23:47:35 UTC | 0d04c6a144f2 | audit/engine-quality-roadmap-20261123 | success |
| 361 | [45513718696](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45513718696) | 2026-11-24 23:53:34 UTC | 584477edcf17 | audit/engine-quality-roadmap-20261123 | failure |
| 362 | [45513959047](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45513959047) | 2026-11-24 23:55:22 UTC | 8d935a9f5233 | audit/engine-quality-roadmap-20261123 | failure |
| 363 | [45514231814](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45514231814) | 2026-11-24 23:57:29 UTC | f5f863efa549 | audit/engine-quality-roadmap-20261123 | cancelled |
| 364 | [45514252538](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45514252538) | 2026-11-24 23:57:39 UTC | 7884ea796d95 | audit/engine-quality-roadmap-20261123 | failure |
| 365 | [45525964977](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45525964977) | 2026-11-25 01:28:08 UTC | b83c7da77caa | audit/engine-quality-roadmap-20261123 | failure |
| 366 | [45527716730](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45527716730) | 2026-11-25 01:42:32 UTC | 7c4a99e77e92 | audit/engine-quality-roadmap-20261123 | failure |
| 367 | [45528547564](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45528547564) | 2026-11-25 01:49:27 UTC | dd8ed248f48c | audit/engine-quality-roadmap-20261123 | failure |
| 368 | [45528894642](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45528894642) | 2026-11-25 01:52:23 UTC | ff4592e6b5c9 | audit/engine-quality-roadmap-20261123 | failure |
| 369 | [45529114719](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45529114719) | 2026-11-25 01:54:16 UTC | d1f9c1b2739b | audit/engine-quality-roadmap-20261123 | success |
| 370 | [45529605648](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45529605648) | 2026-11-25 01:58:34 UTC | a934f8f8a5ad | audit/engine-quality-roadmap-20261123 | success |
| 371 | [45530738761](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45530738761) | 2026-11-25 02:07:56 UTC | 50e059fa60e5 | audit/engine-quality-roadmap-20261123 | success |
| 372 | [45535662276](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45535662276) | 2026-11-25 02:49:21 UTC | 3d3c0b4178a6 | audit/engine-quality-roadmap-20261123 | failure |
| 373 | [45535903459](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45535903459) | 2026-11-25 02:51:28 UTC | 27aad75fcca5 | audit/engine-quality-roadmap-20261123 | failure |
| 374 | [45536217937](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45536217937) | 2026-11-25 02:54:14 UTC | fc9d57b2ae78 | audit/engine-quality-roadmap-20261123 | success |
| 375 | [45536704760](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45536704760) | 2026-11-25 02:58:38 UTC | 8b5549723d8d | audit/engine-quality-roadmap-20261123 | cancelled |
| 376 | [45536741044](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45536741044) | 2026-11-25 02:58:59 UTC | 1753ba49ae37 | audit/engine-quality-roadmap-20261123 | success |
| 377 | [45540131712](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45540131712) | 2026-11-25 03:27:43 UTC | 10b0de7674b1 | audit/engine-quality-roadmap-20261123 | failure |
| 378 | [45541264169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45541264169) | 2026-11-25 03:37:32 UTC | ed52f5d99f01 | audit/engine-quality-roadmap-20261123 | success |
| 379 | [45545128540](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45545128540) | 2026-11-25 04:12:03 UTC | 4a1ec18a3fd6 | audit/engine-quality-roadmap-20261123 | failure |
| 380 | [45551574144](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45551574144) | 2026-11-25 05:09:14 UTC | c7a6c3dc4641 | audit/engine-quality-roadmap-20261123 | failure |
| 381 | [45623790624](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45623790624) | 2026-11-25 13:27:34 UTC | 71652cacb2fc | audit/engine-quality-roadmap-20261123 | failure |
| 382 | [45625639260](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45625639260) | 2026-11-25 13:38:21 UTC | e3b295057c11 | audit/engine-quality-roadmap-20261123 | failure |
| 383 | [45627549982](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45627549982) | 2026-11-25 13:49:43 UTC | a033461c5a58 | audit/engine-quality-roadmap-20261123 | failure |
| 384 | [45628352839](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45628352839) | 2026-11-25 13:54:26 UTC | 1ceb1eff3b32 | audit/engine-quality-roadmap-20261123 | success |
| 385 | [45639221841](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45639221841) | 2026-11-25 14:54:39 UTC | 20b116628a51 | audit/engine-quality-roadmap-20261123 | cancelled |
| 386 | [45639228801](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45639228801) | 2026-11-25 14:54:41 UTC | 1a7cae9193de | audit/engine-quality-roadmap-20261123 | cancelled |
| 387 | [45639309230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45639309230) | 2026-11-25 14:55:07 UTC | 16ce3ef4e172 | audit/engine-quality-roadmap-20261123 | success |
| 388 | [45642906537](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45642906537) | 2026-11-25 15:14:27 UTC | 97b0586fc960 | audit/engine-quality-roadmap-20261123 | cancelled |
| 389 | [45643431281](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45643431281) | 2026-11-25 15:17:12 UTC | a268ac2ccdcb | audit/engine-quality-roadmap-20261123 | success |
| 390 | [45655006425](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655006425) | 2026-11-25 16:32:39 UTC | 2639a9619506 | audit/engine-quality-roadmap-20261123 | failure |
| 391 | [45655515566](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566) | 2026-11-25 16:35:25 UTC | 400f2ddfe16f | audit/engine-quality-roadmap-20261123 | success |
| 392 | [45656530984](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45656530984) | 2026-11-25 16:40:55 UTC | 00540fc30ffe | audit/engine-quality-roadmap-20261123 | success |
| 393 | [45658113665](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45658113665) | 2026-11-25 16:49:37 UTC | 1958208eed25 | audit/engine-quality-roadmap-20261123 | failure |
| 394 | [45658973763](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45658973763) | 2026-11-25 16:54:22 UTC | 09185f62c935 | audit/engine-quality-roadmap-20261123 | success |
| 395 | [45660065616](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45660065616) | 2026-11-25 17:00:31 UTC | 36b169d9a397 | audit/engine-quality-roadmap-20261123 | success |
| 396 | [45670249438](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45670249438) | 2026-11-25 17:58:03 UTC | 48feb78955fe | audit/engine-quality-roadmap-20261123 | success |
| 397 | [45670770873](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45670770873) | 2026-11-25 18:01:05 UTC | 94f12cbff910 | audit/engine-quality-roadmap-20261123 | success |
| 398 | [45681666602](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45681666602) | 2026-11-25 19:05:17 UTC | a580de0cf049 | audit/engine-quality-roadmap-20261123 | failure |
| 399 | [45682069338](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45682069338) | 2026-11-25 19:07:42 UTC | 16a6ac30dfb6 | audit/engine-quality-roadmap-20261123 | success |
| 400 | [45683057021](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45683057021) | 2026-11-25 19:13:31 UTC | 3060fb0ff3f0 | audit/engine-quality-roadmap-20261123 | cancelled |
| 401 | [45683160327](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45683160327) | 2026-11-25 19:14:08 UTC | 7be58f6f9c3e | audit/engine-quality-roadmap-20261123 | cancelled |
| 402 | [45683253340](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45683253340) | 2026-11-25 19:14:42 UTC | 497f7e3133e5 | audit/engine-quality-roadmap-20261123 | cancelled |
| 403 | [45683325849](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45683325849) | 2026-11-25 19:15:09 UTC | 3e1e3ed01daf | audit/engine-quality-roadmap-20261123 | success |
| 404 | [45706384677](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45706384677) | 2026-11-25 21:39:48 UTC | e3045227796b | audit/engine-quality-roadmap-20261123 | failure |
| 405 | [45706785965](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45706785965) | 2026-11-25 21:42:26 UTC | 8aa7b92eae12 | audit/engine-quality-roadmap-20261123 | failure |
| 406 | [45707200439](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45707200439) | 2026-11-25 21:45:10 UTC | c657ee200ea5 | audit/engine-quality-roadmap-20261123 | failure |
| 407 | [45707532093](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45707532093) | 2026-11-25 21:47:24 UTC | a2bb43e52816 | audit/engine-quality-roadmap-20261123 | failure |
| 408 | [45707865159](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45707865159) | 2026-11-25 21:49:41 UTC | 02c7a9594f65 | audit/engine-quality-roadmap-20261123 | failure |
| 409 | [45708196242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45708196242) | 2026-11-25 21:51:55 UTC | 2ca22902289a | audit/engine-quality-roadmap-20261123 | success |
| 410 | [45708945438](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45708945438) | 2026-11-25 21:57:03 UTC | 7064d9d81e34 | audit/engine-quality-roadmap-20261123 | cancelled |
| 411 | [45709012597](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45709012597) | 2026-11-25 21:57:29 UTC | 666fa8382797 | audit/engine-quality-roadmap-20261123 | cancelled |
| 412 | [45709047253](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45709047253) | 2026-11-25 21:57:43 UTC | 8e4aca278053 | audit/engine-quality-roadmap-20261123 | failure |
| 413 | [45709332627](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45709332627) | 2026-11-25 21:59:44 UTC | ca904feb5d9f | audit/engine-quality-roadmap-20261123 | success |
| 414 | [45755903571](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571) | 2026-11-26 04:32:53 UTC | 699ea4e48777 | audit/engine-quality-roadmap-20261123 | success |
| 415 | [45756368187](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45756368187) | 2026-11-26 04:37:14 UTC | da7d1f3909d9 | audit/engine-quality-roadmap-20261123 | cancelled |
| 416 | [45756376386](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45756376386) | 2026-11-26 04:37:19 UTC | 19113cee438c | audit/engine-quality-roadmap-20261123 | cancelled |
| 417 | [45756383604](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45756383604) | 2026-11-26 04:37:23 UTC | 8157132fa9f5 | audit/engine-quality-roadmap-20261123 | success |
| 418 | [45757777828](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45757777828) | 2026-11-26 04:50:53 UTC | 29ab99d7919d | audit/engine-quality-roadmap-20261123 | success |
| 419 | [45758357599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599) | 2026-11-26 04:56:34 UTC | 6a8cdd98be93 | audit/engine-quality-roadmap-20261123 | success |
| 420 | [45759069989](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45759069989) | 2026-11-26 05:03:22 UTC | bc9248b91b9d | audit/engine-quality-roadmap-20261123 | success |
| 421 | [45763311810](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45763311810) | 2026-11-26 05:42:12 UTC | d1e9f3abb14e | audit/engine-quality-roadmap-20261123 | failure |
| 422 | [45763625924](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45763625924) | 2026-11-26 05:45:09 UTC | a9095b22d622 | audit/engine-quality-roadmap-20261123 | success |
| 423 | [45764391718](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) | 2026-11-26 05:52:21 UTC | 2604b365a98a | audit/engine-quality-roadmap-20261123 | success |
| 424 | [45765563632](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45765563632) | 2026-11-26 06:03:20 UTC | 02faf4f079a2 | audit/engine-quality-roadmap-20261123 | success |
| 425 | [45771213931](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771213931) | 2026-11-26 06:52:22 UTC | c8f9e37cd435 | audit/engine-quality-roadmap-20261123 | failure |
| 426 | [45771408959](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771408959) | 2026-11-26 06:54:02 UTC | 6b19191580a7 | audit/engine-quality-roadmap-20261123 | failure |
| 427 | [45771793193](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771793193) | 2026-11-26 06:57:25 UTC | 030a597af291 | audit/engine-quality-roadmap-20261123 | success |
| 428 | [45772364590](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772364590) | 2026-11-26 07:02:17 UTC | e9176fbd5300 | audit/engine-quality-roadmap-20261123 | cancelled |
| 429 | [45772410739](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772410739) | 2026-11-26 07:02:41 UTC | 62bd14b43c5d | audit/engine-quality-roadmap-20261123 | cancelled |
| 430 | [45772425350](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772425350) | 2026-11-26 07:02:49 UTC | 9c5db42e5062 | audit/engine-quality-roadmap-20261123 | cancelled |
| 431 | [45772443768](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772443768) | 2026-11-26 07:02:58 UTC | e75e6fc8b698 | audit/engine-quality-roadmap-20261123 | cancelled |
| 432 | [45772474762](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772474762) | 2026-11-26 07:03:13 UTC | 379c2ada15fa | audit/engine-quality-roadmap-20261123 | cancelled |
| 433 | [45772489878](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772489878) | 2026-11-26 07:03:20 UTC | b4da32c46505 | audit/engine-quality-roadmap-20261123 | cancelled |
| 434 | [45772516035](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772516035) | 2026-11-26 07:03:33 UTC | 919d0d6a3a12 | audit/engine-quality-roadmap-20261123 | cancelled |
| 435 | [45772522998](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45772522998) | 2026-11-26 07:03:36 UTC | 6e006d32e0d0 | audit/engine-quality-roadmap-20261123 | success |
| 436 | [45773035255](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45773035255) | 2026-11-26 07:07:48 UTC | 03013ef57f20 | audit/engine-quality-roadmap-20261123 | success |
| 437 | [45788822051](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788822051) | 2026-11-26 09:05:55 UTC | a6875e776cf9 | audit/engine-quality-roadmap-20261123 | cancelled |
| 438 | [45788974350](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350) | 2026-11-26 09:06:57 UTC | ed5cd15555ee | audit/engine-quality-roadmap-20261123 | success |
| 439 | [45790106761](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45790106761) | 2026-11-26 09:14:19 UTC | 02fc96162da6 | audit/engine-quality-roadmap-20261123 | cancelled |
| 440 | [45790413524](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45790413524) | 2026-11-26 09:16:15 UTC | f21eef12ac67 | audit/engine-quality-roadmap-20261123 | success |
| 441 | [45792831519](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45792831519) | 2026-11-26 09:31:56 UTC | f06b7adcb805 | audit/engine-quality-roadmap-20261123 | cancelled |
| 442 | [45792892276](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45792892276) | 2026-11-26 09:32:19 UTC | bbb6522fad4b | audit/engine-quality-roadmap-20261123 | success |
| 443 | [45802874071](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45802874071) | 2026-11-26 10:36:16 UTC | 43c8ebe94eac | audit/engine-quality-roadmap-20261123 | failure |
| 444 | [45803621785](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785) | 2026-11-26 10:41:09 UTC | 8e54880ea92d | audit/engine-quality-roadmap-20261123 | success |
| 445 | [45805199014](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45805199014) | 2026-11-26 10:51:29 UTC | 4c097359be3a | audit/engine-quality-roadmap-20261123 | success |
| 446 | [45806703372](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45806703372) | 2026-11-26 11:01:18 UTC | 128aefac2cf4 | audit/engine-quality-roadmap-20261123 | cancelled |
| 447 | [45806742366](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45806742366) | 2026-11-26 11:01:33 UTC | 60612bc3f41a | audit/engine-quality-roadmap-20261123 | failure |
| 448 | [45808089425](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808089425) | 2026-11-26 11:10:08 UTC | 268d54b7aa5c | audit/engine-quality-roadmap-20261123 | failure |
| 449 | [45808491904](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904) | 2026-11-26 11:12:42 UTC | e053947268f4 | audit/engine-quality-roadmap-20261123 | success |
| 450 | [45816535643](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45816535643) | 2026-11-26 12:06:14 UTC | b9b076a03c98 | audit/engine-quality-roadmap-20261123 | cancelled |
| 451 | [45816542095](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45816542095) | 2026-11-26 12:06:16 UTC | 7cf13a857041 | audit/engine-quality-roadmap-20261123 | cancelled |
| 452 | [45816556162](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45816556162) | 2026-11-26 12:06:21 UTC | 321efc605518 | audit/engine-quality-roadmap-20261123 | success |
| 453 | [45817952106](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45817952106) | 2026-11-26 12:15:25 UTC | 01e7609122d9 | audit/engine-quality-roadmap-20261123 | failure |
| 454 | [45818542067](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45818542067) | 2026-11-26 12:19:15 UTC | 6c5554dec7d5 | audit/engine-quality-roadmap-20261123 | failure |
| 455 | [45818907285](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45818907285) | 2026-11-26 12:21:35 UTC | a2a7920de7c6 | audit/engine-quality-roadmap-20261123 | failure |
| 456 | [45819280762](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45819280762) | 2026-11-26 12:24:00 UTC | 646c56d4dd43 | audit/engine-quality-roadmap-20261123 | failure |
| 457 | [45819659463](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45819659463) | 2026-11-26 12:26:27 UTC | cf8410b1f187 | audit/engine-quality-roadmap-20261123 | failure |
| 458 | [45820203307](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45820203307) | 2026-11-26 12:30:02 UTC | 91d31d095e57 | audit/engine-quality-roadmap-20261123 | failure |
| 459 | [45820541520](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45820541520) | 2026-11-26 12:32:06 UTC | 4e1158c89ff2 | audit/engine-quality-roadmap-20261123 | failure |
| 460 | [45820856330](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45820856330) | 2026-11-26 12:34:07 UTC | d16211eb9f09 | audit/engine-quality-roadmap-20261123 | cancelled |
| 461 | [45820927622](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45820927622) | 2026-11-26 12:34:34 UTC | 1e89c4df558f | audit/engine-quality-roadmap-20261123 | failure |
| 462 | [45821282614](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45821282614) | 2026-11-26 12:36:47 UTC | eed227b538ab | audit/engine-quality-roadmap-20261123 | failure |
| 463 | [45821595661](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45821595661) | 2026-11-26 12:38:50 UTC | 1dab2f3d357a | audit/engine-quality-roadmap-20261123 | failure |
| 464 | [45821897334](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45821897334) | 2026-11-26 12:40:46 UTC | 8b2f9cc37502 | audit/engine-quality-roadmap-20261123 | success |

---

## 15. ملحق B — R6 forensic Workflow منفصل

يوجد Workflow مستقل بعنوان R6 forensic audit (isolated). أظهر سجل Actions 141 تشغيلًا له: 15 نجاحًا و40 فشلًا و86 إلغاءً. لا تُخلط هذه التشغيلات مع CI #1–#464 أعلاه، ولا تعتبرها #465؛ لكل Workflow تسلسل مستقل.

---

## 16. المصادر الداخلية

- CURRENT_STATE.md
- NEXT_STEPS.md
- AUDIT_MASTER_FINDINGS.md
- docs/ENGINE_QUALITY_ROADMAP_AR.md
- docs/OCG_MESSAGE_AUDIT_AR.md
- docs/AUDIT_PHASE49_AR.md إلى docs/AUDIT_PHASE76_AR.md
- AUDIT_PHASE19.md، AUDIT_PHASE21.md، AUDIT_PHASE22.md، AUDIT_PHASE23.md، AUDIT_PHASE25.md إلى AUDIT_PHASE28.md، AUDIT_PHASE30.md إلى AUDIT_PHASE37.md، AUDIT_PHASE39.md إلى AUDIT_PHASE48.md
- VERIFICATION-AR-R4-2026-11-22.md، VERIFICATION-AR-R5-2026-11-22.md، VERIFICATION-AR-R6-2026-11-22.md
- AUDIT_FINAL_REPORT.md، DEEP_AUDIT_REPORT.md، PROJECT_AUDIT.md، PROJECT_TEST_RESULTS.md، PROJECT_HANDOFF_REPORT.md، PROJECT_REPAIR_LOG.md، CHANGELOG.md، FINAL_CHANGELOG.md، REGRESSION_TEST_REPORT.md، REMAINING_RISKS.md
- .github/workflows/quality-gates.yml
- tests/integration/ocgcore-runtime-gaps.test.ts
- CI #464: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45821897334

---

## 16A. حدود فحص سجل CI ودرجة اكتمال التحقيق التاريخي

- فهرس CI #1–#464 في هذا الملف مكتمل من حيث **وجود كل تشغيل مدرج وحالته ورابطه وCommitه** في Workflow Engine and Data Quality Gates وقت جلب السجل.
- هذا لا يعني أن كل سجل job/log لكل من 156 تشغيلًا فاشلًا قد فُحص سطرًا بسطر. تم تحليل مجموعات مفصلّة ذات قيمة تفسيرية، خصوصًا مراحل التطوير #453–#463 الأخيرة، وبعض إخفاقات الاختبارات المعروفة في تقارير المراحل (مثل Drivers #390، #425–#426، #443، #448)، لكن لم يكتمل تشريح كل failure run تاريخيًا.
- كثير من التشغيلات الملغاة تنتج من سياسة concurrency وإطلاق تشغيل أحدث على الفرع نفسه؛ لا تُحسب فشل اختبار.
- يجب أن تظل أسباب أي failure غير محللة «غير متحققة السبب» بدل نسبتها إلى Core أو Driver دون log/trace.
- المرحلة التاريخية قبل R6 موثقة هنا من الملفات والأرشيفات، لا من Git الأصلي؛ لا يوجد دليل Commit-by-commit للأرقام القديمة قبل Root Commit.


## 16B. تصنيف خطوة الفشل لكل CI فاشل — تدقيق Jobs

تمت إعادة قراءة حالة الـJob والـSteps لكل تشغيل من الـ156 التي نتيجتها failure. النتيجة التالية تصنّف **الخطوة التي توقفت عندها البوابة**، لا السبب الجذري لكل Assertion:

| خطوة الفشل | عدد التشغيلات | النسبة من 156 |
|---|---:|---:|
| Run OCGCore and duel integration tests | 143 | 91.7% |
| Run unit tests | 6 | 3.8% |
| Generate card, script, image and Arabic coverage manifest | 4 | 2.6% |
| Generate OCGCore message and prompt matrix | 1 | 0.6% |
| Build production bundle | 1 | 0.6% |
| Run seeded OCGCore prompt and response fuzz gate | 1 | 0.6% |
| **المجموع** | **156** | **100%** |

### تشغيلات فُحصت Logs الخاصة بها وأمكن تثبيت أمثلة ملموسة

| CI | خطوة الفشل | ما ظهر في الـLog | التفسير المسموح |
|---:|---|---|---|
| #1 | Unit | Assertion في واجهة/رسالة الخطأ مع غياب `assets/ocgcore/duel.json.gz`؛ #2 أكد صراحةً أن ar وid ينقصهما نصان لكل منهما | فشل Unit/بيانات في اللقطات المبكرة؛ لا يعمم على أحدث الفرع |
| #2 | Unit | نفس عبارتي ar/id مفقودتين وغياب ملف OCGCore المولد | نتيجة مبكرة قبل استقرار/تجهيز ملفات البيانات |
| #14 | Integration | `Unexpected prompt zones` | سائق الاختبار لم يكن يطابق تسلسل/عقد Prompt الفعلي؛ لا يثبت وحده خللًا في Core |
| #23 و#25 | Card manifest | `ReferenceError: scriptCode is not defined` | خطأ في أداة الجرد؛ Unit وIntegration كانتا ناجحتين في #25 قبل توقف Manifest |
| #32 | Card manifest | `ReferenceError: Cannot access 'runtimeToken' before initialization` | خطأ ترتيب تهيئة داخل مولد Manifest |
| #38 | Message matrix | خطأ syntax في `scripts/ocgMessageMatrix.ts` قرب السطر 94 | فشل أداة المصفوفة قبل اكتمالها |
| #79 | Card manifest | Transform syntax error في `scripts/cardManifest.ts` قرب السطر 342؛ expected `]` قبل نص MODE_GOAT | خطأ صياغة في أداة الجرد، لا في بيانات البطاقات أو Core |
| #130 | Production build | TypeScript: `src/app/screens/debug.ts(26,7)` ينقصه `opponentHand` من Record<Field,string[]> | خطأ نوع مصدر حقيقي منع البناء وقتها؛ لا يُخفى تحت عنوان فشل اختبار |
| #393 | Seeded Fuzz | 35 chain snapshot mismatches و35 field-state mismatches، مع 0 UID MOVE mismatch | إنذار Fuzz حقيقي في تلك اللقطة؛ لاحقًا تطورت مقارنة السلسلة لتفصل active links عن raw retained history، وآخر CI #464 سجل 0 gated mismatch و35 raw-history differences مفسرة |
| #248 | Integration | Assertion طلب Snapshot وسيطة بعد MOVE وقبل `CHAIN_SOLVED` | Core أعاد MOVE وCHAIN_SOLVED في نفس external advance batch؛ صحح الاختبار حد اللقطة مع إبقاء ترتيب wire assertions، ونجح #249 |
| #255 | Integration | بطاقة Blue-Eyes بقيت في اليد بعد Discard | الـDeck filler كان يحمل Passcode Blue-Eyes نفسه؛ أصلح الـfixture بـGene-Warped Warwolf في #256 دون حذف Assertions للكلفة |
| #365 | Integration | CPU فعّل Volcanic Shell عند 1500 LP رغم توقع حفظها | هذا كان خلل قرار CPU مثبتًا، وليس مجرد Driver: أدى إلى حارس تكلفة LP وحد الأمان في الإصلاح اللاحق، وتبعته اختبارات #369 |
| #443 | Integration | مرشح Side Effects? (30922149) غير موجود في CDB المثبتة | الاختبار توقف أثناء التهيئة قبل Core؛ استُبدل ببطاقة موجودة في CDB في #444 |
| #448 | Integration | اختبار SELECT_SUM مر ثم فشل Assertion لاحق بسبب توقع أن خانات Snapshot لا تحتوي null | تصحيح test harness لتصفية الخانات الفارغة في #449؛ لا يثبت خللًا في Core أو Adapter |
| #453–#463 | Integration | Drivers متتابعة تعثرت في Prompt chronology / SELECT_PLACE / SELECT_POSITION / opening draw baseline في سيناريو Dark Hole/Peten | تم تعديل Driver بناءً على العقد الحي، ثم اجتاز الاختبار في #464 |

**ملاحظة الدقة:** أمثلة الجدول ليست تمثيلًا لكل 156 failure log؛ هي أمثلة مختارة من سجلات تمت قراءتها بالإضافة إلى تقارير المراحل ذات الصلة. أما التصنيف الإجمالي حسب اسم خطوة الفشل فهو كامل لكل 156 تشغيلًا. لا يُستنتج سبب جذري لتشغيل لم تُقرأ تفاصيل Assertion الخاصة به.

### ما الذي تعلمناه من هذا التصنيف؟

- معظم الإخفاقات التاريخية ظهرت في Integration، وهو متوقع مع التوسع السريع في اختبارات Core Drivers. لكن لا يجوز اعتبارها جميعًا Bugs في المحرك.
- توجد إخفاقات حقيقية في Unit/Build/CPU/Data tools أيضًا، مثل #130 و#365، وقد سُجل مسار إصلاحها/إعادة اختبارها في التقارير اللاحقة.
- بعض إخفاقات الاختبارات نتجت عن test fixtures غير ممثلة أو افتراضات غير مطابقة لعقد Core؛ يجب توثيقها كإصلاحات Harness، لا كإصلاحات قواعد.
- لا تُحذف نتائج الفشل بعد نجاح تشغيل لاحق؛ يُسجل الفشل ثم التصحيح ثم CI الناجح الذي أغلق الحالة.


## 17. القرار النهائي للتدقيق

**حالة المشروع: تقدم كبير ومختبر على فرع التدقيق، لكنه غير مكتمل كمنتج نهائي وغير جاهز لإغلاق P1-01/P1-02 أو اعتماد Android/Offline.**

CI #464 آخر بوابة كاملة ناجحة على HEAD الذي بدأ منه التدقيق. لا يعني ذلك أن main يحتوي هذه التغييرات؛ PR #2 ما زال Draft وغير مدمج، كما أن شروط إغلاق فجوات المحرك ومطابقة الحالة لم تكتمل.

**أول خطوة عملية بعد هذا الملف:** تحديث ملفات الحالة والخطوة التالية والخارطة بما يطابق CI #464، ثم حسم الفرق بين اختباري Mixed Triggers، وبعدها اختيار انتقال واحد جديد لـP1-02 لا يعيد أي حالة مثبتة سابقًا.

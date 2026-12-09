# إعادة بناء نقاط التدقيق الحوارية #800–#1013 — سجل الأدلة والحالة المثبتة

**تاريخ المراجعة:** 2026-12-08  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**فرع التدقيق:** `audit/engine-quality-roadmap-20261123`  
**رأس الفرع عند إعداد التقرير:** `23ad90e41e637256f029b115e2478a4b084d680c`  
**آخر رأس مصدر/اختبار جرى التحقق من ثباته:** `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`  
**أحدث بوابة جودة كاملة:** [CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935) — SUCCESS، run ID `48126338935`.  
**PR #2:** Draft / Open / Not merged. `main` لم يتغير. لا نشر Production.

> **تصحيح نطاق مهم:** هذا التقرير يعالج أرقام نقاط التدقيق/المراجعة الحوارية (#)، لا أرقام تشغيلات GitHub Actions. الأرقام مثل CI #886 أو CI #877 هي أرقام تشغيلات Workflow مستقلة. أما Phase 0–100 فهي مراحل المشروع. وعدد commits المتقدمة عن `main` مقياس Git رابع. لا يُستخدم أحد هذه العدادات بديلاً عن الآخر.

## 1. ما الذي تعنيه الأرقام وما الذي أمكن استعادته؟

راجعت السجل المركزي `AUDIT/MASTER_AUDIT.md`، وامتداده `AUDIT/HANDOFF_LATEST.md`، وملحق M الذي يعيد ربط #964–#1013، وفهرس المشروع، وخارطة جودة المحرك، وسجل النتائج، ومصفوفة الميزات، وتقارير Phase 0–100. كما قارنت commits المسماة في هذه الملفات مع GitHub، وفحصت مصادر واختبارات مرتبطة بالنتائج المفتوحة، ثم طابقت أحدث تشغيل كامل وسجله وartifact.

| نطاق الرقم | ما يثبته السجل الحالي | الحكم |
|---|---|---|
| #800–#904 | لا يوجد في السجلات المركزية التي تمت مراجعتها تسلسل كامل مستقل لكل نقطة حوارية في هذا النطاق. ملف Master Audit يشرح أن النصوص التاريخية لكل #0–#904 ليست محفوظة بالكامل في السجل الحالي، ولا يجوز تركيب نقاط مفترضة من أرقام CI أو commits أو Phase. | **UNRECONSTRUCTED / PARTIAL HISTORICAL CONTEXT** |
| #905–#913 | توجد إعادة بناء صريحة في Master Audit §14 وملحق F: #905 نقطة تسليم، و#906–#913 ملاحظات Nostr/Lobby/Clock/Spectator مع حالات STATIC_ONLY أو NOT_RUN، وبعضها تصميم مقترح لا إصلاح منفذ. | **RECONSTRUCTED IN PART** |
| #914–#931 | توجد أقسام مصدرية/تصميمية واختبارات موصوفة في Master Audit §§H–K والجولات #918–#931. تشمل Nostr/Clock/Spectator وقرارات CPU وانحياز كسر التعادل وإعادة تصنيف نتائج CI القديمة. ليست كلها إصلاحات منفذة أو اختبارات ناجحة. | **DOCUMENTED; MIXED SOURCE REVIEW / DESIGN / TEST EVIDENCE** |
| #932–#963 | عناوين وجولات منفصلة في Master Audit، من SELECT_OPTION وCPU إلى OCGCore prompts وANNOUNCE_CARD وSELECT_SUM وبيانات البطاقات والاستيراد والأمن وANNOUNCE_RACE. | **INDIVIDUALLY DOCUMENTED; STATUS VARIES BY FINDING** |
| #964–#1013 | أضيف ملحق M إلى Master Audit، ويحيل إلى HANDOFF §§25–31. هذا ربط تجميعي لأدلة ومجموعات عمل وcommits/CI؛ لا يدعي وجود سجل مستقل مطابق لكل رقم حواري داخل النطاق. | **RECONSTRUCTED BY WORKSTREAM; NOT A COMPLETE ONE-TO-ONE TRANSCRIPT** |
| #978 | لم أعثر على سجل مستقل بعنوان/محتوى #978 في Master Audit أو Handoff أو Inventory أو تقارير المصالحة الرئيسية التي فُحصت. | **NOT FOUND IN REVIEWED LEDGERS / UNRECONSTRUCTED** |
| #1013 | موجود كمرجع في ملحق M، ويظهر في وصف commit `82276ee8dd3d0f42fd28ed61db90b4ad5029639b`، لكن ذلك commit وثائقي يضيف مراجعة/تسليم بعد #1013؛ ليس بحد ذاته اختبار Runtime أو إصلاح مصدر. | **DOCUMENTED RECONCILIATION; NOT A TEST PASS BY ITSELF** |

**حد هذا الاستنتاج:** لا أقول إن نقطة #978 لم تُناقش قط في أي محادثة أو نسخة أرشيفية غير موجودة في الفرع. أقول فقط إنني لم أجد لها سجلاً مستقلاً قابلاً للتحقق في الملفات المركزية التي راجعتها. وكذلك لا أختلق تفاصيل للنقاط #800–#904 التي لم أستطع إعادة بنائها من الأدلة المتاحة.

## 2. إعادة بناء #905–#963

### #905–#931 — نقاط التسليم وما تلاها

- **#905–#913:** مراجعة سابقة لعمر Nostr Lobby وترتيب Presence/Leave وإعادة تشغيل الدعوات، وتجديد liveness، وClock sync، وSpectator event replay. حالات عدة كانت STATIC_ONLY، والاختبارات المقترحة في تلك الجولة كانت NOT_RUN. لا يصح ترحيل هذه النتائج القديمة إلى «تم الإصلاح» لمجرد أن اختبارات أخرى نجحت لاحقاً.
- **#914:** سجل HANDOFF يحتوي تحليلاً إضافياً لمصادر Presence/Leave، Invite replay، unknown events وClock؛ ويصرح بأن الاختبارات المطلوبة آنذاك NOT_RUN.
- **#915–#917:** تصميمات مقترحة/تنظيم التوثيق ومزامنة سجل Git؛ لا تعامل على أنها إصلاحات Runtime لمجرد توثيقها.
- **#918–#923:** مراجعة مسار CPU من Prompt إلى Response، والـfallback وإعادة المحاولة، وانحياز Hard CPU لكسر التعادل بترتيب العناصر. بعض النتائج STATIC_ONLY أو Diff proposal لم يطبق؛ لا يوجد إثبات أن القرار الأول خاطئ في كل موقف، لكن السلوك الحتمي عند التعادل موثق.
- **#924:** ربط DEF-01 إلى DEF-05 وعيوب أخرى باختبارات CI؛ إغلاقاتها محددة بالسيناريو المختبر فقط. لا تعمم إغلاق محرك TypeScript المحلي أو اختبار helper على كل OCGCore/Lua.
- **#925–#927:** تصحيح تفسير CI #819 إلى CANCELLED / PARTIAL PASS (Unit 863/863، self-check وIntegration 148/148؛ Fuzz وما بعده لم يكتمل)، ومراجعة المخاطر المفتوحة وربط إصلاحات المراحل 12–23 باختبارات لاحقة. هذا التصحيح مهم: تشغيل جزئي ناجح ليس Full CI.
- **#928–#931:** إعادة بناء نقطة التوقف #905، مراجعة Clock/Lobby/CPU وتشغيلات CI #827، وتوسيع ملاحظة انحياز CPU. حالات Clock/Nostr وCPU strategy بقيت مفتوحة أو STATIC_ONLY حيث لا يوجد اختبار موجه.

### #932–#948 — جودة القرار ومصادر المحرك وبوابات القياس

| النقطة | finding | الوضع الذي تدعمه الأدلة |
|---|---|---|
| #932–#937 | قرارات SELECT_OPTION/Yes-No، مطابقة CPU tests للـprompts، SELECT_SUM، SELECT_POSITION، SELECT_ATTRIB/RACE وSELECT_COUNTER | خليط من مراجعة المصدر واختبارات محددة؛ لا شهادة عامة على جودة CPU أو كل prompt branches |
| #938–#939 | ANNOUNCE_CARD opcodes وSELECT_PLACE/SELECT_DISFIELD | #938 كشف فجوة ترشيح المرشحين، و#939 وصف سياسة first-legal-zone كقصور استراتيجية لا كاختيار غير قانوني |
| #940–#941 | CPU chain scoring وCPU benchmark | قيود heuristic وقياس؛ benchmark واحد-ply/مقارنة محدودة، وليس مقياس بحث عميق أو جودة استراتيجية شاملة |
| #942 و#947 | Fuzz generator قد يرسل fallback غير مثبت القانونية، وguard surrender لم يكن يمنع false completion | **تم تقوية البوابة لاحقاً**: المصدر الحالي يعلّم المبارزة غير مكتملة عند guard surrender/غياب نتيجة Core طبيعية، والـexit gate يفشل عند duel غير مكتمل أو chain غير منتهٍ خارج WIN؛ CI #886 Fuzz 100/100 PASS |
| #943 | OCG message matrix | فهرس ساكن مفيد، لكنه ليس قياساً كاملاً لرسائل Core أو تغطية UI؛ لا يزال ذلك الحد قائماً |
| #944 | `ocgcore-wasm@0.1.6` helper `cardMatchesOpcode` | مراجعة المصدر أثبتت أن ISATTRIBUTE في helper يستخدم `card.code` بدلاً من `card.attribute`؛ لا يجوز استخدامه كـCore parity oracle |
| #945 | Overdragon cancelled attack / retry regression | فشل #818 كان regression فعلياً في السيناريو المحدد؛ أُصلح، ونفس الاختبار نجح في #819 و#827. **CLOSED FOR THE TESTED SCENARIO**, وليس لكل retry path |
| #946 | CI steps متسلسلة في Job واحدة؛ الفشل/الإلغاء يمنع الأدلة اللاحقة | **PROCESS GAP OPEN**: تصميم workflow لا يزال تسلسلياً؛ فشل Integration يحجب Fuzz/Build/Browser/Relay |
| #948 | SELECT_SUM zero contribution | source contract mismatch مؤكد؛ لم يكن إصلاح zero/order قد نُفذ في تلك الجولة، وبقيت شروط Core pointer order لاحقاً |

## 3. #949–#963 — نتائج محددة وما تغير بعدها

| النقطة | النتيجة المصدرية / الاختبار | الحكم الحالي |
|---|---|---|
| #949–#954 ANNOUNCE_CARD | الرسالة تحمل opcodes؛ مسار الإنسان والـCPU كانا يعرضان مرشحين أوسع. يوجد adapter مركزي `cardData(row)`. | كانت فجوة مصدر مؤكدة. أُضيف local evaluator وCPU filtering في `d0383940...`، ثم human UI filtering في `4e422cca...`. اختُبر D.D. Designator في pinned Core. |
| #951 | wrapper 0.1.6 ISATTRIBUTE bug | **CONFIRMED HELPER BUG**. الكود الحالي يستعمل evaluator محلياً يفحص `card.attribute`؛ لا يعتمد على helper المعطوب لهذا opcode. |
| #952–#954 | CardScripts المضمّنة تستخدم opcode-filtered announcements، وdata path موجود | ثبتت relevance للخلل، ثم أضيف ترشيح CPU/UI. لا يزال inventory لكل opcode مستخدم في جميع scripts وreal-Core differential لكل opcode غير مكتمل. |
| #955 و#963 | SELECT_SUM: zero lower-bound، وCore يرتب selected card pointers ثم يجري recursion حساساً للترتيب | **OPEN**. الكود الحالي في `src/ocgcore/choices.ts` ما زال يطبّق `[value & 65535, value >>> 16].filter(Boolean)` ويستخدم totals set غير حساس للترتيب. توجد اختبارات Core فعلية لـPuppet Magic وRitual Raven packed dual value وBlack Luster Ritual `select_max`، لكنها لا تغلق zero/pointer-order parity. لا تجرِ إصلاحاً سطحياً بإزالة `.filter(Boolean)` وحدها. |
| #956 | passcode/identity duplication في catalog | مراجعة ساكنة لمجموعة SOURCE_CARDS لم تجد duplicate physical identity غير معلن وفق البيانات التي فُحصت؛ مطابقة جميع passcodes وCDB/aliases ليست نتيجة هذا الفحص وحده. |
| #957 | YDK/YDKE input size/truncation | **FIXED / UNIT-COVERED FOR PARSER LIMIT**: الحد 200KB موجود في `deckCodes.ts`؛ `parseDeck` يرفض oversized text قبل التحليل؛ اختبار `deck imports reject oversized pasted text before parsing instead of truncating` موجود. كما يتحقق DeckEditor من `file.size` قبل `file.text()`. لم أجد في #886 Browser gate اختبار ملف .ydk كبير عبر file picker؛ ذلك الجزء source-reviewed وليس Browser E2E. |
| #958 | forged Nostr room/signaling | **PARTIALLY FIXED / EXTERNAL PATH NOT CLOSED**: Worker relay الحالي يستدعي `verifyEvent` قبل fan-out، وLobby `receive()` يتحقق من signature، واختبار Lobby يرفض forged/foreign/stale/malformed events. لكن فحص Trystero/public-relay receive path لم يثبت بصورة مستقلة، واختبار Worker relay الحالي يثبت قبول signed ephemeral event ورفض non-ephemeral، ولا يتضمن حالة bad-signature مباشرة. لا تعلن إغلاق كل سطح الإشارات العامة. |
| #959 | leaderboard self-report | **DESIGN LIMITATION**: نتائج online ذاتية التقرير/تتطلب توافق الطرفين حسب تصميم الخدمة؛ ليس دليلاً على session/auth bypass، لكنه لا يساوي سجل مبارزة موثقاً خادمياً. |
| #960–#961 | ANNOUNCE_RACE BigInt rejected in Lockstep; actual CardScripts use race prompts | **FIXED FOR VALIDATOR CONTRACT**: `lockstep.ts` يمرر BigInt mask، و`bitSelection.test.ts` يغطي high-bit/BigInt. هذا لا يساوي اختبار online duel شامل لكل بطاقة/حالة ANNOUNCE_RACE. |
| #962 | pinned ANNOUNCE_CARD-filter scripts map to catalog cards | يثبت relevance، مع الإصلاح الجزئي في #949–#954؛ full opcode parity remains open. |

## 4. #964–#1013 — ملحق M وملفات Handoff

ملحق M في `AUDIT/MASTER_AUDIT.md` يربط السجل حتى #963 بالعمل اللاحق في `AUDIT/HANDOFF_LATEST.md` §§25–31. التصنيف الذي يمكن إثباته هو:

1. **#964 / Fuzz #837:** التشغيل التاريخي بقي 81/100 duel ولم يكتمل. لا يتم إكماله بأثر رجعي من تشغيل Fuzz لاحق.
2. **#965–#967 / MUST_ATTACK وMUST_ATTACK_MONSTER:** تم التمييز بين MUST_ATTACK العام وقيد MUST_ATTACK_MONSTER. اختبار Volcanic Doomfire الحقيقي أضيف في commit `f86828cd1cfe568a2d0d54a599281db3dc725596`، وCI #846 نجح. هذا يغطي مسار target-list المحدد فقط.
3. **#968 / Fuzz diagnostics:** commits `a1629af9e367ceb44740c15205db17f62f92aa93` و`d88971101c180122eb2ebf3b86f9abdbc829cbcf` حسّنت actor/prompt/response/BattleCmd traces؛ CI #853 و#854 نجحا. لاحقاً أصبح Fuzz gate يرفض guard surrender/غير المكتمل.
4. **ANNOUNCE_CARD continuation:** #949–#954 قاد إلى local evaluator وCPU/Human candidate filtering، مع اختبارات Core حقيقية لـD.D. Designator. CI #848 نجح على evaluator commit، #849 و#850 فشلا في fixture/test attempts، ثم #851 نجح بعد تعديل fixture؛ #853/#854 نجحا على Fuzz diagnostic changes. Full opcode parity لا يزال مفتوحاً.
5. **#955/#963 SELECT_SUM:** بقيت فجوة الصفر/الترتيب مفتوحة رغم اختبارات Ritual Raven وBlack Luster Ritual select_max؛ لا يوجد proof كامل لـCore pointer-sorted zero-value differential.
6. **#956–#959:** identity/import/security/design findings لها حالات مختلطة؛ لا توصف جميعها بأنها fixed أو runtime-reproduced.
7. **#966/#1013 no-target/replay boundary:** مصدر Core وفهم no-target/phase-exit موثقان، لكن الحالات غير المختبرة (source/handler removal، مجموعات effects متعددة، RETRY/stale UID، replay transitions) تبقى مفتوحة.
8. **#29 cancelledCpuAttacks lifecycle:** ما زال STATIC_ONLY / CANDIDATE. توجد UID re-entry tests في مسارات أخرى، لكنها لا تثبت أن CPU cancelled attacker يعود في الدور نفسه ويحصل من Core على BattleCmd legal جديد.
9. **#1013 reconciliation commit:** `82276ee8dd3d0f42fd28ed61db90b4ad5029639b` تعديل في `AUDIT/HANDOFF_LATEST.md` فقط؛ يضيف مراجعة موثقة بعد #1013. لا يسجل test run أو production fix مستقل.

### نتائج MUST_ATTACK_MONSTER المحددة

| الحالة | الدليل | الحكم |
|---|---|---|
| Volcanic Doomfire restricted target | CI #846 real pinned Core | PASS للحالة المحددة |
| Taunt target restriction | CI #871 | PASS |
| Taunt M2/EP phase-exit flags | CI #872 | PASS |
| Taunt target leaves before next BattleCmd | CI #876 | PASS |
| Taunt target leaves during attack replay | CI #877 | PASS |
| Terra Firma Gravity | CI #881–#883 | assertions الأساسية PASS؛ 14 SELECT_CARD prompts مصنفة كـplayer 0/hint 501/seven Mirror Force candidates، لكن origin remains OPEN / NOT_PROVEN |
| Staunch Defender attack-announcement/replay | لم يُثبت اختبار runtime ناجح في السجل المفحوص | NOT_RUN |
| cancelledCpuAttacks same-turn leave/return | لا يوجد اختبار Core مركب يثبت الحالة | NOT_RUN / NOT_PROVEN |
| handler/effect source removal، multiple groups، restricted RETRY/stale UID | لا يوجد إغلاق شامل | OPEN / NOT_RUN |

## 5. ما اختُبر فعلاً لاحقاً — CI #886، منفصل عن أرقام النقاط الحوارية

[CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935) اجتاز Workflow كاملاً على source/test tree الحالي الذي لم يتغير بعد test head `f65f88d4...` (التغييرات اللاحقة في المقارنة كانت توثيقية فقط):

- Unit 867/867؛ OCGCore integration 162/162؛ project self-check PASS.
- Seeded real-Core Fuzz 100/100: 71,639 prompts/responses؛ 0 rejected/unanswered؛ 7,247 UID checks بلا mismatch؛ 2,948,806 projected-card checks بلا field mismatch.
- CPU benchmark 100/100، 50 mirrored pairs؛ Hard 79 / Normal 21؛ one-ply heuristic فقط.
- Production build PASS مع chunk-size warning.
- Chromium Deck-top 12/12؛ card-image loader 9/9.
- Local Worker/Relay/Trystero/PrivateRoom/Lockstep 39/39.
- Manifest وmessage matrix generated: 3,208 IDs؛ 3,183 exact CDB matches؛ 16 name-only unverified؛ 9 CDB unavailable؛ 11 Arabic passcode gaps؛ 7 Arabic records without passcode؛ 775 source image refs؛ 0 runtime art refs؛ 3 local image matches؛ matrix 94 types / 15 review_required.

حدود #886: Browser test يمر Title → Setup → Duel وDeck-top projection، ولا يفتح DeckEditor ولا يختبر create/edit/save/reopen/delete أو كل routes/settings أو mobile 6-card row. Worker/WebRTC test محلي بICE server list فارغة؛ لا يثبت public STUN/TURN/NAT أو Production services. هذه نتائج CI لا تعني أن كل finding حواري أُغلق.

**مهم:** إحصاء آخر 250 تشغيل CI (#637–#886: 60 success / 92 failure / 98 cancelled) أُضيف في تقرير CI886 كقياس تكميلي فقط. ليس هو معنى «آخر 250#» الذي طلبته؛ لا تستخدمه بدلاً من هذا السجل.

## 6. التعارضات التي يجب تصحيحها في سجلات المشروع

1. بعض ملفات الحالة والخطة (خصوصاً `CURRENT_STATE.md` و`NEXT_STEPS.md` و`docs/PHASE_LEDGER_0_100_2026-11-28.md`) ما زالت رأسياً مؤرخة 28 نوفمبر وتصف Phase 100 أو Runner/CI #765 كأنها الحالة الحالية. هذه أوصاف تاريخية، وقد تجاوزتها أدلة #883/#886 بالنسبة إلى local Worker/Chromium/OCGCore gates؛ لكنها لا تتجاوز public TURN/NAT/Production/device checks.
2. `docs/COMPLETE_PROJECT_AUDIT_AR.md` يصرح بأنه تقرير تاريخي حتى CI #464؛ يجب إبقاؤه تاريخياً وعدم استعماله كحالة حديثة.
3. #874 failure كان wire-type assertion mismatch، لا production defect؛ #875 هو pass بعد تصحيح expected numeric wire value.
4. #878–#880 failures كانت test fixture/responder attempts؛ #881–#883 أعادت تمرير المسارات المصححة، لكن Terra Firma prompt origin غير محسوم.
5. #951 helper bug لا يعني أن local evaluator الحالي يستخدم نفس السلوك الخاطئ؛ evaluator `src/ocgcore/announce.ts` يقارن `card.attribute` فعلياً. لكن full opcode differential matrix لا يزال مفتوحاً.
6. current Matrix review count هو 15، لا الأرقام الأقدم 17. هذه review flags لا bugs count.
7. Fuzz raw observed count 651 مقابل manifest observed 648؛ فرق 3 records لم تُصالح هوياتها بالكامل.
8. #1013 commit وثائقي؛ لا ينبغي عرضه كاختبار ناجح أو إصلاح إنتاجي.
9. لا يوجد دليل Browser لرحلة DeckEditor على #886؛ لذلك لا يُعلن إصلاح شكوى «كل الصفحات لا تفتح/لا يدخل محرر المجموعات».

## 7. خط الأساس المثبت الآن

### مثبت / ناجح ضمن النطاق المحدد
- CI #886 full quality gate.
- Volcanic Doomfire, Taunt, Taunt phase exits, Taunt target leaving/replay, Terra Firma assertions.
- ANNOUNCE_CARD local evaluator and tested CPU/human D.D. Designator path.
- ANNOUNCE_RACE BigInt validator helper/Unit contract.
- oversized text deck import rejection at 200KB, and file-size pre-read check in DeckEditor source.
- Fuzz guard/chain terminal gate, seeded 100-duel run.

### جزئي / مفتوح
- ANNOUNCE_CARD full opcode parity.
- #958 public Trystero signaling receive-path verification.
- SELECT_SUM zero/pointer-order UI/CPU/Lockstep.
- MUST_ATTACK_MONSTER transition matrix and Staunch Defender.
- Fuzz code identity reconciliation.
- Message Matrix 15 review items.

### NOT_RUN / NOT_VERIFIED
- #978 as an individually reconstructable point.
- Full conversational #800–#904 transcript mapping.
- cancelledCpuAttacks same-turn leave/return.
- DeckEditor / full screen route browser E2E / six-card mobile layout.
- Public STUN/TURN, Internet NAT across separate networks, production Cloudflare/D1, live Discord OAuth and public Nostr relay.
- Android/APK, physical touch/device testing, offline cold-start, visual RTL/accessibility, sustained CPU/heap/FPS profiling.

## 8. خطة العمل التالية بعد تثبيت هذا الأساس — لا إصلاح مصدر قبلها

**P0 — إثبات الواجهة التي أبلغ المستخدم أنها لا تعمل**
1. إضافة Playwright E2E حقيقي من Title إلى DeckEditor.
2. اختبار إنشاء مجموعة، إضافة/حذف بطاقات، validation، حفظ، إعادة فتح، rename، إنشاء مجموعة ثانية، cancel/back، persistence بعد reload.
3. اختبار كل screen routes الفعلية وSettings وعدم وجود page errors أو أزرار غير فعالة.
4. اختبار mobile view للصف الأفقي المطلوب (6 بطاقات مع scroll أفقي/رأسي صحيح)، touch reachability وSettings.
5. لا يعلن حل الشكوى حتى هذه التدفقات تنجح على Browser، لا بمجرد source inspection أو route-stack unit test.

**P1 — إكمال فجوات المحرك بأدلة Core**
6. بناء اختبار pinned-WASM لـcancelled CPU attacker same-turn leave/return؛ لا تغيّر set cleanup قبل إثبات BattleCmd من Core.
7. إكمال MUST_ATTACK_MONSTER المتبقي: Staunch Defender، source removal، multiple groups، RETRY/stale UID، no-target/phase-exit.
8. استكمال SELECT_SUM zero/pointer-order differential قبل تعديل الخوارزمية.
9. استكمال ANNOUNCE_CARD opcodes المستخدمة فعلياً في pinned scripts بمقارنة candidates مع قرار Core؛ لا تعتمد على wrapper helper 0.1.6.
10. trace 14 Terra Firma prompts إلى أصلها قبل حذف diagnostics أو تغيير responder.

**P1 — الأمن/البيانات/الرسائل**
11. إضافة bad-signature integration assertion مباشرة على Worker relay، واختبار استقبال Trystero/public relay مع مدخل غير موثوق أو توثيق حدوده.
12. تصنيف raw Fuzz codes الستة غير المصالحة، ثم معالجة CDB/Arabic provenance والفجوات 9/16/11/7.
13. مرّ على 15 message review flag واحداً واحداً من Core producer إلى parser/projection/UI/replay/Lockstep.

**P2 — اختبارات خارج البيئة المحلية**
14. Public STUN/TURN/NAT عبر شبكتين وأجهزة منفصلة؛ Cloudflare preview/D1 ببيانات اختبار مصرح بها؛ OAuth/Nostr خارجي.
15. Android/APK، offline cold-start، RTL/accessibility، profiling طويل، art fetch/licensing.

**حواجز القرار:** لا merge للـPR #2، لا تعديل `main`، لا نشر Production، ولا تغييرات قواعد/Runtime غير مدعومة باختبار regression موجه ومقارنة Core. هذا التقرير يثبت baseline والأدلة؛ لا يعلن إغلاق المشروع.

## 9. الملفات المصدرية المرجعية لهذه المصالحة

- `AUDIT/MASTER_AUDIT.md` — §§14، 19–21، #932–#963، وملحق M.
- `AUDIT/HANDOFF_LATEST.md` — §§25–52.
- `AUDIT/PROJECT_INVENTORY.md` — CI/manifest/phase inventory.
- `AUDIT/RECONCILIATION_2026-12-08_CI883.md` — CI #883 prompt/relay reconciliation.
- `AUDIT/RECONCILIATION_2026-12-08_CI886.md` — latest actual run/artifact evidence and a supplemental CI last-250 count.
- `PROJECT_TEST_RESULTS.md` و`PROJECT_FEATURE_MATRIX.md` — old environment snapshots and newer CI886 addenda; read their dated boundaries.
- `docs/PHASE_LEDGER_0_100_2026-11-28.md` — phase evidence inventory, not a #800–#1013 conversation-point ledger.
- `docs/ENGINE_QUALITY_ROADMAP_AR.md` — planning source, not current verification.


## 10. تحديث لاحق بعد #1013 — مصالحة CI #911 (2026-12-09، ليست نقطة حوارية جديدة)

التقرير التفصيلي الجديد: `AUDIT/RECONCILIATION_2026-12-09_CI911.md`. هذا ملحق نتائج لاحقة لسجل #800–#1013، وليس إنشاءً للنقطة #1014. لا تُحوّل CI #911 أو Commit أو Phase إلى رقم تدقيق حواري.

- CI #911 / run `48175751264` نجح على source/test HEAD `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`: Unit 867/867، Integration 163/163، Fuzz 100/100، CPU 100/100، Build، DeckEditor 25 assertions، Deck-top 12/12، image loader 9/9، Worker 39/39، manifest/message matrix/artifact PASS.
- **تصحيح #964:** نتيجة #837 التاريخية 81/100 تبقى كما هي؛ Fuzz اللاحق 100/100 لا يغير تاريخها.
- **#968:** actor/prompt/response/BattleCmd fingerprint/attacker trace وno-progress guard موجودة في `tests/ocgFuzz.ts` ومخرجات CI تعرضها. لا إعادة تنفيذ.
- **#949–#954 / #962:** ANNOUNCE_CARD evaluator وفلترة الإنسان وCPU واختبارات D.D. Designator موجودة. الإغلاق جزئي؛ full opcode parity ما زال مفتوحاً.
- **#955 / #963:** لم تعد الحالة RUNTIME_NOT_RUN. Ritual Raven packed dual-value وBlack Luster Ritual select_max وPuppet Magic لها Runtime evidence. المتبقي Core order/permutation؛ `selects_must` لم يُعثر له على مسار رسمي مضمن فعلي، والصفر الافتراضي لا يُختلق.
- **#966 / MUST_ATTACK:** الحلقة العامة غير مثبتة كعيب منتج. الاختبارات تغلق حالات محددة فقط؛ Staunch Defender وبقية انتقالات MUST_ATTACK_MONSTER تبقى مفتوحة.
- **cancelledCpuAttacks:** إصلاح `fb0ae063d0dfe7f942a99a309e43ff935705e0f2` يمسح UID عند خروج MZONE وعند REMOVE_CARDS. اختبار `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42` يثبت نفس-turn leave/return عبر Core، وثبات UID، وعودة الوحش face-up Attack وعرضه في Core BattleCmd والهجوم دون RETRY.
- **حد الاختبار:** علامة الإلغاء مزروعة من fixture مباشرة؛ لم تُنشأ من مسار CPU طبيعي عبر Hint 549. لذلك الإغلاق هو seeded same-turn MZONE re-entry فقط. natural cancellation-origin flow NOT_RUN/NOT_PROVEN؛ وREMOVE_CARDS يحتاج اختباراً مستقلاً إن لم توجد تغطية أخرى.
- Staunch Defender `ygo_105737` هو أقرب اختبار مصدر موثق لم يكتمل Runtime: attack-announcement/replay بالسكربت المثبت.
- Terra Firma 14 prompts ما زالت SELECT_CARD / player 0 / hint 501 / سبع Mirror Force candidates؛ المصدر لم يُحدد.
- 15 message review flags queue لا bugs؛ raw Fuzz 651 وmanifest 648 عدادان مختلفان؛ لا فرق نهائي محسوم دون identity mapping.
- #978 UNRECONSTRUCTED، و#1013 يبقى وثائقياً؛ لا نمحو الفجوات أو نعيد ترقيمها.

**التصنيف بعد هذا التحديث:** ما أُغلق يُغلق على مستوى الحالة التي اختُبرت فقط؛ وما لم يختبر يبقى NOT_RUN / NOT_PROVEN / STATIC_ONLY. لا merge أو main أو Production.


## 11. Staunch Defender test attempt after #1013 (2026-12-09; no new conversation point)

- Added real pinned-Core test on `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf` for Staunch Defender's original attack-announcement path. Exact pinned script: `official/c92854392.lua`, passcode `92854392`, catalogue `ygo_105737`.
- CI #912 / run `48189607022` is pending/in progress in the current attempt record. Do not record pass/fail until the final log is inspected.
- This is a post-range test/CI event, not a new numbered conversational audit point. No #1014 is created from the workflow number or commit.
- Report: `AUDIT/RECONCILIATION_2026-12-09_STAUNCH_DEFENDER.md`.


## 12. Staunch Defender test outcome — CI #912 and tracing follow-up (2026-12-09)

- CI #912 on test commit `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`: **FAILURE**, Unit 867/867 PASS, self-check PASS, Integration 163/164. Exact error: generic UI select callback could not find Blue-Eyes; no trace was emitted before the callback threw. All later workflow steps were skipped.
- This is a fixture/prompt-identification failure until the actual select prompt is identified; it is not a proven product defect and does not close the Staunch Defender Runtime question.
- Follow-up commit `8c02262bf468a7bbb0228bebb4f9086fc6ebf727` adds select and raw Core prompt tracing, choosing a legal fallback candidate solely to keep the test alive long enough to report the actual options. CI for that commit was not yet observed.
- No new numbered conversational audit point is inferred from CI run #912 or these commit SHAs.
- Report: `AUDIT/RECONCILIATION_2026-12-09_STAUNCH_DEFENDER.md`.


## 13. CI #913 cancellation — operational, not a test result (2026-12-09)

- CI #913 on test commit `8c02262bf468a7bbb0228bebb4f9086fc6ebf727` was cancelled during Unit Tests; all later quality gates were skipped. No inference about Staunch Defender behavior is allowed from this run.
- Workflow config has `cancel-in-progress: true` for a branch-scoped concurrency group. The branch was advanced with a documentation-only commit while this run was active; that timing is consistent with the cancellation. Do not update the PR branch during the next CI run.
- The trace test remains **NOT_VALIDATED** until a completed run. #912's fixture failure remains preserved separately.


## 14. مصالحة لاحقة — CI #916 واختبار Staunch Defender (2026-12-09؛ ليست نقطة حوارية جديدة)

- CI [#916](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48195168396) نجح بالكامل على commit الكود/الاختبار `33df45e662e4f5afc9856d91cbc93a559abd134b`: Unit 867/867، self-check، Integration 164/164، Fuzz 100/100، CPU 100/100، Build، Deck-top 12/12، DeckEditor 25 assertion، image loader 9/9، local Worker/Relay/WebRTC/Lockstep، manifest/message matrix/artifact PASS.
- **Staunch Defender PASS** الآن: السكربت الأصلي المثبت `official/c92854392.lua`، passcode `92854392`. التتبع فصل نافذة هدف الهجوم الأولى السابقة لسلسلة الفخ، التي عرضت Marshmallon وBlue-Eyes، عن نافذتي الهدف اللاحقتين بعد اختيار/قبول Staunch، اللتين عرضتا Blue-Eyes وحده. لا Core RETRY/rejected response.
- هذا يغلق السيناريو المحدد للبطاقة والـfixture فقط؛ لا يغلق جميع MUST_ATTACK_MONSTER أو إزالة مصدر التأثير أو تعدد المجموعات أو RETRY أو زوال الهدف.
- Fuzz: 71,639 prompt/response؛ 100/100 complete؛ صفر rejected/unanswered/guard-surrender؛ صفر BattleCmd no-progress؛ 7,247 UID checks بلا mismatch؛ 2,948,806 projected card checks بلا mismatch؛ 71,739 chain snapshots بلا normalized mismatch؛ 651 raw unique codes. 7 chain sessions بلا CHAIN_END كانت بعد terminal WIN فقط.
- CPU: 50 mirrored pairs؛ Hard 79–21، Normal 21–79، بلا تعادل؛ heuristic depth-1 فقط.
- DeckEditor: 25 assertion على Chromium desktop 1440×900/mobile 390×844؛ Deck-top 12/12؛ image loader 9/9. تبقى delete وImport/Export وكل Settings mutation/كل routes وAndroid/WebView مفتوحة.
- Artifact ID `16234696629`، 1,309,592 bytes، SHA-256 `f1e2bd8281808c6b99264e57d86f243854a6fe6606ab5e20762ae099fc8ce841`.
- 3,208 IDs؛ 3,183 exact CDB match؛ 16 name-only unverified؛ 9 unavailable؛ Arabic gaps 11 + 7؛ 775 source art refs / 0 runtime art refs / 3 local matches؛ matrix 94 types / 15 review_required؛ Fuzz raw 651 مقابل manifest 648 عدادان مختلفان بحاجة إلى provenance reconciliation.
- #912 failure و#913/#914 cancellation و#915 fixture assertion mistake تبقى في التاريخ؛ #916 هو أول complete PASS بعد تصحيح ترتيب pre-chain/post-chain. لا يُمحى التاريخ ولا يُحوّل CI إلى رقم نقطة حوارية.
- لا #1014 مستحدثة. main unchanged؛ PR #2 Draft/Open/Not merged؛ لا Production.

**Next:** بقية MUST_ATTACK_MONSTER: effect-source removal، multiple groups، source/attacker leave، target disappearance/restricted RETRY؛ ثم natural cancelledCpuAttacks Hint 549 lifecycle وREMOVE_CARDS assertion؛ ثم SELECT_SUM permutation وANNOUNCE_CARD full parity؛ ثم Terra Firma/data/message/network/device boundaries.


## 15. مصالحة لاحقة — CI #917 وVolcanic Doomfire source removal (2026-12-09؛ ليست نقطة حوارية جديدة)

- CI [#917](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48196776883)، Run ID 48196776883، اكتمل SUCCESS على exact HEAD 3ee71741bf2b13f1afd6486866be1597eecc39b1؛ job 147938519679.
- Unit 867/867؛ self-check؛ Integration 165/165؛ Fuzz 100/100؛ CPU 100/100؛ Build؛ Deck-top 12/12؛ DeckEditor browser؛ image loader 9/9؛ local Worker/Relay/WebRTC/Lockstep؛ manifest/message matrix/artifact PASS.
- الاختبار الجديد Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions نجح على pinned OCGCore. يثبت عودة Core target list إلى Saggi/Feral Imp بعد Compulsory Evacuation Device إعادة Doomfire إلى اليد وخروجه من MZONE، وعودة M2/EP flags، وهجوم لاحق دون RETRY.
- Commit 3ee71741 غيّر tests/integration/ocgcore.test.ts فقط؛ لا production source patch. لذلك النتيجة ليست FIXED BY NEW PRODUCTION CHANGE، بل **RUNTIME PASS / SOURCE-REMOVAL SCENARIO COVERED**.
- لا يثبت هذا الاختبار multiple groups أو target disappearance أو source/attacker departure أو restricted RETRY أو دورة cancelledCpuAttacks الطبيعية.
- Fuzz 71,639 prompts/responses؛ 100/100 complete؛ صفر rejected/unanswered/guard surrender/no-progress؛ 71,739 snapshots؛ 7,247 UID checks؛ 2,948,806 projected-card checks؛ 651 raw codes. 7 unclosed chain sessions كلها بعد terminal WIN.
- CPU 50 mirrored pairs: Hard 79–21، Normal 21–79، بلا تعادل؛ depth-1.
- Artifact 16232918799، 1,309,614 bytes، SHA-256 9f022b4fa2b743e26c3020cea977b4a6b7056041b9d0a157d114a08d5fd5d43a.
- Manifest 3,208 IDs / 3,343 CDB / 2,683 Lua / 3,183 exact / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source art / 0 runtime art / 3 local matches؛ matrix 94/15. Fuzz raw 651 مقابل manifest 648 لا يزال غير reconciled.
- التاريخ السابق محفوظ: #912 fixture failure، #913 cancellation، #916 Staunch Defender bounded PASS، #917 Doomfire bounded PASS. لا يُنشأ #1014 من CI.
- main dea523b07dc69c222358606f8c5887d98094d956؛ PR #2 Open/Draft/Not merged؛ لا Production.

**التصنيف بعد #917:** MUST_ATTACK_MONSTER مصدر Doomfire المستمر مغلق لهذا السيناريو فقط؛ بقية المصفوفة تبقى OPEN/NOT_RUN كما سبق. لا تعمم النتيجة ولا تضعف الاختبارات المتبقية.

## 16. مصالحة لاحقة — CI #926 / multiple Taunt groups (2026-12-09؛ ليست نقطة حوارية جديدة)

- CI [#926](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557) Run ID 48255797557، انتهى SUCCESS على exact HEAD `154b1ded161d668cb668047217f955a383327468`; Integration 166/166.
- اختبار مجموعتي Taunt الأصليتين PASS: Core يطلب من المدافع اختياراً بين هدفي `MUST_ATTACK_MONSTER` المستقلين؛ يظهر Marshmallon وBlue-Eyes، ويستبعد Saggi؛ لا RETRY.
- هذا يثبت السيناريو المحدد ولا يغلق mixed effect families أو target/source/attacker departure أو restricted RETRY.
- CI #919–#925 محفوظة كأرقام workflow development، وتشمل fixture/observer failures وcancelled run؛ #926 هو corrected complete PASS.
- التقرير التفصيلي: `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`.
- لا ينشأ #1014 من CI #926 أو commit التوثيق. #964 ليس سقف التدقيق؛ الملف الحالي يربط تاريخياً نطاق #800–#1013 فقط ولا يدعي أن كل نقطة منفردة أعيد بناؤها. استمر في الترقيم الحواري من آخر نقطة موثقة مستقلة عند الحاجة، ولا تخلطها بأرقام GitHub Actions.



## Post-range evidence update — CI #943 (not a new conversational audit point)

This update records work after the reconstructed range #800–#1013. It does not create #1014 and does not repair missing historical transcripts by inference.

- CI #943 on 70fb616ecb6a2a4380c65da0a04e5f520483b88e passes the real pinned-Core REMOVE_CARDS cleanup test after a naturally accepted Hint 549 cancellation. The raw message is observed at duel.update before adapter application; the cancellation marker and exact physical attacker are present before the message and absent after. Same turn, 0 rejected responses.
- CI #943 Unit 867/867, integration 171/171, self-check and all 19 substantive quality gates PASS. Detailed report: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md.
- CI #942 remains a failed test-observer attempt (170/171); the REMOVE_CARDS message was not visible at the prompt exchange callback. CI #943 moves observation to the actual update boundary. Preserve both.
- #964 historical Fuzz #837 remains incomplete at 81 duels. #968 Fuzz diagnostics are already implemented. #955/#963 SELECT_SUM cases are partly runtime-proven but pointer/order permutation remains open. ANNOUNCE_CARD full opcode parity remains open. #978 remains UNRECONSTRUCTED. #1013 remains documentation-only. #800–#904 remain non-reconstructable point-by-point from current central records.
- Do not conflate audit points, Phase 0–100, commits or CI numbers. CI #943 does not generate a conversational audit-point number.


## CI #943 revalidation note — #955/#963 and #949–#954/#960–#962

The complete CI #943 integration log (171/171 PASS) explicitly re-ran three existing SELECT_SUM tests (Puppet Magic exact sum, Ritual Raven packed dual-value, Black Luster Ritual select_max) and three existing ANNOUNCE_CARD tests (CPU D.D. Designator filter, human D.D. Designator legal menu, CPU Prohibition). All six passed with runtimes recorded in AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md.

This is bounded current revalidation, not exhaustive closure: SELECT_SUM pointer/order permutation remains open; selects_must and the low-half-zero/high-half-positive official case remain without an authentic bundled source path; ANNOUNCE_CARD full opcode parity remains open. CI #943 does not rewrite #964's historical Fuzz #837 81/100 incomplete result and does not create #1014.

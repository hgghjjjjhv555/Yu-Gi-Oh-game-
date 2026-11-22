# Remaining Risks — YGO Duel Origins

هذا السجل يحتوي المخاطر والقيود التي لم تُغلق بدليل هذه الجولة. لا يسرد الإصلاحات التي اجتازت اختبارها باعتبارها مخاطر مفتوحة.

| ID | الأولوية | المجال | الحالة | التأثير/السبب | متطلبات الإغلاق والدليل المطلوب |
|---|---:|---|---|---|---|
| YGO-RISK-001 | P1 | OCGCore/WASM/CDB/Lua | BLOCKED | لا أصول OCGCore في `assets/ocgcore`، والحزمة لم تُثبت، وفشل `prepare:ocgcore` عند GitHub DNS. لا توجد نتائج Core حقيقية لحالات Prompts الست أو إسقاط الحالة | Node 24، اعتماديات npm، sources المطابقة للـrevisions، بناء bundle/CDB/Lua/WASM، ثم تشغيل `test:ocgcore` و`test:integration` وسيناريوهات مبارزة ورسائل حقيقية |
| YGO-RISK-002 | P1 | TypeScript/build/release | BLOCKED | Node 22 بدل 24، `tsx`/Phaser/OCGCore وغيرها غير متاحة. TypeScript العالمي أعطى 576 diagnostics يغلب عليها missing packages/cascade | بيئة Node 24 و`npm ci` نظيف، ثم `npm run check`, `npm test`, `npm run build` وtypecheck بلا diagnostics، مع حفظ logs |
| YGO-RISK-003 | P1 | Watch identity/Nostr | BLOCKED_RETEST | منطق fail-closed والتوقيع reviewed ساكنًا، لكن الاختبارات لا تعمل لغياب `nostr-tools`، ولم يُرسل/يتحقق حدث Nostr حقيقي | تثبيت dependency، تشغيل `lobby.test.ts` وSpectator tests، واختبار relay في بيئة staging مصرح بها مع بيانات اختبار |
| YGO-RISK-004 | P1 | Lockstep/Replay/mirrored duel | NOT TESTED / BLOCKED | لا اختبار OCGCore integration، ولا عميلين مستقلين، ولا تبادل browser/WebRTC؛ لا تثبت اختبارات class-level تطابق اللعبتين | OCGCore الحقيقي، عميلان مستقلان، replay fixtures حقيقية، اختبار duplicate/out-of-order/drop/reconnect ومقارنة snapshots/sequence |
| YGO-RISK-005 | P1 | Multiplayer WebRTC/TURN | NOT TESTED | لا جلسة Peer-to-peer فعلية أو credentials/ICE/TURN؛ فتح socket لخدمة خارجية لا يكفي لإثبات البروتوكول | إعداد staging وTURN credentials قصيرة الصلاحية، عميلان على شبكتين منفصلتين، فحص signaling/ICE/data-channel/failure cleanup |
| YGO-RISK-006 | P2 | Browser UI/E2E/mobile | NOT TESTED | لا تشغيل متصفح/Android ولا فحص Console/Network أو RTL/دقة لمس من البداية للنهاية | تشغيل Vite بعد build ناجح، browser E2E على أحجام وشاشات/RTL/LTR وAndroid حقيقي عند التوفر |
| YGO-RISK-007 | P2 | `DECK_TOP` presentation | OPEN (historical finding YGO-AUD-005) | لا يزال كشف هوية أعلى Deck غير محسوم حسب اللاعب والمنطقة/الحالة؛ لا ينبغي عرض هوية بطاقة دون إثبات عقد OCGCore | مراجعة رسائل Core الحقيقية وتحديد صلاحية الرؤية حسب اللاعب، ثم اختبارات معلومات مخفية/مفتوحة |
| YGO-RISK-008 | P2 | Worker/Cloudflare/Discord | BLOCKED_REMOTE | اختبارات محلية ناجحة لا تثبت Remote D1 أو Discord OAuth أو Rate Limit service في Cloudflare | بيئة Preview مصرح بها، secrets اختبارية مؤقتة، نشر staging واختبارات API/DB/OAuth دون Production |
| YGO-RISK-009 | P3 | verify-original recovery helper | BLOCKED | `.recovery/original` غير موجود في الأرشيف، لذلك لا تعمل أداة المقارنة التاريخية | استعادة نسخة recovery موثقة ومطابقة إن وجدت؛ وإلا تبقى نسخة ZIP المرفقة هي الأساس الوحيد |
| YGO-RISK-010 | P2 | Performance/resource lifecycle | NOT TESTED | وحدات lifecycle محددة فقط؛ لا قياس ذاكرة أو CPU/زمن بدء أو مباراة OCGCore طويلة في المتصفح | Browser profiling لعدة مباريات متتابعة وReplay والتنقل وإغلاق المشاهد/الاتصالات مع heap snapshots |
| YGO-RISK-011 | P2 | OCGCore event-message coverage | NOT TESTED / BLOCKED | جرد عقد 0.1.6 كشف 18 نوع رسالة لا يظهر لها مستهلك صريح في `src/`؛ لم يُثبت بعد هل هي غير مستخدمة في MODE_GOAT أم علامات داخلية أم أحداث تحتاج عرضًا/تحديثًا. لا يوجد عيب سلوكي مؤكد دون التقاطها من المحرك | تشغيل WASM 0.1.6 بحمولات/بطاقات اختبار تولّد كل نوع، تسجيل الرسالة والـfield snapshot قبل/بعد، تصنيف الدلالة، ثم إضافة handler/regression فقط للأنواع التي تتطلب سلوكًا مرئيًا أو تغيير state |

## قيود مقبولة موثقة وليست أعطالًا مثبتة

- استئناف المبارزة بعد الانقطاع غير مدعوم بحسب `docs/MULTIPLAYER.md`؛ عودة اللاعب تبدأ غرفة جديدة. هذا `ACCEPTED_LIMITATION` ما دام سلوك المنتج لم يتغير.
- النظام موصوف كمبارزة peer-to-peer casual، والنتائج self-reported؛ لا anti-cheat خادمي تنافسي. لا ينبغي تقديم الإحصاءات الحالية كدليل مقاومة غش.
- TURN اختياري، وقد لا ينجح الاتصال خلف بعض أنواع NAT دون إعداده. هذه حدود إعداد موثقة، لا دليل تعطل كل الشبكات.
- مفتاح KLIPY في الواجهة معرّف كمفتاح browser-public حسب وثائق المشروع؛ الخطر هو إساءة استخدام الحصة/الـquota، وليس تسريب سر خادم مثبت.

## خلاصة الأولويات

لا يوجد P0 مثبت من الأدلة الحالية. مخاطر P1 أعلاه غير مغلقة بسبب الحواجز البيئية أو غياب تكامل حي؛ يجب عدم إطلاق ادعاء بأن المشروع اكتمل قبل إغلاقها. لا تُعد الإصلاحات الثلاثة الخاصة بـselftest مخاطر مفتوحة بعد نجاح اختبارات الانحدار المحلية.

## توضيح بعد الجولة الثانية

- تم إغلاق العيب المحدد `YGO-LOCKSTEP-RACE-001` في التحقق المعزول (UNIT_VERIFIED): قبول Race flags مثل GALAXY عبر BigInt bit-mask. لا يُسجل هذا العيب كخطر مفتوح.
- يبقى `YGO-RISK-004` مفتوحًا لأن تكامل Lockstep/Replay/المبارزة المعكوسة/المشاهد لم يُختبر مع OCGCore حقيقي أو عميلين مستقلين. حالة Race mask لا تثبت التكامل الشبكي أو تبادل Prompts كاملاً.

## إضافة الجولة الثالثة — ما بقي مفتوحاً بعد إصلاح نطاق الخلط

- العيب المحدد `YGO-OCG-SHUFFLE-SCOPE-001` أُصلح واجتاز 4/4 helper tests و40/40 adapter projection tests باستخدام stub. لا يبقى هذا العيب نفسه ضمن قائمة الأعطال المفتوحة.
- تظل المخاطرة الأوسع `YGO-RISK-001` مفتوحة: يلزم تشغيل الإصلاح واختبارات projection مع `ocgcore-wasm@0.1.6` الأصلي والموارد المطابقة، والتحقق من بيانات query الحقيقية للبطاقات المخفية وتتابع رسائل shuffle/sync.
- تظل فجوة TypeScript/build `YGO-RISK-002` مفتوحة: لا يوجد Node 24 ولا اعتماديات المشروع كاملة؛ `npm test` لم يبدأ وfull typecheck لم يكتمل على هذه البيئة.
- لا يثبت الـadapter stub التوافق الفعلي مع قيم enum أو decoder أو binary messages؛ لا تستخدم نتيجة 40/40 كدليل OCGCore integration.
- الملفات المرجعية Phase47/refined المسماة في طلب التدقيق غير متوفرة، وبصمة handoff المتاحة مختلفة عن بصمة Phase47 التي قدمها المستخدم. لذلك لا يمكن إغلاق provenance/Patch compatibility بالنسبة إلى Phase47 في هذه البيئة.

## إغلاق نتيجة محددة — 2026-11-21

- أُصلح `YGO-LOBBY-PRESENCE-RATE-001` (P2): كان `Lobby.receive()` يضيف مفتاح presence إلى خريطة rate قبل رفض هوية جديدة عند امتلاء `MAX_PEERS`. نُقل فحص السعة قبل التخصيص في `src/multiplayer/lobbyPresence.ts` وربط بالمسار الفعلي. اختبار helper 3/3 وstrict TypeScript للـhelper PASS.
- هذه النتيجة تغلق التسرب المحدد على مستوى ترتيب الكود والاختبار المعزول فقط؛ لا تغلق `YGO-RISK-003` ولا `YGO-RISK-006`، لأن Nostr relay الحقيقي وBrowser heap profiling ما زالا غير مختبرين.

## تحديث إعادة التحقق المستقلة — 2026-11-21

| ID | الأولوية | المجال | الحالة الحالية | الدليل/السبب في هذه الجولة | متطلبات الإغلاق |
|---|---:|---|---|---|---|
| YGO-RISK-002 | P1 | TypeScript/build environment | BLOCKED | full global tsc بلغ 576 diagnostics مع نقص dependency types، و`npm run build` لم يتجاوز `prepare:ocgcore`; لا build pass | Node 24، npm ci ناجح، ثم `npm test`, `npm run check`, `npm run build` ومعالجة أي diagnostics حقيقية متبقية دون stubs |
| YGO-RISK-003 | P1 | Lobby/Nostr identity and signing | BLOCKED | `watchHost` يفشل مغلقاً في المصدر عند الالتباس؛ لكن `tests/engine/lobby.test.ts` لم يعمل لأن `nostr-tools/pure` غير مثبتة | تثبيت deps وتشغيل test الذي يثبت unique/ambiguous/missing identity والتوقيع دون publish، ثم test transport contract محلي؛ Relay حي في بيئة اختبار مصرح بها عند توفرها |
| YGO-RISK-001 | P1 | OCGCore/WASM/CDB/Lua and duel state | BLOCKED | `assets/ocgcore` فارغ؛ prepare تعذر DNS، والاختبارات الستة المعروفة لم تبدأ | تنزيل revisions المعتمدة أو التحقق من إصدارات بديلة، فحص SHA/محتوى DB/Lua، تشغيل OCGCore الستة وintegration suite ثم مراجعة event coverage وprojection |
| YGO-RISK-004 | P1 | Lockstep/Replay/multiplayer duel | NOT TESTED / BLOCKED | regressions helper فقط؛ لا OCGCore ولا عميلين حقيقيين أو WebRTC | عميلان مستقلان وOCGCore حقيقي؛ replay chunking, mirrored duel, spectator privacy, disconnect/reconnect and Prompt/Chain race |
| YGO-RISK-006 | P2 | Browser/Android UI | NOT TESTED | لا Vite build أو browser/Android runtime | build ناجح ثم E2E على متصفحات وأجهزة واتجاه RTL/LTR |
| YGO-RISK-007 | P2 | DECK_TOP presentation | OPEN | دلالة الرؤية لكل لاعب لا تزال غير مثبتة دون Core message capture | سجل رسالة محرك حقيقية مع player/zone/visibility وقواعد إخفاء البطاقات قبل أي تعديل عرض |
| YGO-RISK-008 | P2 | Cloudflare/Discord/TURN remote | BLOCKED_REMOTE | 44/44 اختبارات Worker محلية لا تثبت Remote D1 أو OAuth/TURN | Cloudflare Preview مصرح به ببيانات اختبارية ثم اختبار migrations/auth/rate-limit/turn/relay |
| YGO-RISK-009 | P3 | verify:original | BLOCKED | التشغيل الفعلي فشل لأن `.recovery/original/src/engine/types.ts` غير موجود | توفير recovery bundle موثوق أو توثيق أن المقارنة التاريخية غير ممكنة |
| YGO-RISK-010 | P2 | Performance/resource lifecycle | NOT TESTED | لم يُلتقط heap/CPU/frame-time من المتصفح؛ المحاكي fuzz لا يقيس Phaser lifecycle | جلسات طويلة ومتكررة مع Browser performance/heap profiles قبل/بعد |
| YGO-RISK-011 | P2 | OCGCore event-message coverage | NOT TESTED / BLOCKED | قائمة 18 رسالة بلا مستهلك صريح ما زالت غير مصنفة؛ لا WASM runtime | توليدها في Core 0.1.6 وتصنيف آثارها على state/visibility/UI |

لم يُثبت P0 جديد. الحالات أعلاه تبقى مخاطر تحقق/وظائف مفتوحة ولا تُغلق بنتائج unit helper أو مراجعة المصدر فقط.


## المخاطر المتبقية بعد إصلاحات الجولة السابعة — 2026-11-21

| ID | الأولوية | المجال | الحالة | ما الذي لا يزال غير مثبت | متطلبات الإغلاق |
|---|---:|---|---|---|---|
| YGO-RISK-012 | P1 | duel bundle fingerprint generation/serving | BLOCKED | تم إصلاح مصدر عدم التطابق واختبار URL/lock identity وحداتياً، لكن لم يتوفر OCGCore bundle ولا Node24/deps لتوليد `duel.revision` v3 والتحقق من نشره من Vite `publicDir`، ولا يوجد عميلان للتحقق من قبول/رفض revision | تشغيل `npm ci` في Node24، `prepare:ocgcore`, `npm run build`؛ التأكد من أن `dist/ocgcore/duel.revision` يبدأ بـ`3-`، ثم تشغيل عميلين على buildين مختلفين وإثبات fail-closed عند اختلاف bundle |
| YGO-RISK-013 | P1 | Multiplayer TURN/ICE | BLOCKED | إصلاح cache والمهلة اجتاز Unit؛ لم تُختبر credentials صالحة مع Cloudflare Realtime TURN أو نجاح ICE relay خلف NAT | Worker Preview مصرح، مفاتيح اختبار قصيرة الصلاحية، عميلان على شبكتين منفصلتين، تأكيد ICE candidate pair من نوع relay ثم إنهاء الجلسة |
| YGO-RISK-014 | P2 | Network response lifecycle integration | NOT TESTED | call sites JSON نُقلت إلى helper محدود؛ لم تُختبر شاشات account/profile/GIF/card text في browser مع body stream متوقف أو API غير متاح | Browser tests على fetch stalled body لكل flow، مع التحقق من ظهور fallback وعدم تعليق الشاشة أو بقاء listeners |

تظل مخاطر OCGCore/WASM الفعلي وNostr/WebRTC/Cloudflare Remote/Browser E2E السابقة قائمة. لا تعتبر نتائج مجموعة 27/27 أو فحص syntax إغلاقًا لهذه المخاطر. الإصلاحات الثلاثة الجديدة ليست مخاطر مفتوحة سلوكية بحد ذاتها؛ المتبقي هو تحقق build/integration من ملفاتها وتكاملها الحقيقي.


## تحديث مخاطر الجولة الثامنة — 2026-11-21

| ID | الأولوية | المجال | الحالة | المتبقي غير المثبت | متطلبات الإغلاق |
|---|---:|---|---|---|---|
| YGO-RISK-015 | P2 | OCGCore asset regeneration after cache invalidation | BLOCKED | اختبر helper الذي يرفض stamp/output المفقود أو الفارغ (5/5)، لكن لم ينفذ `prepare:ocgcore`/trim على Node24 وCDB/Lua حقيقيين لإثبات إعادة بناء `data.json.gz` ثم `duel.json.gz` فعلياً | بيئة Node24 والاعتماديات وCDB/Lua؛ نفّذ المسار مرة مع أصول موجودة، احذف كل output مع إبقاء stamp وأعد التشغيل، ثم اختبر ملفاً صفري الحجم؛ افحص gzip/JSON/CDB counts و`duel.revision` النهائي |

الإصلاح السلوكي للـcache helper UNIT_VERIFIED؛ الخطر المفتوح هنا هو تكامل التوليد الحقيقي فقط.


## إعادة تقييم المخاطر بعد تشغيل 2026-11-21

- **YGO-RISK-001 OCGCore:** أُغلق نقص الأصول فقط: sources pinned أنتجت ملفات حقيقية وcounts/SHA محفوظة. يبقى **FAIL/INVESTIGATING** للسلوك: suite 11/19؛ خمس من الحالات التاريخية الست تفشل (Monster Reborn، Pot of Greed، Card Trooper، second Continuous Trap، Big Eye). Panther المحدد PASS.
- **YGO-RISK-002 build:** Node 24، npm ci، npm test 787/787 وproduction build PASS. يبقى تحذير esbuild install scripts وتحذير chunk size؛ لا Git baseline للتاريخ.
- **YGO-RISK-003 lobby:** اختبار الوحدة اجتاز بعد ضبط توقيته لحد presence كل ثانيتين. هذا لا يثبت relay عام أو Lobby بين شبكات.
- **YGO-RISK-004 multiplayer/replay:** integration 38/54 مع إخفاقات Lockstep/replay/mirrored duel/spectator؛ لم يُختبر عميلان مستقلان.
- **YGO-RISK-005 WebRTC/TURN:** لم يحدث ICE P2P أو relay pair حي، ولا اختبار تجديد credentials؛ NOT TESTED.
- **YGO-RISK-006 browser/Android:** Chromium headless حمّل production preview؛ لا E2E تفاعلي. Android BLOCKED لغياب جهاز.
- **YGO-RISK-008 Cloudflare/Discord:** BLOCKED لعدم وجود preview authorization/test app credentials؛ لا نشر Production.
- **YGO-RISK-009 baseline:** BLOCKED؛ recovery وGit metadata غير موجودين.
- **YGO-RISK-016 coverage data:** smoke/fuzz اجتازا، لكن `scripts/coverage.ts` تعطل لغياب `game-data/online-cards.json`.
- **YGO-RISK-017 performance:** لم يُجمع profiling ذاكرة/CPU لمبارزات OCG طويلة أو متعددة. حجم build المرصود وحده لا يغلق القياس.

التفاصيل والأوامر والبصمات في ملحق 2026-11-21 من `PROJECT_TEST_RESULTS.md`.


## إعادة تقييم بعد تثبيت بذور اختبارات OCGCore — 2026-11-21

- تحضير الأصول والبناء على Node 24 اجتازا؛ لم تعد مشكلة الأصول/الوصول القديمة حاجزًا أمام بدء runner في هذه البيئة.
- أضيفت بذور ثابتة إلى fixtures فقط. تكررت `npm run test:ocgcore` بنتيجة 12/19 مرتين، مع سبعة إخفاقات مطابقة، وتكررت `npm run test:integration` بنتيجة 38/54 مرتين، مع 16 إخفاقًا مطابقًا. تصنف هذه الحالة **FAIL / INVESTIGATING**، لا BLOCKED.
- لا يثبت تكرار الاختبارات أن سببها واحد أو أن `DuelNetwork.seed` يغطي كل المصادر العشوائية. لا يُعدّل assertion أو يُختار seed لإخفاء الفشل قبل فحص سلوك OCGCore والبيانات والـfixture.
- تظل مخاطر العميلين المستقلين وWebRTC/ICE/TURN وCloudflare Preview/D1 وDiscord OAuth وAndroid وprofiling الأداء **BLOCKED / NOT TESTED** كما سبق؛ نجاح Chromium headless ليس E2E تفاعليًا.
- تفاصيل أسماء الحالات والبصمات والسجلات في `PROJECT_TEST_RESULTS.md`، ولا توجد patch موثوقة لغياب Git/recovery baseline.


## الحالة النهائية المعتمدة — 2026-11-21 (تتقدم على جداول اللقطات التاريخية أعلاه)

الجداول الأقدم تحفظ تاريخ الجولات السابقة، وقد تحتوي حالات مثل BLOCKED أو أعداد suite التي عولجت لاحقًا. عند التعارض، استخدم هذا الملخص مع `AUDIT_FINAL_REPORT.md` وملحق الإغلاق في `PROJECT_TEST_RESULTS.md`.

| المعرّف/المجال | الحالة النهائية | ما يثبته الدليل وما لا يثبته |
|---|---|---|
| بناء TypeScript/اختبارات المشروع | PASS في Node 24.22.3 على Linux x64 | `npm ci` نظيف، `npm test` 797/797، فحص tsc، البناء، وnpm audit صفر. تبقى ملاحظة esbuild allowScripts وتحذير chunks >500KB؛ لا profiling أو تحقق منصات أخرى. |
| OCGCore/WASM المحلي | PASS للـsuite المحددة: 19/19 | أصول محلية مولدة من sources pinned، 3343/14714 cards و2683 scripts. لا يثبت كل قواعد اللعبة أو كل البطاقات أو كل رسائل المحرك. |
| اختبارات تكامل محلية | PASS للـsuite المحددة: 54/54 | لا تثبت تشغيل عميلين مستقلين أو خدمة منشورة. |
| بيانات التغطية الشاملة | BLOCKED | smoke 2408 وfuzz 300 مباراة اجتازا؛ إنشاء التقرير الشامل يتطلب `game-data/online-cards.json` وهو غير موجود. لا بديل اصطناعي. |
| واجهة المتصفح/Android/اللمس وإمكانية الوصول | NOT VERIFIED / NOT RUN | لا يوجد E2E تفاعلي أو جهاز Android أو تحقق قارئ شاشة/لمس. |
| Multiplayer/WebRTC/ICE/TURN/relay/Nostr حي | NOT VERIFIED / NOT RUN | لا عميلان مستقلان أو جلسة شبكة حقيقية، ولا relay/TURN staging. نجاح اختبارات محلية لا يغلق هذا المجال. |
| Cloudflare/D1/Discord/OAuth بعيد أو إنتاج | NOT VERIFIED / NOT RUN | لا نشر أو تعديل إنتاج؛ يلزم Preview مصرح وبيانات اختبار. |
| `DECK_TOP` وevent-message coverage الشامل | OPEN / NOT VERIFIED | لم تُلتقط رسائل Core الحقيقية لتصنيف دلالات الرؤية/الأحداث غير المستخدمة. |
| الأداء طويل المدى/الموارد | NOT RUN | لا قياس CPU/heap/frame time لجلسات متصفح/مبارزات طويلة. |
| تاريخ Git/recovery/provenance | NOT AVAILABLE | لا Git metadata ولا recovery الأصلية في الأرشيف، لذا لا توجد مقارنة تاريخية موثوقة. |

لا يوجد ادعاء باكتمال الاختبار. الإصلاحات الخمسة الموثقة في التقرير اجتازت regressions المحلية ذات الصلة؛ قيود تكامل المنصات والشبكات والبيانات أعلاه ما زالت مفتوحة حتى توفير البيئة والأدلة المطلوبة.

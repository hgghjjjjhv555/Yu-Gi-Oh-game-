> **Execution-order supersession — 18 December 2026:** this document remains a detailed technical roadmap and branch reconciliation record. Its earlier phase ordering is superseded by the user's current preferred sequence in [MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md](../MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md): (0) complete Monster Reborn, (1) full local/external dependency inventory, (2) make the runtime genuinely Offline/local-first, (3) SELECT_SUM, (4) OCGCore messages and remaining engine rules, (5) CPU/AI, (6) performance, (7) Android/APK, (8) UI, (9) release. Branch details and candidate extraction guidance are in [BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md](../AUDIT/BRANCH_INTELLIGENCE_AND_EXTRACTION_REGISTER_AR_2026-12-18.md). This sequence is the governing order; do not use the earlier ordering below where it conflicts.

---

# خطة التكامل والتنفيذ المرحلي وخارطة التحسينات العامة

**تاريخ المراجعة:** 18 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**مركز العمل الوحيد:** `audit/engine-quality-roadmap-20261123` (#2)  
**الحالة:** خطة تشغيلية حية؛ تُحدّث مع كل مرحلة ونتيجة اختبار مثبتة.

> هذه الوثيقة هي المرجع التنفيذي لترتيب العمل القادم، وربط متطلبات المنتج العامة بمراحل الإصلاح والاختبار وانتقاء تغييرات الفروع. لا تلغي سجلات التدقيق التاريخية ولا تستبدل `project-control/`. لا تمنح إذناً بدمج PR إلى `main` أو بدمج أي فرع كامل.

## 1. القرارات الحاكمة

1. #2 هو فرع التطوير والتكامل الوحيد. لا نوزع إصلاحات متوازية على فروع كثيرة.
2. الفروع الأخرى مصادر أدلة وملفات مرشحة فقط. لا نثق بنتائج CI الخاصة بها كإثبات لسلامة #2؛ نعيد تشغيل الاختبار على #2 بعد انتقاء التغيير.
3. لا دمج كامل ولا cherry-pick عشوائي ولا استبدال ملف مختلط بالكامل. كل نقل يكون على مستوى patch/وظيفة/اختبار محدد، مع مقارنة محتوى الملفين وسياق الاستدعاءات.
4. لا نغيّر `main`، ولا ندمج PR #2، ولا ننشر، ولا نغيّر ملفات اللعب الجماعي المحمية دون موافقة مستقلة صريحة.
5. لا تعديل إنتاجي لإرضاء اختبار شكلي. عيب قواعد/محرك لا يثبت إلا بمسار بطاقة/سكريبت أصلي وOCGCore WASM الحقيقي، أو بعقد واضح منفصل إذا كان الاختبار للوحدة/المحول.
6. لا نعدّ اختباراً ناجحاً على commit آخر دليلاً على الرأس الحالي. كل PASS يجب أن يسجل SHA واسم التشغيل ونطاقه.
7. بعد كل مرحلة: تقرير نتيجة، قائمة ما تغير، قائمة ما بقي، روابط الاختبارات، وتحديث handoff والخطة. الفشل والإلغاء والتشغيل الجزئي يسجل كما هو ولا يحذف من التاريخ.
8. ملفات Project Control المولّدة لا تعدل يدوياً. تعدل المصادر canonical JSON/JSONL ثم يشغّل `node scripts/project-control.mjs` و`--check` في بيئة المشروع.

## 2. خط الأساس الحالي

| العنصر | الحالة المثبتة |
|---|---|
| #2 HEAD قبل إصلاح Monster Reborn | `7389853d35513ad9deefc86f41f69bf5e352cec7` |
| #2 HEAD بعد إصلاح المصدر والاختبارات | `3a3e8e84e509446c079b07ef0a711f948dbeaa49` |
| `main` HEAD الفعلي | `e7ecd47924abd2d71ef61b1ba823856528bdbc03` |
| PR #2 | Open / Draft / Not merged؛ لا دمج |
| PR #2 base SHA في بيانات GitHub | `dea523b07dc69c222358606f8c5887d98094d956`؛ يبدو قديماً مقارنةً برأس main الفعلي ويحتاج تسوية منفصلة |
| PR #2 حجم ancestry المعروض | 1,603 commits في لقطة 18 ديسمبر؛ هذا عداد commits وليس عدد إصلاحات مثبتة |
| آخر CI قبل إصلاح Monster Reborn | Engine/Data Quality #1300 على `7389853...`: فشل الوحدة فقط؛ فحص Project Control وتصنيف المصدر نجحا |
| Card Regression #448 على `7389853...` | SUCCESS |
| SELECT_SUM Diagnostic على `7389853...` | SUCCESS؛ لا يثبت إغلاق كل فجوات SELECT_SUM |
| اختبار رأس `3a3e8e8...` | لم يكن له تشغيل CI متاح عند إنشاء هذا التحديث؛ الحالة WAITING_FOR_CI، وليست PASS |

### الإصلاح الذي دخل #2

Commit: `3a3e8e84e509446c079b07ef0a711f948dbeaa49`

- `src/data/banlist.ts`: نقل Monster Reborn إلى LIMITED (نسخة واحدة) بما يطابق السياسة الموجودة على main، مع بقاء GOAT التاريخية مانعة لها.
- `tests/engine/banlist.test.ts`: اختبار نسختين من Monster Reborn، الاحتفاظ بواحدة واستبدال الزائدة، وفحص صريح لفرق القائمة الحالية عن GOAT.
- `tests/engine/decks.test.ts`: اعتبار Yugi المحفوظ نسخة تاريخية معروفة قابلة للترحيل، بدلاً من افتراض أنه يجب أن يكون غير قانوني في كل قائمة حالية؛ ويظل تعديل اللاعب محفوظاً.

هذا تعديل مصدر واختبارات محدود، ولم يُغيّر main أو ملفات الشبكة. لا يعد مكتملاً قبل تشغيل الاختبارات على commit جديد.

## 3. مصفوفة الفروع: ما نحتفظ به وما ننتقيه

| الفرع | الدور | القرار |
|---|---|---|
| #2 `audit/engine-quality-roadmap-20261123` | مركز التكامل | المصدر الأساسي؛ نحافظ على ميزاته ونضيف إليه |
| #11 `test/offline-ocgcore-runtime-20261216` | قاعدة Offline / OCGCore runtime | مرشح لاستخراج Service Worker والقبول Offline؛ لا يدمج كاملاً |
| #12 `perf/pinned-card-textures-20261216` | تجميع Offline/cache/texture | مرجع مقارنة؛ بعض عمله موجود أصلاً في #2، والباقي يحتاج انتقاء |
| #14 `feat/local-card-artwork-pack-20261217` | حزمة صور محلية | مصدر أصول/كتالوج مرشح؛ لا ينسخ 3,209 ملفات أو يدمج كاملاً |
| #10 `feat/offline-core-cache-20261216` | محاولة Offline أقدم | متجاوز بـ#11؛ لا نكدّس الاثنين |
| #5 / #6 / #7 | PLAYER_FEEDBACK وSELECT_SUM | متجاوزة وظيفياً في أجزاء رئيسية من #2؛ لا نعيد استيرادها بالجملة |
| #9 `fix/chain-window-attack-identity-20261216` | هوية نافذة الهجوم | PARTIAL / غير مثبت بمسار بطاقة أصلي وCore؛ لا ينقل قبل إثبات مستقل |
| #4 | استخراج/مراجعة PR #2 | مرجع توثيقي، لا مصدر كود |
| R6 | تدقيق جنائي أقدم | مرجع تاريخي فقط؛ كل ادعاء يعاد ربطه بمصدر واختبار على #2 |
| #15 UI Arena Redesign | إعادة تصميم الواجهة | مجمد/مؤجل؛ لا نخلطه بإصلاحات المحرك أو الموارد |
| `feature/ui-arena-polish-20261217` | alias تاريخي لرأس #2 سابق `f071465...`؛ أصبح الآن متأخراً عن #2 الحالي وليس خط تطوير مستقلاً |
| `docs/offline-dependency-inventory-20261216` | جرد التبعيات | مرجع معلومات، لا ينسخ فوق وثائق أحدث دون مقارنة |

**تنبيه:** أسماء الفروع والرؤوس أعلاه هي لقطة التدقيق الأخيرة. قبل كل عملية نقل، يعاد جلب HEAD الفعلي والـPR status والـdiff؛ لا نعتمد على SHA قديم إذا تحرك الفرع.

### ميزات #2 التي يجب ألا تضيع

- `src/ocgcore/choices.ts`: تحقق الفهارس الفريدة والصحيحة عبر عائلات الاختيار، ANNOUNCE_CARD scoring للـCPU؛ نسخة #2 أغنى من النسخ المقارنة.
- `src/ocgcore/duel.ts`: FACEUP_HINT، HAND_RES، PLAYER_HINT، CHAIN_DISABLED، وحالة selection/selectionClear.
- `src/engine/duel.ts` و`src/scenes/DuelScene.ts`: عقود الأحداث وعرض RPS/Hints.
- اختبارات `ocgcore-runtime-gaps`: إثبات محدود مع Core حقيقي وLua fixtures اختبارية؛ لا نرفعها إلى إثبات official-card ما لم يكن السكربت الرسمي مستخدماً.
- `cardTextureCache.ts` و`cardImageLifecycle.ts`: موجودان في #2 ومطابقان في أجزاء إلى #12.
- `cardImages.ts`: passcode resolution والـtokens.
- `deckCodes.ts` وحماية Deck Editor: حدود الاستيراد، canonical IDs، أخطاء التخزين والحفاظ على تعديلات اللاعب.
- Anime renderer/settings في #2: لا نستبدلها بإصدارات #12/#14 التي عطلت Anime.

## 4. فجوات الفروع التي لا يجوز اعتبارها محلولة

### Offline

- #2 يفتقد Service Worker/تسجيل Offline وprecache generator وقبول cold-start.
- #12 أثبت warm-cache offline في Chromium فقط: Solo وبعض Spell/Trap وDeck Editor. لا يثبت أول تثبيت دون اتصال ولا Android/WebView.
- قيود المرشح: `cache.addAll` all-or-nothing، حد core precache 64 MiB، runtime cache 120 entries/2 MiB، عدم جمع كل stores عند clear/usage، واحتمال coupling بين AbortSignals في inflight cache.
- `downloadNextCardArtworkBatch()` قد يرفض الوصول إلى Cache Storage إذا `navigator.onLine` false قبل محاولة قراءة العناصر المخزنة.
- الشبكة والحسابات وNostr وTrystero وTURN وDiscord وLobby وSpectator تبقى Online-only ما لم تصمم وظيفة Offline حقيقية؛ لا نخترع Offline شكلياً.

### صور البطاقات والموارد المحلية

- #14 يحتوي 3,151 وجه بطاقة +36 صورة ميدان = 3,187 ملفاً؛ الحجم الخام المبلغ 93,909,673 بايت (~89.6 MiB).
- تغطية الحزمة لا تشمل 33 Token passcodes؛ 0/33 موجودة في pack وفق الفحص السابق.
- لا Alternate Art ولا Anime crops ضمن الحزمة الأساسية، والهولوغرام/المؤثرات مسار مستقل.
- الحقوق والترخيص وإذن إعادة التوزيع غير مثبتة. لا ننشر الحزمة قبل مراجعة المصدر وشروطه.
- المطلوب: ربط catalog بمصدر البطاقات الحالي نفسه، توليد manifest/sha256، التحقق من كل بطاقة/Token/field path، تحديث جميع دوال التحميل والـfallback والـcache، ثم اختبار Phaser image loader في المتصفح.

### OCGCore / قواعد اللعبة

- TASK-003 SELECT_SUM يظل PARTIAL / NOT_PROVEN. توجد ثمانية مسارات بطاقات أصلية محددة، لكن لا يوجد إثبات شامل mandatory groups أو zero-contribution أو exhaustive pointer/zone/adapter/CPU/Lockstep.
- TASK-002 MUST_ATTACK: نتائج محدودة لحالات معينة، لا إغلاق شامل لكل source/target departure وchain/replay ولا إثبات RETRY طبيعي عام.
- #9 attackSequence اختبار adapter اصطناعي فقط حتى الآن؛ لا يثبت official-card/Core sequence.
- TASK-013 HAND_RES/PLAYER_HINT: التنفيذ وعقد الحدث موجودان في #2؛ الإثبات المرئي في Phaser والـofficial-card provenance ما زالا منفصلين.
- كل اختبار قواعد يجب أن يستخدم النسخة المثبتة من Project Ignis scripts/CDB/WASM ومسار بطاقة أصلي عندما يكون الادعاء عن تأثير البطاقة. Fixtures Lua معدلة مسموحة لإثبات عقد API/رسائل محدد فقط ويجب وسمها كذلك.

### الشبكة والخصوصية

- إثباتات relay-only وTrystero/Nostr الحالية لا تثبت كل شبكات المنازل والهواتف والشركات ولا انقطاعاً حقيقياً طويل الأمد ولا خصوصية عنوان IP.
- يلزم اختبار NAT متعدد البيئات، UDP/TCP fallback، Android background/resume، انقطاع relay/reconnect، ضغط Worker، وسياسة الخصوصية/الموافقة حول public relays وP2P IP exposure.
- ملفات اللعب الجماعي المحمية لا تتغير في مراحل Offline أو engine دون خطة توافق واختبارات طرفين.

### البيانات واللغة العربية

- تبقى فروق passcodes خارج manifest والتكرارات وغياب CDB rows وname-only matches ونواقص النصوص العربية/مصادرها مسائل مستقلة.
- لا نضيف أسماء/نصوص/IDs بالتخمين. كل بطاقة تحتاج مصدرها وCDB/script/passcode/Arabic/art provenance.

## 5. خارطة متطلبات المنتج العامة ومراحلها

كل مرحلة لها نطاق واضح، مخرجات، واختبارات قبول. يمكن أن تتداخل أعمال التوثيق، لكن لا نتجاوز بوابة مرحلة تعتمد على نجاح مرحلة سابقة.

### المرحلة 0 — حوكمة الفروع وخط الأساس والاختبارات

**الأولوية: P0 — جارية**

- تثبيت #2 كمركز واحد، تسجيل رؤوس الفروع والـPRs والعلاقات والـcommon base.
- إصلاح بوابة CI الحالية دون تغيير main؛ تعديل Monster Reborn موجود، واختبارات الوحدة + Flute/Monster Reborn integration مضافة، وجميعها تنتظر full gate على HEAD الحالي.
- جرد الإصلاحات الموجودة في #2 قبل إنشاء الفروع، وتحديد ما لم يوثق منها بمقارنة commit/file/test.
- تحديث ملخص الفروع وقرار النقل وسجل التغييرات؛ عدم تكرار ميزات #2.
- تسوية Project Control canonical data والـgenerated views عبر generator في بيئة المشروع.
- لا دمج PR #2 إلى main حتى اجتياز جميع المراحل وموافقة المستخدم.

**بوابة الإغلاق:** full quality gate على HEAD محدد؛ run ledger وhandoff متزامنان؛ لا يوجد branch transplant بلا بطاقة قرار.

### المرحلة 1 — دقة المحرك ورسائل OCGCore

**الأولوية: P0 — بعد بوابة الاختبارات**

- إكمال فجوات SELECT_SUM حسب عائلاتها: mandatory، zero contribution، mixed zones/controllers، ordering/pointers، CPU/Lockstep.
- إكمال MUST_ATTACK lifecycle: المصدر/الهدف يغادر، عدة مهاجمين، chain/replay، وCore retry الطبيعي.
- مراجعة كل رسائل OCGCore ومصفوفة المعالجات: prompt، state projection، UI action، response، retry، cancellation.
- فحص summon/tribute/position/chain/target/cost/equip/token/counter/overlay وحالة LP والـUID.
- أي عيب إنتاجي لا يصلح إلا بعد reproduction حقيقي، ثم regression test أصلي.

**بوابة الإغلاق:** لا رسائل غير مفهومة بلا disposition؛ صفر ردود غير قانونية في fuzz؛ لا اختلاف حالة غير مفسر؛ السيناريوهات الحساسة مثبتة على Core الأصلي.

### المرحلة 2 — الصور المحلية والاعتمادية Offline

**الأولوية: P1 — أولوية منتج مبكرة بعد تثبيت بوابة المحرك**

- اعتماد المصدر/المصادر التي يستخدمها المشروع حالياً للصور، وعدم استبدالها بمصدر عشوائي.
- استخراج قائمة كاملة من كل Card ID/Passcode بما فيها 33 Token، field art، alternate art إن كان مطلوباً، وصور الظهر.
- تنزيل الصور محلياً من المصادر المعتمدة، مع manifest وSHA-256 وأحجام وأبعاد ونتائج HTTP/مصدر لكل عنصر.
- مراجعة الحقوق/الترخيص قبل إدراج/توزيع أي pack.
- تعديل resolver/catalog/path mapping وBootScene/DeckEditor/DuelScene/CardPanel وimage loader/cache والـfallback حتى لا يبقى طلب بعيد مطلوباً للبطاقات المحلية.
- معالجة Cache Storage/IndexedDB والتوازي والإلغاء والحذف وLRU وعدم تكرار التخزين.
- إضافة Service Worker وversioned precache للـapp/core، مع تقسيم required/optional resources واستعادة قابلة للفشل الجزئي.
- اختبار offline بعد cache دافئ، ثم cold-start بعد تثبيت/زيارة أولى، ثم airplane mode؛ واختبار صور البطاقات في كل شاشة.

**بوابة الإغلاق:** لا طلب شبكة لصورة بطاقة مغطاة محلياً؛ لا مسار مفقود؛ كل الأصول المطلوبة لها hash؛ Offline cold/warm acceptance؛ rollback عند فشل pack؛ لا تجاوز حدود الذاكرة.

### المرحلة 3 — كتالوج البطاقات وCDB وLua والعربية

**الأولوية: P1**

- مصالحة IDs/passcodes/aliases والصفوف المكررة والمفقودة في CDB.
- ربط كل بطاقة بالسكريبت الرسمي ومصدره وإصداره واعتمادياته.
- حصر النصوص العربية الناقصة وتدقيق المعنى والمصطلحات وRTL.
- فصل النص الرسمي وErrata وGOAT/Anime/Video Game، وفصل قواعد/banlists حسب format profile.
- إضافة بطاقة provenance report آلي يغطي الصور والنصوص والسكريبتات وCDB والاختبارات.

**بوابة الإغلاق:** لا بطاقة قابلة للعب مجهولة المصدر؛ كل نقص معلن؛ لا passcode مكرر بلا تفسير؛ النص العربي مرتبط بمعرف البطاقة الصحيح.

### المرحلة 4 — جودة CPU والذكاء الاستراتيجي

**الأولوية: P2**

- أولاً صفر prompts غير مغطاة/استثناءات/ردود مرفوضة.
- بناء evaluator موحد للموارد والـtempo والتهديد والنجاة والـlethal والـnegation والقيمة في المقبرة.
- ملفات استراتيجية حسب Deck/Archetype؛ لا الاعتماد على regex لنص البطاقة وحده.
- بحث محدود بميزانية زمن/ذاكرة، ثم benchmark على seeds وmatchups ثابتة.
- مستويات Beginner/Normal/Hard/Expert تختلف في القرار فعلياً لا في Noise فقط.
- الاحتفاظ بCPU Offline دون تحميل نموذج بعيد؛ التدريب/التقييم خارج المباراة وعلى بيانات اختبار غير شخصية.

**بوابة الإغلاق:** قانونية الردود ثابتة، لا تراجع في زمن الدور، تحسن إحصائي متكرر لكل مستوى، وتفسير قرارات قابل للفحص.

### المرحلة 5 — واجهة المستخدم وتجربة المبارزة

**الأولوية: P2، مع تأجيل إعادة التصميم البصري الواسع حتى تثبيت الوظائف**

- الحفاظ على هوية المشروع الحالية مع الاستفادة المرجعية من MDPro4/Master Duel دون نسخ حرفي.
- إصلاح هندسة لوحة المبارزة: منظور غير مسطح، مناطق البطاقات وأبعادها ونسبها وتباعدها الصحيح، إزالة اللوحات المكررة/المختلطة.
- قوائم سياقية منفصلة حسب حالة البطاقة: وحش بوضع انتظار، هجوم، بطاقة مقلوبة، تفعيل، استدعاء، تفاصيل. لا تظهر أوامر غير قانونية.
- ربط كل زر بفعل المحرك الصحيح، مع منع النقر المزدوج/تكرار الإرسال وإظهار حالة الانتظار/الرفض.
- قوائم استدعاء الوحوش/السحر/الفخاخ، Tribute selection، المؤثرات، انتقالات البطاقات، طبقات الخلفية والحركة.
- دعم الهاتف أفقياً بالكامل: اللمس، hit areas، safe areas، تغيير حجم الشاشة، منع التداخل، التمرير والـzoom عند الحاجة.
- تحديث LP والعدادات والعناوين والأسماء والمواقع حسب اللغة والاتجاه RTL/LTR فور الحدث.
- Deck Editor على الهاتف: شبكة كثيفة بست بطاقات أفقياً حيث تسمح أبعاد الشاشة، وتمرير رأسي واضح دون فقدان اللمس.
- الشاشات الرئيسية والإعدادات: اللغة، الصعوبة، الصوت/الموسيقى، الرسوم، holograms، مع حفظ تفضيلات المستخدم.
- نموذج الواجهة السابق BLACK GLASS / paper-glass يبقى مرجعاً اختيارياً للمراجعة، وليس تغييرا تلقائياً على التصميم الحالي. Home labels/Arabic copy/الأقسام لا تعتمد قبل موافقة التصميم.

**بوابة الإغلاق:** اختبار متصفح لكل حالة وقائمة وزر، اختبار touch/landscape، صور قبول بصرية، ولا توجد أزرار شكلية أو أحداث UI لا تتصل بالمحرك.

### المرحلة 6 — اللعب الجماعي والخصوصية والاعتمادية

**الأولوية: P2**

- استكمال NAT/TURN/relay failure/reconnect/background/resume/worker stress.
- اختبار عميلين مستقلين على commits وإصدارات بيانات متطابقة.
- مراجعة public relay visibility، IP exposure، private invitations، spectator codes، telemetry وconsent.
- الحفاظ على الملفات المحمية وعقود الرسائل؛ أي تغيير يتطلب migration/version test.

**بوابة الإغلاق:** اختبارات شبكات متعددة حقيقية، تعافٍ من الانقطاع، تطابق state/hash بين الطرفين، وسياسة خصوصية معلنة.

### المرحلة 7 — الأداء والذاكرة وAndroid

**الأولوية: P2/P3 — بعد ثبات المحرك والموارد**

- هدف اختبار منخفض الذاكرة: أجهزة 2 GB RAM مع 100–300 MB متاحة تقريباً؛ هذا هدف وليس حقيقة مثبتة.
- قياس PSS/RSS وJS heap وذاكرة GPU وفك الصور ووقت الإطار وLong Tasks وزمن CPU p95/p99.
- اختبارات 10 مبارزات متتالية و30 دقيقة ضغط، مع مراقبة الذاكرة بعد إغلاق المبارزة.
- تحسين التحميل الكسول والـtexture LRU ووقف timers/RAF في الخلفية.
- توافق Android Chrome/WebView واللمس والاتجاه ودورة حياة التطبيق.
- APK نهائي مؤجل؛ لا نبني release wrapper قبل اجتياز cold offline وengine/network gates. يمكن لاحقاً عمل smoke build غير نهائي فقط إذا كان ضرورياً لاختبار WebView.

**بوابة الإغلاق:** نتائج أجهزة حقيقية مع SHA/نسخة/موديل؛ لا crash/reload/ANR في السيناريوهات؛ حدود الأداء مشتقة من baseline لا من أرقام مخمّنة.

### المرحلة 8 — الإصدار والتسليم

**الأولوية: P3**

- مراجعة الترخيص والخصوصية والأمان والتبعيات.
- اختبار ترقية البيانات والحزم والرجوع إلى إصدار سابق.
- إصدار Release Candidate، سجل تغييرات، known limitations، وتوقيع/تغليف.
- موافقة المستخدم النهائية قبل دمج #2 إلى main أو نشر أي إصدار.

## 6. نظام نقل الإصلاحات من الفروع إلى #2

كل اقتراح نقل يمر بهذه البطاقة قبل التغيير:

| الحقل | ما يجب تسجيله |
|---|---|
| ID | رقم ثابت مثل PORT-001 |
| المصدر | الفرع + HEAD + commit/PR |
| الهدف | #2 + HEAD قبل التعديل |
| المشكلة | سلوك قابل لإعادة الإنتاج، لا اسم ميزة فقط |
| الموجود في #2 | ملف/دالة/اختبار وسبب عدم تكرار العمل |
| الفرق | patch صغير أو قائمة أسطر محددة |
| المخاطر | واجهات/حالة/شبكة/بيانات/أداء/توافق |
| الاختبار | unit + real Core + browser/device حسب الادعاء |
| النتيجة | PROVEN / PARTIAL / NOT_REPRODUCED / BLOCKED |
| القرار | REJECT / HOLD / APPROVED_FOR_INTEGRATION |
| التوثيق | رابط التقرير وcommit الاختبار |

### ترتيب انتقاء المرشحين

1. **PR #3 → #2:** سياسة Monster Reborn دخلت في commit `3a3e8e8...`; واختبار Flute الأصلي + Lord of D. + Blue-Eyes واختبار Monster Reborn real-Core/deck-limit أضيفا في `tests/integration/card-regressions.test.ts` بالcommit `f4e60f2...`. الاختباران ينتظران التشغيل على #2. لم ننسخ workflow PR #3 لأن `test:integration` الحالي يشملهما بالفعل.
2. **#11/#12:** offline shell وcache فقط بعد معالجة القيود، مع إبقاء build pipeline الحالي في #2.
3. **#14:** كتالوج وصور محلية بعد إضافة Tokens وتدقيق الحقوق والتحقق من المسارات؛ لا نقل pack كامل قبل ذلك.
4. **#9:** hold حتى يثبت attackSequence مع بطاقة أصلية وCore حقيقي.
5. **#5/#6/#7:** لا نقل لمكونات feedback/SELECT_SUM الموجودة في #2؛ تستعمل كمرجع لاختبارات إضافية فقط.
6. **#15:** لا نقل UI حتى مرحلة 5 وبعد تثبيت واجهات المحرك/الأحداث.

لا ينتقل أي بند لمجرد نجاح CI في الفرع المصدر. يجب أن يفشل/ينجح اختبار يميز السلوك المقصود على #2 قبل التغيير وبعده.

## 7. طبقات الاختبار المطلوبة

| الطبقة | ما تثبته | ما لا تثبته |
|---|---|---|
| Unit/contract | دوال/تحقق/تحويل payload | صحة تأثير بطاقة حقيقية |
| Modified-Lua + pinned Core | عقد Core/adapter ورسائل/Prompt في fixture محدد | أن البطاقة الرسمية تستخدم المسار نفسه |
| Official card script + pinned Core | تأثير بطاقة أصلي ومسارها الفعلي | كل بطاقات اللعبة أو كل التوقيتات |
| CPU/fuzz | ثبات الردود ضمن حدود prompts المولدة | تغطية كل rulings |
| Browser/Phaser | الأزرار/المشهد/الصورة/التخطيط والتفاعل | جهاز Android فعلي |
| Physical Android/WebView | اللمس والذاكرة ودورة الحياة والأداء | كل الأجهزة |
| Multiplayer two-peer | توافق الطرفين والـlockstep والرسائل | كل NAT/relay environment |

## 8. ملفات التوثيق ومصدر الحقيقة

- هذه الوثيقة: ترتيب المراحل ومتطلبات المنتج العامة وخطة النقل.
- `AUDIT/RECONCILIATION_2026-12-18_BRANCH_RECONCILIATION_AND_ROADMAP.md`: أدلة مقارنة الفروع والملفات والفروقات.
- `AUDIT/HANDOFF_LATEST.md`: آخر نقطة تسليم وروابط الأدلة والحالة الحالية.
- `NEXT_STEPS.md`: قائمة العمل القريبة فقط، وتربط إلى هذه الخارطة.
- `AUDIT/MASTER_AUDIT.md` و`AUDIT_MASTER_FINDINGS.md`: سجل الأدلة/الادعاءات التاريخية؛ لا يعدلان لإعادة كتابة التاريخ، بل تضاف طبقة تصحيح/ superseded عند الحاجة.
- `PROJECT_HUB.md`: نقطة الدخول والتنقل.
- `PROJECT_FEATURE_MATRIX.md`: مصفوفة المزايا والأدلة.
- `PROJECT_REPAIR_LOG.md` و`REMAINING_RISKS.md`: الإصلاحات والمخاطر.
- `project-control/*.json` و`runs.jsonl`: سجل التحكم الحالي؛ canonical فقط.
- `project-control/generated/*` و`PROJECT_SNAPSHOT.md` و`PROJECT_INBOX.md`: مخرجات generator، لا تعدل يدوياً.

### قاعدة التوثيق بعد كل مرحلة

1. سجل commit(s) التي غيّرت المصدر.
2. سجل SHA الذي اختبر فعلياً.
3. سجل workflow/run/job وروابط artifacts والنتيجة.
4. اذكر بدقة ما لم يُختبر.
5. حدّث هذه الخارطة و`NEXT_STEPS.md` و`HANDOFF_LATEST.md` عند تغير حالة العمل.
6. أضف سجل canonical في Project Control، ثم أعد توليد الملفات والتحقق منها عند توفر بيئة المشروع.
7. لا تنسخ الحالة نفسها في عشر وثائق؛ استخدم ID ثابت وروابط للمرجع الأصلي.

## 9. الحالة المفتوحة عند إنشاء هذه الخطة

- إصلاح Monster Reborn موجود في #2 على commit `3a3e8e8...`; ينتظر تشغيل CI جديد. لا نعلن PASS قبل تشغيله.
- بوابة Project Control القديمة نجحت في `--check` على سجلها القديم، لكنها لا تثبت أن السجلات محدثة حتى 18 ديسمبر.
- لا يمكن اعتبار Project Control متزامناً قبل تعديل canonical JSON/JSONL وتشغيل generator.
- لا يوجد إذن بدمج #2 أو أي فرع إلى main.
- كل المراحل 1–8 هي خطة مستقبلية؛ لا توصف بأنها منفذة قبل تقاريرها واختباراتها.


## 10. تحديث 18 ديسمبر — اختبار PR #3 مضاف إلى #2

- تقرير النقل: [PR #3 card regression port](../AUDIT/RECONCILIATION_2026-12-18_PR3_CARD_REGRESSION_PORT.md).
- `tests/integration/card-regressions.test.ts` مضاف إلى مجموعة التكامل الحالية؛ اختبار Flute يستخدم pinned OCGCore وbundle الرسمي، واختبار Monster Reborn يثبت النسخة الواحدة/رفض الثانية مع ثبات حجم المجموعة.
- لم تُنسخ workflow منفصلة؛ `npm run test:integration` يشمل الملف ضمن glob الحالي.
- لا يوجد حتى الآن تشغيل CI جديد على الرأس الذي يتضمن إصلاح Monster Reborn واختبارات البطاقة. الحالة IMPLEMENTED / NOT_YET_TESTED.


## 11. تدقيق حي للفروع وسجلات التحكم — 18 ديسمبر

- التقرير الحي [Live branch and Project Control snapshot](../AUDIT/RECONCILIATION_2026-12-18_LIVE_BRANCH_AND_PROJECT_CONTROL_SNAPSHOT.md) يسجل جميع الفروع الـ17 وPRs وعلاقات الاعتماد.
- PR #2 الحالي يعرض 1,603 commits و257 changed files؛ هذه أعداد GitHub metadata وليست عدد إصلاحات مدققة. main الفعلي `e7ecd479...`، بينما PR base metadata لا يزال `dea523b...`.
- `feature/ui-arena-polish-20261217` ليس رأساً مطابقاً لـ#2 الحالي؛ هو alias تاريخي لرأس سابق ومتأخر الآن.
- Project Control: `state.json` وSnapshot/Inbox مؤرخة 15 ديسمبر؛ `runs.jsonl` 279 سجلاً حتى #1256/Diagnostic #291؛ TASK-013 وFND-010 وصفهما قديم؛ `fixes.json` فارغ نتيجة ترحيل تاريخي غير مكتمل.
- لا نعدّل generated files يدوياً. المطلوب تحديث canonical records، ثم تشغيل generator و`--check` في بيئة المشروع.

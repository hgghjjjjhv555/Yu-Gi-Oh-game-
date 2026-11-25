# NEXT_STEPS — Yu-Gi-Oh Game

آخر تحديث: 2026-11-25 (بتوقيت بغداد) — أحدث تحقق كامل [CI #391 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566) على Commit `400f2ddfe16fd91af317b59c014178deb07e0649`. هذا التحديث يوثق النتائج ويحدد P1-02 كمهمة تقنية تالية.

ابدأ دائماً بفحص الفرع وHEAD وPR وحالة CI، ثم راجع `CURRENT_STATE.md` وهذا الملف. لا تعتبر أي خطوة مكتملة إلا بدليل جديد قابل للتحقق.

## أحدث تحقق كامل — CI #391

- Unit **838/838**؛ Self-check **60/60**؛ OCGCore Integration **109/109**؛ Fuzz **100/100** مبارزة و**70,486/70,486** رد Prompt؛ CPU Benchmark **100/100** مبارزة مكتملة؛ Production build وManifest وMessage Matrix وArtifact upload نجحت.
- Fuzz: صفر rejected/unanswered، صفر UID/field-state mismatches؛ **70,586** snapshots و**7,111** UID MOVE checks و**2,856,506** projected-card checks. 74 negative-LP snapshots و9 جلسات Chain بلا CHAIN_END بعد WIN نهائي فقط سجلات تشخيصية.
- Benchmark داخلي: Hard **81/19** وNormal **19/81**؛ متوسط القرار **0.3344ms/0.2876ms** وp95 **1.1357ms/1.1332ms**. لا يثبت تفوقاً خارجياً أو بحثاً أعمق.
- Manifest **3,208** بطاقة؛ Matrix **94** نوعاً / **17** تحتاج Handler review؛ Artifact [15042876282](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566/artifacts/15042876282)، 282,114 bytes.
- PR #2 Draft ومفتوح وغير مدمج؛ `main` ثابت على `dea523b07dc69c222358606f8c5887d98094d956`.

## نتائج مثبتة لا ينبغي تكرارها

- Mixed Triggers: CI #391 يثبت `PointEvent` حقيقياً من سكربتات Sangan/Witch/Peten الأصلية، عبر مجموعات Mandatory/Optional من الطرفين. التفاصيل في `docs/AUDIT_PHASE67_AR.md`.
- Lava Golem: التقرير `docs/AUDIT_PHASE66_AR.md`؛ CI #384 وإعادة CI #389/#391 نجحت.
- Face-down banish ثم إعادة البطاقة المستهدفة مع UID نفسه: CI #294؛ Book/Compulsory Lua fixtures، وليس سكربتات أصلية.
- Equip relation أثناء نقل السيطرة قبل حل MST: CI #305؛ Enemy Controller أصلي وBlack Pendant fixture محدود.
- تحسينات صور الأجهزة الضعيفة موجودة في المصدر وخطة Android؛ القياس على جهاز حقيقي غير منفذ.

## المهمة التقنية التالية — P1-02: مزامنة حالة Core مع Projection/اللوحة

**لا نبدأ بإصلاح عشوائي.** نبدأ بتدقيق مصفوفة الانتقالات وتغطيتها الحالية، ثم نختار أول فرق غير مغطى باختبار WASM/CDB حقيقي.

1. **بناء خريطة مصدر الحقيقة:** بعد كل Raw OCGCore message وsnapshot، قارن مناطق البطاقة وUID وowner/controller وsequence/position/face-up state، ثم counters وEquip/Target relations. لا تخترع UID لبطاقة مخفية أو مبهمة.
2. **إعادة استخدام التغطية الموجودة:**
   - Token metadata — المرحلة 39.
   - Counters — المرحلة 40.
   - Equip/Target projection ورسائل العلاقة — المرحلتان 41–42.
   - Occupied facedown slots — المرحلة 45.
   - UID بعد `SHUFFLE_HAND/SHUFFLE_EXTRA` — المرحلة 46.
   - `SHUFFLE_SET_CARD` و`SWAP` و`SWAP_GRAVE_DECK` وmetadata المناطق — المرحلة 47.
   - MZONE→HAND→MZONE — CI #288؛ MZONE→REMOVED face-down→MZONE — CI #294؛ Equip + control transfer — CI #305.
3. **الفجوات التي تستحق فحصاً أولياً:** Deck-top/`DECK_TOP`، مقارنة LP (ليست ضمن `OcgFieldPlayer` snapshot وتُطابق من رسائل LPUPDATE/DAMAGE/RECOVER/PAY_LPCOST)، وسلامة الإسقاط عبر سلسلة فيها عدة MOVE ثم حل روابط قديمة. تحقق من الملفات والاختبارات أولاً قبل إضافة Regression مكرر.
4. **حدود الخصوصية:** اختبر أن البطاقات المخفية لا تكشف Passcode أو اسمها في Prompt أو Duel Log أو projection؛ عند غياب هوية مرئية لا تدّعِ الحفاظ على هوية فيزيائية غير متاحة من Core.
5. **بوابة القرار:** أي اختلاف يجب أن يُثبت بــRaw Core trace + snapshot + projection قبل تغيير Adapter. إن لم يوجد اختلاف، سجّل الحالة مثبتة وانتقل للفجوة التالية. بعد إصلاح حقيقي: Unit ثم Integration ثم Fuzz ثم CI كامل.

## ما يبقى منفصلاً عن P1-02

- Message Matrix **94/17**: تابع تصنيف الأنواع فقط مع أدلة جديدة؛ 17 ليست Bugs ولا مبرراً لإضافة Handlers تخمينية.
- CPU strategy: لا توسع heuristics إلا بحالة Deck-specific جديدة واختبار أحمر قبل الإصلاح.
- Android/Offline/APK: مؤجلة حتى اختبار Chrome Android حقيقي وقياس الذاكرة والأداء.

## سجل سابق — Run #326 / المرحلة 63

- Commit الكود: `7bf4669faa33dddc1e25471335a1fbe0e40a00ad`؛ [CI #326 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806).
- Unit **836/836**؛ Self-check **60/60**؛ OCGCore Integration **101/101**؛ Fuzz **100/100**؛ CPU benchmark **50/50** زوجاً صالحاً؛ Production build وCard Manifest وMessage Matrix ورفع Artifact كلها ناجحة.
- أُغلقت الحالة التي كانت مسجلة تالياً بعد المرحلة 62: اختيار مواد Deck-specific في Deck زين مع Power Bond وChimeratech Overdragon. لا تخلطها مع Fusion-target selection التي أُغلقت في المرحلة 62؛ هذه فجوة مختلفة تخص عدد المواد عندما يسمح Core بالتأكيد مع بقاء مادة قانونية.
- Regression الأحمر أثبت أن Core يرسل `SELECT_UNSELECT_CARD` مع `can_finish=true` ومادة خامسة متاحة، بينما CPU كان يجيب `index:null`. بعد السياسة، يختار CPU المادة الخامسة عندما تفتح هجمة إضافية ضد وحش خصم وتترك ضرر Power Bond المتوقع فوق حد أمان 1000 LP. اختبار OCGCore يثبت المواد الخمس في Fusion Summon الفعلي.
- السياسة محصورة بـPower Bond/Overdragon؛ لا تعممها على Fusion monsters أو Decks أخرى. لا تغيير في Core أو Adapter أو Parser.
- Fuzz: 71,019 field snapshots؛ 2,902,362 projected-card checks؛ 7,173 UID MOVE identity checks؛ صفر UID/field-state mismatch، وصفر rejected/unanswered responses. Benchmark: Hard 79/21 وNormal 21/79، وهي مقارنة داخلية لا تقيس أداءً خارجياً أو عمق بحث إضافياً.
- Manifest **3,208** بطاقة؛ Matrix **94/17** (17 مراجعة تصنيف وليست 17 Bug). Artifact [14966207975](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806/artifacts/14966207975)، 282,207 bytes.
- التفاصيل والأرقام وحدود الاستنتاج في [تقرير المرحلة 63](docs/AUDIT_PHASE63_AR.md). PR #2 لا يزال Draft وغير مدمج؛ `main` ما زال على `dea523b07dc69c222358606f8c5887d98094d956`.

## الخطوة التالية بعد المرحلة 64 — تدقيق Mixed Mandatory/Optional Triggers

الهدف هو التحقق من اكتمال الأدلة القائمة، لا إضافة نسخ أخرى من الاختبارات نفسها.

### ما تغطيه الاختبارات الحالية بالفعل

- `tests/integration/ocgcore-runtime-gaps.test.ts`: اختبار ترتيب Trigger groups الأربع في الحالتين؛ عندما يكون P0 صاحب الدور، وعندما يكون P1 صاحب الدور. الاختباران ينشئان اثنين Mandatory واثنين Optional لكل متحكم ويثبتان ترتيب Turn Player Mandatory ثم Opponent Mandatory ثم Turn Player Optional ثم Opponent Optional.
- الاختبار `multiple mandatory triggers from both controllers retain SEGOC ordering before a Quick Effect negates the opponent link` يضيف أكثر من Mandatory Trigger لكل متحكم ثم Quick Effect.
- الاختبار `SEGOC optional Triggers from both controllers precede a Quick Effect negating the opponent optional Trigger` يثبت Mandatory من جهة، وOptional من الجهتين، ثم Quick Effect يرد على Optional link.
- الاختبار `two cross-controller Quick Effects with separate LP costs follow mixed SEGOC optional Triggers` يثبت Quick Effectين متقاطعين بكلفتي LP منفصلتين بعد Mandatory/Optional groups.
- الاختباران `nine simultaneous Trigger links ...` يثبتان تسعة روابط عبر المجموعات الأربع ثم Quick Effect، مع انعكاس أولوية المقاعد عندما يكون P1 صاحب الدور.
- الأدلة السابقة موثقة في `docs/OCG_MESSAGE_AUDIT_AR.md`، خصوصاً أقسام Run 45446276622 وRun 45451988071 وCI #239/#265/#283. كما أعاد CI #340 تشغيل جميع Integration بنجاح (**103/103**).

### مصفوفة نتيجة تدقيق التغطية الموجودة

| الحالة | الاختبار/الدليل | التقييم |
|---|---|---|
| أربع مجموعات SEGOC مع P0 صاحب الدور | `simultaneous triggers respect turn-player mandatory/opponent mandatory/optional ordering across both controllers` | مثبت |
| عكس صاحب الدور إلى P1 | `simultaneous triggers reverse SEGOC seat priority when player 1 is the turn player` | مثبت |
| أكثر من Mandatory Trigger لكل متحكم | `multiple mandatory triggers from both controllers retain SEGOC ordering...` | مثبت |
| Mandatory مع Optional من الطرفين | اختبارات mixed SEGOC في القسمين 2078/2251، واختبار Optional groups | مثبت |
| Quick Effect بعد Optional Trigger للخصم | `SEGOC optional Triggers from both controllers precede a Quick Effect...` | مثبت |
| Quick Effects عابرة للمتحكمين بكلفتين منفصلتين | `two cross-controller Quick Effects with separate LP costs...` | مثبت |
| تسعة Trigger links مع Quick Effect بعد المجموعات الأربع | اختبارات nine-trigger في حالتي P0 وP1 | مثبت |
| CHAINING/CHAINED والحل والإبطال | Assertions داخل الاختبارات المذكورة، إضافة إلى أدلة Matrix/Runtime | مثبت ضمن السيناريوهات المختبرة |

النتيجة: ترتيب SEGOC العام ومزج المجموعات الأربع مع عكس المقاعد وQuick Effect follow-up ليس فجوة مثبتة حالياً. لا تضف اختبار ترتيب آخر. الحد الذي لم يُثبت بالكامل هو تشغيل **سكربتات البطاقات الإنتاجية الأصلية** نفسها ضمن هذه التركيبات؛ fixtures Lua تعزل Core ordering ولا تمثل بالضرورة النصوص الأصلية للبطاقات.

### حدود التغطية التي يجب إبقاؤها واضحة

- اختبارات SEGOC الموسعة تستخدم Lua fixtures مع Passcodes بطاقات معروفة؛ هذا يثبت ترتيب Core ورسائل Prompt/Response والسلسلة على OCGCore/WASM المثبت، لكنه لا يثبت أن النصوص الأصلية/السكربتات الإنتاجية لكل بطاقة بعينها تمر بالحالة ذاتها.
- لا تعتبر 17 نوع رسالة في Matrix أخطاء. لا تضف Adapter Handler ما لم يظهر Writer فعلي في Core المثبت، وParser payload، ورسالة Runtime تتطلب سلوكاً أو عرضاً.
- لا تكرر اختبارات ترتيب المجموعات الأربع أو عكس P0/P1 أو Quick Effect بعد Optional Triggers أو تسعة روابط؛ هذه حالات مثبتة بالفعل.

### المهمة التالية

1. قم بمراجعة cross-reference بين هذه الاختبارات وملف `OCG_MESSAGE_AUDIT_AR.md`، وسجّل لكل حالة: مصدر Trigger (Core/Script)، نوعه Mandatory/Optional، المتحكم، صاحب الدور، ترتيب Prompt، ترتيب CHAINING/CHAINED، ترتيب الحل، وأي CHAIN_NEGATED/CHAIN_DISABLED.
2. افصل أدلة Lua fixture عن أدلة البطاقة ذات السكربت الأصلي المثبت. ابحث عن حالة فعلية بالسكربت الأصلي تمزج Mandatory وOptional من المتحكمين دون إعادة بناء السيناريوهات الاصطناعية نفسها.
3. تم تحديد مرشح ببطاقات أصلية: Dark Hole مع Sangan وWitch وPeten على الجانبين؛ Regression جديد يختبر EVENT_TO_GRAVE وPointEvent من دون استبدال Lua scripts. لا يُغلق إلا بعد CI أخضر ومراجعة traces؛ وبعد الإغلاق انتقل إلى P1-02 لمطابقة Core/Projection.
4. واصل تدقيق الـ17 `review_required` بتتبع كل نوع رسالة إلى Writer في Core المثبت ثم Parser ثم Adapter/Runtime. صنّف كل واحد إلى Runtime message يحتاج معالجة/اختبار، أو Marker، أو حالة API/غير مدعومة، أو نوع لا يوجد له Writer. لا تعتبر العدد Bugs.
5. لا تدمج PR #2 إلى `main`، ولا تغيّر Core/Adapter إلا بعد إثبات فجوة فعلية وخطة صريحة.


## ما أُغلق قبل المتابعة
- `SORT_CHAIN` مثبتة كرسالة Runtime من OCGCore/WASM.
- سلسلة Quick Effects متعددة الروابط تجمع تكاليف Discard وLP وإبطال تفعيلين.
- ترتيب Mandatory/Optional Trigger Effects مثبت عبر الطرفين بثمانية Triggers في CI #223؛ Quick Effect ضد Optional Trigger في CI #265، وتتابع Quick Effectين عابرين للمتحكمين بكلفتين مستقلتين بعد mixed SEGOC في CI #283.
- هدف Book/Compulsory يغادر MZONE إلى اليد ثم يعود إلى MZONE قبل حل Book؛ Core يمسح العلاقة القديمة مع بقاء UID الفيزيائي نفسه، مثبت في CI #288.
- Equip/Target/UID مثبت عبر النقل والتدمير والتبديل و`Duel.SwapSequence`.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` مثبتان عبر Lua/WASM Runtime.
- `SUMMONED`, `SPSUMMONED`, `FLIPSUMMONED` أصبحت معالجة صراحة بعد نجاح الاستدعاء؛ لا يسجل Adapter محاولة ملغاة كنجاح. CI #190 هو الدليل.
- `CHAINED`: اختبار خمس روابط يثبت Payload `chain_size` ومطابقته لترتيب `CHAINING` في Runtime.
- `HAND_RES`: اختبار Transmission Gear/RPS يثبت نتائج الجولات المتكررة، tuple اللاعبين، ومجال القيم 1–3 في Runtime.
- إصدار Core الفعلي داخل WASM مثبت: `ocgcore-wasm@0.1.6` → Wrapper commit `21c26abd...` → Gitlink Core `baa3881d...`؛ لا تستخدم Core HEAD المتحرك بدلاً منه.
- `CARD_SELECTED`: كلا المسارين مثبتان Runtime؛ Lua `Duel.HintSelection` في CI #203، وAttack Processor/Patrician في CI #237. الرسالة location-only ولا تغير حالة الملعب؛ لا تضف state handler تخمينياً. يمكن بحث temporary highlight كقرار UI مستقل.
- SEGOC: ترتيب الفئات الأربع مثبت عندما يكون P0 صاحب الدور (CI #223) وعندما يكون P1 صاحب الدور (CI #239)، مع انعكاس ترتيب turn-player/opponent.
- Cross-chain: CI #241/#246/#251/#253/#256/#259 تثبت حالات Mandatory وتكاليف Quick Effect؛ CI #265 يثبت Quick Effect ضد Optional Trigger؛ CI #283 يثبت Quick Effectين متقاطعين بعد مجموعتي Mandatory/Optional بكلفتي 500 و300 LP، مع إبطال Battle Ox وحده وحل Mystic Tomato. CI #277 يثبت `MISSED_EFFECT` والخصوصية. CI #283 Integration 94/94؛ CI #288 أضاف اختبار target re-entry مستقلاً وأبقى التغطية السابقة، Integration 95/95.
- CI #255 فشل في Assertion لأن Blue-Eyes كان مستخدماً أيضاً كـDeck filler، فبقيت نسخ أخرى باليد بعد Discard؛ استُبدل filler بـGene-Warped Warwolf في CI #256، دون حذف Assertions على حركة نسخة الكلفة أو ترتيب MOVE/PAY_LPCOST.
- CI #246 يلتقط Query Snapshot عند كل `advance()` في multi-trigger chain؛ CI #249 يضيف snapshots لاختبار Book/Compulsory عند حدود Core الخارجية، ويثبت أن MOVE يسبق `CHAIN_SOLVED`، وأن أول Snapshot بعد دفعة MOVE يظهر Battle Ox في اليد وخارج MZONE. Core يجمع MOVE وCHAIN_SOLVED في دفعة خارجية واحدة، فلا توجد لقطة وسيطة منفصلة بينهما.
- التمييز بين `CHAIN_DISABLED` و`CHAIN_NEGATED` مثبت مسبقاً: Skill Drain يصدر `CHAIN_DISABLED` وحده، وSolemn Judgment يصدر `CHAIN_NEGATED` وحده. لا تعِد هذه السيناريوهات.
- `RANDOM_SELECTED`: CI #209 يثبت recipient field وموضع Set العشوائي في Runtime، دون Passcode. لا يوجد UI handler؛ أي عرض مستقبلي يجب أن يحترم player recipient.
- CI #249 يثبت Query Snapshot لخروج الهدف قبل حل Book؛ CI #288 يضيف MZONE→HAND→MZONE قبل حل الرابط السابق، ويثبت MOVE بالترتيب وانتهاء العلاقة القديمة مع بقاء UID. لا تكرر هذين السيناريوهين.
- CI #251 يثبت Trigger واحداً لكل جهة؛ CI #253 يثبت Triggerين Mandatory لكل لاعب؛ CI #223 يثبت Mandatory/Optional عبر الطرفين؛ CI #256 يضيف Discard + LP cost؛ CI #259 يثبت Quick Effect ثانياً عابراً للاعبين؛ CI #265 يثبت Quick Effect ضد Optional Trigger للخصم مع 500 LP وإبطال link 4؛ CI #283 يحافظ على اختبار #265 ويضيف رد Quick Effect ثانياً من الطرف الآخر مع كلفة 300 LP وإبطال الرابط الخامس.

## الأولوية 1 — تثبيت تصنيف 17 رسالة Matrix الحالية
Matrix CI #288: 94 نوعاً إجمالاً، و17 `review_required` (فحص ساكن لمراجع Adapter، وليس عدد Bugs). جميع الأنواع السبعة عشر لها تصنيف مصدر/Runtime في `OCG_MESSAGE_AUDIT_AR.md`؛ لا يوجد بينها Bug Adapter مثبت حتى الآن:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

1. اعتمد Gitlink Core المعبأ `baa3881d0bae48e9994f915f5c931be53c1ba8ef` وWrapper commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` كمرجعين؛ تمت مطابقة فروع Parser للأنواع الـ17 في `src/messages.ts` و`src/type_message.ts`. لا تستخدم `master` أو Commit أحدث دون مقارنة.
2. 10 من الـ17 لها Writers في Core المعبأ، و7 لم يُعثر لها على Writer. العدد 17 يظل تصنيف `review_required` ساكناً، وليس عدد Bugs.
3. أُغلق Runtime Payload لـ`CHAINED` و`HAND_RES` في CI #195؛ لا تضف state handlers لهما ما داما Markers/نتائج لا تغير حالة اللوحة.
4. مسارا `CARD_SELECTED` الآن مثبتان (CI #203 و#237): Lua `Duel.HintSelection` وAttack Processor. لا حاجة إلى state handler؛ قرار temporary highlight إن لزم فهو قرار واجهة. `MATCH_KILL` و`PLAYER_HINT` و`RANDOM_SELECTED` لها أدلة Runtime للـPayload والترتيب/recipient؛ لا تضف UI handlers بلا متطلب عرض وخصوصية واضح.
5. `DAMAGE_STEP_START` مثبت كـMarker توقيت في اختبارات Damage Step؛ لا تنشئ state مستقل بلا حاجة UI مثبتة.
6. `AI_NAME/SHOW_HINT` رسائل Lua debug؛ لا تضفها إلى واجهة المبارزة العادية دون وجود استدعاء من سكربتات اللعبة أو متطلب UI.
7. `TAG_SWAP` لمسار Tag Duel غير المدعوم حالياً. `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer؛ علاقات Equip/Target تتم مصالحتها عبر Query Snapshot.
8. `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المعبأ؛ `WAITING` حالة API وليست رسالة. لا تضف handlers تخمينية.

## الأولوية 2 — تعميق المحرك دون تكرار التغطية الحالية
- CI #223 يثبت SEGOC عند اجتماع Mandatory وOptional من كلا المتحكمين (ثمانية Triggers)، وCI #239 يثبت عكس أولوية صاحب الدور؛ لا تكرر هذه التغطية.
- CI #265 يضيف Quick Effect بعد Optional Trigger للخصم، مع كلفة 500 LP وإبطال الرابط الاختياري الرابع فقط. لا تعِد هذا السيناريو أو Mandatory-only في CI #253.
- CI #283 أغلق Quick Effectين متقاطعين بعد mixed Optional SEGOC؛ وCI #454462/454519 أثبتا مزج التسعة Triggers مع Quick Effect عند أولوية P0 ثم P1. CI #454572 أغلق أيضاً علاقة Equip/Target أثناء نقل السيطرة قبل حل MST الأقدم. لا تكرر هذه التغطيات أو Snatch Steal/SWAP/Equip destruction السابقة.
- CI #288 يغلق target re-entry: انتقال MZONE→HAND→MZONE داخل رابط Compulsory قبل حل Book؛ العلاقة القديمة تنتهي، UID يبقى. لا تكرر هذا السيناريو أو مغادرة Book/Compulsory البسيطة في CI #249.
- Core يجمع MOVE وCHAIN_SOLVED في batch خارجية واحدة؛ في CI #288 تم التحقق من HINT داخل حل Book بعد العودة وقبل CHAIN_SOLVED، ومن Snapshot/UID عند حدود advance()، دون الادعاء بوجود Snapshot داخلية بين MOVE وCHAIN_SOLVED.
- أُغلقت حالة banish facedown ثم إعادة البطاقة المستهدفة في CI #294، وأُغلقت حالة Equip/Target بعد نقل السيطرة في CI #305. لا تسجل أياً منهما كمهمة مستقبلية ولا تعِد الاختبار. ركّز على Mixed Triggers بالسكربتات الأصلية كما هو موضح في قسم المهمة الحالية؛ Skill Drain وSolemn Judgment يثبتان الفرق بين CHAIN_DISABLED وCHAIN_NEGATED.

## الأولوية 3 — إغلاق التصنيف دون handlers تخمينية
- `AI_NAME/SHOW_HINT` أُغلقت Runtime في CI #281: Writers في `libdebug.cpp`، نصوص مطابقة وترتيب صحيح؛ لا UI events في Adapter، لذلك تبقى Debug-only في الوضع الحالي.
- `MISSED_EFFECT` أُغلق Runtime في CI #277؛ لا تعِد اختباره إلا عند تغيير Parser/Adapter/Core.
- `TAG_SWAP` Writer حقيقي لمسار Tag Duel يبدّل قوائم Main/Hand/Extra بين أعضاء الفريق؛ التطبيق الحالي 1v1 ولا يملك handler، لذا لا تعدّه Bug في 1v1 ولا تضف دعماً جزئياً.
- الأنواع السبعة بلا Writer في Core المثبت: `CREATE_RELATION`, `CUSTOM_MSG`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `START`, `WAITING`. لا تضف handlers تخمينية؛ Equip/Target تصالحهما Snapshot و`WAITING` حالة API.
- لا تعِد فتح `ANNOUNCE_ATTRIB` أو `ROCK_PAPER_SCISSORS`؛ لهما أدلة Runtime حقيقية.

## الأولوية 4 — الموارد والصور
- راجع مصادر 775 مرجع صورة قديم، التراخيص، قابلية الجلب وبدائل فشل الشبكة.
- لا تستنتج توفر صورة محلية من وجود resolver أو اسم ملف.
- لا تبدأ Offline package النهائي قبل حسم التغطية والتراخيص والحجم.

## الأولوية 5 — CPU والأجهزة
- تطوير Deck-specific AI بعد المحافظة على قانونية الردود وعدم التعليق، مع اختبارات استراتيجية قابلة للتكرار.
- Hard وNormal حالياً يشتركان في one-ply heuristic؛ لا تدّعِ عمقاً استراتيجياً إضافياً قبل قياس ذلك.
- لا تستخدم Benchmark الداخلي كدليل مقارنة مع WindBot أو yugioh_AI دون إعداد متكافئ.
- اختبر Chrome/WebView على Android منخفض الذاكرة مع FPS/frame time/PSS على جهاز فعلي قبل APK النهائي.

## شروط الإغلاق
- كل تعديل يتبعه Unit وIntegration ذات صلة ثم CI الكامل.
- لا تحذف Assertions ولا تخففها لتجاوز الفشل.
- سجّل Commit المصدر وRun ID والنتائج والأرقام وحدود الاختبار في تقرير المرحلة.
- أبقِ PR #2 Draft وغير مدمج، ولا تلمس `main` دون طلب صريح.

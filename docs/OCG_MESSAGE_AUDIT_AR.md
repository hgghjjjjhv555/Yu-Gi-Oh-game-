# تدقيق رسائل OCGCore والـPrompts

## أحدث تحقق — CI #484 / مراجعة رسائل OCGCore

- [CI #484 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45879396080) على Commit `c7df7570fc3b23396cee2d5b994c4fbd054bbce9`: Unit 841/841، Integration 118/118، Fuzz 100/100، CPU benchmark 100/100، Build، Chromium E2E 12/12، Manifest وMessage Matrix.
- Matrix تضم 94 نوعاً و17 static review flags؛ هذه ليست 17 handler bugs. المطابقة اليدوية مع اختبارات الملف الجديد تكشف 9/17 لها دليل اختبار فعلي، ومنها DAMAGE_STEP_START الذي أغفله regex بسبب صيغة timeline النصية.
- Fuzz راقب 70,486 prompt/response و70,586 snapshots دون UID/field/chain mismatch. 9 chain sessions انتهت مع terminal WIN دون CHAIN_END؛ لا تغيير في Core ordering.
- الرسائل CREATE_RELATION وRELEASE_RELATION تحتاجان مطابقة contract مع CARD_TARGET/EQUIP/field queries. تفاصيل المصفوفة وحدودها في `AUDIT/PROJECT_INVENTORY.md` القسم 45.

## سجل تاريخي — ANNOUNCE_NUMBER / CI #444 / المرحلة 75 (2026-11-26)

- [CI #444 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785) على Commit 8e54880ea92d180d1ed5eb64158a79072fe661ee: Unit 841/841، Self-check 60/60، Integration 116/116، Fuzz 100/100، CPU benchmark 100/100؛ Build وChromium E2E وManifest وMatrix وArtifact نجحت.
- **السكربت الأصلي:** Wall of Revealing Light (17078030؛ official/c17078030.lua) تستدعي Duel.AnnounceNumber(tp,table.unpack(t)) ثم Duel.PayLPCost(tp,announce). صف CDB والسكربت متاحان في Bundle؛ لا Lua fixture.
- **Core/Wrapper:** Core baa3881d0bae48e9994f915f5c931be53c1ba8ef يرسل الخيارات كـu64 ويتوقع index i32 صفرياً؛ Wrapper ocgcore-wasm@0.1.6 عند 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1 يقرأ الخيارات BigInt ويكتب الفهرس i32.
- **Runtime proof:** خيارات Core [1000,2000,...,8000] للاعب 0؛ اختيار 2000 أعاد Adapter value=1 (index)، قبله Core دون RETRY وأصدر HINT_NUMBER=2000.
- **الأثر:** LP اللاعب 8000→6000؛ LP الخصم بقي 8000. الاختبار ظهر بالاسم ناجحاً؛ Integration 116/116.
- **CI #443:** Side Effects? (30922149) لم يكن له صف CDB؛ توقف شرط الإعداد قبل Core. استُبدل ببطاقة CDB موجودة؛ لا يُسجل كخلل Core/Adapter.
- Fuzz: 70,586 snapshots، 6,991/6,991 Core/Projection links، 35 raw-history differences معروفة، 0 chain mismatch، 7,111 UID checks و2,856,506 projection checks دون mismatch؛ صفر rejected/unanswered. Matrix بقيت 94/17.
- **الحد:** حالة واحدة وقيمة 2000؛ لا تثبت كل قيم Duel.AnnounceNumber أو كل البطاقات التي تستدعيها. P1-01 يبقى جزئياً.
- Artifact [15109080551](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785/artifacts/15109080551) — 855,187 bytes. التفاصيل في docs/AUDIT_PHASE75_AR.md.

## سجل سابق — ANNOUNCE_RACE / CI #438 / المرحلة 74 (2026-11-26)

- [CI #438 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350) على Commit `ed5cd15555ee0eb22b00ac5c368a90300bee623b`: Unit **841/841**، Self-check **60**، OCGCore Integration **115/115**، Fuzz **100/100** و**70,486/70,486** Prompt responses، CPU benchmark **100/100**؛ Build وChromium E2E وManifest وMatrix وArtifact نجحت.
- **السكربت الأصلي:** The Regulation of Tribe (296499؛ `official/c296499.lua`) تستدعي `Duel.AnnounceRace(tp,1,RACE_ALL)`. الاختبار يتحقق أن السكربت الأصلي `c296499.lua` موجود في Runtime Bundle؛ لا Lua fixture بديل.
- **Core Writer:** `Processors::AnnounceRace` في Core `baa3881d0bae48e9994f915f5c931be53c1ba8ef` يرسل player/count/available u64، ثم يتحقق من قناع الرد وعدد البتات المختارة. الرد غير القانوني ينتج `RETRY`؛ الرد القانوني يتبعه `HINT_RACE`.
- **Wrapper:** `ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` يقرأ race mask من الرسالة ويكتب response bitmask u64؛ Adapter يربط اختيار UI بقيمة Race protocol الصحيحة.
- **Runtime proof:** أعلن الاختبار Dragon للاعب Core 1؛ Core أصدر `ANNOUNCE_RACE` مع `count=1` وavailable mask يحتوي Dragon؛ Adapter أعاد `races: [OcgRace.DRAGON]`؛ Core أصدر `HINT_RACE` بالقيمة نفسها، دون `RETRY`.
- **الأثر النهائي:** بعد الحل، `SELECT_BATTLECMD` لم يعرض Blue-Eyes White Dragon (Dragon) كهاجم، لكنه أبقى Battle Ox (Beast-Warrior) خياراً قانونياً. واجهة الإجراءات تضمنت Battle Ox وحده.
- Regression في `tests/integration/ocgcore-runtime-gaps.test.ts`، وظهر بالاسم ناجحاً في سجل CI #438؛ إجمالي Integration أصبح **115/115**.
- **ملاحظة Matrix:** صف `ANNOUNCE_RACE` كان `prompt_case=true` و`test_reference=true` و`status=prompt_adapter` و`review_required=false`. هذا تصنيف مرجع ساكن، لا دليل على أن الرسالة صدرت في مبارزة Integration؛ Phase74 أضاف هذا الدليل. بقيت Matrix **94/17**.
- Fuzz: **70,586** snapshots، **6,991/6,991** Core/Projection active chain links، **35** raw-history differences معروفة حتى `CHAIN_END`، **7,111** UID MOVE checks، **2,856,506** projected-card checks، **0** UID/field/chain mismatch؛ 0 rejected/unanswered. Artifact [15102460825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350/artifacts/15102460825) — 855,219 bytes.
- **الحدود:** تغطية بطاقة واحدة وعرق واحد Dragon مع `count=1`؛ لا تثبت كل أعراق `RACE_ALL` أو العد المتعدد أو جميع مصادر `Duel.AnnounceRace`. لا تغيير Core/Wrapper/Parser/Adapter أو production behavior. P1-01/P1-02 يبقيان جزئيين. التفاصيل في `docs/AUDIT_PHASE74_AR.md`.

## أحدث تحقق — SELECT_COUNTER / CI #427 / المرحلة 73 (2026-11-26)

- [CI #427 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771793193) على Commit `030a597af29160356ffe3cb68aca0ed06d1648de`: Unit **841/841**، Self-check 60، OCGCore Integration **114/114**، Fuzz **100/100** و**70,486/70,486** رد مقبول، CPU benchmark **100/100**؛ Build وChromium E2E وManifest وMatrix وArtifact نجحت.
- **Script/API الأصلي:** Armor Exe (7180418) يستدعي `Duel.RemoveCounter(tp,1,0,COUNTER_SPELL,1,REASON_COST)`. بطاقتا Magical Marionette (8034697) تضيفان Spell Counter عند حل Spell activation؛ الاختبار يستخدم Pot of Greed (55144522) الأصلية لتمرير Spell حقيقي. السكربتات تُقرأ من Bundle المثبتة، دون Lua fixtures.
- **Core Writer:** `field::process(Processors::SelectCounter&)` في `playerop.cpp` يجمع مصادر Counters المؤهلة في MZONE/SZONE. مصدر واحد يُختار تلقائياً؛ تعدد المصادر ينتج `MSG_SELECT_COUNTER` مع player/countertype/count ومصفوفة البطاقات (code/controller/location/sequence/count). يتحقق Core أن قيمة كل مصدر لا تتجاوز المتاح وأن مجموع الرد يساوي count؛ وإلا يرسل `RETRY`.
- **Parser/Serializer:** Wrapper المثبت `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` يقرأ حقول الرسالة في `src/messages.ts`، ويكتب `response.counters` بمدخل i16 لكل بطاقة في `src/responses.ts`.
- **Adapter:** `src/ocgcore/choices.ts` يحول كل Counter إلى selection slot، ويتحقق من الفهارس الفريدة وعدد الاختيارات، ثم يعيد `SELECT_COUNTER` مع قيمة مجمعة لكل بطاقة بترتيب Core.
- **Runtime proof:** Core أرسل مصدرين من Magical Marionette، كل منهما يحمل عداداً واحداً، و`count=1`. اختار الاختبار أول slot ثم Confirm؛ الرد `counters: [1,0]`، دون `RETRY`، وSnapshot بعد عزل أول دفعة إزالة أظهر `[0,1]`. Regression نجح؛ Integration **114/114**.
- تصحيح CI #425 كان لسائق لم يتعامل مع `SELECT_PLACE` الأول لوضع Pot of Greed في SZONE؛ وCI #426 كشف أن السائق لم يعزل مطالبة Armor Exe اللاحقة، حيث استهلك Core المصدر المتبقي تلقائياً عند بقائه وحيداً. عُزلت دفعة الدفع الأولى في Commit #427 دون تغيير كود الإنتاج.
- Matrix بقيت **94/17**؛ `review_required` تصنيف مراجعة لا Bug count. لا يغطي هذا جميع أنواع العدادات أو كل استعمالات `Duel.RemoveCounter`. التفاصيل في `docs/AUDIT_PHASE73_AR.md`.


## تحقق سابق — SELECT_DISFIELD / CI #423 / المرحلة 72 (2026-11-26)

- [CI #423 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) على Commit `2604b365a98a21c6546ecc3b0559be9dea82d557`: Unit **841/841**، Self-check 60 مبارزة، OCGCore Integration **113/113**، Fuzz **100/100** و**70,486/70,486** رد مقبول، CPU benchmark **100/100**؛ Build وChromium E2E وManifest وMatrix وArtifact نجحت.
- Runtime جديد محدد لـ`SELECT_DISFIELD`: Ground Collapse الأصلية Passcode `90502999` تطلب `Duel.SelectDisableField`. Core يرسل `SELECT_PLACE` لوضع البطاقة أولاً، ثم `SELECT_DISFIELD` لاختيار منطقتي MZONE من الطرفين؛ Adapter يعيد player/location/sequence triples الصحيحة؛ Core يصدر `FIELD_DISABLED` بالقناع الدقيق المتطابق مع `disabledZones` المحلي ودون `RETRY`.
- المراجع المثبتة: `ocgcore-wasm@0.1.6`، Wrapper `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`، Core `baa3881d0bae48e9994f915f5c931be53c1ba8ef`، وCardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- Unit/Fuzz: 70,586 snapshots، 6,991 Core/Projection active links، 35 raw-history differences مفهومة حتى CHAIN_END، 7,111 UID checks، 2,856,506 projected-card checks، صفر mismatch. Matrix بقيت 94/17؛ `review_required` ليس عدد Bugs.
- هذا يغلق حالة MZONE المختبرة فقط؛ لا يثبت SZONE/Pendulum/`all_field` أو كل البطاقات. التفاصيل في `docs/AUDIT_PHASE72_AR.md`.

## سجل سابق — CI 45457275384 (2026-11-24)

- [Run 45457275384 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384) على Commit `10ed1b202d8954a649566d2dbcf805b075e91842`.
- Unit 834/834؛ Self-check 60/60؛ OCGCore Integration **99/99**؛ Fuzz 100/100؛ CPU 50/50؛ Production build ناجح.
- Fuzz: 70,729 Snapshot؛ 2,867,898 مقارنة؛ 7,112 UID MOVE checks و0 mismatch؛ 70,629/70,629 Prompt/response و0 rejected/unanswered.
- Matrix **94/17**؛ Artifact [14950488455](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384/artifacts/14950488455) — 282,129 bytes.
- أُضيف إثبات Runtime لعلاقة Equip/UID خلال نقل السيطرة داخل سلسلة MST؛ لا يغيّر Matrix ولا يثبت الحاجة إلى Handler جديد.

## سجل سابق — CI 45451988071 (2026-11-24)

- [Run 45451988071 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071) على Commit `cf5401bfb9e67eef21121fca379db39fadc6a551`.
- Unit 834/834؛ Self-check 60/60؛ Integration **98/98**؛ Fuzz 100/100؛ CPU 50/50؛ Build ناجح.
- Fuzz: 70,729 Snapshot؛ 2,867,898 مقارنة؛ 7,112 UID MOVE checks و0 mismatch؛ 70,629/70,629 Prompt/response و0 rejected/unanswered.
- Matrix **94 نوعاً / 17 review_required**، Artifact [14947008801](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071/artifacts/14947008801).
- أضيف اختبار P1 turn player مع تسعة Triggers ومجموعات SEGOC الأربع وQuick Effect بعد آخر Optional link؛ لا يغير Matrix ولا يبرر إضافة Handler.
- `review_required` ليس عدد Bugs.

## سجل سابق — Matrix CI #288 (2026-11-24)

- CI: [45436233885 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885) على Commit `c0d09b22545cfe4b9e580c87fa5175fdcbde7687`.
- Unit **834/834**؛ Self-check **60/60**؛ OCGCore Integration **95/95**؛ Fuzz **100/100**؛ CPU **50/50**؛ Production build: نجاح.
- Fuzz: 70,729 Snapshot، 2,867,898 مقارنة بطاقة/موضع، 7,112 UID MOVE checks و0 mismatch، 70,629 Prompt/response، 0 rejected و0 unanswered.
- المصفوفة المولدة: **94** نوع رسالة، **17** `review_required`. Artifact #288: [14942395412](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885/artifacts/14942395412) — 282,106 bytes.
- CI #288 أضاف اختبار هدف يخرج إلى اليد ويعود قبل حل الرابط، مع انتهاء العلاقة القديمة وبقاء UID؛ لا يغيّر التصنيف الساكن للرسائل، لذلك بقي العدد **94/17**.
- CI #281 أثبت `AI_NAME/SHOW_HINT` Debug-only، وCI #283 أثبت السلسلة المختلطة ذات Quick Effectين متقاطعين؛ لا تزال اختبارات تلك الحالات محفوظة.
- `review_required` لا يساوي Bugs مثبتة.


## Runtime evidence — تسعة Trigger links عبر مجموعات SEGOC الأربع — Run 45446276622

- HEAD: 2f9a62f9620988b68fd05dfc787365d9e7a039c9؛ [CI ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622)، Integration **97/97**.
- يثبت الاختبار "nine simultaneous Trigger links are ordered across all SEGOC groups before a Quick Effect negates the final optional link" على OCGCore/WASM الفعلي أربع مجموعات متتابعة: P0 mandatory ثم P1 mandatory ثم P0 optional ثم P1 optional.
- تسعة Trigger links تسبق Quick Effect من Battle Ox؛ الرابط الأخير UFO Turtle هو الذي يتلقى CHAIN_NEGATED، بينما تحل التأثيرات الثمانية الأخرى. يطابق CHAINED كل CHAINING بما فيها قيم chain_size، وتتحقق Assertions من ترتيب CHAIN_SOLVED، واثنين CHAIN_END، وعدم حدوث RETRY.
- Snapshots عند حدود session.advance() تثبت بقاء كل Trigger card مرة واحدة في MZONE أو Graveyard ووجود Battle Ox في MZONE.
- الاختبار يستخدم Lua fixtures لتوليد تسعة Triggers وQuick Effect، ويثبت chain/SEGOC/Parser behavior على Core الحقيقي، لا النصوص المطبوعة للبطاقات المعدلة.
- المصفوفة لا تتغير: **94** نوعاً / **17** review_required. هذا الاختبار دليل Runtime لسلوك رسائل السلسلة، وليس إغلاقاً آلياً لكل عناصر Matrix ولا سبباً لإضافة UI handlers.



## تدقيق مصدر Core للأنواع التي كانت ضمن 20 في CI #180

مصدر Core المطابق لحزمة التشغيل: `package-lock.json` يثبت `ocgcore-wasm@0.1.6`؛ مصدر Wrapper هو `n1xx1/ocgcore-wasm` commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`، وملف `.gitmodules` يربط `cpp/ygo` بمستودع `edo9300/ygopro-core`، بينما Git tree لحزمة 0.1.6 يثبت Gitlink الدقيق `baa3881d0bae48e9994f915f5c931be53c1ba8ef`. هذا هو مرجع Core الأساسي لهذا التدقيق، لا فرع `master` المتحرك.

مقارنة `baa3881...` مع `1e3bcfd...` تثبت أن الأخير متقدم بخمسة Commits. الملفات المتغيرة بينهما لا تغيّر مواضع/دلالات Writers التي نراجعها هنا؛ وقد تحققنا مباشرة من وجود Writers أدناه في `baa3881...`. الروابط أدناه إلى مواضع الكتابة في الـCore المطابق لحزمة WASM.

| الرسالة | موضع المصدر / الدليل | التصنيف الحالي |
|---|---|---|
| `AI_NAME` | [libdebug.cpp:212](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libdebug.cpp#L212) — Lua `SetAIName` | Writer يحد النص إلى 100 byte؛ CI #281 يثبت Runtime payload الحرفي والترتيب. Debug-only؛ Adapter لا يصدر UI event ولا يلزم state handler |
| `CARD_SELECTED` | [libduel.cpp:3073](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libduel.cpp#L3073)، [processor.cpp:2031](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L2031) | مساران مثبتان Runtime: CI #203 لـLua `Duel.HintSelection` وCI #237 لمسار Attack Processor/Patrician؛ كلاهما يرسل count + locations من دون Passcodes. إشارة عرض عابرة، لا تغير حالة اللوحة ولا تتطلب state/Snapshot handler؛ قد يضاف تمييز بصري مؤقت بقرار UI منفصل |
| `CHAINED` | [processor.cpp:3893](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L3893) | Writer يرسل `uint8 chain_count` بعد `CHAINING`؛ اختبار الخمس روابط في CI #195 يطابق كل `chain_size` في `CHAINED` مع `CHAINING`، لذا Payload والترتيب مثبتان Runtime |
| `CREATE_RELATION` | لا يوجد Writer في ملفات Core المصدرية التي تمت مراجعتها عند هذا Commit | Enum فقط في المصدر المراجع؛ لا تضف handler. علاقات Equip/Target الحالية تُراجع عبر Query Snapshot ورسائلها الفعلية |
| `CUSTOM_MSG` | لا يوجد Writer في ملفات Core المصدرية التي تمت مراجعتها عند هذا Commit | Enum فقط؛ لا دليل Runtime على أن Core الحالي يرسلها |
| `DAMAGE_STEP_START` | [processor.cpp:2296](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L2296)، [processor.cpp:2894](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/processor.cpp#L2894) | Writer موجود؛ Marker دخول Damage Step بلا payload. توجد سيناريوهات Damage Step Runtime، لكن لا يوجد state/UI substep مستقل |
| `HAND_RES` | [playerop.cpp:1151](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp#L1151) | Writer يعبئ اختيارَي اللاعبين في byte (`hand0 + (hand1 << 2)`)، والـParser يفكهما إلى tuple؛ CI #195 يثبت كل نتيجة Runtime بالقيم 1–3، مع نتيجة مستقلة لكل جولة تعادل متكررة |
| `MATCH_KILL` | [operations.cpp:609](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L609) | Writer في حالة `EFFECT_MATCH_KILL`؛ CI #232 يثبت الرسالة بعد الضرر المباشر القاتل وقبل `WIN`، مع Passcode المهاجم |
| `PLAYER_HINT` | [field.cpp:1335](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp#L1335)، [field.cpp:1396](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp#L1396) | Writer ADD/REMOVE؛ CI #225 يثبت player 0/1، نوعي الرسالة، ووصف 64-bit كاملاً. أي عرض مستقبلي يجب أن يحترم نطاق اللاعب |
| `RANDOM_SELECTED` | [libgroup.cpp:326](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libgroup.cpp#L326) | CI #209 يثبت Runtime: `Group.RandomSelect(1-tp,1)` يحافظ على player=1 ويرسل موقع Set عشوائي واحد في SZONE مع position مقلوب ودون Passcode. يجب أن تحترم أي واجهة مستقبلية recipient field؛ الاختبار لا يدعي أن UI الحالية تخفي الرسالة عن الطرف الآخر |
| `REFRESH_DECK` | لا يوجد Writer في ملفات Core المصدرية التي تمت مراجعتها عند هذا Commit | Enum فقط؛ لا تضف handler لمجرد وجود الثابت |
| `RELEASE_RELATION` | لا يوجد Writer في ملفات Core المصدرية التي تمت مراجعتها عند هذا Commit | Enum فقط في المصدر المراجع؛ لا دليل Runtime على رسالة مستقلة |
| `REQUEST_DECK` | لا يوجد Writer في ملفات Core المصدرية التي تمت مراجعتها عند هذا Commit | Enum فقط؛ طلب Deck لا يصدره Core في مسار المبارزة الحالي الذي تم تدقيقه |
| `SHOW_HINT` | [libdebug.cpp:213](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/libdebug.cpp#L213) — Lua `ShowHint` | Writer يحد النص إلى 1024 byte؛ CI #281 يثبت Runtime payload الحرفي وترتيبه بعد AI_NAME. Debug-only؛ لا UI event أو state handler مطلوب في المبارزة العادية |
| `START` | لا يوجد Writer في ملفات Core المصدرية التي تمت مراجعتها عند هذا Commit | Enum فقط؛ بدء المبارزة عبر API/تهيئة الجلسة، لا رسالة Runtime مرصودة |
| `TAG_SWAP` | [field.cpp:1146-1168](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp#L1146-L1168)، [field.cpp:1224](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/field.cpp#L1224) | Writer فعلي لمسار Tag Duel: يبدّل قوائم Main/Hand/Extra مع قوائم الشريك ويصدر player/counts. تطبيقنا الحالي 1v1 (`players: [Player, Player]`) ولا يحتوي handler؛ غير قابل للتطبيق على duel mode الحالي، وليس Bug في 1v1. لا تضف handler جزئياً دون دعم Tag Duel كاملاً |
| `WAITING` | لا يوجد Writer كـmessage في Core؛ حالة الانتظار جزء من OCG Duel API | حالة API/Session وليست رسالة OCG wire؛ تعالج في state machine لا كـmessage handler |

## علامات Summon التي أُغلقت في CI #190

- المصدر يفرق بين `*_SUMMONING` (محاولة قبل اكتمال نافذة الإبطال) و`*_SUMMONED` (نجاح بعد حسم الاستدعاء).
- `SUMMONED`: [operations.cpp:2309](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L2309).
- `FLIPSUMMONED`: [operations.cpp:2408](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L2408).
- `SPSUMMONED`: [operations.cpp:3223](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L3223)، [3454](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L3454)، [3722](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/operations.cpp#L3722).
- Adapter الآن يحتفظ بمحاولات الاستدعاء مؤقتاً، ويصدر حدث UI/سجل النجاح فقط عند علامة النجاح المقابلة. تُلغى المحاولة إذا خرجت البطاقة من MZONE أو أزيلت قبل النجاح.
- Runtime Integration يثبت Normal Summon ملغى بواسطة Solemn Judgment: `SUMMONING` حاضر و`SUMMONED` غائب، لا حدث UI ناجح، والبطاقة في المقبرة.
- Runtime Integration يثبت Normal Summon ناجحاً: `SUMMONED` حاضر وحدث UI واحد بعده.
- CI #190: Unit 834/834، Integration 78/78.

## ما بقي مفتوحاً في Matrix الحالية
- 10 من الـ17 لها Writer في Core المطابق لحزمة WASM، و7 لا يظهر لها Writer في الملفات المصدرية التي تمت مراجعتها. هذا تصنيف مصدر أولي؛ لا يعني أن كل Writer يحتاج UI handler.
- `CHAINED` و`HAND_RES` أُغلق فحص Payload/الترتيب لهما في CI #195، دون إضافة state handler لأنهما لا يغيران حالة اللوحة.
- مسار Processor الثاني لـ`CARD_SELECTED` أُغلق في CI #237 إلى جانب مسار Lua في CI #203. `MATCH_KILL` مثبت في CI #232؛ `PLAYER_HINT` في CI #225؛ و`RANDOM_SELECTED` في CI #209. `DAMAGE_STEP_START` Marker توقيت. هذه الأنواع تبقى `review_required` لأن المصفوفة تقيس مراجع Adapter الساكنة، لا لأن Payloadاتها أو سلوكها ناقص مثبتاً.
- اختبار التداخل المتعدد في CI #246 لا يضيف Handler إلى Matrix؛ يثبت Runtime chain semantics وSnapshot checkpoints، بينما تبقى الـ17 قائمة فحص ثابتة.
- `AI_NAME/SHOW_HINT` ثبتتا Runtime في CI #281 عبر Debug Lua fixtures؛ النص والترتيب محفوظان، ولا يصدر Adapter UI events. صنّفهما Debug-only في الوضع الحالي ولا تضف handlers تخمينية.
- `TAG_SWAP` Writer حقيقي في `field::tag_swap`: يبدّل Deck/Hand/Extra بين أعضاء فريق Tag Duel. التطبيق الحالي 1v1 فقط ولا يحمل هذا البروتوكول؛ يصنف غير قابل للتطبيق حالياً، لا كخلل في مبارزة 1v1.
- الأنواع السبعة التي لم يظهر لها Writer في Core المثبت: `CREATE_RELATION`, `CUSTOM_MSG`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `START`, `WAITING`. الأولى/الرابعة تُعوض حالة Equip/Target الحالية عنها عبر Query Snapshot؛ `WAITING` حالة API لا wire message؛ والبقية لا يظهر لها Writer في مسار Core المثبت. لا تضف handlers تخمينية.
- `SORT_CHAIN` مثبتة في Runtime وليست ضمن فجوات Prompt.

---

---

## السجل التاريخي — تحديث المرحلة 51


**خط الأساس التاريخي:** المرحلة 50، Commit `1a757fa45e0a315c7d9f81002fa0e8ae776a4b51`  
**آخر تحقق:** المرحلة 51، Commit `1e9bb0d5728505f8751befb406de0ed0ef8ff1e6`  
**CI:** [45212774599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212052595)

## نتيجة الجرد الساكن التاريخية — خط أساس المرحلة 51

| المؤشر | العدد |
|---|---:|
| أنواع الرسائل في `ocgcore-wasm` | 94 |
| حالات بناء Prompt في `choices.ts` | 21 |
| حالات تحديث في Adapter | 50 |
| فروع رد مباشرة في `duel.ts` | 12 |
| WIN/RETRY معالجتان على مستوى Session | 2 |
| أنواع لها إشارة اختبار في الاختبارات | 43 |
| أنواع بلا مرجع Adapter صريح وتحتاج مراجعة | 21 |

فروع الرد الـ12 تتداخل مع أنواع الـPrompts الـ21؛ لا تُجمع كأنها أنواع رسائل مستقلة. كذلك وجود اسم الرسالة في اختبار لا يعني أن كل Payload أو كل حالة طرفية مغطاة.

## قائمة المراجعة الأولية التاريخية في المرحلة 51 — 23 نوعاً

### أولوية P1 — تحقق من أثرها على حالة المبارزة والتوقيت والسلاسل

- `CHAINED`
- `DAMAGE_STEP_START`
- `CREATE_RELATION`
- `RELEASE_RELATION`
- `SUMMONED`
- `SPSUMMONED`
- `FLIPSUMMONED`
- `MISSED_EFFECT`
- `CUSTOM_MSG`

هذه ليست Bugs مثبتة. بعضها Marker بعد حدث آخر، أو حالة يلتقطها `sync()` من Snapshot، أو رسالة لا يرسلها إصدار المحرك المثبت. يلزم إثبات ذلك من المصدر والاختبارات قبل إغلاق الحالة.

### أولوية P2 — رسائل العرض والاختيار

- `CARD_SELECTED`
- `RANDOM_SELECTED`
- `HAND_RES`
- `AI_NAME`
- `SHOW_HINT`
- `PLAYER_HINT`

يجب تحديد هل تحتاج واجهة العرض إليها، أم أنها لا تحمل تغييراً دائماً في حالة المبارزة.

### أولوية P3 — دورة الجلسة وأنماط غير مدعومة أو مرشحة لعدم الاستخدام

- `START`
- `WAITING`
- `REQUEST_DECK`
- `REFRESH_DECK`
- `TAG_SWAP`
- `MATCH_KILL`

لا نضعها في قائمة التجاهل النهائي قبل مطابقة عقد الحزمة المثبتة `ocgcore-wasm@0.1.6` مع مسار إنشاء المبارزة الفعلي.

## ما أُغلق في المرحلة 51: CHAIN_DISABLED

هناك فرق مهم بين:

- `CHAIN_NEGATED`: إبطال تفعيل الرابط.
- `CHAIN_DISABLED`: تعطيل تأثير رابط سبق تفعيله أثناء حل السلسلة.

كان Adapter يعرض `CHAIN_SOLVED` و`CHAIN_NEGATED`، لكنه لا يحتفظ بحالة `CHAIN_DISABLED`؛ لذلك كان من الممكن عرض رابط معطّل على أنه حل بصورة عادية.

أُضيفت حالة مستقلة لمعرفات الروابط المعطّلة في `src/ocgcore/duel.ts`، وأصبح حدث `resolve` يحمل `disabled` منفصلاً عن `negated`. تعرض الواجهة رسالة مستقلة، ويمسح `CHAIN_END` الحالة المؤقتة.

**اختبار OCGCore الحقيقي:** يفعّل اللاعب تأثير Card Trooper، ثم يفعّل CPU بطاقة Skill Drain المقلوبة في السلسلة. يتحقق الاختبار من أن المحرك أرسل حالة التعطيل للرابط، وأنها ليست إبطال تفعيل، وأنه لم يُرفض أي رد. كما يغطي اختبار Projection مسح الحالة عند `CHAIN_END`.

## تصنيف مصدري أولي لبقية رسائل P1

هذا التصنيف مبني على مراجعة تعريفات الرسائل ومصدر C++ المثبت، وليس بديلاً عن اختبارات Runtime لكل حالة:

| الرسالة | ما يفعله المصدر المثبت | وضع Adapter الحالي / العمل التالي |
|---|---|---|
| `CHAINED` | Marker بلا Payload بعد قبول Chain Link | لا يغير حالة اللوحة بحد ذاته؛ يلزم توثيق اختبار ترتيب الرسالة |
| `DAMAGE_STEP_START` | Marker بلا Payload عند بداية Damage Step | لا توجد حالة Damage Step منفصلة في العرض؛ يلزم اختبار التوقيت مع Prompts |
| `CREATE_RELATION`, `RELEASE_RELATION` | معرفتان في البروتوكول، ولم يُعثر على كاتب رسالة لهما في مصدر Core المثبت | لا نضيف تغيير UI قبل إثبات إرسالها |
| `REMOVE_CARDS` | `Duel.RemoveCards` يرسل مواقع البطاقات التي تُزال من المبارزة | **معالج في المرحلة 52:** تزال المواقع بترتيب sequence تنازلي، وتُمسح العلاقات وUIDs المؤقتة؛ اختبار Projection يغطي إزالة موقعين من اليد |
| `CONFIRM_EXTRATOP` | `Duel.ConfirmExtratop` يرسل اللاعب المشاهد والبطاقات المكشوفة من Extra Deck | **معالج في المرحلة 53:** عرض خاص باللاعب المستهدف، مع إبقاء كشف Extra Deck خاصاً وعدم كشفه للخصم؛ اختبار Adapter اصطناعي لأن البطاقة المستعملة غير موجودة في الكتالوج الحالي |
| `SUMMONED`, `SPSUMMONED`, `FLIPSUMMONED` | Markers بلا Payload بعد رسائل محاولة الاستدعاء | Adapter يستخدم رسائل `SUMMONING` لنوافذ الرد والرسوم، ويصالح الحالة عبر Snapshot؛ يلزم اختبار الاستدعاء الناجح والمُبطَل |
| `MISSED_EFFECT` | `field::break_effect` يرسلها للـTrigger غير الموسوم `EFFECT_FLAG_DELAY` عند `Duel.BreakEffect`؛ Payload يتضمن الموقع وPasscode | Runtime CI #277: Sangan (GY الخصم) وWitch (يد الخصم) أصدرتا الرسالة؛ Duel Log يعرض Sangan العامة فقط، وAdapter يحوّل Witch إلى `Face-down card` مجهولة؛ Dandylion ذات DELAY بقيت متاحة عبر `SELECT_EFFECTYN` ثم `CHAINING` وحلّت. لا تعديل Core/Adapter مطلوب |
| `CUSTOM_MSG` | ثابت بروتوكولي؛ لم يُعثر على كاتب له في مصدر Core المثبت | يصنف غير مستخدم في هذا الإصدار إلى أن يظهر دليل Runtime مخالف |

**مرجع المصدر:** Project Ignis OCGCore commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`، مع Parser الرسائل في `ocgcore-wasm`. يجب إعادة تثبيت هذا المرجع عند ترقية الحزمة.

## ما أُغلق في المرحلة 52: REMOVE_CARDS

كان Adapter يعتمد على Snapshot بعد رسالة `REMOVE_CARDS` من دون تطبيق قائمة المواقع نفسها. أضيف معالج يزيل البطاقات من مواقعها السابقة بترتيب تنازلي داخل كل Pile، حتى لا تؤدي إزالة بطاقة إلى تغيير sequence للبطاقة التالية في الرسالة. كما يمسح UIDs والعلاقات والمواد والـchain-target references المتعلقة بالبطاقات المحذوفة قبل المصالحة النهائية مع Snapshot.

**الاختبار:** رسالة Adapter تجريبية تحذف البطاقتين عند sequence 1 و3 من اليد، وتتحقق من بقاء البطاقتين 0 و2 بهويتيهما، ومن تنظيف target/equip/chain-target relations. هذا اختبار Projection/Adapter، وليس ادعاءً بأن بطاقة من الحزمة الحالية تستدعي `Duel.RemoveCards` أثناء مبارزة حية.

## ما أُغلق في المرحلة 53: CONFIRM_EXTRATOP

أُضيفت `CONFIRM_EXTRATOP` إلى مسار عرض البطاقات المكشوفة. يُعرض الكشف فقط للاعب المحدد في الرسالة، بينما يظل `CONFIRM_DECKTOP` عاماً للطرفين كما كان. تُنشأ بطاقات مؤقتة في منطقة `extra` ويُزال UID الخاص بها بعد إغلاق نافذة العرض، فلا تدخل في Projection الفعلي ولا تتسرب إلى اللاعب الآخر.

**الاختبار:** رسالة Adapter اصطناعية تتحقق من عرض البطاقات للمستهدف فقط، ومن أن البطاقات تظهر كـExtra Deck وبخاصية reveal، ومن عدم بقاء UIDs مؤقتة. لم يُجر اختبار WASM حيّ لأن Cynet Storm (التي تستعمل `Duel.ConfirmExtratop`) غير موجودة في كتالوج المبارزة الحالي؛ لا ندّعي تغطية Runtime لهذه البطاقة.

## ما هو معالج بالفعل

- جميع أنواع الـPrompts الـ21 لها حالة في منشئ القرار `choices.ts`.
- رسائل الكشف `CONFIRM_CARDS`, `CONFIRM_DECKTOP`, `CONFIRM_EXTRATOP` لها مسار عرض مع مراعاة خصوصية المشاهد.\n- رسائل `WIN` و`RETRY` ليست مفقودة: طبقة Session تحولها إلى `ended/win` و`retry`، ويستهلكها مسار المبارزة.
- رسائل السلاسل `CHAINING`, `CHAIN_SOLVING`, `CHAIN_SOLVED`, `CHAIN_NEGATED`, `CHAIN_DISABLED`, `CHAIN_END` لها حالات صريحة الآن.
- رسائل حركة البطاقات الأساسية مثل `MOVE`, `REMOVE_CARDS`, `POS_CHANGE`, `DRAW`, `SUMMONING`, `SPSUMMONING`, `FLIPSUMMONING`, `RELOAD_FIELD` لها حالات تحديث صريحة.

## خطة المتابعة التاريخية للمرحلة 51 — 21 نوعاً

1. بناء اختبار OCGCore حقيقي لـ`CONFIRM_EXTRATOP` متى توفرت بطاقة/صيغة ضمن الكتالوج تستخدمه، أو اختبار Parser/Adapter موثق مع بيان عدم توفر السيناريو الحي.
2. اختبار `REMOVE_CARDS` مع عدة مواقع في Piles وحقول مختلفة، وإثبات سلامة UIDs والعلاقات بعد Snapshot.
3. `MISSED_EFFECT` مثبتة Runtime في CI #277؛ فرع Duel Log الموجود في `src/ocgcore/duel.ts` يحترم خصوصية اليد المخفية، والـTrigger المؤجل بقي قابلاً للتفعيل. لا تغيّر Adapter لهذه الرسالة.
4. اختبار Damage Step وChain markers مع رسائل فعلية وترتيبها.
5. توثيق رسائل العلاقات والرسائل المحجوزة التي لا يرسلها Core المثبت.
6. عدم إضافة معالج UI لرسالة قبل إثبات أن المحرك يرسلها وأن لها أثراً مطلوباً.

**تنبيه تاريخي:** المصفوفة في تلك المرحلة كانت آلية ساكنة؛ 23 تعني مرشحين للمراجعة وقتها، لا أنها 23 Bug. العدد الحالي من Matrix CI #180 هو 20 review ويتبع مقياساً مولداً أحدث. ووجود مرجع Adapter لا يعني أن كل Payload أو كل حالة طرفية مختبرة.


## تحديث المرحلة 56 — 2026-11-23

أحدث جرد ساكن ناجح على CI #106:
- 94 نوع رسالة؛ 21 نوع Prompt؛ 51 حالة تحديث Adapter؛ 12 فرع رد؛ وحالتا نتيجة Session.
- 47 نوعاً لها مرجع في الاختبارات، و20 نوعاً تحتاج مراجعة وتصنيفاً. ليست هذه العشرين أخطاء مثبتة.
- أضيف اختبار مباشر لـ`ANNOUNCE_ATTRIB` يختبر قناع السمات والقيم المرسلة، واختبار لـ`ROCK_PAPER_SCISSORS` يثبت الاقتصار على القيم الثلاث القانونية.
- Fuzz العشوائي أظهر 16 فئة Prompt من أصل 21. الخمس غير المرصودة عشوائياً: `ANNOUNCE_ATTRIB` و`ANNOUNCE_CARD` و`ROCK_PAPER_SCISSORS` و`SORT_CARD` و`SORT_CHAIN`.
- الأدلة المنفصلة: `ANNOUNCE_CARD` عبر Prohibition على OCGCore/Lua؛ `SORT_CARD` عبر Big Eye على OCGCore؛ `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` عبر اختبارات وحدة للرد؛ و`SORT_CHAIN` عبر اختبار وحدة لترميز الاستجابة فقط. لا نخلط Unit/Adapter مع اختبار Runtime.
- دورة الإبطال تم اختبارها عبر Solemn Judgment: `CHAIN_NEGATED` علامة مبكرة، والنتيجة النهائية تظهر مرة واحدة في `CHAIN_SOLVED`. `CHAIN_DISABLED` يظل حالة مستقلة.

راجع [تقرير المرحلة 56](AUDIT_PHASE56_AR.md) للأرقام التفصيلية وحدود التغطية.


## تحديث المرحلة 57 — اختبار Runtime حقيقي للـPrompts والسلاسل ومزامنة UID

**التاريخ:** 2026-11-23  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit التحقق:** `62ec0143f1a4d1477b9f44e13a7b20191fbd07c7`  
**CI #131:** [نجاح جميع بوابات الجودة والبناء والتقارير](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45271188853)  
**PR #2:** Draft — مفتوح وغير مدمج.

### أدلة Runtime الجديدة

| Prompt / السيناريو | الدليل | الحكم |
|---|---|---|
| `ANNOUNCE_ATTRIB` | Earthshaker عبر Lua المضمّن في حزمة OCGCore وWASM الحقيقي؛ ظهر Prompt للاعبين، واختُبرت إجابات القناع `17` | Runtime مثبت لهذا السيناريو |
| `ROCK_PAPER_SCISSORS` | استدعاء Lua معزول للاختبار يستدعي `Duel.RockPaperScissors()` داخل Damage Step، ثم يتلقى Prompt من WASM ويقبل الاستجابة | Runtime مثبت لمسار Core/Prompt؛ البطاقة Transmission Gear ليست مضافة إلى كتالوج الإنتاج |
| `SORT_CHAIN` | لم يظهر كنوع رسالة منفصل في سيناريو Sangan/Witch على الإصدار المثبت؛ أرسل Core بدلاً منه `SELECT_CHAIN` إجبارياً حاملاً الخيارين | لا ندّعي إثبات Runtime لـ`SORT_CHAIN`؛ البديل الفعلي `SELECT_CHAIN` مثبت |
| Quick Effect / Damage Step | Honest من يد المدافع، مع تتبع Prompt بعد `DAMAGE_STEP_START` وتكوين رابط سلسلة، ثم التحقق من مصير البطاقات ونتيجة المعركة | Runtime مثبت |
| سلسلة متعددة الروابط وكلف | Pot of Greed ثم Magic Jammer (discard) ثم Seven Tools of the Bandit (1000 LP)، مع إبطال الرابط الأوسط والحل بترتيب عكسي | Runtime مثبت |
| UID / Equip / Target | Black Pendant يجهز Blue-Eyes ثم Mystical Space Typhoon يزيل التجهيز؛ اختبار الإسقاط يطابق علاقات البطاقة وهوية UID عبر الانتقالات | Runtime مثبت في السيناريو |

**قيد مهم حول RPS:** السيناريو يحقن Lua fixture خاصاً بالاختبار في نسخة حزمة معزولة، ولا يغير كتالوج البطاقات أو سكربتات الإنتاج. لذلك يثبت أن واجهة Lua/OCGCore والـWASM تتعامل مع نداء RPS والاستجابة داخل Damage Step، لكنه لا يثبت توفر بطاقة Transmission Gear ضمن بيانات اللعبة النهائية.

**قيد مهم حول SORT_CHAIN:** نتيجة Sangan/Witch تثبت اختيار وترتيب الرابطين عبر `SELECT_CHAIN` الإجباري في `ocgcore-wasm` المثبت. لا تعمم عدم ظهور `SORT_CHAIN` في هذا السيناريو إلى كل نسخ OCGCore أو كل البروتوكولات القديمة.

### مطابقة الملعب والهوية

أضيف فحص UID لاستمرارية البطاقة عبر رسائل `MOVE` ذات الوجهة الواضحة، بعد مصالحة الإسقاط مع Snapshot المحرك. لا ينسب الاختبار هوية مادية غير مثبتة إلى بطاقات مخفية أُعيد ترتيبها برسائل Shuffle أو Swap ذات هوية غير مكشوفة.

نتائج Fuzz من CI #131:

| المقياس | النتيجة |
|---|---:|
| مبارزات OCGCore مكتملة | 100/100 |
| Snapshots للملعب | 70,729 |
| مقارنات بطاقات/مواضع | 2,867,898 |
| فحوص UID عبر انتقالات MOVE واضحة | 7,112 |
| اختلافات UID | 0 |
| اختلافات حالة الملعب | 0 |
| Prompts / الردود المرسلة | 70,629 / 70,629 |
| Prompts بلا إجابة | 0 |
| ردود رفضها OCGCore | 0 |
| توقفات Fuzz Guard | 0 |
| أحداث السلاسل | 11,520 |
| تفعيلات روابط السلسلة | 2,308 |

بدأت 2,267 جلسة سلسلة وانتهت 2,259 عبر `CHAIN_END`. الحالات الثماني المتبقية انتهت جميعها مع `WIN` نهائي من المحرك قبل `CHAIN_END`؛ لا توجد جلسات غير نهائية بلا نهاية في هذه العينة. لذلك لا نصنف هذه الحالات الثماني على أنها تعليق أو فساد حالة.

### نتيجة CI #131

| البوابة | النتيجة |
|---|---:|
| اختبارات الوحدة | 834/834 |
| الفحص الذاتي للمحاكي القديم | نجاح |
| اختبارات OCGCore / Integration | 66/66 |
| Fuzz OCGCore | 100/100 |
| رفض ردود المحرك | 0 |
| اختلاف حالة الملعب | 0 |
| اختلاف UID في فحوص MOVE | 0 |
| أزواج CPU الصالحة | 50/50 |
| البناء الإنتاجي | نجاح |
| توليد Card Manifest | نجاح — 3,208 سجلات |
| مصفوفة OCGCore | نجاح — 94 نوع رسالة، منها 20 تحتاج مراجعة |

### CPU Benchmark — تفسير محدود

على 50 زوجاً متطابقاً مع موازنة اللاعب البادئ والمقعد:
- Hard: 80 فوزاً، 20 خسارة، 0 تعادل.
- Normal: 20 فوزاً، 80 خسارة، 0 تعادل.
- متوسط زمن اختيار القرار: 0.3194ms لـHard و0.2758ms لـNormal في CI runner.

هذه نتيجة Benchmark للعينة المحددة فقط، ولا تثبت تفوقاً عاماً على WindBot أو yugioh_AI أو ذكاء استراتيجياً متعدد الأدوار. كما أنها ليست قياساً على هاتف Android.

### ملاحظات البناء والأعمال المتبقية

اكتمل بناء الإنتاج في CI. بقيت تحذيرات حجم الحزم الكبيرة في Vite (بعض حزم JavaScript تتجاوز 500KB، وWASM بحجم يقارب 961KB قبل الضغط). هذه التحذيرات لا تفشل البناء، لكنها مهمة لمرحلة تحسين التحميل والأداء على الأجهزة منخفضة الذاكرة.

1. يبقى إثبات رسالة `SORT_CHAIN` مستقلة غير متاح على هذا الإصدار؛ لا نضيف ادعاءً غير مدعوم.
2. نحتاج توسيع مصفوفة Damage Step وتكاليف البطاقات إلى عائلات أكبر، لا الاكتفاء بهذه السيناريوهات المستهدفة.
3. فحوص UID تستثني إعادة الترتيب الغامضة في Shuffle/Swap؛ يلزم بروتوكول هوية أقوى إذا أريد إثبات الاستمرارية في تلك الحالات.
4. لم يُجر اختبار أداء على جهاز Android فعلي، ولم تُبنَ حزمة APK أو Offline النهائية في هذه المرحلة.
5. لا تزال قائمة الـ20 في مصفوفة الرسائل قائمة مراجعة وتصنيف، وليست 20 عيباً مثبتاً.

راجع [تقرير المرحلة 57](AUDIT_PHASE57_AR.md) للتفاصيل والتسلسل والحدود.


## تحديث المرحلة 58 — سلسلة رباعية وتكاليف Counter Traps

**التحقق:** [CI #134](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45273585850)  
**Commit:** `86d7e76dbb77f462bd1b4a94f4c8e6272e53a2be`  
**PR #2:** Draft ومفتوح وغير مدمج.

أضيف اختبار Runtime مباشر منخفض المستوى يقود كلا لاعبي OCGCore من خلال الرسائل الحقيقية، دون الاعتماد على CPU heuristic لاختيار ردود الطرف المقابل.

سلسلة الاختبار:
1. Pot of Greed — CL1.
2. Magic Jammer — CL2، مع discard من يد اللاعب.
3. Seven Tools of the Bandit — CL3، مع دفع 1000 LP.
4. Solemn Judgment — CL4، مع دفع نصف LP.

النتائج المثبتة:
- رسائل CHAINING بالترتيب 1، 2، 3، 4.
- رسائل CHAIN_SOLVED بالترتيب 4، 3، 2، 1.
- CHAIN_NEGATED للرابطين 1 و3.
- PAY_LPCOST بمقداري 1000 و4000.
- بطاقة Blue-Eyes من يد اللاعب الذي فعّل Magic Jammer انتقلت إلى المقبرة ككلفة discard.
- وصلت السلسلة إلى CHAIN_END.
- زمن الاختبار في CI: نحو 93.7ms.

### بوابات CI #134

| البوابة | النتيجة |
|---|---:|
| Unit tests | 834/834 |
| OCGCore / Integration | 67/67 |
| OCGCore Fuzz | 100/100 مبارزة |
| Prompts / الردود | 70,629 / 70,629 |
| ردود مرفوضة | 0 |
| اختلاف حالة الملعب | 0 |
| فحوص UID بعد MOVE واضح | 7,112 |
| اختلافات UID | 0 |
| CPU benchmark | 50/50 زوجاً |
| Production build | نجاح |
| Card manifest وMessage matrix | نجاح |

Fuzz سجّل 71 لقطة LP سالبة من Core. هذا ليس فشل مزامنة: Query المحرك يمرر قيمة LP موقعة عبر حقل uint32، ويحوّل الاختبار القيمة إلى signed integer، ثم تقص طبقة العرض القيم القاتلة إلى صفر. لم ينتج عن ذلك أي اختلاف في مقارنة حالة الملعب.

ثماني جلسات سلسلة من Fuzz لم تصل إلى CHAIN_END لأنها انتهت بعد WIN نهائي من Core؛ صفر جلسات غير نهائية بقيت بلا نهاية.

### CPU benchmark

50 زوجاً صالحاً:
- Hard: 80 فوزاً و20 خسارة، متوسط قرار 0.3326ms، وp95 = 1.1335ms.
- Normal: 20 فوزاً و80 خسارة، متوسط قرار 0.2880ms، وp95 = 1.1315ms.

هذه مقارنة Benchmark محدودة لسياسات المشروع في CI، وليست دليلاً على تفوق عام أو على أداء الهاتف.

Artifact: `card-coverage-manifest`، ID `14865798625`.

**ما لا يزال مفتوحاً:** لم يثبت ظهور SORT_CHAIN مستقلاً على OCGCore المثبت؛ السيناريو الحي يستخدم SELECT_CHAIN. كما أن اختبارات Honest وRock/Paper/Scissors تثبت مسارات Damage Step محددة، لا كل Quick Effects أو كل توقيتات الضرر. اختبار Android الفعلي وAPK وOffline مؤجلة.


## تحديث المرحلة 59 — Shrink وDamage Step على سكربت الإنتاج

**الاختبار:** `Shrink uses the pinned Project Ignis Damage Step script to reverse a live battle`  
**Commit الكود:** `b0e1873d2c2c0fb4b4dcc8aa785d4efc002877b4`  
**CI #145:** [نجاح الاختبارات والبناء والتقارير](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45281273269)

أصبح اختبار Runtime يستخدم Shrink من حزمة Lua الإنتاجية المثبّتة، ويتحقق من علامات Damage Step الفعلية، ثم يتابع الهجوم وبدء Damage Step وظهور SELECT_CHAIN وتفعيل البطاقة والاستهداف وانعكاس نتيجة المعركة. نجح الاختبار على OCGCore WASM؛ ولا يوسع ذلك الادعاء إلى كل Quick Effects أو جميع نوافذ الضرر.

### أدلة CI #145

- Unit: 834/834؛ OCGCore Integration: 68/68.
- Fuzz: 100/100 مبارزة؛ 70,629 إجابة مقبولة؛ صفر رفض؛ صفر اختلاف ملعب؛ 7,112 فحص UID عبر MOVE واضح بلا اختلاف.
- CPU benchmark: 50/50 زوجاً صالحاً؛ Hard 80 فوزاً مقابل 20 لـNormal في هذه العينة، وليس حكماً على التفوق العام أو أداء Android.
- Production build وCard Manifest وMessage Matrix نجحت.
- جرد الصور: 775 مرجعاً مصدرياً، 3 ملفات محلية مطابقة، ولا توجد Runtime art references صريحة.
- مصفوفة الرسائل: 94 نوعاً، 20 تحتاج مراجعة وتصنيفاً؛ ليست 20 Bug مثبتة.

راجع [تقرير المرحلة 59](AUDIT_PHASE59_AR.md) للأرقام التفصيلية، وحدود التغطية، وبيانات Artifact. وتبقى `SORT_CHAIN` المستقلة وفجوة الصور واختبارات Android الفعلية ضمن الأعمال المفتوحة.


## تحديث المرحلة 60 — Rush Recklessly في Damage Step

**Commit الكود:** `d410b7c9d0a6a2fa42e2c85f30be13f8c5a0d18f`  
**CI #148:** [نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45283792532)

اختبار Runtime جديد يستخدم Rush Recklessly وسكربت Project Ignis المثبّت، ويبدأ من هجوم Battle Ox على Gene-Warped Warwolf، ثم ينتظر `DAMAGE_STEP_START`، ويفعّل البطاقة من نافذة `SELECT_CHAIN`، ويختار المهاجم هدفاً، ويتحقق من نتيجة المعركة الجديدة. نجح الاختبار على OCGCore WASM في نحو 65.56ms.

أصبحت تغطية Damage Step الإنتاجية تضم Honest وShrink وRush Recklessly، مع اختلاف مسار التأثير بين إرسال Honest من اليد، وخفض ATK، ورفع ATK. لا تعني هذه الحالات تغطية كل Quick Effects أو كل توقيتات Damage Step.

### نتائج CI #148

- Unit: 834/834؛ OCGCore Integration: 69/69.
- Fuzz: 100/100؛ 70,629 إجابة مقبولة؛ صفر رفض؛ صفر اختلاف ملعب؛ 7,112 فحص UID عبر MOVE واضح بلا اختلاف.
- CPU: 50/50 زوجاً؛ Hard 80 فوزاً وNormal 20 في العينة؛ لا يستنتج من ذلك تفوقاً عاماً أو أداء هاتف.
- Production build وCard Manifest وMessage Matrix نجحت.
- `SORT_CHAIN` المستقلة ما زالت غير مثبتة في Runtime، وTransmission Gear ما زالت ممثلة بLua fixture لا ببطاقتها الإنتاجية.

راجع [تقرير المرحلة 60](AUDIT_PHASE60_AR.md) للتفاصيل والأرقام وArtifact. 


## تحديث المرحلة 61 — SORT_CHAIN وMarkers والسلاسل والعلاقات

**CI #167:** [نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294576817) — Commit `dcd8edf80ab03f38d53d7013e7aee9f72fa0b770`.

- `SORT_CHAIN`: أصبح مثبتاً برسالة Runtime مستقلة من OCGCore المثبت، في اختبار تأثيري `EFFECT_ATTACK_COST` متزامنين على Blue-Eyes وBattle Ox، مع إرسال الترتيب القانوني والتحقق من ترتيب Marker.
- `DAMAGE_STEP_START`: توجد أدلة Runtime عبر Honest وShrink وRush Recklessly.
- السلاسل: اختبار حي من خمسة روابط يجمع Quick-Play Spell وDiscard و1000 LP ونصف LP وإبطال تفعيلين، مع الحل العكسي الصحيح.
- التزامن: Sangan وWitch of the Black Forest وDandylion تتحول إلى ثلاثة روابط Trigger بعد تدمير واحد.
- Equip/Target/UID: Snatch Steal تنقل Battle Ox إلى تحكم اللاعب الآخر ثم تعيده بعد تدمير Equip بواسطة MST، مع بقاء UID نفسه ورصد علاقة Equip.

### بوابات التحقق
- Unit 834/834؛ Self-check 60/60؛ OCGCore Integration 73/73.
- Fuzz 100/100؛ 70,629 Prompt/إجابة؛ صفر رفض؛ صفر اختلاف ملعب؛ 7,112 فحص UID عبر MOVE واضح بلا اختلاف.
- 2,308 Chain Link activations؛ 2,267 جلسة بدأت؛ 2,259 `CHAIN_END`. الحالات الثماني الباقية انتهت كلها بفوز نهائي من Core، وصفر جلسات غير نهائية معلقة.
- CPU 50/50 زوجاً صالحاً؛ Hard 80 فوزاً وNormal 20 في العينة. لا تعمم النتيجة إلى مقارنة خارجية أو أداء Android.
- مصفوفة الرسائل: 94 نوعاً، 20 ما زالت تتطلب مراجعة/تصنيفاً؛ ليست 20 Bug مثبتة.

راجع [تقرير المرحلة 61](AUDIT_PHASE61_AR.md) للتفاصيل والأدلة وحدود التغطية. ويصحح هذا التحديث الاستنتاج التاريخي السابق بأن `SORT_CHAIN` لم يظهر مستقلاً: أصبح الآن مثبتاً في Runtime بإصدار OCGCore المثبت.

## إغلاق المسار الثاني لـCARD_SELECTED — CI #237

- Commit: `1c5905d30727cb13280b3dfab6e949071ca4b96e` — [CI #237 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148).
- اختبار Runtime جديد: `CARD_SELECTED from the attack Processor identifies the attacker before the opponent chooses a target`.
- يستخدم الاختبار Lua fixture يسجل `EFFECT_PATRICIAN_OF_DARKNESS` على Battle Ox لقيادة Core إلى فرع Attack Processor في `processor.cpp:2031`. هذا يختبر فرع Core نفسه، وليس سكربت بطاقة Patrician of Darkness الإنتاجي.
- يثبت الاختبار أن Core يصدر `CARD_SELECTED` بموقع المهاجم وحده، ثم يرسل `SELECT_CARD` للاعب المدافع لاختيار هدف الهجوم؛ استجابة الهدف مقبولة ولا ينتج `RETRY`.
- Parser في `ocgcore-wasm@0.1.6` يفك الرسالة إلى locations فقط؛ لا يوجد `code`/Passcode في payload. الرسالة تسبق Prompt اختيار الهدف.
- **التصنيف:** Runtime signal عابر مرتبط بالاختيار/العرض، وليس تغيير حالة دائم. لا يلزم منه تعديل Projection أو UID أو Snapshot. لا يضيف الاختبار temporary highlight إلى UI؛ هذا قرار عرض مستقل إن طُلب.
- CI #237: Unit 834/834، Self-check 60/60، Integration 84/84، Fuzz 100/100، 0 رد مرفوض، 0 Prompt بلا إجابة، Production build ناجح، Matrix 94/17. Artifact #237: [14923136569](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148/artifacts/14923136569).

## إغلاق SEGOC المعكوس والتداخل بين Trigger وQuick Effect — CI #239 و#241

### عكس هوية turn-player — CI #239
- Commit: `43feff85416ccb0c1ba443d698dae6462fb79438` — [CI #239 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45401116422)، Integration **85/85**.
- يبدأ اللاعب 0 المبارزة وينهي دوره؛ ثم يصبح اللاعب 1 صاحب الدور ويفعل Dark Hole لتدمير ثمانية وحوش ذات Triggers من الجانبين.
- ترتيب Core المثبت: لاعب 1 إجباري، لاعب 0 إجباري، لاعب 1 اختياري، لاعب 0 اختياري. وتتحول `triggering_controller` إلى `[1,1,0,0,1,1,0,0]`.
- يثبت الاختبار أن الترتيب يتبع turn-player فعلياً ولا يفترض أن اللاعب 0 هو الأول في SEGOC. لا يعيد اختبار CI #223؛ بل يختبر صورة المقاعد المعكوسة.

### Quick Effect يرد على Trigger Effect بكلفة وإبطال — CI #241
- Commit: `31cb29ddb9e008e69c514feb1bbad0c471ca5adb` — [CI #241 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458)، Integration **86/86**.
- التسلسل: P0 ينهي دوره، P1 يفعّل Raigeki، Sangan يذهب إلى المقبرة ويصدر Trigger إجباري، ثم Battle Ox يفعّل Quick Effect رداً على الرابط.
- Quick Effect fixture يدفع 1000 LP (`CheckLPCost`/`PayLPCost`) ثم يستدعي `Duel.NegateActivation(ev)`.
- Assertions: ترتيب الروابط `Raigeki → Sangan → Battle Ox`؛ Controllers `[1,0,1]`؛ حل السلسلة `1` لرايجكي ثم `2,1` للسلسلة الثانية؛ `CHAIN_NEGATED` على Trigger link؛ `PAY_LPCOST` للاعب 1 بمقدار 1000؛ Hint الفريد لعملية Sangan غائب لأن العملية أُبطلت؛ Sangan باقٍ في المقبرة وBattle Ox باقٍ في MZONE؛ لا توجد استجابة Retry.
- حدود الإثبات: الاختبار يستخدم Lua fixtures لتوليد Trigger Sangan وQuick Effect Battle Ox، ولا يزعم اختبار النص الإنتاجي لهذين الأثرين. يثبت Processor/Chain Runtime الحقيقي، ترتيب الأولويات، كلفة LP، وإبطال التفعيل والـParser/Adapter message sequence.
- حصل CI #240 على فشل واحد في Harness لأنه افترض خطأً أن Quick Effect لن يظهر ثانية في نافذة اختيارية لاحقة. عُدّل السائق ليمرر النوافذ اللاحقة، وأضاف Assertion على وجود رابط Battle Ox مرة واحدة؛ CI #241 اجتاز الاختبار دون تخفيف Assertion.

### نتيجة CI #241
- Unit 834/834، Self-check 60/60، Integration 86/86، Fuzz 100/100 مبارزة مكتملة.
- Fuzz: 70,729 Field snapshots، 2,867,898 projected card/position checks، 7,112 UID MOVE checks، 0 mismatch، 70,629 Prompts/Responses، 0 unanswered، 0 rejected.
- Benchmark: 50/50 paired duels valid، Hard 80 wins/20 losses، Normal 20 wins/80 losses، 0 incomplete/invalid pairs.
- Build ناجح؛ Card manifest 3,208 cards؛ Matrix 94 message types / 17 `review_required`.
- Artifact: [14924656732](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458/artifacts/14924656732).

## Runtime evidence: Trigger chain متعددة الروابط وSnapshots — CI #246

- Commit: `f5190ff2dd9da611f0f62a26ff68be74e5d66786` — [CI #246 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406960891).
- التسلسل: P0 ينهي دوره، P1 يفعل Raigeki، وSangan + Witch of the Black Forest من P0 يطلقان Triggerين إجباريين متزامنين. يختار ترتيب Sangan ثم Witch؛ Battle Ox لدى P1 يفعّل Quick Effect فقط عندما يكون Witch هو الرابط الجاري.
- ترتيب الروابط: `Raigeki → Sangan → Witch of the Black Forest → Battle Ox`؛ Controllers `[1,0,0,1]`؛ حل الروابط `[1,3,2,1]` عبر سلسلتي Raigeki وTriggers.
- `CHAIN_NEGATED` يحمل link 2 فقط؛ دفع P1 مقدار 1000 LP؛ Hint Sangan يظهر بعد الحل، Hint Witch لا يظهر لأنها أُبطلت؛ Sangan وWitch كلاهما في Graveyard وBattle Ox يبقى في MZONE.
- Snapshot assertions: Query snapshot عند كل `session.advance()`؛ عند كل نقطة يجب أن يوجد كل من Sangan/Witch في واحد فقط من MZONE أو Graveyard، وبعد أول `CHAIN_END` تكون البطاقتان في Graveyard، ويبقى Battle Ox في MZONE.
- الاختبار يستخدم Lua fixtures للـTrigger/Quick Effect، ولذلك يثبت chain Processor/Quick windows/LP costs/activation negation وSnapshot consistency على Core الحقيقي، لا النص الإنتاجي لهاتين البطاقتين.
- CI #246: Unit 834/834، Self-check 60/60، Integration 86/86، Fuzz 100/100؛ 70,729 Field snapshots، 2,867,898 card/position checks، 7,112 UID MOVE checks، 0 mismatch، 70,629 Prompt/Response، 0 unanswered/0 rejected؛ 50/50 CPU pairs valid؛ manifest 3,208 cards؛ Matrix 94/17. Artifact [14926890890](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406960891/artifacts/14926890890).

### Evidence that is already covered; do not duplicate

- `tests/integration/ocgcore.test.ts` — `a chain link disabled during resolution is distinct from an activation negation`: Skill Drain emits `CHAIN_DISABLED` for Card Trooper link 1 and no `CHAIN_NEGATED`.
- `tests/integration/ocgcore.test.ts` — `CPU negates a Spell activation with Solemn Judgment, distinct from disabling its effect`: `CHAIN_NEGATED` for Pot of Greed link 1 and no `CHAIN_DISABLED`.
- `tests/integration/ocgcore-runtime-gaps.test.ts` — `a chained Compulsory Evacuation Device removes Book of Moon target before the Quick-Play effect resolves`: Book and Compulsory select the same Battle Ox, Compulsory returns it to hand first, and Book resolves without changing the departed target.

## Runtime evidence: Trigger effects عبر متحكمين مختلفين — CI #251

- Commit: `52490fb0e42bec9d8afc6cf6f265540d56f2fd16` — [CI #251 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623)، Integration **87/87**.
- P0 ينهي دوره؛ P1 يفعّل Dark Hole. Sangan لدى P0 وWitch of the Black Forest لدى P1 يطلقان Triggerين إجباريين متزامنين، بينما Battle Ox لدى P1 محمي من Dark Hole ويحمل Quick Effect.
- Core auto-chains Trigger اللاعب صاحب الدور ثم Trigger اللاعب الخصم؛ لا يظهر sort prompt لأن كل متحكم لديه Trigger إجباري واحد فقط. الاختبار يتأكد من الترتيب عبر `CHAINING` لا عبر Prompt مصطنع.
- ترتيب الروابط: `Dark Hole → Witch of the Black Forest → Sangan → Battle Ox`؛ `triggering_controller=[1,1,0,1]`؛ `CHAIN_SOLVED=[1,3,2,1]`؛ `CHAIN_NEGATED=[2]` على Sangan (Trigger P0).
- Battle Ox يدفع 1000 LP ويبطل تفعيل Trigger Sangan فقط؛ Witch Trigger يحل ويصدر Hint، بينما Hint Sangan غائب. Sangan في P0 Graveyard، Witch في P1 Graveyard، وBattle Ox يبقى في P1 MZONE.
- Lua fixtures مخصصة للسيناريو؛ الاختبار يثبت ترتيب Runtime والـchain، ولا يدعي اختبار النص الإنتاجي لهذه البطاقات.
- Snapshot queries عند كل `session.advance()` تؤكد عدم اختفاء أو تكرار البطاقات: كل Trigger card في واحد فقط من MZONE/GY، وBattle Ox يبقى على الملعب.
- CI #251: Unit 834/834، Self-check 60/60، Integration 87/87، Fuzz 100/100؛ 70,729 Field snapshots، 2,867,898 card/position checks، 7,112 UID MOVE checks، 0 mismatch، 70,629 Prompt/Response، 0 unanswered/0 rejected؛ 50/50 CPU pairs valid؛ manifest 3,208؛ Matrix 94/17. Artifact [14927137175](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623/artifacts/14927137175).

### Target departure snapshot — CI #249

- Commit: `3e329897ea332e735de36258600abe63b73e0059` — [CI #249 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45408295265)، Integration 86/86.
- اختبار Book of Moon + Compulsory يسجل Query snapshot عند كل `session.advance()`، ويفحص أن MOVE إلى اليد يسبق `CHAIN_SOLVED` لرابط Book.
- OCGCore يعيد MOVE وCHAIN_SOLVED داخل دفعة رسائل خارجية واحدة؛ لذلك لا توجد snapshot مستقلة بينهما عبر API. الاختبار يثبت ترتيب wire messages ثم يثبت أن أول snapshot متاح عند/بعد دفعة MOVE يظهر Battle Ox في اليد وخارج MZONE. لا يدعي Snapshot بين حدثين لم يفصل Core بينهما.
- CI #248 السابق فشل على assertion طلب Snapshot قبل Book solve داخل نفس الدفعة؛ عُدّل إلى أول حد خارجي متاح دون حذف ترتيب الرسائل أو cardinality assertions، ثم نجح CI #249.

### Cross-controller Prompt driver correction — CI #250/#251

- CI #250 فشل لأن الاختبار توقع sort prompts للـMandatory triggers مع أن Core auto-chains trigger منفرداً لكل لاعب ولا يفتح sort window.
- CI #251 يصنف السلوك الصحيح صراحةً: لا يوجد trigger sort prompt (`triggerPromptOrder=[]`)، ويثبت أولوية turn-player/opponent من تسلسل `CHAINING` و`triggering_controller`. لم تُخفف assertions الخاصة بترتيب الروابط أو الإبطال أو الكلفة.

## Runtime evidence: مجموعتا Mandatory Triggers من متحكمين مختلفين — CI #253

- Commit: `a82110f5eb844912c1f6f2d203690ddd7826f1b8` — [CI #253 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528)، Integration **88/88**.
- P0 ينهي دوره؛ P1 يفعّل Dark Hole. P1 لديه Witch of the Black Forest وUFO Turtle؛ P0 لديه Shining Angel وSangan؛ Battle Ox لدى P1 محمي من Dark Hole ويحمل Quick Effect.
- CORE يقدم Prompt Mandatory ordering لمجموعة P1 أولاً ثم مجموعة P0. يختار الاختبار Witch قبل UFO Turtle، وShining Angel قبل Sangan؛ الباقيان يضافان تلقائياً.
- ترتيب الروابط: `Dark Hole → Witch of the Black Forest → UFO Turtle → Shining Angel → Sangan → Battle Ox`؛ `triggering_controller=[1,1,1,0,0,1]`؛ `CHAIN_SOLVED=[1,5,4,3,2,1]`؛ `CHAIN_NEGATED=[4]` على Sangan (آخر Trigger P0).
- Battle Ox يدفع 1000 LP ويبطل Sangan فقط؛ Hints Witch وUFO Turtle وShining Angel موجودة، Hint Sangan غائب. Sangan/Shining Angel في P0 Graveyard، Witch/UFO Turtle في P1 Graveyard، وBattle Ox يبقى P1 MZONE.
- Snapshots عند كل `session.advance()` مع cardinality assertions لكل Trigger card بين MZONE/Graveyard، والتحقق من بقاء Battle Ox في MZONE.
- Lua fixtures للـTriggers وQuick Effect؛ الاختبار يثبت ترتيب SEGOC، sort prompts لكل متحكم، chain semantics، الكلفة، والإبطال على OCGCore الحقيقي، ولا يزعم تغطية النص الإنتاجي لهذه البطاقات.
- CI #253: Unit 834/834، Self-check 60/60، Integration 88/88، Fuzz 100/100؛ 70,729 Field snapshots، 2,867,898 card/position checks، 7,112 UID MOVE checks، 0 mismatch، 70,629 Prompt/Response، 0 unanswered/0 rejected؛ 50/50 CPU pairs valid؛ manifest 3,208؛ Matrix 94/17. Artifact [14927843098](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528/artifacts/14927843098).

## Runtime evidence: Quick Effect عابر للاعبين بكلفتي Discard + LP — CI #256

- Commit: `6a33ae50976b8c40ce2674be18f329d7f18ed3d7` — [CI #256 ناجح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864)، Integration **89/89**.
- يُعاد سيناريو المجموعتين Mandatory من CI #253، مع إضافة Blue-Eyes White Dragon إلى يد P1 ككلفة Discard. Deck filler يستخدم Gene-Warped Warwolf لمنع تكرار Passcode Blue-Eyes في اليد.
- Battle Ox Quick Effect يختار Sangan (الرابط الأخير للخصم)، ويطلب P1 Discard من اليد ثم يدفع 1000 LP، ثم ينفذ `Duel.NegateActivation(ev)`.
- Assertions: Prompt `SELECT_CARD` واحد للاعب 1 ويختار Blue-Eyes؛ رسالة `MOVE` إلى P1 Graveyard قبل `PAY_LPCOST(player=1,amount=1000)`؛ Discard واحد، ولا تبقى نسخة الكلفة في اليد؛ `CHAIN_NEGATED=[4]` على Sangan فقط؛ Hints المتوقعة لبقية Triggers دون Hint Sangan؛ لا Retry ولا Quick Effect link مكرر.
- الاختبار يستخدم Lua fixtures للـTrigger/Quick Effect، فيثبت Core chain/cost/negation behavior وليس نصوص البطاقات الإنتاجية.
- CI #255 فشل في Assertion أن Blue-Eyes لم يعد في اليد، لأن نسخة Blue-Eyes كانت مستخدمة أيضاً كـDeck filler، فبقيت نسخ أخرى من نفس Passcode في اليد. CI #256 عالج fixture باستخدام Gene-Warped Warwolf كـfiller؛ لم تُحذف Assertions الخاصة بالـDiscard أو MOVE أو PAY_LPCOST.
- CI #256: Unit 834/834، Self-check 60/60، Integration 89/89، Fuzz 100/100؛ 70,729 Field snapshots، 2,867,898 card/position checks، 7,112 UID MOVE checks، 0 mismatch، 70,629 Prompt/Response، 0 unanswered/0 rejected؛ 50/50 CPU pairs valid؛ manifest 3,208؛ Matrix 94/17. Artifact [14931870360](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864/artifacts/14931870360).


## مطابقة Parser — Wrapper المثبت 21c26abd

تم فحص `src/messages.ts` و`src/type_message.ts` في Wrapper `n1xx1/ocgcore-wasm` commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`. المقصود هنا تثبيت عقد فك Payload، وليس استنتاج أن كل Enum يصدره Core. يجب الفصل بين Parser branch وCore Writer وRuntime evidence.

| الرسالة | عقد Parser في Wrapper المثبت | نتيجة المقارنة مع Core/Runtime |
|---|---|---|
| `AI_NAME` | طول u16 ثم UTF-8 bytes إلى string | Writer Debug من `SetAIName`؛ CI #281 يثبت النص والترتيب. لا state handler عادي |
| `CARD_SELECTED` | عدد u32 ثم مواقع `InfoLocation`؛ لا Passcode | المساران Lua وAttack Processor مثبتان في CI #203/#237؛ إشارة عرض عابرة |
| `CHAINED` | `chain_size` من u8 | CI #195 يطابقه مع كل `CHAINING`؛ Marker |
| `CREATE_RELATION` | type فقط، بلا Payload | Parser placeholder موجود، لكن لا Core Writer مثبت عند Gitlink `baa3881d...`; الحالة تُصالح من Query Snapshot |
| `CUSTOM_MSG` | type فقط، بلا Payload | Parser case موجود، لكن لا Core Writer مثبت؛ لا تضف handler تخمينياً |
| `DAMAGE_STEP_START` | type فقط، بلا Payload | Core Writer Marker؛ اختبارات Honest/Shrink/Rush Recklessly تثبت مسار Damage Step |
| `HAND_RES` | u8 معبأ؛ يفك قيمتي اللاعبين من البتّين 0–1 و2–3 | CI #195 يثبت tuple والقيم 1–3 عبر Transmission Gear |
| `MATCH_KILL` | Passcode/Code من u32 | Core Writer فعلي؛ CI #232 يثبت الترتيب قبل WIN |
| `PLAYER_HINT` | player u8، hint kind u8، description u64 | CI #225 يثبت ADD/REMOVE ونطاق اللاعب والوصف 64-bit |
| `RANDOM_SELECTED` | player u8، count u32، ثم مواقع فقط | CI #209 يثبت recipient وموقع Set دون Passcode؛ أي عرض مستقبلي يجب احترام recipient |
| `REFRESH_DECK` | type فقط، بلا Payload | واجهة النوع موسومة deprecated/not used؛ لا Core Writer مثبت |
| `RELEASE_RELATION` | type فقط، بلا Payload | Parser placeholder، لا Core Writer مثبت؛ العلاقات الحالية من Snapshot |
| `REQUEST_DECK` | لا يوجد فرع في Parser؛ تعريف النوع موسوم deprecated/not used | لا Core Writer مثبت في مسار المبارزة |
| `SHOW_HINT` | طول u16 ثم UTF-8 bytes إلى string | Writer Debug من Lua؛ CI #281 يثبت النص؛ لا UI event عادي |
| `START` | لا يوجد فرع في Parser؛ يوجد تعريف Type فقط | لا Core Writer مثبت؛ بدء الجلسة عبر API/التهيئة |
| `TAG_SWAP` | player، أحجام Deck/Extra/Hand وبيانات hand/extra | Core Writer فعلي لمسار Tag Duel؛ التطبيق الحالي 1v1 ولا يدعم هذا البروتوكول |
| `WAITING` | تعريف enum/interface موجود لكن لا فرع wire في Parser | حالة API/Session وليست رسالة Core wire مثبتة |

**الاستنتاج:** دعم Parser يعني معرفة شكل Payload إذا وصلت الرسالة، ولا يثبت وجود Writer أو حدوثها في Runtime. وبالعكس، Writer لا يفرض Handler إذا كانت الرسالة Marker أو Debug-only أو خاصة بنمط غير مدعوم. بقيت Matrix كما هي **94/17** لأن سكربت Matrix يفحص مراجع Adapter الساكنة، وليس اكتمال Parser أو تغطية Runtime. لا توجد حاجة مثبتة لإضافة Handler إلى أي من هذه الحالات في هذا التحديث.

المصادر المثبتة: [Wrapper messages.ts](https://github.com/n1xx1/ocgcore-wasm/blob/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1/src/messages.ts)، [Wrapper type_message.ts](https://github.com/n1xx1/ocgcore-wasm/blob/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1/src/type_message.ts)، [Pinned Core Gitlink](https://github.com/edo9300/ygopro-core/tree/baa3881d0bae48e9994f915f5c931be53c1ba8ef).

## Runtime evidence — nine-trigger mixed SEGOC مع P1 turn player — Run 45451988071

- Commit: `cf5401bfb9e67eef21121fca379db39fadc6a551` — [CI ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071)، OCGCore Integration **98/98**.
- يثبت الاختبار P1 صاحب الدور الفعلي، أربع مجموعات SEGOC بالترتيب P1 mandatory ثم P0 mandatory ثم P1 optional ثم P0 optional، تسعة Trigger links، ثم Quick Effect من P1 ينفي UFO Turtle لدى P0.
- الاختبار يثبت Controllers لكل الروابط، CHAINED/CHAINING، الحل العكسي، CHAIN_NEGATED للرابط 9 وحده، Snapshots حسب مالك كل Trigger، و0 RETRY. الاختبار السابق لصورة P0 محفوظ ولا يعاد.
- Lua fixtures تختبر Core/Parser/chain behavior ولا تدعي نصوص بطاقات مطبوعة. Matrix لا تتغير: **94/17**.



## Runtime evidence — Equip/Target UID عبر control transfer ضمن سلسلة MST — Run 45457275384

- Commit الكود: `10ed1b202d8954a649566d2dbcf805b075e91842` — [CI ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384)، Integration **99/99**.
- يثبت الاختبار أن رسالة EQUIP تربط Black Pendant بـBattle Ox؛ وعندما يغيّر Enemy Controller السيطرة على الوحش عبر MOVE من MZONE/P0 إلى MZONE/P1، يبقى UID الهدف نفسه وUID الـEquip نفسه وعلاقة `equipTo` قائمة، ويظل الـEquip قابلاً للوصول عبر `equipsOf(target)`.
- يستهدف MST بطاقة Equip كرابط 1، ويرد Enemy Controller كرابط 2؛ الحل `[2,1]`. بعد حل MST، تنتقل Black Pendant من SZONE إلى GY، تحتفظ بـUID، لكن تُزال علاقة Equip. يستمر Battle Ox تحت تحكم P1 وملكيّة P0.
- الاختبار يستخدم سكربت Enemy Controller الرسمي المثبت وBlack Pendant fixture مخصصاً يستخدم `aux.AddEquipProcedure` الحقيقي مع حذف Trigger ضرر جانبي لا يخص السيناريو. لا يدعي fixture النص الكامل المطبوع للبطاقة.
- Snapshots وUID move audit تثبت الانتقالين؛ لا RETRY ولا ردود مرفوضة. التغيير Test-only؛ لا تغيير Adapter/Core.
- لا يؤثر السيناريو في Matrix؛ لا تزال **94** نوعاً / **17** `review_required`. لا يوجد سبب لإضافة Handler للرسائل بناءً على هذا الاختبار وحده.



## تحديث التحقق — CI #370 على التوثيق النهائي (2026-11-25)

- [CI #370 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45529605648)، commit `a934f8f8a5ada599a4e34de8224e028bd9e80266`: Unit **838/838**؛ Self-check **60 مبارزة**؛ OCGCore Integration **106/106**؛ Fuzz **100/100**؛ CPU benchmark **50/50**؛ Production build وCard manifest وMessage Matrix ورفع Artifact ناجحة.
- Fuzz: 100/100 مبارزة مكتملة؛ **70,369/70,369** استجابة مقبولة؛ **0** رفض و**0** مبارزات غير مكتملة؛ **7,105** UID MOVE checks و**0** mismatch. المصفوفة الناتجة: **94** نوعًا، **17** `review_required`.
- طابقت أسماء الـ17 من Artifact #369 مع التصنيف المصدري: **10** لها Writer في Core المثبت، و**7** لم يظهر لها Writer في ملفات Core التي تمت مراجعتها. هذا تصنيف مصدر، وليس حكمًا بأن العشرة تحتاج UI handler.
- الأنواع العشرة ذات Writer: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `SHOW_HINT`, `TAG_SWAP`. الأدلة السابقة في هذا الملف تصنفها Debug-only أو Marker أو عرضًا عابرًا أو بروتوكول Tag Duel غير مدعوم في 1v1؛ لا توجد حاجة مثبتة إلى state handler جديد في المبارزة الحالية.
- الأنواع السبعة التي لم يظهر لها Writer في مصدر Core المثبت: `CREATE_RELATION`, `CUSTOM_MSG`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `START`, `WAITING`. لا يُضاف Handler تخميني: العلاقات الحالية تُلتقط من Snapshot، و`WAITING` حالة API/Session، والبقية لا يوجد دليل على إرسالها في مسار المبارزة المثبت.
- **قرار التدقيق:** تبقى `review_required=17` كما هي لأن مولّد المصفوفة يقيس المراجع الساكنة في Adapter، لا اكتمال التغطية الدلالية. لا يثبت هذا الفحص عيبًا من هذه الـ17؛ ولا يغلق مراجعات Runtime مستقبلية إذا ظهر دليل جديد أو توسع دعم Tag Duel.


## Runtime evidence — SELECT_DISFIELD وGround Collapse الأصلية — CI #423 / المرحلة 72

- **Core API:** سكربت `official/c90502999.lua` من CardScripts المثبت يستدعي `Duel.SelectDisableField(tp, 2, LOCATION_MZONE, LOCATION_MZONE, 0)`.
- **Writer:** Core `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef` في `playerop.cpp`: `field::process(Processors::SelectPlace&)` يرسل `MSG_SELECT_DISFIELD` عندما `disable_field`، مع `player/count/flag`، ويتحقق من كل response tuple ويصدر `RETRY` عند عدم قانونيتها.
- **Parser:** Wrapper `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` يقرأ `SELECT_DISFIELD` payload (`u8/u8/u32`) و`FIELD_DISABLED` mask (`u32`).
- **Response serializer:** `SELECT_DISFIELD` و`SELECT_PLACE` يكتبان كل اختيار على هيئة ثلاثة بايتات `player/location/sequence`. لا يجوز خلط نوع الرد لمجرد أن شكل tuple متشابه.
- **Runtime:** Core يطلب `SELECT_PLACE` أولاً لتحديد SZONE0 لوضع Spell؛ بعد الحل يطلب `SELECT_DISFIELD` بعدد 2. يختار الاختبار P0 MZONE1 وP1 MZONE3. الرد من Adapter من النوع الصحيح، وCore يصدر `FIELD_DISABLED` mask `(1<<1)|(1<<(16+3))`؛ `disabledZones` يطابقه، دون `RETRY`.
- **اختبارات:** `tests/engine/choices.test.ts` يثبت field mask والقيم المسموحة/المرفوضة وشكل response؛ `tests/integration/ocgcore.test.ts` يثبت السكربت الأصلي وتسلسل الرسالتين والاستجابة والنتيجة النهائية على Core الحقيقي.
- [CI #423](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) نجح: Unit **841/841**، Integration **113/113**؛ Fuzz 100/100، Prompt acceptance 70,486/70,486؛ 0 UID/field/chain mismatch. لم يتغير عدد Matrix: **94/17** (`review_required` تصنيف مراجعة وليس Bugs).
- لا تغيير في Core/Wrapper/Parser/Adapter أو production behavior. التغطية تخص MZONE فقط؛ لا تعمم على SZONE/Pendulum/`all_field` أو كل سكربت يستدعي API.

# المرحلة 61 — دقة السلاسل والتزامن وعلاقات Equip/Target وSORT_CHAIN

**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit التحقق:** `dcd8edf80ab03f38d53d7013e7aee9f72fa0b770`  
**CI #167:** [نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294576817)  
**PR #2:** Draft، مفتوح وغير مدمج.

## 1. بوابات CI

| البوابة | النتيجة |
|---|---:|
| Unit tests | 834/834 |
| Self-check | 60/60 |
| OCGCore / Integration | 73/73 |
| OCGCore Fuzz | 100/100 مبارزة |
| Prompts / الردود | 70,629 / 70,629 |
| ردود مرفوضة | 0 |
| اختلافات Projection | 0 |
| فحوص UID عبر MOVE واضح | 7,112 |
| اختلافات UID | 0 |
| CPU benchmark | 50/50 زوجاً |
| Production build | نجاح |
| Card manifest وMessage matrix | نجاح |

## 2. إثبات SORT_CHAIN في Runtime

أضيف اختبار `the pinned core emits SORT_CHAIN for simultaneous attack-cost effects and accepts its ordered response`.

ينشئ الاختبار مبارزة OCGCore/WASM فعلية، ويضع تأثيري `EFFECT_ATTACK_COST` متزامنين: تأثير Single على Blue-Eyes المهاجم وتأثير Field على Battle Ox. بعد هجوم Blue-Eyes في الدور الثاني، يلتقط الاختبار رسالة `SORT_CHAIN` الفعلية، ويتحقق من وجود البطاقتين، ثم يرسل ترتيباً قانونياً [Battle Ox، Blue-Eyes] ويتحقق من ترتيب Marker لكل عملية تكلفة.

**الحكم:** `SORT_CHAIN` رسالة Runtime فعلية في إصدار OCGCore المثبت، وليست مساراً قديماً غير مستخدم. وهي مستقلة عن `SELECT_CHAIN` الإجباري المستخدم في اختيار Trigger Effects.

## 3. سلسلة خماسية: Quick Effect وتكاليف وإبطالان

أضيف اختبار `five-link chain combines a Quick-Play Spell, discard and LP costs, and two activation negations`، بالترتيب:
1. Pot of Greed — CL1.
2. Book of Moon — CL2.
3. Magic Jammer — CL3، مع التخلص من Blue-Eyes من يد اللاعب المفعّل.
4. Seven Tools of the Bandit — CL4، دفع 1000 LP.
5. Solemn Judgment — CL5، دفع نصف LP.

يثبت الاختبار ترتيب `CHAINING`، والحل العكسي [5،4،3،2،1]، وإبطال CL2 وCL4، وتكلفتي 1000 و4000 LP، وانتقال Blue-Eyes إلى المقبرة كتكلفة. كما يثبت أن Book of Moon لا يقلب Battle Ox بعد إبطال تفعيله. يقيس سحب Pot of Greed بفرق حجم Deck قبل التفعيل وبعده، ويشترط سحب بطاقتين بالضبط، دون خلط سحبة بداية الدور. زمن الاختبار نحو 78.8ms.

## 4. تزامن Triggers

أضيف اختبار `three monster effects triggered by the same destruction are offered together and all form chain links`. يدمّر Raigeki وحوشاً فتُعرض تأثيرات Sangan وWitch of the Black Forest وDandylion معاً، ويثبت الاختبار أنها تتحول إلى روابط حقيقية مرقمة، ثم تُحل وتنتج رموز Dandylion المتوقعة. لا يعتمد على CPU heuristic لترتيب الروابط.

## 5. Equip وTarget وUID

أضيف اختبار `Snatch Steal preserves the equipped monster UID through control transfer and returns it after Equip destruction`:
- Snatch Steal تستهدف Battle Ox لدى الخصم.
- ينتقل Battle Ox إلى تحكم اللاعب الذي فعّلها.
- Mystical Space Typhoon تدمر Snatch Steal.
- يعود Battle Ox إلى مالكه الأصلي.

يثبت الاختبار بقاء UID نفسه، وظهور `EQUIP` و`MOVE`، ورصد علاقة Equip أثناء الاتصال، ومصالحة Projection بعد دفعات رسائل المحرك. تظل هوية البطاقات المخفية بعد Shuffle/Swap غير مفترضة إذا لم يكشف البروتوكول علاقة موثوقة.

## 6. Fuzz ومزامنة الحالة

- 100/100 مبارزة مكتملة.
- 70,629 Prompt وإجابة، صفر بلا إجابة وصفر رفض.
- 70,729 لقطة ملعب و2,867,898 مقارنة بطاقة/موضع.
- صفر اختلافات Projection غير مفسرة.
- 7,112 فحص UID عبر MOVE واضح، وصفر اختلافات.
- صفر Fuzz Guard surrender.
- 651 رمز بطاقة مرصود في رسائل/لقطات داخلية؛ لا يمثل ذلك عدد البطاقات التي شاهدها اللاعب، إذ قد تشمل الاستعلامات مناطق مخفية.

### دورة السلاسل في Fuzz
- 2,308 تفعيل روابط، 2,267 جلسة بدأت، 2,259 أصدرت `CHAIN_END`.
- 8 جلسات لم يظهر لها `CHAIN_END` قبل نهاية المبارزة، لكنها جميعاً انتهت بفوز نهائي من Core بعد `CHAIN_SOLVED`.
- صفر جلسات غير نهائية بقيت بلا نهاية. لا نضيف `CHAIN_END` اصطناعياً بعد `WIN`.

## 7. CPU benchmark

50 زوجاً صالحاً؛ Hard بدأ أولاً في 50 مباراة وNormal في 50. انتهى 30 زوجاً بفوز Hard في المباراتين، و20 بانقسام النتيجة، ولم يفز Normal بالزوجين في أي زوج.

| المقياس | Hard | Normal |
|---|---:|---:|
| الفوز / الخسارة / التعادل | 80 / 20 / 0 | 20 / 80 / 0 |
| متوسط زمن القرار | 0.3307ms | 0.2872ms |
| p50 | 0.0256ms | 0.0247ms |
| p95 | 1.1310ms | 1.1294ms |
| p99 | 1.1963ms | 1.1933ms |

هذه مقارنة داخلية بين سياستي Hard وNormal في إعداد CI الحالي، وليست دليلاً على التفوق العام على WindBot أو yugioh_AI، ولا تقيس أداء الهاتف.

## 8. مصفوفة الرسائل العشرين

نجح توليد المصفوفة: 94 نوع رسالة، و20 نوعاً ما زالت تتطلب مراجعة/تصنيفاً. هذا ليس 20 Bug مثبتاً، والمصفوفة ساكنة ولا تثبت وحدها أن كل Payload أو مسار Runtime مغطى.

تضيف هذه المرحلة أدلة Runtime لـ`SORT_CHAIN`، و`DAMAGE_STEP_START` عبر اختبارات Honest/Shrink/Rush Recklessly، ورسائل `CHAINING` و`CHAIN_SOLVED` و`CHAIN_NEGATED` ضمن السلاسل، وعلاقات Equip/Target/UID خلال النقل والتدمير والعودة.

لا نغلق تلقائياً `CREATE_RELATION` و`RELEASE_RELATION` و`MISSED_EFFECT` أو Markers الاستدعاء دون إثبات كاتب الرسالة وسلوكها. يستمر تصنيف كل نوع إلى Runtime متوقع، Marker، Snapshot-derived، غير مستخدم في هذا الإصدار، أو معالجة ناقصة.

## 9. Artifact والتحذيرات

- `card-coverage-manifest`
- Artifact ID: `14876351736`
- الحجم: 282,109 bytes
- [تقارير CI #167](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294576817/artifacts/14876351736)

نجح Production build. ظهر تحذير Vite مستقبلي بشأن استيراد `package.json` دون import attributes؛ لا يمنع البناء الحالي، لكنه بند صيانة.

## 10. المتبقي

1. مواصلة تصنيف رسائل المراجعة العشرين، مع إثبات المصدر/Runtime قبل إضافة معالجات UI.
2. إضافة سيناريوهات متقاطعة أكثر: Quick Effects داخل سلسلة متعددة الروابط، تكاليف متعددة، إبطال متتابع، وأهداف تغادر الملعب أثناء الحل.
3. اختبار علاقات Equip وTarget عبر تبديل السيطرة والتدمير والإزالة والإرجاع والخلط/التبديل حين تكشف الرسائل هوية موثوقة.
4. إضافة اختبار حيّ لـ`MISSED_EFFECT` إذا توفرت بطاقة في الحزمة المثبتة تفوّت Trigger timing فعلياً.
5. إبقاء Android وAPK وOffline مؤجلة حتى استقرار المحرك والموارد؛ لا توجد قياسات هاتف فعلية بعد.

**الخلاصة:** نجحت المرحلة 61 على OCGCore/WASM الحقيقي، وأثبتت `SORT_CHAIN`، وسلسلة خماسية بتكاليف وإبطالين، وثلاثة Triggers متزامنة، واستمرارية UID لعلاقة Equip أثناء نقل التحكم وتدمير Equip. مراجعة الرسائل العشرين ما زالت مستمرة.


---

## متابعة المرحلة 61 بعد CI #167 — SWAP وخروج الهدف أثناء السلسلة

**Commit الذي اجتاز التحقق:** `d09bae019280ee277565d3fea50bab0eef3d8eda`  
**إصلاح Adapter الأساسي:** `07959f08e63fa11963645960450db4f86b7f4ae6`  
**CI #180:** [Run 45301816546 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546)  
**PR #2:** Draft، مفتوح وغير مدمج.

### بوابات CI #180
| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60 مبارزة؛ P0=34، P1=26، تعادل=0؛ متوسط 12.7 دور |
| OCGCore Integration | 75/75 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| اختلافات حالة الملعب | 0 |
| UID checks عبر MOVE واضح | 7,112 |
| UID mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | Hard 80 فوزاً، Normal 20، تعادل 0 |
| Production build | نجاح |
| Card manifest | 3,208 معرف بطاقة فريد |
| OCGCore message matrix | 94 نوعاً؛ 20 تتطلب Handler review |

Fuzz أظهر 2,308 تفعيل روابط و2,267 جلسة سلسلة بدأت و2,259 `CHAIN_END`. الجلسات الثماني الباقية انتهت بفوز نهائي من Core؛ لا توجد جلسة غير نهائية معلقة.

### اختبار الهدف الذي يغادر الملعب
اختبار `a chained Compulsory Evacuation Device removes Book of Moon target before the Quick-Play effect resolves` يقود الطرفين عبر OCGCore الحقيقي:
- CL1 Pot of Greed، CL2 Book of Moon على Battle Ox، CL3 Compulsory Evacuation Device على Battle Ox نفسه.
- يثبت الاختبار ثلاثة روابط وحلها العكسي [3،2،1].
- يعود Battle Ox إلى يد مالكه قبل حل Book of Moon؛ لا يُطبّق تغيير الوضع على هدف غادر MZONE.
- يؤكد حالة اليد/الملعب والمقبرتين وعدم وجود ردود مرفوضة.
- CI #180 أعاد تشغيله ضمن Integration 75/75.

### SWAP: من خلل UID إلى إصلاح مثبت
أضيف اختبار `real OCGCore SWAP preserves equipped target UID through sequence exchange and later Equip destruction`. ينشئ الاختبار تأثير Lua للاختبار يستدعي `Duel.SwapSequence` على Blue-Eyes وBattle Ox داخل MZONE، مع Black Pendant مجهز على Blue-Eyes وMST لتدمير Equip لاحقاً.

مصدر الدلالة هو OCGCore المثبت `edo9300/ygopro-core` commit `1e3bcfd95560eea7bddd00ef79a13b247d9a6585`:
- `libduel.cpp`: `Duel.SwapSequence` يستدعي `field::swap_card`.
- `field.cpp`: تحفظ الدالة مواقع البطاقتين القديمة في `info1/info2` قبل تحديث `current.sequence`، ثم تكتب `MSG_SWAP` بهذه المواقع الأصلية.
- لذلك يجب على Adapter تبديل كائني البطاقة عندما يطابق Payload الإسقاط القديم. أما إذا كانت الحالة معكوسة بالفعل في الإسقاط، فلا يكرر التبديل.
- أبقينا إبطال UID عند غياب تعريف موثوق (بطاقات مخفية/رموز مكررة/مواقع غير متسقة).

قبل الإصلاح، كشف Runtime اختلاف UID عند التبديل. وبعد تصحيح ترتيب الفرعين في `applySwap` وتعديل اختباري Projection لحالتي ما قبل التبديل وما بعد انعكاسه مسبقاً:
- Integration في CI #180 نجح 75/75.
- Snapshot بعد SWAP يثبت الموضعين المتبادلين مع UID الأصلي لكل وحش.
- علاقة Equip ما زالت تشير إلى UID الخاص بـBlue-Eyes بعد التبديل.
- بعد تدمير Black Pendant، يبقى Blue-Eyes في موضعه وبـUID نفسه وتختفي علاقة Equip المنتهية.

### CPU والبيانات
- Hard: متوسط القرار 0.3325ms، p95=1.1332ms، 80 فوزاً/20 خسارة.
- Normal: متوسط القرار 0.2886ms، p95=1.1315ms، 20 فوزاً/80 خسارة.
- هذه عينة CI داخلية وليست مقارنة خارجية أو قياس Android.
- Artifact التغطية: [ID 14879591227](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546/artifacts/14879591227)، الحجم 282,129 bytes.
- ظهر تحذير Vite بشأن JSON import بلا import attributes وتحذير chunks أكبر من 500KB؛ البناء مكتمل بنجاح.

### ما لم يغلق بعد
1. تصنيف الأنواع السبعة عشر التي تتطلب مراجعة في Matrix الحالية، مع فصلها عن القوائم التاريخية 23/21 في بدايات تقرير الرسائل.
2. توسيع إثبات ترتيب روابط Triggers عند مزج الإجباري والاختياري، دون تكرار اختبار الاجتماع الحالي (2 اختياري + 1 إجباري).
3. المزيد من سلاسل Quick Effects والتكاليف والإبطال المتعدد والأهداف التي تتغير قبل الحل.
4. Prompts `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` و`MISSED_EFFECT` تحتاج أدلة Runtime مناسبة.
5. Android وAPK وOffline ما زالت مؤجلة؛ لا توجد قياسات جهاز حقيقي.

**الحكم:** اختبارات السلسلة الخماسية وTrigger concurrency وSORT_CHAIN وخروج الهدف وEquip/Target/UID عبر SWAP مثبتة الآن في OCGCore/WASM/Lua Runtime تحت CI #180. لا يعني ذلك اكتمال المرحلة 61 بجميع جوانبها أو إغلاق قائمة مراجعة الرسائل السبعة عشر.


---

## متابعة المرحلة 61 — نجاح علامات Summon وتصنيف Matrix CI #190

**Commit الكود:** `a58ffbcbf302a97809de5b82b32e66ac28a7478d`  
**CI #190:** [45386219976 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976)  
**Artifact:** [14916276923](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976/artifacts/14916276923) — 282,060 bytes.

### بوابات CI #190
| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 78/78 |
| Fuzz duels | 100/100 مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected | 0 / 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

الجلسات الثماني التي لم يظهر لها `CHAIN_END` انتهت جميعها بفوز نهائي من Core؛ لا توجد جلسة غير نهائية معلقة.

### اكتشاف وتصحيح دلالة Summon markers
في مصدر Core المثبت `edo9300/ygopro-core` commit `1e3bcfd95560eea7bddd00ef79a13b247d9a6585`:
- `operations.cpp:2239`: يصدر `MSG_SUMMONING` قبل انتهاء نافذة إبطال الاستدعاء.
- `operations.cpp:2309`: يصدر `MSG_SUMMONED` بعد نجاح Normal Summon.
- `operations.cpp:2373/2408`: `FLIPSUMMONING` يسبق `FLIPSUMMONED`.
- Special Summon له ثلاثة مسارات مصدرية تصدر `SPSUMMONING` ثم `SPSUMMONED` عند النجاح (الأسطر 3143/3223، 3360/3454، 3625/3722).

كان Adapter يعامل رسالة المحاولة كنجاح، فيسجل استدعاءً ناجحاً حتى لو أبطله الخصم. أصلحنا ذلك دون تغيير Core أو قواعده:
- الاحتفاظ بالمحاولات في `pendingSummons`.
- إصدار UI event وسجل نجاح فقط عند `SUMMONED` أو `SPSUMMONED` أو `FLIPSUMMONED`.
- إلغاء المحاولة المعلقة عند خروج البطاقة من MZONE أو إزالتها؛ وإلغاء Flip pending إذا عادت البطاقة مقلوبة.
- إبقاء `summonAttempts` منفصلاً عن أحداث النجاح كي لا تتكرر/تُسقط نوافذ CPU chain بعد محاولة ملغاة.

اختبارا Runtime جديدان يثبتان:
1. Solemn Judgment يلغي Normal Summon لـBattle Ox: تظهر `SUMMONING` ولا تظهر `SUMMONED`، لا يصل UI حدث `summon` ولا سجل نجاح، وتصل البطاقة إلى Graveyard.
2. Normal Summon ناجح: يصدر Core `SUMMONED` ويصل UI حدث نجاح واحد فقط بعده.

CI #190: Unit 834/834 وIntegration 78/78، بما فيها الاختباران.

### تصنيف Matrix الحالية
- انخفض `review_required` من 20 في CI #180 إلى **17** في CI #190 لأن `SUMMONED` و`SPSUMMONED` و`FLIPSUMMONED` أصبحت لها معالجة Adapter صريحة.
- الـ17 الحالية ليست 17 Bug. يوجد 10 أنواع لها Writer في مصدر Core المثبت، و7 لم يُعثر لها على Writer في الملفات المصدرية التي تمت مراجعتها. راجع جدول كل رسالة ومصدرها وحدود الحكم في `OCG_MESSAGE_AUDIT_AR.md`.
- لا تضع handler للأنواع التي لا يرسلها Core، ولا تعرض بيانات رسائل ذات خصوصية دون اختبار payload واللاعب المستهدف.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` أصبح لهما Runtime tests حقيقية؛ بقي `MISSED_EFFECT` بحاجة إلى سيناريو توقيت فعلي.

### CPU
- Hard: 80/100 فوزاً، متوسط القرار 0.3198ms، p95=1.1203ms، p99=1.16ms.
- Normal: 20/100 فوزاً، متوسط القرار 0.2762ms، p95=1.1194ms، p99=1.1615ms.
- لا تستنتج عمقاً استراتيجياً إضافياً؛ Hard وNormal يشتركان في one-ply heuristic، والفارق الحالي هو إزالة الضوضاء العشوائية في Normal. هذه ليست مقارنة خارجية أو قياس Android.

**الحكم:** اختبارا نجاح/إبطال Summon markers وإصلاح Adapter مثبتة الآن في Runtime حقيقي تحت CI #190. لا تزال 17 رسالة تحتاج تصنيفاً نهائياً، ولا يعني ذلك وجود 17 خللاً.


---

## متابعة المرحلة 61 — إثبات Payload رسائل CHAINED وHAND_RES ومطابقة إصدار WASM

**Commit الاختبارات:** `3be81139b41d5b80d5607d6006f0dc16966de0dd`  
**CI #195:** [45389205923 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45389205923)  
**Artifact:** [14917267936](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45389205923/artifacts/14917267936) — 282,099 bytes.

### بوابات CI #195

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 78/78 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Fuzz Guard surrender | 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

بدأت 2,267 جلسة سلسلة؛ أصدرت 2,259 منها `CHAIN_END`. الجلسات الثماني الأخرى انتهت جميعها بـ`WIN` نهائي من Core، وصفر جلسات غير نهائية بقيت مفتوحة.

### CHAINED — Payload وعدد الرابط

في Core المطابق لحزمة WASM، `processor.cpp` يكتب `uint8_t chain_count` في `MSG_CHAINED` بعد `MSG_CHAINING`. أضيفت assertions في اختبار السلسلة ذات الخمس روابط:
- عدد رسائل `CHAINED` يساوي خمسة.
- كل `CHAINED.chain_size` يطابق قيمة `CHAINING.chain_size` المقابلة وبالترتيب نفسه.

هذا يثبت Payload والترتيب على Runtime حقيقي، ولا يستلزم state handler مستقلاً لأن الرسالة Marker لتأكيد الرابط المقبول.

### HAND_RES — جولات RPS المتكررة وخصوصية النتيجة

Core يكتب اختيارَي اللاعبين في byte واحد: `hand0 + (hand1 << 2)`. Parser الحزمة يفكهما إلى tuple من قيمتي `OcgRPS`. عند التعادل مع خيار التكرار، يصدر Core `HAND_RES` ثم يعيد Prompt للاعبين؛ لذلك قد تظهر عدة رسائل نتيجة داخل مبارزة واحدة.

اختبار Transmission Gear/Lua/WASM أصبح يتحقق من:
- وجود نتيجة واحدة على الأقل.
- وجود Promptين من نوع `ROCK_PAPER_SCISSORS` لكل نتيجة `HAND_RES` (اختيار لكل لاعب).
- أن كل نتيجة تحمل اختيارين، وكل قيمة ضمن 1–3.
- أن آخر `HAND_RES` يأتي بعد آخر Prompt RPS.

الفشل السابق كان في افتراض الاختبار أن هناك نتيجة واحدة فقط، واستخدام مجال قيم يبدأ من صفر؛ لم يكن خللاً في Core. بعد تصحيح assertion، نجح الاختبار في CI #195.

### تثبيت مصدر Core الذي بنيت منه الحزمة

- Lockfile: `ocgcore-wasm@0.1.6`.
- Wrapper repository commit: `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Gitlink `cpp/ygo` داخل شجرة هذا الإصدار: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- المرجع `1e3bcfd95560eea7bddd00ef79a13b247d9a6585` الذي استُخدم في مراجعة سابقة متقدم بخمسة Commits عن Gitlink المعبأ. مقارنة الـCommits لا تظهر تغييراً في Writers الرسائل محل هذا التدقيق؛ وتم التحقق مباشرة من مواضع الكتابة في Gitlink الدقيق.

بهذا أصبح تدقيق Writer inventory مرتبطاً بإصدار Core الموجود داخل WASM، بدلاً من افتراض أن فرع Core الأحدث هو نفسه المصدر المعبأ.

### تصحيح CI #193

CI #193 فشل في اختبارين بسبب assertions:
1. `HAND_RES`: افتراض نتيجة واحدة فقط وقيم 0–2، بينما Core يكرر جولات التعادل ويستخدم قيم 1–3.
2. `CHAINED`: assertion في اختبار خمس روابط كان يشير إلى متغير عُرّف بالخطأ في نطاق اختبار الأربع روابط.

تم تصحيح الاختبارات دون حذف assertions أو تخفيف بوابات القواعد. CI #195 أعاد Unit وSelf-check وIntegration وFuzz وCPU وBuild وManifest وMatrix بنجاح.

### ما بقي

- `CARD_SELECTED`: اختبار Payload والخصوصية، خصوصاً الفرق بين Marker تحديد بطاقة ومواقع البطاقات المكشوفة.
- `PLAYER_HINT`: اختبار اللاعب المستهدف ونوع الإضافة/الإزالة وdescription.
- `RANDOM_SELECTED`: اختبار نطاق اللاعب وعدم تسريب مواقع/هوية بطاقات مخفية.
- `MATCH_KILL`: البحث عن سيناريو بطاقة/حالة Runtime يمكنها إنتاج الرسالة فعلياً.
- الاستمرار في Trigger permutations والسلاسل المتقاطعة، ثم سيناريو `MISSED_EFFECT` حيّ.

**الحكم:** CI #195 يثبت أن assertions الجديدة متوافقة مع دلالات Core الفعلية. تم إغلاق فحص Payload لـ`CHAINED` و`HAND_RES`، كما تم تثبيت مرجع Core المطابق لحزمة WASM. لا تزال قائمة Matrix الساكنة 17 نوعاً للمراجعة؛ هذا العدد ليس عدد Bugs.


---

## متابعة المرحلة 61 — CARD_SELECTED من Lua Runtime والتحقق من خصوصية البطاقة المخفية

**Commit الاختبار:** 771c0b1a5640c4887019fbd494be994dd0a03c52  
**CI #203:** [45391384635 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45391384635)  
**Artifact:** [14919196327](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45391384635/artifacts/14919196327) — 282,078 bytes.

### بوابات CI #203

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 79/79 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Fuzz Guard surrender | 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو المثبت

أضيف اختبار Runtime جديد يبدّل سكربت Battle Ox داخل Fixture Lua ليضيف Ignition Effect يستدعي:

- Duel.GetFieldCard للحصول على بطاقة Set لدى الخصم.
- Group.FromCards لتجميع بطاقة Battle Ox المكشوفة مع بطاقة Spell/Trap المقلوبة.
- Duel.HintSelection لإجبار Core الحقيقي على إصدار CARD_SELECTED.

يثبت الاختبار أن:
1. Core/WASM أصدر رسالة CARD_SELECTED فعلية واحدة من استدعاء Lua.
2. Parser أعاد موقعَي البطاقتين: MZONE للاعب 0 وSZONE للاعب 1، مع الموضع المقلوب للبطاقة المخفية.
3. Payload لا يحتوي code أو Passcode؛ لذلك لا يكشف هوية البطاقة Set.
4. الرسالة ظهرت أثناء حل رابط السلسلة، بعد CHAINED وقبل CHAIN_SOLVED.
5. لم يرفض Core أي رد.

### حدود الإثبات

للرسالة Writer آخر في processor.cpp:2031 عند اختيار هدف الهجوم، حيث يرسل موقع المهاجم قبل Prompt اختيار هدف من اللاعب المدافع. هذا المسار لم يُختبر بعد؛ لذلك لا نصنف كل استخدامات CARD_SELECTED مكتملة. كذلك لا نضيف Adapter state handler لمجرد وجود Marker؛ نحتاج أولاً تحديد أثر العرض المطلوب.

**الحكم:** فحص Payload والخصوصية لمسار Lua Duel.HintSelection مثبت في Runtime تحت CI #203. يبقى مسار Processor/Patrician واختيار هدف الهجوم مفتوحاً، وكذلك PLAYER_HINT وRANDOM_SELECTED وMATCH_KILL.


---

## متابعة المرحلة 61 — RANDOM_SELECTED من Group.RandomSelect في Runtime

**Commit الاختبار:** 54353a6f8f5ef7670666cb357fd867dfe60c7d26  
**CI #209:** [45392483785 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45392483785)  
**Artifact:** [14918938144](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45392483785/artifacts/14918938144) — 282,111 bytes.

### بوابات CI #209

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 80/80 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Fuzz Guard surrender | 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو المثبت

Fixture Lua على Battle Ox يستدعي Group.RandomSelect على مجموعة تحتوي بطاقتي Spell/Trap مقلوبتين لدى الخصم، ويطلب اختياراً عشوائياً واحداً مع recipient=1.

يثبت الاختبار:
1. Core الحقيقي يصدر RANDOM_SELECTED مرة واحدة.
2. حقل player يساوي 1، كما أُرسل إلى Group.RandomSelect.
3. payload يحتوي موقعاً واحداً من SZONE، sequence إما 0 أو 1، مع position=FACEDOWN_DEFENSE.
4. payload لا يحتوي code/Passcode؛ هوية البطاقة المقلوبة لا تظهر في الرسالة.
5. الرسالة تقع أثناء حل رابط السلسلة، بعد CHAINED وقبل CHAIN_SOLVED، ولا يرفض Core أي رد.

### حدود الإثبات

اختبار Runtime يثبت recipient field وبيانات الموقع، لكنه لا يثبت أن واجهة المنتج الحالية تخفي الرسالة عن اللاعب غير المستهدف؛ لا يوجد Adapter handler جديد لهذه الرسالة. إذا أُضيف عرض UI لاحقاً، يجب أن يقيّد الرؤية وفق player ولا يحول مواقع البطاقات المخفية إلى أسماء/Passcodes.

**الحكم:** Payload وrecipient semantics لـRANDOM_SELECTED مثبتان على Core/WASM الحقيقي في CI #209. ما زال PLAYER_HINT وMATCH_KILL ومسار Processor الثاني لـCARD_SELECTED مفتوحاً.


---

## متابعة المرحلة 61 — ترتيب Trigger Effects المتزامنة بين اللاعبين (SEGOC)

**Commit الاختبار:** ca5555bec96a10c445efdf2f4e4450da588b3345  
**CI #223:** [45395451468 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45395451468)  
**Artifact:** [14921590220](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45395451468/artifacts/14921590220) — 282,116 bytes.

### بوابات CI #223

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 81/81 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Fuzz Guard surrender | 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو

اختبار Runtime واحد يشغّل Core الحقيقي مع Raigeki، وثمانية Trigger Effects مخصصة على وحوش حقيقية من الطرفين:
- اللاعب صاحب الدور: Sangan وWitch of the Black Forest (إجباريان)، Mystic Tomato وGiant Rat (اختياريان).
- الخصم: Dandylion وShining Angel (إجباريان)، Mother Grizzly وUFO Turtle (اختياريان).

تُدمّر الوحوش الثمانية بتأثير Raigeki، وتصدر آثارها Trigger Effects عبر EVENT_TO_GRAVE. كل سكربت Lua يرسل Hint مميزاً، بينما يلتقط الاختبار رسائل CHAINING وCHAINED وCHAIN_SOLVED وCHAIN_END ونوافذ SELECT_CHAIN.

### ما يثبته الاختبار

1. ترتيب Core: إجباري لاعب الدور، ثم إجباري الخصم، ثم اختياري لاعب الدور، ثم اختياري الخصم.
2. ترتيب الروابط الفعلي يطابق ترتيب SEGOC المتوقع عبر اللاعبين الثمانية.
3. يحتفظ كل رابط بـtriggering_controller الصحيح: [0,0,1,1,0,0,1,1].
4. اللاعب يختار أول رابط عند وجود عدة Mandatory Effects؛ الرابط الإجباري الأخير في الفئة يُضاف تلقائياً عندما لا يبقى إلا اختيار واحد. لا يطلب Core اختياراً زائداً غير لازم.
5. الروابط الاختيارية تتطلب اختياراً صريحاً، ويُختبر ترتيبها لكل لاعب.
6. Raigeki وسلسلة Trigger Effects يغلقان جلستَي Chain منفصلتين؛ CHAINED.chain_size يظل متوافقاً مع CHAINING، وCHAIN_SOLVED يعكس الترتيب الصحيح.
7. يعالج Harness Prompt SELECT_PLACE باختيار مواقع قانونية من field mask، ويختار تفعيل Raigeki عبر SelectIdleCMDAction.SELECT_ACTIVATE بدلاً من مطابقة نص UI مترجم.

### الحكم

أُثبت ترتيب Mandatory/Optional Trigger Effects المتزامنة عبر الطرفين على Runtime حقيقي. لا يُعد هذا إثباتاً لكل تفاعلات التوقيت الممكنة؛ تبقى permutations إضافية لتأثيرات ذات شروط/تكاليف/Quick Effects مختلفة، لكنها تغلق فجوة ترتيب SEGOC الأساسية التي كانت في NEXT_STEPS.


---

## متابعة المرحلة 61 — PLAYER_HINT Runtime ADD/REMOVE ونطاق اللاعبين

**Commit الاختبار:** 3cdd9fd79aa7bf024e1a442f34fbff1f066e3769  
**CI #225:** [45396072454 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396072454)  
**Artifact:** [14920373421](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45396072454/artifacts/14920373421) — 282,138 bytes.

### بوابات CI #225

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 82/82 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Fuzz Guard surrender | 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو المثبت

Fixture Lua على Battle Ox يفعّل Ignition Effect، ثم يسجل Field Effect عبر Duel.RegisterEffect مع:
- EFFECT_FLAG_FIELD_ONLY + EFFECT_FLAG_PLAYER_TARGET + EFFECT_FLAG_CLIENT_HINT.
- TargetRange(1,1) لاستهداف كلا اللاعبين.
- Description بقيمة 64-bit مقدارها 91001.
- Reset(RESET_CHAIN) لإزالة الأثر بعد انتهاء السلسلة.

### النتائج المثبتة

1. Core أصدر أربع رسائل PLAYER_HINT فعلية.
2. رسالتا ADD: player 0 ثم player 1، وكلتاهما تحملان الوصف 91001n.
3. رسالتا REMOVE: player 0 ثم player 1، مع نفس الوصف 64-bit.
4. الرسائل تحمل قيم PHINT_DESC_ADD=6 وPHINT_DESC_REMOVE=7 كما يفكها Parser.
5. رسائل ADD تقع أثناء حل الرابط، قبل CHAIN_SOLVED.
6. لا توجد ردود مرفوضة.

**الحكم:** Payload، نطاق اللاعب، ADD/REMOVE، الوصف 64-bit، والترتيب مثبتة في Runtime. لا يحتاج هذا النوع إلى UI handler جديد لمجرد أن الرسالة موجودة؛ المطلوب لاحقاً فقط قرار عرض واضح إذا احتاج المنتج إظهار وصف اللاعب.


---

## متابعة المرحلة 61 — MATCH_KILL عند الضرر المباشر القاتل

**Commit الاختبار:** 8f5724ff957ce7870a2a4171a5642a465def5c8f  
**CI #232:** [45397373589 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589)  
**Artifact:** [14921073463](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589/artifacts/14921073463) — 282,129 bytes.

### بوابات CI #232

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 83/83 |
| Fuzz | 100/100 مبارزة مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Fuzz Guard surrender | 0 |
| CPU benchmark | Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو المثبت

- Fixture Lua يضيف EFFECT_MATCH_KILL إلى Blue-Eyes White Dragon.
- يبدأ كل لاعب عند 1000 LP، وتُقاد الأدوار حتى دور اللاعب الأول الثاني لتجنب الاعتماد على هجوم غير قانوني في أول دور.
- Blue-Eyes يعلن هجوماً مباشراً على اللاعب الذي بقي دون وحوش.
- الضرر المباشر يخفض LP إلى الصفر أو أقل.

### Assertions

1. Core يصدر MATCH_KILL مرة واحدة فقط.
2. الرسالة تحمل Passcode المهاجم الصحيح.
3. DAMAGE يثبت أن الضرر المباشر قاتل.
4. ترتيب الرسائل: DAMAGE ثم MATCH_KILL ثم WIN.
5. اللاعب المهاجم هو الفائز، ولا توجد ردود مرفوضة.

**الحكم:** Writer في operations.cpp:609 وسياق تفعيله أصبحا مثبتين على Runtime الحقيقي. هذا يغلق فجوة MATCH_KILL؛ لا يثبت وحده أن واجهة اللعبة تحتاج عرضاً خاصاً لهذه الرسالة، ولا يضيف Adapter handler بلا متطلب منتج.

---

## متابعة المرحلة 61 — CARD_SELECTED في مسار Attack Processor

**Commit الاختبار:** `1c5905d30727cb13280b3dfab6e949071ca4b96e`  
**CI #237:** [45399486148 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148)  
**Artifact:** [14923136569](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148/artifacts/14923136569) — 282,157 bytes.

### بوابات CI #237

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 84/84 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| Field state mismatches | 0 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 زوجاً صالحاً؛ Hard 80 wins / Normal 20 wins |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو المثبت

- أضيف اختبار `CARD_SELECTED from the attack Processor identifies the attacker before the opponent chooses a target` إلى `tests/integration/ocgcore-runtime-gaps.test.ts`.
- يستخدم الاختبار Battle Ox كـfixture ويسجل عليه `EFFECT_PATRICIAN_OF_DARKNESS` عبر Lua للوصول إلى فرع اختيار هدف الهجوم في Processor المثبت.
- يعلن اللاعب 0 هجوماً، ويصدر Core رسالة `CARD_SELECTED` واحدة تحتوي موقع المهاجم في MZONE، ثم يطلب من اللاعب 1 اختيار هدفه عبر `SELECT_CARD`.
- يختار الاختبار Gene-Warped Warwolf من هدفين قانونيين؛ يقبل Core الاستجابة دون Retry.

### Assertions وحدود الإثبات

1. رسالة `CARD_SELECTED` تأتي قبل Prompt `SELECT_CARD`.
2. Payload يحدد المهاجم فقط: controller=0، MZONE، sequence=0، Face-up Attack.
3. الـParser لا يضيف Passcode إلى مواقع الرسالة؛ لا يوجد كشف لهوية بطاقة مخفية.
4. اختيار المدافع يحتوي الهدفين القانونيين، ويُقبل الرد من Core.
5. هذا الاختبار يصل إلى فرع Processor الحقيقي، لكنه يستخدم Lua fixture للتأثير ولا يختبر سكربت بطاقة Patrician of Darkness الإنتاجي بالكامل.
6. الرسالة لا تغير حالة الملعب؛ لذلك لا يضيف الاختبار Adapter state أو Snapshot mutation. التمييز البصري المؤقت خيار UI منفصل ولم يُنفذ هنا.

**الحكم:** اكتمل إثبات مساري `CARD_SELECTED`: Lua `Duel.HintSelection` في CI #203، ومسار Attack Processor في CI #237. يُصنف كإشارة Runtime عابرة location-only؛ لا يوجد دليل على خلل دائم في Projection أو UID. تبقى أي إضافة لوميض/تمييز مؤقت قرار واجهة، لا إصلاحاً لحالة المحرك.

---

## متابعة المرحلة 61 — توسيع SEGOC والتداخل مع Quick Effect

### CI #239 — اللاعب الثاني هو turn-player

**Commit:** `43feff85416ccb0c1ba443d698dae6462fb79438`  
**CI:** [45401116422 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45401116422)  
**Integration:** 85/85، 0 فشل. **Artifact:** 14924600418.

- يبدأ P0 ثم ينهي الدور؛ P1 يتلقى `NEW_TURN` ويستخدم Dark Hole لتفعيل ثمانية Triggers متزامنة من اللاعبين.
- يثبت الاختبار أن ترتيب الفئات انعكس إلى P1 mandatory ثم P0 mandatory ثم P1 optional ثم P0 optional.
- `triggering_controller` للروابط الثمانية: `[1,1,0,0,1,1,0,0]`؛ وتطابق CHAINING/CHAINED/CHAIN_SOLVED محفوظة.
- هذا اختبار عكسي مكمل لثمانية Triggers في CI #223، لا إعادة له.

### CI #241 — Quick Effect بكلفة LP يبطل Trigger Effect

**Commit:** `31cb29ddb9e008e69c514feb1bbad0c471ca5adb`  
**CI:** [45402319458 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458)  
**Artifact:** [14924656732](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458/artifacts/14924656732) — 282,121 bytes.

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 86/86 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 أزواج صالحة؛ Hard 80-20، Normal 20-80 |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

#### مسار Runtime

1. P0 ينهي الدور؛ P1 يفعّل Raigeki.
2. Sangan لدى P0 ينتقل إلى المقبرة ويصدر Trigger Effect.
3. Battle Ox لدى P1 يفعّل Quick Effect رداً على Trigger.
4. Quick Effect يدفع 1000 LP ثم ينفذ `Duel.NegateActivation(ev)`.
5. Core يقبل الردود ويصدر `CHAIN_NEGATED` لرابط Sangan؛ عملية Trigger لا ترسل Hint الفريد الذي كان سيصدر عند حلها.

#### Assertions وحدود الإثبات

- ترتيب الروابط: `Raigeki → Sangan → Battle Ox`، و`triggering_controller=[1,0,1]`.
- CHAINED aligns with CHAINING؛ حل الروابط `[1,2,1]` عبر سلسلتين؛ `CHAIN_NEGATED` للرابط ذي `chain_size=1` داخل سلسلة Trigger.
- `PAY_LPCOST`: player 1 دفع 1000 LP؛ Sangan في Graveyard وBattle Ox يبقى في MZONE؛ لا Retry.
- يستخدم الاختبار Lua fixtures لآثاري Sangan وBattle Ox. يثبت تفاعل Core الحقيقي وChain/Costs/Negation، لكنه لا يدعي التحقق من النص الإنتاجي لتأثير بطاقة بعينها.
- فشل CI #240 السابق كان Assertion في Harness افترض أن Quick Effect لن يظهر مرة أخرى في نافذة اختيار اختيارية لاحقة. CI #241 يمرر النوافذ الاختيارية التالية، مع Assertion أن رابط Quick Effect قُبل مرة واحدة بالضبط؛ لم تُخفف Assertions.

**النتيجة:** أصبحت صورة SEGOC المعكوسة والتداخل الأساسي بين Trigger وQuick Effect بكلفة وإبطال مثبتة Runtime. الأولوية التالية هي تعدد Trigger links في السلسلة الثانية، وتغيير/إزالة الهدف بين الاختيار والحل، وفحص Projection/UID بعد كل انتقال، دون إعادة اختبارات CI #223 أو #239 أو #241.

---

## متابعة المرحلة 61 — Trigger chain متعددة الروابط وSnapshot checkpoints

**Commit:** `f5190ff2dd9da611f0f62a26ff68be74e5d66786`  
**CI #246:** [45406960891 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406960891)  
**Artifact:** [14926890890](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45406960891/artifacts/14926890890) — 282,111 bytes.

### بوابات التحقق

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 86/86 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 زوجاً صالحاً؛ Hard 80-20، Normal 20-80 |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو

1. P0 ينهي دوره؛ P1 يفعّل Raigeki.
2. Raigeki يرسل Sangan وWitch of the Black Forest من ميدان P0 إلى Graveyard، فيطلقان Triggerين إجباريين متزامنين.
3. Prompt ترتيب Trigger يختار Sangan أولاً ثم يضاف Witch كرابط ثانٍ.
4. Battle Ox لدى P1 يفعّل Quick Effect مقيداً بالاستجابة إلى Witch تحديداً؛ يدفع 1000 LP ثم ينفذ `Duel.NegateActivation(ev)`.
5. يثبت Core أن `CHAIN_NEGATED` يخص Witch link 2، بينما يحل Sangan بصورة طبيعية.

### Assertions وSnapshots

- ترتيب الروابط `Raigeki → Sangan → Witch of the Black Forest → Battle Ox` و`triggering_controller=[1,0,0,1]`.
- `CHAIN_SOLVED=[1,3,2,1]`؛ `CHAIN_NEGATED=[2]`؛ `PAY_LPCOST` للاعب 1 بمقدار 1000.
- Hint Sangan موجود؛ Hint Witch غائب؛ البطاقتان في Graveyard وBattle Ox في MZONE.
- Query snapshot تسجل عند كل `session.advance()`؛ في كل نقطة يجب أن تكون كل Trigger card موجودة في واحدة فقط من MZONE/Graveyard، وبعد `CHAIN_END` الأول تكونان في Graveyard، ويبقى Battle Ox على ميدانه.
- هذا الاختبار يستخدم Lua fixtures للآثار، ويثبت المحرك والـwire/runtime behavior لا سكربتات البطاقات الإنتاجية.

### ما كان مثبتاً سابقاً ولا يعاد

- `CHAIN_DISABLED` مقابل `CHAIN_NEGATED`: اختبار Skill Drain مقابل Card Trooper، واختبار Solemn Judgment مقابل Pot of Greed في `tests/integration/ocgcore.test.ts`.
- خروج الهدف قبل الحل: Book of Moon + Compulsory Evacuation Device يختاران Battle Ox نفسه، ثم يعيده Compulsory إلى اليد قبل حل Book؛ الاختبار في `ocgcore-runtime-gaps.test.ts`.

**الحكم:** اكتمل إثبات Trigger chain متعددة الروابط مع Quick Effect بكلفة وإبطال رابط محدد، وأضيفت Snapshot checkpoints عند كل حد خارجي للمحرك. الأولوية التالية هي إضافة Snapshot checkpoints إلى اختبار Book/Compulsory بين MOVE وCHAIN_SOLVED، ثم تركيب Triggers من كلا اللاعبين ضمن نفس سلسلة Quick Effect، دون إعادة SEGOC CI #223/#239 أو Cross-chain CI #241/#246.

---

## متابعة المرحلة 61 — Trigger عابر للاعبين وSnapshot هدف مغادر

### CI #249 — Query Snapshot عند خروج الهدف قبل حل Book

**Commit:** `3e329897ea332e735de36258600abe63b73e0059`  
**CI:** [45408295265 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45408295265)  
**Integration:** 86/86.

- أضيف Query Snapshot عند كل `session.advance()` لاختبار Book of Moon + Compulsory Evacuation Device.
- الرسائل تثبت `MOVE` إلى اليد قبل `CHAIN_SOLVED` لرابط Book size 2.
- Core يضع MOVE وCHAIN_SOLVED في نفس الدفعة الخارجية؛ لا يمكن أخذ Snapshot بينهما عبر API. الاختبار يثبت أول Snapshot متاح عند/بعد MOVE، وتظهر فيه البطاقة في Hand وخارج MZONE، مع إثبات أنها لا تختفي أو تتكرر بين MZONE/Hand عند كل حد advance.
- CI #248 فشل مع توقع Snapshot وسيطة قبل حل Book؛ هذا الحد غير متاح في API. تم ضبط الاختبار ليحافظ على wire-order Assertion ويأخذ Snapshot عند أول حد خارجي متاح؛ CI #249 نجح.

### CI #251 — Trigger من كل لاعب مع Quick Effect يرد على Trigger الخصم

**Commit:** `52490fb0e42bec9d8afc6cf6f265540d56f2fd16`  
**CI:** [45409429623 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623)  
**Artifact:** [14927137175](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45409429623/artifacts/14927137175) — 282,136 bytes.

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 87/87 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 أزواج صالحة؛ Hard 80-20، Normal 20-80 |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

#### سيناريو Core

1. P0 ينهي الدور؛ P1 صاحب الدور يفعّل Dark Hole.
2. Sangan لدى P0 وWitch of the Black Forest لدى P1 ينتقلان إلى Graveyard ويطلق كل منهما Mandatory Trigger. Battle Ox لدى P1 يحمل حماية من Dark Hole وQuick Effect.
3. لأن لدى كل متحكم Trigger إجباري واحد فقط، Core يضيفهما تلقائياً دون sort prompt؛ ترتيب `CHAINING` هو Witch (turn player) ثم Sangan (opponent).
4. Battle Ox يفعّل Quick Effect رداً على Sangan تحديداً، يدفع 1000 LP، وينفذ `Duel.NegateActivation(ev)`.

#### Assertions وحدود الإثبات

- ترتيب الروابط `Dark Hole → Witch → Sangan → Battle Ox`، و`triggering_controller=[1,1,0,1]`.
- `CHAIN_SOLVED=[1,3,2,1]`؛ `CHAIN_NEGATED=[2]`؛ `PAY_LPCOST` للاعب 1 بمقدار 1000.
- Witch Hint موجود وSangan Hint غائب؛ Sangan في P0 Graveyard، Witch في P1 Graveyard، Battle Ox يبقى في P1 MZONE.
- Query snapshot عند كل `advance()`، مع cardinality assertions لموضع Trigger cards وعدم اختفاء Battle Ox.
- الاختبار يستخدم Lua fixtures للآثار، فيثبت Core/Chain/Cost/Negation، ولا يدعي تغطية النص الإنتاجي لتأثيرات البطاقات.
- CI #250 فشل في harness فقط لأن الاختبار توقع sort prompts غير موجودة عندما يكون لدى كل لاعب Mandatory trigger منفرد. CI #251 صحح التوقع إلى auto-chain، وأثبت الترتيب من رسائل `CHAINING` و`triggering_controller` مع إبقاء Assertions الخاصة بالسلوك.

**الحكم:** أضيفت تغطية حقيقية لتداخل Trigger controllers في السلسلة نفسها وQuick Effect يستهدف Trigger الخصم، وأضيفت snapshots عند حدود Core المتاحة لاختبار الهدف المغادر. التالي هو توسيع الحالة إلى أكثر من Trigger لكل متحكم، أو أكثر من Quick response window وتكاليف متتابعة (Discard + LP)، من دون إعادة SEGOC أو trigger/quick الحالات المثبتة في CI #239/#246/#251.

---

## متابعة المرحلة 61 — مجموعتا Mandatory Triggers عابرتان للاعبين

**Commit:** `a82110f5eb844912c1f6f2d203690ddd7826f1b8`  
**CI #253:** [45411504528 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528)  
**Artifact:** [14927843098](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45411504528/artifacts/14927843098) — 282,133 bytes.

### بوابات التحقق

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 88/88 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 أزواج صالحة؛ Hard 80-20، Normal 20-80 |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو

1. P0 ينهي الدور؛ P1 صاحب الدور يفعّل Dark Hole.
2. P1 لديه Witch of the Black Forest وUFO Turtle؛ P0 لديه Shining Angel وSangan؛ وBattle Ox على ميدان P1 محمي من Dark Hole.
3. Core يطلب ترتيب المجموعة الإلزامية لصاحب الدور P1 أولاً ثم المجموعة الإلزامية للخصم P0. يختار الاختبار Witch ثم Shining Angel؛ وتضاف UFO Turtle وSangan بعدهما.
4. Battle Ox يفعّل Quick Effect رداً على Sangan، يدفع 1000 LP، وينفذ `Duel.NegateActivation(ev)`.

### Assertions

- الروابط: `Dark Hole → Witch → UFO Turtle → Shining Angel → Sangan → Battle Ox`؛ `triggering_controller=[1,1,1,0,0,1]`.
- `CHAIN_SOLVED=[1,5,4,3,2,1]`؛ `CHAIN_NEGATED=[4]`؛ `PAY_LPCOST` للاعب 1 بقيمة 1000.
- Hints Witch/UFO Turtle/Shining Angel موجودة، وHint Sangan غائب؛ البطاقات في مقابر متحكميها، Battle Ox يبقى MZONE.
- Query snapshots عند كل `advance()`؛ كل Trigger card موجودة في MZONE أو Graveyard بالضبط، وBattle Ox يبقى على الميدان.
- الاختبار يستخدم Lua fixtures؛ يثبت Runtime behavior وSEGOC sort prompts والـQuick response ولا يدعي التحقق من نصوص البطاقات الإنتاجية.

**الحكم:** أصبحت لدينا صورة عابرة للاعبين مع Triggerين Mandatory لكل متحكم وترتيب داخلي لكل مجموعة، ثم Quick Effect يبطل Trigger الخصم الأخير. التالي توسيع Quick responses إلى أكثر من رد وتكاليف متتابعة (Discard + LP)، أو مزج Mandatory/Optional Trigger windows، دون إعادة اختبارات CI #239/#251/#253.

---

## متابعة المرحلة 61 — Quick Effect بكلفة Discard ثم LP

**Commit:** `6a33ae50976b8c40ce2674be18f329d7f18ed3d7`  
**CI #256:** [45413514864 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864)  
**Artifact:** [14931870360](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45413514864/artifacts/14931870360) — 282,107 bytes.

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 89/89 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 أزواج صالحة؛ Hard 80-20، Normal 20-80 |
| Production build | نجاح |
| Card manifest | 3,208 معرفاً فريداً |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### السيناريو والتسلسل

1. يستخدم الاختبار ترتيب Trigger المجموعتين من CI #253: P1 Witch/UFO Turtle ثم P0 Shining Angel/Sangan.
2. Quick Effect لـBattle Ox يستهدف Sangan، ويستدعي `Duel.DiscardHand` لإرسال Blue-Eyes من يد P1 إلى Graveyard ككلفة.
3. بعد قبول Discard، يدفع التأثير 1000 LP بواسطة `Duel.PayLPCost`، ثم ينفذ `Duel.NegateActivation(ev)`.

### Assertions

- Prompt `SELECT_CARD` للكلفة يظهر للاعب 1، ويختار Blue-Eyes White Dragon.
- `MOVE` الخاص بـBlue-Eyes إلى Graveyard يسبق `PAY_LPCOST` للاعب 1 بمقدار 1000.
- نسخة Blue-Eyes الخاصة بالكلفة تغادر اليد وتوجد في Graveyard؛ تم فصلها عن Deck filler حتى لا تؤثر نسخ Passcode أخرى على Cardinality.
- رابط Sangan وحده يُبطل؛ الروابط الأخرى تحل بترتيبها. لا RETRY ولا Quick Effect link مكرر.

**ملاحظة CI #255:** الفشل كان في fixture: Blue-Eyes نفسه استُخدم كـDeck filler، فبقيت نسخ أخرى في اليد بعد Discard. لم يكن فشلاً في Core cost semantics. CI #256 استبدل filler بـGene-Warped Warwolf مع إبقاء Assertions كاملة.

**النتيجة:** أصبح Quick Effect العابر للاعبين يثبت كلفة مركبة Discard + LP مع ترتيب رسائل MOVE/LP/Negation. الخطوة التالية إضافة Quick Effect ثانٍ في نافذة أخرى بكلفة مستقلة، أو نافذة رد من المتحكم المقابل، دون إعادة #253/#256.


---

## متابعة المرحلة 61 — Quick Effect ثانٍ عابر للاعبين — CI #259

**Commit:** `03aa85669bc27f471b2b3bb994d740819ab0eb37`  
**CI #259:** [45417266833 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45417266833)  
**PR #2:** Draft، مفتوح وغير مدمج.

### السيناريو المثبت

- بعد تفعيل Dark Hole وحل سلسلته المستقلة، تُنشأ Trigger chain من Witch of the Black Forest وSangan لدى متحكمين مختلفين.
- Battle Ox لدى اللاعب 1 يفعّل Quick Effect بكلفة 1000 LP.
- Kuriboh لدى اللاعب 0 يرد بQuick Effect ثانٍ ويُبطل تفعيل Battle Ox بكلفة 500 LP.
- الاختبار يتحقق من ترتيب الروابط والمتحكمين، وظهور كل Quick Effect مرة واحدة، ورسائل الكلفة والإبطال، وحالة الوحشين المحميين من Dark Hole وSnapshots عند حدود `advance()`.
- إبطال Kuriboh يستهدف Battle Ox فقط؛ لا يغيّر حل Triggerَي Witch وSangan.

### نتيجة CI #259

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 90/90 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Chain link activations | 2,308 |
| Chain sessions started / ended | 2,267 / 2,259 |
| Production build | نجاح |
| Card manifest / Message matrix | 3,208 بطاقة؛ 94 نوع رسالة / 17 review_required |

الجلسات الثماني التي لم تصدر `CHAIN_END` انتهت جميعها بفوز نهائي من Core؛ لم توجد جلسة غير نهائية معلقة. بقيت 71 لقطة LP سالبة في المقياس التشخيصي، دون اختلاف Projection أو فشل بوابة؛ لا تُصنّف وحدها كخلل دون تحليل سياقها.

### تصحيح Assertion قبل النجاح

فشل CI #258 في Assertion واحد توقع `CHAIN_NEGATED.chain_size=4`. كان Dark Hole قد أنهى سلسلة مستقلة؛ لذلك كان Battle Ox الرابط الثالث في Trigger chain اللاحقة. صُحح موضع الرابط المتوقع إلى 3 في الاختبار فقط، دون تعديل Core أو حذف Assertions. CI #259 اجتاز جميع البوابات.

**الحكم:** أصبح لدينا Runtime proof لرد Quick Effect ثانٍ من المتحكم المقابل داخل السلسلة المتقاطعة، مع كلفة مستقلة وإبطال تفعيل Quick Effect الأول. لا يثبت ذلك وحده كل أشكال تعدد Quick Effects أو كل cost prompts.

**الخطوة التالية:** مزج Optional Trigger مع Mandatory Trigger لدى كلا المتحكمين، والتحقق من SEGOC وترتيب نوافذ الاختيار والـPass والروابط الناتجة، دون إعادة سيناريوهات Mandatory-only المثبتة في CI #253 أو Quick-response scenario في CI #259.


---

## متابعة المرحلة 61 — Quick Effect يرد على Optional Trigger — CI #265

**Commit:** `5285a32031c2f47f55af25fb8377fef2010080a5`  
**CI #265:** [45419798576 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45419798576)  
**Artifact:** [14932864324](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45419798576/artifacts/14932864324) — 282,101 bytes.

### السيناريو

اختبار Lua fixtures على OCGCore/WASM الحقيقي:
- P1 يفعّل Dark Hole؛ تُنشأ سلسلة Trigger مستقلة بعد حل Spell.
- P0 يختار Sangan وWitch كـMandatory Triggers.
- P1 يختار UFO Turtle كـOptional Trigger، ثم P0 يختار Mystic Tomato كـOptional Trigger.
- Battle Ox لدى P1 يرد بـQuick Effect على Mystic Tomato، يدفع 500 LP، ويبطل تفعيل الرابط الاختياري الرابع.
- Battle Ox محمي من Dark Hole لأغراض الاختبار؛ هذا Script fixture وليس ادعاءً عن نص البطاقة المطبوعة.

### ما يثبته الاختبار

- ترتيب الروابط: `Dark Hole → Sangan → Witch of the Black Forest → UFO Turtle → Mystic Tomato → Battle Ox`.
- `triggering_controller=[1,0,0,1,0,1]`.
- ترتيب نوافذ الاختيار: `P0 mandatory → P1 optional → P0 optional`، بعد غياب Mandatory لـP1.
- `CHAIN_NEGATED=[4]`؛ Mystic Tomato وحده لا يحل. Sangan وWitch وUFO Turtle تصدر Hints الحل.
- Battle Ox يدفع 500 LP مرة واحدة، وكل رد مقبول دون RETRY.
- Query snapshots عند كل حد `advance()` تثبت أن Triggers الأربعة توجد في MZONE أو Graveyard مرة واحدة فقط، وأن Battle Ox يبقى في MZONE.

### بوابات CI #265

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 91/91 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Chain link activations | 2,308 |
| Chain sessions started / ended | 2,267 / 2,259 |
| CPU benchmark pairs | 50/50 صالحة |
| Production build | نجاح |
| Card manifest / Message matrix | 3,208 بطاقة؛ 94 نوع رسالة / 17 review_required |

الجلسات الثماني التي لم تصدر `CHAIN_END` انتهت جميعها بفوز نهائي من Core؛ لا توجد جلسات غير نهائية معلقة. 71 لقطة LP سالبة بقيت ضمن القياس التشخيصي دون mismatch؛ لا تصنف وحدها كخلل.

### سجل إصلاح الاختبار قبل النجاح

- CI #262 كشف أن Lua fixtures كانت تستخدم literal `\\n` بدلاً من فواصل أسطر فعلية؛ صُحح بناء السكربتات.
- CI #263 كشف خطأ في السيناريو: Raigeki لا يدمّر وحوش اللاعب الذي فعّله، لذلك لم يكن UFO Turtle سيتلقى EVENT_TO_GRAVE. استُبدل بـDark Hole حتى يتلقى وحوش الطرفين الحدث.
- لم يتطلب أي من الفشلين تغييراً في Core أو تخفيف Assertions؛ CI #265 اجتاز جميع البوابات.

**الحكم:** أصبحت لدينا تغطية Runtime لترتيب Mandatory/Optional SEGOC عبر الطرفين (CI #223)، ولرد Quick Effect على Optional Trigger للخصم بكلفة مستقلة وإبطال رابط محدد (CI #265). لا يثبت هذا جميع permutations أو كل أنواع كلفة/نافذة Quick Effect.

**الخطوة التالية:** اختبار `MISSED_EFFECT` اكتمل في CI #277؛ المتابعة هي رسائل Debug ثم TAG_SWAP وتصنيف الأنواع التي لا Writer لها.


---

## متابعة المرحلة 61 — MISSED_EFFECT وخصوصية اليد — CI #277

**Commit:** `f266d99844c8da565c13c8d12a47b502fafc9801`  
**CI #277:** [45425389761 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761)  
**Artifact:** [14935003830](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45425389761/artifacts/14935003830) — 282,088 bytes.

### سيناريو Runtime

اختبار Lua/WASM يستخدم Core المثبت `ocgcore-wasm@0.1.6` وGitlink `baa3881d0bae48e9994f915f5c931be53c1ba8ef`:
- Dark Hole fixture يرسل Sangan لدى الخصم إلى Graveyard، وWitch of the Black Forest إلى يد الخصم، وDandylion لدى اللاعب المحلي إلى Graveyard.
- سكربتات Sangan وWitch تستخدم Trigger اختياري بلا `EFFECT_FLAG_DELAY`؛ عند `Duel.BreakEffect()` يصدر Core رسالتي `MISSED_EFFECT` مع Controller/Location/Sequence/Position/Passcode.
- Dandylion يستخدم `EFFECT_FLAG_DELAY`؛ لا يصدر له `MISSED_EFFECT`. يظهر Prompt `SELECT_EFFECTYN` للاعب المتحكم، ثم `CHAINING` ورابط يحل ويرسل Hint.
- الرسالة الخاصة بـSangan (مقبرة عامة) تنتج سطر Duel Log. Witch في يد الخصم لا تكشف اسمها: Adapter يعرض خانتها كـ`Face-down card` مع معرف فارغ، ولا يضيف اسمها إلى Duel Log.
- التحقق يغطي الرسائل الخام، المواقع، هوية البطاقة في Projection، قرار SELECT_EFFECTYN، Chain Link، وحل Trigger المؤجل.

### النتيجة

- `MISSED_EFFECT` رسالة Runtime فعلية في Core المثبت، وليست Enum فقط.
- Writer موجود في `processor.cpp` ضمن `field::break_effect`؛ يرسل الرسالة للـTrigger غير الموسوم `EFFECT_FLAG_DELAY` عند كسر التوقيت.
- Adapter لديه بالفعل Duel Log مع حارس خصوصية؛ لا حاجة إلى تعديل Core أو Adapter.
- هذه الرسالة كانت ضمن قائمة العشرين التاريخية، وليست ضمن Matrix الحالية ذات 17 `review_required`؛ لذلك بقيت المصفوفة **94/17**.

### بوابات CI #277

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 92/92 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| Chain link activations | 2,308 |
| Chain sessions started / ended | 2,267 / 2,259 |
| CPU benchmark pairs | 50/50 صالحة |
| Production build | نجاح |
| Card manifest / Message matrix | 3,208 بطاقة؛ 94 نوع رسالة / 17 review_required |

الجلسات الثماني التي لم تصدر `CHAIN_END` انتهت جميعها بفوز نهائي من Core؛ لا توجد جلسات غير نهائية معلقة. 71 لقطة LP سالبة بقيت ضمن القياس التشخيصي دون mismatch.

### سجل ضبط الاختبار

- ثبت أن `SELECT_EFFECTYN` هو Prompt قبول Trigger المؤجل؛ لم يكن `SELECT_CHAIN` في هذا المسار. لذلك يجيب سائق الاختبار بنعم/لا ويتحقق بعد ذلك من `CHAINING` والحل.
- يجب أن يكون Trigger المؤجل تحت تحكم اللاعب الذي يدير callback في الاختبار؛ أبقينا بطاقات الخصم غير المؤجلة في الطرف الآخر لاختبار حارس الخصوصية.
- لم يتطلب هذا السيناريو تغييراً في Core أو Adapter أو تخفيف Assertions.

**الخطوة التالية:** أُغلقت AI_NAME/SHOW_HINT في CI #281؛ انتقل إلى تدقيق قابلية تطبيق TAG_SWAP والأنواع السبعة التي لا Writer لها في Core المثبت، ثم واصل اختبارات UID/Equip/Target التي تضيف انتقالاً جديداً مثبتاً دون تكرار الحالات السابقة.

---

## متابعة المرحلة 61 — AI_NAME وSHOW_HINT Debug messages — CI #281

**Commit:** `750b5cb8f8b42bd35eaac030bf8e798c7093037b`  
**CI #281:** [45427795617 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45427795617)  
**Artifact:** [14936779185](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45427795617/artifacts/14936779185) — 282,124 bytes.

- Lua fixture يستدعي `Debug.SetAIName("Runtime Audit CPU")` ثم `Debug.ShowHint("Runtime debug hint ✓")`.
- `libdebug.cpp` في Core المثبت يربط الدالتين بـ`write_string_message`: AI_NAME بحد أقصى 100 byte وSHOW_HINT بحد أقصى 1024 byte.
- الاختبار يثبت أن الرسالتين Runtime حقيقيتان، وأن Parser يحفظ النص حرفياً ويحافظ على الترتيب AI_NAME ثم SHOW_HINT.
- Adapter لا يصدر `ai-name` أو `show-hint` UI event؛ لا يوجد في هذا الدليل ما يبرر عرضهما كجزء من واجهة المبارزة العادية. التصنيف الحالي: Debug-only / لا state handler مطلوب.
- CI #281: Unit 834/834؛ Self-check 60/60؛ Integration 93/93؛ Fuzz 100/100؛ CPU 50/50؛ Build/Manifest/Matrix ناجحة؛ 3,208 cards و94/17.

## متابعة المرحلة 61 — Quick Effectين بعد mixed Optional SEGOC — CI #283

**Commit:** `c85cb070b57e71a1f7fb97d4847ba1fab60a4058`  
**CI #283:** [45432581539 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45432581539)  
**Artifact:** [14940655167](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45432581539/artifacts/14940655167) — 282,128 bytes.

### السيناريو الجديد

اختبار منفصل عن اختبار CI #265 الأصلي، وكلاهما محفوظ:
- بعد حل Dark Hole في سلسلة مستقلة، Core يرتب Mandatory Triggers من P0 ثم Optional UFO Turtle من P1 وOptional Mystic Tomato من P0.
- Battle Ox لدى P1 يفعّل Quick Effect على Mystic Tomato بكلفة 500 LP.
- Kuriboh لدى P0 يرد بQuick Effect بكلفة 300 LP ويلغي تفعيل Battle Ox.
- الروابط: `Dark Hole → Sangan → Witch → UFO Turtle → Mystic Tomato → Battle Ox → Kuriboh`.
- Controllers: `[1,0,0,1,0,1,0]`; `CHAIN_SOLVED=[1,6,5,4,3,2,1]`; `CHAIN_NEGATED=[5]`.
- تكاليف LP بالترتيب: P1=500 ثم P0=300؛ Mystic Tomato يحل لأن Battle Ox أُبطل قبل حله، وتستمر Triggers الأربع.
- Snapshots عند كل `session.advance()` تؤكد cardinality للـTriggers، وبقاء Battle Ox وKuriboh في MZONE.

### نتائج CI #283

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 94/94 |
| Fuzz | 100/100 مبارزة مكتملة؛ 0 فشل |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark pairs | 50/50 صالحة |
| Production build | نجاح |
| Card manifest / Message matrix | 3,208 بطاقة؛ 94 نوع رسالة / 17 review_required |

الاختبار الجديد يستخدم Lua fixtures لإثبات Chain/SEGOC/cost/negation behavior على Core الحقيقي، ولا يدعي تغطية النصوص المطبوعة لهذه البطاقات. لا تعديل في Core أو Adapter. الجلسات الثماني التي لم تصدر CHAIN_END بقيت منتهية بفوز نهائي من Core كما في المقياس السابق، و71 لقطة LP سالبة تشخيصية لم ينتج عنها field mismatch؛ لا تصنف وحدها كخلل.

**الحكم:** أصبحت لدينا حالة مثبتة لتتابع Quick Effectين متقاطعين بعد ترتيب Mandatory/Optional SEGOC، بكلفتين مستقلتين وإبطال الرابط الصحيح، مع الاحتفاظ باختبار #265 الأصلي. لا تزال permutations الأخرى لتعدد الردود وتغيّر الهدف/المنطقة خارج هذا الاختبار.

---

## متابعة المرحلة 61 — هدف يخرج ويعود قبل حل رابط سابق — CI #288

**Commit:** `c0d09b22545cfe4b9e580c87fa5175fdcbde7687`  
**CI #288:** [45436233885 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885)  
**Artifact:** [14942395412](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45436233885/artifacts/14942395412) — 282,106 bytes.

### السيناريو وإثبات علاقة الهدف

اختبار Runtime جديد مستقل يركّب Lua fixtures لبطاقتي Book of Moon وCompulsory Evacuation Device، مع Pot of Greed كرابط أول:
1. Pot of Greed — CL1.
2. Book of Moon — CL2، يستهدف Battle Ox.
3. Compulsory Evacuation Device — CL3، يستهدف Battle Ox نفسه.

قبل بدء السلسلة، شرط `Duel.GetCurrentChain()>0` يمنع Fixture traps من فتح سلسلة مبكرة؛ وهذا يستخدم API موجوداً في Core المثبت (`GetCurrentChain`) لضبط سياق الاختبار.

أثناء حل CL3:
- `Duel.GetFirstTarget()` و`IsRelateToEffect(e)` يثبتان أن علاقة Compulsory صحيحة قبل الحركة.
- `Duel.SendtoHand` ينقل Battle Ox من MZONE إلى HAND.
- `Duel.SpecialSummon` يعيد البطاقة نفسها إلى MZONE قبل أن يبدأ حل CL2.

عند حل Book:
- `IsRelateToEffect(e)` لعلاقة الهدف القديمة يرجع false؛ HINT sentinel 98103 يظهر بعد MOVE العودة وقبل `CHAIN_SOLVED` للرابط الثاني.
- لا يظهر sentinel 98104 الذي يشير إلى أن Book طبق تغيير الوضعية.
- Battle Ox يبقى Face-up في MZONE، بنفس UID الذي كان له قبل النقل، ويظهر Adapter summon event.
- MOVE order يثبت MZONE→HAND ثم HAND→MZONE؛ projection snapshots وUID Move checks ناجحة، وRejected responses = 0.

**حدود الإثبات:** تأثيرا Book وCompulsory هنا Lua fixtures مخصصة لاختبار علاقة Core وتوقيت الانتقالات، وليسا ادعاءً بأن النص المطبوع للبطاقتين هو السلوك الذي تمت محاكاته. لا تغيير في Core أو Adapter؛ التعديل Test-only.

### نتائج CI #288

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60/60 |
| OCGCore Integration | 95/95 |
| Fuzz | 100/100 مبارزة؛ 0 فشل |
| Field snapshots | 70,729 |
| Card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected | 0 / 0 |
| CPU benchmark pairs | 50/50 صالحة |
| Production build | نجاح |
| Card manifest / Message matrix | 3,208 بطاقة؛ 94 نوع رسالة / 17 review_required |

**الحكم:** ثبت على Core الفعلي أن خروج الهدف إلى اليد ثم عودته إلى MZONE قبل حل رابط الاستهداف يفصل علاقة الهدف القديمة، حتى مع بقاء UID نفسه للبطاقة الفيزيائية. يبقى اختبار انتقال مختلف، مثل banish facedown ثم العودة، خارج هذه الحالة؛ لا تكرر CI #249 أو السيناريو الجديد.



---

## متابعة المرحلة 61 — Banish facedown/عودة الهدف ومزج تسعة Triggers — 24 نوفمبر 2026

**HEAD الذي اجتاز التحقق:** 2f9a62f9620988b68fd05dfc787365d9e7a039c9  
**CI:** [Run 45446276622 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622)  
**Artifact:** [14943904770](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45446276622/artifacts/14943904770) — 282,116 bytes  
**PR #2:** Draft، مفتوح وغير مدمج.

### بوابات CI

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60 مبارزة مكتملة؛ P0=34 وP1=26 و0 تعادل؛ متوسط 12.7 دور |
| OCGCore Integration | 97/97 |
| OCGCore Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Projected card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 زوجاً صالحاً؛ 100 مبارزة مكتملة |
| Production build | نجاح |
| Card manifest | 3,208 بطاقة |
| OCGCore message matrix | 94 نوعاً؛ 17 review_required |

### اختبار Banish facedown ثم العودة قبل حل Book

- يبدأ الاختبار بـPot of Greed ثم Book of Moon على Battle Ox ثم Compulsory Evacuation Device على الهدف نفسه.
- أثناء حل Compulsory، ينتقل Battle Ox من MZONE إلى REMOVED بوضع facedown. يتوقف Lua fixture عند Prompt وسيط؛ يثبت Adapter أن البطاقة مجهولة (Face-down card) ولا يكشف Passcode أو def.id، وأنها غائبة عن MZONE.
- Query Snapshot من Core يثبت وجود البطاقة في REMOVED وبقاء المالك؛ ثم يعيد الاختبار Special Summon للبطاقة الفيزيائية نفسها إلى MZONE.
- يثبت MOVE order MZONE → REMOVED → MZONE، وبقاء UID نفسه عند كل Move، وظهور البطاقة في MZONE النهائية واختفائها من REMOVED.
- عند حل Book، تصبح علاقة الهدف القديمة غير صالحة؛ يظهر HINT فقدان العلاقة بعد MOVE العودة وقبل CHAIN_SOLVED، ولا يظهر HINT تطبيق Book. لا توجد ردود مرفوضة، ويصل حدث Special Summon بعد علامة النجاح.

**حدود الإثبات:** Lua fixtures مخصصة لاختبار قواعد Core والعلاقة والخصوصية والتوقيت؛ لا تدعي أن النص المطبوع لـBook أوCompulsory ينفذ بهذه الصورة. الاختبار Runtime على OCGCore/WASM، ولا يغيّر Core أو Adapter.

### اختبار تسعة Triggers عبر مجموعات SEGOC الأربع ثم Quick Effect

الاختبار "nine simultaneous Trigger links are ordered across all SEGOC groups before a Quick Effect negates the final optional link" يضع تسعة Trigger Effects على وحوش تدمرها Dark Hole:
- P0 Mandatory: Witch of the Black Forest ثم Sangan.
- P1 Mandatory: Dandylion ثم Shining Angel ثم Card Trooper.
- P0 Optional: Giant Rat ثم Mystic Tomato.
- P1 Optional: Mother Grizzly ثم UFO Turtle.
- بعد اكتمال المجموعات الأربع، يفعّل Battle Ox Quick Effect وينفي تفعيل UFO Turtle الأخير.

Assertions الأساسية:
- ترتيب المجموعات P0 mandatory → P1 mandatory → P0 optional → P1 optional وعدد Trigger links يساوي تسعة.
- ترتيب الروابط الكلي يتضمن Dark Hole، ثم التسعة، ثم Battle Ox؛ وtriggering_controller يطابق كل متحكم بالترتيب.
- كل Trigger وQuick Effect يحصل على CHAINED مقابل CHAINING، وتتطابق قيم chain_size.
- الحل [1,10,9,8,7,6,5,4,3,2,1]؛ CHAIN_NEGATED=[9] على UFO Turtle فقط؛ جميع التأثيرات الأخرى تصدر HINT التنفيذ المتوقع.
- لا RETRY؛ سلسلتان تنتهيان بـCHAIN_END؛ Snapshots عند كل session.advance() تحافظ على وجود كل Trigger card في واحد فقط من MZONE/Graveyard، وبقاء Battle Ox في MZONE.

**حدود الإثبات:** Lua fixtures تولد Triggers وQuick Effect لاختبار SEGOC/chain/negation على Core الحقيقي؛ ليست اختباراً للنصوص المطبوعة لهذه البطاقات. Commit الاختبار الأخير Test-only، عدّل tests/integration/ocgcore-runtime-gaps.test.ts فقط، دون تغيير Core أو Adapter أو قواعد اللعبة.

### الحكم والخطوة التالية

نجح مزج Mandatory وOptional عبر مجموعات SEGOC الأربع في هذا الترتيب، مع تسعة Triggers ثم Quick Effect ينفي آخر Optional link. لا تعِد هذه الحالة. كما أن عكس صاحب الدور للترتيب الأساسي مثبت سابقاً في CI #239، وQuick Effects المتقاطعة بعد mixed SEGOC مثبتة في CI #283.

الخطوة الجديدة ذات القيمة هي اختبار التركيبة المشتركة غير المغطاة: صاحب الدور P1 مع المجموعات الأربع وتسعة Triggers ثم نافذة Quick Effect ذات أثر واضح، دون إعادة اختبار SEGOC المعكوس وحده أو سيناريو Quick Effects المتقاطعة السابق.



---

## متابعة المرحلة 61 — mixed SEGOC بتسعة Triggers عند أولوية P1 — 24 نوفمبر 2026

**Commit الكود:** `cf5401bfb9e67eef21121fca379db39fadc6a551`  
**CI:** [Run 45451988071 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071)  
**Artifact:** [14947008801](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45451988071/artifacts/14947008801) — 282,106 bytes  
**PR #2:** Draft، مفتوح وغير مدمج.

### بوابات CI

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60 مبارزة؛ P0=34 وP1=26 و0 تعادل؛ متوسط 12.7 دور |
| OCGCore Integration | 98/98 |
| OCGCore Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 زوجاً صالحاً؛ Hard 80 wins/20 losses؛ Normal 20 wins/80 losses |
| Production build | نجاح |
| Card manifest / Matrix | 3,208 بطاقة؛ 94 نوعاً / 17 review_required |

### السيناريو الجديد — P1 صاحب الدور

الاختبار الجديد مستقل عن اختبار P0 السابق، ويجعل P0 ينهي دوره الافتتاحي ثم ينتظر P1 علامة `NEW_TURN` قبل تفعيل Dark Hole من يده. توجد وحوش Triggers وBattle Ox على ملعب P1، بينما وحوش المجموعات المقابلة على ملعب P0.

ترتيب Core المثبت:
1. P1 Mandatory: Witch of the Black Forest ثم Sangan.
2. P0 Mandatory: Dandylion ثم Shining Angel ثم Card Trooper.
3. P1 Optional: Giant Rat ثم Mystic Tomato.
4. P0 Optional: Mother Grizzly ثم UFO Turtle.
5. بعد إتمام المجموعات الأربع، يضيف Battle Ox لدى P1 Quick Effect ينفي تفعيل UFO Turtle الأخير.

### Assertions المثبتة

- الترتيب الكامل للروابط: `Dark Hole → Witch → Sangan → Dandylion → Shining Angel → Card Trooper → Giant Rat → Mystic Tomato → Mother Grizzly → UFO Turtle → Battle Ox`.
- `triggering_controller` لجميع الروابط الأحد عشر: `[1,1,1,0,0,0,1,1,0,0,1]`.
- Triggers التسعة وحدها: `[1,1,0,0,0,1,1,0,0]`.
- ترتيب نوافذ SEGOC: `1:true → 0:true → 1:false → 0:false`.
- `CHAINED` يطابق كل `CHAINING` بما في ذلك `chain_size`.
- `CHAIN_SOLVED=[1,10,9,8,7,6,5,4,3,2,1]` و`CHAIN_NEGATED=[9]` على UFO Turtle وحده.
- جميع Trigger operations عدا UFO Turtle تصدر HINT المتوقع؛ كل Trigger card يبقى في MZONE أو Graveyard لدى مالكه مرة واحدة عند كل Transition Snapshot.
- Battle Ox يبقى في MZONE لدى P1 في جميع Snapshots؛ لا RETRY، واثنان `CHAIN_END`.

**حدود الإثبات:** Lua fixtures مخصصة لقياس ترتيب SEGOC وسلوك السلسلة والإبطال من OCGCore/WASM الحقيقي؛ لا تدعي أن النصوص المطبوعة للبطاقات المعدّلة مطابقة. التغيير Test-only: +279 سطراً في `tests/integration/ocgcore-runtime-gaps.test.ts`، دون تعديل Core أو Adapter أو قواعد اللعبة.

**الحكم:** اختُبر الآن مزج Mandatory/Optional عبر الفئات الأربع مع صاحب الدور P0 ومع صاحب الدور P1، مع Quick Effect بعد آخر Optional Trigger في كل صورة. لا تعِد هذين السيناريوهين. الخطوة التالية ذات القيمة هي علاقة Equip/Target تتغير بعد نقل السيطرة وقبل حل رابط سابق، مع Snapshots، بشرط عدم تكرار انتقالات Equip/UID المثبتة.



---

## متابعة المرحلة 61 — Equip/Target أثناء نقل السيطرة داخل سلسلة — 24 نوفمبر 2026

**Commit الكود:** `10ed1b202d8954a649566d2dbcf805b075e91842`  
**CI:** [Run 45457275384 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384)  
**Artifact:** [14950488455](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384/artifacts/14950488455) — 282,129 bytes  
**PR #2:** Draft، مفتوح وغير مدمج.

### بوابات CI

| البوابة | النتيجة |
|---|---:|
| Unit | 834/834 |
| Self-check | 60 مبارزة؛ P0=34 وP1=26 و0 تعادل؛ متوسط 12.7 دور |
| OCGCore Integration | **99/99** |
| OCGCore Fuzz | 100/100 مبارزة مكتملة؛ 0 غير مكتملة |
| Field snapshots | 70,729 |
| Card/position comparisons | 2,867,898 |
| UID MOVE checks / mismatches | 7,112 / 0 |
| Field state mismatches | 0 |
| Prompts / responses | 70,629 / 70,629 |
| Unanswered / rejected responses | 0 / 0 |
| CPU benchmark | 50/50 زوجاً صالحاً؛ Hard 80 wins/20 losses؛ Normal 20 wins/80 losses |
| Production build | نجاح |
| Card manifest / Matrix | 3,208 بطاقة؛ 94 نوعاً / 17 review_required |

### السيناريو وسبب أهميته

- P0 يمرر دوره الافتتاحي؛ P1 يفعّل Black Pendant من يده على Battle Ox الذي يملكه P0، ثم يضع Enemy Controller.
- في دور P0 التالي، يفعّل Mystical Space Typhoon على Black Pendant. بعد فتح السلسلة يرد P1 بـEnemy Controller، ويختار وضع أخذ السيطرة ويقدم Blue-Eyes الخاص به كـTribute.
- يغيّر Core السيطرة على Battle Ox من P0 إلى P1 داخل سلسلة MST، ثم يحل MST كرابط أقدم ويدمر Black Pendant.

### Assertions المثبتة

- Core يحل الرابطين بترتيب `[2,1]`: Enemy Controller أولاً ثم MST.
- رسالة EQUIP الفعلية تربط Black Pendant بـBattle Ox وتنتج UID لكل منهما.
- انتقال Battle Ox من MZONE/P0 إلى MZONE/P1 يحافظ على UID الفيزيائي نفسه.
- Black Pendant يبقى في SZONE، ويحافظ على `equipTo` الذي يشير إلى UID الهدف، وتظل `equipsOf(target)` تعثر عليه بعد نقل السيطرة.
- عند انتقال Black Pendant من SZONE إلى GY، يحتفظ الـEquip بـUID الخاص به لكن تصبح `equipTo` غير معرفة، ولا يعود ضمن `equipsOf(target)`.
- Battle Ox يبقى تحت تحكم P1 بعد تدمير Equip، مع بقاء مالكه P0.
- Query/Projection snapshots وUID MOVE audits تغطي الحالات الوسيطة والنهائية؛ لا RETRY ولا ردود مرفوضة.

### حدود الإثبات

- Enemy Controller يستخدم سكربت Project Ignis الرسمي المثبت الذي يستدعي `Duel.GetControl`.
- Fixture Black Pendant يحتفظ بـ`aux.AddEquipProcedure` وبمسار Equip الحقيقي من Core، ويضيف Equip ATK effect بسيطاً؛ يستبعد Trigger الضرر الجانبي الأصلي كي يعزل اختبار السيطرة/العلاقة. لا يدعي أن Fixture هو النص المطبوع الكامل للبطاقة.
- الاختبار Runtime على OCGCore/WASM المثبت؛ التغيير Test-only في `tests/integration/ocgcore-runtime-gaps.test.ts`. لم يتغير Core أو Adapter أو قواعد اللعبة.

**الحكم:** أُغلقت حالة تغيّر السيطرة على وحش مجهز بينما رابط MST الأقدم يستهدف الـEquip؛ العلاقة وUID يستمران عبر MZONE→MZONE، وينتهي الارتباط فقط عندما يغادر الـEquip SZONE. لا تكرر هذه الحالة أو الاختبارات السابقة لـSnatch Steal/SWAP/تدمير Equip.


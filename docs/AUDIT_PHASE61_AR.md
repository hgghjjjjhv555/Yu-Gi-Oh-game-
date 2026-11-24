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

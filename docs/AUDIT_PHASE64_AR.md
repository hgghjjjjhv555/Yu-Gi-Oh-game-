# تقرير المرحلة 64 — حفظ Time Wizard بحسب قيمة الملعب

**التاريخ:** 25 نوفمبر 2026 (بتوقيت بغداد)  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود المختبَر:** `608c7a1a596eab3b5adcc0e0fda5e1ec741f3379`  
**CI:** [Run #340 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072)  
**Artifact:** [14971721659 — 282,147 bytes](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072/artifacts/14971721659)

## 1. الهدف

اختبار قرار CPU عند وجود مورد تأثير يُستخدم مرة واحدة في الدور. Time Wizard مثال واضح: هل يستهلك CPU رمية العملة لمحو وحش ضعيف واحد، مع احتمال فقدان ملعبه القوي وخسارة LP، أم يحفظ التفعيل حتى تصبح قيمة ملعب الخصم أعلى؟

الهدف ليس منع التأثير دائماً، بل ربط القرار بالقيمة النسبية للملعبين، مع عدم تغيير قواعد البطاقة أو Core.

## 2. نص التأثير ونتيجته

بطاقة Time Wizard (Passcode **71625222**) لها تأثير مرة واحدة في الدور يعتمد على رمية عملة باحتمال 50/50. عند النجاح، تُدمّر وحوش الخصم؛ وعند الفشل، تُدمّر الوحوش التي يتحكم بها مستخدم التأثير، ثم يتلقى ذلك اللاعب ضرراً يساوي نصف ATK الوحوش التي دُمّرت بهذه الطريقة.

مرجع السكربت: [Project Ignis — c71625222.lua](https://github.com/Fluorohydride/ygopro-scripts/blob/master/c71625222.lua).

## 3. كيف عُزل Regression الحقيقي

- فشلت محاولات الاختبار الأولى بسبب إعداد جهة الملعب أو مقارنة البطاقة بمعرّف داخلي لا يساوي Passcode في OCGCore. لا تُعد هذه المحاولات دليلاً على سلوك CPU.
- بعد وضع Time Wizard في جانب CPU الصحيح، واستخدام `cardCatalog(bundle).codeFor(timeWizard.id)` لمطابقة Passcode، أثبت تتبع Raw `SELECT_IDLECMD` أن Core يعرض البطاقة فعلاً.
- CI #335 على المسار الحقيقي لـOCGCore/WASM أثبت الحالة الحمراء: CPU فعّل Time Wizard عندما كان ملعبه Time Wizard + Blue-Eyes (إجمالي ATK = 3500)، مقابل Battle Ox فقط (ATK = 1700). هذا استخدام سيئ للمورد؛ فالقيمة المتوقعة للمكسب من محو ملعب الخصم أقل من المخاطرة المتوقعة على ملعب CPU وLP.
- بعد إضافة الاختبار الإيجابي، أظهر CI #338 أن الاختبار يفشل عند استخدام Normal لأن هذا المستوى يضيف ضجيجاً عشوائياً إلى اختيار الدرجات. لم يكن ذلك دليلاً على أن Core لا يعرض البطاقة؛ تم تثبيت سيناريو الاستخدام الإيجابي على Hard لاختبار أن القرار ذو الدرجة الأعلى يُختار بشكل متكرر وحتمي.
- CI #340 شغّل الاختبارين الحقيقيين بنجاح: الحفظ مقابل هدف ضعيف، والاستخدام عند وجود ملعب خصم أقوى بوضوح.

## 4. السياسة المضافة

الدالة `shouldPreserveTimeWizard(ownFieldAtk, opposingFieldAtk)` في `src/ocgcore/cpuPolicy.ts` تقارن مجموع ATK للوحوش المكشوفة:

- نجاح العملة يحقق قيمة تقريبية قدرها نصف مجموع ATK الخصم.
- فشل العملة يكلّف تقريبياً نصف مجموع ATK ملعب CPU كوحوش مدمرة، إضافة إلى LP damage يساوي نصف ذلك المجموع؛ أي كلفة متوقعة قدرها 0.75 × own ATK.
- لذلك لا يسمح النموذج باستخدام التأثير إلا إذا كان `opposingATK > 1.5 × ownATK`. عند التعادل أو عندما تكون القيمة المقابلة أقل، يحفظ التأثير.
- إذا كانت هناك وحوش مقلوبة/غير معروفة أو قيم غير صالحة، يفشل التقدير إلى جانب السلامة ويحفظ التأثير.

يُطبّق التقييم في `src/ocgcore/duel.ts` على اختيار Time Wizard وحده؛ لا يؤثر في قرارات بقية البطاقات.

## 5. حدود السياسة

هذا **ATK proxy** وليس محرك Card Advantage أو تقييم حالة كامل. لا يحسب تأثيرات الوحوش، الحماية، الإبطال، القيمة الاستراتيجية للمناطق، LP الفعلية المتبقية، ولا قيمة الموارد الأخرى. كما أن رفع مجموع ATK لا يعني بالضرورة أن تدمير الوحوش هو أفضل قرار في كل حالة. لا تعمم القاعدة على بطاقة أخرى لمجرد أن تأثيرها يتضمن مخاطرة.

اختبار الحالة الإيجابية يستخدم صعوبة Hard حتى لا يكون نجاح الاختبار تابعاً لضجيج Normal. لم تتغير صعوبة CPU الافتراضية ولا طبقة البحث؛ Hard وNormal ما زالا يستخدمان heuristic من طبقة واحدة.

## 6. التغطية

### Unit

في `tests/engine/cpuPolicy.test.ts`:

- 3500 مقابل 1700: يحفظ التأثير.
- 500 مقابل 1700: يسمح باستخدامه.
- 3500 مقابل 5250: يحفظه عند حد التعادل.
- 3500 مقابل 5251: يسمح باستخدامه عندما يتجاوز الخصم الحد.
- قيم سالبة أو NaN: fail-safe يحفظ التأثير.

### OCGCore Integration

في `tests/integration/ocgcore.test.ts`:

1. **Low value:** Time Wizard + Blue-Eyes مقابل Battle Ox. يثبت الاختبار أن CPU هو صاحب الدور الأول، وأن Core يعرض Time Wizard في `SELECT_IDLECMD` بــPasscode الصحيح، لكن CPU لا يفعّلها ولا يستهلك الاستخدام.
2. **High value:** Time Wizard + Blue-Eyes مقابل ثلاثة Blue-Eyes وBattle Ox. يثبت Raw prompt، وأن CPU على Hard يختار Time Wizard ويفعّلها بالفعل؛ حتى لا تتحول السياسة إلى حظر دائم.

جميع ردود السيناريوهات مقبولة من OCGCore في CI #340.

## 7. تحقق CI الكامل

[CI #340](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072) نجح بالكامل على Node 24:

| البوابة | النتيجة |
|---|---:|
| Unit | 837/837 |
| Self-check | 60 مبارزة، P0=34 / P1=26 / Draw=0 |
| OCGCore Integration | 103/103 |
| Seeded Fuzz | 100/100 مبارزة |
| CPU Benchmark | 50/50 زوجاً صالحاً |
| Production Build | نجاح |
| Card Manifest | 3,208 معرفاً فريداً |
| OCGCore Matrix | 94 نوعاً / 17 review_required |
| Artifact upload | نجاح |

Fuzz فحص 70,784 field snapshots، و2,882,568 projected-card checks، و7,141 UID MOVE identity checks، و70,684 prompt/response. كانت اختلافات UID وحالة الملعب والردود المرفوضة وPrompts غير المجابة جميعها **صفراً**. أظهر التقرير 71 لقطة LP سالبة لأغراض التشخيص، و9 chain sessions بلا `CHAIN_END` بعد WIN نهائي فقط، وصفر حالات بلا نهاية بعد إنهاء غير نهائي.

Benchmark المقترن: Hard فاز 80 وخسر 20، متوسط القرار 0.3350ms وp95=1.1333ms؛ Normal فاز 20 وخسر 80، متوسط القرار 0.2899ms وp95=1.1306ms. هذه مقارنة داخلية على عينات الاختبار الحالية، وليست قياساً تنافسياً خارجياً ولا دليلاً على بحث أعمق.

نجح Production Build مع تحذيرات Vite غير المانعة: استيراد JSON بلا import attributes، وبعض chunks أكبر من 500 kB. Artifact [14971721659](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45502743072/artifacts/14971721659)، حجمه 282,147 bytes.

## 8. الملفات والنطاق

- `src/ocgcore/cpuPolicy.ts`
- `src/ocgcore/duel.ts`
- `tests/engine/cpuPolicy.test.ts`
- `tests/integration/ocgcore.test.ts`

لا تغيير في OCGCore Core أو Adapter أو Parser أو card scripts/rules. بقيت Message Matrix **94/17**؛ لا يُعد أيٌّ من 17 review_required Bug مثبتاً.

## 9. الحالة والخطوة التالية

أُغلقت حالة Time Wizard في هذه المرحلة بدليل OCGCore Integration وCI كامل. المرحلة التالية ليست إعادة إنشاء حالات SEGOC العامة: توجد بالفعل اختبارات في `tests/integration/ocgcore-runtime-gaps.test.ts` لترتيب المجموعات الأربع في كلا مقعدي صاحب الدور، وMandatory/Optional من المتحكمين، وQuick Effects بعد mixed Trigger groups، وتسعة Trigger links مع عكس أولوية المقاعد. بعضها يستخدم Lua fixtures؛ لذا يجب فصل ثبوت سلوك ترتيب Core عن ثبوت سلوك نصوص البطاقة وسكربتاتها الأصلية.

PR #2 ما زال Draft ومفتوحاً وغير مدمج. لا دمج إلى `main` في هذه المرحلة.

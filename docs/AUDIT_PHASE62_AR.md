# تقرير المرحلة 62 — اختيار Fusion Target في CPU

**التاريخ:** 2026-11-24  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود المتحقق:** `8583585e4742c6be2195ff78df1640cfb3642628`  
**CI:** [Run 45462890345 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345)

## الهدف

تدقيق قرار Deck-specific واحد في CPU الحقيقي، مع استخدام OCGCore/WASM المثبت كمصدر للخيارات القانونية، وإثبات الحالة باختبار Regression قبل توسيع السياسة.

## الاكتشاف من OCGCore الخام

أُعدّت حالة من Deck زين تحتوي Cyber Dragon على الملعب، وCyber Dragon آخر وPower Bond في اليد. عند تفعيل Power Bond، أعاد Core Prompt من نوع `SELECT_CARD` يطلب هدفاً واحداً من الـExtra Deck، وكانت الخيارات كلها بطاقات في منطقة Extra Deck (`location=64`).

في التنفيذ السابق، ردّ CPU بالعنصر الأول في القائمة (`indicies: [0]`) واختار Chimeratech Overdragon من دون تقييم بقية Fusion candidates. ثم قبل Core المواد واستدعى Chimeratech Overdragon فعلاً؛ لم يكن هذا خللاً في Core أو Adapter أو في قانونية Fusion، بل قصوراً في ترتيب الهدف لدى CPU.

## التغيير

أضيف `cpuFusionTargetScore` في `src/ocgcore/cpuPolicy.ts`، وربطته `src/ocgcore/duel.ts` بمسار اختيار البطاقة فقط عندما تتحقق الشروط التالية:

- البطاقة التي يجري حلها تأثير Spell يحتوي نصه على Fusion Summon.
- Prompt يطلب اختيار هدف واحد بالضبط (`min=1,max=1`).
- كل المرشحين في Extra Deck وتحت تحكم اللاعب CPU نفسه.
- كل مرشح يمر عبر Validator الاختيار الذي أتى من OCGCore.

يقدّر التقييم ضغط الهجوم الفوري بالاستناد إلى ATK المعروف أو ATK المتغير المرتبط بعدد مواد Fusion المتاحة، ويحسب مضاعفة Power Bond للهجوم، ويعطي قيمة إضافية لبطاقة تستطيع الهجوم مرتين في Battle Phase. يستخدم Hard/Normal آلية judgement noise الموجودة لكل مستوى؛ لم نضف بحثاً شجرياً أو تخطيطاً متعدد الأدوار، ولم نغير اختيار المواد أو أي قرار قانوني في Core.

## Regression tests

أضيف اختبار وحدة في `tests/engine/cpuPolicy.test.ts` يقارن قيمة Cyber Twin Dragon (2800 ATK مع هجوم ثانٍ) بقيمة Chimeratech Overdragon ذات ATK المتغير وفق مواد Fusion المتاحة، بعد أثر Power Bond.

وأضيف اختبار تكامل حقيقي في `tests/integration/ocgcore.test.ts` يشغل Deck زين مع OCGCore/WASM المثبت، ويثبت:

- تفعيل Power Bond مرة واحدة.
- اختيار Cyber Twin Dragon هدفاً للـFusion في الحالة المهيأة.
- استخدام Cyber Dragon ×2 كمواد Fusion.
- عدم استهلاك Cyberdark Edge كمواد (لا يظهر في قائمة المواد أو في Graveyard نتيجة Fusion).
- اكتمال Fusion Summon وانتقال Power Bond إلى Graveyard.
- عدم وجود أي رد مرفوض من OCGCore.

لا يقرأ الاختبار يد الخصم المخفية من إسقاط اللاعب المحلي؛ Assertions مبنية على أحداث Fusion والمواد ومناطق البطاقة التي يستطيع Adapter عرضها في هذا الاختبار.

## CI الكامل

| البوابة | النتيجة |
|---|---:|
| Unit | **835/835** |
| Self-check | **60 مبارزة**؛ P0=34، P1=26، draws=0، متوسط 12.7 دور |
| OCGCore Integration | **100/100** |
| OCGCore Fuzz | **100/100 مبارزة مكتملة** |
| Field snapshots | **69,538** |
| Card/position comparisons | **2,789,295** |
| UID MOVE checks / mismatches | **7,002 / 0** |
| Field state mismatches | **0** |
| Prompts / responses | **69,438 / 69,438** |
| Unanswered / rejected / guard surrender | **0 / 0 / 0** |
| CPU benchmark pairs | **50/50 صالحة**؛ 100 مبارزة |
| Hard benchmark | **79 فوزاً / 21 خسارة / 0 تعادل**؛ متوسط 0.3247ms؛ p95=1.1131ms |
| Normal benchmark | **21 فوزاً / 79 خسارة / 0 تعادل**؛ متوسط 0.2807ms |
| Production build | نجاح |
| Card manifest / Message Matrix | **3,208** معرفاً؛ **94** نوعاً / **17** review_required |

Artifact: [14954506381](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45462890345/artifacts/14954506381) — 281,992 bytes.

## حدود الإثبات

- Benchmark Hard/Normal مقارنة داخلية بين السياسات والـDecks الموجودة في المشروع، وليس مقارنة مع WindBot أو EDOPro أو لاعب بشري.
- Hard وNormal ما زالا يستخدمان heuristic واحداً من خطوة واحدة؛ التغيير يحسن قرار اختيار Fusion Target في المسار المثبت فقط.
- تقييم ATK المتغير تقريبي ويعتمد عدد وحوش Machine الظاهرة في يد وملعب اللاعب CPU وقت Prompt؛ لا يدعي حلاً عاماً لجميع نصوص Fusion أو جميع قواعد المواد.
- لم يتغير OCGCore أو Adapter أو Parser أو سكربتات Lua أو نصوص البطاقات.

## الحالة النهائية للمستودع

- فرع العمل عند Commit الكود `8583585e4742c6be2195ff78df1640cfb3642628` بعد نجاح Run 45462890345.
- `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956` دون تغيير.
- PR #2 بقي Draft ومفتوحاً وغير مدمج.
- Matrix بقيت 94/17؛ لا يعني ذلك وجود 17 Bug، ولم يُضف أي Handler تخميني.

**الحكم:** أُغلقت حالة اختيار أول Fusion candidate بصورة عمياء في سيناريو Power Bond الخاص بـZane. يجب أن يكون أي توسع لاحق في CPU قائماً على حالة Deck-specific جديدة واختبار Core قابل للتكرار، لا على زيادة عامة غير مثبتة في heuristic.

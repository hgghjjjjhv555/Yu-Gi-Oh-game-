# تدقيق وإصلاح تسليم أهداف خطة CPU القتالية — 2 يناير 2027

## المرجع

- المستودع: `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-`
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- الرأس الذي دُقّق قبل الإصلاح: `5ed8dd0ecf1a3d03d3a49900beb0a6112127dd6b`
- آخر بوابة شاملة ناجحة قبل هذا التغيير: [CI #1668](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53202147861)، SUCCESS على رأس الكود والاختبارات `2b9f753a9abaedaa8ade7af62bbb9dfaea1a6e30`. بعده أودع CI حزمة runtime المتحققة فقط في commit `5ed8dd0ecf1a3d03d3a49900beb0a6112127dd6b`؛ المقارنة تؤكد أن الفارق بينهما محصور في `assets/ocgcore/duel.manifest.json` و`assets/ocgcore/duel.revision`.
- لم يُعدّل `main` ولم يُدمج PR #2.

## خط أساس الذكاء — Artifact CI #1668

Artifact `18427386145` يحتوي `ocgcore-cpu-benchmark.json`، ومواصفاته: seed `202701`، ثماني مواجهات Deck، ستة أزواج صعوبة، ست جولات لكل مواجهة، 1,152 مباراة، 288 كتلة متناظرة بأربع مباريات لكل كتلة، مع موازنة المقعد والبداية.

- المباريات المكتملة: 1,152/1,152؛ الفاشلة: صفر؛ الردود المرفوضة: صفر.
- المتوسط: 13.53 دوراً.
- Easy: 50.00%، فاصل كتلي 95% [47.74%, 52.26%].
- Normal: 49.31%، [47.40%, 51.39%].
- Hard: 50.35%، [48.26%, 52.26%].
- Expert: 50.35%، [48.44%, 52.26%].
- الفروق الزوجية المتناظرة (A−B): Easy−Normal = −1.04 نقطة، CI [−7.29, +6.25]؛ Easy−Hard = 0.00، [−8.33, +8.33]؛ Easy−Expert = +1.04، [−7.29, +9.38]؛ Normal−Hard = −2.08، [−8.33, +4.17]؛ Normal−Expert = −3.13، [−10.42, +4.17]؛ Hard−Expert = 0.00، [−5.21, +4.17]. جميع فواصل الفرق تشمل الصفر؛ لا يوجد إثبات لترتيب القوة المطلوب.
- متوسط زمن القرار لكل prompt يقارب 0.294–0.298 ms، وP95 يقارب 1.137–1.145 ms، ضمن هذا المشغل/القياس فقط.

## الخلل المثبت

1. في `SELECT_BATTLECMD` يبني `planCpuBattleSequence` خيارات من (مؤشر المهاجم، مؤشر الهدف) ويختار الخطوة الأولى من أفضل تسلسل.
2. يُخزّن المجيب `attack.target` في `this.attackTarget` قبل إرسال اختيار المهاجم.
3. بعد قبول Core للمهاجم، تصبح `this.cpuAttacker` فعالة. عند مطالبة `SELECT_CARD` ذات تلميح الهدف، فرع CPU السابق كان يعيد ترتيب `message.selects` وفق `battleScore` وحده، ثم يرسل أفضل هدف قانوني محلياً، ويمسح `attackTarget` دون محاولة مطابقته.
4. بالتالي كان القرار المتسلسل يُحسب ثم يُستبدل قبل إرساله إلى Core؛ أهداف متابعة Hard/Expert لم تكن مضمونة الوصول إلى التنفيذ.

## الإصلاح

- إضافة `chooseCpuBattleTarget` في `src/ocgcore/cpuPolicy.ts`.
- فرع CPU يبني مجموعة من مرشحي `message.selects` فقط، ويشترط نجاح `prompt.selection.valid([index])` لكل مرشح.
- إذا كان UID للهدف المخطط لا يزال ضمن هذه المجموعة القانونية، يُرسل ذلك الهدف حتى لو كانت فائدته الفورية أقل؛ هذا يحافظ على خطة التضحية/فتح المسار التي حسبها المخطط.
- إذا اختفى الهدف أو لم يعد قانونياً، يرجع إلى أعلى هدف قانوني بحسب `battleScore`.
- قرار الإلغاء لا يُفعّل إلا عند غياب الهدف المخطط، وجميع الأهداف القانونية المتبقية ذات درجة غير موجبة، وCore يسمح بالإلغاء.

## التحقق المضاف

- اختبار يحاكي هدفاً مخططاً أقل في القيمة الفورية من هدف آخر، ويتأكد أنه يُحترم.
- اختبار غياب الهدف المخطط، ويتأكد الرجوع إلى أعلى خيار Core-قانوني.
- اختبارات رفض الفهارس/الدرجات غير الصالحة والقائمة الفارغة.
- لم تُغيّر أوزان CPU أو عتبات الصعوبة في هذا الإصلاح.

## حدود الإثبات

هذا يصلح تسليم قرار الخطة إلى استجابة الهدف، لكنه لا يثبت أن تقديرات `battleScore` أو `removesTarget` مثالية لكل تأثير/حماية/استبدال تدمير. لا تزال النتائج الرباعية غير مميزة إحصائياً في CI #1668؛ ينبغي قياس تشغيل جديد بعد الإصلاح بدلاً من ادعاء تحسن القوة مقدماً. يتطلب إثبات التغيير تشغيل CI كامل على commit الإصلاح.

## CI #1669 — نتيجة التنفيذ

CI #1669: SUCCESS، 36/36 خطوة على رأس الكود والاختبارات 8810b0abaf5a372392f3eb27227fc83d4336d65f. شمل النجاح الوحدة والتكامل وFuzz وBenchmark والبناء وPhaser وDeckEditor ومتصفح التطبيق وحظر الشبكة والأوفلاين وAndroid bundled-dist Chromium. commit الآلي التالي fbecaaeff55e1caa8afb948f645abacc57c86da1 غيّر فقط assets/ocgcore/duel.manifest.json وassets/ocgcore/duel.revision.

Benchmark #1669: 1,152/1,152 مباراة، 288 كتلة رباعية متناظرة، 8 Deck matchups، 6 جولات لكل مواجهة، صفر فشل وصفر رد مرفوض، ومتوسط 13.61 دوراً. نسب النقاط Easy 49.83%، Normal 49.83%، Hard 50.35%، Expert 50.00%. جميع فواصل الثقة الزوجية تضمنت الصفر. Fuzz نفّذ 100/100 مبارزة و41,243 ردّاً مقبولاً دون رفض/رد ناقص، مع صفر chain/field mismatch وصفر UID-move mismatch.

## تحسين AI إضافي ضمن commit المتابعة

1. Main Phase activation كان يستخرج قيمة الدفع الثابت فقط، فيما chain policy يستخرج الدفع الثابت ونصف LP. تمت مواءمتهما عبر cpuLifePointCost، مع الاستثناء القائم لـupkeepCost حتى لا تُعامل الرسوم الدورية كتكلفة تفعيل فورية.
2. أضيفت اختبارات حماية حد 1000 LP عند الدفع بنصف 1500 (يترك 750 فيرفض)، ونصف 8000 (يترك 4000 فيسمح).
3. توسّع Benchmark من 8 إلى 16 زوج Deck منفصلاً دون إعادة استخدام أي Deck في أكثر من مواجهة، مع بقاء 6 مقارنات صعوبة و6 جولات لكل مواجهة؛ 2,304 مباراة و576 كتلة متوقعة. نجاح الاختبار البرمجي لا يكفي؛ تنتظر النتيجة الفعلية CI التالي.

## CI #1670 — تحقق 16 مواجهة ونتيجة التدرج

- التشغيل: [CI #1670](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53209407333)، SUCCESS، 36/36 خطوة.
- كود/اختبارات HEAD: `60fbcfffd62d44791645b3e5a5e924ee08a8b291`. حزمة OCGCore الآلية التالية هي `ff03dec8c0bbe391fddd5c641591eef00463d93d` وتقتصر على manifest/revision.
- Artifact: [18430520093](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53209407333/artifacts/18430520093)، ويحتوي `ocgcore-cpu-benchmark.json` و`ocgcore-fuzz.json` ومصفوفة رسائل OCGCore ونتائج اختبارات المتصفح.
- 2,304/2,304 مباراة، 16 مواجهة Deck، 6 جولات، 6 أزواج، 576 كتلة متناظرة، صفر فشل، صفر رد مرفوض، ومتوسط 15.97 دورًا.
- النتائج: Easy 50.78% [48.87–52.60]، Normal 51.48% [49.83–53.21]، Hard 48.87% [47.40–50.35]، Expert 48.87% [47.22–50.52]. جميع فواصل فروق الأزواج تشمل الصفر؛ ترتيب المستويات غير مثبت، وNormal أعلى وصفياً من Hard/Expert.
- Fuzz: 100 مبارزة مكتملة؛ 41,243/41,243 رد مقبول؛ صفر unanswered/rejected؛ 41,343 لقطة؛ صفر اختلاف في chain snapshots أو UID move أو field projection. ثلاث جلسات لم تنته إلا عقب WIN نهائي.

## قرار مؤقت: AI-first validation profile

بناءً على طلب المستخدم بتاريخ 2 يناير 2027، يجري تركيز التطوير والـCI التالي مؤقتاً على قرارات CPU/OCGCore. أصبح المسار الافتراضي للـpush والـPR هو `ai-focus`، ويحتفظ باختبارات الوحدة، وself-check، وتكامل OCGCore، وFuzz، وBenchmark الرباعي، ومصفوفة رسائل/مطالبات المحرك.

تؤجل إلى مرحلة لاحقة ولا تُلغى:
- اختبارات المتصفح وPlaywright، بما فيها Phaser وDeckEditor desktop/mobile ومسارات Settings/Duel.
- واجهة المجموعات/إدارة مجموعات Deck وكل قبول UI المرتبط بها.
- الاستيراد والتصدير والحذف في DeckEditor.
- اختبارات صور البطاقات، offline browser/network-denial، وAndroid WebView bundled-dist في Chromium.
- أي بناء/تثبيت APK أو قبول على جهاز Android فعلي؛ ملاحظة: CI #1670 لم ينفذ APK فعلياً، بل نفّذ bundled-dist على Chromium فقط.
- فحوص الموارد المحلية وواجهة Worker وcard-coverage manifest.

لا تُحذف أو تُحوّل المهام المؤجلة إلى DONE. إعادة التشغيل الكامل متاحة في أي وقت من `workflow_dispatch` باختيار `profile=full`. بعد اكتمال مرحلة الذكاء وقبل الدمج أو الإصدار، يجب تشغيل `full` وإعادة فتح جميع عناصر التأجيل. لإعادة الوضع الافتراضي الكامل لتشغيلات push/PR، غيّر `quality_profile='ai-focus'` المؤقت داخل `.github/workflows/quality-gates.yml` إلى `full`، ثم احذف/أغلق هذا القرار المؤقت بعد التحقق.

## العمل الذكي التالي — ترتيب تشخيصي

1. إضافة decision trace داخلي لنتائج benchmark: نوع المطالبة، المرشحين القانونيين، الاختيار، سبب التقييم، سياق الملعب/السلسلة العام، ومؤشرات نتيجة القرار. لا تُسجل أسرار اليد أو البطاقات المغلقة للمنافس.
2. تحليل خيارات المجموعات والمواد و`SELECT_SUM`/ `SELECT_TRIBUTE`/ `SELECT_CARD` بحسب قيمة المواد والخطة اللاحقة، مع اختبارات Core أصلية أو مصادر رسمية؛ لا نختلق حالة إلزامية لإغلاق TASK-003.
3. تخفيض التفعيلات عديمة القيمة أو المتأخرة من خلال تقييم تأثيرات السلسلة والتهديدات الظاهرة وLP، وليس عبر عدد تفعيلات مستهدف.
4. تحسين تخطيط Main Phase وتسلسل المعارك، ثم بحث أعمق مضبوط للـHard/Expert.
5. تقييم كل تعديل على 16 matchup على الأقل مع بذور إضافية، وإظهار فواصل الثقة والوقت/الذاكرة قبل اعتماد التفوق.

**حد الإثبات:** Benchmark الحالي دليل قياس داخلي فقط؛ لا يمثل لاعبين بشريين أو خصوماً خارجيين أو أجهزة Android، ولا يثبت أن Expert هو أقوى ملف.


## ربط تقييم مواد الاختيار بمسار CPU الطبيعي — 2 يناير 2027

أظهر تتبع الاستدعاء أن `configureCpuSelection` كان ينفذ فقط داخل `fallback()`، أي بعد رفض إجابة، ولم يكن يُنفذ في المسار المعتاد `answer()`. ونتيجة ذلك لم تدخل تكلفة فرصة المادة وفائض مساهمة `SELECT_SUM` أو `SELECT_TRIBUTE` في اختيار CPU المعتاد؛ وبقيت الاستجابة غير المقيّمة تتجه إلى أقصر مجموعة قانونية/أول مجموعة قانونية.

أضيف تركيب الأوزان عند بناء قرار CPU في `answer()`، قبل اختيار الرد، مع عدم المساس بطلبات اللاعب البشري. أضيف اختبار integration من خلال استدعاء مسار `answer()` الفعلي برسائل adapter محددة: حالة Tribute وحالة Exact SELECT_SUM، واختبار قبول كل من الردين عبر `validResponseFor`. المواد والبطاقات المختارة كلها ضمن المرشحين المقدمين؛ لم تُنشأ مواقع أو مؤشرات جديدة.

**حدود هذا الإصلاح:** الاختبار يثبت أن الـscorer صار فعالاً في المسار الطبيعي مع رسائل synthetic؛ لا يثبت وجود حالة رسمية Mandatory `selects_must` أو صحة كل نص تأثير. لا يُغلق TASK-003. يلزم CI AI-focus على commit الإصلاح لمراجعة unit/integration/Fuzz/benchmark.


## CI #1673 — تحقق إصلاح تقييم المواد ونتائج Benchmark

- [CI #1673](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53228591866): SUCCESS على HEAD `89db3018da63a238ec4fa1adf02b562bf76665a8`. نجحت الوحدة، فحص المشروع، تكامل OCGCore، Fuzz، Benchmark ومصفوفة المطالبات؛ وتخطت خطوات `full` المؤجلة.
- commit بيانات OCGCore الآلي `fa9abca8425a063763f7e79f7df4bf6286b12248` غيّر فقط `assets/ocgcore/duel.manifest.json` و`assets/ocgcore/duel.revision`.
- Artifact [18437236973](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53228591866/artifacts/18437236973): benchmark + fuzz + OCG message matrix.
- 2,304/2,304 مباراة، 16 matchup، 576 mirrored blocks، صفر فشل/رد مرفوض، متوسط 15.61 دور.
- النتائج: Easy 48.87% [46.79–50.95]، Normal 50.35% [48.61–52.08]، Hard 50.61% [49.13–52.08]، Expert 50.17% [48.52–51.82]. فروق المقارنة الستة كلها بفواصل تشمل الصفر؛ التدرج غير مثبت.
- Fuzz: 100 مبارزة، 42,630 prompt/response، 0 unanswered/rejected، 42,730 snapshots، 0 chain mismatch، 0 UID move mismatch، 0 field projection mismatch. الستة التي لم ترسل CHAIN_END انتهت بعد terminal WIN فقط.
- الاختيار: 77 مطالبة SELECT_SUM في Benchmark عبر المستويات؛ الاختبار الجديد يتأكد أن اختيار SELECT_SUM وSELECT_TRIBUTE يأخذ تكلفة المادة في مسار `answer()` العادي ويظل validator-safe. TASK-003 يبقى OPEN لأن حالة mandatory أصلية لم تثبت.
- الأثر: Easy أقل وصفياً من Normal/Hard/Expert، وHard أعلى قليلاً من Expert، لكن لا يوجد فرق زوجي مثبت إحصائياً.

## تصحيح نطاق إعدادات الصعوبة بعد CI #1674

CI #1674 فشل في أربعة اختبارات داخل `tests/engine/ai.test.ts`: توقع tribute summon وNeos contact fusion وEasy set-monster وEasy defensive position، بينما AI اختار الانتقال إلى المرحلة. السبب المباشر أن `mainActionThreshold` حُذف من `CpuDifficultyProfile` رغم أن `AIController.main()` في `src/engine/ai.ts` يستخدمه لتهيئة baseline. عند إزالته تصبح المقارنة مع `undefined` دائماً false، فيمرر CPU بدلاً من تنفيذ الإجراء المتوقع. كذلك `chainThreshold` و`counterTrapPenalty` و`triggerThreshold` مستهلكة في AIController chain/trigger logic.

هذا خطأ في نطاق التدقيق السابق: تمت مراجعة المستهلكين ضمن OCGCore native فقط ولم تُراجع كل مستهلكات profile عبر محرك duel script. تم إرجاع الحقول والقيم الأصلية، وإضافة اختبارات تغطي عقودها:
- `mainActionThreshold`: 50 / 50 / 50 / 50.
- `chainThreshold`: 100 / 300 / 500 / 500.
- `counterTrapPenalty`: 0 / 150 / 400 / 400.
- `triggerThreshold`: 0 / 50 / 150 / 150.
- `counterTrapReserveThreshold`: 0 / 500 / 1200 / 1200.

لا يُنسب سبب الفشل إلى OCGCore أو تصحيح Benchmark. تغيير وصف Benchmark إلى 16 مواجهة يبقى صالحاً. يجب إعادة AI focus على الإصلاح واستهداف نجاح `tests/engine/ai.test.ts` قبل أي تعديل إضافي.


## CI #1675 — استعادة إعدادات المحركين وقياس AI-focus (2 يناير 2027)

[CI #1675](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53230566462) اكتمل **SUCCESS** على كود/اختبارات HEAD `3c4173d987a6a4dbc543822df23d17856b4a558e`. نجحت وظائف نطاق التغيير، وسجلات المشروع، واختبارات الوحدة، وفحص المشروع، وتكامل OCGCore/Duel، وFuzz، وBenchmark، ومصفوفة الرسائل. تخطت الخطوات المشروطة بملف `full` كما هو مقرر مؤقتاً. بعد النجاح أودع GitHub Actions بيانات OCGCore المولّدة في `00e178b6fd29f42305c2b5a6fdb89f87260f3f9a`، واقتصر هذا commit الآلي على `assets/ocgcore/duel.manifest.json` و`assets/ocgcore/duel.revision`.

**Benchmark:** 2,304/2,304 مباراة مكتملة، 16 مواجهة Deck، 6 جولات، 6 أزواج صعوبة، 576 كتلة رباعية متناظرة، صفر فشل وردود مرفوضة، ومتوسط 15.61 دورًا.

| المستوى | Score rate | 95% CI كتلي | متوسط القرار | P95 |
|---|---:|---:|---:|---:|
| Easy | 48.87% | 46.79–50.95% | 0.2708 ms | 1.0996 ms |
| Normal | 50.35% | 48.61–52.08% | 0.2736 ms | 1.0983 ms |
| Hard | 50.61% | 49.13–52.08% | 0.2722 ms | 1.0971 ms |
| Expert | 50.17% | 48.52–51.82% | 0.2705 ms | 1.0968 ms |

فروق المقارنة المقترنة A−B: Easy−Normal −5.73pp [−13.02,+1.56]؛ Easy−Hard −1.56pp [−8.33,+5.21]؛ Easy−Expert +0.52pp [−7.29,+8.33]؛ Normal−Hard −2.60pp [−7.81,+2.60]؛ Normal−Expert −1.04pp [−6.25,+4.17]؛ Hard−Expert −0.52pp [−4.17,+2.60]. جميع فواصل الثقة تشمل الصفر؛ التدرج بين الصعوبات لم يثبت إحصائياً، ولا يجوز اعتبار تقدم Hard/Expert مؤكداً من هذه العينة.

**Fuzz:** 100/100 مبارزة مكتملة، 42,630 مطالبة واستجابة مقبولة، صفر رفض أو رد ناقص، 42,730 لقطة حالة، 4,125 رابط سلسلة مفحوص، 4,021 تحقق هوية UID، 1,360,987 بطاقة مسقطة، وصفر اختلافات في حالة الحقل أو السلسلة أو هوية البطاقات. ست جلسات سلسلة لم تصل إلى CHAIN_END إلا بعد فوز نهائي؛ لا توجد جلسة غير منتهية قبل نهاية غير نهائية.

**مدخلات القرار:** مطالبات `SELECT_UNSELECT_CARD` في Benchmark = Easy 932، Normal 977، Hard 852، Expert 864 (المجموع 3,625)، مقابل 77 مطالبة `SELECT_SUM`. يبين ذلك أن تحسين مجموعة `SELECT_UNSELECT_CARD` يغطي عدداً أكبر بكثير من قرارات CPU في المعيار الحالي.

**نطاق الإعدادات:** استعادة `mainActionThreshold` و`chainThreshold` و`counterTrapPenalty` و`triggerThreshold` اجتازت اختبارات `AIController` الأربعة التي فشلت في #1674؛ يظل سجل الفشل وتصحيحه محفوظاً في قسمه السابق.


## CI #1675 — نتيجة استعادة إعدادات CPU

- [CI #1675](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53230566462): SUCCESS على HEAD `3c4173d987a6a4dbc543822df23d17856b4a558e`. نجحت وظائف نطاق التغيير، سجلات المشروع، الوحدة، self-check، OCGCore integration، Fuzz، Benchmark ومصفوفة الرسائل؛ وتخطت خطوات `full` المؤجلة.
- auto-bundle commit `00e178b6fd29f42305c2b5a6fdb89f87260f3f9a` غيّر فقط manifest/revision.
- Artifact [18438179117](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53230566462/artifacts/18438179117).
- 2,304/2,304 مباراة، 16 matchup، 576 mirrored blocks، 0 فشل/رفض، متوسط 15.61 دورًا.
- Score rate: Easy 48.87% [46.79–50.95]، Normal 50.35% [48.61–52.08]، Hard 50.61% [49.13–52.08]، Expert 50.17% [48.52–51.82]. جميع فواصل المقارنة الستة تشمل الصفر؛ الفارق المقترن Hard−Expert = −0.52pp [−4.17,+2.60].
- Fuzz: 100 مبارزة، 42,630 prompt/response، صفر unanswered/rejected؛ 42,730 snapshots، صفر field/chain/UID mismatch؛ ست جلسات سلسلة غير منتهية بعد terminal WIN فقط.
- توزيع prompts: `SELECT_UNSELECT_CARD` = 932/977/852/864 (Easy/Normal/Hard/Expert)، بينما `SELECT_SUM` = 23/17/17/20. الأولوية التالية اختيار المجموعات متعددة الخطوات لا الاقتصار على SELECT_SUM.
- نجحت اختبارات AIController التي كشفت الحذف السابق؛ أعيدت الحقول المشتركة مع توثيق مستهلكيها.

## إصلاح الاختيار العام لمجموعات SELECT_UNSELECT_CARD

يضيف التغيير الحالي اختيار المرشح ذي أقل تكلفة فرصة من قائمة `select_cards` الحالية التي أعادها Core، ويعطي تكلفة سالبة لاستهلاك مورد الخصم عندما يكون ذلك ضمن المرشحين القانونيين، ويرجع إلى `index=null` عند `can_finish=true` لتجنب إضافة مواد غير لازمة بسبب ضوضاء Easy. لا يلمس `unselect_cards` التي تم اختيارها فعلاً، ولا يخترع بطاقة/مؤشر، ولا يتجاوز Core validator. منطق Power Bond/Chimeratech Overdragon يبقى خاصاً لاحتياجه تقدير هجمات إضافية واحتياط LP؛ ومسار تكلفة الهجوم لا يمر عبر الترتيب العام.

اختبارات الوحدة تغطي ترتيب التكلفة، اختيار مورد الخصم، التعادل، القيم غير المنتهية/الفارغة. واختبار تكامل CPU adapter يستدعي `OcgDuel.answer()` العادي برسالة كل نوع ويتحقق من `validResponseFor`. هذه الاختبارات adapter-level، ولا تدعي بحد ذاتها أن كل تأثير يستخدم `SELECT_UNSELECT_CARD` هو مادة استدعاء. يوجد اختبار Core رسمي منفصل `tests/integration/ocgcore-ritual-forced-material.test.ts` لحالة Ritual ذات مجموعة مواد إلزامية من الخصم؛ ولا يغلق هذا TASK-003 الخاص بـSELECT_SUM mandatory المصدرية.


## تصحيح نطاق سياسة SELECT_UNSELECT_CARD — 2 يناير 2027

أظهر التدقيق أن صيغة OCGCore `SELECT_UNSELECT_CARD` لا تعرّف وحدها غرض الاختيار: فهي تعرض بطاقات يمكن اختيارها وأخرى يمكن إلغاء اختيارها، وقد تكون العملية إجراء مواد أو اختياراً/تبديلًا عاماً. لذلك كان تعميم تكلفة الفرصة على كل مطالبة من هذا النوع أوسع من الأدلة المتاحة، رغم أن الفهارس المختارة تبقى ضمن قائمة Core.

التصحيح الحالي:
- يبقى تأكيد `index: null` فور `can_finish=true` لأن Core يعلن أن الإنهاء متاح، كما أن محول الاختيار يعرض Confirm في هذه الحالة.
- لا تُحسب تكلفة الموارد ولا تُفضّل بطاقة الخصم إلا إذا كان تأثير CPU النشط يصرّح بوضوح بإجراء استدعاء (Fusion/Ritual/Synchro/Xyz/Link Summon) ومواد/Tributes ذلك الإجراء.
- المطالبات غير المصنفة تعود إلى ترتيب خيارات Core الافتراضي؛ لا نستنتج من منطقة البطاقة أو متحكمها أن الاختيار مادة.
- يبقى مسارا Power Bond/Chimeratech Overdragon وتكلفة الهجوم المتخصصان قبل الفرع العام.

أضيفت اختبارات لوحدة تصنيف السياق، واختبارات Adapter لحالة غير مصنفة، ومواد Fusion مصنفة، ومرشح من الخصم، واختيار هدف إزالة غير مادي، والتأكيد عند `can_finish`. هذه اختبارات شكل/سياسة على محول CPU وتتحقق من `validResponseFor`؛ ولا تدعي وحدها أنها تغطي كل استدعاءات Lua/CDB أو كل دلالات بطاقات `SELECT_UNSELECT_CARD`. يلزم لاحقاً إضافة trace أصلي من Core لكل عائلة إجراء قبل توسيع التصنيف.


## CI #1678 - نتيجة AI-focus بعد تقييد SELECT_UNSELECT_CARD (2 يناير 2027)

CI #1678 (https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53233625211) اكتمل SUCCESS على HEAD 6eb826a40fe97806ee6609bd26b96a969c5da5be. نجحت اختبارات الوحدة، self-check، تكامل OCGCore والمبارزات، Fuzz، Benchmark، ومصفوفة الرسائل. تخطت مهام المتصفح وAndroid WebView/offline وDeckEditor IO بسبب ملف ai-focus المؤقت؛ لا تعني علامة Skip أن هذه الاختبارات أُزيلت.

**Benchmark:** 2,304/2,304 مباراة، 16 مواجهة Deck، 6 جولات لكل مواجهة، 576 كتلة رباعية متناظرة، جميع المقاعد والبدايات متوازنة، متوسط 15.61 دورًا، صفر مباراة فاشلة وصفر رد مرفوض.

| المستوى | النتائج (فوز/خسارة/تعادل) | Score rate | 95% CI كتلي | متوسط زمن القرار | P95 |
|---|---:|---:|---:|---:|---:|
| Easy | 567/585/0 | 49.22% | 47.14-51.22% | 0.2845 ms | 1.1316 ms |
| Normal | 572/578/2 | 49.74% | 48.00-51.39% | 0.2863 ms | 1.1288 ms |
| Hard | 583/568/1 | 50.65% | 49.13-52.17% | 0.2831 ms | 1.1252 ms |
| Expert | 580/571/1 | 50.39% | 48.83-52.04% | 0.2818 ms | 1.1255 ms |

فروق المقارنة المقترنة A-B: Easy-Normal -3.13pp [-10.42,+3.65]؛ Easy-Hard -1.56pp [-8.33,+5.21]؛ Easy-Expert 0.00pp [-7.29,+7.29]؛ Normal-Hard -2.86pp [-8.33,+2.34]؛ Normal-Expert -1.82pp [-7.03,+3.13]؛ Hard-Expert -0.52pp [-4.17,+2.60]. جميع الفواصل تشمل الصفر؛ لا يوجد إثبات إحصائي لترتيب الصعوبات، وExpert لم يتجاوز Hard في هذه العينة. لا تُعدّل الأوزان لمجرد فرض تدرج شكلي.

**حجم نقاط القرار:** ظهرت 125,932 مطالبة SELECT_IDLECMD عبر المستويات الأربعة (31,148 / 31,799 / 31,315 / 31,670)، مقابل 3,623 مطالبة SELECT_UNSELECT_CARD و77 مطالبة SELECT_SUM. يجعل ذلك جودة Main Phase أولوية أعلى من تحسين نوع اختيار نادر. كما ولّدت مصفوفة OCGCore 94 نوع رسالة، منها 13 نوعًا تتطلب مراجعة handler؛ هذه قائمة تدقيق وليست كلها أخطاء مثبتة.

### تصحيح تقييم المعركة ضد الوحوش غير القابلة للتدمير

كان تقييم القتال يمنح مكافأة إزالة الوحش اعتمادًا على ATK/DEF فقط، ولم يستبعد النص المعروف Cannot be destroyed by battle أو قاعدة battleImmune. قد يتوقع مخطط تسلسل الهجمات إزالة هدف محمي ويمنحه قيمة إزالة غير صحيحة.

أضيف تقييم مشترك قابل للاختبار لنتيجة المعركة وتوقع إزالة الهدف:
- لا يفحص هوية الوحش إذا كان مقلوبًا.
- لا يحسب الوحش المحمي كهدف سيغادر الملعب.
- يحسب ضرر المعركة فقط إذا كان الهدف المحمي في وضع الهجوم، أو إذا كان المهاجم يسبب ضرر اختراق ضد هدف محمي في وضع الدفاع.
- لا يكافئ تعادل ATK الذي يدمّر مهاجمنا ويبقي الوحش المحمي.
- يحافظ على أهداف Core القانونية ويفصل بين إلحاق الضرر وإزالة الوحش.

الاختبارات تغطي حماية النص وقاعدة battleImmune، هدف ATK محمي، هدف DEF محمي، الاختراق، التعادل، والبطاقات المقلوبة. تعتمد السياسة على الحماية الصريحة في نص/بيانات البطاقة؛ حماية التأثير الديناميكية المعقدة التي لا تظهر في نص الهدف ما زالت تتطلب سياق Core كاملًا.

### الخطوة التالية

تحسين تقييم Main Phase لأنها أكثر مسارات الاختيار تكرارًا في القياس، مع تسجيل سبب القرار والخيارات القانونية والنتيجة على حالة الحقل. بعد ذلك نزيد جولات Benchmark أو نوسّع مواجهات Deck قبل إعادة معايرة المستويات؛ لا يوجد حتى الآن دليل إحصائي كافٍ على أن Expert أقوى من Hard.


## CI #1679 - Battle protection correction and AI-focus results (2 January 2027)

[CI #1679](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53302404600) completed **SUCCESS** on source HEAD `9d80747add54c8913cc73c459ca6f51f4f5cefb9`. Unit tests, project self-check, OCGCore/duel integration, 100-duel prompt/response Fuzz, the four-level Benchmark and OCGCore message matrix all passed. Full browser/offline/Android WebView/import-export steps were skipped under the temporary `ai-focus` profile.

**Benchmark:** 2,304/2,304 games completed, 16 deck matchups, six rounds per matchup, 576 mirrored blocks, average 15.31 turns, zero failures and zero rejected responses.

| Level | Wins / losses / draws | Score rate | 95% block CI | Mean decision time | P95 |
|---|---:|---:|---:|---:|---:|
| Easy | 562 / 590 / 0 | 48.78% | 46.61-50.87% | 0.2792 ms | 1.1253 ms |
| Normal | 579 / 571 / 2 | 50.35% | 48.61-52.08% | 0.2811 ms | 1.1243 ms |
| Hard | 580 / 571 / 1 | 50.39% | 48.78-51.95% | 0.2791 ms | 1.1194 ms |
| Expert | 581 / 570 / 1 | 50.48% | 48.78-52.21% | 0.2800 ms | 1.1220 ms |

Paired score differences A-B: Easy-Normal -5.73pp [-13.02,+1.56]; Easy-Hard -2.08pp [-9.38,+5.21]; Easy-Expert +0.52pp [-7.29,+8.33]; Normal-Hard -1.82pp [-7.29,+3.65]; Normal-Expert -1.82pp [-7.29,+3.65]; Hard-Expert -1.56pp [-5.21,+1.56]. Every interval includes zero; the ordering is descriptive, not statistically established. Expert only marginally exceeded Hard in this sample.

**Decision volume:** 124,103 `SELECT_IDLECMD` prompts (30,552 / 31,081 / 31,008 / 31,462 by Easy/Normal/Hard/Expert), versus 3,235 `SELECT_UNSELECT_CARD` and 77 `SELECT_SUM`. Main Phase scoring is therefore the next measurement priority.

### Main Phase decision telemetry

Added an opt-in `onCpuIdleDecision` observation hook. With no observer installed, it returns before building telemetry records. When enabled, it reports only the exact Core-offered `SELECT_IDLECMD` choices, their base heuristic scores, action kinds, visible card codes, chosen rank, and score gap from the best base-scored option. The benchmark aggregates counters per difficulty/action and does not retain per-decision traces.

The reported gap is **not a rules-level regret or proof that another move would win**: Easy and Normal add difficulty noise after the base scores, and scores are heuristic estimates. This instrumentation is meant to expose whether the policy selects a lower-ranked base choice and which action classes account for that gap before modifying Main Phase strategy. The benchmark now asserts that observer counts match accepted `SELECT_IDLECMD` responses when no response was rejected.

The battle-plan adapter also avoids reading ATK/DEF from facedown targets while preparing candidate metadata. This complements the face-down short-circuit in battle outcome evaluation.

### Next step

Run the expanded AI-focus Benchmark with Main Phase telemetry, inspect average score gaps/ranks and action families by difficulty, then choose one high-frequency action class for a targeted strategy improvement with a before/after paired Benchmark. Do not adjust profile weights merely to create a monotonic result.


## تجربة معايرة ضوضاء Easy بعد رصد Main Phase - 2 يناير 2027

أظهرت بيانات CI #1680 أن Easy اختار خياراً أقل من أعلى درجة أساسية في 3.67% من قرارات Main Phase (1,122 من 30,552)، بمتوسط فجوة 0.0296. لدى Normal كانت النسبة 0.85% من 31,081، بينما Hard وExpert اختارا أعلى درجة أساسية في جميع قراراتهما لأن ضوضاء الترتيب لديهما صفر.

لذلك أُجريت تجربة واحدة محدودة:
- خفض `scoreNoise` في Easy من 1.5 إلى 0.75.
- إبقاء ضوضاء Normal عند 0.5 وHard/Expert عند صفر.
- لم تتغير أوزان الموارد/التهديد/التآزر/المستقبل، ولا ميزانيات البحث أو `selectionSlack` أو قواعد الاستجابة.
- أُحدّث اختبار `cpuScore` ليثبت أن Easy ما زال يملك تبايناً محدوداً حول الخيار الأفضل، لكن بمدى أضيق من السابق.

هذا ضبط تجريبي وليس ادعاءً بأن نسبة الفوز تحسنت. يجب مقارنة تشغيل Benchmark الجديد بنفس 2,304 مباراة و16 مواجهة و576 كتلة متناظرة قبل تثبيت التغيير. كما أن فجوة الدرجة تقدير heuristic وليست خسارة استراتيجية مثبتة.

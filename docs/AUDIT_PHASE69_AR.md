# تقرير المرحلة 69 — DECK_TOP Runtime مع Deck reversal

**التاريخ:** 25 نوفمبر 2026 (بتوقيت بغداد)  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit النهائي المختبر:** `16a6ac30dfb6cce177141b7ef018a2eb30eba86c`  
**Commits الاختبار:** `a580de0cf04985b2a323133e25610fb4dc98b787` ثم `16a6ac30dfb6cce177141b7ef018a2eb30eba86c`  
**CI:** [Run #399 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45682069338)  
**Artifact:** [card-coverage-manifest — 15053574838](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45682069338/artifacts/15053574838) — 283,575 bytes  
**نوع التغيير:** Regression Integration + توثيق؛ لا تغيير في كود الإنتاج.

## 1. السؤال

هل يصدر OCGCore المثبت رسالة `DECK_TOP` حقيقية عندما يصبح أعلى Deck معروفاً للاعبين بسبب Deck reversal، وهل يحافظ Adapter على عدّ Deck دون اختلاق هوية لبطاقات Deck المخفية؟

الاختبار الاصطناعي السابق في `tests/engine/ocgcoreProjection.test.ts` كان يثبت فقط أن `REVERSE_DECK` و`DECK_TOP` لا يغيران Deck placeholders. لم يكن ذلك إثباتاً لرسالة Runtime أو للبطاقة العليا التي يكشفها Core.

## 2. اختيار البطاقة ومصدر التنفيذ

استخدم الاختبار **Convulsion of Nature** (Passcode `62966332`) من حزمة Project Ignis المثبتة، بالـscript الأصلي دون استبدال:

- `Duel.EnableGlobalFlag(GLOBALFLAG_DECK_REVERSE_CHECK)`
- `Effect.CreateEffect(c)` مع `EFFECT_REVERSE_DECK`

يتحقق الاختبار من وجود هذين المسارين داخل السكربت قبل بدء المبارزة. يعمل OCGCore/WASM المثبت على `MODE_GOAT` وبيانات CDB/Lua المولدة من الإصدارات المثبتة. لم يُعدل Core أو CardScripts أو Parser.

## 3. تصميم Regression

- P0 يملك Convulsion of Nature في يده ويبدأ به دوره.
- يحتوي Deck P0 على نسخ متطابقة من Blue-Eyes White Dragon، وDeck P1 على نسخ متطابقة من Dark Magician، حتى تكون هوية البطاقة العليا قابلة للمقارنة دون افتراض ترتيب عشوائي.
- يختار سائق الاختبار تفعيل Convulsion من Main Phase prompt حقيقي.
- يلتقط `observe(duel)` رسائل Core الخام، ويحيط `sync()` ليقارن `session.field().players[].deck_size` مع عدد Deck placeholders في Adapter.
- يظل Deck في نموذج Adapter placeholders opaque؛ لا يطلب الاختبار كل بطاقات Deck ولا يستخرج هويات مخفية من Query شامل.

## 4. النتيجة الحية

CI #399 شغّل الاختبار بنجاح:

1. سائق الاختبار فعّل Convulsion of Nature عبر prompt.
2. أصدر Core رسالة `REVERSE_DECK`.
3. أصدر Core رسالتَي `DECK_TOP` بعد العكس، واحدة لكل من P0 وP1.
4. `player` في الرسالة حدد Deck صاحب البطاقة، و`code` طابق Passcode البطاقة العليا الخاصة بذلك اللاعب في الإعداد المحدد.
5. `count=0` في رسالتي التحديث الأوليتين.
6. `position=FACEDOWN_DEFENSE` في الرسالتين: هذه هي الوضعية الفيزيائية للبطاقة، ولا تعني أن هوية أعلى Deck ظلت مخفية؛ الـDeck reversed يجعل أعلى بطاقة معلنة بموجب رسالة Core.
7. Deck sizes في Core وAdapter بقيت متطابقة في snapshots. أُصلح الاختبار ليقارن snapshot قبل `REVERSE_DECK` وبعده بدلاً من افتراض أن العدد سيكون دائماً 20 بعد سحب البداية.
8. لم تسجل حالة rejected response في المبارزة.

**الاستنتاج:** Core يرسل هوية أعلى Deck لكل لاعب في حالة Convulsion/Deck reversal التي اختبرناها. لا يوجد دليل هنا على ضرورة تغيير deck placeholders أو استعلام كل Deck.

## 5. فشل #398 وإصلاح Driver الاختبار

- [CI #398](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45681666602) نجح في Unit **838/838** وSelf-check **60/60**، لكن Integration كان **109/110**.
- Regression الجديد مرّ فيه قبل الفشل: تفعيل Convulsion، رسالة `REVERSE_DECK`، رسالتا `DECK_TOP`، player/code/position، Deck count consistency، وعدم وجود ردود مرفوضة.
- الفشل الوحيد كان Assertion يطلب snapshot فيه Deck size = 20. السحب الافتتاحي يعني أن هذا الافتراض غير صالح عند وقت Snapshot؛ لم يكن اختلاف Core/Projection.
- Commit `16a6ac30dfb6cce177141b7ef018a2eb30eba86c` استبدل الافتراض بمقارنة Core/Projection قبل reversal وبعده. لم يُحذف أي Assertion لرسائل Core أو الهوية.

## 6. التحقق النهائي — CI #399

[CI #399](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45682069338) نجح بالكامل على Commit `16a6ac30dfb6cce177141b7ef018a2eb30eba86c`:

- Unit **838/838**.
- Project Self-check **60/60**؛ P0=34 وP1=26 و0 draws.
- OCGCore Integration **110/110**.
- Fuzz **100/100** مبارزة؛ **70,486/70,486** رد Prompt مقبول؛ صفر rejected/unanswered؛ 70,586 snapshots؛ 7,111 UID MOVE checks؛ 2,856,506 projected-card checks؛ صفر UID/field mismatch.
- Chain differential: Core **6,991** unresolved = Projection **6,991** active؛ صفر active-link mismatch، و35 raw-history differences بسبب solved links المحتفظ بها حتى `CHAIN_END`.
- LP: 74 negative snapshots عولجت ضمن المقارنة signed32/clamp دون mismatch.
- CPU Benchmark **100/100** مبارزة مكتملة، 50/50 زوجاً صالحاً، Hard 81/19 وNormal 19/81؛ متوسط القرار 0.3345ms/0.2874ms وp95 1.1327ms/1.1302ms. هذه أرقام داخلية فقط.
- Production Build وCard Manifest **3,208** بطاقة وOCGCore Message Matrix **94** نوعاً/17 review_required ورفع Artifact نجحت.
- تحذيرات Vite غير المانعة المعروفة ما زالت ظاهرة: JSON import دون attributes وchunks أكبر من 500 kB.

## 7. حدود الاستنتاج وما بقي مفتوحاً

**مغلق:** Runtime contract لـ`DECK_TOP` في حالة Deck reversed باستخدام Convulsion of Nature الأصلية، مع تأكيد البطاقتين العليا لكلتا المبارزتين/اللاعبين وفق الرسالة.

**لم يُغلق بعد:**

- الحالة الأخرى التي يرسل فيها Core `DECK_TOP` عندما تكون البطاقة العليا face-up دون Deck reversal.
- دلالة `count` غير الصفرية وتسلسل تحديثات أعلى Deck بعد DRAW أو سحب/إزالة/تغيير بطاقة أعلى Deck.
- سياسة إبطال/تحديث أعلى Deck المعروضة بعد تغير صلاحية الكشف.
- Adapter: `src/ocgcore/duel.ts` ما زال يتجاهل `DECK_TOP`، و`DuelScene` تعرض Deck count فقط.
- Browser/Phaser visual E2E لم يُنفذ؛ لا نزعم أن البطاقة العليا أصبحت معروضة في اللعبة.

لا تحول Deck placeholders إلى بطاقات بهويات دائمة، ولا تستعلم عن كامل Deck. أي عرض مستقبلي يجب أن يعتمد فقط على رسائل Core المعلنة، وأن يحافظ على خصوصية بقية البطاقات.

## 8. المهمة التالية — P1-02b

راجع دلالة Writer/Parser لحقل `count` ورسائل `DECK_TOP` مع DRAW/حركة أعلى Deck وإزالة reversal. بعد إثبات دورة الحياة، أضف state مستقلة للبطاقة العليا المعلنة وعرضاً عاماً مضبوطاً، دون تغيير بنية Deck placeholders. Regression يجب أن يثبت:
- Convulsion reversal للاعبين.
- بطاقة عليا face-up دون reversal، إن توفر سكربت/بطاقة أصلية في البيانات المثبتة.
- تحديث/إبطال top-card state عند DRAW أو تغير أعلى Deck حسب رسالة Core.
- عدم كشف أي Passcode إذا لم يرسله Core.
- عدم كشف كامل Deck أو هوية البطاقات المخفية.

بعد ذلك Unit ثم Integration ثم Fuzz ثم CI كامل، ثم Browser/Phaser visual E2E. لا تغيير إنتاجي في المرحلة 69 نفسها.

PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ `main` بقي على `dea523b07dc69c222358606f8c5887d98094d956`.

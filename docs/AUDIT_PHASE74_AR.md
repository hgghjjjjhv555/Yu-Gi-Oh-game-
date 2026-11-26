# تقرير تدقيق المرحلة 74 — ANNOUNCE_RACE عبر The Regulation of Tribe الأصلية

آخر تحديث: 2026-11-26 (بتوقيت بغداد)  
الفرع: `audit/engine-quality-roadmap-20261123`  
Commit الاختبار النهائي: [`ed5cd15555ee0eb22b00ac5c368a90300bee623b`](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/ed5cd15555ee0eb22b00ac5c368a90300bee623b)  
CI: [#438 — نجاح كامل](`https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350`)  
Artifact: [card-coverage-manifest #15102460825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350/artifacts/15102460825)

## 1. الهدف وسبب الاختيار

كان `ANNOUNCE_RACE` يملك فرع Adapter واختبار Unit في `src/ocgcore/choices.ts` و`tests/engine/choices.test.ts`، لكنه لم يكن يملك اختبار OCGCore Integration حيّاً في مجموعتي التكامل اللتين تمت مراجعتهما. هذه فجوة Runtime رغم أن صف Message Matrix الساكن يعرض:

- `prompt_case=true`
- `test_reference=true`
- `status=prompt_adapter`
- `review_required=false`

وهذا يوضح أن عدم وجود `review_required` أو وجود مرجع اختبار ساكن لا يساوي برهاناً على أن Core أصدر الرسالة وقَبِل استجابة Adapter في مبارزة حقيقية.

اختيرت The Regulation of Tribe لأنها موجودة فعلاً في Runtime catalog، والـCDB، وBundle السكربتات المثبتة؛ ويستدعي سكربتها الأصلي `Duel.AnnounceRace(tp,1,RACE_ALL)`.

## 2. تتبّع مصدر الرسالة والبروتوكول

**بطاقة وسكربت أصليان**

- The Regulation of Tribe — Passcode `296499`، ملف السكربت `c296499.lua`.
- الاختبار يتحقق من أن `codeFor(regulation)` يساوي `296499` وأن Bundle تحتوي السكربت الأصلي الذي يتضمن `Duel.AnnounceRace(tp,1,RACE_ALL)`.
- مصدر السكربت: [ProjectIgnis/CardScripts — official/c296499.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c296499.lua)، revision المثبت `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

**Core Writer**

- المصدر: [ygopro-core/playerop.cpp](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp)، revision `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- Processor `AnnounceRace` يرسل `MSG_ANNOUNCE_RACE` مع اللاعب والعدد وقناع الأعراق `u64`.
- بعد الرد، يتحقق Core من أن القناع لا يتجاوز الأعراق المتاحة وأن عدد البتات المختارة يساوي `count`. الرد غير القانوني يؤدي إلى `RETRY`. الرد القانوني ينتج `HINT_RACE` بالقناع المقبول.

**Wrapper Parser/Serializer**

- Wrapper المثبت: [ocgcore-wasm](https://github.com/n1xx1/ocgcore-wasm/tree/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1)، revision `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Parser يقرأ `player` و`count` وقناع `available` ذي 64 bit؛ Serializer يجمع race bits المختارة في قيمة `u64` للاستجابة.

## 3. اختبار Runtime المضاف

أضيف اختبار واحد:

`The Regulation of Tribe announces Dragon through the live Core and blocks only Dragon attacks`

المسار داخل `tests/integration/ocgcore-runtime-gaps.test.ts`. لا يستخدم Lua fixture للبطاقة ولا يبدّل سكربتها الأصلي.

**تهيئة الحالة**

- The Regulation of Tribe في SZONE للاعب Core 1.
- Blue-Eyes White Dragon وBattle Ox على MZONE للاعب Core 1 بوضع هجوم.
- يبدأ Core player 0 أولاً، كي لا يمنع قيد الهجوم في أول دور اختبار الوحوش على اللاعب Core 1 في دوره.
- يفعّل الاختبار البطاقة من prompt حقيقي، ثم يختار Dragon من قائمة الأعراق.

**Assertions التي نجحت**

1. Core يصدر Prompt واحداً من نوع `ANNOUNCE_RACE` للاعب 1، مع `count=1` وقناع متاح يتضمن `OcgRace.DRAGON`.
2. Adapter يجيب بنوع `ANNOUNCE_RACE` والقيمة `races: [OcgRace.DRAGON]`.
3. Core يصدر `HINT_RACE` للاعب 1 بالقيمة نفسها، ما يثبت قبول الرد وتثبيت الاختيار.
4. لا يحدث `RETRY` أو رفض لاستجابة الاختيار.
5. بعد دخول Battle Phase، يظهر Battle Ox في قائمة الهجوم، ولا يظهر Blue-Eyes White Dragon؛ وإجراءات واجهة اللاعب تعرض Battle Ox فقط.

**نتيجة التكامل:** الاختبار أعلاه ظهر بالاسم في سجل CI #438 ونجح خلال **112.194799 ms**. إجمالي OCGCore Integration أصبح **115/115**، بلا Fail أو Cancel أو Skip.

## 4. نتيجة CI #438 الكاملة

[سجل GitHub Actions الكامل](`https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350`) — Run ID `45788974350`، Commit `ed5cd15555ee0eb22b00ac5c368a90300bee623b`.

| البوابة | النتيجة |
|---|---:|
| Unit | 841/841 |
| Self-check | 60 مبارزة؛ P0=34، P1=26، تعادل=0 |
| OCGCore Integration | 115/115 |
| Fuzz | 100/100 مبارزة مكتملة |
| Prompt/Response Fuzz | 70,486/70,486؛ 0 rejected؛ 0 unanswered |
| Field/Chain snapshots | 70,586 |
| Core/Projection active chain links | 6,991/6,991 |
| UID MOVE identity checks | 7,111؛ 0 mismatch |
| Projected-card checks | 2,856,506؛ 0 field mismatch |
| Chain snapshot mismatches | 0 |
| CPU Benchmark | 100/100؛ 0 draws؛ 0 rejected responses |
| Production Build | ناجح |
| Chromium Browser E2E | ناجح |
| Card Manifest | 3,208 records فريدة |
| OCGCore Message Matrix | 94 نوعاً / 17 `review_required` |
| Artifact upload | ناجح |

تظهر في Fuzz **35** raw chain-history count differences المعروفة بسبب استمرار الاحتفاظ بسجل الروابط المنفذة حتى `CHAIN_END`؛ لم تنتج عنها chain snapshot mismatch. وظهرت **74** negative LP snapshots التشخيصية، دون أن تنتج field/chain/UID mismatch في بوابة المقارنة.

CPU Benchmark الداخلي: Hard **81 فوزاً/19 خسارة**، متوسط قرار **0.3366 ms** وp95 **1.1355 ms**؛ Normal **19 فوزاً/81 خسارة**، متوسط قرار **0.2894 ms** وp95 **1.1329 ms**. هذا قياس داخلي للسياسة الحالية، وليس مقارنة مع AI خارجي أو دليلاً على بحث أعمق.

Artifact [15102460825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350/artifacts/15102460825) حجمه **855,219 bytes** ويحتوي تقارير Manifest وMessage Matrix وFuzz وCPU Benchmark وBrowser E2E وصورة الشاشة.

## 5. ما تغيّر وما لم يتغيّر

- التغيير الوظيفي الوحيد في هذه المرحلة هو Regression Integration في `tests/integration/ocgcore-runtime-gaps.test.ts`.
- لا تعديلات على `src/ocgcore/choices.ts` أو `src/ocgcore/duel.ts` أو session/Wrapper/Core أو CardScripts.
- لم يتغير تصنيف Message Matrix؛ بقي 94/17. لا تفسّر 17 على أنها 17 Bug.
- لم تتغير سياسة CPU.
- CI #437 أُلغي بعد commit الأولي وقبل أن يصل إلى الاختبارات؛ اعتمدنا CI #438 فقط لأنه شغّل النسخة المصححة من الاختبار حتى النهاية.
- PR #2 بقي Draft ومفتوحاً وغير مدمج. لم يتم تعديل `main`.

## 6. حدود الإثبات والقرار

هذا الاختبار يغلق فجوة **وجود Runtime Integration لـANNOUNCE_RACE عبر The Regulation of Tribe** في الحالة المحددة. لا يثبت جميع أعراق `RACE_ALL`، ولا `count>1`، ولا كل الأقنعة أو كل البطاقات التي تستخدم `Duel.AnnounceRace`. كما أنه لا يغلق P1-01 أو P1-02 كلياً.

**التالي:** مرحلة 75 تبدأ بإعادة تدقيق Message Matrix واختبارات Runtime والبطاقات/السكربتات المتاحة لاختيار فجوة مستقلة جديدة. لا يُختَر Handler أو Prompt بناءً على رقم `review_required` وحده؛ يجب تتبع Core Writer → Wrapper Parser/Serializer → Adapter، ثم إثبات وصول سكربت أصلي إلى الرسالة داخل OCGCore Integration قبل تعديل الإنتاج.

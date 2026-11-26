# تقرير تدقيق المرحلة 75 — ANNOUNCE_NUMBER عبر Wall of Revealing Light الأصلية

آخر تحديث: 2026-11-26 (بتوقيت بغداد)  
الفرع: audit/engine-quality-roadmap-20261123  
Commit الاختبار النهائي: [8e54880ea92d180d1ed5eb64158a79072fe661ee](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/8e54880ea92d180d1ed5eb64158a79072fe661ee)  
CI: [#444 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785)  
Artifact: [15109080551](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785/artifacts/15109080551)

## 1. الهدف

وجود Handler أو اختبار Response شكلي لا يثبت أن Core أصدر ANNOUNCE_NUMBER فعلياً داخل مبارزة ولا أن تحويل القيمة إلى index يطابق عقد المحرك. تم تتبع src/ocgcore/choices.ts، وCore Writer، وWrapper Parser/Serializer، ثم اختيار بطاقة أصلية لها صف CDB وسكربت في Bundle.

## 2. عقد الرسالة

- Core المرجعي: [ygopro-core/playerop.cpp](https://github.com/edo9300/ygopro-core/blob/baa3881d0bae48e9994f915f5c931be53c1ba8ef/playerop.cpp)، revision baa3881d0bae48e9994f915f5c931be53c1ba8ef. يرسل player/count/options كقيم u64، ثم يستقبل returns[0] كفهرس i32 صفري، ويتحقق من الحدود. الرد غير القانوني يؤدي إلى MSG_RETRY؛ والرد الصحيح يتبعه HINT_NUMBER بالقيمة الرقمية للخيار المختار.
- Wrapper: [ocgcore-wasm pinned revision](https://github.com/n1xx1/ocgcore-wasm/tree/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1)، الإصدار 0.1.6. Parser يقرأ الخيارات كـBigInt/u64، وSerializer يكتب الاستجابة كـi32.
- Adapter في src/ocgcore/choices.ts يعرض القيم كخيارات ويرسل index؛ لم يتطلب هذا الاختبار تعديل Adapter أو Parser أو Serializer.

## 3. البطاقة الأصلية

- Wall of Revealing Light، Passcode 17078030، السكربت c17078030.lua.
- [ProjectIgnis/CardScripts — official/c17078030.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c17078030.lua)، revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6.
- يبني السكربت الخيارات من 1000 حتى LP الحالي بفواصل 1000، ثم ينفذ Duel.AnnounceNumber(tp,table.unpack(t)) ويدفع القيمة المعادة عبر Duel.PayLPCost(tp,announce).
- CDB row والسكربت الأصلي متاحان في Bundle؛ الاختبار لا يستبدل Lua بfixture.

## 4. اختبار Runtime

الاختبار المضاف: Wall of Revealing Light announces its LP cost through the original Lua script and live OCGCore، في tests/integration/ocgcore-runtime-gaps.test.ts.

- بدأ اللاعبان عند 8000 LP، ووُضعت البطاقة في Trap zone للاعب 0 باستخدام إعداد الاختبار المباشر. جرى حل passcode من CDB واستخدم Core السكربت الأصلي من Bundle.
- أصدر Core Prompt ANNOUNCE_NUMBER للاعب 0 بالخيارات [1000,2000,3000,4000,5000,6000,7000,8000].
- اختيار 2000 أعاد response {type: ANNOUNCE_NUMBER, value: 1}؛ index=1 وليس الرقم 2000.
- قبل Core الاستجابة دون RETRY، وأصدر HINT_NUMBER بالقيمة 2000.
- بعد انتهاء السلسلة: LP اللاعب 6000، LP الخصم 8000.

الاختبار ظهر بالاسم ناجحاً في CI #444 خلال 53.308978 ms. Integration الإجمالي 116/116، دون Fail أو Cancel أو Skip.

## 5. المرشح الأول وتصحيحه

جُرب Side Effects? (30922149) أولاً بسبب وجود استدعاء Duel.AnnounceNumber في مصدر CardScripts الرسمي. CI #443 كشف أن صف البطاقة غير موجود في CDB الحالية، فتوقف الاختبار عند شرط الإعداد قبل تشغيل Core. هذا فشل اختيار/تهيئة مرشح الاختبار، وليس خللاً في Core أو Adapter. أزيل المرشح واستُبدل بـWall of Revealing Light بعد التحقق من صف CDB والسكربت الأصلي؛ CI #444 هو التحقق النهائي المعتمد.

## 6. نتيجة CI #444

| البوابة | النتيجة |
|---|---:|
| Unit | 841/841 |
| Self-check | 60/60؛ P0=34، P1=26، تعادل=0 |
| OCGCore Integration | 116/116 |
| Fuzz | 100/100 مبارزة مكتملة |
| Prompt/Response | 70,486/70,486؛ صفر rejected؛ صفر unanswered |
| Field/Chain snapshots | 70,586 |
| Core/Projection active chain links | 6,991/6,991 |
| Raw chain-history count differences | 35؛ صفر chain snapshot mismatch |
| UID MOVE identity checks | 7,111؛ صفر mismatch |
| Projected-card checks | 2,856,506؛ صفر field-state mismatch |
| Unique observed card codes | 653 |
| CPU benchmark | 100/100؛ صفر draws؛ صفر rejected |
| Production Build | ناجح |
| Chromium Browser E2E | 12/12؛ Canvas 1440×900؛ pageErrors=[] |
| Card Manifest | 3,208 unique IDs |
| OCGCore bundle | 3,343 CDB rows؛ 2,683 Lua scripts |
| CDB matches | 3,183 exact passcode؛ 16 name-only؛ 9 missing/unavailable |
| Message Matrix | 94 نوعاً / 17 review_required |
| Artifact | ناجح؛ 855,187 bytes |

ظهرت 74 negative Core LP snapshots تشخيصية ولم تنتج mismatch في field/chain/UID gates. و35 فرقاً في raw history لا تعني اختلافاً في الروابط الفعالة؛ Core/Projection active links تطابقت عند 6,991.

CPU benchmark الداخلي:
- Hard: 81 فوزاً / 19 خسارة؛ متوسط القرار 0.3189 ms، p95 1.0999 ms، p99 1.1664 ms.
- Normal: 19 فوزاً / 81 خسارة؛ متوسط القرار 0.2704 ms، p95 1.0973 ms، p99 1.1482 ms.
- 50 pairs؛ Hard بدأ أولاً في 50، وNormal أولاً في 50؛ 31 hard sweeps و19 split pairs. هذه أرقام benchmark داخلي وليست مقارنة AI خارجية أو إثبات بحث أعمق.

Browser E2E الحالي هو اختبار P1-02c Deck-top المعروف: تطبيق Vite/Phaser الحقيقي مع Projection markers مزروعة للتحقق من العرض والخصوصية. ليس Runtime trace لكل انتقال Deck-top.

## 7. ما تغيّر وما لم يتغيّر

- Commit الاختبار 8e54880ea92d180d1ed5eb64158a79072fe661ee يعدّل ملف tests/integration/ocgcore-runtime-gaps.test.ts فقط.
- لا تعديل على src/ocgcore/choices.ts أو duel.ts أو Session أو Wrapper/Core أو CardScripts أو CDB أو CPU policy.
- Message Matrix بقيت 94/17؛ 17 تصنيف review_required وليس 17 Bug.
- PR #2 بقي Draft ومفتوحاً وغير مدمج؛ main ثابت عند dea523b07dc69c222358606f8c5887d98094d956.

## 8. حدود الإثبات والقرار

يثبت هذا الاختبار Runtime Integration لـANNOUNCE_NUMBER في استدعاء Wall of Revealing Light المحدد واختيار 2000 فقط. لا يثبت كل القيم أو كل البطاقات التي تستخدم Duel.AnnounceNumber. يبقى P1-01 جزئياً، كما يبقى P1-02 جزئياً في الحقول والانتقالات غير المغطاة.

التالي: المرحلة 76 تبدأ بمراجعة Message Matrix والبطاقات/السكربتات الموجودة واختيار مرشح مستقل؛ تتبع Core Writer → Wrapper → Adapter وإثبات فجوة Runtime قبل إضافة Regression أو Handler.

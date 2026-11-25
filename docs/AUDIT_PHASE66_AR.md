# تقرير المرحلة 66 — قرار CPU عند استخدام Lava Golem (Marik)

**التاريخ:** 25 نوفمبر 2026 (بتوقيت بغداد)  
**الفرع:** audit/engine-quality-roadmap-20261123  
**Commit التكامل النهائي:** 1ceb1eff3b32fad4b03fd2e9f846df75f190ac81  
**CI النهائي للمرحلة:** [Run #384 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45628352839)  
**إعادة التحقق اللاحقة:** [CI #389 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45643431281)  
**Artifact #384:** [card-coverage-manifest — 15031481404](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45628352839/artifacts/15031481404) — 282,115 bytes

## 1. المشكلة المثبتة قبل الإصلاح

Lava Golem يتيح استدعاءه Special Summon إلى ملعب الخصم مقابل Tributing وحشين يسيطر عليهما الخصم. لذلك لا يكفي أن يرى CPU خيار الاستدعاء؛ عليه احتساب أن الخصم سيحصل على وحش Lava Golem ذي **3000 ATK**.

- Regression الأولي في [CI #377](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45540131712) أنشأ حالة Marik مع Lava Golem على اليد واثنين من وحوش الخصم. أثبتت المحاولة أن CPU يمكن أن يختار Lava Golem ضد وحوش ضعيفة ويمنح الخصم جسم 3000 ATK مقابل Tribute غير مجدٍ.
- أُضيفت سياسة القرار في Commit ed52f5d99f015d9644b452009be7b38731c2b6d3، ونجح تحققها في [CI #378](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45541264169). بقي بناء Regression النهائي بحاجة إلى تتبع استجابة المواد من عقد Core الفعلي؛ لذلك فشلت محاولات الاختبار #379–#383 بسبب سائق الاختبار/التقاط رد Prompt، ولم تُعامل وحدها على أنها فشل جديد في سياسة الإنتاج.
- استقر سائق الاختبار على عقد الرسالة الحقيقي SELECT_UNSELECT_CARD، وليس افتراض SELECT_TRIBUTE. ثم نجح CI #384 بكامل بواباته.

## 2. مصدر البطاقة والسياسة

الاختبار يثبت أن سكربت Lava Golem موجود في حزمة Project Ignis المثبتة، ولا يستبدله بFixture. كما أن وجود bundle.scripts للبطاقة شرط قبل بدء المبارزة.

التغيير الإنتاجي في src/ocgcore/duel.ts ضمن مسار SELECT_SPECIAL_SUMMON:

    if (special && card.name === 'Lava Golem') {
      const removedThreat = defenders
        .map(monster => Math.max(0, this.atk(monster)))
        .sort((a, b) => b - a)
        .slice(0, 2)
        .reduce((sum, value) => sum + value, 0);
      choice.score = defenders.length >= 2 && removedThreat >= 6000 ? 30 : -1000;
    }

هذا القرار يقارن القيمة الهجومية لأعلى وحشين سيزيلهما Lava Golem مع تكلفة منح الخصم 3000 ATK. العتبة **6000 ATK** heuristic ثابتة؛ ليست بحثاً شجرياً أو محاكاة كاملة لمستقبل المبارزة.

## 3. Regression بــ OCGCore/WASM والسكربت الأصلي

الاختبار "Marik's CPU uses Lava Golem to remove two strong monsters but preserves it against weak monsters" في tests/integration/ocgcore.test.ts ينفّذ حالتين:

| الحالة | ما يقدمه Core | القرار المتوقع والمثبت |
|---|---|---|
| Kuriboh ×2 (300 ATK لكل واحد) | Raw SELECT_IDLECMD يعرض Lava Golem | لا يختاره CPU؛ يبقى Kuribohان على الملعب |
| Blue-Eyes White Dragon ×2 (3000 ATK لكل واحد) | Raw SELECT_IDLECMD يعرض Lava Golem | يختاره CPU ويُسجل رد المواد |

في الحالة القوية يراقب الاختبار تبادل الرسائل ويؤكد أن رد SELECT_UNSELECT_CARD اختار **Blue-Eyes White Dragon ×2 بالضبط**، وأن الوحشين غادرا ملعب الخصم وأن Lava Golem ظهر على ملعبه. وفي الحالتين لا توجد استجابات Core مرفوضة.

إعداد الاختبار يستخدم Deck Marik المسبق مع استبدال آخر بطاقتين بنسختين Lava Golem؛ ويبدأ اللاعب البشري بــBlue-Eyes على الملعب لتوفير الأهداف. تُشغّل المبارزة عبر OCGCore/WASM المثبتة وCPU Hard، وتُسجّل رسائل Prompt/Response الخام.

## 4. نتيجة CI #384 وإعادة التحقق

[CI #384](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45628352839) نجح على Commit 1ceb1eff3b32fad4b03fd2e9f846df75f190ac81:

- Unit **838/838**؛ Self-check **60/60** (P0=34، P1=26، تعادل=0).
- OCGCore Integration **108/108**.
- Fuzz **100/100** مبارزة مكتملة؛ **70,486/70,486** Prompt responses؛ صفر rejected أو unanswered؛ صفر UID mismatch وصفر field-state mismatch. سُجلت 74 لقطة LP سالبة و9 chain sessions بلا نهاية بعد WIN نهائي فقط، وصفر بعد إنهاء غير نهائي.
- CPU Benchmark **100/100** مبارزة مكتملة، 50/50 زوجاً صالحاً؛ Hard 81 فوزاً/19 خسارة، متوسط القرار **0.3167ms** وp95 **1.1002ms**؛ Normal 19 فوزاً/81 خسارة، متوسط القرار **0.2706ms** وp95 **1.0976ms**.
- Production build نجح؛ Card Manifest **3,208** بطاقة؛ Message Matrix **94** نوعاً منها **17** review_required.
- Artifact 15031481404 — **282,115 bytes**.

ثم أعاد CI #389 تشغيل اختبار Lava Golem ضمن Integration 108/108، وأعاده CI #391 ضمن Integration 109/109؛ كلا التشغيلين نجحا بالكامل، بما في ذلك بقية بوابات الجودة.

## 5. الملفات المتأثرة وحدود الاستنتاج

- src/ocgcore/duel.ts — سياسة تقييم Lava Golem في اختيار Special Summon.
- tests/integration/ocgcore.test.ts — Regression حقيقي للحالتين، مع التقاط Raw Core response للمواد.
- docs/AUDIT_PHASE66_AR.md — هذا التقرير؛ ويشار إليه من CURRENT_STATE وNEXT_STEPS وAUDIT_MASTER وخارطة الجودة.

لم يتغير OCGCore Core أو Adapter أو Parser أو CardScripts أو قواعد البطاقة. لا يُعمم حد 6000 على كل تشكيلات Lava Golem الممكنة أو كل بطاقات Tribute. لا يثبت هذا التقرير مستوى استراتيجية CPU العام؛ فهو Regression خاص بسيناريو Marik وLava Golem.

## 6. القرار

**مغلق في هذا السيناريو:** حفظ Lava Golem عند إهداء الخصم 3000 ATK مقابل وحشين ضعيفين، واستخدامه ضد وحشين قويين مجموع ATK لهما 6000.

**ما يبقى مفتوحاً:** توسيع سياسات CPU لا يتم إلا عبر حالات Deck-specific إضافية، تبدأ باختبار أحمر يثبت قراراً خاطئاً. كما تبقى مراجعة 17 نوع رسالة منفصلة عن هذا الإصلاح.

PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ لا تغيير في main.

# تقرير المرحلة 72 — SELECT_DISFIELD مع Ground Collapse الأصلية

**التاريخ:** 26 نوفمبر 2026 (بتوقيت بغداد)  
**الحالة:** عقد `SELECT_DISFIELD` مُثبت على OCGCore/WASM/Lua الحقيقي في سيناريو Ground Collapse؛ اختبار الوحدة والتكامل وCI الكامل ناجحة.  
**Commit المختبر:** `2604b365a98a21c6546ecc3b0559be9dea82d557`  
**CI:** [#423 — Run 45764391718، نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718)  
**Artifact:** [card-coverage-manifest — 15090623620](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718/artifacts/15090623620)

## 1. الفجوة التي فُحصت

كان مسار `SELECT_DISFIELD` موجوداً في Parser/Adapter، لكن لم يوجد Regression حي مخصص يثبت تسلسل الطلب والرد حتى أثر Core النهائي. أُضيف اختبار باستخدام البطاقة الأصلية **Ground Collapse** (Passcode `90502999`) من كتالوج المبارزة الحالي، والسكربت الرسمي من حزمة Project Ignis المثبتة.

هذا يغلق حالة Runtime واحدة محددة من P1-01، ولا يعني اكتمال كل عائلات Prompts أو كل استعمالات `Duel.SelectDisableField`.

## 2. تتبع العقد من Core إلى الواجهة ثم الرجوع

المراجع المثبتة المستخدمة في التحقق:
- `ocgcore-wasm@0.1.6`.
- Wrapper: `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Core: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- CardScripts: `ProjectIgnis/CardScripts@9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, ملف `official/c90502999.lua`.

**Core Writer وLua**
- سكربت Ground Collapse الأصلي يستدعي `Duel.SelectDisableField(tp, 2, LOCATION_MZONE, LOCATION_MZONE, 0)`.
- في `playerop.cpp`، `field::process(Processors::SelectPlace&)` يختار `MSG_SELECT_DISFIELD` عندما تكون `disable_field=true)، ويرسل `player` و`count` و`flag`. التحقق الداخلي يقرأ كل اختيار كثلاثية `player/location/sequence` ويرسل `RETRY` إن كان الاختيار غير قانوني أو مكرراً.
- `Duel.SelectDisableField` يضع `SelectDisField` Processor في Core؛ بعد قبول الرد وإعادة حساب المناطق، يصدر Core `FIELD_DISABLED` بقناع 32-bit عندما تتغير المناطق المعطلة.

**Parser وResponse serializer**
- Parser المثبت يقرأ `SELECT_DISFIELD` على هيئة `player:u8, count:u8, field_mask:u32`.
- Serializer يكتب كل منطقة في الرد بثلاثة بايتات: `player`, `location`, `sequence`. نوع الاستجابة يبقى `SELECT_DISFIELD`، ولا يُستبدل بـ`SELECT_PLACE`.
- `FIELD_DISABLED` يحمل `field_mask:u32`.

**Adapter**
- `src/ocgcore/choices.ts` يبني الخيارات القانونية من `field_mask` ويعيد استجابة `SELECT_DISFIELD`.
- `src/ocgcore/fieldPlacement.ts` يحافظ على index الأصلي للمنطقة حتى بعد تصفية الخيارات غير المتاحة.
- `src/ocgcore/duel.ts` يحوّل الاختيارات إلى Prompt واجهة `zones` بهدف `disable`، ثم يسقط `FIELD_DISABLED` إلى `disabledZones`. يراعي إسقاط القناع اختلاف `engineFirst`.

## 3. ما يثبته اختبار Integration

الاختبار في `tests/integration/ocgcore.test.ts` يشغّل السكربت الأصلي داخل OCGCore الحقيقي، ويغطي مرحلتين متتاليتين:

1. **اختيار مكان وضع Ground Collapse:** Core يطلب `SELECT_PLACE` لاختيار SZONE0 للاعب 0؛ يثبت الاختبار أن هذا الطلب الأول منفصل عن طلب تعطيل المناطق، وأن الرد هو `SELECT_PLACE` بثلاثية SZONE صحيحة.
2. **اختيار المناطق المعطلة:** Core يرسل `SELECT_DISFIELD` للاعب 0 مع `count=2`. يختار الاختبار MZONE sequence 1 للاعب 0 وMZONE sequence 3 للاعب 1.
3. يثبت الاختبار أن Adapter أعاد استجابة `SELECT_DISFIELD` تحديداً، مع:
   - `{ player: 0, location: MZONE, sequence: 1 }`
   - `{ player: 1, location: MZONE, sequence: 3 }`
4. يلتقط الاختبار رسالة Core `FIELD_DISABLED` ويقارن القناع النهائي بالقيمة الدقيقة:
   `(1 << 1) | (1 << (16 + 3))`.
5. يقارن أيضاً `duel.disabledZones` بالموضعين نفسيهما، ويتأكد أن Core لم يرسل `RETRY`.

## 4. Unit coverage

أضيف اختبار منفصل في `tests/engine/choices.test.ts`:
- يبني Prompt `SELECT_DISFIELD` من `field_mask` محدد.
- يثبت حجب مناطق غير متاحة، وصحة الاختيار ذي المنطقتين.
- يرفض اختياراً ناقصاً، وindex مكرراً، وindex خارج نطاق الخيارات.
- يثبت أن الرد النهائي من النوع `SELECT_DISFIELD` وأن كل اختيار يتحول إلى ثلاثية Core الصحيحة.

## 5. نتائج CI #423

[CI #423](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) اكتمل بنجاح على Commit أعلاه، وكل الخطوات نجحت:
- Unit: **841/841**.
- Self-check: **60 مبارزة**؛ P0 **34** فوزاً وP1 **26**، دون تعادل، ومتوسط 12.7 دور.
- OCGCore Integration: **113/113**، ويتضمن Regression Ground Collapse أعلاه.
- Fuzz: **100/100** مبارزة مكتملة؛ **70,486/70,486** رد Prompt مقبول؛ صفر rejected/unanswered وfuzz-guard surrender.
- Snapshots: **70,586**؛ Core active links **6,991** مقابل Projection **6,991**؛ **35** فروق raw-history معروفة حتى `CHAIN_END`؛ صفر chain mismatch.
- UID MOVE checks: **7,111**؛ projected-card checks: **2,856,506**؛ صفر UID mismatch وصفر field-state mismatch.
- CPU benchmark: **100/100** مبارزة مكتملة بلا تعادل، عبر **50** زوجاً صالحاً. Hard **81 فوزاً/19 خسارة**، متوسط قرار **0.3351 ms** وp95 **1.1361 ms**؛ Normal **19 فوزاً/81 خسارة**، متوسط **0.2882 ms** وp95 **1.1339 ms**. هذا Benchmark داخلي للإعدادين الحاليين، ولا يثبت عمق بحث أعمق أو تفوقاً خارجياً.
- Production build وChromium Browser E2E وManifest وMessage Matrix وArtifact upload: نجحت.
- Browser regression بقي **12/12** assertions، Chromium/Playwright **1.65.1**، Canvas **1440×900**، `overlayCleared=true` و`pageErrors=[]`.
- Manifest: **3,208** بطاقة؛ **3,343** CDB rows و**2,683** Lua scripts في الحزمة المثبتة.
- Message Matrix: **94** نوعاً و**17** `review_required`. هذا تصنيف static review وليس 17 Bug.

Artifact: **855,189 bytes**.

## 6. تصحيح سائق الاختبار وحدود الإثبات

- CI #421 فشل لأن سائق الاختبار افترض أن أول Prompt بعد تفعيل Ground Collapse هو `SELECT_DISFIELD`. السجل أثبت أن Core يرسل أولاً `SELECT_PLACE` لاختيار مكان وضع Spell/Trap، ثم يرسل `SELECT_DISFIELD`. لم يكن ذلك فشلاً في Core أو Adapter.
- عُدّل السائق ليتعامل مع طلبي Core بالترتيب الفعلي، وأضيف Assertion ضد أي `RETRY`. CI #422 أكد Integration 113/113؛ ثم أضيف Unit لـ`field_mask` وأعاد CI #423 كل البوابات بنجاح.
- **النطاق المثبت:** اختيار منطقتي Monster Zone، واحدة من كل متحكم، بواسطة Ground Collapse الأصلية.
- **ما لم يُثبت بعد:** كل متغيرات `Duel.SelectDisableField` مثل تعطيل SZONE أو Pendulum Zones أو `all_field=true`، اختلاف `engineFirst=1` لكل الأشكال، أو كل البطاقات التي قد تستخدم API نفسها.
- لم يتغير Core أو Wrapper أو Parser أو أي كود إنتاجي في اللعبة. التعديلات في اختبارات Unit/Integration فقط.
- P1-01 ككل يبقى جزئياً؛ لا تُعمم نتيجة هذا السيناريو الواحد على كل Prompts أو Effects.

## 7. حالة المستودع

- Branch: `audit/engine-quality-roadmap-20261123`.
- Commit المختبر: `2604b365a98a21c6546ecc3b0559be9dea82d557`.
- PR #2 ما زال Draft ومفتوحاً وغير مدمج.
- `main` ثابت على `dea523b07dc69c222358606f8c5887d98094d956`.

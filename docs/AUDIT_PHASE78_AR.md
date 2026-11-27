# تقرير تدقيق المرحلة 78 — POS_CHANGE من Book of Moon عبر OCGCore الحقيقي

**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الاختبار:** [88e18c52d6d220859ca5b64c6de5a7ffb4b77512](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/88e18c52d6d220859ca5b64c6de5a7ffb4b77512)  
**Commit إضافة هذا التقرير:** [5f76bfb43e6db28227ec3dec3f4dd8053ae0758b](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/5f76bfb43e6db28227ec3dec3f4dd8053ae0758b)  
**CI الاختبار:** [#618 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46045457435)  
**Artifact:** [card-coverage-manifest — 15221359982](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46045457435/artifacts/15221359982)

## 1. الهدف

إثبات أن رسالة `POS_CHANGE` الناتجة من السكربت الأصلي لـBook of Moon تصل من OCGCore WASM الحقيقي، وتُسقط على البطاقة الصحيحة في حالة المبارزة وحدث الواجهة، مع ثبات UID وتطابق لقطة الحقل من Core.

النطاق هنا بطاقة/هدف/سيناريو محدد؛ لا يعني تغطية جميع أسباب تغيير الوضعية أو جميع رسائل Core.

## 2. الاختبار ومصدر الحقيقة

الاختبار: `POS_CHANGE from the original Book of Moon is projected from live OCGCore into the duel state`  
الموقع: `tests/integration/ocgcore-runtime-gaps.test.ts`

- البطاقات: Pot of Greed، Book of Moon، Battle Ox.
- يتأكد الاختبار من وجود سكربت Book of Moon الأصلي `c<passcode>.lua` في Bundle المثبت.
- OCGCore WASM حقيقي مع `createCore({ sync: true })`؛ لا استبدال للسكربت ولا Mock للمحرك.
- Pot of Greed يفتح نافذة chain، ثم يفعّل Book of Moon من Prompt فعلي، ويختار Battle Ox من Prompt الهدف الحقيقي.

## 3. التحققات

1. تفعيل Pot of Greed وBook of Moon من المطالبات الحية.
2. وجود Chain Link حقيقي لـBook of Moon.
3. صدور `POS_CHANGE` واحد بالضبط للهدف Battle Ox.
4. passcode الرسالة يطابق Battle Ox، والوضعية هي `FACEDOWN_DEFENSE`.
5. موضع الرسالة في trace بعد `CHAIN_SOLVING` وقبل `CHAIN_SOLVED`.
6. ثبات UID للهدف وبقاؤه في Monster Zone.
7. الحالة المسقطة تصبح `faceUp=false` و`pos='def'`.
8. حدث UI من النوع `pos` يشير إلى UID نفسه.
9. قراءة حقل OCGCore authoritative تؤكد `FACEDOWN_DEFENSE`.
10. قائمة الاستجابات المرفوضة فارغة؛ لا RETRY.

## 4. تفسير CI #617 والإصلاح

- CI #617 على commit `96b5e1b1014d153d6579bd6473cbdb1d2792b2a2` كشف فشل الاختبار الجديد فقط: 120/121 Integration.
- سبب الفشل كان افتراضاً ثابتاً في الاختبار بأن `CHAIN_SOLVED.chain_size` يجب أن يساوي 2. هذا الافتراض لم يكن عقداً صالحاً للرسالة عند وجود POS_CHANGE.
- لم يُعدّل Core أو Lua أو ترتيب الرسائل.
- التعديل في commit `88e18c52d6d220859ca5b64c6de5a7ffb4b77512` استبدل العدد الثابت بتحقق موضعي من trace: آخر `CHAIN_SOLVING` قبل POS_CHANGE وأول `CHAIN_SOLVED` بعده.
- هذا يحافظ على إثبات ترتيب الرسالة دون فرض قيمة chain_size غير مثبتة.

## 5. نتيجة CI #618

- جميع خطوات الوظيفة انتهت بنجاح.
- Unit: **863/863**.
- Self-check: **60 مبارزة**، P0=34 وP1=26، دون تعادل.
- OCGCore Integration: **121/121**، فشل 0، تخطي 0.
- اختبار POS_CHANGE نفسه ناجح في **109.4 ms** تقريباً.
- Fuzz: **100/100** مبارزة مكتملة؛ 70,486 Prompt/Response؛ unanswered=0 وrejected=0.
- Snapshots: 70,586؛ Core active links=6,991 وProjected active links=6,991؛ chain snapshot mismatches=0.
- UID MOVE checks: 7,111؛ mismatches=0.
- Projected cards: 2,856,506؛ field-state mismatches=0.
- CPU benchmark: 100/100 مكتملة؛ 50 pairs valid؛ Hard 81 فوزاً وNormal 19 في هذا benchmark الداخلي؛ 0 draws و0 rejected responses. هذه نتيجة benchmark وليست شهادة اكتمال تطوير AI.
- Production Build: ناجح.
- Playwright/Chromium P1-02c Deck-top browser regression: ناجح.
- Card Coverage Manifest وOCGCore Message Matrix تم توليدهما ورفعهما.
- Matrix: 94 message types؛ 17 مصنفة `require handler review`، وهو تصنيف للمراجعة وليس إثبات 17 عيباً.
- Artifact: 855,188 bytes؛ SHA256:
  `8c574686c434201bb35a59be2b3335d9b8f0038d43e121486b0de598a8c119a1`.

## 6. الحدود والقرار

**المرحلة 78: Runtime POS_CHANGE ناجح ضمن السيناريو المحدد.** أثبت الاختبار سلسلة الرسالة من Lua الأصلي إلى Core ثم Projection وUI واللقطة authoritative، مع ثبات UID وعدم رفض الاستجابة.

هذا لا يثبت:
- كل رسائل تغيير الوضعية الأخرى أو كل أنواع البطاقات.
- تحميل صورة حقيقية عبر proxy أو CORS في المتصفح.
- إلغاء طلبات الشبكة عند تدمير Phaser Scene أو منع كل texture cache side effects بعد التدمير.

تبقى هذه النقاط ضمن مسار تدقيق الصور ودورة حياة المشاهد، وهو المسار التالي. لم تُعدّل قواعد Yu-Gi-Oh! أو بيانات البطاقات أو Core.

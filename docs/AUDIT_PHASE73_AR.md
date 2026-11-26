# تقرير المرحلة 73 — SELECT_COUNTER مع Armor Exe الأصلية

**التاريخ:** 26 نوفمبر 2026 (بتوقيت بغداد)  
**الحالة:** Runtime مثبت لـ`SELECT_COUNTER` في سيناريو إزالة Spell Counter من مصدرين أصليين؛ Unit/Integration وCI الكامل ناجحة.  
**Commit المختبر:** `030a597af29160356ffe3cb68aca0ed06d1648de`  
**CI:** [#427 — Run 45771793193، نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771793193)

## 1. السيناريو الأصلي الذي وصل إلى الرسالة

الاختبار يشغّل OCGCore/WASM وLua والـBundle المثبتين، وليس fixture محاكاة:

- **Armor Exe** (Passcode `7180418`) يستدعي `Duel.RemoveCounter` لإزالة Spell Counter واحد كتكلفة.
- **Magical Marionette** (Passcode `8034697`) موجودتان مكشوفتين على ملعب اللاعب نفسه، وكل منهما تحمل Spell Counter واحداً.
- **Pot of Greed** (Passcode `55144522`) ينشط كـSpell حقيقي أثناء وجود Marionette؛ بعد حلّه تُستدعى Armor Exe وتصل إلى تكلفة إزالة العداد.
- اختبار Bundle يتحقق من وجود السكربتات الأصلية واستدعاءات Lua المتوقعة قبل تشغيل المبارزة.

## 2. ما أثبته Integration

الاختبار `Armor Exe removes one Spell Counter from multiple original card sources through SELECT_COUNTER` يثبت:

1. Core يرسل `SELECT_COUNTER` فعلياً من تأثير Armor Exe الأصلي.
2. الطلب للاعب 0 ويطلب عداداً واحداً، ويحتوي مصدرين منفصلين للعدادات؛ كلاهما بنفس Card Code لـMagical Marionette لكن لكل منهما موقع/Sequence مستقل.
3. كل مصدر يحمل `count=1`، ويظل Armor Exe على الملعب وقت اختيار تكلفة الإزالة.
4. واجهة الاختيار تعرض خانتي العداد، ثم Confirm؛ الاستجابة الملتقطة هي `SELECT_COUNTER` وبالقيم `counters: [1,0]`.
5. Core يقبل الرد دون `RETRY`، وتبقى العدادات بعد الدفع `[0,1]`؛ أي أزيل عداد واحد من المصدر الأول فقط، ولم يُسقط العداد الآخر أو يوزع الرد على بطاقة خاطئة.

## 3. نتائج CI #427

[CI #427](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771793193) اكتمل بنجاح على Commit أعلاه، وجميع خطوات الوظيفة الأساسية الـ16 نجحت، ومنها:

- Unit: **841/841**.
- OCGCore Integration: **114/114**، ويتضمن اختبار Armor Exe أعلاه.
- Self-check وFuzz وCPU benchmark.
- Production build وChromium Browser E2E وManifest وMessage Matrix وArtifact upload.

سجل Job يؤكد نجاح اختبار Armor Exe خلال **55.16 ms**، ونتيجة Integration **114/114** دون فشل.

## 4. حدود الإثبات والقرار

- **المثبت:** مسار Runtime حقيقي واحد لـ`SELECT_COUNTER`، مصدران منفصلان من Spell Counters على بطاقتين أصليتين، استجابة Adapter صحيحة، وقبول Core دون `RETRY`.
- **غير المثبت:** جميع أنواع العدادات، مصادر مختلطة عبر controllers/locations، أو كل استخدامات `Duel.RemoveCounter`. لا نعمم هذا السيناريو على كل حالات الرسالة.
- لا يوجد دليل هنا على خلل في Core أو Parser أو Adapter؛ الاختبار يثبت العقد في السيناريو المحدد.
- لا تغييرات إنتاجية على Core/Wrapper/Parser/Adapter أو CPU policy. Commit المختبر يعزل قرار تكلفة Armor Exe الأول ويثبت بقاء البطاقة على الملعب عند الدفع.
- **P1-01/P1-02 يبقيان جزئيين**؛ هذه تغطية Runtime إضافية وليست إغلاقاً شاملاً.

## 5. الخطوة التالية

راجع Message Matrix وبقية P1-01/P1-02 لتحديد Prompt/انتقال آخر له مسار أصلي قابل للوصول في Bundle ولم يغطه Integration. لا تضف Handler أو Regression قبل إثبات فجوة جديدة. لا تعِد اختبار Ground Collapse أو سيناريو SELECT_COUNTER هذا دون تغيير في الكود أو نطاق الاختبار.

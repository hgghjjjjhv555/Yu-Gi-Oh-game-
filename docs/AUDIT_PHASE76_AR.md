# تقرير تدقيق المرحلة 76 — SELECT_SUM Runtime

**الفرع:** audit/engine-quality-roadmap-20261123
**Commit المختبر:** [e053947268f4fd0d17645b9262de64fbc5efb4bf](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/e053947268f4fd0d17645b9262de64fbc5efb4bf)
**CI:** [#449 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904) (run ID 45808491904، اكتمل 2026-11-26 11:21:04 UTC)

## السؤال

هل يمكن لاختبار التكامل تتبع اختيار مجموعة بمجموع مستويات دقيق من سكربت بطاقة أصلية، عبر OCGCore الحي وAdapter، ثم إثبات أثر الحل؟

## الدليل

- البطاقة: The Puppet Magic of Dark Ruler، passcode 40703393. السكربت الأصلي المثبت يستعمل Group.SelectWithSumEqual(tp,Card.GetLevel,lv,ft,99)، ينفي المجموعة المختارة face-up، ثم يستدعي الهدف المختار من المقبرة.
- إعداد السيناريو: Summoned Skull (70781052) في المقبرة؛ Battle Ox L4 (5053103)، Skelengel L2 (60694662)، واثنان Giant Soldier of Stone L3 (13039848) على الحقل.
- Core يطلب SELECT_SUM بمجموع 6. الاختبار يتحقق من قانونية 4+2 و3+3 ورفض 4+3، ثم يرسل رد Adapter بفهرس كل بطاقة في ترتيب Core.
- لا يحدث RETRY؛ السلسلة تصل إلى CHAIN_END. Battle Ox وSkelengel يُنفيان، Summoned Skull يُستدعى، Giant Soldier غير المختارين يبقيان، والبطاقة السحرية تصل إلى المقبرة.
- CI #449 نجح بالكامل، بما في ذلك خطوة OCGCore/duel integration، والاختبار الجديد ظاهر ناجحاً في سجلها.

## تفسير فشل CI #448 السابق

الاختبار الجديد كان قد اجتاز اختيار SELECT_SUM نفسه. الفشل اللاحق كان في assertion الحالة النهائية: snapshot من Core يمكن أن يحتوي خانات مواقع فارغة ممثلة بـnull. Commit المرحلة 76 عدّل الاختبار لتصفية تلك الخانات عند استخراج الأكواد. هذا تصحيح لافتراض test harness، وليس إصلاحاً في Core أو Adapter.

## حدود النتيجة

إثبات Runtime لحالة واحدة محددة من SELECT_SUM عبر السكربت الأصلي والحزمة المثبتة. لا يثبت جميع استعمالات SELECT_SUM أو جميع تركيبات المجموع أو جميع آثار الاختيار. لا يغلق P1-01 أو P1-02 بالكامل.

## التغيير

تغيير test-only في tests/integration/ocgcore-runtime-gaps.test.ts: تجاهل خانات Core الفارغة في قوائم MZONE/GRAVE/REMOVED. لا تغييرات إنتاجية، ولا تعديلات Core/Adapter، ولا تغيير CPU policy.

## CI / artifact

- Run: [#449](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904)
- Artifact: [card-coverage-manifest — 15110219845](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904/artifacts/15110219845) — 855,208 bytes
- جميع خطوات الـworkflow المسجلة انتهت بنجاح؛ لا تُستنتج من ذلك تغطية أوسع من السيناريو أعلاه.

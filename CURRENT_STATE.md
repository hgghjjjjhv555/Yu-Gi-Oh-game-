# CURRENT_STATE — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24

## المستودع والفرع
- المستودع: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- آخر Commit للفرع عند تحديث هذا الملف: `5b7e3d4a62aeb6ae7e7ba3daa7e84241afd47524`
- PR #2: مفتوح، Draft، غير مدمج إلى `main`.
- لا تعدّل `main` ولا تدمج PR دون طلب صريح.

## آخر تحقق موثوق
- اختبار كود المرحلة 61: CI #167، Run ID `45294576817`، Commit المصدر `dcd8edf80ab03f38d53d7013e7aee9f72fa0b770` — نجاح كامل.
- آخر CI على HEAD الحالي للفرع: Run ID `45295231429` — نجاح كامل، ويعيد التحقق بعد تحديثات التوثيق.
- Unit: 834/834.
- Self-check: 60/60.
- OCGCore Integration: 73/73.
- Fuzz: 100/100 مبارزة؛ 70,629 prompt/response؛ صفر رفض؛ صفر اختلافات Projection وفق المقارنات الحالية؛ 7,112 فحص UID عبر MOVE واضح دون اختلاف.
- Fuzz snapshots: 70,729، ومقارنات بطاقة/موضع: 2,867,898.
- CPU benchmark: 50/50 زوجاً صالحاً، Hard بدأ أولاً في 50 وNormal في 50. العينة: Hard 80 فوزاً و20 خسارة؛ Normal 20 فوزاً و80 خسارة. لا تعمم إلى تفوق خارجي أو أداء Android.
- Production build وCard manifest وOCG message matrix نجحت.
- Artifact المرحلة 61: `card-coverage-manifest`, ID `14876351736`.

## مثبت باختبارات Runtime حقيقية
1. `SORT_CHAIN`: رسالة فعلية من OCGCore/WASM عند تزامن تأثيري `EFFECT_ATTACK_COST`، مع استجابة ترتيب قانونية والتحقق من ترتيب تنفيذ العمليات.
2. سلسلة من خمسة روابط تضم Pot of Greed وBook of Moon وMagic Jammer وSeven Tools وSolemn Judgment؛ discard ودفعتا LP (1000 و4000) وإبطال تفعيلين والحل العكسي.
3. ثلاثة Trigger Effects متزامنة بعد تدمير واحد (Sangan وWitch of the Black Forest وDandylion) تكوّن روابط فعلية.
4. Snatch Steal: نقل سيطرة Battle Ox ثم إعادته بعد تدمير Equip، مع استمرار UID نفسه ورصد علاقة Equip.
5. Damage Step: أدلة منفصلة عبر Honest وShrink وRush Recklessly.

## غير مكتمل / حدود الأدلة
- مصفوفة OCGCore تضم 94 نوع رسالة؛ 20 ما زالت تحتاج تصنيفاً أو مراجعة. هذا لا يعني 20 Bug مؤكداً.
- يلزم استكمال تصنيف الرسائل وفق مصدرها وسلوك إصدار Core: Runtime، Marker، Snapshot-derived، غير مستخدمة، أو معالجة ناقصة.
- يلزم مزيد من سيناريوهات Quick Effects المتقاطعة، والتكاليف والإبطال المتتابع، وخروج الهدف من الملعب أثناء الحل.
- يلزم توسيع اختبارات Equip/Target/UID عبر الإزالة والإرجاع والتبديل/Shuffle حيث تتوفر هوية موثوقة من البروتوكول.
- `MISSED_EFFECT` يحتاج بطاقة وسيناريو Runtime مناسبين قبل أي ادعاء.
- لا يوجد اختبار Android فعلي موثق، ولا APK نهائي أو Offline package.
- تدقيق الصور: 3 صور بطاقات محلية مطابقة مقابل 775 مرجعاً مصدرياً قديماً، ولا توجد Runtime art references صريحة حسب الجرد الحالي.
- تحذيرات بناء/اعتماديات مثل deprecations وتحذير حجم chunks تستحق الصيانة لكنها لم تمنع CI.

## مصدر التفاصيل
- `docs/AUDIT_PHASE61_AR.md`
- `docs/ENGINE_QUALITY_ROADMAP_AR.md`
- `docs/OCG_MESSAGE_AUDIT_AR.md`
- CI #167: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45294576817
- CI على HEAD الحالي: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45295231429

# CURRENT_STATE — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24

## المستودع والفرع
- المستودع: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- آخر Commit لتغيير كود اللعبة اجتاز CI بالكامل: `d09bae019280ee277565d3fea50bab0eef3d8eda` (CI #180).
- Commit التوثيق الذي تلاه: `e92f04a91b91c69b916fa892fc9d6eac8c1313ed`، وهو توثيق فقط دون تغييرات كود؛ اجتاز CI #181 بالكامل.
- تحديث هذا الملف توثيقي فقط فوق `e92f04a...`؛ لا يغير ملفات التطبيق أو المحرك.
- رسالة Commit HEAD: `test: remove duplicate SWAP diagnostic declaration`
- Commit إصلاح دلالة SWAP: `07959f08e63fa11963645960450db4f86b7f4ae6`
- PR #2: مفتوح بوضع Draft، غير مدمج إلى `main`.
- لم تُجرَ أي تغييرات على `main` ولم يُدمج PR.

## تسلسل التحقق الحالي
- CI #180 اختبر آخر تغييرات كود اللعبة على `d09bae019280ee277565d3fea50bab0eef3d8eda` ونجح بالكامل.
- CI #181 اختبر تحديث التقارير على `e92f04a91b91c69b916fa892fc9d6eac8c1313ed` ونجح بالكامل؛ لم تتغير ملفات التطبيق بين Commit الكود وCommit التوثيق.
- يظل آخر كود مختبر هو `d09bae...`، وآخر مجموعة تقارير مختبرة هي التي في `e92f04a...`.

## آخر تحقق كامل
- CI #180: [Run 45301816546 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546).
- Commit الذي اختُبر: `d09bae019280ee277565d3fea50bab0eef3d8eda`.
- جميع خطوات الوظيفة الـ14 مكتملة بنجاح: تجهيز OCGCore المثبّت، Unit، Self-check، Integration، Fuzz، CPU benchmark، Production build، Card manifest، Message matrix ورفع Artifact.
- Unit tests: **834/834**، صفر إخفاق.
- Self-check: **60/60** مبارزة؛ P0 فاز 34، P1 فاز 26، تعادل 0، متوسط 12.7 دور.
- OCGCore Integration: **75/75**، صفر إخفاق. يتضمن اختبار Runtime الجديد لـ`Duel.SwapSequence`.
- Production build: نجاح. ظهرت تحذيرات Vite لاستيراد JSON بلا import attributes وتحذير حجم بعض chunks؛ لم تمنع البناء.

## Fuzz — تطابق الحالة والهوية
- 100/100 مبارزة مكتملة، ولا مبارزة غير مكتملة.
- 70,729 لقطة ملعب؛ 2,867,898 بطاقة/موضع مفحوص.
- 7,112 فحص UID عبر انتقالات MOVE واضحة؛ صفر اختلاف.
- صفر اختلاف في حالة Projection.
- 70,629 Prompt وإجابة؛ صفر Prompt بلا إجابة وصفر رد مرفوض.
- صفر Fuzz Guard surrender.
- 11,520 حدث سلسلة؛ 2,308 تفعيل روابط؛ 2,267 جلسة بدأت؛ 2,259 أصدرت `CHAIN_END`.
- الجلسات الثماني التي لم يظهر لها `CHAIN_END` انتهت جميعها بفوز نهائي من Core؛ لا توجد جلسة غير نهائية معلقة.

## CPU benchmark
- عينة CI الداخلية: Hard حقق 80 فوزاً، Normal حقق 20، والتعادل صفر.
- متوسط زمن القرار: Hard ‏0.3325ms، Normal ‏0.2886ms.
- p95: Hard ‏1.1332ms، Normal ‏1.1315ms.
- هذه نتيجة مقارنة إعداد CI الحالي فقط، وليست دليلاً على تفوق عام على محركات أخرى أو أداء Android.

## تغطية البيانات والرسائل
- Card manifest: **3,208** معرف بطاقة فريد.
- OCGCore message matrix: **94** نوع رسالة؛ **20** تتطلب مراجعة Handler وتصنيفاً. لا يعني ذلك 20 Bug مثبتاً.
- Artifact: [card-coverage-manifest — ID 14879591227](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546/artifacts/14879591227)، الحجم 282,129 bytes.
- الأعداد التاريخية 23 و21 في بداية `OCG_MESSAGE_AUDIT_AR.md` تخص قوائم ومقاييس مرحلة 51، وليست العدد الحالي الصادر عن Matrix في CI #180. جرى توضيح اختلاف القياسات داخل التقرير.

## مثبت بأدلة OCGCore/WASM/Lua Runtime
1. `SORT_CHAIN`: رسالة Runtime فعلية عند تزامن تأثيري `EFFECT_ATTACK_COST`، مع رد ترتيب قانوني والتحقق من ترتيب التنفيذ.
2. سلسلة خمسة روابط تضم Quick-Play Spell وDiscard وتكلفة 1000 LP ونصف LP وإبطال تفعيل رابطين، مع حل عكسي صحيح.
3. Sangan وWitch of the Black Forest وDandylion تتزامن بعد تدمير واحد؛ يقدّم Core آثارها الثلاثة في اختيار السلسلة الإجباري ثم تتحول إلى روابط فعلية. يتضمن السيناريو تأثيرين اختياريين وواحداً إجبارياً.
4. Damage Step: Honest وShrink وRush Recklessly عبر سكربتات المحرك.
5. Snatch Steal: نقل سيطرة Battle Ox ثم إعادته بعد تدمير Equip، مع بقاء UID ومراجعة Snapshot.
6. Quick-Play target departure: Book of Moon يستهدف Battle Ox، ثم Compulsory Evacuation Device يعيده إلى اليد قبل حل Book؛ يثبت ترتيب الحل وعدم تطبيق Book على الهدف الذي غادر الملعب.
7. Equip/Target و`Duel.SwapSequence`: اختبار WASM/Lua يفعّل Black Pendant على Blue-Eyes ثم ينفذ Lua `Duel.SwapSequence` بينه وبين Battle Ox. Snapshot بعد SWAP يثبت تسلسل الموضعين، استمرار UID الفيزيائي لكل وحش، وبقاء علاقة Equip على UID الصحيح. بعد تدمير Equip بـMST يبقى الوحش في موضعه وUID نفسه وتُزال علاقة Equip المنتهية.

## سبب إصلاح SWAP
- مصدر OCGCore المثبت: `edo9300/ygopro-core` commit `1e3bcfd95560eea7bddd00ef79a13b247d9a6585`.
- `Duel.SwapSequence` يستدعي `field::swap_card`. تحفظ الدالة `info1/info2` من المواقع القديمة قبل تحديث مواقع البطاقتين، ثم تصدر `MSG_SWAP` بالمواقع الأصلية.
- كان Adapter يعكس دلالتي تطابق المواقع القديمة وتطابق المواقع بعد التبديل. أصلح `applySwap` بحيث يبدّل كائني البطاقة عند تطابق الرسالة مع الحالة القديمة، ولا يبدّل ثانية إذا كان الإسقاط يعكس التبديل بالفعل.
- بقي مسار إبطال UID للهوية المخفية أو الناقصة أو المتكررة أو غير المتسقة كما هو؛ لا يُفترض حفظ UID عند غياب هوية موثوقة من البروتوكول.
- CI #180 أثبت الإصلاح باختبارات Projection وRuntime معاً.

## ما لا يزال مفتوحاً
- تصنيف كل نوع من أنواع المراجعة العشرين الحالية بمصدره وسلوكه في Core المثبت: Runtime، Marker، Snapshot-derived، غير مستخدم، أو معالجة ناقصة. لا تضف UI handler اعتماداً على enum فقط.
- توحيد الأسماء والقوائم بين المصفوفة المولدة والتاريخ الموجود في `OCG_MESSAGE_AUDIT_AR.md`، مع إبقاء القوائم التاريخية مؤرخة وواضحة.
- تعميق قواعد ترتيب Triggers الإجباري والاختياري وتوسيع الاختبارات إلى حالات تزامن وترتيب أكثر، مع عدم تكرار سيناريو التدمير المشترك المغطى.
- مزيد من سلاسل Quick Effects والتكاليف المتقاطعة والإبطال، وأهداف تغادر الملعب أو تتغير حالتها قبل حل الرابط.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` و`MISSED_EFFECT`: تحتاج أدلة Runtime المناسبة؛ لا تساوي تغطية Parser/Unit دليلاً حياً.
- لا يوجد اختبار Android فعلي موثق، ولا APK نهائي أو Offline package. يظل ذلك مؤجلاً حتى استقرار المحرك والموارد وقياس WebView على جهاز حقيقي.
- الصور: آخر جرد أظهر 3 صور محلية مطابقة مقابل 775 مرجعاً قديماً، و0 Runtime art references صريحة؛ راجع التقرير/Artifact عند استئناف مورد الصور.

## ملفات المتابعة
- `docs/AUDIT_PHASE61_AR.md`
- `docs/OCG_MESSAGE_AUDIT_AR.md`
- `docs/ENGINE_QUALITY_ROADMAP_AR.md`
- CI #180: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546
- Artifact #180: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45301816546/artifacts/14879591227

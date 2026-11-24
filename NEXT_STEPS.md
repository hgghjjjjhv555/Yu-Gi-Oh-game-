# NEXT_STEPS — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24 — بعد CI #209 الناجح على Commit `54353a6f8f5ef7670666cb357fd867dfe60c7d26`.

ابدأ دائماً بفحص الفرع وHEAD وPR وحالة CI، ثم راجع `CURRENT_STATE.md` وهذا الملف. لا تعتبر أي خطوة مكتملة إلا بدليل جديد قابل للتحقق.

## ما أُغلق قبل المتابعة
- `SORT_CHAIN` مثبتة كرسالة Runtime من OCGCore/WASM.
- سلسلة Quick Effects متعددة الروابط تجمع تكاليف Discard وLP وإبطال تفعيلين.
- تزامن 2 Trigger اختياري + 1 إجباري مثبت في Runtime.
- هدف Book of Moon يغادر الملعب قبل الحل؛ النتيجة مطابقة لحالة Core.
- Equip/Target/UID مثبت عبر النقل والتدمير والتبديل و`Duel.SwapSequence`.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` مثبتان عبر Lua/WASM Runtime.
- `SUMMONED`, `SPSUMMONED`, `FLIPSUMMONED` أصبحت معالجة صراحة بعد نجاح الاستدعاء؛ لا يسجل Adapter محاولة ملغاة كنجاح. CI #190 هو الدليل.
- `CHAINED`: اختبار خمس روابط يثبت Payload `chain_size` ومطابقته لترتيب `CHAINING` في Runtime.
- `HAND_RES`: اختبار Transmission Gear/RPS يثبت نتائج الجولات المتكررة، tuple اللاعبين، ومجال القيم 1–3 في Runtime.
- إصدار Core الفعلي داخل WASM مثبت: `ocgcore-wasm@0.1.6` → Wrapper commit `21c26abd...` → Gitlink Core `baa3881d...`؛ لا تستخدم Core HEAD المتحرك بدلاً منه.
- `CARD_SELECTED`: مسار Lua `Duel.HintSelection` مثبت في CI #203، بما يشمل locations وموضع Set وعدم كشف Passcodes. مسار Processor/Patrician لا يزال مفتوحاً.
- `RANDOM_SELECTED`: CI #209 يثبت recipient field وموضع Set العشوائي في Runtime، دون Passcode. لا يوجد UI handler؛ أي عرض مستقبلي يجب أن يحترم player recipient.

## الأولوية 1 — إغلاق تصنيف 17 رسالة حالية
Matrix CI #209: 94 نوعاً إجمالاً، و17 `review_required`:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

1. اعتمد Gitlink Core المعبأ `baa3881d0bae48e9994f915f5c931be53c1ba8ef` كمرجع أساسي، وراجع جدول `OCG_MESSAGE_AUDIT_AR.md`؛ لا تستخدم `master` أو Commit أحدث دون مقارنة.
2. 10 من الـ17 لها Writers في Core المعبأ، و7 لم يُعثر لها على Writer. العدد 17 يظل تصنيف `review_required` ساكناً، وليس عدد Bugs.
3. أُغلق Runtime Payload لـ`CHAINED` و`HAND_RES` في CI #195؛ لا تضف state handlers لهما ما داما Markers/نتائج لا تغير حالة اللوحة.
4. الأولوية الآن: مسار Processor الثاني لـ`CARD_SELECTED` عند اختيار هدف الهجوم/Patrician، ثم `MATCH_KILL` (سيناريو Runtime فعلي إن أمكن). `PLAYER_HINT` Payload ونطاق اللاعب وADD/REMOVE مثبتة؛ `RANDOM_SELECTED` Payload وrecipient مثبتان. لا تضف UI handlers قبل تحديد سلوك العرض والخصوصية المطلوب.
5. `DAMAGE_STEP_START` مثبت كـMarker توقيت في اختبارات Damage Step؛ لا تنشئ state مستقل بلا حاجة UI مثبتة.
6. `AI_NAME/SHOW_HINT` رسائل Lua debug؛ لا تضفها إلى واجهة المبارزة العادية دون وجود استدعاء من سكربتات اللعبة أو متطلب UI.
7. `TAG_SWAP` لمسار Tag Duel غير المدعوم حالياً. `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer؛ علاقات Equip/Target تتم مصالحتها عبر Query Snapshot.
8. `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المعبأ؛ `WAITING` حالة API وليست رسالة. لا تضف handlers تخمينية.

## الأولوية 2 — تعميق المحرك دون تكرار التغطية الحالية
- وسّع Trigger ordering إلى أكثر من تركيبة، مع تمييز ترتيب اللاعب الأول والثاني، وسبب الإجباري/الاختياري، وترتيب الروابط النهائي.
- اختبر سلاسل Quick Effects بتكاليف مختلفة وإبطال تفعيل وإبطال تأثير مستقل، مع عدة أهداف تتغير أو تغادر الملعب قبل الحل.
- اختبر Equip/Target/UID بعد النقل والتدمير والإزالة والإرجاع والتبديل؛ أضف Shuffle فقط عندما يقدم Core هوية موثوقة.
- أضف Snapshot assertions بعد كل انتقال Core في سيناريوهات العلاقات والسلاسل، لا في الحالة النهائية فقط.

## الأولوية 3 — فجوات Prompts
- `MISSED_EFFECT`: أنشئ سيناريو بطاقة/توقيت يثبت الرسالة من Lua/WASM الحقيقي، مع التحقق من عدم كشف بطاقة مخفية.
- راجع أي Prompt آخر لا يملك إلا Unit/Parser evidence، وصنّفه بوضوح. لا تعِد فتح `ANNOUNCE_ATTRIB` أو `ROCK_PAPER_SCISSORS`؛ لهما أدلة Runtime حقيقية.

## الأولوية 4 — الموارد والصور
- راجع مصادر 775 مرجع صورة قديم، التراخيص، قابلية الجلب وبدائل فشل الشبكة.
- لا تستنتج توفر صورة محلية من وجود resolver أو اسم ملف.
- لا تبدأ Offline package النهائي قبل حسم التغطية والتراخيص والحجم.

## الأولوية 5 — CPU والأجهزة
- تطوير Deck-specific AI بعد المحافظة على قانونية الردود وعدم التعليق، مع اختبارات استراتيجية قابلة للتكرار.
- Hard وNormal حالياً يشتركان في one-ply heuristic؛ لا تدّعِ عمقاً استراتيجياً إضافياً قبل قياس ذلك.
- لا تستخدم Benchmark الداخلي كدليل مقارنة مع WindBot أو yugioh_AI دون إعداد متكافئ.
- اختبر Chrome/WebView على Android منخفض الذاكرة مع FPS/frame time/PSS على جهاز فعلي قبل APK النهائي.

## شروط الإغلاق
- كل تعديل يتبعه Unit وIntegration ذات صلة ثم CI الكامل.
- لا تحذف Assertions ولا تخففها لتجاوز الفشل.
- سجّل Commit المصدر وRun ID والنتائج والأرقام وحدود الاختبار في تقرير المرحلة.
- أبقِ PR #2 Draft وغير مدمج، ولا تلمس `main` دون طلب صريح.

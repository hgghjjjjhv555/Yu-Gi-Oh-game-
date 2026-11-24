# NEXT_STEPS — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24 — بعد CI #190 الناجح على Commit `a58ffbcbf302a97809de5b82b32e66ac28a7478d`.

ابدأ دائماً بفحص الفرع وHEAD وPR وحالة CI، ثم راجع `CURRENT_STATE.md` وهذا الملف. لا تعتبر أي خطوة مكتملة إلا بدليل جديد قابل للتحقق.

## ما أُغلق قبل المتابعة
- `SORT_CHAIN` مثبتة كرسالة Runtime من OCGCore/WASM.
- سلسلة Quick Effects متعددة الروابط تجمع تكاليف Discard وLP وإبطال تفعيلين.
- تزامن 2 Trigger اختياري + 1 إجباري مثبت في Runtime.
- هدف Book of Moon يغادر الملعب قبل الحل؛ النتيجة مطابقة لحالة Core.
- Equip/Target/UID مثبت عبر النقل والتدمير والتبديل و`Duel.SwapSequence`.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` مثبتان عبر Lua/WASM Runtime.
- `SUMMONED`, `SPSUMMONED`, `FLIPSUMMONED` أصبحت معالجة صراحة بعد نجاح الاستدعاء؛ لا يسجل Adapter محاولة ملغاة كنجاح. CI #190 هو الدليل.

## الأولوية 1 — إغلاق تصنيف 17 رسالة حالية
Matrix CI #190: 94 نوعاً إجمالاً، و17 `review_required`:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

1. ابدأ من جدول المصدر في `OCG_MESSAGE_AUDIT_AR.md` ولا تعِد جرد الرسائل العشرين القديمة؛ ثلاثة منها أُغلقت بمعالجة علامات نجاح Summon.
2. 10 من الـ17 لها Writers في Core المثبت، و7 لم يُعثر لها على Writer في الملفات المصدرية التي تمت مراجعتها. تحقق من أي اختلاف بين إصدار WASM المعبأ ومصدر Core قبل تصنيفها نهائياً.
3. للرسائل ذات Writer: حدد هل هي Marker بلا حالة، أم UI hint، أم نتيجة Prompt، أم Tag Duel، ثم أضف Runtime assertion للـPayload والخصوصية والترتيب فقط إذا كان لها أثر فعلي في وضع اللعبة المدعوم.
4. `AI_NAME/SHOW_HINT` رسائل Lua debug؛ لا تضفها إلى واجهة المبارزة العادية دون وجود استدعاء من سكربتات اللعبة أو متطلب UI.
5. `CARD_SELECTED` و`CHAINED` و`DAMAGE_STEP_START` لا تُحوّل إلى state handlers لمجرد وجود Writer؛ أثبت أثرها أو وثّق أنها Markers لا تغير الحالة.
6. `HAND_RES` نتيجة RPS، و`PLAYER_HINT` يضيف/يزيل وصفاً للاعب، و`RANDOM_SELECTED` يحمل قائمة مواقع بطاقات؛ افحص خصوصية البيانات قبل أي عرض UI.
7. `MATCH_KILL` حدث خاص عند تأثير Match Kill، و`TAG_SWAP` لمسار Tag Duel غير المدعوم حالياً.
8. `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer في Core المصدر المثبت؛ راجع Query Snapshot قبل أي handler. `WAITING` حالة API وليست رسالة. لا تضف handlers تخمينية للأنواع التي لا يرسلها Core.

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

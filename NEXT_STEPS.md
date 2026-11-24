# NEXT_STEPS — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24 — بعد CI #259 الناجح على Commit `03aa85669bc27f471b2b3bb994d740819ab0eb37`.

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
- `CARD_SELECTED`: كلا المسارين مثبتان Runtime؛ Lua `Duel.HintSelection` في CI #203، وAttack Processor/Patrician في CI #237. الرسالة location-only ولا تغير حالة الملعب؛ لا تضف state handler تخمينياً. يمكن بحث temporary highlight كقرار UI مستقل.
- SEGOC: ترتيب الفئات الأربع مثبت عندما يكون P0 صاحب الدور (CI #223) وعندما يكون P1 صاحب الدور (CI #239)، مع انعكاس ترتيب turn-player/opponent.
- Cross-chain: CI #241 أثبت Quick Effect بكلفة 1000 LP؛ CI #246 وسّعها إلى Triggerين للاعب واحد؛ CI #251 أثبت Trigger من كل لاعب؛ CI #253 أثبت Triggerين Mandatory لكل لاعب؛ CI #256 يضيف Discard ثم LP cost في Quick Effect عابر للاعبين؛ CI #259 يضيف Quick Effect ثانياً من المتحكم المقابل بكلفة 500 LP يرد على Battle Ox ويبطل تفعيله وحده. Integration 90/90.
- CI #255 فشل في Assertion لأن Blue-Eyes كان مستخدماً أيضاً كـDeck filler، فبقيت نسخ أخرى باليد بعد Discard؛ استُبدل filler بـGene-Warped Warwolf في CI #256، دون حذف Assertions على حركة نسخة الكلفة أو ترتيب MOVE/PAY_LPCOST.
- CI #246 يلتقط Query Snapshot عند كل `advance()` في multi-trigger chain؛ CI #249 يضيف snapshots لاختبار Book/Compulsory عند حدود Core الخارجية، ويثبت أن MOVE يسبق `CHAIN_SOLVED`، وأن أول Snapshot بعد دفعة MOVE يظهر Battle Ox في اليد وخارج MZONE. Core يجمع MOVE وCHAIN_SOLVED في دفعة خارجية واحدة، فلا توجد لقطة وسيطة منفصلة بينهما.
- التمييز بين `CHAIN_DISABLED` و`CHAIN_NEGATED` مثبت مسبقاً: Skill Drain يصدر `CHAIN_DISABLED` وحده، وSolemn Judgment يصدر `CHAIN_NEGATED` وحده. لا تعِد هذه السيناريوهات.
- `RANDOM_SELECTED`: CI #209 يثبت recipient field وموضع Set العشوائي في Runtime، دون Passcode. لا يوجد UI handler؛ أي عرض مستقبلي يجب أن يحترم player recipient.
- CI #249 يثبت Query Snapshot لاختبار الهدف المغادر قبل حل Book، مع MOVE قبل `CHAIN_SOLVED` وحالة اليد عند أول حدّ `advance()` متاح.
- CI #251 يثبت Trigger واحداً لكل جهة؛ CI #253 يثبت Triggerين Mandatory لكل جهة؛ CI #256 يضيف Discard + LP cost؛ CI #259 يثبت Quick Effect ثانياً عابراً للاعبين مع 500 LP وإبطال الرابط الأول.

## الأولوية 1 — تثبيت تصنيف 17 رسالة Matrix الحالية
Matrix CI #256: 94 نوعاً إجمالاً، و17 `review_required` (فحص ساكن لمراجع Adapter، وليس عدد Bugs). جميع الأنواع السبعة عشر لها تصنيف مصدر/Runtime في `OCG_MESSAGE_AUDIT_AR.md`؛ لا يوجد بينها Bug Adapter مثبت حتى الآن:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

1. اعتمد Gitlink Core المعبأ `baa3881d0bae48e9994f915f5c931be53c1ba8ef` كمرجع أساسي، وراجع جدول `OCG_MESSAGE_AUDIT_AR.md`؛ لا تستخدم `master` أو Commit أحدث دون مقارنة.
2. 10 من الـ17 لها Writers في Core المعبأ، و7 لم يُعثر لها على Writer. العدد 17 يظل تصنيف `review_required` ساكناً، وليس عدد Bugs.
3. أُغلق Runtime Payload لـ`CHAINED` و`HAND_RES` في CI #195؛ لا تضف state handlers لهما ما داما Markers/نتائج لا تغير حالة اللوحة.
4. مسارا `CARD_SELECTED` الآن مثبتان (CI #203 و#237): Lua `Duel.HintSelection` وAttack Processor. لا حاجة إلى state handler؛ قرار temporary highlight إن لزم فهو قرار واجهة. `MATCH_KILL` و`PLAYER_HINT` و`RANDOM_SELECTED` لها أدلة Runtime للـPayload والترتيب/recipient؛ لا تضف UI handlers بلا متطلب عرض وخصوصية واضح.
5. `DAMAGE_STEP_START` مثبت كـMarker توقيت في اختبارات Damage Step؛ لا تنشئ state مستقل بلا حاجة UI مثبتة.
6. `AI_NAME/SHOW_HINT` رسائل Lua debug؛ لا تضفها إلى واجهة المبارزة العادية دون وجود استدعاء من سكربتات اللعبة أو متطلب UI.
7. `TAG_SWAP` لمسار Tag Duel غير المدعوم حالياً. `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer؛ علاقات Equip/Target تتم مصالحتها عبر Query Snapshot.
8. `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المعبأ؛ `WAITING` حالة API وليست رسالة. لا تضف handlers تخمينية.

## الأولوية 2 — تعميق المحرك دون تكرار التغطية الحالية
- CI #253 غطى مجموعتين Mandatory فيهما Triggerان لكل لاعب؛ CI #259 غطى Quick Effect ثانياً من المتحكم المقابل بكلفة 500 LP وإبطال Quick Effect الأول. لا تعِد هذين السيناريوهين.
- الخطوة التالية: أضف Optional Trigger إلى جانب Mandatory لدى كلا المتحكمين، مع التحقق من SEGOC وترتيب prompts وPass والروابط التي تختارها الأطراف. لا تكرر مجموعة Mandatory-only الأربع الحالية.
- بعد ذلك اختبر تفاعل Optional Trigger مع Quick Effect في النافذة الصحيحة، وتأكد أن كل استجابة تقبل مرة واحدة ولا يعاد فتح التأثير نفسه في نافذة لاحقة.
- اختبار Book/Compulsory لديه snapshots عند كل `advance()`؛ Core يجمع MOVE وCHAIN_SOLVED في batch واحدة، لذلك لا تطلب Snapshot داخلية بينهما.
- لا تعِد `CHAIN_DISABLED` مقابل `CHAIN_NEGATED`؛ Skill Drain وSolemn Judgment يثبتان الفرق. تابع Equip/Target/UID بعد النقل والتدمير والإزالة والإرجاع والتبديل، مع Snapshots عند كل حد خارجي.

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

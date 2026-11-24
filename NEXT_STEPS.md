# NEXT_STEPS — Yu-Gi-Oh Game

آخر تحديث: 2026-11-25 (بتوقيت بغداد) — Run #326 ناجح بالكامل على Commit الكود `7bf4669faa33dddc1e25471335a1fbe0e40a00ad`؛ تقرير المرحلة 63 أغلق اختيار مواد Fusion الخاص بـOverdragon.

ابدأ دائماً بفحص الفرع وHEAD وPR وحالة CI، ثم راجع `CURRENT_STATE.md` وهذا الملف. لا تعتبر أي خطوة مكتملة إلا بدليل جديد قابل للتحقق.

## أحدث تحديث مثبت — Run #326 / المرحلة 63

- Commit الكود: `7bf4669faa33dddc1e25471335a1fbe0e40a00ad`؛ [CI #326 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806).
- Unit **836/836**؛ Self-check **60/60**؛ OCGCore Integration **101/101**؛ Fuzz **100/100**؛ CPU benchmark **50/50** زوجاً صالحاً؛ Production build وCard Manifest وMessage Matrix ورفع Artifact كلها ناجحة.
- أُغلقت الحالة التي كانت مسجلة تالياً بعد المرحلة 62: اختيار مواد Deck-specific في Deck زين مع Power Bond وChimeratech Overdragon. لا تخلطها مع Fusion-target selection التي أُغلقت في المرحلة 62؛ هذه فجوة مختلفة تخص عدد المواد عندما يسمح Core بالتأكيد مع بقاء مادة قانونية.
- Regression الأحمر أثبت أن Core يرسل `SELECT_UNSELECT_CARD` مع `can_finish=true` ومادة خامسة متاحة، بينما CPU كان يجيب `index:null`. بعد السياسة، يختار CPU المادة الخامسة عندما تفتح هجمة إضافية ضد وحش خصم وتترك ضرر Power Bond المتوقع فوق حد أمان 1000 LP. اختبار OCGCore يثبت المواد الخمس في Fusion Summon الفعلي.
- السياسة محصورة بـPower Bond/Overdragon؛ لا تعممها على Fusion monsters أو Decks أخرى. لا تغيير في Core أو Adapter أو Parser.
- Fuzz: 71,019 field snapshots؛ 2,902,362 projected-card checks؛ 7,173 UID MOVE identity checks؛ صفر UID/field-state mismatch، وصفر rejected/unanswered responses. Benchmark: Hard 79/21 وNormal 21/79، وهي مقارنة داخلية لا تقيس أداءً خارجياً أو عمق بحث إضافياً.
- Manifest **3,208** بطاقة؛ Matrix **94/17** (17 مراجعة تصنيف وليست 17 Bug). Artifact [14966207975](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806/artifacts/14966207975)، 282,207 bytes.
- التفاصيل والأرقام وحدود الاستنتاج في [تقرير المرحلة 63](docs/AUDIT_PHASE63_AR.md). PR #2 لا يزال Draft وغير مدمج؛ `main` ما زال على `dea523b07dc69c222358606f8c5887d98094d956`.

## الخطوة التالية حسب الخطة المحدّثة

- الحالة Deck-specific التالية: **قرار حفظ مورد يُستخدم مرة واحدة في الدور**، لا إعادة اختبار Fusion target أو Overdragon material choice.
- قبل اختيار البطاقة: افحص Deck/Prompt الفعلي ونص البطاقة وعدد الاستخدامات أو حالة الدور التي يحفظها Core، وتأكد من الخيارات القانونية والموارد المنافسة. لا تفترض أن المورد يجب حفظه دائماً؛ اربط القرار بقيمة حالية ملموسة.
- اكتب Regression قابلاً للتكرار أولاً، وأثبت بالـPrompt/Response أن السلوك الحالي يهدر المورد أو يستهلكه في توقيت منخفض القيمة. لا تغيّر السياسة قبل رؤية الاختبار الأحمر.
- بعد ذلك فقط أضف سياسة Deck-specific ضيقة، واختبر حالات: وجود فرصة أفضل لاحقاً، عدم وجود فرصة بديلة، وعدم قانونية/نفاد المورد. لا تؤثر في قرارات Decks أخرى.
- استمر في مراقبة Matrix: **94/17** ثابتة؛ 17 تصنيف مراجعة وليست 17 Bug. لا تضف Adapter handlers إلا إذا أثبت Core Writer وParser وRuntime أن معالجة الحالة أو العرض مطلوبة فعلاً.
- حافظ على أن Hard وNormal يستخدمان نفس طبقة heuristic من خطوة واحدة حالياً؛ لا تصف Hard بأنه بحث أعمق. Benchmark الحالي داخلي بين Decks/سياسات المشروع، وليس مقارنة خارجية.
- لا تبدأ APK/Offline النهائي ولا تعلن Android performance قبل قياس جهاز فعلي ومراجعة التراخيص/حجم الموارد. لا تدمج PR #2 إلى `main`.

## ما أُغلق قبل المتابعة
- `SORT_CHAIN` مثبتة كرسالة Runtime من OCGCore/WASM.
- سلسلة Quick Effects متعددة الروابط تجمع تكاليف Discard وLP وإبطال تفعيلين.
- ترتيب Mandatory/Optional Trigger Effects مثبت عبر الطرفين بثمانية Triggers في CI #223؛ Quick Effect ضد Optional Trigger في CI #265، وتتابع Quick Effectين عابرين للمتحكمين بكلفتين مستقلتين بعد mixed SEGOC في CI #283.
- هدف Book/Compulsory يغادر MZONE إلى اليد ثم يعود إلى MZONE قبل حل Book؛ Core يمسح العلاقة القديمة مع بقاء UID الفيزيائي نفسه، مثبت في CI #288.
- Equip/Target/UID مثبت عبر النقل والتدمير والتبديل و`Duel.SwapSequence`.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` مثبتان عبر Lua/WASM Runtime.
- `SUMMONED`, `SPSUMMONED`, `FLIPSUMMONED` أصبحت معالجة صراحة بعد نجاح الاستدعاء؛ لا يسجل Adapter محاولة ملغاة كنجاح. CI #190 هو الدليل.
- `CHAINED`: اختبار خمس روابط يثبت Payload `chain_size` ومطابقته لترتيب `CHAINING` في Runtime.
- `HAND_RES`: اختبار Transmission Gear/RPS يثبت نتائج الجولات المتكررة، tuple اللاعبين، ومجال القيم 1–3 في Runtime.
- إصدار Core الفعلي داخل WASM مثبت: `ocgcore-wasm@0.1.6` → Wrapper commit `21c26abd...` → Gitlink Core `baa3881d...`؛ لا تستخدم Core HEAD المتحرك بدلاً منه.
- `CARD_SELECTED`: كلا المسارين مثبتان Runtime؛ Lua `Duel.HintSelection` في CI #203، وAttack Processor/Patrician في CI #237. الرسالة location-only ولا تغير حالة الملعب؛ لا تضف state handler تخمينياً. يمكن بحث temporary highlight كقرار UI مستقل.
- SEGOC: ترتيب الفئات الأربع مثبت عندما يكون P0 صاحب الدور (CI #223) وعندما يكون P1 صاحب الدور (CI #239)، مع انعكاس ترتيب turn-player/opponent.
- Cross-chain: CI #241/#246/#251/#253/#256/#259 تثبت حالات Mandatory وتكاليف Quick Effect؛ CI #265 يثبت Quick Effect ضد Optional Trigger؛ CI #283 يثبت Quick Effectين متقاطعين بعد مجموعتي Mandatory/Optional بكلفتي 500 و300 LP، مع إبطال Battle Ox وحده وحل Mystic Tomato. CI #277 يثبت `MISSED_EFFECT` والخصوصية. CI #283 Integration 94/94؛ CI #288 أضاف اختبار target re-entry مستقلاً وأبقى التغطية السابقة، Integration 95/95.
- CI #255 فشل في Assertion لأن Blue-Eyes كان مستخدماً أيضاً كـDeck filler، فبقيت نسخ أخرى باليد بعد Discard؛ استُبدل filler بـGene-Warped Warwolf في CI #256، دون حذف Assertions على حركة نسخة الكلفة أو ترتيب MOVE/PAY_LPCOST.
- CI #246 يلتقط Query Snapshot عند كل `advance()` في multi-trigger chain؛ CI #249 يضيف snapshots لاختبار Book/Compulsory عند حدود Core الخارجية، ويثبت أن MOVE يسبق `CHAIN_SOLVED`، وأن أول Snapshot بعد دفعة MOVE يظهر Battle Ox في اليد وخارج MZONE. Core يجمع MOVE وCHAIN_SOLVED في دفعة خارجية واحدة، فلا توجد لقطة وسيطة منفصلة بينهما.
- التمييز بين `CHAIN_DISABLED` و`CHAIN_NEGATED` مثبت مسبقاً: Skill Drain يصدر `CHAIN_DISABLED` وحده، وSolemn Judgment يصدر `CHAIN_NEGATED` وحده. لا تعِد هذه السيناريوهات.
- `RANDOM_SELECTED`: CI #209 يثبت recipient field وموضع Set العشوائي في Runtime، دون Passcode. لا يوجد UI handler؛ أي عرض مستقبلي يجب أن يحترم player recipient.
- CI #249 يثبت Query Snapshot لخروج الهدف قبل حل Book؛ CI #288 يضيف MZONE→HAND→MZONE قبل حل الرابط السابق، ويثبت MOVE بالترتيب وانتهاء العلاقة القديمة مع بقاء UID. لا تكرر هذين السيناريوهين.
- CI #251 يثبت Trigger واحداً لكل جهة؛ CI #253 يثبت Triggerين Mandatory لكل لاعب؛ CI #223 يثبت Mandatory/Optional عبر الطرفين؛ CI #256 يضيف Discard + LP cost؛ CI #259 يثبت Quick Effect ثانياً عابراً للاعبين؛ CI #265 يثبت Quick Effect ضد Optional Trigger للخصم مع 500 LP وإبطال link 4؛ CI #283 يحافظ على اختبار #265 ويضيف رد Quick Effect ثانياً من الطرف الآخر مع كلفة 300 LP وإبطال الرابط الخامس.

## الأولوية 1 — تثبيت تصنيف 17 رسالة Matrix الحالية
Matrix CI #288: 94 نوعاً إجمالاً، و17 `review_required` (فحص ساكن لمراجع Adapter، وليس عدد Bugs). جميع الأنواع السبعة عشر لها تصنيف مصدر/Runtime في `OCG_MESSAGE_AUDIT_AR.md`؛ لا يوجد بينها Bug Adapter مثبت حتى الآن:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

1. اعتمد Gitlink Core المعبأ `baa3881d0bae48e9994f915f5c931be53c1ba8ef` وWrapper commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` كمرجعين؛ تمت مطابقة فروع Parser للأنواع الـ17 في `src/messages.ts` و`src/type_message.ts`. لا تستخدم `master` أو Commit أحدث دون مقارنة.
2. 10 من الـ17 لها Writers في Core المعبأ، و7 لم يُعثر لها على Writer. العدد 17 يظل تصنيف `review_required` ساكناً، وليس عدد Bugs.
3. أُغلق Runtime Payload لـ`CHAINED` و`HAND_RES` في CI #195؛ لا تضف state handlers لهما ما داما Markers/نتائج لا تغير حالة اللوحة.
4. مسارا `CARD_SELECTED` الآن مثبتان (CI #203 و#237): Lua `Duel.HintSelection` وAttack Processor. لا حاجة إلى state handler؛ قرار temporary highlight إن لزم فهو قرار واجهة. `MATCH_KILL` و`PLAYER_HINT` و`RANDOM_SELECTED` لها أدلة Runtime للـPayload والترتيب/recipient؛ لا تضف UI handlers بلا متطلب عرض وخصوصية واضح.
5. `DAMAGE_STEP_START` مثبت كـMarker توقيت في اختبارات Damage Step؛ لا تنشئ state مستقل بلا حاجة UI مثبتة.
6. `AI_NAME/SHOW_HINT` رسائل Lua debug؛ لا تضفها إلى واجهة المبارزة العادية دون وجود استدعاء من سكربتات اللعبة أو متطلب UI.
7. `TAG_SWAP` لمسار Tag Duel غير المدعوم حالياً. `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer؛ علاقات Equip/Target تتم مصالحتها عبر Query Snapshot.
8. `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المعبأ؛ `WAITING` حالة API وليست رسالة. لا تضف handlers تخمينية.

## الأولوية 2 — تعميق المحرك دون تكرار التغطية الحالية
- CI #223 يثبت SEGOC عند اجتماع Mandatory وOptional من كلا المتحكمين (ثمانية Triggers)، وCI #239 يثبت عكس أولوية صاحب الدور؛ لا تكرر هذه التغطية.
- CI #265 يضيف Quick Effect بعد Optional Trigger للخصم، مع كلفة 500 LP وإبطال الرابط الاختياري الرابع فقط. لا تعِد هذا السيناريو أو Mandatory-only في CI #253.
- CI #283 أغلق Quick Effectين متقاطعين بعد mixed Optional SEGOC؛ وCI #454462/454519 أثبتا مزج التسعة Triggers مع Quick Effect عند أولوية P0 ثم P1. CI #454572 أغلق أيضاً علاقة Equip/Target أثناء نقل السيطرة قبل حل MST الأقدم. لا تكرر هذه التغطيات أو Snatch Steal/SWAP/Equip destruction السابقة.
- CI #288 يغلق target re-entry: انتقال MZONE→HAND→MZONE داخل رابط Compulsory قبل حل Book؛ العلاقة القديمة تنتهي، UID يبقى. لا تكرر هذا السيناريو أو مغادرة Book/Compulsory البسيطة في CI #249.
- Core يجمع MOVE وCHAIN_SOLVED في batch خارجية واحدة؛ في CI #288 تم التحقق من HINT داخل حل Book بعد العودة وقبل CHAIN_SOLVED، ومن Snapshot/UID عند حدود advance()، دون الادعاء بوجود Snapshot داخلية بين MOVE وCHAIN_SOLVED.
- المتابعة ذات القيمة: اختبر انتقالاً مختلفاً فعلاً مثل banish facedown ثم إعادة الاستدعاء، أو هدفاً متعلقاً بـEquip يتغير بعد control transfer وقبل الحل؛ لا تكرر Snatch Steal/SWAP/Equip destruction المثبتة. لا تعِد `CHAIN_DISABLED` مقابل `CHAIN_NEGATED`؛ Skill Drain وSolemn Judgment يثبتان الفرق.

## الأولوية 3 — إغلاق التصنيف دون handlers تخمينية
- `AI_NAME/SHOW_HINT` أُغلقت Runtime في CI #281: Writers في `libdebug.cpp`، نصوص مطابقة وترتيب صحيح؛ لا UI events في Adapter، لذلك تبقى Debug-only في الوضع الحالي.
- `MISSED_EFFECT` أُغلق Runtime في CI #277؛ لا تعِد اختباره إلا عند تغيير Parser/Adapter/Core.
- `TAG_SWAP` Writer حقيقي لمسار Tag Duel يبدّل قوائم Main/Hand/Extra بين أعضاء الفريق؛ التطبيق الحالي 1v1 ولا يملك handler، لذا لا تعدّه Bug في 1v1 ولا تضف دعماً جزئياً.
- الأنواع السبعة بلا Writer في Core المثبت: `CREATE_RELATION`, `CUSTOM_MSG`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `START`, `WAITING`. لا تضف handlers تخمينية؛ Equip/Target تصالحهما Snapshot و`WAITING` حالة API.
- لا تعِد فتح `ANNOUNCE_ATTRIB` أو `ROCK_PAPER_SCISSORS`؛ لهما أدلة Runtime حقيقية.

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

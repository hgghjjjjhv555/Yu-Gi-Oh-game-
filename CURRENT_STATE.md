# CURRENT_STATE — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24

## المستودع والفرع
- المستودع: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- آخر Commit كود اجتاز CI الكامل: `31cb29ddb9e008e69c514feb1bbad0c471ca5adb` عبر CI #241.
- بعد Commit الكود هذا، التحديثات التالية توثيقية فقط؛ لم تتغير ملفات الكود.
- PR #2 مفتوح بوضع Draft وغير مدمج إلى `main`.
- لم تُجرَ أي تغييرات على `main` ولم يُدمج PR.

## آخر تحقق كامل للكود — CI #241
- [Run 45402319458 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458).
- Commit المختبر: `31cb29ddb9e008e69c514feb1bbad0c471ca5adb` (SEGOC مع اللاعب الثاني صاحب الدور، وQuick Effect يرد على Trigger Effect بكلفة LP وإبطال التفعيل).
- Unit: **834/834**.
- Self-check: **60/60**.
- OCGCore Integration: **86/86**.
- Fuzz: **100/100** مبارزة مكتملة، 0 غير مكتملة.
- Production build: نجاح؛ بقي تحذير Vite بشأن JSON import دون import attributes وتحذيرات حجم chunks، ولم تمنع البناء.

## Fuzz — تطابق الحالة والهوية — CI #241
- 70,729 لقطة ملعب.
- 2,867,898 مقارنة بطاقة/موضع.
- 7,112 فحص UID عبر انتقالات MOVE واضحة؛ 0 اختلاف.
- 0 اختلاف Projection.
- 70,629 Prompt و70,629 رد؛ 0 رد مرفوض و0 Prompt بلا إجابة.
- 0 Fuzz Guard surrender.
- 11,520 حدث سلسلة؛ 2,308 تفعيل روابط؛ 2,267 جلسة سلسلة بدأت؛ 2,259 أصدرت `CHAIN_END`.
- الجلسات الثماني المتبقية انتهت جميعها بفوز نهائي من Core؛ 0 جلسات غير نهائية معلقة.
- 71 لقطة LP سالبة رُصدت في المقياس التشخيصي؛ لم تُنتج إخفاقاً أو اختلاف حالة في بوابة Fuzz. لا تُفسر وحدها كعيب دون فحص سياق كل لقطة.

## CPU benchmark — CI #241
- Hard: 80 فوزاً، 20 خسارة، 0 تعادل؛ متوسط القرار 0.3337ms، p95=1.1378ms، p99=1.1920ms.
- Normal: 20 فوزاً، 80 خسارة، 0 تعادل؛ متوسط القرار 0.2889ms، p95=1.1368ms، p99=1.1897ms.
- 50 زوجاً صالحاً، Hard بدأ أولاً في 50 وNormal في 50؛ 30 Hard sweep و20 split و0 Normal sweep.
- هذه مقارنة داخلية بين إعدادَي CPU الحاليين؛ Hard وNormal يشتركان في Heuristic من خطوة واحدة. لا تثبت بحثاً أعمق أو تفوقاً على Bots خارجية أو أداء Android.

## Card manifest وMatrix — CI #241
- Card manifest: **3,208** معرف بطاقة فريد.
- OCGCore message matrix: **94** نوعاً؛ **17** تتطلب مراجعة Handler.
- Artifact: [14924656732](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458/artifacts/14924656732)، الحجم 282,121 bytes.
- قائمة الـ17 الحالية: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.
`CHAINED` و`HAND_RES` لهما Runtime assertions على Payload والترتيب من CI #195. مسارا `CARD_SELECTED` (Lua وAttack Processor) مثبتان في CI #203 و#237. `RANDOM_SELECTED` يثبت recipient وموقع Set دون Passcode في CI #209؛ و`PLAYER_HINT` مثبت في CI #225؛ و`MATCH_KILL` في CI #232. CI #239 يثبت ترتيب SEGOC عندما يكون اللاعب 1 هو turn-player، وCI #241 يثبت Quick Effect بكلفة LP يرد على Trigger Effect ويبطل تفعيله. بقاؤها ضمن 17 سببه أن Matrix الساكنة تقيس مراجع Adapter، لا التغطية السلوكية.
- العدد 17 ليس 17 Bug مثبتاً.

## إصدار Core الفعلي داخل WASM
- Lockfile يثبت `ocgcore-wasm@0.1.6`.
- Wrapper: `n1xx1/ocgcore-wasm` commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Gitlink `cpp/ygo` داخل شجرة الحزمة: `edo9300/ygopro-core` commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- المرجع السابق `1e3bcfd...` متقدم بخمسة Commits؛ المقارنة لم تظهر تغيير Writers الرسائل المدققة، وتم التحقق مباشرة من Writers في Gitlink المطابق للحزمة.
- تفاصيل الرسائل والمواضع الدقيقة في `docs/OCG_MESSAGE_AUDIT_AR.md`.

## أدلة Runtime للمحرك
1. `SORT_CHAIN`: رسالة Runtime فعلية عند تزامن تأثيري `EFFECT_ATTACK_COST`، مع اختيار ترتيب قانوني والتحقق من Marker التنفيذ.
2. سلسلة متعددة الروابط تشمل Quick-Play وDiscard وتكاليف LP وإبطال تفعيلين، مع الحل العكسي الصحيح.
3. Sangan وWitch of the Black Forest وDandylion تتزامن بعد تدمير واحد؛ يعرض Core التأثيرات الثلاثة في اختيار إجباري ثم تتحول إلى روابط.
4. Damage Step: Honest وShrink وRush Recklessly عبر سكربتات Core/Lua.
5. Snatch Steal: نقل سيطرة Battle Ox ثم إعادته بعد تدمير Equip، مع بقاء UID ومراجعة علاقة Equip.
6. Book of Moon + Compulsory Evacuation Device: يغادر الهدف MZONE قبل حل Book، ويثبت الحل العكسي وعدم تطبيق التأثير على هدف خرج من الملعب.
7. `Duel.SwapSequence`: تبادل موضعي Blue-Eyes وBattle Ox مع استمرار UID الفيزيائي وعلاقة Equip الصحيحة، ثم تدمير Equip دون فقد UID.
8. `ANNOUNCE_ATTRIB`: Earthshaker Lua الحقيقي يصدر Prompt ويقبل إجابة الطرفين.
9. `ROCK_PAPER_SCISSORS`: Transmission Gear يصل إلى Prompt داخل Damage Step في WASM الحقيقي؛ CI #195 يثبت كذلك `HAND_RES` لكل جولة، tuple اللاعبين، والقيم 1–3 مع تكرار التعادل.
10. `CHAINED`: CI #195 يثبت Payload `chain_size` ومطابقته لترتيب `CHAINING` في سلسلة خمس روابط.
11. `CARD_SELECTED`: CI #203 يثبت مسار Lua `Duel.HintSelection`، وCI #237 يثبت مسار Attack Processor/Patrician؛ كلاهما يعيد locations فقط بلا Passcodes. الرسالة إشارة عرض عابرة ولا تغير حالة الملعب؛ قرار التمييز البصري المؤقت منفصل عن مزامنة الحالة.
12. `RANDOM_SELECTED`: CI #209 يثبت `Group.RandomSelect`، recipient=1، موقع Set عشوائي واحد مع موضع مقلوب ودون Passcode.
13. علامات الاستدعاء: Core يصدر `SUMMONING` قبل حسم نجاح Normal Summon، ولا يصدر `SUMMONED` عند إبطال الاستدعاء. يصدر `SUMMONED` بعد النجاح. Adapter الآن يؤخر حدث UI والسجل حتى علامة النجاح، ويلغي المحاولة المعلقة عند خروج البطاقة من MZONE.
14. `PLAYER_HINT`: CI #225 يثبت أربع رسائل ADD/REMOVE للاعبين 0 و1، مع وصف 64-bit ثابت وترتيب صحيح أثناء حل السلسلة.
15. `MATCH_KILL`: CI #232 يثبت رسالة واحدة بعد DAMAGE المباشر القاتل وقبل WIN، مع Passcode المهاجم.

## إصلاح علامات Summon في Adapter
- مصدر Core المطابق لحزمة WASM: `edo9300/ygopro-core` commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef` (ضمن `ocgcore-wasm@0.1.6`).
- `operations.cpp`: `MSG_SUMMONING` عند السطر 2239 يسبق نافذة إبطال الاستدعاء، بينما `MSG_SUMMONED` عند 2309 يصدر بعد النجاح. النمط نفسه في Flip وSpecial Summon. هذه المواضع متحققة في Gitlink Core المطابق للحزمة `baa3881...`.
- كان Adapter يسجل `SUMMONING` كأنه استدعاء ناجح، فيمكن أن يصدر UI event وسجل نجاح لاستدعاء تم إبطاله.
- أضيف `pendingSummons` مع إكمال الحدث فقط عند `SUMMONED` أو `SPSUMMONED` أو `FLIPSUMMONED`. تزال المحاولة المعلقة إذا غادرت البطاقة MZONE أو أزيلت، أو عاد Flip Summon إلى وضع مقلوب.
- بقي عداد `summonAttempts` مستقلاً حتى لا تتغير مفاتيح نوافذ استجابة CPU عند فشل محاولة الاستدعاء.
- اختبار Runtime يثبت حالتي الإبطال والنجاح، واختبار Projection يهيئ الحالة الجديدة. CI #190: 834/834 Unit و78/78 Integration.

## ما لا يزال مفتوحاً
- Matrix الحالية تسجل 94 نوعاً و17 `review_required`؛ 10 لها Writers في Core و7 لا يظهر لها Writer في المصدر المثبت. التصنيف التفصيلي موجود في `OCG_MESSAGE_AUDIT_AR.md`، والعدد 17 ليس عدد Bugs.
- `CARD_SELECTED` اكتمل فحص مساري Lua وProcessor في CI #203 و#237؛ لا يوجد تغيير دائم للحالة ليتطلب Adapter state. تبقى فقط مسألة UI اختيارية لعرض تمييز عابر. `CHAINED` و`HAND_RES` Markers/نتائج Payload مثبتة دون حاجة إلى state handler. `MATCH_KILL` و`PLAYER_HINT` و`RANDOM_SELECTED` لها Runtime assertions؛ أي UI مستقبلية لـ`RANDOM_SELECTED` يجب أن تحترم recipient. `DAMAGE_STEP_START` Marker توقيت.
- `TAG_SWAP` موجود في Core لمسار Tag Duel، لكن Tag Duel غير مدعوم في واجهة اللعبة الحالية.
- `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer في Core المصدر المثبت؛ علاقات Equip/Target الفعلية تتم مزامنتها من Query Snapshot. لا تضف handlers تخمينية.
- `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المصدر المثبت؛ `WAITING` حالة انتظار في API وليست رسالة Runtime.
- اختُبر عكس SEGOC مع اللاعب 1 في CI #239، واختُبر تداخل Trigger + Quick Effect بكلفة 1000 LP وإبطال التفعيل في CI #241. المتبقي: توسيع عدد Trigger links المتزامنة، واختبار هدف يغادر/يتغير قبل حل Quick Effect، ثم مصالحة Snapshot/UID بعد كل انتقال دون إعادة حالات CI #223 أو #241.
- `MISSED_EFFECT` ما زال يحتاج سيناريو بطاقة/توقيت Runtime صريحاً. لا تخلط وجود Prompt في Parser مع إثباته حياً.
- لا يوجد اختبار Android فعلي موثق، ولا APK نهائي أو Offline package. يظل ذلك مؤجلاً حتى استقرار المحرك والموارد وقياس WebView على جهاز حقيقي.
- الصور: آخر جرد أظهر 3 صور محلية مطابقة مقابل 775 مرجعاً قديماً، و0 Runtime art references صريحة.

## ملفات المتابعة
- `docs/AUDIT_PHASE61_AR.md`
- `docs/OCG_MESSAGE_AUDIT_AR.md`
- `docs/ENGINE_QUALITY_ROADMAP_AR.md`
- CI #241: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458
- Artifact #241: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45402319458/artifacts/14924656732
- CI #239: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45401116422
- CI #237: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45399486148 (CARD_SELECTED Processor proof).

# CURRENT_STATE — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24

## المستودع والفرع
- المستودع: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- آخر Commit كود اجتاز CI الكامل: `8f5724ff957ce7870a2a4171a5642a465def5c8f` عبر CI #232.
- توجد بعده Commits توثيقية فقط لتحديث هذا الملف وتقارير المرحلة؛ لم تتغير ملفات الكود بعد CI #232.
- PR #2 مفتوح بوضع Draft وغير مدمج إلى `main`.
- لم تُجرَ أي تغييرات على `main` ولم يُدمج PR.

## آخر تحقق كامل للكود — CI #232
- [Run 45397373589 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589).
- Commit المختبر: `8f5724ff957ce7870a2a4171a5642a465def5c8f` (اختبار Runtime لـ`MATCH_KILL` عند الضرر المباشر القاتل).
- Unit: **834/834**.
- Self-check: **60/60**.
- OCGCore Integration: **83/83**.
- Fuzz: **100/100** مبارزة مكتملة، 0 غير مكتملة.
- Production build: نجاح؛ بقيت تحذيرات Vite الخاصة بـJSON import وchunks وتحذيرات deprecation لبعض GitHub Actions، ولم تمنع البناء.

## Fuzz — تطابق الحالة والهوية — CI #232
- 70,729 لقطة ملعب.
- 2,867,898 مقارنة بطاقة/موضع.
- 7,112 فحص UID عبر انتقالات MOVE واضحة؛ 0 اختلاف.
- 0 اختلاف Projection.
- 70,629 Prompt و70,629 رد؛ 0 رد مرفوض و0 Prompt بلا إجابة.
- 0 Fuzz Guard surrender.
- 11,520 حدث سلسلة؛ 2,308 تفعيل روابط؛ 2,267 جلسة سلسلة بدأت؛ 2,259 أصدرت `CHAIN_END`.
- الجلسات الثماني المتبقية انتهت جميعها بفوز نهائي من Core؛ 0 جلسات غير نهائية معلقة.
- 71 لقطة LP سالبة رُصدت في المقياس التشخيصي؛ لم تُنتج إخفاقاً أو اختلاف حالة في بوابة Fuzz. لا تُفسر وحدها كعيب دون فحص سياق كل لقطة.

## CPU benchmark — CI #232
- Hard: 80 فوزاً، 20 خسارة، 0 تعادل؛ متوسط القرار 0.3393ms، p95=1.1503ms، p99=1.2084ms.
- Normal: 20 فوزاً، 80 خسارة، 0 تعادل؛ متوسط القرار 0.2950ms، p95=1.1491ms، p99=1.2036ms.
- 50 زوجاً صالحاً، Hard بدأ أولاً في 50 وNormal في 50؛ 30 Hard sweep و20 split و0 Normal sweep.
- هذه مقارنة داخلية بين إعدادَي CPU الحاليين؛ Hard وNormal يشتركان في Heuristic من خطوة واحدة. لا تثبت بحثاً أعمق أو تفوقاً على Bots خارجية أو أداء Android.

## Card manifest وMatrix — CI #232
- Card manifest: **3,208** معرف بطاقة فريد.
- OCGCore message matrix: **94** نوعاً؛ **17** تتطلب مراجعة Handler.
- Artifact: [14921073463](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589/artifacts/14921073463)، الحجم 282,129 bytes.
- قائمة الـ17 الحالية: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.
- `CHAINED` و`HAND_RES` لهما Runtime assertions على Payload والترتيب من CI #195. `CARD_SELECTED` له اختبار Lua Runtime لمسار `Duel.HintSelection` مع التحقق من عدم كشف Passcodes؛ مسار Processor لا يزال مفتوحاً. `RANDOM_SELECTED` له اختبار Runtime يثبت recipient field وموقع Set العشوائي دون Passcode. `PLAYER_HINT` له اختبار Runtime يثبت ADD/REMOVE للاعبين ووصف 64-bit من CI #225، و`MATCH_KILL` مثبت في CI #232 عند الضرر المباشر القاتل. بقاؤها ضمن 17 سببه أن Matrix الساكنة تقيس مراجع Adapter، لا تغطية الاختبار.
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
11. `CARD_SELECTED`: CI #203 يثبت مسار Lua `Duel.HintSelection` على بطاقة مكشوفة وبطاقة Set؛ parser يعيد المواقع والموضع المقلوب دون Passcodes. مسار Processor لاختيار هدف الهجوم لم يثبت بعد.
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
- تدقيق الـ17 رسالة في Matrix الحالية: 10 لها Writers في Core المعبأ و7 لم يُعثر لها على Writer؛ `CHAINED` و`HAND_RES` أُغلق Payload لهما في Runtime CI #195. راجع `OCG_MESSAGE_AUDIT_AR.md`.
- رسائل Writer التي تحتاج Runtime assertions إضافية أو قرار UI موثق: مسار Processor لـ`CARD_SELECTED` (اختيار هدف الهجوم)، ورسائل Lua debug `AI_NAME/SHOW_HINT`. `MATCH_KILL`, `PLAYER_HINT` و`RANDOM_SELECTED` Payloads مثبتة؛ أي UI لاحق يجب أن يحترم player recipient في RANDOM_SELECTED. `DAMAGE_STEP_START` مثبتة كـMarker توقيت في اختبارات Damage Step ولا تحتاج state مستقلاً حالياً.
- `TAG_SWAP` موجود في Core لمسار Tag Duel، لكن Tag Duel غير مدعوم في واجهة اللعبة الحالية.
- `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer في Core المصدر المثبت؛ علاقات Equip/Target الفعلية تتم مزامنتها من Query Snapshot. لا تضف handlers تخمينية.
- `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المصدر المثبت؛ `WAITING` حالة انتظار في API وليست رسالة Runtime.
- مزيد من permutations لترتيب Trigger Effects الإجباري والاختياري، وسلاسل Quick Effects بتكاليف وإبطال متقاطعة، وهدف يتغير أثناء حل سلسلة متعددة الروابط.
- `MISSED_EFFECT` ما زال يحتاج سيناريو بطاقة/توقيت Runtime صريحاً. لا تخلط وجود Prompt في Parser مع إثباته حياً.
- لا يوجد اختبار Android فعلي موثق، ولا APK نهائي أو Offline package. يظل ذلك مؤجلاً حتى استقرار المحرك والموارد وقياس WebView على جهاز حقيقي.
- الصور: آخر جرد أظهر 3 صور محلية مطابقة مقابل 775 مرجعاً قديماً، و0 Runtime art references صريحة.

## ملفات المتابعة
- `docs/AUDIT_PHASE61_AR.md`
- `docs/OCG_MESSAGE_AUDIT_AR.md`
- `docs/ENGINE_QUALITY_ROADMAP_AR.md`
- CI #232: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589
- Artifact #232: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45397373589/artifacts/14921073463

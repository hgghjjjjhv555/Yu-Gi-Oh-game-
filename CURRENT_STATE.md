# CURRENT_STATE — Yu-Gi-Oh Game

آخر تحديث: 2026-11-24

## المستودع والفرع
- المستودع: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-
- فرع العمل: `audit/engine-quality-roadmap-20261123`
- آخر Commit كود اجتاز CI الكامل: `a58ffbcbf302a97809de5b82b32e66ac28a7478d`.
- آخر Commit توثيقي: `92b192e94e7143a1b418d41f2b26a69e8b14e521`؛ يغيّر ملفات docs فقط، واجتاز CI #191 بالكامل. آخر كود مختبر يبقى `a58ffbcb...` بعد CI #190.
- PR #2 مفتوح بوضع Draft وغير مدمج إلى `main`.
- لم تُجرَ أي تغييرات على `main` ولم يُدمج PR.

## آخر تحقق كامل — CI #190
- [Run 45386219976 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976).
- Commit المختبر: `a58ffbcbf302a97809de5b82b32e66ac28a7478d`.
- جميع خطوات CI اكتملت بنجاح: Unit، Self-check، OCGCore Integration، Fuzz، CPU benchmark، Production build، Card manifest، Message matrix ورفع Artifact.
- Unit: **834/834**.
- Self-check: **60/60** مبارزة.
- OCGCore Integration: **78/78**، صفر إخفاق. يتضمن اختبارين جديدين لعلامات نجاح Normal Summon.
- Production build: نجاح. بقيت تحذيرات Vite الخاصة بـJSON import وchunks، وتحذيرات deprecation في بعض GitHub Actions؛ لم تمنع البناء.

## Fuzz — تطابق الحالة والهوية
- 100/100 مبارزة مكتملة، و0 غير مكتملة.
- 70,729 لقطة ملعب.
- 2,867,898 مقارنة بطاقة/موضع.
- 7,112 فحص UID عبر انتقالات MOVE واضحة؛ 0 اختلاف.
- 0 اختلاف Projection.
- 70,629 Prompt و70,629 رد؛ 0 رد مرفوض و0 Prompt بلا إجابة.
- 0 Fuzz Guard surrender.
- 11,520 حدث سلسلة؛ 2,308 تفعيل روابط؛ 2,267 جلسة سلسلة بدأت؛ 2,259 أصدرت `CHAIN_END`.
- الجلسات الثماني المتبقية انتهت جميعها بفوز نهائي من Core؛ 0 جلسات غير نهائية معلقة.

## CPU benchmark — CI #190
- Hard: 80 فوزاً، 20 خسارة، 0 تعادل؛ متوسط القرار 0.3198ms، p95=1.1203ms، p99=1.16ms.
- Normal: 20 فوزاً، 80 خسارة، 0 تعادل؛ متوسط القرار 0.2762ms، p95=1.1194ms، p99=1.1615ms.
- هذه مقارنة داخلية بين إعدادَي CPU الحاليين على أزواج Decks متوازنة في اللاعب الأول. Hard وNormal يشتركان في Heuristic من خطوة واحدة، وHard يزيل ضوضاء الحكم العشوائي في Normal؛ لا تثبت النتيجة بحثاً أعمق أو تفوقاً على Bots خارجية أو أداء Android.

## Card manifest وMatrix
- Card manifest: **3,208** معرف بطاقة فريد.
- OCGCore message matrix: **94** نوعاً؛ **17** تتطلب مراجعة Handler بعد إضافة معالجة صريحة لثلاث علامات نجاح الاستدعاء.
- Artifact CI #190: [ID 14916276923](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976/artifacts/14916276923)، الحجم 282,060 bytes.
- قائمة الـ17 الحالية: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.
- العدد 17 هو `review_required` في Matrix CI #190، وليس 17 Bug مثبتاً. تقرير `OCG_MESSAGE_AUDIT_AR.md` يصنفها حسب وجود Writer في مصدر Core المثبت أو كونها حالة API/Legacy.

## أدلة Runtime للمحرك
1. `SORT_CHAIN`: رسالة Runtime فعلية عند تزامن تأثيري `EFFECT_ATTACK_COST`، مع اختيار ترتيب قانوني والتحقق من Marker التنفيذ.
2. سلسلة متعددة الروابط تشمل Quick-Play وDiscard وتكاليف LP وإبطال تفعيلين، مع الحل العكسي الصحيح.
3. Sangan وWitch of the Black Forest وDandylion تتزامن بعد تدمير واحد؛ يعرض Core التأثيرات الثلاثة في اختيار إجباري ثم تتحول إلى روابط.
4. Damage Step: Honest وShrink وRush Recklessly عبر سكربتات Core/Lua.
5. Snatch Steal: نقل سيطرة Battle Ox ثم إعادته بعد تدمير Equip، مع بقاء UID ومراجعة علاقة Equip.
6. Book of Moon + Compulsory Evacuation Device: يغادر الهدف MZONE قبل حل Book، ويثبت الحل العكسي وعدم تطبيق التأثير على هدف خرج من الملعب.
7. `Duel.SwapSequence`: تبادل موضعي Blue-Eyes وBattle Ox مع استمرار UID الفيزيائي وعلاقة Equip الصحيحة، ثم تدمير Equip دون فقد UID.
8. `ANNOUNCE_ATTRIB`: Earthshaker Lua الحقيقي يصدر Prompt ويقبل إجابة الطرفين.
9. `ROCK_PAPER_SCISSORS`: Transmission Gear يصل إلى Prompt داخل Damage Step في WASM الحقيقي.
10. علامات الاستدعاء: Core يصدر `SUMMONING` قبل حسم نجاح Normal Summon، ولا يصدر `SUMMONED` عند إبطال الاستدعاء. يصدر `SUMMONED` بعد النجاح. Adapter الآن يؤخر حدث UI والسجل حتى علامة النجاح، ويلغي المحاولة المعلقة عند خروج البطاقة من MZONE.

## إصلاح علامات Summon في Adapter
- مصدر Core المثبت: `edo9300/ygopro-core` commit `1e3bcfd95560eea7bddd00ef79a13b247d9a6585`.
- `operations.cpp`: `MSG_SUMMONING` عند السطر 2239 يسبق نافذة إبطال الاستدعاء، بينما `MSG_SUMMONED` عند 2309 يصدر بعد النجاح. النمط نفسه في Flip وSpecial Summon.
- كان Adapter يسجل `SUMMONING` كأنه استدعاء ناجح، فيمكن أن يصدر UI event وسجل نجاح لاستدعاء تم إبطاله.
- أضيف `pendingSummons` مع إكمال الحدث فقط عند `SUMMONED` أو `SPSUMMONED` أو `FLIPSUMMONED`. تزال المحاولة المعلقة إذا غادرت البطاقة MZONE أو أزيلت، أو عاد Flip Summon إلى وضع مقلوب.
- بقي عداد `summonAttempts` مستقلاً حتى لا تتغير مفاتيح نوافذ استجابة CPU عند فشل محاولة الاستدعاء.
- اختبار Runtime يثبت حالتي الإبطال والنجاح، واختبار Projection يهيئ الحالة الجديدة. CI #190: 834/834 Unit و78/78 Integration.

## ما لا يزال مفتوحاً
- تدقيق الـ17 رسالة في Matrix الحالية: 10 لها Writers في Core المثبت و7 لم يُعثر لها على Writer في الملفات المصدرية التي تمت مراجعتها؛ راجع جدول التصنيف وحدود الإثبات في `OCG_MESSAGE_AUDIT_AR.md`.
- رسائل Writer التي تحتاج Runtime assertions إضافية أو قرار UI موثق: `CARD_SELECTED`, `CHAINED`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`، ورسائل Lua debug `AI_NAME/SHOW_HINT`. `DAMAGE_STEP_START` تظهر في اختبارات Damage Step لكن لا توجد حالة UI مستقلة لها حتى الآن.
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
- CI #190: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976
- Artifact #190: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45386219976/artifacts/14916276923

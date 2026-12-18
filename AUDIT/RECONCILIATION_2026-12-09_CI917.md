# مصالحة CI #917 — Volcanic Doomfire source removal ونتائج بوابة الجودة

**التاريخ:** 9 ديسمبر 2026  
**المستودع:** hgghjjjjhv555/Yu-Gi-Oh-game-  
**فرع التدقيق:** audit/engine-quality-roadmap-20261123  
**PR:** #2 — Open / Draft / Not merged  
**التصنيف:** FULL QUALITY-GATE PASS على commit محدد؛ واختبار Volcanic Doomfire PASS في السيناريو المحدد فقط.

## 1. هوية التشغيل وربطه بالـHEAD

- GitHub Actions workflow run **#917**، Run ID: 48196776883.
- الرابط: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48196776883
- الحدث: pull_request.
- بدأ: 2026-12-09 00:31:27 UTC.
- اكتمل: 2026-12-09 00:36:59 UTC.
- الحالة النهائية: **completed / success**.
- Job ID: 147938519679، والنتيجة النهائية: **success**.
- exact tested HEAD: 3ee71741bf2b13f1afd6486866be1597eecc39b1.
- رأس الفرع وقت المصالحة يطابق HEAD المختبر.
- commit الاختبار 3ee71741bf2b13f1afd6486866be1597eecc39b1 أبوه c16c1520ffb5c30c63385ac1f3bf291924311136، والملف الوحيد الذي غيّره هو tests/integration/ocgcore.test.ts. لم يتغير كود الإنتاج في هذا commit.
- main بقي على dea523b07dc69c222358606f8c5887d98094d956.
- PR #2 بقي Open / Draft / Not merged. لا merge ولا Production deployment.

**توضيح حالة الإيقاف:** سجل GitHub النهائي يثبت أن التشغيل اكتمل بنجاح عند 00:36:59 UTC؛ لذلك لا يصنف هذا التشغيل CANCELLED. إيقاف المتابعة في المحادثة لا يغيّر نتيجته النهائية المسجلة.

## 2. الاختبار الجديد: إزالة مصدر Volcanic Doomfire

اسم الاختبار كما ظهر في سجل Integration:

Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions

والنتيجة: **PASS**، زمن الاختبار في سجل Node: 120.886 ms.

### مصدر البطاقة وصحة الـfixture

- البطاقة: Volcanic Doomfire، passcode 32543380.
- الاختبار يقرأ bundle الفعلي الذي أعدته خطوة pinned Project Ignis / OCGCore.
- يتحقق من وجود السكربت الأصلي للبطاقة ومن احتوائه على EFFECT_MUST_ATTACK وEFFECT_MUST_ATTACK_MONSTER وSetRange(LOCATION_MZONE) وDuel.IsBattlePhase().
- يتحقق أيضاً من تحميل سكربت Compulsory Evacuation Device الأصلي. لا يستبدل الاختبار سكربت Doomfire أو Compulsory بسكربت اصطناعي.
- يستخدم الاختبار OCGCore WASM متزامناً حقيقياً، وبذرة محددة، ولا يعتمد على محاكاة Core أو Mock.
- لوحة الاختبار: Doomfire مع Saggi the Dark Clown وFeral Imp لدى اللاعب البشري، ونسختان من Battle Ox لدى CPU، وCompulsory Evacuation Device في منطقة الفخاخ.

### التسلسل الذي أثبته الاختبار

1. قبل إزالة المصدر، يصدر Core قيد الهجوم المستمر، وتظهر نافذة هدف CPU الفعلية (hint 549) بقائمة لا تحتوي إلا Volcanic Doomfire. يسجل الاختبار أيضاً أن مخارج M2 وEP غير متاحة أثناء استمرار قيد الهجوم.
2. يعلن CPU هجوماً فعلياً، ثم يعرض Core سلسلة Compulsory Evacuation Device. يختارها اللاعب البشري ويقبل Core استجابة السلسلة.
3. تعرض نافذة اختيار هدف الفخ Volcanic Doomfire، ثم يعيده تأثير Compulsory إلى يد اللاعب؛ أي إن مصدر التأثير المستمر يغادر MZONE فعلياً.
4. بعد قبول السلسلة وخروج Doomfire من MZONE، يصدر Core نافذة هدف جديدة. القائمة تعرض Saggi وFeral Imp ولا تعرض Doomfire.
5. يعيد Core مخارج Battle Phase المعتادة؛ يسجل الاختبار to_m2=true وto_ep=true بعد إزالة المصدر.
6. يحل CPU هجوماً لاحقاً على أحد الوحوش المتبقية، Saggi أو Feral Imp.
7. قائمة rejected responses تبقى فارغة؛ لا Core RETRY في هذا التسلسل.

### الاستنتاج وحدوده

**PASS — Core يعيد تقييم قيد Volcanic Doomfire المستمر عندما يغادر مصدره MZONE في هذا السيناريو، وتعود قائمة الأهداف ومخارج Battle Phase إلى الحالة المناسبة.**

هذا اختبار سلوكي واقعي لبطاقة المصدر المستمر مع Compulsory الأصلية، وليس إصلاحاً إنتاجياً: commit 3ee717... أضاف الاختبار فقط، ولم يغير src/ocgcore/duel.ts أو أي كود إنتاج. لا يوجد مبرر لإضافة تنظيف أو استثناء جديد في الإنتاج لهذا السيناريو ما دام Core يرسل القوائم الصحيحة والاختبار يمر.

لا يغلق الاختبار تلقائياً:
- مجموعات MUST_ATTACK_MONSTER متعددة أو مستقلة.
- زوال الهدف المختار قبل إعادة اختيار الهدف أو أثناء replay.
- مغادرة المهاجم أو مصدر آخر أثناء تسلسل الهجوم.
- restricted-target RETRY أو stale UID في سيناريوهات أخرى.
- دورة cancelledCpuAttacks الطبيعية التي تبدأ من إلغاء CPU لهدف hint 549 ثم مغادرة UID وعودته.
- مسار REMOVE_CARDS المستقل لتنظيف cancelledCpuAttacks.

## 3. جميع بوابات CI #917

| البوابة | النتيجة |
|---|---|
| Set up / Checkout / Node 24 / locked dependencies | PASS |
| Prepare pinned Project Ignis OCGCore data | PASS |
| Unit tests | 867 / 867 PASS |
| Project self-check | PASS |
| OCGCore + duel integration | 165 / 165 PASS |
| Seeded OCGCore Fuzz | 100 / 100 PASS |
| CPU benchmark | 100 / 100 PASS |
| Production build | PASS |
| Playwright + Chromium installation | PASS |
| Phaser Deck-top browser regression | 12 / 12 scenarios PASS |
| DeckEditor desktop/mobile browser E2E | PASS |
| Real Phaser card-image loader browser regression | 9 / 9 PASS |
| Local Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep | PASS |
| Card/script/image/Arabic manifest | PASS |
| OCGCore message/prompt matrix | PASS |
| Artifact upload | PASS |

لا توجد خطوة فاشلة أو ملغاة أو متخطاة ضمن بوابات الجودة الأساسية في هذا التشغيل.

### Fuzz details

- 100/100 مبارزة اكتملت؛ 0 غير مكتملة.
- 71,639 prompts و71,639 submitted responses.
- 0 unanswered prompts، 0 rejected responses، 0 fuzz-guard surrenders.
- 0 BattleCmd no-progress duels؛ الحد الأقصى لتكرار BattleCmd fingerprint نفسه = 1.
- 71,739 field/chain snapshots؛ 0 normalized chain snapshot mismatch.
- 7,247 UID move identity checks؛ 0 mismatch.
- 2,948,806 projected-card checks؛ 0 field-state mismatch.
- 651 unique raw observed card codes.
- سبع chain sessions لم تسجل CHAIN_END منفصلاً، وكلها انتهت بعد terminal WIN؛ صفر حالة بقيت مفتوحة بعد إنهاء غير نهائي.

هذه نتيجة seeded Fuzz المحدد وليست برهاناً على تغطية كل البطاقات أو كل سلاسل اللعب الممكنة.

### CPU benchmark

- 100/100 مبارزة مكتملة، 0 فشل، 0 تعادل، 0 rejected responses.
- 50 mirrored pairs صحيحة؛ 0 incomplete pairs.
- Hard: 79 فوزاً / 21 خسارة.
- Normal: 21 فوزاً / 79 خسارة.
- متوسط طول المبارزة 16.6 دوراً.
- القياس heuristic بعمق قرار واحد؛ لا يثبت optimal play ولا قوة استراتيجية عامة ضد كل المجموعات.

### Browser and image tests

- Deck-top: 12 سيناريو Chromium ناجح، ولا page errors. يغطي إخفاء البطاقات غير المعلنة، Deck-top وReverseInDeck وDRAW وSHUFFLE_DECK والمشاهد العامّة.
- DeckEditor: Chromium على 1440×900 و390×844، مع نجاح الإقلاع والتنقل من Title إلى Deck Builder ومن Setup إلى Edit Deck والعودة، الإنشاء والإضافة والحذف والقيود Limited/Forbidden والحفظ وإعادة الفتح وإعادة التحميل وحالات dirty state وتخطيط الهاتف ذي الستة أعمدة. لا page errors.
- Image loader: 9 سيناريوهات ناجحة على HTTP cross-origin محلي، تشمل CORS، 404، timeout، إعادة تعيين البطاقة، وعدم تعديل GameObject بعد تدميره. هذا لا يختبر CDN خارجي أو ترخيص الصور.

### Manifest and message matrix

- 3,208 card IDs.
- 3,343 CDB rows.
- 2,683 Lua scripts.
- 3,183 exact CDB matches.
- 16 name-only unverified candidates.
- 9 missing/unavailable CDB records.
- 11 Arabic passcode gaps؛ و7 Arabic records without passcode.
- 775 source image references؛ 0 runtime art references؛ 3 local image matches.
- OCGCore message matrix: 94 message types؛ 15 review_required.

فرق عداد الملاحظة لم يُحسم: Fuzz يسجل 651 unique raw observed codes، بينما Manifest يسجل ocgcore_fuzz_observed=648. لا يجوز وصف الفرق بأنه ثلاث بطاقات مفقودة قبل مطابقة هوية passcode وطريقة العد.

## 4. Artifact

- الاسم: card-coverage-manifest.
- Artifact ID: 16232918799.
- الحجم: 1,309,614 bytes.
- SHA-256: 9f022b4fa2b743e26c3020cea977b4a6b7056041b9d0a157d114a08d5fd5d43a.
- تاريخ الإنشاء: 2026-12-09 00:36:56 UTC.
- تاريخ الانتهاء المسجل: 2026-12-23 00:36:56 UTC.
- رابط التنزيل: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48196776883/artifacts/16232918799

## 5. تحذيرات وحدود لا يلغيها PASS

- Production build ناجح، لكنه أظهر تحذير حجم chunks يتجاوز 500 kB، وتحذيرات توافق/اعتماد غير مانعة. يلزم تحسين التقسيم لاحقاً، وليس فشلاً في هذا التشغيل.
- اختبارات الشبكة محلية. لا تثبت public STUN/TURN أو NAT traversal عبر شبكات مستقلة أو Relay إنتاجياً أو Cloudflare D1 أو OAuth أو Nostr خارجي. إعداد ICE الفارغ في الاختبار المحلي لا يمثل تحققاً من TURN العام.
- لا يوجد Android APK/WebView أو جهاز فعلي في هذه البوابة.
- Offline cold start، RTL/accessibility المرئي، profiling طويل، واختبارات CDN/licensing الخارجية ما زالت خارج الإثبات.
- DeckEditor Delete وImport/Export وكل مسارات التطبيق الأخرى وكل تغييرات Settings persistence لم تُغطَّ جميعها.
- 15 message review_required عناصر مراجعة وليست 15 عيباً مؤكداً.
- Manifest gaps وفرق العدادات تبقى مفتوحة.

## 6. التاريخ والربط مع سجل التدقيق

- CI #912: فشل fixture Staunch الأول 163/164؛ بقي فشل fixture لا دليلاً على عيب إنتاج.
- CI #913 وعمليات الإلغاء اللاحقة: CANCELLED تشغيلياً؛ ليست PASS أو FAIL.
- CI #916: PASS لاختبار Staunch Defender المحدد على pinned Core.
- CI #917: PASS لاختبار Volcanic Doomfire source-removal المحدد، و165/165 Integration، وكامل بوابات الجودة.
- لا تُمحى النتائج السابقة أو يعاد تصنيفها بسبب نجاح #917.
- CI run number #917 ليس نقطة تدقيق حوارية #917 أو #1014. يبقى سجل النقاط #800–#1013 محكوماً بملف إعادة البناء وفجواته؛ لا تُخترع نقطة #1014.

## 7. الخطوة التالية

1. إكمال MUST_ATTACK_MONSTER differential: multiple groups، target disappearance، source/attacker departure، restricted RETRY، مع raw Core traces لكل حالة.
2. اختبار دورة cancelledCpuAttacks الطبيعية: CPU يلغي اختيار هدف hint 549 فعلياً، ثم يغادر UID منطقة MZONE ويعود في الدور نفسه؛ وإضافة assertion مستقل لمسار REMOVE_CARDS.
3. متابعة SELECT_SUM Core pointer/order permutation.
4. استكمال ANNOUNCE_CARD opcode parity بمقارنة كل script opcode مستخدم مع المرشحين المقبولين من Core.
5. تحديد أصل Terra Firma Gravity prompts الأربعة عشر (SELECT_CARD / player 0 / hint 501 / سبع Mirror Force candidates).
6. تصنيف 15 message review flags ومصالحة Fuzz 651 مقابل Manifest 648.
7. إبقاء اختبارات public networking/device/provider/release مستقلة عن نجاح CI المحلي.

**قاعدة التنفيذ:** لا تعديل إنتاجي لمجرد أن سيناريو آخر ما زال مفتوحاً. يجب أولاً إثبات اختلاف Core raw behavior عن Adapter أو نتيجة غير قانونية في fixture حقيقي. بعد إضافة هذا التوثيق، يُترك الفرع ثابتاً حتى تنتهي CI التالية؛ workflow يستخدم cancel-in-progress.

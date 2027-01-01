# TASK-003 / TASK-013 / TASK-007 ومرحلة CPU — تقرير CI #1590

**التاريخ:** 31 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**فرع التطوير:** `audit/engine-quality-roadmap-20261123`  
**رأس الكود والاختبارات:** `b887c841cf81f91857254a7ccf99fea4c565aedb`  
**رأس الفرع بعد إيداع حزمة OCGCore المولدة من CI:** `0bf69ba34ec3a685b6771bf57bfa1802285f2040` (أبوه رأس #1590؛ إيداع ملفات runtime المتحققة فقط).

## 1. بوابة التحقق

[CI #1590](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53036535545) — **SUCCESS** على رأس `b887c841cf81f91857254a7ccf99fea4c565aedb`.

| البوابة | النتيجة |
|---|---:|
| Unit | 838/838، 0 فشل، 0 تخطٍ |
| OCGCore/Duel Integration | 153/155، 0 فشل، 2 تخطٍ اختياري |
| Seeded Fuzz | 100/100 مبارزة مكتملة |
| Fuzz prompts/responses | 72,184 / 72,184 |
| ردود مرفوضة أو بلا إجابة | 0 / 0 |
| Field snapshots | 72,184 |
| Chain/state mismatches | 0 |
| CPU benchmark | 100 مباراة، 50/50 زوجاً متناظراً صالحاً |
| Production / Offline-only | PASS |
| Phaser / DeckEditor Desktop+Mobile / IO | PASS |
| Routes / Settings / Duel | PASS |
| HTTP(S) + WebSocket denial | PASS |
| Android bundled-dist Chromium | PASS |

[Artifact التغطية #1590 — 18358313624](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53036535545/artifacts/18358313624) — 2,224,442 bytes؛ انتهاء الاحتفاظ 14 يناير 2027.

## 2. TASK-013 — HAND_RES / PLAYER_HINT

**الحكم: مكتمل ضمن نطاق ربط الواجهة ودورة حياتها.** لم تعد الرسائل متروكة عند طبقة المحرك؛ أصبح للمبارزة عرض مرئي واختبارات تغطي مسار الواجهة.

### التعديلات
- `src/ui/playerHints.ts`: إدارة حالة التلميحات عبر Map جديد لا يغير الحالة السابقة، مع مفتاح عشري يحفظ قيمة BigInt 64-bit كاملة.
- `src/scenes/DuelScene.ts`: لوحة تلميحات تستمر حتى رسالة REMOVE المطابقة، وتدعم عدة تلميحات في الوقت نفسه، وتستخدم نصاً احتياطياً عند غياب الترجمة، ولا تعرض تلميح لاعب الخصم للمقعد المحلي. تُنظف عند نهاية المبارزة وإغلاق المشهد وإعادة التهيئة.
- `HAND_RES`: يستمر توجيهه إلى حدث `rpsResult`، ويعرض اختيارَي Rock/Paper/Scissors والنتيجة من منظور اللاعب المحلي.
- `tests/engine/playerHints.test.ts`: قيم 64-bit أكبر من Number.MAX_SAFE_INTEGER، عدة تلميحات، الإزالة بلا نص، إزالة متكررة، وعدم تعديل الخريطة الأصلية.
- `scripts/test-app-routes-browser.mjs`: اختبار متصفح لمشهد DuelScene الفعلي، ونتيجة RPS، وإضافة التلميح وإزالته وعزل مقعد الخصم.

### حدود الدليل
- اختبار HAND_RES يستخدم مسار بطاقة Transmission Gear الفعلي الموجود في اختبارات Core.
- إثبات PLAYER_HINT في اختبار التكامل يستخدم Lua fixture خاصاً بالاختبار لاستدعاء API الحقيقي في Core؛ لا نعرضه كدليل أن بطاقة رسمية معروفة تطلق PLAYER_HINT في اللعب.
- لذلك إغلاق TASK-013 هو إغلاق فجوة الواجهة ودورة الحياة المتفق عليها، وليس ادعاء وجود بطاقة رسمية تم التحقق منها لهذا الحدث.

## 3. TASK-003 — SELECT_SUM

**الحكم: ما زالت OPEN / FND-002 PARTIAL_NOT_PROVEN.** اختبارات CI نجحت، لكن شرط الإثبات الرسمي للـMandatory لم يتحقق.

### ما ثبت
تظل حالات الاختبار المحددة التالية ناجحة ضمن نطاق كل واحدة منها: Ritual Raven packed alternative، Benghalancer وProtectcode Link-value، Level Resist Wall من Deck، Jurrac Stego mixed Hand/Deck، Spacetime/Spirit Elimination من GY/MZONE، Fafnir overlay materials، Subterror cross-controller، وTokusano mixed-zone. كما تبقى تغطية duplicate-code والهوية الفيزيائية وترتيب المؤشرات والمناطق والمتحكمين ضمن حدودها الموثقة.

- حد Core الصحيح: القيمة الخام `sum_param=0` مرفوضة؛ `0x00010000` قيمة packed غير صفرية ذات low-half=0/high-half=1.
- اختبار packed zero-low ما زال callback داخل Lua fixture اختباري، وليس إثبات تأثير بطاقة أصلية.
- حالة Subterror Nemesis Warrior + Soul Exchange تثبت مجموعة مرشحين عبر Controller مختلف، لكن `selects_must` في Prompt يظل فارغاً.
- فحص المصادر في أحدث CardScripts pin راجع 23 موضع `SelectWithSumEqual/Greater` ومواضع `Duel.SetSelectedCard` الرسمية. موضعا Barbaros وKozmo Dark Planet يستخدمان `CheckWithSumGreater` داخل `aux.SelectUnselectGroup`، ولا يثبتان Prompt حيّاً بقائمة Mandatory غير فارغة.

### لماذا تبقى مفتوحة؟
لم نعثر في المصدر الرسمي الحالي على بطاقة مثبتة تُنتج فعلياً `SELECT_SUM` مع `selects_must.length > 0`. الاختبار الاصطناعي يثبت عقد البروتوكول فقط. لن نغيّر النتيجة إلى DONE بتعميم من اختبار لا يمثل بطاقة أصلية.

## 4. TASK-007 — CDB / العربية / الصور

**الحكم: ما زالت OPEN / FND-006.** جُدد المصدر المثبت واختُبر في CI، لكن فجوات المحتوى لم تختفِ.

### المصادر المثبتة
- BabelCDB: `c23498625e10960aa1de8011a90d9adcf3f53324`.
- CardScripts: `8767d36053cf3efcc2d2cbd172772921d84c2ffc`.
- `scripts/prepare-ocgcore.mjs` يشير إلى هذين الـrevisions، وCI #1590 جهّز bundle محلياً ونجح في اختباراته. الحزمة التي أودعها CI على الفرع تضم CDB rows وLua scripts المتحقق منها؛ لم تُصنع أي صفوف.

### نتيجة جرد CI #1590
| المؤشر | العدد |
|---|---:|
| Unique catalogue IDs | 3,208 |
| passcode records | 3,206 |
| exact CDB passcode matches | 3,196 |
| name-only CDB candidates | 3 |
| CDB missing/unavailable | 9 |
| CDB gaps إجمالاً | 12 |
| direct Lua script matches | 2,543 |
| normal monsters بلا حاجة إلى script | 617 |
| runtime tokens | 37 |
| tokens مع exact CDB وتصنيف no-script-required | 36 |
| Arabic name+text present | 3,203 |
| Arabic gaps | 5 |
| source art refs بلا local full-face | 775 |
| local full-face images / Field Mat crops | 0 / 0 |

### سجلات CDB الاثنا عشر
1. Armament of the Lethal Lords — لا passcode، مستثنى من DUEL_DATA.
2. Chimaera, the Master of Beasts — `501000006`، مفقود، مستثنى من DUEL_DATA.
3. Dark Magician — `36996508`، مرشح اسمي فقط إلى صف `46986414`.
4. Emperor of Lightning — `501000007`، مفقود، مستثنى.
5. Fireball Token — `98596597`، مرشح اسمي فقط إلى `23116809`.
6. Glory of the King's Hand — بلا passcode، ولا استثناء NO_DUEL_DATA؛ يحتاج مصدر أصلياً.
7. King of Destruction - Xexex — `501000002`، مفقود، مستثنى.
8. Meteo the Matchless — `501000001`، مفقود، مستثنى.
9. Polymerization — `27847700`، مرشح اسمي فقط إلى `24094653`.
10. Queen of Fate - Eternia — `501000003`، مفقود، مستثنى.
11. Testament of the Arcane Lords — `501000004`، مفقود، مستثنى.
12. Ulevo — `501000000`، مفقود، مستثنى.

### فجوات العربية الخمس
- Armament of the Lethal Lords — بلا passcode ولا ترجمة عربية.
- Dark Magician `36996508` — ترجمة مفقودة لهذا passcode.
- Fireball Token `98596597` — ترجمة مفقودة لهذا passcode.
- Glory of the King's Hand — بلا passcode ولا ترجمة عربية.
- Polymerization `27847700` — ترجمة مفقودة لهذا passcode.

### الصور والتكرارات
- 775 اسم ملف/مرجع صورة في المصدر ليس دليلاً على وجود صورة محلية أو إمكانية تنزيلها أو ترخيصها. الحزمة الحالية لا تتضمن وجوه البطاقات أو Field Mat crops.
- ستة passcodes ظهرت في Fuzz خارج manifest، وكلها صفوف CDB أصلية لرموز Ojama وSheep؛ لا تُحذف ولا تُدمج.
- 13 duplicate passcode groups مفهومة على مستوى سجلات manifest؛ لا تحذف أو توحّد IDs قبل مراجعة التوافق.

**العمل التالي:** حل Glory of the King's Hand من مصدر موثوق، ثم مراجعة أسباب passcodes الثلاثة ذات التطابق الاسمي، واستكمال العربية فقط من مصدر موثوق، ومعالجة artwork/licensing بمسار منفصل. لا تُنشأ صفوف CDB أو صور افتراضية لإظهار الاكتمال.

## 5. CPU — أربعة مستويات

تم تنفيذ الاختيار في Setup وتمريره إلى OCGCore؛ المستويات ليست مجرد labels.

| المستوى | التوجيه الحالي |
|---|---|
| سهل | ضوضاء تقييم أكبر وتردد 40% عن بعض السلاسل الاختيارية؛ كل رد يجب أن يبقى مقبولاً من Core. |
| متوسط | ضوضاء أقل وعتبة سلسلة أساسية. |
| صعب | تقييم بلا ضوضاء، اهتمام أكبر بالتهديدات، وتحفظ على Counter Traps عندما لا توجد أهداف تستحقها. |
| خبير | عتبات أعلى، تحفظ إضافي على Counter Traps والتضحيات، ومحاولة الحفاظ على المهاجم الأقوى عند كشف وحش مقلوب باستخدام مهاجم أضعف أولاً. |

- اختيار المستوى يحفظ في `arcana-duel.cpu-level`.
- اختبار المتصفح تحقّق من أربعة أزرار بالضبط، واستمرار الاختيار بعد Deck Editor، ووصول Expert إلى DuelScene.
- الاختبارات 838/838 نجحت، بما فيها ملفات CPU الأربعة.
- Benchmark الحالي يقارن Hard وNormal فقط: 50 زوجاً متناظراً؛ في CI #1590 أكمل 100 مباراة وكانت النتيجة Hard 81 / Normal 19. لا نستنتج منه قوة مطلقة أو تفوق Expert.

### المرحلة التالية لذكاء CPU
1. Round-robin لكل زوج من المستويات الأربعة مع بذور ثابتة وتبديل اللاعب الأول.
2. دِكات مرجعية متعددة القوة والأساليب، لا زوج دِكات واحد فقط.
3. win/draw rates مع confidence intervals، زمن القرار P50/P95/P99، memory budget وعدد Prompts/retries.
4. بعد معايرة المستويات، بحث استراتيجي محدود/تقييم أعمق مع حد للذاكرة والوقت.

## 6. قائمة ما تبقى

| المهمة | الحالة العملية | ما يلزم لإغلاقها |
|---|---|---|
| TASK-003 | OPEN / PARTIAL_NOT_PROVEN | بطاقة أصلية ذات live non-empty mandatory SELECT_SUM، أو قبول رسمي لنطاق عدم العثور بعد استنفاد المصدر. |
| TASK-007 | OPEN | أصل موثق لـGlory of the King's Hand، وحسم سجلات passcode الثلاثة والعربية والترخيص/صور الأصل. |
| TASK-013 | DONE ضمن نطاق UI/lifecycle | مسار بطاقة رسمية لـPLAYER_HINT ليس متاحاً في الأدلة الحالية؛ هذا قيد إثبات منفصل لا يلغي اكتمال واجهة الرسائل. |
| TASK-012 | IN PROGRESS | benchmark رباعي المستويات ومعايرة القوة ثم استراتيجية أعمق. |
| TASK-009 | OPEN | اختبار APK على هاتف فعلي؛ لا تُخلط هذه المهمة مع CI Chromium. |
| TASK-011 | OPEN | ميزانيات أداء/ذاكرة واختبار هاتف منخفض الإمكانيات ومراجعة التبعيات/الإصدار. |

## 7. حوكمة المستودع

- كل التغييرات على `audit/engine-quality-roadmap-20261123` فقط.
- `main` بقي دون تغيير؛ PR #2 ما زال Open/Draft/Not merged.
- رأس الفرع الآن `0bf69ba34ec3a685b6771bf57bfa1802285f2040`؛ وهو commit من GitHub Actions بعد #1590 لإيداع حزمة OCGCore المتحققة.
- توجد فجوة مزامنة إدارية: `project-control/runs.jsonl` لا يزال 319 سجلاً وآخره #1541، و`state.json` لا يزال يعرض #1538/#1545. #1590 ونتائج Android/CI الأحدث موثقة في هذا التقرير وروابط GitHub، لكن سجل Control والـSnapshot المولد لم تتم مزامنتهما إلى #1590. لا تعتمد على Snapshot الآلي بوصفه أحدث تسلسل حتى تتم مزامنة السجل وتوليد جميع المناظر والتحقق منها.

## 8. ملاحظة مزامنة سجل المهام

هذا التقرير هو سجل التنفيذ والتحقق الأحدث، لكنه لم يُحدّث بعد ملفات Project Control المهيكلة. لذلك:
- `project-control/tasks.json` لا يزال يصنف TASK-013 على أنها OPEN وTASK-012 على أنها DEFERRED رغم اكتمال UI scope وبدء ملفات الصعوبة الأربعة في الكود.
- `project-control/findings.json` لا يزال يعرض FND-010 بالحالة القديمة OPEN.
- `project-control/runs.jsonl` ما زال 319 سجلاً وينتهي بـ#1541، و`state.json` يعرض #1538/#1545 كآخر بوابات محفوظة.
- ملفات Snapshot وInbox وOpen Items وMindmap هي مناظر مولدة من هذه المصادر، ولذلك لا تعكس #1590.

لم تُعدّل مصادر Project Control ولا ملفاتها المولدة يدوياً في هذه الجولة لتجنب إنشاء سجل أو digest لا يمكن التحقق من إعادة توليده. يلزم إجراء مزامنة Control مستقلة: تحديث task/finding state، وإضافة run evidence بطريقة append-only، وتشغيل `node scripts/project-control.mjs` ثم `--check`، والتحقق من أن المناظر الخمسة تطابق المصدر. حتى ذلك الحين، تعامل مع أحكام هذا التقرير بوصفها حالة التنفيذ الحالية، ومع Project Snapshot باعتباره قديماً.

## 9. متابعة CPU — CI #1595 ومعايرة Round-Robin الأولى

**CI #1595:** [SUCCESS](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53149242321) على HEAD `cfcd6e578204b6fdcac132b83d52fef763b3dca1`.

- Unit: 842/842، 0 فشل، 0 تخطٍ.
- OCGCore/Duel integration: 153/155، 0 فشل، 2 تخطٍ اختياري.
- Fuzz: 100/100 مبارزة مكتملة، 72,184 رد مقبول، 0 مرفوض، 0 بلا إجابة، و0 chain/state mismatch.
- CPU round-robin: 384/384 مباراة، 96/96 كتلة متناظرة، 0 رد مرفوض.
- Production/offline/browser/DeckEditor/HTTP-WebSocket-denial/Android bundled-dist: نجحت جميع الخطوات.

Artifact [18404459924](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53149242321/artifacts/18404459924)، وفيه `ocgcore-cpu-benchmark.json`.

### نتيجة الجولة الأولى

| المستوى | Score rate | 95% CI للكتل |
|---|---:|---:|
| Easy | 29.69% | 22.92–36.46% |
| Normal | 33.85% | 27.08–41.15% |
| Hard | 66.67% | 60.42–73.44% |
| Expert | 69.79% | 63.54–76.56% |

المقارنات المباشرة (64 مباراة لكل زوج):
- Easy / Normal: 32–32، فرق 0.000، CI [-0.219, 0.188] — غير محسوم.
- Easy / Hard: 13–51، فرق Easy-Hard = -0.594، CI [-0.781, -0.375].
- Easy / Expert: 12–52، فرق Easy-Expert = -0.625، CI [-0.813, -0.438].
- Normal / Hard: 18–46، فرق Normal-Hard = -0.438، CI [-0.656, -0.219].
- Normal / Expert: 15–49، فرق Normal-Expert = -0.531، CI [-0.750, -0.281].
- Hard / Expert: 31–33، فرق Hard-Expert = -0.031، CI [-0.156, 0.094] — غير محسوم.

تظهر هذه العينة أن Hard وExpert يتفوقان على Easy وNormal ضمن هذه الدِكات، لكنها لا تثبت فرقاً موثوقاً بين Easy وNormal أو Hard وExpert. لذلك لم تُغيّر قيم الفعالية اعتماداً على فوز محدود في 16 كتلة. متوسط القرار كان من 0.3018 إلى 0.5637 ms حسب المستوى، وP95 نحو 1.11 ms. RSS بعد القياس نحو 437 MB على عامل CI؛ هذا ليس قياس ذروة ولا قياس هاتف.

### إصلاح توحيد ملف Easy

كان مسار OCGCore يستخدم نسبة ثابتة 35% لتفويت السلاسل الاختيارية، بينما ملف السياسة يعرّف Easy على 40%. تم توحيد المسار ليقرأ `chainDeclineChance` من `cpuDifficultyProfile` مباشرة، مع اختبارات تثبت Easy=40% وبقية المستويات=0%.

### الجولة الموسعة

تم رفع إعداد CI من جولتين إلى ست جولات لكل مواجهة Deck matchup. الجولة الموسعة تتكون من 6 أزواج × 8 مواجهات × 6 بذور × 4 مباريات متناظرة = **1,152 مباراة**، أي 48 كتلة مباشرة لكل زوج، بدلاً من 16. [CI #1598](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53150605805) بدأ تشغيلها؛ هذه نتيجة جديدة قيد التحقق وليست نتيجة ناجحة بعد.

## المراجع

- [CI #1590](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53036535545)
- [Artifact card coverage #1590](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53036535545/artifacts/18358313624)
- [BabelCDB pinned commit](https://github.com/ProjectIgnis/BabelCDB/commit/c23498625e10960aa1de8011a90d9adcf3f53324)
- [CardScripts pinned commit](https://github.com/ProjectIgnis/CardScripts/commit/8767d36053cf3efcc2d2cbd172772921d84c2ffc)

# مراجعة دورة حياة Chain وعلاقات Equip/Target — 2026-11-27

## نطاق المراجعة

- المستودع: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- الفرع: `audit/engine-quality-roadmap-20261123`
- PR: #2 — Open / Draft / Not merged
- رأس PR وقت المراجعة: `5810a19ab55c648c2e044656c222881b74c01609`
- CI المرتبط بالرأس: [Run #569 / 45998209597](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45998209597)
- نوع العمل: مراجعة مصدر واختبارات وسجل CI؛ لا تعديل إنتاجي في هذه الدفعة.

## 1. Chain بعد WIN

### ما ثبت من المصدر

1. `src/ocgcore/session.ts`: `advance()` يجمع رسائل Core الناتجة من `duelProcess` و`duelGetMessage`. عند العثور على `WIN` أو وصول حالة المعالج إلى `END`، يعيد الرسائل المجموعة مع `ended: true`. لا يحذف رسائل الدفعة قبل إعادتها.
2. `OcgDuel.run()` في `src/ocgcore/duel.ts` يعالج كل عناصر `next.messages` بالترتيب قبل فحص `next.ended`، ثم ينفذ `sync()` و`refresh()` ويصدر حدث `end`. إغلاق جلسة WASM يتم في `finally`.
3. معالج `M.WIN` يمسح `chainTargets` المؤقتة ويرسل حدث إزالة الـoverlay عند الحاجة. لا يمسح `chain` أو `disabledChainLinks` أو `negatedChainLinks` أو `logLines`.
4. معالج `M.CHAIN_END` هو الذي يمسح خريطة chain وعلامات disabled/negated ومرجع `solving` ومعلومات CPU المرتبطة بالسلسلة، كما يمسح overlay المتبقي.
5. `log()` يضيف إلى `logLines` ويصدر حدث log؛ لم يظهر مسار لمسح السجل عند `WIN`.

### الحكم وحدود الإثبات

- لا يوجد في المسار المفحوص ما يثبت أن سجل `logLines` يمسح بعد WIN؛ لا ينبغي إضافة مسح له.
- رسائل Core الموجودة في دفعة `advance()` تعالج قبل إصدار `end`، لذلك لا تُهمل الرسائل السابقة لـWIN ولا الرسائل اللاحقة له داخل الدفعة.
- بقاء خريطة `chain` بعد WIN في الحالات التي لا ترسل `CHAIN_END` هو بقاء داخلي حتى انتهاء عمر كائن المبارزة/إغلاق جلسة Core؛ لا يثبت وحده أن سجل chain محفوظ كبيانات Replay قابلة للاسترجاع أو معروض للمشاهد.
- لا يظهر في اتحاد `UIEvent` حدث مستقل يحمل لقطة Chain كاملة؛ الموجود أحداث `activate` و`resolve` و`chainTargets` و`log` و`end`. لذلك لا يجوز الادعاء أن Replay/Spectator يستطيعان استعادة chain history من مجرد بقاء Map داخل `OcgDuel`.
- **القرار:** لا تغيير في `chain.clear()` ولا مسح إضافي لأي سجل. يلزم تتبع مستهلكي أحداث المبارزة ومخطط Replay/Spectator قبل أي قرار حول حفظ Chain بعد WIN.

## 2. علاقات Equip وTarget

### ما ثبت من المصدر

- `OcgDuel.sync()` يقرأ Query flags الخاصة بـ`EQUIP_CARD` و`TARGET_CARD` من مواقع اللاعبين، يبني إسقاط البطاقات أولاً ثم يحل علاقات المواقع إلى UIDs في مرحلة لاحقة. هذا يسمح بحل العلاقات العابرة بين اللاعبين دون الاعتماد على ترتيب الصفوف.
- `M.EQUIP` يربط بطاقة Equip بالهدف عبر UID بعد حل موقعيهما.
- `MOVE` عند تغيير location يمسح علاقات Card Target وEquip؛ أما نقل التحكم داخل MZONE (MZONE إلى MZONE) فيحافظ عليها عمداً.
- `REMOVE_CARDS` يمسح العلاقات الواردة والصادرة وعلاقات Equip قبل إزالة UID.
- `POS_CHANGE` إلى وضع مقلوب يمسح علاقات Card Target وEquip في الاتجاهين.
- توجد اختبارات Projection تغطي إعادة بناء العلاقات من Query، إزالة العلاقات القديمة، الانتقال بين المواقع، تغيير التحكم داخل MZONE، خروج Equip من SZONE، والانقلاب إلى وضع مقلوب.

### إثبات OCGCore الحي الموجود في الاختبارات

- اختبار تكامل حقيقي يستخدم Core المثبت وسكربت Equip أصلياً/إجراء Equip من المكتبة، ويثبت أن Black Pendant يحتفظ بـEquip UID عندما ينتقل Battle Ox من MZONE إلى MZONE بتغيير التحكم بواسطة Enemy Controller، ثم تنفصل العلاقة عندما يدمر MST بطاقة Equip وتنتقل إلى Graveyard.
- اختبار تكامل حقيقي آخر يتتبع Pot of Greed وBook of Moon وCompulsory Evacuation Device، ويثبت أن علاقة الهدف الأصلية تُفقد عند نقل Battle Ox إلى banished ثم إعادته إلى MZONE، وأن Book لا يطبق علاقته القديمة على الوحش العائد. كما يطابق UIDs وCore Query snapshots ورسائل MOVE وCHAIN_SOLVED.
- هذه التغطية أقوى من اختبارات Projection وحدها، لكنها لا تعني أن كل بطاقات Equip/Target أو كل حالات Rulings قد اختُبرت.

### الحكم

- لا يظهر خلل مثبت في علاقات Equip/Target ضمن السيناريوهات التي تمت مراجعتها.
- لا تُعمم نتيجة Equip على جميع تأثيرات Equip، ولا نتيجة Book/Compulsory على جميع أنواع targeting.
- تظل مراجعة آثار flip/control/leave-and-return مع مجموعات بطاقات إضافية ضمن مصفوفة التغطية، لا سبباً لإعادة كتابة منطق العلاقات الحالي.

## 3. إعادة تحقق CI على رأس الفرع

[GitHub Actions Run #569](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45998209597) مكتمل بنجاح على رأس PR وقت المراجعة. أظهر سجل الوظيفة نجاح جميع الخطوات الست عشرة، ومنها:

- تثبيت الاعتماديات المقفلة وتهيئة بيانات OCGCore المثبتة.
- Unit tests وProject self-check وOCGCore/Duel integration.
- Seeded OCGCore prompt/response fuzz.
- CPU benchmark وProduction build.
- Chromium/Playwright Phaser Deck-top regression.
- Card/script/image/Arabic coverage manifest وOCGCore message/prompt matrix ورفع Artifact.

هذه نتيجة CI على commit محدد وليست تشغيل npm محلياً من هذه المحادثة، ولا تثبت WebRTC/ICE/TURN بين شبكتين عامتين أو Nostr signed publish/receive أو Discord OAuth أو Cloudflare Preview/Production/D1 البعيدة أو Android.

## 4. ملاحظات تشغيل لم تُخفَ

- ظهرت تحذيرات Node من `punycode` و`url.parse()`.
- ظهرت تحذيرات حجم حزم Vite.
- ظهر تحذير أن بعض GitHub Actions تستخدم Node 20 بينما التشغيل يفرض Node 24.
- لم يتم إسكات هذه التحذيرات أو تغيير إعداداتها ضمن هذه المراجعة؛ يلزم تصنيفها وإصلاحها بشكل مستقل دون تغيير نطاق الاختبارات.

## 5. الخطوة التالية

1. تتبع مستهلكي أحداث `activate/resolve/log/end` ومخططات Replay/Spectator وLockstep، وتحديد ما إذا كانت هناك حاجة إلى سجل Chain مستقل بعد WIN.
2. إكمال مصفوفة اختبارات OCGCore الحية لعلاقات Target/Equip في سيناريوهات flip، control transfer، zone exit/re-entry، destruction وremove.
3. الانتقال إلى WebRTC/ICE/TURN وNostr وDiscord OAuth وCloudflare Preview/D1 فقط عبر بيئات اختبار مصرح بها؛ لا اتصال Production ولا كتابة D1 بعيدة دون إذن منفصل.

**الخلاصة:** مراجعة المصدر والاختبارات الحالية لا تبرر مسح Chain history أو تغيير علاقات Equip/Target. لا يوجد إصلاح إنتاجي مطلوب مثبت في هذه الدفعة؛ الفجوة التالية هي إثبات مستهلكي Replay/Spectator وتوسيع التغطية الحية، لا إجراء تعديل تخميني.


## ملحق Replay / Spectator — 2026-11-27

### مسار البيانات

- `WatchHost` لا يحتفظ بأحداث واجهة OCGCore؛ يحتفظ بـ`DecisionPacket[]` من Lockstep ويرسل setup ثم chat history ثم decisions ثم live backlog. تاريخ المشاهدة محدود بـ10,000 قرار؛ عند تجاوزه يُرفض catch-up للمشاهد الجديد، بينما يستمر البث الحي للمشاهدين الحاليين. هذا سلوك fail-closed واضح وليس حذفاً صامتاً من Replay مكتمل.
- `SpectatorNetwork` يتحقق من رقم التسلسل وبصمة prompt وصلاحية response، ويرفض التعارض أو الخروج عن نافذة التخزين المؤقت. المشاهد يشغّل `OcgDuel.run()` وCore الخاص به، ولذلك يعيد إنتاج رسائل Chain وLogs وWIN محلياً.
- الرسائل الموقعة تُتحقق من Nostr pubkey وevent signature وkind وtag وwatch code قبل قبول الرسالة؛ لا تُقبل قرارات غير موقعة/من peer غير مربوط بالهوية المتوقعة.
- نهاية المبارزة الطبيعية على اللوحة تنتج من إعادة تشغيل Core نفسه. قناة `end` في WatchHost مخصصة للسurrender/timeout/left، وليست بديلاً عن رسالة WIN من OCGCore.
- عرض المشاهد يكشف اليدين والبطاقات العامة فقط وفق مسار `canSee()`; بطاقات Deck غير المعلنة تظل مخفية، مع استثناء إعلان Core العام لبطاقة أعلى Deck.

### التغطية والفجوة التي أُغلقت اختبارياً

- اختبار التكامل الموجود يستخدم OCGCore WASM فعلياً لأربعة محركات، ويغطي مشاهد حياً وآخر ينضم بعد اكتمال القرارات، ويقارن حالة الملعب واليدين والـLP والنهاية.
- الاختبار كان لا يقارن تسلسل UIEvents أو تفاصيل activate/resolve/log/chainTargets بين المضيف والمشاهد. أضيفت مقارنة صريحة لتسلسل الأحداث وللتفاصيل الطرفية، بما فيها WIN، إلى `tests/integration/multiplayer.test.ts`.
- التعديل اختبار فقط؛ لم يتغير بروتوكول الشبكة أو OCGCore أو قواعد المبارزة. Commit الاختبار: `250a63de95b3bb5fb0679e5fa75a829a02bd0684`.
- CI #572 بدأ على هذا commit أثناء إعداد هذا الملحق؛ لا تُعلن نتيجة الاختبار الجديد قبل اكتمال CI والتحقق من سجلاته. [Run #572](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46004785926).

### حدود الإثبات المتبقية

- قناة الاختبار تستخدم in-memory transport لمحاكاة تسليم Trystero؛ مع أنها تشغّل OCGCore WASM الحقيقي، فهي لا تثبت WebRTC/ICE/TURN بين شبكتين أو أجهزة حقيقية.
- الاختبار يقارن إعادة إنتاج الأحداث الناتجة عن هذا السيناريو، ولا يثبت جميع أنواع السلاسل والبطاقات أو كل حالات انقطاع النقل أثناء catch-up.
- لا يوجد ملف Replay مستقل طويل الأمد؛ السجل التاريخي هنا قرار-إعادة-تشغيل bounded في ذاكرة WatchHost، وليس أرشيفاً دائماً للمباريات.

**القرار:** لا حاجة إلى تغيير `chain.clear()` أو بث أحداث UI مستقلة حالياً. الحفاظ على مصدر الحقيقة في OCGCore مع مقارنة تسلسل إعادة التشغيل هو المسار الأنسب؛ الحكم النهائي على التعديل الاختباري ينتظر CI #572.


### مراجعة حدود الخصوصية والـcatch-up ونتيجة CI النهائية

- `WatchHost` يوقف الاحتفاظ بتاريخ catch-up عند 10,000 قرار ويحوّل `historyComplete` إلى false؛ المشاهد المتأخر يُرفض برسالة `sync-overflow`، بينما لا يتوقف بث القرارات للمشاهدين الحاليين. كما أن backlog أثناء إرسال snapshot محدود بـ2,000 رسالة، وعند امتلائه يُزال المشاهد المتأخر بدلاً من تركه على حالة جزئية.
- `SpectatorNetwork` يحد القرارات المنتظرة بـ2,048، ويرفض الفجوات الأكبر والتعارضات، ويتحقق لاحقاً من fingerprint للـprompt وصحة response مقابل OCGCore prompt قبل إرجاع الاختيار للمحرك.
- التوثيق الأمني قائم على توقيع Nostr والتحقق من event signature وpubkey المتوقع وkind وtag وwatch code، مع challenge عشوائي خاص بكل مشاهد لربط أول setup بقرين الغرفة الصحيح. توجد اختبارات صريحة للرسائل غير الموقعة، المضيف الخاطئ، challenge الخاطئ، إعادة بث setup من peer آخر، ورفض overflow.
- خصوصية البطاقات: `DuelScene` يضبط `duel.revealAll = true` في وضع Spectator عمداً؛ وتعريف `knows()` يوضح أن المشاهد يرى اليدين وExtra Deck والبطاقات Set لكلا الطرفين. لكن `sync()` لا يرفع هوية بطاقات Deck المخفية، كما أن البطاقات المنفية المخفية لا تصبح معروفة بسبب `revealAll`; تبقى بطاقات Deck-top العامة وفق رسائل Core العامة. هذا كشف معلومات مقصود لوضع المشاهدة، وليس تسريباً إلى خصم المبارزة، ولا ينبغي الخلط بينه وبين وضع اللاعب العادي.
- اختبار `two mirrored OCGCore clients agree on draws, summons, and result` يشغل WASM حقيقياً على Coreين متوازيين، ويقارن الفائز المعكوس، الدور، الحقول، المقابر، وعدد السحوبات. لكنه لا يقارن كل تفاصيل UIEvent بين اللاعبين؛ اختبار Spectator المضاف يقارن trace المضيف مع المشاهد في سيناريوه.
- الاختبارات الموجودة تغطي history chunking حسب UTF-8 bytes، تجاوز حد 28KB للرسالة الموقعة، overflow عند 10,000 قرار، catch-up قبل live backlog، ورفض spectator buffering عند 2,048. لا حاجة لإضافة اختبار مكرر لهذه الحالات حالياً.

**نتيجة التحقق:** CI Run #573 نجح بالكامل على رأس الفرع `75e3f763c01737b4611ddb4ce947d94e94b38db9`، وجميع خطوات الجودة الـ16 نجحت، بما فيها اختبارات التكامل التي تضم مقارنة trace الجديدة. Run #572 كان ملغى بسبب انتقال رأس PR، لكن #573 هو التشغيل النهائي الناجح على الرأس الأحدث. هذا CI لا يثبت اتصال WebRTC/ICE/TURN بين أجهزة أو شبكات فعلية.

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

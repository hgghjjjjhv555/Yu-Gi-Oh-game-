# YGO Duel Origins — تقرير التدقيق والإصلاح: المرحلة 44

**النطاق:** ترتيب رسائل `MOVE` و`POS_CHANGE` و`DRAW` ورسائل العلامة `UPDATE_DATA`/`UPDATE_CARD`، ومطابقة تغييرات الهوية مع `CardDef` و`Card.token`، وتوقيت المصالحة مع لقطة OCGCore النهائية.
**الأساس:** `YGODuelOrigins-main-repair-phase43.zip`.
**إصدار واجهة OCGCore:** `ocgcore-wasm@0.1.6` كما هو مثبت في `package.json`.

## 1. نتيجة تدقيق البروتوكول وترتيب الرسائل

- `MOVE` يحمل موضع المصدر والوجهة ورمز البطاقة؛ ويعدّل الإسقاط المحلي فورًا حتى تستطيع الرسائل التالية في الدفعة الإشارة إلى الموقع الجديد.
- `POS_CHANGE` يحمل controller/location/sequence، والوضع السابق والجديد، ورمز البطاقة؛ ويطبّق بعد الرسائل السابقة بالترتيب الذي أعاده المحرك.
- `run()` ينتظر `update(message)` لكل رسالة بالترتيب، ثم ينفذ `sync()` و`refresh()` مرة واحدة بعد انتهاء دفعة الرسائل. لذلك تبقى رسائل الحركة/الوضع متسلسلة، ثم تصبح لقطة `session.field()` و`session.cards()` مرجع المصالحة النهائي قبل إعادة عرض الحالة.
- واجهة `ocgcore-wasm@0.1.6` توثق `OcgMessageUpdateData` و`OcgMessageUpdateCard` بوصفهما `Not used`، وهما يحملان discriminant النوع فقط دون حقول بطاقة أو موضع. لا يصح اختلاق payload أو تعديل تعريف بطاقة استنادًا إلى هذين العلامتين؛ تتم المصالحة من snapshot عقب انتهاء دفعة الرسائل.

## 2. العيب المؤكد والإصلاح

### 2.1 مسار DRAW كان يتجاوز setDefinition

كان معالج `M.DRAW` يعيد استخدام كائن البطاقة المسحوب من deck ثم ينفذ `Object.assign(..., { def: this.definition(...) })` مباشرة. هذا المسار لم يمر عبر `setDefinition()`، وهي الدالة التي تضمن تطابق `Card.def.token` و`Card.token`.

عند سحب بطاقة Token إلى اليد، قد يتغير `CardDef` إلى تعريف Token بينما تبقى علامة `Card.token` القديمة، أو العكس عند إعادة استخدام كائن يحمل تعريف Token ثم إخفاء/استبدال هويته. كذلك كان يجب الحفاظ على قاعدة إخفاء سحب الخصم حتى عندما تحتوي الرسالة على `draw.code`.

### 2.2 التغيير

في `src/ocgcore/duel.ts`:

- فصل تحديث موقع/متحكم/slot البطاقة عن تحديث تعريفها.
- تمرير التعريف الجديد عبر `setDefinition(card, this.definition(this.knows(side) ? draw.code : 0))`.
- جعل `ctrl` يطابق اللاعب الذي سحب البطاقة إلى يده، مع الحفاظ على `owner` الأصلي.
- الإبقاء على قاعدة الرؤية `knows(side)` لمنع تسريب هوية بطاقات الخصم المخفية.
- إضافة فرع صريح لـ`M.UPDATE_DATA` و`M.UPDATE_CARD` مع توثيق أنها رسائل marker فقط في إصدار الحزمة المثبت، وأن `sync()` بعد الدفعة هو مصدر إعادة القراءة.

## 3. اختبارات الانحدار

أضيفت إلى `tests/engine/ocgcoreProjection.test.ts`:

1. سحب بطاقة Token يحدّث `CardDef` و`Card.token` معًا.
2. سحب الخصم يبقى مخفيًا حتى لو احتوت الرسالة على رمز البطاقة.
3. انتقال `MOVE` يتبعه `POS_CHANGE` يُبقي UID البطاقة نفسه في الوجهة ويطبق وضع القتال والتعريف بالترتيب.
4. `UPDATE_DATA` و`UPDATE_CARD` لا يختلقان payload؛ وتنعكس الهوية الجديدة من snapshot اللاحق فقط.

### نتيجة الاختبار المصدرية

تم تشغيل ملف `ocgcoreProjection.test.ts` عبر Node test runner، مع تحميل طرق `OcgDuel` المصدرية بعد TypeScript transpile واستخدام stubs للاعتماديات الخارجية: **21/21 PASS**. يتضمن العدد كامل اختبارات الإسقاط السابقة في الملف بالإضافة إلى حالات المرحلة 44. لا يشغل هذا الاختبار WASM أو CDB فعليين.

## 4. ملفات التغيير

| الملف | التغيير |
|---|---|
| `src/ocgcore/duel.ts` | استخدام `setDefinition()` في DRAW، وتوثيق markers UPDATE_DATA/UPDATE_CARD باعتبارها payload-free |
| `tests/engine/ocgcoreProjection.test.ts` | اختبارات DRAW privacy/token، MOVE→POS_CHANGE، وsnapshot بعد update markers |
| `AUDIT_PHASE44.md` | تقرير المرحلة داخل المشروع |
| `AUDIT_MASTER_FINDINGS.md` | سجل تراكمي محدث |

## 5. التحقق

- Projection harness / Node test runner مع stubs: **21/21 PASS**.
- TypeScript/TSX parser داخل `src/` و`tests/`: **184 ملفًا، صفر syntax diagnostics**.
- JavaScript/MJS/CJS `node --check`: **8/8 PASS**.
- JSON parsing: **13/13 PASS**.
- `npm test`: لم يبدأ الاختبارات؛ توقف عند `tsx: not found` (exit 127).
- `tsc -p tsconfig.json --pretty false --noEmit`: لا يمكن اعتماده بسبب غياب الحزم والأنواع الخارجية. مقارنة Phase43 وPhase44 أعادت 621 سطر تشخيص لكل طرف؛ وبعد تطبيع مواضع الأسطر تطابقت التشخيصات تمامًا، ولم يظهر تشخيص جديد أو محذوف. هذا ليس نجاحًا للفحص الدلالي.
- البيئة: Node `v22.16.0` مقابل `24.x` المطلوب في `package.json`؛ لا توجد `node_modules` أو `assets/ocgcore/duel.json.gz`.

## 6. حدود التحقق

- لا يوجد OCGCore WASM أو Project Ignis CDB فعلي في البيئة؛ لذلك لم يتم اختبار الرسائل الحية أو رؤية بطاقات الخصم عبر مباراة حقيقية.
- لم يتم تشغيل Browser/Phaser E2E أو Android.
- اختبارات المرحلة هي اختبارات إسقاط لمصدر OcgDuel الفعلي مع stubs؛ ليست npm/CI أو تكامل محرك فعليًا.
- `UPDATE_DATA` و`UPDATE_CARD` موثقتان كـ`Not used` في `ocgcore-wasm@0.1.6`؛ أي إصدار آخر من wrapper/core يجب إعادة تدقيق عقده قبل تغيير هذا السلوك.

## 7. حالة المشاكل

- عيب مزامنة علامة Token عند السحب: **مغلق مصدريًا واختبارًا معزولًا**.
- ترتيب `MOVE` ثم `POS_CHANGE` وتزامن الهوية المحلية: **مغطى باختبار إسقاط**؛ لا يثبت تسلسل المحرك الحي.
- `UPDATE_DATA`/`UPDATE_CARD`: موثّق أنهما بلا payload في إصدار الحزمة المثبت؛ إعادة القراءة تتم عبر `sync()` بعد الدفعة.
- `P1-01` و`P1-02` يبقيان مفتوحين حتى تشغيل WASM/Lua/CDB حقيقية ومقارنة الحالة الكاملة.
- `P1-03` مباريات CPU الفعلية و`P1-04` بيئة Node 24 والاختبارات والبناء الرسمي لم تغلق.
- `P2-02` foreground/background على جهاز ومتصفح، و`P2-10` Nostr/WebRTC/TURN، و`P2-12` استئناف نفس المبارزة ما زالت مفتوحة.

## 8. التسليم

- الأساس: Phase43.
- Patch المرحلة 44 تراكمي من Phase43 إلى Phase44.
- يتطلب التسليم النهائي التحقق من سلامة ZIP وSHA-256 وتطبيق Patch على نسخة Phase43 نظيفة ومطابقة شجرة الناتج.

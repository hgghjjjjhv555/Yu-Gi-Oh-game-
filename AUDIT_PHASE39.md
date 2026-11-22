# YGO Duel Origins — تقرير التدقيق والإصلاح: المرحلة 39

**النطاق:** إسقاط بيانات البطاقة من OCGCore إلى نموذج `Card`/`CardDef` في Phaser، مع التحقق من اتساق علامة Token أثناء إنشاء الكائنات وتحديثها عبر أحداث الحركة واستعلام اللوحة.

## 1. المشكلة المثبتة

- يحتوي المشروع على تعريفات Token فعلية في كتالوج البطاقات، كما تتضمن بيانات CDB نوع البطاقة المركب `MONSTER | NORMAL | TOKEN`.
- `OcgDuel.definition()` كان يقرأ `row.type` لتصنيف Monster/Spell/Trap وبعض الأنواع الفرعية، لكنه لم يحوّل بت `OcgType.TOKEN` إلى `CardDef.token`.
- منشئ `OcgDuel.card()` لم ينسخ `def.token` إلى `Card.token`، على خلاف منشئ البطاقات في محرك `engine/duel.ts` الذي يحافظ على علامة Token.
- كما أن تعيين الهوية في `put()` و`POS_CHANGE` و`sync()` كان يحدّث `card.def` مباشرةً، ما يترك `Card.token` قديمًا أو غير متزامن عند تغير تعريف البطاقة.
- توثيق `ocgcore-wasm` يعرّف `OcgType.TOKEN` بالقيمة `16384` ويصفها بأنها Token monster. هذه هي القيمة التي تستخدمها المرحلة في إسقاط بيانات CDB إلى الواجهة.

## 2. الإصلاح

- استيراد `OcgType` من `ocgcore-wasm` واستخراج `token: (type & OcgType.TOKEN) !== 0` داخل `definition()`.
- تعيين `Card.token` منذ إنشاء الكائن اعتمادًا على `CardDef.token`.
- إضافة setter واحد `setDefinition()` يجعل `card.def` و`card.token` متزامنين.
- استخدام setter في `put()` و`POS_CHANGE` و`sync()` بدل تغيير `card.def` منفردًا.
- لم أغيّر قواعد المبارزة ولا ردود OCGCore أو ترتيب الرسائل، ولم أضف تخمينات إلى بيانات المحرك.

## 3. الملفات المتغيرة

| الملف | التغيير |
|---|---|
| `src/ocgcore/duel.ts` | إسقاط TYPE_TOKEN وحفظ علامة Token في Card/CardDef بكل مسارات تحديث التعريف |
| `tests/engine/ocgcoreProjection.test.ts` | 4 اختبارات Node، مع 5 سيناريوهات محققة في harness المصدر المعزول |
| `AUDIT_PHASE39.md` | هذا التقرير |
| `AUDIT_MASTER_FINDINGS.md` | تحديث السجل الموحد وحالة P1-02 |

## 4. الاختبارات المنفذة

- **5/5** حالات في harness معزول يحمّل `src/ocgcore/duel.ts` بعد transpile بواسطة TypeScript، ويستبدل الاعتماديات الخارجية/غير ذات الصلة بمكافئات اختبارية. شغّل هذا الـharness الدوال الفعلية `definition()`, `card()`, `put()`, `sync()` و`setDefinition()` من المصدر المعدل.
- الحالات: استخراج TYPE_TOKEN إلى CardDef؛ نسخها إلى Card؛ الحفاظ عليها عند put؛ الحفاظ عليها عند مزامنة MZONE من snapshot؛ إزالة علامة Token عند تغيير التعريف إلى بطاقة عادية.
- لا تتضمن هذه الاختبارات WASM حقيقيًا أو ملفات CDB Project Ignis المولدة. بيانات الاختبار اصطناعية متسقة مع تعريف Token في الحزمة.
- TypeScript parser لجميع ملفات TS/TSX، فحوص `node --check` لملفات JS/MJS/CJS، وتحليل ملفات JSON نفذت بعد الإصلاح، وتفاصيل العدد/النتيجة مثبتة في ملحق التحقق النهائي.
- `npm test` الرسمي لم يُنفّذ: بيئة المشروع لا تحتوي `node_modules`/`tsx`، وNode المتاح 22.16.0 بينما `package.json` يطلب Node 24.x. لم تتوفر حزمة `assets/ocgcore/duel.json.gz` المولدة لتشغيل محرك OCGCore.

## 5. حكم المرحلة

- **أُصلحت فجوة إسقاط metadata الخاصة بـToken على مستوى المصدر**.
- بقي `P1-02` مفتوحًا جزئيًا؛ هذه المرحلة تثبت اتساق علامة Token فقط، ولا تثبت تطابقًا كاملًا بين جميع بيانات الحالة/LP/المناطق/السلسلة في المحرك وعرض Phaser.
- بقي `P1-01` و`P1-03` و`P1-04` كما هي: WASM/Lua حقيقي، مباريات CPU حقيقية، وبيئة بناء Node 24.
- لم يُدّعَ إغلاق أي اختبار متصفح أو هاتف أو شبكة مباشرة.

## 6. التحقق البنيوي والقيود

| الفحص | النتيجة |
|---|---:|
| TypeScript/TSX parser عبر المشروع | 200 ملف، 0 أخطاء تحليل |
| `node --check` لملفات JS/MJS/CJS | 8/8 ناجح |
| JSON parser | 12/12 صالح |
| إسقاط Token في harness المصدر | 5/5 ناجح |
| `npm test` | لم يبدأ: `tsx: not found`، exit 127 |
| بيئة التشغيل | Node 22.16.0؛ المشروع يطلب Node 24.x؛ لا `node_modules` |
| OCGCore bundle/WASM | `assets/ocgcore/duel.json.gz` غير موجود؛ لم يجر اختبار محرك حي |

نجاح الـharness يثبت سلوك الدوال المصدرية المعنية تحت mock، ولا يثبت تشغيل WASM أو صحة كل بيانات CDB الفعلية.

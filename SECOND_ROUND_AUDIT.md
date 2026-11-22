# YGO Duel Origins — Independent Second-Round Audit

**التاريخ:** 2026-11-20
**الأساس:** نسخة العمل التي سلّمت في الجولة الأولى، مع إعادة التحقق من خط الأساس الأصلي `YGODuelOrigins-handoff-clean.zip`.
**النطاق:** إعادة تشغيل الإصلاحات السابقة، مراجعة مستقلة لمسار Lockstep/response validation، اكتشاف regression إضافي، إصلاحه، واختبار الدالة المعزولة والنسخة المحلية.

## 1. نتيجة الجولة الثانية

اكتُشف وأُصلح خلل جديد في التحقق من رد `ANNOUNCE_RACE`:

- **المعرف:** `YGO-LOCKSTEP-RACE-001`
- **الأولوية:** P1 — يؤثر في قبول قرار صحيح داخل مباراة متعددة اللاعبين عندما يكون Race المتاح `GALAXY`.
- **الموقع السابق:** `src/multiplayer/lockstep.ts`، فرع `M.ANNOUNCE_RACE`.
- **السبب الجذري:** كان التحقق يقيد Race إلى `0x7fffffff` ويستخدم معاملات Number bitwise. هذه العمليات في JavaScript تعمل على أعداد صحيحة موقعة 32-bit؛ وقيمة OCGCore `OcgRace.GALAXY` تساوي `2147483648`، أي أعلى من الحد القديم. عمليًا كان هذا الاختيار يرفض قبل/أثناء اختبار القناع، رغم أن المحرك يستطيع إتاحته.
- **تأكيد المصدر:** قفل الاعتماديات المحلي يثبت `ocgcore-wasm@0.1.6`. وثائق upstream لحزمة `@n1xx1/ocgcore-wasm@0.1.6` تعرض `OcgMessageAnnounceRace.available: OcgRace` و`OcgResponseAnnounceRace.races: OcgRace[]` وتعرّف `OcgRace.GALAXY = 2147483648`. لم يمكن تنزيل npm tarball محليًا في هذه البيئة؛ لذلك لا ندعي فحص ملف `.d.ts` داخل الحزمة المثبتة، لكنها ذات الاسم والإصدار المثبتين في lockfile.
- **الإصلاح:** أضيفت `src/multiplayer/bitSelection.ts` بوظيفة `validUniqueBitSelection`. تتحقق من النوع والحدود والتكرار، وتحول القناع والبت إلى `BigInt` قبل عمليات AND والتحقق من كون البت مفردًا. لا تتغير صيغة `OcgResponse` ولا رسائل OCGCore ولا ترتيب الأحداث.
- **المستهلكون:** `validResponseFor` ما زالت نقطة التحقق المشتركة التي يستخدمها `Lockstep` و`Spectator`; فرعا `ANNOUNCE_ATTRIB` و`ANNOUNCE_RACE` يستعملان المدقق الجديد. حد Attribute بقي 64، بينما Race أصبح حتى `Number.MAX_SAFE_INTEGER` مع التحقق من القناع الفعلي.
- **الاختبارات:** أضيف `tests/engine/bitSelection.test.ts` بأربع حالات؛ وأضيفت حالتا Galaxy في `tests/integration/multiplayer.test.ts`. مجموعة الاختبار المعزولة اجتازت 4/4، لكن ملف Multiplayer integration نفسه BLOCKED لأن `ocgcore-wasm` غير مثبت. لذلك حالة الإصلاح `UNIT_VERIFIED`، وليست `INTEGRATION_VERIFIED`.

## 2. إعادة اختبار إصلاح الجولة الأولى

| العنصر | الأمر/الدليل | النتيجة | حدود الإثبات |
|---|---|---|---|
| Ritual predicate/name | `tests/engine/selftestValidation.test.ts` بواسطة TypeScript loader محلي | PASS 2/2 | وحدة محلية؛ ليست OCGCore |
| Race/Attribute bit validator | `tests/engine/bitSelection.test.ts` بواسطة TypeScript loader محلي | PASS 4/4 | اختبار الوحدة المعزولة؛ تكامل Lockstep محجوب |
| selftest المحلي | `src/engine/selftest.ts 6` | PASS 6/6 | المحرك المحلي القديم فقط |
| CPU selftest المحلي | `src/engine/selftest.ts 60` | PASS 60/60، 34 فوز P0، 26 فوز P1، 0 تعادل، متوسط 12.7 دور | لا يقيس OCGCore أو CPU على WASM |
| TypeScript المستقل للدالة الجديدة | `tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/multiplayer/bitSelection.ts` | PASS | فحص ملف helper فقط، وليس مشروع TypeScript الكامل |
| syntax لـ`lockstep.ts` | `transpileModule` باستخدام TypeScript العالمي 5.8.3 | لا syntax diagnostics | لا typecheck دلالي بسبب غياب OCGCore types |

## 3. الاختبارات المحجوبة والفاشلة في هذه الجولة

| الاختبار | الحالة | الدليل |
|---|---|---|
| `npm test` | FAIL قبل بدء الاختبارات | `sh: tsx: not found` (exit 127) |
| `tests/integration/multiplayer.test.ts` | BLOCKED | `ERR_MODULE_NOT_FOUND: Cannot find package 'ocgcore-wasm'`; ملف الاختبار يستورد أيضًا `nostr-tools` |
| Typecheck كامل / Build | BLOCKED | بيئة Node `v22.16.0` بينما `package.json` يطلب `24.x`، و`node_modules` لا تحتوي الحزم/الأنواع المطلوبة؛ لا build رسمي |
| OCGCore/WASM/CDB/Lua | BLOCKED | أصول `assets/ocgcore` غير متاحة، ولم يبدأ محرك WASM |
| WebRTC / TURN / Nostr / Browser E2E / Cloudflare Remote | NOT TESTED أو BLOCKED | لا عميلين مستقلين أو credentials أو Preview مصرح بها أو متصفح تكامل في هذه البيئة |

تم تشغيل دفعة كبيرة من الاختبارات البديلة في الجولة السابقة، لكنها انتهت بمهلة التنفيذ قبل TAP summary كامل؛ لا تُحسب PASS كلية. في هذه الجولة اعتمدت فقط المجموعات التي انتهت وأنتجت نتائج مكتملة في الجداول أعلاه.

## 4. مراجعة الآثار والتوافق

- لا تستخدم الدالة الجديدة `any` أو `@ts-ignore` أو cast لإخفاء مشكلة النوع.
- لا يتم تحويل `available` إلى `number`؛ يُقبل قناع موجب آمن من نوع number أو bigint، ثم تنفذ الحسابات في `BigInt`.
- يتم رفض القناع السالب أو غير الصحيح، والبت المركب، والبت خارج القناع، والقيمة المكررة، والعدد/الحد غير الصالح.
- لا تُعدّل قواعد البطاقات أو CDB أو Lua أو WASM أو replay format أو شبكة الرسائل.
- لم يتم إجراء نشر أو اتصال إنتاجي أو تغيير خدمة خارجية.

## 5. حالة التسليم

التغيير الجديد من الجولة الثانية يضاف إلى Patch التسليم، وتُعاد إعادة بناء ZIP مرة واحدة. ينبغي تطبيق Patch على استخراج نظيف من الأرشيف الأصلي، ثم مقارنة شجرة الملفات وبصماتها مع ZIP النهائي. الحواجز المذكورة أعلاه تظل مخاطر مفتوحة؛ لا تعني اختبارات helper المحلية أن Lockstep أو Spectator أو Multiplayer E2E أصبحوا VERIFIED.

## 6. مراجع عقد Race flags

- وثائق upstream ذات الإصدار `@n1xx1/ocgcore-wasm@0.1.6`: `https://jsr.io/@n1xx1/ocgcore-wasm/doc` — تعرض `OcgMessageAnnounceRace.available` كـ`OcgRace`، و`OcgResponseAnnounceRace.races` كـ`OcgRace[]`، وتعرض `OcgRace.GALAXY = 2147483648`.
- المستودع المصدر للمكتبة: `https://github.com/n1xx1/ocgcore-wasm`.
- مرجع pin المحلي: `package-lock.json`، مدخل `node_modules/ocgcore-wasm`، الإصدار `0.1.6` والرابط `https://registry.npmjs.org/ocgcore-wasm/-/ocgcore-wasm-0.1.6.tgz`.

لم يمكن تنزيل tarball للتحقق المباشر من محتوى `.d.ts` بسبب تعذر الوصول إلى npm registry. لذلك يُعرض مرجع JSR/upstream كدليل تعريف API، بينما يثبت lockfile فقط اسم وإصدار الاعتماد المقصود محليًا.

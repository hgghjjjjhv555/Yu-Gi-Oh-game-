# تقرير المصالحة — CI #1509 وتدقيق Offline ودورة الحياة

**التاريخ:** 31 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**النطاق:** تدقيق الموارد المحلية، التنقل، دورة حياة Phaser/الصور، وحالة اختبار SELECT_SUM. لا صور بطاقات ولا APK في هذه الدفعة.

## الرؤوس وتسلسل التحقق
- رأس الكود/الاختبارات الذي اختُبر فعلياً: `acb6bb798d217a7528e4609dad902451506d5abb`.
- [CI #1509](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405) بدأ على هذا الرأس وانتهى **success**.
- بعد النجاح، أنشأ workflow commit `2807cdfa72514a17c617ad400f4c60c0e581ba14`، أبوه `acb6bb798d217a7528e4609dad902451506d5abb`. غيّر هذا الـcommit فقط `assets/ocgcore/duel.manifest.json` و`assets/ocgcore/duel.revision` (ملفان، 3 إضافات و3 حذف).
- رأس الفرع الحالي: `2807cdfa72514a17c617ad400f4c60c0e581ba14`.
- نجحت وظائف workflow الثلاث: Project Control validation، source-scope detection، وNode 24 quality job. اجتازت quality job **33/33** خطوة.
- `main` بقي عند `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 ما زال OPEN / DRAFT / NOT MERGED.

## نتائج الاختبارات
| الفحص | نتيجة #1509 |
|---|---:|
| Unit tests | 826 ناجحاً / 0 فشل / 0 تخطٍ |
| OCGCore + Duel integration | 151 ناجحاً / 0 فشل / 3 تخطٍ من 154 |
| Seeded OCGCore fuzz | 100 مبارزة مكتملة |
| Fuzz responses | 72,151 مقبولة / 0 مرفوضة / 0 بلا إجابة |
| Field snapshots | 72,251؛ chain snapshot mismatches = 0 |
| CPU benchmark | 100 مبارزة مكتملة؛ 50/50 زوجاً متناظراً صالحاً |
| Production/offline build | PASS |
| Phaser + DeckEditor desktop/mobile + IO | PASS |
| Routes + Settings + Solo duel | PASS |
| HTTP/WebSocket external denial | PASS |
| Offline-only cache/reload acceptance | PASS |
| Android bundled-dist Chromium path | PASS؛ لا APK |

الحالات الثلاث المتخطاة:
1. Drytron Mu Beta Fafnir overlay-material test: بيانات CDB الأصلية لأربع بطاقات لازمة غير متاحة في النسخة المثبتة. لم تُنشأ بيانات صناعية لتعويضها.
2. تشخيص SELECT_SUM permutation الاختياري غير مشغّل في بوابة التكامل العامة.
3. تشخيص Ferret Flames opponent-side الاختياري غير مشغّل في بوابة التكامل العامة.

## SELECT_SUM: ما أُثبت وما لم يُثبت
نجح الاختبار:
`pinned Core accepts a packed zero-low SELECT_SUM alternative before the final material (test-only Lua callback)`.

هذا الاختبار يثبت حالة packed candidate ذات قيمة low=0 ضمن callback مخصص للاختبار على Core المثبت. لا يثبت سلوك بطاقة أصلية تستخدم القيمة نفسها، ولا يثبت كل ترتيبات المؤشر/المنطقة/المواد الإلزامية/الخصم. يظل التصنيف الكلي **PARTIAL / NOT PROVEN**.

حالات أصلية أخرى نجحت في هذا التشغيل تشمل Ritual Raven packed alternative، Benghalancer وProtectcode Talker Link-value، Level Resist Wall من Deck، Jurrac Stego من Hand/Deck، Spacetime Transcendence من Graveyard، وفرع Spirit Elimination الذي يفتح مواد Monster Zone، إضافة إلى Subterror Nemesis Warrior مع Soul Exchange عبر controller مختلف. هذه نجاحات محددة لكل fixture وليست تعميماً لكل بطاقات أو كل صيغ SELECT_SUM.

## الموارد المحلية وحجم الحزمة
- جرد المصدر: **179 ملف asset**، **41,368,362 bytes**.
- جرد dist: **203 ملفات**، **41,461,629 bytes**.
- OCGCore المحلي: `assets/ocgcore/duel.json.gz`، **905,389 bytes**، **3,343 بطاقة** و**2,683 Lua scripts**.
- SHA-256: `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`.
- source fingerprint: `05a8cfeb690638ac6819f37a886ed10c75a7cf36d08428d47d0b9915fbd3296e`.
- في تقرير التغطية: 3,208 معرفات كتالوج؛ 3,206 لها passcode؛ 3,196 تطابق CDB مباشر؛ 3 تطابقات اسمية فقط؛ 9 سجلات CDB مفقودة/غير متاحة؛ و3 فجوات نص عربي لسجلات passcode، مع سجلين عربيين بلا passcode.
- الصور: `local_full_face_match=0` و`local_field_art_crop_match=0`. كما أن `external_image_resolver_configured=0`. لا صور وجوه أو Field Mat محلية في نسخة CI، ولا CDN أو proxy أو downloader وقت التشغيل.

## التدقيق الساكن لمسارات التشغيل ودورة الحياة
هذه مراجعة مصدرية للمكونات التالية، مع ربطها ببوابات المتصفح والوحدة التي اجتازت #1509:

| المكوّن | نتيجة المراجعة |
|---|---|
| Offline runtime / service worker | ينتظر التسجيل والجاهزية وفحص عناوين manifest المخزنة قبل إعلان اكتمال التهيئة؛ نسخة Offline-only تفشل مغلقاً عند غياب مورد مطلوب. |
| Android bundled runtime | يعتمد ملفات الحزمة مباشرة ولا يحتاج Service Worker أو Cache Storage عند بدء التشغيل. |
| Navigation | يتحقق من بيانات history المملوكة للتطبيق، ويدعم push/replace/restore، ويجمع ضغطات Back المتكررة أثناء انتظار popstate. |
| Dialog lifecycle | ربط إزالة الـdialogs وDOM cleanup بانتقال الشاشة والتدمير. |
| Phaser scene lifecycle | DuelScene يزيل مستمعي back/resize/postupdate عند shutdown، ويوقف الموارد/جلسة duel المعلقة عند خروج المشهد. |
| sceneWait | يزيل timer ومستمعي shutdown/destroy/abort عند النجاح أو الإلغاء؛ تغطي الاختبارات shutdown وdestroy وإلغاء الانتظار الخاسر. |
| Card texture lifecycle | Texture cache معزول لكل TextureManager؛ pin/release للصور المعروضة، وLRU بميزانية ذاكرة، وWeakMap لتجنب الاحتفاظ الصلب بالمشاهد/الألعاب. |
| Card image loading | إزالة handlers في حالات loaded/error/timeout، حد زمني 8 ثوانٍ، تجميع الطلبات المتزامنة، وتحديد عدد الطلبات المتزامنة. |

**نتيجة الجولة:** لم يظهر في هذه المراجعة عيب إنتاجي جديد محدد ومدعوم بإعادة إنتاج يبرر تغيير منطق التشغيل. لذلك لم نضف patch تخمينياً. هذا لا يعني إثبات خلو المشروع من كل أخطاء دورة الحياة على جميع أجهزة Android؛ يبقى اختبار الجهاز الفعلي ضرورياً.

## حدود Offline وAndroid
- نسخة الويب المستضافة تحتاج أول تحميل من نفس الأصل وتسجيل Service Worker قبل عمل إعادة تحميل دون اتصال.
- clone جديد يحتاج Node.js 24 والاعتماديات المقفلة؛ إذا لم تتوفر npm cache فقد يحتاج registry أثناء تهيئة البناء. لا يُستنتج من ذلك أن التطبيق المجهز يحتاج إنترنت أثناء اللعب.
- مسار Android WebView المعبأ اختُبر على Chromium فقط: موارد bundled، لا Service Worker، ولا اتصالات خارجية.
- لا APK، ولا اختبار على هاتف فعلي، ولا اختبار ذاكرة منخفضة/خلفية/استئناف فعلي.

## التوثيق والحالة الإدارية
- تم تحديث هذا التقرير، و`AUDIT/HANDOFF_LATEST.md`، و`AUDIT/DEEP_REVIEW_2026-12-31.md`، و`docs/LOCAL_ONLY_RELEASE_AR.md` لتعكس CI #1509.
- **لم تتم مزامنة** `project-control/state.json` و`project-control/runs.jsonl` وملفات Project Snapshot المولدة إلى سجل #1509 في هذه الجولة. لذلك Project Snapshot القديم يظل يعرض #1483؛ هذا اختلاف توثيقي معروف ولا يغير نتيجة CI #1509، لكنه بند توثيق مفتوح يجب إغلاقه قبل الاعتماد على الملخص الآلي.
- سجل #1509 وملف التغطية: [Artifact 18297841369](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405/artifacts/18297841369)، الحجم **2,211,158 bytes**، ويظل متاحاً حتى **14 يناير 2027** حسب سجل GitHub وقت التحقق.

## الخطوات التالية
1. مزامنة سجل Project Control المهيكل (state / runs / generated views) مع #1509 وتشغيل validator بعد التحديث.
2. متابعة TASK-003 بـpreflight موثّق لمواد SELECT_SUM التي لم تُغطَ، دون إدخال بيانات CDB أو رسائل Core مصطنعة.
3. إبقاء TASK-009 مفتوحاً إلى حين وجود APK قابل للتثبيت وقبول على هاتف فعلي.
4. مراجعة فجوات CDB / Arabic / provenance وHAND_RES / PLAYER_HINT قبل اعتبار بيانات المحتوى أو واجهة المحرك مكتملة.
5. قياس حجم chunks وذاكرة/FPS على هاتف منخفض الإمكانيات بعد توفر بيئة اختبار فعلية.


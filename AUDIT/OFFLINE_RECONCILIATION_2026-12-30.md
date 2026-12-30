# تدقيق Offline والتوثيق النهائي — 30 ديسمبر 2026

## الحالة المعتمدة

هذا الفرع أصبح إصدار **Solo محلي فقط**: المبارزة ضد الحاسوب، محرر الدِك، الإعادات والإعدادات. Multiplayer وDiscord والخدمات الشبكية المرتبطة بهما ليست ضمن هذا الإصدار.

- المستودع: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- الفرع: `audit/engine-quality-roadmap-20261123`
- الرأس الحالي عند إيداع حزمة المحرك: `92ac22e73565c80f6f357d4b0e2eb2044612a51b`
- الرأس البرمجي الذي اجتاز الاختبارات: `169248b5a3c3967c2b20a2f3ced9410454ae0ba4`
- [CI #1479](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52827611318)
- [PR #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2) ما زال Draft / Open / Not merged.
- `main` لم يتغير؛ الرأس المسجل `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.

شغّل CI #1479 الاختبارات على `169248b...`. وبعد نجاحها تحقّق workflow من حزمة OCGCore المختصرة وبصمتها وترخيصها ثم أودعها آلياً في commit لاحق `92ac22e...`؛ هذا الإيداع أضاف موارد المحرك والـmanifest فقط.

## نتائج CI

**36 / 36 خطوة ناجحة.**

| الفحص | النتيجة |
|---|---:|
| Unit tests | 815 ناجحاً، صفر فشل |
| OCGCore/Duel integration | 150 ناجحاً، صفر فشل، 3 حالات تخطٍّ |
| Seeded OCGCore Fuzz | 100 مبارزة مكتملة |
| Fuzz responses | 72,151 مقبولة، صفر مرفوضة، صفر بلا إجابة |
| CPU benchmark | 100 مبارزة مكتملة، 50/50 زوجاً متناظراً صالحاً |
| Production وOffline-only build | نجاح |
| Phaser / DeckEditor / Routes / Settings / Solo browser tests | نجاح |
| DeckEditor import/export/delete | نجاح |
| External HTTP/WebSocket denial وoffline cache | نجاح |
| Missing card-image request check | صفر طلبات صور بطاقات |
| Worker disabled endpoints | نجاح؛ المسارات القديمة لا تصل إلى أي binding |
| Android WebView bundled dist | نجاح Chromium، من دون APK |

الـBenchmark عينة CPU حالية، وليس شهادة لقوة AI على كل الدِكات أو أداء الهواتف المنخفضة.

## موارد OCGCore داخل Git

أودع workflow الملفات التالية في `assets/ocgcore/`:

| الملف | الحجم/المحتوى |
|---|---|
| `duel.json.gz` | 905,389 bytes |
| سجلات البطاقات | 3,343 |
| نصوص Lua | 2,683 |
| `duel.revision` | ختم إصدار البيانات والمحرك |
| `duel.manifest.json` | SHA-256، source fingerprint، إصدارات المصادر وبصمات الترخيص |
| `CardScripts-COPYING` و`Distribution-LICENSE` | إشعارات الترخيص |

SHA-256 للحزمة: `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`

بصمة المصادر: `07fb5ce565568ab2e7d675fd7aa9795e8021cd45101f5d23e4c2df50a04a4c35`

المصادر المثبتة:
- CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`
- Distribution locale: `54a6e2395c532648ff762540e9615319fac4f51b`

يتحقق `scripts/offlineOcgcoreBundle.mjs` من الحجم والبصمة والسجلات والنصوص والإصدارات وبصمة كود المحرك والـlockfile وملفات الترخيص. عند اختلاف بصمة المصدر يتوقف البناء بوضوح بدلاً من جلب بيانات غير متطابقة. لم تُضمّن قاعدة البيانات upstream الكاملة أو checkouts مؤقتة.

## الموارد المحلية والصور المستثناة

حالة شجرة `assets/`: **177 ملفاً، 34,524,519 bytes**، تشمل موارد الواجهة والخطوط والأعلام والصور الشخصية والأيقونات والرسومات والمؤثرات الصوتية ونصوص البطاقات وحزمة OCGCore.

صور وجوه البطاقات وقصاصات Field Mat **غير مضمنة عمداً**:
- `assets/cards/full/`: صفر صور محلية.
- `assets/cards/cropped/`: صفر قصاصات محلية.
- `local_full_face_match = 0` و`local_field_art_crop_match = 0`.
- `external_image_resolver_configured = 0`؛ لا CDN ولا بروكسي ولا downloader وقت التشغيل.
- عند غياب صورة البطاقة يستخدم ظهر البطاقة المحلي، ويستخدم الحقل مظهراً إجرائياً محلياً.
- اختبار المتصفح يشترط عدم توليد أي طلب صورة بطاقة. fixture صورة Phaser المستخدمة للاختبار PNG حتمي، وليست صورة بطاقة إنتاجية.

تقرير التغطية #1479 سجل 3,208 معرّفات، 3,206 سجلات passcode، 3,196 تطابق CDB مباشر، 3 تطابقات اسمية فقط، و9 سجلات CDB مفقودة/غير متاحة، و3 فجوات عربية لسجلات passcode وسجلين بلا passcode. هذه قضايا provenance منفصلة في TASK-006/007؛ لا تُنشأ لها صفوف CDB أو صور مصطنعة.

## إيقاف الاتصالات والخدمات

أزيلت من هذا الفرع ملفات ومسارات:
- Multiplayer / lobby / spectator / chat / account / profile.
- Nostr / Trystero / WebRTC / Lockstep / TURN / relay.
- Discord OAuth/API وصور الحسابات.
- Worker account/relay modules وقواعد البيانات وmigrations الخاصة بها.
- workflows الخاصة بـNostr/TURN/Trystero وتنزيل/استعادة صور البطاقات.
- الموسيقى المتدفقة عبر YouTube وتهيئة Sentry وIP geolocation.
- مداخل About وWhat's New والروابط المجتمعية من شاشة البداية.

عامل النشر static-only؛ `/relay` و`/turn` و`/auth/*` و`/api/*` ترجع 404 ولا تمرر الطلبات إلى Asset binding أو خدمة. اجتاز ذلك اختبار Worker مخصصاً.

تعمل سياسة CSP وService Worker على حصر التشغيل في أصل التطبيق. اجتازت Chromium حظر HTTP وWebSocket خارج الأصل في التطوير والإنتاج ونسخة offline-only. روابط الدعوات القديمة `#lobby` و`#duel=` تزال عند بدء التشغيل.

**قرار منتجي:** هذه إزالة مقصودة لـMultiplayer من هذا الفرع، وليست دليلاً على إصلاح أو قبول الإنترنت/TURN. إذا أعيد Multiplayer مستقبلاً، فيكون ذلك ضمن فرع/منتج مستقل مع مراجعة ثقة وNAT/TURN جديدة.

## كيف يعمل Offline وحدوده

- `npm run dev`: يبدأ بعد التحقق من حزمة OCGCore المحلية.
- `npm run build:offline-app`: يبني حزمة محلية فقط.
- `npm run audit:offline-resources`: يتحقق من الموارد وmanifest وغياب صور البطاقات.
- `npm run test:worker-disabled`: يختبر أن المسارات المتقاعدة لا تصل إلى bindings.

بعد تحميل نسخة الويب من أصلها للمرة الأولى وتثبيت Service Worker، نجح اختبار إعادة التشغيل مع حظر الشبكة. نسخة WebView المعبأة تحمل الموارد محلياً؛ واجتاز مسارها اختبار Chromium.

**قيود مهمة:** نسخة الويب المستضافة تحتاج أول تحميل من نفس الأصل قبل أن يعمل cache دون شبكة. تجهيز clone من المصدر يتطلب Node.js 24 وحزم npm المقفلة؛ جهاز بلا npm cache قد يحتاج registry أثناء إعداد أدوات البناء، لا أثناء تشغيل اللعبة بعد تجهيزها. لم يُبنَ APK ولم يُختبر هاتف Android فعلي.

## ما بقي مفتوحاً

- TASK-008 / FND-007: مؤجلان لأن Multiplayer وخدماته حُذفت؛ لا يوجد ادعاء بقبول اتصال خارجي.
- TASK-009 / FND-008: اختبار Android الفعلي مفتوح؛ Chromium WebView ليس جهازاً حقيقياً.
- TASK-010: منجز ضمن نطاق Offline Solo المحدد.
- TASK-003 / FND-002: SELECT_SUM ما زال PARTIAL / NOT_PROVEN للحالات غير المغطاة، ومنها zero-contribution وpointer/zone-order.
- TASK-006 / TASK-007: provenance passcodes وCDB والعربية مستمرة.
- TASK-011: الخصوصية المحلية والاعتماديات والأداء وقرار الإصدار ما زالت مفتوحة.
- TASK-013 / FND-010: HAND_RES وPLAYER_HINT بحاجة إلى تغذية واجهة المستخدم.
- مصفوفة OCGCore: 94 نوع رسالة، و13 نوعاً معلّماً لمراجعة handler؛ هذا مؤشر مراجعة وليس إثباتاً تلقائياً لوجود 13 عيباً.

## الأدلة
- [CI #1479](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52827611318)
- [Commit حزمة OCGCore](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/92ac22e73565c80f6f357d4b0e2eb2044612a51b)
- [Card coverage artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52827611318/artifacts/18272487062) — 2,211,079 bytes، ينتهي احتفاظه 13 يناير 2027.
- [Pull Request #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2)

**الخلاصة:** نسخة Solo المحلية اجتازت CI وبُنيت حزمة OCGCore المطلوبة داخل المستودع، وأزيلت مسارات وخدمات الإنترنت الخاصة باللعبة. الصور غير مضمنة عمداً وتوجد بدائل محلية. لا يُعلن اكتمال Android الفعلي أو كل قواعد OCGCore أو تجهيز clone دون npm cache؛ هذه حدود موثقة ومفتوحة.

> **Current-status pointer (30 December 2026):** This document preserves the historical first-pass inventory and some entries describe older code. Use [OFFLINE_RECONCILIATION_2026-12-30.md](OFFLINE_RECONCILIATION_2026-12-30.md) for the current branch status. In particular, the current Solo runtime uses local Tektur/Cairo fonts, local card-face/Field Mat paths with no remote image resolver, and a local hologram overlay. Remote avatars, GIFs, Discord, music, Nostr, WebRTC and TURN remain confined to optional/online features. Do not treat older rows below as a current runtime callsite without checking the latest reconciliation.

> **Historical inventory correction — 18 December 2026:** this inventory was written before secondary-branch deletion. Any references below to a branch, candidate pack, or branch-specific implementation describe historical claims only. They do not establish that those files exist in #2. Re-inventory the actual #2 tree before implementation.

# جرد موارد الشبكة والأصول المحلية — 18 ديسمبر 2026

> **الحالة:** جرد أولي موثق على الفرع #2، وليس إعلان اكتمال تدقيق Offline.
>
> **المرجع الدقيق:** `audit/engine-quality-roadmap-20261123` — HEAD وقت الفحص:
> `e05398c1817d3b9ca4bc08064a8e7f62680ee3f1`.
>
> لم تُعدّل ملفات الإنتاج في هذه الجولة. لم يُجرَ دمج أو حذف فرع أو تغيير في `main`.

## 1. طريقة الفحص وحدوده

تمت قراءة شجرة Git المتكررة عند الرأس المذكور، ثم فحص ملفات الإقلاع والواجهة والبطاقات والصور والصوت والترجمة وOCGCore واللعب الجماعي وخدمات Worker والبناء. أظهرت الشجرة 752 مساراً و296 ملفاً من أنواع الشيفرة والإعدادات والبيانات النصية؛ وجرى تدقيق مسارات الشبكة والأصول في مجموعة واسعة من ملفات التنفيذ ذات الصلة.

هذا ليس بعدُ فحصاً ساكناً شاملاً لكل سطر في جميع الملفات، ولا اختباراً فعلياً مع قطع الإنترنت. يجب استكماله بمسح آلي لجميع ملفات المصدر وCSS وHTML والإعدادات والاعتماديات، وباختبارات متصفح تسجل كل طلب شبكة عند الإقلاع واللعب الفردي وفتح المحرر والمبارزة الأونلاين. لذلك لا نصنّف أي مورد لم يُفحص إلا بعد ذلك.

نستخدم التصنيفات التالية:

- **LOCAL_CANDIDATE:** مورد موجود في المستودع أو يولّد محلياً، لكن يلزم اختبار تحميله دون شبكة.
- **RUNTIME_EXTERNAL:** اتصال فعلي إلى مضيف أو خدمة خارجية أثناء تشغيل التطبيق.
- **ONLINE_ONLY:** وظيفة أونلاين لا ينبغي أن تمنع اللعب الفردي المحلي.
- **BUILD_TIME_EXTERNAL:** مصدر خارجي مطلوب حالياً أثناء تهيئة/بناء المشروع، وليس بالضرورة أثناء تشغيل اللعبة.
- **OPTIONAL_EXTERNAL:** مورد اختياري يمكن استبداله أو تعطيله في الوضع المحلي.
- **UNKNOWN / NEEDS_PROOF:** لم تُحسم كل حالات الاستدعاء أو الترخيص أو المسارات بعد.

## 2. الاتصالات التي ثبت وجودها

| المورد / المسار | موضع التنفيذ | متى يحدث | التصنيف والاستنتاج |
|---|---|---|---|
| Google Tag Manager `googletagmanager.com/gtm.js` | `index.html` | يُحمّل من HTML عند فتح الصفحة | **RUNTIME_EXTERNAL**. يجب ألا يكون إلزامياً في التشغيل المحلي، ويحتاج قرار خصوصية/موافقة قبل إبقائه. |
| Google Fonts `fonts.googleapis.com` و`fonts.gstatic.com` (Tektur وCairo) | `index.html` | يبدأ مع تحميل الصفحة | **RUNTIME_EXTERNAL**. يلزم توفير الخطوط المناسبة محلياً والتحقق من تراخيصها ثم إزالة الاعتماد الشبكي من صفحة الإقلاع. |
| Sentry | `src/monitoring.ts` ويستدعى من `src/main.ts` | تهيئة مراقبة الإنتاج؛ وترسل أحداث عند أخطاء/تحذيرات محددة | **OPTIONAL_EXTERNAL**. DSN موجود في الشيفرة، وتهيئة Sentry مفعلة لنسخ الإنتاج. يجب جعل القياس اختيارياً وواضحاً، وتعطيله في الوضع المحلي. |
| `/api/me` | `src/main.ts` ← `src/multiplayer/account.ts` | يُستدعى عند بدء التطبيق حتى قبل دخول شاشة الأونلاين | **ONLINE_ONLY لكنه يبدأ مبكراً**. هذا طلب غير ضروري لمسار اللعب الفردي، وينبغي نقله إلى سياق الحساب/اللوبي الأونلاين بدلاً من إرساله عند كل إقلاع. |
| بطاقة النصوص المترجمة | `src/i18n/cards.ts` | وقت الإقلاع للغات المدعومة | الملف يُطلب من نفس أصل التطبيق `/i18n/cards/<locale>.json` وهو موجود في `assets` حالياً؛ **LOCAL_CANDIDATE** وليس اتصالاً إلى طرف ثالث، لكنه يحتاج تضميناً مضموناً في الحزمة/التخزين المحلي. |
| OCGCore WASM وبيانات المبارزة | `src/ocgcore/runtime.ts` | عند بدء/تسخين محرك المبارزة | عناوينها من نفس أصل التطبيق، وملف WASM مستورد من الحزمة. **LOCAL_CANDIDATE**؛ يلزم تضمين `ocgcore/duel.json.gz` وWASM والتحقق من عدم طلب الشبكة عند غياب Cache. |
| صور البطاقات العادية وAnime | `src/ui/cardLoader.ts`, `src/ui/animeCard.ts` | عند الحاجة لوجه بطاقة | **RUNTIME_EXTERNAL**. المصدر الافتراضي مشتق من `https://wsrv.nl/?url=images.ygoprodeck.com/images/cards/`; وصور Anime تستخدم `cards_cropped`. أطر Anime وأيقوناته محلية، لكن صور وجوه البطاقات ليست محلية على #2. |
| صور Field Mat | `src/ui/fieldMat.ts` | عند عرض بطاقة/ساحة Field ذات صورة | **RUNTIME_EXTERNAL** للماتات المعتمدة على صورة البطاقة؛ المصدر الافتراضي يمر عبر `wsrv.nl`. توجد تأثيرات Shader إجرائية محلية كبديل لبعض الحقول، لكن هذا لا يغطي كل الأعمال الفنية. |
| صور الهولوغرام | `src/scenes/DuelScene.ts` | عند تفعيل holograms وعرض الوحوش | **RUNTIME_EXTERNAL / OPTIONAL_EXTERNAL**. الصور تأتي من `ygopro.online/assets/holograms/<passcode>.png` عبر `wsrv.nl`. يجب أن يكون لكل كود مطلوب أصل محلي أو بديل محلي، مع عدم كسر إعداد holograms عند غياب الشبكة. |
| صور اللاعب/العلم داخل لوحة المبارزة | `src/scenes/DuelScene.ts` + `src/multiplayer/profile.ts` | عند رسم لوحات اللاعبين والأعلام | **ONLINE_ONLY** حالياً؛ `avatarCanvasURL` و`flagCanvasURL` يعيدان توجيه الصور عبر `wsrv.nl` أو `flagcdn.com` إلى Canvas. يجب تدقيق مسار DuelScene نفسه، لا شاشة اللوبي وحدها. |
| موسيقى YouTube | `src/app/music.ts` | بعد أول pointer/keyboard interaction إذا كانت حالة الموسيقى محفوظة على التشغيل؛ ليست مجرد نقرة زر الموسيقى | **OPTIONAL_EXTERNAL**. تُحمّل YouTube IFrame API ويُشغّل البث. لا توجد موسيقى خلفية محلية في الأصول الحالية. لا ينبغي تنزيل/تضمين نسخ من أغانٍ محمية؛ البديل موسيقى أصلية أو مرخصة محلياً أو إيقاف الموسيقى في Offline. |
| تحديد البلد من IP | `src/multiplayer/profile.ts` ويُستدعى من شاشة اللوبي | عند فتح لوبي اللعب الجماعي إذا لم توجد قيمة مخزنة | **ONLINE_ONLY / OPTIONAL_EXTERNAL**. الطلب إلى `api.country.is`; يمكن استبداله باختيار يدوي محلي أو إخفاء العلم دون تعطيل اللعبة. |
| صور اللاعبين والأعلام | `src/multiplayer/profile.ts`, `src/multiplayer/ui.ts`, شاشة اللوبي | عند عرض لاعبي اللوبي والملفات الشخصية | **ONLINE_ONLY**. مصادر الصور تتضمن `ygopro.online`, `cdn.discordapp.com`, `wsrv.nl`, `flagsapi.com`, `flagcdn.com`. يلزم استخدام صور محلية للاعب/الشخصيات في الوضع المحلي، وعدم طلب علم IP تلقائياً. |
| GIFs / KLIPY / GIPHY | `src/multiplayer/ui.ts`, `src/multiplayer/gifs.ts` | عند فتح محدد GIF في الدردشة؛ البحث/Trending يتصل بـ KLIPY | **ONLINE_ONLY / OPTIONAL_EXTERNAL**. المكتبة المبنية مسبقاً يمكن أن تكون بديلاً محدوداً، لكن صور GIF نفسها لا تزال بعيدة. مفتاح KLIPY موجود في bundle المتصفح؛ يجب التعامل معه كمعرّف عام قابل للاستخراج لا كسرّ. |
| Nostr relays | `src/multiplayer/relays.ts`, `src/multiplayer/lobby.ts` | عند تشغيل لوبي اللاعبين | **ONLINE_ONLY**. يتصل بـ `wss://duelorigins.online/relay` وrelays عامة منها `relay.primal.net`, `relay.nostr.net`, `relay.snort.social`, `offchain.pub`. |
| Trystero / WebRTC / TURN | `src/multiplayer/client.ts`, `src/multiplayer/turnServers.ts`, `worker/index.js` | عند إنشاء/الانضمام إلى غرفة أو مشاهدة مبارزة | **ONLINE_ONLY**. يستخدم signaling relays وWebRTC؛ ويطلب `/turn` بيانات TURN قصيرة العمر من Cloudflare Realtime عند توفر إعداداته. لا يمكن توفير مبارزة عامة عبر الإنترنت دون اتصال. يمكن بحث LAN/self-hosted لاحقاً، لكنه ليس بديلاً تلقائياً مضموناً لكل NAT. |
| Discord OAuth / API / Webhook | `worker/accounts.js`, `worker/discord.js` | تسجيل الدخول، انضمام السيرفر، الأدوار، ونشر نتائج المبارزات | **ONLINE_ONLY**. الاتصالات إلى `discord.com` لا تدخل مسار المبارزة الفردية، ويجب ألا تكون متطلباً لتشغيلها. |
| رابط Discord ورابط GitHub | `src/app/screens/title.ts` | عند ضغط المستخدم على الرابط | **OPTIONAL_EXTERNAL**؛ رابط تفاعلي وليس طلب إقلاع تلقائياً. |
| بيانات المشاركة الاجتماعية | `index.html` | بيانات Open Graph/Twitter | روابط وصفية وليست دليلاً على طلب صورة أثناء الإقلاع؛ توجد صورة OG محلية في الأصول. |

## 3. الأصول الموجودة محلياً في #2 وقت الفحص

الأرقام التالية محسوبة من شجرة Git عند HEAD المحدد، ولا تشمل الملفات التي تُنشأ وقت البناء أو ذاكرة المتصفح:

- **186 ملفاً** تحت `assets/` بحجم إجمالي **33,869,041 bytes** (نحو 32.3 MiB).
- **146 صورة/أيقونة** من امتدادات الصور التي فُحصت؛ هذا العدد لا يعني وجود صور وجوه البطاقات.
- **28 ملف صوت محلياً:** 27 WAV وملف MP3 واحد، وهي مؤثرات صوتية؛ لم يظهر ملف موسيقى خلفية محلي.
- **خطّان TTF محليان فقط:** `matrix-book.ttf` و`stone-serif-sc-bold.ttf`. هذان لا يثبتان أن Tektur وCairo اللذين تستدعيهما الصفحة متاحان محلياً.
- **20 ملفاً** ضمن `assets/cards/anime` لأطر/نجوم/سمات/صور محددة لنمط Anime، وليس مجموعة وجوه بطاقات اللعبة.
- **6 ملفات ترجمة بطاقات محلية**: ar, de, es, fr, it, pt؛ مجموعها 5,523,492 bytes.
- ملفات صور شخصيات محلية ضمن `assets/portraits` و`assets/portraits/hd`، ويمكن أن تخدم وضع Solo والشخصيات المحلية.
- توجد أعلام محلية محدودة (br, de, es, fr, gb, id, it, ru, sa ضمن الملفات الظاهرة)، لكنها ليست مجموعة أعلام عالمية كاملة.

**فجوة صور البطاقات:** لم تظهر في شجرة #2 مجموعة صور وجوه البطاقات المرقمة/المفهرسة التي يحتاجها `cardLoader`. مسار التشغيل الحالي ينزّلها عند الطلب. توجد أرقام تاريخية لحزمة صور مرشحة في سجل التدقيق السابق، لكن الفرع الذي احتواها حُذف. لا توجد الحزمة في #2 لمجرد ورود هذا الادعاء؛ يجب جرد الصور الموجودة فعلياً في #2 والتحقق من مصدرها وترخيصها وتغطيتها والرموز البديلة.

## 4. فجوة PWA والتشغيل بعد قطع الإنترنت

في شجرة #2 لم يظهر أي ملف Service Worker أو `manifest.webmanifest` أو `manifest.json`، ولم يظهر اعتماد Workbox أو vite-plugin-pwa. إعداد `vite.config.ts` الحالي يفعّل Vite وTailwind فقط.

النتيجة: وجود الأصول في Git أو على الخادم لا يجعلها متاحة بعد قطع الشبكة. لا يوجد حالياً دليل على أن app shell وWASM وبيانات OCGCore والترجمات والصور والخطوط تُخزّن مسبقاً وتُستعاد عند cold start دون اتصال.

يجب التمييز بين حالتين:

1. **Offline بعد زيارة/تجهيز سابق:** قد ينجح بعد إضافة Service Worker وحزم Cache مناسبة واختبارات cache integrity.
2. **أول تشغيل مطلق بلا اتصال:** لا يمكن لصفحة ويب غير مثبتة/غير مخزنة أن تنزل نفسها بلا شبكة. يلزم APK/حزمة مثبّتة أو خطوة provisioning سابقة تحفظ موارد التطبيق والبيانات.

## 5. الاعتماديات الخارجية وقت البناء والتجهيز

ملف `scripts/prepare-ocgcore.mjs` يثبت إصدارات مصادر OCGCore التالية:

- ProjectIgnis/CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- ProjectIgnis/BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`
- ProjectIgnis/Distribution locale: `54a6e2395c532648ff762540e9615319fac4f51b`

عند عدم توفير مصادر محلية، يجري `git fetch` للمستودعات المثبتة ويجلب `strings.conf` وملف الترخيص عبر raw GitHub. لكن السكربت يدعم بالفعل `OCG_SCRIPTS_DIR`, `OCG_DATABASE_DIR`, `OCG_LOCALE_DIR` للتحقق من نسخ محلية مثبتة، ما يوفر أساساً جيداً لبناء Offline بعد توفير هذه المدخلات محلياً والتحقق من بصماتها.

كذلك `package.json` يفرض Node `24.x` ويعتمد على npm packages مثل Vite وPhaser وTrystero وnostr-tools وOCGCore WASM وSentry. تثبيت npm النظيف يحتاج مصدراً محلياً/مخزناً للحزم أو registry داخلياً؛ لم يُثبت بعد نجاح build كامل في بيئة مقطوعة الشبكة.

عمليات تحديث المحتوى/الترجمة ليست تشغيل اللعبة، لكنها تتصل بمصادر خارجية؛ منها استيراد الترجمة العربية من Arab Duelists، واستيراد نصوص البطاقات عبر MyCard Git repository وYGOProDeck API في `scripts/import-card-text.ts`. كما أن `scripts/smoke-card-image.mjs` يجري طلب تحقق خارجي لصورة واحدة ولا ينزّلها ولا يخزنها. يجب أن تكون أدوات تحديث/Smoke اختيارية منفصلة عن build التشغيل المعتاد، وأن تحفظ نسخة المصدر والترخيص وSHA-256.

## 6. الترتيب الفني المقترح لإغلاق Offline دون كسر اللعب الجماعي

1. إكمال جرد آلي شامل للـ URLs وfetch/XHR/WebSocket/RTC وImage.src وCSS url/@import والتحميل الديناميكي والـ Worker، وربط كل نتيجة بمسار الاستدعاء وميزة المستخدم وشرط التفعيل.
2. إضافة **Network Boundary / Network Mode** واضح: Solo/Deck Editor افتراضياً محليان؛ ميزات الحساب واللوبي وTURN وGIF وDiscord اختيارية ولا تُستدعى إلا عند دخول المستخدم إليها.
3. فصل القياس والتتبع عن الإقلاع: GTM وSentry لا يعملان في الوضع المحلي دون اختيار/موافقة صريحة، مع مراجعة البيانات التي قد تذهب مع تقارير الأخطاء.
4. توفير الخطوط والأعلام والصور المساندة محلياً، واستبدال صور اللاعبين البعيدة في Solo بأصول الشخصيات المحلية.
5. حسم ترخيص/مصدر كل صورة بطاقة قبل تضمينها؛ بناء manifest يغطي كل passcode مطلوب، Tokens، Anime variants، البدائل، والملفات المفقودة؛ لكل ملف مصدر وترخيص وحجم وأبعاد وSHA-256.
6. بناء حزمة OCGCore محلية ثابتة (WASM + duel.json.gz + revision + scripts/CDB/license) والتحقق من أن runtime لا يحاول fetch خارجي عند غياب الشبكة.
7. تصميم Service Worker بحزم إصدار/تجزئة، تحديث ذري، rollback، حدود تخزين واعية بالهواتف، وتنظيف كامل للكاش؛ لا تخلط ذاكرة Phaser/LRU مع Cache Storage.
8. إجراء اختبارات بمتصفح نظيف في: online first install، warm offline، cold offline بعد provisioning، إغلاق/فتح المتصفح بالكامل، انقطاع أثناء تنزيل الأصول، امتلاء التخزين، وتحديث/rollback. تضاف لاحقاً اختبارات Android/WebView فعلية.
9. تظل Nostr/WebRTC/TURN/Discord/GIF ميزات Online-only؛ لا نوعد بمبارزة عالمية عبر الإنترنت من دون اتصال. يمكن دراسة LAN/self-hosted كميزة منفصلة لاحقاً.

## 7. علاقة هذا الجرد بالخطة الحالية

- أولوية التنفيذ ما زالت: **إغلاق اختبار إصلاح Monster Reborn أولاً**، ثم إكمال جرد الموارد، ثم بناء وضع Offline فعلياً، ثم العودة إلى SELECT_SUM وبقية محرك OCGCore، ثم AI والأداء وAndroid، وتبقى الواجهة/تجديد ساحة المبارزة في المرحلة المتأخرة.
- إصلاح Monster Reborn واختبار Flute المنقول إلى #2: **موجودان في الشيفرة/الاختبارات لكن غير مثبتين بتشغيل على HEAD الحالي**.
- تحققت من الرأس الدقيق `e05398c...` ولم أجد تشغيل CI مرتبطاً به في استعلامي عن push أو pull_request.
- `.github/workflows/quality-gates.yml` موجود في #2، لكن الملف غير موجود على `main` وقت الفحص؛ لذلك لا أعدّ تشغيل #1300 القديم أو أي تشغيل على SHA آخر إثباتاً للتعديلات الحالية. لم أغيّر `main` لتوفير تشغيل قسري.
- تحديث حالة المستودع: حُذفت الفروع الثانوية. لا تُستخدم فروع محذوفة أو نتائج CI الخاصة بها كمراجع تنفيذية؛ يعاد التحقق من كل حاجة على #2.

**الحالة العامة لهذا المستند:** ما ورد في قسمي 2–5 هو نتائج فحص ملفات وشجرة Git. أما الاكتمال الفعلي للتشغيل Offline والترخيص النهائي للأصول والاختبارات على جهاز Android فتبقى **NOT PROVEN / TODO**.


## 8. نتائج الجولة الثانية من فحص المسارات — 18 ديسمبر 2026

- ظهر مسار إضافي لصور الهولوغرام في `src/scenes/DuelScene.ts`: `https://wsrv.nl/?url=https://ygopro.online/assets/holograms/<passcode>.png` عند تفعيل holograms. أُضيف إلى جدول الاعتماديات، ويجب أن يدخل manifest الأصول المحلية مستقبلاً.
- صور الأفاتار والعلم لا تُعرض في اللوبي فقط؛ `DuelScene.ts` يستخدم `avatarCanvasURL` و`flagCanvasURL` ليحمّلها إلى Canvas. يجب تدقيق وتوطين مسار العرض داخل المبارزة أيضاً.
- تأكد وجود أدوات جلب محتوى اختيارية: `scripts/import-card-text.ts` يستخدم مستودع MyCard وYGOProDeck API، و`scripts/import-arabic-card-text.ts` يستخدم Arab Duelists. هذه BUILD_TIME/MAINTENANCE_EXTERNAL وليست مبرراً لطلب تلك الخدمات أثناء Solo.
- `scripts/smoke-card-image.mjs` فحص خارجي محدود لصورة واحدة، وتعليقه يوضح أنه لا ينزّل/يخزن العمل الفني.
- جرى فحص إضافي لـ CSS وواجهات التصفح وملفات UI/scene وWorker. لم يظهر URL خارجي إضافي في مجموعة ملفات المؤثرات/الشادر التي تمت قراءتها؛ لكن هذا لا يحوّل الفحص إلى تغطية شاملة لكل سطر في المستودع.
- لا تغيير إنتاجي ولا اختبار Offline فعلي في هذه الجولة؛ تصنيف الجرد يبقى **FIRST PASS / NOT COMPLETE**.

## 9. CI #1301 and manifest-backed inventory update — 18 December 2026

**Full gate result:** [CI #1301](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638) completed **SUCCESS** on exact HEAD `df1a8e13d0da50ff02546d75084d32c74459e26c`. This closes the Monster Reborn-first gate for the exact code/test changes:

- Unit: **874 passed / 0 failed / 0 skipped**.
- Integration: **194 passed / 0 failed / 3 skipped**.
- Self-check, pinned ProjectIgnis preparation, 100-duel OCGCore fuzz, 100-duel CPU benchmark, production build, browser E2E, Phaser image loader and local Worker/Trystero integration all passed.
- Fuzz: 72,151 submitted/accepted responses, 0 rejected, 0 unanswered, 0 guard surrenders, 0 chain snapshot mismatches, 0 UID identity mismatches and 0 field-state mismatches.
- Explicit Monster Reborn Limited/current + Forbidden/GOAT tests passed; Flute + Lord of D. + Blue-Eyes actual OCGCore tests passed.

The full [manifest and message matrix artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50300320638/artifacts/17228521130) supplies new facts for Phase 1:

| Card/resource coverage | Manifest value |
|---|---:|
| Card records | 3,208 |
| Records with passcode | 3,201 |
| Runtime cards / token records | 3,155 / 37 |
| Exact CDB matches | 3,183 |
| Name-only candidates | 16 |
| Missing/unavailable CDB | 9 |
| Direct Lua scripts | 2,537 |
| No per-card script required: normal monsters / tokens | 610 / 36 |
| Local image matches | **3 only** |
| External image resolver configured | 3,201 |
| Arabic name + text present | 3,190 |
| Arabic passcode gaps / no-passcode entries | 11 / 7 |

All three local face-image matches are Anime God files for Obelisk, Slifer and Ra. Source image references (775) are not local files. External resolver configured does not mean images were fetched, verified or licensed. The 6 OCGCore-observed passcodes missing from manifest, 3 duplicate-code alias groups, 11 Arabic text gaps, 7 Arabic rows without passcode and 9 CDB-missing entries are detailed TODOs; do not invent mappings or bulk redistribute image content until provenance/license is checked.

The generated OCGCore matrix has 94 message types, 21 prompts, 59 update cases, 13 answer branches, 67 test references and 13 review-required messages; it is a static reference baseline, not full runtime proof.

**Security notice:** `npm ci` of the locked app dependencies reported 0 vulnerabilities; the later temporary Playwright/Wrangler tooling install reported 3 high severity findings without advisory IDs. Track a scoped audit of those temporary tools; no force-upgrade was applied.

The Local Offline inventory remains **FIRST PASS / NOT COMPLETE**; CI #1301 does not prove cold-start Offline, external art availability/licensing, public TURN over arbitrary NAT, or Android behavior.


## 10. استرداد معرفة طلبات السحب المغلقة بعد حذف الفروع — 18 ديسمبر 2026

هذا القسم يفرّق بين **المعرفة التي أمكن استردادها من سجلات GitHub** وبين **الكود/الأصول الموجودة فعلياً في #2**. لا تعني حالة Closed أن التغييرات دُمجت.

### حالة refs وطلبات السحب

- فحص قائمة الفروع أعاد فرعين فقط: `main` و`audit/engine-quality-roadmap-20261123`.
- PR #3 وحده من المجموعة المفحوصة يحمل `merged_at` مؤكداً (15 ديسمبر 2026).
- PR #4 و#5 و#6 و#7 و#9 و#10 و#11 و#12 و#13 و#14 و#15 أُغلقت دون `merged_at`؛ لذلك تصنّف **CLOSED_NOT_MERGED**، ولا تُعدّ محتوياتها موجودة في #2 لمجرد إغلاقها.
- PR #2 ما زال Open/Draft/Not merged. لا تغيير على `main` في هذه الجولة.

### ما استُرد من PRs وما ثبت على #2

| PR | المعرفة المستردة من سجل PR | نتيجة فحص #2 الحالي |
|---:|---|---|
| #5 / #7 | أحداث HAND_RES وPLAYER_HINT، عرض RPS والتنبيه للاعب المستهدف، اختبارات Core/Phaser وتعريب | ملفات #2 الحالية تحتوي HAND_RES وPLAYER_HINT وrpsResult/playerHint في `src/ocgcore/duel.ts` و`src/engine/duel.ts` و`src/scenes/DuelScene.ts`. ملف اختبار PR المحدد `tests/integration/ocgcore-player-feedback.test.ts` غير موجود؛ يلزم إثبات تغطية مكافئة لا افتراض نقل اختبار PR. |
| #6 / #7 | رفض مؤشرات SELECT_SUM المكررة والسالبة وغير الصحيحة والخارجة عن النطاق | `src/ocgcore/choices.ts` في #2 يحتوي `validUniqueIndices` و`Number.isInteger` و`selects_must`. ملف الاختبار المحدد في PR #6 غير موجود؛ نتحقق من اختبارات #2 المكافئة ومن صحة Core الفعلية قبل إغلاق التغطية. |
| #9 | هوية مستقلة لكل رسالة ATTACK حتى لا تُدمج نافذتا هجوم مختلفتان للمهاجم/الهدف نفسيهما | لم تُحسم بعد مطابقة هذا الإصلاح تحديداً داخل #2. يُراجع diff وسلوك `Smart` و`shownWindows` قبل تصنيفه موجوداً أو مفقوداً. |
| #10–#12 | PWA/Service Worker، precache للـapp shell وWASM والبيانات، Offline Solo، تخزين الصور التدريجي، texture LRU، Offline Deck Editor واختبارات المتصفح | المكوّنات الأساسية المحددة في هذه الحزمة غير موجودة في #2: `src/app/offline.ts` و`assets/site.webmanifest` و`scripts/generate-offline-precache.mjs` و`tests/browser/offline-solo.e2e.mjs` غير موجودة. توجد في #2 بعض أدوات lifecycle/texture منفصلة، لكنها لا تثبت Offline أو PWA. |
| #13 | تجربة دمج/stack بين feedback وSELECT_SUM وOffline | PR مغلق دون دمج؛ لا يعتمد كمرجع تنفيذ مستقل ولا تُستورد نسخته كاملة. |
| #14 | حزمة صور كاملة: 3,187 ملفاً (3,151 وجهاً افتراضياً + 36 صورة ميدان)، 93,909,673 بايت خام، وManifest يضم المصدر والمسار والحجم وSHA-256؛ سجل PR يقول 0 مفقود و0 فشل تنزيل | **الحزمة غير موجودة في #2**: `assets/card-artwork/manifest.json` وملفات `assets/card-artwork/cards/` و`assets/card-artwork/field/` غير موجودة. نتائج التنزيل تخص PR/commit آخر، وليست دليلاً على أصول محلية في #2. كما أن ترخيص إعادة التوزيع العام لم يثبت؛ لا ننسخ أو ننشر الحزمة قبل مراجعة الحقوق والمصدر. |
| #15 | إعادة هندسة هندسة الساحة والقوائم السياقية والـlandscape والـDeck Builder filters والتعريب واختبارات هندسة العرض | ملفات PR المحددة `src/ui/duelPresentation.ts` و`tests/engine/duelPresentation.test.ts` وتقرير UI الخاص به غير موجودة في #2. لا تُنقل تعديلات `DuelScene` كاملة؛ فهي حساسة وتتداخل مع منطق المحرك والاختيارات. |

### حدود الأدلة المستردة

- PR #12 سجل Warm-cache Offline browser acceptance على 178 مورداً / 30.13 MiB، مع OCGCore/WASM وSolo محدود وDeck Editor offline بعد تجهيز cache. هذا لا يثبت cold first install بلا شبكة، ولا Android/WebView، ولا مبارزة طبيعية كاملة حتى الفوز/الخسارة، ولا بناءً منفصلاً كلياً عن الإنترنت.
- PR #14 سجل نجاح تنزيل الحزمة في run #49976716237 ونجاح Card Regression في #50045230750 على رأس آخر؛ تشغيلات integrity/offline المكررة المذكورة في PR أُلغيت، فلا تُحسب نجاحاً.
- لا تُنقل نتائج CI أو browser من PRs المغلقة إلى #2. كل ميزة نحتاجها تُعاد مراجعتها كـpatch ضيق على #2 ثم تختبر على SHA #2 نفسه.
- استرجاع وصف PR وقائمة ملفاته لا يساوي استرجاع جميع محتويات الفرع المحذوفة أو أصوله الثنائية. قد تبقى commits/diffs قابلة للقراءة عبر PR، لكن لم تُستعد الحزمة إلى #2 ولم تُنشأ فروع بديلة.

### قرار الانتقال

تم استرداد **المعرفة الوصفية الأساسية** من PRs #4–#15 وتصنيفها. لا نحتاج إلى إعادة إنشاء الفروع المحذوفة. لكن توجد أعمال مفيدة غير مدمجة (خصوصاً Offline، حزمة الصور، وUI) يجب تنفيذها لاحقاً من جديد على #2 وفق خارطة المنتج. تبقى المرحلة 1 جرداً أولياً حتى اكتمال scan شامل، ثم المرحلة 2 Offline. هذا التقرير لا يغيّر ترتيب الأولويات ولا يعلن اكتمال أي ميزة.

## 11. مسح مصدر موجه للمسارات الحرجة — 18 ديسمبر 2026

**نطاق هذه الجولة:** فحص مباشر لملفات الإقلاع والشبكة والبطاقات والصوت والملفات الشخصية واللوبي وTURN وWorker وعمليات تجهيز البيانات. هذه عينة موجهة وليست بعد مسحاً آلياً شاملاً لكل ملفات الشجرة.

### اتصالات/اعتمادات مؤكدة من النص الحالي

| المسار | النتيجة المباشرة | التصنيف الأولي |
|---|---|---|
| `index.html` | GTM عبر `googletagmanager.com`؛ خطوط Google Fonts (Tektur/Cairo) | اتصال مبكر عند تحميل الصفحة؛ يحتاج إزالة/توطين/موافقة |
| `src/monitoring.ts` | DSN إلى Sentry ingest | اختياري/مراقبة؛ يجب ألا يعمل تلقائياً في Solo Offline |
| `src/main.ts` + `src/multiplayer/account.ts` | `main.ts` يستدعي `void loadAccount()` عند الإقلاع؛ الدالة تطلب `/api/me` ثم تستخدم `/api/team` و`/api/leaderboard` و`/api/start` و`/api/result` بحسب المسار | اعتماد حساب مبكر يجب فصله عن إقلاع Solo |
| `src/app/music.ts` | تحميل YouTube IFrame API | اختياري؛ يستبدل بموسيقى محلية مرخصة/أصلية أو يعطل Offline |
| `src/ui/animeCard.ts`, `src/ui/fieldMat.ts` | صور عبر `wsrv.nl` مع مصدر YGOPRODeck | Runtime external؛ يحتاج حزمة محلية أو fallback محلي |
| `src/scenes/DuelScene.ts` | Hologram عبر `wsrv.nl` و`ygopro.online` | Runtime external اختياري |
| `src/multiplayer/profile.ts` | Discord CDN وwsrv وFlagsAPI/FlagCDN؛ وطلب `api.country.is` | Online/profile-only؛ إزالة lookup التلقائي من Solo |
| `src/multiplayer/lobby.ts`, `src/multiplayer/relays.ts` | Nostr relay محلي للمشروع وrelays عامة | Online-only |
| `src/multiplayer/turnServers.ts`, `worker/index.js` | `/turn` ثم Cloudflare Realtime TURN API | Online-only |
| `src/multiplayer/ui.ts`, `src/multiplayer/gifs.ts` | KLIPY API وGIPHY media | Online-only/اختياري |
| `worker/accounts.js`, `worker/discord.js` | Discord OAuth/token/user/API | Online-only |
| `scripts/prepare-ocgcore.mjs` | GitHub raw + GitHub clone/fetch لمصادر ProjectIgnis المثبتة عند غياب المجلدات المحلية | Build-time external |
| `scripts/import-card-text.ts` | MyCard Git + YGOProDeck API | Maintenance/build-time external |
| `scripts/import-arabic-card-text.ts` | Arab Duelists | Maintenance external |
| `scripts/smoke-card-image.mjs` | طلب صورة خارجي مفرد للتحقق | Smoke-only؛ لا يثبت تنزيل/تخزين الحزمة |

### نتيجة الإقلاع التي يجب أن تدخل اختبار القبول

ثبت من المصدر أن تحميل `loadAccount()` يحدث مباشرة من `src/main.ts` وليس فقط بعد دخول المستخدم إلى شاشة Lobby. لذلك يجب أن يثبت اختبار Solo Offline أن `/api/me` وبقية account endpoints لا تُطلب إطلاقاً عند بدء التطبيق أو فتح Solo/Deck Editor. لا يكفي تعطيل واجهة اللوبي بعد أن يكون الطلب قد حدث.

### حالة الفحص والاختبارات

- شجرة #2 عند SHA `c184011fb9c312a67ecac1982df98426ef85ed99`: 750 tree entries، و505 ملفاً نصياً ضمن الامتدادات المفحوصة؛ فحص الشجرة غير مبتور.
- هذه الجولة قرأت مجموعة منتقاة من ملفات المصدر الحرجة، ولم تفحص بعد كل 191 مسار source/config candidate ولا كل ملفات CSS/JSON/assets أو جميع مسارات URL الديناميكية.
- لا Service Worker أو PWA أو offline precache موجود في #2؛ فحص المسارات المحددة يؤكد غياب `src/app/offline.ts` و`assets/site.webmanifest` و`scripts/generate-offline-precache.mjs`.
- لم يُعدّل أي runtime code ولم يُشغّل CI لهذه الجولة التوثيقية.
- آخر Actions snapshot: لا توجد Runs في حالة queued/in_progress. آخر full quality runs المعروضة #1304 و#1303 و#1302 كانت SUCCESS على SHA مختلفة وأقدم من رأس التوثيق الحالي؛ لا ننسبها إلى `c184011...`.
- `main` ما زال عند `e7ecd47924abd2d71ef61b1ba823856528bdbc03` وPR #2 ما زال Open/Draft مع `mergeable=false`. لم يُلمس main.

### الخطوة التالية لإغلاق المرحلة 1

1. إكمال مسح كل ملفات source/config الـ191 وربط كل URL/تحميل ديناميكي/Worker/API بمسار استدعاء وميزة المستخدم.
2. فحص CSS وHTML وJSON وملفات الصور/الخطوط/الصوت وmetadata وnpm lockfile، مع كشف أسماء المضيفين المولّدة ديناميكياً.
3. بناء مصفوفة network modes: Boot / Solo / Deck Editor / Lobby / Duel Online / Build / Maintenance.
4. إضافة اختبار Network-denial حقيقي لـBoot + Solo + Deck Editor، مع قائمة اتصالات مسموحة للميزات Online-only.
5. بعد اعتماد الجرد، يبدأ تنفيذ Offline في المرحلة 2؛ لا نعلن الجرد مغلقاً قبل اكتمال هذه البنود.
## 12. مسح شجرة المصدر والإعدادات — 18 ديسمبر 2026

### نطاق المسح والاكتمال

- رأس الشجرة المرجعي: `a22cec5238ec82eb57ad7e7cbb56ee2e47270588`.
- شجرة Git: 751 entry، `truncated=false`.
- تم جلب وفحص **197 ملفاً** من ملفات TypeScript/JavaScript/HTML/CSS/JSON/YAML/TOML ضمن `src/`, `worker/`, `scripts/`, `.github/workflows/` وملفات الجذر المحددة. لم يفشل جلب أي ملف في هذه المجموعة.
- تم فحص **15 ملفاً** إضافياً من SVG/JSON/HTML/XML/TXT داخل `assets/`؛ لم يظهر فيها URL خارجي وظيفي، والنتائج من SVG كانت فقط namespace القياسي `http://www.w3.org/2000/svg`.
- أُدرج `package-lock.json` وإعدادات Wrangler الأربعة في الفحص المنفصل. ملف القفل يحتوي 132 package entries، منها 125 resolved tarball URLs وكلها من `registry.npmjs.org`؛ التثبيت النظيف يحتاج registry أو cache محلياً.
- شجرة `assets/` ما زالت 186 ملفاً / 33,869,041 بايت. الأنواع تشمل 28 ملف صوت محلي، وخطين TTF، وصور UI/portraits/flags، لكن لا تتضمن وجوه البطاقات الكاملة المطلوبة كما أوضح Manifest #1301.

### الاتصالات والتحميلات التي ثبتت

| المجال | المسارات/الخدمات | متى يحدث | التصنيف والقرار المطلوب |
|---|---|---|---|
| Analytics + Fonts | `index.html` → Google Tag Manager (`googletagmanager.com`) وGoogle Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) | عند تحميل الصفحة | `BOOT_EXTERNAL`; إزالة/تعطيل GTM في Solo، وتوطين Tektur/Cairo مع مراجعة الترخيص والأوزان. روابط OpenGraph في نفس الملف metadata وليست وحدها إثبات طلب runtime. |
| Error reporting | `src/main.ts` يستدعي `initMonitoring()`؛ `src/monitoring.ts` يهيئ Sentry في production باستخدام DSN إلى `ingest.us.sentry.io` | إقلاع production / عند الأحداث | `OPTIONAL_EXTERNAL`; فصل consent/setting وOffline switch ومنع نقل بيانات Solo غير الضرورية. |
| Account bootstrap | `src/main.ts` يستدعي `void loadAccount()` دون انتظار دخول Lobby؛ `src/multiplayer/account.ts` يطلب `/api/me` | عند كل إقلاع | `BOOT_SAME_ORIGIN_ONLINE`; هذه فجوة P0: لا ينبغي أن يعتمد Solo/Deck Editor على API الحساب، ويجب إثبات صفر طلبات account في الوضع المحلي. |
| Card artwork | `src/ui/cardLoader.ts` + `src/ui/animeCard.ts`; `CARD_BASE` الافتراضي `wsrv.nl` فوق `images.ygoprodeck.com`; يدعم `VITE_CARD_IMAGE_BASE` | عند عرض وجه البطاقة في Deck Editor/Duel | `RUNTIME_EXTERNAL`; توطين كل صورة/Passcode مطلوب أو fallback محلي واضح، دون external fallback خفي. |
| Anime art + Field Mat | `src/ui/animeCard.ts`, `src/ui/fieldMat.ts`; صور `cards_cropped` من نفس resolver | عند عرض Anime card أو Field Spell | `RUNTIME_EXTERNAL`; يحتاج manifest محلياً شاملاً وتغطية/حقوق. أطر Anime وبعض الرموز والخطوط محلية. |
| Holograms | `src/scenes/DuelScene.ts` → `wsrv.nl` → `ygopro.online/assets/holograms/<passcode>.png` | عند تفعيل holograms وعرض وحش | `OPTIONAL_EXTERNAL`; local pack أو بديل/تعطيل محلي. |
| Audio | `src/app/music.ts` → YouTube IFrame API | عند تفعيل موسيقى YouTube | `OPTIONAL_EXTERNAL`; استبدال بموسيقى أصلية/مرخصة محلية أو إيقافها Offline. لا ننزل موسيقى محمية بلا ترخيص. |
| Player images / flags | `src/multiplayer/profile.ts`, `src/app/screens/lobby.ts`, `src/multiplayer/ui.ts`, `src/scenes/DuelScene.ts`; Discord CDN و`ygopro.online` و`wsrv.nl` وFlagsAPI/FlagCDN | Lobby/online player panels/duel avatar | `ONLINE_ONLY` في سياق الحسابات؛ وفر avatar/flag افتراضيين محليين في Solo حتى لا يحمل العرض المحلي صوراً بعيدة. |
| Geo lookup | `src/multiplayer/profile.ts` → `api.country.is` | عند إعداد/عرض ملف اللاعب حسب مسار Lobby | `OPTIONAL_EXTERNAL`; اختيار يدوي أو عدم عرض علم، دون IP lookup في Solo. |
| Lobby signaling | `src/multiplayer/relays.ts`, `src/multiplayer/lobby.ts`, `worker/relay.js`; `wss://duelorigins.online/relay` والـpublic Nostr relays | عند دخول Multiplayer/Lobby | `ONLINE_ONLY`; لا تفتح WebSocket في Solo/Deck Editor. |
| WebRTC/TURN | `src/multiplayer/turnServers.ts` → `/turn`; `worker/index.js` → Cloudflare Realtime TURN API | عند إنشاء/الانضمام لمباراة Online | `ONLINE_ONLY`; اعزل فشل TURN عن Solo. |
| Accounts / social / chat | `worker/accounts.js`, `worker/discord.js`, `src/multiplayer/ui.ts`, `src/multiplayer/gifs.ts`; Discord OAuth/API، KLIPY، GIPHY | تسجيل الدخول، إحصاءات، دردشة/GIF | `ONLINE_ONLY/OPTIONAL_EXTERNAL`; لا تشغلها في الوضع المحلي، ومراجعة مفاتيح SDK الظاهرة بالعميل. |
| OCGCore runtime data | `src/ocgcore/runtime.ts` يستورد WASM من الحزمة ويطلب `ocgcore/duel.json.gz` من نفس أصل التطبيق؛ يستخدم HEAD retry للـWASM عند فشل التحميل | عند أول تهيئة للمبارزة | `SAME_ORIGIN_BUT_NOT_OFFLINE_READY`; يلزم حزم/Cache integrity وتخزين محلي للـWASM وduel data، لا مجرد same-origin URL. |
| Card text | `src/i18n/cards.ts` يحمّل `/i18n/cards/<locale>.json` من أصل التطبيق | عند الإقلاع حسب اللغة | `SAME_ORIGIN_LOCAL_CANDIDATE`; يجب التأكد من تضمينه وتخزينه مسبقاً واختبار غياب الشبكة. |
| Build / maintenance | `scripts/prepare-ocgcore.mjs` → ProjectIgnis Git/raw GitHub؛ `scripts/import-card-text.ts` → MyCard + YGOProDeck API؛ `scripts/import-arabic-card-text.ts` → Arab Duelists؛ `scripts/smoke-card-image.mjs` → YGOProDeck image | تجهيز/تحديث/Smoke لا تشغيل Solo | `BUILD_TIME_EXTERNAL/MAINTENANCE_EXTERNAL`; يجب دعم مدخلات محلية ذات revisions/hashes/LICENSE، وعدم جعل أدوات الصيانة تعمل في build العادي دون طلب. |
| Package installation | `package-lock.json` → npm registry for 125 locked tarballs | `npm ci` / CI/build provisioning | `BUILD_TIME_EXTERNAL`; توفير npm cache/registry أو archive معتمد لإثبات build disconnected. |

### نقاط مهمة كشفها المسح

1. `loadAccount()` يُستدعى مباشرة في `src/main.ts` قبل توجيه المستخدم إلى Title/Deck Editor/Lobby؛ لذلك لا يكفي إخفاء اللوبي. يجب نقل استدعاء الحساب إلى سياق Online/Lobby، أو وضع حد شبكي صريح لا يطلب `/api/me` في الوضع المحلي.
2. `loadRuntime()` يجلب `ocgcore/duel.json.gz` عند تهيئة المحرك، حتى مع كون الملف من نفس origin؛ لا يوجد Service Worker/manifest/precache في الشجرة، وبالتالي لا يوجد إثبات أن الملف يفتح بلا اتصال بعد إغلاق التبويب أو على تثبيت بارد.
3. تحميل صور البطاقات قائم على `new Image()` و`CARD_BASE`، والتحميل عند الطلب مع LRU يحد الذاكرة فقط؛ لا ينشئ ملف صورة محلياً ولا Cache Storage دائماً. لا توجد حزمة `assets/card-artwork` في #2.
4. YouTube API لا تساوي موسيقى محلية؛ الصورة الافتراضية/الخط/الصوت والمؤثرات التي لا تتطلب الشبكة يجب أن تبقى منفصلة عن خدمات الوسائط البعيدة.
5. Workflows التي تتصل بـ`duelorigins.online/turn` أو Nostr relays هي اختبارات CI/Hosted connectivity، وليست بحد ذاتها طلبات Boot داخل تطبيق اللاعب. فصلناها عن Runtime في التصنيف.
6. روابط `http://www.w3.org/2000/svg` في ملفات SVG هي namespaces وليست endpoints تحميل. وروابط OpenGraph داخل `index.html` ليست دليلاً وحدها على أن التطبيق يطلب تلك الموارد وقت التشغيل.

### ما لم يُغلق بعد

- هذا المسح أكمل قراءة ملفات المصدر/الإعدادات المحددة والـasset metadata النصية، لكنه لا يثبت كل المسارات الديناميكية التي تنتجها مكتبات npm أو المتصفح ولا طلبات التطبيق الفعلية في جلسة تشغيل.
- لا يوجد اختبار Network-denial / request recorder على Boot + Solo + Deck Editor في هذه الجولة.
- لم نختبر cold-start، أو warm offline بعد إغلاق/فتح المتصفح، أو Android/WebView، أو انقطاع التنزيل، أو امتلاء التخزين.
- حقوق إعادة توزيع صور البطاقات والميادين والـAnime/holograms لم تُحسم؛ أرقام pack الـ3,187 من PR محذوف لا تعني وجودها أو الترخيص بها في #2.

### مخرج المرحلة 1 التالي

1. بناء مصفوفة Network Modes ذات حالات Boot / Title / Deck Editor / Solo Duel / Lobby / Online Duel / Chat / Build / Maintenance.
2. إضافة تسجيل Requests/URLs/initiators في Chromium harness ومنع الشبكة فعلياً في Boot + Solo + Deck Editor مع allowlist واضحة، ثم إصلاح أي اتصال غير مصرح به.
3. فصل `loadAccount()` وSentry/GTM/Fonts عن التشغيل المحلي قبل إغلاق الجرد.
4. تدقيق حقوق/مصادر assets والـnpm/OCGCore inputs وإنتاج Asset/Dependency Manifest موحد.
5. بعد اجتياز هذا المخرج فقط نعلن المرحلة 1 مكتملة ونبدأ تنفيذ Offline/Local-first في المرحلة 2.
## 13. مصفوفة أوضاع الشبكة ومعايير القبول — 18 ديسمبر 2026

### مصفوفة الوضع الحالي مقابل الوضع المطلوب

| الوضع | ما يفعله #2 حالياً | ما يجب أن يُسمح به بعد الإصلاح |
|---|---|---|
| Boot | HTML/JS/CSS من نفس الأصل، GTM وGoogle Fonts خارجيان، Sentry مهيأ في production، `/api/me` كان يبدأ من `main.ts` (أُزيل في التغيير الجاري) | ملفات التطبيق المحلية فقط؛ لا Analytics ولا Fonts CDN ولا Account API ولا lookup خارجي. |
| Title | يستدعي `loadCardTexts()` من نفس الأصل، ويبدأ تسخين OCGCore بعد 800ms؛ صور بطاقات واجهة Title تأتي عبر `cardHtml()` و`CARD_BASE` الخارجي؛ زر الموسيقى اختياري ويبدأ بعد تفاعل المستخدم | نصوص/محرك/صور من الحزمة المحلية؛ الموسيقى المحلية المرخصة أو متوقفة. |
| Deck Editor | `cardHtml()` / `cardSrc()` تعرض صور الوجوه من `CARD_BASE`، و`loading=lazy` يؤخر الطلب ولا يلغيه | لا طلب صور خارجي؛ local asset أو fallback محلي لكل passcode. |
| Solo Duel | OCGCore WASM من Vite bundle و`duel.json.gz` من نفس الأصل؛ صور البطاقات عبر `loadCard()`، Field Mat عبر `loadFieldArt()`، وHolograms خارجية عند تفعيلها؛ SFX محلي | محرك وبيانات وصور وField Mat وهولوغرام محلية؛ لا API حساب/Discord/Nostr/Trystero/TURN. |
| Multiplayer Lobby | حساب/leaderboard/team، country lookup، صور Discord/ygopro.online/flags، وNostr relay sockets | مسموح فقط بعد دخول ميزة Online؛ لا يحمّل أي من هذه المسارات في Solo/Deck Editor. |
| Online Duel | Trystero signaling عبر game/public relays، WebRTC، `/turn` وCloudflare TURN، و`/api/start` و`/api/result` لإحصاءات المبارزة عند انطباقها | تبقى Online-only بوضوح ولا تُخلط مع قبول Solo Offline. |
| Lobby Chat / GIF | KLIPY search/trending وGIPHY/KLIPY image media؛ avatars/flags | Online-only/optional مع إظهار fallback إذا تعذر الاتصال. |
| Build / provisioning | npm registry (125 tarballs في lockfile)، ProjectIgnis Git/raw GitHub عند عدم توفير المدخلات المحلية | مسار build منفصل يعمل من npm cache + ProjectIgnis snapshots محلية مثبتة بالrevision/hash/license. |
| Maintenance / import | MyCard، YGOProDeck API، Arab Duelists، smoke card image | أدوات يدوية منفصلة لا تعمل وقت تشغيل اللعبة ولا ضمن build Offline الاعتيادي. |

### متطلبات الاختبار لإغلاق المرحلة 1

**A. Request recorder baseline**
- تسجيل كل Playwright `request` و`requestfailed` منذ `page.goto` حتى إتمام Title وDeckEditor وSolo، مع URL/method/resourceType/initiator/route ووقت الطلب.
- تصنيف كل طلب إلى same-origin app asset، account API، telemetry/analytics، external art/font/audio, Multiplayer signaling/TURN, أو build/test only.
- التقاط الطلبات الديناميكية التي لا تظهر كـliteral URL في التطبيق، ومنها تحميلات مكتبات Nostr/Trystero.

**B. منع الشبكة لمسارات Local**
- Playwright context يسمح بأصل التطبيق فقط، ويحجب third-party origins و`/api/*` و`/auth/*` و`/turn` وWebSocket/WebRTC في حالات Boot/Title/DeckEditor/Solo.
- يجب أن يقلع التطبيق ويفتح Title/DeckEditor ويبدأ Solo وتعمل صور محلية/بدائلها دون أخطاء Console أو failed first-party resources.
- لا تعتبر صوراً lazy لم يطلبها المتصفح تغطية؛ يجب إجبار العرض/التمرير إلى عينات ومجموعات البطاقات وإثبات أن مسارات الصور لا تنشئ طلبات خارجية.

**C. اختبار Offline حقيقي لاحقاً في المرحلة 2**
- بعد provisioning للـapp shell والـWASM والبيانات واللغة والأصول، إغلاق المتصفح وإعادة فتحه في وضع Offline؛ لا يُستخدم نفس التبويب المفتوح كبديل عن cold-start.
- فصل warm-cache acceptance عن cold first install؛ الأول PWA بعد زيارة/تجهيز متصل، والثاني يحتاج حزمة Android/ملفات محلية مسبقاً.

### إصلاح P0 بدأ — فصل حساب Online عن الإقلاع

- في commit `4e9691c...` حُذف استدعاء `loadAccount()` من `src/main.ts`؛ بقي `loadAccount()` في `src/app/screens/lobby.ts` ضمن سياق Multiplayer.
- في commit `401571e...` أضيف تسجيل لطلبات نفس الأصل ذات المسارات `/api/*` و`/auth/*` إلى `scripts/test-app-routes-browser.mjs`، مع assertions بعد Boot/Title وDeck Editor وبداية Solo وبعد مبارزتين محليتين.
- CI #1307 (run `50354154768`) queued على SHA `401571eb8f7c9ade0c49f0f3c790e548b896e3b7` عند إنشاء هذا القسم. الحالة **IMPLEMENTED / VALIDATION_PENDING**؛ لا نعلن أن الاختبار مرّ قبل انتهاء التشغيل وفحص التقرير.
- هذا الإصلاح يعالج `/api/me` التلقائي فقط؛ لا يزيل GTM أو Google Fonts أو Sentry أو صور البطاقات البعيدة. تلك تبقى بنوداً منفصلة في Network Modes.

### قرار المرحلة

تم إنجاز **الجرد النصي للمصدر والإعدادات المحددة** وتصنيف مصادر الاتصالات الرئيسية. لكن المرحلة 1 لم تُغلق: يلزم نجاح Request Recorder + Network-denial browser acceptance على المسارات المحلية، ومعالجة النتائج، وإكمال مراجعة provenance/license. المرحلة 2 Offline لا تُعلن منجزة قبل cold/warm tests وحزم الموارد.
## 14. استرداد حزمة صور PR #14 بعد حذف الفرع — 18 ديسمبر 2026

### ما أمكن استرداده

- PR #14 ما زال يحتفظ برأسه التاريخي `32005df159cfff95d529c062562d617ff78e2f09` رغم حذف ref الفرع. تمت قراءة `assets/card-artwork/manifest.json` مباشرة من ذلك الـSHA؛ blob SHA هو `c6bf95e770e560c85cc25fd19e7047f173cd83ce`.
- وجدنا GitHub Actions artifact الأصلي من run `49976716237`: artifact ID `17082274971`، الاسم `card-artwork-pack-0737f67ffb5f48e71529a5ffb29eee334c7c6e04`، الحجم `189,160,809` bytes، الحالة وقت الفحص `expired=false`، وتاريخ الانتهاء `2027-01-16T05:19:36Z`.
- تم تنزيل الأثر إلى مساحة الفحص المؤقتة فقط، والتحقق من SHA-256 الخارجي: `a402ce3f316bd173b652ec039e0907553ea020fd42f27edd4b7b24a4baac1086`، وهو مطابق لبصمة GitHub artifact.
- ملخص الأثر وManifest: `3,187/3,187` ملفات متحققة، `0` missing، `0` failed requests، و`93,909,673` bytes صور خام. الفئات: `3,151` صورة وجوه بطاقات افتراضية و`36` صورة ميدان. جميع روابط المصدر في Manifest تمر عبر `wsrv.nl` وتعيد توجيهها إلى `images.ygoprodeck.com/images/cards/`.
- يعني ذلك أن حزمة #14 ليست مفقودة نهائياً من تاريخ GitHub: يمكن قراءة tree/manifest وتنزيل artifact ما دام لم تنتهِ صلاحيته. لكن هذا لا يجعل الملفات موجودة في #2 ولا يعيد إنشاء فرع محذوف.

### حدود المصدر والحقوق

- لم نجد في PR #14 tree ملف ترخيص مستقل يمنح حق إعادة توزيع صور البطاقات؛ README يصف صور البطاقة على أنها من YGOPRODeck عبر wsrv.nl، وManifest يحفظ مصدر الصورة والبصمة والحجم والمسار.
- دليل YGOPRODeck يطلب تنزيل الصور وتخزينها بدلاً من hotlinking المتكرر لتقليل طلبات API/الصور؛ لكنه لا يمنح في نص الدليل ترخيصاً واضحاً لإعادة نشر حقوق صور Konami في مستودع عام. كما أن إشعار حقوق الموقع ينسب صور البطاقات والعناصر الرسومية إلى 4K Media/Konami. لذلك لا نستنتج من تعليمات التخزين وحدها حق إعادة التوزيع.
- للتوثيق القانوني/المصدر: راجع دليل API الرسمي وسجل ملاحظة حقوق الصور في صفحات YGOPRODeck؛ لا تعتبر PR #14 موافقة قانونية ولا تنشر الحزمة في #2 قبل حسم هذه النقطة.

### قرار التنفيذ

- **RECOVERED_FOR_REVIEW / NOT_IMPORTED**: الحزمة متاحة للتحليل والتحقق من التغطية والـhashes وتصميم التنزيل/التخزين، لكنها لم تُنسخ إلى #2 ولم تُضاف إلى Git history الحالي.
- لا نحتاج إلى إعادة إنشاء branch. عند بدء مرحلة الصور، نعيد جرد Passcodes وTokens وAlternate Art والـAnime/Field assets في #2، ونطابق Manifest #14 بوصفه مرجعاً تاريخياً فقط.
- قبل أي commit عام لملفات الصور: نحتاج إما إذناً مكتوباً يجيز إعادة التوزيع، أو مصدراً بترخيص واضح يسمح بالتضمين والتوزيع، أو قراراً منفصلاً بتخزينها محلياً للمستخدم/التثبيت دون نشرها داخل المستودع العام.
- ملف ZIP المؤقت الذي نُزّل في هذه الجولة ليس جزءاً من المستودع ولا يُعدّ نسخة نشر أو اعتماداً نهائياً. لم يحدث أي تغيير في main.
## 15. إثبات فصل حساب Online عن المسارات المحلية — CI #1308

**الحالة: PASS ضمن النطاق المختبر.**

- التغيير المختبر: `src/main.ts` لا يستورد ولا يستدعي `loadAccount()` عند Boot؛ بقي تحميل الحساب داخل شاشة Multiplayer فقط.
- اختبار المتصفح في `scripts/test-app-routes-browser.mjs` سجّل طلبات الحساب في الوضع المحلي بشكل منفصل عن طلبات Multiplayer.
- CI #1308 — run `50354909464`, exact tested code/test SHA `ea39170ce909ca9da512c7d2841359822d8b636a` — completed **SUCCESS**.
- تقرير المتصفح على نفس الرأس أظهر `accountRequests: []` و`pageErrors: []` بعد Boot/Title وDeck Editor ومباراتين Solo محليتين. هذا يثبت عدم صدور `/api/*` أو `/auth/*` من هذه المسارات في السيناريو المختبر.
- في وضع Multiplayer سجّل العداد المنفصل طلبين متوقعين فقط: `GET /api/leaderboard` و`GET /api/me`. لم تُعطّل وظائف الحساب في اللوبي؛ فُصلت عن التشغيل المحلي كما هو مطلوب.
- اجتازت البوابة أيضاً Unit 874/874، OCGCore/Duel 194 PASS / 0 FAIL / 3 SKIP، Fuzz 100/100 و0 rejected/0 unanswered مع 0 chain/UID/field mismatches، CPU 100 مبارزة/50 mirrored pairs، Production build، Phaser Deck-top، DeckEditor desktop/mobile + IO، app routes، card-image loader، local Worker/Relay/Trystero/PrivateRoom/Lockstep، Manifest وOCGCore Message Matrix.
- CI #1307 السابق فشل بسبب أن عداد الاختبار ظل يجمع طلبَي Multiplayer ثم حسبهما خطأً على Deck Editor. لم تكن هناك page errors، وتم إصلاح نطاق القياس في #1308؛ لا نصنف #1307 كفشل إنتاجي.
- بعد رأس CI #1308، المقارنة إلى docs HEAD الحالي تُظهر تغييرات توثيقية فقط؛ لا runtime source أو tests أو workflows تغيرت بعد SHA المختبر. لذلك يبقى هذا الإثبات منطبقاً على التطبيق الحالي في #2.

### ما لا يغلقه هذا الإصلاح

- هذا لا يوقف GTM أو Google Fonts أو Sentry في وضع Offline.
- لا يوطن صور البطاقات/Anime/Field Mat/Hologram، ولا يحل YouTube أو صور الأفاتارات والأعلام أو geo lookup.
- لا يثبت cold-start أو warm-cache Offline، ولا يمنع كل third-party requests التي قد تصدرها مكتبات أو موارد أخرى.
- لذلك تظل المرحلة 1 **IN_PROGRESS** حتى ينجح اختبار شامل يسجل جميع طلبات الشبكة ويمنع الاتصالات الخارجية في Boot/Title/Deck Editor/Solo، ثم يبدأ تنفيذ Offline في المرحلة 2.
## 16. مسجل الشبكة الشامل في اختبار المتصفح — CI #1309

- تم توسيع `scripts/test-app-routes-browser.mjs` إلى مسجل طلبات لا يكتفي بـ`/api` و`/auth`: يسجل URL، method، resource type، frame URL وmode (`local` أو `multiplayer`) لكل طلب خارجي.
- يسجل كذلك WebSocket URLs التي تفتح أثناء السيناريو، وطلبات same-origin service endpoints (`/turn` و`/relay`) بصورة مستقلة.
- يبقى `accountRequests` خاصاً بـBoot/Title/DeckEditor/Solo، بينما طلبات Multiplayer في `multiplayerApiRequests`؛ وهكذا لا تختلط الخدمات المسموحة online مع القياس المحلي.
- هذه الجولة **Observational only**: تسجل الطلبات ولا تحجبها بعد. نستخدمها لبناء قائمة allowlist/denylist حقيقية قبل إضافة network denial. لا نحذف الاعتماد من التقرير لمجرد أنه اختياري.
- CI #1309 run `50356484543` على exact test SHA `d13aca263539cab983ace570fad9bb6bbfdd2964` بدأ تلقائياً وقت هذا التحديث. الحالة `VALIDATION_PENDING`؛ ننتظر تقرير app-routes للحصول على المضيفين والموارد الفعلية.
- الهدف التالي بعد قراءة تقرير #1309: تصنيف كل طلب إلى Boot/Title/Solo/DeckEditor/Multiplayer، ثم معالجة اتصالات الإقلاع والموارد اللازمة محلياً، ثم اختبار حجب خارجي فعلي.
## 17. نتائج مسجل الشبكة الفعلي — CI #1309 (18 ديسمبر 2026)

**CI #1309 — run `50356484543` — SUCCESS** على exact code/test SHA `d13aca263539cab983ace570fad9bb6bbfdd2964`. تقرير Chromium في سجل job `155347206577` يتضمن قائمة الطلبات الفعلية.

### العدد والتصنيف

| النوع | العدد | ملاحظات |
|---|---:|---|
| جميع الطلبات cross-origin | **208** | جُمعت خلال سيناريوهات App Routes/Title/Deck Editor/Solo/Multiplayer |
| أثناء الوضع المحلي (mode=local) | **199** | Boot/Title/Deck Editor/Solo ضمن مجموعة الاختبار، لا تفصيل زمني مستقل لكل شاشة في هذا الإصدار من المسجل |
| أثناء Multiplayer | **9** | طلبات خارجية داخل سياق اللوبي Online |
| صور | **197** | 189 محلية mode=local + 8 Multiplayer، جميعها عبر wsrv.nl |
| Scripts | **2** | GTM script مرتين عبر سياقات المتصفح/التنقل |
| Stylesheets | **2** | Google Fonts CSS مرتين |
| Fetch | **4** | 3 Google Analytics collect في local + 1 `api.country.is` في Multiplayer |
| Fonts | **3** | `fonts.gstatic.com`: ملفات Tektur/Cairo |

### المضيفون الفعليون

| المضيف | الطلبات | الوضع | التصنيف |
|---|---:|---|---|
| `wsrv.nl` | **197** | 189 local / 8 Multiplayer | صور البطاقات في شاشات اللعبة المحلية، وصور خارجية للاعبين/الأعلام في Multiplayer |
| `www.googletagmanager.com` | **2** | local | Analytics/Tag loader عند فتح التطبيق |
| `www.google-analytics.com` | **3** | local | POST telemetry (page_view/scroll events) حتى في المسارات المحلية |
| `fonts.googleapis.com` | **2** | local | تحميل CSS لخطّي Tektur وCairo |
| `fonts.gstatic.com` | **3** | local | تنزيل ملفات الخطوط فعلياً |
| `api.country.is` | **1** | Multiplayer | تحديد البلد عبر IP عند الدخول إلى اللوبي |

### ما تعنيه الأرقام بدقة

- 189 طلب صورة من `wsrv.nl` انطلقت في سيناريوهات الوضع المحلي؛ المسجل الحالي يصنف المجموعة كلها `local` ولا يفصل كل طلب زمنياً إلى Title أو Deck Editor أو Solo. لذلك لا ننسب العدد إلى شاشة واحدة. مصدرها الظاهر في URL هو `images.ygoprodeck.com/images/cards/<passcode>.jpg`.
- 189 image requests المحلية تضمنت **165 passcodes فريدة و32 طلباً مكرراً فوق العدد الفريد**. هذا قياس جلسة اختبار/تحميل متعدد الشاشات؛ لا يثبت تكراراً دائماً على كل جلسة لاعب أو عدد الأصول في الكتالوج.
- 8 صور إضافية طلبها سياق Multiplayer عبر wsrv.nl؛ لا ندخلها في مجموعة صور Solo المحلية.
- طلبات Google الثلاثة لـAnalytics فعلية وليست مجرد URL داخل HTML: أرسل المتصفح POST collect حتى في المسارات المحلية. إذن GTM/GA ليس مجرد عنصر غير نشط، بل يجمع page_view/scroll في هذا السيناريو.
- لم يظهر `ingest.us.sentry.io` في سجل الطلبات هذا؛ لا يعني ذلك حذف Sentry أو إثبات أنه لا يعمل في جلسات/أحداث أخرى. الكود ما زال يحتوي تهيئة Sentry في production ويحتاج اختبار event-trigger منفصل.
- لم يظهر YouTube في هذه الجولة لأن اختبار الموسيقى يضع stub موثقاً؛ هذه الجولة لا تثبت غياب الاتصال في جلسة لاعب حقيقية عند تشغيل YouTube music.
- WebSocket المسجل مرتين هو `ws://127.0.0.1:4180/?token=...` (Vite HMR المحلي للاختبار)، وليس اتصال Nostr/Multiplayer خارجي. `sameOriginServiceRequests` كان فارغاً في هذا التقرير؛ لم يطلب `/turn` أو `/relay` من نفس الأصل خلال هذا السيناريو.
- تقرير المسارات أيضاً أكد `accountRequests: []` و`pageErrors: []`. منفصل عنه سجّل Multiplayer API داخلياً `GET /api/leaderboard` و`GET /api/me`؛ هما same-origin endpoints وليسا ضمن الـ208 cross-origin.

### الترتيب العملي المستخلص

1. **P0 — إزالة Analytics من Boot/local:** GTM/GA يرسل telemetry في لعبة Solo؛ إذا لم تكن هناك حاجة تحليلية معتمدة، تزال الشيفرة من التطبيق بدلاً من الاكتفاء بمحاولة تعطيلها أثناء Offline.
2. **P0 — توطين Tektur/Cairo:** تنزيل/إضافة ملفات الخطوط ذات الترخيص المسموح محلياً، ثم حذف @import/Google Fonts ومنع طلبها.
3. **P1 — صور البطاقات:** اختيار توزيع مرخّص/مصرّح به، ثم توفير manifest محلي وربط `cardHtml`, `cardSrc`, `cardLoader`, Anime وField Mat دون fallback خارجي خفي. لا ننسخ PR #14 العامة قبل حقوق إعادة التوزيع.
4. **P1 — Online-only profile:** نقل تحديد IP البلد وطلبات صور اللاعب/الأعلام إلى ميزات Online فقط، مع avatar/flag محليين كـfallback.
5. **P2 — Request scope refinement:** ترقية المسجل من `local` العام إلى مراحل `boot`, `title`, `deck-editor`, `solo`, `multiplayer` حتى لا تختلط طلبات الشاشات، ثم تفعيل network-denial تدريجياً.

### حالة المرحلة 1 بعد CI #1309

أصبح لدينا جرد نصي ومجموعة طلبات فعلية مثبتة. هذا **لا يغلق المرحلة 1** لأننا لم نحجب الشبكة فعلياً بعد، ولا اختبرنا cold/warm Offline، ولا أطلقنا سيناريوهات الصوت والهولوغرامات وSentry التي لم تحدث في هذه الجولة. الحالة تبقى `IN_PROGRESS`.
## 18. توطين الخطوط وإزالة Analytics من الإقلاع — CI #1319 قيد التحقق

### تغييرات #2 الحالية

- أزيل تحميل Google Tag Manager وكتلة `dataLayer/gtag` من `index.html`. لم يكن هناك استدعاء مطلوب من منطق المبارزة لهذه العلامة، وCI #1309 أثبت أنها كانت تطلق فعلياً Google Analytics page_view/scroll أثناء استخدام المسارات المحلية.
- أزيلت روابط `preconnect` وstylesheet إلى Google Fonts من `index.html`.
- أضيفت خطوط variable الأصلية إلى `public/fonts/`: `tektur-variable.ttf` و`cairo-variable.ttf`، مع ملف `OFL-Tektur.txt` و`OFL-Cairo.txt`.
- Tektur: من `google/fonts` tree revision `f8656d9819bfc7754f09a597410c58825a5efcfc`, source blob `d1cf18b3a394808ee2a122ab0794499d8e7743bf`, حجم 163,160 bytes، نطاق الوزن 400–900.
- Cairo: من revision نفسه، source blob `25641b1c828857698457bcd9f5a102616b4e8033`, حجم 599,548 bytes، نطاق الوزن 200–1000.
- ملفات الرخصة محفوظة بجانب الأصول: Tektur OFL blob `3509ad01d1d0e39d386d35a774093162363f0cae` (4,385 bytes)، Cairo OFL blob `f6e87d489b3f459dde4e0f457fdd63e1f39bfe67` (4,473 bytes). كلا الخطين تحت SIL Open Font License 1.1؛ الترخيص يسمح بتضمين وتوزيع الخطوط مع البرمجيات عند إرفاق إشعار الحقوق والرخصة، مع عدم بيع الخط منفرداً.
- أضيفت `@font-face` محلية في `src/app/app.css`; كما صُحّحت تعليقات Phaser في `src/ui/theme.ts` لتوضح أن Tektur/Cairo محليان.
- اختبار `scripts/test-app-routes-browser.mjs` يتحقق من تحميل الخطين فعلياً (Latin + Arabic)، ومن غياب أي طلب إلى Google Tag Manager/Analytics/Google Fonts.

### حالة التحقق

- CI #1319، run `50359126297`, exact code/test HEAD `4f7a8cd388093fa0ba4ab65894b555347cd79b6a`, كان `IN_PROGRESS` وقت تحديث هذا القسم؛ Project Control وsource-scope jobs اجتازا. لا تسجل إزالة Analytics/توطين الخطوط PASS حتى ينتهي البناء واختبار Browser.
- التغيير لا يحذف خدمة Sentry؛ لم يثبت بعد هل يلزم جعل تقارير أخطاء Solo اختيارية/موافقة فقط. ولا يعالج بعد صور `wsrv.nl` أو YouTube أو الصور الشخصية/الأعلام.

### الخطوة التالية

إذا اجتاز CI #1319، تكون أول مجموعتين مثبتتين من الاتصالات المحلية قد أزيلتا: Analytics + Google Fonts. ثم نبدأ صور البطاقات بقرار ترخيص واضح: pack PR #14 مسترد للمراجعة فقط وليس إذناً لإعادة التوزيع. بالتوازي، نصعد Request recorder من `local` إلى Boot/Title/DeckEditor/Solo حتى نعرف مصدر كل طلب صورة ونختبر حظره/استبداله بدقة.
## 19. تصحيح مسار الخطوط بعد فشل Chromium — CI #1319/#1320

- فشل CI #1319 ثم #1320 في assertion تحميل الخطوط، بينما بقية مسارات التطبيق نجحت. تقرير Chromium أثبت أن `/fonts/tektur-variable.ttf` و`/fonts/cairo-variable.ttf` أعادا `200 text/html` بحجم 2,489 bytes (صفحة SPA fallback)، لا ملفات TTF؛ لذلك `document.fonts.load` رمى `NetworkError`. لم تكن المشكلة في الخطين أو في محرك المبارزة.
- السبب الجذري: `vite.config.ts` يحدد `publicDir: 'assets'`، وليس `public`. كانت الخطوط محفوظة في `public/fonts/` ولذلك لم ينسخها Vite إلى مخرجات التطبيق.
- الإصلاح في commit `261dc52e1016643a6eb48ae009e9c915da48a2a0`: نقل ملفات TTF وملفات OFL إلى `assets/fonts/` (المجلد العام الفعلي في هذا المشروع)، مع حذف النسخ الخاطئة من `public/fonts/`. بقيت روابط CSS `/fonts/...` صحيحة لأن Vite يخدم `assets/` على جذر الموقع.
- CI #1321 run `50369461156` بدأ على SHA `261dc52e1016643a6eb48ae009e9c915da48a2a0` للتحقق من استجابة الملفات كـ`font/ttf` وتحميل الخطين؛ الحالة `QUEUED` عند كتابة هذا السجل. لا تسجل PASS قبل اكتماله.
## 20. جرد الأصول المرئية المحلية ومسار صور البطاقات — 18 ديسمبر

### الأصول الموجودة فعلياً في شجرة #2

جرد Git recursive tree على #2 بعد نقل الخطوط (لا يشمل الصور التي تُحمّل أثناء التشغيل):

| المجموعة | الملفات | الحجم الإجمالي |
|---|---:|---:|
| `assets/cards/anime/` | 20 | ضمن مجموعة cards أدناه |
| `assets/cards/` إجمالاً | 20 | 1,036,141 bytes |
| `assets/portraits/` | 79 | 6,162,863 bytes |
| `assets/flags/` | 18 | 113,234 bytes |
| `assets/ui/` | 18 | 5,165,978 bytes |
| `assets/zone-icons/` | 4 | 875,013 bytes |
| `assets/gods/` | 3 | 830,034 bytes |
| أيقونات/صور عامة (`apple-touch-icon`, `icon-512`, `og-image`) | 3 | 576,912 bytes |
| **كل صور `assets/`** | **145** | **14,760,175 bytes** |

يوجد ملف صورة إضافي واحد في `project-control/generated/` خارج `assets/`؛ لذلك عدد ملفات الصور في الشجرة كلها 146 بإجمالي 14,771,085 bytes.

### النقص المثبت

- لا توجد ملفات صور بطاقات OCG/TCG كاملة محلية من نمط `assets/cards/<passcode>.jpg` أو حزمة `cards_cropped`. الـ20 ملفاً في `assets/cards/` هي عناصر Anime style (إطارات/رموز/ظهر/Gods)، وليست مكتبة صور البطاقات العادية.
- `src/ui/animeCard.ts` يضبط `CARD_BASE` افتراضياً إلى `https://wsrv.nl/?url=images.ygoprodeck.com/images/cards/` ويشتق `CROPPED_BASE` لـ`cards_cropped`.
- `src/ui/cardLoader.ts` يستخدم `CARD_BASE` لجلب وجه البطاقة عند الطلب، و`src/ui/fieldMat.ts` ينفذ طلباً مباشراً منفصلاً إلى `CROPPED_BASE` لصور Field Spell. إذن Offline card art يتطلب تغطية المسارين معاً، لا تعديل `cardLoader` وحده.
- `src/data/cardImages.ts` يربط IDs/passcodes من provenance/catalog وبعض Token/God overrides. أي manifest محلي يجب أن يُشتق من تغطية البطاقة الفعلية + overrides + alt-art IDs، لا من عدد البطاقات النظري فقط.
- `assets/portraits/` و`assets/flags/` و`assets/ui/` موجودة بالفعل محلياً؛ لا نعيد تنزيلها قبل مقارنة الكتالوجات والروابط التي يستخدمها Multiplayer.

### المصدر الخارجي وحدود إعادة الاستخدام

- وثائق YGOPRODeck تذكر صراحةً أن صورها على `images.ygoprodeck.com`، وتوصي/تطلب تنزيلها وتخزينها محلياً بدلاً من hotlinking، وتذكر مسارات full/small/cropped. هذا يثبت طريقة التخزين التي يوصون بها تقنياً، لكنه ليس بمفرده ترخيصاً شاملاً لإعادة توزيع ملفات الصور داخل مستودع عام.
- في نقاش المنتدى، أوضح ممثل YGOPRODeck أن الصور والبيانات نفسها مملوكة لـKonami، وأن YGOPRODeck لا يملك حقوقها. لذلك لا نُنشئ حزمة عامة ضخمة من الصور ولا ننقل محتوى فرع قديم قبل وجود إذن/ترخيص قابل للتحقق. وثّق المصدرين في تقرير التنفيذ؛ القرار الآمن هو جعل مستورد الصور يدعم مصدراً مصرحاً به أو حزمة محلية يزوّدنا بها المستخدم، مع بقاء صور YGOPRODeck خارج Git إلى أن تتضح حقوق إعادة التوزيع.

### تصميم التنفيذ بعد حسم مصدر الأصول

1. إنشاء passcode manifest ثابت يربط cardId → full image / cropped art / alt artwork، مع حالة `present/missing/unsupported` وchecksum وحجم.
2. بناء أداة تنزيل/تحقق قابلة للاستئناف ومحدودة المعدل (تنزيل كل passcode مرة واحدة، retry/backoff، عدم تخطي أخطاء 404، تحقق JPEG decode + dimensions + hash).
3. دعم مخزن محلي في `assets/cards/` و`assets/cards_cropped/`، وتغيير `CARD_BASE`/`CROPPED_BASE` إلى same-origin paths عند تفعيل حزمة Offline؛ منع fallback الشبكي الصامت في Offline.
4. إضافة اختبارات Chromium حقيقية: Boot/DeckEditor/Solo مع Network offline، وفتح صور full/cropped، Field Mats، Anime mode، Token/God cards، alt art، صور ناقصة، وcold cache بعد مسح Cache Storage.
5. فصل Multiplayer avatars/flags وGeo وTURN/relay/YouTube/Sentry عن Offline Solo، مع بدائل محلية صريحة.

### حالة التنفيذ

- هذه الجولة **جرد وتصميم فقط**؛ لم يتم تنزيل أو إعادة توزيع أي صورة بطاقة جديدة.
- لا نعلن أن اللعبة Offline حتى تثبت network-denial في cold start، ثم Solo end-to-end دون أي اتصال خارجي.
### تحديث تحقق الخطوط — CI #1321 (18:19 UTC)

- CI #1321 وصل إلى `Run complete app routes, Settings and Duel browser acceptance` واجتازها بنجاح على SHA `261dc52e1016643a6eb48ae009e9c915da48a2a0`.
- هذا الاختبار يتضمن assertions تحميل Tektur/Cairo من `/fonts/`، والتحقق من same-origin font requests، وغياب طلبات GTM/GA/Google Fonts؛ إذن تصحيح `assets/fonts/` اجتاز مسار المتصفح الفعلي بعد فشل #1319/#1320.
- على SHA نفسه: unit tests، self-check، OCGCore integration، seeded fuzz، CPU benchmark، production build، Deck-top browser، Deck Editor desktop/mobile، وApp Routes/Settings/Duel كلها PASS.
- بقيت في ذلك الوقت Deck Editor import/export/delete، Phaser card-image loader، Worker Relay/Trystero/PrivateRoom/Lockstep، وتوليد artifacts قيد التنفيذ. لذلك لا نعلن CI #1321 كاملاً ولا نعتبر مرحلة Offline مكتملة.
### تحديث CI #1321 — اختبارات الصور والملفات

- بعد نجاح App Routes، نجح أيضاً DeckEditor import/export/delete browser acceptance، ونجح اختبار Phaser card-image loader browser regression على SHA نفسه `261dc52e1016643a6eb48ae009e9c915da48a2a0`.
- نجاح اختبار Phaser يثبت سلوك loader/cache/CORS/404/timeout/reassignment ضمن proxy محلي مضبوط. لا يثبت أن YGOPRODeck أو wsrv.nl متاحان دائماً، ولا يمنح ترخيصاً لنسخ صور الإنتاج، ولا يثبت Offline artwork؛ حدود الاختبار نفسها تذكر أن الصور fixtures PNG وليست صور البطاقات الحقيقية.
- بدأ Worker Relay/Trystero/PrivateRoom/Lockstep في نفس CI، وما زال قيد التنفيذ. بقية artifacts/coverage لم تُحسم بعد.
### أرقام Manifest الفعلية من CI #1321

تم تنزيل artifact `card-coverage-manifest` من run `50369461156`، artifact ID `17258409056`، SHA-256 `c298948aef2251ad25b7ec8f6b628c4be27ce1e1cb587f5098bc868246f48420`، وقراءة JSON نفسه لا الاكتفاء بملخص Markdown:

- 3,208 سجلات بطاقات/مصادر؛ 3,201 منها لها passcode، مع 3,198 passcodes فريدة.
- `local_image_match = 3` فقط: Obelisk `10000000` وRa `10000010` وSlifer `10000020`، من `assets/cards/anime/gods/`.
- `no_local_match = 3,205` من سجلات Manifest.
- `external_image_resolver_configured = 3,201`، لكن `external_fetch_verified = false` لكل السجلات؛ إعداد resolver لا يثبت إمكانية تنزيل أي صورة الآن.
- `source_image_references_present = 775` لا تعني أن الصور نفسها مرفقة؛ `runtime_art_references_present = 0`.
- `license_status = not_verified` لكل 3,208 السجلات.
- 6 passcodes ظهرت في OCGCore fuzz ولم توجد في manifest، وثلاثة passcodes مكررة مرتين؛ يجب تسوية هذه الحالات في مولّد manifest/coverage قبل اعتماد قائمة التنزيل النهائية.

هذه الأرقام هي خط أساس أدق لتقدير حزمة Offline: لا نعد 3,201 صورة على أنها نجحت في التنزيل، ولا نعتبر 775 مرجع صورة مورداً محلياً. يلزم أولاً حسم حقوق التوزيع ثم توليد قائمة passcodes/alt-art/cropped نهائية والتحقق من كل ملف.

---

## 21. إعادة جرد شاملة لمسارات الموارد والاتصالات — لقطة #2 الحالية (18 ديسمبر 2026)

> **هذه الإضافة أحدث من الأرقام والاستنتاجات التاريخية في الأقسام السابقة، وتُقدَّم عليها عند التعارض.**
>
> - الفرع: `audit/engine-quality-roadmap-20261123` (#2).
> - رأس الشيفرة الذي فُحصت عنده شجرة المشروع ومصادر التشغيل: `152d9f6101beaffac88e5b4346a0435f28875bfc`.
> - جرى فحص الشجرة المتكررة: **755 مساراً**، منها ملفات ومجلدات المشروع.
> - جرى مسح **147 ملف مصدر نصي** تحت `src/` (TypeScript / JavaScript / CSS / HTML) بحثاً عن URL وfetch وWebSocket وWebRTC وتحميل الصور والصوت والخطوط والتخزين المحلي، مع قراءة مباشرة لملفات الإقلاع والمحرك والبطاقات وواجهة اللوبي وWorker والبناء ومصادر البيانات.
> - لا يعني هذا أن كل طلب runtime تم التقاطه على جهاز حقيقي، ولا أن Offline قد اجتاز اختباراً فعلياً.

### 21.1 التحقق من أن لقطة المصدر لا تزال هي التي اجتازت بوابة الجودة

- CI #1321: [Run 50369461156](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50369461156) — **SUCCESS** على SHA `261dc52e1016643a6eb48ae009e9c915da48a2a0`.
- قورنت هذه اللقطة برأس #2 الحالي `152d9f6101beaffac88e5b4346a0435f28875bfc`: الحالي **12 commit أمام / 0 خلف**، والاختلاف بينهما محصور في ثلاثة ملفات توثيق Markdown: `AUDIT/HANDOFF_LATEST.md` و`AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` و`MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`. لم تتغير ملفات التشغيل أو الاختبارات أو البناء بعد رأس CI #1321.
- لذلك يمكن إسناد نتائج شيفرة #1321 إلى مصدر #2 الحالي مع هذا الحد الواضح: الاختبار لم يُعَد تشغيله على commit التوثيق الحالي.
- CI #1321 أثبت تحميل Tektur/Cairo من نفس أصل التطبيق، وغياب طلبات GTM وGoogle Analytics وGoogle Fonts في سيناريو المتصفح. وأثبت نجاح جميع خطوات البوابة، بما فيها unit / OCGCore integration / fuzz / CPU / build / browser / image loader / Worker Relay وTrystero وPrivateRoom وLockstep.
- CI #1308 يثبت بصورة مستقلة أن Boot/Title/Deck Editor/Solo لم ترسل `/api/*` أو `/auth/*`، بينما سُجلت طلبات الحساب بعد دخول Multiplayer فقط.
- CI #1309 هو سجل مراقبة الشبكة الأوسع السابق لإزالة GTM والخطوط: رصد 208 طلبات cross-origin في السيناريو حينها، منها 197 إلى wsrv.nl، مع طلبات GTM/GA/Google Fonts. لا نستخدم أرقامه كحالة حالية بعد إصلاح #1321؛ نحتفظ به كدليل على أن الصور الخارجية كانت موجودة وعلى سبب إضافة اختبارات إزالة الاتصالات المبكرة.

### 21.2 تعريف الحالات في هذا الجرد

| التصنيف | المعنى |
|---|---|
| `LOCAL_BUNDLED` | ملف أو كود موجود داخل الشجرة ويُحمّل من حزمة التطبيق/المسار المحلي. |
| `SAME_ORIGIN_RUNTIME` | طلب HTTP إلى مسار التطبيق نفسه؛ ليس طرفاً ثالثاً، لكنه يحتاج أن تكون الحزمة/الخدمة متاحة محلياً. |
| `RUNTIME_EXTERNAL` | اتصال أو مورد من مضيف خارجي أثناء تشغيل التطبيق. |
| `ONLINE_ONLY` | ميزة لا تعمل دون الإنترنت، ويجب أن تبقى معزولة عن Solo المحلي. |
| `BUILD_TIME_EXTERNAL` | مصدر يُطلب عند تثبيت الحزم أو تجهيز/build المشروع، لا عند كل مبارزة. |
| `MAINTENANCE_EXTERNAL` | مصدر تتصل به أدوات استيراد/تحديث المحتوى عند تشغيلها يدوياً. |
| `CONDITIONAL_EXTERNAL` | اتصال مشروط بميزة أو تفضيل أو حدث، وليس طلباً ثابتاً في كل تشغيل. |
| `NOT_PRESENT / NOT_PROVEN` | لا يوجد تنفيذ/أصل مثبت في الشجرة، أو لم يجر اختبار السلوك المطلوب بعد. |

### 21.3 الإقلاع والتطبيق الأساسي

| الجزء | ما وجدناه في #2 الحالي | التصنيف والحكم |
|---|---|---|
| `index.html` | لا يحتوي حالياً على GTM أو Google Fonts. روابط Open Graph/Twitter تشير إلى صورة الموقع الخارجية، وهي metadata لمعاينات الروابط وليست دليلاً على طلب صورة أثناء إقلاع المتصفح. | **LOCAL_BUNDLED** للتطبيق؛ metadata خارجية لا تدخل مسار Solo. |
| CSS والخطوط الرئيسية | `src/app/app.css` يستخدم `/fonts/tektur-variable.ttf` و`/fonts/cairo-variable.ttf`. الملفات موجودة تحت `assets/fonts/`، وVite مضبوط على `publicDir: assets`. | **LOCAL_BUNDLED — PASS في CI #1321**. |
| خطوط إضافية | `matrix-book.ttf` مستخدم ديناميكياً في نمط Anime، و`stone-serif-sc-bold.ttf` موجود في الأصول. توجد ملفات ترخيص OFL لـCairo وTektur؛ لم يثبت من هذا الجرد ترخيص Matrix وStone. | الملفات محلية؛ **ترخيص/مصدر Matrix وStone يحتاج تحققاً**. |
| نصوص واجهة التطبيق | ملفات locale موجودة في `src/i18n/locales/` وتُضمَّن مع التطبيق. | **LOCAL_BUNDLED**. |
| نصوص البطاقات | عند اختيار ar/de/es/fr/it/pt، يطلب `src/i18n/cards.ts` ملفاً من نفس الأصل: `/i18n/cards/<language>.json`. توجد ستة JSON محلية في `assets/i18n/cards/`. اللغات التي لا يقابلها ملف نصوص بطاقات تبقى على الإنجليزية ولا تحتاج اتصالاً خارجياً لجلب النص. | **SAME_ORIGIN_RUNTIME + LOCAL_BUNDLED**؛ يجب تضمين JSON في أي حزمة Offline. |
| تشغيل الحساب | `src/main.ts` لا يستدعي `loadAccount()` عند الإقلاع؛ تحميل الحساب موجود داخل شاشة Multiplayer. CI #1308 أثبت عدم وجود API account requests في المسارات المحلية المختبرة. | **مفصول عن Boot/Solo — PASS للنطاق المختبر**. |
| Sentry | `src/monitoring.ts` يستورد Sentry ويهيئه عند تشغيل نسخة Production عبر `initMonitoring()` في `main.ts`. إرسال الحدث مرتبط بالأخطاء/التحذيرات التي تُسجّل. لم يُثبت أن كل إقلاع يرسل حدثاً، ولم يثبت أن كل أنواع payload آمنة للخصوصية. | **CONDITIONAL_EXTERNAL**؛ يجب أن يكون قابلاً للتعطيل في Offline/local، مع مراجعة payload والموافقة/الإفصاح. |
| موسيقى الخلفية | `src/app/music.ts` يستخدم YouTube IFrame API. الحالة الافتراضية `playing=true`، و`mountMusic()` يثبت مستمع pointer/keyboard لمرة واحدة يبدأ التشغيل بعد أول تفاعل عام إذا ظلت الموسيقى مفعّلة؛ أي إن الاتصال قد يبدأ دون فتح قائمة الموسيقى أو اختيار مسار صراحةً. | **CONDITIONAL_EXTERNAL، لكن بدءها الحالي تلقائي بعد أول تفاعل**؛ أولوية فصلها عن الوضع المحلي. |
| الروابط الاجتماعية | أزرار Discord وGitHub في شاشة Title تفتح مواقع خارجية عند ضغط المستخدم. | **USER_TRIGGERED_EXTERNAL**؛ لا تحتاج الشبكة لبدء Solo. |

### 21.4 الصور والرسومات والبطاقات

#### الأصول المحلية المثبتة

في شجرة #2 الحالية توجد **190 ملفاً فعلياً** تحت `assets/` بحجم إجمالي **34,640,607 بايت** (نحو 33.0 MiB). هذا الرقم يحل محل رقم 186 ملفاً في اللقطة الأقدم.

| المجلد | ما هو موجود فعلياً |
|---|---|
| `assets/cards/anime/` | 20 ملفاً: 6 إطارات، 9 رموز Attributes، ظهر Anime، نجمة، و3 صور God كاملة. |
| `assets/gods/` | 3 صور God بصيغة WebP، إضافة إلى README. |
| `assets/portraits/` | 79 صورة PNG محلية للشخصيات، منها نسخ HD، إضافة إلى README. |
| `assets/flags/` | 9 أعلام بلد محلية بصيغتي PNG وSVG (18 صورة) مع ملف ترخيص. هذه ليست مكتبة كاملة لكل أعلام البلدان. |
| `assets/fonts/` | 4 ملفات TTF وملفا ترخيص OFL لـCairo وTektur. |
| `assets/sfx/` | 28 مؤثراً صوتياً: 27 WAV وملف MP3 واحد. |
| `assets/ui/` | 19 صورة وأيقونة/مورد UI محلياً. |
| `assets/zone-icons/` | 4 أيقونات مناطق محلية. |
| `assets/i18n/cards/` | 6 ملفات JSON لنصوص البطاقات. |
| ملفات أخرى في جذر assets | شعار وأيقونات التطبيق وOG image وfavicon. |

هذه أصول موجودة في Git؛ لكنها لا تعني أن كل مسار runtime يستخدم نسخة محلية. كما أن المصدر والترخيص يحتاجان تدقيقاً منفصلاً لكل عائلة صور/صوت قبل إعادة توزيع حزمة كاملة.

#### وجوه البطاقات العادية وAnime

- `src/ui/animeCard.ts` يحدد `CARD_BASE` افتراضياً إلى `https://wsrv.nl/?url=images.ygoprodeck.com/images/cards/`.
- `CROPPED_BASE` مشتق من العنوان نفسه باستبدال `/cards/` بـ`/cards_cropped/`.
- `src/ui/cardLoader.ts` يجلب وجه البطاقة عند الحاجة إلى Phaser texture؛ لديه إدارة ذاكرة/طلبات متزامنة/إلغاء وإعادة إسناد، لكن هذه الإدارة لا تجعل ملف الصورة محلياً.
- إطارات Anime والنجوم والسمات والظهر محلية، أما artwork الذي يوضع داخل الإطار فيأتي من الصور cropped الخارجية. توجد استثناءات God الثلاثة ذات الصور المحلية الكاملة.
- تقرير Manifest الفعلي من CI #1321: 3,208 سجلات؛ 3,201 passcodes؛ 3,198 passcodes فريدة؛ **3 مطابقات صور محلية فقط** (Obelisk/Ra/Slifer)؛ 3,205 سجلات بلا مطابقة محلية؛ و3,201 سجل لها external resolver مضبوط، لكن `external_fetch_verified=false` للجميع. حالة الترخيص `not_verified` لجميع السجلات.
- المراجع الصورية الـ775 ليست ملفات محلية، ولا يثبت إعداد resolver نجاح التنزيل. ستة passcodes رُصدت في OCGCore fuzz ولم تظهر في Manifest، وهناك ثلاث مجموعات passcode مكررة؛ يجب تسويتها قبل إعداد قائمة موارد نهائية.
- لذلك تصنيف الوجوه: **RUNTIME_EXTERNAL / NOT_LOCAL** لمعظم البطاقات. لا توجد حزمة full card artwork عادية أو حزمة `cards_cropped` في شجرة #2.

#### بطاقات Tokens وField Mats والهولوغرام

- توجد بيانات Tokens داخل المصدر، لكن لا توجد حزمة كاملة لصور وجوه Tokens في شجرة #2. يظل ربط passcode لكل Token وصورته المطلوبة بنداً مستقلاً يجب مطابقته مع Manifest؛ لا ننشئ أسماء/روابط بالتخمين.
- `src/ui/fieldMat.ts` يحتوي 39 Field Mat: **36 لها passcode** وتحمّل artwork cropped من نفس مصدر الصور الخارجي؛ و**3 تستخدم مشاهد GLSL إجرائية** ولا تحتاج صورة بطاقة خارجية. عند تعذر تحميل الصورة يوجد لون accent/Shader fallback، لكنه ليس دليلاً على اكتمال الفن المحلي.
- `src/scenes/DuelScene.ts` يحمّل hologram من `ygopro.online/assets/holograms/<passcode>.png` عبر wsrv.nl عند تفعيل إعداد Holograms وظهور وحش مكشوف. هذا اتصال اختياري، لكنه لا يملك حالياً بديلاً محلياً مكافئاً لكل كود.
- `assets/portraits/` يوفّر صور Duelists المحليين التي يستخدمها وضع AI/الشخصيات. هذه ليست بدائل تلقائية لصور Avatar لاعبي Multiplayer.

#### صور اللاعبين والأعلام

- `src/multiplayer/profile.ts` يحوّل الأفاتار الرقمي إلى `ygopro.online/assets/profile/Avatars/`، أو صورة Discord من `cdn.discordapp.com`، ويستخدم wsrv.nl في صورة Canvas داخل DuelScene.
- أعلام اللاعبين تستخدم `flagsapi.com` في Lobby و`flagcdn.com` في Canvas/DuelScene.
- بعض الصور المحلية/المحددة للشخصيات والأعلام موجودة، لكنها لا تغطي كل Avatar Discord ولا كل أعلام البلدان. هذه الخدمات تخص واجهة اللاعبين الأونلاين؛ يجب ألا تعتمد عليها شاشة Solo المحلية.

**الحكم للصور:** UI/الظهر/إطارات Anime/صور الشخصيات المختارة محلية؛ وجوه معظم البطاقات وAnime art و36 Field Mat ذات passcode والهولوغرام وأفاتارات/أعلام Multiplayer تعتمد على الخارج أو تحتاج جرداً إضافياً. لا يبدأ تنزيل جماعي قبل إثبات الترخيص والمصدر.

### 21.5 المحرك وبيانات البطاقات وOCGCore

| المكوّن | موضعه الحالي | التصنيف والحكم |
|---|---|---|
| كتالوج البطاقات وبيانات المصدر | `src/ocgcore/catalog.ts` و`src/data/*` وملفات effects/overrides ضمن الشيفرة. | **LOCAL_BUNDLED** للبيانات والكود الموجودين في المستودع؛ يجب عدم الخلط بينها وبين صفوف CDB/scripts الكاملة التي يحتاجها Core. |
| OCGCore WASM | `src/ocgcore/runtime.ts` يستورد `ocgcore-wasm/lib/ocgcore.sync.wasm?url` من dependency المثبتة عبر npm، ثم يستخدم `locateFile` لهذا المورد. بعد البناء يُخدم ملف WASM كجزء من أصول الحزمة. | **BUILD_TIME_EXTERNAL عبر npm، ثم LOCAL_BUNDLED/SAME_ORIGIN_RUNTIME**. يلزم تضمين ملف WASM الناتج في توزيع Offline. |
| Duel data bundle | المتصفح يطلب `<BASE_URL>ocgcore/duel.json.gz` من نفس أصل التطبيق. هذا الملف المضغوط **غير موجود في شجرة Git الحالية**؛ يُولّد أثناء التحضير والبناء من `assets/ocgcore/data.json.gz` ثم يُقلّص إلى `duel.json.gz`. | **SAME_ORIGIN_RUNTIME بعد BUILD_TIME preparation**؛ غير مضمون في checkout نظيف دون تشغيل التحضير والبناء. |
| تحضير CardScripts/CDB/strings | `scripts/prepare-ocgcore.mjs` يستخدم revisions مثبتة: CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`، BabelCDB `172462f1e7405c7544cc256471d3310df6e6b7c3`، وProjectIgnis Distribution locale `54a6e2395c532648ff762540e9615319fac4f51b`. | **BUILD_TIME_EXTERNAL** إلى GitHub/raw.githubusercontent عند غياب المدخلات المحلية. |
| بدائل مدخلات OCG المحلية | التحضير يدعم `OCG_SCRIPTS_DIR` و`OCG_DATABASE_DIR` و`OCG_LOCALE_DIR` للتحقق من مدخلات محلية مثبتة. | طريق صالح للحد من اتصال البناء؛ لم يثبت بعد أن هذه المدخلات كاملة/مخزنة في المشروع الحالي. |
| مصدر البيانات الكامل مقابل المخفّض | `data.json.gz` يستعمله trim فقط، ثم يحذف `scripts/build.mjs` النسخة الكاملة من dist ويبقي `duel.json.gz` الذي يحتاجه المتصفح. | التصميم يقلل حجم runtime؛ لكن عملية الإنشاء الحالية تعتمد على توافر مصدر CDB/Lua/strings. |
| توافق المبارزة أونلاين | `src/multiplayer/duelRevision.ts` يطلب `ocgcore/duel.revision` من نفس الأصل قبل إنشاء الاتصال/المشاهدة. | **SAME_ORIGIN_RUNTIME**؛ ملف صغير يجب أن يكون جزءاً من نفس الإصدار المنشور. |

ملاحظة: `npm run dev` يشغّل `predev` الذي يستدعي `prepare:ocgcore`، كما أن `scripts/build.mjs` يستدعي التحضير قبل build. لذا فإن تشغيل/بناء المشروع من بيئة نظيفة قد يحتاج الإنترنت لجلب GitHub inputs، ما لم تُجهز المجلدات المحلية/البصمات المطلوبة مسبقاً. هذا اتصال build-time وليس طلباً لكل مبارزة.

### 21.6 النصوص والترجمات وأدوات تحديث المحتوى

- ملفات UI translations في `src/i18n/locales/` مضمنة محلياً.
- ملفات نصوص البطاقات الستة في `assets/i18n/cards/` محلية runtime؛ لا تتصل بخدمات الترجمة أثناء اللعب.
- `scripts/import-card-text.ts` أداة صيانة خارجية: تجلب بيانات لغات من YGOProDeck API، وتستخدم MyCard/ygopro-database عند commit مثبت `83f27ca6e9b85cf026c77e9561589d89b6e9da85` لإكمال النصوص وeffect-choice labels/system strings.
- `scripts/import-arabic-card-text.ts` يطلب صفحات بطاقات من `arab-duelists.com` ويحتفظ بكاش مرحلي في مجلد temp ثم يكتب `assets/i18n/cards/ar.json`. هذا اتصال صيانة عند تشغيل السكربت، وليس اتصالاً في المبارزة.
- `scripts/import-ygo.ts` يقرأ مدخلات محلية مثل `data/` و`ygopro-scripts/`؛ لا يظهر في الشجرة الحالية مجلد root باسم `data/` أو `ygopro-scripts/`، لذلك لا نفترض أن هذا مسار import قابل للتشغيل في checkout نظيف. يلزم توثيق مصدر تلك المدخلات عند الحاجة لتحديث الكتالوج.

### 21.7 الصوت والمؤثرات والرسوم الإجرائية

- المؤثرات الـ28 (27 WAV وMP3 واحد) موجودة تحت `assets/sfx/` وتُحمّل من `/sfx/` عبر `src/ui/sfx.ts`: **LOCAL_BUNDLED / SAME_ORIGIN**.
- لا توجد موسيقى خلفية محلية ضمن أصول runtime الحالية. موسيقى الخلفية تعتمد على YouTube IFrame API، وتبدأ بعد أول تفاعل عام إذا كانت حالة التشغيل محفوظة/افتراضية على التشغيل.
- Shader/FX/حركات الخلفية والساحة معرفة في TypeScript وPhaser وتُنفّذ محلياً. المشاهد الإجرائية الثلاثة للـField Mats محلية؛ لا تحتاج مصدر صورة خارجي.
- تراخيص/مصدر ملفات المؤثرات الصوتية والأعمال الفنية المحلية غير محسومة من مجرد وجودها في Git؛ نضيفها إلى مراجعة provenance/licensing قبل حزمة إصدار Offline.

### 21.8 Multiplayer وخدمات Worker والاتصالات التي تحتاج إنترنت

| الميزة | نقطة الاتصال | ما يحدث | التصنيف |
|---|---|---|---|
| Public Lobby / Presence / Chat / Invites | Nostr عبر `wss://duelorigins.online/relay`، و`relay.primal.net` و`relay.nostr.net` و`relay.snort.social` و`offchain.pub`. | اتصالات WebSocket إلى relay الخاص وعامة relays؛ تبث أحداث الحضور والدردشة والدعوات. | **ONLINE_ONLY** |
| غرف خاصة ومبارزات P2P والمشاهدة | Trystero/WebRTC في `src/multiplayer/client.ts` و`spectate.ts`. | signaling عبر relays، ثم اتصال Peer-to-Peer؛ لا يمكن اعتبار الخدمة محلية لمجرد أن نقل المبارزة P2P. | **ONLINE_ONLY** |
| TURN fallback | المتصفح يطلب `/turn` من Worker؛ `worker/index.js` يطلب credentials من `rtc.live.cloudflare.com`. | إصدار ICE/TURN credentials قصيرة العمر لشبكات تمنع الاتصال المباشر. | **ONLINE_ONLY + EXTERNAL PROVIDER** |
| Game relay | `/relay` على Worker/Cloudflare Durable Object. | Relay Nostr الخاص بالمشروع. | **ONLINE_ONLY** |
| الحساب/الإحصاءات | same-origin `/auth/*` و`/api/*` إلى Worker ثم D1. | تسجيل دخول Discord، حساب اللاعب، leaderboard، team، duel start/result. | **ONLINE_ONLY / SAME_ORIGIN** |
| Discord OAuth/API | `discord.com/oauth2` و`discord.com/api`. | تحويل تسجيل الدخول، تبادل token، قراءة المستخدم والانضمام/الأدوار. | **ONLINE_ONLY + EXTERNAL PROVIDER** |
| Discord bot/webhook | `worker/discord.js` إلى Discord API وWebhook عند تهيئة الأسرار والحدث المناسب. | إضافة عضو/دور ونشر نتائج المبارزة. | **CONDITIONAL_EXTERNAL / ONLINE_ONLY** |
| تحديد البلد | `https://api.country.is/` داخل `lookupCountry()` عند دخول Lobby إذا لم يوجد بلد مخزّن. | طلب IP-geolocation مرة ثم تخزين النتيجة محلياً. | **CONDITIONAL_EXTERNAL / ONLINE PROFILE** |
| صور Avatar | `ygopro.online` أو Discord CDN، وأحياناً wsrv.nl كـproxy للـCanvas. | صور لاعبي Multiplayer في اللوبي ولوحة المبارزة. | **RUNTIME_EXTERNAL / ONLINE PROFILE** |
| أعلام الدول | `flagsapi.com` و`flagcdn.com`. | صور العلم للاعبين الأونلاين؛ لا تغطي أعلام assets المحلية جميع الدول. | **RUNTIME_EXTERNAL / ONLINE PROFILE** |
| GIF search/media | KLIPY API `api.klipy.com` وCDN `static.klipy.com`، ومكتبة GIF ثابتة من `media.giphy.com`. | بحث/Trending وتحميل صور GIF في واجهة الدردشة. | **CONDITIONAL_EXTERNAL / ONLINE CHAT** |

هذه الخدمات لا ينبغي تنزيلها إلى حزمة Offline ولا محاولة جعلها تعمل دون إنترنت. المطلوب هو إبقاؤها Online-only، ومنع Solo/Deck Editor من استدعائها أو الانتظار عليها.

### 21.9 التخزين المحلي وPWA وOffline

- إعدادات المستخدم (الصوت، اللغة، Anime، سرعة المبارزة، التأثيرات، الموسيقى، Holograms وغيرها) تُحفظ عبر `localStorage`.
- مجموعات المستخدم واختيار المجموعة وبعض علامات الترحيل تحفظ محلياً عبر `src/data/decks.ts`. هذا ليس مزامنة سحابية ولا دليلاً على وجود Backup خارجي.
- `src/ui/cardLoader.ts` يستخدم WeakMap/LRU لإدارة Phaser textures في ذاكرة التطبيق؛ اسم المتغير `caches` هناك هو WeakMap، وليس واجهة Cache Storage الخاصة بالمتصفح.
- لم تظهر في شجرة المصدر الحالية ملفات Service Worker أو Web App Manifest أو Workbox/precache؛ ولم يظهر تنفيذ IndexedDB في مسح المصدر. بالتالي لا يوجد حتى الآن دليل على PWA/Cache Storage persistent offline app shell.
- الأصول المحلية نفسها تُخدم من نفس أصل التطبيق. وجودها في Git لا يعني أنها مثبتة على جهاز جديد عند أول تشغيل بلا إنترنت.
- **Cold-start Offline وقطع الإنترنت أثناء التشغيل وSolo duel كامل من أول تشغيل بلا شبكة: NOT PROVEN.** لا نعلن Offline readiness حتى يوجد test يرفض/يسجل كل الاتصالات الخارجية، ويفتح app من تخزين نظيف بعد تثبيت الحزمة محلياً، ثم يخوض مبارزة Core حقيقية.

### 21.10 اعتماديات التثبيت والبناء والاختبار والنشر

| الاستخدام | الاعتماد الخارجي | التصنيف |
|---|---|---|
| تثبيت dependencies | `npm ci` من npm registry وفق `package-lock.json`، مع Node.js 24.x. | **BUILD_TIME_EXTERNAL** |
| تحضير OCGCore | GitHub ProjectIgnis CardScripts/BabelCDB وraw Distribution revisions المذكورة أعلاه، ما لم تستخدم مجلدات OCG المحلية. | **BUILD_TIME_EXTERNAL** |
| تحديث نصوص البطاقات | YGOProDeck API وMyCard Git وArab Duelists. | **MAINTENANCE_EXTERNAL** |
| اختبار المتصفح في CI | Playwright/Chromium، وWrangler تثبيت مؤقت في workflow؛ تنزيل Chromium/حزم النظام يحدث في CI. | **TEST_ONLY_EXTERNAL** |
| اختبارات TURN/Relay العامة | Cloudflare TURN وPublic Nostr Relays وTrystero peer runner. | **TEST_ONLY_EXTERNAL** |
| نشر الإنتاج | Cloudflare Worker/Assets/D1/Durable Objects عبر Wrangler/Cloudflare. | **DEPLOYMENT_EXTERNAL**؛ لا يلزم لتشغيل نسخة محلية بعد وجود build جاهز. |
| Smoke صورة البطاقة | `scripts/smoke-card-image.mjs` يطلب صورة واحدة من YGOProDeck فقط؛ يختبر endpoint ولا ينزّل/يخزن الحزمة. | **MANUAL_TEST_EXTERNAL** |

### 21.11 قائمة ما هو محلي وما يحتاج إلى توفير/فصل — ترتيب العمل قبل التنفيذ

1. **حزمة الإقلاع المحلية:** CSS، الخطوط المرخصة، أيقونات UI، الخلفيات، الصور المحلية، نصوص UI، ملفات ترجمة البطاقات الستة. هذه موجودة في معظمها؛ نحتاج فحص licenses/paths والحزمة النهائية لا إعادة تنزيلها.
2. **وجوه البطاقات:** الأولوية الأكبر. لا توجد حزمة full/cropped cards. يجب حسم ترخيص/مصدر مسموح ثم مطابقة كل passcode وalias وToken وalternate art وcropped art في Manifest قبل تنزيل أي شيء.
3. **صور Field Mats والهولوغرام:** إعداد بدائل محلية للـ36 Field Mat ذات passcode والهولوغرامات التي يطلبها المستخدم؛ إبقاء 3 procedural Field Mats كحل محلي جاهز.
4. **الشخصيات والأفاتار والأعلام:** الاستفادة من 79 صورة portrait و9 أعلام محلية؛ فصل Discord avatars وgeo والـcountry flags عن Solo، وعدم تكرار تخزين ما هو موجود.
5. **البيانات والمحرك:** توفير CDB/Lua/strings وWASM و`duel.json.gz` ضمن حزمة إصدار ثابتة؛ تثبيت revisions والـlicenses والـhashes، ودراسة cache/registry محلي للحزم حتى لا يتطلب build اتصالاً.
6. **الصوت والموسيقى:** الاحتفاظ بالمؤثرات الـ28 بعد إثبات مصدرها وحقوقها؛ لا ننسخ موسيقى YouTube المحمية. يجب أن يكون Offline صامتاً أو يستخدم موسيقى أصلية/مرخصة محلية، وأن يتوقف بدء YouTube التلقائي عند أول تفاعل في وضع Solo.
7. **الخدمات الأونلاين:** إبقاء Nostr/WebRTC/TURN/Discord/GIF خارج حزمة Solo، خلف بوابة Online صريحة.
8. **التخزين وPWA:** بعد تأمين كل الملفات المسموح بها، تصميم حزمة install/cold-offline، service worker/cache versioning، rollback، وإدارة quota للهاتف؛ ثم اختبارات warm/cold offline.
9. **اختبارات القبول:** شبكة مسموحة، شبكة ممنوعة، cache نظيف، cold start، Solo duel حقيقي، Deck Editor، صور hand/field/GY/banished/Tokens، العربية/RTL، الصوت والخطوط، ثم Android/WebView لاحقاً.

### 21.12 النتائج المفتوحة وحدود الجرد

- هذا الجرد يغطي جميع ملفات مصدر `src/` الـ147 بعلامات البحث المحددة، وملفات Worker والبناء الرئيسية، لكنه لا يفحص سلوك كل dependency من داخل `node_modules` ولا يسجل كل اتصال ديناميكي ناتج عنها.
- لا بد من تشغيل Network Recorder منفصل لكل سيناريو: Boot/Title، Deck Editor، Solo، Duel، Lobby، Private Room، Watch، Settings، GIF picker، وHolograms ON/OFF؛ مع تحديد initiator وmode لكل طلب.
- يلزم اختبار network-denial فعلي؛ فالفحص الساكن لا يكشف كل اتصالات SDK/Browser التي لا تحدث إلا عند خطأ أو تفاعل.
- لم يتم تنزيل أو استبدال أو نقل صور/خطوط/صوت/بيانات في هذه الجولة. لا يوجد أي تعديل إنتاجي أو تغيير في `main` أو دمج.
- ترخيص صور البطاقات ليس مثبتاً؛ تراخيص/مصادر بعض الخطوط والصوت والرسوم المحلية تحتاج مراجعة قبل إعادة التوزيع.
- **تصنيف المرحلة:** SOURCE INVENTORY — BROAD PASS / RUNTIME NETWORK PROOF AND LICENSING STILL OPEN. مرحلة الجرد لم تُغلق بالكامل، ومرحلة Provisioning لم تبدأ.


### 21.13 تدقيق بقية أدوات الصيانة والاختبار وGitHub Actions

تم فحص بقية ملفات `scripts/` ذات الامتدادات النصية وملفات Workflow الستة في `.github/workflows/`. هذه نتائج مستقلة عن اتصالات التطبيق للمستخدم:

#### أدوات scripts

| الأداة | ما تفعله فعلياً | التصنيف |
|---|---|---|
| `scripts/xlsx-to-json.py` | تحويل ملف Excel محلي إلى JSON. لا يظهر اتصال شبكة في السكربت. | **LOCAL_MAINTENANCE** |
| `scripts/ygo/database/parse.ts` و`scripts/ygo/effects/*.ts` | تحليل/تفسير بيانات YGO محلية وتعريف تأثيرات؛ لا تظهر اتصالات HTTP أو WebSocket. | **LOCAL_SOURCE / LOCAL_MAINTENANCE** |
| `scripts/import-ygo.ts` و`import-ygo-catalog.ts` | قراءة ملفات قاعدة بيانات وLua/قوائم محلية لإنشاء TypeScript؛ المدخلات المطلوبة لا تظهر في شجرة #2 الحالية، ولذلك لا يمكن تشغيل المسار من checkout نظيف قبل توفيرها. | **LOCAL_INPUT_REQUIRED**؛ ليس دليلاً على أنه مستقل عن الإنترنت في كل طريقة تجهيز تلك المدخلات. |
| `scripts/card-text-supplement.ts` و`cardManifest.ts` و`coverage.ts` و`coverageEvidence.ts` و`ocgMessageMatrix.ts` و`i18n-keys.ts` و`project-control.mjs` و`passcode-aliases.ts` | قراءة/كتابة ملفات محلية وتقارير أو توليدها؛ لا يظهر اتصال خارجي مباشر في الشيفرة التي فُحصت. بعضها يحتاج ملفات OCGCore المولدة محلياً. | **LOCAL_TOOLING** |
| `scripts/prepare-ocgcore.mjs` | يستدعي Git ويجلب CardScripts وBabelCDB وProjectIgnis Distribution من GitHub/raw عند عدم وجود مدخلات محلية. | **BUILD_TIME_EXTERNAL**؛ نفس اعتماد التحضير الموثق في 21.5. |
| `scripts/import-card-text.ts` | يجلب YGOProDeck API ويجلب مجلداً لغوياً من MyCard Git عند تحديث النصوص. | **MAINTENANCE_EXTERNAL**؛ لا يعمل تلقائياً في المبارزة. |
| `scripts/import-arabic-card-text.ts` | يطلب صفحات Arab Duelists عند تحديث النص العربي ويكتب JSON محلياً قابلاً للاستخدام لاحقاً. | **MAINTENANCE_EXTERNAL** |
| `scripts/smoke-card-image.mjs` | طلب HTTP مفرد إلى صورة YGOProDeck لاختبار endpoint؛ التعليق في السكربت يوضح أنه لا ينزّل أو يخزن أو يضيف artwork. | **MANUAL_TEST_EXTERNAL** |
| `scripts/test-external-turn.mjs` و`test-external-turn-peer.mjs` | يطلبان إعداد TURN الحي من `https://duelorigins.online/turn` ثم يختبران WebRTC/Trystero بين متصفحات/أدوار. | **LIVE_NETWORK_TEST** |
| `scripts/test-app-routes-browser.mjs` و`test-browser-e2e.mjs` و`test-card-image-browser.mjs` و`test-deck-editor-browser.mjs` و`test-deck-editor-io-browser.mjs` | تشغل Vite محلياً على loopback وPlaywright/Chromium. اختبار صور البطاقات يوجه قاعدة الصور إلى HTTP proxy محلي مضبوط؛ لا يستخدم صورة إنتاجية حقيقية ولا يثبت Offline art. | **LOCAL_BROWSER_TEST**؛ يحتاج تنزيل أدوات المتصفح في بيئة CI/جديدة. |
| `scripts/test-worker-relay.mjs` | يشغل Wrangler local وDurable Object محلياً وWebSocket وTrystero/WebRTC محلياً، مع اختبار OCGCore حقيقي؛ التقرير يصرح أن مسار ICE المستخدم فارغ، ولا يدعي Public STUN/TURN. | **LOCAL_INTEGRATION_TEST**؛ ليس إثباتاً للاتصال العام أو NAT عبر الإنترنت. |
| `scripts/trim-ocgcore.ts` و`stampedOutput.mjs` و`verify-original.mjs` و`patch-select-sum-core-diagnostic.mjs` | قراءة/تحويل/مقارنة ملفات محلية وتوليد مخرجات؛ لا يظهر اتصال شبكة مباشر. | **LOCAL_BUILD/DIAGNOSTIC TOOLING** |

#### GitHub Actions

| Workflow | اعتماد الشبكة في CI | ما الذي يثبته وما لا يثبته |
|---|---|---|
| `quality-gates.yml` | Runner من GitHub، Actions مثل checkout/setup-node/upload-artifact، `npm ci`، تنزيل Playwright وChromium وحزم النظام. تحضير OCGCore يجلب ProjectIgnis إن لم تُجهز المدخلات محلياً. | بوابة جودة واسعة للتطبيق والاختبارات. ليست بيئة Offline، ولا يثبت نجاحها وحده أن runtime لا يتصل بخدمات خارجية. |
| `external-turn-smoke.yml` | يثبت Playwright/Chromium ثم يطلب `https://duelorigins.online/turn` ويختبر اتصال WebRTC باستخدام relay-only TURN. | اختبار مزود TURN المنشور في لحظة التشغيل؛ ليس متطلب Solo ولا اختباراً بلا إنترنت. |
| `external-turn-cross-runner.yml` | Runnerان مستقلان، تثبيت npm/Playwright/Chromium، ثم كلاهما يتصلان بخدمة TURN الحية عبر Trystero. | دليل على السيناريو الخارجي المحدد بين هذين runnerين؛ لا يثبت جميع شبكات المنازل/الهواتف/الشركات أو كل NAT. |
| `public-nostr-relay-smoke.yml` | يتصل بخمسة Nostr relays (المشروع وأربعة عامة) وينشر حدثاً مؤقتاً بمفتاح/موضوع اختبار منفصلين. | فحص قبول ونشر/توصيل محدود للـrelays؛ ليس اعتماداً لتشغيل Solo، ولا إثبات حفظ الحدث المؤقت أو نسبة كل نسخة إلى relay محدد. |
| `trystero-mixed-version.yml` | يجلب نسختين مختلفتين من Trystero وCore من npm ثم Playwright/Chromium، ويتصل بTURN المنشور. | اختبار توافق نسخ Trystero عبر الخدمة الحية؛ ليس Offline ولا يغير نسخة الاعتماد المثبتة في المشروع. |
| `select-sum-core-diagnostic.yml` | `npm ci`، تجهيز OCGCore، ثم clone مستقل لـ`n1xx1/ocgcore-wasm` عند commit مثبت `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`، تحديث submodules، وبناء Emscripten/wasm diagnostic artifacts. | اعتماد تشخيصي/بناء إضافي منفصل عن WASM runtime المعبأ للمستخدم؛ يحتاج GitHub ومكونات build في CI، ولا يعني أن اللعبة تجلب WASM التشخيصي وقت التشغيل. |

#### الاستنتاج من طبقة scripts/CI

- ليست كل اتصالات GitHub/ npm / تنزيل Chromium جزءاً من تشغيل اللعبة؛ معظمها متعلق بالتثبيت أو البناء أو CI أو تحديث المحتوى.
- ليست كل اختبارات الشبكة متشابهة: local Worker test يثبت سلوكاً محلياً محدداً؛ External TURN وPublic Nostr workflows تتصل بخدمات حية. يجب الحفاظ على هذا الفصل عند استخدام أدلة CI لاحقاً.
- لتقليل اتصال البناء لاحقاً، نحتاج مدخلات OCGCore محلية موثقة بالبصمات والتراخيص، ومخزناً/Cache للحزم المعتمدة، وربما بيئة CI ذات cache/registry داخلي. لا نغير طريقة البناء في مرحلة الجرد.
- فحص ملفات scripts/workflows كان قراءة ساكنة لمحتواها؛ لم نشغّل أي script أو workflow في هذه الجولة.

### 21.14 معيار إغلاق الجرد قبل بدء Provisioning

لا نعتبر المرحلة 1 مغلقة ولا نبدأ التنزيل/التوفير الشامل قبل إنجاز البنود الآتية:

1. **Runtime recorder حسب السيناريو:** تسجيل الطلبات والـinitiator والنوع والـmode في Boot/Title، Deck Editor، Solo duel، Duel settings، Holograms ON/OFF، Anime ON/OFF، Lobby، Private Room، Watch، GIF picker، sign-in، وSentry error path.
2. **Network-denial:** تشغيل كل سيناريو محلي مع منع الإنترنت وترك localhost/same-origin فقط، وتسجيل أي طلب محظور أو انتظار/تأخير أو fallback مكسور. لا نعتمد على grep وحده.
3. **Manifest موحّد للأصول:** ربط Card ID/passcode/alias/token/field passcode/portrait/UI asset/engine data إلى file path أو remote source، مع الحجم والأبعاد والـSHA-256 والمصدر/Revision والترخيص والحالة. لا نولّد روابط من التخمين.
4. **مصدر وترخيص:** لكل فئة نحدد هل يسمح الاستخدام المحلي فقط أم إعادة التوزيع داخل APK أو GitHub public repository؛ نميز بين تنزيل المستخدم لنفسه وبين نشر ملفات في مشروع عام.
5. **جرد الحزمة الناتجة:** فحص `dist/` بعد build exact SHA لإثبات ما يُضمَّن فعلياً، لا الاكتفاء بشجرة المصدر. يلزم كذلك فحص أحجام الملفات وحالات missing assets.
6. **خريطة القرار:** كل اتصال يصنف إلى إزالة من Offline، أو إبقائه Online-only، أو استبداله محلياً، أو جعله opt-in، مع اختبار قبول مستقل لكل قرار.

**قرار هذه الجولة:** تم إكمال جرد ساكن موسع للمصادر والأصول والخدمات وطبقة scripts/CI وتوثيقه. يظل الجرد **BROAD SOURCE INVENTORY / NOT CLOSED** لأن runtime recorder الشامل وnetwork-denial وحقوق بعض الأصول وفحص dist الفعلي لم تُستكمل. لم يبدأ provisioning أو تنزيل أي مورد، ولم تتغير ملفات الإنتاج أو الاختبارات أو Workflow أو `main`.


### 21.15 دليل حركة الشبكة الفعلية من Playwright/Chromium — CI #1321

هذه الإضافة تعتمد على **سجل التنفيذ الفعلي** للخطوة `Run complete app routes, Settings and Duel browser acceptance`، وليس استنتاجاً من grep.

- Workflow: [CI #1321 / run 50369461156](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50369461156)
- Job: `155392351729` — Node 24 · OCGCore · CPU · build · manifest.
- الاختبار: `scripts/test-app-routes-browser.mjs`، Chromium عبر Playwright 1.65.1.
- SHA الذي نفذ الاختبار: `261dc52e1016643a6eb48ae009e9c915da48a2a0`.
- رأس #2 الحالي وقت هذا التوثيق: `9d60719770c28bb0f9d19a8bab5927c7245814ea`. المقارنة بينهما: **14 commit أمام / 0 خلف**، والتغييرات محصورة في ملفات Markdown الثلاثة `AUDIT/HANDOFF_LATEST.md` و`AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` و`MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`. لم تتغير شيفرة الاختبار أو التطبيق التي أنتجت هذا الدليل بعد SHA المختبر.

#### 21.15.1 ملخص ما سجله المتصفح

| مجموعة الطلبات | العدد المسجل | التفسير |
|---|---:|---|
| كل HTTP(S) الخارجي في سجل الاختبار | **196** | جميعها إلى مضيفين اثنين فقط |
| `wsrv.nl` | **195** | صور بطاقات عبر Proxy خارجي |
| `api.country.is` | **1** | lookup للبلد/IP عند دخول Multiplayer |
| WebSocket المرصود | **2** | كلاهما `ws://127.0.0.1:4180/` (Vite HMR)، وليس relay أو WebRTC signaling خارجي |
| same-origin `/turn` أو `/relay` | **0** | الاختبار لم ينشئ/ينضم إلى غرفة أونلاين |
| Google Analytics / GTM / Google Fonts | **0** | assertions نجحت لهذه الجهات في المسارات المختبرة |

طلبات `wsrv.nl` الـ195 كلها صور بطاقات من YGOProDeck image paths:

| نطاق الاختبار | full card images | cropped card images | إجمالي الصور |
|---|---:|---:|---:|
| `local` (مجموعة اختبارات التطبيق المحلي: Title/Setup/Watch/Deck Editor/Settings/Solo) | 161 | 26 | **187** |
| `multiplayer` (دخول شاشة Multiplayer/نافذة الاسم فقط) | 8 | 0 | **8** |
| **الإجمالي** | **169** | **26** | **195** |

- مجموعة `local`: 161 طلب full-card لعدد 159 passcodes فريداً، و26 طلب cropped لعدد 24 passcodes فريداً.
- مجموعة `multiplayer`: 8 طلبات full-card لثمانية passcodes فريدة.
- مجموع مسارات الصور الفريدة حسب نوع الصورة + passcode: 191.
- بعض passcodes تظهر كصورة full وأخرى cropped؛ لذلك لا نخلط عدد الملفات/المسارات بعدد passcodes.

أمثلة من URL المسجل:
- Full: `https://wsrv.nl/?url=images.ygoprodeck.com/images/cards/86498013.jpg&w=320&output=webp`
- Cropped: `https://wsrv.nl/?url=images.ygoprodeck.com/images/cards_cropped/94585852.jpg&w=420&output=webp`

**الدلالة:** حتى عند تشغيل مسارات يصفها الاختبار بأنها محلية، وصلت طلبات صور بطاقات إلى خدمة خارجية. إذن Deck Editor/Solo لا يمكن إعلانها Offline artwork-ready. كما أن الـ187 طلباً لا يمكن نسبتها بدقة إلى شاشة منفردة لأن الاختبار يستخدم قيمة capture mode واحدة `local` لمجموعة الشاشات؛ يلزم تقسيم capture mode لكل شاشة/ميزة قبل إسناد الأعداد إلى Deck Editor أو Solo منفرداً.

#### 21.15.2 الحسابات والبلد عند دخول Multiplayer

- سجل `multiplayerApiRequests` طلبين same-origin:
  - `GET /api/leaderboard`
  - `GET /api/me`
- سجل `externalRequests` طلباً واحداً إلى `api.country.is`.
- بقي `accountRequests` الخاص بالمجموعة المحلية فارغاً؛ assertions الخاصة بعدم طلب `/api/*` أو `/auth/*` في Boot/Deck Editor/Solo نجحت.
- هذه النتيجة تصحح أي قراءة قديمة تقول إن `/api/me` يُطلب أثناء الإقلاع: في الشيفرة الحالية لا يستدعي `main.ts` `loadAccount()` عند Boot، ويظهر `/api/me` ضمن مجموعة Multiplayer في هذا الاختبار.
- الشاشة التي اختبرها المسار هي شاشة دخول Multiplayer/Guest name modal، وقد عاد الاختبار منها قبل دخول Lobby/فتح غرفة؛ لذلك لا نعمم هذه النتيجة على كل تدفقات الدخول أو كل الاتصال الشبكي الأونلاين.

#### 21.15.3 ما أثبته هذا التشغيل وما لم يثبته

**مثبت في هذا التشغيل:**
- التطبيق وصل إلى Title ونجحت مسارات Setup وWatch وDeck Editor وSettings وSolo Phaser/OCG duel.
- لم تُرسل account/auth API calls في مجموعة Boot/local/Deck Editor/Solo المراقبة.
- حصلت external card-image requests في مجموعة `local`، وكذلك 8 في شاشة Multiplayer.
- دخول Multiplayer جلب leaderboard/account وبلداً من `api.country.is`.
- لم تُطلب Google Analytics/GTM/Google Fonts في المسارات المختبرة، وحُمّلت Tektur/Cairo من same-origin `/fonts/` بنجاح.
- لم يُرصد WebSocket خارجي في هذا السيناريو؛ الاتصالات المسجلة كانت Vite HMR محلية.

**غير مثبت / لم يُختبر فعلياً هنا:**
- الاختبار وصف Network recording بأنه **observational**: يسجل الطلبات ولا يحظرها. لذلك لا يثبت نجاح أي مسار عند انقطاع الإنترنت.
- YouTube IFrame API كان **stubbed** عبر `window.YT.Player` داخل test؛ الاختبار يغطي callback/error handling ولا يشغّل YouTube أو يقيس الاتصال الحقيقي.
- تطبيق الاختبار يعمل في Vite dev، و`src/monitoring.ts` يتجاوز Sentry عندما `import.meta.env.PROD` غير مفعّل؛ لذلك هذا التشغيل لا يثبت سلوك Sentry في Production.
- الاختبار يهيئ localStorage من الصفر ولا يفعّل خيار Holograms؛ لذا لا يغطي طلب `ygopro.online`/wsrv للهولوغرام.
- لم يفتح GIF picker/بحث KLIPY أو يعرض مكتبة GIF في هذا المسار.
- لم يدخل اللاعب إلى Lobby الحقيقي، ولم ينشئ/ينضم إلى Private Room، ولم يبدأ Watch/Spectator network؛ لذلك لا نستخدم WebSocket المحلي المسجل كدليل Nostr/Trystero.
- CI #1321 شغّل `test-worker-relay` المحلي في خطوة مستقلة؛ هذا يثبت مسار Worker/relay المحلي ضمن حدود الاختبار، وليس اتصال الإنترنت العام أو TURN الحي.
- اختبارات TURN العامة وNostr العامة موجودة في workflows منفصلة؛ نجاح Worker Relay المحلي لا يحل محلها، ولا تبرهن أي منها على Offline.

#### 21.15.4 تحديث مصفوفة تغطية الشبكة

| السيناريو | دليل runtime المتاح | الاعتماد الخارجي المثبت | هل جرى الحظر/اختبار Offline؟ |
|---|---|---|---|
| Boot / Title | CI #1321 App Routes | لا account/auth، ولا Google/GTM/Google Fonts في المسار؛ توجد طلبات صور في مجموعة local العامة لا يمكن إسنادها لهذه الشاشة وحدها | **لا** |
| Setup / Watch selector | CI #1321 route assertions | لم يُفصل كل طلب حسب الشاشة | **لا** |
| Deck Editor | CI #1321 route assertions + DeckEditor tests | صور بطاقات ضمن مجموعة local؛ لا account/auth API | **لا** |
| Solo / Phaser OCG duel | CI #1321 بدأ مبارزة محلية حقيقية | صور full/cropped ضمن مجموعة local؛ لا account/auth API | **لا** |
| Settings + reload | CI #1321 | الخطوط/المؤثرات المحلية؛ الاختبار لم يمنع الشبكة | **لا** |
| Multiplayer entry | CI #1321 | 8 full-card images + `api.country.is` + `/api/leaderboard` و`/api/me` | **لا** |
| Public Lobby / Nostr | source audit + public Nostr workflow منفصل | relays حية | لا ينطبق على Offline؛ لم يختبره App Routes |
| Private Room / Spectate / TURN | source audit + External TURN workflows منفصلة + local Worker integration | TURN/relays/WebRTC | لا ينطبق على Solo؛ لم يختبره App Routes |
| YouTube Music | مصدر + stub callback test | YouTube عند التشغيل الفعلي | **لا يوجد تشغيل حقيقي في CI #1321** |
| Sentry Production | مصدر فقط في هذا الجرد | Sentry في production عند الأحداث المسجلة | **غير مغطى بـVite dev route test** |
| Hologram ON | مصدر فقط | YGOPro.online عبر wsrv | **غير مغطى** |
| GIF search/render | مصدر فقط | KLIPY/GIPHY | **غير مغطى** |

#### 21.15.5 القرار العملي بعد هذا الدليل

1. **صور البطاقات المحلية أول مورد يجب أن يُعالج بعد إغلاق الجرد**؛ لأن اتصالها الخارجي حدث أثناء مجموعة استخدام محلية حقيقية في CI، وليس فقط في أداة الصيانة.
2. نحتاج تعديل أداة تسجيل الشبكة مستقبلاً لتقسيم `requestCaptureMode` إلى أسماء أدق، مثل: `boot`, `title`, `deck-editor`, `solo-duel`, `settings`, `multiplayer-entry`, `lobby`, `private-room`, `watch`, `music`, `holograms`, `gif-picker`.
3. بعد ذلك يضاف وضعان منفصلان: **observe** لحصر الطلبات، و**deny-external** لمنع أي origin غير localhost/same-origin مع الاحتفاظ بقائمة الطلبات المحظورة والـinitiator والنتيجة.
4. يجب ألا يفعّل deny-external السيناريو الأونلاين ويحوّله إلى PASS كاذب؛ نختبر Offline Solo/Deck Editor بشكل مستقل، ثم نتأكد أن Online screens تعرض fallback/رسالة واضحة عند منع الشبكة.
5. لا نبدأ توفير ملفات الصور أو الموسيقى أو الهولوغرامات من مصادر خارجية لمجرد أن الطلب شوهد؛ يبقى إثبات الترخيص والمصدر/النسخة وحالة كل passcode شرطاً سابقاً للتوفير.

**حالة الإثبات بعد هذه الإضافة:** RUNTIME OBSERVATION AVAILABLE / LOCAL FLOWS STILL EMIT EXTERNAL CARD-ART REQUESTS / NETWORK-DENIAL NOT RUN. هذا يرفع درجة اليقين في جرد صور البطاقات، لكنه لا يغلق مرحلة الجرد؛ الخطوة المتبقية هي recorder أدق حسب الشاشة ثم network-denial فعلي، وبعدها provenance/license reconciliation.


### 21.16 مطابقة شكل روابط الصور مع دوال التحميل الفعلية

تمت مطابقة URL المسجلة في Job #1321 مع مصدر تكوينها داخل الشيفرة:

| شكل الطلب | دالة/ملف التنفيذ | الاستخدام |
|---|---|---|
| `.../images/cards/<passcode>.jpg&w=320&output=webp` | `src/app/dom.ts` → `cardSrc()`; الافتراضي `CARD_BASE` في `src/ui/animeCard.ts` | صورة البطاقة الكاملة في النمط الرسمي، مع proxy resize/re-encode. |
| `.../images/cards_cropped/<passcode>.jpg&w=420&output=webp` | `src/app/dom.ts` → `artSrc()`، حيث `CROPPED_BASE` مشتق من `CARD_BASE` | artwork مربع/مقصوص لبطاقات Anime والعرض داخل واجهة الويب. |
| `.../images/cards_cropped/<passcode>.jpg` دون حجم | `src/ui/cardLoader.ts` عند `animeCards() === true`؛ ويستخدم `src/ui/fieldMat.ts` الأساس cropped أيضاً | تحميل Phaser textures لنمط Anime أو صورة Field Mat بحسب initiator؛ لا يمكن فصل الحالتين من سجل #1321 الحالي وحده. |

- اختبار #1321 غيّر إعداد `arcana-duel.card-style` إلى `anime`، وأعاد تحميل التطبيق، ثم شغّل مبارزة Phaser ثانية؛ لذا نمط Anime ليس احتمالاً نظرياً فقط في سياق الاختبار. لكن لأن `requestCaptureMode` بقي `local` خلال كل هذه المراحل، لا يمكن نسبة كل 26 cropped requests حصراً إلى Deck Editor أو Duel أو Field Mat من السجل الحالي.
- `src/ui/animeCard.ts` يؤكد أن إطارات Anime وظهره ورموزه المحلية داخل `assets/cards/anime/`، بينما artwork المربع يأتي من مصدر `ygoprodeck cards_cropped` الخارجي. أي إن وجود إطارات Anime محلية لا يعني أن نمط Anime يعمل Offline.
- `src/ui/cardLoader.ts` يختار `CROPPED_BASE` في Anime mode و`CARD_BASE` في النمط الرسمي، ثم يحول الصورة إلى Phaser Canvas texture ويحتفظ بها في LRU؛ كاش الذاكرة لا ينشئ ملفاً دائماً ولا يمنع طلباً جديداً بعد cold start.
- `src/ui/fieldMat.ts` يشترك في مسار الصور المقصوصة مع Anime، ولذلك يجب أن يتضمن الـasset manifest حقولاً منفصلة: `full_card`, `cropped_card_art`, و`field_mat_art` حتى إن اشتركت بعض passcodes أو ملفات المصدر.
- لا يجوز دمج full/cropped كملف واحد في Manifest: لكل مسار استخدام وأبعاد وتحويل/قص مختلف، وقد يحتاج المستخدم الاثنين معاً في نفس المبارزة.

**قرار حزمة الصور:** نحتاج manifest مزدوج الوجوه للبطاقات المدعومة: full art للنمط الرسمي وcropped art لنمط Anime/Field Mat، مع passcode وalias وtoken/alt-art provenance، ولا ننزّل إلا المطلوب بعد اكتمال مصدر/ترخيص كل فئة.


### 21.17 تحسين أداة رصد الطلبات حسب الشاشة — تغيير اختباري فقط

بعد كشف أن تقرير #1321 يجمع Boot/Title/Setup/Deck Editor/Solo تحت تسمية `local` واحدة، تم تحديث أداة الرصد نفسها دون تغيير التطبيق:

- الملف: `scripts/test-app-routes-browser.mjs`.
- Commit الأداة: `0f613f2c0d074f55d4452bfc7822651a83f36acc`.
- أصبح `requestCaptureMode` يميز Boot/Title وSetup وWatch وMultiplayer entry وDeck Editor من Title/Setup وDebug وSettings وإعادة التحميل وSolo Setup/Duel الأول والثاني.
- أضيف `requestCaptureScope` مستقلاً (`local` أو `online`) كي لا يعتمد تصنيف API على أسماء الشاشات، وتُحفظ هذه القيمة مع كل HTTP/WebSocket record.
- أضيف `externalRequestSummary` لتلخيص العدد حسب mode والمضيف ونوع المورد، مع الاحتفاظ بالسجلات الخام وframe URL.
- بقيت السياسة `observe-only`: لا يتم حظر الطلبات. لم نضف assertions تتوقع انعدام الصور الخارجية قبل توفير الصور محلياً، كي لا نصنع PASS/FAIL غير صحيح في هذه المرحلة.

#### حالة CI #1322 — مكتمل بنجاح

- [CI #1322 / run 50376159946](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50376159946)
- Head الذي اختبره التشغيل: `0f613f2c0d074f55d4452bfc7822651a83f36acc`.
- حالة الـworkflow: `completed / success`، وجميع خطوات Job `Node 24 · OCGCore · CPU · build · manifest` انتهت بنجاح.
- نجح كذلك Detect source changes وProject Control validation.
- نجحت اختبارات Unit وSelf-check وOCGCore/duel integration وseeded fuzz وCPU benchmark وProduction build واختبارات المتصفح وPhaser card-image loader وLocal Worker Relay/Trystero/WebRTC وملفات التغطية.
- تم استخراج `externalRequestSummary` من سجل `test-app-routes-browser.mjs` نفسه؛ التفاصيل حسب الشاشة موثقة في القسم 21.18 أدناه.
- هذا تغيير في اختبار التدقيق فقط؛ لا تغيير في ملفات الإنتاج، ولا في `main`، ولا تنزيل موارد، ولا حظر اتصالات.

**الخطوة التالية بعد نجاح #1322:** استخدام التقرير المفصل لتحديد الاتصالات حسب كل شاشة على حدة، ثم تصميم network-denial diagnostic مستقل. لا نجمع مخرجات الرصد والحظر في اختبار واحد يجعل فشل اتصال اختياري يبدو كفشل في المحرك.


### 21.18 نتائج الرصد الفعلية حسب الشاشة — CI #1322

تمت قراءة `externalRequestSummary` مباشرة من سجل Job رقم `155415671922` في CI #1322، بعد اكتمال التشغيل بنجاح. هذا هو أول قياس في هذه الجولة يفصل الطلبات الخارجية بحسب أسماء الشاشات/المراحل بدلاً من تجميعها تحت `local`.

#### 21.18.1 الملخص الكلي

- إجمالي الطلبات الخارجية المسجلة: **196**.
- مضيفا الطلبات الوحيدان في هذا السيناريو: `wsrv.nl` و`api.country.is`.
- `wsrv.nl`: **195 طلب صورة**؛ وهو proxy لصور `images.ygoprodeck.com`، ويشمل مسارات الصور الكاملة والمقصوصة بحسب وضع البطاقة.
- `api.country.is`: **طلب واحد** لمعرفة الدولة عند دخول مسار Multiplayer.
- إذن هذا التشغيل لم يكشف مضيفاً خارجياً ثالثاً ضمن المسارات التي زارها؛ ولا يعني ذلك أن بقية الميزات أو جميع أوضاع التطبيق لا تستخدم مضيفين آخرين.

#### 21.18.2 الطلبات بحسب الشاشة/المرحلة

| الوضع المسجل في الاختبار | إجمالي الطلبات | التفصيل |
|---|---:|---|
| `boot-title` | 8 | 8 صور من wsrv.nl |
| `setup` | 9 | 9 صور |
| `setup-history` | 16 | 16 صورة |
| `watch-selector` | 8 | 8 صور |
| `multiplayer-entry` | 9 | 8 صور + طلب دولة واحد من api.country.is |
| `deck-editor-from-title` | 64 | 64 صورة |
| `setup-after-edit` | 8 | 8 صور |
| `debug-screen` | 47 | 47 صورة |
| `boot-after-reload` | 8 | 8 صور |
| `solo-setup-first` | 1 | صورة واحدة |
| `solo-duel-first` | 9 | 9 صور |
| `solo-duel-second` | 9 | 9 صور |
| **الإجمالي** | **196** | **195 صورة + طلب دولة واحد** |

الشاشات/المراحل التي لم تظهر في هذا الملخص لم تُسجّل طلباً خارجياً أثناء هذه الرحلة المحددة، وهذا لا يثبت أنها لا يمكن أن تطلب مورداً في حالة تفاعلية أخرى أو مع إعداد مختلف.

#### 21.18.3 ما الذي تعنيه النتيجة بالنسبة إلى Offline؟

1. اعتماد الصور الخارجية ليس محصوراً بصفحة المحرر أو وضع Multiplayer؛ فقد ظهرت طلبات في Boot/Title وSetup وWatch وDeck Editor وDebug، وكذلك في مساري Solo اللذين فتحهما الاختبار.
2. أكبر مجموعة في هذه الرحلة كانت `deck-editor-from-title` بعدد 64 طلباً، تليها `debug-screen` بعدد 47. لذلك يجب أن يغطي تجميع الصور كل الشاشات التي تعرض البطاقات، لا شاشة المبارزة وحدها.
3. سجلت مبارزتا Solo طلبات صور (9 في الأولى و9 في الثانية). هذا دليل مباشر على أن Solo لا يزال يعتمد على الشبكة لجلب صور في هذا السيناريو، رغم أن محرك المبارزة والبيانات الأساسية يعملان محلياً.
4. طلب الدولة الوحيد كان في `multiplayer-entry`؛ وهو اعتماد منفصل عن صور البطاقات ويمكن جعله اختيارياً أو استبداله بقيمة افتراضية محلية عند انقطاع الإنترنت.
5. الخطوط المحلية ظهرت من same-origin بمسارات `/fonts/tektur-variable.ttf` و`/fonts/cairo-variable.ttf` و`/fonts/matrix-book.ttf`، وكل الاستجابات المسجلة كانت HTTP 200؛ و`localFontFailures` و`localFontConsoleErrors` فارغتان.
6. `sameOriginServiceRequests` كانت فارغة في هذا السيناريو. هذا متوقع لأن المسار عاد من Multiplayer entry قبل دخول Lobby الفعلي أو إنشاء غرفة؛ لذلك لا نستنتج منه غياب /relay أو /turn في اللعب الجماعي الحقيقي.

#### 21.18.4 حدود الإثبات

- إعداد الرصد بقي `policy: observe-only` و`requestsBlocked: false`. الاختبار لم يمنع الاتصالات ولم يشغّل المتصفح في وضع Offline.
- مرور كل خطوات CI لا يعني أن 196 طلباً نجحت جميعها من حيث المحتوى أو الترخيص؛ الرصد هنا يقيس طلبات الشبكة، واختبارات المحمّل المنفصلة تقيس سلوك texture/error handling.
- لم يتم فتح Lobby/Nostr الفعلي أو Private Room أو Spectator session ضمن App Routes؛ توجد اختبارات منفصلة لمسارات الشبكة المحلية واختبارات أخرى لمقدمي TURN/Nostr، ولا تُدمج نتائجها مع هذا القياس.
- YouTube كان stubbed في اختبار المسارات، وSentry production لم يكن مشمولاً في Vite dev، كما لم تُفعّل Holograms أو GIF picker في هذه الرحلة.
- لا نعتبر أي شاشة Offline-ready حتى يجتاز اختباراً منفصلاً يمنع الشبكة الخارجية فعلياً مع استمرار وظائفها المطلوبة.

#### 21.18.5 قرار الموارد وحقوق الاستخدام

تم تسجيل توجيه صاحب المشروع بأن الأولوية هي تجهيز نسخة شخصية محلية تعمل دون إنترنت، وأن المشروع غير معدّ للتوزيع المقصود. يجب التفريق بين هذا الهدف وبين وجهة الملفات:

- المستودع الحالي **Public**؛ لذلك أي ملف يُضاف إلى GitHub يصبح متاحاً علناً ضمن سجل المستودع، حتى لو لم يتم توزيع اللعبة نفسها.
- الموارد التي تثبت إمكانية إعادة استخدامها أو أن ترخيصها يسمح بالإدراج يمكن إضافتها إلى مسارات المشروع وإدارتها في Git مع توثيق المصدر والترخيص والنسخة وSHA-256.
- الموارد التي لا نعرف ترخيصها أو لا نملك إذناً واضحاً لا تُرفع إلى الفرع العام لمجرد أن الاستخدام شخصي. بدلاً من استبعادها من خطة Offline، تُصنّف ضمن **حزمة محلية شخصية غير متتبعة في Git** (local-only / ignored)، وتبقى خارج commits وGitHub؛ مع تسجيل مصدرها وحالتها وpasscodes والـhash في manifest محلي.
- `license_status=not_verified` لا يعني تلقائياً أن الملف محظور أو غير قانوني؛ معناه أن الدليل غير كافٍ لاتخاذ قرار الإدراج العام. كما أن قول «لن أوزع اللعبة» لا يغيّر كون المستودع العام يتيح تنزيل الملفات الملتزم بها.
- لا نبدأ تنزيل مجموعة الصور الكبيرة عشوائياً قبل تثبيت manifest يميّز `full_card` و`cropped_card_art` و`field_mat_art` وHolograms وavatars، ويعالج alt-art والرموز والبطاقات غير القياسية والتكرارات.
- التصميم المستهدف يجب أن يسمح للنسخة الشخصية بقراءة حزمة الموارد المحلية غير المتتبعة، مع fallback واضح عند نقص ملف، وألا يجعل CI أو مستخدم clone نظيف يفشل بسبب ملفات خاصة غير موجودة لديه.

**الحالة بعد CI #1322:** per-screen network observation = PASS؛ إجمالي 196 طلباً خارجياً في السيناريو المراقب؛ Offline/network-denial = NOT TESTED؛ full external feature coverage = OPEN؛ asset provenance/license reconciliation = OPEN. أضيف اختبار حظر خارجي منفصل في CI #1324، لكن تشغيله لم يصل إلى الاختبار بسبب فشل اتصال GitHub runner؛ التفاصيل في 21.19.


### 21.19 تشخيص منع الاتصالات الخارجية وخطة الحزمة الشخصية

#### 21.19.1 تنفيذ الاختبار التشخيصي

أُضيف وضع ثانٍ إلى `scripts/test-app-routes-browser.mjs` دون تعديل كود الإنتاج:

- الوضع الاعتيادي يظل `APP_NETWORK_POLICY=observe-only`، ويحفظ `reports/app-routes-browser-e2e.json`.
- الوضع التشخيصي يُفعّل عبر `APP_NETWORK_POLICY=deny-external-http` ويحفظ `reports/app-routes-network-denied.json`.
- في هذا الوضع، يعترض Playwright طلبات HTTP/HTTPS التي تخرج عن origin التطبيق ويوقفها باستخدام `route.abort('internetdisconnected')`، ويسجل الشاشة الحالية وscope والطريقة والرابط ونوع المورد.
- يضيف التقرير قائمة `blockedExternalRequests` و`externalResponses`، ويتحقق من اعتراض كل محاولة HTTP/HTTPS مرصودة ومن عدم وصول أي استجابة HTTP/HTTPS خارجية.
- نطاق هذا الاختبار **لا يشمل حظر WebSocket**؛ التقرير يوضح ذلك صراحة، ولا يُسمح بتسميته اختبار Offline كاملاً قبل إضافة حظر/اعتراض WebSocket واختبار service-worker/cache إن أُضيف لاحقاً.
- أضيفت خطوة CI تشخيصية باسم `Diagnose local app routes with external HTTP denied` مع `continue-on-error: true` حتى لا يصبح غياب مورد اختياري أو فشل صورة خارجية سبباً لإخفاء نتيجة بوابة المحرك الأساسية. تُرفع ملفات JSON والصورة التشخيصية كـartifact عند إنتاجها.

#### 21.19.2 نتيجة CI #1324

- [CI #1324 / run 50377993258](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50377993258).
- تم تنفيذ ثلاث محاولات للوظيفة الأساسية، لكن لم يصل أي منها إلى اختبارات التطبيق:
  1. المحاولة الأولى وصلت إلى `prepare:ocgcore` ثم فشل `git fetch` لمصدر `ProjectIgnis/CardScripts` بسبب تعذر الاتصال بـ`github.com:443`.
  2. إعادة التشغيل الثانية فشلت عند Checkout المستودع نفسه بسبب `HTTP/2 stream ... CANCEL` و`early EOF` ثم فشل اتصال GitHub.
  3. إعادة التشغيل الثالثة فشلت أيضاً عند Checkout بسبب `early EOF` ثم استجابات HTTP 503 من GitHub.
- نجح Project Control validation وDetect source changes، لكن لم يبدأ Node أو `npm ci` أو إعداد OCGCore في آخر محاولتين، ولم تُنفذ خطوة `Diagnose local app routes with external HTTP denied`.
- النتيجة: **CI INFRASTRUCTURE / NETWORK FAILURE — DENIAL DIAGNOSTIC NOT EXECUTED**. هذا ليس PASS ولا FAIL لاختبار Offline ولا دليلاً على عيب في OCGCore أو كود الحظر.
- لا نكرر المحاولات بلا نهاية؛ يعاد التشغيل عندما تكون GitHub Actions مستقرة أو عند تشغيل مجموعة الاختبارات من بيئة محلية مجهزة ببيانات OCGCore pinned.

#### 21.19.3 خريطة بقية موارد Runtime من مراجعة الشيفرة

| المورد | المصدر/المسار الحالي | التصنيف | أثر انقطاع الإنترنت |
|---|---|---|---|
| موسيقى الخلفية | `src/app/music.ts` → YouTube IFrame API؛ 8 معرفات أغنيات | اعتماد Runtime اختياري | لا توجد مكتبة موسيقى محلية؛ يبقى زر الموسيقى بحاجة إلى مصدر محلي أو إيقاف/رسالة واضحة عند Offline. |
| GIF chat/search | `src/multiplayer/ui.ts`, `src/multiplayer/gifs.ts`؛ KLIPY API و`static.klipy.com` وGIPHY CDN | Multiplayer / اختياري | البحث وGIFs المحادثة لا يعملان دون اتصال؛ قائمة GIF المضمنة ما زالت URLs خارجية وليست ملفات محلية. |
| الصور الرمزية | `src/multiplayer/profile.ts`؛ YGOPro.online avatars وDiscord CDN وwsrv.nl | Multiplayer / اختياري | استخدم صورة افتراضية محلية أو الوجوه المحلية الموجودة، ولا تجعل الصورة شرطاً لدخول Solo. |
| أعلام الدول | `flagsapi.com` و`flagcdn.com` | Multiplayer / اختياري | يمكن توفير أعلام ثابتة محلياً أو إخفاء العلم عند غياب الملف؛ لا يؤثر على المبارزة المحلية. |
| تحديد الدولة | `api.country.is`، مع تخزين الاختيار في localStorage | Multiplayer / اختياري | الدالة تعيد undefined عند تعذر الخدمة؛ الأفضل اعتماد «غير محدد» محلياً دون إعادة محاولة مزعجة. |
| Holograms | `src/scenes/DuelScene.ts` → wsrv.nl → `ygopro.online/assets/holograms/<passcode>.png` | تأثير اختياري داخل المبارزة | عند تفعيل الخيار يعتمد على صورة خارجية؛ في Offline يجب تحميل ملف محلي أو الرجوع لوجه البطاقة العادي بلا خطأ. |
| مؤثرات SFX | `assets/sfx/` وتُحمّل من same-origin `/sfx/` | محلي بالفعل | لا تحتاج اتصالاً خارجياً ضمن التطبيق المعبأ. |
| الخلفيات وShaders | `src/ui/fieldMat.ts` وملفات FX | محلي جزئياً | الـshader procedural محلي، لكن Field Mats التي تستعمل passcode تجلب cropped card art خارجياً؛ يجب إدراج هذه الصور في manifest المحلي. |
| الخطوط | `assets/fonts/` | محلي بالفعل | Cairo/Tektur لهما OFL ضمن الأصول؛ Matrix وStone يحتاجان استكمال إثبات الترخيص/المصدر. |
| صور البطاقات | `src/app/dom.ts`, `src/ui/animeCard.ts`, `src/ui/cardLoader.ts` | اعتماد أساسي في Solo/Deck Editor | يجب توفير full وcropped art محلياً كل على حدة؛ وهذا أول بند توفير بعد إتمام manifest. |
| Core والبيانات | OCGCore WASM + `ocgcore/duel.json.gz` من origin التطبيق؛ مصادر البناء pinned عبر GitHub | وقت البناء/تجهيز نسخة التطبيق + Runtime local bundle | المبارزة ممكنة محلياً بعد بناء حزمة كاملة متطابقة؛ أما build جديد من clone نظيف فيحتاج المدخلات أو اتصال التنزيل. |
| Multiplayer Relay / TURN / Account / OAuth / Leaderboard | Worker/Cloudflare وNostr relays وDiscord | خدمات أونلاين وليست assets | تبقى Online فقط؛ لا نحاول «تخزينها» كملفات، بل نعزلها عن Solo ونوفر حالة Offline مفهومة. |
| Sentry | `src/monitoring.ts` مع PROD guard | Telemetry خارجي | ينبغي أن تكون telemetry اختيارية ولا تعطل اللعب؛ تحتاج Production network test منفصل أو تعطيلها في وضع Offline. |

#### 21.19.4 تصميم حزمة Offline الشخصية المقترح — لم يُنفذ بعد

أكد فحص `vite.config.ts` أن Vite يعيّن `publicDir: 'assets'`؛ أي إن أي ملفات في `assets/` تذهب إلى مسارات public في الناتج المبني. كما أن `.gitignore` الحالي لا يحتوي حتى الآن على قاعدة لحزمة صور Offline الشخصية.

التصميم المقترح:

- مجلد شخصي غير متعقب: `assets/offline-private/`، وتضاف قاعدة `/assets/offline-private/` إلى `.gitignore` قبل وضع ملفات فيه.
- صور البطاقات الكاملة: `assets/offline-private/images/cards/<passcode>.jpg`.
- صور Anime/cropped: `assets/offline-private/images/cards_cropped/<passcode>.jpg`.
- إعداد البناء المحلي: `VITE_CARD_IMAGE_BASE=/offline-private/images/cards/`. وبما أن `CROPPED_BASE` مشتق باستبدال `/cards/` بـ`/cards_cropped/`، سيشير تلقائياً إلى مجلد الصور المقصوصة المقابل.
- عند تشغيل `vite build` محلياً، ينسخ Vite محتويات `assets/offline-private/` إلى `dist/offline-private/`؛ يجب التحقق عملياً من هذا في اختبار build مع pack مصغر قبل اعتماد التصميم.
- يبقى clone نظيف أو CI بلا هذه الملفات قادراً على build والاختبارات؛ الحزمة الشخصية لا تكون شرطاً لنجاح CI أو لتشغيل البنية الأساسية. لكن يجب أن يظهر fallback محلي معروف عند فقد صورة، لا placeholder مكسور أو طلباً خارجياً صامتاً.
- يحتفظ Manifest شخصي خارج Git بمسار كل ملف ومصدره وpasscode والفئة وSHA-256 وحالته (verified / not_verified / permission_required / unavailable). لا نضع ملفات الصور الشخصية نفسها أو روابط التنزيل الخاصة غير اللازمة في مستودع عام.
- لاحقاً يُضاف خيار يربط Offline pack بالـapp فقط عند وجوده، ويُعطّل resolver الخارجي في وضع Offline الصريح؛ هذا يحتاج تغييرات إنتاج واختبارات منفصلة، ولم يُنفذ في هذا التدقيق.

هذه الطريقة تحقق هدف الاحتفاظ الشخصي بالموارد غير المحسومة دون إسقاطها من خطة الحزمة، وتحول دون رفعها إلى مستودع Public بالخطأ. إذا تغيرت رؤية المشروع وأردت حفظها على GitHub، فالقرار المنفصل هو جعل المستودع خاصاً ومراجعة شروط كل مصدر؛ الخصوصية لا تعني بحد ذاتها وجود ترخيص.

#### 21.19.5 ترتيب تنفيذ مرحلة توفير الموارد بعد إغلاق الجرد

1. إنهاء وتثبيت manifest passcodes/aliases، ثم توفير full-card وcropped-card art محلياً وفحص الحجم/التكرارات/الملفات المفقودة. هذا أعلى أولوية لأن CI #1322 رصد صوراً خارجية في Solo وDeck Editor وSetup وBoot.
2. توحيد Field Mat art مع صور cropped ذاتها عندما يكون passcode نفسه؛ والإبقاء على procedural mats محلية.
3. توفير Holograms محلياً كطبقة اختيارية مع fallback إلى البطاقة العادية؛ لا ينبغي أن تمنع المبارزة عند عدم وجودها.
4. تثبيت OCGCore WASM وCore data وCDB/Lua/locales ضمن build pack قابل لإعادة البناء والتحقق من revisions/hashes.
5. المحافظة على الخطوط والمؤثرات المحلية والتحقق من تراخيص Matrix/Stone؛ ثم قرار موسيقى محلية أو تعطيل YouTube افتراضياً في وضع Offline.
6. موارد Lobby الاختيارية: avatars/flags/GIFs محلية أو fallback ثابت؛ لا تؤخر اكتمال Solo.
7. فصل الخدمات الشبكية والأدوات telemetry في طبقة Online مستقلة مع حالات فشل واضحة.

**الحالة بعد 21.19:** per-screen observation = PASS؛ HTTP(S) denial test = IMPLEMENTED BUT NOT EXECUTED بسبب GitHub runner network/503؛ WebSocket denial = NOT IMPLEMENTED؛ full Offline = NOT PROVEN؛ local-only asset pack layout = PROPOSED, NOT IMPLEMENTED؛ production code changes = NONE.


### 21.20 تدقيق تفصيلي لملف Card Coverage — هوية الصور الفعلية

تم تنزيل وفتح artifact `card-coverage-manifest` من CI #1322 بدلاً من الاعتماد على مقتطفات السجل فقط:

- Artifact ID: `17263505630`.
- الحجم المضغوط: `2,634,573 bytes`.
- SHA-256 للـartifact ZIP: `9a9493d9b7bd83e4fea85621ed2390acf070c45f0f49747714e48ac06977688d`.
- الملف `card-coverage-manifest.json` داخل ZIP حجمه غير مضغوط `7,806,825 bytes)، ووقت التوليد `2026-12-18T19:57:58.766Z`.
- هذا artifact هو خرج CI #1322 عند head `0f613f2c0d074f55d4452bfc7822651a83f36acc)، لا snapshot من الرأس الأحدث بعد تغييرات التوثيق.

#### 21.20.1 العدد الحقيقي لهويات الصور

| القياس | العدد | التفسير |
|---|---:|---|
| سجلات manifest | 3,208 | جميع معرفات البطاقات/الرموز من مصادر catalog |
| سجلات البطاقات | 3,171 | غير الرموز |
| سجلات Tokens | 37 | مفصولة عن بطاقات الـDeck العادية |
| سجلات لديها passcode | 3,201 | تتضمن سجلات بطاقات مكررة الهوية |
| passcodes فريدة | **3,198** | هذا هو عدد ملفات الوجه الأساسية المرشحة لكل variant |
| سجلات بلا passcode | 7 | لا نبني لها URL تلقائياً ولا نخمن رقماً |
| سجلات ذات تطابق ملف محلي بالاسم | 3 | كلها صور آلهة Anime أدناه، وليست مكتبة الوجوه العادية |
| سجلات بلا تطابق ملف محلي | 3,205 | لا يوجد ملف local match في الشجرة التي فحصها CI |

إذن لا ننزّل 3,201 ملفاً لأن هذا عدد سجلات passcode، بل نبني قائمة إزالة تكرار من **3,198 هوية passcode فريدة**. ولا نخلط معها 174 alternate-art passcodes حتى لا ننشئ نسخاً مكررة لا يستخدمها عارض البطاقات الحالي.

#### 21.20.2 سجلات passcode المكررة — سببها معروف

| passcode | السجل الأساسي | السجل القديم/البديل | قرار الهوية |
|---|---|---|---|
| `76792184` | `ygo_104727 — Black Magic Ritual` | `ygo_720 — Dark Magic Ritual` | معرف قديم يحوّل إلى الأساسي |
| `29762407` | `ocg_29762407 — Temple of the Kings` | `ygo_105231 — Cathedral of Nobles` | معرف قديم يحوّل إلى الأساسي |
| `89194033` | `ocg_89194033 — Mystical Beast of Serket` | `ygo_105242 — Mystical Beast Serket` | معرف قديم يحوّل إلى الأساسي |

هذه الحالات الثلاث معروفة أصلاً في `CARD_ID_ALIAS_TO_CANONICAL` في `src/ocgcore/catalog.ts`. ليست ثلاث صور مختلفة يجب تنزيلها؛ إنها ثلاثة تكرارات للسجل/الاسم التاريخي لنفس passcode.

#### 21.20.3 Alternate artwork passcodes — كيف يتعامل معها المشروع

- `src/data/passcodeAliases.ts` يحتوي **174 مفتاح alternate-art passcode** تشير إلى **102 passcode canonical targets**.
- `src/data/deckCodes.ts` هو المستهلك لـ`PASSCODE_ALIASES` عبر `cardForPasscode()` أثناء استيراد `.ydk` و`ydke://`.
- `src/data/cardImages.ts` و`cardImagePasscode()` لا يستخدمان خريطة alternate-art مباشرة؛ بطاقة الـDeck بعد حل الاستيراد تصبح معرف catalog canonical ثم يُحمّل لها passcode الأساسي.
- اختبار `tests/engine/deckCodes.test.ts` يثبت أن الاستيراد يقبل بعض alternate artwork passcodes ويحولها إلى بطاقة اللعبة المطابقة؛ لكنه لا يثبت أن اختيار artwork البديل نفسه يُحفظ كـvariant مستقل داخل Deck أو أن الصورة البديلة ستظهر بعد الاستيراد.
- لذلك، في الحزمة Offline التي تطابق سلوك البرنامج الحالي، ننزّل الوجه القياسي لكل واحد من الـ3,198 passcodes الفريدة، ونحتفظ بقائمة الـ174 aliases لتفسير ملفات Deck المستوردة. لا ننزّل 174 ملفاً إضافياً ما لم ننفذ لاحقاً ميزة حفظ/عرض art variant مستقلة.

#### 21.20.4 البطاقات السبعة التي لا تملك passcode — لا تخمين

| ID | الاسم | سبب عدم دخولها قائمة تنزيل صور passcode |
|---|---|---|
| `ygo_106959` | Armament of the Lethal Lords | موجودة في runtime catalog لكنها ضمن `NO_DUEL_DATA`، وCDB row غير موجود |
| `ygo_1903` | Glory of the King's Hand | YGO catalog فقط، غير موجودة في runtime catalog، ولا تطابق CDB |
| `ygo_1901` | Kuriboh | سجل YGO قديم غير runtime؛ لديه name-only CDB candidate فقط ولا نملك passcode دقيقاً لهذا السجل |
| `ygo_1910` | Obelisk the Tormentor | سجل YGO قديم غير runtime؛ هناك معرفات God خاصة قابلة للعب في runtime بمعرفات/passcodes أخرى |
| `ygo_1911` | Slifer the Sky Dragon | سجل YGO قديم غير runtime؛ هناك معرف God runtime منفصل |
| `ygo_1912` | The Winged Dragon of Ra | سجل YGO قديم غير runtime؛ هناك معرف God runtime منفصل |
| `ygo_2068` | Thousand Dragon | YGO catalog فقط، غير موجودة في runtime catalog؛ name-only match لا يكفي لاشتقاق passcode |

هذه السجلات ليست سبباً لإضافة أرقام تقديرية. نعالجها كـlegacy/source-only أو no-duel-data ونترك fallback البطاقة الخلفية إلى أن يظهر دليل passcode صحيح من المصدر المثبت.

#### 21.20.5 لماذا لا تُعد صور Gods الثلاث Offline-ready رغم وجود ملفاتها؟

الـmanifest يسجل ثلاثة filename matches:

- `10000000` → `assets/cards/anime/gods/10000000.webp` (Obelisk).
- `10000020` → `assets/cards/anime/gods/10000020.webp` (Slifer).
- `10000010` → `assets/cards/anime/gods/10000010.webp` (Ra).

لكن مطابقة اسم الملف لا تعني أن مسار التحميل الحالي يستطيع العمل عند حظر الإنترنت:

1. `src/ui/cardLoader.ts` يستدعي `waitForCardImage()` على `CARD_BASE` أو `CROPPED_BASE` أولاً. في Anime mode لا يستدعي `animeAssets()` و`paintAnimeCard()` إلا بعد أن يرجع طلب cropped الخارجي `loaded`.
2. `paintAnimeCard()` لديه بالفعل مسار خاص يرسم صورة God المحلية، لكن هذا المسار لا يُستدعى إذا فشل انتظار الصورة الخارجية السابقة.
3. في DOM، `cardSrc()` يعيد `artSrc()` في Anime mode، ثم ينتظر حدث `load` قبل استدعاء painter؛ لذلك الواجهة أيضاً لا تستفيد من ملف God المحلي عند فشل الطلب الخارجي.
4. في Official style، هذه ملفات Anime artwork وليست full official-card images، ولا توفر صورة الوجه المطلوبة لذلك النمط.

**النتيجة:** الثلاثة موارد محلية حقيقية لستايل Anime، لكنها ليست إثباتاً على Offline support. تحتاج معالجة إنتاجية خاصة: تحميل `animeAssets()` أولاً، ثم السماح لـGod painter بإنتاج texture دون network image request، وإضافة اختبار يمنع الإنترنت ويثبت بقاء God card مرئية. لم نطبق هذا الإصلاح بعد.

#### 21.20.6 قائمة الصور التي ينبغي توفيرها

| Variant | العدد | الاستخدام |
|---|---:|---|
| `full_card` | 3,198 passcodes فريدة | Official card style في القوائم وPhaser |
| `cropped_card_art` | 3,198 passcodes فريدة | Anime style وواجهة رسم البطاقة |
| `field_mat_art` | 36 Field Mat passcodes | خلفية Field Mat المتحركة؛ قد تتشارك صوراً مع cropped card art لكن يجب تدقيقها كاستخدام مستقل |
| `procedural_field_mat` | 3 Field Mats | مشاهد GLSL محلية لا تحتاج إلى صورة بطاقة |
| `anime_god_card` | 3 ملفات موجودة | ملفات God المحلية الحالية، مع إصلاح المسار قبل احتسابها Offline |
| `no_passcode` | 7 سجلات | لا تنزيل تلقائي؛ fallback/مراجعة يدوية |

**تصحيح عددي:** `src/ui/fieldMat.ts` يحتوي إجمالاً **39 Field Mat**: 36 تعريفاً ذا passcode وثلاثة مشاهد procedural. بعض الفقرات الأقدم في هذا التقرير ذكرت 36 إجمالاً/33 ذات passcode؛ كانت أرقاماً غير صحيحة وتم تصحيحها هنا وفي المواضع السابقة.

**نتيجة مطابقة الـpasscodes:** قارنت مجموعة الـ36 Field Mat passcodes مع مجموعة الـ3,198 passcodes الفريدة المستخرجة من CI #1322. النتيجة: **36/36 موجودة بالفعل في مجموعة البطاقات، و0 خارجها**. لذلك لا يلزم تنزيل مجموعة Field Mat مستقلة؛ ستستخدم الماتات ملفات `cropped_card_art` نفسها بعد تنزيلها والتحقق منها. تظل قائمة Field Mat مستقلة فقط لربط الاسم/التأثير بالـpasscode الصحيح، ولتأكيد أن تحميل الخلفية يعمل دون اتصال.

- يمكن أن تتشارك `field_mat_art` ملفات `cropped_card_art` إذا كان passcode متطابقاً، لكن قائمة Field Mat يجب أن تبقى منفصلة حتى لا نفقد أسماء الـ36 Field Mats أو حالات passcode غير الموجودة في بطاقة playable catalog.
- اختبار #1322 الخاص بـ`cardLoader` يثبت CORS/404/timeout/reassignment/destroy lifecycle باستخدام PNG fixture حتمية؛ لا يثبت أن 3,198 صورة إنتاجية متاحة من المزود الخارجي أو أنها تحمل المحتوى الصحيح.
- 6 fuzz-observed passcodes خارج manifest (`29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`) تبقى **unmapped**؛ لا نضيفها إلى حزمة الوجوه قبل ربطها بسجلات CDB/runtime card مع إثبات أنها بطاقات مرئية للاعب وليست حالات مخفية في snapshots أو aliases غير ممثلة.

#### 21.20.7 حماية حزمة الاستخدام الشخصي

تم تنفيذ تعديل تحضيري صغير في `.gitignore`:

- Commit: `9bf0d8f29b5568cf1aa534d28b53ef2e9872efd7`.
- تمت إضافة `/assets/offline-private/` تحت تعليق يوضح أنها أصول شخصية لا تُرفع إلى المستودع العام.
- هذا المسار يبقى داخل `assets/` كي يراه Vite باعتباره `publicDir` ويمكن تضمينه في build المحلي، لكنه يتجاهل من Git. لا توجد ملفات شخصية موضوعة فيه الآن.
- إعداد البيئة المقترح لنسختك الشخصية يبقى `VITE_CARD_IMAGE_BASE=/offline-private/images/cards/`؛ و`CROPPED_BASE` يُشتق آلياً إلى `/offline-private/images/cards_cropped/`. لأن `.env.local` مشمول أصلاً في `.gitignore` فلن نحتاج نشر إعدادك الشخصي داخل repository.
- يلزم تنفيذ اختبار build بملف واحد تجريبي لاحقاً لإثبات أن Vite ينسخ `assets/offline-private/` إلى `dist/offline-private/` وأن عنوانَي full/cropped يصلان محلياً؛ لم يُنفذ هذا الاختبار بعد.

**حالة 21.20:** unique passcode set = 3,198 confirmed؛ alias handling = 174 → 102 canonical targets؛ duplicate card IDs = 3 known groups؛ seven no-passcode records separated; three God art filename matches are not yet Offline-capable due current fetch-before-paint logic; image variants plan = full + cropped + field mats; no card images downloaded; public repository protected from accidental tracking of `assets/offline-private/`.


### 21.21 توثيق مصدر صور البطاقات والتمييز بين التخزين والترخيص

تمت مراجعة دليل YGOPRODeck الحالي مباشرة بتاريخ 18 ديسمبر 2026:

- دليل API الحالي هو v7، ويعرض تاريخ تحديث API changelog بتاريخ 3 سبتمبر 2026.
- الدليل يطلب عدم الاستمرار في hotlinking للصور، ويطلب تنزيل الصورة مرة واحدة وتخزينها محلياً؛ كما يحذر من معدل طلبات الصور العالي الذي قد يؤدي إلى حظر IP.
- يحدد ثلاثة مسارات منفصلة: `cards/` للوجه الكامل، `cards_small/` للنسخة الصغيرة، و`cards_cropped/` للـartwork المقصوص. وتحتوي `card_images[]` في استجابة API على `id`, `image_url`, `image_url_small`, `image_url_cropped`، وقد تحتوي أكثر من صورة للـalternate artwork.
- يمنح الدليل Credit لفريق Duelists Unite على cropped artwork.
- تذييل الدليل يذكر أن المعلومات النصية والرسومية المعروضة، بما فيها card images، حقوقها لـ4K Media Inc. التابعة لـKonami، وأن YGOPRODeck ليس منتجاً أو معتمداً من Konami.

المصدر: [YGOPRODeck API Guide — Card Images and Copyright Notice](https://ygoprodeck.com/api-guide/).

**التفسير الذي نعتمده في خطة المشروع:**

1. طلب YGOPRODeck تنزيل الصور وتخزينها بدلاً من hotlinking هو توجيه تشغيلي لاستخدام الـAPI/الخادم وتخفيف الحمل، وليس بحد ذاته ترخيصاً مستقلاً لإعادة توزيع صور Konami أو cropped artwork.
2. لا نستنتج من وجود رابط صورة في API أن إعادة نشر ملف JPG في مستودع عام مسموحة.
3. توضح صفحة دعم Konami الرسمية عن حقوق النشر أن القاعدة العامة لديها أنها لا تمنح العملاء الأفراد إذناً لاستخدام المواد المحمية، بما في ذلك الرسومات والموسيقى والمحتوى الذي تملكه أو ترخصه هي/شركاؤها. الصفحة تطلب الرجوع لموقع اللعبة/المنطقة عند التفاصيل، لذا نسجلها كتحذير عام مهم، لا كفتوى قانونية خاصة بهذا المشروع أو حكم شامل على الاستخدام الشخصي المحلي.
4. المصدر: [KONAMI — Copyrights, Career Opportunities & Goodies](https://eu-support.konami.com/hc/en-gb/articles/9648771731479-Copyrights-Career-Opportunities-Goodies), فقرتا licenses/non-commercial use.
5. لذلك يظل قرار المشروع العملي قائماً: لا نستبعد الملفات من خطة النسخة الشخصية؛ لكن أي ملفات حقوقها غير محسومة توضع في مجلدك المحلي `assets/offline-private/`، ولا تضاف إلى GitHub العام. هذه الحماية تخص عدم نشر الملفات بالخطأ في المستودع، ولا تعني أنها تمنح إذناً قانونياً لعمل نسخ منها أو استعمالها.
6. عند إنشاء manifest التنزيل، نخزن لكل مورد: source URL pattern, canonical passcode, variant, source provider, retrieval timestamp, SHA-256, byte size, verification status, rights/provenance status. ونفصل `provider_instructions=download_and_store` عن `rights_status=not_verified` كي لا يختلط الأمران.

**قرار الصور الآن:** المصدر الحالي مناسب لتحديد URL structure والـvariant mapping، لكن license/provenance status ما زال `not_verified` للبطاقات. لا يبدأ أي تنزيل جماعي إلى المستودع العام. ويمكن لاحقاً تحضير pack شخصي محلي بعد تثبيت قائمة passcodes والـfallbacks مع بقاء الحقوق غير المحسومة موثقة دون ادعاء أنها مرخّصة.


### 21.22 أول إثبات Runtime فعلي لحظر الإنترنت — CI #1325

تم تشغيل وضع `APP_NETWORK_POLICY=deny-external-http` فعلياً بعد استقرار GitHub runner في CI #1325:

- [CI #1325 / run 50381273052](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50381273052).
- Job: `Node 24 · OCGCore · CPU · build · manifest`, ID `155434519624`.
- Head المختبَر: `9bf0d8f29b5568cf1aa534d28b53ef2e9872efd7`.
- الحالة النهائية: **completed / success**؛ كل اختبارات المحرك والبناء والـbrowser وLocal Worker Relay/Trystero integration وملفات التغطية نجحت.
- Artifact: `card-coverage-manifest`, ID `17263353667`, الحجم `3,573,524 bytes`, SHA-256 `f126534a4fdd4835b7f4052981c4aa4af1c2dd2fe4f32dd777dedb4b4451b3cb`.

#### 21.22.1 أرقام اختبار الحظر

| القياس | النتيجة |
|---|---:|
| محاولات HTTP/HTTPS خارج origin التطبيق | **282** |
| الطلبات التي اعترضها Playwright وأوقفها | **282** |
| الاستجابات الخارجية التي وصلت إلى صفحة التطبيق | **0** |
| الصور الخارجية المحظورة | **281** |
| fetch خارجي محظور | **1** (`api.country.is`) |
| سيناريوهات/assertions في التقرير التشخيصي | **35 PASS / 0 FAIL** |
| uncaught page errors | **0** |
| NavigationError في نهاية الرحلة | **غير موجود** |
| account/auth API requests ضمن Boot/DeckEditor/Solo | **0** |

كل محاولات HTTP/HTTPS الخارجية كانت إلى `wsrv.nl` للصور، باستثناء fetch واحد إلى `api.country.is`. لم يتلق التطبيق أية استجابة من هذه المضيفات. نجحت الخطوط المحلية same-origin، ونجح تشغيل OCG duel الحقيقي في السيناريوهين المحليين ثم Resume/Quit والعودة إلى Title.

#### 21.22.2 التوزيع حسب الشاشة في وضع deny-external-http

| شاشة/مرحلة الاختبار | المحاولات المحظورة |
|---|---:|
| Boot / Title | 8 |
| Setup | 9 |
| Setup Browser History | 18 |
| Watch selector | 8 |
| Multiplayer entry | 9 (8 صور + country fetch) |
| Deck Editor من Title | 66 |
| Setup → Edit entry | 22 |
| Deck Editor من Setup | 38 |
| Setup بعد الرجوع من المحرر | 8 |
| Debug | 68 |
| Boot بعد reload | 8 |
| Solo setup الأول | 1 |
| Solo duel الأول | 9 |
| Solo setup الثاني | 1 |
| Solo duel الثاني | 9 |
| **الإجمالي** | **282** |

لاحظ أن عدد الطلبات في وضع الحظر أكبر من 196 في observe-only؛ لأن الطلبات المحظورة لا تنتج cache responses، كما أن رحلة الحظر تضمنت مسار Deck Editor من Setup الذي أعاد فتح قوائم الصور. لا نقارن العددين كاختبار أداء أو كمجموعة طلبات متطابقة؛ كل وضع سجل رحلته الخاصة.

#### 21.22.3 الحكم الدقيق — ماذا أصبح Offline فعلاً؟

**مُثبت في هذا النطاق المحدد:**

- تفتح الشاشات المحلية التي زارها الاختبار دون الحاجة إلى استجابة HTTP خارجية.
- يفتح OCGCore duel حقيقياً في Solo مرتين، وتنجح أوامر Pause/Resume/Quit.
- يستمر Deck Editor والتنقل بين Title وSetup وDebug وWatch في تنفيذ assertions.
- لا تعتمد هذه المسارات على account/auth APIs.
- لا يصل أي رد HTTP/HTTPS خارجي؛ ينجح الاختبار لأن التطبيق يتعامل مع فشل هذه الموارد دون تعليق المسارات أو إسقاط المبارزة.

**غير مثبت بعد، ولا نسمّيه Offline مكتمل:**

- **وجوه البطاقات الكاملة والمقصوصة لا تزال غير محلية في هذا التشغيل.** تم منع 281 محاولة صورة خارجية؛ اختبار المسارات يثبت استمرار التنقل والمبارزة، لكنه لا يشترط أن يكون artwork لكل بطاقة مرئياً. عند فشل التحميل قد تبقى البطاقة بظهرها أو fallback بدلاً من الوجه الحقيقي.
- لم نختبر كل الـ3,198 صورة واحدة تلو الأخرى، ولم نتحقق من صحة/اكتمال/نسخة كل URL.
- لم نحظر WebSocket؛ الحقل في التقرير `websocketConnectionsBlocked=false`. ما ظهر في الاختبار كان Vite HMR على `127.0.0.1` فقط، ولم يفتح Lobby أو Private Room أو Watch session حقيقي.
- YouTube الحقيقي، KLIPY/GIPHY، Holograms، Discord avatars/flags وSentry Production لم تدخل رحلة الحظر هذه.
- لا يوجد دليل بعد على أن نسخة build الشخصية تحتوي pack صور محلياً؛ مجلد `assets/offline-private/` محمي في Git لكن لم توضع فيه ملفات ولم يُختبر بناء fixture منه.

**الحكم:** local route + OCGCore Solo execution under external HTTP(S) denial = **PASS, bounded coverage**. Full visual Offline card artwork = **NOT READY**. WebSocket/full feature offline = **NOT TESTED**.

#### 21.22.4 الخطوة الإنتاجية التالية بناءً على الإثبات

الأولوية أصبحت واضحة من الأدلة، لا من التخمين:

1. إدخال resolver محلي يوجّه `cardSrc()`, `artSrc()`, `loadCard()` إلى `/offline-private/images/cards/` و`/offline-private/images/cards_cropped/` عند تفعيل البيئة المحلية.
2. إضافة image-pack resolver يكتشف غياب ملف محلي ويعيد fallback صريحاً؛ لا نسمح في Offline mode بالرجوع الصامت إلى wsrv.nl.
3. إصلاح مسار God Anime الذي ينتظر remote cropped art قبل رسم صورة God المحلية، ثم إضافة اختبار deny-external يثبت أن God card تُرسم محلياً.
4. إضافة اختبار build صغير ينشئ fixture داخل `assets/offline-private/` في CI مؤقتاً، ويثبت أن Vite ينسخه إلى `dist/offline-private/` دون تتبع الملف أو رفعه إلى GitHub artifact.
5. بعد مرور fixture، توفير الملفات على جهاز صاحب المشروع محلياً وفق manifest المرشحين، والتحقق من الحجم/الصيغة/hash وصحة الصورة/الـpasscode. لا يرفع أي ملف شخصي إلى مستودع Public.
6. بعد اكتمال صور البطاقة، نوسع deny test إلى Holograms/Music/GIF/Lobby/Watch/PrivateRoom، ونضيف WebSocket denial مستقلاً قبل الحديث عن Offline شامل.

**حالة ما بعد CI #1325:** HTTP(S) denial = PASS في المسارات المحلية المحددة؛ 282/282 محظورة و0 استجابة خارجية؛ Solo OCG routes = PASS؛ card artwork visual offline = OPEN؛ pack-copy build = NOT TESTED؛ WebSocket blocking = NOT IMPLEMENTED؛ production offline resolver = NOT IMPLEMENTED.


### 21.23 أداة تجهيز الصور الشخصية — تحقق التخطيط والبناء في CI #1331

أُضيفت أداة تنزيل محلية إلى الفرع الكبير، مع افتراض آمن يمنع التنزيل ما لم يطلبه المستخدم صراحةً:

- الملف: `scripts/download-offline-card-images.ts`.
- أوامر التشغيل:
  - `npm run offline:images:plan` — معاينة فقط، بلا شبكة وبلا كتابة ملفات.
  - `npm run offline:images:download` — تنزيل صريح للنسختين full وcropped إلى المجلد الشخصي.
  - يمكن تمرير `--limit N` للتنزيل الجزئي، و`--variants full` أو `--variants cropped`، و`--delay-ms` مع حد أدنى 50ms، و`--expect-passcodes N` لتأكيد ثبات الفهرس.
- يجمع passcodes من runtime catalog وtokens وYGO catalog، ويوحّد الهويات حسب passcode مع حفظ كل IDs/names المرتبطة بها.
- روابط المصدر مباشرة من `images.ygoprodeck.com` ضمن `cards/` و`cards_cropped/`؛ لا يمرر طلب التنزيل عبر wsrv proxy.
- التنزيل متسلسل، ويتحقق من استجابة JPEG، ويكتب مؤقتاً ثم rename، ويعيد المحاولة ثلاث مرات، ويسجل 404/failed/no attempt بوضوح، ويحتفظ ببايتات الملف وSHA-256 عند نجاحه.
- الصور وmanifest المحلي يكتبان تحت `assets/offline-private/`، وهو مسار مستبعد من Git عبر `.gitignore`.
- يسجل manifest `rightsStatus=not_verified`; التخزين الشخصي لا يساوي إذناً لإعادة النشر أو التوزيع.
- **لم يتم تشغيل `--download`**، ولم تُنزّل أي صور فعلية ضمن هذا العمل. الوضع الافتراضي والـCI يستخدمان dry-run فقط.

#### 21.23.1 نتيجة dry-run من CI #1331

- [CI #1331 / run 50382998060](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50382998060).
- Head: `cd2827f636c3c8527529a952fcb25b1d5a5a5be2`.
- Run completed / success.
- نتيجة `npm run offline:images:plan -- --expect-passcodes 3198`:
  - passcodes في catalog: **3,198**.
  - passcodes مختارة: **3,198**.
  - variants: full + cropped.
  - Planned files: **6,396**.
  - alternate artwork aliases mapped to canonical: **174**.
  - output: `assets/offline-private`.
  - `rightsStatus=not_verified`.
  - `networkRequestsMade=0` و`filesWritten=0`.
- هذه النتيجة تؤكد أن الأداة تجمع نفس عدد passcodes الذي أعطاه Artifact الأصلي، ولا تبدأ التنزيل على نحو عرضي.

#### 21.23.2 إثبات إدراج الحزمة في Vite build

نجح CI #1331 في خطوة `Verify ignored personal offline images are copied into a local Vite build`:

1. أنشأ ملف fixture نصياً مؤقتاً داخل `assets/offline-private/images/cards/12345678.jpg` ونسخة له داخل `cards_cropped/`.
2. شغّل Vite build مع `VITE_CARD_IMAGE_BASE=/offline-private/images/cards/`.
3. قارن الملفين المصدرين بالنسخ في `dist-offline-pack-diagnostic/offline-private/` بايتاً ببايت.
4. تحقق أن مسار `/offline-private/images/cards/` موجود في ملفات JS المجمعة.
5. ظهرت رسالة `Personal offline pack copy and VITE_CARD_IMAGE_BASE compilation: PASS`.
6. أزال `trap` ملفات الاختبار والمجلدات المؤقتة عند نهاية الخطوة؛ لم تُرفع هذه fixtures إلى artifact، ولم تُحفظ في Git.

هذا يثبت مسار **نسخ** مجلد الأصول الشخصية إلى Vite build وحقن قاعدة الصور في bundle، لكنه لا يثبت بعد أن ملفات صور حقيقية صحيحة أو كاملة تم تنزيلها أو عرضها.

#### 21.23.3 بقية نتائج CI #1331

Run #1331 / Job `155440784847` انتهى `completed / success`، وشملت النتائج:

- Detect source changes وProject Control validation: PASS.
- Node 24 و`npm ci` وتجهيز OCGCore pinned inputs: PASS.
- Unit tests وSelf-check وOCGCore integration وseeded fuzz وCPU benchmark: PASS.
- Production build: PASS.
- Offline image dry-run: PASS.
- Vite private-pack fixture copy: PASS.
- Phaser Deck-top وDeckEditor desktop/mobile: PASS.
- Full app routes/Settings/Solo duel: PASS.
- HTTP denial diagnostic: PASS.
- DeckEditor import/export/delete: PASS.
- Phaser card-image loader regression: PASS.
- Local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep: PASS.
- Card/script/image/Arabic coverage manifest + OCGCore message matrix: generated; artifact uploaded successfully.

Artifact `card-coverage-manifest`:
- ID: `17265537600`.
- Size: `3,603,022 bytes`.
- SHA-256: `58d22b457461a04c35d633230be23905ed1fefb5d9786e47611f814d71e860b6`.
- [Download CI #1331 artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50382998060/artifacts/17265537600).

#### 21.23.4 إعادة قياس HTTP denial بعد إضافة الأداة

من `app-routes-network-denied.json` داخل Artifact #1331:

| القياس | النتيجة |
|---|---:|
| HTTP/HTTPS requests outside app origin | **281** |
| requests blocked | **281** |
| external responses received | **0** |
| image requests to `wsrv.nl` | **280** |
| fetch to `api.country.is` | **1** |
| browser scenarios | **35 PASS / 0 FAIL** |
| page errors | **0** |
| account/auth requests in Boot/DeckEditor/Solo | **0** |

المحاولات حسب الوضع في اختبار الحظر:
- Debug screen: 68
- Deck Editor from Title: 66
- Deck Editor from Setup: 59
- Setup history: 18
- Multiplayer entry: 9
- Solo duel first: 9
- Solo duel second: 9
- Boot/title: 8
- Setup: 8
- Watch selector: 8
- Setup after edit: 8
- Boot after reload: 8
- Setup edit entry: 1
- Solo setup first: 1
- Solo setup second: 1

المجموع = 281. هذه المحاولات لم تصل إلى مزود الصور أو خدمة تحديد الدولة؛ التطبيق أكمل الرحلة وفتح مبارزتي Solo الحقيقيتين رغم غياب الردود.

وفي observe-only من نفس التشغيل ظهرت **197** محاولة خارجية: 196 صورة عبر wsrv.nl وطلب دولة واحد. اختلاف عدد الصور بين الرحلات سببه اختلاف محتوى/توقيت التحميل في المسار الذي زاره المتصفح، ولا يعني أن قائمة 3,198 مكتملة التحقق خارجياً.

**تنبيه النطاق:** حظر الاختبار يقتصر على HTTP/HTTPS خارج origin التطبيق؛ WebSocket connections لم يتم حظرها. كما أن هذا المسار لا يدخل Lobby فعلياً ولا يشغّل YouTube الحقيقي أو Holograms أو GIF picker أو Sentry Production. النجاح يثبت استمرار المسارات المحلية ومحرك Solo تحت انقطاع HTTP، لكنه لا يثبت أن وجوه البطاقات ظاهرة؛ محاولات الصور الـ280 حُظرت عمداً، ولم يكن الاختبار يتحقق من art pixels.

**الحالة بعد CI #1331:** image inventory dry-run = PASS (3,198 passcodes / 6,396 variants)؛ private asset directory ignore = PASS؛ Vite copy/compile fixture = PASS؛ regular CI = PASS؛ HTTP denial bounded routes = PASS (281/281 blocked, 0 external responses)؛ actual image download = NOT RUN؛ actual artwork verification = NOT RUN؛ personal full visual Offline pack = NOT READY؛ WebSocket denial/full Online-feature coverage = OPEN.


### 21.24 قرار المنتج النهائي: وجوه بطاقات كاملة بالنمط القياسي فقط (2026-12-19)

بناءً على طلب المستخدم، أصبح نطاق صور البطاقات في اللعبة:

- **Full card face هو نمط البطاقة الوحيد المدعوم.** كل واجهات البطاقات والـDeck Editor وPhaser تستخدم cardImageUrl(id) من src/data/cardImages.ts، والذي يرجع /cards/full/<passcode>.jpg.
- لا يوجد remote proxy ولا fallback إلى wsrv.nl أو YGOProDeck في Runtime. الصورة المحلية هي المصدر الوحيد، والبطاقة التي لا تملك passcode أو لا يتوفر ملفها تبقى على ظهر البطاقة المحلي بدلاً من استخدام صورة غير مطابقة.
- صور /cards/cropped/<passcode>.jpg مخصصة حصراً لخلفيات Field Mat المموّهة. لا يستعملها عارض وجه البطاقة ولا محرر المجموعات.
- 36 Field Mat ذات صور تستخدم passcodes موجودة في مجموعة الـ3,198 passcode؛ ثلاث Field Mats أخرى مشاهد GLSL إجرائية ولا تحتاج أي صورة.

#### 21.24.1 إزالة نمط Anime بالكامل

تمت إزالة ما يلي من رأس الفرع الكبير:

- src/ui/animeCard.ts وعمليات animeAssets(), paintAnimeCard(), animeCards(), وcardBackUrl().
- مجلد assets/cards/anime/ كاملاً: إطارات Anime، الظهر، النجوم، وملفات Attribute، والصور المكررة للآلهة.
- assets/fonts/matrix-book.ttf لأنه كان جزءاً من رسم البطاقة بأسلوب Anime.
- صف اختيار Cards/Anime من src/app/settings.ts، ومفتاح الإعداد القديم arcana-duel.card-style يُزال عند تشغيل النسخة الحالية.
- CSS class .anime-cards وقواعد إخفاء الصورة أثناء الرسم على Canvas.
- نص Anime من شاشة التحديثات، ومفاتيح Cards: Official / Cards: Anime من قواميس الترجمة.
- الاختبارات التي كانت تفرض خيار Anime أو تتوقع أربعة صفوف إعدادات تم تحديثها إلى ثلاث تفضيلات فقط.

صور assets/gods/ الثلاث محفوظة عمداً: هذه موارد مؤثر استدعاء الآلهة داخل المبارزة، وليست وجوه بطاقات Anime أو نسخاً بديلة لصور البطاقات. أما الصور المكررة داخل assets/cards/anime/gods/ فقد حُذفت.

#### 21.24.2 المسارات المحلية الجديدة

| الاستخدام | قاعدة URL | مصدر الملف داخل المشروع |
|---|---|---|
| وجه البطاقة الكاملة | /cards/full/ | assets/cards/full/ |
| خلفية Field Mat المقصوصة | /cards/cropped/ | assets/cards/cropped/ |
| مؤثرات استدعاء الآلهة | /gods/ | assets/gods/ (مستقلة عن صور الوجوه) |
| ظهر البطاقة | /ui/card-back.png | assets/ui/card-back.png |

تمت إزالة اعتماد CORS من تحميل صور البطاقات وخلفيات Field Mat لأنها موارد من نفس origin. اختبار Vite السابق أثبت أن مجلد الأصول داخل assets/ يُنسخ إلى dist/ عند البناء، وأن هذه الموارد تُقدّم محلياً.

#### 21.24.3 المصدر والعينة المرئية

- المصدر المعتمد للوجه الكامل هو مسار YGOPRODeck images/cards/<passcode>.jpg، وليس cards_cropped ولا وسيط الصور wsrv.nl.
- مسار خلفية Field Mat هو images/cards_cropped/<passcode>.jpg فقط.
- العينة التجريبية في CI #1322 أثبتت وجود 12 full-card images و36 cropped Field Mat images. الأبعاد المرئية في العينة: 813×1185 للوجه الكامل و624×624 لخلفية Field Mat.
- ظهرت عبارة “Replica — Not For Use In Sanctioned Tournaments” على بعض صور المصدر التجريبية. هذا نص مطبوع ضمن صورة البطاقة من المزود، وليس نمط Anime أو اختياراً داخل اللعبة. لم نعدّل الصور أو نركّب نصوصاً عليها؛ يجب إبقاء هذه الملاحظة عند مراجعة التغطية النهائية.
- تعليمات YGOPRODeck للتنزيل والتخزين لا تُعد رخصة لإعادة نشر الصور؛ حقوق العمل الفني تبقى للحقوق-holder/Konami. لذلك لا تضاف صور البطاقات إلى GitHub العام.

#### 21.24.4 الحماية والتسليم المحلي

- .gitignore يستبعد /assets/cards/full/ و/assets/cards/cropped/ و/assets/cards/manifests/ من Git.
- assets/cards/README.md يشرح استخراج حزمة الصور المحلية إلى جذر المشروع، ثم تشغيل npm run cards:images:verify وnpm run build.
- scripts/download-card-images.ts يحفظ manifests فيها passcode، معرفات البطاقات، المصدر، الحالة، الأبعاد، حجم الملف وSHA-256.
- scripts/verify-card-images.mjs يتحقق من توقيع JPEG وأبعاد full/cropped، SHA-256، أحجام الملفات، عدد الملفات، ويكشف موارد Anime القديمة.
- أداة التحقق تميّز الآن 404 من الملف الفاسد: 404 يُسجل مع passcode واسم البطاقة ومعرفاتها؛ أما فشل التنزيل أو عدم محاولة الملف أو تلفه فيوقف التحقق.
- آلية التسليم تستخدم AES-256-CBC لمحتوى الأرشيف، وRSA-OAEP/SHA-256 لتغليف مفتاح AES. يرفع GitHub Actions الملف المشفر فقط، ولا يرفع الصور أو مفتاح فك التشفير إلى GitHub.
- لم تُرفع الصور الأصلية إلى main أو إلى سجل Git العام. الأرشيف المفكوك يُسلّم للمستخدم لاستخراجه محلياً، وتبقى الملفات بعد الاستخراج مستبعدة من Git.

#### 21.24.5 بوابة الجودة بعد إزالة Anime

- CI #1346 عند head c08b8904ad59880dde376434b7f48970b005e866: completed / success.
- شمل الاختبار وحدة، self-check، OCGCore والـfuzz والـCPU benchmark والبناء واختبارات الواجهة/Deck Editor ومسارات Solo واختبار الحظر الخارجي ومحمّل صور Phaser المحلي وWorker Relay.
- إصلاح خطأ route fixture في scripts/test-card-image-browser.mjs غيّر regex استخراج passcode من URL حتى يتلقى اختبار الفشل طلب الصورة الصحيح ويختبر عدم إنشاء face texture بالفعل.
- CI #1346 لا يحتوي الصور الثنائية لأن الحزمة الشخصية مستبعدة من Git؛ تحقق الملفات الفعلية يجري في workflow الحزمة الخاصة بعد تنزيلها.

**حالة التنزيل الكامل:** قيد التشغيل على GitHub Actions workflow الخاص بالحزمة المحلية. سيتم إلحاق عدد الملفات النهائي، والـSHA-256، وقائمة passcodes التي لم يوفرها المصدر في القسم التالي بعد اكتمال التشغيل المصحح. لا نعلن أن كامل 3,198 وجه متاح قبل ظهور ذلك الـmanifest.


#### 21.24.6 توحيد ثمانية رموز رسومات بديلة قديمة مع وجه البطاقة القياسي

كشف manifest أن الروابط الثمانية التي أعادت 404 لا تخص ثماني بطاقات مختلفة؛ بل سجلات legacy من ألعاب قديمة تستخدم password/Artwork ID للرسمة الثانية للبطاقة نفسها. المصدر المرجعي يوثق هذه الرسومات كـArtwork 2 مع password منفصل، بينما البطاقة المادية تحتفظ بالـpassword القياسي نفسه في الطبعات والرسومات الأخرى. لذلك، وبما أن اتجاه المشروع هو الوجه القياسي الأصلي، جرى توجيه معرفات legacy الثمانية إلى صور الـpasscode القياسي:

| Legacy ID | Alternate artwork password (404) | Standard official face password |
|---|---:|---:|
| ygo_2037 — Gaia The Fierce Knight | 00603060 | 06368038 |
| ygo_2387 — Pendulum Machine | 20404030 | 24433920 |
| ygo_2014 — Flame Swordsman | 40502030 | 45231177 |
| ygo_2034 — Dark Magician | 40609080 | 46986414 |
| ygo_2063 — Tiger Axe | 40907090 | 49791927 |
| ygo_2389 — Launcher Spider | 80703020 | 87322377 |
| ygo_2000 — Blue-Eyes White Dragon | 80906030 | 89631139 |
| ygo_2040 — Celtic Guardian | 90101050 | 91152256 |

المراجع التي تثبت أرقام Artwork 1 / Artwork 2 والـpasswords: 
- Gaia The Fierce Knight: https://yugipedia.com/wiki/Gaia_The_Fierce_Knight_(DM5)
- Pendulum Machine: https://yugipedia.com/wiki/Pendulum_Machine_(SDD)
- Flame Swordsman: https://yugipedia.com/wiki/Flame_Swordsman_(SDD)
- Dark Magician: https://yugipedia.com/wiki/Dark_Magician_(SDD)
- Tiger Axe: https://yugipedia.com/wiki/Tiger_Axe_(SDD)
- Launcher Spider: https://yugipedia.com/wiki/Launcher_Spider_(SDD)
- Blue-Eyes White Dragon: https://yugipedia.com/wiki/Blue-Eyes_White_Dragon_(EDS)
- Celtic Guardian: https://yugipedia.com/wiki/Celtic_Guardian_(EDS)
- شرح أن الـpassword القياسي ثابت عبر الطبعات والرسومات على البطاقات القانونية: https://yugipedia.com/wiki/Password

التطبيق:
- أضيفت هذه المطابقات إلى resolver في src/data/cardImages.ts قبل fallback إلى legacy catalog passcode.
- اختبار tests/cards/cardImages.test.ts يتحقق من passcode وURL المحلي القياسي لكل معرف من الثمانية.
- نتيجة ذلك: 3,190 وجهاً كاملاً فريداً تغطي 3,198 سجل بطاقة. لا تُحفظ رسومات Artwork 2 البديلة كملفات مستقلة، ولا تُستبدل بصورة Anime؛ كل تلك السجلات تعرض الوجه القياسي نفسه للبطاقة الفيزيائية.
- أداة التحقق وworkflow الحزمة الخاصة يستخدمان expected unique full faces = 3,190، مع بقاء 36 Field Mat crops مجموعة منفصلة.

#### 21.24.7 مفتاح تسليم خاص قابل للتحقق

تم إنشاء RSA-3072 key pair محلي جديد. المفتاح العام في .github/offline-card-pack-public.pem يقابل المفتاح الخاص المحفوظ محلياً خارج GitHub. تم تنفيذ تجربة تشفير/فك تشفير فعلية باستخدام RSA-OAEP/SHA-256، وكانت النتيجة PASS. لا يُرفع المفتاح الخاص إلى GitHub ولا يوضع ضمن artifacts. تشغيل private image pack رقم 7 يستخدم المفتاح العام المطابق، وسيُفحص artifact الناتج بفكّه محلياً قبل التسليم.


#### 21.24.8 تصحيح تسليم المفتاح وتشغيل الحزمة رقم 9 — 2026-12-19

هذه الفقرة تُحدّث حالة §21.24.7: artifact الخاص بالتشغيل رقم 7 لا يُعد تسليماً صالحاً، لأن المفتاح الخاص الذي كان مطابقاً له لم يعد متاحاً في بيئة العمل. لا تستخدم artifact رقم 7 ولا تصفه بأنه قابل للفك. تم تدوير المفتاح العام في `.github/offline-card-pack-public.pem`، وحُفظ المفتاح الخاص المطابق خارج المستودع. تشغيل الحزمة رقم 9 بدأ على رأس الفرع `f518b49f225f5e4f439a724ec576dd7d23abe245`، بعد تدوير المفتاح، ولذلك هو التشغيل المعتمد للتحقق من التسليم.

حالة التشغيل عند آخر فحص:
- Private official card image pack #9 — run ID `50416102465`: `in_progress`. خطوة تنزيل الوجوه القياسية الكاملة كانت لا تزال قيد التنفيذ؛ لم تبدأ بعد خطوات Field Mat crops، والتحقق النهائي، والتشفير، والرفع. لا يوجد artifact في هذا التشغيل بعد. لم يُعلن التسليم.
- Engine and Data Quality Gates #1355 — run ID `50416102346`: `success`.
- `main` بقي عند `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; لا دمج ولا تغيير على main.
- رأس فرع التدقيق وقت الفحص: `f518b49f225f5e4f439a724ec576dd7d23abe245`.

#### 21.24.9 نتائج الجودة #1355 والقيود المكتشفة من artifacts

اكتملت بنجاح مراحل Node 24، إعداد بيانات OCGCore المثبتة، اختبارات الوحدات، self-check، تكامل OCGCore، Fuzz، CPU benchmark، بناء الإنتاج، وخطط جرد الصور. كما اكتملت اختبارات المتصفح التالية بنجاح في Chromium:
- Phaser Deck-top browser regression.
- DeckEditor desktop/mobile route and CRUD acceptance.
- app routes, browser history, Settings persistence and real Solo duel entry/exit.
- DeckEditor YDK/YDKE import, validation, export, delete and persistence.
- real Phaser card-image loader lifecycle against same-origin `/cards/full/` fixture paths.
- local Worker Relay + Trystero WebRTC + PrivateRoom/Lockstep integration.

نتائج تشغيل Fuzz:
- 100/100 مبارزة اكتملت؛ 72,151 prompt/response، صفر rejected responses، صفر unanswered prompts.
- 72,251 field snapshots و72,251 chain snapshot checks؛ صفر field-state mismatches، وصفر UID move identity mismatches.
- رُصدت 650 passcodes فريدة. هذا رصد من رسائل/لقطات المحرك، وليس إثباتاً بأن كل بطاقة خضعت لاختبار سلوكي كامل.
- توجد 6 passcodes مرصودة خارج manifest الحالي: 29843092، 29843093، 29843094، 73915053، 73915054، 73915055. يجب مراجعة سبب غيابها من manifest بدلاً من افتراض أن التغطية مكتملة.
- 6 جلسات chain انتهت المبارزة فيها دون رسالة chain-session end مقابلة؛ كل هذه الحالات انتهت برسالة WIN، ولم تُصنّف كـapplication failures في هذا التشغيل. تبقى ملاحظة تفسيرية وليست دليلاً على تطابق كامل لكل حالات chain lifecycle.

نتائج CPU benchmark:
- 100/100 مبارزة مكتملة، 50 زوجاً mirrored صالحاً، صفر rejected responses.
- Hard: 81 فوزاً، Normal: 19 فوزاً في تصميم المقارنة المحدد. هذا قياس heuristic الحالي بعمق بحث 1 وليس دليلاً على قوة AI عامة أو اكتمال استراتيجية اللعب.

نتائج manifest:
- 3,208 سجلّات manifest؛ 3,201 سجل لها passcode، منها 3,155 runtime catalog cards و37 runtime token records، مع 16 source-only records.
- 3,191 تطابق CDB passcode، و8 تطابقات بالاسم فقط غير مثبتة، و9 سجلات CDB مفقودة/غير متاحة؛ لا يوجد exact-CDB script missing review في هذا artifact.
- 3,198 سجلّاً لها اسم/نص عربي، وثلاثة passcodes تفتقد النص العربي، و7 سجلات عربية بلا passcode.
- 644 من 650 passcodes المرصودة في Fuzz لها سجل manifest؛ الستة المذكورة أعلاه خارج manifest.
- الأرقام السابقة تصف catalog/runtime data coverage، ولا تُغيّر العدد المستهدف لصور الوجوه القياسية الفريدة (3,190) أو عدد Field Mat crops (36). لا تخلط بين عدد السجلات وعدد ملفات الصور الفريدة.

اختبار منع الشبكة الخارجية في المتصفح نجح ضمن نطاقه، لكنه رصد محاولة واحدة من شاشة Multiplayer إلى `https://api.country.is/` وتم حجبها قبل أي response خارجي. كما سجلت بيانات الاختبار طلبات same-origin إلى `/api/leaderboard` و`/api/me` عند دخول شاشة Multiplayer. هذه نتيجة مهمة لخطة Offline الكاملة: نجاح اختبار Solo لا يعني أن Multiplayer أو كل وظائف التطبيق أصبحت بلا اعتماد خارجي. WebSocket connections كانت مراقبة وليست محجوبة في هذا التشخيص.

اختبار Phaser loader استخدم fixture حتمياً محلياً عبر المسار same-origin، وليس صور البطاقات الإنتاجية الفعلية. لذلك يثبت صحة دورة تحميل texture والتعامل مع الفشل والتبديل والتدمير، لكنه لا يثبت وجود كل صورة إنتاجية أو صحة فنها؛ ذلك ينتظر تحقق الأرشيف الفعلي.

Artifact manifest للجودة #1355:
- artifact ID: `17279701397`
- name: `card-coverage-manifest`
- SHA-256: `7073839c9fe9ba0b75b28ec8586414bf91835076ee2aa9f9698c05846e272059`
- يحتوي على card coverage, OCG message matrix, Fuzz/CPU reports, browser E2E reports, network-denial diagnostic, Worker Relay integration, وSELECT_SUM packed Ritual Raven diagnostic.

**الحالة النهائية لهذه الفقرة:** الجودة #1355 PASS. حزمة الصور #9 ما زالت قيد التنفيذ وقت كتابة التحديث؛ لم يُفك أو يُفحص أي artifact منها بعد. لا يُعلن اكتمال offline card artwork حتى نجاح تنزيل الحزمة الجديدة والتحقق من manifest والصور وفك تشفير الأرشيف بالمفتاح المطابق.


#### 21.24.10 إعادة ضبط تسليم الحزمة بعد فقدان المفتاح المحلي — 2026-12-19

هذه الفقرة supersedes حالة التشغيل المؤقتة المسجلة في §21.24.8 و§21.24.9، ولا تغيّر نتائج الجودة #1355 أو عدّ الصور المتوقع.

**سبب إعادة التشغيل:** عند متابعة #9 في بيئة العمل الحالية، لم يكن المفتاح الخاص الذي كان يفترض أن يقابل المفتاح العام المنشور متاحاً على القرص. لذلك لم يكن من الآمن انتظار artifact مشفّر لا يمكن فكّه. لم يُعلن تشغيل #9 تسليماً، ولم يُستخدم artifact #7 أو #9 كملف صور صالح.

**إجراء التصحيح:**
- إنشاء زوج RSA-3072 جديد في مساحة العمل الحالية، مع إبقاء المفتاح الخاص خارج المستودع في `/mnt/data/yu-gi-oh-card-pack-private.pem`.
- تدوير المفتاح العام في `.github/offline-card-pack-public.pem`؛ SHA-256 للمفتاح العام الجديد: `d9b80bdf8a8bee4707859082a37b4e73cba7a574b52c7d1c05495525c06afaa2`.
- اختبار RSA-OAEP/SHA-256 محلياً: تشفير نص اختبار بالمفتاح العام، فكّه بالمفتاح الخاص، ثم مقارنة الملفين byte-for-byte؛ النتيجة PASS.
- تحديث `.github/workflows/offline-card-images.yml` إلى `cancel-in-progress: true` حتى لا يظل تشغيل سابق يستخدم مفتاحاً متقادماً حاجزاً للتشغيل الأحدث.
- جمع تحديث المفتاح والـworkflow في commit واحد، مع تحديث متوقع للرأس (force-with-lease).

**نتيجة GitHub Actions بعد التصحيح:**
- commit: `cec6d08fff29fea1c34f089c274cef7d3ab52d8e`; يتضمن فقط مفتاح الحزمة العام وتعديل concurrency للـworkflow.
- Private official card image pack #9 — run ID `50416102465`: `cancelled` في `2026-12-19T00:24:19Z`؛ لم ينتج artifact. لا تعتبره فشلاً في تحقق الصور، لأنه أُوقف قبل التحقق النهائي بسبب عدم صلاحية مفتاح التسليم في بيئة العمل.
- Private official card image pack #10 — run ID `50417735055`: أُنشئ على الرأس `cec6d08fff29fea1c34f089c274cef7d3ab52d8e`؛ كان `queued` عند آخر فحص، مع job ID `155560091607`. لم يبدأ تنزيل الصور بعد وقت تسجيل هذه الفقرة.
- Engine and Data Quality Gates #1356 — run ID `50417735057`: `queued` نتيجة دفع commit التحديث؛ لا توجد نتيجة جودة جديدة بعد.
- فرع التدقيق الحالي: `cec6d08fff29fea1c34f089c274cef7d3ab52d8e`.
- `main` ثابت عند `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; لا merge ولا تحديث على main.

**الحالة:** المفتاح الجديد متحقق محلياً، لكن محتوى الحزمة لم يُنزّل أو يُتحقق منه بعد. يظل هدف 3,190 وجهاً قياسياً و36 Field Mat crops هدفاً متوقعاً لا نتيجة مثبتة. لا نعلن الاكتمال حتى ينتهي #10، ويظهر artifact، ويفك تشفيره بالمفتاح المطابق، ويجتاز عدّ الملفات وفحص أسماء passcodes وأبعاد الصور وسلامة JPEG/PNG ومطابقة manifests وعدم وجود Anime/alternate artwork.


#### 21.24.11 مراجعة ساكنة لأداة تحقق الصور — فجوة قبول source 404

أثناء مراجعة `scripts/download-card-images.ts` و`scripts/verify-card-images.mjs` على فرع التدقيق، ظهرت فجوة في تعريف النجاح لا يجوز تجاهلها عند تقرير اكتمال الحزمة:

- downloader يسجل HTTP 404/410 كـ`not_found`، ويحتفظ بالسجل في manifest دون ملف صورة محلي.
- verifier يجمع هذه السجلات في `unavailableAtSource` ويتجاهلها عند فحص الملفات، ثم يقارن عدد ملفات المجلد بعدد السجلات المتاحة فقط. لذلك قد يقبل 3,190 passcodes في الـmanifest مع عدد ملفات أقل من 3,190.
- إخراج verifier في هذه الحالة هو `PASS_WITH_UNAVAILABLE_SOURCE_IMAGES` و`allCatalogFacePasscodesAvailable: false`، لكنه لا يضبط رمز خروج فاشل بسبب 404/410؛ رمز الخروج الحالي يفشل عند `failed` أو `not_attempted` فقط. وهذا يعني أن GitHub Actions قد يظهر نجاحاً رغم بقاء صور مصدر غير متاحة.
- فحص JPEG الحالي يتحقق من التوقيع وبعض بيانات SOF للأبعاد، ويقارن حجم الملف وSHA-256 مع manifest؛ لكنه لا يقوم بفك ترميز JPEG كاملاً إلى pixels. لذلك لا يكفي وحده لإثبات أن الصورة قابلة للفك والعرض في كل المتصفحات.

**الإجراء المطلوب قبل إعلان اكتمال الصور:**
1. عدم قبول أي `not_found` ضمن هدف هذه المرحلة: 3,190 صورة وجه كاملة و36 صورة Field Mat؛ أي نقص يجب أن يوقف النجاح أو يُذكر كاستثناء غير مكتمل، ولا يعامل كـPASS.
2. إجراء decode فعلي لكل ملف في الأرشيف بعد فكّه (وليس فقط فحص ترويسة JPEG) وحصر أي صورة تالفة/مبتورة.
3. مطابقة أعداد ملفات المجلدات مع العدد المطلوب مباشرة: `assets/cards/full` = 3,190 و`assets/cards/cropped` = 36، ومراجعة passcodes في manifest والمجلدات وعدم وجود ملفات زائدة أو امتدادات غير متوقعة.
4. تشغيل `npm run cards:images:verify` و`npm run build` بعد استخراج الأرشيف، ثم اختبار loader على صور الإنتاج نفسها لا fixtures وحدها.

**الأثر على التشغيل #10:** التشغيل بدأ بالفعل على نسخة الأدوات قبل هذا التدقيق الساكن؛ لذلك لن نعتبر نجاحه النهائي دليلاً كافياً وحده. سنراجع الـmanifest والملفات المستلمة يدوياً مقابل المعايير أعلاه، وإذا وجد نقص فسيبقى النقص مفتوحاً حتى يُعالج. لم نغيّر أداة التحقق بعد حتى لا نلغي التنزيل الحالي في منتصف العمل.



#### 21.24.12 تدقيق ساكن لتعريف Field Mats ومساراتها المحلية — 2026-12-19

راجعت تعريف `FIELD_MATS` ومسار تحميل الخلفيات في `src/ui/fieldMat.ts` مباشرة على فرع التدقيق:
- يوجد **36 passcode فريداً** مرتبطاً بخلفيات Field Mat؛ لا توجد تكرارات داخل هذه القائمة.
- توجد **3 ساحات procedural** بلا passcode أو صورة مطلوبة: Chorus of Sanctuary وFusion Gate وRising Air Current.
- دالة `fieldArtKey` تنشئ texture فقط عندما يتوفر passcode، و`loadFieldArt` يقرأ الصورة من `FIELD_ART_IMAGE_BASE` المحلي، أي `/cards/cropped/<passcode>.jpg`.
- هذا يؤكد صحة تقسيم مخزون الخلفيات إلى 36 ملف crop منفصل و3 مشاهد مولّدة بالإجراء، ولا يضيفها إلى العدد 3,190 لوجوه البطاقات الكاملة.
- هذا تدقيق ساكن للمصدر فقط؛ لا يثبت وجود ملفات crop على القرص قبل فك الحزمة وفحصها.



#### 21.24.13 نتائج الجودة #1356 بعد تدوير المفتاح — 2026-12-19

اكتمل تشغيل Engine and Data Quality Gates #1356 بنجاح على رأس `cec6d08fff29fea1c34f089c274cef7d3ab52d8e` (التغييرات اللاحقة كانت توثيقاً فقط). Artifact:
- ID: `17278874792`
- name: `card-coverage-manifest`
- الحجم: 2,229,599 bytes
- SHA-256: `f3b77d929cb34c723d496bb761602de95977de14f1d9ed4b5bfb5a8c634e76e3`

تم تنزيل artifact وفحص ملفات JSON داخله محلياً. النتائج الرئيسية:
- OCGCore Fuzz: 100/100 مبارزة مكتملة؛ 72,151 prompt و72,151 رد مرسل ومقبول؛ صفر رفض وصفر unanswered؛ 72,251 field snapshots و72,251 chain snapshot checks؛ صفر field-state mismatches وصفر UID move identity mismatches؛ 650 passcodes فريدة مرصودة.
- ما زالت 6 passcodes من رسائل/لقطات Fuzz غير ممثلة في manifest: `29843092`، `29843093`، `29843094`، `73915053`، `73915054`، `73915055`. هذا اختلاف تغطية بيانات يحتاج تصنيفاً، وليس إثبات نقص صورة.
- 6 chain sessions لم يظهر لها chain-session end قبل رسالة WIN النهائية؛ كل الحالات الست انتهت بانتصار نهائي. تُبقى كملاحظة lifecycle محدودة ولا تُخفى ضمن صفر mismatch.
- CPU benchmark: 100/100 مبارزة مكتملة، 50/50 mirrored pairs صالحة، صفر ردود مرفوضة. Hard فاز 81 وNormal فاز 19 في تصميم matchup هذا. كلاهما يستخدم heuristic بعمق 1 ومن دون tree search؛ ليست النتيجة دليلاً على AI عام أو قوة تنافسية مطلقة.
- Browser E2E: Deck-top، DeckEditor desktop/mobile، مسارات التطبيق والإعدادات والمبارزة، YDK/YDKE import/export/delete/persistence، Phaser loader lifecycle، Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep كلها PASS في هذا التشغيل.
- Phaser loader ما زال يستخدم PNG fixture محلياً مع اعتراض Playwright لمسار `/cards/full/`; لا يختبر صور الإنتاج نفسها ولا صحة فنها.
- شبكة Multiplayer: محاولة `GET https://api.country.is/` واحدة؛ حُجبت قبل أي response خارجي. لا توجد account/auth أو analytics requests في هذا التشخيص. كما رُصد طلبا same-origin إلى `/api/leaderboard` و`/api/me` عند دخول Multiplayer. هذا يؤكد أن إغلاق الاتصال الخارجي وحده لا يحوّل وظائف Multiplayer إلى offline.
- local fonts: Tektur وCairo جرى تحميلهما من same-origin `/fonts/` بنجاح، دون فشل أو console errors في التقرير.
- Worker Relay integration: الاختبارات الفعلية لتبادل WebSocket events، Trystero peers، ICE/WebRTC، PrivateRoom handshake، Lockstep، ومبارزتي OCGCore المتزامنتين اجتازت. هذا يثبت مسار الاختبار المحلي المعزول، وليس إمكانية الاتصال بالإنترنت من كل بيئة أو تشغيل Multiplayer بلا خدماته المطلوبة.
- SELECT_SUM: التشخيص المعبأ Ritual Raven / End of the World اجتاز حالة واحدة حقيقية مع OCGCore المثبت، وجرت حركة مواد الطقس فعلياً؛ لم يحدث core retry في هذه الحالة. لا يثبت ذلك إلزام SELECT_SUM أو التطابق الشامل لكل حالات Ritual.

**الاستنتاج:** #1356 يؤكد أن تغييرات المفتاح وworkflow لم تُسقط بوابات الجودة. لكنه لا يضيف إثباتاً لسلامة صور الإنتاج؛ ملف artifact الخاص بالصور #10 لم يكن موجوداً عند الفحص، واختبار Phaser ما زال fixture-only.



#### 21.24.14 تسوية عدد صور الوجوه مع سجلات الكتالوج — 2026-12-19

أُعيد تحليل ملف `card-coverage-manifest.json` من artifact #1356 على مستوى السجلات، لا الاكتفاء بملخصه:
- سجلات الـmanifest: 3,208.
- السجلات ذات passcode: 3,201.
- قيم passcode الفريدة: **3,190**؛ لأن 11 قيمة مكررة تظهر في سجلين لكل قيمة.
- هذا يفسر رياضياً العدد المطلوب في downloader: 3,190 ملف وجه كامل فريد، لا 3,201 صورة.
- يقوم `identitiesByPasscode()` بدمج IDs وأسماء السجلات تحت passcode واحد، لذلك لا ينبغي إنشاء ملف صورة ثاني للرمز المكرر.

مجموعات التكرار الـ11 (كل رمز وارد في سجلين):
- `6368038`: Gaia The Fierce Knight — `ygo_2037` و`ygo_37`.
- `76792184`: Black Magic Ritual وDark Magic Ritual — `ygo_104727` و`ygo_720`.
- `24433920`: Pendulum Machine — `ygo_2387` و`ygo_387`.
- `45231177`: Flame Swordsman — `ygo_2014` و`ygo_14`.
- `46986414`: Dark Magician — `ygo_2034` و`ygo_34`.
- `49791927`: Tiger Axe — `ygo_2063` و`ygo_63`.
- `87322377`: Launcher Spider — `ygo_2389` و`ygo_389`.
- `89631139`: Blue-Eyes White Dragon — `ygo_2000` و`ygo_0`.
- `91152256`: Celtic Guardian — `ygo_2040` و`ygo_40`.
- `29762407`: Cathedral of Nobles وTemple of the Kings — `ygo_105231` و`ocg_29762407`.
- `89194033`: Mystical Beast of Serket / Mystical Beast Serket — `ocg_89194033` و`ygo_105242`.

تسع من هذه المجموعات ظهرت أيضاً ضمن passcodes المرصودة في Fuzz؛ مجموعتا `6368038` و`49791927` لم تكونا ضمن قائمة Fuzz المرصودة في artifact هذا التشغيل. هذه التكرارات ليست 11 صورة يجب تنزيلها زيادة، لكنها تظل aliases/سجلات كتالوج تحتاج الحفاظ على توحيد اسم البطاقة ومصدرها حسب المشروع. كما أن ست passcodes خارج manifest المذكورة في §21.24.13 تظل مراجعة مستقلة ولا تُفسّرها هذه التكرارات.

**قرار العد:** معيار قبول الحزمة يبقى 3,190 full-card filenames فريدة، مع تغطية جميع السجلات ذات passcode عبر خريطة passcode موحدة، و36 crop منفصلة للـField Mats.


#### 21.24.15 تصحيح جرد الصور: resolver محلي وفصل وجوه البطاقات عن قصاصات Field Mat — 2026-12-19

مراجعة artifact #1356 كشفت أن `scripts/cardManifest.ts` لم يواكب التحول إلى resolver محلي:
- كان يسجل `images.ygoprodeck.com via wsrv.nl proxy` كموفر خارجي، رغم أن `src/data/cardImages.ts` يحل الوجه من `/cards/full/<passcode>.jpg` محلياً ولا يحتوي fallback خارجي.
- كان `imageIndex()` يفهرس الصور في كامل المشروع؛ وبذلك كان وجود `assets/cards/cropped/<passcode>.jpg` وحده كافياً لتسجيل `local_image_match` لبطاقة، مع أن crop خلفية لا يصلح كوجه بطاقة كامل.
- لم يكن التقرير يميز صراحةً بين إعداد resolver محلي وبين وجود ملف الصورة الفعلي على القرص.

**التصحيح في commit `a61e620f3dd1f8fc2b8368014729783bfa7e0f92`:**
- جرد الوجوه أصبح يقرأ `assets/cards/full` فقط.
- جرد Field Mat crops أصبح يقرأ `assets/cards/cropped` فقط.
- لكل سجل يعرض التقرير `local_full_face_path` و`local_field_crop_path` وملفات/metadata مستقلة لكل نوع.
- `local_image_resolver_configured` يقيس توافر passcode الذي يسمح بإنشاء مسار محلي؛ أما `local_full_face_match` و`local_field_art_crop_match` فيقيسان ملفات موجودة بالفعل.
- `external_resolver_available` أصبح `false` و`external_image_resolver_configured` يجب أن يكون صفراً؛ لا يُسجل wsrv.nl كمصدر صور runtime.
- بقيت مراجع الصورة القديمة في بيانات المصدر metadata فقط، ولا تُستخدم كدليل وجود صورة محلية.

بدأت بوابات الجودة #1357 على هذا commit (run ID `50418827627`)؛ كانت قيد التنفيذ عند كتابة هذه الفقرة. لذلك يُعد تقرير #1356 تاريخياً بالنسبة لهذه الحقول، ويجب اعتماد تقرير #1357 بعد نجاحه للتحقق من الناتج الجديد. تشغيل حزمة الصور #10 لم يُلغَ، لأنه لا يعتمد على هذا الملف ولا زال في خطوة تنزيل الوجوه القياسية.


#### 21.24.16 تصنيف جميع passcodes الـFuzz الستة خارج manifest — كلها معرفات Runtime Token وليست وجوهاً ناقصة — 2026-12-19

أضاف تشغيل #1358 إسناداً مباشراً من صفوف BabelCDB المثبتة إلى كل passcode من الستة التي ظهرت في Fuzz ولم تكن ضمن manifest. هذا يحسم الاستثناء الذي بقي مفتوحاً في §21.24.18:

| passcodes المرصودة | اسم صف CDB | type flags | التصنيف |
|---|---|---:|---|
| `73915053`, `73915054`, `73915055` | Sheep Token | `16401 (0x4011)` | ثلاثة معرفات Runtime Token |
| `29843092`, `29843093`, `29843094` | Ojama Token | `16401 (0x4011)` | ثلاثة معرفات Runtime Token |

- يؤكد log #1358 لكل رقم `cdb_row_present: true`، واسم البطاقة، و`cdb_type_flags: 16401`. يتضمن `0x4011` علم Token `0x4000` مع أعلام Monster/Normal.
- Sheep Token وOjama Token تُنشآن داخل المبارزة كرموز، وليستا وجوه بطاقات Deck مستقلة يلزم تنزيل صورة كاملة لكل رقم runtime.
- بالنسبة إلى Sheep Token، يبقى مرجع كتالوج اللعبة الأساسي `73915052` كما في resolver الحالي؛ لا نضيف الأرقام الثلاثة الأخرى إلى عدد الوجوه.
- بالنسبة إلى Ojama Token، ثبت الآن أيضاً `29843092` من صف CDB نفسه، فلا نتركه كتخمين أو TODO.
- لا يتغير هدف artwork: **3,190 passcodes فريدة لوجوه البطاقات القياسية** و**36 صورة Field Mat crops**. لا نضيف Anime art أو Token runtime IDs إلى مجموعة وجوه البطاقات.

#### 21.24.17 نتيجة الجودة #1357 — نجاح جرد الوجوه المحلي وField Mats بصورة منفصلة — 2026-12-19

اجتاز Engine and Data Quality Gates #1357 جميع مراحله بنجاح على commit `a61e620f3dd1f8fc2b8368014729783bfa7e0f92`، بما في ذلك Node 24، إعداد OCGCore المثبت، unit/self-check/integration، Fuzz، CPU، production build، تخطيط صور البطاقات وField Mats، اختبارات Chromium، منع Anime/remote card paths، Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep، وإنشاء manifest.

Artifact:
- run ID: `50418827627`
- artifact ID: `17280207929`
- name: `card-coverage-manifest`
- size: 3,042,166 bytes
- SHA-256: `802f836da090b57871e190083220d09bb554fe8091b98f6dcd77e888c7fdc8a7`

نتيجة حقول الصور من manifest الجديد:
- `local_image_resolver_configured`: 3,201 records تحمل passcode وتستطيع تكوين مسار محلي.
- `external_image_resolver_configured`: 0؛ لم يعد مولّد التقرير يدّعي وجود wsrv.nl proxy.
- `local_full_face_match`: 0 و`local_field_art_crop_match`: 0 في بيئة CI العادية لأن الحزمة الثنائية الخاصة لم تُستخرج إلى workspace. هذه الأرقام تصف وجود الملفات الفعلي، ولا تنفي وجود المسارات في resolver.
- كل سجل passcode يعرض الآن `/cards/full/<passcode>.jpg` و`/cards/cropped/<passcode>.jpg` بشكل منفصل. لم تعد ملفات crop تحسب كوجوه بطاقة كاملة.

Fuzz/CPU في #1357:
- 100/100 مبارزة مكتملة، 72,151 prompt و72,151 response، صفر rejected، صفر unanswered، 72,251 field snapshots و72,251 chain checks، صفر field-state mismatch، صفر chain snapshot mismatch، وصفر UID identity mismatch. لوحظت 650 passcodes فريدة، بينها 6 خارج manifest ما زالت مراجعتها منفصلة في §21.24.16.
- 6 chain sessions لم تنتهِ برسالة chain-session end قبل terminal WIN؛ كل الحالات انتهت بـWIN. هذا اختلاف lifecycle محدود يجب ألا يُخفى خلف صفر mismatch.
- CPU: 100/100 مبارزة مكتملة، 50/50 mirrored pair صالحة، صفر draw/failed/rejected. Hard فاز 81 وNormal فاز 19 ضمن matchup محدد وheuristic بعمق 1 ومن دون tree search؛ لا يمثل قياساً عاماً لقوة AI.

نتائج المتصفح والشبكة:
- Phaser loader browser E2E: 9 سيناريوهات ناجحة عبر loader الإنتاجي وPhaser TextureManager، لكن Playwright اعترض `/cards/full/` وأعاد PNG fixture حتمياً. لا يثبت وجود أو صحة 3,190 صورة إنتاجية.
- Local fonts: Tektur وCairo جرى تحميلهما من `/fonts/` بنفس origin، دون request failures أو console errors.
- Network-denied route diagnostic: صفحة Multiplayer حاولت `GET https://api.country.is/`، وحُجبت قبل أي استجابة خارجية. كما رُصد طلب same-origin إلى `/api/leaderboard` و`/api/me`. لا توجد طلبات account/auth أو analytics في السيناريوهات المقاسة. لا يزال Multiplayer غير مثبت كوظيفة offline كاملة.
- Worker Relay integration: 39 checks ناجحة، بما فيها real WebSocket subscriptions وTrystero peers وWebRTC ICE وPrivateRoom/Lockstep decision exchange ومبارزتا OCGCore متزامنتان.

**الحكم:** #1357 PASS، والتقرير الجديد يصحح وصف اعتماد الصور إلى local-only ويفصل الوجوه الكاملة عن الخلفيات. لكنه لا يثبت بعد وجود ملفات الصور نفسها؛ هذا ينتظر اكتمال الحزمة #10 وفحصها بعد فك تشفيرها.

#### 21.24.18 إغناء دليل passcodes خارج manifest ببيانات CDB — تشغيل #1358 — تم الحسم — 2026-12-19

أضيف إلى `scripts/cardManifest.ts` الحقل `observed_passcodes_outside_manifest_cdb_details` لربط كل passcode مرصود خارج manifest بصفه في BabelCDB المثبت، مع اسم الصف وtype flags. هذا فحص على قاعدة البيانات ذات revision `172462f1e7405c7544cc256471d3310df6e6b7c3`، وليس استنتاجاً من تقارب الأرقام.

- commit: `ad8251f51be680e30531c0e68a0de54a0fd1bde2`
- Engine and Data Quality Gates #1358 — run ID `50419532673`: `success`.
- artifact ID: `17281301213`; الاسم `card-coverage-manifest`; الحجم 3,122,068 bytes; SHA-256 `a660bf0c3a7c51265ffa178e4eb8392f1b897555b206251f336f64fc388a79c6`.
- أظهر log التشغيل صراحة أن `29843092` و`29843093` و`29843094` كلها `cdb_row_present: true` و`cdb_name: "Ojama Token"` و`cdb_type_flags: 16401`. وأظهر الشيء نفسه للأكواد الثلاثة `73915053`–`73915055` باسم `Sheep Token`.
- النتيجة: اكتمل تصنيف الأكواد الستة إلى مجموعتي Sheep Token وOjama Token؛ لم يعد `29843092` مفتوحاً. التفاصيل مضافة في §21.24.16.
- بقية تشغيل #1358 نجحت: Project Control validation، unit/self-check، OCGCore integration، Fuzz، CPU، production build، browser acceptance، network-denied checks، Worker Relay/Trystero/PrivateRoom/Lockstep، وإنشاء manifest.

#### 21.24.19 اكتمال تشغيل الحزمة #10 ورفع الأرشيف المشفّر — 2026-12-19

اكتمل GitHub Actions workflow الخاص بتسليم صور البطاقات #10 بنجاح:
- Run ID: `50417735055`; head SHA وقت التشغيل: `cec6d08fff29fea1c34f089c274cef7d3ab52d8e`.
- كل الخطوات Success: تنزيل full-card faces، تنزيل Field Mat crops، التحقق الآلي في workflow، بناء الأرشيف المشفّر، ورفع artifact.
- Artifact ID: `17279994758`; name: `private-official-card-artwork-encrypted`.
- الحجم: 466,382,165 bytes.
- GitHub artifact digest: `sha256:4209ff5f31348f0d887828f4422dc71da9c07c5fff47b1bc91e10a79458cc9bd`.
- مدة الاحتفاظ حتى `2026-12-20T00:42:04Z` بحسب GitHub. أُعيد تنزيل artifact مرة أخرى من GitHub في هذه المتابعة للاحتفاظ بنسخة قبل موعد الانتهاء.
- لا يحتوي artifact على ملفات صور مكشوفة؛ هو حزمة مشفّرة فقط.

**ما يثبته سجل التشغيل وما لا يثبته:**
- أظهر سجل #10 أن `notFound: 0` في manifest الوجوه وmanifest Field Mats؛ وأظهر `status: "PASS"` و`allCatalogFacePasscodesAvailable: true` و`unavailableFullCardFaces: []`. لذلك لا توجد صور مفقودة من المصدر ضمن هذا التشغيل وفق manifest.
- نجاح التحقق في #10 يعني أن فحوص السكربت الحالية اجتازت هذه الصور، لكنه لا يساوي حتى الآن فحص فك JPEG كاملاً لكل بكسل؛ هذا النقص عولج في المدقق بعد ذلك كما في §21.24.20، وتنتظر النسخة الصارمة تشغيل حزمة جديدة لإثباتها.
- لم ينجح بعد فك تشفير artifact على بيئة العمل أو استخراج الصور. لم تتم مطابقة SHA-256 للأرشيف الداخلي أو فحص JPEG الكامل أو التحقق البصري من جميع الصور؛ لذلك لا نعلن بعد أن مجلد الصور المحلية قد اكتمل.
- لم يُرفع أي ملف صور مكشوف إلى المستودع العام، ولم يُحفظ المفتاح الخاص في GitHub.

**حالة المشروع:** الحزمة المشفّرة مرفوعة ومحفوظة من جديد، وبيانات manifest تبين عدم وجود صور مصدرية مفقودة في تشغيل #10. لكن استخراج الصور محلياً وإثبات فك كل JPEG يظلان pending، لذلك حالة offline card artwork ليست مكتملة وظيفياً بعد.

#### 21.24.20 تقوية مدقق الصور: رفض النواقص وفحص فك JPEG كاملاً — PASS في تشغيل الحزمة #13 — 2026-12-19

أظهر تدقيق `scripts/verify-card-images.mjs` أن نسخة المدقق السابقة كانت تسمح بحالة `not_found`، ثم ترجع نجاحاً مشروطاً باسم `PASS_WITH_UNAVAILABLE_SOURCE_IMAGES`. كما كانت تقارن عدد ملفات JPG بعدد السجلات المتاحة فقط، ولا تفرض تطابق أسماء الملفات الفعلية واحداً بواحد مع manifest، ولا تفك كل JPEG إلى pixels؛ بل تقرأ marker الأبعاد وتتحقق من الحجم والبصمة.

**التصحيح على فرع audit:**
- أي `not_found` أو `failed` أو `not_attempted` يجعل التشغيل يفشل؛ لا توجد حالة PASS جزئية.
- يفرض المدقق العدد الدقيق، وpasscodes الفريدة، ومسارات الملفات المتوقعة، والتطابق التام بين مجموعة أسماء ملفات الدليل ومجموعة manifest؛ يرفض الملفات الزائدة والمجلدات والروابط الرمزية.
- بعد التحقق من البايتات وSHA-256 والأبعاد، يفك JPEG كاملاً باستخدام `jpeg-js@0.4.4` ويتأكد من أن بيانات RGBA الناتجة تطابق الأبعاد المعلنة.
- أداة فك JPEG مثبتة مؤقتاً داخل workflow لأغراض التحقق فقط، مع `--no-save` و`--ignore-scripts`؛ لا تضاف إلى حزم runtime ولا تصبح اعتماداً للعبة.
- **أثبت تشغيل #13 نجاح هذه القواعد على المجموعة الكاملة:** 3,190 ملف وجه و36 صورة Field Mat، جميعها مفكوكة بالكامل، بلا ملفات مفقودة أو زائدة أو اختلافات manifest. التفاصيل في §21.24.25.
- لا يزال فك الأرشيف المشفّر إلى مجلد المشروع المحلي خطوة منفصلة لم تكتمل.

#### 21.24.21 بوابات الجودة #1360 بعد تقوية validator — PASS — 2026-12-19

اجتاز commit `a37dcf66bc6c9d9b59280e01340e97b2cfe0c1c3` تشغيل Engine and Data Quality Gates #1360:
- Run ID: `50462334770`; conclusion: `success`.
- الوظائف الثلاث نجحت: change-scope detection، Project Control validation، وNode 24 / OCGCore / CPU / build / manifest.
- الوظيفة الأساسية أنهت جميع خطواتها الـ26 بلا failure:
  - OCGCore pinned data، unit tests، project self-check، integration tests.
  - Seeded OCGCore Fuzz: 100/100 مبارزة مكتملة، لا rejected responses ولا unanswered prompts.
  - CPU benchmark وproduction build.
  - حصر official full card faces وField Mats، والتحقق من غياب Anime والروابط الخارجية لمسارات صور البطاقات.
  - Phaser Deck-top، DeckEditor desktop/mobile، app routes/settings/duel، external-network-denied diagnostic، DeckEditor import/export/delete، Phaser image-loader browser regression.
  - Worker Relay + Trystero + WebRTC + PrivateRoom + Lockstep integration.
  - إنشاء card coverage وOCGCore message/prompt reports ورفعها.
- Artifact: `card-coverage-manifest`, ID `17299437678`, size `3,224,325` bytes, SHA-256 `8a95fbe460ec3376663d31425c8932940554152de6e30a2cf3e71176ec83ee43`, expiration `2027-01-02T07:59:24Z`.
- أكد التقرير أن resolver محلي فقط: `local_image_resolver_configured=3201` و`external_image_resolver_configured=0`. وظهرت `local_full_face_match=0` و`local_field_art_crop_match=0` في CI لأن حزمة الصور الخاصة غير مفكوكة داخل workspace؛ لا يعني هذا أن resolver غير معد.
- اختبار Phaser يمر عبر loader/TextureManager الحقيقيين لكنه يستعمل صور fixtures حتمية، ولا يمثل فحصاً بصرياً لكل صور الإنتاج.
- سجّل تقرير اللغة `arabic_missing_for_passcode=3` و`arabic_records_without_passcode=7`. هذه نتيجة مستقلة تحتاج قائمة IDs وتحقيق provenance قبل أي تعديل للنصوص أو إسناد passcodes؛ لا تُفسّر تلقائياً على أنها 10 بطاقات قابلة للعب ناقصة.
- تحذيرات Node/dependency deprecations ظهرت دون أن تفشل البوابات؛ تُترك كتحسين بنية منفصل.

**القرار:** #1360 PASS على commit المدقق الصارم، لكنه لم يشغل صور الحزمة المحلية داخل بيئة CI. يلزم تشغيل pack جديد عبر validator الصارم كما هو مقرر في §21.24.20.

#### 21.24.22 جرد الحدود الفعلية للعمل دون إنترنت — ملفات محلية مقابل خدمات خارجية — 2026-12-19

هذا الجرد يفرّق بين **اعتماد وقت تشغيل التطبيق** و**اعتماد وقت البناء** و**خدمات اللعب الجماعي المتصلة**؛ وجود نسخة محلية من مورد لا يعني أن كل مسارات واجهة المستخدم تستخدمها.

**أولاً — الموارد المحلية المثبتة:**
- Vite يستخدم `publicDir: 'assets'`؛ أصول الإنتاج الثابتة تُضمّن من مجلد `assets`.
- الخطوط المحلية: Cairo وTektur وStone Serif SC؛ لا يوجد استدعاء Google Fonts في ملفات التشغيل التي راجعتها. تشخيص المتصفح أظهر `localFontFailures=[]` و`localFontConsoleErrors=[]`.
- مؤثرات الصوت موجودة تحت `assets/sfx` وتُقرأ من `/sfx/...`؛ ملفات الواجهة، صور الآلهة الثلاثة، وخلفية الدخان shader مولّدة داخل التطبيق.
- ترجمة أسماء ونصوص البطاقات موجودة في `assets/i18n/cards/<locale>.json` وتُحمّل من نفس الأصل؛ ليست خدمة ترجمة خارجية.
- `assets/portraits` يحتوي 40 ملف PNG أساسياً، ومجلد `hd` به 39 ملف PNG إضافياً (منها `custom-deck.png`). هذا مخزون صور مبارزي الذكاء الاصطناعي المحليين، وليس مخزون صور حسابات اللاعبين.
- `assets/flags` يحتفظ بتسعة أعلام محلية بصيغتي PNG وSVG لاستخدامات الواجهة، لكن أعلام ملفات اللاعبين تُعرض الآن كرموز Unicode إقليمية محلية من خط الرموز في نظام التشغيل، لتغطية رموز الدول ذات الحرفين دون CDN.
- خلفية القائمة يتم رسمها محلياً عبر WebGL shader؛ لا يلزم تنزيل صورة خلفية.
- مسارات وجوه البطاقات القياسية والخلفيات المقتطعة أصبحت محلية فقط في resolver، لكن مجموعة الملفات نفسها ما زالت في حزمة مشفّرة ولم تُستخرج إلى مجلد المشروع بعد.

**ثانياً — اتصالات خارجية وقت التشغيل ما زالت قائمة:**
1. **موسيقى الخلفية:** `src/app/music.ts` يستخدم YouTube IFrame API من `https://www.youtube.com/iframe_api`. بعد commit #1363 لا يبدأ المشغل تلقائياً عند أول تفاعل، ولا تُستعاد حالة تشغيل سابقة؛ لا يتصل YouTube إلا بعد فتح لوحة الموسيقى والضغط على Play أو اختيار مقطع. تشغيل المقاطع الثمانية يبقى خدمة إنترنت اختيارية، وليس صوتاً محلياً.
2. **Sentry:** كان يهيئ SDK في إنتاج التطبيق عند الإقلاع. بعد #1363 أصبح تحميل `@sentry/browser` ديناميكياً ومشروطاً بـ`VITE_ENABLE_SENTRY=true`؛ الافتراضي معطل، ودوال الإبلاغ no-op إذا لم يُهيأ SDK.
3. **صور حساب اللاعب:** `src/multiplayer/profile.ts` ما زال يدعم صور YGOPro عبر `ygopro.online`، وصور Discord عبر `cdn.discordapp.com`، وproxy `wsrv.nl` لمسار canvas. أما أعلام اللاعبين فتُعرض كرموز Unicode محلية، ولا تحتاج `flagsapi.com` أو `flagcdn.com`. كما أن IP geolocation معطل افتراضياً كما في §21.24.24.
4. **تحديد الدولة من عنوان IP:** كان `lookupCountry()` يطلب `api.country.is` عند دخول اللوبي. بعد commit `bb7bfd1d` أصبح lookup الشبكي معطلاً افتراضياً، ويُسمح به فقط عند ضبط `VITE_ENABLE_IP_GEOLOCATION=true`. تظل الدولة المخزنة سابقاً قابلة للعرض دون طلب جديد.
5. **GIFات المحادثة:** `src/multiplayer/gifs.ts` يولّد روابط مباشرة من `media.giphy.com` و`static.klipy.com`. استخدامها محصور في ردود/رسائل اللوبي، ويمكن إبقاء اللعب الفردي مستقلاً عنها مع بديل محلي أو تعطيل الصور المتحركة في offline mode.

**ثالثاً — خدمات متصلة تخص اللعب الجماعي والحسابات:**
- Nostr lobby/signaling يستخدم `wss://duelorigins.online/relay` إضافة إلى relays عامة مثل `relay.primal.net`, `relay.nostr.net`, `relay.snort.social`, `offchain.pub`.
- Trystero/WebRTC يستخدم signaling relays؛ وعند طلب TURN تُرسل الواجهة طلباً same-origin إلى `/turn`، ثم Worker يستدعي Cloudflare Calls API لتوليد ICE credentials.
- حسابات Discord وإحصاءات النتائج تعتمد المسارات same-origin `/auth/*` و`/api/*` مثل `/api/me`, `/api/leaderboard`, `/api/start`, `/api/result`. تحميل الحساب لا يحدث أثناء boot؛ هو داخل مسار Multiplayer.
- هذه خدمات اتصال مقصودة لطور اللعب الجماعي عبر الإنترنت. لا نستبدلها ببدائل مزيفة؛ نفصلها خلف شاشة Online ويجب أن تفشل بوضوح دون أن تعطل المبارزة الفردية المحلية. وضع offline الصارم يعني عدم فتح هذه الشاشة/الاتصالات.

**رابعاً — اعتماد وقت البناء وحدود التوزيع دون إنترنت:**
- `npm run build` يشغّل `scripts/prepare-ocgcore.mjs` ثم `scripts/trim-ocgcore.ts`. في workspace نظيف، مرحلة التحضير تجلب CardScripts وBabelCDB وملفات locale من Project Ignis/GitHub عند عدم وجود خرج محلي صالح أو مجلدات مصادر محلية مُمررة عبر `OCG_SCRIPTS_DIR`, `OCG_DATABASE_DIR`, `OCG_LOCALE_DIR`.
- المصادر مثبتة على revisions: CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`، BabelCDB `172462f1e7405c7544cc256471d3310df6e6b7c3`، Distribution locale `54a6e2395c532648ff762540e9615319fac4f51b`. هذا **اعتماد build-time** لا fetch runtime من اللعبة؛ الناتج المقتطع `assets/ocgcore/duel.json.gz` يُضمّن مع الأصول.
- كامل `assets/ocgcore/` مستثنى من Git حالياً؛ لذلك clone جديد لا يملك قاعدة runtime المولدة أو stamps، وسيحتاج إلى جلب مصادر Project Ignis أثناء أول build إذا لم تُجهز له نسخة محلية. هذا يختلف عن التشغيل بعد بناء `dist` كاملاً.
- المشروع الحالي لا يضم اعتماد PWA/Workbox/Service Worker أو Capacitor/Electron في `package.json`، ولا يظهر تسجيل Service Worker أو رابط web app manifest في نقطة الدخول `index.html`. لذلك لا نثبت بعد أن نسخة الويب المستضافة ستعيد تشغيل نفسها offline بعد إغلاق المتصفح أو انتهاء cache؛ يلزم لاحقاً حسم طريقة التوزيع: Service Worker/PWA أو حزمة محلية/Android WebView مع تضمين كامل `dist` والأصول.
- روابط Open Graph/Twitter إلى `duelorigins.online/og-image.jpg` هي بيانات مشاركة اجتماعية وليست مسار تحميل صورة أثناء اللعب.

**الحالة:**
- الموارد المحلية تشمل الخطوط والمؤثرات الصوتية وخلفيات shader ونصوص البطاقات وملفات صور AI. الموسيقى وSentry وتحديد الدولة أصبحت ميزات اتصال اختيارية غير مفعلة افتراضياً.
- لا تزال صور الحسابات وGIFs واتصالات Nostr/WebRTC/Cloudflare تخص خدمات Online ولم تُحوّل إلى موارد محلية.
- لا يزال بناء clone جديد دون إنترنت غير مضمون لأن بيانات OCGCore المولدة ومصادرها غير موجودة في Git؛ تفصيل حقوق وترتيب حزمة offline في §21.24.26.

#### 21.24.23 منع اتصالات الموسيقى والقياس عن بُعد التلقائية أثناء اللعب المحلي — تطبيق مع اختبار متصفح — 2026-12-19

تم تنفيذ تعديلين محدودين يحافظان على الميزات المتصلة عند طلبها، ويمنعان الاتصال غير المقصود أثناء تشغيل اللعبة محلياً:

1. **Sentry أصبح opt-in على مستوى البناء:**
   - أزيل static import لـ`@sentry/browser`; يتم تحميل SDK ديناميكياً فقط في production إذا كان `VITE_ENABLE_SENTRY=true`.
   - الافتراضي الآن معطل، فلا يرسل التطبيق تقارير duel/Core/lobby إلى Sentry ما لم يختَر ناشر نسخة الإنترنت تفعيل المتغير.
   - دوال الإبلاغ لا تفعل شيئاً إن لم يتم تهيئة SDK؛ لم تتغير بنية البيانات المرسلة عند تفعيل Sentry.
2. **YouTube music أصبح بدءه اختيارياً صريحاً:**
   - لم يعد `mountMusic()` يبدأ بث الموسيقى عند أول pointerdown أو keydown عشوائي في التطبيق.
   - لا تُستعاد حالة `playing=true` من localStorage عند فتح التطبيق؛ يُحفظ اختيار المقطع والكتم فقط، وتبدأ الحالة دائماً متوقفة.
   - لا يُنشأ مشغل YouTube إلا بعد فتح لوحة الموسيقى والضغط على Play أو اختيار مقطع. بقي مشغل البث متاحاً اختيارياً عند الاتصال؛ لم نستبدل المقاطع المحمية بحقوق بموسيقى غير مرخصة أو نزيل مكتبة المستخدم.
3. أُضيف إلى اختبار المتصفح الحقيقي شرط يتحقق من عدم إنشاء YouTube player أثناء الإقلاع والتنقل المحلي، ثم ينفذ Play صراحةً ويتأكد أن مسارات callbacks ما زالت تعمل.

**حدود التغيير:** لا يحوّل هذا YouTube إلى مكتبة صوت محلية، ولا يلغي Sentry لمن يفعّله عمداً، ولا يحل بقية خدمات اللوبي/صور الحسابات/GIFs. لكنه يزيل الاتصال التلقائي غير الضروري من مسار اللعب الفردي. اجتازت هذه التعديلات لاحقاً #1363 (run ID `50463939309`) بنجاح: الوظائف الثلاث و29 خطوة في الوظيفة الأساسية، من دون أي failure.

#### 21.24.24 إيقاف تحديد البلد عبر IP افتراضياً — حماية خصوصية اللوبي — 2026-12-19

أُزيلت المكالمة الخارجية التلقائية إلى `https://api.country.is/` من مسار الدخول العادي إلى شاشة Multiplayer:
- تحتفظ `lookupCountry()` بقدرتها على قراءة الدولة المخزنة سابقاً محلياً، لكن لا تُرسل طلب IP-geolocation جديداً إلا إذا ضُبط متغير البناء `VITE_ENABLE_IP_GEOLOCATION=true`.
- الافتراضي في جميع builds هو عدم الاتصال بهذه الخدمة؛ لا يؤثر ذلك على حساب Discord، إنشاء الغرف، Nostr، أو نقل duel state.
- تمت إضافة فحص في `scripts/test-app-routes-browser.mjs` يؤكد أن دخول Multiplayer لا يطلب `api.country.is` في الوضع الافتراضي. لا يزال تشخيص حظر HTTP الخارجي يرصد أي خدمة أخرى تُستدعى، مثل YouTube بعد اختيار Play صراحةً.
- أضيفت تعريفات TypeScript لمتغيري `VITE_ENABLE_SENTRY` و`VITE_ENABLE_IP_GEOLOCATION`.

**نتيجة التحقق:** اجتاز commit `bb7bfd1dcdf34bcc2c579dfdabfc022054c0ea38` بوابات #1364 (run ID `50464560667`) بنجاح. اكتملت الوظائف الثلاث وكل الخطوات الـ26 للوظيفة الأساسية بلا failure، بما فيها app routes وdiagnostic حظر HTTP الخارجي؛ بذلك اجتاز اختبار عدم إرسال طلب `api.country.is` افتراضياً.

#### 21.24.25 حزمة الصور #13 — فحص JPEG الكامل ورفع نسخة مشفّرة — PASS — 2026-12-19

**تشغيل الحزمة:**
- Workflow run #13، ID `50462846918`; conclusion `success`; head SHA وقت التشغيل `0626ab927bc750fb567ae6208a952ae36f3673b5`.
- اجتازت جميع خطوات job `Download, verify and encrypt local card artwork`، بما فيها تنزيل الوجوه القياسية، وتنزيل Field Mat crops، وتثبيت مفكك JPEG، والمدقق الصارم، وبناء الأرشيف المشفر ورفعه.
- manifest الوجوه: `notFound: 0`; manifest Field Mats: `notFound: 0`.
- المدقق طبع `status: "PASS"`، و`allCatalogFacePasscodesAvailable: true`، و`unavailableFullCardFaces: []`.
- فكّ بالكامل `3,190` ملف JPEG للوجوه و`36` ملفاً للخلفيات؛ `totalFullyDecodedJpegs: 3226`، وإجمالي بايتات الصور بعد الفك `462,106,508`. جرى أيضاً التحقق من تطابق الأبعاد وSHA-256 لكل ملف مع manifest، والتطابق التام لمجموعات الملفات، وغياب الملفات الإضافية أو الروابط الرمزية.
- Artifact ID: `17299514332`; name `private-official-card-artwork-encrypted`; size `466,382,165` bytes; GitHub artifact SHA-256 `7a22ca5ff1c665bfe87daa0cd6962c5f955e04e3c3e4619850c2fcf5fb649adc`; expires `2026-12-20T08:20:37Z`.
- أعيد تنزيل artifact بواسطة GitHub connector إلى مساحة العمل باسم `private-official-card-artwork-encrypted-run13.zip`. النسخة المنزلة مشفرة؛ لم يتم فكها أو استخراجها في هذا التشغيل.

**التشفير وحماية المصدر:**
- محتوى الصور يُعبأ في TAR ثم AES-256-CBC، ومفتاح AES/IV يغلّفان بـRSA-3072 OAEP SHA-256.
- الأرشيف الداخلي الواضح ومفتاح فك التشفير الخاص لم يُرفعا إلى المستودع؛ تم رفع الحزمة المشفرة فقط.
- لا يُنشر أي artwork binary في Git العام. لا يعني النجاح الآلي منح حقوق إعادة النشر أو الاستخدام التجاري؛ مصدر الصور نفسه يسجل صراحةً أن حقوق artwork محفوظة لأصحابها.
- **ما لم يكتمل:** استخراج الصور إلى `assets/cards/full/` و`assets/cards/cropped/` في نسخة عمل المشروع، والتحقق من سلامة الأرشيف بعد فك تشفيره محلياً، ثم اختبار عرض عينات حقيقية من الإنتاج داخل واجهة اللعبة. هذه خطوة منفصلة معلقة بسبب تعذر أداة تحليل الملفات في بيئة العمل؛ لا نعلن أن مجلد الصور المحلي قد امتلأ بعد.

**القرار:** المجموعة من حيث الاكتمال البنيوي وسلامة JPEG مثبتة على CI. لا نحتاج إلى إعادة تنزيلها الآن؛ الخطوة التالية هي استعادة القدرة على فك الحزمة المشفرة بشكل موثوق ثم تثبيتها محلياً دون كشفها في Git العام.

#### 21.24.26 تقييم حقوق وتعبئة بيانات OCGCore اللازمة للبناء offline — تحديث الترخيص والحاجز الصريح — 2026-12-19

**فحص مصادر الترخيص عند الـrevisions المثبتة:**
- `ProjectIgnis/CardScripts/COPYING` عند revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` هو نص GNU Affero General Public License (AGPL) v3. كما أن README الرسمي يصف المستودع بأنه canonical card-script collection ويذكر AGPLv3 ضمن حقوقه وترخيصه: https://github.com/ProjectIgnis/CardScripts.
- `ProjectIgnis/Distribution/LICENSE` عند revision `54a6e2395c532648ff762540e9615319fac4f51b` هو AGPLv3. README يقول إن أصول اللعبة ـ باستثناء صور البطاقات ـ ترتبط بتراخيص/إشعارات المصدر في ملفات LICENSE/COPYING الخاصة بكل جزء. يجب المحافظة على notices والائتمان عند أي حزمة محلية.
- `ocgcore-wasm@0.1.6` مثبت في `package-lock.json` بإصدار وبصمة integrity، وحقله `license` هو MIT. صفحة الحزمة المنشورة تذكر أيضاً MIT: https://jsr.io/@n1xx1/ocgcore-wasm@0.1.6.
- `ProjectIgnis/BabelCDB` عند revision `172462f1e7405c7544cc256471d3310df6e6b7c3`: GitHub metadata ترجع `license: null`، والشجرة recursive لذلك الـcommit لا تعرض مساراً باسم LICENSE أو COPYING أو NOTICE. README يوضح أن المستودع يضم قواعد بيانات SQLite تُزامن مع خوادم EDOPro، لكنه لا يذكر ترخيصاً مستقلاً للـCDB. هذا **لا يثبت أنها بلا حقوق أو يمنع استعمالها**؛ بل يعني أن ترخيص بيانات البطاقات لا يمكن إثباته من الملفات المتاحة في الـrevision المثبت.
- README مستودعات DeltaUtopia/DeltaPuppetOfStrings يوضح أن المحتوى مولّد من CardScripts وBabelCDB وأن تراخيص الأجزاء ترجع إلى المستودعات المصدرية؛ لذلك لا يجوز افتراض أن ترخيص CardScripts AGPL يغطي تلقائياً قاعدة CDB.
- **قرار التوزيع:** لا ننشر `cards.cdb` ولا `data.json.gz` أو `duel.json.gz` المشتقين منه في المستودع العام ولا نضعهما في release عام قبل تأكيد ترخيص BabelCDB/بيانات النصوص على نحو مستقل. يمكن مواصلة تجهيز آلية محلية خاصة، لكن يجب فصلها عن قرار إعادة التوزيع.

**حالة بناء التطبيق:**
- `.gitignore` يستثني كامل `/assets/ocgcore/`, وهو مكان `data.json.gz` و`duel.json.gz` وrevision stamps وملفات الترخيص التي ينتجها/يستهلكها build.
- `scripts/prepare-ocgcore.mjs` يحتاج Node 24 بسبب `node:sqlite`. يتحقق أولاً من stamp وبصمة المخرجات؛ إذا لم يجد حزمة مطابقة ينشئ worktree مؤقتاً ويجلب CardScripts وBabelCDB عند الـrevisions المثبتة، ويجلب `config/strings.conf` و`LICENSE` من Distribution.
- يمكن تمرير مصادر موجودة محلياً عبر `OCG_SCRIPTS_DIR`, `OCG_DATABASE_DIR`, `OCG_LOCALE_DIR`. لكن مساري CardScripts وBabelCDB يتحققان حالياً عبر `git rev-parse HEAD` من أن المجلد هو checkout على الـrevision الدقيق؛ مجلد ZIP مفكوك بلا `.git` لا يكفي. locale override يُقرأ محلياً وتُحتسب بصمته.
- `contentFingerprint.mjs` يحسب SHA-256 حتمياً لملفات المدخلات، متجاهلاً mtime؛ ويُدرج إعدادات الإصدار، وملفات Lua وCOPYING، و`cards.cdb`، وlocale strings/license في fingerprint. هذا جيد لمنع cache قديم بصمت، لكنه لا يوفّر المدخلات نفسها لنسخة clone جديدة.
- `scripts/trim-ocgcore.ts` ينتج `assets/ocgcore/duel.json.gz` مع `duel.revision` من البيانات بعد تقليمها إلى البطاقات والسكريبتات التي يحتاجها هذا المشروع.
- نتائج #1368 تؤكد أن build متصل بالشبكة ينجح مع بيانات Project Ignis المثبتة؛ لا تمثل هذه نتيجة build offline لأن workflow يستطيع جلب المصادر.

**تغيير fail-closed أُضيف الآن على فرع audit:**
- عند ضبط `OCGCORE_OFFLINE=true`، يعيد السكربت استخدام cache المطابق إذا كان موجوداً.
- إذا كان cache مفقوداً أو stamp غير صالح، لا يحاول الاتصال بالشبكة. يتطلب وجود `OCG_SCRIPTS_DIR` و`OCG_DATABASE_DIR` و`OCG_LOCALE_DIR` محلياً؛ وما زالت فحوص revisions الفعلية مطبقة على CardScripts وBabelCDB.
- إذا غابت أي من المصادر المحلية الثلاثة، يتوقف برسالة تذكر المتغيرات المطلوبة وتؤكد أن network fallback لم يُنفذ.
- أضيف اختبار child-process حقيقي ينشئ workspace مؤقتاً بلا cache ولا مصادر، ويشغّل السكربت تحت الوضع offline ويتأكد من رفضه قبل أي محاولة تنزيل. اجتاز في #1369.
- أضيفت خطوة CI تكرر `npm run prepare:ocgcore` بعد تجهيز cache في نفس الـworkspace مع `OCGCORE_OFFLINE=true`. اجتازت في #1370، وأثبتت أن التحضير وتقليص بيانات OCGCore يعيدان استخدام cache ذي stamps المطابقة دون تنزيل جديد. كما أن الوظائف الـ26 الأساسية كلها نجحت، ومنها production build وbrowser/Worker Relay.

**الخطة المتبقية:**
1. إبقاء الترخيص غير المحسوم لقاعدة BabelCDB مانعاً لأي نشر عام لبيانات CDB أو مشتقاتها إلى أن يتضح نطاق الإذن.
2. إعداد حزمة محلية منفصلة تشمل المخرجات المثبتة وstamps وnotices أو مصادر git الكاملة بالـrevisions المحددة، لتجنب اتصال build في جهاز المستخدم بعد الحصول عليها بصورة مشروعة.
3. بعد اجتياز `build:offline` في #1371، تبقى خطوة اختبار `dist` كاملة على جهاز/بيئة معزولة دون شبكة، بما يشمل كل الصور المحلية بعد استخراجها.
4. حسم PWA/Service Worker أو Android WebView كتغليف توزيع لاحق، بعد ثبات موارد التشغيل.

**نتيجة CI #1370:** run ID `50473146421`، conclusion `success`، على commit `c53f955f6332e0879d8533558419faf8aec301a5`. اجتاز الاختباران المتقابلان: رفض fail-closed عند غياب cache والمصادر (#1369)، وإعادة استخدام cache في وضع offline بعد تجهيزه (#1370). Artifact `card-coverage-manifest` ID `17303797075`، الحجم `3,133,830` bytes، SHA-256 `6623a6d9de92d4092866453ad31250b9b52083ab30158c5781f22bef0b38b72a`.

**الحالة:** ثبت منع التنزيل عند غياب المصادر، وإعادة استخدام cache محلي مُجهّز، واجتياز production build عبر `npm run build:offline` في #1371. ما زال اختبار `dist` كاملة دون شبكة على جهاز مستقل غير منفذ، كما أن clone جديداً يحتاج حزمة مصادر محلية git كاملة أو cache مولداً مع stamps/notices وترخيصاً واضحاً لقاعدة BabelCDB.

#### 21.24.29 بناء الإنتاج عبر وضع OCGCore offline — #1371 PASS — 2026-12-19

- أضاف commit `50679edc84915984c73ebc62e9209b629fbeebd5` الأمرين `npm run build:offline` و`npm run dev:offline` عبر مشغل cross-platform يمرر `OCGCORE_OFFLINE=true` إلى أمر npm الفرعي.
- غيّرت بوابة الجودة خطوة Build production bundle لتشغّل `npm run build:offline` بعد خطوة التحضير online وخطوة إعادة استخدام cache offline.
- Run #1371، ID `50473750669`: conclusion `success`; الوظائف الثلاث وكل الخطوات الأساسية الـ26 نجحت بلا failure.
- نجحت الخطوة 6 `Verify prepared OCGCore cache is reusable in offline mode`، ثم نجحت الخطوة 12 `Build production bundle with OCGCore offline guard`.
- جميع خطوات unit/self-check/OCGCore integration/Fuzz/CPU/browser/Worker Relay/PrivateRoom/Lockstep اكتملت بنجاح في نفس التشغيل.
- Artifact `card-coverage-manifest` ID `17303448889`; الحجم `3,042,588` bytes; SHA-256 `c563967471d087e8896a9c7cdc057689abd0a0b804b178dec79ffcf6d419e6ae`.
- **نطاق الإثبات:** build استعمل cache سبق تجهيزه في الـworkspace نفسه. هذا يثبت أن الإنتاج يستطيع إعادة استخدام بيانات المحرك المحلية دون جلب مصادر OCGCore خلال build، لكنه لا يثبت بعد أن clone جديد بلا assets/ocgcore يمكنه البناء offline، ولا يثبت أن كل `dist` تعمل بعد نقلها لجهاز آخر بلا اتصال.

**النتيجة:** أصبح لدى المشروع مساران واضحان: `npm run build` المعتاد الذي يسمح بتجهيز المصادر عبر الإنترنت عند الحاجة، و`npm run build:offline` الذي يفشل مغلقاً إذا لم يجد cache صالحاً أو مصادر محلية مثبتة. لا يتغير الأمر العادي، ولا يتم تضمين قواعد CDB أو بيانات المحرك في Git العام.


#### 21.24.30 استبدال هولوغرامات المبارزة البعيدة بأصل محلي — 2026-12-19

أظهر فحص شجرة الفرع #2 الحالي `audit/engine-quality-roadmap-20261123` مسار اتصال إضافياً في `src/scenes/DuelScene.ts`: عند تفعيل خيار Holograms ووجود وحش مكشوف، كان التطبيق ينشئ `Image()` ويطلب صورة لكل passcode عبر `wsrv.nl` وسيطاً إلى `ygopro.online/assets/holograms/<passcode>.png`. هذا مسار تشغيل خارجي اختياري، لكنه لم يكن ضرورياً لقواعد المبارزة وكان يجعل تفعيل الهولوغرامات يعتمد على الإنترنت.

**التغيير:**
- أزيلت عناوين `wsrv.nl` و`ygopro.online` من مسار الهولوغرام في DuelScene.
- أضيف أصل SVG محلي أصلي `assets/ui/hologram-overlay.svg` (512×512) بتأثير إسقاط ضوئي مجرد، وتُحمّل صورته من `BASE_URL/ui/hologram-overlay.svg` ثم يعاد استخدام texture نفسه لجميع البطاقات. بقي خيار Holograms قابلاً للتفعيل، وبقي HologramPipeline الحالي لتأثير اللمعان في WebGL.
- لا يدّعي هذا الأصل أنه رسم وحش فردياً مطابقاً لصور holograms السابقة؛ إنه بديل بصري محلي عام إلى أن تتوفر أصول محلية مسموح بها.
- عُدّل اختبار المتصفح الحقيقي ليفعّل تفضيل Holograms، ويتحقق من استجابة SVG وفكها في Chromium، ويتأكد من عدم وجود طلبات HTTP(S) خارجية في نطاق Solo Duel الأول. الاختبار يثبت تقديم المورد وعزل الشبكة في سيناريو Solo؛ ولا يثبت بعد مطابقة بصرية لكل وحش على لوحة اللعب أو جودة العرض على Android/WebView.

**النتيجة:** PASS في CI #1372 (run ID `50484764566`) على commit `33a646dc51b6bc7cbf0049d927d2b2fe212f71df`، وأُعيد اجتياز مسار المتصفح في #1375 (run ID `50485898201`) على رأس أحدث. نجح تحميل SVG المحلي `200 image/svg+xml`، واجتاز Solo مع Holograms assertion عدم وجود طلبات HTTP(S) خارجية. لا يثبت هذا وحده المطابقة البصرية لصور hologram الفردية أو Android/WebView.

**الحالة:** PASS ضمن اختبار Chromium/مسار Solo الذي جرى تغطيته. لا تغيير في OCGCore أو Lua أو قواعد بيانات البطاقات أو بروتوكول اللعب الجماعي. لا تغيير في `main` ولا دمج.


#### 21.24.31 منع صورة Discord من الاتصال أثناء Solo بعد تسجيل دخول سابق — 2026-12-19

**المشكلة المثبتة من مسار التنفيذ:**
- تقوم شاشة Multiplayer باستدعاء `loadAccount()` بعد دخول اللوبي، ويحتفظ `src/multiplayer/account.ts` بنسخة `latest` في ذاكرة الوحدة عبر `signedIn()`.
- كان `DuelScene.buildPlate()` يستدعي `signedIn()` لكل مبارزة محلية أيضاً، ثم يعرض Discord avatar عبر `plateLook()` و`avatarCanvasURL()`، ما يرسل طلباً إلى `wsrv.nl` ثم CDN Discord حتى بعد مغادرة اللوبي وبدء Solo.
- لذلك لم يكن اختبار Solo بمستخدم غير مسجل كافياً لإثبات خلوه من الاتصالات الخارجية.

**التغيير:**
- أصبحت صور اللاعبين البعيدة والعلم/الإطار المرتبط بهما محصورة في سياق Multiplayer والمشاهدة حيث توجد `people` القادمة من بيانات الجلسة.
- في Solo، يستخدم جانب اللاعب صورة بطاقة الـAce من المجموعة المحلية، ويستخدم جانب الخصم صورة AI المحلية؛ يقرأ `DuelScene` بيانات `signedIn()` محلياً للاسم/السجل والإطار فقط، لكنه لا يستخدم Discord avatar في صورة لوحة Solo؛ ويعرض بدلاً منه صورة Ace المحلية.
- لم تتغير واجهة حساب Discord أو avatar داخل اللوبي أو نقل بيانات اللعب الجماعي.
- عُدّل اختبار Chromium: يعترض `/api/me` في سياق Multiplayer ويرجع حساباً اختبارياً صالحاً مع Discord avatar ومن دون اختيار Dorm كي لا يبدأ اتصال غرفة جماعية، ثم يغادر إلى Solo ويبدأ مبارزة فعلية. يتحقق الاختبار من عدم وجود طلبات HTTP(S) خارجية في Solo، وعدم فتح WebSocket خارجي، وعدم استدعاء TURN/Relay endpoints المحلية خلال نطاق اللعب الفردي.

**حدود الإثبات:** الحساب الذي يعيده الاختبار fixture لا يستخدم بيانات اعتماد حقيقية؛ لكنه يختبر تدفق `loadAccount → signedIn → عودة إلى Solo` في التطبيق نفسه. لا يختبر Android/WebView بعد.

**نتيجة CI #1375 — PASS:**
- run ID `50485898201`، head SHA `2a622f1cbb6959317ee55cb43ce373baa32c667e`، جميع الوظائف الثلاث انتهت `success`، ووظيفة التطبيق اجتازت 30 خطوة بما فيها الخطوتان 20 (App Routes/Settings/Duel) و21 (حظر HTTP خارجي).
- Unit: `878/878` PASS. OCGCore/Duel integration: `194 PASS / 0 FAIL / 3 SKIP` من 197. Seeded OCGCore fuzz: 100/100 مبارزة مكتملة. CPU benchmark و`build:offline` وDeck-top وDeckEditor وPhaser card image loader وWorker Relay/Trystero/WebRTC/PrivateRoom/Lockstep وcoverage/matrix كلها PASS.
- سجل المتصفح يؤكد أن `/api/me` التجريبي أُعيد بنجاح في Multiplayer، وأن طلب Discord CDN للصورة بقي في النطاق `online` فقط. حجب التشخيص هذا الطلب مرة واحدة (`attempted: 1`, `blocked: 1`) ولم يتلق أي استجابة خارجية.
- في أول Solo بعد ذلك الحساب: قائمة طلبات HTTP(S) الخارجية `[]`، واتصالات WebSocket الخارجية `[]`، وطلبات TURN/Relay المحلية `[]`. اجتازت أيضاً الصورة المحلية للهولوغرام.
- CI #1373 (commit `3c56969...`) فشل في tsc بسبب بقاء مراجع `account` بعد إزالة تعريفه؛ أصلحها `2a622f1...` مع إعادة بيانات الاسم/الإحصاءات المحلية، واجتاز #1375. CI #1374 أُلغي بواسطة التزامن بعد وصول التعديل الأحدث ولا يُحسب نجاحاً أو فشلاً وظيفياً.
- Artifact `card-coverage-manifest` ID `17309331196`، الحجم `3,042,104` bytes، SHA-256 `db8cb4692104d92b7e457a2644e255ef0c0e391dd4eaba4709247a035d5b0572`، expiry `2027-01-02T12:18:28Z`.

**حدود الإثبات:** هذا يثبت عدم اعتماد Solo في السيناريوهات المغطاة داخل Chromium مع جلسة حساب سبق تحميلها، كما يثبت عدم استجابة الطلب الخارجي في diagnostic mode. لا يثبت إغلاق كل حواف الشبكة في جميع حالات التطبيق أو Android/WebView أو cold start على جهاز مستقل. لا تغيير في OCGCore أو قواعد بيانات البطاقات أو بروتوكول Multiplayer. لا تغيير في `main` ولا دمج.

#### 21.24.32 إغلاق تسرب Discord avatar في Solo والتحقق المتكامل — CI #1375 PASS — 2026-12-19

هذا التحديث يحسم الحالة المفتوحة في §21.24.31، ويجمع الأدلة التي تم فحصها من سجل الوظيفة لا من حالة GitHub العامة فقط.

- CI #1372 (run `50484764566`) أثبت بديل الهولوغرام المحلي في Chromium.
- المحاولة #1373 (run `50485387294`) فشلت في TypeScript build لأن إزالة local account variable تركت بعض مراجع الاسم والإحصاءات في لوحة LP. تم الحفاظ على بيانات الحساب محلياً مع استمرار حذف فرع تحميل صورة Discord في Solo.
- CI #1374 (run `50485729315`) أُلغي بسبب سياسة تزامن workflow بعد وصول التصحيح اللاحق؛ لا يعامل كنجاح.
- CI #1375 (run `50485898201`) نجح على SHA `2a622f1cbb6959317ee55cb43ce373baa32c667e`: كل الوظائف الثلاث نجحت، ووظيفة التطبيق نفذت 30 خطوة بلا فشل. Unit 878/878؛ Integration 194 PASS / 0 FAIL / 3 SKIP؛ fuzz 100/100؛ production build عبر `build:offline`؛ browser وWorker/Relay/WebRTC/PrivateRoom/Lockstep كلها PASS.
- Browser fixture أنشأ حساباً ذا Discord avatar عبر `/api/me` في Multiplayer، دون team حتى لا يدخل غرفة، ثم عاد إلى Solo وبدأ مبارزة. أثبت log أن طلب Discord CDN وقع في نطاق Multiplayer فقط؛ diagnostic حظره مرة واحدة ولم يتلق استجابة. في Solo نفسه لم توجد طلبات HTTP(S) خارجية أو WebSockets خارجية أو طلبات `/turn` و`/relay`.
- نجح تحميل `assets/ui/hologram-overlay.svg` محلياً، واختبار خيار Holograms لم يسجل أي طلب HTTP(S) خارجي خلال Solo.
- نطاق هذا الإثبات هو browser route المحدد. لم يُختبر تشغيل cold-start/ملف `dist` على جهاز منفصل دون شبكة ولا Android WebView. تظل صور البطاقات الرسمية غير مستخرجة محلياً والحزمة #13 مشفرة؛ ولذلك لا نعلن اكتمال Offline.

**الحالة:** Discord avatar leak في Solo = PASS ضمن النطاق المختبر؛ Local Solo request isolation = PASS في Chromium. بقية مراحل offline packaging/card-image extraction وcold-offline/Android = TODO.

#### 21.24.33 خط أساس الاتصالات الخارجية في مسارات التطبيق المحلي — CI #1375 — 2026-12-19

**سجل الرصد observe-only من متصفح Chromium في الوظيفة الأساسية لـ#1375 (run ID `50485898201`):**
- إجمالي طلبات HTTP(S) إلى أصل خارج التطبيق: **طلب واحد فقط**. نوعه GET لصورة Discord، والمضيف `cdn.discordapp.com`، ووضع الاختبار `multiplayer-entry` ونطاقه `online`.
- لا توجد طلبات خارجية مسجلة في أوضاع Boot/Title/Setup/Watch/Deck Editor/Settings/Solo. وبالذات بعد تحميل حساب Discord التجريبي والرجوع إلى Solo، كان عدد طلبات HTTP(S) الخارجية صفراً.
- اتصالات WebSocket التي سجلها Playwright كانت إلى خادم Vite المحلي `ws://127.0.0.1:4180` (HMR)، وليس إلى مضيف خارجي. لا اتصالات WebSocket خارجية في نطاق Solo.
- `sameOriginServiceRequests` كان فارغاً: لم يستدعِ مسار التطبيق المحلي `/turn` أو `/relay`.
- في diagnostic منفصل مع حظر off-origin HTTP(S)، تم حظر طلب Discord المتوقع في Multiplayer مرة واحدة، ولم تصل أي استجابة خارجية. لا ينبغي تفسير ذلك بأن Multiplayer أصبح offline؛ الصورة البعيدة تبقى جزءاً من عرض الحساب online.

**استثناءات مقصودة يجب إبقاؤها واضحة:**
- YouTube IFrame API يُحمّل بعد إجراء المستخدم Play صراحةً؛ اختبار قبول المسارات يضع stub للاعب، ولذلك يختبر سلوك callback/intent ولا يثبت أن بث YouTube يعمل دون اتصال.
- Sentry لا يبدأ إلا في production عند `VITE_ENABLE_SENTRY=true`، وتحديد الدولة عبر IP لا يبدأ إلا عند `VITE_ENABLE_IP_GEOLOCATION=true`.
- Nostr وTrystero/WebRTC/TURN وDiscord APIs وavatars/GIFs هي خدمات سياق Multiplayer/Online وليست متطلبات Solo.
- روابط Discord/GitHub في Title لا تجلب بيانات تلقائياً؛ هي روابط يفتحها المستخدم.

**حدود الإثبات:** هذا baseline لتدفقات المتصفح التي ينفذها `scripts/test-app-routes-browser.mjs` على تطبيق Vite الفعلي. لا يمثل فحصاً لكل مسارات المستخدم الممكنة أو traffic capture على Android، ولا اختباراً لنسخة `dist` مع firewall نظام التشغيل. يظل cold-start offline على جهاز مستقل وAndroid/WebView TODO.

**الحالة:** LOCAL_APP_NETWORK_BASELINE = PASS ضمن مسارات Chromium المغطاة. Online-only dependencies مصنفة ولا ينبغي تعطيلها داخل Multiplayer دون تصميم بديل.


#### 21.24.34 إلزام عزل الشبكة والتحقق من حزمة الإنتاج dist — CI #1385 PASS — 2026-12-19

**سبب إضافة البوابة:**
- كان اختبار routes مع حظر HTTP(S) خارج التطبيق تشخيصياً مع `continue-on-error: true`؛ أي تراجع في عزل الشبكة كان يمكن أن يظل دون إسقاط بوابة الجودة.
- كان الاختبار يجري على خادم Vite التطويري فقط، ولا يشغّل حزمة `dist` المبنية في المتصفح.
- commit `82376e8846e05689af92b115edd00f1ccc7067c6` أزال `continue-on-error` وجعل اختبار التطوير مع الحجب إلزامياً، وأضاف اختباراً مماثلاً لحزمة الإنتاج عبر Vite Preview مع `APP_SERVER_MODE=preview` و`APP_NETWORK_POLICY=deny-external-http`. يرفض الاختبار وضع preview إن لم يكن حجب HTTP(S) مفعلاً، ويتحقق من وجود `dist/index.html` قبل التشغيل.

**المحاولة الأولى وتصحيح الاختبار:**
- CI #1384 (run ID `50528158896`) فشل فقط عند `waitForDuel` في اختبار production dist. أظهر screenshot أن Phaser دخل بالفعل إلى مشهد المبارزة وعرض اختيار Rock/Paper/Scissors، كما لم يسجل تقرير المتصفح أي page errors. سبب الفشل أن مساعد Playwright كان يعتمد على `window.__game`، بينما يعرّف التطبيق هذا المرجع في وضع DEV فقط.
- صُحح ذلك في commit `ee46fc8b0eb346e547df9c11adaa1aa668ee4c72`: أصبح مرجع Phaser متاحاً عند DEV أو عندما تكون `VITE_BROWSER_E2E=true`. يضبط هذا المتغير في خطوة بناء CI الخاصة باختبار الإنتاج فقط؛ البناء الاعتيادي لا يمرر هذا المتغير، فلا يضيف `window.__game` إلى نسخة المستخدم الاعتيادية.
- أضيف إلى تقرير المتصفح حقل `browserTestHooks` ونص يشرح أن production acceptance يستخدم hook خاصاً ببيئة الاختبار. لا توجد تغييرات في منطق المبارزة أو OCGCore بسبب هذا التصحيح.

**نتيجة CI #1385 — PASS:**
- Run ID `50529090261`، run #1385، exact tested HEAD `ee46fc8b0eb346e547df9c11adaa1aa668ee4c72`. اكتملت الوظائف الثلاث بنجاح، ومنها وظيفة Node 24 ذات 31 خطوة.
- اختبارات الوحدة: 879 PASS / 0 FAIL. OCGCore/Duel integration: 194 PASS / 0 FAIL / 3 SKIP من 197. Seeded Fuzz: 100/100 مبارزة مكتملة، 72,151 prompt، و72,151 response مقبول، و0 مرفوض.
- Build `npm run build:offline` نجح، مع `VITE_BROWSER_E2E=true` في بناء اختبار الإنتاج فقط. نجح أيضاً CPU benchmark وإعادة استخدام cache OCGCore في الوضع offline.
- Deck-top وDeckEditor desktop/mobile واختبارات الاستيراد/التصدير/الحذف وPhaser card-image-loader وWorker Relay/Trystero/WebRTC/PrivateRoom/Lockstep كلها PASS.
- بوابة عزل الشبكة على خادم التطوير: PASS. اختبار production `dist` على Vite Preview مع حظر off-origin HTTP(S): **48/48 سيناريو PASS**، ولا page errors.
- تقرير production: محاولة HTTP(S) خارجية واحدة فقط في شاشة Multiplayer entry لطلب صورة Discord avatar؛ تم حجبها (1 blocked، 0 external responses). لا طلبات off-origin في Solo، ولا WebSocket خارجي، ولا TURN/relay service calls في Solo. لا account API requests أثناء مسار local Solo ولا analytics requests.
- حمّل المتصفح الخطوط المحلية Tektur وCairo بنجاح، واستجاب SVG الهولوغرام المحلي بـ200 و`image/svg+xml`. نجحت المبارزة المحلية، وفتح القائمة واستئنافها والخروج وإعادة دخول مبارزة ثانية ضمن مسار الاختبار.
- Artifact `card-coverage-manifest` ID `17326506495`، الحجم 4,058,812 bytes، وينتهي `2027-01-02T19:26:05Z`.

**مقاييس وحدود أخرى من Manifest:**
- 3,208 unique catalogue IDs؛ 3,206 سجلات ذات passcode؛ 3,190 passcodes قياسية فريدة.
- `local_image_resolver_configured=3206` و`external_image_resolver_configured=0`، لكن `local_full_face_match=0` و`local_field_art_crop_match=0` لأن مجلدي JPG المحليين المستثنيين من Git غير موجودين في runner.
- اختبار Phaser image loader يستخدم PNG fixtures حتمية؛ ليس إثباتاً لعرض صور JPG الإنتاجية الـ3,190. ولا يثبت أن أمر `npm run cards:images:setup` نُفذ في جهاز المستخدم.

**حدود الإثبات:**
- إثبات عزل Solo وحزمة dist محدد لمسارات Chromium التي يغطيها `scripts/test-app-routes-browser.mjs`. لا يمثل Android WebView أو جهازاً فعلياً أو اختبار cold-start على جهاز مستقل.
- YouTube IFrame API مُختبر بـstub، لذلك لا يثبت البث الحقيقي بلا اتصال.
- Multiplayer بقي Online-only: صورة Discord avatar الخارجية في سياق Multiplayer لا تزال اعتماداً شبكياً مشروعاً لهذا السياق؛ الاختبار حجب طلب الصورة ولم يدّعِ نجاح اللوبي دون إنترنت.
- `build:offline` أعاد استخدام OCGCore cache مُعداً في نفس CI workspace؛ لا يثبت clone جديداً بلا cache ومصادر محلية.
- تراخيص إعادة نشر الصور وBabelCDB لا تُحسم بهذا الاختبار ولا يجوز استنتاج الإذن من نجاح CI.

**الحالة المحدثة:**
- `LOCAL_SOLO_BROWSER_NETWORK_ISOLATION` = PASS ضمن المسارات المغطاة.
- `PRODUCTION_DIST_NETWORK_DENIAL` = PASS ضمن Chromium acceptance.
- `DEV_SERVER_NETWORK_DENIAL_GATE` = PASS وإلزامي في CI.
- `OFFLINE_COMPLETE` = PARTIAL / NOT YET PROVEN.
- استخراج JPG محلياً والتحقق البصري الفعلي في جهاز المستخدم، واختبار Android/WebView وcold-start offline، وتجهيز clean-clone لمصادر OCGCore، وحسم CDB licensing ما زالت TODO / OPEN.
- `main` باقٍ على `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 OPEN / DRAFT / NOT MERGED. لا merge أو retarget أو deployment.

**التقرير التفصيلي:** [OFFLINE_PRODUCTION_DIST_CI1385_2026-12-19.md](OFFLINE_PRODUCTION_DIST_CI1385_2026-12-19.md).


#### 21.24.35 حظر WebSocket الخارجي مع HTTP(S) في بوابة Offline — CI #1386 PASS — 2026-12-19

**الفجوة السابقة:**
- #1385 فرض حظر off-origin HTTP(S) على خادم التطوير وحزمة production `dist`، لكنه أبقى WebSocket في وضع الرصد فقط. لذلك `websocketConnectionsBlocked=false` في تقرير #1385 كان صحيحاً، ولم نعتبر غياب WebSocket خارجي في السيناريوهات دليلاً على وجود حظر.

**التغيير على الفرع:**
- أضيف `BrowserContext.routeWebSocket` في `scripts/test-app-routes-browser.mjs` عند وضع منع الشبكة. يسمح فقط باتصال WebSocket الذي يطابق عنوان التطبيق المحلي ومخططه؛ يمنع الاتصالات الخارجية الأخرى.
- أضيف `blockedExternalWebSockets` إلى تقرير التشغيل، وفيه mode/scope/URL لكل محاولة محجوبة.
- أصبحت قيمة السياسة الصريحة `APP_NETWORK_POLICY=deny-external-network`. بقيت قيمة `deny-external-http` القديمة مقبولة للتوافق، لكنها تتحول الآن إلى السياسة الموسعة نفسها.
- أضيف probe اصطناعي إلى `wss://offline-websocket-probe.invalid/should-be-intercepted`. اعترضه Playwright وأغلقه بكود 1001. لا يستدعي handler دالة `connectToServer()`؛ في نموذج Playwright لا يتصل WebSocket الموجّه بالخادم ما لم يطلب الاختبار ذلك صراحةً. مرجع API: [BrowserContext.routeWebSocket](https://playwright.dev/docs/api/class-browsercontext#browser-context-route-web-socket) و[WebSocketRoute](https://playwright.dev/docs/api/class-websocketroute).
- بقي WebSocket المحلي الخاص بـVite HMR مسموحاً في وضع التطوير؛ لم يحجب الاختبار اتصالي `ws://127.0.0.1:4180` اللذين رصدهما خلال الإقلاع وإعادة التحميل.

**نتيجة CI #1386 — PASS:**
- Run ID `50530298926`، run #1386، exact tested head `3e88ed2bb88cdce6da062a9b32f48c4760685be5`. الوظائف الثلاث نجحت، ووظيفة Node 24 أكملت 31/31 خطوة.
- تقرير منع الشبكة على خادم التطوير: 49/49 سيناريو PASS. تقرير منع الشبكة على production `dist`: 49/49 PASS.
- probe الـWebSocket الخارجي اعترض في الوضعين وأُغلق بكود 1001؛ عدد WebSockets المحجوبة = 1 في كل تقرير (probe فقط). لم يسمح الاختبار بأي off-origin WebSocket من التطبيق. في التطوير ظهر اتصالان HMR محليان إلى `127.0.0.1:4180` وسمح بهما. في production لم يُسجّل التطبيق أي WebSocket خارجي.
- بقيت محاولة HTTP(S) الخارجية الوحيدة صورة Discord avatar في Multiplayer entry؛ حُجبت (1 blocked / 0 responses). Solo لم يرسل HTTP(S) خارجياً أو WebSocket خارجياً أو طلبات TURN/Relay. لا page errors.
- اختبارات الوحدة 879/879؛ تكامل OCGCore 194 PASS / 0 FAIL / 3 SKIP؛ Fuzz 100/100 مبارزة، 72,151 استجابة مقبولة، 0 مرفوضة و0 غير مجابة، و0 field/chain/UID mismatch.
- Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep = 39/39؛ DeckEditor IO = 17/17؛ Phaser image loader = 9/9؛ واختبارات Deck-top وDeckEditor desktop/mobile وبناء الإنتاج والـCPU والـmanifest كلها PASS.
- Artifact `card-coverage-manifest` ID `17326537666`، الحجم 4,161,042 bytes، expiry `2027-01-02T19:37:04Z`.

**قيود ما زالت قائمة:**
- هذا الإثبات ضمن Chromium ومسارات `scripts/test-app-routes-browser.mjs`؛ لا يعادل firewall على مستوى النظام ولا إثبات Android WebView أو جهاز فعلي.
- طلب Discord avatar يخص سياق Multiplayer؛ لم يُعلن أن Multiplayer أصبح Offline.
- YouTube IFrame API ما زال stub في route tests؛ لا بث حقيقي بلا اتصال.
- الصور المحلية الحقيقية ليست في CI؛ `local_full_face_match=0` و`local_field_art_crop_match=0`، واختبار Phaser يستخدم PNG fixtures. لم يثبت تثبيت الـ3,190 JPG على جهاز المستخدم.
- `OFFLINE_COMPLETE` يبقى PARTIAL / NOT YET PROVEN. استخراج JPG وتحققها الفعلي، Android/WebView، cold-start offline مستقل، clean-clone OCGCore provisioning، وحسم CDB licensing ما زالت OPEN/TODO.

**حالة بوابة الشبكة:**
- `DEV_SERVER_HTTP_WEBSOCKET_DENIAL` = PASS ضمن Chromium acceptance.
- `PRODUCTION_DIST_HTTP_WEBSOCKET_DENIAL` = PASS ضمن Chromium acceptance.
- `LOCAL_HMR_WEBSOCKET_ALLOWLIST` = PASS ضمن اختبار التطوير.
- `LOCAL_SOLO_EXTERNAL_NETWORK` = PASS ضمن المسارات المغطاة.


#### 21.24.36 بناء Offline-only منفصل والتحقق من الإنتاج مع حجب الشبكة — CI #1388 PASS — 2026-12-19

**الهدف والتمييز عن build:offline القديم:**
- كان npm run build:offline يضمن أن build يعيد استخدام cache OCGCore محلياً ولا يجلب مصادر المحرك عند تهيئة cache بصورة صحيحة؛ لكنه لا يغيّر تلقائياً خيارات/واجهات الاتصال الاختيارية في المنتج النهائي.
- أضيف إصدار منفصل npm run build:offline-app وبيئة تطوير npm run dev:offline-app. لا يستبدل هذا البناء العادي ولا يحذف ميزات Online منه.
- wrapper scripts/run-offline-app.mjs يضبط OCGCORE_OFFLINE=true وVITE_OFFLINE_ONLY=true وVITE_ENABLE_SENTRY=false وVITE_ENABLE_IP_GEOLOCATION=false قبل تشغيل npm build/dev.

**ما يختلف في نسخة Offline-only:**
- مدخل Multiplayer لا يظهر في Title؛ وتمنع بوابة router المركزية فتح شاشة Multiplayer حتى إذا طُلبت بـgo('Multiplayer') مباشرة.
- رابط #lobby ورابط دعوة #duel= يعيدان إلى Title ولا يبدآن طلبات حساب أو Multiplayer.
- روابط Discord/GitHub لا تعرض في Title أو About، كما أزيل نص الدعوة للاتصال بمجتمع Discord من صفحة About في هذه النسخة.
- لا يُركّب مشغل الموسيقى، ولا يمكن للمستخدم بدء تحميل YouTube IFrame API من زر موسيقى.
- تعطيل Sentry وIP geolocation في متغيرات البناء.
- النسخة العادية تظل Online-capable كما كانت؛ اختبار الإنتاج العادي في نفس CI ما زال يرى مدخل Multiplayer ويختبر طلب صورة Discord في سياق Multiplayer بوصفه الاتصال الوحيد الخارجي الذي يُحجب.

**المحاولة #1387 والسبب الجذري:**
- #1387 (run ID 50538892830) مرت بجودة التطبيق العادية ثم فشلت في بناء نسخة Offline-only عند TypeScript build.
- في src/app/screens/deck.ts كان المتغيران searchTimer وpressTimer معلنين عبر ReturnType<typeof window.setTimeout>. بعد تثبيت Playwright/Wrangler صار تعريف Node Timeout يؤثر في overload resolution للبناء الثاني، بينما window.setTimeout في DOM يعيد number.
- أصلح commit a99a6b1e0200431ca62a582c6f2fad662807aaa3 التعريفين إلى number | undefined. لا تغيير لتأخير debounce (120ms) أو long-press (450ms) أو آلية الإلغاء والتنظيف.

**نتيجة CI #1388 — PASS:**
- Run ID 50539526734، exact tested HEAD a99a6b1e0200431ca62a582c6f2fad662807aaa3. كل الوظائف الثلاث انتهت SUCCESS، ووظيفة Node 24 أكملت 33/33 خطوة.
- Unit: 879 PASS / 0 FAIL. OCGCore/Duel integration: 194 PASS / 0 FAIL / 3 SKIP من 197. Seeded Fuzz: 100/100 مبارزة، 72,151 response مقبول، 0 rejected.
- CPU benchmark وcache reuse offline وbuild العادي وbuild Offline-only كلها PASS.
- اختبارات Deck-top وDeckEditor desktop/mobile والمسارات الكاملة وdev/prod network-denial وDeckEditor IO (17) وPhaser card loader (9) وWorker Relay/Trystero/WebRTC/PrivateRoom/Lockstep (39/39) وcoverage/matrix كلها PASS.

**قبول Chromium لنسخة Offline-only الإنتاجية:**
- شُغّلت حزمة dist عبر Vite Preview مع APP_NETWORK_POLICY=deny-external-network وAPP_EXPECT_OFFLINE_ONLY=true.
- 48/48 سيناريو PASS. لا محاولة HTTP(S) خارجية (0 attempted)، ولا استجابة خارجية، ولا WebSocket خارجي صادر عن التطبيق، ولا account/Multiplayer API، ولا analytics، ولا JavaScript page errors.
- probe WebSocket الاختباري فقط يظهر في blockedExternalWebSockets واحداً، إلى wss://offline-websocket-probe.invalid/should-be-intercepted، واعترضه Playwright وأغلقه بكود 1001. لم يحاول التطبيق نفسه فتح أي WebSocket خارجي.
- اختبارات خاصة أثبتت اختفاء زر Multiplayer وروابط Discord/GitHub، وعدم تركيب music control وعدم إنشاء YouTube player، وعدم وجود روابط خارجية في About، وإرجاع #lobby و#duel= إلى Title وعدم تنفيذ account/Multiplayer API.
- نجحت الشاشات المحلية: Title/Setup/Watch/Deck Editor/Settings/Debug، history back/forward، إعدادات الصوت والمؤثرات، ومبارزتا Solo متتاليتان عبر OCGCore WASM مع pause/resume/quit. Tektur/Cairo والخلفية المحلية للهولوغرام تعمل.

**قبول النسخة العادية بالتوازي:**
- خادم التطوير مع منع off-origin HTTP(S)/WebSocket: 49/49 PASS. طلب Discord avatar الوحيد حُجب بلا استجابة خارجية، واتصالا HMR المحليان مسموحان.
- الإنتاج العادي dist: 49/49 PASS. تبقى ميزة Multiplayer ظاهرة، وطلب Discord avatar الوحيد في Multiplayer entry محجوب (1 blocked / 0 external response). هذا ليس بناء Offline-only، ولا يقال إن Multiplayer أصبح بلا شبكة.

**الحالة المحدثة:**
- OFFLINE_ONLY_PRODUCTION_BUILD = PASS في CI #1388.
- OFFLINE_ONLY_CHROMIUM_NETWORK_ISOLATION = PASS: 48/48، 0 external HTTP(S) attempts، 0 application external WebSockets، 0 account/Multiplayer API، 0 analytics، 0 page errors.
- NORMAL_ONLINE_BUILD_REGRESSION = PASS في 49/49 production scenarios؛ ما زالت ميزات Multiplayer في البناء العادي.
- DECK_EDITOR_TIMER_TYPESCRIPT = FIXED.
- OFFLINE_COMPLETE = PARTIAL / NOT YET PROVEN.

**ما لم يثبت بعد:**
- هذا اختبار Chromium على Vite Preview، وليس Android WebView أو هاتفاً فعلياً أو بدء تشغيل cold-start مع إطفاء الشبكة على مستوى نظام التشغيل.
- لا يثبت عرض صور الإنتاج JPG: مجلدات الصور متجاهلة من Git وغيائبة عن runner؛ local_full_face_match=0 وlocal_field_art_crop_match=0. Phaser loader يستخدم PNG fixtures.
- لا يثبت clean clone لم يخزن OCGCore cache من قبل؛ build استعمل cache محضراً في الـCI workspace نفسه.
- لا يثبت بث YouTube دون اتصال؛ النسخة Offline-only تخفي المشغل، بينما اختبار النسخة العادية يستخدم stub.
- لا يحسم تراخيص إعادة توزيع صور البطاقات أو BabelCDB.
- Artifact card-coverage-manifest ID 17331080371، الحجم 4,321,601 bytes، انتهاء 2027-01-02T21:10:29Z.

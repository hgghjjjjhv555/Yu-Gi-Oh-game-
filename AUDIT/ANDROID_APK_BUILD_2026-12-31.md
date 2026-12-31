# تقرير تدقيق وبناء Android APK — 31 ديسمبر 2026

**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**الفرع حصراً:** `audit/engine-quality-roadmap-20261123`  
**الفرع الأساسي:** `main` بقي دون تعديل ولم يُدمج PR #2.  
**النطاق:** مراجعة نقطة التحقق، موارد Offline، دورة حياة المحرك/المشهد/الصور والتنقل، بناء APK Debug، وفحوص ما بعد البناء.

## 1. ملخص النتيجة

- **بناء APK Debug: PASS** — [Android APK workflow #10](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030277237)، run id `53030277237`، commit البناء `1dda7232a2978373d15af66581f35bf7c4e50a2b`.
- **فحوص التطبيق الشاملة: PASS** — [CI #1549](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030258420)، run id `53030258420`، HEAD `0228d9764e649ac03a0b280b9197cd17fcc4fa63`. اكتملت الوظائف الثلاث بنجاح، ووصلت جميع خطوات وظيفة التطبيق إلى النجاح.
- **تنظيف تشغيل البناء المؤقت:** أُعيد `.github/workflows/android-apk.yml` إلى `workflow_dispatch` فقط، وحُذفت علامة التشغيل المؤقتة `AUDIT/APK_BUILD_REQUEST_ONCE_20261231.md`.
- **قبول جهاز Android فعلي:** لم يُنفذ بعد. APK قابل للتثبيت ليس بديلاً عن اختبار الهاتف؛ لذلك تبقى `TASK-009` وبوابة القبول الفيزيائي مفتوحتين.
- **الحزمة Debug وليست Release:** مفتاح التوقيع أنشأه Runner، ولا توجد شهادة إصدار/توقيع إنتاجي أو قبول متجر.
- **صور وجوه البطاقات وField Mat غير مضمنة عمداً**؛ يستخدم التطبيق ظهر البطاقة المحلي ومظهر Field Mat الإجرائي. لا يوجد تنزيل صور أو CDN runtime ضمن هذا الإصدار.

## 2. ملف APK وبياناته

| الخاصية | النتيجة |
|---|---|
| الملف | `YGO-Duel-Origins-offline-debug.apk` |
| الحجم | 37,434,406 bytes |
| App ID | `com.duelorigins.offline` |
| Capacitor | 8.7.2 |
| Android build | Debug / runner-generated debug key |
| commit البناء | `1dda7232a2978373d15af66581f35bf7c4e50a2b` |
| SHA-256 APK | `aeb76a5256b57cc0ffb3a1cd852b51e5eaae069eb7100fc30b8dfc914c8661af` |
| Artifact GitHub | [android-debug-apk · 18355538742](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030277237/artifacts/18355538742) |
| حجم Artifact ZIP | 34,475,883 bytes |
| SHA-256 Artifact ZIP | `8111b08aba485d343db9740685e60e538ef869ca3b2cae6c2835d0a02d337405` |
| انتهاء احتفاظ GitHub | 30 يناير 2027، 20:06:44 UTC |

يتضمن الـArtifact ملف APK مع `BUILD-INFO.txt` و`SHA256SUMS.txt`. تم تنزيله وفحص ZIP integrity للحزمة ولـAPK، ومطابقة SHA-256 محلياً مع سجل البناء.

## 3. ما نفّذه Workflow البناء

اجتازت خطوات التشغيل #10:

1. Checkout للفرع المستهدف فقط.
2. إعداد Node.js 24 وJDK 21 وAndroid SDK 36 / Build Tools 36.0.0.
3. `npm ci` وتجهيز OCGCore المثبت أثناء provisioning.
4. `VITE_ANDROID_APK=true npm run build:offline-app`.
5. فحص وجود `dist/ocgcore/duel.json` وعدم بقاء `.gz`، ومطابقة عنوان Service Worker.
6. التأكد من عدم تضمين حزمة صور البطائق الخاصة.
7. إعداد Capacitor 8.7.2، ثم `cap add android` و`cap sync android`.
8. `./gradlew --no-daemon --stacktrace assembleDebug`.
9. التحقق من APK داخلياً ووجود ملف OCGCore plain JSON والـLua utilities ومسار Service Worker الصحيح، ثم حفظ checksum ورفع Artifact.

هذا بناء تم على Runner متصل بالإنترنت لتثبيت أدوات البناء والاعتماديات وتهيئة مصدر التكامل. هذا لا يعني أن اللعب داخل الحزمة يحتاج إنترنت؛ فموارد Runtime تُعبأ داخل APK.

## 4. فحص محتويات APK بعد التنزيل

فُحص APK كأرشيف ZIP على الملف الناتج، وظهرت النتائج التالية:

- `assets/public/index.html`: موجود.
- `assets/public/offline-sw.js`: موجود.
- `assets/public/ocgcore/duel.json`: موجود.
- `assets/public/ocgcore/duel.json.gz`: غير موجود، وهو متوقع لأن Android/AAPT يعبئه كـ`duel.json`.
- `AndroidManifest.xml`: موجود.
- ملفات DEX: ستة.
- OCGCore: 3,343 بطاقة و2,683 Lua scripts؛ `constant.lua` و`utility.lua` موجودان.
- الموارد المحلية المعبأة: fonts 5، flags 19، portraits 80، SFX 28، UI 20، God artwork 4، zone icons 4، وترجمات نصوص البطاقات 6.
- صور الوجوه: صفر؛ Field Mat crops: صفر، وهو الاستثناء المعلن في تصميم الحزمة وليس فشل تحقق.

تم التحقق من سلامة أرشيف APK وبصمة الملف؛ لم يكن `apksigner` أو `aapt` متاحاً ضمن بيئة الفحص المحلي، ولم ينفذ تثبيت على جهاز فعلي. نجاح Gradle وخطوة التحقق المضمنة في Workflow لا يثبتان اختبار WebView على هاتف فعلي أو جاهزية التوقيع الإنتاجي.

## 5. نقطة مرجعية لاختبارات المحرك والتطبيق

- [CI #1538](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53018411413) نجح سابقاً على كود/اختبارات HEAD `0376b3ba8b0243276353e77ad58b640989d1501d`: 831/831 unit، و153/155 integration مع تخطيين اختياريين، وFuzz 100/100، و50/50 CPU mirrored pairs، واجتازت Production/offline/browser/HTTP-WebSocket denial وAndroid bundled-dist Chromium.
- [CI #1548](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53027474687) تحقق من Project Control وSource Scope على سجل 319 سجلاً، لكنه تخطى وظيفة التطبيق.
- [CI #1549](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030258420) أعاد تشغيل بوابة التطبيق بعد تعديل Workflow المؤقت؛ انتهى SUCCESS. اجتازت Unit وself-check وintegration وFuzz وCPU وproduction build وPhaser وDeckEditor desktop/mobile وroutes/settings/duel وعزل HTTP/WebSocket وoffline-only production/runtime وDeckEditor IO وcard loader وdisabled Worker endpoints وAndroid bundled-dist Chromium وتوليد manifests.
- Run #1549 كان على commit `0228d9764e649ac03a0b280b9197cd17fcc4fa63`. لم تُغيره تعديلات Workflow المؤقتة من منطق المحرك أو التطبيق، لكن هذا الفصل في الرؤوس مسجل هنا بوضوح. APK نفسه بُني من commit `1dda7232...`.

### أرقام CI #1549 التفصيلية

- Unit: 831/831، دون فشل أو تخطٍ.
- OCGCore/Duel integration: 153/155، دون فشل، وتخطيان اختياريان.
- Seeded Fuzz: 100/100 مبارزة مكتملة؛ 72,151 prompt و72,151 response؛ صفر rejected responses وصفر unanswered prompts؛ 72,251 field snapshots؛ chain snapshot mismatches = 0؛ field state mismatches = 0.
- CPU benchmark: 100/100 مبارزة مكتملة، 50/50 mirrored pairs صالحة؛ المتوسط 17.44 turn. متوسط زمن القرار Hard = 0.3352 ms وNormal = 0.2881 ms؛ P95 يقارب 1.13 ms في الاثنين. هذه أرقام قرار CPU على CI runner وليست قياس FPS أو RAM على هاتف.
- [Coverage artifact #1549 · 18356963391](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53030258420/artifacts/18356963391)، 2,235,416 bytes، انتهاء الاحتفاظ 14 يناير 2027.

## 6. جرد Offline وحدود الاتصال

هذه نسخة Solo محلية فقط. لا تشحن واجهات Multiplayer أو lobby أو Discord accounts أو Nostr/WebRTC أو TURN/relay أو online stats أو external music/analytics/IP geolocation. اختبارات #1549 حجبت اتصالات HTTP(S) وWebSocket الخارجية في اختبارات المتصفح، واجتازت فحوص Offline-only وموارد Android المعبأة في Chromium.

- في APK: WebView يقرأ موارد التطبيق من الحزمة مباشرة، ولا يحتاج Service Worker أو أول تحميل من خادم ويب لتوفير ملفات اللعبة.
- نسخة الويب المستضافة: تحتاج أول تحميل same-origin وتسجيل Service Worker قبل إعادة التشغيل offline.
- تجهيز clone أو البناء على جهاز جديد: يتطلب Node.js 24 وnpm packages المقفلة، وقد يحتاج اتصال provisioning إذا لم تتوفر حزم npm/cache أو مصدر OCGCore أثناء التحضير. هذا اتصال بناء، وليس اتصال لعب runtime.
- اختبار Chromium المحاكي لا يعادل اختبار Airplane Mode على هاتف حقيقي.

## 7. مراجعة دورة الحياة

راجعت المصدر واختبارات الوحدة/المتصفح للآتي:

| المجال | ما يظهر في المصدر والاختبارات | حد الإثبات |
|---|---|---|
| DuelScene shutdown | وضع علامة إغلاق للمشهد، إيقاف God Summon SFX، تسوية Promise المبارزة المعلقة، إيقاف OCG duel، وفصل postupdate/resize/back listeners | اختبار جهاز/عودة التطبيق من الخلفية لم ينفذ |
| sceneWait | إلغاء عند shutdown/destroy/AbortSignal، وإزالة المؤقت ومستمعي الأحداث وabort listener عند التسوية | تغطية كود Phaser على الاختبارات لا تغطي كل ظروف النظام على الهاتف |
| Card image lifecycle | تنظيف onload/onerror في النجاح/الخطأ/timeout، منع تحديث صورة متأخرة لمشهد/بطاقة تبدلت، وإزالة source المعلق عند timeout | لا وجوه صور في هذا APK؛ يختبر المسار كدورة حياة وليس وفرة ملفات الوجوه |
| Card texture cache | WeakMap لكل TextureManager، pins وLRU وrelease عند إخفاء البطاقة أو تدمير كائن Phaser | ميزانية الذاكرة الفعلية وGPU على هاتف منخفض الذاكرة لم تقَس |
| Navigation | التحقق من route state، الحفاظ على state الخارجي، push/replace/restore، وتجميع Back taps حتى popstate | يلزم اختبار Android Back button / process death فعلي |
| OCGCore offline boot | WASM ورزمة البيانات موارد محلية، Android يختار duel.json، وoffline-only يرفض الحزمة الناقصة بدلاً من fallback خارجي | الاختبار الفيزيائي الأول في وضع Airplane Mode ما زال مطلوباً |

## 8. ما يلي وما بقي مفتوحاً

1. **TASK-009 — Android/WebView physical acceptance (P2 / OPEN):** تثبيت APK على هاتف فعلي، Airplane Mode قبل أول تشغيل، بدء المبارزة وإكمالها والخروج، Deck save/import/export بعد force-stop/reopen، Arabic RTL، تدوير Portrait/Landscape، اللمس، الخلفية والاستئناف، ضغط الذاكرة وWebView version، ومراقبة عدم وجود off-origin requests.
2. **TASK-003 — SELECT_SUM (P1 / OPEN):** متابعة فقط بأمثلة أصلية موثقة من CardScripts/CDB. ما زال mandatory non-empty SELECT_SUM غير مثبت؛ لا تُصطنع بطاقة أو بيانات CDB لإغلاق المهمة.
3. **TASK-013 — HAND_RES / PLAYER_HINT (P2 / OPEN):** ربط رسائل OCGCore بواجهة المبارزة مع إثبات owner/player indices والـrecipient وإزالة hints المؤقتة على نهاية المبارزة وإعادة replay.
4. **TASK-007 — CDB/Arabic/artwork provenance (P2 / OPEN):** 12 فجوة CDB و5 فجوات عربية و775 مرجع صورة بلا وجه محلي؛ التحقق من الأصل والترخيص والتوافر قبل إدراج أي مادة.
5. **TASK-011 — privacy/performance/release readiness (P2 / OPEN):** مراجعة تبعيات الإنتاج والتخزين والخصوصية، تقطيع chunks الكبيرة، وتسجيل قياسات startup/memory/frame-time على هاتف منخفض الإمكانيات مع حدود Go/No-Go.
6. **TASK-008 وTASK-012** مؤجلتان في هذا النطاق: خدمات Multiplayer محذوفة من نسخة Solo، وتحسين AI الأوسع ينتظر ثبات parity وقواعد المحرك.

## 9. حوكمة الفروع والتنظيف

- جميع عمليات هذا العمل استهدفت `audit/engine-quality-roadmap-20261123`.
- لم يُعدل `main` ولم يُدمج PR #2؛ ما زال Open/Draft/Not merged.
- تم استخدام trigger مؤقت لمرة واحدة لأن أداة الاتصال لا تنفذ `workflow_dispatch` مباشرة. بعد بدء ونجاح APK run، أعيد Workflow إلى تشغيل يدوي فقط وحُذفت علامة التشغيل.
- آخر مراجعة لقائمة الفروع: بقي `main` وفرع الجودة فقط.

**الحكم:** APK Debug قابل للتنزيل والبناء اجتاز Workflow وفحوص الحزمة. حالة Offline Solo مثبتة ضمن اختبارات CI/Chromium ومسار الموارد المعبأة، لكنها ليست قبولاً فيزيائياً على هاتف. لا يُعتمد إصدار Release قبل توقيع إصدار مخصص وإتمام اختبارات TASK-009 وTASK-011.


## 10. Post-build cleanup verification — CI #1550

After the APK run completed, the temporary marker was deleted and the Android workflow trigger was restored to manual-only. GitHub confirmed the marker returns 404 and the workflow begins with `workflow_dispatch` only. The current branch list contains only `main` and `audit/engine-quality-roadmap-20261123`.

[CI #1550](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53031281423) then completed successfully on the workflow-restore commit `a34455dbcbe02307709a6501ddda1b71c04fcf2e`: Project Control and source-scope jobs passed; the application job was skipped because the change set contained only documentation/control paths relative to the last fully validated source/test baseline. This is a post-cleanup control verification, not a new application-engine run. The full app suite was run by CI #1549 on the preceding temporary-workflow commit, and no app source files were changed by the temporary trigger or its restoration.


## 11. Remaining Project Control synchronization

This audit report and Project Hub now link directly to CI #1549, APK workflow #10, and post-cleanup CI #1550. However, the canonical control registry has **not** yet been reconciled to these newest events: `project-control/runs.jsonl` still contains 319 records and its last record is `RUN-CI-1541-PC`; `project-control/state.json` still records #1538 as its latest full application run and #1545 as its latest Project Control validation. The generated Snapshot/mindmap therefore remain older than this report.

Do not treat the generated project snapshot as the latest chronology until a separate append-only reconciliation adds #1549, Android run #10 and #1550 with their correct run types/conclusions, updates the current verified state, regenerates all five views using the canonical generator, and passes a post-sync Project Control check. No old ledger rows were rewritten and no generated view was manually edited in this APK task.

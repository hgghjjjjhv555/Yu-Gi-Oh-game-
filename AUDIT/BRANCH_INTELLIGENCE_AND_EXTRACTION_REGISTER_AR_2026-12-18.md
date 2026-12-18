# سجل معلومات الفروع ومصادر الأفكار والاختبارات والنواقص

**تاريخ الجرد:** 18 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**الغرض:** الاحتفاظ بكل المعلومات المفيدة من الفروع الحالية كي نستفيد منها تدريجياً على #2 دون دمج الفروع أو الثقة العمياء باختباراتها.  
**الفرع الوحيد المخصص لمواصلة التطوير:** `audit/engine-quality-roadmap-20261123` (#2).

> **مهم:** هذا سجل استخبارات/مقارنة، وليس سجل اعتماد إصلاحات. نجاح فرع أو وجود كود فيه لا يعني أن #2 يحتاج الكود نفسه أو أن الإصلاح صحيح. أي فكرة يتم استخراجها يعاد فحصها في سياق #2، ثم نكتب اختباراً مناسباً ونشغله على #2. لا يتم دمج فرع كامل.

---

## 1. لقطة GitHub التي بُني عليها السجل

تم استرجاع قائمة الفروع والـPRs مباشرة من GitHub. عدد الفروع في هذه اللقطة 17. رأس #2 قبل هذا الملف كان `325c4fa0c8c214f16c0b8ca196e04adef2d8813f`; الملف نفسه توثيق فقط وسيجعل رأس الفرع يتقدم. يجب إعادة جلب الرأس قبل أي عمل لاحق.

| الفرع | HEAD الذي ظهر في لقطة 18 ديسمبر | PR/العلاقة | دوره والقرار |
|---|---|---|---|
| `audit/engine-quality-roadmap-20261123` (#2) | `325c4fa0c8c214f16c0b8ca196e04adef2d8813f` | PR #2 → main | **مركز التكامل الوحيد** |
| `audit/pr2-extraction-review-20261216` (#4) | `12318c20fa5d3a1c9e9275dfb626d8173525b72d` | PR #4 Open/Draft → main | مستند مراجعة واستخراج؛ مرجع قواعد الحماية وليس وجهة كود |
| `audit/r6-forensic-2026-11-22` | `999ba47ae32a166d23565d2040ed6c0e677c3d73` | لا PR نشط في اللقطة | سجل جنائي تاريخي. أي ادعاء منه يحتاج ربطه بمصدر/اختبار على #2 |
| `automation/project-control-render-once` | `fe8b1c976ca3f4e7893138621ee46d81f62865cd` | تاريخي | طريقة/تاريخ مشروع التحكم؛ متأخر عن الحالة الحالية، لا يستبدل generator الحالي |
| `docs/offline-dependency-inventory-20261216` | `faa478162d8d0a1d107c88e873fdc0e70c13fbf2` | لا PR مستقل في اللقطة | مرجع جرد Offline؛ نقارن محتواه مع #2 الحالي ثم نحدثه |
| `feat/local-card-artwork-pack-20261217` (#14) | `32005df159cfff95d529c062562d617ff78e2f09` | PR #14 Open/Draft، base=#12 | مصدر مرشح لحزمة صور البطاقات/الميادين؛ لا ينقل كاملاً |
| `feat/offline-core-cache-20261216` (#10) | `0020228ece52c1056cb9f5010c8a0bcc16782b4e` | PR #10 Open/Draft → main | محاولة Offline أقدم؛ #11 أوسع، لا نكدس الاثنين |
| `feature/ui-arena-polish-20261217` | `f071465c9c810261253947c3313e6a185e36a6a0` | لا PR مستقل | Alias تاريخي لرأس سابق من #2؛ أصبح خلف #2 الحالي، ليس خط تطوير مستقل |
| `feature/ui-arena-redesign-20261217` (#15) | `1352cf63868c2295de59b263384b372b21a9fd84` | PR #15 Open/Draft، base=#14 | مصدر تصميم/قوائم/ساحة مبارزة؛ مجمد حتى مرحلة الواجهة |
| `fix/chain-window-attack-identity-20261216` (#9) | `b29641301e1845a49fd920f0710729eba65513b6` | PR #9 Open/Draft → main | مرشح لهوية نافذة الهجوم؛ لا يعتمد قبل Official-card/Core proof |
| `fix/flute-monster-reborn-regression-20261216` (#3 source) | `2b576f560d6599c9885def4f5041e0a2127b2de1` | PR #3 Closed/Merged إلى main | مصدر سياسة Monster Reborn واختبار Flute؛ نُقلت أجزاء مختارة إلى #2 |
| `fix/ocgcore-player-feedback-20261216` (#5) | `e1fa3f8b29b0001b37071cb5a8d8ff1edb0468a9` | PR #5 Open/Draft → main | مصدر PLAYER_HINT/HAND_RES؛ #2 يتضمن التنفيذ بالفعل |
| `fix/select-sum-response-validation-20261216` (#6) | `9790cfa592abad063794e9dcb3ea371386afd386` | PR #6 Open/Draft → main | مصدر مقارنة SELECT_SUM؛ #2 لديه تحقق أوسع |
| `integration/player-feedback-select-sum-20261216` (#7) | `8123e4db12daef05c76fa2cf15907fe93dd37416` | PR #7 Open/Draft → main؛ PR #13 Closed probe → #12 | تجميع feedback/SELECT_SUM؛ لا ينقل كاملاً |
| `main` | `e7ecd47924abd2d71ef61b1ba823856528bdbc03` | PR #2 target | baseline الحالي؛ لا تعديل |
| `perf/pinned-card-textures-20261216` (#12) | `de2f9ce33be97ede09b806257e8169a513c65b56` | PR #12 Open/Draft، base=#11 | Offline + cache + feedback/attack-window candidates؛ استخراج انتقائي |
| `test/offline-ocgcore-runtime-20261216` (#11) | `b8de65ed2e48b1b5e98d9c53fc6b7335384e6357` | PR #11 Open/Draft → main | أساس Offline OCGCore/runtime؛ مصدر مرشح |

### حالة PRs كما ظهرت في اللقطة

- #2: Open / Draft / Not merged.
- #3: Closed / Merged إلى main عند `e7ecd479...`.
- #4/#5/#6/#7/#9/#10/#11/#12/#14/#15: Open / Draft.
- #13: Closed، لم يدمج؛ كان probe للتكامل على #12.
- جميع العلاقات أعلاه هي بيانات GitHub في اللقطة؛ يجب إعادة فحصها قبل أي قرار لاحق.
- PR #2 كان يعرض 1,603 commits و257 changed files عند نقطة التقاط اللقطة. هذا ancestry/PR metadata وليس عدد إصلاحات ثابتة. بعد ملفات التوثيق اللاحقة سيتغير العداد.
- PR #2 base SHA المسجل في GitHub ما زال `dea523b07dc69c222358606f8c5887d98094d956` رغم أن رأس main الفعلي `e7ecd479...`. لا rebase/merge/retarget آلياً؛ يلزم تحليل ancestry وdiff منفصل.

---

## 2. ما هو موجود في #2 ويجب الحفاظ عليه

هذه أهم نتيجة مقارنة سابقة بين ملفات #2 و#12/R6 والفروع الأخرى. لا نريد أن نكسب Offline أو artwork ونخسر ميزات المحرك الحالية.

### OCGCore والاختيارات

- `src/ocgcore/choices.ts` في #2 SHA سابق موثق: `a2186ca7...`.
- `validUniqueIndices()` تستخدم في عائلات SELECT_CARD/TRIBUTE/SUM/PLACE وغيرها، للتحقق من النطاق والتكرار.
- CPU `announceOptions` وANNOUNCE_CARD scoring موجودان في #2؛ النسخة المقارنة في #12 حذفت هذا المسار.
- القرار: لا نستبدل ملف choices.ts من #12/#7/#6/R6؛ نضيف missing tests فقط.

### الرسائل والأحداث

- `src/ocgcore/duel.ts` في #2 يحتفظ بـFACEUP_HINT (hint 514)، HAND_RES، PLAYER_HINT، CHAIN_DISABLED و`resolve.disabled`، وحالة selection/selectionClear.
- `src/engine/duel.ts` يحمل typed UI events المرتبطة.
- `src/scenes/DuelScene.ts` يعرض RPS من منظور اللاعب المحلي ويعرض hints للجانب المستهدف.
- `tests/integration/ocgcore-runtime-gaps.test.ts` في #2 يحتوي اختبارات تمر عبر pinned Core/WASM writers مع Lua fixtures اختبارية. هي دليل bounded على API/event contract، وليست إثبات أن كل بطاقة رسمية تستدعي هذا المسار.
- TASK-013/FND-010 في Project Control القديم يقولان إن HAND_RES/PLAYER_HINT غير موجودين في UI. هذا الوصف متجاوز ويجب تصحيحه، مع إبقاء اختبارات Phaser المرئية وofficial-card provenance كفجوات منفصلة.

### صور وذاكرة Deck Editor

- `src/ui/cardTextureCache.ts` و`src/ui/cardImageLifecycle.ts` في #2 و#12 متطابقان في مراجعة سابقة.
- اختبارات cache lifecycle موجودة في #2.
- `src/data/cardImages.ts` في #2 يحل passcodes بما فيها 33 Token IDs.
- `src/data/deckCodes.ts` في #2 لديه حدود استيراد (200 KB)، validation مبكر، ID aliases/canonical identity، وحماية أخطاء التخزين.
- ميزة Anime في #2 تتضمن الإعداد وCanvas painter وcropped-art path والإطارات والأيقونات والخط وGod art؛ #12/#14 عطلاها أو اختصراها.
- القرار: الاحتفاظ بتلك الميزات. أي حزمة Offline جديدة يجب أن تكمل Anime ولا تحذفها دون قرار صريح.

---

## 3. ما نأخذه من كل فرع حسب أمنيات المنتج

## #3 — Monster Reborn / Flute regression

**ما قدمه:**
- نقل Monster Reborn من Forbidden إلى Limited في القائمة الحالية.
- اختبار Monster Reborn one-copy deck validation.
- اختبار أصلي The Flute of Summoning Dragon + Lord of D. + Blue-Eyes عبر pinned OCGCore.
- Workflow ضيق لبطاقات محددة وبناء الإنتاج.

**ما دخل #2:**
- سياسة Monster Reborn والاختبارات: commit `3a3e8e84e509446c079b07ef0a711f948dbeaa49`.
- ملف `tests/integration/card-regressions.test.ts`: commit `f4e60f2fe6670eb38b5f0fd14aa507250280d0be`.
- أضيف اختبار Flute من المصدر الأصلي واختبار Monster Reborn بنسخة واحدة/رفض الثانية مع ثبات حجم deck.

**ما لم يثبت بعد:**
- لم يظهر full CI على #2 بعد هذه التغييرات. لا نستخدم PASS الخاص بفرع #3 كبديل.
- لم ننسخ workflow منفصلة لأن `npm run test:integration` في #2 يشمل `tests/integration/**/*.test.ts`.
- بعد تشغيل full gate، إذا فشل Flute، نراجع prompt trace والـpinned script/CDB ولا نستبدله بـmock.

## #11 — Offline OCGCore runtime

**الفكرة المفيدة:**
- إعداد أساس Offline لتشغيل OCGCore والموارد الأساسية.
- Service Worker/registration وversioned caching ومسار التهيئة بعد build.
- Acceptance warm-cache في المتصفح.

**حدود لا يجوز تجاهلها:**
- warm-cache لا يساوي first install/cold start offline.
- لا يثبت Android/WebView على جهاز حقيقي.
- الاعتماد على حزمة core cached لا يثبت أن كل الصور والخطوط واللغة والصوت وAPI calls أصبحت محلية.
- يلزم دراسة ترتيب build في #2: `prepare-ocgcore.mjs` ثم trim ثم Vite؛ offline precache يجب أن يأتي بعد توليد bundle، لا أن يستبدل pipeline الحالية.

**ماذا نكمل فوقه:**
- أول تشغيل من حزمة محلية/Android.
- Zero external requests في Solo/Deck Editor.
- Required/optional asset groups، فشل جزئي واسترداد، readiness indicator، rollback.
- سياسة build/provisioning offline لمصادر ProjectIgnis وnpm.

## #12 — Offline + textures + caching

**الفكرة المفيدة:**
- دمج Offline runtime مع texture caching/LRU/DeckEditor acceptance.
- warm-cache acceptance لفتح التطبيق وتشغيل Solo وبعض Spell/Trap وDeck Editor save/export/import/reload.

**ما ثبت في نطاق الفرع وفق سجلاته السابقة:**
- قبول warm-cache بعد تجهيز الموارد online.
- لا يثبت أول تثبيت بلا اتصال أو Android حقيقي.
- لا نعتمد نتيجة الفرع كدليل #2.

**نواقص التنفيذ التي سنعالجها:**
- Service Worker required precache كان له حد 64 MiB و`cache.addAll` all-or-nothing.
- Runtime cache حد 120 entries و2 MiB للمورد؛ هذا ليس تغطية لجميع صور البطاقات.
- إدارة usage/clear لم تشمل بالضرورة كل stores runtime.
- احتمال ازدواج تخزين الصورة في card-artwork cache وruntime cache.
- inflight image request keyed by URL فقط؛ اختلاف AbortSignals/cacheName/options قد يؤدي إلى مشاركة Promise غير مناسبة.
- downloader يتحقق من `navigator.onLine` قبل فحص Cache Storage، فيمكن أن يتوقف عن قراءة موارد موجودة محلياً عندما يقول المتصفح إنه offline.
- نعيد تصميم هذه النقاط ونكتب اختبارات على #2 بدلاً من نسخها.

## #14 — حزمة الصور المحلية

**ما موجود في pack:**
- 3,151 full-card face files من الكتالوج القابل للعب.
- 36 field images.
- الإجمالي 3,187 موارد.
- الحجم الخام المبلغ 93,909,673 bytes (حوالي 89.6 MiB).
- Manifest وSHA-256 للملفات.
- assets pack لا يثبت ترخيص كل صورة أو السماح بإعادة توزيعها.

**فجوة مثبتة:**
- المشروع يعرف 33 SOURCE_TOKENS ويحلها إلى 33 passcodes مميزة.
- #14 pack لا يحتوي أياً من ملفات Tokens الـ33: 0/33.
- اختبار catalog في #14 يغطي 3,151 card faces +36 fields ولا يثبت اكتمال كل runtime images.
- Alternate art وAnime crops ليست مغطاة بالكامل بالحزمة.

**كيف نتفوق على #14:**
- بناء جرد موحد يغطي كل بطاقة وكل Token وكل Field/Anime variant وكل resource.
- مصدر/ترخيص/hash/أبعاد/حجم لكل ملف.
- تنزيل/استيراد محلي قابل للاستئناف وفحص فساد الملفات.
- إصلاح كل code path/resolver/texture lifecycle.
- test حقيقي في Phaser لكل الشاشة والمشهد لا مجرد file count.
- لا نشر عام للحزمة قبل licensing review.

## #9 — attackSequence / Smart chain windows

**الفكرة:** إضافة monotonic `attackSequence` لهوية كل هجوم جديد كي لا تختلط نوافذ chain response لهجمات متتابعة.

**الدليل الحالي:** الاختبار الذي تمت مراجعته يصنع ATTACK message مباشرة ويختبر adapter/window key؛ هذا synthetic adapter contract، وليس إثبات أن بطاقة رسمية + Core الأصلي ينتجان نافذتين متمايزتين في الحالة المقصودة.

**القرار:** HOLD. لا نقل إنتاجي قبل تحديد بطاقة/سكريبت أصلي وpinned Core scenario يثبت المشكلة، ثم تشغيله على #2. إن لم يظهر المسار، نسجل NOT_REPRODUCED/NOT_APPLICABLE ولا نفرض sequence field بلا سبب.

## #5 و#7 — HAND_RES / PLAYER_HINT

**الفكرة:** إظهار نتيجة Rock-Paper-Scissors وتلميحات اللاعب من Core في الواجهة.

**الحقيقة الحالية على #2:** parser/events/types/rendering موجودة بالفعل؛ لا نعيد نسخها.

**العمل الذي بقي:**
- Phaser/browser visual acceptance مخصص لنتيجة RPS وPLAYER_HINT ADD/REMOVE.
- التحقق من منظور local/CPU/Lockstep/peer player indices.
- official-card provenance إذا وجدنا بطاقة تستدعي هذه الرسائل فعلاً.
- تحديث Project Control من الحالة القديمة إلى bounded implementation + remaining proof.

## #6 و#7 — SELECT_SUM

**الفكرة:** response validation والفهارس الفريدة، وتحسين مسارات اختيار القيم.

**الحقيقة:** #2 لديه `validUniqueIndices()` أوسع ومتكامل مع أكثر من selection family.

**ما نستفيد منه:** test cases أو حالات Edge يمكن إضافتها فقط بعد مقارنة السلوك والاختبار. لا نستبدل #2 بملفات #6/#7.

## #10 — Offline cache الأقدم

**الدور:** تاريخ تطور Offline. #11 هو المصدر الأحدث والأشمل الذي نعتمده للدراسة الأولى. نحتفظ بمعلومة #10 إذا كان فيه سلوك/اختبار لم يصل #11، ولا نجمع التطبيقين دون مقارنة.

## #4 — extraction review

**الدور:** يثبت قواعد مراجعة الملفات المختلطة/المحمية. نحتفظ به كمرجع؛ لا يحتوي ميزة runtime يستلزم نقلها.

## #15 — UI Arena redesign

**الفكرة:** contextual menus، geometry/layout، فصل حالات الهجوم/الاستدعاء/البطاقة المقلوبة والتفاصيل.

**القرار:** مصدر أفكار للمواصفات، وليس تصميم نهائي ولا فرع ندمج محتواه. ينفذ في المرحلة 8 على عقود محرك ثابتة وباختبارات browser/touch لكل action. لا ندخل تغييرات UI كبيرة في مرحلتي Monster Reborn/Offline/SELECT_SUM.

## R6 — forensic branch

**الفائدة:** تاريخ تدقيق وإصلاحات وأفكار recovery وفجوات قديمة. ملفات مثل CURRENT_VERIFICATION وNOT_VERIFIED وROOT_CAUSE_REGISTER وrepair notes وphase summaries قد تحتوي نقاطاً تستحق الفحص.

**القيود:**
- نتائج R6 كانت على commits وبيئة مختلفة؛ لا تُحسب ضمن اختبار #2.
- توجد تقارير مراحل مفقودة أو ادعاءات ثانوية تحتاج ربطاً بتغيير مصدر واختبار.
- لا ننسخ DeckEditor أو code أقدم من #2.
- نستخدمه للبحث عن مسألة لم تُسجل ثم نعيد تحقيقها على #2.

## Offline dependency inventory branch

**الفائدة:** map للتبعيات الخارجية والموارد التي تحتاج اتصالاً.

**العمل:** نقارنه بجرد المرحلة 1؛ نستخرج العناصر التي لا تزال صحيحة، ونضيف الاتصالات التي تظهر من source scan/current runtime. لا نحول النص إلى قائمة مؤكدة قبل مراجعة callsite.

## automation/project-control-render-once

**الفائدة:** دروس عن توليد/تحديث ملفات Project Control.

**القيود:** تاريخ قديم. canonical source الحالي هو `project-control/*.json` و`runs.jsonl` والـgenerator في #2؛ لا نرجع إلى generator قديم ولا نعدل الملفات المولدة.

## feature/ui-arena-polish alias

كان رأسه `f071465...` مطابقاً لرأس #2 في نقطة أقدم، لكنه لا يساوي رأس #2 الحالي. يعامل كنسخة قديمة متأخرة، وليس فرع UI مستقل.

---

## 4. ما الذي يجب فعله على #2 فوق معلومات الفروع

ترتيب الاستخراج والتنفيذ كما يلي:

1. **Monster Reborn:** اختبار full quality على #2 الحالي وإصلاح failures.
2. **Offline dependency inventory:** استخدام #11/#12/#14 وoffline docs كمدخلات، لكن مراجعة كل callsite في #2.
3. **Local assets:** صور البطاقات +33 Tokens + fields + Anime + portraits + flags + fonts + SFX/music + UI/backgrounds.
4. **Local Core/data:** WASM + trimmed bundle + CDB/Lua/locales، ثم build offline من provisioned sources.
5. **All external calls:** تصنيف وإزالة غير الضروري وإبقاء online-only منفصل، واختبار منع الشبكة.
6. **SELECT_SUM:** إعادة تشغيل الثمانية bounded existing scenarios على current #2، ثم تطوير missing coverage official-script/Core.
7. **Message handlers/rules:** إعادة جرد Message Matrix والـprojection/prompts/UID/chain/lifecycle، وإكمال visual proof.
8. **CPU:** بناء استراتيجية فوق contract ثابتة.
9. **Performance/memory:** قياس الأجهزة والموارد بعد اكتمال local assets.
10. **APK:** minimal WebView smoke، ثم package/offline acceptance.
11. **UI:** المواصفات والقوائم السياقية والـboard geometry واللمس واللغة، بعد استقرار الأحداث.
12. **Release:** rights/security/rollback/privacy.

---

## 5. سياسة الثقة بالنتائج

| نوع الدليل القادم من فرع آخر | كيفية استخدامه |
|---|---|
| مصدر كود/دالة | اقتراح/ملاحظة؛ نقارن مع #2 الحالي ونراجع كل المستدعين |
| Unit test | نفحص أنه لا يختبر mock/shape فقط؛ نعيده على #2 |
| Modified Lua + real Core | يثبت API contract المحدد فقط |
| Official Lua + pinned CDB/Core | دليل تأثير البطاقة في الحالة المحددة |
| Browser E2E | دليل المتصفح/واجهة ذلك الفرع فقط؛ نعيد على #2 |
| Warm-cache offline test | دليل warm-cache فقط، لا cold install أو Android |
| Mobile emulation | لا يعادل هاتفاً فعلياً |
| Branch CI | لا يثبت #2 ولا رأسه الحالي |
| README / status / summary | ادعاء بحثي يحتاج trace إلى file/test/run |

يجب حفظ failed attempts والـcanceled runs، وعدم انتقاء النجاحات فقط.

## 6. تنظيف الفروع وإبقاؤها محفوظة

**التوصية:** Freeze أولاً، حذف لاحقاً وبموافقة منفصلة.

- لا نعمل commit أو تطوير مستقبلي على الفروع الـ16 الأخرى.
- لا ندمج أي فرع كامل.
- نبقي كل refs مفتوحة/محفوظة أثناء استخراج الأفكار والـpatches والاختبارات.
- نسجل كل source head وكل patch مقبول/مرفوض وكل report.
- بعد إنهاء مرحلة offline وengine نعيد مراجعة هل توجد فروع لم تعد تحمل أي معلومة فريدة.
- قبل deletion نجهز archive refs/patches ونتأكد أن CI artifacts والوثائق المهمة محفوظة.
- لا نحذف فروع أو نغلق PRs الآن؛ هذا تغيير إداري منفصل يحتاج موافقة واضحة.

**الغاية:** فرع واحد يتقدم، وبقية الفروع تتحول من مصادر تطوير متنافسة إلى مكتبة أدلة ثابتة حتى لا يبقى أحدها متأخراً عن الآخر أو يعيد إصلاحاً قديماً.

---

## 7. سجل ما لم يثبت بعد

حتى بعد هذه المقارنة تبقى الأمور التالية غير محسومة على #2:

- Monster Reborn + Flute regression على HEAD ما بعد الإصلاح: لم يظهر تشغيل CI جديد بعد.
- Full Offline cold-start من جهاز جديد دون cache مسبق.
- تغطية الصور المحلية الكاملة مع 33 Token وrights/Alternate/Anime.
- اكتمال جرد كل fetch/WS/RTC/external URLs على كامل التطبيق.
- تشغيل build من غير أي network fetch.
- SELECT_SUM mandatory/zero-contribution/pointer-order coverage الشاملة.
- اكتمال Message Matrix وإثبات العرض البصري لكل الأحداث التي تتطلب UI.
- attackSequence authentic official-card/Core proof.
- CPU strategic strength beyond deterministic legality/basic heuristic.
- Android physical device, APK install/update/rollback.
- UI all buttons/menus/touch/landscape/RTL acceptance.
- Full Project Control canonical migration and generator check.

---

## 8. نقطة الرجوع عند استئناف محادثة جديدة

عند بدء جلسة جديدة، لا نعيد فتح كل الفروع ولا نبدأ من الصفر. نقرأ بالترتيب:

1. `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md` — ماذا نريد وما ترتيب المراحل.
2. هذا الملف — أين توجد المعرفة المرشحة بالفروع وما الذي يجب أخذه أو رفضه.
3. `AUDIT/HANDOFF_LATEST.md` — آخر commit/اختبار/حالة فعلية.
4. `AUDIT/RECONCILIATION_2026-12-18_LIVE_BRANCH_AND_PROJECT_CONTROL_SNAPSHOT.md` — لقطة GitHub للفروع والـPRs والسجلات.
5. تقارير المرحلة المحددة فقط.

ثم نتحقق حياً من #2 HEAD وmain والـCI قبل أي تغيير أو ادعاء. لا نطلب من المستخدم إعادة معلومات محفوظة في هذه الملفات، ولا نعتبر أي نتيجة على فرع آخر اختباراً على #2.


## 9. Latest #2 advancement after this branch snapshot

The branch table above captures #2 at `325c4fa...` before the product roadmap and full register were written. The latest #2 head after the test-quality cleanup is `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`. These subsequent updates were documentation except for `ec8adac...`, which only removed a tautological assertion from the legacy Yugi migration test.

The product wish order is governed by `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`; the current status table is in its Section 8. This register remains the branch-source reference and must be refreshed from GitHub before any future branch cleanup.

No new workflow result is available for `ec8adac...`. CI #1300 remains a pre-repair failure on `7389853...`; do not count it as a result for current #2.

---

## تحديث حوكمة الفروع والاختبارات — لقطة حية 18 ديسمبر 2026

هذا التحديث يحل محل أي إشارة أقدم في هذا السجل إلى أن إصلاح Monster Reborn أو اختبار Flute لم يجتز بوابة كاملة، كما يحل محل رؤوس #2 وmain القديمة المذكورة في الأقسام التاريخية. لا تُحذف الأقسام القديمة؛ فهي توثق ما كان معروفاً في وقتها.

### الحالة الحية بعد إعادة الاستعلام من GitHub

- عدد refs: **17**. الهدف التنظيمي هو الإبقاء على `main` و#2 فقط بعد حفظ المصدر الفريد لكل فرع.
- #2 هو مركز التطوير الوحيد، ورأسه عند هذا التحديث: `8316d1652e97f123fdf3973ebed3b6b0dcc07ef0`. هذا Commit توثيق/حوكمة فقط يضيف قرار المستخدم وتحديث سجل التجارب؛ لا يغير كود التشغيل.
- رأس الكود/الاختبارات الذي اجتاز آخر بوابة كاملة: `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5`.
- `main` ما زال `e7ecd47924abd2d71ef61b1ba823856528bdbc03` ولم يتغير.
- CI #1302، run ID `50302615482`: **SUCCESS** على رأس #2 `3d139b63ff7f0b1ec3531f7c5420f791cc828bc5`. اكتملت وظائف Change-scope discovery وProject Control validation وNode 24/OCGCore/CPU/build/browser/manifest بنجاح. لا توجد عمليات Actions جارية في لقطة إعادة الفحص.
- CI #1301، run ID `50300320638`: **SUCCESS** على السلف `df1a8e13d0da50ff02546d75084d32c74459e26c`، وأثبت Monster Reborn Limited/GOAT Forbidden، واختبارات Flute الأصلية على pinned OCGCore، و874 Unit و194 Integration مع 3 skips، وFuzz 100/100 مع 72,151 استجابة مقبولة.
- لذلك **Phase 0 = PASS**. أي وصف قديم لها بعبارة IMPLEMENTED / NOT_YET_TESTED أو "لا يوجد تشغيل جديد" أصبح SUPERSEDED.

### خريطة الفروع الحية — 17 ref

| الفرع | القرار الحالي |
|---|---|
| `audit/engine-quality-roadmap-20261123` (#2) | مركز التطوير والتكامل الوحيد؛ يحتفظ به |
| `main` | الفرع الافتراضي؛ يحتفظ به دون تعديل |
| `audit/pr2-extraction-review-20261216` (#4) | مرجع حدود الحماية والاستخراج؛ لا يوجه التطوير |
| `audit/r6-forensic-2026-11-22` | تاريخ R6 وتقارير forensic؛ لا يُستبدل به #2 |
| `automation/project-control-render-once` | فرع أتمتة قديم؛ generator الحالي في #2 هو المرجع |
| `docs/offline-dependency-inventory-20261216` | مصدر جرد Offline؛ يُراجع مقابل الجرد الأحدث في #2 |
| `feat/local-card-artwork-pack-20261217` (#14) | مصدر حزمة 3,187 صورة وأدوات الاستئناف/التحقق؛ الكود والأصول غير منقولة إلى #2 |
| `feat/offline-core-cache-20261216` (#10) | محاولة Offline أقدم؛ #11 أوسع، لا يجمعان عشوائياً |
| `feature/ui-arena-polish-20261217` | رأس تاريخي سابق لـ#2 ومتأخر عنه؛ ليس فرع UI مستقل فعال |
| `feature/ui-arena-redesign-20261217` (#15) | مصدر UI مؤجل للمرحلة 8؛ تغييرات الساحة والقوائم ليست في #2 |
| `fix/chain-window-attack-identity-20261216` (#9) | مصدر attack identity؛ HOLD حتى official-card/real-Core proof |
| `fix/flute-monster-reborn-regression-20261216` (#3) | PR #3 مغلق ومندمج في main؛ مصدره وتاريخه يمكن حفظهما بعد التحقق من كل الاختبارات |
| `fix/ocgcore-player-feedback-20261216` (#5) | مصدر feedback أصبح مكرراً بالنسبة إلى تنفيذ #2؛ لا ينقل wholesale |
| `fix/select-sum-response-validation-20261216` (#6) | مصدر validation أصغر؛ #2 لديه تحقق أوسع |
| `integration/player-feedback-select-sum-20261216` (#7/#13) | تجميع مقارن؛ لا ينقل wholesale |
| `perf/pinned-card-textures-20261216` (#12) | مصدر Offline/texture/cache/player-feedback؛ توجد تغييرات فريدة غير منقولة إلى #2 |
| `test/offline-ocgcore-runtime-20261216` (#11) | أساس Offline runtime حقيقي؛ التغييرات غير منقولة إلى #2 |

### علاقة الفروع بطلبات الدمج

- PR #2: Open / Draft / Not merged.
- PR #4/#5/#6/#7/#9/#10/#11/#12/#14/#15: Open / Draft، ورؤوسها ما زالت فروعاً منفصلة.
- PR #3: Closed / Merged إلى main.
- PR #13: Closed / Not merged.
- حذف رؤوس PR المفتوحة لا يغلق PRs تلقائياً بالضرورة، لكنه يتركها بلا فرع مصدر صالح لمتابعة التطوير؛ يلزم قرار مستقل حول إغلاق PRs التجريبية بعد أرشفة الأدلة.
- GitHub يعرض PR #2 على أنه `mergeable=false` / `dirty`; كما أن base SHA في بياناته ما زال `dea523b...` رغم أن main الحالي `e7ecd47...`. لا Rebase ولا تعديل base ولا merge في هذه الخطوة.

### ما تم تضمينه كخطوات، وما لم يُنقل ككود

- رُبطت مصادر #3 و#11/#12/#10 و#14 و#5/#6/#7 و#9 و#15 وR6 و#4 وفروع الوثائق/Project Control بمراحل الخطة الرئيسية، في `MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md`.
- وجود بند في الخطة لا يعني أن كود الفرع نُقل. #11/#12/#14 ما زالت تحمل تنفيذ Offline وحزمة artwork وأدواتاً ليست ضمن #2؛ #15 يحمل UI مؤجلاً؛ #9 يحمل patch غير مثبت. يجب حفظ هذه المصادر أو أرشفة patches/الأصول الفريدة قبل حذف refs.
- ما هو موجود أصلاً في #2، مثل التحقق الأوسع من الاختيارات وبعض مسارات HAND_RES/PLAYER_HINT وTexture LRU، لا يعاد استيراده من نسخ أضعف أو مكررة.
- #3/Monster Reborn/Flute أصبح جزء المرحلة 0 على #2 ومثبتاً ببوابة CI #1301 ثم #1302.

### مشروع التحكم والمرحلة التالية

- لا تزال سجلات `project-control/state.json` و`runs.jsonl` و`tasks.json` و`findings.json` قديمة بالنسبة إلى CI #1301/#1302 والرؤوس الجديدة. يجب تصالح السجلات canonical وإعادة توليد views من generator في بيئة Node 24؛ لا تعدّل الملفات المولدة يدوياً.
- المرحلة 1 ما زالت IN PROGRESS: يلزم إكمال scan آلي شامل للاتصالات/الأصول/dependencies، توحيد provenance/license/hash، ومعالجة Token/passcode/Arabic/CDB/duplicate gaps، ثم اختبارات Network-denial.
- المرحلة 2 Offline لم تبدأ كميزة مكتملة. لا يُعلن Offline أو Android جاهزاً من warm-cache أو فرع آخر.
- هذا السجل يظل دفتر التجارب المرجعي. بعد كل أمنية نستخرج فقط ما يخصها، ونختبر على #2، ثم نحدث الحالة هنا وفي الخطة وسجل الأدلة.

### تحديث مقارنة الشجرات وحفظ المحتوى — 18 ديسمبر 2026

- رأس المقارنة الفعلي لـ#2: `bcbe7c512826977c018ccd47ea08f3469a557d13`؛ `main`: `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- الملف التفصيلي الجديد: `AUDIT/SECONDARY_BRANCH_ARCHIVE_AND_PRESERVATION_PLAN_2026-12-18.md`، ويحتوي مسارات المصادر والاختبارات والأصول والقرار المقترح لكل ref ثانوي.
- #14/#15: 3,151 صورة بطاقة مشتركة ومتطابقة في SHA؛ لا تحفظ مرتين. حزمة #14 كلها 3,187 مورداً وفق Manifest، 93,909,673 بايت، لكن الترخيص/إعادة التوزيع لم يُثبت.
- #15: المواد الفريدة بعد فصل ما ورثه من #14 هي وثيقتا UI، `src/ui/duelPresentation.ts`، اختبارها، وworkflow خاص بالساحة، إضافة إلى تغييرات screen/scene/theme التي تحفظ كpatch للمرحلة 8.
- #11/#12: Service Worker/precache واختبارات Solo/Duel/Deck Editor offline ليست ميزة مكتملة في #2؛ تحفظ كـpatches منفصلة. #12 يضيف اختبارات player feedback وSELECT_SUM وOffline Deck Editor. لا تعتبر نجاحها في فرعها نجاحاً على #2.
- #2 يحتوي بالفعل على `src/ui/cardTextureCache.ts` و`src/ui/cardImageLifecycle.ts`؛ لا حاجة لتكرار هذين الملفين. #9 يبقى HOLD؛ اختبارات #5/#6/#7 تحفظ فقط لاستخراج التغطية غير الموجودة.
- الفروع المتبقية موثقة حسب وظيفة كل منها في سجل الحفظ: #4، R6، أتمتة Project Control، فرع جرد Offline، #10، #3، #5، #6، #7/#13، وفرع UI المتأخر.
- لا يوجد حذف أو دمج أو نقل أصول في هذه الجولة. اتصال GitHub الحالي لا يوفّر create-tag أو delete-branch؛ حفظ Git كامل يتطلب git tag/git bundle من Git CLI قبل حذف المراجع.

### أداة الأرشفة المحروسة — 18 ديسمبر 2026

- `scripts/archive-secondary-branches.sh` يحفظ SHA المثبتة للفروع الـ15 ويُنشئ tags + bundle عند تشغيل `--apply` بعد نجاح dry-run.
- لا يحذف refs أو PRs. لم يُشغّل بعد؛ وجود السكربت ليس دليلاً على أن الأرشيف أُنشئ. توقفه عند أي SHA متحرك شرط حماية.

# سجل حفظ محتوى الفروع الثانوية قبل تنظيف المراجع — 18 ديسمبر 2026

## 1. الغرض والحدود

هذا السجل نتيجة مقارنة شجرات Git الفعلية ومحتوى الرؤوس للفروع الثانوية مع رأس فرع التطوير الكبير #2. الغرض منه منع فقدان كود أو اختبار أو أصل فني عند حذف مراجع الفروع لاحقاً، وتحديد ما ينبغي حفظه كأرشيف وما ينبغي اختباره واستخراجه إلى #2 لاحقاً.

**وجود بند في الخطة لا يعني أن محتواه نُقل إلى #2.** لا تمنح هذه الوثيقة إذناً بدمج كود أو حذف ملف أو PR أو فرع. لا تغيّر main، ولا تنشئ فرع تطوير بديلاً.

### حدود المقارنة

- مركز التطوير الوحيد: audit/engine-quality-roadmap-20261123.
- رأس #2 الذي قورنت به الأشجار: bcbe7c512826977c018ccd47ea08f3469a557d13.
- رأس main وقت الفحص: e7ecd47924abd2d71ef61b1ba823856528bdbc03.
- رأس الكود/الاختبارات الذي اجتاز آخر بوابة كاملة معلومة: 3d139b63ff7f0b1ec3531f7c5420f791cc828bc5، CI #1302، run 50302615482. الرؤوس اللاحقة في #2 توثيقية فقط بحسب سجلات هذه الجولة؛ لم تُشغّل بوابة تطبيق كاملة لمجرد تحديث الوثائق.
- المقارنة استخدمت شجرات Git الفعلية (المسارات وبصمات blobs) ثم فحصت ملفات مصدر مهمة. لا تُعامل قائمة مقارنة commits وحدها كقائمة patches غير موجودة في #2؛ بعض الفروع قديمة ومتباعدة وتحتوي نسخاً مختلفة من الملفات المشتركة.
- فرعا #14 و#15 يضمان 3,151 ملف صورة بطاقة متطابقاً بالبصمة؛ لا حاجة إلى حفظ الحزمة مرتين.
- ظهور ملف في فرع قديم لا يثبت أن نسخته أفضل أو أن اختباراته اجتازت بوابة #2 الحالية.

## 2. النتائج الحاسمة

1. **#14 هو مصدر حزمة الرسوم المحلية الأكبر.** يتضمن Manifest يعلن 3,187 مورداً متحققاً، 0 مفقود، 0 طلب فاشل، وإجمالي 93,909,673 بايت. يتضمن مسار البطاقات 3,151 صورة WebP و36 صورة ميدان. هذه أصول فعلية وليست مجرد كود؛ لا يجوز حذف آخر مرجع يحفظها قبل أرشفتها. لكن بصمة المحتوى لا تثبت حق إعادة التوزيع، لذلك لا تنسخ إلى #2 قبل حسم الترخيص والمصدر.
2. **#15 يرث حزمة الصور نفسها من #14.** تحققت المقارنة من وجود 3,151 ملف بطاقة في كلا الفرعين، وكلها بنفس blob SHA. يضيف #15 طبقة تصميم الساحة والواجهات، ولا يبرر تخزين نسخة ثانية من الصور.
3. **#11 و#12 يحملان تنفيذ Offline غير موجود كاملاً في #2.** أهمه Service Worker وprecache واختبارات تشغيل Solo وDuel الحقيقيين بعد فصل الشبكة. هذا تنفيذ مرشح للمراحل 1–2، لكنه لا يصبح ميزة مثبتة في #2 بمجرد وجود الاختبارات في فرع آخر.
4. **#12 يحتوي امتدادات أكثر من #11** تشمل اختبار Offline Deck Editor واختبارات player-feedback وSELECT_SUM؛ يُحفظ كامتداد مستقل للمقارنة، ولا يستبدل #11 دون مراجعة.
5. أدوات src/ui/cardTextureCache.ts وsrc/ui/cardImageLifecycle.ts موجودة بالفعل في #2 وبنفس المحتوى بحسب مقارنة الشجرة؛ لا حاجة إلى إعادة استيرادهما من #12.
6. تغييرات #5/#6/#7 تتضمن اختبارات أو تغطية إضافية مرشحة، لكن أجزاء مهمة من التنفيذ أصبحت موجودة بصورة أغنى في #2. استخرج الحالات الاختبارية التي تضيف دليلاً جديداً فقط، لا تنقل الفروع كاملة.
7. #9 لا يزال مرشحاً محدوداً لهوية نافذة الهجوم. لا يوجد في هذه المقارنة ما يرفع الدليل إلى إثبات بطاقة رسمية ومسار Lua/Core أصلي؛ يبقى HOLD.
8. فرع feature/ui-arena-polish-20261217 هو نسخة متأخرة من رأس سابق لـ#2، ولا يحمل عملاً مستقلاً ينبغي إبقاؤه كمركز تطوير.
9. فروع Project Control والجرد وR6 تضيف وثائق أو أدوات تاريخية؛ تحفظ الأدلة المفيدة، لكن لا تستبدل السجلات الحالية أو generator الحالي في #2.

## 3. مصفوفة الفروع الثانوية — ما الذي تحفظه ولماذا؟

### #4 — audit/pr2-extraction-review-20261216
- الرأس: 12318c20fa5d3a1c9e9275dfb626d8173525b72d.
- الإضافة الفريدة المباشرة: AUDIT/PR2_EXTRACTION_REVIEW_2026-12-16.md، إضافة إلى .github/workflows/card-regressions.yml.
- تغييرات src/data/banlist.ts وtests/integration/card-regressions.test.ts ظهرت أيضاً في مصادر PR #3 وملفات main؛ لا تعتبر نسخة #4 وحدها مصدر الحقيقة. يظل إثبات Monster Reborn/Flute والاختبارات التي اجتازت #1301/#1302 مرجع المرحلة 0.
- الحفظ: وثيقة مراجعة الاستخراج وسجل PR، ونسخة workflow كمرشح مراجعة. لا تنقل workflow دون فحص trigger/branch/path.
- القرار: الأرشفة ثم إغلاق PR التجريبي عند إقرار تنظيف PRs؛ لا حاجة إلى كود تشغيل مستقل منه الآن.

### R6 — audit/r6-forensic-2026-11-22
- الرأس: 999ba47ae32a166d23565d2040ed6c0e677c3d73.
- المواد المميزة: audit/AUDIT_REPORT.md، AUDIT_STATE.md، CROSS_SYSTEM_CONFLICTS.md، CURRENT_VERIFICATION.md، DEPENDENCY_MAP.md، ملفات CSV للتغطية والتفاعل والتأثيرات، NOT_VERIFIED.md، PATCH_IMPACT_MATRIX.csv، PATCH_LOG.md، PERIODIC_AUDIT_HISTORY.md، REGRESSION_LOG.md، RELEASE_READINESS.md، ROOT_CAUSE_REGISTER.md، ROUND2_COMPARISON.md، RULE_COVERAGE.csv وUI_COVERAGE.csv.
- أدواته: scripts/browserSmoke.mjs وscripts/ocgcoreCoverage.ts و.github/workflows/r6-forensic-audit.yml.
- الحفظ: كامل تاريخ forensic والـCSV والـpatch log كأدلة تاريخية؛ تحفظ السكربتات والـworkflow داخل الأرشيف فقط حتى يراجع توافقها مع الأدوات ونسخة Core الحالية.
- القرار: لا تستبدل بها AUDIT/HANDOFF_LATEST.md أو Project Control في #2، ولا تشغّل workflow القديم تلقائياً.

### أتمتة Project Control — automation/project-control-render-once
- الرأس: fe8b1c976ca3f4e7893138621ee46d81f62865cd.
- الإضافة الفريدة المباشرة: .github/workflows/project-control-render-once.yml.
- ملفات تغيّرت في الفرع: scripts/project-control.mjs، project-control/README.md، decisions.json، findings.json، releases.json، runs.jsonl، state.json، tasks.json وعروض project-control/generated/*، إضافة إلى اختبارات وملفات workflow.
- سبب الحذر: محتوى السجلات والعروض قديم أو مبني على حالة ذلك الفرع؛ قد تعيد هذه النسخة تقديم حالات منتهية أو تتعارض مع generator والسجل الحاليين في #2.
- الحفظ: patch كامل للمقارنة التاريخية؛ workflow والاختلافات في generator تؤخذ كأفكار بعد مراجعة المصدر، ولا ينسخ JSON أو generated views إلى #2.
- القرار: أرشفة ثم حذف ref بعد الإجراء المعتمد؛ السجلات canonical الحالية في #2 تبقى المرجع.

### جرد Offline — docs/offline-dependency-inventory-20261216
- الرأس: faa478162d8d0a1d107c88e873fdc0e70c13fbf2.
- الإضافة الفريدة المباشرة: docs/OFFLINE_DEPENDENCY_INVENTORY.md، مع workflow card regressions المرتبط بمسار PR #3.
- الحفظ: النص للمقارنة فقط؛ الجرد المعتمد في #2 هو AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md، وتضاف إليه فقط نتائج صحيحة لم تظهر في المسح الأحدث.
- القرار: لا يُستبدل الجرد الأحدث بالوثيقة الأقدم.

### #14 — feat/local-card-artwork-pack-20261217
- الرأس: 32005df159cfff95d529c062562d617ff78e2f09.
- **أصول فريدة يجب حفظها قبل حذف الفرع:**
  - assets/card-artwork/cards/*.webp: 3,151 صورة بطاقة.
  - assets/card-artwork/field/*.jpg: 36 صورة ميدان.
  - assets/card-artwork/manifest.json: مصادر كل عنصر، المسار، نوع المحتوى، الحجم، وبصمة SHA-256.
- **أدوات التنفيذ:**
  - scripts/build-card-artwork-pack.mjs: بناء حزمة الصور وتصديرها من Cache Storage مع manifest.
  - src/ui/cardArtworkCache.ts: Cache Storage محدود الحجم/العدد، جلب واسترداد وقراءة الصور المحلية؛ يجب اختبار حدود الذاكرة والتخزين على الهاتف.
  - src/ui/cardArtworkCatalog.ts وsrc/ui/fieldArtworkCatalog.ts: كتالوج الصور ومسارات مصادرها.
  - .github/workflows/card-artwork-pack.yml وcard-artwork-cache-integrity.yml وimport-card-artwork-pack.yml.
  - tests/engine/cardArtworkCache.test.ts وcardArtworkCatalog.test.ts وcardArtworkUrl.test.ts.
- **بيانات الحزمة التي قُرئت مباشرة من manifest:** sourceCount=3187، verifiedEntries=3187، missingEntries=0، verifiedBytes=93909673، totalFailedRequests=0، capacityReached=false.
- **مخاطر قبل إدخالها:** المصادر تمر عبر wsrv.nl وتستند إلى images.ygoprodeck.com. تحقق SHA يثبت ثبات الملف، لا يثبت الترخيص أو سماحية إعادة التوزيع أو حق تخزينه داخل مستودع عام. كما أن الحزمة لا تثبت تغطية جميع Tokens أو النسخ البديلة/Anime/holograms؛ فجوات Manifest السابقة ما زالت تتطلب مطابقة.
- الحفظ: أرشفة binary + manifest + أدوات البناء كحزمة واحدة، مع الحفاظ على المصدر والـSHA لكل أصل. لا تعِد تنزيل الصور عشوائياً قبل مراجعة المصدر والترخيص والحاجة الفعلية.
- القرار: أولوية حفظ عالية بسبب حجم الأصول؛ إدخالها إلى #2 لاحقاً مشروط بالترخيص ومطابقة manifest واختبار التحميل المحلي.

### #10 — feat/offline-core-cache-20261216
- الرأس: 0020228ece52c1056cb9f5010c8a0bcc16782b4e.
- الإضافات المباشرة: .github/workflows/offline-precache.yml، assets/site.webmanifest، scripts/generate-offline-precache.mjs، src/app/offline.ts، tests/browser/offline-precache.e2e.mjs، وworkflow card regressions.
- الحفظ: كأصل تاريخي لتطور الحل؛ الوظائف أعلاه تظهر أيضاً ضمن خطوط #11/#12 الأوسع، لذا لا يلزم استيرادها مرتين.
- القرار: superseded كمرشح تنفيذ أولي بعد حفظه ضمن أرشيف #11/#12.

### #11 — test/offline-ocgcore-runtime-20261216
- الرأس: b8de65ed2e48b1b5e98d9c53fc6b7335384e6357.
- ملفات/وظائف مميزة:
  - assets/site.webmanifest.
  - scripts/generate-offline-precache.mjs: يولد manifest وService Worker versioned من dist، يتحقق من ملفات Core/JS/WASM المطلوبة ويضع حداً للحجم.
  - src/app/offline.ts: يسجل Service Worker في production.
  - tests/browser/offline-precache.e2e.mjs.
  - tests/browser/offline-solo.e2e.mjs: يختبر إعادة تحميل التطبيق offline وتحميل OCGCore الحقيقي ثم إكمال مسار Solo.
  - tests/browser/offline-duel-actions.e2e.mjs: يختبر أفعال المبارزة أثناء قطع الاتصال ويراقب الطلبات الخارجية.
  - tests/integration/duel-action-matrix.test.ts: مصفوفة فعل المبارزة.
  - docs/OFFLINE_DEPENDENCY_INVENTORY.md و.github/workflows/offline-precache.yml.
- ملفات معدلة تستحق حفظ patch الخاص بها: index.html، scripts/build.mjs، src/main.ts، src/monitoring.ts، src/ocgcore/duel.ts، src/ocgcore/runtime.ts، src/scenes/DuelScene.ts، src/ui/cardLoader.ts، src/ui/fieldMat.ts، src/app/dom.ts وsrc/app/music.ts وبعض اختبارات/ملفات واجهة التطبيق.
- ملاحظة الدليل: وجود اختبار offline حقيقي في هذا الفرع يجعل المسار مرشحاً قوياً، لكنه لا يثبت أن #2 حالياً يدعم cold-start بلا شبكة. يجب تشغيله على #2 بعد استخراج مستقل، وإضافة سيناريوهات فقدان cache/تحديث build/مساحة التخزين وoffline عبر WebView.
- القرار: حفظ كامل patch والاختبارات والـworkflow؛ المرشح الأول لتنفيذ أساس Offline في المرحلة 2 بعد إكمال جرد المرحلة 1.

### #12 — perf/pinned-card-textures-20261216
- الرأس: de2f9ce33be97ede09b806257e8169a513c65b56.
- الإضافات/الاختبارات المميزة فوق الأساس المشترك:
  - docs/BRANCH_INTEGRATION_MAP.md وdocs/OFFLINE_DEPENDENCY_INVENTORY.md.
  - tests/browser/offline-deck-editor.e2e.mjs إضافة إلى offline-duel-actions.e2e.mjs وoffline-precache.e2e.mjs وoffline-solo.e2e.mjs.
  - tests/browser/player-feedback.e2e.mjs وplayer-feedback.html.
  - tests/engine/cardArtworkCache.test.ts وcardArtworkUrl.test.ts وocgcoreSelectSumResponse.test.ts.
  - tests/integration/duel-action-matrix.test.ts وocgcore-player-feedback.test.ts.
  - src/ui/cardArtworkCache.ts وassets/site.webmanifest وsrc/app/offline.ts وgenerate-offline-precache.mjs مع workflow offline.
- ملفات معدلة في patch: src/app/dom.ts، music.ts، settings.ts، src/main.ts، src/ocgcore/duel.ts، src/ocgcore/runtime.ts، src/scenes/DuelScene.ts، src/ui/cardLoader.ts، src/ui/animeCard.ts وملفات الترجمة والاختبارات.
- ما لا يحتاج إعادة نسخ: src/ui/cardTextureCache.ts وsrc/ui/cardImageLifecycle.ts موجودان أصلاً في #2 وبالمحتوى نفسه بحسب شجرة Git.
- القرار: حفظ patch #12 كحزمة موسعة مستقلة لـ#11؛ استخراج إضافات Deck Editor وplayer-feedback وSELECT_SUM بعد مقارنة اختبارات #2 الحالية. لا تنقل كود Offline أو Cache كله دفعة واحدة.

### فرع UI المتأخر — feature/ui-arena-polish-20261217
- الرأس: f071465c9c810261253947c3313e6a185e36a6a0.
- كان مطابقاً لرأس سابق من #2، ثم أصبح متأخراً بعد تقدم الفرع الكبير.
- الحفظ: لا يحتاج نسخ كود أو أصول منفصلة؛ احتفظ بسجل الرأس والقرار في هذا الملف.
- القرار: أولوية حذف ref عالية بعد التحقق من عدم وجود تغييرات غير ملتقطة في commit غير الرأس.

### #15 — feature/ui-arena-redesign-20261217
- الرأس: 1352cf63868c2295de59b263384b372b21a9fd84.
- يرث 3,151 صورة بطاقة WebP من #14 وبنفس بصمات blobs، إضافة إلى صور الميدان وأدوات الحزمة وOffline المشتركة؛ لا تحفظ الصور مرتين.
- المواد الفريدة:
  - AUDIT/UI_ARENA_REBUILD_2026-12-17.md: نوايا التصميم والحدود، مثل الحفاظ على هوية المشروع، منظور الساحة، قائمة الأفعال حسب سياق البطاقة، وتأكيد عدم تغيير Lua/Core أو بروتوكول اللعب الجماعي في هذه الشريحة.
  - AUDIT/UI_FULL_PROJECT_ROADMAP_2026-12-17.md: خارطة واجهة المشروع.
  - src/ui/duelPresentation.ts: تصنيف presentation-only لقوائم الهجوم/الوضع/الاستدعاء/التضحية/السحر/الفخ؛ يفترض أن الـAction الأصلية المرخصة من OCGCore تمر كما هي إلى المحرك.
  - tests/engine/duelPresentation.test.ts: اختبار التصنيف وحساب ملاءمة بطاقة 300×438 في المنطقة مع الوضعين Attack/Defense.
  - .github/workflows/duel-ui-regression.yml.
- تعديلات الواجهة التي يجب حفظها كpatch لا كنسخ بديلة: src/scenes/DuelScene.ts، src/scenes/BootScene.ts، src/ui/theme.ts، src/ui/CardPanel.ts، src/ui/animeCard.ts، src/app/dom.ts، src/app/settings.ts، src/app/screens/title.ts، lobby.ts، deck.ts، debug.ts، إضافة إلى تعديلات CSS والترجمة والاختبارات.
- القرار: أولوية الأرشفة عالية، لكن استخراجها مؤجل إلى المرحلة 8. يعاد تصميم واجهة #2 بعد ثبات المحرك وOffline، مع اختبار الهاتف الأفقي واللمس وRTL ومقاسات البطاقات والقوائم السياقية. لا تنقل كل branch إلى #2؛ فهو يحمل أيضاً حزمة #14 والتغييرات المشتركة.

### #9 — fix/chain-window-attack-identity-20261216
- الرأس: b29641301e1845a49fd920f0710729eba65513b6.
- التغيير المستهدف صغير: تعديل في src/ocgcore/duel.ts، اختبار projection في tests/engine/ocgcoreProjection.test.ts، ومواد regression/workflow.
- الحفظ: commit/patch واختباره على حالته الأصلية مع توثيق سبب عدم اعتماد النتيجة.
- القرار: HOLD. لا تدمج التغيير حتى يظهر official card/Lua path فعلي وCore trace يثبت هوية chain window؛ لا تكفي اختبارات تركيبية.

### PR #3 المصدر — fix/flute-monster-reborn-regression-20261216
- الرأس: 2b576f560d6599c9885def4f5041e0a2127b2de1.
- PR #3 مغلق ومندمج في main؛ إصلاح Monster Reborn/Flute ونطاق اختبارات المصدر أصبح ضمن المرحلة 0 ومثبتاً في #2 ببوابة #1301/#1302.
- الفرق المتبقي الجدير بالمراجعة قبل حذف ref هو .github/workflows/card-regressions.yml؛ لا تعِد نسخ banlist/test قبل التأكد من محتوى #2 الحالي. احتفظ بسجل PR وcommit المدمج.
- القرار: يمكن حذف branch ref بعد التحقق من أن PR #3 وسجل الدمج في main لا يتأثران؛ لا تحذف سجل الاختبارات.

### #5 — fix/ocgcore-player-feedback-20261216
- الرأس: e1fa3f8b29b0001b37071cb5a8d8ff1edb0468a9.
- مواد اختبار فريدة ظاهرة: tests/browser/player-feedback.e2e.mjs، tests/browser/player-feedback.html، tests/integration/ocgcore-player-feedback.test.ts.
- تغييرات المصدر تشمل src/ocgcore/duel.ts وsrc/scenes/DuelScene.ts وsrc/engine/duel.ts وملفات ترجمة متعددة.
- القرار: حفظ الاختبارات والـpatch؛ قارنها بتنفيذ HAND_RES/PLAYER_HINT الحالي في #2، ولا تنقل implementation مرة ثانية ما لم يثبت اختلاف وظيفي. أعد اختبار UI/Phaser بصرياً على #2.

### #6 — fix/select-sum-response-validation-20261216
- الرأس: 9790cfa592abad063794e9dcb3ea371386afd386.
- الاختبار الفريد الظاهر: tests/integration/ocgcore-select-sum-response-validation.test.ts.
- src/ocgcore/choices.ts في هذا الفرع يحمل تعديلاً أصغر من مسار التحقق الأوسع في #2.
- القرار: احفظ الاختبار كمرشح تغطية؛ استخرج الحالات التي لا تغطيها اختبارات SELECT_SUM الحالية فقط. لا تنقل تعديل choices wholesale.

### #7/#13 — integration/player-feedback-select-sum-20261216
- الرأس: 8123e4db12daef05c76fa2cf15907fe93dd37416.
- يجمع مواد #5 و#6: اختبارات player feedback browser/integration واختبار SELECT_SUM، مع تعديلات DuelScene/OCGCore/ترجمة.
- #13 سجل PR مغلق وغير مدمج بحسب سجل العلاقات السابق؛ تحقق من PR state قبل أي تنظيف نهائي.
- القرار: احفظ patch وملفات الاختبار التي لا توجد في #2 كحزمة واحدة؛ لا تنقلها مع #5/#6 مرة ثانية. تعامل مع #7/#13 كمصدر مركّب لا كمصدر مستقل لكل ميزة.

## 4. بيان ملفات الأرشفة المطلوبة

| المجموعة | الملفات/الأصول | لماذا تحفظ؟ | المصير بعد الأرشفة |
|---|---|---|---|
| حزمة صور #14/#15 | assets/card-artwork/** وmanifest.json | 3,151 صورة بطاقة و36 ميدان + hashes/source metadata | أرشيف binary واحد؛ لا إدخال إلى #2 قبل الترخيص |
| مولد حزمة الصور | scripts/build-card-artwork-pack.mjs | قابل لإعادة الإنتاج والاستئناف | أرشيف + مراجعة لاحقة |
| Runtime cache للفن | src/ui/cardArtworkCache.ts وcardArtworkCatalog.ts وfieldArtworkCatalog.ts | تحميل وفهرسة محلية | استخراج انتقائي بعد فحص #2 |
| Offline Runtime | src/app/offline.ts وscripts/generate-offline-precache.mjs وassets/site.webmanifest وworkflow offline | Service Worker وprecache build | أرشيف ثم استخراج #11/#12 إلى المرحلة 2 |
| اختبار Offline | tests/browser/offline-*.e2e.mjs وtests/integration/duel-action-matrix.test.ts | تحقق من تشغيل حقيقي بعد قطع الشبكة | حفظ واستخراج على #2 مع تعديل harness إن لزم |
| Player feedback | tests/browser/player-feedback.* وtests/integration/ocgcore-player-feedback.test.ts | إثبات واجهة HAND_RES/PLAYER_HINT | مقارنة مع #2 ثم استخراج الاختبارات الناقصة |
| SELECT_SUM | tests/integration/ocgcore-select-sum-response-validation.test.ts | حالات إضافية للمدخلات | مقارنة ثم استخراج اختبارات مثبتة |
| UI | وثيقتا AUDIT/UI_ARENA_REBUILD وUI_FULL_PROJECT_ROADMAP، src/ui/duelPresentation.ts، الاختبار وDuelScene/screen/layout changes | مواصفات وتغيير فعلي في العرض | أرشيف patch واحد للمرحلة 8 |
| Attack identity | src/ocgcore/duel.ts وtests/engine/ocgcoreProjection.test.ts في #9 | مرشح غير مثبت | أرشيف مع وسم HOLD |
| R6 forensic | audit/** وscripts/browserSmoke.mjs وscripts/ocgcoreCoverage.ts | سجل تاريخي وبيانات تغطية | أرشيف تاريخي |
| Project Control القديم | scripts/project-control.mjs وproject-control/** والـworkflow | اختلافات generator/records | أرشيف؛ لا تستبدل سجلات #2 |
| PR3 regression workflow | .github/workflows/card-regressions.yml | workflow غير موجود على #2 وفق المقارنة السابقة | مراجعة منفصلة بعد حفظ مصدر PR3 |

### ما لا ينبغي حذفه من #2

لا تُحذف وثائق أو سجلات المشروع الحالية لمجرد وجود نسخ أقدم في فروع أخرى. يبقى على الأقل: الخطة الرئيسية، سجل استخبارات الفروع، هذا السجل، HANDOFF التاريخي، تقارير CI/diagnostics، جرد Offline الأحدث، Project Hub/Next Steps، ملفات project-control canonical، والاختبارات/الأصول الحالية. لا تُحذف ملفات source أو tests أو assets من #2 في تنظيف الفروع.

## 5. ترتيب الحفظ والاستخراج المقترح

1. حفظ refs الفريدة لـ#14/#15/#11/#12/#9/#5/#6/#7/R6/Project Control كأرشيف commit/tag أو git bundle مستقل قبل إزالة أي ref.
2. فحص أرشيف #14: hashes، العدد، الحجم، المصدر، الترخيص، تغطية Tokens/Alternate/Anime والحاجة. لا تنسخ binaries إلى #2 قبل إغلاق هذا الباب.
3. استخراج المرحلة 1: تحديث جرد الموارد والاعتماديات ومصادر الصور والخطوط والمؤثرات، دون تفعيل Service Worker بعد.
4. من #11/#12، استخراج Service Worker والـprecache والاختبارات إلى #2 بعملية منفصلة ومراجعة حدود الحجم والـcache والتحديث/الفشل/الاسترداد.
5. تشغيل اختبار cold-start الحقيقي بلا شبكة في المتصفح؛ لا يكفي اختبار warm cache. أضف لاحقاً اختبار Android WebView على جهاز حقيقي.
6. استخراج حالات feedback وSELECT_SUM الناقصة كاختبارات منفصلة؛ لا تُعد كتابة كود #2 لتقليد الفروع.
7. إبقاء #9 HOLD حتى توفر بطاقة رسمية ومصدر Lua وtrace Core مناسب.
8. بعد استقرار Offline والمحرك، افتح مراجعة UI #15 على #2؛ نفّذها على شرائح واختبر landscape/touch/RTL/actions.
9. بعد اكتمال الأرشيف، تنفذ إدارة مراجع GitHub في عملية منفصلة: تحقق من كل archive ref/backup، ثم حذف refs الثانوية، ثم مراجعة PRs المفتوحة على حدة. لا تلمس main أو PR #2.

## 6. آلية الأرشفة والحذف وحدود أدوات GitHub المتاحة هنا

الحفظ الذي يبقي سجل Git كاملاً أفضل من نسخ ملفات متناثرة. الآلية المفضلة بعد توفر Git CLI محلياً:

- تنزيل refs الفروع من origin مع تثبيت كل SHA الوارد في هذا السجل.
- إنشاء tag أرشيفي مستقل لكل رأس ثانوي، باسم مثل archive/2026-12-18/feat-local-card-artwork-pack، ثم دفع tags والتحقق من إمكانية جلبها.
- إنشاء git bundle خارج المستودع يحتوي كل refs المؤرشفة، مع حفظه في مكان آمن مستقل. هذا backup ثانوي وليس بديلاً عن التحقق من tags.
- بعد التأكد من سلامة tags والـbundle وملفات الصور، يمكن حذف refs branches الثانوية فقط. tags لا تظهر كفروع تطوير ويمكن الاحتفاظ بها لاستعادة أي تاريخ لاحقاً.
- لا تغلق PRs تلقائياً لمجرد أرشفة فرعها؛ PR closure قرار منفصل، ويجب حفظ المحادثة والـreviews وسجلات CI أولاً.

**حد تنفيذ هذه الجلسة:** اتصال GitHub المتاح يتيح قراءة الشجرات والملفات وإنشاء/تحديث ملفات المحتوى، لكنه لا يعرض عملية إنشاء Git tags أو حذف branch refs. كما أن أداة fetch فيه قراءة فقط، ولا تسمح بجلب blobs الثنائية إلى حاوية العمل. لذلك لم أنشئ tags، ولم أنشئ git bundle، ولم أحذف أي فرع أو ملف أو PR. لم أستخدم تحريك ref كبديل للحذف. هذه القيود تمنع الادعاء بأن الأرشفة/الحذف حدثا دون تحقق.

## 7. حالة هذه الوثيقة

- تم التحقق من رؤوس الفروع وtree SHAs والمقارنة مع #2 في 18 ديسمبر 2026.
- تم فحص Manifest #14 وقراءة ملفات builder/cache/catalog وملفات Service Worker واختبارات Offline وملف تصميم UI ومصنف القوائم واختباره.
- تم إثبات تطابق صور البطاقات الـ3,151 بين #14 و#15، وإثبات وجود Texture cache وimage lifecycle في #2، وعدم الحاجة إلى استيرادهما مرة ثانية.
- لا توجد تغييرات تشغيلية أو اختبارية أو أصول جديدة دُمجت إلى #2 ضمن هذا السجل؛ التغييرات المنفذة هنا توثيقية فقط.
- حالة الحذف: **لم يُحذف أي فرع.**
- حالة الملفات: **لم يُحذف أي ملف.**
- حالة الدمج إلى main: **لم يحدث، ولا يوجد إذن بذلك.**

## 8. سكربت الأرشفة المحروس — أضيف 18 ديسمبر 2026

- أضيف `scripts/archive-secondary-branches.sh` إلى فرع #2.
- الوضع الافتراضي `--dry-run`: يجلب رؤوس الفروع الثانوية الخمسة عشر إلى namespace محلي منفصل ويتحقق من SHA المثبتة في سجل الحفظ، ويتحقق أيضاً من رأسي main و#2. لا يكتب tags ولا ينشئ bundle ولا يحذف أي شيء.
- وضع `--apply`: بعد نجاح فحوص SHA، ينشئ 15 annotated tags تحت `archive/2026-12-18/`، يدفع tags فقط، ثم ينشئ Git bundle يتضمن tags ورأسي main و#2 ويتحقق منه ويكتب SHA-256.
- السكربت لا يحذف فروعاً ولا يغلق PRs. هذه حدود أمان مقصودة؛ لا ينبغي حذف رؤوس PRs المفتوحة قبل مراجعة/إغلاق PRs المعنية وحفظ سجلها.
- يُشغّل من clone محلي للمستودع مع remote باسم origin: `bash scripts/archive-secondary-branches.sh` أولاً، ثم بعد مراجعة dry-run: `bash scripts/archive-secondary-branches.sh --apply`.
- إذا تحرك أي فرع عن SHA المسجل، يتوقف السكربت. يجب مراجعة الكوميتات الجديدة وتحديث سجل الحفظ قبل إعادة المحاولة. لا تتجاوز هذا الحارس ولا تستخدم force.
- لم أستطع تشغيل السكربت داخل جلسة GitHub الحالية لعدم توفر clone/Git CLI متصل بالمستودع؛ أضيف كأداة قابلة للتنفيذ محلياً ولم أدّع نجاح الأرشفة.

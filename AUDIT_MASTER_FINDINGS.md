> **Current-state correction — 18 December 2026:** the original 27 November findings below are historical, not the live status register. Use [the live 17-branch and Project Control snapshot](AUDIT/RECONCILIATION_2026-12-18_LIVE_BRANCH_AND_PROJECT_CONTROL_SNAPSHOT.md), [the current execution roadmap](docs/BRANCH_INTEGRATION_AND_PRODUCT_ROADMAP_AR_2026-12-18.md), and [HANDOFF_LATEST](AUDIT/HANDOFF_LATEST.md). In particular, HAND_RES/PLAYER_HINT implementation exists in #2; the old FND-010/TASK-013 wording is stale and must not be repeated as a missing implementation. Preserve the bounded visual/official-card proof gaps.

---



> **Current-state correction — 2026-12-08:** this file's original header is a historical 2026-11-27 snapshot, not the current verification state. The reconstructed conversational audit-point scope #800–#1013 and exact open/closed evidence are now indexed in `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`. The latest full quality execution is CI #886 (details in `AUDIT/RECONCILIATION_2026-12-08_CI886.md`). Keep the dated findings below as history; do not assume each old finding remains open or is fixed without the current reconciliation.
# آخر تحقق مثبت — 27 نوفمبر 2026 بعد CI #585

- **آخر HEAD كود تم اختباره:** `3970eeff470b54dfbdf8b9912396061f39afa480`، ويتضمن اختبار حماية بطاقات `NO_DUEL_DATA` الثماني.
- **[CI #584 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211)** على HEAD الكود أعلاه؛ جميع خطوات workflow الـ16 نجحت.
- **[CI #585 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012936274)** على تحديث التوثيق `44065499a279e44151535bb92e2b40be2cbc5600`؛ جميع الخطوات الـ16 نجحت، ولم يتغير كود اللعبة بين #584 و#585.
- **اختبار NO_DUEL_DATA:** يثبت أن المعرفات الثمانية المحددة تبقى في كتالوج المراجع لكنها تُرفض من Deck المبارزة؛ اجتاز Unit في #584 و#585.
- **Fuzz:** 100/100 مبارزة مكتملة؛ 70,486/70,486 prompt-response؛ 0 rejected/unanswered؛ 70,586 snapshots؛ 2,856,506 projected-card checks؛ 0 field mismatch؛ 7,111 UID MOVE checks و0 mismatch؛ 0 nonterminal open chain sessions؛ 9 terminal WIN preemptions فقط.
- **CPU:** 100 مبارزة؛ Hard 81 فوزاً و19 خسارة، Normal 19 فوزاً و81 خسارة؛ 0 تعادل/رفض. heuristic نفسها بعمق 1، وNormal يضيف ±120 noise؛ ليست قوة استراتيجية عامة.
- **Browser:** 12/12 Chromium Deck-top scenarios، دون page errors؛ markers مزروعة في Projection.
- **Manifest / Matrix:** 3,208 records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only legacy candidates؛ 9 بلا CDB exact؛ 11 Arabic passcode gaps؛ 775 legacy image refs و0 runtime art refs و3 local matches. Matrix 94 message types / 17 review_required.
- ثمانية من التسعة runtime records بلا CDB exact match محظورة عبر `NO_DUEL_DATA`؛ التاسع `Glory of the King's Hand` source-only. لا بيانات أو scripts تخمينية.
- PR #2 ما زال Open/Draft/Not merged؛ لا دمج أو نشر أو تعديل `main`. الخدمات الخارجية، Android، Offline، WebRTC/ICE/TURN، Nostr publish/receive، Discord OAuth وCloudflare Preview/Production/D1 ما زالت غير مثبتة.
- لا يثبت هذا اكتمال سجل 0#–449؛ Git history المتاح يبدأ من root snapshot ولا يتيح إثبات المراحل القديمة غير الموجودة.

# الحالة المثبتة الأحدث — 27 نوفمبر 2026 بعد CI #584

- **HEAD الحالي على فرع التدقيق:** `3970eeff470b54dfbdf8b9912396061f39afa480`؛ PR #2 ما زال Draft ومفتوحاً وغير مدمج.
- **[CI #584 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211):** جميع خطوات الـworkflow الـ16 نجحت على HEAD أعلاه، بما فيها Unit وSelf-check وOCGCore Integration وFuzz وCPU benchmark وProduction build وChromium Browser E2E وManifest وMessage Matrix وArtifact upload.
- **اختبار حماية بيانات البطاقات:** أضيف في `tests/engine/decks.test.ts` اختبار يثبت أن مجموعة `NO_DUEL_DATA` تضم المعرفات الثمانية المتوقعة، وأن كل بطاقة تبقى في كتالوج المراجع لكنها تُرفض في Deck المبارزة. اجتاز Unit في CI #584؛ لم تتغير قواعد اللعب أو بيانات البطاقات.
- **Fuzz gate:** 100/100 مبارزة مكتملة؛ 70,486/70,486 prompt-response؛ صفر استجابة مرفوضة أو غير مجابة؛ 70,586 snapshots؛ 2,856,506 projected cards؛ صفر field-state mismatch؛ 7,111 UID MOVE checks دون mismatch؛ 653 passcodes مرصودة؛ `failures=[]`.
- **Chain lifecycle:** 9 جلسات بلا `CHAIN_END` فقط عند terminal `WIN`؛ صفر جلسات مفتوحة بعد إنهاء غير نهائي. بوابة Fuzz الجديدة تفشل عند أي nonterminal open chain وقد اجتازت CI #582 و#584.
- **CPU benchmark:** 100 مبارزة مزدوجة؛ Hard 81 فوزاً و19 خسارة، Normal 19 فوزاً و81 خسارة، صفر تعادل/رفض. نفس heuristic بعمق 1، مع ضوضاء ±120 في Normal؛ ليست إثباتاً لتفوق استراتيجي عام.
- **Browser E2E:** 12/12 سيناريو Chromium ناجح، بلا page errors؛ Deck-top markers تُزرع في Projection لاختبار الرندر/الإخفاء.
- **Manifest:** 3,208 records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only legacy candidates؛ 9 بلا CDB مطابق؛ 2,537 exact Lua scripts؛ 11 passcode-specific Arabic gaps؛ 775 legacy image refs و0 runtime art refs و3 local matches.
- **تفسير CDB الناقص:** ثمانية من التسعة runtime records بلا CDB exact match موجودة في `NO_DUEL_DATA` ويمنعها Deck validation؛ التاسع `Glory of the King's Hand` source-only وليس runtime card. لا نضيف CDB/Lua/passcodes تخميناً.
- **Message Matrix:** 94 نوعاً؛ 17 review_required. هذه حالات source-reference تحتاج تصنيفاً وليست 17 عيباً مثبتاً.
- **Artifact #584:** [تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211)، artifact ID `15204408523`, SHA-256 `65262915e817f222ac966223c67ba104cffc7662b84696fc8d9682d59a2cfc98`.
- **CI #583** اجتاز أيضاً تحديثات الحالة/التوثيق على commit `36b3c153dcd47c6644d787305581f21ab02c7f2d`.
- `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956`. لا دمج أو نشر أو اتصال بخدمات Production.
- غير مثبت: Android/WebView/APK، Offline cold-start، WebRTC/ICE/TURN بين شبكتين فعليتين، Nostr signed publish/receive، Discord OAuth الحقيقي، Cloudflare Preview/Production/D1 البعيد، وجميع البطاقات/rulings.
- لا يثبت ذلك اكتمال سجل 0#–449؛ Git history المتاح يبدأ من root snapshot ولا يتيح إثبات المراحل القديمة غير الموجودة في الشجرة.

# الحالة المثبتة الأحدث — 27 نوفمبر 2026 بعد CI #582

- **رأس فرع التدقيق:** `7a25a9db43a52bf01ff3ba0eb1b6b05127786006` على `audit/engine-quality-roadmap-20261123`.
- **[CI #582 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754):** جميع خطوات الـworkflow الـ16 نجحت على الرأس أعلاه، بما فيها Unit وSelf-check وOCGCore Integration وFuzz وCPU benchmark وProduction build وChromium Browser E2E وManifest وMessage Matrix ورفع Artifact.
- **Fuzz gate الجديد مُختبر بنجاح:** 100/100 مبارزة مكتملة؛ 70,486/70,486 prompt-response؛ صفر استجابة مرفوضة أو غير مجابة؛ 70,586 snapshots؛ 2,856,506 projected cards؛ صفر field-state mismatch؛ 7,111 UID MOVE checks دون mismatch؛ 653 passcodes مرصودة.
- **Chain lifecycle:** 9 جلسات انتهت دون `CHAIN_END`، وجميعها سبقتها/رافقتها رسالة `WIN` نهائية؛ صفر جلسات مفتوحة بعد إنهاء غير نهائي. بوابة Fuzz الآن تفشل عند أي جلسة غير منتهية بعد إنهاء غير نهائي، وCI #582 أكد نجاحها. لا نفرض `CHAIN_END` اصطناعياً ولا نمسح chain history قبل استهلاك دفعة الرسائل النهائية.
- **CPU benchmark:** 100 مبارزة مزدوجة؛ Hard 81 فوزاً و19 خسارة، Normal 19 فوزاً و81 خسارة، صفر تعادل/رفض. المقارنة بين heuristic نفسها مع ضوضاء ±120 في Normal وعمق 1 فقط؛ ليست إثباتاً لتفوق استراتيجي عام.
- **Browser E2E:** 12/12 سيناريو Chromium ناجح، بلا page errors؛ Deck-top markers تُزرع في Projection لاختبار الرندر/الإخفاء، ولا تغني عن traces حية لكل انتقال Core.
- **Manifest:** 3,208 records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only legacy candidates؛ 9 بلا CDB مطابق؛ 2,537 exact Lua scripts؛ 610 Normal monsters و36 Tokens لا تحتاج سكربتاً منفصلاً؛ 11 passcode-specific Arabic gaps؛ 775 legacy image references و0 runtime art refs و3 local image matches.
- **تفسير CDB الناقص:** ثمانية من التسعة runtime records بلا CDB exact match موجودة في `NO_DUEL_DATA` ويمنعها تحقق Deck من اللعب؛ التاسع `Glory of the King's Hand` سجل source-only غير موجود في runtime catalog. لا نضيف CDB أو Lua أو passcodes تخميناً.
- **Message Matrix:** 94 نوعاً؛ 17 review_required. هذه حالات source-reference تحتاج تصنيفاً وليست 17 عيباً مثبتاً.
- **Artifact #582:** [تحميل/عرض التقارير من CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754)، artifact ID `15203942626`, SHA-256 `7d332ed6cae97de56f3244bed13dcf833ae40b331f213bd03e00e78eaf70807c`.
- PR #2 ما زال Open/Draft/Not merged؛ `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956`. لم يحدث دمج أو نشر أو اتصال بخدمات Production.
- غير مثبت حتى الآن: Android/WebView على جهاز فعلي، WebRTC/ICE/TURN بين شبكتين فعليتين، Nostr signed publish/receive، Discord OAuth حقيقي، Cloudflare Preview/Production/D1 البعيد، Offline cold-start، وجميع بطاقات/rulings.
- لا يثبت CI #582 اكتمال سجل 0#–449؛ Git history المتاح يبدأ من root snapshot ولا يتيح إثبات المراحل القديمة غير الموجودة في الشجرة.

# YGO Duel Origins — سجل المشاكل الهندسي الموحد


## الحالة الحالية المثبتة — 2026-11-27 / CI #544

- **HEAD المختبر:** `e30a89fb6393c4fda4597f01b084240abd18b080` على فرع `audit/engine-quality-roadmap-20261123`.
- **[CI #544 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619):** Run ID `45986538619`، جميع خطوات الـworkflow نجحت، وDeploy Preview status = success.
- **Unit:** 855/855؛ **OCGCore/Duel Integration:** 119/119؛ Self-check نجح؛ Production Build نجح؛ Playwright/Chromium Deck-top browser regression نجح 12/12.
- **OCGCore seeded fuzz:** 100/100 مبارزة اكتملت؛ 70,486 prompt و70,486 response، صفر unanswered وzero rejected responses وzero fuzz guard surrender؛ 70,586 field snapshots؛ 6,991/6,991 Core/Projection chain links؛ 7,111 UID move identity checks دون mismatch؛ 2,856,506 projected-card checks دون field-state mismatch؛ 653 بطاقة مرصودة في رسائل/Prompts/لقطات المحرك. بقيت 35 فروق raw chain snapshot counts موثقة، مع صفر chain snapshot mismatches.
- **CPU benchmark الداخلي:** 50 زوجاً صالحاً؛ Hard بدأ أولاً 50 مرة وNormal 50 مرة. النتيجة Hard 81 فوزاً / 19 خسارة / 0 تعادل، وNormal 19 فوزاً / 81 خسارة / 0 تعادل؛ متوسط زمن القرار 0.3246ms و0.2777ms، وp95 1.1149ms و1.1129ms. هذه مقارنة benchmark داخلية ولا تثبت عمق بحث أكبر أو تفوقاً عاماً خارج Decks/Seeds/البيئة المحددة.
- **Browser E2E:** 12/12 في Chromium 1.65.1، Canvas 1440×900، pageErrors=[]، overlayCleared=true. الاختبار يشغل Vite وPhaser الحقيقيين لكنه يزرع Deck-top markers في Projection؛ لا يحل محل trace حي لكل انتقال DECK_TOP.
- **Manifest:** 3,208 unique IDs؛ CDB 3,343 rows؛ Lua 2,683 scripts؛ 3,183 exact CDB passcode matches؛ 16 name-only candidates غير مثبتة؛ 9 missing/unavailable؛ 775 source image references مقابل 3 local image matches و0 runtime art refs؛ 3,190 سجل اسم/نص عربي و11 بطاقة ذات passcode بلا Arabic match. هذه أرقام تغطية وليست دليلاً على صلاحية كل بطاقة/صورة.
- **Message Matrix:** 94 نوعاً، 17 `review_required`؛ تصنيف مراجعة ساكن وليس 17 Bug.
- **Artifact:** [card-coverage-manifest #15192146169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619/artifacts/15192146169)، 855,201 bytes، SHA256 `b12499aa7a489c24e551a6848394b14432db9a4fadb180edbc8aade525175447`.
- **Type cleanup:** `tests/integration/ocgcore-runtime-gaps.test.ts` أصبح يحتوي 0 annotation من نوع `: any` و0 `as any`; جميع Unit/Integration وCI #544 اجتازت بعد التغييرات. التعديلات test-only، ولم تتغير قواعد المبارزة أو ملفات الإنتاج.
- PR #2 لا يزال Open/Draft/Not merged، ورأسه `e30a89f` وقاعدته `main`. لا دمج ولا تعديل main.
- **غير مثبت:** Android/WebView على جهاز فعلي، R6 mobile touch smoke على الفرع الحالي، WebRTC/ICE/TURN بين أجهزة عامة، Nostr signed publish/receive، Discord OAuth الحقيقي، Cloudflare Production/D1 البعيد، جميع البطاقات/rulings، replay/lockstep بين عميلين عامين.
- لا يثبت هذا التشغيل تدقيق commits أو مراحل 0–449 كاملة؛ تاريخ المستودع المتاح يبدأ من root snapshot المذكور في الجرد.
## سجل سابق — الحالة بعد CI #532

- **Code HEAD المختبر:** 41d60622fdd737a4bbdbf50417d103c32e141105.
- **[CI #532 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45973729373):** Unit 854/854، OCGCore/duel integration 119/119، Self-check، seeded prompt/response fuzz، CPU benchmark، Production build، Chromium Deck-top browser regression، Card Manifest (3,208 cards)، OCGCore Message/Prompt Matrix (94 types / 17 review_required) وArtifact upload كلها نجحت.
- إصلاح جديد مثبت: توحيد ثلاث مجموعات معرفات بطاقات قديمة/حديثة حسب OCGCore passcode، مع الحفاظ على IDs القديمة في saved decks، إخفاء duplicate alias من Deck Editor، canonical IDs عند الاستيراد، واحتساب copy limits حسب الهوية الفيزيائية. الاختبارات تغطي alias mapping، deck validation، strictest limit، passcode import، وlive CDB mapping.
- CI #525 فشل في اختبار round-trip واحد فقط (852/853) لأن الاختبار توقع ID قديم حرفياً بعد استيراد passcode؛ لم يكن فشل محرك أو قانونية. صُحح الاختبار للمقارنة بهوية البطاقة canonical مع إبقاء اختبار حفظ IDs القديمة، ثم نجح #526 بالكامل.
- PR #2 ما زال Open/Draft/Not merged، وHEAD الحالي ضمن فرع التدقيق فقط. قاعدة PR هي main؛ لا دمج ولا تعديل لـmain.
- **حدود مهمة:** شجرة Git المتاحة تبدأ من root commit ce20a1e بتاريخ 2026-11-22 بلا parents؛ لا يوجد Git history أقدم في هذا المستودع يمكنه إثبات مراحل المشروع قبل هذا الاستيراد. ملفات المراحل 0–18 أرشيفية، و19–48 فيها فجوات تقارير؛ لذلك لا أدعي أن كل «0–449» أعيدت مراجعته commit-by-commit.
- **ما لم يثبت:** Android فعلي؛ R6 mobile browser smoke على فرعنا الحالي؛ WebRTC/ICE/TURN بين جهازين على الإنترنت؛ Nostr signed publish/receive؛ Discord OAuth حقيقي؛ Cloudflare Preview/Production/D1 بعيد؛ كل بطاقة/ruling؛ replay/lockstep بين عميلين عامين. راجع الجرد المركزي للقائمة التفصيلية.

- Commit 61570793078aa04785d513a2975ea2f4fad85c72 أزال 10 من أصل 20 as any من tests/integration/ocgcore-runtime-gaps.test.ts باستخدام typed fixture attachment وhelpers update/sync، مع فحص runtime لجلسة openDuel وside orientation. أضيف اختبار الرفض السلبي؛ بقيت 10 casts لمراجعتها. Unit ارتفع إلى 854/854 وIntegration بقي 119/119.
- لم تتغير ملفات الإنتاج أو قواعد اللعبة. سُجل npm warning غير مانع لـesbuild@0.28.2 install script غير المدرج في allowScripts.
- Commit 2e26e19bb981747221863bbea25df39ec4849c92 أزال استعمالين من as any باستبدال مراقبي update غير المقيّدين بـprojectionWrapUpdate typed. بقيت 8 من أصل 20 casts في runtime-gaps test. لم تتغير ملفات الإنتاج. CI #530 أكد 854/854 Unit و119/119 Integration وسائر بوابات الـworkflow.

- Commit 41d60622fdd737a4bbdbf50417d103c32e141105 أزال 3 casts إضافية من `as any` باستخدام narrowing حقيقي لـOcgMessage/OcgResponse discriminated unions من `ocgcore-wasm@0.1.6`. بقيت 5 casts من أصل 20. لا Production changes؛ CI #532 اجتاز 854 Unit و119 Integration وجميع البوابات.

**سجل تاريخي بتاريخ 2026-11-26:** الملخص التالي يعكس CI #485/#484 فقط؛ الحالة المثبتة الأحدث في القسم السابق والجرد المركزي.

**تحقق تاريخي:** CI #485 كان أحدث تحقق عند تحرير هذا السجل في 2026-11-26. لا يُستخدم لتحديد HEAD الحالي.

**قاعدة القرار:** وجود الكود لا يثبت نجاح الوظيفة. لا يُغلق أي بند إلا بدليل من طبقة التشغيل الحقيقية وبـCI كامل؛ ولا يُستنتج Bug من سيناريو لم يُثبت بعد. نتائج فرع التدقيق لا تُنسب إلى `main`.
## سجل تاريخي — الحالة بعد CI #485

- [CI #485](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45880161692) اكتمل بنجاح على HEAD `cb911060b23624ac8e551cf52a06ac55a3bc31a1`؛ جميع الخطوات نجحت. آخر أرقام تفصيلية منشورة من [CI #484](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45879396080) على commit الأب: Unit 841/841؛ Integration 118/118؛ Fuzz 100/100؛ CPU 100/100؛ Build وBrowser E2E 12/12 وManifest وMatrix.
- PR #2 لا يزال Open/Draft/Not merged. لا تنسب هذه النتائج إلى main.
- الاستخدامات الجديدة لـ`any` في PR #2 تبلغ 301 occurrence بحسب الفحص المسجل في الجرد. لا يُغلق شرط type-safety حتى تزال دون إضعاف الاختبارات.
- 17 message review flags هي نتائج static scan وليست 17 Bug؛ راجع القسم 45 من الجرد للتصحيح اليدوي.
- Android/online/auth/cloud production integration غير مثبتة.

## سجل المراحل التاريخية — المرحلة 76 / SELECT_SUM — CI #449

- **الحالة: منفذ ومختبر لسيناريو Runtime محدد.** الاختبار يستخدم The Puppet Magic of Dark Ruler (40703393) وسكربتها الأصلية من حزمة OCGCore المثبتة؛ لا Lua fixture بديل.
- تتبع الاختبار: تفعيل البطاقة، اختيار Summoned Skull (70781052) من المقبرة، ثم Core يرسل SELECT_SUM للمستوى 6 مع Battle Ox L4 وSkelengel L2 واثنين Giant Soldier of Stone L3. يثبت الاختبار أن 4+2 و3+3 صالحان، وأن 4+3 غير صالح، ويرسل استجابة Adapter بفهرسة Core.
- Core يقبل الاستجابة دون RETRY، وتنتهي السلسلة. الأثر المرصود: Battle Ox وSkelengel يُنفيان؛ Summoned Skull يُستدعى من المقبرة؛ الوحشان Giant Soldier غير المختارين يبقيان؛ والبطاقة السحرية تصل إلى المقبرة.
- [CI #449](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904) اكتمل success على [Commit e053947268f4fd0d17645b9262de64fbc5efb4bf](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/e053947268f4fd0d17645b9262de64fbc5efb4bf). نجحت خطوات Unit، Self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Chromium browser regression، card/script/image/Arabic manifest، message/prompt matrix ورفع artifact. سجل الـjob يعرض نجاح اختبار SELECT_SUM نفسه.
- إصلاح الاختبار في هذا الـcommit كان test harness فقط: تجاهل خانات Core الفارغة (null) عند بناء قوائم MZONE/GRAVE/REMOVED من snapshot. لم يتغير Core أو Adapter. CI #448 مرّ فيه اختبار SELECT_SUM ثم فشل assertion لاحق بسبب افتراض أن الخانات خالية من null؛ لا يُنسب ذلك إلى خلل قواعد.
- Artifact CI #449: [15110219845](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904/artifacts/15110219845)، الحجم 855,208 bytes.
- **حدود الإثبات:** يغطي هذا سيناريو واحداً من SELECT_SUM عبر البطاقة الأصلية، ومجموعة بعينها من المستويات. لا يثبت كل استخدامات SELECT_SUM أو كل قواعد المجموع/المواد. P1-01/P1-02 الأوسع يظلان جزئيين.
- لا تغيير إنتاجي أو Core/Adapter أو CPU policy. PR #2 ما زال Draft ومفتوحاً وغير مدمج؛ أساس PR هو main عند dea523b07dc69c222358606f8c5887d98094d956.
- التفاصيل: docs/AUDIT_PHASE76_AR.md.

## تحديث المرحلة 75 — ANNOUNCE_NUMBER / CI #444


## المرحلة 75 — ANNOUNCE_NUMBER عبر Wall of Revealing Light الأصلية — CI #444

- **الحالة: منفذ ومختبر لسيناريو محدد.** أُضيف اختبار Integration واحد في tests/integration/ocgcore-runtime-gaps.test.ts. البطاقة Wall of Revealing Light (17078030) موجودة في CDB المثبتة، ويستخدم الاختبار سكربتها الأصلية من Bundle، دون Lua fixture.
- Core أصدر ANNOUNCE_NUMBER بخيارات 1000–8000 للاعب 0. اختيار 2000 ولّد response value=1 (فهرس صفري)، وليس 2000. قبِل Core الرد دون RETRY وأصدر HINT_NUMBER بالقيمة 2000.
- الأثر بعد الحل: تكلفة LP المدفوعة 2000؛ LP اللاعب انخفض 8000→6000، وبقي الخصم 8000.
- [CI #444](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785) على [Commit 8e54880ea92d180d1ed5eb64158a79072fe661ee](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/8e54880ea92d180d1ed5eb64158a79072fe661ee) نجح بالكامل: Unit 841/841؛ Self-check 60/60 (P0=34، P1=26، تعادل=0)؛ Integration 116/116؛ Fuzz 100/100؛ 70,486/70,486 رد Prompt مقبول، صفر rejected/unanswered؛ 70,586 snapshots؛ 6,991/6,991 Core/Projection active links؛ 35 raw-history differences معروفة و0 chain mismatch؛ 7,111 UID checks دون mismatch؛ 2,856,506 projected-card checks دون field mismatch؛ CPU benchmark 100/100؛ Build وChromium E2E وManifest وMatrix وArtifact upload نجحت.
- CPU داخلي: Hard 81/19 (avg 0.3189 ms، p95 1.0999 ms)؛ Normal 19/81 (avg 0.2704 ms، p95 1.0973 ms). لا يثبت ذلك تفوقاً خارجياً أو بحثاً أعمق.
- Browser E2E: 12/12 في Chromium، Canvas 1440×900، pageErrors=[]؛ التطبيق Vite/Phaser حقيقي لكن Deck-top markers مزروعة في Projection.
- Manifest 3,208 IDs فريدة؛ CDB 3,343 rows؛ Lua 2,683 scripts؛ 3,183 exact passcode، 16 name-only، 9 missing/unavailable. Matrix 94/17؛ 17 تصنيف review_required وليست 17 Bug.
- [Artifact 15109080551](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785/artifacts/15109080551) — 855,187 bytes.
- فشل CI #443 لأن المرشح الأول Side Effects? (30922149) لم يكن له صف في CDB، فتوقف الاختبار عند التهيئة قبل Core. استُبدل بـWall of Revealing Light بعد إثبات وجود صف CDB والسكربت الرسمي؛ لم يكن ذلك خللاً في Core أو Adapter.
- **حدود الإثبات:** هذه حالة واحدة لاستخدام ANNOUNCE_NUMBER واختيار 2000. لا تثبت كل القيم أو كل البطاقات التي تستدعي Duel.AnnounceNumber. P1-01/P1-02 الأوسع يظلان جزئيين.
- لا تغيير إنتاجي أو Adapter/Core/Wrapper أو CPU policy؛ Test-only. PR #2 يبقى Draft ومفتوحاً وغير مدمج؛ main ثابت على dea523b07dc69c222358606f8c5887d98094d956.
- التفاصيل: docs/AUDIT_PHASE75_AR.md.


## 1. تم إصلاحه مصدريًا في المراحل 19–28

| المشكلة | آخر مرحلة إصلاح | الحالة الحالية |
|---|---:|---|
| عزل Cache صور البطاقات بحسب TextureManager ودورة حياة المشهد | 19 | موجود في المصدر؛ ما زال اختبار Phaser E2E مطلوبًا |
| حفظ المجموعات مع إرجاع الفشل والتحقق من البنية | 19 | اختبارات تخزين ومهاجرات سابقة ناجحة |
| منع مؤقتات Deck Editor بعد مغادرة الشاشة | 19 | تنظيف المؤقتات موجود |
| ربط `SELECT_PLACE` وواجهة اختيار المناطق | 19 | موجود؛ بعض سيناريوهات Lua لم تختبر حيًا |
| عرض ترتيب `SORT_CARD` و`SORT_CHAIN` | 19 | الترتيب ظاهر في المصدر؛ تكامل OCGCore الكامل غير متاح |
| تمرير جميع نتائج `TOSS_DICE` | 19 | موجود |
| `sceneWait` وإلغاء انتظار المشهد | 20 | موجود؛ اختبارات lifecycle مستقلة ناجحة |
| إيقاف BootScene callbacks القديمة بعد الإغلاق | 20–21 | حراس النشاط والانتظار المشهدي موجودة |
| `sceneTween` وإغلاق LoadingScreen | 22 | موجود؛ اختبارات lifecycle مستقلة ناجحة |
| Relay filters/subscriptions ومفاتيح prototype | 23 | عولجت واختبرت اختبارات خصومية مركزة |
| حفظ علامة migration بعد نجاح deck persistence | 23 | عولج واختبر |
| خرائط CARD_MAP/TOKENS ذات prototype آمن | 23 | عولج واختبر |
| بصمة محتوى OCGCore build inputs | 24 | إصلاح مصدري؛ لم تُجر إعادة بناء كاملة للحزمة |
| Cache صور Anime غير المحدود | 24 | LRU بحد 72 عنصرًا وميزانية تقديرية 12 MiB؛ لا قياس ذاكرة جهاز بعد |
| سحب المقبرة والمنفية وExtra Deck والخيارات الطويلة باللمس | 24 | خوارزمية touchScroll اختبرت؛ لمس Phaser فعلي لم ينفذ |
| مساحة لمس scrollbar | 24 | Hit area موسعة؛ تحقق الهاتف مطلوب |
| رفع الإصبع/إلغاء الضغط عند اختيار المناطق | 24 | تحسين pointer lifecycle؛ تحقق E2E مطلوب |
| تنظيف timeout fallback لمكالمات الشبكة | 24 | `fetchWithTimeout` واختباراته موجودة؛ يغطي انتظار الترويسات فقط، لا جسم الاستجابة |
| إبقاء مهلة تنزيل ملف OCGCore فعالة حتى اكتمال قراءة الجسم | 37 | `fetchAndReadWithTimeout` مستخدم في runtime؛ اختبارات body-stall/cancel ناجحة، واختبار شبكة متصفح حقيقي ما زال مطلوبًا |
| إسقاط علامة `TYPE_TOKEN` من بيانات CDB إلى `CardDef`/`Card` في OcgDuel | 39 | `definition()` و`card()` ومسارات `put`/`POS_CHANGE`/`sync` تحافظ على token flag؛ 5/5 harness scenarios. يلزم تشغيل على CDB/WASM المولدين لتأكيد التكامل الفعلي |
| إعادة مزامنة عدادات OCGCore من snapshot | 40 | أضيف `OcgQueryFlags.COUNTERS` إلى `session.cards()` ويستبدل `sync()` خريطة `Card.data.ctr` من القيم المرجعة، ويحذفها عند خلو snapshot؛ 4/4 حالات harness. تكامل WASM الحقيقي ما زال مطلوبًا |
| إعادة إسقاط علاقات Equip وTarget من OCGCore snapshot + رسائل الأهداف أثناء السلسلة | 41–42 | المرحلة 41 تطلب `EQUIP_CARD/TARGET_CARD` وتحل مراجع snapshot إلى UIDs؛ المرحلة 42 تفصل `CARD_TARGET/CANCEL_TARGET` الدائمة عن `BECOME_TARGET` المؤقتة وتعرض chain target highlight؛ 4/4 ثم 6/6 harness. WASM/Phaser E2E حي مطلوب |
| إعادة ترتيب UID لهويات البطاقات بعد `SHUFFLE_HAND/SHUFFLE_EXTRA` | 46 | يطابق المعرّف المرئي/Passcode مع كائن البطاقة قبل إسقاط snapshot؛ يعالج النسخ المتكررة وعلامة البت الأعلى ويترك المجهول/المخفي دون تخمين. Harness إسقاط 28/28؛ يلزم اختبار رسائل WASM حقيقية ومبارزة فعلية |
| مصالحة `SHUFFLE_SET_CARD` و`SWAP` و`SWAP_GRAVE_DECK` وتحديث metadata في المواقع الحقلية | 47 | إعادة ترتيب مرئي من snapshot، إبطال UID المخفي/المبهم بدل التخمين، تبادل كائنات SWAP مع حفظ owner/counters/relations، وإعادة بناء Deck/Grave/Extra حسب flags؛ 38/38 harness. يلزم OCGCore/WASM/CDB حي |
| إيقاف Backdrop RAF أثناء المبارزة/إخفاء الصفحة | 24 | عولج مصدريًا؛ لا قياس FPS جهاز |
| فشل/timeout تحميل YouTube API | 24 | عولج مصدريًا؛ اختبار خدمة متصلة/محجوبة مطلوب |
| تخفيض نسخ Buffer أثناء تنزيل OCGCore | 24 | تحسين جزئي؛ peak memory غير مقاس |
| وصول صعوبة CPU إلى قرارات OCGCore | 25 | عولج مصدريًا بسياسة قانونية؛ ينتظر تكامل WASM ومباريات فعلية |
| فصل الاختبارات التي تحتاج OCGCore المولد عن اختبارات المصدر | 26 | أزيل `pretest`، وأصبحت `npm test` للوحدات؛ التكامل يجهز البيانات صراحةً. فُحص التوجيه والملفات، ولم يُشغّل npm رسميًا لغياب الاعتماديات |
| سياق تأثير CPU بعد السلسلة الإلزامية وبقايا التأثير السابق | 27 | يتم تسجيل بطاقة `SELECT_CHAIN` الإلزامية/الاختيارية، وتصفير السياق عند `CHAIN_END`؛ اختبارات المساعد نجحت، وتكامل WASM ما زال مطلوبًا |
| استبعاد كل تأثيرات الوحوش من نوافذ السلاسل | 27 | أزيل الاستبعاد الشامل، وأضيف قبول محدود حسب نص البطاقة ونافذة الهجوم/الاستدعاء/نهاية الدور؛ يحتاج تغطية Lua/WASM واقعية |

## 2. P1 — قبول اللعب وصحة المحرك

| ID | المشكلة | المطلوب لإغلاقها |
|---|---|---|
| P1-01 | تغطية OCGCore/WASM الحقيقية لجميع Prompts والبطاقات — **مُعالج جزئيًا** | CI #423 يثبت SELECT_DISFIELD عبر Ground Collapse؛ CI #427 يثبت SELECT_COUNTER عبر Armor Exe؛ CI #438 يثبت ANNOUNCE_RACE عبر The Regulation of Tribe؛ CI #444 يثبت ANNOUNCE_NUMBER عبر Wall of Revealing Light (2000، index=1، HINT_NUMBER=2000، LP 8000→6000، دون RETRY؛ Integration 116/116). هذه سيناريوهات محددة؛ بقية Prompts وEffects والقيم والبطاقات تحتاج تدقيقاً مستقلاً.
| P1-02 | إثبات صحة القواعد ومصدر الحقيقة — **جزئيًا** | المراحل 39–47 غطت TYPE_TOKEN وCounters وEquip/Target وUID والـshuffle/swap. Fuzz CI #423 يقارن LP وfield projection وUID وChain active-link count دون mismatch؛ وRuntime Ground Collapse يثبت FIELD_DISABLED mask الموافق لاختيارات المناطق. `DECK_TOP` contract/projection/browser مكتمل في 69–71. تبقى بقية حقول/توقيتات/انتقالات Core مفتوحة |
| P1-03 | التحقق الوظيفي لمستويات CPU بعد ربطها | مباريات متكررة على Easy/Normal/Hard، إحصاء الردود المرفوضة، المقارنة بين القرارات القانونية، واختبار Kuriboh/Monster Quick Effects والسلاسل الإلزامية/الأهداف بعد Chain، والتأكد من عدم تجمد CPU |
| P1-04 | بيئة بناء معتمدة — **متحققة على فرع التدقيق في CI #444** | Node 24.x وnpm ci وUnit/Integration وProduction Build نجحت في CI #444؛ TypeScript build يتحقق من src عبر tsconfig.build.json، ولا ندعي typecheck مستقلاً لكل ملفات الاختبار.
| P1-05 | سلامة Bundle قبل دخول OCGCore — **تحقق فعلي مع استثناءات بيانات** | CI #444 استخدم الحزمة: 3,343 CDB rows و2,683 Lua scripts. Manifest: 3,183 exact passcode matches، 16 name-only، و9 CDB missing/unavailable.
| P1-06 | مهلة تنزيل حزمة OCGCore لا تشمل قراءة جسم الاستجابة — **مغلق مصدريًا في المرحلة 37** | أضيف `fetchAndReadWithTimeout` يغطي headers + body، ويُستخدم في `runtime.ts`. نجحت اختبارات body-stall وcaller-cancel؛ يلزم تأكيد شبكي حي على متصفح/جهاز |

## 3. P2 — الاستقرار والتوافق والخدمات

| ID | المشكلة | المطلوب |
|---|---|---|
| P2-01 | تدوير الشاشة أثناء المبارزة | إعادة تخطيط portrait/landscape دون إفساد prompt أو animation |
| P2-02 | Lobby/Multiplayer بعد الخلفية والعودة — **مُعالج جزئيًا** | المرحلة 32 تضيف visibility/pagehide/pageshow/freeze/resume وتستكمل watchdog محليًا؛ يلزم هاتف/متصفح حقيقي وheartbeat/ICE/WebRTC tests، وإعادة اتصال لنفس المباراة غير منفذة |
| P2-03 | Offline cold start | Service Worker/manifest أو cache موثوق للمحرك والبيانات والموارد؛ اختبار تشغيل بارد بلا شبكة |
| P2-04 | ذروة ذاكرة OCGCore بعد فك الضغط والparse | قياس RAM/WebAssembly heap على أجهزة ضعيفة وتحسين streaming/lazy data بناءً على القياس |
| P2-05 | سجل Vite version قديم في هذا الجدول | `package.json` و`package-lock.json` على فرع التدقيق يثبتان Vite **8.3.8**؛ CI #427 اجتاز Production Build. لا تسجل 5.4.11 كنسخة الفرع الحالية؛ تبقى مراجعة الاعتماديات الأمنية/التوافق منفصلة |
| P2-07 | قياس تغطية تأثيرات OCGCore غير موثوق | إعادة بناء coverage من بيانات الحزمة الحقيقية وربط البطاقة بالسيناريو والنتيجة دلاليًا |
| P2-08 | نزاهة تقارير الحسابات وثبات هوية الخصم | عولجت إعادة ربط التقارير وسجل البداية؛ اختبارات SQLite ناجحة. D1 البعيدة تحتاج ترحيلًا واختبار Preview قبل الإغلاق التشغيلي |
| P2-09 | TURN credentials/rate limiting | حد مستخدم/IP ومهلة upstream موجودان واختبارات وحدة ناجحة؛ يلزم Cloudflare Preview واختبار إساءة استخدام حي |
| P2-10 | OAuth/Discord/D1/Relay/WebRTC/Spectator | المرحلة 30 تضيف توثيق Host المشاهد بتوقيع Nostr وتحدٍّ per-viewer، والمرحلة 31 تغلق الغرفة عند الانقطاع؛ يلزم تحقق حي من relays/WebRTC/TURN وlate/duplicate messages وحالات NAT/disconnect |
| P2-11 | تطبيق Android مستقل | لا يوجد wrapper في المستودع؛ يحتاج تحديد Capacitor/WebView والصلاحيات وYDK/lifecycle |
| P2-12 | استئناف نفس المباراة بعد reconnect | **غير منفذ**: يلزم Snapshot موثوق ومزامنة sequence/peer rejoin؛ لا يوجد API موثق لحفظ واستعادة OCGCore state، ولا يقبل Peer جديد على حالة قديمة دون برهان |
| P2-13 | إسقاط/عرض البطاقة العليا المعلنة عند `DECK_TOP` | **مكتمل ضمن Deck-top في CI #419 / المرحلة 71**: Runtime contract (69)، Projection/Lifecycle (70)، Browser/Phaser visual E2E (71) بـ12/12 assertions وScreenshot. يبقى Android/WebView خارج الإثبات؛ انظر `docs/AUDIT_PHASE71_AR.md` |

## 4. P3 — الأداء وجودة الواجهة والتغطية

| ID | المشكلة | المطلوب |
|---|---|---|
| P3-01 | `syncSkins` و`drawShadows` و`drawGlows` وإنشاء Text/containers المتكرر | قياس frame time أولًا ثم cache/dirty flags |
| P3-02 | مؤقتات ومستمعات ومراقبات أخرى | جرد شامل لكل timeout/interval/RAF/Phaser timer/listener/observer واختبارات shutdown |
| P3-03 | العربية والنص المختلط في Canvas | اختبار بصري فعلي لتشكيل RTL والأرقام/اللاتينية في كل prompts واللوحات |
| P3-04 | CSS viewport وWebView الأقدم | اختبار `svh`/fallback حسب الحد الأدنى للأجهزة |
| P3-05 | تغطية أزرار/حوارات/navigation | Browser E2E، فتح/إغلاق/إعادة فتح، multi-touch، خروج أثناء المؤثر |
| P3-06 | أصول خارجية (صور/خطوط/YouTube) | fallback/cache/privacy/offline وسياسة فشل واضحة |
| P3-07 | JSON backup/restore للحساب والدكات | schema versioning، تحقق استيراد، تصدير/استعادة واختبارات corruption |
| P3-08 | اختيار يدوي لمستوى CPU | الوضع الحالي يستخدم `Opponent.suggested`؛ إضافة اختيار يدوي في الإعداد ميزة منفصلة إن أُريدت |

## 5. القيود التي تمنع إغلاق البنود

- البيئة المتاحة في جولات التدقيق Node 22.16.0، بينما المشروع يطلب Node 24.x.
- `node_modules` غير موجود، ومحاولات npm تعثرت بالمهلة أو DNS.
- الحزمة المولدة `assets/ocgcore/duel.json.gz` غير موجودة في الأرشيف النظيف.
- لم يتوفر Browser E2E أو جهاز Android فعلي أو Cloudflare Preview/D1/DO أو WebRTC/TURN حقيقي.
- لا توجد قياسات موثوقة FPS/RAM/GPU/حرارة؛ لا تُستبدل القياسات بالتقدير.


## 6. تحديث المرحلة 26 — فصل مسارات الاختبار

- `npm test` أصبح يستدعي `test:unit` فقط، ولا يوجد lifecycle script باسم `pretest` يستدعي `prepare:ocgcore`.
- نُقلت اختبارات `bundle.test.ts` واختبار كتالوج الدكات الذي يقرأ `duel.json.gz` إلى `tests/integration/`.
- نُقلت اختبارات المبارزة القديمة والردهة التي لا تعتمد على قاعدة OCGCore المولدة إلى `tests/engine/`.
- `test:integration` يجهز البيانات المولدة صراحة ثم يشغل كل `tests/integration/**/*.test.ts`.
- `test:ocgcore` يبقى أمرًا مركزًا لاختبارات OCGCore، و`test:all` يشغل الوحدات ثم التكامل.
- أضيف اختبار توجيه يحرس غياب `pretest` ويتحقق أن كل ملفات تكامل OCGCore تعلن اعتمادها على `duel.json.gz`.
- نجح اختبار التوجيه مع مجموعة انحدار محددة 45/45، كما نجحت اختبارات الدكات التي لا تتطلب البيانات المولدة 11/11.
- فحص المصدر أكد عدم وجود مرجع مباشر إلى `duel.json.gz` ضمن اختبارات `tests/engine/` و`tests/cards/` و`i18n` وملفات المشاهد.
- لم يُشغل `npm test` أو `npm run test:integration` عبر npm نفسه؛ `tsx` والاعتماديات غير مثبتة في بيئة التدقيق، ولم يُنفذ إعداد OCGCore. لذلك يُعد الفصل صحيحًا بنيويًا وفق الفحص الحالي، لكنه ينتظر CI/Node 24.

## 7. تحديث المرحلة 27 — تدقيق مستقل لمنطق CPU

- اكتُشف أن ردود `SELECT_CHAIN` الإلزامية كانت تمر عبر `cpuChoice()` دون تحديث `cpuEffect`. أُضيف حفظ البطاقة المختارة من قائمة `message.selects`، مع التحقق من الفهرس؛ وأصبح `CHAIN_END` يمسح سياق التأثير كي لا يُستخدم تأثير سابق في اختيار هدف لاحق.
- اكتُشف أن `cpuChains()` كان يرفض كل Monster قبل تقييم نافذة الرد. كتالوج المشروع يثبت أن Kuriboh تأثير وحش يتطلب التفعيل أثناء Battle Phase للخصم. أزيل الرفض الشامل وأضيف فلتر نصي لنافذة الهجوم/الاستدعاء/نهاية الدور، مع بقاء إتاحة البطاقة نفسها محكومة برسائل OCGCore القانونية.
- أضيفت اختبارات لسياق البطاقة المختارة وحدود الفهرس، ورد Kuriboh أثناء الهجوم، وعدم قبول وحش عادي كنمط استجابة، واختبار 64 بذرة ثابتة لاختيارات Easy متعددة البطاقات.
- نتائج المجموعة الأوسع: **50/50** ناجحة؛ ومجموعة CPU/الدكات/التوجيه: **30/30** ناجحة. فحص TypeScript الصارم لـ`cpuPolicy.ts` ناجح.
- هذا إصلاح مصدر وتحسين heuristic، وليس اعتمادًا نهائيًا لمؤثرات الوحوش؛ يلزم تشغيل حزمة Lua وWASM واختبار Kuriboh فعليًا، والسلاسل الإلزامية التي تتبعها أهداف، والتأكد من عدم استخدام `cpuEffect` قديم بعد انتهاء السلسلة.

## 8. قاعدة العمل المرحلية

أي خلل جديد يظهر أثناء الفحص يُضاف إلى هذا السجل، ويُفصل بين «إصلاح مصدري» و«تحقق وحدات» و«تكامل OCGCore» و«اختبار متصفح/جهاز». لا يُغلق عيب لمجرد نقل ملف أو ظهور كود إصلاحه.


## 9. تحديث المرحلة 28 — Worker والحسابات وRelay وD1

### إصلاحات مصدرية مؤكدة

- **P1 — تقارير النتائج قابلة لإعادة الربط:** كان التقرير الأول محفوظًا عبر `INSERT OR IGNORE` لكن المقارنة الثانية قد تستخدم خصمًا جديدًا أرسله اللاعب في retry. أصبح النظام يعيد قراءة التقرير المحفوظ ويشترط تطابق الخصم والنتيجة قبل pairing. أضيف اختبار يمنع حالة A يغيّر الخصم من B إلى C لإقران تقرير شخص ثالث.
- **P1/P2 — تقرير طرف ثالث يمنع احتساب abandoned:** أصبح `NOT EXISTS` يشترط أن تقرير الطرف الآخر يسمّي صاحب المطالبة نفسه خصمًا (`o.opponent = r.user`).
- **ثبات بدء المباراة:** لا تنجح إعادة `start()` إلا إذا تطابق الخصم مع السجل الأول.
- **P1 — فصل إدخال المباراة عن عدادات المستخدمين:** أضيف Trigger `matches_update_user_stats` إلى `worker/schema.sql` وترحيل `worker/migrations/0001_match_stats.sql`. يعيد الترحيل مزامنة wins/losses/draws من جدول matches ويثبت Trigger؛ بعدها يحدث الإدخال والعدادات ضمن معاملة SQLite واحدة. `count()` لم يعد ينفذ تحديثات منفصلة للعدادات.
- **Relay — الحد بالبايت:** حجم الرسالة يقاس UTF-8 bytes، بالإضافة إلى فحص code units المبكر لمنع تخصيص غير محدود.
- **Relay — اتصالات WebSocket:** `RELAY_CONNECT_LIMITER` يحد handshakes إلى 120 في الدقيقة؛ يستخدم معرّف الحساب للمستخدم المسجل وIP الموثوق للضيف، ويرفض غياب الهوية، مع fail-closed عند غياب binding أو فشله. تحقق Upgrade أصبح case-insensitive. عدادات Cloudflare تقريبية ومحلية لكل موقع، واستخدام IP للضيف يبقى عرضة لتجميع مستخدمي NAT المشترك.
- `SESSION_SECRET` يتطلب 32 بايت على الأقل؛ حدود JSON والـHTTP methods ونوع المحتوى واضحة ومختبرة؛ استدعاءات Discord وCloudflare لها مهلات محددة.
- صححت وثائق Multiplayer/README لتفصل بين المبارزات P2P anonymous والخدمات السحابية الاختيارية، ووثقت D1 migrations وPreview config.

### اختبارات المرحلة 28

- `accounts.test.ts`: 19/19.
- `accountsRoutes.test.ts`: 4/4.
- `gameRelay.test.ts`: 12/12.
- `turn.test.ts`: 9/9.
- الإجمالي المركّز: **44/44**.
- أضيف اختبار لهوية الحساب في Relay لمنع تجميع الحسابات الموثقة خلف IP مشترك، واختبار رفض الضيف عند غياب IP موثوق.
- TypeScript parser: 197 ملفًا بلا syntax diagnostics؛ worker/scripts JS syntax ناجح؛ 12 JSON؛ إعدادا Wrangler صالحان بنيويًا JSONC؛ مخطط SQLite والترحيل نفذا محليًا، والترحيل أُعيد مرتين دون خطأ.

### قيود وعناصر مفتوحة

- لم تُطبق migration على Cloudflare D1 الفعلية. **شرط قبل نشر Worker:** `npx wrangler d1 migrations apply ygoduelorigins --remote`. لبيئة Preview استخدم `wrangler.preview-migrations.jsonc` وتأكد من تطابق قاعدة البيانات مع `previews.d1_databases`.
- لم يتوفر Wrangler CLI؛ لم ينفذ `wrangler validate`, `wrangler deploy`, أو اختبار D1/DO/Rate Limits حي. راجع حاجة Wrangler 4.36.0 أو أحدث لربوط Rate Limiting، وأن عدادات Cloudflare تقريبية لكل موقع، لا عالمية صارمة.
- قيم أسرار الإنتاج وDiscord OAuth redirects وربط Worker بنفس Origin غير متاحة للفحص.
- Relay لا يزال Durable Object واحدًا لكل relay، ويحتاج قياس الحمل وfan-out مع عدد كبير من الاتصالات. الـrate limit يقلل إساءة الاستخدام ولا يمثل حماية DDoS كاملة. مفتاح الضيوف المعتمد على IP قد يجمع مستخدمين خلف NAT؛ حسابات المستخدمين تستخدم مفتاح حساب مستقل لتخفيف ذلك.
- تقارير النتائج تعتمد اتفاق الطرفين وما زالت غير تحقق تنافسي من سجل اللعب؛ تبقى ضمن نموذج اللعب casual.

## 10. قاعدة الإغلاق المستمرة

لا يغلق أي بند في السجل حتى يُختبر على البيئة التي يستخدمها اللاعب، بما يشمل محرك OCGCore الحي، D1/Worker الحقيقيين، المتصفح والهاتف. تبقى كل القيود السابقة من المراحل 1–27 مفتوحة ما لم يُذكر دليل إصلاح واختبار محدد.


## 11. تحديث المرحلة 30 — توثيق مضيف المشاهدة

- أُغلق خلل قبول أول `setup` من أي peer. يحل المشاهد هوية Nostr واحدة فقط من حضور Lobby النشط الذي يعلن رمز المشاهدة، ويرفض الهوية المفقودة أو المتعددة.
- يوقع Lobby كل رسالة WatchHost بتوقيع Nostr خاص بالجلسة دون نشرها إلى Relay. تحدي عشوائي 128-bit يربط `setup` الأول بالمشاهد، وتتحقق جهة المشاهدة من التوقيع و`pubkey` وkind ووسمي التطبيق/الرمز ومحتوى الرسالة، ثم تقيد الاتصال بمعرف P2P نفسه.
- رمز المشاهدة يعلنه المضيف فقط؛ الضيف لا يعلن هويته خطأً على أنها WatchHost. رُفع إصدار البروتوكول إلى `duel-origins-p2p-2`.
- جرى تقسيم التاريخ والدردشة بحسب UTF-8 bytes، وحُد سقف الرسالة الموقعة بـ28 KiB، وسقف تاريخ المباراة بـ10,000 قرار مع رفض late-watch بدل تقديم replay ناقص.
- أضيفت اختبارات مصدرية؛ نجح harness mock في challenge صحيح/هوية خاطئة/overflow. **التكامل الحي مع Nostr Relay وTrystero/WebRTC ما زال مفتوحًا ضمن P2-10.**

## 12. تحديث المرحلة 31 — disconnect / leave

- يحجز PrivateRoom أول peer قبل كشف deck hello، ويمنع peer بديل من استلام حالة مباراة جارية. تكرار hello لا يغيّر deck أو بيانات setup الثابتة، وready أحادي من false إلى true.
- على انقطاع peer المحجوز أو الفشل، يُلغى Lockstep، وتمسح المؤقتات، وتغلق WatchHost وغرفة P2P، ويرسل إشعار الانتهاء مرة واحدة. `leave()` أصبحت idempotent.
- `forfeit` يبقى قابلًا للـrematch ولا يهدم الغرفة؛ حارسا end callback وwatch end يمنعان تكرار النهايات عند forfeit يتبعه peer leave.
- harness وهمي: **9/9**. لا يوجد in-match reconnect أو snapshot لـOCGCore؛ إعادة الاتصال بالمباراة نفسها بند جديد مفتوح **P2-12**.

## 13. تحديث المرحلة 32 — استعادة foreground

- أضيف pause/resume لمهلة انتظار القرار البعيد فقط، مع حفظ remaining timeout، ومستمعات visibility/page lifecycle داخل DuelScene وتنظيفها عند shutdown.
- ساعة المبارزة المشتركة لا تتوقف لأن تبويب لاعب واحد دخل الخلفية؛ ذلك يمنع إيقاف ساعة الخصم على العميل الآخر. لا يثبت هذا سلوك performance clock عند نوم الهاتف أو عودة WebRTC.
- اختبارات simulated clock/harness؛ لا يوجد Android/browser E2E. لذلك P2-02 جزئي.

## 14. تحديث المرحلة 33 — عقود الاختيارات المتزامنة

- أضيف `validResponseFor()` وربط بالرسالة المحددة قبل إرسال الرد المحلي، وقبل قبول الرد من الخصم، وقبل replay المشاهد.
- تغطية المصدر تشمل 21 عائلة: idle/battle/chain/card/unselect/position/tribute/effect-yesno/yesno/option/place/disfield/sum/counter/sort-card/sort-chain/announce-number/attribute/race/card/RPS.
- تحقق الحدود والتكرار والإلغاء، ومجاميع tribute/sum/counter، masks والمناطق، permutations وpadding workaround للفرز، والخيارات/البتات/رمز البطاقة.
- harness بوحدة OCGCore وهمية: **22/22**. يغلق قبول الردود malformed على مستوى العقد المصدرية، ولا يغلق دلالات WASM/Lua الفعلية أو تغطية التأثيرات؛ P1-01 باقٍ جزئيًا.

## 15. تحديث المرحلة 34 — حالة سجل المشاكل بعد المراجعة

### أُغلق على مستوى المصدر مع تحقق harness

| البند | الحالة | القيد |
|---|---|---|
| قبول Host المشاهدة بلا إثبات | مغلق مصدريًا | يتطلب Nostr/WebRTC حيًا لإغلاق التكامل |
| ترتيب catch-up وتحديد buffers الخاصة بالمشاهد | مغلق مصدريًا | اختبارات الشبكة الحقيقية غير متاحة |
| حجز أول peer ومنع توريث غرفة قديمة | مغلق مصدريًا | لا reconnect لنفس المباراة |
| إنهاء الغرفة وعدم تكرار callback/watch end | مغلق مصدريًا | لا اختبار WebRTC فعلي |
| watchdog عند الرجوع من الخلفية | جزئي | لا هاتف/متصفح فعلي |
| تحقق 21 عائلة OCG response | جزئي | لا OCGCore/WASM/Lua حقيقي |

### الأولويات التي تبقى مفتوحة

- **P1-01 — OCGCore/WASM:** تحقق العقد موجود لكن لا توجد حزمة `duel.json.gz`/اختبارات محرك حقيقية أو تغطية effects كاملة.
- **P1-02 — مصدر الحقيقة والقواعد:** يلزم مقارنة `session.field()` بعد كل عملية؛ لا يمكن استبدال ذلك بتحقق الشكل.
- **P1-03 — CPU:** يلزم مباريات فعلية متكررة لكل مستوى وصحة تأثيرات وسلاسل.
- **P1-04 — البناء:** بيئة Node 24 و`npm ci` و`npm test` و`test:integration` وsemantic typecheck وVite build.
- **P2-02 — lifecycle حقيقي:** العودة من الخلفية على Android/browser وشبكات NAT وتأكد عمل الساعة/الـheartbeat/ICE.
- **P2-10 — تكامل الخدمات والشبكة:** Nostr Relay، WebRTC/TURN، Cloudflare، OAuth/Discord/D1 كما في سجل المرحلة 28.
- **P2-12 — استئناف نفس المباراة:** تصميم snapshot موثوق ومزامنة sequence/peer rejoin؛ لا قبول peer جديد على حالة قديمة دون برهان.
- تبقى P2-01 وP2-03 إلى P2-09 وP2-11 وP3-01 إلى P3-08 بحسب التفاصيل السابقة؛ لم تُحذف لأنها لم تُختبر في بيئتها.

### تحقق بيئة المرحلة 34

| الفحص | النتيجة |
|---|---:|
| TypeScript parser | 196 ملفًا، 0 syntax errors |
| JS/MJS/CJS `node --check` في worker/scripts | نجاح |
| JSON | 13 صالحًا |
| Lockstep mock harness | 22/22 |
| PrivateRoom mock harness | 9/9 |
| Spectator auth harness | valid challenge PASS / wrong host REJECTED / overflow HANDLED |
| `npm test` الرسمي | توقف: `tsx: not found`، exit 127 |
| semantic `tsc` | غير قابل للاعتماد بسبب غياب dependencies/types الخارجية |
| بيئة التشغيل | Node 22.16.0 مقابل Node 24.x المطلوب؛ `node_modules` و`assets/ocgcore/duel.json.gz` غير موجودين |

لا تُصنف اختبارات harness على أنها npm/CI أو WebRTC/Nostr/OCGCore E2E. ولا يُغلق بند إلا وفق بيئة تشغيله الفعلية.


## 16. تحديث المرحلة 35 — التحقق من سلامة حزمة OCGCore

- اكتُشف أن `parseBundle()` كان يقبل JSON بعد parsing فقط، بلا تحقق من العقد البنيوي؛ تكرار passcode كان يمكن أن يستبدل صفًا بصمت داخل `Map`، والحقول الرقمية/ملفات Lua الأساسية غير الصالحة لا تُكتشف إلا متأخرًا داخل المحرك.
- أضيف `validateBundle(unknown)` وربط بنقطة `parseBundle()` لكل من JSON وgzip. يتحقق من وجود البطاقات والسكربتات، ملفات `constant.lua` و`utility.lua`، أمان أسماء ملفات Lua، uniqueness/passcode uint32، الحقول العددية والنصوص و`strN` و`systemStrings`.
- أضيفت `tests/engine/bundleValidation.test.ts`: **6/6 PASS** عبر Node 22.16.0 `--experimental-strip-types`؛ يغطي raw JSON وgzip والبيانات المكررة/المبتورة/التالفة.
- هذا إغلاق مصدري مع اختبار fixture فقط. `assets/ocgcore/duel.json.gz` غير موجود؛ لا توجد حجة بأن Bundle Project Ignis الفعلية اجتازت التحقق حتى توليدها. fallback `fflate` وnpm test الرسمي غير متاحين بسبب عدم تثبيت الاعتماديات.

### الحالة المتبقية بعد المرحلة 35

- P1-01/P1-02/P1-03: تشغيل OCGCore/WASM الحقيقي، تحقق `session.field()` ومصفوفة المؤثرات والـCPU ما زال مطلوبًا.
- P1-04: بيئة Node 24، تثبيت نظيف، `npm test`، تكامل المحرك، semantic typecheck، وVite build.
- P2-02/P2-10: اختبار foreground/background على جهاز ومتصفح، وNostr Relay/WebRTC/TURN حقيقي.
- P2-12: لا يوجد API موثق لحفظ واستعادة OCGCore state في الحزمة؛ لا يُعد reconnect لنفس المباراة ممكنًا بأمان دون دعم محرك صريح أو تصميم snapshot مستقل موثوق.

## 17. Phase 36 — Fixed-width CDB integer validation

- Rechecked the Phase 35 ZIP and its supplied SHA-256 file before extracting it; the archive passed `unzip -tq`.
- Found a remaining hole in Phase 35's numeric validation: integer syntax was checked, but `alias`, `type`, `level`, `attribute`, `setcode`, `race`, `atk`, and `def` were not bounded to the integer widths consumed by `cardData()`.
- Added BigInt-based parsing and exact ranges: alias/type/level/attribute are uint32; setcode/race fit SQLite signed int64; attack/defense fit signed int32. This avoids unsafe JS-number conversion and downstream truncation/wrap.
- Bundle validation tests: **8/8 PASS**. Focused bundle/fingerprint/fetch lifecycle tests: **14/14 PASS**.
- TypeScript parser: 197 TS/TSX, 0 syntax diagnostics.
- Official `npm test`: blocked before test execution because `tsx` is absent (exit 127). No node_modules/npm cache; Node 22.16.0 is available but the package requires 24.x; outbound DNS is unavailable.
- Real OCGCore data bundle and WASM remain absent; P1-01/P1-02/P1-03 remain open. The new validation has only fixture-level compatibility evidence.


## 18. تحديث المرحلة 37 — مهلة تنزيل OCGCore تشمل جسم الاستجابة

- أثبتت مراجعة مسار `loadRuntime()` أن `fetchWithTimeout()` كان يوقف المؤقت فور وصول `Response`/الترويسات، بينما قراءة `duel.json.gz` تتم لاحقًا داخل `download(response)`. إذا توقفت الشبكة بعد وصول الترويسات، يمكن أن يبقى `reader.read()` معلقًا دون مهلة الـ90 ثانية المقصودة.
- أضيف `fetchAndReadWithTimeout<T>()` لإبقاء المؤقت وتمرير AbortSignal الخاص بالمستدعي حتى اكتمال الدالة التي تستهلك جسم الاستجابة. عند فشل القراءة، يجري إلغاء الجسم غير المقروء قدر الإمكان، ثم يزال المؤقت ومستمع الإلغاء.
- رُبط `loadRuntime()` بهذا المسار عند تنزيل `ocgcore/duel.json.gz`. بقي إنشاء طلب البيانات داخل `runtime ??=` حتى لا يبدأ كل استدعاء متكرر لـ`loadRuntime()` تنزيلًا جديدًا. عند HTTP غير ناجح، يُلغى الجسم قبل إرجاع خطأ الحالة.
- أضيفت ثلاث حالات: timeout بعد وصول headers أثناء body stall، تمرير إلغاء المستدعي خلال body، واكتمال consumer قبل إعادة النتيجة. مع Bundle (8) وcontent fingerprint (3) واختبارات fetch القديمة/الجديدة (6) أصبح الإجمالي **17/17 PASS**.
- TypeScript focused strict check لـ`src/fetchWithTimeout.ts`: PASS. TypeScript parser: **198 ملف TS/TSX، صفر أخطاء تحليل**. JS/MJS/CJS: **8/8**، JSON: **13/13**.
- `npm test` الرسمي لم يبدأ: `tsx: not found` (exit 127). بيئة Node 22.16.0 مقابل Node 24.x المطلوب، ولا توجد `node_modules` أو حزمة OCGCore المولدة.
- **P1-06 مغلق مصدريًا/اختبارات محاكاة**، وليس إغلاقًا لشبكة فعلية. تبقى P1-01/P1-02/P1-03/P1-04 وP2-02/P2-10/P2-12 مفتوحة. لا توجد اختبارات WASM/Lua أو WebRTC أو هاتف في هذه المرحلة.

## 20. تحديث المرحلة 39 — إسقاط هوية Token ومزامنة نموذج البطاقة

- أثبت فحص `src/data/ygoCatalog.ts` و`src/data/cards.ts` وجود بطاقات Token معرفة في الكتالوج، وأثبت فحص `src/ocgcore/duel.ts` أن `definition()` يقرأ CDB `type` لكنه لا ينقل بت `OcgType.TOKEN` إلى `CardDef.token`. كما أن منشئ `Card` ومسارات تغيير التعريف لم تكن تحفظ `Card.token` بالتوازي مع `Card.def`.
- أضيف استيراد `OcgType`، ويحوّل `definition()` البت `OcgType.TOKEN` إلى `CardDef.token`. ينسخ `card()` العلامة إلى `Card.token`، ويستخدم `setDefinition()` في `put()` و`POS_CHANGE` و`sync()` لضمان عدم اختلاف العلامتين مع تغيّر الهوية/الظهور.
- أضيف `tests/engine/ocgcoreProjection.test.ts` لتغطية تعريف Token، وإنشاء كائن البطاقة، وإدراجه في الحقل، وإسقاط صف الحقل إلى MZONE، والتأكد من إزالة العلامة عند تبديل التعريف إلى بطاقة عادية.
- harness معزول حمّل المصدر الفعلي بعد TypeScript transpile مع mocks للاعتماديات غير ذات الصلة: **5/5 PASS**. هذا يختبر طرق المصدر الفعلية `definition/card/put/sync/setDefinition` ولا يشغل WASM حقيقيًا.
- توثيق `ocgcore-wasm` يعرف `OcgType.TOKEN = 16384`؛ لا حاجة لتخمين بت النوع. بقيت بيانات CDB المولدة والـWASM غائبة.
- `P1-02` يتحسن جزئيًا فقط: فجوة Token projection مغلقة مصدريًا، لكن مزامنة LP/المناطق/السلسلة وحالة جميع البطاقات مع `session.field()` لم تُعتمد بعد. لا يتغير وضع P1-01/P1-03/P1-04 وP2-02/P2-10/P2-12.
- لم تُشغّل `npm test` الرسمي بسبب عدم وجود `tsx` أو `node_modules`؛ Node المتاح 22.16.0 مقابل Node 24.x المطلوب. لم تتوفر `assets/ocgcore/duel.json.gz` أو اختبار WASM حقيقي.

### تحقق المرحلة 39

- TypeScript/TSX parser: 200 ملفًا، صفر أخطاء تحليل.
- JavaScript/MJS/CJS `node --check`: 8/8.
- JSON: 12/12 صالح.
- Token projection harness: 5/5؛ اختبار المصدر عبر mocks، وليس OCGCore حيًا.
- `npm test`: exit 127 قبل تشغيل أي اختبار (`tsx: not found`).
- البيئة: Node 22.16.0، `node_modules` و`assets/ocgcore/duel.json.gz` غير موجودين؛ يلزم Node 24.x وbundle مولدة لإغلاق تكامل OCGCore.


## 21. تحديث المرحلة 40 — مزامنة عدادات البطاقات من OCGCore snapshot

- أظهرت مراجعة `session.cards()` أنه يطلب CODE/POSITION/ATTACK/DEFENSE/IS_PUBLIC/OWNER، لكنه لا يطلب `OcgQueryFlags.COUNTERS`، رغم أن عقد `ocgcore-wasm@0.1.6` يعرّف حقل `OcgCardQueryInfo.counters` ويحدد أن إرجاعه مرتبط بعلم COUNTERS.
- نتيجة ذلك أن `M.ADD_COUNTER` و`M.REMOVE_COUNTER` كانا مصدر تحديث العداد الوحيد. عند إعادة إسقاط اللوحة، لا توجد طريقة لإعادة بناء/إزالة عداد قديم من snapshot المحرك.
- أضيف `OcgQueryFlags.COUNTERS` إلى استعلامات المواقع، وأصبح `OcgDuel.sync()` يستبدل `card.data.ctr` بمجموعة العدادات الفعلية من query. تُهمل القيم غير الصحيحة/غير الموجبة، وتحذف الخريطة عندما لا توجد عدادات.
- أضيف اختبار إسقاط يثبت الاستبدال (بما في ذلك إزالة قيمة stale) والحذف عند snapshot فارغ، واختبار على `openDuel().cards()` يثبت أن query يطلب COUNTERS.
- Harness معزول حمّل الدوال المصدرية الفعلية لـ`OcgDuel.sync()` و`openDuel().cards()` مع stubs للاعتماديات الخارجية: **4/4 PASS**. لم يُشغّل WASM الحقيقي؛ لذلك هذا يثبت التوصيل المصدر/العقدي، لا بيانات CDB ولا سلوك المحرك في مباراة حية.
- `P1-02` يبقى مفتوحًا جزئيًا: `OcgFieldPlayer` في عقد الحزمة يعرض أحجام المناطق والـmonsters/spells، ولا يقدم LP ضمن snapshot؛ LP يظل متزامنًا عبر رسائل `LPUPDATE/DAMAGE/RECOVER/PAY_LPCOST`. لم ندّع مزامنة LP من field snapshot. يلزم اختبار حي لتكامل كل المناطق/السلسلة/العلاقات/العدادات في WASM.

### تحقق المرحلة 40

- 4/4 حالات harness: counters requested، snapshot replaces stale map، empty snapshot clears map، token identity and counters reconcile together.
- TypeScript/TSX parser، JS/MJS/CJS `node --check`، JSON parsing: نتائج التفصيل في تقرير المرحلة 40.
- `npm test` الرسمي: لا يمكن بدء الاختبارات لغياب `node_modules` و`tsx`؛ Node 22.16.0 بينما المشروع يتطلب Node 24.x.
- لا توجد `assets/ocgcore/duel.json.gz`؛ لم يحدث اختبار WASM/CDB حقيقي أو Browser/Android E2E.


## 22. تحديث المرحلة 41 — علاقات Equip وTarget في Snapshot

- أثبتت مراجعة `session.cards()` أن استعلامات locations لم تطلب `OcgQueryFlags.EQUIP_CARD` أو `OcgQueryFlags.TARGET_CARD`، رغم أن واجهة `ocgcore-wasm@0.1.6` تعرض `equipCard` و`targetCards` ضمن `OcgCardQueryInfo`. مراجع هذه الحقول هي `controller/location/position/sequence` وليست UIDs محلية.
- أضيف العلمان إلى query. أضيف `Card.targetedCards?: number[]`، ويجمع `OcgDuel.sync()` مراجع Equip/Target أثناء إسقاط كلا اللاعبين ثم يحلها بعد انتهاء المرور على كل المناطق، لتفادي فشل المراجع العابرة بين الجانبين بسبب ترتيب الإسقاط.
- يتم استبدال `equipTo` و`targetedCards` من لقطة المحرك وحذف القيم القديمة عند عدم وجود علاقة؛ لا يُخلط `targetedCards` مع `boundTo` لأنهما علاقتان مختلفتان في نموذج قواعد المشروع.
- اختبارات الإسقاط أضيفت في `ocgcoreProjection.test.ts` لاختبار المرجع cross-player وتصفير العلاقات القديمة، واختبار session يثبت طلب `COUNTERS/EQUIP_CARD/TARGET_CARD`.
- Harness source-level مع stubs: **4/4 PASS**. TypeScript/TSX parser: **200 ملفًا، 0 أخطاء تحليل**. JS/MJS/CJS: **8/8**. JSON: **13/13**.
- `npm test` لم يبدأ: `tsx: not found`، exit 127. البيئة Node 22.16.0 مقابل Node 24.x المطلوب، ولا توجد `node_modules` أو `duel.json.gz`. لم يشغل WASM/CDB أو Phaser E2E.
- لم يُضف Overlay/Xyz projection: المشروع يفتح `MODE_GOAT` ولا يملك نموذج Overlay، كما أن `overlayCards` يعيد أكوادًا لا روابط مواضع ذات UID مستقر. لم تُضف رسومات Target indicators إلى Phaser؛ `targetedCards` طبقة بيانات فقط.
- `P1-02` يتحسن جزئيًا لكنه يبقى مفتوحًا حتى مطابقة حالة المحرك الحقيقية (LP، كل المناطق، chain، العلاقات الكاملة) عبر مباريات WASM/CDB فعلية. تبقى `P1-01/P1-03/P1-04` و`P2-02/P2-10/P2-12` كما هي.


## 23. تحديث المرحلة 42 — دورة حياة أهداف البطاقات وأهداف السلسلة

- راجعت بروتوكول `ocgcore-wasm@0.1.6` مقابل مصدر OCGCore: `CARD_TARGET` يحمل موضع البطاقة المصدر وموضع الهدف، و`CANCEL_TARGET` يزيل العلاقة الموجهة نفسها. `BECOME_TARGET` يحمل قائمة مواقع البطاقات التي أصبحت أهدافًا للرابط الجاري، بينما `BE_CHAIN_TARGET` في عقد الحزمة الحالية لا يحمل موقع بطاقة أو قائمة أهداف.
- لم تكن `src/ocgcore/duel.ts` تعالج أيًا من هذه الرسائل. أضيفت معالجة `CARD_TARGET/CANCEL_TARGET` لتعديل `Card.targetedCards` كعلاقة دائمة وموجهة source→target، مع إزالة الخاصية عندما تصبح القائمة فارغة ومنع التكرار.
- أضيف `OcgDuel.chainTargets` لتخزين UIDs الأهداف المؤقتة التي يعلنها `BECOME_TARGET`. يتم حل مواقع OCGCore إلى UIDs محلية، مع إزالة التكرارات والمراجع غير القابلة للحل. لا تُكتب هذه القائمة إلى `Card.targetedCards` حتى لا تختلط أهداف الرابط المؤقتة بعلاقات تأثير مستمرة.
- أضيف `UIEvent.chainTargets` كي تتلقى Phaser تغيّر القائمة. تضيف `DuelScene.refreshHighlights()` إبرازًا سماويًا للأهداف دون إزالة بقية حالات الإبراز. تمسح الأهداف المؤقتة عند بداية `CHAINING` التالي وقبل عرض تفعيله، وعند `CHAIN_END` مع إرسال حدث مسح للواجهة. أما `BE_CHAIN_TARGET` فيظل marker بلا تأثير على العلاقات في الإصدار الحالي؛ لا يتم اختلاق هدف من رسالة لا تتضمن بياناته.
- لم تُغيّر مزامنة snapshot في المرحلة 41، ولم يُخلط `targetedCards` مع `boundTo` أو مع تأثيرات Equip. المصدر المرجعي لعلاقات البطاقات الدائمة هو `card::add_card_target/card::cancel_card_target`، بينما القائمة المؤقتة تنشأ من `field::change_target`/`Duel.SetTargetCard`.
- أضيفت ستة اختبارات انحدار إلى `tests/engine/ocgcoreProjection.test.ts`: CARD_TARGET موجّه ومنزوع التكرار؛ CANCEL_TARGET يحذف علاقة واحدة ويمحو القائمة عند فراغها؛ BECOME_TARGET يستبدل القائمة المؤقتة ولا يغير العلاقات الدائمة؛ CHAIN_END يمسحها ويرسل حدث مسح؛ BE_CHAIN_TARGET لا يغيّر العلاقات؛ CHAINING يمسح إبراز الرابط السابق قبل activate.
- Harness معزول حمّل طرق `lookup/pile/update` الفعلية من `src/ocgcore/duel.ts` بعد TypeScript transpile مع mocks: **6/6 PASS**. لا يُعد هذا تشغيلًا رسميًا أو WASM حيًا.
- TypeScript/TSX parser في `src/` و`tests/`: **184 ملفًا، صفر أخطاء تحليل**. JavaScript/MJS/CJS `node --check`: **8/8**. JSON parsing: **13/13**.
- `npm test`: توقف قبل بدء الاختبارات بسبب `tsx: not found` (exit 127). `node_modules` غير موجود وNode المتاح v22.16.0 بينما المشروع يطلب Node 24.x. `ocgcore-wasm` غير مثبت ولذلك لم تُشغّل suite الرسمية أو WASM. كما أن `tsc -p tsconfig.json --noEmit` أعاد 621 سطر تشخيص في كل من الأساس Phase41 والنسخة Phase42 بسبب غياب حزم وأنواع خارجية؛ مقارنة رسائل التشخيص لم تُظهر رسائل جديدة في Phase42، لكن ذلك لا يعوّض typecheck مع الاعتماديات.
- ZIP integrity وSHA-256 والتحقق من تطبيق Patch على نسخة Phase41 نظيفة موثقة بتقرير المرحلة 42. `P1-02` يتحسن جزئيًا لكنه يبقى مفتوحًا حتى اختبارات CDB/WASM/Phaser E2E فعلية، وبقية P1-01/P1-03/P1-04 وP2-02/P2-10/P2-12 لم تُغلق.

## 24. تحديث المرحلة 43 — تنظيف علاقات Target وEquip بعد انتقالات البطاقات

- راجعت سلوك OCGCore في `operations.cpp` و`card.h/card.cpp`: انتقال البطاقة إلى موقع مختلف ينفذ `clear_card_target()`؛ قلب البطاقة لوضع مقلوب ينظف أهدافها؛ وتغيير التحكم مع بقاء الموقع (مثل MZONE→MZONE) ليس انتقال موقع، لذلك لا ينبغي إسقاط العلاقات لمجرد تغير المتحكم.
- اكتُشف أن `M.MOVE` في `src/ocgcore/duel.ts` كان يحذف `card.equipTo` بلا شرط، لكنه لا ينظف بصورة متناظرة مراجع Target وEquip الواردة من البطاقات الأخرى التي تشير إلى البطاقة المنقولة. كما لم يطابق `POS_CHANGE` إلى الوضع المقلوب تنظيف علاقات المحرك.
- أضيف `clearTargetRelations(card)` لمسح أهداف البطاقة الصادرة وحذف UID البطاقة من قوائم أهداف البطاقات الأخرى. وأضيف `clearEquipRelations(card)` لفصل `equipTo` الخاص بالبطاقة وأي بطاقات Equip أخرى تشير إليها.
- رُبط التنظيف في `M.MOVE` فقط عند اختلاف location؛ لذا يحافظ تغير التحكم داخل MZONE على علاقات Target وEquip. وربط تنظيف العلاقات في `POS_CHANGE` عندما تصبح البطاقة مقلوبة. دورة `chainTargets` المؤقتة بقيت مستقلة وتستمر وفق قواعد المرحلة 42.
- أضيفت اختبارات: نقل بطاقة من MZONE إلى GRAVE يزيل incoming/outgoing Target وEquip المعلق بها؛ تغير التحكم MZONE→MZONE يحافظ على Target وEquip؛ انتقال بطاقة Equip من SZONE إلى GRAVE يمسح مرجعها الخاص؛ وقلب البطاقة إلى وضع مقلوب يزيل Target/Equip في الاتجاهين.
- مجموعة `ocgcoreProjection.test.ts` عبر harness مع TypeScript transpile وstubs: **17/17 PASS**. الاختبارات تستدعي الدوال المصدرية الفعلية، لكنها لا تشغل WASM/Lua/CDB حقيقية.
- TypeScript/TSX parser: **184 ملفًا، صفر أخطاء تحليل**؛ JS/MJS/CJS `node --check`: **8/8**؛ JSON parsing: **13/13**.
- `npm test` لم يبدأ: `tsx: not found`، exit 127. Node المتاح `v22.16.0` مقابل Node 24.x المطلوب، ولا توجد `node_modules` أو `assets/ocgcore/duel.json.gz`.
- `tsc -p tsconfig.json --pretty false --noEmit` فشل على الأساس Phase42 والنسخة Phase43 بسبب أنواع/حزم خارجية غائبة: 621 سطرًا في كلا الطرفين، و583 تشخيصًا مطبّعًا في كل طرف؛ لم يُضف التعديل تشخيصات جديدة. لا يُعد هذا typecheck ناجحًا.
- **حالة الإغلاق:** خلل تنظيف علاقات Target/Equip مغلق على مستوى المصدر واختبارات mocks فقط. يبقى P1-02 مفتوحًا جزئيًا لحين اختبار انتقالات حقيقية في OCGCore/WASM وProject Ignis CDB وPhaser E2E. تبقى P1-01/P1-03/P1-04 وP2-02/P2-10/P2-12 وبقية P2/P3 مفتوحة كما في السجل.

## 25. تحديث المرحلة 44 — ترتيب MOVE/POS_CHANGE وتوحيد تعريف البطاقة عند DRAW

- راجعت ترتيب التنفيذ في `OcgDuel.run()`: تتم معالجة رسائل OCGCore تباعًا مع `await update(message)`، ثم تنفّذ `sync()` و`refresh()` بعد استنفاد دفعة الرسائل. هذا يجعل التغييرات الموضعية من MOVE/POS_CHANGE فورية للرسائل اللاحقة، ثم يعيد snapshot ضبط نموذج اللوحة قبل عرض الحالة النهائية.
- وجدت أن `M.DRAW` كان مسار تغيير هوية يتجاوز `setDefinition()`: كان يعين `card.def` مباشرة، تاركًا `Card.token` محتملًا بقيمة قديمة. أُصلح المسار لاستخدام `setDefinition()` بعد نقل البطاقة إلى اليد، مع تعيين `ctrl` إلى اللاعب الذي سحبها، والحفاظ على `owner`، وعدم كشف رمز بطاقة الخصم بسبب وجوده في الرسالة.
- أضيف فرع صريح لـ`M.UPDATE_DATA` و`M.UPDATE_CARD`. في `ocgcore-wasm@0.1.6` توثّق واجهة JSR النوعين `Not used`، ولا يعرض أي منهما سوى `type` دون payload. لذلك لا تُستنتج منهما حقول بطاقة، وتعتمد إعادة القراءة على `sync()` بعد انتهاء دفعة الرسائل. يجب مراجعة هذا الافتراض عند ترقية إصدار الحزمة.
- أضيفت أربعة اختبارات جديدة: DRAW يعيد تطابق CardDef/Token؛ إخفاء سحب الخصم؛ MOVE يتبعه POS_CHANGE على UID نفسه وفي الترتيب الصحيح؛ وUPDATE_DATA/UPDATE_CARD كعلامتين بلا payload يعقبهما snapshot يحدّث الهوية.
- ملف `tests/engine/ocgcoreProjection.test.ts` عبر Node test runner مع TypeScript transpile وstubs: **21/21 PASS**؛ يتضمن العدد كامل اختبارات الإسقاط الموجودة في الملف. لا يشغل WASM أو CDB حقيقية.
- TypeScript/TSX parser: **184 ملفًا، صفر أخطاء تحليل**؛ JS/MJS/CJS `node --check`: **8/8**؛ JSON: **13/13**.
- `npm test` توقف قبل التشغيل: `tsx: not found` (exit 127). البيئة Node `v22.16.0` مقابل `24.x` المطلوب، بلا `node_modules` أو `assets/ocgcore/duel.json.gz`.
- `tsc -p tsconfig.json --pretty false --noEmit` فشل بسبب dependencies/types الخارجية غير المثبتة: 621 سطر تشخيص في Phase43 و621 في Phase44. بعد تطبيع فروقات موضع السطر، التشخيصات متطابقة تمامًا؛ لا تشخيص جديد أو محذوف. هذا ليس نجاحًا للفحص الدلالي.
- عيب DRAW في مزامنة `Card.token` مغلق على مستوى المصدر واختبارات المحاكاة. تبقى P1-01/P1-02/P1-03/P1-04 وP2-02/P2-10/P2-12 كما هي؛ لم تُجرَ اختبارات WASM/Lua/CDB أو Browser/Android/WebRTC حقيقية.

## Phase 45 — Sync occupied facedown slot with hidden code

- **Confirmed source bug:** `sync()` previously treated `row.code === 0` as an empty open MZONE/SZONE slot and removed the existing Card object/UID. A query row may represent an occupied facedown card whose code is hidden. The condition now distinguishes missing row from present row with zero code.
- **Fix:** preserve the card object and UID for present zero-code rows; project the hidden definition while keeping the slot occupied. Empty open slots still remove stale cards when no row is present.
- **Regression evidence:** source projection harness 22/22 PASS; syntax parsing 184 TS/TSX files, JS 8/8, JSON 13/13; clean Phase44 patch/tree comparison and archive checks PASS.
- **Limits:** the synthetic row fixture proves projection behavior but not actual WASM query behavior. Full npm tests unavailable (`tsx` absent); WASM/CDB and Node24 environment unavailable. SWAP/RELOAD_FIELD/SHUFFLE_SET_CARD protocol semantics remain unverified and no handlers were invented.
- **P1-02:** remains partially open pending real WASM field snapshots and full state comparison.

## 26. تحديث المرحلة 46 — مزامنة UID بعد خلط اليد وExtra Deck

- راجعت `OcgDuel.run()` و`update()` و`sync()` مع ترتيب رسائل المحرك: تُطبّق رسائل MOVE بالتسلسل، ثم يُسقط `sync()` snapshot النهائي. لذلك لم أُعد بناء Hand/Graveyard/Banished من الفهرس عشوائيًا؛ أضفت تغطية لدفعة MOVE متتابعة تثبت بقاء UID البطاقة نفسها عبر انتقالات متعددة قبل المزامنة.
- أثبتت مراجعة عقد الرسائل أن `SHUFFLE_HAND` و`SHUFFLE_EXTRA` يحملان قائمة أكواد البطاقات `cards:number[]` مع اللاعب، وأن قيم الأكواد قد تحمل علامة في أعلى بت للبطاقات المكشوفة. تمت إضافة المعالجة الصريحة للرسالتين، وتطبيع هذا البت قبل مطابقة Passcode. مرجع تعداد الرسائل: `MSG_SHUFFLE_HAND=33` و`MSG_SHUFFLE_EXTRA=39` في مصدر YGOPro، ووصف واجهة `ocgcore-wasm` للرسالتين وقائمة `cards`؛ انظر التقرير وروابط المراجع فيه.
- أضيف `WeakMap<Card, number>` خاص بالهوية المرئية الحالية، يُملأ عند إنشاء البطاقة أو إسقاط تعريف مرئي ويُفرغ عند إخفاء الهوية. تبقى البيانات خارج `Card` المعروض ولا تضيف حقلًا عامًا إلى حالة الواجهة.
- قبل `sync()` تعيد معالجة shuffle ترتيب كائنات البطاقة الحالية حسب Passcode المرئي، مع مطابقة نسخ البطاقة المتطابقة بترتيب ثابت. الخانات ذات الكود صفر أو غير المطابق لا يُخترع لها تعريف؛ تُملأ المتبقيات المجهولة بترتيبها السابق، وإذا لم توجد أي أكواد مرئية لا يُغيّر ترتيب UIDs إطلاقًا.
- الاختبارات المضافة: انتقالات MOVE متعددة عبر Hand/Graveyard/Banished؛ إعادة ترتيب اليد؛ وجود أكواد مخفية وسط الأكواد المرئية؛ إعادة ترتيب Extra مع علامة البت الأعلى؛ نسخ متعددة من Passcode واحد؛ وعدم إعادة ترتيب اليد عندما تكون جميع الأكواد مخفية. ملف `ocgcoreProjection.test.ts` عبر Node test runner بعد TypeScript transpile مع stubs: **28/28 PASS**. الاختبارات تستدعي طرق المصدر الفعلية لكنها لا تشغل WASM/Lua/CDB الحقيقية.
- فحوص المصدر: TypeScript/TSX parser **199 ملفًا، 0 أخطاء تحليل**؛ JavaScript/MJS/CJS `node --check` **8/8**؛ JSON **12/12**. هذه فحوص تحليل/صياغة، وليست فحص TypeScript دلاليًا أو بناء Vite.
- `npm test` لم يبدأ لأن `tsx` غير مثبت (`tsx: not found`, exit 127). Node المتاح `v22.16.0` مقابل `24.x` المطلوب؛ `node_modules` و`assets/ocgcore/duel.json.gz` غير موجودين. لذلك لا توجد نتيجة npm suite أو تكامل WASM/CDB أو Browser/Phaser E2E في هذه المرحلة.
- **حالة الإغلاق:** معالجة shuffle وتثبيت UID للبطاقات ذات Passcode المرئي مغلقة مصدريًا وباختبارات harness. لا يمكن ضمان هوية فيزيائية مستقرة لبطاقة مخفية إذا لم يرسل المحرك كودًا يكشفها؛ تُترك تلك الخانات دون تخمين عمدًا. يبقى `P1-01/P1-02` مفتوحين جزئيًا حتى تشغيل حقيقي على `ocgcore-wasm@0.1.6` والملفات المولدة ومباريات فعلية. رسائل `SWAP_GRAVE_DECK` و`SHUFFLE_SET_CARD` و`REVERSE_DECK` و`DECK_TOP` و`RELOAD_FIELD` و`SWAP` لم تُعدّل في هذه المرحلة، وتحتاج تدقيقًا مستقلًا لعقدها قبل أي handler.

## 27. تحديث المرحلة 47 — مصالحة تبديل المناطق ورسائل خلط البطاقات الحقلية

- اعتمدت على عقد `ocgcore-wasm@0.1.6` في `package.json`، لا على افتراض أن رسائل البروتوكول المتشابهة بين إصدارات OCGCore متطابقة. تمت مراجعة أنواع `OcgMessageShuffleSetCard` و`OcgMessageSwap` و`OcgMessageSwapGraveDeck` و`OcgMessageReverseDeck` و`OcgMessageDeckTop` و`OcgMessageReloadField` في توثيق JSR.
- `SHUFFLE_SET_CARD`: أضيفت مصالحة من snapshot المحرك في MZONE/SZONE بدل الاعتماد على from/to غير الموثوقين وحدهما. تُحفظ UIDs للبطاقات ذات Passcode مرئي متطابق، وتُبطل UIDs المخفية/غير القابلة للتمييز بدل تخمين الترتيب؛ كما ثبتت معالجة SZONE[5] بوصفها Field Zone.
- `SWAP`: أضيف تطبيق للتبديل بين موضعي البطاقتين عند مطابقة أكوادهما مع كائنات المصدر، مع دعم حالة يكون التغيير فيها قد عُكس بالفعل قبل وصول الرسالة. تُحدّث `zone/ctrl/slot/faceUp/pos` دون تعديل `owner`، وتحافظ الاختبارات على counters وTarget/Equip عند استمرارها في snapshot. في الحالات المخفية أو المبهمة تُبطل UID للموضعين وتعيد بناءهما من المحرك.
- `SWAP_GRAVE_DECK`: تُبطل UIDs لبطاقات Deck وGraveyard وتُعاد المقبرة من snapshot؛ وتُبطل UIDs لـExtra Deck عندما تشير `returned_to_extra` إلى وجود بطاقة عائدة إليه. مصدر Core release v6 يذكر أن الرسالة تحمل bit flags لهذا الغرض؛ لا يُفترض أن `deck_size` وحده يمثل كل حالة Deck بعد snapshot.
- `REVERSE_DECK`: لا تُعكس مصفوفة Deck المحلية لأن عناصرها placeholders غير مرتبطة بهويات المحرك؛ الاستعلامات الاختيارية من Deck تُنشئ بطاقات عرض من Passcodes الموجودة في Prompt، ونتيجة السحب الحقيقية تأتي في `DRAW`. `DECK_TOP` يحمل هوية/وضع أعلى Deck لكن المشهد الحالي لا يعرض الوجه المكشوف؛ سجلت ذلك كبند P2-13 بدل ادعاء اكتمال سلوك العرض.
- `RELOAD_FIELD`: في العقد الحالي مجرد marker يحمل النوع فقط؛ `run()` ينفّذ `sync()` و`refresh()` بعد كل دفعة رسائل، وبالتالي يكون snapshot التالي هو مسار إعادة التحميل.
- أضيفت 10 حالات تقريبًا في ملف إسقاط OCGCore (الاختبارات الإجمالية **38/38 PASS**): MZONE/SZONE/Field Zone، hidden UID invalidation، swap بين المتحكمين وحالة already-projected وحالة ambiguous hidden، owner/counters/Target/Equip، SWAP_GRAVE_DECK مع/بدون flags، Deck-only placeholders، وRELOAD_FIELD. استخدم Node test runner مع TypeScript transpile وstubs؛ لا يثبت تشغيل WASM/Lua/CDB الحقيقي.
- TypeScript/TSX syntax parser: **199 ملفًا، 0 أخطاء تحليل**؛ JavaScript: **8/8**؛ JSON: **13/13**. `npm test` لم يبدأ بسبب `tsx: not found` (exit 127)، `node_modules` و`assets/ocgcore/duel.json.gz` غير موجودين، وNode الفعلي v22.16.0 بينما المطلوب 24.x. محاولة semantic `tsc` تجاوزت حد 120 ثانية ولا تُسجل نجاحًا.
- **حالة الإغلاق:** رسائل التبديل/الخلط والـsnapshot مغلقة مرحليًا على مستوى المصدر وharness فقط. P1-01 وP1-02 باقيان جزئيًا حتى اختبار OCGCore/WASM/Lua/CDB الحقيقية ومباريات فعلية. P1-03/P1-04 وP2-02/P2-10/P2-12 تبقى مفتوحة. أضيف P2-13 بشأن عرض `DECK_TOP` المكشوف.


## 28. تحديث تدقيق Mixed Triggers في Standby Phase — CI #355 (2026-11-25)

- **الحالة:** أُغلق Regression الخاص بـMarie the Fallen One الإجباري وSinister Serpent الاختياري في Standby Phase. لا يوجد عيب مثبت في Core أو Adapter ضمن هذا السيناريو؛ الخلل كان في افتراض الاختبار أن التأثيرين يجب أن يكونا رابطين في سلسلة واحدة.
- **مصدر Core المثبّت:** `edo9300/ygopro-core` عند Gitlink `baa3881d0bae48e9994f915f5c931be53c1ba8ef`. في مسار `PhaseEvent` يجمع Core مرشحي Trigger الإجباري والاختياري، ويجعل Prompt إجباريًا إذا وُجد Mandatory/Continuous Trigger. بعد اختيار مرشح واحد ينقله إلى `new_chains` ويمسح قائمة الاختيارات، ثم يضيف الرابط ويحل السلسلة ويعيد فحص تأثيرات المرحلة. هذا يختلف عن `PointEvent` الذي يدير مجموعات SEGOC الإلزامية والاختيارية ويجمع الروابط قبل الحل.
- **دلالة `forced`:** في `playerop.cpp::SelectChain` يمنع Core اختيار `-1`/Pass عندما يكون Prompt إجباريًا، لكنه يقبل أي index صالح من المرشحين. ترتيب Prompt الحي في هذا السيناريو كان Marie أولاً ثم Sinister Serpent، فاختار Adapter المرشح الإجباري ذي index 0.
- **التتابع المثبت Runtime:** حُلّت Marie أولاً كسلسلة من رابط واحد؛ ثم، دون رسالة `NEW_PHASE` بينهما، ظهر تأكيد التفعيل الاختياري الوحيد لـSinister Serpent عبر `SELECT_EFFECTYN` وأُجيب عنه بـYes، ثم حُلّ Serpent في سلسلة مستقلة من رابط واحد. بقيت Marie في GY، وعاد Serpent إلى اليد، واستعاد اللاعب 200 LP.
- **تعديل Regression:** في `tests/integration/ocgcore-runtime-gaps.test.ts` استُبدل التوقع غير الصحيح `[Marie, Serpent]` داخل سلسلة واحدة بتأكيد ترتيب المرشحين، واختيار Marie الإجباري، وانتهاء سلسلتها قبل Serpent، واستمرار نفس Standby Phase، ومسار `SELECT_EFFECTYN` والنتائج النهائية. اختبارات SEGOC الحقيقية لمسار `PointEvent` بقيت دون تغيير.
- **نطاق التغيير:** Test-only؛ لم يتغير `src/ocgcore/duel.ts` أو Adapter/Core أو `main`. مصفوفة الرسائل لم تحتج Handler جديدًا.
- **CI #355:** [Run 45511191701 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45511191701)، Commit `e8697336f7a3bea81db09bb8feb8173f56d5eb2c`: Unit **837/837**، OCGCore/Integration **104/104**، Fuzz ناجح، CPU benchmark ناجح، Production build ناجح، وتقارير Card/Script/Image/Arabic وتوليد OCG Message Matrix نجحت.
- **حالة الدمج:** PR #2 ما زال Draft ومفتوحًا وغير مدمج. هذه النتيجة تخص فرع التدقيق ولا تُنقل إلى `main`.



## 29. Fusion material conservation — Chimeratech Overdragon / Power Bond — CI #358 (2026-11-25)

- **الحالة:** أُثبت خلل CPU حقيقي في قرار التوقف عن اختيار مواد Fusion بعد أن أصبحت المجموعة قانونية. لم يكن الخلل في دالة الجدوى `shouldAddOverdragonMaterial` نفسها؛ بل في fallback الذي كان يسمح للاختيار العام ذي الضوضاء بإزالة مادة سبق اختيارها بدل تأكيد المجموعة.
- **Regression قبل الإصلاح — CI #357:** أضيف اختبار Runtime حيّ لسيناريوهين. فشل أول سيناريو قبل التعديل: عند وجود أربع وحوش مقابلة، وبعد تحديد أربع مواد، عرض Core مادة خامسة قانونية مع `can_finish=true`. قرار CPU المسجّل كان `SELECT_UNSELECT_CARD index=2` بدل `index=null`. حسب ترتيب `choices.ts`، المرشح الأول هو Choose والمواقع التالية Remove؛ لذلك كان CPU يزيل بطاقة محددة بالفعل بدل تأكيد المجموعة. نتائج #357: Unit 837/837، Integration 104/105، وفشل الاختبار الجديد تحديدًا.
- **السبب:** `cpuOverdragonMaterialResponse` كان يعيد `undefined` عندما لا تكون المادة الخامسة مفيدة/آمنة. يعود التحكم عندها إلى `cpuChoice` العام، الذي يستخدم `chooseScoredCpuChoice` وضوضاء مستوى CPU. فرق الدرجة بين Confirm وRemove لم يكن ضمانًا حتميًا؛ ولذلك أمكن اختيار Remove.
- **الإصلاح:** عند Prompt من نوع `SELECT_UNSELECT_CARD` قابل للإنهاء ضمن Power Bond + Overdragon، يحسب المسار القرار مرة واحدة: إذا أضاف المرشح القانوني هجومًا إضافيًا وبقيت LP فوق أرضية الأمان، يختار `index=0`؛ وإلا يرسل `index=null` صراحةً لتأكيد المواد الحالية. لا يمر قرار الحفظ إلى الاختيار العام المزعج بالضوضاء. لم يتغير Core أو Adapter العام أو `cpuPolicy.ts`.
- **تغطية Runtime بعد الإصلاح:** اختبار `Zane's CPU confirms four Overdragon materials when a fifth cannot justify Power Bond's cost` يغطي:
  1. أربع وحوش مقابلة، حيث لا تضيف المادة الخامسة هجومًا على وحش خامس.
  2. خمس وحوش مقابلة مع 5000 LP؛ اختيار خمس مواد يسبب 4000 ضرر End Phase ويترك 1000 LP بالضبط، وهو ليس أعلى من أرضية الأمان 1000.
  وفي الحالتين يلتقط الاختبار استجابة التأكيد `index=null`، ويثبت استدعاء Overdragon بأربع مواد. الاختبار السابق `Zane's CPU takes the fifth Overdragon material when it unlocks an extra attack` ما زال يثبت اختيار المادة الخامسة عندما تكون مفيدة وآمنة.
- **تطابق نصوص البطاقات المثبّتة:** [Overdragon script](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c64599569.lua) يحدد 800 ATK لكل مادة و`EFFECT_EXTRA_ATTACK_MONSTER = material_count - 1`. [Power Bond script](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c37630732.lua) يضيف ATK الأساسي نفسه ويسبب End Phase damage مساويًا له؛ لذا اختبار حد 1000 LP مطابق للحساب الفعلي.
- **CI #358:** [Run 45512442471 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45512442471)، Commit `f327e24354fa3afdae08cf343f56e07054f4a80c`: Unit **837/837**، OCGCore/Integration **105/105**، Fuzz ناجح، CPU benchmark ناجح، Production build ناجح، Card/Script/Image/Arabic manifest ناجح، OCG Message/Prompt Matrix ناجحة، ورفع Artifact ناجح. Artifact ID: `14976077757`، الحجم 282,005 bytes. Deploy Preview ناجح.
- **نطاق التغيير:** `src/ocgcore/duel.ts` فقط لمسار قرار Overdragon (6 إضافات / 5 حذف)، و`tests/integration/ocgcore.test.ts` (116 إضافة). لا تغييرات في Core أو Protocol أو `main`.
- **حالة الدمج:** PR #2 مفتوح Draft وغير مدمج. HEAD الحالي `f327e24354fa3afdae08cf343f56e07054f4a80c`، ولا تغيير في `main`.



## Volcanic Shell resource decision — CI #364 follow-up (2026-11-25)

- CI #364 reached 105/106 integration tests; the Shell regression was blocked before its assertions by the test driver's reveal-only `select` prompt emitted for `CONFIRM_CARDS` (`min=0`, `max=0`). This is not evidence of a CPU policy defect.
- The test driver now acknowledges this prompt with an empty selection, matching the zero-selection contract. The change is test-only; no production CPU policy, Core, or Adapter behavior is changed.
- Re-run CI on this commit to verify that the scenario reaches the Shell decision and checks LP, hand count, and activation count at both 1500 and 2000 LP. Do not close the audit until those assertions and all gates pass.


## Volcanic Shell LP-cost policy — CI #365 (2026-11-25)

- CI #365 reached the live Shell assertions: at 1500 LP, Axel activated Volcanic Shell, paid 500 LP, and ended at 1000 LP; at 2000 LP, the safe activation paid 500 and ended at 1500 LP. Integration result: 105/106; the Shell regression failed.
- This confirms a CPU decision-policy defect rather than a test-driver issue. The idle-choice ranker assigned ordinary positive activation value without accounting for explicit LP costs.
- Added a conservative LP-cost guard for optional activation choices: if an explicit `pay N LP` cost would leave the CPU at or below the existing 1000 LP safety floor, the activation is deprioritized. Added unit coverage for 1500/500 and 2000/500; the live integration regression remains the end-to-end check.
- No Core, Adapter, or `main` changes. Do not close the Shell audit until the new CI run passes the Shell assertions and all quality gates.


## 30. Volcanic Shell — إغلاق Regression وتحقق CI الكامل #369 (2026-11-25)

**الحالة: مغلق على مستوى قرار CPU وسائق الاختبار في هذا السيناريو.** لا يعني ذلك إغلاق بقية مراجعات CPU أو مصفوفة الرسائل.

- **عقد Prompt الفعلي:** يمرّر OcgDuel.update رسالة CONFIRM_CARDS إلى سائق الواجهة كـPrompt من نوع select مع reveal=true وmin=0 وmax=0. لا توجد بطاقات قابلة للاختيار؛ وتُستخدم نتيجة ask كإقرار UI فقط ولا تُحوّل إلى OCGCore response. لذلك يرد اختبار Axel بـ[] لهذا الشكل المحدد وحده، ولا يخمّن صيغة ردّ OCGCore. سجل CI #364 يحتوي Prompt الحقيقي الذي كان السائق القديم يرفضه.
- **مصدر Script البطاقة:** إعداد الاختبار يثبّت Project Ignis CardScripts عند [9a5738639924bbbf3b86c4599f3f7e70ea8711a6](https://github.com/ProjectIgnis/CardScripts/tree/9a5738639924bbbf3b86c4599f3f7e70ea8711a6). سكربت [Volcanic Shell / c33365932.lua](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c33365932.lua) يفرض وجود البطاقة في GY، ويدفع 500 LP، ثم يبحث عن نسخة في Deck ويرسلها إلى اليد. لا يتطلب هذا التأثير Prompt اختيار بطاقة.
- **Regression سبق تغيير السياسة:** كانت حالة الاختبار الحية موجودة قبل تغيير حارس CPU. بعد إصلاح استجابة السائق، وصل CI #365 إلى السيناريو وفشل: عند 1500 LP فعّل CPU التأثير ودفع 500 فهبط إلى 1000 LP؛ وعند 2000 LP دفع 500 وبقي عند 1500 LP. نتيجة التكامل حينها 105/106. هذا دليل مباشر على خلل قرار CPU عند حد الأمان، لا افتراض مستنتج من Unit tests.
- **إصلاح السياسة:** في الالتزام 7c4a99e77e92a4e896835cd1c1294c7279a78ecb أضيف حارس للتفعيلات الاختيارية ذات تكلفة LP: إذا كانت التكلفة ستترك CPU عند أو دون أرضية 1000 LP، تُخفض أولوية التفعيل. أضيفت تغطية Unit للحالتين 1500/500 و2000/500. لم يتغير OCGCore المثبّت أو Adapter العام.
- **تصحيح قياس اليد:** فشل #366/#367 اللاحق كان بسبب اختبار يبحث عن اسم Shell داخل يد CPU المخفية؛ الإسقاط يحجب اسم البطاقة ويحتفظ بعدد عناصر اليد. أظهر Trace #367 أن Core أخرج Shell من Deck (43 إلى 42) وأن كودها ظهر في SELECT_IDLECMD.summons بعد التفعيل. لذلك يقيس Regression النهائي طول يد CPU عند Prompt الذي يلي حل البحث وقبل القرار اللاحق، ويتحقق من ظهور Shell في خيارات الاستدعاء، ومن نقص Deck بطاقة واحدة. لا يشترط بقاء Shell في اليد بعد إكمال CPU دوره.
- **نتيجة السيناريو في CI #369:** عند 1500 LP عُرض خيار التفعيل لكن shellActivations=0؛ بقي LP عند 1500، ولم يحدث بحث، وظل Deck عند 43. عند 2000 LP وقع حدث تفعيل واحد، ودُفع 500 LP فبقي 1500؛ ارتفع عدد اليد من 1 إلى 2 عند Prompt ما بعد البحث، وظهر كود Shell ضمن خيارات الاستدعاء، وانخفض Deck من 43 إلى 42. لا توجد استجابات مرفوضة في السيناريو.
- **CI الكامل:** [#369 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45529114719)، على الالتزام d1f9c1b2739b106117b319a0deabef937f544be0: Unit **838/838**؛ Self-check **60 duels OK**؛ OCGCore/Integration **106/106**؛ Fuzz **100/100** مع **70,369/70,369** استجابة مقبولة، صفر ردود مرفوضة أو Prompts بلا إجابة، و**0** اختلافات UID/Projection؛ CPU benchmark **50/50** زوجًا صالحًا؛ Production build ناجح؛ Card coverage **3,208** بطاقات؛ OCGCore message matrix **94** نوعًا و**17** تتطلب Handler review.
- **Artifact:** [card-coverage-manifest.zip](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45529114719/artifacts/14984091291)، ID 14984091291، الحجم **282,027 bytes**.
- **ما بقي مفتوحًا:** مراجعة 17 نوع رسالة التي تشير إليها Matrix مستمرة، وهي ليست 17 عيبًا مثبتًا. نتائج هذا الفرع لا تُنسب إلى main. PR #2 ما زال Draft ومفتوحًا وغير مدمج.


## 29. تدقيق نطاق Mixed Triggers بعد CI #387 — 2026-11-25

- **مثبت:** CI #387 ناجح على commit الكود `16ce3ef4e1723f88dc2c57d4d756adb60634996b`. هذا يثبت نجاح بوابات الاختبار الحالية، لكنه لا يوسع دلالة fixtures إلى سكربتات إنتاجية.
- **مثبت من المصدر:** اختبارات SEGOC المتزامنة في `tests/integration/ocgcore-runtime-gaps.test.ts` (منها الاختبارات قرب الأسطر 2232 و4032 و4324 و5253) تعيد كتابة `bundle.scripts['c' + code + '.lua']` لبطاقات مثل Sangan وWitch وMystic Tomato وShining Angel وDandylion وUFO Turtle. هي fixtures صريحة لقياس ترتيب المجموعات والردود والسلاسل، وليست تحققًا من النصوص الأصلية لهذه البطاقات.
- **مثبت من المصدر:** اختبار Marie the Fallen One / Sinister Serpent قرب السطر 2079 يستخدم حزمة السكربتات المثبتة دون استبدال سكربت هاتين البطاقتين. لكنه يغطي `PhaseEvent`: Core يعرض المرشحين معًا ثم يحل Marie الإجباري في سلسلة من رابط واحد، ويعيد فحص المرحلة ثم يحل Sinister Serpent الاختياري في سلسلة منفصلة من رابط واحد. هذا لا يثبت اجتماع Mandatory وOptional من الطرفين في نافذة SEGOC واحدة من `PointEvent`.
- **غير متحقق منه:** سيناريو واحد بسكربتات البطاقات الأصلية المثبتة، يجمع Trigger إجباريًا واختياريًا من المتحكمين في نافذة `PointEvent` واحدة، مع تتبع المرشحين والروابط ونتيجة الحل. لا يُستنتج من ذلك وجود خلل.
- **القرار:** لا تعديل Core/Adapter/CPU ولا إضافة Regression مكرر اعتمادًا على fixtures الحالية. عند توفر سيناريو إنتاجي مناسب، اختبره من الحزمة المثبتة دون استبدال السكربتات؛ وإلا سجّل حدود التغطية وانتقل إلى فجوة أخرى مثبتة.


## 31. تثبيت نتائج التدقيق الإضافية — CI #389 (2026-11-25)

### انتقالات الهوية والعلاقات المثبتة

- **CI #294** — [Run 45445356195](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45445356195): بطاقة مستهدفة تخرج من MZONE إلى REMOVED face-down ثم تعود إلى MZONE قبل حل رابط Book الأقدم. يثبت Core snapshot أن البطاقة المنفية مملوكة للاعب، وأن الإسقاط الوسيط لا يكشف Passcode، وأن UID نفسه يستمر خلال MOVE وأن علاقة Book القديمة لا تطبق على البطاقة العائدة. استُبدلت سكربتات Book وCompulsory بـLua fixtures مخصصة؛ لذلك الدليل يخص Core/Adapter/Projection لهذه الانتقالات لا نصوص البطاقتين الأصلية.
- **CI #305** — [Run 45457275384](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45457275384): Black Pendant يربط Battle Ox، ثم Enemy Controller ينقل السيطرة في سلسلة بينما MST الأقدم يستهدف Equip. سكربت Enemy Controller أصلي ومثبت ويُتحقق من وجود Duel.GetControl؛ Black Pendant script fixture يحافظ على aux.AddEquipProcedure وEquip relation لكنه يستبعد Trigger ضرر المغادرة. يثبت UID وعلاقة Equip خلال MZONE→MZONE، ثم إزالة العلاقة عند SZONE→GY مع بقاء السيطرة الجديدة.
- لا تعِد فتح هذه الانتقالات بوصفها مهاماً مستقبلية. كما لا تخلطها مع CI #288 الذي يغطي MZONE→HAND→MZONE؛ هذه انتقالات مختلفة.

### المرحلة 66 — Lava Golem

- [CI #384](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45628352839) على Commit 1ceb1eff3b32fad4b03fd2e9f846df75f190ac81 نجح: Unit 838/838، Self-check 60/60، Integration 108/108، Fuzz 100/100، Benchmark 100/100، Production build وManifest وMatrix وArtifact upload.
- Regression الأصلي يثبت أن Core يعرض Lava Golem في Raw SELECT_IDLECMD. Marik CPU يحفظه أمام Kuriboh ×2، ويستخدمه أمام Blue-Eyes ×2، مع تتبع رد اختيار المواد في SELECT_UNSELECT_CARD واختيار وحشَي Blue-Eyes بالضبط. الاختبار يؤكد وجود السكربت المثبت في bundle ولا يستبدله.
- السياسة الإنتاجية في src/ocgcore/duel.ts تحسب مجموع أعلى ATK لوحشين لدى الخصم؛ تمنح Lava Golem درجة 30 إذا كان لدى الخصم وحشان على الأقل وكان المجموع **6000 أو أكثر**، وإلا تخفض القرار إلى -1000. لا تعديل Core/Adapter/Parser أو CardScripts.
- هذا heuristic ضيق ومثبت فقط في السيناريوهين المذكورين؛ لا يثبت حساباً عاماً للقيمة أو علاجاً لكل بطاقات Tribute/الاستدعاء إلى ملعب الخصم. التفاصيل والقيود في docs/AUDIT_PHASE66_AR.md.
- CI #389 أعاد هذا Regression ومرّ ضمن Integration 108/108.

### تحسينات ذاكرة صور البطاقات

- التحسينات منفذة مصدرياً في src/ui/cardTextureCache.ts وsrc/ui/cardLoader.ts: lazy load للصور الظاهرة، تحديد التوازي، وPinned LRU للصور غير المثبتة. على سياسة deviceMemory≤2: طلبان متوازيان وميزانية 12 MiB للصور غير المثبتة. الـpinned visible textures قد تتجاوز الميزانية مؤقتاً.
- tests/engine/cardTextureCache.test.ts يختبر سياسة الجهاز وLRU/pinning؛ لا يُعامل ذلك كقياس Android. لا توجد نتائج فعلية لـPSS/RSS/JS heap/FPS/حرارة على هاتف 2 GB؛ وfallback عند غياب deviceMemory يعتمد على عدد الأنوية وقد يختار Medium على جهاز كثير الأنوية.
- خطة الاختبار محفوظة في docs/ANDROID_PERFORMANCE_PLAN_AR.md؛ APK وOffline package ما زالا مؤجلين.

### Mixed Triggers — المرشح الأصلي الجديد

- سكربت Sangan الأصلي المثبت يستخدم EFFECT_TYPE_TRIGGER_F مع EVENT_TO_GRAVE، وWitch of the Black Forest كذلك؛ سكربت Peten the Dark Clown يستخدم EFFECT_TYPE_TRIGGER_O مع EVENT_TO_GRAVE وكلفة Cost.SelfBanish. لذلك Dark Hole الذي يرسلها إلى GY معاً يتيح مرشحاً حقيقياً لاجتماع Mandatory/Optional من كلا المتحكمين في PointEvent.
- أُضيف Regression في tests/integration/ocgcore-runtime-gaps.test.ts ببطاقات وسكربتات أصلية دون replacement. حالته غير متحقق منها حتى CI الناتج عن هذا التحديث؛ لا يُعلن إغلاق Mixed Triggers قبل مراجعة سجلاته ونجاح جميع بوابات CI.
- **CI #390 — Run 45655006425:** Unit 838/838 وSelf-check 60/60 نجحا؛ Integration 108/109، والفشل TypeError في آخر assertions لأن صفوف `session.cards(MZONE)` تحتوي null placeholders. جميع assertions السابقة في الاختبار، بما فيها ترتيب المجموعات الأربع وروابط السلسلة التسعة، مرت قبل موضع الخطأ. هذا خطأ Driver مثبت، وليس Bug Core مثبتاً. تم إصلاح null guard وإعادة تشغيل CI مطلوبة.

## 32. Mixed Mandatory/Optional Triggers بسكربتات البطاقات الأصلية — CI #391 / المرحلة 67

**الحالة: مثبت ومختبر في سيناريو `PointEvent` حي باستخدام السكربتات الأصلية المثبتة.**

- استخدم Regression في `tests/integration/ocgcore-runtime-gaps.test.ts` بطاقات Dark Hole وSangan وWitch of the Black Forest وPeten the Dark Clown من حزمة Project Ignis المثبتة عند revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`؛ لم تُستبدل Lua scripts لأي من هذه البطاقات.
- السكربتان الأصليان لـSangan وWitch يحتويان `EFFECT_TYPE_TRIGGER_F` مع `EVENT_TO_GRAVE`؛ سكربت Peten الأصلي يحتوي `EFFECT_TYPE_TRIGGER_O` مع `EVENT_TO_GRAVE` وكلفة `Cost.SelfBanish`. Dark Hole يرسل وحوش الطرفين إلى GY في حدث واحد.
- يبدأ P0 دوره وبيده Dark Hole؛ على كل ملعب Sangan وWitch وPeten×2. Deck كل طرف يتضمن Peten×2 وKuriboh×2 مع بطاقات filler. الاختبار يقرأ Raw Prompts والردود ورسائل CHAINING/CHAINED/CHAIN_SOLVED.
- ترتيب Trigger links المثبت: P0 Mandatory (Witch ثم Sangan)، P1 Mandatory (Witch ثم Sangan)، P0 Optional (Peten ثم Peten)، P1 Optional (Peten ثم Peten). `triggering_controller=[0,0,1,1,0,0,1,1]`. Dark Hole هو الرابط الأول منفرداً؛ بعدها 8 Trigger links، وتغلق السلسلتان، وحلول السلسلة بأحجام `[1,8,7,6,5,4,3,2,1]`.
- اختبار النتيجة يؤكد أن نسختَي Peten تعودان إلى MZONE لكل لاعب بعد SelfBanish/حل تأثيراتهما، وأن كل الروابط لديها CHAINED marker موافق.
- [CI #391](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45655515566) نجح بالكامل: Integration **109/109**، Unit 838/838، Self-check 60/60، Fuzz 100/100 و70,486/70,486 response، CPU Benchmark 100/100، build/manifest/matrix/artifact ناجحة.
- CI #390 السابق كان فشل Driver فقط عند عد بطاقات MZONE بسبب null placeholders؛ بعد جعل filter null-safe نجح الاختبار في #391. لا تعديل في Core أو Adapter أو Parser أو قواعد البطاقات أو سياسة CPU.
- **حد الاستنتاج:** يغلق هذا السيناريو المحدد ويثبت أن مجموعات Mandatory/Optional من الطرفين يمكن أن تجتمع ضمن `PointEvent` بالسكربتات الأصلية. لا يثبت جميع البطاقات أو جميع أنواع Trigger timing/conditions؛ تظل التغطية متزايدة حسب حالات أصلية قابلة للاختبار.
- **التحديث بعد CI #399:** أصبح لدينا اختبار Runtime أصلي لـ`DECK_TOP` عبر Convulsion of Nature؛ Core يرسل code/position لكل Deck معكوس، بينما Adapter/UI ما زالا count-only. العمل التالي ليس إعادة تدقيق Writer، بل P1-02b: مراجعة دورة حياة `DECK_TOP` (count، DRAW، تغير أعلى Deck، وانتهاء الكشف) ثم إضافة projection/display عام مضبوط يحافظ على سرية بقية Deck. انظر `docs/AUDIT_PHASE69_AR.md` و`NEXT_STEPS.md`.

## 33. Deck-top projection ودورة حياة الكشف — المرحلة 70 / CI #414

أُغلقت فجوة P1-02b على مستوى Adapter/Projection ومسار العرض في Phaser. لم نعد نتجاهل `DECK_TOP`: أصبح الإعلان يربط هوية البطاقة بموضع placeholder الموجود في Deck، مع إبقاء البطاقات الأخرى مخفية، وتحديث/إبطال هذا الكشف حسب رسائل Core اللاحقة.

لم يتغير OCGCore Core أو Wrapper أو Parser أو CDB أو Lua production scripts أو سياسة CPU. التغييرات البرمجية اقتصرت على:
- `src/ocgcore/duel.ts`: الإسقاط وإدارة دورة حياة هوية Deck-top.
- `src/scenes/DuelScene.ts`: إظهار وجه البطاقة التي أعلن Core كشفها فقط، بما في ذلك العرض للمشاهد.
- `tests/engine/ocgcoreProjection.test.ts`: اختبارات Unit للإزاحة والإبطال وترتيب placeholder.
- `tests/integration/deck-top-lifecycle.test.ts`: اختبارات Core Runtime لدورة الحياة.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: توسيع اختبار Convulsion الأصلي ليقارن الإسقاط بالرسائل.

## 2. عقد الرسالة الذي بُني عليه التنفيذ

من Core المثبّت `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef` وWrapper `ocgcore-wasm@0.1.6`:
- `DECK_TOP` يحمل `player`, `count`, `code`, `position`.
- `count` إزاحة من أعلى Deck، وليست عدد البطاقات في الرزمة. يحدد placeholder عند `deck.length - 1 - count` في ترتيب اللحظة التي تصل فيها الرسالة.
- قد يرسل Core `DECK_TOP` قبل رسائل `MOVE` التي تزيل البطاقات الموجودة فوق البطاقة المعلنة؛ لذلك يحتفظ Adapter بالهوية على placeholder الصحيح أولاً، ثم تعكس رسائل الحركة ترتيب Deck الفعلي.
- `REVERSE_DECK` علامة تبديل لترتيب القائمتين؛ لا تحمل Passcodes. يعكس الإسقاط مصفوفتي placeholders للاعبين ويحافظ على UIDs الموجودة.
- `position=FACEDOWN_DEFENSE` لا يمنع عرض أعلى Deck إذا كان Core قد كشف هويته بسبب Deck reversal. أما `FACEUP_DEFENSE` فيشير إلى كشف البطاقة نفسها بصورة مستقلة عن reversal.

## 3. التنفيذ وسرية المعلومات

- عند `DECK_TOP`، يربط Adapter Passcode بالـplaceholder الموجود عند الإزاحة المحددة، ويحفظ علامات `deckTopPublic` وسبب الظهور ومعلومات الموضع. لا ينشئ Card UID جديداً، ولا يملأ بقية Deck من CDB أو من قائمة Deck الأصلية.
- عند `REVERSE_DECK`، يعكس ترتيب placeholder لكل لاعب، ويمسح الكشف الناتج عن reversal السابق؛ ويحتفظ بكشف بطاقة فردية إذا كان موضعها الفيزيائي face-up بصورة مستقلة.
- عند `DRAW` أو `MOVE`/ `REMOVE_CARDS` التي تخرج البطاقة من Deck، تُمحى هوية Deck-top عنها قبل إعادة إسقاطها في المنطقة الجديدة. عند `SHUFFLE_DECK` تُمحى كل هويات Deck-top القديمة لأن ترتيب البطاقات الفيزيائي لم يعد قابلاً للربط بالترتيب السابق؛ ولا تعود هوية أعلى Deck إلا برسالة Core جديدة.
- في `DuelScene` لا يظهر الوجه إلا للـplaceholder المعلن، إذا كان face-up فعلياً أو أصبح هو أعلى Deck ضمن كشف reversal. جميع placeholders الأخرى تبقى بظهر البطاقة. الإعلان عام؛ لذلك يستطيع المشاهد رؤية الإعلان العام، ولا يستطيع رؤية هوية Deck غير المعلنة.
- لا يوجد استعلام شامل لهويات Deck المخفية، ولا تعميم لهوية Passcode على بطاقة مادية دون رسالة Core.

## 4. اختبارات الإثبات

### Unit — Projection
في `tests/engine/ocgcoreProjection.test.ts`:
1. `count=1` يربط الهوية بالبطاقة الثانية من أعلى Deck لا بالبطاقة العليا الحالية.
2. `count=0` مع position facedown يسجل كشفاً ناتجاً عن reversal؛ وعند `REVERSE_DECK` التالي يعكس ترتيب UIDs ويمسح هذا الكشف.
3. يحتفظ بكشف البطاقة الفردية ذات position face-up خلال reversal.
4. عند `DRAW` للبطاقات الواقعة فوق بطاقة معلنة ذات offset موجب، يتحرك placeholder المعلن إلى أعلى Deck وتبقى هويته عليه، بينما تفقد البطاقة المسحوبة علامة Deck-top.
5. `SHUFFLE_DECK` و`MOVE` خارج Deck يبطلان هوية Deck-top القديمة.

### Integration — Core Runtime
في `tests/integration/deck-top-lifecycle.test.ts`:
- حالة `count=3`: Core يعلن البطاقة الرابعة من أعلى Deck قبل رسائل إزالة الثلاث بطاقات؛ يطابق Passcode البطاقة المتوقعة من ترتيب Deck المثبت، ثم تصبح البطاقة المعلنة أعلى المجموعة بعد حركات Core.
- تفعيل Convulsion of Nature الأصلي يفعّل reversal؛ fixture الاختبار يزيل البطاقة المستمرة نفسها من SZONE لإجبار Core على فحص reversal-off في دورة Adjustment التالية. يثبت الاختبار إبطال الكشف وعدم بقاء هوية قديمة.
- حالة `ReverseInDeck()` منفردة: تكشف البطاقة العليا بوضع face-up دون `REVERSE_DECK`، ثم يسحبها Core ويخلط Deck. يطابق Passcode في `DRAW` البطاقة نفسها، ولا يعاد إعلان هوية البطاقة التي خرجت من Deck.
- الاختبار الأصلي لConvulsion في `ocgcore-runtime-gaps.test.ts` يتأكد الآن أن placeholder الأعلى فقط يحمل Passcode المعلن وأن بقية placeholders تبقى مخفية مع ثبات Deck counts.

**حد مهم:** سيناريو `ReverseInDeck()` استخدم Lua fixture للاختبار لاستدعاء API الحقيقية على Core المثبّت؛ لا ندعي أنه اختبار لسكربت بطاقة إنتاجي أصلي في حالة no-reversal. سيناريو Convulsion وحده يستخدم سكربت البطاقة الأصلي المثبّت.

## 5. بوابات CI #414

[CI #414](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571) اكتمل بنجاح على Commit المصدر أعلاه:
- Unit: **840/840**.
- Self-check: **60/60**.
- OCGCore Integration: **112/112**.
- Fuzz: **100/100** مبارزة؛ **70,486/70,486** رد مقبول، صفر rejected/unanswered، صفر fuzz-guard surrender.
- Snapshot/Fuzz: **70,586** field وchain snapshot checks؛ **7,111** UID MOVE identity checks؛ **2,856,506** projected-card checks؛ صفر UID mismatch، وصفر field-state mismatch، وصفر chain snapshot mismatch.
- Chain active links: Core **6,991** مقابل Projection **6,991**؛ **35** raw-history count differences معروفة بسبب الاحتفاظ بـ`CHAIN_SOLVED` حتى `CHAIN_END` وليست active-link mismatch.
- سُجلت **74** negative LP snapshots لأغراض التشخيص؛ بوابة المقارنة نجحت ولم تنتج mismatch.
- CPU Benchmark: **100/100** مبارزة مكتملة، صفر تعادل. Hard **81 فوزاً/19 خسارة** ومتوسط قرار **0.3256 ms** وp95 **1.119 ms**؛ Normal **19 فوزاً/81 خسارة** ومتوسط قرار **0.2795 ms** وp95 **1.1173 ms**. هذه أرقام Benchmark داخلي وليست مقارنة خارجية أو دليلاً على عمق بحث أوسع.
- Production Build وCard/Script/Image/Arabic Manifest وMessage Matrix وArtifact upload: **نجحت**. Manifest **3,208** بطاقة؛ Matrix **94** نوع رسالة و**17** `review_required` (تصنيف مراجعة، لا يعني 17 Bug). Artifact حجمه **283,595 bytes**.

## 6. ما لم يُثبت

- لم يُجر Browser/Phaser visual E2E أو فحص Screenshot يدوي يثبت هيئة البطاقة المكشوفة فوق مجموعة Deck على أحجام الشاشات المختلفة؛ نجاح Build/Integration لا يساوي فحصاً بصرياً حياً.
- لم تُجر قياسات Android/WebView أو PSS/RSS/FPS.
- لا يثبت الاختبار أن كل البطاقات face-up داخل Deck يمكن إسقاطها من رسالة واحدة؛ العقد الحالي يعرض فقط الهويات التي أعلنها Core صراحةً.
- لا يغير هذا العمل Matrix أو عدد `review_required` ولا يغلق أي فئة رسائل أخرى.



## 34. P1-02c — Browser/Phaser visual E2E لـDECK_TOP — المرحلة 71 / CI #419

- **الحالة:** P1-02c مغلق على فرع التدقيق. [CI #419](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599) نجح بالكامل على Commit `6a8cdd98be933c41c17570c2abc98aab31a3bcdc`.
- يفتح الاختبار التطبيق عبر Vite، ينتقل Title → Setup → Begin Duel، وينتظر Phaser `DuelScene` حقيقية داخل Chromium/Playwright 1.65.1. يضيف Texture محلية deterministic لا تعتمد على CDN، ثم يختبر deck-top marker وظهور الوجه عبر TextureManager/layout.
- النتيجة: **12/12** Browser assertions؛ Canvas **1440×900**؛ `overlayCleared=true`؛ `pageErrors=[]`. Screenshot وJSON في Artifact [15088980640](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599/artifacts/15088980640).
- التغطية: إخفاء Deck identities غير المعلنة، reversal مع إظهار top فقط، count=3 قبل/بعد MOVE، face-up الفردي خارج top، إخفاء الهوية عند دخول اليد، إبطال stale identity بعد shuffle، spectator public visibility، ومنع reveal-all من كشف الهويات غير المعلنة.
- **فصل طبقات الدليل:** الاختبار المتصفحي يزرع Projection markers بعد تشغيل التطبيق ومشهد Phaser؛ لا يدعي أنه يرسل جميع انتقالات Deck-top عبر OCGCore حي في المتصفح. Writers/Payload/ترتيب Core مثبتة باختبارات Integration السابقة، ومنها CI #399/#414.
- مراجعة صورة #418 كشفت أن RPS dialog كان يغطي الملعب رغم مرور Assertions؛ لذلك أضيف في Commit `6a8cdd9` إغلاق prompt وAssertion يمنع حفظ screenshot مع Dialog/Overlay. CI #419 أثبت الصورة النظيفة.
- لا تغيير في OCGCore Core/Wrapper/Parser أو production duel behavior أو CPU policy. أضيف `scripts/test-browser-e2e.mjs` وسكربت npm، وأُدرج Playwright 1.65.1/Chromium كاعتماد CI transient دون تحديث package-lock.
- القيود: Chromium Desktop و1440×900 فقط؛ لا Android/WebView/PSS/RSS/JS heap/FPS/حرارة أو APK؛ P1-02 الأوسع يبقى مفتوحاً لبقية الحقول والانتقالات غير المتعلقة بـDeck-top.
- PR #2 Draft ومفتوح وغير مدمج؛ `main` لم يتغير عن `dea523b07dc69c222358606f8c5887d98094d956`.


## 35. P1-01 — SELECT_DISFIELD مع Ground Collapse الأصلية — المرحلة 72 / CI #423

- **الحالة:** Runtime contract/Adapter response مثبتان لسيناريو محدد باستخدام السكربت الأصلي لـGround Collapse (Passcode `90502999`) من CardScripts المثبت. [CI #423](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) نجح بالكامل على Commit `2604b365a98a21c6546ecc3b0559be9dea82d557`.
- يتتبع الاختبار التسلسل الفعلي: `SELECT_PLACE` لوضع Ground Collapse أولاً، ثم `SELECT_DISFIELD` لاختيار منطقتي MZONE: P0 sequence 1 وP1 sequence 3. Adapter يعيد نوع الاستجابة الصحيح وثلاثيات Core الصحيحة، ثم يصدر Core `FIELD_DISABLED` بالقناع `(1<<1)|(1<<(16+3))`. `duel.disabledZones` يطابق القناع ولا يحدث `RETRY`.
- Unit **841/841**، Integration **113/113**؛ Fuzz 100/100، 70,486/70,486 رد مقبول، 70,586 snapshots، 7,111 UID checks، 2,856,506 projection checks، صفر UID/field/chain mismatch. CPU 100/100 بلا تعادل؛ Build وChromium E2E وManifest وMatrix وArtifact نجحت.
- الاختبار يستخدم bundle وCore الحقيقيين والسكريبت الرسمي؛ لا يوجد Lua fixture بديل للبطاقة. تصحيح CI #421 كان في ترتيب توقعات السائق: Core يرسل SELECT_PLACE لوضع البطاقة قبل SELECT_DISFIELD. CI #422 أكد Integration 113/113، وCI #423 أعاد Unit + Integration + كامل البوابات بنجاح.
- لا تعديل في Core/Wrapper/Parser/Adapter أو أي سلوك إنتاجي؛ التعديلات في `tests/engine/choices.test.ts` و`tests/integration/ocgcore.test.ts` فقط.
- **حدود الإثبات:** الاختبار يغطي اختيار منطقتي Monster Zone، واحدة من كل متحكم، بواسطة Ground Collapse الأصلية. لا يغطي كل أشكال SZONE/Pendulum/`all_field=true` أو جميع البطاقات التي تستعمل API. P1-01/P1-02 ما زالا جزئيين.
- Artifact [15090623620](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718/artifacts/15090623620) — **855,189 bytes**.


## 36. P1-01 — SELECT_COUNTER مع Armor Exe الأصلية — المرحلة 73 / CI #427

- **الحالة:** Runtime مثبت لسيناريو إزالة Spell Counter واحد من مصدرين أصليين باستخدام Armor Exe (7180418) وMagical Marionette (8034697). الاختبار يشغل Core/WASM/Lua والـBundle الحقيقيين ويتحقق من وجود السكربتات قبل المبارزة.
- Core أرسل `SELECT_COUNTER` للاعب 0 مع `count=1` ومصدرين منفصلين، كل مصدر `count=1`. Adapter أعاد `SELECT_COUNTER` مع `counters: [1,0]` بعد اختيار خانة العداد الأولى والتأكيد؛ Core قبل الرد دون `RETRY`، وأصبحت العدادات النهائية `[0,1]`.
- CI #427 على Commit `030a597af29160356ffe3cb68aca0ed06d1648de` نجح بالكامل: Unit 841/841 وIntegration 114/114؛ اختبار Armor Exe ظهر ناجحاً في سجل Job.
- لا تغيير في كود إنتاجي. الإثبات لا يغطي كل أنواع العدادات أو مصادر مختلفة في controller/location؛ لا يغلق P1-01/P1-02 كلياً. التقرير التفصيلي: `docs/AUDIT_PHASE73_AR.md`.


## 37. P1-01 — ANNOUNCE_RACE مع The Regulation of Tribe الأصلية — المرحلة 74 / CI #438

- **الحالة:** Runtime Integration مثبت لسيناريو إعلان Dragon بواسطة The Regulation of Tribe الأصلية (296499 / `c296499.lua`) على OCGCore/WASM المثبتين.
- Core أصدر `ANNOUNCE_RACE` للاعب 1، `count=1` وقناع متاح يتضمن Dragon؛ Adapter أعاد `races: [DRAGON]`؛ Core قبل دون `RETRY` وأصدر `HINT_RACE` بالقيمة نفسها.
- الأثر بعد الحل مثبت أيضاً: Blue-Eyes White Dragon (Dragon) غير موجود في `SELECT_BATTLECMD.attacks`، وBattle Ox (Beast-Warrior) بقي خيار هجوم قانونياً.
- CI #438 على Commit `ed5cd15555ee0eb22b00ac5c368a90300bee623b` نجح بالكامل؛ Unit 841/841؛ Self-check 60/60؛ Integration 115/115؛ Fuzz 100/100 مع 70,486/70,486 Prompt responses و0 rejected/unanswered؛ 70,586 snapshots؛ 6,991/6,991 active chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ صفر UID/field/chain mismatch؛ CPU 100/100؛ Build وBrowser E2E وManifest 3,208 وMatrix 94/17 وArtifact upload نجحت.
- الاختبار الجديد موجود في `tests/integration/ocgcore-runtime-gaps.test.ts`. لا Lua fixture للبطاقة ولا تعديل في الإنتاج/Core/Wrapper/Parser/Adapter/CPU policy؛ التغيير Test-only.
- صف Matrix الساكن كان `prompt_case=true` و`test_reference=true` و`status=prompt_adapter` و`review_required=false`؛ هذه المراجع لم تكن دليلاً على Integration حيّ. المرحلة 74 أغلقت فجوة Runtime المحددة دون تغيير Matrix.
- **حدود الإثبات:** بطاقة واحدة، عرق واحد Dragon، وcount=1؛ لا يثبت جميع الأعراق/الأقنعة أو العدّ المتعدد أو كل استعمالات `Duel.AnnounceRace`. P1-01/P1-02 الأوسع يظلان جزئيين.
- [CI #438](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350)؛ Artifact [15102460825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350/artifacts/15102460825) — 855,219 bytes؛ التقرير: `docs/AUDIT_PHASE74_AR.md`.

 
## 38. Projection query row guards and target relation re-entry — CI #547–#549

- CI #547 على `091b8331dc4f12218503e9fa0abb3d2fb4100c74` نجح بعد مواءمة fixtures مع شكل `OcgCardQueryInfoCard` من `ocgcore-wasm@0.1.6`: controller/location/position/sequence. تم إصلاح fixture SWAP وإضافة حالة سلبية للـposition المفقود؛ لا تغيير إنتاجي.
- CI #548 فشل بسبب assertion جديدة تشترط `audit.targetRelationsSeen > 0` في سيناريو target leave/re-enter. فحص النتيجة لا يثبت أن Core يجب أن يعرض `targetCards` في ذلك query row؛ لذلك كان الافتراض غير مدعوم وليس دليلاً على خلل runtime.
- Commit `2f2295e70dc037e4bcfd94ab43de3237b2d5fb5a` أزال هذا الشرط الجديد فقط. بقيت assertions السابقة التي تثبت Core `IsRelateToEffect`، إبطال العلاقة القديمة، بقاء UID، ترتيب MOVE، ومصالحة projection خلال السلسلة.
- CI #549 Run ID `45991398998` اكتمل بنجاح على commit الإصلاح: Unit **855/855**؛ OCGCore/Duel Integration **119/119**؛ Fuzz **100/100** duel، **70,486** prompt/response، صفر unanswered/rejected، **2,856,506** projected-card checks؛ Browser **12/12**؛ Self-check وProduction Build وCPU benchmark وManifest وMessage Matrix وArtifact upload نجحت.
- Manifest: 3,208 unique IDs؛ 3,183 exact CDB passcode matches؛ 16 name-only candidates غير متحققة؛ 9 missing/unavailable؛ 775 source image references و3 local matches و0 runtime art refs؛ 11 passcodes بلا Arabic match. Matrix: 94 message types، 17 review_required classifications. لا تحول هذه الأرقام إلى ادعاء تغطية سلوكية كاملة.
- Browser E2E يختبر Vite/Phaser مع projected Deck-top markers مزروعة؛ لا يثبت بمفرده كل live Core DECK_TOP transition. Fuzz seeded وليس exhaustive.
- التغييرات المعنية test/helper فقط؛ لم تتغير قواعد اللعبة أو OCGCore ordering أو Production behavior. لا دمج ولا تغيير main.
- [CI #549](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45991398998)؛ [Artifact #15193803105](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45991398998/artifacts/15193803105).
- الخطوة التالية: تدقيق مصدر session query mapping وعلاقة equip/target قبل كتابة أي assertion أخرى حول ظهور targetCards. عدم ظهور query audit counter لا يعني وحده فشل العلاقة.

 
## تصحيح عقد لقطة الحقل ونتيجة CI #45994175932 — 2026-11-27

- **CI #459941 ناجح بالكامل** على `25b19dc3656f9a0324eb784fc328ee34676d1a52`: [التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45994175932).
- Unit **855/855**؛ Self-check ناجح؛ OCGCore/Duel Integration **119/119**؛ Fuzz **100/100** مبارزة مكتملة؛ CPU benchmark؛ Production Build؛ Chromium/Phaser browser **12/12**؛ Manifest وMessage Matrix ورفع Artifact جميعها ناجحة.
- تصحيح مهم: `session.field()` يحتفظ بكامل نتيجة `duelQueryField` الأصلية، بما فيها LP وhand sizes وسائر الحقول. لا تختزل واجهة الجلسة الأصلية إلى deck_size؛ بعض مستهلكيها واختبارات OCGCore تعتمد حقولاً أخرى. العقد `OcgProjectionField` في المقابل هو واجهة Fixture ضيقة فقط للحقول التي يستهلكها `OcgDuel.sync()`. اختبار `fakeCore` أصبح يعيد لاعبين اثنين وdeck_size واقعيين. هذا يصحح الافتراض السابق بأن كل field snapshot يمكن اختزاله إلى deck_size.
- Fuzz: **70,486** prompt/response؛ 0 unanswered و0 rejected؛ **70,586** field snapshot checks؛ **6,991** Core/Projection chain links؛ **7,111** UID move checks بلا mismatch؛ **2,856,506** projected-card checks بلا field-state mismatch. توجد **35** raw chain snapshot count differences، لكن **0** chain snapshot mismatches؛ فروق العدّ الخام تشخيصية لأن Adapter يحتفظ بالروابط المحلولة كسجل حتى CHAIN_END.
- ملاحظة مراجعة: رصد Fuzz **9** chain sessions لا تصل إلى CHAIN_END، وكلها بعد terminal WIN، مقابل **0** بعد أي termination آخر. المبارزات المعنية اكتملت ورُصد WIN؛ هذا لا يثبت وحده خللاً، لكنه يبقى نقطة مراجعة لسلوك إغلاق chain history عند نهاية المبارزة ولا يجوز إخفاؤه ضمن نجاح Fuzz.
- CPU sample: 100 مبارزة، 50 لكل ترتيب بداية؛ Hard 81 فوزاً / 19 خسارة / 0 تعادل؛ Normal 19 / 81 / 0. متوسط قرار 0.3352ms مقابل 0.2877ms، وp95 1.1323ms مقابل 1.1309ms. هذه عينة داخلية محدودة وليست حكماً عاماً على قوة CPU.
- Browser E2E: **12/12** على Chromium وPlaywright 1.65.1، canvas 1440×900، `pageErrors=[]` و`overlayCleared=true`. الاختبار يشغّل Vite/Phaser الحقيقيين لكنه يزرع projected Deck-top markers؛ live Core writer/payload له تغطية Integration منفصلة.
- Manifest: 3,208 unique IDs؛ 3,343 CDB rows؛ 2,683 Lua scripts؛ 16 name-only Lua candidates غير متحققة؛ 9 missing/unavailable؛ 775 source image references مقابل 3 local matches و0 runtime art refs؛ 11 passcodes بلا Arabic match. Message Matrix: 94 نوعاً، 17 review_required classifications وليست عيوباً مؤكدة.
- Artifact #15195038058 (855,206 bytes، 8 files): [تحميل تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45994175932/artifacts/15195038058).
- التغييرات محصورة في عقد types/fixtures واختبارات، دون تغيير قواعد اللعبة أو Lua أو سلوك OCGCore. PR #2 ما زال Open/Draft/Not merged؛ main وProduction لم يتغيرا.
- التالي: مراجعة terminal chain-session accounting بعد WIN، ثم متابعة تدقيق query relationship mapping وحقول equip/target من مصدر Core دون افتراضات غير مدعومة.

 
## إعادة تحقق مستقلة بعد توثيق عقد field — CI #45994831740 (2026-11-27)

- أعاد GitHub Actions تشغيل جميع بوابات CI على رأس الفرع `7c62241d7224f621cbfdba6c01b1b17ad79f11ab` ونجحت جميع الخطوات: Unit، Self-check، OCGCore/Duel Integration، seeded fuzz، CPU benchmark، Production Build، Playwright/Chromium Phaser regression، coverage manifest، message matrix، artifact upload. [CI #459948](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45994831740).
- هذا يثبت أن توثيق نتائج #459941 لا يترك شجرة الفرع في حالة CI مكسورة. لا يضيف دليلاً جديداً على تغطية الأجهزة/الشبكات/Production.
- راجعت مسار `OcgDuel.sync()`: يقرأ كامل `duelQueryField`، ويقرأ MZONE/SZONE لكلا اللاعبين مع أعلام `EQUIP_CARD` و`TARGET_CARD`، يبني جميع بطاقات المواقع أولاً، ثم يحل controller/location/sequence إلى UIDs في pass ثانٍ. هذا الترتيب يحمي العلاقات العابرة بين اللاعبين من فشل lookup بسبب ترتيب الإسقاط.
- اختبارات Integration الحية موجودة فعلاً: تدقيق كل snapshot يطابق علاقات equip/target بين Query وProjection؛ سيناريو Black Pendant + SWAP يثبت ثبات Equip relation بعد تبديل تسلسل الوحوش؛ وسيناريو Enemy Controller + MST يثبت استمرار العلاقة عبر انتقال التحكم ثم إزالتها فقط عند مغادرة Equip لـSZONE. لذلك لا أضيف assertion اصطناعياً بأن `targetCards` يجب أن يظهر في كل chain-target scenario؛ رسالة `BECOME_TARGET` هي مسار مستقل للأهداف المؤقتة.
- Fuzz يرصد 9 chain sessions غير متبوعة بـ`CHAIN_END`، وكلها بعد terminal `WIN`، ولا توجد حالات غير نهائية. فحص adapter يؤكد أنه يمسح chain/negated/disabled/solving state عند `CHAIN_END`، بينما لا توجد حالة `WIN` في switch الحالي. لا نغيّر ذلك الآن: قد يكون OCGCore ينهي المبارزة قبل إرسال CHAIN_END، وقد تكون إبقاء آخر chain history بعد WIN مقصودة للعرض. تبقى هذه ملاحظة بروتوكول/UX تحتاج trace محدداً قبل أي تغيير، وليست فشلاً في CI ولا دليل فساد حالة.
- النتيجة: لا تعديل إنتاجي جديد في هذه الدورة؛ الحفاظ على full field snapshot والعلاقات الحالية. المرحلة التالية: فحص lifecycle عند terminal WIN مع تتبع raw Core message order وتحديد ما إذا كان chain history مطلوباً بعد النهاية، ثم الانتقال إلى تغطية الشبكات/التشغيل الخارجي التي لا تثبتها اختبارات CI المحلية.


## ProjectionSessionFixture — رفض أشكال السجلات غير الصالحة وCI #45996540148 (2026-11-27)

- أضيفت حواجز عند حدود سجلات الاختبار: `isRecord` يرفض Arrays، واختبارات `projectionReadSessionField` ترفض snapshot كـArray، وأعداد اللاعبين غير 2، وصفوف اللاعبين غير الكائنية، وقيم `deck_size` السالبة/الكسرية/غير الآمنة/النصية.
- لم يتغير أي كود إنتاجي في هذه الدفعة؛ التعديل في helper واختبارات Projection فقط. لم يتم تعديل قواعد Yu-Gi-Oh! أو Lua أو ترتيب رسائل OCGCore.
- **CI #459965 ناجح بالكامل** على رأس الفرع `be0c39281a01b0b273a12d3128a2d0fbd8d97463`: Unit، Self-check، OCGCore/Duel Integration، seeded fuzz، CPU benchmark، Production Build، Playwright/Chromium Deck-top regression، coverage manifest، OCGCore message matrix، وArtifact upload. [CI #459965](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45996540148).
- Artifact #15195908182 (`card-coverage-manifest`, 855,215 bytes): [تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45996540148/artifacts/15195908182).
- فرع التدقيق منفصل عن `main`؛ PR #2 ما زال Open/Draft/Not merged. لم يحدث نشر أو اتصال Production.
- التالي: تدقيق lifecycle لسلاسل Chain بعد terminal WIN من raw Core message trace، ثم استكمال تدقيق query relationship mapping وواجهات الاتصال الخارجية. لا نغيّر حالة chain أو سلوك المبارزة بناءً على عداد Fuzz وحده.


## تنظيف Target Overlay عند WIN — CI #45997550262 (2026-11-27)

- أظهر Fuzz trace أن **9** جلسات Chain لم تستقبل `CHAIN_END` قبل نهاية المبارزة، وجميعها انتهت بـ`WIN`. في seed `2026112300066` ظهرت `BECOME_TARGET` في آخر chain قبل `CHAIN_SOLVED` ثم `WIN`، ما كان يترك overlay الهدف المؤقت قائماً لأن التنظيف السابق كان مرتبطاً بـ`CHAIN_END` فقط.
- أضيفت معالجة `M.WIN` في `OcgDuel.update()` لمسح `chainTargets` وإرسال `chainTargets: []` عند وجود overlay. لا تمسح هذه المعالجة chain history أو negated/disabled flags أثناء استكمال بقية رسائل Core في الدفعة، ولا تغيّر قواعد اللعبة أو ترتيب الرسائل أو بيانات البطاقات.
- أضيف اختبار Projection يثبت أن WIN يمسح التمييز المؤقت ويرسل حدث الإزالة. **CI #459975 ناجح بالكامل** على `078ffb3a42c6f3e4f1815a81db30f01d1eaef176`: Unit، Self-check، OCGCore/Duel Integration، seeded fuzz، CPU benchmark، Production Build، Playwright/Chromium Deck-top، coverage manifest، message matrix، ورفع Artifact. [CI #459975](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45997550262).
- Fuzz: **100/100** مبارزة مكتملة، **70,486** prompt/response، 0 unanswered، 0 rejected، **70,586** field snapshot checks، **6,991** Core/Projection chain links، 0 chain snapshot mismatch، **7,111** UID move checks بلا mismatch، و**2,856,506** projected-card checks بلا field mismatch. بقاء 9 جلسات دون CHAIN_END بعد WIN يظل ملاحظة lifecycle، وليس دليلاً على أن الرسائل غير صحيحة؛ التنظيف المرئي للـoverlay أصبح مغطى.
- Browser E2E **12/12** على Chromium؛ `pageErrors=[]` و`overlayCleared=true`. الاختبار يشغّل Vite/Phaser الحقيقيين ويزرع projected Deck-top markers؛ لا يستبدل live Core trace.
- Artifact #15195864806 (`card-coverage-manifest`, 855,206 bytes، 8 ملفات): [تقارير CI](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45997550262/artifacts/15195864806).
- PR #2 لا يزال Open/Draft/Not merged؛ رأس فرع التدقيق مستقل عن `main`. لا نشر ولا تغييرات Production.
- التالي: مواصلة فحص lifecycle الداخلي بعد WIN دون تغيير جديد قبل trace واختبار محددين، ثم الانتقال إلى إثبات تكامل WebRTC/ICE/TURN وNostr publish/receive وDiscord OAuth وCloudflare Preview/remote D1 ببيئات اختبار مصرح بها فقط.

# تحديث مثبت — 28 نوفمبر 2026 / Phase 86–87

- Phase 86 test spectator waits for a missing sequence and resumes without skipping the gap اجتاز CI #661 بالكامل على commit 970c25ee71e82e0dbba6f5caa383f653c8c23b0e.
- توثيق Phase 86 والفهرس المركزي اجتازا CI #660 بالكامل على 3574ba4c2c4e765ece6bbc93598b376afe7b6c9b.
- Phase 87 source audit: PrivateRoom disconnect terminates the duel; Lockstep pause/resume affects watchdog only; spectator host departure terminates watch. No same-session reconnect/resume path is present.
- Spectator memory controls are separate: 10,000 history/queued decisions, 2,000 live catch-up messages per viewer, 8 KiB chunk target/100 packets, 28 KiB signed wire, 32 KiB receive limit, 50 chat lines. No aggregate byte budget or measured JS heap ceiling is established.
- Next: instrument actual long real-WASM replay payload sizes, then design and test byte budgets. Do not choose arbitrary limits before measurement.
- The full pre-R6 Git history is unavailable from the current root commit. COMPLETE_PROJECT_AUDIT_AR.md reconstructs 0–48 from archives and marks gaps; all historical commits and all old CI failures have not been independently re-audited.
- PR #2 remains Draft/Open/Not merged. No main or Production changes. AI strategy and comprehensive rules audit remain deferred.
# تحديث مثبت — 28 نوفمبر 2026 / Phase 88

- CI #666 نجح بالكامل على 93bea90bd0caab16b4a8c6d061860869a135903a.
- قياس test-only من مبارزة OCGCore/WASM حقيقية عبر in-memory harness: 85 دوراً، 518 DecisionPacket، 39,750 UTF-8 bytes إجمالي، max 112 bytes، mean 76.74 bytes.
- Artifact 15234810013 يحتوي measurement JSON؛ ZIP SHA-256 9b9aad311e50edb80ea9877c22db549354343eadd3d8ece9617aee932de92cd3.
- القياس عينة واحدة ولا يثبت أعلى payload أو JS heap أو backlog المتزامن أو transport خارجي؛ لا نختار byte budget بعد.
- الخطوة التالية: توسيع القياس إلى 100 Fuzz duels متعددة decks/seeds، وقياس catch-up backlog bytes قبل أي حد جديد.
# تحديث مثبت — 28 نوفمبر 2026 / Phase 89

- CI #668 نجح بالكامل على 7ea536729e62bcbe11fd3203cae5124ff2e9b4bb.
- 100/100 OCGCore Fuzz duels completed، 70,486 serialized DecisionPacket، 5,484,811 UTF-8 bytes إجمالي، mean 77.81، P95 111، P99 112، max 113 bytes، أكبر aggregate لمبارزة واحدة 116,521 bytes.
- 16 Prompt families رُصدت؛ بعض families نادرة جداً (SELECT_SUM 3، SELECT_DISFIELD 3، ANNOUNCE_RACE 3)، فلا نعتبر sample exhaustive.
- لا تشمل القياسات signatures/envelope/heap overhead/catch-up backlog. لا byte budget معتمد بعد.
- التالي: worst-case legal response tests، 10k history byte stress، وdelayed catch-up backlog measurement.
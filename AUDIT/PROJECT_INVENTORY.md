# YGO Duel Origins — الفهرس المركزي الشامل للمشروع

**تاريخ الإنشاء:** 2026-11-26  
**المستودع:** https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-  
**الفرع:** `audit/engine-quality-roadmap-20261123`

> هذا سجل تأسيسي قابل للتحديث، وليس ادعاءً بأن كل commit أو مرحلة أو تكامل قد أعيد اختباره. كل معلومة تاريخية تبقى «بحاجة تحقق» إلى أن تُطابق مع مصدرها وسجل CI واختبارها.

## 1. لقطة المستودع

| البند | ما ظهر في الفحص | ملاحظة |
|---|---|---|
| Visibility | Private | بيانات GitHub المباشرة |
| Default branch | `main` | لا يعني أن فرع التدقيق مدمج |
| الفروع الظاهرة | `main`، `audit/engine-quality-roadmap-20261123`، `audit/r6-forensic-2026-11-22` | يلزم جلب HEAD لكل فرع ومقارنته |
| main الموثق سابقاً | `dea523b07dc69c222358606f8c5887d98094d956` | يجب إعادة تثبيت HEAD الحالي عند استكمال الجرد |
| PR #2 | Draft / Open / Not merged | Engine Quality, CPU Strategy, and OCGCore Coverage |
| أحدث مرحلة موثقة في ملفات الحالة | 76 | لا تعني أن كل المراحل السابقة أعيد تدقيقها |
| CI #449 | نجاح كامل حسب تقرير المرحلة 76 | Run ID 45808491904، Commit e053947268f4fd0d17645b9262de64fbc5efb4bf |
| CI #468 | ورد في سجل محادثة سابق على أنه أحدث من #449 | لم يُستخرج هنا مباشرة؛ يلزم التحقق من GitHub |
| اكتمال التدقيق من الصفر | غير مكتمل | وجود تقارير لا يساوي مراجعة كل commit وإعادة تشغيل كل اختبار |

## 2. قواعد الإثبات

استخدم التصنيفات التالية ولا تخلط بينها:
- **متحقق مباشرة:** أُعيد فحص المصدر أو سجل GitHub في هذه الجولة.
- **نجاح CI موثق:** تشغيل محدد نجح على commit محدد، ولا يثبت غير نطاقه.
- **منفذ مصدرياً:** الكود موجود لكن تشغيله الواقعي لم يثبت.
- **جزئي:** ثبت سيناريو أو جزء، وبقيت حالات أخرى.
- **بحاجة تحقق:** معلومة تاريخية لم تُطابق بعد.
- **فشل مثبت:** فشل اختبار قابل للتحديد بدليل.
- **غير منفذ/غير متاح:** لا يوجد دليل تنفيذ أو لم تتوفر بيئة الاختبار.

لا تعتبر `review_required` عدداً للأخطاء. ولا تخلط فشل إعداد fixture بفشل Core، ولا إلغاء CI بفشل الاختبار، ولا نجاح خطوة واحدة بنجاح التشغيل كله.

## 3. الفروع وPR

### الفروع
1. `main` — الافتراضي.
2. `audit/engine-quality-roadmap-20261123` — فرع التقارير والمراحل الهندسية.
3. `audit/r6-forensic-2026-11-22` — فرع تدقيق R6؛ يحتاج مقارنة مستقلة.

### PR #2
- العنوان: **Draft: Engine Quality, CPU Strategy, and OCGCore Coverage**.
- الحالة التي ظهرت في GitHub: Draft ومفتوح وغير مدمج.
- يتضمن خارطة جودة، اختبارات OCGCore وCPU، Manifest، Matrix وتقارير.
- لا تنسب أي تعديل فيه إلى `main` قبل إثبات merge commit.
- لا دمج أو تغيير base أو نشر دون طلب صريح.

## 4. جرد المراحل الهندسية

| النطاق | الحالة المعروفة | ما يلزم |
|---|---|---|
| 0–48 | موثق جزئياً وفق السجل السابق | حصر كل تقرير وcommit؛ فجوات توثيق سابقة: 0 و20 و24 و29 و38 |
| 49–76 | توجد تقارير مراحل، والسجل السابق يذكر 28 تقريراً | مطابقة كل تقرير بالـcommit والاختبارات وCI والملفات |
| 77 وما بعده | غير محسوم | البحث عن تقارير/تغييرات أحدث |
| كل المراحل | غير مكتمل التدقيق المستقل | سجل مرحلة ↔ commit ↔ files ↔ tests ↔ CI ↔ artifacts |

**مهم:** أرقام المراحل الهندسية ليست أرقام GitHub Actions. لا يوجد دليل أن لكل رقم CI مرحلة هندسية مقابلة.

## 5. تشغيلات CI المعروفة من الوثائق

هذه عينة موثقة وليست قائمة كل التشغيلات. يجب جلب كل Workflow runs مع pagination قبل اعتبار الجرد كاملاً.

| CI | الموضوع | Commit | النتيجة المسجلة | الحد |
|---|---|---|---|---|
| #423 / 45764391718 | SELECT_DISFIELD / Ground Collapse | `2604b365a98a21c6546ecc3b0559be9dea82d557` | نجاح كامل | حالة Runtime محددة |
| #427 / 45771793193 | SELECT_COUNTER / Armor Exe | `030a597af29160356ffe3cb68aca0ed06d1648de` | نجاح كامل | حالة عدادات محددة |
| #438 / 45788974350 | ANNOUNCE_RACE | `ed5cd15555ee0eb22b00ac5c368a90300bee623b` | نجاح كامل | Race واحدة |
| #444 / 45803621785 | ANNOUNCE_NUMBER / Wall of Revealing Light | `8e54880ea92d180d1ed5eb64158a79072fe661ee` | نجاح كامل | اختيار 2000 في سيناريو واحد |
| #448 | SELECT_SUM regression | — | اجتاز prompt ثم فشل assertion لاحقاً بحسب التقرير | snapshot احتوى خانات null |
| #449 / 45808491904 | SELECT_SUM / The Puppet Magic of Dark Ruler | `e053947268f4fd0d17645b9262de64fbc5efb4bf` | نجاح كامل | سيناريو واحد؛ إصلاح test harness فقط |
| #468 | ورد أنه أحدث في سجل سابق | — | غير متحقق مباشرة في هذه النسخة | يجب جلب run/jobs/steps/commit/artifacts |

### CI #444 — الأرقام التي أوردها التقرير
- Unit 841/841؛ Self-check 60/60 (P0=34، P1=26، تعادل=0).
- Integration 116/116؛ Fuzz 100/100؛ 70,486/70,486 prompt responses مقبولة.
- 70,586 snapshots؛ 6,991/6,991 active chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks.
- CPU benchmark 100/100؛ Build وChromium E2E وManifest وMatrix وArtifact upload نجحت.
- Browser E2E 12/12 على Chromium وCanvas 1440×900؛ بعض deck-top markers كانت مزروعة في Projection.
- هذه نتائج تشغيل ذلك الوقت وليست إعادة تشغيل حالية.

### CI #449 — الأرقام والحدود
- نجحت الخطوات المسجلة: Unit، Self-check، OCGCore/duel integration، prompt-response fuzz، CPU benchmark، production build، Chromium E2E، manifest، message/prompt matrix وartifact upload.
- اختبار SELECT_SUM يستخدم البطاقة الأصلية 40703393 وسكربتها من الحزمة المثبتة.
- 4+2 و3+3 مقبولان، و4+3 مرفوض؛ Core قبل الرد دون RETRY وظهرت آثار الحل المتوقعة.
- التغيير test harness فقط: تصفية خانات null عند قراءة snapshot؛ لا تغيير Core أو Adapter.
- لا يثبت كل استعمالات SELECT_SUM.

## 6. OCGCore / WASM / CDB / Lua / Prompts

### مراجع مثبتة في التقارير ويجب مطابقتها مع lockfile والـbundle
- `ocgcore-wasm@0.1.6`
- Wrapper: `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`
- Core Gitlink: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`
- CardScripts: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`
- BabelCDB: `172462f1e7405c7544cc256471d3310df6e6b7c3`
- Distribution: `54a6e2395c532648ff762540e9615319fac4f51b`

### Manifest كما ورد في CI #444 / تقارير الفرع
- 3,208 IDs فريدة؛ CDB 3,343 rows؛ Lua 2,683 scripts.
- 3,183 exact passcode؛ 16 name-only غير محسومة؛ 9 missing/unavailable.
- Message Matrix: 94 نوعاً، 17 `review_required` (تصنيف مراجعة لا 17 Bug).
- تقارير أقدم ذكرت 3,190 سجل اسم/نص عربي، 11 passcodes بلا ترجمة مطابقة، و7 سجلات بلا passcode.
- تقرير PR #2 ذكر 775 مرجع صورة قديم، 3 صور وجوه محلية، و0 runtime art refs صريحة؛ يلزم تحديثها من manifest الحالي.

### حالات Runtime محددة موثقة
- ANNOUNCE_RACE: The Regulation of Tribe؛ Dragon/count=1.
- SELECT_COUNTER: Armor Exe مع مصدرين Magical Marionette.
- SELECT_DISFIELD: Ground Collapse؛ اختيار MZONE من الطرفين.
- ANNOUNCE_NUMBER: Wall of Revealing Light؛ اختيار 2000 من 1000–8000.
- SELECT_SUM: The Puppet Magic of Dark Ruler؛ مجموع 6 بتركيبة محددة.
- كل حالة تثبت مساراً محدداً ولا تغطي كل استعمالات API.

### فجوات المحرك
- **P1-01:** تغطية كل Prompts والبطاقات/السكربتات الأصلية ما زالت جزئية.
- **P1-02:** مصالحة Core مقابل Projection وUID والحالة والرسائل ما زالت جزئية رغم fuzz والاختبارات الواسعة.
- لا تضف handlers تخمينية دون إثبات Writer في Core المثبت، payload، parser، ثم الحاجة السلوكية.

## 7. جرد الأنظمة والميزات

| المجال | ما هو معروف | ما يلزم للإغلاق |
|---|---|---|
| Phaser / Scenes | إصلاحات lifecycle/cache/touch وتقارير E2E | أجهزة فعلية ودورة حياة متصفح/هاتف واختبارات غير مزروعة |
| OCGCore WASM | اختبارات Runtime حقيقية متعددة | مصفوفة أوسع لكل Prompt/بطاقة/سكربت أصلي |
| CDB/Lua/catalog | Manifest وتقارير coverage | حسم name-only/missing ومصدر كل سجل |
| UID / zones / hidden info | fuzz وprojection checks موثقة | traces فعلية أوسع ومراجعة spectator privacy |
| CPU | اختبارات وbenchmark داخلي | مباريات متعددة decks/seeds وقياس استراتيجية منصف |
| Deck/persistence | إصلاحات واختبارات تخزين موثقة | cold-start وترحيل واسترداد أخطاء |
| Replay/spectator | اختبارات جزئية | replay طويل/chunking/resume/hidden information |
| Lockstep | اختبارات محلية وتكاملية | عميلان على شبكتين، reconnect، packet loss/duplication/sequence |
| Nostr/relays | اتصالات WebSocket محدودة في سجل سابق | أحداث حقيقية موقعة وإرسال/استقبال وفشل relay |
| WebRTC/TURN | غير مثبت بالكامل | P2P عبر NAT وشبكات مختلفة وTURN فعلي |
| Worker/D1 | تحقق محلي محدود | Preview/D1 ومهاجرات وصلاحيات وrate limits |
| Discord OAuth | غير مثبت | اختبار end-to-end ببيئة مصرح بها ودون كشف أسرار |
| Offline | cold-start غير مثبت | airplane mode ثم فتح التطبيق والـdeck editor ومبارزة |
| Android | APK/Wrapper غير مثبت حسب التقارير | WebView/touch/lifecycle وأجهزة فعلية |
| الأداء/الذاكرة | CPU microbenchmark داخلي | FPS/frame time/RAM/PSS على أجهزة ضعيفة |
| الصور/الصوت/الخطوط/i18n | جرد جزئي | المصدر والترخيص والحجم والتحميل والعمل دون شبكة |
| Build/CI | عدة تشغيلات ناجحة على فرع التدقيق | فحص أحدث CI والفروع وmain وإعادة التشغيل محلياً |

## 8. قضايا تاريخية تحتاج إعادة اختبار

لا تعتبرها أخطاء حالية قبل تشغيل الاختبارات على HEAD المناسب:
- bigint/number في `src/multiplayer/lockstep.ts`.
- Ritual self-check: `bad ritual ygo_105784`.
- Lobby watch identity ambiguity وfail-closed spectator identity.
- Monster Reborn، Panther Warrior، Pot of Greed + Trap، Card Trooper، Continuous Trap، Big Eye.
- Future Fusion، Cyber Jar، Sinister Serpent، Mask of the Accursed، Toon World، Exodia.
- CPU lockstep mismatch، replay chunking، mirrored duel، spectator replay.
- Prompt zones، chain priority، UID، hidden information.
- لا تغير قواعد اللعبة أو card scripts أو ترتيب Core لإرضاء assertion غير صحيح.

## 9. مقارنة الفروع والتاريخ — قائمة العمل

- جلب HEAD SHA لكل فرع وتاريخه.
- مقارنة main مع فرع التدقيق وفرع R6.
- استخراج كل commits منذ أول commit مع pagination؛ لا تكتفِ بأول صفحة.
- تصنيف commits حسب المرحلة والموضوع والملفات.
- تحديد commits المعكوسة/المكررة/المعتمدة على تغييرات أخرى.
- تحديد ما دخل main فعلياً وما بقي في فروع التدقيق.
- ربط كل إصلاح باختبار regression وCI لاحق.
- حصر كل PRs والمراجعات والتعليقات وreview threads.
- حصر كل Workflow runs: success/failure/cancelled/skipped، ثم jobs/steps/artifacts.
- تسجيل أي قيود pagination أو بيانات تعذر جلبها.

## 10. الأولويات

| الأولوية | العمل | شرط الإغلاق |
|---|---|---|
| P0 | توحيد الحقيقة بين CURRENT_STATE وNEXT_STEPS وAUDIT_MASTER_FINDINGS | ربط كل رقم بcommit وrun ومصدر |
| P1 | OCGCore prompt/response coverage | Matrix API/بطاقة/سكربت/Runtime/أثر |
| P1 | Core ↔ Projection ↔ UID | traces ومقارنات دون mismatch غير مفسر |
| P1 | lockstep/replay/spectator privacy | طرفان حقيقيان واختبارات انقطاع وتكرار وتسلسل وإخفاء |
| P2 | CPU strategy | مباريات متعددة قابلة للتكرار ونتائج إحصائية |
| P2 | Online integrations | relay/WebRTC/TURN/OAuth/D1 في بيئات اختبار |
| P2 | Offline/Android/performance | cold start وأجهزة فعلية وقياسات |
| P2 | Assets/licenses | manifest ومصدر وترخيص وبدائل محلية |

## 11. ضوابط لا يجوز تجاوزها
- لا دمج أو نشر أو اتصال إنتاجي أو تعديل قاعدة بيانات حية دون موافقة صريحة.
- لا حذف اختبارات أو Assertions أو تخفيض التحقق.
- لا `any` أو `@ts-ignore` أو تعطيل TypeScript لإخفاء خطأ.
- لا Mock/Stub كدليل على OCGCore/WASM/CDB/network/auth الحقيقي.
- لا أسرار حقيقية في الكود أو السجلات.
- لا تغيير قواعد Yu-Gi-Oh! أو card behavior أو OCGCore ordering لإرضاء اختبار خاطئ.
- افحص git status/diff واحفظ baseline قبل أي تعديل برمجي.

## 12. بروتوكول تحديث الملف
لكل مرحلة/إصلاح: التاريخ، الفرع، HEAD SHA، رقم المرحلة، السؤال الفني، الملفات المتغيرة، سبب التغيير، الاختبارات قبل/بعد، الاختبارات غير المنفذة، CI Run ID وCommit SHA، jobs/steps/artifacts، ما أثبته الدليل وما لم يثبته، المخاطر والاعتماديات. لا تغلق بنداً دون دليل قابل للمراجعة.

## 13. قائمة إكمال الجرد
- [ ] جلب HEAD الحالي لكل الفروع.
- [ ] تعداد كل commits من أول commit حتى HEAD.
- [ ] جرد كل تقارير المراحل 0–76 وما بعدها.
- [ ] إنشاء جدول مرحلة ↔ commit ↔ files ↔ tests ↔ CI ↔ artifacts.
- [ ] حصر كل Workflow runs، والتحقق خصوصاً من CI #464 و#468 وأي أحدث.
- [ ] جلب Jobs/Steps/Artifacts للتشغيلات الحرجة والفاشلة.
- [ ] مطابقة PR #2 مع commits والمراجعات.
- [ ] مقارنة main وفرع التدقيق وفرع R6.
- [ ] إعادة فحص القضايا التاريخية على HEAD الحالي.
- [ ] التحقق من OCGCore/WASM/CDB/Lua الفعلية وبصماتها.
- [ ] اختبار الشبكات/OAuth/D1/TURN في بيئات اختبار مصرح بها فقط.
- [ ] اختبار Offline وAndroid والأداء على أجهزة فعلية.
- [ ] توحيد ملفات الحالة بعد اكتمال المطابقة.

---

**الخلاصة:** توجد أدلة CI قوية لاختبارات محددة على فرع التدقيق، بما فيها حالات OCGCore Runtime حقيقية. لكن تدقيق كل commit وكل مرحلة وكل تكامل لم يكتمل بعد. هذا الملف هو نقطة الحقيقة المركزية الأولية، وسيُحدّث مع كل دليل جديد حتى يصبح جرداً شاملاً، لا مجرد قائمة ادعاءات.


## 14. نتائج المقارنة المباشرة للفروع وPR #2 (إضافة بعد إنشاء النسخة الأولى)

### مقارنة main مع فرع الجودة
- Base/main كما أعاده GitHub: `dea523b07dc69c222358606f8c5887d98094d956`.
- Merge base: `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`.
- فرع `audit/engine-quality-roadmap-20261123`: **501 commits ahead و2 commits behind** وفق مقارنة GitHub. حالة المقارنة `diverged`.
- نتيجة المقارنة أظهرت ملفات كثيرة متغيرة؛ من ضمنها workflow للجودة، تقارير المراحل 49–76، تقارير التدقيق الرئيسية، أدوات manifest وmessage matrix وbrowser E2E، تغييرات OCGCore/CPU/Phaser، واختبارات engine/integration/fuzz.
- **حد المقارنة:** GitHub compare يعرض حدّاً قدره 501 commit في هذه النتيجة (`total_commits=501`). لا نعتبر هذا تعداداً نهائياً لكل تاريخ الفرع إذا كان endpoint قد قص النتائج. يجب حصر commits على صفحات مستقلة أو عبر clone محلي.

### مقارنة main مع فرع R6
- Merge base: `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`.
- `audit/r6-forensic-2026-11-22`: **157 commits ahead و2 commits behind**؛ حالة `diverged`.
- يحتوي فرع R6 على تقارير جنائية مستقلة مثل `audit/AUDIT_REPORT.md` و`audit/ROOT_CAUSE_REGISTER.md` و`audit/REGRESSION_LOG.md` وCSV لمصفوفات التغطية والتعارضات.
- لا تدمج أرقام أو نتائج R6 في فرع الجودة دون مقارنة مصدر كل ادعاء وcommit.

### PR #2 — تعداد الملفات والمراجعات
- GitHub أعاد **73 ملفاً متغيراً** في PR #2 عبر جميع صفحات الملفات.
- توزيع تقريبي حسب المسار: 36 ملف توثيق/Markdown، 20 ملف `src/`، 11 ملف اختبارات، 4 ملفات scripts، 1 workflow، و1 ملف آخر (`package.json`). هذا التوزيع يصنف الملفات بحسب المسار/الامتداد وقد يتداخل معه الملف المركزي نفسه.
- تقارير المراحل 49 إلى 76 موجودة كملفات منفصلة في PR (28 تقريراً).
- مراجعات PR المسجلة: **0**؛ review threads المسجلة: **0** في وقت الفحص. هذا لا يمنع وجود تعليقات محادثة عامة لم تُفحص هنا.
- PR ما زال Draft ومفتوحاً وغير مدمج وفق نتيجة البحث السابقة. لا يوجد قرار دمج.

### CI #449 — تحقق تفصيلي من Jobs وArtifacts
- Run ID: `45808491904`; run number: **449**; conclusion: `success`.
- Job واحد ظهر في استجابة الوظائف: `Node 24 · OCGCore · CPU · build · manifest`، ID `139869887571`، حالته completed/success.
- الخطوات الأساسية الـ16 كلها completed/success: checkout، Node 24، locked dependencies، pinned OCGCore preparation، unit tests، self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser browser regression، card/script/image/Arabic manifest، OCGCore message/prompt matrix، artifact upload.
- Artifact: `card-coverage-manifest`, ID `15110219845`, الحجم **855,208 bytes**، SHA-256 digest `1f1bca933e7e44525cfd455240e8943165e7add4810016e9e1b2fd956d751bed`. وقت الإنشاء 2026-11-26 11:21 UTC؛ الانتهاء المتوقع 2026-12-10 11:20:59 UTC وفق GitHub.
- Commit المختبر: `e053947268f4fd0d17645b9262de64fbc5efb4bf`.
- Diff لهذا commit يقتصر على `tests/integration/ocgcore-runtime-gaps.test.ts`: استخدام `flatMap` لتجاهل null slots في قوائم MZONE/GRAVE/REMOVED أثناء assertions النهائية. لا تعديل إنتاجي في هذا commit.
- هذا التفصيل يثبت نجاح تشغيل CI #449 فقط؛ لا يثبت CI #468 ولا كل تشغيلات Actions.

## 15. ما لا يزال غير مستخرج مباشرة
- [ ] سجل كل Actions runs بالصفحات؛ أداة GitHub المتاحة في هذه الجولة أعادت runs المرتبطة بcommit محدد فقط، ولم توفر تعداداً شاملاً لكل runs.
- [ ] CI #464 و#468: run metadata وcommit وjobs وsteps وartifacts.
- [ ] كل commit في الـ501+157؛ نتائج compare الحالية محدودة، ونتائج البحث عن commits أعادت أحدث 3 فقط.
- [ ] كل تعليقات PR العامة (غير reviews) وطلبات المراجعة.
- [ ] الجرد الكامل للملفات داخل كل commit/مرحلة، مع ربط regression test.
- [ ] نتائج محلية حالية؛ لم يتم تشغيل npm أو WASM أو browser محلياً في هذه الجولة.
- [ ] إثبات online/WebRTC/TURN/OAuth/D1/Android/Offline على بيئات حقيقية.


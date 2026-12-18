> **Live status and active execution queue:** use [PROJECT_HUB.md](../PROJECT_HUB.md) and [PROJECT_SNAPSHOT.md](../PROJECT_SNAPSHOT.md). These are the current navigational/status views generated from the structured project-control records.
> This document preserves detailed and historical evidence. Sections labelled “current/latest” below refer to their own dated evidence baseline and are not automatically refreshed; consult the Snapshot before acting.
>
> **Branch cleanup and merge-status correction — 18 December 2026:** the last live branch listing before this documentation update returned only `main` (`e7ecd47924abd2d71ef61b1ba823856528bdbc03`) and `audit/engine-quality-roadmap-20261123` / #2 (`70c74afd34bd3f0fa06b059611656fd653e4b2e4`). Secondary refs including `audit/r6-forensic-2026-11-22` were deleted. PR #3 is merged into main; PR #2 remains open/draft and GitHub reports it is not mergeable at this snapshot. All older branch tables/comparisons in this file are archival evidence, not current refs or instructions to checkout deleted branches. See [main merge review](RECONCILIATION_2026-12-18_MAIN_MERGE_REVIEW_PR3.md).

---

## Historical verification snapshot — CI #1067 / SELECT_SUM Diagnostic #102 (11 December 2026; superseded by the live Project Snapshot)

- Latest tested HEAD: `a8bbf17d19e3d6dc3a5d65ff329f0b05944e935b` on `audit/engine-quality-roadmap-20261123`.
- [CI #1067](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394195), Run `48680394195`, Job `149629403053`: **SUCCESS, 24/24 steps**. Unit 869/869; OCGCore/Duel integration 175 PASS / 0 FAIL / 1 separately executed diagnostic SKIP (176 total); seeded Core fuzz 100/100, 71,639 prompts/responses, 0 rejected/unanswered; 71,739 field snapshots, 7,247 UID checks and 2,948,806 projected-card checks with zero recorded mismatch; CPU 100/100 / 50 mirrored pairs (Hard 79–21, Normal 21–79); production build, browser, image-loader, local networking and coverage gates passed.
- [SELECT_SUM Diagnostic #102](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48680394113), Run `48680394113`, Job `149629402464`: **SUCCESS, 15/15 steps, 1/1 diagnostic test** on the same exact HEAD. Natural 4+2 accepted; permuted incomplete 4-only response produced Core RETRY then 3+3 accepted; synthetic `must=1` rejected an optional-only response then accepted mandatory Level 4 + optional Level 2. Adapter/CPU/Lockstep accepted. This is bounded evidence; overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- MUST_ATTACK: Taunt source-banished by D.D. Crow is **BOUNDED PASS only within the activation turn**. The final test uses the original pinned Taunt/D.D. Crow scripts, requires two same-turn hint-549 prompts with Marshmallon as the sole target, and stops after both CPU attacks. It does not assert the restriction after Taunt's printed duration.
- CI #1064–#1066 failed the over-broad test assertion that improperly continued expecting Taunt's restriction in later turns. A temporary generated-script `Effect.GlobalEffect()` transformation was explicitly reverted; final HEAD changes only `tests/integration/ocgcore.test.ts`. No production/Lua/CDB/WASM/Core change remains in this round.
- Detailed MUST_ATTACK chronology, test trace, attempt classification and remaining lifecycle cases: `AUDIT/RECONCILIATION_2026-12-11_CI1067_MUST_ATTACK_TAUNT_SOURCE_DEPARTURE.md`. SELECT_SUM trace addendum is in `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md`.
- CI artifact `16472326281` (2,602,944 bytes); Diagnostic artifact `16470443825` (2,109 bytes).
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged; no deployment. No GitHub Actions run is currently queued or in progress at the time of this audit.
- Next: test MUST_ATTACK source departure during chain/replay, target departure during pending attack selection, then combined source+attacker departure; search for a genuine natural Core-generated restricted-target RETRY. Keep each fixture isolated and test-only. Do not modify production without a reproducible official-rules mismatch.

---

# لقطة جرد تاريخية — 11 ديسمبر 2026 / CI #1060 + Diagnostic #95

- **Repository:** `hgghjjjjhv555/Yu-Gi-Oh-game-`
- **Branch:** `audit/engine-quality-roadmap-20261123`
- **Latest tested HEAD:** `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20`, CI #1060 and Diagnostic #95 both SUCCESS on this exact SHA.
- **CI #1060:** 24/24 steps; Unit 869/869; Integration 174 PASS / 1 diagnostic SKIP; Fuzz 100/100, 71,639 prompts/responses, zero rejects/unanswered; CPU 100/100, 50 mirrored pairs, Hard 79–21 / Normal 21–79; build/browser/local-network and manifest/message-matrix gates PASS.
- **MUST_ATTACK triple group:** two original Taunt effects + original Staunch Defender, each selects a distinct allowed monster; defender Core prompt has three targets only, no Saggi decoy; Battle Phase stays live and both CPU attackers attack a permitted target; no rejected responses. BOUNDED PASS for this exact setup.
- **Diagnostic #95:** 15/15 workflow steps and test 1/1 SUCCESS. Artifact `16465990703`, 2,109 bytes, SHA-256 `fdeb81adfb687badc6e0675c55a84fa2351dc6d94811addd0f6a69e0c234ce75`.
- **CI artifact:** `16466565473`, 1,897,628 bytes, SHA-256 `3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263`.
- **Fuzz provenance:** 651 distinct observed passcodes = 645 distinct manifest matches + 6 outside; 648 manifest rows include 3 duplicate passcodes. Do not conflate row count and unique IDs.
- **Message matrix:** 94 message kinds; 15 `review_required` flags are static review tasks, not confirmed runtime defects.
- **MUST_ATTACK bounded passes:** #926/#928/#932/#933/#939/#943/#960 plus #1060 three-group fixture. Remaining source/target departure during replay/chain and natural Core-generated restricted-target RETRY are open.
- **SELECT_SUM:** synthetic mandatory-list contract bounded pass (#88–#95); not official-card call-site proof. Overall PARTIAL / NOT_PROVEN.
- **Attempt history:** #1058 wrong CardDef property in fixture; #1059 Obelisk untargetable; test-only fixes passed #1060. Neither established an engine defect.
- **Production delta:** no production/Lua/CDB/WASM/Core source changes in #1058–#1060 or diagnostic updates.
- **Main:** `dea523b07dc69c222358606f8c5887d98094d956` unchanged. **PR #2:** Open/Draft/Not merged; no merge/deploy.

# تحديث الجرد المركزي — 28 نوفمبر 2026

- **Phase 100 test head:** `d692a157965787286b261208bba2269f4f66bcc1`.
- **Browser coverage added:** ICE/connection telemetry، fresh-room recreation لغرفتين، تحقق من peer identity وReady/Start وLockstep exchange وleave، وseed equality بين طرفي الغرفة الواحدة مع uniqueness عن الغرفة القديمة والغرفة الأخرى.
- **Unit coverage added:** 30s connection warning semantics و20s initial handshake timeout باستخدام fake timers؛ ليست إثبات نقل WebRTC.
- **CI #753:** run `46127031060` على `400a51d7f9f48dff25c51c4b4ca4c6365e2463f3`؛ job `140923794534` بلا خطوات. تغييرات seed isolation الأحدث لم يشغلها CI. Phase 100 تبقى REQUIRES_REVALIDATION.
- **PR #2:** Open/Draft/Not merged؛ main دون تغيير. الخطة: Phase100/CI → Message Matrix → Core/Projection/Replay → data/assets → external test integrations → CPU/rulings → Android/offline/performance → release gate.
- السجلات التاريخية أدناه مرتبطة بالـcommits/runs الأصلية، ولا تعني نجاح HEAD الحالي.

---

# تحديث الجرد المركزي — 28 نوفمبر 2026

- **HEAD عند المزامنة:** `f863138af2d27b4bd580abc918b6831a2d635822`.
- **Phase 100:** ICE instrumentation وfresh-room browser scenario وunit fake-timer tests لمهلة 30s وinitial handshake 20s أضيفت؛ جميعها **REQUIRES_REVALIDATION** حتى CI ناجح على commit مطابق وفحص artifact.
- **CI #748:** run `46126873648` على `df8c2b8ebb10d0ff9cfc3edfb3f61e95ebf520be`; job `140923308264` ومحاولة rerun `140923421890` بلا خطوات، والسجل BlobNotFound. ليس فشل كود مثبتاً ولا نجاحاً.
- **CI #735–#748:** نمط runner provisioning failure متكرر في الوظائف المتاحة؛ لا تخفف الاختبارات ولا تنسب الخطأ للكود دون logs/steps.
- **PR #2:** Open/Draft/Not merged. `main` غير معدل. فرع R6 مرجع انتقائي فقط.
- **الترتيب المعتمد:** Phase100/CI → Message Matrix → Core/Projection/Replay → Card/data/Arabic/art → external test integrations → CPU/rulings → Android/offline/performance → release gate.
- التقارير التاريخية أدناه تظل مرتبطة بcommits/runs القديمة؛ وجودها لا يثبت إعادة تنفيذها على HEAD الحالي.

---

# تحديث الحالة المركزية — 2026-11-28

- **HEAD عند المزامنة:** `fe76cc45698e1dbfbd336f821754e4664c45bc18` على `audit/engine-quality-roadmap-20261123`.
- **Phase 100:** instrumentation ICE/RTCPeerConnection موجود؛ اختبار غرفتين جديدتين وعزل النظائر وLockstep أضيف؛ الاختبارات لم تُشغل على Runner ناجح. timeout 20s/30s ما زال غير مثبت. الحالة: **REQUIRES_REVALIDATION**.
- **CI #741:** run `46125607569` على `6ce4341f8fdf9b11e1603e4ffb7afb0fa7c4fcef`; job `140919407404`, `steps=[]`, logs BlobNotFound. فشل تخصيص/بدء job وفق الأدلة المتاحة؛ ليس فشلاً برمجياً ولا نجاحاً.
- **CI #738/#739:** الوظائف ومحاولة rerun انتهت بلا خطوات؛ تكرار Runner issue.
- **PR #2:** Open/Draft/Not merged؛ base `main`; لا دمج أو نشر. لا تنقل كامل فرع R6.
- **الترتيب:** Phase100 → CI/Artifacts → Message Matrix → Core/Projection/Replay → بيانات/ترجمة/صور → التكاملات الخارجية test-only → CPU/rulings → Android/offline/performance → release gate.
- راجع `CURRENT_STATE.md` للحالة التنفيذية و`NEXT_STEPS.md` لخطة الإغلاق التفصيلية. الأرقام التاريخية أدناه تبقى مرتبطة بcommits وruns المذكورة، ولا تُعامل كدليل HEAD حالي.

---

## تحديث مثبت — 2026-11-28 / Phase 99–100

- HEAD فرع التدقيق: `4c50b2ab2caf2bbca52f2f5511e3486b61bedd64`.
- PR #2: Open/Draft/Not merged؛ لا دمج أو تعديل لـ`main`.
- Phase 99: [CI #721](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46118363354) نجح بالكامل على `5b801f2ab4773e09a7f065edccd2d15b74ec0cbb)، مثبتاً انقطاع peer حقيقياً أثناء OCGCore WASM/Lockstep محلياً.
- CI #726: أربع محاولات انتهت قبل تخصيص Runner؛ GitHub API أظهر `runner_id=0`, `runner_name=""`, `steps=[]`, ومدة 1–2 ثانية لكل محاولة. سجلات الوظيفة غير موجودة (`404 BlobNotFound`). التشخيص: Runner allocation failure قبل تنفيذ أي خطوة، وليس فشل كود مثبتاً.
- Phase 100: أضيف test-only instrumentation لقياس ICE وconnection/gathering states وselected candidate pair داخل Chromium، مع assertions على ICE connected/completed للطرفين وRTCPeerConnection closed للطرف المغادر. لم يُشغّل CI على HEAD الحالي؛ لا تصنيف نجاح أو اكتمال بعد.
- تقرير المرحلة: `docs/AUDIT_PHASE100_AR.md`. الخطوة المطلوبة: تشغيل GitHub Actions يدوياً على HEAD الحالي ومراجعة artifacts.
- حدود غير مثبتة: NAT/STUN/TURN عام، أجهزة على شبكتين، same-session reconnect، مهلات 20/30 ثانية، Cloudflare Production.
  
# YGO Duel Origins — الفهرس المركزي الشامل للمشروع

## تحديث مثبت — 2026-11-27 / CI #544

- HEAD `e30a89fb6393c4fda4597f01b084240abd18b080` على فرع التدقيق.
- [CI #544](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619) كامل ناجح: Unit 855/855، Integration 119/119، Self-check، OCGCore Fuzz 100/100، CPU Benchmark، Production Build، Chromium Deck-top regression 12/12، Manifest، Message Matrix وArtifact upload.
- Fuzz: 70,586 snapshots؛ 6,991 Core/Projection chain links؛ 7,111 UID move checks؛ 2,856,506 projected-card checks؛ صفر chain/UID/field mismatch؛ 70,486/70,486 responses؛ صفر rejected/unanswered؛ 653 observed passcodes. 35 raw chain snapshot count differences لا تعني chain mismatch.
- CPU benchmark: 50 valid pairs؛ Hard 81/19، Normal 19/81، no draws؛ قياس داخلي محدود بالـdecks/seeds/runtime.
- Manifest: 3,208 IDs، 3,343 CDB rows، 2,683 Lua scripts، 3,183 exact CDB matches، 16 name-only unverified، 9 missing/unavailable؛ 775 source image refs، 3 local matches، 0 runtime art refs؛ 3,190 Arabic records و11 missing passcode matches.
- Matrix: 94 message types / 17 review_required (ليس عدد Bugs).
- Artifact [15192146169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619/artifacts/15192146169)، 855,201 bytes، SHA256 `b12499aa7a489c24e551a6848394b14432db9a4fadb180edbc8aade525175447`.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: 0 `: any` و0 `as any`; CI #544 اجتاز على آخر commit. تغييرات النوع test-only.
- PR #2 Open/Draft/Not merged؛ لا merge ولا تغيير main. لا يثبت CI #544 Android أو شبكات عامة/OAuth/Production أو كل البطاقات.
- Next: تدقيق nested card-row guards بعد الرجوع لتعريفات WASM الفعلية، ثم Core/Projection traces وReplay/Lockstep/Spectator.


**تاريخ الإنشاء:** 2026-11-26  
**المستودع:** https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-  
**الفرع:** `audit/engine-quality-roadmap-20261123`

> هذا سجل تأسيسي قابل للتحديث، وليس ادعاءً بأن كل commit أو مرحلة أو تكامل قد أعيد اختباره. كل معلومة تاريخية تبقى «بحاجة تحقق» إلى أن تُطابق مع مصدرها وسجل CI واختبارها.

## 1. لقطة المستودع

| البند | ما ظهر في الفحص | ملاحظة |
|---|---|---|
| Visibility | Private | بيانات GitHub المباشرة |
| Default branch | `main` | لا يعني أن فرع التدقيق مدمج |
| الفروع الظاهرة في لقطة 26 نوفمبر 2026 | `main`، `audit/engine-quality-roadmap-20261123`، `audit/r6-forensic-2026-11-22` | سجل تاريخي فقط؛ حُذفت الفروع الثانوية في 18 ديسمبر، ولا تمثل هذه القائمة الفروع الحالية |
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
3. `audit/r6-forensic-2026-11-22` — كان فرع تدقيق R6 في لقطة 26 نوفمبر؛ حُذف في 18 ديسمبر 2026. الإشارات اللاحقة إليه محفوظة للتاريخ فقط، ولا يُعد فرعاً موجوداً أو مصدراً تنفيذياً.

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

## 9. سجل تاريخي لمقارنات الفروع — غير صالح كحالة حالية

> **تنبيه تحديث 18 ديسمبر 2026:** حُذفت الفروع الثانوية وملفات المقارنة المستقلة. هذا القسم وما يليه من أسماء فروع وأرقام commits ونتائج CI خاصة بها محفوظ كسياق تاريخي فقط. لا توجد تلك الفروع الآن، ولا يجوز اعتبار نتائجها إثباتاً على #2 أو استخدامها كمصدر كود/اختبارات/أصول. أعد تنفيذ أي تحقق مطلوب على #2 الحالي.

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



## 16. تدقيق المراحل 0–48 وفق التقرير التجميعي الأصلي

تمت قراءة `docs/COMPLETE_PROJECT_AUDIT_AR.md` على فرع الجودة. يحتوي هذا التقرير فعلياً على جدول لكل رقم من 0 إلى 48، وتفاصيل CI للمراحل 49–76. لذلك نحدّث التصنيف السابق كما يلي:

### 0–18
- Phase 0: لا يوجد تقرير مستقل.
- 1–11 و14–18: مذكورة في أرشيفات سابقة بحسب Phase21، لكن لا تتوفر وثيقة مستقلة لكل مرحلة في الشجرة الحالية.
- 12 و13: توجد `REPAIR_NOTES_PHASE12.md` و`REPAIR_NOTES_PHASE13.md` في الأرشيفات التي يشير إليها التقرير؛ يجب التحقق من الملفات الأصلية ومحتواها عند استكمال الأرشيف.
- 15: تحسينات سحب/تنقل Deck editor موثقة لاحقاً، بما فيها pointerId والاتجاه وإلغاء pointercancel؛ لا تثبت كل أجهزة اللمس.
- 16: مشكلة تاريخية في وصول CPU difficulty إلى سياسة OCGCore الحية، ويقول التقرير إن Phase25 عالجت الربط مصدرياً.
- 17: غير متحقق لغياب دليل مستقل كافٍ.
- 18: تدقيق أرشيفي، لا تغيير مصدري واضح في التقرير.

### 19–48 — الفهرس الموثق
| المرحلة | المجال | نوع الدليل وحدوده |
|---:|---|---|
| 19 | Deck save، image cache، editor timers، OCGCore choices، audio/results/sorting | إصلاحات واختبارات مركزة؛ لا npm test/build رسمي في بيئة ذلك التقرير |
| 20 | sceneWait / BootScene | أثر مصدري في أرشيف المرحلة؛ لا تقرير مستقل |
| 21 | مراجعة عكسية للأرشيف 12–20 | 16/16 اختبارات مساعدة وNode syntax؛ Node22، دون npm test/build رسمي |
| 22 | sceneTween / LoadingScreen / DuelScene lifecycle | 15/15 focused tests؛ لا هاتف فعلي |
| 23 | Relay subscriptions/Nostr filters، Deck SEEN ordering، CARD_MAP/TOKENS prototype | اختبارات Node؛ لا Relay/Cloudflare حي |
| 24 | غير موجود كوثيقة مستقلة | Phase25 تشير إلى قاعدة سابقة؛ سجل مستقل ناقص |
| 25 | CPU difficulty إلى OCGCore policy | مصدر واختبارات policy؛ لم يكن WASM Runtime متاحاً في تلك الجولة |
| 26 | فصل Unit وIntegration | تنظيم scripts وpaths؛ npm الرسمي وWASM غير مشغلين حينها |
| 27 | card context في mandatory chains وCPU chain responses | مصدر؛ CPU response ظل heuristic |
| 28 | Worker/Accounts/D1/Relay limits/stats/headers | Local/mock tests؛ لا Cloudflare/D1/Discord/TURN حي |
| 29 | غير موجود كوثيقة مستقلة | Phase30 تشير لقاعدة مرحلة 29 |
| 30 | signed spectator challenge، catch-up/replay، overflow | Harness؛ لا Relay/WebRTC حي |
| 31 | PrivateRoom/Lockstep/peer reservation | Mock harness 9/9؛ لا WebRTC أو reconnect فعلي |
| 32 | watchdog بعد تعليق الصفحة | Harness 22/22؛ لا استعادة process مقتول أو state بعد crash |
| 33 | Prompt/Response contract validator | Harness 22/22 مع mock؛ لا WASM Runtime |
| 34 | تجميع مراجعة 30–33 | مصدر/harness؛ WebRTC وOCGCore الحقيقي وAndroid بقيت مفتوحة |
| 35 | Bundle/passcode/Lua path validation | 6/6 Node tests؛ لا npm test أو WASM |
| 36 | CDB fixed-width bounds وABI overflow/underflow | 8/8 و14/14 helper tests؛ npm test وWASM blocked |
| 37 | OCGCore download-body timeout/lifecycle cleanup | 17/17 focused tests وstrict typecheck helper؛ لا Runtime |
| 38 | غير موجود كوثيقة مستقلة | سجل مستقل ناقص |
| 39 | Token/Passcode classification | مصدر وUnit helper؛ لا كل Token effects |
| 40 | Counter source/Projection sync | Harness محدود |
| 41 | Equip/Target references | Harness محدود |
| 42 | Query Snapshot/Equip/Target/identity | Source/projection؛ لا WASM حي في الجولة |
| 43 | تنظيف Equip/Target relations | 17/17 Harness/Unit؛ لا live integration حينها |
| 44 | DRAW/locations/Snapshot | 21/21 Harness؛ لا Runtime |
| 45 | facedown identity/code=0 | 22/22 Projection harness؛ لا Core proof |
| 46 | shuffle hand/extra وUID | 28/28 Projection harness؛ لا npm test شامل |
| 47 | SHUFFLE_SET_CARD/SWAP/reordering | 38/38 Projection harness؛ لا npm test/typecheck شامل |
| 48 | long-press/touch movement | 14/14 isolated tests وhelper typecheck؛ لا Android handset |

### التفسير التاريخي
الاختبارات المركزة في هذه المراحل تثبت السلوك المحدد في harness أو helper، لكنها لا تتحول بأثر رجعي إلى إثبات WASM Runtime أو Browser أو WebRTC. يجب الحفاظ على هذا الحد حتى لو نجحت اختبارات أوسع في CI #464 لاحقاً.

## 17. خط أساس 21 نوفمبر — جولة نهائية قبل R6

وفق `docs/COMPLETE_PROJECT_AUDIT_AR.md` ومراجع `AUDIT_FINAL_REPORT.md` و`PROJECT_TEST_RESULTS.md` على فرع R6:
- أرشيف `YGODuelOrigins-audited.zip`، SHA-256: `2ad6a0d632d0ecd293422edba64bbf6c0d9c3de92003c3b9c336b39bfd5c3a14`.
- Node 24.22.3 / npm 11.19.1 / Linux x64.
- Unit 797/797؛ self-check 60 duel (34 P0، 26 P1، 0 draws)؛ OCGCore 19/19؛ integration 54/54؛ TypeScript noEmit PASS؛ production build PASS.
- Regression targeted 113/113.
- `npm run coverage` لم يكتمل: smoke شغّل 2,408 بطاقة تأثير، وFuzz 300 مبارزة، لكن التقرير الكامل توقف لغياب `game-data/online-cards.json`. هذه حالة BLOCKED جزئياً وليست PASS.
- `npm audit` و`npm audit --omit=dev` أظهرا صفر advisories وقتها، وليس ضماناً مستقبلياً.
- خمسة إصلاحات موثقة: DEF-01 trigger source zone recheck؛ DEF-02 حفظ Equip target UID؛ DEF-03 تثبيت properly بعد نافذة الإلغاء؛ DEF-04 حفظ UID مجهول في Deck editor؛ DEF-05 توحيد وثائق lobby مع constants.
- Browser E2E/touch/Android، WebRTC/ICE/STUN/TURN عبر شبكتين، Cloudflare/D1/Discord/OAuth بعيد، coverage report كامل، profiling طويل: غير منفذة في تلك الجولة.
- هذه الجولة خط أساس تاريخي سابق لـR6؛ لا تستبدل CI الأحدث.

## 18. R6 forensic branch — نتائج مستقلة لا تخلط بفرع الجودة

تمت قراءة:
- `audit/AUDIT_REPORT.md`
- `audit/ROOT_CAUSE_REGISTER.md`
- `audit/REGRESSION_LOG.md`

على الفرع `audit/r6-forensic-2026-11-22`. التقرير يذكر:
- Run 45020677899: نجاح بعد إصلاح إعداد الاختبار و8 إخفاقات locales وإضافة Flute scenarios أصلية؛ Unit 812، OCGCore integration 56، legacy self-check 60، legacy fuzz 50، OCGCore fuzz 50، build PASS.
- Run 45073638364 على commit `c963cc138877b749bf8f76f1309e9491c259d0d7`: 818 Unit و66 Integration ثلاث مرات، fuzz ثلاثة seeds لكل محرك/50 مبارزة لكل seed، Chromium smoke 28/28 مرتين دون page errors.
- Run 45090950067 على commit `4955863ca4733401d8e96bcc65b5775cd3ecaf47`: Unit 822 وIntegration 67 ثلاث مرات، build x3 وTypeScript PASS، Chromium 30/30 مرتين.
- Root-cause register يصنف Monster Reborn deck-editor refusal كسياسة banlist متوقعة (ليس عيب effect)، Flute/Lord of D./Blue-Eyes PASS لسيناريو محدد، optional-chain auto-pass كسلوك سياسة ثابت يحتاج مقارنة runtime، online disconnect غير مشخص، selection index validation patched، fixture issues corrected، CHAIN_DISABLED/CHAIN_SOLVED double resolve patched، Browser harness false failures corrected.
- هذه النتائج تخص فرع R6 وcommitsه؛ لا تعني أنها موجودة في main أو فرع الجودة. يلزم مقارنة source commits قبل نقل أي حكم أو إصلاح.
- التقرير نفسه يقول إن Android، public multiplayer، WebRTC/TURN، offline cold start، exhaustive effects/coverage ما زالت مفتوحة.

## 19. CI #464 — تحقق مباشر للوظيفة والـartifact

بمطابقة التقرير التجميعي مع GitHub Actions:
- Run ID `45821897334`، run #464، Commit `8b2f9cc37502589a62f995197fa959c0dbaa7c40`.
- Job ID `139915998110`: `Node 24 · OCGCore · CPU · build · manifest`، completed/success.
- جميع الخطوات الـ16 الأساسية نجحت: checkout، Node24، locked deps، OCGCore prepare، unit، self-check، OCGCore/duel integration، seeded prompt fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser regression، manifest، message/prompt matrix، artifact upload.
- Artifact `card-coverage-manifest`: ID `15117703982`، الحجم 855,189 bytes، SHA-256 `f0d665e3dcc3d71abaa038bf4736a775c4b35854695392b68ab7aaa1fb5e931d`، أنشئ 2026-11-26 12:44:36 UTC، انتهاء 2026-12-10 12:44:36 UTC.
- Commit #464 هو `test(ocgcore): scope draw baseline to Dark Hole regression`. Diff يزيل متغيرين غير مستخدمين من اختبار summon ويعرّف baseline Tomato counts في اختبار Dark Hole الصحيح. التغيير اختبار فقط.
- CI #464 يؤكد 841 Unit، 60 Self-check، 118 Integration، Fuzz 100 مبارزة، 70,486/70,486 prompt responses، 70,586 snapshots، 6,991/6,991 active chain links، 7,111 UID checks، 2,856,506 projected-card checks، CPU 100/100، Browser E2E 12/12، Build وmanifest/matrix.
- CPU Hard 81-19 مقابل Normal 19-81 في 100 مباراة/50 زوجاً؛ benchmark داخلي ولا يثبت قوة استراتيجية عامة.
- 35 raw-history differences معروفة؛ 0 chain mismatch و0 UID mismatch في العينة.
- Browser E2E على Chromium/Canvas 1440×900، 12/12، pageErrors=[]؛ بعض Projection markers مزروعة.
- Manifest: 3,208 unique IDs؛ 3,343 CDB rows؛ 2,683 Lua scripts؛ 3,183 exact؛ 16 name-only؛ 9 missing/unavailable؛ 775 image refs و3 local image matches.
- لا يوجد في هذا الدليل إثبات Android/WebView أو Offline cold start أو public WebRTC/TURN أو Cloudflare/D1/OAuth.

## 20. تصحيح سجل أحدث CI

التقرير `docs/COMPLETE_PROJECT_AUDIT_AR.md` كان يصف CI #464 على أنه أحدث تشغيل عند وقت كتابته. سجل المحادثة الأحدث ذكر CI #468، لكن لم نستخرج metadata الخاصة به مباشرة حتى الآن. لذلك:
- #464 مثبت مباشرة بتفاصيل الوظيفة والـartifact.
- #468 مرشح أن يكون أحدث، لكنه **بحاجة تحقق مباشر**.
- لا تستخدم عبارة «أحدث CI هو #464» دون تاريخ/وقت snapshot.
- لا تستخدم #468 كنتيجة ناجحة حتى نثبت run ID وcommit وjobs وsteps.


## 21. حدود استخراج تاريخ Git وتشغيلات Actions

- GitHub commit search في هذه الجولة أعاد 3 commits فقط على مستوى البحث المتاح: `dea523b...` و`0fcd23e...` و`ce20a1e...`. هذه النتيجة **لا تمثل تاريخ فرع التدقيق** ولا يجوز استخدامها كإحصاء كامل للـcommits.
- GitHub compare أعاد 501 ahead لفرع الجودة و157 ahead لفرع R6، مع حدود/قص في بيانات المقارنة. يلزم endpoint paginated أو clone محلي حتى نحصي كل commit بدقة.
- بحث الملفات عن CI #468 وrun-id ضمن نطاق المستودع الافتراضي لم يعطِ نتيجة. هذا لا ينفي وجود التشغيل؛ لأن سجل Actions ليس بالضرورة مفهرساً في code search.
- أدوات Actions المتاحة في هذه الجولة تسمح بجلب Jobs/Artifacts لتشغيل معلوم، لكنها لم توفر list-all-runs paginated. لهذا لا يمكن الادعاء أن كل تشغيلات CI قد أُحصيت.
- لا يوجد في هذه الجولة تشغيل npm أو build محلي؛ جميع أرقام الاختبار أعلاه من سجلات وتقارير CI التاريخية.
- الاستكمال الدقيق يحتاج إما endpoint GitHub Actions runs paginated/صلاحية مناسبة أو clone كامل للمستودع والفروع، مع حفظ SHA ووقت الاستنساخ. لا تُستبدل هذه الفجوة بالتخمين.



## 22. تحديث المقارنة المباشرة بتاريخ 2026-11-26

أُعيد تشغيل GitHub compare بعد تحديثات الجرد، لذا زادت الأرقام مقارنة باللقطة السابقة (لأن commits الجرد نفسها أضيفت إلى فرع الجودة):

| المقارنة | Ahead | Behind | ملفات compare المعادة | إضافات | حذوفات |
|---|---:|---:|---:|---:|---:|
| main → audit/engine-quality-roadmap-20261123 | 504 | 2 | 73 | 18,863 | 120 |
| main → audit/r6-forensic-2026-11-22 | 157 | 2 | 50 | 2,867 | 93 |

- Merge base لكلا الفرعين: `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`.
- main HEAD في المقارنة: `dea523b07dc69c222358606f8c5887d98094d956`.
- ملفات PR #2: 73 ملفاً؛ منها 28 تقرير مرحلة بالضبط `AUDIT_PHASE49_AR.md` حتى `AUDIT_PHASE76_AR.md`.
- توزيع ملفات PR #2: 36 وثيقة/Markdown، 20 `src/`، 11 tests، 4 scripts، workflow واحد، وملف آخر واحد.
- الأرقام السابقة 501/2 كانت لقطة قبل commits الجرد؛ الرقم الحالي 504/2 هو لقطة المقارنة بعد commits الجرد. لا تخلط هذه الزيادة مع مراحل هندسية جديدة.

## 23. فهرس مواضيع المراحل 49–76 بعد قراءة عناوينها وأقسامها الأولى

| المرحلة | الموضوع / الدليل المحوري | الحدود التي يجب إبقاؤها ظاهرة |
|---:|---|---|
| 49 | خط أساس البيانات والاختبارات: Unit 816، Self-check 60، Integration 55، Build | لقطة CI واحدة؛ الفرع غير مدمج |
| 50 | تحسين CPU وMessage Matrix: Unit 817، Integration 57، Matrix 94 نوعاً/24 للمراجعة | أرقام Matrix تغيرت لاحقاً؛ لا تعامل review count كـbugs |
| 51 | الفصل بين CHAIN_DISABLED وCHAIN_NEGATED | تحقق CI على فرع التدقيق؛ لم يدمج |
| 52 | REMOVE_CARDS وترتيب المواقع التنازلي وحماية UID وعلاقات Equip/Target | يظل Snapshot Core مرجع المصالحة |
| 53 | CONFIRM_EXTRATOP وكشف Extra Deck للطرف المستهدف فقط | لا يساوي كشف Deck-top العام |
| 54 | خط أساس OCGCore: الردود، field state، chains، CPU | قياسات WASM ومبارزات محددة |
| 55 | تصحيح Chain counters، اختبار رابطين، خطة قياس Android | الخطة ليست اختبار Android فعلياً |
| 56 | CPU Book of Moon، دورة إبطال السلسلة، Solemn Judgment، 100 مباراة | benchmark داخلي لا يثبت استراتيجية عامة |
| 57 | Runtime Prompts وChains وUID؛ 834 Unit، 66 Integration، 100 Fuzz | coverage عينة سيناريوهات وليست exhaustive |
| 58 | سلسلة رباعية وCounter Trap costs | سيناريوهات أصلية محددة |
| 59 | Shrink في Damage Step عبر سكربت Project Ignis الأصلي | بطاقة وسيناريو محددان |
| 60 | Rush Recklessly في Damage Step عبر السكربت الأصلي | بطاقة وسيناريو محددان |
| 61 | Chain precision، Equip/Target، SORT_CHAIN؛ 834 Unit، 73 Integration | التقرير طويل؛ يجب حفظ كل حدود العينة |
| 62 | اختيار Fusion Target في CPU مع Power Bond | يثبت قصور اختيار الهدف الأول في حالة Deck Zane، لا كل Fusion |
| 63 | اختيار عدد مواد Chimeratech Overdragon مع Power Bond | فجوة منفصلة عن اختيار Fusion target |
| 64 | حفظ Time Wizard وفق قيمة الملعب | heuristic قرار CPU؛ لا يغير قواعد البطاقة |
| 65 | حفظ مورد Once-per-Turn في Deck Aster؛ Doom Lord بديل | Cyberdark Chimera غير مدعوم في catalog؛ نقص بيانات لا bug CPU |
| 66 | قرار Lava Golem في Deck Marik؛ CI #384 ثم إعادة تحقق #389 | اختبارات #379–#383 فشلت بسبب test driver/Prompt capture، لا تعاملها وحدها كفشل إنتاجي |
| 67 | Mixed Mandatory/Optional triggers عبر scripts أصلية | PointEvent واحد، مجموعة بطاقات محددة |
| 68 | P1-02 chain snapshot مقابل projection | Fuzz فقط؛ اختلاف عدد الروابط الخام ليس تلقائياً bug لأن Adapter يحتفظ بسجل الروابط المحلولة |
| 69 | DECK_TOP Runtime مع Deck reversal | Regression Integration وتوثيق؛ لا تغيير إنتاجي في هذه المرحلة |
| 70 | DECK_TOP projection ودورة حياة الكشف | إغلاق Adapter/Projection/Phaser source path؛ Browser visual مستقل بقي بحاجة تحقق وقت التقرير |
| 71 | Browser/Phaser visual E2E لـDECK_TOP | 12/12 Chromium على 1440×900؛ لا يثبت Android أو كل المتصفحات |
| 72 | SELECT_DISFIELD مع Ground Collapse الأصلية | Runtime case واحدة، لا كل Duel.SelectDisableField |
| 73 | SELECT_COUNTER مع Armor Exe الأصلية | مصدران Magical Marionette؛ سيناريو محدد |
| 74 | ANNOUNCE_RACE عبر The Regulation of Tribe الأصلية | Dragon/count=1؛ لا كل الخيارات/البطاقات |
| 75 | ANNOUNCE_NUMBER عبر Wall of Revealing Light الأصلية | اختيار 2000؛ حالة واحدة |
| 76 | SELECT_SUM عبر The Puppet Magic of Dark Ruler الأصلية | مجموع 6 بتركيبات 4+2 و3+3 ورفض 4+3؛ لا كل قيود SELECT_SUM |

**النتيجة:** توثيق 49–76 ليس مجرد عدد 28؛ لدينا الآن فهرس موضوعي لكل تقرير. ما زالت مطابقة كل مرحلة بكل commit وملفات التغيير والـCI تحتاج استخراجاً مستقلاً؛ التقرير نفسه قد يذكر أكثر من commit/run، ولا يجوز اعتبار عنوان المرحلة بديلاً عن هذه المطابقة.

## 24. مراجعة أولية لمخاطر تغييرات PR #2 من patches الفعلية

تم جلب patches من PR #2 للملفات الإنتاجية والاختبارات التالية: `src/ocgcore/duel.ts`, `src/ocgcore/choices.ts`, `src/ocgcore/cpuPolicy.ts`, `src/engine/duel.ts`, `src/scenes/DuelScene.ts`, `package.json`.

### نقاط إيجابية ظاهرة في patch
- `choices.ts`: إضافة تحقق uniqueness وحدود indices لعدة Prompt types؛ هذا يحمي من تكرار index وخروجه عن حدود الخيارات.
- `duel.ts`: التمييز بين disabled chain links وnegated chain links؛ وإدارة Pending Summon بحيث لا يعامل summon attempt كأنه summon success قبل *_SUMMONED.
- `DuelScene.ts`: تحرير Texture refs عند إخفاء وجه البطاقة؛ تقليل prefetch لكامل Deck؛ إضافة عرض Deck-top المعلن فقط وفق visibility metadata.
- `package.json`: إضافة أوامر audit/manifest وOCGCore benchmark وbrowser E2E.

### مراجعات مطلوبة قبل اعتبار التغييرات خالية من المخاطر
1. **ANNOUNCE_CARD وخصوصية Deck:** `cpuAnnounceOptions` يبني المرشحين من `this.decks[opp(side)]`، أي Deck الخصم بالنسبة إلى CPU، ثم يقيّمهم باستخدام card data. يجب إثبات أن إتاحة deck list للـCPU مقصودة ضمن قواعد/تصميم اللعبة ولا تمنح CPU معرفة سرية لا يملكها اللاعب؛ إذا كانت Deck lists مخفية، فهذا مسار معلومات جانبية يجب تعديله أو توثيق سبب السماح به. لا نسجل Bug نهائياً قبل فحص نموذج الخصوصية.
2. **Fallback candidates:** عند عدم وجود مرشحين من Deck الخصم، يستخدم fallback كل `rows` في catalog. يلزم اختبار قانونية هذا السلوك مع Core، والتأكد من أن الاختيار لا يخرق حدود بطاقة الإعلان أو يعطي CPU استراتيجية غير متوقعة.
3. **CPU heuristics:** regex على نص البطاقة الإنجليزية وعتبات ثابتة (مثل 1800 ATK و1000 LP) قد تفشل مع نصوص غير إنجليزية أو بطاقات ذات تأثيرات غير مصنفة. يجب اختبار false-positive/false-negative على Decks ولغات متعددة؛ هذه heuristics لا تعادل محرك قواعد.
4. **Fusion score:** تقدير ATK/عدد الهجمات يعتمد على regex ونص البطاقة؛ يلزم إثبات تغطية صيغ النص الفعلية ومواد Fusion، وعدم تفضيل وحش خطأ بسبب parsing غير مطابق.
5. **Deck-top visibility:** يجب إثبات lifecycle لكل رسائل كشف/إلغاء/خلط/نقل/سحب، مع تحقق spectator وopponent وowner، وعدم كشف إلا placeholder الصحيح. وجود 12/12 Browser tests يغطي حالات مصممة وليس كل تسلسلات الرسائل.
6. **Texture release:** تحقق من عدم تحرير Texture ما زال مستخدماً بواسطة Sprite أخرى، ومن عدم حدوث flicker أو race عند تبديل الوجوه أو تكرار البطاقات ذات ID واحد.
7. **Prompt validation:** تأكد من اختلاف عقد SELECT_TRIBUTE عن SELECT_CARD وSELECT_SUM وSELECT_UNSELECT_CARD؛ لا تفرض قواعد عامة على Prompts تختلف semantics الخاصة بها. يلزم اختبار حدود min/max/cancel/mandatory/ordered والـBigInt.

هذه نقاط مراجعة هندسية مستخرجة من patch، وليست أخطاء مثبتة. يجب ربط كل نقطة باختبار أو قرار تصميم قبل إغلاقها.

## 25. الخطوات المتبقية ذات الأولوية

- [ ] فحص CI #468 مباشرة: run ID، commit SHA، jobs، steps، artifacts؛ لا يوجد إثبات مباشر له بعد.
- [ ] استخراج commit-by-commit history للفروع 504/157؛ أداة compare تعطي count وملفات فقط ولا تعيد كل commits.
- [ ] مطابقة تقارير المراحل 49–76 مع commits وruns الفعلية لكل تقرير، خاصة الأرقام المتعددة داخل Phase 66 وما بعدها.
- [ ] مراجعة جميع 73 patch في PR #2، لا الاكتفاء بعينة الملفات الستة.
- [ ] مراجعة source/test changes في فرع R6 ومطابقتها مع الجودة، مع تمييز ما هو موجود في الفرعين وما هو خاص بأحدهما.
- [ ] حل أسئلة CPU deck knowledge/ANNOUNCE_CARD والـheuristics أعلاه.
- [ ] جلب artifacts المهمة وتحليل محتواها، لا الاكتفاء باسم artifact والحجم وdigest.
- [ ] إعادة تشغيل الاختبارات على HEAD الحالي في بيئة معزولة، إن توفرت؛ لا تُنسب نتائج CI التاريخية إلى تشغيل حالي.
- [ ] لا تغييرات في main ولا merge ولا deploy ولا live integrations دون إذن صريح.



## 26. مراجعة وصف PR #2 نفسه — مصدر توثيق قديم

أعيد جلب وصف PR #2 مباشرة. الوصف لا يزال يعرض خط أساس أقدم:
- Unit 817/817.
- Self-check 60.
- OCGCore/Integration 57/57.
- Matrix 94 نوعاً و24 للمراجعة.
- Run 45203501858.

هذه الأرقام صحيحة بوصفها لقطة CI القديمة للمرحلة 50، لكنها **ليست أحدث حالة** في سلسلة المراحل؛ تقارير لاحقة وCI #444/#449/#464 تسجل أرقاماً أعلى، منها Integration 116–118 في التشغيلات اللاحقة. لذلك:
- وصف PR الحالي غير متزامن مع أحدث نتائج الفرع.
- لا تستخدم وصف PR كـCurrent Status.
- ينبغي تحديث وصف PR بعد إكمال المراجعة، مع إبقاء PR Draft وعدم تحويله أو دمجه.
- قائمة "ما لم ينجز" في وصف PR هي قائمة تاريخية؛ يجب مقارنتها مع تقارير المراحل 70–76 قبل إعادة استخدامها.

## 27. استنتاجات من مطابقة تقارير المراحل المتأخرة

- Phase 66 توثق أن CI #379–#383 فشلت بسبب test driver/التقاط Prompt، ثم استقر الاختبار على عقد Core الفعلي `SELECT_UNSELECT_CARD` ونجح #384 وأعيد التحقق #389. هذا مثال واضح على ضرورة تصنيف فشل Harness منفصلاً عن فشل Runtime production.
- Phase 68 لا تعتبر اختلاف `field.chain.length` عن سجل Adapter وحده Bug؛ لأن Adapter يحتفظ بروابط محلولة تاريخياً حتى CHAIN_END. يجب اعتماد تعريف موحد لـactive links قبل الحكم على mismatch.
- Phase 69 كان Regression/Integration وتوثيقاً دون تغيير إنتاجي؛ لا تسجل كل مرحلة كإصلاح كود.
- Phase 70 أغلقت مسار DECK_TOP على مستوى Adapter/Projection/Phaser، لكن التقرير كان يذكر أن الفحص البصري المستقل لا يزال غير متحقق.
- Phase 71 أضافت 12/12 Browser assertions على Chromium 1440×900؛ هذا يسد فجوة محددة، ولا يثبت Android أو Safari أو الأجهزة الضعيفة.
- Phase 72–76 تضيف أدلة Runtime حقيقية لخمس عائلات Prompt: SELECT_DISFIELD، SELECT_COUNTER، ANNOUNCE_RACE، ANNOUNCE_NUMBER، SELECT_SUM. لا تزال كل عائلة مثبتة بسيناريو بطاقة/سكربت واحد أو مجموعة صغيرة، وليست exhaustive coverage.

## 28. ملخص مراجعة نطاق PR #2

| طبقة | تغييرات مرصودة في PR | مراجعة لازمة |
|---|---|---|
| OCGCore Adapter | Prompt validation، chain disabled/negated، pending summon، remove cards، deck-top identity | ترتيب الرسائل، الحالات المتزامنة، UID cleanup، source-of-truth reconciliation |
| CPU | ANNOUNCE_CARD candidate scoring، chain response heuristics، fusion target/material scoring، LP preservation | privacy of opponent deck knowledge، legal options، false positives، multilingual card text |
| Phaser | deck-top rendering، texture release، lazy texture loading | texture ref lifecycle، spectator privacy، visual regressions |
| Data/manifest | Card manifest وOCG message matrix | exact passcode/script mapping، legacy records، licensing |
| Tests | Runtime prompt cases، fuzz، browser E2E، CPU benchmark | لا تعمم نتائج عينة إلى كل البطاقات أو كل السيناريوهات |
| CI | Node24 locked install، OCGCore preparation، tests/build/browser/manifest | لا يثبت Cloudflare production أو WebRTC/TURN/OAuth أو Android |



## 29. استكمال فحص سجل GitHub Actions — CI #468 و#474 (تحقق مباشر)

تم الوصول إلى سجل Actions عبر واجهة GitHub REST مباشرة، لا عبر البحث النصي المحدود. أعاد سجل التشغيلات `total_count=615` وقت الفحص، والصفحة الأولى تضمنت التشغيلات الأحدث. بذلك أُغلقت فجوة "هل CI #468 موجود؟" التي كانت مفتوحة في القسم 21.

### CI #468 — نجاح حقيقي، run ID 45838983233

- Run number: **468**.
- الحالة: completed / success.
- الفرع: `audit/engine-quality-roadmap-20261123`.
- Head SHA: `0bc52ba7c7966cf3aaf4252ed4e2fa45af15876b`.
- وقت الإنشاء: 2026-11-26 14:26:10 UTC؛ الاكتمال: 14:30:10 UTC.
- Job: `139975474875`, اسمها `Node 24 · OCGCore · CPU · build · manifest`.
- جميع الخطوات الأساسية 1–16 نجحت: Checkout، Node24، locked dependencies، pinned OCGCore data، Unit، Self-check، Integration، Prompt/Response Fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top regression، Card manifest، Message/Prompt matrix، ورفع artifact.
- البيئة: Ubuntu 26.04.1، Node 24.22.3، npm 11.19.1.
- `npm ci`: 0 vulnerabilities في ذلك التشغيل؛ ظهر تحذير npm install-scripts بشأن esbuild@0.28.2 وعدم اعتماد postinstall ضمن allowScripts. لا يساوي ذلك فحصاً أمنياً شاملاً أو موافقة تلقائية على السكربت.
- Unit: 841/841.
- Self-check: 60 مباراة؛ P0=34، P1=26، draws=0، متوسط 12.7 دور.
- OCGCore/Integration: 118/118.
- Fuzz: 100/100 مبارزة؛ 70,486 رد Prompt مقبول؛ 70,586 field snapshots؛ 6,991 Core chain links و6,991 projected active chain links؛ 7,111 UID move identity checks؛ 2,856,506 projected-card checks؛ 0 chain snapshot mismatches و0 UID identity mismatches و0 field-state mismatches.
- CPU benchmark: 100/100 مباراة مكتملة؛ Hard فاز 81 وخسر 19، Normal فاز 19 وخسر 81؛ المقعد الأول متوازن 50/50. هذا benchmark داخلي على deck/pairing/seed المحددة، وليس قياساً عاماً لمستوى CPU ضد لاعبين.
- Browser: Phaser Deck-top regression passed على Chromium؛ `pageErrors=[]`، وعدد assertions 12 في تقرير الاختبار.
- Manifest: 3,208 cards؛ 3,183 exact CDB passcode matches؛ 16 name-only؛ 9 missing/unavailable؛ 2,683 Lua scripts؛ 3 local image matches؛ `ocgcore_fuzz_observed=650`. تحذير التقرير نفسه: fuzz-observed يتضمن queried engine zones وقد يشمل hidden engine state، ولا يمثل بطاقات يراها اللاعب ولا يثبت صحة سلوك كل بطاقة.
- Artifact: `card-coverage-manifest`, ID `15127138610`, size 855,190 bytes، SHA-256 `67b96188e266b5673e15d7b803e0a1fde8a0f9c8ea8145f216616acb12b47fe3`, expiry 2026-12-10 14:30:06 UTC.

**تمييز مهم:** Head commit الخاص بـ#468 هو `0bc52ba...`، وهو تعديل توثيقي فقط في `docs/COMPLETE_PROJECT_AUDIT_AR.md` بعنوان "correct sampled CI failure log references". لا يحتوي تغييراً في كود اللعبة أو الاختبارات. لذلك #468 يثبت أن بوابات CI نجحت على الشجرة المدمجة لذلك الـPR، لكنه ليس مرحلة إصلاح إنتاجية جديدة.

### CI #474 — أحدث تشغيل مباشر وجدناه في سجل Actions

- Run number: **474**, ID `45868310425`.
- الحالة: completed / success.
- Head SHA: `47218b1b4d34549f36dd0b70f90f03d1ec8aaa9`.
- بدأ 2026-11-26 17:30:30 UTC واكتمل 17:33:24 UTC.
- Job ID `140076870334`; جميع الخطوات الأساسية 1–16 نجحت.
- أعاد التشغيل نتائج: Unit 841/841؛ Self-check 60 مباراة (34 P0، 26 P1، 0 تعادل)؛ Integration 118/118؛ Fuzz 100 مباراة؛ 70,486 accepted responses؛ 70,586 snapshots؛ 6,991 chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ 0 mismatch gates؛ CPU 100/100؛ Browser Deck-top passed و`pageErrors=[]`.
- Artifact `card-coverage-manifest`: ID `15142350341`, 855,193 bytes، SHA-256 `768a910ed4cdc5d87ca79d8d135bd55e563ff96eb49a82d416e1fee9b497f0e0`, expires 2026-12-10 17:33:20 UTC.
- Head commit `47218b1...` يضيف فقط `AUDIT/PROJECT_INVENTORY.md`؛ لا يغير كود اللعبة أو الاختبارات.

### سجل التشغيلات المتداخلة 465–474

| Run | Run ID | Head SHA | النتيجة | ملاحظة |
|---:|---|---|---|---|
| 465 | 45837156142 | 1e9d1e5624c99eda283a8d751640f00df52e6197 | cancelled | commit توثيقي فقط |
| 466 | 45837742130 | 0b999e5c58a64f7ff100646f676c81c6281c21d8 | success | commit توثيقي فقط؛ بوابات كاملة |
| 467 | 45838863185 | 0b12e68e0662a7500f3bc2f6274c3c66159eba36 | cancelled | commit توثيقي فقط |
| 468 | 45838983233 | 0bc52ba7c7966cf3aaf4252ed4e2fa45af15876b | success | موثق أعلاه |
| 469 | 45867466348 | f730481bfa56b3688a5360c94581fcd629e676a1 | cancelled | إنشاء/تحديث ملف الجرد |
| 470 | 45867572929 | 4fb946c30f0c3702ff9943bc0d16c8f4dcbda4b1 | cancelled | تحديث ملف الجرد |
| 471 | 45867872600 | f72224833f0c50b2c1d6ebc287814e56125a1c03 | cancelled | تحديث ملف الجرد |
| 472 | 45867908743 | fd7ab01c1c1b24732e4e9ba7f1b544ad57ee6a6f | cancelled | تحديث ملف الجرد |
| 473 | 45868238174 | f810c09b81c87a2b9b3b55c2f27f01485ed035ef | cancelled | تحديث ملف الجرد |
| 474 | 45868310425 | 47218b1b4d34549f36dd0b70f90f03d1ec8aaa9 | success | آخر تشغيل؛ موثق أعلاه |

عمليات الإلغاء في هذه المجموعة تتزامن مع دفع commits متقاربة على نفس PR؛ لا تعاملها كفشل اختبارات. Run #474 هو آخر تشغيل مرئي في الصفحة الأولى وقت الفحص، وليس ادعاءً أن هذا سيظل أحدث تشغيل لاحقاً.

### آخر commit غير توثيقي اجتاز البوابات

- CI #464 شغّل commit `8b2f9cc37502589a62f995197fa959c0dbaa7c40`.
- عند جلب commit مباشرة، كان التغيير الوحيد `tests/integration/ocgcore-runtime-gaps.test.ts`: نقل متغيري `chainEndCount` و`startingTomatoCounts` إلى نطاق اختبار Dark Hole الصحيح وإزالة متغيرين غير مستخدمين من اختبار summon.
- لم يتغير كود الإنتاج في هذا commit.
- commits #465–#474 التي تم فحصها بعده كلها تغييرات توثيقية، باستثناء أن التشغيلات اللاحقة أعادت تشغيل CI كاملاً على merge ref للـPR.
- لذلك لا نخلط بين "أحدث CI ناجح" (#474) و"أحدث تعديل إنتاجي/اختباري في المنطق"؛ أحدث تعديل اختبار معروف في هذه السلسلة هو #464، بينما أحدث كود إنتاجي كان أسبق ويجب استخراجه من commit history التفصيلي.

### دلالات مهمة من Logs #468/#474

- ظهرت تحذيرات Vite حول JSON import في `vite.config.ts` وخيارات configLoader، وتحذير chunks أكبر من 500KB؛ البناء نجح لكن التحذيرات لم تختفِ.
- ظهرت تحذيرات deprecation لـ`punycode` و`url.parse()`، وتحذير Actions بأن checkout/setup-node/upload-artifact ما زالت تستهدف Node20 بينما يتم إجبارها على Node24. هذه أعمال صيانة CI/dependencies مستقبلية وليست failures في هذا التشغيل.
- سجل Fuzz يتضمن حالات chain session لم تصل إلى CHAIN_END في بعض المبارزات؛ لا ينبغي إسقاط هذا التشخيص من الجرد لمجرد أن gates الخاصة بالمقارنة ونجاح المبارزات كانت PASS. يلزم مراجعة سجلها وسياق نهاية المبارزة إن كان ذلك يؤثر على replay/واجهة المستخدم.

## 30. تحديث حالة الإثبات بعد العثور على CI #468 و#474

- **CI #468: تم التحقق مباشرة، PASS.**
- **CI #474: تم التحقق مباشرة، PASS، وهو أحدث تشغيل تم رصده في صفحة Actions الأولى.**
- **آخر Unit/Integration في #474: 841/841 و118/118.**
- **لم يثبت بعد:** تشغيل هذه الاختبارات محلياً من بيئة المستخدم الحالية؛ التكامل الفعلي عبر Relay/WebRTC/TURN/Cloudflare/Discord OAuth؛ Android حقيقي؛ تغطية سلوكية شاملة لكل البطاقات؛ ومراجعة جميع commits/patches.
- **PR #2 ما زال Draft وغير مدمج إلى main** وفق آخر حالة سبق التحقق منها؛ لم يتم أي merge أو نشر ضمن هذه الجولة.


## 31. تدقيق patches إضافية من PR #2 — scripts وtests وCPU benchmark

تمت مراجعة patches مباشرة للملفات:
- `scripts/cardManifest.ts`
- `scripts/cardManifestHelpers.ts`
- `scripts/ocgMessageMatrix.ts`
- `scripts/test-browser-e2e.mjs`
- `tests/ocgFuzz.ts`
- `tests/ocgCpuBenchmark.ts`
- `tests/engine/cpuPolicy.test.ts`
- `tests/engine/choices.test.ts`
- `tests/engine/cardTextureCache.test.ts`
- `tests/integration/deck-top-lifecycle.test.ts`
- `package.json` و`.github/workflows/quality-gates.yml`.

### أ. قيود "لا any" — مخالفة موثقة في الملفات المضافة

عُثر على استخدامات صريحة لـ`any` في إضافات PR، وهي تتعارض مع ضابط المشروع الذي يمنع `any` لإخفاء ضعف الأنواع:

| الملف | أمثلة مثبتة في patch |
|---|---|
| `scripts/cardManifest.ts` | `readJson(...): any`; و`card: any` في evidence parsing |
| `tests/ocgFuzz.ts` | `Record<string, any>`، `Array<any>`، وcallbacks بمعاملات `any` |
| `tests/integration/deck-top-lifecycle.test.ts` | `any[]`، `duel as any`، رسائل `any`، `actions: any[]`، و`makeNetwork(seed) as any` |

لم أجد `@ts-ignore` أو `@ts-nocheck` أو `eslint-disable` في الأسطر المضافة لهذه الملفات الخمسة التي فُحصت؛ هذا ليس مسحاً لكل الملفات الـ73. وجود `any` لا يثبت وحده عيب Runtime، لكنه مخالفة مباشرة لقواعد المراجعة التي طلبها صاحب المشروع، ويجب استبداله بـ`unknown` مع type guards أو أنواع OCGCore الفعلية قبل اعتماد PR.

### ب. CPU benchmark — تفسير النتيجة بدقة

ملف `tests/ocgCpuBenchmark.ts` يصرح في التقرير نفسه بأن:
- Hard وNormal يستخدمان نفس one-ply heuristic.
- Hard يزيل judgement noise فقط؛ Normal يضيف noise تقريبية +/-120.
- لا يوجد tree search ولا تخطيط متعدد الأدوار.
- المقارنة على character decks داخل المشروع، مع تبديل المقاعد وseed مشتركة لكل زوج.
- لا توجد مقارنة مع WindBot أو EDOPro أو بشر.

لذلك نتيجة 81–19 في CI #468/#474 تقيس الفرق بين نسختين من إعداد heuristic الحالي في benchmark محدد؛ لا يصح وصفها بأن Hard يملك "ذكاء استراتيجياً عميقاً" أو أنه يتفوق على لاعبين/محركات أخرى.

### ج. Browser E2E — نطاق الاختبار أضيق من Runtime

`scripts/test-browser-e2e.mjs` يشغّل Vite والتطبيق الحقيقي وPhaser DuelScene داخل Chromium، لكنه يزرع `deckTopPublic` و`deckTopVisibility` يدوياً داخل Projection أثناء الاختبار. التقرير يصرح أن:
- رسائل Core وpayload مغطاة في Integration منفصل.
- Browser test يختبر رؤية البطاقات والـTextures على المشهد الفعلي.
- لا يختبر بنفسه كل انتقالات Core/Projection الحية.

هذا اختبار بصري مفيد، لكنه لا يثبت وحده أن كل تسلسل DECK_TOP الحقيقي سيُعرض كما ينبغي؛ يلزم إبقاء Integration وBrowser كدليلين منفصلين ومتكاملين.

### د. Card manifest — جودة البيانات وحدود الاستدلال

- السكربت يميز بين CDB passcode match وname-only match؛ وهذه نقطة صحيحة تمنع ربط سكربت بطاقة أخرى لمجرد تطابق الاسم.
- `classifyLuaCoverage` يفرق بين Normal monsters وTokens وحالات missing؛ يجب أن تبقى الحالات غير المطابقة غير محسومة لا أن تُصنف تلقائياً كـMissing Lua.
- `testNameMentioned` يبحث عن اسم البطاقة محاطاً بعلامات اقتباس مفردة/مزدوجة في نص الاختبارات؛ هذا heuristic وقد يفوّت أسماء تُبنى ديناميكياً أو في constants، لذلك لا يساوي تغطية سلوكية.
- `normalizeName` يزيل كل ما ليس ASCII alphanumeric؛ يصلح لمقارنة أسماء إنجليزية بسيطة، لكنه قد يدمج أو يفقد معلومات في الأسماء متعددة اللغات. يجب ألا تستخدم نتيجة name-only كدليل هوية.
- `readJson` يمسك أخطاء القراءة/parsing ويرجع undefined؛ ينبغي أن يميز التقرير بين ملف غير موجود وملف موجود لكنه malformed كي لا تُخفى أخطاء artifacts/coverage.

### هـ. OCGCore Adapter / Deck-top — نقاط جيدة ونقاط يجب اختبارها

نقاط جيدة ظاهرة:
- فصل `CHAIN_DISABLED` عن `CHAIN_NEGATED` وتأجيل نتيجة الواجهة إلى `CHAIN_SOLVED`.
- تأجيل حدث summon/ritual/fusion حتى وصول `*_SUMMONED` بدلاً من معاملة محاولة الاستدعاء كنجاح قبل نافذة الإلغاء.
- `REMOVE_CARDS` يحذف مواقع الـPile بترتيب sequence تنازلياً وينظف UID والعلاقات.
- رسائل `CONFIRM_EXTRATOP` تعامل ككشف خاص للاعب المستهدف، بينما `CONFIRM_DECKTOP` عام.
- Deck-top identity تُزال عند DRAW/MOVE/SHUFFLE، مع الاحتفاظ بالبطاقة الفردية face-up حيث يلزم.

اختبارات متابعة:
1. اختبار حالات متعددة متزامنة لـPendingSummons، وSummon negation، ثم Special/Flip summon في نفس batch، مع التأكد أن لا تُرسل UI events للـattempt الملغى.
2. اختبار إزالة عدة بطاقات من نفس Pile مع UID/Equip/Target/Chain Targets references عبر أكثر من Controller وPile.
3. اختبار DECK_TOP count offset مع MOVE/DRAW/REVERSE_DECK/SHUFFLE_DECK المتداخلة، للاعبين والمشاهد، مع عدم تسريب identity.
4. اختبار TextureCache على Sprite destruction، تبديل البطاقة أثناء تحميل صورة بطيء، عدة Sprites لنفس المفتاح، Scene shutdown، وفشل تحميل الصورة. Unit tests الحالية تغطي LRU/pins الأساسية ولا تشغّل Phaser TextureManager الفعلي.
5. اختبار BootScene على مسارات الدخول من Title/Setup/Watch/Rematch: تحميل portrait IDs من `registry.duelInit` فقط قد لا يغطي الشاشات التي تحتاج portraits قبل تهيئة duelInit. لم يثبت ذلك كعيب، لكنه يحتاج Browser scenarios منفصلة.

### و. CI workflow

- Workflow يعمل على push إلى main، وPR إلى main أو audit/**، وworkflow_dispatch.
- concurrency group يستخدم ref نفسه و`cancel-in-progress: true`؛ يفسر كثيراً من تشغيلات PR الملغاة عند تحديث الفرع سريعاً.
- جميع الخطوات الأساسية تستخدم Node 24 وlocked install، وPlaywright مثبت مؤقتاً دون تعديل package-lock.
- لا توجد في هذا workflow خطوة TypeScript `tsc --noEmit` مستقلة ظاهرة؛ `npm run build` ينجح ويقوم ببعض تحقق Vite/TS حسب scripts، لكنه ليس بديلاً مضموناً عن TypeScript semantic check الكامل إلا إذا أكد `scripts/build.mjs` ذلك.
- لا يختبر هذا workflow Relay/WebRTC/TURN/Cloudflare/D1/Discord OAuth أو Android.

### ز. الحكم الأولي بعد هذه العينة

هذه المراجعة وجدت تحسينات إنتاجية حقيقية في adapter/visibility/CPU، لكنها وجدت أيضاً مخالفات نوعية قابلة للإصلاح في scripts/tests، وحدوداً مهمة في قياس CPU وBrowser E2E وManifest. لم يُفتح Bug قواعد أو OCGCore مؤكد جديد من هذه القراءة وحدها. لا يُقبل PR بوصفه "مكتمل" قبل إغلاق مخالفات الأنواع وإكمال اختبارات lifecycle المذكورة أو توثيق قبولها كمخاطر متبقية.


## 32. نتيجة CI #475 — إغلاق التشغيل الذي كان جارياً

عند فحصه أولاً كان #475 قيد التشغيل؛ أُعيد التحقق بعد اكتماله:

- Run #475، ID `45870102383`, Head SHA `aead3a84fd5790b8bf09af73790093b447cdcba7`.
- بدأ 2026-11-26 17:43:18 UTC، واكتمل 17:46:09 UTC.
- الحالة النهائية: completed / success.
- Job `140082991242`: جميع الخطوات الأساسية 1–16 نجحت.
- Unit 841/841؛ Self-check 60 مباراة (34 P0، 26 P1، 0 تعادل)؛ Integration 118/118.
- Fuzz 100/100؛ 70,486 accepted responses؛ 70,586 field snapshots؛ 6,991 Core chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ صفر chain/UID/field-state mismatch gates.
- CPU benchmark 100/100؛ Hard 81% وNormal 19% في benchmark الداخلي نفسه.
- Production build نجح؛ Browser regression passed و`pageErrors=[]`.
- Manifest أظهر 3,208 records، 3,183 exact CDB matches، 2,683 Lua scripts، 3 local image matches.
- Artifact `card-coverage-manifest`: ID `15141937938`, size 855,171 bytes، SHA-256 `e54ba1619506972452f3c8afa7ec20eee08c75e5b91a51b6cbf8fc804772aaa7`, expiry 2026-12-10 17:46:06 UTC.

**تفسير:** #475 يعيد تشغيل البوابات الكاملة على commit توثيقي أحدث `aead3a84...`; لا يضيف إصلاحاً إنتاجياً جديداً. لكنه يثبت أن تحديثات الجرد حتى ذلك commit لم تكسر بناء/اختبارات الفرع في CI.

## 33. وضع أحدث فرع التدقيق بعد CI #475

- مقارنة `main...audit/engine-quality-roadmap-20261123` بعد تحديثات الجرد: 507 commits ahead، و2 behind؛ 73 ملفاً في نتيجة compare، 19,062 إضافة و120 حذفاً. الزيادة من 504 إلى 507 هي commits الجرد الأخيرة وليست ثلاث مراحل إصلاح.
- PR #2: state=open، draft=true، merged=false وقت التحقق.
- main HEAD ما زال `dea523b07dc69c222358606f8c5887d98094d956` في المقارنات التي أُجريت؛ لا دمج إلى main.
- أحدث تشغيل مرصود في Actions بعد تحديث هذا القسم هو #475، ناجح.
- لا تزال مراجعة جميع 73 patch وربط كل commit هندسي بمرحلة/CI غير مكتملة؛ تمت مراجعة عينة أوسع من source/scripts/tests، مع تسجيل المخاطر النوعية أعلاه.


## 34. اتساق وثائق الحالة القديمة داخل PR #2

تم فتح الوثائق الأساسية مباشرة بعد العثور على CI #468/#474/#475:

- `CURRENT_STATE.md` و`NEXT_STEPS.md` و`AUDIT_MASTER_FINDINGS.md` تبدأ بترويسة "أحدث تحقق CI #444"، بينما تحتوي أجسامها على المرحلة 76 وCI #449.
- `docs/OCG_MESSAGE_AUDIT_AR.md` تبدأ أيضاً بملخص CI #444، مع سجل أقدم من CI #449 في مستندات أخرى.
- إذن الترويسات والملخصات العليا متأخرة عن التفاصيل الداخلية، وهي لا تعكس أحدث تشغيلات #468/#474/#475. هذا يسبب تضارباً للمطور الذي يفتح الملف ويقرأ أول فقرة فقط.
- لم أعدّل هذه الملفات الأربعة في هذه الجولة؛ سجلت التناقض في هذا الجرد المركزي فقط، حتى لا أغيّر وثائق المشروع الأخرى دون خطة توحيد واحدة.

**التوصية:** عند جولة توحيد الوثائق، حدّث "آخر تحقق" في هذه الملفات إلى CI #475 (أو أحدث تشغيل ناجح بعده)، مع التفريق بين آخر تشغيل ناجح وآخر commit يغير منطق الإنتاج، والإبقاء على حدود الإثبات وأن P1-01/P1-02 ما زالا جزئيين. لا تكتب "المشروع مكتمل" أو "كل Prompts مغطاة".

## 35. نقاط مراجعة لم تُغلق بعد من عينة PR #2

1. إزالة `any` المضافة في Manifest/Fuzz/Deck-top tests واستبدالها بـ`unknown` وtype guards أو أنواع موثقة.
2. توحيد `CURRENT_STATE` و`NEXT_STEPS` و`AUDIT_MASTER_FINDINGS` و`OCG_MESSAGE_AUDIT` مع السجل الأحدث.
3. استكمال مراجعة patches غير المقروءة من PR #2؛ قائمة الملفات 73، والمراجعة التفصيلية حتى الآن عينة كبيرة لا مراجعة سطرية شاملة لكل ملف.
4. إضافة اختبارات فعلية لـPhaser TextureManager lifecycle وBootScene entry paths، بدلاً من الاقتصار على LRU unit test وDeck-top Browser scenario.
5. الحفاظ على التمييز بين اختبار Browser الذي يزرع Projection markers وبين اختبار Runtime الذي يثبت رسائل OCGCore.
6. لا يزال OCGCore Message Matrix static source scan؛ صفوف review_required تحتاج تصنيفاً يدوياً ورسائل غير مستخدمة تحتاج إثباتاً قبل حذف/تجاهل أي Handler.
7. CPU benchmark الحالي يثبت فرق noise بين Hard وNormal في سياسة one-ply؛ لا يثبت search depth أو تخطيطاً متعدد الأدوار أو مقارنة مع bots خارجية.


## 36. CI #478 — إعادة تحقق ناجحة على آخر تحديث للجرد

تم التحقق مباشرة من تشغيل GitHub Actions:

- Run #478، ID `45870718677`.
- Head SHA: `08b527a1cac8df49ad4a8f46133b2ab45b321508`.
- بدأ 2026-11-26 17:47:45 UTC، واكتمل 17:51:50 UTC.
- الحالة: completed / success.
- Job `140085243904`: الخطوات الأساسية 1–16 كلها completed/success.
- Unit 841/841؛ Self-check 60 (34 P0، 26 P1، 0 تعادل)؛ Integration 118/118.
- Fuzz: 100 مبارزة؛ 70,486 استجابة مقبولة؛ 70,586 snapshots؛ 6,991 Core chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ 0 chain snapshot mismatch.
- CPU benchmark: 100 مبارزة مكتملة؛ Hard 81% وNormal 19% وفق benchmark المحدد.
- Production build وPhaser Deck-top browser regression نجحا؛ `pageErrors=[]`.
- Manifest: 3,208 records؛ 3,183 exact CDB matches؛ 2,683 Lua scripts؛ 3 local image matches.
- Artifact `card-coverage-manifest`: ID `15141684239`, 855,217 bytes، SHA-256 `06c9658c0b1c54d03fc7684fbab0ecfb77731b43d02a913b57b3cc63a0655620`, expiry 2026-12-10 17:51:46 UTC.
- Commit `08b527a...` يغير ملف الجرد فقط؛ لا يوجد تغيير كود إنتاج أو اختبار في هذا الـcommit.

بذلك صار #478 أحدث تشغيل ناجح مرصود في سجل Actions وقت هذا التحقق، بعد #475. #476 و#477 ملغيان بسبب concurrency عند دفع تحديثات متتالية، وليس بسبب فشل assertion.

## 37. مراجعة إضافية لمكونات PR #2 — نقاط مؤكدة ومخاطر محددة

### 37.1 Catalog / Debug fixture
- `NO_DUEL_DATA` تغير وصفه ليشمل بطاقات رسمية غير قابلة للاستخدام في المبارزة، مع إبقائها في Catalog المرجعي وإخراجها من الكتالوج القابل للعب.
- `tests/engine/decks.test.ts` يختبر بطاقة "Glory of the King's Hand" ويؤكد عدم دخولها في كتالوج المحرك ورفضها كـUnknown card.
- Debug fixture أضاف `opponentHand` و`grave`، مع استبعاد `opponentHand` من واجهة شاشة Debug العادية؛ هذا يحد من تحويل أداة اختبار OCGCore إلى خيار UI عام.
- هذه تغييرات اختبار/بيانات واجهة Debug، ولا تعني تعديل قواعد اللعبة.

### 37.2 SWAP — تصحيح دلالات الرسالة
- اختبارات Projection غُيرت لتعامل `MSG_SWAP` على أنه يحمل مواقع البطاقات الأصلية قبل التبديل، مع كون الـprojection قد يعكس الحالة اللاحقة في بعض مسارات MOVE.
- منطق adapter يميز حالتين: إذا كان الإسقاط لا يزال في المواقع الأصلية، يبدل كائني Card؛ وإذا كان قد عكس التبديل مسبقاً، لا يبدلهما مرة ثانية.
- الاختبارات تغطي حالة pre-swap، وحالة already-projected، وحالة هوية مخفية ملتبسة.
- الحكم: تغيير مهم يمس UID identity، ويستحق الاحتفاظ به. لكن ينبغي مقارنة ترتيب الرسائل الخام في الحالات المتعددة/المختلطة مع CDB/Lua حقيقية، وعدم تعميم نجاح الاختبار الحالي على كل SWAP sequences.

### 37.3 Texture cache وذاكرة الأجهزة
- أضيف `PinnedLruTextureCache` بميزانيات 12/32/64 MiB حسب قدرة الجهاز، مع pin counting للصور الحية وLRU eviction للصور غير المثبتة.
- `cardLoader.ts` يحتفظ بالـTexture طالما Phaser Image يستخدمها، ويفك pin عند تحويل الصورة إلى ظهر البطاقة أو تدميرها.
- `DuelScene` أوقف prefetch كامل Decks وطلب الصور عند الحاجة، وحرر pins عند إخفاء الوجه.
- الاختبارات الحالية تغطي حساب السياسة وLRU/pinning/refcount بصورة unit على cache class.
- **حد الإثبات:** لا يوجد ضمن هذه التغييرات اختبار Phaser TextureManager حقيقي يمر عبر إزالة Texture أثناء Sprite live، أو تحميل صورة متأخر ثم تبديل البطاقة، أو shutdown/restart للمشهد. لذلك لا نعلن أن memory lifecycle على أجهزة Android ثبت بالكامل.

### 37.4 BootScene portraits
- تحميل portraits أصبح مرتبطاً بـ`registry.duelInit.opp/watch` بدلاً من تحميل كل `PORTRAIT_IDS`.
- هذا يخفض استهلاك التحميل الأولي في مسار Duel، لكنه يخلق اعتماداً على توفر `duelInit` قبل تشغيل BootScene.
- لا أملك دليلاً في هذه المراجعة أن جميع طرق الدخول (Title، Setup، Replay، Watch، Rematch، العودة من Duel) تهيئ هذا الحقل بالترتيب نفسه. يلزم Browser tests منفصلة لهذه المسارات، مع التحقق من أن الواجهات التي تعرض portraits خارج duel لا تفقد مواردها.

### 37.5 CPU heuristics
- Time Wizard: دالة expected-value threshold متسقة حسابياً مع افتراض coin flip 50/50، لكن القرار يعتمد على ATK مرئي ويهمل عوامل مثل حماية التدمير، تأثيرات LP الأخرى، ومكاسب/خسائر غير ATK. إنها heuristic محدودة.
- LP cost: parser يلتقط صيغة إنجليزية محددة `pay N LP` ويستخدم floor افتراضي 1000؛ لا يغطي كل صيغ تكاليف LP ولا كل البطاقات.
- Threat response: النص regex يلتقط كلمات مثل destroy/banish/return/change face-down؛ لا يثبت أن كل بطاقة تحقق الأثر فعلاً أو أن لها target legal، والـCore يظل الحكم النهائي على legality.
- Fusion target scoring: يعتمد على النص الإنجليزي لبطاقات Fusion وعدد المواد المتاحة، وليس محركاً عاماً لفهم النصوص/القيود. يجب أن تبقى هذه heuristic معزولة عن legality.
- Chimeratech Overdragon material choice: مسار الاستجابة محصور صراحةً في Power Bond؛ هذا جيد لتجنب تطبيق حساب ضرر Power Bond على Fusion effects أخرى. ومع ذلك يلزم تغطية أكثر من سيناريو لعدد وحالة المواد والوحوش المقابلة والـLP.
- لا يوجد دليل على تغيير قواعد OCG؛ Core ما زال يحدد الخيارات القانونية ويستقبل الردود.

### 37.6 Prompt validation
- `validUniqueIndices` يرفض indices خارج النطاق والتكرار، ثم تختلف شروط min/max حسب Prompt.
- SELECT_TRIBUTE يتحقق من مجموع release_param مقابل min، وعدد الاختيارات مقابل max؛ لا يفرض حد أدنى لعدد البطاقات مستقلاً لأن release values هي semantics الفعلية.
- SELECT_SUM يجمع mandatory selects مع المختارة، ويختبر amount ranges/select_max؛ يحتاج استمرار اختبارات الحدود وحالات mandatory/unselectable.
- SORT_CARD/SORT_CHAIN يتحققان من permutation كامل دون تكرار.
- ANNOUNCE_CARD لا يمر عبر index selection، بل قائمة خيارات مسجلة في `announceOptions`; يجب التأكد من أن fallback legal دائماً وأنه لا يختار Code غير موجود في CDB.
- **مخالفة الأنواع:** في ملفات جديدة/معدلة لا تزال استخدامات `any` موثقة بالقسم 31، بما فيها بعض projection test scaffolding. لا ينبغي اعتبار نجاح TypeScript/CI إعفاءً من شرط المستخدم؛ يلزم تصنيف كل استخدام وهل هو جديد أم تاريخي ثم إزالته من الإضافات.

### 37.7 i18n
- مفاتيح رسائل جديدة أضيفت إلى ملفات اللغات الثماني: ar، de، es، fr، id، it، pt-BR، ru.
- تمت مراجعة إضافات الترجمات في هذه الملفات الثمانية؛ لم يظهر غياب للمفاتيح الجديدة في patch.
- هذا لا يساوي مراجعة جودة الترجمة اللغوية من متحدث أصلي أو تغطية كل قاموس التطبيق.

## 38. حالة المخاطر بعد المراجعة الإضافية

| المجال | الحالة | الدليل/الخطوة المتبقية |
|---|---|---|
| Unit/Integration gates | PASS في #478 | CI لا يغني عن تشغيل محلي مستقل |
| SWAP/UID | تحسن موثق | توسيع رسائل Core المتداخلة |
| Deck-top | Integration + Browser محددان | مزيد من lifecycle/visibility للمشاهد والخصوم |
| Texture cache | Unit cache tests | Phaser lifecycle الحقيقي وAndroid |
| BootScene portraits | تقليل تحميل | اختبار جميع مسارات الدخول |
| CPU | heuristics محددة | قياس false positives/negatives وبيانات غير إنجليزية |
| Prompt validation | قواعد أكثر صرامة | إزالة any وإكمال حدود كل prompt |
| i18n | مفاتيح جديدة باللغات الثماني | مراجعة ترجمة بشرية |
| Networking/Auth/Cloud | غير مثبت | Relay/WebRTC/TURN وCloudflare/D1/OAuth بعيد |


## 39. توضيح نوع الأدلة في اختبارات Deck-top وIntegration

بعد قراءة patches الكاملة لاختبارات `tests/integration/deck-top-lifecycle.test.ts` و`tests/integration/ocgcore.test.ts`، يجب الفصل بين ثلاثة أنواع من الإثبات:

1. **OCGCore/WASM/CDB حقيقي + Lua أصلي:** مثل سيناريوهات بطاقة أصلية تُستخدم بحزمة `duel.json.gz` وسكربت البطاقة الرسمي دون استبداله.
2. **OCGCore/WASM/CDB حقيقي + Lua fixture مخصص:** محرك Core الحقيقي يعمل ويصدر الرسائل ويقبل الردود، لكن سكربت بطاقة اختبار في Bundle يُستبدل بنص Lua مصمم لاستدعاء API/ترتيب معين.
3. **Unit/Projection/Browser seeded state:** لا يشغّل بالضرورة مسار البطاقة/الرسالة الحقيقي من البداية؛ يثبت طبقة معينة فقط.

### ما ينطبق على Deck-top lifecycle

- اختبار `DiscardDeck` يستخدم Convulsion of Nature الأصلية، لكنه يستبدل سكربت بطاقة Spell أخرى في Bundle بـ`fixtureSpell(...)` حتى ينفذ تسلسل Deck discard وDeck-top المقصود.
- اختبار `ReverseInDeck` يستبدل سكربت Dark Hole داخل Bundle بـLua fixture مخصص يستدعي `Duel.GetDecktopGroup` و`Duel.ReverseInDeck`.
- لذلك الاختبارات **ليست Mock لـOCGCore**: فهي تستخدم WASM/Core/CDB والـmessage writer الحقيقيين؛ لكنها **ليست دليلاً على السلوك الأصلي لبطاقة Dark Hole** ولا على أن تأثير البطاقة الأصلية يفعل ذلك. الدليل هنا على عقد Core/API/Adapter مع سكربت fixture.
- اختبار Browser E2E يزرع Projection markers، لذلك هو دليل واجهة/Texture visibility لا دليل توليد رسائل Core.
- عند كتابة تقارير المرحلة يجب تسمية نوع Lua المستخدم صراحة، وعدم وصف كل Integration بأنه "Original Lua card scenario".

### قاعدة تسمية الإثبات من الآن فصاعداً

كل حالة Runtime جديدة يجب أن تسجل:
- إصدار/Hash حزمة WASM وCDB وLua.
- Passcode البطاقة والسكربت المستخدم.
- هل Lua أصلية أم fixture؛ وإذا fixture، ما API/الرسائل التي يحاول إثباتها.
- الرسائل الخام بترتيبها، الرد، وجود RETRY أو رفض، Snapshot قبل/بعد، وأثر اللعبة.
- طبقة الاختبار: Core runtime، Adapter، Phaser Browser، Android، أو شبكة بين عميلين.

هذه القاعدة تمنع تضخيم تغطية البطاقات من اختبارات fixtures، مع الحفاظ على قيمة اختبارات Core API الحقيقية.


## 40. تعداد PR #2 الكامل — سجل commits مرقّم ومتحقق

تم استخدام GitHub REST endpoint الخاص بـ`pulls/2/commits` مع الصفحات 1–3 (`per_page=100`). النتيجة:

- **250 commits**، و250 SHA فريداً؛ لا توجد صفحة رابعة.
- المدى الزمني: 2026-11-24 13:41:16 UTC إلى 2026-11-26 18:01:30 UTC.
- التوزيع بحسب بادئة رسالة commit:
  - `test*`: **145**
  - `docs*`: **91**
  - `feat*`: **7**
  - `fix*`: **7**
- هذا تصنيف رسائل commit وليس تعداداً دقيقاً لملفات المصدر المتغيرة؛ بعض commits الاختبارية قد تحتوي تغييرات harness أو دعم، ولا يعني 145 إصلاحاً مستقلاً.
- التوزيع اليومي: 24 نوفمبر 125 commit؛ 25 نوفمبر 53؛ 26 نوفمبر 72.
- PR ما زال Snapshot نهائيه 73 ملفاً؛ كثرة commits لا تعني 250 ميزة.

### الـ14 commit التي تبدأ بـfeat/fix

**Features (7):**
- `eba7cef799fa8277faab4d4d7ee80df8db002caf` — ترتيب Fusion targets حسب ضغط المعركة المتوقع.
- `5c125b886bf74347c570618dcfbe22304cebb5f8` — تقييم trade-off لمواد Overdragon.
- `4d25bf9b04304a751bbecabfe846bbf149814561` — اختيار مواد Overdragon حسب قيمة الهجوم.
- `74853579a4225a45daeed4220dcee4baafb0c01e` — تقييم مخاطرة Time Wizard.
- `93f6d86f0865e39fb0f954dbb82e883f497cdb07` — حفظ Time Wizard عند سوء مخاطرة العملة.
- `666fa8382797e5502f90f5e1b2bee162bb3cbef5` — إسقاط هويات Deck-top العامة بأمان.
- `8e4aca27805340edcdc2b8fac1379ecd6afea1a5` — عرض بطاقات Deck-top التي أعلنها Core فقط.

**Fixes (7):**
- `951b57b3e81032f899ae3968ff6b8892dc1bca09` — استعادة كتلة اختيار attack-cost.
- `f3c4389ddc4a05751d1d15a8f6c351b6de407327` — التعرف على Fusion target ضمني لـOverdragon.
- `f327e24354fa3afdae08cf343f56e07054f4a80c` — تأكيد مجموعة مواد Overdragon الآمنة بدلاً من اختيار متذبذب.
- `7c4a99e77e92a4e896835cd1c1294c7279a78ecb` — الحفاظ على حد LP في تكاليف CPU الاختيارية.
- `27aad75fcca55f94d8ca67c1b764dd0c7fd58519` — الحفاظ على إزالة Doom Lord للتهديدات الأقوى.
- `ed52f5d99f015d9644b452009be7b38731c2b6d3` — وزن استدعاء Lava Golem في جهة الخصم.
- `699ea4e487770609a875567214e96cc69ec0b80f` — عرض إعلانات Deck-top العامة للمشاهد.

### الاستنتاج من سجل commits

- غالبية التطوير المتأخر كانت اختبارات OCGCore/CPU وتقارير أدلة، مع عدد صغير من تغييرات السلوك الإنتاجي المحددة.
- هناك تاريخ تكراري طويل من commits لتصحيح drivers/fixtures/assertions قبل تثبيت الاختبار. هذا لا يبطل الدليل النهائي، لكنه يعني ضرورة قراءة commit النهائي وسجل CI الناجح، وعدم عدّ كل محاولة تصحيح كحالة اختبار مستقلة.
- أقوى مجموعات الأدلة: SEGOC/trigger ordering، Equip/Target وUID، Fusion/CPU قرارات محددة، Deck-top disclosure، وPrompts متخصصة في المراحل 72–76.
- لا يثبت تعداد commits وحده اكتمال جميع تغييرات source؛ ما زالت مراجعة diff سطرية لكل 73 ملفاً مطلوبة، كما تبقى الشبكة الحقيقية وAndroid والـcoverage الشامل خارج بوابات CI الحالية.


## 41. CI #481 — إعادة تحقق نهائية على SHA الجرد

- Run: [#481](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45872732501)؛ Run ID `45872732501`.
- Commit: `6ce7437f233695777427c23c2db437749ae03172`.
- Job ID: `140092137455`؛ الاسم: `Node 24 · OCGCore · CPU · build · manifest`.
- الحالة النهائية: `completed / success`؛ جميع الخطوات الـ16 الأساسية نجحت.
- Unit: **841/841**؛ Check/self-check: نجح؛ Integration: **118/118**؛ OCGCore fuzz: **100 مبارزة**؛ Production build: نجح؛ Browser E2E: نجح.
- Browser regression: 12/12 سيناريو؛ Chromium/Playwright 1.65.1؛ Canvas 1440×900؛ `pageErrors=[]`.
- Fuzz telemetry: 70,486 prompt؛ 70,486 response؛ 0 unanswered؛ 0 rejected؛ 8,643 human interactions؛ 0 fuzz guard surrender؛ 11,558 chain events؛ 2,318 chain-link activations؛ 7,111 UID identity checks و0 mismatch؛ 2,856,506 projected-card checks؛ 0 field-state mismatch؛ 0 chain-snapshot mismatch.
- Fuzz رصد 653 passcodes في رسائل/Prompts وsnapshots داخلية؛ لا يعني هذا أن كل بطاقة اختُبرت سلوكياً أو أن هذه بطاقات مرئية للاعب.
- Card manifest: 3,208 unique IDs؛ 3,155 runtime catalog cards؛ 37 token records؛ 3,183 exact CDB passcode matches؛ 16 name-only CDB candidates؛ 9 CDB missing/unavailable؛ 2,537 direct Lua scripts؛ 610 normal monsters بلا script مطلوب؛ 36 tokens بلا script مطلوب؛ 3 local image matches؛ 3,190 Arabic name/text records؛ 11 passcodes بلا Arabic record.
- OCGCore message matrix: **94 message types**؛ **17 require handler review**. هذا تصنيف مراجعة، وليس 17 خطأ مثبتاً.
- Artifact: ID `15143656078`؛ 855,180 bytes؛ SHA256 للـZIP `7e70f2672ec0a16fb84b5271b2284eeb8ce52685c3b4860a01e94e75b7ab7ed4`.
- تحذيرات غير حاجبة: Node.js 20 deprecation في GitHub Actions التي تعمل الآن على Node 24؛ Node deprecations لـ`punycode` و`url.parse()`؛ Vite build chunk-size/config warning. لم تفشل أي خطوة بسببها.
- لا يثبت هذا التشغيل Android/APK أو WebRTC/TURN بين شبكتين أو Discord OAuth أو Cloudflare Preview/Production أو D1 حي أو Offline cold-start.

### 41.1 Chain session telemetry — متابعة لازمة لا Bug مثبت

Fuzz سجل 9 جلسات Chain لم يصلها `CHAIN_END` قبل انتهاء المبارزة، وكل الحالات التسع مصنفة `terminal_win_seen=true` و`reason="Duel complete"`؛ لا توجد حالة مماثلة بسبب إنهاء آخر. الحالات:
- index 6 / seed `2026112300006`: 24 links؛ 24 started؛ 23 ended.
- index 54 / seed `2026112300054`: 19 / 19 / 18.
- index 56 / seed `2026112300056`: 20 / 20 / 19.
- index 66 / seed `2026112300066`: 17 / 17 / 16.
- index 73 / seed `2026112300073`: 25 / 25 / 24.
- index 74 / seed `2026112300074`: 25 links؛ 24 started؛ 23 ended.
- index 81 / seed `2026112300081`: 17 / 17 / 16؛ ذيل الرسائل يتضمن `WIN` قبل `CHAINED`، ويستحق فحص ترتيب terminal output.
- index 85 / seed `2026112300085`: 12 / 12 / 11.
- index 92 / seed `2026112300092`: 21 links؛ 19 started؛ 18 ended.
- لا تُعامل هذه الحالات كفشل تلقائي: قد تنتهي المبارزة أثناء chain بعد WIN، لكن يجب فحص السجل الخام لكل seed لتحديد هل session lifecycle يجب أن يُغلق عند WIN أو أن ترتيب الرسائل يسمح بإنهاء لاحق. لا تغيّر OCGCore ordering قبل إثبات عقد الرسائل.

## 42. فحص `any` المضافة في PR #2 — نتيجة أولية من patches

تم جلب patches من GitHub لكل ملفات المصدر والاختبار والـscripts الأساسية ضمن PR #2. هذه مراجعة للإضافات في diff، وليست مسحاً لكل استخدامات `any` في المشروع كله.

### إضافات إنتاجية/أدوات

- `scripts/cardManifest.ts`: إضافتان مباشرتان لـ`any`:
  - `readJson(file: string): any | undefined`
  - callback على `parsed.cards.map((card: any) => ...)`
  - يلزم استبدالهما بأنواع بيانات runtime واضحة/متحققة وقت القراءة، مع type guards لمدخلات JSON غير الموثوقة. لا يكفي تحويل النوع بـcast.
- `scripts/ocgMessageMatrix.ts`: `as unknown as Record<string, unknown>` لاستخدام enum reflection؛ ليس `any` لكنه cast مزدوج يجب تقييم ضرورته وحدود سلامته.

### إضافات في الاختبارات وقياس الأداء

- `tests/engine/ocgcoreProjection.test.ts`: أضيفت استخدامات `any` للوصول إلى internals وإصدار الرسائل وتسجيل emitted events.
- `tests/integration/deck-top-lifecycle.test.ts`: أضيفت `any` في test driver ورسائل المحرك وnetwork fixture.
- `tests/integration/ocgcore.test.ts`: أضيفت `any` في response variables وtrace hooks وcard mappings، وبعض الوصول إلى internals عبر `as unknown as`.
- `tests/ocgFuzz.ts`: أضيفت `any` في projections وplayers وchain links/targets.
- `tests/ocgCpuBenchmark.ts`: أضيف cast مزدوج `as unknown as` للوصول إلى internal state.
- ملفات test الأخرى التي فُحص patch لها لم يظهر فيها `any` جديد في السطور المضافة.
- لا تظهر إضافات `@ts-ignore` أو `@ts-nocheck` أو ESLint-disable في العينة المفحوصة.

### الحكم والخطوة المطلوبة

- شرط المستخدم بعدم إدخال `any` غير محقق بالكامل في الإضافات الجديدة: توجد إضافات في script إنتاج manifest وعدة ملفات test/fuzz/benchmark.
- لا نزيلها عشوائياً: نحتاج تعريف interfaces/type guards لملفات JSON، أنواع الرسائل/الـresponses، test harness APIs محددة، وواجهة test-only typed بدلاً من كشف internals غير مضبوط.
- لم يتم تعديل أي كود في هذه المرحلة. إزالة هذه الأنواع يجب أن تكون إصلاحاً منفصلاً مع الحفاظ على assertions وإعادة تشغيل Unit/Check/Integration/Fuzz/Build.
- المراجعة الحالية لا تثبت أن كل `any` التاريخية في المستودع قد أزيلت؛ إنها تسجل الإضافات في diff فقط.


## 43. CI #482 — إعادة تحقق بعد Commit الجرد

- Run #482: [45873753790](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45873753790)
- Head SHA: `91c84badc121bffb096f49cebb3025ca68163898`؛ Job `140095496801`.
- الحالة: `completed / success`.
- Unit **841/841**؛ Integration **118/118**؛ Fuzz **100/100**؛ Browser E2E **12/12**؛ Build وself-check نجحا.
- Browser: `pageErrors=[]`.
- Fuzz: 70,586 field snapshots؛ 70,586 chain snapshot checks؛ 6,991 Core chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ صفر chain snapshot mismatch؛ صفر UID mismatch؛ صفر field mismatch؛ 70,486 prompts ورداً مقبولاً؛ صفر rejected/unanswered.
- بقيت telemetry الخاصة بجلسات Chain نفسها كما في #481: 2,276 بدأت، 2,267 انتهت بـCHAIN_END، و9 وصلت إلى WIN دون CHAIN_END.
- Artifact #482: ID `15144945499`؛ 855,201 bytes؛ ZIP SHA256 `8cf8d487b83870d2c1e28f84f6fe24054fb192b4064556ca757de0b605acf74f`. تم تنزيله وفحص الملفات الثمانية داخله، ومنها `ocg-message-matrix.json` و`ocgcore-fuzz.json`.
- PR #2 ما زال Open/Draft/Not merged، وHead SHA هو `91c84badc121bffb096f49cebb3025ca68163898`.

## 44. مراجعة نتائج OCGCore message matrix وChain telemetry من Artifact #482

### 44.1 تفسير الـ17 message types

الـmatrix ناتج static source-reference scan، وليس قائمة 17 bug. من JSON الفعلي:
- إجمالي 94 message types.
- 21 prompt cases؛ 54 duel update cases؛ 12 answer branches؛ 2 session-result handlers؛ 2 other runtime references؛ 66 message types لها test reference.
- 17 تحمل `review_required=true` لأنها لا تملك runtime reference مطابقاً لأنماط regex المحددة في script.

الأسماء والقيم كما وردت في artifact:
| Message | Value | Test reference | شوهدت في Fuzz #482 |
|---|---:|---:|---:|
| AI_NAME | 163 | نعم | لا |
| CARD_SELECTED | 80 | نعم | نعم (28) |
| CHAINED | 71 | نعم | نعم (2,318) |
| CREATE_RELATION | 122 | لا | لا |
| CUSTOM_MSG | 180 | لا | لا |
| DAMAGE_STEP_START | 113 | لا | نعم (884) |
| HAND_RES | 133 | نعم | لا |
| MATCH_KILL | 170 | نعم | لا |
| PLAYER_HINT | 165 | نعم | نعم (41) |
| RANDOM_SELECTED | 81 | نعم | نعم (15) |
| REFRESH_DECK | 34 | لا | لا |
| RELEASE_RELATION | 123 | لا | لا |
| REQUEST_DECK | 8 | لا | لا |
| SHOW_HINT | 164 | نعم | لا |
| START | 4 | لا | لا |
| TAG_SWAP | 161 | لا | لا |
| WAITING | 3 | لا | لا |

**تفسير أولي، لا تصنيف نهائي:**
- `CHAINED` موجود في raw fuzz stream لكنه لا يملك case في `OcgDuel.update`. قد يكون marker بروتوكولياً لا يحتاج إسقاطاً بصرياً؛ يجب توثيق ذلك بالرجوع إلى عقد ocgcore-wasm/Core، لا إضافة handler بلا معنى.
- `CARD_SELECTED` و`PLAYER_HINT` و`RANDOM_SELECTED` تظهر في fuzz، ولا يوجد لها explicit runtime reference بحسب static scan. يلزم تحديد هل هي markers/metadata أو تتطلب UI feedback/حالة.
- `DAMAGE_STEP_START` يظهر 884 مرة، ولا يوجد له handler صريح في adapter. يوجد `DAMAGE_STEP_END` handler لمسح activeAttack. يجب فحص هل بداية Damage Step تحتاج event/state في UI أم أن رسائل ATTACK/BATTLE/DAMAGE الحالية كافية.
- `CREATE_RELATION` و`RELEASE_RELATION` تستحقان مراجعة خاصة بسبب صلتهما المحتملة بعلاقات البطاقات؛ لا نستنتج نقصاً لأن adapter لديه مسارات منفصلة لـ`CARD_TARGET`, `BECOME_TARGET`, `EQUIP`، لكن يجب مطابقة دلالات Core لكل رسالة.
- `CUSTOM_MSG`, `AI_NAME`, `HAND_RES`, `MATCH_KILL`, `REFRESH_DECK`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING` لم تظهر في عينة 100 مبارزة هذه؛ عدم ظهورها لا يثبت أنها غير قابلة للوصول في أوضاع أخرى.
- `WAITING` في هذه المصفوفة هو اسم Message enum، بينما كود session يعالج أيضاً `OcgProcessResult.WAITING` كحالة process status؛ لا تخلط بينهما.
- قصور منهجية script: يعتمد على regex/substring لالتقاط أنماط محددة من المراجع. `review_required` تعني "لم يجد scanner مرجعاً مطابقاً"، لا "لم يعالجها المحرك" ولا "يوجد bug". يجب تطوير التصنيف ليشمل explicit ignore مع rationale وobserved runtime counts وcontract source.

### 44.2 Chain sessions التسع — قراءة raw trace

المقاييس من `ocgcore-fuzz.json`:
- 2,276 جلسة بدأت عند `CHAINING` حيث `chain_size === 1`.
- 2,267 `CHAIN_END`؛ الفرق 9.
- كل التسع مبارزات انتهت طبيعياً بـWIN؛ `chain_sessions_without_end_after_other_termination=0`.
- في 8 حالات من التسع، يظهر ذيل الرسائل المعتاد: `CHAINING → CHAINED → CHAIN_SOLVING → CHAIN_SOLVED → WIN` دون `CHAIN_END`.
- الحالة seed `2026112300081` مختلفة: `CHAINING → PAY_LPCOST → WIN → CHAINED`. هذا يثبت أن Core أخرج CHAINED بعد WIN في هذه الرسالة النهائية، وأن adapter يعالج الرسائل بالترتيب قبل إنهاء run. `CHAINED` لا يغير حالته الحالية في adapter.
- النتيجة: لا يوجد حالياً دليل على chain snapshot mismatch أو تأثير خاطئ على نتيجة المبارزة. لا ينبغي فرض `CHAIN_END` اصطناعياً ولا تغيير ترتيب رسائل Core. يبقى تحسين lifecycle cleanup للـadapter بعد terminal WIN خياراً يحتاج اختبار UI/scene lifecycle منفصلاً؛ لا يصنف كخلل مؤكد الآن.
- اختبار متابعة مقترح: إعادة تشغيل seed `2026112300081` بشكل منفرد مع تسجيل الرسائل الخام كاملة وchain map/solving/targets قبل وبعد كل رسالة، ثم التأكد من أن end overlay/rematch/scene shutdown لا تعرض حالة chain قديمة. كرر كذلك seed 54 و6 لأنهما ينتهيان بـWIN بعد CHAIN_SOLVED دون CHAIN_END.

### 44.3 Fuzz scope

- 100 مباراة؛ كل النهايات كانت `Duel complete`.
- 653 passcodes observed؛ لا تعني 653 بطاقة جرى اختبار جميع تأثيراتها.
- لا يوجد في هذه البيانات ما يثبت Android أو WebRTC أو OAuth أو Cloudflare Production.
- لا تغييرات كود نتيجة هذه المراجعة؛ المطلوب أولاً تثبيت دلالات الرسائل غير المصنفة ومراجعة trace الموجه.


## 45. تصحيح قراءة OCGCore Message Matrix من Artifact #482/#483

أُعيدت مطابقة أسماء الـ17 رسالة التي صنفها static scanner مع ملف التكامل الجديد ذي 7,093 سطراً، ومع JSON الفعلي وFuzz traces. يجب تصحيح الاستنتاج السابق: `DAMAGE_STEP_START` له اختبارات فعلية في الملف، لكن scanner لم يكتشفها لأن بعض الاختبارات تبحث عن النص `message:DAMAGE_STEP_START` في timeline بدلاً من مرجع enum مباشر.

| الرسالة | test reference في JSON | دليل الاختبار الفعلي |
|---|---|---|
| AI_NAME | نعم | اختبار AI_NAME/SHOW_HINT؛ يتحقق من نص Lua وترتيب الرسائل |
| CARD_SELECTED | نعم | اختباران: Duel.HintSelection وAttack Processor؛ location-only مع عدم كشف code |
| CHAINED | نعم | timeline ordering في عدة اختبارات chain |
| CREATE_RELATION | لا | لا يوجد اختبار صريح وجدناه |
| CUSTOM_MSG | لا | لا يوجد اختبار صريح وجدناه |
| DAMAGE_STEP_START | لا (false negative) | اختبارات Honest وRush Recklessly وShrink تتحقق من marker ثم نافذة Quick Effect |
| HAND_RES | نعم | اختبار Transmission Gear/Rock-Paper-Scissors يختبر النتيجة واللاعبين |
| MATCH_KILL | نعم | اختبار مباشر، لكنه يستبدل Lua لبطاقة Blue-Eyes بfixture يضيف EFFECT_MATCH_KILL |
| PLAYER_HINT | نعم | اختبار ADD/REMOVE واللاعبين والوصف 64-bit؛ Lua fixture |
| RANDOM_SELECTED | نعم | اختبار Group.RandomSelect والخصوصية؛ Lua fixture |
| REFRESH_DECK | لا | لا يوجد اختبار صريح وجدناه |
| RELEASE_RELATION | لا | لا يوجد اختبار صريح وجدناه |
| REQUEST_DECK | لا | لا يوجد اختبار صريح وجدناه |
| SHOW_HINT | نعم | اختبار AI_NAME/SHOW_HINT؛ يتحقق من payload ولا يطلب UI event |
| START | لا | لا يوجد اختبار صريح وجدناه |
| TAG_SWAP | لا | لا يوجد اختبار صريح وجدناه |
| WAITING | لا | لا يوجد اختبار لرسالة enum؛ `OcgProcessResult.WAITING` مستخدم في session كحالة process مستقلة |

### ما الذي يعنيه هذا؟

- **9 من 17** لها اختبار/مرجع اختبار فعلي بعد إضافة DAMAGE_STEP_START الذي أغفله scanner.
- Fuzz #483 شاهد خمساً منها على runtime stream: CARD_SELECTED (28)، CHAINED (2,318)، DAMAGE_STEP_START (884)، PLAYER_HINT (41)، RANDOM_SELECTED (15).
- AI_NAME وSHOW_HINT وHAND_RES وMATCH_KILL مغطاة باختبارات Integration موجّهة، لكنها لم تظهر في عينة Fuzz العشوائية ذات 100 مباراة.
- اختبار AI_NAME/SHOW_HINT يثبت عمداً أن Adapter لا يصطنع UI events غير مدعومة لهذه الرسائل. هذا دليل على سلوك ignore المقصود في هذه الحالة، لا نقصاً مثبتاً.
- `CREATE_RELATION` و`RELEASE_RELATION` تبقيان أهم فجوتين غير مصنفتين بسبب عدم وجود اختبار صريح في العينة؛ يجب مقارنة semantics مع EQUIP/CARD_TARGET/BECOME_TARGET والـfield query، دون افتراض أن handler منفصل مطلوب.
- `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START`, `TAG_SWAP` لا تظهر في اختبار الملف ولا في fuzz الحالي؛ يلزم تحديد هل هي غير مستخدمة في وضع المبارزة الحالي أم مطلوبة في أوضاع/ميزات أخرى.
- Matrix الحالي لا ينبغي استخدامه كبوابة "17 missing handlers". يجب إعادة تصميمه لتمييز: handled، intentionally ignored مع rationale، process status وليس message، test-only observed، unobserved، وunknown. كما يجب اكتشاف test references النصية لا enum-only.
- لا تغييرات على adapter أو ترتيب Core في هذه المرحلة.

## 46. تدقيق حجم اختبارات OCGCore الجديدة وسلامة الأنواع في PR #2

GitHub REST يؤكد أن `tests/integration/ocgcore-runtime-gaps.test.ts` ملف جديد بالكامل في PR #2: **7,093 إضافة، صفر حذف**؛ لم يرجع GitHub patch لهذا الملف بسبب حجمه، لذلك فُحص محتواه مباشرة من branch.

- يحتوي الملف **46 اختباراً**.
- **24 اختباراً** تنفذ assignment مباشر إلى `bundle.scripts[...]` لاستبدال Lua بfixture مخصص. هذه اختبارات OCGCore/WASM/CDB حقيقية مع Lua fixture، وليست إثباتاً لسكربت البطاقة الأصلية.
- **22 اختباراً** لا تنفذ assignment مباشراً لسكربت داخل Bundle. بعض هذه الحالات تثبت صراحة وجود السكربت الأصلي ومحتواه (مثل Convulsion of Nature وWall of Revealing Light وThe Puppet Magic of Dark Ruler)، لكن عدم وجود assignment وحده لا يكفي لتسمية كل حالة "original Lua" دون فحص CDB/Bundle.
- توجد أمثلة جيدة على التحقق من privacy: CARD_SELECTED وRANDOM_SELECTED يقدمان مواقع opaque دون passcode للبطاقات المغلقة.
- يوجد اختبار خاص يثبت ترتيب الرسائل للـCHAINED/CARD_SELECTED/RANDOM_SELECTED/PLAYER_HINT أثناء حل link، دون RETRY.
- اختبارات SEGOC تشمل عدة مجموعات Trigger، كلا turn-player seats، وسلاسل حتى تسعة links. هذه تغطية عميقة للسيناريوهات المحددة، لا إثبات شامل لكل تأثيرات اللعبة.

### عدّاد `any` الجديد في تغييرات PR #2

تم فحص كل patches التي أعادها GitHub (73 ملفاً) مع فحص محتوى الملف الكبير الذي لم يرجع له patch:

- `tests/integration/ocgcore-runtime-gaps.test.ts`: **215 token occurrences** لكلمة `any` في 211 سطراً، منها 172 type annotations بصيغة `: any` و42 cast بصيغة `as any` (وبعض الأسطر تحتوي أكثر من occurrence).
- بقية patches: **86 token occurrences** في 76 سطراً عبر:
  - `scripts/cardManifest.ts`: 2 (داخل أداة إنشاء Manifest).
  - `tests/engine/ocgcoreProjection.test.ts`: 59.
  - `tests/integration/deck-top-lifecycle.test.ts`: 12.
  - `tests/integration/ocgcore.test.ts`: 9.
  - `tests/ocgFuzz.ts`: 4.
- المجموع المرصود في إضافات PR: **301 occurrence** لكلمة `any`. لا يشمل هذا استخدامات تاريخية لم تتغير في PR، مثل `data?: any` في ملف engine إن بقيت خارج diff.
- لم يظهر في إضافات diff المفحوصة `@ts-ignore` أو `@ts-nocheck` أو `eslint-disable`.
- لا توجد إضافات `any` جديدة في ملفات gameplay runtime تحت `src/ocgcore` في patches التي فُحصت؛ لكن وجودها في أدوات التدقيق والاختبارات يخالف شرط المستخدم ويضعف ضمانات الاختبارات.
- الأولوية: تعريف أنواع صريحة لـOcgMessage/OcgResponse/OcgCardLoc/Network seed، وtyped test harness seam للوصول إلى private update/sync/trace، وtype guards للـJSON. لا تستبدلها بـ`unknown as X` بلا تحقق ولا تقلل assertions.
- `readBundle()` في ملف الاختبارات يعيد `JSON.parse(...)` مباشرة على أنه Bundle دون schema validation؛ هذه مخاطرة إضافية حتى لو لم تكتب كلمة any.
- لم يتم تعديل أي كود لإزالة `any` في هذه المرحلة.

## 47. تدقيق Browser E2E وCard Manifest scripts

### 47.1 Browser E2E

- `scripts/test-browser-e2e.mjs` يشغّل Vite فعلياً على loopback والمنفذ 4179، يفتح Chromium عبر Playwright 1.65.1، يدخل Setup ثم DuelScene، ثم يوقف OcgDuel ويزرع Deck-top projection markers يدوياً لاختبار عرض البطاقات والخصوصية وTexture lifecycle.
- 12 assertions في Browser regression نجحت في CI #484، مع `pageErrors=[]`.
- هذا **Browser/Phaser visual regression حقيقي للتطبيق**، لكنه لا يولد كل رسائل Deck-top من Core خلال هذا الاختبار؛ script يصرح بهذا الحد، وتبقى رسائل Core وتتابعها مغطاة في Integration منفصل.
- Playwright يثبت مؤقتاً في CI باستخدام `npm install --no-save --package-lock=false playwright@1.65.1`، ولا يضاف إلى package.json/package-lock؛ هذا يقلل تغييرات dependency لكنه يعني أن browser test المحلي يحتاج تثبيت Playwright منفصلاً.
- يستخدم المنفذ 4179 مع `--strictPort`، وينهي Vite بـSIGTERM في finally. لا يوجد انتظار صريح لتأكيد خروج child process بعد SIGTERM؛ تحسين تنظيف العملية/التعامل مع المنفذ المشغول منخفض الأولوية.

### 47.2 Card manifest

- `classifyLuaCoverage` يميز exact CDB/script match عن name-only candidate غير الموثق، ويصنف Normal Monster وToken كحالات لا تتطلب Lua effect script. هذا فصل سليم يمنع تضخيم تغطية السكربتات.
- `readJson` يعيد `any | undefined` ويلتقط كل أخطاء القراءة/JSON ثم يتجاهلها؛ الملف المفقود والملف التالف قد يتحولان إلى `undefined` دون إظهار السبب.
- `readDuelBundle` يتحقق من وجود arrays/objects الأساسية ثم يستخدم cast إلى `{ cards: Row[]; scripts: Record<string,string> }` دون التحقق من كل صف/قيمة.
- `readArabicCards` يقرأ `parsed.cards` دون type guard يثبت قيم السجل.
- هذه ليست مشكلة مثبتة في manifest #484، لكنها مخاطرة robustness/type-safety يجب علاجها مع إزالة `any`: parse كـunknown، validate schema، وميّز missing عن malformed مع إخراج diagnostic واضح.
- لا تعدّل قواعد البطاقات أو CDB/Lua لمجرد تحسين أرقام manifest.

## 48. الوثائق العليا — تضارب حداثة مثبت

في commit `cb911060b23624ac8e551cf52a06ac55a3bc31a1` تمت مزامنة الترويسات والملخصات العليا للوثائق التالية مع CI #484؛ تفاصيل المراحل الأقدم بقيت تاريخية داخل أجسام التقارير:
- `CURRENT_STATE.md`
- `NEXT_STEPS.md`
- `AUDIT_MASTER_FINDINGS.md`
- `docs/OCG_MESSAGE_AUDIT_AR.md`

أما `docs/COMPLETE_PROJECT_AUDIT_AR.md` فهو snapshot تاريخي يصرح بحده عند CI #464، ولا يمثل الحالة الحالية. بقيت ملاحظة تنسيق في أول سطرين منه (تسلسل `\\n` حرفي) وصُححت في التحديث التوثيقي الحالي. الملف المرجعي للحالة هو `AUDIT/PROJECT_INVENTORY.md`؛ لا تُمحَ تفاصيل المراحل السابقة عند تحديث الملخصات.


## 49. CI #484 — نجاح كامل على commit c7df757 (السابق لـHEAD الحالي)

- Run #484: [45879396080](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45879396080)؛ الحالة `completed / success`.
- Commit SHA الذي اختبره التشغيل: `c7df7570fc3b23396cee2d5b994c4fbd054bbce9`؛ Job ID `140114589970`. HEAD تحرك لاحقاً إلى `cb911060b23624ac8e551cf52a06ac55a3bc31a1` بتحديث توثيقي.
- Unit **841/841**؛ project self-check **نجح**؛ Integration **118/118**؛ Fuzz **100/100**؛ CPU benchmark **100/100**؛ Production build **نجح**؛ Browser E2E **12/12**؛ Manifest وMessage Matrix وArtifact upload **نجحت**.
- Fuzz: 70,586 field/chain snapshots؛ 6,991 Core chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ 70,486/70,486 responses؛ صفر unanswered/rejected؛ صفر UID/field/chain mismatch؛ 35 raw chain-history count differences معروفة.
- Chain telemetry: 2,276 sessions started؛ 2,267 CHAIN_END؛ 9 وصلت إلى terminal WIN دون CHAIN_END، وجميعها completed wins، ولا توجد حالات other termination. الحالة seed `2026112300081` لا تزال تحمل tail `CHAINING → PAY_LPCOST → WIN → CHAINED`. لا تغيير في تفسيرها: متابعة ordering/cleanup، لا Bug مثبت.
- CPU benchmark: 100 duel/50 mirrored pairs؛ 50/50 valid؛ Hard 81 wins / 19 losses؛ Normal 19 wins / 81 losses؛ 31 Hard sweeps و19 split pairs و0 Normal sweeps؛ 0 draws/rejected. هذا قياس داخلي على matchup/seed المحددين، وليس مقارنة مع WindBot أو لاعبين أو إثباتاً لتفوق خارجي.
- Browser: Chromium/Playwright 1.65.1؛ 12/12 assertions؛ Canvas 1440×900؛ `overlayCleared=true`؛ `pageErrors=[]`. الاختبار seeded Projection كما هو موضح بالقسم 47، وليس Live Core trace لكل انتقال Deck-top.
- Manifest: 3,208 unique IDs؛ 3,155 runtime catalog cards؛ 37 token records؛ 3,183 exact CDB passcode matches؛ 16 name-only candidates؛ 9 CDB missing/unavailable؛ 2,537 exact Lua scripts؛ 610 normal monsters و36 tokens لا تحتاج script؛ 3 local image matches؛ 3,190 Arabic name/text records و11 passcodes بلا Arabic record.
- Message matrix: 94 message types؛ 17 static review flags، مع التصحيح التفصيلي بالقسم 45: تسع منها لها test evidence عند مطابقة الملف يدوياً؛ لا تعني 17 missing handlers.
- Artifact: ID `15146468388`؛ 855,206 bytes؛ SHA256 `e432c9d21b0d8a3b221090a9264b0ed0fd05d9ac580ed1a36d21f0265db5008e`.
- تحذيرات غير حاجبة: Node `punycode` و`url.parse()` deprecations أثناء cleanup/upload؛ لم تفشل أي بوابة.
- PR #2 ما زال Open/Draft/Not merged. لم يتم نشر Production أو تغيير main.


## 50. CI #485 — نجاح كامل على HEAD الحالي

- Run #485: [45880161692](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45880161692)؛ الحالة `completed / success`.
- Commit المختبر: `cb911060b23624ac8e551cf52a06ac55a3bc31a1`؛ Job ID `140117208339`.
- جميع خطوات Workflow اكتملت بنجاح: تثبيت Node 24 والاعتماديات، إعداد OCGCore، Unit، Self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، Production build، Browser E2E، Manifest، Message Matrix وArtifact upload.
- هذا التشغيل يؤكد أن commit التوثيق `cb911...` لم يكسر بوابات CI. لم أستنتج أرقام counts جديدة من أسماء الخطوات؛ تبقى الأرقام التفصيلية أعلاه من CI #484 على commit الأب.
- لا يثبت هذا التشغيل Android أو WebRTC/TURN أو Discord OAuth أو Cloudflare Preview/Production أو أي نشر خارجي.
- PR #2 ما زال Open/Draft/Not merged؛ لا تغيير في `main` ولا نشر Production.


## 51. CI #486–#490 وCard Manifest type-safety — تحقق مباشر 2026-11-26

### CI #486
- Run ID `45883811266`؛ نجاح كامل حسب سجل التدقيق؛ commit المختبر `ff07312bc489280b02fd234563b2a07d469bc46d`.
- شمل بوابات Unit وSelf-check وOCGCore/Integration وFuzz وCPU وProduction Build وBrowser E2E وManifest وMessage Matrix وArtifact.
- لا يُنسب نجاحه إلى commits لاحقة.

### CI #487 — seeded integration typing
- Run ID `45884954305`؛ نجاح كامل؛ commit `5de90d982844741b348aee33882d5559c4c5eeb8`.
- تغيير الاختبار: جعل `seeded()` يعيد `DuelNetwork` صراحةً، وربط `exchange` بالعقد الفعلي، وإزالة 20 `as any` من seeded integration tests.
- لا تغيير في seeds أو سيناريوهات المبارزة أو سلوك exchange.
- اجتياز CI الكامل دليل أن التغيير لم يكسر بوابات التشغيل المذكورة.

### تغييرات Card Manifest التي دخلت CI #490
- `197d34fb4e786307ac3c9e7b449b04828b63df2e`: Type Guards في `scripts/cardManifestHelpers.ts` للتحقق من Duel bundle وArabic map وEvidence وFuzz counts.
- `f0b8477fb51b09350af56dc8b47520c56b9335f6`: `readJson()` يعيد `unknown | undefined` ويفصل ENOENT عن أخطاء القراءة/JSON؛ تحقق schema للـbundle وArabic cards وEvidence.
- `05978fdd66bdaa32eaf0e576eb549bf522e840d1`: اختبارات guards وschema.
- `376c9158c0961e5ba05fb1d3a7209babfa563e3c`: رفض malformed fuzz counts بدلاً من تصفيتها بصمت، مع جعل صفوف callback من نوع `unknown`.
- `659d2b05b533ff744c3f96dd883606fa8c0cf027`: اختبارات رفض negative counts وinvalid observed_card_counts؛ وهو HEAD الذي اختبره CI #490.
- Arabic JSON الفعلي الذي فُحص يستخدم `cards` map بقيم tuple من نصين، ومتوافق مع guard الحالي.

### CI #488 و#489
- #488 Run ID `45886016288` و#489 Run ID `45886019048` أُلغيا أثناء تحديثات الفرع/تزامن commits.
- التصنيف: **cancelled**، وليس فشل اختبارات. لا تستخدمهما كدليل نجاح أو فشل.

### CI #490 — تحقق مباشر من الوظائف والخطوات
- Run ID `45886062086`؛ الرابط: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45886062086
- HEAD المختبر: `659d2b05b533ff744c3f96dd883606fa8c0cf027`، وهو مطابق لـHEAD الفرع عند إعادة الفحص.
- Job ID `140137051122`، الاسم `Node 24 · OCGCore · CPU · build · manifest`؛ الحالة `completed / success`.
- جميع الخطوات الـ16 اكتملت بنجاح: setup، checkout، Node 24، locked dependencies، pinned OCGCore data، Unit، Self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Playwright/Chromium setup، Phaser Deck-top browser regression، card/script/image/Arabic manifest، OCGCore message/prompt matrix، artifact upload.
- هذا يثبت اجتياز بوابات CI على هذا commit. لا يثبت Android فعلياً، أو شبكات P2P/TURN، أو relays end-to-end، أو Discord OAuth، أو Cloudflare Preview/Production، أو النشر.
- HEAD المباشر عند تحديث هذا القسم: `659d2b05b533ff744c3f96dd883606fa8c0cf027`.
- Blob SHA للملف قبل هذا التحديث: `8892155a1808b259ccf1718a7f39145a5cdf619f`.

### الخطوة الهندسية التالية
- إعادة عدّ `any` في الملفات المتغيرة على HEAD الحالي، وعدم الاعتماد على الأعداد التاريخية.
- البدء بـ`tests/engine/ocgcoreProjection.test.ts` بعد قراءة الملف وعقود الأنواع الفعلية، ثم `tests/integration/deck-top-lifecycle.test.ts`.
- أي استبدال لـ`any` يجب أن يستخدم نوعاً صحيحاً أو type guard أو typed harness seam؛ لا تستبدله بـ`unknown as X` دون تحقق.


## 52. CI #492 وDeck-top lifecycle typed cleanup — تحقق مباشر 2026-11-26

### CI #492 — نجاح كامل
- Run ID `45886982291`؛ الرابط: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45886982291
- commit المختبر: `c685cc6317980e4cec154f999c015983f6c9eeea`، وهو HEAD المباشر للفرع عند إعادة الفحص.
- Job ID `140140123372`؛ الحالة `completed / success`.
- اكتملت جميع الخطوات الـ16 بنجاح: setup، checkout، Node 24، locked dependencies، pinned OCGCore data، Unit، Self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top browser regression، card/script/image/Arabic manifest، OCGCore message/prompt matrix، artifact upload.
- هذا يثبت اجتياز بوابات CI المحددة على commit أعلاه، ولا يثبت Android أو WebRTC/TURN أو Discord OAuth أو Cloudflare Preview/Production أو النشر الخارجي.

### Deck-top lifecycle test typing
- الملف `tests/integration/deck-top-lifecycle.test.ts` على HEAD `c685cc6...`، blob SHA `949b9f55621cd3b44fbefb9e99bb2580434879f4`، 271 سطراً.
- فحص نصي مباشر: لا توجد أي مطابقة لكلمة `any` أو `as any` في الملف.
- التغيير يستخدم أنواع OCGCore الفعلية و`DuelNetwork` و`OcgDuel` و`Prompt` و`Action`، مع تحقق runtime عند اعتراض `update`.
- CI #492 نجح على نفس commit؛ لا تغيير مثبت في سلوك المبارزة أو assertions.

### بداية تدقيق OCGCore projection typing
- `tests/engine/ocgcoreProjection.test.ts` ما زال على blob SHA `90efec1c0609b5cad7773054c811a611c14863f0`، 1,142 سطراً.
- عدّ موحد مباشر على الملف: 356 مطابقة لـ`as any`؛ هذا عدد استعمالات نصية وليس عدد عيوب مستقلة.
- الملف ينشئ `OcgDuel` عبر `Object.create(OcgDuel.prototype)` ثم يحقن حالة داخلية اصطناعياً، ويستدعي private internals مثل `definition` و`card` و`sync` و`update`. كما يضع session/collections داخلية في الاختبار.
- هذا يثير سؤالاً معمارياً منفصلاً عن إزالة casts: هل نحتاج test harness داخلياً typed يحافظ على عزل production API، أم أن بعض الاختبارات يجب أن تستخدم public behavior / OCGCore session حقيقية؟ لم يُجر أي تعديل بعد.
- الخطوة التالية: جرد مواضع الوصول الداخلي وتصنيفها حسب method/field، ومقارنة كل منها بتعريفه وعقوده الفعلية في `src/ocgcore/duel.ts` وواجهات `ocgcore-wasm` قبل اختيار seam typed. يمنع الاستبدال الآلي بـ`unknown as X` أو توسيع واجهة الإنتاج دون مبرر.


## 53. OCGCore projection test access audit — تصنيف أولي 2026-11-26

- فُحصت النسخة الحالية من `tests/engine/ocgcoreProjection.test.ts` (46 test cases، 1,142 سطراً) مع تعريفات `OcgDuel` و`openDuel` و`UIEvent` و`Prompt` و`Action`.
- من 264 سطراً تحتوي `(duel as any)`، وُجد 190 سطراً تستدعي private projection operations مباشرة، و74 سطراً تصل إلى حالة/حقول داخلية. هذه تصنيفات سطرية متداخلة وليست أعداداً لعيوب أو استدعاءات مستقلة.
- تكرار الوصول حسب العضو: `card` 85، `definition` 73، `update` 57، `put` 22، `sync` 23، `session` 21، `emit` 12، `cardCodes` 12، `log` 9، `ids` 9، `negatedChainLinks` 4، `disabledChainLinks` 2؛ وبقية الأعضاء أقل.
- كل الاختبارات الـ46 تركز على projection behavior: هوية البطاقة وUID، snapshots، relations، chain state، shuffles، SWAP، Deck-top، reload، privacy. لا ينبغي تحويلها إلى اختبارات mock على أنها تكامل OCGCore حقيقي؛ هذه اختبارات projection داخلية مستقلة عن بوابة OCGCore integration.
- `OcgDuel` يملك constructor لا ينشئ OCGCore session بنفسه؛ ينشئ لاعبين وبطاقات أولية فقط. لذلك تجاوز constructor الحالي عبر `Object.create` ليس ضرورياً مبدئياً، ويمكن تقييم إنشاء instance طبيعي بمدخلات DeckList فارغة مع emit typed.
- `session` عقده الفعلي هو `ReturnType<typeof openDuel>`: يتضمن `rows`, `describe`, `advance`, `respond`, `field`, `moveReason`, `cards`, `close`. يجب أن يطابق fixture هذا العقد كاملاً بدلاً من `any` أو object جزئي غير متحقق.
- أنواع `UIEvent`, `Prompt`, `Action`, `OcgMessage`, `OcgResponse`, `Card`, `Player` متاحة من الوحدات الحالية؛ ينبغي استخدام discriminated unions بدلاً من callback parameters من نوع `any`.
- خيار العمل الأقل مخاطرة قيد التقييم: typed test-access helper مركزي يعزل الوصول الانعكاسي إلى private members، مع runtime guards للوظائف والـMap/Set/WeakMap والـsession، وعقود typed صريحة للرسائل والأحداث. هذا لا يغيّر واجهة OcgDuel العامة ولا يوسّع production API. يجب التأكد أن كل guard يثبت الشكل قبل assertion؛ لا يُسمح بتحويل `unknown` إلى نوع بمجرد cast.
- لم تُجرَ أي تغييرات على `tests/engine/ocgcoreProjection.test.ts` أو `src/ocgcore/duel.ts` في هذه المرحلة؛ هذه نتيجة قراءة وتصنيف فقط. يلزم تنفيذ محدود ثم CI كامل قبل قبول أي تنظيف.


## 54. Projection fixture: remove prototype bypass — 2026-11-26

- Commit: `489f1441648edc0fdac5862e4e9bd13fe91617b0`.
- Changed only `tests/engine/ocgcoreProjection.test.ts`: `adapter()` now creates `OcgDuel` through its real constructor with two empty `DeckList` values, player names, `ask=null`, and a typed no-op async emitter.
- Removed `Object.create(OcgDuel.prototype)` and the associated `unknown as OcgDuel & Record<string, any>` cast. The constructor initializes the class fields and players normally; the existing fixture then overlays only the internal state needed by projection tests.
- No production file, duel rule, card script, OCGCore ordering, test case, or assertion changed.
- This is a narrow fixture-lifecycle improvement, not the completed typed-access cleanup: 356 textual `as any` occurrences remain in this file and are not yet approved for blanket replacement.
- The commit had no workflow run visible at the first immediate API check; await CI and verify the full required gates before treating the change as accepted.



## 55. Typed OCGCore projection access helper — CI #498 نجاح كامل (2026-11-26)

### التغيير البرمجي
- HEAD المختبر: `18c2c249d217f25dd818ce5359b88d35ea7ef76f`.
- أضيف الملف `tests/helpers/ocgcoreProjectionAccess.ts` لعزل الوصول إلى private projection methods عبر `Reflect.get` مع runtime checks لنوع العضو، واستخدام `Reflect.apply` مع instance الصحيح.
- أضيفت wrappers typed لـ`definition` و`card` و`setDefinition` و`put` و`update` و`sync`، باستخدام أنواع المشروع الفعلية مثل `OcgLocPos` و`OcgMessage` و`Card` و`CardDef` و`Side` و`Zone`.
- في `tests/engine/ocgcoreProjection.test.ts` استبدلت استدعاءات private methods المباشرة بالـhelpers؛ واستُخدم `duel.equippedTo()` مباشرة لأنه public.
- أثناء المراجعة اكتُشفت فاصلة زائدة في 23 استدعاءً لـ`projectionSync`، وصُححت قبل HEAD النهائي. لا تُعامل النسخة الوسيطة ذات syntax غير الصحيح على أنها اجتازت الاختبارات.
- لم تتغير ملفات production أو قواعد اللعبة أو سلوك البطاقات أو OCGCore ordering، ولم تُحذف اختبارات أو assertions.
- بقيت **94** مطابقة نصية لـ`as any` في ملف projection بعد هذه الدفعة؛ ليست كلها من نوع واحد، ويجب معالجة كل فئة على حدة. أبرز المتبقي: `session` (21)، `emit` (12)، `cardCodes` (12)، `log` (9)، `ids` (9)، `negatedChainLinks` (4)، `disabledChainLinks` (2)، إضافة إلى أعضاء أخرى.

### CI #498 — تحقق مباشر من GitHub
- Run ID: `45889771856`; [سجل التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45889771856).
- الحالة: `completed / success`.
- Commit المختبر يطابق HEAD أعلاه تماماً.
- الوظيفة `Node 24 · OCGCore · CPU · build · manifest` اكتملت بنجاح، وجميع خطواتها الـ16 نجحت: setup، checkout، Node 24، locked dependencies، pinned OCGCore data، Unit tests، project self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Playwright/Chromium setup، Phaser Deck-top browser regression، card/script/image/Arabic manifest، OCGCore message/prompt matrix، artifact upload.
- هذه نتيجة قبول CI كاملة لهذا commit ضمن نطاق workflow. لا تثبت Android على أجهزة فعلية، أو WebRTC/TURN، أو Nostr event end-to-end، أو Discord OAuth، أو Cloudflare Preview/Production، أو النشر الخارجي.

### الخطوة التالية
- لا تُجرِ استبدالاً آلياً للـ94 cast المتبقية.
- ابدأ بتحليل `session` كـprojection fixture مميز عن OCGCore session الحقيقية، واستمد التواقيع من `ReturnType<typeof openDuel>` وواجهات المشروع الفعلية.
- بعد ذلك عالج Map/Set/WeakMap عبر helpers تتحقق من نوع البنية قبل استخدامها، ثم callbacks مثل `emit` و`ask` بعقود typed صريحة.
- أعد تشغيل الاختبارات وCI على كل دفعة؛ لا تعتبر projection fixture الجزئي دليلاً على تكامل OCGCore حقيقي.


## 56. ProjectionSessionFixture typed + CI #502 — نجاح كامل (2026-11-26)

### التنفيذ
- Commit المختبر: `681c0e3a8cc8d872f42d3fabacba981e521467f7`.
- أضيف `ProjectionSessionFixture` في `tests/helpers/ocgcoreProjectionAccess.ts`، مع أنواع مستمدة من `ReturnType<typeof openDuel>` لقراءة session/cards، وواجهة projection field محدودة وواضحة.
- أضيفت runtime guards للتحقق من شكل field snapshot: لاعبان بالضبط، و`deck_size` عدد آمن غير سالب؛ والتحقق من أن cards query يعيد Array بعناصر object أو slots فارغة null/undefined.
- `projectionSession(duel)` يتحقق من session الداخلية و`rows instanceof Map` ووجود `moveReason` function، ثم يعزل الوصول عبر facade typed. ويُتحقق من نتائج field/cards عند كل قراءة.
- استُبدلت 20 استعمالاً من `(duel as any).session as any` في `tests/engine/ocgcoreProjection.test.ts` بالـfacade typed.
- أضيف اختبار سلبي يرفض field snapshot مشوهاً ونتيجة cards ليست Array.
- إعادة العد على HEAD بعد التغيير: بقيت 52 مطابقة نصية لـ`as any` في `tests/engine/ocgcoreProjection.test.ts`، وصفر في helper الجديد. هذا عدّ نصي، وليس بالضرورة 52 موضعاً مستقلاً أو 52 عيباً. لا ندّعي إزالة جميع casts.
- لم تتغير ملفات production أو قواعد اللعبة أو سلوك البطاقات أو ترتيب OCGCore، ولم تُحذف اختبارات أو assertions.

### CI #502 — تحقق مباشر
- Run ID: `45892200858`; [سجل التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45892200858).
- الحالة: `completed / success`، وcommit المختبر يطابق `681c0e3a8cc8d872f42d3fabacba981e521467f7`.
- اكتملت جميع الخطوات الـ16 بنجاح: setup، checkout، Node 24، locked dependencies، pinned OCGCore data، Unit tests، project self-check، OCGCore/duel integration، seeded prompt-response fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top browser regression، card/script/image/Arabic manifest، OCGCore message/prompt matrix، artifact upload.
- يثبت هذا اجتياز بوابات workflow على هذا commit، ولا يثبت Android فعلياً أو WebRTC/TURN أو Nostr end-to-end أو Discord OAuth أو Cloudflare Preview/Production أو النشر الخارجي.

### الخطوة الهندسية التالية
- تابع إزالة الـ52 cast المتبقية بتصنيف كل فئة قبل تعديلها؛ لا تستخدم استبدالاً آلياً أو `unknown as X` بلا تحقق.
- المرشح التالي هو `cardCodes` و`ids` وخرائط/مجموعات projection، مع guards تتحقق من Map/Set/WeakMap وشكل عناصرها قبل استعمالها.
- أبقِ fixture projection منفصلاً بوضوح عن OCGCore session الحقيقية، وأعد تشغيل الاختبارات وCI الكامل بعد الدفعة التالية.

## 22. تحديث تدقيق ProjectionSessionFixture وCI #503–#504

### ProjectionSessionFixture وواجهات Projection
- الملفات: `tests/helpers/ocgcoreProjectionAccess.ts` و`tests/engine/ocgcoreProjection.test.ts`.
- Commit تثبيت دفعة UID/Card-code: `35fe574cd76ba9de3a3e624d2d9f9117bd7dcc4c`.
- helper `ocgcoreProjectionAccess.ts` يحتوي **0** استعمالات `as any` في النسخة التي فُحصت على فرع التدقيق.
- ملف `ocgcoreProjection.test.ts` يحتوي **31** استعمالاً متبقياً لـ`as any` بعد استبدال وصولات `session` و`cardCodes` و`ids` التي غطتها هذه الدفعة. هذا العدد يخص هذا الملف فقط، وليس المشروع كله.
- تم إنشاء facade typed لـProjection session مع runtime guards لبيانات field/cards، وإضافة guards لـWeakMap cardCodes وMap UID index.
- fixture مصمم لاختبارات Projection فقط؛ لا يمثل OCGCore session حقيقياً ولا يثبت WASM/CDB integration.
- لا تغيير في ملفات الإنتاج أو قواعد اللعبة أو ترتيب Core في هذه الدفعة.

### CI #503 — فشل اختبار واحد ثم تشخيصه
- Run ID: `45893199803`; Commit: `8ca117683cee816123004b6c2a3b59968934189e`.
- النتيجة: 846 passed / 847 total؛ فشل الاختبار `projection collection access rejects malformed UID indexes and card-code inputs`.
- السبب: `projectionCard()` يضيف البطاقة تلقائياً إلى UID index؛ لذلك كان افتراض الاختبار أن البطاقة غير موجودة افتراضاً خاطئاً.
- لم يكن الفشل دليلاً على خلل في production code أو OCGCore.

### CI #504 — نجاح كامل بعد تصحيح fixture
- Run ID: `45893634406`; Commit المختبر: `35fe574cd76ba9de3a3e624d2d9f9117bd7dcc4c`.
- الحالة النهائية: `completed / success`.
- Job واحد: `Node 24 · OCGCore · CPU · build · manifest`; جميع الخطوات الأساسية الـ16 completed/success.
- نجحت Unit tests وSelf-check وOCGCore/duel integration وseeded prompt/response fuzz وCPU benchmark وproduction build وPlaywright/Chromium وPhaser Deck-top browser regression وcard/script/image/Arabic manifest وOCGCore message/prompt matrix وartifact upload.
- التصحيح الاختباري: تفريغ UID Map داخل fixture بعد إنشاء البطاقة، لعزل حالة absent UID؛ لا تعديل production.
- الرابط: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45893634406
- النطاق: نجاح بوابات CI هذه على commit المحدد؛ لا يثبت Android أو WebRTC/TURN أو Nostr end-to-end أو Discord OAuth أو Cloudflare Preview/Production.

### تحديث الوضع
- أحدث HEAD مثبت وقت هذا التحديث: `35fe574cd76ba9de3a3e624d2d9f9117bd7dcc4c`.
- CI #504 هو أحدث تشغيل تم التحقق منه مباشرة في هذه الجولة؛ لا يعني ذلك أنه أحدث تشغيل مطلقاً ما لم تُفحص صفحة Actions كاملة.
- الخطوة البرمجية التالية المقترحة: تقليل الـ31 استعمالاً المتبقية في `ocgcoreProjection.test.ts` على دفعات صغيرة، بإضافة typed accessors محددة فقط بعد فحص تعريف `OcgDuel` وأنواع الأحداث/الـprompts، مع اختبارات رفض للمدخلات غير الصحيحة. لا نستخدم accessor عامّاً فضفاضاً ولا نغير سلوك production.

## 23. دفعة Projection event hooks ونتيجة CI #508–#509

### التنفيذ على الاختبارات
- الملفات: `tests/helpers/ocgcoreProjectionAccess.ts` و`tests/engine/ocgcoreProjection.test.ts`.
- Commit: `2724f55ed4d22092e2347e1f35439d62ad1db615`.
- أضيف `projectionSetEmitter` بعقد typed يعتمد `UIEvent`، ويتحقق من callback ومن نجاح تثبيته على fixture.
- أزيلت 21 عملية وصول غير typed تخص `log` و`emit` في ملف الاختبار؛ استُخدم `duel.log` مباشرة وواجهة event sink typed.
- إعادة العد بعد الدفعة: 10 استعمالات `as any` متبقية في `tests/engine/ocgcoreProjection.test.ts`، وصفر في `tests/helpers/ocgcoreProjectionAccess.ts`. هذا العدد خاص بهذين الملفين، وليس المشروع كله.
- المتبقي: chain/solving/disabledChainLinks/negatedChainLinks، وask callback. لا تغيير في production أو قواعد اللعبة.

### CI #508
- Run ID: `45895282492`; Commit: `77b4aac8534820ed2bfbb7b523def4c158493feb`.
- الحالة النهائية: `completed / cancelled` بعد تحديث الفرع؛ لا يصنف فشلاً ولا نجاحاً كاملاً.

### CI #509 — نجاح كامل
- Run ID: `45895350078`; [سجل التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45895350078).
- Commit المختبر: `2724f55ed4d22092e2347e1f35439d62ad1db615).
- الحالة: `completed / success`; الوظيفة الوحيدة وخطواتها الـ16 الأساسية اكتملت بنجاح.
- شمل النجاح Unit tests وSelf-check وOCGCore/duel integration وseeded prompt/response fuzz وCPU benchmark وproduction build وPlaywright/Chromium وPhaser Deck-top browser regression وcard/script/image/Arabic manifest وOCGCore message/prompt matrix وartifact upload.
- النتيجة تثبت بوابات CI المعرّفة لهذا commit فقط؛ لا تثبت Android فعلياً أو WebRTC/TURN أو Nostr end-to-end أو Discord OAuth أو Cloudflare Preview/Production.

### الخطوة التالية
- تحويل chain maps/sets و`solving` إلى helpers محددة بعقود typed وحواجز runtime.
- تحويل `ask` إلى callback بعقد `Prompt` الحقيقي، واستبدال مصفوفات الأحداث غير typed بـ`UIEvent[]`.
- عدم تغيير ترتيب chain أو تفسير رسائل OCGCore؛ الاختبارات الحالية تصادق التسلسل الموجود فقط.


## 24. Projection chain/ask typed access ونتيجة CI #514 — نجاح كامل (2026-11-27)

### التنفيذ
- HEAD المختبر: `3ddc2fd134f0718b405dcedf0f34271bae58975c`.
- الملفات: `tests/helpers/ocgcoreProjectionAccess.ts` و`tests/engine/ocgcoreProjection.test.ts`.
- أضيفت واجهات وصول محددة لـchain map وsolving card وdisabled/negated chain-link sets وask callback، مع تحقق runtime من أنواع Map/Set وصحة link/UID وcallability.
- استُبدلت الوصولات غير typed لهذه الحقول في اختبار Projection، وأضيف اختبار سلبي يرفض chain maps/flags/solving cards/ask callbacks المشوهة.
- أُضيف تضييق نوعي discriminant لـUIEvent عند فحص chainTargets.
- إعادة العد على الملفين بعد الدفعة: **0 استعمالات نصية لـ`as any`** في `tests/engine/ocgcoreProjection.test.ts`، و**0** في `tests/helpers/ocgcoreProjectionAccess.ts`. هذا لا يعني إزالة casts من بقية المشروع.
- لم تتغير ملفات production أو قواعد اللعبة أو سلوك البطاقات أو ترتيب OCGCore، ولم تُحذف اختبارات أو assertions.
- هذه helpers تخدم Projection fixtures فقط، ولا تمثل جلسة WASM حقيقية أو برهان تكامل CDB/Lua.

### CI #514 — تحقق مباشر من GitHub
- Run ID: `45901898513`; [سجل التشغيل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45901898513).
- Commit المختبر: `3ddc2fd134f0718b405dcedf0f34271bae58975c`.
- الحالة النهائية: `completed / success`.
- الوظيفة الوحيدة `Node 24 · OCGCore · CPU · build · manifest` وجميع الخطوات الـ16 الأساسية نجحت: locked dependencies، pinned OCGCore data، Unit، Self-check، OCGCore/duel integration، seeded prompt/response fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top browser regression، card/script/image/Arabic manifest، OCGCore message/prompt matrix، وartifact upload.
- يثبت هذا اجتياز بوابات CI المعرّفة لهذا commit فقط؛ لا يثبت Android على أجهزة فعلية أو WebRTC/TURN أو Nostr event end-to-end أو Discord OAuth أو Cloudflare Preview/Production أو النشر الخارجي.

### الخطوة التالية
- أُغلقت فئة الوصولات الخاصة بـProjection session والـcollections والـevent hooks والـchain/ask في هذين الملفين.
- انتقل التدقيق إلى بقية ملفات الاختبارات والـhelpers، مع جرد casts غير الآمنة والـtype escapes وتصنيفها حسب مواضعها الفعلية قبل أي تعديل.
- لا تُجرِ استبدالاً عاماً للـcasts؛ كل دفعة تحتاج contract مستمداً من المصدر واختبارات سلبية مناسبة، ثم CI كامل.

## 33. CI #516 — observer typed boundary (verified 2026-11-27)

- Run ID: `45904822631`.
- Result: `completed / success`.
- Tested HEAD: `c57b0605cc7edc62bc81b7ec91d08d6dfbe44b94`.
- All 16 primary workflow steps passed: Node 24 setup, checkout, locked dependencies, pinned Project Ignis OCGCore data, unit tests, project self-check, OCGCore/duel integration, seeded prompt/response fuzz, CPU benchmark, production build, Playwright/Chromium setup, Phaser Deck-top browser regression, card/script/image/Arabic manifest, OCGCore message/prompt matrix, and artifact upload.
- This verifies the observer-wrapper typed change in `tests/integration/ocgcore-runtime-gaps.test.ts` for the workflow gates on this exact commit. It does not establish Android-device coverage, WebRTC/TURN, Nostr event end-to-end, Discord OAuth, Cloudflare Preview/Production, or external deployment.

### Follow-up source audit: attachProjectionAudit (inspected, not yet changed)

- `OcgDuel.update(message)` is a private async method with the source contract `(message: OcgMessage) => Promise<void>`.
- `OcgDuel.sync()` is a private synchronous method; it reads the active session's authoritative field and card-location snapshots.
- `OcgDuel.lookup(location)` is a private projection lookup. The test audit currently uses it for UID continuity and Equip/Target relationship checks.
- `openDuel()` returns a session whose `cards(controller, location)` and `field()` readers are the authoritative query boundary; types should be derived from `ReturnType<typeof openDuel>`, not recreated as guessed row shapes.
- The current `attachProjectionAudit(duel: object)` still contains broad `any` access for the duel, intercepted messages, and target-location mapping. This is a remaining test-only typing debt, not evidence of a production runtime defect.
- Required ordering invariant for a safe typed replacement: inspect each typed OCG message before delegating to the original `update`; then delegate to original `sync` before checking post-sync UID/equip/target state. Preserve the existing invalidation behavior for `REMOVE_CARDS` and shuffle/swap messages. Do not change production OCGCore message order.
- No code change to `attachProjectionAudit` is claimed in this entry. The next implementation batch must add narrow typed wrappers/readers and malformed-input guards, then pass the full CI workflow before being accepted.


## 34. إعادة تثبيت الحالة من GitHub — 2026-11-27 (مراجعة استئناف كاملة)

### 34.1 الحالة الحالية المباشرة
- فرع التدقيق: `audit/engine-quality-roadmap-20261123`.
- HEAD: `4f2f279240404f64e23e64f849997f60af4e4325`.
- `main`: `dea523b07dc69c222358606f8c5887d98094d956`.
- فرع R6: `audit/r6-forensic-2026-11-22` عند `999ba47ae32a166d23565d2040ed6c0e677c3d73`.
- أشجار Git recursive غير مبتورة: فرع التدقيق 593 entries، main 542، R6 566. هذه أعداد عناصر Git tree (ملفات ومجلدات)، وليست أعداد الملفات وحدها.
- PR #2: Open / Draft / Not merged، head يطابق HEAD أعلاه، base هو main. GitHub يعرض 562 commits و74 changed files (+20,613 / -344). لا merge ولا تعديل main.
- ملف الجرد هذا كان 1,334 سطراً قبل هذا الملحق؛ يجب اعتبار أي HEAD أو run مذكور قبل هذا الملحق لقطة تاريخية.

### 34.2 CI inventory — جلب كامل للصفحات
- جرى جلب كل صفحات Actions runs: 664 تشغيلًا، موزعة على فرع التدقيق 523 وعلى R6 عدد 141.
- المحصلة الإجمالية لكل التشغيلات المسترجعة: 188 success، و278 cancelled، و198 failure. هذه الأعداد تجمع الفرعين وكل التاريخ؛ لا تعني أن الفرع الحالي لديه 198 عيباً، ولا يجوز جمع cancelled مع failures.
- أحدث تشغيل هو GitHub run number **523**، Run ID `45965492535`، على HEAD الحالي أعلاه، والنتيجة النهائية **completed / success**.
- التشغيل #523: كل الخطوات نجحت، وتشمل npm ci/Node 24، تجهيز OCGCore pinned، Unit، Self-check، OCGCore/duel Integration، seeded prompt/response fuzz، CPU benchmark، production build، تثبيت Playwright/Chromium، Phaser Deck-top browser regression، Card Manifest، OCGCore message/prompt matrix، ورفع artifact.
- Artifact: ID `15182344440`، SHA256 ZIP `5b4b1fee2f32f33e065546b90ed037a16cfb8c80d82bc617fb8356afc70f86aa`; يتضمن 8 تقارير/صور، ورابطه: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45965492535/artifacts/15182344440
- الاختبارات الستة التي كانت تفشل في #519 ظهرت جميعها ناجحة بالاسم في log #523:
  1. equip/target UIDs stay synchronized through activation and destruction after every core transition batch
  2. Snatch Steal preserves the equipped monster UID through control transfer and returns it after Equip destruction
  3. real OCGCore SWAP preserves equipped target UID through sequence exchange and later Equip destruction
  4. a target that leaves MZONE and returns before resolution keeps its UID but loses the old chain relation
  5. a targeted monster that is banished face-down and returns before an earlier link resolves keeps its UID but loses the old relation
  6. an equipped monster keeps its Equip UID through an opposing Enemy Controller move before an earlier MST link destroys the Equip
- #519: Run ID `45963296114`, failure على commit `492510385c1e77d73f8dc7c7faa5974d862ba2cb` بسبب helper لم يربط native `session.cards` في `projectionSession`; لم يكن فشل Core. الإصلاحان: helper commit `6a3cf20674afddc13b4886ee8556db500f4d18a2`، واختبار commit `4f2f279240404f64e23e64f849997f60af4e4325`. #523 يثبت الآن أن الستة اجتازت OCGCore/duel integration.
- #522 Run ID `45965455586` ملغى عند تحديث الفرع؛ لا يصنف نجاحاً أو فشلاً.
- تنبيه تصحيح ترقيم: Run ID `45893199803` الذي سُمّي في بعض الملاحظات السابقة CI #503 يظهر في GitHub الرسمي كـrun number **506**، وRun ID `45893634406` الذي سُمّي سابقاً #504 يظهر كـrun number **507**. استخدم GitHub run_number الرسمي مع Run ID؛ صحح المراجع المستقبلية ولا تعِد كتابة التاريخ دون إبقاء التوضيح.
- جميع نتائج CI تظل مرتبطة بالـcommit الذي اختبرته؛ لا تثبت Android أو WebRTC/TURN أو Nostr end-to-end أو Discord OAuth أو Cloudflare Preview/Production أو النشر.

### 34.3 لقطة Manifest الفعلية من #523
- Runtime catalog: 3,155؛ runtime token records: 37؛ unique IDs: 3,208؛ legacy YGO catalog: 1,110.
- OCGCore bundle available: 3,343 CDB rows و2,683 Lua scripts.
- CDB: 3,183 exact passcode match، 16 name-only candidates غير مؤكدة، 9 missing/unavailable.
- Lua: 2,537 direct scripts، 610 normal monsters لا تحتاج effect script، 36 token records لا تحتاج script، 16 name-only Lua candidates غير مؤكدة، 9 CDB missing without exact script؛ exact CDB/script required missing = 0.
- صور: 775 source image references، 3 local filename matches، 0 runtime art refs صريحة؛ external resolver configured لـ3,201 لا يثبت قابلية جلب الصور.
- العربية: 3,190 سجل اسم/نص، 11 passcode بلا ترجمة مطابقة، و7 سجلات بلا passcode.
- 653 بطاقة مدرجة في premade character decks؛ smoke exercised 1,115؛ OCGCore fuzz observed 650 (لا يعني سلوك كل بطاقة مثبتاً).
- OCGCore Message Matrix: 94 message types، و17 review_required؛ هذا تصنيف مراجعة وليس عدد Bugs.
- قيود Manifest: source catalog وruntime catalog مجموعتان مختلفتان؛ الاسم وحده لا يثبت CDB/Lua؛ الصور الخارجية/المراجع القديمة لا تثبت وجود art محلي أو ترخيصه؛ fuzz observation لا يساوي behavioral validation.

### 34.4 مراجعة Projection الحالية
- `tests/helpers/ocgcoreProjectionAccess.ts`: 357 سطراً، صفر نصوص `any` وصفر `as any`.
- `tests/engine/ocgcoreProjection.test.ts`: 1,220 سطراً، صفر `any` وصفر `as any`.
- أضيف native `session.cards` reader في `projectionSession` مع `Reflect.apply` على session الأصلية وحارس `assertCardRows`، مع الإبقاء على خطأ fixture الاصطناعي عند عدم وجود reader.
- أضيف اختبار يثبت استدعاء قارئ البطاقات الأصلي بالـcontroller/location الصحيحين ورفض نتيجة مشوهة ليست Array.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: 7,098 سطراً، ما زال يحوي 20 استعمالاً لـ`as any` (والكلمة any في التعليقات/الأنواع أكثر من ذلك). لا تزال هذه ديون typing في test code؛ لا تحذفها آلياً ولا تعتبرها عيوب production.
- `attachProjectionAudit(duel: OcgDuel)` يستخدم حالياً typed wrappers وقراءة session cards عبر helper، ويحافظ على ترتيب inspect-before-update وsync-before-assert. لكن بقية الملف فيها وصولات داخل observer/اختبارات أخرى عبر `as any`؛ يجب تصنيف الـ20 استعمالاً كلٌّ على حدة قبل إصلاحها.
- CI #523 نجح بعد ربط native reader، بما في ذلك اختبارات Equip/Target الستة أعلاه.

### 34.5 فحص أولي لاتساق المشروع
- شجرة الفرع الحالية تضم 593 tree entries، وأقسام التطبيق الرئيسية ظاهرة: `src/app`, `src/data`, `src/engine`, `src/i18n`, `src/multiplayer`, `src/ocgcore`, `src/scenes`, `src/ui`, `tests`, `scripts`, `assets`, `worker`, `docs`, `AUDIT`.
- `package.json`: Node engine 24.x؛ TypeScript 5.6.3، Vite 8.3.8، Phaser 3.90.0، ocgcore-wasm 0.1.6، trystero 0.27.0، nostr-tools ^2.26.0. CI يثبت dependencies عبر npm ci.
- TypeScript: `strict: true`, `noEmit: true`, `skipLibCheck: true`; tsconfig.build يشمل `src` فقط. اختبارات TS تنفذ عبر tsx، ولذلك نجاح build لا يعني أن جميع test files مشمولة في typecheck مستقل.
- Workflow واحد `.github/workflows/quality-gates.yml` على Node 24؛ يشغل Unit، self-check، integration، OCGCore fuzz، CPU benchmark، build، Chromium E2E، manifests/matrix وartifact upload. لا توجد في هذا workflow بوابات حية لـAndroid/WebRTC/Discord/Cloudflare production.
- README يذكر `game-data/` و`.recovery/` كمصادر خام خارج المستودع؛ tree الحالي لا يحتوي مجلد `game-data` ولا `.recovery`. لذلك `verify:original` وعمليات import/coverage التي تعتمد على تلك الملفات لا يمكن اعتبارها متاحة من clone وحده. لا تنشئ ملفات بديلة لتجاوز الحاجز.
- `wrangler.jsonc` يحدد موارد Cloudflare وD1/DO/Rate Limit وأسماء قواعد بيانات ومعرفات؛ وجود config ليس دليلاً على اتصال/نشر أو صلاحية الأسرار. لا تتصل ببيئة بعيدة دون إذن.
- `README.md` يصف بعض مسارات multiplayer والـWorker؛ يجب مقارنة كل وصف بالـruntime الحالي، وعدم تحويل وجود dependency أو endpoint إلى ادعاء تكامل end-to-end.

### 34.6 ما ثبت وما بقي بعد إعادة الفحص
**ثبت على HEAD الحالي عبر CI #523:** Unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark الداخلي، production build، Chromium/Phaser Deck-top browser regression، Manifest، Message Matrix ورفع artifact؛ كما اجتازت حالات Equip/Target الست المذكورة.

**لم يثبت بعد:** Android/WebView وجهاز فعلي؛ WebRTC/ICE/TURN بين شبكتين؛ Nostr event signed publish/receive end-to-end؛ Discord OAuth مع تطبيق اختبار؛ Cloudflare Preview/D1 عن بعد؛ replay/lockstep بين عميلين مستقلين؛ قياسات ذاكرة/FPS/حرارة على هاتف؛ كل قواعد/بطاقات/Prompts OCGCore؛ توفر الصور الخارجية وترخيصها؛ استعادة raw game-data/recovery أو إعادة إنتاج baseline التاريخي من تلك الملفات.

### 34.7 خطة المراجعة الشاملة التالية
1. إكمال خريطة commits منذ merge-base مع main، وربط commits PR #2 (562 وفق GitHub PR metadata) بالمراحل والملفات والاختبارات؛ لا تعتبر أرقام المراحل متصلة أو مكتملة من وجود التقارير فقط.
2. مقارنة محتوى الملفات الحرجة بين main وR6 وفرع التدقيق، وتحديد أي اختلافات غير موثقة أو ملفات حالة متعارضة.
3. مراجعة الكود بحسب المسارات: app/scene lifecycle، card catalog/effects، engine rules/selftest، OCGCore WASM/session/messages/choices/projection/CPU، multiplayer lockstep/replay/spectator/relay، Worker/D1/OAuth/TURN، assets/i18n/storage، scripts/build/import/coverage.
4. جرد كل `as any` وnon-null assertion وcasts وcatch-empty وTODO/disabled checks في src/tests/scripts/worker، مع تصنيف المخاطر وعدم تعديل آلي.
5. قراءة كل تقارير المراحل 0–76 وربطها بcommit/CI/artifact؛ الفجوات المعروفة في ملفات المرحلة 0/20/24/29/38 يجب أن تبقى gaps إلى أن يُعثر على مصدرها.
6. إعادة فحص كل فشل تاريخي على HEAD الحالي أو توثيق سبب عدم انطباقه؛ لا تنسب فشل fixture إلى Core.
7. تحديث CURRENT_STATE وNEXT_STEPS وAUDIT_MASTER_FINDINGS بعد اكتمال المطابقة، ثم تشغيل CI كامل بعد كل دفعة كود.

**حكم الجولة:** المشروع في وضع أفضل ومسنود ببوابات CI كاملة ناجحة على HEAD الحالي، لكن لا توجد بعد قاعدة أدلة كافية لوصفه بأنه مدقق بالكامل من commit 0 أو أن جميع تكاملاته الحية مكتملة. هذه مراجعة تأسيسية متجددة؛ ستستمر حسب الخطة أعلاه دون تغيير main أو دمج PR.


## 35. مراجعة الجذور والفروع والهوية القانونية للبطاقات — 2026-11-27

### 35.1 الجذر التاريخي وحدود عبارة «من البداية»
- Git merge-base بين فرع التدقيق وmain هو ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081 بعنوان Add verified R6 project، ولا يظهر له parent؛ أي أن المستودع المتاح يبدأ من snapshot بتاريخ 2026-11-22، ولا يتيح Git history أقدم يمكن مراجعته commit-by-commit.
- يمكن تدقيق كل ما هو متاح منذ root commit وربط تقارير المراحل الأقدم، لكن لا يمكن الادعاء بإعادة بناء تاريخ المشروع الأصلي قبل 2026-11-22 من هذا المستودع وحده.
- docs/COMPLETE_PROJECT_AUDIT_AR.md نفسه يذكر أن 0–18 أرشيفية/ملخصة، وأن تقارير بعض المراحل 0/20/24/29/38 غير متوفرة، وأن 19–48 لا تشكل سلسلة commits كاملة. مراحل 49–76 لها ملفات مرحلة مفصلة؛ وجود الملف لا يعني إعادة تنفيذ كل سيناريو.
- لا تخلط CI run number #449 مع «المرحلة #449». المرحلة الأعلى في ملفات التقارير هي 76؛ CI #526 هو تشغيل GitHub Actions.

### 35.2 مقارنة Git الحالية
- HEAD المختبر #526: b50d5230110f5f826219edb7ec07faaf8fddb785.
- main: dea523b07dc69c222358606f8c5887d98094d956.
- PR #2: Open / Draft / Not merged؛ 565 commits ahead من merge-base، 2 commits behind main، 79 changed files، +20,804 / -363، GitHub mergeable=true وmergeable_state=clean. لا يعني ذلك أن PR دُمج أو أن كل الاختبارات الحية اكتملت.
- main لديه commitين بعد merge-base: 0fcd أضاف CPU benchmark، ثم dea523 تراجع عن الإضافة العرضية في main؛ فرع التدقيق يحتفظ بالـbenchmark ضمن PR.
- R6 branch HEAD: 999ba47ae32a166d23565d2040ed6c0e677c3d73. هو فرع forensic مستقل ومتباعد، وله 21 ملفاً إضافياً و34 ملفاً مشتركاً بمحتوى مختلف عن فرع التدقيق في المقارنة السابقة؛ لا cherry-pick شامل.
- Git tree counts: فرع التدقيق 593 entries / 543 blobs؛ main 542 / 496؛ R6 566 / 517. لا توجد ملفات main محذوفة من شجرة التدقيق في مقارنة الملفات التي جرى جلبها.
- CI Actions inventory بعد #526: 667 تشغيلًا؛ 526 على فرع التدقيق و141 على R6؛ الإجمالي 190 success و199 failure و278 cancelled. هذه أرقام تاريخية لكل التشغيلات والفرعين وليست عدد العيوب الحالية.

### 35.3 اكتشاف خلل تجاوز حد نسخ البطاقات وإصلاحه
- مقارنة R6 مع الفرع الحالي كشفت أن R6 كان يحتوي canonicalization غير موجودة في الفرع الحالي. تأكدت المطابقة من بيانات sourceCards.ts وcardImagePasscode() نفسها، لا من تشابه الاسم:
  - ygo_720 وygo_104727 → passcode 76792184.
  - ygo_105231 وocg_29762407 → passcode 29762407.
  - ygo_105242 وocg_89194033 → passcode 89194033.
- قبل الإصلاح كان validateDeck يعدّ IDs منفصلة، ما يسمح نظرياً بتجاوز حد 3 نسخ عند توزيع النسخ بين alias وcanonical ID. هذا خلل قانونية deck مثبت من منطق المصدر، وليس تغييراً في قواعد البطاقة.
- إصلاح commit 61f0e7634e9bb5ca5b8cfa9fb5d47d28c32ffda4:
  - CARD_ID_ALIAS_TO_CANONICAL يعلن العلاقات الثلاث.
  - cardIdentityKey() يستخدم OCGCore passcode كهوية فعلية، مع fallback للـID عندما لا يوجد passcode.
  - copyLimit() يطبق أشد حد بين كل تمثيلات البطاقة ذات passcode واحد.
  - validateDeck() يجمع نسخ Main وExtra حسب الهوية الفيزيائية.
  - Deck Editor يخفي alias المكرر ويحسب badges/limits عبر الهوية الموحدة.
  - passcode-only import يختار canonical ID.
  - IDs القديمة تبقى مقروءة في saved decks؛ لا migration قسرية ولا تغيير أسماء محفوظة.
- أضيفت اختبارات Unit للتحقق من alias map، بقاء IDs المحفوظة، حد 3 عبر alias/canonical، وأشد copy limit؛ واختبار import canonicalization؛ واختبار Integration يقارن live CDB code لكل زوج.
- CI #525 Run ID 45967269379 فشل 1 من 853 Unit: اختبار starter round-trip توقع alias ID القديم حرفياً بعد passcode import. الاختبارات الثلاثة الجديدة للهوية/القانونية نجحت. لم يكن الفشل في Core أو deck validator.
- commit b50d5230110f5f826219edb7ec07faaf8fddb785 صحح round-trip assertion ليقارن canonical physical identity، مع إبقاء اختبار منفصل أن saved alias IDs تظل valid.
- CI #526 Run ID 45967523042: success كامل على HEAD b50d523؛ Unit 853/853، OCGCore/duel integration 119/119، Self-check، seeded prompt-response fuzz، CPU benchmark، Production build، Chromium browser regression، Manifest، Message Matrix وArtifact upload كلها نجحت.
- اختبارات alias المحددة التي ظهرت ناجحة في #526: passcode-only imports normalize aliases؛ saved IDs share identity؛ deck validation combines aliases؛ strictest per-card limit؛ declared aliases map to same live OCGCore passcode.
- Artifact #526: 15182918998، 855,184 bytes.

### 35.4 مراجعة الفروق بين فرع R6 والفرع الحالي
- R6 يحتوي scripts/browserSmoke.mjs (556 سطراً) واختبار Chromium touch 390×844 يمر عبر RPS، أول prompt حي من OCGCore، Deck Editor create/add/remove/long-press/pointercancel/filter/pagination، Flute + Lord of D. + Blue-Eyes، وRaigeki → Graveyard → Monster Reborn.
- هذا الاختبار يعتمد Debug-only DOM diagnostics في نسخة R6 من DuelScene.ts (duelPromptSequence، duelSelectionMap، duelZoneMap، duelPositionMap، duelAuditBoard وغيرها). هذه diagnostics والسكريبت غير موجودة في فرع التدقيق الحالي؛ لا تعتبر نتائج R6 دليلاً على أن current HEAD نفذها.
- الحالي يشغل scripts/test-browser-e2e.mjs على Chromium 1440×900 reduced motion. الاختبار يستخدم window.__game، يوقف duel، ويزرع Projection markers لتجربة visibility/Deck-top. التقرير نفسه يصرح أنه لا يثبت كل انتقال live Core. لذلك current browser gate لا يثبت Flute/Reborn عبر touch أو Android.
- R6 docs/EFFECTS.md أصلح وثيقة قديمة؛ الوثيقة الحالية في الفرع كانت تقول «do not embed OCGCore/Lua» بينما README نفسه يذكر أن OCGCore/WASM هو المحرك الحي، كما أن README كان يحمل Vite 5 badge رغم Vite 8، ويقول في قسم Card data إن Lua scripts لا تُنفذ. جرى تحديث README وdocs/EFFECTS.md في commit التوثيق الحالي لتوحيد الحقيقة.
- R6 RC-009 الخاص بـCHAIN_DISABLED كان أقدم من معالجة الفرع الحالي: current src/ocgcore/duel.ts يحتفظ بعلامتي disabledChainLinks وnegatedChainLinks حتى CHAIN_SOLVED ويصدر resolve واحداً، مع اختبار current يفرق activation negation عن effect disable. لا تنقل R6 implementation القديمة فوق هذا المسار.
- R6 RC-003 (Smart/Auto قد يمرر optional chain windows) لا يزال موضوع مقارنة deterministic بين Smart وAlways، وليس إثبات Bug عام.
- R6 RC-004 (online disconnect) لا يزال غير مشخص؛ اختبارات lockstep المحلية لا تثبت ICE/TURN بين أجهزة عامة.

### 35.5 حالة الدليل الحالية والديون المفتوحة
- Current CI #532 يثبت 854 Unit و119 Integration في حدود السيناريوهات المشمولة؛ لا يثبت كل بطاقات OCGCore أو كل rulings.
- Manifest #526: 3,208 unique IDs؛ 3,155 runtime catalog؛ 37 token records؛ 1,110 YGO catalog؛ CDB 3,343 rows؛ Lua 2,683 scripts؛ exact passcode 3,183؛ name-only CDB/Lua candidates 16 غير مؤكدة؛ missing/unavailable 9؛ direct scripts 2,537؛ normal monsters 610 وtokens 36 بلا script منفصل مطلوب؛ exact script-required gaps 0؛ local image matches 3 من 775 source references؛ runtime art references 0؛ Arabic records 3,190 و11 passcode missing و7 without passcode. وجود script/row لا يثبت effect correctness.
- Message Matrix الحالية 94 message types و17 review_required (تصنيف static review، وليس 17 Bug).
- Type debt: src/engine/duel.ts وsrc/engine/ai.ts ما زالا يستخدمان any في legacy dynamic effect state/ask return. tests/integration/ocgcore-runtime-gaps.test.ts ما زال به 5 استعمالات as any بعد إزالة 15 من أصل 20 على commits 6157079 و2e26e19 و41d6062؛ لا إزالة آلية. إضافة إلى ذلك توجد annotations `: any` قديمة منفصلة لا تدخل في عدد casts هذا.
- TypeScript strict=true، لكن tsconfig.build يشمل src فقط؛ نجاح build لا يعني typecheck مستقل لكل test files.
- current CI browser test لا يغطي touch mobile effect flows. يجب port/adapt R6 smoke مع diagnostics محصورة في Debug mode، ثم CI كامل.
- التوثيق الأعلى متزامن الآن مع CI #532 ونتائجه؛ تبقى أي نتائج أقدم سجلات تاريخية.

### 35.6 خطة الاستمرار
1. Port/adapt R6 browser smoke and Debug-only diagnostics إلى current branch دون تغيير OCGCore semantics، وإضافة خطوة CI مستقلة.
2. مواصلة مراجعة 5 استعمالات as any المتبقية في runtime-gaps test، ثم legacy any في engine/AI بأدوات types واضحة.
3. مراجعة جميع 94 OCGCore message families، مع فصل handled/ignored/unobserved/terminal.
4. إعادة تشغيل deterministic chain-mode Smart/Always، replay/lockstep/spectator/hidden-info.
5. فحص Worker/D1/auth/TURN/Nostr من المصدر ثم بيئة Preview معزولة وبإذن، لا Production.
6. اختبار Android حقيقي وقياسات heap/FPS/lifecycle عند توفر جهاز.
7. لا merge PR #2 ولا تعديل main دون إذن صريح.

**الحكم بعد الجولة:** HEAD 41d60622fdd737a4bbdbf50417d103c32e141105 اجتاز CI #532 بالكامل (854 Unit / 119 Integration)، وأزيلت 15 من أصل 20 استعمالاً as any من اختبار OCGCore دون تغييرات إنتاجية؛ بقيت 5. هذا لا يساوي اكتمال تدقيق تاريخ المشروع قبل root snapshot، ولا إثبات mobile/network/cloud integrations. استمر وفق الخطة أعلاه.


## 36. Typed Projection integration fixtures — 2026-11-27 / CI #528

- Commit: 61570793078aa04785d513a2975ea2f4fad85c72.
- CI #528 Run ID 45970999295: success كامل على commit نفسه. Unit 854/854، Self-check، OCGCore/Duel Integration 119/119، seeded prompt/response fuzz، CPU benchmark، Production build، Playwright/Chromium، Phaser Deck-top regression، Card/Script/Image/Arabic manifest، OCGCore Message/Prompt Matrix وArtifact upload كلها نجحت.
- التعديل حصر الوصول إلى OcgDuel.engineFirst وOcgDuel.session خلف projectionSetEngineFirst() وprojectionAttachSession()، مع runtime guard لعقد جلسة openDuel الأصلية.
- أضيف اختبار سلبي يرفض side=2 ويرفض جلسة غير مكتملة دون استبدال fixture الحالية. استُخدمت projectionUpdate() وprojectionSync() الموجودتان بدلاً من الوصول عبر as any إلى private methods.
- التغيير شمل ثلاثة ملفات اختبار فقط: tests/helpers/ocgcoreProjectionAccess.ts وtests/engine/ocgcoreProjection.test.ts وtests/integration/ocgcore-runtime-gaps.test.ts. أزيلت 10 من 20 استعمالاً لـas any في ملف Integration؛ بقيت 10 لمراجعتها على دفعات لاحقة. لم يتغير src/ أو سلوك اللعبة أو ترتيب OCGCore أو بيانات البطاقات.
- سجلات CI أظهرت npm warning أن esbuild@0.28.2 install script غير مدرج في allowScripts؛ التثبيت والـbuild نجحا، ولم تُخفَ رسالة التحذير.
- حدود الإثبات: CI #528 يثبت بوابات workflow المحددة على هذا commit فقط؛ لا يثبت Android فعلياً أو WebRTC/ICE/TURN بين أجهزة عامة أو Nostr signed publish/receive أو Discord OAuth أو Cloudflare Preview/Production/D1 البعيدة أو صحة كل تأثير بطاقة.
- PR #2 لا يزال Open/Draft/Not merged؛ HEAD على فرع التدقيق فقط. لا دمج ولا تغيير لـmain.
- الخطوة التالية: مراجعة الـ10 casts المتبقية individually، بدءاً من update/sync observers وtyped OCGCore prompt/response narrowing؛ لا تحويل جماعي ولا تقليل assertions.

**الحكم:** الدفعة #36 مثبتة باجتياز CI كامل دون تغييرات إنتاجية.

## 37. Typed OCGCore update observers — 2026-11-27 / CI #530

- Commit: 2e26e19bb981747221863bbea25df39ec4849c92.
- CI #530 Run ID 45972433977: completed / success على commit نفسه. Unit 854/854 وIntegration 119/119، ونجحت Self-check وseeded prompt/response fuzz وCPU benchmark وProduction build وPlaywright/Chromium وPhaser Deck-top regression وCard/Script/Image/Arabic manifest وOCGCore Message/Prompt Matrix وArtifact upload.
- أزيل استعمالان إضافيان من as any في tests/integration/ocgcore-runtime-gaps.test.ts؛ استُبدل private update monkey-patching بمساعد projectionWrapUpdate(duel, wrapper) الموجود مسبقاً والمقيّد بنوع OcgMessage وبـnext typed.
- لم تتغير أي ملفات إنتاجية أو helper أو قواعد لعبة أو ترتيب رسائل. بقيت 8 استعمالات as any في ملف Integration للمراجعة الفردية.
- سجل CI أكد Unit 854/854 وIntegration 119/119، ونجحت اختبارات equip/target UID وSnatch Steal وSWAP وEnemy Controller/MST في السجل. تحذير npm المتعلق بـesbuild@0.28.2 install script غير المدرج في allowScripts بقي غير مانع؛ لم يُخفَ ولم يغير مسار build.
- حدود الإثبات: نجاح CI #530 يثبت البوابات المحددة فقط على هذا commit، ولا يثبت Android أو اتصالات WebRTC/TURN/Nostr/Discord OAuth أو Cloudflare/D1 البعيدة.
- PR #2 ما زال Open/Draft/Not merged؛ لا دمج ولا تعديل main.
- الخطوة التالية: مراجعة casts الثمانية المتبقية، مع فصل typed response narrowing عن private session/lookup/sync access؛ لا استبدال شامل ولا تقليل assertions.

**الحكم:** الدفعة #37 اجتازت CI الكامل دون أي تعديل إنتاجي.

## 38. Typed OCGCore prompt/response narrowing — 2026-11-27 / CI #532

- Commit: 41d60622fdd737a4bbdbf50417d103c32e141105.
- CI #532 Run ID 45973729373: completed / success على commit نفسه. سجل Unit 854/854 وIntegration 119/119، مع نجاح Self-check وseeded prompt/response fuzz وCPU benchmark وProduction build وPlaywright/Chromium وPhaser Deck-top regression وManifest (3,208 cards) وMessage Matrix (94 types؛ 17 تحتاج handler review) وArtifact upload.
- أزيلت 3 casts إضافية من `as any` بالاعتماد على discriminated unions المثبتة في الحزمة المثبتة `ocgcore-wasm@0.1.6`: OcgMessage.SELECT_CHAIN وOcgResponse.SELECT_CHAIN وSELECT_EFFECTYN. تم تضييق النوع قبل قراءة selects/code/index، ولم يجرِ استبدال cast بآخر.
- التغيير في `tests/integration/ocgcore-runtime-gaps.test.ts` فقط؛ بقيت 5 استعمالات `as any` من أصل 20. لم تتغير Production source أو بيانات البطاقات أو قواعد اللعبة أو ترتيب رسائل OCGCore.
- لا تزال في الملف نفسه annotations `: any` قديمة منفصلة (رُصدت 159 عند المراجعة الحالية قبل التوثيق)؛ هذا رقم أوسع ومختلف عن casts الخمسة، ويحتاج جرداً وإزالة تدريجية مستقلة لا استبدالاً آلياً.
- سجل CI أظهر npm warning غير مانع بشأن `esbuild@0.28.2` install script غير المدرج في `allowScripts`؛ تثبيت الاعتماديات والـbuild نجحا. لا تُخفِ الرسالة ولا توافق عليها تلقائياً دون مراجعة سياسة المشروع.
- حدود الإثبات: CI #532 يغطي بوابات هذا workflow على commit المحدد، ولا يثبت Android أو WebRTC/ICE/TURN بين أجهزة عامة أو Nostr signed publish/receive أو Discord OAuth أو Cloudflare Preview/Production/D1 البعيدة أو صحة جميع effects/rulings.
- PR #2 ما زال Open/Draft/Not merged؛ لا merge ولا تعديل `main`.
- الخطوة التالية: تدقيق 5 casts المتبقية، بدءاً من قراءة Core REMOVED rows ثم wrap update/sync وcard-code/UID access؛ إضافة runtime guards لأي helper جديدة ثم CI كامل.

**الحكم:** الدفعة #38 اجتازت CI الكامل دون تغييرات Production.

## 39. Typed OCGCore trace collections and responses — 2026-11-27 / CI #539

- Previous verified HEAD: `06d27f4c16af92d83d9be1f94ce7028365af3e92`; CI #538 Run ID 45977430582 completed successfully.
- Commit: `16cffcfc41aa8736756a51f18c4059ee07eb062b`.
- [CI #539 completed / success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45983607410) on this exact commit. All 16 workflow steps passed: locked install, pinned OCGCore, Unit 855/855, Self-check, OCGCore/Duel Integration 119/119, seeded prompt/response fuzz, CPU benchmark, production build, Playwright/Chromium, Phaser Deck-top browser regression, card/script/image/Arabic manifest, OCGCore message/prompt matrix and artifact upload.
- In `tests/integration/ocgcore-runtime-gaps.test.ts`, replaced 58 broad `: any` annotations with API-backed types: 24 message arrays as `OcgMessage[]`, 8 UI event arrays as `UIEvent[]`, one response array as `OcgResponse[]`, and 25 response locals as `OcgResponse | undefined`. The `UIEvent` type is imported from the actual engine event union; OCGCore message/response types come from pinned `ocgcore-wasm@0.1.6`.
- Current exact scan of that file: **0 `as any` casts** remain; **83 `: any` annotations** remain for separate review. Do not conflate the two counts. This batch changes types only; no assertions, test cases, engine behavior, production files, card data, game rules or OCGCore ordering were changed.
- CI log confirms Unit 855/855 and Integration 119/119; both have zero failures/cancellations/skips. Manifest contains 3,208 unique card IDs; Message Matrix covers 94 message types with 17 static `review_required` classifications (not 17 confirmed bugs).
- npm emitted a non-blocking install-script warning for `esbuild@0.28.2` not being covered by `allowScripts`; locked install and production build succeeded. Warning was not suppressed or auto-approved.
- Evidence boundary: this CI proves only the listed workflow gates on this commit. It does not prove Android/WebView on a physical device, public-device WebRTC/ICE/TURN, Nostr signed publish/receive, real Discord OAuth, remote Cloudflare Preview/Production/D1, every card ruling/effect, or two-client public-network replay/lockstep.
- PR #2 remains Open/Draft/Not merged; HEAD remains on the audit branch. No merge and no change to `main`.
- Next: review the remaining 83 `: any` annotations by semantic group. Prioritize typed prompt/message discriminants and card-row query shapes; use exact API-derived types and negative tests where a boundary helper is added. Do not mass-delete annotations or replace them with inaccurate casts.

**الحكم:** الدفعة #39 اجتازت CI الكامل على commit نفسه، مع 855 Unit و119 Integration، ودون أي تعديل إنتاجي.

 
## 40. ProjectionSessionFixture/query guards — 2026-11-27 / CI #549

- Verified branch head before documentation: `2f2295e70dc037e4bcfd94ab43de3237b2d5fb5a`; CI #549 Run ID `45991398998` completed/success.
- All workflow gates passed: Unit **855/855**; OCGCore/Duel Integration **119/119**; Self-check; seeded fuzz **100/100** duels, **70,486** accepted responses, zero unanswered/rejected, **2,856,506** projected-card checks; CPU benchmark; Production Build; Chromium Deck-top browser regression **12/12**; Manifest; Message Matrix; artifact upload.
- OCGCore assets prepared from pinned data: duel bundle 3,343 cards / 2,683 Lua scripts.
- Manifest records 3,208 unique IDs, 3,183 exact CDB passcode matches, 16 unverified name-only candidates, 9 missing/unavailable, 775 source image references, 3 local matches, 0 runtime art references, and 11 Arabic passcode gaps. These are inventory metrics, not behavioral validation.
- Matrix reports 94 message types and 17 static review_required classifications; not confirmed defects.
- Browser E2E covers 12 Deck-top visibility scenarios in real Vite/Phaser but seeds projected markers; it does not replace live Core trace coverage of every transition.
- CI #548's only new failure was an unsupported expectation that the target query row expose `targetCards` in the target leave/re-entry scenario. Commit #549 removes only that new assumption. Existing runtime checks for `IsRelateToEffect`, stale-relation invalidation, stable UID, MOVE order and projection reconciliation remain.
- No Production source, card data, game rules or OCGCore ordering changed in this correction. PR #2 remains Draft/Open/Not merged; main untouched.
- [CI #549](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45991398998); [Artifact #15193803105](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45991398998/artifacts/15193803105).
- Next review: trace `duelQuery` / `duelQueryLocation` output mapping in `src/ocgcore/session.ts` and its projection consumers before asserting target/equip relation fields.

 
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


## مراجعة Chain / Equip / Target — 2026-11-27

- أضيف التقرير [CHAIN_EQUIP_TARGET_LIFECYCLE_2026-11-27.md](CHAIN_EQUIP_TARGET_LIFECYCLE_2026-11-27.md).
- تمت مراجعة مسار `WIN` مقابل `CHAIN_END` و`advance()` و`OcgDuel.run()`: لا يوجد مسح لـ`logLines` عند WIN، وتُعالج رسائل الدفعة قبل حدث `end`. لا يوجد بعد إثبات أن Replay/Spectator يحتفظان بلقطة Chain كاملة؛ يلزم تتبع مستهلكي الأحداث.
- تمت مراجعة Query/Projection لعلاقات Equip/Target ومسارات MOVE وREMOVE_CARDS وPOS_CHANGE. اختبارات Projection تغطي العلاقات، وتوجد اختبارات OCGCore حية لـEquip + Enemy Controller + MST ولـBook of Moon + Compulsory banish/return.
- CI #569 / Run ID `45998209597` اكتمل بنجاح على رأس PR #2 وقت المراجعة، وجميع خطوات الوظيفة الست عشرة نجحت. لا يثبت تكامل الشبكات العامة أو OAuth أو Cloudflare Preview/Production/D1 البعيدة أو Android.
- لم يحدث تعديل إنتاجي أو تغيير قواعد أو ترتيب رسائل أو دمج إلى `main` في هذه المراجعة.


## Replay / Spectator — 2026-11-27

- راجعنا `WatchHost` و`SpectatorNetwork` و`Lockstep` ومسار `DuelScene`: النقل يعيد قرارات Lockstep فقط، والمشاهد يعيد تشغيل OCGCore WASM لإعادة توليد activate/resolve/log/chainTargets/WIN؛ لا يُنقل UIEvent log مستقلاً.
- WatchHost يحد التاريخ بـ10,000 قرار ويرفض late catch-up بعد overflow مع استمرار البث الحي للمشاهدين الحاليين. SpectatorNetwork يتحقق من seq وprompt fingerprint وصحة response ويحد buffer بـ2048.
- اختبار التكامل الحالي يستخدم Core حقيقياً لكن in-memory transport؛ لذلك لا يثبت WebRTC/TURN حقيقياً. أضفنا مقارنة تسلسل UIEvents وتفاصيل activate/resolve/chainTargets/log/end بين المضيف والمشاهد في commit `250a63de95b3bb5fb0679e5fa75a829a02bd0684`.
- CI #572 على commit الاختبار كان قيد التشغيل عند إعداد هذا التحديث؛ النتيجة غير معتمدة بعد.
- لا تغيير في OCGCore أو القواعد أو بروتوكول الشبكة، ولا دمج في `main`.


## Replay / Spectator — متابعة 2026-11-27 (التحقق النهائي)

- حدود التاريخ: 10,000 قرار؛ بعده يرفض late catch-up بوضوح مع استمرار البث الحي للمشاهدين الحاليين. Backlog أثناء catch-up محدود بـ2,000 رسالة، وSpectatorNetwork buffer بـ2,048 قراراً.
- فحص الخصوصية: وضع المشاهد يفعّل revealAll عمداً لعرض اليدين وExtra Deck والبطاقات Set للطرفين. لا يجعل ذلك Deck المخفي أو البطاقات المنفية المخفية معروفة؛ Deck-top العام فقط يظهر وفق رسائل OCGCore العامة. هذا سلوك وضع المشاهدة المقصود، وليس خصماً عادياً.
- التحقق من هوية المضيف قائم على توقيع Nostr والـpubkey والـkind/tags/watch code وchallenge لكل مشاهد. الاختبارات تغطي unsigned/wrong-host/wrong-challenge/replayed-peer/overflow.
- اختبار mirrored OCGCore حقيقي موجود ويقارن draws/summons/result والملعب والمقابر، واختبار Spectator الجديد يقارن UIEvent trace المضيف والمشاهد حتى WIN.
- CI #573 نجح بالكامل على commit `75e3f763c01737b4611ddb4ce947d94e94b38db9`: 16 خطوة نجاح. لا يثبت WebRTC/ICE/TURN الحقيقي.


## WebRTC / TURN / Nostr / Discord / Cloudflare readiness — 2026-11-27

- Added [WEBRTC_NOSTR_DISCORD_CLOUDFLARE_READINESS_2026-11-27.md](WEBRTC_NOSTR_DISCORD_CLOUDFLARE_READINESS_2026-11-27.md).
- CI #574 / Run ID `46006044607` completed successfully on exact HEAD `a78a22b8941f42732d7e3b66eefbc5cf5e773599`; its single quality job and all steps passed.
- Static review traced Trystero room signaling, Nostr lobby and game relay, `/turn` short-lived Cloudflare TURN credential loading, disconnect lifecycle, Discord OAuth/session/account routes, and Wrangler D1/DO/rate-limit declarations.
- Important boundary: PrivateRoom deliberately terminates and closes on peer leave; it does not resume an in-flight duel or perform a peer-replacement/ICE restart recovery. Lobby SimplePool has reconnect enabled, but current tests do not prove real relay reconnection.
- TURN configuration and Worker behavior have meaningful unit coverage, but those tests mock upstream fetch/limiter; no real ICE candidate pair or TURN traversal was proven. Likewise Nostr tests do not prove public relay delivery/reconnect, Discord route tests do not prove a real OAuth round-trip, and local/in-memory D1 tests do not prove Cloudflare Preview/Production resources.
- No reproducible production-code defect was established, so no production source change was made. No external services, remote D1, Preview/Production deployment, or public relay was contacted.
- PR #2 remains Open/Draft/Not merged; `main` remains untouched.
- Next safe gate: dedicated Cloudflare Preview + preview-only D1/test OAuth app, then two real browsers/devices on distinct networks to capture ICE candidate selection and relay publish/subscribe/reconnect behavior.


### Trystero compatibility / ICE privacy follow-up (2026-11-27)

- Follow-up appended to `WEBRTC_NOSTR_DISCORD_CLOUDFLARE_READINESS_2026-11-27.md`.
- Lockfile pins Trystero 0.27.0; upstream release notes explicitly mark the 0.27.0 signaling wire protocol incompatible with 0.26.x. The in-repo comment about older builds sharing relay endpoints does not mean cross-version protocol compatibility.
- Game `PROTOCOL` / duel revision validation runs only after the Trystero transport hello; it cannot guarantee stale incompatible Trystero clients reach that check. No service-worker/PWA update registration was found in tracked source, but deployed cache headers and real stale-tab behavior were not verified.
- Trystero documents that direct WebRTC peers can learn each other's public (and sometimes local) IP addresses. The game does not force `iceTransportPolicy: 'relay'`; this is a documented privacy/performance trade-off, not a proven defect. TURN-only mode was not enabled.
- No code change made: mixed-version rollout policy and IP-hiding behavior need product decisions and real-browser/network evidence.


## Trystero room error / handshake follow-up — 2026-11-27

- Appended a source-level follow-up to `AUDIT/WEBRTC_NOSTR_DISCORD_CLOUDFLARE_READINESS_2026-11-27.md` covering `room.onError`, peer-leave termination, send/receive failure handling, 20-second start/ack timeout, 30-second waiting notice, and lobby retry visibility.
- Confirmed a minor UX limitation: after hello, a start/ack timeout leaves `opponent` populated, so the lobby offers Leave/Cancel rather than its special Try again action; manual room recreation remains possible. The waiting timer can also supersede an earlier no-opponent diagnostic. Neither observation demonstrates a duel-state corruption or engine defect.
- No production code or tests changed; no WebRTC, public relay, TURN, OAuth, or remote Cloudflare resource was contacted. Real two-network verification remains open.


## CI #578 artifact review and terminal-chain fuzz gate — 2026-11-27

- Added `AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md` with evidence extracted from artifact `15203865693` for run #578 / commit `b04b773e27aacf27769a40634251cb683949c21d`.
- Seeded OCGCore fuzz: 100/100 duels complete; 70,486 prompts/responses; 0 rejected responses; 70,586 snapshots; 2,856,506 projected cards checked; 0 field-state mismatches; 7,111 unambiguous MOVE UID checks and 0 mismatches; 653 unique observed passcodes.
- Nine chain sessions ended without `CHAIN_END` only because a terminal `WIN` preempted it; zero sessions were left open after another termination. Source review confirms the adapter consumes the full message batch before terminal handling, preserves chain history at WIN, and closes the WASM session in `finally`.
- Strengthened `tests/ocgFuzz.ts`: the seeded fuzz gate now fails if a chain session remains open after any nonterminal termination. Terminal WIN preemption remains separately permitted. This change is after CI #578 and awaits its own CI run.
- Matrix remains 94 types with 17 review items; these are unclassified source-reference cases, not 17 confirmed defects. The exact list and evidence boundaries are in the new report.
- Card manifest remains 3,208 records: 3,155 runtime cards, 37 tokens, 16 source-only; 3,183 exact CDB matches; 16 name-only CDB candidates; 9 CDB-missing records; 11 passcode-specific Arabic gaps; 775 legacy image references but 0 runtime art refs and only 3 local image matches. No guessed card rows, scripts, translations, or images were added.
- CPU benchmark: 100 mirrored duels; hard policy 81 wins vs normal 19; both share the same depth-1 heuristic and normal adds ±120 noise. This is a comparative sample, not a strategic-strength proof.
- Phaser browser regression: 12/12 Chromium scenarios passed with zero page errors; projected Deck-top markers are seeded for rendering checks, so this is not a substitute for all live Core traces.


## CI #582 — latest verified head (2026-11-27)

- [CI #582 success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754) on `7a25a9db43a52bf01ff3ba0eb1b6b05127786006`; all 16 workflow steps succeeded.
- The new `tests/ocgFuzz.ts` guard for chain sessions left open after nonterminal termination passed the seeded 100-duel run. Artifact `15203942626` records zero such sessions, zero field-state mismatches, zero UID mismatches, and zero rejected responses; nine chain sessions without `CHAIN_END` were terminal WIN preemptions only.
- Chromium Deck-top E2E passed 12/12; CPU benchmark 100/100 duels completed, Hard 81 wins vs Normal 19, zero draws/rejections. This is not a general strategy-strength claim.
- CDB review: eight runtime CDB-missing records are explicitly blocked by `NO_DUEL_DATA`; `Glory of the King's Hand` is source-only; 16 name-only CDB candidates are legacy source-only. Do not fabricate rows/scripts.
- Current status and next actions are summarized in `CURRENT_STATE.md`, `NEXT_STEPS.md`, and `AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md`.


## CI #584 — current code head verified (2026-11-27)

- [CI #584 success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211) on `3970eeff470b54dfbdf8b9912396061f39afa480`; all 16 workflow steps succeeded.
- Added `tests/engine/decks.test.ts` guard for all eight `NO_DUEL_DATA` IDs: each remains referenceable but is rejected by `validateDeck`. Unit test passed; no game rules/data changed.
- Fuzz guard also passed: 100/100 duels; 0 rejected/unanswered; 0 nonterminal open chain sessions; 9 terminal WIN preemptions; 0 field/chain/UID mismatches.
- Artifact `15204408523`; SHA-256 `65262915e817f222ac966223c67ba104cffc7662b84696fc8d9682d59a2cfc98`. Current state and next steps are indexed in `CURRENT_STATE.md` and `NEXT_STEPS.md`.


## CI #585 — documentation refresh verified (2026-11-27)

- [CI #585 success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012936274) on documentation refresh commit `44065499a279e44151535bb92e2b40be2cbc5600`; all 16 workflow steps succeeded.
- No code changes were introduced after CI #584; the latest code-tested head remains `3970eeff470b54dfbdf8b9912396061f39afa480`, including the `NO_DUEL_DATA` deck-validation test.
- Current top-level status is summarized in `CURRENT_STATE.md` and `NEXT_STEPS.md`; PR #2 remains Draft and unmerged.


## تحديث مثبت — 2026-11-27 / CI #586 ومراجعة أولية لرسائل OCGCore

- HEAD التوثيقي `c667c6f5076af5627c06a26b44cb712023ea11cb` اجتاز [CI #586](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46013511794)؛ الحالة completed/success على الفرع `audit/engine-quality-roadmap-20261123`. هذه نتيجة CI على commit توثيقي، وليست إثباتاً لتكامل خارجي أو إغلاق كل الفجوات.
- أعيدت مراجعة `src/ocgcore/duel.ts` و`src/ocgcore/session.ts` و`scripts/ocgMessageMatrix.ts` مباشرة من HEAD الحالي. المصفوفة الساكنة تحصي 17 نوع رسالة بلا مرجع Runtime صريح؛ هذا تصنيف لمراجعة المعالج، لا يعني 17 عيباً مثبتاً.
- جرى تثبيت القائمة الدقيقة من artifact #586: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`. تصحيح سابق: `ROCK_PAPER_SCISSORS` ليس ضمن الـ17 لأنه يملك Prompt adapter في `src/ocgcore/choices.ts`؛ العنصر السابع عشر الذي كان ناقصاً في الحصر النصي هو `RELEASE_RELATION`.
- توثيق wrapper المثبت `ocgcore-wasm@0.1.6` يصف `REFRESH_DECK` و`REQUEST_DECK` بأنهما Not used. `session.advance()` يعالج `OcgProcessResult.WAITING` كحالة تدفق تحكم ويستخرج prompt من آخر رسالة؛ لا ينبغي الخلط بين حالة العملية وبين نوع رسالة WAITING في الـunion.
- `openDuel()` يضبط `MODE_GOAT` ويضيف البطاقات بـ`duelist: 0`؛ لذلك `TAG_SWAP` خارج نمط المبارزة الذي يهيئه التطبيق حالياً. لا يُعمم ذلك على أوضاع غير مدعومة أو على كل استعمالات Core.
- بقيت رسائل `CHAINED`, `CREATE_RELATION`, `CARD_SELECTED`, `RANDOM_SELECTED`, `DAMAGE_STEP_START`, `HAND_RES`, `ROCK_PAPER_SCISSORS`, `AI_NAME`, `PLAYER_HINT`, `SHOW_HINT`, `CUSTOM_MSG`, `START`, `MATCH_KILL` ووجود `WAITING` كـmessage بحاجة إلى تحليل payload/trace قبل تقرير تجاهلها أو إضافة adapter. لا تغييرات Runtime في هذه الجولة.
- التقرير التفصيلي: `AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md`.


## تحديث لاحق — CI #588 / مراجعة Core وWrapper

- [CI #588](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46014471314) نجح بالكامل على commit `14b89a79fce6657dbcaf5300ec7e7f1a630243cc`؛ Unit، Self-check، OCGCore/integration، seeded fuzz، CPU benchmark، production build، Chromium E2E، manifest، message matrix وartifact upload كلها ناجحة.
- Artifact #586 `15204484871` يثبت Matrix: 94 message types، 21 prompt cases، 55 duel update cases، 12 answer branches، 2 session result handlers، 2 other runtime refs، 66 test refs، و17 review_required.
- تمت مطابقة الأنواع مع wrapper source revision `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` وCore commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`. وجدنا writers فعلية لـAI_NAME وSHOW_HINT وPLAYER_HINT وCARD_SELECTED وRANDOM_SELECTED وCHAINED وDAMAGE_STEP_START وHAND_RES وMATCH_KILL وTAG_SWAP. هذه النتائج تعني أن تلك الرسائل ليست افتراضياً “غير مستخدمة”؛ لكن يلزم إثبات استعمالها في المسارات والبطاقات التي يدعمها التطبيق.
- `ROCK_PAPER_SCISSORS` خارج الـ17 لأنه prompt adapter موجود؛ `HAND_RES` هو نتيجة RPS. `WAITING` كـ`OcgProcessResult` مختلف عن `OcgMessageType.WAITING`.
- لم يتغير كود Runtime أو قواعد المبارزة. تقرير التفاصيل: `AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md`.


## تحديث 2026-11-27 — CI #589 ومراجعة التغطية العربية/الصور

- [CI #589](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46015103941) نجح بالكامل على `dafbc24485ab0101a556b4601774be41acc54d9c`: unit، self-check، OCGCore/integration، fuzz، CPU benchmark، production build، Chromium E2E، card manifest، OCG message matrix ورفع artifact `15204684446`.
- التقرير الجديد `AUDIT/CARD_ASSET_ARABIC_GAPS_2026-11-27.md` يحصر: 3,155 runtime cards، 37 tokens، 16 source-only records؛ 3,183 exact CDB matches؛ 9 CDB missing (8 محجوبة بـNO_DUEL_DATA وواحدة source-only)؛ 0 exact CDB/script missing؛ 11 Arabic passcode gaps (10 source-only + Fireball Token)؛ 7 records بلا passcode؛ 775 source image refs، 3 local image matches، والـremote fetch/licensing غير مثبتين.
- اكتُشف blind spot في pipeline: `import-arabic-card-text.ts` و`englishCards()` لا يشملان `TOKENS`، لذلك Fireball Token لا يدخل اختبار اكتمال الترجمة. لم تتم إضافة ترجمة أو passcode تخميني.
- تقرير مصفوفة الرسائل `AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md` يثبت اختبارات WASM الموجودة فعلاً ويفصلها عن قرار UI؛ لا تغيير Runtime ولا تعديل لقواعد المبارزة.


## تحديث 2026-11-27 — CI #601 وتغطية Tokens

- [CI #601](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46018806593) نجح بالكامل على `24f5b29ee8e5f8b0b9a73a6ff2d93e304b0cf261`: Unit، Self-check، OCGCore/Integration، Fuzz، CPU benchmark، Production build، Chromium E2E، Card manifest، OCGCore matrix ورفع artifact `15206713821`.
- أُضيفت `TOKENS` إلى `englishCards()` وإلى قائمة passcodes في مستورد العربية. اختبار الترجمة صار يفحص البطاقات والرموز مع استثناء واحد صريح ومحدد: Fireball Token `98596597`؛ أي نقص إضافي في أي من اللغات الست يفشل الاختبار.
- لا ترجمة مختلقة ولا تعديل على بيانات البطاقة؛ فجوة Fireball Token ما زالت مفتوحة كمصدر ترجمة، بينما فجوة الاختبار/الاستيراد أُغلقت.
- تقرير التفاصيل `AUDIT/CARD_ASSET_ARABIC_GAPS_2026-11-27.md` محدث بنتيجة #601.


## تحديث 2026-11-27 — CI #603 وإغلاق بحث منتجي رسائل OCGCore

- [CI #603](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46019848769) نجح بالكامل على `c5b1fc5f868e9ad6174282be684c0b9af7b8fb71` بعد تحديث تقرير مصفوفة الرسائل.
- اكتمل بحث producer كامل عند Core commit المثبت `baa3881d0bae48e9994f915f5c931be53c1ba8ef` عبر وحدات C++ التنفيذية والرؤوس ذات الصلة. لم يُعثر على `new_message(...)` producer لـ`CREATE_RELATION` أو`RELEASE_RELATION` أو`CUSTOM_MSG` أو`START` أوmessage-type `WAITING`.
- أُغلقت هذه الخمسة كـprotocol constants بلا producer في نسخة Core المثبتة؛ لا adapter تخميني. `OcgProcessResult.WAITING` يبقى مسار التحكم الصحيح في `session.advance()`، ولا يساوي رسالة `OcgMessageType.WAITING`.
- ما زالت المصفوفة الساكنة تعرض 17 review_required لأنها تبحث عن مراجع التطبيق لا عن منتجي Core؛ لم نخفف scanner. بقيت مراجعة UI للرسائل `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `DAMAGE_STEP_START`, `HAND_RES`, `PLAYER_HINT`, `RANDOM_SELECTED`, `SHOW_HINT`، بينما `TAG_SWAP` خارج وضع التطبيق و`MATCH_KILL` خارج نطاق single-duel ما لم يضف match series.
- لا تعديل Runtime أو Core أو Lua أو قواعد المبارزة في هذه الجولة.


## تحديث مثبت — 2026-11-27 / Phase 79 / CI #630

- فرع التدقيق بعد توثيق Phase 79: `6b5de53915590110e33f8e4b13814bc4848ee346`.
- كود اختبار صور البطاقات اجتاز [CI #630](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46052120810) على `695679a7e47a04aa596f9d91d17fedeeb6417cf9`، والنتيجة الكاملة Success لكل خطوات workflow.
- اختبار Chromium الجديد: 9/9؛ تحميل CORS صحيح، انتقال البطاقة من الظهر إلى الوجه، رفض CORS بلا ACAO، HTTP 404، مهلة 8 ثوان، إعادة التعيين ومنع callback المتأخر، وتدمير Phaser GameObject أثناء التحميل ومنع تعديله بعد التدمير.
- الاختبار يستدعي `setCardTexture/loadCard` الحقيقيين وPhaser TextureManager داخل تطبيق Vite الحقيقي، لكنه يستخدم خادم HTTP محلياً وPNG ثابتة؛ لا يثبت توافر wsrv.nl/CDN أو صحة كل صور البطاقات أو الترخيص.
- تقرير المرحلة: [docs/AUDIT_PHASE79_AR.md](../docs/AUDIT_PHASE79_AR.md). Artifact #15223894942، SHA256 `103032b9e85d1f242ca6590b88e81006ed8eb9d9170aa397efc90415aa890fbf`.
- مصفوفة OCGCore المجددة: 94 نوعاً و17 `review_required`. هذه 17 ليست 17 Bug؛ مراجعة المنتج الثابت وUI disposition موجودة في `AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md`. 5 ثوابت بروتوكولية بلا writer في pinned Core، و6 رسائل لها نقص عرض موثق، وTAG_SWAP فجوة مشروطة بوضع Tag.
- Manifest الحالي: 3,208 IDs؛ 3,155 runtime catalog cards؛ 37 token records؛ 16 source-only؛ 3,183 exact CDB matches؛ 16 name-only candidates غير مثبتة؛ 9 missing/unavailable؛ 775 legacy image refs؛ 0 runtime art refs؛ 3 local image matches؛ 3,201 image resolver configured. لا تعتبر إعداد resolver إثبات تحميل.
- PR #2 ما زال Draft/Open/Not merged. `main` لم يتغير، ولم يتم نشر أو تعديل خدمات Production.
- المتبقي المباشر: فحص خارجي محدود منفصل لخدمة الصورة (لا يضاف إلى deterministic CI)، ومراجعة حقوق الصور. بعدهما تستمر معالجة قرارات UI العرضية فقط إذا كانت مطلوبة للمنتج. AI/CPU strategic strength والتحقق الشامل لقواعد Yu-Gi-Oh! ما زالا مؤجلين حسب طلب المستخدم.


## تحديث مثبت — 2026-11-27 / CI #634 / سياسة صور البطاقات

- رأس الفرع الحالي عند هذا التحديث: `fecb56dd7ad32335575c74b530ea7af5cdab46ea`.
- [CI #634](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46053881590) نجح بالكامل على هذا الرأس، بما في ذلك اختبار صور Chromium 9/9 ومصفوفة الرسائل والـmanifest.
- أُضيف ملحق رسمي لمراجعة صور البطاقات: دليل YGOPRODeck يوصي بعدم hotlink المتكرر، ويطلب تنزيل/إعادة استضافة الصور، ويحذر من IP blacklist؛ وwsrv.nl يسمح باستخدام خدمته كـbest-effort/as-is ويحدد حدود uncached requests. هذا يرفع مخاطرة سياسة المزود وحقوق الصور لكنه لا يثبت عطل تحميل أو مخالفة قانونية. التفاصيل والمصادر في `AUDIT/CARD_ASSET_ARABIC_GAPS_2026-11-27.md`.
- لا تنزيل جماعي أو إعادة استضافة أو تغيير لمسار الصور الحالي قبل توضيح إذن الاستخدام وحقوق الصورة؛ لا نكسر fallback الحالي.
- أُكملت مراجعة UI protocol بإضافة HAND_RES: نتيجة RPS تصل من Core لكن لا تُعرض حالياً؛ أي تحسين محتمل يجب أن يبقى presentation-only ولا يعيد حساب نتيجة المبارزة. التفاصيل في `AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md`.
- PR #2 ما زال Draft/Open/Not merged، و`main` ثابت على `dea523b07dc69c222358606f8c5887d98094d956`. لا نشر أو تغييرات Production.


## Phase 83 — late spectator replay after SHUFFLE_SET_CARD (2026-11-27)

- Added a deterministic late-join integration regression: the host completes a real pinned OCGCore WASM duel, buffers its prompt/response decision history, and a second real OCGCore WASM spectator replays the entire backlog through `SpectatorNetwork`.
- Test-only Lua issues `Duel.HintSelection` for a facedown card and then calls `Duel.ShuffleSetCard` on the actual two-card set group. Both host and spectator Core traces must contain `CARD_SELECTED` and `SHUFFLE_SET_CARD`; neither UI stream may emit a stale `selection`, and each must emit `selectionClear`.
- Spectator replay is run with `revealAll` enabled; all backlog packets must be consumed and no prompt response may be rejected.
- [CI #653](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46068350305) succeeded completely on code commit `f59b487930ff7f5bdd33d7ec57c3133bb794f68e`, including integration, fuzz, CPU benchmark, production build, both Phaser browser suites, manifest, message matrix, and artifact upload.
- Report: `docs/AUDIT_PHASE83_AR.md`.
- Boundaries: test-only Lua; no changes to Core/WASM, official card scripts, card data, rules, production spectator protocol, UI visuals, `main`, or deployment. Packet loss/reordering/reconnect, mid-chain late join, and long-backlog memory bounds remain unverified.


## Phase 84 — توحيد حد سجل المضيف وطابور المشاهد (2026-11-28)

- رأس الكود الذي اختُبر: fc3301f1c436eefd985ab297c3e5b5cda3c9ad01؛ [CI #656](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46069346836) نجح بالكامل على هذا الرأس.
- كان WatchHost يحتفظ بما يصل إلى 10,000 قرار بينما كان SpectatorNetwork يتوقف عند 2,048 حزمة. وُحّد MAX_BUFFERED مع MAX_WATCH_HISTORY لتجنب رفض سجل كامل ضمن الحد الذي يعلنه المضيف.
- اختبار التكامل يقبل 10,000 حزمة متسلسلة، يتحقق من بقاء أول حزمة قابلة لإعادة القراءة، ثم يثبت fail-closed عند الحزمة 10,001. لا حذف اختبارات ولا تخفيف assertions.
- التقرير: [Phase 84](../docs/AUDIT_PHASE84_AR.md).
- حدود الإثبات: حد عددي فقط، لا حد بايتات؛ لا يثبت packet loss/reordering/reconnect أو ضغط الذاكرة. رفع الحد يزيد الذاكرة الممكنة، ولذلك المرحلة التالية تدقق تسلسل الحزم وحجمها/backpressure.
- لا تغيير لقواعد اللعبة أو OCGCore أو Lua الرسمية أو main، ولا نشر. PR #2 يبقى Draft/Open/Not merged.


## Phase 85 — ترتيب قرارات المشاهد والتعامل مع التكرار (2026-11-28)

- اختبار جديد في `tests/integration/multiplayer.test.ts` يغطي وصول sequence خارج الترتيب، تجاهل النسخة المطابقة، ورفض المحتوى المتعارض تحت sequence سبق قبوله.
- [CI #659](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46070677373) نجح بالكامل على commit `35f095a65f52b735b385e8a2b055b3f2aff03a43`، بما في ذلك OCGCore/duel integration وFuzz وproduction build واختبارات Chromium للـDeck-top وصور البطاقات والتقارير.
- التقرير: [Phase 85](../docs/AUDIT_PHASE85_AR.md).
- حدود الإثبات: لا يثبت packet loss/reconnect/gap timeout أو byte-level memory budget. حد 10,000 حزمة عددي، والحد الوارد 32 KiB لكل رسالة لا يساوي حداً إجمالياً لذاكرة الطابور.
- الخطوة التالية: اختبار الانتظار المنضبط للـsequence المفقود، ثم تقييم timeout/fail-closed وميزانية الذاكرة.
- PR #2 يبقى Draft/Open/Not merged؛ لا تغيير في main ولا نشر Production.


## Phase 86 — انتظار sequence المفقود واستئناف replay (2026-11-28)

- اختبار `spectator waits for a missing sequence and resumes without skipping the gap` يثبت أن sequence=1 يبقى مخزناً عند غياب sequence=0، ثم يستهلك القراران بالترتيب عند وصول الحزمة الناقصة.
- [CI #661](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46071226262) نجح بالكامل على commit `970c25ee71e82e0dbba6f5caa383f653c8c23b0e`، وشمل Unit وSelf-check وOCGCore/duel integration وFuzz وCPU benchmark وProduction build واختبارات Chromium وManifest وMessage Matrix وArtifact upload.
- التقرير: [Phase 86](../docs/AUDIT_PHASE86_AR.md).
- الحدود: لا يثبت فقد الحزمة نهائياً أو timeout/reconnect أو ميزانية ذاكرة إجمالية بالبايت. حدود 10,000 packet و32 KiB/message و2,000 live catch-up message مستقلة.
- التالي: مراجعة النقل الفعلي ومسارات reconnect ثم قياس/تحديد حد ذاكرة بالبايت واختبارات ضغط قبل أي تغيير بروتوكولي.
- لا تغيير في قواعد المبارزة أو OCGCore الرسمي أو Lua/بيانات البطاقات أو `main` أو Production؛ PR #2 يبقى Draft/Open/Not merged.

## Phase 87 — تدقيق استمرارية الاتصال وحدود ذاكرة المشاهدة (2026-11-28)

- فحص PrivateRoom يثبت أن onPeerLeave ينهي المبارزة ويطلب إنشاء/الانضمام إلى غرفة جديدة؛ لا توجد استعادة OCGCore state أو reconnect لنفس الجلسة.
- Lockstep pause/resume يوقفان ويستأنفان watchdog انتظار الرد فقط، ولا يعيدان الاتصال أو مزامنة الطرفين. مغادرة مضيف المشاهدة تنهي Spectator.
- الحدود المصدرية: 10,000 قرار في history وSpectatorNetwork، 2,000 live catch-up message لكل مشاهد، هدف 8 KiB للـhistory chunk (حتى 100 packet)، حد 28 KiB للـsigned wire وحد 32 KiB للاستقبال، و50 سطر chat. هذه ليست ميزانية إجمالية بالبايت.
- عند تجاوز 10,000 قرار يمسح المضيف التاريخ ويوقف catch-up الجديد مع استمرار live viewers؛ لا نعتبر ذلك reconnect.
- لا يوجد قياس منشور لإجمالي UTF-8 bytes أو Heap/Map overhead في replay طويل. التالي قياس test-only على OCGCore WASM حقيقي قبل اختيار سقف bytes.
- تقرير Phase 87: docs/AUDIT_PHASE87_AR.md. لا تغيير Runtime أو قواعد أو Core/Lua/CDB أو main أو Production.
## Phase 88 — قياس حجم قرارات المشاهدة من OCGCore WASM الحقيقي (2026-11-28)

- أضيف قياس test-only إلى اختبار تكامل يشغّل OCGCore/WASM حقيقياً مع in-memory transport harness؛ يقيس عدد DecisionPacket وحجم JSON UTF-8 ومجموعه وأكبر/متوسط packet.
- القياس: 85 دوراً، 518 packet، مجموع 39,750 bytes، أكبر packet 112 bytes، متوسط 76.74 bytes؛ seed 101/202/303/404.
- [CI #666](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46073308774) نجح بالكامل على commit 93bea90bd0caab16b4a8c6d061860869a135903a. Artifact ID 15234810013 يتضمن reports/spectator-memory-measurement.json.
- هذا قياس لعينة واحدة، ولا يشمل JS heap overhead أو signatures/setup/chat أو catch-up backlog المتزامن أو شبكة حقيقية. لا يبرر وحده اختيار سقف ذاكرة إجمالي.
- التقرير: docs/AUDIT_PHASE88_AR.md. التالي توسيع القياس إلى 100 Fuzz duel متعدد decks/seeds وقياس catch-up backlog قبل وضع byte budgets.
## Phase 89 — توزيع أحجام DecisionPacket عبر 100 مبارزة OCGCore Fuzz (2026-11-28)

- أضيف قياس test-only إلى seeded fuzz harness يستخدم encode/fingerprint الإنتاجيين لقياس {seq,prompt,response} لكل packet، وإجمالي النتائج وبحسب Prompt family.
- CI #668 نجح بالكامل على commit 7ea536729e62bcbe11fd3203cae5124ff2e9b4bb. 100/100 مبارزة اكتملت؛ 70,486 packet؛ 0 rejected response.
- القياس: إجمالي 5,484,811 UTF-8 bytes؛ mean 77.81 B؛ P95=111 B؛ P99=112 B؛ max=113 B؛ أكبر duel aggregate=116,521 B في 1,493 packet.
- أكبر العائلات: SELECT_CHAIN 48,930/max75 B؛ SELECT_IDLECMD 11,507/max86 B؛ SELECT_PLACE 3,709/max113 B؛ SELECT_CARD 2,095/max84 B.
- Artifact 15234617532 يحتوي ocgcore-fuzz.json المحدث. التقرير: docs/AUDIT_PHASE89_AR.md.
- الحدود: in-memory harness؛ لا signatures/envelope/heap overhead/chat/catch-up backlog/network خارجي. بعض Prompt families نادرة، لذلك max=113 B ليس global maximum.
- التالي: worst-case legal response fixtures، ثم stress test لسجل 10,000 packet وقياس catch-up backlog قبل وضع byte budgets.

## Phase 90 — serialized-byte budgets for spectator replay (2026-11-28)

- Added 4 MiB serialized decision-history/queued-decision budget and 2 MiB per-viewer live catch-up backlog budget. UTF-8 bytes are counted using the production encoder; queue accounting is decremented on consumption and cleared on abort.
- Overflow is fail-closed for the affected late joiner/viewer; the host's existing live duel is not changed. The host marks its retained history incomplete after the history cap and refuses new late catch-up.
- [CI #671](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46076261092) passed all workflow steps on `175e66f7709ca1d91b9117b7e0933666903f976c`, including unit, self-check, OCGCore integration, seeded fuzz, CPU benchmark, production build, both Chromium suites, manifests, message matrix and artifact upload.
- Report: [Phase 90](../docs/AUDIT_PHASE90_AR.md).
- Limits: serialized JSON bytes are not JavaScript heap bytes; accepted-signature maps, object overhead, setup/chat and transport buffers are not included. The 2 MiB limit is per viewer, not a global host cap. Real packet loss/reconnect/ICE/TURN remains unproven. Next: multi-viewer isolation and queue-accounting stress, then network-level validation.
- PR remains Draft/Open/Not merged; no main or Production changes.


## Phase 91 — slow-spectator isolation (2026-11-28)

- [CI #673](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46080198854) passed every quality-gate step on code commit `cafcfd673e1c60510004ab8a77de397e7b5eea9b`.
- Added `watch-host isolates a slow spectator overflow from an already synchronized spectator`: when the syncing viewer exceeds its 2 MiB live backlog budget, only that viewer is refused; the synchronized viewer continues receiving all 800 live decisions in the tested scenario.
- This is WatchHost/application-level isolation with a typed test harness, not proof of real WebRTC/Trystero transport, packet loss, reconnect, ICE/TURN, or JS heap ceiling.
- Report: [Phase 91](../docs/AUDIT_PHASE91_AR.md).
- Next: verify backlog byte accounting through drain/send failure/abort and exact-limit boundaries; then multi-viewer stress and real transport validation.
- PR #2 remains Draft/Open/Not merged. No main or Production changes; AI strategy and comprehensive rules audit remain deferred.


## Phase 92 — محاسبة bytes أثناء catch-up ووقت drain (2026-11-28)

- [CI #678](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46081623310) اكتمل بنجاح على commit الكود `4191175cfd1e3d711a1a1c52bacfb7e8c8047cc4`، وجميع خطوات workflow نجحت: Unit، self-check، OCGCore/duel integration، seeded prompt/response fuzz، CPU benchmark، production build، اختبارات Chromium لـDeck-top وcard-image loader، manifest، OCGCore message/prompt matrix وartifact upload.
- أضيف اختبار `watch-host keeps in-flight catch-up bytes charged while transport send is pending`: يثبت أن الحزمة التي دخلت `send()` تبقى محسوبة ضمن حد 2 MiB حتى يكتمل الإرسال؛ وتدفق قرارات جديدة لا يستطيع استغلال بايتات ما زالت قيد الإرسال.
- أضيف اختبار `watch-host releases successfully delivered bytes before admitting the next live packet`: يوقف إرسال الحزمة الأولى والثانية بالتتابع، ويتحقق أن نجاح الأولى يحرر حجمها قبل قبول حزمة بديلة مساوية الحجم، ثم يثبت استكمال drain دون إسقاط المشاهد.
- الاختباران يستخدمان WatchHost الحقيقي على مستوى التطبيق وtyped in-memory transport harness؛ لا يثبتان سلوك WebRTC/Trystero/relay أو الشبكة الخارجية أو JS heap.
- لا تغيير لقواعد المبارزة أو ترتيب OCGCore أو بيانات البطاقات/Lua الرسمية. لا تغيير لـmain ولا نشر؛ PR #2 يبقى Draft/Open/Not merged.
- المتبقي: حدود 2 MiB الدقيقة (أقل من الحد/الحد تماماً/أول بايت فوقه)، ضغط عدة مشاهدين مستقلين، وحد count cap بصورة مستقلة، وفشل send وإغلاق/إلغاء catch-up وتنظيف جميع الخرائط والعدادات. بعد ذلك يلزم تقييم النقل الحقيقي منفصلاً.
- التقرير: [Phase 92](../docs/AUDIT_PHASE92_AR.md).


## تحديث مثبت — Phase 93 / 2026-11-28 / CI #684

- HEAD الكودي: `3e925af79a3481956b6f57a7e184558f3238c5d6` — [CI #684](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46083430370) نجاح كامل.
- اختبارات WatchHost: حد backlog عند 2 MiB بدقة (2 MiB−1 مقبول، 2 MiB مقبول، 2 MiB+1 يرفض)، حد 2,000 رسالة (2,000 مقبولة و2,001 ترفض)، فشل إرسال catch-up، وإغلاق المضيف أثناء send معلّق مع تنظيف العضوية والمحاسبة وإيقاف drain.
- الكود يفرغ خرائط المشاهدين والمزامنة والـbacklog والعدادات فور `close()`، ويتحقق من صلاحية المضيف/المشاهد قبل كل رسالة لاحقة في drain.
- النطاق: typed in-memory transport harness واختبارات WatchHost؛ لا يثبت WebRTC/Trystero/relay أو packet loss/reconnect/ICE/TURN. البايتات UTF-8 للرسالة المرمزة، وليست heap memory.
- Phase 93 اجتازت بوابة الجودة كاملة؛ المشروع ككل غير مكتمل، ولا دمج في `main`.
- التالي: Phase 94 — اختبار استقلال عدة مشاهدين متزامنين بميزانيات catch-up منفصلة، بحيث لا يسبب تجاوز مشاهد واحد إسقاط الآخرين أو تغيير طوابيرهم.


## Phase 94 — عزل مشاهدَي catch-up متزامنين (2026-11-28)

- Commit الاختبار النهائي: `3d5ab77d9b1fc92a0a213ad948f4d226f2725ddc`.
- [CI #690](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46087596998) نجح بالكامل على رأس الكود أعلاه: Unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark، production build، Playwright/Chromium، Deck-top وcard-image E2E، manifests، OCGCore message/prompt matrix وartifact upload.
- اختبار متزامن يبدأ فيه مشاهدان catch-up قبل اكتمال إرسال setup لأي منهما. الأول يجمع 1,500 قراراً ثم يتجاوز حد 2,000 عند إضافة القرار 2,001؛ الثاني يبدأ عند seq=1,500 ويحتفظ بطابور مستقل من 501 قرار.
- يتحقق الاختبار من أن رفض sync-overflow يصل إلى `slow-viewer` فقط، وأن `healthy-viewer` يبقى عضواً ويستقبل بالضبط seq 1500..2000 بالترتيب، وأن المشاهد المرفوض لا يستقبل قرارات catch-up لاحقة.
- نطاق الإثبات: WatchHost الحقيقي مع typed in-memory transport harness؛ لا يثبت WebRTC/Trystero أو relay خارجي أو ICE/TURN أو packet loss/reconnect. لا يقيس JS heap.
- التقرير: `docs/AUDIT_PHASE94_AR.md`. Phase 93 موثقة في `docs/AUDIT_PHASE93_AR.md`.
- التالي: Phase 95 — فحص/اختبار استقرار جلسة النقل عند disconnect/reconnect وتأخر/تكرار/فقد الرسائل والإلغاء أثناء المزامنة، مع الفصل بين سلوك التطبيق والنقل الحقيقي.
- PR #2 يبقى Draft/Open/Not merged؛ لا تغيير لـ`main` أو Production.


## Phase 95 — إيقاف catch-up عند مغادرة المشاهد (2026-11-28)

- Commit إصلاح التطبيق: `25a2e4ced09504750407de41cdf67fb3cbfff2fa`; commit اختبار المغادرة: `f3d91a16ce9d686ad13c3679c1c0ec6e7eed79c4`.
- [CI #692](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46088369461) نجح بالكامل على الرأس النهائي `f3d91a16ce9d686ad13c3679c1c0ec6e7eed79c4`.
- الإصلاح: بعد انتظار إرسال setup، وقبل كل جزء chatlog/history، يتحقق المضيف أن الجلسة لم تُغلق وأن المشاهد ما زال عضواً. إذا غادر المشاهد أثناء send معلّق، لا تستمر بقية snapshot إليه. فشل catch-up لا يرسل refusal إلى مشاهد غادر بالفعل أو بعد إغلاق المضيف.
- الاختبار يعلّق setup send، يطلق peerLeave، ثم يستأنف send ويتحقق أن الرسالة الوحيدة التي أُرسلت هي setup، ولا chatlog أو history أو live backlog، وأن المشاهد ومحاسبته أزيلا فوراً.
- مراجعة التغطية القائمة: Lockstep لديه اختبارات pause/resume للـwatchdog مع استمرار monotonic duel clock، timeout وabort؛ PrivateRoom لديه اختبار disconnect يجهض exchange، يغلق الغرفة مرة واحدة، ويرفض أن يرث peer بديل حالة المبارزة. ترتيب/تكرار/فجوات حزم Spectator مغطاة في Phase 85/86.
- الحدود: اختبارات التطبيق تستخدم typed in-memory harness؛ لا تثبت WebRTC/Trystero أو ICE/TURN أو relay حقيقياً، ولا تضيف same-session reconnect. سياسة الجلسة الحالية fail-closed وإعادة إنشاء/الانضمام إلى غرفة جديدة.
- التقرير: `docs/AUDIT_PHASE95_AR.md`.
- التالي: Phase 96 — تدقيق وتنفيذ اختبار تكامل transport حقيقي في بيئة CI معزولة، إن أمكن عبر signaling/relay محلي مؤقت وWebRTC حقيقي؛ لا نشر أو إرسال أحداث إلى relays عامة أو لمس خدمات إنتاج دون تصريح منفصل.
- PR #2 يبقى Draft/Open/Not merged؛ لا تغيير لـ`main` أو Production.


## Phase 96 — Worker Relay + Trystero/WebRTC + PrivateRoom/Lockstep محلياً (2026-11-28)

- آخر commit اجتاز CI: `22c4b5aa69ce0de075d39133c455db2bf69209d6`; [CI #704](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46091167788) نجاح كامل.
- `wrangler.relay-test.jsonc` يشغّل Worker/workerd وDurable Object `GameRelay` وrate-limit محلياً فقط، دون D1 أو credentials أو namespaces إنتاج.
- `scripts/test-worker-relay.mjs` / `npm run test:worker-relay` يثبت NIP-01 عبر WebSocket حقيقي: اشتراكات مستقلة، حدث ephemeral موقّع، OK/fan-out للمطابق فقط، وعدم إرسال لغير المطابق، ورفض event غير ephemeral.
- Chromium/Trystero الحقيقي: peer discovery، data channel A→B وB→A، peerLeave، بلا أخطاء. signaling محصور في relay المحلي.
- Chromium/PrivateRoom + Lockstep الحقيقيان: hello ثم ready/start/ack، تبادل SELECT_YESNO في الاتجاهين عبر Lockstep، واكتشاف disconnect الحقيقي وإنهاء الجلسة fail-closed مرة واحدة.
- تقرير CI الآلي `reports/worker-relay-integration.json` يرفع كـartifact. التقرير العربي: `docs/AUDIT_PHASE96_AR.md`.
- حدود الإثبات: `turnConfig: []` وhost ICE candidates محلية؛ لا STUN/TURN أو NAT traversal خارجي أو public relay أو Cloudflare Preview/Production. Lockstep يستخدم prompt SELECT_YESNO اصطناعي الشكل؛ لم يتم تشغيل OCGCore WASM duel داخل جلسة WebRTC هذه، ولا يثبت auth أو توقيع/تشفير رسائل التطبيق end-to-end.
- التالي: Phase 97 — مباراة OCGCore WASM حقيقية فوق PrivateRoom/Lockstep/WebRTC، مع مطابقة الرسائل وLP/WIN بين الطرفين، ثم تدقيق TURN/ICE. أي اختبار NAT/TURN خارجي أو Preview/Production يتطلب بيئة وصلاحية منفصلة.
- PR #2 يبقى Draft/Open/Not merged؛ لا تغيير لـ`main` أو Production.


## Phase 97 — مباراة OCGCore WASM عبر PrivateRoom/Lockstep/WebRTC (2026-11-28)

- Commit الكود `fe14625b59f60853f60b674be6a7cdae526664a6`; [CI #712](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46116752687) نجاح كامل على `fe14625b59f60853f60b674be6a7cdae526664a6`.
- `tests/browser/private-room-peer.html` يشغّل عميلَي PrivateRoom منفصلين في Chromium. بعد hello وready/start/ack، يحمل كل طرف `loadRuntime()` ومحرك OCGCore WASM و`duel.json.gz` الحقيقيين، وينشئ OcgDuel مستقلاً.
- المباراة الفعلية عبر Trystero/WebRTC وLockstep: 85 دوراً، 563/563 قراراً متطابقاً، 1,029/1,029 حدث عرض متطابقاً، وWIN واحد متطابق والفائز Local Guest. LP=8000 لكل لاعب، والحقول والمقابر وDeck/hand counts متطابقة حسب هوية اللاعب.
- خصوصية اليد مثبتة: كل طرف يرى يده فقط، ويد الخصم مخفية. لا تقارن هوية البطاقات المخفية؛ تقارن الأعداد والحالة العامة. disconnect فعلي بعد المباراة ينهي المضيف مرة واحدة fail-closed.
- CI #710 كشف افتراض مقارنة خاطئاً بين اليد المرئية والمخفية؛ تم تصحيحه إلى hand count + تحقق خصوصية منفصل، ثم نجح CI #712 بالكامل دون تعديل قواعد اللعبة أو تخفيف الاختبارات.
- التقرير العربي: `docs/AUDIT_PHASE97_AR.md`.
- الحدود: `turnConfig: []`، دون STUN/TURN أو NAT traversal أو public relay أو Cloudflare Preview/Production. لا same-session reconnect ولا إثبات AI strength أو جميع قواعد البطاقات.
- التالي: Phase 98 — تدقيق ICE/TURN config وfallback والـtimeouts واختبارات محلية؛ لا credentials أو خدمات إنتاج دون تصريح منفصل.
- PR #2 ما زال Draft/Open/Not merged؛ لا تغيير لـ`main` أو Production.


## Phase 98 — ICE/TURN loader وWorker fail-closed (2026-11-28)

- Commit الكود `4e5256a1b8546aa539cb2f3b172a676dec7c25c7`; [CI #717](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46117464502) اجتاز جميع البوابات.
- اكتُشف تفاوت المهلة: Worker ينتظر مزود Cloudflare حتى 8s بينما المتصفح كان يقطع الطلب بعد 5s؛ تم رفع مهلة المتصفح إلى 10s لتشمل مهلة Worker والـresponse overhead، مع بقاء استهلاك body تحت deadline واحد.
- تدقيق `turnServers.ts`: طلبات متزامنة coalesced، cache credentials الصالحة 12h، empty/failure retry بعد 1m، body timeout، URL/port/protocol/credential normalization، ورفض timeout config غير صالح.
- تدقيق `worker/index.js`: `GET /turn`، no-store، لا credentials دون secrets، TTL upstream 86400s، واشتراط TURN_RATE_LIMITER قبل مزود Cloudflare مع fail-closed عند غيابه أو فشله.
- تكامل Worker محلي: no secrets → 200 empty no-store، POST → 405 Allow GET، fake placeholders + missing limiter → 503 no-store قبل أي provider request. القيم placeholder غير صالحة للاختبار فقط؛ لا secrets حقيقية أو اتصال خارجي.
- الحدود: لا Cloudflare Realtime credential issuance، ولا TURN relay allocation أو relay ICE candidate أو NAT traversal خارجي. Phase 97 كان `turnConfig: []` على host candidates محلية.
- التقرير: `docs/AUDIT_PHASE98_AR.md`.
- التالي: Phase 99 — TURN خارجي عبر test credentials وموافقة صريحة، ثم إثبات relay candidate وNAT traversal؛ لا Production.
- PR #2 ما زال Draft/Open/Not merged؛ لا تغيير لـ`main` أو Production.


## Phase 99 — انقطاع peer أثناء OCGCore duel عبر WebRTC (2026-11-28)

- Commit الكود `5b801f2ab4773e09a7f065edccd2d15b74ec0cbb`; [CI #721](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46118363354) نجاح كامل.
- أضيف زوج Chromium contexts جديد يشغّل OCGCore WASM حقيقياً في الطرفين عبر PrivateRoom/Lockstep/Trystero/WebRTC، ثم يقطع الضيف transport مباشرةً أثناء التبادل دون application-level leave.
- قبل الانقطاع كان العداد 29/30؛ بعده 35/36. المضيف اكتشف peerLeave، أجهض exchange الجاري، وأبلغ endCount=1 ورسالة disconnect؛ لا تعليق بانتظار القرار المفقود.
- حدود الإثبات: يثبت remote-host detection؛ الضيف يغادر عبر `room.room.leave()` مباشرةً متجاوزاً دورة PrivateRoom المحلية، لذلك لا ندعي callback محلياً للطرف الذي أغلق النقل بنفسه. لا same-session reconnect أو NAT/TURN خارجي أو Production.
- التقرير: `docs/AUDIT_PHASE99_AR.md`.
- التالي: Phase 100 — ICE failure state/timeouts وroom recreation/fail-closed؛ TURN/NAT خارجي يتطلب test credentials وموافقة منفصلة.
- PR #2 يبقى Draft/Open/Not merged؛ لا تغيير لـ`main` أو Production.


## 2026-12-08 — Current reconciliation addendum (CI #883)

This addendum supersedes the earlier top-of-file snapshot that described Phase 100 as awaiting a successful full run. CI #883 completed successfully on branch source/test head `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099` (PR merge checkout `b18f7b365048cb59e3ce49346b561dc409007334`). Unit 867/867, integration 162/162, Fuzz 100/100, CPU benchmark 100/100, production build, browser 12/12 and 9/9, Worker Relay, manifest, message matrix and artifact upload all passed. Exact metrics and scope limits are in `AUDIT/RECONCILIATION_2026-12-08_CI883.md`.

Do not treat this local Worker/Chromium run as public TURN/NAT or Production proof. The manifest still records 9 CDB missing/unavailable, 16 name-only unverified matches, 11 Arabic passcode gaps, 7 Arabic records without passcodes, 0 runtime image refs and 3 local image matches. The 15 message-matrix review flags are a review queue, not 15 confirmed defects.

Open engine items: cancelledCpuAttacks same-turn leave/return; MUST_ATTACK_MONSTER effect-source removal/multiple groups/restricted RETRY/Staunch Defender replay; SELECT_SUM zero/mandatory/permutation and UI/CPU/Lockstep parity; exhaustive ANNOUNCE_CARD opcode parity; six raw Fuzz code classifications. PR #2 remains Open/Draft/Not merged; main remains unchanged. At the initial snapshot before the five documentation-only reconciliation commits, the branch compare was 1077 ahead / 2 behind. Those documentation commits advance ancestry only; never interpret the ahead count as audit findings.


## 2026-12-08 — CI #886 and last-250 current-state addendum

- Latest full quality gate: [CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935), SUCCESS, run `48126338935`; exact evidence in `AUDIT/RECONCILIATION_2026-12-08_CI886.md`.
- Current branch HEAD at audited snapshot: `4f671791f1a31e7987c26f7f2be6260f6a825ae4`; PR runner merge checkout: `d64088270051b1a07ae0305009e483647f70c431`. Test source head remains `f65f88d4`; only documentation commits followed it. Latest production source commit identified: `4e422cca`.
- Actual CI gates: Unit 867/867, integration 162/162, self-check PASS, seeded OCGCore Fuzz 100/100, CPU 100/100, production build PASS (chunk-size warning), Deck-top browser 12/12, card image browser 9/9, local Worker/WebRTC/Lockstep 39/39, manifest and message matrix generated.
- Fuzz: 71,639 submitted prompt responses, 0 rejected/unanswered; 7,247 UID checks/0 mismatch; 2,948,806 projected-card checks/0 field mismatches; 71,739 chain checks/0 mismatch. Seven terminal-WIN chain preemptions; zero nonterminal open chains.
- CPU benchmark is depth-1 only: 50 mirrored pairs, Hard 79 / Normal 21, no draws/rejections; not broad strategic certification.
- Last 250 workflow records #637–#886: 60 success / 92 failure / 98 cancelled. Do not count cancelled as test failure or the 92 failure conclusions as 92 product defects. Some representative failures were fixture/assertion errors later fixed; full per-run root cause classification is not complete.
- Current card manifest: 3,208 IDs; 3,183 exact CDB match; 16 name-only unverified; 9 CDB missing/unavailable; 11 Arabic passcode gaps; 7 Arabic no-passcode; 775 source image refs; 0 runtime art refs; 3 local matches. 15 message flags in 94-type matrix. Fuzz JSON raw code counter (651) differs from manifest fuzz-observed counter (648); reconcile three codes before treating as identical metric.
- Browser test currently reaches Title → Setup → Duel only. DeckEditor navigation/CRUD/persistence, every screen route, settings, and six-card mobile layout remain NOT_VERIFIED; do not mark the earlier navigation report resolved.
- Local peer integration passed with local relay and empty ICE servers only; public STUN/TURN/NAT, Production services/credentials, Android, offline cold start, visual RTL/accessibility and long-run profiling remain untested.
- PR #2 is still Draft/Open/Not merged; main unchanged; no Production deployment.
- Next: P0 real Playwright route + DeckEditor CRUD/persistence/mobile suite; P1 close remaining pinned-Core CPU/MUST_ATTACK_MONSTER/SELECT_SUM/ANNOUNCE_CARD differentials and Terra Firma prompt origin; reconcile raw Fuzz IDs, CDB/Arabic/assets and 15 message flags; P2 external services and device/release acceptance.


## 2026-12-08 — تصحيح نطاق #800–#1013 (نقاط تدقيق حوارية وليست CI runs)

التفصيل: `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`.

- #800–#904 لا يمكن إعادة بناء كل نقطة فيها واحداً واحداً من Master/Handoff الحاليين؛ تُترك UNRECONSTRUCTED حيث لا يوجد نص أو evidence. لا تُنشأ نقاط من CI numbering.
- #905–#963 لها نقاط/جولات موثقة في Master Audit؛ #964–#1013 موصولة في ملحق M وHandoff §§25–31 على مستوى workstreams. #978 لم يظهر له سجل مستقل في الملفات المركزية المفحوصة. #1013 commit موثق فقط، وليس تنفيذ اختبار.
- الوضع المفتوح الذي يجب أن يبقى ظاهراً: SELECT_SUM zero/pointer order؛ cancelledCpuAttacks same-turn leave/return؛ Staunch Defender وبقية MUST_ATTACK_MONSTER؛ ANNOUNCE_CARD full opcode parity؛ Trystero/public-relay verification؛ 15 message review flags؛ فرق 651/648 raw-vs-manifest؛ بيانات CDB/Arabic/artwork/license؛ DeckEditor/routes/mobile E2E.
- CI #886 latest full gate للـsource/test tree عند `f65f88d4`: 867 Unit، 162 Integration، Fuzz/CPU 100/100، Build، Browser 12/12 و9/9، Worker 39/39. هذا لا يغلق النقاط غير المغطاة.
- إحصاء آخر 250 CI run (#637–#886) ملحق تشغيلي فقط ولا يمثل المقصود بـ#800–#1013.

لا تغييرات مصدرية أو merge/Production في هذه المصالحة.


## 2026-12-09 — Current CI #911 and engine handoff reconciliation

This is the newest Actions inventory entry and supersedes the older current-state addenda ending at CI #886 / #905. Full evidence: `AUDIT/RECONCILIATION_2026-12-09_CI911.md`.

- [CI #911](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48175751264) completed SUCCESS on exact branch head `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`, run ID `48175751264`, job `147865192506`; PR #2 / audit branch.
- Unit 867/867; self-check PASS; OCGCore integration 163/163; seeded Fuzz 100/100; CPU benchmark 100/100; build PASS; Deck-top 12/12; DeckEditor 25 assertions/0 failed (desktop 1440×900, mobile 390×844); image loader 9/9; Worker/Relay/WebRTC/Lockstep 39/39; manifest and matrix PASS; artifact upload PASS.
- Fuzz: 71,639 prompt/responses; 0 rejected/unanswered/guard surrender; 0 BattleCmd no-progress; max identical prompts 1; 7,247 UID checks/0 mismatch; 2,948,806 projected cards/0 field mismatches; 71,739 chain snapshots/0 normalized mismatch; 651 raw unique codes.
- CPU benchmark Hard 79 wins / Normal 21 wins, depth-1 heuristic only. Build emits chunk-size/config warnings; the build itself passed.
- DeckEditor Chromium test covers both tested entry routes, CRUD, banlist, save/rename/reopen/reload, dirty state, six-card mobile layout and scrolling. Delete, Import/Export, every route, mutable Settings, Android/WebView remain open.
- Manifest: 3,208 IDs; 3,343 CDB rows; 2,683 scripts; 3,183 exact CDB matches; 16 name-only unverified; 9 unavailable; 11 Arabic passcode gaps; 7 records without passcode; 775 source image refs; 0 runtime art refs; 3 local matches. Message matrix 94/15 review_required. Fuzz raw 651 and manifest fuzz-observed 648 are not interchangeable counters.
- Artifact ID `16224183945`; 1,309,625 bytes; SHA-256 `9fc721e555647ff4016b8a00f7c2ac63166fa949169ea5ba6e727353cc23235a`.
- Engine correction: `fb0ae063d0dfe7f942a99a309e43ff935705e0f2` clears cancelledCpuAttacks on MZONE exit and REMOVE_CARDS. Test `b56cdb7` proves seeded same-turn leave/return through real Core with same UID, face-up Attack position, raw BattleCmd offer and accepted attack without RETRY. It does not naturally create the cancellation marker through Hint 549; preserve that open boundary.
- The next engine task is the original pinned Staunch Defender attack-announcement/replay test, then effect-source removal/multiple groups/restricted RETRY, natural cancellation lifecycle and SELECT_SUM order/permutation / ANNOUNCE_CARD opcode parity.
- Main unchanged; PR #2 Open/Draft/Not merged; local relay only, no public NAT/TURN or Production proof.


## 2026-12-09 — Staunch Defender test attempt / CI #912 pending

- Added real pinned-WASM integration test `Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore` on commit `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`; only `tests/integration/ocgcore.test.ts` changed.
- Pinned source: ProjectIgnis/CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `official/c92854392.lua`, passcode `92854392`, catalogue `ygo_105737`.
- CI #912 run ID `48189607022`, job `147913667480`, observed in progress; no final result logged here. Local test not run. No production code changes.
- Full trace/status and boundaries: `AUDIT/RECONCILIATION_2026-12-09_STAUNCH_DEFENDER.md`.


## 2026-12-09 — CI #912 failure and Staunch Defender diagnostic follow-up

- [CI #912](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48189607022) failed at OCGCore integration: 163/164. Unit 867/867 and self-check passed. All later workflow gates were skipped. Exact assertion: human select callback expected Blue-Eyes but the current UI select prompt did not offer it; callback aborted before diagnostics. This is not evidence by itself of a production rule/adapter defect.
- Follow-up trace-only test commit: `8c02262bf468a7bbb0228bebb4f9086fc6ebf727`; changed file remains `tests/integration/ocgcore.test.ts`. Captures human select prompt labels/kinds/candidate names/chosen card and raw Core SELECT_CARD player/hint/candidate/min/max plus human chain candidates. This commit has no observed CI run yet.
- Full attempt history in `AUDIT/RECONCILIATION_2026-12-09_STAUNCH_DEFENDER.md`; keep #912 failure and diagnostic pending status separate.


## 2026-12-09 — CI #913 cancelled before any test result

- [CI #913](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48194399257) used trace test head `8c02262bf468a7bbb0228bebb4f9086fc6ebf727` but was cancelled during Unit Tests; later gates skipped. Do not count it as PASS or FAIL.
- Workflow configuration uses `concurrency.cancel-in-progress: true`; branch was advanced by documentation commit `08df589b` during the run. This matches the configured cancellation pattern. Freeze the PR head during the next run.
- The trace-only test is still not validated. Full log: `AUDIT/RECONCILIATION_2026-12-09_STAUNCH_DEFENDER.md`.


## 2026-12-09 — Latest CI #916 PASS and Staunch Defender regression closure (bounded)

- [CI #916](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48195168396) completed SUCCESS on code/test commit `33df45e662e4f5afc9856d91cbc93a559abd134b`; Unit 867/867, self-check PASS, Integration 164/164, Fuzz 100/100, CPU 100/100, Build PASS, Deck-top 12/12, DeckEditor 25 assertions, image loader 9/9, local Worker/Relay/WebRTC/Lockstep integration, manifests/matrix/artifact PASS.
- Staunch Defender test now PASSES using pinned ProjectIgnis script `official/c92854392.lua` from revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, passcode `92854392`. The test distinguishes the first pre-chain attack-target prompt from the post-Staunch hint-549 prompts; only post-chain prompts must contain the selected Blue-Eyes target. This proves the card-specific scenario only, not complete MUST_ATTACK_MONSTER coverage.
- Fuzz: 71,639 responses, 100/100 duels complete, 0 rejected/unanswered/guard surrender, 0 BattleCmd no-progress, 7,247 UID checks/0 mismatch, 2,948,806 projected cards/0 mismatch, 71,739 chain snapshots/0 normalized mismatch, 651 raw observed passcodes. Seven unclosed chain sessions were after terminal WIN only.
- CPU mirror benchmark: 50 pairs; Hard 79 wins/21 losses, Normal 21 wins/79 losses, 0 draws; depth-1 only.
- DeckEditor Chromium 1440×900 and 390×844: 25 assertions / 0 failures. Deck-top 12/12. Image loader 9/9 with real local cross-origin HTTP server, CORS/404/timeout/reassignment/destroy cases.
- Manifest: 3,208 IDs; 3,343 CDB rows; 2,683 scripts; 3,183 exact CDB matches; 16 name-only unverified; 9 unavailable; 11 Arabic passcode gaps; 7 no-passcode Arabic records; 775 source image refs; 0 runtime art refs; 3 local matches. Message matrix 94/15 review_required. Raw Fuzz count 651 vs manifest 648 different aggregation counters.
- Artifact ID `16234696629`; 1,309,592 bytes; SHA-256 `f1e2bd8281808c6b99264e57d86f243854a6fe6606ab5e20762ae099fc8ce841`.
- Build warnings: Vite JSON import compatibility, >500 kB chunks, dependency and Node20 action deprecations. Build itself PASS.
- Public STUN/TURN/NAT and Production providers remain NOT_PROVEN; current networking gate uses local relay/empty ICE servers. Android/WebView/device, offline, accessibility/RTL and sustained profiling remain NOT_RUN.
- History preserved: #912 fixture failed because wrong generic human-select assumption; #913 and #914 cancelled during Unit Tests with workflow concurrency cancel-in-progress; #915 test failed because pre-chain prompt was misclassified; #916 is the first complete passing run of corrected test. Do not erase failures/cancellations.
- Main unchanged; PR #2 Draft/Open/Not merged. No new conversational audit point is created from CI #916.


## 2026-12-09 — CI #917 full pass / Volcanic Doomfire source removal

- CI #917 / run 48196776883 / job 147938519679 completed SUCCESS on 3ee71741bf2b13f1afd6486866be1597eecc39b1.
- Unit 867/867; self-check; Integration 165/165; Fuzz 100/100; CPU 100/100; build; Deck-top 12/12; DeckEditor Chromium desktop/mobile; image loader 9/9; local Worker/Relay/WebRTC/Lockstep; manifest/matrix/artifact PASS.
- New test Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions PASS on pinned OCGCore. Original bundled Doomfire and Compulsory scripts are loaded. Core's hint-549 target list changes from Doomfire-only to Saggi/Feral Imp after Compulsory returns Doomfire to hand; M2/EP restored; later CPU attack resolves without RETRY.
- Commit 3ee71741 changed tests/integration/ocgcore.test.ts only; no production source change. This is a scenario-specific runtime PASS, not a blanket MUST_ATTACK_MONSTER closure.
- Artifact 16232918799 / 1,309,614 bytes / SHA-256 9f022b4fa2b743e26c3020cea977b4a6b7056041b9d0a157d114a08d5fd5d43a.
- Existing gaps remain: multiple groups, target disappearance, source/attacker departure, restricted RETRY; natural cancelledCpuAttacks Hint 549 leave/return and isolated REMOVE_CARDS assertion; SELECT_SUM permutation; ANNOUNCE_CARD parity; Terra Firma prompt origin; public networking/provider/device/release evidence.
- Full detail: AUDIT/RECONCILIATION_2026-12-09_CI917.md. Do not merge or deploy; PR #2 remains Draft/Open/Not merged.

## 2026-12-09 — CI #926 PASS / multiple original Taunt groups

- [CI #926](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557) completed SUCCESS on `154b1ded161d668cb668047217f955a383327468`; Unit 867/867, self-check, OCGCore Integration 166/166, Fuzz 100/100, CPU 100/100, Build, Deck-top 12/12, DeckEditor 25 assertions, image loader 9/9, local Worker/Relay/WebRTC/Lockstep, manifest, message matrix and artifact PASS.
- New pinned-Core test uses two original Taunt copies (90740329) and two different target identities; Core asks the defender to choose between them. The two options are exposed in raw Core prompts, unrelated Saggi excluded, no RETRY. Taunt-only leaves M2/EP available.
- This is a bounded multiple-effect PASS. Mixed Taunt+Staunch and other MUST_ATTACK_MONSTER cases remain OPEN/NOT_PROVEN. No production code change; test-only commit.
- Fuzz 71,639 prompt/responses; 100/100 complete; zero rejected/unanswered/no-progress; 71,739 snapshots, 7,247 UID checks and 2,948,806 projected-card checks with zero mismatch; 651 raw observed codes. CPU 50 pairs, Hard 79–21, Normal 21–79, zero draws, depth-1.
- Artifact 16259559888 / 1,309,572 bytes / SHA-256 2a3bc9b9d0c0cd696f2f60533ac9de20c4f6126e6aa7a9976c10fbb44701c0c8.
- Detailed report: `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`. Workflow numbers #919–#926 are not conversational audit points; no #1014 created.
- Main unchanged; PR #2 Open/Draft/Not merged; no Production deployment.



## 2026-12-09 — CI #943 PASS / natural cancellation + real REMOVE_CARDS cleanup

- Exact tested HEAD 70fb616ecb6a2a4380c65da0a04e5f520483b88e; test-only commit modifies tests/integration/ocgcore.test.ts only.
- CI #943 / run 48298168418 / job 148282984683 SUCCESS. Unit 867/867, integration 171/171, self-check PASS, all 19 substantive gates PASS.
- Test emits a real pinned-Core REMOVE_CARDS message after a natural Hint 549 CPU cancellation. It observes raw message at duel.update before adapter application and verifies marker/card present before and absent after. Payload identifies controller 1, MZONE, exact sequence, face-up Attack. Same turn; no rejected response.
- The carrier uses a purpose-built in-memory Lua replacement calling Duel.RemoveCards; not the official Compulsory Evacuation Device effect and not committed to production assets.
- CI #942 retained: 170/171 integration; test observer saw zero REMOVE_CARDS at the prompt callback. CI #943 corrects observation to duel.update. Fixture/observer failure, not product defect.
- Artifact 16281776907 / 1,309,556 bytes / SHA-256 f1e67139f9e42682e652c0aa66b67db06a2d748a9906af8f7e6bcd93f3754227.
- Full report: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md.
- Remaining engine queue: natural Core-driven restricted-target RETRY distinct from injected #933, remaining MUST_ATTACK_MONSTER source/attacker/replay combinations, then SELECT_SUM permutation, ANNOUNCE_CARD parity, Terra Firma prompt origin, 15 message flags, 651/648 provenance, data/assets, full routes/DeckEditor/Settings/mobile/RTL, external networking/providers/device/offline/profiling/release.
- PR #2 Open/Draft/Not merged; main unchanged; no Production deployment. CI #943 is not an audit-point number; no #1014 created.


## Latest verified update — P0 browser acceptance / CI #949 (2026-12-09)

- **P0 browser acceptance passed** on tested code/test commit `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`; full CI #949 run `48366462087`, job `148526640471`, SUCCESS.
- App routes, Settings and Duel acceptance: **24/24 PASS**. This includes Title/Setup browser history, Watch, Multiplayer guest modal without room creation, DeckEditor from Title and Setup, Debug shortcut, six Settings preferences and reload persistence, two actual OCG DuelScene entries, Escape/Resume/Quit cleanup and zero page errors.
- DeckEditor IO acceptance: **17/17 PASS**. YDK/YDKE/share-link imports, invalid and oversized text/file rejection, exact clipboard exports, downloaded YDK content, deck deletion and reload persistence.
- Existing DeckEditor desktop/mobile and Deck-top browser regressions passed again. Phaser card-image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, manifest, message matrix and artifact upload also passed.
- Artifact `16315522345`, 2,399,925 bytes, SHA-256 `7d5c1da9a27127ac555d08b828f459e6d11e85add0a0f9e665efb94bddef4dc7`. Full report: `AUDIT/RECONCILIATION_2026-12-09_P0_BROWSER_ACCEPTANCE_CI949.md`.
- CI #947 and #948 exposed two test-harness issues (modal intercept; immediate clipboard read). Both were corrected in test code; CI #949 is the full successful confirmation. No product defect was established by those earlier failures.
- P0 browser acceptance is now verified; this does not replace physical Android/WebView, accessibility/RTL, external NAT/TURN or release testing. Next priority is P1 SELECT_SUM #955/#963 pointer/order differential, preserving the requirement for a real pinned-Core mismatch before any production change.
- PR #2 remains Open/Draft/Not merged; main unchanged; no Production deployment. No new audit point #1014 is created.


## 2026-12-09 — CI #952 and unified project roadmap

See `AUDIT/RECONCILIATION_2026-12-09_CI952_ROADMAP.md` for exact run/job/artifact provenance. CI #952 SUCCESS on docs HEAD `c06e9478e7b4f1ea711adbdabbfadad62098af5d`, source/test baseline `0b239393d34b50bada86b48c74e57d5337d02312`. Unit 869/869; integration 171/171; Fuzz 100/100 with 71,639 prompt/responses and 0 rejects; 7,247 UID checks and 2,948,806 projected-card checks with zero mismatch gates; CPU 50 pairs / 100 duels, Hard 79–21, Normal 21–79, depth-1; build PASS; routes 24/24; DeckEditor IO 17/17; Deck-top 12/12; DeckEditor desktop/mobile; image loader 9/9; local Worker/WebRTC 39/39. Artifact `16332458243`, 2,601,830 bytes, SHA-256 `b0a42eca86ce1081ed3e726364b20ddaa61d97bad9776bc2736b2ab2872d4e75`. No production source change. CI numbers are not audit-point numbers.

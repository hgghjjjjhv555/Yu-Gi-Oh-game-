> **Current-state pointer — 18 December 2026:** this file's latest dated technical checkpoint below is 14 December and is historical evidence, not the current branch state. Use [PROJECT_HUB](../PROJECT_HUB.md) and [the master product wishes and execution order](../MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md) for live governance and execution order, plus [HANDOFF_LATEST](HANDOFF_LATEST.md) for detailed technical chronology. The latest live branch check before this documentation refresh returned only `main` (`e7ecd47924abd2d71ef61b1ba823856528bdbc03`) and #2 `audit/engine-quality-roadmap-20261123` (`70c74afd34bd3f0fa06b059611656fd653e4b2e4`). PR #3 is merged into main; PR #2 remains OPEN / DRAFT / NOT MERGED and is not currently mergeable. See [the PR #3/main merge review](RECONCILIATION_2026-12-18_MAIN_MERGE_REVIEW_PR3.md). Dedicated secondary-branch comparison files referenced by older records were deleted; their technical findings remain archival evidence below, not current refs, code sources, or current test results. Do not infer that any dated test validates later heads.

---

## Current checkpoint — CI #1207 / Diagnostic #242 / Jurrac Stego mixed Hand/Deck SELECT_SUM (14 December 2026)

- [Full CI #1207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562) passed 24/24 on exact code/test HEAD 7ace3252614f9e755607b3b8d26e927835d877fd. Project Control 5/5 and source-scope 5/5; unit 869/869; OCGCore/Duel integration 190 PASS / 0 FAIL / 3 SKIP (193 total).
- New original-card path: Jurrac Stego destroys itself, sends original Jurrac Guaiba (Level 4) from Deck to GY, then exposes exact SELECT_SUM amount 4 with two physical Jurrac candidates: Stauriko Level 2 in Deck and Gallim Level 2 in Hand. Hard CPU, Adapter and Lockstep accept; Core ACCEPT selected=2 / mandatory=0 / amount=4; retryCount=0; both cards Special Summoned.
- [Diagnostic #242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556) passed 15/15 and 4/4 focused real-Core tests.
- Failing attempts #1205/#240 and #1206/#241 are retained as test-only response-shape errors: SELECT_CARD used indices rather than indicies; the same Stego destruction prompt repeated, and no SELECT_SUM stage was reached. Corrected test passes.
- Fuzz 100/100, 71,639 prompts/responses, zero rejected/unanswered, 71,739 snapshots, zero chain/UID/field mismatches; 28 raw chain-history count differences remain separately reported. CPU benchmark 50/50 valid mirrored pairs, Hard 79/21 and Normal 21/79. Build, browser, local network, image loader, coverage and message-matrix gates passed.
- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. Five bounded original-script paths now pass: Ritual Raven packed alternative, Benghalancer Link sum 4, Protectcode Link sum 3, Level Resist Wall Deck sum 4, Jurrac Stego mixed Hand/Deck sum 4. Official non-empty mandatory, same-prompt cross-controller, zero-contribution and exhaustive pointer/zone cases remain open.
- Next candidate: Spacetime Transcendence (official/c39041729.lua), whose original cost selects an exact Level sum from MZONE|GRAVE. Verify original pinned CDB rows before a real duel. Fafnir remains NOT_RUNTIME_PROVEN due four missing original CDB rows.
- Main remains dea523b07dc69c222358606f8c5887d98094d956; PR #2 remains Open/Draft/Not merged. No production change, merge or deployment.

---
> **Live status and active execution queue:** use [PROJECT_HUB.md](../PROJECT_HUB.md) and [PROJECT_SNAPSHOT.md](../PROJECT_SNAPSHOT.md). These are the current navigational/status views generated from the structured project-control records.
> This document preserves detailed and historical evidence. Sections labelled “current/latest” below refer to their own dated evidence baseline and are not automatically refreshed; consult the Snapshot before acting.

---

## Current checkpoint — CI #1203 / Level Resist Wall Deck-zone SELECT_SUM (14 December 2026)

- Full [CI #1203](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878) passed 24/24, Project Control 5/5 and source-scope 5/5 on exact code/test HEAD `48b04f4a85ce4781f4ae605db66df6f4fd210072`. Unit 869/869; integration 189 PASS / 0 FAIL / 3 SKIP; Fuzz 100/100, 71,639 prompts, zero rejected/unanswered, zero chain/UID/field mismatches; CPU, build, browser, local networking, coverage and message-matrix gates passed.
- New test-only Level Resist Wall fixture uses original Dark Hole on player 1's real turn to destroy player 0's face-up Level-4 Battle Ox. Original Level Resist Wall emits exact SELECT_SUM amount 4 with two physical Level-2 Skelengel candidates from Deck. CPU, Adapter and Lockstep accept; Core RETRY 0; both cards Special Summoned face-up Defense.
- [Diagnostic #238](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882) passed 15/15 and 3/3 focused tests (Puppet Magic, Ferret Flames, Ritual Raven); it did not execute Level Resist Wall. Full CI #1203 integration is the Deck-zone proof.
- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. No official non-empty mandatory caller, same-prompt mixed-controller group, zero-contribution or exhaustive pointer/zone parity is proven. Next candidate: Jurrac Stego's original Hand/Deck exact-Level group, after verifying original pinned CDB rows.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 Open / Draft / Not merged. No production code, merge or deployment.

---

## Current checkpoint — CI #1201 / Diagnostic #236 / Protectcode Talker SELECT_SUM (14 December 2026)

- Full [CI #1201](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324) passed 24/24 quality steps, Project Control 5/5 and source-scope 5/5 on exact code/test HEAD `6dfbbba31a540dba0f7e59cf3029d06e6106616c`. Unit 869/869; integration 188 PASS / 0 FAIL / 3 SKIP; Fuzz 100/100 with 71,639 prompts and zero rejected/unanswered; build, CPU, browser, DeckEditor, card image, local multiplayer, manifest and message matrix passed.
- New authentic Protectcode Talker test uses original pinned Core/CardScripts/CDB: Link Summon with I:P Link-2 + Linkuriboh Link-1, original Forbidden Droplet sends Protectcode to GY, Firewall Dragon remains face-up, original script emits SELECT_SUM amount 3 with exactly those physical candidates. CPU/Adapter/Lockstep/Core accept; Core retry 0; both materials banished; Protectcode revived. Test-only change; no production behavior altered.
- [Diagnostic #236](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450) passed 15/15 and 3/3 (Puppet Magic, Ferret Flames, Ritual Raven); it is not the Protectcode test. Full CI #1201 owns the Protectcode runtime proof.
- TASK-003 stays OPEN / FND-002 PARTIAL_NOT_PROVEN; no official non-empty mandatory caller or universal SELECT_SUM parity proven. Next bounded candidate: Level Resist Wall exact Level sum from Deck after a real destruction trigger; original CDB rows are present, live duel not yet tested.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 Open / Draft / Not merged. No production code, merge or deployment.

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

## Historical audit verification — 11 December 2026 / CI #1060 + SELECT_SUM Diagnostic #95

- Latest tested documentation/test HEAD: `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20` on `audit/engine-quality-roadmap-20261123`; CI #1060 and Diagnostic #95 both SUCCESS on exact SHA.
- [CI #1060](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938091), Run 48666938091, Job 149582467279: 24/24. Unit 869/869; integration 174 PASS + 1 diagnostic SKIP; Fuzz 100/100; CPU 100/100 / 50 mirrored pairs; build, browser, local network, coverage gates PASS.
- New pinned-Core test two Taunts + Staunch Defender: PASS. Three independent effect-selected monsters exposed in defender-side target prompt; unrelated Saggi decoy absent; Battle Phase remains open under generic MUST_ATTACK; two CPU attackers each target a permitted monster; no rejected responses. Scope is bounded to this authentic-script fixture and pinned revisions.
- Diagnostic #95: [Run 48666938008](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938008), Job 149582466515: 15/15 workflow steps; real-Core diagnostic 1/1. SELECT_SUM remains PARTIAL / NOT_PROVEN.
- Fuzz: 71,639 prompt/responses; zero rejected/unanswered; 71,739 snapshots; 7,247 UID checks; 2,948,806 projected-card checks; zero recorded chain/UID/field-state mismatches. 28 raw history differences and seven no-CHAIN_END observations only after terminal WIN retained.
- CPU Hard 79 wins / Normal 21 across 50 mirrored pairs; depth-1 heuristic only.
- Artifacts: CI 16466565473 / 1,897,628 bytes / SHA-256 3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263; Diagnostic 16465990703 / 2,109 bytes / SHA-256 fdeb81adfb687badc6e0675c55a84fa2351dc6d94811addd0f6a69e0c234ce75.
- #1058/#1059 failures were fixture errors (CardDef ID lookup then Obelisk immunity), not established Core defects; test-only correction passed in #1060.
- Remaining MUST_ATTACK: source/target departure through replay/chain and natural Core-generated restricted-target RETRY. ANNOUNCE_CARD/Terra Firma, 15 message flags, six outside-manifest codes, CDB/Arabic/art, public relay NAT/TURN, physical Android/WebView, offline/local resources and release gates remain.
- PR #2 Open/Draft/Not merged; main `dea523b07dc69c222358606f8c5887d98094d956` unchanged; no deployment. No production/Lua/CDB/WASM/Core source change in this round.
- This state refers to tested HEAD `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20`; the documentation commit itself requires revalidation.


---

# YGO Duel Origins — الملف المرجعي الشامل للتدقيق وسجل المراحل والإصلاحات والمتبقي

**تاريخ إعداد هذه النسخة:** 8 ديسمبر 2026  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**فرع التدقيق:** `audit/engine-quality-roadmap-20261123`  
**آخر رأس فرع قبل ملحق CI #883:** `d07a3243543efb32bf352c79e5a6eeb01f8c44d9` (توثيق فقط؛ آخر تغيير مصدر `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`؛ آخر تغيير اختبار/تشخيص `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`). نتيجة CI #883 موثقة في M.25.  
**Commit الجذر في النطاق المعروض من Git:** `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`  
**PR:** [#2 — Engine Quality, CPU Strategy, and OCGCore Coverage](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2)  
**الحالة الحية وقت التحقق:** Open / Draft / Not merged. لا تعديل على `main` ولا نشر Production.

---

## 0. غرض الملف وحدوده وقواعد تفسير الأدلة

هذا الملف هو نقطة التسليم المركزية الواحدة التي تجمع ما أمكن التحقق منه من تاريخ المشروع، سجل المراحل، تقارير التدقيق، إصلاحات المصدر والاختبارات، تشغيلات CI، مراجعة الفرع الحالي، وما بقي. المقصود من «0 إلى #905 وما بعده» يجب ضبطه بدقة؛ توجد ثلاثة عدادات مختلفة لا يجوز دمجها:

1. **مراحل المشروع:** توجد تقارير مرقمة من Phase 0 إلى Phase 100، مع فجوات تاريخية موضحة أدناه.
2. **تاريخ Git/PR:** المقارنة الحالية تعرض 905 commits متقدمة عن `main`. وعند سرد commits على الفرع من GitHub ظهرت 906 سجلات متضمنة commit الجذر/نقطة الالتقاء، أي 905 commits بعد ذلك الجذر. هذا هو معنى العدد 905 في المقارنة، وليس معناه أن لدينا 905 مرحلة.
3. **ترقيم نقاط التدقيق في المحادثات:** وصل سجل المحادثات المحتفظ به إلى النقطة #905 قبل الانتقال إلى #906 وما بعدها. لا تتوافر في سياق هذه الجلسة كل نصوص جميع نقاط الحوار من #0 إلى #904. لذلك لن أنشئ محتوى مختلقاً لهذه النقاط أو أساويها بأرقام commits. سجل ما يمكن استعادته فعلاً في القسم 14.

### قواعد الحالة المستخدمة

- **PASS:** الاختبار أو البوابة المقصودة نجحت فعلاً على commit محدد، مع Run ID معروف.
- **FAIL:** فشل اختبار/Assertion أو سلوك موثق على المصدر/وقت الاختبار. لا يُستخدم لوصف مشكلة Runner قبل بدء الخطوات.
- **BLOCKED:** تعذر بدء التحقق أو منعه عائق خارجي/تشغيلي، مع توثيق ما حدث.
- **CANCELLED:** التشغيل بدأ لكنه أُلغي؛ لا يساوي PASS ولا FAIL.
- **NOT_RUN:** لا يوجد دليل على تنفيذ الاختبار المطلوب.
- **STATIC_ONLY:** استنتاج من قراءة المصدر أو المصدر الخارجي المثبت دون إعادة إنتاج Runtime مستقلة.
- **COVERED:** توجد اختبارات/تغطية مصدرية ذات صلة؛ لا يعني أن الاختبارات شُغلت في هذه الجلسة أو على HEAD الحالي.
- **REQUIRES_REVALIDATION:** الدليل تاريخي أو على commit أقدم ويحتاج إعادة تحقق على HEAD الحالي.
- **GAP / UNKNOWN:** لم يُعثر على تقرير/مصدر كافٍ لإثبات محتوى المرحلة.

### قواعد سلامة لا يجوز تجاوزها

- OCGCore/WASM الحقيقي والبيانات المثبتة والسكربتات الرسمية المثبتة مطلوبة عند ادعاء صحة Runtime أو سلوك بطاقة. لا تُستبدل بمحرك وهمي أو CDB أو نجاح اصطناعي.
- لا تخفيف Assertions لإسكات فشل، ولا حذف اختبارات حرجة، ولا تحويل اختبار حقيقي إلى Mock عند تعذر البيئة.
- يجب فصل Core raw messages عن Adapter/Projection وعن UI وعن transport، وعدم اعتبار نجاح طبقة واحدة دليلاً على بقية الطبقات.
- لا تُنسب نتائج فرع التدقيق إلى `main`.
- لا يتم merge أو push أو تغيير `main` أو نشر Production ضمن هذا الملف.
- قيد العمل السابق: أي تعديل في كود المشروع يجب أن يعرض Diff أولاً وينتظر موافقة المستخدم. إنشاء هذا الملف محلياً لا يغيّر المستودع.

---

## 1. حالة GitHub الحية التي بُني عليها هذا الملف

| البند | القيمة المثبتة |
|---|---|
| Repository | `hgghjjjjhv555/Yu-Gi-Oh-game-` |
| Branch | `audit/engine-quality-roadmap-20261123` |
| PR | #2 |
| PR state | `open` |
| Draft | `true` |
| Merged | `false` |
| Base | `main` |
| Base SHA المسجل على PR | `dea523b07dc69c222358606f8c5887d98094d956` |
| Head SHA | `c187d95f9bf4502068afa9c9eb8917849baa128b` |
| Commits في PR | 905 |
| Compare status | `diverged` |
| Ahead / Behind | 905 / 2 |
| Merge base | `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081` |
| آخر تحديث PR المعروض من GitHub | 3 ديسمبر 2026 16:27:27 UTC |

**تفسير مهم:** `905 ahead / 2 behind` وصف ancestry مقارنةً بـ`main`. لا يعني أن جميع 905 commits فُحصت تغييراتها سطراً بسطر، ولا يعني أن 905 اختبار أو مرحلة. كما أن وجود commitين خلف `main` لا يبرر rebase أو merge آلياً؛ سبق أن وُثّق أن التفرع يتضمن حذف/إرجاع ملف benchmark على `main` مع إبقاء branch-specific quality gate، ولذلك يلزم تحليل ancestry/diff مستقل قبل أي تغيير في اتجاه الدمج.

### سجل الوصول الكامل إلى commits

تم جلب سجل commit endpoint على الفرع بصفحات GitHub API: الصفحات 1–9 تضم 100 commit لكل صفحة، والصفحة 10 تضم 6 commits. الإجمالي 906 سجلات بما فيها commit الجذر، أي 905 commits بعد الجذر. كل صفحة تعرض SHA ورسالة commit وتاريخ المؤلف، ويمكن إعادة فتحها مباشرة:

1. [Commit history page 1 — أحدث 100 commit](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=1)
2. [Commit history page 2](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=2)
3. [Commit history page 3](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=3)
4. [Commit history page 4](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=4)
5. [Commit history page 5](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=5)
6. [Commit history page 6](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=6)
7. [Commit history page 7](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=7)
8. [Commit history page 8](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=8)
9. [Commit history page 9](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=9)
10. [Commit history page 10 — آخر 6 سجلات وتتضمن root](https://api.github.com/repos/hgghjjjjhv555/Yu-Gi-Oh-game-/commits?sha=audit%2Fengine-quality-roadmap-20261123&per_page=100&page=10)

**ما تثبته هذه القائمة:** وجود commits وتواريخها ورسائلها وترتيبها. **ما لا تثبته:** قراءة كل patch، صحة كل commit، اجتياز الاختبارات لكل commit، أو أن كل طلب تدقيق حواري #0–#905 مطابق لصف commit. وتبقى مراجعة كل Diff/نتيجة مستقلة مطلوبة إذا كان الهدف اعتماداً forensic لكل commit.

### وضع CI على HEAD الحالي c187d95

تم الاستعلام عن تشغيل `pull_request` المرتبط مباشرةً بالـHEAD:

- **CI #819 / Run ID `47150811993`** — حالته النهائية `cancelled`.
- Job ID: `144411427573`.
- الخطوات التي انتهت بنجاح:
  1. Set up job.
  2. Check out repository.
  3. Set up Node.js 24.
  4. Install locked dependencies.
  5. Prepare pinned Project Ignis OCGCore data.
  6. Run unit tests.
  7. Run project self-check.
  8. Run OCGCore and duel integration tests.
- الخطوة التالية `Run seeded OCGCore prompt and response fuzz gate` انتهت `cancelled`.
- CPU benchmark، Production build، تثبيت Playwright/Chromium، Phaser Deck-top browser regression، card-image loader browser regression، Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration، Manifest، Message Matrix انتهت `skipped`.
- Artifact upload ظهر `success`، لكنه لا يحوّل التشغيل إلى quality-gate success.

**التصنيف الصحيح لـ#819:** `CANCELLED / PARTIAL PASS`. لدينا دليل نجاح لوحدة الاختبارات وself-check وOCGCore/duel integration على `c187d95` فقط. لا يوجد في #819 دليل PASS على Fuzz أو CPU أو build أو browser أو Worker Relay أو manifest أو matrix. لا يوجد combined commit status أخضر من استعلام الحالة المجمعة، وكانت قائمة status فارغة.

رابط التشغيل: [GitHub Actions #819](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47150811993).

---

## 2. ما قبل Root Commit وما الذي يمكن توثيقه بأمان

سجل Git الأصلي المتاح في المستودع يبدأ من root snapshot `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081` المؤرخ 22 نوفمبر 2026 تقريباً ولا توجد parents أقدم في هذا المسار. لهذا السبب:

- يمكن إثبات تاريخ الفرع من root إلى HEAD الحالي عبر GitHub commit API.
- لا يمكن إثبات تاريخ المشروع الأصلي السابق لاستيراد root snapshot من Git history الحالي.
- تم استعادة أجزاء من المراحل المبكرة من أرشيفات وملفات توثيق قديمة، لا من commits تاريخية أصلية متصلة.
- الملف `docs/COMPLETE_PROJECT_AUDIT_AR.md` يذكر هذه الحدود صراحةً ويحتوي سرداً تاريخياً للمراحل المبكرة وسجل CI مبكراً.
- `docs/PHASE_LEDGER_0_100_2026-11-28.md` يسجل الثغرات صراحةً: مراحل 0–11، 14–18، 20، 24، 29، 38 لا تمتلك توثيقاً أصلياً مستقلاً مكتملاً وفق ما أمكن استعادته.

لذلك يكون وصف «من الصفر» هنا: **سجل شامل لكل ما تم استعادته وإثباته، مع وسم مناطق فقدان الدليل**؛ وليس ادعاء أن المشروع الأصلي قبل root أو كل محادثة/patch قد أعيدت كتابتها من الذاكرة.

---

## 3. سجل المراحل 0–48: التاريخ المبكر والفجوات

> توجد تقارير/أرشيفات لبعض هذه المراحل، لكن وجود ملف لا يعني أن الشيفرة الحالية أو اختبارها أُعيد اعتماده على HEAD c187d95.

| المرحلة | الوضع المثبت | ما يمكن قوله | ما يلزم لإغلاقها بشكل مستقل |
|---:|---|---|---|
| 0–11 | GAP / UNKNOWN | لم يُستعد لكل مرحلة تقرير مستقل قابل للإسناد بدليل دقيق. لا نملأ هذه الفترة بافتراضات. | البحث في الأرشيفات والـZIPs والسجلات القديمة، تحديد المصدر/التاريخ/الملف/الاختبار لكل نقطة. |
| 12 | PARTIAL HISTORICAL | وُجد `REPAIR_NOTES_PHASE12.md` في الأشجار التاريخية، لكنه ليس بديلاً عن تقرير مرحلة كامل ونتائج تشغيل موثقة. | ربط كل إصلاح بالتغيير والاختبار ومراجعة مصدره الحالي. |
| 13 | PARTIAL HISTORICAL | توجد ملاحظات إصلاح Phase 13، مع فجوة في إحكام نطاق الدليل والتنفيذ. | نفس مطلب المرحلة 12. |
| 14–18 | GAP / UNKNOWN | لم تُستعد تقارير أصلية مستقلة كاملة لهذه المراحل. توجد إشارات لاحقة إلى أعمال في النطاق، لكنها لا تعيد إنشاء الدليل الأصلي. | استرجاع commits/patches/أرشيفات وتحديد ما يخص كل مرحلة قبل الحكم. |
| 19 | REPORT FOUND / REVALIDATE | يوجد `AUDIT_PHASE19.md`. | مطابقة التقرير مع source commit والاختبارات ثم إعادة ما يلزم على HEAD الحالي. |
| 20 | SECONDARY HISTORICAL CLAIM | لا يوجد تقرير Phase 20 مستقل؛ توجد إشارات لاحقة إلى Scene lifecycle/BootScene/tween/loading/cache/touch/network timeout. | إثبات كل claim من source diff واختبار؛ لا تسندها للمرحلة 20 يقيناً قبل الربط. |
| 21–23 | REPORTS FOUND / REVALIDATE | التقارير `AUDIT_PHASE21.md` إلى `AUDIT_PHASE23.md` موجودة. | مراجعة ملفات كل تقرير وربط نتائج الاختبار بالـcommit. |
| 24 | SECONDARY HISTORICAL CLAIM | لا يوجد تقرير مستقل مستعاد. ذُكرت أعمال Scene/BootScene/Loading/Tween/Cache/Touch/Timeout في ملاحظات لاحقة. | بحث مستقل عن الـdiff والاختبار الذي يثبت كل إصلاح. |
| 25–28 | REPORTS FOUND / REVALIDATE | التقارير المستقلة لهذه المراحل موجودة في سجل الملفات. | مراجعة المحتوى والـsource commit ونتيجة CI المرتبطة بها. |
| 29 | GAP / UNKNOWN | لا تقرير Phase 29 مستقل ولا دليل يمكن نسبته لها وحدها. | استعادة دليل مستقل؛ لا يُستنتج محتواها من Phase 30 أو مراحل لاحقة. |
| 30–37 | REPORTS FOUND / REVALIDATE | توجد تقارير تاريخية مستقلة لهذه المراحل. | مطابقة كل تقرير مع source/test/CI وتسجيل نتيجة إعادة التحقق. |
| 38 | GAP / UNKNOWN | لم يُستعد تقرير مستقل أو دليل قابل للإسناد لهذه المرحلة. | بحث أرشيفي/تاريخي مستقل. |
| 39–48 | REPORTS FOUND, MIXED EVIDENCE | توجد تقارير Phase 39–48، وسجل CI لاحق. بعض هذه المراحل سجّل قيود البيئة أو build/test. | عدم تحويل وجود التقرير إلى PASS؛ تحقق من حالة كل run وسبب الفشل وحدود الاختبار. |

### توثيق إصدار المشروع المبكر من سجل CHANGELOG

هذه أسماء إصدارات وتواريخ موثقة في سجل التاريخ المجمع، وليست وحدها إثباتاً على أن كل خدمة/ميزة كانت تعمل في الإنتاج:

- v1.1.0 — 14 نوفمبر 2026: OCGCore WASM وProject Ignis Lua، تحسينات CPU والاختيار والواجهة.
- v1.2.0 — 15 نوفمبر 2026: مبارزات online وNostr lobby وWebRTC private rooms.
- v1.3.0 — 15 نوفمبر 2026: portrait/mobile/performance/CPU.
- v1.4.0 — 16 نوفمبر 2026: 9 لغات ونصوص بطاقات وRTL/Arabic.
- v1.4.1 — 17 نوفمبر 2026: redesign/cards/music/effects.
- v1.4.2 — 18 نوفمبر 2026: Relay/TURN.
- v1.4.3 — 19 نوفمبر 2026: Deck import/export وtouch.
- v1.4.4 — 19 نوفمبر 2026: custom online banlist وphone fixes.
- v1.5.0 — 19 نوفمبر 2026: Discord accounts وstats وleaderboard.

**حدود هذه السجلات:** لا تعتبر عناوين الإصدارات دليلاً على جاهزية Discord OAuth الحي أو TURN العام أو Cloudflare production أو Android/APK أو Offline cold start.

---

## 4. سجل المراحل 49–76: محرك OCGCore والاختبارات الواقعية والـCPU

توجد ملفات مستقلة لجميع المراحل 49–76 في `docs/AUDIT_PHASE49_AR.md` إلى `docs/AUDIT_PHASE76_AR.md`. أدناه سجل نطاقها ونتائجها المعروفة من تقارير المرحلة وخارطة الجودة وسجل CI. يجب الإبقاء على كل نطاق محدوداً بما اختبر فعلاً.

| المرحلة | الموضوع / التغيير | دليل أو نتيجة معروفة | حدود الإثبات / المتبقي |
|---:|---|---|---|
| 49 | تأسيس جرد البطاقة/السكربت/اللغة/المراجع والتمييز بين runtime records وtokens وsource-only. | `AUDIT_PHASE49_AR.md`، manifest command، إصلاحات exact passcode matching وتصنيف Lua/token. | manifest ليس دليلاً أن كل بطاقة قابلة للعب أو أن كل سكربت/صورة مرخّصة. |
| 50 | مراجعة CPU/Quick-Play windows ومصفوفة رسائل OCGCore الأولية. | Phase 50 report؛ Quick-Play responses في summon/End Phase windows، تجنب فتح End Phase windows بلا داعٍ؛ بداية Matrix. | لا يثبت AI عمق بحث أو جودة عامة. |
| 51 | تقرير مرحلة مستقل موجود. | `AUDIT_PHASE51_AR.md` موجود في شجرة docs. | تفاصيل التقرير تحتاج إعادة فتح وقراءة وربط كل بند باختباره؛ لا يُرفع إلى PASS من مجرد وجوده. |
| 52 | تقرير مرحلة مستقل موجود. | `AUDIT_PHASE52_AR.md` موجود. | إعادة تحقق المصدر/الاختبارات المطلوبة. |
| 53 | تقرير مرحلة مستقل موجود. | `AUDIT_PHASE53_AR.md` موجود. | إعادة تحقق المصدر/الاختبارات المطلوبة. |
| 54 | بداية دفعة إصلاحات CPU/OCGCore وقياس قابلية الاختبار. | خارطة الجودة تشمل تقريري Phase 54 و55 وتحديث التنفيذ. | لا تُدمج نتائج المراحل التاريخية في حالة HEAD الحالية من دون تشغيل جديد. |
| 55 | استكمال مرحلة القياس والاختبارات قبل Fuzz/CPU matrix. | `AUDIT_PHASE55_AR.md` موجود، وخارطة الجودة تذكر قياسات التنفيذ. | مراجعة التقرير والـCI المرتبطين به مطلوبة. |
| 56 | إصلاحات CPU والسلاسل/الرسائل، وتوسيع Fuzz وCPU benchmark وmanifest/matrix. | Fuzz تاريخي: 100 مبارزة، 70,486 prompt/response، لا ردود مرفوضة/غير مجابة في التشغيل المرجعي؛ CPU benchmark مزدوج؛ سجل تغطية البطاقات. | العينة وheuristic بعمق 1، وليست إثباتاً لقوة عامة أو كل rules. |
| 57 | Runtime prompt/chain/UID verification. | `AUDIT_PHASE57_AR.md` وتغييرات prompt/chain/UID. | لا تعمم حالة انتقال UID المختبرة على جميع الانتقالات/البطاقات. |
| 58 | أربع روابط Counter Trap chain runtime audit. | CI #؟ في التاريخ، وتقرير Phase 58 عن أربع روابط وتكاليف/negation. | سيناريوهات محددة لا تغطي كل سلسلة/تكلفة. |
| 59 | Shrink في Damage Step. | Regression ببطاقة Shrink وسكربت أصلـي، مع التقاط attacker/prompt diagnostics. | لا يغطي جميع Damage Step effects. |
| 60 | Rush Recklessly في Damage Step. | Runtime validation عبر Core؛ Phase 60 report. | سيناريو محدد. |
| 61 | تدقيق موسع للسلاسل/Triggers/العلاقات والرسائل. | تغطية CARD_SELECTED، RANDOM_SELECTED، PLAYER_HINT، CHAINED/HAND_RES، MATCH_KILL، SWAP، summon markers، target leave/re-entry، equip/target. | لا يعني اكتمال كل OCGCore message consumer أو كل chain composition. |
| 62 | CPU Fusion target evaluation / Power Bond. | Zane Power Bond Runtime trace، ترتيب الاختيارات والمواد، Fusion target scoring. | لا يثبت كل Fusion أو كل ترتيب مواد. |
| 63 | Chimeratech Overdragon material policy. | قرار الحفاظ على المواد وتقييم tradeoff وCore fifth-material decision. | السياسة heuristic متخصصة؛ يلزم عدم تعميمها خارج سياقها. |
| 64 | Time Wizard expected-value policy. | تسجيل احتمال/مخاطرة coin-flip، الاحتفاظ بالبطاقة إذا كانت المخاطرة سيئة، اختبارات حتمية. | لا يغطي كل random cards أو استراتيجية شاملة. |
| 65 | تقرير مستقل موجود في شجرة docs. | `AUDIT_PHASE65_AR.md`. | إعادة فتح محتواه وربطه بدليل runtime على HEAD الحالي. |
| 66 | Lava Golem CPU/resource choice. | إصلاح weigh opponent-side summon، اختبار Original script وtribute choices. | العتبة heuristic محددة وليست policy عامة لكل Special Summon للخصم. |
| 67 | Mixed Mandatory/Optional Triggers بسكربتات أصلية (Dark Hole + Sangan/Witch/Peten). | CI #391: ترتيب P0 mandatory → P1 mandatory → P0 optional → P1 optional؛ ثمانية روابط بعد Dark Hole؛ حل عكسي وPeten self-banish. | هذا مثال أصلي واقعي محدد ولا يغطي جميع تركيبات SEGOC. |
| 68 | تقرير مرحلة مستقل موجود. | `AUDIT_PHASE68_AR.md`. | تفاصيله تتطلب مراجعة التقرير والـCI على HEAD الحالي. |
| 69 | DECK_TOP/REVERSE_DECK runtime contract باستخدام Convulsion of Nature الأصلية. | CI #399؛ Core يرسل REVERSE_DECK ثم DECK_TOP للاعبين مع owner/passcode/count؛ لا تخمين لهويات deck placeholders. | Runtime contract فقط؛ لا UI أو Android بعد هذه المرحلة. |
| 70 | Deck-top Projection ودورة حياة الكشف. | Adapter يربط count بإزاحة Deck العليا؛ MOVE/DRAW/REMOVE/SHUFFLE/REVERSE invalidation؛ المحافظة على UIDs. | لا Browser visual E2E قبل المرحلة 71. |
| 71 | Phaser/Chromium visual E2E لـDeck-top. | CI #419: 12/12 assertions، Vite/Phaser حقيقيان، `pageErrors=[]`, `overlayCleared=true`, viewport 1440×900. | Desktop واحد؛ markers تزرع في Projection؛ لا جهاز Android فعلي. |
| 72 | SELECT_DISFIELD مع Ground Collapse الأصلية. | CI #423: SELECT_PLACE ثم SELECT_DISFIELD وFIELD_DISABLED bitmask المطابق، بلا RETRY. | بطاقة/شكل prompt محدد؛ لا يغطي كل field masks أو كل البطاقات. |
| 73 | SELECT_COUNTER مع Armor Exe/Magical Marionette/Pot of Greed الأصلية. | CI #427؛ مصدر واحد auto-select، مصدران ينتجان prompt، Parser/Adapter يعيدان counters ويقبل Core دون RETRY. | لا يغطي كل counter scripts. |
| 74 | ANNOUNCE_RACE باستخدام The Regulation of Tribe الأصلية. | Phase 74 runtime proof وتقارير CI ذات صلة. | لا يغطي كل race announcement card. |
| 75 | ANNOUNCE_NUMBER باستخدام Wall of Revealing Light الأصلية. | Phase 75 report؛ اختبار يثبت prompt الحقيقي واختيار عدد قانوني. | لا يغطي كل announce-number scripts. |
| 76 | SELECT_SUM باستخدام The Puppet Magic of Dark Ruler الأصلية. | CI #449؛ تصحيح test fixture ليتحمل null empty slots بعد Core result، مع إبقاء assertions على prompt والنتيجة. | بطاقة/مستوى/سيناريو معيّن؛ لا يغطي كل SELECT_SUM أو كل مجموعات البطاقات. |

### نقاط إصلاح مرتبطة بالمراحل 49–76

1. **بطاقة مصدرية ليست لعبة فعلية:** `Glory of the King's Hand` استُبعدت من Deck المبارزة لأنها ليست بطاقة OCG قابلة للعب في سياق المصدر، مع إبقائها كسجل مصدر فقط. لم تُنشأ لها CDB أو Lua أو passcode تخميني.
2. **Runtime tokens:** جرى الفصل بين token records والوحوش العادية، وأضيفت TOKENS إلى اختبار تغطية النصوص/الترجمة في التحديثات اللاحقة.
3. **Exact passcode matching:** تم تصحيح مقارنة Lua references حسب passcode بدلاً من اسم البطاقة، لتجنب ربط اسم واحد ببطاقة خاطئة.
4. **CHAIN_DISABLED:** فُصلت حالة تعطيل التأثير عن نفي التفعيل. لا يجوز اعتبار disabled chain link مثل negated activation.
5. **REMOVE_CARDS:** أُضيفت مطابقة إزالة البطاقات من المبارزة إلى projection، مع تقرير/اختبار مصدر.
6. **Private Extra Deck reveal:** أُضيفت معالجة reveal الخاصة بالمالك دون كشفها للخصم.
7. **Summon success marker:** تم تأجيل أحداث UI الخاصة بالاستدعاء إلى ما بعد علامة نجاح Core، والاحتفاظ بنوافذ prompt؛ هذا يمنع معاملة المحاولة كاستدعاء ناجح قبل إعلان Core.
8. **SWAP وUID/Equip:** أُضيفت اختبارات runtime للتأكد من استمرار هوية البطاقة والعلاقات عبر SWAP والتحكم والمغادرة.
9. **CPU Quick-Play / threat removal:** إصلاح تقييم الاستجابات السريعة، windows القانونية، وإزالة غير نافية ذات قيمة.
10. **Volcanic Shell:** تم إصلاح قرار CPU الذي كان ينفق Life Points عند 1500 LP على نحو غير مناسب؛ حُفظ حد LP الآمن والاختبارات على الانتقال الفعلي للبطاقة بين اليد والمقبرة.
11. **Doom Lord:** تم حفظ مورد الإزالة لـDoom Lord أمام تهديدات أقوى بدلاً من استخدامه فوراً على هدف منخفض القيمة.
12. **Lava Golem:** تم وزن استدعائه إلى ملعب الخصم بمجموع ATK الوحوش المزمع التضحية بها؛ هذا حل heuristic محدود، لا تعميم على بقية بطاقات tribute.
13. **Overdragon:** تم تقييم المحافظة على المواد والمواد البديلة/الإضافية حسب ضغط المعركة؛ لا يُفترض أن كل Fusion target أو material choice مماثل.
14. **Time Wizard:** تم اتخاذ قرار coin-flip على أساس expected value بدلاً من تفعيل غير واعٍ بالمخاطرة.
15. **Fuzz/CI:** تم تحسين تسجيل prompt-response والـfield/chain/UID diagnostics واستخدام seed ثابت. الأرقام التاريخية لا تعني أن كل بطاقات اللعبة أو كل القواعد اختُبرت.

---

## 5. سجل المراحل 77–100: Projection/الصور/المشاهدة/النقل

| المرحلة | الموضوع | ما تم إثباته في التقارير/CI | حدود الإثبات والمتبقي |
|---:|---|---|---|
| 77 | Dark Hole runtime audit. | `AUDIT_PHASE77_AR.md`؛ live OCGCore scenario وتوثيق تسلسل trigger/field. | لا تعميم على كل Destroy/trigger timing. |
| 78 | POS_CHANGE projection. | `AUDIT_PHASE78_AR.md`؛ اختبار live `POS_CHANGE` وعقد الحركة/الحالة. | حالات محددة؛ بقية تغييرات position والرسائل الأخرى تحتاج تغطية. |
| 79 | Card image loader lifecycle / Browser. | CI #632: 9/9 Chromium scenarios عبر خادم HTTP محلي وPhaser TextureManager؛ CORS success/failure، 404، timeout، reset، عدم تنفيذ callback متأخر بعد destroy. | لا يثبت CDN خارجي أو كل صورة أو الترخيص/الحقوق. |
| 80 | تقرير مستقل موجود. | `AUDIT_PHASE80_AR.md` موجود في `docs`. | يجب إعادة فتح تقرير Phase 80 وربط كل claim باختباره/CI الحالي قبل اعتباره مقفلاً. |
| 81 | Post-sync OCG selection event queue. | `CARD_SELECTED` و`RANDOM_SELECTED` تحفظان مؤقتاً إلى ما بعد `sync()`؛ ترتيب الأحداث اللاحقة داخل Core batch محفوظ؛ لا كشف لاسم/Passcode/CardDef/هوية البطاقة المغلقة. | تحتاج نتيجة CI على الرأس المطابق حينها؛ لا UI visuals مفعلة تلقائياً. |
| 82 | SHUFFLE_SET_CARD invalidation وtyping. | CI #? موثق في Phase82؛ تصحيح `OcgLocPos[]` بدلاً من `OcgCardLoc[]`؛ invalidation marker بعد shuffle set. | إثبات محدد مع بطاقتي Trap/fixture؛ لا تعميم على كل shuffle. |
| 83 | Late spectator replay بعد SHUFFLE_SET_CARD. | CI #653: OCGCore WASM host + spectator late-join؛ لا يعود selection marker القديم بعد shuffle، وتصل selectionClear. | لا packet loss/reconnect أو انضمام داخل كل chain/ضغط طويل. |
| 84 | توحيد history cap بين WatchHost وSpectatorNetwork. | CI #656: قبول 10,000 packet متسلسل وfail-closed عند 10,001. | حد عدد packets وليس ذاكرة bytes/heap. |
| 85 | Out-of-order / duplicate / conflicting duplicate replay. | CI #659: ترتيب replay، exact duplicate، conflicting duplicate. | لا يثبت فقد الحزم/انقطاع الشبكة أو recover على transport حقيقي. |
| 86 | Gap wait/resume sequence. | CI #661: وصول seq=1 قبل seq=0 ينتظر، ثم يستهلك 0 وبعده 1 بالترتيب. | لا reconnect أو packet loss في شبكة عامة. |
| 87 | Transport continuity وspectator limits. | مراجعة مصدر PrivateRoom: disconnect ينهي المبارزة؛ Lockstep pause/resume يعد watchdog pause لا reconnect. المضيف المنتهي ينهي جلسة المشاهدة. | reconnect داخل نفس الجلسة غير مدعوم/غير مثبت؛ limits منفصلة وليست total heap budget. |
| 88 | Real OCGCore decision packet size sample. | CI #666: 85 turns، 518 packets، 39,750 UTF-8 bytes، max112، mean76.74. | عينة واحدة عبر in-memory harness، ولا تشمل signature/envelope/heap. |
| 89 | 100-duel decision packet size distribution. | CI #668: 100/100 duel، 70,486 packets، 5,484,811 bytes، mean77.81، P95 111، P99 112، max113. | ليس global max؛ لا envelope/signatures/heap/chat/live backlog/real network. |
| 90 | Serialized byte budgets. | CI #671: 4 MiB decision history، 4 MiB spectator queue، 2 MiB لكل viewer live catch-up؛ overflow fail-closed. | UTF-8 accounting لا يعادل JS heap ceiling؛ per-viewer limits ليست aggregate host cap. |
| 91 | عزل المشاهد البطيء. | CI #673: slow viewer وحده يرفض عند overflow، viewer سليم يتلقى 800 قرار حي في السيناريو. | typed in-memory harness؛ لا WebRTC/relay حقيقي. |
| 92 | In-flight backlog byte accounting. | CI #678: bytes المرسلة/المعلقة تبقى محتسبة؛ بعد send ناجح تُحرر قبل قبول حركة مساوية الحجم. | boundary/failure/abort حالات تحتاج ربطها باختبارات Phase93. |
| 93 | Exact catch-up byte boundaries/cleanup. | CI #690: 2MiB-1 و2MiB مقبولان، 2MiB+1 مرفوض؛ حد الرسائل 2000 مستقل؛ send failure/close cleanup. | In-memory WatchHost harness وليس WebRTC حقيقياً. |
| 94 | Concurrent spectator isolation. | CI #690: viewer المتجاوز لحد 2,001 رسالة يُرفض وحده، والآخر يتلقى seq1500..2000 (501 packet) بالترتيب. | لا يثبت NAT/TURN أو جودة اتصال متعددة المشاهدين على شبكة عامة. |
| 95 | Catch-up departure during pending send. | CI #692: peer departure أثناء setup send يمنع استمرار chatlog/history ولا يرسل refusal بعد departure/host close. | In-memory transport؛ disconnect الحالي ينهي المشاهدة ولا reconnect. |
| 96 | Worker relay + Trystero/WebRTC local integration. | CI #700: Worker/workerd وDurable Object WebSocket relay/NIP-01 fanout/رفض نوع غير مسموح؛ Chromium Trystero peers/data channel ثنائي الاتجاه. CI #704 وسعها إلى PrivateRoom/Lockstep/ready/start/ack/disconnect. | ICE servers empty، local host candidates فقط، لا STUN/TURN/NAT/Cloudflare Preview/Production. وفي #704 كانت اختيارات Lockstep شكلية SELECT_YESNO وليست OCGCore duel. |
| 97 | OCGCore WASM duel over peer WebRTC. | CI #712: طرفان Chromium مستقلان يشغّلان OCGCore WASM و`duel.json.gz`؛ 85-turn duel، 563 decisions، 1,029 UI projection events، حالة عامة وWIN/fائز متطابقة، مع hidden-hand privacy. | local relay و`turnConfig: []`؛ لا NAT/TURN عام أو reconnect أو production. |
| 98 | ICE/TURN loader and Worker fail-closed. | CI #717: client deadline 10 sec مقابل Worker 8 sec، body timeout، cache/retry/coalescing، validation، local no-secret fallback وGET guard و503 fail-closed. | لا TURN provider حقيقي أو relay candidates عبر NAT عام أو Production secrets. |
| 99 | Real mid-duel WebRTC disconnect. | CI #721: فصل guest أثناء OCGCore duel، host يكتشف الانقطاع، يجهض pending exchange، يصدر end واحد fail-closed دون تعليق. | المحاكاة استخدمت raw Trystero `room.leave()` للضيف؛ لا تثبت local callback في PrivateRoom الذي أغلق transport بنفسه. |
| 100 | ICE telemetry + room/timeouts/seed isolation. | تقرير Phase100 يصف instrumentation ICE/connection/peer states، قياسات candidate pairs، اختبار fresh-room وseed isolation، timeout tests. | CI متكرر فشل في تخصيص Runner قبل تنفيذ الخطوات؛ لاحقاً ظهر #819 الحالي لكنه أُلغي عند Fuzz، ولم ينجح quality gate كاملاً. تبقى Phase100 REQUIRES_REVALIDATION. |

### تفسير حدود النقل

- اختبار Worker Relay محلي حقيقي وChromium/WebRTC محلي أقوى من Mock، لكنه لا يساوي NAT traversal عام.
- `turnConfig: []` يعني عدم إثبات TURN/STUN. لا يجوز الادعاء بأن مكالمات TURN أو IP relay عملت في الإنترنت.
- Trystero/Lockstep/PrivateRoom فوق WebRTC المحلي لا يثبت Discord OAuth، Nostr public relays، Cloudflare Preview/Production أو D1 البعيد.
- `PrivateRoom` حالياً fail-closed عند انقطاع peer؛ لا يُسمى ذلك reconnect. لا يوجد resume لنفس room/session proven.
- حدود WatchHost/Viewer أرقام تطبيقية/bytes serialized؛ ليست سقفاً لكل الذاكرة أو heap أو buffers الخارجية.

---

## 6. نتائج CI التاريخية التي يجب عدم خلطها

### CI #1–#464

`docs/COMPLETE_PROJECT_AUDIT_AR.md` يحتوي فهرساً لتشغيلات CI #1–#464 في workflow الأساسي وقت إنشائه، مع روابط وتواريخ/commits وحالات. ويذكر التقرير صراحةً:

- فهرس التشغيلات المدرجة متاح، لكن لم تُقرأ logs سطرًا بسطر لجميع 156 تشغيل failure تاريخياً.
- التصنيف الإجمالي للخطوة التي توقفت عندها تلك التشغيلات: 143 Integration، 6 Unit، 4 Manifest، 1 Matrix، 1 Build، 1 Fuzz.
- كثير من cancelled runs ناتجة عن concurrency/newer commit، ولا تُحسب code failures.
- سبب كل failure غير محلل يبقى UNKNOWN إلى أن يُقرأ log/trace الخاص به.

### أمثلة إخفاقات حُلّت أو صُحّح اختبارها لاحقاً

| CI | الفشل المسجل | التفسير/الإغلاق الموثق |
|---:|---|---|
| #1–#2 | Unit early snapshots: نصوص ar/id مفقودة وغياب OCGCore duel data المجهز. | أخطاء/نواقص مرحلة مبكرة؛ لا تعمم على الفرع الحالي. |
| #14 | `Unexpected prompt zones`. | Driver كان يفترض تسلسل/عقد prompt غير الفعلي؛ لا يثبت وحده Core bug. |
| #23/#25 | `scriptCode is not defined` في card manifest. | خطأ أداة جرد، وليس OCGCore. |
| #32 | `runtimeToken` قبل initialization. | خطأ ترتيب تهيئة في manifest tool. |
| #38 | Syntax error في OCG message matrix. | خطأ أداة. |
| #79 | Transform syntax error في manifest. | خطأ أداة. |
| #130 | TypeScript build: `debug.ts` يفتقد `opponentHand` من Field record. | مصدر build failure حقيقي في اللقطة التاريخية. |
| #248 | توقع snapshot وسيطة بين MOVE وCHAIN_SOLVED. | Core أعاد الرسالتين في batch واحدة؛ صحح Driver حدود snapshot مع الحفاظ على wire-order assertions، ثم #249 نجح. |
| #255 | Blue-Eyes بقيت باليد بعد discard. | deck filler استعمل passcode Blue-Eyes نفسه؛ استبدل بـGene-Warped Warwolf في #256. |
| #365 | CPU استخدم Volcanic Shell عند 1500 LP. | قرار CPU حقيقي أدى إلى LP safety floor وحماية استخدام تكلفة optional، وRegression لاحق (#369). |
| #393 | 35 chain raw snapshot differences وfield state mismatches في Fuzz. | تطور التحقق لفصل active chain links عن retained raw history حتى CHAIN_END؛ لا تختزل الفروق التاريخية في رقم pass/fail واحد. |
| #443 | بطاقة Side Effects? لم تكن موجودة في CDB. | Driver fixture توقف أثناء التهيئة؛ استبدل ببطاقة متاحة في #444. |
| #448 | SELECT_SUM test افترض أن Snapshot slots لا تحتوي null. | تصحيح null-safe filtering في test harness، ونجاح #449. |
| #453–#463 | Drivers لم تطابق prompt chronology/SELECT_PLACE/SELECT_POSITION/opening draw. | جرى تحليل Core live prompts وتصحيح السائق والfixtures؛ #464 نجح. |

**قاعدة:** الفشل القديم يبقى في التاريخ؛ الإصلاح والـCI اللاحق يُسجلان معه. لا يمحى الفشل ولا يُنسب كل فشل إلى Core. كذلك نجاح CI لاحق على commit مختلف لا يثبت كل فشل تاريخي غير محلل.

### CI #45997550262 — cleanup عند WIN

- Fuzz وجد 9 جلسات chain لم تستقبل CHAIN_END قبل نهاية المبارزة، وجميعها انتهت بـWIN.
- أضيفت معالجة `M.WIN` لمسح `chainTargets` وإرسال `chainTargets: []` عند وجود overlay.
- لا تمسح chain history أو negated/disabled flags قبل استهلاك بقية Core messages في batch.
- CI #45997550262 اجتاز quality gates على `078ffb3a42c6f3e4f1815a81db30f01d1eaef176`، وكان Fuzz 100/100، 70,486 prompts/responses، 0 unanswered/rejected، 70,586 snapshots، 6,991 chain links، 7,111 UID moves، 2,856,506 projected-card checks بلا mismatches بحسب التقرير.
- Browser 12/12 و`pageErrors=[]`, `overlayCleared=true`.

---

## 7. جرد البطاقات والبيانات والترجمة والصور

### الأرقام التاريخية المسجلة — ليست كلها أرقام HEAD الحالي

توجد عدة snapshots للـmanifest، فلا ندمج أرقاماً من أيام مختلفة في رقم واحد:

| المصدر/التاريخ | الأرقام المعلنة |
|---|---|
| CI/Manifest تاريخي 27 نوفمبر | 3,208 unique records؛ 3,155 runtime cards؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB passcode matches؛ 16 name-only candidates؛ 9 missing/unavailable؛ 2,537 exact Lua scripts؛ 775 source image refs؛ 3 local image matches؛ 0 runtime art refs في إحدى اللقطات. |
| CI/PR description بتاريخ 28 نوفمبر | 3,208 records؛ 3,155 runtime؛ 37 tokens؛ 16 source-only؛ 3,183 exact CDB؛ 16 name-only غير مثبتة؛ 9 CDB missing؛ 8 محجوبة بـ`NO_DUEL_DATA` وواحدة source-only؛ 11 Arabic passcode gaps في اللقطة الأقدم؛ ثم استثناء Fireball Token 98596597 كفجوة معلنة في ست لغات مع TOKENS ضمن test coverage. |
| CI أقدم في manifest | 3,343 CDB rows؛ 2,683 Lua scripts؛ 3,190 Arabic text records في بعض اللقطات؛ تتغير أرقام اللغة والصور بحسب تاريخ manifest. |

### سياسات صحة البيانات

1. exact passcode matching مقدّم على الاسم؛ الاسم وحده ليس دليلاً على أنه نفس البطاقة.
2. لا تُضاف Lua script أو CDB row أو passcode أو ترجمة بالحدس.
3. تبقى البطاقات التي لا تملك بيانات مبارزة صالحة خارج Deck المبارزة عبر `NO_DUEL_DATA` مع المحافظة على كتالوج المراجع حيث يلزم.
4. ثمانية من التسعة runtime records التي لم تطابق CDB في إحدى snapshots جرى حظرها عبر `NO_DUEL_DATA`؛ التاسع `Glory of the King's Hand` source-only وليس runtime card.
5. tokens تصنيف منفصل ولا تعامل كوحوش عادية تحتاج Lua مستقل.
6. alias IDs توحد حسب OCGCore passcode في canonical identity مع الحفاظ على saved old deck IDs. المستورد canonicalizes passcode، وcopy limits تتبع الهوية الفيزيائية؛ هذا الإصلاح موثق في CI #526 وما بعده.
7. لا ادعاء بأن كل بطاقة من 3,208 صحيحة في جميع تأثيراتها أو كل rulings مغطاة.

### صور البطاقات

- 775 صورة مرجعية في source/legacy ليست 775 صورة محلية أو runtime قابلة للعرض.
- تم اختبار loader/lifecycle في Chromium مع local HTTP server؛ هذه تغطية CORS/404/timeout/destroy، لا تغطية CDN الخارجي.
- مراجعة سياسة المزود: YGOPRODeck ينصح بعدم hotlink المستمر وتنزيل الصور وإعادة استضافتها وفق دليل الخدمة؛ هذا لا يمنح حقوق KONAMI/4K Media. wsrv.nl خدمة best-effort/as-is ولا تمنح حقوق الصورة الأصلية.
- الحالة القانونية: حقوق/ترخيص الصور غير محسومة، ولا يجوز اعتبار URL/proxy حق استخدام.
- اختبار external image smoke محدود ورد في سجل commits، لكنه ليس دليلاً على fetch لجميع الصور أو الحقوق؛ لا تعتمد asset pack offline قبل حسم التراخيص.

### ترجمة العربية واللغات

- هناك سجل تاريخي لتسعة لغات، من ضمنها العربية RTL.
- تم توسيع translation coverage لتشمل TOKENS.
- في snapshot PR #2 بتاريخ 28 نوفمبر بقي Fireball Token passcode `98596597` استثناءً معلناً في اللغات الست، مع عدم اختلاق نصوص؛ توجد أيضاً سجلات بلا passcode لا يمكن ربطها ببطاقة قابلة للعب.
- الأرقام القديمة لعدد Arabic gaps تتغير بحسب manifest commit؛ يجب تشغيل manifest على HEAD الحالي قبل اعتماد رقم جديد.

---

## 8. تدقيق OCGCore Message Matrix والواجهة

- مصفوفة المصدر التاريخية: **94 نوع رسالة**.
- `review_required`: 15 في بعض المراجعات، و17 في snapshots أقدم. هذا اختلاف revisions وتصنيفات scanner، وليس عدّاد bugs.
- بحث pinned Core producer في إحدى مراجعات PR #2 خلص إلى عدم وجود producers لبعض الثوابت في النسخة المثبتة: `CREATE_RELATION`, `RELEASE_RELATION`, `CUSTOM_MSG`, `START`, ورسالة النوع `WAITING`. لذلك لا ينبغي إضافة adapter لهذه الثوابت بناءً على الاسم فقط.
- `REFRESH_DECK` و`REQUEST_DECK` موصوفتان في wrapper docs كغير مستخدمتين.
- `ROCK_PAPER_SCISSORS` له prompt adapter؛ `HAND_RES` نتيجة RPS وتحتاج قرار عرض/UX حسب المراجعة، لا إعادة حساب داخل UI.
- الرسائل التي كانت بحاجة قرار عرض/واجهة بحسب وصف PR #2: `AI_NAME`, `CARD_SELECTED`, `CHAINED`, `DAMAGE_STEP_START`, `HAND_RES`, `PLAYER_HINT`, `RANDOM_SELECTED`, `SHOW_HINT`.
- `TAG_SWAP` غير مدعوم في MODE_GOAT الحالي؛ `MATCH_KILL` لا يحتاج match-series adapter في single-duel.
- `DAMAGE_STEP_START` لا يحتاج adapter منفصل لحالة الحقل وفق النوافذ المختبرة؛ مزامنة Core بعد batch هي المسار الحالي.
- `MATCH_KILL` له real-WASM regression: DAMAGE → MATCH_KILL.card → WIN مع التحقق من الضرر واللاعب الخاسر وLP والفائز في Core/UI.
- `PLAYER_HINT`, `CARD_SELECTED`, `RANDOM_SELECTED`, `AI_NAME`, `SHOW_HINT`, `CHAINED`, `HAND_RES` لها تغطية runtime تاريخية محددة.
- لا تحول static scanner flag إلى bug، ولا تضف handlers speculative دون producer/contract حقيقي، ولا تكشف hidden-card data للواجهة أو المشاهد.

---

## 9. تدقيق CPU / AI — ما هو حقيقي وما هو غير مثبت

### ما تم تنفيذه واختباره تاريخياً

- CPU policy heuristics لقرارات الاستدعاء والتفعيل والردود السريعة وإزالة التهديدات.
- Quick-Play windows صارت مرتبطة بفرص قانونية بدلاً من فتح End Phase windows بلا داع.
- غير negate chain removal استجابات عالية القيمة لبعض التهديدات.
- Volcanic Shell LP safety floor.
- Doom Lord resource conservation.
- Lava Golem opponent-side summon scoring المحدود.
- Time Wizard expected-value coin flip.
- Zane/Power Bond Fusion target scoring وOverdragon material conservation.
- paired CPU benchmark من 100 مباراة في snapshots تاريخية: Hard فاز 81 وخسر 19، Normal فاز 19 وخسر 81، 0 draws/rejections في التجربة. هذه النتيجة تعكس نفس heuristic تقريباً بعمق 1 مع ±120 noise في Normal، وليست إثباتاً لاستراتيجية Hard عميقة أو تفوق على WindBot.

### CPU RETRY/context work حتى c187d95

الـhandoff القديم وصف خمس فئات مخاطر سياقية، ومع تقدم branch ظهرت commits متسلسلة في 3 ديسمبر لمعالجة واختبار أجزاء منها:

1. **Attacker context / Hint 549:** خطر الاحتفاظ بـCPU attacker قبل قبول Core للرد ثم fallback إلى هجوم آخر. توجد commits إصلاح واختبارات كثيرة في تاريخ 3 ديسمبر، ثم commit `57a06250dd7a` بعنوان `fix(cpu): commit battle attacker context only after core acceptance`.
2. **Panther Warrior attack cost:** script الرسمي قد يجعل prompt finishable/cancelable؛ fallback null يمكنه إلغاء محاولة الهجوم ثم إعادة prompt من Core، ولا يثبت ضياع الهجوم نهائياً. توجد tests لإثبات cancel → re-prompt → pay tribute → attack مرة واحدة.
3. **Power Bond / Overdragon:** احتمالية mismatch بين هدف Fusion المقترح والمقبول بعد Retry؛ تاريخ commits يشمل tests للتسلسل، ثم `9514ae3fd8b0` بعنوان preserve accepted Power Bond Fusion target across retry.
4. **SELECT_CHAIN / effect context:** `answer()` كان يضع `cpuEffect` قبل قبول Core، fallback قد يختار effect آخر. commit `4599b595dbc3` بعنوان commit CPU effect context only after Core accepts.
5. **Cancelled attack bookkeeping:** كان يمكن أن يُضاف UID إلى `cancelledCpuAttacks` قبل قبول Core للـcancel. commit HEAD `c187d95f9bf4` يعالج هذا الجزء تحديداً بإضافة `pendingCancelledCpuAttack` والتزامه فقط بعد response مقبول، ومسحه عند retry أو إذا استبدل exchange الرد النهائي.

### ما ثبت على HEAD c187d95؟

- الفرق الفعلي في commit HEAD يثبت تعديل كود `src/ocgcore/duel.ts` للـ`pendingCancelledCpuAttack`، مع شرط ترحيله إلى `cancelledCpuAttacks` بعد Core accepted response وعدم ترحيله عند retry/response مختلف.
- CI #819 أثبت نجاح unit tests وself-check وOCGCore/duel integration على c187d95.
- Fuzz الذي كان سيغطي مئات الحالات تم إلغاؤه، وما بعده skipped.
- لا يجوز اعتبار إصلاح كل CPU context risks مغلقاً لأن هناك commit واحداً أو لأن بعض السيناريوهات تمر في Integration. يلزم تشغيل Fuzz وبقية بوابات الجودة على HEAD، وفحص artifacts ونتائج tests المحددة.

### المتبقي في CPU

- إنهاء retry tests في حالات متعددة ومقارنة final response الذي قبله Core مع CPU context الفعلي بعد قبوله.
- إثبات عدم بقاء stale context بعد RETRY متكرر في SELECT_BATTLECMD/SELECT_CARD/SELECT_CHAIN/Power Bond.
- benchmark أوسع decks/seeds/opponent policies، وتقييم جودة القرار لا مجرد قانونية الاختيار.
- لا الادعاء أن الذكاء Hard يساوي أو يتفوق على WindBot/MDPro AI دون benchmark متكافئ.

---

## 10. Multiplayer / Lobby / Nostr / Watch: الحالة التي فُحصت على c187d95

هذه مراجعة مصدرية حديثة على branch HEAD، وقد تكون أحدث من ملفات handoff القديمة. يجب اعتبارها current findings إلى حين إصلاحها واختبارها.

### 10.1 Presence ordering بعد leave

في `src/multiplayer/lobby.ts`:

- `presence` المقبول يفحص الاسم وbusy والسعة/rate limit، ثم يضع peer في `peers` ويحدّث `seen`.
- `leave` ينفذ `drop(peer)`, الذي يحذف peer و`seen` ومفاتيح rate tracking.
- لا يظهر per-peer monotonic sequence أو session generation أو tombstone يثبت آخر presence/leave event accepted.
- لا يوجد event-ordering watermark موثوق يرفض presence أقدم يصل بعد leave.
- لذلك يسمح التصميم static source-wise بأن يعيد presence قديم موقّع ضمن MAX_AGE_S إلى إنشاء peer بعد مغادرته، وأن leave أقدم يصل بعد presence أحدث قد يحذفه.

**الحالة:** STATIC_ONLY / REPRODUCTION NOT_RUN. الأثر محتمل منطقي من المصدر؛ يلزم اختبار event-delivery order محدد قبل القول إن هناك live relay exploit. 120 ثانية الحد الأقصى لعمر الحدث ليس ترتيب أحداث.

**الإصلاح المقترح (لم يطبق):** تمييز session/generation أو sequence ضمن event protocol مع توافق legacy محسوب؛ تخزين آخر حالة accepted للهوية peer حتى expiry مناسب حتى بعد drop؛ منع presence older than leave؛ منع leave أقدم من إعادة إسقاط presence أحدث. لا تستخدم `created_at` وحده لأن دقته بالثواني وقد تتساوى الأحداث.

### 10.2 Replay للدعوات

في `lobby.ts`:

- `invite(peer, code)` ينشئ Nostr event جديداً مع محتوى مشفر NIP-44.
- عند الاستلام يتم decrypt وCODE validation ثم `allow(peer + ':invite', 10000)`.
- لا يوجد dedupe ظاهر على `event.id` أو سجل nonce/consumption للدعوة.
- `MAX_AGE_S=120` يسمح ببقاء نفس الحدث صالحاً زمنياً بعد مرور rate limit 10 ثوانٍ.
- `drop(peer)` يحذف rate keys أيضاً، فلا يصح الاعتماد على هذا rate map كسجل استهلاك دائم.

**الحالة:** STATIC_ONLY / REPLAY TEST NOT_RUN. يعيد المصدر قبول نفس event بعد 10 ثوانٍ طالما بقي within age policy؛ لم يثبت تشغيل خارجي لهذه الحالة.

**الإصلاح المقترح (لم يطبق):** bounded event-ID dedupe ledger مع TTL لا يتجاوز سياسة عمر الحدث وbounded memory، وربط invite nonce/one-shot challenge بحالة الاستلام. دعوة جديدة ذات `event.id` جديد يجب أن تظل قابلة للقبول. لا تكتفِ بزيادة rate limit.

### 10.3 تحديث `seen` قبل قبول أنواع الرسائل

بعد التأكد من peer معروف، يحدّث المصدر `seen` قبل التفرع على نوع الرسالة:

```ts
if (!this.peers.has(peer)) return;
this.seen.set(peer, Date.now());
const forMe = ...;
if (m.type === 'chat') ...
else if (m.type === 'invite' && forMe) ...
else if (m.type === 'decline' && forMe) ...
else if (m.type === 'leave') ...
```

هذا يعني أن event signed صحيح من peer معروف لكن type مجهول أو invite غير صالح/غير موجّه لهذا المستلم قد يحدّث seen قبل أن يقبل التطبيق payload.

**الحالة:** STATIC_ONLY. ليس تجاوز signature؛ التوقيع موجود. الخلل هو semantics refresh/liveness عند dispatch غير المقبول. يلزم اختبار unknown-type / malformed invite / wrong-recipient event ثم انتظار expiry وقياس بقاء peer.

**الإصلاح المقترح:** تحديث seen بعد قبول الرسالة ونوعها ومحتواها، وبحسب سياسة نوع الرسالة. unknown/malformed/rejected events لا تمدد presence.

### 10.4 Presence rate-limit helper

`src/multiplayer/lobbyPresence.ts`:

- يفحص MAX_PEERS قبل إنشاء rate entry ل peer جديد.
- presence معروف يسمح بالتحديث عند السعة مع interval 2,000ms.
- peer جديد يقبل إذا capacity available.
- `tests/engine/lobbyPresence.test.ts` يحتوي 3 اختبارات: لا تخصيص rate entry عند capacity overflow، known peer refresh/rate limit، new peer admission.

**الحالة:** COVERED IN SOURCE / CI #819 وحدة الاختبارات نجحت، لكن لم يتم فحص إن كان #819 قد شغل كل هذه الملفات على نحو منفصل؛ Unit test step نفسه SUCCESS على c187d95.

### 10.5 تغطية Lobby الحالية في `tests/engine/lobby.test.ts`

الاختبارات الموجودة وفق الملف الذي فُحص:

- presence/chat/private invites/leaving بين مستخدمين/ثلاثة عبر in-memory bus.
- invite room code مشفر ولا يظهر clear text في relay log.
- رفض forged signature، foreign app tag، stale event، malformed JSON، invalid name، chat قبل presence.
- تجاهل malformed envelope/tag shapes.
- watch identity uniqueness وsigning proof دون public publish.
- rate limit على presence في سيناريو watch identity.
- close bounds relay shutdown إذا تعطل leave publish.

**الثغرات غير المغطاة في ذلك الملف:** Presence → Leave → replay of older Presence؛ newer Presence → older Leave؛ event ordering at same-second; duplicate invite exact same event after 10 seconds; invite replay after `drop()`; new invite event ID must still work. هذه حالات نحتاج إضافتها إلى tests، لا إعادة اختبارات موجودة.

### 10.6 Spectator authenticated event replay

في `src/multiplayer/spectate.ts`:

- `authenticatedMessage()` يتحقق من signed event وpubkey host المعتمد وNostr kind/tags/room code ثم message body.
- setup لديه challenge للمشاهد وgame number monotonic protection.
- decision packets لديهم sequence/fingerprint dedupe؛ duplicate exact يُهمل، conflicting duplicate يؤدي abort.
- `SpectatorNetwork` لديه sequence order/gap wait وبحدود buffered count/bytes.
- chat/chatlog/end لا يظهر لها في المصدر cache عام لـ`event.id` مماثل لـdecisions؛ لا يوجد تحقق عمر event على مستوى authenticatedMessage حسب المواضع التي فُحصت.

**الحالة:** STATIC_ONLY / defensive hardening candidate. لا يتم وصف ذلك كاستغلال ثابت؛ لا تهدم حماية sequence existing أو تعيد كتابة اختبارات قرار مغطاة.

### 10.7 اختبارات Spectator الموجودة ويجب عدم تكرارها

`tests/integration/multiplayer.test.ts` يشمل تغطية موجودة ل:

- رفض unsigned/wrong-host/wrong-challenge setup.
- valid signed event replayed from different room peer cannot replace already bound host.
- sequence overflow / gap ordering.
- duplicate and conflicting duplicate DecisionPackets.
- catch-up ordering: snapshot before buffering live decisions.
- bounded history/bytes والـin-flight send accounting.
- عزل المشاهد البطيء والمتزامنين ضمن حالات معينة.

وجودها = COVERED، وليس بالضرورة PASS على current full CI لأن #819 أُلغي بعد Integration. لا تعِد إنشاء نفس الاختبارات إلا لتوسيع assertion محدد.

### 10.8 Worker relay trust boundary

Worker relay يمرر أحداث transport بعد فحوص بنيوية/حدود الحجم، وعميل الاستقبال يتحقق من توقيع Nostr. عدم تنفيذ verify signature داخل Worker مقصود في التصميم الموثق. لا يصنف كـsecurity vulnerability دون دليل أن unverified payload يصل إلى state-changing client handler bypassing client verification.

---

## 11. Clock synchronization audit

الملف `src/multiplayer/clock.ts` على HEAD:

- `syncClock()` يخزن Promise واحدة في `synced` ليشاركها مستدعون متزامنون.
- يطلب `/relay` باستخدام `fetchWithTimeout` بمهلة 5 ثوانٍ.
- يقيس offset من Date header بعد تصحيحه لنصف ثانية ومراعاة midpoint.
- عند network failure يمسح `synced = undefined` فيسمح بمحاولة لاحقة.
- عند missing/invalid Date لا يرمي، ويبقى offset كما هو (غالباً 0)، لكن الـPromise resolved تبقى مخزنة، فلا توجد محاولة أخرى عبر نفس الدالة.
- Lobby startup ينتظر `Promise.race([syncClock(), 3sec fallback])`; عند انتهاء fallback قبل clock response قد يشترك ويعلن باستخدام local time. إذا نجحت الساعة بعد ذلك لا يظهر في constructor reannounce فوري؛ heartbeat التالي كل 60s.

**الحالة:** STATIC_ONLY / TEST NOT_RUN. لا نسميه bug production مثبتاً حتى نعيد إنتاجه مع server Date header missing/invalid/late.

**الاختبارات المطلوبة:**
1. ساعة الجهاز منحرفة والـDate صحيح فوراً.
2. رد Date يتأخر أكثر من 3 ثوانٍ: هل أول presence يذهب بتوقيت الجهاز؟ هل يحدث reannounce مباشر عند اكتمال sync؟
3. missing Date header.
4. invalid Date header.
5. network failure ثم retry ناجح.
6. request body/header timeout وحدود انتهاء المهلة.
7. no retry storm عند مشاركة عدة callers.

**الإصلاح المتوقع إن أثبت الاختبار الحاجة:** لا تحتفظ بـsynced promise كنجاح إذا لم تكن Date صالحة؛ ميّز resolved-valid من resolved-fallback؛ وعند late successful sync نفّذ refresh/announce مرة واحدة. حافظ على coalescing ومنع retry storms.

---

## 12. مخاطر CPU Retry / fallback القديمة — وماذا أُصلح على الفرع

في handoff 3 ديسمبر سُجلت مخاطر STATIC_ONLY التالية قبل سلسلة commits 3 ديسمبر:

1. CPU attacker context قد يُحدّث قبل قبول Core response، ثم fallback يتخذ attack آخر بعد RETRY، بينما hint 549 قد يستخدم attacker stale.
2. Panther Warrior يمكن أن يختار إلغاء محاولة الهجوم عند attack-cost prompt، لكن Core يعيد battle-command prompt؛ لا يثبت أن الهجوم ضاع نهائياً.
3. Power Bond Fusion target قد لا يطابق fallback target الذي قبله Core، فيبقى `cpuFusionMaterialTarget` غير متسق.
4. SELECT_CHAIN قد يحتفظ بـ`cpuEffect` من رد مرفوض إذا fallback اختار chain link مختلفاً.
5. cancelled attack state قد يتغير قبل Core acceptance.

### مسار الإصلاح المسجل في commit history يوم 3 ديسمبر

- `fix(cpu): commit battle attacker context only after core acceptance` — SHA يبدأ `57a06250dd7a`.
- `fix(cpu): preserve accepted Power Bond Fusion target across retry` — SHA يبدأ `9514ae3fd8b0`.
- `fix(ocgcore): commit CPU effect context only after Core accepts` — SHA يبدأ `4599b595dbc3`.
- `fix(cpu): commit canceled attack only after Core accepts response` — HEAD `c187d95f9bf4502068afa9c9eb8917849baa128b`.
- قبل هذه الإصلاحات أضيفت tests diagnostics/reproductions لحالات Panther/Power Bond/Overdragon/attack target/chain retry وRetry limit.

**ما يثبت حالياً:** التعديلات موجودة في تاريخ commits ورأس الفرع، و#819 نجح في Unit وOCGCore integration.  
**ما لا يثبت:** quality gate كامل بعد كل تلك التعديلات؛ Fuzz على c187d95 ملغي؛ benchmark/build/browser/worker والـmanifest/matrix لم تعمل في #819. لا تغلق كامل retry audit حتى تشغيل gate كاملة ومراجعة traces، وخصوصاً الحالات التي لم يثبتها test integration.

---

## 13. الحالة الخاصة لبناء Android / Offline / الأجهزة الضعيفة

### أعمال الأداء التي ظهرت في تاريخ commits

- تحميل صور البطاقات المرئية عند الحاجة بدلاً من تحميل كل art مباشرة.
- load portraits النشطة فقط عند Boot.
- decoded texture cache بحدود وPinned LRU للأجهزة منخفضة الذاكرة.
- اختبار حدود pinned texture cache.
- إعداد هدف Android منخفض الذاكرة موثق بـ2 GB target/guardrails.
- هذه كلها source-level/CI/browser work، ولا تساوي قياس جهاز Android فعلي.

### ما لم يثبت بعد

- APK Android نهائي وموقّع/قابل للتثبيت.
- WebView/Chrome Android على جهاز فعلي.
- PSS/RSS/JS heap/FPS/frame time/حرارة CPU/GPU واستهلاك البطارية على أجهزة ضعيفة.
- Offline cold start بعد airplane mode مع عدم وجود أي اتصال خارجي.
- توفر كل الصور/الخطوط/الأصوات/الخلفيات/UI bundles محلياً دون تنزيل أول مرة.
- full local OCGCore data + CDB + Lua + card assets packaged and legal.
- اختبارات upgrade/restore وpersistence للـdecks/replay مع انقطاع الإنترنت.

**شرط Offline الحقيقي:** إثبات من network instrumentation أو firewall/airplane-mode test أن Boot→Title→Deck→Duel→Replay يعمل بلا HTTP/WebSocket/remote images/fonts/config/API calls، مع حزمة موارد محلية موثقة وتراخيصها. مجرد caching بعد فتح Online لا يساوي cold-start offline.

---

## 14. نقاط التدقيق الحوارية #905 وما بعدها — المستعاد من سياق المحادثات

هذه أرقام review notes في المحادثة، وليست Git commit numbers أو Phase numbers.

| رقم النقطة | ما تمت مراجعته/المعروف | الحالة |
|---:|---|---|
| #905 | نقطة تسليم تاريخية: Source head `c187d95`، اكتشاف خلل ترتيب Nostr presence/leave وreplay الدعوات، والخطوة التالية كانت order/tombstone + invite ledger + tests. | مضمونها مستعاد من سياق handoff؛ لا تمثل ملف مرحلة. |
| #906 | مراجعة Nostr Lobby: signature/app tag/age/payload validation، event ordering، drop cleanup، invite rate limit only. | STATIC_ONLY. |
| #907 | تصميم إصلاح: ordering مستقلة للحضور/المغادرة، dedupe invite by event.id، bounded TTL/LRU؛ عدم إسقاط chat/decline فقط للتأخر. | تصميم مقترح لم يطبق. |
| #908 | مصفوفة reproduction tests: Presence→Leave→older presence، duplicate، newer presence after leave، old leave after newer presence، same-second، invite replay >10s، new invite ID، capacity. | NOT_RUN. |
| #909 | إعادة تثبيت أن event ordering وinvite replay باقيان على الفرع وقت القراءة؛ لا إصلاح جديد. | STATIC_ONLY. |
| #910 | ملاحظة أن `created_at` بدقة ثانية لا يكفي لترتيب events؛ يفضل generation/sequence مع legacy compatibility. | Design note. |
| #911 | تحديد ما يحتاج تحديثه: master handoff/state/next steps/inventory؛ الملفات المتاحة قديمة. | توثيقياً مثبت. |
| #912 | مراجعة `seen` refresh قبل dispatch، spectator event id replay non-decision، وتأكيد أن decision sequence/host identity tests موجودة؛ Worker relay trust boundary مقصودة. | STATIC_ONLY + existing tests COVERED. |
| #913 | Clock sync cached promise: invalid/missing Date يترك offset=0 وPromise success مخزنة، late sync بعد 3s لا تعيد announce فوراً. | STATIC_ONLY. |
| #914 | لا توجد نصوص موثوقة لهذه النقطة في السياق المستعاد. | GAP — لم تُخترع. |
| #915 | توحيد مسار إصلاح Nostr/clock/spectator/tests/docs دون تغيير قبل إثبات. | خطة منقولة. |
| #916 | الخطوة التالية: فحص event creation/payload/session compatibility، وإعداد تصميم متوافق واختبارات قبل Diff. | خطة منقولة. |
| #917 | في هذه الجولة: جرد 906 GitHub commit records (root + 905 descendants) وتثبيت PR #2/HEAD/base/compare. | VERIFIED FROM GitHub API. |
| #918 | في هذه الجولة: فحص CI #819 على HEAD الحالي؛ Unit/Self-check/OCGCore Integration pass، Fuzz cancelled، بقيت gates skipped. | VERIFIED FROM GitHub Actions. |
| #919 | في هذه الجولة: إعادة فحص lobby/clock/spectate tests/source على c187d95 وتثبيت الثغرات الحالية دون كتابة. | STATIC_ONLY + test files reviewed. |

لا يمكن من السجل المتاح هنا إعادة إنتاج النص الحرفي لجميع نقاط #0–#904، ولا يجوز ادعاء ذلك. لاستكمال ذلك بدقة يجب استيراد transcript/ملف handoff كامل سابق أو أرشيف المحادثات، ثم ربط كل نقطة بدليل مصدرها.

---

## 15. سجل الإصلاحات والاختبارات بحسب المجال — ما أنجز وما بقي

### A. OCGCore / WASM / Duel loop

**تم إنجازه/إثباته في commits/CI تاريخية:**
- pinned `ocgcore-wasm@0.1.6` ومصدر Core المحدد والسكربتات/البيانات المثبتة.
- OCGCore runtime integration prompts/response validation.
- Fuzz seeded prompt/response، projected field snapshots، card UID MOVE continuity، chain active-link tracking.
- `CHAIN_DISABLED` semantics منفصلة عن negated activation.
- `REMOVE_CARDS` projection.
- `MATCH_KILL` real WASM flow.
- `PLAYER_HINT`, `CARD_SELECTED`, `RANDOM_SELECTED`, `CHAINED`, `HAND_RES`, `AI_NAME`, `SHOW_HINT` سيناريوهات حقيقية محددة.
- `DECK_TOP`, `SELECT_DISFIELD`, `SELECT_COUNTER`, `ANNOUNCE_RACE`, `ANNOUNCE_NUMBER`, `SELECT_SUM` prompts حقيقية لبطاقات/fixtures أصلية محددة.
- `WIN` overlay cleanup.
- `sync()` query/projection relationship and UID checks، field shape typing/guarding.

**الباقي:**
- Fuzz full pass على c187d95.
- إعادة quality gates كاملة على HEAD الحالي.
- لا يزال بعض 94 message matrix rows أو UI effects بحاجة قرار متعمد، لا handlers تخمينية.
- استكمال التغطية عبر بطاقات/rulings إضافية؛ لا يوجد proof شامل لجميع OCG cards/effects.
- مراجعة chain terminal lifecycle بعد WIN تظل منفصلة عن تنظيف overlay؛ لا تفرض CHAIN_END اصطناعياً.

### B. CPU / AI

**تم:** heuristic fixes/benchmarks وحالات targeted، retry context commits بتاريخ 3 ديسمبر.

**باقي:** Fuzz/retry tests على c187d95؛ multiple decks/seeds/opponent strengths؛ تقييم جودة استراتيجية أعمق؛ لا مقارنة منصفة مع WindBot/MDPro AI بعد.

### C. Multiplayer transport / Lockstep

**تم:** local Worker/Trystero/WebRTC؛ PrivateRoom handshake؛ Lockstep both directions؛ local OCGCore WASM duel over peer connection؛ disconnect detection fail closed once؛ current phase100 fresh-room/seed tests موجودة بالمصدر.

**باقي:** Phase100 full CI/ICE artifact review؛ public STUN/TURN/NAT test؛ packet loss/jitter/latency adversarial tests؛ room restart semantics؛ no same-room reconnect.

### D. Spectator replay

**تم:** decision sequence ordering، gap wait, exact duplicates ignored, conflicting duplicates abort، history cap، 4MiB bytes، 2MiB/viewer backlog، 2000 message limit، slow viewer isolation، drain byte accounting، send-failure/close/departure cleanup، late join after shuffle.

**باقي:** real transport packet loss/reorder/reconnect, event-ID dedupe for non-decision messages (static review), actual JS heap measurement and aggregate host resource budget.

### E. Nostr Lobby

**تم:** signed event verification, app tag, age/shape/size guard, NIP-44 encrypted invites, peer capacity/rate limiting, profile sanitization, watch identity and signing proof, tests on basic presence/chat/invite/leaving.

**باقي (أولوية جديدة):** presence/leave ordering, tombstones/generation/sequence, invite replay dedupe/one-shot, seen only on accepted events, tests for old/new and same-second deliveries. Clock retry/late sync too.

### F. OCGCore message/UI

**تم:** producer search for many message families, 94-type matrix and selected real-WASM coverage, reveal privacy boundaries.

**باقي:** decisions for the eight UI messages listed by PR, verify `TAG_SWAP` compatibility, maintain unsupported statuses for no-producer constants, no guessing.

### G. Cards / CDB / Lua / translation

**تم:** manifest, passcode mapping, token/source-only distinction, NO_DUEL_DATA guard, legacy aliases canonicalization, pinned external script/database revision.

**باقي:** rerun manifest on c187d95, resolve Fireball Token translation only from authoritative source or maintain explicit exception, verify all image licensing and runtime local assets, broader card/effect coverage.

### H. Images / assets

**تم:** lifecycle tests, Phaser texture pin release and bounded loading, local HTTP CORS/failure tests.

**باقي:** real provider CDN samples, licensing/terms, full image availability/offline packaging, all assets preloaded locally.

### I. Android / offline / performance

**تم:** source changes to reduce eager loading and bound texture cache; 2GB target guardrails documented.

**باقي:** physical Android APK/WebView, FPS/PSS/RSS/heat/battery, offline cold start, complete local assets and database/script package.

### J. External integrations / services

**لم يثبت بالكامل بعد:**
- Public Nostr signed publish/receive with fresh key across public relays.
- External WebRTC through STUN/TURN/NAT across separate networks.
- Real Cloudflare TURN credential issuance/provider, preview D1 remote DB, production D1.
- Live Discord OAuth account flow and permissions.
- Cloudflare Production deploy/configuration or secrets use.
- Any external service behavior not covered by isolated local harness.

---

## 16. قائمة العمل التالية — بالترتيب الذي يمنع تكرار العمل ويثبت الخلل

### P0 — تحديث حقيقة الحالة وبناء بوابة قابلة للاعتماد

1. اعتبر `c187d95f9bf4502068afa9c9eb8917849baa128b` source HEAD المرجعي الحالي.
2. شغّل quality gate كاملة على هذا الـHEAD عندما تتوفر بيئة Runner موثوقة؛ لا تعدّ #819 كاملة.
3. راجع Artifact reports ومخرجات Fuzz/CPU/Manifest/Message matrix/Browser/Worker Relay، لا حالة workflow النهائية وحدها.
4. إذا لم توجد بيئة مجانية/Runner، لا تصطنع PASS؛ وثّق BLOCKED مع السبب والأدلة، واستمر في source audit/read-only.

### P1 — Nostr ordering and replay (أولوية المراجعة القريبة)

1. إضافة اختبارات event order إلى `tests/engine/lobby.test.ts`:
   - presence seq A → leave seq B → replay presence A.
   - presence A → presence B → leave A.
   - two events same `created_at` second.
   - repeated exact presence event id.
   - valid new session after old leave.
2. تصميم generation/session sequencing مع legacy compatibility، لا `created_at` alone.
3. bounded tombstone/watermark retention keyed by peer; expiry must not reopen replay inside policy window.
4. إضافة invitation replay tests:
   - exact same signed invite event after >10 sec but <=MAX_AGE.
   - repeated after peer dropped/re-added.
   - a new event id with same room code accepted once only under correct conditions.
   - invalid/wrong-recipient invite does not update liveness.
5. إضافة bounded eventID/nonce cache TTL consistent with event lifetime and memory bound.
6. إصلاح seen update بعد accepted dispatch فقط، مع اختبار expire/liveness.
7. تشغيل Unit + targeted integration + complete CI. لا تغيير قبل diff review.

### P2 — Clock reliability

1. البحث في كل `tests/**` عن clock coverage؛ لا نستنتج غيابها من عدم وجود `tests/engine/clock.test.ts` بالاسم.
2. tests: missing/invalid Date, late response after 3s, network failure/retry, successful late sync immediate announce, concurrent sync coalescing.
3. تحقق من `/relay` endpoint’s Date header semantics and body timeouts.
4. targeted fix with tests, then full gate.

### P3 — Spectator event replay / freshness

1. احتفظ بتغطية decision sequence الحالية كما هي.
2. أضف only event-ID dedupe for non-decision authenticated types where semantics demand idempotence.
3. اختبر replay chat/chatlog/end/setup separately; setup/game/challenge semantics already in place.
4. إضافة event age/bounds policy دون رفض catch-up legitimate historical setup/chunks.
5. لا تصنف الأمر security exploit قبل reproduction.

### P4 — CPU retry closure

1. راجع جميع commits CPU retry في 3 ديسمبر من oldest fix/test to current HEAD.
2. راجع أن response final after `network.exchange()` هو مصدر pending context.
3. شغّل tests التالية عبر real Core: Panther retry, attack target/hint 549, Power Bond with both Cyber Twin/Overdragon, SELECT_CHAIN fallback target context, retry counter boundaries/reset, cancelled attack bookkeeping.
4. Fuzz 100 duel quality gate and retain full prompt traces for any mismatch.

### P5 — Phase100 finish

1. تشغيل ICE telemetry/fresh-room/seed isolation browser tests على Runner.
2. تأكيد ICE connected/completed لكل peer ثم closed after leave؛ احفظ selected candidate pairs.
3. تحقق من 20s initial handshake و20s rematch ACK timeout و30s warning boundary، كل واحدة assertions مستقلة.
4. تحقق من room recreation isolation وعدم تسرب peer/seed/Lockstep/telemetry state.
5. لا تصف STUN/TURN/NAT العام بالنجاح إلا مع اختبار خارجي موثق.

### P6 — الرسائل/الـUI وباقي المحرك

1. إغلاق قرار UI الثماني أعلاه مع hidden-card privacy tests.
2. استكمال producer map لكل message flags دون adapters speculative.
3. استكمال Core source/reality check لكل TODO في OCGCore matrix.

### P7 — الموارد/Android/Offline

1. مراجعة asset licensing.
2. تشغيل Android build حقيقي وقياس APK size.
3. benchmark على جهاز 2GB actual.
4. offline cold start تحت network block مع تقرير network requests.
5. تأكيد persistence/deck/replay local data.

### P8 — تاريخ التوثيق وPR ancestry

1. ملء فجوات 0–11،14–18،20،24،29،38 من source archives/commits التي يمكن نسبها بدقة.
2. استعادة جميع conversation audit points #0–#904 من transcript archive إن توفر، ثم ربطهم بالمراحل/commits.
3. فحص commits 0–905 حسب patch risk categories؛ لا ادعاء أن list view يعني مراجعة diff.
4. مراجعة main's two extra commits and merge base; no automatic rebase/merge.

---

## 17. ملفات المصدر والتقارير التي تم الرجوع إليها

### تقارير مركزية تاريخية

- `docs/COMPLETE_PROJECT_AUDIT_AR.md` — SHA `689226131fa88004b4bafa0624aefd5bcee0c854` — تاريخ المنتج/المراحل المبكرة/CI حتى #464 وحدود التحقيق التاريخي.
- `docs/PHASE_LEDGER_0_100_2026-11-28.md` — SHA `f61562d27c1c2644aba62091422fd3adcbbe6b84` — سجل مراحل 0–100 وفجوات الاستعادة والـR6 وCI #762/#765.
- `docs/ENGINE_QUALITY_ROADMAP_AR.md` — SHA `19370549f2a2f7246ec9afccd460c52ebd915ed9` — خارطة Engine Quality والمراحل 54–76 وما تبقى.
- `docs/OCG_MESSAGE_AUDIT_AR.md` — راجع نسخة الفرع الحالي — Matrix ومراجعة producer/adapter/UI.
- `AUDIT_MASTER_FINDINGS.md` — SHA `cb3576cc35cca716973e2761836f261c9b4e976e` — سجل تاريخي للأدلة والإصلاحات، رأسه القديم لا يمثل الحالي.
- `AUDIT/HANDOFF_LATEST.md` — SHA `5c44fc3f28013a895976d42d0ef2a4de3a2a0527` — handoff تاريخ 3 ديسمبر، لكنه أقدم من c187d95 ويقول خطأً في current context إن لا تغييرات code بعد 47f5599؛ يجب عدم اعتباره current.
- `AUDIT/PROJECT_INVENTORY.md` — SHA `8e891fccb7c6f30a80ba7b2654c246b35e75fd43` — inventory قديم بتاريخ 28 نوفمبر تقريباً.
- `CURRENT_STATE.md` — SHA `132539b42b886652d7703a43a330c179b646108a` — حالة قديمة تحتاج تحديثاً.
- `NEXT_STEPS.md` — SHA `325e497dfa5ab77aea067ee3699c3aece00d7c17` — خطوات 28 نوفمبر، ليست حالية.
- `docs/AUDIT_PHASE100_AR.md` — SHA `3aad74861c51fd7985b84c33a02108aa04fbcccf` — تقرير Phase100/Runner blockage.

### جميع تقارير المرحلة 49–100

ملفات `docs/AUDIT_PHASE49_AR.md` إلى `docs/AUDIT_PHASE100_AR.md` موجودة في شجرة الفرع الحالية؛ عدد الملفات المرصود 52 تقريراً. ملفات 49–99 وأحجامها وblob SHAs ظهرت في GitHub docs directory listing بتاريخ هذه المراجعة. تقرير Phase100 هو SHA المذكور أعلاه. وجود التقارير لا يعني إعادة تنفيذ كل test.

### ملفات مصدر Multiplayer على HEAD c187d95

- `src/multiplayer/lobby.ts` — SHA `10ccef7eded50e898a954b7f1b4684fbe8794383`.
- `src/multiplayer/lobbyPresence.ts` — SHA `20b3ec83264fd7bbc5c4cc34b534ed939c28f080`.
- `src/multiplayer/clock.ts` — SHA `2e6f98f2a4b1a8ae455b95489a5913b4e81f71df`.
- `src/multiplayer/spectate.ts` — SHA `81a3766d4bc2e9116a75158dca2ede676d5ca238`.
- `tests/engine/lobby.test.ts` — SHA `105a5b88ebd4ec869064b2cb5612c3457f2fe5e6`.
- `tests/engine/lobbyPresence.test.ts` — SHA `5fb74e9957e5921841951048241f3a15fdc302c8`.
- `tests/integration/multiplayer.test.ts` — SHA `61988fad5b17edb3eed4dca7c6709c6d527a6893`.

### GitHub links

- [Current HEAD commit c187d95](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/c187d95f9bf4502068afa9c9eb8917849baa128b)
- [PR #2](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/pull/2)
- [CI #819](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47150811993)
- CI #712 — Phase 97
- CI #717 — Phase 98
- CI #721 — Phase 99
- CI #671 — Phase 90
- CI #678 — Phase 92
- CI #690 — Phase 93/94
- CI #692 — Phase 95
- [CI #45997550262 — WIN target overlay cleanup](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45997550262)
- [CI #419 — Phase 71 browser E2E](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599)
- [CI #423 — Phase 72 SELECT_DISFIELD](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718)
- [CI #427 — Phase 73 SELECT_COUNTER](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45771793193)
- [CI #449 — Phase 76 SELECT_SUM](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904)

---

## 18. سجل commits التطوري بحسب نطاق الصفحات

لأن عدد السجلات 906، تم ربط كل صفحة من سجل GitHub API أعلاه مباشرةً بدلاً من نقل نص API كاملاً بصورة قد تتعرض لبتر أو خطأ نسخ داخل وثيقة التسليم. النطاقات التالية مبنية على ترتيب GitHub API (الأحدث أولاً):

| API page | عدد السجلات | مجال الترتيب في قائمة 0–905 | النطاق الموضوعي الغالب حسب رسائل commits |
|---:|---:|---|---|
| 1 | 100 | #905 إلى #806 | CPU Retry/Overdragon/Power Bond/Panther/attacker/effect context، Phase100 handoff وfresh-room/timeout documentation. |
| 2 | 100 | #805 إلى #706 | Phase 99 mid-duel disconnect، Phase 98 TURN loader، Phase 97 OCGCore peer duel، Phase 96 local relay/WebRTC، Phase 95 catch-up departure، Phases 92–94 byte accounting and viewer isolation. |
| 3 | 100 | #705 إلى #606 | spectator sequence/gap, phases 83–86، selection post-sync queue، image loader/browser lifecycle، `MATCH_KILL`, token coverage، message producer audit. |
| 4 | 100 | #605 إلى #506 | Projection/field snapshot/UID typing guards، card canonical aliases، CDB/query projection evidence، type cleanup and CI verification. |
| 5 | 100 | #505 إلى #406 | phase 76 SELECT_SUM، phase75 ANNOUNCE_NUMBER، phase74 ANNOUNCE_RACE، phase73 SELECT_COUNTER، phase72 SELECT_DISFIELD، phase69–71 DECK_TOP، chain trigger baselines. |
| 6 | 100 | #405 إلى #306 | Lava Golem، Doom Lord، Volcanic Shell LP decisions، Overdragon materials، Power Bond/Fusion target، Time Wizard expected-value, Equip target/control transfer, mixed triggers. |
| 7 | 100 | #305 إلى #206 | SEGOC ordering and cross-controller triggers، delayed trigger/missed effect/privacy، Quick Effects، MATCH_KILL/PLAYER_HINT/CARD_SELECTED/RANDOM_SELECTED. |
| 8 | 100 | #205 إلى #106 | summon success markers، SWAP UID, chain/target lifecycle، Pot of Greed/discard/counter chains، damage-step Shrink/Rush, phase57–61 traces, Android cache guards. |
| 9 | 100 | #105 إلى #6 | CPU/OCGCore fuzz and benchmark, message matrix, token/card manifest, Quick-Play response policies, data and translation coverage gates. |
| 10 | 6 | #5 إلى #0 | Initial card manifest command, ANNOUNCE_CARD CPU test/fix, Engine Quality roadmap and root commit. |

هذه خريطة للمحتوى الغالب من رسائل commits في كل صفحة، وليست مراجعة patch لكل commit. المراجعة الكاملة لكل diff تحتاج مرحلة مستقلة تسجل لكل commit: files changed، diff risk، tests changed، CI run matching، accepted/reverted/follow-up status، وأثره على current HEAD.

---

## 19. تناقضات وفجوات التوثيق الحالية التي يجب تصحيحها

1. `AUDIT/HANDOFF_LATEST.md` بتاريخ 3 ديسمبر يقول إن آخر كود baseline هو `47f5599` وأنه لم تحدث تغييرات source/test بعده. هذا لا يطابق HEAD الحالي `c187d95` أو commits CPU Retry المتعددة. يجب عدم نسخه كحالة حية.
2. `AUDIT/PROJECT_INVENTORY.md` و`CURRENT_STATE.md` و`NEXT_STEPS.md` آخر تحديثاتها 28 نوفمبر تقريباً، ولا تعكس commits 3 ديسمبر ومراجعة Nostr الحديثة و#819.
3. `docs/COMPLETE_PROJECT_AUDIT_AR.md` آخر نقطة CI هي #464؛ هو تاريخ مهم، لا status الحالي.
4. CI #819 partial cancelled، لا يجوز وضع عبارة “full quality gate passed on c187d95”.
5. بعض أرقام card manifest/message matrix مختلفة بحسب التاريخ والـcommit؛ اذكر تاريخ/commit snapshot مع كل رقم.
6. عداد 905 commits لا يساوي ترقيم المحادثة #905 ولا مراحل 0–100.
7. وجود تقارير كل Phase49–100 لا يلغي فجوات phases0–48.
8. نجاح WebRTC local harness لا يعني TURN/NAT/public relay.
9. Fuzz 100 duels historical لا يثبت Fuzz على current HEAD إذا كان تشغيل #819 cancelled.
10. Browser desktop 12/12 لا يثبت Android/WebView/Offline.
11. `review_required` 15 أو17 ليس عدد bugs.
12. وجود كود إصلاح CPU Retry في commits لا يساوي test matrix كاملة ناجحة على current head.

---

## 20. شروط إغلاق كل بند وتغيير الـstatus

لا يُغلق finding إلا عند وجود هذه العناصر في نفس record:

1. **Finding ID ثابت** (لا يعاد تدويره عند وجود اكتشاف جديد).
2. **Source HEAD/commit** محدد.
3. **ملف/دالة/أسطر** موثقة، أو upstream pinned source عند الحاجة.
4. **Expected behavior** مستند إلى contract/OCGCore/script/standard.
5. **Reproduction** واضح ومكرر.
6. **Fix diff** مع عدم توسيع scope أو إضعاف validation.
7. **Regression test** يثبت الحالة الإيجابية والسلبية وedge cases.
8. **Execution evidence** Run ID + job/step + commit SHA exact.
9. **Artifact/log** متاح حيث يتطلب الأمر.
10. **Limits** موثقة؛ لا تعميم خارج العينة.
11. **Regression check** على الوظائف المجاورة.
12. **Docs update** في هذا السجل المرجعي وبإشارة commit/CI.

### حالات Finding الحالية الأهم

| Finding | الوصف | المستوى الحالي | المطلوب للإغلاق |
|---|---|---|---|
| NOSTR-ORDER-01 | presence replay after leave / old leave after newer presence | STATIC_ONLY | seq/generation/tombstone design + deterministic tests + CI. |
| NOSTR-REPLAY-02 | same invite event replay after rate window | STATIC_ONLY | eventID/nonce bounded ledger + replay tests. |
| NOSTR-SEEN-03 | seen timestamp updated before accepted message dispatch | STATIC_ONLY | move update after accepted handler + unknown/malformed tests. |
| CLOCK-SYNC-04 | invalid/missing Date cached as completed sync; late sync no immediate announce | STATIC_ONLY | tests and retry/reannounce behavior. |
| SPECTATOR-REPLAY-05 | no global event ID dedupe for non-decision authenticated event types | STATIC_ONLY | classify types and add event-specific idempotence tests only where required. |
| CPU-RETRY-06 | context commit-on-accept fixes across attacker/effect/fusion/canceled attack | PARTIAL PASS | full Fuzz + retry matrix + full CI on c187d95. |
| PHASE100-07 | ICE metrics, timers, fresh-room seed isolation | REQUIRES_REVALIDATION | complete CI/Browser/Worker artifact. |
| UI-MATRIX-08 | UI presentation decisions for 8 message types | OPEN | decide with hidden info protection + browser/integration tests. |
| ANDROID-09 | real Android/APK/performance | NOT_RUN | device build and measured test. |
| OFFLINE-10 | no network cold start and bundled assets | NOT_RUN | network-denied cold start and local asset manifest. |
| EXTERNAL-11 | public TURN/Nostr/Discord/Cloudflare remote resources | NOT_RUN/BLOCKED | approved test keys/accounts/environment and scoped tests. |
| HISTORY-12 | missing historical phases/transcript notes | GAP | archive recovery and commit-point attribution. |

---

## 21. القرار الحالي وخطوة المتابعة المستمرة

**الحالة العامة:** المشروع لديه تقدم هندسي كبير، مع اختبارات OCGCore/WASM حقيقية وFuzz/Browser/Worker evidence تاريخية قوية على commits محددة. لكنه ليس جاهزاً لإغلاق كل متطلبات جودة المحرك أو اعتماد Android/Offline أو ادعاء جاهزية الخدمات العامة. PR #2 ما زال Draft ولم يدمج.

**المثبت على HEAD الحالي c187d95:** Unit + project self-check + OCGCore/duel integration اجتازت في CI #819. أما seeded Fuzz فأُلغي، وبقية بوابات الجودة تخطّاها التشغيل. كذلك مصدر CPU Retry context تغير إلى commit-on-Core-accept؛ يلزم full quality gate على هذا الرأس.

**أقرب عمل موضوعي:** مواصلة تصميم واختبارات Nostr ordering/replay والـseen semantics، مع Clock tests، ثم spectator event freshness/idempotence، بالتوازي مع إعادة CI الكامل على c187d95 عندما يتوفر Runner. أي إصلاح برمجي يعرض كـDiff أولاً ولا يكتب أو يلتزم أو يدفع إلى GitHub دون الموافقة الصريحة.

**ملاحظة التسليم:** هذه الوثيقة ملف محلي مرجعي أُنشئ لهذه الجلسة. لم يتم تعديل `AUDIT/HANDOFF_LATEST.md` أو أي ملف في GitHub، ولم ينشأ commit جديد، ولم يتغير PR أو `main`.

---

## ملحق A — معلومات تثبيت OCGCore التاريخية

وفق تقارير handoff السابقة:

- المشروع يثبت `ocgcore-wasm@0.1.6`.
- upstream package release commit: `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- `ygopro-core` pinned submodule commit: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- ProjectIgnis/CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- Project database revision التي وردت في إعدادات التحضير السابقة: `172462...` (الـSHA الكامل يجب استعادته من `scripts/prepare-ocgcore.mjs` عند إعادة المراجعة؛ لا أستكمله بالتخمين).
- ProjectIgnis Locale revision التي وردت سابقاً: `54a6...` (الـSHA الكامل يحتاج إعادة قراءة مصدر script؛ لا أستكمله بالتخمين).

روابط المصادر المثبتة:
- [ocgcore-wasm release commit](https://github.com/n1xx1/ocgcore-wasm/commit/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1)
- [pinned ygopro-core source](https://github.com/edo9300/ygopro-core/tree/baa3881d0bae48e9994f915f5c931be53c1ba8ef)
- [Panther Warrior pinned script](https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c42035044.lua)

---

## ملحق B — ملخص مستقل لأرقام Fuzz وCPU لاستخدامها دون مبالغة

أرقام Fuzz تكررت في snapshots تاريخية:

- 100/100 duel completed.
- 70,486 prompts and 70,486 responses.
- zero unanswered/rejected responses في التشغيل المرجعي.
- 70,586 field/chain snapshot checks.
- 6,991 Core/Projection active chain links في snapshot ما.
- 7,111 UID MOVE checks.
- 2,856,506 projected-card checks.
- zero field/UID mismatch في successful CI references.
- 9 terminal chain sessions lacked CHAIN_END only after WIN in earlier traces; this did not indicate open nonterminal chain state. Overlay cleanup at WIN was fixed and tested.

هذه الأرقام تصف CI/Fuzz snapshots تاريخية. **ليست أرقام Fuzz لHEAD الحالي** لأن CI #819 أُلغي في خطوة Fuzz.

CPU benchmark التاريخي:

- 100 paired matches.
- Hard: 81 wins, 19 losses.
- Normal: 19 wins, 81 losses.
- zero draws/rejected choices في هذه العينة.
- تقريباً same one-ply heuristic with Normal noise ±120.

هذه عينة واحدة لDecks/Seeds/إعداد معين، ولا تثبت قوة استراتيجية عامة أو تفوقاً على WindBot.

---

## ملحق C — ملخص أحداث phase100 وRunner blockers

تقرير `docs/AUDIT_PHASE100_AR.md` يسجل محاولات CI متكررة انتهت قبل تنفيذ أي خطوة:

- #726 و#736 و#739 و#748 من فئة runner allocation/provisioning: `runner_id=0`, `runner_name` فارغ أو `steps=[]`, وBlobNotFound للسجلات.
- هذه الحالات ليست code test failure ولا quality-gate pass.
- ظهرت تغييرات test/browser fixture على مدى عدة commits: ICE instrumentation لكل Chromium context، fresh-room creation/cleanup، seed capture ومقارنة seeds بين الغرف، 30s connection warning و20s handshake boundary tests، واختبار rematch ACK timeout مستقلاً.
- CI #765 كان Runner-blocked وفق handoff، وليس نجاحاً.
- CI #819 الحالي بدأ فعلياً على HEAD الأحدث وشغّل unit/self-check/integration PASS، لكنه أُلغي عند Fuzz، وبالتالي لم يغلق Phase100 أو الـfull gate.

---

## ملحق D — تعريف «ما تم» مقابل «ما بقي»

لا تعني علامة «تم» أن كل حالة عامة مغطاة؛ المقصود أن السيناريو المحدد في الاختبار قد نفّذ بنجاح على commit/CI الموثق.

**تم على سيناريوهات محددة:**
- OCGCore/WASM real duel integration.
- العديد من prompt/response families وcard script paths.
- projection/UID/chain ordering ومجموعة من message types.
- spectator history/gap/dedupe/bytes/slow-viewer isolation.
- local Worker/WebRTC/PrivateRoom/Lockstep transport، ثم local OCGCore WASM duel بين peers.
- CPU heuristics لبعض البطاقات والموارد والـRetry context fixes في source.
- Card manifest/token/alias/language/image loader audits.
- browser Phaser E2E لـDeck-top والصور في desktop Chromium.

**باقٍ لإغلاق المنتج:**
- تشغيل full CI على c187d95.
- Nostr event ordering/invite replay/liveness fixes + tests.
- Clock invalid/missing Date retry + late sync reannounce.
- event replay/idempotence لبعض spectator event types.
- Phase100 full verification + inspect ICE artifact.
- complete matrix UI decisions.
- full engine/rules/card coverage and strategy benchmark.
- public TURN/NAT, public Nostr, live Discord, remote Cloudflare D1/Preview/production.
- physical Android APK/performance/heat/low-memory measurements.
- genuine offline cold start and full legal local assets.
- archive recovery of missing phases 0–48 and historic conversation points 0–904.
- a true patch-by-patch review of all 905 commits if that is required as a separate acceptance criterion.


---

# ملحق E — إعادة تدقيق فهرس المراحل 0–100 والتحقق من وجود مراحل/نقاط بعد 950

**تاريخ إعادة المطابقة:** 6 ديسمبر 2026  
**مرجع الشجرة:** `c187d95f9bf4502068afa9c9eb8917849baa128b` على `audit/engine-quality-roadmap-20261123`.

## E.1 نتيجة فحص شجرة المستودع بالأسماء الفعلية

تم فحص قائمتَي `docs/` وجذر المستودع عبر GitHub Contents API، ثم مطابقة ذلك مع جدول المراحل داخل `docs/COMPLETE_PROJECT_AUDIT_AR.md` ومع `docs/PHASE_LEDGER_0_100_2026-11-28.md`.

التوزيع الذي ظهر في الشجرة:

- في جذر المستودع توجد تقارير مستقلة بأسماء `AUDIT_PHASE19.md`، و`AUDIT_PHASE21.md` إلى `AUDIT_PHASE23.md`، و`AUDIT_PHASE25.md` إلى `AUDIT_PHASE28.md`، و`AUDIT_PHASE30.md` إلى `AUDIT_PHASE37.md`، و`AUDIT_PHASE39.md` إلى `AUDIT_PHASE48.md`.
- في `docs/` توجد تقارير مستقلة متصلة من `AUDIT_PHASE49_AR.md` إلى `AUDIT_PHASE100_AR.md`، وعددها 52 تقريراً.
- المجموع الذي ظهر كملفات تقرير مرحلة مستقلة بالاسم الدقيق داخل الشجرة الحالية: **78 تقريراً** من أصل 101 رقم مرحلة (0–100).
- توجد أيضاً `REPAIR_NOTES_PHASE12.md` و`REPAIR_NOTES_PHASE13.md`، لكنهما ملاحظات إصلاح وليستا تقريرَي `AUDIT_PHASE12` و`AUDIT_PHASE13` كاملين.
- لم يظهر في جذر المستودع أو `docs/` ملف تقرير مستقل للمرحلة 101 أو أي مرحلة أكبر منها.

**هذا فهرس أسماء الملفات في HEAD المحدد، وليس حكماً بأن كل تقرير من التقارير الـ78 أُعيدت قراءته سطراً بسطر أو أن كل اختباره ما زال ناجحاً.**

## E.2 الفجوات الحقيقية في سلسلة 0–100

وفق مطابقة أسماء الملفات مع الجدول التاريخي، الأرقام التي لا يوجد لها تقرير مرحلة مستقل مطابق هي:

`0–18`, `20`, `24`, `29`, `38`.

أي **23 رقماً بلا تقرير مرحلة مستقل**. التفصيل:

| النطاق | الموجود | التصنيف الصحيح |
|---|---|---|
| 0–11 | لا تقرير مرحلة مستقل؛ توجد إشارات متناثرة في تقارير لاحقة/أرشيفات | GAP / HISTORICAL ONLY |
| 12 | `REPAIR_NOTES_PHASE12.md` فقط | PARTIAL — ملاحظات إصلاح، لا تقرير مرحلة كامل |
| 13 | `REPAIR_NOTES_PHASE13.md` فقط | PARTIAL — ملاحظات إصلاح، لا تقرير مرحلة كامل |
| 14–18 | لا تقرير مرحلة مستقل؛ Phase21 وملفات الاستعادة تصف بعض الأعمال على نحو تاريخي | GAP / HISTORICAL ONLY |
| 19 | `AUDIT_PHASE19.md` | REPORT EXISTS / REQUIRES REVALIDATION |
| 20 | لا تقرير مستقل؛ وصفه مستعاد من Phase21/التقرير الشامل | HISTORICAL CLAIM, NOT AN INDEPENDENT PHASE REPORT |
| 21–23 | تقارير مستقلة موجودة | REPORT EXISTS / REQUIRES REVALIDATION |
| 24 | لا تقرير مستقل؛ يظهر كقاعدة مقارنة للمرحلة 25 | GAP |
| 25–28 | تقارير مستقلة موجودة | REPORT EXISTS / REQUIRES REVALIDATION |
| 29 | لا تقرير مستقل؛ Phase30 يذكر أرشيف المرحلة 29 كقاعدة | GAP |
| 30–37 | تقارير مستقلة موجودة | REPORT EXISTS / REQUIRES REVALIDATION |
| 38 | لا تقرير مستقل | GAP |
| 39–48 | تقارير مستقلة موجودة | REPORT EXISTS / REQUIRES REVALIDATION |
| 49–100 | تقارير مستقلة متصلة موجودة في `docs/` | REPORT EXISTS / REQUIRES REVALIDATION |

لا يجوز ملء المراحل الناقصة بأرقام جديدة أو اعتبارها منجزة لمجرد أن المرحلة التالية تشير إلى أرشيف سابق. المطلوب لإغلاق كل فجوة هو العثور على ملف/أرشيف أصلي، وتحديد مصدره وتاريخه، وربطه بتغيير أو اختبار أو قرار موثق. إذا لم يوجد الدليل، تبقى الفجوة معلنة.

## E.3 ما الذي يثبته التقرير الشامل للمراحل المبكرة؟

`docs/COMPLETE_PROJECT_AUDIT_AR.md` يحتوي قسماً صريحاً بعنوان «مراجعة المراحل 0–48» ويقدم جدولاً تاريخياً لكل رقم. وهو يذكر، على سبيل المثال:

- 0: لا تقرير Phase 0 أو CI 0 في المستودع.
- 1: إشارة ضمن أرشيفات سابقة في Phase21، دون تقرير مستقل هنا.
- 2–11: لا تقرير مستقل قابل للمطابقة.
- 12–13: ملاحظات إصلاح، لا Git history أصلية.
- 14: إشارة أرشيفية دون تقرير مستقل.
- 15: تحسينات Deck editor/pointer، مع قيد عدم إثبات لمس جميع الهواتف.
- 16: صعوبة CPU لم تصل إلى سياسة OCGCore الحية في ذلك الوقت؛ عالجت Phase25 ربطها مصدرياً لاحقاً.
- 17: غير متحقق بسبب عدم كفاية التقرير/الوصف لإسناد نتيجة اختبار.
- 18: تدقيق أرشيفي دون ادعاء تغييرات مصدرية.
- 19–48: ملخصات لنطاقات إصلاح واختبارات وحدودها، مع توضيح أن كثيراً منها لم يثبت OCGCore/WASM أو Android أو الخدمات الحية.

هذا يجعلنا قادرين على تقديم **إعادة بناء تاريخية معلّمة** للمراحل 0–48، لكنه لا يحوّل المراحل المفقودة إلى تقارير أصلية ولا يثبت كل commit/اختبار في تلك الفترة.

## E.4 نتيجة السؤال: هل توجد مراحل أو نقاط تدقيق #950 أو أعلى؟

يجب فصل أربعة أرقام مختلفة:

1. **رقم المرحلة:** آخر تقرير مرحلة مستقل ظاهر في الشجرة هو Phase100. لا يوجد ملف Phase101 أو Phase950 أو مرحلة أعلى من 100 في جذر المستودع أو `docs/` وفق فحص القائمتين على HEAD المذكور.
2. **رقم نقطة التدقيق في المحادثة:** سجل المتابعة المتاح هنا يصل إلى #913؛ النقاط #906–#913 هي متابعة تدقيق Nostr/Presence/Invite/Spectator/Clock. لا يوجد في سجل المحادثة المتاح ما يثبت الوصول إلى #950.
3. **عدد commits:** المقارنة مع `main` أظهرت 905 commits ahead و2 behind. هذا عداد Git ancestry، وليس مراحل ولا نقاط تدقيق.
4. **أرقام CI/Workflow:** مثل #819 أو أرقام التشغيلات؛ هذه عدادات تشغيل منفصلة ولا تساوي مراحل المشروع أو نقاط التدقيق.

**الحكم:** لا يوجد دليل في المستودع الحالي أو سجل المحادثة المتاح على وجود مرحلة #950 أو نقطة تدقيق #950. لا أستطيع أن أقول إن الرقم 950 تم بلوغه أو تخطيه. كما أن البحث النصي عن `950` و`AUDIT_PHASE950` في فهرس GitHub المتاح لم يُرجع نتائج؛ هذا يدعم الحكم لكنه ليس برهاناً على عدم وجود إشارة في كل ملف أرشيفي غير مفهرس.

## E.5 تصحيح مهم لحدود عبارة «دققنا من #0 إلى #905»

لا يصح وصف جميع نقاط المحادثة #0–#905 بأنها أُعيدت مراجعتها واحدةً واحدة في هذه الجلسة. ما أمكن إثباته هو:

- لدينا تقارير تاريخية للمراحل، مع الفجوات أعلاه.
- لدينا 906 سجلات commit مسترجعة من GitHub عند سرد الفرع، منها commit الجذر و905 commits بعده؛ لكن ذلك لا يساوي مراجعة كل patch.
- لدينا سرد CI تاريخي يصل في التقرير الشامل إلى #464، وسجلات لاحقة تصل إلى #819 بحسب تقارير/استعلامات أخرى.
- لدينا سياق محادثة يثبت أن نقطة التدقيق كانت #905 قبل المتابعة، ثم #906–#913 في سلسلة المتابعة الأخيرة.
- لا تتوفر في هذه الجلسة النصوص الكاملة لكل نقطة حوار #0–#904، ولا دليل على مطابقة كل نقطة مع commit منفرد.

لذلك يجب أن يسمى العمل بدقة: **تجميع وفحص الأدلة المتاحة للمراحل 0–100، وسجل Git من الجذر إلى HEAD، وسجل نقاط المحادثة المتاح حتى #913، مع فجوات معلنة**. ولا يسمى «إعادة تدقيق كاملة لكل نقطة #0–#905» حتى تستعاد النصوص/الأرشيفات/patches اللازمة.

---

# ملحق F — متابعة نقاط التدقيق بعد #905 حتى #913

هذه نقاط متابعة تحليلية في المحادثة، وليست أرقام Phase أو Git commit أو CI.

| النقطة | الموضوع | ما تم التوصل إليه | الحالة |
|---:|---|---|---|
| #906 | Nostr presence/invite lifecycle | ظهر غياب ترتيب أحداث ثابت لكل peer؛ قد تعيد Presence أقدم اللاعب بعد Leave، وقد يحذف Leave أقدم حضوراً أحدث؛ invite لا يملك سجل استهلاك event ID مستقل. | STATIC_ONLY / DEFECT CANDIDATES |
| #907 | تصميم معالجة الترتيب وإعادة التشغيل | اقتراح فصل ordering لـPresence/Leave عن chat/decline، ومنع replay للدعوة عبر event ID/nonce مع cache bounded TTL/LRU. | DESIGN ONLY |
| #908 | مصفوفة اختبارات Nostr | حُددت حالات Presence→Leave→older presence، duplicate event، newer presence بعد leave، old leave بعد newer presence، same-second، invite replay بعد 10s، invite جديد، capacity. | TEST PLAN / NOT RUN |
| #909 | إعادة تثبيت المصدر والحالة | إعادة فحص مصدر Lobby ومقارنة الفرع مع main: 905 ahead و2 behind. لا يوجد إصلاح مصدر جديد في هذه النقطة. | STATIC_ONLY |
| #910 | تسلسل الأحداث | `created_at` بدقة ثانية لا يكفي وحده لتمييز ترتيب الأحداث؛ اقتراح session sequence/generation مع توافق legacy. | DESIGN ONLY |
| #911 | توحيد التوثيق | اكتشاف تقادم handoff/inventory/state/next steps؛ ضرورة مرجع واحد يميز التاريخي عن الحي. | DOC GAP |
| #912 | Lobby liveness وSpectator replay | تحديث `seen` قبل dispatch يسمح لرسالة موقعة من نوع مجهول بتجديد liveness؛ Spectator لا يملك dedupe عاماً ظاهراً لكل event IDs في بعض الأنواع، مع وجود sequence/fingerprint decisions وتغطية host/challenge موجودة. | STATIC_ONLY; لا exploit مثبت للـrelay |
| #913 | Clock synchronization | `syncClock()` قد يحتفظ بنتيجة ناجحة رغم غياب/فساد Date، كما أن sync متأخر بعد fallback لا يعيد announce فوراً؛ يلزم فحص retry/reannounce. | STATIC_ONLY |

### الحالة العملية لهذه النقاط

- لا يوجد إصلاح لهذه النقاط تم تطبيقه على المستودع في هذه الجولة.
- لا توجد اختبارات جديدة لهذه النقاط شُغلت في هذه الجولة.
- وجود اختبارات قديمة لرفض forged signature أو wrong host/challenge أو duplicate/conflicting spectator decisions يجب الحفاظ عليه؛ لا نعيد كتابتها أو نضعفها.
- Worker Relay لا يتحقق من توقيعات Nostr في حد ذاته؛ التصميم الحالي يمرر الأحداث ويترك التحقق للعميل. لا نصنف ذلك كخلل دون دليل يثبت أن حد الثقة المقصود مختلف.
- لا نعامل `seen` من نوع unknown event أو malformed payload على أنه حضور صالح.
- لا نستخدم timestamp وحده كحل ترتيب إذا كان تساوي الثواني ممكناً.

### الخطوة التالية من #914

1. إعادة فتح `lobby.ts` و`lobbyPresence.ts` وتحديد صيغة payload الحالية لكل Presence/Leave/Invite، ومصدر هوية الجلسة، وهل يوجد sequence جزئي في أي مسار آخر.
2. فحص كل ناشري Presence/Leave في التطبيق، لا مستقبلي Lobby فقط، لتحديد مدى إمكانية إدخال sequence/generation دون كسر العملاء القدامى.
3. تصميم replay ledger محدود الذاكرة بعمر واضح وميزانية حجم، مع قرار صريح عند امتلائه/انتهاء TTL.
4. تحديد أنواع Spectator التي تحتاج idempotence بحسب أثرها، وعدم تطبيق dedupe عشوائي قد يسقط رسائل مشروعة.
5. فتح اختبارات Clock الموجودة في كل مجلد الاختبارات قبل إنشاء ملف اختبار جديد، وتغطية invalid/missing Date، network retry، late sync، وreannounce.
6. بناء Diff واحد متكامل بعد إتمام قراءة جميع المسارات والاختبارات ذات الصلة، ثم عرضه للمستخدم. لا كتابة ولا commit ولا push قبل موافقة صريحة على Diff.

---

# ملحق G — تصحيح سجل الثقة وعبارات الاكتمال

- «78 تقرير مرحلة موجود» يعني وجود 78 ملفاً مستقلاً بأسماء Phase في شجرة HEAD، ولا يعني أن 78 مرحلة اجتازت كل اختبار أو أعيد تنفيذها الآن.
- «Phase100 موجود» لا يعني Phase100 مكتملة؛ CI #819 وصل إلى Fuzz ثم أُلغي، والبوابات التالية skipped.
- «CI #464 success» و«CI #584/#585 success» أدلة صحيحة لتلك commits والبوابات المذكورة، لكنها لا تثبت نجاح HEAD `c187d95` كاملاً.
- «Unit + Self-check + OCGCore integration PASS في #819» دليل جزئي على HEAD `c187d95` فقط؛ لا يجوز توسيعه إلى Fuzz/Build/Browser/Worker/Manifest/Matrix.
- «905 ahead» لا يعني 905 إصلاحات، ولا 905 مراحل، ولا مراجعة patch-by-patch.
- «لا يوجد #950 في الدليل الحالي» لا يعني أن جميع الأرشيفات القديمة قد فُتشت؛ أي أثر أرشيفي جديد يستلزم تحديث هذا الملحق مع المصدر.

**الحكم النهائي بعد إعادة المطابقة:** لا توجد مرحلة Phase950 أو نقطة تدقيق #950 مثبتة. آخر Phase موثقة بالملفات هي 100، وآخر نقطة محادثة محفوظة في هذا السياق هي #913. الفجوات المبكرة 0–18 و20 و24 و29 و38 حقيقية في فهرس تقارير المراحل المستقلة، ويجب أن تبقى ظاهرة إلى أن يظهر دليل أصلي جديد.

---

# ملحق H — مراجعة المصدر الحالية وخارطة التحويل إلى نسخة محلية / Android

**تاريخ المراجعة:** 2026-12-06  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**HEAD المطابق:** `c187d95f9bf4502068afa9c9eb8917849baa128b`  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**PR #2:** Open / Draft / Not merged. لم يُعدّل `main`.  
**نوع العمل في هذه الجولة:** قراءة GitHub للمصدر والشجرة وتقارير CI؛ لم تُعدّل ملفات المستودع ولم تُشغّل اختبارات محلية في هذه الجولة.

## H.1 تثبيت الحالة وقيود الإثبات

- أُعيد التحقق من مرجع الفرع وCI #819 مباشرة عبر GitHub API. تشغيل CI رقم `47150811993` على HEAD نفسه `c187d95` انتهى `cancelled`، وليس `success`.
- الخطوات PASS على هذا HEAD: Setup، Checkout، Node 24، تثبيت lockfile، تحضير Project Ignis OCGCore، Unit Tests، Self-check، OCGCore/Duel integration.
- خطوة seeded OCGCore prompt/response fuzz أُلغيت. CPU benchmark، Production build، Playwright/Chromium، Phaser Deck-top E2E، card-image browser regression، Worker Relay/WebRTC/PrivateRoom/Lockstep، Card Manifest وOCG Message Matrix كانت `skipped`. رفع artifact فقط نجح.
- الحكم: **CI #819 = CANCELLED / PARTIAL PASS**. لا يجوز وصفه بأنه بوابة كاملة ناجحة أو الاستدلال منه على Browser أو Offline أو Android.
- شجرة Git الحالية أعادت 636 مساراً/عنصراً تقريباً في استجابة recursive tree دون truncation. لم يظهر فيها مشروع Android أصلي أو Capacitor أو Gradle أو APK أو Service Worker. هذا جرد للشجرة عند HEAD المذكور، وليس حكماً على ملفات خارج Git أو فروع أخرى.
- لا يوجد في هذه الجولة تعديل مصدر أو commit أو push أو merge، ولا اختبار جديد يمكن وصفه PASS/FAIL.

## H.2 النقطة #914 — تدقيق دورة حياة Nostr Lobby والوقت

### H.2.1 وجود الأحداث وترتيبها

**STATIC_ONLY — مصدر مؤكد، اختبار جديد غير منفذ.**

في `src/multiplayer/lobby.ts`:
- رسائل الـLobby تستخدم Nostr kind `25050` والوسم `duelorigins-lobby-v1`.
- `HEARTBEAT_MS=60000`، `EXPIRE_MS=150000`، `MAX_AGE_S=120`، وحد peers هو `1000`.
- الحدث الموقع يحتوي `created_at` و`id` من Nostr، لكن payload التطبيق لا يحمل sequence متزايداً لكل peer أو session generation موحداً يربط Presence وLeave.
- استقبال Presence يضيف/يحدث النظير بعد rate limit. استقبال Leave يحذف النظير. لا توجد مقارنة ترتيب مشتركة بين Presence وLeave قبل تعديل roster.

النتيجة الممكنة من ترتيب الوصول، وليست حادثة شبكية أعيد إنتاجها بعد: Presence قديم يصل بعد Leave فيعيد النظير، أو Leave متأخر يصل بعد Presence أحدث فيحذف النظير الحالي. `created_at` بدقة ثانية وحده ليس عقد ترتيب كافياً، خصوصاً مع اختلاف ساعة الأجهزة.

**الإجراء المقترح قبل أي إصلاح:** رسم مخطط كل publisher وconsumer، وتحديد هوية جلسة المرسل وعقد التوافق مع الإصدارات القديمة. يجب ألا نضيف مقارنة timestamp سطحية أو نعتبر `event.id` ترتيباً زمنياً؛ المعرّف فريد وليس sequence.

### H.2.2 إعادة تشغيل الدعوة Invite replay

**STATIC_ONLY — مصدر مؤكد، اختبار replay جديد غير منفذ.**

المسار يفك تشفير الدعوة ويتحقق من رمز الغرفة، ثم يطبق مهلة `allow(peer + ':invite', 10000)`. هذا rate limit لكل نظير، وليس سجل استهلاك لمعرّف الحدث. الحدث نفسه يمكن نظرياً إعادة إرساله بعد انقضاء المهلة ما دام ما زال ضمن حدود صلاحية/عمر الرسالة.

**تصميم آمن مرشح:** سجل bounded TTL/LRU لمعرّفات Nostr event IDs التي عولجت بنجاح، مع عمر لا يتجاوز نافذة قبول الرسائل، وحد ذاكرة صريح، وإضافة الحدث بعد اجتياز التحقق من التوقيع والهوية وبنية الدعوة. يجب ألا يمنع دعوة جديدة صحيحة لمجرد أنها تشير إلى رمز الغرفة نفسه؛ مفتاح منع الإعادة هو event ID لا نص رمز الدعوة.

### H.2.3 رسائل غير معروفة وتجديد liveness

**STATIC_ONLY — مصدر مؤكد؛ لا exploit مثبت.**

في `receive()` توجد كتابة `seen` لنظير معروف قبل إتمام dispatch لنوع الرسالة. لذلك يمكن لحدث موقع من peer معروف لكنه ذو `type` غير مدعوم أن يمدد liveness قبل رفضه/تجاهله. لا يوجد هنا دليل على أن relay يستطيع تزوير توقيع peer؛ لا ينبغي خلط التحقق عند العميل مع وظيفة relay التي تمرر الأحداث ولا تتحقق من التوقيع بنفسها.

**الإصلاح المقترح:** لا تجدد `seen` عند مجرد معرفة المفتاح أو صحة غلاف Nostr. اجعل التجديد بعد قبول نوع معروف وpayload صالح وتحقق صلاحياته. اختبر المجهول، والحمولة المشوهة، والدردشة المقبولة، والحضور المقبول، والدعوة الصحيحة.

### H.2.4 مزامنة الساعة والـstartup race

**STATIC_ONLY — مصدر مؤكد؛ لا اختبار clock جديد منفذ.**

`src/multiplayer/clock.ts` يحتفظ بوعد `synced`. إذا نجح طلب `/relay` لكنه أعاد Header `Date` مفقوداً أو غير قابل للتحليل، يبقى `offset=0` ويظل الوعد المنتهي مخزناً؛ فلا تحاول الاستدعاءات التالية المزامنة مرة أخرى خلال عمر الوحدة. أما أخطاء fetch فتمسح الوعد وتسمح بالمحاولة لاحقاً.

في Lobby توجد مهلة fallback تقارب 3 ثوانٍ. إذا اكتملت المزامنة بعد انقضاء fallback وبدء الاشتراك/الإعلان الأول، فلا يظهر من المسار الذي تمت مراجعته إعلان فوري يعيد مواءمة الحضور؛ قد ينتظر heartbeat اللاحق.

**الإصلاح المقترح:** اعتبار غياب/فساد Date فشلاً قابلاً لإعادة المحاولة، وتصفير `synced` على الفشل الدلالي أيضاً. بعد sync متأخر ناجح يجب تحديث التوقيت وإعادة الإعلان/المواءمة بطريقة لا تكرر الاشتراكات ولا تخلق Presence مكرراً.

### H.2.5 الاختبارات المطلوبة للنقطة #914

كل ما يلي **NOT_RUN** في هذه الجولة:

1. Presence(seq=2) ثم Leave(seq=3) ثم Presence(seq=1) — يبقى النظير مغادراً.
2. Presence قديم من Session A يصل بعد Presence أحدث من Session B — لا يعيد جلسة A.
3. Presence جديد بعد Leave من الجلسة نفسها — يعاد فقط إذا كان seq أحدث وحسب عقد الحالة.
4. Leave قديم بعد Presence جديد — لا يحذف الحالة الأحدث.
5. نفس event ID مرتين، وبينهما أكثر من 10 ثوانٍ — تتم معالجة الدعوة مرة واحدة.
6. event ID مختلف لدعوة صحيحة جديدة للغرفة نفسها — لا يُرفض لمجرد تشابه المحتوى.
7. تجاوز سعة replay ledger — لا يتجاوز الحد، وتبقى مدة الحماية المحددة واضحة.
8. رسالة مجهولة/غير صالحة من peer معروف — لا تحدث seen ولا تمدد عمره.
9. رسالة معروفة صحيحة — تحدث seen وفق السياسة.
10. Clock: Date صالح، Date مفقود، Date مشوه، fetch failure ثم retry، ونجاح متأخر بعد fallback 3s مع إعادة Presence واحدة.

**بوابة الإغلاق:** unit tests على الحالات أعلاه، ثم integration test على transport الحقيقي المحلي (Nostr/Worker) مع أحداث موقعة، ثم كامل Unit/Self-check/OCGCore/Integration/Build/Worker gates. لا تضعيف لاختبارات التوقيع والهوية والـSpectator الحالية.

## H.3 جرد ما هو محلي وما يعتمد على الإنترنت

| المورد/الخدمة | الحالة عند HEAD `c187d95` | أثر الانقطاع | مسار التحويل الآمن |
|---|---|---|---|
| محرك OCGCore WASM | يستورد `ocgcore-wasm` من dependency ويُضمّن URL عبر Vite | يعتمد في النشر على وجود WASM ضمن ملفات الحزمة؛ ليس محركاً يُنزّل من مصدر خارجي وقت كل استدعاء | تضمين WASM محلياً في الحزمة/التثبيت والتحقق من SHA/الإصدار؛ لا تبديل Core منفرداً عن CDB/Lua |
| بيانات المبارزة `duel.json.gz` (CDB/Lua) | `src/ocgcore/runtime.ts` يجلبها من نفس أصل الموقع عبر `fetch`; التحضير يتم وقت build من Project Ignis pinned sources | أول تشغيل خارج cache يحتاج توفر الملف؛ فشل التنزيل يعطي DownloadError | تعبئة نسخة مصغرة محلياً مع WASM وmanifest وSHA-256؛ اختبار تشغيل بارد في airplane mode |
| صور وجوه البطاقات العادية | خارجية افتراضياً: `wsrv.nl` proxy إلى `images.ygoprodeck.com`; ملف البطاقة يُطلب عند ظهوره بمهلة 8s | الصورة قد لا تظهر وتبقى البطاقة الخلفية | جرد passcode/artwork/alternate art، تدقيق الحقوق، ثم حزم محلية مضغوطة/اختيارية ذات version/hash؛ لا نسخ شامل قبل حسم الأذونات |
| صور Anime crop | مشتقة من نفس `CARD_BASE` إلى `/cards_cropped/` | تعتمد على الخدمة الخارجية مثل صور الوجوه | حزم crops محلية اختيارية أو إعادة تصميم العرض دون crop خارجي، بعد الحقوق |
| صور الآلهة المصرية/الإطارات/السمات/الأيقونات/ظهر البطاقة | ملفات محلية في `assets/` | تعمل دون شبكة إذا كانت داخل الحزمة | الإبقاء عليها وتوثيق المصدر/الترخيص/الأحجام |
| صور شخصيات CPU | مجلدات محلية `assets/portraits` و`assets/portraits/hd`؛ `src/ui/portraits.ts` يحدد المسارات | صور الشخصيات المحلية قابلة للعمل دون شبكة | فهرس للشخصيات/الصور/الأبعاد/الحقوق، وربط كل شخصية بDeck وAce |
| صور لاعب Online | قد تكون من `ygopro.online` أو Discord CDN | لا تظهر عند انقطاع الشبكة | Offline profile افتراضي محلي؛ اختيار صورة من حزمة الشخصيات أو avatar محلي؛ إبقاء Discord avatar اختيارياً Online |
| أعلام المستخدمين | `flagsapi.com` / `flagcdn.com` في مسار profile، مع مجلد `assets/flags` للغات | علم بلد اللاعب قد يغيب | ربط أكواد الدول بملفات محلية؛ lookup البلد optional فقط |
| تحديد الدولة | `https://api.country.is/` ويُخزّن الناتج محلياً | يتعذر lookup لأول مرة، لكن لا يمنع مبارزة محلية | تعطيله في Offline؛ لا تجعله شرط إقلاع |
| خطوط Tektur/Cairo | `index.html` يحمل Google Fonts؛ `src/ui/theme.ts` ينتظر Tektur وCairo للعربية | قد يتراجع الخط/التهيئة عند انقطاع الشبكة | استضافة ملفات الخطوط محلياً بعد التحقق من الترخيص ووزن الملفات وتحديد fallback |
| الخطوط المحلية | `assets/fonts/matrix-book.ttf`, `stone-serif-sc-bold.ttf` | محلية | إبقاؤها مع توثيق الترخيص والاستخدام |
| أصوات المبارزة | `assets/sfx`، معظمها WAV وملف MP3 واحد | محلية إذا ضُمّنت بالحزمة | تقليل أحجام WAV/ترميز ملائم دون فقد جودة غير مقبول، مع اختبار SFX فعلي |
| موسيقى الخلفية | `src/app/music.ts` يحمل YouTube IFrame API ويستخدم Video IDs | غير متاحة دون إنترنت؛ ليست ضرورية للمبارزة | إيقافها افتراضياً في Offline، أو استخدام موسيقى أصلية/مرخصة محلياً؛ لا نسخ مسارات YouTube إلى APK دون حقوق |
| Analytics | GTM script في `index.html` | لا يلزم للمبارزة؛ قد يفشل طلبه | خيار privacy/offline لإيقاف GTM تماماً |
| Sentry | `src/monitoring.ts` يرسل أخطاء الإنتاج إلى Sentry | لا ينبغي أن يمنع اللعب إذا فشل | وضع Local Privacy/Offline يوقف الإرسال؛ إبقاء سجل محلي قابل للتصدير بموافقة المستخدم |
| Lobby/Nostr | `GAME_RELAY` على `duelorigins.online` مع عدة public relays | اللعب الجماعي/اللوبي لا يعمل دون الإنترنت | إبقاء Online منفصلاً؛ Offline لا يستدعي relays |
| P2P/WebRTC/Trystero/ICE | `src/multiplayer/client.ts` يستخدم Trystero وrelays؛ ICE relay server optional | اللعب الجماعي قد يفشل مع انقطاع/حجب الشبكة | لا حاجة لاستبداله في وضع Solo Offline؛ اختبره مستقلاً |
| حسابات Discord/إحصاءات/Worker/D1 | `/api/me`, `/api/team`, Discord OAuth/API/Webhook وغيرها | تسجيل الدخول والإحصاءات غير متاحة | هوية محلية مستقلة للمبارزات الفردية؛ Online account optional |
| ترجمة الواجهة | `src/i18n/locales/*.ts` | محلية | إبقاء القواميس داخل الحزمة وتدقيق اكتمالها |
| ترجمة أسماء ونصوص البطاقات | `assets/i18n/cards/*.json` وتُحمّل من نفس الأصل | محلية عند تضمين JSON؛ أول طلب يحتاج cache/حزمة | تضمين ملفات اللغة في Offline pack وتحميلها من التخزين المحلي |
| Decks والإعدادات | localStorage في `src/data/decks.ts` وغيرها | محفوظات محلية على المتصفح/الأصل | ترحيل وتصدير/استيراد واضح، ثم ضمان persist في WebView وعدم فقد البيانات عند تحديث APK |

### H.3.1 سياسة YGOPRODeck والصور

تمت مراجعة الدليل الرسمي الحالي لـYGOPRODeck بتاريخ 2026-12-06. ينص على عدم الاستمرار في hotlink الصور، بل تنزيلها وإعادة استضافتها، مع توجيه واضح إلى تنزيل الصور وتخزين البيانات محلياً. ويذكر أن صور البطاقات بالإنجليزية، وأن روابط الصور الرئيسية والصغيرة وcropped متاحة بمعرّف البطاقة. هذا يدعم قرار إيقاف الاعتماد طويل الأجل على hotlink، لكنه **لا يمنح تلقائياً إذن إعادة توزيع حقوق الصور أو النصوص**. يجب حسم الترخيص/الإذن ومصدر كل عائلة قبل تعبئتها في APK. <https://ygoprodeck.com/api-guide/> <https://app.ygoprodeck.com/api-guide/>

خدمة `wsrv.nl` تصف نفسها بأنها خدمة best-effort مجانية بحدود/تخزين مؤقت، وتقول إن الصور المعالجة تحتفظ مؤقتاً. لذلك لا تصلح وحدها كأساس لتوافر Offline أو ضمان إصدار دائم. <https://wsrv.nl/faq/>

## H.4 الصور والموارد التي لدينا بالفعل

- توجد ملفات محلية لصور شخصيات كثيرة، منها نسخ `hd`، وكذلك صور الواجهة والأيقونات والأعلام وخطوط وصوتيات.
- توجد صور محلية للآلهة المصرية وبعض أنماط البطاقة والإطارات والسمات، لكن تقرير `AUDIT/CARD_ASSET_ARABIC_GAPS_2026-11-27.md` المبني على Artifact CI #601 سجل 775 مرجع صورة مصدر، 3 مطابقات محلية، و0 مرجع runtime محلي صريح في ذلك الفحص. هذا تقرير تاريخي مرتبط بـArtifact/commitه، وليس Manifest أعيد توليده الآن.
- `src/ui/cardLoader.ts` يطلب صورة البطاقة عند الحاجة، concurrency حسب الذاكرة 2/3/6، timeout 8s، ويستخدم `PinnedLruTextureCache`. `src/ui/cardTextureCache.ts` يحدد ميزانيات تقديرية 12 MiB للفئة المنخفضة، 32 MiB للمتوسطة، 64 MiB للأعلى. الصور المثبتة لأنها مرئية لا تُحذف حتى لو تجاوز الإجمالي الميزانية؛ لذلك هي حدود eviction للصور غير المثبتة وليست سقفاً مضموناً لكل ذاكرة الرسوم.
- لا نعلن أن 12 MiB أو إعدادات الهاتف كافية قبل قياس PSS/RSS/ذاكرة GPU على أجهزة فعلية.
- تقرير Android الحالي في `docs/ANDROID_PERFORMANCE_PLAN_AR.md` يصف بروتوكول قياس وخطة، ويصرح بأنه ليس نتائج قياس فعلية.

## H.5 الترجمة العربية وتغطية اللغات

- مفاتيح واجهة اللعبة تمر باختبار `tests/i18n.test.ts` الذي يقارن كل locale بكل مفاتيح `scripts/i18n-keys.ts`، ويفحص placeholders وعدم وجود مفاتيح قديمة أو فارغة.
- ملفات الواجهة تدعم en, pt-BR, es, fr, de, it, ru, ar, id.
- ملفات نصوص البطاقات المحملة runtime موجودة في `assets/i18n/cards` لـar, de, es, fr, it, pt. هذا لا يعني أن ملفات البطاقات الروسية والإندونيسية مترجمة؛ التعليقات في `src/i18n/cards.ts` تقول إنهما يعرضان البطاقات بالإنجليزية.
- العربية: بيانات Arab Duelists تقدم أسماء ونصوص البطاقات؛ `src/i18n/cards.ts` يوثق أن العربية لا تترجم حالياً effect-choice labels/system prompts بنفس مستوى اللغات الأخرى. `translatedDescription` يرجع undefined لبعض رسائل المحرك بالعربية، ثم تستخدم الواجهة fallback إنجليزي. هذا نقص مؤكد في اكتمال تجربة المبارزة العربية، مع ضرورة احترام المصطلحات الرسمية/المعتمدة وعدم اختراع نصوص مؤثرات.
- `tests/i18n.test.ts` يثبت أن العربية تغذي اسم Dark Magician والنص، ويثبت أن وصف محرك محدداً لا يملك ترجمة عربية (يبقى undefined). كما يثبت أن الاستثناء المحدد لنصوص البطاقة هو Fireball Token بالرمز `98596597` في مجموعة اللغات المذكورة آنفاً؛ لا تضاف ترجمات تخمينية.
- طبقة RTL مخصصة في `src/ui/theme.ts` وتعدل رسم Phaser text وletter spacing والاتجاه؛ هذا إثبات وجود دعم برمجي، وليس إثباتاً بصرياً لكل شاشة أو خط/تشكيل/ترقيم على الهاتف الحقيقي.

**المتبقي:** جرد كل مفاتيح prompts/system strings وeffect descriptions حسب OCGCore IDs؛ ترجمتها ومراجعتها من مترجم/مرجع موثوق؛ اختبار قص/تشكيل/أرقام/مزج عربي-إنجليزي، أسماء البطاقات الطويلة، RTL في محرر المجموعة والـmodal وسجل المبارزة، على أحجام هاتف فعلية.

## H.6 البطاقات ومجموعات الشخصيات ومحرر المجموعة

- `src/data/decks.ts` يبني `OPPONENTS` و`STARTERS` من `src/data/premadeDecks.ts`؛ فُحصت وصفات الملف وعددها **41 recipe ID** على HEAD الحالي. بعضها يمثل نسخاً/حقباً للشخصية نفسها (مثال `jaden` و`jaden-neos`)، لذا لا تُساوى الوصفات آلياً بعدد شخصيات فريدة.
- توجد مجموعة صور شخصيات محلية واسعة، وملف `src/ui/portraits.ts` يحدد IDs ومسارات `hd`/العادية. يلزم إنشاء مصفوفة join بين portrait ID وOpponent recipe وAce card وDeck legality وCard art وsource provenance.
- محرر المجموعة فيه البحث/الفرز/الفلاتر والصفحات، دعم Main/Extra، حفظ محلي، deck validation، واستيراد/تصدير .ydk ورموز وروابط المشاركة. هذا مثبت في المصدر وليس اختبار استخدام فعلي على هاتف.
- البطاقات والـtokens مفصولة: tokens قابلة للعرض/الإنشاء عبر تأثيرات البطاقات لكنها ليست Deck cards. لا ينبغي ضم كل Token إلى محرر المجموعة لمجرد وجوده في catalog.
- قائمة الفلاتر الحالية في `src/app/screens/deck.ts` هي Any/Normal/Effect/Ritual/Fusion؛ وهذا يتسق مع نطاق 2004/GOAT الحالي، وليس تأكيداً لدعم Synchro/Xyz/Pendulum/Link.
- صفحة About تصرح بأن اللعبة تستهدف Yu-Gi-Oh! القديم وقواعد 2004 ولا تدعم Synchro/Xyz/Pendulum/Link. لذلك مطلب «كل بطاقات المدرسة القديمة» يحتاج أولاً تعريف مجموعة البطاقات: مثلاً كل بطاقات TCG/OCG الصادرة حتى تاريخ/حقبة مختارة، وهل تشمل Anime/Video Game exclusives وPre-Errata وGOAT pool. لا يمكن إعلان اكتمال «كل المدرسة القديمة» دون تعريف زمني/مصدر ثم passcode manifest وCDB/Lua/text/art لكل بطاقة.
- سجل البطاقات القديم يحدد 3208 unique IDs و3155 runtime cards و37 runtime tokens و16 source-only. كما يذكر 16 name-only CDB/Lua candidates غير مؤكدة و9 حالات CDB missing/unavailable (ثمانٍ محجوبة عبر NO_DUEL_DATA وواحدة source-only). هذه أرقام Artifact تاريخية وليست إعادة جرد على HEAD الحالي.

## H.7 حالة ذكاء CPU قبل تطوير الاستراتيجية

- المسار الفعلي لمبارزات OCGCore يمر عبر `src/ocgcore/duel.ts` و`src/ocgcore/choices.ts` و`src/ocgcore/cpuPolicy.ts`. `src/engine/ai.ts` يحتوي AI للمحاكي TypeScript الأقدم؛ لا ينبغي بناء خطة تحسين AI الحي على ذلك الملف وحده.
- سياسة `cpuPolicy.ts` حالياً heuristic/scoring، مع noise للمستويات: Easy ±700، Normal ±120، Hard بلا noise في مسار `cpuScore`. هذا يجعل اختلاف الصعوبة في هذا المسار اختلافاً في ضوضاء التقييم، وليس ثلاث درجات تخطيط عميق منفصلة.
- `choices.ts` يبني خيارات وفق الرسائل القانونية التي يعطيها OCGCore، ويطبق validators لاختيارات المجموعات والترتيب والمناطق والعدادات والإعلانات وغيرها. يجب إبقاء legality والردود الصالحة شرطاً غير قابل للتفاوض؛ لا تجعل الذكاء يرسل اختياراً خارج قائمة Core.
- توجد heuristics متخصصة لبعض الحالات مثل Fusion/Power Bond/Overdragon وTime Wizard وحفظ Life Points وتهديدات السلسلة. وجود دوال متخصصة لا يساوي سياسة archetype كاملة أو تخطيط combo عميق.
- توجد 41 وصفة CPU/شخصية حالياً كما ورد أعلاه؛ لم يُجر في هذه الجولة benchmark جديد أو مباراة فعلية.

**شروط بدء استراتيجية AI المتقدمة:**
1. كل OCGCore Prompt الذي يمكن أن يظهر في نطاق البطاقة/القواعد المعتمد له رد CPU صالح أو fallback آمن، ولا توجد ردود مرفوضة/معلقة في regression corpus.
2. تثبيت manifest البطاقات وCDB/Lua والـformat والـrulings، مع معالجة missing/unverified بوضوح.
3. إنشاء replayable seeded scenario corpus لمبارزات حقيقية WASM تشمل كل prompt categories الحرجة والـchain/material/target/tribute/selection/announce.
4. تأسيس baseline متكرر حسب deck matchup وseed وعدد مباريات كافٍ؛ لا نستخدم benchmark واحداً صغيراً كبرهان مستوى القوة.
5. بعد ذلك: evaluator موحد، قيم الموارد والـtempo والـLP والتهديد والـgraveyard والـonce-per-turn، ثم استراتيجيات deck/archetype، ثم lookahead/beam search محدود بزمن وذاكرة الهاتف.
6. اختبار عدم تسريب معلومات يد الخصم/Deck المخفي، وعدم استخدام محتوى لا يحق للـCPU معرفته.
7. أي نموذج صغير أو جدول تعلم يجب أن يعمل محلياً؛ لا يكون الاتصال بالخادم شرطاً لقرار CPU. التدريب الثقيل يكون خارج الهاتف، والاستدلال على الهاتف محدوداً ومقاساً.

**مهم:** إصلاح Nostr Lobby وميزة الصور Offline ليسا شرطاً تقنياً لبدء تطوير Solo CPU؛ لكن تدقيق OCGCore prompts/rules/card data وسلامة الردود شرط قبل توسيع الاستراتيجية.

## H.8 الهاتف، التدوير، الواجهات والأداء

- `src/ui/theme.ts` يحتوي `fitCamera()` يستجيب لحدث Phaser resize، و`portraitScreen()`، و`fitDialog()` لتكبير الحوار في portrait. كما يوجد `LOW_END` و`CANVAS_SIDE` و`RES` لتقليل الدقة على الأجهزة منخفضة القدرة.
- محرر المجموعة واللوبي DOM يستخدمان CSS responsive/container queries؛ شاشة اللوبي على الهاتف تستخدم tabs، بينما شاشة Deck Editor تحوي عناصر قائمة/بحث/بطاقات/صفحات. هذه قدرات source-level، ولا تثبت أن كل حوار أو سحب/إفلات أو pointer يعمل بعد تدوير الجهاز أثناء عملية قائمة.
- المطلوب اختبار تدوير فعلي: Portrait → Landscape → Portrait في Title وDeck Editor والبحث والتفاصيل والـmodal والمبارزة أثناء Chain Prompt وSelection وBattle Phase وWatch، مع التأكد من إعادة حساب camera/world bounds وDOM overlays والـkeyboard/safe area.
- توجد تحسينات أداء مصدرية: تحميل card art عند الحاجة، قصر portraits المحملة على المبارزين الحاليين، texture LRU، تقليل canvas resolution والحركة في Low End، وإيقاف menu backdrop animation في حالات معينة. لا توجد قياسات Android فعلية تثبت FPS أو PSS أو ANR أو الحرارة أو البطارية.
- `docs/ANDROID_PERFORMANCE_PLAN_AR.md` يحدد خط أساس مطلوباً (boot، WASM init، frame time، PSS/RSS، CPU p95/p99، صور، حرارة، 10 مبارزات و30 دقيقة ضغط)، ويصرح بأن الأرقام المستهدفة وخطة 2GB لم تُثبت على جهاز.
- لا يوجد APK/Gradle/Capacitor project في شجرة HEAD المفحوصة. لذلك الخطوة الآمنة ليست إعلان APK جاهز؛ بل تثبيت Offline web bundle أولاً، ثم اختيار wrapper Android (مثل Capacitor أو WebView shell) بعد اختبار Chrome Android. بعد ذلك بناء Debug APK، ثم قياس release APK وتحسين الحجم.

## H.9 الأولويات التي بقيت قبل AI وأعمال Offline

| الأولوية | المسار | ما يجب إنجازه | بوابة الخروج |
|---|---|---|---|
| P0 | صحة حالة الشبكة/الوقت #914 | Presence/Leave order، replay ledger، seen-after-validation، clock retry/reannounce | كل اختبارات #914 + Worker integration ناجحة |
| P0 | OCGCore/قواعد/Prompts | مراجعة message matrix وprompt coverage، replay scenarios، Core/Projection/UID/chain consistency، لا regressions | لا ردود CPU أو بشرية مرفوضة غير مفسرة؛ كل الفروق موثقة |
| P0 | Card/DB/Script integrity | إعادة توليد manifest على HEAD، حسم passcode exactness وNO_DUEL_DATA وscripts/dependencies | inventory قابل لإعادة التوليد وكل استثناء معلن |
| P1 | تعريف Old-school pool | تعريف الحقبة والصيغة والـbanlist وPre-Errata/Anime exceptions | catalog exact ومنضبط حسب format |
| P1 | صور محلية | image manifest + provenance/license + تنزيل مجزأ + alternate art + SHA-256 | صور ممثلة تفك/تعرض دون شبكة ثم full pack |
| P1 | العربية | ترجمة interface وsystem prompts/effect labels/card text ومراجعة المصطلحات | i18n test + visual RTL + Core prompt tests |
| P1 | Deck/Character library | 41 recipe/portrait mapping، كشف مفقود/مكرر/غير قانوني، شخصيات/نسخ إضافية بعد تحديد النطاق | كل شخصية لها صورة وDeck/Ace ومصدر واختبار legality |
| P1 | Offline package | WASM + duel.json.gz + catalog + translations + UI + fonts + SFX + local artwork policy + storage | fresh install + airplane mode + cold start + deck edit + local duel |
| P1 | CPU strategy | evaluator / archetypes / baseline Elo-SPRT / hidden-info constraints | تحسين إحصائي بلا تراجع legality أو الأداء |
| P2 | Mobile UI/rotation | touch, drag/drop fallback, safe area, prompts, portrait/landscape and WebView lifecycle | Browser automation + أجهزة فعلية |
| P2 | Android/APK | wrapper, asset packaging, app lifecycle, backup/update/migrations, signing pipeline | Debug + Release APK + airplane-mode smoke + 2GB device |
| P2 | polish | قوائم وأزرار وانتقالات ومؤثرات وإعدادات ورسوم متدرجة | UX regression + ميزانية frame-time/ذاكرة |

## H.10 دورة الإصلاح والاختبار والتوثيق من الآن

لكل إصلاح لاحق، يجب أن يتضمن سجل التدقيق:
1. رقم نقطة تدقيق ومصدرها وSHA للملفات والـcommit المستهدف.
2. وصف المشكلة والدليل، مع فصل STATIC_ONLY عن runtime evidence.
3. اختبار Regression يفشل قبل الإصلاح ويمثل السلوك المطلوب، بلا إضعاف assertion قائم.
4. Diff صغير ومعزول يُعرض قبل تعديل المستودع وفق قاعدة المستخدم السابقة.
5. بعد الموافقة والتطبيق: `node --check`/TypeScript أو `npm run check` حسب الملفات، الاختبار المحدد، ثم Unit، OCGCore الحقيقي، Integration، Worker/Browser/Build حسب الأثر.
6. تسجيل الأمر ورمز الخروج والنتيجة والـcommit وartifact والقيود. حالات النتائج: PASS / FAIL / BLOCKED / NOT_RUN / STATIC_ONLY / REQUIRES_REVALIDATION.
7. إن فشل اختبار، لا تُخفف assertion لإرضائه؛ نصنف هل فشل test assumption أم source behavior أم environment، ثم نعيد إنتاجه قبل إصلاحه.
8. لا Commit/Push/Merge إلى `main` قبل عرض Diff والموافقة الصريحة. تحديث هذا الملف الشامل بعد كل جولة موثقة فقط.

## H.11 التالي مباشرة — #915

**#915: تثبيت عقود رسائل Presence/Leave/Invite قبل اقتراح Patch.**

المطلوب التالي هو إكمال تتبع كل publisher وconsumer داخل `lobby.ts` وواجهة Lobby واختبارات Nostr؛ توثيق payload shape والحقول التي يرسلها كل إصدار؛ والتحقق هل يمكن استخدام event ID/peer pubkey/session generation من دون تغيير بروتوكول يطرد العملاء الأقدم. بعدها يقدم Diff مقترح مستقل من أربعة أجزاء: (A) no liveness refresh for unknown/invalid types، (B) one-time invite event-ID ledger، (C) clock retry + late-sync reannounce، (D) Presence/Leave generation ordering مع سياسة legacy واضحة. لا يطبق أي جزء قبل فحص العقد والاختبارات وعرض Diff.

**حالة #915 الآن:** NOT_RUN — تحليل تصميمي مطلوب، لا إصلاح منفذ.

---

# ملحق I — ملخص نطاق المشروع كما ثبت في هذه الجولة

- التطبيق الحالي: Vite + Phaser + OCGCore WASM؛ ليس تطبيق Android أصلياً.
- قواعد اللعبة المعلنة: نطاق 2004 / GOAT، وليس Modern Synchro/Xyz/Pendulum/Link.
- وصفات المجموعات: 41 recipe ID في `premadeDecks.ts` على HEAD الحالي.
- صور الشخصيات/الأصوات/أصول UI: توجد منها مجموعة محلية معتبرة.
- وجوه بطاقات اللعبة العادية: الاعتماد الافتراضي ما زال على مصدر صور خارجي؛ صورة ظهر البطاقة تبقى عند الفشل.
- خطوط Tektur/Cairo: Google Fonts؛ تحتاج self-host بعد التحقق من الترخيص.
- موسيقى الخلفية: YouTube API وليست Offline.
- نصوص واجهة اللغات: محلية؛ العربية RTL مدعومة برمجياً. ترجمة system prompts/effect labels بالعربية ما زالت ناقصة.
- Decks/settings: localStorage. لا يوجد في شجرة HEAD التي فُحصت Service Worker أو APK/Android wrapper.
- AI الحي: heuristics في `ocgcore/duel.ts` + `cpuPolicy.ts`، وليس deep search أو learned model حالياً.
- اختبارات CI الحالية على HEAD: جزئية فقط في #819؛ لا قياس Android/Offline حقيقي.

**القرار الهندسي:** لا نبدأ بتنزيل الصور أو تغيير محرك القواعد دفعة واحدة. نثبت أولاً manifests والحقوق والمصادر، ونبني Offline pack متدرجاً بإصدارات وhashes وrollback. ونبدأ AI بعد حسم تغطية OCGCore والبطاقات والـprompts، دون اشتراط إكمال APK أو كل تحسينات الواجهة قبل ذلك.

## H.12 أول Diff مقترح للمراجعة — #915A / #915B

**النطاق المقترح:** `src/multiplayer/lobby.ts` و`tests/engine/lobby.test.ts` فقط. لا يغيّر صيغة Nostr Presence/Leave، ولا يبدل `LOBBY_KIND` أو `LOBBY_TAG`، ولا يمس OCGCore أو Lockstep أو Spectator.

### #915A — عدم تجديد seen إلا بعد معالجة نوع معروف وصالح

التعديل المقترح في `receive()`:
- إزالة تحديث `seen` العام الواقع مباشرة بعد `if (!this.peers.has(peer)) return;`.
- في `chat`: تنظيف النص والتحقق منه وقبول rate limit أولاً، ثم تحديث `seen`، ثم إضافة الدردشة.
- في `invite`: التحقق أن الحدث موجّه لنا، وفك التشفير وصحة CODE واجتياز منع replay وrate limit أولاً، ثم تحديث `seen` قبل تنفيذ callback أو الرد التلقائي عند busy.
- في `decline`: تحديث `seen` فقط عندما يكون موجهاً لنا ويفك إلى CODE صالح.
- في `leave`: يظل `drop(peer)` هو الإجراء؛ لا حاجة إلى تحديث seen قبل حذف النظير.
- النوع غير المعروف والحمولة غير الصالحة والحدث الموجّه إلى مستخدم آخر لا تجدد liveness.

اختبار الانحدار: إنشاء Presence صحيح لنظير، حفظ قيمة `seen`، تقديم event موقّع من النظير نفسه بنوع مجهول وبوقت لاحق، ثم التأكد من عدم تغير `seen`. بعد ذلك تقديم Chat صالح والتأكد من تغيره. ويمكن إضافة Chat غير صالح/مفرط التكرار للتأكد من عدم تمديد liveness بواسطة محتوى مرفوض.

### #915B — منع إعادة معالجة event ID للدعوة

إضافة سجل محدود `Map<eventId, receivedAt>` داخل `Lobby`:
- تخزين event ID بعد التحقق من غلاف Nostr والتوقيع والهوية وفك الدعوة وصحة رمز الغرفة.
- مدة الاحتفاظ تغطي أقصى نافذة قبول `MAX_AGE_S` مع هامش ثانية للتقريب.
- السجل محدود بعدد ثابت (مقترح مبدئي 16,384). نحذف المنتهي أولاً؛ إذا امتلأ السجل قبل انتهاء بعض المعرفات، نرفض الدعوات الجديدة مؤقتاً بدلاً من حذف معرف صالح مبكراً والسماح بإعادة تشغيله. هذا اختيار fail-closed، ويجب تسجيله واختباره.
- نفس event ID لا يعاد التعامل معه، حتى إذا انتهت مهلة 10 ثوانٍ لكل peer. حدث Invite جديد يحمل event ID جديداً يظل قابلاً للقبول حسب rate limit.
- لا نضع رمز الغرفة plaintext في السجل أو السجلات؛ المفتاح هو event ID وحده.

اختبار الانحدار: التقاط الحدث الموقع الذي أرسلته `a.invite()`، التأكد من استلامه مرة، ثم إعادة تمرير الحدث نفسه بعد تحريك ساعة الاختبار 10,001ms — يجب ألا يضاف invite ثانٍ. بعدها إرسال دعوة جديدة بالمحتوى نفسه لكن بتوقيع/ID جديد، ويجب قبولها إذا مرت بقية شروط rate limit. أضف اختبار سعة السجل وسلوك الرفض المؤقت عند الامتلاء.

### مثال جوهري للمنطق المقترح (ليس ملفاً مطبقاً)

```ts
const MAX_SEEN_INVITE_EVENTS = 16_384;

private inviteEvents = new Map<string, number>();

private rememberInviteEvent(id: string): boolean {
  const at = Date.now();
  const ttl = (MAX_AGE_S + 1) * 1000;
  for (const [eventId, receivedAt] of this.inviteEvents) {
    if (at - receivedAt > ttl) this.inviteEvents.delete(eventId);
  }
  if (this.inviteEvents.has(id)) return false;
  // Fail closed: do not evict a still-valid ID and reopen its replay window.
  if (this.inviteEvents.size >= MAX_SEEN_INVITE_EVENTS) return false;
  this.inviteEvents.set(id, at);
  return true;
}
```

**مخاطر/تحقق قبل اعتماد Diff:**
- 16,384 قيمة مبدئية وليست رقماً نهائياً؛ نحتاج قياس الذاكرة وتقدير معدل الدعوات عند MAX_PEERS=1000. إذا امتلأ السجل بهجوم/حمل مرتفع، سيكون السلوك منع دعوات جديدة لا قبول replay.
- يجب اختبار إعادة الانضمام بعد Leave؛ لأن `drop()` يمسح rate keys الحالية. سجل event IDs المقترح لا يمسح عند drop، حتى لا يعاد قبول الحدث نفسه بعد مغادرة النظير وعودته.
- لا يثبت هذا التعديل ترتيب Presence/Leave؛ لا نخلط #915A/#915B مع حل generation ordering.
- لا يغير Clock `synced` أو تأخر Presence؛ هذه جولة مستقلة.

**الحالة:** DIFF DESIGN ONLY / NOT_APPLIED / NOT_TESTED. يجب توليد patch فعلي من نسخة المستودع ومراجعته سطراً بسطر، ثم عرضه قبل أي كتابة. لا يوجد PASS أو FAIL للاختبارات الجديدة بعد.

---

# ملحق J — متابعة التدقيق بعد تأجيل APK وOffline والواجهة

**تاريخ الجولة:** 2026-12-06  
**المستودع:** `hgghjjjjhv555/Yu-Gi-Oh-game-`  
**الفرع المقروء فقط:** `audit/engine-quality-roadmap-20261123`  
**HEAD الذي طابقت عليه الملفات:** `c187d95f9bf4502068afa9c9eb8917849baa128b`  
**القرار التنفيذي:** APK وOffline الشامل وتحسين/إعادة تصميم الواجهة مؤجلة. لا تدخل هذه المسارات في بوابات الإصلاح الحالية، ولا تُحذف ملاحظاتها من خارطة الطريق.

## J.1 إعادة تثبيت حدود التغيير

- لا تعديل أو commit أو push أو merge في هذه الجولة.
- لا تغيير `main`؛ PR #2 ما زال Draft/Open/Not merged بحسب قراءة GitHub السابقة.
- لا نعتبر CI #819 نجاحاً كاملاً: Unit وSelf-check وOCGCore/duel integration نجحت، بينما seeded fuzz أُلغي وما تلاه تخطّى. النتيجة `CANCELLED / PARTIAL PASS`.
- نطاق التنفيذ الحالي هو correctness وengine/CPU/card-data/rules tests. APK/Offline/UI تبقى مؤجلة إلى ما بعد إغلاق بوابات المحرك والبيانات.

## J.2 تصحيح مهم في تصميم Replay Ledger المقترح في #915B

مراجعة نافذة `MAX_AGE_S = 120` بدقة تكشف أن مدة الاحتفاظ المقترحة سابقاً (`MAX_AGE_S + 1` ثانية) لا تغطي أسوأ حالة مسموحة:

- فحص الاستقبال يقبل الحدث إذا كان `abs(now() - event.created_at) <= 120` ثانية.
- لذلك يمكن لحدث مستقبل بتوقيت `created_at = receiveTime + 120s` أن يكون مقبولاً عند أول وصول، ثم يبقى ضمن نافذة القبول حتى يقارب `receiveTime + 240s`.
- يلزم الاحتفاظ بمعرّف الحدث لأكثر من 240 ثانية من أول قبول، لا 121 ثانية. قيمة مبدئية محافظة للاختبار هي 241 ثانية مع اختبار حدّ الثانية، لا اعتمادها كقرار نهائي قبل النظر في تغيّر `clockOffset` أثناء عمر Lobby.
- الاختبار السابق الذي يكتفي بإعادة الحدث بعد 10,001ms مهم، لكنه لا يثبت حماية نافذة القبول القصوى. أضف اختبار timestamp مستقبلي عند الحد الأعلى، ثم replay قرب 240s، ورفضه بعد أن يصبح stale.

**مخاطر السعة:** حد 16,384 السابق ليس مثبتاً. `allow(peer + ':invite', 10_000)` يحد كل peer، لكن `drop()` يحذف rate keys، ولا يوجد حد عالمي لمعدل إنشاء هويات peer جديدة. لذلك يمكن للـpeer churn أن يملأ ledger أسرع من تقدير `MAX_PEERS × invites-per-peer`. عند الامتلاء يجب عدم حذف IDs ما زالت ضمن نافذة الحماية؛ أي eviction مبكر يعيد نافذة replay. يلزم اختبار saturation وقرار واضح: رفض دعوات جديدة مؤقتاً، مع telemetry محلي محدود لا يكشف room code، أو وضع حد عالمي منفصل قبل اعتماد السعة.

**الحالة:** تصحيح تصميمي؛ لم يُطبق ولم يُختبر.

## J.3 عقد رسائل Lobby كما ظهر في المصدر

### الإرسال

- كل الرسائل العامة في `Lobby` تمر من `private send(content, to?, closing?)`.
- `send()` يوقّع الحدث بواسطة Nostr `finalizeEvent`، ويضع `kind = 25050` ووسم `t = duelorigins-lobby-v1`، ويرسل JSON لـcontent.
- المسارات الحالية تشمل `presence`, `chat`, `invite`, `decline`, و`leave`.
- `signWatchMessage()` يوقّع رسالة مشاهدة خاصة ولا ينشرها إلى public relay؛ يجب ألا نخلطها مع تسلسل أحداث Lobby المنشورة.
- كل كائن `Lobby` يولّد secret key جديداً عند الإنشاء، ولذلك `pubkey` هو هوية جلسة Lobby المؤقتة، وليس معرف مستخدم ثابتاً.

### الاستقبال

- `receive()` يتحقق من envelope/tag/age/signature قبل تحليل JSON.
- `created_at` بدقة ثانية وبسماحية ±120 ثانية؛ لا يصلح وحده لحسم ترتيب أحداث متعددة في الثانية نفسها.
- `event.id` متاح وموقع ضمن Nostr، لكنه hash لهوية الحدث وليس ساعة ترتيب؛ لا يجوز ترتيب IDs أبجدياً على أنها أقدم/أحدث.
- تحديث `seen` العام يقع حالياً بعد التحقق من وجود peer وقبل فروع نوع الرسالة؛ بالتالي نوع مجهول أو رسالة غير صالحة/موجهة إلى طرف آخر يمكن أن تجدد نشاط peer معروف. الملاحظة #915A مثبتة ساكنياً.
- Invite يفتح ciphertext ويتحقق من CODE، ثم يستخدم rate limit بعشر ثوانٍ؛ لا يوجد ledger مستقل يمنع إعادة event ID نفسه بعد انتهاء rate window. الملاحظة #915B مثبتة ساكنياً.
- `drop()` يمسح `seen` ومفاتيح rate الخاصة بالـpeer. أي سجل ordering/replay جديد يجب ألا يُمسح بطريقة تفتح replay عند Leave.

## J.4 تصميم Presence/Leave sequencing — شروط قبل بناء Patch

المقترح الأقرب للتوافق هو إضافة حقل sequence اختياري متزايد داخل JSON الصادر من `send()`، يبدأ من 1 ويزيد لكل حدث عام في جلسة Lobby. لا يتغير Nostr kind/tag ولا شكل envelope، والعملاء الأقدم يتجاهلون الخاصية الإضافية داخل JSON.

قبل اعتماد التنفيذ، يجب حسم التفاصيل التالية:

1. **تسلسل كل الرسائل المنشورة، لا Presence وحده:** حتى لا يصل Chat/Invite أحدث ثم يُنفذ Leave أقدم متأخر. الزيادة تكون متزامنة قبل `publish` كي لا تتسبب الوعود المتوازية في تكرار رقم.
2. **التعامل مع Leave يصل قبل Presence:** يجب الاحتفاظ بـtombstone للـsequence حتى لا يعيد Presence أقدم إنشاء peer غير موجود في `peers`.
3. **عدم حذف tombstone في `drop()`:** تبقى معلومة الترتيب لفترة تغطي أقصى عمر الحدث المقبول، مع حد ذاكرة واضح. لا يجوز إخلاء tombstone صالح مبكراً ثم السماح برسالة قديمة.
4. **حد الذاكرة:** `MAX_PEERS` يحد peers النشطين فقط، ولا يحد تلقائياً عدد tombstones خلال فترة churn. يجب وضع حد لحالات sequence وتحديد سلوك fail-closed عند امتلائها بدلاً من إسقاط tombstone حديث بصمت.
5. **Legacy clients:** العميل القديم لا يرسل seq. يستطيع العميل الجديد دعم legacy best-effort، لكن لا توجد معلومة ترتيب كافية لحسم Presence وLeave من الثانية نفسها. يجب أن توثق السياسة هذا القيد؛ لا ندّعي حماية كاملة بين إصدارات لا ترسل sequence.
6. **عدم الخلط مع جلسة جديدة:** Pubkey جديد يعني جلسة جديدة مستقلة. لا يستطيع العميل ربط مفاتيح Nostr عشوائية قديمة وجديدة بنفس الشخص على نحو موثوق، لذلك لا نصطنع user identity correlation من الاسم أو avatar.
7. **المعرّف ليس sequence:** لا نستخدم event.id أو ترتيب وصول relay بديلاً عن sequence صادر من الجلسة.

### مصفوفة الاختبارات المطلوبة

- Presence seq=1 ثم Leave seq=2 ثم Presence seq=1 متأخر: يبقى غير موجود.
- Leave seq=2 يصل قبل Presence seq=1: لا ينشئ Presence المتأخر peer.
- Presence seq=3 يصل بعد Presence seq=2: تقبل الحالة الأحدث.
- Leave seq=2 يصل بعد Presence seq=3: لا يحذف الحالة الأحدث.
- نفس seq/event مكرر: لا يكرر chat/join/leave/invite callback.
- sequence غير صحيح (سالب، كسري، خارج `MAX_SAFE_INTEGER`، أو نوع غير رقم): لا يغير حالة peer أو liveness.
- legacy presence/leave بلا seq: اختبار السلوك المحافظ والحدّ المعروف للثانية الواحدة.
- tombstone capacity: لا ينمو بلا حد ولا يُحذف حديث صالح لفتح replay.

**الحالة:** تصميم/تحليل عقد فقط؛ لا Patch ولا tests تشغيلية.

## J.5 Clock sync — تحديد العطل ومتطلبات الإصلاح

المصدر `src/multiplayer/clock.ts`:

- `syncClock()` يخزن Promise في `synced`.
- فشل الشبكة يمسح `synced` داخل `catch`، فيمكن للمستدعي التالي إعادة المحاولة.
- غياب أو فساد `Date` header لا يدخل `catch`: يرجع `offset` الحالي ويبقي `synced` على Promise محسوم. لذلك لا تعيد المحاولة الاستدعاءات اللاحقة رغم أن المزامنة لم تثبت.
- `Lobby` يبدأ `Promise.race([syncClock(), fallback 3s])`. إذا سبق fallback المزامنة، يبدأ الاشتراك والإعلان بقيمة الوقت المحلية. لا يوجد في المسار المفحوص callback مستقل يعيد الاشتراك ويعيد الإعلان إذا وصل نجاح مزامنة متأخر.
- `now()` داخل Lobby يعتمد `serverNow()`، واشتراك relay يستخدم `since: now() - 30`. لذا تصحيح offset متأخر لا يغير `since` الخاص بالاشتراك القائم تلقائياً.
- صفحة Lobby تقرأ `clockOffset()` كل ثانيتين لتسجيل clock warning، لكنها لا تنفذ resubscribe/reannounce.
- لم يظهر ملف `tests/engine/clock.test.ts` في شجرة الاختبارات المفحوصة. `tests/engine/fetchWithTimeout.test.ts` يغطي timeout/cancellation/body القراءة، لا دلالات Date أو إعادة محاولة Clock.

### متطلبات إصلاح Clock

1. التمييز بين نجاح قراءة Date وصفر offset الحقيقي وبين فشل/غياب header؛ لا يكفي إرجاع رقم 0 وحده كمؤشر نجاح.
2. عند Date مفقود/مشوه يجب إنهاء المحاولة بحالة غير ناجحة وتحرير cached promise حتى يمكن إعادة المحاولة.
3. آلية retry محدودة/مجدولة عند فشل أولي، دون حلقات طلبات سريعة أو وعود متنافسة.
4. إذا نجحت المزامنة بعد fallback، تنفيذ إعادة مواءمة واحدة: unsubscribe السابق، subscribe بـ`since` المصحح، وإعلان Presence جديد؛ مع حراسة `closed` ومنع duplicate subscriptions.
5. إذا تأخرت الاستجابة بعد إغلاق Lobby فلا تعاود الاتصال ولا تعلن Presence.
6. التحقق مما إذا كان تعديل `clockOffset` يحتاج إعادة تقييم `seen` expiry أو stale counter؛ `seen` timestamps محلية حالياً بينما event acceptance يستخدم server time.

### Clock tests المطلوبة

- Date header صالح مع ساعة محلية متقدمة ومتأخرة.
- header مفقود.
- header مشوه لكنه قد يُقبل من `Date.parse` العام؛ يجب أن يرفض إذا لم يطابق HTTP date المقبول.
- HTTP response غير ناجح لكن يحمل Date صالحاً؛ حسم هل يُقبل الوقت من header أم يعتبر فشل خدمة.
- fetch timeout/network failure ثم إعادة محاولة ناجحة.
- response يصل قبل 3s: اشتراك وإعلان واحد.
- response يصل بعد 3s: يبدأ fallback أولاً، ثم إعادة اشتراك واحدة وإعلان واحد بالوقت المصحح.
- response يصل بعد `Lobby.close()`: لا اشتراك ولا إعلان.
- بعد إعادة الاشتراك لا يبقى listener قديم ولا تُكرر الرسائل الواردة.

**الحالة:** STATIC_ONLY. لم يُكتب إصلاح ولم تُشغل اختبارات Clock.

## J.6 خطة التنفيذ المرحلية المعدلة

| المرحلة | العمل | المخرج قبل الانتقال | الحالة |
|---|---|---|---|
| 915A | نقل تحديث liveness إلى فروع الرسائل الصحيحة فقط | regression unknown/invalid vs valid message | DIFF DESIGN ONLY |
| 915B | Invite replay ledger مع TTL مصحح وحدود سعة موثقة | replay بعد 10s ونافذة max-age وسعة/peer churn | DESIGN CORRECTION REQUIRED |
| 915C | Clock invalid-date retry | clock tests مستقلة مع retry | STATIC_ONLY |
| 915D | Late clock sync + re-subscribe/reannounce | اختبار fallback 3s والـunsubscribe count | STATIC_ONLY |
| 915E | Presence/Leave sequence + legacy policy | ترتيب الأحداث والتومبستون وحد الذاكرة | DESIGN ONLY |
| 916 | مراجعة OCGCore prompt/response وCPU policy على HEAD نفسه | قائمة حالات ذات دليل واختبارات regression | NOT_STARTED IN THIS ROUND |
| 917 | Card/CDB/Lua/format provenance + old-school pool | manifest مجدد ومقارن بالـHEAD | تاريخي جزئياً؛ يحتاج إعادة توليد |
| مؤجل | APK / Offline pack / redesign UI | يعود بعد إغلاق gates الأساسية | DEFERRED BY USER |

## J.7 سجل اختبارات الجولة

| الفحص | النتيجة | السبب/النطاق |
|---|---|---|
| GitHub branch HEAD | PASS (قراءة) | الفرع يشير إلى `c187d95f9bf4502068afa9c9eb8917849baa128b` وقت الفحص |
| PR #2 | PASS (قراءة) | Open/Draft/Not merged بحسب استجابة GitHub السابقة |
| CI #819 metadata/jobs | PASS (قراءة) | أعيد جلب Run/Job: Unit وSelf-check وOCGCore integration success؛ Fuzz cancelled؛ الباقي skipped |
| Source review `lobby.ts` | PASS (STATIC_ONLY) | فحص send/receive/drop/expire والـclock calls |
| Lobby tests review | PASS (STATIC_ONLY) | لا تغطية ordering/replay-late/unknown-liveness في الاختبارات الحالية التي فُحصت |
| Presence tests review | PASS (STATIC_ONLY) | تغطي capacity/rate limit فقط |
| Clock tests inventory | PASS (STATIC_ONLY) | لا ملف clock.test ظاهر في شجرة الاختبارات؛ generic fetch timeout tests لا تكفي |
| Runtime regression tests الجديدة | NOT_RUN | لم تُكتب/تُنفذ |
| TypeScript/build/full CI | NOT_RUN | لا تغييرات مصدرية، ولا بيئة تشغيل محلية موثقة في هذه الجولة |
| Git diff / source writes | NOT_RUN / NONE | لم يُعدل المستودع ولم يُنشأ commit |

**الخلاصة:** #915 أصبح أوضح من جهة العقد، لكن لا يجوز تقديم مثال Replay Ledger السابق على أنه Patch جاهز؛ مدة TTL فيه كانت قصيرة لنافذة ±120 ثانية، وحد السعة لم يحسب peer churn. الخطوة التالية هي إنهاء هذا التصميم واستخراج Diff فعلي صغير مع tests قبل تطبيق أي تغيير، ثم متابعة تدقيق OCGCore/CPU/البطاقات دون الدخول في APK أو Offline أو UI الآن.

---

# ملحق K — #916 مراجعة قرارات CPU وبدء تحسين الاستراتيجية

**المرجع:** HEAD `c187d95f9bf4502068afa9c9eb8917849baa128b`  
**النطاق:** `src/ocgcore/choices.ts`, `src/ocgcore/cpuPolicy.ts`, `src/ocgcore/duel.ts`, `tests/engine/choices.test.ts`, `tests/engine/cpuPolicy.test.ts`, ومواضع OCGCore integration المتعلقة بـPower Bond/Overdragon.  
**النوع:** Source audit / STATIC_ONLY. لم تُشغل اختبارات ولم تتغير ملفات المصدر.

## K.1 نتيجة مؤكدة: Hard CPU يختار Rock دائماً في ROCK_PAPER_SCISSORS

سلسلة السبب في المصدر:

1. `decision()` في `src/ocgcore/choices.ts` ينشئ خيارات Rock/Paper/Scissors بالقيم البروتوكولية 1 و2 و3، وكلها score افتراضي يساوي صفر.
2. `cpuChoice()` يمرر كل الخيارات إلى `chooseScoredCpuChoice()`.
3. `cpuScore()` يعيد score كما هو عند difficulty `hard` ولا يستهلك قيمة random.
4. `chooseScoredCpuChoice()` يستبدل الخيار الحالي فقط عندما تكون الدرجة `>` الدرجة السابقة، لا عند التعادل. لذلك يبقى أول خيار دائماً.
5. الترتيب في `decision()` هو Rock ثم Paper ثم Scissors؛ إذن Hard يعيد `ROCK_PAPER_SCISSORS.value = 1` لكل بذور المبارزة وكل قيمة random.

اختبار `tests/engine/choices.test.ts` الحالي يثبت أن النتيجة واحدة من القيم القانونية، لكنه لا يثبت تنوع القرار أو عدالته؛ لذلك يمر الاختبار الحالي مع هذا الانحياز.

**التصنيف:** STATIC_ONLY / BEHAVIORAL BIAS CONFIRMED FROM CONTROL FLOW. ليس خرقاً لقانون المبارزة ولا اختياراً غير قانوني، لكنه يجعل CPU قابلاً للاستغلال في قرار البداية.

### Diff design المقترح

- إضافة مسار خاص لـ`ROCK_PAPER_SCISSORS` في `cpuChoice()` يختار بانتظام من الخيارات القانونية باستعمال `random` الممرر، لجميع مستويات الصعوبة.
- لا يستخدم `Math.random` مباشرة داخل المسار؛ يبقى `this.cpuRandom` seeded حتى يظل السلوك قابلاً لإعادة الإنتاج.
- لا يغيّر درجات بقية قرارات Hard ولا يجعلها عشوائية.

### Tests المطلوبة

- Hard مع random samples حتمية موزعة على [0,1) يجب أن ينتج القيم الثلاث، لا Rock فقط.
- فحص 3,000 عينة seeded؛ لا تفرض أعداداً متساوية حرفياً، لكن تثبت عدم وجود اختيار ثابت مع حدود انحراف مناسبة ومحددة مسبقاً.
- قيم random الطرفية وغير الصالحة (0، 1، أقل من صفر، NaN، Infinity) لا تنتج استجابة خارج الخيارات.
- تظل استجابة CPU إحدى استجابات OCGCore القانونية.
- لا يُقبل تحسين هذا الاختبار عبر تغيير ترتيب الخيارات أو تخفيف assertion؛ المطلوب هو اختيار عادل من الخيارات الثلاثة.

**الحالة:** Diff غير منشأ / NOT_APPLIED / NOT_TESTED. التغيير المتوقع محدود إلى `choices.ts` و`choices.test.ts`، لكن يجب عرضه قبل الكتابة.

## K.2 فجوة استراتيجية: تقييم Overdragon لا يحتسب هجماته المتعددة حسب عدد المواد/الخصوم

المصدر الحالي `cpuFusionTargetScore()` في `cpuPolicy.ts`:

- يحسب ATK المتغير من نص مثل `800 times the number of Fusion Material monsters`.
- يضاعف ATK عند Power Bond.
- `attacksPerBattle` يتعرف فقط على نصوص `second attack` أو `attack twice` أو `two attacks`، فيعيد 2 أو 1.
- لا يقرأ نص Chimeratech Overdragon الخاص بمهاجمة عدد من وحوش الخصم يساوي عدد مواد Fusion، ولا يأخذ عدد وحوش الخصم ضمن المعاملات.

في المقابل `cpuOverdragonMaterialResponse()` يعرف عدد وحوش الخصم ويقرر إضافة مادة أخرى عندما تفتح هجمة إضافية وتبقى LP فوق الحد المحافظ. أي أن سياسة المواد بعد اختيار Overdragon أكثر وعياً بحالة اللوحة من تقييم اختيار هدف Fusion نفسه.

يوجد اختبار تكامل حقيقي لـOCGCore في `tests/integration/ocgcore.test.ts` بعنوان `Power Bond Retry carries the Fusion target accepted by OCGCore into Overdragon material choices`. يثبت سياقاً مهماً: خيارات Overdragon وCyber Twin، ثلاث مواد آلة، عدد خصوم يصل إلى خمسة في سيناريو المواد، ثم Retry متعمد لاختبار حفظ الهدف الذي قبله Core. لكنه لا يثبت أن ترتيب Fusion targets هو الأمثل في matchup متعدد الأهداف؛ بل يثبت تمرير الهدف المقبول ومتابعة اختيار المواد بعد fallback.

**التصنيف:** STRATEGY COVERAGE GAP / STATIC_ONLY، وليس Bug قواعد مثبتاً. قد يكون اختيار Cyber Twin صحيحاً في لوحة قليلة الأهداف أو أمام وحش قوي، وقد يكون Overdragon أفضل مع عدة وحوش قابلة للهجوم؛ لا ينبغي تغيير سياسة الاختيار قبل قياس matchup فعلي.

### Tests/measurements المطلوبة قبل تعديل scorer

1. Fixture يضم Overdragon وCyber Twin ومواد Power Bond نفسها مع خصم لديه وحش واحد قوي.
2. Fixture مطابق لكن الخصم لديه 2 و3 و5 وحوش قابلة للهجوم.
3. Fixture فيه وحوش لا يمكن مهاجمتها أو لديها حماية/قيم دفاعية مختلفة؛ لا نساوي عدد monsters بإمكانات attack targets دون دليل.
4. قياس التوقعات: ATK بعد Power Bond، عدد الهجمات القانونية التي يعرضها Core، عدد الوحوش التي يمكن تدميرها/الضرر المتوقع، ضرر End Phase، وLP المتبقية.
5. إعادة لعب السيناريو على OCGCore WASM حقيقي، والتحقق من اختيار الهدف ومواد Fusion الفعلية والهجمات التي يعرضها Core.

**القرار:** لا تغيير الآن إلى `cpuFusionTargetScore()` ولا نقلب توقع test الحالي قبل بناء fixtures المقارنة. الهدف تحسين قرار CPU لا فرض تفضيل Overdragon دائماً.

## K.3 فجوة عامة في اختيار البطاقات الاختيارية

`chooseCpuSelection()` في `cpuPolicy.ts` يجعل Normal/Hard يجربان أطوال الاختيار من صفر إلى عدد العناصر، ويرجع أول مجموعة صالحة. لذلك إذا سمح الـPrompt باختيار صفر عنصر (`min = 0`) وكانت المجموعة الفارغة صالحة، تختار المستويات Normal/Hard عدم أخذ أي بطاقة قبل تقييم قيمة الخيارات.

هذا قد يكون قراراً قانونياً وصحيحاً لبعض التأثيرات الاختيارية، لكنه قد يهدر اختياراً مفيداً إذا كان الـPrompt يسمح بـ0..N. توجد مسارات متخصصة مثل `cpuTargets()` و`cpuFusionTarget()`، لكنها لا تغطي كل عمليات الاختيار في جميع Lua scripts.

**التصنيف:** تصميم fallback محافظ / STRATEGY GAP. لا نعتبر كل اختيار فارغ خطأ؛ يجب ربطه بالبطاقة والـscript والـhint ونتيجة الحالة.

### ما يلزم

- استخراج prompts حقيقية من Lua/CDB حيث min=0 أو يمكن إتمام الاختيار قبل max.
- تقسيمها إلى اختيار اختياري له أثر موجب/سلبي/محايد/مخاطرة.
- إضافة اختبارات حقيقية للبطاقات التي تستفيد من الاختيار، وبطاقات يكون الامتناع فيها الصحيح.
- بناء evaluator يأخذ أثر البطاقة/الهدف/المورد قبل اختيار حجم المجموعة، مع بقاء validator الأصلي هو الحكم النهائي على قانونية الرد.

## K.4 مستوى الذكاء الحالي — وصف واقعي

- مسار CPU الفعلي في OCGCore هو `OcgDuel` مع `cpuPolicy.ts` و`choices.ts`؛ `src/engine/ai.ts` هو محرك TypeScript الأقدم/المحاكي وليس بديلاً عن تقييم مسار OCGCore الحي.
- `hard` لا يضيف ضوضاء قرار؛ `normal` يضيف noise ±120، و`easy` ±700، وتبقى الاستجابة ضمن الاختيارات التي يعرضها Core.
- توجد heuristics مخصصة للهجوم، أهداف الإزالة، السلاسل، Fusion، مواد Overdragon، Time Wizard، وتكلفة LP.
- لا يوجد في هذا المسار بحث متعدد الأدوار مثبت أو نموذج تعلم أو استراتيجية عميقة خاصة بكل شخصية. القوة المقاسة تاريخياً من benchmarks لا تعني أن كل matchup/Deck متوازن.
- عدد من تقييمات البطاقة ما زال يعتمد على regex للنصوص الإنجليزية، وقيم هجومية تقريبية، ونوافذ chain مبسطة. هذه لا تصلح بديلاً عن بيانات التأثير المنظمة أو سياق Core.

## K.5 ترتيب تطوير AI بعد إصلاحات الصحة الحالية

| المرحلة | العمل | بوابة الخروج |
|---|---|---|
| AI-0 | تصحيح انحيازات القرارات العشوائية التي يجب أن تكون عادلة (RPS) | اختبارات توزيع حتمية + legal OCGCore response |
| AI-1 | جرد كل prompt فعلي وقرارات fallback حسب البطاقة/السكريبت | لا prompt بلا سياسة معروفة أو fallback موثق |
| AI-2 | evaluator موحد لقيمة البطاقة/اللوحة/الـLP/tempo/الضرر/التهديد/المواد | مقارنات تفاضلية مع سيناريوهات ثابتة |
| AI-3 | archetype/character strategy للشخصيات والـpremade decks | كل Deck له هدف وstarter/finisher وقياس matchup |
| AI-4 | تقييم البحث خطوة/خطوتين أو beam محدود | ضمن ميزانية زمن وذاكرة؛ لا نسخ حالة Core تخمينية |
| AI-5 | benchmark موسع: seeds × decks × first-player × matchup | نتائج Elo/Win-rate/Confidence intervals، لا عينة منتقاة |
| AI-6 | تحليل ما بعد المباراة وتسجيل قرارات سيئة | datasets اختبارية بلا معلومات شخصية، وإعادة توليد regression |

**لا نبدأ training ثقيل على الهاتف.** نحافظ على CPU Offline deterministic-capable؛ أي جدول أو model لاحق يجب أن يعمل محلياً ولا يطلب شبكة لإكمال قرار مبارزة.

## K.6 نتائج الفحص والاختبارات لهذه النقطة

| الفحص | النتيجة | الملاحظة |
|---|---|---|
| `cpuPolicy.ts` | PASS (STATIC_ONLY) | تمت مراجعة helper definitions |
| `choices.ts` | PASS (STATIC_ONLY) | اكتشاف مسار تعادل RPS الذي يختار أول خيار في Hard |
| `choices.test.ts` | PASS (STATIC_ONLY) | الاختبار الحالي لا يغطي التوزيع؛ لا تشغيل جديد |
| `cpuPolicy.test.ts` | PASS (STATIC_ONLY) | يغطي عدة heuristics، لكنه لا يثبت استراتيجية متوازنة لكل matchup |
| `ocgcore.test.ts` Overdragon/Power Bond | PASS (STATIC_ONLY) | فحص نص fixture/asserions؛ لا إعادة تشغيل |
| اختبار RPS جديد | NOT_RUN | لم يُكتب ولم يُشغل |
| اختبارات matchup Overdragon الجديدة | NOT_RUN | تحتاج fixtures ودليل Core |
| Unit/OCGCore integration/build | NOT_RUN | لم تتغير ملفات المصدر ولم تتوفر إعادة تشغيل في هذه الجولة |

**التالي:** إعداد Diff صغير #917A لإصلاح اختيار RPS العشوائي مع اختبارات توزيع، ثم تدقيق كل مسارات Prompt→CPU response في `OcgDuel` قبل أي evaluator أوسع. يبقى #915A–#915E مفتوحاً، وتبقى APK/Offline/UI مؤجلة.

## K.7 Diff proposal #917A — RPS unbiased selection (review only)

**Files proposed:** `src/ocgcore/choices.ts`, `tests/engine/choices.test.ts`  
**Base SHA:** `choices.ts` `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`; `choices.test.ts` `dd6cb6f946084cb5279c99ecc7e64540fa812e97`.  
**No source write performed.**

```diff
--- a/src/ocgcore/choices.ts
+++ b/src/ocgcore/choices.ts
@@
 export function cpuChoice(prompt: Decision, difficulty: Difficulty = 'hard', random: () => number = Math.random): OcgResponse {
+  // Rock/Paper/Scissors is a fair random decision, not a scored strategic choice.
+  // Hard mode has zero score noise, so the generic tie-break would always keep Rock.
+  if (prompt.choices.length > 0
+    && prompt.choices.every(choice => choice.response.type === R.ROCK_PAPER_SCISSORS)) {
+    const sample = random();
+    const bounded = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999999, sample)) : 0.5;
+    return prompt.choices[Math.floor(bounded * prompt.choices.length)]!.response;
+  }
   if (prompt.announce) {
```

```diff
--- a/tests/engine/choices.test.ts
+++ b/tests/engine/choices.test.ts
@@
 test('ROCK_PAPER_SCISSORS exposes only the three protocol response values', () => {
@@
   assert.ok(prompt.choices.some(choice => JSON.stringify(choice.response) === JSON.stringify(selected)),
     'CPU must answer with one of the three protocol choices');
 });
+
+test('Hard CPU does not bias ROCK_PAPER_SCISSORS toward the first option', () => {
+  const message = {
+    type: OcgMessageType.ROCK_PAPER_SCISSORS,
+    player: 0,
+  } as Parameters<typeof decision>[0];
+  const prompt = decision(message, code => String(code));
+  let sample = 0;
+  const counts = [0, 0, 0];
+  for (let i = 0; i < 300; i++) {
+    const value = ((sample++ * 73) % 300) / 300;
+    const response = cpuChoice(prompt, 'hard', () => value);
+    if (response.type !== OcgResponseType.ROCK_PAPER_SCISSORS) {
+      throw new Error('CPU returned a non-RPS response.');
+    }
+    counts[response.value - 1]++;
+  }
+  assert.deepEqual(counts, [100, 100, 100]);
+});
+
+test('ROCK_PAPER_SCISSORS clamps invalid random samples to legal choices', () => {
+  const message = {
+    type: OcgMessageType.ROCK_PAPER_SCISSORS,
+    player: 0,
+  } as Parameters<typeof decision>[0];
+  const prompt = decision(message, code => String(code));
+  for (const sample of [-1, 0, 0.5, 1, Number.NaN, Number.POSITIVE_INFINITY]) {
+    const response = cpuChoice(prompt, 'hard', () => sample);
+    assert.ok(prompt.choices.some(choice => JSON.stringify(choice.response) === JSON.stringify(response)));
+  }
+});
```

**ملاحظة مراجعة:** المقطع اختبار deterministic لتوزيع عينات متساوية موزعة داخل المجال، وليس benchmark إحصائياً للـPRNG. يظل اختباراً جيداً لمنع الانحياز البنيوي إلى الخيار الأول. يجب أيضاً التحقق من أنواع `OcgResponse` على Node 24 بعد تطبيق الـDiff؛ لم يُشغّل TypeScript بعد.

**الحالة:** DIFF PROPOSAL ONLY / NOT_APPLIED / NOT_TESTED. لا ترفع إلى GitHub ولا تكتب المصدر قبل مراجعة الـDiff.

---

## الجولة #918 — تتبّع مسار CPU الفعلي من Prompt إلى Response وإعادة المحاولة

**المرجع:** الفرع `audit/engine-quality-roadmap-20261123`، المصدر `c187d95f9bf4502068afa9c9eb8917849baa128b` كما كان مثبتاً في آخر نقطة تدقيق؛ تمت إعادة جلب الملفات من الفرع في هذه الجولة، ولم يُجرَ تحقق مستقل من أن HEAD لم يتغير بعد ذلك.

**الملفات التي فُحصت:**
- `src/ocgcore/duel.ts`
- `src/ocgcore/choices.ts`
- `src/ocgcore/cpuPolicy.ts`
- `src/ocgcore/selectionOptions.ts`
- `tests/engine/choices.test.ts`

### 918.1 — مسار القرار الفعلي

في `OcgDuel.answer()`، CPU لا يمر دائماً عبر `cpuChoice()` مباشرة. المسار المتخصص يسبق الاختيار العام، ويتضمن:
- ترتيب خيارات Main Phase عبر `rankIdleChoices()`.
- فلترة/ترتيب الاستجابات الاختيارية عبر `cpuChains()` و`cpuChainScore()`.
- اختيار هجوم وهدف عبر `battleScore()`.
- اختيار Fusion target عبر `cpuFusionTarget()`.
- اختيار أهداف بعض التأثيرات عبر `cpuTargets()`.
- قرار مواد Chimeratech Overdragon عبر `cpuOverdragonMaterialResponse()`.
- ثم `cpuChoice()` كاختيار عام أو fallback.

هذا يثبت أن `cpuPolicy.ts` وحده لا يمثل كامل سياسة CPU؛ جزء كبير من التقييم والسياق موجود داخل `OcgDuel` نفسه. لذلك يجب أن تكون خريطة الاختبارات والـprompt coverage مبنية على مسار `OcgDuel.answer()` و`run()`، لا على اختبارات الدوال المساعدة فقط.

**الحالة:** `STATIC_ONLY` — تتبع مصدر، لا تشغيل مباراة أو اختبار.

### 918.2 — إعادة المحاولة لا تفقد سياق الرد النهائي تلقائياً

عند `next.retry` يمسح `run()` السياقات المؤقتة التي لا يجوز اعتبارها مقبولة (`pendingCpuAttacker`, `pendingCpuFusionMaterialTarget`, `pendingCpuEffect`, `pendingCancelledCpuAttack`). وبعد الحصول على الرد النهائي، يعيد بناء بعض هذه السياقات من الرد الذي سيُرسل فعلاً إلى Core:
- `SELECT_BATTLECMD` يحدد المهاجم من ترتيب `prompt.attacks`.
- `SELECT_IDLECMD/SELECT_ACTIVATE` و`SELECT_CHAIN` يحددان بطاقة التأثير من قائمة الـprompt.
- اختيار Fusion target لـPower Bond يُقرأ من response النهائي، لا من الاختيار المتخصص السابق الذي ربما رفضه Core.

هذا التصميم يتوافق مع المبدأ الذي وثقناه سابقاً: لا تُثبّت حالة CPU من رد رفضه Core، بل من الرد النهائي المقبول لاحقاً. لم يظهر في هذا الجزء دليل على فقدان سياق المهاجم أو Fusion target بسبب استعمال `fallback()`؛ لأن `run()` يعيد اشتقاق هذه البيانات بعد استبدال الرد.

**الحالة:** `STATIC_ONLY / NO DEFECT CONFIRMED`.

### 918.3 — fallback العام أضعف استراتيجياً، لكنه مقصود كمسار تعافٍ

`fallback()` يعيد بناء `decision()` ثم يستعمل `cpuChoice()` مباشرة، ولا يعيد تشغيل heuristics المتخصصة مثل ترتيب Idle أو Battle أو Fusion أو Chain. ويُستخدم بعد رفضات Core وفق سياسة `reply()`.

هذا يعني أن fallback يضمن محاولة إجابة قانونية من الخيارات المعروضة، لكنه قد يتخلى عن جودة القرار الاستراتيجي. هذا ليس عيب قواعد مثبتاً، بل مفاضلة تعافٍ: الأولوية بعد رفض متكرر هي إخراج رد قانوني بدل تكرار الاختيار المتخصص نفسه. المطلوب لاحقاً اختبار أن fallback لا يختار إجابة قانونية لكنها تؤدي إلى حلقة رفض متكررة أو إلى استنزاف مورد/تضحية واضحة في حالات معروفة.

**الحالة:** `STATIC_ONLY / STRATEGY-RESILIENCE TEST GAP`.

### 918.4 — حدود heuristic اختيار أهداف التأثير

`cpuTargets()` يستخدم تلميحات Core ومعلومات نص البطاقة لتحديد إن كان الاختيار إزالة/استهدافاً، ثم يقدّر قيمة الهدف بصورة مبسطة:
- الوحش المكشوف: ATK الحالي.
- الوحش المخفي: قيمة ثابتة 1200.
- غير الوحش: قيمة ثابتة 600.
- تأثير يضر الطرفين يستبعد وحشاً مكشوفاً يساوي ATK الخاص به أو يتجاوزه LP المتبقي للـCPU.

هذا التقييم لا يراعي حالياً DEF/وضع الدفاع، الحماية، المناعة، تأثيرات الاستمرارية، أهمية بطاقة السحر/الفخ، أو ما إذا كان التدمير سيحقق إزالة فعلية. ولا يكفي النص وحده لتقرير أن كل هدف يمكن إزالته. لكن لا يمكن وصف ذلك بأنه خطأ مؤكد لأن OCGCore يظل صاحب القرار القانوني، ولأن بعض تفاصيل البطاقة لا يمكن استنتاجها من هذه الدالة وحدها.

**التصنيف:** `STATIC_ONLY / STRATEGY COVERAGE GAP`، وليس `FAIL`.

**اختبارات مطلوبة:** حالات بطاقات محمية/غير قابلة للتدمير، وحوش دفاعية، أهداف مقلوبة، بطاقات سحر/فخ مؤثرة، Ring of Destruction مع LP متغيرة، واختبار أن الـCPU لا يختار هدفاً ذاتياً ضاراً إذا كان هناك هدف خصم قانوني أفضل.

### 918.5 — Chain scoring لا يساوي تقييم فاعلية السلسلة

`cpuChainScore()` يعطي أوزاناً نصية ثابتة تقريباً: Counter Trap، نص يحتوي `negate`، نوع Trap، ثم مكافآت كلمات `destroy/remove/banish` و`draw/search`. أما `cpuChains()` فيحدد نوافذ التفعيل بشروط عامة (هجوم، استدعاء، End Phase، أو وجود رابط خصم في السلسلة) مع استثناءات لبعض الحالات.

هذا يكفي لتصفية أولية لكنه لا يقيس بدقة: هل البطاقة ستبطل التأثير الحالي فعلاً؟ هل الهدف موجود وقابل للتأثر؟ هل التأثير متأخر/مشروط؟ هل سيهدر Counter Trap على تأثير غير مهم؟ هل توجد سلسلة أعلى أولوية؟

**التصنيف:** `STATIC_ONLY / STRATEGY COVERAGE GAP`. لا تعديل مقترح قبل ربط نصوص البطاقات والـCore prompt والنتيجة الفعلية في اختبارات حقيقية.

### 918.6 — ترتيب Main Phase يحتاج قياساً على سيناريوهات وليس مراجعة درجات فقط

`rankIdleChoices()` يضع درجات للعب/تفعيل/استدعاء/تغيير وضع/الدخول إلى Battle Phase. أمثلة: تفعيل Spell عادي يحصل عادة على 24، Monster activation على 14، Summon على أساس ATK/القرابين، وTime Wizard وبعض الحالات الخاصة تُخفض إلى -1000.

الدرجات محلية وليست قيمة موحدة تقيس مكسب الحالة النهائية. كما أن بعض القواعد تعتمد أسماء بطاقات أو regex في النص. لا يثبت هذا خللاً منفرداً، لكنه يوضح أن الـCPU الحالي heuristic rule-set وليس محرك بحث متعدد النقلات.

**التصنيف:** `STATIC_ONLY / STRATEGY COVERAGE GAP`.

### 918.7 — اختبارات التغطية الحالية لا تثبت جودة AI عبر أنواع الـprompts

`tests/engine/choices.test.ts` يغطي بناء بعض الردود وصحة الفهارس/الاستجابات، بما فيها RPS، SELECT_PLACE، SELECT_DISFIELD، SELECT_SUM، SELECT_COUNTER، ANNOUNCE_CARD وغيرها. لكنه لا يثبت وحده جودة القرارات المتخصصة في `OcgDuel`، ولا صحة السياسة عبر مجموعات بطاقات متعددة.

الاختبارات المطلوبة التالية:
1. مصفوفة لكل نوع `OcgMessageType` توضح: هل له قرار متخصص، أم generic choice، أم UI human-only، وهل توجد حالة اختبار.
2. اختبارات وحدة لكل heuristic مع حالات حدية وبيانات غير مكتملة.
3. اختبارات OCGCore فعلية لكل عائلة قرارات، تتحقق من قبول الرد ثم من حالة اللوحة الناتجة، لا من شكل الرد فقط.
4. مباريات متكررة ببذور ثابتة عبر تشكيلات Deck مختلفة، وقياس: أخطاء Core، الرفض وإعادة المحاولة، فرص الهجوم الفائتة، التفعيلات الضارة، والقرابين/المواد غير الضرورية.
5. مقارنة Easy/Normal/Hard مع نفس seed ونفس الحالة لإثبات اختلاف السلوك دون اختلاف قانونية الردود.

**الحالة:** `NOT_RUN` — لم تُشغّل أي اختبارات في هذه الجولة.

### 918.8 — خلاصة الجولة

- `PASS` على مستوى تتبع تدفق المصدر: تم تحديد المسار المتخصص، fallback، وإعادة بناء السياق من الرد النهائي.
- `NOT_RUN`: لا توجد نتائج تنفيذ أو OCGCore runtime جديدة.
- `STATIC_ONLY`: تم تحديد فجوات استراتيجية في تقييم الأهداف والسلاسل وترتيب Main Phase.
- `NO SOURCE CHANGES`: لم يتم تعديل ملفات المشروع أو إنشاء commit أو push.
- تبقى معالجة RPS من Diff #917A اقتراحاً فقط حتى الآن؛ لم يُطبّق ولم يُختبر.

### 918.9 — وضع الملف الرئيسي داخل المستودع

طلب المستخدم أن يكون هذا الملف سجل التدقيق الوحيد داخل المشروع، بشرط أن يوثق كل شيء بلا نقص. هذا الشرط **غير متحقق حالياً**: توجد فجوات تاريخية في جرد المراحل، ولا توجد إعادة تدقيق مستقلة لكل commit أو كل نقطة محادثة، كما أن أجزاء من التقرير مبنية على مراجعة ساكنة/ملخصات سابقة لا على أدلة تنفيذ قابلة لإعادة الإنتاج.

لذلك لا يجوز حذف/إخفاء ملفات HANDOFF أو تقارير المراحل الأخرى الآن، ولا يصح وصف هذا الملف بأنه يغطي كل شيء بلا نقص. كذلك لم يُرفع هذا الملف إلى GitHub في هذه الجولة: أداة GitHub المتاحة تقبل نص الملف ضمن الطلب ولا توفر مساراً مباشراً لتمرير ملف `/mnt/data` المحلي كـpayload؛ لم أستخدم نصاً مختصراً أو placeholder بدلاً من محتوى الملف الكامل، ولم أجرِ أي كتابة ناقصة في المستودع.

الملف المحلي الحالي هو المصدر الرئيسي الجاري تحديثه، ويجب قبل جعله الملف الوحيد إجراء جرد فعلي لكل ملفات `AUDIT/` وتقارير المراحل والـhandoff، وربط كل مرحلة/commit/محادثة/اختبار بمعرف أو hash ودليل، ونقل المحتوى الذي لا يزال ذا قيمة، ثم إظهار قائمة الملفات التي ستبقى/تُدمج/تُحذف مع diff قبل أي حذف. بعد ذلك فقط يمكن اعتماد ملف واحد بوصفه master audit.

---

## الجولة #919 — نشر النسخة الرئيسية في المستودع والتحقق منها

- أُضيفت النسخة الكاملة من هذا السجل إلى `AUDIT/MASTER_AUDIT.md` على الفرع `audit/engine-quality-roadmap-20261123`.
- Commit الإضافة: `3a0ab4a32107d2520250b48a47258fe1eb4ee05f`.
- Blob SHA للملف كما أعاده GitHub بعد إعادة الجلب: `b16144c6e74e90dd6cbeeef9867f406579dfff71`.
- أعادت قراءة GitHub الملف بـ141,998 حرفاً و1,828 سطراً؛ وتأكد وجود الجولة #918 ومقترح #917A ونهاية القسم #918.9.
- HEAD الفرع بعد الإضافة: `3a0ab4a32107d2520250b48a47258fe1eb4ee05f`.
- نطاق التغيير: ملف توثيق جديد فقط؛ لا تغييرات مصدر، ولا اختبارات، ولا دمج، ولا تعديل `main`.
- لم يُحذف أي ملف تدقيق سابق. سبب الإبقاء: لا يزال شرط «تغطية كل شيء بلا نقص» غير محقق، ويجب جرد التقارير والـhandoff والملاحظات القديمة وربطها قبل أي توحيد/حذف.
- حالة التحقق: `PASS` لنشر الملف وإعادة جلبه من GitHub؛ `NOT_RUN` لاختبارات المشروع؛ `BLOCKED` لتوحيد السجلات في ملف وحيد حتى اكتمال جرد المحتوى التاريخي.

---

## الجولة #920 — انحياز كسر التعادل في Hard CPU أوسع من RPS

**المصدر:** `src/ocgcore/cpuPolicy.ts` (`chooseScoredCpuChoice`) و`src/ocgcore/choices.ts` و`tests/engine/cpuPolicy.test.ts` و`tests/engine/choices.test.ts` على الفرع بعد نشر سجل التدقيق، مع ملاحظة أن كود المصدر لم يتغير في commit التوثيق.

### 920.1 — السلوك المثبت

`chooseScoredCpuChoice()` يبدأ بـ`bestScore = -Infinity` ويستبدل `best` فقط إذا كانت `score > bestScore`. عند تساوي الدرجات يحتفظ بالخيار الأول. وبما أن `cpuScore()` لا يستهلك العشوائية في مستوى `hard` (سعة الضوضاء صفر)، فإن التعادل في Hard لا يُكسر عشوائياً.

هذا لا يقتصر على RPS:
- `ROCK_PAPER_SCISSORS`: الخيارات الثلاثة تُضاف بالترتيب Rock ثم Paper ثم Scissors وبدرجة افتراضية 0؛ لذلك يختار Hard Rock دائماً.
- `SELECT_OPTION`: الخيارات تضيف بدرجة افتراضية 0؛ عند تعادلها يختار Hard أول عنصر. عند اختيار وجه العملة تكون Heads أولاً وTails ثانياً.
- `ANNOUNCE_ATTRIB` و`ANNOUNCE_RACE`: إذا تساوت درجات الخيارات المعروضة، يُفضّل Hard أول قيمة في ترتيب القائمة.
- أي prompt آخر يصل إلى `chooseScoredCpuChoice()` مع عدة خيارات متعادلة يتأثر بالترتيب نفسه.

`tests/engine/cpuPolicy.test.ts` يختبر أن Hard يختار أعلى درجة، لكنه لا يختبر التعادل. واختبار RPS في `tests/engine/choices.test.ts` يتحقق من قانونية الرد فقط، ولا يتحقق من توزيع الاختيارات. لذلك لا يوجد في الاختبارات الحالية ما يكشف هذا الانحياز.

**التصنيف:** `STATIC_ONLY / CONFIRMED TIE-ORDER BIAS`.

### 920.2 — الإصلاح الأوسع المقترح (لم يُطبّق)

بدلاً من إضافة فرع خاص بـRPS داخل `cpuChoice()`، الأفضل إصلاح قاعدة الاختيار العامة في `chooseScoredCpuChoice()`:

```diff
 export function chooseScoredCpuChoice<T>(
   choices: readonly ScoredCpuChoice<T>[], difficulty: Difficulty, random: () => number,
 ): T | undefined {
-  let best: ScoredCpuChoice<T> | undefined;
   let bestScore = -Infinity;
+  const best: T[] = [];
   for (const choice of choices) {
     const score = cpuScore(choice.score, difficulty, random);
-    if (score > bestScore) { best = choice; bestScore = score; }
+    if (score > bestScore) {
+      bestScore = score;
+      best.length = 0;
+      best.push(choice.value);
+    } else if (score === bestScore) {
+      best.push(choice.value);
+    }
   }
-  return best?.value;
+  if (best.length === 0) return undefined;
+  if (best.length === 1) return best[0];
+  const sample = random();
+  const bounded = Number.isFinite(sample) ? Math.max(0, Math.min(0.999999999, sample)) : 0.5;
+  return best[Math.floor(bounded * best.length)];
 }
```

هذه الصيغة:
- لا تختار خياراً أقل من أعلى درجة.
- تستخدم RNG الخاص بالمبارزة لكسر التعادل، فيبقى السلوك قابلاً لإعادة الإنتاج عند تساوي البذور.
- لا تستهلك عشوائية إضافية عندما يكون هناك فائز وحيد.
- تحل RPS وقرارات التعادل الأخرى من نقطة واحدة.
- في Normal/Easy يستمر noise الحالي أولاً، ثم يُكسر أي تعادل متبقٍ.

ملاحظة مراجعة: يجب اختبار حالة كل الدرجات `-Infinity` أو القيم غير الصالحة قبل اعتماد diff؛ الصيغة أعلاه تُرجع undefined إذا لم تُسجّل أي قيمة أفضل من `-Infinity`. يمكن جعل أول خيار صالح نقطة بداية صريحة إذا ظهر أن `-Infinity` قيمة مشروعة في أي prompt. لا نفترض أن هذه الحالة مستحيلة دون فحص مصادر الدرجات.

### 920.3 — الاختبارات المطلوبة قبل التطبيق

1. Hard مع درجات `[100, 100, 0]` لا يختار إلا أحد أول خيارين.
2. 300 عينة متساوية الدرجات وبذور/عينات حتمية تغطي كل خيار بالتساوي عند تصميم عينة دورية مناسبة.
3. RPS: 300 استدعاء `cpuChoice()` مع عينات seeded تغطي Rock/Paper/Scissors بالتساوي، لا مجرد تحقق أن الرد قانوني.
4. `SELECT_OPTION` مع Heads/Tails يثبت غياب انحياز ترتيب ثابت.
5. Hard مع فائز وحيد لا يستهلك `random()`، حفاظاً على تسلسل البذرة في الحالات غير المتعادلة.
6. Normal/Easy: تأكد أن كسر التعادل لا يسمح بخيار درجته أقل من الأعلى بعد noise.
7. قيم `NaN` و`Infinity` و`-Infinity` في درجات الخيارات، مع تحديد سياسة صريحة لها.

**الحالة:** `PROPOSED DIFF / NOT APPLIED / NOT TESTED`.

### 920.4 — العلاقة مع #917A

مقترح #917A كان إصلاحاً خاصاً بـRPS. مقترح #920 أوسع ويعالج السبب الجذري في `chooseScoredCpuChoice()`؛ إذا اجتاز مراجعة الحالات الحدية والاختبارات، يصبح الإصلاح العام بديلاً عن فرع RPS الخاص، ويمكن الإبقاء على اختبار RPS كاختبار تكاملي يثبت التوزيع عبر المسار الحقيقي.

### 920.5 — نتيجة الجولة

- `PASS` مراجعة ساكنة: ثبت انحياز أول خيار عند التعادل في Hard.
- `NOT_RUN`: لم تُشغّل اختبارات.
- `NO SOURCE CHANGES`: لا تعديل في `cpuPolicy.ts` أو `choices.ts`.
- التالي: تدقيق قيم الدرجات غير المنتهية/غير الرقمية ومراجعة كل مستهلك لـ`chooseScoredCpuChoice()` قبل اعتماد الإصلاح العام، ثم استكمال مصفوفة الـprompt coverage.

---

## الجولة #921 — مزامنة آخر نتيجة تدقيق مع نسخة GitHub

- أُضيفت نتائج الجولة #920 إلى `AUDIT/MASTER_AUDIT.md` على فرع التدقيق نفسه.
- Commit تحديث التوثيق: `d1c14324f50a73cca570581e084e434e00ccc1c8`.
- Blob SHA بعد التحديث: `b19328e537727e6c44e4d7f89b91ae9b5710decc`.
- إعادة الجلب من GitHub أكدت 147,378 حرفاً و1,924 سطراً ووجود الجولتين #919 و#920.
- HEAD الفرع يطابق commit التوثيق `d1c14324f50a73cca570581e084e434e00ccc1c8`.
- لم تتغير ملفات المصدر ولم تُشغّل اختبارات. الحالة: `PASS` لمزامنة التوثيق والتحقق منه؛ `NOT_RUN` للاختبارات.

---

## الجولة #922 — تحديد نطاق إصلاح التعادل: توجد مسارات متخصصة لا تستخدم chooseScoredCpuChoice

**الملف:** `src/ocgcore/duel.ts` على الفرع نفسه.

تصحيح نطاق مهم على مقترح #920: إصلاح `chooseScoredCpuChoice()` يعالج الاستدعاءات التي تمر عبر هذه الدالة، لكنه لا يعالج كل قرارات CPU؛ لأن بعض المسارات تبني قائمة مرتبة بنفسها باستخدام `Array.sort()` بعد `cpuScore()`.

المسارات التي ثبتت بالمصدر:
- `cpuFusionTarget()` يحسب درجة كل Fusion target ثم يرتب تنازلياً عبر `sort((a,b) => b.score-a.score)`.
- `cpuTargets()` يحسب قيمة كل هدف ثم يرتب القائمة بالطريقة نفسها.
- `SELECT_BATTLECMD` يبني قائمة هجمات/أهداف ثم يرتبها تنازلياً ويأخذ `attacks[0]`.

في Hard، `cpuScore()` يعيد الدرجة الأصلية دون استهلاك العشوائية؛ لذلك عند تساوي الدرجات يحافظ `sort()` المستقر على ترتيب الإدخال، ويُختار غالباً أول هدف/موقع في ترتيب Core. هذه حالات مستقلة عن RPS وعن `chooseScoredCpuChoice()`.

**التصنيف:** `STATIC_ONLY / CONFIRMED ORDER-BASED TIE BIAS` في المسارات الثلاثة. لا يثبت ذلك أن الاختيار الأول خاطئ استراتيجياً في كل حالة؛ لكنه يثبت أن التعادل لا يُكسر عشوائياً.

### 922.1 — تصميم إصلاح شامل أفضل من إصلاح موضعي

قبل تنفيذ #920 وحده، ينبغي توحيد آلية ترتيب الخيارات في دالة مشتركة، مثلاً `rankScoredCpuChoices()`:
1. تحسب درجة CPU مرة واحدة لكل عنصر، مع تطبيق noise الحالي لـNormal/Easy.
2. ترتب مجموعات الدرجات من الأعلى إلى الأدنى.
3. تخلط العناصر داخل مجموعة الدرجة المتساوية فقط باستخدام `cpuRandom` (Fisher–Yates، خارج comparator الخاص بـsort).
4. ترجع الترتيب كاملاً حتى تستطيع `cpuTargets()` تجربة أحجام اختيار متعددة وفق `valid()`، ويستطيع `cpuFusionTarget()` تخطي الأهداف غير القانونية، ويأخذ مسار Battle أول نتيجة.
5. تجعل `chooseScoredCpuChoice()` مجرد واجهة ترجع أول عنصر من الترتيب، وبذلك تشترك المسارات العامة والمتخصصة في سياسة التعادل نفسها.

يجب الحفاظ على ترتيب التقييمات المختلفة وعدم السماح للعشوائية بتجاوز أعلى درجة. ولا ينبغي تمرير RNG داخل comparator لأن ذلك قد يجعل المقارنة غير متعدية وغير مستقرة.

### 922.2 — اختبارات لازمة

- عدة أهداف متساوية في ATK/القيمة، مع بذرة ثابتة: نفس النتيجة عند إعادة التشغيل، لكن لا ينحاز كل Hard إلى الفهرس الأول عبر مجموعة البذور.
- أهداف Fusion متساوية التقييم مع هدف أعلى تقييماً: الأعلى يبقى أولاً دائماً، والتعادل داخل المجموعة العليا فقط يتنوع.
- هجمات متعددة متساوية التقييم: التوزيع بين المهاجمين/الأهداف لا يتبع ترتيب Core دائماً.
- `cpuTargets()` عند تعذر صلاحية أول مجموعة/ترتيب: يستمر في تجربة الاختيارات القانونية من الترتيب المشترك دون كسر شروط `valid()`.
- Normal/Easy: لا تتغير درجات noise أو عدد مرات استهلاك RNG إلا وفق عقد موثق واختبارات seeded.

**الحالة:** `PROPOSED ARCHITECTURE / NOT APPLIED / NOT TESTED`. هذا يوسّع #920، ويمنع اعتبار إصلاح `chooseScoredCpuChoice()` وحده حلاً شاملاً لانحياز التعادل.

---

## الجولة #923 — التحقق من نشر تحليل انحياز التعادل المتخصص

- نُشرت الجولة #922 في `AUDIT/MASTER_AUDIT.md` على فرع `audit/engine-quality-roadmap-20261123`.
- Commit التوثيق: `c18344e6b7b6ac892e2edd7235281fb9f1d33916`.
- Blob SHA: `bb7b539da985e0f23be6ea6f491badc175021143`.
- إعادة جلب GitHub أكدت 150,608 حرفاً و1,973 سطراً ووجود الجولة #922.
- HEAD الفرع يطابق commit أعلاه. لا source edits ولا اختبارات ولا دمج.
- الحالة: `PASS` لنشر ومزامنة التوثيق؛ `NOT_RUN` للاختبارات.

---

# الجولة #924 — إعادة التحقق من عيوب تقرير 21 نوفمبر DEF-01 إلى DEF-05 وربطها بتشغيل حالي

**مرجع المصدر:** فرع `audit/engine-quality-roadmap-20261123`، مصدر اللعبة عند `c187d95f9bf4502068afa9c9eb8917849baa128b`، مع commits توثيقية لاحقة فقط في `AUDIT/MASTER_AUDIT.md`.

## 924.1 — DEF-01: Trigger مقيد بمنطقة المصدر

- المصدر الحالي: `src/engine/duel.ts`، الدالة `canTrigger()` تتحقق من `eff.from` مقابل `t.card.zone` الحالية قبل تفعيل Trigger.
- الاختبارات الحالية: `tests/cards/online.test.ts`، حالتا Burning Algae: لا يحل Trigger المقيد بالمقبرة بعد انتقال البطاقة إلى اليد، ويحل إذا بقيت في المقبرة.
- سجل CI #819 يحتوي نجاح الاختبار الأول صراحةً، ونجاح وحدة الاختبارات كلها.
- الحكم: `CLOSED / SOURCE + REGRESSION TEST + CURRENT UNIT PASS` ضمن حدود المحرك TypeScript القديم. لا نعمم هذا الاختبار على OCGCore Lua أو كل Trigger.

## 924.2 — DEF-02: فقدان هدف Equip عند مغادرة الحقل

- المصدر الحالي: `resetFieldState()` يحفظ `c.equipTo` في `c.data.eqTo` قبل تصفير المرجع.
- الاختبار الحالي: `tests/cards/online.test.ts`، اختبار Amplifier/Jinzo يثبت `equip.last.eqTo` ثم يثبت انتقال Jinzo إلى المقبرة عند مغادرة Amplifier.
- سجل CI #819 يحتوي نجاح الاختبار صراحةً.
- الحكم: `CLOSED / SOURCE + REGRESSION TEST + CURRENT UNIT PASS` لسيناريو Equip المحدد.

## 924.3 — DEF-03: Fusion/Ritual الملغى لا يُعد Properly Summoned

- المصدر الحالي: `summonNegationWindow()` لا يثبت `properly = true` إلا بعد فحص `ev.negated` والعودة المبكرة عند الإلغاء.
- الاختبارات الحالية في `tests/cards/effects2.test.ts`: Fusion الملغى لا يمكن إحياؤه، Fusion الناجح يثبت Properly بعد نافذة الإلغاء، وRitual الملغى يبقى `properly=false` وغير قابل للإحياء.
- سجل CI #819 يحتوي نجاح هذه الاختبارات صراحةً ضمن 863 Unit tests.
- الحكم: `CLOSED / SOURCE + POSITIVE/NEGATIVE REGRESSION TESTS + CURRENT UNIT PASS`.

## 924.4 — DEF-04: معرف بطاقة محفوظ مجهول يكسر فرز المجموعة وعدّها

- المصدر الحالي: `src/data/decks.ts`؛ `sortDeckIds()` يرتب المعرفات المعروفة أولاً ويحتفظ بالمجهول، و`countDeckKind()` لا يفترض وجود تعريف لكل ID، و`validateDeck()` يصدر خطأ Unknown card.
- الاختبار الحالي: `tests/engine/decks.test.ts`، `unknown saved card IDs remain repairable and do not break deck sorting or counts`.
- سجل CI #819 يحتوي نجاح الاختبار صراحةً.
- الحد: لا يوجد في هذا الدليل اختبار Browser يثبت عرض Tile المجهول وإصلاحه باللمس. هذا الجانب يبقى ضمن UI المؤجل.
- الحكم: `CLOSED / DATA LOGIC + UNIT REGRESSION`; `UI_VISUAL_REPAIR = NOT_RUN`.

## 924.5 — DEF-05: وثائق Lobby لا تطابق ثوابت التنفيذ

- المصدر الحالي: `src/multiplayer/lobby.ts` يجمع `HEARTBEAT_MS=60000`, `EXPIRE_MS=150000`, `MAX_AGE_S=120`, `MAX_PEERS=1000`.
- الاختبار الحالي: `tests/engine/lobbyDocs.test.ts` يقرأ الثوابت والوثيقة `docs/MULTIPLAYER.md` ويقارن heartbeat/expiry/peer cap/age.
- سجل CI #819 يحتوي نجاح الاختبار صراحةً.
- الحد: اتساق الوثيقة لا يثبت Relay عام أو اتصال Nostr حي.
- الحكم: `CLOSED / DOC-CODE CONSISTENCY TEST`; `PUBLIC RELAY = NOT_RUN`.

## 924.6 — عيب المرحلة 16: مستوى الصعوبة لا يصل إلى CPU في OCGCore الحي

- تقرير `AUDIT_PHASE25.md` يثبت أن العيب عولج مصدرياً في المرحلة 25.
- المصدر الحالي: `src/scenes/DuelScene.ts` يمرر `duelCpuDifficulties(d.level, ...)` إلى `OcgDuel`; و`src/ocgcore/duel.ts` يستقبل tuple `cpuDifficulty` ويستخدمه في مسارات CPU؛ `src/ocgcore/cpuPolicy.ts` يحدد الضوضاء حسب Easy/Normal/Hard.
- الاختبارات الحالية: `tests/engine/cpuPolicy.test.ts`، ومنها اختيار Hard لأعلى score، وتفاوت Normal/Easy، والتحقق من قانونية selection، وتمرير الصعوبة إلى مقعد CPU فقط. سجل CI #819 يثبت نجاح اختبار `local duels apply the selected difficulty only to the CPU seat`.
- تشغيل OCGCore Integration في #819 اجتاز 148/148، لكن CPU benchmark المستقل أُلغي مع بقية الخطوات اللاحقة. لذلك الربط الفعلي واختبارات بعض السياسات ناجحة، أما معايرة توازن المستويات/نسب الفوز الحالية فليست معتمدة من هذا التشغيل.
- الحكم: `SOURCE FIX + CURRENT UNIT/INTEGRATION PASS`; `BALANCE CALIBRATION = NOT_RUN`.

## 924.7 — نتيجة الجولة

- DEF-01 إلى DEF-05 لها اختبارات Regression موجودة، وكلها ظهرت ناجحة في Unit run #819 على PR merge checkout.
- إصلاح ربط صعوبة CPU موجود ومغطى باختبارات الوحدة، مع نجاح OCGCore Integration الحالي؛ benchmark المستقل لم يكتمل.
- لا مصدر edits في هذه الجولة. لا تعني هذه النتيجة إغلاق كل عيوب المراحل 0–48 أو كل قوانين البطاقات.

---

# الجولة #925 — تصحيح سجل CI #819 وإعادة ربط إخفاقات التشغيلات القديمة بالأدلة الحالية

## 925.1 — هوية commit الذي اختبره CI #819

- Run ID: `47150811993`؛ Job ID: `144411427573`؛ Workflow conclusion: `CANCELLED`.
- سجل Checkout يثبت أن GitHub Actions اختار PR merge commit `15ca16cab14a0278d97a0c41dbc824fd3dbec1d1`، وهو merge لـ`c187d95f9bf4502068afa9c9eb8917849baa128b` داخل base `dea523b07dc69c222358606f8c5887d98094d956`.
- بيئة التشغيل: Node `v24.22.3`، npm `11.19.1`؛ `npm ci` أضاف 58 حزمة، و`npm audit` ضمن التثبيت أظهر صفر vulnerabilities وقتها.
- `prepare:ocgcore` نجح وأنتج 3,343 CDB rows و2,683 scripts.
- `npm run test:unit`: **863/863 PASS**, 0 fail/cancel/skip.
- `npm run check`: 60 duels OK، P0=34، P1=26، Draw=0، متوسط 12.7 دور.
- `npm run test:integration`: **148/148 PASS**, 0 fail/cancel/skip.
- Fuzz بدأ فعلياً (`npm run fuzz:ocgcore -- 100 20261123`) ثم أُلغي عند 17:12:52 UTC. CPU benchmark، Production build، Browser E2E، image loader browser regression، Worker Relay، Manifest، Message Matrix لم تعمل في هذا التشغيل لأنها `skipped`.
- Artifact upload نجح لكنه 919 bytes فقط، ولا يمثل نجاح Manifest أو Matrix اللتين تم تخطيهما.
- الحكم الصحيح: `CANCELLED / PARTIAL PASS`. لا نصف #819 بأنه Full PASS.

## 925.2 — تصحيح مهم لعدد اختبارات Integration

أي ملخص سابق يذكر 141 Integration tests لهذا التشغيل يُصحح هنا: السجل الكامل للـJob يثبت **148 tests / 148 pass / 0 fail**. العدد 863 Unit tests و60 self-check duels.

## 925.3 — هل تغيّر المصدر بعد آخر Full PASS تاريخي؟

مقارنة GitHub بين `47f55995790cafb8bff18c40c771a35180eca13b` و`c187d95f9bf4502068afa9c9eb8917849baa128b` أظهرت 56 commits إضافية، لكن الملفات المتغيرة على مستوى source/test كانت محصورة في:

- `src/engine/debug.ts` — 4 additions.
- `src/ocgcore/duel.ts` — 84 additions / 18 deletions.
- `src/ocgcore/session.ts` — 6 additions.
- `tests/integration/ocgcore.test.ts` — 720 additions / 1 deletion.
- `AUDIT/HANDOFF_LATEST.md` — ملف توثيق مضاف.

لم تتغير ملفات `scripts/cardManifest.ts` أو `scripts/ocgMessageMatrix.ts` أو `package.json` أو `package-lock.json` في هذه المقارنة. وبذلك:

- نجاح Manifest/Matrix التاريخي على `47f5599` ما زال مفيداً لأن أدواتهما والاعتماديات لم تتغير في هذه الفترة، لكنه ليس إعادة تشغيل على HEAD الحالي.
- بناء Production على `47f5599` تاريخي؛ تغيّرت بعده ملفات source أعلاه، وBuild على #819 تخطّي، لذلك `CURRENT BUILD = NOT_RUN`.
- Fuzz التاريخي نجح في تشغيلات سابقة، لكن Fuzz على التغييرات اللاحقة في `duel.ts` لم يكتمل في #819، لذلك `CURRENT FUZZ = CANCELLED/NOT_RUN`.
- OCGCore Integration الحالي على PR merge checkout نجح 148/148، ويشمل اختبارات Panther Warrior وVolcanic Shell وPower Bond/Overdragon وRetry.

## 925.4 — مصفوفة إعادة تصنيف أشهر إخفاقات CI القديمة

| CI / المجموعة | سبب/تصنيف الإخفاق التاريخي | الدليل اللاحق | الحكم الآن |
|---|---|---|---|
| #1–#2 | نصوص ar/id ناقصة وبيانات duel bundle غير مولدة | Unit #819 يثبت اختبارات ar/id؛ و`prepare:ocgcore` ولّد bundle بنجاح | `HISTORICALLY RESOLVED`; لا تعمم على كل تغطية نصوص البطاقات؛ Fireball Token gap ما زال استثناءً معلناً |
| #14 | Driver افترض Prompt zones/chronology غير الفعلية | تصحيحات Drivers لاحقة ونجاح Integration gates التاريخية والحالية | `HARNESS ISSUE HISTORICALLY ADDRESSED`; لا يوجد هنا إثبات أن كل افتراض Prompt قديم أُعيد اختباره منفرداً |
| #23/#25/#32/#38/#79 | أخطاء في مولد Manifest/Message Matrix (scriptCode/runtimeToken/syntax) | بوابات Manifest/Matrix اجتازت Full CI تاريخياً؛ scripts لم تتغير بين #47f وc187 | `HISTORICALLY RESOLVED`; إعادة تشغيل على c187 لم تحدث في #819 |
| #130 | TypeScript build error في `debug.ts` بسبب `opponentHand` | Builds كاملة لاحقة نجحت حتى #767؛ لكن source تغيّر بعد #767 وBuild #819 skipped | `HISTORICALLY RESOLVED`; `CURRENT BUILD = NOT_RUN` |
| #248 | Driver توقع snapshot وسيطة غير موجودة في batch Core | تعديل Driver في #249 ثم نجاح Integration لاحق | `HARNESS ASSUMPTION CORRECTED`; لا يُصنف Core bug |
| #255 | Fixture استخدم Blue-Eyes passcode نفسه في deck filler | استبدال fixture في #256 ونجاح Integration لاحق | `FIXTURE CORRECTED`; لا يُصنف Core bug |
| #365 | CPU أنفق Volcanic Shell عند LP floor | Regression حيّ موجود حالياً، ونجح في Integration #819: low LP يحتفظ بـ1500، high LP يدفع 500، دون rejected answers | `CLOSED FOR TESTED SCENARIO` |
| #393 | Fuzz رصد chain/field snapshot differences | تطورت المقارنة لتفصل active links عن retained raw history؛ Full Fuzz تاريخي لاحق 100/100 و0 gated mismatch | `HISTORICALLY RESOLVED/RECLASSIFIED`; Fuzz بعد تغييرات c187 أُلغي في #819 |
| #443 | بطاقة fixture غير موجودة في CDB | استبدال fixture ببطاقة موجودة في #444 ونجاح #464 وما بعده | `FIXTURE CORRECTED` |
| #448 | Assertion افترض عدم وجود null في Snapshot slots | null-safe filtering في #449 ونجاح CI لاحق | `HARNESS CORRECTED` |
| #453–#463 | Driver chronology / SELECT_PLACE / SELECT_POSITION / opening draw | CI #464 نجح بعد مواءمة الـDrivers؛ Integration #819 نجح 148/148 | `HISTORICALLY ADDRESSED`; التغطية تبقى محددة بالسيناريوهات الموجودة |

**حدود هذه المصفوفة:** لا تعني أن جميع 156 تشغيل failure تاريخي قُرئت Logs الخاصة بها سطراً بسطر أو أن أسبابها الجذرية كلها حُسمت. سجل phase ledger يثبت تصنيف خطوة الفشل لكل 156؛ أما السبب الجذري التفصيلي فمتوفر لأمثلة مختارة فقط. أي تشغيل غير محلل يبقى `UNKNOWN / REQUIRES_LOG_REVIEW`، لا يُعلن إصلاحه بالتخمين.

---

# الجولة #926 — إعادة فحص المخاطر المفتوحة من المراحل 21–23 على المصدر الحالي

## 926.1 — بصمة بيانات OCGCore والحزمة المصغرة

- `scripts/prepare-ocgcore.mjs` يبصم مصدر script/database/locale revisions، ومدخلات الـlocal checkouts الفعلية عند تمريرها، وملف التحضير نفسه و`contentFingerprint.mjs` وسياق Node/schema.
- `scripts/trim-ocgcore.ts` يبصم `data.json.gz` وrevision stamp وملف trim وhelpers وهوية WASM، وجميع ملفات TypeScript داخل `src/ocgcore`, `src/data`, `src/i18n`.
- `tests/engine/contentFingerprint.test.ts` يغطي الثبات، وتغيير المحتوى مع ثبات الحجم/mtime، وتغيير السياق/قائمة المدخلات.
- تجهيز البيانات نجح في #819، واختبار content fingerprint داخل Unit suite الناجحة.
- الحكم: `CLOSED AT SOURCE + UNIT + PREPARE STEP`; لا نثبت من ذلك سلامة كل cache invalidation في كل نظام تشغيل أو local override محتمل.

## 926.2 — ذاكرة الصور / خريطة painted القديمة

- لا يظهر في loader الحالي اعتماد على خريطة Data URL غير محدودة بالصيغة القديمة.
- `src/ui/cardTextureCache.ts` يحتوي `PinnedLruTextureCache` بحد بايتات، وpin/unpin للصور الحية، وإخلاء أقدم texture غير مثبتة أولاً.
- `src/ui/cardLoader.ts` يستخدم السياسة ذات حدود ذاكرة متكيفة (12/32/64 MiB) وحدود توازي، مع تحرير texture lifecycle.
- `tests/engine/cardTextureCache.test.ts` يغطي 2GB policy، fallback عند غياب `deviceMemory`، LRU، pinning، وتجاوز الحد أثناء pin ثم الإخلاء بعد release. Unit #819 نجح.
- الحكم: `SOURCE + UNIT PASS`; لا قياس heap/GPU فعلي ولا Android device benchmark. الحد يقدّر ذاكرة texture وليس كل ذاكرة المتصفح.

## 926.3 — timeout fallback والتنظيف

- `src/fetchWithTimeout.ts` يستخدم `AbortController` ومؤقتاً يُزال في `finally`، ويزيل listener الخاص بإلغاء المستدعي.
- `fetchAndReadWithTimeout()` يبقي المهلة فعالة خلال قراءة جسم الاستجابة، لا حتى وصول headers فقط.
- `tests/engine/fetchWithTimeout.test.ts` يغطي abort عند تجاوز المهلة، إزالة المؤقت عند النجاح المبكر، forward/cleanup لإلغاء المستدعي، تعليق body، وإلغاء قراءة body.
- Unit #819 نجح؛ الحكم `CLOSED FOR THIS HELPER`. أي مؤقت آخر مستقل يجب أن يراجع منفصلاً.

## 926.4 — تدوير الجهاز والتخطيط

- `src/scenes/DuelScene.ts` يحدد `this.portrait = portraitScreen(this)` عند إنشاء المشهد ويطبق `applyLayout()` مرة واحدة.
- تعليق المصدر يصرح بأن تدوير الهاتف أثناء المبارزة يعيد ملاءمة الكاميرا فقط؛ لا يعيد بناء تخطيط Portrait/Landscape.
- توجد عدة مستمعات resize لعناصر/حوارات محددة، لكنها لا تعيد قرار `this.portrait` العام.
- الحكم: `KNOWN LIMITATION / DEFERRED BY USER` مع UI/APK؛ لا نسجلها كإصلاح.

## 926.5 — تمرير القوائم باللمس

- `src/ui/theme.ts` يطبق `onTouchScrollIn()` على القوائم الطويلة والـpiles، بما فيها تمرير بالإصبع داخل المنطقة.
- `tests/engine/touchScroll.test.ts` يغطي slop، رفض الحركة الأفقية، pointer IDs، touch cancel/outside release، وتنظيف المستمعات.
- Unit #819 نجح. الحكم `SOURCE + UNIT PASS`; اختبار جهاز حقيقي/Browser لمس شامل `NOT_RUN` ومؤجل ضمن UI.

## 926.6 — دورة حياة شاشة Lobby عند الخلفية

- `src/scenes/DuelScene.ts` يربط `visibilitychange`, `pagehide/pageshow`, `freeze/resume` لإيقاف/استئناف network أثناء المبارزة متعددة اللاعبين.
- `src/app/screens/lobby.ts` لا يحتوي listener مماثلاً؛ `watchRelays()` يواصل جدولة `relayTimer` كل ثانيتين حتى إغلاق الشاشة، ولا يوجد مسار واضح عند عودة الصفحة يعيد تهيئة relay subscription أو announce.
- هذا منفصل عن معالجة active duel، ولا يغطيه اختبار `DuelScene`.
- الحكم: `STATIC_ONLY / OPEN`; يلزم تحديد عقد suspend/resume للـLobby واختبار إخفاء/إظهار الصفحة مع انقطاع relay وتأخر الرسائل قبل إصلاحه.

## 926.7 — YouTube IFrame API timeout/error

- `src/app/music.ts` الحالي يحتوي `script.onerror`، ومهلة 15 ثانية، ودالة cleanup تمسح المهلة وتزيل host/script عند الفشل، كما يرفض إذا لم يظهر `YT.Player`.
- لذلك عيب الانتظار الأبدي المسجل في المرحلة 23 يبدو معالجاً مصدرياً.
- لا يوجد في هذه الجولة Browser run يثبت فشل الشبكة/حظر YouTube؛ `music.ts` لم يُختبر في CI #819 كـE2E.
- الحكم: `SOURCE FIX`; `BROWSER NETWORK FAILURE TEST = NOT_RUN`.

## 926.8 — Vite / الاعتماديات

- `package.json` و`package-lock.json` يثبتان Vite `8.3.8`، وليس النسخة القديمة `5.4.11` التي ظهرت في التقرير التاريخي.
- التثبيت في #819 نجح على Node 24.22.3 وأظهر `npm audit` صفر vulnerabilities وقت التشغيل.
- Production build في #819 تم تخطيه؛ Full build تاريخي على #767 نجح مع lockfile نفسه، لكن source تغيّر بعده.
- الحكم: `DEPENDENCY UPGRADE + INSTALL PASS`; `CURRENT PRODUCTION BUILD = NOT_RUN`.

## 926.9 — Coverage report stale / missing source catalog

- الملف المتتبع `coverage/effects.json` يحمل `generated=2026-11-09T12:23:45.575Z`، وبالتالي هو snapshot قديم ولا يجوز استخدام summary داخله كحقيقة حالية.
- `scripts/coverage.ts` الحالي يعيد حساب التغطية من `YGO_CATALOG`, `CARDS`, tests, smoke/fuzz evidence، لكنه يشترط `game-data/online-cards.json` عبر `readRequiredOnlineCatalog()`.
- `game-data/online-cards.json` غير موجود في شجرة الفرع الحالية؛ `npm run coverage` لذلك سيقف عند مدخل إلزامي مفقود بدلاً من توليد تقرير فارغ/مصطنع.
- CI #819 لم يشغل `npm run coverage`، وManifest/Matrix skipped.
- الحكم: `BLOCKED / STALE ARTIFACT`; لا نعتمد أرقام coverage/effects.json القديمة، ولا نولد بديلاً فارغاً. يلزم استعادة المصدر المعتمد أو تحديث سياسة الأداة بدليل موثوق.

## 926.10 — وجود المستخدم/الخصم في D1

- `worker/schema.sql` لا يعرّف foreign keys من `starts`, `reports`, `matches` إلى `users`.
- `start()` و`report()` يتحققان من صيغة IDs واتساق التقارير المتبادلة، لكنهما لا يستعلمان عن وجود `me` و`opponent` في `users` قبل إدخال السجلات.
- `/api/me` يتحقق من وجود سجل المستخدم ويعيد 401 عند غيابه، لكن مساري `/api/start` و`/api/result` يمران إلى start/report بعد التحقق من session فقط.
- لا توجد إعادة إنتاج عملية لعدّ مباراة مع خصم غير موجود في هذا التدقيق، ولا يثبت ذلك وحده استغلالاً أو تضخيماً فعلياً؛ لكن غياب FK وغياب existence check فجوة سلامة بيانات مشروطة بحالة session يتيم/سجل محذوف.
- الحكم: `STATIC_ONLY / CONDITIONAL DATA-INTEGRITY GAP`; يلزم اختبار D1 حقيقي/محاكي مطابق لقيود D1 قبل تعديل الإنتاج أو وصفه كثغرة مؤكدة.

## 926.11 — Clock وNostr Lobby

- يظل `src/multiplayer/clock.ts` يحتفظ بـ` synced` Promise إذا وصل رد `/relay` دون Date صالح؛ مسار catch فقط يعيد `synced=undefined`. هذا يطابق Finding `CLOCK-SYNC-04` السابق ولم يظهر إصلاح له.
- في `src/multiplayer/lobby.ts` لا يزال `receive()` يحدث `seen` قبل أن يثبت أن نوع الرسالة صالح/مقبول في كل المسارات، كما لا يوجد event-ID replay ledger للدعوات ولا sequence/tombstone لترتيب Presence/Leave.
- `drop()` يحذف peer/rate keys، ما يترك تصميم dedupe bounded capacity بحاجة حذر كما وثقنا في J.2.
- شاشة Lobby نفسها لا تملك visibility lifecycle handling كما في 926.6.
- الحكم: `OPEN / STATIC_ONLY`; هذه البنود تبقى ضمن أولوية P1/P2، ولا تُعتبر قد حُلت بسبب نجاح Unit suite الحالي.

## 926.12 — Offline وAndroid

- لم يُستكمل Offline cold-start أو Android wrapper/APK، وفق قرار المستخدم بتأجيل هذه المحاور مع الواجهة.
- الحكم: `DEFERRED BY USER / NOT_RUN`; لا تدخل في ادعاء إغلاق تدقيق المحرك الحالي.

## 926.13 — خلاصة الجولة

- إصلاحات Phase23 التي أمكن ربطها بمصدر واختبارات حديثة: fingerprint، ذاكرة الصور، timeout helper، touch scroll، YouTube API timeout/error، Vite update.
- قيود قديمة بقيت مفتوحة أو مؤجلة: تدوير التخطيط أثناء المبارزة، Lobby visibility lifecycle، stale coverage report/missing catalog، والتحقق المشروط من وجود حسابات D1.
- Clock/Nostr ordering/replay/seen issues لا تزال قائمة وفق المصدر الحالي.
- لا source edits ولا test runs جديدة في هذه الجولة؛ أدلة التشغيل المشار إليها هي CI #819 وملفات المصدر والاختبارات على الفرع.

---

# الجولة #927 — ربط إصلاحات المراحل 12–23 باختبارات CI الحالية بدلاً من الاكتفاء بتقاريرها القديمة

هذه الجولة تعود إلى ملاحظات المرحلة 12 والمرحلة 13 وتقرير المطابقة في 21–23، وتتحقق من أن اختبارات الانحدار المقابلة لا تزال ضمن أوامر المشروع الحالية، وأنها ظهرت ناجحة في سجل #819.

## 927.1 — مرحلة 12: اختيار بطاقة من المقبرة عبر OCGCore

- تقرير Phase12 أضاف سيناريو Raigeki ثم Monster Reborn لاختيار Battle Ox من Graveyard، لكنه صرّح وقتها أنه لم يستطع تشغيل الاختبار بسبب Node 22/غياب dependencies وWASM bundle.
- الاختبار الحالي موجود في `tests/integration/ocgcore.test.ts`: `the OCGCore board adapter accepts a Graveyard card choice for Monster Reborn`.
- سجل Integration #819 يحتوي نجاحه صراحةً (حوالي 87ms)، بعد نجاح `prepare:ocgcore` على Node 24.
- الحكم: `OLD BLOCKER CLEARED / LIVE OCGCORE REGRESSION PASS IN #819` لهذا السيناريو.

## 927.2 — مرحلة 13: تداخلات اللمس وPointer lifecycle

- التغييرات المصدرية التي وصفها التقرير القديم ما زالت موجودة في `DuelScene.ts` و`theme.ts` و`touchScroll.ts`: مطابقة pointer IDs، تقييد السحب، إزالة long-press state، حراسة pointer-down/up، وتنظيف المستمعات.
- `tests/engine/touchScroll.test.ts`, `pointerCommit.test.ts`, `longPress.test.ts`, `zoneSelection.test.ts`, `testRouting.test.ts` ضمن نمط `npm run test:unit` الحالي.
- #819 سجل `863/863` Unit tests دون skipped أو cancelled؛ واختبار touch scroll المحدد ظهر ناجحاً في السجل.
- الحكم: `SOURCE + UNIT PASS`; `REAL PHONE/BROWSER TOUCH = NOT_RUN`. لا نساوي اختبار Gesture helper مع اختبار Phaser على كل هاتف.

## 927.3 — المراحل 19–22: حفظ البيانات وLifecycle

- Phase21 وثق وجود رقعة Phase19 وتطابق الشجرة بعد تطبيقها، لكنه ذكر أن 82/83 اختباراً تاريخياً لم تُعد كلها.
- الملفات الحالية ما زالت تحتوي اختبارات `dialogLifecycle`, `playbackIntent`, `sceneWait`, `sceneTween`، وغيرها من مساعدات الحفظ/التخزين والـcache.
- سجل #819 يثبت نجاح 863 Unit tests؛ ومن الأمثلة الظاهرة: `sceneTween clears its fallback timer when the tween completes`، و`sceneWait resolves on timer and removes lifecycle listeners`، و`an open dialog is closed, not removed, so its close listener can resolve waiters`.
- الحكم: `CURRENT UNIT REGRESSION PASS` للمجموعات الموجودة في glob الحالي. لا ندعي أن كل الـ82/83 القديمة نُفذت بنفس البيئة أو بنفس قائمة الاختبارات.

## 927.4 — المرحلة 23: Relay filters / deck migration / catalog prototype safety

- Phase23 أضاف حواجز `worker/relay.js` ضد المرشحات المشوهة ومعرفات الاشتراك الموروثة، وأصلح ترتيب حفظ علامة ترحيل الدكات، وجعل خرائط Catalog/Tokens آمنة من خصائص prototype.
- الملفات والاختبارات ذات الصلة ما زالت موجودة في الفرع الحالي (`tests/engine/gameRelay.test.ts`, `tests/engine/decks.test.ts`, واختبارات catalog/decks)، و`npm run test:unit` يشغل glob هذه الاختبارات.
- سجل #819 يثبت نجاح 863 Unit tests، ومنها اختبار unknown saved card IDs، واختبار وثائق Lobby، واختبارات الحسابات والـrelay ضمن مجموعة الوحدة.
- الحكم: `CURRENT UNIT PASS` للسيناريوهات الموجودة. لا يثبت هذا تشغيل Cloudflare Durable Objects أو D1 حقيقيين؛ هذه تظل `NOT_RUN`.

## 927.5 — لماذا لم نغلق كل أعمال المراحل 1–18؟

- تقرير Phase21 نفسه يصرح بأن تقارير مستقلة كاملة للمراحل 1–11 و14–18 غير متوفرة في الأرشيف الذي أمكن مطابقته، وأن بعض نتائجها موجودة كملخصات محادثة فقط.
- لذلك لا يجوز إنشاء حكم إجمالي بأن كل إصلاح من تلك المراحل أُعيد التحقق منه. ما أمكن ربطه بمصدر/اختبار/تشغيل أعلاه أُغلق ضمن حدوده، وما لا يملك ملفاً أو اختباراً أو commit evidence يبقى `HISTORICAL GAP / NEEDS RECONSTRUCTION`.

## 927.6 — خلاصة الجولة

- تم تحويل عدد من الحواجز التاريخية من `NOT_RUN` وقت إعدادها إلى اختبارات تشغيلية ناجحة في #819، وأبرزها OCGCore Graveyard adapter من Phase12.
- لم يحدث Browser E2E أو Android/real-touch أو Worker/Relay/D1 حقيقي في #819؛ لذلك لا نعلن نجاح تلك الطبقات.
- لا source edits ولا تشغيل جديد في هذه الجولة؛ التحقق قائم على سجل CI #819 والملفات/الاختبارات الحالية.

---

# الجولة #928 — إعادة بناء نقطة التوقف #905 ومراجعة تغييرات المصدر بعدها

## 928.1 — نقطة #905 التي أمكن استعادتها

- المصدر عند نقطة التسليم: `1168b0854cc5e02268ab39099792f08d02ab9f92`.
- النتائج المحلية التي استعادها سجل المحادثة لتلك النقطة: Unit 863/863، self-check 60 مواجهة، OCGCore 36/36، Integration 141/141، Browser 12/12 وBrowser Images PASS، Worker Relay 39/39 PASS؛ مع تحذير أن هذه نتائج Manus-local وليست كلها GitHub Actions.
- فشل Production build المحلي في ذلك السياق أبلغ عن TS2322 في `src/app/screens/deck.ts` عند timer assignments في السطرين 359 و416.

## 928.2 — فحص خطأ deck.ts على commit #905 نفسه

- جلبت `src/app/screens/deck.ts` من GitHub عند commit `1168b085...` وعند الفرع الحالي.
- Blob SHA في الحالتين واحد: `6497b1f1fdfa616e7e337501e82d69b3d9fd9e34`؛ أي أن الملف لم يتغير بين #905 ورأس المصدر الحالي.
- التعريفان الحاليان/التاريخيان هما `ReturnType<typeof window.setTimeout> | undefined` لكل من `searchTimer` و`pressTimer`، والإنشاء يتم عبر `window.setTimeout`.
- `AUDIT/HANDOFF_LATEST.md` يذكر أن CI #767 اجتاز Production build على نفس source HEAD بعد فشل Manus-local السابق.
- الحكم: `HISTORICAL LOCAL BUILD FAILURE NOT REPRODUCED AS A COMMITTED SOURCE DIFF`; لا نغيّر `deck.ts` بلا فشل جديد. Build #819 تخطّى، وBuild #827 ما زال قيد التشغيل وقت هذا التوثيق، لذلك لا ندعي نجاح build الحالي حتى تكتمل بوابته.

## 928.3 — تعداد تغييرات المصدر بين #905 وc187d95

مقارنة GitHub بين `1168b085...` و`c187d95...` أعطت 58 commits ahead. التغييرات التي ظهرت في الملفات كانت:

- `scripts/test-worker-relay.mjs`: +28/-4؛ أضيف ICE/connection/gathering telemetry، حفظ قياسات peer، والانتظار الصريح لـ`RTCPeerConnection.connectionState === 'closed'` بدلاً من الاكتفاء بإغلاق التطبيق.
- `src/engine/debug.ts`: إضافة حقول `defenseMonsters` و`opponentDefenseMonsters` لتهيئة fixtures؛ لا تُعد تغييراً في قواعد المبارزة الحية.
- `src/ocgcore/duel.ts`: +84/-18؛ تأجيل اعتماد CPU attacker/effect/Fusion target/cancel state إلى أن يقبل Core الرد النهائي، وتصفير السياق المعلق عند Retry، وربط السياق بالرد النهائي الذي خرج من `exchange()` لا بالاختيار المتخصص الذي رُفض.
- `src/ocgcore/session.ts`: دعم تهيئة وحوش Face-up Defense في Debug fixtures.
- `tests/browser/private-room-peer.html`: تعديل صغير في test fixture.
- `tests/integration/ocgcore.test.ts`: إضافة 720 سطراً تقريباً من اختبارات OCGCore/CPU/Retry.
- `AUDIT/HANDOFF_LATEST.md`: handoff موثق.

لم يظهر `src/app/screens/deck.ts` ضمن الملفات المتغيرة في المقارنة؛ وهذا يتفق مع تطابق Blob SHA أعلاه.

## 928.4 — هل عيوب Retry التي ظهرت بعد #905 حُلّت؟

سجل CI #819 يحتوي نجاح الاختبارات التالية صراحةً في OCGCore Integration:

- `CPU Chain Retry scores the accepted Quick-Play effect, not the rejected one`.
- `CPU Retry scores the target using the attacker accepted by OCGCore`.
- `CPU Retry cancels and re-prompts Panther Warrior before paying its tribute once`.
- `Power Bond Retry carries the Fusion target accepted by OCGCore into Overdragon material choices`.
- `a rejected Overdragon target-cancel does not consume its remaining attack`.
- `CPU resolves Panther Warrior tribute before selecting its attack target`.
- `Axel CPU preserves Volcanic Shell when its 500 LP cost would reach the safety floor`.
- اختبارات حد الرفض: السماح بثلاث رفضات متتالية، والفشل عند الرابعة، وإعادة ضبط العداد بعد قبول Core لرد.

الحكم: `CLOSED FOR THESE EXACT LIVE OCGCORE SCENARIOS / CI #819 INTEGRATION PASS`. هذا لا يغلق كل سيناريوهات CPU أو كل Prompt types؛ وتبقى مشكلة Hard tie bias المسجلة في #920–#922.

## 928.5 — Phase 100 / Worker Relay بعد #905

- `scripts/test-worker-relay.mjs` الحالي يتضمن القياس الصريح لـICE/connection state، وفحص إغلاق PeerConnection، واختبار Fresh rooms المستقلة، وتبادل Lockstep decisions قبل الانقطاع.
- Handoff يوثق نجاح `npm run test:worker-relay` محلياً في worktree منفصل بعد تجهيز Playwright/Wrangler/Chromium وOCGCore؛ كما وثق 563 Lockstep decision packets متطابقة في التشغيل الذي أعقب إصلاح Phase100.
- CI #819 تخطّى Worker Relay gate؛ CI #827 بدأ على الفرع الحالي لكنه لم يصل إلى هذا الاختبار بعد وقت كتابة هذا الملحق.
- الحكم: `HISTORICAL SEPARATE-WORKTREE PASS`; `LATEST PR CI = PENDING/NOT_RUN FOR THIS GATE`.

## 928.6 — نتيجة إعادة بناء #905

- لا يوجد دليل أن فشل deck.ts التاريخي ما زال عيباً في المصدر؛ الملف مطابق لـ#905 وCI build تاريخي لاحق اجتازه، فلا نضيف تغييراً تخمينياً.
- إصلاحات CPU Retry اللاحقة لها اختبارات حقيقية على OCGCore وظهرت ناجحة في #819.
- Worker Relay لديه نجاح محلي موثق، لكن يلزم انتظار البوابة الحالية أو تشغيل موثوق جديد لتأكيدها على رأس الفرع الحالي.
- لا يمكن استعادة كل نصوص نقاط المحادثة #0–#904 من الذاكرة/الأرشيف المتاح؛ لا ندعي أن كل نقطة حوارية أعيدت مراجعتها حرفياً. نستمر بربط كل نقطة يمكن استعادتها بمصدر واختبار وcommit، ونبقي الفجوات معلنة.

---

# الجولة #929 — حالة P1/P2/P3 المتبقية بعد إعادة فحص ما قبل #905

| البند | الحالة بعد أدلة الفرع الحالية | ما يمنع الإغلاق |
|---|---|---|
| P1-01 OCGCore prompt/message/effect coverage | `PARTIAL` | مصفوفة 94 نوعاً static؛ عناصر review_required تشمل رسائل presentation أو بروتوكولات خارج وضع Standard الحالي. يلزم استكمال traces/قرار UI، لا التعامل مع عدد flags كعدد bugs |
| P1-02 Core source-of-truth / field projection | `PARTIAL` | Deck-top lifecycle مكتمل ضمن الاختبارات المعروفة؛ projection لـUID/Equip/Target/hidden/swap له harness وIntegration سيناريوهات، لكن لا يوجد إثبات شامل لكل حقول/توقيتات/رسائل كل البطاقات |
| P1-03 CPU functional quality | `PARTIAL / OPEN` | صعوبة CPU موصولة، وRetry/Overdragon/Panther/Volcanic Shell لها سيناريوهات حية ناجحة؛ لا benchmark حالي مكتمل على c187، ولا multi-seed × deck × matchup، ولا قياس استراتيجية شامل. Tie bias في Hard ما زال موجوداً |
| P1-04 reproducible build | `HISTORICAL PASS; CURRENT RUN PENDING` | CI #819 تخطى build؛ CI #827 لم يصل إلى خطوة build بعد وقت هذا الملحق |
| P1-05 OCGCore bundle integrity | `PASS WITH DATA EXCEPTIONS` | `prepare:ocgcore` نجح؛ تبقى CDB missing/name-only/Arabic/data exclusions معلنة ولا يجوز اختراع بيانات لها |
| P1-06 fetch timeout through response body | `CLOSED AT SOURCE + UNIT` | اختبار شبكة فعلية/هاتف منفصل فقط |
| P2-01 rotation during duel | `DEFERRED` | إعادة بناء Portrait/Landscape أثناء المبارزة غير مثبتة؛ ضمن UI المؤجل |
| P2-02 background/foreground | `PARTIAL` | DuelScene has lifecycle hooks؛ Lobby screen itself lacks visibility suspend/resume/reannounce; real device/browser not run |
| P2-03 offline cold start | `DEFERRED BY USER` | لم يُنفذ |
| P2-04 peak OCGCore RAM/WASM heap | `NOT_RUN` | لا قياس على أجهزة ضعيفة |
| P2-05 Vite/dependency age | `UPGRADED` | Vite 8.3.8 وnpm audit صفر في #819؛ current build pending |
| P2-07 effect coverage report | `BLOCKED / STALE` | `coverage/effects.json` من 9 نوفمبر؛ `game-data/online-cards.json` مفقود |
| P2-08 account/D1 integrity | `PARTIAL` | اختبارات SQLite/mock موجودة؛ D1 Preview/remote migration غير منفذة، ووجود account rows قبل start/report gap مشروط لم يُثبت كاستغلال |
| P2-09 TURN rate limit/credentials | `SOURCE + UNIT PARTIAL` | Cloudflare Preview/abuse test حي غير منفذ |
| P2-10 OAuth/Discord/D1/Nostr/WebRTC/TURN | `LOCAL INTEGRATION EVIDENCE; EXTERNAL NOT VERIFIED` | Worker Relay/Trystero/WebRTC local worktree pass موثق؛ production relays/NAT/TURN/OAuth/D1 لم تُختبر هنا |
| P2-12 same-match reconnect | `NOT IMPLEMENTED` | لا snapshot موثوق ولا rejoin sequence متفق عليه؛ لا يُدّعى reconnect تلقائي |
| P2-13 Deck-top projection/display | `CLOSED FOR DEFINED SCOPE` | CI #419 Browser 12/12 على Chromium Desktop؛ Android/WebView غير داخل الإثبات |
| P3-01..P3-08 | `OPEN / DEFERRED BY SCOPE` | الأداء/RTL/viewport/browser coverage/backup restore/external assets/manual difficulty settings تحتاج بواباتها الخاصة |

## 929.1 — ضابط التشغيلات المتزامنة

تحديثات التوثيق المتتالية على فرع PR #2 أدت إلى إنشاء PR workflow runs #820–#827؛ التشغيلات #820–#826 أُلغيت عند وصول commit أحدث، و#827 بقي قيد التنفيذ عند Fuzz. هذا ليس فشلاً في كود اللعبة، لكنه ضجيج CI واستهلاك غير ضروري للـrunner. من الآن تُجمع تحديثات `AUDIT/MASTER_AUDIT.md` في commit توثيقي واحد بعد كل دفعة مراجعة، مع ترك التشغيل الجاري يكمل قبل دفع تحديث توثيق جديد متى أمكن.

## 929.2 — الحالة النهائية لهذه الجولة

- #905 وما قبلها: تمت إعادة ربط العيوب القديمة التي استُعيدت من الملفات/المحادثات باختبارات حديثة؛ DEF-01..05 مغلقة ضمن حدودها، وPhase12 Monster Reborn وPhase13 touch helpers وPhase19–23 unit regressions ظهرت ناجحة في #819.
- لا يوجد ما يبرر القول إن كل 156 CI failures التاريخية أو كل نقاط المحادثة #0–#904 أُعيدت مراجعتها بالكامل؛ تبقى نقاط بلا transcript أو root-cause log.
- لا source edits ولا main merge. PR #2 ما زال فرع تدقيق منفصلاً.
- CI #827 ما زال قيد التشغيل عند Fuzz؛ نتيجته النهائية غير معروفة في هذا الملحق.


---

# الجولة #930 — إعادة التحقق المباشر من Clock/Lobby/CPU وتشغيل CI #827

**نطاق الفحص:** ملفات الفرع `audit/engine-quality-roadmap-20261123` عند HEAD التوثيقي `a2e992bc19bd3b339b7a72fa5602be704ccad07e`. ملفات المصدر المفحوصة: `src/multiplayer/clock.ts`, `src/multiplayer/lobby.ts`, `src/fetchWithTimeout.ts`, `src/ocgcore/cpuPolicy.ts`, `src/ocgcore/choices.ts`، والاختبارات المقابلة المتاحة. لا source edits في هذه الجولة.

## 930.1 — Clock: خلل إعادة المحاولة مثبت

الكود الحالي:
- `syncClock()` يخزن Promise في `synced` ويشاركها بين المستدعين.
- عند فشل fetch أو timeout، catch يعيد `synced = undefined`، فيسمح باستدعاء لاحق بمحاولة جديدة.
- عند وصول Response لكن ترويسة `Date` مفقودة أو غير قابلة للتحليل، لا يتم تصفير `synced`. تعاد قيمة offset القديمة/الصفرية، وتبقى Promise المحلولة مخزنة إلى الأبد في عمر الوحدة.
- لذلك أي Lobby بدأ بمزامنة غير صالحة لن يعيد المحاولة من خلال استدعاء `syncClock()` آخر في نفس runtime؛ وهذا يختلف عن فشل الشبكة الذي يفتح إعادة المحاولة.

**الحكم:** `CONFIRMED SOURCE DEFECT`. ليس مجرد غياب اختبار.

**تأثيره:** إذا كان توقيت الجهاز منحرفاً ولم تتوفر Date header صالحة في المحاولة الأولى، قد تستمر Lobby في استخدام ساعة الجهاز مع offset صفر، فتفشل مرشحات `since = now() - 30` أو تصنيف الأحداث القديمة/المستقبلية. لا يوجد دليل أن كل تشغيل يتأثر؛ التأثير مشروط بانحراف الساعة وبفشل/غياب الترويسة.

**الإصلاح المقترح (لم يطبق):**
- عند عدم صلاحية Date، أعد `synced` إلى `undefined` كما يحدث عند فشل fetch.
- أضف اختبار Clock مع استبدال `globalThis.fetch`: استجابة أولى بلا Date أو Date غير صالحة، ثم استجابة ثانية Date صالحة؛ تحقق أن الاستدعاء الثاني ينفذ fetch مرة أخرى ويحدّث offset.
- أضف اختباراً مقابلاً يثبت أن عدة مستدعين متزامنين يشتركون في طلب واحد، واختبار timeout/fetch reject لا يترك Promise عالقة.
- اختبر الحد الفاصل بين header صالح/غير صالح، واحتفظ بحساب midpoint الموجود (sent + received)/2 وعدم تغيير معناه.

**Diff مفاهيمي صغير، غير مطبق:**
```diff
 const date = Date.parse(response.headers.get('date') ?? '');
 if (Number.isFinite(date)) offset = Math.round(date + 500 - (sent + Date.now()) / 2);
+else synced = undefined;
```
هذا التعديل وحده لا يكفي دون الاختبارات. لا نضيف refresh دوري للساعة الآن قبل تحديد عمر الجلسة ومتطلبات drift؛ المشكلة المثبتة هنا هي Promise المحلولة التي تمنع retry بعد Date غير صالحة.

## 930.2 — fetchWithTimeout: نطاق الاختبارات الحالي

- `fetchWithTimeout.ts` يزيل timeout/listener في finally، ويوجد اختبار لإلغاء الطلب وتنظيف المؤقت.
- توجد اختبارات منفصلة لـ`fetchAndReadWithTimeout` تثبت استمرار المهلة أثناء قراءة الجسم.
- هذه الاختبارات لا تختبر `syncClock()` أو تفسير Date header أو retry cache؛ لا يجوز استخدام نجاحها لإغلاق DEF الساعة.
- المسار `tests/engine/clock.test.ts` غير موجود عند هذا الفرع (404 من GitHub contents API).

**الحكم:** `FETCH_HELPER = SOURCE+UNIT COVERED`; `CLOCK_RETRY = OPEN`.

## 930.3 — Lobby: تأكيد العيوب السابقة

إعادة قراءة `receive()` تثبت أن:
- Presence وحده يمر عبر `allowPresence` قبل تحديث `seen`.
- بعد قبول peer معروف، يتم تحديث `seen` قبل التحقق من نوع الرسالة أو كون الرسالة موجهة إلى هذا العميل.
- لذلك chat محظور بمحدد المعدل، أو invite غير موجه لنا، أو decline غير صالح، أو نوع رسالة غير معروف، يمكن أن يمدد liveness إذا وصل من peer معروف. هذا لا يثبت اختراقاً للحساب، لكنه يجعل heartbeat/expiry قابلاً للتجديد بأحداث لا تمثل نشاطاً مقبولاً.
- لا يوجد event-id replay cache للدعوات؛ محدد المعدل 10 ثوانٍ يحد التكرار فقط، ولا يمنع إعادة الحدث نفسه بعد انقضاء النافذة.
- `drop()` يحذف peer وseen ومفاتيح rate الخاصة به؛ لذلك أي replay ledger مستقبلية يجب ألا تعتمد على الاحتفاظ بمفاتيح per-peer داخل rate.
- قبول `created_at` ضمن ±120 ثانية يعني أن الحدث الذي يصل مبكراً بتوقيت مستقبلي قد يظل صالحاً حتى قرابة 240 ثانية من لحظة استلامه الأولى؛ مدة منع replay يجب أن تغطي نافذة الصلاحية المتبقية، لا 120 ثانية فقط.

**الحكم:** `CONFIRMED SOURCE DESIGN GAPS`; لا يوجد اختبار جديد شُغّل هنا. الإصلاحات المقترحة السابقة ما زالت مفتوحة ولم تُطبق.

## 930.4 — CPU: tie bias وقيود التقييم

- `cpuScore()` يعيد الدرجة كما هي لـHard، فلا يستهلك random.
- `chooseScoredCpuChoice()` يستبدل best فقط عندما `score > bestScore`؛ التعادل يبقي أول عنصر.
- RPS في `decision()` يُنشئ Rock ثم Paper ثم Scissors وكلها score=0؛ لذلك Hard يختار Rock دائماً من هذا المسار.
- نفس قاعدة first-wins تنطبق على كل scored choices ذات الدرجات المتساوية، ومنها SELECT_OPTION والاختيارات التي تعطيها heuristics درجات متساوية.
- لا يثبت ذلك أن كل خيارات ANNOUNCE_ATTRIB/RACE متعادلة دائماً؛ تلك prompts تمر عبر selection path، ويجب اختبارها بحسب validators والسياق.

**الحكم:** `CONFIRMED DETERMINISTIC TIE BIAS`. مقترح الإصلاح: كسر التعادل فقط بين أعلى الدرجات المتساوية باستخدام seeded `cpuRandom`، مع معالجة RPS كقرار عادل لا كقرار تقييم. يجب عدم إدخال noise إلى Hard بين درجات مختلفة، وعدم تغيير قانونية response.

**نقطة إضافية للاختبار:** `chooseScoredCpuChoice()` لا يرفض درجات غير finite صراحةً. إذا كانت كل الدرجات NaN أو -Infinity فلن يختار أي عنصر، ثم قد ينتهي `cpuChoice()` برسالة "could not answer". لم أثبت أن مصدر الدرجات الحالي ينتج NaN في مبارزة حقيقية؛ تصنف `ROBUSTNESS GAP / NOT CONFIRMED INPUT`. أضف اختبارات NaN و±Infinity وempty choices، وحدد سياسة fail-safe لا تخفي أخطاء التقييم.

## 930.5 — CI #827: النتيجة النهائية بعد التحقق

راجعت jobs API للتشغيل #827 (run ID `47585417745`) بدلاً من الحالة السابقة غير النهائية:
- نجح: checkout، Node 24، تثبيت الاعتماديات المقفلة، تجهيز بيانات Project Ignis OCGCore، Unit tests، project self-check، OCGCore/duel Integration.
- أُلغي: seeded OCGCore prompt/response fuzz gate.
- تخطى بسبب الإلغاء: CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top browser regression، real card-image loader browser regression، Worker Relay/WebRTC/PrivateRoom/Lockstep، card coverage manifest، OCGCore message matrix.
- رفع artifact الخاص بتغطية البطاقات نجح.
- النتيجة الكلية: `CANCELLED / PARTIAL PASS`, وليست Full PASS. لا يوجد دليل أن الإلغاء سببه فشل اختبار؛ لكنه يعني أن fuzz وما بعده لم يكتمل.

## 930.6 — HEAD والتغييرات

- Branch HEAD عند الفحص: `a2e992bc19bd3b339b7a72fa5602be704ccad07e`.
- مصدر التطبيق في هذه الجولة فُحص كما هو على هذا الفرع؛ لم تُجرَ أي كتابة لملفات المصدر أو تعديل main أو merge.
- CI #827 كان على source commit `643972f47639c62566becbf826a5a99b0a0c99d6`، والـdocs HEAD أحدث منه؛ لذا لا ننسب نجاح CI إلى تغييرات توثيقية لاحقة أو إلى كود لم يتغير ضمن التشغيل.

## 930.7 — قائمة الإغلاق التالية

1. إعداد واختبار Clock retry على Date header غير صالحة، ثم تشغيل وحدة Clock.
2. اختبار Lobby لعدم تجديد seen إلا بعد رسالة مقبولة، ثم Replay ledger بمدة صلاحية صحيحة وسعة لا تفرّغ IDs صالحة.
3. اختبار Hard tie-break عبر RPS وSELECT_OPTION، ثم قرار آمن للقيم غير finite.
4. تشغيل Fuzz ثم CPU benchmark وBuild وBrowser وWorker Relay وCoverage/Message Matrix على commit واحد، وتسجيل كل بوابة بحالتها الحقيقية.
5. إبقاء APK/Offline/UI مؤجلة كما طلب المستخدم.

**حالة الجولة:** `STATIC_ONLY` للمصدر؛ `CI PARTIAL PASS` للبوابات المذكورة أعلاه؛ لا تغييرات مصدر مطبقة.


---

# الجولة #931 — توسيع تدقيق انحياز CPU: كل مسارات الترتيب والاختيار، لا RPS فقط

**مرجع المصدر:** الفرع `audit/engine-quality-roadmap-20261123` عند HEAD السابق للجولة `d549dd2a611b23b96149b8f5e60682489f36ddc4`. لم تتغير ملفات المصدر بين الجولتين #930 و#931. تمت إعادة جلب الملفات التالية:
- `src/ocgcore/duel.ts` — SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3` (1744 سطراً).
- `src/ocgcore/cpuPolicy.ts` — SHA `dbb926fcb9581177159be060e913994e4aa90bca` (196 سطراً).
- `src/ocgcore/choices.ts` — SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0` (246 سطراً).
- `tests/engine/cpuPolicy.test.ts` — SHA `4df93ee7ccf301a8383816e9ebd5871972148c86` (198 سطراً).
- `tests/engine/choices.test.ts` — SHA `dd6cb6f946084cb5279c99ecc7e64540fa812e97` (235 سطراً).

## 931.1 — لماذا لا يكفي تعديل chooseScoredCpuChoice

وجدت مسارات ترتيب مستقلة في `OcgDuel.answer()` لا تمر كلها عبر `chooseScoredCpuChoice()`:

| مسار CPU | طريقة الاختيار الحالية | أثر التعادل على Hard |
|---|---|---|
| RPS والاختيارات scored العامة | `chooseScoredCpuChoice` | أول عنصر دائماً |
| Idle actions بعد `rankIdleChoices` | تملأ درجات heuristics ثم `cpuChoice` | أول action في ترتيب Core عند تساوي أعلى الدرجات |
| Battle attackers/targets | `cpuScore` ثم `sort((a,b)=>b.score-a.score)` | أول هجوم/هدف في ترتيب الرسالة |
| Fusion target | `cpuScore` ثم sort تنازلي | أول Fusion offered عند التعادل |
| Effect target selection | `cpuScore` ثم sort تنازلي | أول هدف/ترتيب عرض عند التعادل |
| Attack-specific target hint 549 | درجة `battleScore` ثم sort تنازلي | أول هدف عند تساوي العائد |
| Optional chains | `chooseScoredCpuChoice` | أول chain عند تساوي الدرجات |
| multi-select/announce masks/order | `chooseCpuSelection` | أول مجموعة قانونية بأقصر حجم؛ وفي sort prompts يعود الترتيب الأصلي |

الدليل من مواضع الكود: `duel.ts` تقريباً 1201–1208 (Fusion)، 1251–1255 (target ranking)، 1334–1338 (chain)، 1357–1364 (battle ranking)، 1398–1409 (attack target hint)، و`cpuPolicy.ts` في `chooseScoredCpuChoice` و`chooseCpuSelection`.

**الحكم:** انحياز ترتيب أول عنصر ليس محصوراً في RPS. وجود المسارات مثبت. الأثر الاستراتيجي لكل موقف يحتاج سيناريو منفصلاً؛ لا نصنف كل تعادل خطأ قواعد أو خسارة مؤكدة.

## 931.2 — دليل محدد للاختيارات المتعددة

`chooseCpuSelection()` عندما تكون الصعوبة Normal أو Hard:
- يجرب الحجم 0 ثم 1 ثم 2...
- لكل حجم يبني دائماً `[0, 1, ..., size-1]`.
- يرجع أول مجموعة تحقق `valid()`، دون تعداد البدائل القانونية من الحجم نفسه أو تقييمها.

من نتائج ذلك:
- `ANNOUNCE_ATTRIB` و`ANNOUNCE_RACE` مع `count = 1`: يختار أول قيمة في ترتيب parser متى كانت قانونية.
- `SELECT_CARD` و`SELECT_TRIBUTE` و`SELECT_SUM` وغيرها: عند وجود عدة مجموعات قانونية متساوية الحجم، يرجح أول prefix قانوني.
- `SORT_CARD` و`SORT_CHAIN`: لأن validator يتطلب permutation كاملة، يختار الترتيب `[0..n-1]` نفسه دائماً في Normal/Hard، لا ترتيباً يختلف بحسب effect أو استراتيجية.

لا يثبت هذا وحده أن الاختيار الأول غير قانوني؛ إنه **قصور استراتيجية/تنوع مؤكد من الخوارزمية**. لا ينبغي تطبيق random على كل اختيار قبل بناء تقييم خاص بالسياق، لأن بعض الاختيارات مثل tributes/targets لها قيمة مختلفة، وبعض ترتيب البطاقات تحدده بطاقة التأثير نفسها.

الاختبار الحالي `Normal and Hard keep the original shortest valid selection policy` يثبت shortest-valid behavior (ولا يختبر بدائل التعادل). اختبار `ROCK_PAPER_SCISSORS exposes only the three protocol response values` يثبت قانونية response فقط ولا يكشف أن Hard يرجع Rock دائماً. لم أجد في اختبارات CPU الحالية اختبار توزيع tie-break أو اختبار deterministic repeatability لقرار متعادل.

## 931.3 — التصميم الآمن المقترح (غير مطبق)

لا ننفذ إصلاحاً عاماً يخلط بين التقييم والاختيار. التصميم المقترح على مراحل:

1. **مساعد ترتيب مستقل للدرجات الجاهزة** في `cpuPolicy.ts`: يستقبل خيارات scored بعد احتساب صعوبة CPU، يرتب score تنازلياً، ويكسر التعادل فقط داخل مجموعات الدرجة المتساوية بواسطة `cpuRandom` المزروع بالبذرة.
2. **تعديل chooseScoredCpuChoice** ليستعمل المساعد، مع عدم استهلاك PRNG عندما يوجد خيار أعلى وحيد؛ هذا يقلل تغيير stream غير الضروري.
3. **تحويل المسارات المتخصصة** (battle, fusion, cpuTargets, hint 549) إلى المساعد نفسه، مع الحفاظ على كل شروط legal/valid/cancel الحالية وعلى حدود الدرجات.
4. **RPS**: اختبار توزيع seeded واسع ومتوازن إحصائياً/دورياً، واختبار أن البذرة نفسها تعطي النتيجة نفسها؛ لا نكتفي باختبار membership.
5. **Selections**: لا نخلط كل validators في random واحد. نضيف ranking أو scoring خاصاً بسياق اختيار attribute/race، tribute، materials، ترتيب البطاقات. أي prompt لا يتوفر له تقييم موثوق يبقى shortest-valid مؤقتاً مع تسجيله كـ`STRATEGY_LIMITATION`.
6. **Non-finite scores**: تجاهل `NaN` و`-Infinity` في الترتيب وعدم السماح لها بتجاوز خيار finite؛ توثيق السياسة عندما تكون كل الدرجات غير صالحة، وعدم توليد response خارج القائمة القانونية. `+Infinity` لا يقبل كدرجة استراتيجية افتراضية قبل إثبات حاجة صريحة له.

**تحذير إعادة الإنتاج:** `run()` يهيئ `cpuRandom` من الجزء الثاني من duel seed على نحو مستقل عن stream خلط deck. إدخال كسر تعادل عشوائي يغير استهلاك هذا stream بعد مواقف التعادل، وبالتالي قد يغير قرارات CPU اللاحقة في replay للمباريات المعاد توليدها من seed فقط. يجب أن تكون الدالة deterministic مع نفس seed ونفس تسلسل prompts، وأن يسجل إصدار سياسة AI/trace إذا كان المشروع يتوقع replay مطابقاً عبر إصدارات مختلفة. لا نغير deck-shuffle stream.

## 931.4 — بوابات الاختبار المطلوبة

- Unit: equal-score 2/3/N options؛ توازن أو اختيار موزع على عينة seeded؛ repeat same seed; changing seed can change tie outcome; unique best never loses to tied lower score.
- Unit: NaN, +Infinity, -Infinity, empty candidate list, bounded invalid random outputs; إثبات no illegal response.
- Choices: RPS؛ SELECT_OPTION؛ ANNOUNCE_ATTRIB/RACE؛ SORT_CARD/SORT_CHAIN؛ SELECT_TRIBUTE/SELECT_SUM ببدائل متعددة legal.
- Integration حقيقي مع OCGCore: خياران بنفس heuristic score في idle actions، attackers/targets، Fusion targets، removal targets، ومواقف retry التي تنتقل إلى `fallback()`.
- Retry regression: إثبات أن كل رد fallback يبقى legal وأن كسر التعادل لا يبدل context الملتزم فقط عند Core acceptance. اختبارات Panther/Power Bond القائمة تظل كما هي وتُعاد.
- Performance: لا فرز أو enumeration غير محدود؛ مساعد الترتيب (O(n \, log n)) مع tie groups، ولا بحث تركيبي إضافي غير محدود.

## 931.5 — ما لا نغيره الآن

- لا نغير `chooseCpuSelection()` wholesale إلى random؛ هذا قد يختار tribute/material/target أدنى قيمة رغم قانونيته.
- لا نغير سياسة fallback/retry التي تجعل الرد بعد رفض Core عاماً ومحدوداً قبل استنفاد محاولات إعادة السؤال. يلزم اختبار مستقل لتأثير السياسة.
- لا نغير `battleScore`, `cpuFusionTargetScore`, `cpuChainScore` أو أوزان `rankIdleChoices` اعتماداً على التعادل فقط.
- لا نعيد تدريب AI أو ندخل search متعدد الأدوار قبل بناء benchmark ومجموعة matchups موثقة.

## 931.6 — حالة التنفيذ

- `SOURCE REVIEW = PASS` (مراجعة ساكنة لمسارات الاختيار، وليس صحة الاستراتيجية الكاملة).
- `CONFIRMED = deterministic first-tie behavior` لمسارات الترتيب المعروضة.
- `STRATEGY LIMITATION = shortest-prefix choices` في Normal/Hard.
- `TESTS = NOT_RUN` في هذه الجولة؛ لا runtime checkout أو Node test runner استخدم هنا.
- `SOURCE CHANGES = NONE`; `MAIN/MERGE = NONE`.
- آخر CI متاح #827 ما زال `CANCELLED / PARTIAL PASS`; لا تشغيل كامل أحدث مثبت.

**الخطوة التالية:** مراجعة prompt-by-prompt لاختيارات `SELECT_OPTION`, `ANNOUNCE_ATTRIB/RACE`, `SORT_CARD/CHAIN`, `SELECT_SUM`, `SELECT_COUNTER`، وربط كل منها بأمثلة بطاقة/رسائل OCGCore حقيقية قبل إنشاء scoring متخصص. بعدها يعرض diff متكامل لكسر التعادل في كل المسارات المسجلة، ثم نربطه باختبارات وحدة وتكامل وتشغيل CI كامل.


---

# الجولة #932 — قرارات SELECT_OPTION وYes/No: الافتراضات الافتراضية قد تتخذ قرارات استراتيجية عمياء

**المراجع:** `choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`؛ `duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`؛ `tests/engine/choices.test.ts` SHA `dd6cb6f946084cb5279c99ecc7e64540fa812e97`؛ `tests/integration/ocgcore.test.ts` SHA `831b8dcdbba5690bfba407d38529531681dcc8e4`.

## 932.1 — SELECT_OPTION: Hard يرجّح index 0 دائماً عند المسار العام

في `decision()` عند `M.SELECT_OPTION`:
- كل خيار يتحول إلى response `R.SELECT_OPTION` مع `index`.
- لا يتم تعيين score خاص؛ القيمة الافتراضية في `add()` هي 0.
- الوصف النصي `describe(option)` يستخدم لتسمية الخيار للواجهة فقط، ولا يدخل في تقييم CPU.
- `cpuChoice()` يرسل القائمة إلى `chooseScoredCpuChoice()`؛ وبما أن Hard لا يضيف noise، فأول خيار يحتفظ بالتعادل.

النتيجة المؤكدة: **CPU Hard يختار أول خيار في رسالة SELECT_OPTION العامة**. في coin prompt المميز Heads/Tails، هذا يعني Heads دائماً. وفي خيارات التأثيرات متعددة النتائج، يعني اختيار أول فرع حتى لو كان الثاني أفضل بكثير.

الاختبار الموجود في Integration قرب الأسطر 796–808 يبني خيارات coin وخيارات effect ويختبر عناوينها وresponses فقط؛ لا يستدعي `cpuChoice()` ولا يثبت جودة الاختيار. هذا نقص اختبار واستراتيجية، وليس خللاً في serialization.

## 932.2 — SELECT_EFFECTYN / SELECT_YESNO: انحياز إيجابي افتراضي

في `choices.ts`:
- `Yes` له score=1.
- `No` له score=0.
- لا تدخل بيانات card effect أو حالة board في الدرجتين الافتراضيتين.

في `OcgDuel.answer()`:
- يوجد قرار متخصص لـupkeep cost في `SELECT_YESNO` يمنع دفع الكلفة إذا وصلت LP إلى safety floor.
- وتوجد قرارات متخصصة لبعض Yes/No المرتبطة بتكلفة الهجوم/إمكان مهاجمة مدافع.
- لم يظهر مسار استراتيجي عام يقيّم تأثير البطاقة عند كل `SELECT_EFFECTYN` أو `SELECT_YESNO` آخر.

بالتالي Hard يميل إلى Yes في كل نافذة عامة من هذا النوع. Normal/Easy يمكن أن يختلفا بسبب noise، لكنهما لا يملكان تقييماً لمعنى الخيار.

**الحكم:** `CONFIRMED DEFAULT POLICY BIAS`; لا نسمي كل Yes خطأ، فقد تكون تأثيرات كثيرة مفيدة أو إجبارية، لكن لا نملك قاعدة قرار سياقية كافية.

## 932.3 — أثر التفاعل مع Retry/Fallback

`fallback()` يبني `decision()` من رسالة Core نفسها، ثم يستخدم `cpuChoice()` مباشرة. لذلك نفس سياسات:
- أول `SELECT_OPTION`،
- Yes الافتراضي،
- أقصر/أول selection قانوني،
تظل موجودة في رد fallback بعد Retry. لا ينبغي أن يعيد fallback استراتيجية متخصصة غير مثبتة، لكن يجب أن يكون واضحاً أنه **legal recovery policy** وليس strategic recovery.

اختبارات Retry الحالية تثبت قبول Core للرد البديل واستمرار المبارزة في سيناريوهات محددة؛ لا تثبت أن fallback اختار خياراً استراتيجياً جيداً لكل أنواع prompt.

## 932.4 — خطة إصلاح موجهة بالسياق

1. RPS/coin prompt: اختيار seeded متوازن عند اختيار اللاعب لأحد جانبي coin toss؛ تمييزه عن SELECT_OPTION الذي يعرض اختيار effect متعدد الدلالات.
2. SELECT_OPTION: تحليل الخيارات المعروفة فقط عبر metadata موثوقة من Core/card script، مع إضافة evaluator خاص عندما نستطيع تفسير الفرق. الخيارات غير المعروفة لا نخمن معناها؛ تبقى fallback policy معلنة ويمكن كسر تعادلها ببذرة المبارزة.
3. SELECT_EFFECTYN: evaluate effect identity/text + board state + LP/cost + once-per-turn + phase/window. لا نكتفي بقاعدة Yes> No. أول دفعة تكون من بطاقات لها tests live OCGCore؛ البقية تبقى safe fallback.
4. SELECT_YESNO: الحفاظ على special branches الحالية (upkeep/attack) واختبارها، ثم تصنيف prompts المتبقية حسب effect description؛ عدم إلغاء yes/no prompts الإجبارية أو تجاهل قيود Core.
5. Retry: test كل فئة prompt مرتين: رد متخصص ثم رفض Core ثم fallback، والتحقق من أن الرد النهائي legal وأن السياق المحفوظ لا يتغير قبل قبول Core.

## 932.5 — الاختبارات التي يجب إضافتها

- Unit لـ`SELECT_OPTION`: يثبت حالياً أول-index behavior على Hard، ثم بعد الإصلاح يثبت seeded tie behavior فقط في coin prompts.
- OCGCore integration: استدعاء Effect يتضمن خيارين نصيين مختلفين وتحقق أن CPU يختار الأفضل في سيناريو معلوم، مع سيناريو عكسي يبدل أفضلية الخيارين.
- Unit/Integration لـYes/No: تكلفة LP/تدمير الذات/التضحية/تأثير وقت غير مناسب مقابل فائدة حقيقية؛ التأكد من أن Hard لا يختار Yes بصورة عمياء.
- Regression لكل استثناء upkeep وattack prompt، وبطاقة اختيار effect مع `SELECT_EFFECTYN`.
- Fallback/Retry لكل واحد من الأنواع المذكورة.

## 932.6 — الحدود والحالة

- لا يوجد دليل أن serialization لـSELECT_OPTION أو Yes/No خاطئ؛ responses تُبنى بالأنواع والفهارس المتوقعة.
- لا توجد هنا قاعدة بيانات دلالية كاملة لكل option/description تصلح لمقارنة أثرها؛ لا نخترع تقييمات.
- لا source changes ولا tests run في هذه الجولة.
- `CONFIRMED = deterministic first option / Yes preference under generic Hard path`.
- `STRATEGY STATUS = OPEN`; يلزم evaluator لكل مجموعة prompt قبل إغلاقها.
- APK/offline/UI لا تزال مؤجلة.

**الخطوة التالية:** إنشاء خريطة تربط كل prompt بنوع response، validator، الـspecialized handler، fallback policy، واختبار Unit/OCGCore حقيقي. نبدأ بـSELECT_OPTION وSELECT_EFFECTYN ثم SELECT_SUM وSELECT_TRIBUTE، وبعدها نقرر ما إذا كان من الآمن توحيد الـevaluators.


---

# الجولة #933 — مطابقة اختبارات OCGCore الحية مع اختبارات CPU الفعلية (تصحيح فجوة التغطية)

**هدف الجولة:** منع تكرار اختبارات موجودة، ومنع الخطأ المقابل: اعتبار اختبار serialization/قانونية response إثباتاً على جودة اختيار CPU. تم فحص ملفات الاختبارات الفعلية، بما فيها `tests/integration/ocgcore-runtime-gaps.test.ts` الذي يتجاوز 7,000 سطر.

## 933.1 — تصحيح مهم بشأن SELECT_SUM

يوجد بالفعل اختبار OCGCore حي:
- `tests/integration/ocgcore-runtime-gaps.test.ts` قرب 6950–7065.
- يفتح OCGCore session ويستدعي Lua الأصلية لـThe Puppet Magic of Dark Ruler.
- يتأكد من أن Core يطلب exact sum = 6، ويعرض Battle Ox (4) وSkelengel (2) ونسختين من Giant Soldier (3).
- يثبت أن 4+2 و3+3 مجموعتان قانونيتان، ويرفض 4+3.
- يرسل response من نوع `SELECT_SUM` ويثبت قبول Core دون RETRY.

**التصحيح:** SELECT_SUM لديه تغطية حقيقية لـCore prompt + validator + wire response. لا نحتاج تكرار هذا السيناريو.

**ما ينقص:** الاختبار يبني response يدوياً من `mapped.selection.response(oxAndSkelengel)`، ولا يشغّل `cpuChoice()` على هذه الرسالة. كما أن السيناريو الحالي `select_max = false`؛ لم يظهر ضمن هذا البحث سيناريو حي يثبت فرع `select_max = true`. يبقى اختبار ذلك الفرع مطلوباً قبل إغلاق كل دلالات SELECT_SUM.

## 933.2 — Prompt coverage الموجودة فعلاً

| Prompt | دليل الاختبار الموجود | ما يثبته | ما لا يثبته |
|---|---|---|---|
| ROCK_PAPER_SCISSORS | runtime-gaps: Transmission Gear Lua داخل Damage Step، تقريباً 696–744 | prompt حقيقي من Lua؛ Core يعيد HAND_RES؛ القيم legal 1..3؛ لا RETRY | إعداد OcgDuel يستخدم الصعوبة الافتراضية `normal`، ولا يثبت توزيع Hard أو عدالته |
| SELECT_OPTION | runtime-gaps: Enemy Controller، تقريباً 6720–6730 | الخياران ومعناهما والـindex 1 موجودان ويُختاران في الاختبار اليدوي | لا يثبت أن CPU يختار وضع أخذ السيطرة الأفضل؛ `cpuChoice` العام ما زال first-index في Hard |
| SELECT_SUM | runtime-gaps: Puppet Magic، تقريباً 6950–7065 | exact-sum validator وalternatives والـCore acceptance | لا يختبر CPU تلقائياً، ولا `select_max=true` |
| SELECT_TRIBUTE | runtime-gaps: Enemy Controller قرب 6733 | Core يقدم tribute target، والـadapter يقبل Blue-Eyes بالـrelease cost | لا يثبت أن CPU يقيم قيمة التضحية بين عدة أهداف |
| SELECT_COUNTER | runtime-gaps: Armor Exe، تقريباً 2416–2535 | Core يرسل مصدرين ماديين، والـresponse counts map صحيح | الاختيار اليدوي لا يثبت أفضل counter source لـCPU |
| SORT_CARD | Big Eye في ocgcore.test قرب 1372–1429 | Core prompt حقيقي لخمس بطاقات، byte-safe response يقبل دون RETRY | ترتيب CPU Hard ليس استراتيجياً: `chooseCpuSelection` يعيد الترتيب الأصلي لأول permutation قانونية |
| ANNOUNCE_ATTRIB | Earthshaker Lua، runtime-gaps قرب 515–560، واختبارات Unit | masks/counts/response values، وتأثير البطاقة الحقيقي | لا يوجد assertion واضح أن استراتيجية CPU اختارت المجموعة الأفضل للميدان |
| ANNOUNCE_RACE | Regulation of Tribe قرب 562–660 | Lua الأصلية، Dragon bit، response المعتمد وتأثير منع الهجوم | الاختيار المؤكد في test يعود للـhuman player على Core 1، وليس تقييم CPU |
| ANNOUNCE_NUMBER | Wall of Revealing Light قرب 6806–6905 | Lua الأصلية وخيارات 1000..8000 وقبول index=1 الذي يمثل 2000 LP | اختيار 2000 يدوي في test؛ لا يثبت CPU يوازن cost/LP/board |
| SELECT_EFFECTYN | Sinister Serpent وDandylion في runtime-gaps قرب 2615–2704 و5434–5445 | أصل prompt/trigger/chain من Core والـresponse ضمن اختبار اللاعب | لا يثبت أن Hard يقرر متى يفعّل optional effects |
| SELECT_PLACE / SELECT_DISFIELD | generic ancillary validators ضمن runtime-gaps قرب 2852،3036،3219،6118،6393 | مجموعة محددة من validators تقبل legal indices | ليس دليلاً على placement strategy أو كل mask combinations |
| SELECT_POSITION | موجود في choices mapping، وله استعمالات في integration | mapping/response في السيناريوهات المارة به | لم يثبت benchmark يقارن Attack/Defense حسب كل board |
| SELECT_YESNO | توجد فروع خاصة لـupkeep/attack في OcgDuel | قرارات تلك الحالات الخاصة | لا يثبت بقية yes/no optional effects |

## 933.3 — ANNOUNCE_NUMBER: انحياز جديد مثبت من ترتيب choices

في `choices.ts`:
- `ANNOUNCE_NUMBER` يرتب خيارات العرض تصاعدياً بحسب القيمة.
- response يحتفظ بالـindex الأصلي لكل خيار (وهذا صحيح بروتوكولياً).
- `add()` لا يعطي درجة مختلفة لهذه الخيارات، ولذلك تكون كلها score=0.
- Hard يستخدم `chooseScoredCpuChoice()` بلا noise ويحتفظ بأول خيار بعد الفرز.

النتيجة المؤكدة من المسار: **Hard يختار أقل رقم معروض في ANNOUNCE_NUMBER العام**. في Wall of Revealing Light، هذا يعني 1000 LP بدلاً من موازنة المبلغ مع الحالة والموارد. اختبار Wall الحالي يختار 2000 يدوياً ليؤكد أن response index 1 يرجع القيمة الثانية، لا أن CPU يختار 2000.

يصنف هذا `STRATEGY_BIAS` مؤكد، وليس خطأ serialization. يتطلب evaluator يربط المبلغ بالكلفة المتاحة والـLP المتبقي ومخاطر الدفع، مع احترام القائمة التي قدمها Core فقط.

## 933.4 — CPU integration suite: ما تغطيه وما لا تغطيه

`tests/integration/cpu.test.ts` فيها 9 اختبارات:
- خمس حالات CPU صريحة: Sakuretsu Armor، Mask of the Accursed، عدم تفعيل Toon World ثانية، حفظ قطع Exodia، وإيقاف دفع Messenger of Peace.
- بقية الحالات اختبارات ruling/card behavior مع تحكم اللاعب.
- Constructor في هذا الملف لا يمرر `cpuDifficulty`، لذلك يستخدم الطرف CPU الصعوبة الافتراضية `normal`, لا Hard.
- توجد حالات Hard/Normal في بعض Integration أخرى، مثل Panther Retry الذي يمرر `['normal','hard']`, لكنها لا تشكل مصفوفة استراتيجية شاملة.

**الحكم:** Integration evidence مفيدة وحقيقية، لكنها لا تثبت Hard AI quality coverage بصورة شاملة. الـCPU benchmark gate مطلوب وما زال لم يكتمل في أحدث CI #827.

## 933.5 — سياسة الإغلاق لتجنب إعادة العمل

- لا نكرر اختبار SELECT_SUM exact 6 أو Big Eye sort wire format أو Armor Exe counters؛ نعيد استخدام الأدلة الموجودة.
- نضيف CPU-path tests منفصلة تستخدم `cpuChoice()` / OcgDuel actual CPU side، وليس فقط `decision()` و`selection.response()`.
- كل اختبار يحدد: هل يقيس Core semantics؟ هل يقيس serializer؟ هل يقيس CPU decision؟ هل يقيس أثر البطاقة بعد الحل؟ نضع PASS لكل طبقة على حدة.
- الأولويات الجديدة للـCPU evaluator: SELECT_OPTION mode value، ANNOUNCE_NUMBER cost choice، Yes/No optional activation، SELECT_SUM/Tribute choice value، Counter source، Sort ordering.
- نحافظ على tests الحية الحالية كما هي؛ نضيف قياساً فوقها ولا نستبدل fixture أو نقلل assertions.

## 933.6 — حالة الجولة

- `SOURCE REVIEW = STATIC_ONLY`; لم تتغير ملفات التطبيق.
- `EXISTING CORE INTEGRATION = CONFIRMED IN SOURCE TESTS` للسيناريوهات المذكورة؛ لم نشغّلها مجدداً في هذه الجولة.
- `CPU STRATEGY TESTING = PARTIAL`; legal-response assertions لا تكفي لإغلاق جودة الاختيار.
- `SELECT_SUM select_max=true = NOT_FOUND IN REVIEWED MATCHES`; ليس حكماً بأنه لا يوجد في كامل repo قبل تكملة المسح.
- `TESTS RUN = NOT_RUN`; لا ادعاء باجتياز جديد.
- لا تعديل `main` ولا دمج ولا commit للمصدر؛ هذا commit توثيق فقط.

**الخطوة التالية:** مراجعة helper `selectionOptions` ليس كمنفذ قرار، بل واجهة ترتيب؛ ثم عمل CPU-path tests لخيارات SELECT_OPTION وANNOUNCE_NUMBER وYes/No مع بطاقات حقيقية (Enemy Controller وWall of Revealing Light وoptional triggers). بعد ذلك نراجع دلالة `select_max` في OCGCore upstream/wasm قبل تغيير validator.


---

# الجولة #934 — مطابقة SELECT_SUM مع تنفيذ OCGCore upstream وتصحيح حالة select_max

**المصدر المرجعي الخارجي:** `Fluorohydride/ygopro-core`، ملف `playerop.cpp`، الدالة `field::select_with_sum_limit`، ومصدر تعريف واجهة `select_with_sum_limit` في `field.h`. تمت مراجعة منطق إرسال العلم `MSG_SELECT_SUM` والتحقق من الرد في المصدر upstream. الاستشهادات وروابط المصدر مثبتة في سجل هذه المحادثة.

## 934.1 — دلالة select_max

في OCGCore upstream:
- إذا كانت قيمة `max` (حد عدد البطاقات) غير صفرية، يكتب Core علم `0` في بداية رسالة SELECT_SUM؛ هذا هو مسار العدد المحدد ويستخدم البحث عن مجموع دقيق عبر قيم sum_param الممكنة.
- إذا كانت `max` تساوي صفرًا، يكتب Core علم `1`؛ هذا هو مسار الحد العددي غير المحدد، ويستخدم شرط حدود قابلية الوصول للمجموع.
- عند فحص رد bounded، يتحقق Core من العدد مع البطاقات الإلزامية، indexes صحيحة وفريدة، ثم يطبق `select_sum_check1`.
- في مسار max=0 يحسب Core الحد الأعلى `mx` والحد الأدنى `sum - mn`، ويرفض فقط عندما `mx < acc` أو `sum - mn >= acc`.

منطق TypeScript في `choices.ts`:
- `message.select_max` يختار الفرع المقابل لعلم الرسالة.
- عندما يكون true يحسب `maxTotal` و`minimums` ويقبل وفق `maxTotal >= amount && sum(minimums) - min(minimums) < amount`.
- هذا يطابق حدود Core upstream في مسار max count غير المحدد؛ لا يظهر خطأ في المعادلة المعنية.
- عندما يكون false، TypeScript يبني مجموعة totals الممكنة من اختيارات كل بطاقة ويتحقق من `totals.has(message.amount)`. هذا يقصد به تمثيل المجموع الدقيق، مع الحاجة لاختبارات parity edge للحالات ذات قيم sum_param البديلة وmust-select.

**تصحيح تصنيف #933:** لا نُبقي `SELECT_SUM select_max=true` كعيب أو كفرع مفقود يحتاج إصلاحاً. التصنيف الجديد:
- `SOURCE SEMANTICS = MATCHES UPSTREAM FOR UNBOUNDED-COUNT RANGE CHECK`.
- `NO CONFIRMED SELECT_SUM BUG`.
- `EDGE-CASE TEST COVERAGE = PARTIAL / NOT RUN`.

## 934.2 — اختبارات الحدّ المطلوبة قبل إغلاق parity نهائياً

نضيف/نراجع Unit cases تحقق:
- مجموع ممكن يساوي الحد الأعلى تماماً.
- مجموع يقل بواحد عن الحد الأعلى (رفض).
- مجموع يساوي `sum(minimums)-min(minimums)` تماماً (رفض حسب Core strict inequality).
- مجموع أكبر بواحد من هذا الحد (قبول إذا لم يتجاوز maxTotal).
- وجود `selects_must` مع بطاقة اختيار واحدة أو عدة بطاقات.
- `sum_param` مزدوج القيم (low/high 16-bit) عندما تكون القيمة الثانية صفرية أو أقل من الأولى أو أكبر منها.
- `select_max` false مع بدائل يمكنها تحقيق المجموع بأكثر من توزيع واحد، والتحقق أن exact sum يساوي Core.
- حدود العدد min/max والـduplicate/out-of-range index.

اختبار OCGCore حي لمسار bounded exact sum موجود بالفعل في Puppet Magic قرب الأسطر 6950–7065 من `ocgcore-runtime-gaps.test.ts`: amount=6، بدائل 4+2 و3+3، ورفض 4+3، وقبول Core للرد. لا نكرر هذا السيناريو؛ نضيف تغطية select_max=1 غير المحدد والمجموعات الإلزامية فقط بعد توليد Core prompt حقيقي لها.

## 934.3 — ملاحظات بشأن Tribute وCounter بعد المقارنة الأولية

- `SELECT_TRIBUTE` في TypeScript يتحقق من unique index، عدد الاختيارات لا يتجاوز max، ومجموع `release_param` يصل إلى min. هذا يتسق مع checks الظاهرة في upstream `select_tribute` (حد count، index range/uniqueness، release total >= min). توجد أيضاً Unit coverage وEnemy Controller OCGCore live integration.
- `SELECT_COUNTER` في TypeScript يحول slots الفعلية إلى counts per card؛ اختبار Armor Exe الحي يتحقق من تعدد مصدرين فعليين وعدم حدوث RETRY. لم أجد عيباً في mapping من هذه الأدلة، لكن لا يعني ذلك أن كل combinations أو الحد الأقصى للعدادات خضعت للاختبار.
- لا نغير هذه serializers طالما لم تظهر حالة مقارنة فاشلة.

## 934.4 — حالة الجولة

- `SELECT_SUM = NO BUG CONFIRMED` بعد مقارنة upstream.
- `SELECT_SUM exact-sum bounded = OCGCore live integration exists`.
- `SELECT_SUM unbounded-count range branch = source-level parity found; dedicated edge tests still required`.
- `SELECT_TRIBUTE = source/unit/live integration evidence`; لا عيب مثبت.
- `SELECT_COUNTER = mapping/live evidence`; لا عيب مثبت في الحالات المختبرة.
- لم أشغّل الاختبارات؛ هذه مراجعة source + test inventory ومقارنة upstream.
- لا توجد تعديلات في ملفات التطبيق، ولا تغيير إلى main أو merge.

**المصدر:** [ygopro-core/playerop.cpp — select_with_sum_limit and select_tribute](https://github.com/Fluorohydride/ygopro-core/blob/master/playerop.cpp)؛ [ygopro-core/field.h](https://github.com/Fluorohydride/ygopro-core/blob/master/field.h).

**الخطوة التالية:** مراجعة بروتوكول ANNOUNCE_ATTRIB/RACE وSELECT_COUNTER مع upstream والتحقق من الـbit masks وعدّ العناصر وحالات أكثر من بطاقة تحمل المصدر نفسه؛ ثم تحديث مصفوفة 21 نوع Prompt في choices.ts بحسب ما يختبر Core وserializer وCPU strategy كل على حدة.


---

# الجولة #935 — SELECT_POSITION: تفضيل Face-up Attack افتراضياً في CPU

**المراجع:** `choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`; `duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`; `tests/engine/choices.test.ts` SHA `dd6cb6f946084cb5279c99ecc7e64540fa812e97`; `tests/integration/ocgcore-runtime-gaps.test.ts` SHA `33a10e231187aa3ae917e4c45bc2912cdb328b5c`.

## 935.1 — السلوك المؤكد

في `choices.ts` عند `M.SELECT_POSITION`:
- `ocgPositionParse(message.positions)` يحول mask القادم من Core إلى خيارات position.
- كل خيار يحمل `R.SELECT_POSITION` مع قيمة position.
- فقط position=1 (Face-up Attack) يحصل على score=1؛ كل المواضع الأخرى score=0.

في `OcgDuel.answer()`:
- مسار CPU (side !== 0 أو لا يوجد ask) لا يحتوي evaluator خاصاً لـSELECT_POSITION.
- بعد التخصصات الأخرى يصل إلى `cpuChoice(prompt, difficulty, this.cpuRandom)`.
- لذلك Hard، عندما تكون Face-up Attack قانونية مع خيار آخر، يختار Face-up Attack؛ وهذا ثابت من score + first-best tie behavior.
- لا يختار Hard موضع Defense حتى لو كان الوحش ضعيف الهجوم/قوي الدفاع أو كان الدفاع أفضل للميدان، إلا إذا لم يعرض Core خيار Attack.

**الحكم:** `CONFIRMED DEFAULT POSITION BIAS`, وليس خللاً في بروتوكول Core أو response serialization. أثره الاستراتيجي مشروط بوجود أكثر من خيار قانوني وبكون Defense أفضل فعلياً.

## 935.2 — الاختبارات الحالية

- لم يظهر اختبار `SELECT_POSITION` داخل `tests/engine/choices.test.ts` عند فحصه؛ لا نعلن وجود Unit test مستقل لهذا prompt.
- توجد اختبارات OCGCore حية ضمن runtime-gaps:
  - Puppet Magic/SELECT_SUM scenario يختار Face-up Attack لـSummoned Skull.
  - Peten scenario يتأكد من prompt موضع حقيقي ويختار Face-up Attack.
- هذه الاختبارات تختار الرد يدوياً في test callback، ولا تشغّل CPU decision evaluator على جانب CPU؛ لذلك تثبت وجود prompt/option وصحة response في السيناريو، لا جودة سياسة Hard.
- في المسار البشري توجد شاشة position مستقلة وتعيد Attack أو Defense حسب اختيار اللاعب؛ هذا لا يغير مسار CPU.

## 935.3 — ما نحتاجه لإغلاق السياسة

- Unit fixtures للـmasks: خيار منفرد، Attack+Defense، Face-down Attack+Face-down Defense، ومزيج الخيارات الأربعة.
- حالات استراتيجية مع بيانات بطاقة فعلية:
  - 0 ATK / DEF مرتفع: دفاع عند وجوده قد يكون أفضل.
  - ATK مرتفع مع فرصة ضغط أو إنهاء: هجوم.
  - تأثيرات تتطلب وضعاً مقلوباً أو تجعل إظهار الوجه خطراً: اتبع نص البطاقة/حالة الميدان إذا توفر دليل.
  - position prompt في أول دور/لا توجد أهداف للهجوم: قارن القيمة الدفاعية والهجومية.
- OCGCore integration حقيقي يمرر CPU على side=1 مع صعوبة Hard، ويؤكد response/حالة البطاقة النهائية.
- لا نعمم دفاعاً عشوائياً؛ نضيف score يعتمد على ATK/DEF ومخاطر إظهار البطاقة فقط عندما يكون مصدر البيانات موثوقاً. الحالات غير المعروفة تستخدم اختياراً قانونياً محدداً/متعادلًا seeded.
- يجب الإبقاء على سلوك الاختيار الإجباري عندما لا يعرض Core إلا موضعاً واحداً.

## 935.4 — حالة الجولة

- `SOURCE BEHAVIOR = CONFIRMED`.
- `STRATEGY QUALITY = OPEN`.
- `WIRE/CORE POSITION TESTS = PARTIAL` في السيناريوهات المذكورة.
- `CPU HARD POSITION TEST = NOT_FOUND IN REVIEWED TESTS` (نتيجة بحث المسارات المحددة، لا ادعاء بمسح كل ملفات repo).
- `TESTS RUN = NOT_RUN`.
- لا تعديلات مصدر ولا دمج ولا تغيير main.

**الخطوة التالية:** مراجعة ANNOUNCE_ATTRIB/RACE وقيم bit masks مع upstream، ثم مراجعة SELECT_COUNTER وSELECT_TRIBUTE boundary cases؛ فصل parser correctness عن قرار CPU لكل حالة. لا نغير policy قبل وجود scenarios تقيس الأفضلية.


---

# الجولة #936 — مراجعة أعمق لـSELECT_SUM: احتمال خلل حقيقي في max=0 / select_max

**تصحيح على #934:** المقارنة السابقة تحققت من معادلة حدود المجموع، لكنها لم تفصل بما يكفي بين حقل بروتوكول `max` وعلم `select_max`. بعد مراجعة ترتيب كتابة الرسالة في Core وشروط محول TypeScript، ظهر احتمال خلل adapter مهم. لم نعد نغلق المسألة على أنها "لا مشكلة" حتى نختبر هذا المسار.

## 936.1 — ما يفعله Core upstream فعلياً

في `field::select_with_sum_limit`:
1. إذا كان حد الاختيار الأصلي `max` غير صفري، يكتب Core `select_mode=0` (مسار عدد محدد).
2. إذا كان `max=0`، يكتب `select_mode=1` (مسار sum range / غير محدد الحد الأعلى).
3. بعد كتابة العلم، ينفذ `if(max < min) max = min` ثم يرسل حقلي `min` و`max`.
4. في الرد، فرع `if(max)` فقط يفرض `returns.bvalue[0] < min + mcount || > max + mcount`.
5. أما فرع `else` (الأصل max=0) فلا يطبق حد عدد أعلى؛ بل يتحقق من indexes الفريدة ثم صلاحية مجال المجموع: `mx < acc || sum - mn >= acc`.

إذن عندما يكون max الأصلي صفراً وmin موجباً، قد يرى decoder حقلي `select_max=1` و`max=min` في الرسالة نفسها. حقل max بعد التطبيع ليس الحد الأعلى الفعلي في هذا الوضع؛ العلم هو الذي يحدد الدلالة.

المصدر: [ygopro-core/playerop.cpp](https://github.com/Fluorohydride/ygopro-core/blob/master/playerop.cpp)، ولا سيما `select_with_sum_limit`؛ والمصدر يوضح أيضاً تمييز وضع الرسالة عند الإرسال.

## 936.2 — المقارنة مع Adapter الحالي

في `src/ocgcore/choices.ts`:
```ts
if (!validUniqueIndices(indices, message.selects.length)
  || indices.length < message.min
  || (message.max > 0 && indices.length > message.max)) return false;
...
if (message.select_max) {
  // validate min/max attainable sum range
}
```

المشكلة المحتملة:
- في وضع `select_max=1`، يكون `message.max` في wire payload قد طُبّع إلى `message.min` من Core.
- الشرط الحالي يطبق `indices.length > message.max` بلا استثناء لـ`select_max`.
- مثال: `min=1`, `original max=0`؛ قد يرسل Core `select_max=1, min=1, max=1`. عند اختيار بطاقتين قانونيتين يحققان المجموع، مثل 3+3، يرفض TypeScript المجموعة لأن 2>1، رغم أن Core في مسار unbounded لا يفرض ذلك الحد الأعلى.

**التصنيف:** `HIGH-PRIORITY SUSPECTED ADAPTER VALIDATOR BUG`. الدلالة مستنتجة بقوة من مصدر Core + شرط TypeScript الحالي، لكن لم نلتقط حتى الآن رسالة `select_max=1` فعلية من إصدار `ocgcore-wasm@0.1.6` المستخدم بالمشروع، ولم نرسل استجابة أكبر من min مباشرة إلى ذلك الـWASM. لذا لا نعلنها نهائياً Confirmed Runtime Defect بعد.

## 936.3 — فرق مهم عن فحص #934

- معادلة حدود sum-range في TypeScript تطابق معادلة Core.
- لكن نجاح المعادلة لا يكفي إذا رفض الشرط السابق مجموعة بطاقات قبل الوصول إليها.
- اختبار Puppet Magic الحالي لا يغطي هذا الوضع: Lua الأصلية تستدعي `SelectWithSumEqual(tp,Card.GetLevel,lv,ft,99)`، أي `max=99` وليس `max=0`; يختبر المسار المحدد العدد.
- الاختبار الحالي يثبت 4+2 و3+3 قانونيتين من حيث المجموع، لكنه لا يثبت أن decoder يولد `select_max=1`، ولا يمرر مجموعة 3+3 من خلال `cpuChoice` أو validator في وضع max=0.
- لذلك تم سحب الحكم السابق الشامل `NO CONFIRMED SELECT_SUM BUG` وتقييده: bounded exact sum متحقق؛ unbounded-count mode يحتاج إثباتاً منفصلاً.

## 936.4 — الاختبار الحاسم المقترح

إضافة Integration test جديد يستعمل نفس مشروع OCGCore/WASM الحقيقي:
1. Override لسكريبت اختبار بطاقة مخصص داخل bundle in-memory، ينفذ `Group.SelectWithSumEqual(tp, Card.GetLevel, 6, 1, 0)`.
2. تهيئة field بـBattle Ox Level 4 وSkelengel Level 2 ونسختين Giant Soldier Level 3، مثل fixture الحالي.
3. التقاط الرسالة الخام `SELECT_SUM` من Core وتسجيل `select_max`, `min`, `max`, `selects`, `selects_must`.
4. إثبات أن مجموعة [Giant Soldier, Giant Soldier] (عنصران مع min=1) تحقق مجموع 6.
5. استدعاء `mapped.selection.valid(twoGiants)`. المتوقع أن الاختبار يكشف الرفض الحالي إذا كانت رسالة WASM تحمل max=1.
6. إرسال response نفسها إلى Core مباشرةً حتى لا يمنعنا validator، ثم تأكيد أن Core يقبلها دون RETRY ويحل السلسلة.
7. إجراء نفس الاختبار مع اختيار عنصر واحد عندما يحقق المجموع، ومع مجموعة غير محققة للمجموع، ومع must-select cards.
8. بعد إثبات النتيجة، يكون الإصلاح المنطقي في شرط الحد الأعلى:
```ts
|| (!message.select_max && message.max > 0 && indices.length > message.max)
```
ولا يطبّق قبل اختبار WASM لأن اختلاف parser قد يغير دلالة الحقل.

## 936.5 — حدود الأثر

- قد يمنع العيب CPU من اختيار بعض المجموعات المتعددة عندما تكون `select_max=1`، أو يجعل اختيار المستخدم في الواجهة غير قابل للتأكيد بسبب validator نفسه.
- لا يعني أن جميع استدعاءات SELECT_SUM متأثرة؛ المسار المحدد max>0 (ومنها اختبار Puppet Magic الحالي) لا يظهر عليه هذا التعارض.
- لا نغير حساب `amounts()` أو range feasibility في نفس التغيير؛ نعزل حدود العدد حتى لا نخلط إصلاحين.
- نضيف test على boundary لا نخفف قواعد Core أو assertions.

## 936.6 — الحالة

- Core source comparison: `PASS` لفهم إرسال العلم وتفرع validator.
- Current TypeScript validator: `SOURCE MISMATCH SUSPECTED` بسبب تطبيق max رغم select_max.
- WASM runtime capture: `NOT_RUN`.
- Reproduction: `NOT_RUN`.
- Source changes: `NONE`.
- قرار #934 تم تصحيحه هنا؛ لا نصنف كل SELECT_SUM سليماً قبل اختبار الوضع غير المحدد.

**المصادر:** [Fluorohydride/ygopro-core playerop.cpp](https://github.com/Fluorohydride/ygopro-core/blob/master/playerop.cpp)؛ [OcgMessageSelectSum في ocgcore-wasm@0.1.6](https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols)؛ [EDOPro Core package overview](https://jsr.io/@n1xx1/ocgcore-wasm).

**الخطوة التالية:** حسم هذا الاختبار أولاً؛ بالتوازي إغلاق مراجعة bit-mask لـANNOUNCE_ATTRIB/RACE وSELECT_COUNTER، ثم توثيق ما لا يوجد فيه اختلاف قبل أي تعديل مصدر.


---

# الجولة #937 — مطابقة ANNOUNCE_ATTRIB/RACE وSELECT_COUNTER مع Core

**المراجع المحلية:** `src/ocgcore/choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`; `tests/engine/choices.test.ts` SHA `dd6cb6f946084cb5279c99ecc7e64540fa812e97`; `tests/integration/ocgcore-runtime-gaps.test.ts` SHA `33a10e231187aa3ae917e4c45bc2912cdb328b5c`.
**مرجع Core:** `Fluorohydride/ygopro-core/playerop.cpp`، دوال `announce_race`, `announce_attribute`, `select_counter`.

## 937.1 — ANNOUNCE_RACE / ANNOUNCE_ATTRIB

في upstream:
- يستعرض Core كل bit متاح في mask.
- يرفض أي bit مرسل غير موجود في `available`.
- يعد عدد البتات المختارة ويرفض إذا لم يساوِ العدد المطلوب `count`.
- بعد القبول يرسل HINT_RACE أو HINT_ATTRIB بقيمة الـbitmask نفسه.

في المشروع:
- `ocgRaceParse` و`ocgAttributeParse` يحولان mask إلى قائمة القيم المسموحة.
- `validUniqueIndices` يفرض index صحيحاً وفريداً وضمن القائمة.
- validator يفرض `indices.length === message.count`.
- response يعيد القيم الفعلية (race/attribute bits) وليس فهارس الواجهة.

الاختبارات:
- Unit لـANNOUNCE_ATTRIB يستخدم mask=33 ويتأكد أن قيمتي 1 و32 قانونيتان وأن القيم غير المتاحة/المكررة/العدد غير الصحيح مرفوضة.
- Unit لـANNOUNCE_RACE يستخدم mask=3n ويتحقق من الحدود والتكرار.
- OCGCore live integration لـEarthshaker يثبت رسالة ANNOUNCE_ATTRIB من Lua الأصلية واستهلاك Core للردين.
- OCGCore live integration لـThe Regulation of Tribe يثبت ANNOUNCE_RACE ويعيد HINT_RACE بالقيمة المعلنة.

**الحكم:** `PROTOCOL/VALIDATOR PARITY = SOURCE + UNIT + LIVE CORE EVIDENCE` للحالات المختبرة. لا عيب serialization أو mask مثبت.
**المتبقي:** استكمال boundary bits الأعلى في race mask وmulti-bit count>1، ثم اختبار CPU strategy (القرار الاستراتيجي ليس مغطى بمجرد صحة mask).

## 937.2 — SELECT_COUNTER

في upstream:
- يجمع Core بطاقات MZONE/SZONE التي لديها counter من النوع المطلوب، حسب flags الخاصة باللاعبين.
- يرسل عدد العدادات المتاحة لكل بطاقة.
- عند الرد يتحقق لكل بطاقة أن العدد المطلوب لا يتجاوز العدد الموجود، ثم يتحقق أن مجموع الأعداد يساوي `count` بالضبط.

في المشروع:
- يحول كل counter متاح إلى slot فريد في `counters`.
- يتحقق أن عدد slots المحددة يساوي `message.count`، وكل index فريد وضمن النطاق.
- يجمع slots المختارة في `number[]` بعدد العدادات لكل بطاقة.

Unit test يثبت رفض index خارج النطاق والتكرار؛ OCGCore integration لArmor Exe يثبت اختيار مصدرين فعليين والـcounts المرسلة وعدم حدوث RETRY في الحالة المقصودة.

**الحكم:** `COUNTER RESPONSE MAPPING = MATCHES CORE MODEL FOR REVIEWED CASES`. لم أجد اختلافاً في توزيع العدادات أو التحقق من العدد الكلي.
**حدود التغطية:** يلزم إضافة Unit حالات بطاقة واحدة متعددة العدادات، عدة بطاقات مع توزيع متوازن، أخذ جميع العدادات من مصدر واحد، وحالات مجموع أقل/أكثر من المطلوب. لا نغير serializer بناءً على هذه الفجوات وحدها.

## 937.3 — تمييز الدليل عن جودة CPU

- Unit + Live Core يثبتان أن الرد القانوني يطابق البروتوكول وأن البطاقة تتأثر كما يتوقع السيناريو.
- لا يثبتان أن CPU اختار attribute/race/counter source الأفضل؛ الاختبارات الحية الحالية تختار قيمها يدوياً أو تتحكم بالجهة البشرية.
- تبقى انحيازات Hard first-prefix وfirst-score موثقة في #931، ويجب أن يكون evaluator منفصلاً عن validator.

## 937.4 — الحالة

- ANNOUNCE_ATTRIB/RACE: `NO PROTOCOL BUG FOUND IN REVIEWED PATHS`.
- SELECT_COUNTER: `NO SERIALIZATION BUG FOUND IN REVIEWED PATHS`.
- CPU strategy for these prompts: `OPEN`.
- Higher-bit/multi-count edge tests: `PARTIAL / NOT RUN`.
- لم أشغل Unit/Integration؛ هذه مراجعة مصدر واختبارات موجودة ومقارنة مع Core upstream.
- لا source changes، لا تعديل main، لا merge.

**المصادر:** [announce_race / announce_attribute في playerop.cpp](https://github.com/Fluorohydride/ygopro-core/blob/master/playerop.cpp)؛ [select_counter في playerop.cpp](https://github.com/Fluorohydride/ygopro-core/blob/master/playerop.cpp).

**الخطوة التالية:** العودة إلى الخلل المرجح في #936 وإعداد اختبار WASM max=0 حقيقي. بعد حسمه ننتقل إلى SELECT_OPTION/ANNOUNCE_NUMBER وYes/No strategy على مستوى OCGCore، ونحافظ على مصفوفة واضحة تفصل Core protocol وAdapter validator وCPU evaluator.


---

# الجولة #938 — ANNOUNCE_CARD يتجاهل قيود Core opcodes في CPU والواجهة

**المراجع المحلية:**
- `src/ocgcore/duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`، خصوصاً `cpuAnnounceOptions()` و`fallback()` و`answer()`.
- `src/ocgcore/choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`.
- `tests/integration/ocgcore.test.ts` SHA `831b8dcdbba5690bfba407d38529531681dcc8e4`، اختبار Prohibition قرب 1432.
- نوع `OcgMessageAnnounceCard` في docs لـ`ocgcore-wasm` يعرّف `opcodes: OcgOpCode[]`.

## 938.1 — عقد Core: opcodes هي شرط قانونية البطاقة المعلنة

رسالة OCGCore من نوع ANNOUNCE_CARD لا تعطي قائمة passcodes جاهزة؛ بل تعطي قائمة stack opcodes. يستخدم Core هذه التعبيرات لتحديد ما إذا كانت البطاقة صالحة للإعلان:
- يقيم constants والعمليات الحسابية والمنطقية وعمليات ISCODE/ISSETCARD/ISTYPE/ISRACE/ISATTRIBUTE.
- يتحقق من أن التعبير يعطي true.
- يرفض البطاقة ذات alias في دالة `is_declarable` في مصدر Core الحالي، ويستبعد بعض rule/token records وفق القواعد الداخلية والاستثناءات.
- إذا كانت البطاقة غير موجودة أو `is_declarable` ترجع false، يرسل Core `MSG_RETRY`.

مصدر التحقق: `field::announce_card` و`is_declarable` في `Fluorohydride/ygopro-core/playerop.cpp`. كما يوثق `ocgcore-wasm` أن `OcgMessageAnnounceCard` يحتوي `opcodes: OcgOpCode[]`، وأن هذه opcodes هي تعبير stack لإعلان البطاقة.

## 938.2 — التنفيذ الحالي لا يطبق قيد opcodes

### CPU path

`cpuAnnounceOptions(side)`:
- يبني candidates من كامل Main/Extra deck المعروف للخصم.
- يحسب score من ATK/DEF ونص التأثير/عدد التأثيرات وعدد النسخ.
- لا يستقبل `message.opcodes` ولا يقيّمها.
- إذا لم يجد IDs قابلة للربط بقائمة rows، يرجع fallback من كامل `session.rows`، وهو أوسع من deck الخصم.
- `decision(M.ANNOUNCE_CARD)` يحتفظ بهذه القائمة كـ`announceOptions` ويستخدم أعلى score، من دون فحص شرط Core.

### Human path

في `OcgDuel.answer()`، إذا كان `prompt.announce`:
- يبني ask payload من `[...this.session.rows.values()]` كاملة.
- لا يمرر `message.opcodes` ولا يقدم للواجهة subset قانونياً.
- بالتالي يمكن للمستخدم اختيار اسم لا يحقق التعبير، ثم يستلمه Core كـRETRY.

### Retry / fallback

`fallback(message)` يعيد استدعاء `cpuAnnounceOptions(side)` نفسه و`cpuChoice()`؛ لذلك لا يصلح قيد opcode عند إعادة المحاولة. في حالة Hard ذات top-scored candidate غير قانوني يمكن تكرار الاختيار نفسه لأن Hard لا يضيف noise، حتى يستهلك مسار retry حد المحاولات ويوقف المبارزة بخطأ `OCGCore rejected the selection`.

**التصنيف:** `CONFIRMED SOURCE CONTRACT GAP`؛ احتمال فشل المبارزة عند تقييد opcodes أو اختيار alias/بطاقة غير declarable. لم ألتقط بعد runtime fixture من نسخة WASM المثبتة يثبت RETRY لهذا المسار بعينه، ولذلك يظل `RUNTIME REPRODUCTION = NOT_RUN`.

## 938.3 — لماذا اختبار Prohibition الحالي لا يغلقها

اختبار `CPU answers a real Prohibition ANNOUNCE_CARD prompt through OCGCore and Lua`:
- يستخدم خصم deck مكوناً من 20 نسخة Battle Ox.
- CPU deck مكوناً من 20 نسخة Blue-Eyes White Dragon.
- يثبت أن CPU يعلن بطاقة ويحل Prohibition بلا rejected answer.
- لا يسجل `message.opcodes` ولا يختبر قيد النوع/الخاصية/الاسم ولا alias.
- نجاحه يثبت مسار ANNOUNCE_CARD عام في هذه التهيئة فقط، وليس صحة كل opcode expression.

## 938.4 — Diff التصميمي المطلوب، قبل التعديل

لا نعيد تنفيذ Core interpreter بتخمينات. نحتاج helper موحداً:
1. `isAnnounceCardAllowed(cardRow, opcodes)` يطابق دلالات Core المثبتة، مع int32 overflow/bitwise semantics وalias/token/rule handling.
2. Unit parity table تقارن كل opcode منفرداً ثم التعبيرات المركبة مع نتائج Core.
3. `cpuAnnounceOptions(side, opcodes)` يبني candidates قانونية فقط من deck الخصم، مع إبقاء scoring داخل legal set.
4. عند عدم وجود candidate قانوني في deck الخصم:
   - لا نختار بطاقة من كل CDB بصمت على أنها من deck.
   - نستخدم fallback معلناً إلى جميع البطاقات *القانونية وفق opcodes* فقط إذا كان سياق البطاقة يسمح إعلان أي اسم، وإلا نفشل برسالة واضحة ولا نرسل response غير قانونية.
5. human `announce` payload يعرض فقط البطاقات القانونية، ولا يغير قائمة Deck أو يخمن بطاقات مخفية.
6. كل retry يعيد تقييم نفس opcodes مع نفس الرسالة؛ لا نعيد استخدام candidate invalid ولا نسمح بمحاولات ثابتة متكررة.
7. اختبار OCGCore WASM حي:
   - Override لسكريبت اختبار يطلب `Duel.AnnounceCard(tp, TYPE_MONSTER)` أو predicate أخرى واضحة.
   - الخصم deck يحتوي أعلى-score من غير النوع المعلن + بطاقة صالحة أقل score.
   - تثبت أن CPU يختار من المجموعة الصالحة، ويحصل على HINT_CODE/حل التأثير، و`rejected=[]`.
   - سيناريو إضافي لا توجد فيه بطاقة من النوع المطلوب داخل deck: يتأكد من سياسة fallback الموثقة.
   - سيناريو alias candidate أعلى score مقابل candidate legal.
8. أعد اختبار Prohibition الحالي دون تقليل أي assertion.

## 938.5 — الأثر ونطاقه

- البطاقات التي تستخدم إعلاناً عاماً مثل Prohibition في الاختبار الحالي قد تعمل بصورة سليمة.
- التأثيرات التي تعلن card type/race/attribute/set/code أو شروطاً مركبة مرشحة للتأثر.
- user selection يمكن أن تظهر أسماء غير مقبولة من Core، فتنتج Retry وتجربة مربكة.
- CPU قد يكرر بطاقة غير صالحة، ثم ينتهي حد المحاولات ويقطع المبارزة.
- لا يعني ذلك أن كل ANNOUNCE_CARD معطوب؛ يعتمد على opcode expression والمرشحين وترتيب score.

## 938.6 — الحالة

- `CORE MESSAGE CONTRACT = CONFIRMED (opcodes field)`.
- `CORE VALIDATION = CONFIRMED (is_declarable + MSG_RETRY)`.
- `CPU FILTER = MISSING IN SOURCE PATH`.
- `HUMAN FILTER = MISSING IN SOURCE PATH`.
- `LIVE REPRO = NOT_RUN`; الاختبار الحالي يغطي Prohibition العام فقط.
- `SOURCE CHANGES = NONE`; لا تعديل main أو merge.

**المصادر الخارجية:** [ocgcore-wasm all symbols — OcgMessageAnnounceCard.opcodes](https://jsr.io/@n1xx1/ocgcore-wasm/doc/all_symbols)؛ [ygopro-core/playerop.cpp — is_declarable/announce_card](https://github.com/Fluorohydride/ygopro-core/blob/master/playerop.cpp).

**الخطوة التالية:** تصميم Unit parity evaluator للـopcode expression حسب Core ثم integration fixture محدود، بالتوازي مع حسم #936 SELECT_SUM unbounded. لا نعدل كود الإعلان أو نسمح بقائمة أوسع قبل أن تتطابق نتائج evaluator مع Core الحقيقي.


---

# الجولة #939 — SELECT_PLACE / SELECT_DISFIELD: اختيار أول منطقة قانونية دون تقييم وضع اللوحة

**المراجع المحلية:** `src/ocgcore/choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`; `src/ocgcore/cpuPolicy.ts` SHA `dbb926fcb9581177159be060e913994e4aa90bca`; `src/ocgcore/duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`; `tests/engine/choices.test.ts` SHA `dd6cb6f946084cb5279c99ecc7e64540fa812e97`; `tests/integration/ocgcore-runtime-gaps.test.ts` SHA `33a10e231187aa3ae917e4c45bc2912cdb328b5c`.

## 939.1 — ترتيب الخيارات في المحول

في `choices.ts` يجري بناء القائمة بالترتيب الثابت:
1. اللاعب صاحب prompt ثم الخصم.
2. Monster Zone ثم Spell/Trap Zone.
3. sequence تصاعدياً لكل منطقة.
4. تستبعد فقط المناطق التي يحظرها `message.field_mask`.

ويستخدم نفس المحول لـ`SELECT_PLACE` و`SELECT_DISFIELD`. validator يضمن indexes فريدة، خارج النطاق مرفوضة، والعدد يساوي `message.count`.

## 939.2 — ما يختاره Hard/Normal فعلياً

في `cpuPolicy.ts`، Hard وNormal لا يعددان كل المجموعات القانونية؛ يجربان حجم 0 ثم 1 ثم 2، ويختبران prefix واحداً فقط لكل حجم:
`[0]`, ثم `[0,1]`, ثم `[0,1,2]`...
وبما أن validator لـSELECT_PLACE/DISFIELD يطلب العدد الدقيق:
- عند `count=1` يختار أول zone index قانوني دائماً.
- عند `count=2` يختار أول منطقتين قانونيتين دائماً.
- لا تُقارن جودة كل مجموعة قانونية ولا أهمية كل zone وفق board state.

في `duel.ts`، مسار CPU لـSELECT_PLACE يرجع مباشرة إلى `cpuChoice(prompt,...)` بعد handling خاص لموضع slot عنده قيمة. لا يوجد evaluator يزن تأثير placement أو Link arrows أو الأعمدة أو فتح/إغلاق zones.
ومسار CPU العام لـSELECT_DISFIELD ينتهي أيضاً إلى `cpuChoice` دون اختيار zones حسب تهديد الخصم.

**الحكم:** `CONFIRMED DETERMINISTIC FIRST-LEGAL-ZONE POLICY`; هو قصور استراتيجية، وليس خلل legal response. Core يحدد المسموح، لكن CPU لا يختار الأفضل بين المسموح.

## 939.3 — اختبارات موجودة بالفعل

- Unit `SELECT_PLACE rejects unknown and repeated zone indexes` يثبت حدود الفهارس.
- Unit `SELECT_DISFIELD respects the field mask and returns the exact two-controller zone tuples` يثبت mapping والmask في fixture.
- Live OCGCore Peten/Dark Hole test في runtime-gaps قرب 7215–7331 يثبت prompts فعلية: Spell/Trap zone لـDark Hole وMonster zones لاستدعائي Peten.
- اختبار Peten يستخدم أول indices في test callback ويؤكد أن Core يقبلها.
- لا يثبت أي من هذه الاختبارات أن CPU يزن خيارات المناطق استراتيجياً أو يتجنب حجب مناطق مهمة.

## 939.4 — أمثلة أثر يجب اختبارها

- وضع وحش في منطقة MZONE لا يغلق مكاناً يحتاجه استدعاء Extra Deck لاحقاً، متى كان Core يعرض بدائل.
- وضع Link monster في موضع يساهم بأكبر عدد من الأسهم المفيدة، لا أول slot فقط.
- اختيار Spell/Trap zone لا يحجب مساحة/عموداً مطلوباً لبطاقة أخرى أو يعطل اختياراً تكتيكياً.
- SELECT_DISFIELD يفضل منع zone ذات قيمة لدى الخصم (وحش/عمود/منطقة Extra Deck) على تعطيل مساحة فارغة أو منطقة يملكها CPU عندما يكون كلاهما قانونياً.
- عند وجود عدة مناطق متساوية استراتيجياً، يستخدم seeded tie-break deterministic لا ترتيب list.

هذه السيناريوهات تتطلب قواعد/حالة لوحة واضحة. لا نضيف أوزاناً مبنية على labels فقط.

## 939.5 — خطة التنفيذ والاختبار

1. بناء محول `zoneCandidates` يبقي `field_mask` وplayer/location/sequence كبيانات مصدر الحقيقة.
2. إضافة scorer يعتمد على نوع prompt:
   - SELECT_PLACE: هدف البطاقة، نوع الاستدعاء/الوضع، zone ownership، Link arrows/occupied slots/columns إذا كانت البيانات متاحة وموثوقة.
   - SELECT_DISFIELD: قيمة المنطقة المستهدفة لدى الخصم واحتمال قفل خياراته.
3. لا يسمح scorer بتعديل candidates أو إدخال zone غير موجود؛ يختار فقط مجموعة `selection.valid()` تقبلها.
4. Unit tests لكل masks وعدد المناطق count=1/2/أكثر، خاصة عندما تكون أول منطقة قانونية استراتيجية أسوأ من الثانية.
5. Real OCGCore Integration يستخدم CPU seat Hard، يسجل prompt والرد وحالة field، ويتأكد من legal response ومن أفضل zone وفق fixture.
6. Regression لـDark Hole/Peten live prompt والمجموعات القديمة تبقى كما هي.

## 939.6 — الحالة

- `ZONE ORDER + VALIDATOR = SOURCE/UNIT COVERED` للحالات المحددة.
- `LIVE CORE ZONE MAPPING = EXISTS` من Dark Hole/Peten.
- `HARD/ NORMAL STRATEGY = FIRST LEGAL PREFIX` مثبت من الخوارزمية.
- `CPU ZONE-QUALITY TEST = NOT_FOUND IN REVIEWED FILES`.
- `TESTS RUN = NOT_RUN` في هذه الجولة.
- لا تعديل مصدر، لا main update، لا merge.

**الخطوة التالية:** ربط zone scorer بالـCore card context ثم CPU integration. وقبل ذلك، نراجع `ANNOUNCE_CARD.opcodes` و`SELECT_SUM.select_max` لأنهما قد يمنعان الرد القانوني أو يتسببان في Retry، وهما أعلى أولوية من تحسين تفضيل المناطق.


---

# الجولة #940 — مراجعة سياسة CPU Chain: تكلفة التفعيل وقيمة أهداف غير الوحوش

**المراجع المحلية:** src/ocgcore/duel.ts SHA c3b201bb3a7ac3aa63538b1ab7c489b5837654d3 (cpuChains 1161–1176 وcpuChainScore 1259–1263)؛ src/ocgcore/cpuPolicy.ts SHA dbb926fcb9581177159be060e913994e4aa90bca (shouldCpuChainOnOpponentEffect)؛ tests/engine/cpuPolicy.test.ts SHA 4df93ee7ccf301a8383816e9ebd5871972148c86.

## 940.1 — قبول عام للتأثيرات Counter/Negate

في shouldCpuChainOnOpponentEffect():
- أي candidate من نوع counter يرجع true مباشرة.
- أي بطاقة نصها يحتوي negate ترجع true مباشرة.
- لا توجد مقارنة لفائدة التأثير المقابل مع كلفة تفعيل البطاقة (discard/LP/tribute/banish)، ولا قيمة chain link المراد إبطاله.
- Core يضمن قانونية التوقيت/نوع الهدف، لكن لا يضمن أن الإنفاق الاستراتيجي للبطاقة مجدٍ.

وفي cpuChainScore():
- Counter trap = 100، نص يحتوي negate = 80، Trap عادي=30، غير ذلك=10.
- يضيف 15 للإزالة و5 للسحب/البحث.
- هذا score لا يطرح كلفة التفعيل ولا يميز تعطيل تأثير عالي القيمة عن تأثير منخفض القيمة.

**الحكم:** CONFIRMED STRATEGY LIMITATION؛ قد يحرق CPU Counter Trap/negation على أثر صغير أو غير حاسم طالما Core عرضه قانونياً. لا يوجد دليل أن هذا يؤدي إلى response غير قانوني.

## 940.2 — إغفال أهداف غير الوحوش في التقييم غير النافي

الدالة نفسها تعتبر removal أو neutralizer:
- destroy / banish / return إلى hand/deck / send إلى graveyard/hand / take control / change control.
- Book of Moon-style face-down Defense.

لكنها لا chain لهذه التأثيرات إلا إذا كان strongestOpponentMonster >= 1800.

هذه العتبة تعتمد فقط على أقوى وحش مكشوف لدى الخصم، ولا تحسب:
- Spell/Trap أو Field/Continuous Spell المفعّل في نفس chain.
- عمود/zone أو Equip/Continuous effect قد يكون مصدر الخطر نفسه.
- أن كارت الإزالة قد يكون يستهدف ورقة غير وحشية (عندما يسمح Core بذلك).
- قيمة كلفة الهدف مقارنةً ببقية مصادر الضغط.

مثال مصدرّي: Mystical Space Typhoon ضد Field Spell مؤثر قد لا يُستخدم إذا كان أقوى وحش مكشوف أقل من 1800 أو لا يوجد وحش مكشوف، رغم أن Core أتاح chain قانونياً.

**الحكم:** CONFIRMED HEURISTIC BLIND SPOT؛ أثرها يعتمد على نص البطاقة وهدف chain، ولا يصح وصف كل تجاهل بأنه خطأ.

## 940.3 — منع chain للـown link

cpuChains() ترجع false إذا كان آخر Chain Link مملوكاً للـCPU، وفق تعليق المصدر "It never chains to its own cards". هذا يمنع استجابة CPU جديدة على chain link خاص به، مهما كان نوع التأثير. يجب مراجعة أمثلة upstream وقواعد priority/SEGOC قبل تغييره؛ لا نعدّه bug قواعد دون سيناريو OCGCore حي يثبت أن نافذة قانونية مهمة قد أُهملت.

## 940.4 — الاختبارات الحالية وحدودها

Unit الاختبار CPU chains non-negating removal only against a meaningful opponent threat يثبت:
- bounce trap على وحش ATK=3000 يقبل.
- نفس التأثير مع ATK=1200 يرفض.
- chain إلى own link يرفض.
- Counter Trap يقبل حتى عندما لا يوجد وحش.
- Draw 2 وحده لا يكفي.
- Book of Moon يقبل مع تهديد 3000 ويرفض مع 1200.

لا يوجد ضمن الاختبار المذكور سيناريو Backrow/Field Spell قيم، أو تقييم cost-vs-chain-link value، ولا Integration matchup على Core يثبت جودة الاستجابة. لا ننشئ Unit جديدة تكرر ما سبق؛ نضيف الحالات الناقصة.

## 940.5 — خطة تحسين آمنة

1. تحليل chain link الفعلي: card code, effect description, type, affected target(s), chain speed/window, negate applicability. لا نعتمد على "negate" regex وحده.
2. حساب كلفة الرد: LP after cost, discard value, tribute material value, once-per-turn, card advantage, احتمال أن الرد يحمي/ينقذ target.
3. تقييم تهديدات الوحوش والـBackrow بشكل مستقل؛ لا تستخدم حد ATK واحداً لتعريف جميع مصادر الخطر.
4. خصّص tests لسيناريوهات: destroy/negate Field Spell، negate Draw 1، remove 2500 ATK attacker، Book of Moon ضد وحش يهدد، Counter Trap مع كلفة discard مقابل تأثير منخفض القيمة، Counter Trap ضد summon-critical effect.
5. Integration مع OCGCore الحقيقي حيث يكون chain prompt من Lua أصلية، وتثبت accepted response + resolution outcome، لا مجرد shouldCpuChain return.
6. لا نغير قاعدة "لا chain على own link" قبل إثبات priority case من Core في نافذة حقيقية.

## 940.6 — الحالة

- LEGALITY = CORE-GATED في المرشحين المقدّمين للـCPU.
- NEGATE/COUNTER VALUE = COARSE.
- BACKROW THREAT VALUE = UNDERMODELED.
- OWN-LINK RESPONSE = POLICY EXCLUSION; RULE STATUS NEEDS CORE CASE.
- SOURCE REVIEW = STATIC_ONLY؛ TESTS RUN = NOT_RUN.
- لا source edits ولا main/merge.

**الخطوة التالية:** مراجعة tests/ocgCpuBenchmark.ts وscripts/ocgMessageMatrix.ts: هل benchmark يقيس فعلاً جودة القرارات والنتائج أم latency/legality فقط؟ وهل matrix يميز الـprompt coverage عن الـmessage-display coverage بدقة؟ هذه بوابات لم تكتمل في CI #827.


---

# الجولة #941 — تدقيق أداة OCGCore CPU Benchmark: ما تقيسه وما يمكن أن تفوته

**المراجع:** tests/ocgCpuBenchmark.ts SHA 234b5a4ebeb1870ab5bad084eb41601364460ff9 (257 سطراً)، وملف workflow quality-gates.yml على فرع التدقيق. مراجعة ساكنة فقط؛ لم أشغل benchmark.

## 941.1 — ما هو جيد في التصميم الحالي

- يستخدم OCGCore الحقيقي وOcgDuel production CPU path مع ask=null؛ ليس محاكاة مصطنعة لنتائج المبارزة.
- Hard وNormal يتواجهان على نفس character decks في كل paired matchup.
- كل زوج يستخدم نفس OCGCore seed، ونفس ترتيب الدكات والـstarting seat، ثم يبدل صعوبة كل مقعد بين المباراتين.
- starting seat يتغير بالتناوب بين الأزواج، وpairingValidation يقارن أعداد بدايات Hard/Normal.
- يحصي wins/losses/draws، أسباب الفشل، أنواع prompts/responses، Rejected responses، turns، وتوقيت القرارات P50/P95/P99.
- يقيّد عدد المبارزات إلى زوجي 2..200 ويفحص seed كعدد صحيح غير سالب.
- يعلن بنفسه أنه مقارنة داخل المشروع ولا يدعي التفوق على WindBot أو yugioh_AI أو البشر.

**الحكم:** paired matchup design صالح كخط أساس داخلي نسبي، مع قيود حجم العينة المذكورة أدناه.

## 941.2 — لا يقيس Hard ذكاءً أعمق من Normal

policy_definition يقر بأن:
- Search depth = 1.
- Tree search = false.
- Hard = نفس legal-choice scoring heuristic مع judgement noise=0.
- Normal = نفس heuristic مع noise ±120.

إذن حتى لو فاز Hard بنسبة أعلى، فهذا لا يثبت أن لديه بحثاً أعمق أو فهماً أفضل للبطاقات؛ يثبت فقط أن إزالة ضجيج التقييم حسنت/لم تحسن نتائج العينة. يجب عدم استعمال هذا benchmark وحده كدليل أن CPU Hard "ذكي" أو أنه يعادل محركاً خارجياً.

## 941.3 — فجوة تسجيل run بلا نتيجة نهائية

المسار:
- runCompleted يصبح true بمجرد أن Promise الخاصة بـduel.run() تعود دون throw.
- completed++ يزيد مباشرة.
- winner يساوي ending?.winner ?? -1.
- إذا لم يوجد ending event، لا تُحتسب النتيجة كفوز أو خسارة أو تعادل.
- summary.duels_completed مع ذلك يحتسبها كمكتملة؛ duels_failed يحتسب exceptions فقط.
- pairingValidation يعتبر الزوج صالحاً إذا matchups/seeds/decks/difficulty/first متطابقة؛ لا يشترط أن تكون المباراتان انتهتا بنتيجة معروفة.
- لذلك قد يظهر pair valid وduels_completed دون أن تدخل النتيجة في denominators لـresults_by_difficulty أو draw_rate، إذا رجع run بلا end event.

في التشغيل الطبيعي ينبغي أن يرسل OcgDuel end event عند next.ended، لكن benchmark يجب أن يفرض invariant صريحاً بدلاً من افتراضه. التصنيف BENCHMARK REPORTING GAP / CONDITIONAL، وليس دليلاً أن التشغيلات الحالية كانت بلا event.

**التحصين المقترح (غير مطبق):**
- بعد runCompleted، إذا لم يصل ending event أو كان winner خارج {-1,0,1}، سجل failure واضحاً، ولا تعد المباراة completed صالحة.
- pairingValidation يشترط لكل leg end event ونتيجة متوافقة.
- summary يميز run_returned وduel_result_recorded، ولا يدمجهما في عداد واحد.
- تحقق أن مجموع نتائج كل مستوى (wins+losses+draws) يساوي عدد legs المكتملة الصحيحة لكل policy.

## 941.4 — ضعف تغطية الـmatchups/العينة

- N الافتراضي 24 (12 paired matchups) حد أدنى مفيد ك smoke baseline، وليس دليلاً إحصائياً كافياً وحده للحكم العام.
- اختيار decks deterministic بصيغ (matchup * 7 + 1) و(matchup * 11 + 5)؛ هذا قد يعطي تكرار/تحيزاً لبعض decks بحسب طول OPPONENTS، ولا يوجد في السكربت قياس صريح لتنوع كل deck وعدد مرات ظهوره.
- يبدأ كل زوج بالـsame starting seat، ويبدل فقط صعوبة المقعدين؛ هذا صحيح للمقارنة pairwise. بداية اللاعب متوازنة عبر الأزواج، لكن يجب أن نحتفظ بتقرير distribution per deck/per first-player.
- لا توجد confidence intervals أو اختبار دلالة، ولا matrix متعددة البذور × الشخصيات × نوع matchup في report.
- قياس P95/P99 في عينة صغيرة قد يكون غير مستقر، خصوصاً عند N=24.
- benchmark لا يضمن ظهور prompt بعينه؛ prompt_types مجرد ما حدث في هذه العينة. نجاحه لا يعني أن ANNOUNCE_CARD/SELECT_SUM/SELECT_OPTION/Counter/Zone prompts قد نُفذت.
- لا يثبت الأداء على Android/WebView أو RAM/heat؛ ويصرح بذلك.

## 941.5 — قيود seed

التحقق يقبل أي Number.isSafeInteger(SEED)، لكن gameSeed يحسب عبر SEED * 100000 + matchup. قيمة SEED كبيرة جداً قد تتجاوز safe integer بعد الضرب، فتفقد الدقة قبل تحويل coreSeed إلى 32-bit.
لم يظهر أن الاستخدام الحالي يمرر مثل هذه القيم؛ لكنها فجوة تحقق CLI. يمكن استخدام BigInt أو وضع الحد الأعلى لـSEED بناء على N/2 لضمان exact integer.

## 941.6 — خطة رفع جودة benchmark

1. الإبقاء على التصميم المزدوج وتوسيع الإعداد الافتراضي إلى مجموعة seed/deck أكثر تنوعاً عند توفر runner موثوق.
2. إضافة نتائج per matchup وper deck وfirst-seat، مع confidence intervals أو Bootstrap paired differences، دون تقديم وعود مبالغ بها.
3. شرط نهاية صالح وصريح لكل leg، وتساوي عدد النتائج مع عدد المباريات المكتملة.
4. assertions على التغطية الدنيا لأنواع prompts الحرجة، أو نشر التغطية كـcoverage غير مكتمل صراحةً بدلاً من Full pass.
5. قياس win/split/draw per matchup؛ لا تجمع النتائج فقط على مستوى عام.
6. قياس latency مستقلاً عن win rate، وتحديد أن زمن CPU decision لا يشمل build/runner overhead.
7. تبقى مقارنة WindBot أو غيره مشروع benchmark مستقل يتطلب Deck/rules/banlist/seed interface matched؛ لا تستخدم ادعاءات تفوق بلا ذلك.

## 941.7 — الحالة

- BENCHMARK REAL CORE = SOURCE-CONFIRMED DESIGN؛ لم يشغل حالياً.
- PAIRED SEAT/SIDE BALANCE = SOURCE PASS.
- HARD VS NORMAL = NOISE DIFFERENCE, NOT SEARCH DEPTH.
- NO-END-EVENT COUNTING = CONDITIONAL REPORTING GAP.
- MATCHUP DIVERSITY / CONFIDENCE = LIMITED.
- PROMPT COVERAGE GUARANTEE = ABSENT.
- TESTS/BENCHMARK RUN = NOT_RUN؛ CI #827 تخطى CPU benchmark.
- لا مصدر تطبيقي تغير ولا main/merge.

**الخطوة التالية:** فحص OCG message matrix لمعرفة ما إذا كان قياس المصفوفة static-only يبالغ في عدد الرسائل المغطاة، ثم تجميع CPU prompt test matrix بحيث يرتبط كل prompt بحالة Core وقرار CPU وOutcome بعد الحل، لا بعدد مراجع المصدر فقط.


---

# الجولة #942 — تدقيق مولّد اختيارات OCGCore Fuzz: لا يضمن دائماً أن اختياراته قانونية

**المرجع:** tests/ocgFuzz.ts SHA 1a13973da59e9efaf605dcaad979730ff926c6b0 (673 سطراً)، مع مسار واجهة ANNOUNCE_CARD في src/ocgcore/duel.ts.

## 942.1 — fallback غير متحقق في SELECT

في randomHuman() عند prompt.t === 'select':
- يجرب حتى 50 مجموعة عشوائية.
- إن كان عدد البطاقات <=14، ينشئ كل subsets ويبحث عن أول مجموعة تحقق p.validate.
- لكن إن كان عدد البطاقات >14 ولم تنجح 50 محاولة، يرجع p.cards.slice(0,p.min) دون فحص p.validate.
- هذا قد يرسل اختياراً غير صالح في exact-sum/tribute/selection validator مع أن مجموعة قانونية أخرى قد تكون موجودة.
- رفض OCGCore لهذا الاختيار سيُسجل كـfuzz failure، مع أن سبب الاختيار هنا هو مولّد الاختبار الذي أرسل fallback غير قانوني.

**الحكم:** `CONFIRMED FUZZ-HARNESS LEGALITY GAP` في فرع القوائم الأكبر من 14. لا يثبت أن أي تشغيل قد فشل لهذا السبب؛ لم نشغّل هذا المسار الآن.

**الإصلاح المقترح:** لا ترسل fallback غير متحقق. أضف bounded search/iterative subset sampler يضمن أن كل response تُرجعها إما p.validate=true أو معلومة صريحة أن harness لم يجد اختياراً. في الحالة الأخيرة يسجل duel كـ`inconclusive / generator exhausted`، لا يرسل اختياراً باطلاً ويصنف Core على أنه رفض.

## 942.2 — ANNOUNCE_CARD في Fuzz يعيد إنتاج فجوة #938

randomHuman() عند prompt.t === 'announce' يختار عشوائياً من p.cards. لكن OcgDuel.answer() يمرر جميع session.rows إلى ask في ANNOUNCE_CARD، دون تصفية message.opcodes. لذلك اختيار عشوائي قد لا يحقق Card announcement expression، أو يكون alias/token غير مسموح.

- الـCore يرفض هذه البطاقة بشكل صحيح ويرسل RETRY.
- fuzzer يعتبر كل rejected answer فشلاً.
- لذلك بعض النتائج المحتملة قد تكون false positives مصدرها generator غير مقيد، مع بقاء فجوة ANNOUNCE_CARD الحقيقية في adapter/UI كما وثق #938.

**النتيجة:** يجب إصلاح/توحيد opcode filter في التطبيق أولاً، ثم يجعل Fuzz generator يختار فقط من المرشحين الذين يجتازون predicate نفسه، مع parity test مقابل Core. لا تُخفى retries ولا نقلل assertion؛ نصلح مصدر الاختيار غير القانوني.

## 942.3 — 4000 prompt safety guard لا يفشل البوابة

- إذا تجاوز human random أكثر من 4000 تفاعل، يرجع SURRENDER.
- ask wrapper يحصي هذا في fuzzGuardSurrenders.
- OcgDuel ينهي المبارزة عبر مسار استسلام اللاعب.
- بعد رجوع duel.run() دون throw، يضبط السكربت metrics.completed=true.
- شرط process.exitCode النهائي لا يفحص fuzzGuardSurrenders؛ يفحص failures وrejectedCount وfieldStateMismatches وuidMoveIdentityMismatches فقط.

**الحكم:** `CONFIRMED FALSE-COMPLETION RISK`: يمكن للمبارزة التي انتهت بسبب guard أن تُحسب completed دون اعتبار guard surrender فشلاً. لا نثبت أن guard تفعّل في #827؛ التشغيل أُلغي قبل نهاية Fuzz.

**الإصلاح المقترح:** أي fuzzGuardSurrenders >0 يجب أن يجعل run inconclusive/failed (حسب سبب guard)، ويجب أن يتطلب Fuzz وصول duel إلى نتيجة طبيعية من Core لا انتهاءً اصطناعياً بحارس الاختبار. لا تصنف surrender guard كخسارة أو نتيجة استراتيجية.

## 942.4 — ما هو جيد في Fuzz الحالي

- يستخدم OCGCore الحقيقي مع adapter production، والـhuman random يختار من prompts المعروضة وليس من response protocol مخترع.
- يراقب قبول/رفض الردود، field projection، UID continuity، chain snapshots، أنواع الرسائل والقرارات.
- يميز raw chain history عن unresolved Core links، ويعترف أن WIN قد ينهي chain قبل CHAIN_END.
- يصدر traces وfailure samples، وFUZZ_ONLY يعيد تشغيل duel محدداً مع prompts/messages كاملة.
- limitations تقول صراحة إن هذا legality/stability fuzz وليس benchmark لجودة CPU.
- يقيس لاعباً بشرياً عشوائياً مقابل CPU الحالي، وليس CPU Hard مقابل Normal؛ لا يعوض benchmark:ocgcore.

## 942.5 — مراجعة إضافية لمولد الحالات

- اختيار zones عشوائي لكنه من القائمة legal التي قدمتها الواجهة، ويختار indexes فريدة حتى count.
- position يختار atk/def فقط في prompt الذي تعرضه OcgDuel عندما يكون الخياران القانونيان face-up attack/defense؛ prompt ذي خيارات أخرى يمر بمسار option/selection.
- yesno/option/chain/main تختار من choices التي قدمها prompt أو من قيم بروتوكول محددة.
- select-card validator لرسائل SELECT_CARD البسيطة قد يكون undefined عمداً لأن Core يقيد العدد والفهارس؛ أنواع selection الأخرى تحصل على validator من adapter.
- مع ذلك يجب إضافة postcondition عام: كل response من مولّد Fuzz تمر عبر legality check متاح قبل الإرسال، وأي prompt لا يقدم validator خاصاً يظل خاضعاً لحدود الرسالة الأصلية.

## 942.6 — ملاحظة على coverage داخل Fuzz

- Fuzz يشغّل random human + CPU policy الافتراضي؛ لا يفرض CPU Hard أو يوازن صعوبات المقاعد.
- prompt_types_by_actor يوضح أي جانب أرسل prompt، لكن لا يثبت أن كل نوع ظهر أو أن كل payload variant جُرب.
- observed_card_codes تجمع codes من رسائل Core وzone queries الداخلية، وهي ليست قائمة ما شاهده اللاعب؛ السكربت نفسه يحذر من ذلك.
- لذلك نجاح Fuzz لا يغلق strategic AI coverage ولا deck/card correctness كاملة.

## 942.7 — الحالة

- `FUZZ CORE = REAL OCGCORE DESIGN`.
- `SELECT GENERATOR (>14) = CONFIRMED INVALID FALLBACK POSSIBILITY`.
- `ANNOUNCE GENERATOR = UNFILTERED; LINKS TO #938`.
- `GUARD SURRENDER = NOT GATED`.
- `FIELD/CHAIN/UID ORACLES = SOURCE PRESENT; CI #827 Fuzz cancelled before conclusion`.
- `TESTS RUN = NOT_RUN` في هذه الجولة.
- لا source edit ولا main/merge.

**الخطوة التالية:** إصلاح مولّد Fuzz ليضمن legal responses ولا يصنف generator exhaustion كـCore failure؛ إصلاح ANNOUNCE_CARD opcode path؛ إضافة guard-run classification؛ ثم تشغيل نفس 100 seeds وعدم تقليل أي assertion. وبعدها نعود إلى OCG message matrix static coverage وحدودها.


---

# الجولة #943 — تدقيق OCG Message Matrix: الجرد صحيح كفهرس ساكن، لكنه ليس قياس تغطية

**المراجع:** `scripts/ocgMessageMatrix.ts` SHA `3bd46f317cf99ada6aff3e98e18efb335fddbe49`؛ `src/ocgcore/session.ts` SHA `0584969c9fc883e4143c9b3167a37a6d9275457c`؛ `src/ocgcore/duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`؛ `src/ocgcore/choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`.

## 943.1 — حدود scanner نفسه

الأداة:
- تستخرج enum names من `OcgMessageType` في وقت التشغيل.
- تفحص وجود regex مثل `case M.NAME` في كامل ملف `choices.ts` أو كامل ملف `duel.ts`.
- تفحص شروط `message.type === M.NAME` في مقطع answer، أو في كامل duel.ts.
- تبحث عن أي ظهور نصي `M.NAME` في بقية ملفات `src/ocgcore/**/*.ts`.
- تجمع كل اختبارات `tests/**/*.ts` في نص واحد وتضع `test_reference=true` إذا ظهر اسم enum.
- لديها استثناء صريح لـRETRY/WIN لأنها تُعالج في session lifecycle.

**نتيجة مهمة:** أسماء الحقول `duel_update_case` و`duel_condition_anywhere` ليست تحليلاً AST ولا تحققاً من نطاق دالة update:
- regex الخاص بـ`updateCase` يبحث عن `case M.NAME` في كامل duel.ts؛ وقد يلتقط switch مساعداً مثل `selectionLocationInvalidated()`، لا switch `update()` فقط.
- regex الخاص بـ`duelConditionAnywhere` يلتقط أي شرط type في الملف حتى لو كان لتصفية اختيار/سلوك جانبي.
- regex لا يزيل التعليقات أو السلاسل النصية؛ ذكر نوع رسالة في تعليق يمكنه إظهار reference.
- `test_reference` يعني أن الاسم ورد في أي موضع في ملفات الاختبار؛ لا يتحقق من assertion أو أن الاختبار شُغّل أو أنه ولّد الرسالة من Core.
- لا يقرأ traces أو artifacts أو payload variants، ولا يقارن response مع Core outcome.

**الحكم:** `STATIC SOURCE INVENTORY = USEFUL`; `MESSAGE COVERAGE METRIC = NOT PROVEN`. أرقام prompt_cases/update_cases/test_reference لا يجوز عرضها كنسبة رسائل مغطاة أو كدليل على سلامة التنفيذ.

## 943.2 — ما الذي يمكن أن نثق به

- تعداد enum عبر `OcgMessageType` يحصر الأسماء والقيم الموجودة في نسخة الحزمة التي ثُبتت في lockfile.
- `prompt_case` أقوى من مجرد test_reference لأنه يحدد وجود case نصي في choices.ts، لكنه لا يثبت صحة mapping أو legality.
- `sessionResultHandling` لـRETRY/WIN مبرر بوجود مسار فعلي في session.advance() وduel.run().
- الأداة نفسها تصرح صراحة أنها static-only، وأن test reference لا يثبت جميع payload variants، وأن الأنواع بلا runtime reference تحتاج تصنيف unused/ignored/missing handler. هذه الحدود صحيحة ويجب الحفاظ عليها.

## 943.3 — تصنيف مراجعة الأنواع الـ15 بدلاً من عدّها كـ15 عيباً

المجموعة القديمة `review_required=15` لا تعني 15 خطأ. المراجعة المقارنة مع تعريفات الحزمة ومواقع emission في Core فرّقت بين الأنواع:

| النوع | الدليل الحالي | التصنيف المبدئي |
|---|---|---|
| AI_NAME | API debug `SetAIName` في libdebug.cpp | debug/presentation؛ ليس prompt مبارزة عادي |
| SHOW_HINT | API debug `ShowHint` في libdebug.cpp | debug/presentation؛ لا دليل حالياً على اعتماده في تدفق البطاقات القياسي |
| REQUEST_DECK | تعريف الحزمة يصفه deprecated / Not used | obsolete في واجهة WASM الحالية؛ لا نضيف handler بلا emission trace |
| REFRESH_DECK | تعريف الحزمة يصفه deprecated / Not used | obsolete؛ لا نخلطه مع SHUFFLE_DECK أو RELOAD_FIELD |
| TAG_SWAP | Core يصدره عند تبديل tag player/deck/hand/extra | غير مغطى في نموذج 1v1 الحالي؛ إما نطاق مستبعد موثق أو ميزة tag مستقلة |
| DAMAGE_STEP_START | Core يصدره فعلياً في processor.cpp عند دخول Damage Step | رسالة حقيقية غير معالجة صراحة في UI adapter؛ تحتاج قرار presentation/trace |
| PLAYER_HINT | Core يصدره لإضافة/إزالة player effect descriptions | رسالة حقيقية غير معالجة صراحة في UI adapter؛ قد تفقد UI indicator/hint، لا يثبت فساد حالة المحرك |
| HAND_RES | Core يصدر نتيجة RPS بعد اختيارات اليد | presentation result غير معروض صراحة؛ نحتاج trace يحدد هل UI يجب أن يبين النتيجة |
| MATCH_KILL | Core يصدره في حالة effect match-kill أثناء battle damage | رسالة حقيقية نادرة/مرتبطة بنمط المباراة؛ غير مغطاة كميزة match-flow في الوضع الحالي |
| CUSTOM_MSG | واجهة custom message عامة؛ لا يوجد contract عرض عام في اللعبة | extension/presentation غير مصنفة؛ يجب البحث عن scripts التي تستعملها قبل تقرير تجاهلها |
| CHAINED | نوع في enum/type union؛ لم نثبت emission ضمن runtime standard | يحتاج تحقق emission trace؛ لا نصنفه unused نهائياً |
| CREATE_RELATION | نوع في enum/type union؛ لا يوجد handler adapter | يبدو auxiliary relation notification؛ يلزم إثبات هل ينتج من إصدار Core المثبت |
| RELEASE_RELATION | مثل CREATE_RELATION | auxiliary relation notification؛ لم يثبت أنه مطلوب لعرض duel state |
| START | نوع lifecycle في OcgMessage union؛ session يقوم ببدء duel منفصلاً | لا يوجد handler UI؛ يلزم تحديد هل يصل فعلاً في الرسائل من WASM وهل يحتاج فقط تجاهلاً صريحاً |
| WAITING | OcgProcessResult.WAITING منفصل عن OcgMessageType.WAITING؛ `session.advance()` يتعامل مع process status | لا نخلط process status مع message enum؛ يلزم trace لنوع الرسالة ذاته |

**مصادر emission المستخدمة:** `processor.cpp` يرسل DAMAGE_STEP_START؛ `field.cpp` يرسل PLAYER_HINT وTAG_SWAP؛ `operations.cpp` يرسل MATCH_KILL؛ `playerop.cpp` يرسل HAND_RES؛ `libdebug.cpp` يربط AI_NAME وSHOW_HINT بدوال debug. هذه دلائل من نسخة EDOPro Core التي راجعتها، وتبقى المطابقة النهائية للـWASM المثبت مطلوبة.

## 943.4 — تحسين matrix المطلوب (لم يُنفذ)

بدلاً من regex status واحد، ينبغي أن يصبح السجل multi-axis:
1. `protocol_type_exists`: من enum/type union.
2. `core_emission_evidence`: none / source-emitted / runtime-observed.
3. `session_control_handling`: process status / retry / win / other.
4. `prompt_adapter`: case + payload mapping + response builder + validator.
5. `projection_handler`: handler داخل دالة update المحددة أو classified ignored.
6. `ui_event_mapping`: event generated / intentionally none / missing.
7. `integration_trace`: test id + observed message type + payload variant + resulting board/outcome.
8. `test_execution`: exact CI run/commit + pass/fail/not-run.
9. `scope_classification`: standard 1v1 / tag / debug / deprecated / custom extension.

ويجب أن يولد التقرير قائمة منفصلة:
- Missing gameplay handler.
- Missing presentation only.
- Intentionally unsupported protocol family (مع سبب ونطاق).
- Deprecated/not emitted.
- Runtime evidence not yet collected.

لا نغير الرسائل التي لا نعرفها إلى default silent ignore من دون classification؛ كما لا نضيف handler شكلياً لكل enum value إذا كان نوعاً deprecated أو خارج النمط.

## 943.5 — نتيجة فحص dispatcher الحالية

`session.advance()`:
- يزيل RETRY من الرسائل المعادة ويعيد نفس `lastPrompt` مع `retry=true`.
- يتعامل مع WIN أو OcgProcessResult.END كإنهاء.
- عند OcgProcessResult.WAITING يأخذ آخر رسالة ذات `player` كـprompt.
- يجمع بقية الرسائل في batch ويترك `OcgDuel.update()` يعالجها.
- لذلك وجود enum `WAITING` لا يساوي حالة `OcgProcessResult.WAITING`; يجب عدم استعمال كلمة WAITING في تقرير matrix دون تحديد النوع.

`OcgDuel.update()` لا يحتوي default يرفع خطأ عند رسالة غير معالجة؛ الأنواع غير المعالجة تتجاوز switch بصمت. هذا قد يكون مقصوداً للرسائل presentation/obsolete، لكنه يجعل التصنيف والـtrace مهمين؛ لا نثبت خطأ قواعد من عدم وجود case وحده.

## 943.6 — حالة الجولة

- `MATRIX SCRIPT = SOURCE-REVIEWED`.
- `MATRIX NUMBERS = SOURCE-REFERENCE COUNTS ONLY`.
- `15 REVIEW FLAGS ≠ 15 BUGS`.
- `DAMAGE_STEP_START / PLAYER_HINT / HAND_RES / TAG_SWAP / MATCH_KILL`: Core source emission موجود، وغياب UI case ثابت؛ الأثر presentation/scope يحتاج trace وقرار.
- `REQUEST_DECK / REFRESH_DECK`: تعريف الحزمة يصفهما deprecated / Not used.
- `CREATE_RELATION / RELEASE_RELATION / CHAINED / CUSTOM_MSG / START / WAITING`: تصنيف runtime النهائي ما زال غير محسوم.
- لا تشغيل جديد لـ`audit:ocg-messages` ولا قراءة Artifact حديثة لأن CI #827 تخطى هذه الخطوة.
- `TESTS RUN = NOT_RUN`; `SOURCE CHANGES = NONE`; لا main/merge.

**المصادر المرجعية:** [ocgcore-wasm 0.1.6 OcgMessageType enum](https://jsr.io/@n1xx1/ocgcore-wasm/doc/~/OcgMessageType)؛ [EDOPro core constants](https://github.com/edo9300/ygopro-core/blob/e7f3e9b461c09c1aca63a291883bb33ac21d6f58/ocgapi_constants.h)؛ [processor.cpp](https://github.com/edo9300/ygopro-core/blob/e7f3e9b461c09c1aca63a291883bb33ac21d6f58/processor.cpp)؛ [field.cpp](https://github.com/edo9300/ygopro-core/blob/e7f3e9b461c09c1aca63a291883bb33ac21d6f58/field.cpp)؛ [operations.cpp](https://github.com/edo9300/ygopro-core/blob/e7f3e9b461c09c1aca63a291883bb33ac21d6f58/operations.cpp)؛ [libdebug.cpp](https://github.com/edo9300/ygopro-core/blob/e7f3e9b461c09c1aca63a291883bb33ac21d6f58/libdebug.cpp).

**الخطوة التالية:** تدقيق public utility `cardMatchesOpcode()` المتاحة في الحزمة pinned؛ قد توفر evaluator لإعلانات البطاقة، لكن يلزم التحقق من parity لكل opcode قبل استعمالها. بعدها تصميم message-matrix v2 متعدد المحاور، دون تغيير gameplay.


---

# الجولة #944 — تدقيق cardMatchesOpcode: وظيفة مفيدة في الحزمة، لكن لا نستخدمها قبل اختبار ISATTRIBUTE

**المراجع المحلية:**
- `package-lock.json`: `ocgcore-wasm@0.1.6`, npm tarball integrity `sha512-fU1LAv3Y48ak1ppkPShN7Qq60rmRN1ZaLOpN1KJiDnPIjl+xgKOUnRbTaEPCHY6ws3fQmtsIm2B1SQjKmUe55Q==`.
- `src/ocgcore/duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`: current ANNOUNCE_CARD filtering absent.
- upstream repository `n1xx1/ocgcore-wasm` current default source: `src/opcodes.ts` SHA `1d627d1e39b3774c4c33c0859b574d1315cee75f`; package.json at that default source reports version `0.1.7`, not the project-pinned `0.1.6`.
- Core upstream commit `e7f3e9b461c09c1aca63a291883bb33ac21d6f58`, `playerop.cpp`, `is_declarable()`.

## 944.1 — اكتشاف API جاهز

توثيق JSR للإصدار `0.1.6` يعرض exported utility:
`cardMatchesOpcode(card: OcgCardData, opcodes: OcgOpCode[]): boolean`.
إذن لا يلزم أن نكتب stack interpreter خاصاً بنا قبل التأكد مما إذا كان helper المرفق يفي بالمطلوب.

كما أن `OcgCardData` يحمل خصائص `code`, `alias`, `type`, `race`, `attribute`, و`setcodes`؛ وهي المدخلات التي تحتاجها أغلب opcode predicates.

**تصحيح لخطة #938:** لا نبني interpreter مستقل مباشرة. الخطوة الأولى هي إثبات سلوك helper في نسخة `0.1.6` المثبتة، ثم مقارنة نتائجه مع Core.

## 944.2 — اختلاف مقلق في المصدر الحالي للحزمة

في مصدر `n1xx1/ocgcore-wasm` الحالي (الذي يحمل package version 0.1.7 عند الفحص) داخل `src/opcodes.ts`:
- فرع `ISATTRIBUTE` يسحب القيمة المطلوبة من stack.
- لكنه يدفع النتيجة عبر `BigInt(card.code) & val`.
- بينما Core `is_declarable()` يستخدم `UNARY_OP_OP(OPCODE_ISATTRIBUTE, attribute, &)`، أي يقارن `card.attribute` مع الـmask، لا passcode.

هذا اختلاف ظاهر في المصدر الحالي؛ يبدو خطأً في implementation helper على فرع الحزمة الحالي. لكن لا يجوز إسقاطه تلقائياً على نسخة المشروع المثبتة:
- المشروع pin إلى `0.1.6`.
- مصدر GitHub الذي فحصته package.json فيه `0.1.7`.
- لم أتمكن من الحصول على ملف المصدر الحرفي من tarball `0.1.6` في هذه المراجعة، لذلك `0.1.6 ISATTRIBUTE STATUS = NOT_VERIFIED`.

**الحكم:** `UPSTREAM CURRENT SOURCE WARNING`; ليس `CONFIRMED BUG IN PINNED 0.1.6`. لا نستعمل helper في production filter حتى نتحقق من الإصدار المثبت.

## 944.3 — اختبار parity لازم قبل إصلاح ANNOUNCE_CARD

في نفس runtime وبالبيانات نفسها:
1. أرسل opcode sequence من Core لبطاقة مرجع attribute معلوم (مثلاً LIGHT مقابل DARK).
2. شغّل `cardMatchesOpcode(cardData, opcodes)` من الحزمة المثبتة `0.1.6`.
3. أرسل البطاقة نفسها إلى OCGCore عبر ANNOUNCE_CARD وتحقق من HINT_CODE أو RETRY.
4. أكرر الاختبار على attributes متعددة، وعلى combined opcodes، وعلى card aliases/tokens مع/بدون ALLOW flags، وعلى ISCODE/ISTYPE/ISRACE/ISSETCARD.
5. أضيف specifically passcodes تحقق بالصدفة `code & attributeMask !== 0` مع attribute مختلف، حتى يكشف خطأ card.code مقابل card.attribute.
6. أقارن النتائج كجدول truth table، وأي اختلاف يجعل helper غير صالح للفلترة حتى يُصلح upstream أو نستعمل implementation موثوقاً آخر.
7. أضيف Core test لبطاقات استثناء Marine Dolphin/Twinkle Moss حتى لا يزيلها فلتر غير مطابق.

## 944.4 — مسار استخدام آمن بعد إثبات parity

عند اجتياز parity:
- مرر `message.opcodes` إلى CPU candidate builder وHuman announce UI.
- حوّل كل CDB row إلى `OcgCardData` وفق الحقول الصحيحة، لا من بيانات UI display غير المكتملة.
- أبق score للـCPU داخل legal candidates فقط.
- لا تستخدم كامل `session.rows` كـfallback إلا إذا كانت جميعها قد اجتازت opcode filter، ولا تصفها بأنها deck opponent.
- Fuzzer يستعمل نفس filter الموثوق، مع إبقاء Core retry assertion فعالاً.
- إذا لم توجد بطاقة معلنة legal في deck الخصم، لا تختلق مرشحاً؛ حدد سياسة اختيار ضمن القائمة القانونية التي يسمح بها effect/script، أو اجعل الاختبار inconclusive مع سبب صريح.
- حافظ على اختبار Prohibition الحالي وأضف constrained announce tests.

## 944.5 — الحالة

- `API EXISTS IN PINNED PACKAGE DOCS = CONFIRMED`.
- `CURRENT UPSTREAM 0.1.7 ISATTRIBUTE IMPLEMENTATION = SOURCE MISMATCH AGAINST CORE`.
- `PINNED 0.1.6 SOURCE PARITY = NOT_VERIFIED`.
- `PRODUCTION FILTER = NOT_IMPLEMENTED`.
- `CORE RUNTIME PARITY TEST = NOT_RUN`.
- لا source changes، ولا تغيير main أو merge.

**المصادر:** [JSR ocgcore-wasm 0.1.6 API](https://jsr.io/@n1xx1/ocgcore-wasm)؛ [current opcodes.ts source](https://github.com/n1xx1/ocgcore-wasm/blob/70003ac4ffc55c32f4061d405a926a693ee2cc6a/src/opcodes.ts)؛ [EDOPro playerop.cpp](https://github.com/edo9300/ygopro-core/blob/e7f3e9b461c09c1aca63a291883bb33ac21d6f58/playerop.cpp).

**الخطوة التالية:** استعادة مصدر `0.1.6` المثبت أو تشغيل parity tests من الـlockfile؛ ثم إغلاق ANNOUNCE_CARD + Fuzzer generator معاً حتى لا نصحح التطبيق ونترك الاختبار يواصل توليد ردود غير قانونية.


---

# الجولة #945 — إعادة فتح فشل CI #818 والتحقق من إصلاحه في #819 و#827

**دليل التشغيلات:** GitHub Actions run #818 ID `47150299475` على commit `3c79b6cbff9450066a5562dd052677bcb1a1f99d`؛ run #819 ID `47150811993` على `c187d95f9bf4502068afa9c9eb8917849baa128b`; run #827 ID `47585417745`، source commit `643972f47639c62566becbf826a5a99b0a0c99d6`.

## 945.1 — الفشل الأصلي #818

- Node 24 setup، npm ci، تجهيز OCGCore، Unit tests، self-check: PASS.
- فشل `npm run test:integration` في اختبار واحد:
  `a rejected Overdragon target-cancel does not consume its remaining attack`.
- Assertion الفاشل عند `tests/integration/ocgcore.test.ts:2074`: expected attacker `Chimeratech Overdragon`, actual `null`.
- تسلسل الملاحظات في الاختبار أظهر اختيار Overdragon، ثم محاولة cancel/target بلا رد، ثم رد رفض/هدف آخر؛ الحالة النهائية سجلت المهاجم كأنه ملغى قبل أن يقبل Core response.
- هذا فشل Integration حقيقي، لا فشل runner أو dependency أو test harness.

## 945.2 — الإصلاح الدقيق

مقارنة commitين:
- base: `3c79b6cbff9450066a5562dd052677bcb1a1f99d`.
- head: `c187d95f9bf4502068afa9c9eb8917849baa128b`.
- `compare_commits` يثبت commit واحد فقط بينهما، وتغيير ملف مصدر واحد فقط: `src/ocgcore/duel.ts`، +13/-1.

التغيير المطبق في commit `c187d95`:
1. إضافة `pendingCancelledCpuAttack` بدلاً من إدخال UID فوراً في `cancelledCpuAttacks`.
2. عند قرار CPU إلغاء الهجوم، يسجل UID كـpending فقط.
3. بعد أن يقبل Core الرد النهائي، ينقل UID إلى مجموعة cancelled.
4. عند RETRY يمسح pending حتى لا يحول الرد المرفوض إلى cancellation.
5. إذا كان `network.exchange()` استبدل response المقترح برد نهائي آخر، يمسح pending كذلك.

هذا يطابق invariant صحيحاً: لا تصبح حالة CPU الدائمة committed قبل قبول Core النهائي، على غرار pendingCpuAttacker وpendingCpuEffect.

## 945.3 — إثبات الاختبار بعد الإصلاح

- في #819 ظهر الاختبار نفسه بالاسم نفسه PASS.
- سجل Integration في #819: `tests 148`, `pass 148`, `fail 0`.
- في #827 ظهر الاختبار نفسه PASS مرة أخرى.
- سجل Integration في #827: `tests 148`, `pass 148`, `fail 0`.
- في #827 أُلغي Fuzz بعد انتهاء Integration؛ لا يؤثر ذلك على نجاح هذا الاختبار، لكنه يمنع اعتبار run كاملاً.

**الحكم:** `CLOSED — FIXED IN SOURCE + SAME REGRESSION PASS IN 2 LATER CI RUNS`. لا حاجة لتغيير جديد لهذا العيب. يجب إبقاء الاختبار كما هو وعدم إضعاف assertions.

## 945.4 — لماذا نعيد هذه المراجعة؟

هذا مثال عملي على ضرورة الرجوع إلى CI logs قبل إغلاق بند قديم:
- failure #818 لم يكن معروفاً من الملخصات السابقة.
- source fix واضح ومحدود في #819.
- نفس regression بقي موجوداً ونجح في #819/#827.
- لذلك نغلق هذا العيب تحديداً، لا كل مشاكل Overdragon أو كل AI.

**لا تغييرات مصدر في هذه الجولة**؛ التغيير المذكور تاريخي وموجود قبل مراجعتنا الحالية.

---

# الجولة #946 — استقلالية بوابات CI: فشل/إلغاء مرحلة واحدة يحجب بقية الأدلة

**المراجع:** `.github/workflows/quality-gates.yml` وrun logs #818–#827.

## 946.1 — التصميم الحالي

ملف workflow:
- concurrency group يستخدم اسم workflow مع `github.ref`.
- `cancel-in-progress: true`.
- Job واحد `quality` بمهلة 45 دقيقة.
- كل البوابات متتابعة في job نفسه: Unit → Self-check → OCGCore Integration → Fuzz → CPU benchmark → Build → Browser → Worker Relay → Coverage manifest → Message Matrix.
- أي خطوة فاشلة توقف الخطوات اللاحقة وفق السلوك الافتراضي؛ إلغاء job يقطع جميع الخطوات التالية.
- رفع artifact وحده يستخدم `if: always()`.

## 946.2 — ما تثبته التشغيلات القريبة

| Run | النتيجة الكلية | دليل الخطوات |
|---|---|---|
| #818 | FAILURE | Unit/Self-check نجحا؛ Integration فشل في Overdragon cancel test؛ جميع البوابات اللاحقة skipped |
| #819 | CANCELLED | Integration 148/148 PASS؛ Fuzz أُلغي؛ CPU/build/browser/relay/matrix لم تكمل |
| #820–#824 | CANCELLED | بدأت في فواصل قصيرة؛ تتفق مع سياسة cancel-in-progress عند تشغيل build جديد، لكن لا ننسب سبب الإلغاء لكل run بلا سجل actor/action أدق |
| #825 | CANCELLED | استمر قرابة مهلة job؛ السبب الدقيق غير مثبت من conclusion وحده |
| #826 | CANCELLED | run قصيرة بعد بدء run جديد على نفس ref |
| #827 | CANCELLED | Unit/Self-check/Integration 148/148 PASS؛ Fuzz cancelled؛ بقية CPU/build/browser/relay/manifest/matrix skipped |

لا نصنف cancelled على أنه test failure. وبالمقابل، لا نعتبر البوابات skipped ناجحة.

## 946.3 — أثر التصميم

- فشل Integration واحد يحجب Fuzz وBenchmark وBuild وBrowser وRelay وCoverage؛ وهذا ظهر في #818.
- إلغاء Fuzz أو انقطاع job يحجب كل البوابات اللاحقة؛ وهذا ظهر في #819/#827.
- لا نعرف من run summary فقط هل المشكلة في Fuzz، timeout، إلغاء مستخدم أو cancel-in-progress؛ يجب استخدام job/step logs وعدم تخمين السبب.
- النتيجة الإجمالية لا تميز بوضوح بوابات لم تعمل بسبب dependency عن بوابات فشلت إلا عند فتح كل Job step.

**الحكم:** `CONFIRMED CI ISOLATION GAP`; لا يثبت أن التطبيق نفسه معطوب، بل أن خط أنابيب التحقق لا يعرض كل الأدلة المستقلة عندما يتعطل gate سابق.

## 946.4 — تصميم CI المقترح (غير مطبق)

قسّم البوابات إلى jobs مستقلة مع إعداد مشترك/Artifact موثوق:
1. `unit-and-check`: تثبيت Node 24/lock + Unit + check.
2. `ocgcore-integration`: prepare pinned bundle + Integration.
3. `ocgcore-fuzz`: نفس pinned bundle + 100 seeded runs مع timeout واضح وartifact trace.
4. `cpu-benchmark`: real OCGCore benchmark مستقلاً، لا ينتظر نتيجة Fuzz.
5. `production-build`: build + package invariants.
6. `browser-e2e`: build/artifact ثم Chromium tests.
7. `worker-relay`: integration منفصل.
8. `coverage-manifest` و`ocg-message-matrix`: artifact/report jobs حتى عند فشل بوابات أخرى متى أمكن.
9. `quality-summary`: يعتمد على `always()` ويظهر PASS/FAIL/CANCELLED/SKIPPED لكل gate، ولا يحول الإخفاقات إلى نجاح.

ضوابط:
- لا تستخدم `continue-on-error` لإخفاء فشل الاختبارات.
- jobs المستقلة تُسمح لها أن تكمل وتنتج أدلة حتى إن فشل Fuzz.
- حافظ على `cancel-in-progress` لتجنب runners مكررة عند تغيّر المصدر، لكن اجمع تغييرات التوثيق ولا تدفع commits متتالية أثناء تشغيل ثقيل.
- افصل preparation عن الاختبارات عبر artifact/bundle integrity hash حتى لا تستخدم job بيانات OCGCore مختلفة.
- لا تكرر download/preparation المكلف بلا داعٍ؛ قياس زمن كل job بعد الفصل يحدد ما إذا كانت مشاركة artifact أفضل.

## 946.5 — الحالة

- `WORKFLOW ORDER = SOURCE CONFIRMED`.
- `CANCEL-IN-PROGRESS = SOURCE CONFIRMED`.
- `CI ISOLATION GAP = CONFIRMED`.
- `WORKFLOW REFACTOR = PROPOSAL ONLY`.
- لا تعديلات workflow/source، ولا تشغيلات جديدة.
- main/merge لم يتغيرا.

**الخطوة التالية:** مراجعة OCGCore fuzz guard/generator findings #942 بالتزامن مع إعداد خطة إصلاح ANNOUNCE_CARD opcode parity، ثم عرض diff واحد يجمع المصدر واختبارات الانحدار ذات الصلة دون تقليل assertions. أما فصل CI فيعرض كتغيير منفصل حتى لا نخلط إصلاح gameplay مع بنية الاختبارات.


---

# الجولة #947 — تصحيح دقة ملاحظة Fuzz generator وتأكيد حدود إغلاق الجولة

**المصدر المباشر:** `tests/ocgFuzz.ts` SHA `1a13973da59e9efaf605dcaad979730ff926c6b0` (673 سطراً).

## 947.1 — تضييق وصف fallback الخاص باختيارات SELECT

مراجعة الكود كاملاً تصحح صياغة #942:
- بعد 50 محاولة عشوائية فاشلة، إذا كانت `p.cards.length <= 14`، يجرب السكربت كل subsets الممكنة (بعد فلترة الحجم) ويعيد أول مجموعة تحقق `p.validate`.
- إذا كانت القائمة أكبر من 14، لا يجري exhaustive subset search، وينتقل مباشرة إلى fallback.
- إذا لم يجد المجموعة في exhaustive search للقوائم الصغيرة، ينتقل كذلك إلى fallback.
- fallback الأخير هو `p.cancel ? null : p.cards.slice(0, p.min)` ولا يعيد استدعاء `p.validate`.

**الصياغة الدقيقة للعيب:** توجد إمكانية لإرسال prefix غير متحقق عندما لا يجد المولّد إجابة في مسارات fallback؛ تكون خطورة فقدان مجموعة قانونية رغم وجودها أعلى في القوائم الأكبر من 14، لأن البحث الشامل معطل فيها. أما القوائم حتى 14، فإذا كانت هناك مجموعة قانونية ضمن الحدود فبحث subsets يفترض أن يجدها؛ يبقى fallback غير قانوني إذا لم توجد مجموعة صالحة أصلاً أو كان validator غير قابل للتحقيق. لا نعمم أن كل قائمة صغيرة ستنتج جواباً باطلاً.

## 947.2 — حد 4000 prompt: القياس موجود لكن ليس gate

تأكدت من كامل مسار التسجيل:
- عند تجاوز 4000 تفاعل يعيد randomHuman القيمة `SURRENDER`.
- ask wrapper يزيد `guardSurrenders`.
- تحفظ النتيجة لكل duel في `fuzzGuardSurrenders` وتجمع في التقرير إلى `summary.fuzz_guard_surrenders`.
- لكن شرط الفشل النهائي هو فقط `failures.length || rejectedCount || fieldStateMismatches || uidMoveIdentityMismatches`.
- لا يدخل `fuzzGuardSurrenders` في exit-code condition.
- `metrics.completed=true` بمجرد عودة `duel.run()` دون throw، ولا يتحقق شرط الإكمال من أن النتيجة انتهت بفوز/خسارة طبيعية لا باستسلام حارس Fuzz.

**الحكم:** `CONFIRMED REPORTING/GATE GAP`: التقرير يكشف guard surrender رقمياً، لكن CI لا يفشل أو يعلّم النتيجة inconclusive عند حدوثه. لا يوجد دليل أنه حدث في #827؛ لأن Fuzz نفسه أُلغي قبل إنتاج نتيجة نهائية.

## 947.3 — نقاط ضبط لا نعدّها bugs دون دليل

- `p.max === 0` يعيد `[]` مباشرةً، لكن prompts ذات max=0 قد تعني اختياراً فارغاً مسموحاً أو no upper bound بحسب نوع prompt؛ OcgDuel يحول SELECT_SUM ذات max=0 إلى UI max=cards.length. لا نصنف فرع Fuzz هذا bug مستقل دون تتبع كل prompt type ومصدر قيمة max.
- `zones` يبني indices من القائمة المعروضة ويزيل كل index يختاره؛ لا يختار خارج القائمة. يعتمد على invariant أن `count <= zones.length` الذي يجب أن يضمنه Core/adapter.
- `position` يختار atk/def في UI prompt محدد من OcgDuel؛ لا نعمم ذلك على كل SELECT_POSITION masks.
- `pick(p.cards)` في announce لا يضمن أن القائمة غير فارغة، لكن prompt code في OcgDuel يزوده بكل rows؛ الأثر الفعلي يتطلب حالة rows فارغة، ولم تثبت بعد.

## 947.4 — ما يجب تغييره في Fuzz عند إعداد Diff

1. عند عدم إيجاد subset صالح، لا ترسل `slice(0,min)`؛ أعد حالة `generator_exhausted` منفصلة عن response، وسجل duel inconclusive/failed بوضوح ولا تسمح لها أن تحسب PASS.
2. للقوائم الأكبر من 14، استخدم sampler bounded محسناً أو search محدوداً مع backtracking/pruning، مع حد حسابي واضح؛ إذا انتهى الحد، لا تخترع response.
3. إذا كان `p.cancel` مسموحاً، اختر cancel كمسار موثق، وإلا علّم generator exhaustion بدلاً من response خاطئ.
4. أدرج `fuzzGuardSurrenders > 0` في بوابة exit code أو سجل كل duel غير حاسم ثم افشل gate؛ لا تخلط surrender حارس الاختبار مع surrender داخل اللعبة.
5. أدرج invariant نهائي: `completed` لا تساوي نتيجة مباراة صالحة إلا مع terminal WIN/end reason متوافق؛ وإلا تصنف inconclusive.
6. اربط `announce` بفلاتر opcode بعد اختبار parity #944/#938، مع الإبقاء على OCGCore rejected-response gate.
7. أضف tests خاصة للمولّد نفسه: قائمة 15+ وبها مجموعة قانونية لا يعثر عليها 50 random samples تحت seed محدد؛ قائمة صغيرة بها zero legal subsets؛ cancel allowed/not allowed؛ guard threshold 4000/4001.

## 947.5 — الحالة

- `SELECT generator fallback = CONFIRMED UNVALIDATED RESPONSE POSSIBILITY`; نطاق البحث الفاشل الأكبر من 14 هو الأخطر.
- `Fuzz guard surrender = RECORDED BUT NOT GATED`.
- `duel.run returned = currently treated as completed without explicit terminal result invariant`.
- `ANNOUNCE_CARD = unfiltered; documented #938/#942`.
- `NOT_RUN`: لا Fuzz run أو Unit جديد في هذه الجولة.
- لا source edits، ولا تغيّر main أو merge.
- CI #827 لا يزال `CANCELLED/PARTIAL PASS`; لا تقرير fuzz نهائي لهذا التشغيل.

**الخطوة التالية:** تجميع تغييرات ANNOUNCE_CARD opcode filter وFuzz generator/guard في Diff مترابط لأن مسار الرد واحد ومصدر الفشل مشترك، مع tests حية باستخدام OCGCore، ثم فصل CI jobs كتغيير مستقل. لا نغير السلوك قبل إثبات opcode helper v0.1.6 parity.


---

# الجولة #948 — تدقيق حساب SELECT_SUM مقابل خوارزمية Core: احتمال رفض مجموعة قانونية عند وجود قيمة صفر

**المراجع المثبتة في الفرع:**
- `src/ocgcore/choices.ts` SHA `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`.
- `src/ocgcore/duel.ts` SHA `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`.
- `tests/engine/choices.test.ts` SHA `dd6cb6f946084cb5279c99ecc7e64540fa812e97`.
- Core `playerop.cpp` من commit `e7f3e9b461c09c1aca63a291883bb33ac21d6f58`, الدالة `select_sum_check1()` والأسطر 771–780، و`field::process(SelectSum)` الأسطر 781–865.

## 948.1 — ما يفعله التطبيق

في `choices.ts`:
```ts
const amounts = (value: number) => [value & 65535, value >>> 16].filter(Boolean);
```
ثم في حالة `select_max=false` ينشئ Set بمجاميع كل القيم الناتجة من `amounts()` ويشترط وجود `message.amount`.

هذا يعني أن القيمة صفر تُحذف من خيارات كل بطاقة.

في حالة `select_max=true` يستعمل أصغر قيمة من `amounts()` لكل بطاقة، ويحسب:
`maxTotal >= amount && sum(minimums) - min(minimums) < amount`.

## 948.2 — مقارنة مباشرة مع Core

Core يقرأ الجزأين packed هكذا:
- `o1 = sum_param & 0xffff`
- `o2 = sum_param >> 16`

وفي `select_sum_check1()` لا يحذف `o1=0`؛ إذا بقيت البطاقة ضمن البطاقات المختارة وكان `acc > 0`، يمكنه اختيار مساهمة صفرية ثم إكمال البحث في البطاقات التالية. كما أن فرع `select_max` يحسب الحد الأدنى من `o1/o2` مع الاحتفاظ بالصفر.

مثال حسابي يوضح الفرق إذا وصلت هذه القيم من Core:
- البطاقة A: packed amount يمثل الخيارين 0 و2.
- البطاقة B: amount يساوي 3.
- المجموع المطلوب 3، والبطاقتان مختارتان.
- Core يستطيع اختيار 0 من A ثم 3 من B؛ المجموع 3 صالح.
- التطبيق يحول خيارات A إلى `[2]` بسبب `filter(Boolean)`، فيرى مجموعاً وحيداً 5، ويرفض المجموعة القانونية.

**التصنيف:** `CONDITIONAL PARITY RISK / STATIC-ONLY`. الاختلاف الحسابي في حال وجود خيار صفر مثبت من المصدر، لكن لم أثبت بعد أن OCGCore bundle وقاعدة البطاقات المستخدمة في المشروع تصدر فعلاً SELECT_SUM بpacked option يحتوي صفراً في سياق يسمح باختيار البطاقة. لذلك لا نسميه عيباً واقعياً مؤكداً قبل trace أو fixture من Lua/CDB.

## 948.3 — تغطية الاختبار الحالية غير كافية

اختبار `SELECT_SUM rejects repeated and out-of-range material indexes` يغطي:
- index قانوني واحد.
- index خارج المجال.
- index مكرر.

ولا يغطي:
- packed value مع low half = 0 وhigh half > 0.
- packed value مع high half = 0.
- صفر في `selects_must`.
- اختلاف `select_max=false/true`.
- مطابقة truth table مع Core.
- حدود `message.max=0` و`min=0` ووجود must-select cards.

## 948.4 — الاختبار اللازم قبل تعديل الكود

أضف Unit cases لاختبار parity الحسابي، ثم Integration حقيقي يولّد SELECT_SUM عبر Lua/Core:
1. `selects=[A(0|2), B(3)]`, `amount=3`, response يختار A وB؛ قارن validator مع قبول Core.
2. الحالة المعاكسة: المجموع لا يساوي المطلوب حتى لو استعمل الصفر.
3. صفر في mandatory card وواحد أو أكثر من optional cards.
4. `select_max=true` مع minimum zero، وتأكد أن حد `sum(min)-min(min)` يطابق Core.
5. القيم 0/0 و0/N وN/0 وN/N، مع منع القيم غير الصالحة إن كان protocol يمنعها.
6. لا تفترض أن `selects_must` ضمن حد `message.max`؛ طابق قواعد Core كما هي.

لا نغير `filter(Boolean)` إلى بديل سريع قبل فهم تمثيل packed values لكل card script؛ الحل المرجح هو الاحتفاظ بالصفر في الحساب مع التمييز بين "لا توجد قيمة ثانية" و"قيمة ثانية تساوي صفر"، ثم اختبارات Core parity.

## 948.5 — ملاحظة مستقلة عن max=0

`duel.ts` يحول `message.max===0` إلى `cards.length` عند بناء UI prompt، بينما validator يتعامل مع max=0 كحد غير محدود. هذا متسق مع intent الظاهر، لكن يجب اختبار `select_max` و`min` معاً قبل تعديل أي شرط؛ لا يوجد دليل حالي على bug منفصل في هذا التحويل.

## 948.6 — الحالة

- `ZERO OPTION IS DROPPED BY APP VALIDATOR = SOURCE CONFIRMED`.
- `CORE CAN CONSIDER ZERO AS A CONTRIBUTION = SOURCE CONFIRMED`.
- `REAL CARD SCRIPT / RUNTIME EXPOSURE = NOT_VERIFIED`.
- `SELECT_SUM PARITY TEST = NOT_RUN / NOT_ADDED`.
- `SOURCE FIX = NOT_APPLIED`.
- لا تعديل للمصدر أو الاختبارات، ولا main/merge.
- لا تشغيلات جديدة في هذه الجولة.

**الخطوة التالية:** البحث في قاعدة Lua/CDB المرفقة عن effects التي تمرر packed sum_param بقيمة صفر، أو توليد Integration fixture موثوق. إذا أثبتنا تعرضاً فعلياً، نصلح validator ونضيف اختبار Core parity. بالتوازي يستمر عمل #944 على ANNOUNCE_CARD opcode parity؛ لا ندمج فرضيات غير مثبتة في diff واحد.


---

# الجولة #949 — تتبع ANNOUNCE_CARD من رسالة Core إلى اختيارات الإنسان وCPU

**المراجع المثبتة:**
- src/ocgcore/duel.ts على فرع التدقيق؛ المقتطفات محل المراجعة: cpuAnnounceOptions()، fallback()، answer() عند prompt.announce، ومسار run() الذي يستدعي network.exchange() ثم session.respond().
- src/ocgcore/choices.ts SHA a2186ca7bdfbf97e79aab50873caad7e9a5578f0: Decision.announce وannounceOptions وcpuChoice().
- package-lock.json SHA 1a7f663bfda2ea79d177125dd0525424b6de9db0: dependency مثبتة ocgcore-wasm@0.1.6، integrity sha512-fU1LAv3Y48ak1ppkPShN7Qq60rmRN1ZaLOpN1KJiDnPIjl+xgKOUnRbTaEPCHY6ws3fQmtsIm2B1SQjKmUe55Q==.
- توثيق النسخة المثبتة على JSR: OcgMessageAnnounceCard يحمل opcodes: OcgOpCode[] وplayer، كما يوثق وجود cardMatchesOpcode(card, opcodes) في إصدار 0.1.6.
- مرجع ProjectIgnis لدالة Duel.AnnounceCard: يمكن تمرير type filter أو opcode expressions لتحديد البطاقات المسموح إعلانها.
- مرجع Core خارجي playerop.cpp يوضح مبدأ is_declarable: تقييم opcode stack ثم رفض البطاقة إذا كانت النتيجة false، مع استثناءات بطاقات محددة. هذا المرجع المقارن ليس بديلاً عن تثبيت تطابق source مع wasm المثبت في المشروع.

## 949.1 — رسالة Core تحمل الفلتر بالفعل

توثيق ocgcore-wasm@0.1.6 يعرّف OcgMessageAnnounceCard مع حقل opcodes. لذلك لا يصح التعامل مع ANNOUNCE_CARD كأنه مجرد طلب اسم/رقم بلا قيود؛ الـprompt يحتوي التعبير الذي يجب أن يحدد المرشحين.

## 949.2 — مسار الإنسان لا يستهلك opcodes

في duel.ts:
- فرع if (prompt.announce) يبني قائمة العرض من [...this.session!.rows.values()] كاملة.
- يرسل الرقم المختار إلى prompt.announce(code).
- لا يستدعي cardMatchesOpcode ولا يمرر message.opcodes إلى مرشح محلي قبل عرض القائمة.

**الحكم:** CONFIRMED UI FILTER OMISSION. الواجهة تعرض مرشحين أوسع من مجموعة الإعلان القانونية التي يحددها prompt. لا يثبت هذا أن Core يقبل اختياراً غير قانوني؛ Core يظل صاحب التحقق النهائي وقد يعيد RETRY. لكنه يثبت أن واجهة الإنسان لا تساعده على الاقتصار على الخيارات الصحيحة، وقد تسبب رفضات وإعادة اختيار غير لازمة.

## 949.3 — مسار CPU فيه فجوتان منفصلتان

cpuAnnounceOptions(side):
1. يحاول بناء المرشحين من main/extra deck للخصم المعروف، ويستعمل CDB row لتقييم البطاقة.
2. لا يطبق message.opcodes على هذه المرشحات.
3. إذا لم يجد أي مرشح صالحاً من ناحية وجود الصف/الرمز، يرجع إلى كل صفوف قاعدة البطاقات دون opcode filter.

ثم cpuChoice() يختار من announceOptions وفق score. لا يوجد قبل prompt.announce(selected) تحقق محلي من cardMatchesOpcode.

**الحكم:** CONFIRMED CPU CANDIDATE FILTER OMISSION. والـfallback الشامل يزيد مساحة الاختيارات غير المطابقة المحتملة بدلاً من أن يتوقف بحالة واضحة. لا نثبت بعد أن CPU نجح في إعلان بطاقة غير قانونية؛ Core قد يرفضها، ولا يوجد trace/اختبار تشغيل يثبت مساراً بعينه.

## 949.4 — فرصة الإصلاح موجودة، لكن parity غير محسوم

توثيق الحزمة المثبتة 0.1.6 يعلن helper باسم cardMatchesOpcode، وهذا يجعل مسار الإصلاح المحتمل واضحاً: بناء OcgCardData من صفوف CDB الفعلية، ثم اختبار كل بطاقة باستخدام opcodes القادمة من نفس prompt، وتغذية نفس قائمة المرشحين القانونية للإنسان وCPU.

لكن لا نستخدم helper إنتاجياً قبل:
- فحص تنفيذ helper من tarball المطابق تماماً لـ0.1.6 أو مصدر commit المثبت، لا استنتاجه من إصدار أحدث.
- مقارنة helper مع تنفيذ Core في الحزمة نفسها، خصوصاً ISATTRIBUTE وISRACE وISTYPE وISCODE وISSETCARD، aliases/tokens والاستثناءات.
- التأكد من تحويل CDB row إلى OcgCardData دون إسقاط أو تغيير حقول أو setcodes.
- اختبار opcode expressions المركبة (RPN)، والـAND/OR، bitwise ops، aliases/tokens، empty opcode list، card alias، token، والبطاقتين الاستثنائيتين.
- اختبار عدم وجود أي مرشح قانوني: يجب ألا يعود إلى كامل CDB؛ يجب أن يسجل حالة لا يوجد جواب قانوني أو يطلب من Core التعامل مع ذلك، دون اختراع بطاقة.
- إبقاء Core RETRY/rejection telemetry كطبقة تحقق أخيرة، لا استبدالها بمرشح التطبيق.

**تنبيه إصدار:** الملاحظة السابقة #944 عن احتمال خطأ ISATTRIBUTE في مصدر upstream 0.1.7 لا تثبت أن نسخة 0.1.6 المثبتة بها الخطأ نفسه. parity الخاص بـ0.1.6 لا يزال NOT_VERIFIED.

## 949.5 — اختبارات مطلوبة قبل أي تعديل

1. Unit parity لكل opcode منفرد ومركب باستخدام بيانات بطاقات حقيقية من CDB.
2. اختبار integration حقيقي يستخرج ANNOUNCE_CARD من Lua/Core مع opcode filter معروف، ويتأكد أن كل مرشح في القائمة مقبول من Core وأن بطاقة خارج الفلتر ترفض.
3. تغطية filters: type، attribute، race، code، setcode، aliases، tokens، والعمليات المركبة.
4. Human prompt يعرض فقط المرشحين القانونيين، ويمنع إرسال رمز غير موجود في القائمة.
5. CPU يختار فقط من القائمة القانونية، ولا يستخدم fallback شامل عند خلو القائمة.
6. network.exchange: التحقق من أن الرد النهائي الذي يصل Core هو الرد المفلتر، لا رد محلي سابق استبدله الطرف الشبكي.
7. retry: بعد رفض Core، لا تتكرر بطاقة غير قانونية ثابتة حتى حد الرفضات؛ يجب أن يبقى سبب الرفض مرئياً في trace.

## 949.6 — الحالة

- ANNOUNCE_CARD prompt includes opcodes = CONFIRMED BY PINNED 0.1.6 DOCS.
- Human UI applies opcode filter = FAIL / SOURCE CONFIRMED.
- CPU candidates apply opcode filter = FAIL / SOURCE CONFIRMED.
- CPU empty-candidate fallback scans all CDB rows = CONFIRMED.
- Core accepts an illegal declaration = NOT_PROVEN.
- cardMatchesOpcode helper documented in pinned 0.1.6 = CONFIRMED.
- helper implementation parity against exact 0.1.6 Core = NOT_VERIFIED.
- real Lua/CDB ANNOUNCE_CARD integration reproduction = NOT_RUN.
- source fix / tests = NOT_APPLIED.
- لا اختبارات جديدة شُغّلت في هذه الجولة، ولا تغييرات على المصدر أو workflows، ولا merge/main.

**الخطوة التالية:** الحصول على مصدر/حزمة ocgcore-wasm@0.1.6 المطابقة للـintegrity المسجل، وفحص cardMatchesOpcode حرفياً مقابل Core؛ ثم إعداد Diff محدود يشمل helper parity tests ومساري الإنسان والـCPU، مع اختبار Core حقيقي. لا نعد #949 مغلقاً حتى تنجح اختبارات التكافؤ والتكامل.


---

# الجولة #950 — التحقق من قابلية بناء OcgCardData من قاعدة المشروع لاستخدام ANNOUNCE_CARD

**المراجع المثبتة على فرع التدقيق:**
- src/ocgcore/data.ts SHA 28a2852cb10af9c77a37e570195ecf98389db30f.
- src/ocgcore/session.ts SHA 0584969c9fc883e4143c9b3167a37a6d9275457c.
- src/ocgcore/choices.ts SHA a2186ca7bdfbf97e79aab50873caad7e9a5578f0.
- tests/engine/choices.test.ts SHA dd6cb6f946084cb5279c99ecc7e64540fa812e97.
- توثيق JSR لإصدار ocgcore-wasm@0.1.6: OcgCardData حقوله code, alias, setcodes, type, level, attribute, race, attack, defense, link_marker, lscale, rscale؛ ويوصي التوثيق بأخذها من CDB مباشرة. cardMatchesOpcode يأخذ OcgCardData وOcgOpCode[].

## 950.1 — لدينا محول بيانات موجود بالفعل

الدالة cardData(row) في data.ts تبني OcgCardData من DatabaseRow، وتحوّل:
- id إلى code.
- alias إلى alias.
- setcode المعبأ إلى قائمة setcodes ذات 16-bit values.
- type وlevel وattribute وrace وattack وdefense.
- Link marker من def عندما يشير type إلى Link.
- left/right pendulum scales من البتات العليا في level.

هذا المحول هو نفسه الذي يستخدمه openDuel داخل cardReader لإرجاع بيانات البطاقة إلى OCGCore. لذلك لا نحتاج إلى إنشاء parser جديد لقاعدة البيانات بغرض ANNOUNCE_CARD؛ يوجد adapter مركزي يمكن إعادة استعماله بعد اختبار سلامة البيانات.

## 950.2 — ما لم يثبت بعد

وجود cardData(row) لا يثبت وحده أن كل حقول OcgCardData مطابقة تماماً لتوقع cardMatchesOpcode في إصدار 0.1.6:
- يجب التحقق من setcodes خاصةً عند وجود أكثر من archetype أو high bits.
- يجب التحقق من alias وtype في حالات البطاقات ذات alias وtokens.
- يجب التأكد من race bigint والـattribute/type numeric bitmasks متوافقة مع تنفيذ helper.
- تحويلات level وLink وpendulum صحيحة لاستخدام Core الحالي بحسب cardReader، لكن يجب اختبارها كجزء من parity لا افتراضها.
- helper implementation في tarball 0.1.6 ما زال غير مفحوص؛ محاولة جلب ملفات المستودع على ref باسم 0.1.6 لم تنجح لأن GitHub لم يجد هذا ref. لا نستخدم مصدر main أو 0.1.7 كبديل عن نسخة lockfile.

## 950.3 — نقص الاختبارات الحالية

اختبارات ANNOUNCE_CARD الحالية في tests/engine/choices.test.ts:
- تنشئ رسالة اصطناعية بلا opcodes.
- تزود decision بقائمة announceOptions اصطناعية.
- تختبر أن CPU يختار أعلى score.
- تختبر أن cpuChoice يرمي خطأ عند عدم تزويده بأي مرشح.

لا يوجد اختبار يثبت أن announceOptions مشتقة من opcodes، ولا أن candidate generation تستعمل cardData(row)، ولا أن الإنسان والـCPU يتشاركان مجموعة مرشحين واحدة، ولا اختبار alias/token/attribute/setcode parity.

## 950.4 — مسار الإصلاح الأدنى المقترح (غير مطبق)

1. استخراج pure helper لبناء قائمة المرشحين القانونية من rows + opcodes، مع استخدام cardData(row) وcardMatchesOpcode فقط بعد إثبات parity للإصدار المثبت.
2. تمرير قائمة المرشحين نفسها إلى human announce UI وإلى CPU scoring، وعدم ترك مسار بديل يقرأ كل rows عند فراغ قائمة CPU.
3. إذا لم توجد بطاقة مطابقة، لا تعرض كل CDB ولا تختر بطاقة عشوائية؛ سجّل حالة لا توجد خيارات قانونية مع إبقاء Core كحكم نهائي.
4. اختبار القائمة باستخدام CDB fixtures حقيقية، ثم Integration مع Lua/Core حقيقي لإثبات أن helper وCore يتفقان على نفس المرشحين.
5. اختبار تأثيرات الشبكة: الرد النهائي بعد network.exchange يجب أن يكون ضمن القائمة القانونية قبل session.respond.

## 950.5 — الحالة

- Existing CDB-to-OcgCardData adapter = CONFIRMED.
- Same adapter is used by OCGCore cardReader = CONFIRMED.
- Adapter is structurally suitable for candidate helper input = LIKELY / STATIC ONLY; runtime parity not tested.
- Existing ANNOUNCE_CARD tests omit opcodes = CONFIRMED.
- Exact 0.1.6 helper implementation retrieved = NOT_VERIFIED.
- CDB-to-helper/Core parity = NOT_RUN.
- No source/test changes and no test execution in this round.

**الخطوة التالية:** فحص tag/revision الفعلي الذي بُنيت منه حزمة 0.1.6 عبر package metadata/build provenance، ثم إضافة اختبار parity على نفس WASM المحمّل مع CDB fixtures. بعد ذلك فقط يصبح إعداد Diff لفلترة ANNOUNCE_CARD آمناً. لا تُعد #949/#950 مغلقتين قبل هذه البوابة.


---

# الجولة #951 — اكتشاف عيب فعلي داخل cardMatchesOpcode في ocgcore-wasm 0.1.6

**مراجع المصدر:**
- package-lock.json في فرع التدقيق: ocgcore-wasm@0.1.6، tarball npm integrity = sha512-fU1LAv3Y48ak1ppkPShN7Qq60rmRN1ZaLOpN1KJiDnPIjl+xgKOUnRbTaEPCHY6ws3fQmtsIm2B1SQjKmUe55Q==.
- مستودع الحزمة n1xx1/ocgcore-wasm، commit الإصدار 0.1.6: 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1.
- src/opcodes.ts في commit الإصدار أعلاه، blob SHA 1d627d1e39b3774c4c33c0859b574d1315cee75f.
- مرجع Core playerop.cpp: تنفيذ is_declarable يستخدم UNARY_OP_OP(OPCODE_ISATTRIBUTE, attribute, &)، أي يفحص حقل attribute.
- package source .gitmodules: cpp/ygo submodule من edo9300/ygopro-core، branch master. لم يُستخرج بعد gitlink SHA الدقيق المضمّن في حزمة wasm، لذلك مقارنة Core هنا مثبتة على مصدر Core المشار إليه سابقاً وليست بعد إثباتاً كاملاً لهوية binary submodule.

## 951.1 — الخلل في helper واضح من المصدر

في src/opcodes.ts، فرع OcgOpCode.ISATTRIBUTE ينفذ:
`(BigInt(card.code) & val) != 0n`.
هذا يستخدم passcode البطاقة بدلاً من خاصية البطاقة `card.attribute`.

بينما Core في is_declarable ينفذ:
`cd.attribute & val`.

إذن helper 0.1.6 ليس parity مع Core لهذا opcode. عند استعماله لفلترة ANNOUNCE_CARD قد يصنف بطاقات على أساس بتات passcode، لا attribute الحقيقي. قد ينتج false positives وfalse negatives بحسب تقاطع البتات، ولذلك لا يجوز اعتماده لإنتاج المرشحين قبل إصلاح/تجاوز هذا الخلل واختباره.

**التصنيف: CONFIRMED UPSTREAM HELPER BUG (ISATTRIBUTE).** هذا ليس استنتاجاً من 0.1.7؛ تمت مراجعة src/opcodes.ts في commit إصدار 0.1.6 نفسه.

## 951.2 — حدود الاستنتاج

- وجود الخلل في helper 0.1.6 مثبت.
- Core source المرجعي يفحص cd.attribute، وليس code.
- لم يُثبت بعد أن الـWASM داخل tarball 0.1.6 بُني من gitlink Core نفسه الذي تمت مراجعته؛ نحتاج استخراج submodule gitlink SHA من tree الخاص بcommit الحزمة/أرشيفها.
- لم يثبت بعد أن هذا الخلل يسبب خطأ لعب في بطاقة من قاعدة بيانات المشروع؛ ذلك يتطلب إثبات استخدام opcode ISATTRIBUTE في scripts التي يشغلها المشروع أو اختبار Core integration.
- لا نخلط هذا مع omission في #949: حتى لو لم تستعمل scripts الحالية ISATTRIBUTE، تبقى مشكلة عدم تطبيق opcode filter في مسار الإنسان والـCPU قائمة للـopcodes الأخرى.

## 951.3 — بوابة الإصلاح

لا نستخدم cardMatchesOpcode 0.1.6 كما هو في المرشحات. الخيارات التي تستحق المقارنة لاحقاً:
1. تحديث الحزمة إلى إصدار أصلح الخلل، بعد فحص diff ومصدر Core وWASM compatibility.
2. patch محلي محدود للـISATTRIBUTE داخل evaluator مستقل، مع عدم نسخ helper كاملاً دون parity.
3. تنفيذ مرشح يستعمل بيانات CDB ثم مقارنة جميع نتائج opcode مع Core integration.

لا نختار أحدها قبل فحص exact bundled Core revision وإعداد tests تغطي ISATTRIBUTE وopcodes الأخرى وaliases/tokens.

## 951.4 — الحالة

- Exact helper source for release 0.1.6 retrieved = CONFIRMED.
- ISATTRIBUTE uses card.code in helper = CONFIRMED BUG.
- Core reference uses card.attribute = CONFIRMED.
- Exact WASM submodule gitlink SHA = NOT_VERIFIED.
- Real gameplay reproduction using project scripts = NOT_RUN.
- No source or test changes; no tests executed.

---

# الجولة #952 — التحقق من أن ANNOUNCE_CARD opcode filters مستخدمة فعلاً في scripts

**المراجع:**
- ProjectIgnis/CardScripts search snapshot commit 8071a13edfefa20069e61a01154a6e63e73c574f.
- constant.lua يعرّف OPCODE_ISATTRIBUTE وOPCODE_ISTYPE وOPCODE_ISRACE وOPCODE_ISSETCARD.
- نتائج البحث عن Duel.AnnounceCard تعرض scripts رسمية وغير رسمية تستخدم فلاتر فعلية.

## 952.1 — أنماط فلاتر موجودة في scripts

أمثلة من نتائج البحث:
- official/c22796548.lua وofficial/c33423043.lua: TYPE_EXTRA + OPCODE_ISTYPE + OPCODE_NOT.
- official/c15800838.lua: استبعاد Extra Deck monsters بتعبير مركب TYPE_EXTRA / TYPE_MONSTER / AND / NOT.
- official/c39238953.lua وofficial/c78053598.lua: اختيار TYPE_MONSTER مع استبعاد TYPE_EXTRA.
- official/c92501449.lua وofficial/c41488249.lua: TYPE_NORMAL + OPCODE_ISTYPE.
- official/c18486927.lua وunofficial/c700000011.lua: ISSETCARD مع ISCODE وAND/NOT.
- unofficial/c511003218.lua: إعلان TYPE_MONSTER ثم استبعاد passcode معلن سابقاً.
- unofficial/c152000018.lua: TYPE_EXTRA + OPCODE_ISTYPE + RACE_CYBERSE + OPCODE_ISRACE + AND + ALLOW_ALIASES.

هذه أمثلة تثبت أن ANNOUNCE_CARD ليس مجرد مسار نظري؛ opcode filters المركبة مستخدمة في بيانات CardScripts. وهي تجعل omission في #949 ذا أثر وظيفي محتمل ومباشر، لأن الواجهة والـCPU لا يطبقان الفلتر المرسل.

## 952.2 — هل ISATTRIBUTE مستخدم في scripts الحالية؟

بحث ProjectIgnis/CardScripts عن OPCODE_ISATTRIBUTE لم يُظهر استعمالاً في scripts ضمن نتائج البحث، وظهر تعريفه في constant.lua فقط. لذلك:
- خلل helper ISATTRIBUTE مثبت.
- لكن لا يوجد حتى الآن دليل من هذا البحث أن scripts الحالية تستدعي هذا opcode.
- لا نرفع هذا الخلل إلى gameplay regression مثبت في مجموعة scripts الحالية.
- يظل مطلوباً في parity suite، لأن opcode جزء من البروتوكول ومتاح للبطاقات/السكربتات المستقبلية أو custom scripts.

**تنبيه نطاق:** نتائج GitHub search ليست إثباتاً أن كل scripts في ملفات المشروع أو كل الفروع لا تستخدم ISATTRIBUTE؛ هي نتيجة بحث للمستودع والـsnapshot المذكور. يجب لاحقاً إجراء grep محلي على Lua bundle المثبتة قبل حكم شامل.

## 952.3 — الحالة

- Real CardScripts examples using ANNOUNCE_CARD opcode filters = CONFIRMED.
- Compound filters and setcode/type/race usage = CONFIRMED.
- ISATTRIBUTE usage found in current search results = NOT_FOUND (search-limited; not proof of absence).
- ANNOUNCE_CARD UI/CPU omissions from #949 remain open.
- No source/test changes and no test execution.

**الخطوة التالية:** تحديد gitlink SHA لـcpp/ygo داخل إصدار الحزمة، ثم فحص Core source المطابق، ثم تحديد scripts الفعلية الموجودة في ProjectIgnis bundle الخاصة بالمشروع وإجراء grep/fixture scan لكل opcode. بعد ذلك نبني test matrix تقارن helper (بعد تصحيح mismatch) بنتيجة Core الحقيقية، ثم نجهز Diff محدود لمسار الإنسان والـCPU. لا تغلق #949–#952 قبل هذه الأدلة.


## #953 — Exact bundled Core gitlink and ANNOUNCE_CARD opcode parity (2026-12-06)

- **Exact wrapper source anchor:** `ocgcore-wasm@0.1.6` is the dependency pinned in this branch's `package-lock.json` (npm tarball URL and integrity recorded there). The wrapper source release commit inspected is `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; its `cpp/ygo` gitlink is mode `160000`, exact Core commit `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`. This resolves the previous uncertainty about the Core submodule SHA. The npm tarball's integrity was read from the lockfile; a separate byte-for-byte tarball-to-source provenance verification was not performed.
- **Confirmed evaluator mismatch:** at that exact Core commit, `playerop.cpp:is_declarable` evaluates `OPCODE_ISATTRIBUTE` against `card_data.attribute` using bitwise AND. The wrapper's `src/opcodes.ts:cardMatchesOpcode` evaluates the same opcode against `BigInt(card.code)`. This is a definite helper-vs-Core parity defect in wrapper 0.1.6. It is not evidence that OCGCore itself evaluates attributes incorrectly.
- **Other reviewed operations:** Core and wrapper expose the same opcode set and order for arithmetic, logical, bitwise, shift, ISCODE, ISTYPE, ISRACE, ISATTRIBUTE, ISSETCARD, GETCODE/GETTYPE/GETRACE/GETATTRIBUTE, and alias/token flags. GETSETCARD is intentionally a no-op/commented out in both. ISCODE differs in coercion detail (Core casts operand to `uint32_t`; wrapper compares BigInt values directly); ISSETCARD also differs in conversion path (Core casts to `int32_t`; wrapper converts to Number before 32-bit bitwise masks). No claim of full equivalence for out-of-range/overflow operands; practical script operand ranges and behavior still need a real-Core differential matrix.
- **Pinned project script inputs:** `scripts/prepare-ocgcore.mjs` pins CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, BabelCDB `172462f1e7405c7544cc256471d3310df6e6b7c3`, and Distribution locale `54a6e2395c532648ff762540e9615319fac4f51b`. The preparation script loads root, `official/`, and `pre-errata/` Lua files, with official taking precedence. Exact-revision samples from the pinned CardScripts checkout confirm real compound ANNOUNCE_CARD filters: TYPE_EXTRA/NOT, MONSTER excluding EXTRA, TYPE_NORMAL, ISSETCARD + ISCODE + NOT + AND, and ISRACE + AND + ALLOW_ALIASES. Files inspected include `official/c22796548.lua`, `c33423043.lua`, `c15800838.lua`, `c39238953.lua`, `c78053598.lua`, `c92501449.lua`, `c41488249.lua`, `c18486927.lua`, plus `unofficial/c700000011.lua`, `c511003218.lua`, and `c152000018.lua`. This is a targeted sample, not an exhaustive scan of every bundled Lua file; no ISATTRIBUTE use was found in these samples.
- **Impact boundary:** #949's UI and CPU candidate-filter omissions remain confirmed. Core independently validates the selected passcode with `is_declarable` and emits `MSG_RETRY` for invalid declarations. Therefore candidate filtering is a correctness/UX and CPU retry-risk issue; no accepted illegal declaration has been demonstrated. The helper's ISATTRIBUTE mismatch must not be used as a production legality filter.
- **Current project branch source:** fetched `src/ocgcore/duel.ts` and `src/ocgcore/choices.ts` at current branch head `653851fd0746c2acb160a9c3f6a06ae422be1f33`; UI announce path still builds candidates from all `session.rows`, and CPU announce path still consumes `announceOptions` without applying message opcodes (as recorded in #949). No source or test files were changed in this round.
- **Evidence status:** source-level parity mismatch **CONFIRMED**; exact Core gitlink **CONFIRMED**; script examples **CONFIRMED**; exhaustive pinned-script opcode inventory **NOT_RUN**; real-WASM differential opcode tests **NOT_RUN**; full runtime impact **NOT_PROVEN**. No tests were executed.
- **Next:** build a bounded opcode parity matrix using actual `OcgCardData` rows and the real pinned WASM Core as oracle, including ordinary and boundary operands; scan the complete pinned Lua bundle for opcode usage when a reproducible checkout is available; then prepare (not apply) one small diff that shares a Core-parity candidate filter between human and CPU ANNOUNCE_CARD paths and removes the unfiltered full-CDB fallback. Do not change production behavior until the diff is reviewed and approved.


## #954 — ANNOUNCE_CARD data path and CPU fallback re-audit (2026-12-06)

- The exact wrapper message contract is `OcgMessageAnnounceCard { type, player, opcodes: OcgOpCode[] }` in `ocgcore-wasm@0.1.6/src/type_message.ts`. The current project uses the typed `OcgMessage` in `decision()`; no need to infer or reconstruct the opcode stream from display text.
- The project's existing `cardData(row)` adapter in `src/ocgcore/data.ts` already maps every field required by `OcgCardData`: passcode, alias, 64-bit setcode chunks, type, attribute, race as BigInt, and other engine stats. It is the same data adapter used for the OCGCore card reader (as established in #950). This is the right single source of card facts for any candidate evaluator; do not create a second partial conversion from `CardDef`.
- Current CPU candidate flow (source fetched at branch head `653851fd0746c2acb160a9c3f6a06ae422be1f33`): `cpuAnnounceOptions(side)` first scores unique cards from the opponent's configured main+extra deck. It does not apply `message.opcodes`. If no mapped deck candidates exist, it returns every CDB row scored by ATK/DEF without applying any opcode filter. The method comment calls these "legal" candidates, but legality is not established by the candidate builder; Core remains the final validator.
- Human candidate flow is broader: it displays every `session.rows` entry, also without applying `message.opcodes`. This is not merely a display discrepancy: both paths can offer cards rejected by Core and force `MSG_RETRY`; it does not prove Core accepts illegal declarations.
- Existing `tests/engine/choices.test.ts` only tests that CPU scoring chooses among caller-supplied synthetic `announceOptions`, and that an empty list throws. Its synthetic ANNOUNCE_CARD message omits `opcodes`; it does not test the real CDB adapter, opcode evaluation, human candidates, Core RETRY, or candidate completeness. No tests run in this audit round.
- Design constraint for the eventual fix: use `cardData(row)` as the canonical card projection; evaluate the exact `message.opcodes` against it using a locally audited evaluator that mirrors the exact pinned Core semantics, not the 0.1.6 `cardMatchesOpcode` helper (see #953). Apply the same legality predicate to human and CPU candidates. Keep CPU scoring as a preference layer after legality filtering, not as a substitute for legality. Decide explicitly whether CPU should prefer known opponent-deck matches and what legal fallback is allowed; never silently return an unfiltered CDB list. Core's own response validation remains authoritative.
- **Evidence status:** message opcode field **CONFIRMED**; canonical adapter fields **CONFIRMED**; unfiltered human list **CONFIRMED**; unfiltered CPU known-deck list **CONFIRMED**; unfiltered all-CDB CPU fallback **CONFIRMED**; current tests' missing coverage **CONFIRMED**; actual runtime retry frequency / player-visible stuck behavior **NOT_MEASURED**. No source or test files changed.
- **Next:** enumerate all opcodes in actual pinned scripts and create differential fixtures from real database rows; verify each proposed evaluator result by submitting candidate passcodes to the real pinned WASM Core and observing acceptance/RETRY. Then prepare a minimal source/test diff for review only.

## #955 — SELECT_SUM: zero lower-bound option dropped by UI and Lockstep validators (2026-12-06)

### Source anchors (re-fetched from current branch head `da1a50e10e802625d47b3d348bac2e20b7c90b27`)
- `src/ocgcore/choices.ts` blob `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`: both the player selection validator and the CPU-facing `Decision.selection.valid` use `amounts(value) = [value & 65535, value >>> 16].filter(Boolean)`.
- `src/multiplayer/lockstep.ts` blob `ca4e9f662b47ed411847c0f0de43647d458939ff`: `validResponseFor(SELECT_SUM)` independently repeats the same zero-filtering and exact-sum logic before accepting a remote DecisionPacket.
- `src/ocgcore/duel.ts` blob `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3`: the human path builds its SELECT_SUM selection through `decision()`; CPU fallback uses that same selection policy.
- `src/messages.ts` in the pinned wrapper release `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` blob `bdc987fbd6fe384bda5ecc5f0601c2e05f48e6b9` reads the wire `select_max` byte as a numeric field without changing its meaning.
- Exact Core reference: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`, `playerop.cpp` blob `c1596eb7d22d2e83ab18477f87fac786e838178b`, functions `select_sum_check1` and `field::process(Processors::SelectSum)`.

### Zero-contribution model mismatch (order-qualified by #963)
Core packs each candidate contribution into two 16-bit values: `o1 = sum_param & 0xffff` and `o2 = sum_param >> 16`. In the bounded-count/exact-sum branch, Core's recursive `select_sum_check1` can take `o1 = 0` for a non-final card because it tests `acc > o1` and recurses with the unchanged remaining amount. A later card can then satisfy the target exactly.

Concrete contract vector:
- Target amount: 5.
- First selected card `sum_param = 0x00010000` (low value 0, alternate/high value 1).
- Second selected card `sum_param = 5`.
- The Core recursive check accepts the first card's 0 contribution followed by the second card's 5 contribution **only when that is the effective internal order**. Follow-up #963 proves that Core sorts selected `card*` pointers after parsing the response, so the UI response-index order must not be assumed to be the order used by this recursion.
- The project's `amounts(0x00010000)` returns `[1]`, not `[0, 1]`; the exact-sum set becomes `{6}` across the two cards and does not contain 5. Therefore the UI/CPU predicate rejects this combination. Whether the same selected set is accepted by Core depends on its internal pointer-sorted order.
- When Core's effective order is A then B, the Lockstep validator reproduces the UI/CPU rejection and refuses that Core-acceptable response before it reaches Core.

This is a **CONFIRMED mismatch in the project's representation of the zero-valued lower contribution**. A specific live Core-accepted response depends on the post-parse pointer order; that order was not reproduced in WASM during this review. It is not evidence that Core accepts an arbitrary invalid selection.

### Impact and limits
- Human UI: `selection.valid` can hide/disable a combination that Core would accept when the effective pointer order permits the zero-then-target path.
- CPU: `chooseCpuSelection` uses that predicate and can fail to produce a response for such a Core-acceptable combination.
- Multiplayer: `validResponseFor` can classify the same response as invalid and abort synchronization under that same effective Core order.
- The project must not fix this by merely preserving zero in its current unordered sum-set; #963 documents the order-sensitive Core rule that such a naive fix would miss.
- The current `tests/engine/choices.test.ts` has one basic SELECT_SUM test with scalar amount 5; it does not cover packed lower/upper values or a zero lower bound. The current broad Lockstep response test has no SELECT_SUM zero-bound fixture.
- GitHub search for `Duel.SelectSum` in CardScripts returned no results in this pass; this is search-limited and **not** proof that the pinned Lua bundle has no such caller. An exhaustive local scan of the exact CardScripts revision and a real-WASM emitted-prompt reproduction have **NOT_RUN**.
- No source files or tests were changed. No tests were executed in this round.

### Corrective direction (not applied)
- Preserve the lower bound even when it is zero, but do not simply feed it into the current unordered sum-set; match the pinned Core's actual bounded exact-sum semantics or delegate the semantic check to Core.
- Share structural validation (unique, in-range indexes and count bounds) across player UI, CPU and Lockstep. Do not claim a local semantic evaluator is Core-equivalent until the pointer-order constraint in #963 is resolved.
- Differentially test the candidate evaluator against the exact pinned Core using zero/nonzero low/high pairs, mandatory selections, `select_max` 0/1, min/max count boundaries, and real prompts from the pinned bundle.
- Do not change production source until a bounded diff is prepared and reviewed.

**Evidence status:** source-level parity mismatch **CONFIRMED**; pinned Core algorithm **CONFIRMED**; exact Lua card/script occurrence **NOT_PROVEN**; real-WASM emitted prompt **NOT_RUN**; tests **NOT_RUN**; source changes **NONE**.

**Next:** continue the full source audit with #955/#963 as one open SELECT_SUM correctness workstream; scan the pinned Lua revision when a reproducible checkout is available, then build real-Core differential fixtures. Keep #949–#963 open until their separate acceptance criteria are met.


## #956 — تدقيق هوية البطاقات الفعلية وتكرار passcode في الكتالوج (2026-12-06)

### النطاق والمراجع
- جرى تثبيت مصدر الفحص على PR #2 head `ff84a269ecb55971c4d6cb059fabbc44e48d498b`، لا على `main`.
- `src/data/sourceCards.ts` blob `6ab6652e483011a5131e9bf426c411cd62d4d5a9`: `SOURCE_CARDS` و`CARD_PROVENANCE`.
- `src/ocgcore/catalog.ts` blob `645045eaa29d31a5c60b2768469b038b5107f181`: `CARD_ID_ALIAS_TO_CANONICAL` و`cardIdentityKey()` و`copyLimit()`.
- `src/data/cardImages.ts` blob `a324b82e98058ec3ef6dc25e1c0e78958c3cd67b`: مصدر passcode لكل معرف.
- `tests/engine/decks.test.ts` blob `a783f0339d737d29a943192012e026d313ef243a`، و`tests/integration/decksCatalog.test.ts` blob `390b99f934ad1c0f43f78fff898b1ccc83a4341d`.

### طريقة الفحص والنتيجة
- فُكّ نص JSON المضمّن في `SOURCE_CARDS` من الملف الذي جُلب من commit المثبت، ثم جُمعت السجلات حسب `CARD_PROVENANCE[id].passcode` بعد استبعاد القيمة الفارغة/الصفرية، دون دمجها مع `YGO_CATALOG` ذي المجال المختلف.
- العدد: 3,149 سجل `SOURCE_CARDS`، منها 3,147 passcode فريداً غير صفري؛ ظهرت مجموعة واحدة فقط ذات passcode مشترك.
- المجموعة الوحيدة: `76792184`، وتضم `ygo_720 / Dark Magic Ritual` و`ygo_104727 / Black Magic Ritual`.
- هذا التكرار له alias صريح في `CARD_ID_ALIAS_TO_CANONICAL` من `ygo_720` إلى `ygo_104727`. كما تخفيه الواجهة من مدخلات Deck Editor وتحتفظ بالمعرف القديم للأجزاء المحفوظة.
- اختبارات الديك تثبت تساوي `cardIdentityKey`، وتمنع ظهور alias كمدخل مستقل، وتحتسب نسخ المعرفين ضمن حد نسخ مادي واحد. اختبار آخر يثبت أن الحد الأكثر صرامة في مجموعة الهوية هو الذي يسود.
- يوجد aliasان إضافيان يربطان معرفي YGO قديمين ببطاقتين خاصتين `ocg_*`؛ اختبارات التكامل تتحقق من تطابق `catalog.codeFor()` للمعرفين مع حزمة OCGCore الحقيقية عند تشغيل الاختبار.

### تصحيح استنتاجات المقارنة السطحية
- `SOURCE_CARDS` = 3,149 و`YGO_CATALOG` = 1,110 و`CARD_PROVENANCE` = 3,149 ليست ثلاث نسخ من المجال نفسه؛ لا يصح عدّ فرق العدد أو عدم تطابق كل `ygo_*` مع `YGO_CATALOG` كبطاقات مفقودة.
- سجلات الطقوس/البطاقات غير القابلة للعب التي تحمل passcode صفرياً يجب ألا تُجمع في مجموعة passcode واحدة. تحويل `00000000` إلى Number ثم عدّه كتكرار ينتج إيجابيات كاذبة.
- `PASSCODE_ALIASES` تخص passcodes بديلة في ملفات/روابط الاستيراد؛ يستخدمها `deckCodes.ts` عند استيراد passcode خارجي. ليست قائمة معرفات إضافية داخل `SOURCE_CARDS`، ولذلك لم أخلطها مع تكرار المعرفات الداخلية.
- لا يوجد في هذا الفحص دليل على duplicate physical identity غير معلن داخل `SOURCE_CARDS` وفق passcodes الموثقة. هذا لا يثبت صحة كل passcode مقابل قاعدة CDB أو كل alias مقابل runtime WASM؛ ذلك يحتاج مقارنة bundle الفعلية.

### الحالة والحدود
- **CONFIRMED STATIC:** مجموعة التكرار الوحيدة داخل `SOURCE_CARDS` هي الزوج المعلن أعلاه؛ alias mapping والاختبارات ذات الصلة موجودة.
- **NOT_RUN:** لم تُشغّل اختبارات Node أو OCGCore WASM في هذه الجولة، ولم تُقرأ ملفات `assets/ocgcore/*.gz` من بيئة تشغيل؛ لم يحدث أي تعديل على المصدر أو الاختبارات.
- لم أعتبر الأعداد السابقة (2059 غير موجودة في `YGO_CATALOG` و20 صفاً في الاتجاه الآخر) عيوباً؛ المقارنة المباشرة بين الكتالوجين غير صالحة دون تحويل مجال موثق.

### التالي
1. استكمال تدقيق مطابقة `CARD_PROVENANCE` و`cardImagePasscode()` مع CDB الحقيقي و`cardCatalog(bundle)`، مع عزل بطاقات tokens والبطاقات غير القابلة للعب والـspecials.
2. تدقيق سلامة استيراد/تصدير YDK وYDKE، خصوصاً حد 100 بطاقة، الأرقام غير الصحيحة/خارج uint32، وترميز little-endian، ومقارنة كل حالة مع تنسيق المحاكيات المرجعي.
3. إبقاء #949–#955 مفتوحة وفق معاييرها؛ وبالأخص لا يغلق #955 قبل اختبار differential مع Core وإصلاح الاختلاف.


## #957 — مدخلات استيراد YDK/YDKE: حدّ الحجم غير موحّد والاقتطاع صامت (2026-12-06)

### المراجع المثبتة
- PR #2 source head: `ff84a269ecb55971c4d6cb059fabbc44e48d498b`.
- `src/app/screens/deck.ts` blob `6497b1f1fdfa616e7e337501e82d69b3d9fd9e34`: `askDeckText()` و`importDeck()`.
- `src/data/deckCodes.ts` blob `949fa5045d69a7563aa3a1c6dacc5fa8a1dc2b9e`: `parseDeck()` و`fromBase64()`.
- `tests/engine/deckCodes.test.ts` blob `08f3dbb16293923f1763f82379fefa2556a4045e`.

### ما ثبت في مسار الاستيراد
1. حقل اللصق `textarea` لا يضع حدّاً لطول النص قبل إرساله إلى `parseDeck()`.
2. اختيار ملف YDK يستدعي `await file.text()` لقراءة الملف كاملاً أولاً، ثم يقتطع النص إلى أول 200,000 code unit باستخدام `.slice(0, 200_000)`. لذلك لا يمنع حد 200,000 قراءة الملف كاملاً في الذاكرة، كما أن الاقتطاع لا يُبلغ المستخدم ولا يرفض الملف.
3. `parseDeck()` لا يفرض حداً على `text.length` قبل `trim()` أو تحليل YDK سطراً بسطر أو فك Base64 عبر `atob()`. حد `slice(0, 100)` يأتي بعد فك قسمي YDKE أو بعد جمع أرقام YDK في المصفوفات؛ لذا فهو حد لعدد البطاقات التي تُحوّل، وليس حدّاً لحجم المدخل أو كلفة التحليل.
4. الاستيراد يحفظ الناتج بعد التحليل، ويعرض عدد البطاقات المجهولة فقط؛ لا توجد إشارة إلى أن نص الملف قد اقتُطع عند 200,000.

### التصنيف والأثر
- **CONFIRMED INPUT-BOUNDARY GAP:** حدّ الإدخال غير موحد بين اللصق والملف، والقراءة الكاملة تسبق الاقتطاع، والمحلل نفسه لا يرفض المدخل الكبير قبل التحليل.
- **CONFIRMED SILENT TRUNCATION:** الملف الأكبر من 200,000 يُحوّل بصمت إلى بادئة نصية؛ قد يُستورد محتوى جزئي دون بيان أن المصدر لم يُقرأ كاملاً.
- **POTENTIAL RESOURCE-EXHAUSTION:** نص لصق أو ملف كبير جداً قد يسبب استهلاك ذاكرة/وقت غير متناسب في المتصفح. لم يُقَس ذلك عملياً، ولا أصفه كاستغلال مثبت أو تجاوز أمني عن بُعد؛ المستخدم هو من يقدّم المدخل.
- لا يوجد دليل أن الاستيراد العادي أو ملفات YDK الصحيحة القصيرة تتأثر.

### التصحيح المقترح — غير مطبق
- وضع حد واحد معلن للحجم قبل القراءة/التحليل، وفحص `File.size` قبل `file.text()`.
- رفض الملف أو النص الذي يتجاوز الحد برسالة واضحة؛ لا تستخدم `.slice()` صامتاً.
- جعل `parseDeck()` نفسه يرفض المدخل الزائد حتى لا يعتمد الأمان على واجهة واحدة، مع حد منفصل معقول لعدد عناصر YDKE قبل `atob()` ولعدد أسطر/أرقام YDK أثناء التحليل.
- إضافة اختبارات حدّ الحجم، وملف أكبر من الحد، ونص لصق كبير، وYDKE طويل جداً، والتأكد أن الفشل لا يحفظ deck جزئياً.
- لا تغيير للمصدر في هذه الجولة؛ يلزم diff محدود ومراجع قبل أي تعديل.

### حالة التحقق
- المصدر ومواضع القراءة والتحليل: **CONFIRMED STATIC**.
- قياس استهلاك الذاكرة/الوقت أو إعادة إنتاج تعليق متصفح: **NOT_RUN**.
- اختبارات Node/Browser: **NOT_RUN** في هذه الجولة.
- source/test/workflow changes: **NONE**.

### التالي
- إعداد diff مقترح مستقل لـ#957 بعد إكمال مراجعة الاستيراد والتصدير، دون إسقاط تغطية YDK/YDKE القائمة.
- مواصلة مراجعة صحة المحرك والـCPU والبطاقات والقواعد؛ هذا البند لا يزيح #955 ولا يغلق أي من #949–#956.

## #958 — Forged Nostr room announcements reach Trystero without signature verification (2026-12-06)

### Classification
**CONFIRMED STATIC — unauthenticated Trystero signaling injection; bounded pending-peer resource-exhaustion / matchmaking DoS path.**
This is not a demonstrated room takeover, identity impersonation after handshake, deck disclosure, or duel-response forgery. The source path shows a way to make a victim allocate many outbound peer offers before a real opponent joins, subject to the existing caps and rate limits. No live exploit was executed.

### Exact project and dependency sources
- Project source baseline used for this review: `ff84a269ecb55971c4d6cb059fabbc44e48d498b`; current audit branch documentation head when this round was recorded: `6dbd7ab444ac23672c1bcdf72c9ada994154d79d`.
- `worker/relay.js` blob `1e6985fff2e9aad3342f8afa39db295a450a8471`: `isGameEvent()` checks field types, ephemeral kind range, tag shape and a YGO tag prefix / non-empty `x` tag. It does **not** recompute the Nostr event id or verify the Schnorr signature against `pubkey`. For each accepted `EVENT`, the Worker replies `OK true` and fans the original event out to matching subscriptions.
- `worker/index.js` blob `daacf3dfc64503b37baa7459742ba9d36b85f850`: the `/relay` WebSocket route has a connection limiter and fails closed when its binding is unavailable. This limits connection creation, not fake signaling events sent over one allowed connection.
- `src/multiplayer/client.ts` blob `3524da802f384a3b8bd4cebdd36d1f6f80001bbb`: `ROOM_RELAYS` includes the game's own relay; `roomConfig` sets `maxReceiveBytes: 32768`; private rooms use Trystero with `maxUsers: 2` and the room code as the Trystero password.
- `src/multiplayer/relays.ts` blob `890ef2faa2db92af8f2084b05dc728b8de59179a`: game relay URL is `wss://duelorigins.online/relay`.
- `package-lock.json` blob `1a7f663bfda2ea79d177125dd0525424b6de9db0`: pins `trystero@0.27.0` and `@trystero-p2p/core@0.27.0`, with `@trystero-p2p/nostr@0.27.0` as Trystero's Nostr strategy dependency.
- Exact upstream tag reviewed: `dmotz/trystero@0.27.0`.
  - `packages/nostr/src/index.ts` blob `d64fe3bdc625d3486a863b058e7bcb07f24e75fe`: the inbound EVENT handler checks the subscription id and the `x` topic tag, then forwards `payload.content` to registered handlers. It does not verify `id`, `pubkey`, or `sig` and does not call a Nostr signature verifier.
  - `packages/nostr/src/protocol.ts` blob `4882f10992ad065a5a469b11553c4ad0e776b99c`: outbound Trystero Nostr events are signed with Schnorr, so outbound signing exists; the matching receive-side verification is absent in the source path above.
  - `packages/core/src/topic-strategy.ts` blob `3ddae251d6d57b38d9c37f084c5491b39d5bf893`: the strategy subscribes to the room root topic and peer-specific self topic, and publishes peer discovery / signaling through those topics.
  - `packages/core/src/strategy.ts` blob `bdfafc4bf008ea034d19bb4ea71f76e836087878`: root and self topics are hashes derived from room/app identity; SDP is encrypted/decrypted using the configured room password and AAD.
  - `packages/core/src/signal-handler.ts` blob `9d8435573b1c8f3bd8cb719d560b7712e3aed1a3`: `parseSignalEnvelope()` validates the peer-id syntax but not ownership of that peer id. A message containing only a valid-looking `peerId` is treated as a discovery announcement. If the local id sorts before the supplied id, the handler calls `handleAnnouncement()`.
  - `packages/core/src/crypto.ts` blob `a720204931919b4b3ca8b34ac0b3c80f1a1f699a`: room SDP encryption uses AES-GCM with a key derived from room password/app/room; this limits the attack described here to resource exhaustion and does not grant access to SDP plaintext.
  - `packages/core/src/handshake.ts` blob `01fc6d9b77a2ba0f7e2e8c18b5a37faa8b7c5c04`: peer identity and transcript signatures plus DTLS fingerprints are verified during the actual peer handshake. This is why the current finding is not classified as authenticated peer impersonation.
- `scripts/test-worker-relay.mjs` blob `ddc96df2b568e04126a9c1fe46e3ca8e767b3f86`: the relay integration test sends a genuinely signed ephemeral event and checks acceptance/fan-out; it also checks rejection of a non-ephemeral kind. It has no forged/bad-signature case.

### Reproducible source-level attack path (not executed)
1. Trystero room discovery publishes Nostr events to a root topic. The topic is exposed in the event's `x` tag and the announcement content contains the advertised peer id. The relay is a public signaling transport, not an authenticated private channel.
2. An arbitrary connected client can send an `EVENT` to the game's Worker relay with an ephemeral kind in 20000–29999, the observed `x` topic tag, string-valued `id/pubkey/sig/content`, and content containing a format-valid 20-character alphanumeric `peerId`. The Worker predicate does not validate the event hash/signature and therefore accepts the shape.
3. Trystero's Nostr receive handler forwards the content based on the subscription and topic tag without verifying the event signature. Its signaling handler accepts the announcement-shaped content because `parseSignalEnvelope()` checks format, not cryptographic ownership.
4. Choose a fake `peerId` that sorts after the victim's local peer id. The victim's signal handler follows its initiator branch and calls `handleAnnouncement()`; that reaches `ensureOffer()`, which allocates a peer and creates/encrypts an outbound offer.
5. The Core signaling code has `maxPendingPeerConnections = 64`. Its pending counter includes an allocating offer and a live advertised offer. The offer expiry is `offerTtl = 57_333` ms. A single allowed socket is rate-limited to 150 messages per 10 seconds at the Worker, so 64 distinct forged announcements fit within the existing per-socket message allowance.
6. While these unauthenticated fake IDs occupy the pending-offer cap, a real opponent's new announcement can be suppressed by the same `atPendingCap()` check. This is a bounded temporary availability failure; the fake offers eventually expire/clear, and the attacker does not thereby complete the P-256 identity/DTLS handshake.

### Limits and mitigations already present
- Worker connection-rate limiting exists at `/relay`; the Durable Object also limits each socket to 150 messages per 10 seconds and bounds message size / subscriptions.
- Trystero bounds pending connections at 64 and expires outstanding offers after about 57.3 seconds.
- Room-code-derived AES-GCM protects SDP; without the room password the attacker cannot read or forge a valid encrypted SDP exchange.
- Identity handshake binds the peer id to a signed P-256 identity and DTLS fingerprints. The forged announcement alone does not establish the peer as an authenticated room member.
- These controls cap the impact but do not authenticate the unsigned announcement before it consumes the victim's pending-offer budget.

### Missing regression coverage
- Add a Worker test that takes an otherwise well-formed ephemeral event and corrupts only `sig`; the Worker must reject it and must not fan it out. Also test a mismatched `id` (recomputed canonical event hash) and mismatched `pubkey`.
- Add a Trystero Nostr receive-path test that injects an event with a valid topic tag and invalid Schnorr signature and asserts that no topic handler is invoked.
- Add a signaling-handler test with a forged announcement-only message, ensuring the app does not allocate a peer until the announcement has been authenticated.
- Preserve existing valid Nostr discovery, reconnect, multi-relay, and local WebRTC integration coverage; do not merely weaken the current integration harness or bypass real OCGCore.

### Recommended corrective direction (not applied)
- Verify canonical event id and Schnorr signature at the Worker boundary before acknowledging or broadcasting any EVENT. A field-presence check is not an authentication check.
- Verify incoming event signatures in Trystero's Nostr adapter too, because Trystero also subscribes to public relays; Worker-side validation alone cannot protect that alternate ingress path.
- Bind room discovery to verified peer identity before calling `ensureOffer()`; do not allow a bare unverified `peerId` announcement to allocate a WebRTC offer.
- Add source-level and local integration regression tests for invalid signatures, id mismatch, untrusted discovery announcements, the 64-pending cap, and eventual expiry.
- Keep the current caps as defense in depth even after authentication is added.

### Evidence status
- Worker acceptance of structurally valid, unsigned/invalid-signature event: **CONFIRMED STATIC**.
- Trystero receiving path omits signature verification and forwards content: **CONFIRMED STATIC**.
- Forged discovery can reach outbound offer allocation: **CONFIRMED STATIC by source path**.
- Bounded availability impact (64 pending entries / ~57.3-second offer expiry): **CONFIRMED STATIC by source path**; actual browser resource cost and real matchmaking interruption **NOT_RUN**.
- Identity takeover, duel command injection, private-deck disclosure, or SDP decryption: **NOT ESTABLISHED**.
- Tests/exploit execution: **NOT_RUN**. Source/test/workflow changes: **NONE**.

**Next:** prepare a bounded fix proposal for #958 (Worker event verification + Trystero receive verification + authenticated announcement gating) and a separate regression matrix; continue the source audit without closing #949–#958 until each has its own acceptance evidence.

## #959 — Online leaderboard is mutual self-report, not an authoritative duel record (2026-12-06)

### Classification
**CONFIRMED DESIGN LIMITATION / TRUST-BOUNDARY NOTE — not a newly discovered implementation defect.**
The account code intentionally does not run the duel server-side. Therefore a paired report proves that two authenticated accounts agreed on a declared result; it does not prove that an OCGCore duel actually occurred or that the declared winner was correct.

### Source anchors (current audit branch)
- `worker/accounts.js` blob `4306647d04fab73b0bfb88af4b190f4dde4887a7`:
  - `report(db, me, input)` validates the 64-hex match key, both account ids, different participants, and supported result.
  - It inserts each player's first report, checks that the two persisted rows name each other and contain opposite results, then inserts the match once.
  - The normal paired-report path does **not** query `starts` before counting; `start()` is a separate endpoint.
  - `abandoned()` uses a reciprocal start row for the player being claimed as having left, but that rule applies to the unpaired/abandoned-win path.
- `src/multiplayer/account.ts` blob `19cda4c6194a5df5f841ca88b94a264284061033`: both clients derive the match id as SHA-256 of the shared seed and independently send their own `/api/result` report.
- `worker/index.js` blob `daacf3dfc64503b37baa7459742ba9d36b85f850`: Worker routes authenticated account APIs; it does not host or validate the duel engine state.
- `worker/schema.sql` blob `fe68d2d4a88285b17624c4355b84ffd756864c33`: results are persisted as two player reports and one unique match row, with a trigger updating counters.
- `tests/engine/accounts.test.ts` blob `f6d3c048d11b79e06c1ebd52f81f973c9260682f`: test `a duel counts once both players agree, and only once` calls `report()` for both users without first calling `start()`; this explicitly exercises the mutual-report contract.
- `tests/engine/accountsRoutes.test.ts` blob `630607527a0e9c38cab16ddb53d73b5a5400d015`: route tests cover authentication, write rate limit, strict JSON type, malformed/oversized body and HTTP methods.

### What this allows
Two distinct authenticated accounts can choose any syntactically valid 64-character hex match id and submit reciprocal reports such as A=`win`, B=`loss`; the server will count the match if neither has already been counted under that id. They do not have to submit `/api/start` first. The reports can therefore inflate wins/losses and public leaderboard positions by collusion, and the database cannot verify the seed or actual duel outcome.

This follows from the trust model stated in `worker/accounts.js`: peer-to-peer duels are not observed by the server, so each player reports their own result and the server counts only when both sides agree. It is not a bypass of another account's session: both reports still require the respective authenticated users.

### Existing controls / what remains protected
- Session cookies are HMAC-SHA256 signed, expire after 30 days, and are set `HttpOnly; Secure; SameSite=Lax`.
- Account writes require an authenticated session, `application/json`, a bounded streaming JSON body (4 KiB default), and a per-account rate-limit binding; unavailable/error limiter paths fail closed.
- First report per user/match is immutable; reciprocal opponent/result matching and a unique match id prevent a single report or duplicate pair from counting twice.
- These controls protect account identity, bound API writes, and prevent unilateral or repeated claims; they do not make the leaderboard authoritative against two colluding account owners.

### Classification and recommendation
- **CONFIRMED DESIGN:** leaderboard values are mutually self-attested, not server-verified OCGCore outcomes.
- **NOT A SESSION/AUTH BYPASS:** no path found here to report as a different user's session.
- **NOT_RUN:** no tests were executed during this static review; source/test changes **NONE**.
- If the product requirement is a casual friends/peer-reported ladder, document this limitation in the UI/policy and retain the reciprocal-report safeguards.
- If the leaderboard must be cheat-resistant, the current trust architecture is insufficient. A more authoritative service would need verifiable match evidence (for example a server-authoritative duel or a rigorously validated replay/result proof). Merely requiring two `/api/start` rows would not prevent two colluding accounts from fabricating both starts and both reports.

**Next:** keep online stats described as mutually agreed player reports unless the architecture changes; continue reviewing the remaining OCGCore/CPU/card-rule paths independently.

## #960 — ANNOUNCE_RACE BigInt flags are rejected by the Lockstep response validator (2026-12-06)

### Classification
**CONFIRMED ONLINE DUEL BUG — valid race declarations are rejected by Lockstep.**

### Exact source proof
- Project `src/multiplayer/bitSelection.ts`, blob `472dda30767f3b85ff9ae753a76f25504f87b833`:
  - `validUniqueBitSelection()` correctly accepts the aggregate `available` mask as either `number` or `bigint`, converts it to a BigInt mask, and performs bitwise membership/power-of-two tests in BigInt.
  - However, each selected item is explicitly rejected unless `typeof bit === 'number'`; accepted values are then converted with `BigInt(bit)`.
- Project `src/multiplayer/lockstep.ts`, blob `ca4e9f662b47ed411847c0f0de43647d458939ff`:
  - `validResponseFor()` calls `validUniqueBitSelection(r.races, message.count, message.available, Number.MAX_SAFE_INTEGER)` for `ANNOUNCE_RACE`.
  - Both the local decision path and remote packet path call `validResponseFor()` before a decision is sent/applied.
- Project `src/ocgcore/choices.ts`, blob `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`:
  - The `ANNOUNCE_RACE` branch calls `ocgRaceParse(message.available)` and returns `races: indices.map(i => races[i])` unchanged in the response. It does not convert the individual values to Number.
- Exact pinned wrapper source `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`:
  - `src/type_core.ts`, blob `c7d8838aa7ea38ff5491ddbb2314f0b7ea804d26`: every `OcgRace` constant is a BigInt literal (`0x1n` through `0x80000000n`); `ocgRaceParse(race: OcgRace): OcgRace[]` returns the selected BigInt enum values.
  - `src/type_message.ts`, blob `6c5292317c95a72355990557e5b18e8b71fdc899`: `OcgMessageAnnounceRace.available` is `OcgRace`.
  - `src/type_response.ts`, blob `0691dfcc4fd15e16c540cb3fdf853dc04af36400`: `OcgResponseAnnounceRace.races` is `OcgRace[]`, hence BigInt values.
- `src/messages.ts`, blob `bdc987fbd6fe384bda5ecc5f0601c2e05f48e6b9`: the live message parser reads the ANNOUNCE_RACE available mask with `reader.u64()`, yielding a BigInt at runtime.
- `src/responses.ts`, blob `610b90ba1f292137336bcf17cb63094d4912ea6c`: the actual `createResponse()` path folds `response.races` from `0n` with BigInt OR and writes the result using `writer.u64()`; `src/index.ts` blob `70c7aca620ad75e1419e72e30fe121bea6b9a0ab` calls this serializer before `_ocgapiDuelSetResponse`. This confirms BigInt is not merely a declaration-level type; it is the required wire representation.
- The UI helper `src/ocgcore/raceNames.ts`, blob `3669c07a8f5be0a54967ecb5825049a18ecd70bc`, converts a race to Number only for display-name lookup. The actual response construction in `choices.ts` preserves the original BigInts.

The wrapper response serializer must receive these BigInts: converting the Race entries to Number would not satisfy the declared response shape or the pinned serializer's BigInt OR / uint64 writer.

### Minimal failing contract
For a valid Race prompt with `available = 3n` and `count = 1`, the UI offers `1n` (Warrior) and `2n` (Spellcaster). Choosing Warrior yields:
```ts
{ type: R.ANNOUNCE_RACE, races: [1n] }
```
The wrapper's declared response contract accepts this shape. The project validator then calls `validUniqueBitSelection([1n], 1, 3n, Number.MAX_SAFE_INTEGER)`; it returns false at the `typeof bit !== 'number'` guard. This repeats for every Race flag, including the high Galaxy flag `0x80000000n`.

### Runtime impact
- **Online human duel:** after the player makes a valid race choice, the local Lockstep path rejects it as an invalid local choice and aborts the duel before sending the decision.
- **Local CPU/solo duel:** the local CPU path does not use Lockstep when `network` is absent, so this specific validator failure is not established for offline CPU duels. The two-human online-room path is affected.
- **Remote side:** even if a packet containing the correct BigInt response arrives, the receiving side rejects it as an invalid response for the current prompt and aborts synchronization.
- Offline duels that do not pass through Lockstep are not shown by this path to be affected.
- This is a distinct failure from the #955 SELECT_SUM issue.

### Why existing tests did not catch it
- `tests/engine/bitSelection.test.ts`, blob `d2a379d72f9c6c85990e27d67df13a9760892147`, tests high-bit values (including Galaxy) and BigInt *masks*, but selected individual flags are supplied as Numbers such as `2 ** 31` and `2 ** 40`; it has no selected BigInt flag case.
- `tests/engine/choices.test.ts`, blob `dd6cb6f946084cb5279c99ecc7e64540fa812e97`, verifies ANNOUNCE_RACE option selection with `available: 3n`, but only checks UI selection indices and does not run the produced BigInt response through `validResponseFor()`.
- `tests/integration/multiplayer.test.ts`, blob `61988fad5b17edb3eed4dca7c6709c6d527a6893`, includes an `ANNOUNCE_RACE-8` synthetic Lockstep fixture but supplies `races: [1, 2, 4, 8, 16, 32, 64, 128]` as Numbers. Its other ANNOUNCE_RACE validator cases also use Numbers, including a Number-valued `2 ** 31` Galaxy flag. These fixtures satisfy the current mistaken validator and therefore do not reflect the pinned `OcgRace[]` runtime contract.
- No test found in this pass asserts that `validResponseFor(ANNOUNCE_RACE, { races: [1n] })` is true.
- Tests were not executed during this static review.

### Corrective direction (not applied)
- Extend the shared bit-selection validator to accept a selected flag as either a safe integer Number or a BigInt, normalize it to BigInt for power-of-two, mask-subset and duplicate checks, and preserve the configured maximum bound.
- Keep attribute selection working with numeric `OcgAttribute` flags; don't coerce BigInt Race values down to Number merely to satisfy the current validator.
- Add direct unit cases for `[1n]`, `[0x80000000n]`, duplicate BigInt values, mixed Number/BigInt duplicates, compound BigInt values, unavailable flags, and a full `validResponseFor(ANNOUNCE_RACE, ...)` contract test.
- Add an integration fixture that drives a real OCGCore ANNOUNCE_RACE prompt through Lockstep, for both local and remote decision paths.
- No source/test/workflow changes were made and no tests were run.

**Evidence status:** pinned type declarations **CONFIRMED**; UI emits BigInt values **CONFIRMED**; Lockstep rejects every BigInt selected flag **CONFIRMED STATIC**; online runtime failure path **CONFIRMED STATIC**; live-WASM reproduction **NOT_RUN**; tests **NOT_RUN**; source changes **NONE**.

**Next:** review every remaining response type with BigInt fields against Lockstep validators and the wrapper's exact serializer. In particular, inspect other 64-bit enums/fields rather than assuming race is the only affected path.

## #961 — Pinned CardScripts invoke ANNOUNCE_RACE on cards present in the project catalog (2026-12-06)

### Relation to #960
This round upgrades the relevance assessment for the #960 BigInt/Lockstep mismatch: `Duel.AnnounceRace` is not an unused wrapper feature. The **exact CardScripts revision pinned by this project** contains scripts that call it, and corresponding cards are present in the game's card catalog with matching passcode and script provenance.

### Exact pinned script evidence
The project pins CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` in `scripts/prepare-ocgcore.mjs` blob `b284cf3f029d19b29d601ff77430e51b811a5b9f`. At that exact commit:
- `official/c33184167.lua` blob `6621d42de9d987bed74a0cadaa56e63b90959674` is **Tribe-Infecting Virus**. It gathers the Race flags of face-up monsters on both fields, unions them, calls `Duel.AnnounceRace(tp, 1, race)`, stores the selected flag, then destroys all face-up monsters matching that Race. This is a concrete path where the available Race mask is dynamically derived from the actual duel field.
- `official/c296499.lua` blob `5db0994e9621281b0e0c0ac63c52312657e3b408` is **The Regulation of Tribe**. Its target calls `Duel.AnnounceRace(tp, 1, RACE_ALL)` and stores the choice; that Race then determines which monsters cannot attack.
- `goat/c504700155.lua` blob `ad2e1a2a6e8397a937108b49d61d3737e5cbee26` is **Abyssal Designator (GOAT)**. It calls both `Duel.AnnounceAttribute` and `Duel.AnnounceRace`, then uses the selected pair to choose a card from the opponent's hand/deck to send to the Graveyard. This is a GOAT-folder script; its availability in the project's shipped trimmed bundle is not established by this file alone.

### Corresponding project card catalog evidence
- Project `src/data/sourceCards.ts` blob `6ab6652e483011a5131e9bf426c411cd62d4d5a9` contains `SOURCE_CARDS` plus a `CARD_PROVENANCE` record for every source card (3,149 entries).
- **Tribe-Infecting Virus** is catalog card `ygo_105660`, with passcode `33184167`, provenance index 12949, and `effectFile: "ygopro-scripts/c33184167.lua"`.
- **The Regulation of Tribe** is catalog card `ygo_1146`, with passcode `00296499`, provenance index 52, and `effectFile: "ygopro-scripts/c296499.lua"`.
- Neither id appears in the current `NO_DUEL_DATA` exclusion list in `src/ocgcore/catalog.ts` blob `645045eaa29d31a5c60b2768469b038b5107f181`.
- `scripts/trim-ocgcore.ts` blob `edf7696ac6584fa7c7fb75e4863c83c22843a72d` iterates every `CARDS` entry, resolves its database row with `cardCatalog.codeFor(card.id)`, and retains the corresponding `c{code}.lua` script when the CDB row resolves. Thus these catalog/provenance records are in the intended inclusion path.
- `tests/integration/decksCatalog.test.ts` blob `390b99f934ad1c0f43f78fff898b1ccc83a4341d` asserts that the only catalog cards which cannot resolve through the generated duel bundle are exactly `NO_DUEL_DATA`; it also exercises the real generated `assets/ocgcore/duel.json.gz` path. This test was **not run** in this audit session.

### Impact update to #960
- The Race validator mismatch has direct source-level relevance to at least the pinned **Tribe-Infecting Virus** and **The Regulation of Tribe** script paths. When either card's effect requests a Race declaration during a network duel, the UI response is a BigInt enum array and the current Lockstep validator rejects it.
- For **Tribe-Infecting Virus**, the availability mask is derived from currently face-up monsters; this means the bug is reached in ordinary game states with at least one face-up monster when the effect is successfully activated and its cost/target conditions are met.
- For **The Regulation of Tribe**, the mask is `RACE_ALL`, so the choice is available as part of its activation target flow.
- This does not imply offline CPU or solo play is broken: the demonstrated rejection occurs in the network Lockstep validator. The earlier #960 scope correction remains in force.

### Limits / evidence labels
- Exact pinned script source invokes Race: **CONFIRMED**.
- Matching project catalog cards and exact passcode/script provenance: **CONFIRMED STATIC**.
- Intended trim path includes all cards and retains `c{code}.lua` for a resolved CDB row: **CONFIRMED STATIC**.
- Actual generated `duel.json.gz` contains those exact rows/scripts in the current branch checkout: **NOT_DIRECTLY_VERIFIED** (the generated bundle is not a tracked source file available in this review).
- Live WASM prompt and online duel reproduction: **NOT_RUN**.
- No tests were executed; no source/test/workflow files were changed.

**Next:** continue the full CardScripts/OCGCore audit, starting with any other wrapper enum/selection contracts and the actual output of `trim-ocgcore` when a reproducible local Node 24 environment is available. Do not close #960 until a regression test proves the BigInt response succeeds through local and remote Lockstep paths.

## #962 — Pinned ANNOUNCE_CARD-filter scripts map to four catalog cards; UI/CPU still omit filters (2026-12-06)

### Relation to #949, #952 and #954
This adds exact pinned-revision evidence that the ANNOUNCE_CARD filter omission affects actual card scripts represented in this project, not only synthetic prompts.

### Exact pinned Lua scripts
The project pins CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` (see `scripts/prepare-ocgcore.mjs` blob `b284cf3f029d19b29d601ff77430e51b811a5b9f`). At that revision:
- `official/c22796548.lua` blob `702e023d2b130718ea969f2be58218a276960420`, **Archfiend's Oath**, calls `Duel.AnnounceCard` with `TYPE_EXTRA, OPCODE_ISTYPE, OPCODE_NOT`.
- `official/c33423043.lua` blob `2d9b81eb54ceb29bf76cd2b743bb12f607db70f6`, **D.D. Designator**, uses the same Extra Deck exclusion filter.
- `official/c15800838.lua` blob `d5efd15c1421a229996017508bd1e99bbe5a9a35`, **Mind Crush**, uses a compound opcode expression to exclude Extra Deck monsters.
- `official/c78053598.lua` blob `5dd0e2771df689d7faa7a98e3294d164635f59eb`, **Dark Designator**, declares a Monster Card while excluding Extra Deck monsters.
These are all under the exact `official/` folder loaded by `prepare-ocgcore.mjs` at the pinned revision.

### Matching entries in this project's card catalog
Project `src/data/sourceCards.ts` blob `6ab6652e483011a5131e9bf426c411cd62d4d5a9` gives the following card identities and provenance:
- `ygo_105789` **Archfiend's Oath** → passcode `22796548`, script `ygopro-scripts/c22796548.lua`.
- `ygo_105843` **D.D. Designator** → passcode `33423043`, script `ygopro-scripts/c33423043.lua`.
- `ygo_106147` **Mind Crush** → passcode `15800838`, script `ygopro-scripts/c15800838.lua`.
- `ygo_105480` **Dark Designator** → passcode `78053598`, script `ygopro-scripts/c78053598.lua`.
All four are present in `SOURCE_CARDS` / `CARD_PROVENANCE`, and none is listed in `NO_DUEL_DATA` in `src/ocgcore/catalog.ts` blob `645045eaa29d31a5c60b2768469b038b5107f181`.

### Actual project code still omits the filter
- Human answer path in `src/ocgcore/duel.ts` blob `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3` sends the UI every row in `this.session.rows.values()` and returns `prompt.announce(code)`; it does not pass or apply `message.opcodes`.
- CPU `cpuAnnounceOptions(side)` in the same file uses opponent deck rows and scores attack/defense/effect text without evaluating `message.opcodes`. If the unfiltered opponent-deck candidate list is nonempty, it returns that list; it does not fall back to all CDB rows merely because the candidates fail the current opcode expression.
- `src/ocgcore/choices.ts` blob `a2186ca7bdfbf97e79aab50873caad7e9a5578f0` places the supplied `announceOptions` on the decision but does not filter them against the prompt's opcode list.
- The exact OCGCore reference remains final validator: `field::process(Processors::AnnounceCard)` in `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef` calls `is_declarable(data, core.select_options)` and emits `MSG_RETRY` for an invalid code.

### Runtime effect and limits
- Human can be offered / enter a card code excluded by the actual script predicate; Core then rejects it and asks again. Since the UI has no predicate-aware legal set, the user can be forced to guess which of the displayed cards satisfies an opaque opcode expression.
- CPU can rank and choose a high-scoring card that Core rejects. Because its candidate helper does not evaluate the prompt filters, repeat attempts may remain invalid or the CPU can hit its rejection limit. Exact repeated behavior depends on opponent-deck contents, difficulty randomness and retry sequencing; this session did not execute the scenario.
- The presence of these cards and scripts confirms relevance, but the generated `assets/ocgcore/duel.json.gz` was not available as a tracked artifact here. The trim script's static path starts from all `CARDS`, resolves CDB rows, and retains matching `c{code}.lua`; the generated bundle's actual four script entries were **NOT_DIRECTLY_VERIFIED** in this turn.
- The Core validator prevents the invalid code from being accepted; no evidence was found that an illegal declaration bypasses Core.

### Corrective direction (not applied)
- Compute one candidate set from `message.opcodes` and the exact CDB card data using a predicate proven equivalent to the pinned Core `is_declarable`.
- Use that same filtered set for the human chooser and CPU candidate ranking; do not use an unfiltered "all rows" display or infer legality from deck membership.
- Remove the CPU's unfiltered fallback, or apply the same opcode predicate to it before returning any candidates.
- Compare every opcode operation against the exact pinned Core before relying on the wrapper helper. In particular, #951 found an `ISATTRIBUTE` mismatch in the pinned wrapper helper; that helper must not be treated as a verified Core-equivalent oracle.
- Add tests for all four pinned scripts' filters, compound operations, alias/token conditions, a nonempty but entirely filtered CPU-deck candidate set, and a real-WASM ANNOUNCE_CARD prompt. Preserve Core RETRY behavior and existing assertions.

**Evidence status:** exact pinned script calls / opcode expressions **CONFIRMED**; matching source catalog entries and passcodes **CONFIRMED STATIC**; project human/CPU omission **CONFIRMED STATIC**; Core final legality check **CONFIRMED**; generated trimmed bundle inclusion **NOT_DIRECTLY_VERIFIED**; real-WASM/CPU browser reproduction **NOT_RUN**; tests **NOT_RUN**; source changes **NONE**.

**Next:** prepare a shared filter-evaluation design only after the full Core opcode parity audit; continue finding other response validators that can diverge from the pinned wrapper/Core contracts.

## #963 — SELECT_SUM Core pointer ordering constrains any zero-preserving fix (2026-12-06)

### Relation to #955
#955 records the current false-negative risk caused by filtering out a zero-valued packed contribution. This follow-up is **not a separate, currently reproduced false-positive in the existing code**: the current `.filter(Boolean)` removes zero choices and can therefore reject zero-containing combinations. It establishes an additional exact-Core constraint that must be respected when fixing #955. If the fix merely preserves zero while retaining the current order-independent dynamic-programming Set, the project could accept a combination that the Core rejects in its actual internal order.

### Exact pinned Core source proof
- Exact Core: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- `playerop.cpp` blob `c1596eb7d22d2e83ab18477f87fac786e838178b`:
  - `parse_response_cards()` lines 237–276 maps response indexes to the original `core.select_cards` pointers.
  - For `ReturnType = card*`, it then calls `std::sort(list.begin(), list.end())` and `std::unique()` before returning the selected list.
  - `field::process(Processors::SelectSum)` lines 781–840 calls `parse_response_cards(false)`, builds `oparam` from `core.must_select_cards` followed by that sorted `return_cards.list`, and invokes `select_sum_check1()` when the prompt has a nonzero `max`.
  - `select_sum_check1()` at lines 771–779 is recursive and order-dependent. For every non-final candidate, it accepts the low contribution only when `acc > o1`, or the high contribution only when `o2 > 0 && acc > o2`; the final candidate must equal the remaining amount exactly.
- The effective order of selected cards is therefore not necessarily the order in which the human/CPU submitted their response indexes. Core reorders the selected card pointers internally before checking the sum. The wire prompt does not expose pointer addresses, and the project validator cannot assume response-index order equals Core's internal order.

### Concrete algorithm counterexample
For a bounded exact-sum prompt with `amount = 5`, `min = 2`, `max = 2`, no mandatory cards, and two selected contributions:
- Candidate A: `sum_param = 0x00010000` (low contribution 0, alternate/high contribution 1).
- Candidate B: `sum_param = 5`.

Core's recursive check is order-dependent:
- If Core's internal selected-pointer order is A then B, it can take A's low contribution 0 because `5 > 0`, recurse with remaining amount 5, and accept B as the exact final contribution.
- If the internal order is B then A, the first step cannot take B's low contribution 5 because the strict check `5 > 5` is false; B's high contribution is 0, so the branch fails. The final zero-valued A cannot satisfy the remaining 5.
- The current project dynamic-programming `Set` ignores this order distinction. With its present zero filter it rejects this particular combination (as described in #955). A naive change that only removes `.filter(Boolean)` would make the set contain total 5 and accept the combination independent of order, while Core still accepts only when its internal pointer order permits it.

This counterexample is about the exact Core algorithm and an allowed packed-value shape. It does not establish that a particular currently shipped card script emits this exact prompt; that script occurrence and live-WASM prompt are separate checks.

### Project paths and test gaps
- `src/ocgcore/choices.ts` blob `a2186ca7bdfbf97e79aab50873caad7e9a5578f0`: `SELECT_SUM` currently strips zero contributions and uses an order-independent set of accumulated totals.
- `src/multiplayer/lockstep.ts` blob `ca4e9f662b47ed411847c0f0de43647d458939ff`: repeats the same value filtering and order-independent exact-sum validation before forwarding the decision.
- `tests/engine/choices.test.ts` blob `dd6cb6f946084cb5279c99ecc7e64540fa812e97`: the only SELECT_SUM test uses one scalar contribution (`amount: 5`) and checks duplicate/out-of-range indexes; it does not cover packed low/high contributions, zero lower bounds, or order sensitivity.
- `tests/integration/multiplayer.test.ts` blob `61988fad5b17edb3eed4dca7c6709c6d527a6893`: its SELECT_SUM fixtures use ordinary scalar values 2, 3, and 4; they do not test packed amounts or the Core pointer-sorted acceptance order.
- The exact Core parser's pointer sort is source-confirmed. A live WASM fixture proving a specific runtime allocation order and end-to-end Retry behavior was **NOT_RUN**.

### Impact and evidence boundaries
- UI: the current player-side `selection.valid` can reject a Core-acceptable zero-containing combination because of #955. A naive zero-preserving but order-independent replacement could also enable a combination that Core rejects.
- CPU: `cpuChoice()` uses the same selection validity callback, so it inherits both the current false-negative risk and the naive-fix regression risk.
- Online duel: Lockstep independently duplicates the same arithmetic; it can reject a response before Core or, after a naive zero-preserving fix, pass a Core-rejected response and trigger Core RETRY.
- This ordering constraint affects the bounded exact-sum branch (`max > 0`, `select_max === false`). The `select_max` branch (`max === 0`) uses Core's min/max aggregate rule rather than `select_sum_check1()`; it remains affected by #955's zero-bound handling but not this recursion-order constraint.
- **CONFIRMED STATIC:** Core sorts selected pointers and uses an order-sensitive recursive algorithm; project validators use an order-independent set.
- **NOT_RUN:** no real WASM prompt, runtime pointer-order fixture, tests, fuzz, or online duel reproduction was executed in this review.
- **NONE:** no production source or test file was changed.

### Corrective direction (not applied)
- Do not treat `amounts(value).filter(Boolean)` as the only defect and do not blindly replace it with a zero-preserving unordered sum-set.
- Build one shared SELECT_SUM contract evaluator for player UI, CPU and Lockstep, but first decide which checks can be performed exactly from the wire prompt and which must be delegated to OCGCore.
- Keep structural validation local (unique, in-range indexes and count bounds). For the semantic sum, consider allowing the response to reach Core as the final authority, then handle Core RETRY consistently on both Lockstep peers; verify that this does not create retry loops or unfair CPU fallback behavior.
- If retaining a local semantic precheck, prove that the internal Core ordering can be reconstructed from public prompt data. Do not infer pointer order from prompt order, location order, or card names without evidence.
- Add exact pinned-Core differential fixtures for both false-negative and naive-fix false-positive cases, mandatory selections, `select_max` 0/1, min/max bounds and repeated RETRY; retain current strict bounds and no-duplicate assertions.

**Next:** treat #955 and #963 as one unresolved SELECT_SUM correctness workstream with two distinct constraints. Prepare a bounded design before modifying source; do not close either finding until UI, CPU and both Lockstep decision paths are covered by real-Core differential tests.


# ملحق M — الاستكمال التراكمي بعد #963: #964–#1013 وما ثبت في المصدر والاختبارات (2026-12-08)

## M.1 لماذا هذا الملحق موجود؟

كان سجل `AUDIT/MASTER_AUDIT.md` مفصلاً حتى #963، بينما انتقلت تفاصيل التحقيقات التالية إلى `AUDIT/HANDOFF_LATEST.md`، ولا سيما الأقسام 25–31. هذا انقسام غير مناسب لملف مرجعي شامل. هذا الملحق يعيد وصل المسارين ويمنع فقدان النتائج السابقة عند بدء جولة جديدة.

لا يعني ذلك أن كل رقم حواري بين #964 و#1013 له سجل مستقل مكتمل. Git يثبت مجموعات العمل والـcommits والاختبارات أدناه، لكنه لا يثبت وجود تطابق واحد-إلى-واحد لكل رسالة أو رقم حواري. الأرقام غير القابلة لإعادة البناء تبقى **UNRECONSTRUCTED** ولا تُملأ بالتخمين.

## M.2 تسلسل الأدلة المثبتة

| المسار | ما ثبت في Git / الاختبار | الحالة الحالية |
| --- | --- | --- |
| #964 — Fuzz #837 | أعيد فحص سجل Fuzz التاريخي، مع تصحيح هوية الخصوم/السطح: Berserk Gorilla كان في Deck Chumley لا على board. تشغيل #837 التاريخي بقي غير مكتمل عند 81 مبارزة؛ لا يُستكمل بأثر رجعي. | HISTORICAL / INCOMPLETE |
| #965–#967 — MUST_ATTACK / MUST_ATTACK_MONSTER | التمييز بين الأثرين موثق في HANDOFF §25، مع تحليل pinned Core وسكربتات Taunt وTerra Firma Gravity وEvil HERO Malicious Fiend وStaunch Defender وVolcanic Doomfire. أضيف اختبار OCGCore حقيقي لـVolcanic Doomfire في commit `f86828cd1cfe568a2d0d54a599281db3dc725596`; CI #846 نجح. | ONE REAL-CORE PATH PASS; MATRIX OPEN |
| #968 — Fuzz diagnostics | commits `a1629af9e367ceb44740c15205db17f62f92aa93` و`d88971101c180122eb2ebf3b86f9abdbc829cbcf` حسّنت actor/prompt/response/BattleCmd trace؛ CI #853 ثم #854 نجحا. | FIXED / CI #854 PASS |
| ANNOUNCE_CARD continuation (#949–#954, then real repair) | commits `d03839409ef74603cde3e40963298e9d1982bc5e` و`4e422cca0c59be4cb29d07d9e0388a21fb1afce4` أضافت opcode evaluator محلياً وفلترة CPU والاختيار البشري؛ D.D. Designator اختُبر مع Core الحقيقي؛ CI #848 و#851 نجحا بعد إصلاح fixture failures #849/#850. | CPU/HUMAN LEGALITY FIXED; FULL OPCODE PARITY OPEN |
| #955/#963 — SELECT_SUM | صفر المساهمة والحدود لم تُغلق؛ #963 أثبت أن Core يرتب المؤشرات/البطاقات داخلياً ويستخدم فحصاً تكرارياً حساساً للترتيب. لا تطبق إزالة `.filter(Boolean)` وحدها أو sum-set غير مرتب. | STATIC CONFIRMED; LIVE-WASM DIFFERENTIAL NOT_RUN |
| #956–#959 — data/import/security | تم تسجيل passcode/CDB/كتالوج الهوية، حد استيراد YDK، مدخل Nostr forged-signaling، وحدود ثقة leaderboard ذاتية التقرير في السجل التفصيلي. لا تخلط تحليل مسار الهجوم الساكن بإعادة إنتاج runtime أو إصلاح منشور. | MIXED: SOURCE-REVIEW / FIX-AND-TEST STATUS PER HANDOFF |
| #960–#962 — ANNOUNCE_RACE / ANNOUNCE_CARD | #960 يثبت رفض BigInt في validator الخاص بـLockstep، و#961 يثبت أن سكربتات pinned تستخدم ANNOUNCE_RACE، و#962 يثبت وجود سكربتات ANNOUNCE_CARD بفلاتر فعلية. الإصلاحات/اختبارات الإعلان اللاحقة موثقة في HANDOFF §27. | RACE FIXED IN BRANCH HISTORY; ANNOUNCE_CARD PARTIALLY CLOSED |
| #966/#1013 — no-target/replay boundary | Core source يضع شروط بناء BattleCmd وترتيب mandatory attacker بعد اختبار الهدف؛ غياب الهدف في لحظة البناء لا يثبت الحلقة الأصلية. تبقى حالات إزالة الهدف بعد الإعلان/replay والمجموعات المتعددة والـRetry بحاجة إلى مصفوفة حقيقية. | STATIC_ONLY FOR UNTESTED CASES |
| #29 — cancelledCpuAttacks UID lifecycle | Set تحفظ UID عبر MOVE؛ لا اختبار حقيقي leave-return يثبت أن Core يعيد فرصة الهجوم للبطاقة ذاتها. | STATIC_ONLY / CANDIDATE |
| CI #857/#858 | #857 نجح على `427e7f9a1d5ea31bc88c927df847afa53212864e`; #858 نجح على `bafb7bb296f5d24aa6cd61b2a874aef87b0e66a8`. #858 يثبت اكتمال بوابات الجودة بعد تحديث handoff، وليس إغلاق جميع بنود التدقيق. | FULL QUALITY GATES PASS |

## M.3 روابط الأدلة التفصيلية والـcommits

- التفاصيل الكاملة لمصفوفة MUST_ATTACK_MONSTER واختبار Volcanic Doomfire: `AUDIT/HANDOFF_LATEST.md` §§25–26.
- ANNOUNCE_CARD evaluator، CPU/Human filtering، D.D. Designator، وفشل/نجاح fixtures: `AUDIT/HANDOFF_LATEST.md` §27.
- Fuzz diagnostics وتاريخ #837 مقابل #853/#854: `AUDIT/HANDOFF_LATEST.md` §28.
- دورة حياة `cancelledCpuAttacks` وشرط الاختبار قبل أي إصلاح: `AUDIT/HANDOFF_LATEST.md` §29.
- أرقام CI #857 وفجوات التغطية: `AUDIT/HANDOFF_LATEST.md` §30.
- CI #858 وبيان الربط التراكمي: `AUDIT/HANDOFF_LATEST.md` §31.
- #1013 reconciliation commit: `82276ee8dd3d0f42fd28ed61db90b4ad5029639b`.
- Volcanic Doomfire real-Core test: `f86828cd1cfe568a2d0d54a599281db3dc725596`.
- ANNOUNCE_CARD CPU/Human fixes: `d03839409ef74603cde3e40963298e9d1982bc5e`, `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`.
- Fuzz diagnostic implementation/refinement: `a1629af9e367ceb44740c15205db17f62f92aa93`, `d88971101c180122eb2ebf3b86f9abdbc829cbcf`.

## M.4 ما يجب أن يبقى مفتوحاً ولا يجوز اعتباره منجزاً

1. استكمال الحالات الثماني لـMUST_ATTACK_MONSTER، خصوصاً target leaves after declaration/replay، handler leaves، effect groups، RETRY/stale UID، CANNOT_M2، وno-target boundary.
2. اختبار OCGCore حقيقي لـcancelled attacker leave/return في الدور نفسه؛ لا تمسح المجموعة عند كل MOVE.
3. SELECT_SUM: differential fixture من pinned WASM يختبر zero lower bound وmandatory cards وselect_max وCore pointer-sorted order، مع UI وCPU وLockstep.
4. ANNOUNCE_CARD: opcode coverage لكل الأنماط المستخدمة في CardScripts المضمّنة، بما فيها ISCODE وISSETCARD وalias/token flags والـfallback؛ لا تكتفِ باختبار D.D. Designator.
5. رسائل OCGCore الـ15 ذات review_required: trace من Core emission إلى update/projection/replay/Lockstep/UI؛ لا تُصنف كلها bugs قبل إثبات استعمالها.
6. استخراج فرق 651 observed codes في Fuzz مقابل 648 في manifest وتحديد الرموز الثلاثة المختلف عليها.
7. متابعة فجوات CDB وLua والعربية والصور والترخيص كما في HANDOFF §30.
8. فصل اختبارات localhost عن public TURN/NAT traversal وProduction relay/deployment وD1/DO وDiscord OAuth وNostr trust.
9. لا تبدأ APK/Offline/UI قبل إغلاق أولويات المحرك والبيانات كما اتفق سابقاً.

## M.5 قاعدة تراكمية إلزامية للجولات التالية

كل جولة جديدة يجب أن:
- تبدأ من آخر HEAD فعلي على فرع التدقيق، وتربطها بالـcommits والاختبارات السابقة.
- تعيد استخدام fixtures الحالية قبل إنشاء مكررات؛ توسع الاختبار الموجود إذا كان يغطي نفس السلوك.
- تسجل ما تغيّر في الحكم: CONFIRMED / REFUTED / PARTIALLY_CLOSED / STATIC_ONLY / NOT_RUN.
- تربط كل استنتاج بملف/دالة/commit أو سجل CI محدد.
- تحفظ إخفاقات fixture والاختبارات التاريخية، ولا تمحوها من التسلسل.
- لا تحوّل نتائج fuzz أو benchmark إلى إثبات شامل لقواعد اللعبة أو جودة AI.
- لا تغيّر الإنتاج إلا عند ثبوت خلل مباشر، مع اختبار regression حقيقي وحواجز تمنع كسر السلوك المجاور.

**الحالة:** هذا الملحق يعيد ربط السجل المرجعي حتى #963 بالعمل اللاحق الموثق في HANDOFF. لا يدعي إعادة بناء كل رقم حواري منفرد من #964 إلى #1013. الفرع `audit/engine-quality-roadmap-20261123` فقط؛ لا تغيير على `main` ولا دمج PR.



## M.6 متابعة #29 — تحليل دورة حياة UID بعد الإلغاء (HANDOFF §32)

أعيد فحص `src/ocgcore/duel.ts` على الفرع الحالي:
- الإلغاء عند Hint 549 لا يصبح دائماً إلا بعد قبول Core؛ RETRY يمحو القيمة المعلقة.
- الاستبعاد من قائمة BattleCmd يحدث فقط عندما يسمح Core بالخروج إلى M2 أو EP.
- `M.MOVE` ينقل نفس كائن Card ويحافظ على UID المسقط؛ لا يمسح `cancelledCpuAttacks`.
- `M.REMOVE_CARDS` يحذف UID من خريطة البطاقات، لكن لا يثبت وحده أن UID ذاته سيعود لاحقاً.
- لا يوجد حتى الآن إثبات حقيقي أن Core يعيد السماح بالهجوم بعد leave/return في الحالة التي يمكن أن تحتفظ بالـUID.

الحكم ما زال **STATIC_ONLY / CANDIDATE**. لا إصلاح إنتاجي. العقد الاختباري المطلوب، مع الضوابط الثلاثة، موجود بالتفصيل في `AUDIT/HANDOFF_LATEST.md` §32. لا تُجرِ cleanup على كل MOVE قبل نجاح اختبار pinned-WASM.

## M.7 متابعة #29 — إعادة استخدام اختبارات UID الموجودة لتجهيز regression الهجوم

أعيد فحص `tests/integration/ocgcore-runtime-gaps.test.ts` واكتُشف اختباران حقيقيان على pinned OCGCore/WASM يثبتان بالفعل بقاء UID للبطاقة نفسها عبر:

- MZONE → Hand → MZONE (الاختبار قرب السطر 5540).
- MZONE → face-down banished → MZONE (الاختبار قرب السطر 5708).

كلا الاختبارين يستخدم `createCore({ sync: true })` وسكربتات Lua اختبارية داخل نسخة الحزمة في الذاكرة، ويتحقق من رسائل Core وهوية الإسقاط. وهما دليل على استمرارية UID وإبطال علاقة الاستهداف القديمة، **وليستا** دليلاً على سلوك `cancelledCpuAttacks`؛ فلا يصل أي منهما إلى إلغاء CPU عند Hint 549 ولا يثبت أن Core يمنح البطاقة فرصة هجوم جديدة بعد عودتها.

قرار المتابعة: إعادة استخدام هذا الـharness ونمط Lua fixture، لا إنشاء اختبار MOVE مكرر. يلزم اختبار مركب يثبت قبول إلغاء CPU عند Hint 549، ثم خروج وعودة نفس UID في الدور ذاته، ثم يقرأ قائمة `SELECT_BATTLECMD` ورايتي `to_m2/to_ep` من Core ويقارنها بقرار CPU. يجب إضافة ضوابط للحركة العادية، والخروج دون عودة، والعودة دون إتاحة هجوم جديد. Core هو المرجع لتحديد قانونية الهجوم؛ لا تفترض أن كل عودة تعيد الهجوم.

**التصنيف:** UID continuity tests موجودة في المصدر **PASS (source assertions; not executed in this review)**؛ stale cancellation after leave/return **NOT_RUN / STATIC_ONLY CANDIDATE**؛ إصلاح الإنتاج **غير مبرر حالياً**؛ لم يضف هذا التحديث اختباراً أو تغييراً إنتاجياً. مراجعة الملفات تمت عبر GitHub source inspection فقط؛ لا يوجد تشغيل محلي لـ`npm run test:integration` في هذه الجولة. التفاصيل وخطوات الإغلاق في `AUDIT/HANDOFF_LATEST.md` §33.


## M.8 متابعة #29 — فحص قابلية تنفيذ اختبار CPU cancellation + leave/return

تؤكد المراجعة الإضافية في `AUDIT/HANDOFF_LATEST.md` §34 أن اختبارَي UID الموجودين يعيدان بطاقة عبر Hand أو face-down banish أثناء حل سلسلة، ولا يختبران CPU hint 549 أو `cancelledCpuAttacks` أو BattleCmd لاحقاً. أُعيدت قراءة مسار الإنتاج: pending cancellation لا تُثبت إلا بعد قبول Core، وتُلغى عند RETRY؛ التصفية لا تعمل إلا عند وجود `to_m2` أو `to_ep`. لا يوجد دليل كافٍ لتغيير هذا السلوك.

لم يُضف اختبار مركب في هذه الجولة لأن لا يوجد حالياً تسلسل مثبت قابل للتشغيل يجمع إلغاء CPU الحقيقي ثم حركة العودة ثم BattleCmd حقيقي؛ حقن الرسائل أو تغيير المجموعة يدوياً سيكون اختباراً مصطنعاً. لم تُشغّل اختبارات جديدة، ولم تتغير ملفات الإنتاج أو الاختبارات. التصنيف: **NOT_RUN / STATIC_ONLY CANDIDATE**، والعيب **NOT_PROVEN**. يلزم اختبار pinned-WASM يقرأ قائمة المهاجمين ورايتي الخروج من Core مباشرة قبل أي إصلاح. تفاصيل حدود الإثبات وخطوة المتابعة في HANDOFF §34.


## M.9 — MUST_ATTACK_MONSTER: إغلاق الاختبار الأساسي بعد مطابقة سجل CI

تصحيحاً لحالة المصفوفة في M.4 وHANDOFF §25: اختبار `CPU obeys Volcanic Doomfire MUST_ATTACK_MONSTER legal-target restriction` موجود في `tests/integration/ocgcore.test.ts`، وليس مجرد عمل مقترح. تمت مطابقة محتواه مع بصمة الملف عند CI #857، ثم فُحص سجل الـrunner وظهر نجاح الاختبار بالاسم صراحة. CI #857 run ID `48020852189` على HEAD `427e7f9a1d5ea31bc88c927df847afa53212864e` نفّذ OCGCore/duel integration job بنجاح.

الدليل يغطي Core target list المقيدة إلى Volcanic Doomfire، استجابة CPU القانونية، والهجوم النهائي دون rejected responses. لذلك Pure target restriction = **PASS / REAL OCGCore / CI #857**. لا يغطي Taunt M2/EP control، target movement، replay rollback، handler removal، multiple effect groups، restricted RETRY، أو no-target boundary؛ تبقى هذه **NOT_RUN** أو **STATIC_ONLY** كما في HANDOFF §35. لا تغييرات إنتاج أو اختبارات مطلوبة للحالة المغطاة، ولا يُعاد فتحها بلا دليل جديد.


## M.10 — متابعة Taunt وفصل MUST_ATTACK_MONSTER عن MUST_ATTACK (HANDOFF §36)

أعيد البحث في ملفات اختبارات OCGCore الحالية عن Taunt بالاسم ورقم البطاقة `90740329`. لم يُعثر على fixture مستقل له في `tests/integration/ocgcore.test.ts` أو `tests/integration/ocgcore-runtime-gaps.test.ts`. اختبار Volcanic Doomfire الناجح لا يغطيه؛ لأن Doomfire يطبق MUST_ATTACK العام مع MUST_ATTACK_MONSTER، بينما Taunt يطبق قيد MUST_ATTACK_MONSTER وحده. لذلك تبقى حالة Taunt، وخصوصاً إثبات بقاء مخارج M2/EP من رسائل Core الحية، **NOT_RUN**.

مراجعة `src/ocgcore/duel.ts` تؤكد أن المحول يفرّق بين توفر `to_m2/to_ep` وبين قيد الهدف عند بناء خيارات CPU؛ لكن ذلك **STATIC_ONLY** ولا يثبت payload الذي يصدره Core في Taunt. لم يُضف اختبار غير منفذ، ولم تتغير ملفات الإنتاج أو الاختبارات، ولم تُشغّل اختبارات أو CI جديدة. الفرع عند بداية هذه المتابعة كان `56cd631ccf6d1c3b33b5aca360a211f83abfc6ae`، ثم أضيف هذا التوثيق في commit `55378ae60d75288cea81aa8498b92318358b6793`. `main` بقي `dea523b07dc69c222358606f8c5887d98094d956` وPR #2 بقي Open / Draft / Not merged.

**الخطوة التالية:** اختبار Taunt منفصل على pinned OCGCore يلتقط قائمة SELECT_CARD ورايتي `to_m2/to_ep` واستجابة CPU المقبولة، ثم متابعة target leave/replay/handler/RETRY كلٌّ كحالة مستقلة. التفاصيل وحدود الأدلة في HANDOFF §36.


### M.10a — تحديث مرجع المصدر وCI بعد تدقيق Taunt

تمت مطابقة مقدمة HANDOFF مع تاريخ Git على الفرع: آخر commit مصدر/اختبار قبل سلسلة التوثيق هو `d88971101c180122eb2ebf3b86f9abdbc829cbcf`. آخر بوابة جودة كاملة موثقة هي CI #857 على `427e7f9a1d5ea31bc88c927df847afa53212864e`، مع CI #858 على docs head `bafb7bb296f5d24aa6cd61b2a874aef87b0e66a8`. لا يُنسب نجاح أي منهما إلى commits التوثيق الأحدث. تحديث HANDOFF الذي يضبط هذه المراجع أُرسل في commit `6d3f84e7add16735ca1e79b096e6bb7f499cb9ec`؛ ولم يظهر له push workflow run عند التحقق.


## M.11 — CI #866: اكتمال بوابات الجودة على HEAD الحالي (2026-12-08)

تمت إعادة التحقق من GitHub Actions بعد استمرار التشغيل الذي كان متوقفاً عند Playwright/Worker Relay. التشغيل رقم **#866**، run ID `48034449099`، اكتمل بالحالة **SUCCESS** على commit `353a7024ad3303891523a3da99a60af07147cb71`.

### البوابات التي نجحت

- Node.js 24 وإعداد الاعتماديات المقفلة.
- تحضير بيانات Project Ignis OCGCore المثبتة.
- Unit tests وProject self-check.
- OCGCore وduel integration tests.
- Seeded OCGCore prompt/response fuzz.
- CPU benchmark (Hard مقابل Normal).
- Production build.
- Playwright وChromium.
- Phaser Deck-top browser regression.
- Phaser card-image loader browser regression الحقيقي.
- Worker Relay وTrystero/WebRTC وPrivateRoom وLockstep integration.
- توليد Card/script/image/Arabic coverage manifest.
- توليد OCGCore message/prompt matrix.
- رفع artifact.

### Artifact

- الاسم: `card-coverage-manifest`
- ID: `16156666720`
- الحجم: `911,277 bytes`
- SHA-256: `73755a294e1e9195b985f6cc895a79814f07676473b07ecf2821ba58eacd8a1d`
- ينتهي في: `2026-12-22T10:01:03Z`
- رابط التشغيل: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48034449099

رفع artifact يثبت توليده ورفعه، ولا يثبت وحده صحة كل بطاقة أو صورة أو سلوك تأثير. نجاح بوابات CI لا يغلق تلقائياً حالات التدقيق المتبقية.

### تفسير نطاق النجاح

هذا هو أحدث full quality-gate SUCCESS، بعد حالات CANCELLED التاريخية #835/#836، وعلى docs-only HEAD `353a7024`. آخر تغيير مصدر/اختبار ما زال `d88971101c180122eb2ebf3b86f9abdbc829cbcf`؛ لم تتغير ملفات المصدر والاختبار في commits التوثيق اللاحقة.

تبقى البنود التالية مفتوحة كما هي، ولا تُغلق بسبب نجاح CI العام:
1. Taunt النقي الذي يستخدم MUST_ATTACK_MONSTER دون MUST_ATTACK، وبقية مصفوفة انتقال الهدف وإعادة الهجوم وhandler removal وRETRY.
2. اختبار leave/return حقيقي لـ`cancelledCpuAttacks` على pinned OCGCore WASM.
3. SELECT_SUM differential fixture يشمل الصفر والاختيار الإجباري وselect_max وترتيب Core، مع UI/CPU/Lockstep.
4. استكمال ANNOUNCE_CARD opcode parity لكل الأنماط المستخدمة في السكربتات المضمّنة.
5. تتبع رسائل OCGCore ذات review_required من Core إلى projection/replay/Lockstep/UI.
6. مطابقة الفرق بين أكواد Fuzz observed وmanifest.
7. مراجعة CDB/Lua/Arabic/image availability/licensing.
8. public NAT/TURN وProduction relay/D1/DO وDiscord OAuth وNostr trust؛ اختبارات localhost ليست بديلاً عنها.
9. Android/APK وoffline cold-start مؤجلان حتى إغلاق أولويات المحرك والبيانات.

### حالة Git بعد التوثيق

- CI #866 نجح على `353a7024ad3303891523a3da99a60af07147cb71`.
- أضيف هذا السجل إلى HANDOFF في commit `339335537ba109367375d7a5d674391cb97b46da`.
- لا تغيير على `main`، ولا merge لـPR #2، ولا نشر Production.


## M.12 — Deep review of CI #866 artifacts and Taunt coverage (HANDOFF §38)

تم تنزيل وفحص artifact `card-coverage-manifest` من CI #866 (ID `16156666720`، ZIP بحجم 911,277 بايت). يتضمن التقريرين JSON/Markdown لتغطية البطاقات ومصفوفة الرسائل، وFuzz report، وCPU benchmark، وتقارير spectator، ونتائج متصفح Phaser/الصور، وتكامل Worker Relay. هذا تحليل لنتائج CI القائمة، وليس تشغيل اختبارات جديدة.

### Fuzz evidence

- 100/100 مبارزة مكتملة، 0 غير مكتملة.
- 71,639 prompt/response/decision packet؛ 0 rejected، 0 unanswered، 0 fuzz guard surrender.
- 0 BattleCmd no-progress، وأقصى تكرار متطابق لـBattleCmd هو 1.
- 71,739 field snapshots وchain snapshot checks.
- 7,012 Core/projected chain links و7,040 projected chain-history links؛ 0 normalized chain snapshot mismatch (مع تسجيل 28 raw-count differences).
- 7,247 UID move identity checks؛ 0 mismatch.
- 2,948,806 projected cards checked؛ 0 field-state mismatch.
- 651 unique raw observed card codes.

### تفسير الفرق بين Fuzz وManifest

- سجل Manifest عدد 648 سجل بطاقة مع `ocgcore_fuzz_observed=true`.
- هذه السجلات تمثل 645 passcodes فريدة بسبب ثلاثة passcodes لها سجلان في الكتالوج.
- سجل Fuzz عدد 651 raw codes فريدة؛ ستة منها لا تطابق passcode في manifest: `29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`.
- جميع سجلات manifest الـ648 المصنفة observed موجودة passcodes الخاصة بها في raw Fuzz set. لذلك لا يثبت الفرق فقدان ست بطاقات كتالوج مرصودة؛ بل يكشف اختلاف scope/identity بين أكواد Core الخام وسجلات manifest.
- الأكواد الستة **UNCLASSIFIED / NOT_PROVEN_DEFECT**. يجب تتبعها إلى token/internal identity أو CDB قبل تعديل manifest أو بيانات البطاقات.

### Chain terminal boundary

بدأت 2,277 chain sessions، وانتهت 2,270 بـCHAIN_END قبل نهاية المبارزة. سبع جلسات لم يصلها CHAIN_END قبل نهاية المبارزة، وجميع الحالات السبع بعد terminal WIN، ولا توجد حالة بعد إنهاء غير نهائي. تصنيفها الحالي **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**؛ لا تضاف رسائل CHAIN_END اصطناعياً ولا يتغير projection من دون فشل قابل لإعادة الإنتاج.

### CPU benchmark

100/100 duels completed، 0 failed، 0 draws، 0 rejected responses، و50/50 mirrored pairs valid. Hard حقق 79 فوزاً مقابل 21 لـNormal. التقرير يحدد أن السياسة one-ply heuristic و`tree_search=false`؛ النتيجة تثبت التمييز بين إعدادَي الصعوبة ضمن هذا benchmark فقط، ولا تثبت optimal play.

### Taunt source inventory

أعيد فحص ملفات:
`tests/integration/ocgcore.test.ts`,
`tests/integration/ocgcore-runtime-gaps.test.ts`,
`tests/integration/cpu.test.ts`,
`tests/engine/cpuPolicy.test.ts`,
`tests/engine/duelRevision.test.ts`,
`tests/engine/ocgcoreRuntimeIdentity.test.ts`.

لم يظهر اسم Taunt أو passcode `90740329` في هذه الملفات. اختبار Doomfire الحقيقي موجود لكنه لا يغطي Taunt النقي لأن Doomfire يجمع MUST_ATTACK وMUST_ATTACK_MONSTER، بينما Taunt يختبر MUST_ATTACK_MONSTER وحده. هذا inventory محدد لهذه الملفات، لا ادعاء بمسح كل ملف في المستودع.

### التصنيف والخطوة التالية

- لا تعديل إنتاجي بناءً على فرق manifest أو chain terminal boundary.
- Taunt-only pinned OCGCore fixture هو الاختبار التالي: Core SELECT_BATTLECMD flags، SELECT_CARD legal targets، accepted response، attack event، rejects، مع controls منفصلة لمخارج M2/EP.
- بعده target leaves before next BattleCmd، replay rollback بعد إعلان الهجوم، handler/attacker removal، multiple attackers/effect groups، restricted-target RETRY.
- استكمال `cancelledCpuAttacks` leave/return عبر Core sequence حقيقي؛ لا يوجد مبرر لتنظيف المجموعة عند MOVE/REMOVE_CARDS حالياً.
- تصنيف الأكواد الستة عبر Core messages وCDB/token identity قبل أي تغيير.

تم توثيق تفاصيل الأدلة في HANDOFF §38 في commit `2e0756c22f4643be946bca54034e3e51ffc3313e`. هذا تحديث توثيقي فقط؛ لا تغييرات source/test، ولا تغيير على main، ولا دمج PR #2.


## M.13 — CI #868 full quality-gate SUCCESS (HANDOFF §39)

اكتمل CI #868 (run ID `48035547834`) بنجاح على HEAD `1883118f1a8542c1e62dabc39672c631556519a3`. جميع الخطوات نجحت: Node 24، الاعتماديات المقفلة، pinned OCGCore preparation، Unit، self-check، OCGCore/duel integration، Fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top، card-image loader، Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep، توليد card coverage وmessage matrix، ورفع artifact.

### Artifact

- `card-coverage-manifest`
- ID: `16155593204`
- Size: `911,350 bytes`
- SHA-256: `fbbab0c744179a88b867d5b93743a5508596900eb21d97799de64d98e175f635`
- Created: `2026-12-08T10:08:05Z`
- Expires: `2026-12-22T10:08:04Z`
- Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48035547834

### فحص artifact بعد التنزيل

- Worker Relay integration: **39/39 PASS**. يغطي local Wrangler/workerd وDurable Object وNostr ephemeral events وTrystero WebRTC وPrivateRoom handshakes وLockstep وreal OCGCore WASM peer parity وdeparture/fresh-room/fail-closed paths. هذا لا يثبت public production NAT/TURN أو مزودي الخدمة الخارجيين.
- Phaser Deck-top browser: **12/12 PASS**. الاختبار يستخدم تطبيق Vite/Phaser الحقيقي وDuelScene مع projected markers؛ لا يستبدل live Core trace لكل انتقال Deck-top.
- Phaser card-image loader: **9/9 PASS**. يشمل CORS success/rejection و404 وtimeout وreassignment race وتدمير GameObject أثناء التحميل. الصور المستخدمة PNG fixtures حتمية؛ لذلك لا يثبت توافر مزود الصور الخارجي أو صحة artwork الإنتاجي أو حقوقه.
- Fuzz/manifest/CPU/message-matrix metrics في artifact #868 تطابق أرقام artifact #866، مع اختلاف طفيف متوقع في أزمنة benchmark.

### نطاق النجاح

CI #868 هو أحدث full quality-gate SUCCESS، على commit `1883118`. commits التوثيق اللاحقة `2e0756c22f4643be946bca54034e3e51ffc3313e` و`722003ff4abe75272a2992dad464a6d8d3c57b76` و`750fd7c3c5fa7de46653c37609748ddca7063811` لا تغيّر source/test؛ أُنشئت برسائل `[skip ci]`، فلا ندعي أن workflow نفذ على هذه commits. إلغاء #867 سببه استبداله بتشغيل #868 على نفس الفرع، وليس فشل اختبار.

تبقى حالات Taunt-only، انتقال الهدف/replay/handler/RETRY، leave/return لـ`cancelledCpuAttacks`، SELECT_SUM differential، ANNOUNCE_CARD opcode parity، وتصنيف الأكواد الستة غير المطابقة بين raw Fuzz وmanifest مفتوحة كما في HANDOFF §§38–39. نجاح CI العام لا يغلق هذه الحالات.

تم تحديث HANDOFF §39 في commit `750fd7c3c5fa7de46653c37609748ddca7063811`. لا تغييرات مصدر/اختبار، ولا تعديل على main أو دمج PR #2 أو نشر Production.


## M.14 — Final branch/PR/main reconciliation after CI #868

تم التحقق بعد توثيق artifact #868:
- فرع التدقيق قبل هذا التحديث: `4ddbe47c48d3a5673c4eed495ca77e9ab4c2b327`.
- HANDOFF reconciliation commit: `568cc1aa39f0f910ad6724ec994f5a13443db629`.
- `main` بقي `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 بقي Open / Draft / Not merged.
- CI #868 بقي SUCCESS على `1883118f1a8542c1e62dabc39672c631556519a3`; commits التوثيق بعده لا تغيّر source/test.
- آخر تغيير مصدر/اختبار ما زال `d88971101c180122eb2ebf3b86f9abdbc829cbcf`.
- لا تعديل على main أو merge أو نشر Production.

هذه مطابقة حالة Git فقط؛ لا تضيف اختباراً أو تغلق حالات المحرك المفتوحة.


## M.15 — cancelledCpuAttacks lifecycle follow-up and Taunt fixture readiness (HANDOFF §41)

أعيدت قراءة lifecycle الفعلي في `src/ocgcore/duel.ts` على فرع التدقيق. النتائج التالية **STATIC_ONLY** وليست إثبات runtime:

- `cancelledCpuAttacks` مجموعة UID؛ تُمسح عند `M.NEW_TURN` فقط.
- مرشح الهجوم يُحذف من CPU SELECT_BATTLECMD فقط إذا كان Core قد أتاح مخرج M2 أو EP، وكان UID ضمن المجموعة. هذا يحافظ على الهجوم الإجباري عندما لا يسمح Core بالخروج.
- عند SELECT_CARD hint 549، تُجهز هوية المهاجم كإلغاء محتمل فقط إذا كان أفضل هدف غير إيجابي، وCore يسمح بالإلغاء، و`cpuAttackCanCancel` صحيح.
- لا تُضاف الهوية إلى المجموعة إلا بعد قبول Core للرد النهائي. retry أو استبدال network.exchange لرد الإلغاء يزيل الحالة المؤقتة. اختيار المهاجم المقبول يزيل UID من المجموعة.
- مسار `M.MOVE` يعيد استخدام كائن البطاقة المسجل، ما يعني أن UID قد يستمر عبر النقل. مسار `M.REMOVE_CARDS` يزيل هوية البطاقة من lookup ولا يظهر أنه يمسح المجموعة. لكن ذلك لا يثبت عيباً: لم يثبت أن Core يعيد عرض البطاقة في هجوم لاحق.

**القرار:** لا تعديل إنتاجي. لا نمسح المجموعة على MOVE لأن ذلك قد يسمح بهجوم ثانٍ غير قانوني، ولا نحذف UID على REMOVE_CARDS دون مسار رجوع مؤكد. يلزم اختبار pinned OCGCore WASM حقيقي: cancel عند hint 549، ثم leave/return بنفس الهوية في الدور ذاته، والتقاط قائمة SELECT_BATTLECMD الخام ومقارنتها بما يحجبه adapter، مع controls لـcancel-only وleave-only وnew-turn. إذا لم يعرض Core البطاقة مجدداً تُرفض فرضية stale UID؛ وإذا عرضها وحجبها adapter وحده يصبح لدينا دليل خلل.

### Taunt / MUST_ATTACK_MONSTER

أعيد فحص ملفات الاختبار الستة المحددة في HANDOFF §38/§41؛ لا يوجد Taunt أو passcode `90740329` ضمنها. اختبار Doomfire لا يعادل Taunt لأنه يجمع MUST_ATTACK وMUST_ATTACK_MONSTER. Taunt-only pinned-Core fixture ما زال **NOT_RUN**، ويجب أن يسجل raw SELECT_BATTLECMD flags، وقائمة الأهداف المقيدة، والرد المقبول، attack event، rejects، وضوابط M2 وEP منفصلة.

### Evidence status

- Static source lifecycle inspection: **PASS (STATIC_ONLY)**.
- Runtime reproduction against pinned OCGCore WASM: **NOT_RUN**.
- Source/test files changed: **NO**.
- Latest full quality-gate: CI #868 SUCCESS على `1883118f1a8542c1e62dabc39672c631556519a3`; لا يوجد run أحدث في قائمة الفرع وقت الفحص. Docs-only commits لا تغيّر source/test ولا تعني إعادة الاختبار.
- Branch HEAD قبل تحديث HANDOFF: `51809179b5a194bbfdc322cc2f7112dc352ee53e`؛ HANDOFF update commit: `d671aa80470c16117e3dd8397ee7d2398ca2bbe1`.
- `main` بقي `dea523b07dc69c222358606f8c5887d98094d956`، وPR #2 ما زال Open / Draft / Not merged وقت التحقق السابق؛ يعاد التحقق بعد تحديث هذا السجل.

### Next

1. Taunt-only integration fixture على pinned OCGCore WASM، بلا mocked message sequence.
2. Target-leaves / replay rollback / handler and attacker removal / multiple effect groups / restricted-target RETRY.
3. cancelledCpuAttacks same-turn leave/return differential fixture.
4. SELECT_SUM zero/mandatory/select_max/order differential، ثم ANNOUNCE_CARD opcode parity، ثم تصنيف raw Fuzz codes الستة.

هذا تحديث توثيقي فقط، ولا يغلق حالات runtime المفتوحة.


## M.16 — Taunt script confirmed at pinned revision; live OCGCore test and CI #871 SUCCESS (HANDOFF §42)

تم تتبع سكريبت Taunt الأصلي في الإصدار الذي يثبته المشروع فعلياً: ProjectIgnis/CardScripts commit `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`، الملف `official/c90740329.lua`، blob `45c066719078e2a2f68ff346aeb320d43ac55f37`. يؤكد السكريبت شرط التفعيل أثناء دور الخصم في Main Phase 1، واختيار وحش مكشوف لدى مفعّل الفخ، ثم تسجيل `EFFECT_MUST_ATTACK_MONSTER` على وحوش الخصم عبر `SetTargetRange(0,LOCATION_MZONE)`. تقارن دالة القيمة `GetRealFieldID()` للمهاجم مع هوية الهدف، وينتهي التأثير عند `PHASE_END`.

أضيف اختبار integration في `tests/integration/ocgcore.test.ts` بعنوان:

`Taunt enforces its original MUST_ATTACK_MONSTER target restriction in pinned OCGCore`

السيناريو النهائي يفعّل Taunt من prompt السلسلة الحقيقي في Main Phase 1 للـCPU، ويختار Marshmallon كهدف، مع Blue-Eyes White Dragon كهدف بديل. يضع لدى CPU Battle Ox وDark Elf؛ كلاهما أقوى من Marshmallon، وMarshmallon لا يُدمّر بالمعركة وفق سكريبت البطاقة الأصلي. يلتقط الاختبار raw SELECT_BATTLECMD attacker lists وhint-549 SELECT_CARD targets/responses وأحداث الهجوم ورفض Core، ويتحقق من أن الهدف الوحيد المعروض هو Marshmallon وأن المهاجمين كليهما يهاجمانه دون RETRY، مع بقاء الهدف في الملعب.

تم اختيار Marshmallon بدلاً من Blue-Eyes بعد مراجعة `battleScore`: لو كان الهدف أقوى من المهاجم، فقد يلغي CPU هجوماً خاسراً عندما يسمح Core بمخرج من Battle Phase، وهو ما يخلط سياسة CPU مع اختبار قيد Core. Marshmallon يمنع التدمير بالمعركة ويجعل هجمات Battle Ox وDark Elf إيجابية وفق سياسة CPU. وتم التحقق من سكريبت Marshmallon الأصلي في نفس pinned revision: `official/c31305911.lua`، blob `89330a3537a3884ed4ae60662a1560d1ccdfd7e0`؛ يسجل `EFFECT_INDESTRUCTABLE_BATTLE`، بينما تأثير 1000 damage منفصل ومشروط بأن تكون البطاقة face-down، والاختبار يستخدمها face-up.

### CI #871 — full quality-gate SUCCESS

- Run ID: `48040439764`, run number **#871**.
- Tested source/test HEAD: `8009f75097ae02448a86ba94b0e84a1ded58099a`.
- Conclusion: **SUCCESS**. All configured workflow steps passed: Node 24, npm ci, pinned OCGCore data preparation, unit tests, project self-check, OCGCore/duel integration (including the new Taunt test), seeded 100-duel Fuzz, CPU benchmark, production build, Playwright/Chromium setup, Phaser Deck-top browser test, Phaser card-image loader test, Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, card coverage manifest, message matrix, artifact upload and cleanup.
- The new Taunt test passed as part of the real pinned OCGCore integration suite; no mocked message sequence was used.

### Artifact #871

- `card-coverage-manifest` ID `16159700025`, size `911,333 bytes`.
- SHA-256: `a3493159f858c3a89a37e98ba01341d848c7921c955869afae6d62cf4f727b2c`.
- Created `2026-12-08T10:36:14Z`; expires `2026-12-22T10:36:13Z`.
- Downloaded and inspected.

### Fuzz / benchmark / browser / relay evidence

- Fuzz: 100/100 duels completed, 0 incomplete, 0 rejected, 0 unanswered, 0 fuzz-guard surrender, 0 BattleCmd no-progress; maximum identical BattleCmd prompts 1. There were 71,639 prompts/responses/decision packets, 71,739 field/chain snapshot checks, 0 normalized chain snapshot mismatches, 7,247 UID move identity checks with 0 mismatches, 2,948,806 projected cards checked with 0 field-state mismatches, and 651 unique raw observed card codes.
- Seven chain sessions lacked CHAIN_END before duel finish; all seven were after terminal WIN, none after another termination. Keep **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**; no synthetic CHAIN_END.
- CPU benchmark: 100/100 completed, 0 failures, 0 draws, 0 rejected, 50/50 mirrored pairs valid; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses. This is a one-ply heuristic comparison (zero vs +/-120 judgement noise), not proof of deeper search or optimal play.
- Deck-top browser: **12/12 PASS**.
- Card-image loader browser: **9/9 PASS**. It uses deterministic PNG fixtures and does not establish external image-provider availability, real artwork correctness or licensing.
- Worker Relay: **39/39 PASS**, including local Worker/workerd, Durable Object fan-out, Nostr ephemeral events, real Trystero WebRTC peer discovery/data channels, PrivateRoom handshake, Lockstep, real OCGCore WASM peer parity (525 ordered decision packets per peer), departure and fail-closed behavior. This is local integration evidence, not public production NAT/TURN/provider proof.

### Coverage and message matrix

- Card manifest: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime cards + 37 tokens; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB passcode matches; 16 name-only CDB candidates; 9 CDB missing/unavailable.
- Direct Lua scripts: 2,537; normal monsters requiring no script: 610; tokens requiring no script: 36; 16 unverified name-only Lua candidates; 9 CDB-missing records without exact script.
- Images: 775 source image references, 0 runtime art refs, 3 local filename matches, external resolver configured for 3,201. Resolver configuration is not successful retrieval.
- Arabic: 3,190 passcoded records with Arabic name/text; 11 passcodes missing Arabic; 7 Arabic records without passcodes.
- 1,115 cards smoke-exercised; 648 manifest records marked OCGCore-fuzz-observed (645 unique passcodes). Fuzz reports 651 unique raw codes; six unmatched raw codes remain unclassified and must be traced to Core/token/CDB identity before changing manifest logic.
- Message matrix: 94 message types, 21 prompt cases, 57 duel-update cases, 13 answer branches, 2 session-result-handled, 2 other runtime references, 67 with test references, 15 still review_required: AI_NAME, CHAINED, CREATE_RELATION, CUSTOM_MSG, DAMAGE_STEP_START, HAND_RES, MATCH_KILL, PLAYER_HINT, REFRESH_DECK, RELEASE_RELATION, REQUEST_DECK, SHOW_HINT, START, TAG_SWAP, WAITING.
- Matrix is static source-reference inventory, not proof that every message payload variant is correctly projected at runtime.

### Evidence / Git safety

- Pinned Taunt script source: **PASS**.
- Pinned Marshmallon survival-control script: **PASS**.
- Taunt integration test source committed: **PASS**.
- CI #871 full workflow: **PASS** on test commit `8009f75097ae02448a86ba94b0e84a1ded58099a`.
- Subsequent docs-only commits use [skip ci]; they do not alter source/test and were not tested by #871.
- Latest verified branch HEAD before this M.16 update: `bc1825b68d3205e5b1504ed4270a90c8a2b8633a`.
- `main`: `dea523b07dc69c222358606f8c5887d98094d956`, unchanged.
- PR #2 remains Open / Draft / Not merged.
- No production code change, no merge, and no Production deployment in this Taunt step.

### Next audit queue

1. Add separate M2/EP exit controls and verify actual Core flags for Taunt; do not assume generic MUST_ATTACK semantics.
2. Test target departure before the next BattleCmd, target departure after attack declaration/replay rollback, effect-handler removal, attacker removal, multiple effect groups and restricted-target RETRY.
3. Build `cancelledCpuAttacks` same-turn leave/return fixture and compare raw Core attack offers with adapter filtering.
4. Expand SELECT_SUM beyond Puppet Magic's ordinary exact-Level case: pinned ritual scripts using `Card.GetRitualLevel`, dual packed values, `selects_must`, `select_max`, zero-value boundaries and Core ordering.
5. Continue ANNOUNCE_CARD opcode parity and classify the six raw Fuzz codes not represented as manifest passcodes.

**Decision:** Taunt-only runtime coverage is **PASS in CI #871 integration** and full CI #871 is **SUCCESS**. Broader MUST_ATTACK_MONSTER transition coverage remains open.



### M.16 addendum — pinned Core phase-exit semantics and Taunt flag assertions

تأكدنا من مصدر Core المطابق لإصدار الاعتمادية المثبتة، لا من فرع upstream الحالي فقط:
- `package-lock.json`: `ocgcore-wasm@0.1.6`.
- Wrapper release commit: `n1xx1/ocgcore-wasm@a4f6cf65a20298f55e3df2028da7ff2f09af6d96`.
- Git submodule pin: `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- Exact `processor.cpp` blob: `ab8a51dd1eaf396c649b2c4c94cef555b34f33c9`.

في حساب مخارج BattleCmd (نحو الأسطر 1864–1869)، Core يضبط `to_m2` و`to_ep` على true افتراضياً، ثم يحجبها عند وجود مهاجم متأثر بـ`EFFECT_MUST_ATTACK` العام؛ كما يمكن حجب M2 منفرداً بـ`EFFECT_CANNOT_M2`. تأثير `EFFECT_MUST_ATTACK_MONSTER` لا يدخل في قائمة حجب مخارج المرحلة. لذلك Doomfire (الذي يجمع التأثيرين) يختبر false/false، بينما Taunt وحده يجب أن يسجل true/true مع إبقاء قيد هدف الهجوم.

أضيف assertion صريح في اختبار Taunt لـ`to_m2=true` و`to_ep=true` حتى لا نخلط بين MUST_ATTACK العام وقيد MUST_ATTACK_MONSTER. Test commit `d68ecea9ea3a428e2f31243d8e1ecbd65cc96bbf`; CI #872 (run ID `48041966853`) اجتاز Unit tests وproject self-check وOCGCore/duel integration، ولذلك phase-exit assertions الجديدة **PASS في pinned-Core runtime**. عند آخر تحقق كان seeded OCGCore Fuzz قيد التنفيذ، وبقية workflow gates pending. لا تعديل إنتاجي.


## M.17 — Taunt M2/EP flag assertions and CI #872 full success (HANDOFF §43)

أضيف assertionان إلى اختبار Taunt الحقيقي: `to_m2=true` و`to_ep=true` عند وجود `EFFECT_MUST_ATTACK_MONSTER` وحده. مصدر Core المطابق للإصدار المثبت موثق في M.16: `ocgcore-wasm@0.1.6` → wrapper commit `a4f6cf65a20298f55e3df2028da7ff2f09af6d96` → Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`، `processor.cpp` blob `ab8a51dd1eaf396c649b2c4c94cef555b34f33c9`. يوضح Core أن generic `EFFECT_MUST_ATTACK` هو ما يحجب مخارج M2/EP، بينما `EFFECT_CANNOT_M2` يحجب M2 فقط. Taunt-only لا يحجبها. Doomfire القائم يجمع MUST_ATTACK ويثبت false/false؛ Taunt-only الآن يثبت true/true. لا نخلط القيدين.

### CI #872

- Run ID `48041966853`, number **#872**, full workflow **SUCCESS** على source/test HEAD `d68ecea9ea3a428e2f31243d8e1ecbd65cc96bbf`.
- Unit: **867/867 PASS**.
- OCGCore/duel integration: **157/157 PASS**، واختبار Taunt الجديد PASS (108.878 ms) بما فيه assertions الجديدة لمخارج M2/EP.
- Fuzz 100/100، 0 rejected/unanswered، 0 normalized chain mismatch، 0 field-state mismatch؛ 7,247 UID move checks / 0 mismatch؛ 2,948,806 projected cards / 0 mismatch؛ 651 raw observed codes.
- CPU benchmark 100/100 complete، Hard 79 wins / Normal 21، 50/50 mirrored pairs؛ one-ply heuristic only.
- Browser: Deck-top 12/12، image loader 9/9؛ Worker Relay 39/39.
- Artifact ID `16158149493`, size `911,284 bytes`, SHA-256 `25db55bc0b42336e86869f666f58c632e7def1929e799fe337addb88918b8254`, created `2026-12-08T10:43:23Z`, expires `2026-12-22T10:43:23Z`; downloaded and inspected.
- Card manifest/message matrix remain same as #871: 3,208 unique IDs, 3,201 passcoded, 3,155 runtime cards + 37 tokens, 3,343 CDB rows, 2,683 scripts, 3,183 exact CDB matches, 9 CDB missing/unavailable, 0 runtime art refs, 3 local image matches, 3,190 Arabic-complete passcodes / 11 missing, 1,115 smoke-exercised, 648 manifest observed records / 645 unique passcodes versus 651 raw Fuzz codes (six unmatched remain unclassified). Matrix 94 types / 15 review_required.

### Next

1. Real pinned-Core Ritual Raven + Contract with the Abyss fixture to validate packed dual-value `Card.GetRitualLevel` through SELECT_SUM and the accepted response for a Level 8 Dark Ritual Monster.
2. Then SELECT_SUM `SelectWithSumGreater`/`select_max`, `selects_must`, zero-value and ordering cases.
3. Continue target-leave/replay/handler-removal and `cancelledCpuAttacks` same-turn leave/return fixtures.

Taunt-only target restriction and Taunt-only M2/EP flags are **PASS in pinned-Core integration**; CI #872 is **SUCCESS**. No production code changed in this step.


## M.18 — Ritual Raven packed dual-value SELECT_SUM fixture (HANDOFF §44)

تم التحقق من السكريبتات الأصلية عند ProjectIgnis/CardScripts revision المثبت `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`:
- Ritual Raven `34334692`: `official/c34334692.lua`, blob `b09b06f361406e2bf57e9e915a8065a078757549`, يستعمل `Ritual.AddWholeLevelTribute` لطقوس DARK.
- Contract with the Abyss `69035382`: `official/c69035382.lua`, blob `2f0e775c0c7bfa764cf2a14b4377cd7478c7c97a`, يستعمل `Ritual.AddProcEqual` لطقوس DARK.
- `proc_ritual.lua` blob `9c730744f50a8d279e76ff692f58e95c50b1cde7` يعبئ القيمتين في `(lv<<16)|clv` ويستدعي `SelectWithSumEqual(..., Card.GetRitualLevel, ...)`.

لـDark Master - Zorc passcode `97642679` (DARK Level 8)، يعيد Ritual Raven Level 1 القيمة المعبأة `65544 = (1<<16)|8`؛ أي أن دالة amounts في adapter يجب أن تتعرف على `[8,1]`. Battle Ox passcode `5053103` Level 4 هو control.

أضيف اختبار real-Core إلى `tests/integration/ocgcore-runtime-gaps.test.ts` بعنوان `Ritual Raven exercises packed dual-value Ritual Level through Contract with the Abyss and live SELECT_SUM`. يفعّل Contract من SELECT_IDLECMD، يختار Zorc، يلتقط SELECT_SUM الحقيقي، ويتحقق من amount=8 وmin=1 وselects_must فارغة، وpacked amount=65544 لـRitual Raven و4 لـBattle Ox. يثبت أن Raven وحده valid، وأن Battle Ox وحده وRaven+Battle Ox غير صالحين، ثم يرسل الاستجابة، يتحقق من عدم RETRY وCHAIN_END، Summon Zorc وإرسال Raven للمقبرة مع بقاء Battle Ox. الاختبار يستعمل pinned OCGCore وLua وCDB، لا mock للرسائل.

### Evidence / status

- Original pinned Ritual scripts/helper: **PASS (SOURCE EVIDENCE)**.
- Test committed: `6ccd4cd49235dd1fb2ccad0fdd376b545408faf4`.
- Local runtime: **NOT_RUN**.
- CI #873 run ID `48042869873` على test commit `6ccd4cd49235dd1fb2ccad0fdd376b545408faf4`: **FULL WORKFLOW SUCCESS**. Unit tests **867/867 PASS**؛ OCGCore/duel integration **158/158 PASS**، Ritual Raven test PASS (61.499 ms)، Taunt test PASS (128.173 ms)؛ self-check وFuzz وCPU benchmark وbuild وbrowser وWorker Relay وmanifest/message matrix وartifact upload كلها PASS.
- Fuzz: 100/100 complete، 0 rejected/unanswered/incomplete/no-progress، 71,639 prompts/responses، 7,247 UID move checks / 0 mismatch، 2,948,806 projected cards / 0 mismatch، 651 raw codes. سبع chain sessions بلا CHAIN_END قبل نهاية المبارزة وكلها بعد terminal WIN؛ تبقى OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT.
- CPU benchmark: 100/100 complete، 0 failed/draw/rejected، 50/50 mirrored pairs، Hard 79 wins / Normal 21 wins؛ one-ply heuristic only.
- Browser: Deck-top 12/12، image loader 9/9؛ Worker Relay 39/39.
- Artifact ID `16160460758`, size `911,326 bytes`, SHA-256 `374617919bf277b08445539b060e86a95e5315bc5f86312fa5b45c41e13b3bf6`, created `2026-12-08T10:50:34Z`, expires `2026-12-22T10:50:33Z`; downloaded and inspected.
- Coverage remains unchanged: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime cards + 37 tokens; 3,343 CDB rows; 2,683 scripts; 3,183 exact CDB matches; 9 missing/unavailable; 0 runtime art refs; 3 local image matches; 3,190 Arabic-complete / 11 missing; 1,115 smoke-exercised; 648 observed manifest records / 645 unique passcodes vs 651 raw Fuzz codes; six unmatched remain unclassified. Message matrix 94 types / 15 review_required.
- Later docs-only skip-ci commits do not alter source/test and were not re-tested by #873.
- لا تعديل production source؛ التغيير في integration test فقط.

الخطوة التالية pinned-Core Black Luster Ritual / Black Luster Soldier fixture لمسار SelectWithSumGreater/select_max، ثم selects_must وzero/order boundaries. لا تغيير في production SELECT_SUM قبل إثبات mismatch من Core حقيقي.


## M.19 — Black Luster Ritual SelectWithSumGreater / select_max fixture (HANDOFF §45)

تمت مراجعة فرع Core المثبت نفسه:
- `ocgcore-wasm@0.1.6` wrapper commit `a4f6cf65a20298f55e3df2028da7ff2f09af6d96` pins Core `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- `libgroup.cpp` blob `1053240765dd27d63f8e358210b063e07e3b5b59`: SelectWithSumGreater creates SelectSum with min=0,max=0.
- `playerop.cpp` blob `c1596eb7d22d2e83ab18477f87fac786e838178b`: max=0 emits select_max flag and accepts only when maximum possible sum >= amount and minimum possible sum minus its smallest contribution < amount.
- `src/ocgcore/choices.ts` select_max validator implements the same predicate. This is static parity, not yet runtime proof.

أضيف اختبار حقيقي في `tests/integration/ocgcore-runtime-gaps.test.ts` بعنوان `Black Luster Ritual exercises the pinned Core select_max branch through live SELECT_SUM`. يستخدم Black Luster Ritual passcode 55761792، Black Luster Soldier 5405694، مادتين Battle Ox Level4 وGiant Soldier of Stone Level3. يتحقق من SELECT_SUM amount=8, min=0, max=0, select_max=true، ويثبت أن 4+4 صالح، 4+4+3 غير صالح لأنه ليس minimal sufficient group، وأن 4 وحده و4+3 غير كافيين. ثم يرسل 4+4 ويتحقق من عدم RETRY، استدعاء Black Luster Soldier، انتقال Battle Ox الاثنين للمقبرة وبقاء Giant Soldier.

- Test commit: `3fd07724c0473fe1cdc8aae908e1ef7c6c3399d0`.
- CI #874 run ID `48044063457` بدأ على هذا commit؛ fixture runtime **PENDING CI** عند كتابة هذا السجل.
- لا تعديل production source؛ التغيير اختبار integration فقط.

بعدها: selects_must، zero-value boundaries وcard-order permutations. لا تعديل إنتاجي دون mismatch مثبت بين Core والـadapter.


### M.19 addendum — CI #874 failure was a wire-type assertion mismatch

CI #874 run ID `48044063457` passed Unit and self-check, then failed in OCGCore integration at the assertion `prompt.select_max === true`. Actual Core decoder value was numeric `1`, not boolean `true` (line 7321). This was a test assertion type mismatch, not a production-code finding. Corrected the assertion to exact numeric `1` in commit `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d`. CI #875 run ID `48044400342` is running on the corrected test. Until its integration step passes, select_max runtime fixture remains pending. CI #874 remains recorded as **FAIL (test assertion)**; no attempt to hide or reclassify the failure.


### M.19 addendum — select_max real-Core fixture PASS after wire-type correction

CI #875 run ID `48044400342` على test commit `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d` اجتاز Unit tests وself-check وOCGCore/duel integration. اختبار Black Luster Ritual select_max اجتاز Core الحقيقي: قيمة الرسالة الرقمية `select_max=1`؛ مادتان Level 4 valid؛ إضافة Level 3 ثالثة invalid عند حد المجموعة الدنيا الكافية؛ الاستجابة قُبلت دون RETRY وتمت عملية Ritual. عند آخر تحقق كان Fuzz قيد التنفيذ، لذلك الاختبار **PASS** لكن full CI #875 لم يكتمل بعد.

فشل #874 كان حصراً لأن الاختبار توقع Boolean true بينما wire value الفعلية رقمية 1؛ صُحح ذلك في test-only commit، ولا يوجد تعديل production.


## M.20 — SelectWithSumGreater runtime PASS and CI #875 full success (HANDOFF §46)

- CI #875 run ID `48044400342`, source/test HEAD `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d`: **FULL WORKFLOW SUCCESS**.
- Unit tests **867/867 PASS**; OCGCore/duel integration **159/159 PASS**.
- Ritual Raven dual-value SELECT_SUM **PASS (75.494 ms)**; Black Luster Ritual select_max **PASS (57.250 ms)**; Taunt target/M2/EP **PASS (112.810 ms)**.
- Fuzz 100/100, 0 rejected/unanswered/no-progress, 71,639 prompts, 7,247 UID move checks / 0 mismatch, 2,948,806 projected cards / 0 mismatch, 651 raw codes. Seven chain sessions missing CHAIN_END only after terminal WIN (not proven defect).
- CPU benchmark 100/100, 0 failed/draw/rejected, 50/50 mirrored pairs, Hard 79 / Normal 21; one-ply heuristic only.
- Browser Deck-top 12/12; card-image loader 9/9; Worker Relay 39/39.
- Artifact ID `16160197856`, size `911,304 bytes`, SHA-256 `e0cf255e84cbaeb5311686df9557faf46df2b2127f2a29ea630da5895b5c2d6a`, created `2026-12-08T10:59:41Z`, expires `2026-12-22T10:59:40Z`; downloaded and inspected.
- Manifest/matrix unchanged: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime + 37 tokens; 3,343 CDB rows; 2,683 scripts; 3,183 exact CDB matches; 9 missing; 0 runtime art refs; 3 local image matches; 3,190 Arabic complete / 11 missing; 1,115 smoke; 648 observed records / 645 unique passcodes vs 651 raw Fuzz; 94 message types / 15 review_required.

Black Luster Ritual test proves Core select_max branch: 4+4 accepted for amount8, 4+4+3 rejected at minimal-group boundary, response accepted without RETRY. CI #874 failed only because the test expected Boolean true instead of numeric wire value 1; corrected test passed in #875. No production code changed.

### Remaining SELECT_SUM boundaries

- `selects_must`: not yet exercised in live SELECT_SUM. Pinned Core populates `core.must_select_cards` through `Duel.SetSelectedCard`; search for an official script that leaves this state set immediately before SelectWithSumEqual/Greater before adding a production-representative fixture.
- Zero handling: pinned Core rejects an entirely zero `sum_param` before SELECT_SUM; official Ritual whole-level helper packs target Ritual Level in the low 16 bits (positive for Ritual targets) and optional printed Level in the high half. A low-half-zero/high-half-positive value remains a theoretical boundary with no known official script reproduction. Do not patch `amounts().filter(Boolean)` without evidence.
- Card-order permutations remain open.

### Next

1. Bounded search of pinned scripts for actual `Duel.SetSelectedCard` use preceding a live SelectWithSumEqual/Greater; add `selects_must` fixture only if an official path exists.
2. Search for low-half-zero/high-half-positive packed values; otherwise retain as theoretical.
3. Add Core order permutation checks, then resume MUST_ATTACK_MONSTER target departure/replay rollback and `cancelledCpuAttacks` same-turn leave/return.

CI #875 is full **SUCCESS**. No production source changes, no main modification, no PR merge, no Production deployment.


## M.21 — SELECT_SUM selects_must and zero-value scope bounded by pinned sources (HANDOFF §47)

راجعنا نطاق الحزمة في `scripts/prepare-ocgcore.mjs` lines 94–100: يتم إدخال root scripts و`official/` و`pre-errata/` فقط؛ `unofficial/` غير مدرج.

بحث pinned CardScripts عن `Duel.SetSelectedCard` أظهر:
- `official/c63972571.lua` blob `e359695e4bbaf84aa979bc8e96e1d67c9b3f7b98` و`official/c85991529.lua` blob `5b0194e82b1ad1883d0af2cb147c036ce2e417fb` يستعملان SetSelectedCard مع CheckWithSumGreater داخل aux.SelectUnselectGroup، وليس SELECT_SUM prompt.
- root `proc_ritual.lua` blob `9c730744f50a8d279e76ff692f58e95c50b1cde7` يستعمل SetSelectedCard في Finishcon/custom-selection path؛ direct SelectWithSumEqual/Greater path لا يسبقه SetSelectedCard.
- scriptان يربطان SetSelectedCard بـSelectWithSum وُجدا في `unofficial/`، لكنهما خارج الحزمة الحالية: `c511001611.lua` blob `4becb41220c8b8a1729f52924bc85940725b6041` و`c511600133.lua` blob `25663a58d62e8f052e0a19ef024baf93efcae5c4`.

**القرار:** لم نجد bundled official/pre-errata call site يملأ `core.must_select_cards` قبل SELECT_SUM. لذا `selects_must` **STATIC_ONLY / NOT EXERCISED BY CURRENT OFFICIAL BUNDLE**، وليس defect مثبتاً. لا نختلق card scenario رسمي؛ custom-script Core harness إن أضيف لاحقاً يصنف generic compatibility test فقط.

في Core pinned، libgroup.cpp يرفض `sum_param==0` بخطأ Lua قبل إصدار SELECT_SUM. Ritual whole-level helper يعبئ `(lv<<16)|clv`؛ low half clv هو Ritual target level الإيجابي، وhigh half lv هو المستوى المطبوع وقد يكون 0 كـabsent alternate sentinel. لذلك filter(Boolean) الحالي متوافق مع المسار الرسمي الذي تحققنا منه ولا يوجد مبرر لتعديله. احتمال low-half-zero/high-half-positive لم نجد له official bundled producer؛ يصنف **STATIC_ONLY / NOT_PROVEN_DEFECT**.

- Bundle scope / call-site inventory / Core zero guard: **PASS (SOURCE)**.
- Live selects_must prompt: **NOT_RUN / no current official bundled path identified**.
- Low-half-zero/high-half-positive official card: **NOT_FOUND / NOT_PROVEN_DEFECT**.
- No source/test change and no production patch.

Next: Core order-permutation checks, then MUST_ATTACK_MONSTER target departure/replay/handler/multiple-effect tests and cancelledCpuAttacks leave/return.


## M.22 — Taunt target leaves before next BattleCmd fixture (HANDOFF §48)

أضيف اختبار real-Core في `tests/integration/ocgcore.test.ts`: `Taunt does not offer another monster after its selected target leaves before the next BattleCmd`. يضع Feral Imp (1300 ATK) كهدف Taunt، وBlue-Eyes White Dragon كهدف بديل، واثنين Battle Ox (1700 ATK) لدى CPU. يلتقط SELECT_BATTLECMD lists وhint-549 target options/responses وattack events. يجب أن يعرض Core المهاجمين الاثنين أولاً، ثم يهاجم الأول Feral Imp ويدمره؛ يبقى Blue-Eyes، ولا يعرض Core المهاجم المتبقي بعد اختفاء هدف Taunt، ولا يسمح له بإعادة الاستهداف إلى Blue-Eyes. يثبت الاختبار عدم RETRY.

- Test commit `ac6252c6cc981a91c7a944812c2885187121f341`.
- CI #876 run ID `48046037816` على test commit `ac6252c6cc981a91c7a944812c2885187121f341`: **FULL WORKFLOW SUCCESS**؛ Unit **867/867**، OCGCore integration **160/160**. Taunt target restriction PASS (64.799 ms)، target-leaves-before-next-BattleCmd PASS (87.872 ms).
- Runtime result: Battle Ox الأول دمر Feral Imp، بقي Blue-Eyes، لم يعرض Core Battle Ox الثاني كمهاجم، ولا RETRY. يغلق حالة target-leaves-before-next-BattleCmd فقط.
- Fuzz 100/100، 0 rejected/unanswered/no-progress، 71,639 prompts، 7,247 UID move checks / 0 mismatch، 2,948,806 projected cards / 0 mismatch، 651 raw codes؛ سبع chain sessions بلا CHAIN_END كلها بعد terminal WIN.
- CPU benchmark 100/100، 0 failed/draw/rejected، 50/50 mirrored pairs، Hard 79 / Normal 21؛ one-ply only.
- Browser Deck-top 12/12، image loader 9/9، Worker Relay 39/39.
- Artifact ID `16161626750`, size `911,323 bytes`, SHA-256 `550f279f14503139a5d27ea782800ef7d410a887fdf566ca5603ada730d44e5a`, created `2026-12-08T11:08:24Z`, expires `2026-12-22T11:08:22Z`; downloaded and inspected.
- Coverage unchanged: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime + 37 tokens; 3,343 CDB rows; 2,683 scripts; 3,183 exact CDB matches; 9 missing; 0 runtime art refs; 3 local image matches; 3,190 Arabic complete / 11 missing; 1,115 smoke; 648 observed manifest / 645 unique passcodes vs 651 raw Fuzz; six unmatched remain unclassified. Message matrix 94 types / 15 review_required.
- Later docs-only skip-ci commits are not re-tested by #876.
- لا تعديل production؛ integration test فقط.

هذا يغطي target-leaves-before-next-BattleCmd فقط؛ replay rollback بعد إعلان الهجوم، handler removal، multiple effect groups وcancelledCpuAttacks leave/return ما زالت مفتوحة.


## M.23 — Taunt target removal during attack replay fixture (HANDOFF §49)

أضيف اختبار real-Core في `tests/integration/ocgcore.test.ts`: `Taunt target leaving during attack replay does not permit retargeting to another monster`. اللاعب البشري يملك Feral Imp كهدف Taunt وBlue-Eyes White Dragon كـdecoy، مع Taunt وCompulsory Evacuation Device set؛ CPU يملك Battle Ox. بعد قبول اختيار الهجوم، يفعّل الإنسان Compulsory في نافذة chain الخاصة بالهجوم ويعيد Feral Imp إلى اليد. يلتقط الاختبار BattleCmd/target prompts الخام وCED target prompt وأحداث الهجوم وحالة اليد/الملعب ورفض Core. يتحقق من عدم عرض Blue-Eyes كهدف replay، وعدم توجيه الهجوم إليه، وبقاء Battle Ox، عودة Feral Imp لليد، عدم تغير LP، وعدم RETRY.

- Test commit `37942c4e198bf1cbc472d14167bb50da6efc13cf`.
- CI #877 run ID `48047115940` قيد التنفيذ؛ replay runtime **PENDING CI**.
- لا تعديل production؛ integration test فقط.


## M.24 — Taunt attack-replay target removal: CI #877 PASS (HANDOFF §50)

كان HANDOFF §49 يسجل CI #877 على أنه قيد التنفيذ. أُعيد التحقق من run النهائي وjob logs، وتبين أن الاختبار اكتمل بنجاح:

- Test commit: `37942c4e198bf1cbc472d14167bb50da6efc13cf`.
- CI #877 / run ID `48047115940`: **completed / success**؛ job `147411016732` وكل خطواته ناجحة. الـrunner اختبر PR merge checkout `d5d5799041db10fc2c34ef223bcd62b0f06e6954` المتضمن commit الاختبار.
- Unit: **867/867 PASS**. OCGCore/duel integration: **161/161 PASS**.
- Replay fixture: **PASS (68.331 ms)**. Taunt-only restriction: PASS (66.587 ms). Target leaves before next BattleCmd: PASS (89.889 ms).
- Replay scenario: OCGCore قبل هجوم Battle Ox الحقيقي؛ فعّل الإنسان Compulsory Evacuation Device وأعاد Feral Imp إلى اليد؛ بقي Blue-Eyes كهدف decoy. كل assertions نجحت: لا retarget إلى Blue-Eyes، لا attack event عليه، Battle Ox بقي في الملعب، LP لم يتغير، ولا Core RETRY.
- Fuzz: **100/100 completed**, 0 incomplete/rejected/unanswered/no-progress; 71,639 prompts/responses; 7,247 UID identity checks / 0 mismatch; 2,948,806 projected cards / 0 mismatch; 651 raw codes.
- CPU benchmark: 100/100, 0 failed/draw/rejected; 50/50 mirrored pairs; Hard 79 / Normal 21 (one-ply heuristic).
- Self-check: 60 duels OK. Deck-top 12/12; image loader 9/9; Worker Relay 39/39.
- Artifact ID `16162265794`, 911,271 bytes, SHA-256 `b46bd8e2ade4e1db9950cc8e7db1975ee5c77cbf73782532793e82031bf959f1`.

**Closed with runtime evidence:** Taunt-only restriction, target leaves before next BattleCmd, target leaves during attack declaration/replay. **Still NOT_RUN:** handler/effect source removal, multiple independent effect groups, restricted-target RETRY and CANNOT_M2 control, same-turn cancelledCpuAttacks leave/return, and other listed mandatory attack/SELECT_SUM/ANNOUNCE_CARD differentials. No production code change; the test commit adds integration coverage only.

- Branch HEAD before this docs update: `d5104cd217ce9b03951277c6cc5086d8c6ae7ca2`.
- HANDOFF §50 update commit: `20acea2d02ccc0cddc71712268c4c0c06e028bef`.
- Latest source/test commit remains `37942c4e198bf1cbc472d14167bb50da6efc13cf`; CI #877 covers it. This new ledger update is documentation-only and does not require re-running source gates.


## M.20 — Live branch / CI / CPU cancelled-attacker reconciliation (2026-12-08)

The detailed operational record is in `AUDIT/HANDOFF_LATEST.md`, Section 33. This ledger entry preserves the current conclusions:

- Live GitHub compare: audit branch is diverged from `main`, **1061 ahead / 2 behind**, merge base `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`; main base `dea523b07dc69c222358606f8c5887d98094d956`. The old 905-ahead value is stale ancestry metadata, not completed findings.
- The Handoff HEAD marker `4ddbe47` and this file's prior marker `74b9e7e` are ancestors, 57 and 55 commits behind the live branch respectively. The connected branch-search response did not expose the exact live tip SHA.
- Compare from source commit `d889711` to the live branch is 81 commits ahead and shows only two audit documents and two integration-test files changed; no production `src/` path appears in that delta. Thus `d889711` remains the latest production-source commit identified by this comparison, but it is not the latest test change.
- CI #854 (run `47978380380`) on `d889711`, CI #868 (run `48035547834`, tested head `1883118f1a8542c1e62dabc39672c631556519a3`), and CI #877 (run `48047115940`) are observed successful full quality-gate runs. The #877 job and every listed step succeeded; its exact tested head SHA was not exposed by the current job listing, so correlation with the live branch tip remains NOT_VERIFIED.
- The CPU cancelled-attacker lifecycle remains STATIC_ONLY / CANDIDATE. The pending cancellation is committed only after Core accepts the response; RETRY clears it; NEW_TURN clears the set; accepted attacker reselection removes its UID; MOVE can preserve the Card object/UID; REMOVE_CARDS removes the live identity mapping but not the set entry. No fresh legal attack after same-turn leave/return has been demonstrated.
- Berserk Gorilla real-Core test passes the exact mandatory-attack scenario with `to_m2=false`, `to_ep=false`, one attacker, `can_cancel=true`, CPU selects the target and no RETRY. This falsifies only the narrow proposed cancellation loop for that tested scenario.
- Real-Core Taunt tests cover target restriction, target departure before next BattleCmd, and departure during attack replay. The cancelled-attacker leave/return case remains untested.
- ANNOUNCE_CARD evaluator coverage is real and useful but not exhaustive across all opcodes emitted by bundled scripts. SELECT_SUM real-WASM tests cover Puppet Magic, Ritual Raven/Contract with the Abyss, and Black Luster Ritual `select_max`; permutation/pointer-order and authentic zero-contribution edge coverage remain open.
- The 94-message matrix still has 15 items in review; this is a review queue, not 15 confirmed bugs. Card provenance, Arabic text, artwork/licensing, public NAT/TURN, external auth/services, Android/APK and offline limitations remain separate open workstreams.

**Disposition:** no production change is justified for cancelled-attacker UID lifecycle until a real pinned-WASM leave/return test proves Core grants the same identity a fresh legal attack while phase exit is available. Next: that focused test, then the remaining MUST_ATTACK_MONSTER matrix; preserve the exact status boundaries above. No main change, merge, or Production deployment.


## M.21 — CI #877 exact commit correlation and current branch validation (2026-12-08)

- Exact commit `37942c4e198bf1cbc472d14167bb50da6efc13cf` is test-only (`tests/integration/ocgcore.test.ts`) and has a directly associated GitHub Actions run: **CI #877 / 48047115940 / SUCCESS**.
- Compare from `37942c4` to the live branch: **6 commits ahead / 0 behind**, with only `AUDIT/HANDOFF_LATEST.md` and `AUDIT/MASTER_AUDIT.md` changed. No source or test file changed after the tested commit.
- Consequently CI #877 validates the current source/test state of the audit branch; the earlier uncertainty in M.20/Handoff §33 about exact head correlation is superseded.
- CI #877 gates: OCGCore integration 161/161; unit 867/867; seeded Fuzz 100/100; CPU benchmark 100/100; Deck-top browser 12/12; image-loader browser 9/9; Worker Relay 39/39; production build, card manifest and message matrix all PASS. Fuzz: 71,639 requests/responses; 7,247 UID identity checks with zero mismatch; 2,948,806 projected-card checks with zero mismatch; 651 raw codes; zero rejected responses.
- Distinguish commits: `d889711` is the latest production-source commit identified in the delta; `37942c4` is the latest test-code commit. CI #854 is associated with d889711; #877 with 37942c4. CI #868 (run 48035547834, tested head 1883118f1a8542c1e62dabc39672c631556519a3) is an earlier full success.
- After this documentation-only reconciliation, branch HEAD `c832dc7fa9081325937c3b6ce9a49d8ed5ad7784` was verified identical to the live branch. Branch-vs-main is now 1063 ahead / 2 behind; merge base remains `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`; main remains `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 remains Open / Draft / Not merged. No production source, tests, main or Production deployment changed in this documentation update.

**Interpretation:** CI is fully green for the current source/test code. It does not close the cancelled-attacker same-turn leave/return candidate, uncovered MUST_ATTACK_MONSTER cases, exhaustive ANNOUNCE_CARD opcode parity, SELECT_SUM permutations/edge cases, or the 15-message review queue. These remain open until directly tested.


## M.22 — Final documentation-ref verification — 2026-12-08

- The prior Section M.21 branch HEAD `c832dc7fa9081325937c3b6ce9a49d8ed5ad7784` was subsequently advanced by documentation-only commits `30ce062818a27e4f95fb309bd21d57142d7bceb5` and `782a7d807647881e61b88290ccd72c328f373a31`.
- Immediately before this final two-file update, GitHub compare verified `782a7d` was identical to the live branch and branch-vs-main was 1065 ahead / 2 behind. The two documentation commits from this final reconciliation add two further ancestry commits; no source or test path is changed.
- This M.22 commit is the final documentation commit in this update sequence and its SHA is the expected live branch tip; verify by comparing that exact SHA against the branch.
- CI #877 / run `48047115940` on test commit `37942c4e198bf1cbc472d14167bb50da6efc13cf` remains valid for the unchanged source/test tree. No new CI run is needed for these documentation-only commits.
- No production/test source, `main`, PR merge or Production deployment changed.



## M.23 — Mandatory-attack source inventory and runtime evidence (2026-12-08)

See `AUDIT/HANDOFF_LATEST.md` §36 for full commit/run evidence and next actions.

- Cross-checked current `sourceCards.ts` membership against ProjectIgnis/CardScripts pinned revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. Current catalog family: Taunt (`ygo_106140`), Terra Firma Gravity (`ygo_106922`), Staunch Defender (`ygo_105737`), Volcanic Doomfire (`ygo_107085`); Berserk Gorilla (`ygo_105823`) is generic MUST_ATTACK, not a MUST_ATTACK_MONSTER card. Upstream scripts absent from the current source catalog are not treated as supported project cards.
- Added real pinned-WASM Terra Firma Gravity integration test. CI #881 / run `48076896052` on test commit `c312de12507b561136c97cc3ca94ad1331530843`: integration **162/162 PASS**, unit/self-check/Fuzz 100/100/CPU benchmark 100/100/build/browser 12/12 and 9/9/Worker Relay and manifest/message matrix all PASS; artifact `16174089132`.
- CI #878's missing event callback, #879's unreachable optional-losing-attack premise, and #880's unhandled human selection prompt were test-harness/fixture failures, not production defects. Preserve them in the handoff as test-attempt evidence.
- The CPU's ordinary losing optional attack is filtered at BattleCmd before hint 549 and phase-exits; this agrees with the existing real-Core Main Phase 2 regression. Do not use that scenario to claim target-cancel behavior.
- The canceled-attacker leave/return candidate remains NOT_PROVEN. MOVE/UID persistence alone is insufficient. Staunch Defender's attack-announcement/replay path is the next source-backed test because it changes target restrictions after attack selection and also imposes MUST_ATTACK.
- CI #882 / run `48077882660` adds message/player/hint/candidate metadata for the repeated human “Choose cards” prompts seen in #881; at this ledger snapshot the run had passed unit, self-check, OCGCore integration, Fuzz, benchmark and build, with browser and remaining gates still in progress.

**Disposition:** no production source change; continue with prompt metadata classification, then Staunch Defender replay regression and Volcanic Doomfire continuous-source removal test.


## M.24 — CI #882 full pass; Terra Firma prompt classification pending (2026-12-08)

- CI #882 / run `48077882660` associated with `fd305c8503d474184a4eaf8a3831f7106557f46c`: **SUCCESS**. Unit 867/867; self-check PASS; OCGCore integration 162/162; Fuzz 100/100; CPU benchmark 100/100; production build PASS; Deck-top browser 12/12; image-loader browser 9/9; Worker Relay/Trystero/PrivateRoom/Lockstep PASS; manifest and 94-message matrix generated.
- Fuzz: 71,639 prompts/responses, 0 rejected/unanswered, 7,247 UID move identity checks / 0 mismatch, 2,948,806 projected cards / 0 field mismatch, 651 observed codes, 71,739 chain snapshots / 0 mismatch, 7,012 core/projected chain links, 7,040 projected history links.
- Card manifest artifact `16176475526`, 911,345 bytes; 3,208 unique IDs, 3,343 CDB rows, 2,683 scripts, 3,190 Arabic records, 11 Arabic gaps, 9 CDB missing/unavailable, 16 unverified name-only matches. OCGCore message matrix: 94 total / 15 review required.
- #882 validates the current source/test tree at `fd305c8`; only audit documents changed after it at the time of compare.
- CI #883 / run `48079343191` on `f65f88d` is a diagnostic-only follow-up that logs Core message type/player/hint/candidates for 14 generic “Choose cards” prompts observed in Terra Firma Gravity test #881. It is pending; inspect before narrowing the responder or removing instrumentation.
- Terra Firma original-script runtime assertions remain PASS. Staunch Defender is the next uncovered catalog card in the MUST_ATTACK_MONSTER family. No production source changes.

See Handoff §37 for detailed limits and next actions.


## M.25 — إغلاق نتيجة CI #883 ومطابقة السجلات الحية (2026-12-08)

كان M.24 يصف CI #883 بأنه pending. هذا الوصف أصبح قديماً: تم فحص GitHub run وjob steps وlog كاملاً، والنتيجة النهائية **SUCCESS**. التفاصيل الرقمية وحدود الإثبات وخطة العمل في `AUDIT/RECONCILIATION_2026-12-08_CI883.md` وHANDOFF §51.

- CI #883 / run `48079343191`; branch source/test head `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`; PR merge checkout `b18f7b365048cb59e3ce49346b561dc409007334`; job `147522784443`؛ كل الخطوات listed completed/success.
- Unit 867/867؛ Integration 162/162؛ Fuzz 100/100؛ CPU benchmark 100/100؛ build PASS؛ browser 12/12 و9/9؛ Worker Relay PASS؛ manifest وmessage matrix PASS؛ artifact `16176541993` / 911,309 bytes.
- Fuzz: 71,639 prompt/response، 0 rejects/unanswered؛ 7,247 UID checks/0 mismatch؛ 2,948,806 projected-card checks/0 field mismatch؛ 71,739 chain snapshots/0 mismatch. 28 raw count differences ليست mismatches. سبع جلسات chain انتهت مع terminal WIN فقط.
- 14 Terra Firma human prompts صارت معروفة metadata: SELECT_CARD / player 0 / hint 501 / 7×Mirror Force (code 44095762). السبب الجذري ما زال غير محسوم؛ لا نعدها عيب منتج ولا نزيل التشخيص قبل trace.
- المصدر لم يتغير بعد test head f65f88d4؛ المقارنة إلى HEAD السابق d07a3243 وجدت تغيير HANDOFF وMASTER فقط. آخر production-source commit الذي عُثر عليه `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`.
- Manifest gaps الحالية: 9 CDB missing/unavailable؛ 16 name-only unverified؛ 11 Arabic passcode gaps؛ 7 Arabic records without passcode؛ 775 source image refs؛ 0 runtime art refs؛ 3 local image matches؛ 648 OCGCore fuzz-observed.
- Worker Relay يثبت البيئة المحلية فقط؛ ICE servers فارغة ولا يوجد دليل public TURN/NAT أو Production.
- لا تغلق هذه النتيجة cancelledCpuAttacks leave/return، بقية MUST_ATTACK_MONSTER، SELECT_SUM edge/permutation parity، ANNOUNCE_CARD exhaustive opcode parity، 15 message review flags أو data/external/mobile gaps.
- الفرع diverged عن main بمقدار 1077 ahead / 2 behind؛ PR #2 Open/Draft/Not merged. رقم ahead ليس عداد تدقيق. لم أعثر في Master/Handoff الحاليين على سجل مستقل يمكن إثباته لـ#1050؛ #964–#1013 موثق جزئياً وفق ملحق M.

**الحكم:** Full quality-gate PASS على source/test tree f65f88d4؛ لا إصلاح إنتاجي مطلوب بسبب هذا التشغيل، وتبقى البنود المفتوحة حسب حدودها. لا تعديل لـmain ولا نشر Production.


## Current reconciliation — CI #886 and last 250 workflow runs (2026-12-08)

The detailed evidence record is `AUDIT/RECONCILIATION_2026-12-08_CI886.md`. This entry supersedes earlier statements that #883 is the latest full gate.

- CI #886 / run `48126338935`: FULL SUCCESS on branch HEAD `4f671791f1a31e7987c26f7f2be6260f6a825ae4`. The PR merge checkout recorded in the runner log is `d64088270051b1a07ae0305009e483647f70c431`.
- The tested source/test tree remains `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`; the 9 commits after that test head are documentation-only. Latest production-source commit identified remains `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`.
- Actual gates: Unit 867/867; OCGCore integration 162/162; project self-check PASS; seeded real-Core Fuzz 100/100; CPU benchmark 100/100; production build PASS; Deck-top browser 12/12; card-image loader 9/9; local Worker/Relay/Trystero/PrivateRoom/Lockstep 39/39; manifest, message matrix and artifact upload PASS.
- Fuzz: 71,639 prompt/responses, 0 rejected/unanswered; 7,247 UID checks/0 mismatches; 2,948,806 projected-card checks/0 field mismatches; 71,739 chain snapshots/0 snapshot mismatches. Seven sessions without separate chain end are terminal WIN preemptions; zero nonterminal open sessions.
- CPU: 100/100 duels, 50 valid mirrored pairs, Hard 79 wins / Normal 21; both policies use depth-1 heuristic and differ by judgement noise only. This is not a general AI-strength proof.
- Build remains successful but reports generated chunks larger than 500 kB.
- Browser scope does not include DeckEditor CRUD or all screen routes/mobile six-card layout. The reported UI navigation/editor concern remains NOT_VERIFIED.
- Local Worker/WebRTC test uses empty ICE server list and local workerd/relay; public TURN/NAT and Production services are not established.
- Last 250 workflow outcomes (#637–#886): 60 success, 92 failure, 98 cancelled. Cancelled != failed test; failure != confirmed product defect. Several recent failures were fixture/assertion issues later corrected; remaining failures are not all individually root-caused.
- Current generated matrix: 94 types / 15 review_required (static queue, not confirmed bugs). Manifest: 3,208 IDs; 3,183 exact CDB matches; 16 name-only unverified; 9 CDB unavailable; 11 Arabic passcode gaps; 7 Arabic no-passcode entries; 775 source image refs; 0 runtime image refs; 3 local image matches. Fuzz raw observed-code count is 651 while manifest counter is 648; the 3-code delta is pending identity reconciliation.
- Still open: cancelledCpuAttacks same-turn leave/return; remaining MUST_ATTACK_MONSTER cases; SELECT_SUM edge/permutation parity; ANNOUNCE_CARD opcode parity; 15 message flags; six raw Fuzz codes; card/Arabic/image/license provenance; public network/provider tests; Android/offline/accessibility/performance; complete UI/DeckEditor browser coverage.
- PR #2 remains Draft/Open/Not merged; main is unchanged; no Production deployment.

**Next priority:** add browser-level DeckEditor and full route CRUD/persistence/mobile coverage before marking the previously reported inaccessible editor/navigation flow resolved. Continue real pinned-Core engine differentials only on evidence-backed cases; do not treat this green aggregate gate as proof of untested features.


## ملحق تصحيح نطاق التدقيق — النقاط الحوارية #800–#1013 (2026-12-08)

هذا الملحق يصحح تفسيراً سابقاً لعبارة «آخر 250#». المقصود هو **نقاط التدقيق الحوارية #800–#1000 وما بعدها**، وليس آخر 250 تشغيل Actions. تقرير إعادة البناء المرجعي الآن هو `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`.

- لا تخلط نقاط المحادثة # مع Phase 0–100 أو Git commits/ahead count أو CI run numbers.
- سجل Master الحالي يصرح أن نصوص كل #0–#904 ليست محفوظة بالكامل؛ لذلك يبقى #800–#904 غير قابل لإعادة البناء فردياً من السجل المتاح، ولا يُملأ بالتخمين.
- #905–#913 لها إعادة بناء جزئية في §14/ملحق F؛ #914–#931 لها أقسام موثقة لكن كثيراً منها STATIC_ONLY أو DESIGN/NOT_RUN؛ #932–#963 لها عناوين وfindings منفصلة؛ و#964–#1013 موصولة تجميعياً في ملحق M وHANDOFF §§25–31، لا كسجل واحد لكل رقم.
- لم يظهر سجل مستقل قابل للتحقق لـ#978 في الملفات المركزية التي تمت مراجعتها؛ التصنيف UNRECONSTRUCTED، لا ادعاء أنه لم يُناقش في أي transcript قديم.
- #1013 مدرج ضمن no-target/replay reconciliation، لكن commit `82276ee8dd3d0f42fd28ed61db90b4ad5029639b` وثائقي في HANDOFF فقط؛ لا يصنف كاختبار أو إصلاح Runtime.
- إحصاء آخر 250 تشغيل CI في تقرير CI886 هو **معلومة تكميلية عن Actions فقط** وليس المقصود من طلب #800–#1013.

الحالة التالية يجب أن تبنى على ملف إعادة البناء المذكور، وأن تبقي CONFIRMED / FIXED / PARTIAL / STATIC_ONLY / NOT_RUN / UNRECONSTRUCTED منفصلة. لا merge ولا تغيير `main` ولا Production.


## Latest full verification — CI #903 (2026-12-08)

- [CI #903](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48160411983) SUCCESS on source/test head `38b35f20f7002613b2e699f8076312f310f4052d`; all 19 substantive gates passed.
- Unit 867/867; OCGCore integration 162/162; Fuzz 100/100; CPU 100/100; Build; Deck-top Chromium 12/12; DeckEditor Chromium 25/25; card-image loader 9/9; local Worker/Relay/WebRTC/Lockstep 39/39; manifest, matrix, artifact upload PASS.
- DeckEditor tested paths pass: Title → Deck Builder; Setup → Edit Deck → Back; create/add/remove/banlist; save/rename/reopen/full reload; dirty/keep/discard; desktop pagination; mobile 6-column list with vertical scrolling and batch append 48→96.
- Boundaries: Delete deck, Import/Export, every app route, actual Settings changes, Android/WebView and production services are not covered. Worker uses local relay and empty ICE server list; no public STUN/TURN/NAT proof.
- Fuzz: 71,639 accepted responses; 0 rejected/unanswered; 7,247 UID checks/0 mismatch; 2,948,806 projection checks/0 mismatch; 71,739 snapshots/0 chain mismatch. Seven missing separate CHAIN_ENDs all follow terminal WIN; none remain open after nonterminal termination. Raw Fuzz card-code counter 651 vs manifest 648 remains a three-code identity discrepancy.
- CPU comparison is depth-1 only: 50 mirrored pairs, Hard 79 wins / Normal 21; not broad AI-strength certification.
- Matrix 94 types / 15 static review flags (not confirmed defects). Manifest remains 9 CDB unavailable, 16 name-only unverified, 11 Arabic passcode gaps, 7 no-passcode records, 775 source image refs, 0 runtime art refs, 3 local matches.
- Full report: `AUDIT/RECONCILIATION_2026-12-08_CI903.md`; DeckEditor timeline: `AUDIT/RECONCILIATION_2026-12-08_DECKEDITOR_E2E.md`.
- `main` unchanged at `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 Draft/Open/Not merged. Audit-point reconstruction #800–#1013 remains separately constrained.


## M.17 — CI #905 full pass; DeckEditor route and mobile layout accepted (2026-12-08)

CI #905 / run ID `48163973086` succeeded on `fb961d0a0cb6f453081c503bed67411688a23b18`. All substantive workflow gates passed. DeckEditor Chromium E2E passed 25/25 on desktop 1440×900 and mobile 390×844, including both tested entry paths, CRUD, Limited/Forbidden rules, save/rename/reopen/full reload, dirty-state navigation, six-column mobile layout and incremental 48→96 card rendering. No uncaught page errors.

#904 is classified as a test timing race after the rename dialog closed, not a production persistence defect: the visible title changed, but the test read localStorage before the asynchronous persistence write settled. The test now waits for the new storage key and old-key removal; #905 passed the complete suite without weakening the assertion.

The original “cannot enter DeckEditor” issue is closed only for the two tested routes and these workflows. Delete, Import/Export, every other app route, all Settings mutation/persistence, Android/WebView, and physical-device testing remain open.

Current main SHA remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open/Draft/Not merged. The next P1 is a pinned-Core differential reproduction for `cancelledCpuAttacks` when the same attacker UID leaves and returns during the same turn. Do not patch production until Core's actual next `SELECT_BATTLECMD` proves the adapter is suppressing a legal attacker.


## M.26 — CI #911 and CPU cancelled-attacker lifecycle reconciliation (2026-12-09)

The authoritative detailed report is `AUDIT/RECONCILIATION_2026-12-09_CI911.md`. This entry supersedes older current-state summaries ending at CI #905 and older claims that the same-turn cancelled-attacker leave/return case had no Runtime test at all.

- CI #911 / run `48175751264`: **FULL SUCCESS** on exact source/test HEAD `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`; workflow job `147865192506`. Unit 867/867; project self-check PASS; OCGCore integration 163/163; seeded Fuzz 100/100; CPU benchmark 100/100; production build PASS; Deck-top 12/12; DeckEditor browser 25 assertions / 0 failed; image loader 9/9; local Worker/Relay/WebRTC/Lockstep 39/39; manifest, message matrix and artifact upload PASS.
- Fuzz: 71,639 prompts/responses; 0 rejected/unanswered; 100/100 completed; 0 BattleCmd no-progress; maximum repeated BattleCmd prompt count 1; 7,247 UID checks / 0 mismatch; 2,948,806 projected-card checks / 0 field mismatch; 71,739 chain snapshots / 0 normalized mismatch; 651 raw unique observed codes.
- DeckEditor regression covers Chromium desktop 1440×900 and mobile 390×844: entry via Title and Setup, create/add/remove, Limited/Forbidden, save/rename/reopen/reload, dirty-state keep/discard, six-card mobile layout and incremental scrolling. Delete, Import/Export, every app route, all Settings mutations, Android/WebView remain outside this gate.
- Manifest: 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 16 name-only unverified; 9 missing/unavailable; 11 Arabic passcode gaps; 7 Arabic records without passcode; 775 source image references; 0 runtime art refs; 3 local image matches. Message matrix 94 types / 15 review_required. Fuzz raw unique codes 651 vs manifest OCGCore-fuzz-observed 648 remain different aggregation counters requiring provenance reconciliation.
- Artifact ID `16224183945`, 1,309,625 bytes, SHA-256 `9fc721e555647ff4016b8a00f7c2ac63166fa949169ea5ba6e727353cc23235a`.
- Production source fix `fb0ae063d0dfe7f942a99a309e43ff935705e0f2` clears `cancelledCpuAttacks` on MZONE exit and REMOVE_CARDS. Test commit `b56cdb7` runs a same-turn real-Core MOVE leave/return sequence, asserts same UID, face-up Attack position, raw Core BattleCmd re-offer, accepted attack and no RETRY.
- Important limit: the test seeds the cancellation marker directly in its fixture and injects a test-only in-memory Compulsory script; it does not naturally create the marker through a CPU Hint 549 target cancellation. Classify **FIXED / RUNTIME-TESTED FOR SEEDED SAME-TURN MZONE RE-ENTRY**; natural Hint 549 origin flow remains NOT_RUN / NOT_PROVEN. REMOVE_CARDS cleanup has source implementation but no isolated assertion identified in this test.
- #966 remains a non-confirmed candidate theory, not a production defect. Staunch Defender replay, effect-source removal, multiple groups, restricted RETRY and the remaining MUST_ATTACK_MONSTER matrix remain open.
- SELECT_SUM has real pinned-Core PASS for Ritual Raven packed dual values and Black Luster Ritual select_max; pointer/order permutation remains open. selects_must and hypothetical zero-value paths must not be fabricated without a bundled official script path.
- ANNOUNCE_CARD evaluator/filter implementation and D.D. Designator CPU/human tests remain present; exhaustive opcode parity remains open. #968 Fuzz actor/prompt/response/BattleCmd diagnostics are implemented and must not be recreated.
- Terra Firma's 14 human SELECT_CARD / player 0 / hint 501 / seven-Mirror-Force candidate prompts remain origin-unresolved. Keep instrumentation until classified.
- Historical #964 / Fuzz #837 at 81/100 is retained as a historical result; later 100/100 Fuzz runs do not rewrite it. #978 remains UNRECONSTRUCTED; #1013 remains documentation-only. CI #911 is not a new conversational audit point #1014.
- Local Worker test uses empty ICE server list; no public STUN/TURN/NAT or Production proof. Build passes with chunk-size warnings. PR #2 remains Open/Draft/Not merged; main unchanged.

**Next:** Staunch Defender real pinned-script attack-announcement/replay regression; then source removal, multiple groups, restricted RETRY and complete cancelledCpuAttacks lifecycle; then SELECT_SUM order/permutation and ANNOUNCE_CARD opcode parity; then Terra Firma prompt origin, message/data/security queues and external/device/release proof. No source patch without a focused Core differential.


## M.27 — Staunch Defender real-Core regression attempt (2026-12-09)

Full attempt record: `AUDIT/RECONCILIATION_2026-12-09_STAUNCH_DEFENDER.md`.

- Exact pinned ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`: Staunch Defender `ygo_105737`, passcode `92854392`, script `official/c92854392.lua`, blob `2e678bdb9c6b0a37cd660007bc856e5920f4710e`.
- Original script activates on `EVENT_ATTACK_ANNOUNCE`, selects one face-up monster controlled by the Trap player, then registers generic `EFFECT_MUST_ATTACK` and `EFFECT_MUST_ATTACK_MONSTER` using the selected card's `GetRealFieldID()` until Battle Phase end.
- Added pinned-WASM integration test `Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore` in `tests/integration/ocgcore.test.ts`. Commit `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`; test file only, no production source changes.
- The fixture sets Marshmallon and Blue-Eyes on the human field, two Battle Ox for CPU, activates the original trap on attack announcement, selects Blue-Eyes, then captures raw BattleCmd, M2/EP flags, Hint 549 candidates and attacks. Its expectations are limited to evidence available through real Core messages; the first already-declared attack is not assumed to be retroactively retargeted.
- CI #912 / run `48189607022`, job `147913667480`, was observed `in_progress`; final result not yet available when this section was written. Local execution was not run. Do not call this PASS or FAIL until final job evidence is inspected.
- No production defect is established by adding the test. If it fails, first classify fixture premise / responder / Core replay timing versus product mismatch. No production change without direct evidence.

**Next:** inspect CI #912 complete logs, then update this record with the exact final status and narrow closure boundary. Do not create a conversation audit point from the CI run number.


## M.28 — CI #912 result and Staunch Defender trace follow-up (2026-12-09)

This entry supersedes the **pending** snapshot in M.27; it does not delete that historical state.

- CI [#912](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48189607022), run `48189607022`, source/test HEAD `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`, completed **FAILURE**. Unit 867/867 PASS; project self-check PASS; OCGCore integration 163/164, with exactly one failing Staunch Defender fixture. All later gates (Fuzz, CPU benchmark, build, browser, relay, manifest and matrix) were skipped because the integration step failed. Do not label #912 a full gate pass.
- Exact failure: `AssertionError: Staunch Defender must offer the selected face-up Blue-Eyes target`, in the human `prompt.t === 'select'` callback at `tests/integration/ocgcore.test.ts:3697`. The callback threw before printing a candidate trace. It establishes only that the first select prompt passed to this callback did not contain the expected Blue-Eyes card; it does **not** establish whether that prompt was the Staunch target selection or another selection, nor does it prove a production Core/adapter defect.
- Commit `8c02262bf468a7bbb0228bebb4f9086fc6ebf727` changes only this test fixture: on a select prompt it records prompt title, selection kind, candidate names and chosen card; it selects Blue-Eyes where offered, otherwise a legal first candidate so the duel can proceed to a diagnostic assertion. It also records raw SELECT_CARD player/hint/candidate/min/max and human SELECT_CHAIN candidates.
- No CI run was returned for `8c02262b` at the time this reconciliation was written. Thus this trace revision is **COMMITTED / CI NOT OBSERVED**, not PASS. The earlier #912 failure remains in the record as the first attempt.
- No production code change. No #1014 audit point created from CI #912 or any commit.

**Next:** inspect the trace output on the next run; distinguish the exact source of the human select prompt, then validate the attack-announcement chain response and target restriction with the real Core response indices. Do not weaken the assertion or patch production code to fit the fixture.


## M.29 — CI #913 cancellation and concurrency boundary (2026-12-09)

- CI [#913](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48194399257), run ID `48194399257`, head `8c02262bf468a7bbb0228bebb4f9086fc6ebf727`, ended **CANCELLED** at 2026-12-09 00:16:55Z. Job `147930249148`: Unit Tests were cancelled; project self-check, OCGCore integration, Fuzz, CPU, build, browser, relay and manifest were skipped. This is not a test pass or fail.
- The checked workflow `.github/workflows/quality-gates.yml` has concurrency group `quality-${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: true`. The audit branch was advanced from test commit `8c02262b` to docs commit `08df589b` while #913 was running. This timing is consistent with the configured cancellation behavior; do not attribute a test defect to the cancellation.
- No source/test file changed in `08df589b`; it only updates audit docs. The diagnostic test code remains at `8c02262b`. This reconciliation commit will trigger the next quality-gate run against the stable updated PR head. Do not push further commits until that run completes, otherwise the same concurrency group can cancel it again.
- CI #912 remains the only executed result for the first Staunch fixture: 163/164 integration, one fixture assertion failure; the prompt trace retry has not yet been executed by a completed workflow.


## M.30 — CI #916 PASS and Staunch Defender pinned-Core regression (2026-12-09)

This entry supersedes the **pending / not validated** trace-retry state in M.28–M.29 and the earlier Staunch Defender attempt notes. The historical failures/cancellations remain in the record; they are not erased.

- CI [#916](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48195168396), run ID `48195168396`, completed **SUCCESS** on exact source/test HEAD `33df45e662e4f5afc9856d91cbc93a559abd134b` (job `147932925464`). All substantive workflow steps succeeded.
- Unit tests 867/867 PASS; project self-check PASS; pinned OCGCore / duel integration 164/164 PASS; seeded Fuzz 100/100 PASS; CPU benchmark 100/100 PASS; production bundle PASS; Deck-top browser 12/12 PASS; DeckEditor browser 25 assertions / 0 failures PASS; real Phaser image loader 9/9 PASS; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep workflow step PASS; manifest, message matrix and artifact upload PASS.
- The exact new test line passed: `Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore`. Integration summary: 164 tests, 164 pass, 0 fail/cancelled/skipped.
- **Staunch Defender scope proved:** pinned script at ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `official/c92854392.lua`, passcode `92854392`; original effect activates on `EVENT_ATTACK_ANNOUNCE`, chooses one face-up monster of its controller, and registers `EFFECT_MUST_ATTACK` plus `EFFECT_MUST_ATTACK_MONSTER` constrained by the chosen monster's `GetRealFieldID()` until Battle Phase end.
- CI #915 trace separated the first pre-chain target prompt `[Marshmallon, Blue-Eyes White Dragon]` from the two subsequent target prompts `[Blue-Eyes White Dragon]`. The test was corrected to record the actual human `SELECT_CHAIN` response selecting Staunch Defender and to classify only hint-549 prompts occurring after that response as post-effect target prompts. CI #916 then passed with no RETRY/rejected Core responses.
- This is **PASS for this Staunch Defender fixture and its specific original-script behavior**. It is not blanket closure of all `MUST_ATTACK_MONSTER` effects, effect-source removal, multiple independent groups, attacker/source removal, target disappearance, or restricted-target RETRY scenarios. It also does not establish generic #966 mandatory-attack-loop defect.
- Fuzz #916: 100/100 completed; 71,639 prompts/responses; 0 unanswered, 0 rejected, 0 guard surrenders; 0 BattleCmd no-progress; max identical BattleCmd prompts 1; 71,739 snapshots / 0 normalized chain mismatches; 7,247 UID checks / 0 mismatch; 2,948,806 projected cards / 0 field-state mismatch; 651 raw unique observed codes. Seven chain sessions without CHAIN_END occurred only after terminal WIN; zero otherwise.
- CPU benchmark: 50 mirrored pairs, Hard 79 wins / 21 losses, Normal 21 wins / 79 losses, 0 draws. Depth-1 heuristic only; not optimal-play or broad strategy proof.
- DeckEditor Chromium E2E passes at 1440×900 and 390×844; 25 assertions. Scope includes Title/Setup routes, create/add/remove, banlist, save/rename/reopen/reload, dirty keep/discard, six-card mobile layout and incremental vertical catalogue scrolling. Delete, Import/Export, all routes, every Settings mutation, native Android/WebView/physical device remain OPEN.
- Deck-top browser 12/12; real image-loader browser 9/9 (CORS success/rejection, HTTP 404, 8s stalled request timeout, texture reassignment and destroyed GameObject behavior). The image-loader test uses a local cross-origin HTTP server, not a remote production art CDN.
- Manifest: 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact passcode/CDB matches; 16 name-only unverified candidates; 9 CDB missing/unavailable; 775 source image refs; 0 runtime art refs; 3 local image matches; Arabic gaps 11 passcodes and 7 no-passcode records. Message matrix 94 types / 15 review_required. Fuzz raw unique code counter 651 and manifest `ocgcore_fuzz_observed=648` remain differently aggregated counters requiring provenance reconciliation.
- Artifact ID `16234696629`, size `1,309,592 bytes`, SHA-256 `f1e2bd8281808c6b99264e57d86f243854a6fe6606ab5e20762ae099fc8ce841`.
- Build PASS with Vite config JSON-import compatibility warning, >500 kB chunk warning and dependency/action deprecation notices. No production deployment is implied. The local networking suite does not establish public STUN/TURN, Internet NAT traversal, production Cloudflare/D1, OAuth or public Nostr behavior.
- CI #912 initial fixture failure and #913/#914 cancellation events, plus #915's pre-/post-chain assertion mistake, remain retained as chronological history. #916 is the first successful complete validation of the corrected Staunch fixture.
- Current code/test CI head `33df45e6`; this M.30 documentation append is documentation-only and does not change the tested source/test tree. PR #2 remains Open / Draft / Not merged; main `dea523b07dc69c222358606f8c5887d98094d956` unchanged.

**Next P1:** remaining MUST_ATTACK_MONSTER differential: effect-source removal, multiple effect groups, restricted RETRY, target/source departure and removal. Then cancelledCpuAttacks natural Hint 549 lifecycle + isolated REMOVE_CARDS assertion; SELECT_SUM order/permutation; ANNOUNCE_CARD full opcode parity; Terra Firma prompt origin; data/message/security and external/device/release gates.


## M.31 — CI #917 full pass; Volcanic Doomfire continuous-source removal (2026-12-09)

التقرير التفصيلي: AUDIT/RECONCILIATION_2026-12-09_CI917.md. هذا تحديث لاحق لـM.30؛ لا ينشئ نقطة تدقيق حوارية جديدة ولا يمحو تاريخ CI #912–#916.

- CI [#917](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48196776883)، Run ID 48196776883، انتهى **SUCCESS** على exact HEAD 3ee71741bf2b13f1afd6486866be1597eecc39b1؛ Job 147938519679. بدأ 00:31:27Z وانتهى 00:36:59Z في 9 ديسمبر.
- Unit 867/867؛ self-check PASS؛ pinned OCGCore Integration **165/165**؛ Fuzz 100/100؛ CPU benchmark 100/100؛ Build PASS؛ Deck-top Chromium 12/12؛ DeckEditor browser PASS على 1440×900 و390×844؛ image loader 9/9؛ local Worker/Relay/WebRTC/Lockstep PASS؛ manifest وmessage matrix وartifact upload PASS. كل خطوات الـquality gate الأساسية نجحت.
- Commit 3ee71741... غيّر ملف tests/integration/ocgcore.test.ts فقط؛ لم يتغير كود الإنتاج في هذا commit.
- الاختبار الجديد PASS: Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions (120.886 ms). البطاقة passcode 32543380؛ fixture يقرأ السكربت الأصلي من pinned bundle ويتحقق من MUST_ATTACK وMUST_ATTACK_MONSTER وMZONE range وBattle Phase. يستخدم أيضاً سكربت Compulsory Evacuation Device الأصلي.
- السيناريو: Doomfire يقيد هدف CPU إلى نفسه؛ يفعّل اللاعب Compulsory ويقبل Core السلسلة؛ يعود Doomfire إلى اليد ويغادر MZONE؛ يصدر Core نافذة hint-549 جديدة تعرض Saggi وFeral Imp ولا تعرض Doomfire؛ تعود to_m2/to_ep إلى true؛ وينفذ CPU هجوماً على أحد الوحوش المتبقية. صفر rejected/RETRY.
- التصنيف: **PASS لهذا السيناريو المصدر-المستمر المحدد**. هذا إثبات أن Core يعيد تقييم القيد عند مغادرة المصدر MZONE؛ لا يثبت بقية MUST_ATTACK_MONSTER، ولا يبرر تعديل إنتاجي لهذا السيناريو. لا يغلق multiple groups أو target/source/attacker departure أو restricted RETRY.
- Fuzz: 100/100؛ 71,639 prompt/response؛ صفر unanswered/rejected/guard surrender؛ صفر BattleCmd no-progress؛ 71,739 snapshots بلا mismatch؛ 7,247 UID checks بلا mismatch؛ 2,948,806 projected cards بلا field mismatch؛ 651 raw unique codes. السبع chain sessions غير المنتهية منفصلةً وقعت بعد terminal WIN فقط.
- CPU: 50 mirrored pairs؛ Hard 79–21؛ Normal 21–79؛ بلا تعادل أو rejected responses؛ heuristic depth-1 فقط.
- Manifest: 3,208 IDs؛ 3,343 CDB rows؛ 2,683 Lua؛ 3,183 exact matches؛ 16 name-only؛ 9 unavailable؛ Arabic gaps 11 + 7؛ 775 source image refs / 0 runtime art refs / 3 local matches. Matrix 94 types / 15 review_required. فرق Fuzz 651 مقابل manifest 648 ما زال provenance reconciliation.
- Artifact 16232918799؛ 1,309,614 bytes؛ SHA-256 9f022b4fa2b743e26c3020cea977b4a6b7056041b9d0a157d114a08d5fd5d43a.
- الحدود: Worker/relay محلي ولا يثبت public STUN/TURN/NAT أو Production providers؛ لا Android/WebView أو جهاز فعلي أو offline/accessibility/RTL/profile طويل؛ Delete وImport/Export وكل routes/Settings ليست كلها مغطاة؛ تحذير chunks >500 kB غير مانع.
- التاريخ محفوظ: #912 fixture failure، و#913 cancellation، و#916 Staunch PASS، ثم #917 Doomfire PASS. لا تنشأ #1014 من CI أو commit.
- main بقي dea523b07dc69c222358606f8c5887d98094d956؛ PR #2 Open/Draft/Not merged؛ لا Production deployment.

**Next:** MUST_ATTACK_MONSTER multiple groups / target disappearance / source-attacker leave / restricted RETRY؛ ثم cancelledCpuAttacks natural Hint 549 + REMOVE_CARDS isolated assertion؛ ثم SELECT_SUM permutation وANNOUNCE_CARD parity؛ ثم Terra Firma prompt origin وdata/message/security/external/device/release.

## M.32 — CI #926: two concurrent original Taunt target groups (2026-12-09)

التقرير التفصيلي: `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`. هذا ملحق لاحق لـM.31، وليس نقطة تدقيق حوارية جديدة.

- CI [#926](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557)، Run ID 48255797557، Job 148137072543، انتهى SUCCESS على exact HEAD `154b1ded161d668cb668047217f955a383327468` عند 07:57:44 UTC.
- الاختبار الجديد `two independent Taunt effects preserve both selected targets in pinned OCGCore` PASS خلال 68.180ms؛ Integration أصبحت 166/166.
- Taunt passcode 90740329؛ يستخدم نسختين من السكربت الأصلي `official/c90740329.lua` من pinned Project Ignis revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. يختار النسختان هدفين فعليين مختلفين: Marshmallon وBlue-Eyes White Dragon، مع Saggi كهدف غير مسموح به.
- عند وجود مجموعتي `EFFECT_MUST_ATTACK_MONSTER` مستقلتين، Core يطلب اختيار هدف التأثير من اللاعب المدافع (player 0)، لا من لاعب الدور (CPU player 1). الاختبار يثبت أن نافذتي اختيار الهدف تعرضان الهدفين وتستبعدان Saggi؛ الردود مقبولة والهجمات تحل بلا RETRY.
- Taunt-only لا يسجل `EFFECT_MUST_ATTACK`; لذلك `to_m2` و`to_ep` يبقيان true. لا نخلط MUST_ATTACK_MONSTER مع mandatory phase lock.
- CI #926: Unit 867/867؛ self-check PASS؛ Integration 166/166؛ Fuzz 100/100؛ CPU 100/100؛ Build؛ Deck-top 12/12؛ DeckEditor desktop/mobile 25 assertions؛ image loader 9/9؛ local Worker/Relay/WebRTC/Lockstep؛ manifest/matrix/artifact PASS.
- Fuzz: 71,639 prompts/responses؛ 100/100 duels complete؛ صفر unanswered/rejected/guard surrender/no-progress؛ 71,739 snapshots بلا chain mismatch؛ 7,247 UID checks بلا mismatch؛ 2,948,806 projected-card checks بلا mismatch؛ 651 raw unique codes. السبع chain sessions غير المنتهية حدثت بعد terminal WIN فقط.
- CPU: 50 mirrored pairs؛ Hard 79–21؛ Normal 21–79؛ بلا تعادل أو rejected؛ heuristic depth-1 فقط.
- Artifact 16259559888؛ 1,309,572 bytes؛ ZIP SHA-256 `2a3bc9b9d0c0cd696f2f60533ac9de20c4f6126e6aa7a9976c10fbb44701c0c8`.
- Manifest 3,208 IDs / 3,343 CDB / 2,683 Lua / 3,183 exact / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source art refs / 0 runtime art refs / 3 local matches؛ matrix 94 types / 15 review_required. Fuzz 651 مقابل manifest 648 ما زال provenance reconciliation.
- محاولات #919–#925 محفوظة: mixed Taunt+Staunch لم يثبت خللاً إنتاجياً؛ fixture/active-window assumptions لم تكن محكمة. #923/#925 راقبتا طرفاً غير صحيح؛ مسار تعدد effects يطلب من المدافع الاختيار. #924 cancelled بسبب تقدم الفرع أثناء cancel-in-progress. #926 هو أول PASS كامل للاختبار المصحح.
- Mixed Taunt + Staunch remains NOT_PROVEN/OPEN؛ لا تعمم PASS مجموعتي Taunt على اختلاف عائلات التأثير. لم يتغير كود الإنتاج.

**Next P1:** mixed effect families؛ target disappearance؛ source/attacker departure؛ restricted RETRY؛ ثم natural `cancelledCpuAttacks` lifecycle وREMOVE_CARDS؛ SELECT_SUM permutation؛ ANNOUNCE_CARD parity؛ Terra Firma 14 prompts؛ 15 message flags؛ 651/648 provenance؛ external/device/release gates.

No #1014 created from CI #926. Main unchanged at `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 Open/Draft/Not merged; no Production deployment.



## M.33 — CI #929–#932: pinned-Core attacker departure under Taunt (2026-12-09)

Detailed reconciliation: AUDIT/RECONCILIATION_2026-12-09_CI929_CI932_ATTACKER_DEPARTURE.md. This is an evidence ledger update, not a new conversational audit point inferred from CI numbering.

### Baseline and diagnostic attempts
- CI [#929](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48282804451), run 48282804451, completed SUCCESS on docs-only head c16864bd917719476cc3618b01c2500b56f77013; the tested source/test commit remained 3c09db6140b92f4ba6bb5546b98b89caae66f1cc. Integration 167/167; all 19 substantive gates PASS. Artifact 16272462764, 1,309,610 bytes, SHA-256 8999e9108cd5d917cb2a5992b1b8174875b7c317523ab061cd568264571216af.
- Test-only commit 2a4b6730871916d4ee0d15f381c313d48be50967 added a real pinned-WASM attacker-departure test using original Taunt / Compulsory Evacuation Device scripts. CI [#930](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48285822494) FAILURE: Unit 867/867 and self-check PASS; integration 167/168. Failure: checking opponent hand card by def.name after MZONE → HAND. The hand is intentionally anonymized. This is an invalid fixture assumption, not a product defect.
- Test-only commit 3758cefe04398959ade737fd7f2993a9d37ae4a6 captured UID before movement. CI [#931](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48287684124) FAILURE: 167/168. The raw move observer captured the original UID, but the hidden hand projection did not preserve that UID. Again, this is a projection/observer mismatch, not evidence of a Core or production bug. Later quality gates were skipped on both #930 and #931 after integration failed.

### Corrected test and validated outcome
- Test-only commit 0f8178fe0013ff200044d09413d5b68bf328b73e switched to the raw MOVE event for the pre-captured UID and asserted mzone → hand. It further requires that the remaining CPU attacker is both listed in the next BattleCmd and chosen by the CPU.
- CI [#932](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48288074130), job 148247963306, completed SUCCESS on exact HEAD 0f8178fe0013ff200044d09413d5b68bf328b73e. Integration 168/168, 0 fail/cancelled/skipped; the test line "Taunt keeps its mandatory target restriction when the selected CPU attacker leaves MZONE" passed. All 19 substantive quality-gate steps succeeded.
- Unit 867/867; self-check PASS; Fuzz 100/100; CPU benchmark 100/100; Production build PASS; Deck-top browser PASS; DeckEditor desktop/mobile PASS; image loader PASS; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep PASS; manifest and 94-type / 15-review-flag message matrix PASS; artifact upload PASS.
- Fuzz: 71,639 prompts/responses; 0 unanswered/rejected/guard surrender; 100/100 completed; 0 BattleCmd no-progress; maximum repeated BattleCmd prompt count 1; 71,739 field/chain snapshots / 0 normalized mismatch; 7,247 UID checks / 0 mismatch; 2,948,806 projected-card checks / 0 field mismatch; 651 raw unique card codes. Seven unfinished chain sessions occurred only after terminal WIN; zero after other termination.
- CPU benchmark: 50 valid mirrored pairs, 100 duels; Hard 79 wins / 21 losses, Normal 21 / 79, no draws or rejected responses. Depth-1 heuristic benchmark only, not optimal-play evidence.
- Artifact 16276061823, 1,309,590 bytes, SHA-256 7cba1ade197eae5a42e718c80c614e68b4d718a4bc0117f67b56722e000c7e18.
- The test establishes only this ordering: one CPU attacker declares; original Compulsory sends that attacker MZONE → HAND; Core re-prompts with the remaining attacker; CPU selects it; the original Taunt restriction remains limited to Feral Imp, excluding Blue-Eyes. No production source, script or card data changed in this sequence.

### Still open / guardrails
- Restricted-target RETRY and legal recovery remains OPEN. A forced invalid response must be explicitly classified as adapter-rejection-path injection, not a natural legal choice or live exploit.
- Natural Hint 549 cancellation → same-turn MZONE leave/return remains NOT_RUN / NOT_PROVEN; seeded-marker re-entry is distinct evidence. Isolated REMOVE_CARDS cleanup assertion remains OPEN unless proven covered elsewhere.
- SELECT_SUM order/permutation; ANNOUNCE_CARD exhaustive opcode parity; Terra Firma 14 prompt origin; 15 message review flags; Fuzz 651 vs manifest 648 provenance; public STUN/TURN/NAT; Production providers; Android/WebView; offline; RTL/accessibility; sustained performance and release evidence remain OPEN.
- Manifest remains 3,208 catalogue IDs / 3,343 CDB rows / 2,683 Lua scripts / 3,183 exact matches / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source-image refs / 0 runtime art refs / 3 local matches. 94 message types / 15 review_required are a review queue, not a count of confirmed defects.
- Local relay proof does not establish public NAT traversal or Production relay/provider readiness. CPU benchmark is not proof of optimal play.
- PR #2 remains Open/Draft/Not merged; main dea523b07dc69c222358606f8c5887d98094d956 unchanged. No merge or Production deployment. CI numbers do not create audit-point numbers.


## M.34 — CI #933: adapter-injected restricted Taunt target RETRY and legal fallback (2026-12-09)

Detailed evidence: AUDIT/RECONCILIATION_2026-12-09_CI933_RESTRICTED_TARGET_RETRY.md. This is a test-evidence reconciliation, not a new audit-point number derived from CI #933.

- CI #933, run ID 48289715921, job 148253661272, completed SUCCESS on exact source/test HEAD 555834fadf79f00a03cc8f0ead021b2c846e864c. Run URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48289715921
- Commit 555834fadf79f00a03cc8f0ead021b2c846e864c changed tests/integration/ocgcore.test.ts only. No production source, card Lua, CDB, workflow or main code changed.
- Added test title: adapter-injected invalid Taunt target response exercises Core RETRY and legal recovery. It verifies the pinned original Taunt script (passcode 90740329) and a real pinned-Core SELECT_CARD hint-549 target prompt containing only Feral Imp; Blue-Eyes White Dragon is unrelated and excluded.
- The adapter's normal response was observed as SELECT_CARD [0]. The test then deliberately injected SELECT_CARD [999] through the adapter exchange callback. This is explicitly a test-only adapter-response fault injection. It is not an ordinary player-legal response, a naturally occurring player action, or evidence of a live exploit.
- Core rejected the injected invalid index and re-prompted. OcgDuel reported exactly SELECT_CARD#1. On retry, the legal fallback response was SELECT_CARD [0], the restricted list again contained only Feral Imp, and Battle Ox attacked Feral Imp. Blue-Eyes remained on the field.
- Classification: **PASS — adapter-injected Core RETRY/re-prompt/legal fallback path for this specific restricted-target prompt**. Do not describe this as a naturally occurring legal in-game RETRY. Natural restricted-target RETRY remains **NOT_PROVEN** until a valid Core-generated scenario is found.
- Integration: 169/169 PASS, 0 fail/cancelled/skipped. Unit: 867/867 PASS. Self-check PASS. The new integration line passed in 92.58557 ms. All 19 substantive quality-gate steps succeeded.
- Fuzz: 100/100 completed; 71,639 prompts/responses; zero unanswered/rejected/guard surrender; zero BattleCmd no-progress; maximum repeated BattleCmd prompt count 1; 71,739 field/chain snapshots with zero normalized mismatch; 7,247 UID move checks with zero mismatch; 2,948,806 projected-card checks with zero field mismatch; 651 raw unique observed codes. Seven unfinished chain sessions were only after terminal WIN; none after another termination.
- CPU benchmark: 50 valid mirrored pairs / 100 duels; Hard 79 wins / 21 losses; Normal 21 / 79; zero draws and rejected responses. Depth-1 heuristic only, not optimal-play proof.
- Production build, Deck-top browser, DeckEditor desktop/mobile browser, real Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest generation, 94-type OCGCore message matrix / 15 handler-review flags, and artifact upload all PASS.
- Artifact 16276795769, 1,309,616 bytes, SHA-256 e066994a826138beba74ebfe2580759ac6cfb904e455001cb31d25ffc737b847.
- Existing limitations remain: Fuzz raw unique code count 651 vs manifest fuzz-observed 648 is an unresolved provenance difference; the latest reconciled manifest snapshot remains 3,208 catalogue IDs / 3,343 CDB rows / 2,683 Lua / 3,183 exact passcode matches / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source image refs / 0 runtime art refs / 3 local image matches. Message review flags are not confirmed bug counts.
- Local relay proof is not public STUN/TURN/NAT or Production-provider evidence. Android/WebView, physical device, offline, RTL/accessibility, sustained profiling, DeckEditor delete, Import/Export, all routes and mutable Settings are not closed.
- PR #2 remains Open / Draft / Not merged; main remains dea523b07dc69c222358606f8c5887d98094d956. No merge, main change, production deployment or production-code modification.

### Next
1. Natural cancelledCpuAttacks Hint 549 cancellation → same-turn MZONE leave/return, keeping the existing seeded-marker re-entry evidence separate.
2. A separately established real-Core REMOVE_CARDS path and an isolated marker-cleanup assertion.
3. Natural restricted-target RETRY remains NOT_PROVEN; the adapter-injected path above is a separate bounded PASS.
4. SELECT_SUM Core pointer/order permutation.
5. ANNOUNCE_CARD exhaustive opcode parity and information-policy review.
6. Terra Firma prompt-origin, message flags and Fuzz/manifest provenance.
7. Public networking, provider, Android/device, offline, RTL/accessibility, performance and release gates.


## M.35 — CI #934–#939: natural Hint 549 cancellation and same-turn MZONE leave/return (2026-12-09)

Detailed evidence: AUDIT/RECONCILIATION_2026-12-09_CI934_CI939_NATURAL_CANCELLED_ATTACKER.md. This entry records one bounded natural Core lifecycle and retains all diagnostic failures; it does not infer an audit-point number from CI numbering.

### Final PASS — CI #939
- CI [#939](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48294166601), run 48294166601, job 148269070427, SUCCESS on exact test HEAD f1639c9b860c80b78d3c67e7ca24879370e97767.
- New test "a natural Hint 549 cancellation marker is cleared by same-turn MZONE leave and return" passed (99.516833 ms); integration 170/170, zero fail/cancelled/skipped. Unit 867/867; self-check PASS; all 19 substantive quality gates PASS.
- Test-only commit changed tests/integration/ocgcore.test.ts only. No production source, original Lua scripts, CDB, workflow, main, or deployed asset changed.
- Original pinned Taunt is used to restrict the CPU's real hint-549 target list to Blue-Eyes White Dragon while Feral Imp remains an attractive but disallowed decoy. CPU Battle Ox reaches the actual hint-549 Core target prompt; Core candidate list is only Blue-Eyes and can_cancel=true; CPU naturally returns SELECT_CARD with indicies=null. No bad index injection and no manually seeded cancelledCpuAttacks marker.
- Once Core accepts the natural cancellation, marker existence is asserted before M2. Pot of Greed opens a chain window in M2. For the return path only, the test temporarily replaces Compulsory Evacuation Device's Lua in the in-memory bundle with a dedicated script that sends Battle Ox MZONE to HAND and SpecialSummons it back face-up Attack. This is explicitly not the original Compulsory effect and is not written to production bundle/assets.
- The two emitted MOVE events must carry the same physical UID and have exact order MZONE to HAND then HAND to MZONE. Marker is cleared on the leave/re-entry path; the turn before cancellation equals the turn after return. Rejected responses = 0.
- Classification: **PASS — natural Core-accepted Hint 549 cancellation marker creation plus same-turn MZONE departure and return clears that marker**. This test does not itself assert the returned attacker is offered for a second attack; the seeded-marker re-entry test remains separate evidence for re-entry eligibility. REMOVE_CARDS cleanup remains open.

### Diagnostic attempts retained
- CI #934, run 48291752948, test commit d10ba4b9460aa704d3d972eae7fac9c34e1edf5f, FAILURE: unrestricted fixture omitted Taunt; CPU filtered out losing attack before Core could issue hint 549. Fixture-design issue, not product defect.
- CI #935, run 48292254099, commit 9dce63eb7379607f7488540db1f141175de6b420, FAILURE: original Taunt added, but test forced TO_BP once before its activation chain. Chain resolution returned CPU to M1; CPU chose Pot of Greed. No hint549 prompt.
- CI #936, run 48292762563, commit 5f037a891b9c0636a052c52f069392b082462d9d, FAILURE: added focused CPU BattleCmd/SELECT_CARD diagnostics; no matching CPU BattleCmd or hint549 prompt was observed.
- CI #937, run 48293153898, commit 1bfe791d40ec4fe03b7ee5e2833ab5ffb5aa2c98, FAILURE: raw trace showed Taunt human target selection as SELECT_CARD hint 514, then another CPU SELECT_IDLECMD in M1; Pot remained available and no hint549 prompt arrived. This identified the phase re-entry defect in the test fixture.
- CI #938, run 48293704977, commit b1be59e004edb623e13b05c40294a5125897daaf, FAILURE: enum-labeled diagnostics did not yet re-enter Battle Phase after Taunt chain resolution.
- CI #939, run 48294166601, commit f1639c9b860c80b78d3c67e7ca24879370e97767, SUCCESS: force TO_BP again if Taunt's chain returns Core to M1; stop doing so after M2. Natural hint549 cancellation and same-turn marker cleanup then passed.
- All six commits altered only tests/integration/ocgcore.test.ts. Failures were fixture orchestration/diagnostic failures; they do not establish a production engine bug. Preserve their chronology.

### Quality details on #939
- Fuzz 100/100 completed; 71,639 prompts/responses; zero unanswered/rejected/guard surrender; zero BattleCmd no-progress; maximum identical repeated BattleCmd prompt count 1; 71,739 field/chain snapshots / zero normalized mismatch; 7,247 UID move checks / zero mismatch; 2,948,806 projected-card checks / zero field mismatch; 651 raw unique observed codes; seven unclosed chain sessions occurred only after terminal WIN.
- CPU benchmark: 50 mirrored pairs / 100 duels; Hard 79 wins / 21 losses; Normal 21 / 79; zero draws/rejected responses. Depth-1 heuristic, not a proof of optimal play.
- Production build, Deck-top, DeckEditor desktop/mobile, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, 94-type OCGCore message matrix / 15 handler-review flags, and artifact upload all PASS.
- Artifact 16278869824; 1,309,596 bytes; SHA-256 b26f552a789de135fff96cd5846c81d4fce0ebb765527309c7dfa837cd6d01cf.
- 651 raw Fuzz observed codes vs manifest Fuzz-observed 648 remains a provenance mismatch. Last reconciled manifest: 3,208 catalogue IDs / 3,343 CDB rows / 2,683 Lua / 3,183 exact matches / 16 name-only / 9 unavailable / Arabic gaps 11+7 / 775 source art refs / 0 runtime art refs / 3 local image matches. Review flags are not confirmed defects.
- Local networking is not proof of public STUN/TURN/NAT or production provider readiness. Android/WebView, device, offline, RTL/accessibility, sustained performance, DeckEditor Delete/Import/Export, all routes and mutable Settings remain NOT_RUN/incomplete.

### Remaining work
1. Establish an actual pinned-Core REMOVE_CARDS emission path and add an isolated cancelledCpuAttacks cleanup assertion. No synthetic message injection or static-only PASS.
2. SELECT_SUM pointer/order permutation differential.
3. ANNOUNCE_CARD exhaustive opcode parity / opponent-information policy.
4. Terra Firma 14 prompt origin; 15 message review flags; Fuzz 651/manifest 648 provenance.
5. External networking/provider, Android/device, offline, accessibility, performance and release evidence.
6. Keep natural restricted-target RETRY distinct from the adapter-injected #933 PASS; natural legal-player-triggered retry remains NOT_PROVEN.

PR #2 remains Open/Draft/Not merged; main dea523b07dc69c222358606f8c5887d98094d956 unchanged. No production change, main modification or Production deployment. Workflow concurrency remains cancel-in-progress; freeze branch during each CI.


## M.36 — CI #943: real REMOVE_CARDS clears a naturally created cancellation marker (2026-12-09)

- [CI #943](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48298168418), Run ID 48298168418, Job 148282984683, completed SUCCESS on exact test HEAD 70fb616ecb6a2a4380c65da0a04e5f520483b88e.
- New test: real Core REMOVE_CARDS message clears a naturally cancelled CPU attacker marker. Runtime 83.211016 ms. It uses original pinned Taunt and a natural CPU Hint 549 null-index cancellation; it verifies the marker exists before M2 and before removal.
- The test opens a real M2 chain with Pot of Greed, then activates a test-only in-memory Lua carrier which calls Duel.RemoveCards on the cancelled Battle Ox. This is not the official Compulsory Evacuation Device effect and is not written to production assets.
- Raw Core messages are observed at duel.update before the original adapter handler runs. Exactly one real REMOVE_CARDS is observed; payload identifies controller 1 / MZONE / exact sequence / face-up Attack position. Marker and physical attacker are present before application and both are absent after application. Same turn; rejected responses = 0.
- CI #943 Unit 867/867 and OCGCore Integration 171/171 PASS; self-check PASS; all 19 substantive quality gates PASS, including Fuzz, CPU benchmark, production build, browser, local networking, manifest, message matrix and artifact upload.
- Artifact 16281776907, 1,309,556 bytes, SHA-256 f1e67139f9e42682e652c0aa66b67db06a2d748a9906af8f7e6bcd93f3754227.
- CI #942 is retained as a fixture/observer failure: integration 170/171; the test saw zero REMOVE_CARDS because it observed the prompt exchange callback rather than duel.update. CI #943 fixes the observer boundary; this does not establish a production defect.
- Classification: **PASS — isolated REMOVE_CARDS cleanup after a naturally created Hint 549 cancellation**. Does not prove return/re-entry after REMOVE_CARDS, another attack offer, all payload variants, or all cancelledCpuAttacks/MUST_ATTACK_MONSTER cases.
- Detailed evidence: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md.
- No production source, official Lua, CDB, workflow, main or deployed asset changed. PR #2 remains Open/Draft/Not merged; main unchanged. CI #943 is not a conversational audit-point number and does not create #1014.

### Rebased overall baseline and next sequence

The post-#1013 work is now evidenced through CI #943, but the historical audit-point range remains only partially reconstructable. #964's historical Fuzz #837 result remains 81 duels/incomplete; #968 diagnostics are already implemented; #955/#963 Ritual SELECT_SUM cases are partly runtime-proven; ANNOUNCE_CARD parity remains partial; #978 remains UNRECONSTRUCTED; #1013 is documentation-only. Keep these distinct from CI/commit/Phase numbering. The next sequence is remaining natural MUST_ATTACK_MONSTER/Core RETRY boundaries → SELECT_SUM pointer/order differential → ANNOUNCE_CARD opcode parity → Terra Firma prompt origin → message/data provenance → app/browser and external/device/release gates. See the CI #943 report and updated NEXT_STEPS.md.


## M.37 — CI #943 revalidates existing SELECT_SUM and ANNOUNCE_CARD fixtures (2026-12-09)

- CI #943's complete pinned OCGCore integration suite passed 171/171 on d50effc564209f98371c67f6bba11183aeaf7b93; the raw Actions log explicitly records the three existing SELECT_SUM fixtures as PASS: Puppet Magic exact Level sum (53.907990 ms), Ritual Raven packed dual-value Level (67.281620 ms), and Black Luster Ritual select_max (61.971645 ms).
- The same log records CPU D.D. Designator ANNOUNCE_CARD non-Extra filter PASS (59.562021 ms), human D.D. Designator legal-only menu PASS (74.182186 ms), and CPU Prohibition ANNOUNCE_CARD PASS (60.135521 ms).
- This is current revalidation of existing tests for #955/#963 and #949–#954/#960–#962. It does not close SELECT_SUM Core pointer/order permutation, live selects_must (no bundled official path identified), the unproven low-half-zero/high-half-positive official case, or exhaustive ANNOUNCE_CARD opcode parity/information-policy review.
- #964 historical Fuzz #837 remains 81 duels/incomplete; CI #943 Fuzz is a separate current gate. #978 remains UNRECONSTRUCTED; #1013 remains documentation-only. No one-to-one reconstruction is claimed for all points #964–#1013.
- This is an evidence update, not a new conversational audit point. No #1014 is created.
- Full run evidence: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md, including this revalidation addendum.


## M.38 — CI #945 full revalidation and P0 route-acceptance priority correction (2026-12-09)

- CI #945 / run 48347481651 / job 148458579909 SUCCESS on branch HEAD 2239b008ff3cefc5eea77d1b6a4f70ed1cc4b084. Unit 867/867, integration 171/171, self-check and all 19 substantive gates PASS.
- It re-ran REMOVE_CARDS natural cancellation (80.895198 ms), Puppet Magic SELECT_SUM (58.515835 ms), Ritual Raven packed dual-value SELECT_SUM (64.813206 ms), Black Luster Ritual select_max (48.785380 ms), CPU/human D.D. Designator ANNOUNCE_CARD and CPU Prohibition ANNOUNCE_CARD. DeckEditor browser and Deck-top browser also passed.
- CI #944 was cancelled by cancel-in-progress after the branch advanced to the follow-up documentation commit; it is not a product/test failure. CI #945 is the full successful run on the resulting branch HEAD.
- DeckEditor browser coverage currently includes 25 assertions: Title/Setup entry and Back, create/add/remove/save/rename/reopen/reload/discard, banlist, mobile six-card grid and vertical scrolling. Deck-top browser is 12/12. Still untested: every screen route (Multiplayer/Watch/Debug/Duel back-forward), DeckEditor delete/import/export, Settings preference mutation/persistence, and complete route matrix.
- **Priority correction:** P0 is to complete application route/DeckEditor/Settings browser acceptance, because the user's previously reported inaccessible pages/editor complaint is not fully closed by the existing 25 + 12 browser assertions. Then P1 SELECT_SUM #955/#963 Core pointer-order differential, remaining MUST_ATTACK natural cases, ANNOUNCE_CARD opcode parity, Terra Firma, message/data/security and external/device/release gates. See NEXT_STEPS.md.
- #964 historical Fuzz #837 remains 81/100 incomplete; #968 diagnostics already implemented; #978 UNRECONSTRUCTED; #1013 documentation-only. No #1014 is created.
- PR #2 Open/Draft/Not merged; main unchanged. No merge or Production deployment.


## M.39 — Latest verified update — P0 browser acceptance / CI #949 (2026-12-09)

- **P0 browser acceptance passed** on tested code/test commit `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`; full CI #949 run `48366462087`, job `148526640471`, SUCCESS.
- App routes, Settings and Duel acceptance: **24/24 PASS**. This includes Title/Setup browser history, Watch, Multiplayer guest modal without room creation, DeckEditor from Title and Setup, Debug shortcut, six Settings preferences and reload persistence, two actual OCG DuelScene entries, Escape/Resume/Quit cleanup and zero page errors.
- DeckEditor IO acceptance: **17/17 PASS**. YDK/YDKE/share-link imports, invalid and oversized text/file rejection, exact clipboard exports, downloaded YDK content, deck deletion and reload persistence.
- Existing DeckEditor desktop/mobile and Deck-top browser regressions passed again. Phaser card-image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, manifest, message matrix and artifact upload also passed.
- Artifact `16315522345`, 2,399,925 bytes, SHA-256 `7d5c1da9a27127ac555d08b828f459e6d11e85add0a0f9e665efb94bddef4dc7`. Full report: `AUDIT/RECONCILIATION_2026-12-09_P0_BROWSER_ACCEPTANCE_CI949.md`.
- CI #947 and #948 exposed two test-harness issues (modal intercept; immediate clipboard read). Both were corrected in test code; CI #949 is the full successful confirmation. No product defect was established by those earlier failures.
- P0 browser acceptance is now verified; this does not replace physical Android/WebView, accessibility/RTL, external NAT/TURN or release testing. Next priority is P1 SELECT_SUM #955/#963 pointer/order differential, preserving the requirement for a real pinned-Core mismatch before any production change.
- PR #2 remains Open/Draft/Not merged; main unchanged; no Production deployment. No new audit point #1014 is created.


## M.40 — CI #952: full revalidation of the consolidated roadmap HEAD (2026-12-09)

- [CI #952](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48399400627), run `48399400627`, job `148644615240`, SUCCESS on doc HEAD `c06e9478e7b4f1ea711adbdabbfadad62098af5d`; source/test HEAD remains `0b239393d34b50bada86b48c74e57d5337d02312`.
- Unit 869/869; OCGCore Integration 171/171; Fuzz 100/100 (71,639 prompts/responses, 0 rejected/unanswered, 71,739 snapshots, 7,247 UID checks, 2,948,806 projected-card checks, zero mismatch gates); CPU 100/100, Hard 79–21, Normal 21–79, depth-1 heuristic; build PASS.
- Browser route/Settings/Duel 24/24; DeckEditor IO 17/17; Deck-top 12/12; DeckEditor desktop/mobile; image loader 9/9; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep 39/39.
- Manifest: 3,208 IDs; 3,343 CDB rows; 2,683 scripts; 3,183 exact CDB; 16 name-only; 9 unavailable; Arabic gaps 11 and 7 no-passcode records; 775 source image refs; 0 runtime refs; 3 local matches; Fuzz-observed 648. Matrix 94 types / 15 review flags.
- Artifact `16332458243` / 2,601,830 bytes / SHA-256 `b0a42eca86ce1081ed3e726364b20ddaa61d97bad9776bc2736b2ab2872d4e75`.
- This is evidence for the current CI execution, not a new audit point. #964/CI #837 remains 81/100 incomplete; #978 UNRECONSTRUCTED; #1013 documentation-only; no #1014.
- The authoritative roadmap is `NEXT_STEPS.md`; it records the open Core differentials and later CPU/UI/media/Offline/mobile/performance/comparative work with explicit acceptance criteria and boundaries.


## M.41 — CI #992 and SELECT_SUM Diagnostic Run 27 (2026-12-10)

- [CI #992](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48544708806), run `48544708806`, job `149145656324`: **SUCCESS** on exact code/test HEAD `9f4507f5870de254291651bda470bd79f19558c9`. The current branch tip at the time of this audit was documentation-only descendant `87ff2c8a304de1520a754396b0d5e6edd29522e2`; later commits in this reconciliation are also documentation-only.
- Production source baseline `0b239393d34b50bada86b48c74e57d5337d02312` remains unchanged.
- Unit 869/869; OCGCore integration 172 PASS, with one diagnostic test intentionally skipped in the general gate and run separately; Fuzz 100/100; CPU 100/100; Production build PASS; Deck-top 12/12; Routes/Settings/Duel 24/24; DeckEditor IO 17/17; image loader 9/9; DeckEditor desktop/mobile PASS; local Worker/Relay/WebRTC/PrivateRoom/Lockstep PASS.
- Fuzz: 71,639 Prompt/Response; zero rejected/unanswered; 71,739 snapshots; 7,247 UID checks; 2,948,806 projected-card checks without recorded mismatch; 651 raw observed codes. CPU: 50 mirrored pairs, Hard 79–21, Normal 21–79, depth-1 heuristic only.
- Artifact `16404818802`, 2,612,953 bytes, SHA-256 `e7475c5c47330674da408afb8b537d931e87d1325e174ff409451c2271872b08`.
- [SELECT_SUM Diagnostic Run 27](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48544708815): **SUCCESS** on the same tested HEAD. Two real Puppet Magic duels used different candidate orderings; Core precheck, processor pre-sort and final prompt order matched in both. No pointer/order inversion or Core/Adapter/CPU/Lockstep mismatch was demonstrated. Legal CPU responses 4+2 and 3+3 were accepted; the only RETRY was the deliberately invalid negative control. Classification remains **PARTIAL / NOT_PROVEN**.
- MUST_ATTACK Staunch Defender target-disappearance/phase-exit remains **BOUNDED_PASS** for its exact scenario only; this does not close other effect sources, mixed groups, Replay, attacker departure or natural restricted-target RETRY.
- Remaining work: SELECT_SUM mixed-zone/controller/mandatory-group; ANNOUNCE_CARD parity; Terra Firma prompt origin; 15 message review flags; 651/648 Fuzz/manifest provenance; CDB/Arabic/art; relay trust/security; public NAT/TURN; Android/WebView; Offline/local resources; privacy/performance/release.
- Historical audit points remain separate from CI runs and commits. #964 / CI #837 remains 81/100 incomplete; #978 remains UNRECONSTRUCTED; #1013 is documentation-only. No #1014 is inferred.
- PR #2 remains Open/Draft/Not merged; `main` unchanged; no merge or Production deployment.


## M.42 — SELECT_SUM Mixed Zone bounded pass and CI #1004 full revalidation (2026-12-10)

- [CI #1004](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988627), Run `48571988627`, Job `149242299555`, **SUCCESS** on tested HEAD `ae97204636293a391faee5ae5ead3f62373ad6df`; all 24 workflow steps succeeded.
- Unit 869/869; OCGCore/Duel integration 172 PASS + 1 trace-only SKIP; seeded Fuzz 100/100 with 71,639 prompts/responses, zero rejected/unanswered, 71,739 snapshots, 7,247 UID identity checks, 2,948,806 projected-card checks, zero field or chain snapshot mismatches; CPU 100/100, Hard 79–21 vs Normal 21–79, one-ply only; production build PASS; Deck-top 12/12; routes 24/24; DeckEditor IO 17/17; desktop/mobile 25 scenarios; image loader 9/9; local Worker/Relay/WebRTC/PrivateRoom/Lockstep 39/39.
- Preserve ancillary trace facts: 651 fuzz-observed card codes vs 648 manifest; 28 raw chain-snapshot count differences without a mismatch; seven chain sessions with no standalone CHAIN_END, all after a terminal WIN. These remain reconciliation tasks.
- Manifest: 3,208 IDs, 3,343 CDB rows, 2,683 Lua scripts, 3,183 exact CDB matches, 16 name-only, 9 unavailable; Arabic 11 missing plus 7 records without passcode; 775 source image refs, 0 runtime image refs, 3 local matches. Message matrix: 94 types, 21 prompt cases, 57 duel update cases, 13 answer branches, 15 review_required flags.
- [SELECT_SUM Diagnostic Run #39](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988804) SUCCESS with strict JSON artifact. Two original Tokusano Shinkyojin mixed-zone duels exposed candidate levels 4,8,3,3; production `cpuChoice` selected only the three intended monsters (4+3+3=10), preserved the unselected Level-8 Blue-Eyes, and achieved Core ACCEPT / Adapter accepted / CPU accepted / Lockstep accepted / zero Mixed Zone RETRY / chain ended in both cases. Classification is **MIXED_ZONE_BOUNDED_PASS** for these two cases only. It does not close SELECT_SUM; overall remains **PARTIAL / NOT_PROVEN**. Detailed report: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`.
- Run #39 artifact `16417921233`; extracted JSON SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`. CI #1004 artifact `16419070419`, 2,611,346 bytes, SHA-256 `e3189cdaba700e7759a2d1d3cc92435ccdd77fe9fa85f84c9d4f0f2a46dc70d2`.
- CI #1002 previously captured one uncaught browser error `Cannot read properties of undefined (reading 'video_id')`. Browser test now preserves error stack/name/message/URL. On CI #1004 the same app routes completed 24/24 with `pageErrors: []`; no production music changes occurred. The two unguarded `getVideoData().video_id` reads in `src/app/music.ts` are a plausible but unconfirmed candidate; no fix is claimed.
- Production source baseline `0b239393d34b50bada86b48c74e57d5337d02312` unchanged. No changes to Core/C++, official Lua, CDB, rules or CPU production policy.
- Remaining scope: authentic SELECT_SUM mixed-controller or mandatory-group script; full SELECT_SUM order matrix; remaining MUST_ATTACK natural lifecycle; ANNOUNCE_CARD/Terra Firma; 15 message review flags; Fuzz/card/CDB/Arabic/art reconciliation; public network trust/NAT/TURN; Android/WebView; Offline; security/privacy/performance/release.
- Historical boundaries: #964 / CI #837 remains 81/100 incomplete; #978 remains UNRECONSTRUCTED; #1013 is documentation-only. This M.42 does not infer #1014. PR #2 remains Open/Draft/Not merged; main unchanged.


## M.42 final verification addendum — CI #1007 / Diagnostic Run #42

## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.


## M.42 verification addendum — CI #1010 / Diagnostic Run #45

## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.


## M.43 — Authentic Benghalancer Link-value SELECT_SUM path (14 December 2026)

Tested HEAD: `14ef24853dcf4d44e778e12cd66fc861b103614e`.

- [CI #1199](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420) passed 24/24; unit 869/869; integration 187 passed, 0 failed, 3 skipped; real-Core fuzz 100/100; CPU benchmark, production build, browser, DeckEditor IO, image loader and local networking passed.
- New real-Core test `tests/integration/ocgcore-select-sum-link-value.test.ts` executes the original Benghalancer (73345237) script. Link Summon uses Sunavalon Melias Link-3 + Sunseed Genius Loci; original Dark Hole sends Benghalancer to the Graveyard; its original `SelectWithSumEqual(Card.GetLink,4,2,4)` emits SELECT_SUM amount4/min2/max4 with Melias Link-3 + Sunavalon Dryas Link-1 candidates. Hard CPU, Adapter and Lockstep accept both indices; Core accepts with zero RETRY; both materials are banished and Benghalancer is revived.
- [Diagnostic #234](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409) passed 15/15 and 3/3 focused pinned-Core tests. Artifacts: CI #16703215088 (2,629,072 bytes, SHA-256 `dbd1029370dc7d32fff021fbd13c8a062105473303e9a9858ad0abed90b71b48`); Diagnostic #16702133739 (4,007 bytes, SHA-256 `44d3f85dcaac17a6ea1fdb89f32b5dbaac1b81cca4e515ec2d637a31afcc5a6c`).
- The intermediate #1191–#1198 attempts are preserved in the project-control run ledger and classified as test-fixture/source-matcher/routing or superseded-run outcomes; no production defect was established.
- This proves one additional official exact Link-value sum path, not universal SELECT_SUM parity. Mandatory, cross-controller, zero-contribution and exhaustive pointer/zone behavior remain unproven. Fafnir remains NOT_RUNTIME_PROVEN due four missing original pinned CDB rows.
- Next candidate: original Protectcode Talker Link-value sum-3 Graveyard effect, only after verifying its required pinned CDB rows. No production or data changes; main untouched; PR #2 Open / Draft / Not merged.


## Current checkpoint — CI #1218 / Diagnostic #253 / Spacetime Transcendence (14 December 2026)

- [CI #1218](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834165) passed 24/24 on exact tested HEAD `f028654ff1ae819d5c31f0b87eeb224b77f6e919`; unit 869 passed/0 failed; integration 191 passed/0 failed/3 skipped. Real-Core fuzz 100/100 and 71,639 prompts/responses, zero rejected/unanswered, no UID/field-state/chain-snapshot mismatches; 28 raw chain-history count differences separately tracked. CPU 50/50 mirrored pairs, Hard 79/21, Normal 21/79. Production build, browser, DeckEditor, image loader and local networking passed.
- [Diagnostic #253](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834252) passed 15/15 and 5/5 focused tests. Original Spacetime Transcendence 39041729 emitted Level4 ANNOUNCE_NUMBER and SELECT_SUM amount4/min2/no mandatory. Gallim 43332022 and Stauriko 48411996 (both Level2 Dinosaurs) selected from controller GY; CPU, Adapter and Lockstep accepted; Core retryCount0; costs left GY; Spell HAND→SZONE→GY; Stego 20568404 Special Summoned from Hand.
- Pinned helper caveat: `aux.SpElimFilter(c,true)` means GY materials in ordinary state and MZONE materials when Spirit Elimination effect 69832741 applies. Only GY branch tested. No mixed-zone claim; no production script/CDB/WASM/Core changes.
- Intermediate CI #1212–#1217 / #247–#252 remain recorded as fixture/source-precondition/assertion/cancelled attempts, not production defects. Full report: `AUDIT/RECONCILIATION_2026-12-14_CI1212_CI1218_DIAGNOSTICS247_253_SPACETIME_TRANSCENDENCE.md`.
- Six bounded official SELECT_SUM paths proven; TASK-003 OPEN / FND-002 PARTIAL_NOT_PROVEN. Mandatory, same-prompt cross-controller, zero-contribution, MZONE/Spirit Elimination and universal parity remain open. Fafnir blocked by missing original CDB rows. Next: preflight MZONE branch or another caller, then TASK-005 15-message review. Main untouched; PR #2 Open/Draft/Not merged.


## Follow-up documentation validation — CI #1226 / Diagnostic #261 (14 December 2026)

- CI #1226 failed only because generated `OPEN_ITEMS.md` carried a stale source digest; the application quality job was skipped. The projection was corrected and a clean Project Control recheck remains needed.
- Diagnostic #261 passed 15/15 steps and five focused real-Core tests, repeating the same Spacetime Graveyard SELECT_SUM case with zero RETRY. It adds confirmation, not a new card scenario. [Run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817558).
- CI #1218 remains the last full application quality PASS on code/test HEAD `f028654ff1ae819d5c31f0b87eeb224b77f6e919`. Main untouched; PR #2 OPEN / DRAFT / NOT MERGED.

## Current correction — Monster Reborn / Flute gate, CI #1304 (18 December 2026)

- The earlier historical statement that these regressions had not yet run on #2 is superseded. Full quality gate #1304, run `50334672283`, passed on exact code/test SHA `4da379afae4f84eda1a12ec09b45f1af9c575a77`.
- Unit 874/874 PASS; integration 194 PASS / 0 FAIL / 3 SKIP. Explicit passing coverage: Monster Reborn Custom GX Limited one / GOAT Forbidden, Deck Editor one-copy acceptance / second-copy rejection, and real OCGCore Graveyard selection and Special Summon of Battle Ox after Monster Reborn activation. Flute/Lord of D./Blue-Eyes also passed on real Core.
- The remaining gates in #1304 passed. Later #2 commits through `d8c8fc6b...` are documentation/branch-cleanup only; compare shows no code/test/workflow/CDB/Lua/WASM change after the tested snapshot.
- Stage 0 is PASS for the tested Monster Reborn/Flute scope. The specific Monster Reborn scenario is not exhaustive of every possible target/negation/timing edge. See `AUDIT/RECONCILIATION_2026-12-18_MONSTER_REBORN_CI1304.md`.
- Main remains unchanged; PR #2 Open/Draft/Not merged.
## Current checkpoint — CI #1308 / local account bootstrap isolation (18 December 2026)

- Exact tested code/test SHA: `ea39170ce909ca9da512c7d2841359822d8b636a`; CI run `50354909464` — SUCCESS.
- `src/main.ts` no longer invokes `loadAccount()` during application boot. The Multiplayer Lobby continues to load the account as expected.
- Real Chromium route report: local `accountRequests` array empty and `pageErrors` empty across Boot/Title, Deck Editor and two Solo duels; separate Multiplayer recorder captured `/api/leaderboard` and `/api/me` only after entering Multiplayer.
- CI #1307 failure was caused by an incorrect test counter lifetime that included Multiplayer requests; #1308 separated local/online scopes and passed.
- Unit 874/874; integration 194 pass / 0 fail / 3 skip; 100 seeded OCGCore fuzz duels and CPU benchmark 100 duels/50 mirrored pairs; production build and all browser/local networking/manifest/matrix gates passed.
- This closes only the account-startup request. GTM, Google Fonts, Sentry, remote art/media, and full network-denial/cold-offline tests remain open. Phase 1 remains IN_PROGRESS. Main unchanged; PR #2 Open/Draft/Not merged.
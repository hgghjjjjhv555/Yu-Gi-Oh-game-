# Latest checkpoint — Project Control synchronization pending post-sync CI (12 December 2026)

The latest full application gate is [CI #1134](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483), and the latest targeted SELECT_SUM check is [Diagnostic #169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517). Both passed on exact tested HEAD `3275094111c9df83c76da0f65565ee3885d6972d` (24/24 and 15/15 workflow steps, respectively).

The canonical Project Control registry has now been refreshed with six verified runs (#1132/#165, #1133/#168 and #1134/#169), bringing `runs.jsonl` to 108 records. `state.json` now records the real branch and main heads and the latest full/diagnostic run pair. TASK-003 remains OPEN; FND-002 remains PARTIAL_NOT_PROVEN; TASK-002 is separate and unchanged. The five generated status/mindmap views have been recomputed from the canonical sources.

**Immediate gate before returning to engine work:** run a new CI against the synchronization commit and inspect the Project Control validator, source-scope detector and generated-view checks. CI #1134's Project Control jobs passed on the pre-sync source set and cannot substitute for this post-sync validation. After that passes, resume TASK-002's bounded natural MUST_ATTACK lifecycle search; keep TASK-003's remaining official SELECT_SUM caller/edge work separate.

No production code, Lua, CDB, WASM or engine behavior changed. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No merge or deployment.

---

## Latest verified — CI #1133 / Diagnostic #168 (12 December 2026)

- Exact tested HEAD `ada78f92ccce426a80951d389fa25b052435480f`; [CI #1133](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070) passed 24/24 steps; unit 869/869; integration 181 PASS / 0 FAIL / 1 separate diagnostic SKIP; self-check 60 duels; fuzz 100/100 with zero rejected/unanswered responses.
- [Diagnostic #168](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068) passed 15/15 steps and 1/1 focused test; Puppet Magic permuted incomplete response caused Core RETRY then valid 3+3 acceptance; Tokusano mixed-zone retry counts 0/0; synthetic mandatory fixture remains API-contract-only.
- CI #1132 proved an authentic Prediction Ritual greater-sum caller (amount 9, select_max 1) with physical Hand/field candidates, Adapter/Lockstep acceptance, Tarotrei summon and material movement. The official mandatory list was empty.
- `TASK-003` remains OPEN; `FND-002` remains PARTIAL_NOT_PROVEN. No merge, production patch or deployment.

## Administrative synchronization still required

CI #1133's Project Control check was on the pre-sync registry. Update `tasks.json`, `state.json`, `findings.json`, `runs.jsonl`, regenerate the five views with `node scripts/project-control.mjs`, and validate the exact resulting commit before calling the registry current. Details: `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`.

## Latest verified checkpoint — Full CI #1132 / SELECT_SUM Diagnostic #165 (12 December 2026)

- Exact tested HEAD: `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`; [CI #1132](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987) passed 24/24 full quality steps; 869/869 unit tests; integration 181 PASS / 0 FAIL / 1 diagnostic SKIP. Project Control and source-scope gates passed.
- [Diagnostic #165](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998) passed 15/15 steps and 1/1 focused test; artifact `16615683252` (2,139 bytes; SHA-256 `d216d6f30de897b9d0f94119f1773d6aa4cfbc461218e7ff3c497fb3f38eb96e`).
- The original Prediction Ritual → Tarotrei greater-sum route reached real pinned-Core SELECT_SUM (amount 9, select_max=1), Adapter and Lockstep accepted the response, Tarotrei was summoned, selected materials reached Graveyard, and Core retries=0. The official prompt had no mandatory cards. The separate synthetic mandatory-list fixture remains API-contract-only.
- SELECT_SUM stays PARTIAL / NOT_PROVEN; TASK-003 remains OPEN. Full evidence: [reconciliation report](AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md).
- PR #2 remains Open / Draft / Not merged; main unchanged; no production patch or deployment.

## Immediate administrative step
1. Synchronize `project-control/tasks.json`, `state.json`, `findings.json`, and `runs.jsonl` with CI #1132 and Diagnostic #165.
2. Regenerate all five derived views using `node scripts/project-control.mjs`; do not hand-edit generated files.
3. Run `node scripts/project-control.mjs --check` and a docs-only CI validation on the new exact HEAD.
4. Keep TASK-003 / FND-002 open. Continue with official live caller reachability and remaining SELECT_SUM edge cases; keep synthetic mandatory evidence separate.
5. Keep TASK-002 / FND-001 on its own workstream. Do not infer MUST_ATTACK findings from Ritual tests.
6. After registry synchronization, proceed through the existing P1/P2 queue: ANNOUNCE_CARD/Terra Firma; message-handler review; card/CDB/Arabic/art provenance; relay trust and public NAT/TURN; physical Android/WebView; offline/local resources; privacy/performance/release gates. Do not skip or silently close these items.

> **Live status and active execution queue:** use [PROJECT_HUB.md](PROJECT_HUB.md) and [PROJECT_SNAPSHOT.md](PROJECT_SNAPSHOT.md). These are the current navigational/status views generated from the structured project-control records.
> This document preserves detailed and historical evidence. Sections labelled “current/latest” below refer to their own dated evidence baseline and are not automatically refreshed; consult the Snapshot before acting.

---

## Latest verified checkpoint — CI #1111 / project-control CI #1112 / SELECT_SUM Diagnostic #147 (11 December 2026)

- Latest fully validated code/test HEAD remains `58b336940dbf34cfc59c0e8e35f7a7c6232711d9`. [Full CI #1111](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48833411934) passed 24/24 steps: unit 869/869; OCGCore/Duel integration 178 PASS / 0 FAIL / 1 diagnostic SKIP (179 total); seeded OCGCore fuzz 100/100. [CI #1112](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48845578365) subsequently passed project-control validation and source-scope detection on documentation HEAD `0b5848929f998cc0f10fb6459a7647760b99fd64`; the full Node 24 application job was correctly skipped as documentation-only.
- [SELECT_SUM Diagnostic #147](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48845578392) passed 15/15 workflow steps and 1/1 focused test on exact HEAD `0b5848929f998cc0f10fb6459a7647760b99fd64`. Artifact `16556995576`, 2,109 bytes, ZIP SHA-256 `90c43e2840ad349c6892de69e9624ba504e8749f56c57a97c2c54fa2656bb64c`. Diagnostic #147 repeats the bounded SELECT_SUM natural/permuted and synthetic mandatory-list trace; overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
- CI #1111 artifact `16552080040`, 2,623,334 bytes, ZIP SHA-256 `a53d97899c2d5dc44eb6805cbc375052e7fbb47e083aa806dcf899e1ca387f27`; Diagnostic #146 artifact `16550386116`, 2,117 bytes, ZIP SHA-256 `522e564106c4179176948959256f3d7988ebf3ead98df4d3a8ec4e69cc368083`.
- CI #1111's test-only Terra Firma Gravity / Compulsory Evacuation Device case covers target departure after Core selected the restricted target: the Fusion Monster returned to the Extra Deck, the original hint-549 target prompt did not reopen, remaining attackers were not offered against the decoy, and no rejected response occurred. This is bounded NOT_REPRODUCED for that sequence only; TASK-002 remains IN_PROGRESS.
- The ledger includes CI #1100–#1112 and Diagnostics #135–#147, including failures and cancellations: 84 records. Historical records remain intact. The detailed #1111/#146 reconciliation and follow-up validation are in `AUDIT/RECONCILIATION_2026-12-11_CI1111_DIAGNOSTIC146_PROJECT_CONTROL_SYNC.md`.
- Historical migration remains `INITIAL_INDEX_ONLY`; no claim is made that every legacy audit/fix has been exhaustively migrated. The inbox remains intentionally empty.
- No production engine, official Lua, CDB, WASM or OCGCore source change; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged; no deployment.
- Next: continue bounded source-backed TASK-002, then TASK-003 SELECT_SUM edge coverage. Follow `project-control/tasks.json` and `PROJECT_SNAPSHOT.md` as the live queue.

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

# خطة تنفيذية تاريخية — CI #1060 / Diagnostic #95 — 11 ديسمبر 2026 (القائمة النشطة في project-control/tasks.json)

> هذه لقطة تاريخية عند CI #1060 / Diagnostic #95؛ قائمة العمل النشطة الآن هي `project-control/tasks.json` والملخص الحالي في `PROJECT_SNAPSHOT.md`. يحفظ هذا القسم تفاصيل الترتيب السابق كما سُجلت وقتها، ولا تعاد فتح الاختبارات المغلقة من دون سبب regression موثق.

## 0. أحدث خط أساس مثبت

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- Branch: `audit/engine-quality-roadmap-20261123`
- Latest tested HEAD: `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20`، واجتاز CI #1060 وDiagnostic #95.
- CI #1060: SUCCESS، 24/24 خطوة؛ Unit 869/869؛ Integration 174 PASS / 0 FAIL / 1 diagnostic SKIP من 175؛ Fuzz 100/100؛ CPU 100/100 و50 mirrored pairs؛ build/browser/local-network/coverage gates PASS.
- Diagnostic #95: SUCCESS؛ 15/15 workflow steps و1/1 diagnostic test؛ Artifact `16465990703`.
- CI artifact `16466565473`, SHA-256 `3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263`.
- Main `dea523b07dc69c222358606f8c5887d98094d956` دون تغيير. PR #2 Open / Draft / Not merged؛ لا deployment.
- لا تغييرات إنتاجية أو رسمية Lua/CDB/WASM/OCGCore في هذه الجولة؛ الإضافة اختبارية حصراً في `tests/integration/ocgcore.test.ts`.

## 1. الحالة المثبتة لعائلة MUST_ATTACK_MONSTER / cancelledCpuAttacks

### BOUNDED PASS — لا تكرر من دون سبب regression
- #926: نسختا Taunt أصليتان مستقلتان تحفظان الهدفين.
- #928: Taunt + Staunch Defender، وأهدافهما الأصلية المستقلة.
- #932: مغادرة مهاجم CPU من MZONE مع بقاء قيد Taunt في الحالة المحددة.
- #933: Adapter-injected invalid Taunt response أنتج Core RETRY ثم legal recovery؛ ليس natural player-triggered Core RETRY.
- #939: Hint 549 cancellation marker طبيعي، مهاجم يغادر MZONE ويعود في الدور نفسه، وإزالة العلامة في المسار المحدد.
- #943: Core REMOVE_CARDS حقيقي يزيل مهاجم CPU الملغى من الإسقاط ويزيل العلامة.
- #960: اختفاء هدف Staunch Defender الأصلي، ثم SELECT_BATTLECMD بلا مهاجم صالح مع to_m2/to_ep.
- **#1060 (الجديد):** نسختا Taunt + Staunch Defender معاً كـ3 مجموعات تأثير أصلية مستقلة. كل تأثير اختار هدفاً مختلفاً؛ Core عرض للمدافع بالضبط الأهداف الثلاثة، ولم يعرض Saggi كهدف؛ استمر Battle Phase وهاجم CPU الوحشان نحو هدف مسموح؛ لا rejected responses. هذا يغلق مجموعة الثلاث تأثيرات المحددة في الاختبار.

### ما بقي مفتوحاً
- اختفاء مصدر التأثير قبل/خلال attack replay أو chain resolution؛ اختفاء الهدف أثناء انتظار SELECT_BATTLECMD أو قبل تأكيد الهجوم؛ تداخل source departure وattacker departure.
- natural Core-generated restricted-target RETRY لم يثبت حتى الآن. لا تصف RETRY محقوناً من Adapter بأنه اختيار لاعب طبيعي.
- الاختبار القادم: تتبع دورة حياة effect source وtarget بالـfield IDs خلال chain resolution ثم battle replay؛ حالتان منفصلتان: (أ) المصدر يغادر ويبقى الهدف، (ب) الهدف يغادر ويبقى المصدر، مع decoy؛ افحص الرسالة التي أدت لإعادة الحساب وBattleCmd ونتائج attack target. لا تغيّر Core أو Lua قبل mismatch حقيقي.

## 2. SELECT_SUM — PARTIAL / NOT_PROVEN
- Puppet Magic natural/permuted candidate order وCore RETRY للرد الناقص ثم ACCEPT للرد الصحيح ضمن الحالات المحددة.
- Tokusano Shinkyojin Mixed Zone ضمن الحالات المختبرة، لا كل التركيبات.
- Synthetic non-empty `selects_must` API contract #88–#95: mandatory Level 4 منفصل عن optional candidates؛ الرد غير المكتمل يولد Core RETRY؛ mandatory + Level 2 يولد ACCEPT؛ Adapter/CPU/Lockstep تقبل.
- لم يثبت caller رسمي نشط في CardScripts pinned `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` يمرر non-empty must-list. لا ترفع الحالة إلى PASS عام.

## 3. ANNOUNCE_CARD / Terra Firma / Core messages — PARTIAL
- RPN opcode evaluator ونتائج D.D. Designator / Prohibition / Terra Firma تثبت نطاقات محددة لا exhaustive parity.
- Terra Firma Gravity: trace لـ14 SELECT_CARD / player 0 / hint 501 مطلوب لتحديد origin.
- Matrix: 94 OCGCore message types و15 `review_required` flags؛ هي مهام تدقيق ساكنة لا 15 bugs مؤكدة.
- التالي: opcode boundaries/aliases/tokens/special codes؛ parity للإنسان وCPU وLockstep؛ تصنيف كل message flag مع writer/parser/Adapter/UI/CPU/replay.

## 4. البيانات والشبكة والمنصة
- Fuzz provenance: 651 unique observed، 645 unique manifest matches، 6 outside-manifest (`29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`). عدد 648 هو manifest rows مع 3 تكرارات (`29762407`, `76792184`, `89194033`).
- جرد CDB/Arabic/art السابق: 3,201 catalogue passcodes؛ 3,183 exact CDB matches؛ 16 name-only unverified؛ 9 no exact CDB؛ 11 Arabic name/text gaps؛ 7 Arabic rows دون passcodes؛ 775 source art refs؛ 0 runtime art refs؛ 3 local filename matches. Resolver configured لا يثبت fetch أو licensing.
- Local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep ناجح في CI فقط؛ public NAT/STUN/TURN/Production غير مثبت. Browser mobile emulation ليس physical Android/WebView. موارد Offline/local، privacy، performance/release بوابات منفصلة.
- تحذيرات الصيانة: GitHub Actions versions targeting Node20 forced to Node24؛ `punycode`/`url.parse()`؛ Vite JSON import وchunk-size.

## 5. ترتيب العمل التالي
1. إعادة تحقق docs-only على رأس التوثيق الجديد.
2. اختبار MUST_ATTACK source/target lifecycle أثناء chain/replay كما في القسم 1، test-only وpinned Core، مع before/after field IDs وCore messages. شغّل المصدر المغادر والهدف المغادر كحالتين منفصلتين؛ لا تحقن اختياراً غير قانوني.
3. البحث عن natural Core RETRY فقط عبر caller حقيقي وسيناريو طبيعي؛ وإلا يسجل NOT REPRODUCED ضمن النطاق.
4. إكمال ANNOUNCE_CARD opcode parity وTerra Firma prompt-origin.
5. مراجعة كل 15 message flag وربطها بطبقات التطبيق.
6. تصنيف 6 passcodes خارج Manifest، وإكمال CDB/Arabic/art provenance والترخيص.
7. Relay trust/security ثم public TURN/NAT منفصلة عن اختبارات local.
8. Physical Android/WebView، Offline/local assets، privacy/performance/release.
9. تحسين CPU بعد تثبيت rule correctness مع قياسات أوسع؛ 79/21 الحالي depth-1 heuristic فقط.

## 6. ضوابط
- العمل على فرع التدقيق فقط؛ لا main/merge/deploy دون إذن.
- تجميد الفرع أثناء CI بسبب cancel-in-progress.
- لا PASS دون HEAD مطابق، ولا تمحُ فشل المحاولات السابقة.
- لا تخفض assertions لإنجاح الاختبارات.
- أي production patch يحتاج failing regression، root cause، diff محدود ومراجعة.
- كل نتيجة تسجل run/job/HEAD/artifact/hash/scope/limits. لا تخلط Audit IDs بأرقام CI.

---

## الأرشيف التاريخي — يحتفظ بكل الخطة والتسلسل السابقين

## الأرشيف التاريخي — يحتفظ بكل الخطة والتسلسل السابقين

---

# A. الأعمال العاجلة — معالجة الفجوات الحالية

### سجل CI #953 التاريخي (9 ديسمبر 2026؛ ليس أحدث تشغيل)

- Unit: **869/869 PASS**.
- OCGCore / Duel integration: **171/171 PASS**.
- Seeded Fuzz: **100/100 مبارزة مكتملة**؛ 71,639 Prompt/Response؛ صفر ردود مرفوضة أو غير مجابة؛ 71,739 فحص حالة؛ 7,247 UID checks دون mismatch؛ 2,948,806 projected-card checks دون field-state mismatch.
- CPU benchmark: 100/100 مبارزة؛ 50 زوجاً صالحاً؛ Hard 79 فوزاً و21 خسارة، Normal 21 فوزاً و79 خسارة، بلا تعادل أو ردود مرفوضة. هذا benchmark heuristic بعمق 1، وليس دليلاً على قوة استراتيجية عامة.
- Production build: PASS.
- Browser P0: مسارات التطبيق/Settings/Duel **24/24**؛ DeckEditor import/export/delete **17/17**؛ DeckEditor desktop/mobile وDeck-top وPhaser card-image loader اجتازت بواباتها.
- Local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep: PASS في بيئة محلية. لا يثبت Internet NAT/STUN/TURN أو Production.
- Card manifest وOCGCore message matrix: تم توليدهما؛ المصفوفة 94 نوع رسالة و15 `review_required`.

### ما أُغلق وما لا يجوز إعادة تسميته كمفتوح

- P0 قبول مسارات التطبيق والإعدادات والمبارزة وإجراءات DeckEditor الأساسية مغلق **ضمن سيناريوهات Chromium الموثقة فقط**.
- YDK/YDKE/share-link import، رفض المدخلات غير الصالحة/الأكبر من 200KB، نسخ الكود والرابط، تنزيل YDK، حذف المجموعة والاستمرارية بعد Reload: PASS في 17/17.
- Deck-top 12/12، DeckEditor القائم 25 assertion، image loader 9/9، واختبارات الشبكات المحلية لها نتائجها المحدودة المسجلة.
- MUST_ATTACK: توجد نتائج Runtime محددة لـStaunch Defender وTaunt groups وVolcanic Doomfire وإزالة المهاجم/الإلغاء الطبيعي وREMOVE_CARDS؛ لا تعِد تشغيل نفس الحالة الناجحة لمجرد زيادة العدد، ولا تعتبرها إغلاقاً لكل العائلة.
- SELECT_SUM: اختبارات Puppet Magic وRitual Raven وBlack Luster Ritual السابقة ما زالت PASS لحالاتها المحددة. Commit #951 أضاف حدوداً واختبارات Adapter/CPU/Lockstep؛ لم يثبت بعد اختلاف pointer/cardid داخل Core.
- #964 التاريخي / CI #837 يبقى 81/100 وغير مكتمل؛ Fuzz #951 تجربة مختلفة ولا تعيد كتابة التاريخ. #968 diagnostics موجودة؛ #978 UNRECONSTRUCTED؛ #1013 توثيق/تسليم وليس Runtime test. لا تنشئ #1014 من أرقام CI.

### قواعد التنفيذ والإثبات

1. لا تعديل في كود الإنتاج لمجرد الاشتباه أو نتيجة Static فقط. نثبت أولاً مساراً حقيقياً أو نصنفه STATIC_ONLY / NOT_PROVEN.
2. لكل خلل: وصف قابل لإعادة الإنتاج، مصدر/رسالة/Trace، اختبار يفشل قبل الإصلاح، أصغر إصلاح، ثم اختبارات الطبقات المتأثرة.
3. صنّف كل نتيجة: PASS، BOUNDED_PASS، PARTIAL، FAIL، STATIC_ONLY، NOT_RUN، BLOCKED، أو NOT_FOUND. اذكر ما لا تثبته النتيجة.
4. لا تخلط Unit مع Runtime، ولا Test harness مع Core حقيقي، ولا Core integration مع Browser E2E، ولا Local WebRTC مع NAT خارجي، ولا Build مع APK.
5. لا تخفض assertions لإمرار CI. احتفظ بالفشل التشخيصي والتصحيح والنجاح النهائي متجاورة.
6. افحص exact tested SHA لكل CI، وراقب `cancel-in-progress: true`: جمّد الفرع أثناء التشغيل، ولا تعتمد CI على HEAD آخر.
7. قبل أي تعديل كود إنتاج: اعرض Diff كاملاً وانتظر موافقة صريحة. لا تدمج PR #2 ولا تعدل `main` ولا تنشر Production دون موافقة صريحة ومراجعة مستقلة.

---

# A. الأعمال العاجلة — معالجة الفجوات الحالية

## A1. توحيد وثائق الحالة قبل دورة الاختبارات الجديدة

**الحالة: COMPLETE — أُنجزت في Commit `a101bb34c6d84ab4519f6cbc5567d05ca835408e` وأُعيد التحقق منها في CI #953.**

- تمت مزامنة `CURRENT_STATE.md` و`PROJECT_TEST_RESULTS.md` و`AUDIT/HANDOFF_LATEST.md` و`AUDIT/PROJECT_INVENTORY.md` و`AUDIT/MASTER_AUDIT.md` و`PROJECT_FEATURE_MATRIX.md` مع CI #952 ورأس التوثيق `a101bb34c6d84ab4519f6cbc5567d05ca835408e`.
- تم تحديث وصف PR #2 من لقطة Phase 92 / CI #678 إلى الوضع الحالي، مع إبقاء حالة Draft وغير جاهز للدمج وتسجيل أن مراجعة بشرية مستقلة لا تزال مطلوبة.
- إزالة تعارض الأولويات: أي ترتيب قديم بعد #905 أو #943 يبقى تاريخياً؛ هذا القسم هو مرجع الخطوات الحالي.
- عدم استبدال أو حذف السجلات القديمة، وعدم ادعاء أن كل نقاط #800–#1013 أعيد بناؤها فردياً.
- اكتمل التحقق على HEAD الوثائقي الجديد في CI #953: جميع البوابات الأساسية نجحت؛ وهذا revalidation للتوثيق مع نفس source/test tree، وليس اختبار تغيير كود إنتاج.

**شرط الإغلاق:** تحقق — ملفات الحالة العليا والفهرس ومصفوفة الميزات ووصف PR تشير إلى نفس خط الأساس وحدود الإثبات؛ الأقسام التاريخية باقية ومحفوظة، والخطة الحالية لها ترتيب واحد. سجل الأدلة: `AUDIT/RECONCILIATION_2026-12-09_CI952_ROADMAP.md`.

## A2. SELECT_SUM — pinned-Core live order diagnostic

**الحالة الحالية: PARTIAL / NOT_PROVEN. لا يوجد عيب إنتاجي مثبت، ولا تغيير لـfilter(Boolean).**

- Core المثبّت: ocgcore-wasm@0.1.6؛ WASM 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1؛ Core submodule baa3881d0bae48e9994f915f5c931be53c1ba8ef؛ CardScripts 9a5738639924bbbf3b86c4599f3f7e70ea8711a6؛ CDB 172462f1e7405c7544cc256471d3310df6e6b7c3.
- أُنشئت أداة trace compile-time-only على checkout مؤقت من Core، تسجل precheck order، ومرشحي processor قبل sort وبعد card_operation_sort، وبطاقات الاستجابة وقرار ACCEPT/RETRY.
- اختبار Puppet Magic الأصلي وصل إلى SELECT_SUM حي في مبارزتين؛ مجموعة المرشحين الدلالية نفسها (Battle Ox 4، Skelengel 2، Giant Soldier of Stone 3×2)، مع ترتيب Prompt مختلف فعلياً.
- داخل كل مبارزة، تطابق ترتيب precheck وprocessor قبل sort والترتيب النهائي للـPrompt. لذلك لم يظهر inversion داخلي بين الفحص الأولي والترتيب النهائي في هذا المسار.
- Natural order: CPU اختار 4+2؛ Adapter وLockstep قبلا الرد؛ Core ACCEPT؛ لا RETRY.
- Permuted order: CPU اختار 3+3؛ Adapter وLockstep قبلا الرد؛ Core ACCEPT. استجابة التحكم غير القانونية 4 وحدها رُفضت من Adapter/Lockstep وأنتجت Core RETRY واحداً قبل إرسال رد CPU القانوني. هذا RETRY متعمد وليس خللاً.
- فحص الحالة النهائية أثبت أن البطاقات المختارة وحدها انتقلت إلى Removed، والبطاقات غير المختارة بقيت، وتم استدعاء Summoned Skull في الحالتين.
- Dedicated workflow run 48531282991 SUCCESS؛ 1/1 diagnostic test؛ 39 trace lines؛ artifact 16400095262. أُعيد نفس التشخيص في run 27 على code/test HEAD نفسه ونجح.
- Full quality gate CI #990 SUCCESS على نفس HEAD: Unit 869/869؛ Integration 172 PASS و1 diagnostic test intentionally skipped في المسار العام؛ Fuzz 100/100 و71,639 Prompt/Response و0 rejected/unanswered؛ 71,739 snapshots؛ 7,247 UID checks و2,948,806 projected-card checks دون mismatch؛ CPU 100/100 و50 mirrored pairs، Hard 79–21؛ build/browser/local-network gates PASS.
- أُعيد تشغيل البوابة الكاملة بعد توثيق النتيجة: CI #991 و#992 أعادا بوابة الجودة بعد تحديثات التوثيق ونجحا؛ #992 على code/test HEAD 9f4507f5870de254291651bda470bd79f19558c9. Artifact #992 هو 16404818802.
- لا تعديل في src/ أو كود الإنتاج أو Lua/CDB أو قواعد اللعبة. التفاصيل الكاملة، التتبعات، snapshots وحدود الإثبات في AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_CORE_TRACE.md.

**الخطوة التالية:** توسيع الاختبار إلى مسار رسمي حقيقي يجمع مرشحين من locations/controllers مختلفة أو mandatory group، لإنتاج مقارنة قد تكشف فرقاً داخل المبارزة بين pointer/container order وCore sort. يجب أن يظهر inversion في trace قبل تقييم وجود mismatch. إعادة استخدام Ritual Raven packed-value وBlack Luster Ritual select_max fixtures، وعدم اختراع zero-half أو selects_must غير موجودة في مسار رسمي.

**شرط الإغلاق:** Regression حيّ يثبت mismatch في Core/Adapter/CPU/Lockstep، يفشل قبل إصلاح مبرر ويمر بعده مع snapshots صحيحة. إذا لم يظهر مسار رسمي منتج للاختلاف، تبقى الحالة NOT_PROVEN. لا تحذف filter(Boolean) ولا تغير الإنتاج دون دليل حيّ وDiff واضح.

## A3. MUST_ATTACK_MONSTER / cancelledCpuAttacks

**الحالة: BOUNDED_PASS — CI #960 يضيف إثباتاً حياً لاختفاء هدف Staunch Defender، مع بقاء بقية العائلة مفتوحة.**

### ما ثبت في CI #960

- استخدم الاختبار سكربت Staunch Defender الأصلي المثبت وOCGCore WASM الحقيقي، لا mock ولا قواعد بديلة.
- اختار Staunch Defender هدف Saggi the Dark Clown، ثم واجه CPU بوحش Battle Ox وBlue-Eyes آخر؛ وبقي Blue-Eyes غير المسموح كهدف بديل على ملعب اللاعب المدافع.
- بعد تدمير Saggi بالمعركة ووصوله إلى Graveyard، أصدر Core رسالة `SELECT_BATTLECMD` للاعب 1 مع `attackers=[]` و`to_m2=true` و`to_ep=true`.
- Trace summary: 35 حدثاً؛ `rejected=[]`؛ الهدف في Graveyard؛ الوحوش المهاجمة بقيت في MZONE؛ decoy بقي على الملعب؛ وسجل الاختبار `PHASE_EXIT_AVAILABLE_AFTER_TARGET_DESTROYED`.
- Integration **172/172 PASS** في CI #960. التقرير الكامل: `AUDIT/RECONCILIATION_2026-12-10_STAUNCH_TARGET_DISAPPEARANCE.md`.

### ما بقي مفتوحاً

لا تعِد سيناريوهات PASS الموثقة في CI #916/#926/#917/#932/#933/#939/#943/#960 إلا لإعادة التحقق عند تعديل مؤثر. تابع فقط الفجوات التالية:

- Staunch Defender مع مصادر تأثير مختلفة ومجموعات متداخلة / multiple MUST_ATTACK_MONSTER sources.
- زوال الهدف قبل إعلان الهجوم وأثناء attack replay أو حل السلسلة، مع منع retarget غير قانوني.
- زوال مصدر التأثير، ومغادرة المهاجم، ومجموعات تأثير متداخلة وترتيب الأحداث.
- Natural Core-generated restricted-target RETRY: لم يثبت بعد أن اختياراً قانونياً طبيعياً يسبب هذا RETRY. لا تستخدم index غير قانوني وتصفه بأنه اختيار لاعب طبيعي.
- دورة Hint 549 الطبيعية ثم MZONE leave/return، وما إذا كان Core يعرض الهجوم ثانية بعد العودة؛ افصلها عن seeded-marker وعن REMOVE_CARDS.
- Controls تبقي مهاجماً آخر وهدفاً قانونياً موجودين، وتفرق بين انتهاء الدور وتغير هوية البطاقة.

**شرط الإغلاق:** مصفوفة حالات مرتبة ومثبتة بـCore الحقيقي؛ كل سيناريو يملك trace ونتيجة واضحة. نجاح حالة Staunch واحدة لا يغلق كل عائلة MUST_ATTACK. لا تعديل إنتاجي ما لم يظهر mismatch فعلي.

## A4. ANNOUNCE_CARD / Prompt parity / Terra Firma

**الحالة: PARTIAL.**

- إكمال opcode candidate evaluator مقابل دلالات pinned OCGCore، بما فيها aliases/tokens وعمليات bitwise والحدود غير الصالحة.
- بناء مصفوفة من Scripts الرسمية التي تستدعي `Duel.AnnounceCard`: opcode list، المرشحين الذين يعيدهم Core، المرشح القانوني، واستجابة الإنسان وCPU وLockstep.
- التحقق من عدم استخدام معلومات الخصم المخفية أو كتالوج غير متاح للاعب في اختيار الإعلان.
- مراجعة 15 `review_required` في مصفوفة الرسائل واحدة واحدة: producer في Core، wrapper payload، adapter handler، UI event/presentation، Lockstep/replay، وسبب intentional ignore إن وجد. علامة المراجعة ليست Bug.
- تحديد منشأ 14 Prompt من نوع `SELECT_CARD` / player 0 / hint 501 المرتبطة بـTerra Firma Gravity بالـtrace والسكريبت الأصلي قبل تغيير التوقعات.
- لا تُغلق عائلة كاملة بناءً على D.D. Designator وProhibition وحدهما؛ هذه نتائج محددة وليست exhaustive parity.

**شرط الإغلاق:** لا opcode/Script فعّال غير مصنف، ولا اختيار CPU خارج مرشحي Core، ولا تسريب معلومات، مع اختبارات بشرية/CPU/Lockstep متطابقة.

## A5. الأمن والثقة ومصدر بيانات Fuzz

**الحالة: جزئية وتحتاج أدلة مباشرة.**

- اختبار bad signature وinvalid event id مباشرة على Worker Relay، ويجب أن يثبت رفض الحدث قبل fan-out؛ لا تكتفِ باختبار عميل يرفض رسالة بعد استلامها.
- فحص مسار الثقة في Trystero/public relay وNostr event verification وإعادة إرسال الحدث وتكراره وحدود subscriptions.
- إكمال مراجعة حدود الرسائل/الحزم والـsequence gaps والـduplicate/conflicting packets وtimeouts والإغلاق.
- مطابقة 651 raw unique observed card codes مع 648 manifest fuzz-observed by identity، واستخراج الأسماء/Passcodes/سبب الاختلاف الثلاثي من الملفات الخام؛ لا تُعامل العدادات كمقياس واحد قبل المطابقة.
- مراجعة CDB: 9 missing/unavailable، و16 name-only unverified؛ إثبات كل حالة من مصدر موثوق أو إبقاؤها مستثناة/غير مؤكدة.
- مراجعة العربية: 11 فجوة لسجلات لها passcode و7 سجلات بلا passcode؛ لا تخترع passcodes أو ترجمة غير موثقة.
- جرد الصور: 775 مصدر صورة، 0 runtime art references، 3 local matches. راجع المصدر والحقوق والترخيص قبل أي تنزيل/إعادة استضافة.

**شرط الإغلاق:** اختبارات رفض مباشرة، وسجل provenance لكل اختلاف أو استثناء، ولا بيانات أو موارد مجهولة المصدر تُقدّم على أنها مؤكدة.

---

# B. اكتشاف المشاكل وإغلاقها بصورة مستمرة

**هذه آلية عمل مستمرة، وليست مرحلة تنتهي بمجرد نجاح CI واحد.**

1. إنشاء سجل موحد للمشاكل مع ID ثابت، الشدة، الجزء المتأثر، إصدار/فرع، خطوات إعادة الإنتاج، evidence، الحالة، قرار الإصلاح، test وcommit وCI.
2. جرد تدفقات اللاعب من البداية للنهاية: Boot، Title، Settings، Setup، DeckEditor، Duel، Watch، Multiplayer، Debug، import/export، navigation/back، reload، storage، errors وempty states.
3. جرد OCGCore prompts/events والبطاقات/السكريبتات والفورمات المستخدمة فعلياً، ثم استهداف المناطق التي لا تملك Runtime evidence.
4. اختبار الحالات السلبية والحدية: بيانات غير صالحة، تكرار/ترتيب، إلغاء، RETRY، بطاقة تختفي أو تنتقل، فصل اتصال، فقد ذاكرة، نفاد مساحة التخزين، إعادة تحميل، وتوقف/استئناف التطبيق.
5. إضافة deterministic seeds وproperty-based/model-based tests حيث يكون ذلك مناسباً، مع حفظ seed وtrace عند الفشل وإعادة إنتاجه.
6. استخدام differential Core ↔ Adapter ↔ UI ↔ CPU ↔ Lockstep ↔ Replay عند وجود أكثر من تمثيل للحقيقة.
7. اختبار سلاسل طويلة، عدة مبارزات متتابعة، لعب جلسات ممتدة، reload/back/forward، background/foreground، وانقطاع الشبكة.
8. تصنيف كل اكتشاف قبل الإصلاح: bug مثبت، test harness defect، configuration/environment issue، missing feature، design limitation، security concern، أو unverified hypothesis.
9. لا تدّعِ اكتشاف «كل» المشاكل نهائياً؛ حافظ على دورة اكتشاف مستمرة، واذكر دائماً نطاق الاختبارات وما بقي خارجها.

**شرط الإغلاق لكل مشكلة:** reproduce → failing regression → root cause → minimal fix → targeted tests → full relevant gates → documentation/evidence. لا إغلاق شفهي.

---

# C. تحسين ذكاء CPU — مرحلة لاحقة بعد استقرار صحة المحرك

**الحالة: هدف تحسين مستقبلي، وليس جزءاً من P0 أو دليلاً على وجود Bug واحد شامل.** لا نبدأ بحثاً مكلفاً قبل ثبات قانونية كل الردود.

## C1. خط أساس قابل للقياس
- الاحتفاظ بـbaseline الحالي: Hard 79/100 في benchmark #951 بعمق 1؛ وتوثيق أنه benchmark واحد وبـDeck/seed suite محددة.
- تجهيز مجموعات Deck مختلفة: Decks جاهزة للشخصيات، Decks متوازنة، Decks ذات استراتيجيات مختلفة، ومواجهات mirrored عادلة.
- تشغيل بذور متعددة مع تبديل لاعب البداية، وتسجيل النتائج لكل matchup بدلاً من رقم فوز إجمالي.
- قياس Elo أو SPRT عند توفر حجم مباريات كافٍ، win/loss/draw، legal-response failures، missed triggers، wasted once-per-turn effects، life-point cost mistakes، missed lethal، turn count وdecision latency p50/p95/p99.
- كل تحسين يقارن بالـbaseline على نفس الـDecks والبذور والبيانات والمحرك.

## C2. جودة القرار
- جعل كل Prompt يملك CPU path قانونياً ومختبراً؛ لا Timeout ولا fallback غير قانوني.
- توثيق سبب القرار وسياقه: البطاقة التي أنشأت Prompt، Chain Link، الهدف، التكلفة، مرة الدور، حالة اليد/الملعب/المقبرة/المنفي، LP والموارد.
- بناء evaluator موحد يأخذ قيمة البطاقات والموارد والـtempo والتهديد والنجاة والـlethal والـnegation والمقبرة والتكاليف وحدود الاستدعاء.
- فصل قيمة الحركة اللحظية عن خطة الدور وخطة المباراة.
- دعم Deck/archetype-specific strategy: starters، extenders، boss monsters، combo lines، القطع التي يجب حفظها، وما يوقف الخطة. لا تعتمد على Regex نصوص البطاقة وحده.
- تحسين إدارة الموارد والتكاليف وonce-per-turn والهجوم والدفاع والسلاسل ومواد Fusion/Ritual وبقية Prompts من خلال اختبارات أصلية.
- إنشاء تقارير post-duel تشرح الأخطاء: رد مفقود، هدف سيئ، تكلفة غير مناسبة، إهدار مورد، هجوم خاسر، أو Combo غير مكتمل.
- مستويات Beginner/Normal/Hard/Expert وشخصيات CPU يجب أن تختلف سلوكياً واستراتيجياً، لا بمجرد مقدار random noise.
- حماية hidden information: يبني CPU تقديره فقط من المعلومات التي يحق للاعب معرفتها؛ لا يقرأ Deck الخصم المخفي في نمط اللعب العادل.

## C3. البحث والتعلم
- بعد استقرار القياس، تجربة رد واحد/ردين وBeam Search محدود بميزانية زمن/ذاكرة معلومة.
- لا تعتمد MCTS أو نسخ حالات المبارزة أو محركاً إضافياً قبل إثبات إمكان clone/replay دقيق وتكلفته على أجهزة الهاتف.
- تدريب أو تحسين السياسات خارج جلسة اللاعب، باستخدام مباريات صناعية واختبارات غير شخصية؛ inference على الهاتف خفيف ومحلي.
- إبقاء CPU قادراً على اللعب Offline عند غياب أي نموذج أو خدمة سحابية؛ لا تجعل Cloud AI شرطاً لبدء المبارزة.
- لا تستخدم نموذجاً سحابياً لاتخاذ قرار داخل مبارزة محلية إلا كميزة اختيارية صريحة، ولا ترسل أوراقاً مخفية أو بيانات لعب خاصة دون تصميم وخصوصية واضحة.

**شرط قبول تحسين CPU:** زيادة قابلة للتكرار على Matchups متعددة، ضمن ميزانية الهاتف، مع عدم تراجع قانونية الردود أو الخصوصية أو سرعة الواجهة. لا يُعلن التفوق من benchmark واحد.

---

# D. الواجهة وتجربة الاستخدام والقوائم

**الحالة: P0 تقني للـroutes الأساسية PASS في Chromium؛ التحسين البصري وتجربة الأجهزة ما زالا لاحقين ومفتوحين.**

1. رسم خريطة لكل الشاشات والانتقالات والرجوع، بما فيها browser history وmodal dismissal وإعادة الدخول والتنظيف.
2. مراجعة Title/Setup/DeckEditor/Duel/Watch/Multiplayer/Settings/Debug وكل الأزرار والـmenus والـdialogs وحالات loading/error/empty/disabled.
3. توحيد نظام التصميم: الخطوط والأحجام والمسافات والألوان والتباين والأيقونات وحالات hover/pressed/disabled/focus، مع الحفاظ على وضوح المعلومات وليس الزينة فقط.
4. مراجعة محرر المجموعات: إضافة/حذف/بحث/فلترة/ترتيب/banlist/import/export/rename/duplicate/delete/save/dirty state، والتفاعل في portrait/landscape وعلى عرض صغير.
5. تحسين القوائم والتنقل والكبسولات وأحجام اللمس ومنع تداخل المودالات والـscroll؛ لا تكسر routes التي اجتازت #951.
6. مراجعة العربية وRTL/LTR، التفاف النصوص الطويلة وأسماء البطاقات وترجمة Prompts والـfont fallback.
7. مراجعة keyboard navigation، focus order، screen-reader labels، contrast، reduced motion وإتاحة إغلاق النوافذ.
8. تنفيذ Browser visual regression على لقطات مرجعية مستقرة، لكن لا تجعل تغيرات صور عشوائية سبباً لخفض assertions.
9. اختبار جميع الأزرار والوظائف على أجهزة فعلية لاحقاً؛ Chromium viewport emulation لا يثبت hit-testing الحقيقي باللمس.

### اختبارات قبول إضافية للّمس والمبارزة الحية والوسائط

- `docs/EFFECTS.md` يذكر أن `scripts/browserSmoke.mjs` الأوسع موجود في فرع R6 ولا يدخل حالياً في فرع التدقيق. يجب نقله/تكييفه واختباره هنا: RPS، أول Prompt حقيقي من OCGCore، إضافة/حذف البطاقات باللمس، long-press وpointercancel، وتأثيرات Flute of Summoning Dragon وRaigeki → Monster Reborn. هذا لا يعوض اختبار Android فعلي.
- إضافة Browser/Phaser E2E لمطابقة prompt والاختيار والـChain controls والبطاقات والنتيجة المرئية مع Core الحي؛ Deck-top seeded projection لا يثبت كل انتقال حي.
- مقارنة Smart وAlways في نفس السيناريو والبذور والـDeck قبل تصنيف غياب Prompt اختياري عيباً؛ Smart قد يمرر بعض النوافذ الاختيارية عمداً.
- اختبار الصوت والموسيقى فعلياً: autoplay policy، بدء/إيقاف الصوت، انتقال المشاهد، volume/mute، فقدان التركيز والعودة. حفظ volume/mute بعد Reload اجتاز P0، لكن ذلك لا يثبت تشغيل كل المؤثرات أو سياسة autoplay.
- اختبار Chat/GIF/Emoji/Emotes والساعة والتحدي والـRematch، مع فصل المحادثة عن تحميل الوسائط الخارجية والتحقق من الفشل والمهلة.

**شرط قبول:** كل شاشة قابلة للوصول والخروج دون dead-end، ولا Console/page errors، ولا فقد بيانات/حالة، وتجربة قابلة للاستخدام على الهاتف والكيبورد وRTL.

---

# E. الموارد المحلية والسحابية — جرد معماري قبل النقل أو التنزيل

**الحالة: قرار معماري مطلوب؛ لا تنقل صوراً أو أصولاً ضخمة قبل جرد المصدر والترخيص والحجم.**

## E1. ما يجب أن يكون محلياً لتعمل المبارزة
- App shell وJavaScript/CSS والـfonts الأساسية المرخصة.
- OCGCore WASM وملفات البيانات اللازمة لتشغيله: CDB/Lua/bundle/catalog.
- قواعد اللعبة والـbanlists والـdeck validation وبيانات البطاقات الضرورية.
- نصوص الواجهة والبطاقات والترجمات الأساسية.
- موارد الواجهة الأساسية، backs/frames/icons والصوت الأساسي إذا تقرر اعتماده.
- CPU والسياسات اللازمة للمبارزة المحلية، وإعدادات اللاعب ومجموعاته المحلية.
- أي مورد لا غنى عنه للدخول في مبارزة Offline يجب ألا يكون URL خارجياً شرطاً لتشغيله.

## E2. موارد يمكن أن تكون اختيارية أو قابلة للتحديث
- صور البطاقات الكاملة وحزم الصور العالية/Anime variants بعد مراجعة الحقوق والترخيص.
- صور الشخصيات الإضافية، أصوات/موسيقى إضافية، خلفيات وDeck packs.
- تحديثات CDB/Lua/catalog/banlists كحزم بيانات موقعة ومحددة الإصدار.
- الموارد الإضافية يمكن تنزيلها عند الاتصال وتخزينها محلياً، لكن يجب أن تبقى الواجهة مفهومة إذا لم تُنزّل.
- GIF/Emotes: توجد مكتبة تفاعلات مدمجة تقارب 120 مدخلاً مع بحث KLIPY خارجي. افحص هل الملفات نفسها محلية أم مجرد مراجع URL؛ تحقق من الحقوق وcache والانتهاء وفشل المزود. مفتاح KLIPY في حزمة المتصفح مرئي للعميل؛ لا تعامله كسر سري، واضبط الحصة/القيود أو استخدم وسيطاً خادمياً.
- الصور الشخصية: جرد Avatars (346 اختياراً) ومصدرها الخارجي وCORS والحقوق؛ قرر حزمة محلية اختيارية أو Cache أو إخفاءها Offline.
- الأعلام: جرد مصادر flags والصور البديلة المطلوبة للـcanvas، ويجب ألا تمنع عرض المبارزة عند فشلها.
- تحديد البلد: `api.country.is` تتلقى IP المستخدم وفق توثيق Multiplayer الحالي. راجع الإفصاح والاختيار/التعطيل وعدم استدعائها Offline؛ لا تخزن IP ولا تضفه إلى بيانات اللاعبين.
- الصوت/الموسيقى/المؤثرات: افصل الملفات المحلية المرخصة عن أي مصدر أو بث خارجي؛ لا تجعل GIF أو YouTube اعتماداً لبدء اللعبة.

## E3. خدمات سحابية اختيارية لا تعتمد عليها المبارزة المحلية
- حسابات/مصادقة، حفظ/مزامنة اختيارية بين الأجهزة.
- Lobby discovery/signaling وrelay وWebRTC/TURN للعب متعدد اللاعبين.
- إحصاءات ولوحات ترتيب أو خدمات اجتماعية.
- تحديثات الموارد وحزم الصور من CDN.
- أي خدمة AI بعيدة، إن أضيفت لاحقاً، تبقى اختيارية ولا تمنع CPU المحلي.

## E4. قواعد التوزيع والتخزين
- أنشئ manifest لكل resource pack: version، SHA-256، الحجم، اللغة/الفورمات، source/license، dependencies، minimum app version.
- تحقق من سلامة/توقيع الحزمة قبل تفعيلها؛ نزّل إلى staging ثم استبدل ذرياً، مع rollback عند الفشل.
- تنزيل قابل للاستئناف مع حدود مساحة وتكلفة بيانات واضحة.
- CacheStorage/IndexedDB أو مخزن مناسب للـPWA/WebView؛ استخدم LRU للموارد القابلة للإخلاء، ولا تزل texture مستخدمة من Phaser.
- فصل essential/core packs عن optional art/audio packs؛ أظهر للمستخدم مساحة كل حزمة وحالة تنزيلها وتحديثها.
- لا تعتبر وجود 775 legacy image references أو external image resolver إعداداً كافياً لإثبات صور حقيقية تعمل.
- لا تعِد استضافة أي صورة قبل تحديد المصدر والإذن/الترخيص ومتطلبات مزود الصورة.

**شرط قبول:** جرد يحدد لكل مورد: local bundled، local cached، optional download، cloud-only، أو unavailable، مع سبب وحجم وترخيص واعتمادية.

---

# F. Offline-first / مبارزة كاملة دون إنترنت

**الحالة: NOT_IMPLEMENTED/NOT_VERIFIED كقبول شامل؛ لا تساوِ بين localStorage أو Cache للصور وبين Offline كامل.**

1. تحديد معنى Offline المستهدف: بعد تثبيت التطبيق وحزم الموارد الأساسية، أم Offline منذ أول فتح بعد تثبيت التطبيق؟ لا يمكن ضمان أول تشغيل بلا شبكة إذا لم تُضمّن الحزم الأساسية مسبقاً.
2. توفير PWA Service Worker/استراتيجية تخزين ثابتة للـapp shell، مع versioning وcache migration وrollback.
3. حزم OCGCore/WASM وCDB/Lua/catalog/banlist والترجمات والموارد الأساسية محلياً ومثبتة بالـhash.
4. جعل DeckEditor والبطاقات الأساسية وCPU duel وإعدادات اللاعب تعمل دون طلبات شبكة.
5. تقييد الصور: الأساسيات محلية، والإضافية cached أو optional packs؛ لا توقف المبارزة بسبب صورة غير متاحة.
6. فصل ميزات Online في الواجهة بوضوح: lobby/relay/TURN/auth/sync/cloud stats وGIF search وcountry lookup والبحث الخارجي عن avatars/flags لا تعمل Offline، مع رسالة حالة واضحة.
7. تحقق أن مكتبة GIF البديلة تحتوي أصولاً محلية فعلية أو وفّر fallback emoji؛ لا تعتبر قائمة URLs أنها Offline. الصور الشخصية والأعلام إما حزم مرخصة مخزنة أو لا تُعرض Offline. لا تستخدم country/IP lookup دون اتصال.
8. اختبار تشغيل بارد بعد إغلاق المتصفح/التطبيق، ثم Airplane mode، ثم فتح القوائم والمحرر وبدء عدة مبارزات CPU، وحفظ/إعادة تحميل البيانات.
9. اختبار تحديث حزمة ناقص/تالف، انقطاع تنزيل، مساحة تخزين غير كافية، cache eviction، رجوع إصدار التطبيق، وتغيير schema.
10. توثيق السلوك عند نفاد مساحة التخزين أو إزالة المستخدم للبيانات، دون إفساد المجموعات المحلية.

**شرط القبول:** من تثبيت/حزم الموارد المعتمدة يستطيع اللاعب فتح اللعبة بعد cold start دون شبكة، إنشاء/تعديل Deck، تشغيل مبارزة CPU حقيقية، استخدام النصوص والموارد الأساسية، وحفظ التقدم المحلي؛ وتظهر الخدمات Online كميزات غير متاحة بوضوح لا كأعطال. اختبر ذلك على Chrome Android وWebView إذا تم اعتماد Wrapper.

---

# G. الأداء والذاكرة والاستقرار والسلاسة على الهاتف

**الحالة: تحسينات تحميل صور منخفضة الذاكرة موجودة في المصدر؛ لا توجد بعد قياسات قبول شاملة على جهاز Android فعلي.**

1. تنفيذ خط أساس على أجهزة فعلية منخفضة/متوسطة/مرتفعة المواصفات، مع تسجيل الطراز وSoC وRAM ونظام Android وإصدارات Chrome/WebView والدقة ومعدل التحديث.
2. قياس cold/warm start، زمن تهيئة WASM والـbundle، زمن أول مبارزة، زمن Prompt/CPU، frame-time/FPS، Long Tasks، JS heap وPSS/RSS وحرارة الجهاز واستهلاك البطارية حيث تتوفر الأدوات.
3. اختبار أجهزة 2–3 GB RAM، بما فيها السيناريو المستهدف الذي قد لا يبقى له إلا 100–300 MB متاحة. هذا هدف اختبار وليس ضماناً قبل القياس.
4. قياس decoded image memory وGPU textures لا حجم الملفات المضغوطة فقط؛ ضبط parallel decode وcache limits وpinned textures وLRU.
5. مراجعة تسرب الذاكرة: Phaser scenes، textures، event listeners، WebWorkers، WASM instances، timers، WebRTC/relay sessions، replays وDeckEditor.
6. إثبات تحرير الموارد عند Quit/Back/Reload وإعادة فتح المبارزة؛ لا double listeners أو callback متأخر أو texture تُحرر وهي مستخدمة.
7. تقليل frame spikes: lazy loading، تقسيم المهام الثقيلة، منع parsing/decoding/CPU search الطويل من حجب UI، ومراجعة RAF/background lifecycle.
8. اختبار 10 مبارزات متتالية، جلسة 30 دقيقة أو 100 دور، فتح/إغلاق محرر المجموعة عدة مرات، تدوير الهاتف، background/foreground، فقد الشبكة واستعادتها.
9. وضع budgets رقمية بعد خط الأساس الفعلي فقط؛ لا تختَر حدود RAM/FPS/CPU اعتباطاً أو من GitHub runner.
10. بناء APK/WebView تجريبي بعد اختيار استراتيجية التغليف واختبار Offline/اللمس؛ لا تعلن APK release قبل اجتياز جميع البوابات.

**شرط القبول:** لا انهيار أو reload أو نمو ذاكرة مستمر في السيناريوهات المحددة؛ واجهة لا تتجمد أثناء قرار CPU أو تحميل الموارد؛ وقياسات p95/p99 ضمن budgets مستمدة من أجهزة فعلية.

---

# H. موثوقية Multiplayer / خدمات السحابة / التوافق

1. احتفظ بدليل محلي موجود: Worker/workerd + Durable Object + Trystero/WebRTC + PrivateRoom/Lockstep + OCGCore على طرفين مستقلين.
2. أكمل اختبارات bad signature، invalid/missing fields، replay/duplicate/conflicting sequence، gap recovery، timeout، peer departure، relay restart، ICE failure، room recreation وseed/session isolation.
3. نفّذ اختبار شبكتين وجهازين فعليين لقياس direct/STUN/TURN selected candidate pair؛ يحتاج حساب/مفاتيح اختبار وموافقة واضحة، ولا يستخدم Production secrets.
4. اختبر Cloudflare Preview/D1 migrations، Worker routes، TURN credential issuance، Nostr signed publish/receive وOAuth test app في بيئة منفصلة.
5. أضف قبولاً مستقلاً لمسارات lobby discovery وchallenge/accept/expiry (30 ثانية بالمصدر الحالي)، invite/room code، clocks (10 دقائق بالمصدر الحالي)، surrender/forfeit، Rematch/seed handshake، Back/Home، chat وemotes/GIF والـspectator/replay.
6. اختبر TURN credential issuance والتجديد والانتهاء؛ لا تضع credentials طويلة العمر داخل browser bundle. قارن Host candidates المحلي مع direct/STUN/TURN عبر شبكتين فعليتين بعد التفويض.
7. وثق الحدود المقبولة: same-session reconnect غير مدعوم حالياً؛ بعد الانقطاع تنشأ غرفة جديدة. ليس Bug ما لم يُعتمد مطلب resume. النظام P2P casual وليس authoritative anti-cheat؛ الإحصاءات self-reported ولا تثبت نزاهة تنافسية خادمية. أي هدف competitive/server-authoritative يحتاج قراراً وتصميماً منفصلين.
8. بيانات الأفاتار والعلم وcountry lookup جزء من الخصوصية؛ راجع ما يرسل للخدمات الخارجية، الإفصاح/opt-out، CORS/cache، وعدم استخدامها كشرط للاتصال أو Offline.
9. أي تغيير في Core/data/protocol يجب أن يتحقق من engine/data/protocol revision والتوافق بين الطرفين.

**شرط قبول:** اتصالات موثوقة في بيئات الاختبار المستهدفة، fail-closed عند فقد الاتصال، لا اختلاف قرارات/حالة بين الطرفين، ولا كشف لمعلومات مخفية.

---

# I. تغطية البطاقات والفورمات والقواعد

1. المحافظة على MODE_GOAT وحدوده الحالية؛ لا تعلن دعم Modern أو جميع الميكانيكيات قبل اكتمال الإثبات.
2. إنشاء حالة لكل بطاقة: passcode، catalog ID، CDB، Lua script source/revision، alias، text/locale، art source/license، format legality، mechanism support، Runtime test وlast tested SHA.
3. حل بيانات التسعة CDB unavailable والـ16 name-only عبر مصادر موثوقة، أو إبقاؤها غير قابلة للعب/غير مؤكدة بوضوح.
4. مراجعة البطاقات وتأثيراتها بحسب API/Script family، مع Tests حقيقية للحالات متعددة البطاقات والسلاسل/الأهداف/التكاليف.
5. فصل Classic 2004 وGOAT وModern في Profiles مستقلة إذا تقرر دعمها: banlist، draw rules، zones، deck validation، summoning procedures، card pool والـUI.
6. فصل النص الرسمي عن pre-errata وAnime/Video Game card text، وعدم دمج نسخ متعارضة في سجل واحد.
7. وسّع مصفوفة التفاعلات pairwise/three-way حسب المخاطر: activation locks، effect negation، targeting immunity، تغيير ATK/DEF، السيطرة، سعة المناطق، timing، costs وchain ordering. لكل حالة مصدر وfixture معلن.
8. لا تضف بطاقة إلى كتالوج لعب لمجرد وجود Script لها في مصدر خارجي؛ يجب أن تتوفر بياناتها واختبار قبولها في المشروع.

**شرط قبول:** كل بطاقة/فورمات معلن له مصدر وبيانات وقواعد وواجهة واختبارات وحدود معروفة، ولا يوجد ادعاء تغطية أوسع من الاختبارات.

---

# J. المقارنة المرجعية والتفوق في الكفاءة — مرحلة لاحقة

**تبدأ بعد ثبات صحة المحرك والـOffline والأداء على الأجهزة، لا قبلها.**

المشاريع المرجعية الأولية التي حددتها الخارطة الحالية:
- Project Ignis / EDOPro / ygopro-core: عقود Core، Scripts، CDB، rulings، وتوافق البيانات/الإصدارات.
- WindBot / WindBot Ignite: Deck-specific CPU executors وأسلوب الاستراتيجيات؛ لا يُعامل كمرجع AI حديث وحيد.
- تجارب Yu-Gi-Oh AI مثل `tsoj/yugioh_AI`: منهجية self-play وإعادة بناء المعلومات المخفية والبحث وElo/SPRT، بعد مراجعة نضجها وتكلفتها وترخيصها.
- EDOPro UX: مقارنة عرض السلاسل والاختيارات وتجربة المحرر، لا نسخ واجهة دون مراعاة سلوك Core.

بروتوكول المقارنة العادلة:
1. نفس Ruleset/format/card pool/banlist/Core scripts، أو اذكر الفرق صراحة.
2. نفس Decks والبذور وأولوية اللاعب وعدد المباريات، مع تبديل البداية ومباريات mirrored.
3. CPU: win/loss/draw، Elo/SPRT، legal response failure، missed triggers، زمن القرار p50/p95/p99، واستهلاك CPU/RAM.
4. Runtime: الإقلاع البارد، حجم تنزيل/حزمة الموارد، زمن تحميل Core/data، frame-time/FPS، الذاكرة بعد فك الصور، استقرار جلسة طويلة.
5. UX: عدد الخطوات للوصول للوظائف، سهولة محرر المجموعات، اللمس، RTL، accessibility، رسائل الخطأ، Offline behavior.
6. Networking: جودة الاتصال/الانقطاع/الاستعادة والتوافق؛ لا تقارن Local loopback عندنا مع public network عند الطرف الآخر.
7. توثيق إصدار البرامج والأجهزة وإعدادات الاختبار والمصادر/التراخيص. لا تستخدم نتائج تسويقية أو أرقاماً بلا reproducible protocol.
8. حدد لكل محور هدفاً قابلاً للقياس، ثم اعمل على تجاوزه دون التضحية بصحة القواعد أو الخصوصية أو استهلاك الهاتف.

**قاعدة الادعاء:** لا نقول إننا أفضل أو أكثر كفاءة من مشروع آخر قبل مقارنة متكافئة متكررة ونشر الأرقام وحدودها.

---

# K. بوابة الإصدار النهائية

لا تُعتبر اللعبة جاهزة للدمج/الإصدار حتى:
- إغلاق أو قبول كل P1 بقرار موثق، ووجود regression وCI على نفس SHA.
- اكتمال مراجعة الـPR diff والـancestry divergence (1,178 ahead / 2 behind في baseline #951) ومراجعة مستقلة لكل الملفات والتبعيات.
- اكتمال Offline acceptance وresource provenance/licensing.
- قبول Android/WebView والأداء والذاكرة واللمس على الأجهزة المستهدفة.
- قبول Multiplayer/Cloud integrations حسب ما سيعلن للمستخدم، أو وسم حدودها بوضوح.
- تحديث الأدلة: source → test → exact commit → CI run/job → artifact/hash → scope/limitations.
- موافقة صريحة قبل merge إلى `main` أو نشر Production.

## 1. قائمة التنفيذ التالية المختصرة

1. مزامنة وثائق الحالة الحالية وPR description مع #951.
2. تنفيذ SELECT_SUM pinned-Core differential.
3. متابعة MUST_ATTACK الطبيعية والفجوات غير المغلقة دون تكرار PASS.
4. إكمال ANNOUNCE_CARD/Terra Firma/15 message flags.
5. حل Fuzz 651/648 وCDB/Arabic/art/security provenance.
6. استكمال اختبارات الثقة والشبكات الخارجية في بيئات اختبار مصرح بها.
7. تنفيذ دورة اكتشاف وإصلاح المشاكل المستمرة على كامل المنتج.
8. بعد استقرار المحرك: تطوير CPU الاستراتيجي والمستويات وشخصيات Deck.
9. تحسين الواجهة والقوائم واللمس وRTL/accessibility.
10. تحديد local/cloud architecture ثم بناء resource packs محلية آمنة.
11. إغلاق Offline-first واختبار cold start بلا شبكة.
12. قياس الأداء والذاكرة والسلاسة والاستقرار على أجهزة فعلية ثم تحسينها.
13. توسيع Ruleset/card coverage وفق نطاق معلن ومختبر.
14. المقارنة العادلة مع المشاريع المرجعية ثم أهداف التفوق القابلة للقياس.
15. Final frozen regression + independent review + موافقة إصدار.

## 2. حدود هذه الخطة

هذه الخطة تجمع الأعمال المفتوحة والأهداف التطويرية المستقبلية. ليست كل البنود Bugs مثبتة، وليست كل البنود بدأت أو حصلت على موافقة تنفيذ. أي ميزة Cloud أو APK أو تنزيل موارد أو تعديل قواعد يحتاج تحديد النطاق والبيئة والحقوق والاختبارات قبل التنفيذ. لا يمكن إثبات انعدام جميع المشاكل؛ المطلوب هو إبقاء اكتشافها وإعادة إنتاجها وإصلاحها وقياسها عملية مستمرة.

---

## السجل التاريخي

الأقسام التالية محفوظة كما كانت لتتبع تاريخ قرارات الخطة والمحاولات والنتائج. لا تستخدم عناوينها القديمة (مثل حالة ما بعد CI #905 أو Phase 100 بتاريخ 28 نوفمبر) لترتيب العمل الحالي. عند أي تعارض، يتقدم القسم المرجعي الحالي أعلاه، مع الاحتفاظ بالتاريخ كأثر تدقيقي.



---

# خطة العمل الحالية — بعد CI #905 (8 ديسمبر 2026)

**P0 الخاص بمسار DeckEditor وتخطيط الهاتف في Chromium مغلق بالاختبار**: CI #905 على `fb961d0a0cb6f453081c503bed67411688a23b18`؛ DeckEditor 25/25. التقرير: `AUDIT/RECONCILIATION_2026-12-08_CI905.md`.

## ترتيب العمل التالي

1. **P1 — cancelledCpuAttacks same-turn leave/return:** بناء اختبار differential ضيق باستخدام pinned real OCGCore. يجب أن يثبت: CPU يلغي هجوماً فعلياً ويُقبل الإلغاء؛ نفس UID يخرج من MZONE ثم يعود خلال الدور نفسه؛ Core يعرض/لا يعرض نفس البطاقة مجدداً في SELECT_BATTLECMD؛ adapter filter لا يخفي اختياراً قانونياً. أضف controls للمغادرة دون عودة، والعودة دون إعادة أهلية Core، وبقاء المهاجمين الآخرين. لا تغيّر الإنتاج قبل أن يثبت mismatch.
2. **P1 — MUST_ATTACK_MONSTER:** استكمال Staunch Defender، إزالة مصدر التأثير، مجموعات متعددة، retry/restricted target/no-target/replay. لا تغيير للقواعد دون mismatch قابل لإعادة الإنتاج.
3. **P1 — SELECT_SUM:** differential ضد Core الحقيقي لصفر المساهمة، mandatory/optional، pointer permutations، وتكافؤ UI/CPU/Lockstep. لا تستخدم `filter(Boolean)` وحدها كإصلاح.
4. **P1 — ANNOUNCE_CARD:** استكمال parity لكل opcode/filter form في CPU والإنسان والـLockstep بالاعتماد على pinned scripts/fixtures.
5. **P1 — الأمن والبيانات:** bad signature مباشرة في Worker relay؛ Trystero/public-relay trust path؛ حل فرق 651 raw مقابل 648 manifest؛ مراجعة CDB/Arabic/art و15 message review flags.
6. **P2 — الخدمات الخارجية:** public STUN/TURN/NAT عبر شبكتين وأجهزة فعلية؛ Cloudflare Preview/D1؛ signed public Nostr وOAuth test app؛ CDN/image provenance/licensing.
7. **P2 — الأجهزة والإصدار:** Android/APK/WebView، offline cold-start، RTL/accessibility، CPU/heap/long-session profiling، ثم release review مستقل.

## حدود قبول الواجهة

- PASS في Chromium: Title → Deck Builder؛ Setup → Edit Deck → Back؛ Create/Add/Remove؛ Limited/Forbidden؛ Save/Rename/Reopen/full reload؛ dirty/back Keep Editing/Discard؛ Settings panel opens؛ desktop pagination؛ phone six columns + vertical incremental scrolling.
- خارج الإثبات: Delete deck، Import/Export، جميع الشاشات، تغيير وحفظ كل Settings، Android الحقيقي، touch soak وlow-memory.

**CI #905:** [النتيجة الكاملة](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48163973086)؛ Artifact [16219646877](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48163973086/artifacts/16219646877).

## حدود الإصدار

لا merge لـPR #2، ولا تغيير لـmain، ولا Production deployment دون موافقة صريحة ومراجعة مستقلة. لا تخلط audit points (#) مع Phases أو commits أو CI run numbers. لا تخفف assertions.

# خطة العمل المركزية — تحديث 28 نوفمبر 2026

**Phase 100 code/test head:** `d692a157965787286b261208bba2269f4f66bcc1` (fresh-room seed isolation assertions).  
**PR #2:** Open / Draft / Not merged؛ `main` دون تعديل.

## الترتيب الملزم

1. **Phase 100:** ICE instrumentation، fresh-room recreation/isolation، seed/session isolation، 20s handshake timeout، 30s connection waiting warning، ثم مراجعة artifacts. أضيفت assertions لمطابقة seed بين طرفي الغرفة الواحدة واختلافه عن seed الغرفة السابقة والغرفة الأخرى. لا PASS قبل Runner ناجح.
2. **CI على HEAD المطابق:** Runner فعلي، كل الخطوات، نجاح البوابات، ومراجعة artifacts. CI #753 على `400a51d` انتهى بلا خطوات؛ لا يمثل تشغيل التغييرات الأحدث. لا نكرر rerun بلا نهاية.
3. **OCGCore Message Matrix:** مراجعة الـ94 نوعاً والـ17 `review_required` من pinned source/producers/traces، مع تصنيف واضح لكل حالة.
4. **Core / Projection / Replay:** differential traces، message order، UID/card identity، hidden information، chain/priority، sync boundaries، replay batching وlockstep/spectator.
5. **Card/data/localization/art:** CDB/Lua provenance، passcodes، Arabic coverage، runtime art pipeline والترخيص.
6. **External integrations:** Preview-only Cloudflare/D1، Discord OAuth test app، Nostr signed publish/receive، WebRTC/TURN بين شبكتين، في بيئة اختبار مصرح بها.
7. **CPU والقواعد/rulings:** تقييم استراتيجي قابل للتكرار ثم تغطية البطاقات والتفاعلات والقواعد.
8. **Android/offline/performance:** جهاز فعلي، APK/WebView، cold-start، lifecycle، memory وsoak.
9. **Release gate:** تدقيق الفروع والـPR diff والتعارضات والاختبارات والـartifacts؛ لا merge دون موافقة صريحة.

## Phase 100 implementation status

- Browser test: غرفتان مستقلتان، أسماء ونظائر مميزة، Ready/Start، Lockstep exchange، leave، seed متطابق داخل كل غرفة ومختلف عن الغرفة السابقة والغرفة الأخرى.
- Unit test: fake timers للتحذير 30s (لا يغلق الغرفة) والـinitial handshake 20s (fail/leave/end once). Rematch timeout لم تختبر منفصلاً.
- هذه الاختبارات مصدرية فقط؛ لم يبدأ Runner بتنفيذها. #753 على commit أقدم انتهى `steps=[]`; راجع `docs/AUDIT_PHASE100_AR.md`.
- لا تغير قواعد OCGCore أو assertions، لا Production ولا أسرار حقيقية ولا دمج R6.

---

# خطة العمل المركزية — تحديث 28 نوفمبر 2026

**آخر HEAD للكود الذي أضيفت إليه اختبارات Phase 100:** `df8c2b8ebb10d0ff9cfc3edfb3f61e95ebf520be`.  
**آخر تحديث توثيقي:** `2ec8952a56d4febd2781debe6fbd3553a421fce6`.  
**PR #2:** Open / Draft / Not merged؛ `main` دون تعديل.

## الترتيب الملزم

1. **Phase 100:** مراجعة ICE instrumentation وartifact، اختبار Chromium/Worker الحقيقي، fresh-room isolation، timeout handshake 20s، connection warning 30s. أضيف اختبار مؤقتات unit-level واختبار غرفتين browser-level؛ لا PASS حتى CI ناجح.
2. **إثبات CI:** لا قبول إلا مع Runner فعلي، كل الخطوات، نجاح البوابات، ومراجعة artifacts. #748 على `df8c2b8` ومحاولة rerun فشلتا بلا خطوات (`steps=[]`, BlobNotFound). لا يُصنف كفشل كود أو نجاح. لا نكرر rerun بلا نهاية؛ نحتفظ به كعائق بنية تحتية.
3. **Message Matrix:** 94 message types / 17 review_required؛ راجع producers pinned source وtraces الفعلية، صنف كل حالة، ولا تخفض المراجعة دون دليل.
4. **Core / Projection / Replay:** differential traces، ترتيب الرسائل، UID/card identity، hidden information، chain/priority، sync boundaries، replay batching، lockstep/spectator.
5. **Card/data/localization/art:** CDB/Lua provenance، passcode mapping، Arabic coverage، runtime art pipeline والترخيص.
6. **External integrations:** Preview-only Cloudflare/D1، Discord OAuth test app، Nostr signed publish/receive، WebRTC/TURN بين شبكتين، ببيئة اختبار منفصلة ومصرح بها فقط.
7. **CPU والقواعد/rulings:** قياس استراتيجي قابل للتكرار أولاً، ثم مراجعة تغطية البطاقات والتفاعلات والقواعد.
8. **Android/offline/performance:** جهاز فعلي، APK/WebView، cold-start، دورة حياة المشاهد والاتصالات، الذاكرة وsoak tests.
9. **Release gate:** تدقيق PR diff والفروع والتعارضات والاختبارات والـartifacts؛ لا merge إلى `main` إلا بموافقة صريحة.

## تفاصيل Phase 100

- `scripts/test-worker-relay.mjs`: ICE/connection/gathering telemetry وfresh-room scenario بغرفتين مستقلتين مع peers مميزين وLockstep exchange.
- `tests/browser/private-room-peer.html`: اسم/رمز الغرفة قابلان للتحديد، وexport لترك الغرفة.
- `tests/integration/multiplayer.test.ts`: اختبار fake-timer لدلالة 30s connection warning (لا يغلق الغرفة) و20s initial handshake timeout (fail/leave/end once). هذا unit test وليس إثبات WebRTC.
- مهلة Rematch 20s موجودة في المصدر؛ تغطيتها المنفصلة غير مثبتة.
- #748 run `46126873648` على `df8c2b8` ومحاولة rerun job `140923421890` انتهتا بلا خطوات وسجل غير متاح. راجع `docs/AUDIT_PHASE100_AR.md`.
- Phase 100 غير مكتملة إلى أن يبدأ Runner وتنجح الاختبارات وتُراجع artifacts.

## حدود ثابتة

لا دمج R6، لا Production، لا أسرار حقيقية، لا تغيير قواعد المبارزة أو ترتيب OCGCore، لا `any` أو تعطيل type-check أو تخفيف assertions، ولا حذف اختبارات.

---

# خطة العمل المركزية — محدثة 2026-11-28

**HEAD عند بدء مزامنة السجلات:** `04fbce275af1cda883d298efa31b2d17cf5aa3cf` على `audit/engine-quality-roadmap-20261123`.  
**PR #2:** Open / Draft / Not merged. **main:** لا تغيير.

## الترتيب الملزم من الآن

1. **Phase 100:** تثبيت instrumentation وICE telemetry؛ تشغيل اختبار fresh-room isolation المضاف؛ إضافة/تنفيذ اختبار handshake timeout (20s) واختبار connection waiting timeout (30s) بما يطابق السلوك الحالي؛ لا تغيير production timeout semantics قبل إثبات المتطلبات. بعد ذلك مراجعة artifact.
2. **CI على HEAD المطابق:** لا نعد أي CI ناجحاً إلا إذا بدأ Runner فعلياً، ظهرت جميع الخطوات، نجحت البوابات، وفُحصت artifacts. Runner failure مع `runner_id=0` أو `steps=[]` ليس فشل كود ولا نجاحاً.
3. **OCGCore Message Matrix:** مراجعة الـ94 نوعاً والـ17 `review_required` من source pinned + producers + traces حقيقية؛ تصنيف unused/status/informational/mode-specific/missing UI adapter. لا خفض للمراجعة دون دليل.
4. **Core / Projection / Replay:** differential traces، message order، UID/card identity، hidden information، chain/priority، sync boundaries، replay batching وlockstep/spectator. لا تغيّر قواعد OCG أو ترتيب أحداث المحرك.
5. **Card/data/localization/art:** CDB/Lua provenance، passcode mapping، Arabic coverage، runtime art pipeline؛ كل فجوة بمصدر موثوق وترخيص واضح، لا تخمين أو نسخ صور غير مصرح.
6. **External integrations:** Cloudflare Preview/D1 test-only، Discord OAuth test app، Nostr signed publish/receive، TURN/WebRTC بين شبكتين؛ بيئة اختبار معزولة ومصرح بها فقط، دون Production أو أسرار حقيقية.
7. **CPU ثم rules/rulings:** تقييم الاستراتيجية بمباريات قابلة للتكرار ومجموعات Deck/seed متعددة، ثم تغطية البطاقات والتفاعلات والقواعد والـrulings. لا نخلط benchmark الحالي المحدود بإثبات قوة عامة.
8. **Android / Offline / Performance:** جهاز فعلي، APK/WebView، cold-start offline، استعادة دورة حياة المشاهد والاتصالات، الذاكرة وsoak/performance.
9. **Release gate:** تدقيق كل الفروع والـPR diff والتعارضات والاختبارات والـartifacts؛ تقرير فجوات نهائي؛ لا merge إلى `main` إلا بموافقة صريحة.

## حالة Phase 100 / CI عند التحديث

- اختبار غرفتين fresh-room isolation أضيف في `scripts/test-worker-relay.mjs`، مع أسماء/رموز فريدة، التحقق من النظير الصحيح، Ready/Start وLockstep exchange، ثم leave.
- CI #739 run `46125526641` على `5f700e392cb720e3e5295e56bc57d1916c9273e7` ومحاولة rerun job `140919337451`: لا خطوات ولا سجل.
- CI #741 run `46125607569` على `6ce4341f8fdf9b11e1603e4ffb7afb0fa7c4fcef`: job `140919407404` بلا خطوات؛ logs endpoint BlobNotFound. لم يبدأ إثبات الاختبارات على HEAD.
- مهلة handshake 20s ومهلة انتظار الاتصال 30s لا تزالان بحاجة إلى اختبار. Phase 100 غير مكتملة.
- CI #584/#585/#721 تاريخي وعلى commits أقدم؛ لا يثبت HEAD الحالي.
- لا تدمج R6 ولا تنقل إصلاحاته دون مقارنة patch محدد واختبار regression.

---

# NEXT_STEPS — أولوية 28 نوفمبر 2026

1. **تشغيل CI على HEAD الحالي يدوياً من GitHub Actions:** `4119a23bc1f7611f336716971e6b28ce70bce09a` (قد يصبح HEAD أحدث عند تحديث هذا الملف). يجب أن يبدأ Runner فعلياً وتظهر خطوات workflow الـ16؛ لا تستخدم #721 كبديل عن تشغيل HEAD الحالي.
2. **إغلاق Phase 100:** راجع artifact `worker-relay-integration` وتحقق من وصول الطرفين إلى ICE connected/completed وإغلاق RTCPeerConnection عند المغادرة. إذا فشل اختبار instrumentation، افحص السبب من سجل Runner قبل أي تعديل.
3. **CI #726:** تم تشخيصه كفشل Runner allocation قبل التنفيذ: أربع محاولات، `runner_id=0`, `runner_name=""`, `steps=[]`, وانتهت في 1–2 ثانية. لا تغييرات كود تعالج هذا الفشل؛ شغّل CI جديداً على HEAD الحالي.
4. **اختبارات Phase 100 المتبقية:** أضف/نفّذ timeout handshake (20 ثانية) وconnection waiting timeout (30 ثانية) وإعادة إنشاء غرفة جديدة مع إثبات عدم مشاركة Lockstep/seed/session القديم. لا تدّع same-session reconnect.
5. **حدود الشبكة:** اختبار جهازين على شبكتين فعليتين وقياس direct/STUN/TURN candidate pair يحتاج بيئة خارجية وموافقة/بيانات اختبار. لا Production أو أسرار حقيقية.
6. بعد إغلاق Phase 100، عُد إلى Message Matrix وCDB/Lua provenance وArabic coverage وruntime art pipeline وCore/Projection/replay differential كما هو موثق في الأولويات التاريخية أدناه.
7. لا تدمج PR #2 ولا تعدل `main` أو Production، ولا تحذف/تخفف الاختبارات.

## آخر حالة CI

- #721 نجح على commit `5b801f2ab4773e09a7f065edccd2d15b74ec0cbb`، لكنه لا يتضمن كل تغييرات ما بعد Phase 99.
- #726 على `c6396e2607c0b18277545d5bb4a6d05d9c7d81ec` فشل قبل بدء Runner، وليس دليلاً على فشل test/build.
- لم يُنشأ تشغيل Actions على HEAD Phase 100 الحالي من خلال أدوات الجلسة؛ يلزم تشغيل يدوي من GitHub Actions.
- تفاصيل التشخيص والاختبارات الجديدة في `docs/AUDIT_PHASE100_AR.md`.

---

# NEXT_STEPS — الأولويات الحالية بعد CI #585 (27 نوفمبر 2026)

1. **OCGCore Message Matrix:** تصنيف الأنواع الـ17 المتبقية بالرجوع إلى مصدر `ocgcore-wasm@0.1.6` المثبت ومخرجات Core الفعلية؛ فرّق بين process-status وunused وunsupported modes وinformational markers وmissing adapter. لا تخفض `review_required` دون دليل.
2. **CDB / card provenance:** حسم التسعة بلا CDB exact match؛ الثمانية runtime entries محظورة ومختبرة عبر `NO_DUEL_DATA`، و`Glory of the King's Hand` source-only. راجع الـ16 name-only legacy records دون اختراع passcodes أو scripts.
3. **Arabic coverage:** سد 11 فجوة ترجمة مرتبطة بـpasscode (10 legacy source-only وFireball Token)، وافصلها عن 7 سجلات بلا passcode لا يمكن وصلها آلياً.
4. **Art pipeline:** إضافة/تحديد runtime art references، اختبار fetch فعلي في بيئة آمنة، وتدقيق الترخيص؛ 775 legacy refs و3 local matches لا تثبت اكتمال الصور.
5. **Runtime card coverage:** اربط الـ653 passcodes المرصودة في Fuzz مع Manifest وPrompt families؛ observation ليست إثباتاً لصحة effect، وعدم observation ليس Bug.
6. **Rulings / chain / replay:** وسّع differential Core ↔ Projection ↔ replay traces للبطاقات والـrulings والـhidden information؛ لا تغيّر OCGCore event ordering ولا rules لإرضاء الاختبارات.
7. **External integration gates:** حضّر Preview-only Cloudflare/D1 وOAuth test app، ثم اختبار جهازين على شبكتين مختلفتين لقياس ICE selected pair (direct/TURN) وNostr signed publish/receive؛ لا Production أو بيانات اعتماد حقيقية دون تصريح.
8. **Mobile/offline:** R6 mobile touch، Android/WebView/APK، وoffline cold-start على جهاز فعلي.
9. لا تدمج PR #2 ولا تعدل `main` أو Production، ولا تحذف/تخفف اختبارات.

## آخر بوابة CI

- CI #584 على `3970eeff470b54dfbdf8b9912396061f39afa480` ناجح بالكامل، بما في ذلك اختبار `NO_DUEL_DATA` الجديد.
- CI #585 على تحديث التوثيق `44065499a279e44151535bb92e2b40be2cbc5600` ناجح بالكامل؛ لا تغييرات كود بين التشغيلين.
- Fuzz 100/100؛ 70,486 responses؛ صفر rejected/unanswered؛ صفر nonterminal open chains؛ تسع terminal WIN preemptions؛ صفر field/chain/UID mismatch.
- آخر Artifact code run #584: `15204408523`; details in `AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md`.
- نتائج التنفيذ من GitHub Actions runner؛ لم أشغّل npm محلياً.

# NEXT_STEPS — الأولويات الحالية بعد CI #584 (27 نوفمبر 2026)

1. **OCGCore Message Matrix:** تصنيف الأنواع الـ17 المتبقية بالرجوع إلى مصدر `ocgcore-wasm@0.1.6` المثبت ومخرجات Core الفعلية؛ فرّق بين process-status وunused وunsupported modes وinformational markers وmissing adapter. لا تخفض `review_required` دون دليل.
2. **CDB / card provenance:** حسم التسعة بلا CDB exact match؛ الثمانية runtime entries محظورة عبر `NO_DUEL_DATA` واختبارها اجتاز CI #584، و`Glory of the King's Hand` source-only. راجع الـ16 name-only legacy records دون اختراع passcodes أو scripts.
3. **Arabic coverage:** سد 11 فجوة ترجمة مرتبطة بـpasscode (10 legacy source-only وFireball Token)، وافصلها عن 7 سجلات بلا passcode لا يمكن وصلها آلياً.
4. **Art pipeline:** إضافة/تحديد runtime art references، اختبار fetch فعلي في بيئة آمنة، وتدقيق الترخيص؛ 775 legacy refs و3 local matches لا تثبت اكتمال الصور.
5. **Runtime card coverage:** اربط الـ653 passcodes المرصودة في Fuzz مع Manifest وPrompt families؛ observation ليست إثباتاً لصحة effect، وعدم observation ليس Bug.
6. **Rulings / chain / replay:** وسّع differential Core ↔ Projection ↔ replay traces للبطاقات والـrulings والـhidden information؛ لا تغيّر OCGCore event ordering ولا rules لإرضاء الاختبارات.
7. **External integration gates:** حضّر Preview-only Cloudflare/D1 وOAuth test app، ثم اختبار جهازين على شبكتين مختلفتين لقياس ICE selected pair (direct/TURN) وNostr signed publish/receive؛ لا Production أو بيانات اعتماد حقيقية دون تصريح.
8. **Mobile/offline:** R6 mobile touch، Android/WebView/APK، وoffline cold-start على جهاز فعلي.
9. لا تدمج PR #2 ولا تعدل `main` أو Production، ولا تحذف/تخفف اختبارات.

## آخر بوابة CI

- [CI #584](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46012257211) ناجح على `3970eeff470b54dfbdf8b9912396061f39afa480`؛ جميع الخطوات الـ16 اكتملت بنجاح.
- Unit وSelf-check وOCGCore Integration وFuzz وCPU وBuild وBrowser E2E وManifest وMessage Matrix وArtifact upload كلها ناجحة.
- اختبار `NO_DUEL_DATA` الجديد يثبت منع المعرفات الثمانية من Deck المبارزة.
- Fuzz: 100/100 duels؛ 70,486/70,486 responses؛ 0 rejected/unanswered؛ 0 nonterminal open chains؛ 9 terminal WIN preemptions مسموحة؛ 0 field/UID/chain mismatch.
- Artifact `15204408523`; تفاصيله في `AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md`.
- كل نتائج التشغيل المذكورة من GitHub Actions runner، وليس تشغيل npm محلياً من بيئة المساعد.

# NEXT_STEPS — الأولويات الحالية بعد CI #582 (27 نوفمبر 2026)

1. **OCGCore Message Matrix:** تصنيف الأنواع الـ17 المتبقية بالرجوع إلى مصدر `ocgcore-wasm@0.1.6` المثبت ومخرجات Core الفعلية؛ فرّق بين process-status وunused وunsupported modes وinformational markers وmissing adapter. لا تخفض `review_required` دون دليل.
2. **CDB / card provenance:** حسم التسعة بلا CDB exact match؛ الثمانية runtime entries محظورة حالياً عبر `NO_DUEL_DATA`، و`Glory of the King's Hand` source-only. راجع الـ16 name-only legacy records دون اختراع passcodes أو scripts.
3. **Arabic coverage:** سد 11 فجوة ترجمة مرتبطة بـpasscode (10 legacy source-only وFireball Token)، وافصلها عن 7 سجلات بلا passcode لا يمكن وصلها آلياً.
4. **Art pipeline:** إضافة/تحديد runtime art references، اختبار fetch فعلي في بيئة آمنة، وتدقيق الترخيص؛ 775 legacy refs و3 local matches لا تثبت اكتمال الصور.
5. **Runtime card coverage:** اربط الـ653 passcodes المرصودة في Fuzz مع Manifest وPrompt families؛ observation ليست إثباتاً لصحة effect، وعدم observation ليس Bug.
6. **Rulings / chain / replay:** وسّع differential Core ↔ Projection ↔ replay traces للبطاقات والـrulings والـhidden information؛ لا تغيّر OCGCore event ordering ولا rules لإرضاء الاختبارات.
7. **External integration gates:** حضّر Preview-only Cloudflare/D1 وOAuth test app، ثم اختبار جهازين على شبكتين مختلفتين لقياس ICE selected pair (direct/TURN) وNostr signed publish/receive؛ لا Production أو بيانات اعتماد حقيقية دون تصريح.
8. **Mobile/offline:** R6 mobile touch، Android/WebView/APK، وoffline cold-start على جهاز فعلي.
9. لا تدمج PR #2 ولا تعدل `main` أو Production، ولا تحذف/تخفف اختبارات.

## آخر بوابة CI

- [CI #582](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46010906754) ناجح على `7a25a9db43a52bf01ff3ba0eb1b6b05127786006`، وكل الخطوات الـ16 مكتملة بنجاح.
- بوابة Fuzz الجديدة الخاصة بالـnonterminal unterminated chain اجتازت 100 مبارزة؛ 0 open chain sessions بعد nonterminal termination، و9 terminal WIN preemptions مسموحة.
- Artifact: `15203942626`; تفاصيله في `AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md`.
- لا يوجد npm محلي تم تشغيله من بيئة المساعد؛ كل نتائج التنفيذ أعلاه من GitHub Actions runner.

# NEXT_STEPS — Yu-Gi-Oh Game

## أولويات العمل بعد CI #544 — 27 نوفمبر 2026

1. ابدأ بمراجعة حدود `ProjectionSessionFixture` و`assertCardRows`: الاختبارات السلبية الحالية ترفض غياب session، field snapshot غير الصالح، والـcard query غير المصفوفي/primitive rows. افحص تعريفات `ocgcore-wasm@0.1.6` الفعلية قبل تشديد shape validation للـcode/position/counters/equipCard/targetCards؛ أضف اختبارات سلبية دقيقة دون رفض snapshots صحيحة أو اختراع schema.
2. راجع `attachProjectionAudit` وCore-vs-Projection reconciliation على traces حقيقية، مع فصل 35 raw chain snapshot count differences المعروفة عن chain snapshot mismatches (صفر في CI #544). لا تغير ordering أو rules.
3. ابدأ cross-reference لنتائج Fuzz الـ653 passcodes المرصودة مع Manifest/Message Matrix، مع عدم اعتبار observed card validated behavior أو unobserved card bug.
4. استكمل P1-01: Runtime coverage للبطاقات والسكربتات الأصلية عبر Prompt families، وفصل Lua fixtures عن الأدلة الإنتاجية.
5. استكمل P1-02: Core ↔ Projection ↔ UID ↔ hidden information وReplay/Lockstep/Spectator؛ الاختبارات المحلية لا تثبت عميلين على شبكتين.
6. استكمل جرد R6 mobile touch، Android/WebView، Nostr signed publish/receive، WebRTC/ICE/TURN، Discord OAuth، Cloudflare Preview/D1 في بيئات اختبار معزولة ومصرح بها فقط.
7. لا تدمج PR #2، ولا تعدل main أو Production، ولا تخفف الاختبارات.

## بوابة CI الأخيرة

- [CI #544](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45986538619) على `e30a89fb6393c4fda4597f01b084240abd18b080` اكتمل success.
- Unit 855/855؛ Integration 119/119؛ Self-check وFuzz وCPU benchmark وProduction Build وChromium browser regression وManifest وMessage Matrix وArtifact upload نجحت.
- Fuzz: 100/100 duels؛ 70,486/70,486 prompt responses؛ صفر rejected/unanswered؛ 70,586 snapshots؛ 6,991 Core/Projection chain links؛ 7,111 UID checks؛ 2,856,506 projected-card checks؛ صفر mismatch.
- Artifact 15192146169 (855,201 bytes).
- آخر ملف مستهدف type cleanup: 0 `: any` و0 `as any`; لا تغييرات Production.


سجل تاريخي بتاريخ 2026-11-26: الملخص التالي يعكس CI #484 فقط؛ الأولويات الحالية مثبتة في القسم أعلاه والجرد المركزي.

## سجل أولويات تاريخي بعد CI #484

1. إزالة استخدامات `any` الجديدة (301 occurrence) بأنواع حقيقية وtype guards، مع الحفاظ على كل assertions.
2. إعادة تصميم OCG message matrix لتمييز handled / intentionally ignored / unobserved / process-status، ومراجعة CREATE_RELATION وRELEASE_RELATION.
3. إضافة replay موجّه للـChain seeds 6 و54 و81، دون فرض CHAIN_END أو تغيير Core ordering.
4. تحديث وثائق الحالة العليا من CI #444/#449 إلى آخر CI مكتمل؛ الجرد المركزي هو المرجع الحالي.
5. إبقاء Android وWebRTC/TURN وOAuth وCloudflare Production خارج ادعاء الاكتمال حتى تُختبر بيئاتها الفعلية.

ابدأ دائماً بفحص الفرع وHEAD وPR وحالة CI، ثم راجع `CURRENT_STATE.md` وهذا الملف. لا تعتبر أي خطوة مكتملة إلا بدليل جديد قابل للتحقق.

## سجل تحقق تاريخي — CI #449 / المرحلة 76

- [CI #449 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45808491904) على e053947268f4fd0d17645b9262de64fbc5efb4bf؛ كل خطوات الـworkflow نجحت، واختبار SELECT_SUM الجديد ظاهر ناجحاً في سجل Integration.
- The Puppet Magic of Dark Ruler الأصلية (40703393) تشغّل SELECT_SUM حقيقياً بمجموع Level 6؛ 4+2 و3+3 مقبولان و4+3 مرفوض. Core قبل الرد دون RETRY؛ النتيجة: نفي المختارين واستدعاء Summoned Skull مع بقاء الوحوش غير المختارة.
- Commit المرحلة أصلح assertion الاختبار فقط لتصفية خانات Core الفارغة (null) من snapshot؛ لا تغيير إنتاجي أو Adapter/Core.
- حدود الإثبات: حالة واحدة فقط، ولا تغلق P1-01/P1-02. التفاصيل في docs/AUDIT_PHASE76_AR.md.

## سجل تحقق تاريخي — CI #444 / المرحلة 75

- [CI #444 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785) على Commit 8e54880ea92d180d1ed5eb64158a79072fe661ee؛ Unit 841/841؛ Self-check 60/60؛ Integration 116/116؛ Fuzz 100/100؛ CPU benchmark 100/100؛ Build وBrowser E2E وManifest وMatrix وArtifact upload نجحت.
- Wall of Revealing Light الأصلية (17078030) أصدرت ANNOUNCE_NUMBER بخيارات 1000–8000. اختيار 2000 أرسل index=1؛ Core قبله دون RETRY وأصدر HINT_NUMBER=2000؛ LP اللاعب 8000→6000 والخصم بقي 8000.
- Fuzz: 70,486/70,486 رد مقبول، صفر rejected/unanswered؛ 70,586 snapshots؛ 6,991/6,991 Core/Projection links؛ 35 raw-history differences معروفة، صفر chain mismatch؛ 7,111 UID checks و2,856,506 projection checks دون mismatch.
- CPU: Hard 81/19 وNormal 19/81؛ Browser E2E 12/12؛ Manifest 3,208؛ Matrix 94/17. [Artifact 15109080551](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45803621785/artifacts/15109080551) — 855,187 bytes.
- التغيير Test-only. فشل CI #443 كان لاختيار Side Effects? غير الموجود في CDB؛ أزيل قبل #444. التفاصيل في docs/AUDIT_PHASE75_AR.md.

## سجل سابق — CI #438 / المرحلة 74

- [CI #438 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350) على Commit `ed5cd15555ee0eb22b00ac5c368a90300bee623b`; كل خطوات Node 24 وnpm ci وPrepare OCGCore وUnit وSelf-check وIntegration وFuzz وCPU وBuild وChromium E2E وManifest وMatrix وArtifact نجحت.
- Unit **841/841**؛ Self-check **60/60** (P0=34، P1=26، تعادل=0)؛ OCGCore Integration **115/115**.
- The Regulation of Tribe الأصلية (296499) أصدرت `ANNOUNCE_RACE` للاعب 1؛ اختير Dragon، ورد Adapter `races: [DRAGON]`، وCore أصدر `HINT_RACE` دون `RETRY`. Blue-Eyes (Dragon) لم يظهر كخيار هجوم، بينما بقي Battle Ox هجوماً قانونياً. لم تُستخدم Lua fixtures.
- Fuzz **100/100**؛ **70,486/70,486** Prompt responses؛ 0 rejected/unanswered؛ **70,586** snapshots؛ **6,991/6,991** Core/Projection chain links؛ **7,111** UID checks؛ **2,856,506** projection checks؛ صفر UID/field/chain mismatch.
- CPU **100/100** بلا تعادل/رفض؛ Hard 81/19 وNormal 19/81؛ Build وBrowser E2E وManifest **3,208** وMatrix **94/17** وArtifact [15102460825](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45788974350/artifacts/15102460825) — 855,219 bytes.
- لا تغيير في الإنتاج؛ التغيير Test-only. Matrix `review_required=false` لـANNOUNCE_RACE لم يكن دليلاً على Integration؛ Phase74 أضاف البرهان الحي. التفاصيل في `docs/AUDIT_PHASE74_AR.md`.

## سجل سابق — CI #427 / المرحلة 73

- Unit **841/841**؛ OCGCore Integration **114/114**؛ جميع خطوات CI الأساسية نجحت.
- Armor Exe الأصلية أطلقت `SELECT_COUNTER` مع مصدرين أصليين من Magical Marionette؛ Adapter أعاد `counters: [1,0]`، Core قبل الرد دون `RETRY`، والعدادات النهائية `[0,1]`.
- التفاصيل وحدود الإثبات: `docs/AUDIT_PHASE73_AR.md`.

## سجل سابق — CI #423 / المرحلة 72

- [CI #423 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718) على Commit `2604b365a98a21c6546ecc3b0559be9dea82d557`; كل الخطوات نجحت.
- Unit **841/841**؛ Self-check **60 مبارزة** (P0=34، P1=26، تعادل=0، متوسط 12.7 دور)؛ OCGCore Integration **113/113**.
- Ground Collapse الأصلية Passcode `90502999`: `SELECT_PLACE` أولاً لوضع Spell في SZONE0، ثم `SELECT_DISFIELD` لمنطقتي P0 MZONE1 وP1 MZONE3. استجابة Adapter من النوع الصحيح، وCore أصدر `FIELD_DISABLED` بالقناع المطابق، دون `RETRY`.
- أضيف Unit لـ`SELECT_DISFIELD` يثبت field_mask وحظر المناطق غير المتاحة وصحة الردّ ورفض الفهارس المكررة/الخارجة عن النطاق.
- Fuzz **100/100**؛ **70,486/70,486** Prompt responses؛ صفر reject/unanswered/guard surrender؛ 70,586 snapshots؛ 6,991 chain active links مطابقة؛ 35 raw-history differences مفهومة؛ 7,111 UID checks و2,856,506 projection checks؛ صفر UID/field/chain mismatch.
- CPU 100/100 بلا تعادل؛ Hard 81/19 avg 0.3351ms p95 1.1361ms، Normal 19/81 avg 0.2882ms p95 1.1339ms. Build وChromium E2E وManifest وMatrix نجحت؛ Browser 12/12؛ Manifest 3,208؛ Matrix 94/17. Artifact [15090623620](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45764391718/artifacts/15090623620) — 855,189 bytes.
- نتيجة هذا الاختبار **خاصة بـGround Collapse/MZONE**؛ لا تغلق كل استخدامات API أو P1-01/P1-02 الأوسع.

## تحقق سابق — CI #419 / المرحلة 71

- [CI #419 نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599)، Commit `6a8cdd98be933c41c17570c2abc98aab31a3bcdc`. كل الخطوات نجحت بما فيها Browser E2E في Chromium.
- P1-02c: التطبيق الحقيقي عبر Vite وPhaser `DuelScene`، Chromium + Playwright 1.65.1، Canvas 1440×900، **12/12** assertions، `overlayCleared=true`، `pageErrors=[]`. Screenshot وJSON في Artifact [15088980640](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45758357599/artifacts/15088980640).
- التغطية: reveal/reversal، إخفاء غير المعلن، count=3 قبل/بعد انتقالات البطاقات الأعلى، كشف face-up فردي، إخفاء بعد DRAW، إبطال بعد SHUFFLE، spectator public visibility، ومنع reveal-all من كشف Deck المخفي.
- المتصفح يزرع Projection markers؛ لا يستبدل Runtime traces. Core message writer/order مثبت في اختبارات Integration السابقة. لا Android/WebView/PSS/RSS/FPS في هذه المرحلة.
- Unit/Self-check/Integration/Fuzz/CPU/Build/Manifest/Matrix نجحت. Fuzz 100/100؛ 70,486/70,486 Prompt؛ 70,586 snapshots؛ 7,111 UID؛ 2,856,506 projection؛ صفر UID/field/chain mismatch. Manifest 3,208؛ Matrix 94/17.
- PR #2 Open Draft غير مدمج؛ `main` عند `dea523b07dc69c222358606f8c5887d98094d956`.

## تحقق سابق — CI #414

- Unit **840/840**؛ Self-check **60/60**؛ OCGCore Integration **112/112**؛ Fuzz **100/100** و**70,486/70,486** Prompt/response؛ CPU Benchmark **100/100**؛ Production Build وManifest وMessage Matrix وArtifact نجحت.
- Fuzz: **70,586** snapshots؛ **7,111** UID MOVE checks؛ **2,856,506** projected-card checks؛ صفر rejected/unanswered وUID/field-state/chain mismatches.
- Chain differential: Core **6,991** unresolved links = Projection **6,991** active links؛ **0** mismatch. **35** raw-count differences تخص solved links المحتفظ بها في history حتى `CHAIN_END`.
- LP: **74** negative snapshots تشخيصية؛ المقارنة ناجحة بعد signed interpretation/clamp.
- CPU benchmark داخلي: Hard **81/19** وNormal **19/81**؛ avg **0.3256/0.2795ms** وp95 **1.119/1.1173ms**. لا يثبت تفوقاً خارجياً أو بحثاً أعمق.
- Manifest **3,208**؛ Matrix **94/17** (17 نوعاً للمراجعة، لا 17 Bug). Artifact [15087542204](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45755903571/artifacts/15087542204) — 283,595 bytes.
- PR #2 Draft ومفتوح وغير مدمج؛ `main` ثابت على `dea523b07dc69c222358606f8c5887d98094d956`.

## نتائج مثبتة لا ينبغي تكرارها

- **DECK_TOP Browser/Phaser visual E2E:** CI #419 / المرحلة 71؛ 12/12 assertions على Chromium وScreenshot بلا Overlay. لا تكرر حالات العرض نفسها، ولا تخلط هذا الاختبار مع إثبات Core Runtime.
- **SELECT_DISFIELD / Ground Collapse:** CI #423 / المرحلة 72؛ Core/Adapter وFIELD_DISABLED mask مثبتة لسيناريو MZONE، دون RETRY. لا تكرر هذا السيناريو.
- **SELECT_COUNTER / Armor Exe:** CI #427 / المرحلة 73؛ مصدران Spell Counter أصليان، طلب count=1، رد `counters: [1,0]`، Snapshot `[0,1])، دون RETRY. لا تكرر السيناريو نفسه.
- **ANNOUNCE_RACE / The Regulation of Tribe:** CI #438 / المرحلة 74؛ إعلان Dragon حقيقي، `HINT_RACE` مطابق، لا RETRY، ومنع هجوم Dragon مع بقاء Battle Ox قانونياً. لا تكرر هذا السيناريو المحدد.
- **ANNOUNCE_NUMBER / Wall of Revealing Light:** CI #444 / المرحلة 75؛ اختيار 2000 من خيارات 1000–8000، index=1، HINT_NUMBER=2000، LP 8000→6000، دون RETRY.

- Mixed Triggers بأربع مجموعات SEGOC وسكربتات أصلية: CI #391؛ `docs/AUDIT_PHASE67_AR.md`.
- Chain active-link snapshot comparison: CI #395؛ `docs/AUDIT_PHASE68_AR.md`.
- **DECK_TOP Runtime contract:** CI #399/#414؛ Convulsion of Nature الأصلية تثبت REVERSE_DECK ورسالتَي DECK_TOP وPasscodes المعلنة. لا تعِد نفس اختبار Writer.
- **DECK_TOP lifecycle/projection:** CI #414؛ count=3 قبل MOVE، `ReverseInDeck()` دون reversal، DRAW وSHUFFLE، الإبطال، والحفاظ على بقية Deck مخفية. لا تكرر هذه الحالات نفسها.
- LP snapshot/projection وChain active-link count: Fuzz CI #414 لا mismatches.
- Lava Golem: CI #384 و#389 و#391؛ `docs/AUDIT_PHASE66_AR.md`.
- MZONE→HAND→MZONE: CI #288؛ MZONE→REMOVED face-down→MZONE: CI #294 (Lua fixtures)؛ Equip/control transfer: CI #305 (Enemy Controller أصلي وBlack Pendant fixture محدود).

## P1-01 — SELECT_DISFIELD على Ground Collapse الأصلية

- **مغطى/متحقق لسيناريو MZONE المحدد:** CI #423، Unit 841/841 وIntegration 113/113.
- تتبع مثبت: Core `Duel.SelectDisableField` → `SELECT_DISFIELD` payload → Wrapper parser/response serializer → Adapter zone Prompt → `FIELD_DISABLED` mask. الاختبار يمر أيضاً بطلب `SELECT_PLACE` السابق لاختيار Spell zone.
- لا يغلق بقية P1-01: يجب فحص بقية Prompts حسب توفر Script أصلي ومدى وصولها في Bundle. المرشح الذي فُحص لاحقاً وأُثبت في المرحلة 73 هو `SELECT_COUNTER` عبر Armor Exe؛ راجع `docs/AUDIT_PHASE73_AR.md` ولا تعِد هذا السيناريو.

## P1-02 — ما تحقق وما بقي

1. **مغطى/متحقق:** المناطق وUID/owner/controller/sequence/position/face-up، Counters، Equip/Target، LP من snapshot، وChain active-link count بعد كل sync ضمن Fuzz/الاختبارات.
2. **مغطى/متحقق:** عقد `DECK_TOP` وoffset `count` ودورة حياة الكشف عند MOVE/DRAW/REVERSE_DECK/SHUFFLE_DECK، مع إبقاء الهويات غير المعلنة مخفية. Adapter/Projection وDuelScene نفذا، وCI #414 اجتاز Unit 840/840 وIntegration 112/112.
3. **P1-02c — مكتمل في المرحلة 71 / CI #419:** Browser/Phaser visual E2E على Chromium، 12/12 assertions وScreenshot للوحة بلا Overlay. لا تكرر Deck-top cases؛ الدليل في `docs/AUDIT_PHASE71_AR.md`.
4. يبقى هذا الاختبار Desktop-only؛ لا يعتبر دليلاً على Android/WebView أو جميع أبعاد الشاشة، كما أن Projection markers مزروعة في اختبار المتصفح ولا تحل محل Core Runtime traces.

## التالي بعد المرحلة 75

- المرحلة 76 تبدأ بتدقيق Prompt مستقل غير مثبت بعد عبر OCGCore Integration؛ لا تختَر النوع اعتماداً على review_required فقط.
- راجع OCG_MESSAGE_AUDIT_AR.md وMessage Matrix وsrc/ocgcore/choices.ts. تتبع المرشح Core Writer → Wrapper Parser/Serializer → Adapter، وابحث عن سكربت رسمي وصف CDB داخل Bundle الحالية.
- افصل Unit/source contract عن Runtime Integration. لا تضف Regression أو Handler قبل إثبات الوصول إلى الرسالة على Core حي ووجود فجوة غير مغطاة.
- لا تكرر Ground Collapse/SELECT_DISFIELD أو Armor Exe/SELECT_COUNTER أو The Regulation of Tribe/ANNOUNCE_RACE أو Wall of Revealing Light/ANNOUNCE_NUMBER في الحالات المحددة دون تغيير نطاق.
- P1-01/P1-02 الأوسع يظلان جزئيين؛ Matrix 94/17 تصنيف مراجعة وليس Bug count.
- Android/Offline/APK مستقلة؛ يلزم Chromium Android/WebView وجهاز فعلي وقياسات ذاكرة وأداء قبل ادعاء التوافق.
## ما يبقى منفصلاً عن P1-02

- Message Matrix **94/17**: تابع تصنيف الأنواع فقط مع أدلة جديدة؛ 17 ليست Bugs ولا مبرراً لإضافة Handlers تخمينية.
- CPU strategy: لا توسع heuristics إلا بحالة Deck-specific جديدة واختبار أحمر قبل الإصلاح.
- Android/Offline/APK: مؤجلة حتى اختبار Chrome Android حقيقي وقياس الذاكرة والأداء.

## سجل سابق — Run #326 / المرحلة 63

- Commit الكود: `7bf4669faa33dddc1e25471335a1fbe0e40a00ad`؛ [CI #326 ناجح بالكامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806).
- Unit **836/836**؛ Self-check **60/60**؛ OCGCore Integration **101/101**؛ Fuzz **100/100**؛ CPU benchmark **50/50** زوجاً صالحاً؛ Production build وCard Manifest وMessage Matrix ورفع Artifact كلها ناجحة.
- أُغلقت الحالة التي كانت مسجلة تالياً بعد المرحلة 62: اختيار مواد Deck-specific في Deck زين مع Power Bond وChimeratech Overdragon. لا تخلطها مع Fusion-target selection التي أُغلقت في المرحلة 62؛ هذه فجوة مختلفة تخص عدد المواد عندما يسمح Core بالتأكيد مع بقاء مادة قانونية.
- Regression الأحمر أثبت أن Core يرسل `SELECT_UNSELECT_CARD` مع `can_finish=true` ومادة خامسة متاحة، بينما CPU كان يجيب `index:null`. بعد السياسة، يختار CPU المادة الخامسة عندما تفتح هجمة إضافية ضد وحش خصم وتترك ضرر Power Bond المتوقع فوق حد أمان 1000 LP. اختبار OCGCore يثبت المواد الخمس في Fusion Summon الفعلي.
- السياسة محصورة بـPower Bond/Overdragon؛ لا تعممها على Fusion monsters أو Decks أخرى. لا تغيير في Core أو Adapter أو Parser.
- Fuzz: 71,019 field snapshots؛ 2,902,362 projected-card checks؛ 7,173 UID MOVE identity checks؛ صفر UID/field-state mismatch، وصفر rejected/unanswered responses. Benchmark: Hard 79/21 وNormal 21/79، وهي مقارنة داخلية لا تقيس أداءً خارجياً أو عمق بحث إضافياً.
- Manifest **3,208** بطاقة؛ Matrix **94/17** (17 مراجعة تصنيف وليست 17 Bug). Artifact [14966207975](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45492444806/artifacts/14966207975)، 282,207 bytes.
- التفاصيل والأرقام وحدود الاستنتاج في [تقرير المرحلة 63](docs/AUDIT_PHASE63_AR.md). PR #2 لا يزال Draft وغير مدمج؛ `main` ما زال على `dea523b07dc69c222358606f8c5887d98094d956`.

## الخطوة التالية بعد المرحلة 64 — تدقيق Mixed Mandatory/Optional Triggers

الهدف هو التحقق من اكتمال الأدلة القائمة، لا إضافة نسخ أخرى من الاختبارات نفسها.

### ما تغطيه الاختبارات الحالية بالفعل

- `tests/integration/ocgcore-runtime-gaps.test.ts`: اختبار ترتيب Trigger groups الأربع في الحالتين؛ عندما يكون P0 صاحب الدور، وعندما يكون P1 صاحب الدور. الاختباران ينشئان اثنين Mandatory واثنين Optional لكل متحكم ويثبتان ترتيب Turn Player Mandatory ثم Opponent Mandatory ثم Turn Player Optional ثم Opponent Optional.
- الاختبار `multiple mandatory triggers from both controllers retain SEGOC ordering before a Quick Effect negates the opponent link` يضيف أكثر من Mandatory Trigger لكل متحكم ثم Quick Effect.
- الاختبار `SEGOC optional Triggers from both controllers precede a Quick Effect negating the opponent optional Trigger` يثبت Mandatory من جهة، وOptional من الجهتين، ثم Quick Effect يرد على Optional link.
- الاختبار `two cross-controller Quick Effects with separate LP costs follow mixed SEGOC optional Triggers` يثبت Quick Effectين متقاطعين بكلفتي LP منفصلتين بعد Mandatory/Optional groups.
- الاختباران `nine simultaneous Trigger links ...` يثبتان تسعة روابط عبر المجموعات الأربع ثم Quick Effect، مع انعكاس أولوية المقاعد عندما يكون P1 صاحب الدور.
- الأدلة السابقة موثقة في `docs/OCG_MESSAGE_AUDIT_AR.md`، خصوصاً أقسام Run 45446276622 وRun 45451988071 وCI #239/#265/#283. كما أعاد CI #340 تشغيل جميع Integration بنجاح (**103/103**).

### مصفوفة نتيجة تدقيق التغطية الموجودة

| الحالة | الاختبار/الدليل | التقييم |
|---|---|---|
| أربع مجموعات SEGOC مع P0 صاحب الدور | `simultaneous triggers respect turn-player mandatory/opponent mandatory/optional ordering across both controllers` | مثبت |
| عكس صاحب الدور إلى P1 | `simultaneous triggers reverse SEGOC seat priority when player 1 is the turn player` | مثبت |
| أكثر من Mandatory Trigger لكل متحكم | `multiple mandatory triggers from both controllers retain SEGOC ordering...` | مثبت |
| Mandatory مع Optional من الطرفين | اختبارات mixed SEGOC في القسمين 2078/2251، واختبار Optional groups | مثبت |
| Quick Effect بعد Optional Trigger للخصم | `SEGOC optional Triggers from both controllers precede a Quick Effect...` | مثبت |
| Quick Effects عابرة للمتحكمين بكلفتين منفصلتين | `two cross-controller Quick Effects with separate LP costs...` | مثبت |
| تسعة Trigger links مع Quick Effect بعد المجموعات الأربع | اختبارات nine-trigger في حالتي P0 وP1 | مثبت |
| CHAINING/CHAINED والحل والإبطال | Assertions داخل الاختبارات المذكورة، إضافة إلى أدلة Matrix/Runtime | مثبت ضمن السيناريوهات المختبرة |

النتيجة: ترتيب SEGOC العام ومزج المجموعات الأربع مع عكس المقاعد وQuick Effect follow-up ليس فجوة مثبتة حالياً. لا تضف اختبار ترتيب آخر. الحد الذي لم يُثبت بالكامل هو تشغيل **سكربتات البطاقات الإنتاجية الأصلية** نفسها ضمن هذه التركيبات؛ fixtures Lua تعزل Core ordering ولا تمثل بالضرورة النصوص الأصلية للبطاقات.

### حدود التغطية التي يجب إبقاؤها واضحة

- اختبارات SEGOC الموسعة تستخدم Lua fixtures مع Passcodes بطاقات معروفة؛ هذا يثبت ترتيب Core ورسائل Prompt/Response والسلسلة على OCGCore/WASM المثبت، لكنه لا يثبت أن النصوص الأصلية/السكربتات الإنتاجية لكل بطاقة بعينها تمر بالحالة ذاتها.
- لا تعتبر 17 نوع رسالة في Matrix أخطاء. لا تضف Adapter Handler ما لم يظهر Writer فعلي في Core المثبت، وParser payload، ورسالة Runtime تتطلب سلوكاً أو عرضاً.
- لا تكرر اختبارات ترتيب المجموعات الأربع أو عكس P0/P1 أو Quick Effect بعد Optional Triggers أو تسعة روابط؛ هذه حالات مثبتة بالفعل.

### المهمة التالية

1. قم بمراجعة cross-reference بين هذه الاختبارات وملف `OCG_MESSAGE_AUDIT_AR.md`، وسجّل لكل حالة: مصدر Trigger (Core/Script)، نوعه Mandatory/Optional، المتحكم، صاحب الدور، ترتيب Prompt، ترتيب CHAINING/CHAINED، ترتيب الحل، وأي CHAIN_NEGATED/CHAIN_DISABLED.
2. افصل أدلة Lua fixture عن أدلة البطاقة ذات السكربت الأصلي المثبت. ابحث عن حالة فعلية بالسكربت الأصلي تمزج Mandatory وOptional من المتحكمين دون إعادة بناء السيناريوهات الاصطناعية نفسها.
3. تم تحديد مرشح ببطاقات أصلية: Dark Hole مع Sangan وWitch وPeten على الجانبين؛ Regression جديد يختبر EVENT_TO_GRAVE وPointEvent من دون استبدال Lua scripts. لا يُغلق إلا بعد CI أخضر ومراجعة traces؛ وبعد الإغلاق انتقل إلى P1-02 لمطابقة Core/Projection.
4. واصل تدقيق الـ17 `review_required` بتتبع كل نوع رسالة إلى Writer في Core المثبت ثم Parser ثم Adapter/Runtime. صنّف كل واحد إلى Runtime message يحتاج معالجة/اختبار، أو Marker، أو حالة API/غير مدعومة، أو نوع لا يوجد له Writer. لا تعتبر العدد Bugs.
5. لا تدمج PR #2 إلى `main`، ولا تغيّر Core/Adapter إلا بعد إثبات فجوة فعلية وخطة صريحة.


## ما أُغلق قبل المتابعة
- `SORT_CHAIN` مثبتة كرسالة Runtime من OCGCore/WASM.
- سلسلة Quick Effects متعددة الروابط تجمع تكاليف Discard وLP وإبطال تفعيلين.
- ترتيب Mandatory/Optional Trigger Effects مثبت عبر الطرفين بثمانية Triggers في CI #223؛ Quick Effect ضد Optional Trigger في CI #265، وتتابع Quick Effectين عابرين للمتحكمين بكلفتين مستقلتين بعد mixed SEGOC في CI #283.
- هدف Book/Compulsory يغادر MZONE إلى اليد ثم يعود إلى MZONE قبل حل Book؛ Core يمسح العلاقة القديمة مع بقاء UID الفيزيائي نفسه، مثبت في CI #288.
- Equip/Target/UID مثبت عبر النقل والتدمير والتبديل و`Duel.SwapSequence`.
- `ANNOUNCE_ATTRIB` و`ROCK_PAPER_SCISSORS` مثبتان عبر Lua/WASM Runtime.
- `SUMMONED`, `SPSUMMONED`, `FLIPSUMMONED` أصبحت معالجة صراحة بعد نجاح الاستدعاء؛ لا يسجل Adapter محاولة ملغاة كنجاح. CI #190 هو الدليل.
- `CHAINED`: اختبار خمس روابط يثبت Payload `chain_size` ومطابقته لترتيب `CHAINING` في Runtime.
- `HAND_RES`: اختبار Transmission Gear/RPS يثبت نتائج الجولات المتكررة، tuple اللاعبين، ومجال القيم 1–3 في Runtime.
- إصدار Core الفعلي داخل WASM مثبت: `ocgcore-wasm@0.1.6` → Wrapper commit `21c26abd...` → Gitlink Core `baa3881d...`؛ لا تستخدم Core HEAD المتحرك بدلاً منه.
- `CARD_SELECTED`: كلا المسارين مثبتان Runtime؛ Lua `Duel.HintSelection` في CI #203، وAttack Processor/Patrician في CI #237. الرسالة location-only ولا تغير حالة الملعب؛ لا تضف state handler تخمينياً. يمكن بحث temporary highlight كقرار UI مستقل.
- SEGOC: ترتيب الفئات الأربع مثبت عندما يكون P0 صاحب الدور (CI #223) وعندما يكون P1 صاحب الدور (CI #239)، مع انعكاس ترتيب turn-player/opponent.
- Cross-chain: CI #241/#246/#251/#253/#256/#259 تثبت حالات Mandatory وتكاليف Quick Effect؛ CI #265 يثبت Quick Effect ضد Optional Trigger؛ CI #283 يثبت Quick Effectين متقاطعين بعد مجموعتي Mandatory/Optional بكلفتي 500 و300 LP، مع إبطال Battle Ox وحده وحل Mystic Tomato. CI #277 يثبت `MISSED_EFFECT` والخصوصية. CI #283 Integration 94/94؛ CI #288 أضاف اختبار target re-entry مستقلاً وأبقى التغطية السابقة، Integration 95/95.
- CI #255 فشل في Assertion لأن Blue-Eyes كان مستخدماً أيضاً كـDeck filler، فبقيت نسخ أخرى باليد بعد Discard؛ استُبدل filler بـGene-Warped Warwolf في CI #256، دون حذف Assertions على حركة نسخة الكلفة أو ترتيب MOVE/PAY_LPCOST.
- CI #246 يلتقط Query Snapshot عند كل `advance()` في multi-trigger chain؛ CI #249 يضيف snapshots لاختبار Book/Compulsory عند حدود Core الخارجية، ويثبت أن MOVE يسبق `CHAIN_SOLVED`، وأن أول Snapshot بعد دفعة MOVE يظهر Battle Ox في اليد وخارج MZONE. Core يجمع MOVE وCHAIN_SOLVED في دفعة خارجية واحدة، فلا توجد لقطة وسيطة منفصلة بينهما.
- التمييز بين `CHAIN_DISABLED` و`CHAIN_NEGATED` مثبت مسبقاً: Skill Drain يصدر `CHAIN_DISABLED` وحده، وSolemn Judgment يصدر `CHAIN_NEGATED` وحده. لا تعِد هذه السيناريوهات.
- `RANDOM_SELECTED`: CI #209 يثبت recipient field وموضع Set العشوائي في Runtime، دون Passcode. لا يوجد UI handler؛ أي عرض مستقبلي يجب أن يحترم player recipient.
- CI #249 يثبت Query Snapshot لخروج الهدف قبل حل Book؛ CI #288 يضيف MZONE→HAND→MZONE قبل حل الرابط السابق، ويثبت MOVE بالترتيب وانتهاء العلاقة القديمة مع بقاء UID. لا تكرر هذين السيناريوهين.
- CI #251 يثبت Trigger واحداً لكل جهة؛ CI #253 يثبت Triggerين Mandatory لكل لاعب؛ CI #223 يثبت Mandatory/Optional عبر الطرفين؛ CI #256 يضيف Discard + LP cost؛ CI #259 يثبت Quick Effect ثانياً عابراً للاعبين؛ CI #265 يثبت Quick Effect ضد Optional Trigger للخصم مع 500 LP وإبطال link 4؛ CI #283 يحافظ على اختبار #265 ويضيف رد Quick Effect ثانياً من الطرف الآخر مع كلفة 300 LP وإبطال الرابط الخامس.

## الأولوية 1 — تثبيت تصنيف 17 رسالة Matrix الحالية
Matrix CI #288: 94 نوعاً إجمالاً، و17 `review_required` (فحص ساكن لمراجع Adapter، وليس عدد Bugs). جميع الأنواع السبعة عشر لها تصنيف مصدر/Runtime في `OCG_MESSAGE_AUDIT_AR.md`؛ لا يوجد بينها Bug Adapter مثبت حتى الآن:
`AI_NAME`, `CARD_SELECTED`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `RANDOM_SELECTED`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`.

1. اعتمد Gitlink Core المعبأ `baa3881d0bae48e9994f915f5c931be53c1ba8ef` وWrapper commit `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1` كمرجعين؛ تمت مطابقة فروع Parser للأنواع الـ17 في `src/messages.ts` و`src/type_message.ts`. لا تستخدم `master` أو Commit أحدث دون مقارنة.
2. 10 من الـ17 لها Writers في Core المعبأ، و7 لم يُعثر لها على Writer. العدد 17 يظل تصنيف `review_required` ساكناً، وليس عدد Bugs.
3. أُغلق Runtime Payload لـ`CHAINED` و`HAND_RES` في CI #195؛ لا تضف state handlers لهما ما داما Markers/نتائج لا تغير حالة اللوحة.
4. مسارا `CARD_SELECTED` الآن مثبتان (CI #203 و#237): Lua `Duel.HintSelection` وAttack Processor. لا حاجة إلى state handler؛ قرار temporary highlight إن لزم فهو قرار واجهة. `MATCH_KILL` و`PLAYER_HINT` و`RANDOM_SELECTED` لها أدلة Runtime للـPayload والترتيب/recipient؛ لا تضف UI handlers بلا متطلب عرض وخصوصية واضح.
5. `DAMAGE_STEP_START` مثبت كـMarker توقيت في اختبارات Damage Step؛ لا تنشئ state مستقل بلا حاجة UI مثبتة.
6. `AI_NAME/SHOW_HINT` رسائل Lua debug؛ لا تضفها إلى واجهة المبارزة العادية دون وجود استدعاء من سكربتات اللعبة أو متطلب UI.
7. `TAG_SWAP` لمسار Tag Duel غير المدعوم حالياً. `CREATE_RELATION/RELEASE_RELATION` لا يظهر لهما Writer؛ علاقات Equip/Target تتم مصالحتها عبر Query Snapshot.
8. `CUSTOM_MSG`, `REFRESH_DECK`, `REQUEST_DECK`, `START` لا يظهر لها Writer في Core المعبأ؛ `WAITING` حالة API وليست رسالة. لا تضف handlers تخمينية.

## الأولوية 2 — تعميق المحرك دون تكرار التغطية الحالية
- CI #223 يثبت SEGOC عند اجتماع Mandatory وOptional من كلا المتحكمين (ثمانية Triggers)، وCI #239 يثبت عكس أولوية صاحب الدور؛ لا تكرر هذه التغطية.
- CI #265 يضيف Quick Effect بعد Optional Trigger للخصم، مع كلفة 500 LP وإبطال الرابط الاختياري الرابع فقط. لا تعِد هذا السيناريو أو Mandatory-only في CI #253.
- CI #283 أغلق Quick Effectين متقاطعين بعد mixed Optional SEGOC؛ وCI #454462/454519 أثبتا مزج التسعة Triggers مع Quick Effect عند أولوية P0 ثم P1. CI #454572 أغلق أيضاً علاقة Equip/Target أثناء نقل السيطرة قبل حل MST الأقدم. لا تكرر هذه التغطيات أو Snatch Steal/SWAP/Equip destruction السابقة.
- CI #288 يغلق target re-entry: انتقال MZONE→HAND→MZONE داخل رابط Compulsory قبل حل Book؛ العلاقة القديمة تنتهي، UID يبقى. لا تكرر هذا السيناريو أو مغادرة Book/Compulsory البسيطة في CI #249.
- Core يجمع MOVE وCHAIN_SOLVED في batch خارجية واحدة؛ في CI #288 تم التحقق من HINT داخل حل Book بعد العودة وقبل CHAIN_SOLVED، ومن Snapshot/UID عند حدود advance()، دون الادعاء بوجود Snapshot داخلية بين MOVE وCHAIN_SOLVED.
- أُغلقت حالة banish facedown ثم إعادة البطاقة المستهدفة في CI #294، وأُغلقت حالة Equip/Target بعد نقل السيطرة في CI #305. لا تسجل أياً منهما كمهمة مستقبلية ولا تعِد الاختبار. ركّز على Mixed Triggers بالسكربتات الأصلية كما هو موضح في قسم المهمة الحالية؛ Skill Drain وSolemn Judgment يثبتان الفرق بين CHAIN_DISABLED وCHAIN_NEGATED.

## الأولوية 3 — إغلاق التصنيف دون handlers تخمينية
- `AI_NAME/SHOW_HINT` أُغلقت Runtime في CI #281: Writers في `libdebug.cpp`، نصوص مطابقة وترتيب صحيح؛ لا UI events في Adapter، لذلك تبقى Debug-only في الوضع الحالي.
- `MISSED_EFFECT` أُغلق Runtime في CI #277؛ لا تعِد اختباره إلا عند تغيير Parser/Adapter/Core.
- `TAG_SWAP` Writer حقيقي لمسار Tag Duel يبدّل قوائم Main/Hand/Extra بين أعضاء الفريق؛ التطبيق الحالي 1v1 ولا يملك handler، لذا لا تعدّه Bug في 1v1 ولا تضف دعماً جزئياً.
- الأنواع السبعة بلا Writer في Core المثبت: `CREATE_RELATION`, `CUSTOM_MSG`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `START`, `WAITING`. لا تضف handlers تخمينية؛ Equip/Target تصالحهما Snapshot و`WAITING` حالة API.
- لا تعِد فتح `ANNOUNCE_ATTRIB` أو `ROCK_PAPER_SCISSORS`؛ لهما أدلة Runtime حقيقية.

## الأولوية 4 — الموارد والصور
- راجع مصادر 775 مرجع صورة قديم، التراخيص، قابلية الجلب وبدائل فشل الشبكة.
- لا تستنتج توفر صورة محلية من وجود resolver أو اسم ملف.
- لا تبدأ Offline package النهائي قبل حسم التغطية والتراخيص والحجم.

## الأولوية 5 — CPU والأجهزة
- تطوير Deck-specific AI بعد المحافظة على قانونية الردود وعدم التعليق، مع اختبارات استراتيجية قابلة للتكرار.
- Hard وNormal حالياً يشتركان في one-ply heuristic؛ لا تدّعِ عمقاً استراتيجياً إضافياً قبل قياس ذلك.
- لا تستخدم Benchmark الداخلي كدليل مقارنة مع WindBot أو yugioh_AI دون إعداد متكافئ.
- اختبر Chrome/WebView على Android منخفض الذاكرة مع FPS/frame time/PSS على جهاز فعلي قبل APK النهائي.

## شروط الإغلاق
- كل تعديل يتبعه Unit وIntegration ذات صلة ثم CI الكامل.
- لا تحذف Assertions ولا تخففها لتجاوز الفشل.
- سجّل Commit المصدر وRun ID والنتائج والأرقام وحدود الاختبار في تقرير المرحلة.
- أبقِ PR #2 Draft وغير مدمج، ولا تلمس `main` دون طلب صريح.

 
## تحديث بعد CI #549 — 2026-11-27

1. CI #549 ناجح على `2f2295e70dc037e4bcfd94ab43de3237b2d5fb5a`: Unit 855/855، Integration 119/119، Fuzz 100/100 (70,486 prompt responses، صفر unanswered/rejected)، Browser 12/12، Self-check وProduction Build وManifest وMessage Matrix وArtifact.
2. تابع تدقيق ProjectionSessionFixture و`attachProjectionAudit` من مصدر التنفيذ: راجع `src/ocgcore/session.ts` وكيفية تحويل `duelQuery` و`duelQueryLocation` إلى صفوف projection، ثم راجع جميع مستهلكي `equipCard` و`targetCards`. افصل بين غياب حقول علاقة اختيارية في query result وبين فقدان العلاقة في Core behavior؛ لا تجعل عداد audit وحده oracle.
3. أضف negative tests فقط للحدود التي يثبت SDK شكلها، واختبارات runtime حقيقية فقط حين يمكن بناء سيناريو Core قابل لإعادة الإنتاج. حافظ على اختبار target leave/re-enter الحالي وعلى assertions الخاصة بـ`IsRelateToEffect` وUID وMOVE ordering.
4. استمر بإزالة annotations `: any` المتبقية في `tests/integration/ocgcore-runtime-gaps.test.ts` بمجموعات صغيرة حسب دلالة النوع، بعد فحص كل موضع؛ لا mass replace ولا cast بديل.
5. راجع 17 رسالة `review_required` في Message Matrix باعتبارها تصنيف مراجعة ساكن، وحدد لكل واحدة Writer فعلي/عدم وجوده ومسار Adapter/اختبار runtime قبل إضافة أي handler.
6. لا تعِد سيناريوهات التغطية المغلقة في CI #549 وما قبله. كل دفعة تليها CI كاملة، ولا دمج PR #2 أو تعديل main/Production.

 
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

## تحديث الأولويات بعد Phase 87 — 2026-11-28

1. قياس أحجام DecisionPacket الفعلية من مبارزة OCGCore WASM طويلة: count، max/mean bytes، aggregate bytes، وcatch-up backlog bytes.
2. وضع حدود byte-level لسجل المضيف وطابور المشاهد/backlog فقط بعد القياس، مع اختبارات boundary وfail-closed.
3. مراجعة packet المفرد الذي يتجاوز هدف chunk 8 KiB، والتأكد من حد signed wire 28 KiB.
4. توثيق reconnect كغير مدعوم حالياً؛ لا تنفيذ resume قبل تصميم generation/ack/snapshot reconciliation واختبارات deterministic.
5. استكمال جرد تاريخ 0–48 والأرشيفات السابقة، وربط مراحل 49–87 بـcommit/test/CI/artifact؛ لا ادعاء أن كل commits فُحصت.
6. لاحقاً: اختبارات شبكتين فعليتين لـWebRTC/ICE/TURN وNostr signed publish/receive وCloudflare Preview/D1 وDiscord OAuth، ثم Android/APK وoffline على جهاز فعلي.
7. مراجعة AI/CPU strategy وصحة القواعد الشاملة مؤجلة بطلب المستخدم. لا دمج PR #2 أو تعديل main أو Production.
## تحديث الأولويات بعد Phase 88 — 2026-11-28

1. توسيع قياس DecisionPacket إلى 100 seeded OCGCore Fuzz duels عبر decks متعددة: total/max/p95/mean bytes لكل duel ولكل packet family.
2. قياس catch-up backlog bytes لكل viewer أثناء إرسال history ثم live decisions/chat/end؛ تضمين signatures/envelope في القياس.
3. بناء worst-case legal response fixtures لكل Prompt family (Deck/GY/field bounds) واختبار packet المفرد وحدود chunk/wire.
4. بعد اكتمال القياس فقط، تحديد MAX_WATCH_HISTORY_BYTES وMAX_SYNC_BACKLOG_BYTES وMAX_SPECTATOR_BUFFERED_BYTES مع fail-closed tests.
5. لا reconnect/resume حتى يُعتمد تصميم generation/ack/snapshot reconciliation؛ السلوك الحالي إنهاء المبارزة وإعادة إنشاء الغرفة.
6. استكمال التدقيق التاريخي 0–48 والأرشيفات، ثم التكاملات الحقيقية WebRTC/ICE/TURN وNostr وOAuth/D1 وAndroid/Offline. AI/rules audit ما زال مؤجلاً.
## تحديث الأولويات بعد Phase 89 — 2026-11-28

1. اختبار worst-case legal response fixtures لكل Prompt عالي cardinality: SELECT_CARD, SELECT_SUM, SELECT_TRIBUTE, SELECT_UNSELECT_CARD, SELECT_COUNTER, SELECT_PLACE، مع قيود Core الفعلية.
2. اختبار WatchHost history حتى 10,000 packet وقياس مجموع UTF-8 bytes؛ التحقق من overflow transition وعدم فقد active live viewers.
3. محاكاة delayed transport أثناء catch-up وقياس live backlog bytes لكل viewer، بما فيها decision/chat/end.
4. قياس outer signed wire/envelope overhead وحدود per-message، وعدم الخلط بينها وبين packet payload.
5. بعد هذه القياسات فقط، اختيار MAX_WATCH_HISTORY_BYTES وMAX_SPECTATOR_BUFFERED_BYTES وMAX_SYNC_BACKLOG_BYTES مع fail-closed boundary tests.
6. لا reconnect/resume حتى اعتماد تصميم session generation/ack/snapshot reconciliation. AI/CPU strategy وصحة جميع القواعد ما زالت مؤجلة.

## ترتيب العمل بعد CI #917 — 2026-12-09

1. **MUST_ATTACK_MONSTER:** استكمال اختبارات pinned-Core لـmultiple groups، target disappearance، source/attacker departure، restricted-target RETRY. سيناريو Volcanic Doomfire source removal PASS في CI #917، فلا تعِد الاختبار نفسه ولا تعمم نتيجته.
2. **cancelledCpuAttacks:** بناء دورة طبيعية تنشئ marker من CPU Hint 549 cancellation ثم خروج UID من MZONE وعودته في الدور نفسه؛ وإضافة assertion مستقل لمسار REMOVE_CARDS.
3. **SELECT_SUM:** Core pointer/order permutation differential قبل أي تغيير في amount matching.
4. **ANNOUNCE_CARD:** إكمال opcode parity مقابل scripts الرسمية المثبتة؛ لا تكتفِ بتغطية D.D. Designator.
5. **Terra Firma Gravity:** تحديد مصدر 14 SELECT_CARD / player 0 / hint 501 prompts قبل حذف diagnostics أو تغيير responder.
6. **البيانات والرسائل:** مطابقة 651 raw Fuzz codes مقابل manifest 648 بهويات passcode، ومراجعة 15 message review flags واحداً واحداً.
7. **خارج CI المحلي:** public STUN/TURN/NAT، Cloudflare/D1 وOAuth/Nostr، Android/WebView، جهاز فعلي، offline cold-start، RTL/accessibility وprofiling.
8. بعد التوثيق الحالي، جمّد الفرع حتى انتهاء CI التالية؛ workflow يستخدم cancel-in-progress. لا تعدّل main أو تدمج PR #2 أو تنشر Production.

التقرير المرجعي: AUDIT/RECONCILIATION_2026-12-09_CI917.md.

## ترتيب العمل بعد CI #926 — 2026-12-09

1. **MUST_ATTACK_MONSTER — الاستكمال الدقيق:** اختبار mixed effect families (Taunt + Staunch أو بدائل أصلية موثقة) وفق قواعد Core، ثم target disappearance قبل/أثناء attack replay، source departure، attacker departure، restricted-target RETRY. اختبار مجموعتي Taunt الأصليتين PASS في CI #926؛ لا تكرره ولا تعمم نتيجته.
2. **cancelledCpuAttacks:** دورة طبيعية تنشئ marker من CPU Hint 549 cancellation ثم خروج UID من MZONE وعودته في الدور نفسه؛ assertion مستقل لمسار REMOVE_CARDS.
3. **SELECT_SUM:** Core pointer/order permutation differential؛ لا تغيّر matching أو filter(Boolean) قبل إثبات mismatch.
4. **ANNOUNCE_CARD:** exhaustive opcode parity مقابل جميع scripts الرسمية المثبتة، لا الاكتفاء بـD.D. Designator.
5. **Terra Firma Gravity:** تحديد منشأ 14 SELECT_CARD / player 0 / hint 501 prompts قبل تغيير responder أو حذف diagnostics.
6. **البيانات والرسائل:** reconciliation لهويات 651 raw Fuzz codes مقابل manifest 648؛ مراجعة 15 message review_required واحداً واحداً.
7. **إثبات خارجي/جهاز:** public STUN/TURN/NAT بين شبكتين، providers، Android/WebView/APK، جهاز فعلي، offline cold start، RTL/accessibility، sustained profiling.
8. **Release gate:** استكمال Delete وImport/Export وجميع routes وSettings mutations/persistence؛ مراجعة تراخيص/مصادر الصور والبيانات؛ جمع تقرير قبول/موانع. لا دمج PR #2 أو تعديل main أو Production.
9. سجل CI #919–#925 محفوظ كمسار تطوير اختبار؛ #926 هو أول complete PASS لاختبار مجموعتي Taunt بعد تصحيح التقاط اختيار المدافع. لا تحوّل أرقام CI إلى audit-point numbers.

التقرير المرجعي: `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`.



## Authoritative ordered plan after CI #943 — baseline before further implementation

This section supersedes the older CI #917/#926 next-step lists above. It is a sequence for evidence and revalidation, not a promise that every historical audit point can be reconstructed individually.

### Stage 0 — freeze and reconcile the baseline
1. Pin the tested code/test baseline at 70fb616ecb6a2a4380c65da0a04e5f520483b88e and retain CI #943 / run 48298168418. Any later documentation-only commit must be identified separately from the tested source/test HEAD.
2. Keep counters separate: conversational audit points #, Phase 0–100, Git commits/ahead count, and GitHub Actions run numbers.
3. Use AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md as the index. #800–#904 are not individually reconstructable from current central records; #905–#963 have varying evidence; #964–#1013 are linked by workstream, not one-to-one; #978 remains UNRECONSTRUCTED; #1013 is documentation-only.
4. Preserve historical outcomes. In particular #964's Fuzz #837 remains 81 duels/incomplete; later 100/100 runs do not rewrite it. #968 diagnostics are already implemented and must not be recreated.

### Stage 1 — close remaining engine differential gaps without repeating bounded PASS cases
1. Existing bounded evidence to reuse: CI #911 seeded-marker same-turn re-entry; #916 Staunch Defender; #917 Volcanic Doomfire source removal; #926 two Taunt groups; #928 mixed Taunt + Staunch and target-disappearance fixtures; #932 attacker departure; #933 adapter-injected RETRY; #939 natural Hint 549 cancellation plus same-turn MZONE leave/return; #943 natural cancellation plus real REMOVE_CARDS cleanup.
2. Next engine tests are only uncovered cases: natural Core-driven restricted-target RETRY (distinct from injected #933), effect-source/attacker departure combinations, replay rollback and any uncovered multiple-attacker ordering. Use original pinned scripts and raw Core prompts/responses. Do not alter production before a real mismatch is demonstrated.
3. Keep each result bounded to its exact script, state, prompt, raw Core candidate list, accepted response, phase-exit flags, board result and rejected-response count.

### Stage 2 — SELECT_SUM differential
1. Reuse authentic Ritual fixtures: Puppet Magic, Ritual Raven + Contract with the Abyss packed dual value, and Black Luster Ritual select_max.
2. Compare Core raw pointer/order and amount semantics with adapter/UI/CPU/Lockstep responses under permutations.
3. Search pinned official scripts for selects_must and genuine zero-contribution cases. If no authentic source exists, keep them STATIC_ONLY/NOT_APPLICABLE; never invent a card effect to force coverage.

### Stage 3 — ANNOUNCE_CARD / ANNOUNCE_RACE parity
1. Enumerate every announcement opcode emitted by bundled official Lua scripts.
2. Compare each opcode against pinned Core enums and legal candidate generation.
3. Test human and CPU parity, accepted/rejected responses, retries, and hidden opponent-information boundaries.
4. Keep existing D.D. Designator and ANNOUNCE_RACE passes; do not call them exhaustive parity.

### Stage 4 — prompt-origin and message matrix
1. Trace Terra Firma Gravity's 14 SELECT_CARD / player 0 / hint 501 prompts to the exact source effect and call chain.
2. Review all 15 OCGCore message-matrix review flags one by one using raw runtime messages and handler effects. A review flag is not a confirmed defect.
3. Reconcile 651 raw Fuzz unique codes against 648 manifest fuzz-observed records by exact identity and aggregation provenance.

### Stage 5 — data, security and assets
1. Resolve or explicitly classify the 9 unavailable CDB entries, 16 name-only unverified records, Arabic gaps (11 passcode gaps + 7 without passcode), source/runtime artwork references and licensing/provenance.
2. Recheck import bounds, Nostr signaling trust, leaderboard trust boundaries, and card/catalogue identity with source and runtime evidence.

### Stage 6 — complete app/browser acceptance
1. Exercise every app route and screen, not just Deck-top and the two tested DeckEditor entry routes.
2. Add DeckEditor delete, Import/Export, all Settings mutations and persistence, reopen/reload, empty/error states and navigation/back behavior.
3. Test responsive mobile, RTL, keyboard/accessibility, touch and browser console/network errors. Keep Android/WebView/physical-device status separate from Chromium emulation.
4. Preserve the user's previously reported route/editor reachability issue as unresolved until the complete route matrix passes.

### Stage 7 — external and release acceptance
1. Public STUN/TURN/NAT across independent networks and devices; production Worker/Relay/D1; OAuth/Nostr with authorized test credentials.
2. Android/WebView/APK, physical devices, offline cold-start, sustained CPU/memory profiling, RTL/accessibility and reconnect/disconnect behavior.
3. Verify asset/data source licenses, production configuration, security boundaries and deployment rollback before release approval.

### Stage 8 — final frozen regression and evidence package
1. Freeze branch and exact SHA; run every applicable quality gate without concurrent branch updates.
2. Inspect every job/step, test totals, raw artifacts, manifest, matrix and browser/network reports.
3. Publish a requirement-to-evidence matrix: requirement → source location → test name → exact tested SHA → CI/run/job → artifact/hash → PASS/FAIL/PARTIAL/STATIC_ONLY/NOT_RUN → scope boundary.
4. Update Master Audit, Handoff, Current State, Next Steps, Project Inventory, Project Test Results, Feature Matrix and the audit-point reconciliation index.
5. No merge, main edit or Production deployment is implied by a green CI.

### Immediate next action

Begin Stage 1 only after preserving CI #943 as the baseline. Do not rerun REMOVE_CARDS or other already passing fixtures without a specific regression reason. The next test design must target the natural Core-driven restricted-target RETRY boundary, because CI #933 covers adapter-injected retry only.


## Priority correction after CI #945 — P0 application acceptance before further engine expansion

The original audit-point reconciliation (section 8) identifies the previously reported inaccessible-page / DeckEditor navigation issue as P0. The earlier appended Stage 1–8 list in this file put the app-route work too late. This correction is authoritative and supersedes that ordering where they conflict.

### What CI #945 has actually revalidated
- DeckEditor route from Title and Setup → Edit Deck, including Back to caller.
- DeckEditor: create deck, add/remove cards, banlist enforcement, save, rename, reopen, full reload persistence, dirty-state Keep editing / Discard, mobile six-column card grid and vertical scrolling. The existing browser script contains 25 assertions and passed.
- Deck-top browser flow: Title → Setup → Duel and Deck-top visibility regression, 12/12 PASS.
- Title Settings: the test verifies the sheet opens and exposes four preference controls plus volume toggle. It does not mutate each preference and verify persistence.

### P0 gaps to close next
1. Full route matrix for Title, Setup, DeckEditor, Multiplayer, Watch, Debug and Duel, including entry, screen render, Back, browser Back/Forward, cleanup and no NavigationError/page errors. Multiplayer route must be tested without joining a public room unless an explicitly authorized local relay fixture is used.
2. DeckEditor missing actions: delete deck, import YDK/ydke/share-link, export code/share-link/downloaded YDK, validation and persistence after reload. Cover desktop and mobile menu entry points.
3. Settings mutation/persistence: Chain prompts, Speed, Effects, Cards Official/Anime, volume and mute; verify localStorage values and reload restoration.
4. Duel pause/back/leave and return-to-caller route behavior; Watch and Debug entry/exit flows.
5. Record each route/action as PASS/FAIL/PARTIAL/NOT_RUN. Do not mark all pages working based only on DeckEditor and Deck-top tests.

### Next order after P0
- P1: SELECT_SUM #955/#963 pinned-Core differential, because exact Core sorts selected card pointers and uses order-sensitive recursion while UI/CPU/Lockstep use an order-independent validator. Do not simply remove filter(Boolean); first add a generic, explicitly test-only Core fixture proving accepted and rejected pointer-order cases, then design a shared UI/CPU/Lockstep contract.
- P1: remaining MUST_ATTACK_MONSTER and natural restricted-target RETRY only where a genuine Core-generated scenario exists. CI #933 is adapter-injected invalid-response recovery, not natural retry proof; do not invent a card scenario.
- P1: ANNOUNCE_CARD full opcode parity; Terra Firma 14 prompt origin; 15 message review flags; raw Fuzz 651 vs manifest 648 provenance.
- P1/P2: CDB/Arabic/artwork/security, external public networking/providers, Android/WebView/device, offline, RTL/accessibility, profiling and release gates.

Historical point boundaries remain: #964 / CI #837 is 81/100 incomplete and is not rewritten by current 100-duel Fuzz gates; #968 diagnostics are already implemented; #978 UNRECONSTRUCTED; #1013 documentation-only. No CI number creates #1014.


## Priority update after CI #949 — P0 browser acceptance completed

The P0 browser acceptance gaps listed in the earlier section are now **PASS** on CI #949 (run `48366462087`, job `148526640471`, tested code/test commit `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`). Do not continue to label these browser checks as NOT_RUN:

- Route/Settings/Duel acceptance: 24/24 PASS.
- DeckEditor import/export/delete acceptance: 17/17 PASS.
- Existing DeckEditor desktop/mobile and Deck-top browser regression passed in the same run.

### Next order
1. **P1 — SELECT_SUM #955/#963**: design a pinned-Core differential that proves an actual cardid order versus raw-pointer order mismatch reaching the final Core check. Do not remove `filter(Boolean)` or modify UI/CPU/Lockstep validators on static suspicion alone.
2. **P1 — MUST_ATTACK**: continue natural Core-generated restricted-target RETRY only if a genuine official/runtime scenario can be demonstrated; #933 remains adapter-injected recovery only.
3. **P1 — ANNOUNCE_CARD**: exhaustive opcode parity and hidden-opponent-information review; Terra Firma 14 prompt origin; 15 message review flags; raw Fuzz 651 versus manifest 648 provenance.
4. **P1/P2**: CDB/Arabic/artwork rights/security, external STUN/TURN/NAT/public relay, Android/APK/WebView physical-device acceptance, offline cold start, RTL/accessibility, performance/profiling and release gates.

Limits: CI #949 browser coverage is Chromium desktop/mobile viewport emulation, not physical-device acceptance. Multiplayer UI test exits from the guest name modal without creating a room; real local relay/WebRTC coverage remains a separate CI gate. Historical #964/CI #837 remains 81/100 incomplete; #978 remains UNRECONSTRUCTED; #1013 documentation-only. No #1014.


## Latest roadmap verification — CI #953 (2026-12-09)

- Run `48402046708`, Job `148661923450`, SUCCESS on documentation reconciliation HEAD `a101bb34c6d84ab4519f6cbc5567d05ca835408e`; underlying source/test baseline `0b239393d34b50bada86b48c74e57d5337d02312` unchanged.
- Unit 869/869; OCGCore integration 171/171; Fuzz 100/100; CPU benchmark 100/100 (Hard 79–21 vs Normal 21–79, depth 1); build PASS; route/Settings/Duel 24/24; DeckEditor IO 17/17; Deck-top 12/12; image loader 9/9; local Worker/WebRTC 39/39; Manifest and message matrix generated; Artifact `16335345234`, SHA-256 `ff8439c5675d039ca5b7a4bf1b817cf56246f22630d3052da1626fde419311f8`.
- No product code or test files changed by the documentation reconciliation. No audit point #1014.


## Next verified sequence — after SELECT_SUM Mixed Zone Run #39 and CI #1004 (2026-12-10)

1. **SELECT_SUM mixed-controller / mandatory-group discovery:** find an authentic Project Ignis official script and pinned-Core duel where eligible cards genuinely span different controllers or Core supplies a non-empty mandatory selection group. Do not synthesize `selects_must` or infer support from same-controller Hand/MZONE.
2. **SELECT_SUM family differential:** reuse the successful Puppet Magic and Tokusano diagnostics as bounded regressions; continue only with real prompts that can prove a pointer/order divergence or a distinct untested selection contract. Overall status remains PARTIAL / NOT_PROVEN.
3. **MUST_ATTACK natural lifecycle:** continue genuine Core-generated source/target departure, multiple groups, Replay and restricted-target RETRY cases; keep Staunch Defender as one bounded case.
4. **ANNOUNCE_CARD / Terra Firma:** complete opcode parity, information-policy review and prompt-origin tracing; clear the 15 OCGCore message review flags with case-specific evidence.
5. **Data and trace reconciliation:** map raw Fuzz 651 codes to manifest 648; inspect 28 raw chain snapshot count differences; inspect seven terminal-WIN sessions without separate CHAIN_END before completion; reconcile CDB/script/Arabic/art gaps.
6. **Transient UI error:** keep browser pageerror stack capture. CI #1002 observed `video_id` once; CI #1004 reran all 24 routes with no page errors and no production music change. Do not patch `src/app/music.ts` unless a new stack/reproduction identifies the exact callback.
7. **Release-quality work:** external NAT/STUN/TURN and relay trust/signatures; physical Android/WebView; Offline cold start and local resources; privacy/security, memory/performance/thermal/soak and release acceptance.

CI #1004 proves only its recorded suites and local test environment. It does not certify public networking, physical Android, Offline cold-start, CPU search-depth improvement, or release readiness. Historical #964/CI #837 remains 81/100 incomplete; #978 remains UNRECONSTRUCTED; #1013 remains documentation-only; do not create #1014 from a CI number.


## Verification checkpoint — documentation HEAD passed (2026-12-10)

## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.

Continue with the unresolved sequence above; this confirmation does not reorder or close those work items.

## Latest verification checkpoint (2026-12-10)

## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.

Proceed with the previously listed unresolved work; this repeat does not close any broader engine family.

## Authoritative next sequence after CI #1128 / Diagnostic #163 — 12 December 2026

1. **Finish TASK-002 without overstating the result.** CI #1128 passed the authentic same-chain simultaneous source+attacker departure case: Compulsory returned Evil Hero Malicious Fiend to the Extra Deck, Sakuretsu Armor destroyed Dark Elf, Core offered the remaining Battle Ox, and Battle Ox attacked Feral Imp. Trace `rejected=[]`; this did not reproduce a natural restricted-target RETRY. The next bounded probe is source departure later during attack replay / remaining authentic original-script lifecycle cases. Keep injected negative controls separate. Close only after a natural Core RETRY is reproduced or a bounded NOT_REPRODUCED report is completed.
2. **Continue SELECT_SUM differential (TASK-003).** Investigate official mixed-controller / mandatory-group caller reachability, pointer/order and zero-contribution cases. Diagnostic #163 repeats bounded Puppet Magic and Tokusano cases; synthetic mandatory-list behavior is not official caller evidence. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
3. **Complete ANNOUNCE_CARD and Terra Firma trace (TASK-004).** Map opcodes and candidates through original scripts, Core, local evaluator, human prompt, CPU and Lockstep; trace the 14 prompt-origin cases.
4. **Audit external networking and trust (TASK-008).** Inspect bad-signature handling across every receive path, then validate public STUN/TURN/NAT using controlled external peers. Local relay/WebRTC success is not public connectivity proof.
5. **Review OCGCore message matrix flags (TASK-005).** Classify each of the 15 review-required entries against writer/parser/projection/UI/CPU/Lockstep/replay. Do not count flags as defects without evidence.
6. **Reconcile card data and artwork (TASK-006/007).** Classify the six unmatched Fuzz passcodes and duplicate manifest entries; rebuild CDB/Arabic/artwork provenance, local-bundle/fetchability and licensing evidence.
7. **Validate platform and offline behavior (TASK-009/010).** Run physical Android/WebView and offline cold-start tests; desktop mobile emulation or browser build alone is insufficient.
8. **Define privacy/performance/release acceptance (TASK-011).** Establish measurable budgets and security/privacy evidence. Keep CPU strategic-depth work (TASK-012) deferred until engine/prompt correctness is stable.

CI #1128 is the latest full application quality gate on exact code/test HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`; Diagnostic #163 is bounded SELECT_SUM evidence on the same HEAD. PR #2 remains Draft/Open/Not merged; main is unchanged. No merge or deployment is implied.
Detailed metrics, artifacts and trace boundaries are in `AUDIT/RECONCILIATION_2026-12-12_CI1128_DIAGNOSTIC163_PROJECT_CONTROL_SYNC.md`.

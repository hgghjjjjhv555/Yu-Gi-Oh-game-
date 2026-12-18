## Latest verified checkpoint — CI #1230 / Diagnostic #265 / Spirit Elimination MZONE SELECT_SUM (14 December 2026)

- [CI #1230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753): SUCCESS24/24 on `794939a33888a7be2429ddf93cfadf3ec7b9e0c1`. Project Control5/5, source-scope5/5; unit869/0fail; integration191pass/0fail/3skip.
- [Diagnostic #265](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751): SUCCESS15/15; five focused pinned-Core tests pass/0 fail/0 skip, including Spirit Elimination / Spacetime MZONE.
- Spirit Elimination 69832741 activated from Hand and moved Hand→SZONE→GY. Its player effect enabled the original `aux.SpElimFilter(c,true)` MZONE branch of Spacetime 39041729. Core SELECT_SUM amount4/min2/max99, mandatory=[], exactly Gallim 43332022 + Stauriko 48411996 Level2 from controller face-up MZONE; CPU/Adapter/Lockstep accepted, Core RETRY0, both materials left MZONE, Spacetime Hand→SZONE→GY, Level4 Stego20568404 summoned from Hand, chain ended.
- Original pinned sources/CDB rows and revisions are detailed in [reconciliation](AUDIT/RECONCILIATION_2026-12-14_CI1227_CI1230_DIAGNOSTICS262_265_SPACETIME_MZONE.md). No synthetic prompts/cards, Lua edits or production changes.
- Seven bounded original-script real-Core SELECT_SUM paths evidenced. Mandatory, same-prompt cross-controller, zero-contribution, exhaustive pointer/zone-order and universal parity remain open; TASK-003 OPEN / FND-002 PARTIAL_NOT_PROVEN.
- Failed CI #1229 / Diagnostic #264 were incorrect test postconditions expecting a Normal Spell to stay SZONE after resolving. Live prompt/material selection reached; no engine regression demonstrated. Corrected test passes on #1230/#265.
- Fuzz100/100; 71,639 prompts/responses, 0 rejected/unanswered; 71,739 snapshots; 7,247 UID checks; 2,948,806 projected-card checks; zero chain snapshot/UID/field mismatches. Twenty-eight raw chain-history differences retained separately.
- CPU100 duels/50 mirrored pairs; Hard79–21, Normal21–79; zero draws/rejections. Internal benchmark, not general strategy superiority.
- Build/browser/DeckEditor/image loader/local networking/manifest/message matrix passed.
- Artifacts: CI #16787487193, 2,410,719 bytes, SHA-256 `1b90d002a9226c1ad397fd1f7ccd26d9e0a214aa82a209cf9c7c2e62a31b566e`; Diagnostic #16786300475, 6,991 bytes, SHA-256 `05f9dbc246d4fe69ede43978a4c36bbfe02827163675790ddd615978e35bc210`.
- Main unchanged; PR #2 Open/Draft/Not merged; no deployment.

---

## Latest verified checkpoint — CI #1207 / Diagnostic #242 / Jurrac Stego mixed Hand/Deck SELECT_SUM (14 December 2026)

- [CI #1207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562): SUCCESS 24/24 on exact HEAD 7ace3252614f9e755607b3b8d26e927835d877fd. Unit 869 passed / 0 failed; OCGCore/Duel integration 190 passed / 0 failed / 3 skipped; Project Control 5/5; source-scope 5/5.
- [Diagnostic #242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556): SUCCESS 15/15, 4/4 focused real-Core tests (SELECT_SUM permutation, Ferret Flames, Ritual Raven, Jurrac Stego).
- New test tests/integration/ocgcore-select-sum-link-value.test.ts: original Jurrac Stego (20568404) selects itself for destruction; original Jurrac Guaiba (11012887, Level 4) leaves Deck for GY; Core then emits exact SELECT_SUM amount 4 with Stauriko (48411996, Level 2) from Deck and Gallim (43332022, Level 2) from Hand. No mandatory cards. Hard CPU selects both; Adapter and Lockstep accept; Core ACCEPT selected=2 / amount=4 with zero RETRY; both cards are physically Special Summoned.
- Pinned original CardScripts/CDB revisions remain 9a5738639924bbbf3b86c4599f3f7e70ea8711a6 and 172462f1e7405c7544cc256471d3310df6e6b7c3. All four preflight rows and official scripts are present.
- CI #1207 Fuzz: 100/100 duels; 71,639 prompts/responses; 0 rejected/unanswered; 71,739 snapshots; 0 chain snapshot, UID and field-state mismatches. Twenty-eight raw chain-history count differences remain separately recorded. CPU: 50/50 valid mirrored pairs, Hard 79/21, Normal 21/79; zero draws. Build, browser, local networking, image loader and generated manifests passed.
- Artifacts: CI #1207 #16748615405 (2,613,187 bytes; SHA-256 130bc3fdf52cccd5dd23945a75b5955df0fed38de528fa4c946afaee286b82b0); Diagnostic #242 #16746211479 (5,046 bytes; SHA-256 b52be64d922020244f360fc414288fd764121c4ecdeb9235892806033afb4e0b).
- Intermediate failures #1205/#240 and #1206/#241 are classified as test-only response-shape mistakes. The test supplied indices rather than indicies, so Stego's destruction selection was not applied; the same prompt repeated before SELECT_SUM. The corrected test passes; no engine defect was reproduced.
- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. Five bounded cases now have original-script runtime evidence; mandatory, same-prompt cross-controller, zero-contribution and exhaustive pointer/zone behavior remain open. Fafnir remains NOT_RUNTIME_PROVEN because four original pinned CDB rows are absent.

---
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

## Historical complete quality gate — CI #1060 / Diagnostic #95 (11 December 2026)

- [CI #1060](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938091) / Run `48666938091` / Job `149582467279` — SUCCESS, **24/24 steps** on exact HEAD `7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20`.
- Unit **869/869 PASS**؛ OCGCore/Duel integration **175 total: 174 PASS / 0 FAIL / 1 SKIP**؛ the skip is the separately run diagnostic.
- New MUST_ATTACK triple-group regression **PASS**: two original Taunt copies + original Staunch Defender; distinct three targets; defender's Core SELECT_CARD prompt contained exactly the three legal restricted targets and excluded Saggi decoy; same Battle Phase continued and both CPU attackers selected only permitted targets; zero rejected responses.
- Seeded Fuzz **100/100 duels complete**؛ 71,639 prompt/response؛ 0 unanswered/rejected/guard surrender؛ 71,739 field/chain snapshots؛ 7,012 Core/projected chain links؛ 7,247 UID identity checks؛ 2,948,806 projected-card checks؛ 0 recorded chain-snapshot/UID/field-state mismatch. 28 raw chain-history count differences؛ 7 sessions lacked a separate CHAIN_END only after terminal WIN؛ 0 after other termination.
- CPU **100/100 duels**؛ 50/50 mirrored pairs؛ Hard 79 wins / 21 losses؛ Normal 21 / 79؛ 0 draws/rejected؛ average 16.6 turns؛ depth-1 heuristic only.
- Production build PASS؛ Deck-top PASS؛ DeckEditor desktop/mobile PASS؛ app routes/Settings/Duel PASS with `pageErrors: []`؛ DeckEditor I/O 17/17 scenarios؛ real Phaser image-loader lifecycle PASS؛ local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep PASS؛ manifest and message matrix gates PASS.
- CI artifact `16466565473`, 1,897,628 bytes, SHA-256 `3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263`.

## Diagnostic #95 — SELECT_SUM

- [Run 48666938008](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938008) / Job `149582466515` — SUCCESS، 15/15 workflow steps؛ real-Core diagnostic test 1/1.
- Natural Puppet Magic exact sum accepted؛ deliberately incomplete permuted order caused Core RETRY then correct 3+3 ACCEPT. Synthetic mandatory-list emitted `must=1`؛ invalid optional selection caused Core RETRY؛ valid mandatory Level 4 + optional Level 2 ACCEPT؛ Adapter/CPU/Lockstep accepted.
- Artifact `16465990703`, 2,109 bytes, SHA-256 `fdeb81adfb687badc6e0675c55a84fa2351dc6d94811addd0f6a69e0c234ce75`.
- Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**; synthetic mandatory-list is bounded contract proof, not official-card call-site coverage.

## Test-fixture debugging history — retained, not engine defects

- CI #1058 (run `48666117880`) failed in the new fixture with `Unknown card undefined` at `codeFor(card.id)`; projected view cards carry the definition identifier at `card.def.id`. No engine source failure.
- CI #1059 (run `48666522265`) then reached assertions but failed because Obelisk cannot be targeted by card effects, so it was an invalid Taunt target.
- Changed only the test fixture: `card.def.id`, and targetable normal monster Goblin Attack Force instead of Obelisk. CI #1060 passed.
- No production, official Lua, CDB, WASM or OCGCore source change.

## Remaining engine audit queue

- MUST_ATTACK BOUNDED PASS for #926/#928/#932/#933/#939/#943/#960 and three-group #1060. Remaining source/target departure during replay/chain and natural Core-generated restricted-target RETRY unproven.
- ANNOUNCE_CARD/Terra Firma/15 message flags remain partial.
- Six fuzz-observed passcodes outside Manifest; CDB/Arabic/art/licensing provenance remains.
- Local networking is not public NAT/STUN/TURN; Chromium emulation is not physical Android/WebView; offline/local assets and release gates remain open.
- PR #2 Open/Draft/Not merged; main unchanged.


## البيئة التاريخية عند بداية التدقيق — 21 نوفمبر 2026

## البيئة التاريخية عند بداية التدقيق — 21 نوفمبر 2026



| العنصر | القيمة |
|---|---|
| نظام التشغيل | Linux container |
| Node.js | v22.16.0 |
| npm | 10.9.2 |
| TypeScript used for fallback parser/diagnostics | Global 5.8.3 (lockfile range pins project TS 5.6.3; local package was not installed) |
| إصدار Node المطلوب في `package.json` | 24.x |
| `node_modules` | لم تُثبت اعتماديات الإنتاج. وُجد مؤقتًا adapter محلي لثوابت Enums فقط أثناء اختبارات Projection/Lockstep، ثم أزيل قبل التسليم؛ لا توجد `nostr-tools`, `tsx`, Phaser أو Vite |
| `assets/ocgcore/duel.json.gz` | غير موجود |
| npm registry | غير قابل للوصول من البيئة؛ `npm ping` رجع `EAI_AGAIN registry.npmjs.org` |
| Git metadata | غير متضمن في الأرشيف |

تم استخدام محمّل TypeScript مؤقت مبني على TypeScript العالمي لتشغيل بعض مجموعات Node test التي لا تحتاج اعتماديات خارجية. هذا ليس بديلًا رسميًا لـ`tsx` أو `npm test`، ولا يشكل إثباتًا لبناء المنتج.

## الاختبارات المكتملة

| المجموعة | الملفات/المجال | الحالات الناجحة |
|---|---|---:|
| مسارات مستقلة قليلة الاعتماد | `accounts.test.ts`, `accountsRoutes.test.ts`, `dialogLifecycle.test.ts`, `fetchWithTimeout.test.ts`, `gameRelay.test.ts`, `lruCache.test.ts` | 46 |
| أدوات المحرك/الواجهة | `bundleValidation.test.ts`, `fieldPlacement.test.ts`, `cpuPolicy.test.ts`, `playbackIntent.test.ts`, `scopedInFlight.test.ts`, `selectionOptions.test.ts`, `touchScroll.test.ts`, `sceneWait.test.ts`, `sceneTween.test.ts` | 45 |
| لغات الواجهة | `tests/i18n.test.ts` | 19 من 20؛ فحوص القواميس نجحت، والاختبار الأخير محجوب بملف البطاقة المفقود |
| قواعد المحاكي | `tests/engine/engine.test.ts` | 22 |
| محاكاة المبارزات/CPU | `tests/engine/duels.test.ts` | 4 |
| Worker TURN/Relay | `tests/engine/turn.test.ts` | 9 |
| بيانات Deck/AI/بطاقات مساندة | `ai.test.ts`, `attackTarget.test.ts`, `banlist.test.ts`, `deckCodes.test.ts`, `decks.test.ts`, `extraDeckActions.test.ts`, `fieldMat.test.ts`, `portraits.test.ts` | 31 |
| **المجموع** | تشغيلات مستقلة مكتملة، ومجموعات الملفات غير متداخلة | **176** |

الاختبار الوحيد غير المكتمل في مجموعة الترجمة حاول قراءة `assets/ocgcore/duel.json.gz` وانتهى بـENOENT. لا يُصنف ذلك كفشل ترجمة أو غياب نص بطاقة مثبت.

## فحوص ساكنة

| الفحص | النتيجة |
|---|---|
| تحليل صياغة TypeScript/TSX بواسطة TypeScript Parser | 200 ملفًا؛ 0 syntax errors |
| `node --check` لملفات JavaScript/MJS/CJS | 8 ملفات؛ 0 أخطاء صياغة |
| قراءة ملفات JSON | 13 ملفًا؛ 0 أخطاء parsing |
| TypeScript semantic check (`tsc --noEmit -p tsconfig.build.json --pretty false`) | لم ينجح كفحص كامل: 612 تشخيصًا في غياب الاعتماديات وتعريفات الحزم. يتضمن الناتج 30 خطأ module resolution و407 تشخيصات TS2339 و89 TS7006 وغيرها، ومعظمها متسلسل من غياب Phaser/Vite/OCGCore/Trystero/Nostr/fflate. تشخيص ES2020/ErrorOptions السابق وبعض تشخيصات strict-null/العقود التي عولجت لم تعد تظهر في إعادة الفحص؛ لكن لا يوجد نجاح نهائي موثوق للـtypecheck الكامل. |

## محاولات محجوبة/غير منفذة

| الأمر/المجال | الحالة | السبب |
|---|---|---|
| `npm ci --ignore-scripts --no-audit --no-fund` | BLOCKED | تعذر الوصول إلى npm registry من البيئة؛ لم تثبت الاعتماديات |
| `npm test` / `npm run test:unit` الرسمي | BLOCKED | `tsx` والحزم غير مثبتة، Node 24 غير متوفر |
| `npm run build` | BLOCKED | يتطلب Node 24، الاعتماديات، ثم تنزيل وتحضير OCGCore bundle |
| `npm run check` | BLOCKED | CLI `tsx` غير مثبت؛ لم يُعلن selftest ناجحًا |
| `npm run test:integration` و`npm run test:ocgcore` | BLOCKED | تتطلب الحزمة الفعلية `ocgcore-wasm` وملف `duel.json.gz` المولد |
| Nostr lobby integration | BLOCKED | `nostr-tools` غير مثبتة؛ لم نستبدلها بـMock |
| المتصفح E2E وPlaywright | NOT RUN | لم تتوفر بيئة اعتماديات/متصفح معتمدة في هذه الجولة |
| Android فعلي | NOT RUN | لا محاكي/جهاز متاح |
| اختبار WebRTC بين شبكتين، STUN/TURN خارجي | NOT RUN | يتطلب متصفحين وشبكتين وإعداد TURN/relays حيًا |
| نشر Cloudflare/D1/Discord OAuth | NOT RUN | لا يوجد تفويض أو أسرار نشر؛ لم تجر أي تغييرات إنتاجية |
| Profiling جلسة طويلة | NOT RUN | لم تتوفر جلسة تشغيل حقيقية وأدوات قياس عملية |

كان هناك تشغيل شامل واسع انتهى بمهلة وقت الحاوية؛ لم يُحسب على أنه اجتاز أو فشل. أُعيد تشغيل مجموعات الاختبار الصغيرة ذات الصلة بشكل مستقل لتقديم نتائج حاسمة قابلة للتفسير.

## الاستنتاج

تم إثبات 176 حالة اختبار في مجموعات منفصلة، مع فحوص syntax/JSON نظيفة وإصلاحات موثقة. هذا دليل مفيد على أجزاء محددة من المحاكي والـWorker والأدوات والترجمات، لكنه لا يثبت نجاح build الرسمي أو صحة OCGCore/WASM الفعلية أو شبكة متعددة اللاعبين عبر الإنترنت أو توافق Android. يجب إعادة هذه الفحوص على Node.js 24 بعد تثبيت الاعتماديات وتوليد bundle المحرك.

## الجولة الثانية المستقلة — اختبارات الإصلاحات الجديدة

| الاختبار | النتيجة | الحدود |
|---|---:|---|
| `tests/engine/ocgcoreProjection.test.ts` | 39/39 اجتازت | استخدم تشغيل المصدر مع adapter مؤقت لثوابت/Enums `ocgcore-wasm` فقط كي تُحمّل الطبقة؛ لم يتضمن المحرك أو WASM أو قواعد CDB/Lua، ولذلك لا يُعد اختبار OCGCore حقيقيًا. حُذف هذا adapter قبل تجهيز الأرشيف النهائي. |
| `tests/engine/cpuPolicy.test.ts` | 13/13 اجتازت | إعادة تشغيل لمجموعة سياسة CPU؛ لا تثبت جودة CPU خلال مباريات OCGCore حقيقية. |
| `tests/engine/fieldPlacement.test.ts` | 2/2 اجتازت | اختبار تحويل مواضع/اختيارات TypeScript فقط. |
| Lockstep focused harness | 3 سيناريوهات اجتازت | استورد فئة `Lockstep` الحقيقية: out-of-turn أثناء اختيار محلي معلّق، out-of-turn محفوظ مسبقًا، وتبادل mirrored طبيعي. استخدم adapter enum-only لتعريف أنواع OCG؛ لا يغطي Trystero أو Nostr أو WebRTC. |
| `node --check worker/index.js`, `worker/relay.js`, `worker/accounts.js` | 3/3 اجتازت | صياغة JavaScript فقط، وليست اختبارات Cloudflare runtime أو D1 أو OAuth حي. |
| Transpile لصيغ TypeScript/TSX المعدلة | 4 ملفات بلا أخطاء صياغة | `transpileModule` لا يقوم بفحص TypeScript الدلالي الكامل ولا يعادل `tsc` الرسمي. |

لا تجمع هذه الأعداد آليًا مع مجموع 176 في قسم الاختبارات السابقة: `cpuPolicy` و`fieldPlacement` أُعيد تشغيلهما وهما مدرجان أصلًا في المجموعة السابقة، بينما Projection وLockstep موجهتان/مختلفتان في المستوى. كما أن Lockstep harness ليس ملف اختبار Node رسميًا.

### تأكيدات الجولة الثانية

- تم تغيير سياسة UID فقط عندما لا يمكن إثبات الهوية الفيزيائية من snapshot؛ عند الغموض يجري إبطال الهوية السابقة بدل تخمينها.
- اختبار `SHUFFLE_HAND` all-hidden أصبح يعالج side الصحيح ويثبت إزالة UID القديمة بالفعل.
- وصول packet للقرار المحلي الحالي أثناء انتظار الإجابة يُرفض بدل تخزينه كقرار مبكر.
- لم يُشغّل build رسمي جديد، ولم يتم تشغيل OCGCore/WASM أو Nostr/WebRTC/E2E؛ تبقى قيود البيئة السابقة كما هي.


## الجولة الثالثة — إعادة تشغيل الاختبارات والتدقيق المستقل

### مجموعات اكتملت في هذه الجولة

| الأمر/المجموعة | النتيجة | التفسير
|---|---:|---|
| `accounts.test.ts`, `accountsRoutes.test.ts`, `gameRelay.test.ts`, `fetchWithTimeout.test.ts`, `decks.test.ts` | 52/52 | اجتازت هذه المجموعة مجددًا، وتشمل حدود مدخلات الحسابات، التوثيق، idempotency للتقارير، D1 migration، معدل Relay، وبيانات Deck.
| `bundleValidation.test.ts`, `cpuPolicy.test.ts`, `fieldPlacement.test.ts`, `ocgcoreProjection.test.ts` | 62/62 | اجتازت؛ تتضمن التحقق من الحزمة، CPU selection policy، تحويل المناطق، وProjection / UID / Token / Equip / Target / shuffle / swap / reload. Projection يختبر طبقة TypeScript مع enum-only adapter، وليس OCGCore/WASM الحقيقي.
| `ai.test.ts`, `duels.test.ts`, `engine.test.ts` | 30/30 | اجتازت؛ تشمل سيناريوهات CPU ومباريات الخصوم وقواعد المحاكي والسلاسل والتكاليف والرموز واستدعاءات خاصة. هذه محاكاة TypeScript ولا تثبت تطابق OCGCore.
| `tests/i18n.test.ts` | 19/20 | نجحت ترجمات اللغات الثماني والمتغيرات ومفاتيح المصدر؛ الاختبار العشرون محجوب بسبب غياب `assets/ocgcore/duel.json.gz`.
| **المجموع المرصود في المجموعات أعلاه** | **163 passed, 1 blocked** | الأرقام تخص عمليات التشغيل المدرجة هنا فقط؛ لا تُجمع مع تاريخ التشغيل السابق لتجنب تكرار الاختبارات.

### فحوص إضافية

- فحص صياغة TypeScript/TSX باستخدام `transpileModule` شمل 183 ملفًا من `src/` و`tests/` باستثناء declaration files (`.d.ts`): صفر تشخيصات صياغية. هذا ليس typecheck دلاليًا.
- أُعيد تدقيق `validResponseFor` مقابل `src/ocgcore/choices.ts` ولم يظهر تعارض قابل للإثبات؛ لم يجر تعديل عقد Prompt/Response دون دليل.
- أضيفت اختبارات `tests/engine/lobby.test.ts` لرسائل Relay المشوهة وتعطل publish أثناء `close()`، لكن `lobby.test.ts` لم يُشغّل لأن `nostr-tools` غير مثبت. حالة الكود `FIXED` والاختبار `BLOCKED`، لا `UNIT_VERIFIED`.
- دفعة اختبار واسعة أخرى انتهت بمهلة الحاوية قبل اكتمالها؛ لم تُحسب نتائجها الجزئية. أُعيد تشغيل مجموعة `ai/duels/engine` منفصلة واكتملت 30/30.

### حالات لم تتغير

- `npm ci`, أوامر `npm test` الرسمية، `npm run build`، `npm run test:integration`, `npm run test:ocgcore` ما زالت BLOCKED بسبب Node 22 بدل 24، تعذر registry، وغياب حزم الإنتاج وملف bundle.
- اختبار Lobby الحقيقي، WebRTC/Nostr عبر Relay حي، المتصفح E2E، Android، Cloudflare deployment، وprofiling جلسة طويلة لم تُنفذ.

## الجولة الرابعة — محاولة تشغيل OCGCore/WASM/CDB/Lua الفعلية (2026-11-20)

### النتيجة الحاسمة

**لم يبدأ محرك OCGCore الفعلي.** لا توجد في النسخة الحالية أي من الملفات المولدة `assets/ocgcore/duel.json.gz` أو `assets/ocgcore/data.json.gz`، ولا توجد ملفات `cards.cdb` أو Lua scripts محلية أو ملفات WASM مضمّنة في شجرة المشروع. كما أن `node_modules` غير موجودة.

| الأمر/الفحص | النتيجة | الدليل/الحدود |
|---|---|---|
| فحص runtime assets داخل شجرة المشروع | BLOCKED | لا CDB أو Lua أو WASM أو gz bundle؛ لا يجوز استنتاج نجاح/فشل قواعد المحرك من غيابها. |
| `node -v` | `v22.16.0` | يخالف `engines.node = 24.x` في `package.json`. |
| `npm run prepare:ocgcore` | BLOCKED قبل اكتمال التحضير | بدأ السكربت، ثم فشل `git fetch` لأول مصدر مثبت `ProjectIgnis/CardScripts` برسالة `Could not resolve host: github.com` (DNS `EAI_AGAIN`/تعذر حل الاسم). لم يصل إلى تنزيل BabelCDB أو locale، ولم ينشئ bundle. |
| `npm view ocgcore-wasm@0.1.6 dist.tarball` | BLOCKED | npm registry غير قابل للوصول: `EAI_AGAIN registry.npmjs.org`. |
| `npm run test:ocgcore` | NOT RUN | يعتمد على `prepare:ocgcore` الذي فشل قبل تجهيز البيانات، كما أن حزمة npm غير مثبتة. |
| `npm run test:integration` | NOT RUN | لا bundle ولا اعتماديات ولا Node 24. |
| `npm run build` | NOT RUN | يتوقف مسار البناء على التحضير نفسه، ثم `tsx` وTypeScript/Vite؛ لم يُدّع نجاحه. |
| التحقق من كل رسائل OCGCore في runtime حقيقي | BLOCKED | لا توجد جلسة Core؛ لذلك لم تُرسل استجابات فعلية ولم تُلتقط الرسائل من WASM. |
| Lua execution وCDB cardReader | BLOCKED | لا scripts أو قاعدة بيانات فعلية متاحة، ولم يُستخدم Mock بديل. |

### نطاق ما يمكن وما لا يمكن استنتاجه

- تم فحص مسارات الدمج الفعلية في `src/ocgcore/runtime.ts` و`session.ts` و`duel.ts`، وكذلك سكربتات `prepare-ocgcore.mjs` و`trim-ocgcore.ts` واختبارات `tests/integration/ocgcore.test.ts`.
- مصدر المشروع يحدد الإصدارات المرجعية للـCardScripts وBabelCDB وDistribution locale، ويحوّل CDB إلى bundle مضغوطة ثم يقلصها إلى البطاقات والسكربتات المطلوبة. لكن هذه السلسلة لم تكتمل في هذه البيئة.
- لا توجد نتيجة اختبار حقيقية لأي من `MOVE`, `POS_CHANGE`, `SHUFFLE_SET_CARD`, `SWAP`, `SWAP_GRAVE_DECK`, `REVERSE_DECK`, `DECK_TOP`, `RELOAD_FIELD`, `DRAW`, `SUMMON`, `CHAIN`, `TARGET`, `EQUIP`, counters أو Token على WASM. مراجعة handlers واختبارات Projection السابقة لا تستبدل هذه النتيجة.
- لا يمكن اعتماد خصوصية `DECK_TOP` أو all-hidden، ولا صحة UID/Equip/Target بعد الرسائل المتتابعة، ولا دقة تزامن projection مع field snapshot، دون التقاط رسائل Core حقيقية من نسخة الحزمة المثبتة.
- لا توجد تغييرات في قواعد اللعبة أو ملفات المحرك في هذه الجولة؛ لم تُجر أي محاولة لتجاوز العائق باستخدام Mock أو Stub.

### ما يلزم لإغلاق الحاجز

1. توفير Node.js 24.x.
2. توفير اتصال DNS/HTTPS إلى `github.com` و`raw.githubusercontent.com` و`registry.npmjs.org`، أو تزويد البيئة بمصادر محلية مطابقة تمامًا للـrevisions المثبتة في `prepare-ocgcore.mjs`.
3. تثبيت lockfile باستخدام `npm ci`.
4. تشغيل `npm run prepare:ocgcore` ثم التحقق من وجود bundle الناتجة ومراجعة بصمتها وعدد البطاقات والسكربتات.
5. تشغيل `npm run test:ocgcore`, `npm run test:integration`, `npm run build`، ثم اختبارات رسائل/خصوصية/مزامنة موجهة على المحرك الحقيقي.

**الحالة النهائية لهذه الجولة: BLOCKED — لا يوجد دليل تشغيل OCGCore/WASM/CDB/Lua حقيقي.** لا ترفع YGO-AUD-006 أو YGO-AUD-009 إلى VERIFIED بناءً على هذه المحاولة.

## الجولة الخامسة — إعادة الفحص وإصلاح selftest (2026-11-20)

### البيئة الفعلية

| الأداة | الإصدار/الحالة |
|---|---|
| Node.js | `v22.16.0` — غير مطابق `engines.node = 24.x` |
| npm | `10.9.2` |
| TypeScript العالمي | `5.8.3` |
| الاعتماديات | `npm ci` لم يكتمل بسبب DNS/عدم الوصول إلى npm registry؛ `npm ci --offline` فشل `ENOTCACHED` لحزمة `web-vitals-6.2.3` |
| OCGCore data | `assets/ocgcore` فارغ؛ لا CDB/Lua/WASM/gzip |

### الأوامر الرسمية ذات الصلة

| الأمر | النتيجة | التفسير |
|---|---|---|
| `npm test` | FAIL (exit 127) | `tsx: not found`؛ لم تبدأ مجموعة unit الرسمية |
| `npm run check` | FAIL (exit 127) | `tsx: not found`؛ لا نتيجة رسمية للأمر |
| `npm run prepare:ocgcore` | BLOCKED (exit 1) | `git fetch` تعذر عند `github.com` بسبب DNS |
| `npm run test:ocgcore` | BLOCKED قبل الاختبارات | يعتمد على prepare الذي فشل، مع اعتماديات غير مثبتة |
| `npm run test:integration` | BLOCKED قبل الاختبارات | نفس حاجز prepare والأصول |
| `npm run build` | BLOCKED قبل TypeScript/Vite | سكربت البناء بدأ لكنه توقف عند تجهيز OCGCore؛ لم يكتمل build |
| `npm run verify:original` | BLOCKED | `.recovery/original` غير موجود في الأرشيف |

### فحص TypeScript والمسارات

- `tsc --project tsconfig.build.json --pretty false --noEmit` باستخدام TypeScript العالمي 5.8.3 انتهى بـ576 diagnostics. السبب الغالب غياب حزم وأنواع `phaser`, `ocgcore-wasm`, `nostr-tools`, `trystero`, `@trystero-p2p/core`, `@sentry/browser`, `fflate`؛ ظهرت بعدها أخطاء implicit-any وImportMeta ونتائج مشتقة. لا يصح تصنيف المجموع كله كعيوب مصدر مؤكدة أو اعتباره نجاحًا.
- خطأ bigint التاريخي عند `lockstep.ts:156` لم يظهر في المصدر الحالي/الخط الحالي. هذا لا يعوض typecheck كاملًا.
- تحليل syntax: 201 TS/TSX دون Syntax diagnostics؛ `node --check` 8/8 JS/MJS؛ 14/14 JSON؛ 156 import/export targets نشطة بفحص AST دون مسارات نسبية مفقودة.

### اختبارات بديلة منفذة

استخدم محمّل TypeScript خارجيًا في `/tmp/ygo-ts-loader.mjs` لأن `tsx` غير مثبت. هذا مسار fallback للاختبارات المحلية، وليس بديلًا مكافئًا لـ`npm test` أو `tsc` أو Vite:

| المجموعة | النتيجة |
|---|---|
| Card tests `tests/cards/*.test.ts` | 514/514 PASS |
| `tests/engine/selftestValidation.test.ts` | 2/2 PASS |
| Worker accounts | 19/19 PASS |
| Worker account routes | 4/4 PASS |
| Worker GameRelay | 12/12 PASS |
| Worker turn routes | 9/9 PASS |
| Engine/CPU/UI/Deck/Touch/Scene utility groups المنفصلة | اجتازت المجموعات المنفذة؛ انظر السجلات التفصيلية في مخرجات التدقيق |
| i18n | 19/20؛ الفشل الوحيد يتطلب `assets/ocgcore/duel.json.gz` غير الموجود في `card-text-supplement` |
| selftest المحلي | 60 مباراة PASS؛ P0=34، P1=26، draw=0؛ متوسط 12.7 دور |
| Fuzz للمحرك المحلي | 50 مباراة PASS؛ متوسط 14.0 دور؛ 243 بطاقة مختلفة حُلّت تأثيراتها |

لا نجمع هنا كل المجموعات المتداخلة في رقم إجمالي واحد حتى لا نكرر الاختبارات أو نخلط مجموعة كبيرة بدأت ثم توقفت عند timeout مع مجموعات مكتملة مستقلة. كل مجموعة مكتملة أعلاه تحمل نتيجتها الخاصة.

### ملاحظات OCGCore والتكامل

لا توجد نتيجة اختبار حقيقية للحالات الست السابقة (Monster Reborn, Panther Warrior, Pot of Greed/Trap, Card Trooper, second Continuous Trap, Big Eye) لأن OCGCore لم يُجهّز ولم تبدأ test harness المعتمدة عليه. كذلك لم يبدأ integration suite أو lockstep/replay mirrored duel أو Browser E2E. لا يوجد WebRTC peer test أو TURN credentials أو Cloudflare Remote/Production أو Discord OAuth حي.

### تصنيف النتائج

- **PASS:** syntax/import scans، مجموعات الاختبارات المحلية المنفصلة المدرجة، 60 legacy CPU duels، 50 legacy fuzz duels.
- **FAIL:** `npm test` و`npm run check` يفشلان لأن `tsx` غير مثبت؛ و19/20 i18n مع فشل supplement بسبب ملف بيانات غائب.
- **BLOCKED:** npm ci، prepare OCGCore، OCGCore/WASM، integration، build، complete TypeScript check، verify-original، remote Worker/D1.
- **NOT TESTED:** Browser E2E/Android، WebRTC peer-to-peer/TURN، live Nostr relay event، OAuth خارجي، production.

### مخرجات وقيود إضافية

تفاصيل خريطة الأنظمة، وتحقق التعديلات السابقة، والـpaths في `DEEP_AUDIT_REPORT.md`, `MODIFICATION_VERIFICATION.md`, `INTEGRATION_AND_PATH_AUDIT.md`. المخاطر المفتوحة ومتطلبات إغلاقها في `REMAINING_RISKS.md`.

### تحقق نهائي بعد تحديث الوثائق (إعادة تشغيل من مجلد العمل)

- `tests/engine/selftestValidation.test.ts`: 2/2 PASS.
- `src/engine/selftest.ts 60`: 60 مباراة PASS؛ P0=34، P1=26، متوسط 12.7 دور.
- مجموعة Worker/D1 المحلية (accounts + accountRoutes + gameRelay + turn): 44/44 PASS.
- تمت إعادة هذه المجموعات بعد إكمال تغييرات المصدر والوثائق. ما زالت تعمل عبر TypeScript loader احتياطي لأن `tsx` غير متوفر؛ ليست بديلًا عن `npm test` الرسمي ولا اختبار Cloudflare حي.

### تحقق ZIP وPatch النهائيين

- `unzip -t` على حزمة التسليم: PASS دون أخطاء أرشيف.
- فك الحزمة في مجلد مستقل: 457 ملفًا، ومقارنة SHA256 على مستوى الملفات مع شجرة release: تطابق كامل.
- `node_modules` غير موجودة في ZIP، وملفات البيئة والسجلات المؤقتة مستبعدة.
- Regression من النسخة المستخرجة: 2/2 PASS؛ selftest محلي 6 مباريات PASS.
- `git apply --check` للـPatch على استخراج نظيف مطابق للأرشيف الأصلي: PASS دون رسائل whitespace؛ التطبيق الفعلي PASS؛ 457 ملفًا بعد التطبيق تطابق شجرة release.

## الجولة الثانية المستقلة — 2026-11-20

| الأمر/الاختبار | النتيجة | الحالة / الحد |
|---|---|---|
| `node --experimental-loader /tmp/ygo-ts-loader.mjs --test tests/engine/bitSelection.test.ts` | 4/4 PASS | اختبار helper معزول؛ لا OCGCore |
| `node --experimental-loader /tmp/ygo-ts-loader.mjs --test tests/engine/selftestValidation.test.ts` | 2/2 PASS | إعادة اختبار إصلاح الجولة الأولى |
| `node --experimental-loader /tmp/ygo-ts-loader.mjs src/engine/selftest.ts 6` | 6/6 duels PASS | legacy local engine |
| `node --experimental-loader /tmp/ygo-ts-loader.mjs src/engine/selftest.ts 60` | 60/60 duels PASS؛ P0=34، P1=26، draw=0، avg 12.7 turns | legacy local engine |
| `tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/multiplayer/bitSelection.ts` | PASS | الملف helper وحده |
| syntax transpile `src/multiplayer/lockstep.ts` | PASS دون syntax diagnostics | لا typecheck دلالي |
| `npm test` | FAIL exit 127 | `tsx: not found`؛ لم تبدأ suite |
| `tests/integration/multiplayer.test.ts` عبر loader | BLOCKED | `ERR_MODULE_NOT_FOUND: ocgcore-wasm` قبل بدء الاختبارات |

أضيفت assertions لتمرير `OcgRace.GALAXY` المفرد والمركب في `tests/integration/multiplayer.test.ts`، ولم تُنفذ بسبب اعتماديات OCGCore/Nostr المفقودة. لذلك لا تسجل كاختبارات ناجحة.

المراجعة المستقلة اكتشفت `YGO-LOCKSTEP-RACE-001`، وأصلحته محليًا مع 4 اختبارات وحدة. التفاصيل ومصدر قيمة `GALAXY` في `SECOND_ROUND_AUDIT.md`. بقية الحواجز من تقرير الجولة الأولى قائمة؛ لا build كامل، ولا TypeScript كامل، ولا OCGCore/WASM حقيقي، ولا WebRTC/TURN أو Browser E2E أو Cloudflare Remote.

## جولة الاستمرار الثالثة — نتائج 2026-11-20

| المجموعة | النتائج | ملاحظة الإثبات |
|---|---:|---|
| `tests/engine/setShuffleScope.test.ts` | 4/4 PASS | loader TypeScript احتياطي؛ لا حزم خارجية |
| `tests/engine/ocgcoreProjection.test.ts` | 40/40 PASS | adapter suite مع enum stub خارجي مؤقت؛ ليس OCGCore/WASM |
| bitSelection + selftestValidation + accounts + accountsRoutes + gameRelay + turn | 50/50 PASS | مجموعات محلية انتقائية |
| `tests/i18n.test.ts` | 19/20 | مفاتيح/placeholder locale اجتازت؛ card supplement محجوب بـ`assets/ocgcore/duel.json.gz` |
| strict TypeScript للـ`setShuffleScope.ts` | PASS | فحص الملف الواحد فقط |
| `node --check` لـWorker index/accounts/relay/discord | 4/4 PASS | Syntax فقط |

إعادات التشغيل الرسمية: `npm test` لم يبدأ لأن `tsx` غير مثبت؛ full `tsc --project tsconfig.build.json` أعطى 576 تشخيصاً في غياب الحزم والأنواع. لا توجد نتيجة build ناجحة. اختبارات OCGCore الحقيقية ما زالت BLOCKED لعدم وجود `ocgcore-wasm` أو موارد WASM/CDB/Lua. التقرير التفصيلي: `REGRESSION_TEST_REPORT.md`.

أضيف إصلاح `YGO-OCG-SHUFFLE-SCOPE-001` إلى `src/ocgcore/duel.ts` مع helper `src/ocgcore/setShuffleScope.ts`. يقتصر الدليل الحالي على اختبارات helper وadapter؛ لا يُعتبر تكاملاً فعلياً مع OCGCore.

## جولة الاستمرار الرابعة — Race labels وi18n (2026-11-20)

- `node --loader /tmp/ygo-ts-loader.mjs --test tests/engine/raceNames.test.ts`: 3/3 subtests PASS. يغطي 32 Race flags بما فيها `GALAXY=2147483648`، unknown fallback، ووجود قيمة ترجمة غير فارغة لكل Race في القواميس الثمانية.
- عدد assertions داخل الاختبارات: 545 (32 mapping + 1 fallback + 8×32×2 locale assertions).
- `tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/ocgcore/raceNames.ts`: PASS للملف المستقل.
- TypeScript `transpileModule` لملفات choices/helper/dynamic/test: 4/4 دون syntax diagnostics.
- الاختبار الرسمي `npm test` و`tests/i18n.test.ts` لم يُشغّلا في هذه الجولة؛ Node 24 واعتماديات المشروع و`assets/ocgcore/duel.json.gz` ما زالت غير متاحة.

- بعد إنشاء ZIP المحدّث واستخراجه إلى مجلد تحقق مستقل، أعيد تشغيل `raceNames.test.ts` و`setShuffleScope.test.ts`: 7/7 PASS من النسخة النهائية المستخرجة.

## الجولة الخامسة — 2026-11-21: Lobby presence rate map

- `node --loader /tmp/ygo-ts-loader.mjs --test tests/engine/lobbyPresence.test.ts`: 3/3 PASS.
- `tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/multiplayer/lobbyPresence.ts`: PASS للـhelper وحدها.
- `node --check` لملفات `worker/index.js`, `worker/accounts.js`, `worker/relay.js`, `worker/discord.js`: 4/4 PASS.
- `tests/engine/lobby.test.ts` لم يُشغّل بسبب غياب `nostr-tools`/`tsx`؛ لا Browser heap profile ولا Nostr/WebRTC حي.

## تحقق الحزمة بعد الجولة الخامسة

- ZIP: `unzip -t` و`ZipFile.testzip()` PASS؛ عدد ملفات المشروع 467.
- Patch: `git apply --check` ثم التطبيق الفعلي على handoff نظيف PASS؛ 467/467 ملفاً تطابقت SHA256 مع شجرة التسليم.
- SHA256 للـhandoff والـZIP والـPatch: محفوظ في الملف الخارجي `YGODuelOrigins-SHA256SUMS.txt`.
- أُضيف إصلاح Lobby rate allocation بعد حزمة الجولة الرابعة؛ تفاصيل اختبار helper في القسم التاسع من هذا التقرير.

### إعادة الاختبار من نسخة ZIP المستخرجة — الجولة الخامسة

- `lobbyPresence.test.ts`: 3/3 PASS.
- `raceNames.test.ts` + `setShuffleScope.test.ts`: 7/7 PASS.
- strict TypeScript لثلاثة helpers (`lobbyPresence.ts`, `raceNames.ts`, `setShuffleScope.ts`): PASS.
- Node TypeScript strip-types syntax check لـ`src/multiplayer/lobby.ts`: PASS.

## الجولة السادسة — إعادة تحقق مستقلة من الأرشيف المرفق (2026-11-21)

### البيئة/الاعتماديات

- Node `v22.16.0`; npm `10.9.2`; TypeScript global `5.8.3`. `package.json` يحدد `node: 24.x`.
- `npm ci --no-audit --no-fund`: لم يكتمل ضمن حد التنفيذ وظهر EBADENGINE؛ `npm ping` أكد `EAI_AGAIN registry.npmjs.org`.
- `npm ci --offline --no-audit --no-fund`: BLOCKED، `ENOTCACHED` لـ`web-vitals@6.2.3` مع تحذير EBADENGINE.
- `npm ls --depth=0`: dependency state غير مكتمل؛ 12 dependency مباشرة UNMET. لا تثبيت صالح.
- `npm ping --fetch-retries=0 --fetch-timeout=10000`: `EAI_AGAIN registry.npmjs.org`.
- `package-lock.json`: lockfileVersion 3؛ root dependencies/devDependencies/engines متطابقة مع package.json.

### الأوامر الرسمية

| الأمر | النتيجة الفعلية | Exit |
|---|---|---:|
| `npm test` | `tsx: not found` قبل تشغيل suite | 127 |
| `npm run check` | `tsx: not found` قبل selftest الرسمي | 127 |
| `npm run prepare:ocgcore` | git fetch CardScripts فشل `Could not resolve host: github.com` | 1 |
| `npm run test:ocgcore` | pre-script التحضير فشل؛ test runner لم يبدأ | 1 |
| `npm run test:integration` | pre-script التحضير فشل؛ test runner لم يبدأ | 1 |
| `npm run build` | `scripts/build.mjs` توقف عند `prepare:ocgcore`; لم يصل Vite أو build tsc | 1 |
| `npm run verify:original` | `Recovered original missing: .recovery/original/src/engine/types.ts` | 1 |

### اختبارات بديلة محددة الحدود

| الأمر/المجموعة | النتيجة | حدود الإثبات |
|---|---:|---|
| Node built-in test runner + loader TypeScript لـ`tests/engine/*.test.ts`, `tests/i18n.test.ts`, `tests/scene*.test.ts` | 198 PASS / 203، و5 ملفات لا تُحمّل | ليس `tsx` الرسمي؛ 4 تعتمد على حزم مفقودة وواحد يحتاج `duel.json.gz` |
| `tests/cards/**/*.test.ts` عبر Node runner | 514/514 PASS | اختبارات محاكي TypeScript/بيانات محلية، ليست OCGCore |
| regressions: selftestValidation, bitSelection, lobbyPresence, raceNames, setShuffleScope | 16/16 PASS | helper/unit coverage |
| accounts + accountsRoutes + gameRelay + turn | 44/44 PASS | Worker/SQLite/in-memory محلي؛ ليس Cloudflare remote/D1 production |
| `src/engine/selftest.ts` (تشغيل مباشر بالloader) | 60 duels؛ P0=34، P1=26، draws=0؛ avg 12.7 turns | legacy TS simulator؛ استبعاد 2 Odion OCG-only deck entries |
| `tests/fuzz.ts 300` | 300 random-deck duels؛ avg 15.3 turns؛ 818 distinct cards effects resolved | legacy TS simulator؛ لا OCGCore |
| strict `tsc` لخمسة helpers مستقلة | PASS | `selftestValidation.ts`, `bitSelection.ts`, `lobbyPresence.ts`, `raceNames.ts`, `setShuffleScope.ts` فقط |
| full project `tsc` global | 576 diagnostics | BLOCKED/غير صالح للحسم بسبب غياب package declarations والـdependencies؛ تفصيله في التقرير |
| `node --check` scripts/worker JS | 8/8 PASS | syntax only |
| static relative imports | `src`: 413/413؛ `tests`: 191/191؛ unresolved=0 | المسارات النسبية فقط، لا external modules |
| Boot/UI runtime asset existence | 123/123 PASS | filesystem presence only |

### تفاصيل ملفات اختبارات Node البديلة الخمسة التي لم تبدأ

- `tests/engine/choices.test.ts`: package `ocgcore-wasm` missing.
- `tests/engine/lobby.test.ts`: package `nostr-tools/pure` missing.
- `tests/engine/ocgcoreProjection.test.ts`: package `ocgcore-wasm` missing.
- `tests/engine/ocgcoreSession.test.ts`: package `ocgcore-wasm` missing.
- `tests/i18n.test.ts`: `ENOENT assets/ocgcore/duel.json.gz`.

### TypeScript diagnostics

Global `tsc` 5.8.3 command with `--strict --skipLibCheck --typeRoots /tmp/ygo-empty-types` resulted in 576 diagnostics: TS2339 407, TS7006 89, TS2345 36, TS2307 30, TS7031 10, TS7053 2, TS18046 1, TS2503 1. This run lacked `phaser`, `ocgcore-wasm`, `nostr-tools`, `trystero`, `@sentry/browser`, `fflate`, plus Vite `ImportMeta` types; it is not a valid complete project typecheck. Do not treat its diagnostics as resolved.

### OCGCore / Integration cases blocked

The six known OCGCore cases in `tests/integration/ocgcore.test.ts` were **not rerun** because `prepare:ocgcore` failed before test execution: Monster Reborn Graveyard selection; Panther Warrior tribute/target; Pot of Greed + Trap; Card Trooper declared number; second Continuous Trap activation; Big Eye deck-top sort. Exact test names and line references are in `DEEP_AUDIT_REPORT.md`. `tests/integration/cpu.test.ts` (Future Fusion, Cyber Jar, Sinister Serpent, Mask of the Accursed, Toon World, Exodia) also did not start.

### Evidence files

Raw logs for the above commands are included under `audit-evidence/2026-11-21/`. The experimental Node loader is external to this archive (`/tmp/ygo-ts-loader.mjs`) and is not part of the project runtime.

## تحقق Patch والتسليم

- Patch طُبق فعلياً على استخراج نظيف من الأرشيف الحالي، وتطابقت شجرة الملفات بعد التطبيق 503/503 مع شجرة الإصدار.
- ZIP النهائي سليم وفق `ZipFile.testzip()`، مع الحفاظ على `coverage/effects.json` التاريخي واستبعاد `node_modules` وملفات التغطية المؤقتة التي أنشأتها الاختبارات.
- أعيد التحقق من الاختبارات المركزة من النسخة المستخرجة النهائية قبل التسليم؛ تفاصيلها في سجل التسليم النهائي.

### أوامر إضافية من `package.json` وإعادة تحقق من نسخة ZIP المستخرجة

تم تشغيل أوامر مساعدة رسمية أخرى من شجرة النسخة النهائية المستخرجة:

| الأمر | النتيجة | Exit | التفسير |
|---|---|---:|---|
| `npm run coverage` | BLOCKED: `tsx: not found` قبل smoke/fuzz/coverage | 127 | لم يبدأ أي جزء من pipeline |
| `npm run fuzz` | BLOCKED: `tsx: not found` | 127 | لم يبدأ fuzz runner الرسمي |
| `npm run fuzz:ocgcore` | BLOCKED: `tsx: not found` | 127 | لم يبدأ OCGCore fuzz، إضافة إلى غياب core assets |
| `npm run lint` | NOT APPLICABLE | — | لا يوجد script باسم `lint` في `package.json` |

إعادة التحقق المستقلة **من النسخة المستخرجة النهائية**:

- Regression محدد: 16/16 PASS.
- Worker المحلي: 44/44 PASS.
- بطاقات المحاكي: 514/514 PASS.
- strict TypeScript للـhelpers الخمسة: PASS.
- مجموعة engine/i18n/scene البديلة: 198/203؛ الحالات الخمس غير المحمّلة هي نفسها المذكورة أعلاه (اعتماديات/ملف duel.json.gz مفقودة)، ولم تظهر إخفاقات assertions جديدة.

السجلات الخام لهذه الأوامر موجودة في `audit-evidence/2026-11-21/` تحت `npm_coverage.log`, `npm_fuzz.log`, `npm_fuzz_ocgcore.log` و`final_extract_*.log`. جميع هذه المحاولات على Node loader تبقى تحققاً محلياً بديلاً، ولا ترفع نتيجة `npm test` الرسمية إلى PASS.


## اختبار الجولة السابعة — 2026-11-21

| الفحص | الأمر/النطاق | النتيجة | مستوى الدليل |
|---|---|---:|---|
| TURN loader + retry/cache | `tests/engine/turnServers.test.ts` | 6/6 PASS | Unit عبر Node native test + TS strip + loader بديل |
| duel revision fetch/validation | `tests/engine/duelRevision.test.ts` | 3/3 PASS | Unit؛ لا build/browser artifact |
| OCGCore lockfile identity | `tests/engine/ocgcoreRuntimeIdentity.test.ts` | 3/3 PASS | Unit helper؛ لا تشغيل prepare/trim الحقيقي |
| fetch timeout + body consumption | `tests/engine/fetchWithTimeout.test.ts` | 6/6 PASS | Unit helper |
| Worker TURN/Relay | `tests/engine/turn.test.ts` | 9/9 PASS | Unit/Worker محلي؛ ليس Cloudflare remote |
| **مجموعة الشبكة المركزة المجمعة** | `node --experimental-strip-types --loader /tmp/ygo-ts-loader.mjs --test tests/engine/turnServers.test.ts tests/engine/duelRevision.test.ts tests/engine/ocgcoreRuntimeIdentity.test.ts tests/engine/fetchWithTimeout.test.ts tests/engine/turn.test.ts` | **27/27 PASS** | Runner بديل، لا يدعي npm test الرسمي |
| TypeScript strict للمساعدات | `tsc --noEmit --target ES2020 --module ESNext --moduleResolution bundler --lib ES2020,DOM --strict --skipLibCheck src/fetchWithTimeout.ts src/multiplayer/turnServers.ts src/multiplayer/duelRevision.ts` | PASS | Strict للثلاثة helpers فقط، لا كامل المشروع |
| Syntax transpilation | 12 ملفًا متأثرًا من client/network/request/trim scripts/tests | 12/12 PASS | فحص صياغة فقط، لا typecheck ولا build |
| AST relative-import path audit | 199 ملفًا تحت `src` و`tests` | 597/597 موجودة؛ 0 missing | فحص ساكن مستقل. ملفات `scripts/ygo/effects/*.ts` ليست جزءًا من graph runtime؛ `scripts/import-ygo.ts` يقرأها كنصوص effect source |

**سجلات الدليل:** `audit-evidence/2026-11-21/network_regressions_final.log`, `network_helpers_strict_final.log`, `network_consumers_syntax_final.log`, `remaining_fetch_consumers.log`.

**ملاحظة على الاختبار:** بعد فرض وجود username وcredential لعناوين TURN، كشف التشغيل الأول أن اختبار malformed URLs القديم كان يتوقع قبول عنوان TURN رغم غياب الاعتمادين. حُفظ السجل في `network_regressions_fixture_mismatch.log`، وصُحح التوقع ليرفض TURN غير الموثق مع الإبقاء على STUN؛ أضيف test مستقل لحالة TURN الصحيحة. لم يُحذف الاختبار ولم تُخفّض التغطية؛ الإعادة النهائية 27/27 PASS.

### ما لم يُعد اختباره في الجولة السابعة

- لم يُنفذ `npm test` أو `npm run build` أو `prepare:ocgcore` مجددًا؛ قيود Node 22 مقابل Node 24، وفشل DNS عند npm/GitHub وغياب `tsx` وملفات assets ما زالت قائمة ولم تتغير.
- لم يُشغّل `trim-ocgcore.ts` بعد إدخال `duel.revision` format v3؛ لا يمكن التحقق من ملف بصمة منتج أو خدمته في browser preview دون bundle وdependencies.
- لم يُختبر handshake بين عميلين، ولا TURN credentials/ICE candidates أو data channel؛ لا توجد نتيجة WebRTC integration/E2E.
- اختبارات account/profile/KLIPY/card text لم تنفذ ضد Worker أو API خارجي أو متصفح؛ تم التحقق من helper behavior ومن صياغة call sites فقط.


## اختبار الجولة الثامنة — 2026-11-21

| الاختبار | العدد/النتيجة | مستوى التحقق |
|---|---:|---|
| `stampedOutput.test.ts` | 5/5 PASS | Unit؛ يستخدم ملفات مؤقتة فعلية لا filesystem mock |
| `turnServers.test.ts` | 6/6 PASS | Unit، loader/cache/timeout/credentials |
| `duelRevision.test.ts` | 3/3 PASS | Unit، مسار وصيغة stamp وbody timeout |
| `ocgcoreRuntimeIdentity.test.ts` | 3/3 PASS | Unit، إصدار/integrity من lockfile |
| `fetchWithTimeout.test.ts` | 6/6 PASS | Unit، headers/body timeout and abort lifecycle |
| `turn.test.ts` | 9/9 PASS | Worker TURN/Relay local contract فقط |
| **المجموعة المجمعة** | **32/32 PASS** | Node test + experimental TS strip + temporary loader؛ ليست `npm test` الرسمي |
| Strict TypeScript helpers | PASS للثلاثة helpers السابقة | لا يشمل helper mjs أو full app typecheck |
| `node --check` | PASS لـ`stampedOutput.mjs` و`prepare-ocgcore.mjs` | Syntax فقط |
| Syntax transpilation | 15/15 files PASS | `scripts/trim-ocgcore.ts`, `stampedOutput.mjs`, `stampedOutput.test.ts` وغيرها؛ ليس semantic typecheck |
| AST relative-import audit | 199 source/test files، 598/598 relative imports/exports resolved، 0 missing | Static path scan؛ لا يثبت build |

**السجل الخام:** `network_regressions_final.log` (32/32)، `stamped_output_node_check.log`, `prepare_ocgcore_node_check.log`, `stamped_output_syntax.log`, `relative_imports_after_round8.log`.

**الحد:** لم تنفذ scripts توليد البيانات على أصول OCGCore فعلية؛ لا تزال `npm ci`, `prepare:ocgcore`, `test:ocgcore`, `test:integration`, و`build` محجوبة بسبب القيود البيئية السابقة.


### سلامة الشجرة بعد الجولة الثامنة

- الشجرة الحالية 523 ملفاً: 56 جديداً، 17 معدلاً، 0 حذفاً مقارنة بالأرشيف الأساسي ذي 467 ملفاً.
- Patch تم تطبيقه والتحقق من manifest على extraction نظيف: 523/523 متطابقة.


## ملحق إعادة التنفيذ المستقلة — 2026-11-21 (نسخة ZIP المرفقة)

هذه النتائج أحدث من السجلات التاريخية أعلاه، وقد أعيد تشغيلها بعد استخراج الأرشيف إلى بيئة عمل نظيفة. الأرشيف لا يحتوي `.git` أو `node_modules` أو أصول OCGCore؛ لذلك لا يوجد diff موثوق مقابل Git، و`verify:original` لا يجد `.recovery/original`.

| الفحص الحالي | النتيجة | الدليل/التفصيل |
|---|---|---|
| DNS وHTTPS إلى npm/GitHub | PASS | حل DNS ناجح؛ `curl` أعاد HTTP 200 إلى registry.npmjs.org وgithub.com؛ TLS بقي مفعلاً و`strict-ssl=true`. |
| Node/npm | PASS | `v24.22.3`, npm `11.19.1` عبر nvm؛ `package.json` وlockfile يحددان `node: 24.x`. |
| `npm ci --no-audit --no-fund` | PASS مع تحذير غير مانع | ثُبتت 59 حزمة، و`npm ls --depth=0` عرض الحزم المباشرة كاملة. npm حذّر من عدم الموافقة المسبقة على postinstall لـesbuild 0.23.1 و0.21.5؛ الحزمة المعمارية `@esbuild/linux-arm64` موجودة، و`esbuild --version` أعاد 0.23.1، والبناء اكتمل. لم تُعتمد lifecycle scripts عشوائياً. |
| `npm run prepare:ocgcore` | PASS | نُزلت مصادر ProjectIgnis عند revisions المثبتة وأنتج التحضير بيانات حقيقية: 14,714 بطاقة، 13,532 Lua scripts، 837 systemStrings؛ الملف المقصوص: 3,343 بطاقة، 2,683 scripts، 837 systemStrings. gzip صالح وSHA-256 موثق أدناه. |
| `npm run check` | PASS محدود النطاق | نجح self-test التاريخي: 60 مبارزة من محاكي CPU القديم؛ هذا ليس اختبار CPU على OCGCore. |
| `npm test` | PASS | 787/787 بعد إصلاح توقيت اختبار watch identity ليحترم مهلة الحضور 2s؛ لم يتغير assertion الأمني. |
| `npm run build` | PASS مع تحذير حجم | فحص `tsc` المضمّن وVite production build نجحا؛ 439 modules. `dist` حجمه نحو 42MB. تحذير chunk أكبر من 500KB بقي مفتوحاً. |
| `npm run test:ocgcore` | FAIL | 11/19 PASS، 8 FAIL باستخدام `ocgcore-wasm@0.1.6` وبيانات CDB/Lua الحقيقية. تفاصيلها أدناه؛ لا تُخفى. |
| `npm run test:integration` | FAIL | 38/54 PASS، 16 FAIL. بعض إخفاقات OCGCore نفسها تتكرر؛ توجد كذلك إخفاقات Lockstep/replay/mirror/spectator. |
| `npm run fuzz -- 300` | PASS | 300 random-deck duels، متوسط 15.3 دوراً و818 بطاقة حُلّت تأثيراتها. هذه جولة المحاكي ليست إثباتاً لـCPU على OCGCore. |
| coverage | FAIL جزئياً | smoke test اجتاز: 2,408 بطاقة تأثير؛ fuzz 300 اجتاز؛ `scripts/coverage.ts` توقف بوضوح بسبب غياب `game-data/online-cards.json`. |
| Chromium على production preview | PASS تحميل محدود | صفحة التطبيق عُرضت في Chromium headless، ولا استثناء JavaScript ظاهر؛ HTTP 200 للصفحة و`duel.json.gz` (905,389 bytes) وrevision. ظهرت رسائل WebGL software/GPU. لم تنفذ رحلة لعب تفاعلية أو Multiplayer. |
| WebRTC/عميلان مستقلان وICE/TURN | NOT TESTED | لا اختبار متصفحين/شبكتين مستقلتين ولا TURN credentials/relay pair؛ اختبارات الوحدة لا تثبتها. |
| Cloudflare Preview/D1 وDiscord OAuth | BLOCKED | لا إعداد/تفويض أو بيانات تطبيق اختبار؛ لم يتم الاتصال بالإنتاج. |
| Android E2E | BLOCKED | لا Android emulator/device في البيئة. |
| `verify:original` وPatch | BLOCKED | لا `.recovery/original` ولا `.git` في الأرشيف؛ لا ينشأ Patch مضلل. |

### تفاصيل إخفاقات OCGCore المعاد تشغيلها

المجموعة المخصصة (11/19 PASS) فشلت في: `Mirror Force destroys an attacking monster and emits effect destruction` (Unexpected prompt select)، `the OCGCore board adapter accepts a Graveyard card choice for Monster Reborn` (Unexpected prompt zones)، `CPU chooses the weaker legal defender instead of attacking the first slot` (الهجمات المسجلة فارغة)، `CPU activates Pot of Greed from hand and sets its Trap` (لم يظهر `activate:Pot of Greed`)، `Card Trooper accepts every declared number` (Unexpected prompt zones)، `CPU does not activate a second copy of a Continuous Trap it already has face-up` (Unexpected prompt zones)، `Smart chain prompts skip phase openings and the human's own chain links` (تسلسل phase/chain الفعلي لا يطابق assertion)، و`CPU answers a deck-top sort (Big Eye) without OCGCore rejecting it` (أعاد الاختبار `Book of Moon` وحدها بدلاً من بطاقتين). لا نُسبت هذه الإخفاقات إلى قواعد المحرك أو الاختبارات قبل عزل السبب، ولم تُغير بيانات/قواعد البطاقات لتمريرها.

من الحالات الست التاريخية: Panther Warrior في اختبار «tribute before selecting its attack target» **PASS** الآن؛ أما Monster Reborn وPot of Greed وCard Trooper وContinuous Trap وBig Eye فـ**FAIL** في المجموعة الحالية مع رسائل أعلاه. النتيجة ليست إغلاقاً لأي من هذه العيوب حتى السبب الجذري واختبار regression.

### البصمات والأصول

`data.json.gz`: SHA-256 `95d7f7c8631368db4820ad185f5cc6972d841423c2a2515ef9e724c1e4300cab`؛ `duel.json.gz`: `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`. `duel.revision` الحالي يبدأ بـ`3-`، وملفات dist للمحرك موجودة. السجلات الكاملة لهذه المحاولة محفوظة تحت `audit-evidence/2026-11-21/` بأسماء `npm-ci-current.log`, `prepare-ocgcore-current.log`, `npm-test-rerun.log`, `npm-build-current.log`, `npm-test-ocgcore-current.log`, `npm-integration-current.log`, `npm-fuzz-current.log`, `npm-coverage-current.log`, `preview-http-current.log`, و`chromium-preview-console.log`.

**الحالة الإجمالية: لم تُغلق المهمة.** البناء والوحدة والأصول اجتازت، لكن اختبارات OCGCore والتكامل تفشل، وMultiplayer الحقيقي/Cloudflare/OAuth/Android غير مثبتة. لا تُستخدم هذه النتائج لإعلان إصدار جاهز.


### نتيجة CPU/OcgCore fuzz

`npm run fuzz:ocgcore` اكتمل بحالة exit 0: **100/100 مبارزة OCGCore** انتهت بـ`Duel complete`، متوسط 36.1 دوراً، وصفر مشاكل/إجابات مرفوضة. يستخدم الاختبار OCGCore WASM 0.1.6 وحزمة CDB/Lua الحقيقية، ومبارزاً بشرياً عشوائياً على واجهة prompts مقابل خصم CPU الحالي؛ بذور الاختبار 100000–100099 (ويشتق coreSeed حتمياً). هذه نتيجة لعب CPU فعلية على OCGCore ضمن هذا المسار، لا تثبت كل البطاقات أو توازن الاستراتيجية، ولا تغلق اختبارات OCGCore الفاشلة أو Multiplayer. سجّل runner الملخص الإجمالي، لا transcript كامل لكل قرار؛ وضع FUZZ_ONLY مخصص لإعادة مباراة واحدة مع prompts/answers عند التشخيص.


## جولة استقرار اختبارات OCGCore والتكامل — 2026-11-21

### تثبيت بذور الاختبار

بعد ملاحظة اختلاف مجموعة الإخفاقات بين التشغيلات السابقة، أضيفت بذرة ثابتة `['20261121', '0', '0', '0']` إلى 15 استدعاءً لـ`OcgDuel.run` في `tests/integration/ocgcore.test.ts` وإلى استدعاء واحد في `tests/integration/cpu.test.ts`. دالة `exchange` الاختبارية تمرر الاستجابة مباشرة إلى `answer()`؛ لا تستبدل OCGCore ولا CDB ولا Lua، ولم تتغير assertions أو قواعد اللعب. التغيير محصور في fixtures الاختبارية. مع ذلك، لا يثبت هذا أن كل مصادر العشوائية في المشروع حُصرَت.

### نتائج مكررة على Node 24.22.3

| الأمر | التشغيلان | الإخفاقات المتكررة | الحالة |
|---|---:|---|---|
| `npm run test:ocgcore` | 12/19 PASS في كل مرة | Mirror Force effect-destruction؛ Monster Reborn graveyard choice؛ CPU weaker legal defender؛ Pot of Greed + Trap؛ Card Trooper declared number؛ second Continuous Trap؛ Big Eye deck-top sort | **FAIL — متكرر بالبذرة المحددة** |
| `npm run test:integration` | 38/54 PASS في كل مرة | 16 حالة متطابقة: Future Fusion، Cyber Jar، Sinister Serpent، Mask of the Accursed، second Toon World، lockstep early decision/duplicates/mismatch، watch-host replay chunking، mirrored OCGCore clients، spectator replay/privacy، إضافة إلى إخفاقات OCGCore السبعة أعلاه | **FAIL — متكرر بالبذرة المحددة** |
| `npm test` | 787/787 | لا شيء | **PASS** |
| `npm run check` | 60 مباراة؛ P0=34، P1=26، تعادل=0 | لا شيء | **PASS — محاكي TypeScript المحلي فقط** |
| `npm run fuzz -- 300` | 300 مباراة، متوسط 15.3 دور، 818 بطاقة ذات تأثير محلول | لا شيء | **PASS — محاكي TypeScript المحلي فقط** |
| `npm run build` | TypeScript + Vite، 439 وحدة | تحذير chunks أكبر من 500KB | **PASS مع تحذير الحجم** |

تشغيل `npm run fuzz:ocgcore` سابقاً اجتاز 100/100 مباراة على OCGCore/CDB/Lua الحقيقية (متوسط 36.1 دورًا، seeds 100000–100099)؛ هذا يثبت مسار fuzz المحدود فقط ولا ينقض إخفاقات الاختبارات أعلاه.

سجلات التشغيلين الثابتين: `audit-evidence/2026-11-21/ocgcore-seeded-1.log`, `ocgcore-seeded-2.log`, `integration-seeded-1.log`, `integration-seeded-2.log`. سجلات إعادة الوحدة والبناء والمحاكي: `npm-test.log`, `selftest.log`, `legacy-fuzz.log`, `production-build.log` في المجلد نفسه. لم يتغير أي توقع اختبار بغرض إخفاء إخفاق. لم يُثبت root cause نهائي أو إصلاح سلوكي للحالات الفاشلة؛ تبقى OCGCore والتكامل **FAIL / INVESTIGATING** وليستا جاهزتين للإطلاق.


### تحقق مستقل من أرشيف التسليم بعد استخراجه

فُك الأرشيف إلى `/home/ubuntu/work/final-verify/ygo-audit-final-20261121`، وطوبقت SHA-256 لكل ملفات الأرشيف وعددها 563 مع شجرة المشروع: **0 اختلاف**. `npm ci --no-audit --no-fund` أضاف 59 حزمة و`npm ls --depth=0` نجح؛ بقي تحذير postinstall لحزمتَي esbuild، مع عمل build لاحقًا. من النسخة المستخرجة: `npm test` **787/787 PASS**، `npm run build` **PASS** (439 وحدة وتحذير حجم chunks)، `test:ocgcore` **12/19 FAIL** و`test:integration` **38/54 FAIL**، مع نفس أسماء الإخفاقات بالبذرة الثابتة. هذا يؤكد أن التسليم قابل للتثبيت والبناء لكنه غير معتمد للإطلاق بسبب إخفاقات المحرك والتكامل. سجلات الاستخراج تحت `audit-evidence/2026-11-21/final-extract-*.log`.


## نتائج الإغلاق النهائي — 2026-11-21 (تتقدم على حالات BLOCKED التاريخية أدناه)

البيئة النهائية: Node `v24.22.3` وnpm `11.19.1`. نجح `npm ci --no-audit --no-fund` من lockfile بتثبيت 58 حزمة ثم نجح `npm ls --depth=0`. ظهر تحذير npm 11 بأن postinstall لـ`esbuild@0.28.2` غير معتمد عبر allowScripts؛ مع ذلك اجتازت الاختبارات والبناء على Linux x64. تم تحديث Vite إلى `^8.3.8` و`fflate` إلى 0.8.3 و`tsx` إلى 4.23.15؛ `npm audit` و`npm audit --omit=dev` سجلا صفر ثغرات.

| الأمر/الفحص | النتيجة النهائية | ملاحظات الإثبات |
|---|---:|---|
| `npm test` | 797/797 PASS | بعد تثبيت نظيف؛ جميع اختبارات regressions الأخيرة ضمن العدد. |
| `npm run check` | 60 مباراة PASS | محاكي TypeScript المحلي فقط؛ P0=34، P1=26، draw=0، المتوسط 12.7 دور. |
| `npm run test:ocgcore` | 19/19 PASS | OCGCore/WASM محلي مع الأصول المحضرة: 3343/14714 cards و2683 scripts. نطاق الحالات محدود إلى suite الموجودة. |
| `npm run test:integration` | 54/54 PASS | تكامل محلي؛ ليس اختبار عميلين عبر WebRTC أو خدمة منشورة. |
| `tsc -p tsconfig.json --noEmit` | PASS | TypeScript project check كامل بعد clean install. |
| `npm run build` | PASS مع تحذير | أنتج dist بنجاح؛ توجد chunks أكبر من 500KB. لا يوجد profiling أداء. |
| `npm audit` و`npm audit --omit=dev` | 0 vulnerabilities | نتيجة وقت التشغيل وقاعدة advisory المتاحة. |
| `npm run coverage` | BLOCKED جزئيًا، exit 1 | smoke 2408/2408 effect cards PASS؛ fuzz 300 duel PASS، average 15.4 turns و818 distinct card effects observed. خطوة catalog/report توقفت برسالة: `Coverage blocked: required source file is missing: game-data/online-cards.json. No substitute catalog was generated.` |

`coverage/effects.json` الموجود مولّد بتاريخ 2026-11-09؛ لا يعد تقريرًا حديثًا. `coverage/README.md` يوضح ذلك. ملف المصدر الغائب لم يُنشأ أو يُستبدل ببيانات تخمينية. سجلات الجولة النهائية محفوظة في `audit-evidence/2026-11-21/`.

**NOT RUN / NOT VERIFIED:** لم يُختبر browser E2E تفاعلي، Android، لمس فعلي، RTL بصري أو وصول لوحة مفاتيح/قارئ شاشة، عميلان مستقلان أو relay/WebRTC/ICE/TURN حي، Cloudflare/D1/OAuth عن بعد، ولا heap/CPU profiling طويل. غياب Git metadata يمنع إثبات provenance بمقارنة commit. لا تصنف هذه البنود PASS.


## Reconciliation addendum — CI #886 (2026-12-08)

The preceding environment and command tables are dated 2026-11-20/21 and describe those historical local/container snapshots. They are not the current GitHub Actions environment. The latest full remote execution is CI #886, run `48126338935`; full evidence and artifact digest are in `AUDIT/RECONCILIATION_2026-12-08_CI886.md`.

**Actual runner:** Ubuntu 26.04.1; Node 24.22.3; npm 11.19.1. `npm ci` added 58 packages and reported 0 vulnerabilities for the 65-package audit set. Pinned OCGCore preparation completed and generated the trimmed duel bundle from 3,343 selected CDB rows and 2,683 Lua scripts.

| Test / gate | CI #886 result | Evidence boundary |
|---|---:|---|
| Unit suite | 867/867 PASS | Exact test runner summary in the job log |
| Project self-check | PASS | Workflow step completed |
| OCGCore / duel integration | 162/162 PASS | Real pinned OCGCore WASM bundle prepared in this run |
| Seeded OCGCore Fuzz | 100/100 duels PASS | Seed 20261123; 71,639 prompts/responses; 0 rejected/unanswered |
| CPU benchmark | 100/100 PASS | 50 mirrored pairs; depth-1 heuristic comparison only |
| Production build | PASS | Chunk-size warning >500 kB remains |
| Deck-top Browser / Chromium | 12/12 PASS | Title → Setup → Duel and Deck-top projection cases; not full screen-navigation E2E |
| Phaser card-image loader / Chromium | 9/9 PASS | Controlled local responses and deterministic image fixture; not external CDN/license proof |
| Worker Relay / Trystero / PrivateRoom / Lockstep | 39/39 PASS | Local workerd/DO/relay and Chromium WebRTC with empty ICE server list; not public STUN/TURN or Production |
| Card manifest / OCG message matrix | PASS | 3,208 IDs; 94 message types / 15 review flags |
| Artifact upload | PASS | Artifact `16197259698`, expires 2026-12-22 |

Additional Fuzz invariants: 7,247 UID movement checks / 0 mismatches; 2,948,806 projected-card checks / 0 field mismatches; 71,739 field/chain snapshots / 0 snapshot mismatches. Seven sessions without standalone chain-end were terminal WIN preemptions; no nonterminal chain session remained open. CPU benchmark: Hard 79 wins / Normal 21 in 50 valid mirrored pairs, no draws/rejections; the policy has depth 1 and no tree search.

**Last 250 workflow outcomes (#637–#886):** 60 success / 92 failure / 98 cancelled. Cancellation is not failure. Failure status is a workflow outcome, not a product root-cause classification. Inspected examples include test-fixture/assertion problems (#874, #878–#880) with later passing corrections; remaining failures are not all individually root-caused.

**Current unresolved evidence gaps:** actual browser access to DeckEditor and its create/edit/save/reopen/delete flows; complete screen navigation and Settings; requested mobile six-card layout; public NAT/TURN and Production services; Android/offline/accessibility/RTL/performance profiles; and the engine/data/message queue listed in the reconciliation report. The prior user report that pages/editor did not open is therefore not yet disproven by the current browser suite. Do not claim this UI issue is fixed.

Current card manifest details: 3,208 unique IDs; 3,183 exact CDB matches; 16 unverified name-only candidates; 9 CDB missing/unavailable (8 excluded by NO_DUEL_DATA and 1 source-only); 11 Arabic passcode gaps; 7 Arabic records without passcode; 775 source image references; zero runtime art references; 3 local matches. Fuzz JSON reports 651 unique raw observed card codes while the manifest reports 648 fuzz-observed records; reconcile this 3-code identity delta before combining counters. The current generated matrix has 15 review flags, not the older 17 snapshot.



## Scope-correct audit-point reconciliation — 2026-12-08

The phrase “last 250#” refers to conversational audit points #800–#1000 and later, not 250 GitHub Actions runs. Use `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md` as the current evidence index. CI #886's green test results above/below are a separate execution record.

Do not mark all points #800–#904 reconstructed: the central audit ledger explicitly states that earlier conversational text is incomplete. #905–#963 are represented in Master Audit, while #964–#1013 are linked by workstream in Master Audit Appendix M and Handoff §§25–31; individual mapping is not complete. #978 was not found as a standalone verifiable entry in the reviewed central ledgers. Commit #1013 is documentation-only. The detailed report distinguishes PASS / FIXED FOR TESTED CASE / PARTIAL / STATIC_ONLY / NOT_RUN / UNRECONSTRUCTED.


## Latest complete quality gate — CI #917 (2026-12-09)

- [CI #917](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48196776883) completed SUCCESS on exact HEAD 3ee71741bf2b13f1afd6486866be1597eecc39b1; Unit 867/867, self-check, OCGCore Integration 165/165, Fuzz 100/100, CPU benchmark 100/100, Build, Deck-top 12/12, DeckEditor desktop/mobile, image loader 9/9, local Worker/Relay/WebRTC/Lockstep, manifest, message matrix and artifact upload PASS.
- New real pinned-Core test: Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions. Compulsory Evacuation Device returns Doomfire to hand; the subsequent Core hint-549 target list contains Saggi/Feral Imp and excludes Doomfire; M2/EP exit flags return; CPU attack resolves without RETRY.
- The tested commit changes tests/integration/ocgcore.test.ts only; no production source patch. This is a bounded Runtime PASS, not blanket MUST_ATTACK_MONSTER closure.
- Fuzz: 71,639 prompt/responses; 100/100 completed; zero unanswered/rejected/guard surrender/no-progress; 71,739 snapshots, 7,247 UID checks, 2,948,806 projected-card checks, zero mismatches; 651 raw observed codes. Seven unclosed chain sessions followed terminal WIN only.
- CPU: 50 mirrored pairs; Hard 79–21; Normal 21–79; no draws; depth-1 heuristic only.
- Manifest: 3,208 IDs; 3,343 CDB rows; 2,683 Lua; 3,183 exact; 16 name-only; 9 unavailable; Arabic gaps 11 + 7; 775 source image refs; 0 runtime art refs; 3 local matches. Message matrix 94/15 review_required. Fuzz 651 vs manifest 648 remains unreconciled.
- Artifact ID 16232918799, 1,309,614 bytes, SHA-256 9f022b4fa2b743e26c3020cea977b4a6b7056041b9d0a157d114a08d5fd5d43a.
- Browser coverage is still bounded; Delete/Import/Export/all routes/all Settings mutations and native Android/WebView are not all covered. Local relay does not prove public STUN/TURN/NAT or Production. Build has nonblocking >500 kB chunk warnings.
- This supersedes the older statement above that DeckEditor browser entry was still unverified, but only for the routes and workflows listed in the detailed CI #917 report. Full report: AUDIT/RECONCILIATION_2026-12-09_CI917.md.

## Latest complete quality gate — CI #926 (2026-12-09)

- [CI #926](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557) completed SUCCESS on exact HEAD `154b1ded161d668cb668047217f955a383327468`.
- Unit 867/867; project self-check PASS; pinned OCGCore Integration **166/166**; Fuzz 100/100; CPU benchmark 100/100; production Build; Deck-top 12/12; DeckEditor Chromium desktop/mobile (25 assertions); card-image loader 9/9; local Worker/Relay/WebRTC/Lockstep; card manifest, OCGCore message matrix and artifact upload all PASS.
- New test: two independent original Taunt effects preserve both selected targets in pinned OCGCore. Taunt passcode 90740329, original script from pinned Project Ignis revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. Core prompts the defending player to choose between Marshmallon and Blue-Eyes; unrelated Saggi is excluded; no RETRY. Taunt-only leaves M2/EP available. This is a bounded multiple-group PASS, not blanket coverage.
- Fuzz: 71,639 prompts/responses; 100/100 duels completed; zero unanswered/rejected/guard surrender/BattleCmd no-progress; 71,739 snapshots / 0 normalized chain mismatch; 7,247 UID checks / 0 mismatch; 2,948,806 projected cards / 0 field mismatch; 651 raw unique codes. Seven non-ended chain sessions occurred only after terminal WIN.
- CPU: 50 valid mirrored pairs; Hard 79 wins / 21 losses; Normal 21 wins / 79 losses; no draws; depth-1 heuristic only.
- Artifact ID 16259559888, 1,309,572 bytes, ZIP SHA-256 `2a3bc9b9d0c0cd696f2f60533ac9de20c4f6126e6aa7a9976c10fbb44701c0c8`.
- Manifest 3,208 IDs / 3,343 CDB / 2,683 Lua / 3,183 exact / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source image refs / 0 runtime art refs / 3 local matches; message matrix 94 types / 15 review_required. Fuzz 651 vs manifest 648 remains an unresolved provenance counter difference.
- Local networking tests do not prove public STUN/TURN/NAT or Production services. Android/WebView/physical device, offline, RTL/accessibility and sustained profiling remain NOT_RUN. Delete/Import/Export/all routes/all Settings mutations remain incomplete. Build has nonblocking JSON import / large chunk warnings.
- Test-development chronology #919–#925 is retained in the detailed report. Those failures/cancellation came from fixture-window or observer-side mistakes; #926 is the first complete PASS of the corrected two-Taunt multiple-effect fixture. Mixed Taunt+Staunch remains NOT_PROVEN.
- Full report: `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`.



## Latest complete quality gate — CI #943 (2026-12-09)

- [CI #943](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48298168418) completed SUCCESS on exact test HEAD 70fb616ecb6a2a4380c65da0a04e5f520483b88e; Run ID 48298168418; Job 148282984683.
- Unit 867/867 PASS; project self-check PASS; pinned OCGCore integration 171/171 PASS; 0 integration failures/cancelled/skipped. All 19 substantive workflow steps passed: locked dependencies, pinned Project Ignis data, unit, self-check, integration, seeded Fuzz, CPU benchmark, production build, Playwright/Chromium, Deck-top, DeckEditor desktop/mobile, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact upload.
- New test real Core REMOVE_CARDS message clears a naturally cancelled CPU attacker marker passed in 83.211016 ms. It reaches a real Hint 549 cancellation using original Taunt; verifies marker creation; then a test-only in-memory Lua carrier invokes Duel.RemoveCards. Raw Core REMOVE_CARDS is observed at duel.update before the adapter handler. Exact cancelled attacker marker and projected MZONE card exist before application and are both absent after. Same turn; 0 rejected responses.
- The test-only script is not the official Compulsory Evacuation Device effect and is not written to production assets. The Core message itself is real; no synthetic message is injected.
- CI #942 immediately before it failed 170/171 because the test observed the prompt exchange callback and saw zero REMOVE_CARDS messages. CI #943 corrects the observer boundary. This is a test-observation failure, not a proven product defect.
- Artifact ID 16281776907, 1,309,556 bytes, SHA-256 f1e67139f9e42682e652c0aa66b67db06a2d748a9906af8f7e6bcd93f3754227.
- Detailed report: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md. Do not treat CI #943 as conversational audit point #1014.
- Bounded result only: this closes the isolated REMOVE_CARDS cleanup assertion for a naturally created cancellation marker. It does not prove re-entry/another attack after removal or every cancelledCpuAttacks lifecycle.


## CI #943 — explicit regression revalidation of historical engine workstreams

The CI #943 integration log explicitly confirms these existing pinned-Core tests passed on d50effc564209f98371c67f6bba11183aeaf7b93:

| Workstream | Test | Result |
|---|---|---|
| SELECT_SUM / #955–#963 | Puppet Magic exact Level sum | PASS — 53.907990 ms |
| SELECT_SUM / #955–#963 | Ritual Raven packed dual-value Ritual Level | PASS — 67.281620 ms |
| SELECT_SUM / #955–#963 | Black Luster Ritual select_max | PASS — 61.971645 ms |
| ANNOUNCE_CARD / #949–#954, #960–#962 | CPU D.D. Designator non-Extra filter | PASS — 59.562021 ms |
| ANNOUNCE_CARD / #949–#954, #960–#962 | Human D.D. Designator Core-legal menu | PASS — 74.182186 ms |
| ANNOUNCE_CARD / #949–#954, #960–#962 | CPU Prohibition announcement | PASS — 60.135521 ms |

Remaining boundaries: SELECT_SUM pointer/order permutation; no bundled official live selects_must path or authentic low-half-zero/high-half-positive case identified; ANNOUNCE_CARD exhaustive opcode parity and hidden-opponent-information review remain open. CI #943's Fuzz run does not rewrite historical #964 / CI #837 (81 duels, incomplete).


## Latest branch-wide revalidation — CI #945 (2026-12-09)

- CI #945: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48347481651
- Run ID 48347481651; Job ID 148458579909; exact tested branch HEAD 2239b008ff3cefc5eea77d1b6a4f70ed1cc4b084; SUCCESS.
- All 19 substantive quality-gate steps completed successfully. Unit 867/867 PASS; project self-check PASS; pinned OCGCore integration 171/171 PASS, 0 failures. Seeded Fuzz, CPU benchmark, production build, Playwright/Chromium, Deck-top, DeckEditor desktop/mobile, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact upload all passed.
- CI #945 explicitly re-ran the new natural-cancellation + REMOVE_CARDS test (80.895198 ms), the three SELECT_SUM fixtures (Puppet Magic 58.515835 ms; Ritual Raven packed dual value 64.813206 ms; Black Luster Ritual select_max 48.785380 ms), and three ANNOUNCE_CARD fixtures (CPU D.D. Designator 63.298822 ms; human D.D. Designator 72.018052 ms; CPU Prohibition 61.960622 ms).
- CI #945 also reran DeckEditor browser E2E and Deck-top browser regression. Existing DeckEditor script covers 25 assertions; Deck-top is 12/12. This does not cover every screen route, DeckEditor delete/import/export, or Settings mutations/persistence.
- CI #944 (run 48346974151) was CANCELLED by workflow cancel-in-progress when the follow-up documentation commit superseded its branch head. It is an operational cancellation, not a test failure. CI #945 is the complete successful run on the final documentation head at this point.
- Latest branch head at this record: 2239b008ff3cefc5eea77d1b6a4f70ed1cc4b084; latest tested source/test head remains 70fb616ecb6a2a4380c65da0a04e5f520483b88e because subsequent commits are documentation-only.
- Historical snapshot only: PR #2 was Open/Draft/Not merged at that recorded point; `main` SHA and ahead/behind counts in this old entry are stale. Current branch/PR status must be read from GitHub, not inferred from this historical comparison.


## Latest verified update — P0 browser acceptance / CI #949 (2026-12-09)

- **P0 browser acceptance passed** on tested code/test commit `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`; full CI #949 run `48366462087`, job `148526640471`, SUCCESS.
- App routes, Settings and Duel acceptance: **24/24 PASS**. This includes Title/Setup browser history, Watch, Multiplayer guest modal without room creation, DeckEditor from Title and Setup, Debug shortcut, six Settings preferences and reload persistence, two actual OCG DuelScene entries, Escape/Resume/Quit cleanup and zero page errors.
- DeckEditor IO acceptance: **17/17 PASS**. YDK/YDKE/share-link imports, invalid and oversized text/file rejection, exact clipboard exports, downloaded YDK content, deck deletion and reload persistence.
- Existing DeckEditor desktop/mobile and Deck-top browser regressions passed again. Phaser card-image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, manifest, message matrix and artifact upload also passed.
- Artifact `16315522345`, 2,399,925 bytes, SHA-256 `7d5c1da9a27127ac555d08b828f459e6d11e85add0a0f9e665efb94bddef4dc7`. Full report: `AUDIT/RECONCILIATION_2026-12-09_P0_BROWSER_ACCEPTANCE_CI949.md`.
- CI #947 and #948 exposed two test-harness issues (modal intercept; immediate clipboard read). Both were corrected in test code; CI #949 is the full successful confirmation. No product defect was established by those earlier failures.
- P0 browser acceptance is now verified; this does not replace physical Android/WebView, accessibility/RTL, external NAT/TURN or release testing. Next priority is P1 SELECT_SUM #955/#963 pointer/order differential, preserving the requirement for a real pinned-Core mismatch before any production change.
- PR #2 remains Open/Draft/Not merged; main unchanged; no Production deployment. No new audit point #1014 is created.


## CI #952 — full quality-gate revalidation after roadmap documentation update

Run 48399400627 / Job 148644615240 SUCCESS on `c06e9478e7b4f1ea711adbdabbfadad62098af5d`; source/test baseline `0b239393d34b50bada86b48c74e57d5337d02312`. The tested commit was documentation-only. See `AUDIT/RECONCILIATION_2026-12-09_CI952_ROADMAP.md` for exact metrics and boundaries.



## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.



## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.


---

## Latest verified quality checkpoint — CI #1170 / Diagnostic #205 (13 December 2026)

- [CI #1170](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546786) — SUCCESS, 24/24 workflow steps, exact HEAD `7849d0b07bdeb2e2bf85e98283074d320de12395`.
- Unit: 869 passed, 0 failed. OCGCore/Duel integration: 185 passed, 0 failed, 2 diagnostic-only skipped (187 total).
- New tests passed: Mind Crush compound Extra Deck monster exclusion; Question opponent-side monster declaration; Lockstep shape-valid illegal declaration -> pinned Core RETRY -> legal recovery.
- Seeded real-Core fuzz: 100/100 duels, 0 rejected responses. CPU benchmark, production build, Phaser Deck-top, DeckEditor desktop/mobile, routes/Settings/Duel, DeckEditor IO, card-image loader and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration passed.
- Coverage manifest: 3,208 cards; OCGCore message matrix: 94 types, 15 review flags.
- Coverage artifact #16672536627, 2,623,527 bytes, SHA-256 `f9ada1cbf788d900e7ca34b8d7ed971a887c3e4db95aad23429c457a67929842`.
- [SELECT_SUM Diagnostic #205](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49104546679) — SUCCESS, 15/15 steps and 2/2 focused tests. Artifact #16672172569, 2,985 bytes, SHA-256 `e0a9dca7ab37c354176fe56b4718dc9837a54d107ece5278fe01fe3d2ba0dea2`.
- Pinned official CardScripts source scan: 18 official SelectWithSumEqual + 5 official SelectWithSumGreater callers, no non-empty mandatory SELECT_SUM group found. TASK-003 remains PARTIAL / NOT PROVEN.
- TASK-004 closed within reviewed pinned-source/runtime scope; no production changes.


---

## Latest verified quality checkpoint — CI #1182 / SELECT_SUM Diagnostic #217 (13 December 2026)

- [CI #1182](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266039), run `49160266039`, job `151227423821`: **SUCCESS 24/24** on exact HEAD `64363f1b83ae0a0ddf0ed77c43a1615f01a75f52`. Project Control 5/5; source-scope 5/5; unit 869 passed / 0 failed; OCGCore/Duel integration 186 passed / 0 failed / 3 skipped; real-Core fuzz 100/100, 71,639 prompts/responses, 0 rejected or unanswered; CPU benchmark 50/50 valid mirrored pairs (Hard 79/21, Normal 21/79); build, browser, DeckEditor IO, image loader and local networking suites passed.
- [Diagnostic #217](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266046), run `49160266046`, job `151227597845`: **SUCCESS 15/15**, 3/3 focused real-Core tests.
- Official Ritual Raven whole-level path used original pinned scripts/CDB. Live SELECT_SUM amount 8 exposed raw Raven amount 65544 = [8,1]. Selecting Raven alone passed Adapter, Lockstep and Core with zero RETRY; Demise was summoned and Raven reached a Graveyard.
- Artifacts: CI #1182 #16696270470 (2,624,876 bytes; SHA-256 `a690c90c72ccf24ad21b721c3649cdada1285245fa9ab029b89d89d710b50e4a`); Diagnostic #217 #16695388271 (4,010 bytes; SHA-256 `52522de348d8d9c68991bfbcd3b3d20ab80cdee4d7e198caf027ca2a64755abf`).
- Fuzz retained 28 raw chain-history count differences and seven sessions without separate CHAIN_END, all after terminal WIN; chain snapshot, UID and field-state mismatch counters were zero. Three integration skips include two diagnostic-only and the Fafnir case blocked by missing original CDB rows.
- This is one bounded packed-alternative result; non-empty mandatory, mixed-controller, all zero-contribution/pointer/zone and universal parity remain unproven. TASK-003 remains OPEN / PARTIAL_NOT_PROVEN; no production change is justified.


---

## TASK-005 OCGCore message review — 14 December 2026

- Per-message review: `AUDIT/RECONCILIATION_2026-12-14_TASK005_OCGCORE_MESSAGE_REVIEW.md`.
- Classification: two indirectly covered (`CHAINED`, `DAMAGE_STEP_START`); two intentional debug no-ops (`AI_NAME`, `SHOW_HINT`); seven deprecated/process-layer/no-writer-found within reviewed pinned Core paths; two not applicable to current match/Tag modes (`MATCH_KILL`, `TAG_SWAP`); two UI feedback gaps (`HAND_RES`, `PLAYER_HINT`).
- HAND_RES and PLAYER_HINT are emitted by real pinned Core APIs and decoded by pinned WASM, but have no adapter/UI events. Tests invoke the APIs/writers using test-only Lua fixtures; no fake Core messages are injected, but these tests are not official-card-script gameplay proofs.
- TASK-005 is DONE within reviewed scope; FND-004 is RESOLVED_WITHIN_REVIEWED_SCOPE. The two omissions are tracked separately as TASK-013/FND-010. No production behavior changed.
- [CI #1231](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49367611463) passed Project Control 5/5 and source-scope 5/5 for the previous 263-record/five-view state. Application job skipped for docs-only changes.
- [Diagnostic #266](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49367611435) passed 15/15; five focused tests passed, 0 failed, 0 skipped, including Spirit Elimination MZONE.
- CI #1231 is not a full application test run; Diagnostic #266 is targeted, not the full quality gate. CI #1230 remains the latest full application PASS.

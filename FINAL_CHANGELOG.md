# Final Changelog — Current Audit Round

**تاريخ آخر تحديث:** 2026-11-21
**القاعدة:** يسجل هذا الملف تغييرات هذه الجولة فقط؛ السجل التاريخي محفوظ في `CHANGELOG.md` و`PROJECT_REPAIR_LOG.md`.

## إصلاحات المصدر

- أضيف `src/engine/selftestValidation.ts` لفصل سياسة التحقق عن selftest، ولتمثيل هدف Ritual كنص محدد أو predicate على كائن `Card` حقيقي.
- عدّل `src/engine/selftest.ts` لاختبار Ritual ops على بطاقات Ritual حقيقية أُنشئت من `Duel.mkCard`، بدل افتراض أن `op.name` نص اسم بطاقة دائمًا. يعالج ذلك `bad ritual ygo_105784` الذي نتج من `Contract with the Abyss`.
- فصل selftest بين OCG premade Deck validation وبين legacy CPU simulation: كل Decks الأصلية تبقى تحت التحقق، لكن المحاكي القديم لا يشغل إلا IDs الموجودة في `CARD_MAP` الخاص به. يتم إظهار أسماء Decks المستبعدة، ولا يتم تعديل مصدر Deck.
- أضيف `tests/engine/selftestValidation.test.ts` لتغطية الاسم المحدد والـpredicate السلبي والإيجابي وبطاقة Contract with the Abyss وعدم تغيير بيانات Deck المصدر.

## النتائج المرتبطة

- اختبار انحدار validator: 2/2 PASS بمحمّل TypeScript بديل.
- selftest محلي: 60 مباراة CPU PASS؛ 34 فوز P0 و26 فوز P1 و0 تعادل؛ متوسط 12.7 دور.
- Fuzz للمحرك المحلي: 50 مباراة PASS؛ متوسط 14 دور و243 بطاقة مختلفة حُلّت تأثيراتها.
- لا يدعي هذا التغيير إصلاح أو إثبات OCGCore أو Multiplayer/Network أو البناء الرسمي.

## الملفات الجديدة

- `src/engine/selftestValidation.ts`
- `tests/engine/selftestValidation.test.ts`
- `DEEP_AUDIT_REPORT.md`
- `MODIFICATION_VERIFICATION.md`
- `INTEGRATION_AND_PATH_AUDIT.md`
- `REMAINING_RISKS.md`
- `FINAL_CHANGELOG.md`

## الملفات المعدلة

- `src/engine/selftest.ts`
- `PROJECT_FEATURE_MATRIX.md`
- `PROJECT_FINDINGS.md`
- `PROJECT_REPAIR_LOG.md`
- `PROJECT_TEST_RESULTS.md`
- `PROJECT_AUDIT.md`

لم تُحذف ملفات المستخدم، ولم يُعدل `package-lock.json` أو قواعد اللعبة أو بيانات البطاقات أو موارد OCGCore. لا يتضمن هذا التسليم بيانات أسرار أو `node_modules` أو مخلفات البناء المؤقتة.

## الجولة الثانية — 2026-11-20

- إصلاح `ANNOUNCE_RACE` في Lockstep لقبول Race flags التي تتجاوز signed 32-bit مثل `GALAXY = 2147483648` عند وجودها في قناع OCGCore.
- إضافة `src/multiplayer/bitSelection.ts` للتحقق الآمن من bit flags باستخدام BigInt مع فحوص القناع والتكرار والحدود.
- إضافة `tests/engine/bitSelection.test.ts` (4 حالات) وإضافة حالتي Galaxy في `tests/integration/multiplayer.test.ts`.
- التحقق المكتمل: 4/4 helper، 2/2 selftest validator، selftest محلي 6/6 و60/60، strict TypeScript للـhelper. تكامل Multiplayer الرسمي BLOCKED لغياب `ocgcore-wasm` و`nostr-tools`.
- لم تتغير قواعد اللعبة أو رسائل OCGCore أو تنسيق الشبكة أو `package-lock.json`.

## الجولة الثالثة — 2026-11-20: تضييق مصالحة SHUFFLE_SET_CARD

- اكتشاف `YGO-OCG-SHUFFLE-SCOPE-001` (P2): كانت الشفرة تعتبر `SHUFFLE_SET_CARD` حدثاً عاماً للموقع وتعيد مصالحة MZONE/SZONE لدى الطرفين، رغم أن payload يوفر `from/to` لكل خانة متأثرة. قد يؤدي ذلك إلى إبطال UID لبطاقة مخفية لدى الطرف غير المتأثر.
- إضافة `src/ocgcore/setShuffleScope.ts` لاستخراج controller/location/sequence من الرسالة دون تخمين هوية البطاقات المخفية، مع fallback شامل للحمولات الفارغة/المشوهة ودمج الأحداث المتتابعة.
- تحديث `src/ocgcore/duel.ts` لتخزين النطاق حسب موقع field وتشغيل مصالحة مقتصرة على الخانات المعنية، والاحتفاظ بالخانات غير المتأثرة.
- إضافة `tests/engine/setShuffleScope.test.ts` بأربع حالات، وإضافة Regression projection للاحتفاظ ببطاقة الخصم المخفية، مع حالات SZONE/Field Zone وduplicates.
- نتائج الاختبار: helper 4/4 PASS؛ projection 40/40 PASS باستخدام OCGCore enum stub محلي خارج المشروع؛ strict TypeScript للملف المساعد PASS. اختبار WASM الحقيقي BLOCKED لغياب الحزمة والموارد.
- لا تعديل لقواعد اللعبة أو CDB/Lua أو package lock أو بروتوكول الشبكة.

## تحقق الحزمة النهائية — 2026-11-20

- إصدار `YGODuelOrigins-deep-audit.zip`: 465 ملفاً.
- إصدار `YGODuelOrigins-deep-audit.patch`.
- قيم SHA256 النهائية في ملف التسليم الخارجي `YGODuelOrigins-SHA256SUMS.txt`.
- Patch طُبق فعلياً على نسخة نظيفة من `YGODuelOrigins-handoff-clean.zip` وبصمة هذا الأساس `71ad9b4c8e750c58719274ae081197bf687bb217fac1e31974902f789b4f4368`، وتطابق 465 ملفاً الناتج مع ZIP.
- الأرشيف سليم بعد الاختبار، ولا يحتوي `node_modules` أو `coverage/smoke.json`.
- هذه الحزمة لا تدعي توافق Patch مع `YGODuelOrigins-main-repair-phase47.zip` لأن هذا الأرشيف غير موجود في مساحة العمل وبصمته المعلنة مختلفة.


## الجولة الرابعة — 2026-11-20: Race labels والترجمة

- اكتشاف `YGO-I18N-RACE-LABELS-001` (P3): prompt `ANNOUNCE_RACE` كان يملك 26 اسمًا فقط بينما `OcgRace` في `ocgcore-wasm@0.1.6` يعرّف 32 قيمة؛ الأنواع الستة الأخيرة كانت تعرض القيمة الرقمية.
- إضافة `src/ocgcore/raceNames.ts` بخريطة صريحة للـ32 نوعًا، واستخدامها في `src/ocgcore/choices.ts` بدل حساب فهرس `Math.log2` على مصفوفة ناقصة.
- إضافة ستة مفاتيح إلى `src/i18n/dynamic.ts` وإلى جميع القواميس الثمانية: `Cyborg`, `Magical Knight`, `High Dragon`, `Omega Psychic`, `Celestial Warrior`, `Galaxy`.
- إضافة `tests/engine/raceNames.test.ts`.
- الاختبارات المستقلة: 3/3 raceNames subtests PASS (545 assertions)؛ 32/32 race keys في كل واحدة من اللغات الثماني PASS (اختُبرت ضمن 3/3 subtests)؛ TypeScript syntax transpile 4/4 PASS.
- لم يتغير سلوك المحرك أو قيم flags أو قواعد اللعب. الاختبار الرسمي وOCGCore prompt الحقيقي ما زالا BLOCKED.

## الجولة الخامسة — 2026-11-21: ربط حد Lobby presence بحد تخصيص الذاكرة

- إصلاح `YGO-LOBBY-PRESENCE-RATE-001` (P2): كانت الأحداث من مفاتيح Nostr جديدة التي تصل بعد `MAX_PEERS` تترك إدخالات rate لا ينظفها `drop()`.
- إضافة `src/multiplayer/lobbyPresence.ts` لتطبيق peer-capacity قبل rate allocation؛ ربطها في `src/multiplayer/lobby.ts`.
- إضافة `tests/engine/lobbyPresence.test.ts`، 3/3 PASS؛ strict TypeScript helper PASS.
- لا تغيير على بروتوكول Nostr أو حد 1000 peer أو قواعد المبارزة. اختبار Lobby integration الفعلي ما زال محجوبًا بغياب `nostr-tools` و`tsx`.

## الجولة السادسة — 2026-11-21: إعادة تحقق على الأرشيف المرفق

- لم تُجرَ أي تغييرات على Source أو قواعد المبارزة أو بروتوكول الشبكة في هذه الجولة.
- أُعيد تشغيل 514 card tests، 16 regression tests، 44 local Worker tests، 60 legacy selftest duels، و300 legacy fuzz duels؛ حدود المحركات مذكورة في `PROJECT_TEST_RESULTS.md`.
- شُغّلت مجموعة engine/i18n/scene البديلة: 198/203؛ خمس ملفات محجوبة بسبب dependencies أو OCGCore bundle. الأوامر الرسمية test/check/build/OCGCore/integration بقيت BLOCKED.
- أضيفت ملاحق التحقق المستقل إلى تقارير التدقيق وملفات الأدلة الخام إلى `audit-evidence/2026-11-21/`.
- تم الحفاظ على الحزمة المقدمة وخط أساس handoff التاريخي؛ لا ادعاء توافق مع Phase47 غير المتاحة.


## الجولة السابعة — 2026-11-21: TURN، بصمة bundle، ومهلات قراءة JSON

### إصلاحات جديدة

- إضافة `src/multiplayer/turnServers.ts`: تحقق من ICE server URLs، دمج fetch المتزامن، cache 12 ساعة للـcredentials الصالحة، وretry بعد 60 ثانية للاستجابة الفارغة/الفاشلة/المهلة. ربطها في `src/multiplayer/client.ts`.
- إضافة `src/multiplayer/duelRevision.ts`: قراءة `/ocgcore/duel.revision` ضمن مهلة تشمل body، والتحقق من صيغة v3، والرفض fail-closed عند الخطأ. استخدام هذا stamp في private duel وspectator handshake.
- إضافة `scripts/ocgcoreRuntimeIdentity.mjs`; تعديل `scripts/trim-ocgcore.ts` لتضمين upstream `assets/ocgcore/revision` وهوية `ocgcore-wasm` المقفلة (version/integrity) في fingerprint v3، بما يحافظ على مصدر CardScripts/BabelCDB/Distribution ويغطي trimmed data + catalog/projection/text sources.
- نقل مستهلكات JSON في `account.ts`, `profile.ts`, `ui.ts`, `src/i18n/cards.ts` إلى `fetchAndReadWithTimeout`, بحيث تشمل مهلة الشبكة headers والجسم مع إلغاء best-effort للرد غير الناجح.

### اختبارات جديدة

- `tests/engine/turnServers.test.ts` (6 tests).
- `tests/engine/duelRevision.test.ts` (3 tests).
- `tests/engine/ocgcoreRuntimeIdentity.test.ts` (3 tests).
- مجموعة الشبكة المجمعة 27/27 PASS؛ strict helpers 3/3 modules PASS؛ syntax transpilation 12/12 PASS. الأدلة في `audit-evidence/2026-11-21/network_*_final.log`.

### الملفات الجديدة والمعدلة

- جديدة: `src/multiplayer/turnServers.ts`, `src/multiplayer/duelRevision.ts`, `scripts/ocgcoreRuntimeIdentity.mjs`, `tests/engine/turnServers.test.ts`, `tests/engine/duelRevision.test.ts`, `tests/engine/ocgcoreRuntimeIdentity.test.ts`.
- معدلة: `src/multiplayer/client.ts`, `src/multiplayer/account.ts`, `src/multiplayer/profile.ts`, `src/multiplayer/ui.ts`, `src/i18n/cards.ts`, `scripts/trim-ocgcore.ts`.
- لم يتغير `package-lock.json` أو قواعد المبارزة أو CDB/Lua أو wire protocol.

### حدود الإثبات

لا يوجد npm install/build رسمي بسبب القيود المسجلة سابقًا، ولم يتم تشغيل OCGCore assets أو استخراج `duel.revision` فعليًا. لا يوجد TURN/ICE peer test أو Browser E2E. لا تتجاوز الحالات UNIT_VERIFIED/FIXED؛ لم تتحقق INTEGRATION_VERIFIED/E2E_VERIFIED.


## الجولة الثامنة — 2026-11-21: التحقق من صلاحية مخرجات build

- اكتشاف `YGO-BUILD-STAMP-OUTPUT-001`: trim كان يخرج مبكراً مع stamp مطابق حتى لو `duel.json.gz` مفقود، وprepare كان يقبل ملف `data.json.gz` صفري الحجم.
- إضافة `scripts/stampedOutput.mjs` لفحص regular file غير فارغ + تطابق stamp، وربطه في `scripts/prepare-ocgcore.mjs` و`scripts/trim-ocgcore.ts`.
- إضافة `tests/engine/stampedOutput.test.ts` (5 اختبارات على الملفات المؤقتة الحقيقية).
- المجموعة المجمعة بعد الجولة: 32/32 PASS؛ `node --check` لملفي MJS PASS؛ syntax transpile 15/15؛ AST imports 598/598 موجودة.
- لم ينفذ build أو prepare الحقيقي بسبب Node24/dependencies/OCGCore assets المفقودة؛ حالة التكامل BLOCKED.

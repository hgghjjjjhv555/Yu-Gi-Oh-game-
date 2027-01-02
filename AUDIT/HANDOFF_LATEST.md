# Latest follow-up — 2 January 2027 / CI #1684 in progress

- Added a deterministic seeded, unbiased Heads/Tails choice for explicit two-face OCGCore coin calls. The change is isolated from strategic scoring and applies to all four difficulty levels.
- Integration coverage checks 1,000 deterministic samples per difficulty for a 500/500 split.
- [CI #1684](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53328653459): Unit tests, project self-check, OCGCore/Duel integration and seeded fuzz are SUCCESS. The 2,304-game CPU benchmark is currently running; prompt matrix has not yet completed. Do not mark the change fully validated until the workflow finishes.
- Source commit: [3629305](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/3629305606262f69f11961481ba1d70940d273d5); integration test commit: [0c2687c](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/0c2687c4bf26b1c41e13b3b3ebe94ec0e8dfa958). CI #1683 was cancelled when #1684 superseded it.
- Next: complete benchmark, then gather official-card OCGCore cases for contextual `SELECT_OPTION` and `SELECT_EFFECTYN/SELECT_YESNO` decisions. Keep general strategy deterministic; randomize only choices whose card rules explicitly demand randomness.

---

# Current handoff — 2 January 2027 / CI #1682 / CPU-focus reconciliation

> هذه هي نقطة التسليم الأحدث. التقرير التفصيلي: [مصالحة CI #1682 وحالة CPU والمهام](RECONCILIATION_2027-01-02_CI1682_CPU_SUMMON_TRIGGER_AND_STATUS.md).

- آخر تشغيل AI-focused: [CI #1682](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53310449469) SUCCESS، جميع الوظائف الثلاث ناجحة. SHA الكود/الاختبارات: `63bd3fe18e0d150c303b734a435cbd8ab8237313`.
- رأس الفرع بعد توليد/تحديث حزمة OCGCore من Actions: `9f6646a414b81186c7cc4f7f40d6685ff4596478`. التغيير اللاحق من bot اقتصر على `assets/ocgcore/duel.manifest.json` و`assets/ocgcore/duel.revision`؛ لا تخلط HEAD هذا مع SHA الكود الذي اختُبر.
- Fuzz: 100/100 مبارزة مكتملة؛ 0 رد مرفوض؛ 0 Prompt بلا إجابة؛ 41,653 field snapshots و41,653 chain snapshot checks.
- CPU benchmark: 2,304/2,304 مباراة، 16 deck matchups، ست مقارنات صعوبة، 576/576 mirrored four-leg blocks، 0 رد مرفوض.
- نتائج النقاط المجمعة: Easy 51.13% (95% CI 49.13–53.13)، Normal 48.44% (46.79–50.13)، Hard 50.65% (49.05–52.21)، Expert 49.78% (48.22–51.39). كل فواصل المقارنات المقترنة الستة تشمل الصفر؛ ترتيب القوة لم يثبت إحصائياً.
- تغييرات CPU الأخيرة: ضبط حدود AIController، ترتيب مواد `SELECT_UNSELECT_CARD` بسياق المواد، إصلاح pattern boundaries، احتساب battle indestructibility، قياس Main Phase، خفض ضوضاء Easy، وتقييم أولي لتأثيرات ما بعد الاستدعاء.
- الخطوة التالية: اختبار رسمي على OCGCore لخيارات `SELECT_OPTION` وقرارات `SELECT_EFFECTYN/SELECT_YESNO`، ثم إضافة تقييم سياقي مع احترام عشوائية خيارات مثل Heads/Tails. التقييم الحالي للـSummon Trigger مبني على نص/heuristic وما زال يحتاج بطاقة أصلية تثبت النفع.
- `PROJECT_HUB.md` و`PROJECT_SNAPSHOT.md` و`project-control/state.json` و`runs.jsonl` ما زالت متأخرة؛ ledger ينتهي عند #1541-PC وstate يشير إلى #1538. فحص Project Control في #1682 تحقق من الاتساق الداخلي فقط ولا يستعلم عن CI أحدث.
- TASK-003 ما زالت OPEN / PARTIAL_NOT_PROVEN (mandatory SELECT_SUM الأصلي غير مثبت). TASK-007 / TASK-009 / TASK-011 تبقى مفتوحة، TASK-013 تبقى OPEN حتى يكتمل معيار قبول HAND_RES/PLAYER_HINT، وTASK-012 حالتها DEFERRED في السجل القديم رغم نشاط AI الحالي؛ يلزم ترحيل canonical.
- PR #2 ما زال OPEN / DRAFT / NOT MERGED؛ `main` لم يتغير.
- ملفات/اختبارات المتصفح وDeckEditor والمجموعات/import-export وoffline browser/resource/network وAndroid WebView/APK لم تشغّل في هذا AI-focused CI؛ ما زالت مؤجلة وليست PASS.
- لا تعدّل JSON/JSONL أو generated views يدوياً. بعد تحديث السجلات المصدرية وفق schema، شغّل مولّد Project Control الرسمي ثم `--check` في بيئة المشروع.

---

# Current handoff — 1 January 2027 / CI #1634

> يتقدم هذا الملخص على نقاط التسليم الأقدم أدناه. تفاصيل المصالحة الكاملة في `AUDIT/RECONCILIATION_2027-01-01_CI1633_1634_CPU_DIFFICULTY_AND_PROJECT_STATE.md`.

- Latest application gate: [CI #1634](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53175195680), SUCCESS, 36/36 quality steps on code/test SHA `85aa73ae7b0235bf65c283ea07cdaab81acdccc5`. The verified OCGCore manifest/revision bundle was then committed by Actions; branch head at this handoff is updated separately below.
- CI #1633 had one unit assertion failure because the facedown-backrow probe penalty cap prevented the expected one-card/two-card distinction. The cap was raised from 700 to 1200; #1634 passed.
- Four-level benchmark: 1,152 mirrored matches across six pairs; every paired 95% CI includes zero. No four-level strength hierarchy is proven.
- CPU code audit: strategic position/deck/opponent scoring is wired into idle-command ranking, but Normal/Hard/Expert still share the same shortest-valid generic selection path for many SELECT_SUM/SELECT_TRIBUTE prompts. Next engineering task: Core-validator-backed strategic ranking of legal selections, preserving original indices and hidden-information boundaries, followed by real-Core tests and another paired benchmark.
- Project Control is stale against GitHub: state.json still references #1538 / old tested head; runs.jsonl has 319 entries and ends at #1541-PC, omitting #1633/#1634. #1634's Project Control step passed internal ledger/generated-view consistency only. Do not edit generated views manually; update canonical records and run the official generator plus --check.
- Open: TASK-003 SELECT_SUM mandatory official source proof (FND-002 PARTIAL_NOT_PROVEN); TASK-007 CDB/Arabic/artwork provenance; TASK-009 physical Android/WebView; TASK-011 privacy/performance/release. TASK-012 remains DEFERRED in registry despite active CPU work; TASK-013 remains OPEN there although HAND_RES/PLAYER_HINT UI lifecycle is implemented in its documented scope; no original-card PLAYER_HINT trigger is proven.
- PR #2 is still OPEN / DRAFT / not merged; branch is 2,205 ahead and 3 behind main at the audit point. No APK, physical device test, release or deployment was performed.

---

# Latest handoff — CI #1517 / SELECT_SUM Diagnostic #337 (31 December 2026)

> هذا التحديث أحدث من سجل #1509 التاريخي أدناه. التفاصيل الكاملة والقيود في `AUDIT/RECONCILIATION_2026-12-31_CI1515_DIAGNOSTIC337_SELECT_SUM_TRACE.md`.

- الفرع: `audit/engine-quality-roadmap-20261123` حصراً؛ `main` لم يتغير، وPR #2 مفتوح ومسودة وغير مدموج. رأس الفرع الحالي `078d8c3b676b8f842df740d301d7cf9260385021`؛ هذا commit توثيق فقط. آخر كود/اختبارات كاملة اجتازت CI على `cd12b44ba65e35baddbfcf8464dcebe4928ae175`.
- CI #1517: [نجاح](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306469) على `cd12b44...`: الوظائف الثلاث ناجحة، 36/36 خطوة Node 24، Unit 826/826، Integration 151/154 (3 تخطيات)، Fuzz 100/100 و72,151 رداً مقبولاً، 72,251 لقطة بلا chain/state mismatch، CPU 100/100 و50/50 زوجاً متناظراً.
- SELECT_SUM Diagnostic #337: [نجاح 6/6](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435). artifact [18302500248](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52897306435/artifacts/18302500248)، ستة ملفات JSON مفحوصة بنيوياً.
- zero-low: `0x00010000`، Battle Ox raw amount 65536، مع مرشحين Level/value-3؛ Adapter/CPU/Lockstep قبلت الاختيار، `retryCount=0`. callback محقون داخل نسخة Lua بالذاكرة للاختبار فقط، وليس سلوك بطاقة أصلية.
- Diagnostic #336 فشل تهيئة فقط بسبب عدم وجود `data.json.gz`؛ Workflow أصبح يطلب `OCGCORE_REQUIRE_FULL_SOURCE=true` للتشخيص فقط، و#337 اجتاز بعد الإصلاح.
- اختبارات #337 الستة: permutation، Ferret Flames opponent-side، Ritual Raven، Jurrac Stego mixed Hand/Deck، Spacetime + Spirit Elimination MZONE، والـzero-low test-only. هذا لا يثبت universal SELECT_SUM parity.
- حالة SELECT_SUM العامة ما زالت `PARTIAL / NOT PROVEN`؛ لا دليل على mandatory SELECT_SUM أصلي. `TASK-003` مفتوحة و`FND-002` لم تُغلق.
- قيود لا تزال مفتوحة: صور الوجوه وField Mat crops غير موجودة؛ Android Chromium فقط من دون APK/جهاز فعلي؛ 13/94 OCGCore message types تحتاج مراجعة؛ وتحذيرات chunk الكبيرة + 3 high advisories من تثبيت أدوات مؤقتة خارج lockfile (بينما `npm ci` وجد 0 vulnerabilities).
- Project Control: validator #1517 اجتاز 283 سجلاً و5/5 views، لكنه لم يكن يسجل #1511–#1517 أو #336/#337 في `runs.jsonl`، كما لا تزال `state.json` تشير إلى #1510. **المزامنة وإعادة توليد الإسقاطات والتحقق اللاحق ما زالت مهمة مفتوحة**؛ لا تعتمد snapshot القديم كفهرس حديث.

---
---

# Latest handoff — CI #1509 and Offline / lifecycle audit (31 December 2026)

> هذا هو أحدث سجل تسليم. الأقسام الأقدم أدناه محفوظة كسجل تاريخي ولا تمثل آخر أرقام CI.

- المستودع: `hgghjjjjhv555/Yu-Gi-Oh-game-`، والفرع المعتمد حصراً: `audit/engine-quality-roadmap-20261123`.
- [CI #1509](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52886367405) نجح في الوظائف الثلاث، بما فيها 33/33 خطوة في بوابة Node 24. الكود والاختبارات اختُبرت على `acb6bb798d217a7528e4609dad902451506d5abb`.
- بعد اكتمال الاختبارات، أنشأ CI commit `2807cdfa72514a17c617ad400f4c60c0e581ba14` لتحديث `assets/ocgcore/duel.manifest.json` و`assets/ocgcore/duel.revision` فقط؛ لذلك هذا هو رأس الفرع الحالي وليس رأس الاختبارات البرمجية.
- Unit: **826/826**. OCGCore/Duel integration: **151 نجاحاً، 0 فشل، 3 حالات تخطٍ من 154**.
- Fuzz: **100/100 مبارزة**، و**72,151 رداً مقبولاً**، و**0 رداً مرفوضاً أو بلا إجابة**. Benchmark: 100 مبارزة و50 زوجاً متناظراً صالحاً.
- الإنتاج وOffline-only، مسارات التطبيق، DeckEditor، حظر HTTP/WebSocket الخارجية، التخزين/إعادة التحميل دون اتصال، ومسار Android bundled-dist في Chromium اجتازت اختبارات CI. لا توجد طلبات خارجية من Offline Worker (`externalRequestsInOfflineWorker=0`).
- حزمة OCGCore المحلية: **3,343 سجل بطاقة، 2,683 Lua script، 905,389 bytes**؛ SHA-256: `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`.
- جرد البناء #1509: **179 ملف أصل / 41,368,362 bytes** و**203 ملف dist / 41,461,629 bytes**.
- صور وجوه البطاقات وقصاصات Field Mat **غير موجودة** في النسخة التي اجتازت هذا الـCI (`local_full_face_match=0`, `local_field_art_crop_match=0`). لا يوجد fallback شبكي؛ يستخدم التطبيق ظهر البطاقة المحلي والمظهر الإجرائي.
- `SELECT_SUM`: نجح اختبار Core لحالة packed zero-low عبر test-only Lua callback، وهذا ليس سيناريو بطاقة أصلية. الحالات الثلاث المتخطاة: Fafnir لغياب صفوف CDB الأصلية، تشخيص permutation الاختياري، وتشخيص Ferret Flames الاختياري. لا تزال المطابقة الشاملة PARTIAL / NOT PROVEN.
- تدقيق مسارات التشغيل/الدورة: تحقق من route-state validation وBack gate، تنظيف المؤقتات عند shutdown/destroy/abort في `sceneWait`، تنظيف listeners في DuelScene، ومراجع صور Phaser/texture pins وLRU/طلب الصور المحدود. لم يظهر عيب إنتاجي جديد مثبت يبرر patch تخمينياً في هذه الجولة.
- Android: اختُبر مسار الموارد المضمّنة على Chromium فقط؛ **لا APK ولا اختبار هاتف فعلي**.
- PR #2 ما زال OPEN / DRAFT / NOT MERGED، و`main` لم يتغير (رأسه `e7ecd47924abd2d71ef61b1ba823856528bdbc03`).
- تقرير هذه الجولة: [RECONCILIATION #1509](RECONCILIATION_2026-12-31_CI1509_OFFLINE_LIFECYCLE.md). حالة الإصدار: [LOCAL_ONLY_RELEASE_AR.md](../docs/LOCAL_ONLY_RELEASE_AR.md).

---
# Handoff update — Local-only Solo milestone (30 December 2026)

> Newest handoff note. Older entries below are historical and do not describe the current product boundary.

- Branch `audit/engine-quality-roadmap-20261123`; current OCGCore resource commit `92ac22e73565c80f6f357d4b0e2eb2044612a51b`; full quality tested code HEAD `169248b5a3c3967c2b20a2f3ced9410454ae0ba4`.
- [CI #1479](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52827611318) passed 36/36 steps: 815 unit tests, 150 integration pass / 3 skipped / 0 fail, 100 Fuzz duels / 72,151 accepted responses / 0 rejected, 100 benchmark duels, production/offline builds, browser/network isolation, disabled Worker routes and Android bundled-dist Chromium.
- OCGCore runtime is committed under `assets/ocgcore/`: 3,343 card records, 2,683 Lua scripts, 905,389 bytes, SHA-256 `20f5fb098d0c4c52662d8216545691966000aa4592055e1d695f585d090cf279`.
- Branch is local-only Solo. Multiplayer, Nostr/WebRTC, TURN/relay, Discord/accounts, chat/spectator and Worker/database paths were removed. External connectivity was not solved; `TASK-008` is DEFERRED.
- Card-face images and Field Mat crops are intentionally omitted; local card-back/procedural fallback is used.
- `TASK-010` is DONE within declared Solo scope. `TASK-009` physical Android acceptance remains OPEN; no APK/device test was run. `TASK-003`, TASK-006/007 and TASK-013 remain open.
- Full details: `AUDIT/OFFLINE_RECONCILIATION_2026-12-30.md`, `docs/LOCAL_ONLY_RELEASE_AR.md`.

---

# Latest checkpoint — 30 December 2026: automated real-artwork offline build gate

- Scope: only `hgghjjjjhv555/Yu-Gi-Oh-game-` branch `audit/engine-quality-roadmap-20261123`. `main` must remain untouched; PR #2 remains OPEN / DRAFT / NOT MERGED.
- Private image pack #18 completed successfully: [run #18](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52735127864), encrypted artifact ID `18234618107`, 466,392,577 bytes, SHA-256 `ba81fdb233ceed360382982d661cbe29a9ae43a505cb6a4a41838a2c1f2505a4`, expires 13 Jan 2027. No plaintext images or private key were uploaded.
- Important security boundary: repository visibility is PUBLIC. Do not upload unencrypted artwork or a plaintext `dist` artifact. The CI route now builds the offline app while the downloader's verified local artwork exists on the ephemeral runner, checks exact 3,190 full +36 cropped JPGs and two manifests are copied into `dist/cards` byte-for-byte (SHA-256), deletes the build output, then uploads only the encrypted pack. No Actions secret is required for that same-run build/test.
- New helper: `scripts/verify-dist-card-images.mjs`; unit tests: `tests/engine/verifyDistCardImages.test.ts`; npm command: `cards:images:verify-dist`.
- Local one-command first provisioning: `npm run offline:provision`. Run while connected on the computer that will use the project; it installs locked dependencies, prepares pinned OCGCore data, downloads/validates the local JPEG set (~462 MB), and builds offline-only `dist`. Afterward `npm run dev:offline-app` runs using local resources. GitHub Actions cannot place ignored files onto the user's PC/Android automatically.
- Image-pack run #20 was cancelled by the concurrency group after a later push superseded it; do not count it as a successful bundle test. Re-trigger the final image-pack workflow after the branch is stable; inspect its offline build and SHA-256 verification steps.
- Detailed record: [OFFLINE_RECONCILIATION_2026-12-30.md](OFFLINE_RECONCILIATION_2026-12-30.md).

---

# Latest checkpoint — 30 December 2026: CI #1417 PASS; private image pack #18 still running

- Scope remains only `hgghjjjjhv555/Yu-Gi-Oh-game-` branch `audit/engine-quality-roadmap-20261123`. Current code/test validation: [CI #1417](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52735127852) PASS on `fbf8a81f84ade5c9f176437a886627d0c8a95680`; all three jobs and 33/33 Node 24 quality steps succeeded. main untouched; PR #2 remains OPEN / DRAFT / NOT MERGED.
- CI #1417 passed OCGCore setup/offline cache reuse, unit/self-check/integration/fuzz/benchmark, production and offline-only builds, Chromium route/settings/Solo acceptance, Deck Editor, Phaser image-loader lifecycle, local relay/WebRTC integration, network isolation and report generation.
- Offline-only browser run: 55/55 scenarios PASS; Service Worker controlled page with 201 cached app-shell files; cold offline reload and real OCGCore Solo duel pass; zero off-origin HTTP(S) attempts; one deliberate external WebSocket probe was blocked before connection; same-origin cache miss returns fail-closed 504; no page errors.
- Resource truth remains important: CI #1417 manifest shows `external_image_resolver_configured=0`, `local_image_resolver_configured=3206`, but zero local full/cropped matches; 294 same-origin 504 card-face image requests correspond to 195 unique passcodes. The missing ignored JPG folders are not CDN fallbacks. Do not claim all card art installed until verified locally.
- Coverage artifact from #1417: `card-coverage-manifest`, ID `18234826147`, 5,275,527 bytes, SHA-256 `81345207d4c32d7ddbc058722756ad4fd9a62f6ed3ed30a3261c3fb5556e6e47`, expires 13 January 2027. Summary: 3,208 rows; 3,196 exact CDB passcode matches; 9 missing/unavailable; 3 name-only candidates; Arabic missing for 3 passcodes.
- Private image-pack run #18 is [in progress](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52735127864), last observed at full-face download step. No new artifact exists yet; crops, full JPEG verification, encryption and upload are still pending. Do not cite #18 as a pass until its artifact is present and run is successful.
- Existing fallback pack #14 passed in full: [run #14](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50487835993), 3,190 full +36 crops, 3,226 fully decoded JPEGs, 462,106,508 bytes, encrypted artifact 466,382,165 bytes. Retention expiry 2 January 2027. Restore it locally via `npm run cards:images:restore -- --pack-dir <extracted-artifact-dir> --private-key <private-rsa-pem-outside-repo>`. Preinstall `jpeg-js@0.4.4` before disconnect. The private key was not committed or provided to ChatGPT; the encrypted pack has not been decrypted in this environment.
- Android WebView remains NOT TESTED: repo has no native Android Gradle/Capacitor/Cordova host. Acceptance checklist: `docs/ANDROID_WEBVIEW_OFFLINE_ACCEPTANCE.md`.
- Detailed reconciliation and exact metrics: [OFFLINE_RECONCILIATION_2026-12-30.md](OFFLINE_RECONCILIATION_2026-12-30.md).

---

# Latest checkpoint — 30 December 2026: private artwork pack recovery path and Android gap

- The private image-pack workflow #14 passed on 19 December: [run #14](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50487835993) downloaded 3,190/3,190 standard faces and 36/36 Field Mat crops; the strict verifier fully decoded 3,226 JPEG files (462,106,508 bytes) with no unavailable images. The encrypted artifact is 466,382,165 bytes and was retained until 2 January 2027.
- The exact same public key blob remains at `.github/offline-card-pack-public.pem`; the matching RSA private key is not in Git and must stay on the owner's device. Do not ask the user to paste/upload the private key. Added `scripts/restore-private-card-pack.mjs` and `npm run cards:images:restore`: the owner downloads/extracts the GitHub artifact ZIP locally, points the command at the extracted folder and their private PEM, and the tool decrypts in a temporary directory, checks SHA-256 and safe archive paths, restores the ignored directories, and runs the pinned full-JPEG verifier.
- `assets/cards/README.md` and root `README.md` now document the restore process. `docs/ANDROID_WEBVIEW_OFFLINE_ACCEPTANCE.md` records the test procedure and its current blocker: the repository has no Android Gradle project, native WebView wrapper, Capacitor/Cordova host, or physical-device runner. Chromium mobile emulation is not a substitute; Android remains NOT TESTED.
- The image pack was not decrypted in this environment because its RSA private key is intentionally absent. No copyrighted image binaries or private keys were added to Git.
- Exact-head offline CI baseline remains #1410, PASS on code/test SHA `24b84c2869c4803c2941663e5c48ebea8ad754a5`: 33/33 Node 24 steps and 55/55 Offline-only Chromium scenarios; zero off-origin HTTP(S) attempts. The local working-copy restore and Android hardware test remain outstanding.
- Detailed results: [OFFLINE_RECONCILIATION_2026-12-30.md](OFFLINE_RECONCILIATION_2026-12-30.md).

---

# Latest checkpoint — 30 December 2026: CI #1410 PASS; offline artwork remains unprovisioned

- Scope: only `hgghjjjjhv555/Yu-Gi-Oh-game-` branch `audit/engine-quality-roadmap-20261123`. Code/test HEAD validated: `24b84c2869c4803c2941663e5c48ebea8ad754a5`. main was not touched. PR #2 remains OPEN / DRAFT / NOT MERGED.
- [CI #1410](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/52730515778) PASS: all three jobs succeeded and all 33 Node 24 quality steps passed. The preceding CI #1399 failure was a stale i18n-key detection issue after introducing a dynamic error helper; it was fixed by using literal translated keys in `runtime.ts`, adding the offline OCGCore error translation in all eight locales, and removing the temporary helper. The corrected exact-head run #1410 validates these changes.
- Offline-only Chromium acceptance: 55/55 scenarios PASS; active/controlling Service Worker; 201 app-shell files cached; cold reload with network disabled; Arabic Cairo font served locally (599,548 bytes); a real OCGCore Solo duel starts and quits offline; zero off-origin HTTP(S) attempts. One deliberate off-origin WebSocket probe was intercepted before network access. External request summary total=0.
- New fail-closed behavior was verified: a deliberate same-origin cache miss returns 504 with `X-Offline-Cache: miss` and the missing resource path. It does not invoke a network fallback.
- Fonts are confirmed local and served 200: Tektur 163,160 bytes and Cairo 599,548 bytes. Offline-only CSP has `connect-src 'self'`.
- Field Mat lifecycle hardening is covered by unit tests; image loader browser acceptance passed network failure, 404, 8-second timeout, reassignment and destroyed-GameObject scenarios. Phaser browser image fixtures are not the production JPG pack.
- Important remaining defect: CI #1410 logged 292 same-origin 504 requests for card-face JPGs representing 196 unique passcodes. Coverage summary has 0 local full-face matches and 0 local Field Mat crop matches; local resolver configured=3206 and external resolver=0. The ignored image folders are still absent from CI. Provision and verify the actual 3,190 full faces +36 crops before claiming artwork completeness; do not upload copyrighted art to the public repo without permission.
- Coverage artifact `card-coverage-manifest` uploaded by CI #1410 (5,087,161 bytes; expires 2027-01-13) inventories 3,208 card rows. Summary: 3,196 exact CDB passcode matches; 9 CDB missing/unavailable; 3 name-only unverified; Arabic missing for 3 passcodes.
- Browser acceptance remains Chromium desktop/mobile emulation, not a physical Android/WebView test. Public Internet TURN/NAT/multiplayer is not proven by local relay integration.
- The project-control validation job passed structurally in CI #1410, but the canonical registry is still stale: `project-control/state.json` says 2026-12-15 / CI #1252 / branch head `fefb17a...`, and `runs.jsonl` ends at CI #1256. Reconcile canonical JSON/JSONL, then regenerate the five generated views with `node scripts/project-control.mjs` and verify with `--check`. Do not edit generated views manually. No generated Project Control view was changed in this pass.
- Detailed result and remaining acceptance gates: [OFFLINE_RECONCILIATION_2026-12-30.md](OFFLINE_RECONCILIATION_2026-12-30.md).

---

# Latest checkpoint — 30 December 2026: offline resource and lifecycle hardening

- Scope verified: repository `hgghjjjjhv555/Yu-Gi-Oh-game-`, branch `audit/engine-quality-roadmap-20261123` only. `main` was not modified; PR #2 remains OPEN / DRAFT / NOT MERGED.
- The latest pre-change full offline-only CI baseline was #1392 on `945ee0591570d89a16e15a361ad43bdc8abb6569`: the 54 browser scenarios passed, the active Service Worker cached 379 files, cold reload and a real OCGCore Solo duel worked with networking disabled, and there were zero off-origin HTTP(S) attempts. The same run had 15 same-origin card-JPG 504 errors and zero local full-face / Field Mat matches in its clean workspace; it is not proof of a complete artwork package.
- Hardened Field Mat loading: local crop requests now share the existing 8-second image lifecycle helper, remove timed-out sources, and return the local shader fallback on load/decode/Canvas failures. Added timeout, error and procedural-mat tests.
- Hardened the generated offline Service Worker: after the install-time same-origin precache, a same-origin cache miss now returns a diagnostic 504 directly. It no longer calls `fetch(request)` to hide a missing package file with a network response. The cache identity was advanced to v3 and browser acceptance now probes this fail-closed behavior.
- Corrected OCGCore startup diagnostics: offline-only builds now report a missing local WASM/data package instead of telling the player to check the Internet. Added a focused unit test.
- Code/test commits: `f44c7867` (Field Mat lifecycle), `95eb089b` (Field Mat tests), `e372d77d` (strict cache misses), `071206db` (browser cache-miss acceptance), `c62a09d5` + `8e705e99` (offline OCGCore message), `37d8c5a5` (OCGCore diagnostic test). Exact-head CI #1399 was triggered by the latest code/test push; its result is tracked separately below when complete.
- Important boundary: this does not provision the ignored 3,190 full-card JPEGs / 36 Field Mat crops, the ignored generated OCGCore data cache, or npm dependencies on a clean disconnected machine. A zero-Internet first launch is only possible after those resources and a production `dist/` package have been provisioned and delivered locally. The Service Worker still needs to perform its same-origin install-time precache; serve the package from `localhost` or HTTPS, not `file://`.
- README now distinguishes runtime-local resources from setup-time Internet dependencies. The historical 18 December resource inventory is explicitly marked as a first-pass record; this reconciliation supersedes its stale Google Fonts / remote card-image statements.
- Project Control is still stale: `project-control/state.json` records 15 December / CI #1252. Its canonical ledger and generated views need reconciliation through `node scripts/project-control.mjs`; no generated view was hand-edited.
- Current detailed status: [OFFLINE_RECONCILIATION_2026-12-30.md](OFFLINE_RECONCILIATION_2026-12-30.md).

---

# Latest checkpoint — 20 December 2026: classify the 15 local card-image 504s

- Inspected the 15 failed passcodes in the #1392 manifest: every one is no_local_match; the manifest summary is 0 local full faces / 0 Field Mat crops for the whole CI workspace.
- Confirmed the full, cropped, and manifests image folders are Git-ignored. The separate image-pack workflow downloads/verifies 3,190 standard full faces + 36 crops, then removes plaintext files before uploading an encrypted private artifact. CI #1392 did not provision/decrypt this private pack.
- Corrected classification: the 15 same-origin 504s are consistent with missing ignored JPEG files in the clean CI runner. They are not external image requests and do not prove a resolver defect. Keep the 15 console/resource errors visible; do not describe #1392 as zero-error.
- No production change is justified by this CI-only absence. The real remaining acceptance is to run the documented ordinary-JPEG setup in the working copy, verify files/hashes, then test real image rendering and production offline behavior with off-origin access blocked.
- The encrypted hand-off artifact is not installed and is not the selected ordinary-JPEG runtime method. No image binaries were committed.
- main remains e7ecd47924abd2d71ef61b1ba823856528bdbc03; PR #2 remains OPEN / DRAFT / NOT MERGED. Project Control reconciliation remains pending because its canonical sources and generated views must be updated through the official script, not hand-edited.

---

# Latest checkpoint — 20 December 2026: CI #1392 PASS; offline-only JSON reviewed

- CI #1392 passed all three jobs and all 30 application-quality steps on code/test HEAD `945ee0591570d89a16e15a361ad43bdc8abb6569`.
- The detailed `app-routes-offline-only-production.json` was inspected: 54/54 scenarios PASS; service worker active/controlling; 379 cached files; cold reload with network disabled PASS; local Arabic font served after cold reload (599,548 bytes); real OCGCore Solo duel started and quit offline; off-origin HTTP(S) attempts 0 and blocked 0; no uncaught page errors.
- **Newly identified warning:** the same report records 15 same-origin `/cards/full/{passcode}.jpg` requests returning HTTP 504: 34568403, 91597389, 24317029, 70138455, 66989694, 40591390, 34290067, 55991637, 73481154, 80727036, 12817939, 423705, 51228280, 90147755, 15294090. The test passed, but the local image errors are not clean and require asset/path/preview-cache investigation. They are not off-origin requests.
- The manifest still reports zero local full-face and Field Mat matches in this CI workspace. A configured local resolver does not prove that all files are packaged.
- Thus the tested Chromium build has a demonstrated offline app shell/font/cold-reload/real Solo path, but complete local card artwork and physical Android/WebView offline acceptance remain unproven.
- #1391's false-positive and #1392's correction remain documented in [the detailed report](OFFLINE_ONLY_RUNTIME_CACHE_DIAGNOSTICS_CI1391_2026-12-20.md).
- Project Control still needs canonical JSON/JSONL reconciliation and script-generated views. Do not hand-edit generated files.
- `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #2 remains OPEN / DRAFT / NOT MERGED.

---

# Latest checkpoint — 20 December 2026: CI #1392 PASS; offline-only cache validator corrected

- [CI #1392](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50566896846) PASS on exact code/test HEAD `945ee0591570d89a16e15a361ad43bdc8abb6569`. All three jobs succeeded; all 30 named steps in the Node 24 / OCGCore / browser / networking / manifest job passed.
- The dedicated Offline-only production test with all off-origin network blocked passed in step 24. The later DeckEditor import/export/delete, real Phaser card-image loader, local Worker Relay / Trystero / PrivateRoom / Lockstep, card coverage manifest, OCGCore message matrix and artifact-upload steps also passed.
- CI #1391's failure was a validator false-positive: expected precache entries 201, actual cache entries 361, missing URLs empty, and the service-worker controller/cache active. Exact cache-count equality incorrectly rejected valid extra runtime cache entries.
- Commit `945ee0591570d89a16e15a361ad43bdc8abb6569` changed validation to fail on missing precache URLs, not on the presence of extra cache entries. The previously added diagnostics and same-origin fallback remain. #1392 passed the same step that failed in #1389–#1391.
- Artifact `card-coverage-manifest` ID `17341593436`, 5,223,017 bytes, SHA-256 `bad68859f23d307e133cc4847d9313e9296f1e9ed2cc22d285ad2eab41237903`. It includes card/script/image/Arabic coverage, the OCGCore message matrix, a real local Worker Relay / WebRTC / PrivateRoom / Lockstep integration report, and a bounded official Ritual Raven packed SELECT_SUM diagnostic.
- The local network report proves the isolated local relay and Chromium WebRTC path, not public STUN/TURN or independent-NAT connectivity. The image manifest reports zero local full-face and Field Mat matches in this quality-gate workspace; resolver configuration alone is not proof that the private image pack is installed.
- The detailed offline-only browser JSON still requires review for its individual scenarios, cache counts, missing URL list, reload details and network counters. The passing workflow step is established; those unreviewed particulars are not claimed here.
- Physical Android/WebView cold-start/reload with network disabled and real packaged JPG rendering remain unproven. `OFFLINE_COMPLETE` remains PARTIAL / NOT YET PROVEN.
- Project Control is stale: state.json still reports 15 December / CI #1252 and runs.jsonl stops at 279 records (#1256 quality / #291 diagnostic). Reconcile canonical sources, append run records and regenerate the five views through the project-control script; do not hand-edit generated views.
- [Detailed evidence and boundaries](OFFLINE_ONLY_RUNTIME_CACHE_DIAGNOSTICS_CI1391_2026-12-20.md).
- `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #2 remains OPEN / DRAFT / NOT MERGED. No merge, retarget or deployment.

---

# Latest checkpoint — 19 December 2026: CI #1388 PASS; dedicated Offline-only production build passes

- [CI #1388](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50539526734) PASS on exact tested source head a99a6b1e0200431ca62a582c6f2fad662807aaa3; all three jobs succeeded, including all 33 steps of the Node 24 application-quality job.
- Added a separate npm run build:offline-app / npm run dev:offline-app variant. It sets OCGCORE_OFFLINE=true, VITE_OFFLINE_ONLY=true, VITE_ENABLE_SENTRY=false and VITE_ENABLE_IP_GEOLOCATION=false. The ordinary Online build remains available and continues exposing Multiplayer.
- Offline-only route guard blocks Multiplayer centrally, removes the Multiplayer menu item, hides Discord/GitHub links from Title/About, and does not mount the YouTube music UI. Direct #lobby and #duel= links redirect to Title without account or Multiplayer API calls.
- Dedicated offline-only production dist acceptance: 48/48 Chromium scenarios PASS with off-origin HTTP(S) and WebSockets denied. The app generated 0 off-origin HTTP(S) attempts, 0 application off-origin WebSockets, 0 account/Multiplayer API requests, 0 analytics requests and 0 page errors. The explicit test-only WebSocket probe was intercepted and closed with code 1001.
- Tested actual local Solo: setup, OCGCore DuelScene start, menu pause/resume, quit, then start and quit a second Solo duel. Local Tektur/Cairo fonts and the hologram SVG load successfully. Deck Editor, Settings, browser history, Replays and Debug passed.
- The ordinary Online build regressed cleanly: development network-denial route test 49/49 PASS; ordinary production dist route acceptance 49/49 PASS. One Discord avatar request in the ordinary Multiplayer entry is intercepted with zero response; this Online-context dependency remains intentionally available only in the normal build.
- First attempt #1387 failed at the second TypeScript build for the offline-only variant: two window.setTimeout handles in Deck Editor used ReturnType<typeof window.setTimeout>, which resolved to Node Timeout once Node types from test tooling were present. Commit a99a6b1e0200431ca62a582c6f2fad662807aaa3 changes the two browser timer variables to number | undefined; #1388 then passed, with no timing or interaction behavior change.
- Unit: 879/879 PASS. OCGCore integration: 194 PASS / 0 FAIL / 3 SKIP. Fuzz: 100/100 duels, 72,151 accepted responses, 0 rejected. Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep 39/39; DeckEditor IO 17/17; Phaser image-loader 9/9; CPU/build/card plans/manifest/matrix all PASS.
- Card manifest remains 3,208 catalogue IDs, 3,206 passcode-bearing records, 3,190 unique canonical passcodes. CI still has no local JPG folders (local_full_face_match=0, local_field_art_crop_match=0); Phaser image tests use PNG fixtures.
- Artifact card-coverage-manifest ID 17331080371, size 4,321,601 bytes, expiry 2 January 2027 21:10:29 UTC. Full report: [OFFLINE_ONLY_BUILD_CI1388_2026-12-19.md](OFFLINE_ONLY_BUILD_CI1388_2026-12-19.md).
- This does not yet prove Android/WebView, physical-device cold-start with network disabled, real local production JPG rendering or clean-clone OCGCore provisioning. OFFLINE_COMPLETE remains PARTIAL / NOT YET PROVEN.
- main remains e7ecd47924abd2d71ef61b1ba823856528bdbc03; PR #2 remains OPEN / DRAFT / NOT MERGED. No merge, retarget or deployment.


---

# Latest checkpoint — 19 December 2026: local card setup made catalogue-dynamic

- Removed fixed `3190` / `36` count arguments from `npm run cards:images:setup`. The downloader derives the current unique passcode sets from the project catalogues and Field Mat list; the verifier now defaults to the counts in the newly generated manifests.
- Existing valid JPEGs are reused, so rerunning the same command after adding cards downloads only missing/new files. No recurring manual action and no manual edit of local expected-count constants are needed.
- GitHub Actions retains explicit pinned expected counts as a CI review gate; only maintainers need to update those pins after a reviewed catalogue expansion.
- Updated README and audit report. New verifier commit `cdcfbfae3c8657a6aab7e4cc5500ce0fb6561f84`; setup-script commit `c401f1e18026b69aeeef6b2eaf246baa86812cc3`.
- Exact-head validation passed in CI #1383 on `c401f1e18026b69aeeef6b2eaf246baa86812cc3`; 879 unit tests, 194 integration tests, 100 fuzz duels, build, image dry-run counts, browser routes, network-denial, Phaser, and networking gates passed. The branch commits after that SHA are documentation-only. Do not mark this dynamic path verified until the CI #1383 passed on code/config SHA `c401f1e18026b69aeeef6b2eaf246baa86812cc3`; only documentation commits followed.
- Full rationale: [OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md](OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md), §10. No change to `main`; PR #2 remains unmerged.

---

# Latest checkpoint — 19 December 2026: five missing legacy image mappings corrected

- Found five source-only catalogue records that had no passcode fallback despite their standard official face already existing in the current 3,190-image inventory: Kuriboh (40640057), Obelisk (10000000), Slifer (10000020), Ra (10000010), and Thousand Dragon (41462083).
- Added the five explicit mappings to `src/data/cardImages.ts` and a regression test to `tests/cards/cardImages.test.ts`. They reuse existing standard face files; expected unique image count remains 3,190, pending the exact-head CI dry-run confirmation.
- Corrected the old stale catalogue wording. Coverage artifact #1378 had 3,208 records, 3,201 passcode-bearing records and 3,190 unique passcodes. With the five new fallbacks, expected coverage becomes 3,206 passcode-bearing records mapped to 3,190 unique files (16 duplicate records).
- Two records remain without passcodes: `Glory of the King's Hand` is anime-only and outside the requested standard-card scope; `Armament of the Lethal Lords` is a special prize card with no printed password and is marked by Konami as unusable in official Duels. It is not omitted because of rights; its separate official image source/path remains unresolved.
- `SOURCE_CARDS` (3,149 records) is included by `src/ocgcore/catalog.ts`'s `CARDS` export; the downloader loops over `CARDS`, `TOKENS` and `YGO_CATALOG`.
- New resolver/test commits: `1099be38694623268aaf08cb69456d0382c10d2c`, `c35e8a42f1966067e3b6edf3ca512ca20a0a415a`; corrected workflow description commit: `1f41eb403afdc8551ead6236caabd6be42005ed3`.
- CI validation is pending. Do not treat the five mappings or unchanged 3,190 unique count as proven until the exact-head unit tests and card-image plan gate pass.
- Details: [OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md](OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md), §9. No change to `main`; PR #2 remains unmerged.

---

# Latest checkpoint — 19 December 2026: card image setup gate and alias audit

- CI #1378 passed on `2dcb01b51bd1b136de917c3677980bde32712e79`: 878/878 unit tests; OCGCore integration 194 PASS / 0 FAIL / 3 SKIP; seeded fuzz 100/100 duels, 72,151 prompts and responses, 0 rejected; build, CPU, browser, Phaser, Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep and coverage/matrix all PASS.
- The coverage artifact from #1378 contains 3,208 records, 3,201 passcode-bearing records and exactly 3,190 distinct passcodes. The 11 record duplicates share canonical image passcodes; no extra 11 images are missing.
- CI #1378's Phaser image-loader test passed 9 lifecycle checks but used deterministic PNG fixtures intercepted at `/cards/full/`. Its coverage manifest also found zero local image files in the CI runner. Thus this run proves the loader and setup-script commit pass the general quality gate; it does not prove the real 3,190 JPG cache is installed or browser-decoded.
- Alias review: the 174 `PASSCODE_ALIASES` are consumed by `src/data/deckCodes.ts` during YDK/YDKE import; alternate artwork passcodes map to the canonical card ID before image resolution. Existing deck-code tests cover Dark Magician's alternate art. No image resolver code change was justified.
- The one-command `npm run cards:images:setup` is committed, but has not yet been run as one clean local setup on the user's machine. The download and full JPEG verifier stages were separately proven by image-pack run #14. The actual ignored local folders remain unpopulated in GitHub CI.
- Remaining image acceptance: run local setup, verify all 3,226 JPGs, then exercise the actual 3,190 full faces and 36 crops from the local Vite asset paths with external network blocked. Keep binaries ignored in the public repo; do not claim they are installed until that succeeds.
- Full detail: [OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md](OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md), §§7–8. No change to `main`, no PR merge.

---

# Latest checkpoint — 19 December 2026: all-card standard JPEG cache

- Decision: use ordinary unencrypted JPEG files in the local working tree; do not omit any current catalogue card because of rights metadata. Do not commit those binaries to this public repository.
- Evidence from [image-pack run #14](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/50487835993), job `155783706264`: 3,190/3,190 distinct full-card passcodes and 36/36 Field Mat crops downloaded; 0 source-missing, 0 failed; all 3,226 JPEGs fully decoded and SHA-256/size/dimensions verified. Later #1378 coverage measured 3,201 passcode-bearing records over 3,190 unique passcodes; five new source-only fallbacks bring expected passcode-bearing coverage to 3,206 while reusing those same 3,190 images. Raw image bytes: 462,106,508.
- The downloader collects current OCGCore cards, Tokens and source-only YGO catalogue records when a real passcode exists. Eight legacy game image IDs map to standard OCG/TCG faces. Rights metadata is a notice only, not a filter.
- Current resolver uses local Vite paths `/cards/full/` and `/cards/cropped/`; Vite `publicDir` is `assets`; `.gitignore` excludes the local binary folders. No remote image proxy fallback is allowed.
- Added `npm run cards:images:setup`: after `npm ci`, it installs pinned `jpeg-js@0.4.4` locally without lockfile changes, downloads the current full/cropped inventories and runs the verifier. Valid local files are reused on later runs.
- Important: run #14's uploaded artifact is encrypted and is **not** the selected standard-JPEG installation. The workflow deleted plaintext from its runner after creating the encrypted archive. This session downloaded and inspected the archive structure only; it did not decrypt or install the JPGs. No private key was available here.
- Remaining proof: run the setup command in the user's local working copy, then test the real image set through Deck Editor, details, Tokens, Field Mats and Solo duel with external HTTP denied. Image-pack integrity PASS does not by itself prove visible browser rendering or complete app-wide offline operation.
- Full evidence, exact counts, hash, expiry and next validations: [OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md](OFFLINE_CARD_IMAGES_LOCAL_JPEG_2026-12-19.md).
- Rights boundary: all current cards remain in the local cache regardless of rights metadata; no binary art is uploaded to this public repository. Caching guidance does not itself grant redistribution rights.

---

> **Repository cleanup correction — 18 December 2026:** secondary branches and dedicated branch-comparison/archive files have since been deleted. Only `main` and `audit/engine-quality-roadmap-20261123` (#2) remain. The branch inventories, branch IDs, branch-specific CI claims, extraction proposals, and statements that secondary branches are frozen/preserved below are historical evidence only—not current repository state, not available code sources, and not proof of behavior on #2. Revalidate all useful technical leads independently on the current #2 HEAD.

> **Main-merge and documentation-history refresh — 18 December 2026:** live refs at the start of this refresh were #2 `70c74afd34bd3f0fa06b059611656fd653e4b2e4` and `main` `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #3 is the confirmed merge into main; PR #2 remains OPEN / DRAFT / NOT MERGED, with `mergeable=false`. The live compare reports `diverged`, #2 ahead 1,677 / behind 3, merge base `ce20a1e...`. See [MAIN MERGE REVIEW PR3](RECONCILIATION_2026-12-18_MAIN_MERGE_REVIEW_PR3.md). The old branch-specific material below remains preserved as historical evidence only; no deleted branch is an available code source.

## Latest checkpoint — 19 December 2026: private card pack retention extended and refresh running

- Latest branch HEAD: `d70561441bf901a28e1b2d3e65e22d8d560b9d6f` on `audit/engine-quality-roadmap-20261123`; `main` remains `e7ecd47924abd2d71ef61b1ba823856528bdbc03`.
- Updated `.github/workflows/offline-card-images.yml` artifact retention from 1 day to 14 days. Commit message included `[run-private-card-pack]`, causing private-artwork workflow run #14 (`50487835993`) to start on this exact SHA. At the time of this checkpoint it was downloading the standard full-card faces; no new artifact exists until all steps complete and the encrypted archive is uploaded.
- Previous run #13 artifact `17299514332` remains available, expires `2026-12-20T08:20:37Z` UTC (11:20:37 Baghdad); its encrypted ZIP was re-downloaded into the current work area. It has not been decrypted or extracted; local card image directories remain unpopulated.
- Quality workflow #1376 (`50487836036`) also started on this exact SHA because the workflow file changed. Project Control and source-scope jobs passed; the Node 24 job was progressing through the application suite. Do not describe #1376 as completed until GitHub reports all jobs finished.
- Network baseline from #1375: exactly one off-origin HTTP(S) request was recorded in observe-only mode, a Discord avatar GET in Multiplayer entry. Local Boot/Title/Setup/Watch/Deck Editor/Settings/Solo emitted no off-origin HTTP(S) requests; Solo emitted no external WebSockets and no `/turn` or `/relay` service requests. YouTube remains explicitly user-initiated and was stubbed during browser acceptance; Sentry/IP geolocation remain opt-in.
- Detailed evidence: `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` §§21.24.30–21.24.33. No source changes are included in this checkpoint; the commit only updates documentation.

---

## Latest checkpoint — 19 December 2026: local Solo network isolation verified — CI #1375 PASS

- Live refs at checkpoint: #2 `audit/engine-quality-roadmap-20261123` = `2a622f1cbb6959317ee55cb43ce373baa32c667e`; `main` = `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 remains OPEN / DRAFT / NOT MERGED; no main update, rebase, retarget, or merge.
- CI #1375 (run ID `50485898201`) passed on exact HEAD `2a622f1cbb6959317ee55cb43ce373baa32c667e`: Project Control, source-scope and Node 24 app job all succeeded. The app job passed 30 steps; unit 878/878; OCGCore integration 194 PASS / 0 FAIL / 3 SKIP; seeded fuzz 100/100 duels completed; CPU benchmark, offline production build, browser, Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, coverage and message matrix all passed.
- Browser log verified the signed-in-account regression: Multiplayer `/api/me` fixture returned successfully with a Discord avatar; its remote Discord CDN image was only in the `online` scope, and the HTTP-denial diagnostic blocked it once without any external response. After returning to Solo, external HTTP(S) requests = 0, external WebSockets = 0 and local TURN/Relay calls = 0. Local hologram SVG returned 200 `image/svg+xml`; Solo with Holograms enabled made no external HTTP(S) requests.
- CI #1372 also passed the local hologram change. CI #1373 is an earlier superseded build failure from removal of an account variable whose display metadata was still referenced; #1375 validates the corrected implementation. CI #1374 was cancelled by workflow concurrency after the later correction and is not counted as a pass.
- Latest inventory detail and exact limitations: `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` §§21.24.30–21.24.32.
- The encrypted official card-art pack #13 was re-downloaded from GitHub into the current work area before its expiry. GitHub metadata still reports artifact ID `17299514332`, 466,382,165 bytes, SHA-256 `7a22ca5ff1c665bfe87daa0cd6962c5f955e04e3c3e4619850c2fcf5fb649adc`, expiry `2026-12-20T08:20:37Z`. It remains encrypted and has not been extracted into `assets/cards/full/` / `assets/cards/cropped/`; do not claim card art is installed.
- Offline is still PARTIAL: the Chromium test covers local Solo routes, including the signed-in-account transition, but not independent cold-start `dist` or Android/WebView. BabelCDB redistribution licensing remains unresolved; do not publish CDB or derived content publicly.

---

## Latest checkpoint — 18 December 2026: offline scan documented, CI gate still blocked

- **Historical pointer correction — 18 December 2026:** the GitHub branch ref for #2 was rechecked at `efa0fc84d3901404488729070eba0f196cb5a4a5` immediately before the documentation-only cleanup commits recorded after it. Therefore the older `68c3a02f2f9d5a0df766cf3549eb6acf661356eb` in this checkpoint is not the branch tip at the time of this audit; it is an earlier documentation snapshot. The code/test baseline cited below remains `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`; no application quality gate was run on the documentation-only commits. `main` was `e7ecd47924abd2d71ef61b1ba823856528bdbc03` at the same branch check.
- PR #2 remains Open / Draft / Not merged. It targets `main`; PR metadata still reports base SHA `dea523b...`, which differs from live main ref `e7ecd479...`; `mergeable=false`. Do not rebase/retarget/merge without separate review and explicit authorization.
- Offline inventory: [AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md](OFFLINE_RESOURCE_INVENTORY_2026-12-18.md), updated through commit `68c3a02...`. It now includes DuelScene hologram and in-duel avatar/flag image calls plus optional maintenance importers (MyCard, YGOProDeck, Arab Duelists). Status remains FIRST PASS / NOT COMPLETE.
- On code/test HEAD `ec8adac...`, neither push nor pull_request run was returned. On documentation HEAD `68c3a02...`, neither event returned a run. The gate workflow exists only on #2 (not found on main), permits push on main only, PR base filters main/audit/**, and manual workflow_dispatch; available GitHub integration exposes no dispatch action. Do not claim tests passed; CI #1300 is a different old SHA.
- Monster Reborn policy/unit fix `3a3e8e8...` and Flute + Monster Reborn Core integration test `f4e60f2...` remain **implemented but unverified**. Latest code/test edits still require exact-head full CI.
- At the time represented by this checkpoint, there had been no change to `main`, no merge, PR retarget or deployment. The later deletion of secondary branch refs is recorded in the cleanup correction at the top; it was repository-ref cleanup, not a code merge.

---

## Latest checkpoint — 18 December 2026: Offline dependency scan extended

- Current branch HEAD before this documentation checkpoint: `fc79e35ce8501c0d45fa5edffa9e37bf8bbe3f04`; main is still `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 is Open/Draft/Not merged; no branch merge/delete/deployment.
- Inventory report: [OFFLINE_RESOURCE_INVENTORY_2026-12-18.md](OFFLINE_RESOURCE_INVENTORY_2026-12-18.md). The second scan added DuelScene hologram fetches via `wsrv.nl` / `ygopro.online`, confirmed player avatar/flag Canvas fetches in the duel renderer, and recorded build/maintenance importers (MyCard, YGOProDeck, Arab Duelists) separately from runtime.
- Exact current code-head verification: no push or pull_request run was found on `fc79e35ce8501c0d45fa5edffa9e37bf8bbe3f04`; Monster Reborn and Flute fixes still do not have a current-head PASS. The general quality workflow exists on #2 but is absent from main; main was not changed to force dispatch.
- Offline status remains preliminary: no complete local card faces, no PWA manifest/Service Worker, and no verified cold/offline browser run. Local OCGCore provisioning seam exists via `OCG_SCRIPTS_DIR`, `OCG_DATABASE_DIR`, `OCG_LOCALE_DIR`; npm/build offline remains unproven.
- Priority order unchanged: Monster Reborn full test gate → complete resource inventory → offline runtime → SELECT_SUM → engine messages → AI → performance → Android/APK → UI → release.

---

## Latest checkpoint — 18 December 2026: offline inventory first pass

- Current branch head before this documentation sync: `bfb82ed228ca42f1b775cc4ff9c68a49b40da10d`; it adds the first source-backed Offline inventory document.
- New report: [OFFLINE_RESOURCE_INVENTORY_2026-12-18.md](OFFLINE_RESOURCE_INVENTORY_2026-12-18.md). It captures exact local asset counts and the confirmed runtime/build-time external dependencies; its status is intentionally preliminary, not exhaustive.
- Confirmed: 186 tracked `assets/` files / 33,869,041 bytes; 28 local SFX files; 2 local TTF fonts; 6 local translated-card JSON files; no complete local card-face image set, no Service Worker and no PWA manifest in #2.
- Confirmed runtime external edges include GTM, Google Fonts, Sentry in production, early `/api/me`, YouTube music after first user interaction, remote card/field artwork, lobby avatars/flags/IP-country lookup, KLIPY/GIF, Nostr relays, WebRTC/TURN, and Discord services. Details and callsites are in the new report.
- Build preparation has an existing offline-enabling seam: `OCG_SCRIPTS_DIR`, `OCG_DATABASE_DIR`, and `OCG_LOCALE_DIR` can supply pinned local inputs. npm provisioning and a network-disconnected build remain untested.
- Monster Reborn and Flute regressions remain implemented but **not proven on current HEAD**. No full quality run was found for `e05398c...`; the general gate workflow is present in #2 but not in main. Old CI #1300 is not evidence for the new tests.
- Current main remains `e7ecd479...`; PR #2 remains Open/Draft/Not merged. No branch deleted, no merge, no production deploy.

---

## Latest checkpoint — 18 December 2026: product wishes order and test readiness

- Current master sequence and progress board: [MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md](../MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md). Order is Monster Reborn → full local/external inventory → full runtime Offline → SELECT_SUM → OCGCore messages/engine → CPU/AI → performance → Android/APK → UI → release.
- Latest #2 head: `ec8adac05619f34f5b8d78284a046b1d7a39b9ff`. The latest test edit only removes a tautological assertion from the historical Yugi migration test; Monster Reborn repair is `3a3e8e8...`, Flute/Monster Reborn Core regression file is `f4e60f2...`.
- No new full CI run is available on `ec8adac...`. Last Full Gate #1300 failed on pre-fix SHA `7389853...`; no current-head PASS is claimed.
- The initial source inventory has confirmed GTM/Google Fonts, YouTube, remote field-art images, remote avatars/flags/country lookup, Nostr relays, Trystero/WebRTC/TURN, Discord services and ProjectIgnis build-time fetches. This is a preliminary inventory, not complete.
- Current main remains `e7ecd479...`; PR #2 remains Open/Draft/Not merged. No branches deleted, no merge, no deployment.

---

## Master product wishes and branch-intelligence update — 18 December 2026

- Governing product sequence: [MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md](../MASTER_PRODUCT_WISHES_AND_EXECUTION_ORDER_AR_2026-12-18.md). Order: Monster Reborn → exhaustive local/external inventory → full runtime Offline/local-first → SELECT_SUM → OCGCore messages/remaining engine → CPU/AI → performance → Android/APK → UI → release.
- The first source-backed inventory found: GTM and Google Fonts in `index.html`; YouTube IFrame in `src/app/music.ts`; external field-art image proxy in `src/ui/fieldMat.ts`; remote avatars/flags/country lookup in `src/multiplayer/profile.ts`; Nostr relays in `src/multiplayer/lobby.ts`; Trystero/WebRTC and TURN in `src/multiplayer/client.ts` / `turnServers.ts`; Discord OAuth/API/Webhook in Worker files; ProjectIgnis scripts/CDB/locale downloads in `scripts/prepare-ocgcore.mjs`. These are initial confirmed callsites, not yet a complete network inventory.
- Existing local assets: 186 files under `assets/`, including 28 sound files and two TTF fonts, plus local portraits/flags/UI/card Anime/God assets. Full official card-face coverage is not in #2. #14's 3,151 + 36 image pack has a proven 33-token gap and unverified redistribution rights.
- Fully offline Solo/Deck Editor is the goal. Global Nostr/WebRTC/TURN/Discord/cloud services remain Online-only unless we later design a self-hosted/LAN alternative; Offline mode must never make them a hidden prerequisite.
- Current Monster Reborn and Flute changes remain IMPLEMENTED / NOT_YET_TESTED until a full quality workflow passes on #2.

---

## Latest checkpoint — 18 December 2026: branch plan and Monster Reborn repair
- The live branch inventory captured #2 at `ade0bcf...`; subsequent documentation-only updates advanced the branch through `bc48339fbbe17d695b00f2ebf64756415ebf4e7d` before this handoff checkpoint. The latest code/test commits remain `3a3e8e8...` (Monster Reborn) and `f4e60f2...` (Flute/Monster Reborn integration); neither has a post-fix CI run yet. The handoff update itself is documentation-only.

- #2 code/test repair commit: `3a3e8e84e509446c079b07ef0a711f948dbeaa49`. Current Monster Reborn policy now matches main (LIMITED 1); GOAT remains FORBIDDEN. Updated unit tests cover the over-limit swap, current Custom GX limit, historical GOAT distinction, and Yugi historical starter migration without overwriting player edits.
- Historical CI #1300/CI #1301 evidence belongs to the exact commits and dates recorded in the CI logs. Do not treat it as a pass for the current HEAD; rerun the required gate when code changes warrant it.
- #2 remains the only integration centre. No whole branch merge, no main change, no deployment. The latest actual main HEAD is `e7ecd47924abd2d71ef61b1ba823856528bdbc03`; PR #2 remains Open / Draft / Not merged. Its recorded base SHA `dea523b...` still needs a separate metadata/ancestry reconciliation.
- Project Control records remain stale. The successful older `--check` validates only old canonical/generated consistency; it does not establish recency. Do not edit generated files manually; update canonical records and run generator + `--check` when a project execution environment is available.

---

## Historical checkpoint — branch reconciliation and ordered #2 update roadmap (18 December 2026; superseded by the main-merge refresh above)

- Current #2 HEAD before this documentation checkpoint: `f071465c9c810261253947c3313e6a185e36a6a0`. This handoff-only update adds the branch reconciliation report; it does not change application code.
- Current `main` HEAD: `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. PR #2 remains OPEN / DRAFT / NOT MERGED. GitHub reports 1,583 commits ahead and 3 behind the common base; its PR base metadata is stale and must be reconciled later.
- Historical strategy note: #2 is the sole development and verification branch. `main` is not confirmed GitHub-protected (`protected: false` in the branch listing); no-change/no-merge is a project guardrail requiring explicit user approval, not a verified server-side lock.
- Historical comparison finding (not a live branch instruction): the then-current #2 snapshot contained the listed selection validation, ANNOUNCE_CARD CPU scoring, FACEUP_HINT, CHAIN_DISABLED, selection lifecycle, HAND_RES/PLAYER_HINT, Phaser cache/lifecycle, Anime presentation, token passcode, and Deck Editor safeguards. These were once compared against #12/R6; those branch refs are deleted. Reconfirm each capability on current #2 before relying on it; do not import old branch code.
- Historical artwork lead from deleted #14: its then-reported 3,187-resource pack comprised 3,151 catalog card faces + 36 field images; the 33 Token image files were reportedly absent. This pack is not an asset source available on current refs. Rebuild the artwork inventory from #2 and its configured upstream source before acting; verify Token coverage with current tests.
- Historical CI evidence on deleted #14: Card Regression #440 passed; Artwork Cache Integrity #74 and Offline Core #483 were cancelled. These are not current tests and the cancelled jobs are not passes.
- Historical CI evidence on deleted #12: Card Regression #267 and Offline Core #311 passed. The reported offline evidence was warm-cache Chromium acceptance only—not cold first install or physical Android. Revalidate offline acceptance on #2.
- Historical #2 CI at that checkpoint: Engine and Data Quality Gates #1293 and Diagnostic #328 passed. Diagnostic #328's mandatory-list contract fixture did not prove an official mandatory SELECT_SUM caller. These runs do not prove the current #2 HEAD.
- Project Control source records are stale: state still references an earlier head/CI #1252/Diagnostic #291, and runs.jsonl ends at #1256/#291. TASK-013 and FND-010 descriptions are stale versus #2's current implementation and the 16 Dec reconciliation. Do not hand-edit generated views; update canonical JSON/JSONL and regenerate via the project-control tool in a dedicated reconciliation.
- No production source, tests, workflows, assets, main, PR state, deployment or CI was changed/run in this checkpoint. The only Git write is this handoff/documentation update and the new reconciliation report.

---

## Current checkpoint — TASK-005 OCGCore message review (14 December 2026)

- [CI #1231](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49367611463) passed Project Control 5/5 and source-scope 5/5 on the preceding docs-only HEAD `af8b0d9ba4ced90db1ad02a0100a3109658c31ed`; 263 ledger records and all five generated views were current. The application job was correctly skipped because no application source changed.
- [Diagnostic #266](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49367611435) passed 15/15 workflow steps and five focused tests (5 pass / 0 fail / 0 skipped), including Spirit Elimination MZONE.
- All 15 `review_required` flags were classified. Two are indirectly covered (`CHAINED`, `DAMAGE_STEP_START`); two are debug-only no-ops (`AI_NAME`, `SHOW_HINT`); seven are deprecated/process-layer/no-writer-found in reviewed pinned source; two are outside the current match/Tag modes (`MATCH_KILL`, `TAG_SWAP`); two are actual UI gaps (`HAND_RES`, `PLAYER_HINT`).
- `HAND_RES` and `PLAYER_HINT` have real pinned Core writers and are parsed by the pinned WASM layer, but the adapter has no player-facing UI events. Tests call real Core APIs through test-only Lua fixtures; no fake messages are injected, but these are not official-card-script gameplay proofs.
- TASK-005 is recorded DONE within the reviewed pinned-source/current-mode scope. FND-004 is resolved within that scope. The two UI gaps are separated into TASK-013/FND-010. No production code changed.
- Detailed classifications, writer references, test ranges and limits: [TASK-005 reconciliation](RECONCILIATION_2026-12-14_TASK005_OCGCORE_MESSAGE_REVIEW.md).

---

## TASK-003 checkpoint — Spirit Elimination MZONE SELECT_SUM passed (14 December 2026)

- Exact tested code/test HEAD: `794939a33888a7be2429ddf93cfadf3ec7b9e0c1` on `audit/engine-quality-roadmap-20261123`.
- [CI #1230](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865753): SUCCESS 24/24; Project Control5/5, source-scope5/5, unit869/869, integration191 PASS/0 FAIL/3 SKIP, fuzz100/100 with 71,639 prompts and no rejected/unanswered, 71,739 snapshots, 0 chain/UID/field mismatch; CPU100 duels/50 pairs (Hard79–21, Normal21–79); build/browser/DeckEditor/image/local networking passed.
- [Diagnostic #265](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49342865751): SUCCESS15/15; five focused tests passed / 0 failed / 0 skipped, including the original Spirit Elimination MZONE branch.
- Pinned source: CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, BabelCDB `172462f1e7405c7544cc256471d3310df6e6b7c3`, WASM `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`, Core `baa3881d0bae48e9994f915f5c931be53c1ba8ef`. Five original rows/scripts present.
- Spirit Elimination 69832741 activated Hand→SZONE→GY; its player effect enabled `aux.SpElimFilter(c,true)` MZONE branch. Spacetime emitted amount4/min2/max99, mandatory=[], Gallim+Stauriko Level2 from face-up MZONE. CPU/Adapter/Lockstep accepted, RETRY0, both physical materials left MZONE, Level4 Stego summoned from Hand.
- CI #1229 / Diagnostic #264 failed only because the test wrongly expected the Normal Spell to remain SZONE after resolving. Live prompt/material selection were reached; no Core rejection or production mismatch. Corrected test passes on #1230/#265.
- Seven bounded SELECT_SUM cases evidenced. TASK-003 OPEN / FND-002 PARTIAL_NOT_PROVEN. No official non-empty mandatory caller found in 18 Equal / 5 Greater scan; cross-controller, zero-contribution, pointer/zone and universal parity remain open; Fafnir blocked by four missing CDB rows.
- Ledger adds #1227–#1230 and Diagnostics #262–#265; five generated views regenerated. Fresh Project Control validation required.
- Main unchanged; PR #2 Open/Draft/Not merged; no production change, merge or deployment.

Detailed evidence: [CI #1227–#1230 / Diagnostic #262–#265 reconciliation](RECONCILIATION_2026-12-14_CI1227_CI1230_DIAGNOSTICS262_265_SPACETIME_MZONE.md).

---

## TASK-003 checkpoint — Jurrac Stego mixed Hand/Deck SELECT_SUM passed (14 December 2026)

- Exact fully tested code/test HEAD: 7ace3252614f9e755607b3b8d26e927835d877fd.
- [CI #1207](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198562) passed 24/24, Project Control 5/5 and source-scope 5/5. Unit 869/869; OCGCore/Duel integration 190 PASS / 0 FAIL / 3 SKIP (193 total); seeded Core Fuzz 100/100, 71,639 prompts/responses, zero rejected/unanswered, 71,739 snapshots, zero chain/UID/field-state mismatches; CPU 50/50 valid mirrored pairs (Hard 79/21, Normal 21/79); production build, browser, image loader, local networking and coverage gates passed.
- [Diagnostic #242](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49277198556) passed 15/15 and 4/4 focused tests, adding Jurrac Stego to SELECT_SUM permutation, Ferret Flames and Ritual Raven.
- New original-card path: Jurrac Stego (20568404) destroyed itself, sent Jurrac Guaiba (11012887, Level 4) from Deck to Graveyard, then emitted exact SELECT_SUM amount 4 with no mandatory cards. Candidates: Stauriko (48411996, Level 2) in Deck and Gallim (43332022, Level 2) in Hand. Hard CPU, Adapter and Lockstep accepted both; Core ACCEPT selected=2 / mandatory=0 / amount=4, retryCount=0; both cards were Special Summoned.
- Failed attempts #1205/#240 and #1206/#241 are retained as test-only response-shape failures: the test supplied indices instead of indicies, so Stego's destroy prompt repeated and SELECT_SUM was never reached. Corrected tests pass on #1207/#242; no production defect was shown.
- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. Five bounded original-script runtime paths now cover Ritual Raven packed alternative, Benghalancer Link sum 4, Protectcode Link sum 3, Level Resist Wall Deck sum 4 and Jurrac Stego mixed Hand/Deck sum 4. Official mandatory, same-prompt cross-controller, zero-contribution and exhaustive pointer/zone parity remain open. Fafnir remains NOT_RUNTIME_PROVEN due four absent original pinned CDB rows.
- Next candidate: Spacetime Transcendence (official/c39041729.lua), whose original cost uses an exact Level sum from MZONE|GRAVE. Verify original pinned CDB rows before building a real duel test.
- Detailed evidence: [CI #1207 / Diagnostic #242 Jurrac Stego reconciliation](RECONCILIATION_2026-12-14_CI1207_DIAGNOSTIC242_JURRAC_STEGO_MIXED_HAND_DECK.md).
- Main unchanged; PR #2 remains Open / Draft / Not merged; no production change, merge or deployment.

---

## TASK-003 checkpoint — Level Resist Wall Deck-zone SELECT_SUM passed (14 December 2026)

- Exact validated code/test HEAD: `48b04f4a85ce4781f4ae605db66df6f4fd210072`.
- [CI #1203](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404878): **SUCCESS 24/24**, Project Control 5/5, source-scope 5/5. Unit 869/869; integration 189 PASS / 0 FAIL / 3 SKIP (192 total); seeded Core Fuzz 100/100 with 71,639 prompts/responses, zero rejected/unanswered and zero chain/UID/field-state mismatches; CPU, build, browser, local network and coverage gates passed.
- New original-script Core fixture in `tests/integration/ocgcore-select-sum-link-value.test.ts`: player 0 ended its opening turn; player 1 activated original Dark Hole, which destroyed face-up Battle Ox (Level 4); original Level Resist Wall triggered. Core emitted SELECT_SUM amount 4 from player 0's Deck with exactly two physical Skelengel Level-2 candidates. Hard CPU/Adapter/Lockstep accepted both; Core zero RETRY; both were Special Summoned face-up in Defense Position.
- Original CDB rows confirmed at the pinned BabelCDB revision: Level Resist Wall, Battle Ox, Dark Hole and Skelengel. No synthetic cards or Lua changes.
- [Diagnostic #238](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49258404882) passed 15/15 and 3/3 (Puppet Magic, Ferret Flames, Ritual Raven). It did **not** execute Level Resist Wall; CI #1203 integration is the Level Resist Wall proof.
- Detailed evidence: [CI #1203 / Diagnostic #238 Level Resist Wall reconciliation](RECONCILIATION_2026-12-14_CI1203_DIAGNOSTIC238_LEVEL_RESIST_WALL_DECK_SUM.md).
- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. No official non-empty mandatory caller, same-prompt mixed-controller group, zero-contribution packed half, exhaustive pointer/zone behavior or universal parity proven. Fafnir remains blocked by four absent original pinned CDB rows.
- Next bounded candidate: Jurrac Stego's original mixed Hand/Deck exact-Level group; verify all original pinned CDB rows before attempting the real duel.

## Immediate next action

Preflight the original CDB rows and scripts for Jurrac Stego, the Level-4 Dinosaur material, and two Level-2 Jurrac monsters. If all are present, construct a real original-script scenario that selects one physical card from Hand and one from Deck; do not synthesize cards or Core prompts.

---

## TASK-003 checkpoint — Protectcode Talker real-Core Link-value SELECT_SUM passed (14 December 2026)

- Exact validated code/test HEAD: `6dfbbba31a540dba0f7e59cf3029d06e6106616c`; branch `audit/engine-quality-roadmap-20261123`.
- [CI #1201](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284324): **SUCCESS 24/24**, Project Control 5/5, source-scope 5/5. Unit 869/869; OCGCore/Duel integration 188 PASS / 0 FAIL / 3 SKIP (191 total); Fuzz 100/100 with 71,639 prompts/responses, zero rejected/unanswered, zero chain/UID/field-state mismatches; CPU benchmark, production build, all browser suites, local networking, coverage manifest and message matrix passed.
- New test-only case in `tests/integration/ocgcore-select-sum-link-value.test.ts`: original Protectcode Talker (58036229) was Link Summoned with I:P Masquerena (Link-2) + Linkuriboh (Link-1); original Forbidden Droplet sent it to the Graveyard; Firewall Dragon remained face-up. Original Protectcode script emitted a real SELECT_SUM exact 3/min 1/max 3 with exactly those two candidates. Hard CPU, Adapter and Lockstep accepted; Core zero RETRY; both materials were banished and Protectcode revived.
- All five original pinned CDB rows (Protectcode, Firewall Dragon, I:P, Linkuriboh, Forbidden Droplet) were verified at BabelCDB revision `172462f1e7405c7544cc256471d3310df6e6b7c3`; no synthetic rows were added.
- [Diagnostic #236](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49255284450) separately passed 15/15 and 3/3 focused tests (Puppet Magic, Ferret Flames and Ritual Raven). It did **not** execute Protectcode; the Protectcode proof is in full CI #1201.
- Detailed evidence: [CI #1201 / Diagnostic #236 Protectcode reconciliation](RECONCILIATION_2026-12-14_CI1201_DIAGNOSTIC236_PROTECTCODE_LINK_SUM.md).
- TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. No official non-empty mandatory caller, same-prompt mixed-controller branch, zero-contribution packed half, exhaustive pointer/zone behavior or universal parity is proven. Fafnir still lacks four original pinned CDB rows.
- Next bounded source-backed case: Level Resist Wall `official/c86133013.lua`, which selects exact Levels from Deck following an opponent/battle destruction. Original pinned CDB rows for Level Resist Wall, Battle Ox, Dark Hole and Skelengel are present. The real trigger/prompt test is **not yet run**.

## Immediate next action

Construct and run a genuine Level Resist Wall Deck-zone SELECT_SUM duel using the original trigger/script and pinned Core, first verifying the exact opponent-turn activation path and material movement. Keep it test-only; do not change production without a reproduced mismatch.

---

## TASK-008 review checkpoint — Spectator signature regression added; external NAT still unproven (14 December 2026)

- Exact test HEAD: `51795eb9e8087214353515d7a45f61e743801445`. Test-only change in `tests/integration/multiplayer.test.ts` adds tampered content, ID, signature and topic-tag cases to the existing Spectator authentication test. All are rejected; future-game setup avoids a false pass from duplicate-game filtering.
- [CI #1189](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49174029087) passed 24/24: unit 869/869; integration 186 PASS / 0 FAIL / 3 SKIP; seeded real-Core fuzz 100/100, 71,639 prompts, 0 rejected/unanswered; CPU benchmark, build, browser acceptance, image loader, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep and coverage generation passed.
- [SELECT_SUM Diagnostic #224](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49174029088) passed 15/15 and 3/3 focused tests. This is separate from network acceptance.
- Pinned Trystero 0.27.0 Nostr adapter does not verify inbound Nostr event signatures itself; its AES-GCM room encryption and automatic ECDSA/DTLS identity handshake are separate protections. `identity: 'none'` means ephemeral identity, not no handshake.
- The local networking integration remains local-relay + empty ICE server evidence. Public relay injection, public STUN/TURN allocation, cross-ISP/carrier NAT and restrictive UDP/TCP fallback remain NOT VERIFIED. TASK-008 stays OPEN / FND-007 PARTIAL.
- Detailed review: [TASK-008 Relay Trust and External Connectivity Review](RECONCILIATION_2026-12-14_TASK008_RELAY_TRUST_NAT_REVIEW.md).

## Immediate next action

Test forged public-relay signaling against Trystero's AES-GCM room decryption and ECDSA/DTLS peer handshake. Then perform the external two-network NAT/TURN matrix; keep local WebRTC success separate from public connectivity claims.

---

## TASK-008 bounded review — Relay trust and external connectivity (14 December 2026)

- Source reviewed at `cc45b752622ef51a117e7447f891a22509385bc6`; post-sync CI #1184 and Diagnostic #219 passed on the synchronization checkpoint. PR #2 remains Open/Draft/Not merged; main unchanged.
- Worker Relay verifies Nostr signatures before fan-out; `tests/engine/gameRelay.test.ts` rejects altered content, IDs and pubkeys. Public Lobby receive verifies signatures after envelope/tag/age checks; `tests/engine/lobby.test.ts` rejects a tampered signed event. Spectator receive verifies expected host identity, kind/tag, watch code and signature, and `tests/integration/multiplayer.test.ts` already rejects unsigned, wrong-host, wrong-challenge and wrong-room-peer messages; direct tampering of an otherwise valid signed event's content/ID/signature remains untested.
- Trystero uses the game's relay plus five public relays. The Worker verifies events on its own relay; the pinned Trystero 0.27.0 package's internal receive verification was not independently audited. PrivateRoom/Lockstep packets are validated for sequence, prompt fingerprint and response shape; do not describe them as individually Nostr-signed.
- The local Worker/Trystero/WebRTC integration uses a local relay and empty ICE-server list. It proves local real-Core duel connectivity, not public NAT traversal or live TURN allocation. TURN tests mock provider responses or exercise fail-closed behavior. Public relay availability, carrier NAT, restrictive UDP, real TURN use and physical Android/WebView remain NOT VERIFIED.
- Overall TASK-008 stays OPEN / FND-007 PARTIAL. No production code change, deployment or merge.
- Detailed evidence: [TASK-008 Relay Trust and External Connectivity Review](RECONCILIATION_2026-12-14_TASK008_RELAY_TRUST_NAT_REVIEW.md).

## Immediate next action

Extend the existing Spectator negative test with direct signed-event content/ID/signature/tag tampering, then test forged public-relay signaling against Trystero's encrypted-signal and ECDSA/DTLS peer handshake, through the app's ephemeral-identity and room-code configuration. After those boundaries are closed, design controlled two-network NAT/TURN acceptance; do not infer public connectivity from local Chromium success.

---

## Post-sync Project Control validation — CI #1135

- [CI #1135](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48995964739) passed after synchronizing the six missing workflow records and five generated views.
- Project Control reported 12 tasks, 9 findings, 0 fixes, 4 decisions, 0 inbox items, 6 release gates and 108 run records; generated views 5/5 current; source-scope 5/5 PASS.
- Full Node 24 application suite was skipped because changes were documentation/control-only. CI #1134 remains latest full application quality gate on tested code/test HEAD `3275094111c9df83c76da0f65565ee3885d6972d`.
- Result now appears as `RUN-CONTROL-1135` in `runs.jsonl`, and `state.json` points to #1135 as latest Project Control validation. TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN; TASK-002 remains separate.
- PR #2 Open / Draft / Not merged; main unchanged; no production change or deployment.

## Immediate next action

Inspect the separate Diagnostic #170 on its exact tested HEAD. It does not affect the already-passed Project Control synchronization. Then continue TASK-002's natural MUST_ATTACK lifecycle search; preserve TASK-003's SELECT_SUM scope separately.

---

## Latest verified checkpoint — CI #1134 / Diagnostic #169; canonical registry synchronized (12 December 2026)

- [CI #1134](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984483) passed 24/24 workflow steps on exact HEAD `3275094111c9df83c76da0f65565ee3885d6972d`: 869 unit tests; integration 181 PASS / 0 FAIL / 1 diagnostic-only SKIP (182 total); self-check 60 duels; seeded real-Core fuzz 100/100 with zero rejected/unanswered; build, browser, DeckEditor, image loader, local networking, manifest and message matrix passed.
- [SELECT_SUM Diagnostic #169](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48984984517) passed 15/15 steps and 1/1 focused test on the same HEAD. Puppet Magic permuted incomplete response produced genuine Core RETRY then valid 3+3 acceptance; Tokusano Mixed Zone retry counts were 0/0. Synthetic mandatory-list remains API-contract-only.
- The canonical Project Control sources now append CI #1132 / Diagnostic #165, CI #1133 / Diagnostic #168, and CI #1134 / Diagnostic #169. `runs.jsonl` now has 108 records. `state.json` records branch head `3275094111c9df83c76da0f65565ee3885d6972d`, main `dea523b07dc69c222358606f8c5887d98094d956`, and latest verified application gate #1134 / diagnostic #169.
- All five derived views were regenerated from the updated JSON/JSONL sources. CI #1134's own Project Control/source-scope jobs preceded this refresh; **post-sync CI validation on the new synchronization commit is still required**.
- TASK-003 remains OPEN and FND-002 remains PARTIAL_NOT_PROVEN. The Prediction Ritual official greater-sum caller had an empty mandatory list; the synthetic mandatory contract is not official caller proof. TASK-002 / FND-001 remains independent and unchanged.
- Detailed reconciliation and artifact hashes: `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`. PR #2 remains Open/Draft/Not merged; main unchanged. No production code, merge or deployment.

## Immediate next action

Run and inspect the post-sync CI on the new synchronization commit; require all Project Control/source-scope/generated-view checks to pass. Once confirmed, resume the separate TASK-002 natural MUST_ATTACK search, then continue TASK-003's remaining official SELECT_SUM edge coverage.

---

## Latest verified checkpoint — CI #1133 / Diagnostic #168

- [CI #1133](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277070) passed 24/24 workflow steps on `ada78f92ccce426a80951d389fa25b052435480f`: unit 869/869; integration 181 PASS / 0 FAIL / 1 separate diagnostic SKIP; self-check 60 duels; fuzz 100/100 with zero rejected/unanswered responses; build, browser, DeckEditor, image loader, local relay/Lockstep and manifest passed.
- [Diagnostic #168](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48983277068) passed 15/15 steps and 1/1 test. Puppet Magic incomplete permuted response caused real Core RETRY then valid 3+3 acceptance; Tokusano mixed-zone retries 0/0. Synthetic mandatory fixture remains API-contract-only.
- CI #1132 authentic Prediction Ritual → Tarotrei greater-sum: amount 9, select_max=1; Blue-Eyes 8 in Hand and field plus Battle Ox 4 on field; Adapter/Lockstep accepted; Tarotrei summoned; materials reached Graveyard; Core retries=0. Official mandatory list empty, so official non-empty mandatory-group reachability remains unproven.
- `TASK-003` remains OPEN / `FND-002` PARTIAL_NOT_PROVEN; overall SELECT_SUM is not closed. `TASK-002` remains separate. PR #2 Open/Draft/Not merged; main unchanged.
- Detailed evidence: `AUDIT/RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md`.
- **Registry caveat:** CI #1133's Project Control check predates this evidence append. Canonical JSON/JSONL and generated views still require synchronization; the old snapshot/ledger must not be presented as current for #1132/#165/#1133/#168. Run a fresh docs-only validation after the registry refresh.

## Immediate next action

Synchronize canonical Project Control records and regenerate all five derived views; validate the exact synchronization commit. Then continue TASK-003's real-Core caller/edge investigation without overclaiming official mandatory-list behavior. Keep TASK-002 independent.

---

## Latest verified checkpoint — Full CI #1132 / SELECT_SUM Diagnostic #165 (12 December 2026)

- Exact tested branch HEAD: `d1d2c7c2b751ae5cc0ac256ae50399a6c62b86b1`.
- [Full quality CI #1132](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111987) passed all 24/24 full Node 24 workflow steps. Unit tests: 869/869 PASS. OCGCore/Duel integration: 181 PASS / 0 FAIL / 1 separately executed diagnostic SKIP (182 total). Project Control validation and source-scope detection also passed.
- [SELECT_SUM Diagnostic #165](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48972111998) passed 15/15 workflow steps and 1/1 focused test. Artifact `16615683252`, 2,139 bytes, ZIP SHA-256 `d216d6f30de897b9d0f94119f1773d6aa4cfbc461218e7ff3c497fb3f38eb96e`.
- New real pinned-Core integration test: original Prediction Ritual → Tarotrei reached live SELECT_SUM with amount 9 and select_max=1. The prompt exposed two physical Blue-Eyes (8 each, hand/field) and Battle Ox (4, field), with an empty official mandatory list. Adapter and Lockstep accepted the mapped greater-sum response; Tarotrei was summoned; selected physical materials reached Graveyard; Core retries=0. The test also verified the official greater-sum script/helper signatures.
- Soul Exchange → End of the World → Demise passed in the same run. Ritual Raven and Black Luster Ritual live SELECT_SUM tests passed too.
- The separate diagnostic remains bounded and retains its synthetic mandatory-list fixture as test-only API-contract evidence. It does not prove an official caller with non-empty mandatory group. **FND-002 remains PARTIAL_NOT_PROVEN; TASK-003 remains OPEN; SELECT_SUM is not closed.**
- The full integration job's one skipped permutation diagnostic was separately executed and passed in Diagnostic #165; keep the two workflow results distinct.
- CI artifact `16615579250`, 2,623,620 bytes, ZIP SHA-256 `4d477fa8a0e05e3b80830ecdddaef24a09e214023842d3fd9b7cec078ae98e28`.
- PR #2 remains OPEN / DRAFT / NOT MERGED; main remains `dea523b07dc69c222358606f8c5887d98094d956`; no production patch or deployment.
- Detailed evidence: [CI #1132 / Diagnostic #165 reconciliation](RECONCILIATION_2026-12-12_CI1132_DIAGNOSTIC165.md).
- **Project Control registry follow-up:** the canonical JSON/JSONL records and generated snapshot still need this checkpoint appended and regenerated. Until that synchronization and its docs-only validation finish, do not treat the older `PROJECT_SNAPSHOT.md` as the latest run ledger. Existing active task order remains TASK-002 then TASK-003; this Ritual evidence does not close TASK-002.
- Next: synchronize the canonical Project Control records and generated views, then validate that docs-only commit. Afterwards continue TASK-003's real-Core SELECT_SUM edge coverage without overclaiming official mandatory-list reachability.

---

> **Live status and active execution queue:** use [PROJECT_SNAPSHOT.md](../PROJECT_SNAPSHOT.md) and [PROJECT_INBOX.md](../PROJECT_INBOX.md). These are the current navigational/status views generated from the structured project-control records.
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

## Latest reconciled checkpoint — CI #1099 / SELECT_SUM Diagnostic #134 (11 December 2026)

- Project-control commit: `80509719eb01bdefdf87e475897aa9e116de58bd`.
- [CI #1099](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066892): SUCCESS. Project-control validator and source-scope detector passed. Full Node 24 application gate was correctly skipped for documentation/project-control-only changes; latest full application gate remains CI #1098 (24/24) on its own exact tested HEAD.
- [SELECT_SUM Diagnostic #134](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48817066893): SUCCESS. Artifact classification `PARTIAL_BOUNDED_PASS_WITH_SYNTHETIC_MANDATORY_CONTRACT`.
- Natural Puppet Magic exact-sum 4+2 case accepted; candidate-permuted incomplete response caused a real Core RETRY, followed by acceptance of the legal 3+3 response.
- Two authentic Tokusano Shinkyojin mixed-zone cases completed and were accepted by Adapter/CPU/Lockstep.
- A separate in-memory synthetic mandatory-list API fixture passed its contract. It is not official-card behavior evidence and does not prove live official caller reachability.
- SELECT_SUM remains PARTIAL / NOT_PROVEN. No production Core/Lua/CDB/WASM change was made.
- Canonical run ledger now contains 58 records (56 previous + CI #1099 and Diagnostic #134). FND-002 and TASK-003 evidence links were updated; TASK-002 remains the active task.
- Project-control generated views were refreshed from the canonical records. The full reconciliation is [here](RECONCILIATION_2026-12-11_CI1099_DIAGNOSTIC134.md).
- PR #2 remains OPEN / DRAFT / NOT MERGED. Main and production remain unchanged.

## Previous checkpoint — CI #1080 / SELECT_SUM Diagnostic #115 (superseded by the reconciled CI #1098 checkpoint below; 11 December 2026)

- Exact tested HEAD: `d53ee6809796e3dd20a0fe2982cbfff8696ba906` on `audit/engine-quality-roadmap-20261123`.
- [CI #1080](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764458029): **SUCCESS, 24/24 Node 24 quality steps**; source detection and Project Control validation also passed 5/5 each.
- [SELECT_SUM Diagnostic #115](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48764457930): **SUCCESS, 15/15 steps**. Bounded only; SELECT_SUM remains PARTIAL / NOT PROVEN.
- New reconciliation: [CI #1080 Taunt chain and DeckEditor scroll](./RECONCILIATION_2026-12-11_CI1080_TAUNT_CHAIN_AND_DECKEDITOR_SCROLL.md).
- TASK-001 is DONE for the tested real-Core source-departure-during-chain case and the separately existing target-departure-before-BattleCmd / during-replay cases. FND-001 remains PARTIAL because source departure later during replay, combined source+attacker departure and a natural Core-generated restricted-target RETRY remain open.
- TASK-002 is now IN_PROGRESS: a bounded search for a natural Core-generated restricted-target RETRY. An adapter-injected negative-control response must remain distinct from a natural Core rejection.
- DeckEditor browser scrolling now uses a native Playwright wheel gesture; CI #1080 passed 25/25 scenarios and measured 48 to 96 rendered cards (`scrollTop=180`). The DeckEditor application implementation was unchanged.
- CI #1080 also passed 869/869 unit tests; 176 integration tests with one diagnostic skip; 100/100 seeded Core fuzz duels; the depth-1 CPU benchmark; production build; 25/25 app-route scenarios; 17/17 DeckEditor IO scenarios; 9/9 Phaser image-loader scenarios; and 39/39 local relay/WebRTC/PrivateRoom/Lockstep checks.
- Boundaries remain: no public Internet STUN/TURN/NAT or production relay proof; no physical Android/WebView or APK acceptance; no blanket offline, image licensing, or exhaustive rule-parity claim. The CPU benchmark is depth-1 heuristic only.
- CI #1076 was validation-only with the full Node job skipped. #1077 and #1078 failed due incorrect test-fixture sequence assumptions; #1079 failed due synthetic browser-scroll input. Those runs remain recorded as failures; CI #1080 is the subsequent complete passing gate.
- PR #2 remains OPEN / DRAFT / NOT MERGED; `main` is unchanged. No production code or deployment changed in this checkpoint.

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

# YGO Duel Origins — Master Audit Handoff (Historical Snapshot; use Project Hub for current status)

Last verified: 11 December 2026 after CI #1060 and SELECT_SUM Diagnostic #95.
Repository: hgghjjjjhv555/Yu-Gi-Oh-game-
Active branch: audit/engine-quality-roadmap-20261123
Latest tested HEAD: 7c8dc9caa8a76fb4fed289871be7d3c4b93e7e20.
CI #1060: [Run 48666938091](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938091), Job 149582467279, SUCCESS, 24/24.
Diagnostic #95: [Run 48666938008](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48666938008), Job 149582466515, SUCCESS, 15/15 workflow steps; diagnostic test 1/1.
Unit 869/869; integration 174 PASS + 1 diagnostic SKIP; triple MUST_ATTACK test two Taunt + Staunch PASS with three allowed targets and decoy excluded; Fuzz 100/100 (71,639 prompts/responses, zero rejects/unanswered, 71,739 snapshots, 7,247 UID checks, 2,948,806 projected checks, zero recorded mismatch); CPU 100/100 (Hard 79–21 vs Normal 21–79; 50 pairs; depth-1 heuristic); build/browser/local networking PASS.
Artifacts: CI 16466565473 / 1,897,628 bytes / SHA-256 3c640bfcb4ad07d9b18c8c630fd282213bd4fc51c2d068a2468d974a4de5e263. Diagnostic 16465990703 / 2,109 bytes / SHA-256 fdeb81adfb687badc6e0675c55a84fa2351dc6d94811addd0f6a69e0c234ce75.
SELECT_SUM remains PARTIAL / NOT_PROVEN; synthetic mandatory-list contract bounded only.
MUST_ATTACK triple-group coverage is BOUNDED PASS; source/target departure through replay/chain and natural Core RETRY remain open.
Attempts #1058/#1059 were test-fixture issues (wrong CardDef ID then untargetable Obelisk), corrected in #1060. No production/Core/Lua/CDB/WASM change.
Main dea523b07dc69c222358606f8c5887d98094d956 unchanged. PR #2 Open / Draft / Not merged. No deployment.

## Next (historical handoff list; use the active TASK registry)
1. Revalidate the documentation HEAD after this reconciliation.
2. Add separate test-only pinned-Core MUST_ATTACK scenarios: effect source leaves before/during chain resolution while target remains; then target leaves while source remains. Record Core message sequence and before/after physical field IDs, BattleCmd and attack-target outcome.
3. Investigate natural Core-generated restricted-target RETRY only through a real/legal effect scenario; otherwise document NOT REPRODUCED.
4. Complete ANNOUNCE_CARD opcode parity/Terra Firma origin, 15 message reviews, data provenance, relay trust/public NAT/TURN, Android/WebView, offline/local assets and release gates.
5. No production patch without a reproduced regression and reviewed minimal diff. No main/merge/deployment without explicit approval.

## Historical handoff snapshot — CI #939 and earlier (preserved below)
## 1. Operating Rules

- Work only on audit/engine-quality-roadmap-20261123.
- Never merge PR #2 or modify main without explicit authorization.
- Audit first; repair only confirmed defects.
- Continue audit and test planning without asking for approval at every step. Show the complete diff before repository writes.
- Repair only confirmed defects; run the relevant real tests before committing production-code changes.
- Never weaken assertions or fabricate OCGCore, card data, or test success.
- Preserve existing audit evidence and historical records.
- Separate GitHub CI evidence from historical Manus-local evidence.
- Every result must identify commit, environment, test, and evidence.
- Status values: PASS / FAIL / BLOCKED / NOT_RUN / STATIC_ONLY.
- Manus quota was exhausted; do not claim access to its local workspace.

## 2. Current Repository State

Verified on 2026-12-06 from GitHub:
- Repository branch: `audit/engine-quality-roadmap-20261123`.
- Latest source/test code commit: `c82290508121f73dc32ad8e74db6e5de2bc1e440`; it enforces the pinned wrapper's BigInt-only Race response contract and adds regression coverage. The earlier CPU Retry fixes remain present in the branch history.
- Documentation-only commit `bca2e7139348105bab7cf6cb7bdc7a231eb0cba5` updated the handoff after #835 began. Its message did not include `[skip ci]`, so it triggered PR run #836; source and test files were unchanged by that docs commit.
- `main` HEAD: `dea523b07dc69c222358606f8c5887d98094d956`. GitHub compare reports the audit branch as diverged, 952 commits ahead and 2 behind at this verification point. This count is ancestry metadata, not a count of completed audit findings.
- PR #2 remains Draft / Open / Not merged. No commit from this review was merged into `main`; no Production deployment was performed.
- Source fixes are committed on the audit branch, not waiting as standalone uncommitted diffs: attacker context `57a06250dd7a`, accepted Power Bond target `9514ae3fd8b0`, accepted CPU effect context `4599b595dbc3`, face-up target scoring `8793e4eae99e`, and accepted canceled-attack bookkeeping `c187d95f9bf4`.
- Direct content comparison confirms these CPU Retry changes are not in `main`: `src/ocgcore/duel.ts` is blob `0c6bfb73332f0410015e73f52bdcd3ea68f13f84` on `main` vs `c3b201bb3a7ac3aa63538b1ab7c489b5837654d3` on the audit branch; the `main` version lacks all four pending-context fields. `tests/integration/ocgcore.test.ts` is blob `241e2b03035d5242c5a89e61ababa28031baef5b` on `main` vs `831b8dcdbba5690bfba407d38529531681dcc8e4` on the audit branch; the five named retry regressions are absent from `main` and present on the audit branch.
- CI #819 (run ID `47150811993`) used source commit `c187d95`: Node 24 setup, locked dependency install, pinned OCGCore data preparation, Unit tests, project self-check, and OCGCore/Duel Integration all completed successfully. The integration suite reported 148/148 passing.
- CI #819 overall conclusion was **CANCELLED**, not SUCCESS: seeded OCGCore fuzz was cancelled; CPU benchmark, Production build, browser E2E, Worker Relay, manifest, and message-matrix steps were skipped.
- CI #767 is still the latest fully completed full quality-gate run, but it ran on `47f5599` before these CPU Retry source fixes. Do not use it as full-gate evidence for `c187d95`.
- `AUDIT/MASTER_AUDIT.md` is the detailed finding ledger through #963. The older `CURRENT_STATE.md` and `NEXT_STEPS.md` snapshots still contain November 28 state; use this handoff plus the master audit for current navigation.

## 3. Latest CI Evidence

Latest quality-gate attempts on the current source state:

- **Run #835 / ID `47644237808`**, source/test HEAD `c82290508121f73dc32ad8e74db6e5de2bc1e440`, ended **CANCELLED** at `2026-12-06T12:04:21Z`. PASS: Node 24, locked dependencies, pinned OCGCore preparation, Unit tests **865/865**, project self-check, and OCGCore/Duel Integration **151/151**. Fuzz started at `11:33:11Z` and was still running when canceled at `12:04:17Z`. CPU benchmark, build, browser, Worker Relay, manifest and message matrix were skipped.
- #835 was superseded by PR run #836 after docs-only commit `bca2e7139348105bab7cf6cb7bdc7a231eb0cba5` was created at `12:03:59Z`. The workflow uses concurrency group `quality-${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: true`; #836 started at `12:04:04Z` and #835 ended 13 seconds later. This is a same-ref concurrency cancellation, not a Fuzz assertion failure.
- **Run #836 / ID `47647164019`**, head `bca2e7139348105bab7cf6cb7bdc7a231eb0cba5` (docs-only descendant; source/test code remains `c822905`), also ended **CANCELLED**. PASS: Unit tests **865/865**, project self-check, OCGCore/Duel Integration **151/151**, and setup/data preparation. Fuzz started at `12:06:08Z` and produced no completion summary before cancellation at `12:49:36Z`. The configured job ceiling is 45 minutes; total job elapsed time was approximately 45m 37s. GitHub reports `cancelled`, not `timed_out`; record it as CANCELLED and do not infer a Fuzz assertion failure.
- CPU benchmark, Production build, browser E2E, Worker Relay, card coverage manifest and OCGCore message matrix were **SKIPPED** in #836. Artifact upload did complete: artifact ID `15988268422`, size **921 bytes**. The log says two files were uploaded, but their contents were not independently inspected; this only proves a small artifact upload, not that all coverage reports were generated.
- Links: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47644237808 and https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47647164019
- Overall status for current source: setup/unit/self-check/integration **PASS**; Fuzz **CANCELLED / INCOMPLETE**; downstream quality gates **NOT_RUN / SKIPPED**. No full-gate SUCCESS is established.

Latest source validation after the CPU Retry changes:
- Run #819 / ID `47150811993`, source HEAD `c187d95f9bf4502068afa9c9eb8917849baa128b`, completed on 2026-12-03 with overall conclusion **CANCELLED**.
- PASS: Node 24 setup, locked dependencies, pinned Project Ignis OCGCore data preparation, Unit tests, project self-check, and OCGCore/Duel Integration (148/148).
- CANCELLED: seeded OCGCore prompt/response fuzz.
- SKIPPED: CPU benchmark, Production build, Playwright/Chromium browser gates, Worker Relay/Trystero/WebRTC, card coverage manifest, and OCGCore message matrix.
- Treat only the completed steps above as PASS. This was not a full quality-gate pass and does not establish Fuzz/benchmark/build/browser/Worker status for the CPU-fix source HEAD.
- Link: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47150811993

Last full quality-gate run on the earlier source baseline remains #767 below; it predates the December 3 CPU changes.

Workflow: Engine and Data Quality Gates
Run: #767
Run ID: 46157646099
Attempt: 2
Commit: 47f55995790cafb8bff18c40c771a35180eca13b
Date: 2026-12-02
Conclusion: SUCCESS

Job:
Node 24 · OCGCore · CPU · build · manifest
Job ID: 143462497413
All reported job steps completed successfully.

Verified gates include:
- Node.js 24 setup and locked dependency installation.
- Pinned Project Ignis OCGCore preparation.
- Unit tests and project self-check.
- OCGCore and duel integration tests.
- Seeded OCGCore prompt/response fuzz.
- CPU benchmark.
- Production build.
- Phaser Deck-top browser regression.
- Phaser card-image loader browser regression.
- Worker Relay / Trystero / WebRTC / PrivateRoom / Lockstep integration.
- Card coverage manifest and OCGCore message matrix generation.
- Artifact upload.

Artifact:
- Name: card-coverage-manifest
- Artifact ID: 15601324728
- Reported size: 863240 bytes
- Download: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46157646099/artifacts/15601324728

CI #767 proves these gates passed on source-code commit 47f5599. PR workflow #768 completed SUCCESS on documentation-only child d261ad8. PR workflow #769 on documentation-only child 2c2f4ad completed CANCELLED after unit tests passed; self-check was cancelled and downstream integration/build/browser gates were skipped. These workflow results do not prove production deployment, public NAT/TURN traversal, physical Android operation, or all-card behavioral correctness.

## 4. Worker Relay Evidence

The CI integration report records:
- Local Wrangler workerd and a real local Durable Object.
- Trystero signaling and Chromium WebRTC.
- A real OCGCore WASM duel using the pinned engine and duel data.
- Both peers reached connected/completed ICE state.
- 539 ordered decision packets per peer.
- Duel state matched by player identity: LP, deck, hand, field, graveyard and banished.
- Peer departure closed the RTCPeerConnection.
- Fatal peer-error handling was exercised.

Limitations:
- Both peers used a local relay and an empty ICE-server list.
- Observed candidates were host candidates.
- No public STUN/TURN or Internet NAT traversal proof.
- No production Cloudflare namespace, credentials, or deployment was used.

## 5. Latest Card/Data Coverage

From the CI #767 card manifest:
- Catalog records: 3,208
- CDB rows: 3,343
- Lua scripts: 2,683
- Cards with passcode: 3,201
- Runtime catalog cards: 3,155
- Exact CDB passcode matches: 3,183
- Name-only unverified matches: 16
- CDB missing or unavailable: 9
- Direct Lua scripts present: 2,537
- Normal monsters requiring no effect script: 610
- Runtime tokens requiring no effect script: 36
- OCGCore fuzz-observed passcodes: 650
- Local image matches: 3
- Runtime art references: 0
- External image resolver configured: 3,201

Important limitations:
- A fuzz-observed card is not thereby behaviorally validated.
- A configured external image resolver does not prove remote availability.
- Source image references do not prove local artwork is bundled.
- Image matches still require content and licensing review.
- Catalog presence does not prove format legality or full mechanic support.
- Current OCGCore mode reported by the manifest is MODE_GOAT.

## 6. OCGCore Message Matrix

Latest CI #767:
- 94 message types.
- 15 require handler review.

review_required is a review queue, not a confirmed bug count.
Trace each message through:
OCGCore output -> parser -> state projection -> UI consumer -> replay.
Do not mark a message complete without source and test evidence.

## 7. Phase 100 Status

CI #767 passed on source baseline 47f55995790cafb8bff18c40c771a35180eca13b and its Worker Relay integration gate passed. PR workflow #768 completed SUCCESS on documentation-only child d261ad866b4479fb85a66d00d042f16d7816f26c. PR workflow #769 on documentation-only child 2c2f4adbca419f5181297fcfc1a040378e501e9b completed CANCELLED: unit tests passed, project self-check was cancelled, and subsequent integration/build/browser gates were skipped.

Do not declare Phase 100 globally closed until the phase-specific assertions and evidence are reviewed, including:
- Timeout assertions in the current test source.
- Fresh-room isolation/recreation assertions.
- ICE/connection telemetry and peer-close evidence.
- Any remaining phase-specific acceptance criteria.

Historical Phase 99 success is separate evidence and must not be conflated with Phase 100.

## 8. Historical Manus-Local Results (Not Current CI)

Previously reported local results on commit 47f5599 in a separate Manus worktree:
- npm test: 863/863
- npm run check: 60 matchups
- npm run test:ocgcore: 36/36
- npm run test:integration: 141/141
- npm run test:browser: passed
- npm run test:browser:images: passed
- npm run test:worker-relay: passed

The historical local production build failed on two Timeout type errors in src/app/screens/deck.ts. CI #767 later passed the production build on the same HEAD. Do not assume the historical failure still reproduces and do not change deck.ts without a newly confirmed failure.

These are historical Manus-local results, not GitHub CI results. Manus quota was exhausted; no current access to that local workspace is claimed.

## 9. Existing Audit Documents

- AUDIT/PROJECT_INVENTORY.md
- docs/PHASE_LEDGER_0_100_2026-11-28.md
- AUDIT/OCG_MESSAGE_MATRIX_REVIEW_2026-11-27.md
- AUDIT/CARD_ASSET_ARABIC_GAPS_2026-11-27.md
- AUDIT/CARD_IMAGE_LIFECYCLE_AND_DATA_RECONCILIATION_2026-11-27.md
- AUDIT/CHAIN_EQUIP_TARGET_LIFECYCLE_2026-11-27.md
- AUDIT/CI_ARTIFACT_REVIEW_2026-11-27.md
- AUDIT/WEBRTC_NOSTR_DISCORD_CLOUDFLARE_READINESS_2026-11-27.md

The inventory and phase ledger contain historical snapshots. This handoff is the current navigation and status index; it does not replace or erase detailed evidence.

## 10. Outstanding Work — Ordered

1. **CPU Retry / full quality gates:** targeted real-Core Retry cases remain PASS, but full quality-gate validation on the current source is incomplete. #835 was superseded by a newer same-ref run; #836 remained in Fuzz until cancellation at the configured 45-minute job boundary. Diagnose the long-running Fuzz seed first, without reducing the 100-duel sample or weakening assertions. Use `[skip ci]` on future docs-only commits to avoid canceling a running quality job.
2. **#960 / #961 — ANNOUNCE_RACE: PASS for the targeted contract.** Commit `c822905` enforces BigInt-only `OcgRace` response values; unit, Lockstep wire-path and real pinned Tribe-Infecting Virus OCGCore integration tests passed in #835 and #836. See Section 19. This does not prove public NAT/TURN or production signaling.
3. **#955 / #963 — SELECT_SUM: OPEN / STATIC_ONLY.** Core's recursive check and pointer sorting are confirmed, but no current official pinned `SelectWithSum*` caller surfaced so far uses a packed `Card.GetRitualLevel` value in the actual sum prompt. A live shipped-card impact remains **NOT_PROVEN**. Do not patch only `.filter(Boolean)` or replace it with an unordered zero-preserving DP; finish the included script-path review and find a genuine Core prompt before changing production code.
4. **#949 / #951–#954 / #962 — ANNOUNCE_CARD:** implement one exact-Core opcode candidate filter for human and CPU paths, using the canonical `cardData(row)` adapter. Four pinned scripts/cards establish relevance; do not rely on the pinned 0.1.6 helper's incorrect ISATTRIBUTE behavior.
5. **#958 — Nostr/Trystero signaling:** prepare a bounded signature/id verification repair and negative regression tests for invalid signatures, mismatched IDs/pubkeys, and unauthenticated discovery. Do not claim a live exploit was run.
6. **#957 — YDK/YDKE import boundary:** enforce a consistent input-size limit before reading/parsing large content; reject rather than silently truncate; test file and pasted-text paths.
7. **#959 — leaderboard trust boundary:** keep the mutual self-report limitation explicit; any server-authoritative result design is a separate architectural change, not a small validation patch.
8. **Phase 100 / external integrations:** revalidate ICE/fresh-room/Worker Relay evidence on a real runner; public NAT/TURN, Discord OAuth, Nostr relay and remote D1 remain separate authorized test-environment gates.
9. **OCGCore / cards / data / assets / Android:** continue the pinned message-matrix, Core/Projection/Replay, card-script/CDB, Arabic text, image lifecycle, licensing, offline and physical-device performance work; complete release review last.

## 11. Change Log

2026-12-06:
- Reconciled the handoff with branch HEAD 197c781, source HEAD c187d95, and PR #2 state.
- Recorded the CPU Retry source commits, real-Core regression cases, main-vs-branch content comparison, and the partial/cancelled CI #819 result.
- Reconciled the handoff through #963, including #960–#963; kept historical STATIC_ONLY records intact.
- Updated this handoff on the audit branch only; no source code or main-branch changes.

2026-12-02:
- Verified CI #767 attempt 2 success on 47f5599.
- Verified Worker Relay report: 539 ordered packets per peer.
- Verified 94 OCG message types / 15 requiring handler review.
- Verified card manifest generation and artifact upload.
- Added this handoff file on the audit branch only.


## 12. CPU Retry / Fallback Context Audit (2026-12-03)

Audit status: STATIC_ONLY.
Audited ref: audit/engine-quality-roadmap-20261123.
Audited source baseline: 47f55995790cafb8bff18c40c771a35180eca13b.
Current branch HEAD at audit time: d261ad866b4479fb85a66d00d042f16d7816f26c (documentation-only child).
Environment: GitHub source inspection through connected repository tools. No local Node runtime, OCGCore WASM, or real duel execution was available in this audit session. No source or test files were changed, and no test result is claimed.

### Retry control flow observed in source

- src/ocgcore/session.ts preserves the last player prompt when OCGCore emits RETRY; the next advance returns that same prompt with retry=true.
- src/ocgcore/duel.ts run() increments the consecutive rejection counter, reports onRejected, and throws when the counter exceeds three. A non-retry advance resets the counter.
- On retry, run() clears slot, choosingAttack, and attackTarget, then chooses fallback for a CPU prompt. The fallback path calls cpuChoice() directly rather than re-running the specialized branches in answer().
- The current Session unit test verifies prompt preservation across RETRY. The integration retry test injects an invalid SELECT_IDLECMD answer for the human seat; it does not exercise CPU fallback or the four-rejection boundary.

### CPU context risks identified — all STATIC_ONLY, not runtime-confirmed

1. Attack selection context:
   - The specialized SELECT_BATTLECMD branch writes cpuAttacker before Core accepts the response.
   - On RETRY, choosingAttack and attackTarget are cleared, but cpuAttacker is retained.
   - Generic fallback can select a different attack because choices.ts gives each attack the same score.
   - The later SELECT_CARD hint 549 handler reads cpuAttacker without requiring choosingAttack to be true.
   - Exact matching Core source confirms the sequence: playerop.cpp rejects an invalid SelectBattleCmd response with MSG_RETRY; processor.cpp later resolves the accepted BattleCmd index into core.attacker, then emits hint 549 before the target SelectCard prompt.
   - Because fallback() does not update cpuAttacker, the core-selected attacker can differ from the stale JS Card reference used by the hint-549 scorer. sync() reuses the current Card object at the same zone, so this can be a valid object with the wrong semantic identity, not merely a deleted reference.
   - Candidate regression: two CPU attackers (Battle Ox and Blue-Eyes White Dragon) against Dark Magician and Saggi the Dark Clown; inject one invalid SELECT_BATTLECMD response and compare the accepted attacker with the attacker used to score the later target. Capture actual message.attacks order; do not assume slot/list order.

2. Panther Warrior attack-cost Retry:
   - Exact card script pinned by scripts/prepare-ocgcore.mjs is ProjectIgnis/CardScripts revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6, file official/c42035044.lua.
   - On the first unpaid attack-cost prompt, the script passes Duel.IsAttackCostPaid()==0 as BOTH finishable and cancelable arguments to SelectUnselect.
   - The exact ocgcore-wasm@0.1.6 parser maps these to can_finish and can_cancel. The response serializer maps index:null to -1.
   - The matching Core's SelectUnselectCard processor accepts -1 when cancelable OR finishable is true; the Lua bridge returns nil to the card script for that result.
   - Therefore a fallback null response is legal. Because can_finish is true, choices.ts labels it Confirm and scores it +3, versus +1 for choosing a tribute. Hard deterministically chooses Confirm; normal/easy may also choose it due independent noise.
   - Panther Warrior's script handles nil by calling Duel.AttackCostPaid(2). The matching Core's battle processor sees attack_cost_paid != 1 while attack_cancelable is false and restarts the BattleCmd process. This cancels the current attack attempt rather than executing it. The attack counter is incremented later, after this check, so the canceled attempt is not counted as an attack.
   - Thus the static evidence proves a fallback decision that cancels the current attack attempt, but does NOT prove a permanent gameplay failure: Core returns to battle-command selection, after which the specialized CPU path can choose the attack again and pay the tribute. Treat this as a fallback-quality/re-prompt behavior to verify, not a confirmed rules bug.
   - Existing Panther Warrior integration coverage tests only the no-Retry path.
   - Candidate real-Core regression: inject one invalid response at Panther's first SELECT_UNSELECT_CARD prompt; verify the fallback null is accepted, Core returns to SELECT_BATTLECMD, CPU chooses again, pays exactly one tribute, and emits exactly one actual ATTACK event without looping.

3. Power Bond Fusion target context:
   - cpuFusionTarget() writes cpuFusionMaterialTarget while constructing the specialized response, before Core acceptance.
   - If the specialized response selects Cyber Twin Dragon and is rejected, the stored value becomes null.
   - Generic fallback for SELECT_CARD uses chooseCpuSelection(); normal/hard select the first valid index. If that index is Chimeratech Overdragon, fallback can summon Overdragon while the stored context still says the selected target was not Overdragon.
   - cpuOverdragonMaterialResponse() treats null differently from undefined and therefore will not apply its Overdragon-specific material policy in that mismatch.
   - Existing Zane tests cover normal Cyber Twin selection and an Overdragon-only Extra Deck material decision, but not both targets plus RETRY.
   - Candidate test: expose both targets in the real Core prompt, verify their actual order rather than assuming Extra Deck order, inject one invalid target response, verify fallback's accepted target, then inspect actual Overdragon material count and summon.

4. SELECT_CHAIN / effect context:
   - answer() stores cpuEffect for selected chain responses before the next Core advance confirms acceptance.
   - fallback() returns cpuChoice() directly and does not rebuild cpuEffect from its final response.
   - A rejected chain response followed by a different fallback chain choice can leave target-selection logic referring to the rejected effect. This remains a conditional STATIC_ONLY risk; no real chain Retry test was run.

5. Other speculative state:
   - cancelledCpuAttacks can be mutated before the corresponding cancel response is confirmed.
   - cpuEffect and cpuFusionMaterialTarget are cleared on CHAIN_END, not specifically rolled back on RETRY.
   - These fields need explicit accepted/pending semantics; indiscriminately clearing all state on RETRY would also erase previously accepted effect context.

### Test coverage reviewed

- tests/engine/choices.test.ts verifies SELECT_UNSELECT_CARD response indexes, but not mandatory-cost Cancel scoring under difficulty noise.
- tests/engine/cpuPolicy.test.ts verifies noise and legal-selection behavior, but not the attack-cost prompt.
- tests/engine/ocgcoreSession.test.ts verifies the Session prompt is preserved across RETRY.
- tests/integration/ocgcore.test.ts contains a rejected-answer test for human SELECT_IDLECMD, a normal Panther Warrior tribute test, normal Cyber Twin Power Bond coverage, and Overdragon-only material coverage.
- tests/integration/ocgcore.test.ts also special-cases one SELECT_UNSELECT_CARD attack-cost shape in the direct Core CPU smoke test; that is not a test of OcgDuel.run() fallback.
- tests/integration/cpu.test.ts does not add CPU Retry coverage.
- These files were inspected statically in this session; their tests were not executed here.

### Recommended repair architecture

Use a per-response pending CPU context and a previously accepted active context.

- Derive the pending context from the final response returned by network.exchange(), not from the original answer() response before a possible replacement.
- On the next session.advance(): discard pending context when retry=true; promote it when retry=false, before handling the next prompt's messages.
- Have both answer() and fallback() produce context deltas. Fallback must describe the actual response it returns.
- Preserve already accepted contexts, such as an accepted Power Bond chain link, while discarding only the rejected decision's pending delta.
- Do not update local CPU context for human or remote-player responses. Use prompt/player-to-side mapping, not the network local boolean alone.

### Ordered next tests

1. Deterministic unit test: SELECT_UNSELECT_CARD with one selectable card, no unselectable cards, min=max=1, can_finish=true, can_cancel=true; verify null/Confirm is scored +3 and is selected by Hard, and characterize deterministic Normal/Easy seeds.
2. Real-Core Panther Warrior Retry integration test for the cancel-and-reprompt sequence described above.
3. Real-Core two-attacker SELECT_BATTLECMD Retry test with hint 549 target verification.
4. Real-Core Power Bond Retry test with Overdragon and Cyber Twin both actually offered.
5. SELECT_CHAIN Retry test proving the fallback-selected effect and subsequent target handler use the same card.
6. run() retry-boundary tests: three consecutive rejections are retried, the fourth throws, and a successful advance resets the counter.

Do not mark any candidate above as a confirmed gameplay defect until a real-Core regression test demonstrates it. Do not begin broader generic chain audit before this CPU Retry group is closed.

## 13. Audit Change Log — 2026-12-03

- Verified d261ad866b4479fb85a66d00d042f16d7816f26c as a documentation-only child of CI source baseline 47f55995790cafb8bff18c40c771a35180eca13b.
- Verified PR workflow #768 on d261ad8 completed SUCCESS.
- Verified PR workflow #769 on 2c2f4ad completed CANCELLED. Unit tests passed; project self-check was cancelled; OCGCore integration, fuzz, benchmark, build, browser, and Worker Relay steps were skipped.
- No workflow run was returned for documentation correction commit 85c9b6f at the last query.
- Reviewed duel.ts, session.ts, choices.ts, cpuPolicy.ts, Panther Warrior and Zane integration tests, CPU policy/choices tests, and Session RETRY tests.
- Recorded CPU Retry/fallback context candidates as STATIC_ONLY.
- No production or test code changed; no OCGCore execution or test run was performed in this session.


## 14. Workflow Status Correction — 2026-12-03

A previous check queried only push-event runs and incorrectly stated that no workflow run existed for d261ad8. The pull_request-event checks established:
- Run #768 / ID 46889398876, head d261ad866b4479fb85a66d00d042f16d7816f26c: completed SUCCESS.
- Run #769 / ID 47080575765, head 2c2f4adbca419f5181297fcfc1a040378e501e9b: completed CANCELLED.
For run #769, the unit-test step completed SUCCESS, project self-check was CANCELLED, and OCGCore integration, fuzz, CPU benchmark, production build, browser, and Worker Relay steps were SKIPPED. Do not treat this as a full quality-gate pass.
The run #768 and #769 commits are documentation-only descendants of source baseline 47f5599. No workflow run was returned for docs-only correction commit 85c9b6f at the last query.


## 15. Audit Change Log — CI Follow-up

- Corrected the earlier event-filtered CI observation: d261ad8 had PR workflow #768, which completed SUCCESS.
- Retrieved job details for workflow #769: unit tests succeeded, self-check was cancelled, and all later execution gates were skipped.
- Kept all CPU Retry findings at STATIC_ONLY; workflow #769 did not execute OCGCore integration tests.


## 16. Exact OCGCore 0.1.6 Retry Source Verification — 2026-12-03

The project's package.json pins ocgcore-wasm 0.1.6. The matching upstream package release commit is 21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1 (package.json version 0.1.6). Its cpp/ygo submodule points to edo9300/ygopro-core commit baa3881d0bae48e9994f915f5c931be53c1ba8ef. The project's scripts/prepare-ocgcore.mjs separately pins ProjectIgnis/CardScripts revision 9a5738639924bbbf3b86c4599f3f7e70ea8711a6.

### Retry message shape

- In the matching Core's playerop.cpp, invalid SelectBattleCmd responses append MSG_RETRY and return FALSE.
- Invalid SelectUnselectCard responses (disallowed null, malformed response flag, or out-of-range card index) append MSG_RETRY and return FALSE.
- These invalid-response branches return immediately; they do not append a board-change or accepted-choice message in the same branch.
- The matching WASM messages.ts maps MSG_RETRY to OcgMessageType.RETRY and decodes SelectUnselectCard flags as can_finish and can_cancel. responses.ts serializes index:null as -1.
- For these specific invalid SELECT_BATTLECMD and SELECT_UNSELECT_CARD paths, run()'s update(next.messages) before its retry branch has no projected state-changing message to process: session.advance() removes RETRY from returned messages, leaving an empty message list. Do not classify this ordering as a bug based on these paths.

### Panther Warrior's exact cancellation semantics

- Pinned script official/c42035044.lua passes Duel.IsAttackCostPaid()==0 for both finishable and cancelable on the first unpaid attack-cost selection.
- Matching Core libgroup.cpp reads those flags, queues SelectUnselectCard, then returns nil to Lua when return_cards.canceled is true.
- The script calls Duel.AttackCostPaid(2) on nil.
- Matching Core libduel.cpp writes that value to core.attack_cost_paid.
- Matching Core processor.cpp cancels/restarts the current battle-command attempt when attack_cost_paid != 1 and attack_cancelable is false. It increments the actual attack-state count and attack announce count later, after that check.
- This confirms fallback can validly cancel the current attempt, but the processor re-prompts for battle commands; it does not establish a permanent lost attack. The required regression test is cancel -> re-prompt -> specialized retry pays tribute -> one actual attack.

Exact upstream source references:
- ocgcore-wasm 0.1.6 release: https://github.com/n1xx1/ocgcore-wasm/commit/21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1
- pinned ygopro-core: https://github.com/edo9300/ygopro-core/tree/baa3881d0bae48e9994f915f5c931be53c1ba8ef
- Panther Warrior pinned script: https://github.com/ProjectIgnis/CardScripts/blob/9a5738639924bbbf3b86c4599f3f7e70ea8711a6/official/c42035044.lua

Status: exact-source STATIC_ONLY verification; no OCGCore binary was run in this session.


## 17. SELECT_BATTLECMD / Hint 549 Context Correlation — 2026-12-03

The pinned Core source at edo9300/ygopro-core commit baa3881d0bae48e9994f915f5c931be53c1ba8ef confirms:
- playerop.cpp SelectBattleCmd validates the submitted command index and emits only MSG_RETRY for an invalid index.
- processor.cpp battle-command step 1 consumes the accepted index and sets core.attacker from core.attackable_cards[sel].
- The battle processor later emits HINT_SELECTMSG with hint 549 and queues SelectCard for the actual Core attacker’s target selection.
- The project answer() path uses its separate cpuAttacker field when handling hint 549. The retry fallback path does not refresh that field from the final fallback SELECT_BATTLECMD response.
This establishes the static mismatch path. It does not prove a live wrong target until a real-Core test demonstrates it.

Recommended real-Core fixture:
- CPU side has Battle Ox (1700 ATK) and Blue-Eyes White Dragon (3000 ATK), with no attack-cost effects.
- Opponent side has Dark Magician (2500 ATK) and Saggi the Dark Clown (600 ATK).
- Capture the actual SELECT_BATTLECMD attacks order and make the specialized response choose Blue-Eyes, then inject one invalid response.
- Capture fallback's accepted attack index and identify its actual attacker from the Core message order.
- Capture the following hint-549 prompt, the response, and the actual ATTACK event.
- If fallback selected Battle Ox but hint scoring still treats the attacker as Blue-Eyes, the stale attacker may rank Dark Magician above Saggi; the actual Battle Ox should prefer Saggi.
- Assert that the chosen target is legal and the selected target maximizes the actual attacker's battleScore; include the expected target under the recorded real prompt order.
Status: STATIC_ONLY; the real Core duel test remains NOT_RUN.

## 18. CPU Retry Fixes Applied and Audit Queue Reconciled — 2026-12-06

This section supersedes the **current-status interpretation** of Sections 10 and 12. Section 12 remains as the historical record of what was only STATIC_ONLY on 2026-12-03; the findings below record the subsequent committed fixes and their test evidence rather than erasing that history.

### Source fixes actually present on the audit branch

- `57a06250dd7a5c76f1a19726a5ff004e4cab6ee9` — `fix(cpu): commit battle attacker context only after core acceptance`. The attacker is staged from the final response returned by `network.exchange()` and becomes active only after Core accepts it. A rejected provisional attacker is discarded. This addresses stale attacker context at the subsequent Hint 549 target prompt.
- `9514ae3fd8b0ad0b13b9fc9bf921a8778a0f1c46` — `fix(cpu): preserve accepted Power Bond Fusion target across retry`. The accepted Fusion target is staged from the final exchanged SELECT_CARD response; retry discards the rejected target rather than replacing accepted context.
- `4599b595dbc3d424642372d126eaf53856652399` — `fix(ocgcore): commit CPU effect context only after Core accepts`. SELECT_CHAIN / activation effect context is derived from the final response and committed after Core acceptance; a rejected effect does not become the active effect for later target selection.
- `8793e4eae99e06c8a29d3cbb0fdbb77766bd9f6d` — `fix(cpu): score face-up target prompts for active effects`. HINTMSG_FACEUP (514) is treated as an aimed target prompt only when the active effect text indicates a target; this covers the live Rush Recklessly face-up target case without classifying every face-up selection as a target.
- `c187d95f9bf4502068afa9c9eb8917849baa128b` — `fix(cpu): commit canceled attack only after Core accepts response`. A canceled attacker UID is held in `pendingCancelledCpuAttack`; it enters `cancelledCpuAttacks` only after the final cancel response is accepted, and is cleared on RETRY or when the network exchange substitutes a different response.

The current `src/ocgcore/duel.ts` contains the pending context fields and acceptance boundary. At `next.retry`, it drops the pending attacker, Fusion target, effect and cancel state; after a successful Core advance it promotes pending values. After `network.exchange()`, it derives attacker/effect/Fusion context from the response that will actually be sent to Core. This is not merely a suggested diff: these changes are committed in the active audit branch's source tree.

### Real-Core regression coverage present

The current `tests/integration/ocgcore.test.ts` includes:

- `CPU Retry scores the target using the attacker accepted by OCGCore`: the specialized response selects Blue-Eyes, an invalid response is injected, fallback selects Battle Ox, and the target decision is checked against the accepted Battle Ox; the observed attack is Battle Ox → Saggi.
- `CPU Retry cancels and re-prompts Panther Warrior before paying its tribute once`: the live Core prompt exposes both finish/cancel flags; the injected invalid tribute response causes fallback cancellation; Core re-prompts Panther; the CPU then pays one Goblin Attack Force tribute and performs exactly one attack.
- `Power Bond Retry carries the Fusion target accepted by OCGCore into Overdragon material choices`: the specialized Cyber Twin selection is rejected, fallback's accepted Overdragon selection is recorded, and its accepted context drives the third-material decision and a single Overdragon summon.
- `CPU Chain Retry scores the accepted Quick-Play effect, not the rejected one`: the rejected Book of Moon link is replaced with the accepted Rush Recklessly link; the subsequent HINTMSG_FACEUP prompt (514) and offered targets are checked.
- `a rejected Overdragon target-cancel does not consume its remaining attack`: the invalid cancel is replaced by a legal target; Core offers another BattleCmd and the CPU performs the remaining attack.
- Retry-boundary tests cover three consecutive Core rejections, throwing on the fourth, and resetting the counter after an accepted response.

Related strategy regressions remain present for weaker legal defender selection, Power Bond/Cyber Twin vs Overdragon scoring, Overdragon material conservation, Volcanic Shell's LP floor, Time Wizard risk, Doom Lord, Lava Golem, and chain-response relevance. These validate the exact covered fixtures; they do not prove every card/script or a generally superior AI.

### Execution evidence and honest limits

- GitHub Actions #819 / run ID `47150811993`, exact source HEAD `c187d95f9bf4502068afa9c9eb8917849baa128b`.
- **PASS:** Node 24 setup, locked dependency installation, pinned OCGCore data preparation, Unit tests, project self-check, and OCGCore/Duel Integration. The recorded integration result is **148/148 passed**; the named retry regressions above were included.
- **CANCELLED:** seeded OCGCore prompt/response Fuzz.
- **SKIPPED:** CPU benchmark, Production build, browser E2E, Worker Relay/Trystero/WebRTC, card manifest and OCGCore message-matrix gates.
- Overall workflow conclusion: **CANCELLED**. Do not label #819 as a complete quality-gate pass. CI #767 is a full pass only for its older `47f5599` source baseline and does not validate the later CPU fixes.
- The targeted retry findings are therefore **PASS for the named real-Core scenarios / PARTIAL PASS for the complete CPU Retry audit**. Broader randomized Fuzz and full gate on `c187d95` remain **NOT_RUN/CANCELLED**.
- The explicit Confirm-vs-tribute scoring for the Panther attack-cost prompt is covered end-to-end by the real-Core Panther test; a separate isolated unit test pinning the score ordering remains useful but is not a prerequisite to claiming that the live fallback/re-prompt path passed.
- No production source changes were made during this documentation reconciliation. PR #2 remains Draft/Open and unmerged; `main` remains untouched.

### Remaining audit work, ordered from the current master ledger

1. Complete the current CPU source validation with a full CI run on `c187d95`; then review Fuzz traces and add only missing RETRY cases. Keep CPU correctness separate from strategic-strength benchmarking.
2. Fix #960/#961's BigInt ANNOUNCE_RACE Lockstep failure for real pinned cards, with local/remote real-Core regression tests.
3. Resolve #955/#963 SELECT_SUM zero-bound and internal-order parity together; do not use a zero-preserving unordered DP without matching Core semantics.
4. Resolve #949/#951–#954/#962 ANNOUNCE_CARD candidate filtering for human and CPU using `cardData(row)` and exact pinned-Core opcode semantics; #962 proves four pinned script/catalog entries use these filters.
5. Fix #958's Nostr signature/event-id verification and authenticated Trystero peer announcement gating; preserve existing caps as defense in depth.
6. Fix #957's YDK/YDKE oversized input handling before file read/text parse and remove silent truncation.
7. Preserve #959 as a documented mutual self-report trust limitation unless the product adopts a server-authoritative duel/result architecture.
8. Revalidate Phase 100 and public external integrations with authorized test-only environments; Android, offline cold-start, performance and release gates remain separate.
9. Continue the remaining OCGCore/card/data/replay/Arabic/image/licensing and release audits with test evidence attached.

## 19. ANNOUNCE_RACE BigInt Contract Fixed and Verified — 2026-12-06

### Committed repair

- Commit: `c82290508121f73dc32ad8e74db6e5de2bc1e440` — `fix(multiplayer): require BigInt values for OCGCore race responses`.
- `src/multiplayer/bitSelection.ts` now has an explicit `allowNumber` policy. `src/multiplayer/lockstep.ts` invokes the shared validator for `ANNOUNCE_RACE` with BigInt enabled and Number disabled. `ANNOUNCE_ATTRIB` retains its numeric contract.
- The race mask and race flags remain BigInt throughout validation; the selected values must be distinct single-bit flags, available in the prompt mask, and no greater than the pinned wrapper's highest `OcgRace` value, `0x80000000n`.
- This is a strict wrapper-contract correction, not a blanket conversion of all bit-selection responses to BigInt.

### Regression evidence present in the branch

- `tests/engine/bitSelection.test.ts`: accepts supported BigInt flags, rejects Number for the strict Race contract, and retains duplicate, compound-bit, unavailable-mask and enum-bound checks.
- `tests/integration/multiplayer.test.ts`: validates BigInt Race values through the Lockstep sender and receiver after wire encode/decode; the remote receiver accepts the same BigInt response.
- The real-Core regression runs the pinned `Tribe-Infecting Virus` script from the data prepared by `scripts/prepare-ocgcore.mjs`. It asserts that OCGCore emits an `ANNOUNCE_RACE` prompt with a BigInt availability mask, the CPU produces BigInt race flags, Lockstep sends the decision, Core advances beyond the prompt, and the Race prompt is not rejected.
- Pinned CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. The test obtains the card and script from the actual prepared OCGCore data bundle; it does not fake the prompt or Core response.

### Execution status

- Run #835 / ID `47644237808`, source HEAD `c82290508121f73dc32ad8e74db6e5de2bc1e440`.
- **PASS:** Node 24 setup, locked dependency install, pinned OCGCore data preparation, unit tests, project self-check, and OCGCore/Duel Integration. The named Race tests are included in these suites.
- **CANCELLED:** seeded OCGCore prompt/response Fuzz in both #835 and #836; neither produced a final fuzz summary or assertion failure.
- **SKIPPED / NOT_RUN:** CPU benchmark, Production build, browser E2E, Worker Relay, card/data coverage manifest and OCGCore message matrix. #836's artifact upload succeeded (921 bytes), but its contents were not independently checked.
- Therefore #960/#961 are **PASS for the targeted Race repair and tests**; the full quality-gate result on this source commit is **CANCELLED / PARTIAL PASS**, not PASS.
- The generic Lockstep test proves local send and remote receive after serialization, while the real-Core regression exercises the actual prompt and CPU response through the local Lockstep send path. This does not establish public Internet NAT/TURN traversal or production signaling behavior.

### Reconciled next queue

1. Diagnose the long-running Fuzz seed and add progress visibility before retrying the unchanged 100-duel gate; record cancelled attempts separately from assertion failures.
2. **#955 / #963 — SELECT_SUM:** continue Core-parity investigation for zero bounds, recursive max-positive validation and candidate ordering. Do not substitute a generic unordered sum validator.
3. **#949 / #951–#954 / #962 — ANNOUNCE_CARD:** finish exact opcode candidate filtering for human and CPU paths using `cardData(row)` and pinned Core semantics.
4. **#958 — Nostr/Trystero signaling:** repair signature/event-id verification and authenticated peer announcement gating with negative tests; do not claim a live exploit was run.
5. **#957 — YDK/YDKE import:** enforce a consistent pre-read/pre-parse size limit and reject oversized input rather than truncating silently.
6. **#959 — leaderboard trust boundary:** retain the mutual self-report limitation unless a server-authoritative result design is adopted.
7. Revalidate Phase 100 and external integrations in authorized test environments; public NAT/TURN, Discord OAuth, remote Nostr relay and remote D1 remain separate gates.
8. Continue OCGCore message handling, card/script/CDB, replay, Arabic, image lifecycle, licensing, offline, Android and release audits with explicit evidence.

This section supersedes the #960/#961 and current queue entries in Sections 10 and 18. Those sections remain as historical context for the state at the time they were written; their old Race-open status is no longer current.

## 20. CI #835/#836 Cancellation and Fuzz Runtime Investigation — 2026-12-06

### Run #835 — same-ref concurrency cancellation

- Run #835 / ID `47644237808`, source/test HEAD `c82290508121f73dc32ad8e74db6e5de2bc1e440`.
- PASS: Unit tests `865/865`; project self-check; OCGCore/Duel Integration `151/151`; Node 24, locked dependencies and pinned OCGCore preparation.
- Fuzz command: `npm run fuzz:ocgcore -- 100 20261123`. It started at `2026-12-06T11:33:11Z` and was canceled at `12:04:17Z`, before its completion summary was written.
- Docs-only commit `bca2e7139348105bab7cf6cb7bdc7a231eb0cba5` was created at `12:03:59Z`, triggering PR run #836 at `12:04:04Z`. Workflow concurrency uses `quality-${{ github.workflow }}-${{ github.ref }}` with `cancel-in-progress: true`. #835 ended at `12:04:21Z`. This timing/configuration establishes a same-ref superseding run; it is not evidence of a Fuzz assertion failure.

### Run #836 — Fuzz did not finish within the configured job window

- Run #836 / ID `47647164019`, head `bca2e7139348105bab7cf6cb7bdc7a231eb0cba5`. It is a docs-only descendant; tested source/test code remains `c822905`.
- PASS: Unit tests `865/865`; project self-check; OCGCore/Duel Integration `151/151`; Node 24, locked dependencies and pinned OCGCore preparation.
- Fuzz started at `12:06:08Z`; there was no completion summary before `12:49:36Z`, when GitHub logged `The operation was canceled`. The run conclusion is `cancelled`; the workflow has `timeout-minutes: 45`, and job elapsed time was approximately 45m 37s. Record **CANCELLED**; the API/log do not explicitly return a separate `timed_out` conclusion.
- CPU benchmark, Production build, browser E2E, Worker Relay, card coverage manifest and OCGCore message matrix were skipped.
- Artifact upload succeeded: `card-coverage-manifest`, artifact ID `15988268422`, size `921 bytes`. The upload log says two files were included. Their contents were not independently inspected; do not infer that the generated coverage reports are complete.

### Fuzz source/runtime comparison

- `tests/ocgFuzz.ts` has the same blob `1a13973da59e9efaf605dcaad979730ff926c6b0` at source commits `47f55995790cafb8bff18c40c771a35180eca13b` and `c82290508121f73dc32ad8e74db6e5de2bc1e440`. The Fuzz harness itself did not change between the last full-gate PASS baseline and the current Race fix.
- CI #767 launched the same command with `100 20261123` at `12:32:26Z` and had generated the Fuzz report by `12:35:34Z` (about 3m 08s after launch). #836 had no Fuzz summary after more than 43 minutes.
- The harness writes `reports/ocgcore-fuzz.json` only after all selected duels finish and has no per-duel progress output. It guards a random-human prompt loop at 4,000 prompts but has no separate overall per-duel turn/advance watchdog. Thus cancelled runs do not identify which duel/seed was slow or whether a game became pathologically long.
- The unchanged harness plus the changed production source is a regression candidate, not proof of an OCGCore defect or of a specific CPU Retry fix. No seed-level trace was produced. Do not reduce the 100-duel sample, change the seed, or weaken the mismatch/rejection assertions.

### Required next diagnostic

1. Add bounded progress telemetry to the Fuzz harness (duel index, seed, opponent, elapsed time and prompt/turn counters) without changing random decisions, the 100-duel count, seed or assertions.
2. Identify the first slow duel/seed from that output, then run a targeted diagnostic on that seed.
3. Compare the slow seed against the previous passing source baseline and isolate any accepted-response, retry or phase-loop regression before changing production code.
4. Only after Fuzz produces a completion report should benchmark, build, browser and Worker Relay runs be treated as current-HEAD evidence.

Status: targeted unit/integration PASS; Fuzz **CANCELLED / INCOMPLETE**; cause of long runtime **UNKNOWN**; source fix **NOT_APPLIED**; full quality gate **NOT_PASSED**.

## 21. SELECT_SUM Pinned Script and Getter Review — 2026-12-06

### Exact pinned Core behavior

- Core `Card.GetLevel` returns `card::get_level()`. For ordinary monster cards, Core clamps the resulting level to at least 1 unless `EFFECT_ALLOW_NEGATIVE` is active. It returns a scalar level, not the packed ritual-level pair.
- Core `Card.GetRitualLevel` returns `card::get_ritual_level()`. The pinned ProjectIgnis `proc_ritual.lua` can encode whole-level tribute as `(lv << 16) | clv`. This is a genuine two-option packed value, but in the reviewed source it is used by Ritual helper selection/condition flows, not the actual official `SelectWithSum*` prompts listed below.
- Core `select_sum_check1` and pointer-sorted response parsing remain confirmed at `ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`. This order constraint applies when a bounded exact-sum prompt contains multiple contribution options.

### Official SelectWithSum candidates re-fetched at the exact pinned revision

- Pinned CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- Surfaced official `SelectWithSum*` callers re-fetched from that exact revision used these callbacks: `Card.GetLevel` (`c40703393`, `c30435145`, `c50357013`, `c12148078`, `c31548814`, `c89181369`, `c86133013`, `c39041729`, `c65196094`, `c50548657`, `c56343672`, `c94689206`, `c82197831`, `c5556499`, `c20568404`, `c46033517`, `c55749927`); `Card.GetLink` (`c58036229`, `c73345237`); `Card.GetAttack` (`c31044787`, `c56863746`); and `Card.GetOriginalLevel` (`c16719140`).
- Additional official Ritual-level usage: `c45948430` calls `CheckWithSumEqual(Card.GetRitualLevel, 8, 2, 2, rc)` as a condition check, not a `SelectWithSum*` prompt; `c81306186` uses `GetRitualLevel` in a single-material filter; `c51124303` uses `GetRitualLevel` for filtering but uses `Card.GetLevel` for its actual `SelectWithSumEqual` prompt.

### Updated impact assessment

- The official caller set surfaced by repository search and re-fetched at the pinned revision did **not** establish a current official `SelectWithSum*` prompt whose callback returns the packed zero-low/positive-high option such as `0x00010000`.
- Therefore #955/#963 remain a genuine generic source-level semantic/parity risk for packed or zero-valued contributions, but a live gameplay defect in a currently shipped official-card prompt is **NOT_PROVEN**. Do not describe the synthetic packed-value counterexample as a demonstrated card bug.
- The code search result set and the re-fetched files are not a byte-for-byte exhaustive scan of all included `preErrata/`, custom helper and runtime-generated prompts. The actual generated trimmed `duel.json.gz` was not downloaded and exhaustively scanned in this pass. Those paths remain **NOT_RUN**.
- No source or test code changed during this static review.

Next: finish the included `preErrata/` and custom-callback scan, determine whether any shipped path can emit a packed `SELECT_SUM` option or a scalar zero contribution, and create a real-Core differential fixture only if an authentic prompt exists. Until then keep #955/#963 open as **STATIC_ONLY** and do not make a speculative production change.

## 21. Consolidated Attack Loop, Fuzz Integrity, Import Boundary and Relay Authentication — 2026-12-08

### Baseline and evidence boundary

- Audited branch baseline: `afc95f1906e4cdc4b8675aac3a6bfb06eb6e6c2e`; PR #2 remains Draft/Open and unmerged. `main` was not changed.
- CI run #837 / ID `47669758825`, job ID `146145893113`, ran against the baseline source. The progress log recorded seed `2026112300081`, duel 82/100, Chumley Huffington, turn 37, repeated `SELECT_BATTLECMD`, and approximately 2.8 million prompts without a state-changing update or Core rejection before cancellation. This is a confirmed no-progress run, not a completed full gate.
- Pinned source checks: ProjectIgnis CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` Berserk Gorilla registers `EFFECT_MUST_ATTACK`; pinned ygopro-core `baa3881d0bae48e9994f915f5c931be53c1ba8ef` disables both `to_m2` and `to_ep` for this effect, while the first target SELECT_CARD can still expose `can_cancel=true`. Therefore `can_cancel` alone cannot mean an attack may be skipped.
- No checked-out repository, installed project dependencies, prepared WASM bundle or local test runner was available in this environment. Code/test changes are recorded below, but execution status remains NOT_RUN until an actual CI result is obtained.

### Source and regression changes in this commit

1. **Mandatory attack state in `src/ocgcore/duel.ts`:** stage whether Core exposed a legal Battle Phase exit (`to_m2 || to_ep`) with the accepted CPU attacker; commit only after Core accepts the final exchanged response, and discard pending state on RETRY. When no phase exit exists, score all legal targets (even losing targets) instead of falling through to generic `cpuChoice()`; when a phase exit exists, previously canceled attacker UIDs remain excluded. Target cancellation is allowed only when the accepted BattleCmd had a phase exit. This distinguishes `CANNOT_M2` (End Phase still available) from the pinned `MUST_ATTACK` behavior.
2. **Real-Core regression:** add a test for Berserk Gorilla versus Blue-Eyes White Dragon using the prepared real OCGCore and bundled pinned script. It asserts no M2/EP exit, a cancelable initial target prompt, a non-null target response, actual attack event and no Core rejection. Test added, NOT_RUN here.
3. **Fuzz integrity:** validate N, seed/derived seed, FUZZ_ONLY, opponent filter and exact executed duel count. A random-human guard surrender or a run without an OCGCore terminal win/draw is no longer successful. Add a bounded 32-prompt trace and fail-fast at 32 identical BattleCmd fingerprints in one turn without state-changing Core output. The standard 100-duel sample and seed are unchanged. Tests NOT_RUN here.
4. **YDK/YDKE input boundary:** enforce a shared 200,000-byte UTF-8 limit before parsing; inspect file size before reading; reject oversized files whole and remove silent string truncation. Pasted content uses the same limit. Add a size-limit regression test. Tests NOT_RUN here.
5. **Nostr relay authenticity:** verify NIP-01 event id, pubkey and Schnorr signature before acknowledging acceptance or fan-out; clients continue their own verification. Relay fixtures now use valid signatures, and tests exercise modified content, id and pubkey and confirm no subscriber receives rejected events. Tests NOT_RUN here.

### Still open — not patched without exact runtime proof

- `ANNOUNCE_CARD` (#949–#954/#962): candidate filtering must match the pinned Core opcode helper and use canonical `cardData(row)`; no speculative filter change.
- `SELECT_SUM` (#955/#963): recursive Core feasibility, zero bounds and candidate ordering remain Core-parity questions; no unordered-DP or isolated `.filter(Boolean)` patch.
- `MUST_ATTACK_MONSTER`: the Berserk Gorilla regression covers generic `MUST_ATTACK`, not target-restriction effects. The separate four-case MZONE / target movement / RETRY / CANNOT_M2 matrix remains open for real-Core coverage; this generic test does not close it.
- CPU accepted-vs-pending context for SELECT_CHAIN and Fusion Retry remains as recorded in prior sections unless new dedicated real-Core tests are run.
- Public Nostr relay deployment, Cloudflare TURN, real public WebRTC/NAT traversal, Discord OAuth, remote D1, physical Android, cold offline launch, asset loading/size, licensing and device performance were not tested or changed.
- User's conversation checkpoint is #1013. The repository handoff at this baseline contains verified issue evidence through #963; intervening conversation work beyond #963 is not fully reconciled into tracked evidence in this branch snapshot. Missing repository notes do not mean that work did not happen.

### Status at commit creation

- Source changes and regression tests: included in this commit.
- Unit / integration / typecheck / Worker / real OCGCore / seeded Fuzz / browser / build: **NOT_RUN in this environment**.
- PR #2 remains unmerged; no direct main-branch update.

## 22. CI #838 — Unit-test failure analysis and correction — 2026-12-08

- Run #838 on commit `f563f00bc5eaefb76232194318f2a3f1401f39b8` installed Node 24 and dependencies and prepared the pinned OCGCore data successfully.
- Unit tests executed 867 tests: 857 passed, 10 failed. No later quality gates ran because the workflow correctly stopped after the unit-test gate.
- Failure analysis from the actual runner log:
  1. Relay negative-test fixtures merged malformed `tags` into an event before `finalizeEvent`; Nostr serialization rejected the fixture before the relay could validate it. The fixture helper is changed to sign one known-valid base event first and only then apply deliberate post-sign mutations for negative tests.
  2. Nostr's verifier attaches a non-enumerable internal verification symbol to the received event. A raw deep comparison incorrectly treated that internal symbol as a different payload. The test now compares JSON-normalized wire data, excluding non-serialized internal metadata.
  3. The new oversized-deck rejection message was absent from all eight non-English dictionaries. Translations are now added for Arabic, German, Spanish, French, Indonesian, Italian, Brazilian Portuguese and Russian.
- These are test-fixture and localization corrections, not changes to production relay verification or attack-selection policy.
- The correction commit is expected to trigger a new full workflow. Until that run completes, every downstream gate (OCGCore integration, Berserk Gorilla real-Core regression, seeded fuzz, CPU benchmark, build, browser, Worker/lockstep, manifests) remains **NOT_RUN**.

## 23. CI #839 — Core and Fuzz pass; production type-check blocker corrected — 2026-12-08

### Actual runner results before the build failure

- Run #839: Node 24 setup, locked dependency installation and pinned Project Ignis OCGCore preparation **PASS**.
- Unit tests: **867 passed, 0 failed**.
- Project self-check: **PASS**.
- OCGCore and duel integration tests: **PASS**, including the new real-Core Berserk Gorilla mandatory-attack regression.
- Seeded OCGCore prompt/response Fuzz gate: **PASS**, with `duels_failed: 0`; the repeat-prompt guard did not report a no-progress duel.
- Hard-vs-normal OCGCore CPU benchmark: **PASS**.
- Production build then **FAILED** at TypeScript checking before browser, Worker/lockstep and manifest/matrix gates could run. Compiler reported `src/app/screens/debug.ts(26,7)`: the UI's `Record<Field, string[]>` initializer did not cover optional OCGCore-only fixture fields `defenseMonsters` and `opponentDefenseMonsters`.

### Minimal build correction

- The Debug screen's `Field` is the set of zones actually editable by its `ZONES` selector. The two defense-position fixture properties are intentionally optional OCGCore setup inputs, are not in the Debug screen's zone selector, and should not be included in that UI record's key union.
- The `Field` alias now excludes those two fixture-only properties in addition to the existing opponent-only fixture fields. No setup semantics, duel rules, or test assertions change.

### Pending verification

- The corrected source is committed on the audit branch; a fresh run must prove the production build and the skipped browser/Worker/report gates.
- Do not mark the build, browser, Worker/Lockstep, or report-generation gates PASS until the new run completes.

## 24. CI #840 — Full quality workflow PASS and artifact review — 2026-12-08

### Run identity and final status

- Branch: `audit/engine-quality-roadmap-20261123`.
- Tested commit: `20321164ecca61c4b124c8d6af59e6c7b96af623`.
- GitHub Actions run: **#840**, run ID `47931039906`.
- Result: **SUCCESS**. All workflow steps, post-job cleanup and artifact upload completed successfully.
- PR #2 remains Draft/Open and unmerged. No commit was made to `main`.

### Actual CI gates — PASS

1. Node.js 24 setup, locked dependency installation and pinned ProjectIgnis OCGCore preparation.
2. Unit tests: **867 passed, 0 failed**.
3. Project self-check.
4. OCGCore and duel integration tests, including the real pinned-Core Berserk Gorilla mandatory-attack regression.
5. Seeded OCGCore prompt/response Fuzz.
6. Hard-versus-Normal OCGCore CPU benchmark.
7. Production build / TypeScript check.
8. Playwright 1.65.1 + Chromium installation.
9. Phaser Deck-top browser regression.
10. Real Phaser card-image loader browser regression.
11. Local Worker Relay + Trystero + Chromium WebRTC + PrivateRoom + Lockstep integration.
12. Card/CDB/Lua/image/Arabic coverage manifest generation.
13. OCGCore message/prompt matrix generation.
14. Coverage artifact upload and job cleanup.

### Fuzz report — exact run evidence

- Requested and executed: **100 / 100**; completed: **100**; failed: **0**.
- Identical `SELECT_BATTLECMD` prompts without progress: **0 duels**; maximum repeated identical prompt count: **1**.
- Guard-triggered surrenders: **0**; rejected responses: **0**; unanswered prompts: **0**.
- Field snapshots and chain snapshot checks: **71,739** each; chain snapshot mismatches: **0**.
- UID move identity checks: **7,247**; mismatches: **0**.
- Projected cards checked: **2,948,806**; field-state mismatches: **0**.
- Decision packets: **71,639**; maximum packet size: **113 UTF-8 bytes**; maximum aggregate decision-packet bytes for one duel: **123,668**.
- There were 7 chain sessions without an explicit end message, but all 7 occurred after a terminal WIN; none were left open after another/nonterminal termination. Do not treat those as 7 unexplained live chain leaks.

### CPU benchmark — exact run evidence

- Requested/completed/failed: **100 / 100 / 0**, with 0 draws and 0 rejected responses; average duel length: 16.6 turns.
- Paired comparison: **50 valid pairs**, 0 invalid and 0 incomplete; Hard started first in 50 and Normal first in 50.
- Hard: **79 wins, 21 losses** (79% wins); Normal: **21 wins, 79 losses** (21% wins). 29 hard sweeps, 21 split pairs, 0 normal sweeps.
- Hard mean CPU decision time: 0.3233 ms; p95 1.1152 ms; p99 1.159 ms. Normal mean: 0.2791 ms; p95 1.1151 ms; p99 1.1573 ms.
- These are this pinned benchmark's results, not a claim that Hard is unbeatable or that strategy quality is proven for every deck/card pool.

### Browser and multiplayer artifacts — observed boundaries

- Phaser Deck-top test: PASS, 12 browser scenarios, Chromium, no page errors. It verifies face-up visibility only for announced deck tops, reverse-deck visibility, drawing/shuffling lifecycle and spectator visibility. It uses the real Vite app/Phaser scene, but seeds projected Deck-top markers; this does not replace live traces for every possible transition.
- Card image-loader test: PASS, 9 scenarios. It exercises the production Phaser texture path and real TextureManager against a controlled local cross-origin HTTP proxy with a deterministic valid PNG fixture. CORS success/rejection, 404, 8-second timeout, reassignment races and late completion after object destruction all passed. It does **not** prove external image resolver availability, production artwork correctness or licensing.
- Worker/PrivateRoom report: **39/39 checks passed**, 4 boundary statements recorded. Real Wrangler local Worker/Durable Object, local relay, Trystero, Chromium WebRTC and pinned real OCGCore WASM were used.
- Both real OCGCore peer duels completed at turn 86 / Draw Phase; the peers applied **550 identical ordered decision packets** and **1,041 events** each, agreed on terminal WIN/winner, and matched LP/deck/hand/field/graveyard/banished state. Each peer retained its own visible hand while hiding the opponent's. Disconnect and injected fatal-peer-error paths failed closed exactly once; departed RTCPeerConnections reached `closed`; fresh rooms did not cross-connect.
- Important boundary: the two browsers used the **local** relay and an empty ICE-server list. This does not prove public-Internet NAT traversal, public STUN/TURN operation, or production Cloudflare deployment. No production D1/DO namespace, credentials, public relay or external signaling service was used.

### Coverage and message-matrix review — remaining findings

- Coverage manifest summary: 3,201 passcoded source records; 3,155 runtime catalog cards; 37 runtime token records; 16 source-only catalog records; 3,343 CDB rows; 2,683 Lua scripts.
- Exact CDB passcode matches: 3,183; name-only CDB candidates: 16; missing/unavailable CDB records: 9. Exact-CDB script missing review count: 0. Direct Lua scripts: 2,537; normal monsters needing no script: 610; tokens needing no script: 36; 16 name-only Lua candidates remain unverified.
- Image/art: 775 source image references, **0 runtime art references**, 3 filename/local matches, and an external resolver configured for 3,201 records. These are not bundled local images; actual remote retrieval and rights/licensing are not proven.
- Arabic name/text coverage: 3,190 passcodes present; **11 passcodes still missing Arabic text** and 7 Arabic records have no passcode. There are 8 explicit no-duel-data exclusions. Do not silently convert these to covered records.
- Fuzz-observed count in the manifest itself is unavailable; the separate run observed 648 distinct card passcodes from Core prompts and queried-zone snapshots. Queried internal zones can include hidden state; this is not a player-visible card coverage metric or proof of card correctness. The current mode is MODE_GOAT; presence in the catalog is not evidence of Modern legality/mechanic completeness.
- Message matrix: **94 message types**, 21 prompt cases, 57 duel-update cases, 12 answer branches, 2 session-result handlers, 67 test references; **15 types remain REVIEW** because no explicit runtime adapter/update/session reference was found. The report is static source mapping, not proof that each opcode is emitted and projected correctly. The 15 review queue is: `AI_NAME`, `CHAINED`, `CREATE_RELATION`, `CUSTOM_MSG`, `DAMAGE_STEP_START`, `HAND_RES`, `MATCH_KILL`, `PLAYER_HINT`, `REFRESH_DECK`, `RELEASE_RELATION`, `REQUEST_DECK`, `SHOW_HINT`, `START`, `TAG_SWAP`, `WAITING`. Some may be unused or intentionally ignored; each must be classified against the pinned Core/script payload before changing runtime handling.

### Remaining work — not closed by CI #840

- **MUST_ATTACK_MONSTER** remains separate from Berserk Gorilla's generic `MUST_ATTACK`. The planned real-Core matrix is still open: restriction limited to opponent MZONE target(s); target leaves/changes zone and the legal list is recomputed; invalid target response causes RETRY while preserving accepted attacker identity and rejecting stale UIDs; `CANNOT_M2` is distinguished from `MUST_ATTACK` where End Phase remains available.
- **ANNOUNCE_CARD** (#949–#954/#962): its basic CPU legal-choice unit case passes, but exact Core opcode helper/cardData parity and edge-case matrix are not closed by this general gate.
- **SELECT_SUM** (#955/#963): packed/zero contribution feasibility and exact ordering remain **STATIC_ONLY / NOT_PROVEN as an official live-card defect**. The prior section records the pinned-source audit and why speculative edits were withheld.
- SELECT_CHAIN and Fusion Retry accepted-vs-pending context requires dedicated real-Core edge fixtures beyond this broad integration pass.
- The 15 message-matrix review types above require explicit unused/ignored/unsupported/handler classification; test references by themselves do not close them.
- Public relay/TURN/NAT traversal and production Cloudflare deployment, production secrets/D1, Discord OAuth, physical Android, low-end-device RAM/heat/performance, cold offline launch and licensing were not tested by #840.
- User's conversation checkpoint remains **#1013**. Earlier repository handoff detail is still incomplete after #963; the absence of later notes must not be read as proof that the conversation work did not occur. Reconcile the later #964–#1013 work from available conversation evidence before declaring those investigation threads complete.

### Artifact

- Run URL: `https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47931039906`.
- Uploaded artifact: `card-coverage-manifest`, artifact ID `16110257859`, ZIP size 888,817 bytes, SHA-256 `fa9b19777c0bf08a4f375c8ddff158cb494329af7e8b9460fe91e3e5f8d38a6d`, 12 files, configured retention 14 days.
- The artifact includes the card coverage manifest, OCGCore message matrix, Fuzz report, CPU benchmark, spectator measurements/boundaries, Deck-top and card-image browser results, and Worker/Relay integration report.

### Final status

- CI #840 on `20321164ecca61c4b124c8d6af59e6c7b96af623`: **PASS**.
- The attack-loop/Fuzz/import/relay/build corrections described in Sections 21–23 are in the tested branch head.
- No merge, no direct `main` update.
- Next audit target: close the four-case `MUST_ATTACK_MONSTER` real-Core matrix, then classify all 15 message-matrix review items and reconcile the conversation-only #964–#1013 investigation records.


## 25. Post-#1013 source reconciliation — MUST_ATTACK_MONSTER, no-target handling, card coverage and Fuzz diagnostics — 2026-12-08

### Evidence boundary and branch integrity

- Branch rechecked: `audit/engine-quality-roadmap-20261123`.
- The source commit validated by CI #840 remains `20321164ecca61c4b124c8d6af59e6c7b96af623`. Changes after that tested source commit in this handoff history are documentation-only; this review made no production-code or test-code changes.
- CI #840 remains the latest verified full gate in the handoff: PASS on the source commit above. No new Actions run was triggered by this static review.
- Main was not changed. This section records source inspection and a proposed test matrix; it does not claim a new runtime pass.

### #966 / #1013 — distinguish MUST_ATTACK from MUST_ATTACK_MONSTER

Pinned sources:
- ProjectIgnis/CardScripts revision: `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.
- edo9300/ygopro-core revision: `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.
- Core files inspected: `field.cpp`, `processor.cpp`, `card.cpp`, and `effect_constants.h`.

Source-path findings:

1. `EFFECT_MUST_ATTACK_MONSTER` (344) restricts the candidate targets. In `field::get_attack_target`, Core constructs a separate `must_attack` target vector from opponent Monster Zones for which the attacker is affected by that effect. When the restriction applies, Core uses this vector rather than falling back to every opposing monster. If it is empty, the function returns the restricted-target type with no targets.
2. During `SelectBattle`, Core calls `get_attack_target` first and skips the attacker if there is no legal target and no direct attack. Only after that check does it add an attacker affected by `EFFECT_MUST_ATTACK` to the local mandatory-attacker list. Therefore, at Battle Command construction time, an attacker with no legal restricted target is omitted from the attack list and does not itself suppress End Phase through that list. This static path weakens the original simple infinite-`SELECT_BATTLECMD` hypothesis; it does not close target-removal-after-declaration/replay behavior.
3. Core sets `to_m2=false` for `EFFECT_CANNOT_M2` but leaves `to_ep=true`. For an attackable `EFFECT_MUST_ATTACK` monster it suppresses both `to_m2` and `to_ep`. The app's `message.to_m2 || message.to_ep` distinction is therefore grounded in the pinned Core implementation.
4. `core.attack_cancelable` is initially true when Core opens Battle Command selection. A later replay path may set it false for an attacker affected by `EFFECT_MUST_ATTACK`. Therefore an initial target prompt's `can_cancel=true` is not proof that the CPU may abandon a mandatory attack. The app's separately accepted `cpuAttackCanCancel` state remains necessary.
5. Core recomputes legal targets when processing the attack and again after an attack rollback. If no target remains after rollback, the processor takes a distinct no-target path rather than asking the ordinary target prompt with an empty list. Runtime behavior still needs the regression below.

**Current classification:** `STATIC_ONLY`; no production defect is confirmed and no code fix is justified by this source inspection alone. The original #966 loop theory must not be presented as a proven Core or CPU bug.

### Real cards in the project's source set

The following exact passcodes were cross-matched against `CARD_PROVENANCE` and `SOURCE_CARDS`; their official scripts were then fetched at the pinned CardScripts revision above:

| Card | Passcode | Relevant script behavior |
| --- | ---: | --- |
| Taunt | 90740329 | Adds `EFFECT_MUST_ATTACK_MONSTER` for one selected face-up monster, keyed by its real field ID; it does not add generic `EFFECT_MUST_ATTACK`. |
| Terra Firma Gravity | 26509612 | Applies `EFFECT_MUST_ATTACK` to qualifying opponent monsters and clones it as `EFFECT_MUST_ATTACK_MONSTER` restricted to Elemental HERO Terra Firma. |
| Evil HERO Malicious Fiend | 86676862 | Applies both effects to opponent monsters while the Fusion is on the field; the restricted target is the handler itself. |
| Staunch Defender | 92854392 | After an attack is declared, applies both effects to opponent monsters and restricts attacks to the previously selected monster by real field ID. |
| Volcanic Doomfire | 32543380 | Applies both effects to opponent Attack Position monsters; the mandatory target is Doomfire itself. |

The static project path is present: `src/ocgcore/catalog.ts` builds the runtime catalog from `SOURCE_CARDS`; `cardImagePasscode()` reads the provenance passcode; `cardCatalog.codeFor()` resolves the Project Ignis row; and `scripts/trim-ocgcore.ts` queues catalog cards and includes the matching card script when present. This establishes a source-to-bundle inclusion path. The generated `duel.json.gz` artifact was not extracted in this review, so exact runtime-bundle inclusion for these five scripts is **not independently re-read here**.

### Required real-Core regression matrix — still NOT_RUN

Existing real-Core integration coverage to preserve and extend:
- `tests/integration/ocgcore.test.ts`: **CPU Retry scores the target using the attacker accepted by OCGCore** (the existing fixture deliberately submits an invalid first BattleCmd response, observes RETRY, captures the fallback attacker, and asserts that the subsequent legal target choice is scored against that accepted attacker). This covers generic BattleCmd retry context, not restricted `MUST_ATTACK_MONSTER` target sets.
- The same file's **CPU completes Berserk Gorilla mandatory attack when its only target is stronger** test proves the generic `EFFECT_MUST_ATTACK` path against real WASM, including `to_m2/to_ep`, the initially cancelable target prompt, a legal selected target, and zero rejection. It does not cover `EFFECT_MUST_ATTACK_MONSTER`.
- **CPU chooses the weaker legal defender instead of attacking the first slot** is the existing baseline for ordinary legal-target ranking. Do not duplicate these fixtures; extend them with the restricted-target and target-movement dimensions below.

Build these as separate tests so a pass in one behavior cannot mask a failure in another:

1. **Pure target restriction:** Taunt, with multiple opposing monsters but only one legal attack target. Assert the Core target prompt contains only the selected target; assert ordinary M2/EP exits remain available because this card does not apply generic MUST_ATTACK.
2. **Target leaves before the next Battle Command:** Terra Firma Gravity or Staunch Defender, then remove the restricted target before the next attacker selection. Assert Core's resulting attack list and `to_m2/to_ep` flags; verify no stale attacker/target is offered.
3. **Target leaves after attack declaration:** use Staunch Defender or a controlled target-removal chain after an attack announcement. Assert Core rollback/replay handling, attacker identity, whether a replay prompt is emitted, and whether the duel progresses without repeated identical BattleCmd prompts.
4. **Attacker/handler leaves:** use Evil HERO Malicious Fiend or Volcanic Doomfire, then remove the handler and verify its attached restriction expires and the legal target list is recomputed.
5. **Multiple attackers / effect groups:** use Terra Firma Gravity with at least two qualifying attackers, then Staunch Defender or another independent restriction. Cover Core's distinct-effect grouping path (`processor.cpp` case 16), not just a single-effect/single-target path.
6. **Retry and stale identity:** deliberately submit an invalid target response, observe Core RETRY, and assert that accepted attacker context is preserved while rejected pending state is discarded; no stale UID may be reused.
7. **CANNOT_M2 control:** isolate `EFFECT_CANNOT_M2` from `EFFECT_MUST_ATTACK`; assert `to_m2=false`, `to_ep=true`, and ensure CPU is allowed to end the Battle Phase.
8. **No-target boundary:** enter Battle Phase with an active MUST_ATTACK_MONSTER restriction but no currently valid target. Assert the exact Core response sequence, legal exits, and terminal progress. This is the direct test of the original #966 concern.

Do not replace these tests with a mocked message sequence if the claim is about real OCGCore behavior. A small synthetic effect may be used only where it isolates a Core rule not represented by the project's actual card set; label it clearly.

### CPU target ranking — AI_QUALITY_ONLY, not a rules defect

- The specialized CPU's first `SELECT_BATTLECMD` scoring loop currently iterates every opposing Monster Zone card for each candidate attacker. Under `MUST_ATTACK_MONSTER`, this preliminary attacker ranking can therefore score targets that are not legal for that particular attacker.
- When Core later emits the actual target-selection prompt (hint 549), the CPU ranks `message.selects`, which is the candidate list Core supplied. The final target response is based on that legal list.
- This is a possible strategic-ranking mismatch when choosing among multiple attackers, not evidence of an illegal response or a duel-rule defect. Keep it `AI_QUALITY_ONLY / NOT_PROVEN`; do not patch without a targeted real-Core fixture and a before/after decision assertion.

### Open-source comparison — WindBot-Ignite

- Inspected `ProjectIgnis/WindBot-Ignite`, `Game/AI/Decks/AltergeistExecutor.cs`, at the repository's `master` snapshot.
- Its `OnSelectAttackTarget(ClientCard attacker, IList<ClientCard> defenders)` evaluates only the defender list passed for that attacker, and applies `OnPreBattleBetween(attacker, defender)` before deciding to attack. This is a useful architectural reference for separating attacker ranking from attacker-specific legal-target evaluation; it is not proof that WindBot's strategy should be copied wholesale.
- Reference: https://github.com/ProjectIgnis/WindBot-Ignite/blob/master/Game/AI/Decks/AltergeistExecutor.cs

### #968 — Fuzz diagnostics: partial closure, precise remaining gap

- The Fuzz report already writes `prompt_types_by_actor`, `response_types_by_actor`, and `rejected_by_actor`; actor telemetry is therefore not absent from the report.
- The periodic `[ocg-fuzz-progress]` console line still prints duel/seed/rival/turn/prompt-response-reject counts, prompt type, last update type, last message and elapsed time, but not the prompt actor, a concise last-response summary, or the current BattleCmd fingerprint.
- The 32-identical-BattleCmd guard remains implemented, with a bounded trace containing turn, fingerprint, attack count and `to_m2/to_ep`. It does not currently put attacker identity or the corresponding last response summary into that trace.
- Classification: **PARTIALLY_CLOSED**. The durable JSON already contains actor maps; the live progress/loop trace still needs better diagnostic context. This is test-tooling observability work, not a production-duel defect.

### Execution and write status

- Pinned-source review: **STATIC_ONLY / REVIEWED**.
- Five project card identities and their pinned scripts: **SOURCE_PATH_CONFIRMED**.
- Exact generated bundle content for those five scripts: **NOT_RE_READ**.
- New real-Core tests listed above: **NOT_ADDED / NOT_RUN** in this review.
- New CI run: **NOT_TRIGGERED**.
- Production code and tests: **UNCHANGED** by this review.
- #966: **UNRESOLVED_RUNTIME_QUESTION**, not a confirmed bug.
- #968: **PARTIALLY_CLOSED**, with a bounded diagnostics improvement remaining.
- Next: add the focused WASM tests only after checking the existing real-Core fixture helpers, run them with the pinned bundle, then perform regression and full quality gates. Continue the 15-message review queue only after this attack matrix has exact runtime evidence.


## 26. Real-Core regression — Volcanic Doomfire MUST_ATTACK_MONSTER — 2026-12-08

### Test implementation

- Added a real-WASM integration test in `tests/integration/ocgcore.test.ts`:
  `CPU obeys Volcanic Doomfire MUST_ATTACK_MONSTER legal-target restriction`.
- Test commit: `f86828cd1cfe568a2d0d54a599281db3dc725596`.
- Test uses the exact project card Volcanic Doomfire (passcode `32543380`) and asserts its pinned Lua script exists in the prepared Core bundle.
- The controlled field gives the CPU a Battle Ox while the opponent has Volcanic Doomfire and Blue-Eyes White Dragon. During the real CPU BattleCmd, the test records Core's attacker list, phase-exit flags, actual target-selection candidates, cancelability, response, attack event and any rejected response.
- Assertions prove that Core presents Battle Ox as the attacker, hides M2/EP due the live MUST_ATTACK effect, and offers only Volcanic Doomfire as a legal target (not Blue-Eyes). The CPU selects the sole legal target; Core accepts it; the attack event is `Battle Ox -> Volcanic Doomfire`; no response is rejected.
- The test also records that Core's initial target prompt can report `can_cancel=true`. The accepted response is nevertheless a real target selection, showing the app's mandatory-attack policy prevents voluntary cancellation in this case.

### CI evidence

- GitHub Actions run **#846**: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47973769387
- Run ID: `47973769387`; workflow conclusion: **success**.
- Tested commit: `f86828cd1cfe568a2d0d54a599281db3dc725596`.
- The single quality-gate job completed successfully. Steps passed: Node 24 setup, locked dependency install, pinned OCGCore preparation, Unit tests, project self-check, OCGCore/duel integration tests, seeded prompt/response fuzz, CPU benchmark, production build, pinned Playwright/Chromium install, Phaser Deck-top browser regression, real Phaser card-image-loader browser regression, local Worker/PrivateRoom/Trystero WebRTC/Lockstep integration, coverage-manifest generation, OCGCore message/prompt matrix generation, and artifact upload.
- Uploaded artifact: `card-coverage-manifest`, artifact ID `16129072915`, size 888,888 bytes; retention status was not expired at verification.
- Classification: **PASS** for the new real-WASM test and the full CI #846 quality-gate run. This establishes the initial `MUST_ATTACK_MONSTER` legal-target restriction path only; it does **not** prove target-removal/replay, multiple-effect grouping, stale-target retry, or post-zone-change attacker identity cases.

### Branch safety and scope

- The source comparison from the previously CI-tested baseline `20321164ecca61c4b124c8d6af59e6c7b96af623` to the branch head was `ahead 6 / behind 0`.
- Compared files: `AUDIT/HANDOFF_LATEST.md` (documentation additions) and `tests/integration/ocgcore.test.ts` (85 added lines). No production engine, card script, or runtime adapter file was changed in this phase.
- PR #2 remains Draft/Open/Not merged. No direct `main` update, merge, rebase, or Production deployment was performed.
- CI #846 verifies the test commit before this documentation update; this documentation-only append is not represented as another code test run.

### Next tests

1. Pure target restriction without generic `MUST_ATTACK` using the project's Taunt card; verify legal options are restricted while M2 and EP remain available.
2. Target removed or moved during the attack/replay path; assert Core recomputes the list, does not reuse a stale target, and progresses without a repeated BattleCmd loop.
3. Multiple `MUST_ATTACK_MONSTER` effects with different target groups, covering Core's grouped-target selection path.
4. Invalid target response and RETRY; assert accepted attacker identity remains stable and rejected pending state is discarded.
5. Recheck `cancelledCpuAttacks` persistence when the field/attacker identity changes; current source inspection shows the set resets at turn start and on accepted re-selection, but not on every MOVE. This is a **candidate for a focused test**, not a confirmed defect.



## 27. ANNOUNCE_CARD opcode legality — CPU and human choice filtering, real-WASM evidence — 2026-12-08

### Root cause

Pinned sources used:
- `edo9300/ygopro-core@baa3881d0bae48e9994f915f5c931be53c1ba8ef`, especially `playerop.cpp` `field::process(Processors::AnnounceCard&)` and `is_declarable`.
- `ocgcore-wasm@0.1.6` source at `n1xx1/ocgcore-wasm@21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`.
- Project cards/scripts from `ProjectIgnis/CardScripts@9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

Core's `MSG_ANNOUNCE_CARD` contains an RPN opcode program (`message.opcodes`). The response code is looked up in Core's card database and is accepted only if `is_declarable(card_data, select_options)` returns true; otherwise Core emits `MSG_RETRY`. The opcode program can test code, type, race, attribute, and setcode, and can alter alias/token eligibility.

The project previously:
- Scored CPU announcement candidates from the opponent's known Main/Extra Deck without evaluating `message.opcodes`.
- Reused the same unfiltered candidate construction in the CPU fallback.
- Offered every database row in the human `t: 'announce'` picker instead of filtering by the Core rule.

Thus an AI or human could submit a syntactically valid card code that Core rejected and retried. This was a prompt-legality defect at the adapter/UI boundary, not a change to OCGCore's card-declaration rules.

### Corrective implementation

1. Added `src/ocgcore/announce.ts` with `cardMatchesAnnounceOpcodes(card, opcodes)`, a project-local RPN evaluator mirroring the pinned Core `is_declarable` semantics:
   - Arithmetic, logical, bitwise and shift operations; unary `NEG`, `NOT`, `BNOT`.
   - `ISCODE`, `ISTYPE`, `ISRACE`, `ISATTRIBUTE`, `ISSETCARD`.
   - `GETCODE`, `GETTYPE`, `GETRACE`, `GETATTRIBUTE`.
   - `ALLOW_ALIASES`, `ALLOW_TOKENS`, final alias/token checks, and the Core special-code exceptions.
2. Fixed the attribute comparison in this local evaluator to use `card.attribute`. The inspected `ocgcore-wasm@0.1.6` helper's `ISATTRIBUTE` branch compares against `card.code`, but the application did not previously call that helper. The application now uses its own Core-matched evaluator instead.
3. Filtered the CPU's known-deck candidates and full-database fallback candidates with the exact `message.opcodes` when the message is `M.ANNOUNCE_CARD`.
4. Filtered the human announcement picker from the same Core rule. This avoids presenting an illegal card in the human-facing list; Core remains the final authority and still validates the returned code.

### Real cards and tests

- `D.D. Designator` (33423043): its pinned script calls `Duel.AnnounceCard` with a non-Extra Deck filter (`TYPE_EXTRA` followed by `OPCODE_NOT`). This is a real card/script test, not a mocked message sequence.
- The test constructs a real opponent Main Deck candidate `Aqua Snake` and an Extra Deck Fusion candidate `Master of Oz`; the latter is scored highly by ATK but is not legal under the D.D. Designator filter.
- CPU integration assertion: Core sends the opcode prompt; CPU announces `Aqua Snake`, not `Master of Oz`; Core accepts without RETRY.
- Human integration assertion: the actual D.D. Designator activation opens the human announcement picker; `Aqua Snake` is offered and `Master of Oz` is absent; selecting the legal card is accepted.
- Unit assertions cover `ISATTRIBUTE` (LIGHT true / EARTH false), `ISTYPE`, and `ISRACE`. The D.D. Designator real-Core test covers `OPCODE_NOT` with `ISTYPE`.
- Existing real-Core Prohibition announcement coverage was retained and continued to pass.
- The integration test also handles Core's informational `ConfirmCards` reveal as a zero-selection `select` prompt (`min=0`, `max=0`, `reveal=true`); it does not suppress or accept an actual mandatory card selection.

### Test execution chronology — failures retained, not hidden

| CI | Tested commit | Result | Evidence / cause |
| --- | --- | --- | --- |
| #848 | `d03839409ef74603cde3e40963298e9d1982bc5e` | **PASS** | CPU filtering, local opcode evaluator, D.D. Designator CPU test, and all quality gates. Run ID `47975234135`; artifact `card-coverage-manifest` ID `16129412893`. |
| #849 | `4e422cca0c59be4cb29d07d9e0388a21fb1afce4` | **FAIL — test fixture** | Unit 867/867 PASS; integration 155/156 PASS. Human test lacked a local `DuelNetwork.exchange` callback: `network.exchange is not a function`. |
| #850 | `f23f90d70a2be3fc59f3f88ca67afb26d9f76793` | **FAIL — test fixture** | Unit 867/867 PASS; integration 155/156 PASS. After adding local `exchange: (_message, _local, answer) => answer()`, the human test reached Core's informational reveal but rejected the unhandled `select` prompt: `Unexpected prompt select`. |
| #851 | `a252d3650417b677a4080b2113844a68f4a51f90` | **PASS — full workflow** | Unit 867/867 PASS; integration 156/156 PASS; Fuzz, CPU benchmark, production build, both Phaser browser regressions, Worker/Trystero/PrivateRoom/Lockstep, coverage manifest, message matrix and artifact upload all PASS. Run ID `47976514134`; artifact `card-coverage-manifest` ID `16129883395`, 888,907 bytes, not expired. |

CI #851: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/47976514134

The two failing runs were test-harness defects, not product-code regressions. They are retained here because they identify the exact fixture requirements: a local exchange callback is required, and the reveal prompt emitted by Core after `ConfirmCards` must be acknowledged with an empty selection. After both corrections, the full suite passed.

### Current branch and scope

- Tested code head: `a252d3650417b677a4080b2113844a68f4a51f90`.
- Relative to the CI #840 tested source baseline `20321164ecca61c4b124c8d6af59e6c7b96af623`, the branch is ahead 11 / behind 0 at the time of this review.
- Files changed relative to that baseline: `AUDIT/HANDOFF_LATEST.md`, new `src/ocgcore/announce.ts`, `src/ocgcore/duel.ts`, and `tests/integration/ocgcore.test.ts`.
- PR #2 remains Draft/Open and not merged. `main` has not been changed. No rebase, merge, or production deployment was performed.
- The handoff update containing this section is documentation-only and is after the tested code head; CI #851 verifies the code head above, not this additional documentation commit.

### Remaining coverage — do not overstate closure

- **PARTIALLY_COVERED:** unit coverage currently exercises ISATTRIBUTE, ISTYPE and ISRACE; real CPU/Human WASM coverage exercises the D.D. Designator `TYPE_EXTRA + OPCODE_NOT` path; existing Prohibition coverage exercises the unfiltered announcement path.
- Still add targeted opcode tests for `ISCODE`, `ISSETCARD`, `ALLOW_ALIASES`, `ALLOW_TOKENS`, and remaining relevant logical/bitwise operators, including special Core card-code exceptions.
- Match other project scripts that call `Duel.AnnounceCard` (Question, Archfiend's Oath, Mind Crush, Great Phantom Thief, Dark Designator) to their exact pinned opcode programs and add representative real-Core tests rather than duplicating every card when the opcode behavior is identical.
- Exercise the CPU's no-known-legal-candidate fallback against a real opcode prompt; assert the selected full-database fallback is legal and Core accepts it.
- Review lockstep's response-shape gate separately: it currently checks that `ANNOUNCE_CARD.card` is a uint32, while Core performs semantic opcode legality. This is not a proven defect because Core remains authoritative, but an invalid or malicious remote response can be rejected/retried; test that retry is bounded and synchronized across both peers.

**Current classification:** CPU and local-human ANNOUNCE_CARD filtering — **FIXED / REAL_CORE_TESTED / CI #851 PASS**. Full opcode evaluator parity and multiplayer retry synchronization — **OPEN COVERAGE**, not yet closed.



## 28. #968 — Live OCG Fuzz prompt/response observability — FIXED / CI-VERIFIED — 2026-12-08

### Problem

The Fuzz runner already derived whether a prompt belonged to the simulated human side or CPU side, but the live progress output did not expose that actor. It also lacked a concise last-response summary and a stable fingerprint for the most recent `SELECT_BATTLECMD`. This made a long-running seed difficult to diagnose from the console when a duel stalled or repeatedly revisited a BattleCmd prompt.

### Change applied to the branch

File: `tests/ocgFuzz.ts`.

The runner now retains and reports:
- `actor`: human or cpu for the most recently handled prompt.
- `prompt`: most recent prompt type.
- `response`: bounded summary of the most recently generated response, including response type and compact JSON payload.
- `battle_cmd`: last BattleCmd fingerprint and turn.
- `attackers`: attacker passcodes and relevant attack-position/target data from the most recent BattleCmd trace.
- Each BattleCmd trace entry records the chosen response as well as the attacker passcodes.

This is diagnostic/test-harness instrumentation only. It does not change OCGCore, CPU decision policy, card legality, or duel rules.

### Evidence and chronology

1. Commit `a1629af9e367ceb44740c15205db17f62f92aa93` — `test(fuzz): include prompt actor and battle response context`.
2. CI #853, run `47977480155`, completed successfully on that commit. All workflow steps passed: Node 24 setup, pinned Project Ignis data preparation, Unit, project self-check, OCGCore/integration, seeded Fuzz (100 duels, seed `20261123`), 100-duel Hard-vs-Normal CPU benchmark, production build, Phaser browser regressions, Worker Relay/Trystero/PrivateRoom/Lockstep, coverage manifest, message matrix, and artifact upload. Artifact `card-coverage-manifest` ID `16131625564`, 902,728 bytes, not expired.
3. Follow-up commit `d88971101c180122eb2ebf3b86f9abdbc829cbcf` — `test(fuzz): retain battle response and attacker field identity` — refined the trace to retain explicit attacker field identity and response association.
4. CI #854, run `47978380380`, completed successfully on the current branch HEAD `d88971101c180122eb2ebf3b86f9abdbc829cbcf`. Every workflow step passed, including all steps listed above. The uploaded `card-coverage-manifest` artifact is ID `16131003115`, 911,275 bytes, not expired.
5. The #854 job log contains actual live Fuzz lines, not just a successful exit code. Example:
   - Duel 1/100: `actor=human`, `prompt=SELECT_CHAIN`, response summary `SELECT_CHAIN:...`, BattleCmd fingerprint and attacker passcode/field information were printed.
   - Duel 6/100: `actor=cpu` was printed, demonstrating that the actor field changes with the actual prompt side.
   - The first 12 logged duels show `rejected=0`; the full seeded run completed successfully under the gate. The sample lines are illustrative, not a claim that the entire run had zero rejects unless the generated report confirms it.
6. The CI #854 workflow is the authoritative validation for the final refinement commit. CI #853 remains recorded as the first successful validation of the initial implementation.

### Classification

**#968: FIXED / PRESENT ON BRANCH HEAD / REAL SEEDED OCGCORE FUZZ EXECUTED / CI #854 PASS.**

The change closes the missing live actor/response/BattleCmd diagnostic output. It does not retroactively complete the historical interrupted #837 run, and it does not itself resolve any CPU strategy or Core legality issue. The earlier #837 execution remains historically incomplete (81/100 completed); the new CI #853/#854 seeded gates are separate later runs.

### Scope and branch safety

- Code commit validated by CI #854: `d88971101c180122eb2ebf3b86f9abdbc829cbcf`.
- This section was first committed in documentation commit `99a9b20b909f087134f88fae9f2f001ae56ff894`; subsequent handoff-only updates do not change the tested code.
- PR #2 remains Draft/Open and unmerged.
- No changes were made to `main`; no merge, rebase, or deployment was performed.
- The handoff documentation update is separate from the code commits validated by CI #854.


## 29. Cancelled CPU attacker identity lifecycle — MOVE/return boundary — 2026-12-08

### Source trace reviewed

- Branch reviewed: `audit/engine-quality-roadmap-20261123`.
- Source file: `src/ocgcore/duel.ts`, blob `71024ca0ee755a3dc9dba57f6f55c2a9c00d10b2`.
- Existing regression file reviewed: `tests/integration/ocgcore.test.ts`, blob `1731f7c647f7e382c17f3b722e63f063dde298e1`.
- This is a source-only follow-up to the candidate noted in Section 26. No production or test code was changed and no runtime test was executed in this review.

### Exact state lifecycle observed

1. `cancelledCpuAttacks` is a `Set<number>` keyed by `Card.uid` (field identity), declared with the CPU attack state near the top of `OcgDuel`.
2. The set is cleared on `M.NEW_TURN`.
3. A UID is added only after the pending cancelled-target response survives `session.advance()` without RETRY. The pending UID is discarded on RETRY.
4. An accepted subsequent CPU BattleCmd selection deletes the selected attacker's UID from the set.
5. The `M.MOVE` handler resolves the existing card object, removes it from its old zone, and puts the same object into its destination. It does not clear `cancelledCpuAttacks` when the card leaves or re-enters MZONE.
6. The `M.REMOVE_CARDS` handler deletes the card UID from the live identity map but does not remove that UID from `cancelledCpuAttacks`. Whether that identity can later be re-established as the same UID depends on the subsequent Core message/query reconciliation path; this review does not assume that it can.

### Risk statement — candidate, not confirmed defect

A card that was previously marked as voluntarily cancelled, then leaves MZONE and returns through an identity-preserving `MOVE` sequence during the same turn, may retain its cancelled UID. When a later BattleCmd has `to_m2 || to_ep`, the CPU candidate builder filters that UID before ranking attacks. If Core has reset that card's attack eligibility on the new field entry, the stale set entry could suppress a now-legal attack and cause the CPU to choose a phase exit instead.

This is **STATIC_ONLY / CANDIDATE**. No official-card runtime scenario has yet demonstrated the exact sequence, Core's attack-count reset semantics for the selected transition have not been asserted in this project's harness, and no production defect is confirmed.

### Required real-Core regression before any fix

- Start with an optional CPU attack whose only legal target is strategically unfavorable; let the CPU cancel it and prove the UID is committed to the set only after Core accepts the cancellation.
- Cause that exact attacker to leave MZONE and return to MZONE during the same turn using a real card/script or a narrowly controlled real-Core effect fixture.
- Record the card's UID before/after the transition, Core's attack eligibility, subsequent `SELECT_BATTLECMD` attacker list and `to_m2/to_ep` flags.
- Assert whether Core permits the returned card to attack again; if it does, assert the CPU does not suppress it because of the stale cancelled UID.
- Include controls for a same-zone control change (MZONE to MZONE) and a leave-without-return case, so a cleanup does not accidentally reset cancellation for unrelated transitions.
- Keep the existing mandatory-attack and RETRY regressions unchanged.

### Decision

- No code change is justified until the real-Core fixture proves that the same UID survives a leave/return and that Core grants a fresh attack opportunity.
- If confirmed, prefer the narrowest cleanup tied to a verified new field-entry identity/attack reset; do not indiscriminately clear the set on every `MOVE`, because same-zone control changes and ordinary movement may have different rules semantics.
- CI #854 remains the latest verified full gate for code commit `d88971101c180122eb2ebf3b86f9abdbc829cbcf`. This documentation-only addition does not alter that tested code and does not claim a new CI pass.


## 30. CI #857 — full quality-gate PASS and audit reconciliation — 2026-12-08

### Run identity and branch boundary

- GitHub Actions run: **#857**, run ID `48020852189`.
- Workflow: Engine and Data Quality Gates.
- Tested branch: `audit/engine-quality-roadmap-20261123`.
- Tested HEAD: `427e7f9a1d5ea31bc88c927df847afa53212864e` (documentation-only commit adding Section 29); the audited source/test changes remain in its ancestry.
- Final workflow conclusion: **SUCCESS**. All steps, post-job cleanup and artifact upload completed.
- PR #2 remains Draft/Open/Not merged. `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; no merge or Production deployment occurred.
- Artifact: `card-coverage-manifest`, artifact ID `16149542286`, 911,301 bytes, retained by GitHub Actions. [Run and artifact](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48020852189).

### Exact CI results

- Node 24, locked dependency installation and pinned ProjectIgnis OCGCore preparation: **PASS**.
- Unit tests: **867 passed, 0 failed, 0 cancelled, 0 skipped**.
- Project self-check: **PASS**, 60 duels; P0 34 wins, P1 26 wins, 0 draws; average 12.7 turns.
- OCGCore / duel integration: **156 passed, 0 failed, 0 cancelled, 0 skipped**. This includes the real-Core CPU retry, Volcanic Doomfire restricted-target and ANNOUNCE_CARD regressions present in this branch.
- Seeded OCGCore Fuzz: **100 requested / 100 run / 100 completed**, 0 incomplete, 0 guard surrenders, 0 rejected responses, 0 unanswered prompts, 0 BattleCmd no-progress duels, maximum identical BattleCmd prompt count 1.
  - 71,639 prompts, submitted responses and decision packets.
  - 71,739 field snapshots and chain-snapshot checks; 0 chain mismatches.
  - 7,247 UID-move identity checks; 0 mismatches.
  - 2,948,806 projected cards checked; 0 field-state mismatches.
  - 651 distinct observed card codes. This is a seeded observation sample, not exhaustive card correctness or player-visible coverage.
  - Seven chain sessions had no explicit end marker, but all seven occurred after a terminal WIN; zero remained open after another/nonterminal termination. Preserve this distinction; do not report them as unexplained live leaks.
- CPU benchmark: **100/100 duels completed**, 0 failed, 0 draws, 0 rejected responses; 50/50 paired comparisons valid, no incomplete pairs, first-player order balanced 50/50.
  - Hard: 79 wins / 21 losses (79%); Normal: 21 wins / 79 losses (21%).
  - Hard mean decision time 0.3362 ms, p95 1.138 ms, p99 1.1907 ms; Normal mean 0.2918 ms, p95 1.1362 ms, p99 1.1875 ms.
  - This is a bounded benchmark for the configured decks, seeds and mode; it does not prove universal strategy quality or invincibility.
- Production build / TypeScript: **PASS**.
- Playwright/Chromium installation: **PASS**.
- Phaser Deck-top browser regression: **PASS**, 12 scenarios, no page errors. The browser test seeds projected Deck-top markers; live Core message ordering remains covered by integration tests.
- Real Phaser card-image loader browser regression: **PASS**, 9 scenarios including CORS success/rejection, 404, timeout, reassignment and late completion. The HTTP fixture is controlled/local; this does not prove production image resolver availability or artwork rights.
- Worker Relay / Trystero / PrivateRoom / Lockstep: **PASS**. Local Wrangler/workerd, Durable Object, Node WebSocket, Chromium WebRTC and real OCGCore WASM were exercised. Host and guest each observed 1,041 events. ICE candidates were host candidates with an empty ICE-server list; this is not public STUN/TURN, NAT traversal or Production Cloudflare evidence.
- Card manifest and OCGCore message matrix generation: **PASS**; artifact upload: **PASS**.

### Fresh coverage report — remaining data gaps

- 3,208 unique source card IDs; 3,201 passcoded source records.
- Runtime catalog: 3,155 cards and 37 token records; 16 source-catalog-only records.
- Pinned OCGCore bundle: 3,343 CDB rows and 2,683 Lua scripts.
- Exact CDB passcode matches: 3,183; name-only CDB candidates: 16; missing/unavailable CDB records: 9.
- Direct Lua script present: 2,537; normal monsters requiring no script: 610; tokens requiring no script: 36; 16 name-only Lua candidates remain unverified; 9 CDB-missing records have no exact script.
- Source image references: 775; runtime art references: **0**; local filename matches: 3; external resolver configured for 3,201 records. Resolver configuration is not evidence of successful external retrieval; source references are not bundled local art.
- Arabic name/text present: 3,190; missing for 11 passcodes; 7 Arabic records have no passcode.
- 8 explicit no-duel-data exclusions; 653 cards listed in premade character decks; 1,115 smoke-exercised; 648 OCGCore fuzz-observed in the manifest's prior/current evidence set. Fuzz-observed can include hidden queried-zone state and must not be presented as player-visible card coverage.
- Message matrix: 94 message types; **15 still require handler review**. This report is static source mapping and does not prove all 94 messages are emitted and projected correctly.

### Reconciliation of #964–#1013 and the actual tracked evidence

- The branch history confirms that work after #963 was not wholly absent from Git. It contains documented source investigations and fixes including #956–#963, the post-#1013 reconciliation in `AUDIT/MASTER_AUDIT.md` Section 25 (commit `82276ee8dd3d0f42fd28ed61db90b4ad5029639b`), the Volcanic Doomfire regression (#966 follow-up), ANNOUNCE_CARD CPU/human legality repair, and #968 Fuzz diagnostics.
- Section 25 explicitly reconciles #966/#1013's MUST_ATTACK versus MUST_ATTACK_MONSTER distinction, the pinned Core no-target/phase-exit behavior, real card scripts, the eight-case runtime test matrix, AI-only target-ranking concern, and the remaining #968 diagnostics gap. Its source review was STATIC_ONLY until the later real-Core Volcanic Doomfire test and CI validation.
- #968 diagnostics are present in source and the 100-duel Fuzz gate passed in #857. Historical Fuzz #837 remains incomplete; the new 100/100 run does not retroactively complete it.
- Do not infer that every conversational sub-number from #969 through #1013 has an individually named finding in Git. The tracked master ledger's explicit reconciliation is by grouped workstream and evidence boundary, not a verified one-to-one transcript of every chat checkpoint. Any missing per-number detail must remain unreconstructed rather than invented.
- Section 29 remains a STATIC_ONLY candidate: `cancelledCpuAttacks` retains a card UID across ordinary `M.MOVE`; a real-Core leave-and-return regression is still required before any production change.

### Next work — keep the unresolved items visible

1. Build the real pinned-Core leave/return test for `cancelledCpuAttacks`, including whether the same card can legally attack again after returning in the same turn; do not clear the set on every MOVE without proof.
2. Complete the eight-case `MUST_ATTACK_MONSTER` matrix: Taunt pure restriction, target leaves before BattleCmd, target leaves after declaration/replay, handler leaves, multiple attackers/effect groups, RETRY/stale UID, CANNOT_M2 control, and no-target boundary. Volcanic Doomfire's current regression covers only the restricted target-list path.
3. Resolve #955/#963 SELECT_SUM Core parity with an authentic pinned-WASM prompt and pointer-order differential fixture. Do not apply a naive zero-preserving unordered sum-set.
4. Finish ANNOUNCE_CARD evaluator coverage for every opcode actually emitted by bundled scripts; current tests prove the known real-card paths, not every opcode or all possible script forms.
5. Review all 15 OCGCore message-matrix items and trace update/projection/replay/Lockstep handling.
6. Revisit CPU strategic ranking for per-attacker legal target lists as AI_QUALITY_ONLY, separate from legality.
7. Reconcile the nine CDB gaps, 16 name-only Lua candidates, 11 Arabic passcode gaps, seven Arabic no-passcode records, local art absence and licensing. Do not auto-fill from uncertain sources.
8. Continue separate external-service checks: public TURN/NAT traversal, public relay/deployment, Nostr authenticity/leaderboard trust boundary, Discord OAuth and production D1/DO. CI #857 is local integration evidence only.
9. Keep Android/APK/offline/performance/release work behind engine and data closure as previously requested.

### Final status

- CI #857: **FULL QUALITY GATE PASS** on the tested branch HEAD.
- Production/test code changes in this documentation commit: **NONE**.
- Open audit items above: **NOT_CLOSED** unless an exact regression is listed as passing.
- No change to `main`; no PR merge; no Production deployment.


## 31. CI #858 — validation of the #30 handoff state — 2026-12-08

- Run ID: `48022000144`; workflow conclusion: **SUCCESS**.
- Tested HEAD: `bafb7bb296f5d24aa6cd61b2a874aef87b0e66a8`, the documentation commit that added Section 30. No production/test source changed between the code validated in CI #857 and this documentation-only HEAD.
- The full quality-gate job completed successfully, including Node 24 setup, locked dependency install, pinned ProjectIgnis OCGCore preparation, Unit tests, project self-check, OCGCore/duel integration, seeded OCGCore Fuzz, CPU benchmark, production build, Playwright/Chromium setup, Phaser Deck-top browser regression, real Phaser card-image loader browser regression, Worker Relay/Trystero/PrivateRoom/WebRTC/Lockstep integration, card coverage manifest, OCGCore message matrix and artifact upload.
- The final in-progress browser image-loader regression completed successfully; no job or step failure remained.
- Run: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48022000144
- Classification: **FULL QUALITY GATE PASS** for the source/test ancestry and documentation HEAD above. This validates the existing test suite; it does not close the still-open audit cases listed in Sections 25–30.
- This entry is documentation-only. No production code, tests, `main`, PR merge or Production deployment changed.

### Cumulative audit use — explicit correction

The post-#963 work must be used as a cumulative evidence chain, not treated as isolated chat numbers:
- #964–#968 are represented by the post-#1013 reconciliation, real-Core Volcanic Doomfire regression, ANNOUNCE_CARD CPU/human legality repair, and Fuzz diagnostics work in Sections 25–28.
- #949–#963 are the upstream findings that explain why those later tests/fixes were needed: ANNOUNCE_CARD opcode parity, SELECT_SUM semantics and pointer-order constraint, card identity/data gaps, and related multiplayer/input trust boundaries.
- The follow-on #29 and #30 entries add the cancelled-attacker UID lifecycle candidate and fresh full-CI/coverage evidence.
- The exact transcript-to-number mapping for every conversational checkpoint #969–#1013 is not fully recoverable from the tracked Git evidence. Do not manufacture individual findings for missing numbers. Keep the verified grouped source/test/commit evidence and explicitly label missing per-number history as unreconstructed.
- The master audit file still needs a matching continuation index after #963; until then, this HANDOFF remains the detailed operational continuation record.



## 32. #29 follow-up — cancelled attacker UID lifecycle, exact projection path — 2026-12-08

### Source evidence (re-read on current branch HEAD)

Files:
- `src/ocgcore/duel.ts` — `OcgDuel.update()`, `M.REMOVE_CARDS`, `M.MOVE`, `M.NEW_TURN`, CPU `SELECT_BATTLECMD` policy and `run()` acceptance staging.

Confirmed:
1. A target-selection cancellation is staged only for the current accepted CPU attacker: when the CPU handles `SELECT_CARD` with hint `549n`, if all legal targets score non-positive and Core says `can_cancel` and `cpuAttackCanCancel`, it sets `pendingCancelledCpuAttack = attacker.uid` and returns a null-index `SELECT_CARD` response.
2. The pending UID is committed to `cancelledCpuAttacks` only after the next `session.advance()` is not a RETRY. RETRY clears the pending value. This acceptance boundary is correct and should not be changed.
3. The next CPU `SELECT_BATTLECMD` filters a cancelled UID only when `message.to_m2 || message.to_ep` is true. When Core does not offer a legal phase exit, the candidate is not filtered by this set.
4. `M.MOVE` moves the same projected `Card` object through `remove(message.from)` and `put(card, message.to, ...)`; it does not delete its app UID from `cancelledCpuAttacks`. A same-object move from MZONE to another zone and back can therefore preserve the UID key.
5. `M.REMOVE_CARDS` deletes the UID from the live `ids` map, but does not explicitly remove it from `cancelledCpuAttacks`. Do not assume a removed identity is reintroduced with the same UID; that requires a separate identity/reconciliation proof.
6. `M.NEW_TURN` clears the set, and an accepted new BattleCmd attacker deletes its own UID from the set.

### Assessment

**STATIC_ONLY / CANDIDATE — no production defect proven.**

The narrow candidate is not “any card MOVE”: it is an identity-preserving `M.MOVE` path in which the same projected Card UID leaves MZONE, returns to MZONE during the same turn, Core grants that returned monster a fresh attack opportunity, and a later BattleCmd still offers a legal phase exit. Only then can the retained cancellation UID suppress a Core-legal attacker.

No source-only argument proves that Core grants a fresh attack after the particular leave/return sequence, nor that the exact identity survives all Core reconciliation cases. Therefore no code change is justified. In particular, do not clear cancellation state on every MOVE: that could permit a previously cancelled monster to attack again after an ordinary same-turn move where Core has not reset its attack eligibility.

### Focused test contract before any fix

Create a pinned-WASM regression using a real same-turn banish/return effect (or a minimal test-only Lua effect fixture if the production card path cannot deterministically create the exact sequence):
- CPU attacker reaches hint 549 and legally cancels; capture its app UID.
- The same card object leaves MZONE and returns to MZONE during that same turn; assert object identity and UID explicitly.
- Observe Core's next BattleCmd attacker list and phase-exit flags directly.
- If Core offers that returned card as a fresh legal attacker while a phase exit is available, assert the CPU selects it rather than filtering it by stale cancellation state.
- Controls: an ordinary MZONE-to-MZONE control change, a leave-without-return path, and a leave/return where Core does not grant a new attack.
- Assert no RETRY, no duplicate identical BattleCmd loop, and no unrelated attacker's cancellation state is cleared.

### Next decision

- If the real-Core test proves the candidate, make the smallest state-pruning change at the precise identity/zone transition and add regression coverage.
- If Core does not grant a fresh attack, classify the candidate **REFUTED for that path** and retain the current implementation.
- Do not modify production code based on this static review alone.

This section extends #29; it does not close #29. No production/test code changed in this investigation.

## 33. Follow-up — reuse existing real-Core UID re-entry fixtures for cancelled-attacker test — 2026-12-08

### Existing fixture discovery (source inspection)

File: `tests/integration/ocgcore-runtime-gaps.test.ts`.

Two existing pinned-OCGCore/WASM integration tests already establish the physical-card projection behavior needed as a foundation:

1. Test at approximately line 5540: **“a target that leaves MZONE and returns before resolution keeps its UID but loses the old chain relation”**.
   - Uses the pinned bundle and live `createCore({ sync: true })`.
   - Replaces selected card scripts in the in-memory test bundle with deterministic Lua test effects; this does not edit production card data.
   - Drives the same Battle Ox through MZONE → Hand → MZONE.
   - Asserts Core MOVE ordering, same projected UID, same final card object, cleared old chain relation, projection snapshots, UID move checks and zero rejected responses.
2. Test at approximately line 5708: **“a targeted monster that is banished face-down and returns before an earlier link resolves keeps its UID but loses the old relation”**.
   - Uses the live pinned Core and a deterministic test-only Lua effect.
   - Exercises MZONE → face-down banished → MZONE while an earlier chain link still holds the former target relation.
   - Separately checks Core removed-card snapshots and final projected monster identity.

These are genuine Core integration fixtures for UID continuity and relation invalidation. They are **not** cancelled-attacker regressions: neither currently reaches CPU hint 549, populates `cancelledCpuAttacks`, nor proves Core grants a fresh BattleCmd attack after the return. Do not describe them as closing #29.

### Reuse decision

Prefer extending the existing runtime-gaps test harness and its deterministic Lua-fixture pattern over adding a duplicate generic MOVE test. The new test must explicitly combine both independent behaviors:

- accepted CPU attack-target cancellation at hint `549n`, with the exact attacker UID captured;
- same-turn leave/return of that same projected card;
- a subsequent real Core `SELECT_BATTLECMD` payload showing whether Core again offers that card as an attacker, including `to_m2` / `to_ep`;
- adapter CPU response and rejection trace proving whether the retained UID wrongly suppresses the Core-legal choice.

The regression must not assume that every leave/return resets attack eligibility. Core's actual BattleCmd payload is the authority. Include controls for ordinary movement, leave-without-return, and return without a new Core-legal attack. Preserve unrelated cancelled attackers and assert no repeated identical BattleCmd/no RETRY loop.

### Current evidence classification

- Existing UID continuity across MZONE → Hand → MZONE: **PASS — existing test source assertions**, but this review did not execute the test.
- Existing UID continuity across MZONE → face-down banished → MZONE: **PASS — existing test source assertions**, but this review did not execute the test.
- `cancelledCpuAttacks` stale suppression after same-turn leave/return: **NOT_RUN / STATIC_ONLY CANDIDATE**.
- Production fix: **NOT JUSTIFIED / NONE**.
- New regression test: **NOT ADDED** in this review.
- Runtime test execution: **NOT_RUN**; this review used GitHub source inspection only and had no local checkout/runtime to execute npm scripts.

### Next actions

1. Implement the narrow combined fixture by reusing the existing live-Core harness, only if the CPU hint-549 cancellation can be deterministically reached without destabilizing the current fixtures.
2. Run the focused test and then `npm run test:integration` under the repository's Node 24 + pinned OCGCore preparation workflow.
3. If Core re-offers the same UID and the adapter filters it, prove the resulting wrong choice/phase behavior and add the smallest targeted cleanup with controls.
4. If Core does not re-offer the UID, mark this candidate REFUTED for the tested path; retain production logic.
5. Keep CI evidence tied to the exact tested HEAD. CI #857/#858 do not validate this new test because it has not been added.

No production source, test source, or runtime behavior changed in this review. This section refines and extends §32; it does not close #29.


## 34. متابعة #29 — إعادة فحص إمكانية بناء اختبار CPU cancellation + leave/return — 2026-12-08

### تحقق حالة المستودع قبل المتابعة

- فرع التدقيق الحالي: `audit/engine-quality-roadmap-20261123`.
- HEAD قبل هذا التوثيق: `4fc4646077f234f4612dd80817ddc7b8acb7e2cb`.
- `main` بقي عند `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 ما زال Open / Draft / غير مدمج، ورأسه يطابق HEAD أعلاه.
- لا يوجد status/check مسجل على HEAD الحالي عند الفحص (`total_count=0`)، لذلك لا يُصنف ذلك كنجاح أو فشل CI.
- لا تتوفر في جلسة التنفيذ الحالية بيئة checkout وتشغيل npm أو واجهة dispatch لسير عمل GitHub Actions. لذلك لم يُنفذ أي اختبار محلي أو CI جديد في هذه الجولة.

### إعادة قراءة منطق الإنتاج — `src/ocgcore/duel.ts`

أُعيد فحص الحقول ومسار القرار، مع مطابقة مواضعها الفعلية:

1. `cancelledCpuAttacks` مجموعة UID خاصة بالمبارزة؛ و`pendingCancelledCpuAttack` قيمة مؤقتة لا تُضاف إلا بعد قبول Core للاستجابة التالية.
2. عند `next.retry` تُمسح القيمة المؤقتة، ولا تُضاف UID إلى المجموعة. هذا يمنع تثبيت إلغاء رفضه Core.
3. عند قبول BattleCmd attacker جديد، تُحذف UID الخاصة بذلك المهاجم من المجموعة. أما التنظيف العام للمجموعة فيحدث عند `M.NEW_TURN`.
4. في `SELECT_BATTLECMD`، يستعمل المحول `message.to_m2 || message.to_ep` كشرط لتصفية UID الملغاة؛ أي إن سلوك التصفية مرتبط بوجود مخرج قانوني من Battle Phase.
5. لا يظهر في مسار `M.MOVE` تنظيف مقابل للمجموعة. لكن ذلك وحده لا يثبت خطأً: Core قد لا يمنح البطاقة العائدة فرصة هجوم جديدة، أو قد يرسلها في BattleCmd دون مخرج مرحلة، وفي الحالتين لا يجوز استنتاج أن الاحتفاظ بالـUID غير صحيح.

### إعادة فحص اختبارات UID الموجودة

أعيدت قراءة الاختبارين كاملين في `tests/integration/ocgcore-runtime-gaps.test.ts`، وليس الاكتفاء بعناوينهما:

- اختبار MZONE → Hand → MZONE يبني ثلاث روابط حقيقية Pot of Greed / Book of Moon / Compulsory Evacuation Device، ويجعل Compulsory يعيد Battle Ox أثناء حل السلسلة. يتحقق من ترتيب MOVE، فقدان علاقة الهدف القديمة، UID نفسها، ورفض صفر.
- اختبار MZONE → face-down banished → MZONE يفحص أيضاً الحالة الوسيطة: البطاقة مخفية في REMOVED، لا تظهر في MZONE، ثم تعود بنفس UID؛ كما يفحص snapshots وCore removed rows.

هذه fixtures قوية لإعادة استخدام نمط Lua والـprojection audit، لكنها تنفذ الحركة خلال حل سلسلة موجودة. لا تحتوي على CPU attacker، ولا Hint 549، ولا مجموعة `cancelledCpuAttacks`، ولا تقرأ قائمة BattleCmd بعد الإلغاء. لذلك لا يمكن إعادة تسميتها أو احتسابها اختباراً للحالة المطلوبة.

### قرار التنفيذ في هذه الجولة

**لم أضف اختباراً مركباً غير قابل للتشغيل والتحقق، ولم أغيّر كود الإنتاج.** السبب ليس أن الحالة refuted؛ بل إن التسلسل المطلوب يحتاج أن يصل CPU فعلياً إلى إلغاء قانوني عند Hint 549، ثم تحدث حركة leave/return في الدور نفسه، ثم نقرأ من Core فرصة الهجوم اللاحقة. إعادة استخدام Lua fixture وحدها لا توفر هذا التسلسل تلقائياً؛ وحقن رسائل BattleCmd أو تعديل المجموعة مباشرة سيصنع اختباراً مصطنعاً لا يثبت سلوك Core.

التصنيف:
- Acceptance staging / RETRY cleanup: **SOURCE_REVIEW_PASS** (مراجعة مصدر، دون تشغيل جديد).
- UID continuity عبر Hand وface-down banish: **EXISTING_TEST_SOURCE_PASS** (الاختبارات موجودة، ولم تُشغّل في هذه الجولة).
- CPU hint-549 cancellation ثم leave/return ثم Core BattleCmd: **NOT_RUN / STATIC_ONLY CANDIDATE**.
- Production defect: **NOT_PROVEN**.
- Production/test code changes: **NONE**.
- New runtime test execution: **NOT_RUN**.

### الخطوة التالية المحددة

لا تُجرِ cleanup على كل MOVE ولا تمسح المجموعة عند عودة أي بطاقة. الخطوة الصحيحة هي إعداد fixture متكامل يحقق تسلسل CPU المذكور عبر تأثير حقيقي متاح في Battle Phase أو تأثير Lua اختباري لا يحقن رسائل Core، ثم تشغيله على pinned WASM. يجب تسجيل payload الأصلي لـ`SELECT_BATTLECMD` (attacks و`to_m2/to_ep`)، UID البطاقة قبل وبعد الحركة، استجابة المحول، وأي RETRY. إذا لم يعد Core يعرض البطاقة كمهاجم قانوني، تُرفض فرضية stale suppression لذلك السيناريو. إذا عرضها ثم حذفها المحول مع وجود مخرج مرحلة، يصبح لدينا دليل يسمح بإصلاح دقيق.

هذه متابعة توثيقية فقط؛ لا تغييرات على `main` أو PR merge أو runtime behavior.


## 35. إغلاق حالة الاختبار الأساسي لـMUST_ATTACK_MONSTER — Volcanic Doomfire — 2026-12-08

### تصحيح سجل المصفوفة

أثناء إعادة مطابقة مصفوفة §25 مع الاختبارات والـCI، تبيّن أن حالة **Pure target restriction** لم تعد NOT_RUN كما أوحى ملخص المتابعة؛ الاختبار موجود بالفعل في `tests/integration/ocgcore.test.ts` بالاسم:

`CPU obeys Volcanic Doomfire MUST_ATTACK_MONSTER legal-target restriction`

### ما يثبته الاختبار

- يحمّل سكربت Volcanic Doomfire من حزمة ProjectIgnis المثبتة، ويتحقق من وجوده في `bundle.scripts`.
- يشغّل OCGCore الحقيقي عبر `createCore({ sync: true })`.
- يضع Volcanic Doomfire وBlue-Eyes White Dragon على جهة CPU، وBattle Ox على جهة الخصم.
- يراقب رسالة `SELECT_BATTLECMD` الحقيقية، ويثبت أن Core يعرض Battle Ox كمهاجم CPU.
- يراقب Prompt الهدف عند Hint 549، ويثبت أن قائمة `message.selects` تحتوي Volcanic Doomfire وحده، ولا تحتوي Blue-Eyes.
- يثبت أن CPU يرسل استجابة `SELECT_CARD` باختيار الفهرس القانوني الوحيد، وأن الهجوم المنفذ هو Battle Ox → Volcanic Doomfire.
- يثبت عدم وجود أي استجابة مرفوضة.

### مطابقة التنفيذ مع CI

- الاختبار موجود في ملف الاختبارات الحالي، وبصمة الملف نفسها عند HEAD الخاص بـCI #857: `1731f7c647f7e382c17f3b722e63f063dde298e1`.
- أُعيد فحص سجل Job الفعلي لـCI #857، وظهر سطر نجاح الاختبار صراحة: `✔ CPU obeys Volcanic Doomfire MUST_ATTACK_MONSTER legal-target restriction`.
- CI #857: run ID `48020852189`, tested HEAD `427e7f9a1d5ea31bc88c927df847afa53212864e`, والـjob الذي نفذ OCGCore/duel integration tests انتهى بنجاح.
- هذا ليس استنتاجاً من وجود الاختبار في المصدر فقط؛ سجل الـrunner يثبت تنفيذه ونجاحه على HEAD المذكور.

### إعادة تصنيف المصفوفة

| الحالة | التصنيف |
|---|---|
| Pure target restriction — Volcanic Doomfire | **PASS — REAL OCGCore + CI #857** |
| CPU chooses only Core-provided restricted target | **PASS — REAL OCGCore + CI #857** |
| No rejected response in this fixture | **PASS — REAL OCGCore + CI #857** |
| Ordinary M2/EP exit control for Taunt (without generic MUST_ATTACK) | **NOT_RUN** |
| Target leaves before next Battle Command | **NOT_RUN** |
| Target leaves after attack declaration / replay rollback | **NOT_RUN** |
| Handler leaves and restriction expires | **NOT_RUN** |
| Multiple attackers / independent effect groups | **NOT_RUN** |
| Restricted-target RETRY / stale accepted context | **NOT_RUN** |
| No-target boundary with active restriction | **STATIC_ONLY / NOT_RUN** |

هذا النجاح لا يثبت كل حالات MUST_ATTACK_MONSTER ولا يبرر تغيير الإنتاج. وهو يثبت أن Core يطبق قيد الهدف في سيناريو Volcanic Doomfire المحدد، وأن CPU يختار من القائمة القانونية التي يعرضها Core.

### قرار التغيير

- لا تعديل إنتاجي؛ لا يوجد خلل مثبت في الحالة التي يغطيها الاختبار.
- لا اختبار مكرر؛ الاختبار الحالي وسجل CI يغطيان الحالة الأساسية.
- لا ادعاء بإغلاق مصفوفة الحركة/Replay/handler/no-target.
- يظل العمل التالي هو اختبار انتقال الهدف والـhandler وReplay وRETRY والحد الفاصل no-target باستخدام WASM الحقيقي، مع إضافة حالة Taunt للتحقق من عدم الخلط بين قيد الهدف وحده وبين MUST_ATTACK.



## 36. متابعة MUST_ATTACK_MONSTER — تدقيق Taunt وفصل قيد الهدف عن مخارج Battle Phase — 2026-12-08

### حالة الفرع والنطاق

- الفرع: `audit/engine-quality-roadmap-20261123`.
- HEAD الذي بدأت منه هذه المراجعة: `56cd631ccf6d1c3b33b5aca360a211f83abfc6ae`.
- آخر commit مصدر/اختبار في تاريخ الفرع قبل commits التوثيق اللاحقة: `d88971101c180122eb2ebf3b86f9abdbc829cbcf` (`test(fuzz): retain battle response and attacker field identity`).
- `main` لم يتغير: `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 ما زال Open / Draft / Not merged.
- فحص تشغيلات push المرتبطة مباشرة بـHEAD التوثيق `56cd631...` أعاد قائمة فارغة؛ لا توجد نتيجة CI جديدة على هذا الرأس.
- المراجعة تمت عبر GitHub source inspection. لا checkout محلي ولا تشغيل npm في هذه الجولة؛ لذلك لا ندعي تنفيذ اختبار جديد.

### البحث عن اختبار Taunt الموجود

أعيد البحث في كامل:
- `tests/integration/ocgcore.test.ts`
- `tests/integration/ocgcore-runtime-gaps.test.ts`

النتيجة:
- يوجد اختبار `CPU obeys Volcanic Doomfire MUST_ATTACK_MONSTER legal-target restriction` فقط ضمن التغطية المباشرة التي عُثر عليها لقيد MUST_ATTACK_MONSTER.
- لم يُعثر على اختبار باسم Taunt أو passcode `90740329` في هذين الملفين.
- لم يُعثر على fixture يغطي Taunt مع خصمين محتملين ثم يثبت استمرار مخارج M2 وEP.
- لا يجوز اعتبار اختبار Doomfire بديلاً: Doomfire يطبّق MUST_ATTACK العام مع MUST_ATTACK_MONSTER، بينما Taunt يطبق قيد MUST_ATTACK_MONSTER وحده. اختلاف الأثرين هو جوهر حالة الاختبار.

### مطابقة منطق المحول

في `src/ocgcore/duel.ts`:
- عند بناء خيارات الهجوم، يقرأ المحول `message.to_m2 || message.to_ep` في `phaseExitAvailable`.
- عندما تكون مخارج المرحلة متاحة، تُستبعد UID الموجودة في `cancelledCpuAttacks` وتُستبعد خيارات الأهداف ذات التقييم غير الموجب.
- عندما لا يكون أي مخرج مرحلة متاحاً، يسمح المحول بخيارات الأهداف حتى لو كان تقييمها الاستراتيجي غير موجب، كي لا يرفض هجوماً إلزامياً.
- إذا لم ينتج أي خيار هجوم، يختار المحول M2 إن كان `to_m2` صحيحاً، وإلا EP إن كان `to_ep` صحيحاً.
- في فرع Hint 549، لا يرسل CPU إلغاء اختيار الهدف إلا إذا كانت الرسالة قابلة للإلغاء وكان `cpuAttackCanCancel` صحيحاً؛ وإلا يختار أفضل هدف من القائمة التي قدمها Core.

هذه قراءة للمحول وليست إثباتاً أن Core يرسل القيم المتوقعة مع Taunt. المطلوب أن يثبت اختبار Taunt نفسه من رسائل Core الحية: وجود قيد الهدف في SELECT_CARD، مع بقاء `to_m2` و/أو `to_ep` متاحين حيث تسمح قواعد البطاقة/الحالة.

### مصفوفة التغطية بعد هذه الجولة

| الحالة | التصنيف |
|---|---|
| Doomfire restricted target list + CPU legal response | **PASS — REAL OCGCore / CI #857** |
| Taunt pure target restriction | **NOT_RUN** |
| Taunt ordinary M2/EP exit control | **NOT_RUN** |
| Target leaves before next BattleCmd | **NOT_RUN** |
| Target leaves after attack declaration / replay rollback | **NOT_RUN** |
| Handler/attacker leaves and restriction expires | **NOT_RUN** |
| Multiple attackers / independent effect groups | **NOT_RUN** |
| Restricted-target RETRY and accepted-context preservation | **NOT_RUN** |
| No-target boundary with active restriction | **STATIC_ONLY / NOT_RUN** |
| cancelledCpuAttacks same-turn leave/return | **STATIC_ONLY / CANDIDATE** |

### القرار

- لم يُضف اختبار Taunt غير منفذ؛ لا تتوفر هنا بيئة Node 24 + pinned OCGCore لتشغيله والتحقق منه.
- لم يتغير `src/ocgcore/duel.ts` أو أي ملف اختبار.
- لم يُجرَ cleanup لمجموعة `cancelledCpuAttacks` عند MOVE؛ لا يوجد دليل runtime يبرر ذلك.
- لا نغلق Taunt أو انتقال الهدف أو replay أو handler removal بناءً على static inspection.
- الاختبار التالي المحدد: fixture منفصل لـTaunt يلتقط رسائل Core الفعلية، يثبت قائمة الأهداف المقيدة، ثم يثبت `to_m2` و`to_ep` واستجابة CPU المقبولة. بعده تُبنى fixtures مستقلة لانتقال الهدف والـhandler والـreplay والـRETRY.

هذا القسم متابعة مصدرية فقط. لا تغيير إنتاجي أو اختبار جديد أو CI جديد، ولا تغيير على `main` أو دمج PR.


## 37. CI #866 — Full quality-gate success on current documentation HEAD (2026-12-08)

Workflow: Engine and Data Quality Gates
Run: #866
Run ID: 48034449099
URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48034449099
Branch: audit/engine-quality-roadmap-20261123
Head: 353a7024ad3303891523a3da99a60af07147cb71
Conclusion: SUCCESS
Environment: GitHub Actions, Node.js 24, pinned Project Ignis OCGCore data, Playwright/Chromium.

All job steps completed successfully:
- Node 24 setup, locked dependency install, and pinned OCGCore data preparation.
- Unit tests.
- Project self-check.
- OCGCore and duel integration tests.
- Seeded OCGCore prompt/response fuzz gate.
- Hard-vs-Normal OCGCore CPU benchmark.
- Production bundle build.
- Playwright and Chromium installation.
- Phaser Deck-top browser regression.
- Real Phaser card-image loader browser regression.
- Local Worker Relay / Trystero WebRTC / PrivateRoom / Lockstep integration.
- Card/script/image/Arabic coverage manifest generation.
- OCGCore message and prompt matrix generation.
- Card coverage artifact upload.

Artifact:
- Name: card-coverage-manifest
- ID: 16156666720
- Size: 911,277 bytes
- SHA-256: 73755a294e1e9195b985f6cc895a79814f07676473b07ecf2821ba58eacd8a1d
- Expires: 2026-12-22T10:01:03Z
- The artifact was generated and uploaded. Its metadata alone does not establish that every card, image, or effect has been behaviorally validated.

Interpretation:
- This is the first full quality-gate SUCCESS recorded after the previously cancelled #835/#836 runs and the earlier full baseline #857/#858.
- The run is on documentation-only commit 353a7024. The latest source/test commit remains d88971101c180122eb2ebf3b86f9abdbc829cbcf; the docs-only ancestry does not change source/test content.
- CI success proves the configured automated gates passed. It does not close the remaining audit matrix: Taunt-only MUST_ATTACK_MONSTER, target movement/replay/RETRY edge cases, cancelledCpuAttacks leave/return, SELECT_SUM differential behavior, full ANNOUNCE_CARD opcode parity, all review_required message/UI paths, public NAT/TURN, production external services, Android/APK, offline cold start, and image rights remain separate.
- CI #866 is the current full-gate evidence; earlier cancelled runs remain in the history and are not rewritten as successes.

Repository state checked with this run:
- Branch HEAD: 353a7024ad3303891523a3da99a60af07147cb71.
- main HEAD: dea523b07dc69c222358606f8c5887d98094d956 (unchanged).
- PR #2: Open / Draft / Not merged.
- No source code changed in this CI/documentation reconciliation; no production deployment or merge.


## 38. Artifact deep review + Taunt test inventory + CI #868 live state (2026-12-08)

### CI #868 live snapshot

- Run ID: `48035547834`
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48035547834
- HEAD: `1883118f1a8542c1e62dabc39672c631556519a3`
- Snapshot: 2026-12-08 10:07 UTC
- Run status: **IN_PROGRESS**, conclusion is null. Do not call it SUCCESS or FAIL.
- PASS so far: Node 24 setup, locked dependency installation, pinned Project Ignis OCGCore preparation, unit tests, project self-check, OCGCore/duel integration, seeded prompt/response Fuzz, CPU benchmark, production build, Playwright/Chromium installation, Phaser Deck-top browser regression, and real card-image loader browser regression.
- Active at snapshot: local Worker Relay / Trystero WebRTC / PrivateRoom / Lockstep integration.
- Pending at snapshot: card/script/image/Arabic coverage manifest generation, OCGCore message matrix generation, and artifact upload.
- Running job logs were unavailable through GitHub (404 BlobNotFound while the job was active); step state was read from the Actions run/job API.
- This run was not restarted by the documentation update below: the update commit uses `[skip ci]`, so no new workflow run is requested. The existing run remains on its original HEAD; all source/test files are unchanged.

### Deep review of CI #866 artifact

Downloaded and inspected artifact `card-coverage-manifest` from CI #866:
- Artifact ID: `16156666720`
- ZIP size: `911,277 bytes`
- ZIP contents include card coverage JSON/Markdown, OCGCore message matrix JSON/Markdown, OCGCore Fuzz report, CPU benchmark, spectator boundary/memory reports, Deck-top and card-image browser evidence, and Worker Relay integration report.
- The artifact is generated at 2026-12-08 10:01 UTC. This is a review of the artifact already generated by CI #866, not a new test execution.

Fuzz report facts:
- 100 requested / 100 run / 100 completed; 0 incomplete.
- 71,639 prompts, 71,639 submitted responses and decision packets; 0 rejected responses, 0 unanswered prompts, 0 fuzz guard surrenders.
- 0 BattleCmd no-progress duels; maximum identical BattleCmd prompts = 1.
- 71,739 field snapshots and chain snapshot checks.
- 7,012 Core/projected chain links checked; 7,040 projected chain-history links checked; 0 chain snapshot mismatches (28 raw-count differences were recorded separately and did not produce a normalized mismatch).
- 7,247 UID move identity checks; 0 mismatches.
- 2,948,806 projected cards checked; 0 field-state mismatches.
- 651 unique raw observed card codes.

Card-manifest/Fuzz reconciliation:
- Manifest summary reports 648 records with `ocgcore_fuzz_observed=true`.
- Those 648 records collapse to 645 unique passcodes because three passcodes are each represented by duplicate catalog records.
- Fuzz reports 651 unique raw observed codes. Six raw codes are not represented as passcodes in the current manifest: `29843092`, `29843093`, `29843094`, `73915053`, `73915054`, `73915055`.
- All 648 marked manifest records have their passcodes present in the raw Fuzz set. Thus this is not evidence of missing observed catalog cards; it is a scope/identity mismatch between raw Core-observed codes and manifest card records.
- The six unmatched codes remain **UNCLASSIFIED / NOT_PROVEN_DEFECT**. They may be generated token/internal codes or catalog omissions; do not guess. Next diagnostic must trace where those codes are introduced in the Fuzz trace/Core messages and compare them with the pinned CDB/token records before changing manifest logic or card data.

Chain-session boundary:
- 2,277 chain sessions started and 2,270 ended with CHAIN_END before duel finish.
- Seven did not receive CHAIN_END before the duel finished; all seven are recorded after terminal WIN, with zero cases after other termination.
- This is currently **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**. The field/chain snapshot gates had zero mismatches. Do not add synthetic CHAIN_END or alter projection state without a reproducing runtime failure.

CPU benchmark from the same artifact:
- 100/100 duels completed, 0 failed, 0 draws, 0 rejected responses, 50/50 mirrored pairs valid.
- Hard: 79 wins / 21 losses; Normal: 21 wins / 79 losses. This demonstrates the configured one-ply heuristic distinction only; the report explicitly says tree_search=false and is not proof of global optimal play.

### Broader Taunt test inventory

Read the current branch versions of:
- `tests/integration/ocgcore.test.ts`
- `tests/integration/ocgcore-runtime-gaps.test.ts`
- `tests/integration/cpu.test.ts`
- `tests/engine/cpuPolicy.test.ts`
- `tests/engine/duelRevision.test.ts`
- `tests/engine/ocgcoreRuntimeIdentity.test.ts`

No occurrence of Taunt or passcode `90740329` was found in these files. The real-Core Doomfire test remains present in `tests/integration/ocgcore.test.ts`; it is not a substitute because Doomfire combines MUST_ATTACK with MUST_ATTACK_MONSTER, whereas Taunt exercises MUST_ATTACK_MONSTER alone. This is a bounded source inventory, not a claim that every file in the repository has been exhaustively searched.

### Decisions / next work

1. Do not change production attack policy based on the artifact mismatch or chain terminal boundary.
2. Build and run a Taunt-only fixture on pinned OCGCore WASM, recording actual SELECT_BATTLECMD flags, SELECT_CARD legal target list, accepted response, attack event, and rejects. Add M2/EP controls separately from target restriction.
3. Then test target leaves before the next BattleCmd, target leaves after declaration/replay rollback, effect handler/attacker leaves, multiple attackers/effect groups, and restricted-target RETRY.
4. Continue `cancelledCpuAttacks` same-turn leave/return investigation only with an actual Core sequence; no cleanup on MOVE/REMOVE_CARDS is justified yet.
5. Trace the six unmatched raw codes to token/internal identity sources before deciding whether the manifest or Fuzz observer needs adjustment.

### Git safety

- Branch HEAD before this documentation commit: `1883118f1a8542c1e62dabc39672c631556519a3`.
- `main`: `dea523b07dc69c222358606f8c5887d98094d956`, unchanged.
- PR #2: Open / Draft / Not merged.
- No source/test changes, no merge, no Production deployment.


## 39. CI #868 — full quality-gate SUCCESS and artifact verification (2026-12-08)

Workflow run:
- Run number: **#868**
- Run ID: `48035547834`
- URL: https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48035547834
- Branch: `audit/engine-quality-roadmap-20261123`
- Tested HEAD: `1883118f1a8542c1e62dabc39672c631556519a3`
- Conclusion: **SUCCESS**
- Job ID: `147371409839`
- Every configured step completed successfully.

Completed gates:
1. Node.js 24 setup.
2. Locked dependency installation.
3. Pinned Project Ignis OCGCore data preparation.
4. Unit tests.
5. Project self-check.
6. OCGCore and duel integration tests.
7. Seeded OCGCore prompt/response Fuzz.
8. Hard-vs-Normal OCGCore CPU benchmark.
9. Production bundle build.
10. Playwright and Chromium installation.
11. Phaser Deck-top browser regression.
12. Real Phaser card-image loader browser regression.
13. Local Worker Relay / Trystero WebRTC / PrivateRoom / Lockstep integration.
14. Card/script/image/Arabic coverage manifest generation.
15. OCGCore message and prompt matrix generation.
16. Artifact upload and job cleanup.

Artifact from #868:
- Name: `card-coverage-manifest`
- ID: `16155593204`
- Size: `911,350 bytes`
- SHA-256: `fbbab0c744179a88b867d5b93743a5508596900eb21d97799de64d98e175f635`
- Created: `2026-12-08T10:08:05Z`
- Expires: `2026-12-22T10:08:04Z`
- The artifact ZIP was downloaded and inspected. Its Fuzz, card manifest, CPU benchmark and OCGCore message matrix values match the #866 report; benchmark timings differ slightly as expected between runs.

Additional artifact checks:
- Worker Relay integration report: **39/39 checks passed**, with no failed checks. It covers local Wrangler/workerd, Durable Object fan-out, Nostr ephemeral event handling, Trystero WebRTC peer discovery/data channel, PrivateRoom hello/ready/start/ack, Lockstep decisions, mirrored real OCGCore WASM state, peer departure, fresh-room isolation, and fail-closed abort paths. This is local integration evidence, not proof of public production NAT/TURN/provider behavior.
- Deck-top browser report: **12/12 scenarios passed**. It exercises the real Vite/Phaser app and Phaser DuelScene with projected Deck-top markers; it does not replace a live Core trace for every Deck-top transition.
- Card-image browser report: **9/9 scenarios passed** using the real Phaser TextureManager and production setCardTexture/loadCard path. CORS success/rejection, 404, timeout, reassignment race, and destroyed GameObject cases passed. The image bytes are deterministic PNG fixtures, so this does not prove external image provider availability, real card-art correctness, or licensing.

CI interpretation:
- CI #868 is the latest full quality-gate SUCCESS and supersedes the earlier #866 full-gate run as the most recent evidence.
- CI #868 ran on `1883118f1a8542c1e62dabc39672c631556519a3`. The later documentation-only commits `2e0756c22f4643be946bca54034e3e51ffc3313e` and `722003ff4abe75272a2992dad464a6d8d3c57b76` did not alter source/test files and were created with `[skip ci]`; do not claim CI executed on those documentation commits.
- The earlier #867 run was cancelled when #868 superseded it on the same branch; it is not a test failure.
- The audit findings and open cases in §38 remain open; a green global gate does not substitute for the Taunt-only, target-transition, SELECT_SUM differential, ANNOUNCE_CARD opcode parity, or cancelledCpuAttacks leave/return fixtures.

Repository state after documentation:
- Branch HEAD: `722003ff4abe75272a2992dad464a6d8d3c57b76`.
- Latest source/test commit remains: `d88971101c180122eb2ebf3b86f9abdbc829cbcf`.
- `main`: `dea523b07dc69c222358606f8c5887d98094d956`, unchanged.
- PR #2: Open / Draft / Not merged.
- No source/test change, merge, or Production deployment.


## 40. Final repository verification after CI #868 documentation

Verified after the #868 artifact review and both audit-file updates:
- Branch: `audit/engine-quality-roadmap-20261123`
- Branch HEAD at verification: `4ddbe47c48d3a5673c4eed495ca77e9ab4c2b327`
- `main`: `dea523b07dc69c222358606f8c5887d98094d956` (unchanged)
- PR #2: Open / Draft / Not merged.
- CI #868: completed SUCCESS on tested source/docs HEAD `1883118f1a8542c1e62dabc39672c631556519a3`.
- The current audit commits after #868 are documentation-only and use `[skip ci]`; no source or test file changed.
- Latest source/test commit remains `d88971101c180122eb2ebf3b86f9abdbc829cbcf`.
- No merge, Production deployment, or main-branch modification.


## 41. Follow-up source audit: cancelledCpuAttacks lifecycle and Taunt fixture readiness (2026-12-08)

### Repository state checked

- Audited branch: `audit/engine-quality-roadmap-20261123`.
- HEAD before this documentation update: `51809179b5a194bbfdc322cc2f7112dc352ee53e`.
- Latest source/test commit remains `d88971101c180122eb2ebf3b86f9abdbc829cbcf`; the inspected changes below are source reading only.
- Latest full quality gate remains CI #868, SUCCESS on `1883118f1a8542c1e62dabc39672c631556519a3`. The current docs-only HEAD is not that tested HEAD.
- Current recent-run listing contains #868 SUCCESS and #867 CANCELLED (superseded), with no newer run. #868 remains the latest full-gate success.

### Exact lifecycle found in src/ocgcore/duel.ts

- `cancelledCpuAttacks` is a `Set<number>` keyed by projected card UID (field declaration near line 119).
- The set is cleared on `M.NEW_TURN` (near line 613), not on each phase transition.
- In CPU `SELECT_BATTLECMD`, an attacker is filtered only when Core also offers a legal phase exit (`to_m2 || to_ep`) and its UID is in the set (near lines 1361–1365). Thus the filter is intentionally conditional; it does not suppress a mandatory attack when there is no phase exit.
- At the attack-target selection prompt with hint `549n`, the adapter stages `pendingCancelledCpuAttack = attacker.uid` and returns a null-index SELECT_CARD only when the best target score is non-positive, Core marks the prompt cancellable, and `cpuAttackCanCancel` is true (near lines 1408–1418).
- The staged UID is committed to the set only in the accepted-response path (near lines 1657–1661). Retry clears staged state (near lines 1652–1656); if network exchange replaces the proposed cancel with a different final response, the staged UID is discarded (near lines 1717–1721).
- An accepted selection of an attacker removes that attacker's UID from the set (near lines 1666–1674).
- `M.MOVE` resolves the existing projected card through its source location and reuses that card object (near lines 683–690); therefore ordinary movement can preserve its UID.
- `M.REMOVE_CARDS` is a separate removal path (near line 645 onward) and removes projected identity from the UID lookup. The cancelled-attack set is not visibly cleared there. This alone does not prove a stale-UID defect: the card may be permanently removed, or Core may not offer it again after any move/return sequence.

### Classification

**STATIC_ONLY — hypothesis remains unproven; no production patch.** The source confirms a same-turn UID can survive a MOVE and that the cancellation set is turn-scoped. It does not establish that pinned OCGCore will re-offer a moved-and-returned card in its attack list. Clearing the set on every MOVE could permit a second attack that Core intended to suppress; deleting on REMOVE_CARDS is also unjustified without proving a return path and Core prompt sequence.

Required pinned-WASM fixture remains:
1. Reach a real hint-549 target prompt and accept the CPU cancel.
2. Record the Core response acceptance and the UID stored by the adapter.
3. Move that same card out and back in the same turn, preserving or explicitly re-resolving its Core identity.
4. Capture the next raw Core SELECT_BATTLECMD attack list and phase-exit flags.
5. Compare raw Core offers with adapter-filtered offers and assert the actual response is accepted with zero rejects.
6. Controls: cancel without leaving; leave without returning; return after a new turn; and a Core prompt in which the card is not re-offered.

Only if Core re-offers the UID and the adapter alone suppresses it is there evidence for a production bug. If Core does not re-offer it, the stale-set theory is refuted for that scenario.

### Taunt / MUST_ATTACK_MONSTER readiness

The six previously inventoried test files were re-read at the current branch revision. The bounded inventory still contains no Taunt name or passcode `90740329`; the Doomfire integration case remains non-equivalent because it combines MUST_ATTACK with MUST_ATTACK_MONSTER. The Taunt-only fixture is still **NOT_RUN**. Required evidence remains raw Core attack flags, restricted target locations, response acceptance, emitted attack event and rejected-response count, plus separate M2 and EP controls.

### Validation and safety

- Source inspection: **PASS** for the lifecycle facts listed above (static source evidence only).
- Pinned OCGCore runtime reproduction: **NOT_RUN** in this round; no local checkout/runtime execution was available.
- Production code or tests changed: **NO**.
- No source/test commit, no merge, no Production deployment, and no change to `main`.

### Next execution order

1. Implement the Taunt-only fixture in the integration test suite and run it against the pinned OCGCore WASM bundle; do not mock prompt/response messages.
2. Use the same test harness to cover target departure before the next BattleCmd, replay rollback after attack declaration, handler/attacker removal, multiple attackers/effect groups, and restricted-target RETRY.
3. Build the `cancelledCpuAttacks` leave/return fixture and decide from raw Core offers whether the adapter filter is stale.
4. Continue SELECT_SUM differential cases (zero values, mandatory selection, select_max and Core ordering), then ANNOUNCE_CARD opcode parity and the six unmatched Fuzz codes.

This section is a documentation-only continuation. It does not close any runtime issue and does not change the latest tested source revision.


## 42. Taunt original-script verification and pinned-Core integration fixture added (2026-12-08)

### Exact upstream script verified at the project's pinned revision

The project pins ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6` in `scripts/prepare-ocgcore.mjs`. The canonical script was located in that exact revision at `official/c90740329.lua` (blob `45c066719078e2a2f68ff346aeb320d43ac55f37`) and read directly. It confirms:

- Taunt's activation condition is the opponent's turn and `PHASE_MAIN1`.
- It targets one face-up monster controlled by the activating player.
- On resolution it registers a field effect with `EFFECT_MUST_ATTACK_MONSTER` and target range `(0, LOCATION_MZONE)`, so the restriction applies to the opponent's monsters.
- Its value function compares each attacking monster's `GetRealFieldID()` with the selected target's real field ID.
- The effect resets at `PHASE_END`.

This is the exact script revision consumed by the project's pinned OCGCore data preparation, not an inferred card-text implementation. The external repository itself was not modified.

### Test added

Added a real-Core integration test to `tests/integration/ocgcore.test.ts`:

`Taunt enforces its original MUST_ATTACK_MONSTER target restriction in pinned OCGCore`

The final fixture:
- Loads the pinned original Taunt Lua script and asserts it contains both `EFFECT_MUST_ATTACK_MONSTER` and `GetRealFieldID()`.
- Sets Taunt for the human player, targets face-up Marshmallon, and places Blue-Eyes White Dragon as a decoy.
- Gives the CPU Battle Ox and Dark Elf as attackers. Both are stronger than Marshmallon; Marshmallon's original pinned script registers `EFFECT_INDESTRUCTABLE_BATTLE`, so it survives both attacks.
- Activates Taunt through the actual human chain prompt during the CPU Main Phase 1 and chooses Marshmallon through the real target-selection prompt.
- Captures raw CPU SELECT_BATTLECMD attacker lists, hint-549 SELECT_CARD legal target lists and responses, public attack events, and OCGCore rejects.
- Asserts the Core-provided restricted target list contains only Marshmallon, the adapter responds with the sole Core-provided index, both CPU attackers attack Marshmallon, Marshmallon remains on the field, and no response is rejected.

The target was changed from Blue-Eyes to Marshmallon after inspecting the adapter's `battleScore`: a stronger target could cause the CPU policy to cancel a losing attack when Core allows phase exit, confounding the test of Core's mandatory-target rule. The final target/attacker arrangement keeps each attack strategically positive and keeps the target available for the second attacker. The original Marshmallon script at the same pinned revision was checked: `official/c31305911.lua`, blob `89330a3537a3884ed4ae60662a1560d1ccdfd7e0`; its battle-indestructibility applies face-up, while its unrelated 1000-damage trigger requires it to be face-down.

The test is not a mocked message sequence. It runs through `OcgDuel.run` and the pinned `ocgcore-wasm` runtime in CI.

### Validation status

- Exact pinned upstream Taunt script lookup/read: **PASS (SOURCE EVIDENCE)**.
- Exact pinned Marshmallon survival-control script lookup/read: **PASS (SOURCE EVIDENCE)**.
- Test source added: **PASS (COMMITTED)**.
- Local execution in this environment: **NOT_RUN** (no local checkout/Node runtime available).
- CI #869 (run ID `48040164418`) on first test commit `e2d2d19a6ff0e2c76aaa1da1ebdbb279c4b0637f`: **CANCELLED** when the follow-up commit superseded it.
- CI #870 (run ID `48040184421`) on intermediate fixture commit `c118bb9b52813760d3cbbb6b7b6481d8b3f58edb`: **CANCELLED** during the integration step when the final fixture refinement superseded it. Neither cancellation is a test failure or a pass.
- Final fixture commit: `8009f75097ae02448a86ba94b0e84a1ded58099a`.
- CI #871 (run ID `48040439764`) on final fixture commit `8009f75097ae02448a86ba94b0e84a1ded58099a`: **FULL WORKFLOW SUCCESS**. All configured gates passed: Node 24, npm ci, pinned OCGCore preparation, unit tests, project self-check, OCGCore/duel integration (including the new Taunt test), 100-match seeded OCGCore Fuzz, CPU benchmark, production build, Playwright/Chromium install, Phaser Deck-top browser regression, Phaser card-image loader regression, Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, card coverage manifest generation, OCGCore message matrix generation, artifact upload and cleanup.
- Fuzz #871: 100/100 completed, 0 incomplete, 0 rejected responses, 0 unanswered prompts, 0 fuzz guard surrenders, 0 BattleCmd no-progress duels, max identical BattleCmd prompts 1; 71,639 prompts/responses/decision packets; 71,739 field/chain snapshot checks; 0 normalized chain snapshot mismatches; 7,247 UID move identity checks with 0 mismatches; 2,948,806 projected cards checked with 0 field-state mismatches; 651 unique raw observed card codes. Seven chain sessions lacked CHAIN_END before duel finish, all seven after terminal WIN and none after another termination; retain **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**.
- CPU benchmark #871: 100/100 completed, 0 failed, 0 draws, 0 rejected responses, 50/50 mirrored pairs valid; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses. It remains a one-ply heuristic comparison with zero vs +/-120 judgement noise, not evidence of deeper search or optimal play.
- Browser artifact checks: Deck-top **12/12 PASS**; card-image loader **9/9 PASS**. Worker Relay report **39/39 PASS**, including real local WebRTC peer discovery/data channels, PrivateRoom handshake, Lockstep, real OCGCore WASM peer parity (525 ordered decision packets per peer), peer departure and fail-closed behavior. These are local integration results, not proof of public production NAT/TURN/provider availability.
- Artifact `card-coverage-manifest`: ID `16159700025`, size `911,333 bytes`, SHA-256 `a3493159f858c3a89a37e98ba01341d848c7921c955869afae6d62cf4f727b2c`, created `2026-12-08T10:36:14Z`, expires `2026-12-22T10:36:13Z`. Downloaded and inspected.
- #871 message matrix: 94 message types, 21 prompt cases, 57 duel-update cases, 13 answer branches, 2 session-result-handled, 2 other runtime references, 67 with test references, and 15 still review_required (same list as #868).
- Card coverage metrics remain: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime cards + 37 tokens; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 16 name-only CDB candidates; 9 CDB missing/unavailable; 2,537 direct Lua scripts; 610 normal monsters and 36 tokens requiring no per-card script; 16 unverified name-only Lua candidates; 775 source image references but 0 runtime art refs and only 3 local image matches; external resolver configured for 3,201; Arabic name/text for 3,190 with 11 passcodes missing and 7 records without passcodes; 1,115 smoke-exercised; 648 manifest records marked OCGCore-fuzz-observed (645 unique passcodes), while Fuzz still reports 651 raw codes and the six unmatched raw codes remain unclassified.
- CI #871 is the full-gate success on the test commit; subsequent docs-only skip-ci updates do not change source/test and were not re-tested by #871.
- No production code changed; only the integration test was added/refined.

### Git safety

- Test commits: `e2d2d19a6ff0e2c76aaa1da1ebdbb279c4b0637f`, `c118bb9b52813760d3cbbb6b7b6481d8b3f58edb`, final `8009f75097ae02448a86ba94b0e84a1ded58099a`.
- Documentation-only follow-ups use `[skip ci]`; they do not imply new test execution.
- No main-branch modification, PR merge, or Production deployment.

### Next

1. Add separate M2/EP exit controls and verify Core's phase-exit flags for Taunt without assuming they behave like generic MUST_ATTACK.
2. Test target departure before the next BattleCmd, target departure after attack declaration/replay rollback, effect-handler removal, attacker removal, multiple effect groups and restricted-target RETRY.
3. Build the `cancelledCpuAttacks` same-turn leave/return fixture and compare raw Core attack offers with adapter filtering.
4. Expand SELECT_SUM beyond Puppet Magic's ordinary exact-Level case: pinned ritual scripts using `Card.GetRitualLevel`, dual packed values, `selects_must`, `select_max`, zero-value boundaries and Core ordering.
5. Continue ANNOUNCE_CARD opcode parity and classify the six raw Fuzz codes not represented as manifest passcodes.

Taunt-only runtime coverage is **PASS in CI #871 integration**. The full CI #871 workflow is also **SUCCESS**. Broader MUST_ATTACK_MONSTER transition coverage remains open.



### §42 addendum — Marshmallon control is also pinned-source grounded

The final fixture uses Marshmallon as the selected target, not as a made-up test stub. Its canonical script was checked in the same pinned ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`: `official/c31305911.lua`, blob `89330a3537a3884ed4ae60662a1560d1ccdfd7e0`. The original script registers `EFFECT_INDESTRUCTABLE_BATTLE` with value 1, so a face-up Marshmallon remains on the field after battle. Its 1000-damage trigger condition explicitly requires Marshmallon to be face-down, so the face-up target in this fixture does not introduce that unrelated damage effect. This confirms the target-survival control is grounded in the same pinned source revision. Runtime survival is still asserted by the new integration test and remains pending CI #871.


### §42 addendum — exact pinned Core source explains Taunt phase-exit flags

The installed engine is `ocgcore-wasm@0.1.6` (exact version in `package-lock.json`). Its upstream wrapper release commit is `a4f6cf65a20298f55e3df2028da7ff2f09af6d96`; that tree pins the `edo9300/ygopro-core` submodule to commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`. The exact pinned `processor.cpp` blob is `ab8a51dd1eaf396c649b2c4c94cef555b34f33c9`.

In the pinned Core's BattleCmd phase-exit calculation (processor.cpp around lines 1864–1869), `to_m2` and `to_ep` are suppressed by the generic `EFFECT_MUST_ATTACK` attacker list (and `to_m2` separately by `EFFECT_CANNOT_M2`); `EFFECT_MUST_ATTACK_MONSTER` is not included in that phase-exit suppression. The existing Doomfire integration test already asserts `to_m2=false` and `to_ep=false` because Doomfire combines generic MUST_ATTACK with MUST_ATTACK_MONSTER. Taunt alone should therefore expose both exits as true, while still restricting any attack target to its selected monster.

Added two explicit assertions to the Taunt fixture for `to_m2=true` and `to_ep=true`, making this distinction an executable real-Core control rather than only captured metadata. Test commit: `d68ecea9ea3a428e2f31243d8e1ecbd65cc96bbf`. CI #872 (run ID `48041966853`) has now passed Unit tests, project self-check, and OCGCore/duel integration (step 8), so both new phase-exit assertions are **PASS in pinned-Core runtime**. At the latest poll, seeded OCGCore Fuzz was **IN_PROGRESS**; later workflow gates were still pending. No production code changed.


## 43. Taunt phase-exit flag assertions and CI #872 full success (2026-12-08)

### Source-level confirmation tied to the exact installed Core

The project lockfile installs `ocgcore-wasm@0.1.6`. Its wrapper release commit `a4f6cf65a20298f55e3df2028da7ff2f09af6d96` pins `edo9300/ygopro-core` submodule commit `baa3881d0bae48e9994f915f5c931be53c1ba8ef`; the exact `processor.cpp` blob is `ab8a51dd1eaf396c649b2c4c94cef555b34f33c9`. In the pinned BattleCmd phase-exit calculation (around lines 1864–1869), generic `EFFECT_MUST_ATTACK` suppresses M2 and EP; `EFFECT_CANNOT_M2` independently suppresses M2. `EFFECT_MUST_ATTACK_MONSTER` is not in that generic MUST_ATTACK list.

### New executable assertions

Added to the Taunt real-Core fixture:
- `to_m2 === true` for Taunt-only `MUST_ATTACK_MONSTER`.
- `to_ep === true` for Taunt-only `MUST_ATTACK_MONSTER`.

This is intentionally contrasted with the existing Volcanic Doomfire integration test, which asserts both flags false because Doomfire combines `MUST_ATTACK` and `MUST_ATTACK_MONSTER`. The test now verifies target restriction and phase-exit semantics independently; no production code changed.

### CI #872 — FULL WORKFLOW SUCCESS

- Run number: **#872**.
- Run ID: `48041966853`.
- Tested source/test HEAD: `d68ecea9ea3a428e2f31243d8e1ecbd65cc96bbf`.
- Conclusion: **SUCCESS**; all configured gates passed, including unit, self-check, OCGCore/duel integration, 100-duel Fuzz, CPU benchmark, production build, both Phaser browser regressions, Worker Relay/Trystero/PrivateRoom/Lockstep, coverage manifest, message matrix, artifact upload and cleanup.
- Unit tests: **867/867 PASS**.
- OCGCore/duel integration: **157/157 PASS**. Taunt test line: `Taunt enforces its original MUST_ATTACK_MONSTER target restriction in pinned OCGCore` — PASS (108.878 ms). The new `to_m2=true` and `to_ep=true` assertions passed in that run.

### Artifact #872

- Name: `card-coverage-manifest`.
- ID: `16158149493`.
- Size: `911,284 bytes`.
- SHA-256: `25db55bc0b42336e86869f666f58c632e7def1929e799fe337addb88918b8254`.
- Created: `2026-12-08T10:43:23Z`; expires: `2026-12-22T10:43:23Z`.
- Downloaded and inspected.

### Artifact regression comparison

- Fuzz: 100/100 completed, 0 incomplete, 0 rejected, 0 unanswered, 0 fuzz-guard surrender, 0 BattleCmd no-progress, max identical BattleCmd prompts 1; 71,639 prompts/responses/decision packets; 71,739 field/chain snapshots; 0 normalized chain mismatches; 7,247 UID move checks / 0 mismatch; 2,948,806 projected cards / 0 field-state mismatch; 651 raw observed codes.
- Seven chain sessions without CHAIN_END before duel finish; all seven after terminal WIN, none after other termination. Keep **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**.
- CPU benchmark: 100/100 complete, 0 failed, 0 draws, 0 rejected, 50/50 mirrored pairs; Hard 79 wins / Normal 21 wins. One-ply heuristic comparison only.
- Deck-top browser **12/12 PASS**; card-image loader **9/9 PASS**; Worker Relay **39/39 PASS**.
- Card manifest and OCG message matrix remain numerically unchanged from #871: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime cards + 37 tokens; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 9 missing/unavailable CDB rows; 2,537 direct scripts; 0 runtime art refs; 3 local image matches; 3,190 Arabic name/text passcodes; 11 Arabic-missing passcodes; 1,115 smoke-exercised; 648 observed manifest records / 645 unique passcodes vs 651 raw Fuzz codes. Six unmatched raw codes remain unclassified.
- Message matrix: 94 types; 15 review_required remain unchanged.

### Git boundary

- CI #872 tests source/test commit `d68ecea9ea3a428e2f31243d8e1ecbd65cc96bbf`; docs-only commits after it use [skip ci] and are not new test runs.
- No production code change, main modification, PR merge, or Production deployment.

### Next

1. Add a pinned-Core Ritual Raven + Contract with the Abyss fixture: prove that `Card.GetRitualLevel` returns a packed dual value (Ritual Raven Level 1 / whole tribute Level 8) and that the adapter accepts the actual SELECT_SUM response for a Level 8 Dark ritual monster.
2. Then cover `SelectWithSumGreater` / `select_max`, `selects_must`, zero-value boundaries and ordering against Core.
3. Continue target-leave/replay/handler-removal and `cancelledCpuAttacks` same-turn leave/return fixtures.

Taunt-only target restriction and Taunt-only M2/EP flags are now **PASS in pinned-Core integration**, and full CI #872 is **SUCCESS**.


## 44. Ritual Raven packed dual-value SELECT_SUM fixture added (2026-12-08)

### Pinned script evidence

The exact ProjectIgnis/CardScripts revision pinned by the project is `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`. At that revision:
- Ritual Raven passcode `34334692`, script `official/c34334692.lua`, blob `b09b06f361406e2bf57e9e915a8065a078757549`, calls `Ritual.AddWholeLevelTribute` for DARK Ritual Monsters.
- Contract with the Abyss passcode `69035382`, script `official/c69035382.lua`, blob `2f0e775c0c7bfa764cf2a14b4377cd7478c7c97a`, calls `Ritual.AddProcEqual` for DARK Ritual Monsters.
- Shared `proc_ritual.lua` blob `9c730744f50a8d279e76ff692f58e95c50b1cde7` computes the packed Ritual material value as `(lv<<16)|clv`, and its operation calls `SelectWithSumEqual(tp,requirementfunc or Card.GetRitualLevel,...)`.

For Dark Master - Zorc (passcode `97642679`, DARK Level 8), Ritual Raven is Level 1 but its original whole-Level effect returns a packed amount `(1<<16)|8 = 65544`. The adapter's `amounts()` decodes that as the two legal values `[8,1]`. Battle Ox (passcode `5053103`, Level 4) is included as a control.

### Test added

Added to `tests/integration/ocgcore-runtime-gaps.test.ts`:

`Ritual Raven exercises packed dual-value Ritual Level through Contract with the Abyss and live SELECT_SUM`

The test uses the real pinned Ritual Raven, Contract with the Abyss, shared ritual helper, Dark Master - Zorc and Battle Ox scripts/CDB rows. It activates Contract through a real SELECT_IDLECMD, selects Zorc through the Core target prompt, then checks the real SELECT_SUM prompt's target amount (8), minimum count (1), no forced materials, Ritual Raven packed amount (65544), and Battle Ox amount (4). It asserts the adapter accepts Ritual Raven alone as the exact Level 8 sum, rejects Battle Ox alone and rejects the combined group, sends the selected Core index, receives no RETRY, resolves CHAIN_END, summons Zorc and sends Ritual Raven to the Graveyard while Battle Ox remains.

This is a real Core session using `openDuel`, `session.advance/respond`, original pinned scripts and original CDB records; no mocked SELECT_SUM message is used.

### Validation status

- Pinned Ritual Raven / Contract / proc_ritual script lookup: **PASS (SOURCE EVIDENCE)**.
- Test source added: **PASS (COMMITTED)** in commit `6ccd4cd49235dd1fb2ccad0fdd376b545408faf4`.
- Local execution: **NOT_RUN** (no local checkout/Node runtime available).
- CI #873 (run ID `48042869873`) on test commit `6ccd4cd49235dd1fb2ccad0fdd376b545408faf4`: **FULL WORKFLOW SUCCESS**. Unit tests **867/867 PASS**; project self-check PASS; OCGCore/duel integration **158/158 PASS**, including the new Ritual Raven test (61.499 ms) and Taunt test (128.173 ms); seeded Fuzz, CPU benchmark, production build, both Phaser browser tests, Worker Relay, coverage manifest, message matrix, artifact upload and cleanup all passed.
- Fuzz #873: 100/100 completed, 0 incomplete/rejected/unanswered/fuzz-guard surrender/BattleCmd no-progress; 71,639 prompts/responses/decision packets; 71,739 field/chain snapshots; 0 normalized chain mismatches; 7,247 UID move checks / 0 mismatches; 2,948,806 projected cards / 0 field-state mismatches; 651 unique raw observed codes. Seven chain sessions lacked CHAIN_END before duel finish, all after terminal WIN; keep **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**.
- CPU benchmark #873: 100/100 complete, 0 failed, 0 draws, 0 rejected; 50/50 mirrored pairs valid; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses. One-ply heuristic comparison only.
- Browser: Deck-top **12/12 PASS**, card-image loader **9/9 PASS**. Worker Relay **39/39 PASS**.
- Artifact `card-coverage-manifest` ID `16160460758`, size `911,326 bytes`, SHA-256 `374617919bf277b08445539b060e86a95e5315bc5f86312fa5b45c41e13b3bf6`, created `2026-12-08T10:50:34Z`, expires `2026-12-22T10:50:33Z`; downloaded and inspected.
- Coverage and matrix are unchanged from #872: 3,208 unique IDs, 3,201 passcoded, 3,155 runtime cards + 37 tokens, 3,343 CDB rows, 2,683 Lua scripts, 3,183 exact CDB matches, 9 CDB missing/unavailable, 2,537 direct scripts, 0 runtime art refs, 3 local image matches, 3,190 Arabic-complete passcodes / 11 missing, 1,115 smoke-exercised, 648 observed manifest records / 645 unique passcodes vs 651 raw Fuzz codes; six unmatched raw codes remain unclassified. Message matrix: 94 types / 15 review_required.
- CI #873 is full-gate success on the test commit; subsequent docs-only skip-ci commits are not tested by #873.
- No production source code changed; only the integration test file changed.

### Next

1. Add a pinned-Core Black Luster Ritual / Black Luster Soldier fixture for `SelectWithSumGreater` and the `select_max` branch, then assert the adapter's minimal-group boundary against Core.
2. Add `selects_must`, zero-value and Core ordering cases only when a real pinned script or Core fixture provides meaningful inputs.
3. Keep SELECT_SUM production logic unchanged until a real Core differential case demonstrates a mismatch.


## 45. Black Luster Ritual SelectWithSumGreater / select_max fixture added (2026-12-08)

### Exact pinned Core semantics reviewed

The installed engine remains `ocgcore-wasm@0.1.6`, wrapper release commit `a4f6cf65a20298f55e3df2028da7ff2f09af6d96`, pinned Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`.

- Pinned `libgroup.cpp` blob `1053240765dd27d63f8e358210b063e07e3b5b59`: `SelectWithSumGreater` creates `Processors::SelectSum(playerid, acc, 0, 0)`.
- Pinned `playerop.cpp` blob `c1596eb7d22d2e83ab18477f87fac786e838178b`: when max=0, Core emits the SELECT_SUM select_max flag and validates the chosen group using `mx >= amount` and `sum(minValues) - smallest(minValues) < amount`. It rejects when `mx < amount` or `sum - mn >= amount`.
- Adapter `src/ocgcore/choices.ts` select_max branch uses `maxTotal >= amount && minimums.sum - min(minimums) < amount`, which is structurally the same predicate. This is source-level parity evidence; runtime fixture still needed.

### Test added

Added to `tests/integration/ocgcore-runtime-gaps.test.ts`:

`Black Luster Ritual exercises the pinned Core select_max branch through live SELECT_SUM`

The fixture uses original pinned Black Luster Ritual (55761792), Black Luster Soldier (5405694), two Battle Ox (Level 4 each) and Giant Soldier of Stone (Level 3). The original Spell calls `Ritual.AddProcGreaterCode(c,8,nil,5405694)`; shared `proc_ritual.lua` calls Core `SelectWithSumGreater`.

The test asserts the real prompt is amount 8, min 0, max 0, select_max true, and contains the three expected material cards. It asserts 4+4 is valid, 4+4+3 is invalid because it is not a minimal sufficient group, and 4 or 4+3 is insufficient. It sends the two Battle Ox indexes, expects no RETRY and CHAIN_END, verifies Black Luster Soldier is summoned, both Battle Ox reach the Graveyard, and Giant Soldier remains.

### Validation status

- Pinned Core source review: **PASS (STATIC SOURCE EVIDENCE)**.
- Adapter predicate/source comparison: **PASS (STATIC_ONLY)**.
- Test source committed: `3fd07724c0473fe1cdc8aae908e1ef7c6c3399d0`.
- Local execution: **NOT_RUN**.
- CI #874 (run ID `48044063457`) is **IN_PROGRESS** on this commit; at the time of entry the job had started but the new select_max runtime fixture had not yet reached integration. Runtime status: **PENDING CI**.
- No production code changed; only the integration test was added.

### Next

1. Inspect CI #874's real SELECT_SUM prompt and response result; correct fixture assumptions only if the Core trace disproves them.
2. If it passes, continue `selects_must`, zero-value boundaries and card-order permutations. Do not modify production SELECT_SUM without a Core-vs-adapter mismatch.


### §45 addendum — first select_max runtime attempt exposed a test-type mismatch

CI #874 (run ID `48044063457`) reached the real OCGCore integration suite. Unit tests and project self-check passed; integration failed only at the new assertion expecting `prompt.select_max === true`. The actual decoded Core message value was numeric `1`, not boolean `true` (failure at `tests/integration/ocgcore-runtime-gaps.test.ts:7321`). This is a fixture assertion-type error, not evidence of a production adapter defect. The test now asserts the exact numeric wire value `1` in commit `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d`. CI #875 (run ID `48044400342`) is running on that corrected commit; the select_max runtime assertions remain **PENDING CI #875**. The #874 failure is retained in the audit record and is not relabeled as pass.


### §45 addendum — select_max runtime fixture passed after correcting wire type

CI #875 (run ID `48044400342`) on corrected test commit `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d` has passed Unit tests, project self-check and OCGCore/duel integration. The Black Luster Ritual select_max fixture passed against pinned OCGCore: the real prompt carries numeric `select_max=1`; the two Level 4 Battle Ox selection is valid; adding the Level 3 Giant Soldier makes the group invalid at Core's minimal-sufficient-group boundary; the accepted response resolves without RETRY. At the latest poll, seeded OCGCore Fuzz was **IN_PROGRESS**, so the fixture is **PASS**, but full CI #875 remains pending.

CI #874's sole failure was the test expecting boolean true instead of the actual numeric wire value 1. This is fixed in the final test commit; no production code changed.


## 46. SelectWithSumGreater runtime closure and CI #875 full success (2026-12-08)

### CI #875

- Run number **#875**, ID `48044400342`.
- Tested source/test HEAD: `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d`.
- Conclusion: **FULL WORKFLOW SUCCESS**. All gates passed: Node 24, locked install, pinned OCGCore preparation, unit tests, project self-check, OCGCore/duel integration, seeded Fuzz, CPU benchmark, production build, Playwright/Chromium, both Phaser browser regressions, Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep, card coverage manifest, message matrix, artifact upload and cleanup.
- Unit tests: **867/867 PASS**.
- OCGCore/duel integration: **159/159 PASS**.
- New tests: Ritual Raven dual-value SELECT_SUM **PASS (75.494 ms)**; Black Luster Ritual select_max **PASS (57.250 ms)**; Taunt target restriction + M2/EP flags **PASS (112.810 ms)**.

### Artifact #875

- `card-coverage-manifest` ID `16160197856`, size `911,304 bytes`.
- SHA-256: `e0cf255e84cbaeb5311686df9557faf46df2b2127f2a29ea630da5895b5c2d6a`.
- Created `2026-12-08T10:59:41Z`; expires `2026-12-22T10:59:40Z`.
- Downloaded and inspected.

### Other CI #875 evidence

- Fuzz: 100/100 completed, 0 incomplete/rejected/unanswered/fuzz-guard surrender/BattleCmd no-progress; 71,639 prompts/responses/decision packets; 71,739 field/chain snapshots; 0 normalized chain mismatches; 7,247 UID move checks / 0 mismatch; 2,948,806 projected cards / 0 field-state mismatch; 651 unique raw observed codes.
- Seven chain sessions lacked CHAIN_END before duel finish; all seven after terminal WIN, none after other termination: **OBSERVED TERMINAL BOUNDARY / NOT_PROVEN_DEFECT**.
- CPU benchmark: 100/100 complete, 0 failures/draws/rejected, 50/50 mirrored pairs, Hard 79 wins / Normal 21 wins; one-ply heuristic only.
- Browser: Deck-top **12/12 PASS**, card-image loader **9/9 PASS**.
- Worker Relay: **39/39 PASS**. Local integration only; no claim of public production NAT/TURN/provider verification.
- Manifest/message matrix unchanged: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime cards + 37 tokens; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 9 missing/unavailable; 2,537 direct scripts; 0 runtime art refs; 3 local image matches; 3,190 Arabic-complete passcodes / 11 missing; 1,115 smoke-exercised; 648 observed manifest records / 645 unique passcodes vs 651 raw Fuzz codes (six unmatched remain unclassified); message matrix 94 types / 15 review_required.

### Select_max result and remaining boundaries

The Black Luster Ritual fixture proves the adapter's select_max predicate against the real pinned Core branch: two Level 4 materials are accepted for amount 8; adding Level 3 as a third material is rejected as not a minimal sufficient group; the actual response resolves without RETRY. CI #874's earlier failure was solely the test expecting boolean `true` rather than numeric wire value `1`; the corrected assertion passed in #875. No production code changed.

Remaining SELECT_SUM boundaries: `selects_must` is still not exercised by a live SELECT_SUM fixture; zero-valued raw `sum_param` is rejected by the pinned Core before the prompt, and the official pinned Ritual helper uses a positive target Ritual Level in the low 16-bit component, but unusual low-half-zero/high-half-positive custom values remain a theoretical unproven boundary. Do not change `amounts().filter(Boolean)` without a pinned script/Core reproduction. Card ordering permutations remain to be checked.

### Git boundary

- #875 tested source/test commit `80cbf588d886ef344c6d051d6a4b3bf79f58ed1d`; docs-only commits after it use [skip ci] and were not retested by #875.
- No production source modification, main modification, PR merge, or Production deployment.

### Next

1. Investigate whether any pinned official script actually populates Core `must_select_cards` before SELECT_SUM; if so, add a real fixture for `selects_must`. If no official path exists, keep this as bounded STATIC_ONLY rather than inventing an artificial card behavior.
2. Search pinned script call sites for a valid low-half-zero/high-half-positive sum parameter; Core rejects an all-zero value, so only the packed alternate case is relevant.
3. Add prompt-order permutation coverage, then return to MUST_ATTACK_MONSTER target departure/replay rollback and `cancelledCpuAttacks` same-turn leave/return.


## 47. Bounded SELECT_SUM selects_must / zero-value source audit (2026-12-08)

### Bundled script scope

The current `scripts/prepare-ocgcore.mjs` lines 94–100 explicitly bundle only the CardScripts repository root, `official/`, and `pre-errata/`; `unofficial/` is not included. A pinned-revision search for `Duel.SetSelectedCard` found:

- Official `official/c63972571.lua` (blob `e359695e4bbaf84aa979bc8e96e1d67c9b3f7b98`) and `official/c85991529.lua` (blob `5b0194e82b1ad1883d0af2cb147c036ce2e417fb`) use `Duel.SetSelectedCard` with `CheckWithSumGreater` inside `aux.SelectUnselectGroup`; they do not invoke a SELECT_SUM prompt.
- Root `proc_ritual.lua` (blob `9c730744f50a8d279e76ff692f58e95c50b1cde7`) uses `Duel.SetSelectedCard` in the custom `Finishcon` selection path; the direct `ft>0 and not func` path invokes `SelectWithSumEqual/Greater` without setting a forced group first.
- Two scripts using SetSelectedCard plus SelectWithSum were found under `unofficial/` (`c511001611.lua`, blob `4becb41220c8b8a1729f52924bc85940725b6041`; `c511600133.lua`, blob `25663a58d62e8f052e0a19ef024baf93efcae5c4`), but they are excluded by the current preparation script and are not in the installed OCGCore bundle.

**Conclusion:** no current bundled official/pre-errata script path was found that populates `core.must_select_cards` immediately before a live SELECT_SUM prompt. The adapter's `selects_must` support remains **STATIC_ONLY / NOT EXERCISED BY CURRENT OFFICIAL BUNDLE**, not a demonstrated runtime defect. Do not add a fabricated official-card scenario; a custom-script Core harness would be a separate generic compatibility test and should be labeled as such.

### Zero-value semantics from pinned Core

Pinned Core `libgroup.cpp` blobs for `SelectWithSumEqual` and `SelectWithSumGreater` check `sum_param == 0` and raise a Lua error before a SELECT_SUM prompt is emitted. The official whole-level Ritual helper returns `(lv<<16)|clv`, where the low 16-bit `clv` is the target Ritual Monster's Ritual Level (positive for the official Ritual targets) and the high 16-bit `lv` is the material's printed Level; high-half zero is the absent alternate-value sentinel. Thus the current `amounts().filter(Boolean)` behavior matches the observed official helper encoding and no production change is justified.

A packed low-half-zero/high-half-positive value could be treated as a zero contribution by Core's internal validator, but no current bundled official script producing such a value was found. Classify this narrow case **STATIC_ONLY / NOT_PROVEN_DEFECT** until an exact official script/card path is identified. Do not remove the zero filter speculatively.

### Evidence status

- Bundle folder scope: **PASS (SOURCE)**.
- SetSelectedCard call-site inventory: **PASS (BOUNDED SOURCE SEARCH)**.
- Zero-parameter Core guard: **PASS (PINNED CORE SOURCE)**.
- Live `selects_must` prompt: **NOT_RUN / no current official bundled path identified**.
- Low-half-zero/high-half-positive official card: **NOT_FOUND / NOT_PROVEN_DEFECT**.
- No source/test changes in this audit; no production patch.

### Next

1. Keep `selects_must` as a documented generic adapter path, not an official-card defect, unless a new bundled script call site is found.
2. Continue Core order-permutation checks for SELECT_SUM prompt indices.
3. Resume MUST_ATTACK_MONSTER target departure/replay rollback, effect-handler removal, multiple effect groups and `cancelledCpuAttacks` leave/return.


## 48. Taunt target-leaves-before-next-BattleCmd fixture added (2026-12-08)

Added a second real pinned-Core Taunt integration case to `tests/integration/ocgcore.test.ts`:

`Taunt does not offer another monster after its selected target leaves before the next BattleCmd`

Fixture setup: human controls face-up Feral Imp (1300 ATK), Blue-Eyes White Dragon as a decoy, and set Taunt; CPU controls two Battle Ox (1700 ATK each). The real Taunt chain selects Feral Imp. The first Battle Ox can destroy it by battle; Blue-Eyes remains on the field. The test captures every raw CPU SELECT_BATTLECMD attack list, hint-549 target list and response, and attack event. It asserts both Battle Ox are initially offered, the only first target is Feral Imp, exactly one Battle Ox attacks/destroys Feral Imp, Blue-Eyes remains, and every subsequent BattleCmd contains no attacker (so the remaining monster is not retargeted to Blue-Eyes). It also asserts no Core RETRY.

This specifically covers **target leaves before the next BattleCmd**, distinct from the prior Marshmallon case where the target survives for both attackers. It does not yet cover target departure after attack declaration/replay rollback, handler removal, or multiple independent effect groups.

- Test commit: `ac6252c6cc981a91c7a944812c2885187121f341`.
- Local runtime: **NOT_RUN**.
- CI #876 run ID `48046037816` on test commit `ac6252c6cc981a91c7a944812c2885187121f341`: **FULL WORKFLOW SUCCESS**. Unit tests **867/867 PASS**; project self-check PASS; OCGCore/duel integration **160/160 PASS**. Taunt-only restriction test PASS (64.799 ms); target-leaves-before-next-BattleCmd test PASS (87.872 ms).
- The target-leaves result: first Battle Ox destroys Feral Imp, Blue-Eyes decoy remains, the remaining Battle Ox is not offered as an attacker, and no RETRY occurs. This closes the before-next-BattleCmd target-removal case only.
- Fuzz: 100/100 complete, 0 incomplete/rejected/unanswered/fuzz-guard surrender/BattleCmd no-progress; 71,639 prompts/responses; 71,739 field/chain snapshots; 0 normalized chain mismatches; 7,247 UID move checks / 0 mismatch; 2,948,806 projected cards / 0 field-state mismatch; 651 raw observed codes. Seven chain sessions without CHAIN_END before duel finish were all after terminal WIN (not proven defect).
- CPU benchmark: 100/100 complete, 0 failed/draw/rejected; 50/50 mirrored pairs; Hard 79 wins / Normal 21 wins; one-ply heuristic only.
- Browser: Deck-top **12/12 PASS**; card-image loader **9/9 PASS**; Worker Relay **39/39 PASS**.
- Artifact `card-coverage-manifest` ID `16161626750`, size `911,323 bytes`, SHA-256 `550f279f14503139a5d27ea782800ef7d410a887fdf566ca5603ada730d44e5a`, created `2026-12-08T11:08:24Z`, expires `2026-12-22T11:08:22Z`; downloaded and inspected.
- Coverage unchanged: 3,208 unique IDs; 3,201 passcoded; 3,155 runtime cards + 37 tokens; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 9 missing/unavailable; 2,537 direct scripts; 0 runtime art refs; 3 local image matches; 3,190 Arabic-complete / 11 missing; 1,115 smoke-exercised; 648 observed manifest records / 645 unique passcodes vs 651 raw Fuzz codes; six unmatched raw codes remain unclassified. Message matrix 94 types / 15 review_required.
- CI #876 is full-gate success on the test commit; later docs-only skip-ci commits are not re-tested by #876.
- No production code changed; only integration test source changed.

Next: inspect the raw Core result in #876; if target leaves, the remaining Battle Ox must not be offered against the Blue-Eyes decoy. Then test replay rollback after target leaves during an attack chain.


## 49. Taunt target removal during attack declaration / replay fixture added (2026-12-08)

Added a real pinned-Core integration test to `tests/integration/ocgcore.test.ts`:

`Taunt target leaving during attack replay does not permit retargeting to another monster`

Scenario: human controls Feral Imp, Blue-Eyes White Dragon as a decoy, and set Taunt plus Compulsory Evacuation Device; CPU controls Battle Ox. Taunt selects Feral Imp. After Core accepts the CPU's Battle Ox attack selection, the human activates Compulsory Evacuation Device in the attack chain and returns Feral Imp to hand. The test records the CPU's raw BattleCmd/target prompts, the Compulsory target prompt, attack events, field/hand state and rejected responses. It asserts the replay never offers Blue-Eyes as a new target, no attack is redirected to Blue-Eyes, Feral Imp is in hand and no longer on the field, Blue-Eyes remains, Battle Ox remains, LP is unchanged and Core emits no RETRY.

This is intended to cover **target leaves after attack selection / attack declaration and replay**, separate from §48's before-next-BattleCmd case. The test uses original Taunt and Compulsory scripts and the real pinned Core; it does not synthesize message sequences.

- Test commit: `37942c4e198bf1cbc472d14167bb50da6efc13cf`.
- Local runtime: **NOT_RUN**.
- CI #877 run ID `48047115940` is **IN_PROGRESS** on this commit; replay fixture status **PENDING CI**.
- No production code changed; integration test only.

Next: inspect actual Core replay/target prompts from #877. If assumptions fail, preserve the failure evidence and correct only the fixture response/expected legal target behavior grounded in the pinned script and Core trace.


## 50. Taunt attack-replay target-removal test — CI runtime PASS (2026-12-08)

### What was pending, and what finished

The previous HANDOFF §49 entry recorded CI #877 as IN_PROGRESS and the replay test as PENDING. A fresh GitHub Actions check now confirms that run **completed successfully**; it was not left running or incomplete.

- Branch test commit: `37942c4e198bf1cbc472d14167bb50da6efc13cf` (`test(ocgcore): cover Taunt target removal during attack replay`).
- Workflow run: **#877**, ID `48047115940`, final status `completed`, conclusion `success`.
- Workflow checked out the PR merge ref `d5d5799041db10fc2c34ef223bcd62b0f06e6954`, which includes the test commit; the workflow run is associated with the branch test commit above.
- Job ID `147411016732`: every step completed successfully, including Node 24, locked install, pinned OCGCore data preparation, unit tests, self-check, OCGCore integration, seeded Fuzz, CPU benchmark, production build, both browser regressions, Worker Relay integration, manifest and message matrix.
- Unit suite: **867/867 PASS**, 0 failed/cancelled/skipped.
- OCGCore/duel integration suite: **161/161 PASS**, 0 failed/cancelled/skipped.
- The new test `Taunt target leaving during attack replay does not permit retargeting to another monster`: **PASS, 68.331 ms** in the CI log.
- The preceding Taunt-only restriction test: **PASS, 66.587 ms**.
- The target-leaves-before-next-BattleCmd test: **PASS, 89.889 ms**.
- The replay fixture observed a real accepted Battle Ox attack selection, the human's Compulsory Evacuation Device activation and Feral Imp return to hand, while Blue-Eyes remained as decoy. The test's assertions passed: the hint-549 target stayed restricted to Feral Imp, no attack was redirected to Blue-Eyes, Battle Ox remained, LP stayed unchanged, and Core emitted no RETRY.

### Full-gate evidence

- Seeded OCGCore Fuzz: **100/100 completed**, 0 incomplete, 0 rejected, 0 unanswered, 0 BattleCmd no-progress duels; 71,639 prompts/responses/decision packets; 7,247 UID move checks with 0 mismatches; 2,948,806 projected cards checked with 0 field-state mismatches; 651 unique raw observed card codes.
- CPU benchmark: 100/100 complete, 0 failed/draw/rejected, 50/50 mirrored pairs; Hard 79 wins / Normal 21 wins (one-ply heuristic benchmark, not optimal-play proof).
- Project self-check: 60 duels OK.
- Browser Deck-top regression: 12/12 PASS; card-image loader: 9/9 PASS.
- Worker Relay/Trystero/PrivateRoom/Lockstep integration: 39/39 PASS, with the already-documented local-only networking boundary (no claim of public NAT/TURN or production relay validation).
- Artifact `card-coverage-manifest`: ID `16162265794`, size `911271 bytes`, SHA-256 `b46bd8e2ade4e1db9950cc8e7db1975ee5c77cbf73782532793e82031bf959f1`; includes 12 report files.
- The card coverage and message-matrix metrics remain consistent with the preceding report; six raw Fuzz codes not mapped to manifest passcodes remain unclassified, not proven missing cards.

### What this closes — and what it does not

**PASS / CLOSED:** Taunt-only MUST_ATTACK_MONSTER target restriction; selected target leaving before the next BattleCmd; selected target leaving after attack selection during attack-chain replay. These are separate real pinned-Core scenarios.

**Still open / NOT_RUN:**
1. Taunt/MUST_ATTACK_MONSTER handler/effect source removal or expiry while attackers remain.
2. Multiple attackers under multiple independent MUST_ATTACK_MONSTER effect groups, including processor.cpp case-16 behavior.
3. Restricted-target RETRY/stale target identity and explicit CANNOT_M2 versus EP control.
4. `cancelledCpuAttacks` same-turn leave/return identity fixture.
5. Other mandatory-attack transition cases and SELECT_SUM/ANNOUNCE_CARD differential coverage.

No production code changed in the replay fixture commit; it adds an integration test only. The test result is now runtime-confirmed by CI #877, not merely static analysis. Later documentation-only commits do not rerun CI.

### Current repository snapshot before this documentation update

- Branch HEAD: `d5104cd217ce9b03951277c6cc5086d8c6ae7ca2`.
- Latest source/test commit: `37942c4e198bf1cbc472d14167bb50da6efc13cf`.
- Latest full-gate success: CI #877 on that test commit (PR merge checkout SHA above).
- `main`: `dea523b07dc69c222358606f8c5887d98094d956`; unchanged.
- PR #2: Open, Draft, not merged.

### Next execution order

1. Add and run the effect-handler/source-removal Taunt fixture using real pinned OCGCore; assert the target restriction's lifetime when its source or handler leaves.
2. Add multi-effect-group/multiple-attacker coverage grounded in pinned Core's processor path.
3. Add restricted-target RETRY and CANNOT_M2 controls.
4. Then run the same-turn cancelledCpuAttacks leave/return differential fixture.
5. Continue SELECT_SUM and ANNOUNCE_CARD parity and classify the six unmatched raw Fuzz codes.


## 33. Reconciliation of live branch, CI and CPU attack lifecycle — 2026-12-08

### Git and PR state recheck

- Repository: `hgghjjjjhv555/Yu-Gi-Oh-game-`.
- Active audit branch: `audit/engine-quality-roadmap-20261123`.
- PR #2 remains Open / Draft / Not merged.
- Live GitHub compare against `main`: **diverged, 1061 ahead / 2 behind**; merge base `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`; main base commit `dea523b07dc69c222358606f8c5887d98094d956`.
- This supersedes the older 905-ahead count in the earlier Master Audit snapshot. Ahead/behind is commit ancestry, not a count of completed findings or verified commits.
- The Handoff's earlier HEAD marker `4ddbe47c48d3a5673c4eed495ca77e9ab4c2b327` and the Master Audit's `74b9e7e29fb4c66af34e06aa98667f92af830392` are both ancestors of the live branch, not its current tip: live compare shows 57 commits after 4ddbe47 and 55 after 74b9e7e.
- The connected branch-search response exposes the branch name but not its tip SHA. Do not state either old documentation SHA as the current branch HEAD. The exact current tip SHA still requires a ref-level lookup.

### Source/test delta after #968 diagnostics commit

- Commit `d88971101c180122eb2ebf3b86f9abdbc829cbcf` changes `tests/ocgFuzz.ts` (Fuzz diagnostics).
- Compare from `d889711` to the live branch: 81 commits ahead, 0 behind. The changed paths in that comparison are limited to:
  - `AUDIT/HANDOFF_LATEST.md`
  - `AUDIT/MASTER_AUDIT.md`
  - `tests/integration/ocgcore-runtime-gaps.test.ts` (+313 lines)
  - `tests/integration/ocgcore.test.ts` (+345 lines)
- No `src/` production path appears in this delta. Therefore `d889711` remains the latest production-source change identified by this comparison, while later integration-test and documentation changes must not be omitted when describing the latest test state.
- This is a path-level comparison; it does not independently prove every test addition passed CI.

### Full quality-gate evidence reconciliation

- **CI #854**, run ID `47978380380`, is associated with `d889711` and completed SUCCESS.
- **CI #868**, run ID `48035547834`, completed SUCCESS; the workflow job and every listed quality-gate step completed successfully. Its recorded tested head is `1883118f1a8542c1e62dabc39672c631556519a3`.
- **CI #877**, run ID `48047115940`, completed SUCCESS; the workflow job and every listed quality-gate step completed successfully, including Node 24, locked install, pinned OCGCore data preparation, unit tests, self-check, OCGCore integration, seeded Fuzz, CPU benchmark, production build, both browser regressions, Worker Relay/Trystero/PrivateRoom/Lockstep, card manifest, message matrix and artifact upload.
- #877 is the later observed successful run by run number and supersedes the Handoff's earlier statement that #868 was the latest observed full pass. However, the current connected job listing did not expose #877's head SHA; do not claim it validates the live branch tip until that SHA is independently correlated.
- A successful full gate validates the tested commit and its test suite. It does not close audit cases that have no corresponding assertion, nor prove public NAT/TURN, production services, physical Android, all-card behavior or complete rules coverage.

### CPU mandatory attack and cancelled UID — current source/test review

Source reviewed on the live branch:
- `src/ocgcore/duel.ts`: NEW_TURN reset, BattleCmd candidate filtering, target hint 549, response acceptance staging and RETRY handling.
- `tests/integration/ocgcore.test.ts`: CPU Retry attacker identity, Berserk Gorilla, Volcanic Doomfire and Taunt regressions.
- `tests/integration/ocgcore-runtime-gaps.test.ts`: broader real-WASM card/UID/chain/SELECT_SUM cases.

Confirmed source behavior:
1. `pendingCancelledCpuAttack` is committed to `cancelledCpuAttacks` only after the response survives Core advance without RETRY; RETRY clears the pending cancellation. Keep this acceptance boundary.
2. `M.NEW_TURN` clears `cancelledCpuAttacks`.
3. An accepted subsequent CPU BattleCmd attacker selection deletes that attacker's UID from the set.
4. BattleCmd filters a cancelled UID only when Core offers a phase exit (`to_m2 || to_ep`).
5. The ordinary `M.MOVE` projection path can move the same Card object between zones without clearing its UID from the cancellation set.
6. `M.REMOVE_CARDS` removes the UID from the live identity map but does not directly prune the cancellation set. Whether a later identity can be restored with the same UID is not assumed.

Real-Core test coverage present:
- CPU Retry test asserts that the accepted BattleCmd attacker, not the rejected specialized attacker, determines the later target score.
- Berserk Gorilla test observes Core's mandatory attack: `to_m2=false`, `to_ep=false`, one attacker, target prompt `can_cancel=true`; CPU selects the only legal target and no RETRY occurs. This disproves the narrow theory that this tested EFFECT_MUST_ATTACK scenario lets CPU cancel and loop back to the same attacker.
- Volcanic Doomfire test proves the pinned Core `MUST_ATTACK_MONSTER` legal-target restriction.
- Three Taunt tests cover target restriction, target leaving before the next BattleCmd, and target leaving during attack replay.
- Existing leave/return UID tests in runtime-gaps cover chain/target relation identity; they do **not** prove the cancelled-attacker set lifecycle.

Assessment: `STATIC_ONLY / CANDIDATE`, not a confirmed production defect. Do not clear cancellation state on every MOVE. The remaining focused test must use a real pinned-WASM same-turn leave/return sequence after an actual CPU target cancellation, assert the same app UID/object, inspect Core's next BattleCmd list and phase-exit flags, and prove Core grants a fresh legal attack before any code change.

### Other confirmed coverage and remaining work

- **ANNOUNCE_CARD:** the local evaluator and shared human/CPU candidate filtering exist. Real Core D.D. Designator tests cover CPU and human legality; Prohibition coverage remains. Current evidence is not an exhaustive differential test of every opcode emitted by every bundled script. Finish an opcode-to-Core-enum matrix before declaring closure.
- **SELECT_SUM:** real pinned-WASM tests cover Puppet Magic exact Level sum, Ritual Raven packed dual Ritual Level through Contract with the Abyss, and Black Luster Ritual's `select_max` branch. Full permutation/pointer-order differential coverage and any authentic zero-contribution edge case remain open; do not patch based on a hypothetical card.
- **MUST_ATTACK_MONSTER:** current real tests close the three Taunt scenarios and the Volcanic Doomfire restricted-target case. Remaining matrix includes effect-source removal, multiple attacker/target groups, RETRY under restricted targets, no-target boundary, and phase-exit/CANNOT_M2 controls.
- **OCGCore message matrix:** 94 message types remain the inventory; 15 are still in the review queue. Review-required is not a confirmed bug count. Trace each candidate through Core producer, parser, update, projection, UI and replay before closure.
- **Card/data gaps:** keep the manifest findings separate from behavioral correctness: 9 CDB unavailable/missing records, 16 name-only CDB candidates, 11 Arabic passcode gaps, 7 Arabic no-passcode records, local art matches and licensing gaps. Do not auto-fill uncertain provenance.
- **External integrations:** public STUN/TURN and NAT traversal, production relay/deployment, Nostr authenticity, Discord OAuth and production D1/DO remain separate from local CI proof.
- **Android/APK/offline/performance:** remain deferred until engine/data gates and the user's agreed priority order permit them.

### Status and operating decision

- Production source change in this reconciliation: **NONE**.
- Production defect in cancelled-attacker UID lifecycle: **NOT_PROVEN**.
- Berserk Gorilla mandatory-attack scenario: **PASS** for the tested real-Core case; do not generalize beyond it.
- Taunt three-case runtime coverage: **PASS** for those exact scenarios.
- CI #868 and #877: **FULL QUALITY GATE PASS** on their respective tested commits; current branch-tip correlation for #877 remains **NOT_VERIFIED**.
- Current branch vs main: **1061 ahead / 2 behind**, diverged; no merge or main change.
- Next priority: build and run the focused real-Core cancelled-attacker leave/return regression, then complete the remaining MUST_ATTACK_MONSTER matrix. Only after that continue the exhaustive ANNOUNCE_CARD opcode matrix, SELECT_SUM edge cases and the 15-message review queue.


## 34. Exact CI #877 source/test correlation and current HEAD — 2026-12-08

This section supersedes the temporary uncertainty recorded in Section 33 about whether CI #877 covered the live source/test state.

- Exact tested source/test commit: `37942c4e198bf1cbc472d14167bb50da6efc13cf`.
- GitHub commit inspection shows this commit changes only `tests/integration/ocgcore.test.ts`; it is a test-only commit, not a production-source change.
- A direct commit-workflow lookup for `37942c4` returns **CI #877**, run ID `48047115940`, conclusion **SUCCESS**. This establishes the exact CI-to-commit relationship.
- A direct compare from `37942c4` to the current audit branch reports **6 commits ahead / 0 behind**, with only `AUDIT/HANDOFF_LATEST.md` and `AUDIT/MASTER_AUDIT.md` changed. No source or test path changed after the tested commit.
- Therefore CI #877 validates the current production-source and test-code state on the audit branch; the only commits after it are documentation-only. The earlier statement that #877's tested SHA was not correlated is superseded by this exact lookup.
- CI #877's recorded gate results: OCGCore integration **161/161**, unit tests **867/867**, seeded Fuzz **100/100**, CPU benchmark **100/100**, Deck-top browser **12/12**, card-image browser **9/9**, Worker Relay **39/39**, production build, manifest and message matrix all passed. Fuzz recorded 71,639 requests/responses, 7,247 UID identity checks with zero mismatches, 2,948,806 projected-card checks with zero mismatches, 651 raw card codes, and zero rejected responses. These are run-specific observations, not proof of all card behaviors.
- Latest production-source commit identified in the post-`d889711` comparison remains `d889711`; latest test-code commit is `37942c4`. Do not conflate the two.
- After the two documentation commits made for this reconciliation, the verified branch HEAD is `c832dc7fa9081325937c3b6ce9a49d8ed5ad7784`: compare of that SHA against the branch is identical (0 ahead / 0 behind).
- Current branch-vs-main compare after these documentation commits: **1063 ahead / 2 behind**, merge base `ce20a1ece01efeb4a4bb07bc5b9cad5f4aacf081`, main `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 remains Open / Draft / Not merged. No main change, merge, production deployment or production-source edit occurred in this reconciliation.

**Final CI classification:** FULL QUALITY GATE PASS for current source/test code, because the only commits after the exact tested commit `37942c4` are documentation-only. The open audit findings in Section 33 remain open because a green suite does not prove untested edge cases.


## 35. Final documentation-ref verification — 2026-12-08

- The earlier Section 34 HEAD marker `c832dc7fa9081325937c3b6ce9a49d8ed5ad7784` was verified at that point, then superseded by the subsequent documentation-only commits `30ce062818a27e4f95fb309bd21d57142d7bceb5` (Handoff) and `782a7d807647881e61b88290ccd72c328f373a31` (Master Audit).
- Immediately before this final note, GitHub compare verified `782a7d` was identical to the live branch, and branch-vs-main was 1065 ahead / 2 behind. The two documentation commits created by this final reconciliation will add two more ahead commits; no source/test paths are changed.
- The current exact branch tip after this final two-file update is recorded by the resulting Master Audit commit. Recheck the branch ref before using this snapshot as a later starting point.
- No code/test changes, main changes, merge or Production deployment were made. CI #877 remains the full quality-gate evidence for unchanged source/test code.


## 36. Mandatory-attack source inventory and real-Core coverage expansion — 2026-12-08

### Pinned upstream source cross-check

The source comparison used ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, the Scripts revision pinned by this project's OCGCore preparation workflow, and cross-checked candidate names against the current `src/data/sourceCards.ts` catalog. Upstream script existence alone is not proof that a card is playable in this project; the source catalog membership check is required.

Current catalog cards relevant to the mandatory-attack / restricted-target family:

| Project card | Catalog ID | Card type | Source behavior | Runtime state |
|---|---|---|---|---|
| Taunt | `ygo_106140` | Normal Trap | Field-ID-based MUST_ATTACK_MONSTER target restriction; no generic MUST_ATTACK | PASS: target restriction, target leaves before next BattleCmd, target leaves during replay |
| Terra Firma Gravity | `ygo_106922` | Normal Trap | Opposing Level 4 or lower monsters must attack face-up Elemental Hero Terra Firma; generic MUST_ATTACK plus MUST_ATTACK_MONSTER | PASS: new real-WASM integration test in CI #881 |
| Staunch Defender | `ygo_105737` | Normal Trap | Activates on EVENT_ATTACK_ANNOUNCE; selected face-up monster becomes the only attack target and opponent monsters must attack it | NOT_RUN: next runtime target |
| Volcanic Doomfire | `ygo_107085` | Effect Monster | Opponent's Attack Position monsters must attack this monster | PASS: real-Core restricted-target test |
| Berserk Gorilla | `ygo_105823` | Effect Monster | Generic must-attack behavior; not the MUST_ATTACK_MONSTER target-restriction family | PASS: exact mandatory-attack scenario |

Reviewed upstream candidates not present in the current `sourceCards.ts` catalog include Cyberse Wizard, Evil HERO Malicious Fiend, Bounzer Guard, A.I. Shadow, Triamid Sphinx, Nightmare Pain, Heavenly Gate of the Mikanko, Number iC1000: Numerounius Numerounia, Mementotlan Cranium Burst, Chevreuil, Elfnotes: Rhapsodia of Madness, Link Bumper, Angry Burger, Cerynemesia, Puppet Rook, Light Law Medium, Zoma the Earthbound Spirit, Maiden in Love, Mystical Elf - White Lightning and Hypnosister. These are upstream research leads, not current supported-catalog requirements. Recheck the inventory whenever the catalog expands.

### Terra Firma Gravity runtime regression

- Added a real pinned-WASM integration test to `tests/integration/ocgcore.test.ts`.
- The test asserts the exact bundled original Lua script contains the Level 4 condition and named target code, activates the real Normal Trap during the opponent's Battle Phase, verifies the Core BattleCmd has no M2/EP exit while eligible Level 4 attackers remain, verifies real hint-549 target prompts contain only Elemental Hero Terra Firma, and verifies Battle Ox and Dark Elf attack that target without RETRY.
- **CI #881**, run ID `48076896052`, exact test commit `c312de12507b561136c97cc3ca94ad1331530843`, completed SUCCESS.
- Integration suite: **162/162 PASS**, 0 failures, 0 cancelled, 0 skipped.
- Other #881 gates: unit tests and self-check PASS; seeded OCGCore Fuzz 100/100 PASS; CPU benchmark 100/100 PASS; production build PASS; Deck-top browser 12/12 PASS; image-loader browser 9/9 PASS; Worker Relay/Trystero/PrivateRoom/Lockstep PASS; card manifest and 94-message matrix generated; artifact ID `16174089132`, 911,264 bytes.
- This is a test-only addition. No production source changed.

### Cancelled-attacker investigation: test attempts and corrections

These attempts are preserved as evidence and must not be misreported as product failures:

1. **CI #878**, run `48075508642`, commit `7399c8ef08811fc5e52e2775cb43d0971bb7c2d9`: the first fixture failed because the test constructed `OcgDuel` with an undefined event-emitter callback. This was a test-harness setup failure; no production code was changed.
2. **CI #879**, run `48075810040`, commit `f9e5c4788e1c0361f9511a1b7dcd4a4ae830de0b`: after fixing the callback, the assumed optional losing attack never reached hint 549. The CPU's real BattleCmd ranking filtered the losing optional attack before target selection and chose the legal phase exit. This matches the existing real-Core regression “CPU goes to Main Phase 2 when its only attack would lose”. The fixture premise was invalid; it did not expose a production defect.
3. **CI #880**, run `48076385345`, commit `95dd147cd8bb16ab836ccedb0b6c0515356f0286`: the first Terra Firma Gravity fixture did not handle a human-side selection prompt. This was an incomplete test responder, not a Core rejection.
4. **CI #881**: adding a bounded human selection responder allowed the Terra Firma Gravity real-Core test to pass. The test logged repeated generic “Choose cards” prompts whose card labels were Mirror Force; these prompts are not yet sufficiently classified. Do not treat the passing forced-attack assertions as proof that these additional prompts are understood.
5. **CI #882**, run `48077882660`, commit `fd305c8503d474184a4eaf8a3831f7106557f46c`: added prompt metadata (Core message type, player, hint and candidate names) to classify those human selection prompts. At the time this section was written, unit tests, self-check, OCGCore integration, Fuzz, CPU benchmark and production build had passed; browser and remaining quality gates were still running. Final conclusion must be updated after the run completes.

### Current interpretation of cancelledCpuAttacks

- The ordinary losing optional-attack scenario does not reach target selection: CPU filters it at BattleCmd and exits to M2. This is now backed by the existing real-Core test and the failed fixture's observed behavior.
- The accepted hint-549 cancellation path therefore needs a state change between initial attacker selection and replay target selection; do not invent a normal optional-attack path.
- The same-turn leave/return UID candidate remains **NOT_PROVEN**. Existing UID tests prove card identity preservation through selected zone transitions, and source inspection shows the cancellation set is not directly pruned by ordinary MOVE. Neither fact alone proves the canceled-attacker state can be reached and then become attackable again.
- Staunch Defender is the next high-value source fixture because its original script activates on attack announcement and changes the target restriction during an already declared attack. It also applies generic MUST_ATTACK, so record Core's actual `can_cancel`, phase-exit flags and target response rather than assuming cancellation is legal.
- Do not alter `cancelledCpuAttacks`, clear it on every MOVE, or change production logic until the Staunch Defender / replay path and any leave-return path are proven by real pinned-WASM behavior.

### Next ordered work

1. Finish CI #882 and inspect the newly recorded human selection prompt metadata; remove diagnostic-only logging or replace broad fallback selection with a narrowly justified responder.
2. Add a real Staunch Defender attack-announcement/replay regression using its original pinned Lua script; assert selected target, replay target list, can_cancel, phase-exit flags, accepted response and post-resolution board.
3. Test effect-source removal for the continuous Volcanic Doomfire source separately from Normal Trap source cards that naturally go to the Graveyard after resolving.
4. Complete multiple independent MUST_ATTACK_MONSTER groups and restricted-target RETRY controls.
5. Only then decide whether the cancelled UID leave/return scenario is reachable; otherwise record NOT_APPLICABLE with Core prompt evidence.
6. Continue ANNOUNCE_CARD opcode parity, SELECT_SUM edge cases and the 15 OCGCore message handler reviews.

**Production disposition:** no production-code change in this section. All additions so far are integration-test and diagnostic changes only.


## 37. CI #882 full-gate result and diagnostic follow-up — 2026-12-08

- **CI #882**, run ID `48077882660`, associated with diagnostic test commit `fd305c8503d474184a4eaf8a3831f7106557f46c`, completed **SUCCESS**.
- Unit tests: **867/867 PASS**.
- Project self-check: PASS.
- OCGCore integration: **162/162 PASS**, 0 failures.
- Seeded OCGCore Fuzz: **100/100 duels completed**, 71,639 prompts/responses, 0 rejected responses, 0 unanswered prompts, 7,247 UID move-identity checks with 0 mismatches, 2,948,806 projected-card checks with 0 field-state mismatches, 651 unique observed card codes. Chain snapshot checks: 71,739; chain mismatch count 0; 7,012 Core chain links and 7,012 projected chain links; 7,040 projected chain-history links. Seven chain sessions had no end before terminal win; none remained open after non-win termination. Do not confuse raw chain counts with mismatches.
- CPU benchmark: **100/100 PASS**.
- Production build: PASS.
- Phaser Deck-top browser: **12/12 PASS**.
- Card-image loader browser: **9/9 PASS**.
- Worker Relay / Trystero / PrivateRoom / Lockstep: PASS; local Worker integration explicitly does not prove public STUN/TURN, NAT traversal or production Cloudflare deployment.
- Card manifest generated: 3,208 unique IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,190 Arabic name+text records; 11 missing Arabic passcodes; 9 CDB missing/unavailable; 16 name-only matches unverified. Artifact ID `16176475526`, 911,345 bytes.
- OCGCore message matrix: 94 message types, 15 require handler review. This remains a review queue, not 15 confirmed defects.
- CI #882's tested source/test commit is `fd305c8`. The two commits after it at the time of verification changed only the two audit documents, so #882 validates that source/test tree.
- **CI #883**, run ID `48079343191`, was triggered by diagnostic commit `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`. It adds one consolidated log of the human selection prompt metadata collected by #882's test instrumentation; it is in progress at this ledger snapshot. Its purpose is classification, not a product-code change.

### Terra Firma test diagnostic status

- The first Terra Firma Gravity test run (#881) logged 14 generic human “Choose cards” prompts with seven Mirror Force labels each, but the test did not retain the underlying Core message type/player/hint/candidate metadata.
- Commit `fd305c8` added an `activePromptMeta` snapshot (message type, Core player, selection hint and candidate names) to each such prompt; CI #882 passed the test but did not print the collected array.
- Commit `f65f88d` adds one consolidated log after the duel to expose that array. Inspect CI #883 before removing diagnostics or narrowing the responder. Until classified, do not claim these prompts are part of the Terra Firma effect itself or ignore them as harmless.
- The Terra Firma runtime assertions themselves remain valid: original pinned Lua present, Trap activates, eligible Level-4 monsters are forced to attack, only Elemental Hero Terra Firma is offered as target, both attackers attack, no RETRY.

**Disposition:** CI #882 is a full pass for its tested source/test commit. CI #883 is diagnostic-only and pending. No production source change.


## 51. CI #883 final result and repository-wide reconciliation — 2026-12-08

The prior §37/M.24 snapshot described CI #883 as pending. That statement is superseded: GitHub confirms run #883 completed **SUCCESS** on 2026-12-08. See [AUDIT/RECONCILIATION_2026-12-08_CI883.md](RECONCILIATION_2026-12-08_CI883.md) for the full source/test/CI reconciliation and the exact log-derived metrics.

- Tested branch source/test head: `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`; PR workflow merge checkout: `b18f7b365048cb59e3ce49346b561dc409007334`. Current branch HEAD before this documentation update: `d07a3243543efb32bf352c79e5a6eeb01f8c44d9`; compare confirms only two docs-only commits after f65f88d4.
- Unit **867/867**, OCGCore integration **162/162**, seeded real-Core Fuzz **100/100**, CPU benchmark **100/100**, production build, browser Deck-top **12/12**, image loader **9/9**, Worker Relay/PrivateRoom/Lockstep, card manifest, message matrix and artifact upload all PASS.
- Fuzz: 71,639 accepted prompts/responses, zero rejected/unanswered, 7,247 UID checks / zero mismatch, 2,948,806 projected cards / zero field mismatch, 71,739 chain snapshot checks / zero mismatch. Seven chain sessions without CHAIN_END were terminal WIN preemptions; none remained open after other termination.
- CI #883 classified the 14 Terra Firma fixture prompts as `SELECT_CARD`, player 0, hint 501, seven identical Mirror Force code candidates (44095762) each. The origin remains OPEN / NOT_PROVEN; do not remove diagnostics or change production behavior without tracing it.
- Latest source change remains `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`; latest test/diagnostic change remains `f65f88d4`. The two commits after f65f88d4 changed only HANDOFF and MASTER_AUDIT.
- Data manifest: 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 9 CDB missing/unavailable; 16 unverified name-only matches; 11 Arabic passcode gaps; 7 Arabic entries without passcodes; 775 source image references; 0 runtime art references; 3 local image matches; 648 OCGCore fuzz-observed cards.
- Worker integration proves local Worker/workerd + real OCGCore WASM + Chromium WebRTC only. Empty ICE server list and host/prflx candidates do not prove public STUN/TURN, NAT traversal, or production Cloudflare.
- Open work remains: cancelledCpuAttacks same-turn leave/return; remaining MUST_ATTACK_MONSTER transition matrix; SELECT_SUM parity/edge cases; exhaustive ANNOUNCE_CARD opcode parity; 15 message review flags; six raw codes; CDB/Arabic/image/licensing gaps; external integrations and Android/offline/release.
- Repository tree contains 638 paths and three branches. Current audit branch vs main is diverged 1077 ahead / 2 behind; PR #2 remains Open/Draft/Not merged. Ahead count is Git ancestry, not audit findings.
- The repository ledger reconstructs #964–#1013 but does not currently contain a verifiable standalone #1050 entry. Do not infer audit numbering from CI #883 or commit-ahead count.

**Current disposition:** CI #883 is a full PASS for the source/test tree at f65f88d4. The outstanding findings above remain open because the full gate does not exercise them. No production or test code changed in this reconciliation.


## 52. Current verified state — CI #886 and last-250 reconciliation (2026-12-08)

This section supersedes the earlier “latest full gate = #883” snapshot above. The complete evidence and detailed caveats are in `AUDIT/RECONCILIATION_2026-12-08_CI886.md`.

- Latest full workflow: [CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935), run `48126338935`, SUCCESS, run head `4f671791f1a31e7987c26f7f2be6260f6a825ae4`; PR merge checkout `d64088270051b1a07ae0305009e483647f70c431`.
- Exact source/test tree is unchanged after test head `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`; branch compare to #886 snapshot HEAD shows only audit documentation commits. Latest production-source commit identified remains `4e422cca0c59be4cb29d07d9e0388a21fb1afce4`.
- #886 actual job log: Node 24.22.3, `npm ci` success, pinned OCGCore preparation success (3,343 selected CDB rows / 2,683 Lua scripts); Unit 867/867; integration 162/162; self-check PASS; real OCGCore seeded Fuzz 100/100; CPU benchmark 100/100; production build PASS; Chromium Deck-top 12/12; card-image loader 9/9; local Worker/Relay/Trystero/PrivateRoom/Lockstep 39/39; manifest and 94-message matrix generated; artifact uploaded.
- Fuzz #886: 71,639 prompts/responses, 0 rejected/unanswered; 7,247 UID identity checks / 0 mismatches; 2,948,806 projected-card checks / 0 field mismatches; 71,739 chain snapshots / 0 chain snapshot mismatches. Seven chain sessions without a separate end were terminal WIN preemptions; zero remained open after nonterminal termination.
- CPU benchmark: 100/100 completed, 0 draws/rejects; Hard 79 wins / Normal 21 in 50 valid mirrored pairs. Both policies use depth-1 heuristic; no tree search. Do not infer general competitive AI quality.
- Browser scope is limited: Deck-top test enters Title → Setup → Duel and exercises DuelScene Deck-top projection; it does not navigate into DeckEditor or test deck CRUD, all screens, Settings, or requested six-card mobile layout. The previous DeckEditor/navigation complaint is therefore **NOT_VERIFIED**, not fixed by this CI.
- Worker Relay test proves local workerd/DO/relay + Chromium WebRTC + real pinned Core peer duels; ICE server list was empty and candidates were host/prflx. No public STUN/TURN, Internet NAT traversal, separate physical networks, production Cloudflare/D1, live Discord OAuth or public Nostr Relay proof.
- Build emits a large-chunk warning (>500 kB); build success does not close performance/chunking work.
- Generated message matrix is 94 types / 15 review_required; these 15 are static review flags, not 15 confirmed defects. Current generated count supersedes older 17-flag snapshots.
- Last 250 Actions records (#637–#886): 60 success / 92 failure / 98 cancelled. Cancellation is not a test failure; failures are not automatically product defects. Representative fixture/assertion failures (#874, #878–#880) and their corrected passing follow-ups are documented in the reconciliation report. The remaining failures are not all individually root-caused and must remain unclassified.
- Current manifest: 3,208 unique IDs; 3,183 exact CDB matches; 16 name-only unverified; 9 CDB missing/unavailable (8 no-duel-data exclusions, 1 source-only); 11 Arabic passcode gaps; 7 Arabic records without passcodes; 775 source image refs; 0 runtime art refs; 3 local image matches; remote resolver configured does not prove fetch or licensing.
- Fuzz artifact reports 651 unique observed card codes, while the card manifest reports 648 OCGCore fuzz-observed cards. These are different recorded counters; reconcile the three-code delta by provenance before treating them as the same set.
- Open engine queue: cancelledCpuAttacks same-turn leave/return; remaining MUST_ATTACK_MONSTER effect-source removal/multiple groups/restricted retry/Staunch Defender replay; SELECT_SUM zero/mandatory/permutation and UI/CPU/Lockstep parity; exhaustive ANNOUNCE_CARD opcode parity; 15 message review flags; six raw Fuzz codes.
- Data/assets, external services, Android/APK, offline cold-start, visual RTL/accessibility and sustained performance profiling remain open.
- PR #2 remains Draft/Open/Not merged; main unchanged; no Production deployment.

**Next order:** P0 add real Chromium screen-route and DeckEditor CRUD/persistence/mobile-layout tests first; P1 continue pinned-Core cancelled-attacker and MUST_ATTACK_MONSTER cases, then SELECT_SUM/ANNOUNCE_CARD and Terra Firma prompt-origin trace; P1 reconcile data/message queues; P2 external/provider/device/release acceptance. Do not change production rules or merge until a focused failing case or an explicit approval justifies it.


## 53. تصحيح نطاق «آخر 250#» — إعادة بناء النقاط الحوارية #800–#1013 (2026-12-08)

توضيح لاحق من المستخدم: المقصود بآخر 250# هو نقاط التدقيق الحوارية #800–#1000 وما بعدها، وليس آخر 250 GitHub Actions run. تقرير التجميع المرجعي: `AUDIT/RECONCILIATION_AUDIT_POINTS_800_1013_2026-12-08.md`.

- عدادات المشروع أربعة ومنفصلة: Phase 0–100؛ نقاط التدقيق الحوارية #؛ commits/ahead count في Git؛ أرقام CI workflow. لا تساوي بينها.
- #800–#904 لا يوجد لها في السجلات المركزية الحالية تسلسل كامل قابل لإعادة البناء؛ #905 وما بعدها له مواد موثقة جزئياً. لا تخترع أرقاماً فرعية أو عناوين مفقودة.
- #905–#963 موثقة في Master Audit بدرجات مختلفة؛ #964–#1013 موصولة تجميعياً في ملحق M §§M.1–M.25 وHANDOFF §§25–31. ليس كل رقم بينهما له سجل حواري مستقل.
- #978 لم يظهر له سجل مستقل في Master/Handoff/Inventory/تقارير المصالحة الرئيسية التي فُحصت: UNRECONSTRUCTED.
- #1013 reconciliation commit `82276ee8dd3d0f42fd28ed61db90b4ad5029639b` إضافة توثيق handoff؛ لا يعني أنه اختبر أو أصلح no-target/replay. الحالات التي اجتازت Runtime هي فقط ما ارتبط باختبار Core وCI المحددين في الأقسام 25–50.
- نتائج CI #886 تظل اختباراً كاملاً لشجرة source/test عند `f65f88d4`، ولا تحل جميع findings. DeckEditor/full route/mobile UI E2E غير منفذة، وSELECT_SUM zero/pointer-order وcancelledCpuAttacks same-turn leave/return ما زالت مفتوحة.
- إحصاء #637–#886 هو Actions supplement فقط؛ لا يجيب عن نطاق نقاط التدقيق الذي قصده المستخدم.

**ترتيب المتابعة:** أولاً تثبيت نقاط السجل والفجوات كما في التقرير؛ ثم Browser E2E للواجهات/DeckEditor؛ ثم engine Core differential gaps؛ ثم data/security/message matrix؛ وأخيراً الخدمات العامة/Android/offline/performance. لا source fixes قبل الاختبار الموجه والدليل.


## 54. CI #903 — full gate and DeckEditor acceptance (2026-12-08)

- [CI #903](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48160411983) SUCCESS on code/test head `38b35f20f7002613b2e699f8076312f310f4052d`; all 19 substantive workflow steps passed.
- Unit 867/867; integration 162/162; Fuzz 100/100; CPU 100/100; Build; Deck-top 12/12; DeckEditor 25/25; image loader 9/9; local Worker/Relay/WebRTC/Lockstep 39/39; manifest, message matrix, artifact upload PASS.
- DeckEditor: Title and Setup entry routes; correct Back; create/add/remove; Limited/Forbidden; save/rename/reopen/full reload; dirty/Keep Editing/Discard; desktop pagination; mobile 6 columns, vertical scrolling and incremental load 48→96; no page errors.
- Settings test checks panel open and counts four preference controls plus separate mute toggle only; it does not test all settings changes/persistence. Delete deck and Import/Export are not covered. Mobile is Chromium viewport 390×844, not native Android/WebView.
- Full metrics and boundaries: `AUDIT/RECONCILIATION_2026-12-08_CI903.md`; source/test timeline: `AUDIT/RECONCILIATION_2026-12-08_DECKEDITOR_E2E.md`.
- Artifact [16216525462](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48160411983/artifacts/16216525462), 1,309,610 bytes.
- `main` remained `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Draft/Open/Not merged. CI run number is not conversational audit-point numbering.
- Next: cancelledCpuAttacks same-turn leave/return → remaining MUST_ATTACK_MONSTER cases → SELECT_SUM zero/pointer-order → ANNOUNCE_CARD parity → security/data/message reconciliation → external/device/release tests.


## 54. Latest full quality gate and DeckEditor acceptance — CI #905 (2026-12-08)

- Current branch head: `fb961d0a0cb6f453081c503bed67411688a23b18`; CI #905 run ID `48163973086` completed SUCCESS.
- All 19 substantive workflow steps passed: Unit 867/867; self-check; OCGCore/Duel integration 162/162; Fuzz 100/100; CPU benchmark 100/100; production build; Deck-top 12/12; DeckEditor 25/25; image loader 9/9; local Worker/Relay/Trystero/PrivateRoom/Lockstep 39/39; manifest; message matrix; artifact upload.
- DeckEditor acceptance: Chromium desktop 1440×900 and mobile 390×844; Title → Deck Builder and Setup → Edit Deck → Back; create/add/remove; Limited/Forbidden; save/rename/reopen/full reload; dirty marker/Keep Editing/Discard; desktop pagination; mobile six columns, vertical scroll and 48→96 incremental rendering; no page errors.
- #904 was a timing race in the browser assertion after rename: the title updated, but localStorage was read before the async persistence write settled. The test now waits for the new key and old-key removal. CI #905 passes 25/25; this does not weaken the assertion or change production rename logic.
- Artifact ID `16219646877`, size 1,309,583 bytes, ZIP SHA-256 `4adb82e3012d329cbc58457787f038d9e7bb77ddd3a1c8e25c02acdd6c0888cd`.
- main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open/Draft/Not merged.
- Remaining boundaries: delete deck, Import/Export, all routes/settings interactions, Android/WebView, real public NAT/STUN/TURN, production integrations and external trust tests.
- Next P1: reproduce `cancelledCpuAttacks` same-turn leave/return against pinned Core before changing production logic.

See `AUDIT/RECONCILIATION_2026-12-08_CI905.md` and `AUDIT/RECONCILIATION_2026-12-08_DECKEDITOR_E2E.md`.


## 55. Latest verified state — CI #911 and cancelledCpuAttacks seeded re-entry (2026-12-09)

### Latest source/test gate

- CI [#911](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48175751264), run ID `48175751264`, completed **SUCCESS** on exact branch source/test HEAD `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`; job `147865192506` completed all substantive gates.
- Unit 867/867; self-check PASS; OCGCore integration 163/163; seeded real-Core Fuzz 100/100; CPU benchmark 100/100; production build PASS; Deck-top browser 12/12; DeckEditor browser 25 assertions/0 failed on desktop 1440×900 and mobile 390×844; image loader 9/9; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep 39/39; manifest/matrix/artifact PASS.
- Fuzz: 71,639 prompts and responses; 0 rejected/unanswered; 0 guard surrender; 0 BattleCmd no-progress; max same-turn repeated BattleCmd prompts 1; 7,247 UID checks/0 mismatch; 2,948,806 projected cards/0 field mismatch; 71,739 chain snapshots/0 normalized mismatch; 651 unique raw observed card codes.
- CPU Hard 79 wins / Normal 21 wins across 100 duels; depth-1 heuristic only, not general optimal-play proof.
- DeckEditor covers creation, add/remove, banlist, save/rename/reopen/reload, dirty keep/discard, six-card mobile layout and scrolling/incremental load. Delete, Import/Export, every route and all Settings mutations remain untested. Android/WebView is not covered.
- Manifest current run: 3,208 IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact CDB matches; 16 name-only unverified; 9 unavailable; Arabic gaps 11 + 7 no-passcode; 775 source image references; 0 runtime art refs; 3 local matches. Matrix: 94 types / 15 review_required. Raw Fuzz codes 651 and manifest Fuzz-observed 648 are distinct counters; identity reconciliation stays open.
- Artifact ID `16224183945`, size 1,309,625 bytes, SHA-256 `9fc721e555647ff4016b8a00f7c2ac63166fa949169ea5ba6e727353cc23235a`.

### cancelledCpuAttacks — source fix and exact test limit

- Source commit `fb0ae063d0dfe7f942a99a309e43ff935705e0f2` removes the card UID from `cancelledCpuAttacks` on MZONE → non-MZONE MOVE and on REMOVE_CARDS.
- Final integration-test commit `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42` pins the returned physical card to face-up Attack position and verifies the raw Core BattleCmd offers the same UID after its same-turn MZONE leave/return. CI #911 integration test passes; the CPU attacks Saggi the Dark Clown without RETRY.
- Fixture caveat: the test seeds the cancellation marker directly before the leave/return. It uses real OCGCore for the card movements, BattleCmd and attack; it does not naturally trigger the marker via a CPU Hint 549 target-cancel path. Test-only Compulsory script is injected in-memory, not written to the production bundle.
- Classification: **FIXED / TESTED FOR SEEDED SAME-TURN RE-ENTRY**. Natural Hint 549 → cancellation marker → leave/return remains **NOT_RUN / NOT_PROVEN**. REMOVE_CARDS source cleanup does not yet have its own isolated assertion.

### Engine work status — don't repeat closed tests

- ANNOUNCE_CARD local evaluator and shared human/CPU filtering exist; D.D. Designator CPU and human Core tests pass. Exhaustive opcode parity remains open. #968 Fuzz diagnostics are already implemented.
- SELECT_SUM: Puppet Magic, Ritual Raven dual packed value and Black Luster Ritual select_max have real pinned-Core Runtime evidence. Remaining: Core prompt-order/permutation parity. No fabricated selects_must/zero-value card case.
- MUST_ATTACK_MONSTER: Volcanic Doomfire, Taunt target/phase-exit/target-leave/replay and Terra Firma base assertions have bounded Runtime evidence. Remaining: Staunch Defender original script replay, effect-source removal, multiple independent groups, restricted RETRY, attacker/source removal and the complete cancellation lifecycle.
- #966 generic loop theory remains NOT_CONFIRMED as a product defect. Berserk Gorilla case and losing optional-attack phase exit do not prove every replay path.
- Terra Firma's 14 SELECT_CARD / player 0 / hint 501 / seven Mirror Force candidates remain origin-unresolved; keep diagnostics.
- 94 message types / 15 review flags, CDB/Arabic/art/license gaps, raw Fuzz identity mismatch, public relay/NAT, Android/offline, performance and accessibility remain open.

### Next sequence

1. Staunch Defender real pinned-script attack-announcement/replay differential. Record actual Core target choices, can_cancel, to_m2/to_ep, RETRY and board outcome.
2. Volcanic Doomfire effect-source removal, multiple MUST_ATTACK_MONSTER groups, restricted-target RETRY and explicit CANNOT_M2 controls.
3. Decide whether natural Hint 549 cancellation can be followed by same-turn MZONE leave/return; if not reachable, document NOT_APPLICABLE from raw Core evidence. Add separate REMOVE_CARDS cleanup assertion if needed.
4. SELECT_SUM order/permutation differential; no speculative production change.
5. ANNOUNCE_CARD opcode-to-pinned-Core matrix and opponent-deck-information policy review.
6. Trace Terra Firma's 14 prompts; reconcile 15 message flags and card/Fuzz data; then external/provider/device/release gates.

### Repository safety

PR #2 is Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. CI #911 validates source/test HEAD `b56cdb7367f11fdac659ceb88c7d4debbc2e5e42`; this follow-up is documentation-only and must not be described as another source/test CI run. No main change, merge, Production deployment or production code change is part of this handoff.

Full evidence: `AUDIT/RECONCILIATION_2026-12-09_CI911.md` and M.26 in `AUDIT/MASTER_AUDIT.md`.


## 56. Staunch Defender source-backed Runtime attempt — CI #912 pending (2026-12-09)

- Confirmed exact pinned script: ProjectIgnis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `official/c92854392.lua`, blob `2e678bdb9c6b0a37cd660007bc856e5920f4710e`; project catalogue `ygo_105737`, passcode `92854392`.
- Script triggers on `EVENT_ATTACK_ANNOUNCE`, only on the opponent's turn; human selects one face-up own monster. It then applies generic `EFFECT_MUST_ATTACK` plus `EFFECT_MUST_ATTACK_MONSTER` restricted by the selected monster's real field ID until Battle Phase end.
- Added a real pinned-WASM integration case in `tests/integration/ocgcore.test.ts`, commit `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`, test path only. Test captures the selected target, subsequent BattleCmd attacker offers, `to_m2` / `to_ep`, actual hint-549 target lists, attack events and any rejected response. No production source change.
- CI [#912](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48189607022), run ID `48189607022`, job `147913667480`: **IN_PROGRESS / final outcome pending** at the time of this handoff update. Local runtime is NOT_RUN.
- Do not describe this test as passing until the final log shows its test result and the workflow conclusion. A failed test fixture is not by itself evidence of a production defect.

**Immediate next action:** inspect CI #912 logs; classify the actual Core replay and target response sequence; refine test assumptions if necessary, without changing production rules until a focused mismatch is shown.


## 57. Staunch Defender — first CI result and diagnostic retry

- CI #912 completed **FAILURE** on test commit `62bc4ab44e71d7a4683de45d7bd46eb4696cc8cf`. Unit 867/867 and project self-check passed. OCGCore integration: 163 passed / 1 failed. Fuzz, CPU, build, browser, relay and manifest steps were skipped after the integration gate failure.
- Sole failure: `Staunch Defender must offer the selected face-up Blue-Eyes target` inside the generic human select callback (`tests/integration/ocgcore.test.ts:3697`). The callback aborted before tracing the prompt, so the failed run does not tell us which Core selection generated it. Treat as **FIXTURE / PROMPT-IDENTIFICATION FAILURE, PRODUCT STATUS NOT_ESTABLISHED**; do not call it a confirmed engine bug.
- Commit `8c02262bf468a7bbb0228bebb4f9086fc6ebf727` adds diagnostic tracing to that test only. It records the UI select title/kind/candidates/chosen candidate, and raw SELECT_CARD player/hint/candidates/min/max plus human SELECT_CHAIN candidates. It chooses Blue-Eyes if present, otherwise the first offered legal candidate, to allow the test to reach later diagnostics instead of aborting at the first nonmatching prompt.
- No new workflow run was visible for `8c02262b` at this snapshot; test status for that commit remains **NOT_RUN / CI NOT OBSERVED**. No production source change.

**Next:** get the trace run; identify the exact human prompt and card codes; capture the Staunch Defender chain's accepted SELECT_CHAIN response; then assert the script's actual MUST_ATTACK/MUST_ATTACK_MONSTER behavior without assuming prompt order.


## 58. CI #913 cancelled — branch freeze before next quality run

- [CI #913](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48194399257), run `48194399257`, test head `8c02262bf468a7bbb0228bebb4f9086fc6ebf727`, completed **CANCELLED**. Job `147930249148`: Unit Tests were cancelled; subsequent gates skipped. It supplies no test result.
- Workflow configuration explicitly uses `concurrency.cancel-in-progress: true` for `quality-${{ github.workflow }}-${{ github.ref }}`. The branch moved to documentation commit `08df589b0497d68fd2426b7c6f974bd6b3fae9c6` during #913. This is consistent with the cancellation, although GitHub's internal cancel event detail is not exposed in the job summary.
- The documentation commit did not change test or production source. The test-with-trace code remains `8c02262b`. The current reconciliation commit triggers the next run on the current PR head; freeze branch changes until it completes.
- No CI pass/fail for the trace retry yet. CI #912 still records the first attempt's one fixture failure.


## 59. Latest verified handoff — CI #916 PASS / Staunch Defender covered for one pinned fixture

### Latest complete quality gate

- [CI #916](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48195168396), run ID `48195168396`, **SUCCESS** on exact source/test HEAD `33df45e662e4f5afc9856d91cbc93a559abd134b`; job `147932925464`. All substantive steps succeeded.
- Unit 867/867; project self-check PASS; OCGCore integration 164/164; seeded Fuzz 100/100; CPU benchmark 100/100; production build PASS; Deck-top browser 12/12; DeckEditor browser 25 assertions/0 failed; image loader 9/9; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep PASS; manifest, message matrix and artifact upload PASS.
- Integration's final test line explicitly passes: `Staunch Defender applies its original attack-announcement MUST_ATTACK and target restriction in pinned OCGCore`.
- Fuzz: 100/100 duels complete; 71,639 prompt responses; 0 rejected/unanswered; 0 guard surrenders; 0 BattleCmd no-progress; max repeated BattleCmd prompt count 1; 71,739 chain snapshots / 0 normalized mismatch; 7,247 UID checks / 0 mismatch; 2,948,806 projected card checks / 0 field mismatch; raw observed code counter 651. Seven chain sessions without end all occur after terminal WIN.
- CPU benchmark: 50 mirrored pairs; Hard 79–21, Normal 21–79, no draws. Depth-1 heuristic, not universal strength proof.
- Artifact ID `16234696629`, 1,309,592 bytes, SHA-256 `f1e2bd8281808c6b99264e57d86f243854a6fe6606ab5e20762ae099fc8ce841`.

### Staunch Defender — PASS with narrow scope

- Pinned original source: ProjectIgnis/CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`, `official/c92854392.lua`, passcode `92854392`, catalogue `ygo_105737`. Activation uses `EVENT_ATTACK_ANNOUNCE`, selects one face-up monster on the Trap controller's field, then registers generic `EFFECT_MUST_ATTACK` and selected-field-ID `EFFECT_MUST_ATTACK_MONSTER` until Battle Phase end.
- CI #915 raw trace showed first hint-549 candidate set `[Marshmallon, Blue-Eyes White Dragon]` before chain acceptance; the two later sets were `[Blue-Eyes White Dragon]`. The earlier test assertion incorrectly labelled the first pre-chain prompt as post-effect.
- Commit `33df45e662e4f5afc9856d91cbc93a559abd134b` makes the test capture the actual Staunch `SELECT_CHAIN` selection and separates pre-chain versus post-chain target prompts. CI #916 now proves both subsequent targets are restricted to Blue-Eyes, sees no M2/EP exit while mandatory attacks remain, records the attack, and reports no Core rejection/RETRY.
- Classification: **PASS — pinned original Staunch Defender behavior in the tested scenario**. Do not broaden this to all MUST_ATTACK_MONSTER cards or every replay/removal configuration. #966's broad generic loop remains NOT_CONFIRMED as a product defect.

### Existing findings not to reopen or overstate

- cancelledCpuAttacks source fix and seeded same-turn MZONE re-entry PASS remain as recorded in M.26 / prior handoff. Natural Hint 549 marker creation then same-turn leave/return is still NOT_RUN / NOT_PROVEN; REMOVE_CARDS branch still needs a separate assertion if no other test covers it.
- ANNOUNCE_CARD evaluator and D.D. Designator CPU/human Runtime evidence remain present; exhaustive opcode parity remains OPEN.
- SELECT_SUM Puppet Magic, Ritual Raven packed dual value, Black Luster Ritual `select_max` Runtime evidence remains present; Core pointer/order permutation OPEN. No manufactured official `selects_must` or zero-value card example.
- #968 Fuzz diagnostics already implemented; do not recreate. Terra Firma prompt trace still has 14 SELECT_CARD/player 0/hint 501 prompts with seven Mirror Force candidates, source unresolved.
- Manifest 3,208 IDs / 3,183 exact matches / 16 unverified / 9 unavailable / Arabic gaps 11 + 7 / 775 source image refs / 0 runtime art refs / 3 local matches. Message matrix 94/15 review flags. Fuzz raw 651 and manifest 648 are distinct counters; provenance reconciliation open.
- DeckEditor delete, Import/Export, all app routes, all mutable Settings, Android/WebView, external public relay/NAT/TURN, Production services, offline cold start, RTL/accessibility and sustained performance remain outside CI #916.

### Next sequence

1. MUST_ATTACK_MONSTER source lifecycle: Volcanic Doomfire continuous source removal, multiple effect groups, source/attacker leave, target disappearance and restricted-target RETRY. Use original script and raw Core traces for each.
2. cancelledCpuAttacks natural Hint 549 cancel → MZONE leave/return path; add REMOVE_CARDS cleanup assertion independently if still uncovered.
3. SELECT_SUM Core pointer/order permutation differential and ANNOUNCE_CARD full opcode-to-script matrix.
4. Terra Firma 14 prompt source investigation; classify all 15 message review flags and resolve card/Fuzz counter provenance.
5. External/provider/device/release acceptance only after permissions and test credentials: public STUN/TURN/NAT, production providers, Android/WebView, offline, accessibility/RTL and profiling.

### Repository guardrails

PR #2 remains Open / Draft / Not merged. Main SHA `dea523b07dc69c222358606f8c5887d98094d956` unchanged. CI #916 tested code/test HEAD `33df45e6`; this follow-up is docs-only. No main change, merge or Production deployment.


## 60. Latest verified handoff — CI #917 PASS / Volcanic Doomfire source removal

### CI identity and exact result

- [CI #917](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48196776883), Run ID 48196776883, Job 147938519679, completed SUCCESS at 2026-12-09 00:36:59 UTC.
- Exact tested HEAD and current pre-docs branch head: 3ee71741bf2b13f1afd6486866be1597eecc39b1.
- Unit 867/867; self-check PASS; Integration 165/165; Fuzz 100/100; CPU 100/100; Build PASS; Deck-top 12/12; DeckEditor Chromium desktop/mobile PASS; image loader 9/9; local Worker/Relay/WebRTC/Lockstep PASS; manifest, message matrix, artifact upload PASS.
- Commit 3ee71741 changed tests/integration/ocgcore.test.ts only; it is test-only. No production source change in this commit.
- Artifact ID 16232918799, 1,309,614 bytes, SHA-256 9f022b4fa2b743e26c3020cea977b4a6b7056041b9d0a157d114a08d5fd5d43a.

### Volcanic Doomfire source-removal — bounded PASS

- New pinned-WASM test: Volcanic Doomfire source removal clears its continuous mandatory-attack and target restrictions.
- Doomfire passcode 32543380. The fixture checks the original bundled Doomfire script for MUST_ATTACK, MUST_ATTACK_MONSTER, MZONE range and Battle Phase condition, and loads original Compulsory Evacuation Device script.
- Core initially restricts CPU hint-549 target selection to Doomfire. The accepted Compulsory chain returns Doomfire to the human hand. The subsequent Core hint-549 prompt includes Saggi and Feral Imp and excludes Doomfire; to_m2 and to_ep return true; CPU attacks a remaining monster; rejected responses = 0.
- This proves recalculation after the continuous source leaves MZONE for this scenario. It does not prove every MUST_ATTACK_MONSTER group, target disappearance, source/attacker removal, restricted RETRY, or natural cancelledCpuAttacks marker lifecycle. No production fix was added or required by this test.

### Other measured gates and limitations

- Fuzz: 71,639 prompts/responses; 100/100 completed; 0 unanswered/rejected/guard surrender; 0 BattleCmd no-progress; 71,739 snapshots / 0 mismatch; 7,247 UID checks / 0 mismatch; 2,948,806 projected-card checks / 0 field mismatch; 651 raw observed codes. Seven non-ended chain sessions were all after terminal WIN.
- CPU: 50 valid mirrored pairs; Hard 79 wins / 21 losses; Normal 21 wins / 79 losses; no draws; depth-1 heuristic only.
- Manifest 3,208 IDs / 3,343 CDB / 2,683 Lua / 3,183 exact / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source art refs / 0 runtime art refs / 3 local matches. Matrix 94 message types / 15 review_required. Raw Fuzz 651 vs manifest 648 remains a provenance mismatch, not a reconciled card list.
- Browser: Deck-top 12 scenarios; DeckEditor desktop 1440×900 and mobile 390×844 with no page errors; image loader 9 scenarios against local cross-origin HTTP server.
- Build warnings include >500 kB chunks; nonblocking. Local network tests do not prove public STUN/TURN/NAT, Production relay, Cloudflare D1, OAuth or Nostr. Android/WebView, physical device, offline, RTL/accessibility and sustained profiling remain NOT_RUN. Delete/Import/Export/all routes/all Settings mutations remain incomplete.
- PR #2 Open/Draft/Not merged; main unchanged at dea523b07dc69c222358606f8c5887d98094d956.

### Next P1 sequence

1. MUST_ATTACK_MONSTER: multiple groups, target disappearance, source/attacker departure, restricted RETRY.
2. cancelledCpuAttacks: natural Hint 549 cancellation → same-turn MZONE leave/return; independent REMOVE_CARDS assertion.
3. SELECT_SUM pointer/order permutation.
4. ANNOUNCE_CARD exhaustive opcode parity.
5. Terra Firma 14 prompt origin; 15 message review flags; 651/648 card-code provenance.
6. Public networking, provider, Android/device, offline, RTL/accessibility and release proof.

**Freeze the branch during the next CI run.** The workflow uses cancel-in-progress; after this documentation-only reconciliation, do not push another commit until the next run is complete.

## 61. Latest verified handoff — CI #926 / two independent Taunt groups

- [CI #926](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48255797557), Run ID 48255797557, Job 148137072543, completed SUCCESS at 2026-12-09 07:57:44 UTC.
- Exact tested HEAD: `154b1ded161d668cb668047217f955a383327468`. Unit 867/867; self-check PASS; pinned OCGCore Integration **166/166**; Fuzz 100/100; CPU 100/100; Build PASS; Deck-top 12/12; DeckEditor desktop/mobile PASS; image loader 9/9; local Worker/Relay/WebRTC/Lockstep PASS; manifest, message matrix and artifact PASS.
- New test: `two independent Taunt effects preserve both selected targets in pinned OCGCore`, 68.180 ms. Uses two original Taunt copies (90740329) and original pinned script revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`; targets Marshmallon and Blue-Eyes, unrelated Saggi excluded.
- Core asks the defending player (player 0) to choose among the two different `MUST_ATTACK_MONSTER` effect targets. Both attack-target prompts expose exactly the two effect targets; no rejected responses / RETRY. Taunt-only leaves `to_m2` and `to_ep` true because it does not register generic `MUST_ATTACK`.
- Bounded PASS only. Mixed Taunt + Staunch, target disappearance, source/attacker departure and restricted RETRY remain OPEN/NOT_PROVEN.
- Fuzz: 71,639 prompts/responses; 100/100 completed; zero unanswered/rejected/guard surrender/no-progress; 71,739 snapshots, 7,247 UID checks, 2,948,806 projected-card checks with zero mismatches; 651 raw codes. Seven unclosed chain sessions followed terminal WIN only.
- CPU: 50 valid mirrored pairs; Hard 79–21; Normal 21–79; zero draws; depth-1 heuristic only.
- Manifest: 3,208 IDs / 3,343 CDB / 2,683 Lua / 3,183 exact / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source art refs / 0 runtime art refs / 3 local matches. Matrix 94 types / 15 review_required. Raw Fuzz 651 vs manifest 648 remains unresolved provenance.
- Artifact ID 16259559888, 1,309,572 bytes, SHA-256 `2a3bc9b9d0c0cd696f2f60533ac9de20c4f6126e6aa7a9976c10fbb44701c0c8`.
- History #919–#925 preserved in the detailed report; test-development failures/cancellation were fixture/observer problems, not evidence of a production regression.
- Full report: `AUDIT/RECONCILIATION_2026-12-09_CI926_MUST_ATTACK_GROUPS.md`.
- Next: mixed effect families / target disappearance / source-attacker departure / restricted RETRY; then natural cancelledCpuAttacks Hint-549 lifecycle + isolated REMOVE_CARDS; SELECT_SUM permutation; ANNOUNCE_CARD full opcode parity; Terra Firma prompts; data/message/network/device/release gates.

**Freeze branch during the next CI run.** Workflow uses cancel-in-progress. PR #2 remains Open/Draft/Not merged; main remains unchanged; no merge or Production deployment.



## 62. CI #928 PASS — mixed original Taunt + Staunch Defender groups; target departure coverage reconciliation (2026-12-09)

### Exact CI identity

- [CI #928](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48257951214), run ID `48257951214`, job `148144248914`, completed **SUCCESS** on exact test HEAD `3c09db6140b92f4ba6bb5546b98b89caae66f1cc`.
- All 19 substantive quality-gate steps completed successfully: locked install, pinned Project Ignis data, Unit, self-check, OCGCore integration, seeded Fuzz, CPU benchmark, production build, Deck-top browser, DeckEditor desktop/mobile, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact upload.
- Unit tests: 867/867 PASS. Pinned OCGCore integration: **167/167 PASS**, 0 fail/cancelled/skipped.
- The test commit `3c09db6140b92f4ba6bb5546b98b89caae66f1cc` changed `tests/integration/ocgcore.test.ts` only. No production source, card script, CDB, workflow or main-branch change.
- Artifact ID `16262101110`, size `1,309,598 bytes`, ZIP SHA-256 `48fa0367063d0d309e71e56748ddae336abd430a4b5229d875225e7ce5e4616f`.

### Mixed Taunt + Staunch — bounded PASS

- New test: `Taunt and Staunch Defender expose distinct original mandatory-attack targets to the defender in pinned OCGCore` (71.670 ms).
- Uses pinned Project Ignis/CardScripts revision `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`; original Taunt passcode `90740329` and original Staunch Defender passcode `92854392`. The test checks the original Lua scripts for their field-ID-based `EFFECT_MUST_ATTACK_MONSTER`; Staunch additionally registers generic `EFFECT_MUST_ATTACK` on `EVENT_ATTACK_ANNOUNCE`.
- Taunt selects Marshmallon; Staunch selects Blue-Eyes White Dragon; Saggi is an unrelated decoy. The live Core prompt asks the defending human (player 0) to choose between the two distinct original effect targets. The raw options contain both intended monsters and exclude Saggi; the adapter response is one legal Core option.
- Staunch keeps M2/EP unavailable while a CPU attacker remains. Two CPU attacks resolve only against the two allowed targets. Rejected responses / RETRY = 0.
- Classification: **PASS for this exact mixed original-script fixture**. Do not generalize to all mixed families or all source/attacker departure and replay states.

### Existing target-disappearance tests confirmed in the same passing integration run

The current `tests/integration/ocgcore.test.ts` already contains and CI #928 executed these two distinct cases; they are not new additions in commit #928:

1. `Taunt does not offer another monster after its selected target leaves before the next BattleCmd`: Taunt restricts CPU to Feral Imp; one Battle Ox destroys it; Blue-Eyes remains as a decoy; the next Core BattleCmd offers no remaining attacker and does not retarget Blue-Eyes. No rejected response.
2. `Taunt target leaving during attack replay does not permit retargeting to another monster`: after a real Battle Ox attack declaration, the human chains Compulsory Evacuation Device against Taunt's Feral Imp target; it returns to hand before replay. Core does not redirect the attack to Blue-Eyes; the attacker remains, no battle damage is dealt, and no response is rejected.

Together with the prior #917 Volcanic Doomfire source-removal PASS, these establish bounded coverage for (a) target leaving before a later BattleCmd, (b) target leaving during attack replay, and (c) a continuous effect source leaving MZONE. They do not establish every possible departure ordering, multiple attacker/source departure combinations, or every restricted RETRY path.

### Current MUST_ATTACK_MONSTER status after #928

- **PASS (bounded):** Staunch Defender single original target; Volcanic Doomfire continuous-source removal; two independent Taunt effects; mixed Taunt + Staunch effect families; Taunt target disappearance before next BattleCmd; Taunt target disappearance during attack replay.
- **OPEN / NOT_PROVEN:** the attacker itself leaving MZONE while the mandatory target restriction remains active; other source/attacker departure orderings; restricted-target response rejection followed by Core RETRY/re-prompt and legal recovery; full matrix of multiple groups and target disappearance combinations.
- No production defect has been demonstrated by these passing scenarios. Do not add a production patch without a pinned-Core versus adapter differential and raw prompt/response evidence.

### Next ordered work

1. Build a source-backed pinned-Core fixture where the **attacker** leaves MZONE while the Taunt/Staunch/Doomfire mandatory-target effect is still active; first prove the exact original script and trigger order, then assert Core's next BattleCmd and phase flags.
2. Investigate a real, valid restricted-target RETRY path. Do not manufacture a rejection by corrupting a response unless the test explicitly labels it as adapter rejection-path injection rather than an authentic Core legality case. Capture raw Core prompt, attempted response, RETRY prompt and final board/phase state.
3. Preserve all six bounded PASS cases above; no repeat unless a new differential requires them.
4. Continue `cancelledCpuAttacks` natural Hint-549 cancellation → same-turn MZONE leave/return, plus independent `REMOVE_CARDS` cleanup assertion.
5. Then SELECT_SUM pointer/order permutation, ANNOUNCE_CARD opcode parity, Terra Firma prompt origin, message/data provenance and external/device/release gates.

### Repository safety and numbering

- This entry is a reconciliation of CI #928, not a new conversational audit point. CI run number 928 is not an audit-point number; do not infer #1014 or advance the point counter from it.
- PR #2 remains Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. No merge, main change or Production deployment.
- The next documentation update will trigger a new workflow because the branch workflow uses `cancel-in-progress: true`; freeze the branch until that workflow completes.


## 63. CI #929–#932 — attacker departure under Taunt; fixture reconciliation (2026-12-09)

Full evidence: `AUDIT/RECONCILIATION_2026-12-09_CI929_CI932_ATTACKER_DEPARTURE.md`.

### Baseline #929
- CI [#929](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48282804451), run ID `48282804451`, completed **SUCCESS**. The head commit `c16864bd917719476cc3618b01c2500b56f77013` changed only `AUDIT/HANDOFF_LATEST.md`; source/test HEAD remained `3c09db6140b92f4ba6bb5546b98b89caae66f1cc`.
- Unit 867/867; OCGCore integration 167/167; Fuzz 100/100; CPU benchmark 100/100; production build, Deck-top, DeckEditor desktop/mobile, image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, 94-message matrix / 15 review_required and artifact upload all PASS.
- Artifact ID `16272462764`, 1,309,610 bytes, ZIP SHA-256 `8999e9108cd5d917cb2a5992b1b8174875b7c317523ab061cd568264571216af`.

### #930 and #931 — retained fixture failures, not product defects
- Test-only commit `2a4b6730871916d4ee0d15f381c313d48be50967` added a pinned-Core scenario in which original Taunt selects Feral Imp, original Compulsory Evacuation Device removes one CPU attacker, and a second CPU attacker should remain restricted to Feral Imp.
- CI [#930](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48285822494) ended **FAILURE**: Unit 867/867 and self-check PASS; integration 167/168, one failure at the assertion that expected the opponent's hidden hand card to retain its face-up `def.name`. All later substantive gates were skipped. Opponent-hand privacy intentionally anonymizes card definitions after MZONE → HAND; this was an invalid UI-projection assertion, not evidence that Core failed to move the attacker.
- Test-only commit `3758cefe04398959ade737fd7f2993a9d37ae4a6` captured the attacker UID before the move. CI [#931](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48287684124) also ended **FAILURE** at a second invalid assertion: the anonymized hand projection did not preserve that UID, even though the observer had captured a MOVE event for the pre-move UID. Integration remained 167/168; later substantive gates were skipped.
- Both failed runs are retained as **TEST FIXTURE / REPRESENTATION ASSUMPTION FAILURES**. Neither establishes a defect in `src/ocgcore/duel.ts` or pinned OCGCore. No production code or card script was changed.

### #932 — bounded PASS
- Test-only commit `0f8178fe0013ff200044d09413d5b68bf328b73e` changed the assertion to use the raw emitted MOVE event for the exact pre-captured attacker UID and explicitly require `from === 'mzone'` and `to === 'hand'`. It also requires the remaining attacker to be both offered and selected in the subsequent BattleCmd.
- CI [#932](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48288074130), run ID `48288074130`, job `148247963306`, completed **SUCCESS** on exact source/test HEAD `0f8178fe0013ff200044d09413d5b68bf328b73e`. The new line explicitly passed: `Taunt keeps its mandatory target restriction when the selected CPU attacker leaves MZONE`. OCGCore integration **168/168**, 0 fail/cancelled/skipped. All 19 substantive quality-gate steps passed.
- Unit 867/867; self-check PASS; integration 168/168; seeded Fuzz 100/100; CPU benchmark 100/100; production build PASS; Deck-top browser PASS; DeckEditor desktop/mobile PASS; image loader PASS; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep PASS; card/script/image/Arabic manifest PASS; OCGCore message matrix 94 types / 15 review_required PASS; artifact upload PASS.
- Fuzz details: 71,639 prompts/responses; 0 unanswered, 0 rejected, 0 guard surrender; 100/100 duels completed; 0 BattleCmd no-progress; max repeated BattleCmd prompt 1; 71,739 field/chain snapshots with 0 normalized mismatch; 7,247 UID move checks with 0 mismatch; 2,948,806 projected-card checks with 0 field mismatch; 651 raw unique observed card codes. Seven chain sessions remained open only after terminal WIN; zero after other termination.
- CPU: 50 valid mirrored pairs / 100 duels; Hard 79 wins–21 losses, Normal 21–79, zero draws or rejected responses. This remains a depth-1 heuristic benchmark, not an optimal-play or general strength proof.
- Artifact ID `16276061823`, size 1,309,590 bytes, ZIP SHA-256 `7cba1ade197eae5a42e718c80c614e68b4d718a4bc0117f67b56722e000c7e18`.
- Manifest/message limitations remain: 3,208 catalogue IDs; 3,343 CDB rows; 2,683 Lua scripts; 3,183 exact passcode matches; 16 name-only unverified; 9 unavailable; Arabic gaps 11 + 7; 775 source image references; 0 runtime art refs; 3 local image matches; raw Fuzz unique codes 651 vs manifest Fuzz-observed 648 remains a provenance reconciliation. The 94/15 message matrix is a review queue, not 15 confirmed defects.
- This closes only the tested attacker-departure ordering: one CPU attacker declares, original Compulsory sends that attacker from MZONE to HAND, Core offers and CPU selects the remaining attacker, and the original Taunt target remains the only target (Feral Imp; Blue-Eyes excluded). No production fix was needed or made.
- Local relay/ICE tests do not prove public STUN/TURN/NAT traversal, Production Worker/D1 or external OAuth/Nostr. Android/WebView, physical device, offline, RTL/accessibility and sustained profiling remain NOT_RUN. DeckEditor delete, Import/Export, every route and all mutable Settings remain incomplete.
- PR #2 remains Open / Draft / Not merged; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; no merge or Production deployment. No conversational audit point is inferred from CI run numbers.

### Next ordered work
1. Restricted-target RETRY / re-prompt / legal recovery. Any injected invalid response must be explicitly labelled **adapter-rejection-path injection**, not a naturally occurring in-game legal choice or product exploit.
2. Natural `cancelledCpuAttacks` Hint 549 marker creation followed by same-turn MZONE leave/return; keep the existing seeded-marker test's scope distinct. Add an isolated `REMOVE_CARDS` cleanup assertion only if the real Core path can be established.
3. SELECT_SUM Core pointer/order permutation differential.
4. ANNOUNCE_CARD exhaustive opcode-to-pinned-Core parity and information policy.
5. Terra Firma 14 prompt-origin tracing; 15 message review flags; Fuzz 651/manifest 648 provenance reconciliation.
6. External networking/provider, Android/device, offline, RTL/accessibility, performance and release acceptance.

**Freeze the branch during each quality run.** The workflow concurrency group uses `cancel-in-progress: true`. All test/source commits for this sequence changed `tests/integration/ocgcore.test.ts` only; no production source changed.

## 64. CI #933 PASS — adapter-injected restricted-target RETRY and legal fallback recovery (2026-12-09)

- CI [#933](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48289715921), run ID 48289715921, job 148253661272, completed **SUCCESS** on exact source/test HEAD 555834fadf79f00a03cc8f0ead021b2c846e864c.
- Test-only commit 555834fadf79f00a03cc8f0ead021b2c846e864c changed tests/integration/ocgcore.test.ts only. No production source, card script, CDB, workflow, or main-branch change.
- New test: adapter-injected invalid Taunt target response exercises Core RETRY and legal recovery. It uses the original pinned Taunt script, Taunt passcode 90740329, Feral Imp as the selected target, Blue-Eyes White Dragon as an unrelated decoy, and Battle Ox as CPU attacker.
- The real Core hint-549 prompt initially contains exactly Feral Imp. The adapter's normal answer is first observed as SELECT_CARD [0]. The test then deliberately injects SELECT_CARD [999] from the adapter exchange callback. This is explicitly an adapter-response fault injection, not a natural player action and not evidence of a live exploit.
- Pinned OCGCore rejects the invalid response and emits one retry, recorded as SELECT_CARD#1. The same restricted prompt is presented again; OcgDuel's fallback supplies SELECT_CARD [0], which Core accepts. Battle Ox attacks Feral Imp, and Blue-Eyes remains on the field without becoming a target.
- Classification: **PASS — adapter-injected Core RETRY/re-prompt/legal-fallback recovery path**. It does not prove that an ordinary legal player selection can naturally trigger this rejection, nor does it close every possible Core retry type or restricted-target lifecycle.
- Integration output: **169 tests / 169 pass / 0 fail / 0 cancelled / 0 skipped**. New test passed in 92.58557 ms. Unit tests 867/867; project self-check PASS.
- All 19 substantive quality-gate steps succeeded: locked install, pinned Project Ignis preparation, Unit, self-check, OCGCore integration, seeded Fuzz, CPU benchmark, production build, Playwright/Chromium setup, Deck-top browser, DeckEditor desktop/mobile, image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, card/script/image/Arabic manifest, OCGCore message matrix, and artifact upload.
- Fuzz: 100/100 duels complete; 71,639 prompts and responses; 0 unanswered; 0 rejected; 0 guard surrender; 0 BattleCmd no-progress; max identical BattleCmd prompt count 1; 71,739 field/chain snapshots / 0 normalized chain mismatch; 7,247 UID move checks / 0 mismatch; 2,948,806 projected-card checks / 0 field mismatch; 651 raw unique observed codes. Seven chain sessions without CHAIN_END occurred only after terminal WIN; zero after other termination.
- CPU benchmark: 50 valid mirrored pairs / 100 duels; Hard 79 wins / 21 losses; Normal 21 wins / 79 losses; 0 draws; 0 rejected responses. This is still a depth-1 heuristic benchmark, not proof of optimal play.
- Browser/other gates: Deck-top PASS; DeckEditor Chromium PASS at desktop 1440x900 and mobile 390x844; real Phaser image-loader PASS against local cross-origin HTTP server; local Worker/Relay/Trystero/WebRTC PASS; manifest and message matrix generation PASS. The matrix continues to report 94 message types and 15 handler-review flags; review flags are not 15 confirmed bugs.
- Artifact ID 16276795769, 1,309,616 bytes, SHA-256 e066994a826138beba74ebfe2580759ac6cfb904e455001cb31d25ffc737b847.
- Data/provenance limitations remain: raw Fuzz unique codes 651 vs manifest Fuzz-observed 648 require reconciliation; last fully reconciled manifest values remain 3,208 catalogue IDs / 3,343 CDB rows / 2,683 Lua / 3,183 exact matches / 16 name-only / 9 unavailable / Arabic gaps 11 + 7 / 775 source art references / 0 runtime art references / 3 local matches. Do not treat generated report success as proof that these unresolved categories are closed.
- Local Worker/ICE test does not establish public STUN/TURN/NAT traversal, Production Worker/D1, OAuth or Nostr relay readiness. Android/WebView, physical device, offline, RTL/accessibility and sustained profiling remain NOT_RUN. DeckEditor delete, Import/Export, every route and every mutable Settings operation remain incomplete.
- PR #2 remains Open / Draft / Not merged. Main remains dea523b07dc69c222358606f8c5887d98094d956. No merge or Production deployment. CI number #933 does not create an audit-point number.

### Next ordered work after #933
1. Natural cancelledCpuAttacks lifecycle: determine from pinned Core whether a real Hint 549 cancel can be accepted and then followed by same-turn MZONE leave/return. Keep this separate from the already passing seeded-marker re-entry fixture.
2. Isolated REMOVE_CARDS cleanup coverage: establish a real Core path that emits REMOVE_CARDS and assert marker cleanup independently; do not simulate an unrelated message or claim coverage from static inspection alone.
3. Keep natural restricted-target RETRY as NOT_PROVEN unless a valid in-game/Core-generated situation is found. The current PASS is specifically adapter-injected invalid-response recovery.
4. SELECT_SUM Core pointer/order permutation differential.
5. ANNOUNCE_CARD exhaustive opcode-to-pinned-Core parity and information policy.
6. Terra Firma 14 prompt origin; 15 message review flags; Fuzz 651/manifest 648 provenance.
7. External networking/provider, Android/device, offline, RTL/accessibility, performance and release acceptance.

**Freeze the branch during each quality run.** The workflow uses cancel-in-progress. All test/source commits in #929–#933 changed tests/integration/ocgcore.test.ts only; no production source changed.

## 65. CI #934–#939 PASS — natural Hint 549 cancellation marker and same-turn leave/return (2026-12-09)

Full evidence: AUDIT/RECONCILIATION_2026-12-09_CI934_CI939_NATURAL_CANCELLED_ATTACKER.md.

### Final verified outcome — CI #939

- CI [#939](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48294166601), run ID 48294166601, job 148269070427, completed **SUCCESS** on exact test HEAD f1639c9b860c80b78d3c67e7ca24879370e97767.
- New test "a natural Hint 549 cancellation marker is cleared by same-turn MZONE leave and return" passed in **99.516833 ms**. Full OCGCore integration: **170/170 PASS**, 0 failures, 0 cancelled, 0 skipped.
- Test-only commit f1639c9b860c80b78d3c67e7ca24879370e97767 changed tests/integration/ocgcore.test.ts only. No production source, original Lua, CDB, workflow, main, or deployment change.
- All 19 substantive quality gates passed: locked install; pinned Project Ignis data; Unit; self-check; OCGCore integration; seeded Fuzz; CPU benchmark; production build; Playwright/Chromium setup; Deck-top browser; DeckEditor desktop/mobile; Phaser image-loader browser; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep; card/script/image/Arabic manifest; OCGCore message matrix; artifact upload.
- Unit tests: 867/867 PASS; project self-check PASS.

### What the natural lifecycle fixture actually proves

- Uses the original pinned Taunt script and verifies its EFFECT_MUST_ATTACK_MONSTER plus GetRealFieldID behavior. Taunt selects Blue-Eyes White Dragon as the mandatory target; Feral Imp remains an attractive but disallowed decoy for CPU target scoring.
- The CPU Battle Ox reaches the real Core hint-549 target-selection prompt. The Core candidate list contains only Blue-Eyes White Dragon and can_cancel=true. The CPU adapter naturally returns its ordinary null-index SELECT_CARD cancellation; the test does not inject an invalid response and does not seed cancelledCpuAttacks manually.
- After Core accepts that cancellation, the test asserts the cancelled-attacker marker is present before Main Phase 2.
- Pot of Greed is then activated in Main Phase 2 to open a real chain window.
- For the later same-turn MZONE movement, the test replaces the Compulsory Evacuation Device Lua in the in-memory test bundle only with a purpose-built return effect. It sends the same Battle Ox to its owner's hand and Special Summons it back face-up in Attack Position. This is explicitly not the official Compulsory Evacuation Device script/effect and is not written to production assets.
- Two raw MOVE events must refer to the same pre-captured physical UID and show exactly MZONE to HAND followed by HAND to MZONE. The marker must be present before Main Phase 2 and absent on the return event; the turn number before cancellation and after re-entry must match. Rejected Core responses: 0.
- Classification: **PASS — natural Core-accepted Hint 549 cancellation creates the marker; same-turn MZONE departure clears it, and the same physical attacker can return to MZONE.**
- Scope limit: this new test proves marker creation and cleanup on this natural cancellation/move-return ordering. It does **not itself** assert that the returned attacker is offered for another attack after re-entry. The prior seeded-marker re-entry test separately proves eligibility after a marker seeded by the fixture. Keep these two evidence scopes distinct.

### Diagnostic attempt chronology retained

All commits below changed tests/integration/ocgcore.test.ts only; none changed production behavior.

- CI [#934](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48291752948), test commit d10ba4b9460aa704d3d972eae7fac9c34e1edf5f, **FAILURE**. Initial unrestricted fixture had no Taunt restriction. CPU filters losing attack pairs at BattleCmd and exits to M2 before Core creates hint 549, so there was no natural cancellation prompt. This is a test-design failure, not a confirmed product defect.
- CI [#935](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48292254099), commit 9dce63eb7379607f7488540db1f141175de6b420, **FAILURE**. Added original Taunt and restricted target Blue-Eyes, but the fixture forced TO_BP only once before Taunt's activation chain. After Taunt resolved, Core returned to a CPU Main Phase 1 idle prompt; the CPU selected Pot of Greed instead of entering battle. The test never reached natural hint 549.
- CI [#936](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48292762563), commit 5f037a891b9c0636a052c52f069392b082462d9d, **FAILURE**. Added focused CPU BattleCmd/SELECT_CARD trace; the trace had no matching CPU BattleCmd or hint-549 entry, confirming the path was not reached.
- CI [#937](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48293153898), commit 1bfe791d40ec4fe03b7ee5e2833ab5ffb5aa2c98, **FAILURE**. Added raw message trace for all players and enum-name decoding. It explicitly showed Taunt's human target selection as SELECT_CARD hint 514, then a further CPU SELECT_IDLECMD while to_bp=true and Pot of Greed remained available; no SELECT_BATTLECMD / hint 549 was reached. This revealed that resolving the Taunt chain had returned the CPU to M1.
- CI [#938](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48293704977), commit b1be59e004edb623e13b05c40294a5125897daaf, **FAILURE**. Enum-name diagnostics made the message order readable but did not yet change the phase re-entry behavior; the scenario still did not reach the natural target prompt.
- CI [#939](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48294166601), commit f1639c9b860c80b78d3c67e7ca24879370e97767, **SUCCESS**. The test now sends TO_BP again when Taunt's activation chain has resolved and Core re-requests M1, but stops doing so after Main Phase 2. This reaches the actual BattleCmd and hint-549 prompt, then completes the full same-turn lifecycle described above.
- Preserve all five failed diagnostic attempts as fixture/observer/order corrections. None demonstrates a production engine bug; the final success required only test orchestration and tracing.

### CI #939 extended quality evidence

- Seeded Fuzz: 100/100 duels completed; 71,639 prompts and 71,639 responses; 0 unanswered; 0 rejected; 0 guard surrender; 0 BattleCmd no-progress; maximum repeated identical BattleCmd prompt count 1.
- Fuzz identity/state: 71,739 field/chain snapshots with 0 normalized chain mismatches; 7,247 UID move checks with 0 mismatches; 2,948,806 projected-card checks with 0 field-state mismatches; 651 raw unique observed card codes. Seven chain sessions without CHAIN_END occurred only after terminal WIN; zero remained open after other termination.
- CPU benchmark: 50 valid mirrored pairs / 100 duels; Hard 79 wins / 21 losses / 0 draws; Normal 21 wins / 79 losses / 0 draws; 0 rejected responses. It remains a depth-1 heuristic benchmark, not optimal-play proof.
- Production build PASS; Deck-top browser PASS; DeckEditor desktop 1440x900 and mobile 390x844 PASS; real Phaser image-loader browser PASS; local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep PASS; manifest and message matrix generation PASS.
- OCGCore message matrix remains 94 types / 15 handler-review flags; these are review flags, not 15 confirmed defects.
- Artifact ID 16278869824, size 1,309,596 bytes, ZIP SHA-256 b26f552a789de135fff96cd5846c81d4fce0ebb765527309c7dfa837cd6d01cf.
- Fuzz raw unique count 651 vs manifest Fuzz-observed 648 remains an open provenance discrepancy. Last reconciled manifest totals remain 3,208 catalogue IDs / 3,343 CDB rows / 2,683 Lua scripts / 3,183 exact passcode matches / 16 name-only unverified / 9 unavailable / Arabic gaps 11 + 7 / 775 source image references / 0 runtime art references / 3 local image matches.
- Public STUN/TURN/NAT, production relay/D1, OAuth/Nostr, Android/WebView/physical device, offline cold-start, RTL/accessibility, sustained profiling, DeckEditor delete/Import/Export, all routes and mutable Settings remain NOT_RUN or incomplete.

### Repository and next operation

- PR #2 remains Open / Draft / Not merged; main remains dea523b07dc69c222358606f8c5887d98094d956. No merge, main edit or Production deployment.
- Natural marker creation and same-turn marker cleanup now have bounded PASS. The separate REMOVE_CARDS cleanup branch is still **OPEN / NOT_PROVEN**; do not claim it is covered by the MZONE move test.
- Next operation: locate a real pinned-Core path that emits REMOVE_CARDS, then add an isolated assertion that the marker clears on that exact message. Do not synthesize the message or infer coverage from the static cleanup branch.
- After that: SELECT_SUM pointer/order permutation, ANNOUNCE_CARD opcode parity, Terra Firma prompt source, message/data provenance and external/device/release gates.

**Freeze branch during quality runs.** The workflow uses cancel-in-progress=true. This entire #934–#939 sequence changed test code and test-only in-memory fixtures only; production source and original card data were not modified.


## 66. CI #943 PASS — real Core REMOVE_CARDS cleanup after natural Hint 549 cancellation (2026-12-09)

- [CI #943](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48298168418), Run ID 48298168418, Job 148282984683, SUCCESS on exact test HEAD 70fb616ecb6a2a4380c65da0a04e5f520483b88e.
- Test: real Core REMOVE_CARDS message clears a naturally cancelled CPU attacker marker; 83.211016 ms.
- Original Taunt creates the actual Hint 549 target restriction. CPU Battle Ox naturally returns the cancelable null-index selection; after Core accepts it, the marker and physical UID are captured before M2. Pot of Greed opens the real M2 chain.
- A test-only in-memory Lua replacement on the Compulsory Evacuation Device card identity calls Duel.RemoveCards on Battle Ox. This is not the official card script/effect and is not written to production assets.
- The test wraps duel.update because raw Core messages are applied there, not delivered as active-player prompts to exchange(). It observes exactly one real REMOVE_CARDS before the original handler, verifies marker/card present before, calls original update, then verifies marker/card absent after. Payload is controller 1, MZONE, exact observed sequence, face-up Attack position. Same turn; 0 rejected responses.
- CI #943: Unit 867/867; integration 171/171; self-check PASS; all 19 substantive gates PASS. Fuzz, CPU benchmark, build, Deck-top, DeckEditor desktop/mobile, Phaser image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest, message matrix and artifact upload all succeeded.
- Artifact 16281776907 / 1,309,556 bytes / SHA-256 f1e67139f9e42682e652c0aa66b67db06a2d748a9906af8f7e6bcd93f3754227.
- CI #942 (Run 48297411359) failed at this new integration test: 170/171 passed; REMOVE_CARDS count was 0 because the test observed through the prompt callback. This is a test observer/fixture failure, not a demonstrated production defect. CI #943 moved observation to duel.update and passed. Preserve both runs.
- Bounded conclusion: REMOVE_CARDS cleanup is now runtime-tested after a natural Hint 549 cancellation. No claim that the removed attacker returns, receives another attack, or that all cancellation/replay cases are closed.
- Full report: AUDIT/RECONCILIATION_2026-12-09_CI943_REMOVE_CARDS.md.

### Current ordered continuation

1. Remaining natural Core-driven MUST_ATTACK_MONSTER / restricted-target RETRY and source/attacker/replay combinations; do not repeat CI #911/#928/#932/#933/#939/#943 bounded passes.
2. SELECT_SUM raw Core pointer/order permutation, reusing authentic Ritual fixtures.
3. ANNOUNCE_CARD exhaustive opcode parity against pinned official scripts.
4. Terra Firma's 14 SELECT_CARD / player 0 / hint 501 prompt source.
5. Reconcile 15 message review flags and raw Fuzz 651 vs manifest 648 by identity.
6. Data/CDB/Arabic/artwork provenance, all app routes and DeckEditor delete/import/export/settings, responsive/RTL/accessibility.
7. Public networking/providers, Android/WebView/physical device, offline cold-start, sustained profiling and final release gate.

PR #2 remains Open/Draft/Not merged; main unchanged at dea523b07dc69c222358606f8c5887d98094d956. CI #943 is a workflow run number, not a conversational audit point; no #1014 is created. Freeze the branch during each CI run.


## 67. CI #943 regression revalidation — SELECT_SUM and ANNOUNCE_CARD historical workstreams

The complete CI #943 integration suite (171/171 PASS) re-executed the following existing real pinned-Core tests on d50effc564209f98371c67f6bba11183aeaf7b93:

- SELECT_SUM: Puppet Magic exact Level sum PASS (53.907990 ms); Ritual Raven packed dual-value Ritual Level PASS (67.281620 ms); Black Luster Ritual select_max PASS (61.971645 ms).
- ANNOUNCE_CARD: CPU D.D. Designator non-Extra filter PASS (59.562021 ms); human D.D. Designator Core-legal menu PASS (74.182186 ms); CPU Prohibition announcement PASS (60.135521 ms).

This revalidates existing bounded cases for the historical #955/#963 and #949–#954/#960–#962 workstreams. Still open: SELECT_SUM pointer/order permutation; live selects_must and authentic zero-value edge (no current official bundled path identified); exhaustive ANNOUNCE_CARD opcode parity and information-policy review. Do not mark these workstreams globally complete.

Historical #964 Fuzz #837 remains incomplete at 81 duels; the CI #943 100-run Fuzz gate is a separate run and does not rewrite it. #978 remains UNRECONSTRUCTED and #1013 documentation-only. No #1014 is created from CI #943.


## 68. CI #945 full run and corrected next priority

CI #945 (run 48347481651, job 148458579909) is SUCCESS on 2239b008ff3cefc5eea77d1b6a4f70ed1cc4b084: Unit 867/867, integration 171/171, self-check and all 19 substantive gates PASS. It re-ran the natural Hint 549 + REMOVE_CARDS test, the three SELECT_SUM fixtures, three ANNOUNCE_CARD fixtures, DeckEditor browser and Deck-top browser. Exact runtimes are recorded in PROJECT_TEST_RESULTS.md and Master Audit M.38.

CI #944 was CANCELLED by cancel-in-progress when the follow-up docs commit advanced the branch. It is not a test failure. CI #945 is the full successful run on the new branch head.

**P0 next:** complete the application route matrix (Title, Setup, DeckEditor, Multiplayer, Watch, Debug, Duel), browser Back/Forward and cleanup; DeckEditor delete/import/export; Settings mutations and persistence; Duel pause/back/leave. Existing DeckEditor 25 assertions already cover create/add/remove/save/rename/reload/discard/banlist and mobile six-column/vertical scroll; Deck-top 12/12 covers Title→Setup→Duel. These are partial route/UI coverage, not proof that every page works.

**P1 after P0:** SELECT_SUM #955/#963 pinned-Core pointer-order differential (do not patch filter(Boolean) alone); remaining MUST_ATTACK natural RETRY only if a genuine Core scenario is found; ANNOUNCE_CARD full opcode parity; Terra Firma prompt origin; message/data provenance; then external/device/release gates. #933 remains adapter-injected retry only. #964 historical CI #837 remains 81/100; #968 diagnostics implemented; #978 UNRECONSTRUCTED; #1013 documentation-only. No #1014.


## 69. P0 browser acceptance completed — CI #949 (2026-12-09)

- Tested code/test commit `0945d0a1ccd1ba2bd6e287be62fa23775d1ffccc`; CI #949 run `48366462087`, job `148526640471`, SUCCESS.
- New app route/Settings/Duel acceptance 24/24 PASS; DeckEditor IO 17/17 PASS. The first covers Title/Setup Back/Forward, Watch, Multiplayer guest entry and modal Back without creating a room, DeckEditor from Title/Setup, Debug shortcut, all Settings mutations and reload persistence, Duel Escape/Resume/Quit and a second duel. The second covers YDK/YDKE/share-link import, invalid and oversized inputs, exact clipboard exports, YDK download, delete and reload persistence.
- Existing DeckEditor desktop/mobile and Deck-top, Phaser card-image loader, local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep, manifest and message matrix gates also passed.
- Diagnostic history: CI #947 failed at the wrong Back selector behind the guest modal; CI #948 passed routes but exposed immediate clipboard-read timing. Both test-only issues were corrected; CI #949 is the final full success.
- Artifact `16315522345`, 2,399,925 bytes, SHA-256 `7d5c1da9a27127ac555d08b828f459e6d11e85add0a0f9e665efb94bddef4dc7`. Report: `AUDIT/RECONCILIATION_2026-12-09_P0_BROWSER_ACCEPTANCE_CI949.md`.
- P0 browser acceptance is verified, not all-device/product release acceptance. Next: P1 SELECT_SUM pinned-Core pointer/order differential; then remaining MUST_ATTACK, ANNOUNCE_CARD and data/security/external/device gates. PR #2 remains Draft/Open/Not merged; no main or Production changes; no #1014.


## CI #952 current revalidation (2026-12-09)

CI #952 SUCCESS, Run 48399400627, Job 148644615240, doc HEAD `c06e9478e7b4f1ea711adbdabbfadad62098af5d`; source/test head `0b239393d34b50bada86b48c74e57d5337d02312`. Unit 869/869; Integration 171/171; Fuzz 100/100; CPU Hard 79–21 vs Normal 21–79; Build PASS; route 24/24; IO 17/17; Deck-top 12/12; images 9/9; local networking 39/39. Artifact `16332458243`, SHA-256 `b0a42eca86ce1081ed3e726364b20ddaa61d97bad9776bc2736b2ab2872d4e75`. Public NAT/TURN, physical Android, Offline and sustained-device profiling remain open.


## 70. SELECT_SUM Mixed Zone bounded pass + CI #1004 full revalidation (2026-12-10)

- Tested HEAD: `ae97204636293a391faee5ae5ead3f62373ad6df`. [CI #1004](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988627), Run `48571988627`, Job `149242299555`: **SUCCESS**, all 24/24 workflow steps.
- Unit 869/869; OCGCore/Duel integration 172 PASS + 1 trace-only skip; Fuzz 100/100 (71,639 prompts/responses, zero rejects/unanswered, 71,739 snapshots, 7,247 UID, 2,948,806 projected checks, zero field/chain mismatches); CPU 100/100 with Hard 79–21 vs Normal 21–79, depth 1; build PASS; Deck-top 12/12; Routes 24/24; DeckEditor IO 17/17; desktop/mobile 25 scenarios; image loader 9/9; local networking 39/39.
- Manifest: 3,208 IDs, 3,343 CDB rows, 2,683 Lua scripts, 3,183 exact matches, 16 name-only, 9 unavailable, Arabic 11 missing + 7 without passcodes, 775 source image references, no runtime art refs, 3 local image matches. Message matrix 94 types / 15 review_required.
- Preserve Fuzz details: 651 observed versus 648 manifest; 28 raw chain-snapshot count differences but zero chain mismatches; 7 chain sessions lacked standalone CHAIN_END only after terminal WIN.
- [SELECT_SUM Diagnostic Run #39](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48571988804) SUCCESS. Two authentic Tokusano Shinkyojin Mixed Zone scenarios; candidate levels 4,8,3,3; production CPU entry point selected 4+3+3=10 and preserved the Level-8 Blue-Eyes in Hand. Core ACCEPT twice; zero Mixed Zone RETRY; Adapter/CPU/Lockstep accepted; both chains ended. Classification **MIXED_ZONE_BOUNDED_PASS** only for these two cases; family remains PARTIAL / NOT_PROVEN. Full report: `AUDIT/RECONCILIATION_2026-12-10_SELECT_SUM_MIXED_ZONE.md`.
- Run #39 artifact `16417921233`, JSON SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; full CI #1004 artifact `16419070419`, SHA-256 `e3189cdaba700e7759a2d1d3cc92435ccdd77fe9fa85f84c9d4f0f2a46dc70d2`.
- CI #1002's one-off browser page error `video_id` remains in history. Test-only pageerror stack capture now records name/message/stack/URL; CI #1004 routes pass 24/24 with pageErrors empty. The two `getVideoData().video_id` accesses in `src/app/music.ts` remain a plausible but unconfirmed candidate. No production music fix was applied.
- Remaining: authentic mixed-controller / mandatory-group SELECT_SUM script; further pointer/order differential; MUST_ATTACK natural lifecycle; ANNOUNCE_CARD / Terra Firma; 15 message review flags; 651/648 and Fuzz chain-lifecycle reconciliation; CDB/Arabic/art; public relay trust/NAT/TURN; physical Android/WebView; Offline cold start; privacy/performance/release.
- Historical boundaries preserved: #964 / CI #837 remains 81/100 incomplete; #978 UNRECONSTRUCTED; #1013 docs-only; no inferred #1014. PR #2 remains Open/Draft/Not merged; main unchanged.


## 71. Documentation-head verification — CI #1007 + Diagnostic Run #42

## Final documentation-head verification — CI #1007 and Diagnostic Run #42 (2026-12-10)

The documentation-bearing HEAD `ce82987b76b01996d3413598eac461323bdbf6c3` was independently re-tested; this is a follow-up verification, not a new production-code change.

- Full [CI #1007](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574866995), Run `48574866995`, Job `149252570473`: **SUCCESS**, all 24 workflow steps passed, no failed steps. This includes Unit, self-check, OCGCore/Duel integration, seeded Fuzz, CPU benchmark, production build, Deck-top, DeckEditor desktop/mobile, app Routes/Settings/Duel, DeckEditor IO, image loader, local Worker/Relay/WebRTC/PrivateRoom/Lockstep, manifest and message-matrix generation.
- CI #1007 coverage artifact: `16420630326`, 2,586,007 bytes, SHA-256 `bc2122cb901b4c2cbbeef999012b5909aa4ddf297476c985765003339352cb9d`. The log again reports 94 OCGCore message types and 15 handler-review flags; its manifest records `ocgcore_fuzz_observed: 648`. This does not by itself reconcile the earlier raw 651 observation; retain the count-provenance investigation.
- [SELECT_SUM Diagnostic Run #42](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48574867156), Run `48574867156`, Job `149253039249`: **SUCCESS**, all 14 steps passed. Artifact `16419532445`, ZIP 1,703 bytes, ZIP SHA-256 `c0de74b6081eba499441295eeb2b5685c56ee1c114f2e80d590f1073b1b5745a`.
- Run #42 JSON `select-sum-order-diagnostic.json`: 14,151 bytes, SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; parsed directly from the downloaded ZIP with strict JSON parsing. It independently contains `classification: MIXED_ZONE_BOUNDED_PASS`, both authentic Tokusano Mixed Zone cases, the exact pinned dependency revisions, Core trace arrays, prompt/selection identities, Hand/field/Grave snapshots, zero retry counts, chain-ended flags and Adapter/CPU/Lockstep acceptance. Its JSON hash matches Run #39's JSON; Run #42 is an independent successful rerun of the same diagnostic at the documentation HEAD.
- The two Mixed Zone scenarios remain bounded to same-controller Hand/MZONE selection. No mixed-controller or non-empty mandatory-group behavior was proven; overall SELECT_SUM stays **PARTIAL / NOT_PROVEN**.
- Branch HEAD after this verification: `ce82987b76b01996d3413598eac461323bdbf6c3`; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production source change, merge or deployment.


## 72. Final revalidation — CI #1010 + Diagnostic Run #45

## Latest post-documentation verification — CI #1010 and SELECT_SUM Diagnostic Run #45 (2026-12-10)

Tested HEAD: `2044bab9110ef95fea8ba507a1161c4cdc8c5449`.

- [CI #1010](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340379), Run `48598340379`, Job `149337231487`: **SUCCESS**, all 24 workflow steps passed, zero failures. This revalidated unit, self-check, pinned OCGCore integration, seeded Fuzz, CPU benchmark, production build, all browser suites, local networking, manifest and message-matrix generation after the latest documentation commits.
- CI #1010 artifact `16430611105` (`card-coverage-manifest`): 1,896,781 bytes; SHA-256 `21117b3e684fefbb6584415d6cd67a9a96632d3b3ad86137549b6d8fcbff6530`.
- [SELECT_SUM Diagnostic Run #45](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48598340007), Run `48598340007`, Job `149338298676`: **SUCCESS**, all 15 workflow steps passed, including exact Core/WASM checkout, compile-time-only tracing, both WASM builds, rebundling, real Puppet Magic + Tokusano Mixed Zone permutations and artifact upload.
- Diagnostic artifact `16431390362`: 1,703 bytes; ZIP SHA-256 `e2f7d1ff6020b7cf8c902c0d9c18caa48247f489ec2fef20b908bee345aee3a6`. Its contained JSON is 14,151 bytes; SHA-256 `3c69d847098192cba1bb6242ae7788ee39fec584c0c5a11be69e09c4bc800208`; strict JSON parsing succeeded. Both Mixed Zone cases again select 4+3+3=10, preserve the unselected Level-8 card in Hand, leave both field monsters off the field and in the Graveyard, put Tokusano in the Graveyard, end the Chain, have zero RETRY, and report Adapter/CPU/Lockstep acceptance. Classification remains `MIXED_ZONE_BOUNDED_PASS`.
- This is an independent repeat of the same two authentic official-script cases; it does not extend coverage to mixed controllers, non-empty mandatory groups, all SELECT_SUM orderings, or every card script. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged. No production code, merge, or deployment.


## 73. Latest verified — CI #1093 + SELECT_SUM Diagnostic #128 (2026-12-11)

Full reconciliation: `AUDIT/RECONCILIATION_2026-12-11_CI1093_SELECT_SUM_DIAGNOSTIC128.md`.

- Exact shared tested HEAD: `3f5aceedf41e47ebbb60145908c3ddf06db08a70`.
- [CI #1093](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271938), Run `48776271938`: **SUCCESS**. Project Control validation 5/5; source-scope detection 5/5; Node 24 full quality job 24/24 named steps.
- Unit 869/869; self-check PASS; OCGCore/Duel integration 178 tests: 177 PASS, 0 FAIL, 1 intentionally skipped diagnostic-only test. The full integration suite re-ran the bounded Taunt/MUST_ATTACK scenarios, including natural Hint 549 cancellation, REMOVE_CARDS cleanup, target/source departure and the separate adapter-injected RETRY negative control.
- Seeded Fuzz 100/100; 71,639 prompts/responses, zero rejects/unanswered. Coverage artifact records 651 raw observed passcodes, 645 unique represented in the manifest, six outside it and three duplicate manifest rows; provenance remains open.
- CPU benchmark PASS (bounded depth-1); production build PASS (445 modules); Deck-top, DeckEditor desktop/mobile, routes/Settings/Duel, DeckEditor IO, Phaser image loader and local Worker/Relay/WebRTC/PrivateRoom/Lockstep all PASS. The latter is local integration only, not public NAT/STUN/TURN or production relay proof.
- CI artifact `16518707301`, 1,896,950 bytes, SHA-256 `afd3edc152fed027ebbfc84b60669a6b0041c80d4324f5e7cc1be1be7002e24e`.
- [SELECT_SUM Diagnostic #128](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48776271843), Run `48776271843`: **SUCCESS**, all 15 workflow steps and the real-Core diagnostic test passed. Natural Puppet Magic 4+2 exact-sum accepted; under permuted candidates, the incomplete 4-only response caused real Core RETRY and legal 3+3 was accepted. Two Mixed Zone traces had zero retries. Synthetic mandatory-list negative/positive cases behaved as expected, but do not prove official caller reachability.
- Diagnostic artifact `16518397051`, 2,109 bytes, SHA-256 `639e71e8c382d6f6b7a57687499bbffa7ba50125e1a0db7792d3702669fcd906`. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- TASK-001 remains DONE only within its bounded scenarios. TASK-002 natural Core-generated restricted-target RETRY remains IN_PROGRESS; the adapter-injected invalid response is not a natural reproducer. FND-001 remains PARTIAL.
- PR #2 remains Open / Draft / Not merged; `main` remains `dea523b07dc69c222358606f8c5887d98094d956`. No production code, merge or deployment.

**Important Project Control distinction:** CI #1093's generated-view check passed against the currently committed canonical sources, but `state.json` and `runs.jsonl` still lag at CI #1080 / Diagnostic #115 and old branch HEAD `d53ee680...`. The generated snapshot/mindmap therefore reflect stale source state even though `--check` passes. Do not claim synchronization. Next governance action is to reconcile all intervening run records (including failures and cancellations), update state to the exact verified HEAD/runs, then execute the actual generator and `--check`; generated files must not be manually edited.


## 74. Latest verified — CI #1096 + SELECT_SUM Diagnostic #131 (2026-12-11)

Full reconciliation: `AUDIT/RECONCILIATION_2026-12-11_CI1096_SELECT_SUM_DIAGNOSTIC131.md`.

- Exact shared tested HEAD: `0d0bd71c0386a3eeceece5ca4d1d2601f0af5b3c`.
- [CI #1096](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778254898): SUCCESS; Project Control 5/5, source-scope detection 5/5, full Node 24 job 24/24.
- Unit 869/869; OCGCore/Duel integration 177 pass, 0 fail, 1 intentional diagnostic skip; fuzz 100/100 duels, 71,639 prompts and accepted responses, zero rejected/unanswered. State projection checks recorded zero mismatches across 71,739 field snapshots, 7,247 UID move checks and 2,948,806 projected-card checks.
- CPU paired benchmark 50 valid mirrored pairs: Hard 79 wins / 21 losses, Normal 21 wins / 79 losses, no draws. This remains the existing depth-1 heuristic benchmark, not strategic-quality proof.
- Build 445 modules; Deck-top, DeckEditor desktop/mobile, routes/Settings/Duel, DeckEditor IO, Phaser image loader and local Worker/Relay/WebRTC/PrivateRoom/Lockstep passed. Local network evidence is not public NAT/STUN/TURN or production relay acceptance; desktop mobile emulation is not physical Android/APK acceptance.
- Coverage artifact `16520515490`, 1,897,084 bytes, SHA-256 `431a4c4b09703dc1cd0897bc5301dbe13bc1cb7eaae884f602b37afb0fd80f70`.
- [Diagnostic #131](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48778254899): SUCCESS; all 15 steps, real-Core test 1/1. Natural Puppet Magic 4+2 accepted; permuted order's incomplete 4-only response produced Core RETRY, then legal 3+3 accepted. Two mixed-zone traces: zero retries. Synthetic mandatory-list behavior remains contract evidence only. Artifact `16518778788`, SHA-256 `530ae3b11346ee7fdb370e2600f50e254ec7cef520b18eabc802ba5e01084350`.
- CI #1094 and #1095 were cancelled (their Project Control and scope jobs succeeded; full jobs cancelled during dependency install). Diagnostic #129 succeeded on the intermediate HEAD; Diagnostic #130 was cancelled. These are recorded as such in the full reconciliation, not counted as passes/failures.
- Direct natural Taunt cancellation probe: real hint-549 prompt allowed cancellation; `SELECT_CARD:null` was accepted, `naturalRetry=false`. This exact sequence is NOT_REPRODUCED, not universal proof. TASK-002 remains IN_PROGRESS; TASK-001 is DONE only in bounded tested scope; SELECT_SUM remains PARTIAL / NOT_PROVEN.
- PR #2 remains Open / Draft / Not merged. No production change or merge.

**Project Control warning persists:** CI #1096's generated-view check passed against committed canonical sources, but `state.json` / `runs.jsonl` still lag at CI #1080 / Diagnostic #115 and older HEAD. Do not call the registry synchronized. Append #1093–#1096 and #128–#131 accurately (including cancellations), update state, then run the actual generator and `--check`. Generated views must not be hand-edited. Historical FIX migration remains partial.


---

## Latest reconciled checkpoint — CI #1098 / SELECT_SUM Diagnostic #133 / Project Control sync (11 December 2026)

- Exact tested code/test HEAD: `d1a6d46a4a8807cbcb5a618b8c82e58c032e112f`; full CI #1098 SUCCESS (24/24); Project Control validation and source-scope detection each 5/5. SELECT_SUM Diagnostic #133 SUCCESS (15/15 steps; 1/1 test) on the same exact HEAD.
- Full CI: 869/869 unit tests; OCGCore/Duel 177 PASS / 0 FAIL / 1 diagnostic SKIP; fuzz 100/100, 71,639 prompt/response pairs, zero rejected/unanswered; 71,739 field snapshots; 7,247 UID checks; 2,948,806 projected-card checks; zero recorded chain snapshot, UID or field-state mismatches. The 28 raw history-count differences and seven sessions without CHAIN_END only after terminal WIN remain explicit observations.
- CPU: 50 valid mirrored pairs; Hard 79–21 and Normal 21–79; depth-1 heuristic only. Build, browser, DeckEditor, image-loader and local networking gates passed within their logged scope.
- Diagnostic #133: natural 4+2 ACCEPT; permuted incomplete 4-only Core RETRY then 3+3 ACCEPT; two Mixed Zone cases with zero retries; synthetic `must=1` rejected an optional-only response and accepted mandatory Level 4 + optional Level 2. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
- All intervening workflow attempts are retained in `project-control/runs.jsonl`: CI #1081–#1098 and Diagnostic #116–#133, including test-probe failures, generator failures, cancellations and completed passes. No failed/cancelled attempt was overwritten.
- Project Control now points to CI #1098 / Diagnostic #133 and exact HEAD. Five generator-owned outputs were regenerated. `RUN_LEDGER.md` and `LATEST_HANDOFF.md` under `project-control/generated/` are clearly labelled legacy snapshots, not live generated views.
- A generator bug was fixed: Release Gate rows now use real newline separators rather than literal backslash-n text. The current `--check` remains an internal consistency check and does not query GitHub.
- TASK-001 remains DONE within its bounded acceptance scope; TASK-002 remains IN_PROGRESS; SELECT_SUM remains PARTIAL / NOT_PROVEN. No production runtime, official Lua, CDB or WASM code changed in this interval. PR #2 remains OPEN / DRAFT / NOT MERGED; main unchanged; no deployment.
- Full reconciliation and exact per-run provenance: `AUDIT/RECONCILIATION_2026-12-11_CI1098_DIAGNOSTIC133_PROJECT_CONTROL_SYNC.md`.


## Project-control synchronization follow-up — CI #1113 / Diagnostic #148 (11–12 December 2026)

- Recorded CI #1113 (`48846430249`) and SELECT_SUM Diagnostic #148 (`48846430337`) in the canonical append-only `project-control/runs.jsonl` ledger. The ledger now contains 86 records; prior failures/cancellations were retained unchanged.
- `project-control/state.json` now identifies #1111 as the latest full application quality gate, #148 as the latest targeted diagnostic, and #1113 as the latest project-control validation. The full Node 24 job in #1113 was correctly skipped; it is not counted as a full engine/application gate.
- Diagnostic #148 ran on exact documentation HEAD `df205e7d46d7237d1e255a18841c8c17e89c4324`: 15/15 workflow steps and 1/1 focused test passed. Natural Puppet Magic 4+2 was accepted; the permuted incomplete 4-only response caused Core RETRY, then legal 3+3 was accepted; the two authentic Mixed Zone cases had zero retries. The synthetic mandatory-list contract separately rejected optional-only and accepted mandatory Level 4 + optional Level 2. Overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
- The generated snapshot, inbox, open-items index and mindmap projections were refreshed from the canonical records. An initial follow-up validation on intermediate HEAD `ae1f8662f7147d1098f6da07f013f6721f7925c4` found stale generated digests after a manual SHA-256 calculation error; the digest was corrected and independently cross-checked against the prior known-good source digest. The intermediate run's project-control check failed on those four generated views; its full application job was cancelled by subsequent branch activity. This failure is retained as a validation incident, not hidden or reclassified as an engine failure.
- No production engine, Lua, CDB, WASM, OCGCore, dependency or deployment change was made. PR #2 remains Open / Draft / Not merged; main remains unchanged.
- Follow-up Diagnostic #152 completed SUCCESS on intermediate documentation HEAD `ae1f8662f7147d1098f6da07f013f6721f7925c4`: 15/15 workflow steps and 1/1 focused test; artifact `16570934304`, 2,109 bytes, ZIP SHA-256 `cca37ded9623eb67484e60274157b133ca4b2e19e20098716bce9eba32c48544`. It repeats the bounded exact-sum and synthetic mandatory-list results; overall SELECT_SUM remains PARTIAL / NOT_PROVEN.
- Follow-up CI #1117 failed only at the generated-view validation on that intermediate HEAD; the source-scope job passed and the full Node 24 quality job was cancelled before unit tests completed. The cause was an incorrect manually calculated SHA-256 value in four generated views. The canonical digest was recalculated with SHA-256, cross-checked against the prior known-good digest, and all four view headers were corrected. This remains a documentation validation incident, not an engine failure.
- The structured ledger now contains 88 records, including both CI #1117 (failure) and Diagnostic #152 (success). The state keeps CI #1111 as the latest full application quality gate and records #1117 as the latest failed project-control attempt.
- Final `node scripts/project-control.mjs --check` against the post-correction HEAD has not yet been observed passing; do not claim final generated-view acceptance until a fresh run confirms it.


## 75. Final quality validation and bounded MUST_ATTACK follow-up — CI #1121–#1123 / Diagnostics #156–#158 (12 December 2026)

- Full CI #1121 passed 24/24 on exact code/test HEAD `6137a84e44aebaa868f94373a6fe717596f9aa97`; Diagnostic #156 passed 15/15 and 1/1. Both runs and artifacts are preserved in `project-control/runs.jsonl` and the detailed reconciliation report.
- CI #1122 on `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0` is retained as a full-quality **FAILURE**. Project Control and source-scope jobs each passed 5/5; 178 unit tests passed and one was skipped; the OCGCore integration failure was the Malicious Fiend fixture incorrectly expecting Feral Imp to survive after Dark Elf attacked and destroyed it. The trace showed no rejected Core response. Diagnostic #157 independently passed its 15/15 bounded SELECT_SUM gate.
- Commit `0c2d156b3d4377200c265317fc4c097171317645` adds Kuriboh as a second weak target in `tests/integration/ocgcore.test.ts`. It changes no production runtime, engine, official Lua, CDB, WASM or dependency code.
- CI #1123 passed **24/24** on exact HEAD `0c2d156b3d4377200c265317fc4c097171317645`; Project Control and source-scope jobs passed 5/5 each. Integration result: 179 passed, 0 failed, 1 diagnostic-only skip. The new Malicious Fiend test passed: Dark Elf attacked Malicious Fiend and Feral Imp; after Compulsory removed Malicious Fiend, remaining Battle Ox attacked Kuriboh. The trace recorded `rejected=[]`; no natural Core-generated restricted-target RETRY was reproduced. Diagnostic #158 passed 15/15 and 1/1 focused test on the same exact HEAD.
- CI #1123 artifact `16609090261`, 1,896,850 bytes, SHA-256 `1700f34609acaa5bbad7ee44254339a65d5568d8850e43ddd06e432caea917e7`. Diagnostic #158 artifact `16608816537`, 2,179 bytes, SHA-256 `82ec1da4492be41f5107412c58b748b89283a52608b1be36de0630d1dcfd4f51`.
- Diagnostic #156–#158 consistently record natural Puppet Magic 4+2 acceptance, a candidate-permuted incomplete 4-only Core RETRY followed by 3+3 acceptance, and zero retries in the two authentic Tokusano Mixed Zone cases. The synthetic mandatory-list fixture remains test-only; official caller reachability is not proven. Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.
- The canonical run ledger now appends six new records without rewriting prior results, including the #1122 failure. The reconciled state points to #1123 / #158 and last fully validated code/test HEAD `0c2d156...`; TASK-002 stays IN_PROGRESS and FND-001 stays PARTIAL.
- All 24/15 workflow passes are bounded to their named CI/diagnostic scopes. Local Worker/WebRTC tests do not prove public NAT/STUN/TURN; browser mobile emulation does not prove physical Android/WebView; offline/local-resource completeness, privacy/performance/release and data provenance remain open. PR #2 remains Open / Draft / Not merged; main remains `dea523b07dc69c222358606f8c5887d98094d956`; no deployment.
- The Project Control validation inside CI #1123 ran before this reconciliation commit. The new documentation/control commit must receive its own fresh Project Control/source-scope validation before the generated views are declared current.

Detailed run-by-run evidence: `AUDIT/RECONCILIATION_2026-12-12_CI1121_DIAGNOSTIC156_CI1122_DIAGNOSTIC157_CI1123_DIAGNOSTIC158_PROJECT_CONTROL_SYNC.md`.


## 76. Post-sync confirmation — CI #1124 / Diagnostic #159 (12 December 2026)

- CI #1124 validated the reconciliation commit `68f0de7500208dcefcb17120ee34c6ad74d20d4a`: Project Control validator 5/5; source-scope detection 5/5; generated views 5/5 current; 12 tasks, 9 findings, 4 decisions, 6 release gates and 94 run records. Full engine/browser job was skipped correctly for documentation/control-only changes.
- Diagnostic #159 passed 15/15 and 1/1 on the same exact commit. Both pinned diagnostic WASM variants built, the real Puppet Magic and Tokusano Mixed Zone tests passed, and the trace artifact was uploaded (artifact `16608464740`, SHA-256 `03bd39fd8960b1b92684f835f69071f5caf8857d44b515603f3bca922315d429`). SELECT_SUM remains PARTIAL / NOT_PROVEN.
- The Project Control run and diagnostic #159 were appended as records 95 and 96; the state now points to Project Control #1124 and diagnostic #159. Five generated views must be recalculated from the 96-record source ledger and validated on the next documentation-only commit.
- Evidence: `AUDIT/RECONCILIATION_2026-12-12_CI1121_DIAGNOSTIC156_CI1122_DIAGNOSTIC157_CI1123_DIAGNOSTIC158_PROJECT_CONTROL_SYNC.md`.


## 77. Follow-up validation and complete run reconciliation — CI #1125–#1126 / Diagnostics #160–#161 (12 December 2026)

### CI #1125 — Project Control-only validation PASS

- [CI #1125](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956135391), validator job `150574468316`, exact HEAD `3d41f85c303b620f4a77e2a3d2dfcb2a4d3b4f9c`.
- Project Control validator 5/5; source-scope detection 5/5. Confirmed 12 tasks, 9 findings, 0 fixes, 4 decisions, 0 inbox items, 6 release gates, 96 run records and five generated views current; digest `c066a5d46ed38e7ea1cd089cc708053aa647dea6334360e01b13a52e0d7d0837`.
- Full Node 24 engine/browser job was correctly skipped for documentation/control-only changes; this is not a full application quality gate.

### Diagnostic #160 — bounded SELECT_SUM PASS

- [Diagnostic #160](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956135364), job `150574468059`, exact HEAD `3d41f85c303b620f4a77e2a3d2dfcb2a4d3b4f9c`.
- Passed 15/15 workflow steps and 1/1 focused diagnostic test. Both pinned diagnostic WASM variants built; real Puppet Magic and Tokusano Mixed Zone permutations ran and traces were uploaded.
- Artifact `16608434018`, 2,109 bytes, ZIP SHA-256 `ebf8718613463fbfe1b6bbab7deaf1709737e3b521c3a73cfef6fd3249edca59`, expiry `2027-01-11T09:11:55Z`. SELECT_SUM remains PARTIAL / NOT_PROVEN.

### CI #1126 — full quality PASS

- [CI #1126](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956583851), full quality job `150575966889`; Project Control job `150575908197`; source-scope job `150575908483`.
- Exact code/test HEAD `4c95dead5de9e612e651a74c0f8e938db2082545`. Full workflow SUCCESS, 24/24; Project Control and source-scope jobs each passed 5/5.
- Unit suite: 869 passed. OCGCore/Duel integration: 181 total, 180 passed, 0 failed, 1 diagnostic-only skip. Seeded fuzz: 100 duels, 71,639 prompts/responses accepted, 0 unanswered, 71,739 field snapshots. CPU benchmark, production build, browser gates, local networking, coverage manifest and OCGCore message matrix completed.
- Original-script Malicious Fiend sequence: Dark Elf attacked Malicious Fiend; Compulsory Evacuation Device returned Malicious Fiend to the Extra Deck; Core exposed remaining legal targets; Battle Ox attacked Kuriboh. Trace `rejected=[]`; no natural Core-generated restricted-target RETRY was reproduced. This is bounded evidence, not exhaustive lifecycle proof.
- Artifact `16610045044`, 2,625,072 bytes, SHA-256 `f02c29f9f41fb57a110ea0049400e66609f75be84c1834ef927d0d1e1bfc1eb5`, expiry `2026-12-26T09:20:01Z`.

### Diagnostic #161 — bounded SELECT_SUM PASS

- [Diagnostic #161](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48956583874), job `150575907890`, exact HEAD `4c95dead5de9e612e651a74c0f8e938db2082545`.
- Passed 15/15 workflow steps and 1/1 focused test. Both diagnostic WASM variants built, wrappers were rebundled, real Puppet Magic and Tokusano Mixed Zone permutations ran, and Core traces/field snapshots were uploaded.
- Artifact `16609690349`, 2,109 bytes, SHA-256 `59e123cea5a20e4d3102df8681b65360ac069dae272066f9dd717d048629e52a`, expiry `2027-01-11T09:16:36Z`. SELECT_SUM remains PARTIAL / NOT_PROVEN.

### Canonical ledger and status reconciliation

- Four run records are appended without rewriting prior history: CI #1125, Diagnostic #160, CI #1126 and Diagnostic #161. The ledger grows from 96 to 100 records. Earlier failures, including CI #1122, remain intact.
- Last fully validated code/test HEAD remains `4c95dead5de9e612e651a74c0f8e938db2082545`; the documentation reconciliation commit must not replace this field. TASK-002 remains IN_PROGRESS; FND-001 remains PARTIAL; SELECT_SUM remains PARTIAL / NOT_PROVEN.
- PR #2 remains Open / Draft / Not merged; main remains `dea523b07dc69c222358606f8c5887d98094d956`; no production runtime change or deployment.
- CI #1126's Project Control job validated the pre-refresh 96-record set, not the four records added here. A fresh docs-only check must validate the 100-record ledger and all five regenerated views on the reconciliation commit.
- Local relay does not prove public NAT/STUN/TURN; Chromium emulation is not physical Android/WebView acceptance; offline completeness, provenance and exhaustive rule parity remain open.


## 78. Latest full verification and bounded MUST_ATTACK follow-up — CI #1128 / Diagnostic #163 (12 December 2026)

## CI #1128 — full quality PASS

- Run ID `48964573323`; full Node 24 job `150601364232`; created `2026-12-12T10:42:14Z`, completed `2026-12-12T10:47:49Z`.
- Project Control job `150601301027` and source-scope job `150601301134` also completed successfully. These two jobs checked the pre-refresh 100-record ledger and generated views; they do not validate the 102-record reconciliation in this report.
- Exact tested HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`; **24/24 quality steps passed**.
- Unit: 869/869 PASS. Project self-check: 60 duels; P0 34 wins, P1 26 wins, 0 draws; average 12.7 turns.
- OCGCore/Duel integration: 181 total, 180 PASS, 0 FAIL, 1 diagnostic-only SKIP.
- Seeded real-Core fuzz: 100/100 duels; 71,639 submitted responses accepted; 0 rejected/unanswered; 71,739 snapshots; 7,012 Core/projected chain links; 7,040 projected chain-history links; 7,247 UID move identity checks; 2,948,806 projected-card checks; zero recorded mismatches. Retain 28 raw chain-history count differences and seven sessions without a separate CHAIN_END before terminal WIN as observations. The run observed 651 unique card codes.
- CPU benchmark: 50/50 valid mirrored pairs; Hard 79 wins / 21 losses; Normal 21 / 79; no draws. This remains the bounded depth-1 heuristic comparison.
- Production build passed. Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, Phaser image loader and local Worker/Relay/Trystero/WebRTC/PrivateRoom/Lockstep gates passed. Coverage manifest and message matrix generated.
- Manifest/matrix: 3,208 card records; 94 OCGCore message types; 15 review-required flags. These are review items, not 15 confirmed defects.
- Coverage artifact `16612363811`: 2,623,614 bytes; SHA-256 `f1a212d572b6c7b398861344cbe8095f2303084ceef7513831ceb3d097158acb`; expiry `2026-12-26T10:47:43Z`.

### New simultaneous MUST_ATTACK source + attacker departure case

Test: `pinned Core handles source and restricted attacker departure in the same authentic attack chain`, in `tests/integration/ocgcore.test.ts`.

The pinned original-script trace shows Dark Elf attacked Evil Hero Malicious Fiend. Compulsory Evacuation Device and Sakuretsu Armor were activated in the same attack-response chain. Sakuretsu resolved first and destroyed the exact Dark Elf attacker UID; Compulsory resolved second and returned the exact Malicious Fiend source UID to the Extra Deck. Core then offered the remaining Battle Ox; the follow-up hint-549 prompt exposed Blue-Eyes White Dragon, Feral Imp and Kuriboh; Battle Ox completed its attack against Feral Imp. The trace recorded `rejected=[]`.

This is a bounded PASS for this exact simultaneous departure/continuation case. It does not close all later replay-source-departure or natural Core RETRY variants.

## Diagnostic #163 — bounded SELECT_SUM PASS

- Run ID `48964573410`; job `150601317981`; completed `2026-12-12T10:44:21Z`; exact tested HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`.
- **15/15 workflow steps and 1/1 focused test passed**; both pinned diagnostic WASM variants built, wrappers were rebundled, and Core traces/field snapshots uploaded.
- Puppet Magic natural 4+2: ACCEPT. Permuted incomplete 4-only: Core RETRY; valid 3+3: ACCEPT.
- Two authentic Tokusano Mixed Zone cases: retry counts `[0,0]`.
- Synthetic mandatory-list API contract: optional-only RETRY, mandatory-plus-optional ACCEPT. This is not proof of an official live caller supplying a mandatory group.
- Trace: 95 Core lines and 38 Mixed Zone lines.
- Artifact `16612896225`: 2,109 bytes; ZIP SHA-256 `2e4adaaee79e7991ef03cdd2311bf4ebc7725be27ea212c26220fd78c7202eb1`; expiry `2027-01-11T10:44:16Z`.
- Overall SELECT_SUM remains **PARTIAL / NOT_PROVEN**.

## Project Control reconciliation

- Append-only ledger grew from 100 to **102 records** by adding `RUN-CI-1128` and `RUN-SELECT-SUM-163`. Earlier attempts and failures are preserved verbatim.
- `state.json` now records CI #1128 and Diagnostic #163 on exact tested code/test HEAD `576a7719d5e06fd23b7147dd3c0176beaf967cc1`. The later documentation commit is not substituted for the tested HEAD.
- TASK-002 incorporates the simultaneous departure evidence but remains IN_PROGRESS. FND-001 remains PARTIAL; FND-002 remains PARTIAL / NOT_PROVEN.
- REL-GATE-001 evidence is refreshed to CI #1128 but stays BOUNDED_PASS with the same external/device/offline limitations.
- No FIX record was added because this is test coverage, not a confirmed production repair. The historical fix corpus remains outside the initial migration. The empty INBOX is intentional and is not evidence that historical ideas or tasks do not exist.
- Expected counts: 12 tasks, 9 findings, 0 structured fixes, 4 decisions, 0 inbox items, 6 release gates and 102 run records.
- The five generated views are regenerated from the canonical JSON/JSONL sources using the repository generator's exact serialization and layout rules.

## Next sequence

1. TASK-002: probe source departure later during attack replay / remaining authentic original-script lifecycle cases. Keep Core RETRY distinct from injected negative controls. If the bounded search finds no reproducer, document the scope as NOT_REPRODUCED instead of claiming universal closure.
2. TASK-003: SELECT_SUM official caller reachability, mixed controllers, mandatory groups, pointer/order and zero-contribution boundaries.
3. TASK-004: ANNOUNCE_CARD opcode/candidate parity and Terra Firma prompt origin.
4. TASK-008: relay trust/signature boundaries and external NAT/STUN/TURN.
5. TASK-005: individually review the 15 OCGCore message-handler flags.
6. TASK-006/007: passcode, CDB, Arabic text, artwork provenance/fetchability/licensing.
7. TASK-009/010/011: physical Android/WebView, offline/local resources, privacy/performance and release gates. CPU strategy improvement TASK-012 stays deferred.

Local relay/WebRTC suites do not prove public networking. Chromium mobile emulation is not physical Android/APK acceptance. No offline-completeness, licensing, exhaustive rule parity or release-readiness claim is made.

PR #2 remains Open / Draft / Not merged. Main remains `dea523b07dc69c222358606f8c5887d98094d956`. No merge, main edit, production deployment or production-runtime change occurred.



Full reconciliation report: `AUDIT/RECONCILIATION_2026-12-12_CI1128_DIAGNOSTIC163_PROJECT_CONTROL_SYNC.md`.


# Reconciliation — CI #1136 / SELECT_SUM Diagnostics #170–#171 / Project Control sync — 12 December 2026

## Verified workflow results

- CI #1136: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48996388951), exact HEAD `a620106098b37bc2470cc3b840a0de309e3480c1`; Project Control validator and source-scope detector succeeded, all five generated views were current (5/5), and the full Node 24 application job was correctly skipped because changes were documentation-only. It checked the pre-follow-up ledger containing 109 records.
- Diagnostic #170: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48995964735), exact HEAD `430847aba685d692e69e9def3984c825de04b1f9`; 15/15 workflow steps, 1/1 focused test; both diagnostic WASM variants built.
- Diagnostic #171: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48996389051), exact HEAD `a620106098b37bc2470cc3b840a0de309e3480c1`; 15/15 workflow steps, 1/1 focused test; both diagnostic WASM variants built.

## Bounded SELECT_SUM evidence

Both diagnostics reconfirmed natural Puppet Magic exact-sum acceptance; permuted incomplete 4-only response caused a genuine pinned-Core RETRY, followed by accepted 3+3; two authentic Tokusano Shinkyojin Mixed Zone cases had no RETRY. The synthetic mandatory-list API fixture rejected optional-only and accepted mandatory-plus-optional. It does **not** prove an official live-card script caller supplies a non-empty mandatory list.

TASK-003 remains OPEN, FND-002 remains PARTIAL_NOT_PROVEN, and overall SELECT_SUM remains PARTIAL / NOT_PROVEN. These results do not change TASK-002 / FND-001.

## Project Control synchronization

- Appended `RUN-CONTROL-1136`, `RUN-SELECT-SUM-170`, and `RUN-SELECT-SUM-171`; ledger count increases from 109 to **112**. Earlier records and failures remain preserved.
- Updated `state.json` latest targeted diagnostic to #171. Recorded CI #1136 as latest Project Control/source-scope attempt. Kept CI #1134 as the latest full application gate and its exact tested code/test HEAD `3275094111c9df83c76da0f65565ee3885d6972d`. Main remains `dea523b07dc69c222358606f8c5887d98094d956`.
- Regenerated the five derived views from canonical JSON/JSONL inputs: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, `project-control/generated/PROJECT_MINDMAP.mmd`, and `project-control/generated/PROJECT_MINDMAP.svg`.
- A fresh docs-only CI validation on the resulting synchronization commit is still required. CI #1136 ran before these additions and cannot certify them.

## Next actions and boundaries

1. Obtain a fresh Project Control `--check` and source-scope pass on the exact synchronization commit; confirm 112 records and five generated views current.
2. Resume TASK-002's authentic later attack-replay source-departure investigation; do not infer natural RETRY from the simultaneous departure PASS.
3. Continue TASK-003's official non-empty mandatory-group/caller-reachability and remaining edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior was changed. No FIX record or task closure is warranted. PR #2 remains OPEN / DRAFT / NOT MERGED; main remains unchanged; no deployment occurred.


# Reconciliation — CI #1137 / SELECT_SUM Diagnostic #172 / Project Control sync — 12 December 2026

## Verified workflow results

- CI #1137: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49001116193), exact HEAD `e7539a3dd7ebbbb4ddcb46683e77438cfe3a263b`; Project Control and source-scope passed, five generated views current (5/5), full Node 24 application job skipped correctly as docs-only. It checked the pre-follow-up ledger containing 112 records.
- Diagnostic #172: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49001116219), exact HEAD `e7539a3dd7ebbbb4ddcb46683e77438cfe3a263b`; 15/15 workflow steps and 1/1 focused test passed. Both diagnostic WASM variants built, npm wrapper rebundled, Core traces/field snapshots uploaded. Artifact `16627913082`, SHA-256 `e52f58337573d18cb2af7459bfc270ecfaf1c4869d0b005bbb6f4cedfa3e64a4`.

## Bounded SELECT_SUM evidence

Natural Puppet Magic 4+2 exact-sum accepted. Permuted incomplete 4-only response caused genuine pinned-Core RETRY, followed by accepted 3+3. Two authentic Tokusano Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list fixture used `must=1`, retried optional-only and accepted mandatory-plus-optional through Adapter/CPU/Lockstep; this is API-contract evidence only, not proof of official live CardScript caller reachability. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN. TASK-002/FND-001 unchanged.

## Project Control synchronization

- Appended `RUN-CONTROL-1137` and `RUN-SELECT-SUM-172`; ledger now **114 records**. Earlier history/failures preserved.
- Updated state to Diagnostic #172 and Project Control attempt #1137. CI #1134 remains latest full application gate on code/test HEAD `3275094111c9df83c76da0f65565ee3885d6972d`; main HEAD and last fully validated code/test HEAD unchanged.
- Regenerated the five derived views from canonical JSON/JSONL sources. A fresh docs-only CI validation is still required because #1137 preceded these additions.

## Next actions

1. Validate 114 records and five generated views with fresh Project Control `--check` and source-scope CI.
2. Resume TASK-002 authentic later attack-replay source-departure investigation; keep natural Core RETRY distinct from injected controls.
3. Continue TASK-003 official non-empty mandatory-group/caller reachability and remaining edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore changes; no FIX record or task closure. PR #2 remains OPEN/DRAFT/NOT MERGED; main unchanged; no deployment.


# Reconciliation — CI #1138 / SELECT_SUM Diagnostic #173 / Project Control sync — 12 December 2026

## Verified workflow results

- CI #1138: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49001971138), exact HEAD `71ba246f528f309c7322603b392061529d1ec376`; Project Control and source-scope passed, all five generated views current (5/5), 114 records validated, and full Node 24 application job skipped correctly as docs-only.
- Diagnostic #173: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49001971133), exact HEAD `71ba246f528f309c7322603b392061529d1ec376`; 15/15 workflow steps and 1/1 focused test passed. Both diagnostic WASM variants built, npm wrapper rebundled, and Core traces/field snapshots uploaded. Artifact `16628523419`, ZIP SHA-256 `1833329122c8377eec04097be441ac4537d63d95f793a90cd56f3e61b1609e58`.

## Bounded SELECT_SUM evidence

Natural Puppet Magic 4+2 exact-sum accepted. Permuted incomplete 4-only response caused genuine pinned-Core RETRY; valid 3+3 was then accepted. Two authentic Tokusano Mixed Zone cases had retry counts `[0,0]`. The synthetic mandatory-list fixture used `must=1`, retried optional-only, and accepted mandatory-plus-optional through Adapter/CPU/Lockstep. This remains API-contract evidence only, not proof of an official live CardScript caller supplying a non-empty mandatory group. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## Project Control synchronization

- Appended `RUN-CONTROL-1138` and `RUN-SELECT-SUM-173`; ledger now **116 records**.
- Updated state to CI #1138 and Diagnostic #173. CI #1134 remains the latest full application quality gate; code/test HEAD and main HEAD are unchanged.
- Refreshed all five generated views. A fresh docs-only CI validation is required for this 116-record synchronization.

## Next actions

1. Validate 116 records and five generated views with fresh Project Control `--check` and source-scope CI.
2. Resume TASK-002's authentic later attack-replay source-departure investigation.
3. Continue TASK-003 official mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure. PR #2 remains OPEN/DRAFT/NOT MERGED; main unchanged; no deployment.


# Reconciliation — CI #1139 failure / SELECT_SUM Diagnostic #174 / Task-002 fixture review — 12 December 2026

## Workflow results

- CI #1139: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49002419481), exact HEAD `0693d1c96a720f9f8b5eb1b436cb963e91d646d8`. Source-scope detection passed and correctly skipped the full application job; Project Control validation failed because `PROJECT_SNAPSHOT.md` and `project-control/generated/PROJECT_MINDMAP.svg` did not exactly match the canonical generator output. This is a docs-generation failure caused by the prior incomplete manual patch, not an engine failure.
- Diagnostic #174: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49002419332), exact HEAD `0693d1c96a720f9f8b5eb1b436cb963e91d646d8`; 15/15 steps and 1/1 focused test passed. Both diagnostic WASM variants built, wrapper rebundled, traces/snapshots uploaded. Artifact `16629125591`, SHA-256 `acfdc36c23d01fcaaee7dd0054624d9bf8b5fc9ce0789cab6cdcf7f86f6d94bf`.

## SELECT_SUM evidence remains bounded

Puppet Magic natural 4+2 accepted; permuted incomplete 4-only caused genuine pinned-Core RETRY then valid 3+3 accepted. Two authentic Tokusano Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list contract passed its test fixture but does not prove official live caller reachability. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## TASK-002 / CI #1122 fixture review

CI #1122 failed at `tests/integration/ocgcore.test.ts:6388` on exact tested HEAD `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0`. The test expected both Feral Imp and Kuriboh in the post-source-departure hint-549 candidates; the actual trace contained only Blue-Eyes White Dragon and Feral Imp. Dark Elf then attacked Feral Imp; the later Battle Ox prompt contained only Battle Ox and the CPU declined to attack. `rejected=[]`.

Important test-design finding: despite its title, the fixture does not assert a positive natural Core RETRY. It records `rejected` but the assertion expects an empty list. Therefore CI #1122 neither proves a natural RETRY nor proves the intended Battle Ox follow-up. Treat this as a fixture/expectation mismatch, not a production defect. Before changing the fixture, capture/assert the initial field and move events to determine why Kuriboh is absent. Separate the source-departure continuation test from a natural-RETRY test; the latter must require `rejected.length > 0` and capture the exact repeated prompt fingerprint. No production change is justified.

## Project Control synchronization

- Appended `RUN-CONTROL-1139` (failure preserved) and `RUN-SELECT-SUM-174` (success); ledger now **118 records**.
- State records #1139 as the latest Project Control attempt (failed docs check) and #174 as the latest bounded diagnostic. CI #1134 remains the latest full application gate. Main and the last fully validated code/test HEAD remain unchanged.
- Regenerated all five derived views using the exact generator serialization. Fresh CI validation is required for this 118-record sync.

## Next actions

1. Validate 118 records and five generated views with a fresh Project Control `--check` and source-scope CI.
2. Continue TASK-002 with test-only instrumentation of initial field state/move events; do not edit production behavior or claim natural RETRY from CI #1122.
3. Continue TASK-003 official non-empty mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure. PR #2 remains OPEN/DRAFT/NOT MERGED; main unchanged; no deployment.


# Reconciliation — CI #1140 / SELECT_SUM Diagnostic #175 / Project Control sync — 12 December 2026

## Verified workflow results

- CI #1140: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49002880968), exact HEAD `866dceaebf916666bb8f8181366976d77846ac7b`; Project Control validator and source-scope detector succeeded, all five generated views were current (5/5), and 118 canonical records were validated. The full Node 24 application job was correctly skipped because changes were documentation/control-only.
- Diagnostic #175: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49002880854), exact HEAD `866dceaebf916666bb8f8181366976d77846ac7b`; 15/15 workflow steps and 1/1 focused test passed. Both pinned diagnostic WASM variants built, npm wrapper rebundled, and traces/field snapshots uploaded. Artifact `16629036066`, ZIP SHA-256 `4cb61a39b5ef52089a662f79e20df583a29c97862da2ef24df906073e71b0abe`.

## Bounded SELECT_SUM evidence

Natural Puppet Magic exact 4+2 accepted. Under permuted candidate order, an incomplete 4-only response caused a genuine pinned-Core RETRY, followed by an accepted 3+3 response. Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`. The synthetic mandatory-list fixture used `must=1`, retried an optional-only response, and accepted mandatory-plus-optional through Adapter/CPU/Lockstep. This remains API-contract evidence only; it does **not** prove an official live CardScript caller supplies a non-empty mandatory group. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## Project Control synchronization

- Appended `RUN-CONTROL-1140` and `RUN-SELECT-SUM-175`; ledger increases from 118 to **120 records**. Previous successful and failed attempts remain preserved.
- Updated `state.json` to Diagnostic #175 and latest Project Control validation #1140. CI #1134 remains the latest full application quality gate on code/test HEAD `3275094111c9df83c76da0f65565ee3885d6972d`.
- Regenerated the five derived views from canonical JSON/JSONL inputs: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, `project-control/generated/PROJECT_MINDMAP.mmd`, and `project-control/generated/PROJECT_MINDMAP.svg`.
- A fresh Project Control/source-scope CI validation is required for this 120-record synchronization.

## Next actions

1. Validate the 120-record ledger and five generated views with a fresh Project Control `--check` and source-scope CI.
2. Continue TASK-002 with test-only observation of the original field setup and card-move events in the Malicious Fiend fixture; do not infer RETRY from CI #1122 because its rejected-response list was empty and its target assumptions were not met.
3. Continue TASK-003 official non-empty mandatory-group caller reachability and remaining SELECT_SUM controller/zone/order/zero-contribution coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure is warranted. PR #2 remains OPEN / DRAFT / NOT MERGED; main remains unchanged; no deployment occurred.


# Reconciliation — CI #1141 / SELECT_SUM Diagnostic #176 / TASK-002 test clarification — 12 December 2026

## Verified workflow results

- CI #1141: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49003471443), exact HEAD `e9d2845ee0531ef78624a456d7df7b108048fb3d`; Project Control and source-scope passed, all five generated views current (5/5), and 120 canonical records validated. Full Node 24 application job skipped correctly for documentation-only changes.
- Diagnostic #176: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49003471529), exact HEAD `e9d2845ee0531ef78624a456d7df7b108048fb3d`; 15/15 steps and 1/1 focused test passed. Both pinned diagnostic WASM variants built, wrapper rebundled and traces/snapshots uploaded. Artifact `16628799056`, SHA-256 `f265c9f4f2942d201724d48f03bd568df27abbb0b2225452ceee3e1f3972c167`.

## Bounded SELECT_SUM result

Puppet Magic natural 4+2 exact-sum accepted. Permuted incomplete 4-only caused genuine pinned-Core RETRY, then valid 3+3 accepted. Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list evidence is API-contract-only; official live caller reachability is unproven. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## TASK-002 / CI #1122 fixture clarification

At exact HEAD `e3d4ceabbf420d9285ccc8cb7dea0c543d31a1d0`, the failing test initially placed only Malicious Fiend, Blue-Eyes and Feral Imp. After Compulsory returned the source to the Extra Deck, Dark Elf attacked and destroyed Feral Imp. The test checked the field after the duel and incorrectly required Feral Imp to remain. Kuriboh was not present in that original setup. This was a stale final-state expectation, not a natural Core RETRY or a production defect.

The corrected later fixture added Kuriboh. CI #1123 and #1126 passed the Battle Ox -> Kuriboh continuation with `rejected=[]`. The test is now explicitly named as a source-departure continuation without Core RETRY, records the first BattleCmd field snapshot and move events, and asserts `rejected=[]`.

## Project Control synchronization

- Appended `RUN-CONTROL-1141` and `RUN-SELECT-SUM-176`; ledger now **122 records**.
- State points to CI #1141 and Diagnostic #176. CI #1134 remains the latest full application gate; last fully validated code/test HEAD and main HEAD remain unchanged.
- Regenerated the five derived views and updated TASK-002's next action.
- The new commit includes a test-only change; a fresh full source/test quality gate is required before accepting it.

## Next actions

1. Verify the new real-Core source/test quality gate for the clarified no-RETRY continuation test.
2. Continue TASK-002's separate search for later source departure during attack replay and a genuine natural restricted-target Core RETRY.
3. Continue TASK-003 official mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure. PR #2 remains OPEN / DRAFT / NOT MERGED; main unchanged; no deployment.


# Reconciliation — CI #1142 / SELECT_SUM Diagnostic #177 / TASK-002 test confirmation — 12 December 2026

## Verified workflow results

- CI #1142: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051545), exact HEAD `e9c16b42d7b9d99899671d582dbe61b8157846df`; full Node 24 quality workflow passed **24/24** steps. Project Control validation and source-scope detection also passed.
- Unit tests: **869 passed, 0 failed**.
- OCGCore/Duel integration: **181 passed, 0 failed, 1 diagnostic-only skip** (182 total).
- Project self-check: 60 duels; P0 wins 34, P1 wins 26, draws 0, average 12.7 turns.
- Seeded OCGCore fuzz: **100/100 completed**, 0 rejected responses, 0 unanswered prompts, 0 field-state mismatches, 0 UID-move identity mismatches and 0 chain-snapshot mismatches.
- CPU benchmark: 100/100 duels and 50 paired comparisons completed; Hard 79 wins / 21 losses, Normal 21 wins / 79 losses, no draws or rejected responses.
- Production build, Playwright/Chromium, Phaser Deck-top, DeckEditor desktop/mobile, app routes/Settings/Duel, DeckEditor import/export/delete, card-image loader, and local Worker Relay/Trystero WebRTC/PrivateRoom/Lockstep checks all passed.
- Card manifest: 3,208 cards; 651 fuzz-observed unique passcodes, 645 manifest matches, 6 outside-manifest observations, 3 duplicate manifest rows. These are provenance/inventory differences, not automatically confirmed card defects.
- OCGCore message matrix: 94 message types, 15 review-required handlers.
- Coverage artifact: [card-coverage-manifest #16629163178](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051545/artifacts/16629163178), SHA-256 `58d222e01d475ae48e078b6a2c59fe9b14a1a237df0098fa7e7eefd124a84bc1`.

## TASK-002 / Malicious Fiend confirmation

The renamed test `Evil Hero Malicious Fiend source departure preserves the follow-up attack without Core retry` passed on real pinned OCGCore WASM. Its trace captured the initial field of Malicious Fiend, Blue-Eyes White Dragon, Feral Imp and Kuriboh; Compulsory moved the Fusion source to the Extra Deck. Dark Elf attacked Malicious Fiend, then Feral Imp; Battle Ox subsequently attacked Kuriboh. The move trace explains the previously failing final-state assertion: Feral Imp was legitimately destroyed after source departure. The run records `rejected=[]` and explicitly treats this as a no-RETRY continuation, not as a natural Core RETRY reproduction.

The separate simultaneous source+attacker departure integration fixture also passed: Compulsory returned the exact Malicious Fiend source to Extra Deck while Sakuretsu Armor destroyed the selected Dark Elf; Core then offered Battle Ox and it attacked Feral Imp. This case also had `rejected=[]`.

These are bounded original-script continuations without RETRY. TASK-002 stays IN_PROGRESS and FND-001 stays PARTIAL because later source departure during attack replay and a genuine natural restricted-target Core RETRY remain unproven.

## SELECT_SUM Diagnostic #177

- [Diagnostic #177](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051484), exact HEAD `e9c16b42d7b9d99899671d582dbe61b8157846df`; **15/15** workflow steps and **1/1** focused test passed.
- Both pinned diagnostic WASM variants built, npm wrapper rebundled, and trace/field snapshots uploaded.
- Puppet Magic exact 4+2 accepted; permuted incomplete 4-only caused genuine pinned-Core RETRY followed by valid 3+3 acceptance.
- Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`.
- Synthetic mandatory-list fixture used `must=1`; optional-only caused Core RETRY and mandatory-plus-optional was accepted by Adapter/CPU/Lockstep. This is API-contract evidence only; official live CardScript caller reachability remains unproven.
- Artifact `16629197962`, SHA-256 `2a1e96157a6099c84b8d272dfcadff625a5f1f0fc2a22e50b4c5f4fe52d42497`.

TASK-003 remains OPEN, FND-002 remains PARTIAL_NOT_PROVEN, and overall SELECT_SUM remains PARTIAL / NOT_PROVEN.

## Project Control synchronization

- Appended `RUN-CONTROL-1142`, `RUN-CI-1142` and `RUN-SELECT-SUM-177`; ledger increases from 122 to **125 records**.
- Updated canonical state to CI #1142 and Diagnostic #177, and promoted the exact fully validated code/test HEAD to `e9c16b42d7b9d99899671d582dbe61b8157846df`.
- Regenerated all five derived views from canonical JSON/JSONL: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, `project-control/generated/PROJECT_MINDMAP.mmd`, and `project-control/generated/PROJECT_MINDMAP.svg`.
- A new Project Control/source-scope validation is required for this 125-record synchronization commit.

## Next actions

1. Validate the 125-record ledger and five regenerated views with a fresh Project Control `--check` and source-scope CI.
2. Continue TASK-002's bounded search for authentic original-script source departure later during attack replay and a genuine natural restricted-target Core RETRY; require a positive `onRejected` event and exact repeated-prompt fingerprint before claiming reproduction.
3. Continue TASK-003's official non-empty mandatory-group caller reachability and remaining SELECT_SUM controller/zone/order/zero-contribution coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure is warranted. PR #2 remains OPEN / DRAFT / NOT MERGED; main remains unchanged; no deployment occurred.


# Reconciliation — CI #1143 / SELECT_SUM Diagnostic #178 / Project Control sync — 12 December 2026

## Verified results

- CI #1143: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49005260011), exact HEAD `453480ca0e814a1218d384ee2cb5b81de3e27c45`; Project Control and source-scope passed, 125 canonical records validated, and all five generated views were current (5/5). Full app job skipped correctly for docs-only changes.
- Diagnostic #178: [run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49005259957), exact HEAD `453480ca0e814a1218d384ee2cb5b81de3e27c45`; 15/15 workflow steps and 1/1 focused test passed. Both pinned diagnostic WASM variants built, npm wrapper rebundled, and traces/snapshots uploaded. Artifact `16629583162`, SHA-256 `6562bb710d738e7d28748026bad815dfbc377fd1ec8f0c097b18844b937cd59d`.

## Bounded SELECT_SUM evidence

Puppet Magic exact 4+2 accepted. Permuted incomplete 4-only response caused a genuine pinned-Core RETRY, followed by accepted 3+3. Two authentic Tokusano Shinkyojin Mixed Zone cases had retry counts `[0,0]`. Synthetic mandatory-list fixture (must=1) rejected optional-only and accepted mandatory-plus-optional across Adapter/CPU/Lockstep. This remains API-contract evidence only; official live CardScript caller reachability for non-empty mandatory groups is unproven. TASK-003 remains OPEN; FND-002 and overall SELECT_SUM remain PARTIAL / NOT_PROVEN.

## Project Control synchronization

- Appended `RUN-CONTROL-1143` and `RUN-SELECT-SUM-178`; ledger now **127 records**.
- State points to CI #1143 and Diagnostic #178; CI #1142 remains the latest full application gate on source/test HEAD `e9c16b42d7b9d99899671d582dbe61b8157846df`.
- Regenerated the five derived views from canonical JSON/JSONL. CI #1143 ran before these two new records, so a fresh check is required.

## Next actions

1. Validate the 127-record ledger and five generated views with a fresh Project Control/source-scope CI check.
2. Continue TASK-002's bounded MUST_ATTACK lifecycle and natural restricted-target RETRY investigation; keep no-RETRY source-departure evidence separate from injected negative controls.
3. Continue TASK-003 official non-empty mandatory-group caller reachability and remaining SELECT_SUM edge coverage.

No production engine, Adapter, CPU, Lua, CDB, WASM or OCGCore behavior changed. No FIX record or task closure is warranted. PR #2 remains OPEN / DRAFT / NOT MERGED; main unchanged; no deployment occurred.


# Reconciliation — CI #1144 / Diagnostic #179 / bounded TASK-002 disposition — 12 December 2026

- CI #1144 [passed](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49005949060) Project Control and source-scope checks on the 127-record pre-follow-up ledger, with five generated views current (5/5).
- Diagnostic #179 [passed](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49005949045), 15/15 steps and 1/1 focused test; both pinned diagnostic WASM variants built, npm wrapper rebundled, traces/snapshots uploaded. Artifact `16630556442`, SHA-256 `c15dc8a2570dfef509458ee856b120e31976e39a03af49d103e5e13e1baf3058`.
- Appended RUN-CONTROL-1144 and RUN-SELECT-SUM-179; canonical ledger becomes 129 records.
- TASK-002 marked DONE as a bounded NOT_REPRODUCED investigation only; FND-001 remains PARTIAL; TASK-003 becomes active. Exact report: `AUDIT/TASK-002_BOUNDED_NOT_REPRODUCED_2026-12-12.md`.
- No production, Lua, CDB, WASM, main or merge changes; PR #2 remains Open / Draft / Not merged.


# TASK-002 — Bounded NOT_REPRODUCED report

**Date:** 12 December 2026  
**Outcome:** NOT_REPRODUCED within the bounded original-script/pinned-Core test matrix described below  
**Exact full application test HEAD:** `e9c16b42d7b9d99899671d582dbe61b8157846df`  
**Full application gate:** [CI #1142](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49004051545), 24/24 workflow steps

## Question and acceptance rule

The bounded investigation asked whether an authentic original-card-script lifecycle that removes the source of a MUST_ATTACK / MUST_ATTACK_MONSTER restriction after target selection causes the pinned OCGCore runtime itself to emit a restricted-target RETRY.

A natural RETRY requires a positive Core rejection observation (`onRejected`) and the exact pending prompt being reissued. An adapter-injected invalid selection is only a negative-control test and is not counted.

## Real original-script / pinned-Core matrix exercised

1. **Volcanic Doomfire — continuous source removed after attack/target selection.** The original source applied mandatory-attack and restricted-target effects. After the first attack selection/target prompt, Compulsory removed Doomfire. Core refreshed the target prompt using remaining legal monsters and let the duel continue. The test passed; no natural Core RETRY was reported.
2. **Taunt source destroyed in the same chain.** Taunt selected a target and registered the restriction; Mystical Space Typhoon destroyed the exact Taunt source in the same chain. Taunt still resolved and later hint-549 prompts retained the selected-target restriction. The attack sequence completed without a rejected response.
3. **Taunt source later banished.** D.D. Crow banished Taunt's registered source from the Graveyard; the named fixture confirmed the restriction persisted. This tests source lifetime after it left the field, not a RETRY.
4. **Malicious Fiend source departure and follow-up attacks.** On exact CI #1142 HEAD, the initial field snapshot contained Evil Hero Malicious Fiend, Blue-Eyes White Dragon, Feral Imp and Kuriboh. Compulsory returned Malicious Fiend to the Extra Deck. Dark Elf attacked Malicious Fiend, then Feral Imp; Feral Imp was destroyed; Battle Ox later attacked Kuriboh. The move list confirms why the earlier CI #1122 final-state assertion was invalid: it expected Feral Imp to remain after it had been destroyed. The corrected fixture captured the initial field and moves and explicitly recorded `rejected=[]`.
5. **Simultaneous source + attacker departure.** In one authentic chain, Compulsory returned the exact Malicious Fiend UID to the Extra Deck while Sakuretsu Armor destroyed the selected Dark Elf attacker UID. Core then offered the remaining Battle Ox, which attacked Feral Imp. Both physical identities and move destinations were captured. `rejected=[]`.
6. **Taunt target-departure controls.** Existing real-Core fixtures cover the selected target leaving before the next BattleCmd and during attack replay. They prevent illegal retargeting in those tested cases. These test target departure, not removal of the restriction source.
7. **Direct pinned-Core cancellation.** A raw `SELECT_CARD:null` cancellation was submitted when Core reported `can_cancel=true`; Core accepted cancellation/recovery and the probe recorded `naturalRetry=false`.
8. **Injected invalid-response negative control.** A separate adapter-injected invalid target/index response does cause Core RETRY and permits legal recovery. It is excluded from the natural lifecycle matrix because the invalid response is deliberately injected by the adapter test.

## Verified result

CI #1142 passed the full Node 24 quality workflow 24/24 on `e9c16b42d7b9d99899671d582dbe61b8157846df`; OCGCore/Duel integration was 181 passed, 0 failed and 1 diagnostic-only skip. The named source-departure cases above recorded `rejected=[]`; direct raw cancellation recorded `naturalRetry=false`. No natural restricted-target Core RETRY was reproduced in this bounded matrix.

The initial CI #1122 Malicious Fiend fixture failure was a test expectation error, not engine evidence: its first setup omitted Kuriboh, and Feral Imp was destroyed by Dark Elf before the post-duel assertion incorrectly demanded it remain. The corrected fixture passed in CI #1142.

## Conclusion and limits

**NOT_REPRODUCED within this bounded search.** This meets TASK-002's bounded-search acceptance criterion, so TASK-002 is complete as an investigation rather than a confirmed engine fix.

This does **not** prove that every official card, script, controller, chain timing, phase, source/attacker combination or attack-replay lifecycle is universally free of restricted-target RETRY. The exact pinned Core, named official scripts and recorded test sequences above define the tested scope. A newly identified source-departure timing or official script may justify a new bounded task.

**FND-001 remains PARTIAL.** No production behavior change, Lua/CDB/WASM change or FIX record is justified. Any future RETRY claim must provide a positive `onRejected` observation and the exact repeated Core prompt fingerprint; injected negative controls remain separate.


---

# Reconciliation — CI #1154 / SELECT_SUM Diagnostic #189 / Project Control synchronization

**Date:** 13 December 2026  
**Branch:** `audit/engine-quality-roadmap-20261123` · **Observed HEAD:** `b1ecccec42be3180cd16f36bef7258c34d29db2e`

## CI #1154 — Project Control failure

[Workflow run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137158)

- Checked out exact commit `b1ecccec42be3180cd16f36bef7258c34d29db2e`.
- `node scripts/project-control.mjs --check` reported four stale derived views: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md`, and `project-control/generated/PROJECT_MINDMAP.svg`.
- Source-scope detection passed. The full application job was skipped for docs/control-only changes.
- No engine, unit, integration, browser, build or fuzz test ran in #1154; this is not an application regression. The failed run is retained as a separate ledger record.

## SELECT_SUM Diagnostic #189 — bounded pinned-Core evidence

[Workflow run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137147) · **15/15 steps and 2/2 focused tests passed**.

Pinned inputs: `ocgcore-wasm@0.1.6`; WASM `21c26abd352f1323b578c0b8f49bf8b3d2ceb6a1`; Core submodule `baa3881d0bae48e9994f915f5c931be53c1ba8ef`; Project Ignis CardScripts `9a5738639924bbbf3b86c4599f3f7e70ea8711a6`.

- Natural exact-sum candidate order `[4,2,3,3]` accepted a valid `4+2` response.
- Permuted order `[3,3,2,4]` received a deliberately incomplete `4`-only test response; Core emitted a genuine exact-sum RETRY, then accepted `3+3`. This proves Core rejects that controlled invalid response; it does not establish a naturally occurring CPU/player defect.
- Two authentic Tokusano Shinkyojin mixed-zone cases had retry counts `[0,0]`.
- The `must=1` mandatory-list test is synthetic API-contract evidence only.
- Official Ferret Flames (`31044787`) invoked opponent-side `SelectWithSumGreater(1-tp, Card.GetAttack, diff)`: player 1 had three 3000-ATK candidates against threshold 5000; CPU selected two (6000); Adapter/Lockstep accepted; Core accepted with no RETRY and moved the selected physical monsters to the opponent Deck.

Artifact: [#16665843389](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090137147/artifacts/16665843389), 2,988 bytes.

## Project Control reconciliation

- The ledger now contains 147 records, including separate entries for failed CI #1154 and successful Diagnostic #189.
- State now points to Diagnostic #189. The last full application-quality baseline remains CI #1148 on `8ab4b9bdaf781591fd6c46bb247a83d70e9ada13`; the docs-only diagnostic does not replace it.
- Latest successful Project Control validation remains #1153; #1154 is preserved as the latest failed attempt pending fresh validation.
- Five generated views were rebuilt from canonical JSON/JSONL using the current generator rules. A follow-up workflow must certify them; no pass is claimed before that run.

## TASK-003

TASK-003 remains **OPEN**. The diagnostic adds candidate-order evidence, a controlled invalid-answer Core RETRY, mixed-zone checks, synthetic mandatory API behavior and the official Ferret Flames opponent-side greater-sum path. It does **not** prove an official live CardScript caller that passes a non-empty mandatory group into `SELECT_SUM`. FND-002 and overall SELECT_SUM remain **PARTIAL / NOT PROVEN**.

Next: locate reachable non-empty mandatory-group callers in the exact pinned official CardScripts and reproduce any candidate using real pinned Core and captured prompt fields before changing production code.

No production Adapter/Core, Lua, CDB, WASM, card data or UI behavior changed. `main` remains untouched; PR #2 remains OPEN / DRAFT / NOT MERGED.


---

# Follow-up — CI #1155 / Diagnostic #190 / CI #1156 / Diagnostic #191 (13 December 2026)

**Validated code/test HEAD:** `36ae7f5a889381474f4a8ad2a1d663f7e88aa745`  
**Main:** `dea523b07dc69c222358606f8c5887d98094d956` · **PR #2:** Open / Draft / Not merged

## Control synchronization

- CI #1155 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090990583)) passed Project Control 5/5 and source-scope 5/5, validating 147 records and all five generated views.
- The append-only ledger now contains 151 records, including separate records for CI #1155, Diagnostic #190, CI #1156 and Diagnostic #191.
- State points to full quality CI #1156 and diagnostic #191, both on exact code/test HEAD `36ae7f5a889381474f4a8ad2a1d663f7e88aa745`.

## SELECT_SUM

- Diagnostic #190 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49090990582)) passed 15/15; it repeated exact-sum order cases, controlled incomplete-response Core RETRY, two authentic Tokusano mixed-zone cases, synthetic mandatory-list API contract and official Ferret Flames opponent-side greater-sum.
- Diagnostic #191 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49094304243)) passed 15/15; both pinned diagnostic WASM builds and wrapper rebundling succeeded, and 2/2 focused real-Core tests passed.
- No official live CardScript caller passing a non-empty mandatory group into SELECT_SUM has been proven. TASK-003 remains OPEN and FND-002 remains PARTIAL / NOT PROVEN.

## ANNOUNCE_CARD and Terra Firma prompt provenance

- A test-only parity matrix was added to `tests/integration/ocgcore.test.ts`: arithmetic, logical/bitwise/shift operations, metadata predicates, getter opcodes, setcode subtype matching, alias/token flags and special-card exceptions.
- CI #1156 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49094304304)) passed 24/24: unit 869/869; integration 182 passed, 0 failed, 2 diagnostic-only skipped; fuzz 100/100; build, CPU benchmark, browser, local networking and coverage/matrix steps passed. The new ANNOUNCE_CARD test passed.
- The pinned Terra Firma Gravity script `official/c26509612.lua` registers MUST_ATTACK and MUST_ATTACK_MONSTER only; it contains no SELECT_CARD call.
- The 14 selections captured in the existing fixture are player 0 / SELECT_CARD / hint 501 / seven Mirror Force candidates (44095762). The forced-target prompts are player 1 / SELECT_CARD / hint 549 / only Elemental HERO Terra Firma (74711057). These are distinct prompt classes; the source of the 14 hint-501 prompts remains unidentified.
- TASK-004 remains OPEN and FND-003 remains PARTIAL. Next, instrument the hint-501 SELECT_CARD writer/caller with full candidate locations and provenance.

## Guardrails

No production behavior, Core, Lua, CDB, WASM, card data or UI code changed. No merge or deployment. `main` remains untouched; PR #2 remains Open / Draft / Not merged.


---

# Correction — Terra Firma fixture hint-501 prompt origin identified (13 December 2026)

The 14 player-0 `SELECT_CARD` prompts are now source-classified as **end-phase hand-limit discard prompts**, not Terra Firma Gravity target selection and not confirmation prompts.

Evidence at the exact pinned `ygopro-core` revision `baa3881d0bae48e9994f915f5c931be53c1ba8ef`:

- `processor.cpp`, Adjust processor case 20 (around lines 522–546), checks whether the turn player's hand size `hd` exceeds the hand limit (default 6).
- It copies the player's hand into `core.select_cards`, sends `HINT_SELECTMSG` to `infos.turn_player` with hint ID `501`, calculates `to_discard = hd - limit`, then enqueues `Processors::SelectCard(player, false, to_discard, to_discard)`.
- The pinned CardScripts `constant.lua` identifies `HINTMSG_DISCARD = 501` (line 806); `HINTMSG_CONFIRM` is 526, not 501.
- The fixture log records 14 such prompts, each player 0, seven Mirror Force cards (44095762), min=max=1. This matches the one-card hand-limit discard request when the hand has seven cards and the default limit is six.
- The forced-attack target prompts remain separate: player 1, `SELECT_CARD`, hint 549, with only Elemental HERO Terra Firma (74711057). The pinned Terra Firma Gravity Lua script itself registers only `EFFECT_MUST_ATTACK` and `EFFECT_MUST_ATTACK_MONSTER`.

The Terra Firma prompt-origin portion of TASK-004 is therefore resolved. A regression assertion now checks the hint-501 player-0 hand-limit prompt shape in the real-Core integration fixture. TASK-004/FND-003 remain open/partial only for the broader ANNOUNCE_CARD opcode and human/CPU/Lockstep parity matrix.


---

# Follow-up — CI #1159 application pass / Project Control stale-view diagnosis (13 December 2026)

- CI #1159 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49096496984)) had a split result: source-scope detection passed; Project Control failed only because the four generated views were stale; the full Node 24 application-quality job passed every step, including 869 unit tests, 182 integration tests (0 failed, 2 diagnostic-only skipped), 100/100 real-Core fuzz duels, benchmarks, production build, all browser suites, local networking, coverage and message-matrix generation.
- The new real-Core assertion classifying the player-0 hint-501 prompts as one-card hand-limit discards passed in the integration suite. It verifies SELECT_CARD, player 0, hint 501, min=max=1 and seven Mirror Force candidates.
- Diagnostic #194 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49096497019)) passed 15/15 steps and 2/2 focused real-Core tests. Artifact #16668313848, SHA-256 `d06dae7ce81eb9c9a3460c3b72954adc0e7aad6d3ae75d0b9f266a3923b77975`.
- The Project Control script now prints its canonical source digest before reporting stale generated views. This is a diagnostics-only improvement so the next regeneration can use the exact computed digest.
- The four stale views are `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `project-control/generated/OPEN_ITEMS.md` and `project-control/generated/PROJECT_MINDMAP.svg`; `PROJECT_MINDMAP.mmd` remained current.
- The app quality job passed on exact HEAD `fa4a3ccf8e1b52de01a27dc816c8f966adfabd14`, but overall CI #1159 remains FAILURE because Project Control is a required gate. Do not mark the overall run as a full-gate success.


---

# Follow-up — CI #1160 / Diagnostic #195 (13 December 2026)

- CI #1160 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589710)) again had a split result: source-scope passed; Project Control failed because the four generated views remained stale; the full Node 24 application-quality job passed 24/24 steps on exact HEAD `100b501109b3d11ca50302f332b1cbf5be274eeb`.
- Application results: unit 869/869; integration 182 passed, 0 failed, 2 diagnostic-only skipped; seeded real-Core fuzz 100/100 with 0 rejected responses; CPU benchmark, production build, all browser suites, local networking, coverage manifest and message matrix passed.
- The Terra Firma Gravity fixture emitted 14 human-side prompts, all player 0 / SELECT_CARD / hint 501 / min=max=1 / seven Mirror Force candidates. The new assertion passed, confirming the hand-limit discard source.
- CI #1160 coverage artifact #16668813482, 2,622,784 bytes, SHA-256 `38e6dc886857061a8e750247f470c62a1e98d4397f02098ce3dbd660334755ec`.
- Diagnostic #195 ([run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49097589715)) passed 15/15 and 2/2 focused tests; artifact #16669287988, SHA-256 `863c4652c653199b7eb73da9d478deab2c7645bd46ba52a2504d4b8e30bda3a3`.
- The project-control script now prints the canonical digest before stale-file failure. The next synchronization pass will regenerate all five views from that exact digest. Overall CI #1160 remains FAILURE because the required Project Control gate failed; do not relabel it as a full workflow pass.


---

# Current verified checkpoint — CI #1162 / SELECT_SUM diagnostics #196–#197 (13 December 2026)

## Repository and gates
- Branch HEAD: `58992a66f92cba6233afa8361526a80891753b9a`.
- Main HEAD remains `dea523b07dc69c222358606f8c5887d98094d956`.
- PR #2 remains OPEN / DRAFT / NOT MERGED.
- [CI #1162](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187758) passed overall: Project Control 5/5, source-scope 5/5, application quality 24/24.
- Project Control validated 159 run records and all five generated views; source digest `3fb315c11a679699363afa70b8d922111f8a744412c0064ba43865fe3757c246`.
- Application quality: 869 unit passed / 0 failed; 182 integration passed / 0 failed / 2 diagnostic-only skipped; seeded real-Core fuzz 100/100 with 0 rejected responses; CPU benchmark, production build, all browser suites, local networking, coverage and message matrix passed.
- Coverage artifact #16669556954, SHA-256 `f03d8dd54b625b3e616bcb2d20599da800d61bbe057b593d8c4fd7e7fea27471`.
- The previous #1161 run was cancelled after its Project Control gate failed on stale generated views and a newer commit superseded it; its application job was cancelled. The regenerated views then passed #1162. This is a documentation/control regeneration sequence, not an engine failure.

## SELECT_SUM diagnostics
- [Diagnostic #196](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098089925): 15/15 steps, 2/2 focused real-Core tests; artifact #16670050005, SHA-256 `a67882abaf6a833b2ae16d97032300be3c83a733d2f6a6c8afe94498578f5047`.
- [Diagnostic #197](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49098187748): 15/15 steps, 2/2 focused real-Core tests; artifact #16669299323, SHA-256 `2a0381415860523030dc9e36d1fb4facf04e818ccd6d2d012f39d63f40a5b38d`.
- The exact-sum diagnostic reports `retryCounts=[0,1]`, but the second retry is deliberately induced by the test's `rejectFirst=true` branch: it sends a known-invalid response, asserts the pinned Core emits RETRY, then sends the valid response. It is **not** a spontaneous candidate-order failure.
- The synthetic mandatory-card case injects `Duel.SetSelectedCard` into an in-memory copy of Puppet Magic Lua solely to test the API contract; it is not an official live caller.
- Ferret Flames (31044787) is an authentic official opponent-side `SelectWithSumGreater` path: player 1 owns all candidates, CPU/Adapter/Lockstep accept two 3000-ATK monsters for threshold 5000, Core accepts without RETRY and moves the selected physical monsters to the opponent Deck. This still does not prove a non-empty mandatory SELECT_SUM caller.
- TASK-003 remains OPEN / PARTIAL / NOT PROVEN. No production change.

## ANNOUNCE_CARD and Terra Firma findings
- The 14 player-0 hint-501 SELECT_CARD prompts are end-phase hand-limit discards, not Terra Firma Gravity targets. Pinned Core Adjust case 20 checks hand size above the default limit six, emits `HINTMSG_DISCARD=501`, and requests `hand_size-limit` cards. All 14 prompts had seven Mirror Force candidates and min=max=1. The real-Core assertion passed in CI #1159, #1160 and #1162.
- The forced-attack target prompt is separate: player 1, hint 549, only Elemental HERO Terra Firma (74711057). Terra Firma Gravity registers MUST_ATTACK and MUST_ATTACK_MONSTER only.
- Pinned official CardScripts patterns reviewed:
  - D.D. Designator (33423043): `TYPE_EXTRA, ISTYPE, NOT`; real-Core human and CPU integration tests exist.
  - Mind Crush (15800838): `TYPE_EXTRA, ISTYPE, TYPE_MONSTER, ISTYPE, AND, NOT`; compound runtime test remains to be added.
  - Archfiend's Oath (22796548): `TYPE_EXTRA, ISTYPE, NOT`.
  - Cloak and Dagger (08323633): `TYPE_MONSTER, ISTYPE`.
  - Question (38723936): opponent-side `TYPE_MONSTER, ISTYPE`; runtime path remains to be proven.
  - Sales Ban (64964750): unfiltered `Duel.AnnounceCard(tp)`.
- Existing Prohibition CPU integration test also exercises an original ANNOUNCE_CARD script. The pure evaluator tests cover arithmetic, logical/bitwise/shift operations, metadata predicates, getters, setcode subtype, alias/token flags and special-card exceptions.
- Lockstep currently validates ANNOUNCE_CARD response shape/range; Core remains the final legality validator. A real remote invalid-declaration/Core-RETRY test is still needed before changing this boundary.
- TASK-004's Terra Firma prompt-origin subtask is RESOLVED; broader ANNOUNCE_CARD parity remains OPEN / PARTIAL. Next work: real-Core Mind Crush compound filter, Question opponent-side path, and Lockstep invalid-declaration retry. No production code changed.


---

## Verified checkpoint — CI #1170 / Diagnostic #205 and bounded ANNOUNCE_CARD closure (13 December 2026)

- CI #1170 passed 24/24 steps on exact HEAD `7849d0b07bdeb2e2bf85e98283074d320de12395`: unit 869/869; OCGCore/Duel integration 185 passed, 0 failed, 2 diagnostic-only skipped; real-Core fuzz 100/100 with 0 rejected responses; CPU benchmark, production build, all browser suites and local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration passed.
- New Mind Crush compound-filter, Question opponent-side declaration and Lockstep invalid-declaration/Core-RETRY tests all passed. No production behavior changed.
- Coverage artifact #16672536627, 2,623,527 bytes, SHA-256 `f9ada1cbf788d900e7ca34b8d7ed971a887c3e4db95aad23429c457a67929842`. Message matrix: 94 types, 15 review flags (not confirmed defects).
- Diagnostic #205 passed 15/15 steps and 2/2 focused tests; artifact #16672172569, SHA-256 `e0a9dca7ab37c354176fe56b4718dc9837a54d107ece5278fe01fe3d2ba0dea2`.
- The pinned official source scan reviewed all 18 official SelectWithSumEqual and 5 official SelectWithSumGreater call sites. No non-empty mandatory SELECT_SUM caller was found. The only two official SetSelectedCard sites use CheckWithSumGreater inside SelectUnselectGroup, not SELECT_SUM; proc_ritual's SetSelectedCard is likewise in CheckWithSumGreater. TASK-003 remains OPEN / PARTIAL / NOT PROVEN, with the next focus on reachable zero-contribution and mixed-controller/pointer/zone boundaries.
- TASK-004 is DONE within the reviewed pinned-source/runtime scope; FND-003 is RESOLVED_WITHIN_REVIEWED_SCOPE. This does not claim exhaustive every-card script parity.
- CI #1165's first Mind Crush assertion and CI #1169's first Lockstep harness failed for test-only reasons; the corrected tests pass on #1170. CI #1166–#1168 were superseded/cancelled intermediate attempts.
- Main remains untouched; PR #2 remains Open / Draft / Not merged. No production, Lua, CDB, WASM, card data or UI behavior changed.


---

# Current verified checkpoint — CI #1175 / SELECT_SUM Diagnostics #207–#210 (13 December 2026)

- Exact tested code/test HEAD: `766a575a4b6f29dd843ff59dbce1b2c500413396`. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged.
- CI #1175 passed 24/24 steps: Project Control 5/5, source-scope passed, unit 869/869, integration 185 passed / 0 failed / 3 skipped, seeded real-Core fuzz 100/100 with 0 rejected responses, CPU benchmark, production build, all browser suites, local Worker Relay/Trystero/WebRTC/PrivateRoom/Lockstep integration, coverage and OCGCore message matrix.
- Two integration skips remain diagnostic-only. The third is the explicitly skipped Drytron Mu Beta Fafnir overlay-material fixture: the pinned CDB lacks original rows for Fafnir, Zeta Aldhibah, Prediction Ritual and Prediction Princess Tarotrei. No synthetic rows were added; this scenario is NOT_RUNTIME_PROVEN.
- The official pinned Fafnir script `official/c1174075.lua` grants extra Ritual materials from its own Xyz overlay group. It is a valid source candidate, but current bundle data prevents a real duel. Track the missing original CDB rows under TASK-007.
- CI #1172 failed because the test incorrectly depended on the UI catalog; #1173 exposed the pinned CDB data gap; #1174 was a temporary test-file TypeScript syntax error. All are test-fixture/data-availability issues, not production/Core failures. CI #1175 passes with an honest skip.
- Coverage artifact #16680045231, 2,623,025 bytes, SHA-256 `c03695d13a7559405aa716a5d10a9bf0e8cb66577183710eddcb7ea1d6a70814`. Matrix: 94 types, 15 review flags.
- Diagnostics #207–#210 each passed 15/15 steps and 2/2 focused real-Core tests. Diagnostic #210 artifact #16678993419, SHA-256 `4b91f20dc53450197255394476e7169d58fa43ba209c7a3938ce230c154dfd9f`.
- Ferret Flames official opponent-side greater-sum again accepted two 3000-ATK candidates for threshold 5000 with Core retryCount=0. No official live non-empty mandatory SELECT_SUM caller is established. TASK-003/FND-002 remain OPEN / PARTIAL_NOT_PROVEN.
- TASK-004 remains DONE within reviewed source/runtime scope; FND-003 resolved within that scope. TASK-005 (15 OCGCore message-matrix flags) remains queued after TASK-003.
- No production behavior, CDB, Lua, Core, WASM, card data or UI changes. No merge or deployment.


---

## Follow-up — Project Control retry #1176, final check #1177 and Diagnostic #211

- [CI #1176](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49122915992) passed source-scope detection but failed Project Control because four generated views still carried an incorrect source digest: `PROJECT_SNAPSHOT.md`, `PROJECT_INBOX.md`, `OPEN_ITEMS.md` and `PROJECT_MINDMAP.svg`. The Mermaid mindmap was already current. This was a documentation-generation mismatch; the application job was skipped.
- The validator printed the canonical digest `245ceb1d82d4fae2f382fb2da784631b7e3c40d93593b4a42c059ce48d0612b9`. The four views were regenerated against that exact digest.
- [CI #1177](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49123083505) then passed Project Control 5/5 and source-scope detection; it validated 183 run records and all five generated views current. The full application job was skipped correctly for docs/control-only changes.
- [Diagnostic #211](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49122915681) passed 15/15 steps and 2/2 focused real-Core tests; artifact #16679453522, SHA-256 `68fea7f2d80163690d4c6dda2d8d10789326ff948e8aa11865d56ae560d00f45`. Natural Puppet Magic exact-sum had retryCount=0. The permuted negative-control branch deliberately sent an incomplete response and observed Core RETRY before valid recovery. Two authentic Tokusano mixed-zone cases had retryCounts [0,0]. Synthetic mandatory-group instrumentation remains API-contract-only, not official caller evidence. Ferret Flames opponent-side greater-sum passed with Core retryCount=0.
- TASK-003/FND-002 remain OPEN / PARTIAL_NOT_PROVEN. No production change; main and PR #2 unchanged.


---

## Verified checkpoint — CI #1182 / SELECT_SUM Diagnostic #217 / Ritual Raven packed alternative (13 December 2026)

- Exact tested HEAD: `64363f1b83ae0a0ddf0ed77c43a1615f01a75f52`. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED.
- Ritual Raven (34334692) + End of the World (8198712) + Demise (72426662) has an authentic real-Core packed-alternative test using original pinned CardScripts/CDB. Core emitted exact SELECT_SUM amount 8; Ritual Raven raw amount 65544 decoded to [8,1]; Blue-Eyes was a second candidate. Selecting Raven alone was accepted by Adapter, Lockstep and Core with zero RETRY. Demise was summoned; Ritual Raven reached a Graveyard.
- [CI #1182](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266039) passed 24/24: unit 869/869; integration 186 pass, 0 fail, 3 skip; real-Core fuzz 100/100, 71,639 prompts/responses, 0 rejected/unanswered, zero chain/UID/field mismatches; CPU benchmark 50/50 mirrored pairs, Hard 79/21 and Normal 21/79; production build, browser, DeckEditor, image loader and local networking suites passed.
- [Diagnostic #217](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49160266046) passed 15/15 and 3/3 focused real-Core tests. Artifact #16695388271, 4,010 bytes, SHA-256 `52522de348d8d9c68991bfbcd3b3d20ab80cdee4d7e198caf027ca2a64755abf`.
- CI #1180 / Diagnostic #215 are retained as test-only candidate-count assertion failures; CI #1181 was superseded/cancelled; Diagnostic #216 is retained as a diagnostic WASM-loader setup failure. Corrected versions pass; none established a production defect.
- TASK-003 remains OPEN / PARTIAL_NOT_PROVEN; FND-002 remains PARTIAL_NOT_PROVEN. This proves one packed-alternative path only; mandatory, mixed-controller, zero-contribution and universal pointer/zone parity remain open. Fafnir remains skipped because four original pinned CDB rows are unavailable.
- No production behavior, Core, Lua, CDB, WASM, card data or UI code changed. `main` untouched; PR #2 remains Open / Draft / Not merged.


---

## Verified checkpoint — CI #1199 / SELECT_SUM Diagnostic #234 / Benghalancer Link-value (14 December 2026)

- Tested code/test HEAD: `14ef24853dcf4d44e778e12cd66fc861b103614e`; main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains Open / Draft / Not merged.
- [CI #1199](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143420) passed 24/24. Unit 869/869; integration 187 passed / 0 failed / 3 skipped; real-Core fuzz 100/100 with 71,639 prompts/responses and zero rejected/unanswered; CPU benchmark 50/50 mirrored pairs; production build, browser, DeckEditor IO, image loader and local Worker/Relay/WebRTC/PrivateRoom/Lockstep passed.
- New integration test `tests/integration/ocgcore-select-sum-link-value.test.ts` proves the original Benghalancer Link-value exact-sum path: Link Summon using Melias Link-3 + Sunseed; Dark Hole sends Benghalancer to GY; original GY effect emits SELECT_SUM amount4, min2/max4, with Melias Link-3 + Dryas Link-1. Hard CPU selects both; Adapter/Lockstep accept; Core accepts with zero RETRY; both costs are banished and Benghalancer is revived.
- [Diagnostic #234](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49177143409) passed 15/15 and 3/3 focused real-Core tests (Puppet Magic, Ferret Flames, Ritual Raven). Artifact #16702133739, 4,007 bytes, SHA-256 `44d3f85dcaac17a6ea1fdb89f32b5dbaac1b81cca4e515ec2d637a31afcc5a6c`.
- CI artifact #16703215088, 2,629,072 bytes, SHA-256 `dbd1029370dc7d32fff021fbd13c8a062105473303e9a9858ad0abed90b71b48`.
- Intermediate #1191–#1198 attempts are recorded and classified as test-routing, source-matcher, material-toggle fixture, initial candidate composition or superseded/cancelled runs; none established a production defect. The final fixture passes.
- TASK-003 / FND-002 remain OPEN / PARTIAL_NOT_PROVEN: no official non-empty mandatory caller, cross-controller SELECT_SUM, zero-contribution or exhaustive pointer/zone parity is proven. Fafnir remains NOT_RUNTIME_PROVEN due four absent original pinned CDB rows.
- Next source-backed candidate is Protectcode Talker (c58036229.lua), subject to verifying its required original pinned CDB rows before building a real duel. No synthetic rows.
- No production, Core, WASM, Lua, CDB or UI change; no merge or deployment.


---

## Verified checkpoint — CI #1218 / SELECT_SUM Diagnostic #253 / Spacetime Transcendence (14 December 2026)

- Exact validated code/test HEAD: `f028654ff1ae819d5c31f0b87eeb224b77f6e919`. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED.
- [CI #1218](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834165) passed 24/24; 869 unit tests passed; integration 191 passed / 0 failed / 3 skipped. Real-Core fuzz 100/100, 71,639 prompts/responses, zero rejected/unanswered, zero UID/field-state/chain-snapshot mismatches; 28 raw chain-history count differences remain separately classified. CPU benchmark 50/50 mirrored pairs, Hard 79/21, Normal 21/79. Browser, production build, DeckEditor, image loader and local Relay/WebRTC/PrivateRoom/Lockstep passed.
- [Diagnostic #253](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49310834252) passed 15/15 and 5/5 focused tests. Original Spacetime Transcendence (39041729) emitted ANNOUNCE_NUMBER 4 and SELECT_SUM amount4/min2/max99 with no mandatory group. Jurrac Gallim (43332022, Level2) and Jurrac Stauriko (48411996, Level2) were selected from controller Graveyard; CPU/Adapter/Lockstep accepted; Core RETRY count 0; both materials left GY; Spell moved Hand→SZONE→GY; Jurrac Stego (20568404, Level4) was Special Summoned from Hand.
- Source boundary: pinned `aux.SpElimFilter(c,true)` selects Graveyard materials normally and Monster Zone materials when Spirit Elimination effect 69832741 applies. Only GY branch is proven; MZONE branch remains open. The test-only debug Graveyard seed is face-up; official Lua/CDB/WASM/Core and production gameplay remain unchanged.
- CI #1212–#1217 and Diagnostics #247–#252 are logged as test-fixture/source-lookup/assertion/cancellation attempts, not production engine failures. Full trace: `AUDIT/RECONCILIATION_2026-12-14_CI1212_CI1218_DIAGNOSTICS247_253_SPACETIME_TRANSCENDENCE.md`.
- Six bounded original-script SELECT_SUM paths are proven: Ritual Raven packed [8,1], Benghalancer Link4, Protectcode Talker Link3, Level Resist Wall Deck Level4, Jurrac Stego mixed Hand/Deck Level4, and Spacetime Graveyard Level4. TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN; mandatory, cross-controller, zero-contribution, Spirit Elimination MZONE and universal parity are not proven. Fafnir remains blocked by absent original pinned CDB rows.
- Next: source/CDB preflight Spacetime's Spirit Elimination MZONE branch or another distinct official caller, then TASK-005's 15-message OCGCore handler review. No production change, main update, merge or deployment.


## Documentation-gate follow-up — CI #1226 / Diagnostic #261 (14 December 2026)

- CI #1226 failed only the Project Control generated-view check: `project-control/generated/OPEN_ITEMS.md` had a stale source digest. The application/engine job was skipped, so this is not a new application failure. The file was regenerated against the canonical JSON/JSONL digest; a clean follow-up gate is still required.
- Diagnostic #261 passed 15/15 steps and five focused real-Core tests. It repeated the same Spacetime Transcendence Graveyard branch on PR head `af8142494fd77aa628f2fba5a2b9cb91ba67d2f1`; this is repeat confirmation, not a seventh SELECT_SUM scenario. [Run](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49316817558).
- CI #1218 remains the last full application PASS (24/24) on code/test HEAD `f028654ff1ae819d5c31f0b87eeb224b77f6e919`. Main remains unchanged; PR #2 remains OPEN / DRAFT / NOT MERGED.


---

## Verified checkpoint — CI #1252 / SELECT_SUM Diagnostic #287 / Subterror cross-controller material (15 December 2026)

- Exact validated code/test HEAD: `fefb17a1af47129fa335d32bbe6453bdb8a7b710`. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED.
- [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904) passed 24/24. Unit 869/869; integration 192 passed / 0 failed / 3 skipped; seeded real-Core fuzz 100/100 with 71,639 prompts and accepted responses, 71,739 snapshots, zero unanswered/rejected, zero chain/UID/field mismatch (28 raw chain-history count differences retained separately); CPU benchmark 50/50 pairs, Hard 79/21 and Normal 21/79; production build, browser, DeckEditor, image loader and local networking passed.
- New authentic test in `tests/integration/ocgcore-ritual-forced-material.test.ts` proves original Subterror Nemesis Warrior (16719140) + Soul Exchange (68005187) with opponent Battle Ox (5053103). Soul Exchange registers EFFECT_EXTRA_RELEASE; the real Core release group includes Battle Ox. Live SELECT_SUM amount8 / select_max=1 exposes own Dark Magician (46986414, Level7) and opponent Battle Ox (Level4). Neither alone meets the threshold; both together do. CPU, Adapter and Lockstep accept; Core RETRY=0; both materials leave their original Monster Zones under their original controllers and Ultramafus (92970404) is summoned from Deck.
- ProjectIgnis `Group.SelectWithSumGreater` defines the threshold as greater-than-or-equal, not strict greater-than. CI #1251's Blue-Eyes-Level8-only assertion was therefore a test assumption error. CI #1249/#1250 were caused by invasive test-only `error()` probes inside callbacks; non-invasive print probes fixed the observation. No production defect was established and no production source changed.
- [Diagnostic #287](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326754) passed 15/15 and five focused pinned-Core tests. Artifact #16886184816, 6,991 bytes, SHA-256 `5556579e6dab47de25837290ae9527c0683ebc0ce051e076209e095569adf9c9`.
- Full trace: `AUDIT/RECONCILIATION_2026-12-15_CI1249_1252_DIAGNOSTICS284_287_SUBTERROR_CROSS_CONTROLLER_SELECT_SUM.md`. Eight bounded authentic SELECT_SUM paths are now proven; TASK-003 remains OPEN / FND-002 PARTIAL_NOT_PROVEN. Zero-contribution and exhaustive pointer/zone-order behavior remain open; no official non-empty mandatory caller was found. Fafnir remains blocked by four absent original pinned CDB rows.
- CI #1252's Project Control/source-scope gates passed 5/5 each on the pre-reconciliation 265-record state. This reconciliation appends eight run records and regenerates five views; a docs-only validation is required for the resulting 273-record state.
- Next: source-backed zero-contribution/pointer-order preflight, then TASK-008 relay trust and external NAT/STUN/TURN, followed by offline, Android and privacy/performance/release gates. No production change, main update, merge or deployment.


---

## Project-control reconciliation follow-up — CI #1253 / Diagnostic #288 (15 December 2026)

- CI #1253 failed at Project Control only: four generated views carried a stale digest because the hand-authored SHA-256 generator omitted a constant; the MMD view matched. No application tests ran. This is a documentation-generation issue, not an engine or app regression.
- Diagnostic #288 passed 15/15 workflow steps and five focused pinned-Core SELECT_SUM tests on documentation-only HEAD `23230b5f6833c8be8cfb08681d8b191ae784e31e`. Artifact #16892130113, 6,991 bytes, SHA-256 `077fa9387642661280b4e501eac3a45bac98490c18bbad1c8ed229a69c4c27b4`.
- Correct SHA-256 implementation now matches the pre-reconciliation source digest reported by CI #1253. The canonical run ledger now includes CI #1253 and Diagnostic #288 (275 records total), and the five generated views have been rebuilt. CI #1254 is the required final Project Control/source-scope recheck.


---

## Final Project Control synchronization — CI #1254 / #1255 (15 December 2026)

- CI #1254 failed only because one line in `PROJECT_SNAPSHOT.md` differed from the exact generator wording; no app tests ran. Corrected that single generated line.
- CI #1255 passed: Project Control **5/5**, source-scope **5/5**, 13 tasks, 10 findings, 0 fixes, 8 decisions, 0 inbox items, 6 release gates, **275 run records**, and **5/5 generated views current**. The application job was skipped as expected for documentation-only changes; CI #1252 remains the full app gate.
- Current Project Control status is synchronized; CI #1256 will verify the status metadata update. No production code or main branch changes.


---

## TASK-008 relay trust and external NAT/TURN review — 15 December 2026

- Full application gate remains [CI #1252](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49558326904), 24/24 on code/test HEAD `fefb17a1af47129fa335d32bbe6453bdb8a7b710`. [Diagnostic #291](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039212) passed 15/15 and five pinned-Core SELECT_SUM tests. [Project Control #1256](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49563039188) passed 5/5 plus source-scope 5/5 on the docs-only checkpoint, validating 275 records and five generated views.
- TASK-008 is now IN_PROGRESS. The audit confirms five public Nostr relays for lobby (project relay + four third-party) and a separate Trystero signaling set (project relay + five selected public relays). Lobby presence and chat are signed but plaintext; private invite/decline content is NIP-44 encrypted. Watch codes are intentionally published in public presence. Private duel signaling is password-encrypted by Trystero 0.27.0; room code is 12 chars / 60 bits; PrivateRoom maxUsers=2. Watch messages are host-signed and spectator-verified.
- The Worker relay verifies signed ephemeral events, does not persist them, has no room-membership ACL, and applies edge/socket rate limits. Cloudflare TURN credentials are requested server-side with 24-hour TTL and cached 12 hours client-side; if secrets are absent the Worker returns an empty ICE list. Direct P2P remains allowed, so IP privacy is not guaranteed.
- Existing local tests pass, but browser tests use `turnConfig: []` and turnServers tests mock fetch. No deployed TURN credential, public relay or independent-NAT test exists. TASK-008 remains open until external TURN and cross-NAT tests pass. No production changes or secrets were made.
- Full report: `AUDIT/RECONCILIATION_2026-12-15_TASK008_RELAY_TRUST_NAT_REVIEW.md`. Next: build a credential-redacted forced-relay smoke test, then two independent egress/NAT peers; add multi-relay replay/dedup and mixed Trystero-version tests. TASK-011 now records the confirmed public lobby privacy behavior.


## 15 December 2026 — TASK-008 external TURN and cross-runner proof

- CI #1260 proves the official Subterror Nemesis Warrior path after Soul Exchange resolves: Battle Ox appears in the real release group, is offered to pinned OCGCore SELECT_SUM and is selected alongside the local material. Adapter, CPU and Lockstep accept it; the summon completes with Core RETRY=0. [CI #1260](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49566485445).
- [External TURN Smoke #3](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49566467468) passed against the deployed /turn endpoint: HTTP 200, usable temporary credentials, relay candidates at both ends, connected ICE state, open data channel and successful byte exchange. Credentials and candidate IPs were redacted.
- [Cross-runner Smoke #3](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49582273075) passed on two separate Ubuntu runners. Both sides reported peerConnected, relayOnly and echoComplete true with no error codes. The test uses the same own-plus-five-public relay selection as the app and redacts room code, credentials and candidate addresses. Earlier attempt #1 exposed a GitHub masked-output issue; #2 was cancelled by the corrected workflow push.
- [Full CI #1263](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49582291459) passed 24/24 on `6b84b3ef8799543ca9271c38ecec783a1106db54`: 869 unit tests; 195 integration tests (0 failures, 3 skips); 100/100 real-Core fuzz duels with 71,639 prompts/responses and zero rejected responses; 50/50 mirrored CPU pairs (Hard 79 wins, Normal 21 wins); production build and all browser/local-networking acceptance steps passed. [Diagnostic #298](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49582291579) passed.
- Remaining: real home/mobile/corporate NAT coverage, public-relay reconnect/replay/dedup tests, malformed signed-event fanout/rate-limit tests and Trystero 0.26.x/0.27.0 compatibility. TASK-008 remains IN_PROGRESS. No production code, Worker configuration, secrets, deployment or main branch changed; only test harness/workflow and audit documentation were added.


---

## 16 December 2026 — TASK-013 validated; CI #1287 / Diagnostic #322

- TASK-013 implementation is validated on exact branch HEAD `2bae2a0f318ddaa728f58ff8ac5b4270ae2f6e9e`. [CI #1287](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49649678822) passed: 873/873 unit tests; 192/195 integration tests passed (3 skipped); the real pinned-Core Transmission Gear RPS fixture and PLAYER_HINT add/remove fixture both passed adapter-to-UI event assertions.
- Real-Core fuzz passed 100/100 duels with 71,639 accepted responses, zero rejected/unanswered responses, and zero UID/move, field-state or chain-snapshot mismatches. CPU benchmark, production build, all listed browser regressions, local Worker Relay/Trystero/PrivateRoom/Lockstep integration, coverage manifest and OCGCore message matrix completed successfully.
- [Diagnostic #322](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49649678808) passed 5/5 focused pinned-Core SELECT_SUM diagnostics; both diagnostic WASM variants built. Its evidence remains bounded and does not prove a non-empty mandatory official SELECT_SUM caller.
- The RPS fixture uses test-only Lua to call the real Core API; PLAYER_HINT uses a test-only API-contract fixture. Neither is an official-card-script proof. There is not yet a dedicated browser visual assertion for these two scene presentations. The detailed report records this limit.
- `project-control/tasks.json` still lists TASK-013 OPEN. Do not hand-edit the registry or generated views; close the registry item only after running the project-control generator and `--check` in the project environment.
- Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No main update, merge, deployment or APK claim.


---

## Final documentation checkpoint — CI #1289 / Diagnostic #324 (16 December 2026)

- Final branch HEAD: `65399d34f31bab5f7ef5d268de26edc30d6fd8f6`. [CI #1289](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49651173787) and [Diagnostic #324](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49651173648) both completed SUCCESS on this exact commit. CI #1289 repeated the full quality gate after the TASK-013 evidence and handoff/next-step updates.
- CI #1289: 873/873 unit tests; 192 integration passes, 3 skips, 0 failures; 100/100 real-Core fuzz duels; 71,639 accepted responses; zero rejected/unanswered responses and zero UID/move, field-state or chain-snapshot mismatches. Build, CPU, browser, DeckEditor, image-loader, local Worker Relay/Trystero/PrivateRoom/Lockstep, coverage manifest and OCGCore message matrix passed.
- Diagnostic #324: 5/5 focused pinned-Core SELECT_SUM tests; both diagnostic WASM variants built. Artifact #16932497586. CI coverage artifact #16932293397.
- No workflows remain active. Main remains `dea523b07dc69c222358606f8c5887d98094d956`; PR #2 remains OPEN / DRAFT / NOT MERGED. No main update, merge, deployment or APK claim.


---

## 16 December 2026 — TASK-008 public relay smoke #4 and Worker Relay rate limit

- [Public Nostr Relay Smoke #4](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/49654651821) passed on workflow commit `aa8d39f72b84d1d9983d0273dce8997efc7064c6`: all five configured relays connected and acknowledged the isolated ephemeral event; two independent subscriptions each received exactly one copy. Artifact #16932393404.
- The report deliberately avoids claiming per-relay duplicate attribution: the callback does not identify which relay delivered each copy. Deterministic event-ID dedup/reconnect remains covered by `tests/engine/nostrPool.test.ts`; public live reconnect and household/mobile NAT remain unproven.
- The public smoke sends only a throwaway-key, isolated kind-25050 event. It does not publish player presence, chat, invites or room codes; it does not prove persistence or long-duration availability.
- The valid signed-event Worker Relay rate-limit test proves 150 publishes accepted/fanned out and the 151st rejected without fanout. This is test-only; no Worker production change.
- TASK-008 remains IN_PROGRESS / FND-007 PARTIAL: household/mobile/corporate NAT, physical Android/WebView resume, repeated public relay interruptions, concurrent multi-connection Worker stress and malformed-but-valid payload behavior remain open.
- CI #1290 / Diagnostic #325 passed on the source-code baseline `04f43e56a985bf444b8005781475e2d85c5ea0dc`. CI #1291 was cancelled after its unit, integration, fuzz, benchmark and production-build steps had passed, when the public smoke workflow was corrected to avoid overstating dedup evidence; it is not counted as a full CI pass. Diagnostic #326 passed on workflow-only commit `f1596fd36605e03a3f06f7eff7ff1cdffb6674bd`.


## 18 December 2026 — follow-up reconciliation checkpoint

- #2 already contains HAND_RES/PLAYER_HINT adapter events and DuelScene handling. Keep the official-card and dedicated Phaser visual assertions separate; do not describe the implementation as absent.
- TASK-008 remains IN_PROGRESS / FND-007 PARTIAL; TASK-010 remains OPEN. Hosted TURN/Nostr/Trystero evidence does not replace home/mobile NAT or cold-start offline/Android proof.
- Main's only three commits beyond the common merge base are the card-regression workflow, Monster Reborn banlist policy, and the Flute/Monster Reborn regression file. Their API surface is compatible with #2 by source inspection, but the test has not yet been run on #2. No whole-branch merge is approved.
- Project Control canonical JSON/JSONL and generated views remain NOT_RECONCILED. The canonical generator was not executed and no CI was started.
- The current #2 HEAD advanced from `f071465c9c810261253947c3313e6a185e36a6a0` to `6e4e4af4a626c6b96ff8467a544b6000be851748` through documentation-only commits; no production/test code changed. CI #1293 / Diagnostic #328 remain evidence for the earlier app/test HEAD.


## 18 December 2026 — PR #2 integration CI regression traced

- GitHub automatically ran PR workflows after documentation pushes; no manual dispatch. CI #1297 (head `6e4e4af4...`) and #1299 (head `d4c91fd3...`) both passed Project Control and source-scope checks, then failed only 3 unit assertions (870 passed): two Custom GX Monster Reborn limit expectations and one old Yugi starter migration precondition. Downstream full quality steps were skipped.
- Diagnostic #334 passed on `d4c91fd3...`; Card regression #447 passed on the same PR head.
- Root cause proven by blob hashes: #2 `src/data/banlist.ts` is unchanged from common merge base (blob `a8fbb7a1...`), while main and PR #2 synthetic merge commit `55ff602f...` both use main's newer blob `3b7da244...`, where Monster Reborn is LIMITED to one in Custom GX. #2's old tests still expect it FORBIDDEN.
- Narrow fix plan: preserve main's Custom GX policy; update the legalize test to verify exactly one Monster Reborn remains after over-limit copies, expected copy limit to 1, and starter migration test to compare exact historical preset snapshots rather than assume the old deck is illegal. Keep historical GOAT banlist semantics unchanged. Then unit → targeted card regression → full CI on exact #2 head.
- This is a proven PR merge integration conflict, not an OCGCore/duel engine defect. No code/test files were changed. PR #2 remains open/draft/not merged.

## 18 December 2026 — current Monster Reborn proof (CI #1304)

- This checkpoint supersedes the older note below that said the Flute/Monster Reborn regression had not yet been run on #2. The current #2 code/test snapshot passed the complete CI #1304 on exact SHA `4da379afae4f84eda1a12ec09b45f1af9c575a77` (run ID `50334672283`).
- Unit tests: 874/874 PASS. OCGCore/Duel integration: 194 PASS / 0 FAIL / 3 SKIP out of 197 discovered.
- Monster Reborn evidence: Custom GX Limited=1; historical GOAT Forbidden=0; Deck Editor accepts exactly one and rejects a second; a real OCGCore `OcgDuel` test activates Raigeki, moves Battle Ox/Feral Imp into the opponent Graveyard, activates Monster Reborn, chooses Battle Ox from real Graveyard candidates through the adapter, and proves Battle Ox reaches the activating player's Monster Zone.
- The job log explicitly reports passing tests for `Monster Reborn is Limited now but remains Forbidden under the historical GOAT list`, `Monster Reborn is Limited to one copy and remains accepted by the deck editor`, and `the OCGCore board adapter accepts a Graveyard card choice for Monster Reborn`.
- CI #1304 also passed the Flute + Lord of D. + Blue-Eyes real-Core integration test, seeded OCGCore fuzz, CPU benchmark, production build, browser routes/DeckEditor/image loader, local Worker/Relay/Trystero integration and manifest/matrix generation.
- After tested code/test SHA `4da379af...`, the branch advanced to `d8c8fc6b...` only through documentation/branch-cleanup changes. GitHub compare confirms no runtime source, tests, workflow, CDB, Lua or WASM changes after the tested snapshot. Thus the application source/test state remains the passing CI #1304 state despite newer documentation HEADs.
- Detailed proof and limits: `AUDIT/RECONCILIATION_2026-12-18_MONSTER_REBORN_CI1304.md`.
- Classification: Monster Reborn Custom GX policy + deck validation + one real Core Graveyard-resurrection path = PASS. Exhaustive edge cases are not claimed. Main unchanged; PR #2 remains Open/Draft/Not merged.
## 18 December 2026 — Phase 1 source inventory progress

- Scanned 197 source/config/build/Worker/CI text files from #2 tree snapshot `a22cec5238ec82eb57ad7e7cbb56ee2e47270588`; all file reads in the scope succeeded. An additional 15 asset SVG/JSON text files were checked; only standard SVG namespace URLs were found.
- `package-lock.json` contains 132 package entries and 125 resolved package tarballs from npm registry; build provisioning remains network-dependent without a local npm cache/registry.
- Critical boot finding: `src/main.ts` invokes `loadAccount()` unconditionally, which calls `/api/me` before the user enters the Lobby. Treat as P0 for Local/Solo separation.
- Runtime external candidates confirmed: GTM, Google Fonts, production Sentry, card/Anime/Field/Hologram art via wsrv/YGOPRODeck/ygopro.online, YouTube music, Discord images/OAuth, flag providers, api.country.is, Nostr public relays, Cloudflare TURN, KLIPY/GIPHY. Build/maintenance external sources include npm registry, ProjectIgnis Git/raw, MyCard, YGOProDeck API and Arab Duelists.
- Local asset tree at snapshot: 186 files / 33,869,041 bytes; 28 local sound files and two TTF fonts. The #1301 card coverage Manifest reported only three exact local card-face matches and 3,201 external image resolvers.
- Stage 1 remains IN_PROGRESS: no request-recorder/network-denial Browser acceptance yet; not all dynamic third-party library traffic or asset licensing has been proven. Next deliverable is network-mode matrix plus Boot/Solo/DeckEditor blocked-network test, then isolate account/GTM/Sentry/Fonts.
- Full expanded record: `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md`, sections 12–13. No runtime change, no CI started, no `main` change.
## 18 December 2026 — isolate account bootstrap from local routes (CI #1307 pending)

- Removed the unconditional `loadAccount()` call/import from `src/main.ts`; account loading remains in the Multiplayer lobby screen. This prevents the startup `/api/me` request on Title, Deck Editor and local Solo unless the user enters the online feature.
- Added request monitoring to `scripts/test-app-routes-browser.mjs` for same-origin `/api/*` and `/auth/*`, with assertions during Boot/Title, Deck Editor and local Solo sessions.
- CI #1307 run `50354154768` is validating exact commit `401571eb8f7c9ade0c49f0f3c790e548b896e3b7`. Project-control validation and source-scope detection passed; unit tests passed; OCGCore integration was in progress at this checkpoint. Browser assertion has not yet executed.
- Classification: IMPLEMENTED / VALIDATION_PENDING. Do not treat as PASS until CI #1307 completes and the app-routes browser step is inspected. This patch only isolates account bootstrap; GTM, Google Fonts, production Sentry, remote card art and other external calls remain separate inventory items.
## 18 December 2026 — CI #1307 browser assertion scope correction

- CI #1307 run `50354154768` failed at the app-routes browser gate after earlier gates passed: unit tests, project self-check, OCGCore integration, seeded fuzz, CPU benchmark, production build, Phaser Deck-top, and DeckEditor desktop/mobile all passed.
- The browser gate had no uncaught page errors (`pageErrors: []`). Its new account-request counter correctly saw `/api/leaderboard` and `/api/me` after the test intentionally entered Multiplayer, but then incorrectly treated those valid Lobby-only Online requests as if they came from Deck Editor. The failure was in test scope/measurement, not evidence that `main.ts` still bootstrapped the account; `main.ts` no longer imports or calls `loadAccount()`.
- Corrected `scripts/test-app-routes-browser.mjs` with a capture mode: Boot/Title/DeckEditor/Solo requests go into `accountRequests`, while Multiplayer screen requests go into a separate `multiplayerApiRequests` array. On leaving Multiplayer, local capture resumes and the local counter resets before DeckEditor/Solo acceptance.
- The corrected test is in CI #1308, run ID `50354909464`, exact SHA `ea39170ce909ca9da512c7d2841359822d8b636a`. Validation pending; do not report PASS until its final run and app-routes step are inspected.
- The source change removing unconditional account bootstrap remains in `src/main.ts` commit `4e9691c...`; no account API change was made in the Multiplayer screen. Main unchanged; PR #2 remains draft/open/not merged.
## 18 December 2026 — CI #1308: local account bootstrap isolation PASS

- Removed unconditional `loadAccount()` from `src/main.ts`; account fetches remain inside Multiplayer only.
- CI #1308 run `50354909464` succeeded on exact code/test SHA `ea39170ce909ca9da512c7d2841359822d8b636a`.
- Full acceptance steps passed: Node 24/npm ci/pinned OCGCore preparation; unit 874/874; self-check; OCGCore/Duel 194 pass / 3 skips / 0 fail; seeded fuzz 100/100 with 0 rejected/unanswered and no chain/UID/field-state mismatches; CPU benchmark 100 duels/50 mirrored pairs; production build; all Phaser, DeckEditor, route, IO, image-loader, local Worker/Relay/Trystero/PrivateRoom/Lockstep browser/integration gates; coverage and OCGCore matrix generation.
- The route browser report explicitly shows `accountRequests: []`, `pageErrors: []`; local Boot/Title/DeckEditor/Solo made no `/api/*` or `/auth/*` requests. Multiplayer traffic is separately recorded as `GET /api/leaderboard` and `GET /api/me`, as expected for online account UI.
- CI #1307 was a test-scope false positive: it accumulated legitimate Lobby API calls and later misattributed them to Deck Editor. The request tracker is now mode-aware; #1308 proves the corrected scope.
- This closes the narrow P0 finding that `/api/me` was called at application boot. It does not close GTM/Fonts/Sentry/external artwork/YouTube/flags/geo/other Offline work.
- Stage 0 Monster Reborn/Flute remains PASS via CI #1304. Stage 1 remains IN_PROGRESS pending comprehensive external request recording/denial and asset provenance. See `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` sections 12–15.
## 18 December 2026 — full request recorder added (CI #1309 pending)

- Expanded `scripts/test-app-routes-browser.mjs` to record every cross-origin request with mode, URL, method, resource type and frame URL; separately records WebSockets and same-origin `/turn`/`/relay` service endpoints.
- Local request counter remains scoped to Boot/Title/DeckEditor/Solo; Multiplayer API requests go to a separate array.
- Recorder currently observes only; it does not block traffic. CI #1309 run `50356484543` tests exact SHA `d13aca263539cab983ace570fad9bb6bbfdd2964`. Awaiting its browser output before classifying the full observed request set.
## 18 December 2026 — CI #1309 runtime network inventory

- CI #1309 run `50356484543` succeeded on exact test/code SHA `d13aca263539cab983ace570fad9bb6bbfdd2964`; Project Control and source-scope jobs also passed.
- The Chromium request recorder observed **208 cross-origin requests** in the App Routes scenario: **199 mode=local** and **9 mode=multiplayer**.
- Hosts/counts: `wsrv.nl` 197 image requests (189 local, 8 multiplayer); `www.googletagmanager.com` 2 scripts; `www.google-analytics.com` 3 POST collect requests (real page_view/scroll telemetry during local mode); `fonts.googleapis.com` 2 stylesheets; `fonts.gstatic.com` 3 font files; `api.country.is` 1 request only in Multiplayer.
- Local art requests contained 165 unique passcodes with 32 duplicate requests within the tested multi-screen browser session. The current recorder only distinguishes local vs Multiplayer, not each individual local screen, so do not attribute all 189 to one screen.
- `accountRequests: []`, `pageErrors: []`; Multiplayer's same-origin API recorder separately shows `/api/leaderboard` and `/api/me`. Same-origin `/turn`/`/relay` recorder empty. WebSockets seen were local Vite HMR `ws://127.0.0.1:4180`, not external multiplayer sockets.
- Sentry and YouTube were not observed in this test run; this does not prove they're absent, since no Sentry event / real YouTube streaming event was triggered. See inventory section 17 for boundaries.
- Inventory conclusion: remove GTM/GA from local boot, bundle Tektur/Cairo locally, then solve card images subject to licensing, and isolate country/avatar/flag requests to Online-only. Stage 1 remains IN_PROGRESS pending staged request recorder and actual network-denial tests.
## 18 December 2026 — remove startup analytics and bundle local fonts (CI #1319 pending)

- Removed the GTM loader and `dataLayer/gtag` bootstrap from `index.html`; CI #1309 showed real Google Analytics page_view/scroll POSTs from local-mode sessions. This telemetry is not required by Solo or Deck Editor.
- Removed Google Fonts preconnects and remote stylesheet. Added original variable font files to `public/fonts/`: Tektur 163,160 bytes and Cairo 599,548 bytes; preserved their SIL Open Font License 1.1 files in the same directory.
- Source is pinned to Google Fonts repository revision `f8656d9819bfc7754f09a597410c58825a5efcfc`; exact source blobs are preserved in the inventory. `src/app/app.css` now serves both with local `@font-face`; `src/ui/theme.ts` comments reflect local loading.
- Browser test asserts fonts actually load for Latin and Arabic from same-origin `/fonts/*`, and asserts no outgoing Google Tag Manager, Analytics or Google Fonts requests. CI #1319 run `50359126297`, exact code/test SHA `4f7a8cd388093fa0ba4ab65894b555347cd79b6a`, is validating the changes; Project Control/source-scope passed at checkpoint, app job still running.
- Sentry, remote card/field/hologram art, YouTube, avatars/flags and geo remain open. Do not mark the new change PASS until CI #1319 completes.
## 18 December 2026 — font path root-cause correction

- CI #1319/#1320 failed only in the new local-font browser assertion. Browser evidence: both `/fonts/*.ttf` returned `200 text/html` SPA fallback (2,489 bytes), so FontFace loading rejected with `NetworkError`; app route/Deck Editor checks passed and `pageErrors` remained empty.
- Root cause verified in `vite.config.ts`: Vite is configured with `publicDir: 'assets'`, not its default `public`. The font files had been placed under the wrong directory.
- Commit `261dc52e1016643a6eb48ae009e9c915da48a2a0` moves Tektur/Cairo TTFs and OFL notices into `assets/fonts/`, removes the misplaced `public/fonts/` copies, and keeps `/fonts/...` URLs (correct for the configured public directory).
- CI #1321 run `50369461156` queued on that exact SHA. Await actual browser content-type/font load result before marking local font migration PASS.
## 18 December 2026 — local image inventory and card-art gap

- #2 tree contains 145 image assets under Vite's `assets/` public directory (14,760,175 bytes) plus one generated image elsewhere in the tree. Existing assets include 20 Anime card-frame/back/god assets, 79 portraits, 18 flags, 18 UI images, 4 zone icons, and 3 God art files.
- There is no ordinary full-card passcode image pack nor `cards_cropped` pack in the current tree. The ordinary card face loader still uses `CARD_BASE` from `src/ui/animeCard.ts` (default `wsrv.nl` proxy for `images.ygoprodeck.com/images/cards/`); `src/ui/fieldMat.ts` separately loads cropped Field Spell art. Both paths must be localized.
- YGOPRODeck's current API guide asks users to download/store images locally rather than hotlink, but that guidance is not itself a blanket redistribution license. YGOPRODeck forum owner explicitly says the imagery/data are Konami-owned. Do not commit a mass image pack to the public repo until a redistributable license/permission is established; keep the downloader/manifest architecture ready for a permitted pack or user-supplied files.
- Full counts, source paths, and offline acceptance design are recorded in `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` section 20. No card images were downloaded in this audit.
- **CI #1321 update:** the exact-SHA browser app-routes/Settings/Duel acceptance step passed on `261dc52e1016643a6eb48ae009e9c915da48a2a0`. This includes the new local Tektur/Cairo loading and no-GTM/GA/Google-Fonts assertions; the `assets/fonts/` path correction is now browser-verified. Unit, self-check, OCGCore integration, fuzz, CPU, production build, Deck-top, and DeckEditor desktop/mobile steps also passed. CI #1321 was still running through DeckEditor import/export/delete and later card-image/network/artifact steps at this checkpoint; do not call the whole run complete.- **CI #1321 further update:** DeckEditor import/export/delete and the real Phaser card-image loader browser regression also passed on the same exact SHA. The latter uses a controlled local HTTP proxy and verifies loader/cache/CORS/404/timeout/reassignment; it is not evidence that the external YGOPRODeck image host is reliable or that production card images are licensed for redistribution, and it is not an offline-image test. Worker Relay/Trystero/PrivateRoom/Lockstep remained in progress at this checkpoint.
- **CI #1321 final result:** SUCCESS on code/test SHA `261dc52e1016643a6eb48ae009e9c915da48a2a0`; all 24 workflow steps passed, including app routes/fonts/analytics assertions, DeckEditor IO, real Phaser image-loader browser regression, Worker Relay/Trystero/PrivateRoom/Lockstep, card coverage manifest, and OCG message matrix. Artifact `17258409056`, SHA-256 `c298948aef2251ad25b7ec8f6b628c4be27ce1e1cb587f5098bc868246f48420`.
- The CI #1321 manifest JSON contains 3,208 records; 3,201 with passcodes (3,198 unique); only 3 local image matches (the three Egyptian Gods); 3,205 records have no local image match; 3,201 have an external resolver configured but `external_fetch_verified=false`; all 3,208 have `license_status=not_verified`. 775 source image references do not mean files are present. Six fuzz-observed passcodes are outside the manifest. Full breakdown in `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` §20.
- CI #1321 exact code SHA is before later documentation-only commits; current branch head has advanced with documentation updates. Do not imply CI ran on the later docs-only HEAD.

## 19 December 2026 — offline build checkpoint and live-ref reconciliation

- Live GitHub refs rechecked: #2 `audit/engine-quality-roadmap-20261123` = `246489babd754bac240c44a6605d615dc833fbe6`; `main` = `e7ecd47924abd2d71ef61b1ba823856528bdbc03`. No main update, merge, rebase, retarget, or deployment was performed.
- PR #2 remains OPEN / DRAFT / NOT MERGED. Its base is `main`; do not merge or alter the base without separate review and explicit user approval.
- Latest full application quality run is CI #1371 (run ID `50473750669`), SUCCESS on `50679edc84915984c73ebc62e9209b629fbeebd5`: 26 core steps and all three jobs passed, including OCGCore offline-cache reuse and production build via `npm run build:offline`.
- GitHub compare from the tested #1371 SHA to current #2 HEAD reports exactly two commits ahead, zero behind, and only one changed path: `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` (15 changed lines). Therefore no application source, test, workflow, asset, CDB, Lua, or WASM path changed after #1371. The newer HEAD is documentation-only relative to the tested SHA; do not describe #1371 as having run on the exact documentation HEAD.
- Latest 20 Actions runs show no run in progress. #1371 is the newest completed Engine and Data Quality Gates run; #1369 and #1370 also passed. Earlier failures #1365–#1367 remain historical and were superseded by #1368 onward.
- Offline status is still PARTIAL, not complete: the encrypted official-artwork artifact #13 passed CI validation (3,190 full faces + 36 crops, fully decoded and manifest/hash checked on CI), but it has not been decrypted/extracted into the working project and no full visual production-image review has occurred. Its artifact `17299514332` expires `2026-12-20T08:20:37Z` (11:20 Baghdad time); preserve/retrieve it before expiry through the authorized workflow. Do not claim the local card-image directories are populated.
- `npm run build:offline` proves production build with a prepared OCGCore cache in the same CI workspace. It does not prove clean-clone offline provisioning, a network-firewalled `dist` runtime, cold-start browser offline, or Android/WebView offline. BabelCDB data redistribution licensing remains unresolved; do not publish CDB or derived data publicly pending permission clarification.
- Remaining local-first work: complete staged request recording/denial for Boot, Solo, Deck Editor and Duel; localize/verify official card art after authorized extraction; verify all runtime URLs and dynamic library traffic; then test packaged `dist` in a network-isolated browser. Nostr/WebRTC/TURN/Discord remain Online-only and must not block Solo.
- No production code or tests were changed in this checkpoint; this is a handoff synchronization only. Current offline evidence and caveats are in `AUDIT/OFFLINE_RESOURCE_INVENTORY_2026-12-18.md` §§21.24.23–21.24.29.


## 31 December 2026 — CI #1520–#1527 and SELECT_SUM #338–#341

- CI #1527 is latest full application gate, SUCCESS on `f3463698fecc3837445598b989de872d46dcdf2d`: 33/33 steps, 828/828 unit, 153/155 integration (2 skips), Fuzz 100/100, 72,151 accepted, 72,251 snapshots, zero chain/state mismatches and 50/50 CPU pairs.
- CI #1521–#1526 are six failed integration attempts with assumptions corrected; #1520 docs-only.
- Diagnostics #338–#341 passed 5/5, 5/5, 6/6, 6/6; no genuine non-empty mandatory SELECT_SUM proof.
- Fafnir original SELECT_SUM route passed with authentic rows staged transiently from full pinned CDB, not added to trimmed runtime. OcgQueryFlags.OVERLAY_CARD snapshot correction validated.
- Fafnir selects_must=[]; SELECT_SUM remains PARTIAL / NOT PROVEN. Token anomalies classified; duplicates, nine CDB gaps, Arabic, artwork/licensing remain open.
- Project Control now records 306 runs and five regenerated views; CI #1527 validated only prior 294 records/five views, post-sync validation pending.
- No main change, merge, deployment, APK or physical device test claimed.

Detailed report: `AUDIT/RECONCILIATION_2026-12-31_CI1520_1527_PROJECT_CONTROL_SYNC.md`.


## 31 December 2026 — TASK-003 through CI #1530

- CI #1528 application job passed and proved one original Subterror Nemesis Warrior + Soul Exchange cross-controller greater-sum prompt: own Dark Magician plus opponent Battle Ox; mandatory empty; Adapter/Hard CPU/Lockstep accepted; Core retryCount zero; MOVE traces preserved controllers.
- CI #1529 exposed missing new label translations; the five keys were added to ar/de/es/fr/id/it/pt-BR/ru.
- CI #1530 application job passed on 2c9c54b2df4e243ed1fd3d69c14c8d9fd4deb82b: 829/829 unit; 153/155 integration, two optional skips; Fuzz 100/100, 72,151 accepted, zero rejected/unanswered, 72,251 snapshots, zero mismatches; CPU 50/50; production/offline, browser, network isolation and Android bundled-dist Chromium passed.
- FIX-002 records duplicate-code SELECT_SUM labels by controller/location/physical sequence without changing Core indices; unit regression and locale checks passed CI #1530.
- Overall CI #1530 failed only because Project Control found four stale projections. This commit regenerates five views on top of runtime bundle commit 21956caa398c69b70665b80475031baa4636457c.
- Official non-empty mandatory SELECT_SUM remains NOT PROVEN after reviewing 23 official SelectWithSum* calls. Both original Subterror and Fafnir prompts had empty mandatory lists. Keep TASK-003 OPEN and FND-002 PARTIAL_NOT_PROVEN.
- No main update, merge, deploy, APK build or physical Android device test.

Detailed report: `AUDIT/RECONCILIATION_2026-12-31_TASK003_CI1528_1530_CROSS_CONTROLLER_LABELS.md`.

# Raw verification evidence — 2026-11-21

هذه الملفات هي مخرجات الأوامر الفعلية للجولة الحالية. لا تمثل جميعها نجاحاً؛ بعضها يوثق اختبارات محجوبة أو أوامر فشلت لأسباب بيئية.

- `npm_test.log`, `npm_check.log`: أوامر المشروع الرسمية؛ توقفت لغياب `tsx`.
- `npm_ci_offline.log`, `npm_ping.log`, `npm_ls.log`: تعذر تثبيت الاعتماديات/التحقق منها في بيئة Node الحالية.
- `prepare_ocgcore.log`, `test_ocgcore.log`, `test_integration.log`, `npm_build.log`: تعذر التحضير بسبب DNS إلى GitHub، فلم تبدأ اختبارات OCGCore أو integration ولم يصل build إلى TypeScript/Vite.
- `native_ts_engine_suite.log`: مشغّل Node التجريبي؛ 198 PASS من 203 و5 حالات غير قابلة للتشغيل بسبب اعتمادات/ملف OCGCore مفقود.
- `native_ts_cards_suite.log`: اختبارات بطاقات المحاكي القديم 514/514 PASS.
- `native_ts_regressions.log`: اختبارات إصلاحات selftest/bitSelection/lobbyPresence/raceNames/setShuffleScope، 16/16 PASS.
- `worker_44.log`: اختبارات Worker/D1/Relay محلية 44/44 PASS.
- `legacy_selftest.log`, `legacy_fuzz_300.log`: محاكي CPU القديم؛ selftest 60 مباراة وFuzz 300 مباراة.
- `global_tsc_no_deps.log`: فحص TypeScript كامل باستخدام compiler عالمي مع اعتماديات/أنواع ناقصة؛ 576 تشخيصاً، وليس فحصاً صالحاً لإعلان نجاح build.
- `typescript_syntax_path_audit.log`: تقرير فحص ساكن أوسع؛ بعض النصوص الشبيهة بالاستيراد مصدرها قوالب مولدة أو ملفات effect تُقرأ كنص ولا تُحمّل كوحدات.
- `verify_original.log`: أداة المقارنة التاريخية محجوبة لغياب `.recovery/original`.

مشغّل Node وملف loader المستخدمان للاختبارات البديلة غير مضمنين في المشروع؛ لذلك لا يمكن تشغيل هذه الأوامر خارج البيئة نفسها دون توفير Node 22 وloader التجريبي أو تثبيت بيئة المشروع الرسمية على Node 24 مع الاعتماديات.

## Evidence for the 2026-11-21 seventh round

- `network_regressions_final.log`: 27/27 focused Node tests for TURN loading/retry, duel revision URL/validation, OCGCore lockfile identity, fetch/body deadline, and local Worker TURN/Relay contract. This uses Node's experimental TypeScript stripping and the temporary loader, not the project's official `tsx` runner.
- `network_regressions_fixture_mismatch.log`: first run after tightening TURN credential validation; one old test fixture expected a TURN URL with invalid/missing credentials. Its expectation was corrected to match the Worker Cloudflare credential contract; the final rerun is `network_regressions_final.log` (27/27).
- `network_helpers_strict_final.log`: isolated strict TypeScript check for `fetchWithTimeout.ts`, `turnServers.ts`, and `duelRevision.ts` (PASS); not the full application typecheck.
- `network_consumers_syntax_final.log`: syntax transpilation of 12 changed source/script/test files (12/12 PASS); does not prove semantic type correctness or build integration.
- `remaining_fetch_consumers.log`: source inventory of remaining header-only timeout uses and migrated JSON body consumers.

The real `trim-ocgcore.ts` generation, Vite asset serving, Cloudflare TURN credentials and browser-to-browser ICE path remain BLOCKED/NOT TESTED in this environment.
- `relative_imports_after_round7.log`: AST scan of 199 files under `src` and `tests`; 597 relative imports/exports resolve with zero missing paths. `scripts/ygo/effects/*.ts` are source-text fixtures read by `scripts/import-ygo.ts`, not runtime imports.
- `ocgcore_runtime_identity_node_check.log`: `node --check scripts/ocgcoreRuntimeIdentity.mjs` (PASS; empty output means no syntax error).


## Evidence for the 2026-11-21 eighth round

- `network_regressions_final.log`: 32/32 focused Node tests, including the 5 real-filesystem stamped-output cache tests, TURN retry/cache and credential validation, duel revision format, lockfile identity, body deadline, and Worker local TURN/Relay contract. Uses Node experimental TS stripping and the temporary loader, not official `tsx`.
- `stamped_output_node_check.log`, `prepare_ocgcore_node_check.log`: `node --check` for the shared stamped-output helper and the updated OCGCore preparation script (PASS).
- `round8_syntax_transpile_15.log`: one combined syntax transpile-only pass over 15 changed/new source, script and test files (15/15 PASS); this is syntax-only, not semantic typecheck.
- `stamped_output_syntax.log`: focused additional parse of `trim-ocgcore.ts` and `stampedOutput.test.ts`.
- `relative_imports_after_round8.log`: AST scan of 199 files under `src`/`tests`, 598 relative imports/exports resolved, no missing paths.

The real OCGCore prepare/trim build remains BLOCKED; these tests validate skip-cache conditions, not actual CDB/Lua/WASM generation.

## Final clean verification — supersedes earlier snapshots

Later in this audit, on Node 24.22.3 with a clean `npm ci`, the official project commands completed. Use these files as the primary final evidence:

- `FINAL_SUITE.log`: final `npm test` 797/797, local simulator 60/60 duels, OCGCore 19/19, integration 54/54, TypeScript check, build, and npm audit results.
- `COVERAGE_BLOCKED.log`: final coverage attempt; smoke and fuzz passed, then report generation stopped BLOCKED because `game-data/online-cards.json` is absent. No substitute catalog was generated.
- `PRE_FIX_REGRESSIONS.log`: evidence captured before fixes; expected failures here demonstrate the pre-fix conditions and are not the final suite result.
- `SHA256SUMS`: SHA-256 checksums for the `.log` files in this directory at packaging time. Verify from the project root with `sha256sum -c audit-evidence/2026-11-21/SHA256SUMS`.

Other logs in this directory preserve earlier rounds and exploratory runs and may show earlier BLOCKED, failed, or partial statuses. Those are historical evidence, not a contradiction in the final state. For current status and explicit NOT VERIFIED limits, follow `AUDIT_FINAL_REPORT.md` and the latest section of `PROJECT_TEST_RESULTS.md`; local passes do not imply browser, Android, live network, or complete card coverage.

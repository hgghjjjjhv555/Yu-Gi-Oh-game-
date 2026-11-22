# Commands and scopes — 2026-11-21

## Project-defined commands

```sh
npm ci --no-audit --no-fund --fetch-retries=0 --fetch-timeout=10000
npm ci --offline --no-audit --no-fund
npm ls --depth=0
npm ping --fetch-retries=0 --fetch-timeout=10000
npm test
npm run check
npm run prepare:ocgcore
npm run test:ocgcore
npm run test:integration
npm run build
npm run verify:original
```

## Local / isolated test invocations

```sh
node --experimental-strip-types --experimental-transform-types --loader /tmp/ygo-ts-loader.mjs --test tests/engine/selftestValidation.test.ts tests/engine/bitSelection.test.ts tests/engine/lobbyPresence.test.ts tests/engine/raceNames.test.ts tests/engine/setShuffleScope.test.ts
node --experimental-strip-types --experimental-transform-types --loader /tmp/ygo-ts-loader.mjs --test tests/engine/accounts.test.ts tests/engine/accountsRoutes.test.ts tests/engine/gameRelay.test.ts tests/engine/turn.test.ts
node --experimental-strip-types --experimental-transform-types --loader /tmp/ygo-ts-loader.mjs tests/fuzz.ts 300
```

تم تشغيل `tests/cards/**/*.test.ts` ومجموعة Engine/i18n/scene عبر `node --test` مع الـloader نفسه (بدلاً من `tsx` الرسمي)، كما شُغّل `src/engine/selftest.ts` مباشرة. هذه المسارات التجريبية لا تغيّر `package.json` ولا تمثل CI الرسمي.

## TypeScript isolated helpers

```sh
tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict --skipLibCheck --typeRoots /tmp/ygo-empty-types src/engine/selftestValidation.ts src/multiplayer/bitSelection.ts src/multiplayer/lobbyPresence.ts src/ocgcore/raceNames.ts src/ocgcore/setShuffleScope.ts
```

## Full TypeScript diagnostic attempt

```sh
tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict --skipLibCheck --typeRoots /tmp/ygo-empty-types
```

المشغل `/tmp/ygo-ts-loader.mjs` ومسار `typeRoots` الفارغ متغيرات مساعدة مؤقتة خارج المشروع. لا تضمين لها في runtime أو التسليم.

## إضافي — أوامر package.json بعد إعادة فحص ZIP النهائي

```sh
npm run coverage
npm run fuzz
npm run fuzz:ocgcore
```

النتائج الثلاث BLOCKED قبل بدء runner لأن `tsx` غير مثبت (exit 127). لا يوجد `lint` script في `package.json` (NOT APPLICABLE). أُعيد تشغيل الـRegression والـWorker والبطاقات strict helper والفحوص البديلة من ZIP المستخرج نفسه؛ انظر `final_extract_*.log`.

## Seventh-round network and build-fingerprint checks

```sh
node --experimental-strip-types --loader /tmp/ygo-ts-loader.mjs --test tests/engine/turnServers.test.ts tests/engine/duelRevision.test.ts tests/engine/ocgcoreRuntimeIdentity.test.ts tests/engine/fetchWithTimeout.test.ts tests/engine/turn.test.ts

tsc --noEmit --target ES2020 --module ESNext --moduleResolution bundler --lib ES2020,DOM --strict --skipLibCheck src/fetchWithTimeout.ts src/multiplayer/turnServers.ts src/multiplayer/duelRevision.ts
```

A TypeScript `transpileModule` syntax-only pass was run on 12 touched source/script/test files using the globally installed compiler. Exact outputs are in `network_regressions_final.log`, `network_helpers_strict_final.log`, and `network_consumers_syntax_final.log`. The syntax-only pass is not a semantic typecheck.


## Eighth-round commands

```sh
node --experimental-strip-types --loader /tmp/ygo-ts-loader.mjs --test tests/engine/stampedOutput.test.ts tests/engine/turnServers.test.ts tests/engine/duelRevision.test.ts tests/engine/ocgcoreRuntimeIdentity.test.ts tests/engine/fetchWithTimeout.test.ts tests/engine/turn.test.ts
node --check scripts/stampedOutput.mjs
node --check scripts/prepare-ocgcore.mjs
```

The TypeScript transpile-only syntax pass additionally inspected `scripts/trim-ocgcore.ts` and `tests/engine/stampedOutput.test.ts`. The tests use actual temporary files for cache predicates but do not execute actual OCGCore source generation.

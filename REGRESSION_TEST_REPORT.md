# Regression Test Report — YGO Duel Origins

**تاريخ الجولة:** 2026-11-20
**المصدر:** شجرة العمل الحالية `ygo_working_project`.
**بيئة التنفيذ:** Linux، Node v22.16.0، npm 10.9.2، TypeScript عالمي 5.8.3. يعلن المشروع Node `24.x`؛ لذا فإن الاختبارات التي تستخدم loader احتياطياً ليست بديلاً عن الأوامر الرسمية.

## 1. الملخص التنفيذي

| المجموعة | النتيجة | التصنيف |
|---|---:|---|
| إسقاط `OcgDuel` (`ocgcoreProjection.test.ts`) | 40/40 | PASS — adapter/unit فقط باستخدام enum stub خارجي |
| `setShuffleScope.test.ts` | 4/4 | PASS |
| طبقات Lockstep / selftest validator / Worker accounts / routes / GameRelay / TURN | 50/50 | PASS — اختبارات محلية مختارة |
| `i18n.test.ts` | 19/20 | 19 PASS؛ الحالة الأخيرة BLOCKED بسبب أصل CDB مفقود |
| TypeScript strict للملف `setShuffleScope.ts` | دون diagnostics | PASS — الملف المنفرد فقط |
| `npm test` الرسمي | لم يبدأ | BLOCKED: `tsx: not found` |
| `tsc --project tsconfig.build.json --pretty false --noEmit` | 576 diagnostic | FAIL/BLOCKED: غياب الاعتماديات وأنواعها، لا يمكن اعتماد فحص نوعي كامل |
| OCGCore/WASM integration | لم يبدأ | BLOCKED: `ocgcore-wasm` وموارد المحرك غير متوفرة |

لا يجوز جمع هذه المجموعات إلى رقم إجمالي واحد؛ بعضها يعيد تشغيل اختبارات سبق تدوينها، كما أن مستويات الإثبات مختلفة.

## 2. الاختبارات التي نُفذت في هذه الجولة

### 2.1 إسقاط الحالة والهوية

الأمر:

```bash
node --loader /tmp/ygo-ts-loader-stub.mjs --test tests/engine/ocgcoreProjection.test.ts
```

النتيجة: 40/40 PASS. يغطي هذا الملف token identity، DRAW وإخفاء سحب الخصم، MOVE ثم POS_CHANGE، تحديث بيانات البطاقة والعدادات، equip/target references، shuffle/field snapshots، duplicate passcodes، swap، deck/grave/extra، وRELOAD_FIELD، إضافة إلى الحالة الجديدة التي تثبت بقاء UID البطاقة المخفية لدى المتحكم غير المتأثر بـ`SHUFFLE_SET_CARD`.

**حدود مهمة:** resolver محلي مؤقت وجّه `ocgcore-wasm` إلى module اختبار exports فيه enum/constants مطلوبة للـadapter. لم يشغّل module WASM أو decoder أو CDB/Lua. لذا نتيجة 40/40 لا تُسمى OCGCore integration PASS.

### 2.2 نطاق SHUFFLE_SET_CARD

الأمر:

```bash
node --loader /tmp/ygo-ts-loader.mjs --test tests/engine/setShuffleScope.test.ts
```

النتيجة: 4/4 PASS. الحالات: استخراج الخانات من `from/to`، تماثل المتحكمين، fallback للحمولات الفارغة/المشوهة وخارج النطاق، ودمج عدة رسائل قبل sync.

فحص منفصل:

```bash
tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/ocgcore/setShuffleScope.ts
```

النتيجة: PASS للملف المستقل فقط.

### 2.3 Lockstep وWorker وselftest validation

الأمر:

```bash
node --loader /tmp/ygo-ts-loader.mjs --test \
  tests/engine/bitSelection.test.ts \
  tests/engine/selftestValidation.test.ts \
  tests/engine/accounts.test.ts \
  tests/engine/accountsRoutes.test.ts \
  tests/engine/gameRelay.test.ts \
  tests/engine/turn.test.ts
```

النتيجة: 50/50 PASS. هذا التحقق محلي ويغطي الدوال والـroutes/harness المذكورة؛ لا يثبت اتصالاً فعلياً بـCloudflare أو D1 remote أو Nostr أو WebRTC/TURN خارجي.

### 2.4 الترجمات

الأمر:

```bash
node --loader /tmp/ygo-ts-loader.mjs --test tests/i18n.test.ts
```

النتيجة: 19/20. اجتازت اختبارات مفاتيح اللغات الثماني والـplaceholders والـfallback واختبارات نصوص البطاقات المتاحة. الحالة الأخيرة انتهت بـ`ENOENT` لعدم وجود `assets/ocgcore/duel.json.gz` الذي يحتاجه `scripts/card-text-supplement.ts`. لا تُحوّل هذه الحالة إلى PASS، ولا تعتبرها دليلاً على خطأ في مفاتيح locale.

### 2.5 Worker syntax وsource syntax

- `node --check` على `worker/index.js`, `worker/accounts.js`, `worker/relay.js`, `worker/discord.js`: PASS 4/4.
- `transpileModule` على `src/ocgcore/duel.ts`, `src/ocgcore/setShuffleScope.ts`, `tests/engine/ocgcoreProjection.test.ts`, `tests/engine/setShuffleScope.test.ts`: دون syntax diagnostics. هذا فحص صياغة وليس typecheck.

## 3. الاختبارات التي لم تكتمل

| الاختبار/المجال | الحالة | السبب الدقيق |
|---|---|---|
| `npm test` / `npm run test:unit` | BLOCKED | `tsx` غير موجود في `node_modules/.bin`، والاعتماديات لم تثبت |
| full semantic TypeScript check | FAIL/BLOCKED | خرج 576 diagnostics مع حزم runtime/type packages غائبة؛ تضمّن `ocgcore-wasm` unresolved وأخطاء cascading. لا يوجد typecheck كامل نظيف |
| `npm run build` | BLOCKED | Node 24 المطلوب غير متوفر؛ كما يحتاج إعداد OCGCore واعتماديات Vite/Phaser |
| `npm run test:ocgcore`, `npm run test:integration` | BLOCKED | package `ocgcore-wasm@0.1.6` وملفات OCGCore المولدة/CDB/Lua غير موجودة |
| اختبار الرسائل الثنائية من محرك OCGCore | BLOCKED | لم تُحمّل WASM ولا decoder أصلياً؛ نتائج adapter stub ليست بديلاً |
| UI Browser E2E / RTL visual | NOT TESTED | لم يتم تشغيل التطبيق في متصفح حقيقي بعد build |
| WebRTC بين عميلين / STUN/TURN / reconnect | NOT TESTED | لا عميلين مستقلين ولا إعداد staging واتصال ICE فعلي |
| Cloudflare Worker / D1 remote / Discord OAuth | NOT TESTED | لا حساب/تفويض نشر أو اتصال خدمات خارجية |
| Performance profiling / memory leak | NOT TESTED | لا runtime session فعلية ولا heap profiling |

## 4. تقييم الانحدار

- إصلاح `SHUFFLE_SET_CARD` لديه اختبار helper مستقل واختبار projection adapter يحمي UID اللاعب غير المتأثر. لم يُحذف أي اختبار قائم ولم تخفف assertions.
- إصلاح Lockstep race bit-mask واختبارات selftest وWorker المختارة أعيد تشغيلها واجتازت ضمن المجموعات أعلاه.
- لا توجد أدلة على Regression جديد في الوحدات التي اجتازت الاختبارات المحددة.
- لا يمكن إعلان غياب الانحدارات على مستوى المشروع الكامل لأن الاختبارات الرسمية/build وOCGCore وbrowser/multiplayer الحقيقي لم تعمل.

## 5. متطلبات إعادة الاختبار للإغلاق

1. تشغيل Node.js 24.x ثم `npm ci` نظيف مع integrity check لقفل التبعيات.
2. توليد/استعادة موارد OCGCore المطابقة للإصدار 0.1.6، مع CDB وLua وWASM، ثم تشغيل `npm run test:ocgcore` و`npm run test:integration` و`npm test` و`npm run build`.
3. تشغيل Projection regression على WASM الحقيقي، والتأكد من نتائج `duelQueryLocation` للبطاقات المخفية ومن الرسالة الفعلية `SHUFFLE_SET_CARD`.
4. تشغيل browser E2E وعميلين مستقلين مع WebRTC/TURN في بيئة اختبار مصرح بها، وقياس الذاكرة بعد مباريات متتابعة.

## 6. فحص نسخة التسليم المستخرجة

في إصدار التسليم السابق (463 ملفًا، قبل إضافة Race labels) أُعيد تشغيل `setShuffleScope` 4/4 وProjection adapter 40/40 ومجموعة Lockstep/selftest/Worker 50/50. لا تتغير ملفات هذه المجموعات في الجولة الرابعة، لكن لم أعد تشغيل Projection أو مجموعة 50 على الحزمة المحدثة.

في الإصدار المحدث الحالي، المستخرج من ZIP النهائي، أُعيد تشغيل `raceNames.test.ts` و`setShuffleScope.test.ts`: **7/7 subtests PASS**. كما اجتاز strict TypeScript الملفين المستقلين `raceNames.ts` و`setShuffleScope.ts`.

`ZipFile.testzip()` لم يرجع أي خطأ، و465/465 hash للملفات المستخرجة تطابق شجرة التسليم. Patch اجتاز `git apply --check` وتم تطبيقه على نسخة handoff نظيفة، ثم تطابق الناتج مع ZIP دون اختلاف. انظر `DEEP_AUDIT_REPORT.md` لحسابات SHA256.


## 7. جولة الاستمرار الرابعة — تسميات Race

| الفحص | النتيجة | الدليل | التصنيف |
|---|---:|---|---|
| Race name map | 3/3 PASS (545 assertions) | ترجمة `raceNames.ts` بـTypeScript العالمي وتشغيل 32 flag + unknown fallback | PASS — helper مستقل |
| Race localization keys | 32/32 × 8 locales PASS | TypeScript `transpileModule` لكل قاموس ثم فحص كل Race key وعدم فراغ القيمة | PASS — فحص قواميس مستقل |
| TypeScript syntax | 4/4 PASS | transpile لملفات `choices.ts`, `raceNames.ts`, `dynamic.ts`, `raceNames.test.ts` دون diagnostics | PASS — syntax فقط |
| الاختبار الرسمي `tests/i18n.test.ts` | لم يُعد تشغيله | `tsx` والاعتماديات غير متاحة، وملف `duel.json.gz` غير موجود | BLOCKED |
| OCGCore ANNOUNCE_RACE الحقيقي | لم يُنفذ | لا WASM/CDB/Lua ولا prompt حقيقي في البيئة | BLOCKED |

أضيف `tests/engine/raceNames.test.ts` إلى نمط `tests/engine/**/*.test.ts` الذي يستخدمه `test:unit`. لا يُدعى أن هذا الملف اجتاز runner الرسمي؛ تم تشغيل منطق helper المترجم مباشرة.


## 8. فجوة جرد الرسائل

قورنت قائمة الرسائل المنشورة لـ`ocgcore-wasm@0.1.6` بمستهلكي `decision()`, `OcgDuel.update()` و`session.advance()`. prompts المعروفة لها فروع صريحة في `decision()`؛ أما 18 نوعًا event لا يظهر لها مستهلك صريح في `src/` فقد سُجلت `NOT TESTED / UNCLASSIFIED` في `REMAINING_RISKS.md`. لم تُنشأ اختبارات mock لهذه الرسائل لتوحي بتغطية حقيقية؛ إغلاقها يتطلب WASM الفعلي ورسائل مولدة من المحرك.

## 9. جولة الاستمرار الخامسة — Lobby presence memory bound

| الاختبار | النتيجة | حدود الإثبات |
|---|---:|---|
| `tests/engine/lobbyPresence.test.ts` عبر `node --experimental-strip-types --test` | 3/3 PASS | Helper مستقلة؛ تتحقق من عدم إنشاء rate key عند رفض هوية جديدة بسبب MAX_PEERS |
| strict TypeScript على `src/multiplayer/lobbyPresence.ts` | PASS | الملف المساعد وحده |
| `node --check` لملفات Worker الأربع | 4/4 PASS | لم تتغير هذه الملفات؛ syntax فقط |
| `tests/engine/lobby.test.ts` | BLOCKED / NOT RUN | `nostr-tools` و`tsx` غير مثبتين؛ لا إثبات Nostr/WebRTC حي أو browser heap profile |

الأمر المستخدم:

```bash
node --loader /tmp/ygo-ts-loader.mjs --test tests/engine/lobbyPresence.test.ts
tsc --noEmit --target ES2022 --module ESNext --moduleResolution bundler --strict src/multiplayer/lobbyPresence.ts
```

الخلل `YGO-LOBBY-PRESENCE-RATE-001` كان في ترتيب فحص السعة مقابل تخصيص مفتاح rate؛ تم نقله إلى helper مستقلة بحيث لا تُخصص مفاتيح لهويات غير مقبولة عند امتلاء الصالة. لم تتغير قواعد اللعب أو عدد اللاعبين أو الرسائل الشبكية.

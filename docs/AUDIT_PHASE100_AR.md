# Phase 100 — قياس ICE الحقيقي وسلوك إغلاق اتصال WebRTC

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**الحالة:** CI #726 شُخّص كفشل تخصيص Runner قبل بدء أي خطوة؛ Phase 100 أضيفت لها قياسات ICE في اختبار Chromium، لكن تشغيلها على Runner ما زال معلقاً.

## نقطة البداية: CI #726

- Commit: `c6396e2607c0b18277545d5bb4a6d05d9c7d81ec`
- Run: [CI #726](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46119514886)
- الوظيفة الوحيدة: `Node 24 · OCGCore · CPU · build · manifest` انتهت `failure`.
- أُعيد تشغيل الوظيفة أربع محاولات إجمالاً. بيانات كل محاولة من endpoint الوظائف تُظهر أن `runner_id=0` و`runner_name` فارغ و`steps=[]`.
- انتهت المحاولات خلال 1–2 ثانية من بدء الوظيفة، قبل تنفيذ Checkout أو Setup Node أو أي خطوة من YAML.
- واجهة تنزيل السجلات أعادت `404 BlobNotFound` لأن job لم ينتج سجل خطوات.
- **الاستنتاج المدعوم:** #726 لم يصل إلى Runner أصلاً؛ هذا فشل تخصيص/تشغيل Runner في GitHub Actions، وليس فشل اختبار أو TypeScript أو OCGCore. لا يوجد تعديل كود يمكن أن يصلح هذا السبب.
- لا تزال بوابة CI مطلوبة على HEAD الجديد؛ إعادة تشغيل #726 تختبر commit القديم `c6396e2` ولا تختبر Phase 100.

## ما أُضيف في Phase 100

في `scripts/test-worker-relay.mjs` أضيف instrumentation داخل Chromium قبل تحميل صفحات الاختبار:

- رصد انتقالات `RTCPeerConnection.iceConnectionState`.
- رصد انتقالات `RTCPeerConnection.connectionState`.
- رصد `iceGatheringState`.
- قراءة إحصاءات WebRTC وجمع selected/nominated candidate pairs وأنواع المرشحين المحلي والبعيد عند توافرها.
- التحقق من وصول طرفَي PrivateRoom إلى ICE `connected` أو `completed`.
- بعد مغادرة peer الحقيقي للغرفة، التحقق من أن RTCPeerConnection لدى الطرف المغادر يصل إلى `closed`.
- إرفاق القياسات بالتقرير `reports/worker-relay-integration.json` عند نجاح اختبار التكامل.
- التعديل اختبار/fixture فقط في commit `924ea9bd614fab387deeba51c4b651bc86c31d8f`، ثم إصلاح ربط القياس بكل Chromium context في commit `5561094eea73c3eefba4cecbc5b9c3e30aca99fb`.
- أضيف هذا التقرير في commit `4119a23bc1f7611f336716971e6b28ce70bce09a`.

هذه الإضافات لا تعدل كود الإنتاج أو OCGCore أو قواعد المبارزة. وهي تقيس WebRTC الحقيقي داخل Chromium، لا محاكاة ICE.

## حدود الإثبات

- إعداد الاختبار يستخدم Worker relay محلياً وTrystero وChromium، مع قائمة ICE servers فارغة.
- لا يثبت الاتصال عبر NAT عام، ولا STUN/TURN أو اختيار relay candidate في الإنترنت.
- لا يثبت Cloudflare Production أو TURN provider.
- لا يثبت إعادة الاتصال داخل الجلسة نفسها؛ السلوك المعتمد يبقى fail-closed وإنشاء غرفة جديدة.
- لا يثبت انتهاء مهلة الاتصال ذات 30 ثانية أو مهلة handshake ذات 20 ثانية في هذا التغيير.
- لا يُقبل نجاح Phase 100 إلا بعد ظهور نتائج CI جديدة واجتياز الاختبارات، ومراجعة قياسات ICE الفعلية في artifact.

## حالة HEAD وتشغيل CI

- HEAD الحالي على فرع التدقيق: `4119a23bc1f7611f336716971e6b28ce70bce09a`.
- PR #2 ما زال Draft/Open/Not merged؛ `main` لم يتغير.
- استعلام GitHub Actions عن `head_sha=4119a23bc1f7611f336716971e6b28ce70bce09a` أعاد `total_count=0`؛ لم يبدأ CI على HEAD الجديد.
- واجهة الأدوات المتاحة في هذه الجلسة تسمح بقراءة التشغيلات وإعادة تشغيل وظيفة قائمة، لكنها لا توفر إجراء `workflow_dispatch` لإنشاء تشغيل جديد على HEAD الحالي. لا أزعم أن CI الحالي اكتمل.

## المطلوب قبل الإغلاق

1. الحصول على سجل CI #726 أو إعادة تشغيله من واجهة GitHub Actions مع سجل قابل للقراءة وتحديد أول خطوة فاشلة.
2. تشغيل CI الكامل على HEAD الحالي، لا الاستدلال من #721 أو #726.
3. مراجعة artifact الخاص بـ`worker-relay-integration` والتأكد من وجود ICE state transitions على الطرفين وإغلاق الاتصال بعد المغادرة.
4. إذا فشل القياس بسبب اختلاف سلوك Chromium/Trystero، إصلاح fixture أو الاختبار وفق السلوك الموثق، دون تخفيف assertion أو تحويل الاختبار إلى mock.
5. تنفيذ اختبارات timeout وfresh-room recreation قبل اعتبار Phase 100 مكتملة.

**الحالة النهائية:** Phase 100 غير مكتملة بعد. لا دمج إلى `main`، ولا نشر أو تعديل Production.


## مراجعة إضافية بعد Phase Ledger — 2026-11-28

### إعادة فحص CI على HEAD الخاص بسجل المراحل

- أُنشئ CI #736 على commit `12197ac4263ed42f94f21604f37880d7e1fd48d7` بسبب تحديث سجل المراحل.
- المحاولة الأولى انتهت قبل أي خطوة: قائمة الخطوات فارغة وسجل الوظيفة غير موجود (`BlobNotFound`).
- أعدت تشغيل الوظيفة الفاشلة من GitHub Actions؛ المحاولة الثانية أيضاً انتهت `failure` مع قائمة خطوات فارغة، ولم ينتج سجل قابل للتنزيل.
- هذا يؤكد أن المحاولتين لم تبدآ Checkout أو Node أو اختبارات المشروع. لا يُصنف ذلك فشلاً برمجياً، ولا يُحتسب نجاح CI. يلزم Runner ناجح على commit الكود الذي يحتوي تغييرات Phase 100، وليس الاكتفاء بإعادة تشغيل commit التوثيق.

### تدقيق مؤقتات PrivateRoom من المصدر الحالي

أظهر فحص `src/multiplayer/client.ts` أن السياسة الموجودة حالياً هي:

- مؤقت الاتصال الأولي: 30,000ms. عند انتهائه دون وصول `opponent`، يعرض رسالة انتظار/إرشاد للمستخدم عبر `onChange()`؛ لا يستدعي `fail()` ولا يغلق الغرفة تلقائياً.
- مؤقت مصافحة بدء المبارزة: 20,000ms بعد إرسال `start`، وينهي الغرفة عبر `fail()` إذا لم يصل `ack`.
- مؤقت مصافحة Rematch: 20,000ms، وينهي الغرفة إذا لم يصل الإقرار.
- `fail()` يوقف Lockstep عبر `network.abort()`، يمسح المؤقتات، يعلّم الغرفة مغلقة، ويستدعي `room.leave()` مرة واحدة محلياً مع حماية `notifyEnd()`.

هذه قراءة مصدرية وليست إثباتاً زمنياً من تشغيل فعلي. لم يُضف بعد اختبار browser/transport يثبت حدود 20/30 ثانية، ولا اختبار يعيد إنشاء غرفة جديدة ويتحقق من عدم تسرب peer أو seed أو Lockstep أو telemetry/session state من الغرفة السابقة.

### مقارنة إصلاحات R6 ذات الصلة

- تحقق `src/ocgcore/choices.ts` في الفرع الحالي من فهارس صحيحة، ضمن النطاق، وفريدة، مع احتفاظه بدلالة مجموع tribute `release_param`. نسخة R6 الأقدم لا تحتوي شرط التفرد؛ لذلك لا تُنقل.
- تحقق `src/ocgcore/duel.ts` الحالي من إبقاء علامة `CHAIN_DISABLED` حتى `CHAIN_SOLVED` مع فصل تعطيل التأثير عن إبطال التفعيل. نسخة R6 أقدم وتستخدم تمثيلاً مختلفاً؛ لا تُنقل.
- `src/multiplayer/turnServers.ts` في الفرع الحالي يضبط مهلة الطلب على 10 ثوانٍ، متسقاً مع حد Worker البالغ 8 ثوانٍ مع هامش لاستجابة العميل؛ نسخة R6 أقدم. لا يوجد مبرر لنقلها.
- `src/multiplayer/client.ts` في الفرعين متقارب بنيوياً، لكن الفرع الحالي يحتوي تطورات لاحقة؛ لم يظهر في هذه المقارنة سبب لنسخ R6 فوق التنفيذ الحالي.

**قرار العمل:** لا يوجد حتى الآن إصلاح R6 محدد ثبت غيابه في هذه الملفات الأربعة. تُحفظ نتائج R6 كدليل تاريخي، ويُستكمل Phase 100 باختبارات سلوكية دقيقة قبل أي تغيير في منطق الإنتاج.


## تنفيذ إضافي — اختبار عزل الغرف الجديدة (2026-11-28)

أضيفت تغييرات اختبارية على فرع التدقيق الحالي:

- `tests/browser/private-room-peer.html`: أصبح fixture يقبل اسم مشارك محدداً عبر query parameter، ويعرض رمز الغرفة، ويوفر إغلاقاً صريحاً للغرفة عند انتهاء الاختبار.
- `scripts/test-worker-relay.mjs`: أضيف سيناريو ينشئ غرفتين مستقلتين جديدتين برموز مختلفة، ولكل غرفة مضيف وضيف بأسماء مميزة. يتحقق السيناريو من أن كل طرف يرى النظير الصحيح، ثم يكمل ready/start handshake ويجري تبادل Lockstep منفصلاً، ثم يغلق الغرفتين.
- الغرض هو كشف أي cross-room peer discovery أو إعادة استخدام غير مقصودة لحالة الغرفة/Lockstep بعد إنهاء الغرفة السابقة. الاختبار يستخدم Trystero وChromium وWorker relay المحلي الحقيقي، وليس mocks.

### حالة التحقق

- التغييرات محفوظة في commits:
  - `2340f061000f3a1bef69c031fc33b40188c83b76`
  - `7f9adfb9118c55f1c7f2ccaafb2d034e0ae178f0`
  - `5f700e392cb720e3e5295e56bc57d1916c9273e7`
- CI #739 على HEAD `5f700e392cb720e3e5295e56bc57d1916c9273e7` انتهى خلال ثانيتين قبل أي خطوة: `runner_id=0`, `runner_name=""`, `steps=[]`. سجل الوظيفة غير متاح (BlobNotFound). لذلك لم يبدأ checkout أو تشغيل الاختبار، ولا يمكن تصنيف الاختبار PASS أو FAIL.
- لا يزال اختبار حد مهلة المصافحة 20 ثانية، واختبار سلوك مهلة الاتصال 30 ثانية، بحاجة إلى تحقق مستقل. لم يتغير منطق الإنتاج في `PrivateRoom` بناءً على افتراض غير مثبت.
- Phase 100 ما زالت **غير مكتملة** حتى تنفيذ اختبار المتصفح الجديد بنجاح على Runner فعلي، وإغلاق فجوات timeout المتبقية، وإعادة تشغيل CI الكامل على HEAD المطابق.

- أُعيد تشغيل وظيفة CI #739 مرة إضافية (attempt 2، job `140919337451`)؛ انتهت أيضاً `failure` دون أي خطوات ظاهرة (`steps=[]`). لا توجد سجلات تنفيذ، لذا لا توجد نتيجة اختبار جديدة يمكن نسبها للكود.


## اختبارات حدود المؤقتات — 2026-11-28

أضيف اختبار في `tests/integration/multiplayer.test.ts` يستخدم Node test mock timers لاختبار دلالة المؤقتات دون انتظار 20/30 ثانية زمنياً:

- مهلة انتظار الاتصال: يثبت عدم إطلاق التحذير قبل 30,000ms، وإطلاقه عند الحد، وأن السلوك الحالي تحذير/تحديث UI فقط ولا يغلق الغرفة أو ينهي المبارزة تلقائياً.
- مهلة مصافحة بدء المبارزة: يؤخر الاختبار ACK من النظير، ويثبت بقاء المصافحة معلقة قبل 20,000ms ثم fail/room leave وإشعار نهاية واحد عند الحد.
- هذا اختبار unit-level لدلالة مؤقتات `PrivateRoom` باستخدام factory مضبوط، وليس دليلاً على WebRTC أو Trystero أو Worker relay؛ إثبات النقل الحقيقي يبقى من اختبار Chromium/Worker منفصلاً.
- لم يتغير منطق الإنتاج أو المدد. مهلة Rematch لها نفس 20,000ms في المصدر، لكن هذا الاختبار يركز على المصافحة الابتدائية؛ يلزم توسيع التغطية إن ظهرت حاجة مستقلة لسيناريو rematch timeout.

**الحالة:** الاختبارات أضيفت مصدرياً فقط؛ لا يوجد Runner بدأ تنفيذها بعد. يجب انتظار CI ناجح على commit المحتوي عليها، ثم مراجعة ICE/worker artifacts قبل الإغلاق.


### CI على اختبارات المؤقتات — HEAD `df8c2b8ebb10d0ff9cfc3edfb3f61e95ebf520be`

- CI #748: run `46126873648` على HEAD أعلاه انتهى failure؛ job `140923308264` بلا خطوات.
- أُعيد تشغيل job مرة واحدة؛ المحاولة الثانية job `140923421890` بقيت queued ثم انتهت failure مع `steps=[]`.
- تنزيل سجل job أعاد `404 BlobNotFound`. لا يوجد دليل أن checkout أو TypeScript أو أي اختبار بدأ.
- النتيجة: لا نستطيع قبول اختبار timeout أو fresh-room كـPASS أو FAIL من CI حتى الآن. هذا حاجز تخصيص Runner متكرر عبر #735–#748، وليس مبرراً لتغيير assertions أو كود اللعبة.


### تقوية إثبات fresh-room seed isolation — 2026-11-28

- أصبح browser fixture يسجل seed الذي وصل إلى `onStart` من `match.network.seed`.
- بعد إنهاء الغرفة الأصلية بانقطاع peer، يحتفظ الاختبار بـseed الجلسة القديمة كمرجع.
- بعد إنشاء غرفتين جديدتين، يتحقق الاختبار من أن المضيف والضيف داخل كل غرفة يتشاركان seed نفسه، وأن seed كل غرفة جديدة يختلف عن seed الغرفة المنتهية وعن seed الغرفة الجديدة الأخرى.
- هذا يضيف assertion صريحاً لعدم إعادة استخدام seed قديم، لكنه لا يثبت وحده عدم تسرب كل أنواع session state؛ تبقى مراجعة Lockstep/peer/session lifecycle من خلال سلوك النقل والـartifacts مطلوبة.
- commits: `a3cc5a777c4335fb7391335bd10827909429b845` و`d692a157965787286b261208bba2269f4f66bcc1`.
- CI #753 على HEAD `400a51d7f9f48dff25c51c4b4ca4c6365e2463f3` انتهى بلا خطوات؛ لا يختبر هذه الإضافة. الاختبار ما زال ينتظر Runner ناجحاً.


## Addendum — CI #883 revalidation (2026-12-08)

The earlier 2026-11-28 status above is historical. The latest full workflow, CI #883 / run `48079343191`, now provides a successful execution of the Worker Relay/Trystero/PrivateRoom/Lockstep gate on branch source/test head `f65f88d4cdc43d355a7c8b43d761b6e7d2ba0099`. It exercised local Wrangler workerd, a real local Durable Object, Chromium WebRTC, real pinned OCGCore WASM duels on both peers, 530 matching ordered decision packets per peer, matching terminal winner/public state, and exactly one fail-closed end on mid-duel peer departure. The full gate also passed Unit 867/867, integration 162/162, Fuzz 100/100, CPU benchmark 100/100, build, browser 12/12 and 9/9, manifest and message matrix.

This supersedes the previous requirement for a successful local Worker/ICE integration run. It does **not** establish public STUN/TURN, Internet NAT traversal, relay candidates, production Cloudflare, external credentials, or physical-device connectivity: the test used an empty ICE server list and local services. Retain those external acceptance criteria as NOT_RUN/BLOCKED. See `AUDIT/RECONCILIATION_2026-12-08_CI883.md` for full metrics and exact limits.


## Addendum — CI #886 local integration revalidation (2026-12-08)

The earlier CI #883 local Worker/WebRTC result is superseded by a newer successful execution in [CI #886](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/48126338935). The Worker / Relay / Trystero / PrivateRoom / Lockstep integration gate passed **39/39** with local Wrangler workerd, local Durable Object and relay, Chromium WebRTC, and real pinned OCGCore WASM peers. The test exercised local NIP-01 event fan-out, peer discovery and data exchange, PrivateRoom handshake, matching ordered OCGCore decision packets and duel state, and fail-closed behavior on peer departure / fatal transport error.

**Boundary remains unchanged:** the test used an empty ICE server list and local signaling/relay. It proves the local integration topology only. It does not prove public STUN/TURN, Internet NAT traversal, TURN relay candidates, separate physical networks/devices, production Cloudflare/D1 or public Nostr relay. Production secrets/services were not used. External acceptance tests remain NOT_RUN.

The overall #886 gate also passed 867/867 Unit, 162/162 OCGCore integration, 100/100 seeded Core Fuzz, 100/100 CPU benchmark, build, Deck-top browser 12/12 and card-image browser 9/9. See `AUDIT/RECONCILIATION_2026-12-08_CI886.md` for full metrics and artifact provenance.

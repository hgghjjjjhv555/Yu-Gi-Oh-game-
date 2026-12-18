# Phase 99 — قطع اتصال peer أثناء مباراة OCGCore WASM نشطة

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود:** `5b801f2ab4773e09a7f065edccd2d15b74ec0cbb`  
**CI:** [Run #721 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46118363354)

## الهدف

إثبات أن انقطاع peer الحقيقي عبر WebRTC أثناء وجود OCGCore WASM داخل تبادل Lockstep لا يترك المضيف عالقاً في انتظار قرار مفقود، وأن جلسة المبارزة تُنهى fail-closed بدلاً من متابعة حالة غير متزامنة.

## التنفيذ

- وسّع `tests/browser/private-room-peer.html` بإمكانية بدء OCGCore duel وإبقائه نشطاً مع رصد عدد قرارات Lockstep وخطأ التشغيل.
- أنشأ `scripts/test-worker-relay.mjs` زوجاً إضافياً من Chromium contexts، وكل طرف حمّل OCGCore WASM مستقلاً وأنشأ PrivateRoom حقيقياً عبر Trystero/WebRTC والـWorker relay المحلي.
- بدأ الطرفان تبادل القرارات، ثم غادر الضيف على مستوى transport مباشرةً عبر `room.room.leave()` دون إرسال application-level leave.
- تحقق الاختبار من استقبال المضيف حدث peerLeave، وإجهاض OCGCore/Lockstep الجاري، واستدعاء نهاية PrivateRoom مرة واحدة برسالة disconnect.

## النتائج من CI #721

- قبل قطع الاتصال، كان الطرفان يتبادلان القرارات بالفعل: 29 قراراً على المضيف و30 على الضيف.
- عند رصد الانقطاع، وصل العداد إلى 35 قراراً لدى المضيف و36 لدى الضيف.
- المضيف تلقى:
  - `endCount = 1`
  - `Your opponent disconnected. Return to the lobby and create or join a room again.`
  - رفض/إنهاء OCGCore exchange الجاري برسالة الانقطاع نفسها.
- لم يبق المضيف منتظراً إلى ما لا نهاية، ولم يُسمح باستمرار المبارزة بعد فقد peer.
- نجحت بوابة تكامل Worker/WebRTC، وجميع بوابات CI الأخرى.

## نطاق الاختبار وحدوده

- هذا اختبار transport حقيقي محلياً في Chromium مع Worker/workerd وDurable Object وTrystero/WebRTC، وليس in-memory transport.
- الاختبار يستهدف اكتشاف الانقطاع لدى الطرف المقابل (المضيف). استدعاء `room.room.leave()` مباشرةً على الضيف يتجاوز دورة حياة `PrivateRoom.leave()` المحلية عمداً لمحاكاة اختفاء النقل؛ لذلك لا ندّعي أن العميل الذي أغلق transport بنفسه يتلقى callback محلياً من نفسه. حالة المضيف هي الإثبات الأساسي هنا.
- لا يختبر reconnect إلى نفس غرفة المبارزة. السلوك الحالي fail-closed ويطلب إنشاء/الانضمام إلى غرفة جديدة.
- لا يثبت انقطاعاً عبر NAT خارجي أو TURN؛ ICE ما زال محلياً بلا STUN/TURN، ولا توجد خدمات إنتاج.
- لا يثبت مزامنة replay بعد reconnect أو استعادة OCGCore state من peer بديل.

## CI

[GitHub Actions #721](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46118363354) نجح بالكامل: Unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark، production build، Phaser browser regressions، Worker relay، Trystero/WebRTC، PrivateRoom/Lockstep، manifest، message/prompt matrix وartifact upload.

## التالي — Phase 100

تدقيق سلوك ICE failure من منظور الطرفين، وقياس حالة ICE/connection state وtimeouts، واختبار retry/room recreation دون استعادة حالة مبارزة غير موثقة. تبقى same-session reconnect ميزة غير مثبتة. اختبار TURN/NAT خارجي يحتاج test credentials وموافقة صريحة؛ لا استخدام Production.

**الحالة:** Phase 99 مكتملة ضمن إثبات remote peer disconnect أثناء OCGCore duel حقيقية، واجتازت CI #721. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

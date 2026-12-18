# Phase 95 — إيقاف catch-up عند مغادرة المشاهد أثناء الإرسال

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit التطبيق:** `25a2e4ced09504750407de41cdf67fb3cbfff2fa`  
**Commit الاختبار / رأس CI:** `f3d91a16ce9d686ad13c3679c1c0ec6e7eed79c4`  
**CI:** [Run #692 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46088369461)

## المشكلة

كان `WatchHost.catchUp()` ينتظر إرسال setup، ثم يرسل chatlog وhistory قبل فحص ما إذا كان المشاهد ما زال عضواً. إذا غادر المشاهد أثناء send معلّق، فإن `onPeerLeave` ينظف عضويته وطابوره، لكن catch-up قد يواصل إرسال أجزاء snapshot المتبقية إلى peer غادر.

## الإصلاح

- بعد اكتمال إرسال setup، يتحقق catch-up من أن المضيف لم يُغلق وأن المشاهد ما زال في `viewers`.
- قبل كل جزء chatlog وكل جزء history، يعاد فحص حالة المضيف وعضوية المشاهد.
- عند فشل catch-up، لا يرسل `sync-overflow` refusal إلى peer لم يعد عضواً، ولا بعد إغلاق المضيف.
- تنظيف العضوية والطوابير والمحاسبة عند `onPeerLeave` يبقى فورياً.

## الاختبار

- يعلّق الاختبار إرسال setup.
- يسجل المضيف chat history وقراراً تاريخياً قبل وصول المشاهد.
- يطلب المشاهد الانضمام، ثم يحاكي الاختبار مغادرته بينما setup ما زال قيد الإرسال.
- بعد تحرير الإرسال المعلق، يتحقق أن الرسالة الوحيدة التي أُرسلت هي setup؛ لا chatlog ولا history ولا live backlog بعد المغادرة.
- يتحقق أيضاً أن `host.spectators` يصبح صفراً فور peerLeave.

## تغطية النقل المحيطة

- Lockstep: اختبار pause/resume يؤجل watchdog المحلي فقط، بينما يظل duel clock monotonic؛ واختبارات timeout وabort تحرر القرارات المعلقة.
- PrivateRoom: اختبار disconnect يجهض exchange، ينهي الجلسة مرة واحدة، ويمنع peer بديل من وراثة حالة المبارزة.
- Spectator: Phase 85 تغطي duplicate/conflicting duplicate وout-of-order؛ Phase 86 تغطي gap wait/resume؛ Phases 90–94 تغطي byte/message limits وsend/close والـmulti-viewer isolation.

## التحقق

نجح [GitHub Actions CI #692](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46088369461) بالكامل على رأس الاختبار النهائي. شمل Unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark، production build، Playwright/Chromium، Deck-top وcard-image browser regressions، manifests، OCGCore message/prompt matrix وartifact upload.

## حدود الإثبات

- هذا اختبار WatchHost مع typed in-memory transport harness؛ لا يثبت سلوك WebRTC أو Trystero أو ICE/TURN أو relay خارجي.
- لا يضيف same-session reconnect. التصميم الحالي ينهي الجلسة عند disconnect ويطلب إنشاء/الانضمام إلى غرفة جديدة؛ لا يسمح لpeer بديل بوراثة حالة OCGCore القديمة.
- لا يثبت فقد الحزم على شبكة حقيقية أو سلوك إعادة الاتصال بين شبكتين.

## التالي

Phase 96: فحص خيارات signaling/relay وTURN الحالية، ثم إعداد اختبار تكامل حقيقي داخل بيئة CI مؤقتة ومعزولة، ويفضل relay محلي مؤقت وWebRTC فعلي. لا إرسال إلى relays عامة أو تغيير خدمات خارجية/إنتاج دون تصريح صريح.

**الحالة:** Phase 95 مكتملة ضمن نطاقها واجتازت CI #692. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

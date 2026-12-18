# Phase 92 — محاسبة بايتات catch-up أثناء الإرسال والتفريغ

**التاريخ:** 2026-11-28  
**فرع العمل:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود:** `4191175cfd1e3d711a1a1c52bacfb7e8c8047cc4`  
**CI:** [Run #678 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46081623310)

## الهدف

التحقق من أن عداد `backlogBytes` في `WatchHost` لا يحرر حجم batch كاملاً عند بدء drain، بل يحتفظ بحجم كل رسالة قيد الإرسال حتى يكتمل تسليمها. كما يجب أن يحرر الحجم الذي تم تسليمه بنجاح قبل قبول رسائل live جديدة.

## التغييرات والاختبارات

1. **`watch-host keeps in-flight catch-up bytes charged while transport send is pending`** — يحجز إرسال أول قرار، ثم يضيف تدفقاً حياً جديداً أثناء انتظار النقل. يتجاوز التدفق حد 2 MiB إذا أُهملت الرسائل قيد الإرسال؛ الاختبار يتحقق من رفض المشاهد بسبب `sync-overflow` بدلاً من السماح بتجاوز الميزانية.
2. **`watch-host releases successfully delivered bytes before admitting the next live packet`** — يوقف إرسال أول قرار ثم الثاني. بعد اكتمال الأول، يضيف حزمة بديلة مساوية الحجم ويتحقق أن المضيف ما زال يحتفظ بالمشاهد؛ ثم يحرر الإرسال الثاني ويتحقق من اكتمال drain وبقاء المشاهد.

تدعم النتيجة منطق المحاسبة التالي: تظل الرسائل قيد الإرسال محتسبة، ويخصم حجم كل رسالة بعد نجاح `send()`، وتبقى الرسائل الجديدة خاضعة للميزانية أثناء drain.

## التحقق

نجح [CI #678](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46081623310) بالكامل. شمل ذلك:

- Unit tests وProject self-check.
- OCGCore وduel integration tests.
- Seeded OCGCore prompt/response fuzz gate.
- CPU benchmark.
- Production build.
- Playwright/Chromium: Phaser Deck-top regression وreal Phaser card-image loader regression.
- Card/script/image/Arabic coverage manifest.
- OCGCore message/prompt matrix.
- Artifact upload.

## حدود الإثبات

- الاختبارات تستخدم WatchHost ومسار التطبيق الحقيقيين مع typed in-memory transport harness؛ لا تمثل اتصال WebRTC/Trystero أو relay خارجي.
- عداد الميزانية يقيس UTF-8 bytes للرسالة المرمّزة، وليس heap memory في JavaScript.
- لم تُثبت بعد نقاط الحد الدقيقة عند 2 MiB، ولا اختبار ضغط عدة مشاهدين مع اختلاف توقيت الإرسال، ولا send failure/close أثناء drain وتنظيف كل حالة.
- لا يثبت هذا الاختبار packet loss أو reconnect أو ICE/TURN أو سلامة الشبكة الخارجية.

## المرحلة التالية

Phase 93: اختبارات دقيقة للحد (أقل من 2 MiB، يساويه تماماً، ويتجاوزه بأول بايت)، استقلال ميزانية كل مشاهد تحت ضغط متعدد المشاهدين، واختبارات فشل الإرسال والإغلاق/الإلغاء والتنظيف. لن تتغير قواعد المبارزة أو ترتيب رسائل OCGCore لتلبية الاختبارات.

**الحالة:** Phase 92 موثقة واجتازت CI؛ المشروع ككل غير مكتمل، وفرع التدقيق لم يُدمج في `main`.

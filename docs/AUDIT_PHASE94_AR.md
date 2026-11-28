# Phase 94 — استقلال مشاهدَي catch-up متزامنين

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الاختبار النهائي:** `3d5ab77d9b1fc92a0a213ad948f4d226f2725ddc`  
**CI:** [Run #690 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46087596998)

## الهدف

التحقق من أن عدة مشاهدين في حالة catch-up في الوقت نفسه يملكون طوابير ومحاسبة مستقلة، وأن تجاوز حد أحدهم لا يسقط مشاهدًا آخر أو يخلط ترتيب قراراته.

## السيناريو

1. يبدأ `slow-viewer` طلب المشاهدة، ويتوقف إرسال setup الخاص به عند transport gate.
2. يضيف المضيف 1,500 قرار إلى backlog ذلك المشاهد.
3. يبدأ `healthy-viewer` طلب المشاهدة أيضاً، ويتوقف setup الخاص به عند gate مستقل.
4. يضيف المضيف القرارات ذات seq من 1500 إلى 2000. بذلك يصل backlog المشاهد الأول إلى 2,001 رسالة فيتجاوز حد 2,000، بينما يملك المشاهد الثاني 501 رسالة فقط.
5. يتحقق الاختبار من أن رفض `sync-overflow` موجّه إلى `slow-viewer` فقط، وأن عدد المشاهدين الباقين يساوي واحداً.
6. بعد تحرير بوابتي setup، يثبت الاختبار أن المشاهد الأول لا يتلقى أي قرار catch-up، وأن المشاهد الثاني يستقبل بالضبط التسلسل 1500..2000 دون فقد أو إعادة ترتيب.

## النتائج

- الطابور الأول تجاوز الحد وتم رفض المشاهد المرتبط به فقط.
- الطابور الثاني بقي مستقلاً؛ استلم 501 قراراً بالترتيب الصحيح.
- رفض المشاهد الأول لم يغير عضوية المشاهد الثاني أو محتوى طابوره.
- أضيف تسجيل per-peer لتسلسل القرارات ولأهداف رسائل الرفض، بدلاً من الاعتماد على العدّ الإجمالي وحده.

## التحقق

نجح [GitHub Actions CI #690](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46087596998) بالكامل على commit الاختبار النهائي. شمل Unit، self-check، OCGCore/duel integration، seeded OCGCore prompt/response fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top وcard-image loader regressions، manifest، OCGCore message/prompt matrix وartifact upload.

## حدود الإثبات

- الاختبار يستدعي `WatchHost` الفعلي، لكنه يستخدم typed in-memory transport harness؛ لا يمثل شبكة WebRTC أو Trystero حقيقية.
- لا يثبت packet loss أو reconnect أو ICE/TURN أو سلوك relay خارجي.
- يثبت استقلال طوابير التطبيق في هذا السيناريو ذي المشاهدين، وليس سقف ذاكرة JS heap أو الحد الإجمالي لكل المضيف.
- لا يثبت صحة جميع البطاقات أو القواعد أو جاهزية الإنتاج.

## التالي

Phase 95: اختبار استقرار جلسة النقل عند الانقطاع/العودة، التأخير، التكرار، الفقد، gaps، والإلغاء أثناء catch-up. يجب ألا نسمّي محاكاة التطبيق اختباراً لشبكة حقيقية؛ إثبات WebRTC/Trystero/ICE/TURN يبقى مرحلة منفصلة ومقيدة ببيئة اختبار مصرح بها.

**الحالة:** Phase 94 مكتملة ضمن نطاقها واجتازت CI #690. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

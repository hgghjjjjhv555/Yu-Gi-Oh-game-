# Phase 85 — ترتيب قرارات المشاهد والتعامل مع التكرار (2026-11-28)

## التغيير والاختبار
أضيف اختبار تكامل مستقل في `tests/integration/multiplayer.test.ts` بعنوان:
`spectator replay orders out-of-order packets, ignores exact duplicates and rejects conflicting duplicates`.

يتحقق الاختبار من:
1. وصول القرار ذي sequence=1 قبل sequence=0، ثم إعادة تشغيلهما بالترتيب 0 ثم 1.
2. تجاهل نسخة مطابقة مكررة من القرار نفسه دون زيادة عدد القرارات المنتظرة.
3. رفض قرار مختلف المحتوى يحمل sequence سبق قبوله، مع فشل مغلق برسالة تعارض القرارات.

لم تتغير قواعد اللعبة أو صيغة قرار OCGCore، ولم تحذف اختبارات أو تخفف assertions.

## إثبات CI
- [CI #659](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46070677373) اكتمل بنجاح على commit `35f095a65f52b735b385e8a2b055b3f2aff03a43`.
- جميع الخطوات نجحت: Node 24، تثبيت الاعتماديات المقفلة، إعداد OCGCore المثبت، unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top، Phaser card-image loader، coverage manifest، OCGCore message/prompt matrix وartifact upload.

## ما لا يثبته الاختبار
- يثبت التعامل مع الترتيب المختلف والتكرار والتعارض في طبقة SpectatorNetwork، ولا يثبت packet loss أو reconnect أو استعادة اتصال منقطع.
- وصول قرار لاحق مع غياب قرار سابق يترك replay منتظراً للـsequence الناقص؛ لا يوجد في هذا الاختبار إثبات timeout/gap recovery على مستوى SpectatorNetwork.
- حد 10,000 حزمة حد عددي، ورسالة النقل الواردة محدودة بـ32 KiB؛ هذا لا يثبت ميزانية ذاكرة إجمالية بالبايت، لأن كلفة الكائنات وخرائط JS والنسخ قد تتجاوز حجم النقل.
- مضيف المشاهدة يجزئ سجل القرارات حسب حجم UTF-8، ويضع حداً لطابور live أثناء catch-up قدره 2,000 رسالة. لا يثبت ذلك وحده سلوك كل ظروف الشبكة الفعلية.

## الخطوة التالية
اختبار أن exchange ينتظر sequence المفقود دون تخطيه، ثم يواصل replay فور وصوله؛ وتحديد ما إذا كان غياب sequence يحتاج timeout/fail-closed في سياق transport الحالي. بعد ذلك تدقيق ميزانية الذاكرة الفعلية أو وضع حد بايتات محافظ إذا كان ذلك قابلاً للتنفيذ دون تغيير البروتوكول بلا داعٍ.

## الحواجز
PR #2 ما زال Draft/Open/Not merged. لا تغيير في main ولا نشر Production ولا تعديل لخدمات خارجية.

# تقرير تدقيق المرحلة 77 — Dark Hole وPointEvent عبر OCGCore الحقيقي

**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit المثبت:** [88e18c52d6d220859ca5b64c6de5a7ffb4b77512](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/commit/88e18c52d6d220859ca5b64c6de5a7ffb4b77512)  
**CI:** [#618 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46045457435)  
**وقت اكتمال CI:** 2026-11-27، نحو 17:58 UTC  
**Artifact:** [card-coverage-manifest — 15221359982](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46045457435/artifacts/15221359982)

## 1. الهدف والنطاق

التحقق من أن تدمير Dark Hole الأصلي لستة وحوش يمر عبر حدث Core الحقيقي `EVENT_TO_GRAVE`، وأن OCGCore يجمع تأثيرات Sangan وWitch الإلزامية وPeten الاختيارية عبر كلا المتحكمين في PointEvent/SEGOC، مع إثبات ترتيب المطالبات والروابط والحل وآثار البطاقات.

هذا اختبار Runtime لحالة محددة، وليس إثباتاً لكل بطاقات `EVENT_TO_GRAVE` أو كل حالات SEGOC.

## 2. مصدر الحقيقة

- بيانات CDB وسكربتات Lua من Bundle المثبت لـProject Ignis OCGCore.
- passcodes المثبتة:
  - Dark Hole: `53129443`
  - Sangan: `26202165`
  - Witch of the Black Forest: `78010363`
  - Peten the Dark Clown: `52624755`
  - Mystic Tomato: `83011277`
- الاختبار يتحقق من وجود صفوف CDB والسكربتات الأصلية، ومن أن أسماء البطاقات في runtime catalog تُحل إلى passcodes ذاتها.
- Dark Hole الأصلي ينفذ `Duel.Destroy(sg,REASON_EFFECT)`. Sangan وWitch يملكان Trigger إلزامياً أصلياً على `EVENT_TO_GRAVE` عند الانتقال من الحقل. Peten يملك Trigger اختيارياً أصلياً وتكلفة `Cost.SelfBanish`.

## 3. اختبار Runtime

الاختبار: `Dark Hole queues original EVENT_TO_GRAVE triggers through PointEvent across both controllers`  
الموقع: `tests/integration/ocgcore-runtime-gaps.test.ts`

السيناريو يضع Dark Hole في يد اللاعب 0، وSangan وWitch وPeten على حقل كل لاعب، مع نسخ Peten وMystic Tomato في كلا الـDeckين. يستخدم الاختبار OCGCore WASM الحقيقي وبيانات Bundle المثبتة، لا Mock/Stub للمحرك.

التحققات الرئيسية:

1. تفعيل Dark Hole الأصلي مرة واحدة عبر `SELECT_IDLECMD`.
2. انتقال الوحوش الستة من MZONE إلى Graveyard قبل أول Prompt لاختيار محفز PointEvent.
3. كل مجموعة إلزامية تعرض Sangan وWitch الأصليين للاعب صاحب التأثير؛ يختار الاختبار Sangan أولاً.
4. المجموعة الاختيارية تعرض Peten الأصلي؛ وتُمرر نوافذ الاختيار الاختيارية الفارغة دون اعتبارها Trigger.
5. ترتيب مجموعات الاختيار:
   - اللاعب 0: Mandatory
   - اللاعب 1: Mandatory
   - اللاعب 0: Optional
   - اللاعب 1: Optional
6. تسلسل الروابط: Dark Hole أولاً، ثم Sangan/Witch لكل لاعب، ثم Peten لكل لاعب.
7. تسلسل `CHAINING` و`CHAINED` و`CHAIN_SOLVING` و`CHAIN_SOLVED` وأعداد الروابط موثقة باختبارات صريحة.
8. استدعاء نسختي Peten من الـDeck، دفع تكلفة النفي للأصلين، وبحث Sangan/Witch عن Mystic Tomato لكل لاعب.
9. لا RETRY أو ردود مرفوضة، والوصول إلى `CHAIN_END`.

## 4. نتيجة CI #618

- OCGCore Integration: **121/121**، فشل 0، تخطي 0.
- اختبار Dark Hole أعلاه ناجح في **63.4 ms** تقريباً.
- Unit: **863/863**.
- Self-check: 60 مبارزة؛ P0 فاز 34 وP1 فاز 26، دون تعادل.
- Fuzz: 100/100 مبارزة مكتملة؛ 70,486 Prompt و70,486 Response؛ unanswered=0 وrejected=0.
- 70,586 field/chain snapshot checks.
- 6,991 Core chain links مقابل 6,991 projected active chain links؛ 35 اختلافاً في raw history counts، لكن chain snapshot mismatches=0.
- UID MOVE identity checks: 7,111؛ mismatch=0.
- Projected card checks: 2,856,506؛ field-state mismatches=0.
- CPU benchmark: 100/100 مكتملة؛ 50 أزواج مقارنة؛ 0 draws و0 rejected responses. هذه بيانات تشغيل Benchmark وليست حكماً نهائياً على جودة AI.
- Production Build: ناجح.
- Browser: P1-02c Deck-top regression نجح في Chromium.
- Message Matrix: 94 نوع رسالة، منها 17 تتطلب مراجعة handler.
- Artifact رُفع بنجاح: 855,188 bytes، SHA256:
  `8c574686c434201bb35a59be2b3335d9b8f0038d43e121486b0de598a8c119a1`.

## 5. حدود الإثبات

- الاختبار يغطي مجموعة بطاقات وسيناريو PointEvent محدداً؛ لا يغطي كل تأثيرات التدمير أو كل تداخلات SEGOC.
- 9 جلسات chain في Fuzz انتهت بعد WIN النهائي دون CHAIN_END؛ لا تصنف تلقائياً كخلل، ويجب تفسيرها في سياق terminal output.
- نجاح CI لا يثبت الشبكات الخارجية أو OAuth أو TURN أو Cloudflare Production.
- Browser Deck-top E2E لا يختبر تحميل صور بطاقات حقيقية من proxy؛ بيانات الإسقاط في هذا الاختبار ليست trace حيّاً لكل رسالة Core.

## 6. القرار

**المرحلة 77: دليل Runtime ناجح ومحدد النطاق.** لا تعديل لقواعد اللعبة أو ترتيب رسائل OCGCore مطلوب لهذا الاختبار. تبقى المراجعة الأوسع لرسائل Core والبطاقات الأخرى عملاً منفصلاً.

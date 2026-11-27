# Phase 86 — انتظار sequence المفقود واستئناف إعادة التشغيل (2026-11-28)

## الهدف
إثبات أن SpectatorNetwork لا يتجاوز قراراً مفقوداً عندما يصل قرار لاحق أولاً، وأنه يستأنف replay بالترتيب بعد وصول الفجوة.

## الاختبار
أضيف الاختبار التالي في `tests/integration/multiplayer.test.ts`:

`spectator waits for a missing sequence and resumes without skipping the gap`

يتحقق الاختبار من:
1. بدء `exchange(prompt)` مع توقع sequence=0.
2. وصول sequence=1 أولاً وتخزينه مؤقتاً؛ backlog يضم الفجوة والقرار اللاحق.
3. وصول sequence=0 لاحقاً وحل exchange المنتظر دون تخطي.
4. استهلاك sequence=1 في exchange التالي، ثم وصول backlog إلى صفر.

الاختبار يتحقق من ترتيب الاستهلاك، ولا يغيّر صيغة الحزمة أو قواعد المبارزة أو ترتيب أحداث OCGCore.

## إثبات CI
- [CI #661](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46071226262) نجح بالكامل على commit `970c25ee71e82e0dbba6f5caa383f653c8c23b0e`.
- اكتملت بنجاح خطوات Node 24، تثبيت الاعتماديات المقفلة، إعداد OCGCore المثبت، Unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top، Phaser card-image loader، manifest، message/prompt matrix وartifact upload.

## حدود الإثبات
- يثبت الاختبار وصول الحزمة الناقصة بعد الحزمة اللاحقة واستئناف الترتيب داخل SpectatorNetwork.
- لا يثبت فقد الحزمة نهائياً، أو timeout، أو reconnect، أو استعادة جلسة عبر انقطاع النقل.
- لا يثبت أن البروتوكول يملك ميزانية ذاكرة إجمالية بالبايت. حدود 10,000 packet و32 KiB للرسالة الواردة و2,000 live catch-up message حدود مستقلة وليست سقف ذاكرة واحداً.
- لا نضيف timeout أو إسقاط sequence قبل مراجعة خصائص النقل الفعلي وسياسة المنتج؛ التسرع قد يحوّل التأخير المشروع إلى رفض خاطئ أو تخطٍ غير آمن.

## الحكم والخطوة التالية
Phase 86 ناجحة ضمن نطاقها. المسار الحالي صحيح: نثبت الترتيب والتكرار والتعارض والفجوة باختبارات مستقلة قبل إدخال سياسة تعافٍ جديدة. المرحلة التالية هي مراجعة transport الفعلي (WebRTC DataChannel ومسارات relay) وسلوك reconnect الموجود في الكود، ثم قياس/تحديد حد ذاكرة بالبايت واختبارات ضغط؛ لا تغيير بروتوكولي قبل إثبات الحاجة.

## الحواجز
PR #2 يبقى Draft/Open/Not merged. لا تغيير في `main`، ولا نشر Production، ولا تعديل لخدمات خارجية أو قواعد اللعبة أو OCGCore الرسمي أو Lua/بيانات البطاقات.

# Phase 91 — عزل المشاهد البطيء عن المشاهد السليم

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**كود المرحلة:** `cafcfd673e1c60510004ab8a77de397e7b5eea9b`  
**CI:** [#673 — نجاح كامل](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46080198854)

## الهدف

التحقق من أن تجاوز مشاهد واحد ميزانية live catch-up لا يوقف بث المضيف إلى المشاهدين الذين أنهوا المزامنة بالفعل.

## التغيير والاختبار

أضيف اختبار تكامل بعنوان:

`watch-host isolates a slow spectator overflow from an already synchronized spectator`

ينشئ الاختبار مشاهدين بحالتين مختلفتين: مشاهداً ما زال يستقبل snapshot/catch-up، وآخر أنهى المزامنة. ثم يمرر تدفق قرارات كافياً لتجاوز حد backlog البالغ 2 MiB للمشاهد البطيء، ويتحقق من رفض ذلك المشاهد وحده، مع استمرار المشاهد السليم في استلام القرارات الحية كلها (800 قرار في السيناريو).

استُخدم typed harness لاختبار سلوك WatchHost، دون إضافة `any` أو إسكات TypeScript.

## التحقق

اجتاز CI #673 جميع الخطوات:
- Node.js 24 وإعداد الاعتماديات المقفلة.
- تحضير بيانات Project Ignis OCGCore المثبتة.
- Unit tests وProject self-check.
- OCGCore وduel integration tests.
- Seeded OCGCore prompt/response fuzz.
- CPU benchmark.
- Production build.
- اختبارات Chromium لـ Phaser Deck-top وتحميل صور البطاقات.
- Card/script/image/Arabic coverage manifest.
- OCGCore message/prompt matrix ورفع artifact.

## ما أثبتته المرحلة

- تجاوز حد backlog لمشاهد جارٍ catch-up يعزل ذلك المشاهد.
- لا يؤدي هذا الرفض إلى إسقاط المشاهد الذي أنهى المزامنة.
- بث القرارات الحية إلى المشاهد السليم يستمر في السيناريو المختبر.
- لا يتغير محرك المبارزة أو ترتيب رسائل OCGCore أو قواعد Yu-Gi-Oh!.

## حدود الإثبات

- الاختبار يثبت منطق العزل داخل WatchHost باستخدام transport harness، وليس شبكة WebRTC/Trystero فعلية.
- لا يثبت packet loss أو reconnect أو ICE/TURN أو قياس JavaScript heap.
- ميزانية 2 MiB هي UTF-8 serialized bytes لكل مشاهد أثناء catch-up، وليست سقفاً إجمالياً لذاكرة المضيف.
- لا يثبت جميع أنماط التزامن أو أقصى عدد مشاهدين تحت حمل شبكي حقيقي.

## التالي

Phase 92: تدقيق محاسبة `backlogBytes` عند سحب الدفعات وإرسالها وعند فشل/إلغاء catch-up، مع اختبارات حدود الميزانية exact-limit وlimit+1، والتأكد من عدم تسرب حالة مشاهد بعد خروجه. بعد ذلك اختبار الضغط متعدد المشاهدين ثم تقييم النقل الحقيقي.

**الحالة:** Phase 91 موثقة وCI #673 ناجح. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

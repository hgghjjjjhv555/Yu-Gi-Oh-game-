# Phase 97 — مباراة OCGCore WASM حقيقية عبر PrivateRoom / Lockstep / WebRTC

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود:** `fe14625b59f60853f60b674be6a7cdae526664a6`  
**CI:** [Run #712 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46116752687)

## الهدف

الانتقال من اختبار رسائل Lockstep الاصطناعية إلى مباراة فعلية: محرك OCGCore WASM مستقل في كل متصفح، مع بيانات البطاقات والـLua الفعلية، متصلان من خلال PrivateRoom وLockstep وTrystero/WebRTC، ثم مقارنة ما طبّقه الطرفان.

## التنفيذ

- أضيف fixture متصفح مستقل `tests/browser/private-room-peer.html` لعميلَي PrivateRoom حقيقيين.
- أضيف إلى `scripts/test-worker-relay.mjs` تشغيل مباراة OCGCore بعد hello وready/start/ack، مع تحميل runtime عبر `loadRuntime()`؛ أي WASM الفعلي و`duel.json.gz` المثبت في المشروع، وليس mock أو stub.
- لكل متصفح OcgDuel وOCGCore instance منفصلان. يتبادل الطرفان قرارات OCGCore الفعلية عبر `Lockstep.exchange` ثم قناة Trystero/WebRTC.
- يستخدم الاختبار سياسة اختيار آلية محددة فقط لتشغيل المباراة بلا إدخال بشري؛ ولا يختبر جودة CPU أو قرارات استراتيجية.
- يحتفظ كل طرف برؤية يده فقط؛ تُقارن الحالة العامة حسب هوية اللاعب، ويُفحص صراحةً بقاء يد الخصم مخفية.

## النتائج المقاسة من CI #712

<badge color="success">اجتازت جميع البوابات</badge>

| القياس | نتيجة التشغيل |
|---|---:|
| أدوار المباراة | 85 |
| حزم قرارات Lockstep المطابقة | 563 من 563 |
| أحداث العرض المسجلة | 1,029 من 1,029 |
| أحداث WIN النهائية | حدث واحد متطابق لدى الطرفين |
| الفائز كما رآه الطرفان | Local Guest |
| LP لكل لاعب عند النهاية | 8,000 |
| عدد البطاقات في يد كل لاعب | 6 |
| وحوش كل لاعب على الحقل | 5 |
| مطابقة المقبرة والحقول والمبعدين وحجم Deck | متطابقة حسب هوية اللاعب |

تحقّق الاختبار من تطابق كل حزمة قرار مرتبة، بما فيها sequence وprompt fingerprint وresponse، ومن تطابق ترتيب أحداث العرض، ونتيجة WIN والفائز. كما تحقّق من تطابق LP وDeck count وhand count والوحوش وSpell/Trap zones والمقبرة والمبعدين بين العرضين العامين للطرفين.

## الخصوصية وقطع الاتصال

- الطرفان احتفظا ببطاقات يدهما مرئية محلياً فقط.
- ظلّت يد الخصم مخفية في كل متصفح؛ ولم تُستخدم هوية البطاقات المخفية في مقارنة الحالة العامة. تتم مقارنة عدد البطاقات بدلاً من كشف محتواها.
- بعد انتهاء المباراة، أُسقط نقل الضيف دون إرسال application-level leave؛ اكتشف المضيف مغادرة peer، وأبلغ النهاية مرة واحدة برسالة disconnect وfail-closed.
- نجحت handshakes والقرارات دون application errors أو page errors.

## CI

[GitHub Actions #712](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46116752687) نجح بالكامل، ويشمل:
- Unit tests وproject self-check.
- OCGCore/duel integration وseeded prompt/response fuzz.
- CPU benchmark وproduction build.
- Phaser Deck-top وcard-image browser regressions.
- Worker/workerd + Durable Object + NIP-01/WebSocket.
- Trystero/WebRTC + PrivateRoom/Lockstep + مبارزة OCGCore WASM كاملة.
- Card/script/image/Arabic manifest وOCGCore message/prompt matrix ورفع artifacts.

## تصحيح اختبار المقارنة

CI #710 كشف افتراضاً غير صحيح في الاختبار الأول: لا يجوز مقارنة أسماء بطاقات يد الخصم المخفية مع أسماء اليد المرئية لدى مالكها، لأن الإسقاط يخفيها عمداً. لم يكن ذلك اختلافاً في حالة OCGCore. عُدّل الاختبار ليقارن hand count والحالة العامة فقط، ويتحقق مستقلاً من أن كل طرف يرى يده ويخفي يد خصمه. اجتاز الإصلاح CI #712 بالكامل دون تغيير قواعد اللعبة أو إسقاط اختبارات.

## حدود الإثبات

- يعمل الاختبار على Chromium وWorker/workerd وDurable Object محليين، مع Trystero/WebRTC حقيقيين. signaling محصور في relay المحلي.
- `turnConfig: []`؛ لا STUN/TURN، ولا إثبات لاجتياز NAT أو شبكات عامة. نجاح الاتصال على runner واحد لا يثبت جودة الاتصال بين شبكات المستخدمين.
- لا يثبت Cloudflare Preview/Production أو public relays أو production Durable Objects أو Discord OAuth أو D1 الإنتاج.
- لا يختبر reconnect إلى نفس جلسة المبارزة؛ سياسة الانقطاع الحالية fail-closed وتطلب إنشاء/الانضمام إلى غرفة جديدة.
- القرارات آلية ومحددة لاختبار تطابق المحرك والنقل؛ لا تثبت قوة الذكاء الاصطناعي أو صحة كل تفاعلات القواعد والبطاقات.
- المقارنة تغطي أحداث الإسقاط التي سجلها الاختبار والحالة العامة المحددة أعلاه؛ ليست formal proof لكل بايت داخلي في WASM أو لكل حالة مخفية.

## التالي — Phase 98

تدقيق سياسة ICE/TURN الفعلية في `turnServers.ts` وتهيئة Trystero، والتحقق من ترتيب خوادم ICE وصحة fallback والتعامل مع TURN غير المتاح، ثم بناء اختبارات محلية قابلة للتكرار. لا تُستخدم بيانات اعتماد TURN حقيقية أو خدمات عامة أو Cloudflare Production دون صلاحية منفصلة.

**الحالة:** Phase 97 مكتملة ضمن نطاق مباراة OCGCore WASM حقيقية بين نظيرين محليين، واجتازت CI #712. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

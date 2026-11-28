# Phase 96 — تكامل محلي حقيقي لـWorker Relay وTrystero وPrivateRoom/Lockstep عبر WebRTC

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود النهائي:** `22c4b5aa69ce0de075d39133c455db2bf69209d6`  
**CI:** [Run #704 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46091167788)

## البيئة المعزولة

- أضيف `wrangler.relay-test.jsonc` لتشغيل `worker/index.js` محلياً عبر Wrangler/workerd.
- يحتوي فقط على Durable Object محلي `GameRelay` وrate-limit محلي وsecret اختباري محلي.
- لا يتضمن D1 إنتاج أو namespace Durable Object إنتاج أو credentials TURN أو relay عام.
- أضيف `scripts/test-worker-relay.mjs` وأمر `npm run test:worker-relay`.
- CI يثبت Wrangler `4.169.0` وPlaywright `1.65.1` دون تغيير package-lock.

## نتائج Worker Relay عبر WebSocket حقيقي

1. اتصل ثلاثة Node WebSocket clients بمسار Worker المحلي `http://127.0.0.1:8788/relay`.
2. أنشأ مشتركان NIP-01 filters مستقلة وتلقيا EOSE.
3. أنشأ الناشر حدث Nostr ephemeral موقّعاً، والتحقق المحلي من توقيعه نجح.
4. قبل Worker الحدث وأرسل OK، ووصل الحدث إلى الاشتراك المطابق فقط.
5. لم يصل الحدث إلى الاشتراك غير المطابق.
6. رفض Worker حدثاً من kind غير ephemeral.

## نتائج Trystero/WebRTC عبر Chromium

- شغّل الاختبار عميلَي Trystero حقيقيين في browser contexts منفصلين.
- اكتشف كل عميل peer الآخر عبر Worker relay المحلي.
- نجح إرسال payload من A إلى B عبر WebRTC data channel.
- نجح الإرسال العكسي من B إلى A.
- عند مغادرة B، رصد A حدث peerLeave.
- لا توجد أخطاء داخل Trystero أو page errors.
- تم التحقق أن signaling sockets الخاصة بـTrystero تشير فقط إلى `ws://127.0.0.1:8788/relay`. اتصالات Vite HMR المحلية مستثناة صراحةً.

## نتائج PrivateRoom/Lockstep الفعليين فوق Trystero

- شُغّل عميلان حقيقيان من `PrivateRoom` في Chromium مع room factory يستخدم Trystero الحقيقي وWorker relay المحلي.
- اكتمل hello handshake، ثم ready/start/ack handshake للطرفين.
- اكتمل تبادل قرار Lockstep في الاتجاه الأول: قرار host-local بقيمة yes=true وصل إلى guest remote بالقيمة نفسها.
- اكتمل التبادل العكسي: guest-local yes=false وصل إلى host remote دون تغيير.
- عند إسقاط نقل guest مباشرةً دون إرسال application-level leave، اكتشف المضيف مغادرة peer، وأنهى الجلسة مرة واحدة، وفشل مغلقاً برسالة تطلب العودة إلى الردهة وإنشاء/الانضمام إلى غرفة جديدة.
- signaling الخاص بـTrystero وPrivateRoom بقي محصوراً في relay المحلي، ولم تظهر page errors أو أخطاء تطبيق أثناء handshakes والتبادلات.

## التحقق الكامل

نجح [GitHub Actions CI #704](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46091167788) بالكامل. شمل Unit، self-check، OCGCore/duel integration، seeded fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top وcard-image regressions، Worker Durable Object/WebSocket، Trystero/WebRTC، PrivateRoom/Lockstep، manifests، OCGCore message/prompt matrix وartifact upload.

تقرير التشغيل الآلي `reports/worker-relay-integration.json` يرفع ضمن artifact `card-coverage-manifest`.

## حدود الإثبات

- `turnConfig: []`؛ لم يستخدم الاختبار STUN أو TURN. نجح اتصال WebRTC محلياً عبر host candidates على نفس runner، ولا يثبت NAT traversal عبر الإنترنت.
- لا يثبت Cloudflare Preview/Production أو public relays أو production Durable Objects أو TURN credentials.
- قرارات Lockstep في هذا الاختبار تستخدم رسائل `SELECT_YESNO` اصطناعية صحيحة الشكل لاختبار النقل والبروتوكول؛ لم يُشغّل OCGCore WASM duel داخل جلسة WebRTC هذه. اختبارات OCGCore/WASM الحقيقية تبقى منفصلة في بوابة التكامل الحالية.
- لا يثبت مصادقة المستخدم أو توقيع/تشفير رسائل التطبيق end-to-end.
- حدث Nostr في الاختبار تم توقيعه والتحقق منه في العميل قبل الإرسال؛ الاختبار لا يضيف ادعاءً بأن Worker Relay يتحقق تشفيرياً من التوقيع.

## التشغيل السابق والفشل المصحح

CI #699 كشف أن فحص websocket URLs احتسب Vite HMR websocket المحلي كأنه signaling خارجي. تم تصحيح الفحص ليقبل فقط relay المحلي وVite HMR المحلي، مع اشتراط وجود اتصالات relay فعلية. لا يمثل ذلك خللاً في WebRTC أو Worker؛ CI #700 اجتاز الفحص المصحح، ثم وسّع CI #704 الاختبار ليشمل PrivateRoom/Lockstep.

## التالي

Phase 97: تشغيل OCGCore WASM الحقيقي داخل مباراة PrivateRoom عبر peer-to-peer، وإثبات تطابق الرسائل والقرارات والـLP/WIN عبر الطرفين، ثم تدقيق TURN endpoint وICE policy. يبقى اختبار NAT/TURN الخارجي وCloudflare Preview/Production منفصلاً، ولا يتم استخدام credentials أو relays عامة أو إجراء نشر دون صلاحية صريحة.

**الحالة:** Phase 96 مكتملة ضمن نطاق تكامل محلي حقيقي واجتازت CI #704. لا يعني ذلك اكتمال تكامل الإنترنت أو الإنتاج أو المشروع ككل. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

# Phase 100 — قياس ICE الحقيقي وسلوك إغلاق اتصال WebRTC

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**الحالة:** تنفيذ الاختبار أُضيف؛ نتيجة CI والتحقق التنفيذي ما زالا معلقين.

## نقطة البداية: CI #726

- Commit: `c6396e2607c0b18277545d5bb4a6d05d9c7d81ec`
- Run: [CI #726](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46119514886)
- الوظيفة الوحيدة: `Node 24 · OCGCore · CPU · build · manifest` انتهت `failure`.
- أُعيد تشغيل الوظيفة عدة مرات، وفي كل مرة انتهت بالفشل.
- واجهة GitHub أعادت `404 BlobNotFound` عند طلب سجل الوظيفة، كما لم تعرض خطوات job أو artifact تشخيصياً.
- لذلك لا يوجد حالياً دليل كافٍ لتحديد سبب فشل #726، ولا يجوز وصفه بأنه فشل كود أو عطل بنية تحتية قبل الحصول على السجل. لم يُعلن إصلاح #726.

## ما أُضيف في Phase 100

في `scripts/test-worker-relay.mjs` أضيف instrumentation داخل Chromium قبل تحميل صفحات الاختبار:

- رصد انتقالات `RTCPeerConnection.iceConnectionState`.
- رصد انتقالات `RTCPeerConnection.connectionState`.
- رصد `iceGatheringState`.
- قراءة إحصاءات WebRTC وجمع selected/nominated candidate pairs وأنواع المرشحين المحلي والبعيد عند توافرها.
- التحقق من وصول طرفَي PrivateRoom إلى ICE `connected` أو `completed`.
- بعد مغادرة peer الحقيقي للغرفة، التحقق من أن RTCPeerConnection لدى الطرف المغادر يصل إلى `closed`.
- إرفاق القياسات بالتقرير `reports/worker-relay-integration.json` عند نجاح اختبار التكامل.

هذه الإضافات لا تعدل كود الإنتاج أو OCGCore أو قواعد المبارزة. وهي تقيس WebRTC الحقيقي داخل Chromium، لا محاكاة ICE.

## حدود الإثبات

- إعداد الاختبار يستخدم Worker relay محلياً وTrystero وChromium، مع قائمة ICE servers فارغة.
- لا يثبت الاتصال عبر NAT عام، ولا STUN/TURN أو اختيار relay candidate في الإنترنت.
- لا يثبت Cloudflare Production أو TURN provider.
- لا يثبت إعادة الاتصال داخل الجلسة نفسها؛ السلوك المعتمد يبقى fail-closed وإنشاء غرفة جديدة.
- لا يثبت انتهاء مهلة الاتصال ذات 30 ثانية أو مهلة handshake ذات 20 ثانية في هذا التغيير.
- لا يُقبل نجاح Phase 100 إلا بعد ظهور نتائج CI جديدة واجتياز الاختبارات، ومراجعة قياسات ICE الفعلية في artifact.

## المطلوب قبل الإغلاق

1. الحصول على سجل CI #726 أو إعادة تشغيله من واجهة GitHub Actions مع سجل قابل للقراءة وتحديد أول خطوة فاشلة.
2. تشغيل CI الكامل على HEAD الحالي، لا الاستدلال من #721 أو #726.
3. مراجعة artifact الخاص بـ`worker-relay-integration` والتأكد من وجود ICE state transitions على الطرفين وإغلاق الاتصال بعد المغادرة.
4. إذا فشل القياس بسبب اختلاف سلوك Chromium/Trystero، إصلاح fixture أو الاختبار وفق السلوك الموثق، دون تخفيف assertion أو تحويل الاختبار إلى mock.
5. تنفيذ اختبارات timeout وfresh-room recreation قبل اعتبار Phase 100 مكتملة.

**الحالة النهائية:** Phase 100 غير مكتملة بعد. لا دمج إلى `main`، ولا نشر أو تعديل Production.

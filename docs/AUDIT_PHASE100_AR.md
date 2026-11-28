# Phase 100 — قياس ICE الحقيقي وسلوك إغلاق اتصال WebRTC

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**الحالة:** CI #726 شُخّص كفشل تخصيص Runner قبل بدء أي خطوة؛ Phase 100 أضيفت لها قياسات ICE في اختبار Chromium، لكن تشغيلها على Runner ما زال معلقاً.

## نقطة البداية: CI #726

- Commit: `c6396e2607c0b18277545d5bb4a6d05d9c7d81ec`
- Run: [CI #726](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46119514886)
- الوظيفة الوحيدة: `Node 24 · OCGCore · CPU · build · manifest` انتهت `failure`.
- أُعيد تشغيل الوظيفة أربع محاولات إجمالاً. بيانات كل محاولة من endpoint الوظائف تُظهر أن `runner_id=0` و`runner_name` فارغ و`steps=[]`.
- انتهت المحاولات خلال 1–2 ثانية من بدء الوظيفة، قبل تنفيذ Checkout أو Setup Node أو أي خطوة من YAML.
- واجهة تنزيل السجلات أعادت `404 BlobNotFound` لأن job لم ينتج سجل خطوات.
- **الاستنتاج المدعوم:** #726 لم يصل إلى Runner أصلاً؛ هذا فشل تخصيص/تشغيل Runner في GitHub Actions، وليس فشل اختبار أو TypeScript أو OCGCore. لا يوجد تعديل كود يمكن أن يصلح هذا السبب.
- لا تزال بوابة CI مطلوبة على HEAD الجديد؛ إعادة تشغيل #726 تختبر commit القديم `c6396e2` ولا تختبر Phase 100.

## ما أُضيف في Phase 100

في `scripts/test-worker-relay.mjs` أضيف instrumentation داخل Chromium قبل تحميل صفحات الاختبار:

- رصد انتقالات `RTCPeerConnection.iceConnectionState`.
- رصد انتقالات `RTCPeerConnection.connectionState`.
- رصد `iceGatheringState`.
- قراءة إحصاءات WebRTC وجمع selected/nominated candidate pairs وأنواع المرشحين المحلي والبعيد عند توافرها.
- التحقق من وصول طرفَي PrivateRoom إلى ICE `connected` أو `completed`.
- بعد مغادرة peer الحقيقي للغرفة، التحقق من أن RTCPeerConnection لدى الطرف المغادر يصل إلى `closed`.
- إرفاق القياسات بالتقرير `reports/worker-relay-integration.json` عند نجاح اختبار التكامل.
- التعديل اختبار/fixture فقط في commit `924ea9bd614fab387deeba51c4b651bc86c31d8f`، ثم إصلاح ربط القياس بكل Chromium context في commit `5561094eea73c3eefba4cecbc5b9c3e30aca99fb`.
- أضيف هذا التقرير في commit `5ecc8943eacfd5d0ee00cf273838a941a47f7b2d`.

هذه الإضافات لا تعدل كود الإنتاج أو OCGCore أو قواعد المبارزة. وهي تقيس WebRTC الحقيقي داخل Chromium، لا محاكاة ICE.

## حدود الإثبات

- إعداد الاختبار يستخدم Worker relay محلياً وTrystero وChromium، مع قائمة ICE servers فارغة.
- لا يثبت الاتصال عبر NAT عام، ولا STUN/TURN أو اختيار relay candidate في الإنترنت.
- لا يثبت Cloudflare Production أو TURN provider.
- لا يثبت إعادة الاتصال داخل الجلسة نفسها؛ السلوك المعتمد يبقى fail-closed وإنشاء غرفة جديدة.
- لا يثبت انتهاء مهلة الاتصال ذات 30 ثانية أو مهلة handshake ذات 20 ثانية في هذا التغيير.
- لا يُقبل نجاح Phase 100 إلا بعد ظهور نتائج CI جديدة واجتياز الاختبارات، ومراجعة قياسات ICE الفعلية في artifact.

## حالة HEAD وتشغيل CI

- HEAD الحالي على فرع التدقيق: `5ecc8943eacfd5d0ee00cf273838a941a47f7b2d`.
- PR #2 ما زال Draft/Open/Not merged؛ `main` لم يتغير.
- استعلام GitHub Actions عن `head_sha=5ecc8943eacfd5d0ee00cf273838a941a47f7b2d` أعاد `total_count=0`؛ لم يبدأ CI على HEAD الجديد.
- واجهة الأدوات المتاحة في هذه الجلسة تسمح بقراءة التشغيلات وإعادة تشغيل وظيفة قائمة، لكنها لا توفر إجراء `workflow_dispatch` لإنشاء تشغيل جديد على HEAD الحالي. لا أزعم أن CI الحالي اكتمل.

## المطلوب قبل الإغلاق

1. الحصول على سجل CI #726 أو إعادة تشغيله من واجهة GitHub Actions مع سجل قابل للقراءة وتحديد أول خطوة فاشلة.
2. تشغيل CI الكامل على HEAD الحالي، لا الاستدلال من #721 أو #726.
3. مراجعة artifact الخاص بـ`worker-relay-integration` والتأكد من وجود ICE state transitions على الطرفين وإغلاق الاتصال بعد المغادرة.
4. إذا فشل القياس بسبب اختلاف سلوك Chromium/Trystero، إصلاح fixture أو الاختبار وفق السلوك الموثق، دون تخفيف assertion أو تحويل الاختبار إلى mock.
5. تنفيذ اختبارات timeout وfresh-room recreation قبل اعتبار Phase 100 مكتملة.

**الحالة النهائية:** Phase 100 غير مكتملة بعد. لا دمج إلى `main`، ولا نشر أو تعديل Production.

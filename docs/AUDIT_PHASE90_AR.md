# Phase 90 — حدود بايتات سجل المشاهدة وطوابير catch-up (2026-11-28)

## الهدف

تحويل حدود المشاهدة من حدود عددية فقط إلى حدود تراكمية لحجم البيانات المتسلسلة، دون تغيير بروتوكول المبارزة أو قواعد Yu-Gi-Oh! أو ترتيب أحداث OCGCore.

## التغييرات

- أضيف `MAX_WATCH_HISTORY_BYTES = 4 MiB` لسجل قرارات المبارزة الذي يحتفظ به WatchHost، وكذلك حد البايتات المعلقة داخل SpectatorNetwork.
- أضيف `MAX_SYNC_BACKLOG_BYTES = 2 MiB` لطابور رسائل البث الحي لكل مشاهد أثناء إرسال snapshot/catch-up.
- تُحسب الأحجام باستخدام UTF-8 byte length للنص الناتج من `encode`، وليس عدد المحارف.
- عند تجاوز سجل المضيف الحد، يصبح السجل غير مكتمل ويُرفض catch-up الجديد fail-closed؛ المشاهدون الحاليون لا يُنهى duel لديهم بسبب نفاد سجل late-join.
- عند تجاوز طابور live backlog لمشاهد معين، يُزال ذلك المشاهد ويُرسل `sync-overflow`؛ لا يُفترض أن هذا يعيد الاتصال أو يستعيد جلسة مفقودة.
- يحسب SpectatorNetwork البايتات للقرارات المخزنة غير المستهلكة، ويخفض العداد عند استهلاك القرار، ويصفره عند abort.

## التحقق

- [CI #671](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46076261092) نجح بالكامل على commit `175e66f7709ca1d91b9117b7e0933666903f976c`.
- نجحت Unit tests وSelf-check وOCGCore/duel integration وseeded fuzz وCPU benchmark وproduction build واختبارات Chromium للـDeck-top والصور وcard/script/image/Arabic manifest وOCGCore message/prompt matrix ورفع artifact.
- أضيفت اختبارات لردود adapter ذات cardinality مرتفعة، وتجاوز queued decision bytes، وتجاوز retained history bytes، وتجاوز live catch-up backlog bytes.
- اختبارات قياس Phase 88/89 السابقة تظل أساساً استرشادياً: 100 seeded OCGCore WASM duels، 70,486 قراراً، 5,484,811 UTF-8 bytes، P99=112 B، max observed=113 B. هذه قياسات عينة وليست ضماناً لأقصى payload أو Heap.

## حدود الإثبات والمخاطر المتبقية

1. هذه ميزانيات **للبيانات المتسلسلة** وليست قياساً مباشراً لذاكرة JavaScript heap أو كلفة Map/object/string/signature.
2. حد 4 MiB لا يشمل كل كائنات accepted-signature map أو setup/chat أو transport internals. وحد 2 MiB مطبق لكل مشاهد في catch-up، لذلك لا يمثل سقفاً إجمالياً للمضيف؛ مع ثمانية مشاهدين يمكن أن تتجمع ميزانيات متعددة.
3. الحد المختار 4 MiB/2 MiB هو guardrail محافظ مبدئي مبني على القياسات المرصودة، وليس إثباتاً رياضياً لأقصى حجم صالح لكل duel أو لكل محرك/متصفح.
4. لم يثبت هذا CI فقد الحزم على شبكة حقيقية أو reconnect أو TURN/ICE أو استمرار جلسة المبارزة بعد انقطاع.
5. يجب أن تستمر مرحلة لاحقة باختبارات تعدد المشاهدين وعزل overflow، واستعادة ميزانية queued bytes بعد الاستهلاك، وقياس heap تقريبي/حد أعلى للرسائل الموقعة الفعلية، قبل وصف ذاكرة المشاهدة بأنها محدودة بالكامل.

## الحالة

- Phase 90: التغيير واجتياز CI الكامل مثبتان.
- PR #2 ما زال Draft/Open/Not merged؛ لا تغيير في `main` ولا نشر Production.
- لا تغيير لقواعد المبارزة أو OCGCore/WASM أو Lua/CDB الرسمية.

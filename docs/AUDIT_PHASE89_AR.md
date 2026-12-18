# Phase 89 — توزيع أحجام DecisionPacket عبر 100 مبارزة OCGCore Fuzz (2026-11-28)

## التغيير
أضيف قياس test-only داخل seeded OCGCore fuzz harness. لكل رد يتم احتساب حجم DecisionPacket بعد إنتاجه بنفس encode وfingerprint المستخدمين في بروتوكول Lockstep: {seq, prompt fingerprint, response}. تجمع النتائج إجمالياً وبحسب Prompt family ولكل مبارزة. لا يوجد تعديل Runtime.

## إعداد التشغيل
- 100 مبارزة OCGCore/WASM حقيقية؛ seed=20261123؛ جميع OPPONENTS دون opponent filter.
- مسار exchange داخل fuzz in-memory، وليس WebRTC أو Nostr أو relay حي.
- 100/100 مبارزة اكتملت، 70,486 prompt/response، 0 rejected response.

## القياسات الإجمالية

| المقياس | القيمة |
|---|---:|
| DecisionPacket | 70,486 |
| إجمالي UTF-8 bytes | 5,484,811 |
| متوسط الحزمة | 77.81 bytes |
| P95 | 111 bytes |
| P99 | 112 bytes |
| أكبر حزمة مرصودة | 113 bytes |
| أكبر مجموع في مبارزة واحدة | 116,521 bytes |
| أكبر عدد قرارات في مبارزة واحدة | 1,493 |

المبارزة الأعلى حجماً: Tyranno Hassleberry ضد Jaden Yuki، 59 دوراً، 1,493 قراراً، 116,521 bytes.

## توزيع Prompt families

| Prompt | العدد | أكبر Packet |
|---|---:|---:|
| SELECT_CHAIN | 48,930 | 75 B |
| SELECT_IDLECMD | 11,507 | 86 B |
| SELECT_BATTLECMD | 2,572 | 86 B |
| SELECT_PLACE | 3,709 | 113 B |
| SELECT_CARD | 2,095 | 84 B |
| SELECT_UNSELECT_CARD | 687 | 75 B |
| SELECT_POSITION | 269 | 76 B |
| SELECT_TRIBUTE | 243 | 81 B |
| SELECT_EFFECTYN | 256 | 74 B |
| SELECT_YESNO | 113 | 73 B |
| SELECT_OPTION | 67 | 72 B |
| SELECT_SUM | 3 | 86 B |
| SELECT_COUNTER | 14 | 87 B |
| SELECT_DISFIELD | 3 | 111 B |
| ANNOUNCE_NUMBER | 15 | 72 B |
| ANNOUNCE_RACE | 3 | 92 B |

## إثبات CI وArtifact
- [CI #668](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46074525039) نجح بالكامل على commit 7ea536729e62bcbe11fd3203cae5124ff2e9b4bb.
- Artifact ID 15234617532 باسم card-coverage-manifest؛ يحتوي ocgcore-fuzz.json المحدث.
- SHA-256 لملف ZIP: 06243b41e76fd8e30bed2acc4fc0d485a9e1e256c1f5617f897d58c2aeabd043.

## التفسير والحدود
- القياس يحسب serialized DecisionPacket payload بدقة باستخدام encoder وprompt fingerprint الإنتاجيين؛ لكنه لا يشمل توقيع Nostr أو outer watch envelope أو JS heap/object/Map overhead.
- الاختبار لا يقيس history array الفعلية، ولا catch-up live backlog أثناء تأخر الإرسال، ولا chat/setup/end messages، ولا شبكة خارجية.
- 113 bytes هو أكبر ما ظهر في هذه العينة (70,486 packet/16 Prompt families)، وليس برهاناً رياضياً على أقصى response قانوني. SELECT_SUM وSELECT_DISFIELD وANNOUNCE_RACE كانت نادرة في هذه العينة.
- لو تكرر الحد المرصود 113 bytes في 10,000 قرار، فالحجم التسلسلي التقريبي سيكون 1,130,000 bytes؛ هذا إسقاط حسابي للعينة وليس ضماناً ولا يشمل overhead.

## الحكم والخطوة التالية
البيانات أقوى بكثير من Phase 88: متوسط 77.81 B، P99=112 B، max=113 B عبر 100 مبارزة. لكنها لا تكفي وحدها لإغلاق ميزانية الذاكرة. المرحلة التالية تختبر worst-case legal response لكل Prompt عالي cardinality، ثم 10,000 packet history، ثم backlog catch-up مع delayed transport. بعد هذه القياسات يمكن اختيار byte budgets مبنية على الحدود الفعلية.

## الحواجز
تغيير test harness فقط؛ لا تعديل Runtime أو قواعد المبارزة أو OCGCore/WASM أو Lua/CDB. لا نشر أو تغيير main أو Production. PR #2 يبقى Draft/Open/Not merged.
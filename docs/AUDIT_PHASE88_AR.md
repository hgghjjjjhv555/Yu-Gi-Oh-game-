# Phase 88 — قياس حجم قرارات المشاهدة من OCGCore WASM الحقيقي (2026-11-28)

## التغيير
أضيف قياس test-only إلى اختبار التكامل القائم الذي يشغّل مبارزة OCGCore/WASM فعلية ويعيد تشغيلها عبر WatchHost/Spectator. النقل في هذا الاختبار in-memory harness؛ لا يدّعي أنه اختبار WebRTC أو شبكة عامة.

يجمع الاختبار عدد DecisionPacket، ومجموع UTF-8 bytes لتسلسل encode(packet)، وأكبر packet ومتوسط الحجم. يحفظ الناتج في reports/spectator-memory-measurement.json، وأضيف الملف إلى artifact CI.

## القياس المرصود

| المقياس | النتيجة |
|---|---:|
| عدد الأدوار | 85 |
| DecisionPacket | 518 |
| مجموع JSON UTF-8 bytes | 39,750 bytes |
| أكبر packet | 112 bytes |
| متوسط packet | 76.74 bytes |
| seed | 101 / 202 / 303 / 404 |

البيانات من artifact 15234810013 باسم card-coverage-manifest، المرفوع في CI #666.

## إثبات CI
- [CI #666](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46073308774) نجح بالكامل على commit 93bea90bd0caab16b4a8c6d061860869a135903a.
- نجحت Unit، Self-check، OCGCore/duel integration، seeded Fuzz، CPU benchmark، production build، Playwright/Chromium، Phaser Deck-top، card-image browser regression، manifest، message/prompt matrix وartifact upload.
- Artifact ID: 15234810013؛ SHA-256 لملف ZIP المستخرج: 9b9aad311e50edb80ea9877c22db549354343eadd3d8ece9617aee932de92cd3.

## التفسير والحدود
- هذه عينة واحدة حقيقية من OCGCore/WASM، طويلة نسبياً (85 دوراً)، وتقدم أول قياس منشور لحجم القرارات الفعلي.
- لا تمثل كل decks أو البطاقات أو prompt families أو seeds؛ ولا تثبت أعلى حجم ممكن.
- مجموع 39,750 bytes هو حجم JSON لقرارات هذا duel فقط، وليس JS heap usage؛ لا يشمل Map/Array/object overhead أو signatures أو النسخ المؤقتة أو setup/chat.
- لا يقيس backlog المتزامن أثناء catch-up، ولا packet loss/reconnect، ولا شبكة حقيقية.
- لا يجوز ضرب متوسط هذه العينة في 10,000 ثم اعتماد الناتج كسقف مضمون. القياس لا يكفي بعد لاختيار MAX_WATCH_HISTORY_BYTES أو سقف ذاكرة شامل.

## الحكم والخطوة التالية
القياس يؤكد أن حزم هذا السيناريو صغيرة جداً (max 112 bytes)، لكنه لا يغلق فجوة الذاكرة. الخطوة التالية توسيع القياس إلى 100 seeded OCGCore Fuzz duels عبر decks متعددة، وتجميع max/percentiles/aggregate bytes لكل duel، ثم قياس catch-up backlog. بعد ذلك تُصمم حدود bytes واختبارات الحدّ دون رفض legal packets.

## الحواجز
تغييرات Phase 88 test/workflow فقط؛ لا تعديل على Runtime أو قواعد المبارزة أو OCGCore/WASM أو Lua/CDB. لا نشر أو تغيير main أو Production. PR #2 يبقى Draft/Open/Not merged.
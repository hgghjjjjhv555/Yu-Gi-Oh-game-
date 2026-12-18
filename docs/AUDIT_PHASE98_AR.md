# Phase 98 — تدقيق ICE/TURN وقيود إصدار بيانات الاتصال

**التاريخ:** 2026-11-28  
**الفرع:** `audit/engine-quality-roadmap-20261123`  
**Commit الكود:** `4e5256a1b8546aa539cb2f3b172a676dec7c25c7`  
**CI:** [Run #717 — success](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46117464502)

## ما تمت مراجعته

- `src/multiplayer/turnServers.ts`: تطبيع ICE servers، التحقق من URL/credentials، coalescing للطلبات المتزامنة، cache للبيانات الصحيحة 12 ساعة، وإعادة المحاولة بعد دقيقة عند empty/failed/malformed response.
- `worker/index.js`: `GET /turn` فقط، لا إصدار بيانات دون TURN secrets، اشتراط `TURN_RATE_LIMITER` قبل الاتصال بمزود Cloudflare، fail-closed عند غياب limiter أو تعذّر فحصه، وطلب بيانات قصيرة العمر بمدة TTL قدرها 86,400 ثانية مع upstream timeout قدره 8 ثوانٍ.
- `src/multiplayer/client.ts`: كل من PrivateRoom وSpectator يحصلان على ICE config من `relayServers()` قبل إنشاء Trystero room؛ لا يمرر `turnConfig` عند رجوع قائمة فارغة.

## إصلاح مهلة الطلب

كان المتصفح يوقف طلب `/turn` بعد 5 ثوانٍ بينما Worker يسمح لمزود Cloudflare حتى 8 ثوانٍ. هذا التفاوت قد يجعل المتصفح يلغي الطلب قبل انتهاء المهلة المسموحة في Worker. رُفعت مهلة العميل إلى **10 ثوانٍ** لإتاحة وقت الاستجابة والـoverhead، مع استمرار تغطية استهلاك body بالكامل ضمن نفس deadline.

لم تتغير مدة cache: credentials الصحيحة 12 ساعة، والنتيجة الفارغة/الفاشلة دقيقة واحدة. ولا تُخزن استجابة فشل كأنها credentials صالحة لمدة 12 ساعة.

## اختبارات الوحدة الموجودة وأعيد تشغيلها في CI

- coalescing لطلبات متزامنة وعدم تكرار طلب إصدار credentials.
- إعادة استخدام بيانات TURN الصالحة حتى موعد 12 ساعة ثم refresh.
- retry بعد دقيقة لنتيجة فارغة أو HTTP failure، ثم التعافي عند رجوع المزود.
- timeout يغطي response body المتوقف، وليس headers فقط.
- رفض URL غير ICE أو بروتوكول غير مسموح أو port 53 أو credentials غير صالحة/طويلة.
- الاحتفاظ بـSTUN صالح عند غياب TURN credentials، وقبول TURN فقط مع username وcredential.
- رفض timeout config غير صالح.

## تكامل Worker المحلي الجديد

أضيفت تغطية مباشرة لـ`/turn` في `scripts/test-worker-relay.mjs`:

1. Worker المحلي دون TURN secrets يعيد `200 []` مع `Cache-Control: no-store`.
2. `POST /turn` يعيد `405` ويعلن `Allow: GET`.
3. Worker محلي منفصل يستخدم قيم placeholder غير صالحة للاختبار فقط، مع غياب `TURN_RATE_LIMITER`؛ يعيد `503` برسالة `TURN rate limiting is unavailable` و`no-store`. يتحقق ذلك قبل طلب مزود Cloudflare، فلا يتم إجراء اتصال خارجي أو استخدام بيانات اعتماد حقيقية.

نجحت هذه الاختبارات ضمن [CI #717](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/46117464502)، مع جميع بوابات المشروع الأخرى، بما فيها مباراة OCGCore/WebRTC الحقيقية من Phase 97.

## حدود الإثبات

- لا توجد TURN secrets حقيقية في بيئة CI؛ لذلك لم يُطلب إصدار credentials من Cloudflare Realtime.
- لم يتم اختبار STUN/TURN endpoint حقيقي أو relay allocation أو ICE candidate pair من نوع relay.
- لم يتم اختبار NAT traversal بين شبكات خارجية مختلفة أو شبكات هاتف/راوتر مقيدة.
- تكامل Phase 97 استخدم `turnConfig: []` ونجح عبر host candidates محلية فقط.
- لم يتم إجراء اتصال بـCloudflare Preview/Production أو تغيير rate limit أو secret أو خدمة إنتاج.
- اختبارات الوحدة تستخدم fetch محلياً/متحكماً به للتحقق من cache/timeout/normalization؛ لا تعتبر إثباتاً لتوافر مزود Cloudflare.

## التالي — Phase 99

اختبار TURN حقيقي عبر بيئة تجريبية منفصلة: يحتاج ذلك TURN Key ID/API token اختباريين وموافقة صريحة على الاتصال بخدمة Cloudflare Realtime، ثم إثبات إصدار credentials المؤقتة، relay candidate allocation، واتصال peer-to-peer مع relay candidate عند تعذر host candidates. لا تُستخدم بيانات Production ولا تُجرى تغييرات على حساب Cloudflare أو إعداداته دون إذن منفصل.

**الحالة:** Phase 98 مكتملة ضمن تدقيق الكود واختبارات Worker المحلية وCI #717. تكامل TURN الخارجي وNAT traversal ما زالا غير مثبتين. PR #2 ما زال Draft/Open/Not merged؛ لا دمج إلى `main` ولا نشر Production.

# المرحلة 53 — دعم كشف أعلى Extra Deck مع احترام الخصوصية

**التاريخ:** 2026-11-23  
**Commit الكود:** `1e9bb0d5728505f8751befb406de0ed0ef8ff1e6`  
**CI:** [45212774599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212774599)  
**الحالة:** اجتازت جميع بوابات CI على فرع التدقيق؛ لم يُدمج التغيير إلى `main`.

## 1. المشكلة

كان Adapter يعالج `CONFIRM_CARDS` و`CONFIRM_DECKTOP` فقط، ولا يعرض `CONFIRM_EXTRATOP`. هذه الرسالة تكشف بطاقات من أعلى Extra Deck للاعب محدد؛ وهي ليست مثل كشف أعلى Main Deck الذي يعرض للطرفين.

## 2. التغيير

- إضافة `CONFIRM_EXTRATOP` إلى مسار عرض البطاقات.
- عرض الكشف فقط عندما يكون اللاعب المستهدف هو اللاعب المحلي.
- تمييز البطاقات المؤقتة بمنطقة `extra`، مع استخدام نافذة `reveal` لعرض وجوه البطاقات.
- تنظيف UIDs المؤقتة في `finally` بعد إغلاق نافذة العرض.
- الإبقاء على `CONFIRM_DECKTOP` مكشوفاً للطرفين، وعدم تغيير سلوك الرسائل الأخرى.

## 3. الاختبار وحدود الدليل

أضيف اختبار Projection يحقن رسالة `CONFIRM_EXTRATOP` ويتحقق من:

- ظهور البطاقات للاعب المستهدف.
- عدم ظهورها للاعب الآخر.
- عرضها على أنها من Extra Deck وبوجوه مكشوفة.
- إزالة البطاقات المؤقتة من سجل UIDs بعد العرض.

**مهم:** هذا اختبار Adapter/Parser، وليس اختبار مبارزة WASM حيّاً. بطاقة Cynet Storm (Passcode 42461852) تستخدم `Duel.ConfirmExtratop` في سكربتها الرسمي، لكنها غير موجودة في كتالوج المبارزة الحالي؛ لذلك لا نزعم أن تأثيرها قابل للعب حالياً.

## 4. نتائج CI

| الفحص | النتيجة |
|---|---:|
| Unit tests | 819/819 |
| Self-check | 60 مباراة؛ 34 فوز P0 و26 فوز P1 و0 تعادل |
| OCGCore + integration | 58/58 |
| Production build | نجاح |
| Card coverage manifest | 3208 سجلات |
| OCGCore message matrix | 94 نوعاً؛ 50 حالة Adapter؛ 21 تحتاج مراجعة |

رابط التشغيل: [GitHub Actions 45212774599](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/45212774599).

## 5. ما لم يتغير

- لا تغيير في OCGCore/WASM أو Lua/CDB.
- لا تغيير في Multiplayer أو Lockstep أو بصمة البروتوكول.
- لا تغيير في قواعد اختيار القرارات القانونية.
- لا APK أو Offline packaging في هذه المرحلة.
- `main` لم يتغير؛ التعديل في فرع التدقيق وPR Draft فقط.

## 6. التالي

1. معالجة `MISSED_EFFECT` برسالة Duel Log لا تكشف بطاقة الخصم المخفية.
2. اختبار `DAMAGE_STEP_START` وترتيب رسائل Damage Step.
3. اختبار Summon success markers مقابل محاولات الاستدعاء التي تُبطل.
4. استكمال اختبارات السلاسل وتقييم CPU حسب Deck matchup.

# نافذة التركيز المؤقت على ذكاء CPU — 2 يناير 2027

## القرار

بناءً على توجيه المستخدم، يتحول مسار العمل مؤقتاً إلى تحسين ذكاء CPU/OCGCore أولاً، وتأجيل اختبارات التطبيق والواجهة والمنصات لتوفير وقت التنفيذ وتركيزه. هذا **تأجيل مرحلي وليس إلغاءً**، ولا يجوز اعتبار أي اختبار مؤجل ناجحاً أو مكتملاً لمجرد تعطيله مؤقتاً.

- المستودع: `hgghjjjjhv555/Yu-Gi-Oh-game-`
- الفرع المسموح: `audit/engine-quality-roadmap-20261123`
- PR #2 يبقى مفتوحاً كمسودة؛ لا دمج ولا تغيير في `main`.
- بدأ القرار بعد CI #1670 (2 يناير 2027).
- المسار الافتراضي للـpush والـPR: `ai-focus`.
- يمكن تشغيل جميع الاختبارات المؤجلة في أي وقت عبر GitHub Actions `workflow_dispatch` مع `profile=full`.

## ما يبقى فعّالاً في AI focus

1. Unit tests، بما فيها اختبارات CPU policy والاختيارات وموازنة LP.
2. `npm run check`.
3. تكامل OCGCore وDuel على مصدر Core المثبت.
4. Fuzz لمطالبات/استجابات المحرك مع قياس الردود الناقصة أو المرفوضة.
5. Benchmark للـEasy/Normal/Hard/Expert على 16 مواجهة Deck و6 أزواج مقارنة.
6. إنشاء مصفوفة رسائل/مطالبات OCGCore لأنها تكشف تغطية واجهة القرار التي يعتمد عليها CPU.

يستمر تحضير بيانات OCGCore المحلية والتحقق من إمكانية إعادة استخدامها دون شبكة؛ فهي مدخل أساسي لاختبارات المحرك، وليست فحص واجهة مؤجل.

## ما يؤجل مؤقتاً

- Playwright وPhaser browser regression.
- DeckEditor desktop/mobile browser acceptance، بما فيها واجهة المجموعات وإدارة Deck groups.
- DeckEditor import/export/delete acceptance.
- اختبارات routes/Settings/Duel من المتصفح، واختبارات حظر HTTP/WebSocket التي تعتمد على browser harness.
- المتصفح الخاص بصور البطاقات.
- offline-only browser runtime وresource/browser audit.
- Android WebView bundled-dist Chromium.
- APK build/install/physical Android acceptance؛ لا يوجد في CI #1670 APK فعلي، بل اختبار Chromium للحزمة المعبأة فقط.
- worker-disabled routes browser-independent checks وcard/image/Arabic coverage manifest.
- لا تعني هذه القائمة إزالة كود الاختبارات أو تجاهل عيوب حرجة في أمان البيانات؛ إنها توقف مؤقت لعمليات القبول غير المرتبطة مباشرة بجودة قرار CPU.

## تشغيل الوضع الكامل وإلغاء التأجيل

في GitHub Actions افتح Workflow `Engine and Data Quality Gates` ثم `Run workflow` واختر:

- `ai-focus`: اختبارات المحرك والذكاء فقط.
- `full`: جميع اختبارات البناء والمتصفح والأوفلاين وAndroid bundled-dist وIO والموارد.

عند انتهاء مرحلة الذكاء، أعد القيمة الافتراضية push/PR في `.github/workflows/quality-gates.yml` من `quality_profile='ai-focus'` إلى `quality_profile='full'`. يجب أن يسبق تشغيل كامل ناجح أي قرار دمج أو إصدار؛ لا يُسمح بتحويل الاختبارات المؤجلة إلى DONE إلا بعد تشغيلها فعلياً.

## لماذا هذا التركيز مطلوب

نتيجة CI #1670 لم تثبت أن المستويات الأربعة تتدرج استراتيجياً: Normal حقق 51.48%، Easy 50.78%، Hard وExpert 48.87% لكل منهما، وكل فواصل فروق المقارنة المقترنة شملت الصفر. لذا الأولوية هي كشف أسباب القرار، تحسين اختيار المواد/المجموعات والخيارات، تقييم التفعيلات والسلاسل، تسلسل Main Phase والقتال، ثم بحث أعمق مضبوط للمستويين Hard/Expert. لا تُرفع أوزان الصعوبة لتصنيع ترتيب لا تؤيده القياسات.

القياس المرجعي: [CI #1670](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53209407333)؛ [Artifact 18430520093](https://github.com/hgghjjjjhv555/Yu-Gi-Oh-game-/actions/runs/53209407333/artifacts/18430520093).

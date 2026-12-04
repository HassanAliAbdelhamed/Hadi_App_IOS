# مراجعة جاهزية هَدْي لـ iOS وApp Store

## تحديث التنفيذ — 31 أكتوبر 2026

- نجح بناء Debug الأصلي عبر Xcode وتثبيته وتشغيله على iPhone 17 Pro Max Simulator بنظام iOS 26.4.
- تم التحقق من تحميل الرئيسية والقرّاء، وتشغيل تلاوة الكهف وتقدم العداد من 0:06 إلى 0:15 ثم الإيقاف المؤقت. هذه تجربة أولية وليست تغطية لكل الشاشات.
- اختفى خطأ Keychain الخاص بـ Expo Notifications عند إعادة البناء بتوقيع المحاكي الافتراضي (`CODE_SIGN_IDENTITY=-`) بدل تعطيل التوقيع. لا تستخدم `CODE_SIGNING_ALLOWED=NO` لهذه التجربة.
- تم إصلاح تهيئة المشغل وتزامن طلبات التشغيل والتذكيرات وروابط iOS والوصول للخصوصية وتحمل فشل بعض طلبات الرئيسية، وتنظيف مكتبات غير مستخدمة. أضيف SafeAreaProvider داخل نافذة المشغل لتجنب تداخل زر الإغلاق مع شريط الحالة.
- نجحت 9 اختبارات آلية. `npm run lint` يفحص المشروع بالكامل الآن: صفر أخطاء و20 تحذيرًا متبقيًا.
- ملفات التوقيع أزيلت من تتبع Git فقط، مع إبقاء النسخ المحلية. تاريخ Git القديم لم يُنظف ولم تُدوّر المفاتيح.
- قبل النشر ما زال مطلوبًا اختبار Release على جهاز حقيقي، والخلفية/شاشة القفل والمقاطعات والتذكيرات وانقطاع الشبكة وقياسات iPad، ومراجعة مكتبة Track Player التي ما زالت alpha، واستكمال خصوصية المتجر وحقوق المحتوى ورابط App Store. لم يتم Archive أو رفع نسخة إلى Apple.

ما يلي هو **تقرير الحالة الأصلية قبل الإصلاحات**؛ نتائجه القديمة لا تصف حالة التشغيل الحالية.

تاريخ المراجعة: 23 أكتوبر 2026. النتيجة: لا أنصح بإرسال النسخة الحالية للمراجعة قبل معالجة الأولويات أدناه وإكمال اختبار نسخة Release على أجهزة فعلية.

هذه مراجعة للكود والإعدادات مع فحوصات آلية وتجارب منطق معزولة. لم يتم تعديل كود التطبيق، ولم يتم تنفيذ Archive أو توقيع IPA أو رفع نسخة إلى Apple. نجاح تجميع JavaScript لا يثبت نجاح بناء المكتبات الأصلية أو التشغيل على iPhone.

**ما تم التحقق منه**

| الفحص | النتيجة وحدودها |
| --- | --- |
| تثبيت المكتبات من lockfile | نجح `npm ci --ignore-scripts`؛ لم تتغير إصدارات المشروع. |
| تجميع iOS | نجح `expo export --platform ios`: عدد 1770 module، وHermes bundle حوالي 4.7 MB. هذا ليس Xcode build. |
| توليد مشروع iOS | نجح `expo prebuild --platform ios --no-install` في نسخة مؤقتة خارج المشروع. |
| React Native Codegen | نجح توليد ملفات iOS؛ لم تُجمّع ملفات Swift/Objective-C++. |
| Expo Doctor | نجح 12 من 18 فحصًا؛ التفاصيل أدناه. |
| ESLint | 4 أخطاء و23 تحذيرًا في ملفات التطبيق والخدمات والـ API. |
| اختبارات المشروع | `jest --listTests --runInBand --watch=false` لم يجد اختبارات. |
| تجارب منطق معزولة | تأكد إرسال طلب backend عند الضغط على تذكير محلي، وحفظ تذكير رغم رفض الإذن، وتداخل طلبي تشغيل. استُخدمت بدائل للخدمات الأصلية، وليست تجربة على جهاز. |
| API | طلبا قراءة `/api/Quraa/All` و`/api/Swar/1` نجحا؛ الأول أعاد 96 قارئًا. روابط العينة HTTPS. لا يثبت ذلك سلامة كل السيرفرات أو الإذاعات. |
| أدوات الجهاز | Xcode 26.4 متاح، ومحاكي iPhone 17 Pro Max / iOS 26.4 يعمل. لم يُثبّت التطبيق عليه في هذه المراجعة. |

**الأولويات قبل الرفع**

P1 = إصلاح أو حسم قبل اعتماد نسخة النشر. P2 = خلل وظيفي أو تحسين موثوقية مطلوب. كلمة «مؤكد» تعني دليلًا من الكود أو التجربة المحددة، ولا تعني أن كل النتائج شوهدت على جهاز فعلي.

| المرجع | الأولوية | المشكلة والدليل | الإجراء المقترح |
| --- | --- | --- | --- |
| IOS-01 | P1 | **مؤكد: سياسة الخصوصية غير قابلة للوصول من الواجهة.** الشاشة مسجلة في Navigator، لكن لا يوجد استدعاء للتنقل إليها في التطبيق. الإعدادات لا تعرض زر الخصوصية أو الدعم. [App.js:314](/Users/shahbo/Hadi_App_IOS/App.js:314)، [SettingsScreen.jsx:148](/Users/shahbo/Hadi_App_IOS/Screens/SettingsScreen.jsx:148). | إضافة مدخل واضح للسياسة والدعم، ونشر السياسة على URL صالح لإدخاله في App Store Connect. Apple تطلب إتاحتها داخل التطبيق وفي بيانات المتجر. |
| IOS-02 | P1 | **مؤكد: تضارب المكتبات الأصلية.** Expo Doctor وجد React Native 0.81.5 و0.80.1، وSVG 15.12.1 و9.13.6. المصدر مكتبتا `react-native-weighted-fortune` و`react-native-wheel-of-fortune`. مكتبات العجلة الأربع المثبتة ليست مستوردة في كود التطبيق الحالي؛ العجلة المستخدمة مكون محلي بـ SVG وd3. [package.json:19](/Users/shahbo/Hadi_App_IOS/package.json:19)، [package.json:55](/Users/shahbo/Hadi_App_IOS/package.json:55). | حذف الاعتماديات غير المستخدمة ثم توحيد الشجرة وفحص autolinking. لا نجزم أن البناء سيفشل قبل تجربته، لكن وجود هذه النسخ مخاطرة غير لازمة. |
| IOS-03 | P1 | **مؤكد وجود نسخة Alpha؛ التوافق الأصلي غير محسوم.** المشغّل مثبت على `5.0.0-alpha0`. Doctor يحذر بشأن New Architecture، بينما النسخة المثبتة تحتوي Codegen وTurboModule؛ التحذير وحده ليس إثبات عدم توافق هذه النسخة. [package.json:53](/Users/shahbo/Hadi_App_IOS/package.json:53). | حسم إصدار المشغل واختباره ببناء iOS Release. الإصدارات الحديثة انتقلت إلى `@rntp/player` بواجهة مختلفة؛ لا يُنفذ تحديث عشوائي أو اعتبار API الحالية متوافقة تلقائيًا. |
| IOS-04 | P1 | **مؤكد: جاهزية الصوت لا تمنع التشغيل قبل التهيئة.** يتم تعيين `playerReady=true` عند الخطأ وبعد 3 ثوانٍ، ولا تُتاح الحالة للأزرار أصلًا. `playTrack` لا ينتظر وعد التهيئة. فشل التشغيل يُسجّل في console فقط. [audioContext.jsx:58](/Users/shahbo/Hadi_App_IOS/Components/audioContext.jsx:58)، [playTrack.js:59](/Users/shahbo/Hadi_App_IOS/Components/playTrack.js:59). | تهيئة واحدة مشتركة ينتظرها كل تشغيل، وحالات loading/error فعلية مع إعادة محاولة ورسالة للمستخدم. الاستماع أيضًا لأحداث PlaybackError للأعطال التي تحدث بعد بدء التشغيل. |
| IOS-05 | P1 | **مؤكد بتجربة منطق: تشغيل سورتين بسرعة يخلط الطابور.** `beginPlaybackGeneration` يحمي الإضافة اللاحقة، لكنه لا يحمي تسلسل `reset/add/play` الأساسي. التجربة بطلبين متزامنين تركت `[1,2]` بدل أحدث اختيار فقط `[2]`. [playTrack.js:59](/Users/shahbo/Hadi_App_IOS/Components/playTrack.js:59)، [playTrack.js:75](/Users/shahbo/Hadi_App_IOS/Components/playTrack.js:75). | تسلسل عمليات تغيير الطابور أو إلغاء الطلبات القديمة والتحقق من رقم الطلب بعد كل await مؤثر. اختبار الضغط السريع والتبديل بين قارئ وراديو. |
| IOS-06 | P1 | **مؤكد أمنيًا: بيانات توقيع Android داخل Git.** `credentials.json` يحتوي قيم كلمات مرور وalias، ومعه ملفات keystore وJKS متتبعة. تم التحقق من وجود القيم دون طباعتها. ليست بيانات توقيع Apple، ولا يوجد دليل هنا على وصول طرف خارجي إليها. | نقل الأسرار إلى إدارة credentials آمنة، وقف تتبعها، ومراجعة تاريخ Git ومن وصل إليه. تحديد هل المفتاح Upload key أو App signing key قبل أي إجراء استبدال؛ لا نحذفه أو نغيّره عشوائيًا. |
| IOS-07 | P2 | **مؤكد: Seek من شاشة القفل بلا معالج.** `Capability.SeekTo` مفعلة، لكن خدمة التشغيل لا تسجل `Event.RemoteSeek`. مصدر iOS في المكتبة المثبتة يرسل الحدث فقط عند سحب شريط شاشة القفل. [playTrack.js:20](/Users/shahbo/Hadi_App_IOS/Components/playTrack.js:20)، [service.js:48](/Users/shahbo/Hadi_App_IOS/service.js:48). | تسجيل handler ينفذ `seekTo(position)`، واختبار Control Center وشاشة القفل. تعطيل seek للمصادر الحية غير القابلة للتقديم. |
| IOS-08 | P2 | **مؤكد نقص معالجة المقاطعات.** لا يوجد RemoteDuck handler، ولا يتم تفعيل `autoHandleInterruptions`؛ مصدر النسخة المثبتة يجعل الاستئناف التلقائي بعد المقاطعة false افتراضيًا. `alwaysPauseOnInterruption` في updateOptions لا يفعّل هذا الخيار في setupPlayer. [audioContext.jsx:58](/Users/shahbo/Hadi_App_IOS/Components/audioContext.jsx:58). | تحديد سياسة التوقف والاستئناف، وتطبيقها ثم اختبار مكالمة وSiri وفصل السماعات وBluetooth. السلوك الفعلي مع الأجهزة يحتاج تحققًا. |
| IOS-09 | P2 | **مؤكد بتجربة منطق: الضغط على التذكير المحلي يرسل طلبًا غير مطلوب للخادم.** response listener يستقبل `NotificationResponse`، لكنه يمرره لفاحص يتوقع `Notification` مباشرة. لذلك لا يتعرف على `response.notification.request.content.data.source`. التجربة أرسلت PUT وأنشأت installation ID لمسار iOS المحلي. [notificationService.js:490](/Users/shahbo/Hadi_App_IOS/service/notificationService.js:490). | فحص `response.notification`، وعزل مزامنة إشعارات الخادم عن التذكيرات المحلية وعن iOS إذا استمر التصميم local-only. |
| IOS-10 | P2 | **مؤكد بتجربة منطق: حفظ نجاح التذكير قبل نجاح الجدولة.** الوقت ورسالة التذكير و`notificationSetupComplete=true` تُكتب قبل طلب الإذن والجدولة. مع رفض الإذن تبقى الإعدادات وكأن التذكير مضبوط، رغم عدم وجود إشعار مجدول. [notificationService.js:243](/Users/shahbo/Hadi_App_IOS/service/notificationService.js:243). | حفظ الحالة الناجحة بعد الجدولة أو فصل الوقت المفضل عن حالة التفعيل. عرض حالة إذن iOS وإتاحة فتح Settings عند الرفض. |
| IOS-11 | P2 | **مؤكد: تقييم ومشاركة نسخة iPhone يوجهان إلى Google Play.** المشاركة تعتمد على WhatsApp فقط، ورسالة الفشل أيضًا تطلب Google Play. [SettingsScreen.jsx:97](/Users/shahbo/Hadi_App_IOS/Screens/SettingsScreen.jsx:97). | رابط App Store حسب المنصة واستخدام Share sheet، مع خيار تقييم مناسب لـ iOS. |
| IOS-12 | P1 للتحقق البصري | **مخاطرة واضحة في تخطيط iPad والشاشات الصغيرة.** دعم iPad مفعّل، والـ prebuild يسمح بالاتجاه الأفقي وتعدد المهام. MiniPlayer يأخذ الأبعاد مرة واحدة، وغلافه مربع بعرض الشاشة تقريبًا، وبقية عناصره ثابتة داخل View دون تمرير. على نافذة قصيرة/عريضة قد تختفي أزرار التشغيل، والأبعاد لا تتحدث مع تغيير حجم النافذة. [MiniPlayer.jsx:17](/Users/shahbo/Hadi_App_IOS/Components/MiniPlayer.jsx:17)، [MiniPlayer.jsx:276](/Users/shahbo/Hadi_App_IOS/Components/MiniPlayer.jsx:276)، [app.json:30](/Users/shahbo/Hadi_App_IOS/app.json:30). | استخدام أبعاد متغيرة وقيود للغلاف حسب الارتفاع والمساحة الآمنة، مع تمرير عند الحاجة؛ اختبار iPad landscape/multitasking وiPhone صغير وتكبير الخط. لم تُجر تجربة بصرية بعد. |
| IOS-13 | P2 | **مؤكد: فشل طلب واحد يُسقط بيانات الصفحة الرئيسية كلها.** تستخدم الصفحة Promise.all لخمس مجموعات؛ فشل أي مجموعة يحول الصفحة إلى رسالة انقطاع إنترنت، حتى لو نجحت البقية. طلب فلسطين ضمن المجموعة رغم أن نتيجته غير مستخدمة. لا توجد مهلة إلغاء واضحة لطلبات API. [HomePage.jsx:42](/Users/shahbo/Hadi_App_IOS/Screens/HomePage.jsx:42)، [quraaApi.js:234](/Users/shahbo/Hadi_App_IOS/assets/Apis/quraaApi.js:234). | عزل نتائج الأقسام، حذف الطلب غير المستخدم، وإضافة timeout وإعادة محاولة محدودة وحالة بيانات سابقة. |
| IOS-14 | P2 مشروط بالبيانات | **تركيب روابط الصوت غير موحد.** بطاقة السورة تمرر `audioUrl` النسبي كما هو، أو تستخدم `id` بدل `surahNumber` وتفترض انتهاء base URL بشرطة. يوجد resolver أفضل داخل surahPlayback لكنه غير مستخدم هنا. العينة الحية لقارئ 1 تحتوي روابط كاملة، لذلك لم تظهر المشكلة فيها. [swaraCard.jsx:113](/Users/shahbo/Hadi_App_IOS/Components/swaraCard.jsx:113)، [surahPlayback.js:37](/Users/shahbo/Hadi_App_IOS/service/surahPlayback.js:37). | توحيد resolver، واختبار رابط كامل ونسبي وbase بدون slash، وID مختلف عن رقم السورة. |

**تفاصيل المكتبات والجودة**

- Expo Doctor: يحتاج `react-native-wheel-pick` إلى `@react-native-community/datetimepicker` و`@react-native-picker/picker`. الأفضل حذف wheel-pick إن بقي غير مستخدم بدل إضافة مكتبات بلا حاجة.
- الإصدارات التي أشار إليها فحص Expo الحالي: Expo المثبت 54.0.35 مقابل ~54.0.37، Worklets 0.5.2 مقابل 0.5.1، jest-expo 54.0.17 مقابل ~54.0.18. أشار أيضًا إلى نطاقي bottom-tabs وnative-stack المختلفين عن توصياته؛ هذا لا يثبت عدم توافقهما، ويحتاج مراجعة peer dependencies قبل تثبيت نسخة أقدم.
- `expo-modules-core` مثبت مباشرة رغم توصية Doctor باستخدام صادرات Expo. توجد حزم غير مستعملة مثل firebase ومكتبات العجلة تستحق إزالة مدروسة.
- `.expo/` موجود في gitignore، لكنه **متتبع بالفعل**؛ إضافة النمط مرة أخرى لن تحل المشكلة. يحتاج وقف تتبع الملفات المحلية عند مرحلة التنظيف.
- أخطاء lint الأربعة: علامتا اقتباس داخل نص JSX في PrivacyPolicyScreen:243، واستخدام اسم `canScheduleExactNotificationsAsync` غير المُصدَّر من نسخة expo-notifications المثبتة في notificationService:65–66. الأخير محمي بـ typeof ولا يُنفّذ على iOS؛ ليس دليل crash على iPhone.
- لا توجد اختبارات آلية حالية. نحتاج اختبارات ذات قيمة للمشغل والإشعارات وحالات فشل الشبكة، بالإضافة إلى تجارب الأجهزة.

**كود التنزيلات: غير موصول بالواجهة الحالية**

لم أجد استيرادًا لـ DownloadButton من الشاشات المستخدمة، ولا استخدامًا لمسار الملف المحلي في playTrack. لذلك لا نعتبر offline listening ميزة عاملة أو مشكلة تشغيل حالية؛ لكنه يحتاج إصلاحًا قبل تفعيله:

- [downloadManager.js:108](/Users/shahbo/Hadi_App_IOS/service/downloadManager.js:108): `download.promise.cancel()` لا يطابق واجهة react-native-fs؛ الواجهة تستخدم jobId وstopDownload.
- [downloadManager.js:73](/Users/shahbo/Hadi_App_IOS/service/downloadManager.js:73): التنزيل يكتب مباشرة للملف النهائي؛ الفشل لا ينظف الملف الجزئي، وisDownloaded يفحص الوجود فقط. قد يعتبر ملفًا تالفًا تنزيلًا ناجحًا ويمنع إعادة المحاولة.
- [downloadManager.js:32](/Users/shahbo/Hadi_App_IOS/service/downloadManager.js:32): المفتاح يستخدم اسم القارئ ورقم السورة فقط، دون الرواية، فيخلط نسخًا مختلفة.
- التخزين في Documents والمسارات المطلقة المحفوظة يحتاجان مراجعة النسخ الاحتياطي واستعادة البيانات على iOS. ينبغي استبعاد الملفات القابلة لإعادة التنزيل من النسخ الاحتياطي واستخدام مسارات مستقرة نسبيًا.

**متطلبات النشر التي لم تُحسم من المستودع**

1. **السياسة الفعلية وApp Privacy:** النص الحالي يتحدث بصيغة «قد» عن AdMob والتحليلات، ولم أجد تكاملًا فعليًا لهما في كود التطبيق. يحتاج وصفًا دقيقًا للخدمات المستخدمة، وسجلات backend إن وجدت، والتذكيرات المحلية، والاحتفاظ والحذف والتواصل. لا نضيف ATT أو أذونات ميكروفون/موقع بلا استخدام فعلي. [متطلبات Apple للخصوصية](https://developer.apple.com/app-store/review/guidelines/#privacy)، [إعداد App Privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/).
2. **حقوق الصوت والصور:** مصادر خارجية من mp3quran/qurango/GitHub وغيرها. لم أراجع اتفاقيات الحقوق، ولا يمكن إثباتها من روابط عامة. جهّز الإذن أو شروط الاستخدام التي تسمح بالتوزيع والبث والتنزيل إذا فُعّل. [إرشادات Apple، بند 5.2](https://developer.apple.com/app-store/review/guidelines/#intellectual-property).
3. **أداة البناء:** منذ 28 أبريل 2026 تطلب Apple البناء بـ Xcode 26+ وSDK iOS 26+. Xcode المحلي 26.4 مناسب من ناحية هذا الحد؛ صورة EAS الفعلية لم تُفحص. [المتطلب الرسمي](https://developer.apple.com/news/upcoming-requirements/?id=04282026a).
4. **توقيع Apple وApp Store Connect:** التحقق من ملكية bundle identifier، عضوية المطور، App record، شهادات التوزيع وprovisioning، URLs للدعم والسياسة، الصور والبيانات والتصنيف العمري. لا أعتبرها مفقودة لمجرد عدم وجودها في Git؛ قد تكون مضبوطة في EAS أو Apple.
5. **أرقام البناء:** `buildNumber=1` و`autoIncrement=false` صالحان لأول نسخة إذا الرقم غير مستخدم. يجب زيادته قبل رفع بناء جديد لنفس الإصدار، وإلا يُرفض تكرار رقم البناء. [eas.json:23](/Users/shahbo/Hadi_App_IOS/eas.json:23).
6. **Privacy manifests:** عدم وجود ملف مخصص في مصدر التطبيق لا يثبت غياب التصريحات من النسخة النهائية؛ بعض المكتبات تحتوي manifests بالفعل. react-native-fs القديم يحتاج اهتمامًا خاصًا. افحص Privacy Report الخاص بالـ Archive والواجهات المطلوبة قبل الرفع، بدل افتراض الرفض أو إضافة أسباب استخدام عشوائية.
7. **اختبار Release/TestFlight:** ما زال مطلوبًا بناء أصلي ناجح ثم تجربة على iPhone فعلي، وiPad طالما دعمه معلن. يشمل التشغيل في الخلفية، وضع الصامت، شاشة القفل، المقاطعات، Bluetooth، نهاية السورة، التنقل السريع، النت الضعيف، رفض الإشعارات وتغيير توقيتها، RTL وتكبير الخط.

**نقاط تم استبعادها بعد التحقق**

- عدم وجود مجلد ios في Git ليس خطأ بذاته؛ Expo/EAS يستطيع توليده، ونجح توليده مؤقتًا. `.easignore` يستبعد المجلدات الأصلية، لذلك ينبغي حفظ أي إعداد iOS دائم في config/plugin بدل الاعتماد على تعديل يدوي سيُستبعد من البناء.
- الصورة المصدر Logo.png بها alpha، لكن prebuild ولّد أيقونة iOS بحجم 1024×1024 **بلا alpha**. لا تُسجّل كمشكلة رفع مؤكدة.
- config introspection أظهر ATS مختلفًا عن الملف المولد فعليًا. الملف النهائي المؤقت يحتوي `NSAllowsArbitraryLoads=false` و`NSAllowsLocalNetworking=true`، لذلك لم أُدرج تعطيل ATS كمشكلة.
- تكرار `audio` داخل UIBackgroundModes تنظيف بسيط؛ وضع الخلفية نفسه موجود.
- iOS مصمم حاليًا لتذكيرات محلية، ومسار التسجيل بـ FCM يتجاوز iOS صراحة. عدم وجود GoogleService-Info.plist ليس مانعًا لهذه الميزة المحلية.

**ترتيب التنفيذ المقترح**

1. حماية credentials وتنظيف المكتبات غير المستخدمة والتكرارات، وحسم نسخة مشغل الصوت.
2. إصلاح تهيئة المشغل وتزامن تغيير السور وRemoteSeek والمقاطعات وأخطاء التشغيل؛ ثم أول بناء iOS أصلي.
3. إصلاح الإشعارات وإتاحة الخصوصية والدعم واستبدال روابط Google Play على iOS.
4. ضبط تخطيط iPhone/iPad وحالات الشبكة، وتنفيذ اختبارات الأجهزة وRelease/TestFlight.
5. استكمال حقوق المحتوى وبيانات App Store وPrivacy Report، ثم تجهيز النسخة للإرسال.

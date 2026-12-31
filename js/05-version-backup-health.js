'use strict';
/* ===== الإصدار ===== */
var APP_V='1.9.65',APP_T='2026-12-31 22:40';
function verDate(){const d=new Date(APP_T.replace(' ','T'));let h=d.getHours();const ap=h>=12?'م':'ص';h=h%12||12;return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' · '+h+':'+String(d.getMinutes()).padStart(2,'0')+' '+ap}
var APP_NEWS_1917='عند استلام مبلغ: إذا سلّم المبلغ شخص غير الزبون، اضغط «سلّم المبلغ شخص آخر غير الزبون؟» واكتب اسمه|يظهر اسمه في الوصل ورسالة الواتساب والكشوف: «بالنيابة عن الزبون»';
var APP_NEWS_1932='إضافة صورة الوصل: يمكن تصويره الآن، أو اختياره من الصور المحفوظة|إضافة اتفاقية مع الكادر مباشرة من صفحة المشروع، بدون إدخال مبلغ|صفحة الترحيب: مشكلة جديدة «كم دفعتَ للكهربائي حتى الآن؟»';
var APP_NEWS_1931='تفاصيل الاتفاق: يمكن كتابة شرط الاتفاق بدون مبلغ، مثل «النقطة 5,000 دينار»، ويظهر تحت اسم الشخص|في صفحة الزبون تظهر التفاصيل سطراً واحداً مختصراً، وفي صفحة الشخص والكشف تظهر كاملة|الواصل إلى الكادر حتى الآن: جدول الكشف يعرض الاتفاق والواصل والمتبقي لكل شخص';
var APP_NEWS_1930='الدفع لشخص باتفاق: زر «🤝 دفع باتفاق» بين الأصناف، تسجّل الدفعة للشخص مباشرة دون صورة وصل|«حساب اتفاقيات الكادر» بصفحة الزبون يعرض المتفق والواصل والمتبقي لكل شخص، و«+ إضافة اتفاقية» لتسجيل اتفاق بدون دفعة|زر «ربط دفعات سابقة» يربط الصرفيات القديمة بالشخص دون تغيير أي مبلغ|الكشف يعرض جدول «الواصل إلى الكادر حتى الآن» بالاتفاق والواصل والمتبقي، وهو ملخص فقط ولا يُضاف إلى المجموع';
var APP_NEWS_1929='في الآيفون: يفتح أسس من الشاشة الرئيسية مباشرة بعد التسجيل دون طلب الدخول مرة أخرى|أسعار جديدة لباقة «فرد»: شهر 15,000، 6 أشهر 75,000، سنة 100,000';
var APP_NEWS_1928='الكشوف صارت ثلاثة فقط: كشف دفعة وكشف نهائي وكشف فترة|تفاصيل المصروفات وصلاً بوصل في الكشف مع عرض الدفعات السابقة|عمود «المستند» يظهر فقط عند كتابة رقم الفاتورة';
var APP_NEWS_1926='بطاقة الرئيسية أصبحت «مبلغ الزبائن الكلي في القاصة (بدون أتعابك)» = المستلم − المصروف − الأتعاب، وتظهر «عجز» بالأحمر إذا زاد المصروف|ميزة «رصيد سابق» لكل زبون: تضيف مبلغاً استلمته قبل استعمال النظام، وتحدد هل أُخذت أتعابك منه|الرصيد السابق يظهر أول سطر في كشف الزبون';
var APP_NEWS_1925='لوحة الأرقام تبدأ من اليسار مثل الحاسبة، وزر «التالي» ثابت أسفل الشاشة|الأرقام داخل الملاحظات والنصوص تتحول تلقائياً إلى الإنجليزية مع فواصل الألوف|تعديل الأصناف وحذفها من زر ⋮ فوق قائمة الأصناف، والصرفيات القديمة لا تتغير|صيغة أوضح للمبلغ الأخير في الكشوف: مستحق للمهندس أو رصيد متبقٍ، دون رقم سالب|«إرسال للزبون» يرسل صورة الكشف مباشرة إلى الواتساب ويُنسخ رقم الزبون تلقائياً';
var APP_NEWS_1921='عملة مكتبك حسب دولته: إذا كان رقم المكتب من خارج العراق تظهر المبالغ في التطبيق والوصولات والكشوف والرسائل بعملة دولته (مثل الجنيه السوداني أو الدرهم الإماراتي)|يمكنك تغيير العملة من «هوية الشركة» ← «عملة المبالغ»، مثلاً إذا كنت تتعامل مع زبائنك بالدولار|اشتراك المكاتب من خارج العراق بالدولار الأمريكي، والمكاتب في العراق تبقى بالدينار كما هي';
var APP_NEWS='رابط «سياسة الخصوصية» صار ظاهراً في شاشة «المزيد» أسفل «تسجيل الخروج»|لوحة الأخطاء تعرض الأخطاء المهمة فقط (توقف شاشة أو مبلغ لم يُحفظ)|إذا رفض السيرفر مبلغاً أو لم تسمح الصلاحية بحفظه، يبقى محفوظاً عندك ويظهر لك السبب بدل حذفه أو تعطيل بقية المبالغ|إزالة وضع المشاهدة نهائياً: لا يستطيع أي أحد فتح حسابك أو مشاهدة بياناتك|يمكنك الآن التسجيل والدخول برقم موبايل من أي دولة: اضغط رمز الدولة بجانب الرقم واختر دولتك (العراق هو الافتراضي)|عند فتح التطبيق أول مرة على جهاز جديد تظهر صفحة «حساب جديد» مباشرة';
var APP_NEWS_1919='زر «إرسال الوصل للزبون بالواتساب» يرسل الآن صورة الوصل نفسه بشعار شركتك وختمها، مع سطر قصير برقم الوصل ومبلغه';
var APP_NEWS_1918='صور الوصولات تظهر الآن في الكشف وملف PDF ورابط الزبون|تاريخ رسائل الواتساب بصيغة يوم/شهر/سنة|بعد حفظ الدفعة يظهر الوصل مباشرة دون رسالة «بدون إنترنت» بالخطأ';
var APP_NEWS_1916='عرض «المؤسسون»: أول 50 مكتباً يحصلون تلقائياً على 3 أشهر مجاناً بباقة «فريق»، ثم نصف السعر لأول سنة مدفوعة|يظهر خصم المؤسس وسعر الاشتراك بعد الخصم في نافذة الاشتراك|تبسيط شرح الإضافات في الباقات';
var APP_NEWS_1915='اختيار المشروع أسرع: مربعات صغيرة تظهر فيها أحدث 20 مشروعاً، مع بحث في الأعلى وزر «عرض كل المشاريع»|بعد اختيار المشروع يبقى اسمه ظاهراً في كل الخطوات، مع زر «تغيير»';
var APP_NEWS_1914='الأعداد بالفصحى في كل النظام، مثل «8 حركات» و«موظفان»|التواريخ في القوائم والكشوف بصيغة يوم/شهر/سنة|حماية أقوى لحسابات الموظفين: التعديل والحذف حسب الصلاحيات من السيرفر نفسه|تحسين صياغة بعض الرسائل';
var APP_NEWS_1913='إصلاح ظهور شاشة الدخول: تظهر الآن بشكل صحيح عند فتح التطبيق دون تسجيل دخول وبعد تسجيل الخروج';
var APP_NEWS_1912='زر «+ إضافة مبلغ» في الشريط السفلي يسألك أولاً: استلمت مبلغ أم صرفت مبلغ';
var APP_NEWS_1911='الصنف والملاحظة في مربع واحد: تختار الصنف (مواد، عمالة، آليات، نقل، أخرى، أو صنفاً خاصاً تضيفه)، وتكتب تحته الملاحظة|حُذف حقل «المستند»، فرقم السند يُسجَّل تلقائياً، وصورة الفاتورة اختيارية|التاريخ أصبح زراً واحداً يعرض تاريخ اليوم بالأرقام، وعند الضغط عليه تختار اليوم والشهر والسنة، في كل شاشات التطبيق';
var APP_NEWS_1910='أصبحت شاشة «المزيد» مرتبة بأقسام: العمل، الشركة والاشتراك، البيانات والحماية، التطبيق|«فريق العمل» و«الموظفون والعهدة» صارا مكاناً واحداً باسم «الموظفون»: العهدة والصلاحيات والدعوات في صفحة كل موظف|في الرئيسية: أحدث 3 مشاريع، وتحتها «الموظفون» أول 3، ولكلٍّ زر «عرض الكل»|«صافيي» أصبح اسمه «صافي الأرباح»';
var APP_NEWS_199='اطلب ميزة جديدة: مشتركو الاشتراك السنوي يطلبون إضافات جديدة على النظام، طلبان لباقة فريق و5 طلبات لباقة مكتب كل سنة|تتابع حالة طلبك: قيد المراجعة، أو مقبول، أو تمّ التنفيذ، مع ردّ فريق أسس، والطلب المرفوض لا يُحسب من عددك';
var APP_NEWS_198='جرس الإشعارات للمهندس المالك: طلبات التعديل والحذف، وما عدّله الفريق قبل وبعد، والعهد، والزبائن الذين يستحقون مطالبة بدفعة|المساعد يرسل طلب تعديل أو حذف، والمهندس الموظف يصحّح حركته خلال 24 ساعة، وبعدها بطلب يوافق عليه المهندس المسؤول|عمود «صورة الوصل» في كشف الزبون: يضغط الزبون «🧾 عرض» ليشاهد الوصل|إرسال الكشف بالواتساب: ملف PDF مع رابط لمشاهدة صور الوصولات';
var APP_NEWS_197='شاشة الاشتراك الجديدة: الباقات بالتفصيل، والدفع في الأسفل|مدد الاشتراك: شهر، أو 6 أشهر، أو سنة بسعر أوفر|باقة مكتب: إضافة مهندسين ومساعدين عند الحاجة';
var APP_NEWS_196='زر «صرفت مبلغ» أصبح على اليمين و«استلمت مبلغ» على اليسار، في الرئيسية وصفحة المشروع|ملخص الرئيسية يعرض «الكل» منذ البداية، وتختار شهراً أو سنة أو فترة من زر صغير|التواريخ في اختيار الفترة بصيغة يوم/شهر/سنة';
var APP_NEWS_195='مربعات الرئيسية الستة بطول واحد، وكل مربع يعرض تفاصيله كاملة|نافذة «تم التحديث» تعرض الجديد فقط، والإصدارات السابقة في «المزيد» ← «ما الجديد؟»';
var APP_NEWS_194='أصبح مستطيل القاصة تحت الشريط العلوي بالكامل|مربع «أتعابي» يبيّن طريقة الحساب، مثل: 10% من المستلم|كل المربعات في الرئيسية تفتح تفاصيلها عند الضغط، ومنها صافي الأرباح وعهدة الموظفين|كلمة «القاصة» بدل «الصندوق» في كل التطبيق';
var APP_NEWS_193='الرئيسية أوضح: القاصة في الأعلى، ثم ستة مربعات (المستلم من الزبائن، مصاريف الزبائن، أتعابي، مصاريف المكتب، صافي الأرباح، العهدة لدى الموظفين) تُفتح تفاصيلها عند الضغط|زر «✔ إنهاء المشروع»: يبيّن الرصيد الباقي قبل الإنهاء، وينقل المشروع إلى «المشاريع المنتهية» التي لا تُحسب ضمن حد الباقة، مع الكشف النهائي وزر «إعادة فتح»|دعوة المهندس أو المساعد برابط واتساب: يختار كلمة المرور بنفسه، وتحدد له المسمى والصلاحيات والمشاريع|كل نصوص التطبيق صارت بالفصحى|إصلاح تكرار نافذة «جديد في النظام» للمدير';
var APP_NEWS_192='أصبحت شاشة «صافي الأرباح» أوضح: الصافي في الأعلى مع أتعابي والمصاريف، وتختار الشهر أو السنة أو أي فترة من زر صغير|مربع المصاريف بكل تفاصيلها، ومربع أتعابي يبيّن كيف احتُسبت الأتعاب من كل دفعة';
var APP_NEWS_191='شاشة «صافي الأرباح»: أتعابك مطروحاً منها مصاريف المكتب، لشهر أو سنة أو أي فترة، وأين صرفت، وكشف أرباح للطباعة|الموظفون والعهدة: تحدد لكل موظف مشاريعه، وتعطيه مبلغاً وتشاهد كم صرف وأين وكم المتبقي لديه، مع كشف عهدة|يشاهد الموظف مشاريعه فقط، ويصرف على المشروع أو على المكتب، ويعدّل صرفه في اليوم نفسه فقط|أصبحت الأشهر أرقاماً في كل التطبيق';
var APP_NEWS_190='تحسينات بالسرعة والثبات';
var APP_NEWS_189='تجديد الاشتراك أسهل: تختار الباقة والمدة وتشاهد المبلغ قبل إرسال الوصل|إشعار من الإدارة يظهر لك بأعلى التطبيق عند وجود خبر مهم|تحسينات بالسرعة والثبات';
var APP_NEWS_188='أصبحت الطباعة ملف PDF بحجم A4 كامل وبدقة عالية، ترسله إلى الطابعة أو إلى أي شخص عبر الواتساب|الوصل: النسختان في ورقة واحدة، والختم والتوقيع مرتبان|لا يوجد قص في الحواف ولا ورقة زائدة في الطباعة';
var APP_NEWS_186='اضغط على أي حركة في المشروع لتعديلها أو حذفها|الحذف يطلب تأكيداً، والمحذوف ينتقل إلى سلة المحذوفات ويمكنك استرجاعه خلال 30 يوماً|أصبح حذف الزبون أو المشروع يطلب تأكيداً، وحذف الصورة من شاشة تعديل المبلغ';
var APP_NEWS_1927='أزرار «رصيد سابق» و«إنهاء المشروع» صارت ضمن بطاقة أزرار المشروع نفسها|إزالة الإطار حول «المقبوض» في صفحة المشروع';
var APP_NEWS_LATEST='رقم التواصل والواتساب للاستفسار والاشتراك صار 07887878879 في كل شاشات التطبيق والكشوف المطبوعة';
var APP_NEWS_1935='باقة «فريق» صارت 15 مشروعاً نشطاً، وباقة «مكتب» بلا حد للمشاريع|في شاشة الاشتراك تظهر لكل باقة سطران واضحان: عدد الموظفين وعدد المشاريع';
var APP_NEWS_1936='الاتفاقيات مع الكادر: صار بالإمكان تعديل الاسم والمبلغ والتفاصيل وحذف الاتفاق، وتعديل أو حذف أي دفعة بالضغط عليها|أي رقم يُكتب بالأرقام العربية (٠-٩) في أي حقل يتحول تلقائياً إلى الأرقام الإنجليزية ويعمل';
var APP_NEWS_1937='زر «الدعم الفني» بأعلى الشاشات الرئيسية بصف اسم المكتب ويفتح واتساب برسالة جاهزة تتضمن اسم المكتب|بند «الدعم الفني» أيضاً في قائمة «المزيد»';
var APP_NEWS_1938='صار بالإمكان إضافة أكثر من صورة للوصل الواحد، بالتصوير أو من الصور المحفوظة، مع حذف أي صورة منها|تظهر كل الصور عند الضغط على «🧾 عرض» في الكشف وفي ملحق الصور ورابط الزبون';
var APP_NEWS_1939='«إرسال للزبون» من الكشف صار برسالة واحدة فيها ملف PDF بوضوح تام ورابط يفتح الكشف، وفيه «🧾 عرض» يعرض صور الوصولات|لم تعد صور الوصولات في الكشف تسجّل أخطاءً وهمية في سجل «الأخطاء»';
var APP_NEWS_1945='للإدارة: «آخر دخول» صار دقيقاً (يشمل آخر فتح للتطبيق)|بطاقة نوع الاشتراك ومدته بأعلى بطاقة المكتب|«المبالغ المسجلة» صارت «عدد الحركات المسجلة»|مربعات «صحة النظام» صارت قابلة للضغط وتفتح القائمة المناسبة';
var APP_NEWS_1944='أخطاء الأجهزة التي تُرصد تلقائياً تظهر للإدارة في «صحة النظام» ضمن خانة «أخطاء الموبايل» مع إشعار عند وجود جديد';
var APP_NEWS_1943='للإدارة: الضغط 5 مرات على رقم الإصدار في «المزيد» يرسل اختباراً فارغاً من أي بيانات إلى نظام رصد الأخطاء للتأكد من عمله';
var APP_NEWS_1942='رصد الأخطاء الفنية تلقائياً (نوع الخطأ والشاشة فقط) لمعالجتها بسرعة، دون أي أسماء أو أرقام أو مبالغ أو نصوص مدخلة';
var APP_NEWS_1941='«لوحة إدارة أسس» صارت أول بند في صفحة «المزيد» تحت عنوان «الإدارة» (لحساب الإدارة فقط)';
var APP_NEWS_1940='ملحق صور الوصولات يستغل المساحة الفارغة: يبدأ مباشرة بعد نهاية الكشف في نفس الصفحة، وتُصغَّر الصورة قليلاً (دون أن تقل عن 13 سم) لتملأ ما تبقى بدل ترك صفحة شبه فارغة';
var APP_NEWS_1965='للإدارة: الخطأ الذي لم يتكرر 3 أيام يختفي من قائمة «صحة النظام» ويبقى بالسجل|زر «نسخ المفتاح» يحدّد المفتاح لتنسخه بيدك إذا رفض الهاتف النسخ، ورفض النسخ لا يُحسب خطأً';
var APP_NEWS_1964='لوحة الإدارة: اسم المشترك يظهر كاملاً، وتحته صاحب المكتب ورقم هاتفه|على الموبايل: يُثبَّت أسس أولاً ثم يكون التسجيل والدخول من التطبيق مرة واحدة، وزر واتساب لمن يحتاج مساعدة في التثبيت';
var APP_NEWS_1963='إشعارات الهاتف أشمل: الزبون الذي يحتاج إلى دفعة، وتعديل الموظف أو حذفه، وتجاوز العهدة، ودخول موظف جديد، وتفعيل اشتراكك|في «المزيد» ← «إشعارات الهاتف»: مفتاح تشغيل وإيقاف لكل نوع|الضغط على أي إشعار يفتح مكانه مباشرة';
var APP_LOG=[
 {v:'1.9.65',d:'2026-12-31',n:APP_NEWS_1965.split('|')},
 {v:'1.9.64',d:'2026-12-31',n:APP_NEWS_1964.split('|')},
 {v:'1.9.63',d:'2026-12-31',n:APP_NEWS_1963.split('|')},
 {v:'1.9.45',d:'2026-12-06',n:APP_NEWS_1945.split('|')},
 {v:'1.9.44',d:'2026-12-06',n:APP_NEWS_1944.split('|')},
 {v:'1.9.43',d:'2026-12-06',n:APP_NEWS_1943.split('|')},
 {v:'1.9.42',d:'2026-12-06',n:APP_NEWS_1942.split('|')},
 {v:'1.9.41',d:'2026-12-06',n:APP_NEWS_1941.split('|')},
 {v:'1.9.40',d:'2026-12-06',n:APP_NEWS_1940.split('|')},
 {v:'1.9.39',d:'2026-12-06',n:APP_NEWS_1939.split('|')},
 {v:'1.9.38',d:'2026-12-05',n:APP_NEWS_1938.split('|')},
 {v:'1.9.37',d:'2026-12-04',n:APP_NEWS_1937.split('|')},
 {v:'1.9.36',d:'2026-12-04',n:APP_NEWS_1936.split('|')},
 {v:'1.9.35',d:'2026-12-03',n:APP_NEWS_1935.split('|')},
 {v:'1.9.33',d:'2026-12-02',n:APP_NEWS_LATEST.split('|')},
 {v:'1.9.32',d:'2026-12-02',n:APP_NEWS_1932.split('|')},
 {v:'1.9.31',d:'2026-12-02',n:APP_NEWS_1931.split('|')},
 {v:'1.9.30',d:'2026-12-02',n:APP_NEWS_1930.split('|')},
 {v:'1.9.29',d:'2026-12-02',n:APP_NEWS_1929.split('|')},
 {v:'1.9.28',d:'2026-12-02',n:APP_NEWS_1928.split('|')},
 {v:'1.9.27',d:'2026-12-02',n:APP_NEWS_1927.split('|')},
 {v:'1.9.26',d:'2026-12-02',n:APP_NEWS_1926.split('|')},
 {v:'1.9.25',d:'2026-12-02',n:APP_NEWS_1925.split('|')},
 {v:'1.9.21',d:'2026-11-26',n:APP_NEWS_1921.split('|')},
 {v:'1.9.20',d:'2026-11-26',n:APP_NEWS.split('|')},
 {v:'1.9.19',d:'2026-11-24',n:APP_NEWS_1919.split('|')},
 {v:'1.9.18',d:'2026-11-24',n:APP_NEWS_1918.split('|')},
 {v:'1.9.17',d:'2026-11-24',n:APP_NEWS_1917.split('|')},
 {v:'1.9.16',d:'2026-11-23',n:APP_NEWS_1916.split('|')},
 {v:'1.9.15',d:'2026-11-22',n:APP_NEWS_1915.split('|')},
 {v:'1.9.14',d:'2026-11-22',n:APP_NEWS_1914.split('|')},
 {v:'1.9.13',d:'2026-11-22',n:APP_NEWS_1913.split('|')},
 {v:'1.9.12',d:'2026-11-22',n:APP_NEWS_1912.split('|')},
 {v:'1.9.11',d:'2026-11-22',n:APP_NEWS_1911.split('|')},
 {v:'1.9.10',d:'2026-11-22',n:APP_NEWS_1910.split('|')},
 {v:'1.9.9',d:'2026-11-22',n:APP_NEWS_199.split('|')},
 {v:'1.9.8',d:'2026-11-22',n:APP_NEWS_198.split('|')},
 {v:'1.9.7',d:'2026-11-22',n:APP_NEWS_197.split('|')},
 {v:'1.9.6',d:'2026-11-22',n:APP_NEWS_196.split('|')},
 {v:'1.9.5',d:'2026-11-22',n:APP_NEWS_195.split('|')},
 {v:'1.9.4',d:'2026-11-22',n:APP_NEWS_194.split('|')},
 {v:'1.9.3',d:'2026-11-22',n:APP_NEWS_193.split('|')},
 {v:'1.9.2',d:'2026-11-21',n:APP_NEWS_192.split('|')},
 {v:'1.9.1',d:'2026-11-21',n:APP_NEWS_191.split('|')},
 {v:'1.9.0',d:'2026-11-21',n:APP_NEWS_190.split('|')},
 {v:'1.8.9',d:'2026-11-21',n:APP_NEWS_189.split('|')},
 {v:'1.8.8',d:'2026-11-21',n:APP_NEWS_188.split('|')},
 {v:'1.8.7',d:'2026-11-21',n:['تحسينات بإدارة الاشتراكات وحالة الحساب']},
 {v:'1.8.6',d:'2026-11-21',n:APP_NEWS_186.split('|')},
 {v:'1.8.5',d:'2026-11-20',n:['الضغط السريع على الأرقام ما يكبّر الشاشة بعد', 'بالآيفون: الضغط على خانة الكتابة أو التاريخ ما يكبّر الشاشة']},
 {v:'1.8.4',d:'2026-11-20',n:['أصبحت كل التواريخ اختياراً لليوم والشهر والسنة بدل الكتابة باليد', 'أصبحت شاشة اختيار الكشف أكثر ترتيباً: كل دفعة وكل كشف بزر «عرض الكشف» موحّد']},
 {v:'1.8.3',d:'2026-11-20',n:['أصبحت صفحة المشروع أكثر ترتيباً: الرصيد بوضوح وأزرار مرتبة في مربعات', 'زر «إرسال للزبون» داخل كل كشف: يوصله رابط الكشف الكامل بالواتساب', 'في الإدخال السريع للصرف: أصبحت الملاحظة قبل الصورة']},
 {v:'1.8.2',d:'2026-11-20',n:['في الآيفون: أصبحت هناك مسافة تحت الساعة والبطارية أعلى الشاشة','أصبحت رسائل الواتساب للزبون أكثر ترتيباً: توقيع المهندس دون تكرار']},
 {v:'1.8.1',d:'2026-11-20',n:['أيقونة جديدة للتطبيق: الخوذة أكبر وفوق طابوق الأساس']},
 {v:'1.8.0',d:'2026-11-20',n:['تسجيل المبالغ دون إنترنت، وتُحفظ تلقائياً على السيرفر فور عودة الاتصال', 'شرح تثبيت أسس على الموبايل والحاسبة بالصور، من «المزيد» ← «كيف أثبّت التطبيق»', 'على الحاسبة: قائمة جانبية، وتكتب المبلغ من الكيبورد', 'شريط التحديث يخبرك بما تغيّر قبل التحديث', 'بعد التحديث تظهر لك قائمة «ما الجديد»', 'رقم الإصدار وحالته في «المزيد» مع زر «تحقق»']},
 {v:'1.7.1',d:'2026-11-20',n:['زر «✓ حفظ الآن» في الإدخال السريع بعد كتابة البند']},
 {v:'1.7.0',d:'2026-11-20',n:['أصبح «صرف مبلغ» و«استلام مبلغ» خطوة بخطوة بلوحة أرقام كبيرة','زر «📅 تاريخ سابق» لتسجيل مبلغ بتاريخ قديم','كلمة «متزامن» صغيرة تحت الجرس']},
 {v:'1.6.0',d:'2026-11-20',n:['زر «طلب دفعة» يرسل كشف الدفعة للزبون بالواتساب برابط','قائمة «زبائن يحتاجون دفعة» وألوان بطاقات المشاريع','كل النسخ الاحتياطية بمكان واحد + تذكير كل 14 يوماً']},
 {v:'1.5.1',d:'2026-11-20',n:['وصل استلام احترافي A5 بنسختين مع رمز QR للتحقق','رقم الوصل يظهر في كشف الحساب']}];
var APP_NOTE=APP_NEWS.split('|')[0];
function verTxt(){const s=window.__verSt;return s==='ok'?'✓ أحدث إصدار':s==='old'?'🔄 يوجد تحديث ('+(window.__verNew||'')+')':s==='chk'?'جارٍ التحقق…':''}
function verLine(){const s=window.__verSt;return `<div class="vercard ${s||''}"><div class="vc-ic">${helmet(30)}</div><div class="mid"><div class="t">الإصدار <b class="num" onclick="sentryTap()">${APP_V}</b> <button class="vc-n" onclick="verNews()">ما الجديد؟</button></div><div class="s"><span class="num">${verDate()}</span> · <span id="ver_s" class="vs ${s||''}">${verTxt()||'—'}</span></div></div>
  ${s==='old'?`<button class="vc-b up" onclick="verUpdate()">تحديث</button>`:`<button class="vc-b" onclick="verCheck(true)">تحقق</button>`}</div>`}
async function verCheck(manual){if(location.protocol!=='https:'||!/github\.io$/.test(location.hostname)){if(manual)toast('التحقق يعمل على الرابط الحي فقط');return}
  if(manual){window.__verSt='chk';if(V.v==='more')render()}
  try{const r=await fetch('./js/05-version-backup-health.js?_='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const t=await r.text();const m=t.match(/var APP_V='([^']+)'/);const n=t.match(/var APP_NEWS_LATEST='([^']*)'/)||t.match(/var APP_NEWS='([^']*)'/);
    window.__verNew=m?m[1]:'';window.__verNews=n?n[1].split('|').filter(Boolean):[];window.__verNote=window.__verNews[0]||'';window.__verSt=m&&m[1]!==APP_V?'old':'ok';
    if(V.v==='more')render();if(manual&&window.__verSt==='ok')toast('لديك أحدث إصدار ✓');
    if(window.__verSt==='old'){let sk='';try{sk=sessionStorage.getItem('asas_vskip')||''}catch(e){}if(manual||sk!==window.__verNew)verBar()}}catch(e){window.__verSt='';if(manual){toast('تعذّر التحقق، تأكد من الإنترنت');if(V.v==='more')render()}}}
function verBar(){if($('#verbar'))return;const b=document.createElement('div');b.id='verbar';b.className='verbar';
  const N=window.__verNews||[];
  b.innerHTML=`<div class="vb-h"><b>🔄 يوجد تحديث جديد <span class="num">${esc(window.__verNew||'')}</span></b></div>${N.length?`<div class="vb-l"><div class="vb-s">ما الجديد:</div><ul>${N.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
   <div class="vb-a"><button class="sk" onclick="verSkip()">تخطي</button><button onclick="verUpdate()">تحديث الآن</button></div>`;document.body.appendChild(b)}
function verSkip(){try{sessionStorage.setItem('asas_vskip',window.__verNew||'')}catch(e){}const b=$('#verbar');if(b)b.remove();toast('يمكنك التحديث لاحقاً من «المزيد»')}
async function verUpdate(){const b=$('#verbar');if(b)b.innerHTML='<div class="vb-h"><b>⏳ جارٍ التحديث…</b></div>';
  try{if(navigator.serviceWorker){const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.update().catch(()=>{})))}
    if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}}catch(e){}
  location.replace(location.pathname+'?v='+encodeURIComponent(window.__verNew||Date.now()))}
(function(){const u=new URL(location.href);if(u.searchParams.has('v')){u.searchParams.delete('v');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);}
  let seen='';try{seen=localStorage.getItem('asas_vseen')||''}catch(e){}
  if(seen&&seen!==APP_V)setTimeout(()=>{if(!$('#layer').innerHTML)verNews(true)},1800);try{localStorage.setItem('asas_vseen',APP_V)}catch(e){}})();
function verNews(fresh){const L=fresh?APP_LOG.slice(0,1):APP_LOG;
  sheet(`<h3>${fresh?'✓ تم التحديث إلى الإصدار <span class="num">'+APP_V+'</span>':'📋 ما الجديد في أسس'}</h3>${L.map((x,i)=>`<div class="vn ${i?'':'cur'}"><div class="vn-h"><b>الإصدار <span class="num">${x.v}</span></b><span class="num">${x.d}</span></div><ul>${x.n.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}
   <button class="btn y" onclick="closeSheet()">تمام</button>`)}
addEventListener('load',()=>{verCheck();setInterval(verCheck,10*60000)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')verCheck()});

/* ===== القفل بالبصمة / Face ID (على هذا الجهاز فقط) ===== */
function bioKey(){try{return localStorage.getItem('asas_bio')||''}catch(e){return ''}}
function b2u(b){let s='';new Uint8Array(b).forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function u2b(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const s=atob(t),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
async function bioSupported(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
async function bioToggle(){if(bioKey()){try{localStorage.removeItem('asas_bio')}catch(e){}toast('أُلغي القفل بالبصمة');return render()}
  if(!(await bioSupported()))return toast('هذا الجهاز أو المتصفح لا يدعم القفل بالبصمة');
  try{const cred=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'أسس'},
      user:{id:new TextEncoder().encode(String(ME&&ME.uid||'u')),name:(ME&&ME.phone)||'أسس',displayName:(ME&&ME.name)||'مستخدم'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000}});
    localStorage.setItem('asas_bio',b2u(cred.rawId));toast('تم تفعيل القفل بالبصمة ✓');render()}catch(e){toast('لم يتم تفعيل القفل بالبصمة')}}
async function bioAuth(){await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:u2b(bioKey()),transports:['internal']}],userVerification:'required',timeout:60000}})}
function bioShow(){if(!bioKey()||MODE!=='cloud'||$('#biolock'))return;const o=document.createElement('div');o.id='biolock';o.className='biolock';
  o.innerHTML=`<div class="bl-c"><div class="bl-l"><svg viewBox="0 0 512 512" width="96" height="96"><rect width="512" height="512" rx="112" fill="#1E3A66"/><g transform="translate(256 262) scale(1.22) translate(-256 -238)"><path d="M136 300 C136 205 190 150 256 150 C322 150 376 205 376 300 Z" fill="#F5B800"/><path d="M232 152 h48 v148 h-48 Z" fill="#E0A200"/><rect x="238" y="140" width="36" height="24" rx="8" fill="#F5B800"/><rect x="104" y="296" width="304" height="40" rx="20" fill="#F5B800"/><rect x="104" y="318" width="304" height="18" rx="9" fill="#E0A200"/></g></svg></div><h2>أسس مقفل</h2><p>افتح بالبصمة أو Face ID للمتابعة</p><button class="btn y" id="bl_go">🔓 فتح التطبيق</button><div class="bl-m" id="bl_m"></div><button class="btn ghost" id="bl_pw">الدخول بكلمة السر بدلاً من ذلك</button></div>`;
  document.body.appendChild(o);
  const go_=async()=>{try{await bioAuth();o.remove()}catch(e){$('#bl_m').textContent='لم يتم التحقق، حاول مرة أخرى.'}};
  $('#bl_go').onclick=go_;$('#bl_pw').onclick=async()=>{try{localStorage.removeItem('asas_bio')}catch(e){}o.remove();await doLogout()};setTimeout(go_,300)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.__hid=Date.now();else if(bioKey()&&MODE==='cloud'&&Date.now()-(window.__hid||Date.now())>300000)bioShow()});

/* ===== النسخ الاحتياطي ===== */
const TRASH_DAYS=30;
function trashLeft(d){const t=Date.parse((d&&d.at)||'');if(!t)return TRASH_DAYS;return Math.max(0,TRASH_DAYS-Math.floor((Date.now()-t)/864e5))}
function purgeOld(){if(!S)return;let n=0;for(const t of ['clients','projects','entries']){const keep=S[t].filter(r=>!(r.del&&trashLeft(r.del)<=0));n+=S[t].length-keep.length;
    for(const r of S[t])if(!keep.includes(r)&&BASE[t])delete BASE[t][r.id];S[t]=keep}if(n)save()}
const BK={list:null,busy:false};
const BK_KIND={auto:'تلقائية',manual:'يدوية',before_restore:'قبل الاسترجاع'};
function bkWhen(x){const d=new Date(x);let h=d.getHours();const ap=h>=12?'م':'ص';h=h%12||12;return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()+' · '+h+':'+String(d.getMinutes()).padStart(2,'0')+' '+ap}
async function bkLoad(){const[{data,error},o]=await Promise.all([SB.rpc('asas_backup_list',{p_org:ME.org}),SB.rpc('asas_offsite_status')]);BK.list=error?[]:data;BK.off=o.data||null;if(V.v==='backups')render()}
VIEWS.backups=()=>{if(!CAN.admin)return `<header class="top short"><div class="hdr"><div><h1>النسخ الاحتياطي</h1><p>نسخة من بياناتك على هاتفك</p></div><button class="back" onclick="go('more')">→</button></div></header><div class="wrap" style="margin-top:14px">${bkPanel(false)}<div class="card bkinfo">☁️ بيانات المكتب محفوظة على سيرفر أسس تلقائياً، والنسخ السحابية والاسترجاع عند مدير المكتب.</div></div>`;
  if(!BK.list){bkLoad()}const L=BK.list||[];const last=L[0];
  return `<header class="top short"><div class="hdr"><div><h1>النسخ الاحتياطي</h1><p>${last?'آخر نسخة: <span class="num">'+bkWhen(last.created_at)+'</span>':BK.list?'لا توجد نسخ بعد':'جارٍ التحميل…'}</p></div><button class="back" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   ${bkPanel(false)}<input type="file" id="bk-file" accept=".json,application/json" hidden onchange="bkFile(this)">
   <div class="card bkinfo"><b>كيف تُحفظ بياناتك؟</b><br>
    ☁️ كل ما تسجّله يُحفظ فوراً على سيرفر أسس، وتبقى نسخة على جهازك للعمل دون إنترنت.<br>
    🗓️ تُؤخذ <b>نسخة احتياطية تلقائية يومياً</b> على السيرفر لكل يوم فيه تعديل، وتُحفظ <b class="num">30</b> يوماً.<br>
    📦 النسخة تشمل: الزبائن، المشاريع، جميع المبالغ وسنداتها، وهوية الشركة.<br>
    🗑️ ما تحذفه يبقى في السلة <b class="num">30</b> يوماً قابلاً للاسترجاع، ثم يُحذف نهائياً.</div>
   <div class="sec" id="bk-srv"><h2>النسخ على السيرفر (${L.length})</h2></div>
   <div class="list">${L.map(b=>`<div class="li"><div class="ic">${b.kind==='auto'?'🗓️':b.kind==='manual'?'💾':'↩️'}</div><div class="mid"><div class="t"><span class="num">${bkWhen(b.created_at)}</span></div><div class="s">${BK_KIND[b.kind]||b.kind} · ${b.counts.clients} زبون · ${b.counts.projects} مشروع · ${b.counts.entries} مبلغ</div></div>
     <button class="chip n" onclick="bkSheet(${b.id})">خيارات</button></div>`).join('')||`<div class="empty">${BK.list?'لا توجد نسخ بعد. اضغط «نسخة الآن».':'…'}</div>`}</div>
  </div>`};
async function bkNow(){if(BK.busy)return;BK.busy=true;await push();const{error}=await SB.rpc('asas_backup_now',{p_org:ME.org,p_kind:'manual'});BK.busy=false;
  if(error)return toast(/too many/.test(error.message)?'أخذت نسخاً كثيرة خلال ساعة، حاول لاحقاً':'تعذّر أخذ النسخة');toast('تم أخذ نسخة احتياطية ✓');BK.list=null;render()}
function bkSheet(id){const b=(BK.list||[]).find(x=>x.id===id);sheet(`<h3>نسخة ${esc(bkWhen(b.created_at))}</h3><p class="note" style="margin:0">${BK_KIND[b.kind]} · ${b.counts.clients} زبون · ${b.counts.projects} مشروع · ${b.counts.entries} مبلغ</p>
  <button class="btn" onclick="bkDl(${id})">⬇️ تنزيل هذه النسخة كملف</button>
  <button class="btn y" onclick="bkAskRestore(${id})">↩️ استرجاع هذه النسخة</button>
  <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
async function bkGet(id){const{data,error}=await SB.rpc('asas_backup_get',{p_org:ME.org,p_id:id});if(error||!data){toast('تعذّر تحميل النسخة');return null}return data}
function saveFile(name,obj){const b=new Blob([JSON.stringify(obj)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()}
async function bkDl(id){const d=await bkGet(id);if(!d)return;saveFile('asas-backup-'+String(d.at||'').slice(0,10)+'.json',Object.assign({app:'asas'},d));dlMark();toast('تم التنزيل ✓');if(V.v==='backups')render()}
function bkAskRestore(id){(async()=>{const d=await bkGet(id);if(d)bkMode(d)})()}
function bkFile(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f)return;const r=new FileReader();r.onload=()=>{let d=null;try{d=JSON.parse(r.result)}catch(e){}
  if(d&&d.v===1&&Array.isArray(d.clients)&&Array.isArray(d.projects)&&Array.isArray(d.entries)){d={co:d.co,clients:d.clients,projects:d.projects,entries:d.entries}}else d=null;
  if(!d)return toast('الملف غير صالح');bkMode(d)};r.readAsText(f)}
async function bkRestore(d,mode){if(mode==='del'&&!bkDelCount(d))return toast('لا يوجد شيء محذوف للاسترجاع');toast('جارٍ الاسترجاع…');await push();const{error}=await SB.rpc('asas_backup_now',{p_org:ME.org,p_kind:'before_restore'});if(error)return toast('تعذّر أخذ نسخة قبل الاسترجاع، لم يتغيّر شيء');
  if(mode==='del'){let n=0;for(const t of ['clients','projects','entries'])for(const x of (d[t]||[])){if(!x||!x.id||x.del)continue;const i=S[t].findIndex(r=>r.id===x.id);if(i<0){S[t].push(JSON.parse(JSON.stringify(x)));n++}else if(S[t][i].del){S[t][i]=JSON.parse(JSON.stringify(x));n++}}
    save();await push();BK.list=null;go('home');return toast(pendingCount()?'رجع '+n+' عنصر، وسيُحفظ على السيرفر عند توفر الإنترنت':'رجع '+n+' عنصر محذوف ✓ وباقي بياناتك ما تغيّرت')}
  const by=S.me||'استرجاع';for(const t of ['clients','projects','entries']){const src=(d[t]||[]).filter(x=>x&&x.id);const ids=new Set(src.map(x=>x.id));
    for(const r of S[t])if(!ids.has(r.id)&&!r.del)r.del={at:today(),by:'استرجاع نسخة'};
    for(const x of src){const i=S[t].findIndex(r=>r.id===x.id);if(i>=0)S[t][i]=JSON.parse(JSON.stringify(x));else S[t].push(JSON.parse(JSON.stringify(x)))}}
  if(d.co&&CAN.admin)S.co=Object.assign({},S.co,d.co);save();await push();BK.list=null;go('home');toast(pendingCount()?'استُرجعت النسخة وستُحفظ على السيرفر عند توفر الإنترنت':'تم استرجاع النسخة ✓')}


/* ===== حالة النسخ (يدوية، سحابية، خارجية) ===== */
function dlKey(){return 'asas_dl_'+(ME&&ME.org)}
function dlMark(){try{localStorage.setItem(dlKey(),new Date().toISOString())}catch(e){}}
function dlLast(){try{return localStorage.getItem(dlKey())||''}catch(e){return ''}}
function agoTxt(x){if(!x)return '';const d=Math.floor((Date.now()-Date.parse(x))/864e5);return d<=0?'اليوم':d===1?'أمس':'قبل <span class="num">'+d+'</span> يوماً'}
function bkStatus(){const L=BK.list||[];const auto=L.find(b=>b.kind==='auto');const man=dlLast();const off=BK.off;
  const row=(ok,t,sub)=>`<div class="bks"><div class="mid"><div class="t">${t}</div><div class="s">${sub}</div></div><b class="${ok===true?'ok':ok===false?'no':'na'}">${ok===true?'✓':ok===false?'✕':'—'}</b></div>`;
  const fresh=x=>x&&Date.now()-Date.parse(x)<2.2*864e5;
  const all=fresh(auto&&auto.created_at)&&off&&off.ok&&fresh(off.at);
  return `<div class="bkbox ${all?'good':''}">${all?'<div class="bkok">بياناتك محمية. آخر نسخة '+agoTxt(auto.created_at)+'.</div>':''}<div class="st-h3" style="margin:2px 0 8px">حالة النسخ</div>
   ${row(man?true:false,'نسخة يدوية (ملف على جهازك)',man?'<span class="num">'+man.slice(0,10)+'</span> · '+agoTxt(man):'لم تُحفظ بعد — اضغط «تنزيل ملف»')}
   ${row(auto?fresh(auto.created_at):false,'نسخة سحابية تلقائية (يومياً)',auto?'<span class="num">'+auto.created_at.slice(0,10)+'</span> · '+agoTxt(auto.created_at):BK.list?'تُؤخذ أول نسخة الليلة':'…')}
   ${row(off?(off.ok&&fresh(off.at)):null,'نسخة خارجية مشفّرة (GitHub، ليلياً)',off?'<span class="num">'+String(off.at).slice(0,10)+'</span> · '+agoTxt(off.at)+(off.ok?'':' · <b style="color:var(--red)">فشلت آخر محاولة</b>'):'…')}</div>`}

/* ===== إدخال سريع خطوة بخطوة ===== */
let Q=null;
function qStart(kind,pid){const recentP=()=>{const es=live(S.entries).slice().sort((a,b)=>(b.ts||0)-(a.ts||0));const e=es.find(e=>P(e.pid)&&!P(e.pid).done);return e?e.pid:(activeProjects()[0]||{}).id||''};
  Q={kind,step:0,amt:0,pid:pid||recentP(),det:'',att:'',atts:[],note:'',by:'',oth:false,src:'الصندوق',date:today(),fixP:!!pid};go('quick')}
function qSteps(){return Q.kind==='out'?['amt','pid','det','note','att']:['amt','pid','src']}
const QT={amt:'المبلغ',pid:'المشروع',det:'على ماذا صرفت؟',att:'صورة الوصل',note:'ملاحظة',src:'طريقة الاستلام'};
function qRecentDets(){const seen=new Set(),out=[];for(const e of live(S.entries).filter(e=>e.kind==='out').sort((a,b)=>(b.ts||0)-(a.ts||0))){const d=(e.det||'').trim();if(d&&!seen.has(d)){seen.add(d);out.push(d)}if(out.length>=8)break}return out}
function qProjects(){const last={};for(const e of live(S.entries))last[e.pid]=Math.max(last[e.pid]||0,e.ts||0);return activeProjects().slice().sort((a,b)=>(last[b.id]||0)-(last[a.id]||0))}
VIEWS.quick=()=>{if(!Q)return VIEWS.home();const st=qSteps(),k=st[Q.step],isIn=Q.kind==='in',last=Q.step===st.length-1;
  const dots=st.map((s,i)=>`<i class="${i<Q.step?'d':i===Q.step?'on':''}"></i>`).join('');let body='';
  if(k==='amt'){
    body=`<div class="qamt ${isIn?'in':'out'}"><b id="q-amt">${Q.amt?fmt(Q.amt):'0'}</b><span>${OS()}</span></div><div class="qw" id="q-w">${Q.amt?words(Q.amt)+' '+OW()+'':'اكتب المبلغ'}</div>
     <div class="qpad">${['1','2','3','4','5','6','7','8','9','000','0','⌫'].map(x=>`<button onclick="qKey('${x}')" class="${x==='⌫'?'bk':''}">${x}</button>`).join('')}</div>
     <div class="qdate"><span>التاريخ</span>${dpk('q-date',Q.date)}</div>`}
  else if(k==='pid'){body=pgGrid({ps:qProjects(),cur:Q.pid,office:!isIn&&!pvSolo(),all:!!Q.all,fn:'qPick',allFn:'qAll'})}
  else if(k==='det'){body=qDetBody()}
  else if(k==='att'){body=`${attThumbs({atts:Q.atts,att:Q.att},'q')}<label class="qcam ${(Q.atts||[]).length?'qcam2':''}" onclick="attChoose('q-att')">${(Q.atts||[]).length?'➕<b>إضافة صورة أخرى</b>':'📷<b>صوّر الوصل</b><span>اختياري</span>'}</label><input id="q-att-cam" type="file" accept="image/*" capture="environment" hidden onchange="qAtt(this)"><input id="q-att-lib" type="file" accept="image/*" multiple hidden onchange="qAtt(this)">`}
  else if(k==='note'){body=`<textarea id="q-note" class="qin" rows="3" placeholder="اختياري: أي تفصيل تريد تتذكره">${esc(Q.note)}</textarea>`}
  else if(k==='src'){const cc=C((P(Q.pid)||{}).cid)||{};body=`<div class="qlist">${[['الصندوق','💵 نقداً'],['حساب المصرف','🏦 تحويل للمصرف']].map(([v,t])=>`<button class="qopt ${Q.src===v?'on':''}" onclick="Q.src='${v}';qNext()"><b>${t}</b></button>`).join('')}</div>`}
  const req=k==='amt'||k==='pid';const p=P(Q.pid),c=p&&C(p.cid);
  return `<header class="top short"><div class="hdr"><div><h1>${isIn?'استلمت مبلغ':'صرفت مبلغ'}</h1><p>خطوة <span class="num">${Q.step+1}</span> من <span class="num">${st.length}</span>${Q.amt&&k!=='amt'?' · <b class="num">'+fmt(Q.amt)+'</b> '+OS()+'':''}</p></div><button class="back" aria-label="إغلاق" onclick="Q=null;go('home')">✕</button></div></header>
  <div class="wrap qwrap"><div class="qdots">${dots}</div>${qOnBar(k)}${isIn&&k==='src'?byPickH(Q.oth,Q.by,'q'):''}<h2 class="qh">${k==='pid'&&!isIn?'يُحسب هذا المصروف على:':k==='det'&&Q.pid==='office'?'التفاصيل (مثلاً: أجور العامل أحمد)':QT[k]}</h2>${body}
   <div class="qfoot"><button class="btn ${isIn?'gin':'y'} qgo" onclick="${last?'qSave()':'qNext()'}">${last?'✓ حفظ':'التالي ←'}</button>${!last&&Q.step>=2?`<button class="btn qnow" onclick="qSave()">✓ حفظ الآن <small>بدون ${st.slice(Q.step+1).map(x=>x==='att'?'صورة':x==='note'?'ملاحظة':QT[x]).join(' و')}</small></button>`:''}</div>
   <div class="qnav"><button onclick="qBack()" ${Q.step?'':'disabled'}>→ رجوع</button>${req?'':`<button onclick="qSkip()">تخطي</button>`}<button onclick="qFull()">النموذج الكامل</button></div></div>`};
function qRead(){const d=$('#q-det');if(d)Q.det=d.value.trim();const qb=$('#q-by');if(qb)Q.by=qb.value.trim();const n=$('#q-note');if(n)Q.note=n.value.trim()}
function qKey(x){if(x==='⌫')Q.amt=Math.floor(Q.amt/10);else{const v=+(String(Q.amt||'')+x);if(v<1e12)Q.amt=v}
  $('#q-amt').textContent=Q.amt?fmt(Q.amt):'0';$('#q-w').textContent=Q.amt?words(Q.amt)+' '+OW()+'':'اكتب المبلغ'}
function qDatePick(){const [y,m,d]=Q.date.split('-').map(Number);const cy=new Date().getFullYear();
  const sel=(id,from,to,v,lab)=>`<div class="qds"><label for="${id}">${lab}</label><select id="${id}" class="num">${Array.from({length:to-from+1},(_,i)=>from+i).map(n=>`<option ${n===v?'selected':''}>${n}</option>`).join('')}</select></div>`;
  sheet(`<h3>📅 اختر تاريخ الصرف أو الاستلام</h3><p class="note" style="margin:0">تقدر تسجّل مبلغ بأي تاريخ سابق.</p><div class="qdrow">${sel('qd-d',1,31,d,'اليوم')}${sel('qd-m',1,12,m,'الشهر')}${sel('qd-y',cy-3,cy,y,'السنة')}</div>
   <button class="btn y" onclick="qDateSet()">✓ اعتماد التاريخ</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function qDateSet(){const v=`${$('#qd-y').value}-${String($('#qd-m').value).padStart(2,'0')}-${String($('#qd-d').value).padStart(2,'0')}`;
  if(!okDate(v)||isNaN(Date.parse(v))||new Date(v+'T00:00:00').getDate()!==+$('#qd-d').value)return toast('التاريخ غير صحيح');if(v>today())return toast('لا يمكن اختيار تاريخ بعد اليوم');
  Q.date=v;closeSheet();render()}
function qDate(b){Q.date=today(new Date(Date.now()-b*864e5));render()}
function qAtt(inp){const fs=[...(inp.files||[])];if(!fs.length)return;qRead();
  Promise.all(fs.map(attRead)).then(r=>{Q.atts=(Q.atts||[]).concat(r.filter(Boolean));Q.att=Q.atts[0]||'';inp.value='';render()})}
function qAttDel(i){qRead();const L=(Q.atts||[]).slice();L.splice(i,1);Q.atts=L;Q.att=L[0]||'';render()}
function qNext(){qRead();const k=qSteps()[Q.step];if(k==='amt'&&!Q.amt)return toast('اكتب المبلغ');if(k==='pid'&&!Q.pid)return toast('اختر المشروع');
  if(Q.step>=qSteps().length-1)return qSave();Q.step++;if(qSteps()[Q.step]==='pid'&&Q.fixP&&Q.pid)Q.step++;render()}
function qBack(){qRead();if(Q.step>0){Q.step--;if(qSteps()[Q.step]==='pid'&&Q.fixP&&Q.step>0)Q.step--}render()}
function qSkip(){qRead();const k=qSteps()[Q.step];if(k==='det')Q.det='';if(k==='att'){Q.att='';Q.atts=[]}if(k==='note')Q.note='';if(Q.step>=qSteps().length-1)return qSave();Q.step++;render()}
function qBase(){const p=P(Q.pid),c=p&&C(p.cid);const isIn=Q.kind==='in';
  return{id:null,kind:Q.kind,pid:Q.pid,amt:Q.amt,date:Q.date,det:Q.det||(isIn?'دفعة':''),cat:isIn||Q.pid==='office'?'':autoCat(Q.det),catSet:false,party:isIn&&c?(Q.oth&&Q.by?Q.by:cName(c)):'',docType:isIn?'دون مستند':((Q.atts||[]).length?'فاتورة':'دون مستند'),docNo:'',mat:'',qty:'',unit:'',src:Q.src,att:(Q.atts||[])[0]||'',atts:(Q.atts||[]).slice(),note:Q.note,rcv:isIn?(S.me||''):undefined}}
function qSave(){qRead();if(Q.kind==='in'&&Q.oth&&!Q.by){Q.step=qSteps().indexOf('src');render();return toast('اكتب اسم الشخص الذي سلّم المبلغ')}if(!Q.amt){Q.step=0;render();return toast('اكتب المبلغ')}if(!Q.pid)return toast('اختر المشروع');
  F=Object.assign(qBase(),{quick:true});if(F.rcv===undefined)delete F.rcv;Q=null;entrySave()}
function qFull(){qRead();const b=qBase();if(b.rcv===undefined)delete b.rcv;Q=null;go('entry',{kind:b.kind,pid:b.pid});Object.assign(F,b,{amt:b.amt||0,det:b.det==='دفعة'?'':b.det,docType:attsOf(b).length?'فاتورة':F.docType});render()}

/* ===== تذكير كل 14 يوماً بتنزيل نسخة على الجوال ===== */
const DL_EVERY=14;
function lsGet(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function dlRemind(){if(MODE!=='cloud'||!ME||!ME.org)return '';const fk='asas_dlfirst_'+ME.org,sk='asas_dlsnooze_'+ME.org;
  if(!lsGet(fk))lsSet(fk,new Date().toISOString());const last=dlLast();const base=last||lsGet(fk);
  const days=Math.floor((Date.now()-Date.parse(base))/864e5);if(days<DL_EVERY)return '';
  const sn=lsGet(sk);if(sn&&Date.now()<Date.parse(sn))return '';
  return `<div class="dlrem"><div class="dli">💾</div><div class="mid"><b>${last?'صار لك <span class="num">'+days+'</span> يوماً دون نسخة على هاتفك':'لم تنزّل أي نسخة على هاتفك بعد'}</b><span>نزّل نسخة من بياناتك كل أسبوعين لتبقى لديك حتى دون إنترنت.</span>
    <div class="dlb"><button class="y" onclick="dlBackup();render()">⬇️ تنزيل الآن</button><button onclick="dlSnooze()">لاحقاً</button></div></div></div>`}
function dlSnooze(){lsSet('asas_dlsnooze_'+ME.org,new Date(Date.now()+3*864e5).toISOString());toast('سنذكّرك بعد 3 أيام');render()}

/* ===== لوحة النسخ الموحّدة (المهندس والإدارة) ===== */
function bkPanel(admin){const fresh=x=>x&&Date.now()-Date.parse(x)<2.2*864e5;
  const man=admin?admDl():dlLast();const L=BK.list||[];const auto=admin?(HL.d&&HL.d.last_backup?{created_at:HL.d.last_backup}:null):L.find(b=>b.kind==='auto');
  const off=admin?(HL.d&&HL.d.offsite):BK.off;const can=admin||CAN.admin;
  const row=(ic,ok,t,sub)=>`<div class="bks"><div class="bic">${ic}</div><div class="mid"><div class="t">${t}</div><div class="s">${sub}</div></div><b class="${ok===true?'ok':ok===false?'no':'na'}">${ok===true?'✓':ok===false?'✕':'—'}</b></div>`;
  const offOk=!!(off&&off.ok&&fresh(off.at)),autoOk=!!(auto&&(fresh(auto.created_at)||(admin&&offOk)));const all=man&&autoOk&&offOk;
  return `<div class="bkbox ${all?'good':''}">${all?'<div class="bkok">✅ '+(admin?'بيانات كل المكاتب محمية':'بياناتك محمية')+' بثلاث نسخ.</div>':''}<div class="bkhd"><b>حالة النسخ</b><span>${admin?'كل المكاتب':'مكتبك'}</span></div>
   ${row('📱',man?fresh(man)||null:false,'نسخة يدوية على جهازك',man?'آخر تنزيل <span class="num">'+man.slice(0,10)+'</span> · '+agoTxt(man):'لم تُنزَّل بعد · اضغط «تنزيل على جوالي»')}
   ${can?row('☁️',auto?autoOk:false,'نسخة سحابية تلقائية (يومياً)',auto?'<span class="num">'+String(auto.created_at).slice(0,10)+'</span> · '+agoTxt(auto.created_at)+' · تُحفظ 30 يوماً'+(admin&&!fresh(auto.created_at)?' · لا تغيير منذ ذلك':''):(admin||BK.list)?'تُؤخذ أول نسخة الليلة':'…'):''}
   ${can?row('🔐',off?(off.ok&&fresh(off.at)):null,'نسخة خارجية مشفّرة (GitHub، ليلياً)',off?'<span class="num">'+String(off.at).slice(0,10)+'</span> · '+agoTxt(off.at)+' · تُحفظ 90 يوماً'+(off.ok?'':' · <b style="color:var(--red)">فشلت آخر محاولة</b>'):'…'):''}
   ${admin?row('🔁',HL.d&&HL.d.restore_check?(HL.d.restore_check.ok&&Date.now()-Date.parse(HL.d.restore_check.at)<35*864e5):null,'فحص الاسترجاع الشهري',HL.d&&HL.d.restore_check?(HL.d.restore_check.ok?'آخر فحص ناجح '+agoTxt(HL.d.restore_check.at):'<b style="color:var(--red)">فشل آخر فحص</b>'):'يتأكد أول كل شهر إن النسخة تنفتح وكاملة · بعد «ارفع»'):''}
   <div class="bkacts">${admin?`<button class="y" onclick="admExport()">⬇️ تنزيل نسخة كاملة على جوالي</button><button onclick="bkToolSheet()">💾 كل طبقات الحماية</button><button onclick="offKey()">🔑 مفتاح النسخة الخارجية</button>`
     :`<button class="y" onclick="dlBackup()">⬇️ تنزيل على جوالي</button>${can?`<button onclick="bkNow()">☁️ حفظ سحابي الآن</button><button onclick="bkRestoreMenu()">↩️ استرجاع</button>`:''}`}</div></div>`}
function bkRestoreMenu(){sheet(`<h3>↩️ استرجاع نسخة</h3><p class="note" style="margin:0">قبل أي استرجاع تُؤخذ نسخة من وضعك الحالي، فلا يضيع شيء.</p>
  <button class="btn" onclick="closeSheet();document.getElementById('bk-srv')&&document.getElementById('bk-srv').scrollIntoView({behavior:'smooth'})">☁️ من النسخ على السيرفر (اختر التاريخ)</button>
  <button class="btn ghost" onclick="closeSheet();$('#bk-file').click()">📂 من ملف على جوالي</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function admKey(){return 'asas_admdl'}
function admDl(){try{return localStorage.getItem(admKey())||''}catch(e){return ''}}
async function admExport(){toast('جارٍ تجهيز النسخة الكاملة…');const{data,error}=await SB.rpc('asas_admin_export');if(error||!data)return toast('تعذّر تجهيز النسخة');
  saveFile('asas-all-'+today()+'.json',data);try{localStorage.setItem(admKey(),new Date().toISOString())}catch(e){}toast('تم التنزيل ✓');render()}

/* ===== صور الوصولات: تُرفع إلى مخزن السيرفر بدل حفظها داخل المبلغ ===== */
async function attUpload(){if(MODE!=='cloud'||!navigator.onLine)return;
  for(const e of S.entries){if(e.del||!attPendAny(e))continue;const L=attsOf(e),N=[];let ch=false;
    for(let i=0;i<L.length;i++){let a=L[i];
      if(String(a).startsWith('data:')){try{const blob=await (await fetch(a)).blob();const path=ME.org+'/'+e.id+'-'+i+'-'+Date.now().toString(36)+'.jpg';
        const{error}=await SB.storage.from('asas-receipts').upload(path,blob,{contentType:'image/jpeg',upsert:false});
        if(!error){a='sb:'+path;ATT[path]=null;ch=true}}catch(err){}}
      N.push(a)}
    if(ch){e.att=N[0]||'';if(Array.isArray(e.atts)||N.length>1)e.atts=N}}}
const ATT={};
async function attShow(){for(const im of document.querySelectorAll('img[data-sb]')){const p=im.dataset.sb;
  try{if(!ATT[p]){const{data}=await SB.storage.from('asas-receipts').createSignedUrl(p,3600);ATT[p]=data&&data.signedUrl}if(ATT[p])im.src=ATT[p]}catch(e){}}}

/* ===== طلب التجديد يُسجَّل عند الضغط على إرسال الوصل ===== */
function renewReq(){if(MODE==='cloud'&&CAN.admin)SB.rpc('asas_renew_request',{p_org:ME.org,p_note:(S.co.short||S.co.name||'')}).then(()=>{},()=>{})}

/* ===== سجل أخطاء التطبيق (يظهر للمدير في صحة النظام) ===== */
var ERRN=0;
function logErr(msg,src){if(MODE!=='cloud'||!ME||ERRN>=10)return;ERRN++;try{SB.rpc('asas_log_error',{p_msg:String(msg||'').slice(0,500),p_src:String(src||'').slice(0,300),p_ver:APP_V,p_ua:navigator.userAgent.slice(0,200),p_org:ME.org}).then(()=>{},()=>{})}catch(e){}}
addEventListener('error',e=>{if(e.target&&e.target!==window&&String(e.target.src||'').startsWith('sb:'))return;const er=e.error;let m=e.message||'';if(er&&er.stack)m=(er.message||m)+' | '+String(er.stack).split('\n').slice(0,4).join(' « ');else if(m==='Script error.'||!m){const t=e.target;m=(t&&t!==window&&(t.src||t.href))?'تعذّر تحميل ملف: '+(t.src||t.href):'Script error (ملف خارجي) · الشاشة: '+(V&&V.v||'')+(document.querySelector('.sheet h3')?' · '+document.querySelector('.sheet h3').textContent.slice(0,40):'')}logErr(m,(e.filename||'').split('/').pop()+':'+e.lineno+':'+(e.colno||0))},true);
addEventListener('unhandledrejection',e=>{const r=e.reason;logErr('Promise: '+(r&&(r.message||r))+(r&&r.stack?' | '+String(r.stack).split('\n').slice(0,4).join(' « '):''),'promise · '+(V&&V.v||''))});

/* ===== تذكير المكاتب قبل انتهاء الاشتراك (واتساب) ===== */
function soonOrgs(){return (ADM.orgs||[]).filter(o=>{const n=dLeft(o);return n<=7&&n>=-3&&!(o.phone&&IS_ADMIN&&false)})}
function remindMsg(o){const n=dLeft(o),paid=o.paid_until&&o.paid_until>=o.trial_until;const what=paid?'اشتراككم في نظام أسس':'الفترة التجريبية لنظام أسس';
  return `السلام عليكم ${o.owner?'م. '+o.owner:''}\nنودّ تذكيركم بأن ${what} ${n>0?'ينتهي بعد '+n+(n===1?' يوم':' أيام'):'قد انتهى'}${o.name?' ('+o.name+')':''}.\nبياناتكم محفوظة بالكامل، وللاستمرار في إضافة المبالغ يرجى التجديد بتحويل المبلغ عبر ماستر كارد إلى الرقم ${PLATFORM.phone} وإرسال صورة الوصل.\nالأسعار: فرد 30,000 · فريق 65,000 · مكتب 135,000 (لثلاثة أشهر).\nمع التقدير، إدارة أسس`}
function remindList(){const L=soonOrgs().sort((a,b)=>dLeft(a)-dLeft(b));
  sheet(`<h3>⏰ تذكير المكاتب قبل انتهاء الاشتراك</h3><p class="note" style="margin:0">المكاتب التي تنتهي خلال 7 أيام أو انتهت قبل أيام قليلة. اضغط «تذكير» لفتح الواتساب برسالة جاهزة.</p>
   <div class="list">${L.map(o=>{const n=dLeft(o);return `<div class="li"><div class="mid"><div class="t">${esc(o.name)}</div><div class="s">${esc(o.owner)} · <span class="num">${esc(o.phone)}</span> · ${n>0?'باقٍ <span class="num">'+n+'</span> يوم':'<b style="color:var(--red)">منتهٍ</b>'}</div></div>
     <a class="chip" style="background:#25D366;color:#fff;text-decoration:none" href="https://wa.me/${esc(waNum(o.phone))}?text=${encodeURIComponent(remindMsg(o))}" target="_blank" rel="noopener">💬 تذكير</a></div>`}).join('')||'<div class="empty">لا توجد مكاتب تنتهي قريباً ✓</div>'}</div>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}

/* ===== صحة النظام (للمدير) ===== */
var HL={d:null};
async function hlLoad(){const{data,error}=await SB.rpc('asas_admin_health');HL.d=error?{err:error.message}:data;if(V.v==='health')render()}
const MB=b=>(b/1048576);
VIEWS.health=()=>{if(!IS_ADMIN)return VIEWS.home();if(!HL.d){hlLoad();return `<header class="top short"><div class="hdr"><div><h1>صحة النظام</h1><p>لحظة…</p></div><button class="back" onclick="go('admin')">→</button></div></header><div class="wrap" style="margin-top:14px"><div class="card empty">جارٍ التحميل…</div></div>`}
  const d=HL.d;if(d.err)return `<header class="top short"><div class="hdr"><div><h1>صحة النظام</h1></div><button class="back" onclick="go('admin')">→</button></div></header><div class="wrap" style="margin-top:14px"><div class="card empty">تعذّر التحميل</div></div>`;
  const used=MB(d.db_bytes),lim=MB(d.limit_bytes),left=Math.max(0,lim-used),pct=used/lim*100;
  const per=Math.max(0.25,MB(d.data_bytes)/Math.max(1,d.orgs));const more=Math.floor(left/per);
  const lvl=pct<60?'good':pct<85?'warn':'bad';
  const tile=(l,v,cls)=>`<div class="hti ${cls||''}"><span>${l}</span><b class="num">${v}</b></div>`;
  const off=d.offsite;const f=x=>x?bkWhen(x):'—';
  return `<header class="top short"><div class="hdr"><div><h1>🩺 صحة النظام</h1><p>تحديث: <span class="num">${bkWhen(new Date().toISOString())}</span></p></div><button class="back" onclick="go('admin')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="hdb ${lvl}"><div class="hdr2"><b>حجم قاعدة البيانات</b><span><b class="num">${used.toFixed(1)}</b> ميغا من <b class="num">${lim.toFixed(0)}</b></span></div>
    <div class="hbar"><i style="width:${Math.max(1.5,Math.min(100,pct)).toFixed(1)}%"></i></div>
    <div class="hdr2"><span>المتبقي: <b class="num">${left.toFixed(0)} ميغا</b></span><span>مستخدم: <b class="num">${pct.toFixed(1)}%</b></span></div>
    <p>الخطة المجانية 500 ميغا. تكفي تقريباً لنحو <b class="num">${more.toLocaleString('en')}</b> مكتب إضافي (تقدير حسب متوسط المكتب الحالي <span class="num">${per.toFixed(2)}</span> ميغا).${pct>=80?' <b>اقترب الحد: يُنصح بالاشتراك في Supabase Pro.</b>':''}</p></div>
   <div class="hgrid">
    ${tile('المكاتب المسجّلة',d.orgs)}${tile('الفعّالون الآن',d.active)}
    ${tile('المشتركون (مدفوع)',d.paid)}${tile('المستخدمون',d.users)}
    ${tile('جدد (24 ساعة)',d.new_24h)}${tile('جدد (7 أيام)',d.new_7d)}
    ${tile('تنتهي خلال 7 أيام',d.expiring_7d,d.expiring_7d?'warn':'')}${tile('طلبات تجديد معلّقة',d.renewals,d.renewals?'warn':'')}
    ${tile('عدد الحركات المسجلة',d.entries)}${tile('المشاريع',d.projects)}
    ${tile('صور الوصولات ('+MB(d.storage_bytes).toFixed(1)+' ميغا من 1000)',d.storage_files)}${tile('النسخ على السيرفر',d.backups)}
   </div>
   <div class="sec"><h2>💾 النسخ الاحتياطي</h2></div>
   ${bkPanel(true)}
   <p class="note" style="margin:0">احفظ ملف المفتاح والنسخة الكاملة في مكان آمن خارج الهاتف (مثل Google Drive أو بريدك). النسخ الخارجية: GitHub ← Actions ← Nightly offsite backup.</p>
   ${typeof errPanel==='function'?errPanel(d):''}
   <button class="btn ghost" onclick="HL.d=null;ERRS.items=null;render()">↻ تحديث</button>
  </div>`};
async function offKey(){const{data,error}=await SB.rpc('asas_admin_offsite_key');if(error||!data)return toast('تعذّر تحميل المفتاح');
  const txt=`مفتاح فك تشفير النسخة الخارجية لنظام أسس\n================================\n${data}\n\nأين النسخ؟ github.com/awdxawdx2468-ui/asas ← Actions ← Nightly offsite backup ← Artifacts\nفك التشفير (على كمبيوتر):\nopenssl enc -d -aes-256-cbc -pbkdf2 -pass pass:"المفتاح" -in asas-backup-XXXX.json.gz.enc | gunzip > asas-backup.json\n\nلا تشارك هذا الملف مع أحد.\n`;
  const b=new Blob([txt],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='asas-offsite-key.txt';document.body.appendChild(a);a.click();a.remove();toast('تم تنزيل ملف المفتاح ✓')}


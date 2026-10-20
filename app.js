(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var GOAL = 5;

  /* ------------------------------------------------------------------
     Copy. English lives in index.html (captured on load); Arabic below.
     ------------------------------------------------------------------ */
  var AR = {
    'skip': 'انتقل للمحتوى',
    'nav.how': 'إزاي بيشتغل',
    'nav.faq': 'أسئلة',
    'nav.me': 'دعواتي',
    'f.refCode': 'كود الدعوة',
    'form.already': 'سجّلت قبل كده؟ هات لينك الدعوة بتاعك',
    'look.title': 'هات لينك الدعوة بتاعك',
    'look.text': 'اكتب الإيميل اللي سجّلت بيه، وهنبعتلك لينك الدعوة بتاعك وتشوف مين سجّل بيه.',
    'look.submit': 'ابعتلي اللينك',
    'look.sent': 'شوف الإيميل بتاعك. لو الإيميل ده في القائمة، لينك الدعوة في الطريق. مش لاقيه؟ بص في All Mail والـ Spam.',
    'done.ig': 'تابع <b dir="ltr">@wantd.eg</b> عشان أخبار الإطلاق',
    'look.back': '→ ارجع للتسجيل',
    'done.joined': 'سجّلوا من اللينك بتاعك',
    'done.code': 'الكود',
    'done.saveHint': 'نصيحة: بعتنالك على الإيميل لينك خاص "شوف مين سجّل"، تقدر تتابع منه من أي موبايل.',
    'pro.w1': '<b>تظهر الأول</b> في قائمة كل شركة',
    'pro.w2': '<b>تعرف أنهي شركات شافت</b> بروفايلك',
    'pro.w3': '<b>معلومات المرتبات</b>: الشركات بتدفع كام في مجالك ومنطقتك',
    'pro.w5': '<b>تتطابق مع وظايف أكتر</b>، مش بس اختيارك الأول',
    'pro.w6': '<b>مراجعة البروفايل والفيديو</b> من فريق wantd',
    'pro.w8': '<b>شارة Pro موثّقة</b> بتخليك مميز',
    'pro.h1': '<b>إعلانات وظايف مميزة</b> في الأول قدام المرشحين',
    'pro.h2': '<b>وصول لـ Open to Offers</b>: ناس شغّالة ومستعدة لفرصة أحسن',
    'pro.h3': '<b>قوايم مرشحين متفرزة</b> لكل وظيفة',
    'pro.h4': '<b>مؤشرات المرتبات</b> لكل وظيفة بتوظّف فيها',
    'pro.h5': '<b>جدولة مقابلات بالجملة</b> بضغطة واحدة',
    'pro.h6': '<b>وظايف من غير حد</b> وحسابات لفريقك',
    'pro.h7': '<b>شارة شركة موثّقة</b> المرشحين بيثقوا فيها',
    'pro.h8': '<b>مسؤول توظيف مخصص</b> ليكم على واتساب',
    'faq.w7q': 'أشوف مين سجّل من الدعوة بتاعتي إزاي؟',
    'faq.w7a': 'دوس "دعواتي" فوق في الصفحة من نفس الموبايل اللي سجّلت منه. ولو من موبايل تاني، افتح لينك "شوف مين سجّل" في إيميل الترحيب، أو دوس "سجّلت قبل كده؟ هات لينك الدعوة بتاعك" تحت الفورم وهنبعتهولك تاني.',
    'price.pro': 'wantd Pro',
    'price.month': '٧٩ جنيه / الشهر',
    'price.three': '٣ شهور Pro',
    'price.total': '٢٣٧ جنيه',
    'price.you': 'ليك، لما ٥ من صحابك يسجّلوا',
    'price.free': '٠ جنيه',
    'price.note': 'مكافأة الأعضاء المؤسسين، بس للي في القائمة المبكرة وعزم ٥ من صحابه.',
    'pro.cardWas': '<s>٢٣٧ جنيه</s> ٠ جنيه',
    'done.worth': 'Pro بـ<b>٧٩ جنيه في الشهر</b>. هتوفّر <b>٢٣٧ جنيه</b>.',
    'sug.title': 'تبعته لمين؟',
    'sug.uni': 'جروبات الجامعة والكلية',
    'sug.uniHint': 'جروب الدفعة والكلية والأنشطة الطلابية',
    'sug.friends': 'صحابك اللي بيدوّروا على شغل',
    'sug.friendsHint': 'أي حد بيقدّم في كل حتة دلوقتي',
    'sug.coworkers': 'زمايلك في الشغل',
    'sug.coworkersHint': 'اللي مستنيين عرض أحسن من غير ما يقولوا',
    'sug.family': 'جروب العيلة',
    'sug.familyHint': 'ولاد العم والإخوات اللي بيدوّروا على شغل',
    'sug.hr': 'صحابك في الـHR والتوظيف',
    'sug.hrHint': 'ناس بتوظّف في شركات تانية',
    'sug.founders': 'أصحاب الشركات والبيزنس',
    'sug.foundersHint': 'أي حد هيوظّف السنة دي',
    'sug.seekers': 'ناس بتدوّر على شغل',
    'sug.seekersHint': 'بيسجّلوا ببلاش وبيتحسبوا من الـ٥ بتوعك',
    'sug.linkedin': 'LinkedIn',
    'sug.linkedinHint': 'انشره لشبكتك',
    'sug.tipWork': 'أسرع طريقة للـ٥: ابعت اللينك في جروب الجامعة أو الدفعة على واتساب.',
    'sug.tipHire': 'أسرع طريقة للـ٥: ابعته لصحابك في الـHR وأصحاب الشركات اللي تعرفهم.',
    'f.salary': 'مرتبك الشهري الحالي',
    'f.egp': 'جنيه / الشهر',
    'f.salaryHint': 'سرّي: الشركات مش هتشوفه. هنبعتلك بس العروض اللي بتدفع أكتر.',
    'guide.eyebrow': 'جديد في سوق الشغل؟ ابدأ من هنا',
    'guide.title': 'مفيش سي ڤي؟ مفيش خبرة؟<br><span class="grad-text">إحنا هنمشي معاك خطوة بخطوة.</span>',
    'guide.lede': 'الطلبة واللي بيدوّروا على أول شغل هياخدوا دليل خطوة بخطوة في الأبلكيشن، من إنك تعرف إنت شاطر في إيه لحد أول مقابلة.',
    'guide.c1t': 'اعرف أنسب أول شغل ليك',
    'guide.c1p': 'جاوب على كام سؤال عن دراستك وإيه اللي بتحبه وبتعرف تعمله، وإحنا نقترحلك الوظايف المناسبة ومرتباتها.',
    'guide.c2t': 'اعمل السي ڤي بتاعك في ٥ دقايق',
    'guide.c2p': 'معندكش سي ڤي؟ الأبلكيشن هيسألك أسئلة بسيطة واحد ورا التاني، ويحوّل إجاباتك لسي ڤي احترافي بالإنجليزي والعربي.',
    'guide.q': 'عملت إيه في آخر مشروع أو تدريب؟',
    'guide.a': 'كنت مسؤول السوشيال ميديا لنادي في الجامعة',
    'guide.out': '"أدرت السوشيال ميديا لنادي طلابي فيه ٢٠٠٠ عضو، وزوّدت التفاعل ٤٠٪."',
    'guide.c3t': 'جهّز نفسك للمقابلة',
    'guide.c3p': 'سجّل الفيديو التعريفي بتاعك (٦٠ ثانية) مع نصايح، واتدرّب على أشهر أسئلة المقابلات، واعرف هتقابل إيه قبل ما تدخل.',
    'guide.soon': 'في الأبلكيشن يوم الإطلاق',
    'guide.note': 'مجانًا لكل اللي في القائمة المبكرة.',
    'faq.w8q': 'أنا طالب ومعنديش خبرة. wantd مناسب ليّا؟',
    'faq.w8a': 'أيوه. الأبلكيشن هيمشي معاك خطوة بخطوة: يساعدك تلاقي الوظايف المناسبة، يعمل أول سي ڤي ليك من دراستك ومشاريعك وأنشطتك، ويجهّزك للمقابلات. شركات كتير على wantd بتوظّف مبتدئين وخريجين جداد.',
    'hero.shortWork': 'اعمل بروفايل واحد، والشركات اللي بتوظّف في مجالك تيجي لحد عندك، والمرتب واضح من الأول.',
    'hero.shortHire': 'انشر الوظيفة، واستلم قائمة مرشحين مناسبين ومترتبين، مش كوم سي ڤيهات.',
    'f.haveCode': 'معاك كود دعوة؟',
    'pro.allPerks': 'شوف كل مميزات Pro',
    'faq.more': 'أسئلة تانية',
    'mcta.work': 'سجّل ببلاش وخد لينك الدعوة',
    'mcta.hire': 'سجّل شركتك بدري',
    'nav.lang': 'English',

    'hero.eyebrow': 'وصول مبكر · القاهرة الكبرى',
    'hero.titleWork': 'بطّل تدوّر على شغل.<br>خلّي الشغل <span class="grad-text">يدوّر عليك.</span>',
    'hero.titleHire': '٥٠٠ سي ڤي داخلين.<br><span class="grad-text">أحسن ٣ طالعين.</span>',
    'hero.ledeWork': 'اعمل بروفايلك مرة واحدة، وإحنا نبعته لكل شركة بتوظّف في مجالك. هما بيوضّحوا المرتب من الأول وبيعزموك على مقابلة. خلاص مفيش تقديم.',
    'hero.ledeHire': 'انشر الوظيفة، وإحنا نبعتلك بس الناس المناسبين، مترتبين، ومع كل واحد السي ڤي وفيديو تعريفي ٦٠ ثانية. خلاص مفيش فرز كوم ورق.',
    'hero.teaserWork': 'اعزم ٥ من صحابك، وخد <b>Pro ببلاش ٣ شهور</b> <s class="was">٢٣٧ جنيه</s>',
    'hero.teaserHire': 'اعزم ٥، وشركتك تاخد <b>Pro ببلاش ٣ شهور</b>',
    'hero.notifSmall': 'wantd · دلوقتي',
    'hero.notifWork': 'شركة عايزة تعمل معاك مقابلة',
    'hero.notifHire': 'القائمة جاهزة: ٣ مرشحين مناسبين',

    'tab.hire': 'بوظّف',
    'tab.work': 'عايز أشتغل',
    'form.invited': 'صاحبك عزمك. تسجيلك بيتحسب له في Pro.',
    'form.titleWork': 'سجّل في القائمة المبكرة',
    'form.titleHire': 'سجّل شركتك بدري',
    'form.free': 'مجانًا. بياخد ٣٠ ثانية.',
    'f.name': 'الاسم بالكامل',
    'f.phone': 'رقم الواتساب',
    'f.city': 'المدينة',
    'f.email': 'الإيميل',
    'f.emailHint': 'هنبعتلك لينك الدعوة بتاعك على الإيميل.',
    'f.role': 'الوظيفة اللي عايزها',
    'f.optional': '(اختياري)',
    'f.employed': 'أنا شغّال حاليًا',
    'f.employedText': 'خلّيني مخفي، وابعتلي بس العروض اللي أحسن من مرتبي الحالي.',
    'f.abroad': '🌍 مهتم بشغل برة مصر كمان',
    'f.abroadText': 'wantd Abroad: خلّي شركات في الخليج وأوروبا تلاقيك كمان.',
    'f.company': 'اسم الشركة',
    'f.yourName': 'اسمك',
    'f.workEmail': 'إيميل الشغل',
    'f.hiring': 'بتوظّف في',
    'f.volume': 'تعيينات في الشهر',
    'f.size': 'حجم الشركة',
    'city.cairo': 'القاهرة',
    'city.giza': 'الجيزة',
    'city.newcairo': 'القاهرة الجديدة',
    'city.october': '٦ أكتوبر',
    'city.capital': 'العاصمة الإدارية',
    'city.alex': 'الإسكندرية',
    'city.other': 'مدينة تانية',
    'role.cs': 'خدمة عملاء',
    'role.sales': 'مبيعات',
    'role.marketing': 'تسويق',
    'role.design': 'تصميم',
    'role.it': 'برمجة / IT',
    'role.finance': 'مالية ومحاسبة',
    'role.ops': 'عمليات',
    'role.other': 'حاجة تانية',
    'form.submitWork': 'سجّلني وهات لينك الدعوة',
    'form.submitHire': 'سجّل شركتي',
    'form.fine': 'بنستخدم بياناتك بس عشان نتواصل معاك بخصوص wantd. من غير سبام، ومش بنشاركها مع حد.',

    'done.ppTitle': 'افتح Pro ببلاش لمدة ٣ شهور',
    'done.ppSubWork': 'خلّي ٥ من صحابك يسجّلوا من اللينك بتاعك.',
    'done.ppSubHire': 'خلّي ٥ شركات أو أشخاص يسجّلوا من اللينك بتاعك.',
    'done.yourLink': 'لينك الدعوة بتاعك',
    'done.copy': 'انسخ',
    'done.wa': 'شارك على واتساب',
    'done.more': 'مشاركة…',
    'done.reset': 'مش إنت؟ ابدأ من الأول',

    'pro.title': 'اعزم ٥ من صحابك.<br><span class="grad-text">وخد Pro ببلاش ٣ شهور.</span>',
    'pro.ledeWork': 'كل عضو في القائمة المبكرة بياخد لينك دعوة خاص بيه. لما ٥ من صحابك يسجّلوا بيه، Pro بتاعك لمدة ٣ شهور من يوم الإطلاق.',
    'pro.ledeHire': 'كل شركة في القائمة المبكرة بتاخد لينك دعوة خاص بيها. لما ٥ شركات أو باحثين عن شغل يسجّلوا بيه، شركتك تاخد Pro لمدة ٣ شهور من يوم الإطلاق.',
    'pro.s1': 'سجّل في القائمة المبكرة',
    'pro.s2': 'شارك اللينك (جروبات الجامعة أسرع حاجة)',
    'pro.s3': '٥ يسجّلوا ← Pro يتفتح',
    'pro.cta': 'عايز لينك الدعوة بتاعي',
    'pro.cardBig': '٣ شهور',
    'pro.cardSmall': 'ببلاش · عضو مؤسس',
    'pro.cardLabel': '٥ صحاب = اتفتح',

    'how.eyebrow': 'إزاي بيشتغل',
    'how.titleWork': 'بتجهّزه مرة واحدة.<br><span class="grad-text">وبعدها هما اللي بيجولك.</span>',
    'how.titleHire': 'انشر مرة.<br><span class="grad-text">واستلم قائمة جاهزة.</span>',
    'how.w1t': 'اعمل بروفايلك',
    'how.w1p': 'الوظيفة اللي عايزها، منطقتك، المرتب اللي متوقعه، السي ڤي بتاعك، وفيديو تعريفي ٦٠ ثانية.',
    'how.w2t': 'بنبعتك للشركات',
    'how.w2p': 'wantd بيبعت بروفايلك لكل شركة موثّقة بتوظّف في مجالك. إنت مش بتقدّم خالص.',
    'how.w3t': 'وافق على المقابلات',
    'how.w3p': 'الدعوات بتوضّح المرتب من الأول. اقبل أو تجاهل بضغطة واحدة.',
    'how.h1t': 'انشر الوظيفة',
    'how.h1p': 'حدد الوظيفة والمنطقة ورينج المرتب. بتاخد دقيقتين.',
    'how.h2t': 'استلم قائمة جاهزة',
    'how.h2p': 'wantd بيبعتلك كل مرشح مناسب، مترتبين حسب التطابق، ومع كل واحد السي ڤي والفيديو التعريفي.',
    'how.h3t': 'ادعي بضغطة',
    'how.h3p': 'اختار اللي عاجبك وابعت دعوات المقابلة، وهما بيأكدوا من موبايلهم.',
    'how.ootTitle': 'شغّال دلوقتي؟ خلّيك Open to Offers.',
    'how.ootText': 'شركتك الحالية مش هتقدر تشوفك، واسمك وصورتك بيفضلوا مخفيين لحد ما توافق. ومفيش عرض بيوصلك إلا والمرتب واضح فيه.',
    'sl.role': 'خدمة عملاء · مدينة نصر',
    'sl.ready': 'القائمة جاهزة',
    'sl.sub': '٥٠٠ سي ڤي اتفرزوا ← أحسن ٣',
    'sl.n1': 'نور أ.',
    'sl.d1': 'إنجليزي B2 · خبرة سنتين',
    'sl.m1': 'تطابق ٩٨٪',
    'sl.n2': 'عمر ك.',
    'sl.d2': 'خلفية مبيعات · ٣ سنين',
    'sl.m2': 'تطابق ٩٥٪',
    'sl.n3': 'سلمى م.',
    'sl.d3': 'كول سنتر · سنة',
    'sl.m3': 'تطابق ٩٣٪',
    'sl.invite': 'ادعي التلاتة لمقابلة',

    'faq.eyebrow': 'أسئلة',
    'faq.title': 'قبل ما تسجّل.',
    'faq.w1q': 'هو مجاني؟',
    'faq.w1a': 'التسجيل والترشيح مجانًا. Pro اختياري بـ٧٩ جنيه في الشهر، وتقدر تاخد ٣ شهور منه ببلاش (قيمتهم ٢٣٧ جنيه) لو عزمت ٥ من صحابك.',
    'faq.w2q': 'مكافأة الدعوة بتشتغل إزاي؟',
    'faq.w2a': 'بعد ما تسجّل بتاخد لينك خاص بيك (وبنبعتهولك على الإيميل كمان). لما ٥ من صحابك يسجّلوا في wantd من خلاله، بتفتح Pro لمدة ٣ شهور تبدأ يوم الإطلاق. وهنبعتلك إيميل مع كل صاحب يسجّل.',
    'faq.w3q': 'إيه اللي بيكون في البروفايل؟',
    'faq.w3a': 'الوظيفة اللي عايزها، منطقتك، المرتب اللي متوقعه، السي ڤي بتاعك، وفيديو تعريفي ٦٠ ثانية. معندكش سي ڤي؟ الأبلكيشن هيعمله معاك بأسئلة بسيطة.',
    'faq.w4q': 'شركتي الحالية هتشوفني؟',
    'faq.w4a': 'لأ. تقدر تحجب شركتك، واسمك وصورتك بيفضلوا مخفيين لحد ما توافق على عرض.',
    'faq.w5q': 'الشركات حقيقية؟',
    'faq.w5a': 'كل شركة بتتراجع بأوراق رسمية قبل ما تكلّم أي حد. مفيش إعلانات وهمية.',
    'faq.w6q': 'wantd هيفتح إمتى؟',
    'faq.w6a': 'قريب، والبداية من القاهرة الكبرى. اللي في القائمة المبكرة هيعرفوا الأول على واتساب.',
    'faq.h1q': 'إيه الفرق بينه وبين مواقع التوظيف؟',
    'faq.h1a': 'مواقع التوظيف بتبعتلك كل اللي داس "قدّم". wantd بيبعتلك بس اللي مناسبين للوظيفة والمنطقة ورينج المرتب، مترتبين حسب التطابق.',
    'faq.h2q': 'مكافأة الدعوة بتشتغل إزاي؟',
    'faq.h2a': 'بعد ما تسجّل بتاخد لينك خاص بيك. شاركه مع شركات تانية أو مع ناس بتدوّر على شغل. لما ٥ منهم يسجّلوا، شركتك تاخد Pro لمدة ٣ شهور تبدأ يوم الإطلاق.',
    'faq.h3q': 'نقدر نوظّف في أنهي وظايف؟',
    'faq.h3a': 'بنبدأ بخدمة العملاء والمبيعات ووظايف التسويق للمبتدئين في القاهرة الكبرى، وهنزوّد مجالات مع الوقت.',
    'faq.h4q': 'التكلفة كام؟',
    'faq.h4a': 'التسجيل في القائمة المبكرة مجانًا. هنبعتلكم الأسعار قبل الإطلاق، وPro ببلاش ٣ شهور لو ٥ سجّلوا من اللينك بتاعكم.',
    'faq.h5q': 'ليه لازم نتوثّق؟',
    'faq.h5a': 'التوثيق بيمنع الإعلانات الوهمية على wantd، وده اللي بيخلي المرشحين يثقوا في دعواتكم ويردّوا.',
    'faq.h6q': 'نبدأ إمتى؟',
    'faq.h6a': 'الشركات اللي في القائمة المبكرة بتتجهّز الأول، قبل الإطلاق للكل. هنكلمكم على واتساب عشان ننشر أول وظيفة.',

    'final.title': 'خلّي الشغل<br><span class="grad-text">يلاقيك.</span>',
    'final.text': 'سجّل في القائمة المبكرة. مجانًا وبياخد ٣٠ ثانية.',
    'foot.privacy': 'بنستخدم بياناتك بس عشان نتواصل معاك بخصوص wantd.',
    'foot.made': 'صُنع في القاهرة'
  };

  var MSG = {
    en: {
      title: 'wantd | Let the jobs find you',
      errName: 'Add your full name.',
      errPhone: 'Enter an Egyptian mobile number, like 01012345678.',
      errEmail: 'Add your email so we can send you your invite link.',
      errWorkEmail: 'Add a work email so we can reach you.',
      errCompany: 'Add your company name.',
      errSalary: 'Add your current monthly salary in EGP (numbers only).',
      errConfig: "Sign-ups aren't connected yet. Add your Supabase details in config.js.",
      errNetwork: "We couldn't save your spot. Check your connection and try again.",
      errRate: 'Too many sign-ups from this network right now. Please try again in a few minutes.',
      saving: 'Saving…',
      sending: 'Sending…',
      copied: 'Copied',
      copyFallback: 'Press Ctrl+C',
      doneWork: function (n) { return n ? "You're in, " + n + '.' : "You're in."; },
      doneHire: function (c) { return c ? c + ' is on the list.' : "You're on the list."; },
      doneBack: function (n) { return n ? 'Welcome back, ' + n + '.' : 'Your invites'; },
      emailed: function (e) { return 'We emailed your invite link to ' + e + '.'; },
      doneTextWork: "We'll message you on WhatsApp the day wantd opens.",
      doneTextHire: "We'll message you on WhatsApp before launch to set up your first role.",
      dup: "You've already joined wantd, so we didn't create a new account. Here's your invite link.",
      dupEmailed: 'We also emailed you a private link to see who joined.',
      checkSpam: "Don't see it? Check your All Mail and Spam folders.",
      status0: 'Share your link to get started.',
      statusN: function (n, left) { return n + ' of 5 joined. ' + left + ' more to unlock Pro.'; },
      statusDone: 'Pro unlocked! 3 months free from launch day.',
      shareWork: 'I just joined wantd. Jobs find you instead of you hunting for them. Join the early list with my link: ',
      shareHire: "We're on wantd. Companies get matched candidates, not piles of CVs. Join the early list: ",
      company: 'Company',
      myInvites: 'My invites',
      sug: {
        uni: 'Anyone graduating or looking for a job or internship? wantd sends your profile to every company hiring for your role, with the salary shown upfront. Join the early list with my link: ',
        friends: 'I just joined wantd. Jobs find you instead of you hunting for them. Join the early list with my link: ',
        coworkers: "Thinking about a better offer? On wantd your current company can't see you, and you only get offers with the salary upfront. Join with my link: ",
        family: 'Know anyone looking for work? wantd brings the jobs to them instead of them applying everywhere: ',
        hr: "We're hiring with wantd: matched candidates instead of piles of CVs. Worth joining the early list: ",
        founders: "If you're hiring this year, wantd sends you a ready shortlist for every role. Early list here: ",
        seekers: 'Looking for work? wantd sends your profile to companies hiring for your role, with the salary upfront: '
      }
    },
    ar: {
      title: 'wantd | الشغل بيدوّر عليك',
      errName: 'اكتب اسمك بالكامل.',
      errPhone: 'اكتب رقم موبايل مصري، زي 01012345678.',
      errEmail: 'اكتب إيميلك عشان نبعتلك لينك الدعوة.',
      errWorkEmail: 'اكتب إيميل الشغل عشان نقدر نتواصل معاك.',
      errCompany: 'اكتب اسم الشركة.',
      errSalary: 'اكتب مرتبك الشهري الحالي بالجنيه (أرقام بس).',
      errConfig: 'التسجيل لسه مش متوصّل. ضيف بيانات Supabase في config.js.',
      errNetwork: 'معرفناش نحفظ بياناتك. اتأكد من النت وجرّب تاني.',
      errRate: 'في تسجيلات كتير من نفس الشبكة دلوقتي. جرّب تاني كمان شوية.',
      saving: 'بنحفظ…',
      sending: 'بنبعت…',
      copied: 'اتنسخ',
      copyFallback: 'اضغط Ctrl+C',
      doneWork: function (n) { return n ? 'إنت معانا يا ' + n + '.' : 'إنت معانا.'; },
      doneHire: function (c) { return c ? c + ' في القائمة.' : 'إنتوا في القائمة.'; },
      doneBack: function (n) { return n ? 'أهلًا تاني يا ' + n + '.' : 'دعواتك'; },
      emailed: function (e) { return 'بعتنا لينك الدعوة على ' + e + '.'; },
      doneTextWork: 'هنبعتلك على واتساب يوم ما wantd يفتح.',
      doneTextHire: 'هنكلمك على واتساب قبل الإطلاق عشان نجهّز أول وظيفة.',
      dup: 'إنت مسجّل في wantd قبل كده، فمعملناش حساب جديد. ده لينك الدعوة بتاعك.',
      dupEmailed: 'وبعتنالك على الإيميل لينك خاص تشوف منه مين سجّل.',
      checkSpam: 'مش لاقيه؟ بص في All Mail والـ Spam.',
      status0: 'شارك اللينك بتاعك عشان تبدأ.',
      statusN: function (n, left) { return n + ' من ٥ سجّلوا. فاضل ' + left + ' وتفتح Pro.'; },
      statusDone: 'Pro اتفتح! ٣ شهور ببلاش من يوم الإطلاق.',
      shareWork: 'أنا سجّلت في wantd، الشغل هو اللي بيدوّر عليك. سجّل في القائمة المبكرة من اللينك ده: ',
      shareHire: 'إحنا على wantd، الشركات بيوصلها مرشحين مناسبين مش كوم سي ڤيهات. سجّل من هنا: ',
      company: 'شركة',
      myInvites: 'دعواتي',
      sug: {
        uni: 'حد بيدوّر على شغل أو تدريب؟ wantd بيبعت بروفايلك لكل شركة بتوظّف في مجالك والمرتب واضح من الأول. سجّل في القائمة المبكرة من اللينك ده: ',
        friends: 'أنا سجّلت في wantd، الشغل هو اللي بيدوّر عليك. سجّل في القائمة المبكرة من اللينك ده: ',
        coworkers: 'بتفكر في عرض أحسن؟ على wantd شركتك الحالية مش هتشوفك، ومش هيوصلك غير عروض بالمرتب واضح. سجّل من اللينك ده: ',
        family: 'تعرفوا حد بيدوّر على شغل؟ wantd بيخلّي الشغل يدوّر عليه بدل ما يقدّم في كل حتة: ',
        hr: 'إحنا بنوظّف من خلال wantd: مرشحين مناسبين بدل كوم سي ڤيهات. يستاهل تسجّلوا في القائمة المبكرة: ',
        founders: 'لو هتوظّفوا السنة دي، wantd بيبعتلكم قائمة مرشحين جاهزة لكل وظيفة. القائمة المبكرة من هنا: ',
        seekers: 'بتدوّر على شغل؟ wantd بيبعت بروفايلك للشركات اللي بتوظّف في مجالك والمرتب واضح من الأول: '
      }
    }
  };

  /* ------------------------------------------------------------------
     Storage helpers (private mode / blocked storage safe)
     ------------------------------------------------------------------ */
  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function set(key, val) { try { if (val == null) localStorage.removeItem(key); else localStorage.setItem(key, val); } catch (e) {} }
  function sget(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  function sset(key, val) { try { sessionStorage.setItem(key, val); } catch (e) {} }
  function getMe() { try { var m = JSON.parse(get('wantd-me') || 'null'); return m && (m.token || m.code) ? m : null; } catch (e) { return null; } }
  function saveMe(m) { set('wantd-me', m ? JSON.stringify(m) : null); }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }

  var params = new URLSearchParams(location.search);
  var CODE_RE = /^[A-Z0-9]{6,10}$/;
  var TOKEN_RE = /^[a-z0-9]{24,64}$/;

  /* ------------------------------------------------------------------
     Backend (Supabase Edge Function `signup`)
     ------------------------------------------------------------------ */
  var cfg = window.WANTD_CONFIG || {};
  var FN_URL = cfg.FUNCTION_URL || (cfg.SUPABASE_URL ? cfg.SUPABASE_URL.replace(/\/+$/, '') + '/functions/v1/signup' : '');
  var fnHeaders = cfg.SUPABASE_ANON_KEY ? { apikey: cfg.SUPABASE_ANON_KEY } : {};

  /* ------------------------------------------------------------------
     Analytics: anonymous visitor id (this browser), session id (30 min idle),
     batched events, a heartbeat every 15 s while the tab is visible so the
     dashboard can show who's live. Add ?notrack=1 once to exclude a device.
     ------------------------------------------------------------------ */
  var A = (function () {
    if (params.get('notrack') === '1') set('wantd-notrack', '1');
    if (params.get('notrack') === '0') set('wantd-notrack', null);
    var off = !FN_URL || get('wantd-notrack') === '1';
    var vid = get('wantd-vid');
    if (!vid) { vid = uuid(); set('wantd-vid', vid); }
    var sid = sget('wantd-sid');
    var last = Number(sget('wantd-sid-ts') || 0);
    if (!sid || Date.now() - last > 30 * 60 * 1000) { sid = uuid(); sset('wantd-sid', sid); }
    var touch = function () { sset('wantd-sid-ts', String(Date.now())); };
    touch();

    var queue = [];
    var ctx = function () {
      return {
        lang: document.documentElement.lang, mode: document.body.getAttribute('data-mode'),
        path: location.pathname + location.search.slice(0, 200),
        ref: (params.get('ref') || '').toUpperCase().slice(0, 10),
        utm_source: params.get('utm_source') || '', utm_medium: params.get('utm_medium') || '',
        utm_campaign: params.get('utm_campaign') || '', referrer: document.referrer || ''
      };
    };
    function flush(beacon) {
      if (off || !queue.length) return;
      var body = JSON.stringify({ vid: vid, sid: sid, events: queue.splice(0, 25), ctx: ctx() });
      var url = FN_URL + '?action=v'; // neutral name: ad blockers block URLs containing "track"
      if (beacon && navigator.sendBeacon) { navigator.sendBeacon(url, new Blob([body], { type: 'text/plain' })); return; }
      fetch(url, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {});
    }
    function track(name, props, now) {
      if (off) return;
      queue.push({ name: name, props: props || {}, t: Date.now() });
      touch();
      if (now) flush();
    }
    setInterval(function () { flush(); }, 5000);
    setInterval(function () {
      if (document.visibilityState === 'visible') { track('ping'); flush(); }
    }, 15000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flush(true);
      else track('ping', null, true);
    });
    window.addEventListener('pagehide', function () { flush(true); });
    return { track: track, vid: vid, sid: sid };
  })();

  /* ------------------------------------------------------------------
     Language
     ------------------------------------------------------------------ */
  var EN = {};
  $$('[data-i18n]').forEach(function (el) {
    var k = el.getAttribute('data-i18n');
    if (!(k in EN)) EN[k] = el.innerHTML;
  });
  var lang = 'en';
  var dict = function () { return lang === 'ar' ? AR : EN; };

  function setLang(l, user) {
    lang = l === 'ar' ? 'ar' : 'en';
    var d = dict();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (k in d) el.innerHTML = d[k];
    });
    var btn = $('#lang-btn');
    btn.setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
    btn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التحويل للعربي');
    $('#my-invites').setAttribute('aria-label', MSG[lang].myInvites);
    document.title = MSG[lang].title;
    if (doneState) renderDone();
    set('wantd-lang', lang);
    if (user) A.track('lang_switch', { lang: lang });
  }

  function initialLang() {
    var q = params.get('lang');
    if (q === 'ar' || q === 'en') return q;
    var saved = get('wantd-lang');
    if (saved === 'ar' || saved === 'en') return saved;
    return /^ar\b/i.test(navigator.language || '') ? 'ar' : 'en';
  }
  $('#lang-btn').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar', true); });

  /* ------------------------------------------------------------------
     Mode: "I'm hiring" / "I want to work" drives the whole page
     ------------------------------------------------------------------ */
  var mode = 'work';
  var tabs = $$('[data-mode-btn]');
  var form = $('#signup');
  var card = $('#join');

  function setMode(m, user) {
    var next = m === 'hire' ? 'hire' : 'work';
    if (user && next !== mode) A.track('mode_switch', { mode: next });
    mode = next;
    document.body.setAttribute('data-mode', mode);
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-mode-btn') === mode;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    form.setAttribute('aria-labelledby', 'tab-' + mode);
    $('.error', form).hidden = true;
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setMode(t.getAttribute('data-mode-btn'), true); });
    t.addEventListener('keydown', function (ev) {
      var dir = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!dir) return;
      if (document.documentElement.dir === 'rtl') dir = -dir;
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      setMode(next.getAttribute('data-mode-btn'), true);
      next.focus();
    });
  });
  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () { setMode(a.getAttribute('data-go'), true); A.track('cta_click', { target: 'final_' + a.getAttribute('data-go') }); });
  });

  /* ------------------------------------------------------------------
     Views inside the card: form | lookup | done
     ------------------------------------------------------------------ */
  function showView(name) {
    $('.form-view', card).hidden = name !== 'form';
    $('.lookup-view', card).hidden = name !== 'lookup';
    $('.done-view', card).hidden = name !== 'done';
  }

  /* ------------------------------------------------------------------
     Referral + attribution capture
     ------------------------------------------------------------------ */
  var incomingRef = (params.get('ref') || '').toUpperCase();
  if (CODE_RE.test(incomingRef)) set('wantd-ref', incomingRef);
  var ref = get('wantd-ref') || '';
  var refInput = $('#ref-code');
  var refField = refInput.closest('.field'), refToggle = $('.ref-toggle');
  function showRefField(focus) { refField.hidden = false; refToggle.hidden = true; if (focus) refInput.focus(); }
  refToggle.addEventListener('click', function () { showRefField(true); });
  if (ref) { refInput.value = ref; showRefField(false); }

  var attribution = {
    utm_source: (params.get('utm_source') || '').slice(0, 100),
    utm_medium: (params.get('utm_medium') || '').slice(0, 100),
    utm_campaign: (params.get('utm_campaign') || '').slice(0, 100),
    referrer: (document.referrer || '').slice(0, 500)
  };

  async function submitSignup(fd) {
    if (!FN_URL) { var e = new Error('config'); e.code = 'config'; throw e; }
    var res = await fetch(FN_URL + '?action=signup', { method: 'POST', headers: fnHeaders, body: fd });
    var data = {};
    try { data = await res.json(); } catch (x) {}
    if (!res.ok) { var err = new Error(data.error || ('HTTP ' + res.status)); err.code = data.error || 'network'; throw err; }
    return data;
  }

  async function fetchStatus(token) {
    if (!FN_URL) return null;
    try {
      var res = await fetch(FN_URL + '?token=' + encodeURIComponent(token), { headers: fnHeaders });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) { return null; }
  }

  /* ------------------------------------------------------------------
     Sign-up form
     ------------------------------------------------------------------ */
  var submitBtn = $('button[type="submit"]', form);

  function cleanPhone(v) {
    var d = String(v || '')
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\s\-().]/g, '');
    if (d.indexOf('+20') === 0) d = '0' + d.slice(3);
    else if (d.indexOf('0020') === 0) d = '0' + d.slice(4);
    else if (/^201\d{9}$/.test(d)) d = '0' + d.slice(2);
    return d;
  }
  var PHONE_RE = /^01[0125]\d{8}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var v = function (id) { var el = document.getElementById(id); return el ? String(el.value).trim() : ''; };

  function fail(f, msg, fieldId) {
    var err = $('.error', f);
    err.textContent = msg;
    err.hidden = false;
    $$('[aria-invalid]', f).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var el = fieldId && document.getElementById(fieldId);
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }

  var started = {};
  form.addEventListener('input', function (ev) {
    if (ev.target.hasAttribute('aria-invalid')) ev.target.removeAttribute('aria-invalid');
    if (!started[mode]) { started[mode] = true; A.track('form_start', { mode: mode }, true); }
  });

  // Current salary: only for people who already have a job. Digits only (Arabic digits accepted), shown with separators.
  var employedBox = $('#w-employed'), salaryWrap = $('#w-salary-wrap'), salaryInput = $('#w-salary');
  var salaryDigits = function () {
    return String(salaryInput.value || '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }).replace(/\D/g, '');
  };
  employedBox.addEventListener('change', function () {
    salaryWrap.hidden = !employedBox.checked;
    if (employedBox.checked) salaryInput.focus({ preventScroll: true });
  });
  salaryInput.addEventListener('input', function () {
    var d = salaryDigits().slice(0, 7);
    salaryInput.value = d ? Number(d).toLocaleString('en') : '';
  });

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var m = MSG[lang];
    $('.error', form).hidden = true;
    var hire = mode === 'hire';
    var p = hire ? 'h-' : 'w-';

    if (form.elements.website.value) { showDone({ type: hire ? 'employer' : 'candidate', code: null, count: 0 }); return; }

    var name = v(p + 'name');
    var phone = cleanPhone(v(p + 'phone'));
    var email = v(p + 'email');
    var company = v('h-company');

    var bad = function (code, msg, id) { A.track('form_error', { mode: mode, field: code }); fail(form, msg, id); };
    if (hire && company.length < 2) return bad('company', m.errCompany, 'h-company');
    if (name.length < 2) return bad('name', m.errName, p + 'name');
    if (!PHONE_RE.test(phone)) return bad('phone', m.errPhone, p + 'phone');
    if (!EMAIL_RE.test(email)) return bad('email', hire ? m.errWorkEmail : m.errEmail, p + 'email');
    var salary = !hire && employedBox.checked ? Number(salaryDigits()) : 0;
    if (!hire && employedBox.checked && (salary < 1000 || salary > 1000000)) return bad('salary', m.errSalary, 'w-salary');

    var fd = new FormData();
    fd.append('type', hire ? 'employer' : 'candidate');
    fd.append('lang', lang);
    fd.append('name', name);
    fd.append('phone', phone);
    fd.append('email', email);
    fd.append('city', v(p + 'city'));
    fd.append('vid', A.vid);
    fd.append('sid', A.sid);
    if (hire) {
      fd.append('company', company);
      fd.append('hiring_for', v('h-hiring'));
      fd.append('volume', v('h-volume'));
      fd.append('company_size', v('h-size'));
    } else {
      fd.append('role', v('w-role'));
      fd.append('employed', employedBox.checked ? 'true' : 'false');
      fd.append('open_abroad', $('#w-abroad').checked ? 'true' : 'false');
      if (employedBox.checked) fd.append('current_salary', String(salary));
    }
    var typed = refInput.value.trim().toUpperCase();
    var useRef = CODE_RE.test(typed) ? typed : ref;
    if (useRef) fd.append('ref', useRef);
    Object.keys(attribution).forEach(function (k) { if (attribution[k]) fd.append(k, attribution[k]); });

    submitBtn.disabled = true;
    var saving = document.createElement('span');
    saving.textContent = m.saving;
    submitBtn.appendChild(saving);
    var labels = $$('[data-for]', submitBtn);
    labels.forEach(function (s) { s.style.position = 'absolute'; s.style.visibility = 'hidden'; });

    try {
      var res = await submitSignup(fd);
      var state = {
        type: res.type || (hire ? 'employer' : 'candidate'),
        code: res.code, token: res.token || null, count: res.count || 0, duplicate: !!res.duplicate, emailed: !!res.emailed,
        first: name.split(/\s+/)[0], company: company, email: res.duplicate ? '' : email, referrals: []
      };
      if (res.code) saveMe(state);
      showDone(state);
    } catch (e) {
      if (window.console) console.error(e);
      var map = { config: m.errConfig, name: m.errName, company: m.errCompany, phone: m.errPhone, email: hire ? m.errWorkEmail : m.errEmail, salary: m.errSalary, rate: m.errRate };
      var fields = { name: p + 'name', company: 'h-company', phone: p + 'phone', email: p + 'email', salary: 'w-salary' };
      A.track('form_error', { mode: mode, field: e.code || 'network' });
      fail(form, map[e.code] || m.errNetwork, fields[e.code]);
    } finally {
      submitBtn.disabled = false;
      saving.remove();
      labels.forEach(function (s) { s.style.position = ''; s.style.visibility = ''; });
    }
  });

  /* ------------------------------------------------------------------
     "Already joined? Get your invite link"
     ------------------------------------------------------------------ */
  var lookup = $('#lookup');
  function openLookup() {
    showView('lookup');
    $('.look-sent', card).hidden = true;
    lookup.hidden = false;
    $('#look-email').focus({ preventScroll: true });
  }
  $('.open-lookup', card).addEventListener('click', openLookup);
  $('.close-lookup', card).addEventListener('click', function () { showView(doneState ? 'done' : 'form'); });
  lookup.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var email = v('look-email');
    if (!EMAIL_RE.test(email)) return fail(lookup, MSG[lang].errEmail, 'look-email');
    if (!FN_URL) return fail(lookup, MSG[lang].errConfig);
    var btn = $('button', lookup);
    btn.disabled = true; btn.textContent = MSG[lang].sending;
    try {
      await fetch(FN_URL + '?action=resend', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ email: email, lang: lang }) });
      A.track('lookup_request', {}, true);
      lookup.hidden = true;
      $('.look-sent', card).hidden = false;
    } catch (e) {
      fail(lookup, MSG[lang].errNetwork);
    } finally {
      btn.disabled = false; btn.innerHTML = dict()['look.submit'];
    }
  });

  /* ------------------------------------------------------------------
     After sign-up: invite link, who joined, Pro progress
     ------------------------------------------------------------------ */
  var doneState = null;
  var linkBase = location.origin + location.pathname.replace(/index\.html$/, '');
  var inviteLink = function (code) { return linkBase + '?ref=' + code; };

  function ago(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    try {
      var rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
      if (s < 3600) return rtf.format(-Math.max(1, Math.round(s / 60)), 'minute');
      if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
      return rtf.format(-Math.round(s / 86400), 'day');
    } catch (e) { return ''; }
  }

  function renderDone() {
    var m = MSG[lang];
    var s = doneState;
    var hire = s.type === 'employer';
    var title = s.returning || s.duplicate ? m.doneBack(hire ? s.company : s.first) : (hire ? m.doneHire(s.company) : m.doneWork(s.first));
    $('.done-title', card).textContent = title;

    var text = s.duplicate ? m.dup + (s.emailed ? ' ' + m.dupEmailed + ' ' + m.checkSpam : '') : (s.email ? m.emailed(s.email) + ' ' + m.checkSpam + ' ' : '') + (hire ? m.doneTextHire : m.doneTextWork);
    $('.done-view .done-text', card).textContent = text;
    $('.done-view .done-text', card).hidden = !!s.returning;
    $('.save-hint', card).hidden = !!s.returning;

    var link = s.code ? inviteLink(s.code) : linkBase;
    $('#ref-link').value = link.replace(/^https?:\/\//, '');
    $('.my-code', card).textContent = s.code || '';
    $('.code-pill', card).hidden = !s.code;
    $('.wa', card).href = 'https://wa.me/?text=' + encodeURIComponent((hire ? m.shareHire : m.shareWork) + link);
    $$('.sug', card).forEach(function (a) {
      var key = a.getAttribute('data-sug');
      a.href = key === 'linkedin'
        ? 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(link)
        : 'https://wa.me/?text=' + encodeURIComponent(m.sug[key] + link);
    });

    var n = Math.min(s.count || 0, GOAL);
    var pp = $('.pro-progress', card);
    pp.classList.toggle('unlocked', n >= GOAL);
    // Slots sit at 0, 1/5 … 4/5 of the track; the PRO pill is at the end.
    $('.pp-slots', pp).style.setProperty('--fill', String(n >= GOAL ? 1 : Math.max(0, n - 1) / GOAL));
    $$('.pp-slots li:not(.pp-goal)', pp).forEach(function (li, i) {
      var on = i < n;
      li.classList.toggle('on', on);
      li.textContent = on ? '' : String(i + 1);
    });
    $('.pp-status', pp).textContent = n >= GOAL ? m.statusDone : (n === 0 ? m.status0 : m.statusN(n, GOAL - n));

    var list = $('.joined-list', card);
    list.textContent = '';
    (s.referrals || []).forEach(function (r) {
      var li = document.createElement('li');
      var av = document.createElement('span'); av.className = 'jav';
      av.textContent = (r.name || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      var b = document.createElement('b'); b.textContent = r.name;
      li.appendChild(av); li.appendChild(b);
      if (r.type === 'employer') { var t = document.createElement('span'); t.className = 'fine'; t.textContent = '· ' + m.company; li.appendChild(t); }
      var when = document.createElement('small'); when.textContent = ago(r.at); li.appendChild(when);
      list.appendChild(li);
    });
    $('.joined', card).hidden = !(s.referrals && s.referrals.length);
  }

  function showDone(state, opts) {
    doneState = state;
    setMode(state.type === 'employer' ? 'hire' : 'work');
    showView('done');
    renderDone();
    if (!opts || !opts.quiet) {
      $('.done-title', card).focus({ preventScroll: true });
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function refreshProgress() {
    if (!doneState || !doneState.token) return;
    var st = await fetchStatus(doneState.token);
    if (!st) return;
    doneState.count = st.count;
    doneState.code = st.code;
    doneState.referrals = st.referrals || [];
    var me = getMe();
    if (me && me.token === doneState.token) { me.count = st.count; me.referrals = doneState.referrals; saveMe(me); }
    renderDone();
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') refreshProgress(); });
  setInterval(function () { if (document.visibilityState === 'visible' && doneState && !$('.done-view', card).hidden) refreshProgress(); }, 60000);

  $('.copy', card).addEventListener('click', function () {
    var b = this;
    var link = doneState && doneState.code ? inviteLink(doneState.code) : linkBase;
    var reset = function () { setTimeout(function () { b.innerHTML = dict()['done.copy']; }, 1800); };
    A.track('share', { channel: 'copy' }, true);
    try {
      navigator.clipboard.writeText(link).then(function () { b.textContent = MSG[lang].copied; reset(); },
        function () { $('#ref-link').select(); b.textContent = MSG[lang].copyFallback; reset(); });
    } catch (e) { $('#ref-link').select(); b.textContent = MSG[lang].copyFallback; reset(); }
  });
  $('#ref-link').addEventListener('focus', function () { this.select(); });
  $('.wa', card).addEventListener('click', function () { A.track('share', { channel: 'whatsapp' }, true); });
  $$('.sug', card).forEach(function (a) { a.addEventListener('click', function () { A.track('share', { channel: a.getAttribute('data-sug') }, true); }); });

  var nativeShare = $('.native-share', card);
  if (navigator.share) {
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', function () {
      var s = doneState || {};
      var link = s.code ? inviteLink(s.code) : linkBase;
      A.track('share', { channel: 'native' }, true);
      navigator.share({ title: 'wantd', text: (s.type === 'employer' ? MSG[lang].shareHire : MSG[lang].shareWork).trim(), url: link }).catch(function () {});
    });
  }

  $('.start-over', card).addEventListener('click', function () {
    saveMe(null);
    doneState = null;
    form.reset();
    salaryWrap.hidden = true;
    if (ref) refInput.value = ref; else { refField.hidden = true; refToggle.hidden = false; }
    showView('form');
    if (history.replaceState && params.has('me')) { params.delete('me'); history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); }
  });

  $('#my-invites').addEventListener('click', function () {
    A.track('my_invites', { known: !!getMe() });
    var me = getMe();
    if (me) { me.returning = true; showDone(me); refreshProgress(); }
    else { openLookup(); card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });

  /* ------------------------------------------------------------------
     Engagement tracking: Pro clicks, FAQ, sections seen, scroll depth
     ------------------------------------------------------------------ */
  $$('a[href="#pro"]').forEach(function (a) { a.addEventListener('click', function () { A.track('pro_click', { from: a.className || 'link' }); }); });
  $$('a[href="#join"]:not([data-go])').forEach(function (a) { a.addEventListener('click', function () { A.track('cta_click', { target: 'join' }); }); });
  $$('details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) A.track('faq_open', { q: $('summary', d).getAttribute('data-i18n') }); });
  });
  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.id;
        if (en.isIntersecting && !seen[id]) { seen[id] = true; A.track('section_view', { id: id }); }
      });
    }, { threshold: 0.35 });
    ['pro', 'how', 'guide', 'faq'].forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
  var depths = [25, 50, 75, 100], hit = {};
  window.addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var pct = h > 0 ? (window.scrollY / h) * 100 : 100;
    depths.forEach(function (d) { if (pct >= d - 1 && !hit[d]) { hit[d] = true; A.track('scroll', { depth: d }); } });
  }, { passive: true });

  /* ------------------------------------------------------------------
     Phone layout helpers: "show more" buttons and the sticky join button
     ------------------------------------------------------------------ */
  $$('.more-toggle').forEach(function (b) {
    b.addEventListener('click', function () { b.closest('section').classList.add('show-all'); A.track('cta_click', { target: 'more_' + b.getAttribute('data-i18n') }); });
  });
  var mcta = $('#mcta'), finalSec = $('.final');
  function updateMcta() {
    var r = card.getBoundingClientRect(), f = finalSec.getBoundingClientRect();
    var show = window.innerWidth <= 640 && r.bottom < 0 && f.top > window.innerHeight * 0.85 && $('.done-view', card).hidden;
    mcta.classList.toggle('show', show);
    mcta.setAttribute('aria-hidden', show ? 'false' : 'true');
    $('a', mcta).tabIndex = show ? 0 : -1;
  }
  window.addEventListener('scroll', updateMcta, { passive: true });
  window.addEventListener('resize', updateMcta);
  $('a', mcta).addEventListener('click', function () { A.track('cta_click', { target: 'sticky' }); });

  /* ------------------------------------------------------------------
     Pro card tilt
     ------------------------------------------------------------------ */
  var proCard = $('#pro-card');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (proCard && !calm && window.matchMedia('(pointer: fine)').matches) {
    var stage = proCard.parentElement;
    stage.addEventListener('pointermove', function (ev) {
      var r = proCard.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - 0.5;
      var y = (ev.clientY - r.top) / r.height - 0.5;
      proCard.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
      proCard.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', function () {
      proCard.style.setProperty('--ry', '0deg');
      proCard.style.setProperty('--rx', '0deg');
    });
  }

  /* ------------------------------------------------------------------
     Nav border on scroll
     ------------------------------------------------------------------ */
  var bar = $('.topbar');
  var onScroll = function () { bar.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     Start
     ------------------------------------------------------------------ */
  var startMode = params.get('for');
  setMode(startMode === 'hire' || startMode === 'hiring' ? 'hire' : 'work');
  setLang(initialLang());
  A.track('pageview', { mode: mode }, true);

  var me = getMe();
  var meParam = (params.get('me') || '').toLowerCase();
  if (TOKEN_RE.test(meParam) && !(me && me.token === meParam)) {
    // Opened "See who joined" from an email, maybe on a new device: remember it here.
    fetchStatus(meParam).then(function (st) {
      if (!st) return;
      var state = { type: st.type, code: st.code, token: meParam, count: st.count, referrals: st.referrals || [], first: st.first, company: st.company, returning: true };
      saveMe(state);
      showDone(state);
    });
  } else if (me) {
    me.returning = true;
    showDone(me, { quiet: !TOKEN_RE.test(meParam) });
    refreshProgress();
  } else if (ref) {
    $('.invited', card).hidden = false;
  }
})();

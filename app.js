(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var GOAL = 5;
  var CV_MAX = 5 * 1024 * 1024;
  var CV_EXT = /\.(pdf|docx?)$/i;

  /* ------------------------------------------------------------------
     Copy. English lives in index.html (captured on load); Arabic below.
     ------------------------------------------------------------------ */
  var AR = {
    'skip': 'انتقل للمحتوى',
    'nav.how': 'إزاي بيشتغل',
    'nav.faq': 'أسئلة',
    'nav.lang': 'English',

    'hero.eyebrow': 'وصول مبكر · القاهرة الكبرى',
    'hero.titleWork': 'بطّل تدوّر على شغل.<br>خلّي الشغل <span class="grad-text">يدوّر عليك.</span>',
    'hero.titleHire': '٥٠٠ سي ڤي داخلين.<br><span class="grad-text">أحسن ٣ طالعين.</span>',
    'hero.ledeWork': 'اعمل بروفايلك مرة واحدة، وإحنا نبعته لكل شركة بتوظّف في مجالك. هما بيوضّحوا المرتب من الأول وبيعزموك على مقابلة. خلاص مفيش تقديم.',
    'hero.ledeHire': 'انشر الوظيفة، وإحنا نبعتلك بس الناس المناسبين، مترتبين، ومع كل واحد السي ڤي وفيديو تعريفي ٦٠ ثانية. خلاص مفيش فرز كوم ورق.',
    'hero.teaserWork': 'اعزم ٥ من صحابك، وخد <b>Pro ببلاش ٣ شهور</b>',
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
    'f.cv': 'السي ڤي بتاعك',
    'f.optional': '(اختياري)',
    'f.cvPick': 'ارفع السي ڤي',
    'f.cvHint': 'PDF أو Word، لحد ٥ ميجا',
    'f.employed': 'أنا شغّال حاليًا',
    'f.employedText': 'خلّيني مخفي، وابعتلي بس العروض اللي أحسن من مرتبي الحالي.',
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
    'pro.w1': '<b>تظهر الأول</b> في قائمة كل شركة',
    'pro.w2': '<b>تتطابق مع وظايف أكتر</b>، مش بس اختيارك الأول',
    'pro.w3': '<b>تعرف أنهي شركات شافت</b> بروفايلك',
    'pro.w4': '<b>شارة Pro موثّقة</b> بتخليك مميز',
    'pro.h1': '<b>إعلانات وظايف مميزة</b> في الأول قدام المرشحين',
    'pro.h2': '<b>وصول لـ Open to Offers</b>: ناس شغّالة ومستعدة لفرصة أحسن',
    'pro.h3': '<b>قوايم مرشحين متفرزة</b> لكل وظيفة',
    'pro.h4': '<b>جدولة مقابلات بالجملة</b> بضغطة واحدة',
    'pro.s1': 'سجّل في القائمة المبكرة',
    'pro.s2': 'شارك لينك الدعوة',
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
    'faq.w1a': 'التسجيل والترشيح مجانًا. Pro اختياري، وتقدر تاخده ببلاش ٣ شهور لو عزمت ٥ من صحابك.',
    'faq.w2q': 'مكافأة الدعوة بتشتغل إزاي؟',
    'faq.w2a': 'بعد ما تسجّل بتاخد لينك خاص بيك (وبنبعتهولك على الإيميل كمان). لما ٥ من صحابك يسجّلوا في wantd من خلاله، بتفتح Pro لمدة ٣ شهور تبدأ يوم الإطلاق. وهنبعتلك إيميل مع كل صاحب يسجّل.',
    'faq.w3q': 'إيه اللي بيكون في البروفايل؟',
    'faq.w3a': 'الوظيفة اللي عايزها، منطقتك، المرتب اللي متوقعه، السي ڤي بتاعك، وفيديو تعريفي ٦٠ ثانية. تقدر ترفع السي ڤي دلوقتي أو بعدين من الأبلكيشن.',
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
      errCvType: 'Your CV needs to be a PDF or Word file.',
      errCvSize: 'Your CV is over 5 MB. Try a smaller file.',
      errConfig: "Sign-ups aren't connected yet. Add your Supabase details in config.js.",
      errNetwork: "We couldn't save your spot. Check your connection and try again.",
      saving: 'Saving…',
      copied: 'Copied',
      copyFallback: 'Press Ctrl+C',
      doneWork: function (n) { return n ? "You're in, " + n + '.' : "You're in."; },
      doneHire: function (c) { return c ? c + ' is on the list.' : "You're on the list."; },
      doneMe: 'Your invite progress',
      emailed: function (e) { return 'We emailed your invite link to ' + e + '.'; },
      doneTextWork: "We'll message you on WhatsApp the day wantd opens.",
      doneTextHire: "We'll message you on WhatsApp before launch to set up your first role.",
      dup: "You'd already joined, so here's your link again.",
      status0: 'Share your link to get started.',
      statusN: function (n, left) { return n + ' of 5 joined. ' + left + ' more to unlock Pro.'; },
      statusDone: 'Pro unlocked! 3 months free from launch day.',
      shareWork: 'I just joined wantd. Jobs find you instead of you hunting for them. Join the early list with my link: ',
      shareHire: "We're on wantd. Companies get matched candidates, not piles of CVs. Join the early list: "
    },
    ar: {
      title: 'wantd | الشغل بيدوّر عليك',
      errName: 'اكتب اسمك بالكامل.',
      errPhone: 'اكتب رقم موبايل مصري، زي 01012345678.',
      errEmail: 'اكتب إيميلك عشان نبعتلك لينك الدعوة.',
      errWorkEmail: 'اكتب إيميل الشغل عشان نقدر نتواصل معاك.',
      errCompany: 'اكتب اسم الشركة.',
      errCvType: 'السي ڤي لازم يكون PDF أو Word.',
      errCvSize: 'السي ڤي أكبر من ٥ ميجا. جرّب ملف أصغر.',
      errConfig: 'التسجيل لسه مش متوصّل. ضيف بيانات Supabase في config.js.',
      errNetwork: 'معرفناش نحفظ بياناتك. اتأكد من النت وجرّب تاني.',
      saving: 'بنحفظ…',
      copied: 'اتنسخ',
      copyFallback: 'اضغط Ctrl+C',
      doneWork: function (n) { return n ? 'إنت معانا يا ' + n + '.' : 'إنت معانا.'; },
      doneHire: function (c) { return c ? c + ' في القائمة.' : 'إنتوا في القائمة.'; },
      doneMe: 'تقدّم الدعوات بتاعك',
      emailed: function (e) { return 'بعتنا لينك الدعوة على ' + e + '.'; },
      doneTextWork: 'هنبعتلك على واتساب يوم ما wantd يفتح.',
      doneTextHire: 'هنكلمك على واتساب قبل الإطلاق عشان نجهّز أول وظيفة.',
      dup: 'إنت كنت مسجّل قبل كده، وده اللينك بتاعك تاني.',
      status0: 'شارك اللينك بتاعك عشان تبدأ.',
      statusN: function (n, left) { return n + ' من ٥ سجّلوا. فاضل ' + left + ' وتفتح Pro.'; },
      statusDone: 'Pro اتفتح! ٣ شهور ببلاش من يوم الإطلاق.',
      shareWork: 'أنا سجّلت في wantd، الشغل هو اللي بيدوّر عليك. سجّل في القائمة المبكرة من اللينك ده: ',
      shareHire: 'إحنا على wantd، الشركات بيوصلها مرشحين مناسبين مش كوم سي ڤيهات. سجّل من هنا: '
    }
  };

  /* ------------------------------------------------------------------
     Storage helpers (private mode / blocked storage safe)
     ------------------------------------------------------------------ */
  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function set(key, val) { try { if (val == null) localStorage.removeItem(key); else localStorage.setItem(key, val); } catch (e) {} }
  function getMe() { try { return JSON.parse(get('wantd-me') || 'null'); } catch (e) { return null; } }

  var params = new URLSearchParams(location.search);
  var CODE_RE = /^[A-Z0-9]{6,10}$/;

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

  function setLang(l) {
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
    document.title = MSG[lang].title;
    if (doneState) renderDone();
    set('wantd-lang', lang);
  }

  function initialLang() {
    var q = params.get('lang');
    if (q === 'ar' || q === 'en') return q;
    var saved = get('wantd-lang');
    if (saved === 'ar' || saved === 'en') return saved;
    return /^ar\b/i.test(navigator.language || '') ? 'ar' : 'en';
  }
  $('#lang-btn').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });

  /* ------------------------------------------------------------------
     Mode: "I'm hiring" / "I want to work" drives the whole page
     ------------------------------------------------------------------ */
  var mode = 'work';
  var tabs = $$('[data-mode-btn]');

  function setMode(m) {
    mode = m === 'hire' ? 'hire' : 'work';
    document.body.setAttribute('data-mode', mode);
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-mode-btn') === mode;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    $('#signup').setAttribute('aria-labelledby', 'tab-' + mode);
    $('.error', form).hidden = true;
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setMode(t.getAttribute('data-mode-btn')); });
    t.addEventListener('keydown', function (ev) {
      var dir = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!dir) return;
      if (document.documentElement.dir === 'rtl') dir = -dir;
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      setMode(next.getAttribute('data-mode-btn'));
      next.focus();
    });
  });
  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () { setMode(a.getAttribute('data-go')); });
  });

  /* ------------------------------------------------------------------
     Referral + attribution capture
     ------------------------------------------------------------------ */
  var incomingRef = (params.get('ref') || '').toUpperCase();
  if (CODE_RE.test(incomingRef)) set('wantd-ref', incomingRef);
  var ref = get('wantd-ref') || (CODE_RE.test(incomingRef) ? incomingRef : '');

  var attribution = {
    utm_source: (params.get('utm_source') || '').slice(0, 100),
    utm_medium: (params.get('utm_medium') || '').slice(0, 100),
    utm_campaign: (params.get('utm_campaign') || '').slice(0, 100),
    referrer: (document.referrer || '').slice(0, 500)
  };

  /* ------------------------------------------------------------------
     Backend (Supabase Edge Function `signup`)
     ------------------------------------------------------------------ */
  var cfg = window.WANTD_CONFIG || {};
  var FN_URL = cfg.FUNCTION_URL || (cfg.SUPABASE_URL ? cfg.SUPABASE_URL.replace(/\/+$/, '') + '/functions/v1/signup' : '');
  var fnHeaders = cfg.SUPABASE_ANON_KEY ? { apikey: cfg.SUPABASE_ANON_KEY } : {};

  async function submitSignup(fd) {
    if (!FN_URL) { var e = new Error('config'); e.code = 'config'; throw e; }
    var res = await fetch(FN_URL, { method: 'POST', headers: fnHeaders, body: fd });
    var data = {};
    try { data = await res.json(); } catch (x) {}
    if (!res.ok) { var err = new Error(data.error || ('HTTP ' + res.status)); err.code = data.error || 'network'; throw err; }
    return data;
  }

  async function fetchStatus(code) {
    if (!FN_URL) return null;
    try {
      var res = await fetch(FN_URL + '?code=' + encodeURIComponent(code), { headers: fnHeaders });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) { return null; }
  }

  /* ------------------------------------------------------------------
     Form
     ------------------------------------------------------------------ */
  var form = $('#signup');
  var card = $('#join');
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

  function fail(msg, fieldId) {
    var err = $('.error', form);
    err.textContent = msg;
    err.hidden = false;
    $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var f = fieldId && document.getElementById(fieldId);
    if (f) { f.setAttribute('aria-invalid', 'true'); f.focus(); }
  }

  form.addEventListener('input', function (ev) {
    if (ev.target.hasAttribute('aria-invalid')) ev.target.removeAttribute('aria-invalid');
  });

  // CV picker
  var cvInput = $('#w-cv');
  var drop = cvInput.closest('.drop');
  function showCv() {
    var f = cvInput.files && cvInput.files[0];
    drop.classList.toggle('has-file', !!f);
    $('.drop-file', drop).hidden = !f;
    $('[data-i18n="f.cvPick"]', drop).hidden = !!f;
    $('.drop-clear', drop).hidden = !f;
    $('.drop-icon', drop).textContent = f ? '✓' : '↑';
    if (f) $('.drop-file', drop).textContent = f.name;
  }
  cvInput.addEventListener('change', function () {
    var f = cvInput.files && cvInput.files[0];
    $('.error', form).hidden = true;
    if (f && !CV_EXT.test(f.name)) { cvInput.value = ''; fail(MSG[lang].errCvType); }
    else if (f && f.size > CV_MAX) { cvInput.value = ''; fail(MSG[lang].errCvSize); }
    showCv();
  });
  $('.drop-clear', drop).addEventListener('click', function (ev) {
    ev.preventDefault(); ev.stopPropagation();
    cvInput.value = ''; showCv();
  });
  ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.add('dragging'); }); });
  ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove('dragging'); }); });

  form.addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var m = MSG[lang];
    $('.error', form).hidden = true;
    var hire = mode === 'hire';
    var p = hire ? 'h-' : 'w-';

    var fd = new FormData();
    fd.append('website', form.elements.website.value);
    if (form.elements.website.value) { showDone({ type: hire ? 'employer' : 'candidate', code: null, count: 0 }); return; }

    var name = v(p + 'name');
    var phone = cleanPhone(v(p + 'phone'));
    var email = v(p + 'email');
    var company = v('h-company');

    if (hire && company.length < 2) return fail(m.errCompany, 'h-company');
    if (name.length < 2) return fail(m.errName, p + 'name');
    if (!PHONE_RE.test(phone)) return fail(m.errPhone, p + 'phone');
    if (!EMAIL_RE.test(email)) return fail(hire ? m.errWorkEmail : m.errEmail, p + 'email');

    fd.append('type', hire ? 'employer' : 'candidate');
    fd.append('lang', lang);
    fd.append('name', name);
    fd.append('phone', phone);
    fd.append('email', email);
    fd.append('city', v(p + 'city'));
    if (hire) {
      fd.append('company', company);
      fd.append('hiring_for', v('h-hiring'));
      fd.append('volume', v('h-volume'));
      fd.append('company_size', v('h-size'));
    } else {
      fd.append('role', v('w-role'));
      fd.append('employed', $('#w-employed').checked ? 'true' : 'false');
      var cv = cvInput.files && cvInput.files[0];
      if (cv) fd.append('cv', cv, cv.name);
    }
    if (ref) fd.append('ref', ref);
    Object.keys(attribution).forEach(function (k) { if (attribution[k]) fd.append(k, attribution[k]); });

    submitBtn.disabled = true;
    var saving = document.createElement('span');
    saving.className = 'saving';
    saving.textContent = m.saving;
    submitBtn.appendChild(saving);
    $$('[data-for]', submitBtn).forEach(function (s) { s.style.visibility = 'hidden'; s.style.position = 'absolute'; });

    try {
      var res = await submitSignup(fd);
      var state = {
        type: hire ? 'employer' : 'candidate',
        code: res.code, count: res.count || 0, duplicate: !!res.duplicate,
        first: name.split(/\s+/)[0], company: company, email: email
      };
      if (res.code) set('wantd-me', JSON.stringify(state));
      showDone(state);
    } catch (e) {
      if (window.console) console.error(e);
      var map = {
        config: m.errConfig, name: m.errName, company: m.errCompany,
        phone: m.errPhone, email: hire ? m.errWorkEmail : m.errEmail,
        cv_type: m.errCvType, cv_size: m.errCvSize
      };
      var fields = { name: p + 'name', company: 'h-company', phone: p + 'phone', email: p + 'email' };
      fail(map[e.code] || m.errNetwork, fields[e.code]);
    } finally {
      submitBtn.disabled = false;
      saving.remove();
      $$('[data-for]', submitBtn).forEach(function (s) { s.style.visibility = ''; s.style.position = ''; });
    }
  });

  /* ------------------------------------------------------------------
     After sign-up: invite link + Pro progress
     ------------------------------------------------------------------ */
  var doneState = null;
  var linkBase = location.origin + location.pathname.replace(/index\.html$/, '');
  var inviteLink = function (code) { return linkBase + '?ref=' + code; };

  function renderDone() {
    var m = MSG[lang];
    var s = doneState;
    var hire = s.type === 'employer';
    var title = s.meOnly ? m.doneMe : (hire ? m.doneHire(s.company) : m.doneWork(s.first));
    $('.done-title', card).textContent = title;

    var text = s.duplicate ? m.dup : (s.email ? m.emailed(s.email) + ' ' : '') + (hire ? m.doneTextHire : m.doneTextWork);
    $('.done-text', card).textContent = s.meOnly ? '' : text;
    $('.done-text', card).hidden = !!s.meOnly;

    var link = s.code ? inviteLink(s.code) : linkBase;
    $('#ref-link').value = link.replace(/^https?:\/\//, '');
    $('.wa', card).href = 'https://wa.me/?text=' + encodeURIComponent((hire ? m.shareHire : m.shareWork) + link);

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
  }

  function showDone(state, opts) {
    doneState = state;
    setMode(state.type === 'employer' ? 'hire' : 'work');
    $('.form-view', card).hidden = true;
    $('.done-view', card).hidden = false;
    renderDone();
    if (!opts || !opts.quiet) {
      $('.done-title', card).focus({ preventScroll: true });
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  async function refreshProgress() {
    if (!doneState || !doneState.code) return;
    var st = await fetchStatus(doneState.code);
    if (!st) return;
    doneState.count = st.count;
    var me = getMe();
    if (me && me.code === doneState.code) { me.count = st.count; set('wantd-me', JSON.stringify(me)); }
    renderDone();
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') refreshProgress(); });

  $('.copy', card).addEventListener('click', function () {
    var b = this;
    var link = doneState && doneState.code ? inviteLink(doneState.code) : linkBase;
    var reset = function () { setTimeout(function () { b.innerHTML = dict()['done.copy']; }, 1800); };
    try {
      navigator.clipboard.writeText(link).then(function () { b.textContent = MSG[lang].copied; reset(); },
        function () { $('#ref-link').select(); b.textContent = MSG[lang].copyFallback; reset(); });
    } catch (e) { $('#ref-link').select(); b.textContent = MSG[lang].copyFallback; reset(); }
  });
  $('#ref-link').addEventListener('focus', function () { this.select(); });

  var nativeShare = $('.native-share', card);
  if (navigator.share) {
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', function () {
      var s = doneState || {};
      var link = s.code ? inviteLink(s.code) : linkBase;
      navigator.share({ title: 'wantd', text: (s.type === 'employer' ? MSG[lang].shareHire : MSG[lang].shareWork).trim(), url: link }).catch(function () {});
    });
  }

  $('.start-over', card).addEventListener('click', function () {
    set('wantd-me', null);
    doneState = null;
    form.reset(); showCv();
    $('.done-view', card).hidden = true;
    $('.form-view', card).hidden = false;
    if (history.replaceState && params.has('me')) { params.delete('me'); history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); }
  });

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

  var me = getMe();
  var meParam = (params.get('me') || '').toUpperCase();
  if (CODE_RE.test(meParam) && !(me && me.code === meParam)) {
    // Opened "Track your progress" from the email on a new device.
    fetchStatus(meParam).then(function (st) {
      if (st) showDone({ type: st.type, code: meParam, count: st.count, meOnly: true }, { quiet: true });
    });
  } else if (me && me.code) {
    showDone(me, { quiet: !CODE_RE.test(meParam) });
    refreshProgress();
  } else if (ref && ref !== (me && me.code)) {
    $('.invited', card).hidden = false;
  }
})();

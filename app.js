(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     Copy. English lives in index.html (captured on load); Arabic below.
     ------------------------------------------------------------------ */
  var AR = {
    'skip': 'انتقل للمحتوى',
    'nav.cand': 'للباحثين عن شغل',
    'nav.comp': 'للشركات',
    'nav.lang': 'English',

    'hero.eyebrow': 'وصول مبكر · القاهرة الكبرى',
    'hero.title': 'بطّل تدوّر على شغل.<br>خلّي الشغل <span class="grad-text">يدوّر عليك.</span>',
    'hero.lede': 'wantd بيوصّل الناس بالشركات أوتوماتيك. بتدوّر على شغل؟ اعمل بروفايل واحد وهتجيلك دعوات للمقابلات. بتوظّف؟ انشر الوظيفة وهتوصلك قائمة مرشحين جاهزة. من غير زحمة سي ڤيهات، ومن غير تطنيش.',
    'hero.notifSmall': 'wantd · دلوقتي',
    'hero.notif': 'شركة عايزة تعمل معاك مقابلة',
    'hero.c1title': 'عايز شغل',
    'hero.c1text': 'اتوصّل بكل شركة بتوظّف في مجالك. مجانًا.',
    'hero.c2title': 'بوظّف',
    'hero.c2text': 'قائمة مرشحين مناسبين ومترتبين لكل وظيفة.',

    'cand.title': 'خلّي الشغل <span class="grad-text">يلاقيك.</span>',
    'cand.lede': 'اعمل بروفايلك مرة واحدة. كل شركة بتوظّف في مجالك هتشوفك أوتوماتيك، ومش هتحتاج تقدّم على وظيفة تاني.',
    'cand.s1t': 'اعمل بروفايلك',
    'cand.s1p': 'الوظيفة اللي عايزها، منطقتك، المرتب اللي متوقعه، وفيديو تعريفي ٦٠ ثانية. مش محتاج سي ڤي.',
    'cand.s2t': 'بنبعتك للشركات',
    'cand.s2p': 'wantd بيبعت بروفايلك لكل شركة موثّقة بتوظّف في مجالك. إنت مش بتقدّم خالص.',
    'cand.s3t': 'وافق على المقابلات',
    'cand.s3p': 'الدعوات بتوضّح المرتب من الأول. اقبل أو تجاهل بضغطة واحدة.',
    'cand.ootTitle': 'شغّال دلوقتي؟ خلّيك Open to Offers.',
    'cand.ootText': 'شركتك الحالية مش هتقدر تشوفك، واسمك وصورتك بيفضلوا مخفيين لحد ما توافق. ومفيش عرض بيوصلك إلا والمرتب واضح فيه.',
    'perks.title': 'مميزات التسجيل المبكر',
    'cand.perk1': '<b>٣ شهور Pro مجانًا.</b> بتظهر الأول في قائمة كل شركة.',
    'cand.perk2': '<b>شارة عضو مؤسس</b> على بروفايلك، على طول.',
    'cand.perk3': '<b>أول وصول</b> لأول الشركات على wantd.',
    'cand.formTitle': 'احجز مكانك',
    'form.free': 'مجانًا. بياخد ٣٠ ثانية.',
    'cand.submit': 'احجز مكاني',
    'cand.fine': 'هنستخدم رقمك بس عشان نبلغك لما wantd يفتح. من غير سبام، ومش بنشارك بياناتك مع حد.',

    'f.name': 'الاسم بالكامل',
    'f.phone': 'رقم الواتساب',
    'f.city': 'المدينة',
    'f.email': 'الإيميل',
    'f.optional': '(اختياري)',
    'f.role': 'الوظيفة اللي عايزها',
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

    'comp.title': '٥٠٠ سي ڤي داخلين.<br><span class="grad-text">أحسن ٣ طالعين.</span>',
    'comp.lede': 'بطّل تفرز كوم سي ڤيهات. انشر الوظيفة، وwantd يبعتلك بس الناس المناسبين، مترتبين، ومع كل واحد فيديو تعريفي.',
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
    'comp.s1t': 'انشر الوظيفة',
    'comp.s1p': 'حدد الوظيفة والمنطقة ورينج المرتب. بتاخد دقيقتين.',
    'comp.s2t': 'استلم قائمة جاهزة',
    'comp.s2p': 'wantd بيبعتلك كل مرشح مناسب، مترتبين حسب التطابق.',
    'comp.s3t': 'ادعي بضغطة',
    'comp.s3p': 'اختار اللي عاجبك وابعت دعوات المقابلة، وهما بيأكدوا من موبايلهم.',
    'comp.v1t': 'وصّل لناس مش بتقدّم في أي مكان',
    'comp.v1p': 'Open to Offers بيوصّلك لناس شغّالين ومستعدين لفرصة أحسن، من غير ما يعلنوا ده.',
    'comp.v2t': 'كل الشركات موثّقة',
    'comp.v2p': 'بنتأكد من كل شركة بأوراق رسمية قبل ما تكلّم أي حد، وده اللي بيخلي المرشحين يردّوا فعلًا.',
    'comp.perk1': '<b>٦٠ يوم مجانًا</b> على أي باقة توظيف.',
    'comp.perk2': '<b>قائمة مرشحين جاهزة</b> لكل وظيفة تنشرها.',
    'comp.perk3': '<b>بنجهّزكم الأول</b>، قبل الإطلاق للكل.',
    'comp.formTitle': 'سجّل شركتك بدري',
    'comp.submit': 'سجّل شركتي',
    'comp.fine': 'هنكلمك على واتساب عشان نجهّز أول وظيفة. بياناتك مش بتتشارك مع حد.',

    'done.shareCand': 'تعرف حد بيدوّر على شغل؟ ابعتله wantd.',
    'done.shareComp': 'تعرف شركة تانية بتوظّف؟ ابعتلها wantd.',
    'done.wa': 'شارك على واتساب',
    'done.copy': 'انسخ اللينك',

    'faq.eyebrow': 'أسئلة',
    'faq.title': 'قبل ما تسجّل.',
    'faq.c1q': 'هو مجاني؟',
    'faq.c1a': 'التسجيل والترشيح مجانًا. Pro اختياري وبيخليك تظهر الأول في القوايم، واللي بيسجّلوا بدري بياخدوه ٣ شهور ببلاش.',
    'faq.c2q': 'شركتي الحالية هتشوفني؟',
    'faq.c2a': 'لأ. تقدر تحجب شركتك، واسمك وصورتك بيفضلوا مخفيين لحد ما توافق على عرض.',
    'faq.c3q': 'محتاج سي ڤي؟',
    'faq.c3a': 'لأ. البروفايل والفيديو التعريفي (٦٠ ثانية) كفاية. ولو عندك سي ڤي تقدر تضيفه.',
    'faq.c4q': 'الشركات حقيقية؟',
    'faq.c4a': 'كل شركة بتتراجع بأوراق رسمية قبل ما تكلّم أي حد. مفيش إعلانات وهمية.',
    'faq.c5q': 'wantd هيفتح إمتى؟',
    'faq.c5a': 'قريب، والبداية من القاهرة الكبرى. اللي في القائمة المبكرة هيعرفوا الأول على واتساب.',
    'faq.e1q': 'إيه الفرق بينه وبين مواقع التوظيف؟',
    'faq.e1a': 'مواقع التوظيف بتبعتلك كل اللي داس "قدّم". wantd بيبعتلك بس اللي مناسبين للوظيفة والمنطقة ورينج المرتب، مترتبين حسب التطابق.',
    'faq.e2q': 'نقدر نوظّف في أنهي وظايف؟',
    'faq.e2a': 'بنبدأ بخدمة العملاء والمبيعات ووظايف التسويق للمبتدئين في القاهرة الكبرى، وهنزوّد مجالات مع الوقت.',
    'faq.e3q': 'التكلفة كام؟',
    'faq.e3a': 'الشركات اللي في القائمة المبكرة بتاخد ٦٠ يوم مجانًا على أي باقة. وهنبعتلكم الأسعار قبل ما الفترة المجانية تخلص.',
    'faq.e4q': 'ليه لازم نتوثّق؟',
    'faq.e4a': 'التوثيق بيمنع الإعلانات الوهمية على wantd، وده اللي بيخلي المرشحين يثقوا في دعواتكم ويردّوا.',
    'faq.e5q': 'نبدأ إمتى؟',
    'faq.e5a': 'الشركات اللي في القائمة المبكرة بتتجهّز الأول، قبل الإطلاق للكل. هنكلمكم على واتساب عشان ننشر أول وظيفة.',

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
      errEmail: 'That email looks incomplete. Check it or leave it empty.',
      errWorkEmail: 'Add a work email so we can reach you.',
      errCompany: 'Add your company name.',
      errConfig: "Sign-ups aren't connected yet. Add your Supabase keys in config.js.",
      errNetwork: "We couldn't save your spot. Check your connection and try again.",
      saving: 'Saving…',
      copied: 'Copied',
      copyFallback: 'Press Ctrl+C',
      doneCand: function (n) { return n ? "You're on the list, " + n + '.' : "You're on the list."; },
      doneCandText: "We'll message you on WhatsApp the day wantd opens. Your 3 free months of Pro are locked in.",
      doneComp: function (c) { return c ? c + ' is on the list.' : "You're on the list."; },
      doneCompText: "We'll message you on WhatsApp before launch to set up your first role. Your 60 free days are locked in.",
      dupNote: ' You were already signed up, so nothing changed.',
      shareCand: 'Stop hunting for jobs. Get wantd. Join the early list: ',
      shareComp: 'Hiring? wantd sends you matched candidates, not CVs. Join the early list: '
    },
    ar: {
      title: 'wantd | الشغل بيدوّر عليك',
      errName: 'اكتب اسمك بالكامل.',
      errPhone: 'اكتب رقم موبايل مصري، زي 01012345678.',
      errEmail: 'الإيميل ده شكله ناقص. راجعه أو سيبه فاضي.',
      errWorkEmail: 'اكتب إيميل الشغل عشان نقدر نتواصل معاك.',
      errCompany: 'اكتب اسم الشركة.',
      errConfig: 'التسجيل لسه مش متوصّل. ضيف مفاتيح Supabase في config.js.',
      errNetwork: 'معرفناش نحفظ بياناتك. اتأكد من النت وجرّب تاني.',
      saving: 'بنحفظ…',
      copied: 'اتنسخ',
      copyFallback: 'اضغط Ctrl+C',
      doneCand: function (n) { return n ? 'إنت في القائمة يا ' + n + '.' : 'إنت في القائمة.'; },
      doneCandText: 'هنبعتلك على واتساب يوم ما wantd يفتح. الـ٣ شهور Pro المجانية محجوزالك.',
      doneComp: function (c) { return c ? c + ' في القائمة.' : 'إنتوا في القائمة.'; },
      doneCompText: 'هنكلمك على واتساب قبل الإطلاق عشان نجهّز أول وظيفة. الـ٦٠ يوم المجانية محجوزينلكم.',
      dupNote: ' إنت كنت مسجّل قبل كده، فمفيش حاجة اتغيرت.',
      shareCand: 'بطّل تدوّر على شغل، خلّي الشغل يدوّر عليك. سجّل في wantd: ',
      shareComp: 'بتوظّف؟ wantd بيبعتلك مرشحين مناسبين مش كوم سي ڤيهات. سجّل: '
    }
  };

  /* ------------------------------------------------------------------
     Language
     ------------------------------------------------------------------ */
  var EN = {};
  $$('[data-i18n]').forEach(function (el) {
    var k = el.getAttribute('data-i18n');
    if (!(k in EN)) EN[k] = el.innerHTML;
  });

  var lang = 'en';

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function setLang(l) {
    lang = l === 'ar' ? 'ar' : 'en';
    var dict = lang === 'ar' ? AR : EN;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (k in dict) el.innerHTML = dict[k];
    });
    var btn = $('#lang-btn');
    btn.setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
    btn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التحويل للعربي');
    document.title = MSG[lang].title;
    // Re-render any finished forms in the new language.
    $$('.card').forEach(function (card) { if (card._done) renderDone(card, card._done); });
    store('wantd-lang', lang);
  }

  function initialLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'ar' || q === 'en') return q;
    var saved = store('wantd-lang');
    if (saved === 'ar' || saved === 'en') return saved;
    return /^ar\b/i.test(navigator.language || '') ? 'ar' : 'en';
  }

  $('#lang-btn').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });

  /* ------------------------------------------------------------------
     Attribution (Instagram links etc.)
     ------------------------------------------------------------------ */
  var params = new URLSearchParams(location.search);
  var attribution = {
    utm_source: (params.get('utm_source') || '').slice(0, 100) || null,
    utm_medium: (params.get('utm_medium') || '').slice(0, 100) || null,
    utm_campaign: (params.get('utm_campaign') || '').slice(0, 100) || null,
    referrer: (document.referrer || '').slice(0, 500) || null
  };

  /* ------------------------------------------------------------------
     Database. Swap this one function to use a different backend.
     Resolves 'ok' or 'duplicate'; throws on any other failure.
     ------------------------------------------------------------------ */
  async function submitSignup(row) {
    var cfg = window.WANTD_CONFIG || {};
    var url = (cfg.SUPABASE_URL || '').replace(/\/+$/, '');
    var key = cfg.SUPABASE_ANON_KEY || '';
    if (!url || !key) { var e = new Error('not-configured'); e.code = 'config'; throw e; }

    var headers = {
      'apikey': key,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    };
    // Legacy anon keys are JWTs and also go in Authorization; new publishable keys don't.
    if (key.indexOf('eyJ') === 0) headers.Authorization = 'Bearer ' + key;

    var res = await fetch(url + '/rest/v1/signups', { method: 'POST', headers: headers, body: JSON.stringify(row) });
    if (res.ok) return 'ok';
    if (res.status === 409) return 'duplicate';
    var body = '';
    try { body = await res.text(); } catch (x) {}
    if (body.indexOf('23505') > -1) return 'duplicate';
    throw new Error('Supabase ' + res.status + ': ' + body);
  }

  /* ------------------------------------------------------------------
     Forms
     ------------------------------------------------------------------ */
  function cleanPhone(v) {
    var d = String(v || '')
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }) // Arabic-Indic digits
      .replace(/[\s\-().]/g, '');
    if (d.indexOf('+20') === 0) d = '0' + d.slice(3);
    else if (d.indexOf('0020') === 0) d = '0' + d.slice(4);
    else if (/^201\d{9}$/.test(d)) d = '0' + d.slice(2);
    return d;
  }
  var PHONE_RE = /^01[0125]\d{8}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function val(form, name) { var el = form.elements[name]; return el ? String(el.value).trim() : ''; }

  function fail(form, msg, field) {
    var err = $('.error', form);
    err.textContent = msg;
    err.hidden = false;
    $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (field && form.elements[field]) {
      form.elements[field].setAttribute('aria-invalid', 'true');
      form.elements[field].focus();
    }
  }

  function renderDone(card, state) {
    var m = MSG[lang];
    var isEmp = state.type === 'employer';
    $('.done-title', card).textContent = isEmp ? m.doneComp(state.company) : m.doneCand(state.first);
    $('.done-text', card).textContent = (isEmp ? m.doneCompText : m.doneCandText) + (state.duplicate ? m.dupNote : '');
    var link = location.origin + location.pathname;
    $('.wa', card).href = 'https://wa.me/?text=' + encodeURIComponent((isEmp ? m.shareComp : m.shareCand) + link);
  }

  function showDone(card, state) {
    card._done = state;
    $('.form-view', card).hidden = true;
    $('.done-view', card).hidden = false;
    renderDone(card, state);
    $('.done-title', card).focus({ preventScroll: true });
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  $$('form[data-type]').forEach(function (form) {
    var type = form.getAttribute('data-type');
    var card = form.closest('.card');
    var btn = $('button[type="submit"]', form);

    form.addEventListener('input', function (ev) {
      if (ev.target.hasAttribute('aria-invalid')) ev.target.removeAttribute('aria-invalid');
    });

    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var m = MSG[lang];
      $('.error', form).hidden = true;

      // Bots fill the hidden field; pretend it worked.
      if (val(form, 'website')) { showDone(card, { type: type }); return; }

      var name = val(form, 'name');
      var phone = cleanPhone(val(form, 'phone'));
      var email = val(form, 'email');
      var company = val(form, 'company');

      if (type === 'employer' && company.length < 2) return fail(form, m.errCompany, 'company');
      if (name.length < 2) return fail(form, m.errName, 'name');
      if (!PHONE_RE.test(phone)) return fail(form, m.errPhone, 'phone');
      if (type === 'employer' && !EMAIL_RE.test(email)) return fail(form, m.errWorkEmail, 'email');
      if (email && !EMAIL_RE.test(email)) return fail(form, m.errEmail, 'email');

      var row = {
        type: type,
        name: name,
        phone: phone,
        email: email || null,
        city: val(form, 'city'),
        lang: lang
      };
      if (type === 'candidate') {
        row.role = val(form, 'role');
        row.employed = !!form.elements.employed.checked;
      } else {
        row.company = company;
        row.company_size = val(form, 'company_size');
        row.hiring_for = val(form, 'hiring_for');
        row.volume = val(form, 'volume');
      }
      Object.keys(attribution).forEach(function (k) { row[k] = attribution[k]; });

      btn.disabled = true;
      btn.textContent = m.saving;
      try {
        var result = await submitSignup(row);
        showDone(card, { type: type, first: name.split(/\s+/)[0], company: company, duplicate: result === 'duplicate' });
      } catch (e) {
        if (window.console) console.error(e);
        fail(form, e.code === 'config' ? m.errConfig : m.errNetwork);
      } finally {
        btn.disabled = false;
        // Restore the label in the current language (it may have been switched mid-save).
        btn.innerHTML = (lang === 'ar' ? AR : EN)[btn.getAttribute('data-i18n')];
      }
    });
  });

  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var link = location.origin + location.pathname;
      var m = MSG[lang];
      var reset = function () { setTimeout(function () { b.innerHTML = (lang === 'ar' ? AR : EN)['done.copy']; }, 1800); };
      try {
        navigator.clipboard.writeText(link).then(function () { b.textContent = m.copied; reset(); },
          function () { b.textContent = m.copyFallback; reset(); });
      } catch (e) { b.textContent = m.copyFallback; reset(); }
    });
  });

  /* ------------------------------------------------------------------
     FAQ tabs
     ------------------------------------------------------------------ */
  var tabs = $$('[role="tab"]');
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (ev) {
      var dir = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
      if (!dir) return;
      if (document.documentElement.dir === 'rtl') dir = -dir;
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      selectTab(next); next.focus();
    });
  });
  // Clicking "For companies" in the nav opens the companies FAQ too.
  $$('a[href="#companies"], a[href="#join-company"]').forEach(function (a) {
    a.addEventListener('click', function () { selectTab($('#tab-e')); });
  });
  $$('a[href="#candidates"], a[href="#join-candidate"]').forEach(function (a) {
    a.addEventListener('click', function () { selectTab($('#tab-c')); });
  });

  /* ------------------------------------------------------------------
     Nav border on scroll
     ------------------------------------------------------------------ */
  var bar = $('.topbar');
  var onScroll = function () { bar.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  setLang(initialLang());
})();

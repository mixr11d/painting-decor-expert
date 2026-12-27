'use strict';

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function imageUrl(filename) {
  return encodeURI('/images/' + String(filename || '').trim());
}

function whatsappHref(config, customService) {
  var num = String((config.contact && config.contact.whatsapp) || '').replace(/\D/g, '');
  var baseMsg = (config.contact && config.contact.whatsappDefaultMessage) || '';
  var text = customService ? baseMsg + customService : baseMsg;
  return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
}

function telHref(config) {
  var phone = String((config.contact && config.contact.phone) || '').trim();
  return 'tel:' + phone;
}

function renderWhatsappForm(config, options) {
  var opts = options || {};
  var prefix = opts.prefix || 'hero';
  var defaultService = opts.defaultService || '';
  var title = opts.title || 'اطلب معاينة مجانية وتسعير فوري';
  var sub = opts.sub || 'سجل بياناتك وسيتم تحويلك مباشرة إلى واتساب لخدمتك بأسرع وقت في ' + config.business.city + '.';

  var serviceOptions = config.services.map(function (srv) {
    var selected = defaultService && defaultService === srv.slug ? ' selected' : '';
    return '<option value="' + esc(srv.title) + '"' + selected + '>' + esc(srv.shortTitle) + '</option>';
  }).join('\n');

  return [
    '<div class="lead-form-card">',
    '  <h2 class="lead-form-title">' + esc(title) + '</h2>',
    '  <p class="lead-form-sub">' + esc(sub) + '</p>',
    '  <form data-whatsapp-form="true" novalidate>',
    '    <div class="form-grid">',
    '      <div class="form-group">',
    '        <label for="' + esc(prefix) + '-name">الاسم الكريم</label>',
    '        <input id="' + esc(prefix) + '-name" name="name" type="text" class="form-control" placeholder="اكتب اسمك" required minlength="2" autocomplete="name" />',
    '      </div>',
    '      <div class="form-group">',
    '        <label for="' + esc(prefix) + '-phone">رقم الجوال</label>',
    '        <input id="' + esc(prefix) + '-phone" name="phone" type="tel" inputmode="tel" dir="ltr" class="form-control" placeholder="05XXXXXXXX" required autocomplete="tel" />',
    '      </div>',
    '      <div class="form-group">',
    '        <label for="' + esc(prefix) + '-service">الخدمة المطلوبة</label>',
    '        <select id="' + esc(prefix) + '-service" name="service" class="form-control" required>',
    '          <option value="">-- اختر الخدمة --</option>',
    serviceOptions,
    '        </select>',
    '      </div>',
    '      <div class="form-group">',
    '        <label for="' + esc(prefix) + '-district">الحي في ' + esc(config.business.city) + '</label>',
    '        <input id="' + esc(prefix) + '-district" name="district" type="text" class="form-control" placeholder="مثال: حي النرجس، الملقا، الياسمين..." />',
    '      </div>',
    '      <div class="form-group">',
    '        <label for="' + esc(prefix) + '-notes">تفاصيل أو مساحة العمل (اختياري)</label>',
    '        <textarea id="' + esc(prefix) + '-notes" name="notes" rows="2" class="form-control" placeholder="اذكر طلبك باختصار..."></textarea>',
    '      </div>',
    '      <div class="form-error" data-form-error role="alert" hidden></div>',
    '      <div class="form-status" data-form-status aria-live="polite" hidden></div>',
    '      <button type="submit" class="btn btn-whatsapp">إرسال الطلب عبر واتساب الآن</button>',
    '    </div>',
    '  </form>',
    '</div>'
  ].join('\n');
}

function renderCtaBanner(config, title, subtitle, serviceName) {
  return [
    '<section class="section">',
    '  <div class="container">',
    '    <div class="cta-banner">',
    '      <div>',
    '        <h2>' + esc(title) + '</h2>',
    '        <p>' + esc(subtitle) + '</p>',
    '      </div>',
    '      <div class="cta-banner-btns">',
    '        <a href="' + esc(telHref(config)) + '" class="btn btn-accent">اتصال مباشر: ' + esc(config.contact.phoneDisplay) + '</a>',
    '        <a href="' + esc(whatsappHref(config, serviceName || '')) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">طلب عبر واتساب</a>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');
}

function renderFaqList(faqs) {
  return '<div class="faq-list">' + faqs.map(function (item) {
    return [
      '<details class="faq-item">',
      '  <summary><span>' + esc(item.q) + '</span><span aria-hidden="true">+</span></summary>',
      '  <p>' + esc(item.a) + '</p>',
      '</details>'
    ].join('\n');
  }).join('\n') + '</div>';
}

function renderHomePage(config) {
  var heroBg = imageUrl(config.business.heroImage);

  var highlightsHtml = config.highlights.map(function (item) {
    return [
      '<article class="highlight-card">',
      '  <h3>' + esc(item.title) + '</h3>',
      '  <p>' + esc(item.desc) + '</p>',
      '</article>'
    ].join('\n');
  }).join('\n');

  var servicesHtml = config.services.map(function (srv) {
    var img = imageUrl(srv.heroImage || (srv.images && srv.images[0]));
    return [
      '<article class="service-card">',
      '  <img src="' + esc(img) + '" alt="' + esc(srv.shortTitle + ' في ' + config.business.city) + '" width="400" height="300" class="service-card-img" loading="lazy" decoding="async" />',
      '  <div class="service-card-body">',
      '    <h3 class="service-card-title">' + esc(srv.title) + '</h3>',
      '    <p class="service-card-desc">' + esc(srv.description) + '</p>',
      '    <div class="service-card-actions">',
      '      <a href="' + esc(telHref(config)) + '" class="btn btn-primary btn-sm">اتصال مباشر</a>',
      '      <a href="' + esc(whatsappHref(config, srv.shortTitle)) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">واتساب</a>',
      '      <a href="/' + esc(srv.slug) + '/" class="btn btn-outline-dark btn-sm btn-full">عرض تفاصيل الخدمة والصور</a>',
      '    </div>',
      '  </div>',
      '</article>'
    ].join('\n');
  }).join('\n');

  // اختيار صورتين من كل خدمة لمعرض الصفحة الرئيسية بدون تكرار
  var previewItems = [];
  var seenPreview = new Set();
  config.services.forEach(function (srv) {
    var count = 0;
    (srv.images || []).forEach(function (imgName) {
      if (count < 2 && !seenPreview.has(imgName)) {
        seenPreview.add(imgName);
        count++;
        previewItems.push({
          serviceTitle: srv.shortTitle,
          slug: srv.slug,
          src: imageUrl(imgName),
          alt: srv.shortTitle + ' في ' + config.business.city + ' - عمل منفذ رقم ' + count
        });
      }
    });
  });

  var previewGalleryHtml = previewItems.map(function (item) {
    return [
      '<article class="gallery-item">',
      '  <button type="button" class="gallery-trigger" data-lightbox-img="true" aria-label="تكبير صورة ' + esc(item.alt) + '">',
      '    <img src="' + esc(item.src) + '" alt="' + esc(item.alt) + '" width="400" height="300" class="gallery-img" loading="lazy" decoding="async" />',
      '    <div class="gallery-caption">' + esc(item.serviceTitle) + '</div>',
      '  </button>',
      '</article>'
    ].join('\n');
  }).join('\n');

  var districtsHtml = config.districts.map(function (d) {
    return '<span class="district-tag">' + esc(d) + '</span>';
  }).join('\n');

  var content = [
    '<section class="hero-section" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <div class="hero-grid">',
    '      <div>',
    '        <span class="hero-badge">معاينة مجانية في ' + esc(config.business.targetDistrictsSummary) + '</span>',
    '        <h1 class="hero-title">' + esc(config.business.fullName) + '</h1>',
    '        <p class="hero-desc">' + esc(config.business.description) + '</p>',
    '        <div class="hero-cta-row">',
    '          <a href="' + esc(telHref(config)) + '" class="btn btn-accent">اتصال: ' + esc(config.contact.phoneDisplay) + '</a>',
    '          <a href="' + esc(whatsappHref(config, '')) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">واتساب مباشر</a>',
    '        </div>',
    '        <div class="hero-trust-pills">',
    '          <span class="trust-pill">' + esc(config.business.warranty) + '</span>',
    '          <span class="trust-pill">كتالوجات للمعاينة والاختيار</span>',
    '          <span class="trust-pill">محافظة تامة على نظافة الأثاث</span>',
    '          <span class="trust-pill">أسعار مناسبة ومخفضة</span>',
    '        </div>',
    '      </div>',
    '      <div>',
    renderWhatsappForm(config, { prefix: 'home-hero' }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">خدماتنا المتخصصة في ' + esc(config.business.city) + '</span>',
    '      <h2 class="section-title">تنفيذ دهانات وتركيب ديكورات وعزل أسطح باحترافية عالية</h2>',
    '      <p class="section-lead">نقدم باقة متكاملة من أعمال الدهانات الداخلية والخارجية ورش الأبواب وعزل الأسطح والديكورات حسب الطلب مع معاينة مجانية وضمان تنفيذ.</p>',
    '    </div>',
    '    <div class="services-grid">' + servicesHtml + '</div>',
    '  </div>',
    '</section>',

    '<section class="section section-alt">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">لماذا يختارنا عملاؤنا في ' + esc(config.business.city) + '؟</span>',
    '      <h2 class="section-title">مميزاتنا والتزامنا في كل مشروع</h2>',
    '    </div>',
    '    <div class="highlights-grid">' + highlightsHtml + '</div>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">نماذج من أعمالنا الفعلية</span>',
    '      <h2 class="section-title">معرض الدهانات والديكورات والعزل في ' + esc(config.business.city) + '</h2>',
    '      <p class="section-lead">صور حقيقية لأعمالنا المنفذة في الدهانات الداخلية، البروفايل الخارجي، عزل الأسطح، رش الأبواب، والديكورات.</p>',
    '    </div>',
    '    <div class="gallery-grid">' + previewGalleryHtml + '</div>',
    '    <div style="margin-top:20px;">',
    '      <a href="/gallery/" class="btn btn-primary">تصفح معرض الأعمال المصنف بالكامل</a>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section section-alt">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">نطاق التغطية الميدانية</span>',
    '      <h2 class="section-title">نصلك حيث أنت في جميع أحياء ' + esc(config.business.city) + ' وأحياء شمال ' + esc(config.business.city) + '</h2>',
    '    </div>',
    '    <div class="districts-grid">' + districtsHtml + '</div>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">إجابات سريعة</span>',
    '      <h2 class="section-title">الأسئلة الشائعة</h2>',
    '    </div>',
    renderFaqList(config.generalFaqs),
    '  </div>',
    '</section>',

    renderCtaBanner(
      config,
      'جاهز لبدء العمل في منزلك أو مشروعك بالرياض؟',
      'احجز معاينة مجانية الآن مع إحضار كتالوجات الألوان والتصاميم إلى موقعك.',
      ''
    )
  ].join('\n');

  return {
    slug: '',
    outputPath: 'index.html',
    seoTitle: config.business.fullName + ' | ' + config.business.specialty + ' بضمان تنفيذ',
    seoDescription: config.business.description.slice(0, 158),
    heroBgUrl: heroBg,
    robots: 'index, follow',
    content: content
  };
}

function renderServicePage(config, service) {
  var heroBg = imageUrl(service.heroImage || (service.images && service.images[0]));

  var featuresHtml = (service.features || []).map(function (f) {
    return '<li>&#10004; ' + esc(f) + '</li>';
  }).join('\n');

  var stepsHtml = (service.steps || []).map(function (s, idx) {
    return [
      '<article class="step-card">',
      '  <span class="step-num">' + (idx + 1) + '</span>',
      '  <h3>الخطوة ' + (idx + 1) + '</h3>',
      '  <p>' + esc(s) + '</p>',
      '</article>'
    ].join('\n');
  }).join('\n');

  var uniqueImages = Array.from(new Set(service.images || []));
  var galleryHtml = uniqueImages.map(function (imgName, idx) {
    var altText = service.shortTitle + ' في ' + config.business.city + ' - نموذج ' + (idx + 1);
    return [
      '<article class="gallery-item">',
      '  <button type="button" class="gallery-trigger" data-lightbox-img="true" aria-label="تكبير ' + esc(altText) + '">',
      '    <img src="' + esc(imageUrl(imgName)) + '" alt="' + esc(altText) + '" width="400" height="300" class="gallery-img" loading="lazy" decoding="async" />',
      '    <div class="gallery-caption">' + esc(service.shortTitle) + ' #' + (idx + 1) + '</div>',
      '  </button>',
      '</article>'
    ].join('\n');
  }).join('\n');

  var otherServicesHtml = config.services
    .filter(function (s) { return s.slug !== service.slug; })
    .map(function (s) {
      return '<a href="/' + esc(s.slug) + '/" class="district-tag">' + esc(s.shortTitle) + '</a>';
    }).join('\n');

  var content = [
    '<section class="hero-section" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <div class="hero-grid">',
    '      <div>',
    '        <nav class="breadcrumb" aria-label="مسار التنقل">',
    '          <a href="/">الرئيسية</a> / <span>' + esc(service.shortTitle) + '</span>',
    '        </nav>',
    '        <span class="hero-badge">معاينة مجانية + ' + esc(config.business.warranty) + '</span>',
    '        <h1 class="hero-title">' + esc(service.title) + '</h1>',
    '        <p class="hero-desc">' + esc(service.description) + '</p>',
    '        <div class="hero-cta-row">',
    '          <a href="' + esc(telHref(config)) + '" class="btn btn-accent">اتصال مباشر: ' + esc(config.contact.phoneDisplay) + '</a>',
    '          <a href="' + esc(whatsappHref(config, service.shortTitle)) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">اطلب الخدمة واتساب</a>',
    '        </div>',
    '        <div class="hero-trust-pills">',
    '          <span class="trust-pill">مواد أصلية</span>',
    '          <span class="trust-pill">أسعار مناسبة</span>',
    '          <span class="trust-pill">نظافة المكان والأثاث</span>',
    '        </div>',
    '      </div>',
    '      <div>',
    renderWhatsappForm(config, {
      prefix: 'srv-' + service.slug,
      defaultService: service.slug,
      title: 'طلب خدمة: ' + service.shortTitle
    }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">جودة التنفيذ</span>',
    '      <h2 class="section-title">ما الذي يميز خدمتنا في ' + esc(service.shortTitle) + '؟</h2>',
    '    </div>',
    '    <ul class="check-list">' + featuresHtml + '</ul>',
    '  </div>',
    '</section>',

    '<section class="section section-alt">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">منهجية العمل</span>',
    '      <h2 class="section-title">خطوات تنفيذ الخدمة من المعاينة حتى التسليم</h2>',
    '    </div>',
    '    <div class="steps-grid">' + stepsHtml + '</div>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">أعمالنا المصوّرة</span>',
    '      <h2 class="section-title">معرض صور ' + esc(service.shortTitle) + ' في ' + esc(config.business.city) + '</h2>',
    '    </div>',
    '    <div class="gallery-grid">' + galleryHtml + '</div>',
    '  </div>',
    '</section>',

    '<section class="section section-alt">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">أسئلة متكررة</span>',
    '      <h2 class="section-title">استفسارات شائعة حول ' + esc(service.shortTitle) + '</h2>',
    '    </div>',
    renderFaqList(service.faqs || []),
    '    <div style="margin-top:26px;">',
    '      <h3 style="margin:0 0 10px;">خدماتنا الأخرى في ' + esc(config.business.city) + ':</h3>',
    '      <div class="districts-grid">' + otherServicesHtml + '</div>',
    '    </div>',
    '  </div>',
    '</section>',

    renderCtaBanner(
      config,
      'تواصل الآن لحجز معاينة مجانية لخدمة ' + service.shortTitle,
      'نصلك حيث أنت في جميع أحياء الرياض وأحياء شمال الرياض.',
      service.shortTitle
    )
  ].join('\n');

  return {
    slug: service.slug,
    outputPath: service.slug + '/index.html',
    seoTitle: service.seoTitle,
    seoDescription: service.seoDescription,
    heroBgUrl: heroBg,
    robots: 'index, follow',
    faqs: service.faqs || [],
    content: content
  };
}

function renderGalleryPage(config) {
  var heroBg = imageUrl(config.business.heroImage);

  var filterBtns = [
    '<button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">جميع الأعمال</button>'
  ].concat(config.services.map(function (srv) {
    return '<button type="button" class="filter-btn" data-filter="' + esc(srv.slug) + '" aria-pressed="false">' + esc(srv.shortTitle) + '</button>';
  })).join('\n');

  var seen = new Set();
  var itemsHtml = [];
  config.services.forEach(function (srv) {
    (srv.images || []).forEach(function (imgName, idx) {
      if (seen.has(imgName)) return;
      seen.add(imgName);
      var altText = srv.shortTitle + ' في ' + config.business.city + ' - صورة ' + (idx + 1);
      itemsHtml.push([
        '<article class="gallery-item" data-gallery-item="true" data-category="' + esc(srv.slug) + '">',
        '  <button type="button" class="gallery-trigger" data-lightbox-img="true" aria-label="تكبير ' + esc(altText) + '">',
        '    <img src="' + esc(imageUrl(imgName)) + '" alt="' + esc(altText) + '" width="400" height="300" class="gallery-img" loading="lazy" decoding="async" />',
        '    <div class="gallery-caption">' + esc(srv.shortTitle) + '</div>',
        '  </button>',
        '</article>'
      ].join('\n'));
    });
  });

  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a> / <span>معرض الأعمال</span></nav>',
    '    <h1 class="hero-title">معرض أعمال الدهانات والديكورات والعزل في ' + esc(config.business.city) + '</h1>',
    '    <p class="hero-desc">تصفح صور أعمالنا الفعلية مصنفة حسب الخدمة: دهانات داخلية، دهانات خارجية وبروفايل، عزل أسطح، رش أبواب، وديكورات.</p>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="gallery-filters" data-gallery-filters="true" role="group" aria-label="تصنيف صور الأعمال">',
    filterBtns,
    '    </div>',
    '    <div class="gallery-grid">' + itemsHtml.join('\n') + '</div>',
    '  </div>',
    '</section>',

    renderCtaBanner(
      config,
      'أعجبك مستوى التنفيذ؟ اطلب معاينة مجانية الآن',
      'نوفر كتالوجات للمعاينة والاختيار مع أسعار مناسبة ومخفضة وضمان تركيب وتنفيذ.',
      ''
    )
  ].join('\n');

  return {
    slug: 'gallery',
    outputPath: 'gallery/index.html',
    seoTitle: 'معرض أعمال الدهانات والديكورات في الرياض | ' + config.business.shortName,
    seoDescription: 'شاهد معرض صور أعمالنا المنفذة في الرياض: دهانات داخلية ومعجون، بروفايل ورشة، عزل أسطح، رش أبواب، وديكورات شاشات ومجالس.',
    heroBgUrl: heroBg,
    robots: 'index, follow',
    content: content
  };
}

function renderAboutPage(config) {
  var heroBg = imageUrl(config.business.heroImage);
  var highlightsHtml = config.highlights.map(function (item) {
    return '<article class="highlight-card"><h3>' + esc(item.title) + '</h3><p>' + esc(item.desc) + '</p></article>';
  }).join('\n');

  var districtsHtml = config.districts.map(function (d) {
    return '<span class="district-tag">' + esc(d) + '</span>';
  }).join('\n');

  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a> / <span>من نحن</span></nav>',
    '    <h1 class="hero-title">من نحن ومميزاتنا | ' + esc(config.business.fullName) + '</h1>',
    '    <p class="hero-desc">' + esc(config.business.description) + '</p>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">خبرة ومصداقية</span>',
    '      <h2 class="section-title">التزامنا بالجودة والنظافة والمواعيد</h2>',
    '      <p class="section-lead">نعمل في ' + esc(config.business.city) + ' بخبرة تمتد لسنوات في ' + esc(config.business.specialty) + '، مع توفير كتالوجات للمعاينة والاختيار، استخدام أجود المواد الأصلية، وتقديم ' + esc(config.business.warranty) + '.</p>',
    '    </div>',
    '    <div class="highlights-grid">' + highlightsHtml + '</div>',
    '  </div>',
    '</section>',

    '<section class="section section-alt">',
    '  <div class="container">',
    '    <div class="section-head">',
    '      <span class="section-kicker">تغطية شاملة</span>',
    '      <h2 class="section-title">أحياء ' + esc(config.business.city) + ' التي نخدمها</h2>',
    '    </div>',
    '    <div class="districts-grid">' + districtsHtml + '</div>',
    '  </div>',
    '</section>',

    renderCtaBanner(
      config,
      'تواصل معنا الآن للمعاينة المجانية',
      'اتصل بنا أو أرسل رسالة واتساب لنصلك حيث أنت بالرياض.',
      ''
    )
  ].join('\n');

  return {
    slug: 'about',
    outputPath: 'about/index.html',
    seoTitle: 'من نحن ومميزاتنا | ' + config.business.fullName,
    seoDescription: 'تعرف على خبرتنا في تنفيذ الدهانات والديكورات والعزل في الرياض، مع معاينة مجانية وضمان تركيب وتنفيذ وأسعار مناسبة.',
    heroBgUrl: heroBg,
    robots: 'index, follow',
    content: content
  };
}

function renderContactPage(config) {
  var heroBg = imageUrl(config.business.heroImage);

  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a> / <span>اتصل بنا</span></nav>',
    '    <h1 class="hero-title">اتصل بنا واحجز معاينة مجانية في ' + esc(config.business.city) + '</h1>',
    '    <p class="hero-desc">نصلك حيث أنت في جميع أحياء الرياض وأحياء شمال الرياض مع كتالوجات الألوان والتصاميم.</p>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    '    <div class="hero-grid">',
    '      <div>',
    '        <div class="section-head">',
    '          <span class="section-kicker">قنوات التواصل المباشر</span>',
    '          <h2 class="section-title">تواصل سريع بالاتصال أو الواتساب</h2>',
    '        </div>',
    '        <div class="highlights-grid">',
    '          <article class="highlight-card">',
    '            <h3>الاتصال الهاتفي المباشر</h3>',
    '            <p>للاستفسار الفوري أو حجز موعد المعاينة المجانية.</p>',
    '            <div style="margin-top:12px;"><a href="' + esc(telHref(config)) + '" class="btn btn-primary btn-sm">اتصال: ' + esc(config.contact.phoneDisplay) + '</a></div>',
    '          </article>',
    '          <article class="highlight-card">',
    '            <h3>المراسلة عبر واتساب</h3>',
    '            <p>أرسل تفاصيل طلبك أو صور المكان على الواتساب مباشرة.</p>',
    '            <div style="margin-top:12px;"><a href="' + esc(whatsappHref(config, '')) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">مراسلة واتساب</a></div>',
    '          </article>',
    '          <article class="highlight-card">',
    '            <h3>نطاق الخدمة وساعات العمل</h3>',
    '            <p>' + esc(config.business.targetDistrictsSummary) + '</p>',
    '            <p>' + esc(config.business.workingHours) + '</p>',
    '          </article>',
    '          <article class="highlight-card">',
    '            <h3>المعاينة والضمان</h3>',
    '            <p>المعاينة مجانية مع كتالوجات للاختيار، ويشمل العمل ' + esc(config.business.warranty) + '.</p>',
    '          </article>',
    '        </div>',
    '      </div>',
    '      <div>',
    renderWhatsappForm(config, {
      prefix: 'contact-page',
      title: 'نموذج طلب خدمة ومعاينة مجانية',
      sub: 'املأ الحقول التالية وسيفتح معك الواتساب مباشرة لإرسال الطلب.'
    }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');

  return {
    slug: 'contact',
    outputPath: 'contact/index.html',
    seoTitle: 'اتصل بنا والمعاينة المجانية | ' + config.business.fullName,
    seoDescription: 'تواصل مع معلم دهانات وديكورات بالرياض على الرقم ' + config.contact.phoneDisplay + ' أو عبر الواتساب لحجز معاينة مجانية.',
    heroBgUrl: heroBg,
    robots: 'index, follow',
    content: content
  };
}

function renderFaqPage(config) {
  var heroBg = imageUrl(config.business.heroImage);
  var allFaqs = config.generalFaqs.slice();
  config.services.forEach(function (srv) {
    (srv.faqs || []).forEach(function (f) {
      allFaqs.push(f);
    });
  });

  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a> / <span>الأسئلة الشائعة</span></nav>',
    '    <h1 class="hero-title">الأسئلة الشائعة حول الدهانات والديكورات والعزل بالرياض</h1>',
    '    <p class="hero-desc">إجابات واضحة عن المعاينة المجانية، الأسعار، الضمان، ونظافة المكان.</p>',
    '  </div>',
    '</section>',

    '<section class="section">',
    '  <div class="container">',
    renderFaqList(allFaqs),
    '  </div>',
    '</section>',

    renderCtaBanner(
      config,
      'لديك استفسار آخر؟ تواصل معنا مباشرة',
      'يسعدنا الرد على جميع استفساراتك وتحديد موعد معاينة مجانية.',
      ''
    )
  ].join('\n');

  return {
    slug: 'faq',
    outputPath: 'faq/index.html',
    seoTitle: 'الأسئلة الشائعة | ' + config.business.fullName,
    seoDescription: 'إجابات الأسئلة الشائعة حول خدمات الدهانات الداخلية والخارجية والبروفايل وعزل الأسطح ورش الأبواب والديكورات في الرياض.',
    heroBgUrl: heroBg,
    robots: 'index, follow',
    faqs: allFaqs,
    content: content
  };
}

function renderPrivacyPage(config) {
  var heroBg = imageUrl(config.business.heroImage);
  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a> / <span>سياسة الخصوصية</span></nav>',
    '    <h1 class="hero-title">سياسة الخصوصية</h1>',
    '  </div>',
    '</section>',
    '<section class="section">',
    '  <div class="container">',
    '    <article class="prose-card">',
    '      <h2>1. جمع البيانات واستخدامها</h2>',
    '      <p>عند استخدام نموذج الطلب السريع في موقع ' + esc(config.business.fullName) + '، يتم توجيه البيانات التي تدخلها (الاسم، رقم الجوال، الخدمة المطلوبة، الحي، والملاحظات) مباشرة إلى محادثة الواتساب الخاصة بالنشاط بغرض التواصل معك وتحديد موعد المعاينة المجانية وتقديم عرض السعر فقط.</p>',
    '      <h2>2. عدم مشاركة البيانات</h2>',
    '      <p>لا نقوم ببيع أو تأجير أو مشاركة أرقام الهواتف أو بيانات العملاء مع أي جهات تسويقية خارجية.</p>',
    '      <h2>3. قياس أداء الإعلانات</h2>',
    '      <p>قد يستخدم الموقع تقنيات قياس التحويلات الخاصة بإعلانات جوجل (Google Ads) لقياس نقرات الاتصال والواتساب وإرسال نموذج الطلب بهدف تحسين جودة الخدمة والإعلانات.</p>',
    '      <h2>4. التواصل بشأن الخصوصية</h2>',
    '      <p>لأي استفسار حول الخصوصية يمكنك التواصل معنا على الرقم ' + esc(config.contact.phoneDisplay) + '.</p>',
    '    </article>',
    '  </div>',
    '</section>'
  ].join('\n');

  return {
    slug: 'privacy-policy',
    outputPath: 'privacy-policy/index.html',
    seoTitle: 'سياسة الخصوصية | ' + config.business.fullName,
    seoDescription: 'سياسة الخصوصية وحماية بيانات العملاء في موقع ' + config.business.fullName + '.',
    heroBgUrl: heroBg,
    robots: 'index, follow',
    content: content
  };
}

function renderTermsPage(config) {
  var heroBg = imageUrl(config.business.heroImage);
  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <nav class="breadcrumb" aria-label="مسار التنقل"><a href="/">الرئيسية</a> / <span>الشروط والأحكام</span></nav>',
    '    <h1 class="hero-title">الشروط والأحكام</h1>',
    '  </div>',
    '</section>',
    '<section class="section">',
    '  <div class="container">',
    '    <article class="prose-card">',
    '      <h2>1. المعاينة وتقديم الأسعار</h2>',
    '      <p>المعاينة مجانية داخل مدينة ' + esc(config.business.city) + '، ويتم الاتفاق على السعر النهائي والمواد والألوان من الكتالوجات بوضوح مع العميل قبل البدء في التنفيذ.</p>',
    '      <h2>2. نطاق الأعمال</h2>',
    '      <p>تشمل خدماتنا ' + esc(config.business.specialty) + ' وعزل الأسطح ورش الأبواب حسب الطلب ووفق المواصفات المتفق عليها عند المعاينة.</p>',
    '      <h2>3. الضمان ونظافة الموقع</h2>',
    '      <p>نلتزم بالمحافظة على نظافة المكان والأثاث أثناء العمل وبعد الانتهاء، مع تقديم ' + esc(config.business.warranty) + ' على الأعمال المنفذة وفق المتفق عليه.</p>',
    '      <h2>4. التعديلات</h2>',
    '      <p>أي أعمال إضافية خارج الاتفاق المبدئي يتم تسعيرها والاتفاق عليها مسبقاً مع العميل قبل التنفيذ.</p>',
    '    </article>',
    '  </div>',
    '</section>'
  ].join('\n');

  return {
    slug: 'terms',
    outputPath: 'terms/index.html',
    seoTitle: 'الشروط والأحكام | ' + config.business.fullName,
    seoDescription: 'الشروط والأحكام الخاصة بالمعاينة والتنفيذ والضمان لدى ' + config.business.fullName + '.',
    heroBgUrl: heroBg,
    robots: 'index, follow',
    content: content
  };
}

function render404Page(config) {
  var heroBg = imageUrl(config.business.heroImage);
  var content = [
    '<section class="hero-section hero-inner" style="--hero-bg: url(\'' + esc(heroBg) + '\');">',
    '  <div class="container">',
    '    <h1 class="hero-title">الصفحة غير موجودة (404)</h1>',
    '    <p class="hero-desc">عذراً، الرابط الذي طلبته غير متوفر أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية أو التواصل معنا مباشرة.</p>',
    '    <div class="cta-banner-btns">',
    '      <a href="/" class="btn btn-accent">العودة للرئيسية</a>',
    '      <a href="' + esc(telHref(config)) + '" class="btn btn-outline-light">اتصال: ' + esc(config.contact.phoneDisplay) + '</a>',
    '      <a href="' + esc(whatsappHref(config, '')) + '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">واتساب مباشر</a>',
    '    </div>',
    '  </div>',
    '</section>'
  ].join('\n');

  return {
    slug: '404',
    outputPath: '404.html',
    seoTitle: 'الصفحة غير موجودة | ' + config.business.shortName,
    seoDescription: 'الصفحة غير موجودة - ' + config.business.fullName,
    heroBgUrl: heroBg,
    robots: 'noindex, nofollow',
    excludeFromSitemap: true,
    content: content
  };
}

module.exports = {
  esc: esc,
  imageUrl: imageUrl,
  whatsappHref: whatsappHref,
  telHref: telHref,
  renderHomePage: renderHomePage,
  renderServicePage: renderServicePage,
  renderGalleryPage: renderGalleryPage,
  renderAboutPage: renderAboutPage,
  renderContactPage: renderContactPage,
  renderFaqPage: renderFaqPage,
  renderPrivacyPage: renderPrivacyPage,
  renderTermsPage: renderTermsPage,
  render404Page: render404Page
};

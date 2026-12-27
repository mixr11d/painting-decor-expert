'use strict';

const fs = require('fs');
const path = require('path');
const pagesLib = require('../src/lib/pages');

const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');
const imagesSrcDir = path.join(rootDir, 'images');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function buildNavLinks(config, currentSlug, isMobile) {
  const baseLinks = [
    { slug: '', href: '/', label: 'الرئيسية' },
    { slug: 'gallery', href: '/gallery/', label: 'معرض الأعمال' },
    { slug: 'about', href: '/about/', label: 'من نحن' },
    { slug: 'faq', href: '/faq/', label: 'الأسئلة الشائعة' },
    { slug: 'contact', href: '/contact/', label: 'اتصل بنا' }
  ];

  if (!isMobile) {
    const serviceLinks = config.services.slice(0, 3).map((srv) => {
      const curr = currentSlug === srv.slug ? ' aria-current="page"' : '';
      return '<a href="/' + pagesLib.esc(srv.slug) + '/"' + curr + '>' + pagesLib.esc(srv.shortTitle) + '</a>';
    });
    const navHtml = baseLinks.map((item) => {
      const curr = currentSlug === item.slug ? ' aria-current="page"' : '';
      return '<a href="' + item.href + '"' + curr + '>' + pagesLib.esc(item.label) + '</a>';
    });
    return [navHtml[0]].concat(serviceLinks, navHtml.slice(1)).join('\n');
  }

  const mobileMain = baseLinks.map((item) => {
    const curr = currentSlug === item.slug ? ' aria-current="page"' : '';
    return '<li><a href="' + item.href + '"' + curr + '>' + pagesLib.esc(item.label) + '</a></li>';
  });

  const mobileServices = config.services.map((srv) => {
    const curr = currentSlug === srv.slug ? ' aria-current="page"' : '';
    return '<li><a href="/' + pagesLib.esc(srv.slug) + '/"' + curr + '>' + pagesLib.esc(srv.shortTitle) + '</a></li>';
  });

  return [
    mobileMain[0],
    '<li class="drawer-group-label">الخدمات</li>',
    mobileServices.join('\n'),
    '<li class="drawer-group-label">صفحات الموقع</li>',
    mobileMain.slice(1).join('\n'),
    '<li><a href="/privacy-policy/">سياسة الخصوصية</a></li>',
    '<li><a href="/terms/">الشروط والأحكام</a></li>'
  ].join('\n');
}

function buildSchema(config, pageData, canonicalUrl, ogImageUrl) {
  const schemas = [];

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: config.business.fullName,
    description: config.business.description,
    url: config.siteUrl,
    image: ogImageUrl,
    telephone: config.contact.phone,
    areaServed: {
      '@type': 'City',
      name: config.business.city
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: config.business.city,
      addressCountry: 'SA'
    }
  });

  if (pageData.faqs && pageData.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pageData.faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a
        }
      }))
    });
  }

  return schemas
    .map((obj) => '<script type="application/ld+json">' + JSON.stringify(obj).replace(/<\//g, '<\\/') + '</script>')
    .join('\n');
}

function validateAndCopyAssets(config) {
  if (!fs.existsSync(imagesSrcDir)) {
    console.warn('[تحذير] مجلد images/ غير موجود في جذر المشروع.');
  } else {
    copyDirRecursive(imagesSrcDir, path.join(distDir, 'images'));
  }

  // التحقق من وجود صور الشعار والبانر والخدمات
  const requiredImages = new Set([config.business.logo, config.business.heroImage]);
  config.services.forEach((srv) => {
    if (srv.heroImage) requiredImages.add(srv.heroImage);
    (srv.images || []).forEach((img) => requiredImages.add(img));
  });

  requiredImages.forEach((imgName) => {
    if (imgName && !fs.existsSync(path.join(imagesSrcDir, imgName))) {
      console.warn('[تحذير] الصورة المحددة غير موجودة داخل images/: ' + imgName);
    }
  });

  // نسخ صورة مشاركة الواتساب OG إلى جذر dist/
  const ogFile = String(config.business.ogImage || '').trim();
  const validOgExt = /\.(jpe?g|png)$/i.test(ogFile);
  if (!ogFile || !validOgExt) {
    console.warn('[تحذير] صورة OG غير صالحة أو غير محددة (يجب أن تكون jpg أو jpeg أو png): ' + ogFile);
  } else {
    const ogInRoot = path.join(rootDir, ogFile);
    const ogInImages = path.join(imagesSrcDir, ogFile);
    const ogDest = path.join(distDir, path.basename(ogFile));
    if (fs.existsSync(ogInRoot)) {
      fs.copyFileSync(ogInRoot, ogDest);
    } else if (fs.existsSync(ogInImages)) {
      fs.copyFileSync(ogInImages, ogDest);
    } else {
      console.warn('[تحذير] لم يتم العثور على صورة OG للمشاركة (' + ogFile + ') في جذر المشروع أو مجلد images/.');
    }
  }

  // نسخ ملفات JavaScript
  const jsDestDir = path.join(distDir, 'assets', 'js');
  ensureDir(jsDestDir);
  fs.copyFileSync(path.join(srcDir, 'assets', 'js', 'tracking.js'), path.join(jsDestDir, 'tracking.js'));
  fs.copyFileSync(path.join(srcDir, 'assets', 'js', 'site.js'), path.join(jsDestDir, 'site.js'));
}

function build() {
  const config = JSON.parse(fs.readFileSync(path.join(srcDir, 'data', 'site-config.json'), 'utf8'));
  const layoutTemplate = fs.readFileSync(path.join(srcDir, 'templates', 'layout.html'), 'utf8');
  const rawCss = fs.readFileSync(path.join(srcDir, 'assets', 'css', 'styles.css'), 'utf8');
  const inlineCss = minifyCss(rawCss);

  fs.rmSync(distDir, { recursive: true, force: true });
  ensureDir(distDir);

  validateAndCopyAssets(config);

  const siteUrl = String(config.siteUrl || '').replace(/\/+$/, '');
  const ogFileBase = path.basename(String(config.business.ogImage || 'logo-wa.jpeg'));
  const ogImageUrl = siteUrl + '/' + encodeURIComponent(ogFileBase);
  const logoUrl = pagesLib.imageUrl(config.business.logo);
  const currentYear = String(new Date().getFullYear());

  const trackingConfigJson = JSON.stringify({
    conversionId: (config.tracking && config.tracking.conversionId) || '',
    labels: {
      call: (config.tracking && config.tracking.labels && config.tracking.labels.call) || '',
      whatsapp: (config.tracking && config.tracking.labels && config.tracking.labels.whatsapp) || '',
      form_whatsapp: (config.tracking && config.tracking.labels && config.tracking.labels.form_whatsapp) || ''
    },
    excludedPhones: (config.developer && config.developer.excludedPhones) || [],
    whatsappNumber: (config.contact && config.contact.whatsapp) || '',
    whatsappDefaultMessage: (config.contact && config.contact.whatsappDefaultMessage) || ''
  }).replace(/<\//g, '<\\/');

  const devWaUrl = 'https://wa.me/' +
    String((config.developer && config.developer.whatsapp) || '').replace(/\D/g, '') +
    '?text=' + encodeURIComponent((config.developer && config.developer.whatsappMessage) || '');

  const footerServiceLinks = config.services.map((srv) =>
    '<li><a href="/' + pagesLib.esc(srv.slug) + '/">' + pagesLib.esc(srv.shortTitle) + '</a></li>'
  ).join('\n');

  const allPages = [
    pagesLib.renderHomePage(config),
    ...config.services.map((srv) => pagesLib.renderServicePage(config, srv)),
    pagesLib.renderGalleryPage(config),
    pagesLib.renderAboutPage(config),
    pagesLib.renderContactPage(config),
    pagesLib.renderFaqPage(config),
    pagesLib.renderPrivacyPage(config),
    pagesLib.renderTermsPage(config),
    pagesLib.render404Page(config)
  ];

  const sitemapUrls = [];
  const todayIso = new Date().toISOString().split('T')[0];

  allPages.forEach((pageData) => {
    const cleanPath = pageData.slug ? '/' + pageData.slug + '/' : '/';
    const canonicalUrl = pageData.excludeFromSitemap ? siteUrl + '/' : siteUrl + cleanPath;
    const schemaJsonLd = pageData.excludeFromSitemap
      ? ''
      : buildSchema(config, pageData, canonicalUrl, ogImageUrl);

    const replacements = {
      '{{SEO_TITLE}}': pagesLib.esc(pageData.seoTitle),
      '{{SEO_DESCRIPTION}}': pagesLib.esc(pageData.seoDescription),
      '{{ROBOTS_META}}': pagesLib.esc(pageData.robots || 'index, follow'),
      '{{CANONICAL_URL}}': pagesLib.esc(canonicalUrl),
      '{{BUSINESS_FULL_NAME}}': pagesLib.esc(config.business.fullName),
      '{{BUSINESS_SHORT_NAME}}': pagesLib.esc(config.business.shortName),
      '{{BUSINESS_DESCRIPTION_SHORT}}': pagesLib.esc(config.business.description),
      '{{TARGET_DISTRICTS_SUMMARY}}': pagesLib.esc(config.business.targetDistrictsSummary),
      '{{WARRANTY_TEXT}}': pagesLib.esc(config.business.warranty),
      '{{CITY}}': pagesLib.esc(config.business.city),
      '{{OG_IMAGE_URL}}': pagesLib.esc(ogImageUrl),
      '{{LOGO_URL}}': pagesLib.esc(logoUrl),
      '{{HERO_BG_URL}}': pagesLib.esc(pageData.heroBgUrl),
      '{{INLINE_CSS}}': inlineCss,
      '{{SCHEMA_JSON_LD}}': schemaJsonLd,
      '{{DESKTOP_NAV_LINKS}}': buildNavLinks(config, pageData.slug, false),
      '{{MOBILE_NAV_LINKS}}': buildNavLinks(config, pageData.slug, true),
      '{{FOOTER_SERVICE_LINKS}}': footerServiceLinks,
      '{{CLIENT_PHONE}}': pagesLib.esc(config.contact.phone),
      '{{CLIENT_PHONE_DISPLAY}}': pagesLib.esc(config.contact.phoneDisplay),
      '{{CLIENT_WHATSAPP_URL}}': pagesLib.esc(pagesLib.whatsappHref(config, '')),
      '{{DEV_WHATSAPP_URL}}': pagesLib.esc(devWaUrl),
      '{{DEV_SIGNATURE_TEXT}}': pagesLib.esc(config.developer.signatureText),
      '{{CURRENT_YEAR}}': currentYear,
      '{{PAGE_CONTENT}}': pageData.content,
      '{{TRACKING_CONFIG_JSON}}': trackingConfigJson
    };

    let html = layoutTemplate;
    Object.keys(replacements).forEach((token) => {
      html = html.split(token).join(replacements[token]);
    });

    const outFile = path.join(distDir, pageData.outputPath);
    ensureDir(path.dirname(outFile));
    fs.writeFileSync(outFile, html, 'utf8');

    if (!pageData.excludeFromSitemap) {
      sitemapUrls.push({
        loc: canonicalUrl,
        priority: pageData.slug === '' ? '1.0' : '0.8'
      });
    }
  });

  // توليد sitemap.xml تلقائياً (يستثني 404.html)
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map((u) => [
      '  <url>',
      '    <loc>' + pagesLib.esc(u.loc) + '</loc>',
      '    <lastmod>' + todayIso + '</lastmod>',
      '    <priority>' + u.priority + '</priority>',
      '  </url>'
    ].join('\n')),
    '</urlset>'
  ].join('\n');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

  // توليد robots.txt
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    'Sitemap: ' + siteUrl + '/sitemap.xml'
  ].join('\n');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

  // توليد _redirects كحماية إضافية للروابط القديمة ذات امتداد .html
  const redirects = [
    '/index.html / 301',
    '/gallery.html /gallery/ 301',
    '/about.html /about/ 301',
    '/contact.html /contact/ 301',
    '/faq.html /faq/ 301',
    '/privacy-policy.html /privacy-policy/ 301',
    '/terms.html /terms/ 301',
    ...config.services.map((srv) => '/' + srv.slug + '.html /' + srv.slug + '/ 301')
  ].join('\n');
  fs.writeFileSync(path.join(distDir, '_redirects'), redirects, 'utf8');

  // توليد _headers لأداء الكاش والأمان على Cloudflare Pages
  const headers = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: SAMEORIGIN',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '',
    '/images/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/' + ogFileBase,
    '  Cache-Control: public, max-age=31536000, immutable'
  ].join('\n');
  fs.writeFileSync(path.join(distDir, '_headers'), headers, 'utf8');

  console.log('تم بناء الموقع بنجاح في مجلد dist/ (' + allPages.length + ' صفحة + sitemap.xml + robots.txt + _redirects + _headers).');
}

build();

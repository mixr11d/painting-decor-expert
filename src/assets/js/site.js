(function () {
  'use strict';

  function getConfig() {
    return window.__TRACKING_CONFIG__ || {};
  }

  // =========================================================
  // 1. القائمة الجانبية للجوال (Mobile Drawer)
  // =========================================================
  function initMobileDrawer() {
    var openBtn = document.getElementById('menuOpenBtn');
    var closeBtn = document.getElementById('menuCloseBtn');
    var drawer = document.getElementById('mobileDrawer');
    var backdrop = document.getElementById('drawerBackdrop');

    if (!openBtn || !drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        openBtn.focus();
      }
    });

    var drawerLinks = drawer.querySelectorAll('a');
    for (var i = 0; i < drawerLinks.length; i++) {
      drawerLinks[i].addEventListener('click', closeDrawer);
    }
  }

  // =========================================================
  // 2. زر الصعود للأعلى (يظهر بعد 350px)
  // =========================================================
  function initBackToTop() {
    var btn = document.getElementById('backToTop');
    if (!btn) return;

    var visible = false;
    function onScroll() {
      var shouldShow = window.scrollY > 350;
      if (shouldShow !== visible) {
        visible = shouldShow;
        btn.classList.toggle('is-visible', shouldShow);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // =========================================================
  // 3. معالجة نماذج الطلب السريع عبر الواتساب
  // =========================================================
  function initWhatsappForms() {
    var forms = document.querySelectorAll('form[data-whatsapp-form="true"]');
    if (!forms.length) return;

    forms.forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var errorBox = form.querySelector('[data-form-error]');
        var statusBox = form.querySelector('[data-form-status]');
        if (errorBox) {
          errorBox.textContent = '';
          errorBox.hidden = true;
        }
        if (statusBox) {
          statusBox.textContent = '';
          statusBox.hidden = true;
        }

        var nameField = form.querySelector('[name="name"]');
        var phoneField = form.querySelector('[name="phone"]');
        var serviceField = form.querySelector('[name="service"]');
        var districtField = form.querySelector('[name="district"]');
        var notesField = form.querySelector('[name="notes"]');

        var nameVal = nameField ? nameField.value.trim() : '';
        var phoneVal = phoneField ? phoneField.value.trim() : '';
        var phoneDigits = phoneVal.replace(/\D/g, '');
        var serviceVal = serviceField ? serviceField.value.trim() : '';
        var districtVal = districtField ? districtField.value.trim() : '';
        var notesVal = notesField ? notesField.value.trim() : '';

        if (nameField && nameVal.length < 2) {
          if (errorBox) {
            errorBox.textContent = 'يرجى كتابة الاسم بشكل صحيح.';
            errorBox.hidden = false;
          }
          nameField.focus();
          return;
        }

        if (phoneField && phoneDigits.length < 9) {
          if (errorBox) {
            errorBox.textContent = 'يرجى إدخال رقم جوال صحيح للتواصل.';
            errorBox.hidden = false;
          }
          phoneField.focus();
          return;
        }

        if (serviceField && !serviceVal) {
          if (errorBox) {
            errorBox.textContent = 'يرجى اختيار الخدمة المطلوبة.';
            errorBox.hidden = false;
          }
          serviceField.focus();
          return;
        }

        var cfg = getConfig();
        var waNumber = String(cfg.whatsappNumber || '').replace(/\D/g, '');
        var defaultMsg = typeof cfg.whatsappDefaultMessage === 'string'
          ? cfg.whatsappDefaultMessage
          : '';

        if (!waNumber) {
          if (errorBox) {
            errorBox.textContent = 'تعذر تحميل رقم الواتساب حالياً، يرجى الاتصال المباشر.';
            errorBox.hidden = false;
          }
          return;
        }

        // إطلاق حدث تتبع تحويل النموذج أولاً قبل فتح نافذة الواتساب
        if (typeof window.trackGoogleConversion === 'function') {
          window.trackGoogleConversion('form_whatsapp');
        }

        var lines = [
          defaultMsg + (serviceVal ? serviceVal : ''),
          'الاسم: ' + nameVal,
          'الجوال: ' + phoneVal
        ];
        if (districtVal) lines.push('الحي: ' + districtVal);
        if (notesVal) lines.push('تفاصيل إضافية: ' + notesVal);

        var url = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(lines.join('\n'));

        if (statusBox) {
          statusBox.textContent = 'جاري تحويلك إلى واتساب لإرسال طلبك...';
          statusBox.hidden = false;
        }

        var win = window.open(url, '_blank');
        if (win) {
          try {
            win.opener = null;
          } catch (err) {}
        } else {
          setTimeout(function () {
            window.location.href = url;
          }, 250);
        }
      });
    });
  }

  // =========================================================
  // 4. فلترة معرض الأعمال المصنف
  // =========================================================
  function initGalleryFilters() {
    var filterBar = document.querySelector('[data-gallery-filters]');
    if (!filterBar) return;

    var buttons = filterBar.querySelectorAll('[data-filter]');
    var items = document.querySelectorAll('[data-gallery-item]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');

        buttons.forEach(function (b) {
          var isActive = b === btn;
          b.classList.toggle('is-active', isActive);
          b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        items.forEach(function (item) {
          var cat = item.getAttribute('data-category');
          var show = filter === 'all' || cat === filter;
          item.hidden = !show;
        });
      });
    });
  }

  // =========================================================
  // 5. عارض الصور المكبرة (Lightbox)
  // =========================================================
  function initLightbox() {
    var modal = document.getElementById('imageLightbox');
    if (!modal) return;

    var modalImg = document.getElementById('lightboxImage');
    var modalCaption = document.getElementById('lightboxCaption');
    var closeBtn = document.getElementById('lightboxClose');
    var lastFocused = null;

    function openModal(src, alt) {
      lastFocused = document.activeElement;
      modalImg.src = src;
      modalImg.alt = alt || '';
      modalCaption.textContent = alt || '';
      modal.hidden = false;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.hidden = true;
      modalImg.src = '';
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-lightbox-img]');
      if (!trigger) return;
      e.preventDefault();
      var img = trigger.querySelector('img') || trigger;
      openModal(img.currentSrc || img.src, img.alt);
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileDrawer();
    initBackToTop();
    initWhatsappForms();
    initGalleryFilters();
    initLightbox();
  });
})();

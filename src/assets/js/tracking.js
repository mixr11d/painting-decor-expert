(function () {
  'use strict';

  var config = window.__TRACKING_CONFIG__ || {};
  var conversionId = typeof config.conversionId === 'string' ? config.conversionId.trim() : '';
  var labels = config.labels && typeof config.labels === 'object' ? config.labels : {};
  var excludedPhones = Array.isArray(config.excludedPhones) ? config.excludedPhones : [];

  var lastTrackedByType = {};
  var DEBOUNCE_MS = 2000;

  function isValidConversionId(id) {
    return Boolean(id && id.indexOf('AW-') === 0);
  }

  function initGtagIfNeeded() {
    if (!isValidConversionId(conversionId)) return;

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }

    var targetSrc = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(conversionId);
    var scripts = document.getElementsByTagName('script');
    var alreadyLoaded = false;

    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      if (src.indexOf('googletagmanager.com/gtag/js') !== -1 && src.indexOf(conversionId) !== -1) {
        alreadyLoaded = true;
        break;
      }
    }

    if (!alreadyLoaded) {
      var gScript = document.createElement('script');
      gScript.async = true;
      gScript.src = targetSrc;
      (document.head || document.documentElement).appendChild(gScript);
    }

    if (!window.__GTAG_INITIALIZED_ID__) {
      window.__GTAG_INITIALIZED_ID__ = conversionId;
      window.gtag('js', new Date());
      window.gtag('config', conversionId);
    }
  }

  function resolveLabel(type) {
    if (type === 'call') {
      return typeof labels.call === 'string' ? labels.call.trim() : '';
    }
    if (type === 'whatsapp') {
      return typeof labels.whatsapp === 'string' ? labels.whatsapp.trim() : '';
    }
    if (type === 'form_whatsapp') {
      var formLabel = typeof labels.form_whatsapp === 'string' ? labels.form_whatsapp.trim() : '';
      if (formLabel) return formLabel;
      return typeof labels.whatsapp === 'string' ? labels.whatsapp.trim() : '';
    }
    return '';
  }

  window.trackGoogleConversion = function (type) {
    if (!isValidConversionId(conversionId)) return false;
    if (type !== 'call' && type !== 'whatsapp' && type !== 'form_whatsapp') return false;

    var label = resolveLabel(type);
    if (!label) return false;

    var now = Date.now();
    if (lastTrackedByType[type] && (now - lastTrackedByType[type]) < DEBOUNCE_MS) {
      return false;
    }
    lastTrackedByType[type] = now;

    initGtagIfNeeded();

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        send_to: conversionId + '/' + label,
        transport_type: 'beacon'
      });
      return true;
    }
    return false;
  };

  initGtagIfNeeded();

  document.addEventListener('click', function (event) {
    if (!event.target || typeof event.target.closest !== 'function') return;
    var link = event.target.closest('a');
    if (!link) return;

    // استثناء المطور الصارم قبل أي فحص آخر
    if (
      link.getAttribute('data-no-track') === 'true' ||
      link.hasAttribute('data-no-track') ||
      link.closest('[data-no-track="true"]')
    ) return;

    // استثناء الأرقام المحظورة ديناميكياً من الإعدادات المركزية
    var rawHref = (link.getAttribute('href') || link.href || '').trim();
    if (!rawHref) return;
    var lowerHref = rawHref.toLowerCase();
    var cleanNumbers = rawHref.replace(/\D/g, '');
    var excluded = (window.__TRACKING_CONFIG__ && Array.isArray(window.__TRACKING_CONFIG__.excludedPhones))
      ? window.__TRACKING_CONFIG__.excludedPhones
      : excludedPhones;

    if (excluded.some(function (num) {
      var cleanExcluded = String(num || '').replace(/\D/g, '');
      return cleanExcluded && cleanNumbers.indexOf(cleanExcluded) !== -1;
    })) return;

    // معالجة تحويلات اتصال العميل
    if (lowerHref.indexOf('tel:') === 0) {
      window.trackGoogleConversion('call');
      return;
    }

    // معالجة تحويلات واتساب العميل
    if (
      lowerHref.indexOf('wa.me') !== -1 ||
      lowerHref.indexOf('api.whatsapp.com') !== -1 ||
      lowerHref.indexOf('whatsapp.com/send') !== -1 ||
      lowerHref.indexOf('whatsapp://') === 0
    ) {
      window.trackGoogleConversion('whatsapp');
      return;
    }
  }, { capture: true, passive: true });
})();

(function () {
  'use strict';
  // A page may include the shared runtime only once, even during migration.
  if (window.drSiteUI) return;
  window.drSiteUI = true;

  var root = document.documentElement;
  var english = root.lang === 'en';
  var saved;
  try { saved = localStorage.getItem('dr-theme'); } catch (e) {}
  var preferred = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', saved === 'dark' || saved === 'light' ? saved : preferred);

  function prepareServiceLinks() {
    if (english || document.getElementById('appointment-form')) return;
    var links = Array.from(document.querySelectorAll('a[href^="iletisim.html"][href$="#randevu"]'));
    var forms = links.map(function (link) { return new URL(link.href).searchParams; });
    var page = location.pathname.split('/').pop();
    var params = forms.find(function (item) { return item.size && !item.has('mahalle'); }) ||
      forms.find(function (item) { return item.size; }) || new URLSearchParams();
    var heading = document.querySelector('main h1');
    if (page.endsWith('-ozel-servis.html') && heading && !params.has('marka')) {
      var brand = heading.textContent.match(/^(.+?) Özel Servis\.?$/);
      if (brand) params.set('marka', brand[1]);
    }
    var devices = {
      'buzdolabi': 'Buzdolabı', 'bulasik-makinesi': 'Bulaşık makinesi',
      'camasir-makinesi': 'Çamaşır makinesi', 'kurutma-makinesi': 'Kurutma makinesi',
      'derin-dondurucu': 'Derin dondurucu', 'firin': 'Fırın', 'klima': 'Klima', 'kombi': 'Kombi'
    };
    if (!params.size) {
      var device = Object.keys(devices).find(function (slug) { return page.startsWith(slug + '-'); });
      if (device) params.set('cihaz', devices[device]);
    }
    if (params.get('cihaz') === 'Fırın ve ocak') params.set('cihaz', 'Fırın');
    if (params.has('marka') && !params.has('mahalle')) params.delete('ilce');
    if (params.has('mahalle') && !params.has('ilce')) params.set('ilce', 'Pendik');
    if (params.size) {
      links.forEach(function (link, index) {
        var own = forms[index];
        if (own.has('mahalle') && own.get('mahalle') !== params.get('mahalle')) return;
        link.href = 'iletisim.html?' + params.toString() + '#randevu';
      });
    }
    var chat = document.querySelector('main a[href^="https://wa.me/905428912225"]');
    if (!chat) return;
    var target = new URL(chat.href);
    if (params.size) {
      var lines = ['Merhaba, servis için uygunluk bilgisi almak istiyorum.'];
      var area = [params.get('ilce'), params.get('mahalle')].filter(Boolean).join(' / ');
      lines.push('Cihaz: ' + (params.get('cihaz') || ''));
      lines.push('Marka ve model: ' + (params.get('marka') || ''));
      lines.push(area ? 'Bölge: ' + area : 'İlçe ve mahalle: ');
      if (area && !params.has('mahalle')) lines.push('Mahalle: ');
      lines.push('Arıza: ', 'Uygun olduğum saat: ');
      target.searchParams.set('text', lines.join('\n'));
    }
    document.querySelectorAll('a[href^="https://wa.me/905428912225"]').forEach(function (link) {
      if (link === chat || link.closest('.mobile-actions, footer, .ds-end')) link.href = target.href;
    });
  }

  function init() {
    prepareServiceLinks();
    var menu = document.querySelector('.header .menu');
    var nav = document.querySelector('.header .nav nav');
    var theme = document.querySelector('.header .theme-toggle');

    function updateTheme(value, persist) {
      root.setAttribute('data-theme', value);
      if (persist) {
        try { localStorage.setItem('dr-theme', value); } catch (e) {}
      }
      if (theme) {
        var dark = value === 'dark';
        theme.setAttribute('aria-pressed', String(dark));
        var label = english ? (dark ? 'Switch to light mode' : 'Switch to dark mode') : (dark ? 'Açık moda geç' : 'Koyu moda geç');
        theme.setAttribute('aria-label', label);
        theme.setAttribute('title', label);
      }
    }
    updateTheme(root.getAttribute('data-theme'), false);
    if (theme) theme.addEventListener('click', function () {
      updateTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });

    if (!menu || !nav) return;
    nav.id = nav.id || 'site-nav';
    menu.setAttribute('aria-controls', nav.id);
    function setOpen(open, returnFocus) {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', english ? (open ? 'Close menu' : 'Open menu') : (open ? 'Menüyü kapat' : 'Menüyü aç'));
      if (returnFocus) menu.focus();
    }
    setOpen(false);
    menu.addEventListener('click', function () {
      var open = !nav.classList.contains('open');
      setOpen(open);
      if (open) { var first = nav.querySelector('a'); if (first) first.focus(); }
    });
    document.addEventListener('focusin', function (event) {
      if (nav.classList.contains('open') && !nav.contains(event.target) && event.target !== menu) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) setOpen(false, true);
    });
    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target)) {
        if (event.target.closest('a')) setOpen(false);
      } else if (!menu.contains(event.target)) setOpen(false);
    });
    if (window.matchMedia) {
      var desktop = window.matchMedia('(min-width: 1241px)');
      var closeOnDesktop = function (event) { if (event.matches) setOpen(false); };
      if (desktop.addEventListener) desktop.addEventListener('change', closeOnDesktop);
      else if (desktop.addListener) desktop.addListener(closeOnDesktop);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Basic consent mode: no Google measurement request before explicit permission. */
(function () {
  'use strict';

  var measurementId = 'G-LT4G21Y9VE';
  var storageKey = 'dr-analytics-exclude';

  function updateInternalFlagFromUrl() {
    try {
      var url = new URL(window.location.href);
      var value = url.searchParams.get('dr_internal');
      if (value === '1') localStorage.setItem(storageKey, '1');
      if (value === '0') localStorage.removeItem(storageKey);
      if (value === '1' || value === '0') {
        url.searchParams.delete('dr_internal');
        history.replaceState(null, '', url.pathname + (url.search ? url.search : '') + url.hash);
      }
    } catch (e) {}
  }

  function isInternalDevice() {
    try { return localStorage.getItem(storageKey) === '1'; }
    catch (e) { return false; }
  }

  updateInternalFlagFromUrl();
  function update() {
    window.DR_ANALYTICS_DISABLED = isInternalDevice() || !/^(www\.)?drbeyazesyaservisi\.com$/.test(window.location.hostname) ||
      !window.drPrivacy || !window.drPrivacy.allowsAnalytics();
    window['ga-disable-' + measurementId] = !!window.DR_ANALYTICS_DISABLED;
    if (window.DR_ANALYTICS_DISABLED || window.DR_ANALYTICS_STARTED) return;
    window.DR_ANALYTICS_STARTED = true;
    var analyticsUrl = new URL(window.location.href);
    // Preserve only the known, non-personal Google Business Profile campaign.
    // Never forward free text, form fields, click IDs, arbitrary tags or fragments.
    var params = analyticsUrl.searchParams;
    function hasSingleValue(key, value) {
      var values = params.getAll(key);
      return values.length === 1 && values[0] === value;
    }
    var isBusinessProfile = hasSingleValue('utm_source', 'google') &&
      hasSingleValue('utm_medium', 'organic') && hasSingleValue('utm_campaign', 'gbp');
    var fromWebsiteButton = hasSingleValue('utm_content', 'website');
    analyticsUrl.search = '';
    analyticsUrl.hash = '';
    if (isBusinessProfile) {
      analyticsUrl.searchParams.set('utm_source', 'google');
      analyticsUrl.searchParams.set('utm_medium', 'organic');
      analyticsUrl.searchParams.set('utm_campaign', 'gbp');
      if (fromWebsiteButton) analyticsUrl.searchParams.set('utm_content', 'website');
    }
    var referrer = '';
    try { var ref = new URL(document.referrer); referrer = ref.origin + ref.pathname; } catch (e) {}
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('set', { page_location: analyticsUrl.href, page_referrer: referrer });
    window.gtag('config', measurementId, { send_page_view: true, page_location: analyticsUrl.href, page_referrer: referrer,
      allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 15552000, cookie_update: false });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
  }
  update();
  window.addEventListener('dr:privacychange', update);
})();

/* Track phone and WhatsApp conversion clicks with page and placement context. */
(function () {
  'use strict';

  function getPlacement(link) {
    if (link.id === 'appointment-send') return 'appointment_draft';
    if (link.closest('footer')) return 'footer';
    if (link.closest('.mobile-actions')) return 'mobile_bar';
    if (link.closest('.cta')) return 'cta';
    if (link.closest('.hero-actions')) return 'hero';
    if (link.closest('.side-contact')) return 'side_contact';
    if (link.closest('.topline')) return 'topline';
    if (link.classList.contains('call')) return 'header_call';
    return 'other';
  }

  function sendEvent(eventName, data) {
    if (window.DR_ANALYTICS_DISABLED) return;
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, data);
      return;
    }
    window.dataLayer = window.dataLayer || [];
    var payload = { event: eventName };
    Object.keys(data).forEach(function (key) { payload[key] = data[key]; });
    window.dataLayer.push(payload);
  }

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;

    var href = link.getAttribute('href') || '';
    // Use only labels printed on the site. Never collect form values or address parameters.
    var area = link.getAttribute('data-service-area');
    if (area && window.DR_ANALYTICS_DISABLED === false) {
      sendEvent('service_area_select', {
        service_area: area,
        selection_type: href.indexOf('iletisim.html') === 0 ? 'appointment' : 'neighborhood'
      });
    }
    var method = href.indexOf('tel:') === 0 ? 'phone' : (href.indexOf('wa.me/') !== -1 ? 'whatsapp' : '');
    if (!method) return;

    var eventData = {
      contact_method: method,
      contact_page: window.location.pathname,
      contact_placement: getPlacement(link),
      contact_label: (link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80)
    };

    sendEvent('contact_click', eventData);
    sendEvent(method === 'phone' ? 'phone_click' : 'whatsapp_click', eventData);
    if (link.id === 'appointment-send') sendEvent('appointment_whatsapp_click', {
      contact_method: 'whatsapp', contact_page: window.location.pathname,
      contact_placement: 'appointment_draft'
    });
  }, { passive: true });
})();

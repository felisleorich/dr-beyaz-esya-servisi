(function () {
  'use strict';
  if (window.drPrivacy) return;
  var key = 'dr-privacy-choice';
  var version = 1;
  var lifetime = 180 * 24 * 60 * 60 * 1000;
  var english = document.documentElement.lang === 'en';
  var panel, previousFocus;
  function read() {
    try {
      var value = JSON.parse(localStorage.getItem(key));
      if (value && value.version === version && typeof value.analytics === 'boolean' &&
          Number.isFinite(value.savedAt) && value.savedAt <= Date.now() && Date.now() - value.savedAt < lifetime) return value;
    } catch (e) {}
    return null;
  }
  var choice = read();
  function clearMeasurementCookies() {
    document.cookie.split(';').forEach(function (item) {
      var name = item.trim().split('=')[0];
      if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gcl_)/.test(name)) return;
      var host = location.hostname;
      ['', host, '.' + host, '.drbeyazesyaservisi.com'].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '') + (location.protocol === 'https:' ? '; Secure' : '');
      });
    });
  }
  if (!choice || !choice.analytics) clearMeasurementCookies();
  function updateStatus() {
    var message = !choice ? (english ? 'Optional measurement is off. No preference saved.' : 'İsteğe bağlı ölçüm kapalı. Henüz tercih kaydedilmedi.') :
      choice.analytics ? (english ? 'Measurement allowed. You can withdraw permission at any time.' : 'Ölçüme izin verildi. İzninizi istediğiniz zaman geri alabilirsiniz.') :
      (english ? 'Only necessary functions are enabled. Measurement is off.' : 'Yalnızca gerekli işlevler açık. Ölçüm kapalı.');
    document.querySelectorAll('[data-privacy-status]').forEach(function (element) { element.textContent = message; });
  }
  function close() {
    if (panel) panel.hidden = true;
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    previousFocus = null;
  }
  function save(allow) {
    var wasAllowed = !!(choice && choice.analytics);
    choice = { version: version, analytics: allow, savedAt: Date.now() };
    try { localStorage.setItem(key, JSON.stringify(choice)); } catch (e) {}
    if (!allow) clearMeasurementCookies();
    window.dispatchEvent(new CustomEvent('dr:privacychange', { detail: { analytics: allow } }));
    updateStatus();
    close();
    // Remove an already-loaded measurement runtime and its automatic listeners on withdrawal.
    if (wasAllowed && !allow && window.DR_ANALYTICS_STARTED) location.reload();
  }
  function open(event) {
    if (!panel) return;
    previousFocus = event && event.currentTarget ? event.currentTarget : document.activeElement;
    panel.hidden = false;
    panel.querySelector('button').focus();
  }
  window.drPrivacy = { allowsAnalytics: function () { return !!(choice && choice.analytics); }, open: open };
  function init() {
    panel = document.createElement('section');
    panel.className = 'dr-privacy-banner';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'dr-privacy-title');
    panel.hidden = !!choice;
    panel.innerHTML = english ?
      '<h2 id="dr-privacy-title">Your privacy, your choice</h2><p>With your permission, Google Analytics measures visits and contact-button clicks. Google may process this data abroad. Calling and requesting service work without optional measurement.</p><div class="dr-privacy-actions"><button type="button" data-privacy-reject>Necessary only</button><button type="button" data-privacy-accept>Allow measurement</button></div><p class="dr-privacy-links"><a href="/cerez-politikasi.html" lang="tr">Cookie policy (TR)</a><a href="/gizlilik-politikasi.html" lang="tr">Privacy policy (TR)</a><button type="button" data-privacy-close aria-label="Close privacy notice">Close</button></p>' :
      '<h2 id="dr-privacy-title">Gizlilik tercihi sizin</h2><p>İzin verirseniz ziyaretleri ve iletişim düğmesi tıklamalarını Google Analytics ile ölçeriz. Google bu verileri yurt dışında işleyebilir. Arama ve servis talebi için ölçüme izin vermeniz gerekmez.</p><div class="dr-privacy-actions"><button type="button" data-privacy-reject>Yalnızca gerekli</button><button type="button" data-privacy-accept>Ölçüme izin ver</button></div><p class="dr-privacy-links"><a href="/cerez-politikasi.html">Çerez politikası</a><a href="/gizlilik-politikasi.html">Gizlilik politikası</a><button type="button" data-privacy-close aria-label="Gizlilik bildirimini kapat">Kapat</button></p>';
    document.body.appendChild(panel);
    panel.querySelector('[data-privacy-reject]').addEventListener('click', function () { save(false); });
    panel.querySelector('[data-privacy-accept]').addEventListener('click', function () { save(true); });
    panel.querySelector('[data-privacy-close]').addEventListener('click', close);
    panel.addEventListener('keydown', function (event) { if (event.key === 'Escape') close(); });
    document.querySelectorAll('[data-privacy-open]').forEach(function (button) { button.addEventListener('click', open); });
    updateStatus();
  }
  window.addEventListener('storage', function (event) {
    if (event.key !== key && event.key !== null) return;
    var wasAllowed = !!(choice && choice.analytics);
    choice = read();
    var allow = !!(choice && choice.analytics);
    if (!allow) clearMeasurementCookies();
    window.dispatchEvent(new CustomEvent('dr:privacychange', { detail: { analytics: allow } }));
    if (panel) panel.hidden = !!choice;
    updateStatus();
    if (wasAllowed && !allow && window.DR_ANALYTICS_STARTED) location.reload();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

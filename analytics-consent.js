/* Optional, visitor-controlled analytics. Advertising consent is never granted. */
(function () {
  'use strict';
  const key = 'muhtariz_analytics_preference_v1';
  const dl = window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dl.push(arguments); };
  const denied = { analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied' };
  window.gtag('consent', 'default', denied);
  let choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  if (choice !== 'granted' && choice !== 'denied') choice = null;
  let announced = false;
  function grant() {
    window.gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    if (!announced) {
      announced = true;
      // Basic consent mode: neither the GTM loader nor measurement tags are
      // requested until the visitor affirmatively opts in.
      window.gtag('js', new Date());
      dl.push({ event: 'muhtariz_analytics_consent_granted' });
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WWV9SGKB';
      document.head.appendChild(script);
    }
  }
  if (choice === 'granted') grant();

  function clearAnalyticsCookies() {
    // Clear only Google Analytics cookies, not site or application preferences.
    const names = document.cookie.split(';').map(v => v.trim().split('=')[0])
      .filter(v => /^_ga(?:_|$)/.test(v));
    for (const name of names) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=muhtariz.pro; SameSite=Lax; Secure';
    }
  }
  function init() {
    const panel = document.getElementById('analytics-preferences');
    const settings = document.getElementById('analytics-settings');
    if (!panel || !settings) return;
    function setPreference(next) {
      const wasGranted = choice === 'granted';
      choice = next;
      try { localStorage.setItem(key, next); } catch (_) {}
      if (next === 'granted') grant();
      else {
        window.gtag('consent', 'update', denied);
        clearAnalyticsCookies();
      }
      panel.hidden = true;
      // Revoke any already-loaded measurement library by reloading without consent.
      if (wasGranted && next === 'denied') window.location.reload();
    }
    panel.querySelector('[data-choice=granted]').addEventListener('click', () => setPreference('granted'));
    panel.querySelector('[data-choice=denied]').addEventListener('click', () => setPreference('denied'));
    settings.hidden = false;
    settings.addEventListener('click', () => { panel.hidden = false; panel.querySelector('button').focus(); });
    panel.hidden = choice !== null;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

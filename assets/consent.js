/*
 * Studio Di Rienzo: consenso cookie, analytics, newsletter e spazi sponsor.
 *
 * Tutto si accende da qui, compilando SDR_CONFIG:
 *   - ga4Id: l'ID di misurazione di Google Analytics 4 (es. "G-XXXXXXX"). Finché è vuoto,
 *     il sito non usa cookie di profilazione né analytics e il banner non compare.
 *   - newsletterAction: l'URL del modulo di iscrizione Brevo (in Brevo: Contatti >
 *     Moduli > il modulo > Condividi > "Copia URL", del tipo https://xxxx.sibforms.com/serve/...). Finché è vuoto, il modulo mostra "iscrizioni in arrivo".
 *   - sponsors: elenco degli spazi sponsor attivi, per nome dello spazio.
 *
 * Gli analytics vengono caricati SOLO dopo il consenso esplicito del visitatore,
 * come richiesto dalle Linee guida cookie del Garante privacy (10 giugno 2021).
 * Il rifiuto è facile quanto l'accettazione e la scelta resta valida 6 mesi.
 */
window.SDR_CONFIG = {
  ga4Id: 'G-J6GQMS4934', // accetta sia un ID GA4 (G-…) sia un contenitore Tag Manager (GTM-…)
  newsletterAction: 'https://e2afa678.sibforms.com/serve/MUIFAMuvw5n4Yi4jJvKrQvtekyEuPLVlX0ncbIoZSpWNrtwlCdSxMaOl7Rs3c1TSTL5BMvkT-4PlbTCnbXNxW1cDBHIt7z84Lx2bHg-2YHLFfHJ5w6fgCQNSpwavToisqHvBVos9yomOzDmp20EATsH-cN7ldOkdWMLQPI2OIdgiCw1YUwGzM02IUeVbU5NNqabWDh8jFHizPqNAyw==',
  newsletterEmailField: 'EMAIL',
  sponsors: {
    // 'article-mid': { name: 'Nome sponsor', url: 'https://…', text: 'Breve messaggio' }
  }
};

(function () {
  var cfg = window.SDR_CONFIG;
  var KEY = 'sdr-consent-v1';
  var SIX_MONTHS = 1000 * 60 * 60 * 24 * 180;
  var lang = (document.documentElement.lang || 'en').slice(0, 2) === 'it' ? 'it' : 'en';
  var root = document.currentScript ? document.currentScript.src.replace(/assets\/consent\.js.*$/, '') : '/';

  // Anteprima: fuori dal dominio di produzione il sito mostra banner e spazi sponsor
  // anche se non sono ancora configurati, così si possono vedere prima di andare online.
  var host = location.hostname;
  var preview = !/(^|\.)studiodirienzo\.it$/.test(host) || /[?&]anteprima/.test(location.search);

  var T = {
    it: {
      title: 'Cookie e statistiche',
      text: 'Uso cookie tecnici, necessari al funzionamento del sito, e, solo con il tuo consenso, cookie di statistica per capire quali contenuti interessano di più. Nessun dato viene venduto. Puoi cambiare idea in qualsiasi momento dal link “Preferenze cookie” in fondo alla pagina.',
      policy: 'Informativa privacy e cookie',
      accept: 'Accetta statistiche',
      reject: 'Solo tecnici',
      close: 'Chiudi: equivale a “Solo tecnici”',
      prefs: 'Preferenze cookie',
      soon: 'Grazie! Le iscrizioni alla newsletter apriranno a breve.',
      ok: 'Grazie! Controlla la tua casella di posta per confermare l’iscrizione.',
      err: 'Si è verificato un problema. Riprova o scrivi a pf@studiodirienzo.it.',
      need: 'Per iscriverti serve il consenso al trattamento dei dati.',
      sponsor: 'Spazio sponsor',
      slotDemo: 'Spazio sponsor (non attivo, visibile solo in anteprima)',
      flag: 'Anteprima: banner cookie e spazi sponsor sono visibili per prova.'
    },
    en: {
      title: 'Cookies and statistics',
      text: 'This site uses technical cookies, needed for it to work, and, only with your consent, statistics cookies to understand which content readers find most useful. No data is ever sold. You can change your mind at any time from the “Cookie preferences” link at the bottom of the page.',
      policy: 'Privacy and cookie policy',
      accept: 'Accept statistics',
      reject: 'Technical only',
      close: 'Close: same as “Technical only”',
      prefs: 'Cookie preferences',
      soon: 'Thank you! Newsletter sign-ups will open shortly.',
      ok: 'Thank you! Please check your inbox to confirm your subscription.',
      err: 'Something went wrong. Please try again or write to pf@studiodirienzo.it.',
      need: 'Please tick the consent box to subscribe.',
      sponsor: 'Sponsor',
      slotDemo: 'Sponsor space (not active, shown in preview only)',
      flag: 'Preview: cookie banner and sponsor spaces are shown for testing.'
    }
  }[lang];

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && Date.now() - c.date < SIX_MONTHS) return c;
    } catch (e) {}
    return null;
  }
  function save(analytics) {
    var c = { analytics: !!analytics, date: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  // ---- Analytics: caricati solo dopo il consenso ----
  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded || !cfg.ga4Id) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    var s = document.createElement('script');
    s.async = true;
    if (/^GTM-/.test(cfg.ga4Id)) {
      // Contenitore Google Tag Manager: il tag GA4 e le sue impostazioni si gestiscono dentro GTM.
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.ga4Id);
      document.head.appendChild(s);
      return;
    }
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4Id);
    document.head.appendChild(s);
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // GA4 non registra gli indirizzi IP; disattivo anche i segnali pubblicitari di Google
    // e limito la durata dei cookie a 13 mesi, come indicato nell'informativa.
    window.gtag('config', cfg.ga4Id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 60 * 60 * 24 * 395
    });
  }
  function clearAnalyticsCookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga/.test(name)) {
        var d = location.hostname.replace(/^www\./, '');
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + d;
      }
    });
  }

  // ---- Banner ----
  var banner;
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function choose(analytics) {
    save(analytics);
    hideBanner();
    if (analytics) loadAnalytics();
    else if (gaLoaded) { clearAnalyticsCookies(); location.reload(); }
  }
  function showBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', T.title);
    banner.innerHTML =
      '<button class="close" type="button" aria-label="' + T.close + '" title="' + T.close + '">&times;</button>' +
      '<h2>' + T.title + '</h2>' +
      '<p>' + T.text + ' <a href="' + root + 'privacy.html">' + T.policy + '</a>.</p>' +
      '<div class="actions"><button type="button" data-c="0">' + T.reject + '</button>' +
      '<button type="button" class="primary" data-c="1">' + T.accept + '</button></div>';
    banner.querySelector('.close').onclick = function () { choose(false); };
    banner.querySelectorAll('[data-c]').forEach(function (b) {
      b.onclick = function () { choose(b.getAttribute('data-c') === '1'); };
    });
    document.body.appendChild(banner);
  }
  var cookiesInUse = !!cfg.ga4Id || preview;
  window.sdrCookiePrefs = showBanner;

  // ---- Newsletter ----
  function setupNewsletter(form) {
    var msg = form.querySelector('.msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.querySelector('.hp input').value) return; // trappola anti-spam
      var box = form.querySelector('input[name=consent]');
      if (box && !box.checked) { msg.textContent = T.need; return; }
      var email = form.querySelector('input[type=email]').value;
      if (!cfg.newsletterAction) { msg.textContent = T.soon; form.reset(); return; }
      // Campi del modulo Brevo: EMAIL, email_address_check (trappola anti-spam vuota), locale.
      var data = new URLSearchParams();
      data.append(cfg.newsletterEmailField, email);
      data.append('email_address_check', '');
      data.append('locale', lang);
      fetch(cfg.newsletterAction, { method: 'POST', body: data, mode: 'no-cors' })
        .then(function () { msg.textContent = T.ok; form.reset(); })
        .catch(function () { msg.textContent = T.err; });
    });
  }

  // ---- Spazi sponsor ----
  function setupSlot(slot) {
    var s = cfg.sponsors[slot.getAttribute('data-slot')];
    if (s) {
      slot.classList.add('active');
      slot.innerHTML = '<span class="label">' + T.sponsor + '</span>' +
        '<a href="' + s.url + '" rel="sponsored noopener" target="_blank"><strong>' + s.name + '</strong></a>' +
        (s.text ? ' · ' + s.text : '');
    } else if (preview) {
      slot.classList.add('active', 'placeholder');
      slot.textContent = T.slotDemo;
    }
  }

  function init() {
    document.querySelectorAll('form.js-newsletter').forEach(setupNewsletter);
    document.querySelectorAll('.sponsor-slot').forEach(setupSlot);
    document.querySelectorAll('.js-cookie-prefs').forEach(function (el) {
      if (!cookiesInUse) { el.style.display = 'none'; return; }
      el.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
    });
    if (preview) {
      var f = document.createElement('div');
      f.className = 'preview-flag';
      f.textContent = T.flag;
      document.body.insertBefore(f, document.body.firstChild);
    }
    if (!cookiesInUse) return;
    var c = read();
    if (!c) showBanner();
    else if (c.analytics) loadAnalytics();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

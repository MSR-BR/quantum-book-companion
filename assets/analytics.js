// Basic consent mode: no Google tag or measurement request before opt-in.
(() => {
  const id = document.querySelector('meta[name="book-ga4-measurement-id"]')?.content || '';
  if (!/^G-[A-Z0-9]{6,16}$/.test(id)) return;

  const storageKey = 'qm-book-analytics-consent-v1';
  let choice = null;
  let initialized = false;
  try {
    choice = localStorage.getItem(storageKey);
  } catch (_) {
    // A visitor can still choose for this page when storage is unavailable.
  }

  const consentState = allowed => ({
    analytics_storage: allowed ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  function enableAnalytics() {
    window[`ga-disable-${id}`] = false;
    if (initialized) {
      window.gtag('consent', 'update', consentState(true));
      window.gtag('config', id, { send_page_view: true });
      return;
    }
    initialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', consentState(false));
    window.gtag('consent', 'update', consentState(true));
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.append(script);
    window.gtag('js', new Date());
    window.gtag('config', id, { send_page_view: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  }

  function saveChoice(value) {
    choice = value;
    try { localStorage.setItem(storageKey, value); } catch (_) { /* session-only choice */ }
    if (value === 'granted') enableAnalytics();
    else if (initialized) {
      window.gtag('consent', 'update', consentState(false));
      window[`ga-disable-${id}`] = true;
    }
    document.querySelector('[data-book-analytics-banner]')?.remove();
  }

  function showChoices() {
    if (document.querySelector('[data-book-analytics-banner]')) return;
    const panel = document.createElement('section');
    panel.className = 'book-analytics-banner';
    panel.setAttribute('aria-label', 'Optional analytics');
    panel.setAttribute('data-book-analytics-banner', '');
    panel.innerHTML = '<div><strong>Optional analytics</strong><p>Allow page-view and book-to-app measurement? No Google Analytics tag loads before you agree. <a href="/privacy/">Privacy details</a></p></div><div class="book-analytics-actions"><button type="button" data-choice="denied">Decline</button><button type="button" data-choice="granted">Allow analytics</button></div>';
    panel.addEventListener('click', event => {
      const value = event.target.closest('button[data-choice]')?.dataset.choice;
      if (value) saveChoice(value);
    });
    document.body.append(panel);
    panel.querySelector('button[data-choice]')?.focus();
  }

  document.querySelectorAll('[data-book-analytics-settings]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', showChoices);
  });
  if (choice === 'granted') enableAnalytics();
  else if (choice !== 'denied') showChoices();

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (choice !== 'granted' || !link || !/^https:\/\/quantummechanicsbook\.app\//.test(link.href)) return;
    window.gtag?.('event', 'book_open_app', { send_to: id });
  });
})();

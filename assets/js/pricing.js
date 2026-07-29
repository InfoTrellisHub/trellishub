(function () {
  const { qsa } = window.TrellisUtils;

  // Website build is included free with any care plan (Starter/Growth/Premium).
  // "only" is the once-off price for the website alone, with no ongoing care plan.
  const PRICES = {
    ZAR: {
      symbol: 'R', code: 'ZAR',
      starter: { only: 4000,  care: 499  },
      growth:  { only: 6500,  care: 999  },
      premium: { only: 12000, care: 1999 },
    },
    USD: {
      symbol: '$', code: 'USD',
      starter: { only: 400,  care: 50  },
      growth:  { only: 650,  care: 100 },
      premium: { only: 1200, care: 200 },
    },
    GBP: {
      symbol: '£', code: 'GBP',
      starter: { only: 320, care: 40  },
      growth:  { only: 520, care: 80  },
      premium: { only: 960, care: 160 },
    },
    EUR: {
      symbol: '€', code: 'EUR',
      starter: { only: 400,  care: 50  },
      growth:  { only: 650,  care: 100 },
      premium: { only: 1200, care: 200 },
    },
    AUD: {
      symbol: 'A$', code: 'AUD',
      starter: { only: 600,  care: 75  },
      growth:  { only: 975,  care: 150 },
      premium: { only: 1800, care: 300 },
    },
  };

  // Maps geo API zone names → currency code
  const ZONE_TO_CURRENCY = {
    africa:       'ZAR',
    americas:     'USD',
    australia:    'AUD',
    europe:       'EUR',
    uk:           'GBP',
    fallback_usd: 'ZAR',
  };

  // Maps browser locale region tag → currency code
  const REGION_TO_CURRENCY = {
    ZA: 'ZAR',
    US: 'USD', CA: 'USD', MX: 'USD',
    GB: 'GBP',
    AU: 'AUD', NZ: 'AUD',
    DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR',
    BE: 'EUR', AT: 'EUR', PT: 'EUR', IE: 'EUR', FI: 'EUR',
    GR: 'EUR', LU: 'EUR', SK: 'EUR', SI: 'EUR', EE: 'EUR',
    LV: 'EUR', LT: 'EUR', CY: 'EUR', MT: 'EUR',
  };

  function fmt(symbol, amount) {
    return `${symbol}${amount.toLocaleString()}`;
  }

  function render(currencyCode) {
    const p = PRICES[currencyCode] || PRICES.ZAR;
    const set = (key, val) => {
      qsa(`[data-price="${key}"]`).forEach((el) => { el.textContent = val; });
    };

    set('starter-only', fmt(p.symbol, p.starter.only));
    set('starter-care', fmt(p.symbol, p.starter.care));
    set('growth-only', fmt(p.symbol, p.growth.only));
    set('growth-care', fmt(p.symbol, p.growth.care));
    set('premium-only', fmt(p.symbol, p.premium.only));
    set('premium-care', fmt(p.symbol, p.premium.care));
  }

  function currencyFromLocale() {
    const lang = (navigator.language || navigator.languages && navigator.languages[0] || 'en-ZA');
    const region = lang.split('-')[1] || '';
    return REGION_TO_CURRENCY[region.toUpperCase()] || 'ZAR';
  }

  async function detectAndRender() {
    // Apply locale guess immediately so pricing is never blank
    render(currencyFromLocale());

    try {
      const res = await fetch('/api/geo');
      if (res.ok) {
        const data = await res.json();
        const currency = ZONE_TO_CURRENCY[data.zone] || currencyFromLocale();
        render(currency);
      }
    } catch (_) {
      // locale fallback already applied above
    }
  }

  // ---- Pricing tab switching ----
  const pricingTabToggle = document.getElementById('pricingTabToggle');
  const pricingPanelCare = document.getElementById('pricingPanelCare');
  const pricingPanelOnly = document.getElementById('pricingPanelOnly');

  function switchPricingTab(tab) {
    if (!pricingTabToggle) return;
    qsa('[data-tab]', pricingTabToggle).forEach((btn) => {
      const active = btn.dataset.tab === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active);
    });
    if (pricingPanelCare) pricingPanelCare.hidden = tab !== 'care';
    if (pricingPanelOnly) pricingPanelOnly.hidden = tab !== 'only';
    if (window.TrellisReveal) window.TrellisReveal();
  }

  if (pricingTabToggle) {
    qsa('[data-tab]', pricingTabToggle).forEach((btn) => {
      btn.addEventListener('click', () => switchPricingTab(btn.dataset.tab));
    });
  }

  // Wire booking CTAs
  qsa('[data-booking-cta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.bookingType || 'quote';
      if (window.TrellisBooking) {
        window.TrellisBooking.startBooking(type);
      } else if (window.TrellisNav) {
        window.TrellisNav.scrollToBooking(type);
      }
    });
  });

  detectAndRender();

  window.TrellisPricing = { PRICES, render, detectAndRender };
})();

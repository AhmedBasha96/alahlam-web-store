(function () {
  var STORAGE_KEY = 'alahlam_seasonal_theme_v1';
  var LAST_SYNC = 0;
  var THEMES = {
    new_year: {
      className: 'theme-new-year',
      metaColor: '#7f1d1d',
      defaultText: 'كل عام وأنتم بخير بمناسبة العام الجديد 2027 🎉✨ عروض وخصومات خاصة للتجار!',
      iconLeft: '🎄',
      iconRight: '🎉',
      badgeLabel: '2027',
      particles: ['❄️', '✨', '✦', '❄️', '⭐', '✦']
    },
    ramadan: {
      className: 'theme-ramadan',
      metaColor: '#1e1b4b',
      defaultText: 'رمضان كريم 🌙✨ كل عام وأنتم بخير — عروض التوكيلات الرمضانية متاحة الآن!',
      iconLeft: '🌙',
      iconRight: '🏮',
      badgeLabel: 'رمضان',
      particles: ['🌙', '✨', '⭐', '✦']
    },
    eid: {
      className: 'theme-eid',
      metaColor: '#065f46',
      defaultText: 'عيد سعيد 🎉✨ كل عام وأنتم بخير — أطيب التهاني من الأحلام للتوكيلات التجارية!',
      iconLeft: '🎉',
      iconRight: '✨',
      badgeLabel: 'عيد سعيد',
      particles: ['🎉', '✨', '🎊', '⭐']
    }
  };

  var currentState = {
    theme: 'none',
    bannerText: '',
    endsAt: ''
  };

  function resolveEffectiveTheme(cfg) {
    if (!cfg || typeof cfg !== 'object') return 'none';
    var raw = cfg.effectiveSeasonalTheme || cfg.seasonalTheme || 'none';
    if (!THEMES[raw]) return 'none';
    if (cfg.seasonalEndsAt) {
      var endMs = new Date(String(cfg.seasonalEndsAt).trim() + 'T23:59:59').getTime();
      if (!isNaN(endMs) && Date.now() > endMs) return 'none';
    }
    return raw;
  }

  function ensureStyles() {
    if (document.getElementById('alahlam-seasonal-styles')) return;
    var style = document.createElement('style');
    style.id = 'alahlam-seasonal-styles';
    style.textContent = [
      '@keyframes alahlamFall { 0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; } 12% { opacity: 0.72; } 88% { opacity: 0.65; } 100% { transform: translate3d(18px, 105vh, 0) rotate(220deg); opacity: 0; } }',
      '@keyframes alahlamShimmer { 0%, 100% { box-shadow: 0 0 12px rgba(251,191,36,0.38); } 50% { box-shadow: 0 0 22px rgba(253,224,71,0.7); } }',
      '#alahlam-seasonal-snow { position: fixed; inset: 0; pointer-events: none; z-index: 95; overflow: hidden; }',
      'body:has(.admin-panel-container) #alahlam-seasonal-snow { display: none !important; }',
      '.alahlam-flake { position: absolute; top: -32px; user-select: none; will-change: transform; animation-name: alahlamFall; animation-timing-function: linear; animation-iteration-count: infinite; text-shadow: 0 2px 6px rgba(0,0,0,0.28); }',
      '@media (prefers-reduced-motion: reduce) { #alahlam-seasonal-snow { display: none !important; } }',

      '#alahlam-seasonal-ribbon { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 5px 10px; border-radius: 12px; font-size: 0.74rem; font-weight: 800; text-align: center; line-height: 1.35; max-width: 100%; box-sizing: border-box; flex-wrap: wrap; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); margin-bottom: 2px; animation: alahlamShimmer 3.2s ease-in-out infinite; }',

      /* NEW YEAR THEME */
      'html.theme-new-year .supermarket-header { background: linear-gradient(135deg, #062c20 0%, #0d4432 45%, #7f1d1d 100%) !important; border-bottom: 2px solid rgba(251, 191, 36, 0.58) !important; box-shadow: 0 10px 30px rgba(127, 29, 29, 0.35) !important; }',
      'html.theme-new-year #alahlam-seasonal-ribbon { background: linear-gradient(90deg, rgba(251,191,36,0.22), rgba(220,38,38,0.34), rgba(251,191,36,0.22)); border: 1px solid rgba(253,224,71,0.55); color: #fef08a; }',
      'html.theme-new-year .logo-badge-wrapper { position: relative !important; border: 1.5px solid #fde047 !important; box-shadow: 0 0 14px rgba(251,191,36,0.55) !important; }',
      'html.theme-new-year .logo-badge-wrapper::after { content: "2027"; position: absolute; top: -6px; left: -6px; background: linear-gradient(135deg, #dc2626, #991b1b); color: #fde047; font-size: 8.5px; font-weight: 900; padding: 1px 4px; border-radius: 6px; border: 1px solid #fde047; line-height: 1.1; box-shadow: 0 2px 6px rgba(0,0,0,0.4); }',
      'html.theme-new-year .brand-logo-text { background: linear-gradient(135deg, #ffffff 0%, #fde68a 100%) !important; -webkit-background-clip: text !important; -webkit-text-fill-color: transparent !important; }',
      'html.theme-new-year .supermarket-cart-badge { background: linear-gradient(135deg, #fbbf24, #ef4444) !important; color: #fff !important; border: 1.5px solid #fef08a !important; }',

      /* RAMADAN THEME */
      'html.theme-ramadan .supermarket-header { background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #78350f 100%) !important; border-bottom: 2px solid rgba(251, 191, 36, 0.55) !important; }',
      'html.theme-ramadan #alahlam-seasonal-ribbon { background: rgba(251,191,36,0.18); border: 1px solid rgba(251,191,36,0.5); color: #fde68a; }',
      'html.theme-ramadan .logo-badge-wrapper { position: relative !important; border: 1.5px solid #fbbf24 !important; box-shadow: 0 0 14px rgba(251,191,36,0.5) !important; }',
      'html.theme-ramadan .logo-badge-wrapper::after { content: "🌙"; position: absolute; top: -7px; left: -6px; font-size: 11px; line-height: 1; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5)); }',

      /* EID THEME */
      'html.theme-eid .supermarket-header { background: linear-gradient(135deg, #064e3b 0%, #059669 52%, #b45309 100%) !important; border-bottom: 2px solid rgba(253, 224, 71, 0.6) !important; }',
      'html.theme-eid #alahlam-seasonal-ribbon { background: rgba(253,224,71,0.2); border: 1px solid rgba(253,224,71,0.55); color: #fef9c3; }',
      'html.theme-eid .logo-badge-wrapper { position: relative !important; border: 1.5px solid #fde047 !important; box-shadow: 0 0 14px rgba(253,224,71,0.55) !important; }',
      'html.theme-eid .logo-badge-wrapper::after { content: "✨"; position: absolute; top: -7px; left: -6px; font-size: 11px; line-height: 1; }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function clearAll() {
    var root = document.documentElement;
    var body = document.body;
    Object.keys(THEMES).forEach(function (k) {
      root.classList.remove(THEMES[k].className);
      if (body) body.classList.remove(THEMES[k].className);
    });
    var snow = document.getElementById('alahlam-seasonal-snow');
    if (snow && snow.parentNode) snow.parentNode.removeChild(snow);
    var ribbon = document.getElementById('alahlam-seasonal-ribbon');
    if (ribbon && ribbon.parentNode) ribbon.parentNode.removeChild(ribbon);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#059669');
  }

  function ensureSnow(themeDef) {
    if (!document.body) return;
    var existing = document.getElementById('alahlam-seasonal-snow');
    if (existing) return;
    var container = document.createElement('div');
    container.id = 'alahlam-seasonal-snow';
    container.setAttribute('aria-hidden', 'true');
    var particles = themeDef.particles || ['❄️', '✨'];
    for (var i = 0; i < 14; i++) {
      var el = document.createElement('span');
      el.className = 'alahlam-flake';
      el.textContent = particles[i % particles.length];
      el.style.left = ((i * 7.1 + (i % 3) * 2.3) % 96) + '%';
      el.style.fontSize = (11 + (i % 4) * 3) + 'px';
      el.style.animationDuration = (7 + (i % 5) * 1.6) + 's';
      el.style.animationDelay = (-1 * (i * 0.9)) + 's';
      container.appendChild(el);
    }
    document.body.appendChild(container);
  }

  function ensureRibbon() {
    if (!currentState.theme || currentState.theme === 'none') return;
    var themeDef = THEMES[currentState.theme];
    if (!themeDef) return;
    var header = document.querySelector('.supermarket-header');
    if (!header) return;
    var text = currentState.bannerText || themeDef.defaultText;
    var ribbon = document.getElementById('alahlam-seasonal-ribbon');
    if (!ribbon) {
      ribbon = document.createElement('div');
      ribbon.id = 'alahlam-seasonal-ribbon';
      header.insertBefore(ribbon, header.firstChild);
    }
    ribbon.innerHTML = '<span>' + themeDef.iconLeft + '</span><span></span><span>' + themeDef.iconRight + '</span>';
    ribbon.children[1].textContent = text;
  }

  function render() {
    var theme = currentState.theme;
    if (!theme || theme === 'none' || !THEMES[theme]) {
      clearAll();
      return;
    }
    ensureStyles();
    var themeDef = THEMES[theme];
    var root = document.documentElement;
    Object.keys(THEMES).forEach(function (k) {
      if (k !== theme) root.classList.remove(THEMES[k].className);
    });
    root.classList.add(themeDef.className);
    if (document.body) {
      Object.keys(THEMES).forEach(function (k) {
        if (k !== theme) document.body.classList.remove(THEMES[k].className);
      });
      document.body.classList.add(themeDef.className);
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeDef.metaColor);
    ensureSnow(themeDef);
    ensureRibbon();
  }

  function applyFromSettings(cfg, saveCache) {
    if (saveCache === undefined) saveCache = true;
    var effective = resolveEffectiveTheme(cfg);
    currentState = {
      theme: effective,
      bannerText: (cfg && cfg.seasonalBannerText) ? String(cfg.seasonalBannerText) : '',
      endsAt: (cfg && cfg.seasonalEndsAt) ? String(cfg.seasonalEndsAt) : ''
    };
    if (saveCache) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          seasonalTheme: cfg && cfg.seasonalTheme ? cfg.seasonalTheme : 'none',
          effectiveSeasonalTheme: effective,
          seasonalBannerText: currentState.bannerText,
          seasonalEndsAt: currentState.endsAt
        }));
      } catch (e) {}
    }
    render();
  }

  function getSettingsUrl() {
    var isNative = false;
    try {
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
        isNative = true;
      } else if (location.protocol === 'capacitor:' || location.protocol === 'file:' || (location.hostname === 'localhost' && !location.port)) {
        isNative = true;
      }
    } catch (e) {}
    return isNative ? 'http://185.193.67.45:5050/api/settings' : '/api/settings';
  }

  function syncFromServer(force) {
    var now = Date.now();
    if (!force && now - LAST_SYNC < 15000) return;
    LAST_SYNC = now;
    try {
      fetch(getSettingsUrl(), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.success && j.data) {
            applyFromSettings(j.data, true);
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  // Boot from cache immediately to avoid visual flicker
  try {
    var cached = localStorage.getItem(STORAGE_KEY);
    if (cached) applyFromSettings(JSON.parse(cached), false);
  } catch (e) {}

  // Observe header mounting after React splash/login
  if (typeof MutationObserver !== 'undefined') {
    var obsTimer = null;
    var observer = new MutationObserver(function () {
      if (!currentState.theme || currentState.theme === 'none') return;
      if (obsTimer) return;
      obsTimer = setTimeout(function () {
        obsTimer = null;
        ensureRibbon();
        if (document.body && !document.getElementById('alahlam-seasonal-snow')) {
          ensureSnow(THEMES[currentState.theme]);
        }
      }, 120);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  window.addEventListener('DOMContentLoaded', function () {
    render();
    setTimeout(function () { syncFromServer(true); }, 350);
  });
  window.addEventListener('focus', function () { syncFromServer(false); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncFromServer(false);
  });

  window.AlAhlamSeasonalTheme = {
    applyFromSettings: applyFromSettings,
    syncFromServer: syncFromServer,
    render: render
  };
})();

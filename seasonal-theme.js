(function () {
  var STORAGE_KEY = 'alahlam_seasonal_theme_v1';
  var LAST_SYNC = 0;

  var THEMES = {
    new_year: {
      className: 'theme-new-year',
      metaColor: '#4c0d18',
      defaultText: 'كل عام وأنتم بخير بمناسبة العام الجديد 2027 ✨ عروض خاصة للتجار',
      badgeLabel: '2027',
      headerBg: '/seasonal/ny2027-header.jpg',
      splashBg: '/seasonal/ny2027-splash.jpg'
    },
    ramadan: {
      className: 'theme-ramadan',
      metaColor: '#1e1b4b',
      defaultText: 'رمضان كريم 🌙✨ كل عام وأنتم بخير — عروض التوكيلات الرمضانية متاحة الآن!',
      badgeLabel: 'رمضان'
    },
    eid: {
      className: 'theme-eid',
      metaColor: '#065f46',
      defaultText: 'عيد سعيد 🎉✨ كل عام وأنتم بخير — أطيب التهاني من الأحلام للتوكيلات التجارية!',
      badgeLabel: 'عيد سعيد'
    }
  };

  var currentState = {
    theme: 'none',
    bannerText: '',
    endsAt: ''
  };

  function resolveAssetUrl(relPath) {
    if (!relPath) return '';
    return relPath;
  }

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
      '@keyframes alahlamStardust { 0% { transform: translate3d(0, -6vh, 0) scale(0.7); opacity: 0; } 18% { opacity: 0.9; } 85% { opacity: 0.75; } 100% { transform: translate3d(16px, 102vh, 0) scale(1.1); opacity: 0; } }',
      '@keyframes alahlamGoldPulse { 0%, 100% { box-shadow: 0 0 14px rgba(251,191,36,0.35); } 50% { box-shadow: 0 0 26px rgba(253,224,71,0.7); } }',

      /* Luxury Luminous Champagne Stardust (zero clunky emojis!) */
      '#alahlam-seasonal-snow { position: fixed; inset: 0; pointer-events: none; z-index: 95; overflow: hidden; }',
      'body:has(.admin-panel-container) #alahlam-seasonal-snow { display: none !important; }',
      '.alahlam-stardust { position: absolute; top: -16px; border-radius: 50%; will-change: transform; animation-name: alahlamStardust; animation-timing-function: linear; animation-iteration-count: infinite; }',
      '@media (prefers-reduced-motion: reduce) { #alahlam-seasonal-snow { display: none !important; } }',

      /* Sleek Frosted Greeting Ribbon */
      '#alahlam-seasonal-ribbon { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 5px 14px; border-radius: 999px; font-size: 0.74rem; font-weight: 800; text-align: center; line-height: 1.35; max-width: 100%; box-sizing: border-box; flex-wrap: wrap; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); margin-bottom: 2px; }',

      /* === NEW YEAR LUXURY 2027 HEADER === */
      'html.theme-new-year .supermarket-header { background: linear-gradient(135deg, rgba(2,44,34,0.88), rgba(76,13,24,0.88)), url("' + resolveAssetUrl('/seasonal/ny2027-header.jpg') + '") center top / cover no-repeat !important; background-blend-mode: soft-light, normal !important; border-bottom: 1.5px solid rgba(251, 191, 36, 0.52) !important; box-shadow: 0 10px 30px rgba(76, 13, 24, 0.35) !important; }',
      'html.theme-new-year #alahlam-seasonal-ribbon { background: rgba(15, 23, 42, 0.45); border: 1px solid rgba(253,224,71,0.5); color: #fef3c7; box-shadow: 0 4px 16px rgba(0,0,0,0.28); }',
      'html.theme-new-year .logo-badge-wrapper { position: relative !important; overflow: visible !important; border: 1.5px solid #fde047 !important; box-shadow: 0 0 16px rgba(251,191,36,0.55) !important; background: rgba(255,255,255,0.95) !important; }',
      'html.theme-new-year .logo-badge-wrapper::after { content: "2027"; position: absolute; bottom: -6px; left: -6px; background: linear-gradient(135deg, #b91c1c, #7f1d1d); color: #fde047; font-size: 8.5px; font-weight: 900; padding: 1px 5px; border-radius: 999px; border: 1px solid #fde047; line-height: 1.1; box-shadow: 0 2px 6px rgba(0,0,0,0.45); z-index: 4; }',
      'html.theme-new-year .brand-logo-text { background: linear-gradient(135deg, #ffffff 0%, #fde68a 100%) !important; -webkit-background-clip: text !important; -webkit-text-fill-color: transparent !important; }',
      'html.theme-new-year .supermarket-cart-badge { background: linear-gradient(135deg, #fbbf24, #b91c1c) !important; color: #fff !important; border: 1.5px solid #fef08a !important; }',

      /* === NEW YEAR 3D SPLASH SCREEN STAGE === */
      'html.theme-new-year .splash-screen-overlay { background: radial-gradient(circle at 50% 35%, #06382b 0%, #1c1018 55%, #2f0810 100%) !important; padding: 0 !important; }',
      'html.theme-new-year .splash-screen-overlay:before, html.theme-new-year .splash-screen-overlay:after { display: none !important; }',
      'html.theme-new-year .splash-content-box { position: relative !important; width: 100vw !important; max-width: 460px !important; height: 100vh !important; max-height: 100vh !important; background: url("' + resolveAssetUrl('/seasonal/ny2027-splash.jpg') + '") center center / cover no-repeat !important; border-radius: 0 !important; box-shadow: 0 0 80px rgba(0,0,0,0.75) !important; display: block !important; gap: 0 !important; animation: none !important; overflow: hidden !important; }',
      /* Center the real company logo directly inside the 3D golden glowing halo of ny2027-splash.jpg */
      'html.theme-new-year .splash-logo-container { position: absolute !important; left: 51.5% !important; top: 39.2% !important; transform: translate(-50%, -50%) !important; width: 53% !important; height: auto !important; aspect-ratio: 1 / 1 !important; max-width: none !important; padding: 8px !important; border-radius: 50% !important; background: radial-gradient(circle, rgba(255,255,255,0.97) 0%, rgba(254,249,195,0.9) 70%, rgba(251,191,36,0) 100%) !important; box-shadow: 0 0 36px rgba(251,191,36,0.4) !important; filter: none !important; z-index: 4 !important; }',
      'html.theme-new-year .splash-logo-img { width: 100% !important; height: 100% !important; object-fit: contain !important; }',
      /* Elegant metallic gold title neatly in the upper fireworks sky band (zero overlap on halo or Santa!) */
      'html.theme-new-year .splash-title { position: absolute !important; top: 4.5% !important; left: 50% !important; transform: translateX(-50%) !important; width: 90% !important; text-align: center !important; font-size: clamp(1.7rem, 7vw, 2.35rem) !important; margin: 0 !important; white-space: nowrap !important; color: #fde68a !important; background: linear-gradient(180deg, #ffffff 0%, #fde68a 55%, #f59e0b 100%) !important; -webkit-background-clip: text !important; -webkit-text-fill-color: transparent !important; filter: drop-shadow(0 4px 14px rgba(0,0,0,0.85)) !important; z-index: 5 !important; }',
      'html.theme-new-year .splash-ribbon-badge { position: absolute !important; top: 12.2% !important; left: 50% !important; transform: translateX(-50%) !important; background: rgba(6, 40, 30, 0.78) !important; border: 1px solid rgba(253, 224, 71, 0.65) !important; color: #fef08a !important; font-size: 0.76rem !important; font-weight: 800 !important; padding: 4px 14px !important; border-radius: 999px !important; white-space: nowrap !important; backdrop-filter: blur(8px) !important; z-index: 5 !important; }',
      'html.theme-new-year .splash-loading-bar-container { position: absolute !important; bottom: 1.6% !important; left: 50% !important; transform: translateX(-50%) !important; width: 54% !important; z-index: 6 !important; background: rgba(0,0,0,0.5) !important; border: 1px solid rgba(251,191,36,0.45) !important; }',
      'html.theme-new-year .splash-loading-bar-fill { background: linear-gradient(90deg, #f59e0b, #fde047, #ffffff) !important; }',

      /* === NEW YEAR LUXURY LOGIN ENTRANCE === */
      'html.theme-new-year .login-entrance-screen { background: linear-gradient(180deg, rgba(2,44,34,0.86), rgba(76,13,24,0.9)), url("' + resolveAssetUrl('/seasonal/ny2027-header.jpg') + '") center top / cover no-repeat !important; }',
      'html.theme-new-year .login-entrance-card { border: 1.5px solid rgba(251, 191, 36, 0.48) !important; box-shadow: 0 24px 60px rgba(0,0,0,0.55) !important; }',
      'html.theme-new-year .entrance-official-logo-box { position: relative !important; width: 130px !important; height: 130px !important; border-radius: 50% !important; padding: 12px !important; background: radial-gradient(circle, #ffffff 65%, #fef3c7 100%) !important; border: 2.5px solid #f59e0b !important; box-shadow: 0 10px 28px rgba(245, 158, 11, 0.32) !important; }',
      '.ny-ent-santa-medallion { position: absolute; bottom: -10px; left: -22px; width: 58px; height: 58px; border-radius: 50%; border: 2.5px solid #fde047; box-shadow: 0 8px 18px rgba(0,0,0,0.42); background-image: url("' + resolveAssetUrl('/seasonal/ny2027-splash.jpg') + '"); background-size: 320%; background-position: 17% 69%; background-repeat: no-repeat; pointer-events: none; z-index: 6; }',
      '.ny-ent-2027-tag { position: absolute; bottom: -6px; right: -18px; background: linear-gradient(135deg, #991b1b 0%, #dc2626 100%); color: #fde047; border: 1.5px solid #fde047; padding: 2px 11px; border-radius: 999px; font-size: 0.82rem; font-weight: 900; letter-spacing: 0.8px; box-shadow: 0 6px 14px rgba(0,0,0,0.35); animation: alahlamGoldPulse 2.8s ease-in-out infinite; pointer-events: none; z-index: 7; }',
      '.ny-ent-festive-bar { display: inline-flex; align-items: center; justify-content: center; gap: 6px; margin-top: 8px; padding: 5px 14px; border-radius: 999px; font-size: 0.74rem; font-weight: 800; color: #fef3c7; background: linear-gradient(90deg, #064e3b, #7f1d1d); border: 1px solid rgba(251,191,36,0.55); box-shadow: 0 4px 12px rgba(127,29,29,0.25); }',

      /* RAMADAN THEME */
      'html.theme-ramadan .supermarket-header { background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #78350f 100%) !important; border-bottom: 2px solid rgba(251, 191, 36, 0.55) !important; }',
      'html.theme-ramadan #alahlam-seasonal-ribbon { background: rgba(251,191,36,0.18); border: 1px solid rgba(251,191,36,0.5); color: #fde68a; }',
      'html.theme-ramadan .logo-badge-wrapper { position: relative !important; border: 1.5px solid #fbbf24 !important; box-shadow: 0 0 14px rgba(251,191,36,0.5) !important; }',

      /* EID THEME */
      'html.theme-eid .supermarket-header { background: linear-gradient(135deg, #064e3b 0%, #059669 52%, #b45309 100%) !important; border-bottom: 2px solid rgba(253, 224, 71, 0.6) !important; }',
      'html.theme-eid #alahlam-seasonal-ribbon { background: rgba(253,224,71,0.2); border: 1px solid rgba(253,224,71,0.55); color: #fef9c3; }',
      'html.theme-eid .logo-badge-wrapper { position: relative !important; border: 1.5px solid #fde047 !important; box-shadow: 0 0 14px rgba(253,224,71,0.55) !important; }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function removeSeasonalNodes() {
    var selectors = ['#alahlam-seasonal-snow', '#alahlam-seasonal-ribbon', '.ny-seasonal-inject'];
    selectors.forEach(function (sel) {
      var list = document.querySelectorAll(sel);
      for (var i = 0; i < list.length; i++) {
        if (list[i].parentNode) list[i].parentNode.removeChild(list[i]);
      }
    });
  }

  function clearAll() {
    var root = document.documentElement;
    var body = document.body;
    Object.keys(THEMES).forEach(function (k) {
      root.classList.remove(THEMES[k].className);
      if (body) body.classList.remove(THEMES[k].className);
    });
    removeSeasonalNodes();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#059669');
  }

  function ensureStardust(theme) {
    if (!document.body) return;
    if (document.getElementById('alahlam-seasonal-snow')) return;
    var container = document.createElement('div');
    container.id = 'alahlam-seasonal-snow';
    container.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 18; i++) {
      var el = document.createElement('span');
      el.className = 'alahlam-stardust';
      var size = 4 + (i % 4) * 1.5;
      var isGold = i % 2 === 0 || theme !== 'new_year';
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.left = ((i * 5.7 + (i % 3) * 1.9) % 97) + '%';
      el.style.background = isGold
        ? 'radial-gradient(circle, #fef08a 0%, #f59e0b 55%, transparent 100%)'
        : 'radial-gradient(circle, #ffffff 0%, #bae6fd 60%, transparent 100%)';
      el.style.boxShadow = isGold ? '0 0 8px rgba(251,191,36,0.75)' : '0 0 6px rgba(255,255,255,0.7)';
      el.style.animationDuration = (6.2 + (i % 5) * 1.4) + 's';
      el.style.animationDelay = (-1 * (i * 0.7)) + 's';
      container.appendChild(el);
    }
    document.body.appendChild(container);
  }

  function decorateForNewYear() {
    if (currentState.theme !== 'new_year') return;

    // Update splash ribbon text cleanly without emojis overload
    var splashRibbon = document.querySelector('.splash-ribbon-badge span');
    if (splashRibbon && !splashRibbon.getAttribute('data-ny-orig')) {
      splashRibbon.setAttribute('data-ny-orig', splashRibbon.textContent || '');
      splashRibbon.textContent = '✨ للتوكيلات التجارية • عام سعيد 2027 ✨';
    }

    // Login Entrance subtle 3D Santa Medallion + 2027 tag + Luxury bar
    var entLogo = document.querySelector('.entrance-official-logo-box');
    if (entLogo) {
      if (!entLogo.querySelector('[data-ny-santa-med]')) {
        var med = document.createElement('div');
        med.className = 'ny-seasonal-inject ny-ent-santa-medallion';
        med.setAttribute('data-ny-santa-med', '1');
        entLogo.appendChild(med);
      }
      if (!entLogo.querySelector('[data-ny-yr-ent]')) {
        var yr = document.createElement('div');
        yr.className = 'ny-seasonal-inject ny-ent-2027-tag';
        yr.setAttribute('data-ny-yr-ent', '1');
        yr.textContent = '2027';
        entLogo.appendChild(yr);
      }
    }

    var entHdr = document.querySelector('.entrance-brand-header');
    if (entHdr && !entHdr.querySelector('[data-ny-ent-bar]')) {
      var bar = document.createElement('div');
      bar.className = 'ny-seasonal-inject ny-ent-festive-bar';
      bar.setAttribute('data-ny-ent-bar', '1');
      bar.textContent = '✨ عام جديد سعيد 2027 — كل عام وتجارتكم في ازدهار ✨';
      entHdr.appendChild(bar);
    }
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
    ribbon.textContent = text;
  }

  function render() {
    var theme = currentState.theme;
    if (!theme || theme === 'none' || !THEMES[theme]) {
      var sr = document.querySelector('.splash-ribbon-badge span[data-ny-orig]');
      if (sr) sr.textContent = sr.getAttribute('data-ny-orig');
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
    ensureStardust(theme);
    ensureRibbon();
    decorateForNewYear();
  }

  function applyFromSettings(cfg, saveCache) {
    if (saveCache === undefined) saveCache = true;
    var effective = resolveEffectiveTheme(cfg);
    var prevTheme = currentState.theme;
    currentState = {
      theme: effective,
      bannerText: (cfg && cfg.seasonalBannerText) ? String(cfg.seasonalBannerText) : '',
      endsAt: (cfg && cfg.seasonalEndsAt) ? String(cfg.seasonalEndsAt) : ''
    };
    if (prevTheme !== effective) removeSeasonalNodes();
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

  try {
    var cached = localStorage.getItem(STORAGE_KEY);
    if (cached) applyFromSettings(JSON.parse(cached), false);
  } catch (e) {}

  if (typeof MutationObserver !== 'undefined') {
    var obsTimer = null;
    var observer = new MutationObserver(function () {
      if (!currentState.theme || currentState.theme === 'none') return;
      if (obsTimer) return;
      obsTimer = setTimeout(function () {
        obsTimer = null;
        ensureRibbon();
        decorateForNewYear();
        if (document.body && !document.getElementById('alahlam-seasonal-snow')) {
          ensureStardust(currentState.theme);
        }
      }, 90);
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

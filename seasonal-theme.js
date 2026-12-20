(function () {
  var STORAGE_KEY = 'alahlam_seasonal_theme_v1';
  var LAST_SYNC = 0;

  var SANTA_HAT_SVG =
    '<svg viewBox="0 0 120 96" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;overflow:visible">' +
    '<defs>' +
    '<linearGradient id="nyHatRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ef4444"/><stop offset="65%" stop-color="#dc2626"/><stop offset="100%" stop-color="#991b1b"/></linearGradient>' +
    '<linearGradient id="nyGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient>' +
    '</defs>' +
    '<path d="M18 68 C22 28, 56 8, 92 22 C84 32, 84 44, 96 52 L18 68 Z" fill="url(#nyHatRed)" stroke="#7f1d1d" stroke-width="2"/>' +
    '<path d="M40 28 C54 20, 70 18, 84 24" stroke="rgba(255,255,255,0.35)" stroke-width="4" stroke-linecap="round" fill="none"/>' +
    '<rect x="8" y="60" width="84" height="22" rx="11" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>' +
    '<circle cx="98" cy="48" r="13" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>' +
    '<circle cx="24" cy="71" r="4" fill="url(#nyGold)" opacity="0.65"/>' +
    '<circle cx="76" cy="71" r="4" fill="url(#nyGold)" opacity="0.65"/>' +
    '</svg>';

  var SANTA_CHARACTER_SVG =
    '<svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block">' +
    '<circle cx="55" cy="58" r="44" fill="rgba(127,29,29,0.22)" stroke="#fbbf24" stroke-width="2.5"/>' +
    '<circle cx="55" cy="56" r="24" fill="#fed7aa"/>' +
    '<path d="M30 42 C34 16, 76 12, 86 38 L78 44 L32 44 Z" fill="#dc2626"/>' +
    '<rect x="28" y="38" width="54" height="10" rx="5" fill="#ffffff"/>' +
    '<circle cx="87" cy="36" r="7" fill="#ffffff"/>' +
    '<circle cx="46" cy="53" r="3" fill="#0f172a"/><circle cx="64" cy="53" r="3" fill="#0f172a"/>' +
    '<circle cx="55" cy="58" r="4.2" fill="#f87171"/>' +
    '<path d="M31 58 C31 85, 79 85, 79 58 C72 64, 62 65, 55 62 C48 65, 38 64, 31 58 Z" fill="#ffffff"/>' +
    '<path d="M40 60 C46 65, 52 63, 55 60 C58 63, 64 65, 70 60" stroke="#e2e8f0" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<path d="M49 69 Q55 74 61 69" stroke="#dc2626" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '</svg>';

  var THEMES = {
    new_year: {
      className: 'theme-new-year',
      metaColor: '#7f1d1d',
      defaultText: 'كل عام وأنتم بخير بمناسبة العام الجديد 2027 🎉✨ عروض وخصومات خاصة للتجار!',
      iconLeft: '🎅',
      iconRight: '🎆',
      badgeLabel: '2027',
      particles: ['❄️', '✨', '🎆', '🎉', '⭐', '🎄']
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
      '@keyframes alahlamFall { 0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; } 12% { opacity: 0.78; } 88% { opacity: 0.7; } 100% { transform: translate3d(18px, 105vh, 0) rotate(220deg); opacity: 0; } }',
      '@keyframes alahlamShimmer { 0%, 100% { box-shadow: 0 0 12px rgba(251,191,36,0.42); } 50% { box-shadow: 0 0 24px rgba(253,224,71,0.82); } }',
      '@keyframes alahlamFirework { 0%, 100% { transform: scale(0.88); opacity: 0.55; } 50% { transform: scale(1.14); opacity: 1; } }',
      '@keyframes alahlamBounceFloat { 0%, 100% { transform: translateY(0px) rotate(-6deg); } 50% { transform: translateY(-5px) rotate(-3deg); } }',

      '#alahlam-seasonal-snow { position: fixed; inset: 0; pointer-events: none; z-index: 95; overflow: hidden; }',
      'body:has(.admin-panel-container) #alahlam-seasonal-snow { display: none !important; }',
      '.alahlam-flake { position: absolute; top: -32px; user-select: none; will-change: transform; animation-name: alahlamFall; animation-timing-function: linear; animation-iteration-count: infinite; text-shadow: 0 2px 6px rgba(0,0,0,0.28); }',
      '@media (prefers-reduced-motion: reduce) { #alahlam-seasonal-snow { display: none !important; } }',

      '#alahlam-seasonal-ribbon { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 5px 10px; border-radius: 12px; font-size: 0.74rem; font-weight: 800; text-align: center; line-height: 1.35; max-width: 100%; box-sizing: border-box; flex-wrap: wrap; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); margin-bottom: 2px; animation: alahlamShimmer 3.2s ease-in-out infinite; }',

      /* NEW YEAR HEADER & GLOBAL */
      'html.theme-new-year .supermarket-header { background: linear-gradient(135deg, #062c20 0%, #0d4432 45%, #7f1d1d 100%) !important; border-bottom: 2px solid rgba(251, 191, 36, 0.58) !important; box-shadow: 0 10px 30px rgba(127, 29, 29, 0.35) !important; }',
      'html.theme-new-year #alahlam-seasonal-ribbon { background: linear-gradient(90deg, rgba(251,191,36,0.24), rgba(220,38,38,0.36), rgba(251,191,36,0.24)); border: 1px solid rgba(253,224,71,0.55); color: #fef08a; }',
      'html.theme-new-year .logo-badge-wrapper { position: relative !important; overflow: visible !important; border: 1.5px solid #fde047 !important; box-shadow: 0 0 14px rgba(251,191,36,0.58) !important; }',
      'html.theme-new-year .logo-badge-wrapper::after { content: "2027"; position: absolute; bottom: -6px; left: -6px; background: linear-gradient(135deg, #dc2626, #991b1b); color: #fde047; font-size: 8.5px; font-weight: 900; padding: 1px 4px; border-radius: 6px; border: 1px solid #fde047; line-height: 1.1; box-shadow: 0 2px 6px rgba(0,0,0,0.45); z-index: 4; }',
      'html.theme-new-year .brand-logo-text { background: linear-gradient(135deg, #ffffff 0%, #fde68a 100%) !important; -webkit-background-clip: text !important; -webkit-text-fill-color: transparent !important; }',
      'html.theme-new-year .supermarket-cart-badge { background: linear-gradient(135deg, #fbbf24, #ef4444) !important; color: #fff !important; border: 1.5px solid #fef08a !important; }',

      /* NEW YEAR SPLASH SCREEN CELEBRATION */
      'html.theme-new-year .splash-screen-overlay { background: radial-gradient(circle at top right, #7f1d1d 0%, #0d4432 52%, #022c22 100%) !important; }',
      'html.theme-new-year .splash-logo-container, html.theme-new-year .entrance-official-logo-box { position: relative !important; overflow: visible !important; }',
      '.ny-hat-overlay { position: absolute; pointer-events: none; z-index: 6; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.45)); }',
      '.ny-hat-header { width: 26px; height: 21px; top: -11px; right: -7px; transform: rotate(18deg); }',
      '.ny-hat-splash { width: 84px; height: 68px; top: -22px; right: 10px; animation: alahlamBounceFloat 2.8s ease-in-out infinite; }',
      '.ny-hat-entrance { width: 58px; height: 48px; top: -16px; right: 4px; transform: rotate(14deg); }',

      '.ny-santa-badge { position: absolute; pointer-events: none; z-index: 7; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.5)); }',
      '.ny-santa-splash { width: 68px; height: 68px; bottom: -10px; left: -24px; }',
      '.ny-santa-entrance { width: 50px; height: 50px; bottom: -8px; left: -22px; }',

      '.ny-year-pill { position: absolute; pointer-events: none; z-index: 8; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #fde047; border: 2px solid #fde047; font-weight: 900; border-radius: 999px; box-shadow: 0 6px 18px rgba(0,0,0,0.45); letter-spacing: 1px; white-space: nowrap; animation: alahlamShimmer 2.6s ease-in-out infinite; }',
      '.ny-year-splash { bottom: -8px; right: -20px; font-size: 1.05rem; padding: 3px 13px; }',
      '.ny-year-entrance { bottom: -6px; right: -18px; font-size: 0.84rem; padding: 2px 10px; }',

      '.ny-splash-festive-banner { display: inline-flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px; max-width: 90vw; box-sizing: border-box; text-align: center; background: linear-gradient(90deg, rgba(220,38,38,0.88), rgba(180,83,9,0.92), rgba(220,38,38,0.88)); color: #fef08a; border: 1.5px solid #fde047; padding: 6px 16px; border-radius: 16px; font-size: 0.82rem; font-weight: 900; box-shadow: 0 8px 24px rgba(0,0,0,0.45); margin-top: 2px; }',
      '.ny-entrance-festive-banner { display: inline-flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px; max-width: 100%; box-sizing: border-box; text-align: center; background: linear-gradient(90deg, #991b1b, #b45309, #991b1b); color: #fef08a; border: 1.5px solid #fde047; padding: 5px 12px; border-radius: 14px; font-size: 0.74rem; font-weight: 900; margin-top: 8px; box-shadow: 0 4px 14px rgba(185,28,28,0.3); }',
      '.ny-firework-cluster { position: absolute; pointer-events: none; font-size: 1.45rem; animation: alahlamFirework 2.1s ease-in-out infinite; z-index: 5; }',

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

  function ensureSnow(themeDef) {
    if (!document.body) return;
    if (document.getElementById('alahlam-seasonal-snow')) return;
    var container = document.createElement('div');
    container.id = 'alahlam-seasonal-snow';
    container.setAttribute('aria-hidden', 'true');
    var particles = themeDef.particles || ['❄️', '✨'];
    for (var i = 0; i < 16; i++) {
      var el = document.createElement('span');
      el.className = 'alahlam-flake';
      el.textContent = particles[i % particles.length];
      el.style.left = ((i * 6.3 + (i % 3) * 2.1) % 95) + '%';
      el.style.fontSize = (12 + (i % 4) * 3) + 'px';
      el.style.animationDuration = (6.5 + (i % 5) * 1.5) + 's';
      el.style.animationDelay = (-1 * (i * 0.8)) + 's';
      container.appendChild(el);
    }
    document.body.appendChild(container);
  }

  function injectOnce(parent, markerAttr, html, className) {
    if (!parent || parent.querySelector('[' + markerAttr + ']')) return null;
    var el = document.createElement('div');
    el.className = 'ny-seasonal-inject ' + (className || '');
    el.setAttribute(markerAttr, '1');
    el.innerHTML = html;
    parent.appendChild(el);
    return el;
  }

  function decorateLogosForNewYear() {
    if (currentState.theme !== 'new_year') return;

    // 1. Header Logo (Santa hat tilted on top)
    var headerLogo = document.querySelector('.logo-badge-wrapper');
    if (headerLogo) {
      injectOnce(headerLogo, 'data-ny-hat-hdr', SANTA_HAT_SVG, 'ny-hat-overlay ny-hat-header');
    }

    // 2. Splash Screen Logo (Santa hat + Santa character + 2027 + Fireworks + Celebration Banner)
    var splashBox = document.querySelector('.splash-logo-container');
    if (splashBox) {
      injectOnce(splashBox, 'data-ny-hat-sp', SANTA_HAT_SVG, 'ny-hat-overlay ny-hat-splash');
      injectOnce(splashBox, 'data-ny-santa-sp', SANTA_CHARACTER_SVG, 'ny-santa-badge ny-santa-splash');
      injectOnce(splashBox, 'data-ny-yr-sp', '✨ 2027', 'ny-year-pill ny-year-splash');
      var fw1 = injectOnce(splashBox, 'data-ny-fw1', '🎆', 'ny-firework-cluster');
      if (fw1) { fw1.style.top = '-8px'; fw1.style.left = '-16px'; }
      var fw2 = injectOnce(splashBox, 'data-ny-fw2', '🎄', 'ny-firework-cluster');
      if (fw2) { fw2.style.top = '42%'; fw2.style.right = '-24px'; fw2.style.animationDelay = '0.7s'; }
    }
    var splashContent = document.querySelector('.splash-content-box');
    if (splashContent && !splashContent.querySelector('[data-ny-splash-banner]')) {
      var banner = document.createElement('div');
      banner.className = 'ny-seasonal-inject ny-splash-festive-banner';
      banner.setAttribute('data-ny-splash-banner', '1');
      banner.textContent = '🎅 احتفالات رأس السنة 2027 • كل عام وأنتم بخير 🎉🎆';
      var bar = splashContent.querySelector('.splash-loading-bar-container');
      if (bar) splashContent.insertBefore(banner, bar);
      else splashContent.appendChild(banner);
    }

    // 3. Login Entrance Logo (Santa hat + Santa character + 2027 + Celebration Pill)
    var entLogo = document.querySelector('.entrance-official-logo-box');
    if (entLogo) {
      injectOnce(entLogo, 'data-ny-hat-ent', SANTA_HAT_SVG, 'ny-hat-overlay ny-hat-entrance');
      injectOnce(entLogo, 'data-ny-santa-ent', SANTA_CHARACTER_SVG, 'ny-santa-badge ny-santa-entrance');
      injectOnce(entLogo, 'data-ny-yr-ent', '2027 ✨', 'ny-year-pill ny-year-entrance');
    }
    var entHdr = document.querySelector('.entrance-brand-header');
    if (entHdr && !entHdr.querySelector('[data-ny-ent-banner]')) {
      var eBanner = document.createElement('div');
      eBanner.className = 'ny-seasonal-inject ny-entrance-festive-banner';
      eBanner.setAttribute('data-ny-ent-banner', '1');
      eBanner.textContent = '🎅 عام جديد سعيد 2027 🎉 كل عام وتجارتكم في ازدهار 🎄';
      entHdr.appendChild(eBanner);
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
    decorateLogosForNewYear();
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
        decorateLogosForNewYear();
        if (document.body && !document.getElementById('alahlam-seasonal-snow')) {
          ensureSnow(THEMES[currentState.theme]);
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

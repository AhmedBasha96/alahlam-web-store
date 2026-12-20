const SHELL_CACHE = 'alahlam-shell-v66';
const IMAGE_CACHE = 'alahlam-images-v1';

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/logo.png',
  '/pullToRefresh.js',
  '/sip-phone.js',
  '/seasonal-theme.js',
  '/seasonal/ny2027-splash-v2.jpg',
  '/seasonal/ny2027-splash-desktop.jpg',
  '/seasonal/ny2027-header.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => {
      return Promise.allSettled(
        SHELL_ASSETS.map((url) => cache.add(url).catch(() => null))
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== SHELL_CACHE && key !== IMAGE_CACHE) {
            return caches.delete(key);
          }
          return null;
        })
      )
    ).then(() => self.clients.claim())
  );
});

function isImageRequest(url, req) {
  if (req.destination === 'image') return true;
  const p = decodeURIComponent(url.pathname || '').toLowerCase();
  if (p.includes('/المنتجات/')) return true;
  return /\.(png|jpg|jpeg|webp|gif|svg|ico)(\?.*)?$/i.test(p);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (!url.protocol.startsWith('http')) return;

  // Never intercept /api/* requests so live data & price checks stay fresh
  if (url.pathname.startsWith('/api/')) return;

  // 1. Product images & logos: Cache-First (instant load + works offline)
  if (isImageRequest(url, req)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: false });
        if (cached) return cached;
        try {
          const networkRes = await fetch(req);
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            cache.put(req, networkRes.clone()).catch(() => {});
          }
          return networkRes;
        } catch (err) {
          const fallbackLogo = await cache.match('/logo.png') || await caches.match('/logo.png');
          if (fallbackLogo) return fallbackLogo;
          throw err;
        }
      })
    );
    return;
  }

  // 2. App shell & static JS/CSS (same-origin): Network-First with Cache fallback for offline boot
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          if (req.mode === 'navigate') {
            const fallbackHtml = await caches.match('/index.html');
            if (fallbackHtml) return fallbackHtml;
          }
          throw new Error('Offline and not cached');
        })
    );
  }
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { title: 'الأحلام للتوكيلات التجارية', body: event.data ? event.data.text() : '' };
  }
  const title = payload.title || 'الأحلام للتوكيلات التجارية';
  const options = {
    body: payload.body || '',
    icon: payload.icon || '/logo.png',
    badge: payload.badge || '/logo.png',
    vibrate: [150, 60, 150],
    dir: 'rtl',
    lang: 'ar',
    data: payload.data || {}
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('/');
    })
  );
});

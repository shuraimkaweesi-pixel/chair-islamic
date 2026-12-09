const CACHE_NAME = 'chair-islamic-v14';
const CORE_ASSETS = [
  '/chair-islamic/',
  '/chair-islamic/index.html',
  '/chair-islamic/hadith.html',
  '/chair-islamic/quran.html',
  '/chair-islamic/prayer.html',
  '/chair-islamic/videos.html',
  '/chair-islamic/yasarnah.html',
  '/chair-islamic/script.js',
  '/chair-islamic/styles.css',
  '/chair-islamic/hadiths.json',
  '/chair-islamic/manifest.json',
  '/chair-islamic/logo.png'
];

const EXTERNAL_PRECACHE = [
  'https://api.alquran.cloud/v1/quran/quran-uthmani',
  'https://api.alquran.cloud/v1/quran/en.sahih'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await cache.addAll(CORE_ASSETS);
      await Promise.allSettled(
        EXTERNAL_PRECACHE.map(async url => {
          try {
            const res = await fetch(url);
            if (res.ok) await cache.put(url, res);
          } catch (e) {
            // Ignore optional external pre-cache failure during install
          }
        })
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => {
        if (key !== CACHE_NAME) return caches.delete(key);
      })
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  const url = event.request.url;

  // Keep Qur'an & Adhan audio streaming OTA (never cache audio files)
  if (url.includes('everyayah.com') || requestUrl.pathname.endsWith('.mp3')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Runtime cache for Qur'an API calls
  if (url.includes('api.alquran.cloud')) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Network-first for same-origin app pages, scripts, styles, and JSON so updates show promptly
  if (requestUrl.origin === self.location.origin) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then(cached => cached || caches.match('/chair-islamic/index.html')))
    );
  }
});

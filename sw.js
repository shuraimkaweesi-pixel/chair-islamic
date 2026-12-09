const CACHE_NAME = 'chair-islamic-v13';
const URLS_TO_CACHE = [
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
  '/chair-islamic/logo.png',
  'https://api.alquran.cloud/v1/quran/quran-uthmani',
  'https://api.alquran.cloud/v1/quran/en.sahih'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(URLS_TO_CACHE))
      .then(() => self.skipWaiting())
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
  const url = event.request.url;

  // Keep Qur'an audio streaming OTA (never cache audio files)
  if (url.includes('everyayah.com') || url.endsWith('.mp3')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Runtime cache for any individual Qur'an API calls
  if (url.includes('api.alquran.cloud')) {
    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        });
      })
    );
    return;
  }

  // Standard offline-first cache for app files
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
      .catch(() => caches.match('/chair-islamic/index.html'))
  );
});

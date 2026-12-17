const CACHE_NAME = 'aksat-auto-update-cache';
const ASSETS = [
  './',
  './admin.html',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// تثبيت الملفات الأساسية وتفعيل التحديث فوراً دون انتظار
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {})
  );
});

// تنظيف أي كاش قديم والسيطرة على الصفحات المفتوحة فوراً
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// استراتيجية الشبكة أولاً: جلب أحدث نسخة دائماً عند توفر الإنترنت، والرجوع للكاش عند انقطاعه
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        const resClone = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, resClone)).catch(() => {});
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});

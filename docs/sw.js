// Luôn lấy bản mới khi có mạng; mất mạng thì mở bản đã lưu.
const KHO = 'tkup-post-v12';
const FILE = ['./', 'index.html', 'style.css', 'config.js', 'anh.js', 'tay.js', 'app.js', 'logo.svg', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KHO).then(c => c.addAll(FILE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== KHO && x.startsWith('tkup-post')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const goc = new URL('./', self.registration.scope).pathname;
  const key = e.request.mode === 'navigate' && [goc, goc + 'index.html'].includes(u.pathname) ? 'index.html' : u.pathname;   // không lưu địa chỉ có mã đăng nhập
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const b = r.clone(); caches.open(KHO).then(c => c.put(key, b)); }
    return r;
  }).catch(() => caches.match(key)));
});

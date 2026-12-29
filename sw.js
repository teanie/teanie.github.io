/* 牛马也要升级打怪 · Service Worker（离线缓存 + 校时探针走网络） */
const CACHE = 'niuniu-exam-v6';
const ASSETS = ['./', './index.html', './logo.png', './login-bg.jpg', './fruit_hdl.png', './fruit_mango.png', './fruit_milk.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let u; try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== location.origin) return;        // 外部校时接口不拦截
  if (u.pathname.endsWith('/sw.js')) return;         // 校时探针必须走网络
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        const cp = res.clone();
        caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});

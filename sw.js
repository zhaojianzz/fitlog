// 先用本机缓存秒开，后台再悄悄取新版本，下次打开生效；网慢或没网都不影响使用
const FILES = ['./', 'foods.js', 'manifest.json', 'icon.png', 'dm-sans.woff2'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open('fitlog').then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? new URL('./', location).href : url.origin + url.pathname;
  const fresh = fetch(key, {cache: 'no-cache'}).then(async r => {
    if (r.ok) await (await caches.open('fitlog')).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key).then(hit => hit || fresh));
});

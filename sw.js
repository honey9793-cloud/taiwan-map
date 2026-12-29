/* 대만 격자 지도 - 오프라인 저장 */
var CACHE = 'twmap-r1';
var FILES = ['./', './index.html', './app.json', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('twmap-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  var name = new URL(e.request.url).pathname.split('/').pop(), core = e.request.mode === 'navigate' || name === '' || name === 'index.html' || name === 'app.json';
  var hit = function () { return caches.match(e.request, { ignoreSearch: true }); };
  var net = function () { return fetch(e.request, core ? { cache: 'no-cache' } : {}).then(function (res) { if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); } return res; }); };
  /* 앱 본체는 새 판을 먼저 확인하고, 4초 안에 안 되면(오프라인) 저장본을 씀 */
  e.respondWith(core ? Promise.race([net(), new Promise(function (_, no) { setTimeout(no, 4000); })]).catch(hit) : hit().then(function (r) { return r || net(); }));
});

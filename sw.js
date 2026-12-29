/* 투어코스꿀팁 - 오프라인 저장. 앱 본체는 twmap, 큰 자료(관광청·시각표)는 twdata에 따로 둠 */
var CACHE = 'twmap-r5', BIG = 'twdata';
var FILES = ['./', './index.html', './app.json', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
var DATA = ["./d/time-bus.ea516d4f.js","./d/time-line.13648725.js","./d/time-rail.419b558f.js","./d/tour-base.2af31e71.js","./d/tour-more.d3ce33ab.js"];
function fill() { return caches.open(BIG).then(function (c) { return Promise.all(DATA.map(function (u) { return c.match(u).then(function (m) { return m || c.add(u).catch(function () { }); }); })).then(function () { return c.keys(); }).then(function (ks) { var keep = DATA.map(function (u) { return new URL(u, location.href).href; }); return Promise.all(ks.filter(function (k) { return keep.indexOf(k.url) < 0; }).map(function (k) { return c.delete(k); })); }); }); }
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('twmap-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }).then(fill)); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  var path = new URL(e.request.url).pathname, name = path.split('/').pop(), big = /\/d\/[^/]+$/.test(path), core = e.request.mode === 'navigate' || name === '' || name === 'index.html' || name === 'app.json';
  var hit = function () { return caches.match(e.request, { ignoreSearch: true }); };
  var net = function () { return fetch(e.request, core ? { cache: 'no-cache' } : {}).then(function (res) { if (res && res.ok) { var copy = res.clone(); caches.open(big ? BIG : CACHE).then(function (c) { c.put(e.request, copy); }); } return res; }); };
  /* 앱 본체는 새 판을 먼저 확인하고, 4초 안에 안 되면(오프라인) 저장본을 씀 */
  e.respondWith(core ? Promise.race([net(), new Promise(function (_, no) { setTimeout(no, 4000); })]).catch(hit) : hit().then(function (r) { return r || net(); }));
});

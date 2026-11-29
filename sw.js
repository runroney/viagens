// Guarda o app no aparelho pra abrir sem internet.
// Ao mudar algum arquivo do app, troque a versão abaixo.
var CACHE = 'viagens-v2-0';
var ARQUIVOS = ['./', './index.html', './config.js', './supabase.js', './jspdf.js', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  var chave = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(chave, { ignoreSearch: true }).then(function (guardado) {
      var rede = fetch(req).then(function (r) {
        if (r && r.ok) c.put(chave, r.clone());
        return r;
      }).catch(function () { return guardado; });
      return guardado || rede;
    });
  }));
});

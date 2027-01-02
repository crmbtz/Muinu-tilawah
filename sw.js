var CACHE = "muinu-v25";
var FILES = ["./", "index.html", "icon.png"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return Promise.all(FILES.map(function (f) {
      return cache.add(f).catch(function () {});
    }));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      if (k !== CACHE) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = e.request.url;
  var isApi = url.indexOf("api.alquran.cloud") >= 0 ||
              url.indexOf("hisnmuslim.com") >= 0 ||
              url.indexOf("api.aladhan.com") >= 0;
  var isAudio = url.indexOf("cdn.islamic.network") >= 0 ||
                url.indexOf("islamcan.com") >= 0;

  if (isApi || isAudio) {
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) {
        cache.put(e.request, copy).catch(function () {});
      });
      return res;
    }).catch(function () { return caches.match(e.request); }));
    return;
  }

  e.respondWith(caches.match(e.request).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(e.request, copy).catch(function () {});
        });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});

var CACHE = "muinu-v24";
var AUDIO_CACHE = "muinu-v23";
var FILES = [
  "./",
  "index.html",
  "icon.png",
  "qaidatu-nuraniyya.pdf",
  "hidayatul_mustafid.pdf",
  "usul-thalatha.pdf",
  "adhan_makkah.mp3",
  "adhan_madinah.mp3",
  "adhan_mishary.mp3",
  "adhan_kurdi.aac"
];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(FILES.map(function (f) {
        return cache.add(f).catch(function () {});
      }));
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE && k !== AUDIO_CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = e.request.url;

  if (e.request.method !== "GET") return;

  var isAudio = url.indexOf("cdn.islamic.network") >= 0 || /\.(mp3|aac)(\?|$)/.test(url);
  var isApi = url.indexOf("api.alquran.cloud") >= 0 ||
              url.indexOf("hisnmuslim.com") >= 0 ||
              url.indexOf("api.aladhan.com") >= 0;

  if (isAudio) {
    e.respondWith(
      caches.open(AUDIO_CACHE).then(function (cache) {
        return cache.match(e.request).then(function (hit) {
          if (hit) return hit;
          return fetch(e.request).then(function (res) {
            if (res && (res.ok || res.type === "opaque")) {
              cache.put(e.request, res.clone()).catch(function () {});
            }
            return res;
          });
        });
      })
    );
    return;
  }

  if (isApi) {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) {
          cache.put(e.request, copy).catch(function () {});
        });
        return res;
      }).catch(function () {
        return caches.match(e.request);
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (hit) {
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
    })
  );
});

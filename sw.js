var CACHE="muinu-v12";
var FILES=["./","index.html","icon.png","qaidatu-nuraniyya.pdf","hidayatul_mustafid.pdf","adhan_makkah.mp3","adhan_madinah.mp3","adhan_mishary.mp3","adhan_kurdi.aac"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){if(x!==CACHE)return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){e.respondWith(caches.match(e.request).then(function(r){
var f=fetch(e.request).then(function(res){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)});return res}).catch(function(){return r});
return r||f}))});

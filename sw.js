var CACHE="muinu-v21";
self.addEventListener("install",function(e){self.skipWaiting();
e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll([
"./","index.html","icon.png","qaidatu-nuraniyya.pdf",
"hidayatul_mustafid.pdf","usul-thalatha.pdf",
"adhan_makkah.mp3","adhan_madinah.mp3","adhan_mishary.mp3","adhan_kurdi.aac"
]).catch(function(){})}))});
self.addEventListener("activate",function(e){
e.waitUntil(caches.keys().then(function(keys){
return Promise.all(keys.map(function(k){return k!==CACHE?caches.delete(k):null}))
}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
if(e.request.method!=="GET")return;
var url=e.request.url;
var cacheFirst=url.indexOf(".pdf")>0||url.indexOf(".mp3")>0||url.indexOf(".aac")>0||url.indexOf("api.alquran.cloud")>0||url.indexOf("hisnmuslim")>0;
if(cacheFirst){e.respondWith(caches.match(e.request).then(function(hit){
if(hit)return hit;
return fetch(e.request).then(function(res){
var copy=res.clone();
caches.open(CACHE).then(function(c){c.put(e.request,copy)});
return res})}))}
else{e.respondWith(fetch(e.request).then(function(res){
var copy=res.clone();
caches.open(CACHE).then(function(c){c.put(e.request,copy)});
return res}).catch(function(){return caches.match(e.request)}))}});

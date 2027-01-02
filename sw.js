var CACHE="muinu-v24";
var FILES=["./","index.html","icon.png","qaidatu-nuraniyya.pdf",
"hidayatul_mustafid.pdf","usul-thalatha.pdf",
"adhan_makkah.mp3","adhan_madinah.mp3","adhan_mishary.mp3","adhan_kurdi.aac",
"https://api.alquran.cloud/v1/surah",
"https://api.alquran.cloud/v1/quran/ar.alafasy",
"https://www.hisnmuslim.com/api/ar/husn_ar.json",
"https://www.hisnmuslim.com/api/en/husn_en.json",
"https://www.hisnmuslim.com/api/fr/husn_fr.json"];
self.addEventListener("install",function(e){self.skipWaiting();
e.waitUntil(caches.open(CACHE).then(function(c){
return Promise.all(FILES.map(function(f){
return c.add(f).catch(function(){})}))}))});
self.addEventListener("activate",function(e){
e.waitUntil(caches.keys().then(function(keys){
return Promise.all(keys.map(function(k){return k!==CACHE?caches.delete(k):null}))
}).then(function(){return self.clients.claim()}).then(function(){
caches.open(CACHE).then(function(cache){
function next(n){if(n>114)return;
var url="https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/"+n+".mp3";
cache.match(url).then(function(hit){if(hit){next(n+1);return}
fetch(url).then(function(res){return cache.put(url,res)})
.then(function(){next(n+1)}).catch(function(){next(n+1)})})}
next(1)})}))});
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

/* Lets the game open with no internet. The page itself always asks for the newest version first (3 seconds), so updates
   still arrive; the voice only downloads again when its number in index.html changes. */
var NAME='training-camp-1',FILES=['manifest.json','icon-180.png','icon-192.png','icon-512.png'];
function fresh(){return fetch(new Request('./',{cache:'no-cache'}));}
/* Each voice file is downloaded once, even when the page and this worker both ask for it. */
var busy={};
function voice(url){return caches.match(url).then(function(have){if(have)return have;
 if(!busy[url])busy[url]=fetch(url).then(function(r){if(!r.ok)throw 0;return caches.open(NAME).then(function(c){return c.put(url,r);});}).then(function(){delete busy[url];},function(e){delete busy[url];throw e;});
 return busy[url].then(function(){return caches.match(url);});});}
/* Keep the new page only once all of its voice files are here, then drop the old ones. */
function save(page){return page.clone().text().then(function(t){var all=(t.match(/voice(-\w+)?\.js\?v=\w+/g)||[]).map(function(v){return self.registration.scope+v;});
 return all.reduce(function(p,v){return p.then(function(){return voice(v);});},Promise.resolve()).then(function(){return caches.open(NAME);}).then(function(c){return c.put('./',page).then(function(){return c.keys();}).then(function(ks){
  return Promise.all(ks.map(function(k){return /voice(-\w+)?\.js/.test(k.url)&&all.indexOf(k.url)<0?c.delete(k):null;}));});});});}
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(NAME).then(function(c){return c.addAll(FILES);}).then(fresh).then(save));});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.url.indexOf(self.registration.scope)!==0)return;
 if(r.mode==='navigate'){var net=fresh().then(function(p){if(!p.ok)throw 0;e.waitUntil(save(p.clone()).catch(function(){}));return p;});
  var old=function(){return caches.match('./');};
  e.respondWith(Promise.race([net,new Promise(function(ok,no){setTimeout(no,3000);})]).catch(function(){return old().then(function(p){return p||net;});}));return;}
 if(/voice(-\w+)?\.js\?/.test(r.url)){e.respondWith(voice(r.url));return;}
 e.respondWith(caches.match(r).then(function(p){return p||fetch(r);}));});

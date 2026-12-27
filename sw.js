/* Lets the game open with no internet. The page itself always asks for the newest version first (3 seconds), so updates
   still arrive; the voice only downloads again when its number in index.html changes. */
var NAME='training-camp-1',FILES=['manifest.json','icon-180.png','icon-192.png','icon-512.png'];
function fresh(){return fetch(new Request('./',{cache:'no-cache'}));}
function save(page){return caches.open(NAME).then(function(c){return page.clone().text().then(function(t){var v=(t.match(/voice\.js\?v=\w+/)||[])[0];
  return c.match(v).then(function(have){return have||c.add(v);}).then(function(){return c.put('./',page);}).then(function(){return c.keys();}).then(function(ks){return Promise.all(ks.map(function(k){return /voice\.js/.test(k.url)&&k.url.slice(-v.length)!==v?c.delete(k):null;}));});});});}
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(NAME).then(function(c){return c.addAll(FILES);}).then(fresh).then(save));});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.url.indexOf(self.registration.scope)!==0)return;
 if(r.mode==='navigate'){var net=fresh().then(function(p){if(!p.ok)throw 0;e.waitUntil(save(p.clone()).catch(function(){}));return p;});
  var old=function(){return caches.match('./');};
  e.respondWith(Promise.race([net,new Promise(function(ok,no){setTimeout(no,3000);})]).catch(function(){return old().then(function(p){return p||net;});}));return;}
 e.respondWith(caches.match(r).then(function(p){return p||fetch(r);}));});

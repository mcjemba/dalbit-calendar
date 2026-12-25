const CACHE = 'dalbit-calendar-free-v11-three-photo-row';
const ASSETS = ['./','./index.html','./won-bag.svg','./manifest.webmanifest','./icon-feb23-v2-192.png','./icon-feb23-v2-512.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dalbit-calendar-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 // Prefer the current manifest so installed web apps can detect icon updates.
 if(new URL(request.url).pathname.endsWith('/manifest.webmanifest')){
  event.respondWith(fetch(request,{cache:'no-cache'}).then(async response=>{
    if(response.ok && !response.redirected) {
      const cache=await caches.open(CACHE);
      await cache.put(request,response.clone());
    }
    return response;
  }).catch(()=>caches.match(request)));return;
 }
 if(request.mode==='navigate'){ event.respondWith(fetch(request,{cache:'no-cache'}).then(async response=>{if(response.ok&&!response.redirected){const cache=await caches.open(CACHE);await cache.put('./index.html',response.clone());}return response;}).catch(()=>caches.match('./index.html')));return; }
 if(request.destination==='font' && request.url.startsWith(new URL('./font-',self.registration.scope).href)){
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const old=await cache.match(request);if(old)return old;
    const result=await fetch(request);if(result.ok&&!result.redirected)await cache.put(request,result.clone());
    return result;
  }));return;
 }
 if(ASSETS.some(asset=>new URL(asset,self.registration.scope).href===request.url))event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});

self.addEventListener('notificationclick', event => {event.notification.close();event.waitUntil((async()=>{const target=new URL('./',self.registration.scope).href;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});const existing=windows.find(client=>client.url.startsWith(self.registration.scope));if(existing){await existing.focus();return;}if(self.clients.openWindow)await self.clients.openWindow(target);})());});

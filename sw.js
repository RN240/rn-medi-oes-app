// Minimal SW: network-first for html/js/css, cache for offline fallback.
const CACHE='rn-medicoes-v12';
const ASSETS=['./','./index.html','./styles.css','./app.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const keys=await caches.keys(); await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))); await self.clients.claim();})());});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  // only our origin
  if(url.origin!==location.origin) return;
  e.respondWith((async()=>{
    try{
      const fresh=await fetch(req);
      const cache=await caches.open(CACHE);
      cache.put(req, fresh.clone());
      return fresh;
    }catch(_){
      const cached=await caches.match(req);
      return cached || caches.match('./index.html');
    }
  })());
});

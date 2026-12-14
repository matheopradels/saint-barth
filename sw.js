const SHELL='sb-shell-v2',TILES='sb-tiles-v2';
const FILES=['./','index.html','leaflet.js','leaflet.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','famille.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if((u.hostname.endsWith('tile.openstreetmap.org')||u.hostname.endsWith('openseamap.org'))){ // tuiles : cache d'abord, réseau sinon
    e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;
      try{const r=await fetch(e.request);if(r.ok){c.put(e.request,r.clone());c.keys().then(k=>{if(k.length>2500)k.slice(0,300).forEach(x=>c.delete(x))})}return r}catch(err){return hit||Response.error()}}));return}
  if(u.hostname.includes('open-meteo.com'))return; // la météo passe toujours par le réseau
  if(u.origin===location.origin){ // app : réseau d'abord pour avoir la dernière version, cache hors ligne
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(SHELL).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))}
});

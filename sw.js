const V='tf-202612230629';const CORE=["./", "index.html", "fonts.css", "app.css", "views.css", "theme.css", "cloud.js", "manifest.webmanifest", "art/icon-192.png", "i18n.js", "i18n_x.js", "convert.js", "app.js", "studio.js", "book.js", "extra.js", "send.js", "offline.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html')))) });

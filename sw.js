const V='tf-202612241956';const CORE=["./", "index.html", "fonts.css", "app.css", "views.css", "theme.css", "cloud.js", "manifest.webmanifest", "art/icon-192.png", "i18n.js", "i18n_x.js", "tr.js", "convert.js", "app.js", "studio.js", "book.js", "extra.js", "send.js", "offline.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,e.request.mode==='navigate'?{cache:'no-cache'}:{}).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html')))) });
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Trungu Familjar',{body:d.body||'',tag:d.tag||'tf',renotify:true,icon:'art/icon-192.png',badge:'art/icon-192.png',data:{url:d.url||'#admini'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const h=(e.notification.data&&e.notification.data.url)||'#admini';const u=new URL('./'+h,self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.indexOf(self.registration.scope)===0&&'focus' in c){c.postMessage({tf:'go',url:h});return c.focus()}}return clients.openWindow(u)}))});

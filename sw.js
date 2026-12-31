const V='tf-202612311735';const CORE=["./", "index.html", "fonts.css", "app.css", "views.css", "theme.css", "cloud.js", "manifest.webmanifest", "art/icon-192.png", "i18n.js", "i18n_x.js", "tr.js", "convert.js", "app.js", "kunst.js", "relief.js", "studio.js", "book.js", "extra.js", "send.js", "offline.js", "fonts/cormorant-garamond-latin-500-italic.woff2", "fonts/cormorant-garamond-latin-500-normal.woff2", "fonts/cormorant-garamond-latin-600-normal.woff2", "fonts/cormorant-garamond-latin-700-normal.woff2", "fonts/cormorant-garamond-latin-ext-600-normal.woff2", "fonts/cormorant-garamond-latin-ext-700-normal.woff2", "fonts/inter-latin-400-normal.woff2", "fonts/inter-latin-500-normal.woff2", "fonts/inter-latin-600-normal.woff2", "fonts/inter-latin-ext-400-normal.woff2", "fonts/inter-latin-ext-500-normal.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(q,r)=>{if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(q,cp))}return r};
const old=q=>caches.open(V).then(c=>c.match(q).then(r=>r||c.match(q,{ignoreSearch:true})));
const tmo=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('t')),ms);p.then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);no(e)})});
/* Fehlerseite vom Server: wie kein Netz behandeln und die Kopie nehmen */const good=r=>{if(!r.ok)throw r;return r};
/* gleiche Fassung: sofort vom Geraet; Startdatei: Netz, hoechstens 4 Sekunden; andere Fassung immer aus dem Netz */
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('film1.bin')||u.pathname.endsWith('film3.bin'))return;
  const nav=q.mode==='navigate',v=u.searchParams.get('v'),same=v===V.slice(3)||u.pathname.includes('/fonts/');
  if(!nav&&same){e.respondWith(old(q).then(r=>r||fetch(q).then(r=>put(q,r))));return}
  if(nav){const n=fetch(q,{cache:'no-cache'});n.catch(()=>{});e.respondWith(tmo(n,4000).then(good).then(r=>put(q,r)).catch(()=>caches.open(V).then(c=>c.match('index.html')).then(r=>r||n)));return}
  if(v){const m=fetch(q);m.catch(()=>{});e.respondWith(m.then(good).then(r=>put(q,r)).catch(()=>caches.match(q).then(r=>r||m)));return}
  const n=fetch(q,{});n.catch(()=>{});const img=/\.(jpg|jpeg|png|webp|svg)$/.test(u.pathname);
  e.respondWith((img?tmo(n,6000):n).then(good).then(r=>put(q,r)).catch(()=>old(q).then(r=>r||n)))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Trungu Familjar',{body:d.body||'',tag:d.tag||'tf',renotify:true,icon:'art/icon-192.png',badge:'art/icon-192.png',data:{url:d.url||'#admini'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const h=(e.notification.data&&e.notification.data.url)||'#admini';const u=new URL('./'+h,self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.indexOf(self.registration.scope)===0&&'focus' in c){c.postMessage({tf:'go',url:h});return c.focus()}}return clients.openWindow(u)}))});

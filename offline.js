/* Trungu Familjar – «Për familjen»: eine einzige HTML-Datei zum Anschauen, ohne Konto und ohne Internet.
   Enthält Baum, Bild-Studio und Buch. Telefonnummern fehlen, bei lebenden Personen steht nur das Geburtsjahr. */
{
'use strict';
const TF=window.TF;const {S,P,t,esc,ico}=TF;
const TXT=['fonts.css','app.css','views.css','theme.css','i18n.js','i18n_x.js','convert.js','app.js','kunst.js','relief.js','studio.js','booktext.js','book.js','extra.js','fixes.js','send.js','offline.js'];
const BIN=['art/poster_oak.jpg','art/tree_gold_hero.jpg','art/poster_gold.jpg','art/poster_ink.jpg','art/poster_aquarel.jpg','art/thumb_oak.jpg','art/thumb_gold.jpg','art/thumb_ink.jpg','art/thumb_aquarel.jpg','art/adler.webp','art/tuchr.jpg','art/tuchb.jpg','art/tuchg.jpg','art/thumb_adler.jpg','art/wm_ink.png','art/cover_oak.jpg','art/cover_gold.jpg','art/halil_color.jpg','art/halil_sepia.jpg','art/jeton.jpg',
  'fonts/CormorantGaramond_500Medium.sub.ttf','fonts/CormorantGaramond_700Bold.sub.ttf','fonts/CormorantGaramond_500Medium_Italic.sub.ttf','fonts/Inter_400Regular.sub.ttf','fonts/Inter_600SemiBold.sub.ttf','vendor/jspdf.umd.min.js','vendor/three.min.js','art/map_world.jpg','art/map_eu.jpg','art/map_loc.jpg'];
const toData=async u=>{let r=null;for(let i=0;i<3;i++){try{r=await fetch(u);if(r.ok||r.status<500)break}catch(e){r=null}await new Promise(ok=>setTimeout(ok,400*(i+1)))}if(!r||r.status>=500)throw new Error('net:'+u);if(!r.ok)throw new Error(u);const b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
const dstr=()=>{const d=new Date();return `${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`};

/* Öffentliche Familien-Version: Kinder unter 18 nur als «Fëmijë» (auch nicht im Hintergrund),
   ganze Daten in Notizen nur mit Jahr. Ohne Jahrgang wird das Alter über die Eltern geschätzt (eher jünger). */
const YR=new Date().getFullYear();
function estYear(p){if(p.by)return +p.by;if(p.bd)return +p.bd.slice(0,4);let c=p,k=0;while(c&&c.p&&S.P.has(c.p)&&k<12){c=S.P.get(c.p);k++;const y=c.by||(c.bd?c.bd.slice(0,4):'');if(y)return +y+28*k}return 0}
/* Kind unter 18: genau, wenn das ganze Datum bekannt ist; sonst erst sichtbar, wenn die Person sicher 18 ist */
const exactAge=bd=>{const n=new Date();let a=n.getFullYear()-(+bd.slice(0,4));const md=String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');if(md<bd.slice(5))a--;return a};
/* ohne jeden Jahrgang (auch nicht bei den Vorfahren): ab Generation 7 wie ein Kind behandeln, bis der Jahrgang eingetragen ist */
const isKid=p=>{if(!TF.alive(p))return false;if(p.bd&&/^\d{4}-\d{2}-\d{2}$/.test(p.bd))return exactAge(p.bd)<18;if(!p.by&&!p.bd&&(((p.um||0)+(p.uf||0))>0||p.sp||p.spId||p.cs==='martuar'||String(p.vm||'').trim()||(TF.kidsOf&&TF.kidsOf(p.id).length)))return false;const y=estYear(p);if(!y){const g=(TF.relG&&TF.relG(p))||(TF.D&&TF.D.gen&&TF.D.gen.get(p.id))||0;return g>=7}return y>=YR-18};
TF.isKidPub=isKid;
const KEEP=['id','p','g','o','ln','sib','um','uf','nok','unk','c'];
const MON='janar|shkurt|mars|prill|maj|qershor|korrik|gusht|shtator|tetor|n[ëe]ntor|dhjetor|januar|jänner|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|january|february|march|may|june|july|october|december';
/* ganze Daten werden zum Jahr, Telefonnummern fallen weg */
const pre=(w,y)=>{const k=String(w||'').trim().toLowerCase();return k==='më'?'në vitin '+y:k==='on'?'in '+y:y};
const yearOnly=t=>String(t||'').replace(/(?:\b(am|on)\s+|(më)\s+)?\b\d{1,2}\s*[.\/]\s*\d{1,2}\s*[.\/]\s*(\d{4})\b/gi,(m,a,b,y)=>pre(a||b,y))
  .replace(new RegExp('(?:\\b(am|on)\\s+|(më)\\s+)?\\b\\d{1,2}(?:\\.|st|nd|rd|th)?\\s*(?:'+MON+')\\s+(\\d{4})\\b','gi'),(m,a,b,y)=>pre(a||b,y))
  .replace(new RegExp('(?:\\b(on)\\s+)?\\b(?:'+MON+')\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b','gi'),(m,a,y)=>pre(a,y))
  .replace(/(?:\+|\b00)\d[\d\s\/().-]{7,}\d|\b0\d{2}[\s\/-]?\d{3}[\s-]?\d{2,3}[\s-]?\d{2,3}\b/g,'').replace(/ {2,}/g,' ').trim();
/* unter «Wer darf was?» versteckt; «s:» davor heisst: nur der Ehepartner dieser Person */
const hideL=()=>window.TF_OFFLINE?(window.TF_DATA&&window.TF_DATA.hide)||[]:window.TF_hideIds||[];
/* steht eine versteckte Person in den Buchtexten, gilt die gekürzte Fassung */
const hideNamed=()=>{const src=String((window.TF_SRC||{})['booktext.js']||'')||(window.TF_OFFLINE&&window.TF_DATA&&window.TF_DATA.gbook?'*':'');if(!src)return false;if(src==='*')return hideL().length>0;return hideL().some(h=>{const s=h.startsWith('s:'),p=S.P.get(s?h.slice(2):h);const n=p?String((s?p.sp:p.n)||'').trim().split(/\s+/)[0]:'';return n.length>=4&&src.includes(n)})};
/* Notizen und Erinnerungen, in denen vielleicht der Name eines Kindes steht */
TF.shareTexts=()=>{const f1=x=>TF.norm(String(x||'').replace(/\s*\(.*?\)\s*/g,' ').trim().split(/\s+/)[0]||'');const kids=new Set();for(const p of S.P.values())if(!p.hid&&isKid(p)){const n=f1(p.n);if(n.length>2)kids.add(n)}const out=[],H=new Set(hideL());
  for(const p of S.P.values()){if(p.hid||H.has(p.id)||isKid(p))continue;const own=new Set([f1(p.n),f1(p.sp),...(Array.isArray(p.spOld)?p.spOld.map(x=>f1(x&&x.n)):[])]);const hit=t=>String(t||'').split(/[^\p{L}]+/u).map(w=>TF.norm(w)).some(w=>w.length>2&&!own.has(w)&&(kids.has(w)||w.length>4&&[...kids].some(k=>k.length>3&&w.startsWith(k)&&w.length-k.length<=2)));
    if(p.nt&&hit(p.nt))out.push({key:p.id+':nt',n:TF.fullName(p),tx:String(p.nt)});if(Array.isArray(p.kujtime))p.kujtime.forEach((k,i)=>{if(k&&hit(k.tx))out.push({key:p.id+':k'+i,n:TF.fullName(p),tx:String(k.tx)})})}return out};
let SKIP=null;
/* Statistik der Familie aus den vollen Daten: nur Summen, kein Name und kein einzelnes Kind.
   Orte, die nur bei Kindern vorkommen, zählen unter «andere». */
function famStats(){const all=[...S.P.values()];const live=all.filter(p=>TF.alive(p));
  const age=p=>{if(p.bd&&/^\d{4}-\d{2}-\d{2}$/.test(p.bd))return exactAge(p.bd);return p.by?YR-(+p.by):null};
  const ages=live.map(age).filter(a=>a!=null&&a>=0&&a<120);
  const G=[[0,17],[18,30],[31,45],[46,60],[61,75],[76,200]].map(([a,b])=>ages.filter(x=>x>=a&&x<=b).length);
  const cnt=f=>{const m=new Map(),adult=new Set();all.forEach(p=>{const v0=String(p[f]||'').trim();const v=f==='res'?v0.split(/\s*[(,]/)[0].trim():v0;if(!v)return;m.set(v,(m.get(v)||0)+1);if(!isKid(p))adult.add(v)});
    let other=0;const out=[];for(const [k,n] of m){if(adult.has(k))out.push([k,n]);else other+=n}out.sort((a,b)=>b[1]-a[1]);return {list:out,other}};
  const pl=cnt('pl'),res=cnt('res');
  /* Geburtsorte pro Generation, nur Summen; Orte, die nur bei Kindern vorkommen, zählen als «andere» */
  const plA=new Set();all.forEach(p=>{const v=String(p.pl||'').replace(/\s*\(.*?\)\s*/g,'').trim();if(v&&!isKid(p))plA.add(v)});const pg=new Map();
  all.forEach(p=>{const v=String(p.pl||'').replace(/\s*\(.*?\)\s*/g,'').trim();if(!v)return;const g=TF.D.gen.get(p.id)||1;const k=plA.has(v)?v:'__other';if(!pg.has(g))pg.set(g,new Map());const m=pg.get(g);m.set(k,(m.get(k)||0)+1)});
  const plGen=[...pg.entries()].sort((a,b)=>a[0]-b[0]).map(([g,m])=>[g,[...m.entries()]]);
  return {groups:G,avg:ages.length?Math.round(ages.reduce((a,b)=>a+b,0)/ages.length):0,nAges:ages.length,kids:all.filter(isKid).length,
    pl:pl.list,plOther:pl.other,plGen,film:TF.filmStats?TF.filmStats(isKid):null,res:res.list,resOther:res.other,plMiss:all.filter(p=>!String(p.pl||'').trim()).length,resMiss:all.filter(p=>!String(p.res||'').trim()).length,living:live.length}}
const LIVE_OK=['id','n','ln','g','p','o','c','sib','um','uf','nok','unk','alv'],DEAD_OK=[...LIVE_OK,'nk','by','dy','dec','pl','res','vm','job'];
/* link: öffentliche Familien-Version; bei Lebenden nur Name und Platz im Baum */
function familyData(full,link){
  const H=new Set(full?[]:hideL()),sk=SKIP||new Set(link||S._offTx?TF.shareTexts().map(x=>x.key):[]);
  const persons=[...S.P.values()].map(p=>{const q={...p};delete q.tel;delete q.ph;delete q.hid;delete q.src;
    if(full)return q;
    if(H.has(p.id)&&!isKid(p)||p.adu){const k={hid:true,adu:true,n:'Anëtar i familjes'};[...KEEP,'alv'].forEach(f=>{if(f!=='ln'&&q[f]!==undefined&&q[f]!=='')k[f]=q[f]});return k}
    if(isKid(p)||p.hid){const k={hid:true,n:'Fëmijë'};KEEP.forEach(f=>{if(q[f]!==undefined&&q[f]!=='')k[f]=q[f]});return k}
    if(H.has(q.p)||H.has(q.mo)||H.has('s:'+q.p))['ft','mt','mo','nt','kujtime'].forEach(f=>delete q[f]);
    if(H.has('s:'+q.id)||q.spId&&H.has(q.spId)){['sp','spId','spOld','spBd','nt','kujtime'].forEach(f=>delete q[f])}
    if(link){const al=TF.alive(p),r={};(al?LIVE_OK:DEAD_OK).forEach(f=>{if(q[f]!==undefined&&q[f]!=='')r[f]=q[f]});if(al)r.alv=1;return r}
    if(TF.alive(q)&&q.bd){if(!q.by)q.by=q.bd.slice(0,4);delete q.bd;q.bdk=true}
    if(q.spBd)q.spBd=String(q.spBd).slice(0,4);if(Array.isArray(q.spOld))q.spOld=q.spOld.map(x=>({n:x.n}));
    if(sk.has(p.id+':nt'))delete q.nt;if(q.nt)q.nt=yearOnly(q.nt);
    if(Array.isArray(q.kujtime))q.kujtime=q.kujtime.filter((k,i)=>!sk.has(p.id+':k'+i)).map(k=>k&&k.tx?{...k,tx:yearOnly(k.tx)}:k);return q});
  const fb=((window.TF_K&&window.TF_K().fb)||[]).map(TF.fbView||(f=>f)).filter(f=>f.pub&&f.ok&&String(f.text||'').trim()).map(f=>({id:f.id,stars:+f.stars||0,text:String(f.text),who:String(f.who||'').trim().split(/\s+/)[0]||'',t:f.t||0,reply:f.reply||'',pub:true,ok:true}));
  const m=S.meta||{};return {persons,...(full?{full:true,hide:hideL()}:{}),...(link?{link:1}:{}),zerat:fb,stats:full?null:famStats(),meta:{ownerMe:m.ownerMe||'',title:m.title||'',village:m.village||'',author:m.author||'',root:m.root||'',wa:m.wa||'',appLink:m.appLink||'',mail:m.mail||'',fams:m.fams||[]}};
}
function shim(date){
  return `window.TF_OFFLINE={date:${JSON.stringify(date)}};
(function(){var RC=window.claude;var F=window.TF_FILES||{};var of=window.fetch.bind(window);function du(d){var i=d.indexOf(','),h=d.slice(5,i),ty=h.split(';')[0],raw=h.indexOf(';base64')>=0?atob(d.slice(i+1)):decodeURIComponent(d.slice(i+1)),u8=new Uint8Array(raw.length);for(var j=0;j<raw.length;j++)u8[j]=raw.charCodeAt(j);return new Response(new Blob([u8],{type:ty}),{status:200,headers:{'Content-Type':ty}})}
window.fetch=function(u,o){var k=typeof u==='string'?u.replace(/^\\.\\//,''):'';if(F[k]){try{return Promise.resolve(du(F[k]))}catch(e){return of(F[k])}}return of(u,o)};
var D=window.TF_DATA;function sn(id,d){return {id:id,exists:!!d,data:function(){return d},metadata:{fromCache:false}}}
var ro=function(){return Promise.reject(new Error('read-only'))};
var db={doc:function(p){var d=p==='meta/info'?D.meta:null;return {onSnapshot:function(cb){setTimeout(function(){cb(sn(p.split('/')[1],d))},0);return function(){}},get:function(){return Promise.resolve(sn(p.split('/')[1],d))},set:ro,update:ro,delete:ro}},
  collection:function(c){return {onSnapshot:function(cb){var docs=c==='persons'?D.persons.map(function(x){return sn(x.id,x)}):c==='zerat'?(D.zerat||[]).map(function(x){return sn(x.id,x)}):[];setTimeout(function(){cb({docs:docs,size:docs.length,metadata:{fromCache:false}})},0);return function(){}}}}};
var dl={save:function(o){var b=o.data instanceof Blob?o.data:new Blob([o.data],{type:o.mimeType||''});
 if(window.TFAndroid){return new Promise(function(res){var r=new FileReader();r.onload=function(){var s=String(r.result);window.TFAndroid.save(String(o.filename),b.type||o.mimeType||'',s.slice(s.indexOf(',')+1));res({status:'saved'})};r.onerror=function(){res({status:'error'})};r.readAsDataURL(b)})}
var R2=(window.claude&&window.claude!==window.TF_SHIM)?window.claude:RC;if(R2&&R2.use&&window.top!==window){return R2.use('downloads').then(function(d){return d?d.save({filename:o.filename,mimeType:b.type||o.mimeType||'',data:b}):Promise.reject(new Error('no downloads'))})}
var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=String(o.filename).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^\\x20-\\x7E]/g,'');document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},5000);return Promise.resolve({status:'saved'})}};
var user={can:function(){return Promise.resolve(false)},canEdit:function(){return Promise.resolve(false)},isOwner:function(){return Promise.resolve(false)}};
window.TF_SHIM={use:function(n){return Promise.resolve(n==='db'?db:n==='downloads'?dl:n==='user'?user:null)}};try{window.claude=window.TF_SHIM}catch(e){}})();`;
}
const js=s=>s.replace(/<\/script/gi,'<\\/script');
const json=o=>JSON.stringify(o).replace(/</g,'\\u003c');

async function buildOffline(progress,opts){opts=opts||{};if(S.shareBusy)await TF.shareIdle();const named=hideNamed();let gb='';if(named){gb=await TF.guestBook();if(!gb&&!opts.full)throw new Error('gbook')}const SRC={...(window.TF_SRC||{}),...(gb&&!opts.full?{'booktext.js':gb}:{})},FL=window.TF_FILES||{};
  const date=dstr();
  progress&&progress(t('off_wait1'));
  const texts=await Promise.all([window.TF_CLOUD?'tpl.html':'index.html',...TXT].map(async u=>{if(SRC[u])return SRC[u];if(u==='fixes.js'&&window.TF_CLOUD)return '';let r;try{r=await fetch(u,{cache:'no-cache'})}catch(e){r=null}if(!r||!r.ok){if(u==='fixes.js')return '';throw new Error(u)}return r.text()}));
  const idx=texts[0];const T={};TXT.forEach((f,i)=>T[f]=texts[i+1]);
  progress&&progress(t('off_wait2'));
  const files={};const woff=[...T['fonts.css'].matchAll(/url\((fonts\/[^)]+)\)/g)].map(m=>m[1]);
  const bad=[];await Promise.all([...new Set([...BIN,...woff])].map(async u=>{try{files[u]=FL[u]&&String(FL[u]).startsWith('data:')?FL[u]:await toData(u)}catch(e){if(String(e&&e.message).startsWith('net:'))bad.push(u)}}));
  /* fehlt etwas wegen des Netzes: keine unvollständige Datei erstellen */
  if(bad.length)throw new Error('missing '+bad.length);
  const fonts=T['fonts.css'].replace(/url\((fonts\/[^)]+)\)/g,(m,u)=>`url(${files[u]||u})`);
  let data;S._offTx=1;try{data=familyData(!!opts.full,!!opts.link)}finally{S._offTx=0}if(opts.full&&gb)data.gbook=gb;const fam=(S.meta.title||'Familja');
  let h=idx;
  h=h.replace(/<title>[^<]*<\/title>/,`<title>Trungu Familjar – ${opts.check?'Kontroll – ':''}${esc(fam)}</title>`);
  h=h.replace(/<meta name="claude:search"[^>]*>/,'');
  h=h.replace('<link rel="stylesheet" href="fonts.css">',()=>`<style>${fonts}</style>`);
  ['app.css','views.css','theme.css'].forEach(f=>{h=h.replace(`<link rel="stylesheet" href="${f}">`,()=>`<style>${T[f]}</style>`)});
  const pre=`<script>${opts.check?'window.TF_CHECK=1;':''}window.TF_FILES=${json(files)};window.TF_DATA=${json(data)};${shim(date)}</script>\n`;
  h=h.replace('<script src="i18n.js"></script>',()=>pre+`<script>${js(T['i18n.js'])}</script>`);
  ['i18n_x.js','convert.js','app.js','kunst.js','relief.js','studio.js','booktext.js','book.js','extra.js','fixes.js','send.js','offline.js'].forEach(f=>{h=h.replace(`<script src="${f}"></script>`,()=>`<script>${js(T[f])}</script>`)});
  const name=`${opts.full?'PRIVAT - ':''}Trungu Familjar - ${fam.replace(/[^\p{L}\p{N} _.-]/gu,'').trim()} - ${date}.html`;
  return {html:h,name,size:h.length,count:data.persons.length};
}
window.TF_buildOffline=buildOffline;
/* «Zum Weitergeben»: Buch oder Bild kurz mit den bereinigten Daten der Familien-Version erzeugen (Kinder ohne Namen, bei Lebenden nur der Jahrgang) */
const shareMap=()=>new Map(familyData(false).persons.map(p=>[p.id,p.hid?{...p,n:TF.kidW(p)}:p]));
/* gekürzte Buchtexte (wie bei den Gästen): online verschlüsselt neben der App, in der privaten Datei dabei */
TF.guestBook=async()=>window.TF_OFFLINE?(window.TF_DATA&&window.TF_DATA.gbook)||'':window.TF_gbook?await window.TF_gbook():'';
const runBook=async src=>{const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=()=>{s.remove();ok()};s.onerror=()=>{s.remove();no(new Error('book'))};document.head.appendChild(s)})}finally{URL.revokeObjectURL(u)}};
TF.withShare=async fn=>{if(S.shareBusy)throw new Error('busy');S.shareBusy=1;const save=S.P,bt=window.TF_BOOKTXT;let m=null;
  try{if(hideNamed()){const g=await TF.guestBook();if(!g)throw new Error('gbook');await runBook(g)}
    m=shareMap();S.P=m;TF.derive();return await fn()}
  finally{window.TF_BOOKTXT=bt;const nu=S.heldP;S.heldP=null;S.shareBusy=0;if(S.P===m||nu){S.P=nu||save;TF.derive()}}};
/* warten, bis die andere Datei fertig ist */
TF.shareIdle=async()=>{if(!S.shareBusy)return;TF.toast(TF.L5('Skedari tjetër ende po krijohet. Kopja vjen vetë pas tij.','Die andere Datei wird noch erstellt. Danach kommt die Sicherung von selbst.','The other file is still being created. The backup follows on its own.'));const t0=Date.now();while(S.shareBusy){if(Date.now()-t0>12e4)throw new Error('busy');await new Promise(r=>setTimeout(r,200))}};
/* das Gleiche ohne Warten: Bild zeichnen und sofort zurück zu den richtigen Daten */
TF.shareNow=fn=>{const save=S.P;S.P=shareMap();TF.derive();try{return fn()}finally{S.P=save;TF.derive()}};
/* Download in der Haupt-App: zwei Wege, damit nicht aus Versehen die Datei mit allen Namen weitergegeben wird */
TF.askShare=()=>window.TF_OFFLINE?!!(window.TF_DATA&&window.TF_DATA.full):!window.TF_CHECK&&(S.canWrite||window.TF_dlMode==='limited');
/* opt.book: drei Wege; vorher Texte zeigen, in denen vielleicht ein Kind steht. opt.noPriv: ohne «Nur für mich» */
TF.shareChoice=(onShare,onPriv,opt)=>{opt=opt||{};if(!TF.askShare()){opt.noPriv?onShare('fam'):onPriv();return}const L=TF.L5;
  const bt=(k,ic,a,b)=>`<button data-sh="${k}" style="min-height:64px">${ico(ic)}<span><b>${esc(a)}</b><small>${esc(b)}</small></span></button>`;
  const go=async k=>{if(k==='0'){onPriv();return}const l=opt.book?TF.shareTexts():[];const run=async skip=>{SKIP=new Set(skip?l.map(x=>x.key):[]);try{await onShare(k)}finally{SKIP=null}};
    if(!l.length){run(false);return}
    TF.dialog({title:l.length===1?L('Në 1 tekst ndoshta është emri i një fëmije','In 1 Text steht vielleicht ein Kind','1 text may name a child'):L(`Në ${l.length} tekste ndoshta është emri i një fëmije`,`In ${l.length} Texten steht vielleicht ein Kind`,`${l.length} texts may name a child`),stack:true,body:l.map(x=>`<div class="kwho"><b>${esc(x.n)}</b><span>${esc(x.tx)}</span></div>`).join(''),actions:[{label:L('Me këto tekste','Mit diesen Texten','With these texts'),kind:'line',fn:()=>{setTimeout(()=>run(false),30);return true}},{label:L('Pa këto tekste','Ohne diese Texte','Without these texts'),fn:()=>{setTimeout(()=>run(true),30);return true}}]})};
  TF.dialog({title:L('Për kë është skedari?','Für wen ist die Datei?','Who is the file for?','Pour qui est le fichier ?','Per chi è il file?'),stack:true,
    body:`<div class="pick">${opt.book?bt('fam','dergo',L('Për familjen','Für die Familie','For the family'),L('Fëmijët pa emër. Te të gjallët: viti i lindjes, vendbanimi dhe profesioni','Kinder ohne Namen. Bei Lebenden: Jahrgang, Wohnort und Beruf','Children without names. For the living: birth year, residence and job'))+bt('open','chat',L('Për të gjithë të tjerët','Für alle anderen','For everyone else'),L('Fëmijët pa emër. Te të gjallët pa vendbanim dhe pa profesion','Kinder ohne Namen. Bei Lebenden ohne Wohnort und Beruf','Children without names. For the living without residence and job')):bt('fam','dergo',L('Për ta dërguar','Zum Weitergeben','To share','Pour partager','Da condividere'),L('Fëmijët pa emër, te të gjallët vetëm viti i lindjes','Kinder ohne Namen, bei Lebenden nur der Jahrgang','Children without names, only the birth year for the living','Enfants sans nom, seulement l’année pour les vivants','Bambini senza nome, per i vivi solo l’anno'))}
      ${opt.noPriv?'':bt('0','user',L('Vetëm për mua','Nur für mich','Only for me','Seulement pour moi','Solo per me'),L('Me të gjithë emrat dhe datat · emri i skedarit me «PRIVAT»','Mit allen Namen und Daten · Dateiname mit «PRIVAT»','With all names and dates · file name with «PRIVAT»','Avec tous les noms et dates · nom de fichier avec « PRIVAT »','Con tutti i nomi e le date · nome del file con «PRIVAT»'))}</div>`,
    onMount:w=>w.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(!b)return;TF.closeDlg();setTimeout(()=>go(b.dataset.sh),60)})})};
TF.openName=n=>n.replace(/(\.[a-z0-9]+)$/i,' - '+TF.L5('për të gjithë','für alle','for everyone')+'$1');
if(window.TF_OFFLINE&&window.TF_DATA&&window.TF_DATA.link){const a0=window.TF_navAllow;window.TF_navAllow=v=>v!=='plotesimi'&&(!a0||a0(v));document.documentElement.dataset.link='1';if(TF.navSync)TF.navSync()}
TF.privName=n=>n.replace(/(\.[a-z0-9]+)$/i,' PRIVAT$1');

/* Karte in den Einstellungen */
if(!window.TF_OFFLINE){
  const orig=TF.RV.cilesimet;
  TF.RV.cilesimet=()=>{const base=orig();if(!S.canWrite||!S.loaded||!S.P.size)return base;
    const L=TF.L5;const card=!window.TF_CLOUD?`<div class="card offc"><div class="offc-t"><span class="offc-i">${ico('chat')}</span><div><h3>${esc(L('Për familjen','Für die Familie','For the family'))}</h3><p class="muted" style="margin-top:6px;max-width:62ch">${esc(L('Dërgo lidhjen: aty familja sheh gjithmonë gjendjen më të re.','Schick den Link: Dort sieht die Familie immer den neusten Stand.','Send the link: there the family always sees the latest data.'))}</p></div></div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px"><button class="btn" data-ivgo>${ico('chat')}${esc(L('Dërgo lidhjen e familjes','Familien-Link teilen','Share the family link'))}</button><button class="btn line sm" id="off_go">${ico('download')}${esc(L('Skedar pa internet','Datei ohne Internet','File without internet'))}</button><span class="muted" id="off_st" style="font-size:14px"></span></div></div>`:`<div class="card offc"><div class="offc-t"><span class="offc-i">${ico('download')}</span><div><h3>${esc(t('off_title'))}</h3><p class="muted" style="margin-top:6px;max-width:62ch">${esc(t('off_text'))}</p></div></div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px"><button class="btn" id="off_go">${ico('download')}${esc(t('off_btn'))}</button><span class="muted" id="off_st" style="font-size:14px"></span></div></div>`;
    return base.replace('<div class="card','\u0000').replace('\u0000',card+'<div class="card')};
  const oa=TF.RV.cilesimet_after;
  TF.RV.cilesimet_after=v=>{oa&&oa(v);const b=v.querySelector('#off_go');if(!b)return;
    v.querySelector('[data-ivgo]')?.addEventListener('click',()=>TF.inviteDlg&&TF.inviteDlg());
    b.onclick=async e0=>{if(!window.TF_CLOUD&&!b._ok){const L=TF.L5;TF.dialog({title:L('Skedar pa internet','Datei ohne Internet','File without internet'),body:`<p>${esc(L('Ky aplikacion mund të ketë gjendje më të vjetër se versioni online. Skedarin më të ri e krijon online.','Diese App kann einen älteren Stand haben als die Online-Version. Die neuste Datei erstellst du online.','This app may have older data than the online version. You create the newest file online.'))}</p>`,actions:[{label:t('cancel'),kind:'line'},{label:L('Krijoje gjithsesi','Trotzdem erstellen','Create anyway'),fn:()=>{b._ok=1;setTimeout(()=>b.click(),80)}}]});return}
      b._ok=0;const st=v.querySelector('#off_st');b.disabled=true;
      try{const r=await buildOffline(m=>{st.textContent=m});st.textContent=t('off_done',r.count,(r.size/1048576).toFixed(1));
        await TF.saveFile(r.name,new Blob([r.html],{type:'text/html'}));TF.confetti()}
      catch(e){st.textContent=t('off_fail')}b.disabled=false}};
}
}

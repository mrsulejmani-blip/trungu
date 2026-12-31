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
const yearOnly=t=>String(t||'').replace(/(më\s+)?\b\d{1,2}\s*[.\/]\s*\d{1,2}\s*[.\/]\s*(\d{4})\b/g,(m,me,y)=>me?'në vitin '+y:y);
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
function familyData(full){
  const persons=[...S.P.values()].map(p=>{const q={...p};delete q.tel;delete q.ph;delete q.hid;delete q.src;
    if(!full&&isKid(p)){const k={hid:true,n:'Fëmijë'};KEEP.forEach(f=>{if(q[f]!==undefined&&q[f]!=='')k[f]=q[f]});return k}
    if(!full&&TF.alive(q)&&q.bd){if(!q.by)q.by=q.bd.slice(0,4);delete q.bd;q.bdk=true}
    if(q.spBd){if(!full)q.spBd=String(q.spBd).slice(0,4)}if(!full&&Array.isArray(q.spOld))q.spOld=q.spOld.map(x=>({n:x.n}));
    if(!full&&q.nt)q.nt=yearOnly(q.nt);return q});
  const fb=((window.TF_K&&window.TF_K().fb)||[]).map(TF.fbView||(f=>f)).filter(f=>f.pub&&f.ok&&String(f.text||'').trim()).map(f=>({id:f.id,stars:+f.stars||0,text:String(f.text),who:String(f.who||'').trim().split(/\s+/)[0]||'',t:f.t||0,reply:f.reply||'',pub:true,ok:true}));
  const m=S.meta||{};return {persons,...(full?{full:true}:{}),zerat:fb,stats:full?null:famStats(),meta:{ownerMe:m.ownerMe||'',title:m.title||'',village:m.village||'',author:m.author||'',root:m.root||'',wa:m.wa||'',appLink:m.appLink||'',mail:m.mail||'',fams:m.fams||[]}};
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

async function buildOffline(progress,opts){opts=opts||{};const SRC=window.TF_SRC||{},FL=window.TF_FILES||{};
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
  const data=familyData(!!opts.full);const fam=(S.meta.title||'Familja');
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
TF.withShare=async fn=>{if(S.shareBusy)throw new Error('busy');const save=S.P;const m=shareMap();S.P=m;S.shareBusy=1;TF.derive();
  try{return await fn()}finally{S.shareBusy=0;if(S.P===m){S.P=save;TF.derive()}}};
/* das Gleiche ohne Warten: Bild zeichnen und sofort zurück zu den richtigen Daten */
TF.shareNow=fn=>{const save=S.P;S.P=shareMap();TF.derive();try{return fn()}finally{S.P=save;TF.derive()}};
/* Download in der Haupt-App: zwei Wege, damit nicht aus Versehen die Datei mit allen Namen weitergegeben wird */
TF.askShare=()=>!window.TF_OFFLINE&&!window.TF_CHECK&&(S.canWrite||window.TF_dlMode==='limited');
TF.shareChoice=(onShare,onPriv)=>{if(!TF.askShare()){onPriv();return}
  TF.dialog({title:TF.L5('Për kë është skedari?','Für wen ist die Datei?','Who is the file for?','Pour qui est le fichier ?','Per chi è il file?'),stack:true,
    body:`<div class="pick"><button data-sh="1" style="min-height:64px">${ico('dergo')}<span><b>${esc(TF.L5('Për ta dërguar','Zum Weitergeben','To share','Pour partager','Da condividere'))}</b><small>${esc(TF.L5('Fëmijët pa emër, te të gjallët vetëm viti i lindjes','Kinder ohne Namen, bei Lebenden nur der Jahrgang','Children without names, only the birth year for the living','Enfants sans nom, seulement l’année pour les vivants','Bambini senza nome, per i vivi solo l’anno'))}</small></span></button>
      <button data-sh="0" style="min-height:64px">${ico('user')}<span><b>${esc(TF.L5('Vetëm për mua','Nur für mich','Only for me','Seulement pour moi','Solo per me'))}</b><small>${esc(TF.L5('Me të gjithë emrat dhe datat · emri i skedarit me «PRIVAT»','Mit allen Namen und Daten · Dateiname mit «PRIVAT»','With all names and dates · file name with «PRIVAT»','Avec tous les noms et dates · nom de fichier avec « PRIVAT »','Con tutti i nomi e le date · nome del file con «PRIVAT»'))}</small></span></button></div>`,
    onMount:w=>w.addEventListener('click',e=>{const b=e.target.closest('[data-sh]');if(!b)return;TF.closeDlg();setTimeout(()=>b.dataset.sh==='1'?onShare():onPriv(),30)})})};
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

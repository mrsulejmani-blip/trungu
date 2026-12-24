/* Trungu Familjar – App-Logik. Daten: db-Sammlung "persons" (ein Dokument pro Person) und "meta/info". */
{
'use strict';
const T=window.TF_T, KIN=window.TF_KIN;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('tf.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('tf.'+k,JSON.stringify(v))}catch(e){}}};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* Türkisch nur im Prüf-Link: Wörterbuch tr.js nach dem deutschen Text; Zahlen werden zu #, der Vorname des Admins zu {A}; fehlt etwas, kommt Albanisch */
const TRM=window.TF_TRMISS=window.TF_TRMISS||new Set();
const TRMON={Januar:'Ocak',Februar:'Şubat',März:'Mart',April:'Nisan',Mai:'Mayıs',Juni:'Haziran',Juli:'Temmuz',August:'Ağustos',September:'Eylül',Oktober:'Ekim',November:'Kasım',Dezember:'Aralık'};
let TRWC=null;const trEsc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function trX(de,sq){const D=window.TF_TR||{};if(de==null)return sq;const s=String(de);const A=String((window.TF&&window.TF.S&&window.TF.S.meta&&window.TF.S.meta.author)||'').trim().split(/\s+/)[0];
  const fin=r=>{if(A)r=r.split('{A}').join(A);return r.replace(/\b(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\b/g,m=>TRMON[m])};
  if(D[s]!=null)return fin(D[s]);const nums=[];let k=s.replace(/\d+/g,m=>{nums.push(m);return '#'});if(A&&A.length>2)k=k.split(A).join('{A}');
  if(D[k]!=null){let i=0;return fin(D[k].replace(/#/g,()=>nums[i++]??''))}
  if(!TRWC)TRWC=Object.keys(D).filter(x=>x.includes('*')).map(x=>[x,D[x]]);
  for(const [key,tr] of TRWC){const re=new RegExp('^'+trEsc(key).replace(/\\\*/g,'(.+?)').replace(/#/g,'(\\d+)').split(trEsc('{A}')).join(A?trEsc(A):'\\S+')+'$');const m=s.match(re);
    if(m){let i=1;return fin(tr.replace(/[*#]/g,()=>m[i++]??''))}}
  TRM.add(k);return sq??de}
const L5=(...a)=>lang==='tr'?trX(a[1],a[0]):a[LI[lang]]??a[1];const LANGS=['sq','de','en','fr','it','tr'],LSEL=window.TF_CHECK?['sq','tr','de','en']:['sq','de','en'],LI={sq:0,de:1,en:2,fr:3,it:4,tr:5},LNAME={sq:'Shqip',de:'Deutsch',en:'English',fr:'Français',it:'Italiano',tr:'Türkçe'},LOC={sq:'sq-AL',de:'de-CH',en:'en-GB',fr:'fr-CH',it:'it-CH',tr:'tr-TR'};
/* erster Besuch: Sprache des Handys, wenn sie eine der fünf ist; eine eigene Wahl bleibt immer */
const navLang=()=>{try{for(const l of (navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''])){const c=String(l||'').slice(0,2).toLowerCase();if(LSEL.includes(c))return c}}catch(e){}return 'sq'};
let lang=(()=>{const v=LS.get('lang',null);return LSEL.includes(v)?v:navLang()})();
const PL1={n_people:0,desc:0,delHas:1,fb_avg:1};
const t=(k,...a)=>{if(k in PL1&&+a[PL1[k]]===1&&T[k+'_1'])k=k+'_1';const e=T[k];let s=e?(lang==='tr'?trX(e[1],e[0]):e[LI[lang]]??(lang==='sq'?e[0]:e[2]??e[1])):k;a.forEach((v,i)=>{s=s.split('{'+i+'}').join(v)});return s};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Symbole ---------- */
/* Prüf-Link: «Deine Vorschläge» mit Stand, nur was dieses Gerät gesendet hat */
function chkMineHTML(){const a=(window.TF_chkMine?window.TF_chkMine():[]).slice(0,30);if(!a.length)return'';const st=window.TF_CHKST||{};
  const row=x=>{const s=st[x.id]||{};const p=x.p&&P(x.p);const who=p?fullName(p):'';
    const what=x.k==='fb'?L5('Përshtypje','Eindruck','Feedback'):x.fx?L5('Korrigjim për ','Korrektur für ','Correction for ')+who:L5('Person i ri: ','Neue Person: ','New person: ')+x.n+(who?' · '+who:'');
    const [cl,tx]=s.st==='ok'?['ok',x.k==='fb'?L5('U lexua ✓','Gelesen ✓','Read ✓'):L5('U mor ✓','Übernommen ✓','Accepted ✓')]:s.st==='no'?['no',L5('Nuk u mor','Nicht übernommen','Not accepted')]:window.TF_CHKOK?['wait',L5('Pret','Wartet','Waiting')]:['ok',L5('U dërgua ✓','Gesendet ✓','Sent ✓')];
    return `<li><span class="cm-w">${esc(what)}</span><span class="cm-s ${cl}">${esc(tx)}</span>${s.reply?`<span class="cm-r">${esc(s.reply)}</span>`:''}</li>`};
  return `<section class="chkmine"><h3>${esc(L5('Dërgesat e tua','Deine Vorschläge','Your suggestions'))}</h3><p class="muted">${esc(L5('Vetëm ato që dërgove nga ky telefon.','Nur was du von diesem Gerät gesendet hast.','Only what you sent from this device.'))}</p><ul>${a.map(row).join('')}</ul></section>`}
const IC={
  kuizi:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.7-2.5 2.1-2.5 3.6"/><path d="M12 17.2v.1"/>',
  udhetimi:'<path d="M5 19c2-6 5-9 9-11"/><path d="m12 6 3 1.5L13.5 10"/><circle cx="5" cy="19" r="2"/><circle cx="18" cy="6" r="2.5"/>',
  admini:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  llogaria:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H4"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  filter:'<path d="M3 5h18l-7 8.5V19l-4 2v-7.5Z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  textsize:'<path d="M3 19 8.5 5h1L15 19M5 14h8"/><path d="M15.5 19 18.5 11h.5l3 8M16.5 16.5h4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',
  chevl:'<path d="m15 6-6 6 6 6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  auto:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/>',
  dergo:'<path d="M21 3 10 14"/><path d="M21 3 14.5 21l-4-7.5L3 9.5Z"/>',
  importo:'<path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M4 13l2.5-8h11L20 13v6H4Z"/><path d="M12 4v7m-3-3 3 3 3-3"/>',
  rings:'<circle cx="9" cy="13.5" r="5.2"/><circle cx="15" cy="13.5" r="5.2"/><path d="M10.5 5.2 12 3.6l1.5 1.6L12 6.8z"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  ballina:'<path d="M4 11 12 4l8 7v9H4z"/><path d="m12 11.5 2.3 2.3-2.3 2.3-2.3-2.3z"/>',
  pema:'<circle cx="12" cy="5" r="2.2"/><circle cx="5.5" cy="18.5" r="2.2"/><circle cx="12" cy="18.5" r="2.2"/><circle cx="18.5" cy="18.5" r="2.2"/><path d="M12 7.2v9.1M12 11.5H5.5v4.8M12 11.5h6.5v4.8"/>',
  anetaret:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.6 6-5.6s5.4 2 6 5.6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.2 14.4c2.5 0 4.3 1.7 4.8 4.6"/>',
  lidhja:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  plotesimi:'<path d="M4 6h9M4 12h7M4 18h6"/><path d="m14 16 2.5 2.5L21 13"/>',
  datat:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  statistika:'<path d="M4 20V11M10 20V4M16 20v-7M3 20h18"/>',
  cilesimet:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
  more:'<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  child:'<circle cx="12" cy="6" r="2.5"/><path d="M12 8.5V14M7 20l5-6 5 6"/><path d="M18 3v4M16 5h4"/>',
  locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  swap:'<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>', chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', download:'<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
  upload:'<path d="M12 16V5M7 10l5-5 5 5M4 20h16"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', zin:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/>',
  zout:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>', star:'<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3.1-5.4 3.1 1.2-6L3.3 9.3l6.1-.7z"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', expand:'<path d="M12 4v16M4 12h16"/><rect x="3" y="3" width="18" height="18" rx="4"/>', collapse:'<path d="M7 12h10"/><rect x="3" y="3" width="18" height="18" rx="4"/>',
  posteri:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="m3.5 16 5-5 4 4 3-3 5 5"/><circle cx="15.5" cy="8.5" r="1.6"/>',
  libri:'<path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z"/><path d="M12 5.5V19"/>',
  kontribute:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v5M9.5 11.5h5"/>',
  rreth:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.4"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', image:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/>'
};
const ico=(n,c='ico')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;

/* ---------- Zustand ---------- */
const S={meSp:LS.get('meSp',false),dir:LS.get('dir','side'),fam:LS.get('fam','all'),alive:LS.get('alive',false),colorBy:LS.get('colorBy','br'),sunTpl:LS.get('sunTpl','sonnenrad'),spouses:LS.get('spouses',true),P:new Map(),meta:{title:'',root:''},me:LS.get('me',''),view:'ballina',collapsed:new Set(LS.get('col',[])),depth:LS.get('depth',0),mode:LS.get('mode','deg'),
  sun:'',relA:'',relB:'',sel:'',open:'',stack:[],loaded:false,canWrite:true,db:null,assets:null,dl:null,offline:false,tf:null,
  F:{g:'',open:false,gen:'',br:'',sort:'az',q:'',life:''},draft:null,firstAnim:true,start:LS.get('start','')};
try{S.fixQ=(LS.get('fixQ',[])||[]).filter(x=>x&&x.id&&x.f)}catch(e){S.fixQ=[]}
let D={kids:new Map(),roots:[],top:[],co:new Map(),coOf:new Map(),ep:new Map(),root:'',split:'',gen:new Map(),br:new Map(),brs:[],size:new Map(),maxGen:0,issues:{unnamed:[],unk:[],gender:[],spouse:[]},open:0,pct:0};
const P=id=>S.P.get(id);

function derive(){
  const kids=new Map();
  for(const p of S.P.values()) if(p.p&&S.P.has(p.p)&&p.p!==p.id){if(!kids.has(p.p))kids.set(p.p,[]);kids.get(p.p).push(p.id)}
  const cmp=(a,b)=>((P(a).o||0)-(P(b).o||0))||String(P(a).n).localeCompare(String(P(b).n));
  const ep=new Map(),co=new Map(),coOf=new Map();
  for(const p of S.P.values()){if(p.p&&S.P.has(p.p)&&p.p!==p.id)continue;const s=p.sib&&S.P.get(p.sib);if(!s||s.id===p.id)continue;
    if(s.p&&S.P.has(s.p)&&s.p!==s.id){ep.set(p.id,s.p);if(!kids.has(s.p))kids.set(s.p,[]);kids.get(s.p).push(p.id)}
    else if(p.id!==S.meta.root&&!coOf.has(s.id)&&(!s.sib||s.sib===p.id||!S.P.has(s.sib))){if(!co.has(s.id))co.set(s.id,[]);co.get(s.id).push(p.id);coOf.set(p.id,s.id)}}
  for(const a of kids.values()) a.sort(cmp);
  const size=new Map(), gen=new Map(), seen=new Set();
  const walk=(id,g)=>{ if(seen.has(id)) return 0; seen.add(id); gen.set(id,g); let n=0; for(const k of kids.get(id)||[]) n+=1+walk(k,g+1); size.set(id,n); return n; };
  let roots=[...S.P.values()].filter(p=>(!p.p||!S.P.has(p.p)||p.p===p.id)&&!ep.has(p.id)&&!coOf.has(p.id)).map(p=>p.id);
  roots.forEach(r=>walk(r,1));
  for(const [s,xs] of co) xs.forEach(x=>walk(x,gen.get(s)||1));
  for(const p of S.P.values()) if(!seen.has(p.id)){roots.push(p.id);walk(p.id,1)} // Kreise abfangen
  roots.sort((a,b)=>(size.get(b)||0)-(size.get(a)||0));
  let fam=LS.get('famRoot','');{const old=LS.get('fam','');if(!fam&&old&&old!=='all'&&roots.includes(old)){fam=old;LS.set('famRoot',old);LS.set('fam','all');S.fam='all'}}let root=fam&&roots.includes(fam)?fam:S.meta.root&&roots.includes(S.meta.root)?S.meta.root:roots[0]||'';
  roots=[root,...roots.filter(r=>r!==root)].filter(Boolean);
  const top=roots.flatMap(r=>[r,...(co.get(r)||[])]);
  let split=root; while(split&&(kids.get(split)||[]).length===1) split=kids.get(split)[0];
  const brs=split?(kids.get(split)||[]):[]; const br=new Map();
  brs.forEach((b,i)=>{const m=id=>{br.set(id,i);(kids.get(id)||[]).forEach(m)};m(b)});
  const issues={unnamed:[],unk:[],gender:[],spouse:[]};
  for(const p of S.P.values()){ if((p.um||0)+(p.uf||0)>0) issues.unnamed.push(p.id); if(p.unk) issues.unk.push(p.id); if(!p.g) issues.gender.push(p.id); if(!spouseOf(p)&&!p.spx&&(p.cs==='martuar'||(p.cs!=='beqar'&&(gen.get(p.id)||0)>=4&&(kids.get(p.id)||[]).length&&!(kids.get(p.id)||[]).some(k=>{const c=S.P.get(k)||{};return p.g==='f'?String(c.ft||'').trim():(String(c.mt||'').trim()||c.mo)})))) issues.spouse.push(p.id); }
  const byGen=(a,b)=>(gen.get(a)-gen.get(b))||String(P(a).n).localeCompare(String(P(b).n));
  Object.values(issues).forEach(a=>a.sort(byGen));
  const bad=new Set([...issues.unnamed,...issues.unk,...issues.gender,...issues.spouse]);
  const tot=S.P.size;
  D={kids,roots,top,co,coOf,ep,root,split,gen,br,brs,size,maxGen:Math.max(0,...gen.values()),issues,open:issues.unnamed.length+issues.unk.length+issues.gender.length+issues.spouse.length,pct:tot?Math.round((tot-bad.size)/tot*100):0};
}
const kidsOf=id=>D.kids.get(id)||[];
const epOf=id=>{const p=P(id);return p&&p.p&&S.P.has(p.p)&&p.p!==id?p.p:(D.ep&&D.ep.get(id))||''};
const chain=id=>{const a=[];let c=id;const s=new Set();while(c&&S.P.has(c)&&!s.has(c)){a.push(c);s.add(c);c=epOf(c)}return a};
/* Blutsverwandte: gemeinsamer Vorfahre in der Baumlinie, oder die Stammväter sind Geschwister. Gibt [id, sindGeschwister] oder null */
function commonAnc(a,b){if(!a||!b||!S.P.has(a)||!S.P.has(b))return null;if(a===b)return [a,false];const A=chain(a),B=chain(b),As=new Set(A);for(const x of B)if(As.has(x))return [x,false];
  const ra=A[A.length-1],rb=B[B.length-1];if(ra&&rb&&coGroup(ra).includes(rb))return [ra,true];return null}
/* Ehepartner-Name, der wie ein Mitglied heisst: Mitglieder, deren Vor- und Nachname vorne im Text stehen */
function spMatches(txt,selfId){const w=norm(String(txt||'').replace(/\(.*?\)/g,' ')).split(/[\s\-–,]+/).filter(Boolean);if(w.length<2)return [];
  return [...S.P.values()].filter(q=>{if(q.id===selfId)return false;const m=norm([q.n,q.ln].filter(Boolean).join(' ')).split(/[\s\-–]+/).filter(Boolean);return m.length>=2&&m.every((x,i)=>w[i]===x)})}
/* «angeheiratet»: Ehepartner von ausserhalb, nur als Name eingetragen */
const inLaw=p=>{const f=p&&p.g==='f';return L5('nga jashtë fisit','angeheiratet','by marriage','par alliance',f?'acquisito':'acquisita')};
/* verbundener Ehepartner (auch wenn nur die andere Person auf diese verweist) */
const spMember=p=>{if(!p)return '';if(p.spId&&P(p.spId))return p.spId;for(const q of S.P.values())if(q.spId===p.id)return q.id;return ''};
/* Vater zeigen, wenn der Baum-Elternteil die Mutter ist */
const fatherTxt=p=>{const par=P(epOf(p.id));return par&&par.g==='f'&&p.ft?' · '+L5('babai','Vater','father','père','padre')+' '+p.ft:''};
const descOf=id=>{const a=[];const w=x=>kidsOf(x).forEach(k=>{a.push(k);w(k)});w(id);return a};
const gOf=id=>(P(id)||{}).g||'';
function coGroup(id){if(!D.co)return [];const k=D.co.has(id)?id:D.coOf&&D.coOf.get(id);return k?[k,...(D.co.get(k)||[])]:[]}
function siblings(id){const p=P(id);if(!p)return [];const pp=epOf(id);if(pp)return kidsOf(pp).filter(x=>x!==id);return coGroup(id).filter(x=>x!==id)}
/* Onkel/Tanten (Geschwister des Elternteils) und Cousins/Cousinen (deren Kinder) */
function unclesOf(id){const pp=epOf(id);return pp?siblings(pp):[]}
function cousinsOf(id){return unclesOf(id).flatMap(u=>kidsOf(u))}
function initials(n){const w=String(n||'?').trim().split(/\s+/);return (w[0][0]+(w[1]?w[1][0]:'')).toUpperCase()}
/* Platzhalter-Zeichnung (keine Gesichtszüge), fest aus der Kennung berechnet */
function avDraw(id,p,kid){let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;const pick=a=>a[(h=(h*1103515245+12345)>>>0)%a.length];
  const skin=pick(['#f1c8a5','#e6b48f','#d9a07a','#c98d66','#f3d2b6']),hair=pick(['#2b1d16','#4a2f22','#6b4630','#1d1a18','#8a6a4d']),cloth=pick(['#7a1424','#2f5d62','#5a4a8a','#9a6b2f','#3d6b3f','#8a3e5c','#355c8a']);
  const old=!kid&&p&&(p.dy||p.dd||(p.by&&new Date().getFullYear()-(+p.by)>65));const hr=old?pick(['#bdb6ae','#d8d2ca','#9e978f']):hair;const f=p&&p.g==='f';const r=kid?15:17;const cy=kid?40:37;
  const hairEl=f?`<path d="M${50-r-4} ${cy+4}C${50-r-6} ${cy-r-8} ${50+r+6} ${cy-r-8} ${50+r+4} ${cy+4}L${50+r+6} ${cy+r+14}L${50-r-6} ${cy+r+14}Z" fill="${hr}"/>`:`<path d="M${50-r-1} ${cy-2}C${50-r} ${cy-r-6} ${50+r} ${cy-r-6} ${50+r+1} ${cy-2}C${50+r-4} ${cy-r+3} ${50-r+4} ${cy-r+3} ${50-r-1} ${cy-2}Z" fill="${hr}"/>`;
  return `<svg class="avsvg" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${pick(['#f6efe2','#efe6f3','#e6f0ee','#f3ece0','#eaeef6'])}"/>${f?hairEl:''}<path d="M${kid?24:18} 100C${kid?24:18} ${kid?72:70} ${kid?36:34} ${kid?62:60} 50 ${kid?62:60}S${kid?76:82} ${kid?72:70} ${kid?76:82} 100Z" fill="${cloth}"/><rect x="${50-5}" y="${cy+r-4}" width="10" height="10" fill="${skin}"/><circle cx="50" cy="${cy}" r="${r}" fill="${skin}"/>${f?'':hairEl}</svg>`}
window.TF_avDraw=avDraw;
function av(id,size){const p=P(id)||{};const c=p.g==='f'?'f':p.g==='m'?'':'u';const s=size?` style="--s:${size}px"`:'';
  if((size||46)>=40&&!p.ph)return `<span class="av ${c} drw"${s} title="${esc(L5('Vizatim, jo foto','Zeichnung, kein Foto','Drawing, not a photo'))}">${avDraw(id,p,p.hid||isMinor(p))}</span>`;
  return `<span class="av ${c}"${s}>${esc(initials(p.n))}${p.ph&&!p.hid?`<img src="/_blob/${encodeURIComponent(p.ph)}" alt="" loading="lazy" onerror="this.remove()">`:''}</span>`}
function years(p){if(!p)return '';const b=p.bd?p.bd.slice(0,4):p.by,d=p.dd?p.dd.slice(0,4):p.dy;if(b&&d)return b+'–'+d;if(p.dec&&!d)return b?b+'–?':'';if(b)return ({sq:'l. ',de:'geb. ',en:'b. ',fr:p.g==='f'?'née en ':p.g==='m'?'né en ':'né(e) en ',it:'n. '}[lang]||'')+b;if(d)return ({sq:'v. ',de:'gest. ',en:'d. ',fr:'déc. ',it:'m. '}[lang]||'')+d;return ''}
function subline(id){const p=P(id);const a=[];if(p.nk)a.push('«'+p.nk+'»');const y=years(p);if(y)a.push(y);return a.join(' · ')}
function parentName(id){const pp=epOf(id);return pp&&P(pp)?P(pp).n:''}
const fullName=p=>p?tidy([p.n,p.ln].filter(Boolean).join(' ')):'';
/* Ehepartner: verknüpfte Person, sonst der eingetragene Name, sonst wer auf diese Person verweist */
const spouseOf=p=>{if(!p)return'';if(p.spId&&P(p.spId))return fullName(P(p.spId));const s=tidy(p.sp);if(s)return s;for(const q of S.P.values())if(q.spId===p.id)return fullName(q);return ''};
const spouseFirst=p=>{const s=spouseOf(p);return s?s.split(/[\s\-–]+/).filter(Boolean)[0]||'':''};
const spouseShort=p=>{const s=spouseOf(p);return s?s.split(/\s+-\s+|\s+–\s+/)[0].trim():''};
const tidy=s=>String(s||'').replace(/\(\s+/g,'(').replace(/\s+\)/g,')').replace(/^(\S+)\s+[-–]\s+(\S+\s+\S.*)$/,'$1 ($2)').replace(/\s+[-–]\s+(\S+)(?=\s*(\(|$))/,'-$1').replace(/\s{2,}/g,' ').trim();
const gw=w=>/[iu]$/i.test(w)?w+'t':/a$/i.test(w)?w.slice(0,-1)+'ës':/[eë]$/i.test(w)?w+'s':/[bcçdfghjklmnpqrstvxz]$/i.test(w)?w+'it':w;
const genit=s=>{s=tidy(s);if(!s)return '';const m=s.match(/^(.*?)(\s*\([^)]*\))?$/);const core=m[1],tail=m[2]||'';const k=core.match(/^(.*?)([^\s-]+)$/);return k?k[1]+gw(k[2])+tail:s};
const PL={de:{'Kumanovë':'Kumanovo','Zvicër':'Schweiz','Zvicerr':'Schweiz','Gjermani':'Deutschland','Turqi':'Türkei','Austri':'Österreich','Itali':'Italien','Francë':'Frankreich','Suedi':'Schweden','Belgjikë':'Belgien','Shqipëri':'Albanien','Kosovë':'Kosovo','Cyrih':'Zürich'},
  en:{'Kumanovë':'Kumanovo','Zvicër':'Switzerland','Zvicerr':'Switzerland','Gjermani':'Germany','Turqi':'Turkey','Austri':'Austria','Itali':'Italy','Francë':'France','Suedi':'Sweden','Belgjikë':'Belgium','Shqipëri':'Albania','Kosovë':'Kosovo','Cyrih':'Zurich','Zürich':'Zurich'},
  fr:{'Kumanovë':'Kumanovo','Zvicër':'Suisse','Zvicerr':'Suisse','Gjermani':'Allemagne','Turqi':'Turquie','Austri':'Autriche','Itali':'Italie','Francë':'France','Suedi':'Suède','Belgjikë':'Belgique','Shqipëri':'Albanie','Kosovë':'Kosovo','Cyrih':'Zurich','Zürich':'Zurich'},
  it:{'Kumanovë':'Kumanovo','Zvicër':'Svizzera','Zvicerr':'Svizzera','Gjermani':'Germania','Turqi':'Turchia','Austri':'Austria','Itali':'Italia','Francë':'Francia','Suedi':'Svezia','Belgjikë':'Belgio','Shqipëri':'Albania','Kosovë':'Kosovo','Cyrih':'Zurigo','Zürich':'Zurigo'},
  sq:{'Zürich':'Cyrih'}};
const place=s=>{s=tidy(s);const m=PL[lang];return m&&m[s]||s};
/* Französisch: «de» vor Vokal wird «d'» (Fils d'Emrush) */
const frEl=s=>lang==='fr'?String(s).replace(/\b([Dd])e (?=[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜaeiouyàâäéèêëîïôöùûü])/g,"$1'"):s;
/* Notizen und Beruf in der gewählten Sprache; die albanischen Daten bleiben gleich */
const TRX={'E shkuar në Turqi':['In die Türkei gezogen','Moved to Turkey','Partie en Turquie','Andata in Turchia'],'I shkuar në Turqi':['In die Türkei gezogen','Moved to Turkey','Parti en Turquie','Andato in Turchia'],
  'Studente e mjekësisë':['Medizinstudentin','Medical student','Étudiante en médecine','Studentessa di medicina'],'Student i mjekësisë':['Medizinstudent','Medical student','Étudiant en médecine','Studente di medicina']};
const MON5={de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],fr:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],it:['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre']};
const dLong=(d,m,y)=>{const M=(MON5[lang]||[])[m-1];if(!M)return `${d}.${String(m).padStart(2,'0')}.${y}`;return lang==='de'?`${d}. ${M} ${y}`:lang==='en'?`${d} ${M} ${y}`:lang==='fr'?`${d===1?'1er':d} ${M} ${y}`:`${d} ${M} ${y}`};
function trText(s){s=String(s||'');if(lang==='sq'||!s)return s;const i={de:0,en:1,fr:2,it:3}[lang];if(i==null)return s;const k=s.trim();if(TRX[k])return TRX[k][i];
  let e=k.match(/^Lindur rreth vitit (\d{4}) \(vlerësim, jo i dokumentuar\)\.?$/);
  if(e)return [`Geboren um ${e[1]} (geschätzt, nicht belegt)`,`Born around ${e[1]} (estimate, not documented)`,`Né vers ${e[1]} (estimation, non documentée)`,`Nato intorno al ${e[1]} (stima, non documentata)`][i];
  let m=k.match(/^Bashkëshort(ja|i) (.+?), lindur (?:më (\d{1,2})\.(\d{1,2})\.(\d{4})|në vitin (\d{4}))\.?$/);
  if(m){const f=m[1]==='ja';const who=[[f?'Ehefrau':'Ehemann'],[f?'Wife':'Husband'],[f?'Épouse':'Époux'],[f?'Moglie':'Marito']][i][0];const when=m[6]?[`geboren ${m[6]}`,`born in ${m[6]}`,`née en ${m[6]}`.replace('née',f?'née':'né'),`nat${f?'a':'o'} nel ${m[6]}`][i]:[`geboren am ${dLong(+m[3],+m[4],m[5])}`,`born on ${dLong(+m[3],+m[4],m[5])}`,`${f?'née':'né'} le ${dLong(+m[3],+m[4],m[5])}`,`nat${f?'a':'o'} il ${dLong(+m[3],+m[4],m[5])}`][i];return `${who} ${m[2]}, ${when}.`}
  m=k.match(/^(Vëllai|Motra) e? ?i? ?(\S+?)(it|ës|s)?$/);if(m&&/^(Vëllai i |Motra e )/.test(k)){const f=m[1]==='Motra';const n=k.replace(/^(Vëllai i |Motra e )/,'').replace(/(it|ës)$/,'');return frEl([[f?'Schwester von ':'Bruder von '],[f?'Sister of ':'Brother of '],[f?'Sœur de ':'Frère de '],[f?'Sorella di ':'Fratello di ']][i][0]+n)}
  return s}
const fullGen=p=>tidy([p.n,genit(p.ln)].filter(Boolean).join(' '));
/* Lebt noch? Nein bei Todesjahr/-datum, bei «verstorben, Jahr unbekannt» (dec), bei über 105 Jahren
   und bei Vorfahren der Generationen 1 bis 4 ohne jedes Datum */
const genOf=p=>{let g=1,c=p,n=0;while(c&&c.p&&S.P.has(c.p)&&n<40){c=S.P.get(c.p);g++;n++}return g};
/* minderjährig: genau mit ganzem Datum, sonst bis zum sicheren 18. Jahr (Jahrgang ≥ heute − 18) */
const isMinor=p=>{if(!p||!alive(p))return false;if(p.bd&&/^\d{4}-\d{2}-\d{2}$/.test(p.bd)){const n=new Date();let a=n.getFullYear()-(+p.bd.slice(0,4));if((String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'))<p.bd.slice(5))a--;return a<18}return !!p.by&&+p.by>=new Date().getFullYear()-18};
const alive=p=>{if(!p||p.dy||p.dd||p.dec)return false;const b=p.by||(p.bd?p.bd.slice(0,4):'');if(b)return !(new Date().getFullYear()-(+b)>105);return genOf(p)>4};
/* Kind ohne Namen (Familien-Version): Wort in der eingestellten Sprache, Suche findet auch «Fëmijë» */
const kidW=p=>lang==='it'?(p&&p.g==='f'?'Bambina':p&&p.g==='m'?'Bambino':'Bambino/a'):t('kid_hidden');
const kidRelabel=()=>{S.P.forEach(p=>{if(p.hid)p.n=kidW(p)})};
const searchText=p=>norm([p.n,p.nk,p.ln,p.pl,p.res,p.hid?'Fëmijë':''].filter(Boolean).join(' '));
/* Suche: jedes Wort für sich, Reihenfolge, doppelte Leerzeichen und Kommas egal */
const qTok=q=>norm(q).split(/[\s,;()\-–]+/).filter(Boolean);
const qHit=(p,toks,extra)=>{if(!toks.length)return true;const h=searchText(p)+' '+norm(p.n+' '+(p.ln||''))+(extra?' '+norm(extra):'');return toks.every(x=>h.includes(x))};
/* Tippfehler: «Meinst du …?» – ein Buchstabe falsch, q/k, xh/dz/dsch, sh/sch, tsch/ç */
const fzN=w=>norm(w).replace(/dsch/g,'xh').replace(/tsch/g,'c').replace(/sch/g,'sh').replace(/dz/g,'xh').replace(/q/g,'k').replace(/ph/g,'f');
const ed1=(a,b)=>{if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;let i=0,j=0,n=0;
  while(i<la&&j<lb){if(a[i]===b[j]){i++;j++;continue}if(++n>1)return false;if(la>lb)i++;else if(lb>la)j++;else if(a[i+1]===b[j]&&a[i]===b[j+1]){i+=2;j+=2}else{i++;j++}}return n+(la-i)+(lb-j)<=1};
function fuzzyHits(q,max=5){const tk=qTok(q).map(fzN).filter(Boolean);if(!tk.length||tk.every(x=>x.length<3))return [];
  const ok=(x,w)=>w.startsWith(x)||x.length>=3&&(ed1(x,w)||w.length>x.length&&ed1(x,w.slice(0,x.length)));
  const out=[];for(const p of S.P.values()){const ws=[p.n,p.nk,p.ln].filter(Boolean).flatMap(v=>norm(v).split(/[\s\-–]+/)).map(fzN).filter(Boolean);if(tk.every(x=>ws.some(w=>ok(x,w))))out.push(p)}
  return out.sort((a,b)=>D.gen.get(a.id)-D.gen.get(b.id)||a.n.localeCompare(b.n)).slice(0,max)}
/* wo man eine fehlende Person meldet */
const missName=()=>NAV.includes('dergo')?t('nav_dergo'):NAV.includes('kontribute')?t('nav_kontribute'):'';
function missGo(){if(NAV.includes('dergo'))go('dergo');else if(S.canWrite)personForm({parent:''});else if(NAV.includes('kontribute'))go('kontribute')}
const missBtn=()=>(NAV.includes('dergo')||S.canWrite||NAV.includes('kontribute'))?`<button type="button" class="btn line sm" data-miss="1">${ico('plus')}${esc(L5('Dërgo personin që mungon','Fehlende Person melden','Suggest someone to add','Proposer une personne à ajouter','Proponi una persona da aggiungere'))}</button>`:'';
const kidHint=()=>OFF||window.TF_dlMode==='none'?`<p class="kidhint">${esc(L5('Je nën 18 vjeç? Atëherë emri yt nuk shfaqet këtu, për mbrojtjen tënde. Kërko nënën tënde ose babanë tënd.','Bist du unter 18? Zu deinem Schutz steht dein Name dann nicht hier. Such deine Mutter oder deinen Vater.','Are you under 18? Then your name is not shown here, for your protection. Search for your mother or father.','Tu as moins de 18 ans ? Alors ton nom n’apparaît pas ici, pour ta protection. Cherche ta mère ou ton père.','Hai meno di 18 anni? Allora il tuo nome qui non compare, per proteggerti. Cerca tua madre o tuo padre.'))}</p>`:'';
const fuzzyHTML=(q,attr)=>{const f=fuzzyHits(q);return kidHint()+(f.length?`<p class="muted fz-h">${esc(L5('Mos e ke fjalën për:','Meinst du:','Did you mean:','Vouliez-vous dire :','Intendevi:'))}</p><div class="fz-l">${f.map(p=>`<button type="button" class="pchip" ${attr}="${esc(p.id)}">${av(p.id,26)}${esc(fullName(p))}<small class="muted">${esc(parentName(p.id)?' · '+t('child_of',parentName(p.id)):'')}</small></button>`).join('')}</div>`:'')+`<div class="fz-m">${missBtn()}</div>`};
/* «Wer sind wir?»: drei Sätze aus dem Buch für Gäste, die die Familie nicht kennen */
function whoWeAre(){const vil=S.meta.village||'';const fis=String(S.meta.title||'').replace(/^Fisi\s+/i,'').trim();const fams=famsJoin();
  const a=[/shtraz/i.test(vil)?L5(`${vil} është një fshat në malësinë e Kumanovës, në Maqedoninë e Veriut.`,`${vil} ist ein Dorf im Bergland von Kumanovo in Nordmazedonien.`,`${vil} is a village in the highlands of Kumanovo, in North Macedonia.`,`${vil} est un village dans les hauteurs de Kumanovo, en Macédoine du Nord.`,`${vil} è un villaggio sulle montagne di Kumanovo, nella Macedonia del Nord.`):'',
    L5('Një fis përbëhet nga familjet që kanë të njëjtin paraardhës nga ana e babait.','Zu einem Fis gehören alle Familien mit demselben Urahnen in väterlicher Linie.','A fis is a group of families with the same forefather on the father’s side.','Un fis, ce sont les familles qui ont le même ancêtre du côté paternel.','Un fis è l’insieme delle famiglie che hanno lo stesso antenato in linea paterna.'),
    fis?L5(`${fams} janë degë të të njëjtit trung, të Fisit ${fis}.`,`${fams} sind Äste vom selben Stamm, dem Fis ${fis}.`,`${fams} are branches of the same trunk, the ${fis} fis.`,`${fams} sont des branches du même tronc, le fis ${fis}.`,`${fams} sono rami dello stesso tronco, il fis ${fis}.`):L5(`${fams} janë degë të të njëjtit trung.`,`${fams} sind Äste vom selben Stamm.`,`${fams} are branches of the same trunk.`,`${fams} sont des branches du même tronc.`,`${fams} sono rami dello stesso tronco.`)].filter(Boolean);
  dialog({title:L5('Kush jemi ne?','Wer sind wir?','Who are we?','Qui sommes-nous ?','Chi siamo?'),body:a.map(x=>`<p style="margin:0 0 10px;font-size:16px;line-height:1.5">${esc(x)}</p>`).join(''),
    actions:[{label:t('close'),kind:'line'},...(NAV.includes('libri')?[{label:L5('Lexo në libër','Im Buch lesen','Read in the book','Lire dans le livre','Leggi nel libro'),fn:()=>{setTimeout(()=>go('libri'),40);return true}}]:[])]})}
document.addEventListener('click',e=>{if(e.target.closest('.ivcard [data-invite]')&&TF.inviteDlg){TF.inviteDlg();return}if(e.target.closest('#h_who')){whoWeAre();return}const sk=e.target.closest('[data-sendkid]');if(sk&&window.TF&&TF.sendKid){TF.sendKid(sk.dataset.sendkid);return}if(e.target.closest('[data-miss]')){closeDlg();const q=$('#q');if(q){q.value='';$('#drop').hidden=true;$('#srch')?.classList.remove('open')}missGo()}});
/* Treffer nur über den Namen des Ehepartners (nicht für Gäste: sie sehen keine Ehepartner) */
const spHit=(p,toks)=>!!(toks.length&&p.sp&&window.TF_dlMode!=='none'&&toks.every(x=>norm(p.sp).includes(x)));
const spHint=p=>(p.g==='f'?L5('Bashkëshorti','Ehemann','Husband','Mari','Marito'):L5('Bashkëshortja','Ehefrau','Wife','Épouse','Moglie'))+' ('+inLaw(p)+'): '+p.sp;
function sibPhrase(id){const p=P(id);const g=coGroup(id).filter(x=>x!==id);if(!p||!g.length)return '';const o=P(g[0]);const f=p.g==='f';
  const W={sq:[f?'Motra e ':'Vëllai i ',fullGen(o)],de:[f?'Schwester von ':'Bruder von ',fullName(o)],en:[f?'Sister of ':'Brother of ',fullName(o)],fr:[f?'Sœur de ':'Frère de ',fullName(o)],it:[f?'Sorella di ':'Fratello di ',fullName(o)]}[lang]||['',fullName(o)];return frEl(W[0]+W[1])}
function childPhrase(id){const p=P(id);if(!p)return '';const par=P(epOf(id));let fa='',mo='';
  if(par&&par.g==='f'){mo=fullGen(par);fa=genit(p.ft)}else if(par){fa=fullGen(par);mo=p.mo&&P(p.mo)?fullGen(P(p.mo)):genit(p.mt)}else{fa=genit(p.ft);mo=genit(p.mt)}
  const parts=[fa,mo].filter(Boolean);if(!parts.length)return sibPhrase(id);
  if(lang!=='sq'){const fN=par&&par.g!=='f'?fullName(par):tidy(p.ft);const mN=par&&par.g==='f'?fullName(par):(p.mo&&P(p.mo)?fullName(P(p.mo)):tidy(p.mt));const nm=[fN,mN].filter(Boolean);
    const W={de:['Sohn von ','Tochter von ','Kind von ',' und '],en:['Son of ','Daughter of ','Child of ',' and '],fr:['Fils de ','Fille de ','Enfant de ',' et de '],it:['Figlio di ','Figlia di ','Figlio/a di ',' e ']}[lang]||['','','',' & '];
    return frEl((p.g==='m'?W[0]:p.g==='f'?W[1]:W[2])+nm.join(W[3]))}
  return (p.g==='m'?'Bir i ':p.g==='f'?'Bijë e ':'Fëmijë i/e ')+parts.join(p.g==='m'?' dhe i ':p.g==='f'?' dhe e ':' dhe ')}
function brName(i){return i==null||!D.brs[i]?'':P(D.brs[i]).n}
const BRF=['var(--red)','var(--st)','url(#kst)','var(--muted)','var(--red2)'];
const BRC=['var(--red)','var(--ink)','repeating-linear-gradient(45deg,var(--red) 0 5px,var(--st) 5px 10px)','var(--muted)','var(--red2)'];
const GENF=['#9b2c2c','#2f5d50','#b8862f','#3e6a96','#7a4e8c','#a5552c','#5d7a2e','#8c3b5c','#2d7c86','#6b5a3a'];
const brFill=id=>{if(S.colorBy==='gen'){const g=D.gen.get(id)||1;return GENF[(g-1)%GENF.length]}const i=D.br.get(id);return i==null?'url(#kst)':BRF[i%BRF.length]};
const SUNC=['var(--red)','#c46a1b','#c89b2a','#8e3b5e','#5f8a3a','#2f7d86'];
let SUNBR=null;

/* Schrift im Kreis: auf hellen Feldern dunkel, auf dunklen weiss (Unterschied gerechnet) */
const hexRgb=h=>{h=String(h||'').trim();const m=h.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);if(!m)return null;let x=m[1];if(x.length===3)x=x.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16))};
const relLum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
let bgRgbC=null,bgRgbK='';const bgRgb=()=>{const k=document.documentElement.className+'|'+(document.documentElement.dataset.theme||'')+'|'+(document.documentElement.dataset.tf||'');if(bgRgbC&&bgRgbK===k)return bgRgbC;bgRgbK=k;let v='';try{v=getComputedStyle(document.body).getPropertyValue('--bg').trim()}catch(e){}bgRgbC=hexRgb(v)||[255,252,245];return bgRgbC};
const ctCol=(col,op)=>{const c=hexRgb(col);if(!c)return '#fff';const b=bgRgb();const mix=c.map((v,i)=>v*op+b[i]*(1-op));const L=relLum(mix);const cw=1.05/(L+.05),cd=(L+.05)/(relLum([42,26,18])+.05);return cd>cw?'#2A1A12':'#fff'};
const sunCol=id=>{if(S.colorBy==='gen'){const g=D.gen.get(id)||1;return GENF[(g-1)%GENF.length]}if(SUNBR&&SUNBR.has(id))return SUNC[SUNBR.get(id)%SUNC.length];const i=D.br.get(id);return i==null?'var(--muted)':SUNC[i%SUNC.length]};
let VK=null;
const effLn=id=>{let p=P(id),n=0;while(p&&n<40){if(p.ln)return p.ln;p=P(p.p);n++}return ''};
function visKeep(){if(VK&&VK.D===D&&VK.k===S.fam+'|'+S.alive)return VK;const keep=new Set();const fm=S.fam==='all'?'':norm(S.fam).slice(0,6);
  const ok=id=>{const p=P(id);return (!fm||norm(effLn(id)).startsWith(fm))&&(!S.alive||alive(p))};
  const rec=id=>{let k=ok(id);for(const c of kidsOf(id))if(rec(c))k=true;if(k)keep.add(id);return k};D.top.forEach(rec);
  VK={D,k:S.fam+'|'+S.alive,keep,empty:!keep.size};return VK}
/* Filter, der niemanden trifft (z. B. alter Wert), zeigt alle statt eines leeren Baums */
const filtOn=()=>{if(S.fam!=='all'&&!famList().includes(S.fam)){S.fam='all';LS.set('fam','all')}if(S.fam==='all'&&!S.alive)return false;if(visKeep().empty){if(!S._vkTold){S._vkTold=1;setTimeout(()=>toast(L5('Askush nuk përputhet me filtrin. Po shfaqen të gjithë.','Niemand passt zum Filter. Es werden alle gezeigt.','Nobody matches the filter. Showing everyone.','Personne ne correspond au filtre. Tout le monde est affiché.','Nessuno corrisponde al filtro. Vengono mostrati tutti.')),50)}return false}return true};
const vkids=id=>filtOn()?kidsOf(id).filter(k=>visKeep().keep.has(k)):kidsOf(id);
const plural=(n,k1,kp)=>t(n===1?k1:kp,n);
function unnamedText(p){const a=[];if(p.um)a.push(plural(p.um,'um','umP'));if(p.uf)a.push(plural(p.uf,'uf','ufP'));return a.join(', ')}
const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmtN=n=>Number(n).toLocaleString(LOC[lang]||'sq-AL');

/* ---------- Speichern ---------- */
function waThanks(u,tt){setTimeout(()=>dialog({title:tt||t('dg_thanks'),body:`<p>${esc(L5('WhatsApp u hap. Mesazhi arrin vetëm kur e dërgon atje.','WhatsApp ist offen. Die Nachricht kommt erst an, wenn du sie dort sendest.','WhatsApp is open. The message only arrives once you send it there.'))}</p><p class="muted" style="font-size:14px;margin:12px 0 0">${esc(L5('Nuk u hap WhatsApp ose nuk u dërgua?','WhatsApp nicht aufgegangen oder nicht gesendet?','WhatsApp did not open or the message was not sent?','WhatsApp ne s’est pas ouvert ou le message n’est pas parti ?','WhatsApp non si è aperto o il messaggio non è partito?'))}</p><a class="btn line dgagain" href="${esc(u)}" target="_blank" rel="noopener">${ico('dergo')}${esc(L5('Dërgo përsëri','Nochmals senden','Send again','Renvoyer','Invia di nuovo'))}</a><button type="button" class="btn line dgagain" id="wt_cp">${ico('copy')}${esc(L5('Kopjo tekstin','Text kopieren','Copy text'))}</button>${TF.inviteDlg?`<button type="button" class="btn soft dgagain" id="wt_iv">${ico('chat')}${esc(L5('Fto një të afërm','Lade einen Verwandten ein','Invite a relative'))}</button>`:''}`,actions:[{label:t('close')}],
  onMount:w=>{w.querySelector('#wt_cp')?.addEventListener('click',async()=>{let tx='';try{const U=new URL(u);tx=U.searchParams.get('text')||U.searchParams.get('body')||''}catch(e){}if(!tx&&/^mailto:/.test(u)){const m=u.match(/[?&]body=([^&]*)/);tx=m?decodeURIComponent(m[1]):''}try{await navigator.clipboard.writeText(tx);toast(L5('Teksti u kopjua. Ende nuk është dërguar.','Text kopiert. Noch nicht geschickt.','Text copied. Not sent yet.'))}catch(e){toast(t('dlFail'),null,{err:1})}});
    w.querySelector('#wt_iv')?.addEventListener('click',()=>{closeDlg();setTimeout(()=>TF.inviteDlg(),60)})}}),500)}
const FIELDS=['id','n','nk','ln','g','p','mo','mt','ft','o','by','dy','bd','dd','dec','pl','res','job','cs','sp','spId','sib','tel','nt','ph','um','uf','unk','nok','alv','spx','spBd','src','c','t'];
function clean(d){const o={};FIELDS.forEach(f=>{if(d[f]!==undefined)o[f]=d[f]});if(o.dec!==true||o.dy||o.dd)delete o.dec;o.n=String(o.n||'').trim().slice(0,80);o.um=Math.max(0,+o.um||0);o.uf=Math.max(0,+o.uf||0);o.unk=!!o.unk;o.nok=!!o.nok;o.t=Date.now();return o}
/* Speichern und Löschen melden nur Erfolg, wenn es wirklich geklappt hat. Bei einem Fehler bleibt der alte Stand. */
async function put(d,quiet){
  if(!S.canWrite){toast(t('readonly'));return false}
  const c=clean(d);const old=S.P.get(c.id);S.P.set(c.id,c);
  if(S.db){try{await S.db.doc('persons/'+c.id).set(c)}catch(e){if(old)S.P.set(c.id,old);else S.P.delete(c.id);if(e&&e.code==='invalid_argument')setReadOnly();if(!quiet)toast(t('saveErr'),null,{err:1});return false}}
  return true;
}
async function del(id,quiet){
  if(!S.canWrite){toast(t('readonly'));return false}
  const old=S.P.get(id);S.P.delete(id);
  if(S.db){try{await S.db.doc('persons/'+id).delete()}catch(e){if(old)S.P.set(id,old);if(!quiet)toast(L5('Nuk u fshi. Provo përsëri.','Nicht gelöscht. Bitte nochmals versuchen.','Not deleted. Please try again.','Pas supprimé. Veuillez réessayer.','Non eliminato. Riprova.'),null,{err:1});return false}}
  return true;
}
/* Rückgängig: nur «Wiederhergestellt» zeigen, wenn alles zurück ist */
async function undoAll(steps){let ok=true;for(const f of steps){try{if((await f())===false)ok=false}catch(e){ok=false}}refresh();if(ok)toast(t('restored'));else toast(t('saveErr'),null,{err:1});return ok}
/* Einstellungen: nur geänderte Felder schreiben, auf dem frischen Stand aus der Datenbank; ohne geladene Einstellungen nichts schreiben */
let metaQ=Promise.resolve();function saveMeta(m){const r=metaQ.then(()=>saveMeta0(m),()=>saveMeta0(m));metaQ=r.catch(()=>{});return r}
async function saveMeta0(m){const ch={};for(const k in m)if(JSON.stringify(m[k])!==JSON.stringify((S.meta||{})[k]))ch[k]=m[k];if(!Object.keys(ch).length)return true;
  if(S.db&&S.canWrite){if(!S.metaOK){toast(L5('Cilësimet nuk janë ngarkuar ende. Provo përsëri pak më vonë.','Die Einstellungen sind noch nicht geladen. Versuch es gleich nochmals.','The settings have not loaded yet. Try again shortly.','Les réglages ne sont pas encore chargés. Réessayez dans un instant.','Le impostazioni non sono ancora caricate. Riprova tra poco.'),null,{err:1});refresh();return false}
    const was={...S.meta};S.meta={...S.meta,...ch};
    try{const r=S.db.doc('meta/info');let cur={};const sn=await r.get();if(sn&&sn.exists)cur=sn.data()||{};await r.set({...cur,...ch})}catch(e){S.meta=was;toast(t('saveErr'),async()=>{if(await saveMeta0(m))toast(t('saved'),null,{force:1})},{err:1,ms:15000,label:L5('Provo përsëri','Nochmals versuchen','Try again')});refresh();return false}}
  else S.meta={...S.meta,...ch};refreshSoon();return true}
function ownerMe(){const o=S.meta.ownerMe;if(S.isOwner&&o&&S.P.has(o)&&(!S.me||!S.P.has(S.me))){S.me=o;LS.set('me',o)}}
function setReadOnly(){S.canWrite=false;document.body.classList.add('ro')}
function refresh(){derive();renderView(false);if(S.open)renderSheet();renderChrome()}
/* nicht neu zeichnen, solange jemand in einem Textfeld schreibt (ausser Einstellungen, dort bleibt das Feld erhalten) */
function refreshSoon(){const typ=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#view')&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range|file)$/.test(a.type)))};
  if(!typ()){refresh();return}derive();renderChrome();if(refreshSoon.w)return;refreshSoon.w=1;
  const go=()=>setTimeout(()=>{if(typ())return;document.removeEventListener('focusout',go,true);refreshSoon.w=0;refresh()},250);document.addEventListener('focusout',go,true)}

/* ---------- Meldungen ---------- */
let toastT=0;
let toastErrUntil=0;
function toast(msg,undoFn,o={}){const el=$('#toast');
  /* eine Fehlermeldung wird nicht sofort von «gespeichert» überdeckt */
  if(!o.err&&Date.now()<toastErrUntil&&!o.force)return;
  el.classList.toggle('err',!!o.err);el.innerHTML=`<span>${esc(msg)}</span>`+(undoFn?`<button type="button">${esc(o.label||t('undo'))}</button>`:'');
  if(undoFn)el.querySelector('button').onclick=()=>{el.classList.remove('on');undoFn()};
  const ms=o.ms||(o.err?7000:undoFn?8000:2600);if(o.err)toastErrUntil=Date.now()+1500;
  el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),ms)}
function confetti(x,y){if(RM)return;x=x??innerWidth/2;y=y??innerHeight/2;for(let i=0;i<26;i++){const c=document.createElement('i');c.className='cf';
  const a=Math.random()*Math.PI*2,r=80+Math.random()*160;c.style.left=x+'px';c.style.top=y+'px';c.style.background=i%2?'var(--red)':'var(--st)';
  c.style.setProperty('--x',Math.cos(a)*r+'px');c.style.setProperty('--y',Math.sin(a)*r+60+'px');document.body.appendChild(c);setTimeout(()=>c.remove(),1200)}}
function countUp(root){root.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,suf=el.dataset.suf||'';if(RM||!S.firstAnim){el.textContent=fmtN(to)+suf;return}
  const t0=performance.now(),dur=1100;const f=now=>{const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=fmtN(Math.round(to*e))+suf;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
function growBars(root){requestAnimationFrame(()=>requestAnimationFrame(()=>{root.querySelectorAll('[data-w]').forEach(el=>{el.style.width=el.dataset.w+'%'});
  root.querySelectorAll('.ringsv .fg').forEach(el=>{el.style.strokeDashoffset=el.dataset.off})}))}
function ring(pct,size=84,sw=9){const r=(size-sw)/2,c=2*Math.PI*r;return `<svg class="ringsv" viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px"><circle class="bg" cx="${size/2}" cy="${size/2}" r="${r}" style="stroke-width:${sw}"/><circle class="fg" cx="${size/2}" cy="${size/2}" r="${r}" style="stroke-width:${sw}" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c*(1-pct/100)}"/></svg>`}
const band=(cls='band')=>`<svg class="${cls}" preserveAspectRatio="none" aria-hidden="true"><rect width="100%" height="100%" fill="url(#kb)"/></svg>`;

/* ---------- Dialoge ---------- */
let dlgClose=null;
function dialog({title,body,actions=[],onMount,wide,onClose,guard,stack}){
  closeDlg();const w=document.createElement('div');w.className='dlg';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML=`<div class="box${stack?' stack':''}"${wide?' style="width:min(680px,100%)"':''}><div class="dh"><h3>${esc(title)}</h3><button class="ib" data-x aria-label="${esc(t('close'))}">${ico('x')}</button></div><div class="db">${body}</div>${actions.length?`<div class="df">${actions.map((a,i)=>`<button class="btn ${a.kind||''}" data-a="${i}">${a.icon?ico(a.icon):''}${esc(a.label)}</button>`).join('')}</div>`:''}</div>`;
  document.body.appendChild(w);
  let lay=null;
  const close=(dismiss,fromBack)=>{if(!w.isConnected)return;w.remove();if(dlgClose===close){dlgClose=null;S.draft=null}document.removeEventListener('keydown',key);
    if(lay){const f=lay;lay=null;if(!fromBack)f()}if(dismiss&&onClose)onClose()};
  /* Schliessen ohne Speichern: steht schon etwas drin, zuerst fragen */
  const tryDismiss=fromBack=>{if(guard){let dirty=false;try{dirty=guard(w)}catch(e){}if(dirty){askDiscard(w,()=>close(true));return false}}close(true,fromBack);return true};
  const key=e=>{if(e.key==='Escape'&&!w.querySelector('.dq'))tryDismiss(false)};document.addEventListener('keydown',key);
  w.addEventListener('click',e=>{if(e.target.closest('.dq'))return;if(e.target===w||e.target.closest('[data-x]')){tryDismiss(false);return}const b=e.target.closest('[data-a]');if(b){const a=actions[+b.dataset.a];if(a&&a.fn){const r=a.fn(w);if(r!==false)close()}else close()}});
  dlgClose=close;lay=layerOpen('dlg',()=>{if(!w.isConnected)return true;return tryDismiss(true)});if(onMount)onMount(w);
  const f=w.querySelector('input:not([type=checkbox]),textarea');if(f&&matchMedia('(pointer:fine)').matches)setTimeout(()=>f.focus(),60);
  return w;
}
function closeDlg(){if(dlgClose)dlgClose()}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-nofilter]')){S.F={...S.F,g:'',open:false,gen:'',br:'',life:''};renderView(false)}});
function askDiscard(w,yes){if(w.querySelector('.dq'))return;const q=document.createElement('div');q.className='dq';q.setAttribute('role','alertdialog');
  q.innerHTML=`<p><b>${esc(L5('Ke shkruar diçka këtu. Ta fshij?','Du hast hier schon etwas eingetragen. Verwerfen?','You have already entered something here. Discard it?','Vous avez déjà saisi quelque chose ici. L’abandonner ?','Hai già inserito qualcosa qui. Scartarlo?'))}</b></p><div class="dqa"><button type="button" class="btn" data-dq="k">${esc(L5('Vazhdo të shkruash','Weiter bearbeiten','Keep editing','Continuer','Continua'))}</button><button type="button" class="btn line" data-dq="d">${esc(L5('Fshije','Verwerfen','Discard','Abandonner','Scarta'))}</button></div>`;
  w.querySelector('.box').appendChild(q);q.querySelector('[data-dq="k"]').focus();
  q.addEventListener('click',e=>{const b=e.target.closest('[data-dq]');if(!b)return;e.stopPropagation();q.remove();if(b.dataset.dq==='d')yes()})}

function pickPerson({title,exclude=new Set(),none,onPick,onCancel,spouses=true,noKid=false,other=false}){
  const list=q=>{const tk=qTok(q),nq=tk[0]||'';const all=[...S.P.values()].filter(p=>!exclude.has(p.id));const arr=all.filter(p=>qHit(p,tk));const sp=spouses&&tk.length?all.filter(p=>!arr.includes(p)&&spHit(p,tk)):[];
    arr.sort((a,b)=>{if(nq){const sa=norm(a.n).startsWith(nq)?0:1,sb=norm(b.n).startsWith(nq)?0:1;if(sa!==sb)return sa-sb}return (D.gen.get(a.id)-D.gen.get(b.id))||a.n.localeCompare(b.n)});
    const row=(p,hint)=>`<button data-pid="${esc(p.id)}"${hint?` data-sp="1"`:''}>${av(p.id,40)}<span><b>${esc(hint&&spouses==='me'?p.sp:fullName(p))}${!hint&&p.nk?' «'+esc(p.nk)+'»':''}</b><small>${hint?esc(spouses==='me'?frEl((p.g==='f'?L5('Burri i ','Ehemann von ','Husband of ','Mari de ','Marito di '):L5('Gruaja e ','Ehefrau von ','Wife of ','Épouse de ','Moglie di '))+(lang==='sq'?fullGen(p):fullName(p))):spHint(p)+' · '+fullName(p)):esc(parentName(p.id)?t('child_of',parentName(p.id)):t('rootP'))+esc(fatherTxt(p))+' · '+esc(t('genS',D.gen.get(p.id)))+(p.by?' · '+esc(p.by):'')}</small></span></button>`;
    const h=arr.slice(0,80).map(p=>row(p)).join('')+sp.slice(0,20).map(p=>row(p,1)).join('');
    const mn=missName();
    return h||`<p class="muted">${esc(t('none'))}</p>${fuzzyHits(q).length?fuzzyHTML(q,'data-pid'):kidHint()+(tk.length>1&&mn?`<p class="muted" style="font-size:14px">${esc(L5(`Provo vetëm emrin, ose na e dërgo me «${mn}».`,`Versuch es nur mit dem Vornamen oder melde es mit «${mn}».`,`Try just the first name, or report it with «${mn}».`,`Essayez seulement le prénom, ou signalez-le avec « ${mn} ».`,`Prova solo con il nome, oppure segnalalo con «${mn}».`))}</p>`:'')}`};
  const kidOf=!noKid&&(spouses==='me'||other)&&(OFF||window.TF_dlMode==='none');
  dialog({title:title||t('pickTitle'),onClose:onCancel,body:`<input type="search" id="pk_q" placeholder="${esc(t('pickPh'))}" autocomplete="off">${none?`<button class="btn line sm" data-none style="justify-self:start">${esc(none)}</button>`:''}${kidOf?`<button class="btn line sm" data-kidof style="justify-self:start">${ico('child')}${esc(other?L5('Kërko një fëmijë','Ein Kind suchen','Find a child'):L5('Jam fëmijë i/e …','Ich bin ein Kind von …','I am a child of …','Je suis l’enfant de …','Sono figlio/a di …'))}</button>`:''}<div class="pick" id="pk_l">${list('')}</div>`,
    onMount:w=>{const q=w.querySelector('#pk_q'),l=w.querySelector('#pk_l');w.querySelector('.box')?.classList.add('pkbox');q.addEventListener('input',()=>{l.innerHTML=list(q.value)});
      w.addEventListener('click',e=>{const b=e.target.closest('[data-pid]');if(b){closeDlg();onPick(b.dataset.pid,{spouse:!!b.dataset.sp})}if(e.target.closest('[data-none]')){closeDlg();onPick('')}
        if(e.target.closest('[data-kidof]')){closeDlg();setTimeout(()=>pickPerson({title:L5('Zgjidh nënën ose babanë','Mutter oder Vater wählen','Choose your mother or father','Choisis ta mère ou ton père','Scegli tua madre o tuo padre'),spouses:window.TF_dlMode==='none'?false:'me',noKid:true,onPick:par=>{if(!par)return;const ks=kidsOf(par).map(P).filter(Boolean);
          if(!ks.length){toast(L5('Te ky prind nuk ka ende fëmijë në pemë.','Bei diesem Elternteil stehen noch keine Kinder.','No children are listed for this parent yet.','Aucun enfant n’est encore indiqué pour ce parent.','Per questo genitore non ci sono ancora figli.'));return}
          dialog({title:other?L5('Kush është?','Wer ist es?','Who is it?'):L5('Kush je ti?','Wer bist du?','Which one are you?','Qui es-tu ?','Chi sei tu?'),body:`<div class="pick">${ks.map(k=>`<button data-k="${esc(k.id)}">${av(k.id,40)}<span><b>${esc(k.hid?kidW(k):fullName(k))}</b><small>${esc([k.g==='m'?t('gM'):k.g==='f'?t('gF'):'',k.by||''].filter(Boolean).join(' · '))}</small></span></button>`).join('')}</div>`,
            onMount:w2=>w2.addEventListener('click',e2=>{const kb=e2.target.closest('[data-k]');if(kb){closeDlg();onPick(kb.dataset.k,{})}})})}}),60)}})}});
}

/* ---------- Rahmen: Menü, Suche, Sprache ---------- */
const OFF=window.TF_OFFLINE||null;const AS=p=>(window.TF_FILES&&window.TF_FILES[p])||p;window.TF_AS=AS;
if(window.TF_CHECK)document.documentElement.classList.add('tfcheck');
const NAV0=['ballina','pema','anetaret','lidhja','dergo','posteri','libri','kuizi','udhetimi','plotesimi','kontribute','importo','statistika','datat','rreth','cilesimet',...(window.TF_CLOUD?['llogaria','admini']:[])].filter(v=>OFF?!['kontribute','importo','cilesimet'].includes(v):v!=='dergo').filter(v=>!window.TF_CHECK||['ballina','pema','anetaret'].includes(v));
const MORE0=NAV0.filter(v=>!['ballina','pema','anetaret','lidhja'].includes(v));const NAV=[],MORE=[];
const navOK=v=>!window.TF_navAllow||window.TF_navAllow(v);
const navVis=v=>!(window.TF_navHide&&window.TF_navHide(v));
/* Zahl offener Fragen für das Menü: die grosse Fragen-Liste (extra.js), sonst die alten Lücken */
const qOpenN=()=>{try{return window.TF_qCnt?window.TF_qCnt():D.open}catch(e){return D.open}};
function navSync(){NAV.length=0;NAV.push(...NAV0.filter(navOK));MORE.length=0;MORE.push(...MORE0.filter(navOK));if(S.view&&!NAV.includes(S.view))S.view='ballina'}navSync();
function thBtn(){const tb=$('#thbtn');if(!tb||!window.TF_theme)return;const dk=document.documentElement.dataset.tf==='dark';tb.innerHTML=ico(dk?'sun':'moon');tb.setAttribute('aria-label',t('th_btn'));tb.title=t(dk?'th_light':'th_dark')}
window.TF_onTheme=()=>thBtn();
function popMenu(anchor,html,onClick){document.querySelectorAll('.pop').forEach(x=>x.remove());const el=document.createElement('div');el.className='pop';el.innerHTML=html;document.body.appendChild(el);
  /* Zurück schliesst zuerst das kleine Fenster, die Seite bleibt */
  /* durchsichtige Fläche dahinter: ein Tipp daneben schliesst nur das Fenster */
  document.querySelectorAll('.popbg').forEach(x=>x.remove());const bg=document.createElement('div');bg.className='popbg';document.body.insertBefore(bg,el);
  const esck=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();el.remove()}};document.addEventListener('keydown',esck,true);
  const rm0=el.remove.bind(el),rm=()=>{rm0();bg.remove();document.removeEventListener('keydown',esck,true)};el.remove=()=>{rm();const d=el._done;el._done=null;if(d)d()};el._done=layerOpen('pop',()=>{el._done=null;rm()});
  bg.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();el.remove()});
  const pos=()=>{const r=anchor.getBoundingClientRect(),zr=r.width/(anchor.offsetWidth||r.width)||1;const w=el.offsetWidth;el.style.top=(r.bottom/zr+8)+'px';el.style.left=Math.max(8,Math.min(innerWidth/zr-w-8,r.right/zr-w))+'px'};pos();el._pos=pos;
  el.addEventListener('click',e=>onClick&&onClick(e,el));el.addEventListener('input',e=>onClick&&onClick(e,el));return el}
function sizeHTML(inPop){const v=window.TF_size?TF_size.get():100;return `<div class="szw"><b>${esc(t('sz_title'))}</b><div class="szr"><button class="ib" data-sz="-5" aria-label="${esc(t('sz_smaller'))}">A−</button><span class="szv num">${v}%</span><button class="ib" data-sz="5" aria-label="${esc(t('sz_bigger'))}">A+</button></div><input type="range" min="80" max="130" step="5" value="${v}" data-szr="1" aria-label="${esc(t('sz_title'))}"><button class="btn sm line" data-sz="0">${esc(t('sz_reset'))}</button>${inPop?`<button class="btn" data-szx="1">${esc(L5('Mbyll','Schliessen','Close','Fermer','Chiudi'))}</button>`:''}</div>`}
function sizeAct(e,el){if(el&&e.type==='click'&&e.target.closest('[data-szx]')){el.remove();return}const b=e.target.closest('[data-sz]'),r=e.target.closest('[data-szr]');if(!b&&!r)return;let v=window.TF_size.get();
  if(r)v=+r.value;else if(b.dataset.sz==='0')v=100;else v+= +b.dataset.sz;v=window.TF_size(v);
  (el||document).querySelectorAll('.szv').forEach(x=>x.textContent=v+'%');if(el&&el._pos)requestAnimationFrame(()=>el._pos());(el||document).querySelectorAll('[data-szr]').forEach(x=>{if(x!==r)x.value=v});
  if(S.view==='pema'){clearTimeout(sizeAct.tm);sizeAct.tm=setTimeout(()=>{S.tf=null;S.stf=null;renderView(false)},250)}}
/* Angefangene Person nach dem Neuladen anbieten */
function draftHint(){if(S._dh||!S.loaded||!S.canWrite||!S.P.size)return;S._dh=1;const sv=LS.get('pfDraft',null);if(!sv||!sv.d||Date.now()-(sv.at||0)>14*864e5)return;
  const [id,par]=String(sv.k||'|').split('|');if(id&&!S.P.has(id))return;
  setTimeout(()=>toast(L5(`Ke filluar: ${sv.title||'person i ri'}`,`Angefangen: ${sv.title||'neue Person'}`,`Started: ${sv.title||'new person'}`,`Commencé : ${sv.title||'nouvelle personne'}`,`Iniziato: ${sv.title||'nuova persona'}`),()=>personForm({id:id||undefined,parent:par||''}),{label:L5('Vazhdo','Weiter','Continue','Continuer','Continua'),ms:12000,force:1}),900)}
function renderChrome(){setTimeout(draftHint,0);const kN=S.canWrite&&window.TF_Kopen?window.TF_Kopen():0;
  $('#railnav').innerHTML=NAV.filter(navVis).map(v=>`<button class="nav${S.view===v?' on':''}" data-go="${v}">${ico(v)}<span>${esc(t('nav_'+v))}</span>${v==='plotesimi'&&qOpenN()?`<span class="dot">${qOpenN()}</span>`:''}${v==='kontribute'&&kN?`<span class="dot">${kN}</span>`:''}</button>`).join('');
  const tabs=['ballina','pema','anetaret','lidhja'].filter(v=>NAV.includes(v));
  $('#tabs').innerHTML=tabs.map(v=>`<button class="tab${S.view===v?' on':''}" data-go="${v}">${ico(v)}<span>${esc(v==='lidhja'&&lang==='de'?'Verwandt':t('nav_'+v))}</span></button>`).join('')+
    `<button class="tab${MORE.includes(S.view)?' on':''}" id="moreTab">${ico('more')}<span>${esc(t('more'))}</span>${kN&&navVis('kontribute')?`<b class="tdot" aria-label="${kN}">${kN>9?'9+':kN}</b>`:''}</button>`;
  $('#lang1').innerHTML=LSEL.map(l=>`<button data-lang="${l}" class="${lang===l?'on':''}" title="${LNAME[l]}">${l.toUpperCase()}</button>`).join('');
  const l2=$('#lang2');if(l2){l2.innerHTML=`${ico('globe')}<b>${lang.toUpperCase()}</b>`;l2.setAttribute('aria-label',t('c_lang'));l2.title=LNAME[lang]}
  const sz=$('#szbtn');if(sz){sz.innerHTML=ico('textsize');sz.setAttribute('aria-label',t('sz_title'));sz.title=t('sz_title')}
  thBtn();
  const rb=S.role?`<span class="badge ${S.role==='admin'?'':'ink'}" style="justify-self:start">${esc(t('role_'+S.role))}</span>`:'';$('#rolebox').innerHTML=rb;
  const me=P(S.me);$('#mepill').innerHTML=me?`${av(me.id,34)}<span><small class="muted" style="display:block;font-size:12px">${esc(t('me'))}</small><b>${esc(me.n)}</b></span>`:`<span class="av u" style="--s:34px">?</span><span><b>${esc(t('meNot'))}</b></span>`;
  $$('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));$$('[data-tp]').forEach(e=>e.placeholder=t(e.dataset.tp));
  document.documentElement.lang=lang;
  $('#addbtn').hidden=!S.canWrite;
  /* Hinweis oben: nur auf der Startseite, schliessbar; in der Familien-Version mit Knopf zum Formular */
  const b=$('#banner');const btx=window.TF_CHECK&&!OFF?'':OFF?t('off_banner',OFF.date):S.offline?t('offline'):(!S.canWrite&&S.loaded)?t(S.role==='contrib'?'ro_contrib':S.role==='view'?'ro_view':'readonly'):'';
  let bx='';try{bx=sessionStorage.getItem('tf.bnx')||''}catch(e){}
  if(btx&&(S.view==='ballina'||S.offline)&&bx!==btx){b.hidden=false;b.innerHTML=`<span class="bn-t">${esc(btx)}</span>${OFF&&NAV.includes('dergo')?`<button class="btn sm bn-go" data-go="dergo">${ico('dergo')}${esc(t('dg_cta'))}</button>`:''}<button class="ib bn-x" aria-label="${esc(t('close'))}">${ico('x')}</button>`;
    b.querySelector('.bn-x').onclick=()=>{try{sessionStorage.setItem('tf.bnx',btx)}catch(e){}b.hidden=true;document.documentElement.style.setProperty('--bn','0px')}}
  else b.hidden=true;
  if(b.hidden)document.documentElement.style.setProperty('--bn','0px');
  fxBar();
  requestAnimationFrame(()=>{const h=b.hidden?0:b.offsetHeight+12;document.documentElement.style.setProperty('--bn',h+'px')});
}
/* ---------- Zurück-Taste: zuerst schliessen, was offen ist ----------
   Jedes offene Fenster (Profil, Dialog, Menü, Buch) bekommt einen eigenen Eintrag im Verlauf.
   Zurück schliesst das oberste; erst wenn nichts mehr offen ist, wechselt die Seite. */
const LAY=[];let popSkip=0;const popQ=[];
const afterPop=fn=>{if(popSkip>0)popQ.push(fn);else fn()};
const hPush=(st,url)=>afterPop(()=>{try{history.pushState(st,'',url)}catch(e){}});
/* Hinweis «Hauptäste» weg, sobald man etwas anderes öffnet */
function pvHintOff(){if(S.pvHint&&Date.now()-S.pvHint<20000){const te=document.getElementById('toast');if(te)te.classList.remove('on');S.pvHint=0}}
function layerOpen(name,onBack){const L={name,onBack,pushed:false,cancel:false};LAY.push(L);pvHintOff();
  afterPop(()=>{if(L.cancel)return;try{if('scrollRestoration' in history)history.scrollRestoration='manual';history.pushState({...(history.state||{}),tfL:(+((history.state||{}).tfL)||0)+1},'',location.href);L.pushed=true}catch(e){}});
  return ()=>layerDone(L)}
function layerDone(L){const i=LAY.indexOf(L);if(i<0)return;LAY.splice(i,1);
  if(!L.pushed){L.cancel=true;return}  /* Eintrag wurde nie angelegt: nicht zurückgehen */
  if(!(history.state&&history.state.tfL))return;
  popSkip++;try{history.back()}catch(e){popSkip--;return}
  setTimeout(()=>{if(popSkip>0){popSkip=0;if(!LAY.length&&'scrollRestoration' in history)history.scrollRestoration='auto';while(popQ.length)popQ.shift()()}},900)}
addEventListener('popstate',e=>{
  if(popSkip>0){popSkip--;e.tfH=1;if(!popSkip){if(!LAY.length&&'scrollRestoration' in history)history.scrollRestoration='auto';while(popQ.length)popQ.shift()()}return}
  if(!LAY.length)return;e.tfH=1;const L=LAY.pop();if(!LAY.length)setTimeout(()=>{if(!LAY.length&&'scrollRestoration' in history)history.scrollRestoration='auto'},60);let keep=false;try{keep=L.onBack()===false}catch(x){}
  if(keep){LAY.push(L);try{history.pushState({...(history.state||{}),tfL:LAY.length},'',location.href)}catch(x){}}});
function go(v){if(!NAV.includes(v))v='ballina';pvHintOff();closeSheet();closeDlg();S.view=v;afterPop(()=>{if(location.hash.slice(1)!==v){try{history.pushState(null,'','#'+v)}catch(e){location.hash=v}}scrollTo(0,0)});renderChrome();renderView(true);renderChrome();scrollTo(0,0)}
addEventListener('popstate',e=>{if(e.tfH)return;const v=location.hash.slice(1)||'ballina';if(NAV.includes(v)&&v!==S.view){S.view=v;closeSheet();renderView(true);renderChrome()}});
addEventListener('hashchange',()=>{if(popSkip>0)return;const v=location.hash.slice(1);if(NAV.includes(v)&&v!==S.view){S.view=v;closeSheet();renderView(true);renderChrome();scrollTo(0,0)}});
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go);return}
  const th=e.target.closest('#thbtn,[data-thm]');if(th&&window.TF_theme){const T=window.TF_theme;T.set(th.id==='thbtn'?(T.apply()==='dark'?'light':'dark'):th.dataset.thm);renderChrome();if(S.view==='cilesimet')renderView(false);return}
  if(e.target.closest('#lang2')){popMenu($('#lang2'),`<div class="lgm">${LSEL.map(l=>`<button data-lang="${l}" class="${lang===l?'on':''}"><b>${l.toUpperCase()}</b>${LNAME[l]}</button>`).join('')}</div>`);return}
  if(e.target.closest('#szbtn')){popMenu($('#szbtn'),sizeHTML(true),sizeAct);return}
  const l=e.target.closest('[data-lang]');if(l){lang=l.dataset.lang;LS.set('lang',lang);kidRelabel();derive();document.querySelectorAll('.pop').forEach(x=>x.remove());renderChrome();renderView(false);if(S.open)renderSheet();return}
  const o=e.target.closest('[data-open]');if(o){openProfile(o.dataset.open);return}
  if(e.target.closest('#moreTab')){moreMenu();return}
  if(e.target.closest('#mepill')){chooseMe();return}
});
function moreMenu(){
  /* Handy mit Glocke oben: Schriftgrösse, Hell/Dunkel und Sprache stehen hier statt oben */
  const tb=$('#thbtn'),inMore=!!(tb&&getComputedStyle(tb).display==='none');const pref=window.TF_theme?window.TF_theme.pref():'auto';
  const set=inMore?`<div class="mm-set"><div class="mm-row"><b>${esc(t('th_title'))}</b><div class="seg thseg">${['auto','light','dark'].map(k=>`<button data-thm="${k}" class="${pref===k?'on':''}">${ico(k==='auto'?'auto':k==='light'?'sun':'moon')}${esc(t('th_'+k))}</button>`).join('')}</div></div>
    <div class="mm-row"><b>${esc(t('c_lang'))}</b><div class="seg wrap">${LSEL.map(l=>`<button data-lang="${l}" class="${lang===l?'on':''}">${l.toUpperCase()}</button>`).join('')}</div></div>${sizeHTML()}</div>`:'';
  dialog({title:t('more'),body:`<div class="pick moremenu">${MORE.filter(navVis).map(v=>`<button data-go="${v}" style="min-height:56px"${S.view===v?' class="on" aria-current="page"':''}>${ico(v)}<span><b>${esc(t('nav_'+v))}</b>${v==='plotesimi'&&qOpenN()?`<small>${qOpenN()} ${esc(t('d_open'))}</small>`:''}${v==='kontribute'&&S.canWrite&&window.TF_Kopen&&window.TF_Kopen()?`<small class="kopen">${window.TF_Kopen()} ${esc(L5('presin','warten','waiting','en attente','in attesa'))}</small>`:''}</span></button>`).join('')}</div>${set}`,
  onMount:w=>{const pk=w.querySelector('.moremenu');if(pk&&TF.inviteDlg){const ib=document.createElement('button');ib.type='button';ib.setAttribute('data-invite','1');ib.style.minHeight='56px';ib.innerHTML=`${ico('chat')}<span><b>${esc(L5('Fto një të afërm','Lade einen Verwandten ein','Invite a relative'))}</b></span>`;pk.appendChild(ib)}
    w.addEventListener('click',e=>{if(e.target.closest('[data-invite]')){closeDlg();setTimeout(()=>TF.inviteDlg(),60);return}if(e.target.closest('[data-go]'))closeDlg();if(e.target.closest('[data-sz],[data-szr]'))sizeAct(e,w);
    const th=e.target.closest('[data-thm]');if(th)setTimeout(()=>w.querySelectorAll('[data-thm]').forEach(b=>b.classList.toggle('on',b===th)),0);if(e.target.closest('[data-lang]'))setTimeout(()=>{closeDlg();moreMenu()},0)});
    w.addEventListener('input',e=>{if(e.target.closest('[data-szr]'))sizeAct(e,w)})}})}
function meSet(id,sp){S.me=id||'';S.meSp=!!(sp&&P(id)&&P(id).sp);LS.set('meSp',S.meSp);S.meGuess='';LS.set('me',S.me);if(S.me&&(!S.relA||S.relA===S.me)){S.relA=S.me;S.relASp=S.meSp}if(window.TF_onMe)window.TF_onMe(S.me)}
const toMyLine=()=>setTimeout(()=>{const m=$('#myline');if(m)m.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})},120);
function chooseMe(){pickPerson({title:t('meNot'),spouses:'me',onPick:(id,o)=>{if(!id)return;meSet(id,o&&o.spouse);confetti();refresh();if(S.view==='ballina')toMyLine()}})}
$('#addbtn').addEventListener('click',()=>personForm({parent:S.open||''}));

/* Globale Suche */
{const q=$('#q'),dr=$('#drop');let hi=0,res=[];
  const draw=()=>{const tk=qTok(q.value),nq=tk[0]||'';if(!nq){dr.hidden=true;return}
    const all=[...S.P.values()];const dir=all.filter(p=>qHit(p,tk)).sort((a,b)=>(norm(a.n).startsWith(nq)?0:1)-(norm(b.n).startsWith(nq)?0:1)||D.gen.get(a.id)-D.gen.get(b.id));
    const sps=all.filter(p=>!dir.includes(p)&&spHit(p,tk));res=[...dir.slice(0,8),...sps.slice(0,Math.max(2,8-dir.length))];
    hi=0;dr.innerHTML=res.length?res.map((p,i)=>`<button data-sr="${esc(p.id)}" class="${i===hi?'hi':''}">${av(p.id,36)}<span><b>${esc(fullName(p))}${p.nk?' «'+esc(p.nk)+'»':''}</b><small class="muted" style="display:block;font-size:13px">${sps.includes(p)?esc(spHint(p)):esc(parentName(p.id)?t('child_of',parentName(p.id)):t('rootP'))+esc(fatherTxt(p))+' · '+esc(t('genS',D.gen.get(p.id)))}</small></span></button>`).join(''):`<div class="fz"><p class="muted" style="padding:10px 10px 4px">${esc(t('none'))}</p>${fuzzyHTML(q.value,'data-sr')}</div>`;dr.hidden=false};
  /* Zurück schliesst zuerst die Suche */
  let sL=null;const openL=()=>{if(!sL)sL=layerOpen('search',()=>{sL=null;q.value='';dr.hidden=true;$('#srch').classList.remove('open');q.blur()})};const closeL=()=>{if(sL){const d=sL;sL=null;d()}};
  const draw0=draw;const draw2=()=>{draw0();if(!dr.hidden||$('#srch').classList.contains('open'))openL();else closeL()};
  q.addEventListener('input',draw2);q.addEventListener('focus',draw2);
  q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+res.length)%Math.max(1,res.length);$$('#drop button').forEach((b,i)=>b.classList.toggle('hi',i===hi))}
    if(e.key==='Enter'&&res[hi]){pick(res[hi].id)}if(e.key==='Escape'){q.value='';dr.hidden=true;q.blur();$('#srch').classList.remove('open');closeL()}});
  const pick=id=>{q.value='';dr.hidden=true;$('#srch').classList.remove('open');q.blur();closeL();openProfile(id)};
  dr.addEventListener('click',e=>{const b=e.target.closest('[data-sr]');if(b)pick(b.dataset.sr)});
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#srch')&&!e.target.closest('#qbtn')&&(sL||!dr.hidden)){dr.hidden=true;$('#srch').classList.remove('open');closeL()}});
  $('#qbtn').addEventListener('click',()=>{$('#srch').classList.add('open');openL();q.focus()});
}

/* ---------- Ansichten ---------- */
const RV={};

/* Runde 8: Teile der Seite auf- und zuklappen (Startseite, Statistik, Rreth nesh, Cilësimet) */
const CZV=['ballina','statistika','rreth','rrethnesh','cilesimet'];
function collapsify(v){if(!CZV.includes(S.view))return;const view=S.view;
  let cand=[];
  if(view==='statistika')cand=[...v.querySelectorAll('.sgrid > .card')].filter(c=>c.firstElementChild&&/^H[23]$/.test(c.firstElementChild.tagName));
  else if(view==='cilesimet')cand=[...v.querySelectorAll('.set > .card:not(.row):not(.offc)')].filter(c=>c.firstElementChild&&/^H[23]$/.test(c.firstElementChild.tagName));
  else cand=[...v.querySelectorAll('section.sec')].filter(c=>c.querySelector(':scope > .sec-h')&&!c.classList.contains('fbcard')&&!c.querySelector('.bdcard,form,input,textarea'));
  if(!cand.length)return;const st=LS.get('cz',{})||{};const mob=innerWidth<760;
  const key=(i,h)=>view+':'+norm((h.textContent||'').trim()).slice(0,24)||view+':'+i;
  const setOpen=(c,h,open,save)=>{c.classList.toggle('cz-off',!open);h.setAttribute('aria-expanded',String(open));if(save){const m=LS.get('cz',{})||{};m[h.dataset.czk]=open?1:0;LS.set('cz',m)}};
  cand.forEach((c,i)=>{const h=c.querySelector(':scope > .sec-h')||c.firstElementChild;if(!h||h.dataset.czk)return;const k=key(i,h);h.dataset.czk=k;c.classList.add('cz');
    const body=[...c.children].filter(x=>x!==h);const lst=body.find(x=>x.children&&x.children.length>1);const n=lst?lst.children.length:0;
    const tgt=h.querySelector('h2,h3')||h;if(n>1&&!tgt.querySelector('.czn')&&view==='ballina'){const sp=document.createElement('span');sp.className='czn';sp.textContent=' · '+n;tgt.appendChild(sp)}
    h.setAttribute('role','button');h.tabIndex=0;h.classList.add('cz-h');if(!h.querySelector('.cz-a')){const a=document.createElement('span');a.className='cz-a';a.innerHTML=ico('chev');h.appendChild(a)}
    const open=k in st?!!st[k]:(mob?i===0:true);setOpen(c,h,open,false);
    const tog=e=>{if(e.target.closest('a,button:not(.cz-h),input,select,textarea'))return;setOpen(c,h,c.classList.contains('cz-off'),true)};
    h.addEventListener('click',tog);h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tog(e)}})});
  if(cand.length>1&&!v.querySelector('.cz-all')){const b=document.createElement('button');b.type='button';b.className='btn line sm cz-all';
    const upd=()=>{const anyOff=cand.some(c=>c.classList.contains('cz-off'));b.textContent=anyOff?L5('Hap të gjitha','Alles öffnen','Open all'):L5('Mbyll të gjitha','Alles schliessen','Close all')};upd();
    b.onclick=()=>{const anyOff=cand.some(c=>c.classList.contains('cz-off'));cand.forEach(c=>{const h=c.querySelector('[data-czk]');if(h)setOpen(c,h,anyOff,true)});upd()};
    cand.forEach(c=>c.addEventListener('click',()=>setTimeout(upd,0)));cand[0].before(b)}
  /* über die Suche oder einen Link zu einem Teil: von selbst öffnen */
  const hash=location.hash.split('/')[1];if(hash){const t0=v.querySelector('#'+CSS.escape(hash));const c=t0&&t0.closest('.cz');if(c){const h=c.querySelector('[data-czk]');if(h)setOpen(c,h,true,false)}}}
function renderView(anim){
  const v=$('#view');const fn=RV[S.view]||RV.ballina;
  if(S.view!=='pema')S.tree=null;
  /* Einstellungen: angefangene Eingaben und die Schreibstelle bleiben, wenn die Seite neu gezeichnet wird */
  let keepF=null;if(S.view==='cilesimet'&&v.dataset.v==='cilesimet'){const ae=document.activeElement;keepF={a:ae&&v.contains(ae)?ae.id:'',vals:{}};['c_fam','c_vil','c_aut','c_wa','c_mail','c_link'].forEach(id=>{const e=v.querySelector('#'+id);if(e&&e.value!==e.defaultValue)keepF.vals[id]=e.value});
    if(keepF.a){const e=v.querySelector('#'+keepF.a);try{keepF.s=e.selectionStart;keepF.e=e.selectionEnd}catch(x){}}}
  v.innerHTML=fn();
  if(keepF){for(const [id,val] of Object.entries(keepF.vals)){const e=v.querySelector('#'+id);if(e)e.value=val}if(keepF.a){const e=v.querySelector('#'+keepF.a);if(e){e.focus({preventScroll:true});try{if(keepF.s!=null)e.setSelectionRange(keepF.s,keepF.e)}catch(x){}}}}
  v.dataset.v=S.view;
  if(anim){v.style.animation='none';v.offsetHeight;v.style.animation=''}
  const ok=S.view==='cilesimet'||(S.loaded&&S.P.size);
  if(ok){try{(RV[S.view+'_after']||(()=>{}))(v,anim)}catch(e){console.error(e)}}
  countUp(v);growBars(v);try{collapsify(v)}catch(e){console.error(e)}
  S.firstAnim=false;
}
const loadingHTML=()=>`<div style="display:grid;gap:14px;max-width:560px;margin:60px auto"><p class="muted" id="ldtx">${esc(t('loading'))}</p><div class="skel" style="width:70%"></div><div class="skel"></div><div class="skel" style="width:85%"></div></div>`;
const emptyHTML=()=>`<div class="empty"><h3>${esc(t('emptyT'))}</h3><p>${esc(t('emptyX'))}</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px">${S.canWrite?`<button class="btn" id="e_first">${ico('plus')}${esc(t('first'))}</button>`:''}<button class="btn line" data-go="cilesimet">${ico('upload')}${esc(t('c_load'))}</button></div></div>`;
document.addEventListener('click',e=>{if(e.target.closest('#e_first'))personForm({parent:''})});
/* Laden fehlgeschlagen: nie «leer» zeigen, die Personen sind ja noch da */
const errHTML=()=>`<div class="empty"><h3>${esc(L5('Të dhënat nuk u ngarkuan.','Die Daten konnten nicht geladen werden.','The data could not be loaded.','Les données n’ont pas pu être chargées.','Non è stato possibile caricare i dati.'))}</h3><p>${esc(L5('Personat e tu janë ruajtur në mënyrë të sigurt. Kontrollo lidhjen me internetin dhe provo përsëri.','Deine Personen sind sicher gespeichert. Prüf die Internetverbindung und versuch es nochmals.','The people in your tree are safely stored. Check your internet connection and try again.','Les personnes de votre arbre sont bien enregistrées. Vérifiez votre connexion internet et réessayez.','Le persone del tuo albero sono al sicuro. Controlla la connessione a internet e riprova.'))}</p><div style="display:flex;justify-content:center;margin-top:18px"><button class="btn" id="e_retry">${ico('refresh')}${esc(L5('Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova'))}</button></div></div>`;
document.addEventListener('click',e=>{if(e.target.closest('#e_retry')){if(S.db){S.loaded=false;S.loadErr=false;renderView(false);subPersons(S.db)}else location.reload()}});
const blocked=()=>{if(S.loadErr&&!S.P.size){toast(L5('Prit derisa të ngarkohen të dhënat.','Warte, bis die Daten geladen sind.','Wait until the data has loaded.','Attendez que les données soient chargées.','Aspetta che i dati siano caricati.'),null,{err:1});return true}return false};
const guard=()=>!S.loaded?loadingHTML():S.loadErr&&!S.P.size?errHTML():!S.P.size?emptyHTML():'';

/* ---- Lebensbaum im Kreuzstich ---- */
function lifeTree(anim){
  const c=14,pts=new Map();const put=(x,y,k)=>{pts.set(x+'_'+y,[x,y,k]);pts.set((2*c-x)+'_'+y,[2*c-x,y,k])};
  for(let y=1;y<=5;y++)put(c,y,'r');for(let x=c-2;x<=c+2;x++)put(x,3,'r');put(c,3,'k');
  [[c-1,2],[c-1,4],[c-2,1],[c-2,5]].forEach(([x,y])=>put(x,y,'k'));
  for(let y=6;y<=31;y++)put(c,y,'k');
  [[29,8],[23,7],[17,6],[11,4]].forEach(([y0,L])=>{
    for(let i=1;i<=L;i++)put(c-i,y0-i,'k');
    for(let i=2;i<L;i+=2){put(c-i,y0-i+1,'r');put(c-i-1,y0-i,'r')}
    const x=c-L-1,fy=y0-L-1;put(x,fy,'k');put(x,fy-1,'r');put(x-1,fy,'r');put(x+1,fy,'r');put(x,fy+1,'r');put(x-1,fy-1,'r');put(x+1,fy+1,'r');put(x-1,fy+1,'k');put(x+1,fy-1,'k');
  });
  for(let x=c-3;x<=c;x++)put(x,32,'k');for(let x=c-5;x<=c;x++)put(x,33,x%2?'r':'k');for(let x=c-7;x<=c;x++)put(x,34,'k');
  [[2,30],[3,30],[1,31],[2,31],[3,31],[4,31],[2,32],[3,32],[4,32],[3,33]].forEach(([x,y])=>put(x,y,'r'));put(5,31,'k');put(4,30,'k');
  const s=10;let out='';const arr=[...pts.values()].sort((a,b)=>b[1]-a[1]);
  arr.forEach(([x,y,k],i)=>{const d=anim&&!RM?((34-y)*0.045+Math.abs(x-c)*0.012+0.15).toFixed(3):0;const px=x*s+2,py=y*s+2,w=s-4;
    out+=`<path class="${anim&&!RM?'st':''}" style="--d:${d}s;stroke:${k==='r'?'var(--red)':'var(--st)'}" d="M${px} ${py}l${w} ${w}M${px+w} ${py}l-${w} ${w}"/>`});
  return `<svg viewBox="0 0 290 352" role="img" aria-label="${esc(t('stitched'))}" style="stroke-width:3.2;stroke-linecap:round">${out}</svg>`;
}

/* ---- Ballina ---- */
const nameKey=n=>norm(n).replace(/y/g,'u').replace(/(ja|ia|a|i|e)$/,'');
/* Frauen und Männer getrennt zählen (Emin ≠ Emine), ähnliche Schreibweisen zusammen (y wie u) */
const nameGKey=p=>nameKey(p.n)+'|'+(p.g||'');
function repeatedNames(){const m=new Map();for(const p of S.P.values()){if(p.hid)continue;if(nameKey(p.n).length<3)continue;let k=nameGKey(p);if(!m.has(k))m.set(k,{k,n:new Map(),c:0,gens:new Set()});const o=m.get(k);o.c++;o.n.set(p.n,(o.n.get(p.n)||0)+1);o.gens.add(D.gen.get(p.id))}
  return [...m.values()].filter(o=>o.c>1&&o.gens.size>1).map(o=>({k:o.k,n:[...o.n.entries()].sort((a,b)=>b[1]-a[1])[0][0],c:o.c,forms:[...o.n.keys()]})).sort((a,b)=>b.c-a.c||a.n.localeCompare(b.n))}
/* Ein Name zum Antippen: wer so heisst, nach Generation, mit den Eltern */
function nameList(k){const ps=[...S.P.values()].filter(p=>!p.hid&&nameGKey(p)===k).sort((a,b)=>(D.gen.get(a.id)-D.gen.get(b.id))||((+a.by||9999)-(+b.by||9999)));if(!ps.length)return;
  const forms=[...new Set(ps.map(p=>p.n))];let cg=0;
  dialog({title:forms.join(' / ')+' · '+ps.length,body:`${forms.length>1?`<p class="muted" style="margin:0 0 10px;font-size:14px">${esc(L5('Shkrime të ngjashme numërohen bashkë.','Ähnliche Schreibweisen werden zusammen gezählt.','Similar spellings are counted together.','Les orthographes proches sont comptées ensemble.','Le grafie simili sono contate insieme.'))}</p>`:''}<div class="pick">${ps.map(p=>{const g=D.gen.get(p.id);const h=g!==cg?`<div class="gh">${esc(t('gen',g))}</div>`:'';cg=g;return h+`<button data-pid="${esc(p.id)}">${av(p.id,40)}<span><b>${esc(fullName(p))}${p.by?' · '+esc(p.by):''}</b><small>${esc(childPhrase(p.id)||t('rootP'))}</small></span></button>`}).join('')}</div>`,
    onMount:w=>w.addEventListener('click',e=>{const b=e.target.closest('[data-pid]');if(b){const id=b.dataset.pid;closeDlg();setTimeout(()=>openProfile(id),40)}})})}
function upcoming(){const now=new Date();now.setHours(0,0,0,0);const ev=[];
  for(const p of S.P.values()){[['bd','b'],['dd','d']].forEach(([f,k])=>{const v=p[f];if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return;const [Y,M,Dd]=v.split('-').map(Number);
    let nx=new Date(now.getFullYear(),M-1,Dd);if(nx<now)nx=new Date(now.getFullYear()+1,M-1,Dd);const days=Math.round((nx-now)/864e5);
    if(k==='b'&&!alive(p))return;ev.push({id:p.id,k,date:nx,days,years:nx.getFullYear()-Y,M,D:Dd})});
    /* Geburtstag des Ehepartners, wenn er nicht selbst im Baum ist */
    const sb=p.spBd;if(/^\d{4}-\d{2}-\d{2}$/.test(sb||'')&&p.sp&&!(p.spId&&P(p.spId))){const [Y,M,Dd]=sb.split('-').map(Number);let nx=new Date(now.getFullYear(),M-1,Dd);if(nx<now)nx=new Date(now.getFullYear()+1,M-1,Dd);
      ev.push({id:p.id,k:'b',sp:1,nm:String(p.sp).replace(/\s*\(.*?\)\s*/g,' ').trim(),date:nx,days:Math.round((nx-now)/864e5),years:nx.getFullYear()-Y,M,D:Dd,src:sb})}}
  return ev.sort((a,b)=>a.days-b.days)}
function whenTxt(d){return d===0?t('e_today'):d===1?t('e_tom'):t('e_in',d)}
function evTxt(e){return e.k==='b'?t('e_turns',e.years):t('e_mem',e.years)}

/* ---- Startseite: gemalter Baum, Namen wachsen von unten nach oben ---- */
const LV=[[89,[]],[74,[27,75]],[63,[12,31,69,88]],[52,[20,80]],[42,[11,30,70,89]],[32,[22,78]],[22,[30,70]],[12,[]]];
function heroNames(){
  const root=D.root;if(!root||!P(root))return [];
  const L=LV.length,maxG=Math.max(1,D.maxGen);const inFam=id=>D.gen.has(id);
  const level=g=>maxG<=1?0:Math.round((g-1)*(L-1)/(maxG-1));
  let tip=S.me&&inFam(S.me)?S.me:'';
  if(!tip){let best='';for(const id of D.gen.keys()){if(!best||D.gen.get(id)>D.gen.get(best)||(D.gen.get(id)===D.gen.get(best)&&descOf(chain(id).slice(-2)[0]||id).length>descOf(chain(best).slice(-2)[0]||best).length))best=id}tip=best||root}
  const anc=new Set(S.me&&tip===S.me?chain(tip):[]);const line=chain(tip).reverse();{let c=tip;for(let k=0;k<3;k++){const ks=kidsOf(c);if(!ks.length)break;c=ks.slice().sort((x,y)=>descOf(y).length-descOf(x).length)[0];line.push(c)}}const used=new Set(line);const out=[];const taken=new Set();
  line.forEach(id=>{const lv=level(D.gen.get(id));if(taken.has(lv))return;taken.add(lv);out.push({id,lv,x:50,cls:[id===root?'root':'',id===S.me?'me':'',anc.has(id)&&id!==S.me?'ln':''].join(' ').trim()})});
  const dc=new Map();const dn=id=>{if(!dc.has(id))dc.set(id,descOf(id).length);return dc.get(id)};
  for(let lv=1;lv<L;lv++){const xs=LV[lv][1];if(!xs.length)continue;
    const cand=[...D.gen.keys()].filter(id=>!used.has(id)&&level(D.gen.get(id))===lv).sort((a,b)=>dn(b)-dn(a)||(P(a).n||'').localeCompare(P(b).n||''));
    xs.forEach((x,i)=>{const c=cand[i];if(!c)return;used.add(c);out.push({id:c,lv,x,cls:(c===S.me?'me ':'')+((x<16||x>84)?'far':'')})})}
  return out.map(o=>({...o,y:LV[o.lv][0]}));
}
const orn=()=>`<svg class="orn" viewBox="0 0 240 24" aria-hidden="true"><path d="M4 12H90M150 12H236"/><path d="M94 12c6-9 13-9 18 0 5 9 12 9 18 0 6-9 13-9 18 0M94 12c6 9 13 9 18 0 5-9 12-9 18 0 6 9 13 9 18 0" style="stroke-width:1.1"/><circle cx="112" cy="12" r="2"/><circle cx="130" cy="12" r="2"/><circle class="r" cx="121" cy="12" r="1.6"/><circle cx="94" cy="12" r="2.4"/><circle cx="148" cy="12" r="2.4"/></svg>`;
const famsJoin=()=>{const f=(S.meta.fams&&S.meta.fams.length?S.meta.fams:[]);return f.length>1?f.slice(0,-1).join(', ')+' '+t('w_and')+' '+f[f.length-1]:f[0]};
function myLineHTML(){
  const me=P(S.me);
  if(!me||!D.gen.has(S.me)){const g=!S.me&&P(S.meGuess);if(!g)return '';const pn=parentName(g.id);
    return `<div class="myline guess" id="myline"><p class="ml-k">${esc(L5('A je ti','Bist du','Are you','Êtes-vous','Sei tu'))}</p><h3>${esc(fullName(g))}?</h3>${pn?`<p class="ml-t">${esc(t('child_of',pn))}</p>`:''}
      <div class="ml-acts"><button class="btn sm" id="ml_yes">${ico('star')}${esc(L5('Po, jam unë','Ja, das bin ich','Yes, that\'s me','Oui, c\'est moi','Sì, sono io'))}</button><button class="btn line sm" id="ml_no">${esc(L5('Jo','Nein','No','Non','No'))}</button></div></div>`}
  const line=chain(S.me).reverse();const n=line.length;const spMe=S.meSp&&me.sp;const myN=spMe?String(me.sp).trim().split(/\s+/)[0]:me.hid?'':me.n;
  const gw=n===1?L5('brez','Generation','generation','génération','generazione'):L5('breza','Generationen','generations','générations','generazioni');
  return `<div class="myline" id="myline"><div class="ml-h">${av(me.id,46)}<div><p class="ml-k">${esc(L5('Mirë se erdhe','Willkommen','Welcome','Bienvenue',me.g==='f'?'Benvenuta':'Benvenuto'))}</p>${myN?`<h3>${esc(myN)}!</h3>`:''}</div></div>
    <p class="ml-t">${esc(spMe?L5('Kjo është linja e familjes tënde','Das ist die Linie deiner Familie','This is your family\'s line','Voici la lignée de votre famille','Questa è la linea della tua famiglia'):L5('Kjo është linja jote','Das ist deine Linie','This is your line','Voici votre lignée','Questa è la tua linea'))} · ${n} ${esc(gw)}</p>
    <ol class="ml-path">${line.map(id=>`<li><button class="${id===S.me&&!spMe?'me':id===D.root?'root':''}" data-open="${esc(id)}">${id===S.me&&!spMe?ico('star'):''}${esc(id===S.me&&me.hid?L5('Ti','Du','You','Vous','Tu'):(P(id)||{}).n||'?')}</button></li>`).join('')}${spMe?`<li><button class="me" data-open="${esc(me.id)}">${ico('star')}${esc(myN)}</button></li>`:''}</ol>
    <div class="ml-acts">${!spMe&&cousinsOf(me.id).length?`<button class="btn line sm" id="ml_cous">${ico('anetaret')}${esc(L5('Kushërinjtë e mi','Meine Cousins','My cousins','Mes cousins','I miei cugini'))} · ${cousinsOf(me.id).length}</button>`:''}<button class="btn sm" id="ml_tree">${ico('pema')}${esc(L5('Shiko në pemë','Im Baum zeigen','Show in the tree','Voir dans l\'arbre','Vedi nell\'albero'))}</button><button class="btn line sm" id="ml_not">${esc(L5('Nuk je ti?','Nicht du?','Not you?','Ce n\'est pas vous ?','Non sei tu?'))}</button></div></div>`}
function heroHTML(total,title){
  const w=String(title||'').trim().split(/\s+/);const h1=w.length>1?`${esc(w[0])}<span>${esc(w.slice(1).join(' '))}</span>`:`Trungu<span>${esc(title||'Familjar')}</span>`;
  const anim=!S.heroDone&&!RM;S.heroDone=true;
  const names=heroNames();
  const lab=names.map(o=>{const p=P(o.id);const d=(1.1+o.lv*.34+(o.x===50?0:.14)).toFixed(2);
    return `<span class="gl" style="--x:${o.x}%;--y:${o.y}%;--d:${d}s"></span><button class="hn ${o.cls}" style="--x:${o.x}%;--y:${o.y}%;--d:${d}s" data-open="${esc(o.id)}" title="${esc(fullName(p))}">${/\bme\b/.test(o.cls)?ico('star'):''}${esc(p.n||'?')}</button>`}).join('');
  return `<section class="hero2">
  <div class="h-txt">
    <div class="eyebrow">Trungu Familjar</div>
    <h1>${h1}</h1>
    ${orn()}
    <p class="h-fams">${esc(t('h_fams',famsJoin()))} · ${esc(S.meta.village||'')}</p>
    <p class="h-meta">${esc(t('h_meta',fmtN(total),D.maxGen))}</p>
    <button type="button" class="whois" id="h_who">${ico('rreth')}<span>${esc(L5('Kush jemi ne?','Wer sind wir?','Who are we?','Qui sommes-nous ?','Chi siamo?'))}</span></button>
    ${myLineHTML()}
    <div class="cta"><button class="btn" data-go="pema">${ico('pema')}${esc(t('openTree'))}</button><button class="btn line" data-go="libri">${ico('libri')}${esc(t('nav_libri'))}</button><button class="btn line" data-go="posteri">${ico('posteri')}${esc(t('nav_posteri'))}</button><button class="btn line" data-go="lidhja">${ico('lidhja')}${esc(t('findRel'))}</button>${window.TF_CHECK?'':`<button class="btn line" data-go="kuizi">${ico('kuizi')}${esc(t('nav_kuizi'))}</button><button class="btn line" data-go="udhetimi">${ico('udhetimi')}${esc(t('nav_udhetimi'))}</button>`}</div>
  </div>
  <div class="h-tree${anim?' anim':''}" id="htree" role="img" aria-label="${esc(t('h_tree'))}">
    <div class="sway"><img class="t-light" src="${AS('art/poster_oak.jpg')}" alt="" decoding="async"><img class="t-dark" src="${AS('art/tree_gold_hero.jpg')}" alt="" decoding="async">${lab}</div>
    <button class="h-replay" id="h_replay" aria-label="${esc(t('h_replay'))}" title="${esc(t('h_replay'))}">${ico('refresh')}</button>
  </div>
</section>`}
/* ---- Startseite: Äste zum Antippen, mit Pfad und Zurück ---- */
const kidsW=(n,ids)=>n===1?L5('fëmijë','Kind','child','enfant',(P(ids&&ids[0])||{}).g==='f'?'figlia':'figlio'):L5('fëmijë','Kinder','children','enfants','figli');
function brCard(x,col){const ds=descOf(x);const g0=D.gen.get(x);const mg=Math.max(g0,...ds.map(y=>D.gen.get(y)));const per=[];for(let gg=g0;gg<=D.maxGen;gg++)per.push(ds.filter(y=>D.gen.get(y)===gg).length+(gg===g0?1:0));const pm=Math.max(1,...per);const p=P(x);const nk=kidsOf(x).length;
  return `<div class="card-b" role="button" tabindex="0" data-drill="${esc(x)}" aria-label="${esc(fullName(p))}"><span class="stripe" style="background:${col}"></span><h3>${esc(p.n)}${p.nk?` <span class="muted" style="font-size:.7em">«${esc(p.nk)}»</span>`:''}</h3><div class="big num" data-count="${ds.length}">${ds.length}</div><div class="k">${esc(t(ds.length===1?'desc_1':'desc','').trim())} · ${esc(t('deep',mg))} · ${nk} ${esc(kidsW(nk,kidsOf(x)))}</div><div class="mini">${per.map(n=>`<i style="height:${Math.max(6,n/pm*100)}%"></i>`).join('')}</div>
    <div class="cb-acts"><button class="chip sm" data-cbt="${esc(x)}">${ico('pema')}${esc(L5('Në pemë','Im Baum','In the tree','Dans l\'arbre','Nell\'albero'))}</button><button class="chip sm" data-cbp="${esc(x)}">${ico('user')}${esc(L5('Profili','Profil','Profile','Profil','Profilo'))}</button></div></div>`}
function brSectionHTML(){if(!D.brs.length)return '';S.brPath=(S.brPath||[]).filter(id=>S.P.has(id));const path=S.brPath;const cur=path[path.length-1];
  const colOf=id=>{const i=D.br.get(id);return BRC[(i==null?0:i)%BRC.length]};
  let head,body;
  if(!cur){head=`<div class="sec-h"><div><h2>${esc(t('brTitle'))}</h2><p>${esc(t('brText',P(D.split).n))}</p></div></div>`;
    body=`<div class="branches">${D.brs.map((b,i)=>brCard(b,BRC[i%BRC.length])).join('')}</div>`}
  else{const p=P(cur);const ks=kidsOf(cur);const big=ks.filter(k=>kidsOf(k).length),leaf=ks.filter(k=>!kidsOf(k).length);
    const crumbs=[`<button data-brgo="0">${esc(P(D.split).n)}</button>`,...path.map((id,i)=>i===path.length-1?`<b>${esc(P(id).n)}</b>`:`<button data-brgo="${i+1}">${esc(P(id).n)}</button>`)].join('<i aria-hidden="true">›</i>');
    head=`<div class="brnav"><button class="btn line sm" data-brback>${ico('chevl')}${esc(L5('Kthehu','Zurück','Back','Retour','Indietro'))}</button><nav class="brcrumb" aria-label="${esc(L5('Rruga','Pfad','Path','Chemin','Percorso'))}">${crumbs}</nav></div>
      <div class="sec-h"><div><h2>${esc(fullName(p))}${p.nk?` <span class="muted" style="font-size:.6em">«${esc(p.nk)}»</span>`:''}</h2><p>${esc(childPhrase(cur)||'')}${childPhrase(cur)?' · ':''}${ks.length} ${esc(kidsW(ks.length,ks))} · ${descOf(cur).length} ${esc(t(descOf(cur).length===1?'desc_1':'desc','').trim())} · ${esc(t('gen',D.gen.get(cur)))}</p></div><button class="btn soft sm" data-cbp="${esc(cur)}">${ico('user')}${esc(L5('Profili','Profil','Profile','Profil','Profilo'))}</button></div>`;
    body=(big.length?`<div class="branches">${big.map(k=>brCard(k,colOf(k))).join('')}</div>`:'')+
      (leaf.length?`<div class="brleaf"><h4>${esc(big.length?L5('Pa pasardhës (deri tani)','Ohne Nachkommen (bisher)','Without descendants (so far)','Sans descendants (pour l\'instant)','Senza discendenti (finora)'):L5('Fëmijët','Kinder','Children','Enfants','Figli'))}</h4><div class="pchips">${leaf.map(pchip).join('')}</div></div>`:'')+
      (!ks.length?`<p class="muted">${esc(t('nokids'))}</p>`:'')}
  return `<section class="sec" id="brsec">${head}${body}</section>`}
function brRender(push){const el=$('#brsec');if(!el)return;el.outerHTML=brSectionHTML();const n=$('#brsec');brWire(n);n.querySelectorAll('[data-count]').forEach(e=>{e.textContent=fmtN(+e.dataset.count)});
  if(push)hPush({br:S.brPath.slice()},'#ballina');
  const top=n.getBoundingClientRect().top;if(top<70||top>innerHeight*.6)scrollTo({top:scrollY+top-80,behavior:'smooth'})}
function brWire(root){if(!root)return;
  root.querySelectorAll('[data-drill]').forEach(c=>{const go1=()=>{const id=c.dataset.drill;if(!kidsOf(id).length){openProfile(id);return}S.brPath=[...(S.brPath||[]),id];brRender(true)};
    c.addEventListener('click',e=>{if(e.target.closest('[data-cbt],[data-cbp]'))return;go1()});c.addEventListener('keydown',e=>{if(e.target!==c)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();go1()}})});
  root.querySelectorAll('[data-cbt]').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.cbt;S.sel=id;S.tf=null;S.focusOn=id;go('pema')});
  root.querySelectorAll('[data-cbp]').forEach(b=>b.onclick=e=>{e.stopPropagation();openProfile(b.dataset.cbp)});
  root.querySelectorAll('[data-brgo]').forEach(b=>b.onclick=()=>{S.brPath=S.brPath.slice(0,+b.dataset.brgo);brRender(true)});
  root.querySelector('[data-brback]')?.addEventListener('click',()=>{if(history.state&&history.state.br)history.back();else{S.brPath=S.brPath.slice(0,-1);brRender(false)}})}
addEventListener('popstate',e=>{if(e.tfH||S.view!=='ballina')return;const p=(history.state&&history.state.br)||[];if(JSON.stringify(p)!==JSON.stringify(S.brPath||[])){S.brPath=p.filter(id=>S.P.has(id));brRender(false)}});
RV.ballina=()=>{const g=guard();if(g)return g;
  const r=P(D.root);const total=S.P.size;const fams=[...S.P.values()].filter(p=>!p.hid&&(kidsOf(p.id).length||(p.um||0)+(p.uf||0)>0)).length;const un=[...S.P.values()].reduce((a,p)=>a+(p.um||0)+(p.uf||0),0);
  const gens=[];for(let i=1;i<=D.maxGen;i++)gens.push([...D.gen.entries()].filter(([,g])=>g===i).map(([id])=>id));
  const gmax=Math.max(...gens.map(a=>a.length));
  const title=S.meta.title||'';
  const names=repeatedNames().slice(0,14);const ev=upcoming().slice(0,4);
  /* Familien-Version: alle Personen mit fehlenden Kindernamen, der Pfeil öffnet gleich «Dërgo plotësim» */
  const famQ=!!OFF&&NAV.includes('dergo')&&!!window.TF&&!!TF.sendKid;
  const tasks=famQ?[...D.issues.unnamed.map(id=>[id,unnamedText(P(id))]),...D.issues.unk.map(id=>[id,t('unk')])].filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i).slice(0,8)
    :[...D.issues.unnamed.slice(0,2).map(id=>[id,unnamedText(P(id))]),...D.issues.unk.slice(0,2).map(id=>[id,t('unk')])].slice(0,4);
  const onlyOn=!window.TF_CLOUD&&!OFF&&S.canWrite?`<p class="onlyon">${ico('refresh')}<span>${esc(L5('Ndryshimet bëji vetëm në versionin online. Ky aplikacion merr gjendjen prej andej.','Änderungen bitte nur online machen. Diese App übernimmt den Stand von dort.','Please make changes only in the online version. This app takes the data from there.'))}</span></p>`:'';
  const chk=window.TF_CHECK?(a=>`<section class="chkban"><h2>${ico('search')}${esc(L5('Ky është versioni për kontroll','Das ist die Version zum Prüfen','This is the version for checking'))}</h2><p>${esc(L5('Pema nuk është ende e plotë. Ju lutem, kontrolloni emrat dhe të dhënat te «Anëtarët» dhe dërgoni korrigjimet.','Der Baum ist noch nicht ganz fertig. Bitte prüft die Namen und Daten unter «Mitglieder» und schickt Korrekturen.','The tree is not finished yet. Please check the names and data under «Members» and send corrections.'))}</p><p><b>${esc(L5('Mos e shkarkoni ende asgjë.','Bitte noch nichts herunterladen.','Please do not download anything yet.'))}</b> ${esc(L5(`Kur pema të jetë gati, ${/[bcçdfghjklmnpqrstvxz]$/i.test(a)?a+'i':a} ju dërgon lidhjen e plotë.`,`Wenn der Baum fertig ist, schickt ${a} euch den ganzen Link.`,`When the tree is ready, ${a} will send you the full link.`))}</p><div class="row"><button class="btn" data-go="anetaret">${ico('anetaret')}${esc(L5('Shiko anëtarët','Mitglieder ansehen','See the members'))}</button><button class="btn line" data-go="pema">${ico('pema')}${esc(L5('Shiko pemën','Baum ansehen','See the tree'))}</button>${TF.admWaHTML?TF.admWaHTML():''}</div></section>${chkMineHTML()}`)(String((S.meta&&S.meta.author)||'').trim().split(/\s+/)[0]||'Admin'):'';
  return `${chk}${onlyOn}
${heroHTML(total,title)}
<div class="kpis">
  <div class="kpi"><div class="v num" data-count="${total}">${fmtN(total)}</div><div class="l">${esc(t('k_members'))}</div></div>
  <div class="kpi"><div class="v num" data-count="${D.maxGen}">${D.maxGen}</div><div class="l">${esc(t('k_gens'))}</div></div>
  <div class="kpi"><div class="v num" data-count="${fams}">${fams}</div><div class="l">${esc(t('k_fams'))}</div></div>
  <div class="kpi"><div class="v num" data-count="${un}">${un}</div><div class="l">${esc(t('k_unnamed'))}</div></div>
  <div class="kpi ring">${ring(D.pct)}<div><div class="v num" data-count="${D.pct}" data-suf="%">${D.pct}%</div><div class="l">${esc(t('k_done'))}</div></div></div>
</div>
<!--after-kpis-->${!P(S.me)&&!(S.meGuess&&P(S.meGuess))?`<div class="meme"><div class="t"><h3>${esc(t('meTitle'))}</h3><p>${esc(t('meText'))}</p></div><button class="btn" id="h_me">${ico('star')}${esc(t('meChoose'))}</button>${S.canWrite?`<button class="btn line" id="h_meadd">${ico('plus')}${esc(t('meAdd'))}</button>`:''}</div>`:''}
<section class="sec">
  <div class="sec-h"><div><h2>${esc(t('gensTitle'))}</h2><p>${esc(t('gensText'))}</p></div></div>
  <div class="gens">${gens.map((a,i)=>`<button class="gen" data-gen="${i+1}" title="${esc(a.slice(0,8).map(id=>P(id).n).join(', '))}"><span class="g">${esc(t('gen',i+1))}</span><span class="bar"><i data-w="${Math.max(2,a.length/gmax*100)}"></i></span><span class="n num">${a.length}</span></button>`).join('')}</div>
</section>
${brSectionHTML()}
${names.length?`<section class="sec"><div class="sec-h"><div><h2>${esc(t('namesTitle'))}</h2><p>${esc(t('namesText'))}</p></div></div><div class="names">${names.map(o=>`<button type="button" class="nm" data-nk="${esc(o.k)}">${esc(o.n)} <b>×${o.c}</b></button>`).join('')}</div></section>`:''}
<section class="sec split2">
  <div class="card"><div class="sec-h" style="margin-bottom:6px"><div><h3>${esc(t('todoTitle'))}</h3><p>${esc(famQ?L5('Këtu mungojnë emra. A i di? Na i dërgo.','Hier fehlen noch Namen. Kennst du sie? Schick sie uns.','Some names are missing here. Do you know them? Send them to us.','Il manque encore des noms ici. Vous les connaissez ? Envoyez-les-nous.','Qui mancano ancora dei nomi. Li conosci? Inviaceli.'):t('todoText',D.open))}</p></div>${NAV.includes('plotesimi')?`<button class="btn soft sm" data-go="plotesimi">${esc(t('todoAll'))}</button>`:''}</div>
    ${tasks.map(([id,txt])=>`<div class="task">${av(id,38)}<div class="tx"><b>${esc(fullName(P(id)))}</b><small>${esc(txt)}</small></div><button class="ib" ${famQ?`data-sendkid="${esc(id)}"`:`data-open="${esc(id)}"`} aria-label="${esc(P(id).n)}">${ico('arrow')}</button></div>`).join('')||`<p class="muted">${esc(t('d_done'))}</p>`}</div>
  <div class="card"><div class="sec-h" style="margin-bottom:6px"><div><h3>${esc(t('datesTitle'))}</h3></div><button class="btn soft sm" data-go="datat">${ico('datat')}${esc(t('nav_datat'))}</button></div>
    ${ev.length?ev.map(e=>`<div class="task">${e.sp?`<span class="av u" style="width:38px;height:38px">${esc((e.nm[0]||'?').toUpperCase())}</span>`:av(e.id,38)}<div class="tx"><b>${esc(e.sp?e.nm:fullName(P(e.id)))}</b><small>${esc(whenTxt(e.days))} · ${esc(evTxt(e))}</small></div></div>`).join(''):`<p class="muted">${esc(t('datesNone'))}</p>`}</div>
</section>
${recentHTML()}
<div class="foot-band">${band()}<p class="src">${esc(t('srcNote'))}</p></div>`};
function recentHTML(){if(TF.newsHTML&&TF.newsHTML())return '';const a=[...S.P.values()].filter(p=>p.t).sort((x,y)=>y.t-x.t).slice(0,6);if(!a.length)return '';const fmt=ms=>{const d=Math.floor((Date.now()-ms)/864e5);return d<=0?t('e_today'):d===1?L5('dje','gestern','yesterday','hier','ieri'):L5(`para ${d} ditësh`,`vor ${d} Tagen`,`${d} days ago`,`il y a ${d} jours`,`${d} giorni fa`)};
  return `<section class="sec"><div class="sec-h"><div><h2>${esc(t('act_title'))}</h2><p>${esc(t('act_text'))}</p></div></div><div class="plist">${a.map(p=>`<button class="prow" data-open="${esc(p.id)}">${av(p.id)}<span class="tx"><b>${esc(fullName(p))}</b><small>${esc((p.c&&Math.abs(p.t-p.c)<5000?t('act_new'):t('act_edit'))+' · '+fmt(p.t))}</small></span></button>`).join('')}</div></section>`}
RV.ballina_after=v=>{
  v.querySelector('[data-nwall]')?.addEventListener('click',e=>{const x=v.querySelector('.nw-x');if(x){x.hidden=false;x.style.display='contents'}e.currentTarget.remove()});
  v.querySelector('#h_replay')?.addEventListener('click',()=>{const h=v.querySelector('#htree');h.classList.remove('anim');void h.offsetWidth;h.classList.add('anim')});
  v.querySelector('#h_me')?.addEventListener('click',chooseMe);
  v.querySelectorAll('[data-nk]').forEach(b=>b.onclick=()=>nameList(b.dataset.nk));
  v.querySelector('#ml_cous')?.addEventListener('click',()=>{S.cousAll=S.me;openProfile(S.me);setTimeout(()=>{const c=document.querySelector('#sheet #p_cous');if(c)c.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})},280)});
  v.querySelector('#ml_yes')?.addEventListener('click',()=>{meSet(S.meGuess);confetti();refresh()});
  v.querySelector('#ml_no')?.addEventListener('click',()=>{meSet('');refresh()});
  v.querySelector('#ml_not')?.addEventListener('click',chooseMe);
  v.querySelector('#ml_tree')?.addEventListener('click',()=>{S.sel=S.me;S.tf=null;S.focusOn=S.me;go('pema')});
  v.querySelector('#h_meadd')?.addEventListener('click',()=>personForm({parent:'',setMe:true}));
  v.querySelectorAll('[data-gen]').forEach(b=>b.addEventListener('click',()=>{S.F={...S.F,gen:b.dataset.gen,q:'',g:'',open:false,br:''};go('anetaret')}));
  brWire(v.querySelector('#brsec'));
};

/* ---------- Pema: Äste (Karten) und Kreis ---------- */
let NW=178,NH=54,CW=226,RH=66;
const sizeNodes=compact=>{const sp=S.spouses?16:0;if(compact){NW=140;NH=50+sp;CW=176;RH=58+sp}else{NW=178;NH=54+sp;CW=226;RH=66+sp}};
function layoutDeg(){
  const pos=new Map();let y=0;const maxD=S.depth||99;const dir=S.dir||'side';
  const place=(id,d)=>{const ks=(S.collapsed.has(id)||d+1>=maxD)?[]:vkids(id);
    if(!ks.length){pos.set(id,{s:y,d});y++;return pos.get(id).s}
    const ys=ks.map(k=>place(k,d+1));const yy=(ys[0]+ys[ys.length-1])/2;pos.set(id,{s:yy,d});return yy};
  (S.start&&S.P.has(S.start)?[S.start]:D.top.filter(r=>!filtOn()||visKeep().keep.has(r))).forEach(r=>{place(r,0);y+=0.6});
  let md=0;for(const p of pos.values())md=Math.max(md,p.d);const GX=NW+20,GY=NH+70;
  for(const p of pos.values()){if(dir==='side'){p.x=p.d*CW;p.y=p.s*RH}else{p.x=p.s*GX;p.y=(dir==='top'?p.d:md-p.d)*GY+(dir==='bottom'?24:0)}}
  let w=0,h=0;for(const p of pos.values()){w=Math.max(w,p.x+NW);h=Math.max(h,p.y+NH+(dir==='top'?24:0))}
  return {pos,w,h};
}
function degSVG(L,forExport){
  const path=new Set(S.sel?chain(S.sel):[]);
  let ed='',nd='';
  for(const [id,p] of L.pos){
    const ks=(S.collapsed.has(id)||(S.depth&&p.d+1>=S.depth))?[]:vkids(id);const dir=S.dir||'side';
    for(const k of ks){const q=L.pos.get(k);if(!q)continue;let d;
      if(dir==='side'){const x1=p.x+NW+(forExport?0:14),y1=p.y+NH/2,x2=q.x,y2=q.y+NH/2,xm=(x1+x2)/2;d=`M${x1} ${y1}C${xm} ${y1} ${xm} ${y2} ${x2} ${y2}`}
      else{const x1=p.x+NW/2,x2=q.x+NW/2,y1=dir==='top'?p.y+NH+(forExport?0:28):p.y-(forExport?0:28),y2=dir==='top'?q.y:q.y+NH,ym=(y1+y2)/2;d=`M${x1} ${y1}C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}`}
      ed+=`<path class="ed${path.has(k)?' path':''}" d="${d}"/>`}
  }
  for(const [id,p] of L.pos){
    const o=P(id);const nk=vkids(id).length;const hidden=S.collapsed.has(id)||(S.depth&&p.d+1>=S.depth);
    const cls=['nd',id===S.sel?'sel':'',path.has(id)&&id!==S.sel?'path':'',id===S.me?'me':'',S.alive&&!alive(o)?'dead':'',window.TF_CHECKED&&window.TF_CHECKED.has(id)?'ck':''].join(' ');
    const mx=NW<170?13:17;let name=o.n;if(name.length>mx)name=name.slice(0,mx-1)+'…';
    let sub=o.nk?'«'+o.nk+'»':'';const y=years(o);if(y)sub=sub?sub+' · '+y:y;const pl=P(o.p);if(o.ln&&pl&&pl.ln&&norm(o.ln)!==norm(pl.ln))sub=sub?sub+' · '+o.ln:o.ln;if(!sub)sub=t('genS',D.gen.get(id));
    const ms=(NW<170?19:26)-(nk&&!forExport&&hidden?4:0);if(sub.length>ms&&y){let s2=y;const nkS=o.nk?' · «'+o.nk+'»':'';if((s2+nkS).length<=ms)s2+=nkS;sub=s2}if(sub.length>ms)sub=sub.slice(0,ms-1)+'…';
    const un=(o.um||0)+(o.uf||0);
    nd+=`<g class="${cls}" data-id="${esc(id)}" transform="translate(${p.x} ${p.y})"><rect class="b" width="${NW}" height="${NH}" rx="13"/><rect x="6" y="9" width="4.5" height="${NH-18}" rx="2.2" style="fill:${brFill(id)}"/>`+
      (()=>{const dy=S.spouses&&!spouseOf(o)?8:0;return `<text class="nm1" x="20" y="${24+dy}">${esc(name)}</text><text class="nm2" x="20" y="${41+dy}">${esc(sub)}</text>`})()+
      (S.spouses&&spouseOf(o)?(()=>{let sp=spouseShort(o);const mxs=(NW<170?16:22)-(nk&&!forExport&&hidden?6:0);if(sp.length>mxs)sp=sp.slice(0,mxs-1)+'…';return `<g class="spr"><circle cx="23.5" cy="${NH-15.5}" r="3.4"/><circle cx="28.5" cy="${NH-15.5}" r="3.4"/></g><text class="nm3" x="36" y="${NH-11.8}">${esc(sp)}</text>`})():'')+
      (o.unk?`<text class="q" x="${NW-10}" y="21" text-anchor="end">???</text>`:'')+
      (un?`<text class="q" x="${NW-10}" y="${o.unk?42:21}" text-anchor="end">+${un}</text>`:'')+
      (nk&&!forExport&&hidden?`<g class="pi" data-pid="${esc(id)}" transform="translate(${NW-17} ${NH-16})"><g class="pis"><circle class="hit" r="22"/><circle r="12.5"/><path transform="scale(1.2)" d="M0-4.6a2.6 2.6 0 1 0 .01 0M-4.6 5.2c0-3 2-4.4 4.6-4.4s4.6 1.4 4.6 4.4"/></g></g>`:'')+
      (nk&&!forExport?`<g class="tg${hidden?' cl':''}" data-tg="${esc(id)}" transform="translate(${S.dir==='top'?NW/2:S.dir==='bottom'?NW/2:NW+14} ${S.dir==='top'?NH+14:S.dir==='bottom'?-14:NH/2})"><circle class="hit" r="22"/><circle r="14"/><text y="4">${hidden?(descOf(id).length>99?'99+':descOf(id).length):'−'}</text></g>`:'')+`</g>`;
  }
  return {ed,nd};
}
function sunCan(){if(S.mode!=='sun'||S.sun||S.fam!=='all'||(S.start&&S.P.has(S.start))||S.depth||innerWidth>=700||!S.me||!S.P.has(S.me)||!D.gen.has(S.me))return null;const c=chain(S.me);const r=c[Math.min(2,c.length-1)];return r&&r!==S.me?{root:r,depth:4}:null}
function sunAuto(){return S.sunAll?null:sunCan()}
function sunSVG(){const au=sunAuto();const MCAP=!SUN_EXP&&innerWidth<760?11*1024/innerWidth:0;
  const root=S.sun&&S.P.has(S.sun)?S.sun:(S.start&&S.P.has(S.start)?S.start:(au?au.root:(D.split||D.root)));
  SUNBR=null;if(root!==D.split&&root!==D.root&&D.br.has(root)){SUNBR=new Map();vkids(root).forEach((k,i)=>{const m=x=>{SUNBR.set(x,i);kidsOf(x).forEach(m)};m(k)})}
  const tpl=SUNT.includes(S.sunTpl)?S.sunTpl:'sonnenrad';const fan=tpl==='facher';const maxD=S.depth?S.depth-1:(au?au.depth-1:(innerWidth<700&&!S.sunAll?3:99));
  const lv=new Map(),dep=new Map();let md=0;
  const lc=(id,d)=>{md=Math.max(md,d);dep.set(id,d);const ks=d<maxD?vkids(id):[];const p=P(id);let n=ks.reduce((a,k)=>a+lc(k,d+1),0)+(d<maxD&&!filtOn()?(p.um||0)+(p.uf||0):0);n=Math.max(1,n);lv.set(id,n);return n};lc(root,0);
  const A0=fan?-Math.PI:-Math.PI/2,A1=fan?0:Math.PI*1.5,RO=490,R0=md?(fan?78:88):160,RW=md?(RO-R0)/md:0;
  const P2=(r,a)=>(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2);
  const arc=(r0,r1,a0,a1)=>{if(a1-a0>=Math.PI*2-1e-4)a1=a0+Math.PI*2-1e-4;const L=a1-a0>Math.PI?1:0;return `M${P2(r1,a0)}A${r1} ${r1} 0 ${L} 1 ${P2(r1,a1)}L${P2(r0,a1)}A${r0} ${r0} 0 ${L} 0 ${P2(r0,a0)}Z`};
  const petal=(r0,r1,a0,a1)=>{const m=(a0+a1)/2,b=Math.min(14,(r1-r0)*.3,(a1-a0)*r1*.6);const L=a1-a0>Math.PI?1:0;return `M${P2(r0,a0)}L${P2(r1-b,a0)}Q${P2(r1+b*.6,a0+(a1-a0)*.08)} ${P2(r1,m)}Q${P2(r1+b*.6,a1-(a1-a0)*.08)} ${P2(r1-b,a1)}L${P2(r0,a1)}A${r0} ${r0} 0 ${L} 0 ${P2(r0,a0)}Z`};
  const lbl=id=>{const o=P(id);let n=o.n||'?';if(S.spouses){const sf=spouseFirst(o);if(sf)n+=' & '+sf}return n};
  const txtCol={sonnenrad:'#fff',facher:'#fff',blute:'var(--ink)',stern:'#f6e2b0',jahresringe:'#3a2412',filigran:'var(--ink)'}[tpl];
  let defs='',bg='',arcs='',lines='',dots='',txt='';let pi=0,meArc='';
  if(tpl==='stern'){bg+=`<circle r="${fan?520:505}" style="fill:#0b1430"/>`;let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};for(let i=0;i<140;i++){const a=A0+(A1-A0)*rnd(),r=Math.sqrt(rnd())*500;bg+=`<circle cx="${(r*Math.cos(a)).toFixed(1)}" cy="${(r*Math.sin(a)).toFixed(1)}" r="${(rnd()*1.3+.3).toFixed(2)}" style="fill:#fff;opacity:${(rnd()*.5+.2).toFixed(2)}"/>`}}
  if(tpl==='jahresringe'){const W=['#e8d2ad','#dcbf91','#e3c9a0','#d4b27f'];for(let d=md;d>=0;d--){const r=d===md?RO:R0+(d+1)*RW;bg+=`<circle r="${r.toFixed(1)}" style="fill:${W[d%4]};stroke:#a47a4a;stroke-width:1.1;stroke-opacity:.55"/>`}}
  if(tpl==='filigran'){bg+=`<circle r="${RO+5}" style="fill:none;stroke:#b08d3c;stroke-width:1.4"/><circle r="${RO+11}" style="fill:none;stroke:#b08d3c;stroke-width:.8;stroke-dasharray:1.5 5"/>`}
  const pos=new Map();
  const rec=(id,a0,a1,d)=>{
    const ks=d<maxD?vkids(id):[];const p=P(id);let a=a0;const tot=lv.get(id);
    ks.forEach(k=>{const span=(a1-a0)*lv.get(k)/tot;const leaf=!(d+1<maxD&&vkids(k).length);const r0=R0+d*RW,r1=leaf?RO:r0+RW;const g=Math.min(.004,span*.12);
      const col=sunCol(k),op=Math.max(.5,1-d*.08),dead=S.alive&&!alive(P(k));const mid=a+span/2;
      if(tpl==='stern'){const rd=r0+Math.min(RW,r1-r0)*.5;pos.set(k,[rd,mid]);const pp=pos.get(id);const [x1,y1]=pp?[pp[0]*Math.cos(pp[1]),pp[0]*Math.sin(pp[1])]:[0,0];
        lines+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(rd*Math.cos(mid)).toFixed(1)}" y2="${(rd*Math.sin(mid)).toFixed(1)}" style="stroke:#f3d48a;stroke-opacity:.32;stroke-width:.9"/>`;
        arcs+=`<path class="arc hit" data-arc="${esc(k)}" d="${arc(r0,r1,a+g,a+span-g)}" style="fill:transparent"/>`;if(k===S.me)meArc=arc(r0,r1,a+g,a+span-g);
        dots+=`<circle cx="${(rd*Math.cos(mid)).toFixed(1)}" cy="${(rd*Math.sin(mid)).toFixed(1)}" r="${leaf?2.4:3.6}" style="fill:${dead?'#8892b0':'#ffe7a6'};pointer-events:none"/>`}
      else{const d0=tpl==='blute'?petal(r0+1,r1-1,a+g,a+span-g):arc(r0,r1-(leaf?0:1.5),a+g,a+span-g);
        const st=tpl==='sonnenrad'||tpl==='facher'?`fill:${col};fill-opacity:${dead?.25:op};stroke:var(--bg);stroke-width:.8`:tpl==='blute'?`fill:${col};fill-opacity:${dead?.08:.2};stroke:${col};stroke-width:1.3`:tpl==='jahresringe'?`fill:transparent;stroke:#7a5230;stroke-width:.7;stroke-opacity:.7`:`fill:transparent;stroke:#b08d3c;stroke-width:1`;
        arcs+=`<path class="arc${k===S.sel?' sel':''}" data-arc="${esc(k)}" d="${d0}" style="${st}"/>`;if(k===S.me)meArc=d0}
      // Beschriftung
      const rs=tpl==='stern'?(r0+Math.min(RW,r1-r0)*.5+5):r0+4;const w=span*rs;const room=r1-rs-6;const tc=tpl==='blute'||tpl==='filigran'||tpl==='jahresringe'?txtCol:(dead?'var(--ink)':(tpl==='sonnenrad'||tpl==='facher')?ctCol(col,op):txtCol);
      const rm=(r0+Math.min(r1,r0+RW))/2;
      if(!leaf&&span*rm>RW*1.9&&tpl!=='stern'){let fs=Math.min(Math.max(17,MCAP),RW*.34);let nm=lbl(k);const room2=span*rm*.92;let mx=Math.floor(room2/(fs*.56));
        if(SUN_EXP&&nm.length>mx){/* Druck: lieber kleiner und ganz, sonst nur der Vorname, nie «…» */const f2=room2/(nm.length*.56);if(f2>=fs*.62)fs=f2;else{nm=(P(k)||{}).n||nm;fs=Math.min(fs,room2/(nm.length*.56))}mx=nm.length}
        if(nm.length>mx)nm=nm.slice(0,Math.max(1,mx-1))+'…';
        const lo=Math.sin(mid)>0.05;const id2='sp'+(pi++);const ra=rm-fs*.35*(lo?-1:1);defs+=`<path id="${id2}" d="${lo?`M${P2(ra,a+span)}A${ra} ${ra} 0 ${span>Math.PI?1:0} 0 ${P2(ra,a)}`:`M${P2(ra,a)}A${ra} ${ra} 0 ${span>Math.PI?1:0} 1 ${P2(ra,a+span)}`}"/>`;
        txt+=`<text class="sunlbl" style="font-size:${fs.toFixed(1)}px;fill:${tc}"><textPath href="#${id2}" startOffset="50%" text-anchor="middle">${esc(nm)}</textPath></text>`}
      else{let fs=Math.min(Math.max(leaf?14:15,MCAP),Math.max(2.6,w*.8));let nm=lbl(k);let rx=rs;
        if(SUN_EXP&&tpl!=='stern'){/* Druck: ganze Namen, kein «…»; Schrift passt sich dem Platz an (Blätter bis zum äusseren Rand) */const R=leaf?r1-7:r1-4,f0=fs;const fit=n=>Math.min(14,.8*span*R/(1+.8*span*n*.56),(R-rs)/(n*.56));let f=fit(nm.length);
          if(f<f0*.62){const sh=(P(k)||{}).n||nm;nm=sh;f=fit(sh.length)}fs=Math.max(1.2,f);rx=leaf?Math.max(rs,R-nm.length*.56*fs):rs}
        else{const mx=Math.max(2,Math.floor(room/(fs*.56)));if(nm.length>mx)nm=nm.slice(0,mx-1)+'…'}const deg=mid*180/Math.PI;const flip=Math.cos(mid)<-1e-6;
        txt+=`<text class="sunlbl" transform="rotate(${deg.toFixed(2)}) translate(${rx.toFixed(1)} 0)${flip?' rotate(180)':''}" text-anchor="${flip?'end':'start'}" dominant-baseline="central" style="font-size:${fs.toFixed(2)}px;fill:${tc}">${esc(nm)}</text>`}
      if(!leaf)rec(k,a,a+span,d+1);
      a+=span});
    const un=filtOn()||d>=maxD?0:(p.um||0)+(p.uf||0);
    if(un&&tpl!=='stern'){const span=(a1-a0)*un/tot;const r0=R0+d*RW;arcs+=`<path d="${arc(r0,Math.min(RO,r0+RW-2),a1-span+0.003,a1-0.003)}" style="fill:none;stroke:var(--line2);stroke-dasharray:4 4;stroke-width:1.2;pointer-events:none"/>`}
  };
  rec(root,A0,A1,0);
  /* dein eigenes Feld: dunkler Rand zuoberst */
  if(meArc)txt+=`<path class="arc-me" d="${meArc}" style="fill:none;stroke:${tpl==='stern'?'#fff':'var(--ink)'};stroke-width:2.6;stroke-linejoin:round;pointer-events:none"/>`;
  const rp=P(root);const cfs=Math.min(26,R0*.26);const nm1=rp.n||'?',nm2=rp.ln||'';
  const cfill=tpl==='stern'?'#1b2a55':tpl==='filigran'||tpl==='jahresringe'?'var(--bg)':'var(--box)';const ctext=tpl==='filigran'||tpl==='jahresringe'?'var(--ink)':'#fff';
  /* Geschwister des Stammvaters (Heta): in die Mitte, mit feinem Strich getrennt */
  const rsib=!epOf(root)?coGroup(root).filter(x=>x!==root&&S.P.has(x)):[];
  const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
  const center=`<g data-center="1" style="cursor:pointer">${fan?`<path d="M${-(R0-6)} 0A${R0-6} ${R0-6} 0 0 1 ${R0-6} 0Z" style="fill:${cfill};stroke:#b08d3c;stroke-width:${tpl==='filigran'?1.4:0}"/>`:`<circle r="${R0-6}" style="fill:${cfill};stroke:#b08d3c;stroke-width:${tpl==='filigran'?1.4:0}"/>`}
    ${rsib.length&&!fan?`<text text-anchor="middle" y="${(-cfs*.8).toFixed(1)}" style="font-family:var(--fd);font-weight:800;font-size:${cfs.toFixed(1)}px;fill:${ctext}">${esc(cut(nm1,16))}</text>
    <text text-anchor="middle" y="${(-cfs*.08).toFixed(1)}" style="font-size:${(cfs*.5).toFixed(1)}px;fill:${ctext};opacity:.75">${esc(nm2)} · ${esc(t('desc',descOf(root).length))}</text>
    <line x1="${(-R0*.55).toFixed(1)}" x2="${(R0*.55).toFixed(1)}" y1="${(cfs*.32).toFixed(1)}" y2="${(cfs*.32).toFixed(1)}" style="stroke:${ctext};stroke-opacity:.45;stroke-width:.9"/>
    ${rsib.slice(0,2).map((x,i)=>`<g data-sibp="${esc(x)}"><rect x="${(-R0*.6).toFixed(1)}" y="${(cfs*(.45+i*.85)).toFixed(1)}" width="${(R0*1.2).toFixed(1)}" height="${(cfs*.85).toFixed(1)}" style="fill:transparent"/><text text-anchor="middle" y="${(cfs*(1.08+i*.85)).toFixed(1)}" style="font-family:var(--fd);font-weight:700;font-size:${(cfs*.66).toFixed(1)}px;fill:${ctext}">${esc(cut(P(x).n,16))}</text></g>`).join('')}`
    :`<text text-anchor="middle" y="${fan?-R0*.5:-cfs*.35}" style="font-family:var(--fd);font-weight:800;font-size:${cfs.toFixed(1)}px;fill:${ctext}">${esc(cut(nm1,16))}</text>
    <text text-anchor="middle" y="${fan?-R0*.5+cfs*1.05:cfs*.75}" style="font-size:${(cfs*.62).toFixed(1)}px;fill:${ctext};opacity:.8">${esc(nm2)}</text>
    ${rsib.length&&fan?`<g data-sibp="${esc(rsib[0])}"><text text-anchor="middle" y="${(-R0*.5+cfs*1.95).toFixed(1)}" style="font-family:var(--fd);font-weight:700;font-size:${(cfs*.6).toFixed(1)}px;fill:${ctext}">· ${esc(cut(rsib.map(x=>P(x).n).join(', '),18))} ·</text></g>`
    :`<text text-anchor="middle" y="${fan?-R0*.5+cfs*1.9:cfs*1.75}" style="font-size:${(cfs*.5).toFixed(1)}px;fill:${ctext};opacity:.65">${esc(t('desc',descOf(root).length))}</text>`}`}</g>`;
  return {svg:`<defs>${defs}</defs>${bg}${arcs}${lines}${dots}${txt}${center}`,root,fan,ids:[...dep.keys()]};
}
/* Kreis für «Fotoja e pemës»: gleicher Kreis wie unter Pema, mit eigenen Filtern, Farben ohne CSS-Variablen */
let SUN_EXP=0;
function sunExport(o){SUN_EXP=1;setTimeout(()=>SUN_EXP=0,0);const keep={sun:S.sun,start:S.start,depth:S.depth,sunTpl:S.sunTpl,colorBy:S.colorBy,fam:S.fam,alive:S.alive,spouses:S.spouses,sunAll:S.sunAll,sel:S.sel};
  try{Object.assign(S,{sun:'',start:o.root&&S.P.has(o.root)?o.root:'',depth:+o.depth||0,sunTpl:SUNT.includes(o.tpl)?o.tpl:'sonnenrad',colorBy:o.colorBy==='gen'?'gen':'br',fam:o.fam||'all',alive:!!o.alive,spouses:o.spouses!==false,sunAll:true,sel:''});VK=null;
    const r=sunSVG();const cs=getComputedStyle(document.documentElement);
    const cv=n=>{const v=cs.getPropertyValue('--'+n).trim();const m=v.match(/^light-dark\(\s*([^,]+?)\s*,/);return (m?m[1]:v)||'#2A1A12'};
    const inner=r.svg.replace(/var\(--([a-z0-9-]+)\)/g,(m,n)=>cv(n)).replace(/ class="[^"]*"/g,'').replace(/ data-[a-z]+="[^"]*"/g,'');
    const vb=r.fan?[-505,-520,1010,548]:[-512,-512,1024,1024];
    return {svg:`<g font-family="${cv('fb').replace(/"/g,"'")}" font-weight="700">${inner}</g>`,vb,root:r.root,fan:r.fan,ids:r.ids||[],ink:cv('ink')}}
  finally{Object.assign(S,keep);VK=null}}
function drawSun(svg,anim){
  const {svg:out,root,fan}=sunSVG();const base=fan?[-505,-520,1010,548]:[-512,-512,1024,1024];svg.style.cursor='default';
  const cr=$('#crumbs');if(cr){const ch=chain(root).reverse();const top=ch[0];const sh=ch.slice(-5);const ts=top&&!epOf(top)?coGroup(top).filter(x=>x!==top&&S.P.has(x)):[];
    /* Geschwister des Stammvaters stehen immer im Weg neben ihm, damit man sie findet */
    cr.innerHTML=(sh[0]!==top?`<button data-crumb="${esc(top)}">${esc(P(top).n)}</button>`+ts.map(x=>`<button class="cr-sib" data-crumbp="${esc(x)}">${ico('user')}${esc(P(x).n)}</button>`).join('')+`<span class="cr-gap">…</span>`:'')+sh.map(id=>`<button data-crumb="${esc(id)}">${esc(P(id).n)}</button>`+(id===top&&root!==top?ts.map(x=>`<button class="cr-sib" data-crumbp="${esc(x)}">${ico('user')}${esc(P(x).n)}</button>`).join(''):'')).join('');
    cr.onclick=e=>{const sp=e.target.closest('[data-crumbp]');if(sp){openProfile(sp.dataset.crumbp);return}const b=e.target.closest('[data-crumb]');if(!b)return;if(b.dataset.crumb===root){openProfile(root);return}S.sun=b.dataset.crumb;drawSun(svg,true)};cr.scrollLeft=cr.scrollWidth}
  const vb=(()=>{const r=svg.getBoundingClientRect();const tw0=svg.closest('.treewrap');let top=0,bot=44;tw0&&tw0.querySelectorAll('.tbar,.tfil').forEach(el=>{if(el.offsetParent===null)return;const q=el.getBoundingClientRect();
      if(el.classList.contains('tfil')&&innerWidth<900){bot=Math.max(bot,r.bottom-q.top+8);return}if(q.width>r.width*.5||el.classList.contains('tbar'))top=Math.max(top,q.bottom-r.top)});
    const crb=$('#crumbs');if(crb&&crb.offsetParent!==null&&crb.childElementCount){const q=crb.getBoundingClientRect();if(q.top>r.top+r.height/2)bot=Math.max(bot,r.bottom-q.top+6)}
    const LSC=innerWidth<1000&&innerHeight<=500&&innerWidth>innerHeight;
    if(LSC){let left=0,right=0;tw0&&tw0.querySelectorAll('.tbar').forEach(el=>{if(el.offsetParent===null)return;const q=el.getBoundingClientRect();left=Math.max(left,q.right-r.left+8)});const zm=tw0&&tw0.querySelector('.zoom');if(zm&&zm.offsetParent!==null){const q=zm.getBoundingClientRect();right=Math.max(right,r.right-q.left+8)}
      const avW=Math.max(120,r.width-left-right),avH=r.height-8;const sc=Math.max(.05,Math.min(avW/base[2],avH/base[3]));const w=r.width/sc,h=r.height/sc;const cx=left+avW/2;return [base[0]+base[2]/2-cx/sc,base[1]-0/sc-((avH-base[3]*sc)/2)/sc,w,h,sc]}
    top=Math.max(0,Math.min(top+8,r.height*.5));bot=Math.min(bot,r.height*.6);const sc=Math.max(.05,Math.min(r.width/base[2],(r.height-top-bot)/base[3]));const w=r.width/sc,h=r.height/sc;return [base[0]+base[2]/2-w/2,base[1]-top/sc,w,h,sc]})();
  svg.setAttribute('viewBox',vb.slice(0,4).map(x=>x.toFixed(1)).join(' '));svg.setAttribute('preserveAspectRatio','xMinYMin meet');
  svg.innerHTML=`<g id="sunvp"><g class="${anim?'tree-anim':''}">${out}</g></g>`;const g=svg.querySelector('#sunvp');
  if(!S.stf||S.stfRoot!==root)S.stf={k:1,tx:0,ty:0};S.stfRoot=root;
  const apply=()=>g.setAttribute('transform',`translate(${S.stf.tx.toFixed(1)} ${S.stf.ty.toFixed(1)}) scale(${S.stf.k.toFixed(4)})`);apply();
  const unit=()=>1/vb[4];
  const toVB=(cx,cy)=>{const r=svg.getBoundingClientRect();return [vb[0]+(cx-r.left)/vb[4],vb[1]+(cy-r.top)/vb[4]]};
  const zoomAt=(k,px,py)=>{k=Math.max(1,Math.min(14,k));const f=k/S.stf.k;S.stf={k,tx:px-(px-S.stf.tx)*f,ty:py-(py-S.stf.ty)*f};if(k===1)S.stf={k:1,tx:0,ty:0};apply()};
  const tw=$('#tw');const bub=()=>tw.querySelector('.sunbub');const hideBub=()=>bub()?.remove();
  const showBub=(id,cx,cy)=>{hideBub();const o=P(id);const r=tw.getBoundingClientRect();const sp=spouseOf(o);const y=years(o);
    const el=document.createElement('div');el.className='sunbub';el.innerHTML=`<b>${esc(fullName(o))}</b>${y||sp?`<small>${esc([y,sp?'⚭ '+sp:''].filter(Boolean).join(' · '))}</small>`:''}<span class="bb">${vkids(id).length?`<button class="btn sm" data-bz="${esc(id)}">${ico('zin')}${esc(t('st_zoom'))}</button>`:''}<button class="btn sm line" data-bp="${esc(id)}">${ico('user')}${esc(t('st_prof'))}</button></span>`;
    tw.appendChild(el);const w=el.offsetWidth,h=el.offsetHeight;el.style.left=Math.max(8,Math.min(r.width-w-8,cx-r.left-w/2))+'px';el.style.top=Math.max(60,Math.min(r.height-h-8,cy-r.top-h-14))+'px';
    el.onclick=e=>{const z=e.target.closest('[data-bz]'),p=e.target.closest('[data-bp]');if(z){hideBub();S.sun=z.dataset.bz;S.sel=z.dataset.bz;drawSun(svg,true)}if(p){hideBub();openProfile(p.dataset.bp)}}};
  const pts=new Map();let moved=0,st=null,pinch=null;
  svg.onpointerdown=e=>{if(!S.stf)S.stf={k:1,tx:0,ty:0};pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;st={x:e.clientX,y:e.clientY,tx:S.stf.tx,ty:S.stf.ty};
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:S.stf.k,c:toVB((a.x+b.x)/2,(a.y+b.y)/2)}}};
  svg.onpointermove=e=>{if(!pts.has(e.pointerId))return;if(e.pointerType==='mouse'&&!e.buttons&&typeof up==='function'){up(e);return}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);moved=99;zoomAt(pinch.k*d/pinch.d,pinch.c[0],pinch.c[1]);return}
    const dx=e.clientX-st.x,dy=e.clientY-st.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>6&&S.stf.k>1){const u=unit();S.stf.tx=st.tx+dx*u;S.stf.ty=st.ty+dy*u;svg.classList.add('drag');apply()}};
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size)svg.classList.remove('drag');if(pts.size===1){const p=[...pts.values()][0];st={x:p.x,y:p.y,tx:S.stf.tx,ty:S.stf.ty}}};
  svg.onpointerup=up;svg.onpointercancel=up;
  svg.onwheel=e=>{e.preventDefault();const [px,py]=toVB(e.clientX,e.clientY);zoomAt(S.stf.k*Math.exp(-e.deltaY*(e.ctrlKey?0.01:0.0016)),px,py)};
  svg.onclick=e=>{if(moved>6)return;const a=e.target.closest('[data-arc]');
    if(a){const id=a.dataset.arc;S.sel=id;if(vkids(id).length&&!(S.depth&&dep(id))){hideBub();S.sun=id;drawSun(svg,true);showBub(id,e.clientX,e.clientY)}else showBub(id,e.clientX,e.clientY);return}
    const sb=e.target.closest('[data-sibp]');if(sb){hideBub();openProfile(sb.dataset.sibp);return}
    if(e.target.closest('[data-center]')){hideBub();const p=P(root).p;if(p&&S.P.has(p)){S.sun=p;drawSun(svg,true)}else openProfile(root);return}hideBub()};
  const dep=()=>false;
  tw.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const z=b.dataset.z;if(z==='in')zoomAt(S.stf.k*1.5,0,0);if(z==='out')zoomAt(S.stf.k/1.5,0,0);if(z==='fit'){S.stf={k:1,tx:0,ty:0};apply()}});
}
const SUNT=['sonnenrad','facher','blute','stern','jahresringe','filigran'];
const famList=()=>(S.meta.fams&&S.meta.fams.length?S.meta.fams:[]);
function filCount(){let n=0;if(S.start&&P(S.start))n++;if(S.depth)n++;if(S.fam!=='all')n++;if(S.alive)n++;if(S.colorBy==='gen')n++;if(S.mode!=='sun'&&S.dir!=='side')n++;return n}
RV.pema=()=>{const g=guard();if(g)return g;
  const deg=S.mode!=='sun';const fc=filCount();const sel=(id,opts,val)=>`<select id="${id}">${opts.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(val)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const gens=[[0,t('t_all')]];for(let i=2;i<=Math.max(2,D.maxGen);i++)gens.push([i,t('t_depth',i)]);
  return `<div class="treewrap linen${deg?'':' sunmode tpl-'+esc(S.sunTpl)}" id="tw">
  <div class="tbar">
    <div class="seg" role="tablist"><button class="${deg?'on':''}" data-mode="deg">${esc(t('t_branches'))}</button><button class="${!deg?'on':''}" data-mode="sun">${esc(t('t_circle'))}</button></div>
    ${window.TF_CHECK?(()=>{const n=[...S.P.values()].filter(p=>window.TF_CHECKED&&window.TF_CHECKED.has(p.id)).length;return `<span class="chip ckc" title="${esc(L5('Të kontrolluar','Geprüft','Checked'))}">✓ ${esc(L5(`${n} nga ${S.P.size} të kontrolluar`,`${n} von ${S.P.size} geprüft`,`${n} of ${S.P.size} checked`))}</span>`})():''}
    <button class="chip fbtn${fc?' on':''}" id="t_fil" aria-expanded="${!!S.filOpen}">${ico('filter')}${esc(t('f_btn'))}${fc?` <b class="fcnt">${fc}</b>`:''}</button>
    ${!deg&&sunCan()?`<button class="chip${S.sunAll?'':' on'}" aria-pressed="${!S.sunAll}" id="sun_all" title="${esc(L5('Shfaq gjithë rrethin','Ganzen Kreis zeigen','Show the whole circle','Afficher tout le cercle','Mostra tutto il cerchio'))}">${ico(S.sunAll?'pema':'x')}${esc(L5('Dega jote · 4 breza','Dein Ast · 4 Generationen','Your branch · 4 generations','Votre branche · 4 générations','Il tuo ramo · 4 generazioni'))}</button>`:''}
  </div>
  <div class="tfil${S.filOpen?' open':''}" id="tfil">
    ${deg?`<label class="fl"><span>${esc(t('f_dir'))}</span>${sel('f_dir',[['side',t('f_side')],['top',t('f_top')],['bottom',t('f_bottom')]],S.dir)}</label>`
         :`<label class="fl"><span>${esc(t('f_tpl'))}</span>${sel('f_tpl',SUNT.map(k=>[k,t('st_'+k)]),S.sunTpl)}</label>`}
    <label class="fl"><span>${esc(t('t_from'))}</span><span class="frow"><button class="chip from${S.start&&P(S.start)?' on':''}" id="t_from">${ico('pema')}${esc(S.start&&P(S.start)?P(S.start).n:t('po_whole'))}</button>${S.start&&P(S.start)?`<button class="chip" id="t_fromx" aria-label="${esc(t('po_whole'))}">${ico('x')}</button>`:''}</span></label>
    <label class="fl"><span>${esc(t('f_gens'))}</span>${sel('f_dep',gens,S.depth)}</label>
    <label class="fl"><span>${esc(t('f_fam'))}</span>${sel('f_fam',[['all',t('f_famAll')],...famList().map(x=>[x,x])],S.fam)}</label>
    <label class="fl"><span>${esc(t('f_col'))}</span>${sel('f_col',[['br',t('f_colBr')],['gen',t('f_colGen')]],S.colorBy)}</label>
    <div class="fl fchips"><button class="chip sp${S.spouses?' on':''}" id="t_sp" aria-pressed="${S.spouses}">${ico('rings')}${esc(t('t_spouses'))}</button><button class="chip${S.alive?' on':''}" id="f_alive" aria-pressed="${S.alive}">${ico('star')}${esc(t('f_alive'))}</button>${fc?`<button class="chip" id="f_reset">${ico('refresh')}${esc(t('f_reset'))}</button>`:''}</div>
    <div class="fl fdone"><button type="button" class="btn" id="f_done">${esc(L5('Gati','Fertig','Done','Terminé','Fatto'))}</button></div>
  </div>
  ${!deg?`<div class="crumbs" id="crumbs"></div>`:''}
  <svg id="tsvg" xmlns="http://www.w3.org/2000/svg">${deg?'<g id="vp"></g>':''}</svg>
  <div class="zoom"><button class="ib" data-z="in" aria-label="${esc(t('zin'))}">${ico('zin')}</button><button class="ib" data-z="out" aria-label="${esc(t('zout'))}">${ico('zout')}</button><button class="ib" data-z="fit" aria-label="${esc(t('t_fit'))}">${ico('fit')}</button>${deg?`<button class="ib" data-z="exp" aria-label="${esc(t('t_expand'))}">${ico('expand')}</button><button class="ib" data-z="col" aria-label="${esc(t('t_collapse'))}">${ico('collapse')}</button>${P(S.me)?`<button class="ib" data-z="me" aria-label="${esc(t('me'))}">${ico('star')}</button>`:''}`:''}</div>
  <div class="hint">${esc(deg?t('t_hint'):t('t_hint2'))}</div>
</div>`};
RV.pema_after=(v,anim)=>{
  const svg=v.querySelector('#tsvg');if(!svg)return;
  const re=()=>{S.tf=null;S.stf=null;renderView(false)};const setv=(k,val)=>{S[k]=val;LS.set(k,val)};
  v.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.mode;LS.set('mode',S.mode);renderView(true)});
  v.querySelector('#sun_all')?.addEventListener('click',()=>{S.sun='';S.sunAll=!S.sunAll;re()});
  /* Filter auf dem Handy: unten, zwei Spalten; «Gati», ein Tipp daneben und die Zurück-Taste schliessen */
  const filSet=open=>{S.filOpen=open;const tf=v.querySelector('#tfil'),fb=v.querySelector('#t_fil');if(!tf)return;tf.classList.toggle('open',open);fb&&fb.setAttribute('aria-expanded',open);
    if(open&&innerWidth<900&&!S._filL)S._filL=layerOpen('fil',()=>{S._filL=null;filSet(false)});if(!open&&S._filL){const d=S._filL;S._filL=null;d()}
    if(S.mode==='sun'&&innerWidth<900&&svg.isConnected)drawSun(svg,false)};
  if(S.filOpen&&innerWidth<900&&!S._filL)S._filL=layerOpen('fil',()=>{S._filL=null;filSet(false)});
  v.querySelector('#t_fil')?.addEventListener('click',()=>filSet(!S.filOpen));
  v.querySelector('#f_done')?.addEventListener('click',()=>filSet(false));
  svg.addEventListener('pointerdown',()=>{if(S.filOpen&&innerWidth<900)filSet(false)},true);
  v.querySelector('#f_dir')?.addEventListener('change',e=>{setv('dir',e.target.value);re()});
  v.querySelector('#f_tpl')?.addEventListener('change',e=>{setv('sunTpl',e.target.value);re()});
  v.querySelector('#f_dep')?.addEventListener('change',e=>{setv('depth',+e.target.value);re()});
  v.querySelector('#f_fam')?.addEventListener('change',e=>{setv('fam',e.target.value);S.sun='';re()});
  v.querySelector('#f_col')?.addEventListener('change',e=>{setv('colorBy',e.target.value);re()});
  v.querySelector('#f_alive')?.addEventListener('click',()=>{setv('alive',!S.alive);re()});
  v.querySelector('#f_reset')?.addEventListener('click',()=>{const had=S.start&&P(S.start);setv('dir','side');setv('depth',0);setv('fam','all');setv('alive',false);setv('colorBy','br');S.start='';LS.set('start','');S.sun='';if(had)mainOnly();re()});
  v.querySelector('#t_from')?.addEventListener('click',e=>{e.preventDefault();pickPerson({title:t('po_start'),onPick:id=>{S.start=id;LS.set('start',id);S.sun='';S.collapsed.clear();re()}})});
  v.querySelector('#t_sp')?.addEventListener('click',e=>{e.preventDefault();setv('spouses',!S.spouses);re()});
  const mainOnly=()=>{const sg=D.gen.get(D.split||D.root)||1;S.collapsed=new Set([...S.P.values()].filter(p=>(D.gen.get(p.id)||0)>=sg+1&&kidsOf(p.id).length).map(p=>p.id));LS.set('col',[...S.collapsed]);S.pvFirst=1};
  v.querySelector('#t_fromx')?.addEventListener('click',e=>{e.preventDefault();const had=S.start&&P(S.start);S.start='';LS.set('start','');S.sun='';if(had)mainOnly();re()});
  if(S.mode==='sun'){drawSun(svg,anim);return}
  /* Erstes Öffnen: nur die Hauptäste, passend auf den Bildschirm; ein Tipp öffnet einen Ast */
  if(+LS.get('pv',0)<2&&!S.focusOn&&!(S.start&&P(S.start))){LS.set('pv',2);const sg=D.gen.get(D.split||D.root)||1;
    S.collapsed=new Set([...S.P.values()].filter(p=>(D.gen.get(p.id)||0)>=sg+1&&kidsOf(p.id).length).map(p=>p.id));LS.set('col',[...S.collapsed]);S.tf=null;S.pvFirst=1;
    setTimeout(()=>{if(S.view!=='pema'||LAY.length)return;S.pvHint=Date.now();toast(L5('Këto janë degët kryesore. Prek një degë për ta hapur.','Das sind die Hauptäste. Tippe auf einen Ast, um ihn zu öffnen.','These are the main branches. Tap a branch to open it.','Voici les branches principales. Touchez une branche pour l\'ouvrir.','Questi sono i rami principali. Tocca un ramo per aprirlo.'),null,{ms:6000})},700)}
  drawDeg(svg,anim);
};
function drawDeg(svg,anim){
  sizeNodes(svg.clientWidth<700);
  const vp=svg.querySelector('#vp');const L=layoutDeg();S.tree=L;
  const {ed,nd}=degSVG(L);vp.innerHTML=ed+nd;if(anim)vp.classList.add('tree-anim');
  const W=()=>svg.clientWidth,H=()=>svg.clientHeight;
  const apply=()=>{vp.setAttribute('transform',`translate(${S.tf.tx.toFixed(1)} ${S.tf.ty.toFixed(1)}) scale(${S.tf.k.toFixed(4)})`);vp.style.setProperty('--ik',Math.max(1,Math.min(1.5,1/S.tf.k)).toFixed(3))};
  /* Namen bleiben lesbar: nie kleiner als KMIN; die Schriftgrösse (A+) lässt den Baum mitwachsen; rechts bleibt Platz für die Knöpfe */
  const ZS=(window.TF_size?TF_size.get():100)/100,KMIN=W()<700?.5:.55,RG=W()<700?60:74,TOP=()=>{if(innerWidth<900)return 90;const f=svg.closest('.treewrap')?.querySelector('.tfil');if(f&&f.offsetParent!==null){const r=svg.getBoundingClientRect(),q=f.getBoundingClientRect(),zr=r.width/(svg.clientWidth||r.width)||1;return Math.max(110,Math.round((q.bottom-r.top)/zr+12))}return 150};
  const rootP=()=>L.pos.get(S.start&&L.pos.get(S.start)?S.start:(D.split||D.root))||[...L.pos.values()][0]||{x:0,y:0};
  const anchor=k=>{const rp=rootP();if(S.dir==='top')return {k,tx:(W()-RG)/2-(rp.x+NW/2)*k,ty:TOP()-rp.y*k};if(S.dir==='bottom')return {k,tx:(W()-RG)/2-(rp.x+NW/2)*k,ty:H()-70-(rp.y+NH)*k};
    return {k,tx:(W()<700?14:24)-rp.x*k,ty:Math.max(TOP()-rp.y*k,H()/2-(rp.y+NH/2)*k+20)}};
  const fit=()=>{const k=Math.min(1.2,(W()-RG-40)/(L.w+40),(H()-TOP()-60)/(L.h+40));
    if(k>=KMIN)S.tf={k,tx:(W()-RG-L.w*k)/2,ty:Math.max(TOP(),(H()-L.h*k)/2+30)};else{S.tf=anchor(KMIN);if(fit._t!==L)toast(L5('Pema është e madhe: tërhiq për të parë pjesën tjetër.','Der Baum ist gross: Schieb ihn, um den Rest zu sehen.','The tree is big: drag to see the rest.','L’arbre est grand : faites glisser pour voir le reste.','L’albero è grande: trascina per vedere il resto.'))}fit._t=L;apply()};
  /* wie beim ersten Öffnen: Startperson (sonst Sylejman) und ihre Äste gross */
  const goodFit=()=>{const sp=S.start&&L.pos.get(S.start)?S.start:(D.split||D.root);const ids=[sp,...vkids(sp)].filter(id=>L.pos.get(id));if(ids.length<2)return false;const ps=ids.map(id=>L.pos.get(id));
    const x0=Math.min(...ps.map(p=>p.x)),x1=Math.max(...ps.map(p=>p.x))+NW+28,y0=Math.min(...ps.map(p=>p.y)),y1=Math.max(...ps.map(p=>p.y))+NH+28,top=TOP(),aw=W()-RG-30;
    const k=Math.max(W()<700?Math.max(KMIN,.62):KMIN,Math.min(1.1,(aw*ZS)/(x1-x0+40),((H()-top-40)*ZS)/(y1-y0+40)));
    const spP=L.pos.get(sp),vert=S.dir==='top'||S.dir==='bottom';
    S.tf={k,tx:(x1-x0)*k<=aw?20+(aw-(x1-x0)*k)/2-x0*k:vert&&spP?(W()-RG)/2-(spP.x+NW/2)*k:16-x0*k,ty:top+Math.max(0,(H()-top-40-(y1-y0)*k)/2)-y0*k};return true};
  const center=(id,k)=>{const p=L.pos.get(id);if(!p)return;k=k||Math.max(S.tf?S.tf.k:.9,W()<700?.72:.95);animTo({k,tx:W()/2-(p.x+NW/2)*k,ty:H()/2-(p.y+NH/2)*k+20})};
  const animTo=to=>{if(!S.tf||RM){S.tf=to;apply();return}const fr={...S.tf},t0=performance.now();const f=n=>{const q=Math.min(1,(n-t0)/420),e=1-Math.pow(1-q,3);
    S.tf={k:fr.k+(to.k-fr.k)*e,tx:fr.tx+(to.tx-fr.tx)*e,ty:fr.ty+(to.ty-fr.ty)*e};apply();if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  if(!S.tf||S.pvFirst){S.pvFirst=0;const kf=Math.min(1.1,(W()-RG-40)/(L.w+40),(H()-TOP()-60)/(L.h+40));
    if(kf>=Math.max(KMIN,.8))fit();else if(!goodFit())S.tf=anchor(Math.max(KMIN,(W()<700?.62:.85)*ZS))}
  apply();
  if(S.focusOn){const id=S.focusOn;S.focusOn='';const a=chain(id);let opened=false;a.slice(1).forEach(x=>{if(S.collapsed.has(x)){S.collapsed.delete(x);opened=true}});
    if(opened){LS.set('col',[...S.collapsed]);drawDeg(svg,false);setTimeout(()=>centerOn(id),30);return}setTimeout(()=>center(id),30)}
  S.centerOn=center;
  // Ziehen, Zoomen, Antippen
  const pts=new Map();let moved=0,start=null,pinch=null;
  svg.onpointerdown=e=>{if(!S.tf)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;start={x:e.clientX,y:e.clientY,tx:S.tf.tx,ty:S.tf.ty};
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:S.tf.k,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,tx:S.tf.tx,ty:S.tf.ty}}};
  svg.onpointermove=e=>{if(!pts.has(e.pointerId))return;if(e.pointerType==='mouse'&&!e.buttons&&typeof up==='function'){up(e);return}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=svg.getBoundingClientRect(),zr=r.width/(svg.clientWidth||r.width)||1;
    if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const k=Math.max(.12,Math.min(2.5,pinch.k*d/pinch.d));
      const mx=(pinch.mx-r.left)/zr,my=(pinch.my-r.top)/zr;S.tf={k,tx:mx-(mx-pinch.tx)*k/pinch.k,ty:my-(my-pinch.ty)*k/pinch.k};moved=99;apply();return}
    const dx=e.clientX-start.x,dy=e.clientY-start.y;moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));if(moved>5){svg.classList.add('drag');S.tf.tx=start.tx+dx/zr;S.tf.ty=start.ty+dy/zr;apply()}};
  /* ist niemand mehr im Bild, gleitet der Baum zur nächsten Person zurück */
  const rescue=()=>{const k=S.tf.k,x0=40,x1=W()-RG-40,y0=TOP(),y1=H()-40;let best=null,bd=1e18;
    for(const p of L.pos.values()){const cx=(p.x+NW/2)*k+S.tf.tx,cy=(p.y+NH/2)*k+S.tf.ty;if(cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1)return;const ddx=cx<x0?x0-cx:cx>x1?cx-x1:0,ddy=cy<y0?y0-cy:cy>y1?cy-y1:0,d=ddx*ddx+ddy*ddy;if(d<bd){bd=d;best={cx,cy}}}
    if(best){const tx=S.tf.tx+(best.cx<x0?x0+60-best.cx:best.cx>x1?x1-60-best.cx:0),ty=S.tf.ty+(best.cy<y0?y0+60-best.cy:best.cy>y1?y1-60-best.cy:0);animTo({k,tx,ty})}};
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size)svg.classList.remove('drag');
    if(pts.size===1){const p=[...pts.values()][0];start={x:p.x,y:p.y,tx:S.tf.tx,ty:S.tf.ty}}
    if(!pts.size&&moved>5)setTimeout(rescue,30)};
  svg.onpointerup=up;svg.onpointercancel=up;
  svg.onwheel=e=>{e.preventDefault();const r=svg.getBoundingClientRect(),zr=r.width/(svg.clientWidth||r.width)||1;const mx=(e.clientX-r.left)/zr,my=(e.clientY-r.top)/zr;const f=Math.exp(-e.deltaY*(e.ctrlKey?0.01:0.0015));
    const k=Math.max(.12,Math.min(2.5,S.tf.k*f));S.tf={k,tx:mx-(mx-S.tf.tx)*k/S.tf.k,ty:my-(my-S.tf.ty)*k/S.tf.k};apply()};
  const isClosed=id=>vkids(id).length&&(S.collapsed.has(id)||(S.depth&&L.pos.get(id)&&L.pos.get(id).d+1>=S.depth));
  const tog=id=>{const opening=isClosed(id);if(opening){S.collapsed.delete(id);if(S.depth&&L.pos.get(id).d+1>=S.depth){S.depth=0;LS.set('depth',0)}}else S.collapsed.add(id);
      LS.set('col',[...S.collapsed]);const before=L.pos.get(id);const sx=before.x*S.tf.k+S.tf.tx,sy=before.y*S.tf.k+S.tf.ty;
      drawDeg(svg,false);const after=S.tree.pos.get(id);if(after){S.tf.tx=sx-after.x*S.tf.k;S.tf.ty=sy-after.y*S.tf.k;vp.setAttribute('transform',`translate(${S.tf.tx} ${S.tf.ty}) scale(${S.tf.k})`)}
      /* beim Öffnen: ragt der Ast hinaus, sanft zur Seite gleiten, bis die Kinder ganz zu sehen sind */
      if(opening&&after){const ps=[id,...vkids(id)].map(x=>S.tree.pos.get(x)).filter(Boolean),k=S.tf.k;
        const x0=Math.min(...ps.map(p=>p.x))*k+S.tf.tx,x1=(Math.max(...ps.map(p=>p.x))+NW+(S.dir==='side'&&vkids(id).some(isClosed)?28:0))*k+S.tf.tx,y0=Math.min(...ps.map(p=>p.y))*k+S.tf.ty,y1=(Math.max(...ps.map(p=>p.y))+NH)*k+S.tf.ty;
        let dx=0,dy=0;const side=S.dir==='side';if(x1>W()-RG-6)dx=Math.max(W()-RG-10-x1,side?14-NW*k*.6-x0:14-x0);if(!side&&x0+dx<6)dx=14-x0;if(y1>H()-20)dy=Math.max(H()-24-y1,TOP()-y0);if(y0+dy<TOP()-NH)dy=TOP()-y0;
        if(Math.abs(dx)>2||Math.abs(dy)>2){const cur=S.tf;const to={k,tx:cur.tx+dx,ty:cur.ty+dy};
          if(RM){S.tf=to;vp.setAttribute('transform',`translate(${to.tx} ${to.ty}) scale(${k})`)}else{const fr={...cur},t0=performance.now();const f=n=>{const q=Math.min(1,(n-t0)/420),e=1-Math.pow(1-q,3);S.tf={k,tx:fr.tx+(to.tx-fr.tx)*e,ty:fr.ty+(to.ty-fr.ty)*e};vp.setAttribute('transform',`translate(${S.tf.tx.toFixed(1)} ${S.tf.ty.toFixed(1)}) scale(${k.toFixed(4)})`);if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}}};
  svg.onclick=e=>{if(moved>5)return;const hn=$('#tw .hint');if(hn)hn.classList.add('off');const te=$('#toast');if(te&&S.pvHint&&Date.now()-S.pvHint<20000){te.classList.remove('on');S.pvHint=0}
    const pi=e.target.closest('[data-pid]');if(pi){const id=pi.dataset.pid;S.sel=id;openProfile(id);return}
    const tg=e.target.closest('[data-tg]');if(tg){tog(tg.dataset.tg);return}
    const n=e.target.closest('[data-id]');if(n&&isClosed(n.dataset.id)){tog(n.dataset.id);return}if(n){S.sel=n.dataset.id;vp.querySelectorAll('.nd').forEach(x=>x.classList.toggle('sel',x.dataset.id===S.sel));highlightPath(vp);openProfile(n.dataset.id)}};
  $('#tw').querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const z=b.dataset.z,cx=W()/2,cy=H()/2;
    if(z==='in'||z==='out'){const k=Math.max(.12,Math.min(2.5,S.tf.k*(z==='in'?1.3:1/1.3)));
      /* zur nächsten Person in der Mitte hin zoomen, nicht in eine leere Stelle */
      let fx=cx,fy=cy,best=1e18;for(const p of L.pos.values()){const sx=(p.x+NW/2)*S.tf.k+S.tf.tx,sy=(p.y+NH/2)*S.tf.k+S.tf.ty;const dd=(sx-cx)**2+(sy-cy)**2;if(dd<best){best=dd;fx=sx;fy=sy}}
      if(z==='in'){fx=Math.max(20,Math.min(W()-RG,fx));fy=Math.max(TOP(),Math.min(H()-40,fy))}else{fx=cx;fy=cy}
      animTo({k,tx:fx-(fx-S.tf.tx)*k/S.tf.k,ty:fy-(fy-S.tf.ty)*k/S.tf.k})}
    if(z==='fit')fit();
    if(z==='exp'){/* pro Tipp eine Generation mehr öffnen und dorthin springen */
      const cand=[...L.pos.keys()].filter(id=>vkids(id).length&&(S.collapsed.has(id)||(S.depth&&L.pos.get(id).d+1>=S.depth)));
      const asSun=()=>{S.mode='sun';LS.set('mode','sun');S.sunAll=true;renderView(true)};const sunL=L5('Shfaq si rreth','Als Kreis zeigen','Show as a circle','Afficher en cercle','Mostra come cerchio');
      if(!cand.length){toast(L5('Të gjitha degët janë hapur.','Alle Äste sind offen.','All branches are open.','Toutes les branches sont ouvertes.','Tutti i rami sono aperti.'),asSun,{label:sunL,ms:9000,force:1});return}
      const g=Math.min(...cand.map(id=>D.gen.get(id)));const op=cand.filter(id=>D.gen.get(id)===g);op.forEach(id=>S.collapsed.delete(id));
      if(S.depth&&op.some(id=>L.pos.get(id).d+1>=S.depth)){S.depth++;LS.set('depth',S.depth)}LS.set('col',[...S.collapsed]);
      drawDeg(svg,false);const L1=S.tree;const nk=op.flatMap(id=>vkids(id)).filter(k=>L1.pos.get(k)).sort((a,b)=>{const A=L1.pos.get(a),B=L1.pos.get(b);return S.dir==='side'?A.y-B.y||A.x-B.x:A.x-B.x||A.y-B.y});
      if(nk[0]&&S.centerOn)S.centerOn(nk[0],Math.max(KMIN,W()<700?.72:.95)*ZS);
      toast(L5(`U hap brezi ${g+1}. Prek përsëri për brezin tjetër.`,`Generation ${g+1} ist offen. Nochmals tippen für die nächste.`,`Generation ${g+1} is open. Tap again for the next one.`,`Génération ${g+1} ouverte. Touchez encore pour la suivante.`,`Generazione ${g+1} aperta. Tocca ancora per la successiva.`),asSun,{label:sunL,ms:6000,force:1});return}
    if(z==='col'){S.collapsed=new Set([...S.P.values()].filter(p=>D.gen.get(p.id)>=(D.gen.get(D.split)||1)+1&&kidsOf(p.id).length).map(p=>p.id));LS.set('col',[...S.collapsed]);S.tf=null;S.pvFirst=1;renderView(false)}
    if(z==='me'&&S.me){S.focusOn=S.me;S.sel=S.me;drawDeg(svg,false)}});
}
function highlightPath(vp){const path=new Set(chain(S.sel));
  vp.querySelectorAll('.nd').forEach(x=>x.classList.toggle('path',path.has(x.dataset.id)&&x.dataset.id!==S.sel));
  const L=S.tree;if(!L)return;const {ed}=degSVG(L);const tmp=document.createElementNS('http://www.w3.org/2000/svg','g');tmp.innerHTML=ed;
  vp.querySelectorAll('.ed').forEach(e=>e.remove());vp.prepend(...tmp.childNodes)}
function centerOn(id){if(S.centerOn)S.centerOn(id)}
function showInTree(id){closeSheet();S.sel=id;S.mode='deg';LS.set('mode','deg');
  /* Person wegen Filter oder Startperson nicht zu sehen: beides ausschalten und melden */
  {let off=false;if(S.start&&S.P.has(S.start)&&S.start!==id&&!descOf(S.start).includes(id)){S.start='';LS.set('start','');off=true}
    if(filtOn()&&!visKeep().keep.has(id)){S.fam='all';LS.set('fam','all');S.alive=false;LS.set('alive',false);off=true}
    if(off)setTimeout(()=>toast(L5(`Filtri u hoq, që ta shohësh ${P(id).n}`,`Filter ausgeschaltet, damit du ${P(id).n} siehst`,`Filter turned off so you can see ${P(id).n}`,`Filtre désactivé pour que vous voyiez ${P(id).n}`,`Filtro disattivato per vedere ${P(id).n}`),null,{force:1}),350)}const a=chain(id).slice(1);a.forEach(x=>S.collapsed.delete(x));if(S.depth&&D.gen.get(id)>S.depth){S.depth=0;LS.set('depth',0)}LS.set('col',[...S.collapsed]);S.focusOn=id;S.tf=null;go('pema')}
addEventListener('resize',()=>{if(S.view==='pema'&&S.mode==='sun'){const svg=$('#tsvg');if(svg)drawSun(svg,false)}});

/* ---------- Anëtarët ---------- */
function peopleList(){const F=S.F,tk=qTok(F.q);
  let a=[...S.P.values()].filter(p=>(!tk.length||qHit(p,tk,parentName(p.id))||spHit(p,tk))&&(!F.life||(F.life==='a'?alive(p):!alive(p)))&&(!F.g||(F.g==='u'?!p.g:p.g===F.g))&&(!F.open||(p.unk||p.um||p.uf||!p.g))&&(!F.gen||D.gen.get(p.id)===+F.gen)&&(F.br===''||String(D.br.get(p.id))===F.br));
  a.sort(F.sort==='gen'?(x,y)=>(D.gen.get(x.id)-D.gen.get(y.id))||x.n.localeCompare(y.n,'sq'):F.sort==='new'?(x,y)=>((+y.c||0)-(+x.c||0))||((y.t||0)-(x.t||0)):F.sort==='age'?(x,y)=>((+x.by||9999)-(+y.by||9999))||x.n.localeCompare(y.n,'sq'):(x,y)=>x.n.localeCompare(y.n,'sq')||(D.gen.get(x.id)-D.gen.get(y.id)));
  /* bei einer Suche: wer genau so heisst zuerst, dann ähnliche Vornamen, dann Nachnamen, zuletzt Kinder und Ehepartner */
  if(tk.length&&!['gen','new','age'].includes(F.sort)){const q=tk.join(' '),t0=tk[0];const rk=p=>{const fn=norm(p.n),full=norm(fullName(p)),nl=norm((p.n||'')+' '+(p.ln||''));if(fn===q||full===q||nl===q)return 0;if(tk.length>1?nl.startsWith(q)||full.startsWith(q):fn===t0)return 1;if(fn.startsWith(t0))return 2;if(qHit({n:p.n,ln:p.ln},tk))return 3;if(norm(p.ln||'').includes(t0)||searchText(p).includes(t0))return 4;return 5};
    a=a.map(p=>[rk(p),p]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
  return a}
function prow(p){const flags=[];if(p.unk)flags.push('???');const un=(p.um||0)+(p.uf||0);if(un)flags.push('+'+un);
  return `<button class="prow" data-open="${esc(p.id)}">${av(p.id)}<span class="tx"><b>${esc(fullName(p))}${window.TF_CHECKED&&window.TF_CHECKED.has(p.id)?`<span class="chkok" title="${esc(L5('E kontrolluar','Geprüft','Checked'))}">✓</span>`:''}${p.nk?` <span class="muted" style="font-weight:600">«${esc(p.nk)}»</span>`:''}</b><small>${esc(parentName(p.id)?t('child_of',parentName(p.id)):t('rootP'))}${esc(fatherTxt(p))} · ${esc(t('genS',D.gen.get(p.id)))}${p.by?' · '+esc(p.by):''}${!alive(p)?' · '+esc(L5(p.g==='f'?'e ndjerë':'i ndjerë','verstorben','deceased','décédé(e)','defunto/a')):''}</small>${spouseOf(p)?`<small class="spx">${ico('rings')}${esc(spouseOf(p))}${spMember(p)?'':`<i class="inl"> · ${esc(inLaw(p))}</i>`}</small>`:''}</span>${flags.length?`<span class="badge">${esc(flags.join(' '))}</span>`:''}${p.id===S.me?`<span class="badge ink">${esc(t('me'))}</span>`:''}</button>`}
function listHTML(){const a=peopleList();if(!a.length){const F=S.F;let nf=0;if(F.q&&(F.g||F.open||F.gen||(F.br!==''&&F.br!=null)||F.life)){const sv={g:F.g,open:F.open,gen:F.gen,br:F.br,life:F.life};Object.assign(F,{g:'',open:false,gen:'',br:'',life:''});nf=peopleList().length;Object.assign(F,sv)}
    return `<div class="empty"><h3>${esc(nf?L5('Me këtë filtër askush','Mit diesem Filter niemand','Nobody with this filter','Personne avec ce filtre','Nessuno con questo filtro'):t('none'))}</h3>${nf?`<p>${esc(L5(`Pa filtër: ${nf===1?'1 person':nf+' persona'}.`,`Ohne Filter: ${nf===1?'1 Person':nf+' Personen'}.`,`Without filter: ${nf===1?'1 person':nf+' people'}.`,`Sans filtre : ${nf===1?'1 personne':nf+' personnes'}.`,`Senza filtro: ${nf===1?'1 persona':nf+' persone'}.`))}</p><button class="btn" data-nofilter>${esc(L5('Hiq filtrat','Filter ausschalten','Turn off filters','Retirer les filtres','Togli i filtri'))}</button>`:F.q?`<div class="fz">${fuzzyHTML(F.q,'data-open')}</div>`:''}</div>`}
  if(qTok(S.F.q).length&&!['gen','new','age'].includes(S.F.sort))return a.map(prow).join('');
  if(S.F.sort==='gen'){let out='',cg=0;a.forEach(p=>{const g=D.gen.get(p.id);if(g!==cg){cg=g;out+=`<div class="gh">${esc(t('gen',g))}</div>`}out+=prow(p)});return out}
  /* nach Alter: Jahrzehnte, ohne Jahrgang am Schluss; nach Neuesten: ohne Titel */
  if(S.F.sort==='new')return a.map(prow).join('');
  if(S.F.sort==='age'){let out='',cd=null;a.forEach(p=>{const y=+p.by||0;const d=y?Math.floor(y/10)*10:-1;if(d!==cd){cd=d;out+=`<div class="gh">${esc(d<0?L5('Pa vit','Ohne Jahrgang','No year','Sans année','Senza anno'):d+'–'+(d+9))}</div>`}out+=prow(p)});return out}
  let out='',cl='';a.forEach(p=>{const l=(p.n[0]||'?').toUpperCase();if(l!==cl){cl=l;out+=`<div class="gh">${esc(l)}</div>`}out+=prow(p)});return out}
RV.anetaret=()=>{const g=guard();if(g)return g;const F=S.F;const n=peopleList().length;
  return `<div class="ph"><h1>${esc(t('people'))}<small id="pcount">${esc(t('n_people',n))}</small></h1>${S.canWrite?`<button class="btn" id="p_add">${ico('plus')}${esc(t('addMember'))}</button>`:''}</div>
  <div class="filters">
    <div class="srch" style="display:block;max-width:none">${ico('search')}<input type="search" id="p_q" value="${esc(F.q)}" placeholder="${esc(t('searchPh'))}" autocomplete="off"></div>
    <div class="scroll" id="p_chips">${[['',t('f_all')],['m',t('f_m')],['f',t('f_f')],['u',t('f_u')]].map(([k,l])=>`<button class="chip${F.g===k&&!F.open?' on':''}" data-fg="${k}">${esc(l)}</button>`).join('')}<button class="chip${F.open?' on':''}" data-fo="1">${esc(t('f_open'))} <span class="c">${[...S.P.values()].filter(p=>p.unk||p.um||p.uf||!p.g).length}</span></button></div>
    <div class="frow"><select id="p_gen" aria-label="${esc(t('p_gen'))}"><option value="">${esc(t('f_gen'))}</option>${Array.from({length:D.maxGen},(_,i)=>`<option value="${i+1}"${+F.gen===i+1?' selected':''}>${esc(t('gen',i+1))}</option>`).join('')}</select>
      <select id="p_br" aria-label="${esc(t('p_branch'))}"><option value="">${esc(t('f_br'))}</option>${D.brs.map((b,i)=>`<option value="${i}"${F.br===String(i)?' selected':''}>${esc(P(b).n)}</option>`).join('')}</select>
      <select id="p_life" aria-label="${esc(t('f_life'))}"><option value="">${esc(t('f_life'))}</option><option value="a"${F.life==='a'?' selected':''}>${esc(t('f_alive'))}</option><option value="d"${F.life==='d'?' selected':''}>${esc(t('f_dead'))}</option></select>
      <div class="seg scroll">${[['az','s_az'],['gen','s_gen'],['age','s_age'],['new','s_new']].map(([k,l])=>`<button data-sort="${k}" class="${F.sort===k?'on':''}">${esc(t(l))}</button>`).join('')}</div></div>
  </div>
  <div class="plist" id="plist">${listHTML()}</div>`};
RV.anetaret_after=v=>{
  const upd=()=>{v.querySelector('#plist').innerHTML=listHTML();v.querySelector('#pcount').textContent=t('n_people',peopleList().length)};
  /* beim Suchen auf dem Handy die Filter ausblenden (ausser ein Filter ist gewählt) */
  const fq=()=>{const F=S.F;const on=!!String(F.q||'').trim()&&!F.g&&!F.open&&!F.gen&&!F.br&&!F.life;v.querySelector('.filters')?.classList.toggle('qonly',on)};fq();
  v.querySelector('#p_q').addEventListener('input',e=>{S.F.q=e.target.value;upd();fq()});
  v.querySelector('#p_chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;if(b.dataset.fo){S.F.open=!S.F.open;S.F.g=''}else{S.F.g=b.dataset.fg;S.F.open=false}
    v.querySelectorAll('#p_chips .chip').forEach(c=>c.classList.toggle('on',c.dataset.fo?S.F.open:(!S.F.open&&c.dataset.fg===S.F.g)));upd()});
  v.querySelector('#p_gen').onchange=e=>{S.F.gen=e.target.value;upd()};v.querySelector('#p_life').onchange=e=>{S.F.life=e.target.value;upd()};v.querySelector('#p_br').onchange=e=>{S.F.br=e.target.value;upd()};
  v.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{S.F.sort=b.dataset.sort;v.querySelectorAll('[data-sort]').forEach(x=>x.classList.toggle('on',x===b));upd()});
  v.querySelector('#p_add')?.addEventListener('click',()=>personForm({parent:''}));
};

/* ---------- Profil ---------- */
let sheetLay=null;
const PSCROLL=new Map();
function openProfile(id,keepStack){if(!S.P.has(id))return;const was=$('#sheet').classList.contains('on');if(was&&S.open&&S.open!==id){const bd=$('#sheet .body');if(bd)PSCROLL.set(S.open,bd.scrollTop)}if(!keepStack){if(S.open&&S.open!==id&&was)S.stack.push(S.open);else if(!was)S.stack=[]}
  if(!was||!sheetLay)sheetLay=layerOpen('sheet',()=>{const prev=S.stack.pop();if(prev&&S.P.has(prev)){openProfile(prev,true);return false}sheetLay=null;closeSheet(true);return true});
  S.open=id;renderSheet();$('#sheet').classList.add('on');$('#sheet').setAttribute('aria-hidden','false');$('#scrim').classList.add('on');{const bd=$('#sheet .body');const y=keepStack&&PSCROLL.has(id)?PSCROLL.get(id):0;PSCROLL.delete(id);bd.scrollTop=y}}
function closeSheet(fromBack){if(sheetLay&&!fromBack){const f=sheetLay;sheetLay=null;f()}S.open='';S.stack=[];$('#sheet').classList.remove('on');$('#sheet').setAttribute('aria-hidden','true');$('#scrim').classList.remove('on');fxBar()}
$('#sheetClose').onclick=()=>closeSheet();$('#scrim').onclick=()=>closeSheet();
$('#sheetBack').onclick=()=>{const id=S.stack.pop();if(id&&S.P.has(id))openProfile(id,true)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlgClose&&S.open)closeSheet()});
/* Kinder ohne Namen: mit dem Elternteil, z. B. «Kind von Admin» */
const sqGen=(n,g,ln)=>{n=String(n||'').trim();if(!n)return n;const l=n.slice(-1).toLowerCase();if(g==='f'){if(!/[aeiouyë]/.test(l)&&ln)return n+' '+genit(ln);return l==='e'?n+'s':l==='a'||l==='ë'?n.slice(0,-1)+'ës':l==='i'?n+'së':n+'s'}
  return l==='i'?n+'ut':l==='a'?n.slice(0,-1)+'ës':l==='e'||l==='o'||l==='u'?n+'s':l==='ë'?n+'s':/[kgh]$/i.test(n)?n+'ut':n+'it'};
/* Albanisch «me …» / «Për …»: Arben → Arbenin, Mali → Maliun, Ana → Anën, Drita → Dritën */
const sqAcc=n=>{n=String(n||'').trim();if(!n)return n;const l=n.slice(-1).toLowerCase();return l==='a'?n.slice(0,-1)+'ën':l==='e'?n+'n':l==='ë'?n+'n':/[ikgh]$/i.test(n)?n+'un':/[ouy]$/i.test(n)?n+'n':n+'in'};
const kidOfLbl=id=>{const p=P(id),pa=p&&P(p.p);if(!pa||!pa.n)return kidW(p);const n=pa.n;
  return L5(`Fëmija i ${sqGen(n,pa.g,pa.ln)}`,`Kind von ${n}`,`Child of ${n}`,`Enfant ${/^[aeiouyàâéèêîôûAEIOUYÉ]/.test(n)?'d’':'de '}${n}`,`${p.g==='f'?'Figlia':p.g==='m'?'Figlio':'Figlio/a'} di ${n}`)};
const pName=id=>{const p=P(id);return p&&p.hid?kidOfLbl(id):p?p.n:''};
const pchip=id=>`<button class="pchip" data-open="${esc(id)}">${av(id,28)}${esc(pName(id))}</button>`;
function waText(ids){const lines=[t('wa_head',S.meta.title||('Fisi '+(P(D.root)||{}).n))];const I=D.issues||{},UK=new Set(I.unk||[]),SP=new Set(I.spouse||[]);
  [...new Set(ids)].slice(0,60).forEach(id=>{const p=P(id);if(!p)return;const who=fullName(p)+(parentName(id)?' ('+t('child_of',parentName(id))+')':'');
    /* ein einzelnes Kind ohne Namen: Einzahl */
    const one=(p.um||0)+(p.uf||0)===1;const oneTxt=()=>{const f=(p.uf||0)===1;return frEl(L5(`${who}: si quhet ${f?'vajza':'djali'}?`,`${who}: Wie heisst ${f?'die Tochter':'der Sohn'}?`,`${who}: what is the ${f?'daughter':'son'}'s name?`,`${who} : comment s’appelle ${f?'la fille':'le fils'} ?`,`${who}: come si chiama ${f?'la figlia':'il figlio'}?`))};
    if(one)lines.push('• '+oneTxt());
    else if((p.um||0)+(p.uf||0))lines.push('• '+t('wa_unnamed',who,unnamedText(p).replace(/ pa emër| ohne Namen| without a name| without names| sans nom| senza nome/g,'')));else if(UK.has(id))lines.push('• '+t('wa_kids',who));
    if(SP.has(id)&&p.cs!=='martuar'&&kidsOf(id).length)lines.push('• '+(p.g==='f'?L5(`${who}: si quhet babai i fëmijëve të saj?`,`${who}: Wie heisst der Vater ihrer Kinder?`,`${who}: what is the name of her children's father?`,`${who} : comment s'appelle le père de ses enfants ?`,`${who}: come si chiama il padre dei suoi figli?`):L5(`${who}: si quhet nëna e fëmijëve të tij?`,`${who}: Wie heisst die Mutter seiner Kinder?`,`${who}: what is the name of his children's mother?`,`${who} : comment s'appelle la mère de ses enfants ?`,`${who}: come si chiama la madre dei suoi figli?`)));
    else if(SP.has(id))lines.push('• '+(p.g==='f'?L5(`${who}: si quhet bashkëshorti?`,`${who}: Wie heisst ihr Ehemann?`,`${who}: what is her husband's name?`,`${who} : comment s'appelle son mari ?`,`${who}: come si chiama suo marito?`):L5(`${who}: si quhet bashkëshortja?`,`${who}: Wie heisst seine Ehefrau?`,`${who}: what is his wife's name?`,`${who} : comment s'appelle sa femme ?`,`${who}: come si chiama sua moglie?`)))});
  lines.push(t('wa_end'));return lines.join('\n')}
/* Fragen nach Ast: jeder Verwandte bekommt nur die Fragen zu seinem eigenen Ast */
function askGroups(ids){const sp=D.split||D.root;const m=new Map();[...new Set(ids)].forEach(id=>{const c=chain(id);const i=c.indexOf(sp);const h=i>0?c[i-1]:id;if(!m.has(h))m.set(h,[]);m.get(h).push(id)});
  return [...m.entries()].sort((a,b)=>b[1].length-a[1].length)}
const waLink=ids=>'https://wa.me/?text='+encodeURIComponent(waText(ids));
/* Online mit Server: die Frage-Knöpfe machen einen Fragen-Link statt reinen Text (cloud.js setzt TF_qOn) */
const qLinkOn=()=>!!(window.TF_qOn&&window.TF_qOn());
const askA=(ids,lbl,cls)=>qLinkOn()?`<button type="button" class="${cls}" data-askm="${esc([...new Set(ids)].join(','))}">${ico('chat')}${esc(lbl)}</button>`:`<a class="${cls}" href="${esc(waLink(ids))}" target="_blank" rel="noopener">${ico('chat')}${esc(lbl)}</a>`;
/* Was fehlt bei dieser Person (für den Fragen-Link) */
function qNeed(id){const p=P(id);if(!p)return [];const I=D.issues||{};const r=[];const un=(p.um||0)+(p.uf||0);
  if(un)r.push({k:'kids',um:p.um||0,uf:p.uf||0});else if((I.unk||[]).includes(id))r.push({k:'kids'});
  if((I.spouse||[]).includes(id))r.push({k:p.cs!=='martuar'&&kidsOf(id).length?'co':'sp',g:p.g});return r}
function renderSheet(){const id=S.open,p=P(id);if(!p){closeSheet();return}
  $('#sheetBack').hidden=!S.stack.length;
  const anc=chain(id).slice(1).reverse();const ks=kidsOf(id),sb=siblings(id);const bi=D.br.get(id);
  const isMe=S.me===id;const hasQ=p.unk||p.um||p.uf;const meW=isMe&&S.meSp&&p.sp?(p.g==='f'?L5('Gruaja jote','Deine Frau','Your wife','Votre épouse','Tua moglie'):L5('Burri yt','Dein Mann','Your husband','Votre mari','Tuo marito')):'';
  const act=[`<button data-pa="edit">${ico('edit')}${esc(t('a_edit'))}</button>`,`<button data-pa="child">${ico('child')}${esc(t('a_child'))}</button>`,`<button data-pa="tree">${ico('locate')}${esc(t('a_tree'))}</button>`,
    !P(S.me)?`<button data-pa="me">${ico('star')}${esc(t('a_isme'))}</button>`:isMe?`<button data-pa="none" disabled style="opacity:.6">${ico('star')}${esc(meW||t('a_isme2'))}</button>`:`<button data-pa="rel">${ico('lidhja')}${esc(t('a_rel'))}</button>`];
  const kidP=(p.hid||isMinor(p))&&!ks.length&&!p.um&&!p.uf;const sibB=`<button data-pa="sib">${ico('child')}${esc(L5('Shto vëlla ose motër','Geschwister hinzufügen','Add brother or sister','Ajouter un frère ou une sœur','Aggiungi un fratello o una sorella'))}</button>`;
  if(kidP){act[1]=p.p&&P(p.p)?sibB:''}
  if(!S.canWrite){act.splice(0,2)}
  if(OFF){act.splice(0,0,kidP?(p.p&&P(p.p)?sibB:''):`<button data-pa="skid">${ico('child')}${esc(t('dg_kid'))}</button>`)}
  for(let i=act.length-1;i>=0;i--)if(!act[i])act.splice(i,1);
  /* Stift bei jeder Angabe: für alle, die nicht selber ändern dürfen; nie bei Kindern ohne Namen */
  const canFx=!p.hid&&(OFF||!S.canWrite);const pen=f=>false?`<button class="pfx" data-fx="${f}" aria-label="${esc(L5('Korrigjo','Korrigieren','Correct','Corriger','Correggi'))}">${ico('edit')}</button>`:'';
  const miss=f=>false?`<dt>${esc(FXL(f))}</dt><dd><button class="pfmiss" data-fx="${f}">${ico('plus')}${esc(L5('E di? Plotëso','Weisst du es? Ergänzen','Do you know it? Add it','Vous le savez ? Complétez','Lo sai? Completa'))}</button></dd>`:'';
  const relB=false?`<button class="pfrel" data-fx="rel">${esc(L5('Nuk është e saktë','Stimmt nicht','Not correct','Inexact','Non è corretto'))}</button>`:'';
  $('#sheetBody').innerHTML=`
  ${S.fixQ&&S.fixQ.length?`<div class="fxbar"><span>${esc(fxCnt())}</span><button class="btn sm" data-fxsend>${ico('dergo')}${esc(L5('Dërgo','Senden','Send','Envoyer','Invia'))}</button><button class="ib" data-fxdrop aria-label="${esc(t('cancel'))}">${ico('x')}</button></div>`:''}
  <div class="pf-head">${av(id,104)}<h2>${esc(fullName(p))}${pen('n')}</h2>${p.hid?`<div class="sub kidnote">${esc(L5('Emri nuk tregohet, për mbrojtjen e fëmijës.','Name zum Schutz des Kindes nicht gezeigt.','Name not shown to protect the child.','Nom non affiché pour protéger l’enfant.','Nome non mostrato per proteggere il minore.'))}</div>`:''}${subline(id)?`<div class="sub">${esc(subline(id))}</div>`:''}${childPhrase(id)?`<div class="sub" style="font-weight:500">${esc(childPhrase(id))}</div>`:''}
    <div class="tags"><span class="badge ink">${esc(t('gen',D.gen.get(id)))}</span>${bi!=null?`<span class="badge">${esc(t('p_branch'))}${lang==='fr'?'\u00a0:':':'} ${esc(brName(bi))}</span>`:''}${isMe?`<span class="badge">${ico('star','ico" style="width:13px;height:13px')}${esc(meW||t('me'))}</span>`:''}</div>
    ${anc.length?`<div class="lineage" aria-label="${esc(t('p_line'))}">${anc.map(a=>`<button data-open="${esc(a)}">${esc(P(a).n)}</button><i>◆</i>`).join('')}<b>${esc(p.n)}</b></div>`:''}
  </div>
  <div class="pf-acts" style="grid-template-columns:repeat(${act.length},minmax(0,1fr))">${act.join('')}</div>${window.TF_portrait?window.TF_portrait(p):''}${canFx&&window.TF_qCheck?`<button class="btn big pfchk" data-chk="${esc(id)}">${ico('edit')}${esc(L5('Diçka nuk është në rregull?','Stimmt etwas nicht?','Something not right?'))}</button>`:''}${window.TF_sheetExtra?window.TF_sheetExtra(p):''}
  <div class="blk"><h4>${esc(t('p_data'))}</h4><dl class="kv">
    <dt>${esc(t('p_gen'))}</dt><dd>${D.gen.get(id)}</dd>
    <dt>${esc(t('fGender'))}</dt><dd>${esc(p.g==='m'?t('gM'):p.g==='f'?t('gF'):t('gU'))}</dd>
    ${p.bd||p.by||!canFx?`<dt>${esc(t('p_birth'))}</dt><dd>${esc(p.bd?fmtDate(p.bd):p.by||'–')}${pen('b')}</dd>`:miss('b')}
    ${p.dd||p.dy?`<dt>${esc(t('p_death'))}</dt><dd>${esc(p.dd?fmtDate(p.dd):p.dy)}${pen('dy')}</dd>`:''}
    ${p.pl?`<dt>${esc(t('p_place'))}</dt><dd>${esc(place(p.pl))}${pen('pl')}</dd>`:miss('pl')}
    ${p.res?`<dt>${esc(t('fRes'))}</dt><dd>${esc(place(p.res))}${pen('res')}</dd>`:miss('res')}
    ${!spMember(p)&&!p.sp&&canFx&&!isMinor(p)&&p.cs!=='beqar'?miss('sp'):''}
    ${p.ft&&!(P(p.p)&&P(p.p).g==='m')?`<dt>${esc(t('fFt'))}</dt><dd>${esc(p.ft)}</dd>`:''}
    ${p.mt&&!(p.mo&&P(p.mo))&&!(P(p.p)&&P(p.p).g==='f')?`<dt>${esc(t('fMother'))}</dt><dd>${esc(tidy(p.mt))}</dd>`:''}
    ${p.cs?`<dt>${esc(t('fCs'))}</dt><dd>${esc(csLabel(p.cs,p.g))}</dd>`:''}
    ${p.job?`<dt>${esc(t('fJob'))}</dt><dd>${esc(trText(p.job))}${pen('job')}</dd>`:isMinor(p)?'':miss('job')}
    ${p.tel?`<dt>${esc(t('fTel'))}</dt><dd>${esc(p.tel)}</dd>`:''}
    ${p.c?`<dt>${esc(t('p_added'))}</dt><dd>${esc(new Date(p.c).toLocaleDateString(LOC[lang]||'sq-AL'))}</dd>`:''}
  </dl>${false?`<button class="pfdead" data-fx="dy">${esc(L5('Ka ndërruar jetë? Na njofto','Verstorben? Melden','Passed away? Let us know','Décédé ? Signalez-le','È venuto a mancare? Segnalalo'))}</button>`:''}</div>
  <div class="blk"><h4>${esc(t('p_parent'))}${relB}</h4><div class="pchips">${p.p&&P(p.p)?pchip(p.p):`<span class="muted">${esc(t('rootP'))}</span>`}</div></div>
  ${kidP?'':`<div class="blk"><h4>${esc(t('p_kids'))} ${ks.length?`<span class="muted">· ${ks.length}</span>`:''}${ks.length?relB:''}</h4><div class="pchips">${ks.map(pchip).join('')}
    ${p.um||p.uf?`<span class="badge">${esc(unnamedText(p))}</span>`:''}${p.unk?`<span class="badge">${esc(t('unk'))}</span>`:''}${p.nok?`<span class="badge ink">${esc(t('nok'))}</span>`:''}
    ${!ks.length&&!p.um&&!p.uf&&!p.unk&&!p.nok?`<span class="muted">${esc(t('nokids'))}</span>`:''}</div>
    ${S.canWrite&&!p.nok?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn soft sm" data-pa="kids">${ico('plus')}${esc(t('a_kids'))}</button>${hasQ?askA([id],t('a_ask'),'btn wa sm'):''}</div>`:''}</div>`}
  ${sb.length?`<div class="blk"><h4>${esc(t('p_sibs'))} <span class="muted">· ${sb.length}</span>${relB}</h4><div class="pchips">${sb.map(pchip).join('')}</div></div>`:''}
  ${(()=>{const un=unclesOf(id),co=cousinsOf(id);return (un.length?`<div class="blk"><h4>${esc(L5('Xhaxhallarë, dajallarë, halla dhe teze','Onkel und Tanten','Uncles and aunts','Oncles et tantes','Zii e zie'))} <span class="muted">· ${un.length}</span></h4><div class="pchips">${un.map(pchip).join('')}</div></div>`:'')+
    (co.length?`<div class="blk" id="p_cous"><h4>${esc(L5('Kushërinjtë dhe kushërirat','Cousins und Cousinen','Cousins','Cousins et cousines','Cugini e cugine'))} <span class="muted">· ${co.length}</span></h4><div class="pchips">${co.map((c,i)=>i<8||S.cousAll===id?pchip(c):'').join('')}${co.length>8&&S.cousAll!==id?`<button class="pchip more" data-cousall>${esc(L5(`Shfaqi të gjithë (${co.length})`,`Alle zeigen (${co.length})`,`Show all (${co.length})`,`Tout afficher (${co.length})`,`Mostra tutti (${co.length})`))}</button>`:''}</div></div>`:'')})()}
  ${p.mo&&P(p.mo)?`<div class="blk"><h4>${esc(t('fMother'))}</h4><div class="pchips">${pchip(p.mo)}</div></div>`:''}
  ${(()=>{const sm=spMember(p);return sm?`<div class="blk"><h4>${esc(spLbl(p))}</h4><div class="pchips">${pchip(sm)}</div></div>`:p.sp?`<div class="blk"><h4>${esc(spLbl(p))}</h4><p style="font-weight:600">${esc(tidy(p.sp))} <span class="badge soft inlaw">${esc(inLaw(p))}</span>${pen('sp')}</p></div>`:''})()}
  ${p.nt?`<div class="blk"><h4>${esc(t('p_notes'))}</h4><div class="note">${esc(trText(p.nt))}</div></div>`:''}
  ${S.canWrite&&S.assets?`<div class="blk" style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn line sm" style="cursor:pointer">${ico('camera')}${esc(p.ph?t('a_photo2'):t('a_photo'))}<input type="file" accept="image/*" id="ph_in" hidden></label>${p.ph?`<button class="btn line sm" id="ph_rm">${ico('x')}${esc(L5('Hiq foton','Foto entfernen','Remove photo','Retirer la photo','Rimuovi foto'))}</button>`:''}</div>`:''}
  ${S.canWrite?`<div class="blk"><button class="danger" data-pa="del">${ico('trash')}${esc(t('a_del'))}</button></div>`:''}`;
  $('#sheetBody').querySelectorAll('[data-pa]').forEach(b=>b.onclick=()=>{const a=b.dataset.pa;
    if(a==='sfix'&&window.TF.sendFix){window.TF.sendFix(id);return}if(a==='skid'&&window.TF.sendKid){window.TF.sendKid(id);return}
    if(a==='sib'){if(OFF&&window.TF.sendKid){window.TF.sendKid(p.p);return}personForm({parent:p.p});return}
    if(a==='edit')personForm({id});if(a==='child')personForm({parent:id});if(a==='tree')showInTree(id);if(a==='kids')multiAdd(id);if(a==='del')askDelete(id);
    if(a==='me'){meSet(id);confetti();refresh()}if(a==='rel'){S.relA=S.me;S.relASp=!!(S.meSp&&P(S.me)&&P(S.me).sp);S.relB=id;S.relBSp=false;S.relScroll=1;closeSheet();go('lidhja')}});
  $('#sheetBody').querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>fixDialog(id,b.dataset.fx));
  $('#sheetBody').querySelector('[data-chk]')?.addEventListener('click',()=>window.TF_qCheck&&window.TF_qCheck(id));
  $('#sheetBody').querySelector('[data-fxsend]')?.addEventListener('click',()=>fixSend());
  $('#sheetBody').querySelector('[data-cousall]')?.addEventListener('click',()=>{S.cousAll=id;renderSheet()});
  $('#sheetBody').querySelector('[data-fxdrop]')?.addEventListener('click',()=>fixDrop());fxBar();
  $('#ph_in')?.addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)uploadPhoto(id,f)});
  $('#ph_rm')?.addEventListener('click',async()=>{const before={...P(id)};if(await put({...before,ph:''})){refresh();toast(L5('Fotoja u hoq.','Foto entfernt.','Photo removed.','Photo retirée.','Foto rimossa.'),()=>undoAll([()=>put(before)]))}});
}
/* Korrektur direkt im Profil: kleines Fenster, mehrere sammeln, alles in einer Nachricht.
   Gemerkte Korrekturen bleiben auf dem Gerät und der Balken steht auf jeder Seite, bis sie geschickt oder verworfen sind */
function fxCnt(){const n=(S.fixQ||[]).length;return L5(n===1?'1 korrigjim gati':n+' korrigjime gati',n===1?'1 Korrektur bereit':n+' Korrekturen bereit',n===1?'1 correction ready':n+' corrections ready',n===1?'1 correction prête':n+' corrections prêtes',n===1?'1 correzione pronta':n+' correzioni pronte')}
function fixSave(){LS.set('fixQ',(S.fixQ||[]).slice(0,300));fxBar()}
function fixDrop(){dialog({title:L5('Hiq korrigjimet?','Korrekturen verwerfen?','Discard the corrections?','Supprimer les corrections ?','Eliminare le correzioni?'),stack:true,
  body:`<p>${esc(L5('Korrigjimet që ke shënuar nuk do të dërgohen.','Die gemerkten Korrekturen werden nicht geschickt.','The corrections you noted will not be sent.','Les corrections notées ne seront pas envoyées.','Le correzioni annotate non verranno inviate.'))}</p>`,
  actions:[{label:t('cancel'),kind:'line',fn:()=>true},{label:L5('Hiqi','Verwerfen','Discard','Supprimer','Elimina'),fn:()=>{const ks=(S.fixQ||[]).flatMap(x=>x.qk||[]);S.fixQ=[];fixSave();if(window.TF_qUnskip)window.TF_qUnskip(ks);if(S.open)renderSheet();if(S.view==='plotesimi')renderView(false);return true}}]})}
function fxBar(){let b=document.getElementById('fxg');const q=(S.fixQ||[]).filter(x=>!S.P.size||P(x.id));if(q.length!==(S.fixQ||[]).length&&S.loaded)S.fixQ=q;
  if(!q.length||S.open||document.documentElement.dataset.demo!=null){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='fxg';b.className='fxbar fxg';b.setAttribute('role','status');document.body.appendChild(b)}
  b.innerHTML=`<span>${esc(fxCnt())}</span><button class="btn sm" data-fxsend>${ico('dergo')}${esc(L5('Dërgo','Senden','Send','Envoyer','Invia'))}</button><button class="ib" data-fxdrop aria-label="${esc(L5('Hiqi','Verwerfen','Discard','Supprimer','Elimina'))}">${ico('x')}</button>`;
  b.querySelector('[data-fxsend]').onclick=()=>fixSend();b.querySelector('[data-fxdrop]').onclick=()=>fixDrop()}
const FXL=f=>({n:t('dg_f_n'),b:t('p_birth'),dy:t('p_death'),pl:t('p_place'),res:t('fRes'),sp:t('fSpouse'),job:t('fJob'),rel:L5('Prindërit, fëmijët, vëllezërit ose motrat','Eltern, Kinder oder Geschwister','Parents, children or siblings','Parents, enfants, frères et sœurs','Genitori, figli o fratelli')})[f]||f;
const fixNow=(p,f)=>f==='b'?(p.bd?fmtDate(p.bd):p.by||''):f==='dy'?(p.dd?fmtDate(p.dd):p.dy||''):f==='sp'?(spouseOf(p)||''):f==='pl'||f==='res'?place(p[f]||''):f==='job'?trText(p.job||''):String(p[f]||'');
function fixDialog(id,f){const p=P(id);if(!p)return;const now=f==='rel'?'':fixNow(p,f);
  const take=(w,send)=>{const v=(w.querySelector('#fx_v').value||'').trim(),who=(w.querySelector('#fx_who').value||'').trim();const er=w.querySelector('#fx_err');const bad=m=>{er.textContent=m;er.hidden=false;return false};
    if(!who)return bad(L5('Shkruaj emrin tënd, që Administratori ta dijë kush e dërgoi.','Bitte deinen Namen eintragen, damit man weiss, von wem es kommt.','Please enter your name so it is clear who sent it.','Indiquez votre nom pour qu’on sache qui l’envoie.','Scrivi il tuo nome, così si sa chi lo manda.'));
    if(!v&&!(f==='dy'&&w.querySelector('#fx_unk')?.checked))return bad(L5('Shkruaj si është e saktë.','Bitte eintragen, was richtig ist.','Please enter what is correct.','Indiquez ce qui est correct.','Scrivi cosa è corretto.'));
    let val=v;if(f==='b'){const b=window.TF.parseDate?window.TF.parseDate(v):v;if(!b)return bad(t('dg_e_b2'));val=b}
    const unkY=f==='dy'&&w.querySelector('#fx_unk')?.checked;
    if(f==='dy'&&!unkY&&(!/^\d{4}$/.test(v)||+v>new Date().getFullYear()||(+(p.by||String(p.bd||'').slice(0,4))||0)>+v))return bad(t('dg_e_dy2'));
    LS.set('sender',who);const ff=unkY?'dec':f;if(unkY)val='1';S.fixQ=(S.fixQ||[]).filter(x=>!(x.id===id&&(x.f===f||x.f===ff)));S.fixQ.push({id,f:ff,a:ff==='rel'?'':window.TF.curVal?window.TF.curVal(p,ff):now,b:val});fixSave();
    if(send){setTimeout(fixSend,40);return true}renderSheet();toast(L5('U ruajt. Prek një laps tjetër ose «Dërgo».','Gemerkt. Tipp auf einen anderen Stift oder auf «Senden».','Noted. Tap another pencil or «Send».','Noté. Touchez un autre crayon ou « Envoyer ».','Annotato. Tocca un’altra matita o «Invia».'));return true};
  dialog({title:L5('Korrigjo','Korrigieren','Correct','Corriger','Correggi')+' · '+FXL(f),body:`<p class="muted" style="margin:0 0 12px">${esc(fullName(p))}</p>
    ${f==='rel'?`<label class="f"><span>${esc(L5('Çfarë nuk është e saktë?','Was stimmt nicht?','What is not correct?','Qu’est-ce qui est inexact ?','Cosa non è corretto?'))}</span><textarea id="fx_v" rows="3"></textarea></label>`
     :`<p class="fxnow"><small>${esc(now?L5('Tani shkruan','Jetzt steht','Now it says','Actuellement','Ora c’è scritto'):L5('Mungon ende','Fehlt noch','Still missing','Manque encore','Manca ancora'))}</small><b>${esc(now||'–')}</b></p>
      <label class="f"><span>${esc(L5('E saktë është','Richtig ist','It should say','La bonne information','Il dato corretto è'))}</span><input type="text" id="fx_v" autocomplete="off"${f==='b'?` inputmode="numeric" placeholder="${esc(L5('dd.mm.vvvv ose vvvv','TT.MM.JJJJ oder JJJJ','DD.MM.YYYY or YYYY','JJ.MM.AAAA ou AAAA','GG.MM.AAAA o AAAA'))}"`:f==='dy'?` inputmode="numeric" maxlength="4" placeholder="${esc(L5('vvvv','JJJJ','YYYY','AAAA','AAAA'))}"`:''}></label>${f==='dy'?`<label class="chk" style="margin:4px 0 10px"><input type="checkbox" id="fx_unk"> ${esc(L5('Viti nuk dihet','Jahr unbekannt','Year unknown','Année inconnue','Anno sconosciuto'))}</label>`:''}`}
    <label class="f"><span>${esc(L5('Emri yt','Dein Name','Your name','Votre nom','Il tuo nome'))}</span><input type="text" id="fx_who" value="${esc(LS.get('sender',''))}" autocomplete="name"></label>
    <p class="dgwarn" id="fx_err" hidden></p><p class="muted" style="font-size:14px;margin:8px 0 0">${esc(L5('Asgjë nuk ndryshon në pemë pa e parë Administratori.','Im Baum ändert sich nichts, bevor Admin es übernimmt.','Nothing changes in the tree until Admin accepts it.','Rien ne change dans l’arbre avant que Admin ne l’accepte.','Nell’albero non cambia nulla finché Admin non lo accetta.'))}</p>`,
    actions:[{label:L5('Edhe diçka','Noch etwas','Something else','Autre chose','Altro ancora'),kind:'line',fn:w=>take(w,false)},{label:L5('Dërgo','Senden','Send','Envoyer','Invia'),icon:'dergo',fn:w=>take(w,true)}],
    guard:w=>!!(w.querySelector('#fx_v').value||'').trim()||!!w.querySelector('#fx_unk')?.checked})}
async function fixSend(){const q=S.fixQ||[];if(!q.length)return;const who=LS.get('sender','');const by=new Map();q.forEach(x=>{if(!by.has(x.id))by.set(x.id,[]);by.get(x.id).push(x)});
  const parts=[...by.entries()].map(([id,xs])=>{const p=P(id);const ch={};const lines=[`Lloji: Korrigjim`,`Personi: ${fullName(p)}${p.by?' ('+p.by+')':''}`];let note='';
    xs.forEach(x=>{if(x.f==='rel'){note+=(note?'\n':'')+x.b;lines.push(`Shënim: ${x.b}`)}else{ch[x.f]=[x.a,x.b];lines.push(`${t('dg_f_'+x.f)}: ${x.f==='dec'||x.f==='alv'||x.f==='spx'?'–':x.a||'–'} → ${x.f==='dec'?'po (viti nuk dihet)':x.f==='alv'?'po ('+x.b+')':x.f==='spx'?'po':x.b}`)}});
    const o=Object.keys(ch).length?{k:'fix',id,idN:fullName(p),ch,...(note?{note}:{})}:{k:'msg',id,idN:fullName(p),txt:note};return {o,lines,id}});
  const done=u=>{S.fixQ=[];fixSave();if(S.open)renderSheet();
    if(u)waThanks(u)};
  /* Login-Version mit Beiträgen: direkt unter «Kontribute» ablegen */
  if(window.TF_Ksend&&!OFF&&window.TF_KviaWA&&!window.TF_KviaWA()){let ok=true;for(const x of parts){const p=P(x.id);const base={id:'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n:p.n,ln:p.ln||'',g:p.g||'',pid:x.id,who,t:Date.now(),st:'pending'};
      /* Korrektur als Korrektur ablegen (mit Feld und Wert), «Stimmt nicht» als Nachricht */
      const d=x.o.k==='fix'?{...base,kind:'fix',ch:x.o.ch,nt:x.o.note||''}:{...base,kind:'msg',txt:x.o.txt||'',nt:x.o.txt||''};ok=(await window.TF_Ksend(d))&&ok}
    if(ok){done();confetti();const adm=String((S.meta&&S.meta.author)||'').trim().split(/\s+/)[0]||'Admin';toast(window.TF_CHECK?L5(`Faleminderit! ${/[bcçdfghjklmnpqrstvxz]$/i.test(adm)?adm+'i':adm} e merr menjëherë.`,`Danke! ${adm} bekommt es sofort.`,`Thank you! ${adm} gets it right away.`):L5('Faleminderit! U dërgua te «Kontribute».','Danke! Unter «Beiträge» abgelegt.','Thank you! Saved under «Contributions».','Merci ! Enregistré sous « Contributions ».','Grazie! Salvato in «Contributi».'))}else toast(L5('Nuk u dërgua. Provo përsëri.','Nicht gesendet. Bitte nochmals versuchen.','Not sent. Please try again.'));return}
  if(window.TF.waSendMulti)window.TF.waSendMulti(parts,'PLOTËSIM',done)}
/* Zivilstand nach Geschlecht; ohne Geschlecht und im Formular beide Formen (zuerst Mann, dann Frau) */
function csLabel(v,g){const s=t('cs_'+v);if(g!=='m'&&g!=='f'||!s.includes(' / '))return s;const [m,f]=s.split(' / ');return g==='f'?f:m}
function spLbl(p){return p.g==='m'?L5('Bashkëshortja','Ehefrau','Wife','Épouse','Moglie'):p.g==='f'?L5('Bashkëshorti','Ehemann','Husband','Époux','Marito'):t('p_spouse')}
function fmtDate(s){const [y,m,d]=s.split('-');return lang==='sq'?`${+d}. ${t('months')[+m-1]} ${y}`:lang==='de'?`${+d}. ${t('months')[+m-1]} ${y}`:lang==='fr'&&+d===1?`1er ${t('months')[+m-1]} ${y}`:`${+d} ${t('months')[+m-1]} ${y}`}
/* Profilfoto: Ausschnitt im Kreis wählen (schieben, vergrössern), beim Hochladen anzeigen, danach «Kthe» */
async function uploadPhoto(id,file){let img;try{img=await createImageBitmap(file)}catch(e){toast(t('photoFail'),null,{err:1});return}
  const Dz=260;const w=img.width,h=img.height;const s0=Dz/Math.min(w,h);let z=1,ox=0,oy=0;
  const sc=()=>s0*z;const clamp=()=>{const S2=sc();ox=Math.min(0,Math.max(Dz-w*S2,ox));oy=Math.min(0,Math.max(Dz-h*S2,oy))};
  ox=(Dz-w*s0)/2;oy=h>w?Math.max(Dz-h*s0,-(h*s0-Dz)*.12):(Dz-h*s0)/2;clamp();let busy=false,gone=false;
  /* abgebrochen oder Fenster zu: kein neues Foto speichern, kein anderes Fenster schliessen */
  const dw=dialog({title:L5('Zgjidh pjesën e fotos','Ausschnitt wählen','Choose the crop','Choisir le cadrage','Scegli il ritaglio'),stack:true,
    body:`<p class="muted" style="margin:0 0 10px;font-size:14px">${esc(L5('Tërhiq foton dhe zmadhoje, që koka të jetë brenda rrethit.','Foto schieben und vergrössern, bis der Kopf im Kreis ist.','Drag and zoom the photo until the head is inside the circle.','Déplacez et agrandissez la photo jusqu’à ce que la tête soit dans le cercle.','Sposta e ingrandisci la foto finché la testa è nel cerchio.'))}</p>
      <div class="phcrop"><canvas id="pc_c" width="${Dz*2}" height="${Dz*2}" style="width:${Dz}px;height:${Dz}px"></canvas></div>
      <label class="f" style="margin-top:12px"><span>${esc(L5('Madhësia','Grösse','Size','Taille','Dimensione'))}</span><input type="range" id="pc_z" min="1" max="4" step="0.01" value="1"></label><div class="pferr" id="pc_e" hidden></div>`,
    onClose:()=>{gone=true},
    actions:[{label:t('cancel'),kind:'line',fn:()=>{gone=true;return true}},{label:t('save'),fn:w2=>{if(busy)return false;busy=true;const btn=[...w2.querySelectorAll('.df .btn')].pop();const old=btn?btn.textContent:'';if(btn){btn.textContent=L5('Fotoja po ngarkohet …','Foto wird geladen …','Uploading photo …','Envoi de la photo …','Caricamento foto …');btn.disabled=true}
      const er=w2.querySelector('#pc_e');er.hidden=true;
      (async()=>{try{const o=document.createElement('canvas');o.width=o.height=600;const S2=sc();o.getContext('2d').drawImage(img,-ox/S2,-oy/S2,Dz/S2,Dz/S2,0,0,600,600);
          const blob=await new Promise(r=>o.toBlob(r,'image/jpeg',.88));const res=await S.assets.upload(blob);if(gone||!dw.isConnected){busy=false;return}if(!res||!res.id)throw new Error('upload');
          const before={...P(id)};if(!(await put({...before,ph:res.id},true)))throw new Error('put');if(dw.isConnected)closeDlg();refresh();toast(t('saved'),()=>undoAll([()=>put(before)]))}
        catch(e){busy=false;if(btn){btn.textContent=old;btn.disabled=false}er.textContent=t('photoFail')+' '+L5('Provo përsëri.','Versuch es nochmals.','Try again.','Réessayez.','Riprova.');er.hidden=false}})();return false}}],
    onMount:w2=>{const cv=w2.querySelector('#pc_c'),cx=cv.getContext('2d'),zr=w2.querySelector('#pc_z');
      const draw=()=>{clamp();cx.setTransform(2,0,0,2,0,0);cx.clearRect(0,0,Dz,Dz);cx.drawImage(img,ox,oy,w*sc(),h*sc())};draw();
      const zoomTo=(nz,px,py)=>{nz=Math.max(1,Math.min(4,nz));const S1=sc();const ix=(px-ox)/S1,iy=(py-oy)/S1;z=nz;const S2=sc();ox=px-ix*S2;oy=py-iy*S2;draw();zr.value=z};
      zr.addEventListener('input',()=>zoomTo(+zr.value,Dz/2,Dz/2));
      const pts=new Map();let st=null,pin=null;
      cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});st={x:e.clientX,y:e.clientY,ox,oy};if(pts.size===2){const [a,b]=[...pts.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y),z}}});
      cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const r=cv.getBoundingClientRect(),k=Dz/r.width;
        if(pts.size===2&&pin){const [a,b]=[...pts.values()];zoomTo(pin.z*Math.hypot(a.x-b.x,a.y-b.y)/pin.d,((a.x+b.x)/2-r.left)*k,((a.y+b.y)/2-r.top)*k);return}
        ox=st.ox+(e.clientX-st.x)*k;oy=st.oy+(e.clientY-st.y)*k;draw()});
      const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pin=null;if(pts.size===1){const p0=[...pts.values()][0];st={x:p0.x,y:p0.y,ox,oy}}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
      cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),k=Dz/r.width;zoomTo(z*Math.exp(-e.deltaY*.002),(e.clientX-r.left)*k,(e.clientY-r.top)*k)},{passive:false})}})}

/* ---------- Formular: Person ---------- */
/* Nachname eines neuen Kindes: vom Vater. Bei einer Tochter der Familie ab Generation 7 vom Ehemann (Nachname aus «sp») */
const fatherOfKid=par=>{if(!par||par.g!=='f')return '';return tidy(String(spouseOf(par)||par.sp||'').replace(/\([^)]*\)/g,' '))};
/* Nachname für ein neues Kind einer Tochter: zuerst wie die Geschwister; sonst vom Vater, ohne Wörter, die im Baum Orte sind */
function kidLn(par){if(!par)return '';if(par.g!=='f')return par.ln||'';const g=(D.gen.get(par.id)||0)+1;if(g<7)return '';
  const sib=kidsOf(par.id).map(k=>tidy(P(k).ln||'')).filter(Boolean);if(sib.length){const c=new Map();sib.forEach(x=>c.set(x,(c.get(x)||0)+1));return [...c.entries()].sort((a,b)=>b[1]-a[1])[0][0]}
  const pl=new Set();[...S.P.values()].forEach(q=>[q.pl,q.res].forEach(v=>{if(v)norm(v).split(/[\s,\-–()]+/).filter(x=>x.length>2).forEach(x=>pl.add(x))}));if(S.meta&&S.meta.village)pl.add(norm(S.meta.village));
  const w=fatherOfKid(par).split(/\s+/).filter(Boolean);if(w.length<2)return '';const last=w[w.length-1].split(/[-–]/).filter(x=>x&&!pl.has(norm(x)));
  return last.length&&!w.slice(0,-1).every(x=>pl.has(norm(x)))?last.join('-'):''}
function personForm({id,parent,setMe,draft,onSaved,title,info}){
  if(!S.canWrite){toast(t('readonly'));return}if(blocked())return;
  const isNew=!id;const par0=P(parent||'');const base=id?{...P(id)}:{id:newId(),n:'',nk:'',ln:par0?kidLn(par0):'',mt:par0&&par0.g==='f'?fullName(par0):par0&&par0.g==='m'?(spouseOf(par0)||''):'',ft:par0&&par0.g==='f'?fatherOfKid(par0):'',res:'',job:'',cs:'',tel:'',c:Date.now(),g:'',p:parent||'',o:0,by:'',dy:'',bd:'',dd:'',pl:'',sp:'',nt:'',ph:'',um:0,uf:0,unk:false,nok:false,src:'app'};
  /* Entwurf auf dem Gerät: bleibt, bis gespeichert oder verworfen */
  const DKEY='pfDraft',dk=(id||'')+'|'+(parent||'');let restored=false;
  if(!draft){const sv=LS.get(DKEY,null);if(sv&&sv.k===dk&&Date.now()-(sv.at||0)<14*864e5&&sv.d){
    /* alte Entwürfe mit allen Feldern verwerfen; bei neuen Personen nur, wenn es die Person noch nicht gibt */
    if(id?!sv.delta:(sv.d.id&&S.P.has(sv.d.id)))LS.set(DKEY,null);else{draft=sv.d;restored=true}}}
  const d=draft?{...base,...draft}:base;for(const k of Object.keys(d))if(d[k]&&d[k].__del)delete d[k];
  /* Ehepartner: verbunden nur, wenn ausdrücklich gewählt; sonst angeheiratet (nur Name) */
  if(!d.sp&&d.spId&&P(d.spId))d.sp=fullName(P(d.spId));const spTxt0=d.sp||'';let spCh=d.spId&&P(d.spId)?d.spId:'';
  const FK=['n','nk','ln','g','p','sib','by','dy','bd','dd','pl','res','mt','sp','spId','cs','job','tel','nt','um','uf','unk','nok','dec'];
  const sig=o=>JSON.stringify(FK.map(k=>k==='dec'?!!o[k]:k==='um'||k==='uf'?+o[k]||0:k==='unk'||k==='nok'?!!o[k]:String(o[k]??'').trim()));
  const baseSig=sig(JSON.parse(JSON.stringify(base)));const dirty=()=>sig(d)!==baseSig;
  const mine=()=>{const sv=LS.get(DKEY,null);return !sv||sv.k===dk};
  /* was sich gegenüber dem Stand beim Öffnen geändert hat (bei bestehenden Personen nur das merken und speichern) */
  const B0=JSON.parse(JSON.stringify(base));const chg=()=>{const o={};for(const k of new Set([...Object.keys(B0),...Object.keys(d)]))if(JSON.stringify(d[k]??null)!==JSON.stringify(B0[k]??null))o[k]=k in d?d[k]:{__del:1};return o};
  let savedOk=false;
  const keepDraft=()=>{try{if(savedOk)return;if(dirty())LS.set(DKEY,{at:Date.now(),k:dk,d:id?chg():{...d},delta:id?1:0,title:fullName(d)||d.n||''});else if(mine())LS.set(DKEY,null)}catch(e){}};const dropDraft=()=>{if(mine())LS.set(DKEY,null)};
  const parentLbl=()=>d.p&&P(d.p)?`${av(d.p,32)}<span>${esc(P(d.p).n)} <small class="muted">· ${esc(t('genS',D.gen.get(d.p)))}</small></span>`:`<span class="av u" style="--s:32px">–</span><span class="muted">${esc(t('fNoParent'))}</span>`;
  const body=`${restored?`<div class="pfdraft" id="f_drn">${ico('history')}<span>${esc(L5('U rikthye ajo që kishe filluar.','Was du angefangen hattest, ist wieder da.','What you had started is back.','Ce que vous aviez commencé est revenu.','Ciò che avevi iniziato è tornato.'))}</span><button type="button" class="btn line sm" id="f_drclr">${esc(L5('Fillo nga e para','Neu beginnen','Start over','Recommencer','Ricomincia'))}</button></div>`:''}<div class="pferr" id="f_err" hidden></div><div class="prev" id="f_prev"></div>
  <label class="f"><span>${esc(t('fName'))}</span><input type="text" id="f_n" value="${esc(d.n)}" maxlength="80" autocomplete="off"></label>
  <div class="g2"><label class="f"><span>${esc(t('fLn'))}</span><input type="text" id="f_ln" value="${esc(d.ln||'')}" maxlength="60" autocomplete="off"></label><label class="f"><span>${esc(t('fNick'))} · ${esc(t('optional'))}</span><input type="text" id="f_nk" value="${esc(d.nk)}" maxlength="40" autocomplete="off"></label></div>
  <div class="f" style="display:grid;gap:6px"><span class="muted" style="font-size:14px;font-weight:600">${esc(t('fGender'))}</span><div class="seg" id="f_g">${[['m','gM'],['f','gF'],['','gU']].map(([g,k])=>`<button type="button" data-g="${g}" class="${d.g===g?'on':''}">${esc(t(k))}</button>`).join('')}</div></div>
  <div class="f" style="display:grid;gap:6px"><span class="muted" style="font-size:14px;font-weight:600">${esc(t('fParent'))}</span><button type="button" class="selbtn" id="f_p">${parentLbl()}</button></div>
  ${!d.p?`<div class="f" style="display:grid;gap:6px"><span class="muted" style="font-size:14px;font-weight:600">${esc(L5('Vëlla ose motër i/e','Bruder oder Schwester von','Brother or sister of','Frère ou sœur de','Fratello o sorella di'))} · ${esc(t('optional'))}</span><button type="button" class="selbtn" id="f_sib">${d.sib&&P(d.sib)?`${av(d.sib,32)}<span>${esc(fullName(P(d.sib)))} <small class="muted">· ${esc(t('genS',D.gen.get(d.sib)))}</small></span>`:`<span class="av u" style="--s:32px">+</span><span class="muted">${esc(L5('Lidhe me një vëlla ose motër','Mit Bruder oder Schwester verknüpfen','Link to a brother or sister','Relier à un frère ou une sœur','Collega a un fratello o una sorella'))}</span>`}</button><small class="muted">${esc(L5('Kur prindërit nuk dihen. Personi del pranë vëllait ose motrës, në të njëjtin brez.','Wenn die Eltern unbekannt sind. Die Person steht dann neben dem Bruder oder der Schwester, in derselben Generation.','If the parents are unknown. The person then appears next to the brother or sister, in the same generation.','Si les parents sont inconnus. La personne apparaît alors à côté du frère ou de la sœur, dans la même génération.','Se i genitori non sono noti. La persona appare accanto al fratello o alla sorella, nella stessa generazione.'))}</small></div>`:''}
  <div class="g2"><label class="f"><span>${esc(t('fBy'))}</span><input type="number" id="f_by" inputmode="numeric" min="1700" max="2100" value="${esc(d.by)}"></label><label class="f"><span>${esc(t('fDy'))}</span><input type="number" id="f_dy" inputmode="numeric" min="1700" max="2100" value="${esc(d.dy)}"></label></div>
  <label class="ck" style="margin:-4px 0 6px"><input type="checkbox" id="f_dec"${d.dec?' checked':''}>${esc(L5('I/e ndjerë, viti nuk dihet','Verstorben, Jahr unbekannt','Deceased, year unknown','Décédé(e), année inconnue','Defunto/a, anno sconosciuto'))}</label>
  <div class="g2"><label class="f"><span>${esc(t('fBd'))}</span><input type="date" id="f_bd" value="${esc(d.bd)}"></label><label class="f"><span>${esc(t('fDd'))}</span><input type="date" id="f_dd" value="${esc(d.dd)}"></label></div>
  <div class="g2"><label class="f"><span>${esc(t('fPlace'))}</span><input type="text" id="f_pl" value="${esc(d.pl)}" maxlength="80" list="dl_pl"></label><label class="f"><span>${esc(t('fRes'))}</span><input type="text" id="f_res" value="${esc(d.res||'')}" maxlength="80" list="dl_pl"></label></div>
  <datalist id="dl_pl">${[...new Set([...S.P.values()].flatMap(x=>[x.pl,x.res]).filter(Boolean))].sort().map(v=>`<option value="${esc(v)}">`).join('')}</datalist>
  <div class="g2">${d.p&&P(d.p)&&P(d.p).g==='f'?`<label class="f"><span>${esc(t('fFt'))}</span><input type="text" id="f_ft" value="${esc(d.ft||'')}" maxlength="80"></label>`:`<label class="f"><span>${esc(t('fMt'))}</span><input type="text" id="f_mt" value="${esc(d.mt||'')}" maxlength="80"></label>`}<label class="f"><span>${esc(t('fSpouse'))}</span><input type="text" id="f_sp" value="${esc(d.sp)}" maxlength="80" autocomplete="off"></label></div>
  <div class="spq" id="f_spq" hidden></div>
  ${!(d.spId&&P(d.spId))?`<label class="f"><span>${esc(L5('Datëlindja e bashkëshortit/es','Geburtsdatum Ehepartner/in','Spouse’s date of birth'))}</span><input type="text" id="f_spbd" inputmode="numeric" placeholder="${esc(L5('DD.MM.VVVV','TT.MM.JJJJ','DD.MM.YYYY'))}" value="${esc(d.spBd&&/^\d{4}-\d{2}-\d{2}$/.test(d.spBd)?d.spBd.slice(8)+'.'+d.spBd.slice(5,7)+'.'+d.spBd.slice(0,4):(d.spBd||''))}" maxlength="10"></label>`:''}
  <div class="g2"><label class="f"><span>${esc(t('fCs'))}</span><select id="f_cs">${['','beqar','martuar','ndare','ve'].map(v=>`<option value="${v}"${(d.cs||'')===v?' selected':''}>${esc(v?csLabel(v):'–')}</option>`).join('')}</select></label><label class="f"><span>${esc(t('fJob'))}</span><input type="text" id="f_job" value="${esc(d.job||'')}" maxlength="80"></label></div>
  <label class="f"><span>${esc(t('fTel'))} · ${esc(t('optional'))}</span><input type="text" id="f_tel" value="${esc(d.tel||'')}" maxlength="80" inputmode="tel"></label>
  <div class="f" style="display:grid;gap:8px"><span class="muted" style="font-size:14px;font-weight:600">${esc(t('fUnnamed'))}</span><div style="display:flex;gap:22px;flex-wrap:wrap">
    <div class="stepper"><button type="button" data-st="um,-1">−</button><b id="f_um">${d.um||0}</b><button type="button" data-st="um,1">+</button><span>${esc(t('fSons'))}</span></div>
    <div class="stepper"><button type="button" data-st="uf,-1">−</button><b id="f_uf">${d.uf||0}</b><button type="button" data-st="uf,1">+</button><span>${esc(t('fDaughters'))}</span></div></div></div>
  <label class="ck"><input type="checkbox" id="f_unk"${d.unk?' checked':''}>${esc(t('unk'))}</label>
  <label class="ck"><input type="checkbox" id="f_nok"${d.nok?' checked':''}>${esc(t('nok'))}</label>
  ${info?`<div class="f"><span>${esc(L5('Shënimi i dërguesit (vetëm për ty)','Bemerkung des Absenders (nur für dich)','Sender’s remark (only for you)','Remarque de l’expéditeur (pour vous seul)','Nota del mittente (solo per te)'))}</span><p class="note" style="white-space:pre-wrap;margin:0">${esc(info)}</p></div>`:''}
  <label class="f"><span>${esc(t('fNotes'))}</span><textarea id="f_nt" maxlength="4000">${esc(d.nt)}</textarea><small class="muted">${esc(L5('Këtë shënim e sheh edhe familja në lidhjen publike.','Diese Notiz sieht auch die Familie im öffentlichen Link.','The family also sees this note in the public link.','La famille voit aussi cette note dans le lien public.','Anche la famiglia vede questa nota nel link pubblico.'))}</small></label>`;
  const read=w=>{d.n=w.querySelector('#f_n').value;d.nk=w.querySelector('#f_nk').value.trim();d.ln=w.querySelector('#f_ln').value.trim();d.by=w.querySelector('#f_by').value;d.dy=w.querySelector('#f_dy').value;d.bd=w.querySelector('#f_bd').value;d.dd=w.querySelector('#f_dd').value;
    d.pl=w.querySelector('#f_pl').value.trim();d.sp=w.querySelector('#f_sp').value.trim();{const e=w.querySelector('#f_spbd');if(e){const v=e.value.trim();const m=v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(m){const dt=new Date(Date.UTC(+m[3],+m[2]-1,+m[1]));d.spBd=dt.getUTCMonth()===+m[2]-1&&dt<=new Date()?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):d.spBd}else if(/^\d{4}$/.test(v))d.spBd=v;else if(!v)delete d.spBd}}if(spCh&&!spMatches(d.sp,d.id).some(q=>q.id===spCh)&&norm(d.sp)!==norm(spTxt0))spCh='';if(!d.sp)spCh='';d.spId=spCh;d.res=w.querySelector('#f_res').value.trim();if(w.querySelector('#f_mt'))d.mt=w.querySelector('#f_mt').value.trim();if(w.querySelector('#f_ft'))d.ft=w.querySelector('#f_ft').value.trim();d.cs=w.querySelector('#f_cs').value;d.job=w.querySelector('#f_job').value.trim();d.tel=w.querySelector('#f_tel').value.trim();d.nt=w.querySelector('#f_nt').value;d.unk=w.querySelector('#f_unk').checked;d.nok=w.querySelector('#f_nok').checked;
    if(d.bd&&!d.by)d.by=d.bd.slice(0,4);if(d.dd&&!d.dy)d.dy=d.dd.slice(0,4);const dc=w.querySelector('#f_dec');d.dec=!!(dc&&dc.checked&&!d.dy&&!d.dd);if(!d.dec)delete d.dec;return d};
  const showErr=(w,html)=>{const e=w.querySelector('#f_err');if(!e)return;if(!html){e.hidden=true;e.innerHTML='';return}e.innerHTML=html;e.hidden=false;e.scrollIntoView({block:'nearest',behavior:'smooth'})};
  const fieldErr=(w,sel,msg)=>{const i=w.querySelector(sel);if(i){i.style.borderColor='var(--red)';i.focus()}showErr(w,`<b>${esc(msg)}</b>`)};
  /* Jahre prüfen: Unmögliches nicht speichern, Ungewöhnliches nachfragen */
  const checkYears=w=>{const Y=new Date().getFullYear(),today=new Date().toISOString().slice(0,10);
    w.querySelectorAll('#f_by,#f_dy,#f_bd,#f_dd').forEach(i=>i.style.borderColor='');
    if(d.bd&&d.by&&d.by!==d.bd.slice(0,4))d.by=d.bd.slice(0,4);if(d.dd&&d.dy&&d.dy!==d.dd.slice(0,4))d.dy=d.dd.slice(0,4);
    for(const [k,sel] of [['by','#f_by'],['dy','#f_dy']]){const v=String(d[k]||'').trim();if(!v)continue;if(!/^\d{4}$/.test(v)||+v<1500)return fieldErr(w,sel,L5('Viti duhet të ketë 4 shifra, p.sh. 1956.','Das Jahr braucht 4 Ziffern, zum Beispiel 1956.','The year needs 4 digits, e.g. 1956.','L’année doit avoir 4 chiffres, p. ex. 1956.','L’anno deve avere 4 cifre, ad es. 1956.')),false;
      if(+v>Y)return fieldErr(w,sel,L5('Ky vit është në të ardhmen.','Dieses Jahr liegt in der Zukunft.','This year is in the future.','Cette année est dans le futur.','Questo anno è nel futuro.')),false}
    for(const [k,sel] of [['bd','#f_bd'],['dd','#f_dd']])if(d[k]&&d[k]>today)return fieldErr(w,sel,L5('Kjo datë është në të ardhmen.','Dieses Datum liegt in der Zukunft.','This date is in the future.','Cette date est dans le futur.','Questa data è nel futuro.')),false;
    if(d.by&&d.dy&&+d.dy<+d.by||d.bd&&d.dd&&d.dd<d.bd)return fieldErr(w,'#f_dy',L5('Viti i vdekjes është para lindjes.','Das Todesjahr liegt vor der Geburt.','The year of death is before the birth.','L’année du décès est avant la naissance.','L’anno della morte è prima della nascita.')),false;
    return true};
  const oddYears=()=>{const out=[];const by=+d.by||0;if(!by)return out;const par=d.p&&P(d.p);
    if(par&&+par.by){const gap=by-(+par.by);if(gap<14)out.push(gap<=0?L5(`${fullName(d)} del më i/e vjetër se prindi ${par.n} (${par.by}).`,`${d.n} wäre älter als der Elternteil ${par.n} (${par.by}).`,`${d.n} would be older than the parent ${par.n} (${par.by}).`,`${d.n} serait plus âgé(e) que le parent ${par.n} (${par.by}).`,`${d.n} sarebbe più vecchio/a del genitore ${par.n} (${par.by}).`):L5(`Vetëm ${gap} vjet diferencë me prindin ${par.n}.`,`Nur ${gap} Jahre Abstand zum Elternteil ${par.n}.`,`Only ${gap} years between ${d.n} and the parent ${par.n}.`,`Seulement ${gap} ans d’écart avec le parent ${par.n}.`,`Solo ${gap} anni di differenza con il genitore ${par.n}.`))}
    if(id)for(const k of kidsOf(id)){const kp=P(k);if(+kp.by&&(+kp.by)-by<14){out.push(L5(`Fëmija ${kp.n} (${kp.by}) është shumë afër këtij viti.`,`Das Kind ${kp.n} (${kp.by}) liegt zu nahe an diesem Jahr.`,`The child ${kp.n} (${kp.by}) is too close to this year.`,`L’enfant ${kp.n} (${kp.by}) est trop proche de cette année.`,`Il figlio/la figlia ${kp.n} (${kp.by}) è troppo vicino/a a questo anno.`));break}}
    return out};
  let busy=false;
  const doSave=async(w,more,force)=>{if(busy)return false;read(w);showErr(w,'');if(!d.n.trim()){const i=w.querySelector('#f_n');i.focus();i.style.borderColor='var(--red)';showErr(w,`<b>${esc(t('nameMissing'))}</b>`);return false}
    for(const sel of ['#f_bd','#f_dd','#f_sbd']){const i=w.querySelector(sel);if(i&&i.validity&&i.validity.badInput){fieldErr(w,sel,L5('Data nuk është e plotë. Nëse e di vetëm vitin, shkruaje te viti.','Das Datum ist nicht vollständig. Kennst du nur das Jahr, trag es beim Jahr ein.','The date is incomplete. If you only know the year, enter it under year.'));return false}}
    if(!checkYears(w))return false;
    if(!force){const odd=oddYears();if(odd.length){showErr(w,`<b>${esc(L5('A është e saktë?','Stimmt das?','Is that right?','Est-ce exact ?','È corretto?'))}</b> ${esc(odd.join(' '))}<div class="pferr-a"><button type="button" class="btn sm" id="f_force">${esc(L5('Ruaj gjithsesi','Trotzdem speichern','Save anyway','Enregistrer quand même','Salva comunque'))}</button></div>`);w.querySelector('#f_force').onclick=()=>doSave(w,more,true);return false}}
    if(isNew&&d.p&&!w._dupOk){const dup=kidsOf(d.p).map(P).filter(Boolean).find(k=>!k.hid&&norm(k.n)===norm(d.n.trim()));if(dup){const pn=P(d.p).n;
      showErr(w,`<b>${esc(L5(`${pn} ka tashmë një fëmijë me emrin ${dup.n}. A është i njëjti person?`,`${pn} hat schon ein Kind ${dup.n}. Ist es dieselbe Person?`,`${pn} already has a child called ${dup.n}. Is it the same person?`,`${pn} a déjà un enfant nommé ${dup.n}. Est-ce la même personne ?`,`${pn} ha già un figlio/una figlia di nome ${dup.n}. È la stessa persona?`))}</b><div class="pferr-a"><button type="button" class="btn line sm" id="f_dupo">${esc(L5(`Hap ${dup.n}`,`${dup.n} öffnen`,`Open ${dup.n}`,`Ouvrir ${dup.n}`,`Apri ${dup.n}`))}</button><button type="button" class="btn sm" id="f_dupn">${esc(L5('Krijoje gjithsesi','Trotzdem neu anlegen','Create anyway','Créer quand même','Crea comunque'))}</button></div>`);
      w.querySelector('#f_dupo').onclick=()=>{dropDraft();closeDlg();openProfile(dup.id)};w.querySelector('#f_dupn').onclick=()=>{w._dupOk=true;doSave(w,more,force)};return false}}
    if(d.nok)d.unk=false;if(d.p)d.sib='';if(d.sib&&P(d.sib)&&P(d.sib).sib===d.id)d.sib='';const prev=id?{...P(id)}:null;
    if(isNew||prev.p!==d.p)d.o=ordFor(d.p,d,d.id);
    let out=d;if(!isNew){const c=chg();out={...P(id)};for(const k in c){if(c[k]&&c[k].__del)delete out[k];else out[k]=c[k]}out.o=d.o}
    const parBefore=isNew&&d.p&&P(d.p)?{...P(d.p)}:null;
    busy=true;w.querySelectorAll('.df .btn').forEach(b=>b.disabled=true);
    const ok=await put(out,true);busy=false;w.querySelectorAll('.df .btn').forEach(b=>b.disabled=false);
    if(!ok){refresh();showErr(w,`<b>${esc(t('saveErr'))}</b> ${esc(L5('Gjithçka që shkrove është ende këtu.','Alles, was du eingetragen hast, ist noch da.','Everything you entered is still here.','Tout ce que vous avez saisi est encore là.','Tutto ciò che hai inserito è ancora qui.'))}<div class="pferr-a"><button type="button" class="btn sm" id="f_retry">${ico('refresh')}${esc(L5('Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova'))}</button></div>`);w.querySelector('#f_retry').onclick=()=>doSave(w,more,true);keepDraft();return false}
    savedOk=true;dropDraft();w._dupOk=false;
    if(!isNew&&prev&&!String(prev.sp||'').trim()&&String(d.sp||'').trim()&&!d.spId&&kidsOf(d.id).length)setTimeout(()=>askParentOfKids(d.id,d.sp),450);
    let parFail=false;if(isNew&&d.p&&P(d.p)){const pp={...P(d.p)};let ch=false;if(pp.unk){pp.unk=false;ch=true}if(pp.nok){pp.nok=false;ch=true}if(d.g==='m'&&pp.um>0){pp.um--;ch=true}else if(d.g==='f'&&pp.uf>0){pp.uf--;ch=true}if(ch&&!(await put(pp,true)))parFail=true}
    if(setMe){meSet(d.id)}
    if(onSaved){try{await onSaved(d)}catch(e){}}
    if(w.isConnected)closeDlg();
    refresh();if(isNew&&!parFail)confetti();
    if(parFail)toast(L5('Personi u ruajt, por numri te prindi jo.','Die Person ist gespeichert, die Zahl beim Elternteil nicht.','The person is saved, but not the count at the parent.','La personne est enregistrée, mais pas le nombre chez le parent.','La persona è salvata, ma non il numero presso il genitore.'),null,{err:1});
    else toast(t('saved'),prev?()=>undoAll([()=>put(prev)]):()=>undoAll([()=>del(d.id),...(parBefore?[()=>{const cur=P(parBefore.id);if(!cur)return true;return put({...cur,um:parBefore.um||0,uf:parBefore.uf||0,unk:!!parBefore.unk,nok:!!parBefore.nok})}]:[])]));
    if(more){const par=d.p;setTimeout(()=>personForm({parent:par}),60)}else if(!S.open||S.open===d.id||isNew)openProfile(d.id,true);
    return true};
  dialog({title:title||(isNew?t('fNew'):t('fEdit')),body,guard:w=>{read(w);return dirty()},onClose:()=>dropDraft(),
    actions:[{label:t('cancel'),kind:'line',fn:w=>{read(w);if(dirty()){askDiscard(w,()=>{dropDraft();closeDlg()});return false}return true}},...(isNew?[{label:t('saveMore'),kind:'soft savemore',fn:w=>{doSave(w,true);return false}}]:[]),{label:t('save'),fn:w=>{doSave(w,false);return false}}],
    onMount:w=>{
      w.querySelector('#f_drclr')?.addEventListener('click',()=>{dropDraft();closeDlg();setTimeout(()=>personForm({id,parent,setMe,onSaved,title,draft:{}}),40)});
      const prev=()=>{read(w);keepDraft();const g=d.g;w.querySelector('#f_prev').innerHTML=`<span class="av ${g==='f'?'f':g==='m'?'':'u'}" style="--s:52px">${esc(initials(d.n||'?'))}</span><span><b>${esc([d.n||'…',d.ln].filter(Boolean).join(' '))}${d.nk?` «${esc(d.nk)}»`:''}</b><small class="muted">${esc(d.p&&P(d.p)?t('child_of',P(d.p).n):d.sib&&P(d.sib)?L5('Vëlla/motër i/e ','Geschwister von ','Sibling of ','Frère/sœur de ','Fratello/sorella di ')+(lang==='sq'?sqGen(P(d.sib).n,P(d.sib).g,P(d.sib).ln):P(d.sib).n):t('rootP'))} · ${esc(t('genS',d.p&&P(d.p)?D.gen.get(d.p)+1:1))}${years(d)?' · '+esc(years(d)):''}</small></span>`;S.draft={...d,_id:id||'',_parent:parent||'',_setMe:!!setMe}};
      prev();w.addEventListener('input',prev);w.addEventListener('change',prev);
      if(window.TF_docRead&&S.sample){const b=document.createElement('label');b.className='btn line sm';b.style.cssText='cursor:pointer;justify-self:start';b.innerHTML=ico('camera')+esc(t('doc_read'))+'<input type="file" accept="image/*" hidden>';
        w.querySelector('.db').insertBefore(b,w.querySelector('.db').children[1]);b.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(!f)return;const old=b.innerHTML;b.textContent=t('doc_wait');
          try{const r=await window.TF_docRead(f)||{};const M=[['#f_n',r.firstName],['#f_ln',r.lastName],['#f_by',r.birthYear],['#f_bd',r.birthDate],['#f_pl',r.birthPlace],['#f_res',r.residence],['#f_mt',r.motherName]];const fill=[],cf=[];
            M.forEach(([sel,v])=>{v=String(v||'').trim();const el=w.querySelector(sel);if(!v||!el)return;const cu=String(el.value||'').trim();if(!cu){el.value=v;fill.push(sel)}else if(norm(cu)!==norm(v))cf.push([sel,cu,v])});
            const gN=r.gender==='m'||r.gender==='f'?r.gender:'';const setG=g=>{d.g=g;w.querySelectorAll('#f_g button').forEach(x=>x.classList.toggle('on',x.dataset.g===g))};if(gN&&!d.g){setG(gN);fill.push('g')}else if(gN&&d.g!==gN)cf.push(['g',d.g,gN]);
            w.querySelector('.docbox')?.remove();const fa=String(r.fatherName||'').trim();
            if(cf.length||fa){const lab=s=>s==='g'?t('fGender'):((w.querySelector(s)||{}).closest?.('label')?.querySelector('span')?.textContent||s);const sh=(s,v)=>s==='g'?(v==='m'?t('gM'):v==='f'?t('gF'):v):v;const bx=document.createElement('div');bx.className='docbox';
              bx.innerHTML=`<p><b>${esc(L5('Nga dokumenti','Aus dem Dokument','From the document','Du document','Dal documento'))}</b></p>${fa?`<p class="muted">${esc(L5('Babai sipas dokumentit: ','Vater laut Dokument: ','Father according to the document: ','Père selon le document : ','Padre secondo il documento: ')+fa)}</p>`:''}${cf.length?`<p class="muted" style="font-size:14px">${esc(L5('Këto janë ndryshe. Zgjidh çfarë të merret nga dokumenti:','Das ist anders. Wähle, was aus dem Dokument übernommen wird:','These are different. Choose what to take from the document:','Ces valeurs diffèrent. Choisissez ce qu’il faut reprendre du document :','Questi valori sono diversi. Scegli cosa prendere dal documento:'))}</p>${cf.map((c,i)=>`<label class="kkr"><input type="checkbox" data-dc="${i}"><span>${esc(lab(c[0]))}: ${esc(sh(c[0],c[1])||'–')} → <b>${esc(sh(c[0],c[2]))}</b></span></label>`).join('')}<button type="button" class="btn sm" data-dcok style="margin-top:8px">${esc(L5('Merr të zgjedhurat','Ausgewählte übernehmen','Take the selected','Reprendre la sélection','Prendi i selezionati'))}</button>`:''}`;
              b.after(bx);bx.querySelector('[data-dcok]')?.addEventListener('click',()=>{bx.querySelectorAll('[data-dc]:checked').forEach(i=>{const c=cf[+i.dataset.dc];if(c[0]==='g')setG(c[2]);else{const el=w.querySelector(c[0]);if(el)el.value=c[2]}});bx.remove();prev()})}
            prev();toast(fill.length||cf.length?(cf.length&&!fill.length?L5('Kontrollo ndryshimet poshtë butonit.','Bitte die Unterschiede unter dem Knopf prüfen.','Please check the differences below the button.','Vérifiez les différences sous le bouton.','Controlla le differenze sotto il pulsante.'):t('doc_ok')):L5('Në foto nuk u gjet asgjë. Merr një foto më të qartë.','Auf dem Foto wurde nichts erkannt. Bitte ein schärferes Foto nehmen.','Nothing was recognised in the photo. Please take a sharper photo.','Rien n’a été reconnu sur la photo. Prenez une photo plus nette.','Nella foto non è stato riconosciuto nulla. Scatta una foto più nitida.'))}catch(x){toast(t('doc_fail'))}b.innerHTML=old;b.querySelector('input').onchange=e.target.onchange}}
      w.querySelector('#f_g').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;d.g=b.dataset.g;w.querySelectorAll('#f_g button').forEach(x=>x.classList.toggle('on',x===b));prev()});
      w.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const [f,n]=b.dataset.st.split(',');d[f]=Math.max(0,(+d[f]||0)+(+n));w.querySelector('#f_'+f).textContent=d[f];prev()});
      w.querySelector('#f_p').onclick=()=>{read(w);const snap={...d};const ex=new Set(id?[id,...descOf(id)]:[]);
        pickPerson({title:t('fParentPick'),exclude:ex,none:t('fNoParent'),onPick:pid=>{personForm({id,parent,setMe,draft:{...snap,p:pid}})},onCancel:()=>personForm({id,parent,setMe,draft:snap})})};
      w.querySelector('#f_sib')?.addEventListener('click',()=>{read(w);const snap={...d};const ex=new Set(id?[id,...descOf(id)]:[]);
        pickPerson({title:L5('Zgjidh vëllanë ose motrën','Bruder oder Schwester wählen','Choose the brother or sister','Choisir le frère ou la sœur','Scegli il fratello o la sorella'),exclude:ex,none:L5('Pa lidhje','Keine Verknüpfung','No link','Aucun lien','Nessun collegamento'),
          onPick:sid=>{const o=sid&&P(sid);const par=o&&epOf(sid);if(par){toast(L5(`U lidh me prindin e ${sqGen(o.n,o.g,o.ln)}`,`Mit dem Elternteil von ${o.n} verknüpft`,`Linked to the parent of ${o.n}`,`Relié au parent de ${o.n}`,`Collegato al genitore di ${o.n}`));personForm({id,parent,setMe,draft:{...snap,p:par,sib:''}})}else personForm({id,parent,setMe,draft:{...snap,sib:sid||''}})},
          onCancel:()=>personForm({id,parent,setMe,draft:snap})})});
      w.querySelector('#f_n').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSave(w,false)}});
      /* Heisst der Ehepartner wie ein Mitglied: fragen, vorgewählt ist «jemand anderes» */
      const spBox=w.querySelector('#f_spq'),spIn=w.querySelector('#f_sp');
      const spQ=()=>{const mm=spMatches(spIn.value,d.id);if(!mm.length){spBox.hidden=true;spBox.innerHTML='';if(spCh&&norm(spIn.value)!==norm(spTxt0))spCh='';return}
        if(spCh&&!mm.some(q=>q.id===spCh))spCh='';
        const ours=q=>q.g==='f'?L5('Po, është','Ja, das ist unsere','Yes, it is our','Oui, c’est notre','Sì, è la nostra'):L5('Po, është','Ja, das ist unser','Yes, it is our','Oui, c’est notre','Sì, è il nostro');
        const desc=q=>fullName(q)+', '+(parentName(q.id)?t('child_of',parentName(q.id)):t('rootP'))+fatherTxt(q)+(q.by?' · '+q.by:'');
        spBox.innerHTML=`<b>${esc(L5('Ky emër është edhe në pemë.','Diesen Namen gibt es auch im Baum.','This name is also in the tree.','Ce nom figure aussi dans l’arbre.','Questo nome è anche nell’albero.'))}</b>
          <label class="ck"><input type="radio" name="f_spr" value=""${spCh?'':' checked'}>${esc(d.g==='f'?L5('Dikush tjetër, nga jashtë fisit','Jemand anderes, angeheiratet','Someone else, by marriage','Quelqu’un d’autre, par alliance','Un’altra persona, acquisita'):L5('Dikush tjetër, nga jashtë fisit','Jemand anderes, angeheiratet','Someone else, by marriage','Quelqu’un d’autre, par alliance','Un’altra persona, acquisita'))}</label>
          ${mm.slice(0,6).map(q=>`<label class="ck"><input type="radio" name="f_spr" value="${esc(q.id)}"${spCh===q.id?' checked':''}>${esc(ours(q)+' '+desc(q))}</label>`).join('')}<p class="spq-w" id="f_spw" hidden></p>`;spBox.hidden=false};
      spBox.addEventListener('change',e=>{const r=e.target.closest('input[name="f_spr"]');if(!r)return;const v=r.value,wn=w.querySelector('#f_spw');wn.hidden=true;
        if(!v){spCh='';prev();return}
        const self=S.P.has(d.id)?d.id:(d.p&&S.P.has(d.p)?d.p:d.sib&&S.P.has(d.sib)?d.sib:'');const ca=self?commonAnc(self,v):null;
        if(ca){const nm=ca[1]?coGroup(ca[0]).map(x=>P(x).n).join(' / '):fullName(P(ca[0]));
          wn.textContent=L5(`Nuk mund të lidhen si çift: të dy janë të një gjaku, paraardhësi i përbashkët: ${nm}. Me siguri është dikush tjetër.`,`Das geht nicht: Beide sind blutsverwandt, gemeinsamer Vorfahre: ${nm}. Wahrscheinlich ist es jemand anderes.`,`Not possible: both are blood relatives, common ancestor: ${nm}. It is probably someone else.`,`Impossible : les deux sont parents par le sang, ancêtre commun : ${nm}. C’est sans doute quelqu’un d’autre.`,`Non è possibile: sono parenti di sangue, antenato comune: ${nm}. Probabilmente è un’altra persona.`);
          wn.hidden=false;spCh='';const o=spBox.querySelector('input[name="f_spr"][value=""]');if(o)o.checked=true;return}
        spCh=v;prev()});
      let spT=0;spIn.addEventListener('input',()=>{clearTimeout(spT);spT=setTimeout(spQ,250)});spQ();
    }});
}

/* Mehrere Kinder auf einmal */
function guessG(n){const s=norm(n).trim();if(!s)return '';if(/(a|e|ja|je|ina|ime)$/.test(s)&&!/(ija|ia)$/.test(s))return 'f';if(/(i|n|m|r|t|d|k|l|s|b|v|z|j|f|h|g|p|sh|zh|xh)$/.test(s))return 'm';return ''}
/* Namen aus WhatsApp: Nummern weg, bei «dhe/und/and/et/e» trennen, Jahr als Jahrgang, Nachname nicht doppelt */
function parseNames(txt,par){const pl=norm(kidLn(par)||'')||norm(par&&par.g!=='f'?par.ln||'':'');const fl=norm(par&&par.ln||'');
  /* ohne Komma («Ersa Eron Erian»): jedes Wort ist ein Name, Nachname und Jahr bleiben beim Namen */
  {const raw=String(txt||'').replace(/^\s*(?:fëmijët|femijet|kinder|children)\s*:?\s*/i,'');if(!/[,;\n]|\s(?:dhe|und|and|et|e|&)\s/i.test(raw)){const w=raw.trim().split(/\s+/).filter(Boolean);const isY=x=>/^(1[89]\d\d|20\d\d)$/.test(x);const sur=x=>norm(x)===pl||norm(x)===fl;
    if(w.filter(x=>!isY(x)&&!sur(x)).length>=2){const out=[];for(const x of w){if(isY(x)&&out.length)out[out.length-1]+=' '+x;else if(sur(x)&&out.length)out[out.length-1]+=' '+x;else out.push(x)}txt=out.join(', ')}}}
  return String(txt||'').split(/[,;\n]+|\s+(?:dhe|und|and|et|e|&)\s+/i).map(s=>s.trim()).filter(Boolean).map(s=>{s=s.replace(/^(?:\d+\s*[.)\-:]|[-–—•*·])\s*/,'').trim();let by='';const m=s.match(/\b(1[89]\d\d|20\d\d)\b/);if(m){by=m[1];s=s.replace(m[0],' ')}
    s=s.replace(/[()\[\]]/g,' ').replace(/\s+/g,' ').trim();let w=s.split(' ').filter(Boolean);while(w.length>1&&(norm(w[w.length-1])===pl||norm(w[w.length-1])===fl))w.pop();return {n:w.join(' '),by}}).filter(r=>r.n).slice(0,30)}
/* Antwort auf «Wie heissen die Kinder?» für das Namen-Feld vorbereiten: «2 djem: Afron Ardon» → «Afron, Ardon» */
function kidsPre(pid,txt,force){const p=P(pid)||{};const un=(p.um||0)+(p.uf||0);
  let s=String(txt||'').replace(/\b\d+\s*(?:djem|djalë|djale|djal|vajza|vajzë|vajze|vajz|fëmijë|femije|kinder|kind|söhne|sohn|töchter|tochter|sons?|daughters?|children|child|fils|filles?|enfants?|figli|figlie|figlio|figlia)(?=[^A-Za-zÀ-ž]|$)\s*:?/gi,' ').replace(/[:.]+/g,',').replace(/\s+/g,' ').trim();
  if(!/[,;\n]|\s(?:dhe|und|and|et|e|&)\s/i.test(s)){const sn=new Set([kidLn(p),p.ln].filter(Boolean).map(norm));const w=s.split(' ').filter(x=>x&&!sn.has(norm(x)));if(w.length>1&&(w.length<=un||force||w.length>=3))s=w.join(', ')}
  return s.replace(/^[,\s]+|[,\s]+$/g,'')}
/* Platz für ein neues Kind: mit Jahrgang vor das erste ältere-jüngere Geschwister, sonst ans Ende */
function ordFor(par,kid,self){const sib=(par?kidsOf(par):D.roots).filter(x=>x!==self).map(P).filter(Boolean);const yr=o=>+(o.by||String(o.bd||'').slice(0,4))||0;
  const end=Math.max(0,...sib.map(x=>x.o||0))+1;const y=yr(kid);if(!y)return end;
  const nx=sib.filter(x=>yr(x)>y).sort((a,b)=>(a.o||0)-(b.o||0))[0];if(!nx)return end;const pr=sib.filter(x=>(x.o||0)<(nx.o||0)).map(x=>x.o||0);const lo=pr.length?Math.max(...pr):(nx.o||0)-1;return (lo+(nx.o||0))/2}
function multiAdd(pid,opt={}){if(!S.canWrite){toast(t('readonly'));return}if(blocked())return;
  const p=P(pid);let rows=[];
  const draw=w=>{const box=w.querySelector('#m_rows');box.innerHTML=rows.map((r,i)=>`<div class="namerow${r.dup&&!r.ok?' dupr':''}"><span class="av ${r.g==='f'?'f':r.g==='m'?'':'u'}" style="--s:34px">${esc(initials(r.n))}</span><b style="flex:1">${esc(r.n)}${r.by?` <small class="muted">${esc(r.by)}</small>`:''}${r.bad?`<small class="dgwarn" style="display:block">${esc(r.bad)}</small>`:''}${r.odd&&!r.dup?`<small class="dgwarn" style="display:block">${esc(r.odd)} <button type="button" class="lnk" data-mok="${i}">${esc(r.ok?L5('Mos e shto','Nicht eintragen','Do not add','Ne pas ajouter','Non aggiungere'):L5('Shtoje prapë','Trotzdem eintragen','Add anyway','Ajouter quand même','Aggiungi comunque'))}</button></small>`:''}${r.dup?`<small class="dgwarn" style="display:block">${esc(r.twice?L5(`${r.n} është dy herë në listë.`,`${r.n} steht zweimal in der Liste.`,`${r.n} is in the list twice.`,`${r.n} figure deux fois dans la liste.`,`${r.n} è due volte nella lista.`):L5(`${r.n} ekziston tashmë.`,`${r.n} gibt es schon.`,`${r.n} already exists.`,`${r.n} existe déjà.`,`${r.n} esiste già.`))} <button type="button" class="lnk" data-mok="${i}">${esc(r.ok?L5('Mos e shto','Nicht eintragen','Do not add','Ne pas ajouter','Non aggiungere'):L5('Shtoje gjithsesi','Trotzdem eintragen','Add anyway','Ajouter quand même','Aggiungi comunque'))}</button></small>`:''}</b><div class="seg">${[['m','gM'],['f','gF'],['','gU']].map(([g,k])=>`<button type="button" data-mi="${i}" data-g="${g}" class="${r.g===g?'on':''}">${esc(t(k).slice(0,1))}</button>`).join('')}</div></div>`).join('');
    const use=r=>(!r.dup&&!r.odd)||r.ok;const n=rows.filter(use).length;const ab=w.querySelector('[data-a="1"]');if(ab){ab.textContent=t('mAdd',n);ab.disabled=!n}};
  dialog({title:t('mFor',p.n),body:`<label class="f"><span>${esc(t('mNames'))}</span><textarea id="m_t" style="min-height:80px" placeholder="Ardit, Blerta, Driton"></textarea></label><div id="m_rows" style="display:grid;gap:8px"></div>${p.g==='m'?`<label class="f"><span>${esc(L5('Nëna','Mutter','Mother','Mère','Madre'))} <small class="muted">· ${esc(L5('ndryshoje nëse fëmijët janë nga një martesë tjetër','ändern, wenn die Kinder aus einer anderen Ehe sind','change it if the children are from another marriage','à changer si les enfants sont d’un autre mariage','cambiala se i figli sono di un altro matrimonio'))}</small></span><input type="text" id="m_mt" maxlength="80" value="${esc(spouseOf(p)||'')}" autocomplete="off"></label>`:''}${p.um||p.uf?`<p class="muted" style="font-size:14px">${esc(unnamedText(p))}. ${esc(t('mReduce'))}</p>`:''}`,
    guard:()=>rows.length>0,
    actions:[{label:t('cancel'),kind:'line'},{label:t('mAdd',0),fn:w=>{if(!rows.some(r=>(!r.dup&&!r.odd)||r.ok))return false;save(w);return false}}],
    onMount:w=>{const ta=w.querySelector('#m_t');const prevG=new Map();w._ta=ta;w._prevG=prevG;
      const okS=new Set();ta.addEventListener('input',()=>{const kn=kidsOf(pid).map(P).filter(Boolean);const seen=new Set();const Y=new Date().getFullYear();const py=+(p.by||String(p.bd||'').slice(0,4))||0;
        rows=parseNames(ta.value,p).map(({n,by},i)=>{const dup=kn.find(k=>!k.hid&&norm(k.n)===norm(n));const twice=seen.has(norm(n));seen.add(norm(n));const y=+by||0;
          const bad=y&&(y>Y||y<1600)?L5('Ky vit nuk është i mundur.','Dieses Jahr ist nicht möglich.','This year is not possible.','Cette année n’est pas possible.','Quest’anno non è possibile.'):'';
          const odd=!bad&&y&&py&&y<py+12?L5(`Më i vjetër se ${p.n} ose shumë i afërt në moshë. A është e saktë?`,`Älter als ${p.n} oder fast gleich alt. Stimmt das?`,`Older than ${p.n} or nearly the same age. Is that right?`,`Plus âgé que ${p.n} ou presque du même âge. Est-ce exact ?`,`Più vecchio di ${p.n} o quasi coetaneo. È corretto?`):'';
          const key=n+'#'+i;return {n,by:bad?'':by,g:prevG.has(n)?prevG.get(n):guessG(n.split(' ')[0]),dup:dup?dup.id:(twice?'twice':''),twice,bad,odd,ok:okS.has(key),key}});draw(w)});
      if(opt.pre){ta.value=opt.pre;ta.dispatchEvent(new Event('input'))}
      w.querySelector('#m_rows').addEventListener('click',e=>{const mk=e.target.closest('[data-mok]');if(mk){const r=rows[+mk.dataset.mok];r.ok=!r.ok;if(r.ok)okS.add(r.key);else okS.delete(r.key);draw(w);return}const b=e.target.closest('[data-mi]');if(!b)return;rows[+b.dataset.mi].g=b.dataset.g;prevG.set(rows[+b.dataset.mi].n,b.dataset.g);draw(w)});draw(w)}});
  /* ehrlich zählen: nur Gespeichertes melden, der Rest bleibt im Fenster */
  const save=async w=>{const created=[],okRows=[],bad=[];let o=Math.max(0,...kidsOf(pid).map(x=>P(x).o||0));const before={...P(pid)};
    w.querySelectorAll('.df .btn').forEach(b=>b.disabled=true);
    for(const r of rows){if((r.dup||r.odd)&&!r.ok)continue;const d0={by:r.by||''};const od=ordFor(pid,d0,'');const d={id:newId(),n:r.n,nk:'',ln:kidLn(P(pid)),mt:P(pid).g==='f'?fullName(P(pid)):String((w.querySelector('#m_mt')||{}).value||'').trim(),ft:P(pid).g==='f'?fatherOfKid(P(pid)):'',c:Date.now(),g:r.g,p:pid,o:r.by?od:++o,by:r.by||'',dy:'',bd:'',dd:'',pl:'',sp:'',nt:'',ph:'',um:0,uf:0,unk:false,nok:false,src:'app'};if(await put(d,true)){created.push(d.id);okRows.push(r)}else bad.push(r)}
    w.querySelectorAll('.df .btn').forEach(b=>b.disabled=false);
    let parOk=true;if(okRows.length){const pp={...P(pid)};const m=okRows.filter(r=>r.g==='m').length,f=okRows.filter(r=>r.g==='f').length;pp.um=Math.max(0,(pp.um||0)-m);pp.uf=Math.max(0,(pp.uf||0)-f);pp.unk=false;pp.nok=false;
      if(JSON.stringify([pp.um,pp.uf,pp.unk,pp.nok])!==JSON.stringify([before.um,before.uf,before.unk,before.nok]))parOk=await put(pp,true)}
    refresh();
    const undo=created.length?()=>undoAll([...created.map(c=>()=>del(c)),()=>put(before)]):null;
    if(!bad.length){closeDlg();confetti();toast(t('saved'),undo);if(opt.onDone)opt.onDone();return}
    rows=bad;if(w.isConnected){w._ta.value=bad.map(r=>r.n).join(', ');draw(w);let e=w.querySelector('.pferr');if(!e){e=document.createElement('div');e.className='pferr';w.querySelector('.db').prepend(e)}
      e.innerHTML=`<b>${esc(L5(`U ruajtën ${created.length} nga ${created.length+bad.length}.`,`${created.length} von ${created.length+bad.length} gespeichert.`,`${created.length} of ${created.length+bad.length} saved.`,`${created.length} sur ${created.length+bad.length} enregistrés.`,`${created.length} di ${created.length+bad.length} salvati.`))}</b> ${esc(L5('Emrat që mbetën janë ende këtu. Prek «Shto» për t’i provuar përsëri.','Die übrigen Namen stehen noch hier. Tippe nochmals auf «Hinzufügen».','The remaining names are still here. Tap «Add» again.','Les noms restants sont encore ici. Touchez à nouveau « Ajouter ».','I nomi rimasti sono ancora qui. Tocca di nuovo «Aggiungi».'))}`}
    toast(L5(`U ruajtën ${created.length} nga ${created.length+bad.length}`,`${created.length} von ${created.length+bad.length} gespeichert`,`${created.length} of ${created.length+bad.length} saved`,`${created.length} sur ${created.length+bad.length} enregistrés`,`${created.length} di ${created.length+bad.length} salvati`),undo,{err:1})};
}

/* Löschen mit Rückgängig */
function askDelete(id){const p=P(id);const ds=descOf(id);const par=p.p&&P(p.p)?P(p.p):null;
  if(!ds.length){dialog({title:t('delQ',p.n),body:`<p class="muted">${esc(t('delUndo'))}</p>`,actions:[{label:t('cancel'),kind:'line'},{label:t('delBtn'),fn:()=>{doDelete(id,false)}}]});return}
  dialog({title:t('delQ',p.n),stack:true,body:`<p>${esc(t('delHas',p.n,ds.length))}</p><p class="muted">${esc(t('delUndo'))}</p>`,actions:[{label:t('cancel'),kind:'line'},
    {label:t('delOnly',p.n,par?par.n:t('rootP')),kind:'soft',fn:()=>{doDelete(id,false)}},{label:t('delAll',ds.length+1),fn:()=>{setTimeout(()=>delBranch(id),40);return true}}]});
}
/* Ganzen Ast löschen: wie «Familie löschen» – ab 10 Personen Namen eintippen, vorher Sicherung, «Kthe» bleibt stehen */
function delBranch(id){const p=P(id);if(!p)return;const ids=[id,...descOf(id)];const nm=p.n;const big=ids.length>=10;
  dialog({title:t('delQ',p.n),stack:true,body:`<p>${esc(L5(`Do të fshihen ${ids.length} persona: ${fullName(p)} dhe të gjithë pasardhësit. Më parë aplikacioni shkarkon vetë një kopje.`,`${ids.length} Personen werden gelöscht: ${fullName(p)} und alle Nachkommen. Vorher lädt die App automatisch eine Sicherung herunter.`,`${ids.length} people will be deleted: ${fullName(p)} and all descendants. The app first downloads a backup automatically.`,`${ids.length} personnes seront supprimées : ${fullName(p)} et tous ses descendants. L’app télécharge d’abord une sauvegarde.`,`Saranno eliminate ${ids.length} persone: ${fullName(p)} e tutti i discendenti. Prima l’app scarica un backup.`))}</p>${big?`<label class="f"><span>${esc(L5(`Shkruaj «${nm}» për ta konfirmuar`,`Zur Bestätigung «${nm}» eintippen`,`Type «${nm}» to confirm`,`Tapez « ${nm} » pour confirmer`,`Scrivi «${nm}» per confermare`))}</span><input id="db_ok" autocomplete="off"></label>`:''}`,
    actions:[{label:t('cancel'),kind:'line'},{label:L5('Fshi','Löschen','Delete','Supprimer','Elimina'),icon:'trash',fn:w=>{if(big&&norm((w.querySelector('#db_ok')||{}).value||'')!==norm(nm)){toast(L5('Emri nuk përputhet','Der Name stimmt nicht','The name does not match','Le nom ne correspond pas','Il nome non corrisponde'));return false}
      if(S.famBusy)return true;const keep=ids.map(x=>({...P(x)}));
      backupFirst('vor dem Löschen',async()=>{S.famBusy=true;const prev=S.famUndo&&S.famUndo.keep?S.famUndo.keep:[];const all=[...prev,...keep.filter(q=>!prev.some(r=>r.id===q.id))];const gone=[];
        busyOn(L5(`Po fshihet … 0 nga ${ids.length}`,`Wird gelöscht … 0 von ${ids.length}`,`Deleting … 0 of ${ids.length}`,`Suppression … 0 sur ${ids.length}`,`Eliminazione … 0 di ${ids.length}`));
        try{for(const x of ids){if(await del(x,true))gone.push(x);S.famUndo=famUndoOf(nm,all.filter(q=>!S.P.has(q.id)||gone.includes(q.id)));busySet(L5(`Po fshihet … ${gone.length} nga ${ids.length}`,`Wird gelöscht … ${gone.length} von ${ids.length}`,`Deleting … ${gone.length} of ${ids.length}`,`Suppression … ${gone.length} sur ${ids.length}`,`Eliminazione … ${gone.length} di ${ids.length}`))}}finally{busyOff();S.famBusy=false}
        if(S.me&&gone.includes(S.me)){S.me='';LS.set('me','')}
        S.famUndo=famUndoOf(nm,all.filter(q=>!S.P.has(q.id)));closeSheet();refresh();const u=()=>S.famUndo&&S.famUndo.undo();
        if(gone.length<ids.length)toast(L5(`U fshinë ${gone.length} nga ${ids.length}`,`${gone.length} von ${ids.length} gelöscht`,`${gone.length} of ${ids.length} deleted`,`${gone.length} sur ${ids.length} supprimés`,`${gone.length} di ${ids.length} eliminati`),u,{err:1,ms:60000});
        else toast(L5(`U fshinë ${ids.length} persona`,`${ids.length} Personen gelöscht`,`${ids.length} people deleted`,`${ids.length} personnes supprimées`,`${ids.length} persone eliminate`),u,{ms:60000})});return true}}]})}
async function doDelete(id,all){const p={...P(id)};const ids=all?[id,...descOf(id)]:[id];const backup=ids.map(x=>({...P(x)}));const moved=[];
  /* zuerst die Person selbst: klappt das nicht, bleibt alles wie es war */
  if(!(await del(id))){refresh();return}
  let fail=0;
  if(!all){for(const k of kidsOf(id)){const kk={...P(k)};const was={...kk};kk.p=p.p||'';if(await put(kk,true))moved.push(was);else fail++}}
  const gone=[id];for(const x of ids.slice(1)){if(await del(x,true))gone.push(x);else fail++}
  if(S.me&&gone.includes(S.me)){S.me='';LS.set('me','')}
  closeSheet();refresh();
  const undo=()=>undoAll([...backup.filter(b=>gone.includes(b.id)).map(b=>()=>put(b)),...moved.map(m=>()=>put(m))]);
  if(fail)toast(L5(`U fshi ${p.n}, por ${fail} hapa nuk u bënë. Ngarko faqen përsëri.`,`${p.n} gelöscht, aber ${fail} Schritte haben nicht geklappt. Bitte Seite neu laden.`,`${p.n} deleted, but ${fail} steps failed. Please reload.`,`${p.n} supprimé, mais ${fail} étapes ont échoué. Rechargez la page.`,`${p.n} eliminato, ma ${fail} passaggi non sono riusciti. Ricarica la pagina.`),undo,{err:1});
  else toast(t('deleted',p.n),undo);
}

/* ---------- Lidhja ---------- */
function relation(a,b,gOver){if(!a||!b||!S.P.has(a)||!S.P.has(b))return null;
  const ca=chain(a),cb=chain(b);const ia=new Map(ca.map((x,i)=>[x,i]));let dn=-1,up=-1,lca='';
  for(let j=0;j<cb.length;j++){if(ia.has(cb[j])){lca=cb[j];dn=j;up=ia.get(cb[j]);break}}
  let virt=false;if(!lca){const ta=ca[ca.length-1],tb=cb[cb.length-1];if(ta!==tb&&coGroup(ta).includes(tb)){virt=true;up=ca.length;dn=cb.length}else return {none:true,ca,cb}}
  const gB=gOver||gOf(b),gP=up>=1?gOf(ca[Math.max(0,up-1)]):'',gQ=dn>=1?gOf(cb[dn-1]):'',gAnc=gP;
  const gParA=ca[1]?gOf(ca[1]):'';
  const sq=KIN.sq(up,dn,gB,up===2?gParA:gP,gQ,gAnc),de=KIN.de(up,dn,gB,up===2?gParA:gP,gQ,gAnc);const loc=KIN[lang]&&lang!=='sq'&&lang!=='de'?KIN[lang](up,dn,gB,up===2?gParA:gP,gQ,gAnc):null;
  return {lca,virt,up,dn,ca,cb,sq,de,loc};
}
function slotHTML(id,lbl,k,sp){return id&&P(id)&&sp?`<button class="slot full" data-slot="${k}"><span class="av u" style="--s:54px">${esc((spNm(id)||'?')[0])}</span><span><small>${esc(lbl)}</small><b>${esc(spNm(id))}</b><small>${esc(P(id).g==='f'?L5('Burri i '+sqGen(P(id).n,'f',P(id).ln),'Ehemann von '+P(id).n,'Husband of '+P(id).n,frEl('Mari de '+P(id).n),'Marito di '+P(id).n):L5('Gruaja e '+sqGen(P(id).n,'m'),'Ehefrau von '+P(id).n,'Wife of '+P(id).n,frEl('Épouse de '+P(id).n),'Moglie di '+P(id).n))}</small></span></button>`:id&&P(id)?`<button class="slot full" data-slot="${k}">${av(id,54)}<span><small>${esc(lbl)}</small><b>${esc(pName(id))}</b><small>${esc(parentName(id)?t('child_of',parentName(id)):t('rootP'))} · ${esc(t('genS',D.gen.get(id)))}</small></span></button>`:
  `<button class="slot" data-slot="${k}"><span class="av u" style="--s:54px">?</span><span><small>${esc(lbl)}</small><b>${esc(t('r_pick'))}</b></span></button>`}
function tryPairs(){const out=[];const MX=D.maxGen||1;const ok=p=>!p.hid;const leafIn=(bi,minG)=>[...S.P.values()].find(p=>ok(p)&&D.br.get(p.id)===bi&&D.gen.get(p.id)>=minG&&!kidsOf(p.id).length);
  const a=leafIn(0,Math.max(2,MX-1)),b=leafIn(1,Math.max(2,MX-2));if(a&&b)out.push([a.id,b.id]);
  const deep=[...S.P.values()].filter(p=>ok(p)&&D.gen.get(p.id)>=Math.max(2,MX-1));
  const x=deep.find(p=>{const pp=P(p.p);return pp&&siblings(pp.id).length});if(x){out.push([x.id,siblings(x.p)[0]])}
  const y=deep.find(p=>{const gp=P(p.p)&&P(P(p.p).p);return gp&&kidsOf(gp.id).some(u=>u!==p.p&&kidsOf(u).length)});
  if(y){const gp=P(P(y.p).p);const u=kidsOf(gp.id).find(u=>u!==y.p&&kidsOf(u).length);const c=kidsOf(u).find(k=>ok(P(k)));if(c)out.push([y.id,c])}
  return out.filter(([x,y])=>x&&y&&x!==y&&!P(x).hid&&!P(y).hid).slice(0,3)}
/* Angeheiratete: «Du bist mit X verheiratet. Von X aus gesehen ist Y: Vater» und das eigene Wort (Schwiegervater …) */
const spNm=id=>{const p=P(id);return p&&p.sp?String(spouseShort(p)||p.sp).trim().split(/\s+/)[0]:''};
function inlawW(r,A,B,aSp,bSp){if(!r||r.none)return '';const pB=P(B),pA=P(A);
  if(aSp&&!bSp){const g=pB&&pB.g;if(r.up===1&&r.dn===0)return g==='f'?L5('vjehrra','Schwiegermutter','mother-in-law','belle-mère','suocera'):L5('vjehrri','Schwiegervater','father-in-law','beau-père','suocero');
    if(r.up===1&&r.dn===1)return g==='f'?L5('kunata','Schwägerin','sister-in-law','belle-sœur','cognata'):L5('kunati','Schwager','brother-in-law','beau-frère','cognato')}
  if(bSp&&!aSp){const g=pB&&pB.g==='m'?'f':pB&&pB.g==='f'?'m':'';if(r.up===0&&r.dn===1)return g==='f'?L5('nusja','Schwiegertochter','daughter-in-law','belle-fille','nuora'):L5('dhëndri','Schwiegersohn','son-in-law','gendre','genero');
    if(r.up===1&&r.dn===1)return g==='f'?L5('kunata','Schwägerin','sister-in-law','belle-sœur','cognata'):L5('kunati','Schwager','brother-in-law','beau-frère','cognato')}
  return ''}
RV.lidhja=()=>{const g=guard();if(g)return g;
  if(!S.relA&&P(S.me)){S.relA=S.me;S.relASp=!!(S.meSp&&P(S.me).sp)}const A=S.relA,B=S.relB;const r=relation(A,B);
  const aSp=!!(S.relASp&&P(A)&&P(A).sp),bSp=!!(S.relBSp&&P(B)&&P(B).sp);const aMe=aSp&&A===S.me&&S.meSp;
  let res='';
  if(r&&!r.none){let q=r.loc||(lang==='de'?r.de:r.sq);const sameP=A===B&&aSp===bSp;const couple=A===B&&!sameP;
    /* B ist Ehepartner eines Mitglieds: ist er/sie Mutter oder Vater in der Linie, das normale Wort mit seinem Geschlecht; sonst «Ehefrau von …» und darunter das Wort für das Mitglied */
    let spBig='',spSub='',rS=null;
    if(bSp&&!couple){const bm=P(B);const flip=bm.g==='m'?'f':bm.g==='f'?'m':'';const spF=norm(spNm(B));
      if(r.dn===0&&r.up>=1){const L=P(r.ca[r.up-1]);const oth=L?norm(String((bm.g==='m'?L.mt:L.ft)||'').trim().split(/\s+/)[0]):'';if(spF&&oth&&spF===oth&&flip)rS=relation(A,B,flip)}
      if(rS&&!rS.none){q=rS.loc||(lang==='de'?rS.de:rS.sq);if(aSp&&r.up===1&&r.dn===0)spBig=flip==='f'?L5('vjehrra','Schwiegermutter','mother-in-law','belle-mère','suocera'):L5('vjehrri','Schwiegervater','father-in-law','beau-père','suocero')}
      else{spBig=bm.g==='m'?L5('gruaja e '+sqGen(bm.n,'m'),'Ehefrau von '+bm.n,'wife of '+bm.n,frEl('épouse de '+bm.n),'moglie di '+bm.n):L5('burri i '+sqGen(bm.n,'f',bm.ln),'Ehemann von '+bm.n,'husband of '+bm.n,frEl('mari de '+bm.n),'marito di '+bm.n);spSub=q.t}}
    const spPre=x=>{const n=spNm(x),m=P(x).n,f=P(x).g==='m';return x===S.me&&S.meSp&&aSp&&x===A?L5(`Ti je ${f?'e martuar':'i martuar'} me ${sqAcc(m)}.`,`Du bist mit ${m} verheiratet.`,`You are married to ${m}.`,`Vous êtes ${f?'mariée':'marié'} à ${m}.`,`Sei ${f?'sposata':'sposato'} con ${m}.`):L5(`${n} është ${f?'e martuar':'i martuar'} me ${sqAcc(m)}.`,`${n} ist mit ${m} verheiratet.`,`${n} is married to ${m}.`,`${n} est ${f?'mariée':'marié'} à ${m}.`,`${n} è ${f?'sposata':'sposato'} con ${m}.`)};
    const inW0=inlawW(r,A,B,aSp,bSp);const big=spBig&&!spSub?spBig:inW0||spBig||q.t;const sub=inW0?L5(`Për ${sqAcc(aSp?P(A).n:P(B).n)}: ${q.t}`,`Für ${aSp?P(A).n:P(B).n}: ${q.t}`,`For ${aSp?P(A).n:P(B).n}: ${q.t}`,frEl(`Pour ${aSp?P(A).n:P(B).n} : ${q.t}`),`Per ${aSp?P(A).n:P(B).n}: ${q.t}`):spSub;const inW='';const spLine=[aSp?spPre(A):'',bSp&&B!==A?spPre(B):''].filter(Boolean).join(' ');
    const kidIn=[A,B].some(x=>{const p=P(x);return !p||p.hid||p.kid||isMinor(p)});
    const shareTxt=sameP?'':(spLine?spLine+' ':'')+(couple?'':L5(`Për ${sqAcc(aSp?spNm(A):P(A).n)}, ${bSp?spNm(B):P(B).n} është: ${big}${sub?' ('+sub+')':q.s?' ('+q.s+')':''}.`,`Von ${aSp?spNm(A):P(A).n} aus gesehen ist ${bSp?spNm(B):P(B).n}: ${big}${sub?' ('+sub+')':q.s?' ('+q.s+')':''}.`,`From ${aSp?spNm(A):P(A).n}'s side, ${bSp?spNm(B):P(B).n} is: ${big}${sub?' ('+sub+')':q.s?' ('+q.s+')':''}.`,`Pour ${aSp?spNm(A):P(A).n}, ${bSp?spNm(B):P(B).n} est : ${big}${sub?' ('+sub+')':q.s?' ('+q.s+')':''}.`,`Per ${aSp?spNm(A):P(A).n}, ${bSp?spNm(B):P(B).n} è: ${big}${sub?' ('+sub+')':q.s?' ('+q.s+')':''}.`))+(r.virt||couple||!P(r.lca)?'':' '+L5('Paraardhësi i përbashkët: ','Gemeinsamer Vorfahre: ','Common ancestor: ','Ancêtre commun : ','Antenato comune: ')+fullName(P(r.lca))+'.')+' — Trungu Familjar';
    res=`<div class="res" id="r_res">${spLine&&!sameP?`<div class="pre sp">${esc(spLine)}</div>`:''}${couple?'':`<div class="pre">${esc(sameP?t('r_same'):t('r_for',aSp?spNm(A):P(A).n,bSp?spNm(B):P(B).n))}</div>`}${sameP||couple?'':`<div class="term">${esc(big)}</div>${sub?`<div class="spec">${esc(sub)}</div>`:q.s?`<div class="spec">${esc(q.s)}</div>`:''}${inW?`<div class="spec inlaw">${esc((aMe?L5('Për ty: ','Für dich: ','For you: ','Pour vous : ','Per te: '):L5('Si i/e martuar: ','Angeheiratet: ','By marriage: ','Par alliance : ','Per matrimonio: '))+inW)}</div>`:''}${spBig||inW0?'':(()=>{const r2=rS&&!rS.none?rS:r;return `<div class="de">${esc(lang==='sq'?r2.de.t:r2.sq.t)}${(lang==='sq'?r2.de.s:r2.sq.s)?' · '+esc(lang==='sq'?r2.de.s:r2.sq.s):''}</div>`})()}`}${!sameP&&!kidIn?`<a class="btn sm wa r-share" href="https://wa.me/?text=${esc(encodeURIComponent(shareTxt))}" target="_blank" rel="noopener">${ico('dergo')}${esc(L5('Ndaje në WhatsApp','In WhatsApp teilen','Share on WhatsApp','Partager sur WhatsApp','Condividi su WhatsApp'))}</a>`:''}${band()}</div>`;
    if(!sameP&&!couple){const left=r.ca.slice(0,r.up).reverse(),right=r.cb.slice(0,r.dn).reverse();
      const col=(arr,end)=>arr.map((id,i)=>`<div class="stp${i===arr.length-1?' end':''}"><button data-open="${esc(id)}">${esc(P(id).n)}</button></div>`).join('');
      res+=`<div class="card" style="margin-top:16px"><div class="path"><div class="lca"><small>${esc(t('r_lca'))}</small>${r.virt?`<span class="lcab">${esc(L5('Prindërit e përbashkët','Gemeinsame Eltern','Common parents','Parents communs','Genitori comuni'))}</span>`:`<button class="lcab" data-open="${esc(r.lca)}">${esc(P(r.lca).n)}</button>`}<small class="muted" style="color:var(--muted)">${esc(Math.max(r.up,r.dn)===1?L5(`1 brez lart nga ${P(r.up>=r.dn?A:B).n}`,`1 Generation über ${P(r.up>=r.dn?A:B).n}`,`1 generation above ${P(r.up>=r.dn?A:B).n}`,frEl(`1 génération au-dessus de ${P(r.up>=r.dn?A:B).n}`),`1 generazione sopra ${P(r.up>=r.dn?A:B).n}`):frEl(t('r_up',Math.max(r.up,r.dn),P(r.up>=r.dn?A:B).n)))}</small></div><div class="col">${col(left)}</div><div class="col">${col(right)}</div></div></div>`}
  } else if(r&&r.none) res=`<div class="card" style="margin-top:22px"><p>${esc(t('r_none'))}</p></div>`;
  const tp=tryPairs();
  return `<div class="ph"><div><h1>${esc(t('r_title'))}</h1><p class="muted" style="margin-top:8px;max-width:60ch">${esc(t('r_text'))}</p></div></div>
  <div class="rel-pick">${slotHTML(A,t('r_a'),'a',aSp)}<button class="ib swap" id="r_sw" aria-label="${esc(t('r_swap'))}">${ico('swap')}</button>${slotHTML(B,t('r_b'),'b',bSp)}</div>
  ${res}
  ${tp.length?`<div class="tries"><span class="muted" style="font-weight:600">${esc(t('r_try'))}</span>${tp.map(([x,y])=>`<button class="chip" data-try="${esc(x)},${esc(y)}">${esc(P(x).n)} ↔ ${esc(P(y).n)}</button>`).join('')}</div>`:''}`};
RV.lidhja_after=v=>{
  const toRes=()=>setTimeout(()=>{const r=$('#r_res');if(r){const bb=r.getBoundingClientRect();if(bb.top<70||bb.bottom>innerHeight-70)r.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}},80);
  v.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>pickPerson({title:b.dataset.slot==='a'?t('r_a'):t('r_b'),spouses:window.TF_dlMode==='none'?false:'me',other:b.dataset.slot==='b',onPick:(id,o)=>{const sp=!!(o&&o.spouse);if(b.dataset.slot==='a'){S.relA=id;S.relASp=sp}else{S.relB=id;S.relBSp=sp}renderView(true);if(S.relA&&S.relB&&S.relA!==S.relB){confetti();toRes()}}}));
  if(S.relScroll){S.relScroll=0;toRes()}
  v.querySelector('#r_sw').onclick=()=>{[S.relA,S.relB]=[S.relB,S.relA];[S.relASp,S.relBSp]=[S.relBSp,S.relASp];renderView(false)};
  v.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{[S.relA,S.relB]=b.dataset.try.split(',');S.relASp=S.relBSp=false;S.relScroll=1;renderView(true)});
};

/* ---------- Plotësimi ---------- */
RV.plotesimi=()=>{const g=guard();if(g)return g;const I=D.issues;
  const it=(id,txt,btns)=>`<div class="item" data-item="${esc(id)}">${av(id,42)}<div class="tx"><b data-open="${esc(id)}">${esc(P(id).n)}</b><small>${esc(parentName(id)?t('child_of',parentName(id)):t('rootP'))} · ${esc(t('genS',D.gen.get(id)))} · ${esc(txt)}</small></div><div class="ac">${btns}</div></div>`;
  const wa=id=>askA([id],t('d_ask'),'btn wa sm');
  const ro=!S.canWrite;
  const all=[...new Set([...I.unnamed,...I.unk,...I.spouse])];const grp=askGroups(all);
  return `<div class="ph"><div><h1>${esc(t('d_title'))}</h1><p class="muted" style="margin-top:8px;max-width:60ch">${esc(t('d_text'))}</p></div></div>
  <div class="card todo-top"><div class="ringwrap">${ring(D.pct,120,12)}<b class="num" data-count="${D.pct}" data-suf="%">${D.pct}%</b></div>
    <div><div class="lg" style="font-size:15px"><span><b class="num" style="font-family:var(--fd);font-size:28px">${I.unnamed.length}</b>&nbsp;${esc(t('d_unnamed'))}</span><span><b class="num" style="font-family:var(--fd);font-size:28px">${I.unk.length}</b>&nbsp;${esc(t('d_unk'))}</span><span><b class="num" style="font-family:var(--fd);font-size:28px">${I.gender.length}</b>&nbsp;${esc(t('d_gender'))}</span><span><b class="num" style="font-family:var(--fd);font-size:28px">${I.spouse.length}</b>&nbsp;${esc(t('d_spouse'))}</span></div>
    ${all.length?`<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">${askA(all,t('d_askAll'),'btn wa')}<button class="btn line" id="d_copy">${ico('copy')}${esc(t('d_copy'))}</button></div>`:''}</div></div>
  ${grp.length>1?`<div class="card askbr"><h3>${esc(L5('Pyet sipas degës','Fragen pro Ast','Ask by branch','Demander par branche','Chiedi per ramo'))}</h3><p class="muted">${esc(L5('Secili i afërm merr vetëm pyetjet për degën e vet.','So bekommt jeder Verwandte nur die Fragen zu seinem eigenen Ast.','Each relative only gets the questions about their own branch.','Chaque parent ne reçoit que les questions sur sa propre branche.','Ogni parente riceve solo le domande sul proprio ramo.'))}</p>
    <div class="askbr-l">${grp.map(([h,l])=>askA(l,`${(P(h)||{}).n||''} · ${l.length}`,'btn wa sm')).join('')}</div></div>`:''}
  ${!D.open?`<div class="empty"><h3>${esc(t('d_done'))}</h3></div>`:''}
  ${I.unnamed.length?`<div class="grp"><h3>${esc(t('d_unnamed'))} <span class="badge">${I.unnamed.length}</span></h3><p>${esc(t('d_unnamedT'))}</p>${I.unnamed.map(id=>it(id,unnamedText(P(id)),(ro?'':`<button class="btn soft sm" data-do="names">${ico('plus')}${esc(t('d_names'))}</button>`)+wa(id))).join('')}</div>`:''}
  ${I.unk.length?`<div class="grp"><h3>${esc(t('d_unk'))} <span class="badge">${I.unk.length}</span></h3><p>${esc(t('d_unkT'))}</p>${I.unk.map(id=>it(id,t('unk'),(ro?'':`<button class="btn soft sm" data-do="names">${ico('plus')}${esc(t('d_names'))}</button><button class="btn line sm" data-do="nok">${esc(t('d_nokids'))}</button>`)+wa(id))).join('')}</div>`:''}
  ${I.gender.length?`<div class="grp"><h3>${esc(t('d_gender'))} <span class="badge">${I.gender.length}</span></h3><p>${esc(t('d_genderT'))}</p>${I.gender.map(id=>it(id,t('gU'),ro?'':`<button class="btn line sm" data-do="gm">${esc(t('gM'))}</button><button class="btn line sm" data-do="gf">${esc(t('gF'))}</button>`)).join('')}</div>`:''}
  ${I.spouse.length?`<div class="grp"><h3>${esc(t('d_spouse'))} <span class="badge">${I.spouse.length}</span></h3><p>${esc(t('d_spouseT'))}</p>${I.spouse.map(id=>it(id,csLabel(P(id).cs,P(id).g),(ro?'':`<button class="btn soft sm" data-do="sp">${ico('rings')}${esc(t('d_addSp'))}</button>`)+wa(id))).join('')}</div>`:''}`};
RV.plotesimi_after=v=>{
  v.querySelector('#d_copy')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(waText([...D.issues.unnamed,...D.issues.unk,...D.issues.spouse]));toast(t('copied'))}catch(e){toast(t('dlFail'))}});
  /* nur einmal anhängen: #view bleibt, die Seite wird nur neu gezeichnet */
  if(v._plL)return;v._plL=1;
  v.addEventListener('click',async e=>{if(S.view!=='plotesimi')return;const b=e.target.closest('[data-do]');if(!b)return;const row=b.closest('[data-item]');if(!row)return;const id=row.dataset.item;const a=b.dataset.do;
    if(a==='names'){multiAdd(id);return}
    if(a==='sp'){const o=P(id);let busy=false;dialog({title:t('d_addSp')+' · '+fullName(o),body:`<div class="pferr" id="dlg_spe" hidden></div><label class="f"><span>${esc(t('d_spName'))}</span><input type="text" id="dlg_sp" maxlength="80" autocomplete="off"></label>`,onMount:w=>setTimeout(()=>w.querySelector('#dlg_sp')?.focus(),60),
      guard:w=>!!w.querySelector('#dlg_sp').value.trim(),
      actions:[{label:t('cancel'),kind:'line'},{label:t('save'),fn:w=>{const v=w.querySelector('#dlg_sp').value.trim();if(!v){toast(t('d_spName'));return false}if(busy)return false;const before={...o};busy=true;const er=w.querySelector('#dlg_spe');er.hidden=true;
        (async()=>{const ok=await put({...P(id)||o,sp:v,cs:(P(id)||o).cs||'martuar'},true);busy=false;
          if(ok){closeDlg();refresh();toast(t('saved'),()=>undoAll([()=>put(before)]));setTimeout(()=>askParentOfKids(id,v),350)}
          else{er.innerHTML=`<b>${esc(t('saveErr'))}</b> ${esc(L5('Emri është ende këtu. Prek «Ruaj» për ta provuar përsëri.','Der Name ist noch da. Tippe nochmals auf «Speichern».','The name is still here. Tap «Save» again.','Le nom est encore là. Touchez à nouveau « Enregistrer ».','Il nome è ancora qui. Tocca di nuovo «Salva».'))}`;er.hidden=false}})();return false}}]});return}
    if(row.dataset.busy)return;row.dataset.busy='1';
    const before={...P(id)},p={...before};if(a==='nok'){p.nok=true;p.unk=false}if(a==='gm')p.g='m';if(a==='gf')p.g='f';
    const r=b.getBoundingClientRect();row.classList.add('done-anim');confetti(r.left+r.width/2,r.top);
    setTimeout(async()=>{const ok=await put(p);delete row.dataset.busy;if(ok){refresh();toast(t('saved'),()=>undoAll([()=>put(before)]))}else row.classList.remove('done-anim')},RM?0:380)});
};

/* Neuer Ehepartner: Ist er/sie auch Vater/Mutter der Kinder? Nur leere Angaben füllen, mit «Kthe» */
function askParentOfKids(id,name){const o=P(id);if(!o||!S.canWrite)return;const f=o.g==='f';const nm=tidy(String(name||'').replace(/\([^)]*\)/g,' '));if(!nm)return;
  const ks=kidsOf(id).map(P).filter(k=>k&&(f?!String(k.ft||'').trim():!String(k.mt||'').trim()&&!k.mo));if(!ks.length)return;
  dialog({title:f?L5('Babai i fëmijëve','Vater der Kinder','Father of the children','Père des enfants','Padre dei figli'):L5('Nëna e fëmijëve','Mutter der Kinder','Mother of the children','Mère des enfants','Madre dei figli'),
    body:`<p><b>${esc(f?L5(`A është ${nm} edhe babai i këtyre fëmijëve?`,`Ist ${nm} auch der Vater dieser Kinder?`,`Is ${nm} also the father of these children?`,`${nm} est-il aussi le père de ces enfants ?`,`${nm} è anche il padre di questi figli?`):L5(`A është ${nm} edhe nëna e këtyre fëmijëve?`,`Ist ${nm} auch die Mutter dieser Kinder?`,`Is ${nm} also the mother of these children?`,`${nm} est-elle aussi la mère de ces enfants ?`,`${nm} è anche la madre di questi figli?`))}</b></p>
      <div class="kkl">${ks.map(k=>`<label class="kkr"><input type="checkbox" data-kk="${esc(k.id)}" checked><span>${esc(fullName(k))}${k.by?' ('+esc(k.by)+')':''}</span></label>`).join('')}</div>
      <p class="muted" style="font-size:14px;margin-top:10px">${esc(L5('Plotësohen vetëm fushat bosh. Nëse është martesë e dytë, hiq shenjën.','Es werden nur leere Angaben ergänzt. Bei einer zweiten Ehe das Häkchen wegnehmen.','Only empty fields are filled. For a second marriage, untick the child.','Seuls les champs vides sont complétés. En cas de second mariage, décochez.','Vengono completati solo i campi vuoti. Se è un secondo matrimonio, togli la spunta.'))}</p>`,
    actions:[{label:L5('Jo','Nein','No','Non','No'),kind:'line'},{label:L5('Po, ruaj','Ja, speichern','Yes, save','Oui, enregistrer','Sì, salva'),fn:w=>{const sel=[...w.querySelectorAll('[data-kk]:checked')].map(i=>i.dataset.kk);if(!sel.length)return true;
      (async()=>{const bef=sel.map(k=>({...P(k)}));let ok=true;for(const k of sel){const x={...P(k)};if(f){if(!String(x.ft||'').trim())x.ft=nm}else if(!String(x.mt||'').trim()&&!x.mo)x.mt=nm;ok=(await put(x,true))&&ok}
        refresh();if(ok)toast(t('saved'),()=>undoAll(bef.map(b=>()=>put(b))));else toast(t('saveErr'),null,{err:1})})();return true}}]})}
/* ---------- Datat ---------- */
RV.datat=()=>{const g=guard();if(g)return g;const ev=upcoming();const mo=t('months');const cnt=Array(12).fill(0);ev.forEach(e=>cnt[e.M-1]++);const mx=Math.max(1,...cnt);const nowM=new Date().getMonth();
  const lim=OFF||window.TF_dlMode==='none';
  return `<div class="ph"><div><h1>${esc(t('e_title'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(lim?L5('Për mbrojtjen e të dhënave, ditëlindjet e plota i sheh familja vetëm pasi hyn me kod. Këtu janë përkujtimet.','Zum Schutz der Daten sieht die Familie die Geburtstage erst nach der Anmeldung mit Code. Hier stehen die Gedenktage.','To protect privacy, the family sees full birthdays only after signing in with the code. Here you see the days of remembrance.','Pour protéger les données, la famille ne voit les anniversaires qu\'après la connexion avec le code. Ici figurent les dates de commémoration.','Per proteggere i dati, la famiglia vede i compleanni solo dopo l\'accesso con il codice. Qui trovi gli anniversari dei defunti.'):t('e_text'))}</p></div>${ev.length&&S.dl&&!OFF?`<button class="btn line" id="e_ics"${window.TF_dlMode&&window.TF_dlMode!=='all'?' hidden':''}>${ico('download')}${esc(t('e_ics'))}</button>`:''}</div>
  <div class="months">${mo.map((m,i)=>`<div class="mo${i===nowM?' now':''}"><i><s style="height:${cnt[i]/mx*100}%"></s></i>${esc(m)}</div>`).join('')}</div>
  ${ev.length?`<div class="card">${ev.map(e=>`<div class="ev"><div class="d"><b>${e.D}</b><small>${esc(mo[e.M-1])}</small></div>${e.sp?`<span class="av u" style="width:40px;height:40px">${esc((e.nm[0]||'?').toUpperCase())}</span>`:av(e.id,40)}<div class="tx"><b data-open="${esc(e.id)}" style="cursor:pointer">${esc(e.sp?e.nm:fullName(P(e.id)))}</b>${e.sp?`<small class="muted">${esc(L5((P(e.id).g==='m'?'Gruaja e ':'Burri i ')+fullName(P(e.id)),(P(e.id).g==='m'?'Frau von ':'Mann von ')+fullName(P(e.id)),(P(e.id).g==='m'?'Wife of ':'Husband of ')+fullName(P(e.id))))}</small>`:parentName(e.id)?`<small class="muted">${esc(t('child_of',parentName(e.id)))}</small>`:''}<small>${esc(e.k==='b'?t('e_bday'):t('e_memday'))} · ${esc(evTxt(e))}</small></div><span class="badge${e.days<8?'':' ink'}">${esc(whenTxt(e.days))}</span></div>`).join('')}</div>`
  :`<div class="empty"><h3>${esc(t('e_none'))}</h3><p>${esc(t('e_noneT'))}</p>${S.canWrite?`<button class="btn" id="e_add" style="margin-top:18px">${ico('plus')}${esc(t('e_add'))}</button>`:''}</div>`}`};
RV.datat_after=v=>{v.querySelector('#e_add')?.addEventListener('click',()=>pickPerson({onPick:id=>personForm({id})}));
  v.querySelector('#e_ics')?.addEventListener('click',()=>{const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Trungu Familjar//SQ','CALSCALE:GREGORIAN'];
    upcoming().forEach((e,i)=>{const p=P(e.id);const src=e.sp?e.src:e.k==='b'?p.bd:p.dd;const dt=src.replace(/-/g,'');const nm=(e.k==='b'?t('e_bday'):t('e_memday'))+': '+(e.sp?e.nm:fullName(p));
      L.push('BEGIN:VEVENT','UID:tf-'+e.id+'-'+e.k+(e.sp?'s':'')+'@trungu','DTSTAMP:'+dt+'T000000Z','DTSTART;VALUE=DATE:'+dt,'RRULE:FREQ=YEARLY','SUMMARY:'+nm.replace(/[,;]/g,' '),'END:VEVENT')});
    L.push('END:VCALENDAR');saveFile('Trungu Familjar - Datat.ics',L.join('\r\n'))})};

/* ---------- Statistika ---------- */
RV.statistika=()=>{const g=guard();if(g)return g;const all=[...S.P.values()];
  const gm=all.filter(p=>p.g==='m').length,gf=all.filter(p=>p.g==='f').length,gu=all.length-gm-gf;
  const fams=all.map(p=>({id:p.id,n:kidsOf(p.id).length+(p.um||0)+(p.uf||0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  const avg=fams.length?(fams.reduce((a,x)=>a+x.n,0)/fams.length):0;const top=fams.slice(0,8);const tmax=Math.max(1,...top.map(x=>x.n));
  const nm=new Map();all.forEach(p=>{if(p.hid)return;const k=p.n.trim();nm.set(k,(nm.get(k)||0)+1)});const names=[...nm.entries()].filter(([,c])=>c>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8);const nmax=Math.max(1,...names.map(x=>x[1]));
  const brc=D.brs.map((b,i)=>({id:b,n:descOf(b).length+1,i}));const bsum=brc.reduce((a,x)=>a+x.n,0)||1;
  let a0=-Math.PI/2;const R=80,r=50;const donut=brc.map(x=>{const a1=a0+x.n/bsum*Math.PI*2;const L=a1-a0>Math.PI?1:0;const p=(rr,a)=>(rr*Math.cos(a)).toFixed(2)+' '+(rr*Math.sin(a)).toFixed(2);
    const d=`M${p(R,a0+.01)}A${R} ${R} 0 ${L} 1 ${p(R,a1-.01)}L${p(r,a1-.01)}A${r} ${r} 0 ${L} 0 ${p(r,a0+.01)}Z`;a0=a1;
    return `<path d="${d}" style="fill:${x.i===2?'url(#kst)':BRF[x.i%BRF.length]}"/>`}).join('');
  const gens=[];for(let i=1;i<=D.maxGen;i++)gens.push([...D.gen.values()].filter(x=>x===i).length);const gmx=Math.max(1,...gens);
  return `<div class="ph"><div><h1>${esc(t('s_title'))}</h1><p class="muted" style="margin-top:8px">${esc(t('s_text'))} ${esc(t('s_avg',avg.toFixed(1).replace('.',lang==='de'||lang==='en'?'.':',')))}</p></div></div>
  <div class="sgrid">
    <div class="card"><h3>${esc(t('s_branches'))}</h3><svg class="donut" viewBox="-90 -90 180 180">${donut}<text text-anchor="middle" y="8" style="font-family:var(--fd);font-weight:800;font-size:26px;fill:var(--ink)">${bsum}</text></svg>
      <div class="lg" style="justify-content:center">${brc.map(x=>`<span><s style="background:${BRC[x.i%BRC.length]}"></s>${esc(P(x.id).n)} · ${x.n}</span>`).join('')}</div></div>
    <div class="card"><h3>${esc(t('s_gender'))}</h3><div class="stack3"><i style="flex-grow:${gm};background:var(--red)"></i><i style="flex-grow:${gf};background:var(--st)"></i><i style="flex-grow:${gu};background:var(--line2)"></i></div>
      <div class="lg"><span><s style="background:var(--red)"></s>${esc(t('f_m'))} · ${gm}</span><span><s style="background:var(--st)"></s>${esc(t('f_f'))} · ${gf}</span><span><s style="background:var(--line2)"></s>${esc(t('s_unknown'))} · ${gu}</span></div>
      <h3 style="margin-top:22px">${esc(t('s_gens'))}</h3>${gens.map((n,i)=>`<div class="hb"><span>${esc(t('gen',i+1))}</span><span><i data-w="${n/gmx*100}" style="background:var(--red)"></i></span><span class="r num">${n}</span></div>`).join('')}</div>
    <div class="card"><h3>${esc(t('s_big'))}</h3>${top.map(x=>`<div class="hb"><span style="cursor:pointer" data-open="${esc(x.id)}">${esc(P(x.id).n)}</span><span><i data-w="${x.n/tmax*100}"></i></span><span class="r num">${x.n}</span></div>`).join('')}</div>
    <div class="card"><h3>${esc(t('s_names'))}</h3>${names.map(([n,c])=>`<div class="hb"><span>${esc(n)}</span><span><i data-w="${c/nmax*100}" style="background:var(--red)"></i></span><span class="r num">${c}</span></div>`).join('')}</div>
  </div>`};

/* ---------- Cilësimet ---------- */
RV.cilesimet=()=>{famUndoLoad();const me=P(S.me);const fu=S.famUndo;
  return `<div class="ph"><h1>${esc(t('c_title'))}</h1></div>${fu?`<div class="card fundo"><span>${esc(fu.txt||'')}</span><button class="btn sm" id="c_fundo">${esc(t('undo'))}</button><button class="ib" id="c_fundox" aria-label="${esc(t('close'))}">${ico('x')}</button></div>`:''}
  <div class="set">${S.db&&S.canWrite&&!S.metaOK?`<div class="pferr">${S.metaErr?`<b>${esc(L5('Cilësimet nuk u ngarkuan.','Die Einstellungen konnten nicht geladen werden.','The settings could not be loaded.','Les réglages n’ont pas pu être chargés.','Non è stato possibile caricare le impostazioni.'))}</b> ${esc(L5('Fushat janë të bllokuara, që të mos humbasë asgjë.','Die Felder sind gesperrt, damit nichts verloren geht.','The fields are locked so nothing gets lost.','Les champs sont verrouillés pour que rien ne se perde.','I campi sono bloccati perché nulla vada perso.'))}<div class="pferr-a"><button type="button" class="btn sm" id="c_mretry">${ico('refresh')}${esc(L5('Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova'))}</button></div>`:esc(L5('Cilësimet po ngarkohen …','Die Einstellungen werden geladen …','Loading the settings …','Chargement des réglages …','Caricamento delle impostazioni …'))}</div>`:''}
    <div class="card row"><div><h3>${esc(t('c_lang'))}</h3><small>${esc(t('c_langT'))}</small></div><div class="seg wrap">${LSEL.map(l=>`<button data-lang="${l}" class="${lang===l?'on':''}">${LNAME[l]}</button>`).join('')}</div></div>
    <div class="card"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap"><div><h3>${esc(t('sz_title'))}</h3><small>${esc(t('sz_T'))}</small></div><div class="szinl" id="c_size">${sizeHTML()}</div></div></div>
    <div class="card row"><div><h3>${esc(t('th_title'))}</h3><small>${esc(t('th_T'))}</small></div><div class="seg thseg">${['auto','light','dark'].map(k=>`<button data-thm="${k}" class="${(window.TF_theme?window.TF_theme.pref():'auto')===k?'on':''}">${ico(k==='auto'?'auto':k==='light'?'sun':'moon')}${esc(t('th_'+k))}</button>`).join('')}</div></div>
    <div class="card row"><div><h3>${esc(t('c_me'))}</h3><small>${esc(t('c_meT'))}</small></div><button class="selbtn" id="c_me" style="width:auto;min-width:220px">${me?av(me.id,34)+`<span>${esc(me.n)}</span>`:`<span class="av u" style="--s:34px">?</span><span>${esc(t('meChoose'))}</span>`}</button></div>
    ${S.canWrite&&S.loaded?`<div class="card row"><div><h3>${esc(t('c_fam'))}</h3><small>${esc(t('c_famT'))}</small></div><input type="text" id="c_fam" value="${esc(S.meta.title||'')}" placeholder="Fisi …" maxlength="60" style="max-width:280px"></div>`:''}
    ${S.canWrite?`<div class="card"><h3>${esc(t('c_backup'))}</h3><small class="muted" style="display:block;margin:4px 0 14px">${esc(t('c_backupT'))} ${esc(L5('Përfshin edhe cilësimet, kontributet, përshtypjet dhe fotot.','Mit Einstellungen, Beiträgen, Eindrücken und Fotos.','Includes settings, contributions, feedback and photos.','Avec réglages, contributions, avis et photos.','Con impostazioni, contributi, pareri e foto.'))}</small><div style="display:flex;gap:10px;flex-wrap:wrap">
      ${S.dl?`<button class="btn" id="c_dl">${ico('download')}${esc(t('c_dl'))}</button>`:`<p class="muted" style="margin:0">${esc(L5('Këtu nuk mund të shkarkohet. Hape aplikacionin në kompjuter ose në një shfletues tjetër.','Hier kann nichts heruntergeladen werden. Öffne die App am PC oder in einem anderen Browser.','Downloading is not possible here. Open the app on a computer or in another browser.'))}</p>`}
      <label class="btn line" style="cursor:pointer">${ico('upload')}${esc(t('c_load'))}<input type="file" id="c_in" accept=".json,application/json" hidden></label></div></div>`:''}
    ${S.P.size?`<div class="card row"><div><h3>${esc(t('c_img'))}</h3><small>${esc(L5(`Fotot e bukura për A4 dhe A3, për ta printuar ose dërguar, janë te «${t('nav_posteri')}».`,`Schöne Bilder für A4 und A3, zum Drucken oder Verschicken, gibt es unter «${t('nav_posteri')}».`,`Nice pictures for A4 and A3, to print or send, are under «${t('nav_posteri')}».`,`De belles images A4 et A3, à imprimer ou envoyer, sont sous « ${t('nav_posteri')} ».`,`Belle immagini A4 e A3, da stampare o inviare, sono in «${t('nav_posteri')}».`))}</small></div><button class="btn" data-go="posteri">${ico('posteri')}${esc(L5(`Hap «${t('nav_posteri')}»`,`«${t('nav_posteri')}» öffnen`,`Open «${t('nav_posteri')}»`,`Ouvrir « ${t('nav_posteri')} »`,`Apri «${t('nav_posteri')}»`))}</button></div>`:''}
    ${S.canWrite&&S.loaded?`<div class="card row"><div><h3>${esc(t('c_village'))}</h3><small>${esc(t('c_villageT'))}</small></div><input type="text" id="c_vil" value="${esc(S.meta.village||'')}" placeholder="" maxlength="60" style="max-width:280px"></div>
    <div class="card row"><div><h3>${esc(t('bk_author'))}</h3><small>${esc(t('c_authorT'))}</small></div><input type="text" id="c_aut" value="${esc(S.meta.author||'')}" placeholder="Emri Mbiemri" maxlength="60" style="max-width:280px"></div>`:''}
    ${S.loaded&&S.P.size?`<div class="card"><h3>${esc(t('c_fams'))}</h3><small class="muted" style="display:block;margin:4px 0 12px">${esc(t('c_famsT'))}</small><div class="pick">${D.roots.map(r=>{const n=famIds(r).length;return `<button data-fam="${esc(r)}" style="min-height:56px">${av(r,40)}<span><b>${esc((P(r).ln||P(r).n))}${r===D.root?` <span class="badge">${esc(t('c_open'))}</span>`:''}</b><small>${esc(fullName(P(r)))} · ${esc(t('n_people',n))}</small></span></button>`}).join('')}</div>${S.canWrite?`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px">${D.roots.length>1?`<button class="btn line sm" id="c_newfam">${ico('plus')}${esc(t('c_newfam'))}</button>`:''}<button class="danger" id="c_delfam">${ico('trash')}${esc(L5('Fshi familjen','Familie löschen','Delete family','Supprimer la famille','Elimina famiglia'))}</button></div>`:''}</div>`:''}
    <div class="card row"><div><h3>${esc(t('c_role'))}</h3><small>${esc(t('c_roleT'))}</small></div><span class="badge">${esc(t('role_'+(S.role||'admin')))}</span></div>
    <div class="card"><h3>${esc(t('c_about'))}</h3><small class="muted" style="display:block;margin-top:4px">${esc(t('c_aboutT'))}</small><p class="src">${esc(t('srcNote'))}</p></div>
  </div>`};
RV.cilesimet_after=v=>{
  const cs=v.querySelector('#c_size');if(cs){cs.addEventListener('click',e=>sizeAct(e,cs));cs.addEventListener('input',e=>sizeAct(e,cs))}
  v.querySelector('#c_me').onclick=chooseMe;
  const fam=v.querySelector('#c_fam');if(fam)fam.addEventListener('change',async()=>{if(await saveMeta({title:fam.value.trim()}))toast(t('saved'))});
  v.querySelector('#c_vil')?.addEventListener('change',async e=>{if(await saveMeta({village:e.target.value.trim()}))toast(t('saved'))});
  v.querySelector('#c_aut')?.addEventListener('change',async e=>{if(await saveMeta({author:e.target.value.trim()}))toast(t('saved'))});
  v.querySelector('#c_mretry')?.addEventListener('click',()=>{if(S.db){S.metaErr=false;subMeta(S.db);renderView(false)}});
  if(S.db&&!S.metaOK)v.querySelectorAll('#c_fam,#c_vil,#c_aut,#c_wa,#c_wa_s').forEach(x=>x.disabled=true);
  v.querySelectorAll('[data-fam]').forEach(b=>b.onclick=()=>{LS.set('famRoot',b.dataset.fam);S.tf=null;refresh();toast(t('saved'))});
  v.querySelector('#c_newfam')?.addEventListener('click',()=>personForm({parent:'',title:t('c_newfam')}));
  v.querySelector('#c_delfam')?.addEventListener('click',delFamily);
  v.querySelector('#c_fundo')?.addEventListener('click',()=>{const u=S.famUndo;if(u)u.undo()});v.querySelector('#c_fundox')?.addEventListener('click',()=>{S.famUndo=null;renderView(false)});
  v.querySelector('#c_dl')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{await saveFile(backupName(),await exportJSON(true));exportWarn()}finally{b.disabled=false}});
  v.querySelector('#c_cp')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(await exportJSON(false));toast(t('copied'))}catch(e){toast(t('dlFail'))}});
  v.querySelector('#c_in')?.addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{importJSON(JSON.parse(await f.text()))}catch(x){toast(t('c_bad'))}e.target.value=''});
  v.querySelector('#c_svg')?.addEventListener('click',()=>saveFile('Trungu Familjar.svg',exportSVG()));
  v.querySelector('#c_png')?.addEventListener('click',exportPNG);
};
/* Sicherung vor dem Löschen oder Ersetzen: ohne gespeicherte Sicherung wird nichts gelöscht */
async function backupFirst(suffix,cont){let ok=false;
  if(S.dl){try{const data=await exportJSON(true);const r=await S.dl.save({filename:backupName().replace('.json',' - '+suffix+'.json'),data});ok=!(r&&r.status&&r.status!=='saved')}catch(e){ok=false}}
  if(ok){exportWarn();await cont();return}
  dialog({title:L5('Kopja nuk u ruajt','Sicherung nicht gespeichert','Backup not saved','Sauvegarde non enregistrée','Backup non salvato'),stack:true,
    body:`<p>${esc(L5('Kopja nuk u ruajt. Nuk u fshi asgjë.','Die Sicherung wurde nicht gespeichert. Es wurde nichts gelöscht.','The backup was not saved. Nothing was deleted.','La sauvegarde n’a pas été enregistrée. Rien n’a été supprimé.','Il backup non è stato salvato. Non è stato eliminato nulla.'))}</p>`,
    actions:[{label:t('cancel'),kind:'line',fn:()=>true},...(S.dl?[{label:L5('Shkarko përsëri','Nochmals herunterladen','Download again','Télécharger à nouveau','Scarica di nuovo'),icon:'download',fn:()=>{setTimeout(()=>backupFirst(suffix,cont),40);return true}}]:[])]})}
/* Fenster über die ganze Seite, solange viel gelöscht oder zurückgeholt wird */
function busyOn(txt){let b=document.getElementById('busy');if(!b){b=document.createElement('div');b.id='busy';b.className='busy';b.setAttribute('role','alertdialog');b.setAttribute('aria-live','polite');document.body.appendChild(b)}
  b.innerHTML=`<div class="busy-b"><span class="busy-r"></span><b id="busy_t"></b><small>${esc(L5('Të lutem mbaje aplikacionin të hapur.','Bitte die App offen lassen.','Please keep the app open.','Merci de garder l’app ouverte.','Tieni aperta l’app, per favore.'))}</small></div>`;busySet(txt);
  if(!busyOn.bu){busyOn.bu=e=>{e.preventDefault();e.returnValue=''};addEventListener('beforeunload',busyOn.bu)}}
function busySet(txt){const e=document.getElementById('busy_t');if(e)e.textContent=txt}
function busyOff(){document.getElementById('busy')?.remove();if(busyOn.bu){removeEventListener('beforeunload',busyOn.bu);busyOn.bu=null}}
/* «Kthe» nach dem Löschen einer Familie: bleibt, bis wirklich alle zurück sind */
/* «Kthe» nach dem Löschen eines Astes bleibt auch nach dem Neuladen (auf diesem Gerät) */
{let _fu=null;Object.defineProperty(S,'famUndo',{configurable:true,get(){return _fu},set(v){_fu=v;try{LS.set('famUndo',v&&v.keep?{nm:v.nm,keep:v.keep}:null)}catch(e){}}})}
function famUndoLoad(){if(S.famUndo||!S.P||!S.P.size)return;let sv=null;try{sv=LS.get('famUndo',null)}catch(e){}if(!sv||!Array.isArray(sv.keep))return;const miss=sv.keep.filter(q=>q&&q.id&&!S.P.has(q.id));if(miss.length)S.famUndo=famUndoOf(sv.nm,miss);else LS.set('famUndo',null)}
function famUndoOf(nm,keep){const U={nm,keep,n:keep.length,txt:L5(`Familja ${nm} u fshi (${keep.length} persona).`,`Familie ${nm} gelöscht (${keep.length} Personen).`,`Family ${nm} deleted (${keep.length} people).`,`Famille ${nm} supprimée (${keep.length} personnes).`,`Famiglia ${nm} eliminata (${keep.length} persone).`)};
  U.undo=async()=>{if(U.busy)return false;U.busy=true;const miss=U.keep.filter(p=>!S.P.has(p.id));let ok=0;const tot=U.keep.length,had=tot-miss.length;
    busyOn(L5(`Po kthehen … ${had} nga ${tot}`,`Wird zurückgeholt … ${had} von ${tot}`,`Restoring … ${had} of ${tot}`,`Restauration … ${had} sur ${tot}`,`Ripristino … ${had} di ${tot}`));
    try{for(const p of miss){if(await put(p,true))ok++;busySet(L5(`Po kthehen … ${had+ok} nga ${tot}`,`Wird zurückgeholt … ${had+ok} von ${tot}`,`Restoring … ${had+ok} of ${tot}`,`Restauration … ${had+ok} sur ${tot}`,`Ripristino … ${had+ok} di ${tot}`))}}finally{busyOff();U.busy=false}
    const left=U.keep.filter(p=>!S.P.has(p.id)).length;
    if(!left){if(S.famUndo===U)S.famUndo=null;refresh();toast(t('restored'));return true}
    U.txt=L5(`U kthyen ${tot-left} nga ${tot}. Prek «Kthe» edhe një herë për pjesën tjetër.`,`${tot-left} von ${tot} zurückgeholt. Tippe nochmals auf «Rückgängig» für den Rest.`,`${tot-left} of ${tot} restored. Tap «Undo» again for the rest.`,`${tot-left} sur ${tot} restaurés. Touchez encore « Annuler » pour le reste.`,`${tot-left} di ${tot} ripristinati. Tocca di nuovo «Annulla» per il resto.`);
    S.famUndo=U;refresh();toast(U.txt,()=>U.undo(),{err:1,ms:20000});return false};return U}
const famIds=r=>[...new Set([r,...descOf(r),...coGroup(r).flatMap(x=>[x,...descOf(x)])])].filter(id=>P(id));
function delFamily(){const de=lang==='de';
  const go=r=>{if(!P(r))return;const ids=famIds(r);const nm=P(r).ln||P(r).n;
    dialog({title:L5('Fshi familjen','Familie löschen','Delete family','Supprimer la famille','Elimina famiglia')+' · '+nm,body:`<p>${esc(L5(`Të gjithë ${ids.length} anëtarët e familjes ${nm} do të fshihen. Më parë aplikacioni shkarkon vetë një kopje.`,`Alle ${ids.length} Personen der Familie ${nm} werden gelöscht. Vorher lädt die App automatisch eine Sicherung herunter.`,`All ${ids.length} members of the ${nm} family will be deleted. The app first downloads a backup automatically.`,`Les ${ids.length} membres de la famille ${nm} seront supprimés. L’app télécharge d’abord une sauvegarde automatiquement.`,`Tutti i ${ids.length} membri della famiglia ${nm} saranno eliminati. Prima l’app scarica automaticamente un backup.`))}</p><label class="f"><span>${esc(L5(`Shkruaj «${nm}» për ta konfirmuar`,`Zur Bestätigung «${nm}» eintippen`,`Type «${nm}» to confirm`,`Tapez « ${nm} » pour confirmer`,`Scrivi «${nm}» per confermare`))}</span><input type="text" id="df_ok" autocomplete="off"></label>`,
      actions:[{label:t('cancel'),kind:'line'},{label:L5('Fshi','Löschen','Delete','Supprimer','Elimina'),icon:'trash',fn:w=>{if(norm(w.querySelector('#df_ok').value.trim())!==norm(nm)){toast(L5('Emri nuk përputhet','Der Name stimmt nicht','The name does not match','Le nom ne correspond pas','Il nome non corrisponde'));return false}
        if(S.famBusy)return true;const keep=ids.map(id=>({...P(id)}));
        backupFirst('vor dem Löschen',async()=>{S.famBusy=true;
          /* noch offenes «Kthe» vom letzten Löschen: Personen dazunehmen statt ersetzen */
          const prev=S.famUndo&&S.famUndo.keep?S.famUndo.keep:[];const all=[...prev,...keep.filter(p=>!prev.some(q=>q.id===p.id))];
          const gone=[];busyOn(L5(`Po fshihet … 0 nga ${ids.length}`,`Wird gelöscht … 0 von ${ids.length}`,`Deleting … 0 of ${ids.length}`,`Suppression … 0 sur ${ids.length}`,`Eliminazione … 0 di ${ids.length}`));
          try{for(const id of ids){if(await del(id,true))gone.push(id);S.famUndo=famUndoOf(nm,all.filter(p=>!S.P.has(p.id)||gone.includes(p.id)));busySet(L5(`Po fshihet … ${gone.length} nga ${ids.length}`,`Wird gelöscht … ${gone.length} von ${ids.length}`,`Deleting … ${gone.length} of ${ids.length}`,`Suppression … ${gone.length} sur ${ids.length}`,`Eliminazione … ${gone.length} di ${ids.length}`))}}
          finally{busyOff();S.famBusy=false}
          S.famUndo=famUndoOf(nm,all.filter(p=>!S.P.has(p.id)));refresh();const u=()=>S.famUndo&&S.famUndo.undo();
          if(gone.length<ids.length)toast(L5(`U fshinë ${gone.length} nga ${ids.length}`,`${gone.length} von ${ids.length} gelöscht`,`${gone.length} of ${ids.length} deleted`,`${gone.length} sur ${ids.length} supprimés`,`${gone.length} di ${ids.length} eliminati`),u,{err:1});
          else toast(L5(`U fshinë ${ids.length} anëtarë`,`${ids.length} Personen gelöscht`,`${ids.length} members deleted`,`${ids.length} membres supprimés`,`${ids.length} membri eliminati`),u,{ms:60000})});return true}}]})};
  if(D.roots.length<=1){go(D.roots[0]);return}
  dialog({title:L5('Cilën familje ta fshij?','Welche Familie löschen?','Which family should be deleted?','Quelle famille supprimer ?','Quale famiglia eliminare?'),body:`<div class="pick">${D.roots.map(r=>`<button data-df="${esc(r)}" style="min-height:56px">${av(r,40)}<span><b>${esc(P(r).ln||P(r).n)}</b><small>${esc(fullName(P(r)))} · ${famIds(r).length} ${esc(L5('anëtarë','Personen','members','membres','membri'))}</small></span></button>`).join('')}</div>`,
    onMount:w=>w.addEventListener('click',e=>{const b=e.target.closest('[data-df]');if(b){const id=b.dataset.df;closeDlg();setTimeout(()=>go(id),30)}})})}

const backupName=()=>'Trungu Familjar - Kopje '+new Date().toLocaleDateString('de-CH').replace(/\./g,'-')+'.json';
/* Sicherung: Personen, Einstellungen, Beiträge, Eindrücke und (wenn möglich) die Fotos selbst */
async function exportJSON(withPhotos){
  /* Beiträge, Eindrücke und Notizen müssen geladen sein; sonst zuerst nochmals laden */
  if(window.TF_Kstate){let st=window.TF_Kstate();if(st.miss.length&&window.TF_Kreload){window.TF_Kreload();for(let i=0;i<30&&window.TF_Kstate().miss.length;i++)await new Promise(r=>setTimeout(r,100));st=window.TF_Kstate()}S._expMiss=st.miss}else S._expMiss=[];
  const K=window.TF_K?window.TF_K():{list:[],fb:[],notes:{},fbx:{}};const photos={};
  S._bigPh=0;S._phFail=0;S._phTot=0;if(withPhotos){const ids=[...new Set([...S.P.values()].map(p=>p.ph).filter(Boolean))];S._phTot=ids.length;
    const get1=async id=>{const r=await fetch('/_blob/'+encodeURIComponent(id));if(!r.ok)throw new Error('ph');return await r.blob()};
    for(const id of ids){let b=null;try{b=await get1(id)}catch(e){try{await new Promise(r=>setTimeout(r,600));b=await get1(id)}catch(e2){b=null}}
      if(!b){S._phFail++;continue}if(b.size>3e6){S._bigPh++;continue}try{photos[id]=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(b)})}catch(e){S._phFail++}}}
  return JSON.stringify({app:'trungu-familjar',v:2,at:new Date().toISOString(),meta:S.meta,persons:[...S.P.values()],kontribute:K.list.map(k=>{const o={...k};delete o._u;return o}),pershtypje:K.fb,knotiz:K.notes,fbadmin:K.fbx||{},photos},null,1)}
/* nach dem Herunterladen ehrlich sagen, was in der Sicherung fehlt */
function exportWarn(){const out=[];const m=S._expMiss||[];
  if(m.length){const nm={kontribute:L5('kontributet','die Beiträge','the contributions','les contributions','i contributi'),pershtypje:L5('përshtypjet','die Eindrücke','the feedback','les avis','i pareri'),knotiz:L5('shënimet','die Notizen','the notes','les notes','le note')};
    out.push(L5(`${m.map(x=>nm[x]).join(', ')} nuk u ngarkuan dhe mungojnë në këtë kopje.`,`${m.map(x=>nm[x]).join(', ').replace(/^d/,'D')} konnten nicht geladen werden und fehlen in dieser Sicherung.`,`${m.map(x=>nm[x]).join(', ').replace(/^t/,'T')} could not be loaded and are missing from this backup.`,`${m.map(x=>nm[x]).join(', ').replace(/^l/,'L')} n’ont pas pu être chargé(e)s et manquent dans cette sauvegarde.`,`${m.map(x=>nm[x]).join(', ').replace(/^i/,'I').replace(/^l/,'L')} non sono stati caricati e mancano in questo backup.`))}
  if(S._phFail)out.push(L5(`${S._phFail} nga ${S._phTot} foto nuk janë në kopje. Provo përsëri me internet më të mirë.`,`${S._phFail} von ${S._phTot} Fotos sind nicht in der Sicherung. Versuch es nochmals mit besserem Internet.`,`${S._phFail} of ${S._phTot} photos are not in the backup. Try again with better internet.`,`${S._phFail} photos sur ${S._phTot} ne sont pas dans la sauvegarde. Réessayez avec une meilleure connexion.`,`${S._phFail} foto su ${S._phTot} non sono nel backup. Riprova con una connessione migliore.`));
  if(S._bigPh)out.push(L5(`${S._bigPh} foto janë më të mëdha se 3 MB dhe nuk janë në kopje. Ato mbeten në aplikacion.`,`${S._bigPh} Foto(s) sind grösser als 3 MB und nicht in der Sicherung. Sie bleiben in der App.`,`${S._bigPh} photo(s) are larger than 3 MB and are not in the backup. They stay in the app.`,`${S._bigPh} photo(s) dépassent 3 Mo et ne sont pas dans la sauvegarde. Elles restent dans l’app.`,`${S._bigPh} foto superano 3 MB e non sono nel backup. Restano nell’app.`));
  if(out.length)setTimeout(()=>toast(out.join(' '),null,{err:1,ms:12000,force:1}),900)}
function importJSON(j){if(blocked())return;const arr=j&&Array.isArray(j.members)&&window.TF_fromOld?window.TF_fromOld(j.members,'kopje'):Array.isArray(j)?j:j&&j.persons;if(!Array.isArray(arr)||!arr.length||!arr.every(p=>p&&typeof p.id==='string'&&typeof p.n==='string')){toast(t('c_bad'));return}
  /* gleich, wenn sich nur die Uhrzeit unterscheidet */
  const same=(a,b)=>{const x=clean(a),y=clean(b);delete x.t;delete y.t;return JSON.stringify(x,Object.keys(x).sort())===JSON.stringify(y,Object.keys(y).sort())};
  const inFile=new Set(arr.map(p=>p.id));const now=[...S.P.values()];
  const add=arr.filter(p=>!S.P.has(p.id)),chg=arr.filter(p=>S.P.has(p.id)&&!same(p,P(p.id))),newer=chg.filter(p=>(+P(p.id).t||0)>(+p.t||0)),upd=chg.filter(p=>!newer.includes(p)),gone=now.filter(p=>!inFile.has(p.id));
  /* Einstellungen aus der Datei: leere übernehmen, abweichende nur auf Wunsch */
  const MK=[['wa',L5('Numri WhatsApp','WhatsApp-Nummer','WhatsApp number','Numéro WhatsApp','Numero WhatsApp')],['village',t('c_village')],['author',t('bk_author')],['fams',L5('Mbiemrat','Familiennamen','Family names','Noms de famille','Cognomi')],['ownerMe',L5('Personi kryesor','Hauptperson','Main person','Personne principale','Persona principale')],['root',L5('Rrënja','Stammvater','Root','Ancêtre','Capostipite')],['title',t('c_fam')]];
  const fm=j.meta||{};const mEmpty=[],mDiff=[];for(const [k,l] of MK){const fv=fm[k],cv=S.meta[k];const has=v=>Array.isArray(v)?v.length>0:!!v;if(!has(fv))continue;if(!has(cv))mEmpty.push([k,l]);else if(JSON.stringify(fv)!==JSON.stringify(cv))mDiff.push([k,l])}
  const nK=(j.kontribute||[]).length,nF=(j.pershtypje||[]).length,nPh=Object.keys(j.photos||{}).length;
  const line=(n,txt)=>n?`<li><b>${fmtN(n)}</b> ${esc(txt)}</li>`:'';
  const fam=famList()[0]||(S.meta.title||'').replace(/^Fisi\s+/,'')||'OK';
  dialog({title:t('c_load'),stack:true,body:`<p>${esc(L5(`Në pemë janë ${now.length} persona, në skedar ${arr.length}.`,`Im Baum sind ${now.length} Personen, in der Datei ${arr.length}.`,`The tree has ${now.length} people, the file ${arr.length}.`,`L’arbre compte ${now.length} personnes, le fichier ${arr.length}.`,`Nell’albero ci sono ${now.length} persone, nel file ${arr.length}.`))}</p>
    <h4 style="margin:12px 0 6px">${esc(t('c_merge'))}</h4><ul class="imsum">${line(add.length,L5('të rinj','neu','new','nouveaux','nuovi'))}${line(upd.length,L5('përditësohen','werden aktualisiert','will be updated','seront mis à jour','saranno aggiornati'))}${line(newer.length,L5('janë më të rinj në aplikacion dhe mbeten','sind in der App neuer und bleiben','are newer in the app and stay','sont plus récents dans l’app et restent','sono più recenti nell’app e restano'))}${line(arr.length-add.length-chg.length,L5('pa ndryshim','unverändert','unchanged','inchangés','invariati'))}${line(nK,L5('kontribute','Beiträge','contributions','contributions','contributi'))}${line(nF,L5('përshtypje','Eindrücke','feedback','avis','pareri'))}${line(nPh,L5('foto','Fotos','photos','photos','foto'))}</ul>
    ${mEmpty.length||mDiff.length?`<div class="imset">${mEmpty.length?`<p class="muted" style="margin:6px 0">${esc(L5('Merren nga skedari: ','Werden aus der Datei übernommen: ','Taken from the file: ','Repris du fichier : ','Presi dal file: ')+mEmpty.map(x=>x[1]).join(', '))}</p>`:''}${mDiff.length?`<label class="ck"><input type="checkbox" id="im_meta">${esc(L5('Zëvendëso edhe këto cilësime: ','Auch diese Einstellungen ersetzen: ','Also replace these settings: ','Remplacer aussi ces réglages : ','Sostituisci anche queste impostazioni: ')+mDiff.map(x=>x[1]).join(', '))}</label>`:''}</div>`:''}
    <div class="imrep"><h4 style="margin:14px 0 6px">${esc(t('c_replace'))}</h4>${newer.length?`<p class="dgwarn">${esc((newer.length===1?L5('1 person ka në aplikacion të dhëna më të reja. Ato zëvendësohen me të vjetrat.','1 Person hat in der App neuere Angaben. Sie werden durch die alten ersetzt.','1 person has newer details in the app. They will be replaced by the old ones.','1 personne a des données plus récentes dans l’app. Elles seront remplacées par les anciennes.','1 persona ha dati più recenti nell’app. Saranno sostituiti da quelli vecchi.'):L5(`${newer.length} persona kanë në aplikacion të dhëna më të reja. Ato zëvendësohen me të vjetrat.`,`${newer.length} Personen haben in der App neuere Angaben. Sie werden durch die alten ersetzt.`,`${newer.length} people have newer details in the app. They will be replaced by the old ones.`,`${newer.length} personnes ont des données plus récentes dans l’app. Elles seront remplacées par les anciennes.`,`${newer.length} persone hanno dati più recenti nell’app. Saranno sostituiti da quelli vecchi.`)))}</p>`:''}<p class="dgwarn">${esc(L5(`Kujdes: ${gone.length} persona që nuk janë në skedar do të fshihen. Para kësaj shkarkohet automatikisht një kopje.`,`Achtung: ${gone.length} Personen, die nicht in der Datei sind, werden gelöscht. Vorher wird automatisch eine Sicherung heruntergeladen.`,`Warning: ${gone.length} people who are not in the file will be deleted. A backup is downloaded automatically first.`,`Attention : ${gone.length} personnes absentes du fichier seront supprimées. Une sauvegarde est d’abord téléchargée automatiquement.`,`Attenzione: ${gone.length} persone che non sono nel file saranno eliminate. Prima viene scaricato automaticamente un backup.`))}</p>
    <label class="f"><span>${esc(L5(`Për të zëvendësuar gjithçka shkruaj «${fam}»`,`Zum Ersetzen «${fam}» eintippen`,`Type «${fam}» to replace everything`,`Tapez « ${fam} » pour tout remplacer`,`Scrivi «${fam}» per sostituire tutto`))}</span><input type="text" id="im_ok" autocomplete="off"></label></div>`,
    actions:[{label:t('cancel'),kind:'line'},{label:t('c_replace'),kind:'soft',fn:w=>{if(norm(w.querySelector('#im_ok').value.trim())!==norm(fam)){const i=w.querySelector('#im_ok');i.style.borderColor='var(--red)';i.focus();toast(L5('Emri nuk përputhet','Der Name stimmt nicht','The name does not match','Le nom ne correspond pas','Il nome non corrisponde'),null,{err:1});return false}run(true,w);return true}},{label:t('c_merge'),fn:w=>{run(false,w);return true}}]});
  const run=async(replace,w)=>{const metaAll=!!(w&&w.querySelector('#im_meta')&&w.querySelector('#im_meta').checked);
    /* vor dem Ersetzen immer sichern, sobald sich etwas ändert; ohne Sicherung nichts ersetzen */
    if(replace&&(gone.length||chg.length)){backupFirst('vor dem Ersetzen',()=>run2(replace,metaAll));return}
    return run2(replace,metaAll)};
  const run2=async(replace,metaAll)=>{if(window.__tfImp)return;window.__tfImp=1;busyOn(L5('Po ruhet … Mbaje aplikacionin hapur.','Wird gespeichert … Bitte die App offen lassen.','Saving … Please keep the app open.'));try{return await run2i(replace,metaAll)}finally{busyOff();window.__tfImp=0}};
  const run2i=async(replace,metaAll)=>{
    const backup=new Map();let done=0,fail=0;const todo=replace?arr.filter(p=>!same(p,P(p.id)||{})):[...add,...upd];const removed=[];
    /* Fotos zuerst: fehlt ein Bild, wird es aus der Datei neu hochgeladen */
    const phMap={};let phNeed=0,phOk=0;if(j.photos&&S.assets){for(const [id,du] of Object.entries(j.photos)){try{const r=await fetch('/_blob/'+encodeURIComponent(id));if(r.ok)continue}catch(e){}phNeed++;
      try{const [h,b64]=String(du).split(',');const mime=(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg';const bin=atob(b64);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const res=await S.assets.upload(new Blob([u8],{type:mime}));if(res&&res.id){phMap[id]=res.id;phOk++}}catch(e){}}}
    /* fehlende Fotos auch bei sonst gleichen Personen nachtragen; neuere Angaben der App bleiben */
    arr.forEach(p=>{if(p.ph&&phMap[p.ph]&&!todo.includes(p)){const a=P(p.id);todo.push(a&&(+a.t||0)>(+p.t||0)?{...a,ph:p.ph}:p)}});
    let nI=0;for(const p of todo){nI++;if(nI%3===1||nI===todo.length)busySet(L5(`Po ruhet … ${nI} nga ${todo.length}. Mbaje aplikacionin hapur.`,`Wird gespeichert … ${nI} von ${todo.length}. Bitte die App offen lassen.`,`Saving … ${nI} of ${todo.length}. Please keep the app open.`));if(P(p.id))backup.set(p.id,{...P(p.id)});const q={...p};if(q.ph&&phMap[q.ph])q.ph=phMap[q.ph];if(await put(q,true))done++;else fail++}
    if(replace)for(const p of gone){const was={...p};if(await del(p.id,true)){removed.push(was)}else fail++}
    const m={};for(const [k] of mEmpty)m[k]=fm[k];if(metaAll)for(const [k] of mDiff)m[k]=fm[k];const metaBefore={...S.meta};if(Object.keys(m).length)await saveMeta(m);
    /* Beiträge, Eindrücke und interne Notizen: ehrlich mitzählen; vorhandene Notizen nicht überschreiben */
    const kTot=(j.kontribute||[]).length,fTot=(j.pershtypje||[]).length;let kDone=0,fDone=0,nOk=0,nFail=0;
    if(window.TF_Kput){for(const k of j.kontribute||[])if(await window.TF_Kput('kontribute',k))kDone++;for(const f of j.pershtypje||[])if(await window.TF_Kput('pershtypje',f))fDone++}
    if(window.TF_Kfbx&&j.fbadmin&&typeof j.fbadmin==='object'){const cur=(window.TF_K&&window.TF_K().fbx)||{};for(const [fid,x] of Object.entries(j.fbadmin)){if(cur[fid])continue;await window.TF_Kfbx(fid,x,true)}}
    if(window.TF_Knote&&j.knotiz&&typeof j.knotiz==='object')for(const [kid,nt] of Object.entries(j.knotiz)){const r=await window.TF_Knote(kid,String(nt||''));if(r==='ok')nOk++;else if(r==='fail')nFail++}
    const kBad=(window.TF_Kput&&(kDone<kTot||fDone<fTot))||nFail;
    const kLine=kTot||fTot||nOk||nFail?L5(`Kontribute ${kDone} nga ${kTot} · përshtypje ${fDone} nga ${fTot}${nOk||nFail?` · shënime ${nOk}${nFail?`, ${nFail} jo`:''}`:''}`,`Beiträge ${kDone} von ${kTot} · Eindrücke ${fDone} von ${fTot}${nOk||nFail?` · Notizen ${nOk}${nFail?`, ${nFail} nicht`:''}`:''}`,`Contributions ${kDone} of ${kTot} · feedback ${fDone} of ${fTot}${nOk||nFail?` · notes ${nOk}${nFail?`, ${nFail} not`:''}`:''}`,`Contributions ${kDone} sur ${kTot} · avis ${fDone} sur ${fTot}${nOk||nFail?` · notes ${nOk}${nFail?`, ${nFail} non`:''}`:''}`,`Contributi ${kDone} di ${kTot} · pareri ${fDone} di ${fTot}${nOk||nFail?` · note ${nOk}${nFail?`, ${nFail} no`:''}`:''}`):'';
    refresh();
    const undo=()=>undoAll([...[...backup.values()].map(b=>()=>put(b)),...todo.filter(p=>!backup.has(p.id)&&S.P.has(p.id)).map(p=>()=>del(p.id)),...removed.map(r=>()=>put(r)),...(Object.keys(m).length?[async()=>{await saveMeta(metaBefore);return true}]:[])]);
    const total=todo.length+(replace?gone.length:0);
    const phFail=phNeed-phOk;const phLine=phNeed?L5(`Foto: u kthyen ${phOk} nga ${phNeed}.`,`Fotos: ${phOk} von ${phNeed} zurückgeholt.`,`Photos: ${phOk} of ${phNeed} restored.`,`Photos : ${phOk} sur ${phNeed} restaurées.`,`Foto: ${phOk} di ${phNeed} recuperate.`):'';
    if(fail||kBad||phFail){dialog({title:L5('Nuk u ruajt gjithçka','Nicht alles gespeichert','Not everything was saved','Tout n’a pas été enregistré','Non è stato salvato tutto'),body:`<p><b>${esc(L5(`Persona: u ruajtën ${total-fail} nga ${total}.`,`Personen: ${total-fail} von ${total} gespeichert.`,`People: ${total-fail} of ${total} saved.`,`Personnes : ${total-fail} sur ${total} enregistrées.`,`Persone: ${total-fail} di ${total} salvate.`))}</b></p>${kLine?`<p>${esc(kLine)}</p>`:''}${phLine?`<p>${esc(phLine)}</p>`:''}<p class="muted">${esc(L5('Pjesa tjetër nuk u ruajt. Provo përsëri me të njëjtin skedar: ajo që është tashmë brenda nuk ndryshohet.','Der Rest wurde nicht gespeichert. Versuch es nochmals mit derselben Datei: Was schon drin ist, bleibt unverändert.','The rest was not saved. Try again with the same file: what is already in stays unchanged.','Le reste n’a pas été enregistré. Réessayez avec le même fichier : ce qui y est déjà reste inchangé.','Il resto non è stato salvato. Riprova con lo stesso file: ciò che è già dentro resta invariato.'))}</p>`,
      actions:[{label:t('undo'),kind:'line',fn:()=>{undo();return true}},{label:L5('Provo pjesën tjetër','Rest nochmals versuchen','Try the rest again','Réessayer le reste','Riprova il resto'),fn:()=>{setTimeout(()=>importJSON(j),40);return true}}]});return}
    if(replace){const U={txt:L5(`Gjithçka u zëvendësua nga skedari (${done} persona${removed.length?`, ${removed.length} u fshinë`:''}).`,`Alles aus der Datei ersetzt (${done} Personen${removed.length?`, ${removed.length} gelöscht`:''}).`,`Everything replaced from the file (${done} people${removed.length?`, ${removed.length} deleted`:''}).`,`Tout remplacé depuis le fichier (${done} personnes${removed.length?`, ${removed.length} supprimées`:''}).`,`Tutto sostituito dal file (${done} persone${removed.length?`, ${removed.length} eliminate`:''}).`)};U.undo=async()=>{const ok=await undo();if(ok&&S.famUndo===U)S.famUndo=null;if(S.view==='cilesimet')renderView(false);return ok};S.famUndo=U;if(S.view==='cilesimet')renderView(false)}
    confetti();toast(L5(`U ruajtën ${done} persona${removed.length?`, ${removed.length} u fshinë`:''}`,`${done} Personen gespeichert${removed.length?`, ${removed.length} gelöscht`:''}`,`${done} people saved${removed.length?`, ${removed.length} deleted`:''}`,`${done} personnes enregistrées${removed.length?`, ${removed.length} supprimées`:''}`,`${done} persone salvate${removed.length?`, ${removed.length} eliminate`:''}`)+(kLine?' · '+kLine:''),undo,{ms:15000})}}
async function saveFile(name,data){if(!S.dl){toast(t('dlFail'));return}try{await S.dl.save({filename:name,data})}catch(e){if(e&&e.code!=='declined')toast(t('dlFail'))}}
function exportSVG(){const cs=getComputedStyle(document.documentElement);const col=v=>cs.getPropertyValue(v).trim();
  const saveC=S.collapsed,saveD=S.depth,saveS=S.sel;S.collapsed=new Set();S.depth=0;S.sel='';sizeNodes(false);const L=layoutDeg();const {ed,nd}=degSVG(L,true);S.collapsed=saveC;S.depth=saveD;S.sel=saveS;
  const pad=40,top=110,W=L.w+pad*2,H=L.h+top+pad;const title=S.meta.title||'';
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Manrope,Segoe UI,Arial,sans-serif"><defs><pattern id="kst" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="10" fill="#C8102E"/><rect x="5" width="5" height="10" fill="#131313"/></pattern></defs>`+
    `<rect width="100%" height="100%" fill="#ffffff"/><text x="${pad}" y="62" font-size="40" font-weight="800" fill="#131313">Trungu <tspan fill="#C8102E">Familjar</tspan></text><text x="${pad}" y="92" font-size="18" fill="#6E6662">${esc(title)} · ${S.P.size}</text>`+
    `<g transform="translate(${pad} ${top})">${ed}${nd}</g></svg>`;
  s=s.replace(/class="ed[^"]*"/g,'fill="none" stroke="#CFC7C1" stroke-width="1.6"').replace(/class="b"/g,'fill="#fff" stroke="#D9D2CD" stroke-width="1.2"').replace(/class="nm1"/g,'font-size="14" font-weight="700" fill="#131313"').replace(/class="nm2"/g,'font-size="11.5" fill="#6E6662"').replace(/class="q"/g,'font-size="12" font-weight="800" fill="#C8102E"').replace(/class="nm3"/g,'font-size="11.5" font-style="italic" fill="#7A1424"').replace(/class="spr"/g,'fill="none" stroke="#A07C2C" stroke-width="1.3"')
    .replace(/fill:var\(--red\)/g,'fill:#C8102E').replace(/fill:var\(--st\)/g,'fill:#131313').replace(/fill:var\(--muted\)/g,'fill:#6E6662').replace(/fill:var\(--red2\)/g,'fill:#A00C24').replace(/class="nd[^"]*"/g,'');
  return s}
async function exportPNG(){try{const s=exportSVG();const m=s.match(/width="(\d+(?:\.\d+)?)" height="(\d+(?:\.\d+)?)"/);const w=+m[1],h=+m[2];const sc=Math.min(2,Math.sqrt(14e6/(w*h)));
  const img=new Image();const url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
  const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);const x=c.getContext('2d');x.scale(sc,sc);x.drawImage(img,0,0);URL.revokeObjectURL(url);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));await saveFile('Trungu Familjar.png',blob)}catch(e){toast(t('dlFail'))}}

/* ---------- Start: Daten laden ---------- */
function bootData(){
  const C=window.TF_SHIM||window.claude;
  if(!C||!C.use){S.offline=true;S.loaded=true;derive();renderChrome();renderView(true);return}
  let slow=setTimeout(()=>{const el=$('#ldtx');if(el)el.textContent=t('slow')},10000);
  C.use('downloads').then(d=>{S.dl=window.TF_CHECK?null:(d||null);if(S.view==='cilesimet'||S.view==='datat')renderView(false)}).catch(()=>{});
  C.use('assets').then(a=>{S.assets=a||null;if(S.open)renderSheet()}).catch(()=>{});
  const roleDone=()=>{if(S.roleKnown)return;S.roleKnown=true;const q=S._roleWait||[];S._roleWait=[];q.forEach(f=>{try{f()}catch(e){}})};setTimeout(roleDone,5000);
  C.use('user').then(async u=>{if(!u){roleDone();return}try{const [ed,w,own,uid]=await Promise.all([u.canEdit(),u.can('data.write'),u.isOwner(),u.id?u.id().catch(()=>''):'']);S.isOwner=!!own;S.uid=uid||'';S.role=ed===false?(w===false?'view':'contrib'):'admin';S.canContrib=w!==false;
    if(ed===false){setReadOnly()}ownerMe();renderChrome();renderView(false)}catch(e){}roleDone()}).catch(()=>roleDone());
  C.use('sample').then(async sm=>{if(!sm)return;try{const l=await sm.limits();if(l&&l.images)S.sample=sm}catch(e){}}).catch(()=>{});
  C.use('db').then(db=>{
    if(!db){clearTimeout(slow);S.loadErr=true;S.loaded=true;derive();renderChrome();renderView(true);return}
    S.db=db;(window.TF_dbHooks||[]).forEach(f=>{try{f(db)}catch(e){}});
    subMeta(db);
    S._slow=slow;subPersons(db);
  }).catch(()=>{clearTimeout(slow);S.loadErr=true;S.loaded=true;derive();renderChrome();renderView(true)});
}
function subMeta(db){try{if(S._unsubM)S._unsubM()}catch(e){}
  const un=db.doc('meta/info').onSnapshot(s=>{S.metaOK=true;S.metaErr=false;if(s.exists){S.meta={...S.meta,...s.data()};ownerMe()}if(S.loaded)refreshSoon()},()=>{if(!S.metaOK){S.metaErr=true;if(S.loaded)refresh()}});S._unsubM=typeof un==='function'?un:null}
function subPersons(db){try{if(S._unsubP)S._unsubP()}catch(e){}
  const un=db.collection('persons').onSnapshot(snap=>{
      if(snap.metadata.fromCache&&!snap.size&&!S.loaded)return;
      clearTimeout(S._slow);const m=new Map();snap.docs.forEach(d=>{const x=d.data();if(x&&x.n!=null){const o={...x,id:d.id};if(o.hid)o.n=kidW(o);m.set(d.id,o)}});
      const first=!S.loaded||S.loadErr;S.loadErr=false;S.P=m;S.loaded=true;ownerMe();derive();renderChrome();
      if(first){renderView(true);if(S.restore)restoreHot()}else{if(!document.querySelector('#view input:focus,#view textarea:focus'))renderView(false);if(S.open)renderSheet()}
    },e=>{clearTimeout(S._slow);if(!S.P.size)S.loadErr=true;S.loaded=true;derive();renderChrome();renderView(false);
      toast(L5('Lidhja me të dhënat ra.','Die Verbindung zu den Daten ist unterbrochen.','The connection to the data was lost.','La connexion aux données est interrompue.','La connessione ai dati si è interrotta.'),()=>{S.loaded=!!S.P.size;S.loadErr=false;renderView(false);subPersons(db)},{err:1,label:L5('Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova'),ms:15000,force:1})});
  S._unsubP=typeof un==='function'?un:null}
/* Zustand bei neuer Version wiederherstellen */
function restoreHot(){const d=S.restore;S.restore=null;if(!d)return;if(d.open&&S.P.has(d.open))openProfile(d.open);
  if(d.draft){const x=d.draft;personForm({id:x._id||undefined,parent:x._parent,setMe:x._setMe,draft:x})}}
const H=!window.TF_SHIM&&window.claude&&window.claude.hot;
if(H){try{H.snapshot(()=>({v:S.view,open:S.open,draft:S.draft,relA:S.relA,relB:S.relB}))}catch(e){}}

/* Startbild */
/* Startanimation «Vom Samen bis zu dir»: einmal am Tag ganz (rund 6 s), sonst kurz; ein Tipp überspringt; kein Ton */
function startAnim(){if(document.getElementById('sa'))return;const el=document.createElement('div');el.className='sa';el.id='sa';el.setAttribute('role','presentation');
  el.innerHTML=`<div class="sa-txt">${esc(L5('Çdo pemë fillon me një farë','Jeder Baum beginnt mit einem Samen','Every tree begins with a seed','Chaque arbre commence par une graine','Ogni albero comincia da un seme'))}</div><div class="sa-ray"></div><div class="sa-tree"><img src="${AS('art/tree_gold_hero.jpg')}" alt="" decoding="async"></div><div class="sa-seed"></div><div class="sa-line"></div><div class="sa-hi"></div><div class="sa-skip">${esc(L5('Prek për të kaluar','Tippen zum Überspringen','Tap to skip','Touchez pour passer','Tocca per saltare'))}</div>`;
  document.body.appendChild(el);const T=[];const later=(f,ms)=>T.push(setTimeout(f,ms));let done=false;
  const end=()=>{if(done)return;done=true;T.forEach(clearTimeout);el.classList.add('off');setTimeout(()=>el.remove(),750)};el.addEventListener('click',end);
  addEventListener('keydown',function k(e){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){removeEventListener('keydown',k);end()}});
  requestAnimationFrame(()=>el.classList.add('s1'));later(()=>el.classList.add('s2'),900);
  /* Namen: die eigene Linie von unten nach oben, zuletzt die eigenen Kinder; Kinder nie mit Namen für Gäste, versteckte nie */
  const names=()=>{const me=S.me&&P(S.me)&&!P(S.me).hid?S.me:'';const ok=id=>{const p=P(id);return p&&!p.hid&&p.n&&p.n!=='Fëmijë'&&!(isMinor(p)&&(OFF||window.TF_dlMode==='none'||!S.canWrite&&!me))};
    let line=me?chain(me).reverse():chain(D.split||D.root).reverse();line=[...new Set(line)].filter(ok);
    const kids=me?kidsOf(me).filter(ok):[];const gk=me?kidsOf(me).reduce((n,k)=>n+kidsOf(k).length,0):0;
    /* Eingeheiratete: mit eigenem Namen neben dem Partner, z. B. «Arben & Drita» */
    const mp=me&&P(me),spMe=!!(me&&S.meSp&&mp.sp),spN=spMe?String(mp.sp).trim().split(/\s+/)[0]:'';return {me,line,kids,gk,spMe,spN}};
  const run=()=>{if(done)return;const N=S.loaded&&S.P.size?names():{me:'',line:[],kids:[]};const box=el.querySelector('.sa-line');
    box.innerHTML=N.line.map(id=>`<div class="sa-nm${id===N.me?' me':''}">${esc(id===N.me&&N.spMe?P(id).n+' & '+N.spN:P(id).n)}</div>`).join('')+(N.kids.length?`<div class="sa-kids${N.kids.length>4?' many':''}">${N.kids.map(id=>`<div class="sa-nm kid">${esc(P(id).n)}</div>`).join('')}</div>`:'')
      +(N.kids.length&&N.gk?`<div class="sa-nm gk">${esc(L5(`+ ${N.gk} ${N.gk===1?'nip':'nipër e mbesa'}`,`+ ${N.gk} ${N.gk===1?'Enkelkind':'Enkel'}`,`+ ${N.gk} ${N.gk===1?'grandchild':'grandchildren'}`,`+ ${N.gk} ${N.gk===1?'petit-enfant':'petits-enfants'}`,`+ ${N.gk} ${N.gk===1?'nipote':'nipoti'}`))}</div>`:'');
    const items=[...box.querySelectorAll('.sa-nm')];if(N.line.length+(N.kids.length?1:0)+(N.gk&&N.kids.length?1:0)<5)box.classList.add('few');el.classList.add('s25');const step=Math.max(180,Math.min(380,2900/Math.max(1,items.length)));
    items.forEach((x,i)=>later(()=>{items.forEach((y,j)=>{if(j<i)y.classList.add('old')});x.classList.add('on')},i*step));
    const tEnd=items.length*step+250;const mp=N.me&&P(N.me);
    {const hi=el.querySelector('.sa-hi');const hn=N.spMe?N.spN:mp&&mp.n,hf=N.spMe?mp.g==='m':mp&&mp.g==='f';hi.textContent=mp&&!mp.hid&&!isMinor(mp)&&hn?L5(`Mirë se erdhe, ${hn}`,`Willkommen, ${hn}`,`Welcome, ${hn}`,`Bienvenue, ${hn}`,`${hf?'Benvenuta':'Benvenuto'}, ${hn}`):L5('Mirë se vini','Willkommen','Welcome','Bienvenue','Benvenuti');
      /* Namen erst unter der Begrüssung beginnen; reicht der Platz nicht, alles etwas kleiner */
      try{const zf=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zf'))||1;const hb=hi.getBoundingClientRect().bottom+8;const br=box.getBoundingClientRect();
        if(br.top<hb)box.style.height=Math.max(60,br.bottom-hb)/zf+'px';
        const sc=Math.min(1,box.clientHeight/Math.max(1,box.scrollHeight),box.clientWidth/Math.max(1,box.scrollWidth),...[...box.querySelectorAll('.sa-kids')].map(k=>k.clientWidth/Math.max(1,k.scrollWidth)));
        if(sc<1){box.style.transformOrigin='50% 100%';box.style.transform=`translateX(-50%) scale(${Math.max(.4,sc).toFixed(3)})`}}catch(e){}}
    later(()=>{el.classList.add('s3')},tEnd);
    later(end,tEnd+1500)};
  later(()=>{if(S.loaded&&S.P.size)run();else{let n=0;const w=setInterval(()=>{n++;if(done){clearInterval(w);return}if(S.loaded&&S.P.size||n>15){clearInterval(w);run()}},100)}},2100);
  later(end,11000)}
window.TF_startAnim=startAnim;
(function splash(){const sp=$('#splash');if(!sp)return;let seen=false;try{seen=!!sessionStorage.getItem('tf.sp')}catch(e){seen=false}if(RM||seen){sp.remove();return}try{sessionStorage.setItem('tf.sp','1')}catch(e){}
  const today=new Date().toISOString().slice(0,10);if(LS.get('saDay','')!==today&&!navigator.webdriver){LS.set('saDay',today);sp.remove();startAnim();return}
  setTimeout(()=>{sp.classList.add('off');setTimeout(()=>sp.remove(),600)},1000)})();

const hv=location.hash.slice(1);S.view=NAV.includes(hv)?hv:'ballina';
const start=d=>{if(S.started)return;S.started=true;if(d&&d.v&&NAV.includes(d.v)){S.view=d.v;S.relA=d.relA||'';S.relB=d.relB||'';S.restore=d;if(location.hash.slice(1)!==S.view)history.replaceState(null,'','#'+S.view)}try{renderChrome();renderView(true)}catch(e){console.error(e)}bootData()};
window.TF={trX,fmtDate,qNeed,kidsPre,multiAdd,fixSend,spMatches,commonAnc,undoAll,derive,nameKey,closeSheet,exportJSON,kidW,parentName,kidOfLbl,pName,fxBar,commonAnc,spMatches,inLaw,spMember,fuzzyHits,isMinor,blocked,fatherTxt,trText,frEl,dLong,layerOpen,undoAll,askDiscard,qTok,qHit,sunExport,SUNT,famList,navSync,L5,tidy,place,sibPhrase,coGroup,epOf,siblings,upcoming,whenTxt,evTxt,S,AS,spouseOf,spouseFirst,spouseShort,get D(){return D},P,kidsOf,chain,descOf,fullName,fullGen,genit,years,alive,childPhrase,t,esc,norm,get lang(){return lang},saveFile,toast,ico,dialog,closeDlg,pickPerson,confetti,RV,renderView,refresh,go,band,lifeTree,put,del,personForm,openProfile,unnamedText,csLabel,fmtN,ring,countUp,growBars,guard,av,saveMeta,waThanks,LS,RM,renderChrome};
const boot=()=>{if(H&&H.ready){try{H.ready(start)}catch(e){start(null)}}else start(null);setTimeout(()=>start(null),1500)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);
addEventListener('claude:export',e=>{try{e.detail.setRows('#view',[...S.P.values()].map(p=>({[t('fName')]:p.n,[t('fNick')]:p.nk||'',[t('p_parent')]:parentName(p.id),[t('p_gen')]:String(D.gen.get(p.id)||''),[t('fGender')]:p.g==='m'?t('gM'):p.g==='f'?t('gF'):t('gU'),[t('fUnnamed')]:unnamedText(p),[t('p_notes')]:p.nt||''})))}catch(x){}});
}

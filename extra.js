/* Trungu Familjar – aus der alten Version: Beiträge von Verwandten mit Prüfung, Eindrücke, Über uns, ausführliche Statistik, Dokument lesen */
{
'use strict';
const TF=window.TF;const {S,P,t,esc,norm,ico}=TF;const D=()=>TF.D;
/* Beiträge: In der Haupt-App sieht und entscheidet nur der Admin. Mitwirkende schreiben in ihren eigenen Bereich
   kontribute/<ihre Kennung> (Liste items) und sehen nur diesen. Interne Notizen liegen getrennt in knotiz (nur Admin). */
const K={list:[],fb:[],ready:false,raw:{},notes:{},fbx:{},err:{}};
const ownMode=()=>!window.TF_CLOUD&&!!S.uid&&S.role==='contrib';
/* nicht neu zeichnen, solange jemand in einem Feld schreibt; danach nachholen */
const typing=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#view')&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range)$/.test(a.type)))};
let rerWait=false;
const rer=()=>{if(['kontribute','rreth','datat'].includes(S.view)){if(typing()){if(!rerWait){rerWait=true;const go=()=>setTimeout(()=>{if(typing())return;document.removeEventListener('focusout',go,true);rerWait=false;if(['kontribute','rreth','datat'].includes(S.view))TF.renderView(false)},250);document.addEventListener('focusout',go,true)}}else TF.renderView(false)}TF.renderChrome()};
const flatK=docs=>{const out=[];K.raw={};for(const d of docs){const x=d.data();if(x&&Array.isArray(x.items)){K.raw[d.id]=x;x.items.forEach(it=>out.push({...it,_u:d.id}))}else out.push({...x,id:d.id})}return out};
const kHook=db=>{
  const sub=()=>{if(ownMode()){db.doc('kontribute/'+S.uid).onSnapshot(s=>{const x=s.exists?s.data():null;K.raw={[S.uid]:x||{items:[]}};K.list=((x&&x.items)||[]).map(it=>({...it,_u:S.uid}));K.ready=true;K.err.kontribute=false;rer()},()=>{K.ready=true;K.err.kontribute=true;rer()})}
    else db.collection('kontribute').onSnapshot(s=>{K.list=flatK(s.docs);K.ready=true;K.err.kontribute=false;rer()},()=>{K.ready=true;K.err.kontribute=true;rer()});
    /* interne Notizen und die Freigaben der Eindrücke (fbx_…): nur der Admin liest und schreibt */
    if(!window.TF_CLOUD&&S.canWrite)db.collection('knotiz').onSnapshot(s=>{const m={},x={};s.docs.forEach(d=>{const v=d.data()||{};if(d.id.startsWith('fbx_'))x[d.id.slice(4)]=v;else m[d.id]=v.note||''});K.notes=m;K.fbx=x;K.fbxOk=true;K.err.knotiz=false;zSync();rer()},()=>{K.err.knotiz=true;K.fbxOk=false})};
  if(window.TF_CLOUD||S.roleKnown)sub();else (S._roleWait=S._roleWait||[]).push(sub);
  db.collection('pershtypje').onSnapshot(s=>{K.fb=s.docs.map(d=>({...d.data(),id:d.id}));K.fbOk=true;K.err.pershtypje=false;zSync();rer()},()=>{K.err.pershtypje=true;rer()});
  /* freigegebene Eindrücke: alle lesen «zerat», nur der Admin schreibt; die Originale liest nur der Admin */
  db.collection('zerat').onSnapshot(s=>{K.z=s.docs.map(d=>({...d.data(),id:d.id}));K.zOk=true;zSync();if(['ballina','kontribute','rreth'].includes(S.view)&&!typing())TF.renderView(false)},()=>{K.zOk=true});
};
(window.TF_dbHooks=window.TF_dbHooks||[]).push(kHook);if(S.db)kHook(S.db);
/* für die Sicherung: was nicht geladen werden konnte, und nochmals laden */
/* offene Beiträge und Eindrücke ohne Entscheid: Zahl im Menü, nur für den Admin */
window.TF_Kopen=()=>{if(!isAdmin())return 0;const kp=K.list.filter(k=>k.st==='pending').length;const fp=window.TF_CLOUD?0:(K.fb||[]).filter(f=>String(f.text||'').trim()&&!K.fbx[f.id]).length;return kp+fp};
window.TF_Kstate=()=>({miss:['kontribute','pershtypje','knotiz'].filter(k=>K.err[k]&&(k!=='knotiz'||(!window.TF_CLOUD&&S.canWrite)))});
window.TF_Kreload=()=>{if(S.db)kHook(S.db)};
window.TF_K=()=>({list:K.list,fb:K.fb,notes:K.notes,fbx:K.fbx});window.TF_Kfbx=(id,x,quiet)=>fbxPut(id,x,quiet);window.TF_Ksend=d=>canSend()?putK('kontribute',d,true):Promise.resolve(false);window.TF_KviaWA=()=>viaWA()||!canSend();window.TF_Kdel=(col,id)=>delK(col,id);window.TF_Knote=async(id,v)=>{if(!v||(K.notes[id]||''))return 'skip';return (await setNote({id},v))?'ok':'fail'};window.TF_Kput=async(col,d,force)=>{if(!d||!d.id)return false;if(!force&&col==='kontribute'&&K.list.some(x=>x.id===d.id))return true;if(!force&&col==='pershtypje'&&K.fb.some(x=>x.id===d.id))return true;return putK(col,d,true)};
const isAdmin=()=>S.canWrite;const canSend=()=>!!S.db&&S.canContrib!==false;
/* «Nur ansehen» in der Haupt-App: senden geht über WhatsApp wie in der Familien-Version */
const viaWA=()=>!S.db||!!window.TF_OFFLINE||(!window.TF_CLOUD&&S.role==='view');
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const strip=d=>{const o={...d};delete o._u;return o};
async function putK(col,d,quiet){if(!S.db){TF.toast(t('offline'));return false}
  try{if(col==='kontribute'&&(d._u||ownMode())){const u=d._u||S.uid;const cur=K.raw[u]||{items:[]};const items=(cur.items||[]).filter(x=>x.id!==d.id);items.push(strip(d));items.sort((a,b)=>(a.t||0)-(b.t||0));
      await S.db.doc('kontribute/'+u).set({...cur,items,who:cur.who||d.who||'',t:Date.now()});K.raw[u]={...cur,items};return true}
    if(col==='pershtypje'&&ownMode())d={...d,id:S.uid};
    await S.db.doc(col+'/'+d.id).set(strip(d));return true}catch(e){if(!quiet)TF.toast(t('saveErr'),null,{err:1});return false}}
async function delK(col,id,quiet){if(!S.db)return false;
  try{const k=col==='kontribute'?K.list.find(x=>x.id===id):null;if(k&&k._u){const cur=K.raw[k._u]||{items:[]};const items=(cur.items||[]).filter(x=>x.id!==id);await S.db.doc('kontribute/'+k._u).set({...cur,items,t:Date.now()});K.raw[k._u]={...cur,items};return true}
    await S.db.doc(col+'/'+id).delete();return true}catch(e){if(!quiet)TF.toast(t('saveErr'),null,{err:1});return false}}
/* interne Notiz: online im Beitrag (nur der Admin liest ihn ganz), in der Haupt-App getrennt in knotiz */
const noteOf=k=>window.TF_CLOUD?(k.note||''):(K.notes[k.id]??(k._u?'':k.note||''));
async function setNote(k,v){if(window.TF_CLOUD||!S.db)return true;if((K.notes[k.id]||'')===v)return true;try{await S.db.doc('knotiz/'+k.id).set({note:v,t:Date.now()});K.notes[k.id]=v;return true}catch(e){return false}}
const byFull=()=>{const m=new Map();for(const p of S.P.values()){const k=norm(TF.fullName(p));if(!m.has(k))m.set(k,[]);m.get(k).push(p.id)}return m};
const SRC=['k_src_oral','k_src_doc','k_src_otto','k_src_other'];
const fmtD=ms=>{const d=new Date(ms);return `${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`};

/* ---------- Beitrag senden ---------- */
function contribForm(pre){
  const d=Object.assign({id:newId('k'),fam:D().root,n:'',ln:'',ft:'',fby:'',g:'',life:'a',dd:'',b:'',pl:'',res:'',mt:'',mby:'',sp:'',kids:'',src:'k_src_oral',nt:'',who:'',tel:'',st:'pending',note:'',t:0},pre||{});
  const names=[...S.P.values()].map(p=>TF.fullName(p));
  const fams=D().roots;
  const body=`<p class="muted">${esc(t('k_intro'))}</p>
  ${fams.length>1?`<label class="f"><span>${esc(t('k_fam'))}</span><select id="k_fam">${fams.map(r=>`<option value="${esc(r)}"${d.fam===r?' selected':''}>${esc(P(r).ln||P(r).n)}</option>`).join('')}</select></label>`:''}
  <div class="g2"><label class="f"><span>${esc(t('fName'))} *</span><input type="text" id="k_n" value="${esc(d.n)}" maxlength="60"></label><label class="f"><span>${esc(t('fLn'))} *</span><input type="text" id="k_ln" value="${esc(d.ln)}" maxlength="60"></label></div>
  <div class="g2"><label class="f"><span>${esc(t('k_father'))}</span><input type="text" id="k_ft" value="${esc(d.ft)}" list="k_names" maxlength="80" placeholder="${esc(t('k_fatherPh'))}"></label><label class="f"><span>${esc(t('k_fby'))}</span><input type="number" id="k_fby" value="${esc(d.fby)}" min="1700" max="2100" inputmode="numeric"></label></div>
  <datalist id="k_names">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  <div class="f" style="display:grid;gap:6px"><span class="muted" style="font-size:14px;font-weight:600">${esc(t('fGender'))}</span><div class="seg" id="k_g">${[['m','gM'],['f','gF'],['','gU']].map(([g,k])=>`<button type="button" data-g="${g}" class="${d.g===g?'on':''}">${esc(t(k))}</button>`).join('')}</div></div>
  <div class="f" style="display:grid;gap:6px"><span class="muted" style="font-size:14px;font-weight:600">${esc(t('k_life'))}</span><div class="seg" id="k_life">${[['a','f_alive'],['d','k_dead1']].map(([g,k])=>`<button type="button" data-l="${g}" class="${d.life===g?'on':''}">${esc(t(k))}</button>`).join('')}</div></div>
  <label class="f" id="k_ddw"${d.life==='d'?'':' hidden'}><span>${esc(t('fDd'))} / ${esc(t('fDy'))}</span><input type="text" id="k_dd" value="${esc(d.dd)}" maxlength="20" placeholder="2015"></label>
  <div class="g2"><label class="f"><span>${esc(t('k_birth'))}</span><input type="text" id="k_b" value="${esc(d.b)}" maxlength="20" placeholder="1990 / 15.03.1990"></label><label class="f"><span>${esc(t('fPlace'))}</span><input type="text" id="k_pl" value="${esc(d.pl)}" maxlength="60"></label></div>
  <label class="f"><span>${esc(t('fRes'))}</span><input type="text" id="k_res" value="${esc(d.res)}" maxlength="60"></label>
  <div class="g2"><label class="f"><span>${esc(t('k_mother'))}</span><input type="text" id="k_mt" value="${esc(d.mt)}" maxlength="80"></label><label class="f"><span>${esc(t('k_mby'))}</span><input type="number" id="k_mby" value="${esc(d.mby)}" min="1700" max="2100" inputmode="numeric"></label></div>
  <label class="f"><span>${esc(t('fSpouse'))}</span><input type="text" id="k_sp" value="${esc(d.sp)}" maxlength="80"></label>
  <label class="f"><span>${esc(t('k_kids'))}</span><input type="text" id="k_kids" value="${esc(d.kids)}" maxlength="300" placeholder="Ardit, Blerta"></label>
  <label class="f"><span>${esc(t('k_src'))}</span><select id="k_src">${SRC.map(k=>`<option value="${k}"${d.src===k?' selected':''}>${esc(t(k))}</option>`).join('')}</select></label>
  <label class="f"><span>${esc(t('k_notes'))}</span><textarea id="k_nt" maxlength="2000">${esc(d.nt)}</textarea></label>
  <div class="g2"><label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="k_who" value="${esc(d.who)}" maxlength="60"></label><label class="f"><span>${esc(t('fTel'))}</span><input type="text" id="k_tel" value="${esc(d.tel)}" maxlength="60"></label></div>`;
  const read=w=>{const v=id=>(w.querySelector('#'+id)||{}).value||'';Object.assign(d,{fam:v('k_fam')||d.fam,n:v('k_n').trim(),ln:v('k_ln').trim(),ft:v('k_ft').trim(),fby:v('k_fby'),dd:v('k_dd').trim(),b:v('k_b').trim(),pl:v('k_pl').trim(),res:v('k_res').trim(),mt:v('k_mt').trim(),mby:v('k_mby'),sp:v('k_sp').trim(),kids:v('k_kids').trim(),src:v('k_src'),nt:v('k_nt'),who:v('k_who').trim(),tel:v('k_tel').trim()})};
  const sig0=JSON.stringify(d);
  TF.dialog({title:t('k_send'),body,wide:true,guard:w=>{read(w);const x={...d};return JSON.stringify(x)!==sig0},actions:[{label:t('cancel'),kind:'line'},{label:t('k_review'),fn:w=>{read(w);if(!d.n||!d.ln){TF.toast(t('k_need'));return false}
      /* Datum schon beim Schicken prüfen */
      for(const [f,id] of [['b','k_b'],['dd','k_dd']]){if(d[f]&&TF.parseDate&&TF.parseDate(d[f])===null){const i=w.querySelector('#'+id);if(i){i.style.borderColor='var(--red)';i.focus()}TF.toast(L5('Kjo datë nuk lexohet. Shkruaj p.sh. 15.03.1990 ose vetëm vitin.','Dieses Datum ist nicht lesbar. Schreib z. B. 15.03.1990 oder nur das Jahr.','This date cannot be read. Write e.g. 15.03.1990 or just the year.','Cette date est illisible. Écrivez p. ex. 15.03.1990 ou seulement l’année.','Questa data non è leggibile. Scrivi ad es. 15.03.1990 o solo l’anno.'),null,{err:1});return false}
        if(d[f]&&TF.parseDate){const v=TF.parseDate(d[f]);if(v)d[f]=v.length===10?TF.showDate(v):v}}
      review(d);return true}}],
    onMount:w=>{w.querySelector('#k_g').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;d.g=b.dataset.g;w.querySelectorAll('#k_g button').forEach(x=>x.classList.toggle('on',x===b))};
      w.querySelector('#k_life').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;d.life=b.dataset.l;w.querySelectorAll('#k_life button').forEach(x=>x.classList.toggle('on',x===b));w.querySelector('#k_ddw').hidden=d.life!=='d'}}});
}
function factsOf(k){return [[t('k_father'),(k.ft||'')+(k.fby?' ('+k.fby+')':'')],[t('fGender'),k.g==='m'?t('gM'):k.g==='f'?t('gF'):''],[t('k_birth'),k.b],[t('fPlace'),k.pl],[t('fRes'),k.res],[t('k_mother'),(k.mt||'')+(k.mby?' ('+k.mby+')':'')],[t('fSpouse'),k.sp],[t('k_kids'),k.kids],[t('p_death'),k.life==='d'?(k.dd||L5('po, viti nuk dihet','ja, Jahr unbekannt','yes, year unknown','oui, année inconnue','sì, anno sconosciuto')):''],[t('k_src'),t(k.src)],[t('k_notes'),k.nt],[t('k_who'),[k.who,k.tel].filter(Boolean).join(' · ')]].filter(([,v])=>v&&String(v).trim())}
function review(d){
  const dup=dupes(d);
  TF.dialog({title:t('k_check'),body:`<div class="prev"><span class="av ${d.g==='f'?'f':d.g==='m'?'':'u'}" style="--s:52px">${esc((d.n[0]||'?').toUpperCase())}</span><span><b>${esc(d.n+' '+d.ln)}</b><small class="muted">${esc(d.ft?t('child_of',d.ft):'')}</small></span></div>
    <dl class="kv">${factsOf(d).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    ${dup.length?`<div class="banner" style="margin:0">${esc(t('k_dup'))}: ${dup.map(id=>esc(TF.fullName(P(id))+(P(id).by?' ('+P(id).by+')':''))).join(', ')}</div>`:''}`,
    actions:[{label:t('k_back'),kind:'line',fn:()=>{setTimeout(()=>contribForm(d),30);return true}},{label:t('k_submit'),fn:()=>{d.t=Date.now();d.st='pending';putK('kontribute',d).then(ok=>{if(ok){TF.confetti();TF.toast(t('k_thanks'))}else setTimeout(()=>review(d),40)});return true}}]});
}
function dupes(d){const n=norm(d.n),ln=norm(d.ln),f=norm((d.ft||'').split(/\s+/)[0]);
  return [...S.P.values()].filter(p=>norm(p.n)===n&&(norm(p.ln)===ln||(f&&P(p.p)&&norm(P(p.p).n)===f))).map(p=>p.id).slice(0,6)}
function fatherMatch(d){if(!d.ft)return '';const m=byFull().get(norm(d.ft));if(m&&m.length===1)return m[0];
  const f=norm(d.ft.split(/\s+/)[0]),ln=norm(d.ft.split(/\s+/).slice(1).join(' ')||d.ln);const c=[...S.P.values()].filter(p=>norm(p.n)===f&&(!ln||norm(p.ln)===ln));return c.length===1?c[0].id:''}

/* ---------- Seite Beiträge ---------- */
const kErrHTML=()=>`<div class="card pferr"><b>${esc(L5('Kontributet nuk u ngarkuan.','Die Beiträge konnten nicht geladen werden.','The contributions could not be loaded.','Les contributions n’ont pas pu être chargées.','Non è stato possibile caricare i contributi.'))}</b><div class="pferr-a"><button type="button" class="btn sm" data-kretry>${ico('refresh')}${esc(L5('Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova'))}</button></div></div>`;
document.addEventListener('click',e=>{if(e.target.closest('[data-kretry]')&&window.TF_Kreload){window.TF_Kreload();TF.toast(L5('Po ngarkohet …','Wird geladen …','Loading …','Chargement …','Caricamento …'))}});
/* Korrektur aus der Login-Version: nur diese Angabe beim richtigen Profil ändern, mit «Kthe» */
const fixShow=(f,x)=>f==='b'?(TF.showDate?TF.showDate(x):x):f==='g'?(x==='m'?t('gM'):x==='f'?t('gF'):x):f==='dec'||f==='alv'?(x?L5('po','ja','yes','oui','sì'):''):x;
/* «Kinder: Ersa Eron Erian» in der Bemerkung erkennen, auch ohne Komma */
const fixKidsTxt=nt=>{const m=String(nt||'').match(/(?:fëmijët|femijet|fëmijë|femije|kinder|children|enfants|figli)(?:\s+(?:e|von|of)\s+[^:·\n]{1,30})?\s*:\s*([^·\n]+)/i);return m?m[1].trim():''};
const fixCard=k=>{const p=P(k.pid);const ch=Object.entries(k.ch||{});const kt=p&&isAdmin()&&k.st==='pending'?fixKidsTxt(k.nt):'';const kn=kt&&TF.kidsPre?TF.kidsPre(p.id,kt,true):'';return `<div class="card kc" data-k="${esc(k.id)}"><div class="kc-h"><span class="av u">${ico('edit')}</span><div><b>${esc(L5('Korrigjim te ','Korrektur bei ','Correction for ','Correction pour ','Correzione per ')+(p?TF.fullName(p):(k.n||'?')))}</b><small class="muted">${esc((k.who||'?')+' · '+fmtD(k.t))}</small></div><span class="badge${k.st==='pending'?'':' ink'}">${esc(t('k_st_'+k.st))}</span></div>
  <ul class="fixl">${ch.map(([f,[a,b]])=>`<li><b>${esc(TF.fixLabel?TF.fixLabel(f):f)}:</b> ${esc(fixShow(f,a)||'–')} → <b>${esc(fixShow(f,b))}</b>${p&&String(TF.curVal?TF.curVal(p,f):'')!==String(a||'')&&String(TF.curVal?TF.curVal(p,f):'')!==String(b||'')?` <small class="dgwarn">${esc(L5('Në pemë tani: ','Im Baum jetzt: ','Now in the tree: ','Dans l’arbre : ','Ora nell’albero: ')+(fixShow(f,TF.curVal(p,f))||'–'))}</small>`:''}</li>`).join('')}</ul>
  ${k.nt?`<p style="white-space:pre-wrap;margin:6px 0"><b>${esc(L5('Shënim','Bemerkung','Remark','Remarque','Nota'))}:</b> ${esc(k.nt)}</p>`:''}${kn?`<button class="btn sm" data-kkids="${esc(p.id)}" data-kn="${esc(kn)}">${ico('plus')}${esc(L5('Shto fëmijët: ','Kinder eintragen: ','Add the children: ')+kn)}</button>`:''}${p?`<button class="btn line sm" data-open="${esc(p.id)}">${ico('arrow')}${esc(TF.fullName(p))}</button>`:`<p class="dgwarn">${esc(t('im_miss'))}</p>`}
  ${isAdmin()?`<label class="f"><span>${esc(L5('Shënim i brendshëm, vetëm për ty','Interne Notiz, nur für dich','Internal note, only for you','Note interne, seulement pour vous','Nota interna, solo per te'))}</span><textarea class="k_note" rows="2" style="min-height:56px">${esc(noteOf(k))}</textarea></label>
  <div class="ac" style="display:flex;gap:8px;flex-wrap:wrap">${k.st==='pending'&&p?`<button class="btn sm" data-ka="okfix">${ico('plus')}${esc(L5('Merr korrigjimin','Korrektur übernehmen','Accept correction','Accepter la correction','Accetta la correzione'))}</button><button class="btn line sm" data-ka="no">${esc(t('k_reject'))}</button>`:k.st!=='pending'?`<button class="btn line sm" data-ka="pending">${esc(t('k_reopen'))}</button>`:''}<button class="danger" data-ka="del">${ico('trash')}${esc(t('delBtn'))}</button></div>`:''}</div>`};
/* Kindernamen auch bei Nachrichten erkennen; Namen, die schon als Kind da sind, weglassen */
const msgKids=k=>{const p=k.pid&&P(k.pid);if(!p||!isAdmin()||k.st!=='pending')return '';const kt=fixKidsTxt(k.txt||k.nt);if(!kt)return '';const have=new Set((TF.kidsOf(p.id)||[]).map(x=>norm((P(x)||{}).n||'')));const rest=kt.split(/[,;]+|\s+(?:dhe|und|and)\s+/i).map(x=>x.trim()).filter(x=>x&&!have.has(norm(x))).join(', ');return rest&&TF.kidsPre?TF.kidsPre(p.id,rest,true):''};
const msgCard=k=>{const kn=msgKids(k);return `<div class="card kc" data-k="${esc(k.id)}"><div class="kc-h"><span class="av u">${ico('kontribute')}</span><div><b>${esc(L5('Mesazh nga ','Nachricht von ','Message from ','Message de ','Messaggio da ')+(k.who||k.n||'?'))}</b><small class="muted">${esc(fmtD(k.t))}</small></div><span class="badge${k.st==='pending'?'':' ink'}">${esc(k.st==='ok'?L5('E kryer','Erledigt','Done','Fait','Fatto'):t('k_st_'+k.st))}</span></div>
    <p style="white-space:pre-wrap;margin:10px 0">${esc(k.txt||k.nt||'')}</p>${kn?`<button class="btn sm" data-kkids="${esc(k.pid)}" data-kn="${esc(kn)}">${ico('plus')}${esc(L5('Shto fëmijët: ','Kinder eintragen: ','Add the children: ')+kn)}</button>`:''}${k.pid&&P(k.pid)?`<button class="btn line sm" data-open="${esc(k.pid)}">${ico('arrow')}${esc(TF.fullName(P(k.pid)))}</button>`:''}
    ${isAdmin()?`<label class="f"><span>${esc(L5('Shënim i brendshëm, vetëm për ty','Interne Notiz, nur für dich','Internal note, only for you','Note interne, seulement pour vous','Nota interna, solo per te'))}</span><textarea class="k_note" rows="2" style="min-height:56px">${esc(noteOf(k))}</textarea></label>
    <div class="ac" style="display:flex;gap:8px;flex-wrap:wrap">${k.st!=='ok'?`<button class="btn sm" data-ka="ok">${ico('plus')}${esc(L5('Shëno si të kryer','Als erledigt abhaken','Tick off as done','Marquer comme fait','Segna come fatto'))}</button>`:`<button class="btn line sm" data-ka="pending">${esc(t('k_reopen'))}</button>`}<button class="danger" data-ka="del">${ico('trash')}${esc(t('delBtn'))}</button></div>`:''}</div>`};
/* Liste für die Familiengruppe: was seit dem letzten Mal übernommen wurde, mit Dank an alle, die geholfen haben */
function grpList(){const done=new Set(TF.LS.get('grpDone',[]));const ok=K.list.filter(k=>k.st==='ok'&&!done.has(k.id));
  const nm=k=>{const p=P(k.pid||k.par);return k.kind==='fix'||k.kind==='msg'?(p?TF.fullName(p):(k.n||'')):(k.n+' '+(k.ln||'')).trim()};
  const who=k=>String(k.who||'').split(' · ')[0].trim();const helpers=[...new Set(ok.map(who).filter(Boolean))];
  /* Nachrichten sind keine Änderung im Baum: nur beim Dank, nicht in der Liste */const ch=ok.filter(k=>k.kind!=='msg');
  const lines=ch.map(k=>'• '+nm(k)+(k.kind==='bd'?' – u shtua ditëlindja':k.kind==='fix'?' – u korrigjua':' – u shtua')+(who(k)?' (falë '+who(k)+')':''));
  const link=window.TF_checkUrl||'';
  const txt=ok.length?['🌳 Trungu Familjar',!ch.length?'Faleminderit për mesazhet!':ch.length===1?'Faleminderit! Ky ndryshim u mor në pemë:':`Faleminderit të gjithëve! Këto ${ch.length} ndryshime u morën në pemë:`,...lines,'',helpers.length?'Faleminderit shumë: '+helpers.join(', ')+' ❤️':'','Ju lutem vazhdoni të kontrolloni familjen tuaj'+(link?': '+link:'.')].filter(x=>x!=='').join('\n'):'';
  TF.dialog({title:L5('Lista për grupin','Liste für die Gruppe','List for the group'),
    body:ok.length?`<p class="muted" style="margin:0 0 8px">${esc(L5(`${ok.length} të marra që nga hera e fundit. Teksti është në shqip.`,`${ok.length} übernommen seit dem letzten Mal. Der Text ist auf Albanisch.`,`${ok.length} accepted since last time. The text is in Albanian.`))}</p><textarea id="grp_t" rows="12" style="width:100%">${esc(txt)}</textarea>`:`<p>${esc(L5('Asgjë e re që nga hera e fundit.','Seit dem letzten Mal ist nichts Neues übernommen.','Nothing new accepted since last time.'))}</p>`,
    actions:ok.length?[{label:L5('Kopjo','Kopieren','Copy'),kind:'line',fn:()=>{const v=document.querySelector('#grp_t').value;navigator.clipboard?.writeText(v).then(()=>TF.toast(L5('U kopjua.','Kopiert.','Copied.'))).catch(()=>{});return false}},
      {label:L5('Dërgo në WhatsApp','Per WhatsApp senden','Send by WhatsApp'),kind:'line',fn:()=>{const v=document.querySelector('#grp_t').value;window.open('https://wa.me/?text='+encodeURIComponent(v),'_blank','noopener');return false}},
      {label:L5('E dërgova','Ist gesendet','Sent'),fn:()=>{TF.LS.set('grpDone',[...done,...ok.map(k=>k.id)].slice(-2000));TF.toast(L5('U shënua. Herën tjetër vijnë vetëm të rejat.','Notiert. Nächstes Mal kommen nur die neuen.','Noted. Next time only new ones.'))}}]:[{label:TF.t('ok')}]})}
TF.grpList=grpList;
TF.RV.kontribute=()=>{const g=TF.guard();if(g)return g;const tab=S.ktab||'pending';
  const pend=K.list.filter(k=>k.st==='pending').sort((a,b)=>b.t-a.t),ok=K.list.filter(k=>k.st==='ok').sort((a,b)=>b.t-a.t),no=K.list.filter(k=>k.st==='no').sort((a,b)=>b.t-a.t);
  const avg=K.fb.length?K.fb.reduce((a,f)=>a+(+f.stars||0),0)/K.fb.filter(f=>f.stars).length||0:0;
  const card=k=>{if(k.kind==='msg')return msgCard(k);if(k.kind==='fix')return fixCard(k);const isBd=k.kind==='bd';const fm=k.st==='ok'||isBd?'':fatherMatch(k);const dp=k.st==='ok'||isBd?[]:dupes(k);return `<div class="card kc" data-k="${esc(k.id)}"><div class="kc-h"><span class="av ${k.g==='f'?'f':k.g==='m'?'':'u'}">${esc((k.n[0]||'?').toUpperCase())}</span><div><b>${esc(k.n+' '+k.ln)}</b><small class="muted">${esc(fmtD(k.t))}${k.who?' · '+esc(k.who):''}</small></div>
      <span class="badge${k.st==='pending'?'':' ink'}">${esc(t('k_st_'+k.st))}</span></div>
    <dl class="kv">${factsOf(k).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
    ${isAdmin()?`${k.st==='ok'?'':isBd?`<div class="kc-an"><span class="badge ink">${esc(bdT())}: ${esc(P(k.pid)?TF.fullName(P(k.pid)):k.n)} · ${esc(k.b)}</span></div>`:`<div class="kc-an">${fm?`<span class="badge ink">${esc(t('k_parentFound'))}: ${esc(TF.fullName(P(fm)))}</span>`:k.ft?`<span class="badge">${esc(t('k_parentNo'))}</span>`:''}${dp.length?`<span class="badge">${esc(t('k_dup'))}: ${dp.map(id=>esc(TF.fullName(P(id)))).join(', ')}</span>`:`<span class="badge ink">${esc(t('k_nodup'))}</span>`}</div>`}
      ${k.kind==='msg'?'':`<label class="f"><span>${esc(L5('Përgjigje për personin','Antwort an die Person','Reply to the person','Réponse à la personne','Risposta alla persona'))} · ${esc(L5('e sheh ai/ajo','sieht sie oder er','they will see it','elle ou il la voit','la vedrà'))}</span><textarea class="k_reply" rows="2" style="min-height:56px">${esc(k.reply||'')}</textarea></label>`}
      <label class="f"><span>${esc(L5('Shënim i brendshëm, vetëm për ty','Interne Notiz, nur für dich','Internal note, only for you','Note interne, seulement pour vous','Nota interna, solo per te'))}</span><textarea class="k_note" rows="2" style="min-height:56px">${esc(noteOf(k))}</textarea></label>
      <div class="ac" style="display:flex;gap:8px;flex-wrap:wrap">${k.st!=='ok'?`<button class="btn sm" data-ka="ok">${ico('plus')}${esc(t('k_approve'))}</button>`:k.pid&&P(k.pid)?`<button class="btn line sm" data-open="${esc(k.pid)}">${ico('arrow')}${esc(TF.fullName(P(k.pid)))}</button>`:''}${k.st==='pending'?`<button class="btn line sm" data-ka="no">${esc(t('k_reject'))}</button>`:''}${k.st!=='pending'?`<button class="btn line sm" data-ka="pending">${esc(t('k_reopen'))}</button>`:''}<button class="danger" data-ka="del">${ico('trash')}${esc(t('delBtn'))}</button></div>`:''}</div>`};
  const list=tab==='pending'?pend:tab==='ok'?ok:tab==='no'?no:null;
  return `<div class="ph"><div><h1>${esc(t('nav_kontribute'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(t('k_text'))}</p></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${isAdmin()?`<button class="btn line" id="k_grp">${ico('chat')}${esc(L5('Lista për grupin','Liste für die Gruppe','List for the group'))}</button>`:''}${canSend()?`<button class="btn" id="k_new">${ico('kontribute')}${esc(t('k_send'))}</button><button class="btn line" id="f_new">${ico('star')}${esc(t('fb_send'))}</button>`:''}</div></div>
  
  ${isAdmin()?`<div class="seg scroll ktabs" style="margin-bottom:16px">${[['pending',pend.length],['ok',ok.length],['no',no.length],['fb',K.fb.length]].map(([k,n])=>`<button data-kt="${k}" class="${tab===k?'on':''}">${esc(t(k==='fb'?'fb_title':'k_tab_'+k))} · ${n}</button>`).join('')}</div>
    ${list?(list.length?`<div class="kgrid">${list.map(card).join('')}</div>`:K.err.kontribute?kErrHTML():`<div class="empty"><h3>${esc(t('k_empty'))}</h3></div>`):''}`
   :(window.TF_CLOUD?mineHTML():`<div class="card" style="margin-bottom:18px"><p>${esc(t('k_count',pend.length))}</p></div>`)}
  ${!isAdmin()||tab==='fb'?fbHTML(avg):''}`};
function fbHTML(avg){const st=n=>'★'.repeat(n)+'☆'.repeat(5-n);
  return `<section class="sec" style="margin-top:18px"><div class="sec-h"><div><h2>${esc(t('fb_title'))}</h2><p>${K.fb.length?esc(t('fb_avg',avg.toFixed(1),K.fb.length)):esc(t('fb_none'))}</p></div></div>
  <div class="kgrid">${K.fb.slice().sort((a,b)=>b.t-a.t).map(fbV).map(f=>`<div class="card"><div class="stars">${st(+f.stars||0)}</div><p style="white-space:pre-wrap;margin:8px 0">${esc(f.text)}</p><small class="muted">${esc(f.who||t('fb_anon'))} · ${esc(fmtD(f.t))}</small>${isAdmin()&&fbNew(f)?` <span class="badge qa-newb">${esc(L5('I ri','Neu','New'))}</span>`:''}${isAdmin()?` <button class="danger" data-fd="${esc(f.id)}" style="min-height:auto;margin-left:8px">${ico('trash')}</button>`:''}
    ${f.reply?`<div class="fbrep">${TF.av(S.meta.ownerMe||S.me||'',30)}<p>${esc(f.reply)}</p></div>`:''}
    ${isAdmin()?`<div class="fbact">${fbNew(f)?`<button class="btn sm" data-fread="${esc(f.id)}">✓ ${esc(L5('E lexova','Gelesen','Read'))}</button>`:''}${f.hold?`<span class="badge">${esc(L5('Mund të ketë emrin e një fëmije: të pret ty','Vielleicht mit Kindername: wartet auf dich','May contain a child’s name: waiting for you'))}</span>`:''}<span class="badge${f.pub&&f.ok?'':' ink'}">${esc(f.pub&&f.ok?L5('Shfaqet','Wird gezeigt','Shown','Affiché','Mostrato'):!f.ok?L5('Pa leje për t’u treguar','Ohne Erlaubnis zum Zeigen','No permission to show','Sans autorisation','Senza permesso'):L5('Nuk shfaqet','Nicht gezeigt','Not shown','Non affiché','Non mostrato'))}</span><button class="btn line sm" data-fr="${esc(f.id)}">${ico('chat')}${esc(f.reply?L5('Ndrysho përgjigjen','Antwort ändern','Edit reply','Modifier la réponse','Modifica risposta'):L5('Përgjigju','Antworten','Reply','Répondre','Rispondi'))}</button>${!f.ok?`<a class="btn wa sm" href="https://wa.me/?text=${encodeURIComponent(L5(`Përshëndetje${f.who?' '+f.who.split(/\s+/)[0]:''}! Faleminderit për përshtypjen tënde për Trungu Familjar. A mund ta tregoj në faqen kryesore, vetëm me emrin tënd?`,`Hallo${f.who?' '+f.who.split(/\s+/)[0]:''}! Danke für deinen Eindruck zu Trungu Familjar. Darf ich ihn auf der Startseite zeigen, nur mit deinem Vornamen?`,`Hello${f.who?' '+f.who.split(/\s+/)[0]:''}! Thank you for your feedback on Trungu Familjar. May I show it on the start page, with your first name only?`,`Bonjour${f.who?' '+f.who.split(/\s+/)[0]:''} ! Merci pour ton avis sur Trungu Familjar. Puis-je l’afficher sur la page d’accueil, avec ton prénom seulement ?`,`Ciao${f.who?' '+f.who.split(/\s+/)[0]:''}! Grazie per il tuo parere su Trungu Familjar. Posso mostrarlo nella pagina iniziale, solo con il tuo nome?`))}" target="_blank" rel="noopener">${ico('chat')}${esc(L5('Kërko lejen','Um Erlaubnis bitten','Ask for permission','Demander l’accord','Chiedi il permesso'))}</a>`:''}${f.ok?(f.pub?`<button class="btn line sm" data-fp="${esc(f.id)}" data-v="0">${esc(L5('Mos e trego','Nicht zeigen','Do not show','Ne pas afficher','Non mostrare'))}</button>`:`<button class="btn sm" data-fp="${esc(f.id)}" data-v="1">${ico('star')}${esc(L5('Trego','Zeigen','Show','Afficher','Mostra'))}</button>`):''}${f.reply?`<a class="btn wa sm" href="https://wa.me/?text=${encodeURIComponent((f.who?f.who.split(/\s+/)[0]+', ':'')+f.reply)}" target="_blank" rel="noopener">${ico('dergo')}${esc(L5('Dërgo në WhatsApp','In WhatsApp schicken','Send in WhatsApp','Envoyer sur WhatsApp','Invia su WhatsApp'))}</a>`:''}</div>`:''}</div>`).join('')}</div></section>`}
function fbForm(pre){pre=pre||{};let stars=pre.stars||5;const adm=String((S.meta&&S.meta.author)||'').trim().split(/\s+/)[0]||'Admin';
  const errBox=(w,m)=>{const e=w.querySelector('#fb_err');if(e){e.textContent=m;e.hidden=!m;if(m)e.scrollIntoView({block:'nearest'})}};
  TF.dialog({title:t('fb_send'),guard:w=>!!(w.querySelector('#fb_tx')||{}).value?.trim(),body:`<div class="stars big" id="fb_st">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}">★</button>`).join('')}</div>
  <label class="f"><span>${esc(t('fb_text'))} *</span><textarea id="fb_tx" maxlength="1500">${esc(pre.tx||'')}</textarea></label>${window.TF_CHECK?who3HTML('fw'):`<label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="fb_who" maxlength="60" value="${esc(pre.who??TF.LS.get('sender',''))}"></label>`}
  <fieldset class="fbvis"><legend>${esc(L5('Kush mund ta shohë?','Wer darf es sehen?','Who may see it?'))} *</legend>
    <label class="ck"><input type="radio" name="fb_vis" value="all"${pre.vis==='all'?' checked':''}> <span><b>${esc(L5('Të gjithë','Alle','Everyone'))}</b><small>${esc(L5('Shfaqet në faqen kryesore, vetëm me emrin.','Steht auf der Startseite, nur mit Vornamen.','Shown on the start page, first name only.'))}</small></span></label>
    <label class="ck"><input type="radio" name="fb_vis" value="adm"${pre.vis==='adm'?' checked':''}> <span><b>${esc(L5('Vetëm për '+adm,'Nur für '+adm,'Only for '+adm))}</b><small>${esc(L5('Askush tjetër nuk e sheh.','Sonst sieht es niemand.','Nobody else sees it.'))}</small></span></label></fieldset>
  <p class="pferr" id="fb_err" hidden></p>`,
  actions:[{label:t('cancel'),kind:'line'},{label:t('k_submit'),fn:w=>{const tx=w.querySelector('#fb_tx').value.trim();if(!tx){const a=w.querySelector('#fb_tx');a.style.borderColor='var(--red)';a.focus();errBox(w,L5('Shkruaj mendimin tënd.','Bitte schreib deine Meinung.','Please write your feedback.'));return false}
    const vis=(w.querySelector('input[name=fb_vis]:checked')||{}).value;if(!vis){errBox(w,L5('Zgjidh kush mund ta shohë.','Bitte wähle, wer es sehen darf.','Please choose who may see it.'));return false}
    let who;if(window.TF_CHECK){const r=who3Get(w,'fw');if(r.err){errBox(w,r.err);return false}who=r.str}else{who=w.querySelector('#fb_who').value.trim();if(who)TF.LS.set('sender',who)}const okP=vis==='all';
    if(viaWA()&&TF.waSendCode){const st=stars;setTimeout(()=>TF.waSendCode({k:'fb',from:who,stars:st,txt:tx,ok:okP?1:0},[`${'★'.repeat(st)}${'☆'.repeat(5-st)}`,tx,...(who?['— '+who]:[]),okP?'✓ '+L5('Mund të tregohet','Darf gezeigt werden','May be shown'):'🔒 '+L5('Vetëm për '+adm,'Nur für '+adm,'Only for '+adm)],'PËRSHTYPJE',u=>{TF.confetti();if(TF.waThanks)TF.waThanks(u)}),60);return true}
    if(viaWA()){const msg=`📋 TRUNGU FAMILJAR – PËRSHTYPJE\n${'★'.repeat(stars)}${'☆'.repeat(5-stars)}\n${tx}${who?'\n— '+who:''}`;const href='https://wa.me/'+String(S.meta.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(msg);
      setTimeout(()=>TF.dialog({title:t('fb_send'),body:`<p class="muted" style="margin:0 0 14px">${esc(t('fb_wa'))}</p><a class="btn" style="width:100%;justify-content:center" href="${esc(href)}" target="_blank" rel="noopener">${ico('chat')}WhatsApp</a>`,actions:[{label:t('close')||'OK',kind:'line'}]}),60);return true}
    const btn=w.querySelector('.df .btn:not(.line)');if(btn)btn.disabled=true;errBox(w,'');
    putK('pershtypje',{id:newId('f'),stars,text:tx,who,ok:okP,t:Date.now()}).then(ok=>{if(btn)btn.disabled=false;if(ok){TF.closeDlg();TF.confetti();TF.toast(t('k_thanks'))}else errBox(w,L5('Nuk u ruajt. Teksti yt është ende këtu, provo përsëri.','Nicht gespeichert. Dein Text ist noch da, versuch es nochmals.','Not saved. Your text is still here, please try again.'))});return false}}],
  onMount:w=>{const paint=()=>w.querySelectorAll('#fb_st button').forEach(b=>b.classList.toggle('on',+b.dataset.s<=stars));paint();w.querySelector('#fb_st').onclick=e=>{const b=e.target.closest('[data-s]');if(b){stars=+b.dataset.s;paint()}};w.querySelectorAll('input[name=fb_vis]').forEach(r=>r.onchange=()=>errBox(w,''))}})}
/* Eindrücke zeigen und beantworten: nur mit Erlaubnis, nur Vorname und Monat, nie Telefonnummer.
   In der Haupt-App stehen Freigabe und Antwort getrennt in knotiz/fbx_<id> (nur der Admin), damit niemand sie selbst setzt.
   Ändert die Person danach Text, Sterne oder Namen, gilt die Freigabe nicht mehr. */
const fbSig=f=>{const s=(+f.stars||0)+'|'+norm(String(f.text||''))+'|'+norm(String(f.who||''));let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+s.length};
const fbV=f=>{if(!f||window.TF_CLOUD||window.TF_OFFLINE)return f;const x=K.fbx[f.id];const o={...f,pub:false,reply:'',replyT:0};if(x){o.reply=x.reply||'';o.replyT=x.replyT||0;o.pub=!!x.pub&&x.sig===fbSig(f)}return o};
TF.fbView=fbV;
async function fbxPut(id,x,quiet){if(!S.db)return false;try{await S.db.doc('knotiz/fbx_'+id).set({pub:!!x.pub,reply:String(x.reply||''),replyT:+x.replyT||0,sig:String(x.sig||''),t:Date.now()});K.fbx[id]={...x};return true}catch(e){if(!quiet)TF.toast(t('saveErr'),null,{err:1});return false}}
const pubNote=()=>window.TF_CLOUD?'':' '+L5('Në lidhjen publike ndryshon vetëm kur krijohet sërish versioni i familjes.','Im öffentlichen Link ändert es sich erst, wenn die Familien-Version neu erzeugt ist.','In the public link it only changes once the family version is created again.','Dans le lien public, cela ne change qu’après avoir recréé la version famille.','Nel link pubblico cambia solo quando la versione per la famiglia viene ricreata.');
const fbNew=f=>window.TF_CLOUD?!f.seen:!K.fbx[f.id];window.TF_KfbRead=id=>{const f=K.fb.find(x=>x.id===id);if(f&&fbNew(f))return fbSave(f,window.TF_CLOUD?{seen:1}:{})};
const fbSave=async(f,ch,note)=>{f=K.fb.find(x=>x.id===f.id)||f;
  if(window.TF_CLOUD){const before={...f};const nf={...f,...ch};if(await putK('pershtypje',nf)){const i=K.fb.findIndex(x=>x.id===f.id);if(i>=0)K.fb[i]=nf;TF.renderView(false);TF.toast(t('saved')+(note||''),async()=>{if(await putK('pershtypje',before)){const j=K.fb.findIndex(x=>x.id===f.id);if(j>=0)K.fb[j]=before;TF.renderView(false)}});return true}return false}
  const cur=fbV(f);const before=K.fbx[f.id]?{...K.fbx[f.id]}:null;const nx={pub:cur.pub,reply:cur.reply,replyT:cur.replyT,...ch,sig:fbSig(f)};
  if(await fbxPut(f.id,nx)){zSync();TF.renderView(false);TF.toast(t('saved')+(note||''),async()=>{if(before?await fbxPut(f.id,before):await fbxPut(f.id,{pub:false,reply:'',replyT:0,sig:''})){zSync();TF.renderView(false)}});return true}return false};
function fbReply(id){const f=K.fb.find(x=>x.id===id);if(!f)return;TF.dialog({title:L5('Përgjigju','Antworten','Reply','Répondre','Rispondi'),body:`<div class="card" style="margin:0 0 12px;padding:12px"><div class="stars">${'★'.repeat(+f.stars||0)}</div><p style="white-space:pre-wrap;margin:6px 0 0">${esc(f.text)}</p></div><label class="f"><span>${esc(L5('Përgjigja jote','Deine Antwort','Your reply','Votre réponse','La tua risposta'))}</span><textarea id="fr_tx" maxlength="800" rows="4">${esc(fbV(f).reply||'')}</textarea></label><p class="pferr" id="fr_err" hidden></p><p class="muted" style="font-size:14px">${esc(L5('Përgjigja shfaqet vetëm kur e tregon përshtypjen.','Die Antwort ist nur zu sehen, wenn du den Eindruck zeigst.','The reply is only visible when you show the feedback.','La réponse n’est visible que si vous affichez l’avis.','La risposta si vede solo se mostri il parere.'))}</p>`,
  guard:w=>(w.querySelector('#fr_tx').value||'').trim()!==(fbV(f).reply||''),actions:[{label:t('cancel'),kind:'line'},{label:t('save'),fn:w=>{const r=(w.querySelector('#fr_tx').value||'').trim();const er=w.querySelector('#fr_err');
    const go=async()=>{const b=[...w.querySelectorAll('.df .btn')].pop();if(b)b.disabled=true;const ok=await fbSave(f,{reply:r,replyT:r?Date.now():0});if(b)b.disabled=false;
      if(ok)TF.closeDlg();else if(er){er.textContent=L5('Nuk u ruajt. Teksti yt është ende këtu, provo përsëri.','Nicht gespeichert. Dein Text ist noch da, versuch es nochmals.','Not saved. Your text is still here, try again.','Non enregistré. Votre texte est toujours là, réessayez.','Non salvato. Il tuo testo è ancora qui, riprova.');er.hidden=false}};
    if(fbV(f).pub&&kidHits(r).length){kidWarn(()=>go());return false}go();return false}}]})}
/* Namen von Kindern (gleiche Regel wie in der Familien-Version, mit Schätzung über die Eltern); auch mit Endung */
const kidNames=()=>{const s=new Set();const isK=TF.isKidPub||TF.isMinor;for(const p of S.P.values())if(!p.hid&&p.n&&p.n!=='Fëmijë'&&isK(p))s.add(TF.norm(p.n));return s};
const kidHits=txt=>{const ks=[...kidNames()];return String(txt||'').split(/[^\p{L}]+/u).map(w=>TF.norm(w)).filter(w=>w.length>2&&ks.some(k=>w===k||(k.length>=4&&w.startsWith(k)&&w.length<=k.length+4)||(k.length>=4&&/[aëe]$/.test(k)&&w.startsWith(k.slice(0,-1))&&w.length<=k.length+4)))};
const kidWarn=go=>TF.dialog({title:L5('Kujdes: emër fëmije','Achtung: Name eines Kindes','Careful: a child’s name','Attention : prénom d’un enfant','Attenzione: nome di un bambino'),stack:true,body:`<p>${esc(L5('Në tekst mund të jetë emri i një fëmije nën 18 vjeç. Nëse po, mos e trego, ose kërkoji shkruesit ta heqë emrin.','Im Text steht vielleicht der Name eines Kindes unter 18. Wenn ja, nicht zeigen, oder die Person bitten, den Namen wegzulassen.','The text may contain the name of a child under 18. If so, do not show it, or ask the writer to leave the name out.','Le texte contient peut-être le prénom d’un enfant de moins de 18 ans. Si oui, ne l’affichez pas ou demandez de retirer le prénom.','Il testo potrebbe contenere il nome di un minore. In tal caso non mostrarlo, o chiedi di togliere il nome.'))}</p>`,
  actions:[{label:t('cancel'),kind:'line'},{label:L5('Trego gjithsesi','Trotzdem zeigen','Show anyway','Afficher quand même','Mostra comunque'),fn:()=>{go();return true}}]});
function fbPub(id,on){const f0=K.fb.find(x=>x.id===id);if(!f0)return;const f=fbV(f0);if(!on){fbSave(f0,{pub:false},pubNote());return}if(!f.ok){TF.toast(L5('Pa lejen e shkruesit nuk tregohet.','Ohne Erlaubnis der Person wird nichts gezeigt.','Not shown without the writer’s permission.','Rien n’est affiché sans l’accord de la personne.','Senza il permesso della persona non si mostra.'),null,{err:1});return}
  if(kidHits(f.text+' '+(f.reply||'')).length){kidWarn(()=>fbSave(f0,{pub:true},pubNote()));return}
  fbSave(f0,{pub:true},pubNote())}
const fbPublic=()=>(isAdmin()?(K.fb||[]).map(fbV).filter(f=>f.pub&&f.ok):(K.z||[])).filter(f=>String(f.text||'').trim()).sort((a,b)=>(b.t||0)-(a.t||0));
const zDoc=f=>({stars:+f.stars||0,text:String(f.text||''),who:String(f.who||'').trim().split(/\s+/)[0]||'',t:f.t||0,reply:f.reply||'',replyT:f.replyT||0});
let zBusy=false,zAgain=false;
async function zSync(){if(!isAdmin()||window.TF_CLOUD||window.TF_OFFLINE||!K.zOk||!K.fbOk||!K.fbxOk||!S.db)return;if(zBusy){zAgain=true;return}zBusy=true;try{
  const want=new Map((K.fb||[]).map(fbV).filter(f=>f.pub&&f.ok&&String(f.text||'').trim()).map(f=>[f.id,zDoc(f)]));
  for(const [id,d] of want){const z=(K.z||[]).find(x=>x.id===id);if(!z||JSON.stringify(zDoc(z))!==JSON.stringify(d))await putK('zerat',{id,...d},true)}
  for(const z of (K.z||[]))if(!want.has(z.id))await delK('zerat',z.id,true)}finally{zBusy=false;if(zAgain){zAgain=false;setTimeout(zSync,300)}}}
const monthTxt=ts=>{const d=new Date(ts);if(isNaN(d))return '';const m=t('months');return (Array.isArray(m)?m[d.getMonth()]:'')+' '+d.getFullYear()};
const fbCard=f=>`<div class="card zcard"><div class="stars">${'★'.repeat(+f.stars||0)}${'☆'.repeat(5-(+f.stars||0))}</div><p class="ztx">${esc(f.text)}</p><small class="muted">— ${esc(String(f.who||'').trim().split(/\s+/)[0]||t('fb_anon'))}${f.t?' · '+esc(monthTxt(f.t)):''}</small>${f.reply?`<div class="fbrep">${TF.av(S.meta.ownerMe||'',30)}<p><b>${esc(((TF.P(S.meta.ownerMe)||{}).n)||'')}</b> ${esc(f.reply)}</p></div>`:''}</div>`;
TF.zeratHTML=()=>{const a=fbPublic();if(!a.length)return '';return `<section class="sec zerat"><div class="sec-h"><div><h2>${esc(L5('Zërat e familjes','Stimmen der Familie','Voices of the family','Voix de la famille','Voci della famiglia'))}</h2></div>${a.length>3?`<button class="btn line sm" id="z_all">${esc(L5('Shiko të gjitha','Alle ansehen','See all','Tout voir','Vedi tutte'))} · ${a.length}</button>`:''}</div><div class="kgrid">${a.slice(0,3).map(fbCard).join('')}</div></section>`};
TF.zeratAll=()=>{const a=fbPublic();TF.dialog({title:L5('Zërat e familjes','Stimmen der Familie','Voices of the family','Voix de la famille','Voci della famiglia'),wide:true,body:`<div class="kgrid">${a.map(fbCard).join('')}</div>`,actions:[{label:t('close')}]})};
TF.RV.kontribute_after=v=>{
  v.querySelector('#k_grp')?.addEventListener('click',grpList);
  v.querySelector('#k_new')?.addEventListener('click',()=>contribForm());v.querySelector('#f_new')?.addEventListener('click',fbForm);
  v.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{S.ktab=b.dataset.kt;TF.renderView(false)});
  v.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>fbReply(b.dataset.fr));v.querySelectorAll('[data-fp]').forEach(b=>b.onclick=()=>fbPub(b.dataset.fp,b.dataset.v==='1'));
  v.querySelectorAll('[data-fread]').forEach(b=>b.onclick=()=>{const f=K.fb.find(x=>x.id===b.dataset.fread);if(f)fbSave(f,window.TF_CLOUD?{seen:1}:{})});
  v.querySelectorAll('[data-fd]').forEach(b=>b.onclick=async()=>{const f=K.fb.find(x=>x.id===b.dataset.fd);if(await delK('pershtypje',f.id))TF.toast(t('deleted',''),async()=>{await putK('pershtypje',f)})});
  v.querySelectorAll('.kc').forEach(c=>{const k=K.list.find(x=>x.id===c.dataset.k);if(!k)return;
    /* Notiz und Antwort werden beim Verlassen des Feldes und zusammen mit jedem Entscheid gespeichert */
    const vals=()=>({reply:(c.querySelector('.k_reply')||{}).value??(k.reply||''),note:(c.querySelector('.k_note')||{}).value??noteOf(k)});
    const withVals=x=>{const v=vals();const o={...x,reply:v.reply};if(window.TF_CLOUD||!k._u)o.note=window.TF_CLOUD?v.note:(k._u?'':v.note);return o};
    const saveVals=async()=>{const v=vals();const ok1=await setNote(k,v.note);if(window.TF_CLOUD||(!k._u&&v.note!==(k.note||''))||v.reply!==(k.reply||''))return (await putK('kontribute',withVals(k)))&&ok1;return ok1};
    c.querySelectorAll('.k_note,.k_reply').forEach(x=>x.addEventListener('change',saveVals));
    c.querySelectorAll('[data-kkids]').forEach(b=>b.onclick=()=>TF.multiAdd&&TF.multiAdd(b.dataset.kkids,{pre:b.dataset.kn}));
    c.querySelectorAll('[data-ka]').forEach(b=>b.onclick=async()=>{const a=b.dataset.ka;if(b.disabled)return;b.disabled=true;try{
      if(a==='del'){if(await delK('kontribute',k.id))TF.toast(t('deleted',k.n),()=>putK('kontribute',k));return}
      if(a==='no'||a==='pending'){await setNote(k,vals().note);if(await putK('kontribute',withVals({...k,st:a})))TF.toast(t('saved'),()=>putK('kontribute',k));return}
      if(a==='okfix'&&k.kind==='fix'){const p=P(k.pid);if(!p||!TF.fixApply)return;let q={...p};for(const [f,[,v]] of Object.entries(k.ch||{}))q=TF.fixApply(q,f,v);const prev={...p};
        if(await TF.put(q)){await setNote(k,vals().note);await putK('kontribute',withVals({...k,st:'ok'}));TF.refresh();TF.toast(L5('Korrigjimi u mor','Korrektur übernommen','Correction accepted','Correction acceptée','Correzione accettata'),()=>TF.undoAll([()=>TF.put(prev),()=>putK('kontribute',k)]))}return}
      if(a==='ok'&&k.kind==='msg'){await setNote(k,vals().note);if(await putK('kontribute',withVals({...k,st:'ok'})))TF.toast(L5('U shënua si e kryer','Als erledigt markiert','Marked as done','Marqué comme fait','Segnato come fatto'),()=>putK('kontribute',k));return}
      if(a==='ok'&&k.kind==='bd'){const p=P(k.pid);const iso=TF.parseDate?TF.parseDate(k.b):'';if(!p)return;
        if(!iso||iso.length!==10){TF.toast(L5(`Data «${k.b}» nuk lexohet. Hape personin dhe shkruaje vetë.`,`Das Datum «${k.b}» ist nicht lesbar. Öffne die Person und trag es selbst ein.`,`The date «${k.b}» cannot be read. Open the person and enter it yourself.`,`La date « ${k.b} » est illisible. Ouvrez la personne et saisissez-la vous-même.`,`La data «${k.b}» non è leggibile. Apri la persona e inseriscila tu.`),null,{err:1});return}
        const apply=async()=>{const prev={...P(p.id)};if(await TF.put({...prev,bd:iso,by:iso.slice(0,4)})){await setNote(k,vals().note);await putK('kontribute',withVals({...k,st:'ok'}));TF.refresh();TF.toast(t('saved'),()=>TF.undoAll([()=>TF.put(prev),()=>putK('kontribute',k)]))}};
        /* schon ein anderes Datum da: beide zeigen und wählen lassen */
        if(p.bd&&p.bd!==iso){TF.dialog({title:TF.fullName(p),body:`<p>${esc(L5('Ky person ka tashmë një datë tjetër. Cilën ta mbaj?','Diese Person hat schon ein anderes Datum. Welches soll bleiben?','This person already has another date. Which one should stay?','Cette personne a déjà une autre date. Laquelle garder ?','Questa persona ha già un’altra data. Quale tenere?'))}</p>`,stack:true,
          actions:[{label:L5('Mbaj','Behalten','Keep','Garder','Tieni')+': '+(TF.showDate?TF.showDate(p.bd):p.bd),kind:'line',fn:()=>{setNote(k,vals().note);putK('kontribute',withVals({...k,st:'no'}));return true}},{label:L5('Merr të renë','Neues nehmen','Take the new one','Prendre la nouvelle','Prendi la nuova')+': '+(TF.showDate?TF.showDate(iso):iso),fn:()=>{apply();return true}}]});return}
        await apply();return}
      if(a==='ok'){const fm=fatherMatch(k);const bIso=TF.parseDate?TF.parseDate(k.b):'';const yb=bIso?bIso.slice(0,4):((String(k.b||'').match(/(1[5-9]\d{2}|20\d{2})/)||[])[1]||'');const dIso=k.life==='d'&&TF.parseDate?TF.parseDate(k.dd):'';
        const bRaw=k.b&&!bIso?L5('Data e dërguar','Geschicktes Datum','Date sent','Date envoyée','Data inviata')+': '+k.b:'';
        const go=parent=>{TF.personForm({parent,title:t('k_approve'),draft:{n:k.n,ln:k.ln||(parent&&TF.kidLn&&P(parent)?TF.kidLn(P(parent)):''),g:k.g,by:yb,bd:bIso&&bIso.length===10?bIso:'',pl:k.pl,res:k.res,mt:k.mt||'',sp:k.sp,tel:'',ft:parent?(P(parent)&&P(parent).g==='f'&&TF.fatherOfKid?TF.fatherOfKid(P(parent)):''):(k.ft||''),
            dy:k.life==='d'?(dIso?dIso.slice(0,4):((String(k.dd||'').match(/(1[5-9]\d{2}|20\d{2})/)||[])[1]||'')):'',dd:dIso&&dIso.length===10?dIso:'',nt:'',src:'kontribut'},info:[bRaw,k.nt,k.kids?t('k_kids')+': '+k.kids:'',t('k_src')+': '+t(k.src)+(k.who?' · '+k.who:'')+(k.tel?' · '+k.tel:'')].filter(Boolean).join('\n'),
            onSaved:async p=>{await setNote(k,vals().note);await putK('kontribute',withVals({...k,st:'ok',pid:p.id}))}})};
        if(fm)go(fm);else TF.pickPerson({title:t('k_pickParent'),none:t('fNoParent'),onPick:go})}}finally{setTimeout(()=>{b.disabled=false},400)}})});
};

/* ---------- Neuigkeiten, Geburtstag senden, Korrekturen mit einem Klick ---------- */
const L5=TF.L5;
if(S.seenPrev==null){S.seenPrev=+TF.LS.get('seen',0)||0;TF.LS.set('seen',Date.now())}
const guestView=()=>window.TF_dlMode==='none';
function newsHTML(){if(guestView())return '';const since=S.seenPrev||Date.now()-30*864e5;const all=[...S.P.values()];
  const nw=all.filter(p=>p.c&&p.c>since).sort((a,b)=>b.c-a.c);const ch=all.filter(p=>p.t&&p.t>since&&!(p.c&&p.c>since)).length;
  const bdw=(TF.upcoming?TF.upcoming():[]).filter(e=>e.k==='b'&&!e.sp&&e.days<=7&&P(e.id)&&TF.alive(P(e.id)));
  const d=new Date(since);const ds=`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`;
  const sub=S.seenPrev?L5(`Që nga vizita jote e fundit më ${ds}`,`Seit deinem letzten Besuch am ${ds}`,`Since your last visit on ${ds}`,`Depuis votre dernière visite le ${ds}`,`Dalla tua ultima visita del ${ds}`):L5('Në 30 ditët e fundit','In den letzten 30 Tagen','In the last 30 days','Ces 30 derniers jours','Negli ultimi 30 giorni');
  const one=(n,a,b)=>n===1?a:b;
  const tiles=[[nw.length,one(nw.length,L5('anëtar i ri','neue Person','new member','nouveau membre','nuovo membro'),L5('anëtarë të rinj','neue Personen','new members','nouveaux membres','nuovi membri'))],[ch,one(ch,L5('ndryshim','Änderung','change','modification','modifica'),L5('ndryshime','Änderungen','changes','modifications','modifiche'))],
    /* in der Familien-Version kennt die App die Geburtstage nicht (ganze Daten fehlen absichtlich) */
    ...(window.TF_OFFLINE||window.TF_dlMode==='none'?[]:[[bdw.length,one(bdw.length,L5('ditëlindje këtë javë','Geburtstag diese Woche','birthday this week','anniversaire cette semaine','compleanno questa settimana'),L5('ditëlindje këtë javë','Geburtstage diese Woche','birthdays this week','anniversaires cette semaine','compleanni questa settimana'))]])];
  const rows=[...nw.filter(p=>!p.hid).slice(0,5).map(p=>`<button class="prow" data-open="${esc(p.id)}">${TF.av(p.id)}<span class="tx"><b>${esc(TF.fullName(p))}</b><small>${esc(TF.childPhrase(p.id)||L5('i ri në pemë','neu im Baum','new in the tree','nouveau dans l\'arbre','nuovo nell\'albero'))}</small></span></button>`),
    ...bdw.map(e=>`<button class="prow" data-open="${esc(e.id)}">${TF.av(e.id)}<span class="tx"><b>${esc(TF.fullName(P(e.id)))}</b><small>${esc(TF.whenTxt(e.days))} · ${esc(TF.evTxt(e))}</small></span></button>`),
    /* «Ndryshimet e fundit» gehört jetzt hierher: geänderte Personen */
    ...all.filter(p=>!p.hid&&p.t&&p.t>since&&!(p.c&&p.c>since)).sort((a,b)=>b.t-a.t).slice(0,12).map(p=>`<button class="prow" data-open="${esc(p.id)}">${TF.av(p.id)}<span class="tx"><b>${esc(TF.fullName(p))}</b><small>${esc(L5('u ndryshua','geändert','changed','modifié','modificato'))} · ${esc(fmtD(p.t))}</small></span></button>`)];
  const first=rows.slice(0,3),rest=rows.slice(3);
  return `<section class="sec news"><div class="sec-h"><div><h2>${esc(L5('Çfarë ka të re','Was ist neu','What\'s new','Quoi de neuf','Novità'))}</h2><p>${esc(sub)}</p></div></div>
    <div class="kpis nw-t">${tiles.map(([n,l])=>`<div class="kpi"><div class="v num" data-count="${n}">${n}</div><div class="l">${esc(l)}</div></div>`).join('')}</div>
    ${rows.length?`<div class="plist" style="margin-top:12px">${first.join('')}${rest.length?`<div class="nw-x" hidden>${rest.join('')}</div><button type="button" class="btn line sm nw-all" data-nwall>${esc(L5(`Shfaq të gjitha (${rows.length})`,`Alle zeigen (${rows.length})`,`Show all (${rows.length})`,`Tout afficher (${rows.length})`,`Mostra tutti (${rows.length})`))}</button>`:''}</div>`:`<p class="muted" style="margin-top:10px">${esc(L5('Asgjë e re këtë herë.','Diesmal nichts Neues.','Nothing new this time.','Rien de nouveau cette fois.','Niente di nuovo questa volta.'))}</p>`}</section>`}
const bdT=()=>L5('Dërgo ditëlindjen','Geburtstag senden','Send a birthday','Envoyer un anniversaire','Invia un compleanno');
function bdHTML(){if(guestView())return '';const miss=[...S.P.values()].filter(p=>TF.alive(p)&&!p.bd&&!p.bdk&&!p.hid).length;if(!miss)return '';
  return `<section class="sec"><div class="card bdcard"><div><h3>${esc(bdT())}</h3><p class="muted">${esc(L5(`${miss} anëtarë nuk kanë ende datë lindjeje. E di ndonjërën? Dërgoje me një klik.`,`${miss} Personen haben noch kein Geburtsdatum. Kennst du eines? Schick es mit einem Klick.`,`${miss} members have no date of birth yet. Do you know one? Send it with one tap.`,`${miss} membres n'ont pas encore de date de naissance. Vous en connaissez une ? Envoyez-la d'un clic.`,`${miss} membri non hanno ancora la data di nascita. Ne conosci una? Inviala con un clic.`))}</p></div><button class="btn" id="h_bd">${ico('datat')}${esc(bdT())}</button></div></section>`}
function bdSend(){const ex=new Set([...S.P.values()].filter(p=>p.hid||TF.isMinor&&TF.isMinor(p)).map(p=>p.id));
  TF.pickPerson({title:L5('Për kë e di ditëlindjen?','Von wem kennst du den Geburtstag?','Whose birthday do you know?','De qui connaissez-vous l\'anniversaire ?','Di chi conosci il compleanno?'),exclude:ex,spouses:'me',noKid:true,onPick:(id,o)=>{const p=P(id);if(!p)return;const isSp=!!(o&&o.spouse);
    /* bekannte oder verstorbene Person: zeigen, warum nichts zu schicken ist */
    const spN=isSp?String(p.sp||'').replace(/\s*\(.*?\)\s*/g,' ').trim():'';
    const why=isSp?(p.spBd&&String(p.spBd).length>=10?L5('Datëlindjen e kemi tashmë.','Den Geburtstag haben wir schon.','We already have this birthday.','Nous avons déjà cet anniversaire.','Abbiamo già questo compleanno.'):''):!TF.alive(p)?L5('Ka ndërruar jetë.','Ist verstorben.','Has passed away.','Est décédé·e.','È scomparso/a.'):(p.bd||p.bdk)?L5('Datëlindjen e kemi tashmë.','Den Geburtstag haben wir schon.','We already have this birthday.','Nous avons déjà cet anniversaire.','Abbiamo già questo compleanno.'):'';
    const title=isSp?spN:TF.fullName(p);
    if(why){TF.dialog({title,body:`<p>${esc(why)}</p>`,actions:[{label:TF.t('close')}]});return}
    const rel=isSp?(p.g==='m'?L5('Gruaja e ','Ehefrau von ','Wife of ','Épouse de ','Moglie di '):L5('Burri i ','Ehemann von ','Husband of ','Mari de ','Marito di '))+(TF.lang==='sq'&&TF.fullGen?TF.fullGen(p):TF.fullName(p)):(TF.childPhrase(id)||'');
    TF.dialog({title,guard:w=>!!(w.querySelector('#bd_d')||{}).value,body:`<p class="muted" style="margin:0 0 10px">${esc(rel)}</p><label class="f"><span>${esc(t('fBd'))} *</span><input type="date" id="bd_d" max="${new Date().toISOString().slice(0,10)}" aria-describedby="bd_e"></label>${S.canWrite?'':`<label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="bd_w" maxlength="60" value="${esc(TF.LS.get('sender',''))}"></label>`}<p id="bd_e" aria-live="polite" style="color:var(--red);font-size:14px;margin:0;min-height:1em"></p>`,
      actions:[{label:t('cancel'),kind:'line'},{label:S.canWrite?t('save'):t('k_submit'),fn:w=>{const v=w.querySelector('#bd_d').value;const er=w.querySelector('#bd_e');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>new Date().toISOString().slice(0,10)){er.textContent=L5('Zgjidh një datë.','Bitte ein Datum wählen.','Please choose a date.','Choisissez une date.','Scegli una data.');return false}
        const who=((w.querySelector('#bd_w')||{}).value||'').trim();const [Y,M,Dd]=v.split('-');const de=`${+Dd}.${+M}.${Y}`;
        if(w._busy)return false;
        /* beim Ehepartner gehört das Datum ins Feld spBd der Person, nicht in ihr eigenes Geburtsdatum */
        if(S.canWrite){const prev={...p};w._busy=1;TF.put(isSp?{...p,spBd:v}:{...p,bd:v,by:Y},true).then(ok=>{w._busy=0;if(ok){TF.closeDlg();TF.refresh();TF.toast(t('saved'),async()=>{await TF.put(prev);TF.refresh()})}else er.textContent=L5('Nuk u ruajt. Data është ende këtu, provo përsëri.','Nicht gespeichert. Das Datum ist noch da, versuch es nochmals.','Not saved. The date is still here, try again.','Pas enregistré. La date est encore là, réessayez.','Non salvato. La data è ancora qui, riprova.')});return false}
        if(who)TF.LS.set('sender',who);
        const spTxt=`${spN} (${p.g==='m'?'gruaja e ':'burri i '}${TF.fullGen?TF.fullGen(p):TF.fullName(p)}): ${de}`;
        if(viaWA()&&TF.waSendCode){const iso=v;setTimeout(()=>TF.waSendCode(isSp?{k:'msg',from:who,id:p.id,idN:TF.fullName(p),txt:'Ditëlindja e bashkëshortit/es: '+spTxt}:{k:'fix',from:who,id:p.id,idN:TF.fullName(p),ch:{b:[p.bd||p.by||'',iso]}},isSp?[`Lloji: Ditëlindje`,`Personi: ${spTxt}`]:[`Lloji: Ditëlindje`,`Personi: ${TF.lblP?TF.lblP(p.id):TF.fullName(p)}`,`Data e lindjes: ${de}`],'DITËLINDJE',u=>{TF.confetti();if(TF.waThanks)TF.waThanks(u);else TF.toast(t('k_thanks'))}),60);return true}
        if(S.db){w._busy=1;putK('kontribute',isSp?{id:newId('k'),kind:'msg',pid:id,n:p.n,ln:p.ln||'',txt:'Ditëlindja e bashkëshortit/es: '+spTxt,nt:'Ditëlindja e bashkëshortit/es: '+spTxt,src:'k_src_other',who,tel:'',st:'pending',note:'',t:Date.now()}:{id:newId('k'),kind:'bd',pid:id,n:p.n,ln:p.ln||'',g:p.g||'',ft:'',fby:'',mt:'',mby:'',b:de,pl:'',res:'',sp:'',kids:'',life:'a',dd:'',src:'k_src_other',nt:L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno'),who,tel:'',st:'pending',note:'',t:Date.now()}).then(ok=>{w._busy=0;if(ok){TF.closeDlg();TF.confetti();TF.toast(t('k_thanks'))}else er.textContent=L5('Nuk u dërgua. Data është ende këtu, provo përsëri.','Nicht gesendet. Das Datum ist noch da, versuch es nochmals.','Not sent. The date is still here, try again.','Pas envoyé. La date est encore là, réessayez.','Non inviato. La data è ancora qui, riprova.')});return false}
        const cp=TF.childPhrase(id);const msg=isSp?`${L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno')}: ${spTxt}${who?'\n— '+who:''}`:`${L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno')}: ${TF.fullName(p)}${cp?' ('+cp+')':''} – ${de}${who?'\n— '+who:''}`;
        window.open('https://wa.me/'+String(S.meta.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(msg),'_blank','noopener');return true}}]})}})}
TF.bdSend=bdSend;TF.newsHTML=newsHTML;TF.bdHTML=bdHTML;

/* Eigene Vorschläge (Online-Version, Familienmitglied) */
function mineHTML(){const L=K.list.slice().sort((a,b)=>(b.t||0)-(a.t||0));const st={pending:L5('Në pritje','Offen','Waiting','En attente','In attesa'),ok:L5('U pranua','Übernommen','Accepted','Accepté','Accettato'),no:L5('Nuk u pranua','Nicht übernommen','Not accepted','Non accepté','Non accettato')};
  return `<section class="sec"><div class="sec-h"><div><h2>${esc(L5('Propozimet e mia','Meine Vorschläge','My proposals','Mes propositions','Le mie proposte'))}</h2><p>${esc(L5('Këtu sheh çfarë ke dërguar dhe çfarë u bë me to.','Hier siehst du, was du geschickt hast und was damit geschah.','Here you see what you sent and what happened to it.','Vous voyez ici ce que vous avez envoyé et ce qu\'il en est advenu.','Qui vedi cosa hai inviato e cosa ne è stato.'))}</p></div></div>
  ${L.length?`<div class="kgrid">${L.map(k=>`<div class="card kc"><div class="kc-h"><span class="av ${k.g==='f'?'f':k.g==='m'?'':'u'}">${esc((k.n||'?')[0].toUpperCase())}</span><div><b>${esc([k.n,k.ln].filter(Boolean).join(' '))}</b><small class="muted">${esc(k.t?fmtD(k.t):'')}${k.kind==='bd'?' · '+esc(L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno'))+': '+esc(k.b):''}</small></div><span class="badge${k.st==='pending'?'':' ink'}">${esc(st[k.st]||k.st)}</span></div>
    ${k.st==='ok'?`<p class="kthx">${ico('star')}${esc(L5('Faleminderit! Propozimi yt është tani në pemë.','Danke! Dein Vorschlag ist jetzt im Baum.','Thank you! Your proposal is now in the tree.','Merci ! Votre proposition est maintenant dans l\'arbre.','Grazie! La tua proposta ora è nell\'albero.'))}</p>`:''}
    ${k.reply?`<p class="muted" style="margin:8px 0 0"><b>${esc(L5('Përgjigja','Antwort','Reply','Réponse','Risposta'))}:</b> ${esc(k.reply)}</p>`:''}</div>`).join('')}</div>`:`<div class="empty"><h3>${esc(L5('Ende asnjë propozim.','Noch keine Vorschläge.','No proposals yet.','Pas encore de propositions.','Ancora nessuna proposta.'))}</h3></div>`}</section>`}

/* ===== Plotësimi: die grosse Fragen-Liste =====
   Regel: Söhne-Linie über alle Generationen. Bei Töchtern: die Tochter und ihre Kinder, dann Schluss.
   Bei Kindern einer Tochter nur Grunddaten (Geschlecht, Jahr, Leben, Wohnort, Beruf).
   Admin: jede Antwort geht sofort in den Baum (mit «Kthe»). Andere: Antworten werden Korrekturen und gehen mit «Dërgo» zum Admin. */
const QLG=['sq','de','en','fr','it'];const qL=(lg,a)=>lg==='tr'&&TF.trX?TF.trX(a[1],a[0]):a[Math.max(0,QLG.indexOf(lg))]??a[0];
const QTX={
 g:['Djalë apo vajzë?','Männlich oder weiblich?','Male or female?','Homme ou femme ?','Maschio o femmina?'],
 alive:['A jeton ende?','Lebt diese Person noch?','Is this person still alive?','Cette personne est-elle encore en vie ?','Questa persona è ancora in vita?'],
 by:['Në cilin vit ka lindur?','In welchem Jahr ist diese Person geboren?','In which year was this person born?','En quelle année cette personne est-elle née ?','In che anno è nata questa persona?'],
 dy:['Në cilin vit ka ndërruar jetë?','In welchem Jahr ist diese Person gestorben?','In which year did this person pass away?','En quelle année cette personne est-elle décédée ?','In che anno è morta questa persona?'],
 kids:['A ka fëmijë?','Hat diese Person Kinder?','Does this person have children?','Cette personne a-t-elle des enfants ?','Questa persona ha figli?'],
 kn:['Si quhen fëmijët që ende s’kanë emër?','Wie heissen die Kinder, die noch keinen Namen haben?','What are the names of the children who have no name yet?','Comment s’appellent les enfants qui n’ont pas encore de nom ?','Come si chiamano i figli che non hanno ancora un nome?'],
 spF:['Si quhet bashkëshorti i saj?','Wie heisst ihr Ehemann?','What is her husband’s name?','Comment s’appelle son mari ?','Come si chiama suo marito?'],
 spM:['Si quhet bashkëshortja e tij?','Wie heisst seine Ehefrau?','What is his wife’s name?','Comment s’appelle sa femme ?','Come si chiama sua moglie?'],
 sp:['Si quhet bashkëshorti ose bashkëshortja?','Wie heisst der Ehepartner oder die Ehepartnerin?','What is the name of the husband or wife?','Comment s’appelle le conjoint ?','Come si chiama il coniuge?'],
 cs:['Cila është gjendja civile?','Wie ist der Zivilstand?','What is the marital status?','Quelle est la situation familiale ?','Qual è lo stato civile?'],
 pl:['Ku ka lindur?','Wo ist diese Person geboren?','Where was this person born?','Où cette personne est-elle née ?','Dove è nata questa persona?'],
 res:['Ku jeton sot?','Wo wohnt diese Person heute?','Where does this person live today?','Où vit cette personne aujourd’hui ?','Dove vive oggi questa persona?'],
 job:['Çfarë pune bën?','Welchen Beruf hat diese Person?','What is this person’s job?','Quel est son métier ?','Che lavoro fa?']};
const QOP={m:['Mashkull','Männlich','Male','Homme','Maschio'],f:['Femër','Weiblich','Female','Femme','Femmina'],
 y:['Po, jeton','Ja, lebt noch','Yes, still alive','Oui, en vie','Sì, è in vita'],d:['Jo, ka vdekur','Nein, gestorben','No, passed away','Non, décédé(e)','No, è morto/a'],
 ky:['Po, ka fëmijë','Ja, hat Kinder','Yes, has children','Oui, a des enfants','Sì, ha figli'],kn:['Jo, s’ka fëmijë','Nein, keine Kinder','No children','Pas d’enfants','Nessun figlio'],
 martuar:['I/e martuar','Verheiratet','Married','Marié(e)','Sposato/a'],beqar:['Beqar/e','Ledig','Single','Célibataire','Celibe/nubile'],ndare:['I/e ndarë','Geschieden','Divorced','Divorcé(e)','Divorziato/a'],ve:['I/e ve','Verwitwet','Widowed','Veuf/veuve','Vedovo/a'],
 spx:['Askush s’e di','Weiss niemand','Nobody knows','Personne ne sait','Nessuno lo sa'],
 unk:['Viti nuk dihet','Jahr unbekannt','Year unknown','Année inconnue','Anno sconosciuto'],other:['Tjetër…','Anderes…','Other…','Autre…','Altro…'],
 fa:['Babai: {0}','Vater: {0}','Father: {0}','Père : {0}','Padre: {0}'],mo:['Nëna: {0}','Mutter: {0}','Mother: {0}','Mère : {0}','Madre: {0}']};
const QCAT={g:'fam',alive:'years',by:'years',dy:'years',kids:'fam',kn:'fam',sp:'fam',cs:'fam',pl:'places',res:'places',job:'job'};
const QMAIN=new Set(['g','alive','by','dy','kids','kn','sp','cs']);const QFS=['main','years','fam','places','job','all'];
const QFL={main:['Kryesore','Wichtigste','Main','Principales','Principali'],years:['Vitet','Jahre','Years','Années','Anni'],fam:['Familja','Familie','Family','Famille','Famiglia'],places:['Vendet','Orte','Places','Lieux','Luoghi'],job:['Puna','Beruf','Job','Métier','Lavoro'],all:['Të gjitha','Alle','All','Toutes','Tutte']};
const QZ={sess:new Set(),f:TF.LS.get('qzF','main'),run:null};
const QY=new Date().getFullYear();const qAge=p=>{const y=+(p.by||String(p.bd||'').slice(0,4))||0;return y?QY-y:null};
const qSkip=()=>{const o=TF.LS.get('qSkip',{})||{};const now=Date.now();let ch=false;for(const k of Object.keys(o))if(!(o[k]>now)){delete o[k];ch=true}if(ch)TF.LS.set('qSkip',o);return o};
const qSkipSet=(key,days)=>{QZ.sv=(QZ.sv||0)+1;const o=qSkip();if(days)o[key]=Date.now()+days*864e5;else delete o[key];TF.LS.set('qSkip',o)};
/* von der Familie beantwortet, wartet auf den Admin (eigene Liste, damit es nicht als «übersprungen» zählt) */
const qAnsM=()=>{const o=TF.LS.get('qAns',{})||{};const now=Date.now();for(const k of Object.keys(o))if(!(o[k]>now))delete o[k];return o};
const qAnsSet=(key,on)=>{QZ.sv=(QZ.sv||0)+1;const o=qAnsM();if(on)o[key]=Date.now()+60*864e5;else delete o[key];TF.LS.set('qAns',o)};
window.TF_qUnskip=keys=>{(keys||[]).forEach(k=>{if(k){qAnsSet(k,false)}})};
function qScope(id){const c=TF.chain(id).slice(1);let fem=0,first=false;c.forEach((a,i)=>{if((P(a)||{}).g==='f'){fem++;if(i===0)first=true}});return {ok:fem===0||(fem===1&&first),dk:first}}
const qBr=id=>{const d=D();const i=d.br.get(id);return i==null?'':d.brs[i]};
const qFam=id=>{const h=qBr(id);if(!h)return '';const c=TF.chain(id);const j=c.indexOf(h);return j>0?c[j-1]:id};
const qGenF=n=>{const l=n.slice(-1).toLowerCase();return l==='e'?n+'s':l==='a'||l==='ë'?n.slice(0,-1)+'ës':l==='i'?n+'së':n+'s'};
const qPl=(n,one,many)=>n===1?one:many;
const qBrName=h=>{if(!h)return L5('Trungu kryesor','Hauptstamm','Main trunk','Tronc principal','Tronco principale');const p=P(h)||{};const n=p.n||'';return L5(`Dega e ${p.g==='f'?qGenF(n):TF.genit(n)}`,`Ast ${n}`,`${n}’s branch`,`Branche de ${n}`,`Ramo di ${n}`)};
function qBuild(){const d=D();const sk={...qSkip(),...qAnsM()};const sp=new Set(d.issues.spouse);const out=[];
  for(const p of S.P.values()){if(p.hid)continue;const sc=qScope(p.id);if(!sc.ok)continue;const age=qAge(p),al=TF.alive(p),minor=age!=null&&age<18,adult=age!=null&&age>=18,dk=sc.dk;
    const add=k=>{const key=p.id+':'+k;if(sk[key]||QZ.sess.has(key))return;out.push({pid:p.id,k,key})};
    if(!p.g)add('g');
    if(al&&!(+p.alv&&QY-(+p.alv)<2)&&(age!=null?age>=85:(d.gen.get(p.id)||9)<=5))add('alive');
    if(!p.by&&!p.bd)add('by');
    if(!al&&!p.dy&&!p.dd)add('dy');
    if(!dk&&!minor){if((p.um||0)+(p.uf||0))add('kn');else if(p.unk)add('kids');if(sp.has(p.id))add('sp');else if(adult&&!p.cs)add('cs')}
    if(!dk&&!p.pl)add('pl');
    if(al&&!minor&&!p.res)add('res');
    if(al&&adult&&!p.job)add('job')}
  const gen=id=>d.gen.get(id)||0;const order=Object.keys(QCAT);
  return out.sort((a,b)=>(gen(a.pid)-gen(b.pid))||String((P(a.pid)||{}).n).localeCompare(String((P(b.pid)||{}).n))||a.pid.localeCompare(b.pid)||order.indexOf(a.k)-order.indexOf(b.k))}
const qIn=(x,f)=>f==='all'||(f==='main'?QMAIN.has(x.k):QCAT[x.k]===f);
const qScopeN=()=>{let n=0;for(const p of S.P.values())if(!p.hid&&qScope(p.id).ok)n++;return n};
function qTop(f,n){const m=new Map();for(const p of S.P.values()){const v=String(p[f]||'').trim();if(!v||v.length>40)continue;const k=norm(v);const e=m.get(k)||{v,c:0};e.c++;m.set(k,e)}return [...m.values()].sort((a,b)=>b.c-a.c).slice(0,n).map(e=>e.v)}
const qCnt=(lg,m,f)=>{const w=[[['djalë','djem'],['vajzë','vajza'],' pa emër'],[['Sohn','Söhne'],['Tochter','Töchter'],' ohne Namen'],[['son','sons'],['daughter','daughters'],' without a name'],[['fils','fils'],['fille','filles'],' sans nom'],[['figlio','figli'],['figlia','figlie'],' senza nome']][Math.max(0,QLG.indexOf(lg))];
  const pt=(n,x)=>n?n+' '+x[n===1?0:1]:'';return [pt(m||0,w[0]),pt(f||0,w[1])].filter(Boolean).join(', ')+w[2]};
const qQ=(it,lg)=>{const p=P(it.pid)||{};return qL(lg,it.k==='sp'?(p.g==='f'?QTX.spF:p.g==='m'?QTX.spM:QTX.sp):QTX[it.k])};
/* Antwort-Möglichkeiten: v = Kennwert, l = Text; ohne v zählt der Text */
function qOpts(it,lg){const k=it.k;const o=(v,a,x)=>({v,l:qL(lg,a),...(x||{})});
  if(k==='g')return [o('m',QOP.m),o('f',QOP.f)];
  if(k==='alive')return [o('y',QOP.y),o('d',QOP.d)];
  if(k==='kids')return [o('y',QOP.ky,{then:1}),o('n',QOP.kn)];
  if(k==='cs')return ['martuar','beqar','ndare','ve'].map(v=>o(v,QOP[v]));
  if(k==='sp')return [o('beqar',QOP.beqar),o('spx',QOP.spx)];
  if(k==='dy')return [o('unk',QOP.unk)];
  if(k==='pl'||k==='res'||k==='job')return qTop(k,k==='job'?8:7).map(v=>({v:'',l:v}));
  return []}
const qKind=k=>k==='by'||k==='dy'?'year':k==='kn'||k==='sp'?'text':'pick';
function qRange(it){const p=P(it.pid)||{};const par=P(p.p);const ks=TF.kidsOf(it.pid).map(P).filter(Boolean);
  if(it.k==='dy'){const b=+(p.by||String(p.bd||'').slice(0,4))||1880;return [Math.max(1880,b),QY]}
  const lo=par&&+par.by?+par.by+14:1880;const kb=ks.map(k=>+k.by||0).filter(Boolean);const hi=kb.length?Math.min(...kb)-14:QY;return [Math.max(1880,Math.min(lo,hi)),Math.min(QY,Math.max(lo,hi))]}
const qSub=(it,lg)=>{const p=P(it.pid)||{};const par=P(p.p);return par?qL(lg,par.g==='f'?QOP.mo:QOP.fa).replace('{0}',par.n):''};
/* für einen Fragen-Link (Online): eine Frage in der Sprache lg */
function qItem(it,lg){const p=P(it.pid)||{};const kind=qKind(it.k);const [lo,hi]=qRange(it);
  return {k:it.k,big:1,pid:it.pid,who:TF.fullName(p),sub:qSub(it,lg),q:qQ(it,lg),cur:it.k==='kn'?qCnt(lg,p.um,p.uf):'',kind,opts:qOpts(it,lg),other:['pl','res','job'].includes(it.k)?1:0,...(kind==='year'?{lo,hi}:{})}}
/* Antwort → neue Angaben der Person ({p}), Kinder-Namen ({kids}) oder nichts zu ändern ({same}) */
/* Wörter wie «geschieden» sind ein Zivilstand, kein Name */
const csWord=v=>{const w=String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.!]+$/,'').trim();
  if(/^(geschieden|i ndare|e ndare|ndare|divorced|divorcee?)$/.test(w))return 'ndare';if(/^(ledig|beqar|beqare|single|unmarried)$/.test(w))return 'beqar';
  if(/^(verwitwet|i ve|e ve|ve|widow|widowed|widower)$/.test(w))return 've';return ''};
const noTxt=v=>/^[\s\-–—.,?_*]*$/.test(String(v||''));TF.csWord=csWord;
function qPatch(p,k,c,txt){const q={...p};const v=String(txt||'').trim();const yr=s=>(String(s).match(/\b(1[6-9]\d\d|20\d\d)\b/)||[])[1];
  if(k==='g'){if(c!=='m'&&c!=='f')return null;q.g=c}
  else if(k==='alive'){if(c==='d')q.dec=true;else if(c==='y')q.alv=String(QY);else return null}
  else if(k==='by'){const y=yr(v||c);if(!y||+y>QY)return null;q.by=y;if(q.bd&&q.bd.slice(0,4)!==y)q.bd=''}
  else if(k==='dy'){if(c==='unk'){if(!q.dy&&!q.dd)q.dec=true}else{const y=yr(v||c);if(!y||+y>QY)return null;q.dy=y;delete q.dec;if(q.dd&&q.dd.slice(0,4)!==y)q.dd=''}}
  else if(k==='kids'){if(c==='n'){q.nok=true;q.unk=false}else return {kids:true,txt:v}}
  else if(k==='kn')return v?{kids:true,txt:v}:null;
  else if(k==='sp'){if(c==='beqar')q.cs='beqar';else if(c==='spx')q.spx=1;else{if(!v||noTxt(v))return null;const cw=csWord(v);if(cw){q.cs=cw;q.sp='';q.spId=''}else{q.sp=v.slice(0,80);q.spId='';if(!q.cs||q.cs==='beqar')q.cs='martuar'}}}
  else if(k==='cs'){if(!['martuar','beqar','ndare','ve'].includes(c))return null;q.cs=c}
  else if(k==='pl'||k==='res'||k==='job'){if(!v)return null;q[k]=v.slice(0,80)}
  else return null;
  return {p:q}}
TF.qPatch=qPatch;
/* Antwort → Korrekturen für den Admin (Familienmitglieder) */
function qFix(p,k,c,txt){const v=String(txt||'').trim();const yr=(String(v||c).match(/\b(1[6-9]\d\d|20\d\d)\b/)||[])[1];
  if(k==='g')return c?[{f:'g',b:c}]:[];
  if(k==='alive')return c==='d'?[{f:'dec',b:'1'}]:c==='y'?[{f:'alv',b:String(QY)}]:[];
  if(k==='by')return yr?[{f:'b',b:yr}]:[];
  if(k==='dy')return c==='unk'?[{f:'dec',b:'1'}]:yr?[{f:'dy',b:yr}]:[];
  if(k==='kids'&&c==='n')return [{f:'nok',b:'1'}];
  if(k==='kids'||k==='kn')return v?[{f:'rel',b:'Fëmijët: '+v}]:[];
  if(k==='sp')return c==='beqar'?[{f:'cs',b:'beqar'}]:c==='spx'?[{f:'spx',b:'1'}]:v&&!noTxt(v)?(csWord(v)?[{f:'cs',b:csWord(v)}]:[{f:'sp',b:v}]):[];
  if(k==='cs')return c?[{f:'cs',b:c}]:[];
  if(k==='pl'||k==='res'||k==='job')return v?[{f:k,b:v}]:[];
  return []}
/* ---- Seite ---- */
function qPage(){const g=TF.guard();if(g)return g;const all=qBuild();const f=QFS.includes(QZ.f)?QZ.f:'main';const sel=all.filter(x=>qIn(x,f));const admin=S.canWrite;
  const scopeN=qScopeN();const pp=new Set(sel.map(x=>x.pid));const pct=scopeN?Math.round((scopeN-pp.size)/scopeN*100):100;
  const groups=new Map();const scopeBr=new Map();for(const p of S.P.values()){if(p.hid||!qScope(p.id).ok)continue;const h=qBr(p.id);scopeBr.set(h,(scopeBr.get(h)||0)+1)}
  sel.forEach(x=>{const h=qBr(x.pid);if(!groups.has(h))groups.set(h,[]);groups.get(h).push(x)});
  const mine=S.me&&P(S.me)?qBr(S.me):null;
  const rows=[...groups.entries()].sort((a,b)=>(b[0]===mine)-(a[0]===mine)||b[1].length-a[1].length).map(([h,l])=>{const np=new Set(l.map(x=>x.pid)).size;const tot=scopeBr.get(h)||np;const done=Math.round((tot-np)/tot*100);
    return `<div class="qz-r"><div class="qz-rt"><b>${esc(qBrName(h))}</b>${h===mine?`<span class="badge">${esc(L5('Dega jote','Dein Ast','Your branch','Votre branche','Il tuo ramo'))}</span>`:''}<small>${esc(L5(`${l.length} pyetje · ${np} ${qPl(np,'person','persona')}`,`${l.length} ${qPl(l.length,'Frage','Fragen')} · ${np} ${qPl(np,'Person','Personen')}`,`${l.length} ${qPl(l.length,'question','questions')} · ${np} ${qPl(np,'person','people')}`,`${l.length} questions · ${np} personnes`,`${l.length} domande · ${np} persone`))}</small><span class="qz-bar"><i style="width:${done}%"></i></span></div>
      <div class="qz-ra"><button class="btn sm" data-qgo="${esc(h)}">${esc(L5('Fillo','Starten','Start','Commencer','Inizia'))}${ico('chev')}</button>${admin?`<button class="btn line sm" data-qsend="${esc(h)}">${ico('chat')}${esc(L5('Dërgo','Senden','Send','Envoyer','Invia'))}</button>`:''}</div></div>`}).join('');
  const nSk=Object.keys(qSkip()).length+QZ.sess.size;const nAn=Object.keys(qAnsM()).length;const spx=admin?[...S.P.values()].filter(p=>p.spx&&!p.hid):[];
  const cnt=k=>all.filter(x=>qIn(x,k)).length;
  return `<div class="ph"><div><h1>${esc(t('d_title'))}</h1><p class="muted" style="margin-top:8px;max-width:62ch">${esc(admin?L5('Çdo përgjigje shkon menjëherë në pemë. Me «Kthe» e kthen mbrapa.','Jede Antwort kommt sofort in den Baum. Mit «Rückgängig» nimmst du sie zurück.','Every answer goes straight into the tree. «Undo» takes it back.','Chaque réponse va directement dans l’arbre. « Annuler » la retire.','Ogni risposta va subito nell’albero. «Annulla» la toglie.'):L5('Përgjigju me një prekje. Përgjigjet shkojnë te Administratori dhe ai i fut në pemë.','Antworte mit einem Tipp. Die Antworten gehen an Admin, er trägt sie in den Baum ein.','Answer with one tap. The answers go to Admin, who adds them to the tree.','Répondez d’un geste. Les réponses vont à Admin, qui les ajoute à l’arbre.','Rispondi con un tocco. Le risposte vanno a Admin, che le inserisce nell’albero.'))}</p></div></div>
  <div class="card qz-top"><div class="qz-sum"><div class="ringwrap">${TF.ring(pct,96,10)}<b class="num">${pct}%</b></div><div><div class="qz-n">${esc(L5(`${sel.length} pyetje të hapura`,`${sel.length} ${qPl(sel.length,'offene Frage','offene Fragen')}`,`${sel.length} ${qPl(sel.length,'open question','open questions')}`,`${sel.length} questions ouvertes`,`${sel.length} domande aperte`))}</div>
    <small class="muted">${esc(L5(`te ${pp.size} ${qPl(pp.size,'person','persona')} · ${groups.size} degë`,`bei ${pp.size} ${qPl(pp.size,'Person','Personen')} · ${groups.size} ${qPl(groups.size,'Ast','Äste')}`,`about ${pp.size} ${qPl(pp.size,'person','people')} · ${groups.size} ${qPl(groups.size,'branch','branches')}`,`sur ${pp.size} personnes · ${groups.size} branches`,`su ${pp.size} persone · ${groups.size} rami`))}</small></div></div>
    <p class="qz-rule">${ico('pema')}${esc(L5('Linja e djemve: të gjithë brezat · Vajzat: vetëm deri te fëmijët e tyre','Söhne-Linie: alle Generationen · Töchter: nur bis zu ihren Kindern','Sons’ line: all generations · Daughters: only down to their children','Lignée des fils : toutes les générations · Filles : jusqu’à leurs enfants','Linea dei figli maschi: tutte le generazioni · Figlie: fino ai loro figli'))}</p>
    <div class="qz-f" role="group">${QFS.map(k=>`<button type="button" class="qf-c${k===f?' on':''}" data-qzf="${k}" aria-pressed="${k===f}">${esc(qL(TF.lang,QFL[k]))} · ${cnt(k)}</button>`).join('')}</div>
    ${nSk?`<p class="qz-sk muted">${esc(L5(`${nSk} pyetje të kaluara ose «Nuk e di».`,`${nSk} ${qPl(nSk,'Frage','Fragen')} übersprungen oder «Weiss nicht».`,`${nSk} ${qPl(nSk,'question','questions')} skipped or «Don’t know».`,`${nSk} questions passées ou « Je ne sais pas ».`,`${nSk} domande saltate o «Non lo so».`))} <button type="button" class="lnk" data-qzreset>${esc(L5('Shfaqi përsëri','Wieder zeigen','Show again','Réafficher','Mostra di nuovo'))}</button></p>`:''}${nAn?`<p class="qz-sk muted">${esc(L5(`${nAn} pyetje të përgjigjura, ${qPl(nAn,'pret','presin')} te Administratori.`,`${nAn} ${qPl(nAn,'Frage beantwortet, wartet','Fragen beantwortet, warten')} auf Admin.`,`${nAn} ${qPl(nAn,'question answered','questions answered')}, waiting for Admin.`,`${nAn} questions répondues, en attente de Admin.`,`${nAn} domande con risposta, in attesa di Admin.`))}</p>`:''}</div>
  ${rows?`<div class="card qz-list">${rows}</div>`:`<div class="empty"><h3>${esc(t('d_done'))}</h3></div>`}
  ${spx.length?`<details class="card qz-spx"><summary>${esc(L5(`Bashkëshorti: askush s’e di (${spx.length})`,`Ehepartner: weiss niemand (${spx.length})`,`Spouse: nobody knows (${spx.length})`,`Conjoint : personne ne sait (${spx.length})`,`Coniuge: nessuno lo sa (${spx.length})`))}</summary>${spx.map(p=>`<div class="qz-sx"><span>${esc(TF.fullName(p))}</span><button type="button" class="btn line sm" data-qspx="${esc(p.id)}">${esc(L5('Pyet përsëri','Wieder fragen','Ask again','Redemander','Chiedi di nuovo'))}</button></div>`).join('')}</details>`:''}`}
TF.RV.plotesimi=qPage;
let qCntC=null;window.TF_qCnt=()=>{const d=D();if(!d||!S.P.size)return 0;const sv=(QZ.sv||0)+':'+QZ.sess.size;if(qCntC&&qCntC.d===d&&qCntC.sv===sv)return qCntC.n;const n=qBuild().filter(x=>qIn(x,'main')).length;qCntC={d,sv,n};return n};
TF.RV.plotesimi_after=v=>{
  v.querySelectorAll('[data-qzf]').forEach(b=>b.onclick=()=>{QZ.f=b.dataset.qzf;TF.LS.set('qzF',QZ.f);TF.renderView(false)});
  v.querySelector('[data-qzreset]')?.addEventListener('click',()=>{TF.LS.set('qSkip',{});QZ.sess.clear();TF.renderView(false)});
  v.querySelectorAll('[data-qgo]').forEach(b=>b.onclick=()=>qStart(b.dataset.qgo));
  v.querySelectorAll('[data-qsend]').forEach(b=>b.onclick=()=>qSendDlg(b.dataset.qsend));
  v.querySelectorAll('[data-qspx]').forEach(b=>b.onclick=async()=>{const p=P(b.dataset.qspx);if(!p)return;const before={...p};const q={...p};delete q.spx;if(await TF.put(q,true)){TF.refresh();TF.toast(t('saved'),()=>TF.undoAll([()=>TF.put(before)]))}})};
/* ---- Fragekarten ---- */
function qStart(h){const list=qBuild().filter(x=>qIn(x,QZ.f)&&qBr(x.pid)===h);if(!list.length){TF.toast(t('d_done'));return}
  QZ.run={h,list,i:0,undo:[],dec:0,txt:0,n:0};qOpen()}
function qOpen(){const R=QZ.run;if(!R)return;
  const w=TF.dialog({title:R.chk&&P(R.chk)?TF.fullName(P(R.chk)):qBrName(R.h),body:'<div class="qc"></div>',onClose:()=>{const ck=QZ.run&&QZ.run.chk;QZ.run=null;if(S.view==='plotesimi')TF.renderView(false);if(ck&&S.open&&TF.refresh)TF.refresh()}});
  const box=document.querySelector('.dlg .qc');if(!box)return;const dlg=box.closest('.dlg');R.box=box;
  box.addEventListener('click',e=>qClick(e));
  const key=e=>{if(!dlg.isConnected){document.removeEventListener('keydown',key);return}if(e.target.closest&&e.target.closest('input,textarea')){if(e.key==='Enter'){e.preventDefault();box.querySelector('[data-qsave]')?.click()}return}
    if(/^[1-9]$/.test(e.key)){const b=box.querySelectorAll('[data-qn]')[+e.key-1];if(b){e.preventDefault();b.click()}}else if(e.key==='ArrowRight'){box.querySelector('[data-qskip]')?.click()}};
  document.addEventListener('keydown',key);qDraw()}
function qDraw(){const R=QZ.run;if(!R||!R.box||!R.box.isConnected)return;const box=R.box;const lg=TF.lang;const it=R.list[R.i];const mv=((box.querySelector('#qc_me')||{}).value||'').trim();if(mv)R.me=mv;
  if(!it){const adm=String((S.meta&&S.meta.author)||'').trim().split(/\s+/)[0]||'Admin';const ids=R.walk?new Set(R.list.map(x=>x.pid)):new Set([R.chk]);const corr=R.chk?(S.fixQ||[]).filter(y=>ids.has(y.id)&&y.f!=='alv'&&!(y.f==='rel'&&y.parts&&Object.keys(y.parts).every(k=>k==='ok'||k==='glance'))):[];const agg=[...ids].map(id=>resOf(R,id));const nY=agg.reduce((a,r)=>a+r.y.length,0),nU=agg.reduce((a,r)=>a+r.u.length,0);const okAny=R.chk&&!corr.length&&!R.sent&&nY>0;const allOk=okAny&&!nU;const partOk=okAny&&nU>0;const pend=!S.canWrite&&(S.fixQ||[]).length>0;
  box.innerHTML=`<div class="qc-end">${ico('star')}${R.walk&&ids.size>1?`<p class="muted">${esc(L5(`Kontrollove ${ids.size} persona.`,`Du hast ${ids.size} Personen geprüft.`,`You checked ${ids.size} people.`))}</p>`:''}${R.sent?`<p class="muted">${esc(L5(`${R.sent===1?'1 fëmijë i ri u dërgua.':R.sent+' fëmijë të rinj u dërguan.'}`,`${R.sent} ${R.sent===1?'neues Kind ist':'neue Kinder sind'} gesendet.`,`${R.sent} new ${R.sent===1?'child was':'children were'} sent.`))}</p>`:''}${pend?`<h2>${esc(L5('Edhe një hap: dërgoji','Noch ein Schritt: absenden','One more step: send it'))}</h2><button class="btn" data-qfx>${ico('dergo')}${esc(L5('Dërgo','Senden','Send'))}</button><p class="muted">${esc(TF.L5('Tani prek «Dërgo», që Administratori t’i marrë.','Jetzt auf «Senden» tippen, damit Admin sie bekommt.','Now tap «Send» so Admin gets them.'))}</p>`:`<h2>${esc(allOk?L5('Faleminderit! Gjithçka është e saktë.','Danke! Alles stimmt.','Thank you! Everything is right.'):partOk?L5(`Faleminderit! Konfirmove ${nY} nga ${nY+nU} të dhëna.`,`Danke! Du hast ${nY} von ${nY+nU} Angaben bestätigt.`,`Thank you! You confirmed ${nY} of ${nY+nU} details.`):L5('Faleminderit!','Danke!','Thank you!','Merci !','Grazie!'))}</h2>`}${window.TF_CHECK&&!pend?`<div class="qc-more"><p><b>${esc(L5('Ke një foto ose një kujtim?','Hast du ein Foto oder eine Erinnerung?','Do you have a photo or a memory?'))}</b> ${esc(L5('Është vullnetare. '+sqNom(adm)+' e sheh i pari dhe vendos.','Das ist freiwillig. '+adm+' sieht es zuerst und entscheidet.','This is optional. '+adm+' sees it first and decides.'))}</p><div class="row"><button type="button" class="btn line sm" data-qcph>${ico('camera')}${esc(L5('Dërgo një foto','Ein Foto schicken','Send a photo'))}</button><button type="button" class="btn line sm" data-qckj>${ico('chat')}${esc(L5('Ndaj një kujtim','Eine Erinnerung teilen','Share a memory'))}</button></div></div><p class="qc-thx">${esc(L5(sqNom(adm)+' të falënderon nga zemra që e more mundimin dhe ndihmove.',adm+' dankt dir herzlich, dass du dir die Mühe gemacht hast.',adm+' thanks you warmly for taking the time to help.'))}</p>${admWaHTML()}`:''}${okAny?(R.allOk?`<p class="muted">${esc(L5('U shënua.','Ist notiert.','Noted.'))}</p>`:(S.canWrite?'':`<button class="btn line" data-qallok>${ico('check')}${esc(allOk?L5('Thuaji '+sqDat(adm)+' se gjithçka është e saktë',adm+' sagen, dass alles stimmt','Tell '+adm+' that everything is right'):L5('Thuaji '+sqDat(adm)+' çfarë është e saktë',adm+' sagen, was stimmt','Tell '+adm+' what is right'))}</button>`)):`<p>${esc(L5(`${R.n} përgjigje`,`${R.n} ${qPl(R.n,'Antwort','Antworten')}`,`${R.n} ${qPl(R.n,'answer','answers')}`,`${R.n} réponses`,`${R.n} risposte`))}</p>`}
      ${false?`<p class="muted">${esc(TF.L5('Tani prek «Dërgo», që Administratori t’i marrë.','Jetzt auf «Senden» tippen, damit Admin sie bekommt.','Now tap «Send» so Admin gets them.','Touchez maintenant « Envoyer » pour que Admin les reçoive.','Ora tocca «Invia» perché Admin le riceva.'))}</p><button class="btn" data-qfx>${ico('dergo')}${esc(L5('Dërgo','Senden','Send','Envoyer','Invia'))}</button>`:''}${R.undo.length?`<button class="btn line sm" data-qundo>↶ ${esc(L5('Kthe','Rückgängig','Undo','Annuler','Annulla'))}</button>`:''}</div>`;return}
  const p=P(it.pid);if(!p){R.i++;qDraw();return}
  const kind=it.k==='chk'?'chk':qKind(it.k);const opts=it.k==='chk'?[]:qOpts(it,lg);const par=P(p.p);const sub=[par?(par.g==='f'?qL(lg,QOP.mo):qL(lg,QOP.fa)).replace('{0}',par.n):'',p.by||''].filter(Boolean).join(' · ');
  let body='';let n=0;const nb=(attrs,l)=>`<button type="button" class="qc-b" ${attrs}><kbd>${++n}</kbd>${esc(l)}</button>`;
  const csL=v=>lg===TF.lang&&TF.csLabel?TF.csLabel(v,p.g):qL(lg,QOP[v]);
  if(kind==='chk'){}else if(kind==='year'){const [lo,hi]=qRange(it);
    if(R.dec){const ys=[];for(let y=Math.max(lo,R.dec);y<=Math.min(hi,R.dec+9);y++)ys.push(y);body=`<div class="qc-o yrs">${ys.map(y=>nb(`data-qn data-qy="${y}"`,String(y))).join('')}</div><button type="button" class="lnk" data-qdec="0">← ${esc(L5('Dekadat','Jahrzehnte','Decades','Décennies','Decenni'))}</button>`}
    else{const ds=[];for(let d=Math.floor(lo/10)*10;d<=hi;d+=10)ds.push(d);body=`<div class="qc-o yrs">${ds.map(d=>nb(`data-qn data-qdec="${d}"`,d+'–'+String(d+9).slice(2))).join('')}</div>${opts.map((o,i)=>`<button type="button" class="qc-b ghost" data-qo="${i}">${esc(o.l)}</button>`).join('')}`}
    body+=`<div class="qc-t"><input id="qc_in" inputmode="numeric" maxlength="4" placeholder="${esc(L5('ose shkruaj vitin','oder Jahr schreiben','or type the year','ou tapez l’année','o scrivi l’anno'))}"><button class="btn sm" data-qsave>${esc(t('save'))}</button></div>`}
  else{body=`<div class="qc-o">${opts.map((o,i)=>nb(`data-qn data-qo="${i}"`,it.k==='cs'?csL(o.v):o.l)).join('')}</div>`;
    const txt=kind==='text'||R.txt||['pl','res','job'].includes(it.k);
    if(txt&&!(S.canWrite&&(it.k==='kn'||R.txt==='kids')))body+=`<div class="qc-t"><input id="qc_in" maxlength="200" placeholder="${esc(it.k==='kn'||R.txt==='kids'?L5('Emrat, të ndarë me presje','Namen, mit Komma getrennt','Names, separated by commas','Prénoms, séparés par des virgules','Nomi, separati da virgole'):L5('Shkruaj këtu…','Hier schreiben…','Write here…','Écrivez ici…','Scrivi qui…'))}"><button class="btn sm" data-qsave>${esc(t('save'))}</button></div>`;
    if(S.canWrite&&it.k==='kn')body+=`<button class="btn" data-qkids>${ico('child')}${esc(L5('Shkruaj emrat e fëmijëve','Kindernamen eintragen','Enter the children’s names','Saisir les prénoms','Inserisci i nomi dei figli'))}</button>`}
  const needName=window.TF_CHECK?!(WHO3()&&(WHO3().pid||WHO3().spOf||WHO3().f)):!S.canWrite&&!TF.LS.get('sender','');
  box.innerHTML=`<div class="qc-h"><span>${esc(L5(`${R.i+1} nga ${R.list.length}`,`${R.i+1} von ${R.list.length}`,`${R.i+1} of ${R.list.length}`,`${R.i+1} sur ${R.list.length}`,`${R.i+1} di ${R.list.length}`))}</span><span class="qc-bar"><i style="width:${Math.round(R.i/R.list.length*100)}%"></i></span></div>
    ${needName&&window.TF_CHECK?`<div class="qc-me">${who3HTML('qw')}</div>`:needName?`<label class="f qc-me"><span>${esc(L5('Emri yt (që Administratori ta dijë kush u përgjigj)','Dein Name (damit Admin weiss, wer geantwortet hat)','Your name (so Admin knows who answered)','Votre nom (pour que Admin sache qui a répondu)','Il tuo nome (così Admin sa chi ha risposto)'))}</span><input type="text" id="qc_me" autocomplete="name" maxlength="60" value="${esc(R.me||'')}"></label>`:''}
    <div class="qc-p">${TF.av(p.id,46)}<div><b>${esc(TF.fullName(p))}</b>${sub?`<small>${esc(sub)}</small>`:''}</div></div>
    ${it.k==='chk'?chkDraw(R,it,p):`<h2 class="qc-q">${esc(qQ(it,lg))}</h2>${it.k==='kn'?`<p class="qc-cur">${esc(qCnt(lg,p.um,p.uf))}</p>`:''}
    <p class="qc-err" id="qc_err" role="alert" hidden></p><div class="qc-a">${body}</div>`}
    <div class="qc-f">${(()=>{/* nur ein «Weiss nicht»: fehlt die Angabe, reicht der obere Knopf; bei der letzten Frage ein klares Nein */const last=it.k==='chk'&&it.f==='oth';const empty=it.k==='chk'&&!['n','g','alive'].includes(it.f)&&!R.txt&&typeof chkCur==='function'&&!chkCur(p,it.f);
      return (last||empty?'':`<button type="button" class="btn line sm" data-qidk>? ${esc(L5('Nuk e di','Weiss nicht','Don’t know','Je ne sais pas','Non lo so'))}</button>`)+`<button type="button" class="btn line sm" data-qskip>${last?esc(L5('Jo, kaq ishte','Nein, das ist alles','No, that is all','Non, c’est tout','No, è tutto')):esc(L5('Kalo','Überspringen','Skip','Passer','Salta'))+' →'}</button>`})()}${R.undo.length?`<button type="button" class="btn line sm" data-qundo>↶ ${esc(L5('Kthe','Rückgängig','Undo','Annuler','Annulla'))}</button>`:''}${S.canWrite&&window.TF_qOn&&window.TF_qOn()?`<button type="button" class="btn line sm" data-askq="${esc(p.id)}">${ico('chat')}${esc(L5('Pyet familjen','Familie fragen','Ask the family','Demander à la famille','Chiedi alla famiglia'))}</button>`:''}</div>`;
  const sc=box.closest('.db');if(sc)sc.scrollTop=0;
  const inp=box.querySelector('#qc_me')||(R.txt?box.querySelector('#qc_in'):null);if(inp&&matchMedia('(pointer:fine)').matches)setTimeout(()=>inp.focus({preventScroll:true}),40)}
function qErr(m,force){const e=QZ.run&&QZ.run.box.querySelector('#qc_err');if(!e)return;e.textContent=m;e.hidden=false;if(force){const b=document.createElement('button');b.type='button';b.className='btn sm';b.style.marginLeft='8px';b.textContent=L5('Po, është e saktë','Ja, stimmt so','Yes, that is right','Oui, c’est exact','Sì, è corretto');b.onclick=force;e.appendChild(b)}try{e.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}}
/* Jahre prüfen: unmöglich (Fehler) oder ungewöhnlich (nachfragen). Bei der Familie zählen auch ihre noch nicht gesendeten Antworten. */
function qYearCheck(p,k,y){const fq=(S.fixQ||[]).filter(x=>x.id===p.id);const pend=f=>{const x=fq.find(z=>z.f===f);return x?+String(x.b).slice(0,4)||0:0};
  const by=pend('b')||+(p.by||String(p.bd||'').slice(0,4))||0,dy=pend('dy')||+(p.dy||String(p.dd||'').slice(0,4))||0;
  if(y>QY)return {err:L5('Ky vit është në të ardhmen.','Dieses Jahr liegt in der Zukunft.','This year is in the future.','Cette année est dans le futur.','Quest’anno è nel futuro.')};
  if(k==='by'&&dy&&y>dy)return {err:L5(`Nuk mund të ketë lindur pas vdekjes (${dy}).`,`Geburt kann nicht nach dem Tod (${dy}) sein.`,`Birth cannot be after death (${dy}).`,`La naissance ne peut pas être après le décès (${dy}).`,`La nascita non può essere dopo la morte (${dy}).`)};
  if(k==='dy'&&by&&y<by)return {err:L5(`Nuk mund të ketë vdekur para lindjes (${by}).`,`Tod kann nicht vor der Geburt (${by}) sein.`,`Death cannot be before birth (${by}).`,`Le décès ne peut pas être avant la naissance (${by}).`,`La morte non può essere prima della nascita (${by}).`)};
  if(k==='by'){const par=P(p.p);const pb=par?+(par.by||String(par.bd||'').slice(0,4))||0:0;if(pb&&y<pb+12)return {odd:L5(`Më i vjetër se ${par.n} ose shumë i afërt në moshë. A është e saktë?`,`Älter als ${par.n} oder fast gleich alt. Stimmt das?`,`Older than ${par.n} or nearly the same age. Is that right?`,`Plus âgé que ${par.n} ou presque du même âge. Est-ce exact ?`,`Più vecchio di ${par.n} o quasi coetaneo. È corretto?`)};
    const kb=TF.kidsOf(p.id).map(P).filter(Boolean).map(x=>+(x.by||String(x.bd||'').slice(0,4))||0).filter(Boolean);if(kb.length&&y>Math.min(...kb)-12)return {odd:L5('Më i ri se një nga fëmijët e vet ose shumë i afërt në moshë. A është e saktë?','Jünger als ein eigenes Kind oder fast gleich alt. Stimmt das?','Younger than one of their own children or nearly the same age. Is that right?','Plus jeune qu’un de ses enfants ou presque du même âge. Est-ce exact ?','Più giovane di un proprio figlio o quasi coetaneo. È corretto?')}}
  if(k==='dy'&&by&&y-by>110)return {odd:L5(`Kjo do të thotë ${y-by} vjeç. A është e saktë?`,`Das wären ${y-by} Jahre. Stimmt das?`,`That would be ${y-by} years. Is that right?`,`Cela ferait ${y-by} ans. Est-ce exact ?`,`Sarebbero ${y-by} anni. È corretto?`)};
  return null}
/* Prüf-Link: Absender mit Vorname, Nachname und Vatersname, damit der Admin weiss, von wem ein Vorschlag kommt */
const WHO3=()=>{try{return TF.LS.get('sender3',null)}catch(e){return null}};
/* Albanisch: Vorname mit Artikel (Nominativ -i, Dativ -it) */
const admFirst=()=>String((S.meta&&S.meta.author)||'').trim().split(/\s+/)[0]||'Admin';
const sqNom=n=>/[bcçdfghjklmnpqrstvxzë]$/i.test(n)&&!/ë$/i.test(n)?n+'i':n;
const sqDat=n=>/[bcçdfghjklmnpqrstvxz]$/i.test(n)?n+'it':n;
/* Telefon des Admins nur im Prüf-Link, wenn der Server sie mitgibt */
const admWa=()=>String((window.TF_CHECK&&S.meta&&S.meta.wa)||'').replace(/[^\d]/g,'');
function admWaHTML(){const d=admWa();if(d.length<8)return'';const a=admFirst();
  return `<a class="btn line" target="_blank" rel="noopener" href="https://wa.me/${d}">${ico('chat')}${esc(L5('Shkruaji '+sqDat(a)+' në WhatsApp','Schreib '+a+' auf WhatsApp','Message '+a+' on WhatsApp'))}</a>`}
TF.admWaHTML=admWaHTML;
function who3HTML(px){const v=WHO3()||{};const me=v.pid&&P(v.pid)?P(v.pid):null,spo=v.spOf&&P(v.spOf)?P(v.spOf):null;const picked=me||spo;
  const man=!picked&&(v.man||v.f);
  return `<div class="who3" data-w3="${px}"><p class="sm muted" style="margin:0">${esc(L5(sqNom(admFirst())+' dëshiron të dijë kush je ti.',admFirst()+' möchte wissen, wer du bist.',admFirst()+' would like to know who you are.'))}</p>
  ${picked?`<div class="w3me">${me?TF.av(me.id,40):`<span class="av ${spo.g==='m'?'f':''}" style="--s:40px">${esc((v.f||'?')[0])}</span>`}<span><b>${esc((v.f||'')+' '+(v.l||''))}</b><small>${esc(me?(v.ft?L5('babai','Vater','father')+': '+v.ft:''):w3SpL(spo))}</small></span><button type="button" class="lnk" data-w3chg="${px}">${esc(L5('Ndrysho','Ändern','Change'))}</button></div>`
   :`<label class="f"${man?' hidden':''}><span>${esc(L5('Shkruaj emrin tënd dhe prek veten','Schreib deinen Vornamen und tippe auf dich','Type your first name and tap yourself'))}</span><input type="search" id="${px}_q" data-w3q="${px}" maxlength="40" autocomplete="off" enterkeyhint="search"></label><div class="w3res" id="${px}_res"${man?' hidden':''}></div>
   <button type="button" class="lnk" data-w3man="${px}"${man?' hidden':''}>${esc(L5('Nuk jam në pemë','Ich stehe nicht im Baum','I am not in the tree'))}</button>`}
  <div class="w3man"${picked||!man?' hidden':''}>
  <label class="f"><span>${esc(L5('Emri','Vorname','First name'))} *</span><input type="text" id="${px}_f" maxlength="30" autocomplete="given-name" value="${esc(picked?'':v.f||'')}"></label>
  <label class="f"><span>${esc(L5('Mbiemri','Nachname','Last name'))} *</span><input type="text" id="${px}_l" maxlength="30" autocomplete="family-name" value="${esc(picked?'':v.l||'')}"></label>
  <label class="f"><span>${esc(L5('Emri i babait','Vorname des Vaters','Father’s first name'))} *</span><input type="text" id="${px}_ft" maxlength="30" autocomplete="off" value="${esc(picked?'':v.ft||'')}"></label></div></div>`}
const w3SpL=q=>q?L5((q.g==='m'?'bashkëshortja e ':'bashkëshorti i ')+q.n,(q.g==='m'?'Ehefrau von ':'Ehemann von ')+q.n,(q.g==='m'?'wife of ':'husband of ')+q.n):'';
function w3Search(q){const t=wN(q).split(/\s+/).filter(Boolean);if(!t.length||t[0].length<2)return [];const out=[];
  const hit=nm=>{const w=wN(nm).split(/\s+/);return t.every(x=>w.some(y=>y.startsWith(x)))};
  for(const p of S.P.values()){if(p.hid)continue;if(hit(TF.fullName(p)))out.push({id:p.id});if(p.sp&&!(p.spId&&P(p.spId))&&hit(String(p.sp).replace(/\s*\(.*?\)\s*/g,' ')))out.push({sp:p.id})}
  return out.slice(0,7)}
function w3Res(px,q){const box=document.getElementById(px+'_res');if(!box)return;const l=w3Search(q);
  box.innerHTML=l.length?l.map(r=>{if(r.id){const p=P(r.id);const fa=P(p.p);return `<button type="button" class="w3hit" data-w3pick="${esc(p.id)}" data-w3px="${px}">${TF.av(p.id,34)}<span><b>${esc(TF.fullName(p))}</b><small>${esc([fa?L5('i biri/e bija e ','Kind von ','child of ')+fa.n:'',TF.years?TF.years(p):''].filter(Boolean).join(' · '))}</small></span></button>`}
    const o=P(r.sp);const nm=String(o.sp).replace(/\s*\(.*?\)\s*/g,' ').trim();return `<button type="button" class="w3hit" data-w3sp="${esc(o.id)}" data-w3px="${px}"><span class="av ${o.g==='m'?'f':''}" style="--s:34px">${esc(nm[0]||'?')}</span><span><b>${esc(nm)}</b><small>${esc(w3SpL(o))}</small></span></button>`}).join('')
    :(wN(q).length>=2?`<p class="muted sm">${esc(L5('Nuk u gjet. Provo ndryshe ose prek «Nuk jam në pemë».','Nicht gefunden. Anders schreiben oder «Ich stehe nicht im Baum» tippen.','Not found. Try another spelling or tap «I am not in the tree».'))}</p>`:'')}
function w3Redraw(px){const el=document.querySelector(`.who3[data-w3="${px}"]`);if(el)el.outerHTML=who3HTML(px)}
document.addEventListener('input',e=>{const i=e.target.closest&&e.target.closest('[data-w3q]');if(i)w3Res(i.dataset.w3q,i.value)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-w3pick],[data-w3sp],[data-w3chg],[data-w3man]');if(!b)return;e.stopPropagation();
  if(b.dataset.w3man){const w=b.closest('.who3');w.querySelector('.w3man').hidden=false;w.querySelectorAll('[data-w3q],.w3res,[data-w3man]').forEach(x=>{(x.closest('label.f')||x).hidden=true});w.querySelector('.w3man input')?.focus();return}
  if(b.dataset.w3chg){const v=WHO3()||{};TF.LS.set('sender3',{man:0});w3Redraw(b.dataset.w3chg);setTimeout(()=>document.getElementById(b.dataset.w3chg+'_q')?.focus(),30);return}
  const px=b.dataset.w3px;let v;
  if(b.dataset.w3pick){const p=P(b.dataset.w3pick);if(!p)return;const fa=P(p.p);v={f:p.n||'',l:p.ln||'',ft:fa?fa.n:(p.ft||'').split(/\s+/)[0]||'',pid:p.id};if(TF.meSet)TF.meSet(p.id,false)}
  else{const o=P(b.dataset.w3sp);if(!o)return;const nm=String(o.sp).replace(/\s*\(.*?\)\s*/g,' ').trim().split(/\s+/);v={f:nm[0]||'',l:nm.slice(1).join(' '),ft:'',spOf:o.id};if(TF.meSet)TF.meSet(o.id,true)}
  TF.LS.set('sender3',v);TF.LS.set('sender',w3Str(v));w3Redraw(px)},true);
const w3Str=v=>{const sp=v.spOf&&P(v.spOf);return (v.f+' '+v.l).trim()+(sp?' · '+w3SpL(sp):v.ft?' · '+L5('babai','Vater','father')+': '+v.ft:'')};
function who3Get(w,px){const st=WHO3()||{};if(w.querySelector(`.who3[data-w3="${px}"] .w3me`)&&(st.pid&&P(st.pid)||st.spOf&&P(st.spOf))){const str=w3Str(st);TF.LS.set('sender',str);return {str}}
  const g=k=>((w.querySelector('#'+px+'_'+k)||{}).value||'').trim();const v={f:g('f'),l:g('l'),ft:g('ft'),man:1};
  if(!v.f||!v.l||!v.ft)return {err:L5('Gjej veten në listë, ose shkruaj emrin, mbiemrin dhe emrin e babait.','Such dich in der Liste, oder trag Vorname, Nachname und Vatersname ein.','Find yourself in the list, or enter first name, last name and father’s name.')};
  const str=v.f+' '+v.l+' · '+L5('babai','Vater','father')+': '+v.ft;TF.LS.set('sender3',v);TF.LS.set('sender',str);return {str}}
const QNONE=/^\s*(nuk e di|nuk e dij|nuk di|s['’]?e di|s['’]?e dij|nuk dihet|nuk e dime|askush|askush s['’]?e di|weiss (ich )?nicht|weiss es nicht|ich weiss es nicht|weiß (ich )?nicht|keine ahnung|unbekannt|k\.?\s?a\.?|unknown|don['’]?t know|i don['’]?t know|no idea|\?+|[-–—.]+|je ne sais pas|non lo so)\s*[.!]*\s*$/i;TF.QNONE=QNONE;
function qNext(){const R=QZ.run;R.i++;R.dec=0;R.txt=0;qDraw()}
async function qClick(e){const R=QZ.run;if(!R||R.busy)return;const it=R.list[R.i];const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-qfx')){okMark(R);TF.closeDlg();TF.fixSend();return}
  if(b.hasAttribute('data-qcph')){/* Foto: nie für Kinder, geht per WhatsApp an den Admin */const ad=admFirst();TF.pickPerson({title:L5('Foto e kujt?','Foto von wem?','Photo of whom?'),noKid:true,spouses:false,filter:p=>!p.hid&&!(TF.isMinor&&TF.isMinor(p)),onPick:id=>{const p=P(id);if(!p)return;const wa=admWa();const msg=L5('Foto për trungun familjar: ','Foto für den Stammbaum: ','Photo for the family tree: ')+TF.fullName(p)+(TF.years(p)?' ('+TF.years(p)+')':'');
      setTimeout(()=>TF.dialog({title:L5('Dërgo një foto','Ein Foto schicken','Send a photo'),body:`<p>${esc(wa.length>=8?L5(`Hapet WhatsApp me një mesazh të gatshëm për ${sqDat(ad)}. Shtoje foton atje dhe dërgoje.`,`WhatsApp öffnet sich mit einer fertigen Nachricht an ${ad}. Füge dort das Foto an und schick es ab.`,`WhatsApp opens with a ready message to ${ad}. Attach the photo there and send it.`):L5('Dërgoja foton administratorit të pemës.','Schick das Foto der Person, die den Baum führt.','Send the photo to the person who keeps the tree.'))}</p><p class="muted" style="font-size:14px">${esc(msg)}</p>`,actions:[...(wa.length>=8?[{label:L5('Hap WhatsApp','WhatsApp öffnen','Open WhatsApp'),fn:()=>{window.open('https://wa.me/'+wa+'?text='+encodeURIComponent(msg),'_blank','noopener')}}]:[]),{label:TF.t('close'),kind:'line'}]}),120)}});return}
  if(b.hasAttribute('data-qckj')){TF.pickPerson({title:L5('Për kë është kujtimi?','Für wen ist die Erinnerung?','Who is the memory about?'),noKid:true,spouses:false,filter:p=>!!(p.dy||p.dd||p.dec)&&!p.hid,onPick:id=>{if(id&&TF.kujForm)setTimeout(()=>TF.kujForm(id),120)}});return}
  if(b.hasAttribute('data-qundo')){qUndo();return}
  if(b.hasAttribute('data-qallok')&&R.walk){okMark(R,1);R.allOk=1;qDraw();return}
  if(b.hasAttribute('data-qallok')){const p=P(R.chk);if(p){S.fixQ=S.fixQ||[];let o=S.fixQ.find(y=>y.id===p.id&&y.f==='rel');if(o&&!o.parts)o.parts={old:o.b};if(!o){o={id:p.id,f:'rel',a:'',b:'',parts:{}};S.fixQ.push(o)}o.parts.ok=resTxt(resOf(R,p.id));o.b=Object.values(o.parts).join(' · ');o.qk=Object.keys(o.parts);TF.LS.set('fixQ',S.fixQ.slice(0,300));TF.fxBar();R.allOk=1}qDraw();return}
  if(!it)return;
  if(b.hasAttribute('data-qskip')){const r0=JSON.parse(JSON.stringify(R.res||{}));if(it.k==='chk'&&chkCounts(it,P(it.pid))){chkRes(R,it.key,'u');R.undo.push({kind:'skip',key:it.key,at:R.i,res:r0,soft:1})}QZ.sess.add(it.key);qNext();return}
  if(b.hasAttribute('data-qidk')){const r0=JSON.parse(JSON.stringify(R.res||{}));if(it.k==='chk'&&chkCounts(it,P(it.pid)))chkRes(R,it.key,'u');qSkipSet(it.key,120);R.undo.push({kind:'skip',key:it.key,at:R.i,res:r0});qNext();return}
  if(b.hasAttribute('data-qdec')){R.dec=+b.dataset.qdec;qDraw();return}
  if(b.hasAttribute('data-qkids')){qKidsAdd(it,'');return}
  if(R.box.querySelector('#qw_f')){const r=who3Get(R.box,'qw');if(r.err){qErr(r.err);R.box.querySelector('#qw_f').focus();return}R.me=r.str}
  const me=R.box.querySelector('#qc_me');if(me){const v=me.value.trim();if(!v){qErr(L5('Shkruaj emrin tënd.','Bitte deinen Namen eintragen.','Please enter your name.','Indiquez votre nom.','Scrivi il tuo nome.'));me.focus();return}TF.LS.set('sender',v)}
  if(it.k==='chk'&&it.f==='card'){if(cardClick(R,it,b))return}
  if(it.k==='chk'&&(it.f==='kidl'||it.f==='next')){walkClick(R,it,b);return}
  if(it.k==='chk'){if(b.hasAttribute('data-qcy')){chkAnswer(R,it,'yes');return}if(b.hasAttribute('data-qcn')){chkAnswer(R,it,'open');return}if(b.hasAttribute('data-qcd')){chkAnswer(R,it,'dead');return}if(b.hasAttribute('data-qcg')){chkAnswer(R,it,'g');return}if(b.hasAttribute('data-qcl')){chkAnswer(R,it,'live');return}if(b.dataset.qpl!=null){const i=R.box.querySelector('#qc_in');if(i){i.value=b.dataset.qpl;chkAnswer(R,it,'save')}return}if(b.hasAttribute('data-qsave')){chkAnswer(R,it,'save');return}return}
  const opts=qOpts(it,TF.lang);
  if(b.dataset.qy){await qAnswer(it,'',b.dataset.qy);return}
  if(b.dataset.qo!=null){const o=opts[+b.dataset.qo];if(!o)return;if(o.then){if(S.canWrite){qKidsAdd(it,'');return}R.txt='kids';R.c=o.v;qDraw();return}await qAnswer(it,o.v,o.v?o.l:o.l);return}
  if(b.hasAttribute('data-qsave')){const v=(R.box.querySelector('#qc_in')||{}).value||'';if(!v.trim()){R.box.querySelector('#qc_in')?.focus();return}await qAnswer(it,R.txt==='kids'?R.c:'',v.trim());return}}
function qKidsAdd(it,pre){const R=QZ.run;TF.multiAdd(it.pid,{pre:pre?TF.kidsPre(it.pid,pre):'',onDone:()=>{R.n++;R.undo=[];R.i++;R.dec=0;R.txt=0;setTimeout(qOpen,350)}})}
async function qAnswer(it,c,txt,force,spId){const R=QZ.run;const p=P(it.pid);if(!p)return qNext();const at=R.i;let ins=false;
  const follow=()=>{if(it.k==='alive'&&c==='d'&&!p.dy&&!p.dd){R.list.splice(R.i+1,0,{pid:it.pid,k:'dy',key:it.pid+':dy'});ins=true}};
  if((it.k==='by'||it.k==='dy')&&c!=='unk'){const y=+(String(txt||c).match(/\b(1[6-9]\d\d|20\d\d)\b/)||[])[1]||0;if(y){const ck=qYearCheck(p,it.k,y);if(ck&&ck.err){qErr(ck.err);return}if(ck&&ck.odd&&!force){qErr(ck.odd,()=>qAnswer(it,c,txt,true));return}}}
  if(it.k==='sp'&&!c){if(QNONE.test(txt||'')){qErr(L5('Nëse askush nuk e di emrin, prek «Askush s’e di».','Wenn niemand den Namen weiss, tippe auf «Weiss niemand».','If nobody knows the name, tap «Nobody knows».','Si personne ne connaît le nom, touchez « Personne ne sait ».','Se nessuno conosce il nome, tocca «Nessuno lo sa».'));return}
    if(S.canWrite&&!spId&&!force&&TF.spMatches){const mm=TF.spMatches(txt,p.id);if(mm.length){qSpPick(it,txt,mm);return}}}
  if(S.canWrite){const r=qPatch(p,it.k,c,txt);if(!r){qErr(L5('Kjo përgjigje nuk u kuptua.','Diese Antwort ist nicht lesbar.','This answer could not be read.','Réponse illisible.','Risposta non leggibile.'));return}
    if(r.same){qSkipSet(it.key,730);R.undo.push({kind:'skip',key:it.key,at,cnt:1});R.n++;qNext();return}
    if(r.kids){qKidsAdd(it,r.txt);return}
    if(spId&&P(spId)){r.p.spId=spId;r.p.sp=TF.fullName(P(spId))}
    R.busy=1;const before={...p};const ok=await TF.put(r.p,true);R.busy=0;if(!ok){qErr(t('saveErr'));return}
    follow();R.undo.push({kind:'put',before,id:p.id,at,ins});R.n++;TF.refresh();qNext();return}
  const fx=qFix(p,it.k,c,txt);if(!fx.length){qErr(L5('Kjo përgjigje nuk u kuptua.','Diese Antwort ist nicht lesbar.','This answer could not be read.','Réponse illisible.','Risposta non leggibile.'));return}
  S.fixQ=S.fixQ||[];/* Stand vor der Antwort merken: «Rückgängig» holt genau ihn zurück, frühere Bemerkungen bleiben */const fq0=JSON.parse(JSON.stringify(S.fixQ));fx.forEach(x=>{const a=x.f==='rel'||x.f==='alv'||x.f==='spx'?'':TF.curVal?TF.curVal(p,x.f):'';const old=x.f==='rel'?S.fixQ.find(y=>y.id===p.id&&y.f==='rel'):null;if(old){old.b+=' · '+x.b;old.qk=[].concat(old.qk||[],it.key)}else{S.fixQ=S.fixQ.filter(y=>!(y.id===p.id&&y.f===x.f));S.fixQ.push({id:p.id,f:x.f,a,b:x.b,qk:[it.key]})}});
  TF.LS.set('fixQ',S.fixQ.slice(0,300));TF.fxBar();qAnsSet(it.key,true);follow();R.undo.push({kind:'fix',id:p.id,fs:fx.map(x=>x.f),fq:fq0,key:it.key,at,ins});R.n++;qNext()}

/* ---- Runde 8: «Stimmt etwas nicht?» – eine Frage pro Bildschirm, mit dem heutigen Stand ---- */
const CHK=[['n','Emri','Name','Name'],['g','Gjinia','Geschlecht','Gender'],['b','Lindja','Geburt','Birth'],['alive','Gjallë?','Lebt noch?','Still alive?'],['dy','Vdekja','Tod','Death'],['pl','Vendlindja','Geburtsort','Place of birth'],['res','Vendbanimi','Wohnort','Residence'],['sp','Bashkëshorti/ja','Ehepartner/in','Spouse'],['job','Puna','Beruf','Job'],['par','Prindërit','Eltern','Parents'],['kids','Fëmijët','Kinder','Children'],['sib','Vëllezërit dhe motrat','Geschwister','Siblings'],['oth','Diçka tjetër?','Noch etwas?','Anything else?']];
const chkL=f=>{const x=CHK.find(y=>y[0]===f)||[f,f,f,f];return L5(x[1],x[2],x[3])};
const gOn=()=>!!(window.TF_CLOUD&&window.TF_dlMode==='none'&&!window.TF_CHECK&&!S.canWrite);
function chkCur(p,f){const dead=!!(p.dy||p.dd||p.dec);
  if(f==='n')return TF.fullName(p);if(f==='g')return p.g==='m'?t('gM'):p.g==='f'?t('gF'):'';
  if(f==='b')return p.bd?(TF.fmtDate?TF.fmtDate(p.bd):p.bd):(p.by||'');if(f==='alive')return dead?L5('Ka ndërruar jetë','Verstorben','Passed away'):L5('Admin','Lebt','Alive');
  if(f==='dy')return p.dd?(TF.fmtDate?TF.fmtDate(p.dd):p.dd):(p.dy||'');if(f==='pl')return p.pl?TF.place(p.pl):'';if(f==='res')return p.res?TF.place(p.res):'';
  if(f==='sp')return p.spId&&P(p.spId)?TF.fullName(P(p.spId)):(p.sp||'');if(f==='job')return p.job?(TF.trText?TF.trText(p.job):p.job):'';
  if(f==='par'){const pa=P(p.p);const mo=gOn()?'':p.mo&&P(p.mo)?TF.fullName(P(p.mo)):(p.mt||'');return [pa?TF.fullName(pa):(p.ft||''),mo].filter(Boolean).join(' · ')}
  if(f==='kids'){const ks=TF.kidsOf(p.id).map(P).filter(Boolean);return ks.map(k=>k.hid?L5('Fëmijë','Kind','Child'):k.n).join(', ')}
  if(f==='sib'){const sb=(TF.siblings?TF.siblings(p.id):[]).map(P).filter(Boolean);return sb.map(k=>k.hid?L5('Fëmijë','Kind','Child'):k.n).join(', ')}
  return ''}
function chkList(pid,o){o=o||{};const p=P(pid);if(!p)return [];const dead=!!(p.dy||p.dd||p.dec);const minor=TF.isMinor?TF.isMinor(p):false;const walk=!!window.TF_CHECK;const path=o.path||[pid];
  const l=CHK.map(x=>x[0]).filter(f=>!(f==='dy'&&!dead)&&!(f==='res'&&dead)&&!((f==='sp'||f==='job')&&minor)&&!(f==='alive'&&dead)&&!(f==='sib'&&!chkCur(p,'sib'))&&!(walk&&f==='kids')&&!(o.from&&(f==='par'||f==='sib'))&&!(gOn()&&(['pl','res','sp','job'].includes(f)||(f==='b'&&!dead)))).map(f=>({pid,k:'chk',f,key:pid+':chk:'+f,chk:1,path}));
  /* Prüf-Link: alles auf einer Karte, ein Tipp auf eine Zeile öffnet nur diese Frage */
  if(walk&&!o.seq&&l.length>1){const fs=l.map(x=>x.f);l.splice(0,l.length,{pid,k:'chk',f:'card',key:pid+':chk:card',chk:1,path,fs})}
  /* Prüf-Link: nach der Person ihre Kinder, dann «Mit wem machen wir weiter?» – so geht man eine ganze Linie hinunter */
  if(walk){l.push({pid,k:'chk',f:'kidl',key:pid+':chk:kidl',chk:1,path},{pid,k:'chk',f:'next',key:pid+':chk:next',chk:1,path})}
  return l}
window.TF_qCheck=pid=>{const p=P(pid);if(!p||p.hid)return;const list=chkList(pid);if(!list.length)return;const added={};try{const st=window.TF_CHKST||{};(window.TF_chkMine?window.TF_chkMine():[]).forEach(x=>{if(x.k!=='k'||x.fx||!x.p||!x.n)return;if((st[x.id]||{}).st==='no')return;if(TF.kidsOf(x.p).map(P).some(k=>k&&wN(k.n)===wN(x.n)))return;const a=(added[x.p]=added[x.p]||[]);if(!a.some(y=>wN(y.n)===wN(x.n)))a.push({n:x.n,g:x.g||''})})}catch(e){}
  QZ.run={h:null,list,i:0,undo:[],dec:0,txt:0,n:0,chk:pid,walk:!!window.TF_CHECK,added,sent:0,okp:{}};qOpen()};
const wPath=it=>it.path&&it.path.length>1?`<p class="qc-path">${it.path.map(id=>esc(P(id)?P(id).n:'')).join(' <span>→</span> ')}</p>`:'';
const wYrs=k=>{const y=TF.years?TF.years(k):'';return y};
function walkDraw(R,it,p){const kids=TF.kidsOf(p.id).map(P).filter(Boolean),add=R.added[p.id]||[];const pre=wPath(it)+'<p class="qc-err" id="qc_err" role="alert" hidden></p>';
  if(it.f==='kidl'&&R.txt==='add'){const on=(k,v)=>R[k]===v?' on':'';
    return pre+`<h2 class="qc-q">${esc(L5('Kush mungon?','Wer fehlt?','Who is missing?'))}</h2><div class="wform">
    <label class="f"><span>${esc(L5('Emri','Vorname','First name'))}</span><input type="text" id="wa_n" maxlength="40" autocomplete="off"></label>
    <div class="qc-o two"><button type="button" class="qc-b${on('wg','m')}" data-wg="m">${esc(L5('Djalë','Sohn','Son'))}</button><button type="button" class="qc-b${on('wg','f')}" data-wg="f">${esc(L5('Vajzë','Tochter','Daughter'))}</button></div>
    <label class="f"><span>${esc(L5('Viti i lindjes','Geburtsjahr','Year of birth'))} <small class="muted">· ${esc(L5('nëse e di','wenn du es weisst','if you know'))}</small></span><input type="text" id="wa_by" inputmode="numeric" maxlength="4" autocomplete="off"></label>
    <div class="qc-o two"><button type="button" class="qc-b${on('wal','y')}" data-wal="y">${esc(L5('Admin','Lebt','Alive'))}</button><button type="button" class="qc-b${on('wal','n')}" data-wal="n">${esc(L5('Ka ndërruar jetë','Verstorben','Passed away'))}</button></div>
    <label class="f"><span>${esc(L5('Ku jeton?','Wo lebt sie oder er?','Where do they live?'))}</span><input type="text" id="wa_res" maxlength="60" autocomplete="off"></label>
    <label class="f"><span>${esc(L5('Bashkëshorti ose bashkëshortja','Ehepartner/in','Spouse'))}</span><input type="text" id="wa_sp" maxlength="80" autocomplete="off"></label>
    <label class="f"><span>${esc(L5('Fëmijët e tij ose të saj','Seine oder ihre Kinder','Their children'))} <small class="muted">· ${esc(L5('emrat, me presje','Namen, mit Komma','names, with commas'))}</small></span><input type="text" id="wa_kids" maxlength="300" autocomplete="off"></label>
    <div class="row"><button type="button" class="btn" data-wsave>${ico('plus')}${esc(L5('Shto','Hinzufügen','Add'))}</button><button type="button" class="btn line" data-wcancel>${esc(L5('Anulo','Abbrechen','Cancel'))}</button></div></div>`}
  if(it.f==='kidl'&&R.txt==='ord')return pre+`<h2 class="qc-q">${esc(L5('Si është renditja e saktë?','Wie ist die richtige Reihenfolge?','What is the right order?'))}</h2><div class="qc-t col"><textarea id="qc_in" rows="3" maxlength="400" placeholder="${esc(kids.map(k=>k.n).join(', '))}"></textarea><button class="btn sm" data-wordsave>${esc(t('save'))}</button></div>`;
  if(it.f==='kidl'){const li=kids.map(k=>k.hid?`<li>${TF.av(k.id,30)}<span><b>${esc(k.n)}</b></span></li>`:`<li><button type="button" class="wkb" data-wgo="${esc(k.id)}">${TF.av(k.id,30)}<span><b>${esc(k.n)}</b>${[wYrs(k),k.pl?TF.place(k.pl):''].filter(Boolean).length?` <small>${esc([wYrs(k),k.pl?TF.place(k.pl):''].filter(Boolean).join(' · '))}</small>`:''}</span><i aria-hidden="true">›</i></button></li>`).join('')+add.map(a=>`<li class="new"><span class="av ${a.g==='f'?'f':''}" style="--s:30px">${esc((a.n[0]||'?').toUpperCase())}</span><span><b>${esc(a.n)}</b> <small class="badge">${esc(L5(a.g==='f'?'e re, u dërgua':'i ri, u dërgua','neu, gesendet','new, sent'))}</small></span></li>`).join('');
    return pre+`<h2 class="qc-q">${esc(L5('Fëmijët e '+(p.g==='f'?qGenF(p.n):TF.genit?TF.genit(p.n):p.n),'Die Kinder von '+p.n,'The children of '+p.n))}</h2>${li?`<ol class="wk">${li}</ol>`:`<p class="qc-cur">${esc(L5('Nuk ka asnjë fëmijë në pemë.','Im Baum stehen keine Kinder.','No children in the tree.'))}</p>`}
    <div class="qc-o"><button type="button" class="qc-b" data-qn data-wy><kbd>1</kbd>${esc(kids.length>1?L5(`Po, të ${kids.length} janë të saktë`,`Ja, alle ${kids.length} stimmen`,`Yes, all ${kids.length} are right`):kids.length||add.length?L5('Po, janë të gjithë','Ja, das sind alle','Yes, that is all of them'):L5('Po, nuk ka fëmijë','Ja, keine Kinder','Yes, no children'))}</button>${kids.some(k=>!k.hid)?`<p class="muted sm" style="margin:2px 0 0">${esc(L5('Prek një fëmijë për ta kontrolluar më me kujdes.','Tippe auf ein Kind, um es genauer zu prüfen.','Tap a child to check it more closely.'))}</p>`:''}<button type="button" class="qc-b" data-qn data-wadd><kbd>2</kbd>${esc(L5('Mungon dikush','Es fehlt jemand','Someone is missing'))}</button>${kids.length>1?`<button type="button" class="qc-b" data-qn data-word><kbd>3</kbd>${esc(L5('Renditja nuk është e saktë','Die Reihenfolge stimmt nicht','The order is wrong'))}</button>`:''}</div>`}
  /* next */
  const go=kids.filter(k=>!k.hid);
  return pre+`<h2 class="qc-q">${esc(L5('Me kë vazhdojmë?','Mit wem machen wir weiter?','Who do we continue with?'))}</h2><p class="qc-cur">${esc(L5('Zgjidh një fëmijë të '+(p.g==='f'?qGenF(p.n):TF.genit?TF.genit(p.n):p.n)+', ose ndalo për sot.','Wähle ein Kind von '+p.n+', oder hör für heute auf.','Pick a child of '+p.n+', or stop for today.'))}</p>
    <div class="qc-o wgo">${go.map((k,i)=>`<button type="button" class="qc-b" data-qn data-wgo="${esc(k.id)}"><kbd>${i+1}</kbd>${esc(k.n)}${TF.kidsOf(k.id).length?` <small>· ${TF.kidsOf(k.id).length} ${esc(L5('fëmijë',qPl(TF.kidsOf(k.id).length,'Kind','Kinder'),qPl(TF.kidsOf(k.id).length,'child','children')))}</small>`:''}</button>`).join('')}
    ${add.map(a=>`<span class="qc-b dis">${esc(a.n)} <small>· ${esc(L5(a.g==='f'?'e re: fëmijët e saj i shkrove te formulari':a.g==='m'?'i ri: fëmijët e tij i shkrove te formulari':'i ri/e re: fëmijët i shkrove te formulari','neu: die Kinder stehen im Formular','new: their children are in the form'))}</small></span>`).join('')}
    <button type="button" class="qc-b end" data-qn data-wend><kbd>${go.length+1}</kbd>${esc(L5('Mjafton për sot','Für heute genug','Enough for today'))}</button></div>`}
const wN=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
function walkClick(R,it,b){const p=P(it.pid);if(!p)return;const sel=b.dataset;
  if(sel.wy!==undefined){const snap=chkSnap(R);R.ok=(R.ok||0)+1;R.undo.push(snap);
    /* «Alle stimmen»: pro Kind «auf einen Blick geprüft», nicht «alles stimmt» */S.fixQ=S.fixQ||[];TF.kidsOf(p.id).map(P).filter(k=>k&&!k.hid).forEach(k=>{if(S.fixQ.some(y=>y.id===k.id&&!(y.f==='rel'&&y.parts&&(y.parts.glance||y.parts.ok))))return;let o=S.fixQ.find(y=>y.id===k.id&&y.f==='rel');if(o&&!o.parts)o.parts={old:o.b};if(!o){o={id:k.id,f:'rel',a:'',b:'',parts:{}};S.fixQ.push(o)}if(o.parts.ok)return;o.parts.glance=L5('U kontrollua me një shikim: emri, viti, vendi','Auf einen Blick geprüft: Name, Jahr, Ort','Checked at a glance: name, year, place');o.b=Object.values(o.parts).join(' · ');o.qk=Object.keys(o.parts)});TF.LS.set('fixQ',S.fixQ.slice(0,300));TF.fxBar();qNext();return}
  if(sel.wadd!==undefined){R.txt='add';R.wg='';R.wal='y';qDraw();setTimeout(()=>R.box.querySelector('#wa_n')?.focus(),40);return}
  if(sel.word!==undefined){R.txt='ord';qDraw();return}
  if(sel.wcancel!==undefined){R.txt=0;qDraw();return}
  if(sel.wg){R.wg=sel.wg;R.box.querySelectorAll('[data-wg]').forEach(x=>x.classList.toggle('on',x===b));return}
  if(sel.wal){R.wal=sel.wal;R.box.querySelectorAll('[data-wal]').forEach(x=>x.classList.toggle('on',x===b));return}
  if(sel.wordsave!==undefined){const v=(R.box.querySelector('#qc_in')||{}).value||'';if(!v.trim()){qErr(L5('Shkruaj renditjen.','Bitte die Reihenfolge eintragen.','Please enter the order.'));return}const snap=chkSnap(R);R.undo.push(snap);R.txt=0;chkPush(p,it,[{f:'rel',b:L5('Renditja e fëmijëve','Reihenfolge der Kinder','Order of the children')+': '+v.trim()}]);return}
  if(sel.wsave!==undefined){const g=id=>((R.box.querySelector(id)||{}).value||'').trim();const n=g('#wa_n'),by=g('#wa_by');
    if(!n){qErr(L5('Shkruaj emrin.','Bitte den Vornamen eintragen.','Please enter the first name.'));return}if(!R.wg){qErr(L5('Zgjidh: djalë apo vajzë.','Bitte wählen: Sohn oder Tochter.','Please choose: son or daughter.'));return}
    if(by&&(!/^\d{4}$/.test(by)||+by>QY||+by<1850)){qErr(L5('Viti nuk është i saktë.','Das Jahr stimmt nicht.','The year is not right.'));return}
    if(TF.kidsOf(p.id).map(P).some(k=>k&&wN(k.n)===wN(n))||(R.added[p.id]||[]).some(a=>wN(a.n)===wN(n))){qErr(L5(n+' është tashmë në listë.',n+' steht schon in der Liste.',n+' is already on the list.'));return}
    const sp=TF.spouseOf?TF.spouseOf(p)||'':'';const d={id:'k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,ln:p.g==='m'?(p.ln||''):'',g:R.wg,ft:p.g==='m'?TF.fullName(p):sp,mt:p.g==='f'?TF.fullName(p):sp,par:p.id,b:by,life:R.wal==='n'?'d':'a',res:g('#wa_res'),sp:g('#wa_sp'),kids:g('#wa_kids'),src:'family',who:TF.LS.get('sender','')||R.me||'',t:Date.now(),st:'pending'};
    b.disabled=true;putK('kontribute',d,true).then(ok=>{b.disabled=false;if(!ok){qErr(L5('Nuk u dërgua. Provo përsëri.','Nicht gesendet. Bitte nochmals versuchen.','Not sent. Please try again.'));return}
      (R.added[p.id]=R.added[p.id]||[]).push({n,g:R.wg});R.sent++;R.n++;R.txt=0;TF.toast(L5('Faleminderit! '+n+' u dërgua.','Danke! '+n+' ist gesendet.','Thank you! '+n+' was sent.'));qDraw()});return}
  if(sel.wgo){const k=P(sel.wgo);if(!k)return;const snap=chkSnap(R);R.undo.push(snap);const items=chkList(k.id,{from:true,path:[...(it.path||[p.id]),k.id]});R.list.splice(R.i+1,0,...items);qNext();return}
  if(sel.wend!==undefined){const snap=chkSnap(R);R.undo.push(snap);R.list=R.list.slice(0,R.i+1);qNext();return}}
function chkDraw(R,it,p){if(it.f==='kidl'||it.f==='next')return walkDraw(R,it,p);if(it.f==='card')return cardDraw(R,it,p);const cur=chkCur(p,it.f);const lg=TF.lang;const open=R.txt==='chk';
  const q=it.f==='oth'?L5('A ka diçka tjetër që duhet ndrequr?','Gibt es noch etwas, das nicht stimmt?','Is there anything else that is not right?'):it.f==='alive'?L5('A jeton ende?','Lebt diese Person noch?','Is this person still alive?'):cur||it.f==='g'?L5('A është e saktë?','Stimmt das?','Is this right?'):L5('A e di?','Weisst du es?','Do you know it?');const mine=chkMine(p,it);
  let body='';
  if(it.f==='oth'){body=`<div class="qc-t col"><textarea id="qc_in" rows="3" maxlength="500" placeholder="${esc(L5('Shkruaj këtu…','Hier schreiben…','Write here…'))}"></textarea><button class="btn sm" data-qsave>${esc(t('save'))}</button></div>`}
  else if(it.f==='alive'){body=`<div class="qc-o"><button type="button" class="qc-b" data-qn data-qcy><kbd>1</kbd>${esc(L5('Po, jeton','Ja, lebt noch','Yes, alive'))}</button><button type="button" class="qc-b" data-qn data-qcd><kbd>2</kbd>${esc(L5('Jo, ka ndërruar jetë','Nein, verstorben','No, passed away'))}</button></div>`}
  else if(it.f==='g'){body=`<div class="qc-o"><button type="button" class="qc-b" data-qn data-qcy><kbd>1</kbd>${esc(L5('Po, është e saktë','Ja, stimmt','Yes, right'))}</button><button type="button" class="qc-b" data-qn data-qcg="${p.g==='m'?'f':'m'}"><kbd>2</kbd>${esc(L5('Jo: ','Nein: ','No: ')+(p.g==='m'?t('gF'):t('gM')).toLowerCase())}</button></div>`}
  else if(!open){body=`<div class="qc-o"><button type="button" class="qc-b" data-qn data-qcy><kbd>1</kbd>${esc(cur?L5('Po, është e saktë','Ja, stimmt','Yes, right'):L5('Nuk e di as unë','Weiss ich auch nicht','I don’t know either'))}</button><button type="button" class="qc-b" data-qn data-qcn><kbd>2</kbd>${esc(cur?L5('Jo, e saktë është …','Nein, richtig ist …','No, the right one is …'):L5('E di, po e shkruaj','Ich weiss es, ich schreibe es','I know it, I’ll write it'))}</button>${it.f==='dy'&&(p.dy||p.dd||p.dec)?`<button type="button" class="qc-b" data-qn data-qcl><kbd>3</kbd>${esc(L5('Ky person jeton ende','Diese Person lebt noch','This person is still alive'))}</button>`:''}</div>`}
  else if(it.f==='n'){body=`<div class="qc-t col"><label class="f"><span>${esc(L5('Emri','Vorname','First name'))}</span><input type="text" id="qc_n" maxlength="60" value="${esc(((S.fixQ||[]).find(y=>y.id===p.id&&y.f==='n')||{}).b??(p.n||''))}"></label><label class="f"><span>${esc(L5('Mbiemri','Nachname','Last name'))}</span><input type="text" id="qc_ln" maxlength="60" value="${esc(((S.fixQ||[]).find(y=>y.id===p.id&&y.f==='ln')||{}).b??(p.ln||''))}"></label><button class="btn sm" data-qsave>${esc(t('save'))}</button></div>`}
  else body=`${it.f==='pl'||it.f==='res'?plChips(p,it.f):''}<div class="qc-t"><input type="text" id="qc_in" maxlength="200" ${it.f==='b'||it.f==='dy'?'inputmode="numeric" ':''}placeholder="${esc(it.f==='b'||it.f==='dy'?L5('Viti ose data, p.sh. 1952 ose 14.03.1952','Jahr oder Datum, z. B. 1952 oder 14.03.1952','Year or date, e.g. 1952 or 14.03.1952'):it.f==='kids'||it.f==='sib'?L5('Emrat, të ndarë me presje','Namen, mit Komma getrennt','Names, separated by commas'):L5('Shkruaj këtu…','Hier schreiben…','Write here…'))}"><button class="btn sm" data-qsave>${esc(t('save'))}</button></div>`;
  return `${wPath(it)}${gOn()?`<p class="qc-cur qc-gh">${esc(L5('Si mysafir nuk i sheh të gjitha të dhënat. Të pyesim vetëm për atë që sheh.','Als Gast siehst du nicht alle Angaben. Wir fragen nur, was du siehst.','As a guest you do not see all details. We only ask about what you see.'))}</p>`:''}<h2 class="qc-q">${it.f==='oth'||it.f==='alive'?'':esc(chkL(it.f))+': '}${esc(q)}</h2>${it.f!=='oth'&&it.f!=='alive'?`<p class="qc-cur">${cur?`${esc(L5('Tani shkruan','Jetzt steht','Now it says'))}: <b>${esc(cur)}</b>`:esc(L5('Ende nuk dihet.','Noch nicht bekannt.','Not known yet.'))}</p>`:''}${mine?`<p class="qc-cur qc-mine">${esc(L5('Ti ke shënuar','Du hast notiert','You noted'))}: <b>${esc(mine)}</b></p>`:''}<p class="qc-err" id="qc_err" role="alert" hidden></p><div class="qc-a">${body}</div>`}
/* Orte antippen: zuerst die der nächsten Verwandten, dann die häufigsten der Familie */
function cardDraw(R,it,p){const rows=it.fs.map(f=>{const key=p.id+':chk:'+f;const cur=f==='oth'?'':chkCur(p,f);const mine=chkMine(p,{f,key});const st=(R.res||{})[key];
    return `<li><button type="button" class="qc-row${mine?' mine':''}" data-crow="${f}"><span class="l">${esc(f==='oth'?L5('Diçka tjetër','Etwas anderes','Something else'):chkL(f))}</span><span class="v">${mine?'✎ '+esc(mine):cur?esc(cur):`<i>${esc(f==='oth'?L5('shkruaj këtu','hier schreiben','write here'):L5('nuk dihet ende','noch nicht bekannt','not known yet'))}</i>`}${st==='u'?` <small>· ${esc(L5('nuk e di','weiss nicht','don’t know'))}</small>`:''}</span><b aria-hidden="true">›</b></button></li>`}).join('');
  const anyMine=it.fs.some(f=>chkMine(p,{f,key:p.id+':chk:'+f}));if(R.factPend&&R.factPend.from!==p.id){R.fact={at:R.i,t:R.factPend.t};R.factPend=null}const fact=R.fact&&R.fact.at===R.i?R.fact.t:'';
  return `${wPath(it)}${fact?`<div class="qc-fact">${ico('star')}<p><b>${esc(L5('A e dije?','Wusstest du?','Did you know?'))}</b> ${esc(fact)}</p></div>`:''}${gOn()?`<p class="qc-cur qc-gh">${esc(L5('Si mysafir nuk i sheh të gjitha të dhënat. Të pyesim vetëm për atë që sheh.','Als Gast siehst du nicht alle Angaben. Wir fragen nur, was du siehst.','As a guest you do not see all details. We only ask about what you see.'))}</p>`:''}
    <h2 class="qc-q">${esc(L5('A është e gjitha e saktë?','Stimmt das alles?','Is all of this right?'))}</h2><p class="qc-err" id="qc_err" role="alert" hidden></p><ul class="qc-card">${rows}</ul>
    <p class="muted sm" style="margin:6px 0 0">${esc(L5('Nëse diçka nuk është e saktë, prek rreshtin.','Stimmt etwas nicht, tippe auf die Zeile.','If something is wrong, tap the line.'))}</p>
    <div class="qc-cardf"><button type="button" class="btn" data-cok>${ico('check')}${esc(anyMine?L5('Pjesa tjetër është e saktë','Der Rest stimmt','The rest is right'):L5('Po, gjithçka është e saktë','Ja, alles stimmt','Yes, everything is right'))}</button><button type="button" class="lnk" data-cseq>${esc(L5('Më mirë pyetje për pyetje','Lieber Frage um Frage','Rather one question at a time'))}</button></div>`}
function cardClick(R,it,b){const p=P(it.pid);if(!p)return true;
  if(b.dataset.crow){const f=b.dataset.crow;R.undo.push(chkSnap(R));R.list.splice(R.i,0,{pid:p.id,k:'chk',f,key:p.id+':chk:'+f,chk:1,path:it.path});R.txt=f==='oth'?0:0;qDraw();return true}
  if(b.hasAttribute('data-cseq')){R.undo.push(chkSnap(R));R.list.splice(R.i,1,...it.fs.map(f=>({pid:p.id,k:'chk',f,key:p.id+':chk:'+f,chk:1,path:it.path})));qDraw();return true}
  if(b.hasAttribute('data-cok')){R.undo.push(chkSnap(R));let any=0;it.fs.forEach(f=>{const x={pid:p.id,k:'chk',f,key:p.id+':chk:'+f};if(f==='oth'||!chkCounts(x,p)||chkMine(p,x)||(R.res||{})[x.key])return;chkRes(R,x.key,'y');any=1});
    if(any||it.fs.some(f=>(R.res||{})[p.id+':chk:'+f]==='y')){R.ok=(R.ok||0)+1;(R.okp=R.okp||{})[p.id]=1}
    factNext(R);const dead=!!(p.dy||p.dd||p.dec);if(it.fs.includes('alive')&&!dead&&!chkMine(p,{f:'alive',key:p.id+':chk:alive'})){chkPush(p,{f:'alive',key:p.id+':chk:alive'},[{f:'alv',b:String(QY)}],true);return true}
    qNext();return true}
  return false}
/* «Wusstest du?»: nur Zahlen, die die App selbst zählt; keine Kinder mit Namen, nichts über Ehen oder Tod */
function factsFor(pid){const p=P(pid);if(!p||p.hid||(TF.isMinor&&TF.isMinor(p)))return [];const out=[];const desc=id=>{let n=0;const w=x=>TF.kidsOf(x).forEach(k=>{n++;w(k)});w(id);return n};
  const fa=P(p.p);const d=desc(p.id),df=fa&&!fa.hid?desc(fa.id):0;
  if(d>1&&df>d)out.push(L5(`${p.n} ka ${d} pasardhës. Babai i ${p.g==='f'?'saj':'tij'}, ${fa.n}, ka ${df}.`,`${p.n} hat ${d} Nachkommen. ${p.g==='f'?'Ihr':'Sein'} Vater ${fa.n} hat ${df}.`,`${p.n} has ${d} descendants. ${p.g==='f'?'Her':'His'} father ${fa.n} has ${df}.`));
  else if(d>1)out.push(L5(`${p.n} ka ${d} pasardhës në pemë.`,`${p.n} hat ${d} Nachkommen im Baum.`,`${p.n} has ${d} descendants in the tree.`));
  const same=[...S.P.values()].filter(q=>!q.hid&&wN(q.n)===wN(p.n)).length;if(same>1)out.push(L5(`${same} persona në pemë quhen ${p.n}.`,`${same} Personen im Baum heissen ${p.n}.`,`${same} people in the tree are called ${p.n}.`));
  const ks=TF.kidsOf(p.id).length,gk=TF.kidsOf(p.id).reduce((a,k)=>a+TF.kidsOf(k).length,0);if(ks&&gk)out.push(L5(`${p.n} ka ${ks} fëmijë dhe ${gk} nipër e mbesa.`,`${p.n} hat ${ks} ${qPl(ks,'Kind','Kinder')} und ${gk} ${qPl(gk,'Enkelkind','Enkel')}.`,`${p.n} has ${ks} ${qPl(ks,'child','children')} and ${gk} ${qPl(gk,'grandchild','grandchildren')}.`));
  return out}
TF.factsFor=factsFor;
function factNext(R){/* höchstens nach jeder zweiten Person, nie zweimal der gleiche Satz */R.pc=(R.pc||0)+1;if(R.pc%2)return;const it=R.list[R.i];if(!it)return;
  const used=R.fUsed=R.fUsed||new Set();const f=factsFor(it.pid).find(x=>!used.has(x));if(!f)return;used.add(f);R.factPend={t:f,from:it.pid}}
function plChips(p,f){const cnt=new Map();for(const q of S.P.values()){if(q.hid)continue;[q.pl,q.res].forEach(v=>{v=String(v||'').trim();if(v)cnt.set(v,(cnt.get(v)||0)+1)})}
  const cur=String(p[f]||'').trim();const near=[p.p,p.mo,...TF.kidsOf(p.id),...(TF.siblings?TF.siblings(p.id):[])].map(P).filter(Boolean);const out=[];
  const add=v=>{v=String(v||'').trim();if(!v||v===cur||(cnt.get(v)||0)<2||out.includes(v))return;out.push(v)};
  near.forEach(q=>add(q[f]));[...cnt.entries()].sort((a,b)=>b[1]-a[1]).forEach(([v])=>add(v));
  const l=out.slice(0,6);return l.length?`<p class="qc-cur" style="margin:4px 0">${esc(L5('Prek një vend ose shkruaje:','Tippe einen Ort an oder schreib ihn:','Tap a place or write it:'))}</p><div class="qc-chips">${l.map(v=>`<button type="button" class="chip" data-qpl="${esc(v)}">${esc(TF.place?TF.place(v):v)}</button>`).join('')}</div>`:''}
function chkSave(R,it,p,c){const box=R.box;const fx=[];const v=String((box.querySelector('#qc_in')||{}).value||'').trim();
  if(it.f==='n'){const n=String((box.querySelector('#qc_n')||{}).value||'').trim(),ln=String((box.querySelector('#qc_ln')||{}).value||'').trim();if(!n){qErr(L5('Shkruaj emrin.','Bitte den Vornamen eintragen.','Please enter the first name.'));return null}
    if(n!==(p.n||''))fx.push({f:'n',b:n});if(ln!==(p.ln||''))fx.push({f:'ln',b:ln});if(!fx.length){return []}
    if(ln&&norm(n).endsWith(' '+norm(ln))){qErr(L5('Mbiemrin shkruaje vetëm te «Mbiemri».','Den Nachnamen bitte nur bei «Nachname» schreiben.','Please write the last name only under «Last name».'));return null}return fx}
  if(c==='g')return [{f:'g',b:box.querySelector('[data-qcg]')?.dataset.qcg||''}];
  if(c==='dead')return [{f:'dec',b:'1'}];
  if(c==='live')return [{f:'rel',b:chkL('dy')+': '+L5('Ky person jeton ende','Diese Person lebt noch','This person is still alive')}];
  if(!v){box.querySelector('#qc_in')?.focus();return null}
  if(it.f!=='oth'&&QNONE.test(v)){const r0=JSON.parse(JSON.stringify(R.res||{}));if(chkCounts(it,p))chkRes(R,it.key,'u');qSkipSet(it.key,120);R.undo.push({kind:'skip',key:it.key,at:R.i,res:r0});qNext();return null}
  if(it.f==='b'||it.f==='dy'){const iso=TF.parseDate?TF.parseDate(v):'';const yr=(v.match(/\b(1[6-9]\d\d|20\d\d)\b/)||[])[1];const val=iso&&iso.length===10?iso:yr;if(!val){qErr(L5('Ky vit nuk lexohet.','Dieses Jahr ist nicht lesbar.','This year cannot be read.'));return null}
    if(/^\s*\d{1,2}\.\d{1,2}\.\d{4}\s*$/.test(v)&&!(iso&&iso.length===10)){qErr(L5('Kjo datë nuk ekziston.','Dieses Datum gibt es nicht.','This date does not exist.'));return null}
    const ck=qYearCheck(p,it.f==='b'?'by':'dy',+String(val).slice(0,4));if(ck&&ck.err){qErr(ck.err);return null}if(ck&&ck.odd&&R.chkForce!==it.key+':'+val){qErr(ck.odd,()=>{R.chkForce=it.key+':'+val;chkAnswer(R,it,c)});return null}if(it.f==='b')return [{f:'b',b:val}];const r=[{f:'dy',b:String(val).slice(0,4)}];if(String(val).length===10)r.push({f:'rel',b:chkL('dy')+': '+String(val).split('-').reverse().join('.')});return r}
  if(it.f==='sp'&&csWord(v))return [{f:'cs',b:csWord(v)}];if(['pl','res','sp','job'].includes(it.f))return [{f:it.f,b:v}];
  return [{f:'rel',b:chkL(it.f)+': '+v}]}
const CHF={n:['n','ln'],g:['g'],b:['b'],dy:['dy'],alive:['alv','dec'],pl:['pl'],res:['res'],sp:['sp'],job:['job']};
function chkMine(p,it){const fq=S.fixQ||[];if(CHF[it.f]){const l=fq.filter(y=>y.id===p.id&&CHF[it.f].includes(y.f));if(it.f==='alive'&&l.some(y=>y.f==='alv'))return '';
    const rel=it.f==='dy'?fq.find(y=>y.id===p.id&&y.f==='rel'&&y.parts&&y.parts[it.key]):null;
    return l.map(y=>y.f==='dec'?L5('ka ndërruar jetë','verstorben','passed away'):y.f==='g'?(y.b==='m'?t('gM'):t('gF')):y.f==='b'&&TF.fmtDate&&String(y.b).length===10?TF.fmtDate(y.b):y.b).concat(rel?[rel.parts[it.key].replace(/^[^:]*:\s*/,'')]:[]).join(', ')}
  const r=fq.find(y=>y.id===p.id&&y.f==='rel'&&y.parts&&y.parts[it.key]);return r?r.parts[it.key].replace(/^[^:]*:\s*/,''):''}
function chkClear(p,it){S.fixQ=(S.fixQ||[]).filter(y=>!(y.id===p.id&&(CHF[it.f]||[]).includes(y.f)));S.fixQ.forEach(y=>{if(y.id===p.id&&y.f==='rel'&&y.parts&&y.parts[it.key]){delete y.parts[it.key];y.b=Object.values(y.parts).join(' · ');y.qk=Object.keys(y.parts)}});S.fixQ=S.fixQ.filter(y=>!(y.f==='rel'&&y.parts&&!y.b))}
const chkSnap=R=>({kind:'snap',fq:JSON.parse(JSON.stringify(S.fixQ||[])),list:R.list.slice(),at:R.i,n:R.n,ok:R.ok||0,res:JSON.parse(JSON.stringify(R.res||{}))});
/* pro Angabe merken: «Ja» (y) oder «Weiss nicht» (u). Leere Angaben und «Noch etwas?» zählen nicht. */
function chkCounts(it,p){if(!it||it.k!=='chk'||!p||['oth','kidl','next','card'].includes(it.f))return false;return ['g','alive'].includes(it.f)||!!chkCur(p,it.f)}
function chkRes(R,key,v){(R.res=R.res||{})[key]=v}
function resOf(R,pid){const y=[],u=[];const res=R.res||{};Object.keys(res).forEach(k=>{const m=k.split(':chk:');if(m[0]!==pid)return;(res[k]==='y'?y:u).push(chkL(m[1]))});return {y,u}}
function resTxt(r){return r.u.length?L5('Saktë: '+r.y.join(', ')+' · Nuk e di: '+r.u.join(', '),'Stimmt: '+r.y.join(', ')+' · Weiss nicht: '+r.u.join(', '),'Right: '+r.y.join(', ')+' · Don’t know: '+r.u.join(', ')):L5('E kontrollova: gjithçka është e saktë','Geprüft: alles stimmt','Checked: everything is right')}
/* Prüf-Link: jede Person, bei der alles stimmt, als «Geprüft» mitschicken */
function okMark(R,all){if(!R||!R.walk)return;const ids=new Set(R.list.map(x=>x.pid));S.fixQ=S.fixQ||[];
  for(const id of ids){const p=P(id);if(!p)continue;const r=resOf(R,id);if(!r.y.length)continue;/* nur übersprungen: gar nicht melden */
    if(S.fixQ.some(y=>y.id===id&&y.f!=='alv'&&!(y.f==='rel'&&y.parts&&Object.keys(y.parts).every(k=>k==='ok'||k==='glance'))))continue;
    let o=S.fixQ.find(y=>y.id===id&&y.f==='rel');if(o&&!o.parts)o.parts={old:o.b};if(!o){o={id,f:'rel',a:'',b:'',parts:{}};S.fixQ.push(o)}
    delete o.parts.glance;o.parts.ok=resTxt(r);o.b=Object.values(o.parts).join(' · ');o.qk=Object.keys(o.parts)}
  TF.LS.set('fixQ',S.fixQ.slice(0,300));TF.fxBar()}
function chkAnswer(R,it,c){const p=P(it.pid);if(!p){qNext();return}
  if(c==='open'){R.txt='chk';qDraw();setTimeout(()=>R.box.querySelector('#qc_n,#qc_in')?.focus(),40);return}
  if(c==='yes'){const snap=chkSnap(R);chkClear(p,it);if(chkCounts(it,p)){chkRes(R,it.key,'y');R.ok=(R.ok||0)+1;(R.okp=R.okp||{})[p.id]=1}R.undo.push(snap);if(it.f==='alive'){chkPush(p,it,[{f:'alv',b:String(QY)}],true);return}TF.LS.set('fixQ',(S.fixQ||[]).slice(0,300));TF.fxBar();qNext();return}
  const fx=chkSave(R,it,p,c);if(fx==null)return;const snap=chkSnap(R);if(!fx.length){R.undo.push(snap);chkClear(p,it);TF.LS.set('fixQ',(S.fixQ||[]).slice(0,300));TF.fxBar();qNext();return}R.undo.push(snap);if(R.res)delete R.res[it.key];
  if(c==='dead'){const at=R.i;R.list=R.list.filter((x,j)=>!(j>at&&x.pid===p.id&&(x.f==='res'||x.f==='dy')));R.list.splice(at+1,0,{pid:p.id,k:'chk',f:'dy',key:p.id+':chk:dy',chk:1})}
  chkPush(p,it,fx)}
function chkPush(p,it,fx,quiet){const R=QZ.run;S.fixQ=S.fixQ||[];chkClear(p,it);
  fx.forEach(x=>{const a=x.f==='rel'||x.f==='alv'?'':TF.curVal?TF.curVal(p,x.f):'';
    if(x.f==='rel'){let o=S.fixQ.find(y=>y.id===p.id&&y.f==='rel');if(o&&!o.parts){o.parts={old:o.b}}if(!o){o={id:p.id,f:'rel',a:'',b:'',parts:{}};S.fixQ.push(o)}o.parts[it.key]=x.b;o.b=Object.values(o.parts).join(' · ');o.qk=Object.keys(o.parts)}
    else{S.fixQ=S.fixQ.filter(y=>!(y.id===p.id&&y.f===x.f));S.fixQ.push({id:p.id,f:x.f,a,b:x.b,qk:[it.key]})}});
  if(fx.some(x=>x.f==='dy'))S.fixQ=S.fixQ.filter(y=>!(y.id===p.id&&y.f==='dec'));
  TF.LS.set('fixQ',S.fixQ.slice(0,300));TF.fxBar();if(!quiet)R.n++;else R.n=R.n;qNext()}
/* Partner-Name steht auch im Baum: nachfragen wie im Formular, Blutsverwandte ablehnen */
function qSpPick(it,txt,mm){const R=QZ.run;const p=P(it.pid);const e=R.box.querySelector('#qc_err');if(!e)return;
  e.innerHTML=`<b>${esc(L5('Ky emër është edhe në pemë.','Diesen Namen gibt es auch im Baum.','This name is also in the tree.','Ce nom figure aussi dans l’arbre.','Questo nome è anche nell’albero.'))}</b><span class="qc-spl"><button type="button" class="btn line sm" data-qsp="">${esc(L5('Dikush tjetër, nga jashtë fisit','Jemand anderes, angeheiratet','Someone else, by marriage','Quelqu’un d’autre, par alliance','Un’altra persona, acquisita'))}</button>${mm.slice(0,4).map(q=>`<button type="button" class="btn line sm" data-qsp="${esc(q.id)}">${esc(L5('Po, është','Ja, das ist','Yes, it is','Oui, c’est','Sì, è')+' '+TF.fullName(q)+(TF.parentName(q.id)?' ('+t('child_of',TF.parentName(q.id))+')':''))}</button>`).join('')}</span>`;e.hidden=false;e.style.color='var(--ink)';
  e.onclick=ev=>{const b=ev.target.closest('[data-qsp]');if(!b)return;const v=b.dataset.qsp;if(!v){qAnswer(it,'',txt,true);return}
    const ca=TF.commonAnc?TF.commonAnc(p.id,v):null;if(ca){const nm=TF.fullName(P(ca[0]));e.style.color='';e.textContent=L5(`Nuk mund të lidhen si çift: të dy janë të një gjaku, paraardhësi i përbashkët: ${nm}.`,`Das geht nicht: Beide sind blutsverwandt, gemeinsamer Vorfahre: ${nm}.`,`Not possible: both are blood relatives, common ancestor: ${nm}.`,`Impossible : les deux sont parents par le sang, ancêtre commun : ${nm}.`,`Non è possibile: sono parenti di sangue, antenato comune: ${nm}.`);return}
    qAnswer(it,'',txt,true,v)}}
async function qUndo(){const R=QZ.run;const u=R.undo.pop();if(!u)return;
  if(u.res)R.res=u.res;if(u.kind==='snap'){S.fixQ=u.fq;TF.LS.set('fixQ',S.fixQ);TF.fxBar();R.list=u.list;R.n=u.n;R.ok=u.ok;R.i=u.at;R.dec=0;R.txt=0;R.allOk=0;qDraw();return}
  if(u.kind==='put'){R.busy=1;await TF.put(u.before,true);R.busy=0;TF.refresh()}
  else if(u.kind==='fix'){S.fixQ=u.fq?u.fq:(S.fixQ||[]).filter(y=>!(y.id===u.id&&u.fs.includes(y.f)));TF.LS.set('fixQ',S.fixQ);TF.fxBar();qAnsSet(u.key,false)}
  else if(u.kind==='skip'){if(u.soft)QZ.sess.delete(u.key);else qSkipSet(u.key,0)}
  if(u.ins&&u.at!=null)R.list.splice(u.at+1,1);
  if(u.kind!=='skip'||u.cnt)R.n=Math.max(0,R.n-1);R.i=u.at!=null?u.at:Math.max(0,R.i-1);R.dec=0;R.txt=0;qDraw()}
/* ---- Dërgo degës: ein Link pro Familie (höchstens 30 Fragen) ---- */
function qOldest(fid){const ids=[];const walk=id=>{ids.push(id);TF.kidsOf(id).forEach(walk)};walk(fid);
  const c=ids.map(P).filter(p=>p&&!p.hid&&TF.alive(p)&&qAge(p)!=null&&qAge(p)>=18).sort((a,b)=>qAge(b)-qAge(a));return c[0]||null}
function qSendDlg(h){const items=qBuild().filter(x=>qIn(x,QZ.f)&&qBr(x.pid)===h);if(!items.length)return;const fams=new Map();items.forEach(x=>{const f=qFam(x.pid)||x.pid;if(!fams.has(f))fams.set(f,[]);fams.get(f).push(x)});
  const online=!!window.TF_qSend;let lg=TF.lang;const parts=[];
  [...fams.entries()].forEach(([f,l])=>{for(let i=0;i<l.length;i+=30)parts.push({f,l:l.slice(i,i+30),k:Math.floor(i/30)+1,of:Math.ceil(l.length/30)})});
  const row=(x,i)=>{const fp=P(x.f)||{};const o=qOldest(x.f);return `<div class="qs-r"><div><b>${esc(L5(`Familja e ${fp.g==='f'?qGenF(fp.n||''):TF.genit(fp.n||'')}`,`Familie ${fp.n||''}`,`${fp.n||''}’s family`,`Famille de ${fp.n||''}`,`Famiglia di ${fp.n||''}`))}${x.of>1?` · ${x.k}/${x.of}`:''}</b><small>${esc(L5(`${x.l.length} pyetje`,`${x.l.length} ${qPl(x.l.length,'Frage','Fragen')}`,`${x.l.length} ${qPl(x.l.length,'question','questions')}`,`${x.l.length} questions`,`${x.l.length} domande`))}</small>
    <input class="qs-to" data-qto="${i}" maxlength="60" value="${esc(o?TF.fullName(o):'')}" placeholder="${esc(L5('Kë pyet?','Wen fragen?','Whom to ask?','Qui demander ?','Chi chiedere?'))}" aria-label="${esc(L5('Kë pyet?','Wen fragen?','Whom to ask?','Qui demander ?','Chi chiedere?'))}"></div><button class="btn sm" data-qmk="${i}">${ico('chat')}${esc(online?L5('Krijo lidhjen','Link erstellen','Create link','Créer le lien','Crea il link'):'WhatsApp')}</button></div>`};
  TF.dialog({title:qBrName(h),wide:true,body:`<p class="muted">${esc(online?L5('Secila familje merr lidhjen e vet me pyetjet vetëm për të. I afërmi përgjigjet me një prekje.','Jede Familie bekommt ihren eigenen Link mit nur ihren Fragen. Der Verwandte antwortet mit einem Tipp.','Each family gets its own link with only its questions. The relative answers with one tap.','Chaque famille reçoit son propre lien avec ses questions. Le proche répond d’un geste.','Ogni famiglia riceve il suo link con le sue domande. Il parente risponde con un tocco.'):L5('Secila familje merr pyetjet e veta si tekst në WhatsApp.','Jede Familie bekommt ihre Fragen als Text per WhatsApp.','Each family gets its questions as text on WhatsApp.','Chaque famille reçoit ses questions par WhatsApp.','Ogni famiglia riceve le sue domande come testo su WhatsApp.'))}</p>
    <div class="f"><span>${esc(L5('Gjuha e pyetjeve','Sprache der Fragen','Language of the questions','Langue des questions','Lingua delle domande'))}</span><div class="seg wrap" id="qs_l">${['sq','de','en'].map(l=>`<button type="button" data-qsl="${l}" class="${l===lg?'on':''}">${l.toUpperCase()}</button>`).join('')}</div></div>
    <div class="qs-l">${parts.map(row).join('')}</div>`,actions:[{label:t('close'),kind:'line'}],
    onMount:w=>{w.querySelector('#qs_l').onclick=e=>{const b=e.target.closest('[data-qsl]');if(!b)return;lg=b.dataset.qsl;w.querySelectorAll('[data-qsl]').forEach(x=>x.classList.toggle('on',x===b))};
      w.querySelectorAll('[data-qmk]').forEach(b=>b.onclick=()=>{const x=parts[+b.dataset.qmk];const to=(w.querySelector(`[data-qto="${b.dataset.qmk}"]`)||{}).value||'';
        if(online){window.TF_qSend(x.l.map(it=>qItem(it,lg)),{to:to.trim(),lang:lg});return}
        const lines=[qL(lg,['Përshëndetje! Kam disa pyetje për pemën e familjes:','Hallo! Ich habe ein paar Fragen zum Familienbaum:','Hello! I have a few questions about the family tree:','Bonjour ! J’ai quelques questions sur l’arbre familial :','Ciao! Ho alcune domande sull’albero di famiglia:']),''];
        let last='';x.l.forEach(it=>{const p=P(it.pid)||{};if(it.pid!==last){lines.push('','*'+TF.fullName(p)+'*'+(qSub(it,lg)?' ('+qSub(it,lg)+')':''));last=it.pid}lines.push('• '+qQ(it,lg))});
        window.open('https://wa.me/?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener')})}})}
/* Korrekturen mit einem Klick (nur Admin) */
const fixGroups=()=>window.TF_fixGroups?window.TF_fixGroups():[];
async function applyFix(groups,btn){const prevs=[];let n=0;const total=groups.reduce((a,g)=>a+g.ch.length,0);const merged=new Map();
  for(const g of groups)for(const [p,c] of g.ch){const cur=merged.get(p.id)||{...P(p.id)};Object.assign(cur,c);merged.set(p.id,cur)}
  for(const [id,obj] of merged){const was={...P(id)};const ok=await TF.put(obj,true);if(!ok)break;prevs.push(was);n++;if(btn)btn.textContent=`${n} / ${merged.size}`}
  TF.refresh();const undo=prevs.length?()=>TF.undoAll(prevs.map(p=>()=>TF.put(p))):null;
  if(n<merged.size){if(btn)btn.disabled=false;TF.toast(L5(`U ndryshuan ${n} nga ${merged.size}. Provo përsëri.`,`${n} von ${merged.size} geändert. Bitte nochmals versuchen.`,`${n} of ${merged.size} changed. Please try again.`,`${n} sur ${merged.size} modifiées. Veuillez réessayer.`,`${n} di ${merged.size} modificate. Riprova.`),undo,{err:1});return}
  TF.confetti();TF.toast(L5(`U ${qPl(n,'ndryshua','ndryshuan')} ${n} ${qPl(n,'anëtar','anëtarë')}`,`${n} ${qPl(n,'Person','Personen')} geändert`,`${n} ${qPl(n,'person','people')} changed`,`${n} personnes modifiées`,`${n} persone modificate`),undo)}
function fixHTML(){if(!S.canWrite)return '';const G=fixGroups();if(!G.length)return '';
  return `<div class="card fixc" style="margin-bottom:18px"><h3>${ico('edit')} ${esc(L5('Korrigjime të sugjeruara','Vorgeschlagene Korrekturen','Suggested corrections','Corrections proposées','Correzioni suggerite'))}</h3>
    <p class="muted" style="margin:6px 0 12px">${esc(L5('Çdo grup ndryshohet me një klik. Pas ndryshimit mund ta kthesh mbrapa.','Jede Gruppe wird mit einem Klick geändert. Danach kannst du es rückgängig machen.','Each group is changed with one click. You can undo it afterwards.','Chaque groupe se corrige d\'un clic. Vous pouvez annuler ensuite.','Ogni gruppo si corregge con un clic. Puoi annullare dopo.'))}</p>
    ${G.map(g=>`<div class="fixr"><div><b>${esc(g.title)}</b><small class="muted">${esc(g.ex)} · ${g.ch.length} ${esc(L5('anëtarë','Personen','people','personnes','persone'))}</small></div><button class="btn sm line" data-fix="${g.k}">${esc(L5('Ndrysho','Ändern','Change','Corriger','Correggi'))}</button></div>`).join('')}
    ${G.length>1?`<button class="btn" data-fix="*" style="margin-top:12px">${ico('check')}${esc(L5('Ndrysho të gjitha','Alle ändern','Change all','Tout corriger','Correggi tutto'))}</button>`:''}</div>`}
{const _p=TF.RV.plotesimi;if(_p){TF.RV.plotesimi=()=>{const h=_p();const f=fixHTML();if(!f)return h;const i=h.indexOf('</div>',h.indexOf('class="ph"'));return i<0?f+h:h.slice(0,i+6)+f+h.slice(i+6)};
  const _pa=TF.RV.plotesimi_after;TF.RV.plotesimi_after=(v,...a)=>{_pa&&_pa(v,...a);v.querySelectorAll('[data-fix]').forEach(b=>b.onclick=async()=>{const G=fixGroups();const k=b.dataset.fix;const sel=k==='*'?G:G.filter(g=>g.k===k);if(!sel.length)return;v.querySelectorAll('[data-fix]').forEach(x=>x.disabled=true);await applyFix(sel,b);TF.renderView(false)})}}}
TF.fixGroups=fixGroups;

/* ---------- Über uns ---------- */
document.addEventListener('click',e=>{if(e.target.closest('#ab_anim')&&window.TF_startAnim){const sy=scrollY;window.TF_startAnim();const sa=document.getElementById('sa');if(!sa||!TF.layerOpen)return;
  /* Zurück beendet die Animation, «Rreth nesh» bleibt an der gleichen Stelle */
  let done=TF.layerOpen('anim',()=>{done=null;const el=document.getElementById('sa');if(el)el.click();setTimeout(()=>scrollTo(0,sy),20)});
  const mo=new MutationObserver(()=>{if(!document.getElementById('sa')){mo.disconnect();if(done){const d=done;done=null;d()}}});mo.observe(document.body,{childList:true})}});
TF.RV.rreth=()=>{const BX=(window.TF_BOOKTXT&&window.TF_BOOKTXT[TF.lang])||window.TF_BOOKTXT.sq;const j=P(S.meta.ownerMe)||[...S.P.values()].find(p=>false);
  const ph=`<img class="ab-ph" src="${TF.AS?TF.AS('art/jeton.jpg'):'art/jeton.jpg'}" alt="${esc(TF.S.meta.author||'')}" width="132" height="132">`;
  return `<div class="about"><div class="ab-head">${ph}<div><h1>${esc(BX.L.about)}</h1><p class="muted">${esc(t('ab_sub'))}</p></div></div>
  ${BX.about.map(([h,ps])=>`<section class="sec"><h2>${esc(h)}</h2>${ps.map(p=>`<p class="ab-p">${esc(p)}</p>`).join('')}</section>`).join('')}
  <section class="sec"><h2>${esc(BX.L.thanks)}</h2>${BX.thanks.map(p=>`<p class="ab-p">${esc(p)}</p>`).join('')}
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">${canSend()?`<button class="btn" data-go="kontribute">${ico('kontribute')}${esc(t('k_send'))}</button>`:''}<button class="btn line" id="ab_fb">${ico('star')}${esc(t('fb_send'))}</button>${window.TF_startAnim&&!TF.RM?`<button class="btn line" id="ab_anim">${ico('pema')}${esc(L5('Shiko përsëri hyrjen','Startbild nochmals anschauen','Watch the opening again','Revoir l’ouverture','Rivedi l’apertura'))}</button>`:''}</div></section>
  <div class="foot-band">${TF.band()}</div></div>`};
TF.RV.rreth_after=v=>{v.querySelector('#ab_fb')?.addEventListener('click',fbForm)};TF.fbForm=fbForm;

/* ---------- Statistik (ausführlich, wie die alte Version) ---------- */
/* Alter: genau, wenn das ganze Datum bekannt ist; sonst nur aus dem Jahrgang («rund») */
const yr=new Date().getFullYear();const age=p=>{if(!TF.alive(p))return null;if(p.bd&&/^\d{4}-\d{2}-\d{2}$/.test(p.bd)){const n=new Date(),b=p.bd;let a=n.getFullYear()-(+b.slice(0,4));const md=String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');if(md<b.slice(5))a--;return a}return p.by?yr-(+p.by):null};
const ageTxt=p=>{const a=age(p);if(a==null)return '';return p.bd?String(a):L5('rreth ','rund ','about ','env. ','circa ')+a};
TF.RV.statistika=()=>{const g=TF.guard();if(g)return g;const all=[...S.P.values()];const d=D();
  /* Familien-Version: Kinder sind versteckt, darum kommen Altersgruppen, Durchschnitt und Orte als fertige Summen mit */
  const ST=window.TF_OFFLINE&&window.TF_DATA&&window.TF_DATA.stats||null;
  const living=all.filter(p=>TF.alive(p)),dead=all.length-living.length;const ages=living.map(age).filter(a=>a!=null&&a>=0&&a<120);const avgAge=ST?ST.avg:ages.length?Math.round(ages.reduce((a,b)=>a+b,0)/ages.length):0;
  const cnt=f=>{const m=new Map();all.forEach(p=>{const v=(f(p)||'').trim();if(v)m.set(v,(m.get(v)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1])};
  const fromST=(list,other)=>{const m=new Map();list.forEach(([k,n])=>{const t=TF.place(k);m.set(t,(m.get(t)||0)+n)});const out=[...m.entries()].sort((a,b)=>b[1]-a[1]);if(other)out.push([L5('të tjera','andere','others','autres','altri'),other]);return out};
  const pl=ST?fromST(ST.pl,ST.plOther):cnt(p=>TF.place(p.pl)),res=ST?fromST(ST.res,ST.resOther):cnt(p=>TF.place(p.res)),vmS=cnt(p=>p.g==='f'?TF.place(p.vm):'');const plMiss=ST?ST.plMiss:all.filter(p=>!(p.pl||'').trim()).length,resMiss=ST?ST.resMiss:all.filter(p=>!(p.res||'').trim()).length;const gm=all.filter(p=>p.g==='m').length,gf=all.filter(p=>p.g==='f').length,gu=all.length-gm-gf;
  const groups=[['0–17',0,17],['18–30',18,30],['31–45',31,45],['46–60',46,60],['61–75',61,75],['76+',76,200]].map(([l,a,b],i)=>[l,ST?ST.groups[i]:ages.filter(x=>x>=a&&x<=b).length]);
  const gens=[];for(let i=1;i<=d.maxGen;i++)gens.push([...d.gen.values()].filter(x=>x===i).length);
  /* Listen: bei gleicher Zahl niemanden weglassen; gekürzte Listen bekommen «alle zeigen» */
  const topTie=(arr,n,val)=>{if(arr.length<=n)return arr;const lim=val(arr[n-1]);let k=n;while(k<arr.length&&val(arr[k])===lim)k++;return arr.slice(0,k)};
  const famsAll=all.filter(p=>!p.hid).map(p=>({id:p.id,n:TF.kidsOf(p.id).length+(p.um||0)+(p.uf||0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);const fams=topTie(famsAll,8,x=>x.n);
  const nmAll=(()=>{const m=new Map();all.forEach(p=>{if(p.hid||!String(p.n||'').trim()||p.n==='Fëmijë')return;const k=(TF.nameKey?TF.nameKey(p.n):p.n)+'|'+(p.g||'');if(!m.has(k))m.set(k,{f:new Map(),c:0});const o=m.get(k);o.c++;o.f.set(p.n,(o.f.get(p.n)||0)+1)});
    return [...m.values()].map(o=>[[...o.f.entries()].sort((a,b)=>b[1]-a[1])[0][0],o.c]).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))})();const nm=topTie(nmAll,8,x=>x[1]);
  /* jüngste und älteste: alle mit demselben Jahrgang, solange der genaue Tag fehlt */
  const vis=all.filter(p=>!p.hid);const ky=p=>p.bd||(p.by?p.by+'-99':'');
  const lv=living.filter(p=>p.by&&!p.hid).sort((a,b)=>ky(a).localeCompare(ky(b)));const wy=vis.filter(p=>p.by).sort((a,b)=>ky(a).localeCompare(ky(b)));
  const extremes=(arr,first)=>{if(!arr.length)return [];const e=first?arr[0]:arr[arr.length-1];const y=e.by;const same=arr.filter(p=>p.by===y);const withD=same.filter(p=>p.bd);return withD.length===same.length?[e]:same};
  const oldestA=extremes(lv,true),youngA=extremes(wy,false);const oldestL=oldestA[0],youngest=youngA[0];
  const sameDay=new Map(),sameMonth=new Map(),sameYear=new Map();all.forEach(p=>{if(p.bd){const k=p.bd.slice(5);(sameDay.get(k)||sameDay.set(k,[]).get(k)).push(p.id);const mo=p.bd.slice(5,7);(sameMonth.get(mo)||sameMonth.set(mo,[]).get(mo)).push(p.id)}if(p.by){(sameYear.get(p.by)||sameYear.set(p.by,[]).get(p.by)).push(p.id)}});
  const grp=m=>[...m.entries()].filter(([,a])=>a.length>1).sort((a,b)=>b[1].length-a[1].length||String(a[0]).localeCompare(String(b[0])));
  const bars=(rows,color,max)=>{max=max||Math.max(1,...rows.map(r=>r[1]));return rows.map(([l,n,id])=>`<div class="hb"><span${id?` style="cursor:pointer" data-open="${esc(id)}"`:''}>${esc(l)}</span><span><i data-w="${n/max*100}" style="background:${color}"></i></span><span class="r num">${n}</span></div>`).join('')};
  const SA=S.statAll||(S.statAll={});
  const more=(k,rows,n,color)=>{const open=SA[k];const show=open?rows:rows.slice(0,n);const mx=Math.max(1,...rows.map(r=>r[1]));
    return bars(show,color,mx)+(rows.length>n?`<button class="btn line sm st-more" data-stall="${k}">${esc(open?L5('Më pak','Weniger zeigen','Show less','Moins','Mostra meno'):L5(`Shfaq të gjitha (${rows.length})`,`Alle zeigen (${rows.length})`,`Show all (${rows.length})`,`Tout afficher (${rows.length})`,`Mostra tutti (${rows.length})`))}</button>`:'')};
  const tile=(n,l)=>`<div class="kpi"><div class="v num" data-count="${n}">${n}</div><div class="l">${esc(l)}</div></div>`;
  const brc=d.brs.map((b,i)=>({id:b,n:TF.descOf(b).length+1,i}));
  const mo=t('months');
  return `<div class="ph"><div><h1>${esc(t('s_title'))}</h1><p class="muted" style="margin-top:8px">${esc(t('s_text'))}</p></div></div>
  <div class="kpis k6">${tile(all.length,t('k_members'))}${tile(d.maxGen,t('k_gens'))}${tile(living.length,t('f_alive'))}${tile(dead,t('f_dead'))}${tile(pl.length,t('st_places'))}${tile(avgAge,t('st_avg'))}</div>
  <div class="sgrid" style="margin-top:22px">
    <div class="card"><h3>${esc(t('s_gender'))}</h3><div class="stack3"><i style="flex-grow:${gm};background:var(--red)"></i><i style="flex-grow:${gf};background:var(--st)"></i><i style="flex-grow:${gu};background:var(--line2)"></i></div>
      <div class="lg"><span><s style="background:var(--red)"></s>${esc(t('f_m'))} · ${gm}</span><span><s style="background:var(--st)"></s>${esc(t('f_f'))} · ${gf}</span><span><s style="background:var(--line2)"></s>${esc(t('s_unknown'))} · ${gu}</span></div>
      <h3 style="margin-top:22px">${esc(t('s_gens'))}</h3>${bars(gens.map((n,i)=>[t('gen',i+1),n]),'var(--red)')}</div>
    <div class="card"><h3>${esc(t('st_byplace'))}</h3>${more('pl',pl,10,'var(--ink)')}<small class="muted">${esc(L5(`Vendlindja mungon te ${plMiss} persona.`,`Bei ${plMiss} Personen fehlt der Geburtsort.`,`Place of birth missing for ${plMiss} people.`,`Lieu de naissance manquant pour ${plMiss} personnes.`,`Luogo di nascita mancante per ${plMiss} persone.`))}</small>
      ${res.length?`<h3 style="margin-top:22px">${esc(t('st_byres'))}</h3>${more('res',res,8,'var(--red)')}<small class="muted">${esc(L5(`Vendbanimi mungon te ${resMiss} persona.`,`Bei ${resMiss} Personen fehlt der Wohnort.`,`Residence missing for ${resMiss} people.`,`Domicile manquant pour ${resMiss} personnes.`,`Residenza mancante per ${resMiss} persone.`))}</small>`:''}${vmS.length?`<h3 style="margin-top:22px">${esc(t('st_byvm'))}</h3>${more('vm',vmS,8,'var(--st)')}`:''}</div>
    <div class="card"><h3>${esc(t('st_byage'))}</h3>${bars(groups,'var(--red)')}<small class="muted">${esc(t('st_ageNote',ST?ST.nAges:ages.length))}</small>
      <h3 style="margin-top:22px">${esc(t('st_search'))}</h3>${ST?`<small class="muted" style="display:block;margin:-4px 0 8px">${esc(L5('Fëmijët nuk shfaqen këtu.','Kinder werden hier nicht gezeigt.','Children are not shown here.','Les enfants ne sont pas affichés ici.','I bambini non sono mostrati qui.'))}</small>`:''}<div class="g2"><label class="f"><span>${esc(t('st_from'))}</span><input type="number" id="st_a" min="0" max="120" inputmode="numeric"></label><label class="f"><span>${esc(t('st_to'))}</span><input type="number" id="st_b" min="0" max="120" inputmode="numeric"></label></div><div id="st_res" class="pchips" style="margin-top:10px"></div></div>
    <div class="card"><h3>${esc(t('s_big'))}</h3>${more('fam',famsAll.map(x=>[TF.fullName(P(x.id)),x.n,x.id]),fams.length,'var(--ink)')}<h3 style="margin-top:22px">${esc(t('s_names'))}</h3>${more('nm',nmAll,nm.length,'var(--red)')}</div>
    <div class="card"><h3>${esc(t('s_branches'))}</h3>${bars(brc.map(x=>[P(x.id).n,x.n,x.id]),'var(--red)')}
      ${oldestL?`<h3 style="margin-top:22px">${esc(t('st_oldest'))}</h3><div class="pchips">${oldestA.map(p=>`<button class="pchip" data-open="${esc(p.id)}">${TF.av(p.id,28)}${esc(TF.fullName(p))} · ${esc(p.bd?TF.showDate?TF.showDate(p.bd):p.by:p.by)}</button>`).join('')}</div>`:''}
      ${youngest?`<h3 style="margin-top:16px">${esc(ST?L5('Më i riu ndër të rriturit','Jüngste Erwachsene','Youngest adults','Plus jeunes adultes','Adulti più giovani'):t('st_youngest'))}</h3><div class="pchips">${youngA.map(p=>`<button class="pchip" data-open="${esc(p.id)}">${TF.av(p.id,28)}${esc(TF.fullName(p))} · ${esc(p.bd?TF.showDate?TF.showDate(p.bd):p.by:p.by)}</button>`).join('')}</div>${youngA.length>1?`<small class="muted">${esc(L5('I njëjti vit, dita nuk dihet.','Gleicher Jahrgang, der Tag ist nicht eingetragen.','Same year, the day is not entered.','Même année, le jour n’est pas saisi.','Stesso anno, il giorno non è inserito.'))}</small>`:''}`:''}</div>
    <div class="card"><h3>${esc(t('st_match'))}</h3><p class="muted" style="font-size:14px">${esc(t('st_matchT'))}</p>
      ${grp(sameDay).length?`<h4 class="mh">${esc(t('st_day'))}</h4>${grp(sameDay).slice(0,6).map(([k,a])=>`<div class="mrow"><b>${+k.slice(3)}. ${esc(mo[+k.slice(0,2)-1])}</b>${a.map(id=>`<button class="pchip" data-open="${esc(id)}">${esc(P(id).n)}</button>`).join('')}</div>`).join('')}`:''}
      ${grp(sameMonth).length?`<h4 class="mh">${esc(t('st_month'))}</h4>${grp(sameMonth).slice(0,6).map(([k,a])=>`<div class="mrow"><b>${esc(mo[+k-1])}</b>${a.slice(0,8).map(id=>`<button class="pchip" data-open="${esc(id)}">${esc(P(id).n)}</button>`).join('')}</div>`).join('')}`:''}
      <h4 class="mh">${esc(t('st_year'))}</h4>${grp(sameYear).slice(0,8).map(([k,a])=>`<div class="mrow"><b>${esc(k)}</b>${a.slice(0,8).map(id=>`<button class="pchip" data-open="${esc(id)}">${esc(P(id).n)}</button>`).join('')}${a.length>8?`<span class="muted">+${a.length-8}</span>`:''}</div>`).join('')||`<p class="muted">–</p>`}</div>
  </div>`};
TF.RV.statistika_after=v=>{v.querySelectorAll('[data-stall]').forEach(b=>b.onclick=()=>{const SA=S.statAll||(S.statAll={});SA[b.dataset.stall]=!SA[b.dataset.stall];const y=scrollY;TF.renderView(false);scrollTo(0,y)});
  const a=v.querySelector('#st_a'),b=v.querySelector('#st_b'),r=v.querySelector('#st_res');
  const run=()=>{const lo=a.value===''?0:+a.value,hi=b.value===''?200:+b.value;if(a.value===''&&b.value===''){r.innerHTML='';return}
    const list=[...S.P.values()].filter(p=>{const x=age(p);return x!=null&&x>=lo&&x<=hi}).sort((x,y)=>(+x.by)-(+y.by));
    r.innerHTML=list.length?list.slice(0,60).map(p=>`<button class="pchip" data-open="${esc(p.id)}">${TF.av(p.id,28)}${esc(TF.fullName(p))} · ${esc(ageTxt(p))}</button>`).join('')+(list.length>60?`<span class="muted">+${list.length-60}</span>`:''):`<span class="muted">${esc(t('none'))}</span>`};
  a.addEventListener('input',run);b.addEventListener('input',run)};

/* ---------- Dokument lesen (Claude liest das Foto, es wird nicht gespeichert) ---------- */
window.TF_docRead=async file=>{const sm=S.sample;if(!sm)throw new Error('no');
  const prompt='This photo shows an identity document, a birth certificate or a similar family record from Albania, Kosovo, North Macedonia or Switzerland. Read ONLY these facts if they are printed: first name, last name, birth date, birth year, birth place, gender, father\'s name, mother\'s name, residence. Never return any ID, passport or personal number. Reply with only a JSON object {"firstName":"","lastName":"","birthDate":"YYYY-MM-DD or empty","birthYear":"","birthPlace":"","gender":"m|f|","fatherName":"","motherName":"","residence":""}. Use empty strings for anything not visible.';
  const r=await sm.json(prompt,{images:[file],cache:false});const s=x=>typeof x==='string'?x.trim().slice(0,80):'';
  return {firstName:s(r.firstName),lastName:s(r.lastName),birthDate:/^\d{4}-\d{2}-\d{2}$/.test(s(r.birthDate))?s(r.birthDate):'',birthYear:(s(r.birthYear).match(/\d{4}/)||[''])[0]||(s(r.birthDate).slice(0,4)),birthPlace:s(r.birthPlace),gender:r.gender==='m'||r.gender==='f'?r.gender:'',motherName:s(r.motherName),residence:s(r.residence),fatherName:s(r.fatherName)}};
}
{const TF=window.TF;const {S,t,esc,ico}=TF;
const _b=TF.RV.ballina;TF.RV.ballina=()=>{let h=_b();if(!S.P.size)return h;
  /* Prüf-Link: nur Hinweis, Zahlen und «Deine Vorschläge», keine weiteren Teile der Startseite */if(window.TF_CHECK){const i=h.indexOf('<!--after-kpis-->');return i>=0?h.slice(0,i):h}
  const nwh=TF.newsHTML?TF.newsHTML():'';const ix=h.indexOf('<section class="sec">');if(nwh&&ix>=0)h=h.slice(0,ix)+nwh+h.slice(ix);
  const off1=!!window.TF_OFFLINE&&!!TF.sendKid;return h+(TF.bdHTML&&!off1?TF.bdHTML():'')+(TF.zeratHTML?TF.zeratHTML():'')+(TF.inviteDlg&&(window.TF_CLOUD||String((S.meta&&S.meta.appLink)||'').trim()||S.canWrite)?`<section class="sec ivcard"><div><h2>${esc(TF.L5('Fto një të afërm','Lade einen Verwandten ein','Invite a relative'))}</h2><p class="muted">${esc(TF.L5('Dërgoja lidhjen e pemës dikujt nga familja: me WhatsApp, e-mail ose kod QR.','Schick den Link zum Stammbaum an jemanden aus der Familie: per WhatsApp, E-Mail oder QR-Code.','Send the family tree link to a relative: by WhatsApp, email or QR code.'))}</p></div><button class="btn" data-invite>${ico('chat')}${esc(TF.L5('Fto','Einladen','Invite'))}</button></section>`:'')+(off1?'':`<section class="sec fbcard"><div><h2>${esc(t('fb_q'))}</h2><p class="muted">${esc(t('fb_lead'))}</p></div><button class="btn line" id="h_fb">${ico('star')}${esc(t('fb_send'))}</button></section>`)};
const _ba=TF.RV.ballina_after;TF.RV.ballina_after=(v,...a)=>{_ba&&_ba(v,...a);v.querySelector('#h_fb')?.addEventListener('click',()=>TF.fbForm&&TF.fbForm());v.querySelector('#z_all')?.addEventListener('click',()=>TF.zeratAll&&TF.zeratAll());v.querySelector('#h_bd')?.addEventListener('click',()=>TF.bdSend&&TF.bdSend())};
/* ===== Portreti i familjes: Eltern, die Person mit Ehepartner, Kinder im Rahmen ===== */
{const {S,P,esc,norm,ico}=TF;const L3=(a,b,c)=>TF.L5(a,b,c);const guest=()=>window.TF_dlMode==='none';
  const fig=(id,big)=>{const p=P(id);if(!p)return '';const kid=p.hid||TF.isMinor(p);return `<figure>${TF.av(id,big?96:72)}<figcaption>${esc(kid?TF.kidW(p):p.n)}${!kid&&TF.years(p)?`<small>${esc(TF.years(p))}</small>`:''}</figcaption></figure>`};
  const spFig=p=>{if(guest())return '';const sid=p.spId&&P(p.spId)?p.spId:'';if(sid)return fig(sid,true);if(!p.sp)return '';const nm=String(p.sp).replace(/\s*\(.*?\)\s*/g,' ').trim();
    return `<figure><span class="av ${p.g==='m'?'f':''} drw" style="--s:96px">${TF.avDraw?'':''}</span><figcaption>${esc(nm)}</figcaption></figure>`};
  window.TF_portrait=p=>{if(!p||p.hid||TF.isMinor(p))return '';const par=[p.p,p.mo].filter(x=>x&&P(x)),ks=TF.kidsOf(p.id);if(!par.length&&!ks.length)return '';
    return `<button class="btn line pfport" data-port="${esc(p.id)}">${ico('posteri')}${esc(L3('Portreti i familjes','Familienporträt','Family portrait'))}</button>`};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-port]');if(!b)return;const p=P(b.dataset.port);if(!p)return;
    const par=[p.p,p.mo].filter(x=>x&&P(x)),ks=TF.kidsOf(p.id).map(P).filter(Boolean);const rows=[];
    /* Mutter: steht meist nur als Name (p.mt) im Profil, dann gemalt neben dem Vater; Gäste sehen sie nicht */
    const fa=P(p.p);const maP=!!(fa&&fa.g==='f');/* ist der Elternteil im Baum die Mutter, keine zweite gemalte Mutter, dafür der Vater */
    const mtN=!maP&&!guest()&&!(p.mo&&P(p.mo))&&p.mt?String(p.mt).replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim():'';
    const mtFig=mtN?`<figure>${window.TF_avFake({id:'mt-'+p.id,g:'f',ref:p.p||'',gen:fa?0:Math.max(1,(TF.D.gen.get(p.id)||2)-1),...(fa?(fa.spBd?{bd:fa.spBd}:{by:fa.by,bd:fa.bd}):{})},72)||''}<figcaption>${esc(mtN)}</figcaption></figure>`:'';
    const faN=maP&&!guest()&&!(fa.spId&&P(fa.spId))&&fa.sp?String(fa.sp).replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim():'';
    const faFig=maP&&!guest()&&fa.spId&&P(fa.spId)?fig(fa.spId):faN?`<figure>${window.TF_avFake({id:'sp-'+fa.id,ref:fa.id,g:'m',n:fa.sp,by:fa.by,bd:fa.bd},72)||''}<figcaption>${esc(faN)}</figcaption></figure>`:'';for(let i=0;i<ks.length;i+=4)rows.push(ks.slice(i,i+4));
    const spouseDraw=()=>{if(guest()||!p.sp||(p.spId&&P(p.spId)))return '';const fake={id:'sp-'+p.id,ref:p.id,g:p.g==='m'?'f':p.g==='f'?'m':'',n:p.sp,...(p.spBd?{bd:p.spBd}:{by:p.by,bd:p.bd})};return `<figure>${(window.TF_avFake&&window.TF_avFake(fake,96))||`<span class="av u" style="--s:96px"></span>`}<figcaption>${esc(String(p.sp).replace(/\s*\(.*?\)\s*/g,' ').trim())}</figcaption></figure>`};
    const sp=p.spId&&P(p.spId)&&!guest()?fig(p.spId,true):spouseDraw();
    const real=[p.id,...par,...ks.map(k=>k.id)].filter(x=>P(x)&&P(x).ph&&!P(x).hid).length;
    TF.dialog({title:L3('Portreti i familjes','Familienporträt','Family portrait'),body:`<div class="portr">${par.length||mtFig||faFig?`<div class="prow2">${faFig}${par.map(x=>fig(x)).join('')}${mtFig}</div>`:''}<div class="prow2 pmain">${fig(p.id,true)}${sp}</div>${rows.map(r=>`<div class="prow2">${r.map(k=>fig(k.id)).join('')}</div>`).join('')}<h3>${esc(TF.L5('Familja e ','Familie von ','The family of ')+(TF.lang==='sq'&&TF.genit?TF.genit(p.n):p.n))}</h3><p class="phint">${esc(L3('Ku nuk ka foto, shihet një pikturë që i përshtatet moshës – nuk është vetë personi. Fëmijët tregohen gjithmonë me pikturë.','Wo kein Foto da ist, steht ein gemaltes Bild passend zum Alter – es ist nicht die Person selbst. Bei Kindern steht immer ein gemaltes Bild.','Where there is no photo, a painting matching the age is shown – it is not the person. Children are always shown with a painting.'))}${real?'':' '+esc(L3('Dërgo një foto dhe pema bëhet më e gjallë.','Schick ein Foto, dann wird der Baum lebendiger.','Send a photo and the tree comes alive.'))}</p></div>`,
      actions:[{label:L3('Shto foto','Foto hinzufügen','Add photo'),kind:'line',fn:()=>{TF.closeDlg();
        if(S.canWrite){setTimeout(()=>{const f=document.querySelector('#ph_in');if(f){f.closest('section,div')?.scrollIntoView({block:'center',behavior:'smooth'});f.click()}else if(TF.personForm)TF.personForm({id:p.id})},80);return false}
        const wa=String((S.meta&&S.meta.wa)||'').replace(/\D/g,'');const adm=String((S.meta&&S.meta.author)||'').trim().split(/\s+/)[0];const yr=TF.years(p);
        const msg=L3('Foto për trungun familjar: ','Foto für den Stammbaum: ','Photo for the family tree: ')+TF.fullName(p)+(yr?' ('+yr+')':'');
        setTimeout(()=>TF.dialog({title:L3('Dërgo një foto','Ein Foto schicken','Send a photo'),body:`<p>${esc(wa?L3(`Hapet WhatsApp me një mesazh të gatshëm${adm?' për '+(/[aeiouy]$/i.test(adm)?adm+'n':/ë$/.test(adm)?adm.slice(0,-1)+'ën':adm+'in'):''}. Shtoje foton atje dhe dërgoje.`,`WhatsApp öffnet sich mit einer fertigen Nachricht${adm?' an '+adm:''}. Füge dort das Foto an und schick es ab.`,`WhatsApp opens with a ready message${adm?' to '+adm:''}. Attach the photo there and send it.`):L3('Dërgoja foton administratorit të pemës.','Schick das Foto der Person, die den Baum führt.','Send the photo to the person who keeps the tree.'))}</p><p class="muted" style="font-size:14px">${esc(msg)}</p>`,
          actions:[...(wa?[{label:L3('Hap WhatsApp','WhatsApp öffnen','Open WhatsApp'),fn:()=>{window.open('https://wa.me/'+wa+'?text='+encodeURIComponent(msg),'_blank','noopener')}}]:[]),{label:TF.t('close')}]}),80);return false}},{label:TF.t('close')}]})});
}

/* ===== Kuizi i familjes ===== */
{const {S,P,esc,norm,ico}=TF;const L3=(a,b,c)=>TF.L5(a,b,c);const QS={q:[],i:0,ok:0,pick:null};
  const pub=p=>p&&!p.hid&&!TF.isMinor(p)&&!(TF.isKidPub&&TF.isKidPub(p));
  const clean=x=>String(x||'').replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+/g,' ').trim();
  const plc=x=>TF.place?TF.place(x):x;
  function pool(){const ps=[...S.P.values()].filter(pub);const nameCnt=new Map();ps.forEach(p=>{const k=norm(TF.fullName(p));nameCnt.set(k,(nameCnt.get(k)||0)+1)});const uniq=p=>nameCnt.get(norm(TF.fullName(p)))===1;
    const out=[];const men=ps.filter(p=>p.g==='m');const places=[...new Set(ps.map(p=>String(p.pl||'').trim()).filter(Boolean))];
    /* Ehepartner nur vom passenden Geschlecht: bei einem Mann nur Ehefrauen, bei einer Frau nur Ehemänner */
    const spBy=g=>[...new Set(ps.filter(x=>x.g===g&&x.sp).map(x=>clean(x.sp)).filter(Boolean))];const SPm=spBy('m'),SPf=spBy('f');
    for(const p of ps){if(!uniq(p))continue;const f=TF.epOf(p.id),fa=f&&P(f);
      if(fa&&fa.g==='m'&&pub(fa)){const w=[...new Set(men.filter(m=>m.id!==fa.id&&m.id!==p.id&&m.n!==fa.n&&Math.abs((TF.D.gen.get(m.id)||0)-(TF.D.gen.get(fa.id)||0))<=1).map(m=>TF.fullName(m)))].filter(x=>x!==TF.fullName(p)&&x!==TF.fullName(fa));
        if(w.length>=3)out.push({q:()=>L3(`Kush është babai i ${TF.fullGen?TF.fullGen(p):TF.fullName(p)}?`,`Wer ist der Vater von ${TF.fullName(p)}?`,`Who is the father of ${TF.fullName(p)}?`),a:TF.fullName(fa),w})}
      const pl=String(p.pl||'').trim();if(pl&&places.length>=4)out.push({q:()=>L3(`Ku ka lindur ${TF.fullName(p)}?`,`Wo ist ${TF.fullName(p)} geboren?`,`Where was ${TF.fullName(p)} born?`),a:pl,w:places.filter(x=>x!==pl),pl:1});
      if(window.TF_dlMode!=='none'&&p.sp&&(p.g==='m'||p.g==='f')&&/martuar|verheiratet|married/i.test(String(TF.csLabel?TF.csLabel(p.cs||'',p.g):p.cs||''))){const a=clean(p.sp);const w=(p.g==='m'?SPm:SPf).filter(x=>x!==a&&x!==TF.fullName(p));if(a&&w.length>=3)out.push({q:()=>L3(`Me kë është martuar ${TF.fullName(p)}?`,`Mit wem ist ${TF.fullName(p)} verheiratet?`,`Who is ${TF.fullName(p)} married to?`),a,w})}}
    return out}
  const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function neu(){const pl=shuf(pool()).slice(0,10);QS.q=pl.map(x=>({q:x.q,a:x.a,pl:x.pl,o:shuf([x.a,...shuf(x.w).slice(0,3)])}));QS.i=0;QS.ok=0;QS.pick=null}
  TF.RV.kuizi=()=>{if(!QS.q.length)neu();const n=QS.q.length;
    if(!n)return `<section class="sec"><h2>${esc(L3('Kuizi i familjes','Familien-Quiz','Family quiz'))}</h2><p class="muted">${esc(L3('Ende nuk ka mjaft të dhëna për pyetje.','Noch zu wenige Angaben für Fragen.','Not enough data for questions yet.'))}</p></section>`;
    if(QS.i>=n){const lk=(TF.S.meta&&TF.S.meta.appLink)||(window.TF_CLOUD?location.origin+location.pathname:'');const msg=L3(`Bëra ${QS.ok} nga ${n} pikë në kuizin e familjes sonë. A mund të më mundësh?`,`Ich habe ${QS.ok} von ${n} Punkten im Quiz unserer Familie. Schaffst du mehr?`,`I scored ${QS.ok} of ${n} in our family quiz. Can you beat me?`)+(lk?'\n'+lk:'');
      return `<section class="sec qz qzend"><h2>${esc(L3('Kuizi i familjes','Familien-Quiz','Family quiz'))}</h2><b>${QS.ok}/${n}</b><p>${esc(QS.ok>=8?L3('Shumë mirë! E njeh mirë familjen.','Sehr gut! Du kennst die Familie gut.','Great! You know the family well.'):QS.ok>=5?L3('Mirë! Edhe pak dhe je ekspert.','Gut! Noch ein wenig, dann bist du Experte.','Good! A little more and you are an expert.'):L3('Shiko pemën dhe provo përsëri.','Schau dir den Baum an und versuch es nochmals.','Have a look at the tree and try again.'))}</p>
        <div class="row" style="justify-content:center"><button class="btn" data-qzneu>${esc(L3('Luaj përsëri','Nochmals spielen','Play again'))}</button><a class="btn line" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${ico('dergo')}${esc(L3('Sfido një të afërm','Verwandten herausfordern','Challenge a relative'))}</a></div>
        <p class="muted" style="font-size:13px">${esc(L3('Nëse një përgjigje nuk është e saktë, na e dërgo korrigjimin.','Stimmt eine Antwort nicht, schick uns die Korrektur.','If an answer is wrong, send us the correction.'))}</p></section>`}
    const it=QS.q[QS.i];const done=QS.pick!=null;
    return `<section class="sec qz"><div class="row" style="justify-content:space-between"><h2>${esc(L3('Kuizi i familjes','Familien-Quiz','Family quiz'))}</h2><span class="muted">${QS.i+1}/${n} · ${QS.ok} ${esc(L3('pikë',QS.ok===1?'Punkt':'Punkte',QS.ok===1?'point':'points'))}</span></div><div class="qzbar"><i style="width:${(QS.i)/n*100}%"></i></div>
      <p class="qzq">${esc(typeof it.q==='function'?it.q():it.q)}</p><div class="qzo">${it.o.map((o,k)=>`<button class="btn line ${done?(o===it.a?'ok':k===QS.pick?'no':''):''}" data-qzo="${k}" ${done?'disabled':''}>${done&&o===it.a?'✓ ':done&&k===QS.pick?'✗ ':''}${esc(it.pl?plc(o):o)}</button>`).join('')}</div>
      ${done?`<p class="qzres ${it.o[QS.pick]===it.a?'ok':'no'}" role="status">${esc(it.o[QS.pick]===it.a?L3('✓ E saktë!','✓ Richtig!','✓ Correct!'):L3('✗ Jo. E saktë është: ','✗ Leider falsch. Richtig ist: ','✗ Not quite. The answer is: ')+(it.pl?plc(it.a):it.a))}</p>`:''}${done?`<button class="btn" data-qznx>${esc(QS.i+1<n?L3('Pyetja tjetër','Nächste Frage','Next question'):L3('Shiko rezultatin','Ergebnis ansehen','See the result'))}</button>`:''}</section>`};
  document.addEventListener('click',e=>{if(S.view!=='kuizi')return;const o=e.target.closest('[data-qzo]');if(o){const it=QS.q[QS.i];if(QS.pick!=null)return;QS.pick=+o.dataset.qzo;if(it.o[QS.pick]===it.a){QS.ok++;try{TF.confetti&&TF.confetti()}catch(x){}}TF.renderView(false);setTimeout(()=>{const n=document.querySelector('[data-qznx]');n&&n.scrollIntoView({block:'center',behavior:TF.RM?'auto':'smooth'})},60);return}
    if(e.target.closest('[data-qznx]')){QS.i++;QS.pick=null;TF.renderView(false);scrollTo({top:0});return}if(e.target.closest('[data-qzneu]')){neu();TF.renderView(false)}});
}

/* ===== Udhëtimi ynë: wo die Familie geboren ist, Karte und kleiner Film (nur Zahlen, keine Namen, ohne Internet) ===== */
{const {S,P,esc,norm,ico}=TF;const L3=(a,b,c)=>TF.L5(a,b,c);
  /* ungefähre Orte (Breite, Länge); das Herkunftsdorf heisst im Programm _home */
  const GEO={'_home':[42.252,21.602],'kumanovë':[42.13,21.71],'sllupçan':[42.17,21.63],'llojan':[42.22,21.60],'miratoc':[42.36,21.68],'vaksincë':[42.20,21.66],'bushtran':[42.33,21.71],'rramanli':[42.16,21.58],'çerkez':[42.07,21.67],'runicë':[42.27,21.60],
    'zvicër':[46.95,8.2],'zvicerr':[46.95,8.2],'zürich':[47.37,8.54],'cyrih':[47.37,8.54],'dübendorf':[47.40,8.62],'chur':[46.85,9.53],'glarus':[47.04,9.07],'turqi':[41.0,28.97],'inegjol':[40.08,29.51],'gjermani':[50.1,8.7],'shkup':[42.0,21.43],'gostivar':[41.8,20.9],'kosovë':[42.66,21.16],'austri':[48.2,16.37],'suedi':[59.33,18.06],'itali':[45.46,9.19]};
  /* im Film zählt die Schweiz als ein Ort */
  const FILM_ALIAS={'chur':'zvicër','glarus':'zvicër','zürich':'zvicër','cyrih':'zvicër','dübendorf':'zvicër','zvicerr':'zvicër'};
  const COUNTRY={'zvicër':'ch','zvicerr':'ch','turqi':'tr','gjermani':'de','kosovë':'xk','austri':'at','itali':'it'};
  const key=s=>norm(String(s||'').replace(/\(.*?\)/g,'').trim()).replace(/[^a-zëçüöä ]/g,'').trim();
  const vil=()=>key((S.meta&&S.meta.village)||'');
  const gk=s=>{const k=key(s);if(k&&k===vil())return '_home';for(const g in GEO)if(norm(g)===k)return g;return ''};
  const tidyPl=s=>String(s||'').replace(/\s*\(.*?\)\s*/g,'').trim();
  const show=s=>s==='__other'?L3('të tjera','andere','others'):TF.place?TF.place(s):s;
  const narrow=()=>innerWidth<700;
  const RM=()=>TF.RM||matchMedia('(prefers-reduced-motion: reduce)').matches;
  let G=0,film=null;
  /* Zahlen: in der Familien-Version die fertigen Summen (Orte nur von Kindern zählen als «andere»), sonst aus allen Personen */
  function data(){const st=window.TF_DATA&&window.TF_DATA.stats;const gens=new Map();let miss=0;
    if(st&&Array.isArray(st.plGen)){for(const [g,l] of st.plGen){const m=new Map();for(const [k,n] of l)m.set(k,n);gens.set(+g,m)}miss=+st.plMiss||0}
    else{for(const p of S.P.values()){const g=TF.D.gen.get(p.id)||1;const pl=tidyPl(p.pl);if(!pl){miss++;continue}if(!gens.has(g))gens.set(g,new Map());const m=gens.get(g);m.set(pl,(m.get(pl)||0)+1)}}
    const all=new Set();for(const [,m] of gens)for(const k of m.keys())all.add(k);
    return {gens,miss,max:Math.max(...[...gens.keys()],1),places:all.size}}
  const sumUpTo=(d,g)=>{const m=new Map();for(const [gg,mm] of d.gens)if(!g||gg===g)for(const [k,n] of mm)m.set(k,(m.get(k)||0)+n);return m};
  /* Umrisse der Länder (Natural Earth, vereinfacht, 1/20 Grad) */
  const RINGS=(()=>{const R=[["","-53,1032 -13,-4 -5,0 -11,5 -10,2 -6,-2 -7,5 3,2 14,4 5,3 3,4 -2,7 -12,-2 1,2 11,6 19,4 5,-1 -3,3 2,5 -2,3 4,6 -6,-1 -8,6 2,6 4,3 -4,1 -10,-3 -7,1 -4,-2 -6,2 -2,-3 -5,3 9,13 -4,4 1,7 -8,-3 1,4 -4,-2 1,-3 -4,-9 -4,0 2,5 1,8 4,9 4,5 -9,-4 -10,3 8,3 -2,1 5,4 1,3 -5,3 4,3 -3,2 3,5 9,0 -5,3 1,4 7,0 -1,5 7,0 33,3 -3,-7 -16,-7 3,-3 -6,-4 15,2 6,-1 20,1 6,-4 -4,-5 -5,-8 -7,-6 -12,-3 6,0 5,-2 -14,-5 6,-2 9,2 9,-3 10,-7 7,-16 3,-2 10,-3 11,-8 -2,-2 6,-8 -8,2 9,-5 4,-6 -6,-5 5,-2 5,3 10,0 12,-4 2,-6 -4,-7 -5,-5 -11,-2 3,-4 -6,-1 2,-2 14,-1 0,-3 -13,-5 -11,-4 -8,1 -12,-1 -12,3 -2,-3 -11,-1 0,-2 -10,0 -9,2 -8,-1 -4,-7 -4,-1 -7,3 -12,-2 -10,-6 -6,4 4,1 15,11 2,4 4,1 2,3 7,1 14,-1 14,11 -4,-3"],["","764,942 -13,-1 -4,-3 -21,-5 -9,-1 -11,-6 -1,3 -8,-5 3,-9 -4,1 -2,4 -21,4 -1,-2 -3,-1 -5,3 -14,-2 -14,4 4,3 -9,2 16,-1 5,2 -9,0 -4,2 0,6 -2,-7 -6,0 -15,-2 -6,-9 -6,-5 -12,-3 2,-9 -3,2 -7,1 -9,-3 -9,2 -2,2 6,1 0,3 9,8 0,7 4,3 14,-4 6,1 -4,3 -1,6 -7,2 0,6 -8,4 1,6 -2,5 -3,-1 -4,3 -6,0 -18,8 -6,-3 -8,1 -5,-3 -6,-1 -3,-4 -14,-2 -11,-4 -6,5 -8,-1 -16,2 -5,2 -5,-3 -3,3 -8,3 -4,3 8,13 5,-1 -3,11 8,7 13,10 5,0 3,9 -9,9 -1,4 2,3 5,-1 8,5 18,2 14,-1 16,-3 8,0 2,-3 7,0 3,-2 2,2 15,-1 3,-2 8,3 4,-4 16,2 8,-5 2,2 -2,5 2,4 7,5 15,1 4,-1 7,1 4,4 8,-1 5,2 12,0 3,-2 4,-5 6,-4 -6,-2 3,-9 9,-2 7,1 5,-3 3,-6 -1,-4 5,-4 5,2 14,-5 3,2 13,2 6,-6 7,-4 4,3 13,-5 5,1 13,-6 5,1 1,-7 -8,-5 6,-3 -4,-1 -3,-4 4,-1 2,-6 -4,-8 -17,0 -4,-3 -8,-3 -2,-9"],["tr","830,830 6,-1 2,1 11,-1 7,2 13,-9 5,-8 -3,-4 3,-7 6,-3 6,1 9,-7 1,-1 -4,2 -4,-7 -8,0 5,-11 1,-10 3,0 -5,-9 7,-3 0,-6 5,-3 -1,-3 -3,1 -6,-4 -3,6 -13,-1 -8,2 -7,0 -8,-5 -2,4 -15,-4 -16,0 -14,-5 -13,-3 -12,0 -6,3 -5,1 -15,-5 -8,0 -8,3 -2,-7 2,-4 -5,-2 -5,-6 -5,1 1,2 -3,6 8,7 -3,5 -13,-7 -12,5 -4,0 -6,-4 -6,-5 -6,-3 -18,-3 -8,3 -8,7 -13,5 -14,1 -2,-6 -3,-6 -3,1 -11,-3 -11,5 -2,6 -7,0 -8,2 -13,-2 -4,0 10,2 6,5 -18,-1 4,3 -7,5 -2,6 3,1 0,5 -11,4 -8,2 4,7 2,-5 10,0 -5,3 -2,3 5,4 -6,8 4,4 -1,1 -15,-2 2,11 2,0 9,8 11,1 4,-3 7,2 16,0 8,0 -5,3 3,2 18,2 -10,1 -6,4 1,4 4,1 12,-2 9,1 9,-2 9,0 4,4 17,9 22,5 27,-1 5,2 6,-6 5,-2 10,1 3,-5 6,-4 6,2 5,-3 14,-2 13,-3 21,3 7,-2 9,-1 14,5 11,6|560,839 0,-2 7,-8 14,-4 -2,-5 -3,-1 -13,3 -5,-2 -8,-1 -5,-5 -10,-4 -11,-9 1,5 11,7 -14,-1 -1,3 6,4 0,6 5,3 0,4 -6,2 6,5 14,3 5,-4 9,1"],["","230,664 -1,-11 1,-5 -13,-6 -8,-7 -3,-1 -4,-5 3,-8 -1,-5 -6,-8 -8,-3 -9,36 -14,10 -3,8 -2,3 -7,3 -5,12 0,5 7,6 5,3 3,4 3,9 -3,13 2,10 -3,3 8,9 11,5 11,3 10,-3 0,-3 4,-6 3,3 10,3 2,-4 -7,-7 -6,-4 0,-2 2,-6 8,-5 2,-8 -5,-7 -6,-7 -10,-7 2,-7 6,-4 5,1 0,-4 5,3 3,-2 2,-6 6,-1"],["","718,718 5,-1 5,6 5,2 -2,4 2,7 8,-3 8,0 15,5 5,-1 6,-3 12,0 13,3 14,5 16,0 15,4 2,-4 -11,-10 -8,-2 -2,-2 -1,-7 2,-8 -3,-7 0,-11 -4,-6 -6,-2 -39,-20 -39,-21 -9,2 -11,7 2,4 -1,10 5,8 5,0 -1,2 6,5 -3,8 -9,1 -2,4 1,7 -4,7 3,7"],["ch","190,950 1,-5 1,-4 12,-4 3,3 2,-3 0,-6 -5,1 -3,-2 2,-5 -4,2 -8,-1 -2,4 -4,0 0,-4 -5,-5 -1,-4 -10,8 -2,4 -5,-4 0,-2 -6,-5 -5,2 -8,-2 -3,1 -5,4 0,5 -6,1 -7,-6 -1,6 2,3 5,3 1,4 4,1 7,6 1,4 7,-1 4,3 16,0 4,3 6,-2 6,0 6,-3"],["","63,796 6,-1 -4,-7 -4,-2 -6,2 -2,3 -6,1 9,5 7,2 0,-3|86,797 -9,3 0,1 7,0 2,-4|29,778 -5,0 3,4 6,-1 -4,-3|-36,868 8,-3 -2,-4 15,-2 3,-3 6,1 5,-3 14,0 1,3 13,-3 2,-2 1,-3 4,1 7,-3 3,1 9,-1 6,2 5,0 -1,-4 2,-6 -5,-4 -14,-6 -4,-3 -21,-5 -7,-5 4,-2 -6,-2 -13,-14 -6,-8 3,-9 8,-6 -12,-6 -5,-6 -3,-11 -11,-1 -9,-6 -3,-6 -5,-4 -8,1 -4,-2 -9,1 -22,-1 -6,-4 -10,-2 -4,-5 -6,-2 -8,3 -9,15 -8,5 -10,0 -2,8 6,8 4,1 -7,8 1,5 6,7 -3,2 -4,6 -4,4 10,1 3,6 -2,4 4,3 0,6 -3,7 15,11 -7,2 -1,6 -11,1 -5,-3 -16,1 0,5 -12,-4 -2,3 4,3 -2,8 -4,-1 1,4 -6,4 1,3 7,4 6,0 6,2 0,3 11,3 9,-3 32,0 23,-4 18,2 11,-3 4,2 10,-2 11,1"],["","451,981 -8,-13 -8,-1 -6,4 -8,-1 -11,1 -3,-5 -9,-3 -5,1 -4,-2 -13,-2 -1,-4 -20,-1 -9,5 -3,0 -6,8 2,4 5,5 11,1 7,3 1,4 9,5 5,0 6,-2 6,4 6,-5 0,-3 6,0 2,2 9,2 7,-2 3,2 11,0 7,-4 11,-3"],["","330,930 -4,1 -1,-3 -12,-4 0,-7 -7,-2 1,-6 -10,0 -6,4 -4,-3 -7,0 -2,-1 -6,1 2,2 4,0 -7,5 -1,4 3,3 -5,1 6,5 16,-2 10,5 19,1 3,3 4,0 4,-7"],["rs","454,885 -6,-5 0,-6 3,-5 9,-5 -6,-6 -5,-1 1,-8 -3,-3 -2,1 -14,-2 4,8 -7,2 -7,7 -6,3 -3,-4 -5,-4 0,1 -16,6 -7,7 5,0 1,3 -5,5 7,2 -9,5 0,5 4,7 -7,-1 3,7 4,1 -7,3 1,3 -4,6 1,2 6,1 7,3 14,-1 10,-7 0,-5 5,-4 9,-2 -2,-7 15,-6 8,3 4,-2 -4,-3 4,-4"],["","2614,846 -3,5 -3,4 13,3 4,10 -2,6 2,7 -4,12 1,5 7,2 8,7 3,-2 19,-4 3,2 2,7 5,2 1,6 7,7 0,5 7,13 -1,3 7,3 5,5 -4,6 2,3 -2,3 -5,1 -9,-2 -8,-3 -6,0 -9,-3 -3,-4 -15,-1 -10,1 -6,-1 -5,6 1,7 -5,5 0,5 -7,1 -14,10 -8,-1 -7,3 0,2 -15,-1 -6,2 -4,4 2,7 -4,2 -1,6 -9,10 -2,8 -6,9 -4,9 -6,4 1,3 -6,3 -2,3 -12,3 -5,-1 -24,8 -9,0 -8,-2 -13,0 -14,-3 -8,0 -6,-3 -12,-7 -1,-3 12,-2 2,-9 -1,-3 -13,-7 -10,-13 -2,-5 -6,-6 4,-2 -2,-5 -16,-4 -12,-7 -12,2 -11,4 -3,2 -8,2 -9,-2 -9,1 -10,6 -9,0 -14,-5 -9,-4 -2,-4 -5,-2 -6,1 -8,-3 -15,-1 -10,-4 -8,1 -5,-1 -19,4 -13,-1 -11,6 -2,6 -14,2 -11,6 -10,0 -16,3 -19,-3 -5,-3 -11,0 -19,5 -8,4 -4,15 -11,2 -3,0 -19,6 -11,0 -20,7 -5,-6 -6,-2 -3,-4 -5,-3 -2,-7 4,-7 5,-2 -4,-9 -10,-4 -8,-3 -4,3 -14,0 -9,2 -6,-1 -9,0 -3,2 -7,-1 -5,4 -2,7 -23,1 -3,4 -6,-2 -6,3 -3,-3 -8,0 -9,-5 -7,-1 -7,-4 -13,-3 -7,-3 0,-4 -8,-1 -5,-4 -16,0 -2,-4 -6,-2 -10,-1 -14,10 0,3 -8,-5 -20,3 -5,6 1,2 -14,4 -7,11 -12,4 -12,-2 -5,-3 -11,0 -10,0 -1,4 -7,0 2,5 -5,2 -9,-2 -1,-5 -8,-3 -11,14 -19,23 -13,12 -3,3 -23,11 -3,4 5,0 4,6 -12,-3 -12,-4 -12,-5 -4,0 -8,-4 -2,-3 -10,2 -10,-3 -1,3 2,4 6,3 -2,2 -4,-2 -6,1 -4,2 -6,1 -4,-4 -3,6 -5,-1 -13,-1 -5,1 2,8 -6,11 -3,3 -11,-3 -14,4 -10,1 -10,-4 -6,-1 1,-2 -11,-4 -30,-4 -6,1 -8,-2 -7,-5 -14,1 -9,-3 -16,-2 -3,-1 -22,-3 -12,2 -4,-2 -3,-7 11,-2 -6,-1 -1,-3 9,-1 7,-3 -1,-3 -11,1 -7,-1 -5,-4 4,-7 -7,-5 -12,-3 8,-7 18,-4 5,-4 -4,-8 -9,-3 -13,0 -6,3 -4,-5 -6,-2 -1,2 -11,2 -11,7 -10,1 -8,-4 -9,3 -10,-1 -14,-8 -5,0 -18,8 0,-7 -4,-1 -1,4 -7,6 -7,3 -7,5 -16,0 -4,4 -7,-1 -8,-3 -5,-1 -4,4 -7,2 -11,-9 -9,-3 -6,-1 -4,-5 -10,-5 -4,0 5,-12 -8,-3 -5,2 -10,9 -4,0 -3,-3 -1,-4 -6,-4 -4,-10 4,-5 -6,-6 -1,-8 7,-2 2,-7 4,-4 4,1 12,-1 9,-9 8,-11 -8,0 1,-4 13,-4 -3,-3 -8,-2 1,-4 -5,1 -5,-3 -14,-4 -1,-3 -8,-13 -7,-3 0,-5 5,-1 7,-7 3,-10 -1,-9 16,-17 6,-7 -3,-5 -7,-3 -4,-5 -12,2 -1,3 -9,7 -6,2 -10,3 -6,3 2,6 -8,1 -10,4 -2,-3 -5,3 -11,-4 -4,1 1,3 -14,5 -2,2 -12,2 -16,0 -19,7 -10,0 -3,-3 -13,10 -13,8 -10,2 -7,6 -9,1 -4,4 -11,4 6,3 14,2 0,5 6,7 3,-1 2,3 6,0 -8,6 -4,0 -3,5 10,1 5,-1 -1,3 17,6 -2,3 -5,-1 -15,-2 2,9 8,3 4,3 17,0 4,8 -2,6 -4,1 3,4 4,1 -6,3 8,5 -1,7 -5,-1 -13,6 -5,-1 -13,5 -4,-3 -7,4 -6,6 -13,-2 -3,-2 -14,5 -5,-2 -5,4 1,4 -3,6 -5,3 -7,-1 -9,2 -3,9 6,2 -6,4 -4,5 -3,2 -12,0 -5,-2 -8,1 -4,-4 -7,-1 -4,1 -3,4 -1,10 -6,4 3,4 15,-2 11,5 -5,4 0,3 -5,2 -9,0 1,5 -8,3 -5,8 -7,4 4,5 -4,5 2,5 -9,5 -10,1 -9,-3 -3,5 -5,1 -7,-1 -4,3 -5,-1 -3,2 -1,8 -6,6 -3,0 4,8 -10,6 4,5 4,1 -5,8 1,4 -2,8 6,4 3,5 5,1 -3,3 0,4 7,0 3,3 9,0 4,3 19,-3 1,2 -9,5 -13,0 -8,4 0,4 -3,2 -6,-3 -8,0 12,7 17,8 21,13 13,7 7,5 5,7 -7,6 -16,6 -8,5 10,5 0,4 -8,3 -2,4 1,4 -5,1 -4,3 4,3 -3,2 3,7 6,3 -4,8 -16,15 0,2 17,12 1,3 -13,7 -13,3 -5,6 6,5 -7,3 11,2 5,2 4,4 12,2 5,5 12,-2 0,5 12,-2 12,3 -1,2 19,-4 1,-2 -16,0 4,-3 20,-1 -1,-6 7,3 11,0 12,-1 9,1 11,-2 38,-10 14,-7 8,-1 14,-5 4,2 13,-6 11,-3 4,-9 4,-1 -3,-7 -14,-8 -8,-3 -16,-3 -18,-2 -15,2 -7,2 -36,3 -14,4 -6,-1 -1,2 -19,2 -7,2 -6,3 2,2 -11,1 -10,0 12,-3 -1,-2 10,-4 5,0 0,-3 9,-2 -6,-2 15,-2 6,-2 8,-6 -4,-7 -4,-2 8,-8 1,-9 4,-2 8,-2 4,1 10,-4 4,-4 22,-4 12,5 -2,5 -4,2 -11,0 -13,9 5,3 2,3 5,1 8,-2 9,-4 21,-4 10,-3 4,1 6,3 8,1 -3,4 -10,7 0,5 11,3 7,4 15,3 15,8 8,-2 13,0 8,-3 -2,-3 6,1 5,-3 0,5 8,8 -2,7 -2,2 -9,2 0,5 7,11 -1,7 -15,5 1,2 12,-3 21,1 16,-2 16,-11 0,-2 -23,-2 -12,-5 0,-3 12,-3 9,-7 10,-1 23,4 5,9 0,3 20,3 -4,2 9,0 16,4 18,6 10,1 13,3 6,-2 0,-2 8,3 -7,2 7,3 22,5 14,0 -13,-1 2,-2 -4,-4 4,-4 -12,-2 -2,-2 14,0 12,0 6,-1 1,3 10,4 13,2 22,-2 20,7 18,2 6,-5 -5,-3 0,-3 10,-2 6,1 0,6 12,1 9,5 -2,3 -4,-1 -10,10 17,5 15,-2 18,0 14,-1 17,-3 17,-6 14,-2 13,-4 12,-2 3,-2 12,-5 12,-4 10,5 6,8 -12,0 -9,6 -2,5 -19,4 -3,-3 -2,2 3,7 6,2 -2,2 3,11 -3,2 -7,-1 -3,2 4,3 -4,1 5,4 13,2 14,6 7,6 9,13 7,6 5,-1 20,0 17,0 9,-2 10,0 7,-2 -3,-12 -7,-8 -9,-5 5,-3 10,-3 3,-7 -1,-7 -5,-3 3,-10 0,-6 -1,-8 3,-5 17,-6 -8,-7 0,-7 -4,-3 -7,-2 -15,-12 -10,-1 4,-4 -17,-5 -6,2 6,3 -8,-1 -8,3 -18,-1 4,-4 23,-5 16,0 15,-2 8,2 2,4 22,6 6,3 6,8 13,7 0,6 -7,7 4,7 10,2 20,3 7,0 16,-11 0,-10 -1,-3 10,-4 6,-1 18,1 -26,3 -1,5 2,4 7,1 -7,13 -33,7 -12,0 -12,-3 -9,1 -7,-1 -4,2 2,4 -7,6 6,10 10,8 -1,1 -16,12 -8,4 11,8 13,2 14,4 2,5 -6,8 7,1 4,-1 5,-4 3,-6 -4,-3 -6,-7 5,-3 -4,-4 1,-2 15,-3 30,-1 9,-3 10,-2 11,2 -10,0 -8,5 -14,1 -24,6 -5,6 7,2 13,0 10,-3 5,0 9,2 -5,3 -10,-1 -1,3 10,3 11,1 18,0 11,-4 16,-2 2,-3 13,-4 12,-1 18,1 5,-2 -7,-5 -12,-3 -1,-5 2,-4 -4,-4 2,-1 7,7 8,0 1,-4 -3,-6 -4,-4 8,-2 -1,4 9,1 5,4 -3,4 -9,7 8,10 -7,5 -11,1 -7,3 -2,4 -8,2 -10,0 -9,3 -4,4 4,5 -7,3 -2,5 4,4 24,2 35,0 24,2 14,0 3,1 20,2 9,-2 -24,-6 -1,-3 18,-5 -15,5 0,2 9,2 14,1 9,4 -7,2 -13,7 -11,1 4,2 9,0 5,-1 7,0 -17,5 -12,1 8,3 9,-2 15,5 1,1 -10,1 4,3 10,-1 33,6 6,0 12,3 26,1 7,1 34,3 12,2 -15,-1 -10,0 1,4 14,-1 18,2 16,0 15,-1 -9,-4 17,2 0,-2 43,7 18,-3 4,-1 -3,-5 5,3 -1,4 -20,7 30,0 11,1 15,-2 2,1 -15,1 3,3 -4,2 2,4 10,4 22,6 11,3 8,0 9,2 16,-2 3,-1 15,-1 7,-3 -13,-3 -24,-3 29,0 1,-2 13,1 12,0 10,-2 -16,-8 -5,-1 9,0 15,0 6,1 3,3 26,1 13,-1 9,1 13,-1 14,-2 6,-2 10,-2 4,-5 5,-1 -1,3 5,0 6,-7 6,-1 -5,-5 -19,5 6,-6 4,1 12,-3 -3,-3 -14,-6 -14,-3 -7,-2 -11,-2 -18,-4 -11,-3 -1,-3 -14,-2 -18,-7 -9,-2 -10,0 -11,-5 -10,-1 -10,-7 -11,-3 11,1 16,6 25,0 12,3 15,2 5,2 10,-1 20,6 -22,-1 2,5 8,1 16,-1 2,2 8,0 -6,-2 3,-2 15,-3 13,1 1,4 7,-2 4,-4 -5,-4 7,-2 -1,-6 -6,-4 3,-4 8,0 -10,3 7,5 0,4 7,2 -8,3 11,2 15,0 11,2 23,0 16,-2 23,0 10,-2 -10,-1 0,-4 26,-5 17,0 8,-1 18,0 3,-1 14,0 -3,3 11,-2 9,5 -4,3 -2,4 4,2 6,0 12,2 8,-1 16,-4 0,-1 13,2 0,-3 6,-1 10,4 14,-1 23,-6 3,-3 -9,-3 8,-1 5,-3 -17,-3 14,-1 6,-4 -2,-4 -7,0 -23,7 1,-3 10,-4 11,-7 6,3 5,-3 -12,-2 6,-1 12,-10 11,-3 17,-4 8,3 7,6 7,9 8,6 2,-3 14,-6 13,-2 12,0 6,2 18,3 10,-2 18,-4 13,-4 -2,2 9,2 -8,1 4,3 8,0 3,2 11,-4 16,1 -6,4 0,4 -7,1 6,1 4,3 6,1 -11,1 -8,-2 -1,4 9,3 17,0 13,2 -8,6 12,-1 15,-3 29,0 34,-3 21,-2 0,-2 -29,1 -13,-3 6,-2 12,2 31,1 4,-1 -8,-4 -8,-2 5,4 -11,1 1,-5 -12,0 -3,-4 4,-1 12,1 11,3 11,6 11,3 19,-1 22,-3 9,-3 -1,-3 -17,-1 -2,-2 11,-1 11,-3 11,0 1,-1 -8,-4 14,3 13,-2 10,-6 -7,0 15,-3 26,1 25,3 11,0 6,1 31,-1 12,0 26,-5 8,-3 5,-7 -5,-9 2,-1 21,-4 3,-10 6,-4 4,0 -1,6 1,4 16,5 17,1 19,0 7,-2 25,0 23,-2 15,5 4,0 6,-3 3,-7 20,-3 6,-6 19,1 9,4 0,2 -8,9 -9,1 7,4 0,5 15,0 26,-3 15,-3 3,3 6,-1 21,-1 19,1 7,-1 17,-4 9,-1 11,-2 18,-2 8,-3 12,-5 -7197,0 23,-5 3,-4 12,-2 1,-4 5,2 -9,4 17,-6 41,-11 2,-5 8,-2 -2,-5 4,-6 -3,-4 8,-1 3,-4 5,2 2,-4 4,4 -9,4 5,3 -2,3 -7,3 15,1 11,-2 -2,-2 12,0 1,1 16,-1 9,-5 8,-3 14,-8 9,0 -12,-4 -5,-7 -16,4 8,-5 -17,-1 -11,3 -7,1 11,-5 -1,-3 2,-5 -8,-3 -8,0 4,-2 -2,-3 8,-2 2,-3 -7,0 -4,2 -1,-4 -8,1 1,4 -5,-4 -8,2 -6,4 -15,3 -7,0 -9,4 0,5 -5,4 -19,3 -9,-2 -16,0 -4,1 0,4 -9,6 4,-1 4,8 -7,-4 -4,3 -5,-1 0,-3 -9,-3 1,-4 8,-3 0,-3 -7,-6 -6,-3 7197,0 -8,-5 -19,-4 -15,2 -11,6 -6,2 -5,-2 8,0 3,-3 -3,-1 -12,1 -8,2 -5,-2 -14,-1 12,0 7,2 6,-4 8,-1 13,2 1,-6 10,-5 6,3 8,-8 2,-6 -6,-1 7,-1 5,-5 6,-2 -2,-4 5,-3 1,-3 -7,-5 -2,-3 -22,5 -14,1 1,4 -7,0 3,-5 -9,-1 -7,-3 -22,-5 -11,-3 -4,-3 -7,0 -7,-2 -4,0 -9,-6 -6,1 1,-3 -10,-3 0,-2 -29,-11 -7,-1 -5,-10 -7,2 -8,8 -7,3 -22,-1 -18,-3 -6,-2 -12,-9 -4,3 4,10 -21,-7 -4,-1 -2,-5 -3,0 -4,3 -5,1 -5,-1 -7,1 -8,-4 -3,-7 0,-4 -5,-6 -11,-6 -6,-5 -4,-7 2,-4 8,-3 5,4 11,-3 -1,-3 -8,-6 0,-11 9,-2 2,-9 -6,-4 -4,0 -4,4 7,4 -7,1 -3,-2 1,-3 -9,-3 -6,-9 -1,-6 7,-12 -7,-4 -9,-1 -3,2 -8,-1 -14,-7 -4,-8 2,-5 -1,-3 2,-5 -8,2 -13,-4 -7,-4 -2,-4 -1,-7 -7,-10 -11,-6 -7,-6 -9,-5 -4,7 -1,12 -3,12 -2,3 -3,7 -4,19 -6,18 -1,10 3,14 6,13 15,9 5,6 -4,6 4,2 9,-1 4,4 11,0 17,8 11,8 5,7 14,8 6,2 12,8 6,2 5,5 19,8 8,0 7,2 -3,3 9,6 -4,2 4,5 1,7 3,5 8,3 10,-1 6,2 -12,1 -11,3 -18,-3 -4,-6 -3,-9 5,-2 -5,-3 -3,3 -9,-1 -27,-14 -6,-4 -12,-2 5,7 -12,-1 3,4 -1,3 5,5 3,5 -2,2 -13,-4 -5,4 -4,0 -21,-3 -12,1 -15,-6 -1,-5 -12,-5 -7,-6 -15,-6 -13,-11 -3,-6 9,0 11,-4 0,-3 -9,-1 -5,1 -9,-2 -6,2 -7,0 -9,-5 -10,2 -6,-3 -15,0 -5,4 8,1 10,0 5,1 -9,2 -6,4 -17,1 -20,4 -12,-2 3,-3 -8,1 -1,-4 3,-1 -8,-1 -5,3 -8,0 -7,-3 -21,4 -4,-5 -6,0 -8,4 -21,0 -13,0 -7,-1 -6,0 -12,-2 -11,-5 -6,-5 -8,-4 -7,-3 -6,-4 -5,-8 -9,-2 -11,-7 -5,-2 -11,-6 -9,-6 -3,-4 -7,-6 -18,-9 -7,-2 -5,-5 -13,-5 -6,-3 0,-4 12,-3 19,0 -2,-13 0,-3 9,0 2,5 -3,2 6,3 5,0 -6,-4 10,-3 -7,-5 -6,-2 11,-1 10,4 3,3 3,-2 -6,-6 4,1 4,4 1,11 12,-2 8,2 10,-5 3,-5 7,-4 6,-2 8,-6 -4,-4 -7,1 8,-4 -2,-10 7,-3 -3,-6 -8,-6 -5,-7 -4,-14 1,-8 -2,-5 1,-6 -4,-11 -3,-11 -3,-4 -13,-8 -7,-10 -8,-7 -5,-10 -13,-15 -18,-13 -11,-10 -2,-3 -6,-3 -7,-10 -7,-6 -29,-14 -11,-3 -9,4 -8,0 0,8 -9,-4 3,4 -4,-1 -13,-12 -9,0 3,-3 -3,-4|419,1106 -7,-6 6,-2 6,1 1,6 16,-4 10,0 6,-4 -3,-7 1,-3 -12,0 -39,1 -12,1 7,6 0,3 11,2 8,6 1,0|672,922 1,2 21,-4 2,-4 4,-1 7,-8 4,-1 15,3 5,-1 -3,-7 -11,-1 -6,2 -9,-6 -8,0 -5,-2 -3,-3 -8,-3 -9,3 3,7 -1,4 -7,2 -6,3 -8,1 13,7 10,4 -1,3"],["","564,909 2,-2 9,-2 9,3 7,-1 3,-2 -3,-8 -10,-2 -1,5 -7,-14 -1,-11 -11,1 -3,4 -9,0 -7,3 -18,-3 -8,-5 -6,-2 -21,3 -4,-1 -20,2 -7,0 2,4 -6,4 -4,4 4,3 -4,2 -8,-3 -15,6 2,7 -9,2 -5,4 0,5 -10,7 7,1 5,2 4,0 4,3 1,4 10,11 4,7 6,5 8,1 4,3 5,3 5,-2 16,-2 8,1 6,-5 11,4 14,2 3,4 6,1 8,-2 7,-10 10,-11 4,-2 4,-7 0,-4 -3,-10 2,-10"],["","472,1030 1,-4 9,-9 -3,-9 -5,0 -13,-10 -8,-7 3,-11 -5,1 -11,3 -7,4 -11,0 -3,-2 -7,2 -9,-2 -2,-2 -6,0 0,3 -6,5 -6,-4 -6,2 -6,8 -10,3 -3,-2 -6,4 2,3 -6,-1 -10,4 2,-4 -6,-3 -10,6 4,3 -8,1 -13,4 -2,3 -5,1 -4,-3 4,8 -2,4 -3,1 -3,7 3,5 -4,5 1,4 -9,7 4,4 1,4 -3,9 7,-2 -1,3 -7,1 0,2 10,1 30,6 7,5 14,4 12,1 9,1 7,-8 7,-2 12,2 12,-1 39,-1 12,0 5,0 7,-3 3,-5 2,-7 6,-11 -1,-8 -9,-3 -4,-5 9,-4 -2,-9 1,-2"],["","120,1015 -7,2 4,6 -7,3 -8,1 -1,2 -6,1 -11,-2 -8,0 -7,3 15,1 -5,4 3,4 8,6 4,10 13,6 4,3 10,3 15,1 8,-3 0,-6 -4,-7 -5,0 0,-4 6,-1 -1,-4 -6,-2 1,-4 -8,-2 -4,2 -4,-3 5,-5 -1,-7 -5,-3 2,-5|84,1028 -6,-4 -11,4 17,0"],["","384,871 7,-7 16,-6 0,-1 -6,-2 0,-4 -5,-1 -3,3 -7,-10 1,-6 -9,8 -8,4 -1,2 2,2 -2,6 3,2 2,4 3,2 4,-1 -2,4 5,1"],["","532,965 5,3 8,-1 6,3 18,-8 6,0 4,-3 3,1 2,-5 -1,-6 8,-4 0,-6 7,-2 1,-6 4,-3 -6,-1 -14,4 -4,-3 0,-7 -9,-8 0,-3 -6,-1 -2,10 3,10 0,4 -4,7 -4,2 -10,11 -7,10 -8,2"],["mk","431,845 14,2 2,-1 10,-6 3,-6 -2,-7 -8,-5 -11,0 -7,-5 -13,0 -4,1 -5,7 -1,5 2,7 3,0 2,4 5,2 5,-1 5,3"],["","122,1002 1,-3 7,-3 -3,-7 -8,0 -3,2 2,2 -3,5 5,5 2,-1"],["","455,1087 -1,3 3,7 -6,4 -10,0 -16,4 0,4 -4,7 0,5 12,5 9,2 16,0 18,-1 6,-2 9,1 7,2 3,-4 11,-1 14,-8 6,-2 -3,-6 6,-1 -3,-3 -6,0 -3,-3 -6,-2 -3,-7 -3,-4 4,-4 -4,0 -2,3 -8,-3 -5,-1 -1,-3 -9,-1 -2,1 -14,0 -3,5 -7,3 -5,0"],["","720,693 9,-1 3,-8 -6,-5 1,-2 -5,0 -5,-8 -6,-4 -3,-4 -6,1 8,16 3,7 7,8"],["xk","407,857 5,4 3,4 6,-3 7,-7 7,-2 -4,-8 -5,-3 -5,1 -5,-2 -2,-4 -3,0 -1,7 -5,3 -4,4 0,4 6,2"],["it","140,919 3,-1 8,2 5,-2 6,5 0,2 5,4 2,-4 10,-8 1,4 5,5 0,4 4,0 2,-4 8,1 4,-2 -2,5 3,2 5,-1 0,6 12,-1 2,3 12,1 8,2 0,-3 5,-5 15,-3 11,-1 -6,-5 5,-1 -3,-3 1,-4 7,-5 -4,0 -1,3 -9,0 -3,-2 -11,-4 -5,0 -1,-4 6,-6 -5,-5 3,-10 6,-4 16,-8 4,-4 6,-14 4,-4 13,-9 6,-2 16,0 4,-4 -5,-3 2,-3 22,-8 7,-4 10,-4 8,-6 3,-5 -3,-6 -5,3 -5,7 -7,0 -6,4 -5,-1 -8,-12 1,-4 10,-5 1,-8 -8,-2 -4,-4 0,-6 -5,-3 -5,-6 -7,0 -1,5 3,2 3,8 5,1 -4,12 -6,13 -8,1 -7,4 1,3 -5,5 -8,-1 2,3 -7,2 -7,8 -10,1 -3,-1 -9,4 -11,10 -6,3 -3,4 -7,2 -12,11 -4,0 1,4 -5,7 -1,7 -4,3 -6,2 -9,4 -11,2 -4,-1 -9,-9 -12,-3 4,7 -7,1 -9,4 -1,3 4,4 -6,4 -2,4 9,3 1,3 -7,6 4,5|312,764 -7,-8 -3,-7 4,-9 -4,-6 -12,2 -7,6 -5,0 -20,9 -4,0 -5,5 2,5 4,3 3,-3 5,3 4,0 7,-4 16,1 7,2 5,0 8,3 2,-2|193,818 3,-7 -3,-6 1,-3 -2,-15 -2,-4 -9,2 -3,-7 -5,1 -5,5 0,6 3,7 -3,1 1,8 -5,7 0,5 7,-1 5,2 9,6 7,-5 1,-2"],["","443,968 4,-3 8,-3 3,-3 -4,-3 -8,-1 -6,-5 -4,-7 -10,-11 -1,-4 -4,-3 -4,0 -5,-2 -7,-1 -14,1 -7,-3 -6,-1 -9,-4 -13,1 -8,3 -13,9 -5,2 -4,7 -4,0 7,3 0,8 3,1 -1,6 10,-1 2,6 3,0 9,-5 20,1 1,4 13,2 4,2 5,-1 9,3 3,5 11,-1 8,1 6,-4 8,1"],["","412,768 3,-7 -5,1 -1,5 3,1|418,756 -2,-3 -4,4 6,-1|414,772 -3,0 2,4 1,-4|402,789 -4,0 -5,6 4,1 2,-7 3,0|468,779 1,-2 9,-3 4,-1 4,-9 5,-1 -1,-4 -6,3 -3,6 -6,0 -10,8 -8,1 9,4 2,-2|495,812 -5,1 4,3 1,-4|543,709 -2,3 3,4 -1,-7|539,735 2,2 6,0 -8,-2|511,739 -4,2 4,3 0,-5|537,756 4,-2 -4,-1 -5,1 5,2|500,755 -6,3 2,2 4,-5|522,764 -5,7 6,0 -1,-7|528,787 4,-6 -9,0 -6,3 6,3 5,0|509,800 -2,-4 -6,1 0,3 8,0|557,719 -3,4 4,4 7,2 -3,-8 -5,-2|477,711 8,-2 1,-2 8,2 16,-3 5,1 0,-4 8,1 2,-3 -29,-2 -2,3 -16,3 -5,0 -2,3 4,5 2,-2|526,834 6,-2 0,-4 -5,-3 0,-6 -6,-4 -4,2 -15,3 -6,-3 -6,2 -8,-5 -7,1 2,-7 -3,-2 5,-4 0,-3 -6,5 -4,1 -1,-5 -2,4 -8,4 0,4 -5,-2 -1,-9 6,-8 8,-7 -9,-1 2,-4 -7,-3 13,-5 9,-6 5,-2 2,-11 -2,0 -7,6 -11,-2 3,-6 6,-3 -7,-2 -1,2 -7,2 5,-11 0,-9 -4,5 -4,0 -4,-6 0,4 -6,7 -3,-1 -1,-5 -6,7 2,4 -3,5 -8,6 5,7 5,0 4,3 14,-5 7,-3 5,5 -4,0 -11,5 -3,-2 -6,1 -10,-2 -7,2 -6,11 5,-1 1,3 -6,-1 -10,7 -6,7 4,-1 4,3 -2,4 7,2 3,7 5,3 -2,5 13,0 7,5 11,0 8,5 15,1 8,3 9,0 15,-6 18,3 -2,5 5,1"],["de","190,950 -6,3 -6,0 -6,2 -4,-3 -16,0 -1,1 1,8 5,12 6,6 -11,2 -3,2 -14,0 -8,6 3,7 -7,3 -1,3 5,4 -2,6 -5,3 -2,5 5,3 1,7 -5,5 4,3 4,-2 8,2 -1,4 6,2 1,4 -6,1 0,4 5,0 4,7 0,6 -3,2 5,6 14,0 5,-5 2,3 3,-2 2,8 14,-1 -6,2 -2,6 -5,3 6,3 -6,7 14,-2 8,1 5,-4 -3,-4 6,1 12,-4 5,2 -2,-8 10,-1 8,4 6,0 10,6 9,-1 8,-5 6,0 2,-6 8,-2 3,-9 -1,-4 -4,-4 9,-7 -1,-4 4,-5 -3,-5 3,-7 3,-1 2,-4 -4,-8 -6,3 -3,-2 -16,-4 -2,-2 -20,-5 -5,-5 6,-4 -2,-3 5,-6 5,-2 11,-8 7,-4 -3,-5 -3,2 -2,-4 -12,-5 3,-5 -1,-4 3,-1 -1,-3 -6,3 -10,1 0,-2 -10,0 -8,-4 -6,0 -3,2 -8,1 -3,-5 -11,6 -5,-2|274,1088 -7,-3 -3,2 0,4 4,3 5,-3 1,-3|284,1079 0,-2 -5,1 -2,5 7,-4|166,1096 0,2 7,0 -7,-2"],["","190,856 1,-13 -3,-4 0,-4 -4,-7 -8,4 2,2 -6,5 2,3 -3,5 3,4 9,4 3,-1 1,6 3,-4|152,952 -4,-3 -7,1 -1,-4 -7,-6 -4,-1 -1,-4 -5,-3 -2,-3 1,-6 7,6 6,-1 0,-5 5,-4 -4,-5 7,-6 -1,-3 -9,-3 2,-4 6,-4 -4,-4 1,-3 9,-4 7,-1 -4,-7 -1,0 -1,0 -14,-8 -4,-4 -8,-2 -6,1 -8,3 -7,4 -8,-1 -10,2 -2,2 -16,-8 -4,-6 1,-6 2,-3 -5,0 -6,-2 -9,1 -3,-1 -7,3 -5,2 -2,2 -13,3 -1,-3 -14,0 -5,3 -6,-1 -3,3 -15,2 2,4 -8,3 6,3 3,9 2,11 1,12 2,8 7,-5 -3,5 -5,3 2,1 -2,11 -13,4 -5,6 1,5 -4,2 5,3 -11,0 1,3 -6,1 -8,4 -15,3 -8,-1 -8,5 7,2 -5,3 6,1 -8,0 0,4 13,3 7,0 9,3 5,-1 6,-5 5,2 21,0 -3,3 -1,8 -5,8 0,2 12,0 2,-6 20,-2 11,3 -5,1 1,4 8,3 13,3 7,5 0,10 6,5 13,2 2,-6 4,-2 5,2 3,-5 8,-2 0,-2 10,-2 0,-5 10,0 4,3 0,-7 9,-2 4,-4 6,1 3,-2 8,0 8,-6 14,0 3,-2 11,-2 -6,-6 -5,-12 -1,-8 1,-1"],["","251,1116 0,-2 -7,-5 4,-3 -6,-2 -1,-8 -4,-1 -4,9 -7,0 -2,5 -4,5 6,1 4,4 4,-1 2,-4 1,5 7,3 8,-1 -1,-5|195,1097 -8,-1 -14,2 -1,10 -9,4 1,8 -2,3 1,9 10,-2 2,3 6,3 3,-2 1,6 -5,0 -5,-6 -6,-1 -3,4 6,5 14,1 5,2 8,7 12,3 -2,-4 1,-6 -4,-5 0,-8 4,-2 7,0 0,-4 -11,-2 -2,-7 -12,-7 1,-5 -4,-4 6,-2 0,-2|227,1098 8,-2 0,-2 -6,-1 -8,2 0,4 6,-1|215,1095 -3,2 6,4 -3,-6|251,1099 -7,-1 2,3 5,-2|201,1098 -5,0 -1,3 6,-3"],["","377,990 -5,0 -9,-5 -1,-4 -7,-3 -11,-1 -5,-5 -1,2 -8,2 -9,-1 -15,4 -7,1 -1,-5 -4,-3 -13,0 -5,3 -7,4 -11,8 -5,2 -5,6 2,3 -6,4 5,5 20,5 2,2 16,4 3,2 6,-3 4,3 5,-1 2,-3 13,-4 8,-1 -4,-3 10,-6 6,3 -2,4 10,-4 6,1 -2,-3 6,-4 3,2 10,-3 6,-8"],["","680,701 -9,0 -3,2 -11,-1 -3,1 4,1 1,4 10,-1 12,2 10,4 -12,-7 1,-5"],["","654,703 3,-1 11,1 3,-2 9,0 -6,-2 -4,-3 -8,-2 -3,-2 -10,3 -3,4 8,4"],["","272,910 6,-1 2,1 7,0 4,3 6,-4 10,0 -1,6 7,2 0,7 12,4 1,3 4,-1 5,-2 13,-9 8,-3 13,-1 9,4 -1,-2 4,-6 -1,-3 7,-3 -4,-1 -3,-7 -3,1 -4,4 -13,1 -4,-1 -13,1 -5,3 -7,-2 -5,-4 -5,4 -5,0 -1,-9 8,-6 1,-5 10,-8 11,-7 1,-3 6,-5 0,-2 -14,9 -10,3 -8,-1 -1,3 -9,5 -8,7 7,0 -11,9 -1,8 -6,4 -5,1 -7,-10 -6,5 -1,8|333,860 11,-2 -9,0 -2,2|344,863 -10,-1 -7,2 17,-1|336,865 -6,1 -1,2 8,-1 -1,-2|296,900 -7,2 2,3 5,-5|304,887 -6,3 -3,4 9,-7|290,893 -4,6 1,4 2,-4 1,-6|369,851 1,-2 -13,7 -5,1 -8,4 9,-3 16,-7"],["","560,839 -9,-1 -5,4 -14,-3 -6,-5 -5,-1 2,-5 -18,-3 -15,6 -9,0 -8,-3 -15,-1 2,7 -3,6 -10,6 3,3 -1,8 5,1 6,6 -9,5 -3,5 0,6 6,5 6,-4 -2,-4 7,0 20,-2 4,1 21,-3 6,2 8,5 18,3 7,-3 9,0 3,-4 11,-1 -3,-7 -6,0 -4,-4 -1,-9 -8,-6 4,-2 6,-8"],["","384,871 -5,-1 2,-4 -4,1 -3,-2 -2,-4 -3,-2 2,-6 -2,-2 -16,7 -1,1 0,2 -6,5 -1,3 -11,7 -10,8 -1,5 -8,6 1,9 5,0 5,-4 5,4 7,2 5,-3 13,-1 4,1 13,-1 4,-4 3,-1 7,1 -4,-7 0,-5 9,-5 -7,-2 5,-5 -1,-3 -5,0"],["","84,1028 11,2 6,-1 1,-2 8,-1 7,-3 -4,-6 7,-2 5,-3 2,-6 -5,-4 -2,1 -5,-5 3,-5 -2,-2 -6,-1 -4,4 -9,2 0,7 -4,-3 -10,0 0,5 -10,2 0,2 -8,2 -3,5 -5,-2 -4,2 -2,6 16,6 11,-4 6,4"],["","635,1042 -15,-1 -7,-5 -2,-4 2,-5 -2,-2 -8,5 -16,-2 -4,4 -8,-3 -3,2 -15,1 -2,-2 -3,2 -7,0 -2,3 -8,0 -16,3 -14,1 -18,-2 -8,-5 -5,1 -2,-3 -1,2 2,9 -9,4 4,5 9,3 1,8 -6,11 -2,7 14,0 2,-1 9,1 1,3 5,1 8,3 2,-3 4,0 -4,4 3,4 3,7 6,2 3,3 6,0 3,3 -6,1 3,6 9,4 11,-1 6,6 5,1 3,-2 5,1 4,-3 7,1 5,-1 3,-5 9,3 10,-1 9,-5 -2,-5 4,-5 -4,-5 7,-4 5,-8 8,-3 -1,-5 9,0 5,-2 0,-3 5,-4 -11,-5 -15,2 -3,-4 6,-4 1,-10 3,-4"],["at","191,945 -1,5 5,2 11,-6 3,5 8,-1 3,-2 6,0 8,4 10,0 0,2 10,-1 6,-3 1,3 -3,1 1,4 -3,5 12,5 2,4 3,-2 3,5 5,-3 13,0 4,3 1,5 7,-1 15,-4 9,1 8,-2 1,-2 -2,-4 6,-8 -2,-6 -10,1 1,-6 -3,-1 0,-8 -7,-3 -3,-3 -19,-1 -10,-5 -16,2 -11,1 -15,3 -5,5 0,3 -8,-2 -12,-1 -2,-3 -12,1 -2,3 -3,-3 -12,4 -1,4"],["","34,850 -4,-1 -1,3 5,-2"],["","172,739 -8,-9 3,-3 -2,-10 3,-13 -3,-9 -3,-4 -5,-3 -7,-6 0,-5 5,-12 7,-3 2,-3 3,-8 14,-10 9,-36 -4,-3 7,-9 4,-14 -1,-8 2,-15 -3,-9 3,-10 -1,-6 -7,-4 -1,-6 11,-14 1,-6 4,-9 4,-2 5,1 16,-5 9,-16 -89,-53 -33,-27 -2,-1 -30,-6 -17,-3 -6,3 3,5 -1,8 -7,3 -9,2 -4,4 -10,3 -2,3 -9,5 0,6 -113,74 -6,4 -14,8 -64,38 0,7 1,21 19,13 4,1 8,5 9,-2 3,5 14,1 7,2 5,4 5,6 13,5 6,4 6,1 2,2 -5,3 0,9 8,1 9,3 1,4 10,2 23,-1 1,5 4,2 -9,9 -4,8 -1,23 -1,6 -8,7 6,0 11,5 5,5 13,5 5,-1 5,2 2,3 7,4 15,5 22,2 5,0 7,4 11,0 6,2 19,0 9,-4 4,0 17,5 5,3 9,-4 6,1 -1,3 8,-2 6,-3 14,2"],["al","387,837 -1,6 7,10 3,-3 5,1 4,-4 5,-3 1,-7 -2,-7 1,-5 5,-7 4,-1 2,-5 -5,-3 -3,-7 -7,-2 2,-4 -4,-3 -4,1 -3,7 -7,3 -3,9 2,6 0,10 3,7 -5,1"]];return R.map(([c,s])=>({c,r:s.split('|').map(t=>{let x=0,y=0;return t.split(' ').map(p=>{const [a,b]=p.split(',');x+=+a;y+=+b;return [y/20,x/20]})})}))})();
  /* ---------- feste Karte (SVG) ---------- */
  const W=1000,H=620,BIG={lo0:6,lo1:31,la0:39,la1:51.5};
  const pBig=([la,lo])=>[(lo-BIG.lo0)/(BIG.lo1-BIG.lo0)*W,(BIG.la1-la)/(BIG.la1-BIG.la0)*H];
  const SM={lo0:21.56,lo1:21.80,la0:42.06,la1:42.35};
  const inSm=([la,lo])=>lo>=SM.lo0&&lo<=SM.lo1&&la>=SM.la0&&la<=SM.la1;
  let outlineCache='';
  const outline=()=>outlineCache||(outlineCache=RINGS.map(o=>`<path class="udland${o.c?' '+o.c:''}" d="${o.r.map(r=>'M'+r.map(c=>pBig(c).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z').join('')}"/>`).join(''));
  /* Beschriftungen, die sich nicht überdecken */
  function labels(items,fs){const placed=[];let o='';items.sort((a,b)=>a.y-b.y).forEach(q=>{const w=q.t.length*fs*.56;let y=q.y,x0=q.anchor==='end'?q.x-w:q.anchor==='middle'?q.x-w/2:q.x;
    for(let k=0;k<14&&placed.some(b=>x0<b[2]&&x0+w>b[0]&&Math.abs(y-b[1])<fs*1.1);k++)y+=fs*1.1;placed.push([x0,y,x0+w]);
    if(Math.abs(y-q.y)>fs*.5&&q.lx!=null)o+=`<line x1="${q.lx}" y1="${q.ly}" x2="${q.anchor==='end'?x0+w:x0}" y2="${y-fs*.35}" class="udlead"/>`;
    o+=`<text x="${q.x}" y="${y}" class="${q.c}" text-anchor="${q.anchor||'start'}">${esc(q.t)}</text>`});return o}
  function svgs(d,g){const m=sumUpTo(d,g),all=sumUpTo(d,0);const mob=narrow();const F=mob?{c:41,n:41,s:17}:{c:20,n:18,s:13};
    const hb=pBig(GEO._home);let arcs='',dots='',sm='';const lab=[],slab=[];const haveC=new Set();
    for(const [k] of all){const gkey=gk(k);if(!gkey)continue;const c=GEO[gkey];const n=m.get(k)||0;if(COUNTRY[gkey])haveC.add(COUNTRY[gkey]);
      if(!inSm(c)){const [x,y]=pBig(c);const mx=(hb[0]+x)/2,my=Math.min(hb[1],y)-120;arcs+=`<path d="M${hb[0]} ${hb[1]}Q${mx} ${my} ${x} ${y}" class="udarc"/>`;
        const r=n?Math.max(6,Math.sqrt(n)*4):4;dots+=`<circle cx="${x}" cy="${y}" r="${r}" class="uddot${n?'':' dim'}"/>`;if(n){const an=x<W*.2?'start':x>W*.8?'end':'middle';lab.push({x:an==='start'?Math.max(6,x-r):an==='end'?Math.min(W-6,x+r):x,y:mob&&gkey==='turqi'?y+r+F.n:y-r-8,t:show(k)+' · '+n,c:'udn',anchor:an,lx:x,ly:y-r})}}
      else{const sx=10+(c[1]-SM.lo0)/(SM.lo1-SM.lo0)*380,sy=34+(SM.la1-c[0])/(SM.la1-SM.la0)*(mob?330:300);const rr=n?Math.min(20,Math.max(5,Math.sqrt(n)*2.6)):3;
        sm+=`<circle cx="${sx}" cy="${sy}" r="${rr}" class="uddot${n?'':' dim'}"/>`;const right=sx<250;slab.push({x:right?sx+rr+5:sx-rr-5,y:sy+4,t:show(gkey==='_home'?k:k)+(n?' · '+n:''),c:'uds',anchor:right?'start':'end',lx:sx,ly:sy})}}
    const CL=[[46.9,8.3,'ch',L3('Zvicër','Schweiz','Switzerland')],[50.6,10.4,'de',L3('Gjermani','Deutschland','Germany')],[40.4,30.2,'tr',L3('Turqi','Türkei','Turkey')],[40.85,21.9,'mk',L3('Maqedonia e Veriut','Nordmazedonien','North Macedonia')],[42.9,20.6,'xk','Kosovë'],[48.4,16.4,'at',L3('Austri','Österreich','Austria')],[44.8,20.5,'rs',L3('Serbi','Serbien','Serbia')]];
    const cl=CL.filter(c=>!haveC.has(c[2])).map(([la,lo,,t])=>{const [x,y]=pBig([la,lo]);return `<text x="${x}" y="${y}" class="udc" text-anchor="middle">${esc(t)}</text>`}).join('');
    const st=`<style>.udc{font:600 ${F.c}px Inter,sans-serif;fill:#8a7a6a;opacity:.65}.udland{fill:#efe6d3;stroke:#c9b48a;stroke-width:1}.udland.mk{fill:#f3dfc6}.udland.ch,.udland.tr,.udland.de{fill:#f5e7cf}.udarc{fill:none;stroke:#c9a457;stroke-width:3;stroke-dasharray:8 6}.uddot{fill:#7a1424;fill-opacity:.85;stroke:#fff;stroke-width:2}.uddot.dim{fill-opacity:.25}.udn{font:700 ${F.n}px Inter,sans-serif;fill:#2a1a12;stroke:#fff;stroke-width:4px;paint-order:stroke;stroke-linejoin:round}.uds{font:600 ${F.s}px Inter,sans-serif;fill:#2a1a12;stroke:#fff;stroke-width:3px;paint-order:stroke;stroke-linejoin:round}.udlead{stroke:#7a1424;stroke-opacity:.4}</style>`;
    const [bx,by]=pBig([42.2,21.66]);
    const lupe=(w,h,x,y)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="rgba(255,255,255,.9)" stroke="#c9a457" stroke-width="2"/><text x="${x+12}" y="${y+22}" class="uds" style="fill:#7a1424">${esc(L3('Lupa: rreth Kumanovës','Lupe: um Kumanovo','Zoom: around Kumanovo'))}</text><g transform="translate(${x} ${y})">${sm}${labels(slab,F.s)}</g>`;
    const main=`<svg class="udmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L3('Harta e udhëtimit të familjes','Karte der Reise der Familie','Map of the family journey'))}">${st}<rect width="${W}" height="${H}" fill="#dce8ec" opacity=".55"/>${outline()}${cl}${arcs}${dots}${labels(lab,F.n)}<rect x="${bx-10}" y="${by-10}" width="20" height="20" fill="none" stroke="#c9a457" stroke-width="2"/>
      ${mob?'':`<line x1="${bx+10}" y1="${by-10}" x2="590" y2="366" stroke="#c9a457" stroke-width="1.5" stroke-dasharray="4 4"/>${lupe(400,350,590,16)}`}</svg>`;
    return main+(mob?`<svg class="udmap udlupe" viewBox="0 0 400 380" role="img" aria-label="${esc(L3('Lupa: rreth Kumanovës','Lupe: um Kumanovo','Zoom: around Kumanovo'))}">${st}${lupe(400,380,0,0).replace('rx="14"','rx="0"')}</svg>`:'')}
  /* ---------- Film in 3D: echte Erdkugel, nahe Kamera über dem Dorf, Lichtbögen zu jedem Ort (Geburts-, Wohn- und Heiratsort).
     three.js liegt in vendor/, die Karten in art/, darum läuft der Film auch ohne Internet. Keine Namen im Programm: Texte für besondere
     Momente kommen aus den Daten (Feld fm bei der Person). ---------- */
  /* Lage nach OpenStreetMap */
  Object.assign(GEO,{'kumanovë':[42.134,21.715],'sllupçan':[42.173,21.628],'llojan':[42.233,21.665],'vaksincë':[42.206,21.663],'miratoc':[42.2584,21.6645],'bushtran':[42.331,21.754],'ramanli':[42.095,21.693],'çerkez':[42.124,21.681],'runicë':[42.217,21.612],'llopat':[42.149,21.664],'tërnavë':[42.281,21.646],'stanciq':[42.2703,21.524],'hotel':[42.144,21.588],'orkoc':[42.323,21.662],'likovë':[42.157,21.586],'sopot':[42.2425,21.727],'kukajt':[42.19,21.53],'lubishtë':[42.293,21.412],'buhiç':[42.337,21.603],'izvor':[42.2035,21.5776],'somolic':[42.3865,21.735],'dobrosin':[42.4498,21.636],'glazhnjan':[42.182,21.5476],'bukuroc':[42.336,21.709],'zlakuçan':[42.2475,21.5417],'zhunicë':[42.3155,21.702],'bellanoc':[42.2347,21.5625],'konçul':[42.475,21.687],'gushinc':[42.2124,21.5197],'nakushtak':[42.082,21.592],'orizare':[42.162,21.616],'zhabiç':[42.175,21.79],'relanoc':[42.31,21.737],'bugarin':[42.4,21.66],'gerali':[42.291,21.729],'koreç':[42.36,21.64],'kokte':[42.37,21.57],'preshevë':[42.31,21.647],'gjilan':[42.463,21.469],'stubëll':[42.326,21.459],'rramanli':[42.095,21.693],
    'turqi':[41.01,28.98],'stamboll':[41.01,28.98],'inegjol':[40.078,29.513],'çikmerhe':[41.02,28.58],'çekmexhe':[41.02,28.58],'bursa':[40.19,29.06],'izmit':[40.77,29.92],
    'zvicër':[46.948,7.447],'zvicerr':[46.948,7.447],'zürich':[47.377,8.54],'cyrih':[47.377,8.54],'dübendorf':[47.397,8.618],'glarus':[47.04,9.068],'chur':[46.85,9.532],'domatems':[46.835,9.451],
    'basel':[47.56,7.59],'gjermani':[50.11,8.68],'vjenë':[48.208,16.373],'wien':[48.208,16.373],'austri':[48.208,16.373],'milano':[45.464,9.19],'itali':[45.464,9.19],'sllovenia':[46.056,14.506],'micigan':[42.73,-84.55]});
  /* Orte, die die Familie kennt, auch wenn sie noch bei keiner Person stehen (ohne Zahl) */
  const EXTRA=[['gjilan','Gjilan'],['bursa','Bursa'],['izmit','İzmit'],['milano','Milano'],['sllovenia',()=>L3('Slloveni','Slowenien','Slovenia')],['micigan',()=>L3('Miçigan (SHBA)','Michigan (USA)','Michigan (USA)')]];
  const TRK=new Set(['turqi','stamboll','inegjol','çikmerhe','çekmexhe','bursa','izmit']);
  const D3=Math.PI/180,ROM=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  const gd=(a,b)=>{const p1=a[0]*D3,p2=b[0]*D3,dl=(b[1]-a[1])*D3;return Math.acos(Math.min(1,Math.sin(p1)*Math.sin(p2)+Math.cos(p1)*Math.cos(p2)*Math.cos(dl)))};
  const isLoc=k=>gd(GEO[k],GEO._home)<0.03;
  const parts=s=>String(s||'').replace(/\(.*?\)/g,'').split(',').map(x=>x.trim()).filter(Boolean);
  /* pro Generation: Personen und Orte (jede Person zählt pro Ort einmal); kid(p) = Person nur als «Fëmijë» zeigen */
  function filmGens(kid){const gens=new Map(),adult=new Set(),nm={};
    for(const p of S.P.values()){if(p.hid)continue;const g=TF.D.gen.get(p.id)||1;if(!gens.has(g))gens.set(g,new Map([['__n',0]]));const m=gens.get(g);m.set('__n',m.get('__n')+1);
      const skip=p.fm&&p.fm.to?gk(p.fm.to):'';const ks=new Set();for(const f of ['pl','res','vm'])parts(p[f]).forEach(x=>{const k=gk(x);if(k&&k!=='_home'&&k!==skip){ks.add(k);nm[k]=nm[k]||x}});
      ks.forEach(k=>{m.set(k,(m.get(k)||0)+1);if(!kid||!kid(p))adult.add(k)})}
    if(kid)for(const [,m] of gens)for(const k of [...m.keys()])if(k!=='__n'&&!adult.has(k))m.delete(k);
    return {gens,nm}}
  /* für die Familien-Version: nur Summen */
  TF.filmStats=kid=>{const {gens,nm}=filmGens(kid);return {gens:[...gens.entries()].sort((a,b)=>a[0]-b[0]).map(([g,m])=>[g,[...m.entries()]]),nm}};
  function fdata(){const st=window.TF_DATA&&window.TF_DATA.stats;let gens,nm;
    if(st&&st.film&&Array.isArray(st.film.gens)){gens=new Map(st.film.gens.map(([g,l])=>[+g,new Map(l)]));nm=st.film.nm||{}}else ({gens,nm}=filmGens(null));
    const mom=[];for(const p of S.P.values())if(p.fm&&p.fm.to&&gk(p.fm.to))mom.push({g:TF.D.gen.get(p.id)||1,fm:p.fm,k:gk(p.fm.to)});
    const yr=new Map();for(const p of S.P.values()){const y=+(p.by||(p.bd?String(p.bd).slice(0,4):0));if(!y)continue;const g=TF.D.gen.get(p.id)||1;const r=yr.get(g)||[y,y];yr.set(g,[Math.min(r[0],y),Math.max(r[1],y)])}
    return {gens,nm,mom,yr}}
  const dname=(k,nm)=>{if(k==='_home')return (S.meta&&S.meta.village)||'';if(k==='turqi'||k==='stamboll')return L3('Stamboll','Istanbul','Istanbul');const e=EXTRA.find(x=>x[0]===k);if(e)return typeof e[1]==='function'?e[1]():e[1];return show(nm[k]||k)};
  function chapters(d){const gs=[...d.gens.keys()].sort((a,b)=>a-b),out=[];
    for(const g of gs){const m=d.gens.get(g),n=m.get('__n')||0,dest=[...m.entries()].filter(([k])=>k!=='__n').sort((a,b)=>b[1]-a[1]),mom=d.mom.filter(x=>x.g===g);
      const last=out[out.length-1];if(last&&!last.d.length&&!last.mom.length&&!dest.length&&!mom.length){last.g1=g;last.n+=n;continue}
      out.push({g0:g,g1:g,n,d:dest,mom})}
    /* bekannte Orte ohne Eintrag: Türkei dort, wo die Türkei zum ersten Mal vorkommt, sonst am Schluss */
    const have=new Set();out.forEach(c=>c.d.forEach(([k])=>have.add(k)));const firstTr=out.find(c=>c.d.some(([k])=>TRK.has(k)))||out[out.length-1];
    for(const [k] of EXTRA)if(!have.has(k)&&GEO[k]&&out.length)(TRK.has(k)?firstTr:out[out.length-1]).d.push([k,0]);
    out.forEach(c=>{const ys=[];for(let g=c.g0;g<=c.g1;g++)if(d.yr.get(g))ys.push(...d.yr.get(g));c.y=ys.length?Math.min(...ys)+' – '+(c===out[out.length-1]?L3('sot','heute','today'):Math.max(...ys)):'';
      c.t=L3('Brezi','Generation','Generation')+' '+(c.g0===c.g1?ROM[c.g0]||c.g0:(ROM[c.g0]||c.g0)+' – '+(ROM[c.g1]||c.g1))});
    return out}
  function chSentence(c,i,all){const v=(S.meta&&S.meta.village)||L3('fshati','das Dorf','the village');const far=c.d.filter(([k])=>!isLoc(k)),loc=c.d.filter(([k])=>isLoc(k));
    if(!c.d.length)return L3(`Gjithë familja jeton në ${v}.`,`Die ganze Familie lebt in ${v}.`,`The whole family lives in ${v}.`);
    if(i===all.length-1)return L3('Fëmijët rriten larg, rrënjët mbeten.','Die Kinder wachsen in der Ferne auf, die Wurzeln bleiben.','The children grow up far away, the roots remain.');
    if(far.length){const cs=[];far.forEach(([k])=>{const c2=TRK.has(k)?L3('Turqi','die Türkei','Turkey'):['zvicër','zvicerr','zürich','cyrih','dübendorf','glarus','chur','domatems','basel'].includes(k)?L3('Zvicër','die Schweiz','Switzerland'):dname(k,film.nm);if(!cs.includes(c2))cs.push(c2)});
      const l=cs.slice(0,4),s=l.length>1?l.slice(0,-1).join(', ')+L3(' e ',' und ',' and ')+l[l.length-1]:l[0];return L3(`Rruga çon deri në ${s}.`,`Der Weg führt bis nach ${s}.`,`The path leads as far as ${s}.`)}
    return loc.length?L3('Vajzat martohen dhe familja shtrihet në fshatrat përreth.','Die Töchter heiraten, die Familie breitet sich in den Dörfern aus.','Daughters marry and the family spreads to the villages around.'):''}
  /* ---- Bühne (einmal gebaut, für jede Leinwand ein eigener Renderer) ---- */
  let E3=null,E3p=null;
  const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
  const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
  function stage(){if(E3)return Promise.resolve(E3);if(E3p)return E3p;const AS=window.TF_AS||(x=>x);
    E3p=(async()=>{if(!window.THREE)await loadScript(AS('vendor/three.min.js'));const T=window.THREE;
      const [iw,ie,il]=await Promise.all(['art/map_world.jpg','art/map_eu.jpg','art/map_loc.jpg'].map(u=>loadImg(AS(u))));
      const scene=new T.Scene();
      const tex=(img,fade)=>{let src=img;if(fade){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='destination-in';
          for(const hz of [1,0]){const W=c.width,H=c.height,gr=hz?g.createLinearGradient(0,0,W,0):g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(fade,'#000');gr.addColorStop(1-fade,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}src=c}
        const t=new T.Texture(src);t.needsUpdate=true;if('colorSpace' in t)t.colorSpace='srgb';else t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
      const patch=(t,lo0,lo1,la0,la1,r,ord)=>{const g=new T.SphereGeometry(r,Math.max(12,Math.round((lo1-lo0)*3)),Math.max(12,Math.round((la1-la0)*3)),(lo0+180)*D3,(lo1-lo0)*D3,(90-la1)*D3,(la1-la0)*D3);
        const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:.92,metalness:0,transparent:ord>0,depthWrite:ord===0}));m.renderOrder=ord;scene.add(m)};
      patch(tex(iw,0),-180,180,-90,90,1,0);patch(tex(ie,.03),-10,42,34,58,1.00002,1);patch(tex(il,.06),20.6,22.8,41.6,43.2,1.00004,2);
      scene.add(new T.HemisphereLight(0xeef4ff,0x3a4a30,.5));const sun=new T.DirectionalLight(0xfff1d8,.62);scene.add(sun);
      const atm=new T.Mesh(new T.SphereGeometry(1.06,64,48),new T.ShaderMaterial({uniforms:{a:{value:0}},vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'uniform float a;varying vec3 n;void main(){float i=pow(max(0.,.72-dot(n,vec3(0,0,1.))),2.2);gl_FragColor=vec4(.35,.62,1.,1.)*i*a;}',side:T.BackSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));scene.add(atm);
      {const n=1800,p=new Float32Array(n*3);let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const u=r()*2-1,tt=r()*6.283,q=Math.sqrt(1-u*u);p.set([q*Math.cos(tt)*120,u*120,q*Math.sin(tt)*120],i*3)}
        const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));scene.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.3,sizeAttenuation:false,transparent:true,opacity:.75})))}
      const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,240,200,.85)');gr.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const t=new T.Texture(c);t.needsUpdate=true;return t})();
      const cam=new T.PerspectiveCamera(40,1,.001,300);
      return E3={T,scene,sun,atm,glow,cam,ren:null,cv:null,dyn:new T.Group()}})();
    E3p.catch(()=>{E3p=null});return E3p}
  const v3=(T,la,lo,r)=>{const ph=(lo+180)*D3,th=(90-la)*D3;return new T.Vector3(-r*Math.cos(ph)*Math.sin(th),r*Math.cos(th),r*Math.sin(ph)*Math.sin(th))};
  function label(T,txt,col){const c=document.createElement('canvas'),g=c.getContext('2d'),fs=54,f=`600 ${fs}px Inter,system-ui,sans-serif`;g.font=f;const W=Math.ceil(g.measureText(txt).width)+36;c.width=W;c.height=Math.round(fs*1.5);
    g.font=f;g.textBaseline='middle';g.lineJoin='round';g.lineWidth=11;g.strokeStyle='rgba(2,8,18,.88)';g.strokeText(txt,18,c.height/2);g.fillStyle=col;g.fillText(txt,18,c.height/2);const t=new T.Texture(c);t.needsUpdate=true;return {t,a:W/c.height}}
  /* Ablauf eines Films: Kamera-Punkte, Bögen, Orte. Alles hängt nur von der Zeit ab, darum gehen Springen und Pause ohne Fehler */
  function build(d){const {T,scene,glow}=E3;scene.remove(E3.dyn);E3.dyn.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map!==glow)o.material.map.dispose();o.material.dispose()}});
    const dyn=E3.dyn=new T.Group();scene.add(dyn);const H=GEO._home,CH=chapters(d);
    const LOCAL={la:H[0]+.075,lo:H[1]+.04,d:.026,ti:46,he:0},INTRO={la:H[0],lo:H[1],d:.010,ti:62,he:-35};
    const frame=(keys,ti)=>{const pts=keys.map(k=>GEO[k]).concat([H]);let la=0,lo=0;pts.forEach(p=>{la+=p[0];lo+=p[1]});la/=pts.length;lo/=pts.length;let sp=0;pts.forEach(p=>sp=Math.max(sp,gd(p,[la,lo])));return {la:la-sp*12/(1+sp*8),lo,d:Math.min(3.2,sp*2.7+.05),ti,he:0}};
    const KEYS=[{t:0,...INTRO}],EV=[],MOM=[];let t=5200;KEYS.push({t,...LOCAL});
    CH.forEach((c,i)=>{c.t0=t;
      for(const m of c.mom){const F=frame([m.k],24);KEYS.push({t:t+400,...LOCAL});KEYS.push({t:t+2600,...F});MOM.push({k:m.k,fm:m.fm,t0:t+1500,dur:4200,ch:i});KEYS.push({t:t+8600,...F});KEYS.push({t:t+10400,...LOCAL});t+=10400}
      const loc=c.d.filter(x=>isLoc(x[0])),far=c.d.filter(x=>!isLoc(x[0]));let e;
      if(!c.d.length)e=t+3400;else{const st=Math.min(240,2400/Math.max(1,loc.length));loc.forEach((x,j)=>EV.push({k:x[0],n:x[1],t0:t+600+j*st,dur:1300,ch:i}));e=t+600+loc.length*st+1400}
      KEYS.push({t:e,...LOCAL});
      if(far.length){const lastC=i===CH.length-1,F=frame(far.map(x=>x[0]),26);KEYS.push({t:e+2000,...F});far.forEach((x,j)=>EV.push({k:x[0],n:x[1],t0:e+900+j*330,dur:2300,ch:i}));e+=900+far.length*330+2700;KEYS.push({t:e,...F});if(!lastC){KEYS.push({t:e+1800,...LOCAL});e+=1800}}
      c.t1=e;t=e});
    const farAll=Object.keys(GEO).filter(k=>EV.some(e=>e.k===k)&&!isLoc(k));const ALL=frame(farAll.length?farAll:['_home'],20);KEYS.push({t:t+2600,...ALL});
    /* Orte: Säule, Ring, Punkt, Name */
    const FIN={};EV.forEach(e=>FIN[e.k]=(FIN[e.k]||0)+e.n);const N={},UP=new T.Vector3(0,1,0);
    const node=k=>{if(N[k])return N[k];const P=GEO[k],home=k==='_home',loc=home||isLoc(k),sc=loc?1:11,pos=v3(T,P[0],P[1],1.00006),col=home?0xff5a5a:0xffc96e;
      const grp=new T.Group();grp.position.copy(pos);grp.quaternion.setFromUnitVectors(UP,pos.clone().normalize());dyn.add(grp);const add=m=>{m.depthWrite=false;m.transparent=true;return m};
      const pil=new T.Mesh(new T.CylinderGeometry(.00009*sc,.00009*sc,1,10,1,true).translate(0,.5,0),add(new T.MeshBasicMaterial({color:col,opacity:0,blending:T.AdditiveBlending})));pil.scale.y=1e-6;grp.add(pil);
      const ring=new T.Mesh(new T.RingGeometry(.82,1,48).rotateX(-Math.PI/2),add(new T.MeshBasicMaterial({color:col,opacity:0,blending:T.AdditiveBlending,side:T.DoubleSide})));grp.add(ring);
      const dot=new T.Sprite(add(new T.SpriteMaterial({map:glow,color:col,opacity:0,depthTest:false,blending:T.AdditiveBlending,sizeAttenuation:false})));dot.renderOrder=9;dot.position.copy(pos);dyn.add(dot);
      const lab=new T.Sprite(add(new T.SpriteMaterial({opacity:0,depthTest:false,sizeAttenuation:false})));lab.renderOrder=10;lab.center.set(-.07,-.05);lab.position.copy(pos);dyn.add(lab);
      let near=false;if(!loc)for(const j in FIN)if(j!==k&&!isLoc(j)&&gd(GEO[j],P)<.012&&FIN[j]>(FIN[k]||0))near=true;
      return N[k]={k,loc,pil,ring,dot,lab,home,shown:null,asp:1,h:0,near,arr:Infinity}};
    const arc=(k,pale)=>{const A=H,B=GEO[k],a=gd(A,B),Hh=a*.3+.0007,pts=[];for(let i=0;i<=64;i++){const s=i/64,p1=A[0]*D3,l1=A[1]*D3,p2=B[0]*D3,l2=B[1]*D3;
        /* Grosskreis */const x1=Math.cos(p1)*Math.cos(l1),y1=Math.cos(p1)*Math.sin(l1),z1=Math.sin(p1),x2=Math.cos(p2)*Math.cos(l2),y2=Math.cos(p2)*Math.sin(l2),z2=Math.sin(p2);
        const sa=Math.sin(a)||1e-9,f1=a?Math.sin((1-s)*a)/sa:1-s,f2=a?Math.sin(s*a)/sa:s,x=f1*x1+f2*x2,y=f1*y1+f2*y2,z=f1*z1+f2*z2;
        pts.push(v3(T,Math.atan2(z,Math.hypot(x,y))/D3,Math.atan2(y,x)/D3,1.00006+Math.sin(Math.PI*s)*Hh))}
      const cu=new T.CatmullRomCurve3(pts),rr=.0001+a*.0035,col=pale?0xcfe4ff:0xffc66b,mk=(r,o)=>{const m=new T.Mesh(new T.TubeGeometry(cu,120,r,6),new T.MeshBasicMaterial({color:col,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.renderOrder=5;m.visible=false;dyn.add(m);return m};
      const head=new T.Sprite(new T.SpriteMaterial({map:glow,color:pale?0xe8f2ff:0xfff0c8,transparent:true,depthTest:false,blending:T.AdditiveBlending,sizeAttenuation:false}));head.renderOrder=8;head.visible=false;dyn.add(head);
      return {cu,core:mk(rr,.95),glow:mk(rr*(a<.03?2:2.6),.2),head}};
    EV.forEach(e=>{e.a=arc(e.k);const n=node(e.k);n.arr=Math.min(n.arr,e.t0+e.dur)});MOM.forEach(m=>m.a=arc(m.k,true));
    const HN=node('_home');HN.arr=0;
    return {CH,KEYS,EV,MOM,N,HN,TEND:t,TOTAL:t+5200,nm:d.nm}}
  const ease3=s=>.5-.5*Math.cos(Math.PI*s);
  function camAt(f,t){const {T,cam,sun}=E3,K=f.KEYS;let k=0;while(k<K.length-2&&t>K[k+1].t)k++;const A=K[k],B=K[k+1],s=ease3(Math.min(1,Math.max(0,(t-A.t)/Math.max(1,B.t-A.t)))),L=(x,y)=>x+(y-x)*s;
    const d=Math.exp(L(Math.log(A.d),Math.log(B.d)))*(1+.025*Math.sin(t/5200)),ti=L(A.ti,B.ti),he=L(A.he,B.he)+Math.sin(t/7000)*7,Tg=v3(T,L(A.la,B.la),L(A.lo,B.lo),1),up=Tg.clone().normalize();
    const no=new T.Vector3(0,1,0).sub(up.clone().multiplyScalar(up.y)).normalize(),ea=new T.Vector3().crossVectors(no,up),fw=no.clone().multiplyScalar(Math.cos(he*D3)).addScaledVector(ea,Math.sin(he*D3));
    cam.position.copy(Tg).addScaledVector(up,d*Math.cos(ti*D3)).addScaledVector(fw,-d*Math.sin(ti*D3));cam.up.copy(fw);cam.lookAt(Tg);
    cam.near=Math.max((cam.position.length()-1)*.25,2e-5);cam.updateProjectionMatrix();sun.position.copy(cam.position).addScaledVector(up,.5).addScaledVector(ea,-.4);return d}
  function setLab(n,txt){if(n.shown===txt)return;n.shown=txt;const L=label(E3.T,txt,n.home?'#ffffff':'#fff1cf');if(n.lab.material.map)n.lab.material.map.dispose();n.lab.material.map=L.t;n.lab.material.needsUpdate=true;n.asp=L.a}
  /* ein Bild zum Zeitpunkt t */
  function render3(f,t){const {ren,cv,cam,scene,atm}=E3;if(!ren||!cv)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const sz=ren.getSize(new E3.T.Vector2());if(sz.x!==w||sz.y!==h){ren.setSize(w,h,false);cam.aspect=w/h}
    const vd=camAt(f,t);atm.material.uniforms.a.value=Math.min(1,Math.max(0,(vd-.15)/.5));const pulse=(t%1500)/1500,cnt={};
    const arcAt=(a,p,act,base)=>{if(p<=0){a.core.visible=a.glow.visible=a.head.visible=false;return}const q=Math.min(1,p),k=Math.floor(ease3(q)*120)*36;a.core.visible=a.glow.visible=true;a.core.geometry.setDrawRange(0,k);a.glow.geometry.setDrawRange(0,k);
      a.core.material.opacity=act?.8*base:.28*base;a.glow.material.opacity=act?.15*base:.05*base;if(q<1){a.head.visible=true;a.head.position.copy(a.cu.getPoint(ease3(q)));a.head.scale.setScalar(.026)}else a.head.visible=false};
    f.EV.forEach(e=>{const p=(t-e.t0)/e.dur;arcAt(e.a,p,t<f.CH[e.ch].t1,1);if(p>=1)cnt[e.k]=(cnt[e.k]||0)+e.n});
    /* der Weg ohne Rückkehr: ein blasses Licht, das vor dem Ziel verlischt */
    f.MOM.forEach(m=>{const p=(t-m.t0)/m.dur;if(p<=0){arcAt(m.a,0);return}const q=Math.min(.82,p),fade=p<1?1:Math.max(0,1-(p-1)*1.2);arcAt(m.a,q,true,fade*(.55+.45*Math.max(0,1-p/.82)));if(fade<=0)m.a.core.visible=m.a.glow.visible=false;m.a.head.visible=p<.82;m.a.head.material.opacity=Math.max(0,1-p/.82)});
    for(const k in f.N){const n=f.N[k];if(n.home)continue;const c=cnt[k]||0,on=t>=n.arr;
      if(!on){n.dot.material.opacity=n.lab.material.opacity=n.pil.material.opacity=n.ring.material.opacity=0;continue}
      setLab(n,dname(k,f.nm)+(c?'  '+c:''));const since=t-n.arr,hT=(n.loc?.0011:.011)+(n.loc?.0008:.006)*Math.sqrt(c);n.h+=(hT-n.h)*.08;n.pil.scale.y=Math.max(n.h,1e-6);n.pil.material.opacity=.55;
      n.ring.scale.setScalar((n.loc?.0016:.018)*(.4+pulse*1.6));n.ring.material.opacity=.55*(1-pulse);n.dot.material.opacity=1;n.dot.scale.setScalar(.016+(since<600?.02*(1-since/600):0));
      const persist=n.loc?c>=4:!n.near,tr=Math.max(0,1-Math.max(0,since-1300)/500),far=n.loc?1-Math.min(1,Math.max(0,(vd-.1)/.08)):Math.min(1,Math.max(0,(vd-.08)/.1));
      n.lab.material.opacity=Math.min(1,since/350)*(persist?1:tr)*far;const ls=Math.min(.034,.03*Math.max(.8,520/h));n.lab.scale.set(ls*n.asp,ls,1)}
    const HN=f.HN;setLab(HN,dname('_home',f.nm));HN.dot.material.opacity=1;HN.dot.scale.setScalar(.022+(.5+.5*Math.sin(t/330))*.008);HN.pil.material.opacity=.7;HN.pil.scale.y=.0035;HN.ring.material.opacity=.6*(1-pulse);HN.ring.scale.setScalar(.0022*(.4+pulse*1.6));
    HN.lab.material.opacity=1-Math.min(1,Math.max(0,(vd-.25)/.2))*.6;const hs=Math.min(.038,.034*Math.max(.8,520/h));HN.lab.scale.set(hs*HN.asp,hs,1);
    /* Namen dürfen sich nicht überdecken: zuerst das Dorf, dann die grössten Orte, dann die neuesten */
    const box=[],ph=h*1.374,list=Object.values(f.N).filter(n=>n.lab.material.opacity>.02).sort((a,b)=>(b.home-a.home)||((cnt[b.k]||0)-(cnt[a.k]||0))||(b.arr-a.arr)),v=new E3.T.Vector3();
    for(const n of list){v.copy(n.lab.position).project(cam);if(v.z>1){n.lab.material.opacity=0;continue}const x=(v.x+1)/2*w,y=(1-v.y)/2*h,hh=n.lab.scale.y*ph,ww=hh*n.asp,x0=x+ww*.07,y0=y-hh*1.05;
      if(box.some(b=>x0<b[2]&&x0+ww>b[0]&&y0<b[3]&&y0+hh>b[1]))n.lab.material.opacity=0;else box.push([x0,y0,x0+ww,y0+hh])}
    ren.render(scene,cam)}
  /* Text über dem Bild: Titel, Jahre, Zähler, besonderer Moment */
  function overlay(f,t){const q=id=>document.getElementById(id),op=(el,v)=>{if(el)el.style.opacity=Math.max(0,Math.min(1,v)).toFixed(3)};
    const it=q('udi'),tt=q('udt'),nb=q('udnb'),mo=q('udm');if(!tt)return;
    op(it,t<5200?Math.min(1,t/900)*Math.min(1,(4800-t)/700):0);
    const ci=f.CH.findIndex(c=>t>=c.t0&&t<c.t1);
    if(ci>=0){const c=f.CH[ci],a=Math.min(1,(t-c.t0)/500)*Math.min(1,(c.t1-t)/400),base=f.CH.slice(0,ci).reduce((s,x)=>s+x.n,0);
      tt.firstChild.textContent=c.t;tt.lastChild.textContent=c.y;op(tt,a);q('udn').firstChild.textContent=Math.round(base+c.n*Math.min(1,(t-c.t0)/((c.t1-c.t0)*.7)));
      q('udn').lastChild.textContent=L3('persona deri tani','Personen bis jetzt','people so far');op(nb,1)}
    else if(t>=f.TEND){op(tt,0);const tot=f.CH.reduce((s,x)=>s+x.n,0),pl=new Set(f.EV.map(e=>e.k)).size+1;q('udn').firstChild.textContent=tot;
      q('udn').lastChild.textContent=L3(`persona · ${f.CH[f.CH.length-1].g1} breza · ${pl} vende`,`Personen · ${f.CH[f.CH.length-1].g1} Generationen · ${pl} Orte`,`people · ${f.CH[f.CH.length-1].g1} generations · ${pl} places`);op(nb,1)}
    else op(nb,0);
    const m=f.MOM.find(x=>t>=x.t0-300&&t<x.t0+x.dur+3600);
    if(m&&mo){const lang=(TF.lang||'sq'),txt=m.fm[lang]||m.fm.sq||'';if(mo.dataset.k!==m.k+txt){mo.dataset.k=m.k+txt;mo.innerHTML=(m.fm.y?`<b>${esc(m.fm.y)}</b>`:'')+`<span>${esc(txt)}</span>`}
      op(mo,Math.min(1,(t-m.t0+300)/1200)*Math.min(1,(m.t0+m.dur+3600-t)/900))}else op(mo,0)}
  /* Satz unter dem Titel (im Kopf über dem Film) */
  function curCh(){if(!film||!film.f)return -1;return film.f.CH.findIndex(c=>film.t>=c.t0&&film.t<c.t1)}
  function filmStart(){filmStop();const d=fdata();film={f:null,t0:performance.now(),t:0,pause:0,raf:0,end:false,nm:d.nm,loading:true};filmUi();
    stage().then(()=>{if(!film)return;film.f=build(d);film.nm=d.nm;film.loading=false;bind();filmUi();film.t0=performance.now();if(RM()){film.t=film.f.TOTAL;film.end=true;frame3();filmUi();return}film.raf=requestAnimationFrame(tick)})
      .catch(()=>{if(film){film.loading=false;film.err=true;filmUi()}})}
  function bind(){const cv=document.getElementById('udcv');if(!cv||!E3)return false;if(E3.cv!==cv){if(E3.ren){try{E3.ren.dispose()}catch(e){}}const T=E3.T;
      try{E3.ren=new T.WebGLRenderer({canvas:cv,antialias:true});}catch(e){E3.ren=null;if(film){film.err=true;filmUi()}return false}
      E3.ren.setPixelRatio(Math.min(devicePixelRatio||1,2));if('outputColorSpace' in E3.ren)E3.ren.outputColorSpace='srgb';else E3.ren.outputEncoding=T.sRGBEncoding;E3.ren.toneMapping=T.NoToneMapping;E3.cv=cv}return true}
  function frame3(){if(!film||!film.f)return;if(!bind())return;render3(film.f,film.t);overlay(film.f,film.t)}
  function tick(now){if(!film)return;if(S.view!=='udhetimi'||!document.getElementById('udcv')){filmStop();film=null;return}
    if(!film.pause){const prev=curCh();film.t=now-film.t0;if(film.t>=film.f.TOTAL){film.t=film.f.TOTAL;film.end=true;frame3();filmStop();filmUi();return}if(curCh()!==prev)filmUi()}
    frame3();film.raf=requestAnimationFrame(tick)}
  /* ---- Fertiger Film als Video (Satellitenbilder). Haupt-App: art/udhetimi.mp4, Familien-Version: udhetimi.mp4 daneben,
     online: verschlüsselt, der Schlüssel kommt erst nach der Anmeldung. Klappt es nicht, läuft der 3D-Film oben. ---- */
  const VT=[['I – III',20.2],['IV',22.8],['V',39],['VI',65.4],['VII',82.9],['VIII',100.5]];
  const VX=()=>[[L3('Fshatrat e martesave','Heiratsdörfer','Marriage villages'),112.6],[L3('Bota','Welt','World'),124.4]];
  const VC=v=>[[.3,`Die Reise der Familie: von ${v} in die Welt.`,`The family journey: from ${v} into the world.`],[9.6,`Es waren zwei Brüder: Der eine ging nach Stubëll, der andere blieb in ${v}. Hier beginnen unsere Wurzeln.`,`There were two brothers: one went to Stubëll, the other stayed in ${v}. Our roots begin here.`],
    [18.6,`Über Generationen lebt die Familie in ${v}.`,`For generations the family lives in ${v}.`],[23,'Die Töchter heiraten in die Dörfer der Umgebung.','The daughters marry into the villages around.'],[28,'@fm',''],[38.8,'Die Töchter heiraten immer weiter weg, von Dorf zu Dorf.','The daughters marry further and further away, from village to village.'],
    [45.2,'Nach 1953 ziehen viele Albaner aus Mazedonien in die Türkei, auch aus unserer Familie.','After 1953 many Albanians from Macedonia move to Turkey, some of our family too.'],[51.8,'In diesen Orten der Türkei liessen sich viele Albaner nieder.','Many Albanians settled in these places in Turkey.'],
    [65,'Die Heirat führt die Töchter in den ganzen Karadak und ins Tal von Preshevë.','Marriage takes the daughters all over Karadak and the Preshevë valley.'],[74.3,'Ab den 60er-Jahren gehen die Männer zur Arbeit in die Schweiz, nach Österreich und Deutschland.','From the 1960s the men go to work in Switzerland, Austria and Germany.'],
    [82.5,'Die Familie wächst: Kumanovo wird das neue Zentrum.','The family grows: Kumanovo becomes the new centre.'],[90.8,'Die Familien kommen nach. Die Schweiz wird das zweite Zuhause.','The families follow. Switzerland becomes the second home.'],[100.5,'Die Kinder wachsen in der Ferne auf, die Wurzeln bleiben.','The children grow up far away, the roots remain.'],
    [112,'Alle Dörfer, in die die Töchter unserer Familie geheiratet haben.','All the villages our daughters married into.'],[124.4,'Das ist unser Weg: von einem Dorf an viele Orte.','This is our path: from one village to many places.']];
  const VSIZE=26239823;let vel=null,vurl='',vno=false;
  const vkey=()=>{for(const p of S.P.values()){const m=/film:([0-9a-f]{64})/.exec(p.src||'');if(m)return m[1]}return ''};
  const vcan=()=>!vno&&!(window.TF_CLOUD&&!vkey());
  async function vload(on){if(vurl)return vurl;const cl=!!window.TF_CLOUD,r=await fetch(cl?'art/film1.bin':window.TF_OFFLINE?'udhetimi.mp4':'art/udhetimi.mp4');if(!r.ok)throw new Error('film '+r.status);
    const tot=+r.headers.get('content-length')||VSIZE;let buf;
    if(r.body&&r.body.getReader){const rd=r.body.getReader(),ch=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;on(Math.min(99,Math.round(n/Math.max(tot,VSIZE)*100)))}buf=await new Blob(ch).arrayBuffer()}else buf=await r.arrayBuffer();
    if(buf.byteLength<VSIZE*.9)throw new Error('film size');
    if(cl){const k=await crypto.subtle.importKey('raw',Uint8Array.from(vkey().match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(buf,0,12)},k,new Uint8Array(buf,12))}
    return vurl=URL.createObjectURL(new Blob([buf],{type:'video/mp4'}))}
  function vfall(){vno=true;vel=null;if(!film||!film.vid)return;film={loading:true};TF.renderView(false);setTimeout(()=>{filmFit();filmStart()},30)}
  function vstart(){const me=film={vid:true,loading:true,pc:0};TF.renderView(false);vplace();
    vload(p=>{if(film===me&&p!==me.pc){me.pc=p;vui()}}).then(u=>{if(film!==me)return;
      const v=vel=document.createElement('video');v.className='udvid';v.muted=true;v.playsInline=true;v.controls=true;v.preload='auto';v.disablePictureInPicture=true;v.setAttribute('playsinline','');v.setAttribute('controlslist','nodownload noremoteplayback');v.setAttribute('aria-label',L3('Film i udhëtimit të familjes','Film der Reise der Familie','Film of the family journey'));
      v.oncontextmenu=e=>e.preventDefault();v.onerror=()=>{if(vel===v)vfall()};['timeupdate','play','pause','ended','seeked'].forEach(n=>v.addEventListener(n,()=>{if(n==='play')me.stop=false;if(n==='pause'&&v.isConnected)me.stop=true;vui()}));
      v.src=u;me.loading=false;vplace();v.play().catch(()=>{});document.querySelector('.udfilm')?.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'})}).catch(()=>{if(film===me)vfall()})}
  function vplace(){const b=document.getElementById('udvb');if(b&&vel&&film&&film.vid&&!film.loading&&vel.parentNode!==b){b.textContent='';b.appendChild(vel);if(!film.stop&&!vel.ended)vel.play().catch(()=>{})}vui()}
  function vui(){if(!film||!film.vid)return;const b=document.getElementById('udvb');if(b&&film.loading)b.innerHTML=`<p class="udvl">${esc(L3('Filmi po hapet …','Der Film wird geöffnet …','The film is opening …'))}<b>${film.pc} %</b><i><u style="width:${film.pc}%"></u></i></p>`;
    const v=film.loading?null:vel,t=v?v.currentTime:0,all=[...VT,...VX()];let ci=-1;all.forEach((x,i)=>{if(v&&t>=x[1]-.05)ci=i});
    document.querySelectorAll('[data-udvt]').forEach((x,i)=>x.classList.toggle('on',i===ci));
    const cap=document.getElementById('udcap');if(cap&&TF.lang!=='sq'){const c=VC((S.meta&&S.meta.village)||L3('fshati','dem Dorf','the village')).filter(x=>t>=x[0]).pop();let x='';if(c&&v){if(c[1]==='@fm'){const p=[...S.P.values()].find(q=>q.fm&&q.fm.de);x=p?(p.fm[TF.lang]||p.fm.de||''):''}else x=L3('',c[1],c[2])||c[2]}if(cap.textContent!==x)cap.textContent=x}
    const pb=document.querySelector('[data-udpause]');if(pb)pb.textContent=v&&v.ended?L3('Luaj përsëri','Nochmals abspielen','Play again'):v&&v.paused?L3('Vazhdo','Weiter','Continue'):L3('Pauzë','Pause','Pause')}
  function filmStop(){if(film&&film.vid&&vel)vel.pause();if(film&&film.raf)cancelAnimationFrame(film.raf);if(film)film.raf=0}
  function filmJump(i){if(!film||!film.f)return;const c=film.f.CH[i];if(!c)return;film.t=c.t0;film.t0=performance.now()-c.t0;film.end=false;if(film.pause)film.pause=performance.now();if(!film.raf&&!RM())film.raf=requestAnimationFrame(tick);frame3();filmUi()}
  /* Karte so hoch, dass Satz, Film und Knöpfe zusammen zu sehen sind */
  function filmFit(){const cv=document.getElementById('udcv');if(!cv)return;const tb=document.getElementById('tabs');const tr=tb&&getComputedStyle(tb).display!=='none'?tb.getBoundingClientRect():null;
    let bot=tr&&tr.height&&tr.top>innerHeight*.5?tr.top:innerHeight;const fx=document.getElementById('fxg');if(fx&&fx.offsetParent&&getComputedStyle(fx).display!=='none'){const fr=fx.getBoundingClientRect();if(fr.height&&fr.top>innerHeight*.5)bot=Math.min(bot,fr.top)}
    const hd=document.querySelector('header.top');const top=hd?Math.max(0,hd.getBoundingClientRect().bottom):0;const cap=document.getElementById('udcap'),pb=document.querySelector('[data-udpause]');const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;
    const h=(bot-top)/z-(cap?cap.offsetHeight:60)-(pb?pb.offsetHeight:44)-44;cv.style.height=Math.round(Math.max(260,Math.min(680,h)))+'px'}
  function filmUi(){const cap=document.getElementById('udcap');const f=film&&film.f,ci=curCh();
    if(cap)cap.textContent=!film?'':film.err?L3('Filmi nuk mund të hapet në këtë pajisje.','Der Film kann auf diesem Gerät nicht geöffnet werden.','The film cannot be opened on this device.'):film.loading?L3('Filmi po hapet …','Der Film wird geöffnet …','The film is opening …'):film.end?L3('Kjo është rruga jonë: nga një fshat në shumë vende.','Das ist unser Weg: von einem Dorf an viele Orte.','This is our path: from one village to many places.'):ci>=0?chSentence(f.CH[ci],ci,f.CH):f&&film.t>=f.TEND?L3('Një rrënjë, shumë degë.','Eine Wurzel, viele Äste.','One root, many branches.'):L3('Udhëtimi i familjes fillon …','Die Reise der Familie beginnt …','The family journey begins …');
    document.querySelectorAll('[data-udfi]').forEach(b=>b.classList.toggle('on',!!f&&!film.end&&+b.dataset.udfi===ci));
    const gb=document.querySelector('.udgen.udch');if(gb&&f&&!gb.dataset.ok){gb.dataset.ok=1;gb.insertAdjacentHTML('beforeend',f.CH.map((c,i)=>`<button class="btn line sm" data-udfi="${i}">${esc(TF.t('genS',c.t.split(' ').slice(1).join(' ')))}</button>`).join(''))}
    const pb=document.querySelector('[data-udpause]');if(pb)pb.textContent=film&&film.end?L3('Luaj përsëri','Nochmals abspielen','Play again'):film&&film.pause?L3('Vazhdo','Weiter','Continue'):L3('Pauzë','Pause','Pause')}
  TF.RV.udhetimi=()=>{const d=data();if(G>d.max)G=0;const cur=sumUpTo(d,G);
    const list=[...cur.entries()].sort((a,b)=>a[0]==='__other'?1:b[0]==='__other'?-1:b[1]-a[1]);const mx=Math.max(1,...list.map(x=>x[1]));
    const v=(S.meta&&S.meta.village)||L3('fshati','dem Dorf','the village');const playing=!!film;
    const vhtml=()=>`<div class="udfilm">${TF.lang==='sq'?'':'<p id="udcap" class="udcap udcapv" aria-live="off"></p>'}<div class="udstage" id="udvb"></div>
        <div class="udgen udch"><button class="btn sm" data-udpause>${esc(L3('Pauzë','Pause','Pause'))}</button><button class="btn line sm" data-udclose>${esc(L3('Mbylle filmin','Film schliessen','Close film'))}</button>${VT.map(x=>`<button class="btn line sm" data-udvt="${x[1]}">${esc(TF.t('genS',x[0]))}</button>`).join('')}${VX().map(x=>`<button class="btn line sm" data-udvt="${x[1]}">${esc(x[0])}</button>`).join('')}</div></div>`;
    return `<section class="sec ud"><h2>${esc(L3('Udhëtimi ynë','Unsere Reise','Our journey'))}</h2><p class="muted">${esc(L3(`Ku kanë lindur anëtarët, brez pas brezi: nga ${v} në Kumanovë, Zvicër dhe Turqi.`,`Wo die Mitglieder geboren sind, Generation für Generation: von ${v} nach Kumanovo, in die Schweiz und die Türkei.`,`Where members were born, generation by generation: from ${v} to Kumanovo, Switzerland and Turkey.`))}</p>
      ${playing&&film.vid?vhtml():playing?`<div class="udfilm"><p id="udcap" class="udcap" aria-live="polite"></p><div class="udstage"><canvas id="udcv" role="img" aria-label="${esc(L3('Film i udhëtimit të familjes në 3D','Film der Reise der Familie in 3D','3D film of the family journey'))}"></canvas>
        <div class="udov udi" id="udi"><b>${esc(L3('Udhëtimi i familjes','Die Reise der Familie','The family journey'))}</b><span>${esc(L3(`Nga ${v} në botë`,`Von ${v} in die Welt`,`From ${v} into the world`))}</span></div>
        <div class="udov udt" id="udt"><b></b><span></span></div><div class="udov udm" id="udm"></div>
        <div class="udov udnb" id="udnb"><div id="udn">0<small></small></div></div></div>
        <div class="udgen udch"><button class="btn sm" data-udpause>${esc(L3('Pauzë','Pause','Pause'))}</button><button class="btn line sm" data-udclose>${esc(L3('Mbylle filmin','Film schliessen','Close film'))}</button></div></div>`
      :`<div class="udgen"><button class="btn line sm ${G===0?'on':''}" data-udg="0">${esc(L3('Të gjithë','Alle','All'))}</button>${Array.from({length:d.max},(_,i)=>i+1).filter(g=>d.gens.has(g)).map(g=>`<button class="btn line sm ${G===g?'on':''}" data-udg="${g}">${esc(TF.t('genS',g))}</button>`).join('')}<button class="btn sm" data-udplay>${ico('udhetimi')}${esc(L3('Luaj filmin','Film abspielen','Play the film'))}</button></div>${svgs(d,G)}`}
      ${(()=>{const nm=[...cur.keys()].filter(k=>k!=='__other'&&!gk(k));return nm.length&&!playing?`<p class="muted" style="font-size:14px;margin:4px 0 0">${esc(L3('Ende jo në hartë: ','Noch nicht auf der Karte: ','Not on the map yet: ')+nm.map(show).join(', '))}</p>`:''})()}
      <div class="udlist" style="min-height:${d.places*41}px">${list.map(([k,n])=>`<div><span>${esc(show(k))}<i style="width:${n/mx*100}%"></i></span><b>${n}</b></div>`).join('')}</div>
      <p class="muted" style="font-size:14px">${esc(L3(`Te ${d.miss} persona vendi i lindjes mungon. Na e dërgo dhe harta plotësohet.`,`Bei ${d.miss} Personen fehlt der Geburtsort. Schick ihn uns, dann wird die Karte vollständiger.`,`For ${d.miss} people the birthplace is missing. Send it to us and the map gets more complete.`))}</p></section>`};
  const afterRender=()=>{if(film&&!film.vid){filmFit();frame3();filmUi();if(film.f&&!film.raf&&!film.end&&!RM())film.raf=requestAnimationFrame(tick)}};
  addEventListener('resize',()=>{if(S.view==='udhetimi'&&film&&!film.vid){filmFit();frame3()}});
  document.addEventListener('click',e=>{if(S.view!=='udhetimi')return;const b=e.target.closest('[data-udg],[data-udplay],[data-udpause],[data-udfi],[data-udvt],[data-udclose]');if(!b)return;
    if(b.dataset.udg!=null){G=+b.dataset.udg;TF.renderView(false);return}
    if(b.hasAttribute('data-udplay')&&vcan()){vstart();return}
    if(b.dataset.udvt!=null){if(film&&film.vid&&vel&&!film.loading){vel.currentTime=+b.dataset.udvt;vel.play().catch(()=>{})}return}
    if(b.hasAttribute('data-udpause')&&film&&film.vid){if(vel&&!film.loading){if(vel.ended)vel.currentTime=0;vel.paused||vel.ended?vel.play().catch(()=>{}):vel.pause()}return}
    if(b.hasAttribute('data-udplay')){film={loading:true};TF.renderView(false);setTimeout(()=>{filmFit();filmStart();document.querySelector('.udfilm')?.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'})},30);return}
    if(b.hasAttribute('data-udclose')){filmStop();film=null;TF.renderView(false);return}
    if(b.hasAttribute('data-udpause')){if(!film||!film.f)return;if(film.end){filmStart();return}if(film.pause){film.t0+=performance.now()-film.pause;film.pause=0}else film.pause=performance.now();filmUi();return}
    if(b.dataset.udfi!=null){filmJump(+b.dataset.udfi)}});
  /* nach jedem Zeichnen der Seite den Film weiterführen */
  let lastCv=null;const mo=new MutationObserver(()=>{if(film&&film.vid){if(S.view!=='udhetimi'||!document.querySelector('.udfilm')){filmStop();film=null}else{const b=document.getElementById('udvb');if(b&&(vel&&!film.loading?vel.parentNode!==b:!b.firstChild))vplace()}return}if(S.view!=='udhetimi'||!film)return;const cv=document.getElementById('udcv');if(cv&&cv!==lastCv){lastCv=cv;afterRender()}});
  const obs=()=>mo.observe(document.body,{childList:true,subtree:true});document.body?obs():addEventListener('DOMContentLoaded',obs);
}
}

/* ===== Miqtë tanë: Familien, mit denen wir durch Heirat verbunden sind (nur Nachnamen, kein «verwandt») ===== */
{const {S,P,esc,norm}=TF;const L3=(a,b,c)=>TF.L5(a,b,c);
  function miqte(){const fams=new Set(((S.meta&&S.meta.fams)||[]).map(x=>norm(x)));const m=new Map();
    for(const p of S.P.values()){if(p.hid||TF.isMinor(p)||!p.sp)continue;if(/divorc|geschieden|ndar/i.test(String(p.cs||'')))continue;
      const raw=String(p.sp).replace(/\(.*?\)/g,' ').replace(/\s+/g,' ').trim();if(!raw)continue;
      const parts=raw.split(/\s+-\s+|\s*–\s*/).map(x=>x.trim()).filter(Boolean);let part=parts.find(x=>!fams.has(norm(x.split(/\s+/).pop())))||'';if(!part)continue;
      const ws=part.split(/\s+/);if(ws.length<2&&parts.length<2)continue;const ln=ws.length>=2?ws[ws.length-1]:ws[0];if(!ln||fams.has(norm(ln)))continue;
      const k=ln.charAt(0).toUpperCase()+ln.slice(1);if(!m.has(k))m.set(k,[]);m.get(k).push({id:p.id,sp:ws.length>=2?ws.slice(0,-1).join(' '):raw.split(/\s+/)[0]})}
    return [...m.entries()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],'sq'))}
  const _st=TF.RV.statistika;
  TF.RV.statistika=(...a)=>{const h=_st(...a);if(typeof h!=='string'||window.TF_dlMode==='none'||window.TF_CHECK)return h;const L=miqte();if(!L.length)return h;
    const tot=L.reduce((x,y)=>x+y[1].length,0);
    return h+`<section class="sec miq"><div class="sec-h"><div><h2>${esc(L3('Miqtë tanë','Unsere Verschwägerten','Our in-laws'))}</h2><p class="muted">${esc(L3(`Familjet me të cilat jemi lidhur me martesë: ${L.length} mbiemra, ${tot} martesa. I njëjti mbiemër nuk do të thotë gjithmonë e njëjta familje.`,`Familien, mit denen wir durch Heirat verbunden sind: ${L.length} Nachnamen, ${tot} Ehen. Gleicher Nachname heisst nicht immer gleiche Familie.`,`Families we are joined with by marriage: ${L.length} surnames, ${tot} marriages. The same surname does not always mean the same family.`))}</p></div></div>
      <label class="f"><span>${esc(L3('Kërko mbiemrin','Nachnamen suchen','Search for a surname'))}</span><input type="search" id="mq_q" autocomplete="off"></label>
      <div class="mql">${L.map(([k,l])=>`<details class="mqi" data-k="${esc(norm(k))}"><summary><b>${esc(k)}</b><span class="badge">${l.length}</span></summary><div class="mqp">${l.map(x=>`<button class="btn line sm" data-open="${esc(x.id)}">${esc(TF.fullName(P(x.id)))} · ${esc(x.sp)}</button>`).join('')}</div></details>`).join('')}</div></section>`};
  document.addEventListener('input',e=>{if(e.target.id!=='mq_q')return;const q=norm(e.target.value.trim());document.querySelectorAll('.mqi').forEach(d=>{d.hidden=!!q&&!d.dataset.k.includes(q)})});
}

/* ===== Wandkalender als PDF (nur Admin in der Haupt-App): 12 Seiten, ein Monat pro Seite ===== */
{const {S,P,esc}=TF;const L3=(a,b,c)=>TF.L5(a,b,c);
  const MON=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'],WD=['Hë','Ma','Më','En','Pr','Sh','Di'];
  /* alle Tage mit ganzem Datum: Geburtstage (Lebende, Ehepartner) und Gedenktage (Verstorbene) */
  function entries(){const L=[];for(const p of S.P.values()){if(p.hid)continue;const alive=TF.alive(p);
      if(p.bd&&String(p.bd).length===10){if(alive)L.push({id:'b'+p.id,k:'b',m:+p.bd.slice(5,7),d:+p.bd.slice(8,10),y:+p.bd.slice(0,4),n:p.n,full:TF.fullName(p),kid:TF.isMinor(p)})}
      if(p.dd&&String(p.dd).length===10)L.push({id:'d'+p.id,k:'d',m:+p.dd.slice(5,7),d:+p.dd.slice(8,10),y:+p.dd.slice(0,4),n:p.n,full:TF.fullName(p),kid:false});
      if(p.spBd&&String(p.spBd).length===10&&alive){const sn=String(p.sp||'').replace(/\s*\(.*?\)\s*/g,' ').trim();L.push({id:'s'+p.id,k:'b',m:+p.spBd.slice(5,7),d:+p.spBd.slice(8,10),y:+p.spBd.slice(0,4),n:sn.split(/\s+/)[0]||sn,full:sn,kid:false})}}
    return L.sort((a,b)=>a.m-b.m||a.d-b.d)}
  async function build(year,fmt,sel){const J=await window.TF_loadJsPDF();const {jsPDF}=J;const doc=new jsPDF({unit:'mm',format:fmt.toLowerCase(),orientation:'portrait'});
    const W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),k=W/210;const red=[122,20,36],gold=[201,164,87],ink=[42,26,18],mut=[120,104,90];
    const village=(S.meta&&S.meta.village)||'',fam=((S.meta&&S.meta.fams)||[]).join(' · ');
    for(let mo=1;mo<=12;mo++){if(mo>1)doc.addPage();
      doc.setFillColor(250,246,239);doc.rect(0,0,W,H,'F');
      /* Kopf: Monat, Jahr, goldene Linien */
      doc.setFillColor(...red);doc.rect(0,0,W,46*k,'F');doc.setDrawColor(...gold);doc.setLineWidth(1.2*k);doc.line(0,46*k,W,46*k);
      doc.setTextColor(240,215,154);doc.setFont('times','bold');doc.setFontSize(44*k);doc.text(MON[mo-1],14*k,30*k);
      doc.setFontSize(24*k);doc.text(String(year),W-14*k,30*k,{align:'right'});doc.setFont('helvetica','normal');doc.setFontSize(10*k);doc.setTextColor(236,217,194);doc.text('Trungu Familjar'+(fam?' · '+fam:'')+(village?' · '+village:''),14*k,40*k);
      /* Raster */
      const top=58*k,gx=10*k,gw=W-20*k,cw=gw/7;const first=(new Date(year,mo-1,1).getDay()+6)%7,days=new Date(year,mo,0).getDate();const rows=Math.ceil((first+days)/7);const ch=(H-top-26*k)/rows;
      doc.setFont('helvetica','bold');doc.setFontSize(10*k);doc.setTextColor(...mut);WD.forEach((w,i)=>doc.text(w,gx+cw*i+cw/2,top-3*k,{align:'center'}));
      const ev=sel.filter(e=>e.m===mo||(e.m===2&&e.d===29&&mo===2));
      for(let d=1;d<=days;d++){const c=first+d-1,x=gx+(c%7)*cw,y=top+Math.floor(c/7)*ch;const we=c%7>=5;
        doc.setFillColor(...(we?[244,235,221]:[255,255,255]));doc.setDrawColor(...[230,220,203]);doc.setLineWidth(.3*k);doc.roundedRect(x+.8*k,y+.8*k,cw-1.6*k,ch-1.6*k,2*k,2*k,'FD');
        doc.setFont('times','bold');doc.setFontSize(15*k);doc.setTextColor(...(we?red:ink));doc.text(String(d),x+3.5*k,y+8*k);
        /* 29. Februar: in Jahren ohne diesen Tag am 28. zeigen */
        const here=ev.filter(e=>e.d===d||(e.m===2&&e.d===29&&d===28&&days===28));let ly=y+13*k;
        for(const e of here){if(ly>y+ch-3*k)break;const age=year-e.y;doc.setFont('helvetica',e.k==='d'?'italic':'bold');doc.setFontSize(8.2*k);doc.setTextColor(...(e.k==='d'?mut:red));
          const t=e.k==='d'?'✝ '+e.n:`${e.n} ${age>0?age:''}`.trim();const lines=doc.splitTextToSize(e.k==='d'?'Përkujtim: '+e.n:t,cw-6*k);doc.text(lines.slice(0,2),x+3*k,ly);ly+=lines.slice(0,2).length*3.4*k}}
      /* leerer Monat: ein Spruch statt leerer Fläche */
      if(!ev.length){doc.setFont('times','italic');doc.setFontSize(13*k);doc.setTextColor(...mut);doc.text('«Rrënjët e forta mbajnë trungun.»',W/2,H-14*k,{align:'center'})}
      doc.setFont('helvetica','normal');doc.setFontSize(8*k);doc.setTextColor(...mut);doc.text('Ditëlindje me emër dhe moshë · Përkujtim për të ndjerët',W/2,H-7*k,{align:'center'})}
    return doc}
  window.TF_wallCal=()=>{const all=entries();const Y=new Date().getFullYear()+(new Date().getMonth()>=9?1:0);
    TF.dialog({title:L3('Kalendari për mur','Wandkalender','Wall calendar'),body:`<p class="muted" style="margin:0 0 10px">${esc(L3('12 faqe, një muaj në çdo faqe. Në fillim fëmijët nuk janë të zgjedhur. Vetëm për ty.','12 Seiten, ein Monat pro Seite. Kinder sind am Anfang abgewählt. Nur für dich.','12 pages, one month per page. Children are unticked at first. Only for you.'))}</p>
      <div class="row" style="display:flex;gap:10px;flex-wrap:wrap"><label class="f"><span>${esc(L3('Viti','Jahr','Year'))}</span><select id="wc_y">${[Y-1,Y,Y+1].map(y=>`<option ${y===Y?'selected':''}>${y}</option>`).join('')}</select></label><label class="f"><span>${esc(L3('Madhësia','Grösse','Size'))}</span><select id="wc_f"><option>A4</option><option>A3</option></select></label></div>
      <p style="margin:12px 0 6px"><b>${esc(L3('Kush del në kalendar?','Wer steht darauf?','Who is on it?'))}</b> <span class="muted" id="wc_n"></span></p>
      <div class="wcl" style="max-height:44vh;overflow:auto;display:grid;gap:4px">${all.map(e=>`<label class="chk" style="display:flex;gap:10px;align-items:center;min-height:40px"><input type="checkbox" data-wc="${esc(e.id)}" ${e.kid?'':'checked'} style="width:22px;height:22px"><span>${esc(e.d+'. '+MON[e.m-1]+' · '+(e.k==='d'?'✝ ':'')+e.full)}${e.kid?` <small class="muted">· ${esc(L3('fëmijë','Kind','child'))}</small>`:''}</span></label>`).join('')}</div>`,
      onMount:w=>{const upd=()=>{w.querySelector('#wc_n').textContent='('+w.querySelectorAll('[data-wc]:checked').length+')'};w.addEventListener('change',upd);upd()},
      actions:[{label:TF.t('cancel'),kind:'line'},{label:L3('Krijo PDF','PDF erstellen','Create PDF'),fn:w=>{const ids=new Set([...w.querySelectorAll('[data-wc]:checked')].map(i=>i.dataset.wc));const y=+w.querySelector('#wc_y').value,f=w.querySelector('#wc_f').value;
        TF.toast(L3('Kalendari po krijohet …','Kalender wird erstellt …','Creating the calendar …'));build(y,f,all.filter(e=>ids.has(e.id))).then(doc=>TF.saveFile(TF.privName?TF.privName(`Trungu Familjar - Kalendari ${y}.pdf`):`Trungu Familjar - Kalendari ${y}.pdf`,doc.output('blob'))).catch(x=>{console.error(x);TF.toast(TF.t('dlFail'))});return true}}]})};
  document.addEventListener('click',e=>{if(e.target.closest('#e_wall'))window.TF_wallCal()});
}

/* ===== Runde 12: Karte «Heute in der Familie» statt «Nächste Daten» ===== */
{const {S,P,esc,ico}=TF;const L3=(a,b,c)=>TF.L5(a,b,c);
  const adult=p=>p&&!p.hid&&!(TF.isMinor&&TF.isMinor(p))&&!(TF.isKidPub&&TF.isKidPub(p));
  TF.dailyHTML=ev=>{if(!S.P.size)return '';let p=null,txt='',head=L3('Sot në familje','Heute in der Familie','Today in the family');
    const td=(ev||[]).filter(e=>e.days===0&&!e.sp&&adult(P(e.id)));
    if(td.length){const e=td[0];p=P(e.id);txt=e.k==='b'?L3(`Sot ${p.n} mbush ${e.years} vjeç. Urime!`,`Heute wird ${p.n} ${e.years}. Alles Gute!`,`Today ${p.n} turns ${e.years}. Happy birthday!`):L3(`Sot përkujtojmë ${p.n}: ${e.years} vjet.`,`Heute gedenken wir ${p.n}: ${e.years} Jahre.`,`Today we remember ${p.n}: ${e.years} years.`)}
    if(!p){const nw=[...S.P.values()].filter(q=>adult(q)&&q.c&&Date.now()-q.c<7*864e5).sort((a,b)=>b.c-a.c)[0];if(nw){p=nw;const fa=P(p.p);txt=L3(`I ri në pemë: ${TF.fullName(p)}${fa?(p.g==='f'?', e bija e ':', i biri i ')+fa.n:''}.`,`Neu im Baum: ${TF.fullName(p)}${fa?', '+(p.g==='f'?'Tochter':'Sohn')+' von '+fa.n:''}.`,`New in the tree: ${TF.fullName(p)}${fa?', '+(p.g==='f'?'daughter':'son')+' of '+fa.n:''}.`)}}
    if(!p&&TF.factsFor){/* jeden Tag ein anderer Vorfahre, für alle der gleiche */const c=[...S.P.values()].filter(q=>adult(q)&&(q.dy||q.dd||q.dec||(TF.D.gen.get(q.id)||9)<=5)&&TF.factsFor(q.id).length).sort((a,b)=>a.id<b.id?-1:1);
      if(c.length){p=c[Math.floor(Date.now()/864e5)%c.length];const f=TF.factsFor(p.id)[0];const he=p.g==='f'?L3('Ajo','Sie','She'):L3('Ai','Er','He');
        const job=p.job?(TF.trText?TF.trText(p.job):p.job):'';const by=p.by||String(p.bd||'').slice(0,4),pl=p.pl?(TF.place?TF.place(p.pl):p.pl):'';
        const more=[job?L3(`${he} ishte ${job.toLowerCase()}`,`${he} war ${job}`,`${he} was a ${job.toLowerCase()}`):'',by?L3(`${job?'dhe ':he+' '}${p.g==='f'?'u lind':'u lind'} më ${by}${pl?' në '+pl:''}`,`${job?'und ':he+' '}wurde ${by}${pl?' in '+pl:''} geboren`,`${job?'and ':he+' '}was born in ${by}${pl?' in '+pl:''}`):''].filter(Boolean).join(' ');
        txt=f+(more?' '+more+'.':'');head=L3('A e dije?','Wusstest du?','Did you know?')}}
    if(!p)return '';
    return `<div class="card daily"><div class="sec-h" style="margin-bottom:6px"><div><h3>${esc(head)}</h3></div><button class="btn soft sm" data-go="datat">${ico('datat')}${esc(TF.t('nav_datat'))}</button></div>
      <div class="task">${TF.av(p.id,46)}<div class="tx"><b>${esc(TF.fullName(p))}</b><small>${esc(txt)}</small></div></div>
      <button class="btn line sm" data-open="${esc(p.id)}">${ico('pema')}${esc(L3('Familja e '+(TF.genit?TF.genit(p.n):p.n),'Familie von '+p.n,'Family of '+p.n))}</button></div>`}}

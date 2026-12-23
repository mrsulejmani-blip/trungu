/* Trungu Familjar – aus der alten Version: Beiträge von Verwandten mit Prüfung, Eindrücke, Über uns, ausführliche Statistik, Dokument lesen */
{
'use strict';
const TF=window.TF;const {S,P,t,esc,norm,ico}=TF;const D=()=>TF.D;
/* Beiträge: In der Haupt-App sieht und entscheidet nur der Admin. Mitwirkende schreiben in ihren eigenen Bereich
   kontribute/<ihre Kennung> (Liste items) und sehen nur diesen. Interne Notizen liegen getrennt in knotiz (nur Admin). */
const K={list:[],fb:[],ready:false,raw:{},notes:{}};
const ownMode=()=>!window.TF_CLOUD&&!!S.uid&&S.role==='contrib';
/* nicht neu zeichnen, solange jemand in einem Feld schreibt; danach nachholen */
const typing=()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#view')&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|range)$/.test(a.type)))};
let rerWait=false;
const rer=()=>{if(['kontribute','rreth','datat'].includes(S.view)){if(typing()){if(!rerWait){rerWait=true;const go=()=>setTimeout(()=>{if(typing())return;document.removeEventListener('focusout',go,true);rerWait=false;if(['kontribute','rreth','datat'].includes(S.view))TF.renderView(false)},250);document.addEventListener('focusout',go,true)}}else TF.renderView(false)}TF.renderChrome()};
const flatK=docs=>{const out=[];K.raw={};for(const d of docs){const x=d.data();if(x&&Array.isArray(x.items)){K.raw[d.id]=x;x.items.forEach(it=>out.push({...it,_u:d.id}))}else out.push({...x,id:d.id})}return out};
const kHook=db=>{
  const sub=()=>{if(ownMode()){db.doc('kontribute/'+S.uid).onSnapshot(s=>{const x=s.exists?s.data():null;K.raw={[S.uid]:x||{items:[]}};K.list=((x&&x.items)||[]).map(it=>({...it,_u:S.uid}));K.ready=true;rer()},()=>{K.ready=true})}
    else db.collection('kontribute').onSnapshot(s=>{K.list=flatK(s.docs);K.ready=true;rer()},()=>{K.ready=true});
    if(!window.TF_CLOUD&&S.canWrite)db.collection('knotiz').onSnapshot(s=>{const m={};s.docs.forEach(d=>m[d.id]=d.data().note||'');K.notes=m;rer()},()=>{})};
  if(window.TF_CLOUD||S.roleKnown)sub();else (S._roleWait=S._roleWait||[]).push(sub);
  db.collection('pershtypje').onSnapshot(s=>{K.fb=s.docs.map(d=>({...d.data(),id:d.id}));K.fbOk=true;zSync();if(['kontribute','rreth'].includes(S.view))TF.renderView(false)},()=>{});
  /* freigegebene Eindrücke: alle lesen «zerat», nur der Admin schreibt; die Originale liest nur der Admin */
  db.collection('zerat').onSnapshot(s=>{K.z=s.docs.map(d=>({...d.data(),id:d.id}));K.zOk=true;zSync();if(['ballina','kontribute','rreth'].includes(S.view)&&!typing())TF.renderView(false)},()=>{K.zOk=true});
};
(window.TF_dbHooks=window.TF_dbHooks||[]).push(kHook);if(S.db)kHook(S.db);
window.TF_K=()=>({list:K.list,fb:K.fb,notes:K.notes});window.TF_Ksend=d=>canSend()?putK('kontribute',d,true):Promise.resolve(false);window.TF_KviaWA=()=>viaWA()||!canSend();window.TF_Kdel=(col,id)=>delK(col,id);window.TF_Knote=async(id,v)=>{if(!v||(K.notes[id]||''))return 'skip';return (await setNote({id},v))?'ok':'fail'};window.TF_Kput=async(col,d)=>{if(!d||!d.id)return false;if(col==='kontribute'&&K.list.some(x=>x.id===d.id))return true;if(col==='pershtypje'&&K.fb.some(x=>x.id===d.id))return true;return putK(col,d,true)};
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
function factsOf(k){return [[t('k_father'),k.ft+(k.fby?' ('+k.fby+')':'')],[t('fGender'),k.g==='m'?t('gM'):k.g==='f'?t('gF'):''],[t('k_birth'),k.b],[t('fPlace'),k.pl],[t('fRes'),k.res],[t('k_mother'),k.mt+(k.mby?' ('+k.mby+')':'')],[t('fSpouse'),k.sp],[t('k_kids'),k.kids],[t('p_death'),k.life==='d'?(k.dd||'†'):''],[t('k_src'),t(k.src)],[t('k_notes'),k.nt],[t('k_who'),[k.who,k.tel].filter(Boolean).join(' · ')]].filter(([,v])=>v&&String(v).trim())}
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
const msgCard=k=>`<div class="card kc" data-k="${esc(k.id)}"><div class="kc-h"><span class="av u">${ico('kontribute')}</span><div><b>${esc(L5('Mesazh nga ','Nachricht von ','Message from ','Message de ','Messaggio da ')+(k.who||k.n||'?'))}</b><small class="muted">${esc(fmtD(k.t))}</small></div><span class="badge${k.st==='pending'?'':' ink'}">${esc(k.st==='ok'?L5('E kryer','Erledigt','Done','Fait','Fatto'):t('k_st_'+k.st))}</span></div>
    <p style="white-space:pre-wrap;margin:10px 0">${esc(k.txt||k.nt||'')}</p>${k.pid&&P(k.pid)?`<button class="btn line sm" data-open="${esc(k.pid)}">${ico('arrow')}${esc(TF.fullName(P(k.pid)))}</button>`:''}
    ${isAdmin()?`<label class="f"><span>${esc(L5('Shënim i brendshëm, vetëm për ty','Interne Notiz, nur für dich','Internal note, only for you','Note interne, seulement pour vous','Nota interna, solo per te'))}</span><textarea class="k_note" rows="2" style="min-height:56px">${esc(noteOf(k))}</textarea></label>
    <div class="ac" style="display:flex;gap:8px;flex-wrap:wrap">${k.st!=='ok'?`<button class="btn sm" data-ka="ok">${ico('plus')}${esc(L5('Shëno si të kryer','Als erledigt abhaken','Tick off as done','Marquer comme fait','Segna come fatto'))}</button>`:`<button class="btn line sm" data-ka="pending">${esc(t('k_reopen'))}</button>`}<button class="danger" data-ka="del">${ico('trash')}${esc(t('delBtn'))}</button></div>`:''}</div>`;
TF.RV.kontribute=()=>{const g=TF.guard();if(g)return g;const tab=S.ktab||'pending';
  const pend=K.list.filter(k=>k.st==='pending').sort((a,b)=>b.t-a.t),ok=K.list.filter(k=>k.st==='ok').sort((a,b)=>b.t-a.t),no=K.list.filter(k=>k.st==='no').sort((a,b)=>b.t-a.t);
  const avg=K.fb.length?K.fb.reduce((a,f)=>a+(+f.stars||0),0)/K.fb.filter(f=>f.stars).length||0:0;
  const card=k=>{if(k.kind==='msg')return msgCard(k);const isBd=k.kind==='bd';const fm=k.st==='ok'||isBd?'':fatherMatch(k);const dp=k.st==='ok'||isBd?[]:dupes(k);return `<div class="card kc" data-k="${esc(k.id)}"><div class="kc-h"><span class="av ${k.g==='f'?'f':k.g==='m'?'':'u'}">${esc((k.n[0]||'?').toUpperCase())}</span><div><b>${esc(k.n+' '+k.ln)}</b><small class="muted">${esc(fmtD(k.t))}${k.who?' · '+esc(k.who):''}</small></div>
      <span class="badge${k.st==='pending'?'':' ink'}">${esc(t('k_st_'+k.st))}</span></div>
    <dl class="kv">${factsOf(k).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
    ${isAdmin()?`${k.st==='ok'?'':isBd?`<div class="kc-an"><span class="badge ink">${esc(bdT())}: ${esc(P(k.pid)?TF.fullName(P(k.pid)):k.n)} · ${esc(k.b)}</span></div>`:`<div class="kc-an">${fm?`<span class="badge ink">${esc(t('k_parentFound'))}: ${esc(TF.fullName(P(fm)))}</span>`:k.ft?`<span class="badge">${esc(t('k_parentNo'))}</span>`:''}${dp.length?`<span class="badge">${esc(t('k_dup'))}: ${dp.map(id=>esc(TF.fullName(P(id)))).join(', ')}</span>`:`<span class="badge ink">${esc(t('k_nodup'))}</span>`}</div>`}
      ${k.kind==='msg'?'':`<label class="f"><span>${esc(L5('Përgjigje për personin','Antwort an die Person','Reply to the person','Réponse à la personne','Risposta alla persona'))} · ${esc(L5('e sheh ai/ajo','sieht sie oder er','they will see it','elle ou il la voit','la vedrà'))}</span><textarea class="k_reply" rows="2" style="min-height:56px">${esc(k.reply||'')}</textarea></label>`}
      <label class="f"><span>${esc(L5('Shënim i brendshëm, vetëm për ty','Interne Notiz, nur für dich','Internal note, only for you','Note interne, seulement pour vous','Nota interna, solo per te'))}</span><textarea class="k_note" rows="2" style="min-height:56px">${esc(noteOf(k))}</textarea></label>
      <div class="ac" style="display:flex;gap:8px;flex-wrap:wrap">${k.st!=='ok'?`<button class="btn sm" data-ka="ok">${ico('plus')}${esc(t('k_approve'))}</button>`:k.pid&&P(k.pid)?`<button class="btn line sm" data-open="${esc(k.pid)}">${ico('arrow')}${esc(TF.fullName(P(k.pid)))}</button>`:''}${k.st==='pending'?`<button class="btn line sm" data-ka="no">${esc(t('k_reject'))}</button>`:''}${k.st!=='pending'?`<button class="btn line sm" data-ka="pending">${esc(t('k_reopen'))}</button>`:''}<button class="danger" data-ka="del">${ico('trash')}${esc(t('delBtn'))}</button></div>`:''}</div>`};
  const list=tab==='pending'?pend:tab==='ok'?ok:tab==='no'?no:null;
  return `<div class="ph"><div><h1>${esc(t('nav_kontribute'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(t('k_text'))}</p></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${canSend()?`<button class="btn" id="k_new">${ico('kontribute')}${esc(t('k_send'))}</button><button class="btn line" id="f_new">${ico('star')}${esc(t('fb_send'))}</button>`:''}</div></div>
  
  ${isAdmin()?`<div class="seg scroll ktabs" style="margin-bottom:16px">${[['pending',pend.length],['ok',ok.length],['no',no.length],['fb',K.fb.length]].map(([k,n])=>`<button data-kt="${k}" class="${tab===k?'on':''}">${esc(t(k==='fb'?'fb_title':'k_tab_'+k))} · ${n}</button>`).join('')}</div>
    ${list?(list.length?`<div class="kgrid">${list.map(card).join('')}</div>`:`<div class="empty"><h3>${esc(t('k_empty'))}</h3></div>`):''}`
   :(window.TF_CLOUD?mineHTML():`<div class="card" style="margin-bottom:18px"><p>${esc(t('k_count',pend.length))}</p></div>`)}
  ${!isAdmin()||tab==='fb'?fbHTML(avg):''}`};
function fbHTML(avg){const st=n=>'★'.repeat(n)+'☆'.repeat(5-n);
  return `<section class="sec" style="margin-top:18px"><div class="sec-h"><div><h2>${esc(t('fb_title'))}</h2><p>${K.fb.length?esc(t('fb_avg',avg.toFixed(1),K.fb.length)):esc(t('fb_none'))}</p></div></div>
  <div class="kgrid">${K.fb.slice().sort((a,b)=>b.t-a.t).map(f=>`<div class="card"><div class="stars">${st(+f.stars||0)}</div><p style="white-space:pre-wrap;margin:8px 0">${esc(f.text)}</p><small class="muted">${esc(f.who||t('fb_anon'))} · ${esc(fmtD(f.t))}</small>${isAdmin()?` <button class="danger" data-fd="${esc(f.id)}" style="min-height:auto;margin-left:8px">${ico('trash')}</button>`:''}
    ${f.reply?`<div class="fbrep">${TF.av(S.meta.ownerMe||S.me||'',30)}<p>${esc(f.reply)}</p></div>`:''}
    ${isAdmin()?`<div class="fbact"><span class="badge${f.pub&&f.ok?'':' ink'}">${esc(f.pub&&f.ok?L5('Shfaqet','Wird gezeigt','Shown','Affiché','Mostrato'):!f.ok?L5('Pa leje për t’u treguar','Ohne Erlaubnis zum Zeigen','No permission to show','Sans autorisation','Senza permesso'):L5('Nuk shfaqet','Nicht gezeigt','Not shown','Non affiché','Non mostrato'))}</span><button class="btn line sm" data-fr="${esc(f.id)}">${ico('chat')}${esc(f.reply?L5('Ndrysho përgjigjen','Antwort ändern','Edit reply','Modifier la réponse','Modifica risposta'):L5('Përgjigju','Antworten','Reply','Répondre','Rispondi'))}</button>${f.ok?(f.pub?`<button class="btn line sm" data-fp="${esc(f.id)}" data-v="0">${esc(L5('Mos e trego','Nicht zeigen','Do not show','Ne pas afficher','Non mostrare'))}</button>`:`<button class="btn sm" data-fp="${esc(f.id)}" data-v="1">${ico('star')}${esc(L5('Trego','Zeigen','Show','Afficher','Mostra'))}</button>`):''}${f.reply?`<a class="btn wa sm" href="https://wa.me/?text=${encodeURIComponent((f.who?f.who.split(/\s+/)[0]+', ':'')+f.reply)}" target="_blank" rel="noopener">${ico('dergo')}${esc(L5('Dërgo në WhatsApp','In WhatsApp schicken','Send in WhatsApp','Envoyer sur WhatsApp','Invia su WhatsApp'))}</a>`:''}</div>`:''}</div>`).join('')}</div></section>`}
function fbForm(){let stars=5;TF.dialog({title:t('fb_send'),guard:w=>!!(w.querySelector('#fb_tx')||{}).value?.trim(),body:`<div class="stars big" id="fb_st">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}">★</button>`).join('')}</div>
  <label class="f"><span>${esc(t('fb_text'))} *</span><textarea id="fb_tx" maxlength="1500"></textarea></label><label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="fb_who" maxlength="60" value="${esc(TF.LS.get('sender',''))}"></label><label class="ck fbok"><input type="checkbox" id="fb_ok"> ${esc(L5('Mund të tregohet te faqja kryesore me emrin tim (vetëm emri)','Darf mit meinem Vornamen auf der Startseite gezeigt werden','May be shown on the start page with my first name','Peut être affiché sur la page d’accueil avec mon prénom','Può essere mostrato nella pagina iniziale con il mio nome'))}</label>`,
  actions:[{label:t('cancel'),kind:'line'},{label:t('k_submit'),fn:w=>{const tx=w.querySelector('#fb_tx').value.trim();if(!tx){const a=w.querySelector('#fb_tx');a.style.borderColor='var(--red)';a.focus();TF.toast(L5('Shkruaj mendimin tënd.','Bitte schreib deine Meinung.','Please write your feedback.','Veuillez écrire votre avis.','Scrivi il tuo parere.'),null,{err:1});return false}const who=w.querySelector('#fb_who').value.trim();const okP=!!(w.querySelector('#fb_ok')||{}).checked;if(who)TF.LS.set('sender',who);if(viaWA()&&TF.waSendCode){/* gleicher Code wie bei Geburtstag und Ergänzungen: der Admin liest ihn mit einem Tipp ein */
      const st=stars;setTimeout(()=>TF.waSendCode({k:'fb',from:who,stars:st,txt:tx,ok:okP?1:0},[`${'★'.repeat(st)}${'☆'.repeat(5-st)}`,tx,...(who?['— '+who]:[]),...(okP?['✓ '+L5('Mund të tregohet','Darf gezeigt werden','May be shown','Peut être affiché','Può essere mostrato')]:[])],'PËRSHTYPJE',()=>{TF.confetti();TF.toast(t('k_thanks'))}),60);return true}
    if(viaWA()){const msg=`📋 TRUNGU FAMILJAR – PËRSHTYPJE\n${'★'.repeat(stars)}${'☆'.repeat(5-stars)}\n${tx}${who?'\n— '+who:''}`;const href='https://wa.me/'+String(S.meta.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(msg);
    setTimeout(()=>TF.dialog({title:t('fb_send'),body:`<p class="muted" style="margin:0 0 14px">${esc(t('fb_wa'))}</p><a class="btn" style="width:100%;justify-content:center" href="${esc(href)}" target="_blank" rel="noopener">${ico('chat')}WhatsApp</a>`,actions:[{label:t('close')||'OK',kind:'line'}]}),60);return true}
  putK('pershtypje',{id:newId('f'),stars,text:tx,who,ok:okP,t:Date.now()}).then(ok=>{if(ok){TF.confetti();TF.toast(t('k_thanks'))}else{const keepTx=tx;setTimeout(()=>{fbForm();const a=document.querySelector('#fb_tx');if(a)a.value=keepTx},40)}});return true}}],
  onMount:w=>{const paint=()=>w.querySelectorAll('#fb_st button').forEach(b=>b.classList.toggle('on',+b.dataset.s<=stars));paint();w.querySelector('#fb_st').onclick=e=>{const b=e.target.closest('[data-s]');if(b){stars=+b.dataset.s;paint()}}}})}
/* Eindrücke zeigen und beantworten: nur mit Erlaubnis, nur Vorname und Monat, nie Telefonnummer */
const fbSave=async(f,ch)=>{const before={...f};const nf={...f,...ch};if(await putK('pershtypje',nf)){const i=K.fb.findIndex(x=>x.id===f.id);if(i>=0)K.fb[i]=nf;zSync();TF.renderView(false);TF.toast(t('saved'),async()=>{if(await putK('pershtypje',before)){const j=K.fb.findIndex(x=>x.id===f.id);if(j>=0)K.fb[j]=before;TF.renderView(false)}})}};
function fbReply(id){const f=K.fb.find(x=>x.id===id);if(!f)return;TF.dialog({title:L5('Përgjigju','Antworten','Reply','Répondre','Rispondi'),body:`<div class="card" style="margin:0 0 12px;padding:12px"><div class="stars">${'★'.repeat(+f.stars||0)}</div><p style="white-space:pre-wrap;margin:6px 0 0">${esc(f.text)}</p></div><label class="f"><span>${esc(L5('Përgjigja jote','Deine Antwort','Your reply','Votre réponse','La tua risposta'))}</span><textarea id="fr_tx" maxlength="800" rows="4">${esc(f.reply||'')}</textarea></label><p class="muted" style="font-size:14px">${esc(L5('Përgjigja shfaqet vetëm kur e tregon përshtypjen.','Die Antwort ist nur zu sehen, wenn du den Eindruck zeigst.','The reply is only visible when you show the feedback.','La réponse n’est visible que si vous affichez l’avis.','La risposta si vede solo se mostri il parere.'))}</p>`,
  guard:w=>(w.querySelector('#fr_tx').value||'').trim()!==(f.reply||''),actions:[{label:t('cancel'),kind:'line'},{label:t('save'),fn:w=>{const r=(w.querySelector('#fr_tx').value||'').trim();fbSave(f,{reply:r,replyT:r?Date.now():0});return true}}]})}
const kidNames=()=>{const s=new Set();for(const p of S.P.values())if((p.hid||TF.isMinor(p))&&p.n&&!p.hid)s.add(TF.norm(p.n));return s};
function fbPub(id,on){const f=K.fb.find(x=>x.id===id);if(!f)return;if(!on){fbSave(f,{pub:false});return}if(!f.ok){TF.toast(L5('Pa lejen e shkruesit nuk tregohet.','Ohne Erlaubnis der Person wird nichts gezeigt.','Not shown without the writer’s permission.','Rien n’est affiché sans l’accord de la personne.','Senza il permesso della persona non si mostra.'),null,{err:1});return}
  const ks=kidNames();const hit=String(f.text||'').split(/[^\p{L}]+/u).map(w=>TF.norm(w)).filter(w=>w.length>2&&ks.has(w));
  if(hit.length){TF.dialog({title:L5('Kujdes: emër fëmije','Achtung: Name eines Kindes','Careful: a child’s name','Attention : prénom d’un enfant','Attenzione: nome di un bambino'),body:`<p>${esc(L5('Në tekst mund të jetë emri i një fëmije nën 18 vjeç. Nëse po, mos e trego, ose kërkoji shkruesit ta heqë emrin.','Im Text steht vielleicht der Name eines Kindes unter 18. Wenn ja, nicht zeigen, oder die Person bitten, den Namen wegzulassen.','The text may contain the name of a child under 18. If so, do not show it, or ask the writer to leave the name out.','Le texte contient peut-être le prénom d’un enfant de moins de 18 ans. Si oui, ne l’affichez pas ou demandez de retirer le prénom.','Il testo potrebbe contenere il nome di un minore. In tal caso non mostrarlo, o chiedi di togliere il nome.'))}</p>`,actions:[{label:t('cancel'),kind:'line'},{label:L5('Trego gjithsesi','Trotzdem zeigen','Show anyway','Afficher quand même','Mostra comunque'),fn:()=>{fbSave(f,{pub:true});return true}}]});return}
  fbSave(f,{pub:true})}
const fbPublic=()=>(isAdmin()?(K.fb||[]).filter(f=>f.pub&&f.ok):(K.z||[])).filter(f=>String(f.text||'').trim()).sort((a,b)=>(b.t||0)-(a.t||0));
const zDoc=f=>({stars:+f.stars||0,text:String(f.text||''),who:String(f.who||'').trim().split(/\s+/)[0]||'',t:f.t||0,reply:f.reply||'',replyT:f.replyT||0});
let zBusy=false,zAgain=false;
async function zSync(){if(!isAdmin()||window.TF_CLOUD||window.TF_OFFLINE||!K.zOk||!K.fbOk||!S.db)return;if(zBusy){zAgain=true;return}zBusy=true;try{
  const want=new Map((K.fb||[]).filter(f=>f.pub&&f.ok&&String(f.text||'').trim()).map(f=>[f.id,zDoc(f)]));
  for(const [id,d] of want){const z=(K.z||[]).find(x=>x.id===id);if(!z||JSON.stringify(zDoc(z))!==JSON.stringify(d))await putK('zerat',{id,...d},true)}
  for(const z of (K.z||[]))if(!want.has(z.id))await delK('zerat',z.id,true)}finally{zBusy=false;if(zAgain){zAgain=false;setTimeout(zSync,300)}}}
const monthTxt=ts=>{const d=new Date(ts);if(isNaN(d))return '';const m=t('months');return (Array.isArray(m)?m[d.getMonth()]:'')+' '+d.getFullYear()};
const fbCard=f=>`<div class="card zcard"><div class="stars">${'★'.repeat(+f.stars||0)}${'☆'.repeat(5-(+f.stars||0))}</div><p class="ztx">${esc(f.text)}</p><small class="muted">— ${esc(String(f.who||'').trim().split(/\s+/)[0]||t('fb_anon'))}${f.t?' · '+esc(monthTxt(f.t)):''}</small>${f.reply?`<div class="fbrep">${TF.av(S.meta.ownerMe||'',30)}<p><b>${esc(((TF.P(S.meta.ownerMe)||{}).n)||'')}</b> ${esc(f.reply)}</p></div>`:''}</div>`;
TF.zeratHTML=()=>{const a=fbPublic();if(!a.length)return '';return `<section class="sec zerat"><div class="sec-h"><div><h2>${esc(L5('Zërat e familjes','Stimmen der Familie','Voices of the family','Voix de la famille','Voci della famiglia'))}</h2></div>${a.length>3?`<button class="btn line sm" id="z_all">${esc(L5('Shiko të gjitha','Alle ansehen','See all','Tout voir','Vedi tutti'))} · ${a.length}</button>`:''}</div><div class="kgrid">${a.slice(0,3).map(fbCard).join('')}</div></section>`};
TF.zeratAll=()=>{const a=fbPublic();TF.dialog({title:L5('Zërat e familjes','Stimmen der Familie','Voices of the family','Voix de la famille','Voci della famiglia'),wide:true,body:`<div class="kgrid">${a.map(fbCard).join('')}</div>`,actions:[{label:t('close')}]})};
TF.RV.kontribute_after=v=>{
  v.querySelector('#k_new')?.addEventListener('click',()=>contribForm());v.querySelector('#f_new')?.addEventListener('click',fbForm);
  v.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{S.ktab=b.dataset.kt;TF.renderView(false)});
  v.querySelectorAll('[data-fr]').forEach(b=>b.onclick=()=>fbReply(b.dataset.fr));v.querySelectorAll('[data-fp]').forEach(b=>b.onclick=()=>fbPub(b.dataset.fp,b.dataset.v==='1'));
  v.querySelectorAll('[data-fd]').forEach(b=>b.onclick=async()=>{const f=K.fb.find(x=>x.id===b.dataset.fd);if(await delK('pershtypje',f.id))TF.toast(t('deleted',''),async()=>{await putK('pershtypje',f)})});
  v.querySelectorAll('.kc').forEach(c=>{const k=K.list.find(x=>x.id===c.dataset.k);if(!k)return;
    /* Notiz und Antwort werden beim Verlassen des Feldes und zusammen mit jedem Entscheid gespeichert */
    const vals=()=>({reply:(c.querySelector('.k_reply')||{}).value??(k.reply||''),note:(c.querySelector('.k_note')||{}).value??noteOf(k)});
    const withVals=x=>{const v=vals();const o={...x,reply:v.reply};if(window.TF_CLOUD||!k._u)o.note=window.TF_CLOUD?v.note:(k._u?'':v.note);return o};
    const saveVals=async()=>{const v=vals();const ok1=await setNote(k,v.note);if(window.TF_CLOUD||(!k._u&&v.note!==(k.note||''))||v.reply!==(k.reply||''))return (await putK('kontribute',withVals(k)))&&ok1;return ok1};
    c.querySelectorAll('.k_note,.k_reply').forEach(x=>x.addEventListener('change',saveVals));
    c.querySelectorAll('[data-ka]').forEach(b=>b.onclick=async()=>{const a=b.dataset.ka;if(b.disabled)return;b.disabled=true;try{
      if(a==='del'){if(await delK('kontribute',k.id))TF.toast(t('deleted',k.n),()=>putK('kontribute',k));return}
      if(a==='no'||a==='pending'){await setNote(k,vals().note);if(await putK('kontribute',withVals({...k,st:a})))TF.toast(t('saved'),()=>putK('kontribute',k));return}
      if(a==='ok'&&k.kind==='msg'){await setNote(k,vals().note);if(await putK('kontribute',withVals({...k,st:'ok'})))TF.toast(L5('U shënua si e kryer','Als erledigt markiert','Marked as done','Marqué comme fait','Segnato come fatto'),()=>putK('kontribute',k));return}
      if(a==='ok'&&k.kind==='bd'){const p=P(k.pid);const iso=TF.parseDate?TF.parseDate(k.b):'';if(!p)return;
        if(!iso||iso.length!==10){TF.toast(L5(`Data «${k.b}» nuk lexohet. Hape personin dhe shkruaje vetë.`,`Das Datum «${k.b}» ist nicht lesbar. Öffne die Person und trag es selbst ein.`,`The date «${k.b}» cannot be read. Open the person and enter it yourself.`,`La date «${k.b}» est illisible. Ouvrez la personne et saisissez-la vous-même.`,`La data «${k.b}» non è leggibile. Apri la persona e inseriscila tu.`),null,{err:1});return}
        const apply=async()=>{const prev={...P(p.id)};if(await TF.put({...prev,bd:iso,by:iso.slice(0,4)})){await setNote(k,vals().note);await putK('kontribute',withVals({...k,st:'ok'}));TF.refresh();TF.toast(t('saved'),()=>TF.undoAll([()=>TF.put(prev),()=>putK('kontribute',k)]))}};
        /* schon ein anderes Datum da: beide zeigen und wählen lassen */
        if(p.bd&&p.bd!==iso){TF.dialog({title:TF.fullName(p),body:`<p>${esc(L5('Ky person ka tashmë një datë tjetër. Cilën ta mbaj?','Diese Person hat schon ein anderes Datum. Welches soll bleiben?','This person already has another date. Which one should stay?','Cette personne a déjà une autre date. Laquelle garder ?','Questa persona ha già un’altra data. Quale tenere?'))}</p>`,stack:true,
          actions:[{label:L5('Mbaj','Behalten','Keep','Garder','Tieni')+': '+(TF.showDate?TF.showDate(p.bd):p.bd),kind:'line',fn:()=>{setNote(k,vals().note);putK('kontribute',withVals({...k,st:'no'}));return true}},{label:L5('Merr të renë','Neues nehmen','Take the new one','Prendre la nouvelle','Prendi la nuova')+': '+(TF.showDate?TF.showDate(iso):iso),fn:()=>{apply();return true}}]});return}
        await apply();return}
      if(a==='ok'){const fm=fatherMatch(k);const bIso=TF.parseDate?TF.parseDate(k.b):'';const yb=bIso?bIso.slice(0,4):((String(k.b||'').match(/(1[5-9]\d{2}|20\d{2})/)||[])[1]||'');const dIso=k.life==='d'&&TF.parseDate?TF.parseDate(k.dd):'';
        const bRaw=k.b&&!bIso?L5('Data e dërguar','Geschicktes Datum','Date sent','Date envoyée','Data inviata')+': '+k.b:'';
        const go=parent=>{TF.personForm({parent,title:t('k_approve'),draft:{n:k.n,ln:k.ln,g:k.g,by:yb,bd:bIso&&bIso.length===10?bIso:'',pl:k.pl,res:k.res,mt:k.mt,sp:k.sp,tel:k.tel,ft:parent?'':k.ft,
            dy:k.life==='d'?(dIso?dIso.slice(0,4):((String(k.dd||'').match(/(1[5-9]\d{2}|20\d{2})/)||[])[1]||'')):'',dd:dIso&&dIso.length===10?dIso:'',nt:[bRaw,k.nt,k.kids?t('k_kids')+': '+k.kids:'',t('k_src')+': '+t(k.src)+(k.who?' · '+k.who:'')].filter(Boolean).join('\n'),src:'kontribut'},
            onSaved:async p=>{await setNote(k,vals().note);await putK('kontribute',withVals({...k,st:'ok',pid:p.id}))}})};
        if(fm)go(fm);else TF.pickPerson({title:t('k_pickParent'),none:t('fNoParent'),onPick:go})}}finally{setTimeout(()=>{b.disabled=false},400)}})});
};

/* ---------- Neuigkeiten, Geburtstag senden, Korrekturen mit einem Klick ---------- */
const L5=TF.L5;
if(S.seenPrev==null){S.seenPrev=+TF.LS.get('seen',0)||0;TF.LS.set('seen',Date.now())}
const guestView=()=>window.TF_dlMode==='none';
function newsHTML(){if(guestView())return '';const since=S.seenPrev||Date.now()-30*864e5;const all=[...S.P.values()];
  const nw=all.filter(p=>p.c&&p.c>since).sort((a,b)=>b.c-a.c);const ch=all.filter(p=>p.t&&p.t>since&&!(p.c&&p.c>since)).length;
  const bdw=(TF.upcoming?TF.upcoming():[]).filter(e=>e.k==='b'&&e.days<=7&&P(e.id)&&TF.alive(P(e.id)));
  const d=new Date(since);const ds=`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`;
  const sub=S.seenPrev?L5(`Që nga vizita jote e fundit më ${ds}`,`Seit deinem letzten Besuch am ${ds}`,`Since your last visit on ${ds}`,`Depuis votre dernière visite le ${ds}`,`Dalla tua ultima visita del ${ds}`):L5('Në 30 ditët e fundit','In den letzten 30 Tagen','In the last 30 days','Ces 30 derniers jours','Negli ultimi 30 giorni');
  const tiles=[[nw.length,L5('anëtarë të rinj','neue Personen','new members','nouveaux membres','nuovi membri')],[ch,L5('ndryshime','Änderungen','changes','modifications','modifiche')],[bdw.length,L5('ditëlindje këtë javë','Geburtstage diese Woche','birthdays this week','anniversaires cette semaine','compleanni questa settimana')]];
  const rows=[...nw.slice(0,5).map(p=>`<button class="prow" data-open="${esc(p.id)}">${TF.av(p.id)}<span class="tx"><b>${esc(TF.fullName(p))}</b><small>${esc(TF.childPhrase(p.id)||L5('i ri në pemë','neu im Baum','new in the tree','nouveau dans l\'arbre','nuovo nell\'albero'))}</small></span></button>`),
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
function bdSend(){const ex=new Set([...S.P.values()].filter(p=>!TF.alive(p)||p.bd||p.bdk||p.hid).map(p=>p.id));
  TF.pickPerson({title:L5('Për kë e di ditëlindjen?','Von wem kennst du den Geburtstag?','Whose birthday do you know?','De qui connaissez-vous l\'anniversaire ?','Di chi conosci il compleanno?'),exclude:ex,onPick:id=>{const p=P(id);if(!p)return;
    TF.dialog({title:TF.fullName(p),guard:w=>!!(w.querySelector('#bd_d')||{}).value,body:`<p class="muted" style="margin:0 0 10px">${esc(TF.childPhrase(id)||'')}</p><label class="f"><span>${esc(t('fBd'))} *</span><input type="date" id="bd_d" max="${new Date().toISOString().slice(0,10)}" aria-describedby="bd_e"></label>${S.canWrite?'':`<label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="bd_w" maxlength="60" value="${esc(TF.LS.get('sender',''))}"></label>`}<p id="bd_e" aria-live="polite" style="color:var(--red);font-size:14px;margin:0;min-height:1em"></p>`,
      actions:[{label:t('cancel'),kind:'line'},{label:S.canWrite?t('save'):t('k_submit'),fn:w=>{const v=w.querySelector('#bd_d').value;const er=w.querySelector('#bd_e');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>new Date().toISOString().slice(0,10)){er.textContent=L5('Zgjidh një datë.','Bitte ein Datum wählen.','Please choose a date.','Choisissez une date.','Scegli una data.');return false}
        const who=((w.querySelector('#bd_w')||{}).value||'').trim();const [Y,M,Dd]=v.split('-');const de=`${+Dd}.${+M}.${Y}`;
        if(w._busy)return false;
        if(S.canWrite){const prev={...p};w._busy=1;TF.put({...p,bd:v,by:Y},true).then(ok=>{w._busy=0;if(ok){TF.closeDlg();TF.refresh();TF.toast(t('saved'),async()=>{await TF.put(prev);TF.refresh()})}else er.textContent=L5('Nuk u ruajt. Data është ende këtu, provo përsëri.','Nicht gespeichert. Das Datum ist noch da, versuch es nochmals.','Not saved. The date is still here, try again.','Pas enregistré. La date est encore là, réessayez.','Non salvato. La data è ancora qui, riprova.')});return false}
        if(who)TF.LS.set('sender',who);
        if(viaWA()&&TF.waSendCode){const iso=v;setTimeout(()=>TF.waSendCode({k:'fix',from:who,id:p.id,idN:TF.fullName(p),ch:{b:[p.bd||p.by||'',iso]}},[`Lloji: Ditëlindje`,`Personi: ${TF.lblP?TF.lblP(p.id):TF.fullName(p)}`,`Data e lindjes: ${de}`],'DITËLINDJE',()=>{TF.confetti();TF.toast(t('k_thanks'))}),60);return true}
        if(S.db){w._busy=1;putK('kontribute',{id:newId('k'),kind:'bd',pid:id,n:p.n,ln:p.ln||'',g:p.g||'',ft:'',fby:'',mt:'',mby:'',b:de,pl:'',res:'',sp:'',kids:'',life:'a',dd:'',src:'k_src_other',nt:L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno'),who,tel:'',st:'pending',note:'',t:Date.now()}).then(ok=>{w._busy=0;if(ok){TF.closeDlg();TF.confetti();TF.toast(t('k_thanks'))}else er.textContent=L5('Nuk u dërgua. Data është ende këtu, provo përsëri.','Nicht gesendet. Das Datum ist noch da, versuch es nochmals.','Not sent. The date is still here, try again.','Pas envoyé. La date est encore là, réessayez.','Non inviato. La data è ancora qui, riprova.')});return false}
        const cp=TF.childPhrase(id);const msg=`${L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno')}: ${TF.fullName(p)}${cp?' ('+cp+')':''} – ${de}${who?'\n— '+who:''}`;
        window.open('https://wa.me/'+String(S.meta.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(msg),'_blank','noopener');return true}}]})}})}
TF.bdSend=bdSend;TF.newsHTML=newsHTML;TF.bdHTML=bdHTML;

/* Eigene Vorschläge (Online-Version, Familienmitglied) */
function mineHTML(){const L=K.list.slice().sort((a,b)=>(b.t||0)-(a.t||0));const st={pending:L5('Në pritje','Offen','Waiting','En attente','In attesa'),ok:L5('U pranua','Übernommen','Accepted','Accepté','Accettato'),no:L5('Nuk u pranua','Nicht übernommen','Not accepted','Non accepté','Non accettato')};
  return `<section class="sec"><div class="sec-h"><div><h2>${esc(L5('Propozimet e mia','Meine Vorschläge','My proposals','Mes propositions','Le mie proposte'))}</h2><p>${esc(L5('Këtu sheh çfarë ke dërguar dhe çfarë u bë me to.','Hier siehst du, was du geschickt hast und was damit geschah.','Here you see what you sent and what happened to it.','Vous voyez ici ce que vous avez envoyé et ce qu\'il en est advenu.','Qui vedi cosa hai inviato e cosa ne è stato.'))}</p></div></div>
  ${L.length?`<div class="kgrid">${L.map(k=>`<div class="card kc"><div class="kc-h"><span class="av ${k.g==='f'?'f':k.g==='m'?'':'u'}">${esc((k.n||'?')[0].toUpperCase())}</span><div><b>${esc([k.n,k.ln].filter(Boolean).join(' '))}</b><small class="muted">${esc(k.t?fmtD(k.t):'')}${k.kind==='bd'?' · '+esc(L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno'))+': '+esc(k.b):''}</small></div><span class="badge${k.st==='pending'?'':' ink'}">${esc(st[k.st]||k.st)}</span></div>
    ${k.st==='ok'?`<p class="kthx">${ico('star')}${esc(L5('Faleminderit! Propozimi yt është tani në pemë.','Danke! Dein Vorschlag ist jetzt im Baum.','Thank you! Your proposal is now in the tree.','Merci ! Votre proposition est maintenant dans l\'arbre.','Grazie! La tua proposta ora è nell\'albero.'))}</p>`:''}
    ${k.reply?`<p class="muted" style="margin:8px 0 0"><b>${esc(L5('Përgjigja','Antwort','Reply','Réponse','Risposta'))}:</b> ${esc(k.reply)}</p>`:''}</div>`).join('')}</div>`:`<div class="empty"><h3>${esc(L5('Ende asnjë propozim.','Noch keine Vorschläge.','No proposals yet.','Pas encore de propositions.','Ancora nessuna proposta.'))}</h3></div>`}</section>`}

/* Korrekturen mit einem Klick (nur Admin) */
const fixGroups=()=>window.TF_fixGroups?window.TF_fixGroups():[];
async function applyFix(groups,btn){const prevs=[];let n=0;const total=groups.reduce((a,g)=>a+g.ch.length,0);const merged=new Map();
  for(const g of groups)for(const [p,c] of g.ch){const cur=merged.get(p.id)||{...P(p.id)};Object.assign(cur,c);merged.set(p.id,cur)}
  for(const [id,obj] of merged){const was={...P(id)};const ok=await TF.put(obj,true);if(!ok)break;prevs.push(was);n++;if(btn)btn.textContent=`${n} / ${merged.size}`}
  TF.refresh();const undo=prevs.length?()=>TF.undoAll(prevs.map(p=>()=>TF.put(p))):null;
  if(n<merged.size){if(btn)btn.disabled=false;TF.toast(L5(`U ndryshuan ${n} nga ${merged.size}. Provo përsëri.`,`${n} von ${merged.size} geändert. Bitte nochmals versuchen.`,`${n} of ${merged.size} changed. Please try again.`,`${n} sur ${merged.size} modifiées. Veuillez réessayer.`,`${n} di ${merged.size} modificate. Riprova.`),undo,{err:1});return}
  TF.confetti();TF.toast(L5(`U ndryshuan ${n} anëtarë`,`${n} Personen geändert`,`${n} people changed`,`${n} personnes modifiées`,`${n} persone modificate`),undo)}
function fixHTML(){if(!S.canWrite)return '';const G=fixGroups();if(!G.length)return '';
  return `<div class="card fixc" style="margin-bottom:18px"><h3>${ico('edit')} ${esc(L5('Korrigjime të sugjeruara','Vorgeschlagene Korrekturen','Suggested corrections','Corrections proposées','Correzioni suggerite'))}</h3>
    <p class="muted" style="margin:6px 0 12px">${esc(L5('Çdo grup ndryshohet me një klik. Pas ndryshimit mund ta kthesh mbrapa.','Jede Gruppe wird mit einem Klick geändert. Danach kannst du es rückgängig machen.','Each group is changed with one click. You can undo it afterwards.','Chaque groupe se corrige d\'un clic. Vous pouvez annuler ensuite.','Ogni gruppo si corregge con un clic. Puoi annullare dopo.'))}</p>
    ${G.map(g=>`<div class="fixr"><div><b>${esc(g.title)}</b><small class="muted">${esc(g.ex)} · ${g.ch.length} ${esc(L5('anëtarë','Personen','people','personnes','persone'))}</small></div><button class="btn sm line" data-fix="${g.k}">${esc(L5('Ndrysho','Ändern','Change','Corriger','Correggi'))}</button></div>`).join('')}
    ${G.length>1?`<button class="btn" data-fix="*" style="margin-top:12px">${ico('check')}${esc(L5('Ndrysho të gjitha','Alle ändern','Change all','Tout corriger','Correggi tutto'))}</button>`:''}</div>`}
{const _p=TF.RV.plotesimi;if(_p){TF.RV.plotesimi=()=>{const h=_p();const f=fixHTML();if(!f)return h;const i=h.indexOf('</div>',h.indexOf('class="ph"'));return i<0?f+h:h.slice(0,i+6)+f+h.slice(i+6)};
  const _pa=TF.RV.plotesimi_after;TF.RV.plotesimi_after=(v,...a)=>{_pa&&_pa(v,...a);v.querySelectorAll('[data-fix]').forEach(b=>b.onclick=async()=>{const G=fixGroups();const k=b.dataset.fix;const sel=k==='*'?G:G.filter(g=>g.k===k);if(!sel.length)return;v.querySelectorAll('[data-fix]').forEach(x=>x.disabled=true);await applyFix(sel,b);TF.renderView(false)})}}}
TF.fixGroups=fixGroups;

/* ---------- Über uns ---------- */
document.addEventListener('click',e=>{if(e.target.closest('#ab_anim')&&window.TF_startAnim)window.TF_startAnim()});
TF.RV.rreth=()=>{const BX=(window.TF_BOOKTXT&&window.TF_BOOKTXT[TF.lang])||window.TF_BOOKTXT.sq;const j=P(S.meta.ownerMe)||[...S.P.values()].find(p=>false);
  const ph=`<img class="ab-ph" src="${TF.AS?TF.AS('art/jeton.jpg'):'art/jeton.jpg'}" alt="Emri Mbiemri" width="132" height="132">`;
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
  const pl=ST?fromST(ST.pl,ST.plOther):cnt(p=>TF.place(p.pl)),res=ST?fromST(ST.res,ST.resOther):cnt(p=>TF.place(p.res));const plMiss=ST?ST.plMiss:all.filter(p=>!(p.pl||'').trim()).length,resMiss=ST?ST.resMiss:all.filter(p=>!(p.res||'').trim()).length;const gm=all.filter(p=>p.g==='m').length,gf=all.filter(p=>p.g==='f').length,gu=all.length-gm-gf;
  const groups=[['0–17',0,17],['18–30',18,30],['31–45',31,45],['46–60',46,60],['61–75',61,75],['76+',76,200]].map(([l,a,b],i)=>[l,ST?ST.groups[i]:ages.filter(x=>x>=a&&x<=b).length]);
  const gens=[];for(let i=1;i<=d.maxGen;i++)gens.push([...d.gen.values()].filter(x=>x===i).length);
  /* Listen: bei gleicher Zahl niemanden weglassen; gekürzte Listen bekommen «alle zeigen» */
  const topTie=(arr,n,val)=>{if(arr.length<=n)return arr;const lim=val(arr[n-1]);let k=n;while(k<arr.length&&val(arr[k])===lim)k++;return arr.slice(0,k)};
  const famsAll=all.filter(p=>!p.hid).map(p=>({id:p.id,n:TF.kidsOf(p.id).length+(p.um||0)+(p.uf||0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);const fams=topTie(famsAll,8,x=>x.n);
  const nmAll=cnt(p=>p.hid?'':p.n).filter(x=>x[1]>1);const nm=topTie(nmAll,8,x=>x[1]);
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
      ${res.length?`<h3 style="margin-top:22px">${esc(t('st_byres'))}</h3>${more('res',res,8,'var(--red)')}<small class="muted">${esc(L5(`Vendbanimi mungon te ${resMiss} persona.`,`Bei ${resMiss} Personen fehlt der Wohnort.`,`Residence missing for ${resMiss} people.`,`Domicile manquant pour ${resMiss} personnes.`,`Residenza mancante per ${resMiss} persone.`))}</small>`:''}</div>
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
const _b=TF.RV.ballina;TF.RV.ballina=()=>{let h=_b();if(!S.P.size)return h;const nwh=TF.newsHTML?TF.newsHTML():'';const ix=h.indexOf('<section class="sec">');if(nwh&&ix>=0)h=h.slice(0,ix)+nwh+h.slice(ix);
  return h+(TF.bdHTML?TF.bdHTML():'')+(TF.zeratHTML?TF.zeratHTML():'')+`<section class="sec fbcard"><div><h2>${esc(t('fb_q'))}</h2><p class="muted">${esc(t('fb_lead'))}</p></div><button class="btn line" id="h_fb">${ico('star')}${esc(t('fb_send'))}</button></section>`};
const _ba=TF.RV.ballina_after;TF.RV.ballina_after=(v,...a)=>{_ba&&_ba(v,...a);v.querySelector('#h_fb')?.addEventListener('click',()=>TF.fbForm&&TF.fbForm());v.querySelector('#z_all')?.addEventListener('click',()=>TF.zeratAll&&TF.zeratAll());v.querySelector('#h_bd')?.addEventListener('click',()=>TF.bdSend&&TF.bdSend())};}

/* Trungu Familjar – aus der alten Version: Beiträge von Verwandten mit Prüfung, Eindrücke, Über uns, ausführliche Statistik, Dokument lesen */
{
'use strict';
const TF=window.TF;const {S,P,t,esc,norm,ico}=TF;const D=()=>TF.D;
const K={list:[],fb:[],ready:false};
const kHook=db=>{
  db.collection('kontribute').onSnapshot(s=>{K.list=s.docs.map(d=>({...d.data(),id:d.id}));K.ready=true;if(['kontribute','rreth'].includes(S.view))TF.renderView(false);TF.renderChrome()},()=>{K.ready=true});
  db.collection('pershtypje').onSnapshot(s=>{K.fb=s.docs.map(d=>({...d.data(),id:d.id}));if(['kontribute','rreth'].includes(S.view))TF.renderView(false)},()=>{});
};
(window.TF_dbHooks=window.TF_dbHooks||[]).push(kHook);if(S.db)kHook(S.db);
const isAdmin=()=>S.canWrite;const canSend=()=>!!S.db&&S.canContrib!==false;
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
async function putK(col,d){if(!S.db){TF.toast(t('offline'));return false}try{await S.db.doc(col+'/'+d.id).set(d);return true}catch(e){TF.toast(t('saveErr'));return false}}
async function delK(col,id){if(!S.db)return false;try{await S.db.doc(col+'/'+id).delete();return true}catch(e){TF.toast(t('saveErr'));return false}}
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
  <div class="g2"><label class="f"><span>${esc(t('k_birth'))}</span><input type="text" id="k_b" value="${esc(d.b)}" maxlength="20" placeholder="1986 / 24.05.1986"></label><label class="f"><span>${esc(t('fPlace'))}</span><input type="text" id="k_pl" value="${esc(d.pl)}" maxlength="60"></label></div>
  <label class="f"><span>${esc(t('fRes'))}</span><input type="text" id="k_res" value="${esc(d.res)}" maxlength="60"></label>
  <div class="g2"><label class="f"><span>${esc(t('k_mother'))}</span><input type="text" id="k_mt" value="${esc(d.mt)}" maxlength="80"></label><label class="f"><span>${esc(t('k_mby'))}</span><input type="number" id="k_mby" value="${esc(d.mby)}" min="1700" max="2100" inputmode="numeric"></label></div>
  <label class="f"><span>${esc(t('fSpouse'))}</span><input type="text" id="k_sp" value="${esc(d.sp)}" maxlength="80"></label>
  <label class="f"><span>${esc(t('k_kids'))}</span><input type="text" id="k_kids" value="${esc(d.kids)}" maxlength="300" placeholder="Ardit, Blerta"></label>
  <label class="f"><span>${esc(t('k_src'))}</span><select id="k_src">${SRC.map(k=>`<option value="${k}"${d.src===k?' selected':''}>${esc(t(k))}</option>`).join('')}</select></label>
  <label class="f"><span>${esc(t('k_notes'))}</span><textarea id="k_nt" maxlength="2000">${esc(d.nt)}</textarea></label>
  <div class="g2"><label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="k_who" value="${esc(d.who)}" maxlength="60"></label><label class="f"><span>${esc(t('fTel'))}</span><input type="text" id="k_tel" value="${esc(d.tel)}" maxlength="60"></label></div>`;
  const read=w=>{const v=id=>(w.querySelector('#'+id)||{}).value||'';Object.assign(d,{fam:v('k_fam')||d.fam,n:v('k_n').trim(),ln:v('k_ln').trim(),ft:v('k_ft').trim(),fby:v('k_fby'),dd:v('k_dd').trim(),b:v('k_b').trim(),pl:v('k_pl').trim(),res:v('k_res').trim(),mt:v('k_mt').trim(),mby:v('k_mby'),sp:v('k_sp').trim(),kids:v('k_kids').trim(),src:v('k_src'),nt:v('k_nt'),who:v('k_who').trim(),tel:v('k_tel').trim()})};
  TF.dialog({title:t('k_send'),body,wide:true,actions:[{label:t('cancel'),kind:'line'},{label:t('k_review'),fn:w=>{read(w);if(!d.n||!d.ln){TF.toast(t('k_need'));return false}review(d);return true}}],
    onMount:w=>{w.querySelector('#k_g').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;d.g=b.dataset.g;w.querySelectorAll('#k_g button').forEach(x=>x.classList.toggle('on',x===b))};
      w.querySelector('#k_life').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;d.life=b.dataset.l;w.querySelectorAll('#k_life button').forEach(x=>x.classList.toggle('on',x===b));w.querySelector('#k_ddw').hidden=d.life!=='d'}}});
}
function factsOf(k){return [[t('k_father'),k.ft+(k.fby?' ('+k.fby+')':'')],[t('fGender'),k.g==='m'?t('gM'):k.g==='f'?t('gF'):''],[t('k_birth'),k.b],[t('fPlace'),k.pl],[t('fRes'),k.res],[t('k_mother'),k.mt+(k.mby?' ('+k.mby+')':'')],[t('fSpouse'),k.sp],[t('k_kids'),k.kids],[t('p_death'),k.life==='d'?(k.dd||'†'):''],[t('k_src'),t(k.src)],[t('k_notes'),k.nt],[t('k_who'),[k.who,k.tel].filter(Boolean).join(' · ')]].filter(([,v])=>v&&String(v).trim())}
function review(d){
  const dup=dupes(d);
  TF.dialog({title:t('k_check'),body:`<div class="prev"><span class="av ${d.g==='f'?'f':d.g==='m'?'':'u'}" style="--s:52px">${esc((d.n[0]||'?').toUpperCase())}</span><span><b>${esc(d.n+' '+d.ln)}</b><small class="muted">${esc(d.ft?t('child_of',d.ft):'')}</small></span></div>
    <dl class="kv">${factsOf(d).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    ${dup.length?`<div class="banner" style="margin:0">${esc(t('k_dup'))}: ${dup.map(id=>esc(TF.fullName(P(id))+(P(id).by?' ('+P(id).by+')':''))).join(', ')}</div>`:''}`,
    actions:[{label:t('k_back'),kind:'line',fn:()=>{setTimeout(()=>contribForm(d),30);return true}},{label:t('k_submit'),fn:()=>{d.t=Date.now();d.st='pending';putK('kontribute',d).then(ok=>{if(ok){TF.confetti();TF.toast(t('k_thanks'))}});return true}}]});
}
function dupes(d){const n=norm(d.n),ln=norm(d.ln),f=norm((d.ft||'').split(/\s+/)[0]);
  return [...S.P.values()].filter(p=>norm(p.n)===n&&(norm(p.ln)===ln||(f&&P(p.p)&&norm(P(p.p).n)===f))).map(p=>p.id).slice(0,6)}
function fatherMatch(d){if(!d.ft)return '';const m=byFull().get(norm(d.ft));if(m&&m.length===1)return m[0];
  const f=norm(d.ft.split(/\s+/)[0]),ln=norm(d.ft.split(/\s+/).slice(1).join(' ')||d.ln);const c=[...S.P.values()].filter(p=>norm(p.n)===f&&(!ln||norm(p.ln)===ln));return c.length===1?c[0].id:''}

/* ---------- Seite Beiträge ---------- */
TF.RV.kontribute=()=>{const g=TF.guard();if(g)return g;const tab=S.ktab||'pending';
  const pend=K.list.filter(k=>k.st==='pending').sort((a,b)=>b.t-a.t),ok=K.list.filter(k=>k.st==='ok').sort((a,b)=>b.t-a.t),no=K.list.filter(k=>k.st==='no').sort((a,b)=>b.t-a.t);
  const avg=K.fb.length?K.fb.reduce((a,f)=>a+(+f.stars||0),0)/K.fb.filter(f=>f.stars).length||0:0;
  const card=k=>{const isBd=k.kind==='bd';const fm=k.st==='ok'||isBd?'':fatherMatch(k);const dp=k.st==='ok'||isBd?[]:dupes(k);return `<div class="card kc" data-k="${esc(k.id)}"><div class="kc-h"><span class="av ${k.g==='f'?'f':k.g==='m'?'':'u'}">${esc((k.n[0]||'?').toUpperCase())}</span><div><b>${esc(k.n+' '+k.ln)}</b><small class="muted">${esc(fmtD(k.t))}${k.who?' · '+esc(k.who):''}</small></div>
      <span class="badge${k.st==='pending'?'':' ink'}">${esc(t('k_st_'+k.st))}</span></div>
    <dl class="kv">${factsOf(k).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
    ${isAdmin()?`${k.st==='ok'?'':isBd?`<div class="kc-an"><span class="badge ink">${esc(bdT())}: ${esc(P(k.pid)?TF.fullName(P(k.pid)):k.n)} · ${esc(k.b)}</span></div>`:`<div class="kc-an">${fm?`<span class="badge ink">${esc(t('k_parentFound'))}: ${esc(TF.fullName(P(fm)))}</span>`:k.ft?`<span class="badge">${esc(t('k_parentNo'))}</span>`:''}${dp.length?`<span class="badge">${esc(t('k_dup'))}: ${dp.map(id=>esc(TF.fullName(P(id)))).join(', ')}</span>`:`<span class="badge ink">${esc(t('k_nodup'))}</span>`}</div>`}
      <label class="f"><span>${esc(t('k_note'))}</span><textarea class="k_note" rows="2" style="min-height:60px">${esc(k.note||'')}</textarea></label>
      <div class="ac" style="display:flex;gap:8px;flex-wrap:wrap">${k.st!=='ok'?`<button class="btn sm" data-ka="ok">${ico('plus')}${esc(t('k_approve'))}</button>`:k.pid&&P(k.pid)?`<button class="btn line sm" data-open="${esc(k.pid)}">${ico('arrow')}${esc(TF.fullName(P(k.pid)))}</button>`:''}${k.st==='pending'?`<button class="btn line sm" data-ka="no">${esc(t('k_reject'))}</button>`:''}${k.st!=='pending'?`<button class="btn line sm" data-ka="pending">${esc(t('k_reopen'))}</button>`:''}<button class="danger" data-ka="del">${ico('trash')}${esc(t('delBtn'))}</button></div>`:''}</div>`};
  const list=tab==='pending'?pend:tab==='ok'?ok:tab==='no'?no:null;
  return `<div class="ph"><div><h1>${esc(t('nav_kontribute'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(t('k_text'))}</p></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${canSend()?`<button class="btn" id="k_new">${ico('kontribute')}${esc(t('k_send'))}</button><button class="btn line" id="f_new">${ico('star')}${esc(t('fb_send'))}</button>`:''}</div></div>
  
  ${isAdmin()?`<div class="seg scroll" style="margin-bottom:16px">${[['pending',pend.length],['ok',ok.length],['no',no.length],['fb',K.fb.length]].map(([k,n])=>`<button data-kt="${k}" class="${tab===k?'on':''}">${esc(t(k==='fb'?'fb_title':'k_tab_'+k))} · ${n}</button>`).join('')}</div>
    ${list?(list.length?`<div class="kgrid">${list.map(card).join('')}</div>`:`<div class="empty"><h3>${esc(t('k_empty'))}</h3></div>`):''}`
   :(window.TF_CLOUD?mineHTML():`<div class="card" style="margin-bottom:18px"><p>${esc(t('k_count',pend.length))}</p></div>`)}
  ${!isAdmin()||tab==='fb'?fbHTML(avg):''}`};
function fbHTML(avg){const st=n=>'★'.repeat(n)+'☆'.repeat(5-n);
  return `<section class="sec" style="margin-top:18px"><div class="sec-h"><div><h2>${esc(t('fb_title'))}</h2><p>${K.fb.length?esc(t('fb_avg',avg.toFixed(1),K.fb.length)):esc(t('fb_none'))}</p></div></div>
  <div class="kgrid">${K.fb.slice().sort((a,b)=>b.t-a.t).map(f=>`<div class="card"><div class="stars">${st(+f.stars||0)}</div><p style="white-space:pre-wrap;margin:8px 0">${esc(f.text)}</p><small class="muted">${esc(f.who||t('fb_anon'))} · ${esc(fmtD(f.t))}</small>${isAdmin()?` <button class="danger" data-fd="${esc(f.id)}" style="min-height:auto;margin-left:8px">${ico('trash')}</button>`:''}</div>`).join('')}</div></section>`}
function fbForm(){let stars=5;TF.dialog({title:t('fb_send'),body:`<div class="stars big" id="fb_st">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}">★</button>`).join('')}</div>
  <label class="f"><span>${esc(t('fb_text'))} *</span><textarea id="fb_tx" maxlength="1500"></textarea></label><label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="fb_who" maxlength="60" value="${esc(TF.LS.get('sender',''))}"></label>`,
  actions:[{label:t('cancel'),kind:'line'},{label:t('k_submit'),fn:w=>{const tx=w.querySelector('#fb_tx').value.trim();if(!tx){TF.toast(t('k_need'));return false}const who=w.querySelector('#fb_who').value.trim();if(who)TF.LS.set('sender',who);if(!S.db||window.TF_OFFLINE){const msg=`📋 TRUNGU FAMILJAR – PËRSHTYPJE\n${'★'.repeat(stars)}${'☆'.repeat(5-stars)}\n${tx}${who?'\n— '+who:''}`;const href='https://wa.me/'+String(S.meta.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(msg);
    setTimeout(()=>TF.dialog({title:t('fb_send'),body:`<p class="muted" style="margin:0 0 14px">${esc(t('fb_wa'))}</p><a class="btn" style="width:100%;justify-content:center" href="${esc(href)}" target="_blank" rel="noopener">${ico('chat')}WhatsApp</a>`,actions:[{label:t('close')||'OK',kind:'line'}]}),60);return true}
  putK('pershtypje',{id:newId('f'),stars,text:tx,who,t:Date.now()}).then(ok=>{if(ok){TF.confetti();TF.toast(t('k_thanks'))}});return true}}],
  onMount:w=>{const paint=()=>w.querySelectorAll('#fb_st button').forEach(b=>b.classList.toggle('on',+b.dataset.s<=stars));paint();w.querySelector('#fb_st').onclick=e=>{const b=e.target.closest('[data-s]');if(b){stars=+b.dataset.s;paint()}}}})}
TF.RV.kontribute_after=v=>{
  v.querySelector('#k_new')?.addEventListener('click',()=>contribForm());v.querySelector('#f_new')?.addEventListener('click',fbForm);
  v.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{S.ktab=b.dataset.kt;TF.renderView(false)});
  v.querySelectorAll('[data-fd]').forEach(b=>b.onclick=async()=>{const f=K.fb.find(x=>x.id===b.dataset.fd);if(await delK('pershtypje',f.id))TF.toast(t('deleted',''),async()=>{await putK('pershtypje',f)})});
  v.querySelectorAll('.kc').forEach(c=>{const k=K.list.find(x=>x.id===c.dataset.k);if(!k)return;
    c.querySelector('.k_note')?.addEventListener('change',e=>putK('kontribute',{...k,note:e.target.value}));
    c.querySelectorAll('[data-ka]').forEach(b=>b.onclick=async()=>{const a=b.dataset.ka;
      if(a==='del'){if(await delK('kontribute',k.id))TF.toast(t('deleted',k.n),async()=>{await putK('kontribute',k)});return}
      if(a==='no'||a==='pending'){await putK('kontribute',{...k,st:a});TF.toast(t('saved'),async()=>{await putK('kontribute',k)});return}
      if(a==='ok'&&k.kind==='bd'){const p=P(k.pid);const m=String(k.b||'').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(p&&m){const iso=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;if(await TF.put({...p,bd:iso,by:m[3]})){await putK('kontribute',{...k,st:'ok'});TF.refresh();TF.toast(t('saved'))}}return}
      if(a==='ok'){const fm=fatherMatch(k);const go=parent=>{const yb=(k.b.match(/(1[5-9]\d{2}|20\d{2})/)||[])[1]||'';const m=k.b.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
          const dd=k.dd.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
          TF.personForm({parent,title:t('k_approve'),draft:{n:k.n,ln:k.ln,g:k.g,by:yb,bd:m?`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:'',pl:k.pl,res:k.res,mt:k.mt,sp:k.sp,tel:k.tel,ft:parent?'':k.ft,
            dy:k.life==='d'?((k.dd.match(/(1[5-9]\d{2}|20\d{2})/)||[])[1]||''):'',dd:dd?`${dd[3]}-${dd[2].padStart(2,'0')}-${dd[1].padStart(2,'0')}`:'',nt:[k.nt,k.kids?t('k_kids')+': '+k.kids:'',t('k_src')+': '+t(k.src)+(k.who?' · '+k.who:'')].filter(Boolean).join('\n'),src:'kontribut'},
            onSaved:async p=>{await putK('kontribute',{...k,st:'ok',pid:p.id})}})};
        if(fm)go(fm);else TF.pickPerson({title:t('k_pickParent'),none:t('fNoParent'),onPick:go})}})});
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
    ...bdw.map(e=>`<button class="prow" data-open="${esc(e.id)}">${TF.av(e.id)}<span class="tx"><b>${esc(TF.fullName(P(e.id)))}</b><small>${esc(TF.whenTxt(e.days))} · ${esc(TF.evTxt(e))}</small></span></button>`)];
  return `<section class="sec news"><div class="sec-h"><div><h2>${esc(L5('Çfarë ka të re','Was ist neu','What\'s new','Quoi de neuf','Novità'))}</h2><p>${esc(sub)}</p></div></div>
    <div class="kpis nw-t">${tiles.map(([n,l])=>`<div class="kpi"><div class="v num" data-count="${n}">${n}</div><div class="l">${esc(l)}</div></div>`).join('')}</div>
    ${rows.length?`<div class="plist" style="margin-top:12px">${rows.join('')}</div>`:`<p class="muted" style="margin-top:10px">${esc(L5('Asgjë e re këtë herë.','Diesmal nichts Neues.','Nothing new this time.','Rien de nouveau cette fois.','Niente di nuovo questa volta.'))}</p>`}</section>`}
const bdT=()=>L5('Dërgo ditëlindjen','Geburtstag senden','Send a birthday','Envoyer un anniversaire','Invia un compleanno');
function bdHTML(){if(guestView())return '';const miss=[...S.P.values()].filter(p=>TF.alive(p)&&!p.bd&&!p.hid).length;if(!miss)return '';
  return `<section class="sec"><div class="card bdcard"><div><h3>${esc(bdT())}</h3><p class="muted">${esc(L5(`${miss} anëtarë nuk kanë ende datë lindjeje. E di ndonjërën? Dërgoje me një klik.`,`${miss} Personen haben noch kein Geburtsdatum. Kennst du eines? Schick es mit einem Klick.`,`${miss} members have no date of birth yet. Do you know one? Send it with one tap.`,`${miss} membres n'ont pas encore de date de naissance. Vous en connaissez une ? Envoyez-la d'un clic.`,`${miss} membri non hanno ancora la data di nascita. Ne conosci una? Inviala con un clic.`))}</p></div><button class="btn" id="h_bd">${ico('datat')}${esc(bdT())}</button></div></section>`}
function bdSend(){const ex=new Set([...S.P.values()].filter(p=>!TF.alive(p)||p.bd||p.hid).map(p=>p.id));
  TF.pickPerson({title:L5('Për kë e di ditëlindjen?','Von wem kennst du den Geburtstag?','Whose birthday do you know?','De qui connaissez-vous l\'anniversaire ?','Di chi conosci il compleanno?'),exclude:ex,onPick:id=>{const p=P(id);if(!p)return;
    TF.dialog({title:TF.fullName(p),body:`<p class="muted" style="margin:0 0 10px">${esc(TF.childPhrase(id)||'')}</p><label class="f"><span>${esc(t('fBd'))} *</span><input type="date" id="bd_d" max="${new Date().toISOString().slice(0,10)}" aria-describedby="bd_e"></label>${S.canWrite?'':`<label class="f"><span>${esc(t('k_who'))}</span><input type="text" id="bd_w" maxlength="60" value="${esc(TF.LS.get('sender',''))}"></label>`}<p id="bd_e" aria-live="polite" style="color:var(--red);font-size:14px;margin:0;min-height:1em"></p>`,
      actions:[{label:t('cancel'),kind:'line'},{label:S.canWrite?t('save'):t('k_submit'),fn:w=>{const v=w.querySelector('#bd_d').value;const er=w.querySelector('#bd_e');
        if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>new Date().toISOString().slice(0,10)){er.textContent=L5('Zgjidh një datë.','Bitte ein Datum wählen.','Please choose a date.','Choisissez une date.','Scegli una data.');return false}
        const who=((w.querySelector('#bd_w')||{}).value||'').trim();const [Y,M,Dd]=v.split('-');const de=`${+Dd}.${+M}.${Y}`;
        if(S.canWrite){const prev={...p};TF.put({...p,bd:v,by:Y}).then(ok=>{if(ok){TF.refresh();TF.toast(t('saved'),async()=>{await TF.put(prev);TF.refresh()})}});return true}
        if(who)TF.LS.set('sender',who);
        if(window.TF_OFFLINE&&TF.waSendCode){const iso=v;setTimeout(()=>TF.waSendCode({k:'fix',from:who,id:p.id,idN:TF.fullName(p),ch:{b:[p.bd||p.by||'',iso]}},[`Lloji: Ditëlindje`,`Personi: ${TF.lblP?TF.lblP(p.id):TF.fullName(p)}`,`Data e lindjes: ${de}`],'DITËLINDJE',()=>{TF.confetti();TF.toast(t('k_thanks'))}),60);return true}
        if(S.db){putK('kontribute',{id:newId('k'),kind:'bd',pid:id,n:p.n,ln:p.ln||'',g:p.g||'',ft:'',fby:'',mt:'',mby:'',b:de,pl:'',res:'',sp:'',kids:'',life:'a',dd:'',src:'k_src_other',nt:L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno'),who,tel:'',st:'pending',note:'',t:Date.now()}).then(ok=>{if(ok){TF.confetti();TF.toast(t('k_thanks'))}});return true}
        const cp=TF.childPhrase(id);const msg=`${L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno')}: ${TF.fullName(p)}${cp?' ('+cp+')':''} – ${de}${who?'\n— '+who:''}`;
        window.open('https://wa.me/'+String(S.meta.wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(msg),'_blank','noopener');return true}}]})}})}
TF.bdSend=bdSend;TF.newsHTML=newsHTML;TF.bdHTML=bdHTML;

/* Eigene Vorschläge (Online-Version, Familienmitglied) */
function mineHTML(){const L=K.list.slice().sort((a,b)=>(b.t||0)-(a.t||0));const st={pending:L5('Në pritje','Offen','Waiting','En attente','In attesa'),ok:L5('U pranua','Übernommen','Accepted','Accepté','Accettato'),no:L5('Nuk u pranua','Nicht übernommen','Not accepted','Non accepté','Non accettato')};
  return `<section class="sec"><div class="sec-h"><div><h2>${esc(L5('Propozimet e mia','Meine Vorschläge','My proposals','Mes propositions','Le mie proposte'))}</h2><p>${esc(L5('Këtu sheh çfarë ke dërguar dhe çfarë u bë me to.','Hier siehst du, was du geschickt hast und was damit geschah.','Here you see what you sent and what happened to it.','Vous voyez ici ce que vous avez envoyé et ce qu\'il en est advenu.','Qui vedi cosa hai inviato e cosa ne è stato.'))}</p></div></div>
  ${L.length?`<div class="kgrid">${L.map(k=>`<div class="card kc"><div class="kc-h"><span class="av ${k.g==='f'?'f':k.g==='m'?'':'u'}">${esc((k.n||'?')[0].toUpperCase())}</span><div><b>${esc([k.n,k.ln].filter(Boolean).join(' '))}</b><small class="muted">${esc(k.t?fmtD(k.t):'')}${k.kind==='bd'?' · '+esc(L5('Ditëlindja','Geburtstag','Birthday','Anniversaire','Compleanno'))+': '+esc(k.b):''}</small></div><span class="badge${k.st==='pending'?'':' ink'}">${esc(st[k.st]||k.st)}</span></div>
    ${k.st==='ok'?`<p class="kthx">${ico('star')}${esc(L5('Faleminderit! Propozimi yt është tani në pemë.','Danke! Dein Vorschlag ist jetzt im Baum.','Thank you! Your proposal is now in the tree.','Merci ! Votre proposition est maintenant dans l\'arbre.','Grazie! La tua proposta ora è nell\'albero.'))}</p>`:''}
    ${k.note?`<p class="muted" style="margin:8px 0 0"><b>${esc(L5('Përgjigja','Antwort','Reply','Réponse','Risposta'))}:</b> ${esc(k.note)}</p>`:''}</div>`).join('')}</div>`:`<div class="empty"><h3>${esc(L5('Ende asnjë propozim.','Noch keine Vorschläge.','No proposals yet.','Pas encore de propositions.','Ancora nessuna proposta.'))}</h3></div>`}</section>`}

/* Korrekturen mit einem Klick (nur Admin) */
const fixGroups=()=>window.TF_fixGroups?window.TF_fixGroups():[];
async function applyFix(groups,btn){const prevs=[];let n=0;const total=groups.reduce((a,g)=>a+g.ch.length,0);const merged=new Map();
  for(const g of groups)for(const [p,c] of g.ch){const cur=merged.get(p.id)||{...P(p.id)};Object.assign(cur,c);merged.set(p.id,cur)}
  for(const [id,obj] of merged){prevs.push({...P(id)});const ok=await TF.put(obj);if(!ok){TF.toast(t('saveErr'));break}n++;if(btn)btn.textContent=`${n} / ${merged.size}`}
  TF.refresh();TF.confetti();TF.toast(L5(`U ndryshuan ${n} anëtarë`,`${n} Personen geändert`,`${n} people changed`,`${n} personnes modifiées`,`${n} persone modificate`),async()=>{for(const p of prevs)await TF.put(p);TF.refresh();TF.toast(t('restored'))})}
function fixHTML(){if(!S.canWrite)return '';const G=fixGroups();if(!G.length)return '';
  return `<div class="card fixc" style="margin-bottom:18px"><h3>${ico('edit')} ${esc(L5('Korrigjime të sugjeruara','Vorgeschlagene Korrekturen','Suggested corrections','Corrections proposées','Correzioni suggerite'))}</h3>
    <p class="muted" style="margin:6px 0 12px">${esc(L5('Çdo grup ndryshohet me një klik. Pas ndryshimit mund ta kthesh mbrapa.','Jede Gruppe wird mit einem Klick geändert. Danach kannst du es rückgängig machen.','Each group is changed with one click. You can undo it afterwards.','Chaque groupe se corrige d\'un clic. Vous pouvez annuler ensuite.','Ogni gruppo si corregge con un clic. Puoi annullare dopo.'))}</p>
    ${G.map(g=>`<div class="fixr"><div><b>${esc(g.title)}</b><small class="muted">${esc(g.ex)} · ${g.ch.length} ${esc(L5('anëtarë','Personen','people','personnes','persone'))}</small></div><button class="btn sm line" data-fix="${g.k}">${esc(L5('Ndrysho','Ändern','Change','Corriger','Correggi'))}</button></div>`).join('')}
    ${G.length>1?`<button class="btn" data-fix="*" style="margin-top:12px">${ico('check')}${esc(L5('Ndrysho të gjitha','Alle ändern','Change all','Tout corriger','Correggi tutto'))}</button>`:''}</div>`}
{const _p=TF.RV.plotesimi;if(_p){TF.RV.plotesimi=()=>{const h=_p();const f=fixHTML();if(!f)return h;const i=h.indexOf('</div>',h.indexOf('class="ph"'));return i<0?f+h:h.slice(0,i+6)+f+h.slice(i+6)};
  const _pa=TF.RV.plotesimi_after;TF.RV.plotesimi_after=(v,...a)=>{_pa&&_pa(v,...a);v.querySelectorAll('[data-fix]').forEach(b=>b.onclick=async()=>{const G=fixGroups();const k=b.dataset.fix;const sel=k==='*'?G:G.filter(g=>g.k===k);if(!sel.length)return;v.querySelectorAll('[data-fix]').forEach(x=>x.disabled=true);await applyFix(sel,b);TF.renderView(false)})}}}
TF.fixGroups=fixGroups;

/* ---------- Über uns ---------- */
TF.RV.rreth=()=>{const BX=(window.TF_BOOKTXT&&window.TF_BOOKTXT[TF.lang])||window.TF_BOOKTXT.sq;const j=P(S.meta.ownerMe)||[...S.P.values()].find(p=>false);
  const ph=`<img class="ab-ph" src="${TF.AS?TF.AS('art/jeton.jpg'):'art/jeton.jpg'}" alt="Emri Mbiemri" width="132" height="132">`;
  return `<div class="about"><div class="ab-head">${ph}<div><h1>${esc(BX.L.about)}</h1><p class="muted">${esc(t('ab_sub'))}</p></div></div>
  ${BX.about.map(([h,ps])=>`<section class="sec"><h2>${esc(h)}</h2>${ps.map(p=>`<p class="ab-p">${esc(p)}</p>`).join('')}</section>`).join('')}
  <section class="sec"><h2>${esc(BX.L.thanks)}</h2>${BX.thanks.map(p=>`<p class="ab-p">${esc(p)}</p>`).join('')}
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">${canSend()?`<button class="btn" data-go="kontribute">${ico('kontribute')}${esc(t('k_send'))}</button>`:''}<button class="btn line" id="ab_fb">${ico('star')}${esc(t('fb_send'))}</button></div></section>
  <div class="foot-band">${TF.band()}</div></div>`};
TF.RV.rreth_after=v=>{v.querySelector('#ab_fb')?.addEventListener('click',fbForm)};TF.fbForm=fbForm;

/* ---------- Statistik (ausführlich, wie die alte Version) ---------- */
const yr=new Date().getFullYear();const age=p=>p.by&&TF.alive(p)?yr-(+p.by):null;
TF.RV.statistika=()=>{const g=TF.guard();if(g)return g;const all=[...S.P.values()];const d=D();
  const living=all.filter(p=>TF.alive(p)),dead=all.length-living.length;const ages=living.map(age).filter(a=>a!=null&&a>=0&&a<120);const avgAge=ages.length?Math.round(ages.reduce((a,b)=>a+b,0)/ages.length):0;
  const cnt=f=>{const m=new Map();all.forEach(p=>{const v=(f(p)||'').trim();if(v)m.set(v,(m.get(v)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1])};
  const pl=cnt(p=>p.pl),res=cnt(p=>p.res);const gm=all.filter(p=>p.g==='m').length,gf=all.filter(p=>p.g==='f').length,gu=all.length-gm-gf;
  const groups=[['0–17',0,17],['18–30',18,30],['31–45',31,45],['46–60',46,60],['61–75',61,75],['76+',76,200]].map(([l,a,b])=>[l,ages.filter(x=>x>=a&&x<=b).length]);
  const gens=[];for(let i=1;i<=d.maxGen;i++)gens.push([...d.gen.values()].filter(x=>x===i).length);
  const fams=all.map(p=>({id:p.id,n:TF.kidsOf(p.id).length+(p.um||0)+(p.uf||0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,8);
  const nm=cnt(p=>p.hid?'':p.n).filter(x=>x[1]>1).slice(0,8);
  const withY=all.filter(p=>p.by).sort((a,b)=>(+a.by)-(+b.by));const oldestL=living.filter(p=>p.by).sort((a,b)=>(+a.by)-(+b.by))[0],youngest=withY[withY.length-1];
  const sameDay=new Map(),sameMonth=new Map(),sameYear=new Map();all.forEach(p=>{if(p.bd){const k=p.bd.slice(5);(sameDay.get(k)||sameDay.set(k,[]).get(k)).push(p.id);const mo=p.bd.slice(5,7);(sameMonth.get(mo)||sameMonth.set(mo,[]).get(mo)).push(p.id)}if(p.by){(sameYear.get(p.by)||sameYear.set(p.by,[]).get(p.by)).push(p.id)}});
  const grp=m=>[...m.entries()].filter(([,a])=>a.length>1).sort((a,b)=>b[1].length-a[1].length||String(a[0]).localeCompare(String(b[0])));
  const bars=(rows,color,max)=>{max=max||Math.max(1,...rows.map(r=>r[1]));return rows.map(([l,n,id])=>`<div class="hb"><span${id?` style="cursor:pointer" data-open="${esc(id)}"`:''}>${esc(l)}</span><span><i data-w="${n/max*100}" style="background:${color}"></i></span><span class="r num">${n}</span></div>`).join('')};
  const tile=(n,l)=>`<div class="kpi"><div class="v num" data-count="${n}">${n}</div><div class="l">${esc(l)}</div></div>`;
  const brc=d.brs.map((b,i)=>({id:b,n:TF.descOf(b).length+1,i}));
  const mo=t('months');
  return `<div class="ph"><div><h1>${esc(t('s_title'))}</h1><p class="muted" style="margin-top:8px">${esc(t('s_text'))}</p></div></div>
  <div class="kpis k6">${tile(all.length,t('k_members'))}${tile(d.maxGen,t('k_gens'))}${tile(living.length,t('f_alive'))}${tile(dead,t('f_dead'))}${tile(pl.length,t('st_places'))}${tile(avgAge,t('st_avg'))}</div>
  <div class="sgrid" style="margin-top:22px">
    <div class="card"><h3>${esc(t('s_gender'))}</h3><div class="stack3"><i style="flex-grow:${gm};background:var(--red)"></i><i style="flex-grow:${gf};background:var(--st)"></i><i style="flex-grow:${gu};background:var(--line2)"></i></div>
      <div class="lg"><span><s style="background:var(--red)"></s>${esc(t('f_m'))} · ${gm}</span><span><s style="background:var(--st)"></s>${esc(t('f_f'))} · ${gf}</span><span><s style="background:var(--line2)"></s>${esc(t('s_unknown'))} · ${gu}</span></div>
      <h3 style="margin-top:22px">${esc(t('s_gens'))}</h3>${bars(gens.map((n,i)=>[t('gen',i+1),n]),'var(--red)')}</div>
    <div class="card"><h3>${esc(t('st_byplace'))}</h3>${bars(pl.slice(0,10),'var(--ink)')}${res.length?`<h3 style="margin-top:22px">${esc(t('st_byres'))}</h3>${bars(res.slice(0,8),'var(--red)')}`:''}</div>
    <div class="card"><h3>${esc(t('st_byage'))}</h3>${bars(groups,'var(--red)')}<small class="muted">${esc(t('st_ageNote',ages.length))}</small>
      <h3 style="margin-top:22px">${esc(t('st_search'))}</h3><div class="g2"><label class="f"><span>${esc(t('st_from'))}</span><input type="number" id="st_a" min="0" max="120" inputmode="numeric"></label><label class="f"><span>${esc(t('st_to'))}</span><input type="number" id="st_b" min="0" max="120" inputmode="numeric"></label></div><div id="st_res" class="pchips" style="margin-top:10px"></div></div>
    <div class="card"><h3>${esc(t('s_big'))}</h3>${bars(fams.map(x=>[TF.fullName(P(x.id)),x.n,x.id]),'var(--ink)')}<h3 style="margin-top:22px">${esc(t('s_names'))}</h3>${bars(nm,'var(--red)')}</div>
    <div class="card"><h3>${esc(t('s_branches'))}</h3>${bars(brc.map(x=>[P(x.id).n,x.n,x.id]),'var(--red)')}
      ${oldestL?`<h3 style="margin-top:22px">${esc(t('st_oldest'))}</h3><div class="pchips"><button class="pchip" data-open="${esc(oldestL.id)}">${TF.av(oldestL.id,28)}${esc(TF.fullName(oldestL))} · ${esc(oldestL.by)}</button></div>`:''}
      ${youngest?`<h3 style="margin-top:16px">${esc(t('st_youngest'))}</h3><div class="pchips"><button class="pchip" data-open="${esc(youngest.id)}">${TF.av(youngest.id,28)}${esc(TF.fullName(youngest))} · ${esc(youngest.by)}</button></div>`:''}</div>
    <div class="card"><h3>${esc(t('st_match'))}</h3><p class="muted" style="font-size:14px">${esc(t('st_matchT'))}</p>
      ${grp(sameDay).length?`<h4 class="mh">${esc(t('st_day'))}</h4>${grp(sameDay).slice(0,6).map(([k,a])=>`<div class="mrow"><b>${+k.slice(3)}. ${esc(mo[+k.slice(0,2)-1])}</b>${a.map(id=>`<button class="pchip" data-open="${esc(id)}">${esc(P(id).n)}</button>`).join('')}</div>`).join('')}`:''}
      ${grp(sameMonth).length?`<h4 class="mh">${esc(t('st_month'))}</h4>${grp(sameMonth).slice(0,6).map(([k,a])=>`<div class="mrow"><b>${esc(mo[+k-1])}</b>${a.slice(0,8).map(id=>`<button class="pchip" data-open="${esc(id)}">${esc(P(id).n)}</button>`).join('')}</div>`).join('')}`:''}
      <h4 class="mh">${esc(t('st_year'))}</h4>${grp(sameYear).slice(0,8).map(([k,a])=>`<div class="mrow"><b>${esc(k)}</b>${a.slice(0,8).map(id=>`<button class="pchip" data-open="${esc(id)}">${esc(P(id).n)}</button>`).join('')}${a.length>8?`<span class="muted">+${a.length-8}</span>`:''}</div>`).join('')||`<p class="muted">–</p>`}</div>
  </div>`};
TF.RV.statistika_after=v=>{const a=v.querySelector('#st_a'),b=v.querySelector('#st_b'),r=v.querySelector('#st_res');
  const run=()=>{const lo=a.value===''?0:+a.value,hi=b.value===''?200:+b.value;if(a.value===''&&b.value===''){r.innerHTML='';return}
    const list=[...S.P.values()].filter(p=>{const x=age(p);return x!=null&&x>=lo&&x<=hi}).sort((x,y)=>(+x.by)-(+y.by));
    r.innerHTML=list.length?list.slice(0,60).map(p=>`<button class="pchip" data-open="${esc(p.id)}">${TF.av(p.id,28)}${esc(TF.fullName(p))} · ${age(p)}</button>`).join('')+(list.length>60?`<span class="muted">+${list.length-60}</span>`:''):`<span class="muted">${esc(t('none'))}</span>`};
  a.addEventListener('input',run);b.addEventListener('input',run)};

/* ---------- Dokument lesen (Claude liest das Foto, es wird nicht gespeichert) ---------- */
window.TF_docRead=async file=>{const sm=S.sample;if(!sm)throw new Error('no');
  const prompt='This photo shows an identity document, a birth certificate or a similar family record from Albania, Kosovo, North Macedonia or Switzerland. Read ONLY these facts if they are printed: first name, last name, birth date, birth year, birth place, gender, father\'s name, mother\'s name, residence. Never return any ID, passport or personal number. Reply with only a JSON object {"firstName":"","lastName":"","birthDate":"YYYY-MM-DD or empty","birthYear":"","birthPlace":"","gender":"m|f|","fatherName":"","motherName":"","residence":""}. Use empty strings for anything not visible.';
  const r=await sm.json(prompt,{images:[file],cache:false});const s=x=>typeof x==='string'?x.trim().slice(0,80):'';
  return {firstName:s(r.firstName),lastName:s(r.lastName),birthDate:/^\d{4}-\d{2}-\d{2}$/.test(s(r.birthDate))?s(r.birthDate):'',birthYear:(s(r.birthYear).match(/\d{4}/)||[''])[0]||(s(r.birthDate).slice(0,4)),birthPlace:s(r.birthPlace),gender:r.gender==='m'||r.gender==='f'?r.gender:'',motherName:s(r.motherName),residence:s(r.residence),fatherName:s(r.fatherName)}};
}
{const TF=window.TF;const {S,t,esc,ico}=TF;
const _b=TF.RV.ballina;TF.RV.ballina=()=>{let h=_b();if(!S.P.size)return h;const nwh=TF.newsHTML?TF.newsHTML():'';const ix=h.indexOf('<section class="sec">');if(nwh&&ix>=0)h=h.slice(0,ix)+nwh+h.slice(ix);
  return h+(TF.bdHTML?TF.bdHTML():'')+`<section class="sec fbcard"><div><h2>${esc(t('fb_title'))}</h2><p class="muted">${esc(t('fb_lead'))}</p></div><button class="btn line" id="h_fb">${ico('star')}${esc(t('fb_send'))}</button></section>`};
const _ba=TF.RV.ballina_after;TF.RV.ballina_after=(v,...a)=>{_ba&&_ba(v,...a);v.querySelector('#h_fb')?.addEventListener('click',()=>TF.fbForm&&TF.fbForm());v.querySelector('#h_bd')?.addEventListener('click',()=>TF.bdSend&&TF.bdSend())};}

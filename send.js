/* Plotësim: Familie schickt Ergänzungen per WhatsApp (Formular), Admin importiert sie mit einem Klick */
(function(){
const TF=window.TF,S=TF.S,t=TF.t,esc=TF.esc,ico=TF.ico,P=TF.P,OFF=window.TF_OFFLINE||null;
const norm=TF.norm,L5=(...a)=>TF.L5(...a);
/* ---------- Code für Claude: JSON → Base64url, UTF-8 sicher ---------- */
function enc(o){const b=new TextEncoder().encode(JSON.stringify(o));let s='';b.forEach(x=>s+=String.fromCharCode(x));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function dec(c){c=c.replace(/-/g,'+').replace(/_/g,'/');while(c.length%4)c+='=';const s=atob(c);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return JSON.parse(new TextDecoder().decode(b))}
function codes(txt){const out=[];const re=/TF1:([A-Za-z0-9_\-]+)/g;let m;while((m=re.exec(txt))){try{out.push(dec(m[1]))}catch(e){out.push({err:true})}}return out}
/* Datum: «15.03.1990», «15/3/1990», «2024» → ISO oder Jahr */
/* nimmt 15.03.1990, 15031990, 15 03 1990, 15. 3. 1990, 15,03,1990, 15.03.90 und nur das Jahr; ein Datum, das es nicht gibt, ist ungültig */
function parseB(s){s=String(s||'').trim();if(!s)return '';if(/^\d{4}$/.test(s)){const y=+s;return y>=1500&&y<=new Date().getFullYear()+1?s:null}
  const dig=s.replace(/\s+/g,'');let d,mo,y;const m=s.match(/^(\d{1,2})\s*[.,\/\-\s]\s*(\d{1,2})\s*[.,\/\-\s]\s*(\d{2}|\d{4})\.?$/);
  if(m){d=+m[1];mo=+m[2];y=m[3]}else if(/^\d{8}$/.test(dig)||/^\d{6}$/.test(dig)){d=+dig.slice(0,2);mo=+dig.slice(2,4);y=dig.slice(4)}else return null;
  if(y.length===2){const yy=+y,cy=new Date().getFullYear()%100;y=String((yy<=cy?2000:1900)+yy)}
  const Y=+y,dt=new Date(Y,mo-1,d);if(!(dt.getFullYear()===Y&&dt.getMonth()===mo-1&&dt.getDate()===d)||Y<1500||dt>new Date())return null;
  return `${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`}
const badB=()=>TF.L5('Kjo datë nuk ekziston. Shkruaj p.sh. 15.03.1990 ose vetëm vitin 2024.','Dieses Datum gibt es nicht. Schreib z. B. 15.03.1990 oder nur das Jahr 2024.','This date does not exist. Write e.g. 15.03.1990 or just the year 2024.','Cette date n\'existe pas. Écrivez p. ex. 15.03.1990 ou seulement l\'année 2024.','Questa data non esiste. Scrivi ad es. 15.03.1990 o solo l\'anno 2024.');
/* Punkte beim Tippen setzen (nur Ziffern getippt), beim Verlassen prüfen */
function dateField(i){i.addEventListener('input',e=>{if(e.inputType&&e.inputType.startsWith('delete'))return;const v=i.value;if(/\D/.test(v))return;if(v.length>=5&&v.length<=8)i.value=v.slice(0,2)+'.'+v.slice(2,4)+'.'+v.slice(4)});
  i.addEventListener('blur',()=>{const v=i.value.trim();const r=parseB(v);let m=i.parentElement.querySelector('.dgberr');if(!m){m=document.createElement('small');m.className='dgberr';m.setAttribute('aria-live','polite');m.style.cssText='color:var(--red);font-size:13px;font-weight:600';i.after(m)}
    if(v&&r===null){i.setAttribute('aria-invalid','true');m.textContent=badB()}else{i.removeAttribute('aria-invalid');m.textContent='';if(r&&r.length===10)i.value=r.split('-').reverse().join('.')}})}
const showB=b=>!b?'':b.length===4?b:b.split('-').reverse().join('.');
const today=()=>{const d=new Date();return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`};
const lbl=id=>{const p=P(id);if(!p)return '';const c=TF.childPhrase(id);return TF.fullName(p)+(c?' ('+c+')':'')};
const waNum=()=>String((S.meta&&S.meta.wa)||'').replace(/\D/g,'');

/* ---------- Formular für die Familie ---------- */
const FX=[['n','dg_f_n'],['ln','dg_f_ln'],['nk','dg_f_nk'],['g','dg_f_g'],['b','dg_f_b'],['dy','dg_f_dy'],['dec','dg_f_dec'],['pl','dg_f_pl'],['res','dg_f_res'],['sp','dg_f_sp'],['job','dg_f_job']];
const decL=g=>L5(g==='f'?'E ndjerë, viti nuk dihet':g==='m'?'I ndjerë, viti nuk dihet':'I/e ndjerë, viti nuk dihet','Verstorben, Jahr unbekannt','Deceased, year unknown',g==='f'?'Décédée, année inconnue':g==='m'?'Décédé, année inconnue':'Décédé(e), année inconnue',g==='f'?'Defunta, anno sconosciuto':g==='m'?'Defunto, anno sconosciuto':'Defunto/a, anno sconosciuto');
const cur=(p,f)=>f==='b'?(p.bd||p.by||''):f==='sp'?(TF.spouseOf(p)||''):f==='dec'?(p.dec||p.dy||p.dd?'1':''):String(p[f]||'');
const DK='dgdraft';
/* Todesjahr prüfen: vier Ziffern, nicht vor der Geburt, nicht in der Zukunft */
const dyBad=(dy,b)=>{dy=String(dy||'').trim();if(!dy)return false;if(!/^\d{4}$/.test(dy))return true;const y=+dy,now=new Date().getFullYear();const by=+String(b||'').slice(0,4)||0;return y>now||y<1700||(by&&y<by)};
function st(){if(!S.dg){const dr=TF.LS.get(DK,null);if(dr&&dr.d&&dr.k&&Date.now()-(dr.at||0)<30*864e5){S.dg=dr.d;S.dgRest=true}
  else S.dg={k:'',par:'',oth:'',rows:[{n:'',ln:'',g:'',b:'',sp:'',dy:''}],fid:'',fix:{},why:'',mid:'',txt:'',note:''}}return S.dg}
const hasInput=d=>!!(d&&((d.rows||[]).some(r=>r.n||r.b||r.sp||r.dy)||Object.keys(d.fix||{}).length||(d.txt||'').trim()||(d.note||'').trim()||(d.oth||'').trim()));
const keepDraft=()=>{const d=S.dg;if(d&&d.k&&hasInput(d))TF.LS.set(DK,{at:Date.now(),k:d.k,d});else TF.LS.set(DK,null)};
const dropDraft=()=>{TF.LS.set(DK,null);S.dgRest=false};
const expLn=()=>{const d=S.dg||{};const p=d.par&&P(d.par);if(!p)return '';if(p.g!=='f')return p.ln||'';const w=String(d.oth||TF.spouseShort(p)||'').trim().split(/\s+/);return w.length>1?w.pop():''};
const dupHTML=dup=>dup?`<p class="dgwarn">${ico('x')}${esc(t('dg_dup',TF.fullName(dup)+(dup.by?' ('+dup.by+')':'')))}</p>`:'';
function rowHTML(r,i,par){const kids=par?TF.kidsOf(par).map(id=>P(id)):[];const dup=r.n&&kids.find(k=>norm(k.n)===norm(r.n));
  return `<div class="card dgrow" data-r="${i}"><div class="dgrow-h"><b>${i+1}.</b>${S.dg.rows.length>1?`<button class="ib" data-rdel="${i}" aria-label="${esc(t('dg_rowDel'))}">${ico('x')}</button>`:''}</div>
  <div class="g2"><label class="f"><span>${esc(t('dg_f_n'))} *</span><input type="text" data-rf="n" value="${esc(r.n)}" maxlength="60" autocomplete="off"></label>
  <label class="f"><span>${esc(t('dg_f_ln'))}</span><input type="text" data-rf="ln" value="${esc(r.ln)}" maxlength="60" autocomplete="off" placeholder="${esc(expLn())}"></label></div>
  <div class="dgdup">${dupHTML(dup)}</div>
  <div class="f"><span>${esc(t('dg_f_g'))} *</span><div class="seg"><button type="button" data-rg="m" class="${r.g==='m'?'on':''}">${esc(t('dg_m'))}</button><button type="button" data-rg="f" class="${r.g==='f'?'on':''}">${esc(t('dg_f'))}</button></div></div>
  <div class="g2"><label class="f"><span>${esc(t('dg_f_b'))}</span><input type="text" inputmode="decimal" data-rf="b" data-date="1" value="${esc(r.b)}" placeholder="15.03.1990 ${esc(t('dg_or'))} 2024" maxlength="12" autocomplete="off"></label>
  <label class="f"><span>${esc(t('dg_f_dy'))}</span><input type="text" inputmode="numeric" data-rf="dy" value="${esc(r.dy)}" placeholder="${esc(t('dg_alive'))}" maxlength="4"></label></div>
  <label class="f"><span>${esc(t('dg_f_sp'))}</span><input type="text" data-rf="sp" value="${esc(r.sp)}" maxlength="80" autocomplete="off" placeholder="${esc(t('dg_spPh'))}"></label></div>`}
TF.RV.dergo=()=>{const g=TF.guard();if(g)return g;const d=st();const who=TF.LS.get('sender','');
  const tabs=[['fix','dg_t_fix'],['add','dg_t_add'],['msg','dg_t_msg']];
  let body='';
  if(d.k==='add'){const par=d.par&&P(d.par)?d.par:'';const kids=par?TF.kidsOf(par):[];const pp=par&&P(par);
    body=`<div class="card"><h3>${esc(t('dg_par'))} *</h3><p class="muted">${esc(t('dg_parT'))}</p>
      ${par?`<div class="dgsel">${TF.av(par,44)}<div><b>${esc(TF.fullName(pp))}</b><small class="muted">${esc(TF.childPhrase(par)||'')}</small></div><button class="btn line sm" id="dg_par">${esc(t('po_other'))}</button></div>
        <p class="muted" style="margin-top:10px">${kids.length?esc(t('dg_have',kids.length))+' '+kids.map(id=>esc(P(id).n)).join(', '):esc(t('dg_none'))}${pp.um||pp.uf?' · '+esc(TF.unnamedText(pp)):''}</p>`
        :`<button class="btn" id="dg_par">${ico('anetaret')}${esc(t('dg_parPick'))}</button>`}
      ${par?`<label class="f" style="margin-top:12px"><span>${esc(t(pp.g==='f'?'dg_othF':'dg_othM'))}</span><input type="text" id="dg_oth" value="${esc(d.oth||TF.spouseShort(pp)||'')}" maxlength="80" autocomplete="off"></label>`:''}</div>
      ${par?`<h3 class="dgh">${esc(t('dg_new'))}</h3>${d.rows.map((r,i)=>rowHTML(r,i,par)).join('')}<button class="btn soft" id="dg_row">${ico('plus')}${esc(t('dg_more'))}</button>`:''}`}
  if(d.k==='fix'){const p=d.fid&&P(d.fid);
    body=`<div class="card"><h3>${esc(t('dg_who'))} *</h3>${p?`<div class="dgsel">${TF.av(d.fid,44)}<div><b>${esc(TF.fullName(p))}</b><small class="muted">${esc(TF.childPhrase(d.fid)||'')}</small></div><button class="btn line sm" id="dg_fp">${esc(t('po_other'))}</button></div>${p.hid?`<p class="muted" style="margin:10px 0 6px">${esc(L5('Emri nuk duket, për mbrojtjen e fëmijës. Shkruaj këtu cilin fëmijë e ke fjalën.','Der Name ist zum Schutz des Kindes nicht sichtbar. Schreib bitte dazu, welches Kind du meinst.','The name is hidden to protect the child. Please write which child you mean.','Le nom est masqué pour protéger l’enfant. Écrivez de quel enfant il s’agit.','Il nome è nascosto per proteggere il minore. Scrivi di quale bambino si tratta.'))}</p><label class="f"><span>${esc(L5('Emri i fëmijës','Vorname des Kindes','Child’s first name','Prénom de l’enfant','Nome del bambino'))}</span><input type="text" id="dg_kidn" value="${esc(d.kidN||'')}" maxlength="40" autocomplete="off"></label><small class="muted">${esc(L5('Shkon vetëm në mesazhin për administratorin.','Geht nur in die Nachricht an Admin.','Only goes into the message to Admin.','Uniquement dans le message à Admin.','Va solo nel messaggio a Admin.'))}</small>`:''}`:`<button class="btn" id="dg_fp">${ico('anetaret')}${esc(t('dg_whoPick'))}</button>`}</div>
    ${p?`<div class="card"><h3>${esc(t('dg_what'))}</h3><p class="muted">${esc(t('dg_whatT'))}</p><div class="dgquick"><button type="button" class="chip" data-dq="rel">${esc(L5('Prindërit ose fëmijët nuk janë të saktë','Eltern oder Kinder stimmen nicht','Parents or children are wrong','Les parents ou les enfants sont inexacts','Genitori o figli non sono corretti'))}</button><button type="button" class="chip" data-dq="dup">${esc(L5('Personi është dy herë','Person ist doppelt','Person appears twice','La personne apparaît deux fois','La persona compare due volte'))}</button></div>${FX.map(([f,k])=>{const now=f==='b'?showB(cur(p,f)):f==='g'?(p.g==='m'?t('dg_m'):p.g==='f'?t('dg_f'):''):cur(p,f);const v=d.fix[f]!==undefined?d.fix[f]:'';
      if(f==='dec')return `<label class="ck" style="margin:-4px 0 8px"><input type="checkbox" data-ffc="dec"${d.fix.dec?' checked':''}${now?' disabled checked':''}>${esc(decL(p.g))}</label>`;
      return f==='g'?`<div class="f"><span>${esc(t(k))} <small class="muted">(${esc(now||'–')})</small></span><div class="seg dggender"><button type="button" data-fg="" class="${v===''?'on':''}">${esc(t('dg_keep'))}</button><button type="button" data-fg="m" class="${v==='m'?'on':''}">${esc(t('dg_m'))}</button><button type="button" data-fg="f" class="${v==='f'?'on':''}">${esc(t('dg_f'))}</button></div></div>`
      :`<label class="f"><span>${esc(t(k))} <small class="muted">· ${esc(t('dg_now'))}: ${esc(now||'–')}</small></span><input type="text" data-ff="${f}"${f==='b'?' data-date="1" inputmode="decimal" maxlength="12"':f==='dy'?' inputmode="numeric" maxlength="4"':' maxlength="80"'} value="${esc(v)}" autocomplete="off" placeholder="${esc(f==='b'?'15.03.1990 '+t('dg_or')+' 2024':t('dg_newV'))}"></label>`}).join('')}</div>`:''}`}
  if(d.k==='msg'){const p=d.mid&&P(d.mid);
    body=`<div class="card"><h3>${esc(t('dg_about'))}</h3>${p?`<div class="dgsel">${TF.av(d.mid,44)}<div><b>${esc(TF.fullName(p))}</b></div><button class="btn line sm" id="dg_mp">${esc(t('po_other'))}</button></div>`:`<button class="btn line" id="dg_mp">${ico('anetaret')}${esc(t('dg_aboutPick'))}</button>`}
      <label class="f" style="margin-top:12px"><span>${esc(t('dg_txt'))} *</span><textarea id="dg_txt" maxlength="1500" rows="5">${esc(d.txt)}</textarea></label></div>`}
  const head=`<div class="ph"><div><h1>${esc(t('nav_dergo'))}</h1><p class="muted" style="margin-top:8px;max-width:62ch">${esc(t('dg_intro'))}</p></div></div>`;
  if(!d.k)return head+`<div class="dgwrap"><h3 class="dgh">${esc(t('dg_q'))}</h3><div class="dgpick">${[['fix','edit'],['add','child'],['msg','dergo']].map(([k,i])=>`<button class="card dgopt" data-dk="${k}"><span class="dgoi">${ico(i)}</span><span><b>${esc(t('dg_o_'+k))}</b><small class="muted">${esc(t('dg_o_'+k+'T'))}</small></span></button>`).join('')}</div></div>`;
  return head+`
  <div class="dgwrap">
  ${S.dgRest?`<p class="dgdraft muted">${ico('edit')}<span>${esc(TF.L5('Formulari yt i filluar u ruajt dhe u hap përsëri.','Dein angefangenes Formular wurde gespeichert und ist wieder da.','Your unfinished form was kept and is back.','Votre formulaire inachevé a été conservé. Le voici.','Il modulo iniziato è stato conservato ed è di nuovo qui.'))}</span><button class="btn line sm" id="dg_clear">${esc(TF.L5('Fillo nga e para','Neu beginnen','Start over','Recommencer','Ricomincia'))}</button></p>`:''}
  <div class="seg scroll dgtabs" style="margin-bottom:14px">${tabs.map(([k,l])=>`<button data-dk="${k}" class="${d.k===k?'on':''}">${esc(t(l))}</button>`).join('')}</div>
  ${body}
  <div class="card"><label class="f"><span>${esc(t('dg_note'))}</span><textarea id="dg_note" maxlength="600" rows="2">${esc(d.note)}</textarea></label>
    <label class="f"><span>${esc(t('dg_sender'))} *</span><input type="text" id="dg_sender" value="${esc(who)}" maxlength="60" autocomplete="name" placeholder="${esc(t('dg_senderPh'))}"></label></div>
  <div class="dgsend"><button class="btn big" id="dg_go">${ico('dergo')}${esc(t('dg_wa'))}</button><button class="btn line" id="dg_copy">${esc(t('dg_copy'))}</button>${navigator.share&&window.top===window&&!window.TFAndroid?`<button class="btn line" id="dg_share">${esc(t('dg_share'))}</button>`:''}</div>
  <p class="muted" style="font-size:14px">${esc(waNum()?t('dg_toNum'):t('dg_toAny'))}</p></div>`};
function read(v){const d=st();const q=s=>v.querySelector(s);
  if(q('#dg_oth'))d.oth=q('#dg_oth').value;if(q('#dg_note'))d.note=q('#dg_note').value;if(q('#dg_txt'))d.txt=q('#dg_txt').value;if(q('#dg_kidn'))d.kidN=q('#dg_kidn').value;
  const sn=q('#dg_sender');if(sn)TF.LS.set('sender',sn.value.trim());
  v.querySelectorAll('[data-r]').forEach(el=>{const r=d.rows[+el.dataset.r];el.querySelectorAll('[data-rf]').forEach(i=>r[i.dataset.rf]=i.value)});
  v.querySelectorAll('[data-ff]').forEach(i=>{if(i.value.trim())d.fix[i.dataset.ff]=i.value.trim();else delete d.fix[i.dataset.ff]});
  v.querySelectorAll('[data-ffc]').forEach(i=>{if(i.checked&&!i.disabled)d.fix[i.dataset.ffc]='1';else delete d.fix[i.dataset.ffc]});keepDraft()}
/* Alle ausgefüllten Teile zusammen schicken: Korrektur, neue Personen und Nachricht, je mit eigenem Code */
const partHas=(d,k)=>k==='fix'?!!(d.fid&&Object.keys(d.fix||{}).length):k==='add'?!!(d.par&&(d.rows||[]).some(r=>String(r.n||'').trim()||String(r.b||'').trim()||String(r.sp||'').trim()||String(r.dy||'').trim())):k==='msg'?!!String(d.txt||'').trim():false;
const partN=(k,n)=>k==='fix'?L5(n===1?'1 korrigjim':n+' korrigjime',n===1?'1 Korrektur':n+' Korrekturen',n===1?'1 correction':n+' corrections',n===1?'1 correction':n+' corrections',n===1?'1 correzione':n+' correzioni'):k==='add'?L5(n===1?'1 person i ri':n+' persona të rinj',n===1?'1 neue Person':n+' neue Personen',n===1?'1 new person':n+' new people',n===1?'1 nouvelle personne':n+' nouvelles personnes',n===1?'1 nuova persona':n+' nuove persone'):L5('1 mesazh','1 Nachricht','1 message','1 message','1 messaggio');
function build(){const d=st();const k0=d.k;const ks=[k0,...['fix','add','msg'].filter(k=>k!==k0&&partHas(d,k))];
  const R=ks.map((k,i)=>{d.k=k;return {k,...build1(i===0)}});d.k=k0;if(R.length===1)return R[0];
  const err=[...new Set([].concat(...R.map((r,i)=>r.err.filter(e=>!i||e!==t('dg_e_who')).map(e=>i?t('dg_t_'+r.k)+': '+e:e))))];
  const cnt=r=>r.k==='fix'?Object.keys((r.o&&r.o.ch)||{}).length||1:r.k==='add'?((r.o&&r.o.ppl)||[]).length||1:1;
  const txt=[...R[0].head,...[].concat(...R.map((r,i)=>i?['',...r.lines]:r.lines)),...R[0].tail,'','Kodi për Claude (mos e ndrysho):',...R.map(r=>r.code)].join('\n');
  return {err,txt,hint:R[0].hint,sum:R.map(r=>partN(r.k,cnt(r))).join(' · ')}}
function build1(primary){const d=st();const who=TF.LS.get('sender','').trim();const err=[];if(!who)err.push(t('dg_e_who'));
  const note=primary?(d.note||'').trim():'';let noteUsed=false,hint='';
  const head=[`📋 TRUNGU FAMILJAR – PLOTËSIM`,`Nga: ${who||'?'} · ${today()}`];const o={v:1,k:d.k,from:who,d:new Date().toISOString().slice(0,10),ver:OFF?OFF.date:''};let lines=[];
  const asFix=(p,ch)=>{o.k='fix';o.id=p.id;o.idN=TF.fullName(p);o.ch=ch;lines=[`Lloji: Korrigjim`,`Personi: ${lbl(p.id)}`];
    Object.entries(ch).forEach(([f,[a,b]])=>{const L=t(FX.find(x=>x[0]===f)[1]);const sh=x=>f==='b'?showB(x):f==='g'?(x==='m'?'mashkull':x==='f'?'femër':x):f==='dec'?(x?'po':'jo'):x;lines.push(`${L}: ${sh(a)||'–'} → ${sh(b)}`)})};
  const asMsg=(p,tx)=>{o.k='msg';o.txt=tx;if(p){o.id=p.id;o.idN=TF.fullName(p)}lines=[`Lloji: Mesazh`];if(p)lines.push(`Personi: ${lbl(p.id)}`);lines.push(tx)};
  if(d.k==='add'){const par=d.par&&P(d.par);if(!par)err.push(t('dg_e_par'));
    /* der vorausgefüllte Nachname und eine leere Zeile zählen nicht als Eingabe */
    const preLn=par&&par.g!=='f'?norm(par.ln||''):'';const rows=d.rows.filter(r=>r.n.trim()||String(r.b||'').trim()||String(r.sp||'').trim()||String(r.dy||'').trim()||(String(r.ln||'').trim()&&norm(String(r.ln).trim())!==preLn));
    if(!rows.length){
      /* keine Kinder: dann zählt, was sonst geändert wurde – niemand muss Kinder angeben */
      if(par){const oth=(d.oth||'').trim(),was=cur(par,'sp'),sh=TF.spouseShort(par)||'';
        if(oth&&norm(oth)!==norm(was)&&norm(oth)!==norm(sh))asFix(par,{sp:[was,oth]});
        else if(note){asMsg(par,note);noteUsed=true}
        else{err.push(t('dg_e_rows'));hint=par.id}}}
    else{const ppl=[];rows.forEach((r,i)=>{if(!r.n.trim())err.push(t('dg_e_n',i+1));if(!r.g)err.push(t('dg_e_g',i+1));const b=parseB(r.b);if(b===null)err.push(t('dg_e_b',i+1));
        const dy=String(r.dy||'').trim();if(dy&&dyBad(dy,b))err.push(t('dg_e_dy',i+1));
        ppl.push({n:r.n.trim(),ln:(r.ln||'').trim(),g:r.g,b:b||'',sp:(r.sp||'').trim(),dy})});
      if(par){o.par=par.id;o.parN=TF.fullName(par);o.oth=(d.oth||'').trim();o.ppl=ppl;
        lines=[`Lloji: Persona të rinj`,`Prindi: ${lbl(par.id)}`];if(o.oth)lines.push(`${par.g==='f'?'Babai':'Nëna'}: ${o.oth}`);
        ppl.forEach((p,i)=>lines.push(`${i+1}. ${[p.n+(p.ln?' '+p.ln:''),p.g==='m'?'djalë':p.g==='f'?'vajzë':'',p.b?showB(p.b):'',p.sp?'bashkëshort/e: '+p.sp:'',p.dy?'† '+p.dy:''].filter(Boolean).join(' · ')}`))}}}
  if(d.k==='fix'){const p=d.fid&&P(d.fid);if(!p)err.push(t('dg_e_who2'));const ch={};
    if(p){Object.entries(d.fix).forEach(([f,v])=>{if(f==='b'){const b=parseB(v);if(b===null){err.push(t('dg_e_b2'));return}v=b}if(f==='dy'&&v&&dyBad(v,d.fix.b?parseB(d.fix.b):cur(p,'b'))){err.push(t('dg_e_dy2'));return}if(f==='dec'&&d.fix.dy)return;ch[f]=[cur(p,f),v]});
      if(Object.keys(ch).length)asFix(p,ch);else if(note){asMsg(p,note);noteUsed=true}else err.push(t('dg_e_fix'));
      if(p.hid&&String(d.kidN||'').trim()){o.kn=String(d.kidN).trim();lines.splice(2,0,`Emri i fëmijës: ${o.kn}`)}}}
  if(d.k==='msg'){const tx=(d.txt||'').trim();if(!tx)err.push(t('dg_e_txt'));asMsg(d.mid&&P(d.mid),tx)}
  if(note&&!noteUsed){o.note=note;lines.push(`Shënim: ${note}`)}
  const tail=OFF?[`Gjendja e aplikacionit: ${OFF.date}`]:[];
  const txt=[...head,...lines,...tail,'','Kodi për Claude (mos e ndrysho):','TF1:'+enc(o)].join('\n');
  return {err,txt,hint,head,lines,tail,code:'TF1:'+enc(o),o}}
function copyTxt(s){const done=()=>TF.toast(t('dg_copied'));if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(s).then(done,()=>fb());else fb();
  function fb(){const a=document.createElement('textarea');a.value=s;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(e){TF.toast(t('dg_copyFail'))}a.remove()}}
/* WhatsApp-Vorschau mit echtem Link (Browser, Android-App, geteilter Link) */
function waDialog(txt,onSent,sum){const u=`https://wa.me/${waNum()}?text=${encodeURIComponent(txt)}`;
  TF.dialog({title:t('dg_prev'),body:`${sum?`<p class="dgsum"><b>${esc(TF.L5('Në këtë mesazh: ','In dieser Nachricht: ','In this message: ','Dans ce message : ','In questo messaggio: ')+sum)}</b></p>`:''}<pre class="dgpre">${esc(txt)}</pre><a class="btn big dgwa" id="dg_wa_a" href="${esc(u)}" target="_blank" rel="noopener">${ico('dergo')}${esc(t('dg_wa'))}</a><p class="muted" style="font-size:14px;margin:8px 0 0">${esc(t('dg_waHint'))}</p>`,actions:[{label:t('cancel'),kind:'line'}],
    onMount:el=>{el.querySelector('#dg_wa_a').addEventListener('click',()=>{TF.closeDlg();if(onSent)onSent(u)})}})}
/* Für Geburtstag und andere kurze Meldungen: gleicher Aufbau und gleicher Code wie «Dërgo plotësim», damit der Admin sie einlesen kann */
TF.waSendCode=(o,lines,title,onSent)=>{const who=(o.from||TF.LS.get('sender','')||'').trim();const ob={v:1,from:who,d:new Date().toISOString().slice(0,10),ver:OFF?OFF.date:'',...o};
  const txt=[`📋 TRUNGU FAMILJAR – ${title||'PLOTËSIM'}`,`Nga: ${who||'?'} · ${today()}`,...lines,...(OFF?[`Gjendja e aplikacionit: ${OFF.date}`]:[]),'','Kodi për Claude (mos e ndrysho):','TF1:'+enc(ob)].join('\n');waDialog(txt,onSent)};
TF.waSendMulti=(parts,title,onSent)=>{const who=(TF.LS.get('sender','')||'').trim();const base={v:1,from:who,d:new Date().toISOString().slice(0,10),ver:OFF?OFF.date:''};
  const txt=[`📋 TRUNGU FAMILJAR – ${title||'PLOTËSIM'}`,`Nga: ${who||'?'} · ${today()}`,...[].concat(...parts.map((x,i)=>i?['',...x.lines]:x.lines)),...(OFF?[`Gjendja e aplikacionit: ${OFF.date}`]:[]),'','Kodi për Claude (mos e ndrysho):',...parts.map(x=>'TF1:'+enc({...base,...x.o}))].join('\n');
  const n=parts.reduce((s,x)=>s+(x.o.ch?Object.keys(x.o.ch).length:0)+(x.o.note||x.o.txt?1:0),0);waDialog(txt,onSent,parts.length>1||n>1?partN('fix',n):'')};
/* eine gemeldete Korrektur auf eine Person anwenden (auch für «Kontribute» in der Login-Version) */
function fixApply(was,f,b){const q={...was};if(f==='b'){q.bd=b.length===10?b:'';q.by=b.slice(0,4)}else if(f==='sp'){q.sp=b;q.spId='';if(b)q.cs='martuar'}
  else if(f==='dy'){q.dy=b;if(q.dd&&q.dd.slice(0,4)!==String(b))q.dd='';delete q.dec}else if(f==='dec'){if(!q.dy&&!q.dd)q.dec=true}else if(f==='nok'){q.nok=true;q.unk=false;q.um=0;q.uf=0}else if(f==='spx'){q.spx=1}else q[f]=b;return q}
TF.curVal=cur;TF.dyBad=dyBad;TF.fixApply=fixApply;TF.fixLabel=f=>{const x=FX.find(y=>y[0]===f);return t(x?x[1]:'dg_f_'+f)};
TF.parseDate=parseB;TF.lblP=lbl;TF.showDate=showB;
TF.RV.dergo_after=v=>{const d=st();
  v.querySelectorAll('[data-date]').forEach(dateField);
  v.querySelector('#dg_clear')?.addEventListener('click',()=>{dropDraft();S.dg=null;TF.renderView(false)});
  if(!v._dgL){v._dgL=1;v.addEventListener('input',()=>{if(S.view!=='dergo')return;clearTimeout(v._dgT);v._dgT=setTimeout(()=>{if(S.view==='dergo')read(v)},400)})}
  v.querySelectorAll('[data-dk]').forEach(b=>b.onclick=()=>{read(v);d.k=b.dataset.dk;TF.renderView(false)});
  v.querySelector('#dg_par')?.addEventListener('click',()=>{read(v);TF.pickPerson({title:t('dg_parPick'),onPick:id=>{if(!id)return;if(d.par!==id){const was=expLn();d.par=id;d.oth='';const now=expLn();(d.rows||[]).forEach(r=>{const l=String(r.ln||'').trim();if(!l||norm(l)===norm(was))r.ln=now})}TF.renderView(false)}})});
  v.querySelector('#dg_fp')?.addEventListener('click',()=>{read(v);TF.pickPerson({title:t('dg_whoPick'),onPick:id=>{if(!id)return;d.fid=id;d.fix={};TF.renderView(false)}})});
  v.querySelector('#dg_mp')?.addEventListener('click',()=>{read(v);TF.pickPerson({title:t('dg_aboutPick'),onPick:id=>{d.mid=id||'';TF.renderView(false)}})});
  v.querySelector('#dg_row')?.addEventListener('click',()=>{read(v);const pp=P(d.par);d.rows.push({n:'',ln:pp&&pp.g!=='f'?pp.ln||'':'',g:'',b:'',sp:'',dy:''});TF.renderView(false);setTimeout(()=>{const l=v.querySelectorAll('.dgrow');l[l.length-1]?.querySelector('input')?.focus()},50)});
  v.querySelectorAll('[data-rdel]').forEach(b=>b.onclick=()=>{read(v);d.rows.splice(+b.dataset.rdel,1);TF.renderView(false)});
  v.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{read(v);d.rows[+b.closest('[data-r]').dataset.r].g=b.dataset.rg;TF.renderView(false)});
  v.querySelectorAll('[data-dq]').forEach(b=>b.onclick=()=>{read(v);const p=d.fid&&P(d.fid);const nm=p?TF.fullName(p):'';
    const pre=b.dataset.dq==='rel'?L5(`Te ${nm} prindërit ose fëmijët nuk janë të saktë: `,`Bei ${nm} stimmen Eltern oder Kinder nicht: `,`For ${nm} the parents or children are wrong: `,`Pour ${nm}, les parents ou les enfants sont inexacts : `,`Per ${nm} genitori o figli non sono corretti: `):L5(`${nm} është dy herë në pemë, edhe si: `,`${nm} steht doppelt im Baum, auch als: `,`${nm} appears twice in the tree, also as: `,`${nm} figure deux fois dans l’arbre, aussi comme : `,`${nm} è due volte nell’albero, anche come: `);
    if(!(d.note||'').includes(pre.trim()))d.note=((d.note||'').trim()?d.note.trim()+'\n':'')+pre;TF.renderView(false);setTimeout(()=>{const n=document.querySelector('#dg_note');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length);n.scrollIntoView({block:'center',behavior:'smooth'})}},60)});
  v.querySelectorAll('[data-ffc]').forEach(i=>i.addEventListener('change',()=>{read(v);if(i.checked){const dy=v.querySelector('[data-ff="dy"]');if(dy)dy.value='';delete d.fix.dy}}));
  v.querySelectorAll('[data-fg]').forEach(b=>b.onclick=()=>{read(v);if(b.dataset.fg)d.fix.g=b.dataset.fg;else delete d.fix.g;TF.renderView(false)});
  /* Ehepartner heisst wie ein Mitglied: Hinweis, dass nichts verbunden wird */
  const spH=i=>{const lab=i.closest('label')||i.parentElement;let h=lab.querySelector('.dgsph');if(!h){h=document.createElement('small');h.className='dgsph';lab.appendChild(h)}
    const m=TF.spMatches?TF.spMatches(i.value,''):[];if(!m.length){h.hidden=true;h.textContent='';return}const q=m[0];const nm=TF.fullName(q)+(TF.epOf(q.id)&&P(TF.epOf(q.id))?', '+t('child_of',P(TF.epOf(q.id)).n):'');
    h.textContent=TF.L5(`Edhe në pemë ka: ${nm}. Nëse është dikush tjetër, mjafton emri. Nuk lidhet me të.`,`Im Baum gibt es auch: ${nm}. Ist es jemand anderes, reicht der Name. Er wird nicht verbunden.`,`The tree also has: ${nm}. If it is someone else, the name is enough. It will not be linked.`,`L’arbre contient aussi : ${nm}. Si c’est quelqu’un d’autre, le nom suffit. Il ne sera pas relié.`,`Nell’albero c’è anche: ${nm}. Se è un’altra persona, basta il nome. Non verrà collegato.`);h.hidden=false};
  v.querySelectorAll('[data-ff="sp"],[data-rf="sp"],#dg_oth').forEach(i=>{i.addEventListener('input',()=>spH(i));spH(i)});
  v.querySelectorAll('[data-rf="n"]').forEach(i=>i.addEventListener('input',()=>{const kids=d.par?TF.kidsOf(d.par).map(id=>P(id)):[];const n=i.value.trim();const dup=n&&kids.find(k=>norm(k.n)===norm(n));i.closest('[data-r]').querySelector('.dgdup').innerHTML=dupHTML(dup)}));
  const errs=r=>{const acts=[{label:t('close'),kind:r.hint?'line':''}];if(r.hint)acts.push({label:t('dg_toFix'),icon:'edit',fn:()=>{d.k='fix';d.fid=r.hint;d.fix={};TF.renderView(false);scrollTo(0,0);return true}});
    TF.dialog({title:t('dg_e_title'),body:`<ul class="dgerr">${r.err.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`,actions:acts})};
  const pre=(fn,copy)=>()=>{read(v);const r=build();if(r.err.length){errs(r);return}
    TF.dialog({title:t('dg_prev'),body:`${r.sum?`<p class="dgsum"><b>${esc(TF.L5('Në këtë mesazh: ','In dieser Nachricht: ','In this message: ','Dans ce message : ','In questo messaggio: ')+r.sum)}</b></p>`:''}<pre class="dgpre">${esc(r.txt)}</pre>`,actions:[{label:t('cancel'),kind:'line'},{label:copy?t('dg_copy'):t('dg_send'),icon:copy?'copy':'dergo',fn:()=>{fn(r.txt);return true}}]})};
  /* WhatsApp: ein echter Link, den man antippt – funktioniert im Browser, in der Android-App und im geteilten Link */
  if(!v.querySelector('#dg_go'))return;
  v.querySelector('#dg_go').onclick=()=>{read(v);const r=build();if(r.err.length){errs(r);return}waDialog(r.txt,()=>sent(r.txt),r.sum)};
  v.querySelector('#dg_copy').onclick=pre(txt=>{copyTxt(txt);sent(txt,true)},true);
  v.querySelector('#dg_share')?.addEventListener('click',pre(txt=>{navigator.share({text:txt}).then(()=>sent(txt),()=>{})}));
  /* Nach dem Senden: Formular leeren; falls WhatsApp nicht geklappt hat, «nochmals senden» */
  function sent(txt,copied){S.dg=null;dropDraft();TF.renderView(false);const u=`https://wa.me/${waNum()}?text=${encodeURIComponent(txt)}`;
    /* Nach dem Kopieren nicht danken: zuerst muss der Text noch in WhatsApp geschickt werden */
    if(copied){setTimeout(()=>TF.dialog({title:TF.L5('Teksti u kopjua','Text ist kopiert','Text is copied','Texte copié','Testo copiato'),body:`<p><b>${esc(TF.L5('Ende nuk është dërguar.','Noch nicht geschickt.','Not sent yet.','Pas encore envoyé.','Non ancora inviato.'))}</b> ${esc(TF.L5('Tani hap WhatsApp me butonin poshtë, ngjite tekstin dhe dërgoje.','Jetzt mit dem Knopf unten WhatsApp öffnen, den Text einfügen und abschicken.','Now open WhatsApp with the button below, paste the text and send it.','Ouvrez maintenant WhatsApp avec le bouton ci-dessous, collez le texte et envoyez-le.','Ora apri WhatsApp con il pulsante qui sotto, incolla il testo e invialo.'))}</p><a class="btn big dgwa" href="https://wa.me/${esc(waNum())}" target="_blank" rel="noopener">${ico('dergo')}${esc(TF.L5('Hap WhatsApp','WhatsApp öffnen','Open WhatsApp','Ouvrir WhatsApp','Apri WhatsApp'))}</a><button class="btn line dgagain" id="dg_again_c">${ico('copy')}${esc(TF.L5('Kopjo përsëri','Nochmals kopieren','Copy again','Copier à nouveau','Copia di nuovo'))}</button>`,
      actions:[{label:t('dg_again'),kind:'line',fn:()=>{S.dg=null;TF.renderView(false);return true}},{label:t('close')}],onMount:el=>{el.querySelector('#dg_again_c')?.addEventListener('click',()=>copyTxt(txt))}}),300);return}
    setTimeout(()=>{TF.dialog({title:t('dg_thanks'),body:`<p>${esc(t('dg_thanksT'))}</p><p class="muted" style="font-size:14px;margin:12px 0 0">${esc(TF.L5('Nuk u hap WhatsApp ose nuk u dërgua?','WhatsApp nicht aufgegangen oder nicht gesendet?','WhatsApp did not open or the message was not sent?','WhatsApp ne s\'est pas ouvert ou le message n\'est pas parti ?','WhatsApp non si è aperto o il messaggio non è partito?'))}</p>${copied?`<button class="btn line dgagain" id="dg_again_c">${ico('copy')}${esc(TF.L5('Kopjo përsëri','Nochmals kopieren','Copy again','Copier à nouveau','Copia di nuovo'))}</button>`:`<a class="btn line dgagain" href="${esc(u)}" target="_blank" rel="noopener">${ico('dergo')}${esc(TF.L5('Dërgo përsëri','Nochmals senden','Send again','Renvoyer','Invia di nuovo'))}</a>`}`,
      actions:[{label:t('dg_again'),kind:'line',fn:()=>{S.dg=null;TF.renderView(false);return true}},{label:t('close')}],onMount:el=>{el.querySelector('#dg_again_c')?.addEventListener('click',()=>copyTxt(txt))}})},copied?300:900)}};
/* Einstieg aus dem Profil und von der Startseite */
const askKeep=go=>{const cur0=S.dg||(TF.LS.get(DK,null)||{}).d;if(cur0&&hasInput(cur0)){TF.dialog({title:TF.L5('Ke filluar diçka','Du hast schon etwas angefangen','You have already started something','Vous avez déjà commencé quelque chose','Hai già iniziato qualcosa'),body:`<p>${esc(TF.L5('Ajo që ke shkruar mbetet, nëse vazhdon. Me «Fillo nga e para» fshihet.','Was du eingetragen hast, bleibt, wenn du weitermachst. Mit «Neu anfangen» wird es gelöscht.','What you entered stays if you continue. «Start over» deletes it.','Ce que vous avez saisi reste si vous continuez. « Recommencer » l’efface.','Ciò che hai inserito resta se continui. «Ricomincia» lo cancella.'))}</p>`,
    actions:[{label:TF.L5('Fillo nga e para','Neu anfangen','Start over','Recommencer','Ricomincia'),kind:'line',fn:()=>{dropDraft();S.dg=null;go(true);return true}},{label:TF.L5('Vazhdo','Weitermachen','Continue','Continuer','Continua'),fn:()=>{go(false);return true}}]})}else{dropDraft();S.dg=null;go(true)}};
TF.sendFix=id=>askKeep(()=>{const d=st();d.k='fix';if(!Object.keys(d.fix||{}).length||d.fid===id){if(d.fid!==id)d.fix={};d.fid=id}TF.go('dergo')});
TF.sendKid=id=>askKeep(()=>{const d=st();d.k='add';if(!partHas({...d,par:d.par||'x'},'add')){d.par=id;const p=P(id);if(d.rows[0])d.rows[0].ln=p&&p.g!=='f'?p.ln||'':''}TF.go('dergo')});
const _ball=TF.RV.ballina;TF.RV.ballina=()=>{const h=_ball();if(!OFF||typeof h!=='string'||!S.P.size)return h;
  /* «Mungon dikush?» gleich nach den Zahlen, nicht ganz am Schluss */
  const cta=`<section class="sec dgcta-sec"><div class="card dgcta"><div><h3>${esc(t('dg_ctaT'))}</h3><p class="muted">${esc(t('dg_ctaX'))}</p></div><button class="btn" data-go="dergo">${ico('dergo')}${esc(t('dg_cta'))}</button></div></section>`;
  const i=h.indexOf('<!--after-kpis-->');return i>=0?h.slice(0,i)+cta+h.slice(i):h+cta};

/* ---------- Import für den Admin ---------- */
let IMP=null,IMP_RES=null,IMP_TX='';
document.addEventListener('input',e=>{if(e.target&&e.target.id==='im_tx')IMP_TX=e.target.value});
const sameV=(f,a,b)=>{a=String(a||'');b=String(b||'');if(f==='b'&&a.length===4&&b.startsWith(a))return true;return norm(a).trim()===norm(b).trim()};
/* ältere Eindrücke ohne Code: an der Überschrift «PËRSHTYPJE» erkennen */
function oldFb(txt){const out=[];String(txt||'').split(/📋\s*TRUNGU FAMILJAR\s*[–-]\s*/).forEach(seg=>{if(!/^PËRSHTYPJE\b/.test(seg)||/TF1:/.test(seg))return;const L=seg.split('\n').map(x=>x.trim());const si=L.findIndex(x=>/^[★☆]{5}$/.test(x));if(si<0)return;
  const stars=(L[si].match(/★/g)||[]).length;let rest=L.slice(si+1);let from='';const wi=rest.findIndex(x=>/^—\s+/.test(x));if(wi>=0){from=rest[wi].replace(/^—\s+/,'');rest=rest.slice(0,wi)}const tx=rest.join('\n').trim();if(tx)out.push({v:1,k:'fb',stars,txt:tx,from,d:''})});return out}
function analyse(txt){const items=[],seen=new Set();[...codes(txt),...oldFb(txt)].forEach((c,ci)=>{
  if(c.err||c.v!==1){items.push({ci,kind:'err'});return}
  if(c.k==='fb'){const k='fb|'+(+c.stars||0)+'|'+norm(c.txt||'');const fl=window.TF_K?window.TF_K().fb||[]:[];const sameT=f=>(+f.stars||0)===(+c.stars||0)&&norm(f.text||'')===norm(c.txt||'');
    /* gleicher Eindruck von der gleichen Person, jetzt mit Erlaubnis: nur die Erlaubnis beim alten nachtragen */
    const old=fl.find(f=>sameT(f)&&norm(String(f.who||'')).trim()===norm(String(c.from||'')).trim());const upd=old&&c.ok&&!old.ok?old.id:'';
    const have=fl.some(sameT);const again=seen.has(k)||(have&&!upd);seen.add(k);
    items.push({ci,kind:'fb',c,again,have,upd,on:!again,key:ci+'_fb'});return}
  if(c.k==='add'){let par=c.par&&P(c.par)?c.par:'';if(!par&&c.parN){const m=[...S.P.values()].filter(p=>norm(TF.fullName(p))===norm(c.parN));if(m.length===1)par=m[0].id}
    /* gemeldete Mutter oder gemeldeter Vater: beim Elternteil zeigen, nicht von selbst eintragen */
    {const pp0=par&&P(par);const oth=String(c.oth||'').trim();if(pp0&&oth){const nn=x=>norm(String(x||'').replace(/\s*[-–]\s*/g,'-')).trim();const spNow=TF.spouseOf(pp0)||'';const f1=x=>nn(x).split(/\s+/)[0];
      if(!spNow)items.push({ci,kind:'oth',c,par,oth,isNew:true,on:false,key:ci+'_oth'});else if(f1(oth)!==f1(spNow)&&nn(oth)!==nn(spNow))items.push({ci,kind:'oth',c,par,oth,spNow,isNew:false,on:false,key:ci+'_oth'})}}
    (c.ppl||[]).forEach((p,i)=>{const kids=par?TF.kidsOf(par).map(id=>P(id)):[];const dup=kids.find(k=>norm(k.n)===norm(p.n));
      const k=(par||c.parN)+'|'+norm(p.n);const again=seen.has(k);seen.add(k);
      const pp=par&&P(par);const lnBad=!!(pp&&pp.g!=='f'&&p.ln&&pp.ln&&norm(p.ln)!==norm(pp.ln));const dyB=dyBad(p.dy,p.b);
      items.push({ci,kind:'add',c,p,par,dup:dup?dup.id:'',again,lnBad,lnP:pp?pp.ln:'',dyB,on:!!par&&!dup&&!again&&!dyB,key:ci+'_a'+i})})}
  else if(c.k==='fix'){const p=c.id&&P(c.id);Object.entries(c.ch||{}).forEach(([f,[a,b]])=>{const now=p?cur(p,f):'';const k=c.id+'|'+f+'|'+norm(b);const again=seen.has(k);seen.add(k);
    const same=!!p&&sameV(f,b,now)&&String(now).length>=String(b).length;const ddOld=!!p&&f==='dy'&&p.dd&&p.dd.slice(0,4)!==String(b)?p.dd:'';const chB=c.ch&&c.ch.b?String((Array.isArray(c.ch.b)?c.ch.b[1]:c.ch.b)||''):'';const chD=c.ch&&c.ch.dy?String((Array.isArray(c.ch.dy)?c.ch.dy[1]:c.ch.dy)||''):'';
    const dyB=!!p&&((f==='dy'&&dyBad(b,chB||cur(p,'b')))||(f==='b'&&(chD||cur(p,'dy'))&&dyBad(chD||cur(p,'dy'),b)));items.push({ci,kind:'fix',c,f,a,b,now,ddOld,dyB,changed:!!p&&!sameV(f,a,now),miss:!p,again,on:!!p&&!same&&!again&&!dyB,same,key:ci+'_f'+f})})}
  else items.push({ci,kind:'msg',c,key:ci+'_m'});
  if(c.note&&c.k==='msg'&&items.length&&items[items.length-1].ci===ci&&items[items.length-1].kind==='msg'){const it=items[items.length-1];it.c={...it.c,txt:(it.c.txt||'')+'\n'+L5('Shënim: ','Bemerkung: ','Remark: ','Remarque : ','Nota: ')+c.note}}
  if(c.note&&c.k!=='msg')items.push({ci,kind:'msg',c:{...c,txt:c.note},key:ci+'_n'})});return items}
TF.RV.importo=()=>{const g=TF.guard();if(g)return g;
  if(!S.canWrite)return `<div class="ph"><h1>${esc(t('nav_importo'))}</h1></div><div class="empty"><h3>${esc(t('im_admin'))}</h3></div>`;
  const it=IMP?IMP.items:[];const fieldL=f=>{const x=FX.find(y=>y[0]===f);return t(x?x[1]:'dg_f_'+f)};const sh=(f,x)=>f==='b'?showB(x):f==='g'?(x==='m'?t('dg_m'):x==='f'?t('dg_f'):x):f==='dec'?(x?L5('po','ja','yes','oui','sì'):L5('jo','nein','no','non','no')):x;
  const grp=[...new Set(it.map(i=>i.ci))];
  const R=IMP_RES;
  return `<div class="ph"><div><h1>${esc(t('nav_importo'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(t('im_intro'))}</p></div></div>
  ${R?`<div class="card imres ${R.fail?'bad':''}" id="im_res"><h3>${esc(R.fail?L5(`U ruajtën ${R.done} nga ${R.total}`,`${R.done} von ${R.total} gespeichert`,`${R.done} of ${R.total} saved`,`${R.done} sur ${R.total} enregistrés`,`${R.done} di ${R.total} salvati`):!R.nA&&!R.nF&&(R.nM||R.nB)?(R.nM?L5(R.nM===1?'Mesazhi u ruajt':'Mesazhet u ruajtën',R.nM===1?'Nachricht gespeichert':'Nachrichten gespeichert',R.nM===1?'Message saved':'Messages saved',R.nM===1?'Message enregistré':'Messages enregistrés',R.nM===1?'Messaggio salvato':'Messaggi salvati'):L5('Përshtypja u ruajt','Eindruck gespeichert','Feedback saved','Avis enregistré','Parere salvato')):L5('U shtua në pemë','In den Baum übernommen','Added to the tree','Ajouté à l’arbre','Aggiunto all’albero'))}</h3>
    <p>${esc(imDone(R))}</p>
    ${R.fail?`<p class="dgwarn">${esc(L5('Pjesa që nuk u ruajt është ende më poshtë dhe e zgjedhur.','Was nicht gespeichert wurde, steht unten noch und ist ausgewählt.','What was not saved is still below and selected.','Ce qui n’a pas été enregistré est encore ci-dessous et sélectionné.','Ciò che non è stato salvato è ancora qui sotto e selezionato.'))}</p>`:''}
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">${R.fail?`<button class="btn" id="im_retry">${ico('refresh')}${esc(L5('Provo përsëri pjesën tjetër','Rest nochmals versuchen','Try the rest again','Réessayer le reste','Riprova il resto'))}</button>`:''}${R.nM&&S.db?`<button class="btn line" data-go="kontribute">${ico('kontribute')}${esc(t('nav_kontribute'))}</button>`:''}${R.thanks?`<a class="btn wa" href="${esc(R.thanks)}" target="_blank" rel="noopener">${ico('dergo')}${esc(L5('Thuaj faleminderit','Danke sagen','Say thank you','Dire merci','Ringrazia'))}</a>`:''}${R.undo&&!R.fail?`<button class="btn line" id="im_undo">${esc(t('undo'))}</button>`:''}<button class="btn line" id="im_ok">${esc(L5('Mbyll','Schliessen','Close','Fermer','Chiudi'))}</button></div></div>`:''}
  <div class="card"><label class="f"><span>${esc(t('im_paste'))}</span><textarea id="im_tx" rows="6" placeholder="📋 TRUNGU FAMILJAR – PLOTËSIM …">${esc(IMP?IMP.txt:IMP_TX)}</textarea></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="im_read">${ico('importo')}${esc(t('im_read'))}</button>${IMP||IMP_TX?`<button class="btn line" id="im_clear">${esc(t('im_clear'))}</button>`:''}</div></div>
  ${IMP&&!it.length?`<div class="empty"><h3>${esc(t('im_none'))}</h3></div>`:''}
  ${grp.map(ci=>{const its=it.filter(i=>i.ci===ci);const c=its[0].c||{};return `<div class="card imc"><div class="imh"><b>${esc(c.from||'?')}</b><small class="muted">${esc(c.d||'')}${c.ver?' · '+esc(t('im_ver',c.ver)):''}</small></div>
    ${its.map(i=>{if(i.kind==='err')return `<p class="dgwarn">${esc(t('im_bad'))}</p>`;
      if(i.kind==='msg')return `<div class="imr"><span class="badge ink">${esc(t('dg_t_msg'))}</span><p style="white-space:pre-wrap;margin:6px 0">${esc(i.c.txt||'')}</p>${i.c.id&&P(i.c.id)?`<button class="btn line sm" data-open="${esc(i.c.id)}">${esc(TF.fullName(P(i.c.id)))}</button>`:''}<p class="muted" style="font-size:13px">${esc(S.db?L5('Ruhet te «Kontribute» si e hapur, derisa ta shënosh të kryer.','Wird unter «Beiträge» als offen gespeichert, bis du es abhakst.','Saved under «Contributions» as open until you tick it off.','Enregistré sous « Contributions » comme ouvert jusqu’à ce que vous le cochiez.','Salvato in «Contributi» come aperto finché non lo spunti.'):t('im_manual'))}</p></div>`;
      if(i.kind==='oth'){const pp=P(i.par);const role=pp.g==='f'?L5('burrë','Ehemann','husband','mari','marito'):L5('grua','Ehefrau','wife','épouse','moglie');
        return i.isNew?`<label class="imr ck"><input type="checkbox" data-ik="${esc(i.key)}" ${i.on?'checked':''}><span><span class="iml">${esc(L5(`Shëno ${i.oth} edhe te ${pp.n} si ${role}`,`${i.oth} auch bei ${pp.n} als ${role} eintragen`,`Also enter ${i.oth} for ${pp.n} as ${role}`,`Inscrire aussi ${i.oth} chez ${pp.n} comme ${role}`,`Inserisci ${i.oth} anche per ${pp.n} come ${role}`))}</span><small class="muted">${esc(L5('Nuk vendoset vetë.','Wird nicht von selbst gesetzt.','Not set automatically.','Pas défini automatiquement.','Non impostato da solo.'))}</small></span></label>`
          :`<p class="dgwarn">${esc(L5(`Te ${pp.n} shkruan ${i.spNow}, në mesazh ${i.oth}. A është e saktë e dhëna e re?`,`Bei ${pp.n} steht ${i.spNow}, in der Nachricht ${i.oth}. Stimmt die neue Angabe?`,`${pp.n} has ${i.spNow}, the message says ${i.oth}. Is the new detail correct?`,`Chez ${pp.n} figure ${i.spNow}, le message dit ${i.oth}. La nouvelle donnée est-elle correcte ?`,`Per ${pp.n} c’è ${i.spNow}, il messaggio dice ${i.oth}. Il nuovo dato è corretto?`))}</p>`}
      if(i.kind==='fb')return `<label class="imr ck"><input type="checkbox" data-ik="${esc(i.key)}" ${i.on?'checked':''}><span><span class="badge ink">${esc(L5('Përshtypje','Eindruck','Feedback','Avis','Parere'))}</span> <b class="fbst">${'★'.repeat(+i.c.stars||0)}${'☆'.repeat(5-(+i.c.stars||0))}</b><span class="iml" style="white-space:pre-wrap;display:block;margin-top:4px">${esc(i.c.txt||'')}</span><small class="${i.c.ok?'muted':'dgwarn'}">${esc(i.upd?L5('E re: mund të tregohet. Shtohet te përshtypja e ruajtur, tregohet vetëm kur prek «Trego».','Neu: darf gezeigt werden. Wird beim gespeicherten Eindruck nachgetragen, gezeigt erst nach «Zeigen».','New: may be shown. Added to the saved feedback, shown only after «Show».','Nouveau : peut être affiché. Ajouté à l’avis enregistré, affiché seulement après « Afficher ».','Nuovo: può essere mostrato. Aggiunto al parere salvato, mostrato solo dopo «Mostra».'):i.c.ok?L5('Me leje për t’u treguar','Mit Erlaubnis zum Zeigen','With permission to show','Avec accord pour l’afficher','Con permesso di mostrarlo'):L5('Pa leje për t’u treguar','Ohne Erlaubnis zum Zeigen','No permission to show','Sans accord pour l’afficher','Senza permesso di mostrarlo'))}</small>${i.again?`<small class="dgwarn">${esc(i.have?L5('Kjo përshtypje është ruajtur tashmë.','Dieser Eindruck ist schon gespeichert.','This feedback is already saved.','Cet avis est déjà enregistré.','Questo parere è già salvato.'):t('im_again'))}</small>`:''}</span></label>`;
      if(i.kind==='add'){const p=i.p;return `<label class="imr ck"><input type="checkbox" data-ik="${esc(i.key)}" ${i.on?'checked':''} ${i.par?'':'disabled'}><span><span class="iml"><b>${esc(p.n+(p.ln?' '+p.ln:''))}</b> · ${esc(p.g==='m'?t('dg_m'):t('dg_f'))}${p.b?' · '+esc(showB(p.b)):''}${p.sp?' · ⚭ '+esc(p.sp):''}${p.dy?' · † '+esc(p.dy):''}${i.c.oth&&P(i.par)?' · '+esc((P(i.par).g==='f'?L5('Babai','Vater','Father','Père','Padre'):L5('Nëna','Mutter','Mother','Mère','Madre'))+': '+i.c.oth):''}</span>
        <small class="muted">${i.par?esc(t('im_under',TF.fullName(P(i.par)))):esc(t('im_noPar',i.c.parN||'?'))}</small>${i.dup?`<small class="dgwarn">${esc(t('im_dup',TF.fullName(P(i.dup))))}</small>`:i.again?`<small class="dgwarn">${esc(t('im_again'))}</small>`:''}${i.lnBad?`<small class="dgwarn">${esc(L5(`Mbiemri nuk përputhet me babain (${i.lnP}). Kontrolloje para se ta shtosh.`,`Der Nachname passt nicht zum Vater (${i.lnP}). Bitte vor dem Übernehmen prüfen.`,`The surname does not match the father (${i.lnP}). Please check before adding.`,`Le nom ne correspond pas à celui du père (${i.lnP}). Vérifiez avant d’ajouter.`,`Il cognome non corrisponde a quello del padre (${i.lnP}). Controlla prima di aggiungere.`))}</small>`:''}${i.dyB?`<small class="dgwarn">${esc(L5('Viti i vdekjes nuk është i mundur (para lindjes ose në të ardhmen).','Das Todesjahr ist nicht möglich (vor der Geburt oder in der Zukunft).','The year of death is not possible (before birth or in the future).','L’année de décès est impossible (avant la naissance ou dans le futur).','L’anno di morte non è possibile (prima della nascita o nel futuro).'))}</small>`:''}</span></label>`}
      if(i.kind==='fix'){const fp=i.c.id&&P(i.c.id);const fpN=fp?TF.fullName(fp)+(TF.parentName(fp.id)?' · '+t('child_of',TF.parentName(fp.id)):'')+(fp.by?' · '+fp.by:''):(i.c.idN||'?');const knBad=fp&&i.c.kn&&norm(i.c.kn).trim()!==norm(fp.n).trim();
        return `${i.c.kn&&i===it.find(x=>x.ci===i.ci&&x.kind==='fix')?`<p class="muted" style="margin:6px 0">${esc(L5('Emri i shkruar i fëmijës: ','Geschriebener Vorname des Kindes: ','Child’s first name as written: ','Prénom écrit de l’enfant : ','Nome scritto del bambino: '))}<b>${esc(i.c.kn)}</b>${knBad?` <span class="dgwarn">${esc(L5(`Nuk përputhet me ${fp.n}. Kontrollo para se ta marrësh.`,`Passt nicht zu ${fp.n}. Bitte vor dem Übernehmen prüfen.`,`Does not match ${fp.n}. Please check before accepting.`,`Ne correspond pas à ${fp.n}. Vérifiez avant d’accepter.`,`Non corrisponde a ${fp.n}. Controlla prima di accettare.`))}</span>`:''}${fp?` <button class="btn line sm" data-open="${esc(fp.id)}">${esc(L5('Profili','Profil','Profile','Profil','Profilo'))}</button>`:''}</p>`:''}<label class="imr ck"><input type="checkbox" data-ik="${esc(i.key)}" ${i.on?'checked':''} ${i.miss?'disabled':''}><span><span class="iml"><b>${esc(fpN)}</b> · ${esc(fieldL(i.f))}: ${esc(sh(i.f,i.now)||'–')} → <b>${esc(sh(i.f,i.b))}</b></span>
        ${i.dyB?`<small class="dgwarn">${esc(L5('Viti i vdekjes nuk është i mundur (para lindjes ose në të ardhmen).','Das Todesjahr ist nicht möglich (vor der Geburt oder in der Zukunft).','The year of death is not possible (before birth or in the future).','L’année de décès est impossible (avant la naissance ou dans le futur).','L’anno di morte non è possibile (prima della nascita o nel futuro).'))}</small>`:''}${i.ddOld?`<small class="dgwarn">${esc(L5(`Data e saktë ${showB(i.ddOld)} do të zëvendësohet.`,`Das genaue Datum ${showB(i.ddOld)} wird ersetzt.`,`The exact date ${showB(i.ddOld)} will be replaced.`,`La date exacte ${showB(i.ddOld)} sera remplacée.`,`La data esatta ${showB(i.ddOld)} sarà sostituita.`))}</small>`:''}${i.miss?`<small class="dgwarn">${esc(t('im_miss'))}</small>`:i.again?`<small class="dgwarn">${esc(t('im_again'))}</small>`:i.same?`<small class="muted">${esc(t('im_same'))}</small>`:i.changed?`<small class="dgwarn">${esc(t('im_changed',sh(i.f,i.a)||'–'))}</small>`:''}</span></label>`}}).join('')}</div>`}).join('')}
  ${it.some(i=>i.kind==='add'||i.kind==='fix'||i.kind==='fb'||(i.kind==='msg'&&!i.saved&&S.db))?`<div class="dgsend"><button class="btn big" id="im_go">${ico('plus')}${esc(it.some(i=>i.kind==='add'||i.kind==='fix'||i.kind==='fb')?t('im_apply'):L5('Ruaje mesazhin','Nachricht speichern','Save message','Enregistrer le message','Salva il messaggio'))}</button></div>`:''}`};
TF.RV.importo_after=v=>{
  v.querySelector('#im_read')?.addEventListener('click',()=>{const txt=v.querySelector('#im_tx').value;IMP={txt,items:analyse(txt)};TF.renderView(false)});
  v.querySelector('#im_clear')?.addEventListener('click',()=>{IMP=null;IMP_TX='';TF.renderView(false)});
  v.querySelectorAll('[data-ik]').forEach(c=>c.onchange=()=>{const i=IMP.items.find(x=>x.key===c.dataset.ik);if(i)i.on=c.checked});
  v.querySelector('#im_go')?.addEventListener('click',apply);v.querySelector('#im_retry')?.addEventListener('click',apply);
  v.querySelector('#im_ok')?.addEventListener('click',()=>{IMP_RES=null;TF.renderView(false)});
  v.querySelector('#im_undo')?.addEventListener('click',async()=>{const u=IMP_RES&&IMP_RES.undo;IMP_RES=null;if(u)await u();else TF.renderView(false)});
  if(IMP_RES&&IMP_RES.scroll){IMP_RES.scroll=0;setTimeout(()=>v.querySelector('#im_res')?.scrollIntoView({behavior:'smooth',block:'start'}),60)}};
/* Ergebnis mit Einzahl bei 1, nur was wirklich dabei war */
function imDone(R){const q=(n,a)=>n===1?a[0]:a[1].replace('{n}',n);const out=[];
  if(R.nA)out.push(q(R.nA,L5(['1 i ri','{n} të rinj'],['1 neue Person','{n} neue Personen'],['1 new person','{n} new people'],['1 nouvelle personne','{n} nouvelles personnes'],['1 nuova persona','{n} nuove persone'])));
  if(R.nF)out.push(q(R.nF,L5(['1 korrigjim','{n} korrigjime'],['1 Korrektur','{n} Korrekturen'],['1 correction','{n} corrections'],['1 correction','{n} corrections'],['1 correzione','{n} correzioni'])));
  if(R.nOk)out.push(q(R.nOk,L5(['Leja u shtua','Leja u shtua te {n}'],['Erlaubnis nachgetragen','Erlaubnis bei {n} nachgetragen'],['Permission added','Permission added for {n}'],['Autorisation ajoutée','Autorisation ajoutée pour {n}'],['Permesso aggiunto','Permesso aggiunto per {n}'])));
  if(R.nB)out.push(q(R.nB,L5(['1 përshtypje','{n} përshtypje'],['1 Eindruck','{n} Eindrücke'],['1 feedback','{n} feedback'],['1 avis','{n} avis'],['1 parere','{n} pareri'])));
  if(R.nM)out.push(q(R.nM,L5(['1 mesazh te «Kontribute»','{n} mesazhe te «Kontribute»'],['1 Nachricht unter «Beiträge»','{n} Nachrichten unter «Beiträge»'],['1 message under «Contributions»','{n} messages under «Contributions»'],['1 message sous « Contributions »','{n} messages sous « Contributions »'],['1 messaggio in «Contributi»','{n} messaggi in «Contributi»'])));
  return out.join(' · ')||L5('Asgjë e re','Nichts Neues','Nothing new','Rien de nouveau','Niente di nuovo')}
async function apply(){if(!IMP)return;const sel=IMP.items.filter(i=>i.on&&(i.kind==='add'||i.kind==='fix'||i.kind==='fb'||i.kind==='oth'));const msgs=IMP.items.filter(i=>i.kind==='msg'&&!i.saved);if(!sel.length&&!msgs.length){TF.toast(t('im_nothing'));return}
  const btn=document.querySelector('#im_go');if(btn)btn.disabled=true;
  const before=new Map(),created=[],nextO=new Map();let nA=0,nF=0,nM=0,nOk=0;const now=Date.now();const failed=new Set();const newNames=[];
  const keep=id=>{if(!before.has(id))before.set(id,{...P(id)})};
  // Ergänzungen: Reihenfolge hinten anhängen, namenlose Kinder abzählen
  for(const i of sel.filter(x=>x.kind==='add')){const par=P(i.par);if(!par)continue;const p=i.p;
    if(!nextO.has(par.id))nextO.set(par.id,TF.kidsOf(par.id).map(id=>P(id)).reduce((m,k)=>Math.max(m,+k.o||0),0)+1);const o=nextO.get(par.id);nextO.set(par.id,o+1);
    const oth=i.c.oth||TF.spouseShort(par)||'';
    const ln=p.ln||(par.g==='f'?(oth.trim().split(/\s+/).length>1?oth.trim().split(/\s+/).pop():''):par.ln||'');
    const doc={id:'p'+now.toString(36)+Math.random().toString(36).slice(2,7),n:p.n,ln,g:p.g,p:par.id,o,
      bd:p.b&&p.b.length===10?p.b:'',by:p.b?p.b.slice(0,4):'',dy:p.dy||'',sp:p.sp||'',cs:p.sp?'martuar':'',
      mt:par.g==='f'?TF.fullName(par):oth,ft:par.g==='f'?oth:'',src:'plotesim:'+(i.c.from||'')+':'+(i.c.d||''),c:now,t:now,um:0,uf:0,unk:false,nok:false};
    if(await TF.put(doc,true)){created.push(doc.id);nA++;i.on=false;i.done=true;newNames.push(p.n)}else{failed.add(i.key);continue}
    const cnt=p.g==='f'?'uf':'um';const pr=P(par.id);if(pr&&(+pr[cnt]||0)>0){const was={...pr};if(await TF.put({...pr,[cnt]:(+pr[cnt])-1},true)&&!before.has(pr.id))before.set(pr.id,was)}}
  for(const i of sel.filter(x=>x.kind==='oth'&&x.isNew)){const p=P(i.par);if(!p||TF.spouseOf(p))continue;const was={...p};if(await TF.put({...was,sp:i.oth,spId:'',cs:was.cs||'martuar'},true)){if(!before.has(p.id))before.set(p.id,was);i.on=false;i.done=true}else failed.add(i.key)}
  for(const i of sel.filter(x=>x.kind==='fix')){const p=P(i.c.id);if(!p)continue;const was={...P(p.id)};const q=fixApply(was,i.f,i.b);const oldFull=TF.fullName(was);
    if(!(await TF.put(q,true))){failed.add(i.key);continue}if(!before.has(p.id))before.set(p.id,was);nF++;i.on=false;i.done=true;
    /* verbundene Ehepartner: beim anderen den neuen Namen mitnehmen */
    if(i.f==='n'||i.f==='ln'){const nowFull=TF.fullName(P(p.id));for(const o of S.P.values()){if(o.id===p.id)continue;if((o.spId===p.id||was.spId===o.id)&&o.sp&&norm(o.sp)===norm(oldFull)){const ow={...o};if(await TF.put({...o,sp:nowFull},true)&&!before.has(o.id))before.set(o.id,ow)}}}}
  /* Eindrücke unter «Përshtypje» speichern, mit Rückgängig */
  let nB=0;const fbIds=[];
  const fbOld=[];
  for(const i of sel.filter(x=>x.kind==='fb'&&x.upd)){const o=(window.TF_K?window.TF_K().fb||[]:[]).find(f=>f.id===i.upd);if(!o)continue;const ok=window.TF_Kput?await window.TF_Kput('pershtypje',{...o,ok:true},true):false;if(ok){fbOld.push(o);nOk++;i.on=false;i.done=true}else failed.add(i.key)}
  for(const i of sel.filter(x=>x.kind==='fb'&&!x.upd)){const c=i.c;const doc={id:'f'+now.toString(36)+Math.random().toString(36).slice(2,6),stars:Math.max(1,Math.min(5,+c.stars||5)),text:c.txt||'',who:c.from||'',ok:!!c.ok,t:now,src:'wa'};
    const ok=window.TF_Kput?await window.TF_Kput('pershtypje',doc):false;if(ok){nB++;fbIds.push(doc.id);i.on=false;i.done=true}else failed.add(i.key)}
  /* Nachrichten und Bemerkungen als offene Beiträge speichern */
  for(const i of msgs){if(!S.db)break;const c=i.c;const doc={id:'k'+now.toString(36)+Math.random().toString(36).slice(2,6),kind:'msg',n:c.from||'?',ln:'',g:'',nt:c.txt||'',txt:c.txt||'',pid:c.id&&P(c.id)?c.id:'',who:c.from||'',st:'pending',t:now,src:'k_src_wa'};
    try{await S.db.doc('kontribute/'+doc.id).set(doc);i.saved=true;nM++}catch(e){failed.add(i.key)}}
  const total=sel.length+msgs.length,done=total-failed.size;
  IMP.items=IMP.items.filter(i=>!i.done&&!(i.kind==='msg'&&i.saved)||failed.has(i.key));if(!IMP.items.length)IMP=null;
  TF.refresh();if(btn)btn.disabled=false;
  const undo=created.length||before.size||fbIds.length||fbOld.length?()=>TF.undoAll([...created.map(id=>()=>TF.del(id)),...[...before.values()].map(d=>()=>TF.put(d)),...fbIds.map(id=>()=>window.TF_Kdel?window.TF_Kdel('pershtypje',id):true),...fbOld.map(o=>()=>window.TF_Kput?window.TF_Kput('pershtypje',o,true):true)]):null;
  const from=(sel[0]||msgs[0]||{}).c||{};
  const thx=newNames.length||nF?L5(`Faleminderit${from.from?' '+from.from:''}! I shtova në trungun familjar${newNames.length?': '+newNames.join(', '):''}.`,`Danke${from.from?' '+from.from:''}! Ich habe es in den Stammbaum übernommen${newNames.length?': '+newNames.join(', '):''}.`,`Thank you${from.from?' '+from.from:''}! I added it to the family tree${newNames.length?': '+newNames.join(', '):''}.`,`Merci${from.from?' '+from.from:''} ! Je l’ai ajouté à l’arbre familial${newNames.length?' : '+newNames.join(', '):''}.`,`Grazie${from.from?' '+from.from:''}! L’ho aggiunto all’albero di famiglia${newNames.length?': '+newNames.join(', '):''}.`):nB?L5(`Faleminderit${from.from?' '+from.from:''} për përshtypjen!`,`Danke${from.from?' '+from.from:''} für deinen Eindruck!`,`Thank you${from.from?' '+from.from:''} for your feedback!`,`Merci${from.from?' '+from.from:''} pour ton avis !`,`Grazie${from.from?' '+from.from:''} per il tuo parere!`):'';
  const thx2=thx||(nM?L5(`Faleminderit${from.from?' '+from.from:''}! Mesazhi yt arriti.`,`Danke${from.from?' '+from.from:''}! Deine Nachricht ist angekommen.`,`Thank you${from.from?' '+from.from:''}! Your message arrived.`,`Merci${from.from?' '+from.from:''} ! Ton message est bien arrivé.`,`Grazie${from.from?' '+from.from:''}! Il tuo messaggio è arrivato.`):'');
  IMP_RES={nA,nF,nM,nB,done,total,fail:failed.size,undo,scroll:1,thanks:thx2?'https://wa.me/?text='+encodeURIComponent(thx2):''};
  TF.renderView(false);
  if(!failed.size){TF.confetti();TF.toast(imDone({nA,nF,nB,nM,nOk}),undo)}else TF.toast(L5(`U ruajtën ${done} nga ${total}`,`${done} von ${total} gespeichert`,`${done} of ${total} saved`,`${done} sur ${total} enregistrés`,`${done} di ${total} salvati`),undo,{err:1})}

/* ---------- Einstellungen: WhatsApp-Nummer für Ergänzungen ---------- */
const _cs=TF.RV.cilesimet,_csa=TF.RV.cilesimet_after;
TF.RV.cilesimet=()=>{const h=_cs();if(OFF||!S.canWrite||typeof h!=='string')return h;
  return h.replace(/<\/div>\s*$/,`<div class="card row"><div><h3>${esc(t('c_wa'))}</h3><small>${esc(t('c_waT'))}</small></div><div style="display:grid;gap:6px;justify-items:start"><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="tel" id="c_wa" value="${esc(waFmt((S.meta&&S.meta.wa)||''))}" placeholder="+41 79 123 45 67" style="max-width:220px" inputmode="tel" autocomplete="off"><button class="btn sm" id="c_wa_s">${esc(t('save'))}</button>${S.meta&&S.meta.wa?`<a class="btn line sm" id="c_wa_t" href="https://wa.me/${esc(S.meta.wa)}" target="_blank" rel="noopener">${ico('chat')}${esc(L5('Provo','Testen','Test','Tester','Prova'))}</a>`:''}</div><small class="pferr" id="c_wa_e" hidden></small></div></div></div>`)};
/* WhatsApp-Nummer: +41 (0)79 …, 079 …, 0041 … → 41791234567; Länge prüfen; schön zeigen */
function waNorm(v){let x=String(v||'').trim().replace(/\(\s*0\s*\)/g,'');const plus=x.startsWith('+');x=x.replace(/\D/g,'');if(!plus){if(x.startsWith('00'))x=x.slice(2);else if(/^0\d{9}$/.test(x))x='41'+x.slice(1)}return x}
function waCheck(n){if(!n)return '';if(n.startsWith('41')&&n.length!==11)return L5(`Numri zviceran ka 9 shifra pas +41. Këtu janë ${n.length-2}.`,`Eine Schweizer Nummer hat 9 Ziffern nach +41. Hier sind es ${n.length-2}.`,`A Swiss number has 9 digits after +41. Here there are ${n.length-2}.`,`Un numéro suisse a 9 chiffres après +41. Ici, il y en a ${n.length-2}.`,`Un numero svizzero ha 9 cifre dopo +41. Qui ce ne sono ${n.length-2}.`);
  if(n.length<10||n.length>15)return L5('Numri duhet të ketë prefiksin e vendit dhe 10 deri 15 shifra, p.sh. +41 79 123 45 67.','Die Nummer braucht die Landesvorwahl und 10 bis 15 Ziffern, zum Beispiel +41 79 123 45 67.','The number needs the country code and 10 to 15 digits, e.g. +41 79 123 45 67.','Le numéro doit avoir l’indicatif du pays et 10 à 15 chiffres, p. ex. +41 79 123 45 67.','Il numero deve avere il prefisso del paese e da 10 a 15 cifre, ad es. +41 79 123 45 67.');return ''}
function waFmt(n){n=String(n||'').replace(/\D/g,'');if(!n)return '';if(n.startsWith('41')&&n.length===11)return `+41 ${n.slice(2,4)} ${n.slice(4,7)} ${n.slice(7,9)} ${n.slice(9)}`;const cc=n.length>11?3:2;return '+'+n.slice(0,cc)+' '+n.slice(cc).replace(/(\d{3})(?=\d)/g,'$1 ')}
TF.RV.cilesimet_after=v=>{if(_csa)_csa(v);const inp=v.querySelector('#c_wa'),er=v.querySelector('#c_wa_e');if(!inp)return;
  /* die Nummer speichert wie die anderen Felder von selbst (Verlassen oder Eingabetaste); «Ruaj» geht weiterhin, ohne doppelt zu speichern */
  const auto=()=>{if(waNorm(inp.value)!==String((S.meta&&S.meta.wa)||'')||inp.value.trim()===''&&(S.meta&&S.meta.wa))doWa()};inp.addEventListener('change',auto);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();inp.blur()}});
  v.querySelector('#c_wa_s')?.addEventListener('click',()=>{if(waNorm(inp.value)===String((S.meta&&S.meta.wa)||'')&&inp.value.trim()){er.hidden=true;inp.style.borderColor='';TF.toast(L5(`U ruajt: ${waFmt(waNorm(inp.value))}`,`Gespeichert: ${waFmt(waNorm(inp.value))}`,`Saved: ${waFmt(waNorm(inp.value))}`,`Enregistré : ${waFmt(waNorm(inp.value))}`,`Salvato: ${waFmt(waNorm(inp.value))}`));return}doWa()});
  function doWa(){const raw=inp.value;const n=waNorm(raw);er.hidden=true;inp.style.borderColor='';
    if(raw.trim()&&!n||/[a-z]/i.test(raw)){er.textContent=L5('Shkruaj vetëm shifra, p.sh. +41 79 123 45 67.','Bitte nur Ziffern, zum Beispiel +41 79 123 45 67.','Digits only, e.g. +41 79 123 45 67.','Uniquement des chiffres, p. ex. +41 79 123 45 67.','Solo cifre, ad es. +41 79 123 45 67.');er.hidden=false;inp.style.borderColor='var(--red)';return}
    const bad=waCheck(n);if(bad){er.textContent=bad;er.hidden=false;inp.style.borderColor='var(--red)';return}
    const save=()=>TF.saveMeta({wa:n}).then(ok=>{if(ok)TF.toast(n?L5(`U ruajt: ${waFmt(n)}`,`Gespeichert: ${waFmt(n)}`,`Saved: ${waFmt(n)}`,`Enregistré : ${waFmt(n)}`,`Salvato: ${waFmt(n)}`):t('saved'))});
    if(!n&&S.meta&&S.meta.wa){TF.dialog({title:L5('Ta fshij numrin?','Nummer löschen?','Delete the number?','Supprimer le numéro ?','Eliminare il numero?'),stack:true,body:`<p>${esc(L5('Pa numër, familja nuk mund të të dërgojë më asgjë me WhatsApp.','Ohne Nummer kann dir die Familie nichts mehr per WhatsApp schicken.','Without a number the family can no longer send you anything by WhatsApp.','Sans numéro, la famille ne peut plus rien vous envoyer par WhatsApp.','Senza numero la famiglia non può più inviarti nulla via WhatsApp.'))}</p>`,
      actions:[{label:t('cancel'),kind:'line'},{label:L5('Fshi','Löschen','Delete','Supprimer','Elimina'),fn:()=>{save();return true}}]});return}
    save()}};
TF.dgCodes=codes;TF.dgEnc=enc;
})();

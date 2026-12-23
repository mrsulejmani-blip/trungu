/* Umwandlung der alten Sicherung (Trungu Familjar, members[]) in das neue Format.
   Wird von der App (Kopje ngarkimi) und beim Einspielen der Daten benutzt. */
(function(root){
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const isPlaceholder=n=>/^x{2,}$/i.test(n)||/^(vajz[eë]|djal[eë]?|cik[eë]?)$/i.test(n);
  function dateOf(s){s=String(s||'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return s;
    m=s.match(/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})$/);if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return ''}
  function yearOf(v,input){if(v)return String(v);const m=String(input||'').match(/(1[5-9]\d{2}|20\d{2})/);return m?m[1]:''}
  function fromOld(members,src){
    const by=new Map(members.map(m=>[m.id,m]));
    const parentOf=m=>by.has(m.fatherId)?m.fatherId:(by.has(m.motherId)?m.motherId:'');
    const hasKids=new Set(members.map(parentOf).filter(Boolean));
    const out=new Map(),cnt=new Map();
    for(const m of members){
      const first=String(m.firstName||'').trim();const p=parentOf(m);
      if(isPlaceholder(first)&&!hasKids.has(m.id)&&p){const c=cnt.get(p)||{um:0,uf:0};if(m.gender==='F')c.uf++;else c.um++;cnt.set(p,c);continue}
      let n=first,nk=String(m.nickname||'').trim();
      const mm=n.match(/^(.*?)\s*\(\s*(.+?)\s*\)\s*$/);if(mm){n=mm[1].trim();if(!nk)nk=mm[2].trim()}
      let ln=String(m.lastName||'').trim();if(/^x+$/i.test(ln))ln='';
      const sp=m.spouseId&&by.has(m.spouseId)?[by.get(m.spouseId).firstName,by.get(m.spouseId).lastName].filter(Boolean).join(' '):String(m.spouseNameText||'').trim();
      out.set(m.id,{id:m.id,n,nk,ln,g:m.gender==='M'?'m':m.gender==='F'?'f':'',p,
        mo:by.has(m.motherId)&&m.motherId!==p?m.motherId:'',mt:String(m.motherNameText||'').trim(),ft:by.has(m.fatherId)?'':String(m.fatherNameText||'').trim(),
        o:0,by:yearOf(m.birthYear,m.birthInput),bd:dateOf(m.birthInput),dy:yearOf(m.deathYear,m.deathInput),dd:dateOf(m.deathInput),
        pl:String(m.birthPlace||'').trim(),res:String(m.residence||'').trim(),job:String(m.profession||'').trim(),cs:String(m.civilStatus||'').trim(),
        sp,spId:m.spouseId&&by.has(m.spouseId)?m.spouseId:'',tel:String(m.contact||'').trim(),nt:String(m.notes||'').trim(),ph:'',
        um:0,uf:0,unk:false,nok:false,src:src||'kopje',c:+m.createdAt||0,t:+m.createdAt||0});
    }
    for(const [p,c] of cnt){const o=out.get(p);if(o){o.um+=c.um;o.uf+=c.uf}}
    // Hinweis «Vëllai i X» ohne Eltern: an die Eltern von X hängen
    for(const o of out.values()){if(o.p)continue;const m=o.nt.match(/v[eë]llai i ([^\s,.]+)|motra e ([^\s,.]+)/i);if(!m)continue;
      const stem=norm(m[1]||m[2]).replace(/(it|es|ës|së)$/,'');const sib=[...out.values()].find(x=>x.id!==o.id&&x.p&&norm(x.n).replace(/(i|a|e)$/,'')===stem.replace(/(i|a|e)$/,''));
      if(sib){o.p=sib.p;o.hint='p'}}
    // Reihenfolge unter Geschwistern: Geburtsjahr, dann Erfassung
    const groups=new Map();for(const o of out.values()){const k=o.p||'_';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}
    for(const g of groups.values()){g.sort((a,b)=>((+a.by||9999)-(+b.by||9999))||(a.c-b.c));g.forEach((o,i)=>o.o=i+1)}
    for(const o of out.values())delete o.hint;
    return [...out.values()];
  }
  root.TF_fromOld=fromOld;
  if(typeof module!=='undefined')module.exports={fromOld};
})(typeof window!=='undefined'?window:globalThis);

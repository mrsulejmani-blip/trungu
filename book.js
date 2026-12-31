/* Trungu Familjar – Libri i familjes (PDF), nach dem Vorbild der alten Version: Umschlag, Chronik des Dorfes, Einleitung,
   Generationen (Brezi I, II …) mit Einträgen, Baum als Bild, Namensregister, Dank. */
{
'use strict';
const TF=window.TF;const {S,P,t,esc,ico}=TF;const D=()=>TF.D;
const ROM=n=>{const r=[['M',1000],['CM',900],['D',500],['CD',400],['C',100],['XC',90],['L',50],['XL',40],['X',10],['IX',9],['V',5],['IV',4],['I',1]];let s='';for(const [k,v] of r)while(n>=v){s+=k;n-=v}return s};
const MON=['janar','shkurt','mars','prill','maj','qershor','korrik','gusht','shtator','tetor','nëntor','dhjetor'];
const B=Object.assign({style:'filigran',scope:'family',village:true,about:true,tree:true,kuj:true,vmk:true,index:true,thanks:true,erin:false,author:'',photo:null},TF.LS.get('book',{}));B.photo=null;
/* Inhalt, Name und Umschlag sind für alle fest: nichts lässt sich weglassen, auch frühere eigene Einstellungen gelten nicht mehr */
const FIX=()=>{Object.assign(B,{scope:'family',village:true,about:true,tree:true,kuj:true,vmk:true,index:true,thanks:true,photo:null});B.author=(S.meta&&S.meta.author)||'Emri Mbiemri';
  /* «Wer darf was?»: Kapitel und Vorlagen, die der Admin für die anderen eingeschaltet hat */const R=window.TF_BR;if(R){['village','about','kuj','vmk','index'].forEach(k=>{if(R[k]===false)B[k]=false});const l=stOk();if(!l.includes(B.style))B.style=l[0]}if(TF.bkOpen)B.vmk=false};
const stOk=()=>{const R=window.TF_BR,l=Object.keys(STY),a=R&&Array.isArray(R.styles)?l.filter(k=>R.styles.includes(k)):[];return a.length?a:l};
const bkDl=()=>window.TF_dlMode!=='none'&&(!window.TF_can||window.TF_can('dl_libri'));
const noPriv=()=>!!(window.TF_BR&&window.TF_BR.priv===false&&TF.withShare&&!window.TF_OFFLINE);
/* Name der Person, die herunterlädt, klein unten auf jede Seite */
const bkWm=book=>{if(!(window.TF_BR&&window.TF_BR.wm)||book.wm)return;book.wm=1;const nm=(TF.myName&&TF.myName()||'').split('·')[0].trim()||(window.TF_acc&&window.TF_acc()||{}).name||'';if(!nm)return;const tx=TF.L5('Shkarkuar nga ','Heruntergeladen von ','Downloaded by ')+nm+' · '+new Date().toLocaleDateString('de-CH');const st=STY[B.style]||STY.filigran;
  const ops=[['setFont',[st.font,'normal']],['setFontSize',[7.5]],['setTextColor',[130,120,110]],['text',[tx,105,293.5,{align:'center'}]]];book.rec.forEach((p,i)=>{book.doc.setPage(i+1);ops.forEach(([o,a])=>{try{book.doc[o](...a)}catch(e){}p.push([o,a])})})};
const coverPhoto=null,coverAR=1.43;
const STY={
  filigran:{sq:'Filigran (ar mbi të kuqe të errët)',de:'Filigran (Gold auf Weinrot)',font:'CG',page:[250,246,236],ink:[42,26,18],soft:[118,96,74],acc:[122,20,36],gold:[176,141,60],cover:[27,3,3],coverInk:[217,185,105],frame:'filigree',art:'gold',tree:'filigran'},
  pergamena:{sq:'Pergamenë (si libri i vjetër)',de:'Pergament (wie das alte Buch)',font:'CG',page:[244,234,212],ink:[59,36,16],soft:[122,90,54],acc:[122,20,36],gold:[156,122,74],cover:[46,28,16],coverInk:[226,200,150],frame:'filigree',art:'ink',plate:true,tree:'rrenjet'},
  modern:{sq:'Modern (i thjeshtë, me pemën e vërtetë)',de:'Modern (schlicht, mit echtem Baum)',font:'IN',page:[255,255,255],ink:[30,26,23],soft:[120,112,104],acc:[122,20,36],gold:[176,141,60],cover:[245,238,221],coverInk:[42,26,18],frame:'line',art:'oak',tree:'pema'},
  qilim:{sq:'Qilim (motive të qilimit shqiptar)',de:'Qilim (albanisches Teppichmuster)',en:'Qilim (Albanian kilim pattern)',fr:'Qilim (motif de kilim albanais)',it:'Qilim (motivo del kilim albanese)',font:'CG',page:[250,244,232],ink:[44,24,16],soft:[120,86,62],acc:[150,28,36],gold:[178,128,52],cover:[122,20,30],coverInk:[246,226,182],frame:'qilim',art:'ink',plate:true,tree:'filigran',photo:'color'},
  aquarell:{sq:'Akuarel (ngjyra të buta uji)',de:'Aquarell (sanfte Wasserfarben)',en:'Watercolour (soft washes)',fr:'Aquarelle (lavis doux)',it:'Acquerello (tinte tenui)',font:'CG',page:[255,253,249],ink:[40,44,52],soft:[104,112,124],acc:[64,112,140],gold:[120,150,170],cover:[236,242,244],coverInk:[38,58,74],frame:'aquarell',art:'aquarel',plate:true,tree:'pema',photo:'color'},
  leder:{sq:'Lëkurë me shtypje ari',de:'Leder mit Goldprägung',en:'Leather with gold embossing',fr:'Cuir gaufré à l\'or',it:'Pelle con impressioni in oro',font:'CG',page:[247,240,226],ink:[52,32,18],soft:[126,92,60],acc:[110,52,26],gold:[184,146,72],cover:[74,40,22],coverInk:[222,186,104],frame:'leder',art:'gold',plate:true,tree:'filigran',photo:'sepia'},
  mitternacht:{sq:'Mesnatë (blu e thellë me yje)',de:'Mitternacht (tiefblau mit Sternen)',en:'Midnight (deep blue with stars)',fr:'Minuit (bleu nuit étoilé)',it:'Mezzanotte (blu notte stellato)',font:'IN',page:[247,248,252],ink:[22,30,52],soft:[98,108,134],acc:[46,70,132],gold:[196,166,92],cover:[14,22,48],coverInk:[232,210,150],frame:'stars',art:'gold',plate:true,tree:'filigran',photo:'color'}
};
const SN={filigran:{en:'Filigree (gold on wine red)',fr:'Filigrane (or sur bordeaux)',it:'Filigrana (oro su rosso vino)'},pergamena:{en:'Parchment (like the old book)',fr:'Parchemin (comme le vieux livre)',it:'Pergamena (come il vecchio libro)'},modern:{en:'Modern (simple, with the real tree)',fr:'Moderne (sobre, avec le vrai arbre)',it:'Moderno (semplice, con l\'albero vero)'}};
Object.entries(SN).forEach(([k,v])=>Object.assign(STY[k],v));Object.values(STY).forEach(v=>{v.photo=v.photo||(v.art==='oak'?'color':'sepia')});
if(!STY[B.style])B.style='filigran';
const FONTF={CG:[['CormorantGaramond_500Medium.sub.ttf','normal'],['CormorantGaramond_700Bold.sub.ttf','bold'],['CormorantGaramond_500Medium_Italic.sub.ttf','italic']],IN:[['Inter_400Regular.sub.ttf','normal'],['Inter_600SemiBold.sub.ttf','bold'],['Inter_400Regular.sub.ttf','italic']]};
const FCACHE={};
async function addFonts(doc){for(const [fam,list] of Object.entries(FONTF))for(const [f,style] of list){
  if(!FCACHE[f]){const r=await fetch('fonts/'+f);const u=new Uint8Array(await r.arrayBuffer());let b='';for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));FCACHE[f]=btoa(b)}
  const vn=fam+'-'+style+'.ttf';doc.addFileToVFS(vn,FCACHE[f]);doc.addFont(vn,fam,style)}}
const L=o=>o[TF.lang]||o.de||o.sq;
const sepiaOf=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];p[i]=Math.min(255,r*.393+g*.769+b*.189);p[i+1]=Math.min(255,r*.349+g*.686+b*.168);p[i+2]=Math.min(255,r*.272+g*.534+b*.131)}x.putImageData(d,0,0);ok(c.toDataURL('image/jpeg',.9))};im.onerror=no;im.src=src});
/* Wer das Buch gebaut hat: steht immer auf dem Umschlag und unten auf jeder Seite */
const MADE=()=>({sq:'Përgatitur nga JS',de:'Erstellt von JS',en:'Prepared by JS',fr:'Préparé par JS',it:'Preparato da JS'})[TF.lang]||'Përgatitur nga JS';
const BX=()=>(window.TF_BOOKTXT&&window.TF_BOOKTXT[TF.lang])||window.TF_BOOKTXT.sq;const BL=()=>BX().L;
// Nur Zeichen, die die PDF-Standardschriften kennen
/* {SY} im Text: Vorname aus dem Baum, damit er überall gleich geschrieben ist */
const FILL=s=>{const f=window.TF_BOOKTXT&&window.TF_BOOKTXT.fill;return f?f(String(s??''),TF):String(s??'')};
const SAFE=s=>FILL(s).replace(/[^\u0000-\u017F\u0218-\u021B\u2013\u2014\u2018-\u201E\u2022\u2026\u20AC\u00B7]/g,'');

const TXT={
  village:(v)=>`Në zemër të gjelbërimit dhe mes gurëve dëshmitarë të kohës, fshati ${v} ruan histori jetësh, sakrificash e lidhjesh të forta vëllazërore. Kjo faqe është portë e kujtesës sonë të përbashkët - një arkiv i gjallë i vendit ku u ngulitën vatrat tona.`,
  intro:(fam,vg)=>`Ky kapitull dokumenton rrugëtimin e Familjes ${fam} - rrënjët e të cilëve u ngulitën në dheun e ${vg}, duke përcjellë ndër breza traditën, besën dhe historinë tonë të përbashkët.`,
  about:[],thanks:[]
};
if(window.TF_BOOKTXT){const q=window.TF_BOOKTXT.sq;if(!q.about&&TXT.about.length)q.about=[[q.aboutHead,TXT.about[0][1]],TXT.about[1]];if(!q.thanks)q.thanks=TXT.thanks}
window.TF_bookText=TXT;

/* ---------- Bausteine ---------- */
function members(){const d=D();let ids=[];if(B.scope==='village')ids=[...S.P.keys()];else{const add=id=>{ids.push(id);TF.kidsOf(id).forEach(add)};add(d.root);((d.co&&d.co.get(d.root))||[]).forEach(add)}return ids}
function famName(){const r=P(D().root);return (S.meta.title||'').replace(/^Fisi\s+/,'')||(r&&r.ln)||''}
function famsList(){const f=S.meta.fams&&S.meta.fams.length?S.meta.fams:[];return f}
function famsTitle(){const f=famsList();return f.length>1?f.slice(0,-1).join(', ')+' '+BL().and+' '+f[f.length-1]:f[0]}
function fisName(){return (S.meta.title||'').replace(/^Fisi\s+/,'')}
function famCounts(ids){const norm=TF.norm;const eff=id=>{let p=P(id),n=0;while(p&&n<40){if(p.ln)return p.ln;p=P(p.p);n++}return ''};let sul=0,ram=0;ids.forEach(id=>{const l=norm(P(id).ln||'');if(l.startsWith('sulejm'))sul++;else if(l.startsWith('ramada'))ram++});
  const d=D();const r=P(d.root);return {n:ids.length,sul,ram,g:new Set(ids.map(x=>d.gen.get(x))).size,root:r?r.n:''}}
const byYear=(a,b)=>((+P(a).by||9999)-(+P(b).by||9999))||TF.fullName(P(a)).localeCompare(TF.fullName(P(b)),'sq');
function generations(ids){let ord=new Map(),nO=0;const d=D();ids=ids.filter(id=>d.gen.has(id));const set=new Set(ids);const by=new Map();ids.forEach(id=>{const g=d.gen.get(id);if(!by.has(g))by.set(g,[]);by.get(g).push(id)});
  return [...by.keys()].sort((a,b)=>a-b).map((g,i)=>{const arr=by.get(g);const groups=new Map();arr.forEach(id=>{const k=set.has(P(id).p)?P(id).p:'_'+id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id)});
    groups.forEach((v,k)=>{const o=P(k)?TF.kidsOf(k):null;v.sort(o?(x,y)=>o.indexOf(x)-o.indexOf(y):byYear)});/* Familien in der Reihenfolge der Eltern: so bleiben die Äste beisammen */const keys=[...groups.keys()].sort((a,b)=>{const x=ord.get(a),y=ord.get(b);if(x!=null&&y!=null)return x-y;if(x!=null)return -1;if(y!=null)return 1;const pa=P(a),pb=P(b);return ((pa&&+pa.by)||9999)-((pb&&+pb.by)||9999)||(pa?TF.fullName(pa):'').localeCompare(pb?TF.fullName(pb):'')});keys.forEach(k=>groups.get(k).forEach(id=>ord.set(id,nO++)));
    return {g,no:i+1,ids:arr,groups:keys.map(k=>({parent:P(k)?k:'',ids:groups.get(k)}))}})}
const GL={sq:['Bashkëshortja: ','Bashkëshorti: '],de:['Ehefrau: ','Ehemann: '],en:['Wife: ','Husband: '],fr:['Épouse : ','Époux : '],it:['Moglie: ','Marito: ']};
const BF={fr:['Né : ','Née : '],it:['Nato: ','Nata: ']},DF={it:['Morto: ','Morta: ']};
const gl=(map,p,dflt)=>{const a=map[TF.lang];return a&&(p.g==='m'||p.g==='f')?a[p.g==='m'?0:1]:dflt};
const dateL=(d,m,y)=>{const M=BX().MON[m-1];return TF.lang==='de'?`${d}. ${M} ${y}`:TF.lang==='fr'&&d===1?`1er ${M} ${y}`:`${d} ${M} ${y}`};
window.TF_dateL=dateL;
const VMT=()=>TF.L5('Fshatrat e martesave','Die Dörfer der Heirat','The marriage villages');
const vmL=ids=>{const m=new Map();for(const id of ids){const p=P(id);if(!p||p.hid||p.g!=='f'||!String(p.vm||'').trim())continue;const v=String(p.vm).trim(),k=TF.norm(v);if(!m.has(k))m.set(k,{v,l:[]});const pn=TF.parentName(id);m.get(k).l.push(p.n+(pn?` (${pn})`:''))}return [...m.values()].sort((a,b)=>b.l.length-a.l.length||a.v.localeCompare(b.v,'sq'))};
/* verheiratete Töchter, bei denen das Dorf noch fehlt */
const vmMiss=ids=>[...ids].map(P).filter(p=>p&&p.g==='f'&&!p.hid&&!String(p.vm||'').trim()&&p.cs!=='ndare'&&p.cs!=='beqar'&&(p.sp||p.spId||p.cs==='martuar'||TF.kidsOf(p.id).length));
function entry(id){let p=P(id);/* «Für alle anderen»: bei Lebenden weder Orte noch Beruf */if(TF.bkOpen&&TF.alive(p))p={...p,pl:'',res:'',job:'',vm:'',nt:'',spBd:'',spOld:null,cs:'',fm:null};const par=P(p.p);const adP=!!(par&&par.hid&&par.adu),fat=adP?'':par&&par.g==='m'?par.n:(p.ft?p.ft.split(/\s+/)[0]:'');
  const head=TF.tidy([p.n,fat?`(${fat})`:'',p.ln].filter(Boolean).join(' '))+(p.nk?` «${p.nk}»`:'');
  const lines=[];const born=p.bd?TF.years(p):p.by;const est=!born&&/^Lindur rreth vitit \d{4} \(vlerësim, jo i dokumentuar\)\.?$/.test(String(p.nt||'').trim());if(est)lines.push(TF.trText(p.nt));const bl=[born?gl(BF,p,BL().born)+(p.bd?dateL(+p.bd.slice(8),+p.bd.slice(5,7),p.bd.slice(0,4)):p.by):'',p.pl?(born?'':TF.L5('Vendlindja: ','Geburtsort: ','Place of birth: '))+TF.place(p.pl):''].filter(Boolean).join(' · ');if(bl)lines.push(bl);
  const cp=adP?(p.g==='f'?TF.L5('Bija e një anëtari të familjes','Tochter von einem Familienmitglied','Daughter of a family member'):p.g==='m'?TF.L5('Djali i një anëtari të familjes','Sohn von einem Familienmitglied','Son of a family member'):TF.L5('Fëmija i një anëtari të familjes','Kind von einem Familienmitglied','Child of a family member')):TF.childPhrase(id);if(cp)lines.push(cp);
  /* eigene Geschichte aus der Auswanderung, z. B. «1914 – 1918: …» */if(p.fm&&p.fm[TF.lang])lines.push((p.fm.y?p.fm.y+': ':'')+p.fm[TF.lang]);
  let sp=p.spId&&P(p.spId)?TF.fullName(P(p.spId)):TF.tidy(p.sp);
  /* Notiz wiederholt nur den Ehepartner («Bashkëshortja X, lindur më …»): Geburtsangabe in die Zeile, Satz aus der Notiz weg */
  let ntx=est?'':p.nt||'';let spBorn='';
  if(sp&&ntx){const nn=x=>TF.norm(x).replace(/\(.*?\)/g,' ').replace(/\s+/g,' ').trim();const ss=ntx.replace(/\.\s+/g,'.\u0001').split('\u0001');const keep=[];
    for(const z of ss){const m=z.trim().match(/^Bashkëshort(ja|i)\s+(.+?),\s*lindur(?:\s+më)?\s+(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$|^Bashkëshort(ja|i)\s+(.+?),\s*lindur(?:\s+më)?\s+(?:rreth\s+vitit\s+|në\s+vitin\s+)?(\d{4})\.?$/);
      if(m&&!spBorn&&nn(sp).startsWith(nn(m[2]||m[7]))){const f=(m[1]||m[6])==='ja';
        if(m[3])spBorn=TF.L5('lindur më ',f?'geboren am ':'geboren am ','born on ',f?'née le ':'né le ',f?'nata il ':'nato il ')+dateL(+m[3],+m[4],m[5]);
        else spBorn=TF.L5('lindur në vitin ','geboren ','born in ',f?'née en ':'né en ',f?'nata nel ':'nato nel ')+m[8];continue}
      keep.push(z)}ntx=keep.join(' ').trim()}
  /* heisst der angeheiratete Partner wie ein Mitglied: Zusatz, damit niemand sie verwechselt */
  const spX0=sp&&!(p.spId&&P(p.spId))&&TF.spMatches&&TF.spMatches(sp,id).length?TF.inLaw(p):'';let spX=spX0?' ('+spX0+')':'';
  if(spX0&&/\)\s*$/.test(sp)){sp=sp.replace(/\)\s*$/,', '+spX0+')');spX=''}
  {const sb=String(p.spBd||'').trim();if(sb&&!p.spId){const f=p.g==='m';let m;
    if((m=sb.match(/^(\d{4})-(\d{2})-(\d{2})$/)))spBorn=TF.L5('lindur më ',f?'geboren am ':'geboren am ','born on ',f?'née le ':'né le ',f?'nata il ':'nato il ')+dateL(+m[3],+m[2],m[1]);
    else if((m=sb.match(/^(\d{4})$/)))spBorn=TF.L5('lindur në vitin ','geboren ','born in ',f?'née en ':'né en ',f?'nata nel ':'nato nel ')+m[1]}}
  /* gleiche Wörter wie im Profil: erste Ehe, geschieden, verwitwet; für Gäste nicht */const oth=window.TF_dlMode!=='none';
  if(oth&&Array.isArray(p.spOld)){const so=p.spOld.filter(o=>o&&String(o.n||'').trim()),mm=p.g!=='f';so.forEach(o=>lines.push((so.length>1?TF.L5(mm?'Ish-bashkëshortja: ':'Ish-bashkëshorti: ',mm?'Frühere Ehefrau: ':'Früherer Ehemann: ',mm?'Former wife: ':'Former husband: ',mm?'Ancienne épouse : ':'Ancien époux : ',mm?'Ex moglie: ':'Ex marito: '):TF.L5(mm?'Bashkëshortja e parë: ':'Bashkëshorti i parë: ',mm?'Erste Ehefrau: ':'Erster Ehemann: ',mm?'First wife: ':'First husband: ',mm?'Première épouse : ':'Premier époux : ',mm?'Prima moglie: ':'Primo marito: '))+TF.tidy(o.n)))}
  const exL=oth&&p.cs==='ndare'&&p.g?TF.L5(p.g==='m'?'Ish-bashkëshortja: ':'Ish-bashkëshorti: ',p.g==='m'?'Frühere Ehefrau: ':'Früherer Ehemann: ',p.g==='m'?'Former wife: ':'Former husband: ',p.g==='m'?'Ancienne épouse : ':'Ancien époux : ',p.g==='m'?'Ex moglie: ':'Ex marito: '):'',wid=oth&&p.cs==='ve'&&!(p.spId&&P(p.spId))?TF.L5(p.g==='m'?' (e ndjerë)':' (i ndjerë)',' (verstorben)',' (deceased)',p.g==='m'?' (décédée)':' (décédé)',p.g==='m'?' (defunta)':' (defunto)'):'';
  if(sp)lines.push((exL||(p.g==='m'?GL[TF.lang]?.[0]:p.g==='f'?GL[TF.lang]?.[1]:'')||BL().spouse)+sp+spX+(spBorn?', '+spBorn:'')+wid);
  /* Kinder: Einzahl bei einem Kind; ausgeblendete Kinder nur als Zahl in der gewählten Sprache */
  const kAll=TF.kidsOf(id).map(k=>P(k));const named=kAll.filter(k=>!k.hid).map(k=>k.n);const hidN=kAll.length-named.length;const un=TF.unnamedText(p);const tot=kAll.length+(+p.um||0)+(+p.uf||0);
  const one=kAll.length===1?kAll[0]:null;const kid1=TF.L5(one&&one.g==='f'?'Bija: ':one&&one.g==='m'?'Djali: ':'Fëmija: ',one&&one.g==='f'?'Tochter: ':one&&one.g==='m'?'Sohn: ':'Kind: ',one&&one.g==='f'?'Daughter: ':one&&one.g==='m'?'Son: ':'Child: ',one&&one.g==='f'?'Fille : ':one&&one.g==='m'?'Fils : ':'Enfant : ',one&&one.g==='f'?'Figlia: ':'Figlio: ');
  const cnt=n=>TF.L5(`${n} fëmijë`,n===1?'1 Kind':`${n} Kinder`,n===1?'1 child':`${n} children`,n===1?'1 enfant':`${n} enfants`,n===1?'1 figlio':`${n} figli`);
  /* weitere Kinder ohne Namen klar sagen: «Labinot und 1 weiteres Kind» */
  const more=n=>TF.L5(n===1?' dhe 1 fëmijë tjetër':` dhe ${n} fëmijë të tjerë`,n===1?' und 1 weiteres Kind':` und ${n} weitere Kinder`,n===1?' and 1 more child':` and ${n} more children`,n===1?' et 1 autre enfant':` et ${n} autres enfants`,n===1?' e un altro figlio':` e altri ${n} figli`);
  const plus=TF.L5(', si dhe ',', dazu ',', plus ',', ainsi que ',', inoltre ');
  if(tot){if(!named.length&&!un)lines.push(cnt(hidN));else if(!named.length)lines.push(hidN?cnt(hidN)+plus+un:BL().kids+un);else lines.push((tot===1&&named.length===1?kid1:BL().kids)+named.join(', ')+(hidN?more(hidN):'')+(un?(TF.lang==='fr'?' ; ':'; ')+un:''))}
  /* Töchter: in welches Dorf sie geheiratet haben; gleich wie der Wohnort nur eine Zeile */
  const vmS=p.g==='f'&&!p.hid?String(p.vm||'').trim():'';if(vmS&&TF.norm(vmS)===TF.norm(p.res||''))lines.push(TF.L5('Vendi i martesës dhe i banimit: ','Heiratsort und Wohnort: ','Place of marriage and residence: ')+TF.place(vmS));else{if(vmS)lines.push(TF.L5('Vendi i martesës: ','Heiratsort: ','Place of marriage: ')+TF.place(vmS));if(p.res)lines.push(BL().res+TF.place(p.res))}/* «ohne Arbeit» ändert sich schnell und gehört nicht gedruckt */const jb=String(p.job||'').replace(/\s*[-–,]\s*pa\s?pun[eë]\s*$/i,'').trim();if(jb&&!/^(pa\s?pun[eë]|ohne arbeit|arbeitslos)$/i.test(jb))lines.push(BL().job+(TF.trText?TF.trText(jb):jb));
  if(p.dy||p.dd)lines.push(gl(DF,p,BL().died)+(p.dd?dateL(+p.dd.slice(8),+p.dd.slice(5,7),p.dd.slice(0,4)):p.dy));
  else if(p.dec||(TF.alive&&!TF.alive(p))){const dt=TF.L5(p.g==='f'?'E ndjerë, viti nuk dihet':p.g==='m'?'I ndjerë, viti nuk dihet':'I/e ndjerë, viti nuk dihet','Verstorben, Jahr unbekannt','Deceased, year unknown',p.g==='f'?'Décédée, année inconnue':'Décédé, année inconnue',p.g==='f'?'Defunta, anno sconosciuto':'Defunto, anno sconosciuto');if(!p.dec&&bl&&born&&lines[0]===bl)lines[0]=bl+' · '+dt;else lines.push(dt)}
  /* Notiz, die nur sagt, was schon darüber steht, weglassen */
  if(ntx&&cp){const W=x=>TF.norm(x).split(/[^a-z0-9]+/).filter(w=>w.length>=3);const nw=W(TF.trText?TF.trText(ntx):ntx),cw=W(cp);if(nw.length&&nw.length<=6&&nw.every(w=>cw.some(c=>w.startsWith(c)||c.startsWith(w))))ntx=''}
  if(ntx){const nt=TF.trText?TF.trText(ntx):ntx;/* bis 1200 Zeichen ganz; ein Eintrag wird nicht auf zwei Seiten verteilt */let tx=nt;if(nt.length>1200){const c=nt.slice(0,1200),i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '));tx=(i>400?c.slice(0,i+1):c.slice(0,c.lastIndexOf(' '))+' …')+' '+TF.L5('Më shumë në profil.','Mehr im Profil.','More in the profile.')}lines.push(tx)}
  return {head,lines:TF.frEl?lines.map(TF.frEl):lines,id}}

/* ---------- PDF ---------- */
/* Aufzeichnung der Zeichenbefehle: dieselben Seiten werden im Buch-Betrachter auf Canvas gezeichnet */
const RECOPS=new Set(['setFont','setFontSize','setLineWidth','rect','line','circle','triangle','text','addImage','setLineDashPattern','setTextColor','setFillColor','setDrawColor']);
/* Titel, Sprache und Kapitelliste im PDF */
const pdfMeta=(d,name)=>{try{d.setProperties({title:String(name).replace(/\.pdf$/i,''),author:'JS',creator:'Trungu Familjar · '+MADE()});d.setLanguage(TF.lang==='tr'?'sq':TF.lang)}catch(e){}};
const pdfToc=(d,list)=>{let top=null;list.forEach(([n,pg,sub])=>{const x=d.outline.add(sub?top:null,String(n).replace(/\s+/g,' ').trim(),{pageNumber:pg});if(!sub)top=x})};
/* privates Buch: kleine Zeile auf dem Umschlag und auf jeder Seite */
const privLn=book=>{const st=STY[B.style]||STY.filigran,tx=TF.L5('PRIVATE · me emrat e fëmijëve · mos e shpërndaj','PRIVAT · mit Namen der Kinder · nicht weitergeben','PRIVATE · includes children’s names · do not share');book.rec.forEach((p,i)=>{book.doc.setPage(i+1);[['setFont',[st.font,'bold']],['setFontSize',[i?8.5:11]],['setTextColor',i?[170,24,34]:st.coverInk],['text',[tx,105,i?7:276,{align:'center'}]]].forEach(([o,a])=>{try{book.doc[o](...a)}catch(e){}p.push([o,a])})});return book};
function recorder(doc){const pages=[[]];let cur=0;
  const px=new Proxy(doc,{get(t,k){const v=t[k];if(typeof v!=='function')return v;
    if(k==='addPage')return(...a)=>{v.apply(t,a);pages.push([]);cur=pages.length-1;return px};
    if(k==='setPage')return n=>{cur=n-1;v.call(t,n);return px};
    if(RECOPS.has(k))return(...a)=>{pages[cur].push([k,a.map(x=>x&&x.tagName==='CANVAS'?x.toDataURL('image/jpeg',.9):x)]);v.apply(t,a);return px};
    return v.bind(t)}});
  return {doc:px,pages}}
const IMGC=new Map();const loadImg=src=>{if(IMGC.has(src))return IMGC.get(src);const p=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});IMGC.set(src,p);return p};
const FAM={CG:'"Cormorant Garamond",Georgia,serif',IN:'Inter,system-ui,sans-serif'};
async function drawPage(ops,cv,scale){const W=Math.round(210*scale),H=Math.round(297*scale);cv.width=W;cv.height=H;const c=cv.getContext('2d');c.setTransform(scale,0,0,scale,0,0);
  let fnt='CG',sty='normal',sz=12,fillC='#000',drawC='#000',txtC='#000',lw=0.2;c.lineJoin='round';
  const rgb=a=>`rgb(${a[0]},${a[1]},${a[2]})`;const font=()=>{c.font=`${sty==='italic'?'italic ':''}${sty==='bold'?'700':'500'} ${(sz*0.3528).toFixed(3)}px ${FAM[fnt]||FAM.CG}`};
  const paint=st=>{st=st||'S';if(/F/.test(st)){c.fillStyle=fillC;c.fill()}if(/D|S/.test(st)||st===''){c.strokeStyle=drawC;c.lineWidth=lw;c.stroke()}};
  for(const [k,a] of ops){
    if(k==='setFont'){fnt=a[0];sty=a[1]||'normal'}else if(k==='setFontSize')sz=a[0];else if(k==='setLineWidth')lw=a[0];
    else if(k==='setTextColor')txtC=rgb(a);else if(k==='setFillColor')fillC=rgb(a);else if(k==='setDrawColor')drawC=rgb(a);
    else if(k==='setLineDashPattern')c.setLineDash((a[0]||[]).map(Number));
    else if(k==='rect'){c.beginPath();c.rect(a[0],a[1],a[2],a[3]);paint(a[4])}
    else if(k==='line'){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[2],a[3]);c.strokeStyle=drawC;c.lineWidth=lw;c.stroke()}
    else if(k==='circle'){c.beginPath();c.arc(a[0],a[1],a[2],0,Math.PI*2);paint(a[3])}
    else if(k==='triangle'){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[2],a[3]);c.lineTo(a[4],a[5]);c.closePath();paint(a[6])}
    else if(k==='text'){font();c.fillStyle=txtC;const o=a[3]||{};c.textAlign=o.align==='center'?'center':o.align==='right'?'right':'left';c.textBaseline='alphabetic';
      const lines=Array.isArray(a[0])?a[0]:[a[0]];lines.forEach((l,i)=>c.fillText(String(l),a[1],a[2]+i*sz*0.3528*1.15))}
    else if(k==='addImage'){const im=await loadImg(typeof a[0]==='string'?a[0]:'');if(im)c.drawImage(im,a[2],a[3],a[4],a[5])}}
}
/* Buch für die Druckerei: Seiten 216 × 303 mm, Hintergrund bis an den neuen Rand, alles andere 3 mm verschoben, Schnitt als TrimBox */
async function bleedBook(book){const lib=await window.TF_loadJsPDF();const d=new lib.jsPDF({unit:'mm',format:[216,303],compress:true});await addFonts(d);const k=72/25.4;
  const full=(x,y,w,h)=>x<=0.5&&y<=0.5&&w>=209.5&&h>=296.5;
  /* Seitenzahl durch 4 teilbar: zuletzt immer die Rückseite, davor Seiten für Notizen */
  const need=4-book.rec.length%4,all=[...book.rec,...(book.ends?[...book.ends.slice(0,need-1),book.ends[3]]:[])];
  all.forEach((ops,pi)=>{if(pi)d.addPage([216,303],'p');for(const [op,a0] of ops){const a=a0.slice();
      if(op==='rect'){if(full(a[0],a[1],a[2],a[3])){a[0]=0;a[1]=0;a[2]=216;a[3]=303}else{a[0]+=3;a[1]+=3}}
      else if(op==='addImage'){if(full(a[2],a[3],a[4],a[5])){a[2]=0;a[3]=0;a[4]=216;a[5]=303}else{a[2]+=3;a[3]+=3}}
      else if(op==='line'){a[0]+=3;a[1]+=3;a[2]+=3;a[3]+=3}else if(op==='circle'){a[0]+=3;a[1]+=3}
      else if(op==='triangle'){for(let j=0;j<6;j++)a[j]+=3}else if(op==='text'){a[1]+=3;a[2]+=3}
      try{d[op](...a)}catch(e){}}
    const pc=d.internal.getCurrentPageInfo().pageContext;pc.trimBox={bottomLeftX:3*k,bottomLeftY:3*k,topRightX:213*k,topRightY:300*k};pc.bleedBox={bottomLeftX:0,bottomLeftY:0,topRightX:216*k,topRightY:303*k}});
  return d}
/* nur die Seite zum Ausfüllen, ohne Seitenzahl */
async function onePage(ops,pg){const lib=await window.TF_loadJsPDF();const d=new lib.jsPDF({unit:'mm',format:'a4',compress:true});await addFonts(d);for(const [op,a] of ops){if(op==='text'&&String(a[0])===String(pg)&&a[2]>275)continue;try{d[op](...a)}catch(e){}}return d}
let LAST=null;window.TF_bookLast=()=>LAST;
function viewer(book,pdfName,at=0){const LB=BL();const role=TF.S.role||'';const canDl=bkDl();
  const n=book.rec.length;let i=Math.max(0,Math.min(at|0,n-1));let zoom=1;const low=()=>innerWidth>innerHeight&&innerHeight<500;const wide=()=>innerWidth>=900&&!low();
  const el=document.createElement('div');el.className='bview';el.innerHTML=`<div class="bv-top"><button class="ib" data-bv="x" aria-label="${esc(LB.close)}">${ico('x')}</button><b class="bv-t">${esc(LB.bookOf)}</b><span class="bv-n num"></span>
    <span class="bv-sp"></span>${book.tocPage?`<button class="btn line sm bv-toc" data-bv="toc">${ico('book')}<span>${esc(LB.toc)}</span></button>`:''}<button class="ib" data-bv="zo" aria-label="${esc(t('zout'))}">${ico('zout')}</button><button class="ib" data-bv="zi" aria-label="${esc(t('zin'))}">${ico('zin')}</button>${canDl?`<button class="btn line sm bv-dlp" data-bv="dlp" title="${esc(TF.L5('Me 3 mm skaj për prerje','Mit 3 mm Rand zum Schneiden','With 3 mm bleed for trimming'))}">${ico('download')}<span>${esc(TF.L5('PDF për shtypshkronjën','PDF für die Druckerei','PDF for the print shop'))}</span></button><button class="btn sm" data-bv="dl">${ico('download')}<span>${esc(LB.download)}</span></button>`:''}</div>
    <div class="bv-stage"><div class="bv-book"></div></div>
    <div class="bv-nav"><button class="btn line sm" data-bv="p">${ico('chevl')}<span>${esc(LB.prev)}</span></button><input type="range" min="0" max="${n-1}" value="0" class="bv-r" aria-label="${esc(LB.page)}"><button class="btn line sm" data-bv="n"><span>${esc(LB.next)}</span>${ico('chev')}</button></div>`;
  document.body.appendChild(el);document.documentElement.classList.add('bv-open');
  const bk=el.querySelector('.bv-book'),stage=el.querySelector('.bv-stage');
  const spread=()=>wide()&&zoom===1?(i===0?[0]:[i%2?i:i-1,i%2?i+1:i].filter(x=>x<n)):[i];
  /* Vergrössern: in der Mitte bleiben; Blättern: oben links anfangen */
  let rNo=0;const render=async(dir,keepC)=>{const my=++rNo;const ids=spread();const sw=stage.clientWidth-24,sh=stage.clientHeight-24;const per=ids.length===2?2:1;
    const cx=stage.scrollWidth>stage.clientWidth?(stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth:.5,cy=stage.scrollHeight>stage.clientHeight?(stage.scrollTop+stage.clientHeight/2)/stage.scrollHeight:0;
    /* Handy quer: Seite breit zeigen und nach unten schieben lassen, wie ein Dokument */
    let scale=low()?Math.min(sw,560)/210*zoom:Math.max(1,Math.min(sw/(210*per),sh/297)*zoom);const dpr=Math.min(2.5,window.devicePixelRatio||1);
    const box=document.createElement('div');box.className='bv-sp2'+(dir?' flip-'+(dir>0?'n':'p'):'');
    for(const k of ids){const cv=document.createElement('canvas');cv.className='bv-pg';cv.dataset.k=k;cv.style.width=(210*scale)+'px';cv.style.height=(297*scale)+'px';box.appendChild(cv);await drawPage(book.rec[k],cv,scale*dpr);if(my!==rNo)return}
    bk.replaceChildren(box);el.querySelector('.bv-n').innerHTML=`<span class="bv-pw">${esc(LB.page)} </span>${ids.map(x=>x+1).join('–')} / ${n}`;el.querySelector('.bv-r').value=i;stage.classList.toggle('zoomed',zoom>1||low());stage.classList.toggle('low',low());
    if(low()&&zoom===1&&!keepC){stage.scrollTop=0;stage.scrollLeft=0}
    if(zoom>1){if(keepC){stage.scrollLeft=Math.max(0,cx*stage.scrollWidth-stage.clientWidth/2);stage.scrollTop=Math.max(0,cy*stage.scrollHeight-(cy?stage.clientHeight/2:0))}else{stage.scrollLeft=0;stage.scrollTop=0}}};
  const go=d=>{const st=wide()&&zoom===1?(i===0?1:2):1;let j=d>0?(i===0&&st===1&&wide()&&zoom===1?1:i+st):i-st;if(wide()&&zoom===1&&j>0&&j%2===0&&d<0)j=j;j=Math.max(0,Math.min(n-1,j));if(j!==i){i=j;render(d)}};
  let lay=null;const close=fromBack=>{if(!el.isConnected)return;el.remove();document.documentElement.classList.remove('bv-open');removeEventListener('keydown',key,true);if(lay){const f=lay;lay=null;if(fromBack!==true)f()}};
  lay=TF.layerOpen?TF.layerOpen('book',()=>{close(true);return true}):null;
  const key=e=>{if(document.querySelector('.dlg'))return;if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&e.target&&e.target.classList&&e.target.classList.contains('bv-r'))e.preventDefault();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);if(e.key==='Escape')close()};addEventListener('keydown',key,true);
  el.addEventListener('click',async e=>{const b=e.target.closest('[data-bv]');if(!b)return;const a=b.dataset.bv;
    if(a==='x')close();if(a==='n')go(1);if(a==='p')go(-1);if(a==='toc'&&book.tocPage){i=book.tocPage-1;render(-1)}if(a==='zi'){zoom=Math.min(3,zoom+.5);render(0,true)}if(a==='zo'){zoom=Math.max(1,zoom-.5);render(0,true)}
    /* Handy: ein Knopf, danach wählen (normales PDF oder Druckerei) */
    if(a==='dl'&&innerWidth<=1199&&!e.tfPick){TF.dialog({title:TF.L5('Cilin skedar do?','Welche Datei möchtest du?','Which file do you want?'),stack:true,body:`<p class="muted" style="margin:0">${esc(TF.L5('PDF: A4, për ta lexuar ose printuar në shtëpi. Shtypshkronja: me 3 mm skaj për prerje.','PDF: A4, zum Lesen oder zu Hause drucken. Druckerei: mit 3 mm Rand zum Schneiden.','PDF: A4, to read or print at home. Print shop: with 3 mm bleed for trimming.'))}</p>`,
      actions:[{label:TF.L5('PDF për shtypshkronjën','PDF für die Druckerei','PDF for the print shop'),kind:'line',icon:'download',fn:()=>{setTimeout(()=>dl('dlp',b),80)}},{label:TF.L5('Shkarko PDF','PDF herunterladen','Download PDF'),icon:'download',fn:()=>{setTimeout(()=>dl('dl',b),80)}}]});return}
    if(a==='dl'||a==='dlp')dl(a,b)});
  async function dl(a,b){const own=TF.askShare&&TF.askShare(),pr=a==='dlp',nm0=pr?pdfName.replace(/\.pdf$/i,'')+' - '+TF.L5('shtypshkronja','Druckerei','print shop')+'.pdf':pdfName;
    const out=async(mk,nm)=>{b.disabled=true;try{const bk=await mk();bkWm(bk);const d=pr?await bleedBook(bk):bk.doc;pdfMeta(d,nm);if(await TF.saveFile(nm,d.output('blob'))!==false)TF.confetti()}catch(x){console.warn(x);TF.toast(t('dlFail'),null,{err:1})}b.disabled=false};
    /* «Nur für mich»: eigenes Buch mit der Zeile PRIVAT, das offene bleibt, wie es ist */
    const priv=()=>out(async()=>own?privLn(await makeBook(()=>{})):book,own?TF.privName(nm0):nm0);
    const share=k=>out(()=>TF.withShare(async()=>{TF.bkOpen=k==='open';try{return await makeBook(()=>{})}finally{TF.bkOpen=false}}),k==='open'?TF.openName(nm0):nm0);
    if(TF.shareChoice)TF.shareChoice(share,priv,{book:1,noPriv:noPriv()});else priv()}
  el.querySelector('.bv-r').addEventListener('input',e=>{i=+e.target.value;render()});
  /* Zeile im Inhalt oder im Register getroffen: zur Seite springen und den Namen kurz zeigen */
  const flash=h=>{const cv=bk.querySelector(`canvas.bv-pg[data-k="${h.pg}"]`);if(!cv)return;const box=cv.parentElement;const f=document.createElement('i');f.className='bv-hl';const sx2=cv.clientWidth/210,sy2=cv.clientHeight/297;
    f.style.left=(cv.offsetLeft+h.x*sx2)+'px';f.style.top=(cv.offsetTop+h.y*sy2)+'px';f.style.width=(h.w*sx2)+'px';f.style.height=(h.h*sy2)+'px';box.appendChild(f);setTimeout(()=>f.remove(),2600);try{f.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}};
  const hitLink=e=>{const cv=e.target&&e.target.closest?e.target.closest('canvas.bv-pg'):null;if(!cv||!book.links)return false;const k=+cv.dataset.k;const r=cv.getBoundingClientRect();const mx=(e.clientX-r.left)/r.width*210,my=(e.clientY-r.top)/r.height*297;
    let best=null,bd=1e9;for(const l of book.links){if(l.pg!==k||mx<l.x-2||mx>l.x+l.w+2||my<l.y-1.6||my>l.y+l.h+1.6)continue;const d=Math.abs(my-(l.y+l.h/2));if(d<bd){bd=d;best=l}}
    if(!best)return false;i=Math.max(0,Math.min(n-1,best.to-1));render(1).then(()=>{if(best.hl)flash(best.hl)});return true};
  let tx0=null;stage.addEventListener('pointerdown',e=>{tx0=[e.clientX,e.clientY]},true);stage.addEventListener('pointerup',e=>{if(!tx0)return;const mv=Math.hypot(e.clientX-tx0[0],e.clientY-tx0[1]);tx0=null;if(mv<10&&hitLink(e)){sx=null;e.stopImmediatePropagation()}},true);
  /* Runde 8: zwei Finger vergrössern die Seite (1 bis 3), danach wird nicht geblättert; kurzes Wischen blättert richtig */
  let pinch=null,pinched=0;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  stage.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch={d:dist(e.touches),z:zoom};pinched=Date.now();sx=null;e.preventDefault()}},{passive:false});
  stage.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();const z=Math.max(1,Math.min(3,pinch.z*dist(e.touches)/pinch.d));bk.style.transformOrigin='center top';bk.style.transform=`scale(${(z/zoom).toFixed(3)})`;pinch.nz=z}},{passive:false});
  const pinchEnd=e=>{if(!pinch)return;if(e.touches&&e.touches.length>=2)return;const z=pinch.nz;pinch=null;pinched=Date.now();bk.style.transform='';if(z&&Math.abs(z-zoom)>.05){zoom=Math.round(z*4)/4;render(0,true)}};
  stage.addEventListener('touchend',pinchEnd);stage.addEventListener('touchcancel',pinchEnd);
  let sx=null,sy=null;stage.addEventListener('pointerdown',e=>{if(zoom>1||!e.isPrimary)return;sx=e.clientX;sy=e.clientY});stage.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Date.now()-pinched<600)return;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy))go(dx<0?1:-1);else if(!wide()&&Math.hypot(dx,dy)<10){const r=stage.getBoundingClientRect();go(e.clientX>r.left+r.width/2?1:-1)}});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>el.isConnected&&render(),200)});
  render()}
/* Karte im Buch: Umrisse aus «Unsere Reise», Farben der Vorlage, rund 300 Punkte pro Zoll. Volle Punkte: dorthin ging die Familie, leere Kreise: Herkunft laut Erzählung */
async function mapPic(st,F,mp,village){const G=window.TF_mapGeo;try{const fam=FAM[F];await Promise.all(['700 30px ','500 30px ','italic 500 30px '].map(x=>document.fonts.load(x+fam,'Shë–')));
  const k=1.87,cv=document.createElement('canvas');cv.width=1870;cv.height=1122;const c=cv.getContext('2d');c.setTransform(k,0,0,k,0,-15*k);
  const mx=(a,b,q)=>a.map((v,i)=>Math.round(b[i]+(v-b[i])*q)),rgb=a=>`rgb(${a.join(',')})`;
  c.fillStyle=rgb(mx(st.soft,st.page,.14));c.fillRect(0,0,1000,640);c.lineJoin='round';c.fillStyle=rgb(mx(st.gold,st.page,.24));c.strokeStyle=rgb(mx(st.gold,st.page,.6));c.lineWidth=.9;
  G.R().forEach(o=>{const p=new Path2D(o.r.map(r=>'M'+r.map(q=>G.p(q).map(v=>v.toFixed(1)).join(' ')).join('L')+'Z').join(''));c.fill(p);c.stroke(p)});
  const H=G.p([42.252,21.602]),S0=F==='IN'?.86:1;
  const tx=(s,x,y,sz,al,w,col)=>{c.font=`${w==='i'?'italic 500':w} ${sz*S0}px ${fam}`;c.textAlign=al;c.lineWidth=5;c.strokeStyle=rgb(mx(st.gold,st.page,.12));c.strokeText(s,x,y);c.fillStyle=rgb(col);c.fillText(s,x,y)};
  const to=[[50.1,8.7,'m',-34],[47.0,8.2,'m',-34],[48.2,16.37,'r',-32],[41.0,28.97,'m',-38],[40.08,29.51,'m',30]].map(([a,b,al,dy],i)=>{const [x,y]=G.p([a,b]);return {x,y,al,dy,n:mp.n[i],t:i<3?mp.y[0]:i===3?mp.y[1]:''}});
  c.strokeStyle=rgb(st.gold);c.lineWidth=2.6;to.forEach(o=>{c.beginPath();c.moveTo(H[0],H[1]);const d=Math.abs(o.x-H[0]);c.quadraticCurveTo((H[0]+o.x)/2+(o.x<H[0]?d*.12:0),Math.min(H[1],o.y)-(o.x<H[0]?d*.06:48),o.x,o.y);c.stroke()});
  to.forEach(o=>{c.beginPath();c.arc(o.x,o.y,6.5,0,7);c.fillStyle=rgb(st.acc);c.fill()});
  c.beginPath();c.arc(H[0],H[1],10,0,7);c.fillStyle=rgb(st.acc);c.fill();c.strokeStyle=rgb(st.gold);c.lineWidth=2.5;c.stroke();
  const from=[[42.07,19.51,'e',-13,-2],[42.08,20.42,'m',-4,-15],[40.72,19.56,'e',-13,7]].map(([a,b,al,dx,dy],i)=>{const [x,y]=G.p([a,b]);c.beginPath();c.arc(x,y,6,0,7);c.fillStyle=rgb(st.page);c.fill();c.strokeStyle=rgb(st.acc);c.lineWidth=2.2;c.stroke();return {x:x+dx,y:y+dy,al:al==='e'?'end':'center',n:mp.n[5+i]}});
  from.forEach(o=>tx(o.n,o.x,o.y,23,o.al,'i',st.ink));
  to.forEach(o=>{const r=o.al==='r',x=r?o.x+7:Math.max(108,Math.min(o.x,930)),al=r?'left':'center';tx(o.n,x,o.y+o.dy,26,al,700,st.ink);if(o.t)tx(o.t,x,o.y+o.dy+21,20,al,500,mx(st.ink,st.soft,.6))});
  tx(village,H[0]+16,H[1]+27,30,'left',700,st.ink);
  return cv.toDataURL('image/jpeg',.92)}catch(e){console.warn('Karte',e);return null}}
/* Geburtsorte nach Jahrzehnt bis 1999, ohne Namen; Gäste sehen es nicht */
const bornStat=(ids,village)=>{const L=BX().lind;if(!L||window.TF_dlMode==='none')return null;const n=[0,1,2,3,4,5].map(()=>[0,0,0]),v=TF.norm(village);
  ids.map(P).forEach(p=>{const y=p&&!p.hid&&+(p.by||String(p.bd||'').slice(0,4)),o=p&&TF.norm(String(p.pl||'').trim());if(!y||!o||y>1999)return;n[y<1950?0:Math.floor((y-1940)/10)][o.startsWith(v)?0:o.startsWith('kumanov')?1:2]++});
  return n.some(r=>r[0]+r[1]+r[2])?{...L,n}:null};
/* Erinnerungen der Familie: nur wer herunterladen darf (Gäste sehen sie nicht) */
const KUJ=()=>TF.L5('Kujtime','Erinnerungen','Memories');
const kujL=()=>window.TF_dlMode==='none'?[]:members().map(P).filter(p=>p&&!p.hid&&!(TF.bkOpen&&TF.alive(p))&&Array.isArray(p.kujtime)&&p.kujtime.some(k=>k&&String(k.tx||'').trim())).map(p=>({p,l:p.kujtime.filter(k=>k&&String(k.tx||'').trim())}));
async function makeBook(progress){FIX();
  const lib=await window.TF_loadJsPDF();const st=STY[B.style]||STY.filigran;const F=st.font;
  const raw=new lib.jsPDF({unit:'mm',format:'a4',compress:true});await addFonts(raw);try{raw.setProperties({author:'JS',creator:'Trungu Familjar · '+MADE()})}catch(e){}const REC=recorder(raw);const doc=REC.doc;const PW=210,PH=297,M=20;
  const fam=famName();const village=S.meta.village||'';const vg=village.replace(/ë$/,'ës').replace(/([^s])$/,'$1');
  const ids=members();const gens=generations(ids);const toc=[];const index=[];let pageNo=1;const links=[];
  /* ohne Namen: Kinder unter 18 und, solange der Jahrgang fehlt, Junge ab Generation 7 */
  const hidS=(n,l)=>(l||ids).some(id=>P(id)&&P(id).hid&&P(id).adu)?TF.L5(n===1?'1 person nuk tregohet këtu me emër, për mbrojtje.':`${n} persona nuk tregohen këtu me emër, për mbrojtje.`,n===1?'1 Person steht hier zum Schutz nicht mit Namen.':`${n} Personen stehen hier zum Schutz nicht mit Namen.`,n===1?'1 person is not named here, for privacy.':`${n} people are not named here, for privacy.`):TF.L5(n===1?'1 fëmijë ose i ri pa vit lindjeje nuk tregohet me emër.':`${n} fëmijë dhe të rinj pa vit lindjeje nuk tregohen me emër.`,n===1?'1 Kind oder junge Person ohne Jahrgang steht nicht mit Namen da.':`${n} Kinder und junge Personen ohne Jahrgang stehen nicht mit Namen da.`,n===1?'1 child or young person without a birth year is not shown by name.':`${n} children and young people without a birth year are not shown by name.`,n===1?'1 enfant ou jeune sans année de naissance n’est pas nommé.':`${n} enfants et jeunes sans année de naissance ne sont pas nommés.`,n===1?'1 bambino o giovane senza anno di nascita non è indicato per nome.':`${n} bambini e giovani senza anno di nascita non sono indicati per nome.`);
  const nHid=ids.filter(id=>P(id)&&P(id).hid).length;
  let curCol=null;const col=c=>{curCol=c;doc.setTextColor(c[0],c[1],c[2])};const fill=c=>doc.setFillColor(c[0],c[1],c[2]);const draw=c=>doc.setDrawColor(c[0],c[1],c[2]);
  const T=(s,x,y,o)=>doc.text(SAFE(s),x,y,o);
  const corner=(x,y,sx,sy,c)=>{draw(c);doc.setLineWidth(0.35);doc.line(x,y,x+9*sx,y);doc.line(x,y,x,y+9*sy);doc.setLineWidth(0.25);doc.line(x+2*sx,y+2*sy,x+6*sx,y+2*sy);doc.line(x+2*sx,y+2*sy,x+2*sx,y+6*sy);fill(c);doc.circle(x+9.6*sx,y,0.7,'F');doc.circle(x,y+9.6*sy,0.7,'F');doc.circle(x+3.6*sx,y+3.6*sy,0.9,'F')};
  const mix=(c,b,a)=>c.map((v,i)=>Math.round(b[i]+(v-b[i])*a));
  const star=(x,y,r)=>{doc.triangle(x-r,y,x,y-r*1.6,x+r,y,'F');doc.triangle(x-r,y,x,y+r*1.6,x+r,y,'F');doc.triangle(x,y-r,x+r*1.6,y,x,y+r,'F');doc.triangle(x,y-r,x-r*1.6,y,x,y+r,'F')};
  const qilimBand=(i,c1,c2,bg)=>{const w=4.6;draw(c1);doc.setLineWidth(0.5);doc.rect(i,i,PW-2*i,PH-2*i);doc.rect(i+w,i+w,PW-2*(i+w),PH-2*(i+w));
    const dia=(x,y,r,c)=>{fill(c);doc.triangle(x-r,y,x,y-r,x+r,y,'F');doc.triangle(x-r,y,x,y+r,x+r,y,'F')};const step=5.2,r=1.75,m=i+w/2;
    /* ganze Rauten, auf jeder Seite gleichmässig verteilt */
    const row=(len,f)=>{const a=len-2*(i+w),n=Math.floor(a/step),s0=i+w+(a-(n-1)*step)/2;for(let k=0;k<n;k++)f(s0+k*step,k%2?c2:c1)};
    row(PW,(x,c)=>{dia(x,m,r,c);dia(x,PH-m,r,c)});row(PH,(y,c)=>{dia(m,y,r,c);dia(PW-m,y,r,c)});
    [[m,m],[PW-m,m],[m,PH-m],[PW-m,PH-m]].forEach(([x,y])=>{fill(c1);doc.rect(x-2.3,y-2.3,4.6,4.6,'F');dia(x,y,1.6,bg)})};
  const deco=(title)=>{fill(st.page);doc.rect(0,0,PW,PH,'F');
    if(st.frame==='filigree'){draw(st.gold);doc.setLineWidth(0.6);doc.rect(9,9,PW-18,PH-18);doc.setLineWidth(0.2);doc.rect(11,11,PW-22,PH-22);
      corner(11,11,1,1,st.gold);corner(PW-11,11,-1,1,st.gold);corner(11,PH-11,1,-1,st.gold);corner(PW-11,PH-11,-1,-1,st.gold)}
    else if(st.frame==='qilim')qilimBand(9,st.acc,st.gold,st.page);
    else if(st.frame==='aquarell'){[[18,20,26,st.acc,.10],[34,10,18,st.gold,.14],[PW-20,PH-22,30,st.acc,.09],[PW-38,PH-12,16,st.gold,.13],[PW-14,30,12,st.gold,.10],[16,PH-40,14,st.acc,.08]].forEach(([x,y,r,c,a])=>{fill(mix(c,st.page,a));doc.circle(x,y,r,'F');fill(mix(c,st.page,a*1.6));doc.circle(x+r*.25,y-r*.15,r*.55,'F')});draw(mix(st.acc,st.page,.45));doc.setLineWidth(0.25);doc.rect(12,12,PW-24,PH-24)}
    else if(st.frame==='leder'){draw(st.acc);doc.setLineWidth(0.7);doc.rect(9,9,PW-18,PH-18);draw(st.gold);doc.setLineWidth(0.25);doc.rect(11.2,11.2,PW-22.4,PH-22.4);corner(11.2,11.2,1,1,st.gold);corner(PW-11.2,11.2,-1,1,st.gold);corner(11.2,PH-11.2,1,-1,st.gold);corner(PW-11.2,PH-11.2,-1,-1,st.gold)}
    else if(st.frame==='stars'){draw(st.acc);doc.setLineWidth(0.4);doc.rect(10,10,PW-20,PH-20);fill(st.gold);[[10,10],[PW-10,10],[10,PH-10],[PW-10,PH-10]].forEach(([x,y])=>star(x,y,2.2));fill(mix(st.acc,st.page,.5));[[PW/2,10],[PW/2,PH-10],[10,PH/2],[PW-10,PH/2]].forEach(([x,y])=>star(x,y,1.3))}
    else{draw(st.gold);doc.setLineWidth(0.5);doc.rect(10,10,PW-20,PH-20);doc.setLineWidth(0.18);doc.rect(12,12,PW-24,PH-24);fill(st.gold);[[12,12],[PW-12,12],[12,PH-12],[PW-12,PH-12]].forEach(([x,y])=>{doc.triangle(x-1.6,y,x,y-1.6,x+1.6,y,'F');doc.triangle(x-1.6,y,x,y+1.6,x+1.6,y,'F')})}
    if(title){doc.setFont(F,'italic');doc.setFontSize(9);col(st.soft);T(title,PW/2,18.5,{align:'center'})}
    /* Qilim: das Muster ist breiter, darum etwas höher */const fy=st.frame==='qilim'?PH-17.2:PH-15;doc.setFont(F,'normal');doc.setFontSize(9.5);col(st.soft);T(String(pageNo),PW/2,fy,{align:'center'});doc.setFontSize(7.5);T(MADE(),PW-24,fy,{align:'right'})};
  const newPage=(title)=>{const f0=doc.getFont(),s0=doc.getFontSize(),c0=curCol;doc.addPage('a4','p');pageNo++;deco(title);doc.setFont(f0.fontName,f0.fontStyle);doc.setFontSize(s0);if(c0)col(c0)};
  const ornament=(y,c)=>{c=c||st.gold;const cx=PW/2;draw(c);doc.setLineWidth(0.3);doc.line(cx-30,y,cx-9,y);doc.line(cx+9,y,cx+30,y);doc.setLineWidth(0.35);doc.circle(cx-4.5,y,2.2);doc.circle(cx+4.5,y,2.2);fill(st.acc);doc.circle(cx,y,0.9,'F');fill(c);doc.circle(cx-9,y,0.7,'F');doc.circle(cx+9,y,0.7,'F')};
  let WM=null;try{WM=await window.TF_toData((window.TF_AS||(x=>x))('art/wm_ink.png'))}catch(e){}
  const wm=(yFrom)=>{if(!WM)return;const avail=(PH-24)-yFrom-6;if(avail<62)return;const ar=900/711;let h=Math.min(avail,120),w=h*ar;if(w>PW-2*M-10){w=PW-2*M-10;h=w/ar}try{doc.addImage(WM,'PNG',PW/2-w/2,PH-24-h,w,h)}catch(e){}};
  const para=(txt,x,y,w,size,lh)=>{doc.setFontSize(size);const lines=doc.splitTextToSize(SAFE(txt),w);lines.forEach((l,i)=>doc.text(l,x,y+i*lh));return y+lines.length*lh};

  /* Umschlag */
  progress&&progress(t('bk_cover'));
  const coverFrame=()=>{
  fill(st.cover);doc.rect(0,0,PW,PH,'F');
  if(st.frame==='filigree'){draw(st.coverInk);doc.setLineWidth(0.9);doc.rect(10,10,PW-20,PH-20);doc.setLineWidth(0.25);doc.rect(12.5,12.5,PW-25,PH-25);corner(12.5,12.5,1,1,st.coverInk);corner(PW-12.5,12.5,-1,1,st.coverInk);corner(12.5,PH-12.5,1,-1,st.coverInk);corner(PW-12.5,PH-12.5,-1,-1,st.coverInk)}
  if(st.frame==='qilim')qilimBand(8,st.coverInk,st.gold,st.cover);
  else if(st.frame==='leder'){draw(st.coverInk);doc.setLineWidth(1.1);doc.rect(9,9,PW-18,PH-18);doc.setLineWidth(0.3);doc.rect(12.5,12.5,PW-25,PH-25);doc.setLineDashPattern([0.6,1.4],0);doc.rect(15,15,PW-30,PH-30);doc.setLineDashPattern([],0);corner(12.5,12.5,1,1,st.coverInk);corner(PW-12.5,12.5,-1,1,st.coverInk);corner(12.5,PH-12.5,1,-1,st.coverInk);corner(PW-12.5,PH-12.5,-1,-1,st.coverInk)}
  else if(st.frame==='stars'){let sd=11;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};fill(st.coverInk);for(let k=0;k<90;k++){const x=8+rnd()*(PW-16),y=8+rnd()*(PH-16);if(y>150&&y<240)continue;doc.circle(x,y,rnd()*.45+.15,'F')}fill(st.gold);[[30,40],[PW-34,58],[44,PH-60],[PW-40,PH-44]].forEach(([x,y])=>star(x,y,1.6));draw(st.gold);doc.setLineWidth(0.5);doc.rect(10,10,PW-20,PH-20)}
  else if(st.frame==='aquarell'){[[30,40,40,st.acc,.18],[PW-28,70,30,st.gold,.22],[40,PH-50,34,st.gold,.2],[PW-36,PH-36,44,st.acc,.14]].forEach(([x,y,r,c,a])=>{fill(mix(c,st.cover,a));doc.circle(x,y,r,'F');fill(mix(c,st.cover,a*1.5));doc.circle(x+r*.3,y-r*.2,r*.5,'F')});draw(mix(st.acc,st.cover,.5));doc.setLineWidth(0.4);doc.rect(12,12,PW-24,PH-24)}
  else if(st.frame!=='filigree'){draw(st.gold);doc.setLineWidth(0.6);doc.rect(10,10,PW-20,PH-20);doc.setLineWidth(0.2);doc.rect(12.5,12.5,PW-25,PH-25)}
  };coverFrame();
  const oy=30;
  /* eigenes Foto im richtigen Verhältnis, mittig über dem Titel; der Rahmen passt sich an */
  if(coverPhoto){try{const ar=coverAR||1.43;const w=Math.min(120,125*ar),h=w/ar;const x0=PW/2-w/2,y0=oy+8+Math.max(0,(125-h)/2-10);doc.addImage(coverPhoto,'JPEG',x0,y0,w,h);draw(st.coverInk);doc.setLineWidth(0.8);doc.rect(x0,y0,w,h)}catch(e){}}
  else{try{const im=await window.TF_artData(st.art);const ar=st.art==='gold'?1056/1024:st.art==='ink'?1296/1024:1316/1024;const w=st.plate?112:150,h=w/ar;const x0=PW/2-w/2,y0=oy+(st.plate?6:0);
    doc.addImage(im,'JPEG',x0,y0,w,h);if(st.plate){draw(st.coverInk);doc.setLineWidth(0.9);doc.rect(x0-2.5,y0-2.5,w+5,h+5);doc.setLineWidth(0.25);doc.rect(x0-4.2,y0-4.2,w+8.4,h+8.4)}}catch(e){}}
  const LB=BL();const fitSize=(txt,max,minS,w)=>{let z=max;doc.setFontSize(z);while(z>minS&&doc.getTextWidth(SAFE(txt))>w){z-=1;doc.setFontSize(z)}return z};
  col(st.coverInk);doc.setFont(F,'normal');doc.setFontSize(24);T(LB.bookOf,PW/2,180,{align:'center'});
  doc.setFont(F,'bold');fitSize(famsTitle(),40,24,PW-40);T(famsTitle(),PW/2,198,{align:'center'});ornament(207,st.coverInk);
  doc.setFont(F,'italic');doc.setFontSize(16);T(LB.fis+' '+fisName(),PW/2,218,{align:'center'});
  doc.setFont(F,'normal');doc.setFontSize(11);const dt=new Date();const nG=gens.length;
  T(`${nG} ${nG===1?LB.g1:LB.gN} · ${ids.length} ${ids.length===1?LB.m1:LB.mN} · ${dateL(dt.getDate(),dt.getMonth()+1,dt.getFullYear())}`,PW/2,228,{align:'center'});
  doc.setFont(F,'italic');doc.setFontSize(13);T(LB.archive+' · '+LB.village+' '+village,PW/2,PH-52,{align:'center'});
  doc.setFont(F,'normal');doc.setFontSize(10.5);if(B.author)T(LB.by+' '+B.author,PW/2,PH-42,{align:'center'});
  if(!B.author||B.author!==((S.meta||{}).author||'')){doc.setFont(F,'normal');doc.setFontSize(9);T(MADE(),PW/2,PH-32,{align:'center'})}

  /* Inhalt (wird am Ende gefüllt) */
  newPage('');const tocPage=pageNo;

  /* Chronik des Dorfes */
  let HAL=null;{const AS=window.TF_AS||(x=>x),col=st.photo==='color';try{HAL=await window.TF_toData(AS('art/halil_'+(col?'color':'sepia')+'.jpg'))}catch(e){}
    if(!HAL&&!col){try{HAL=await sepiaOf(await window.TF_toData(AS('art/halil_color.jpg')))}catch(e){}}}
  if(B.village){newPage('');progress&&progress(t('bk_village'));const ct=LB.chron+' '+village;toc.push([ct,pageNo]);
    col(st.ink);doc.setFont(F,'bold');doc.setFontSize(22);T(ct,PW/2,44,{align:'center'});ornament(52);
    doc.setFont(F,'italic');col(st.ink);let y=para(BX().village(village),M+6,66,PW-2*M-12,11.5,6)+6;
    const need=h=>{if(y+h>PH-30){newPage(ct);y=34}};
    BX().chron.forEach(([h,ps],si)=>{need(26);doc.setFont(F,'bold');doc.setFontSize(14.5);col(st.acc);T(h,M+6,y);draw(st.gold);doc.setLineWidth(0.2);doc.line(M+6,y+2.2,M+6+Math.min(90,doc.getTextWidth(SAFE(h))+6),y+2.2);y+=9;
      if(si===6){doc.setFont(F,'italic');doc.setFontSize(9.5);col(st.soft);y=para('* '+LB.legend,M+6,y,PW-2*M-12,9.5,4.6)+2.5}
      /* Inter (Modern, Mesnatë) läuft breiter: etwas enger setzen, damit die Chronik nicht mit drei Zeilen auf eine neue Seite rutscht */
      const PF=F==='IN'?10.5:11.2,PLH=F==='IN'?5.3:5.7;
      ps.forEach(pp=>{doc.setFont(F,'normal');col(st.ink);doc.setFontSize(PF);const lines=doc.splitTextToSize(SAFE(pp),PW-2*M-12);let i=0;
        while(i<lines.length){need(12);const room=Math.max(1,Math.floor((PH-30-y)/PLH));let n=Math.min(room,lines.length-i);const rest=lines.length-i-n;
          /* nie eine einzelne Zeile allein auf einer Seite */if(rest>0&&y>34&&(n<2||(rest===1&&n<3))){newPage(ct);y=34;continue}if(rest===1&&n>2)n--;
          lines.slice(i,i+n).forEach((l,k)=>doc.text(l,M+6,y+k*PLH));y+=n*PLH;i+=n;if(i<lines.length){newPage(ct);y=34}}y+=F==='IN'?2.4:3});y+=F==='IN'?4:5});
    /* Karte der Wege: hat sie unten keinen Platz, bekommt sie eine eigene Seite */
    const LI=bornStat(ids,village),LN=F==='IN',lt=LI?doc.setFont(F,'normal')&&doc.setFontSize(LN?10:11.2)&&doc.splitTextToSize(SAFE(LI.x),PW-2*M-12):[],lc=LI?doc.setFont(F,'italic')&&doc.setFontSize(LN?8.4:9.6)&&doc.splitTextToSize(SAFE(LI.c),PW-2*M-12):[],lh1=LN?5.1:5.5,lh2=LN?4:4.4,liH=LI?14+lt.length*lh1+LI.n.length*7.1+10+lc.length*lh2:0;
    let mw=Math.min(PW-2*M-12,(PH-27-y-21-liH)/.6);if(BX().map&&window.TF_mapGeo){const own=mw<(LI?115:125);if(own){wm(y);newPage(ct);y=36;mw=Math.min(PW-2*M-12,(PH-27-y-15-liH)/.6)}else y+=2;const mp=BX().map;const im=await mapPic(st,F,mp,village);if(im){doc.setFont(F,'bold');doc.setFontSize(14.5);col(st.acc);T(mp.t,M+6,y);draw(st.gold);doc.setLineWidth(0.2);doc.line(M+6,y+2.2,M+6+Math.min(90,doc.getTextWidth(SAFE(mp.t))+6),y+2.2);y+=7;
      const w=mw,h=w*.6,x0=PW/2-w/2;doc.addImage(im,'JPEG',x0,y,w,h);draw(st.gold);doc.setLineWidth(0.5);doc.rect(x0-1,y-1,w+2,h+2);y+=h+6;doc.setFont(F,'italic');doc.setFontSize(F==='IN'?8.6:9.8);col(st.soft);T(mp.c,x0,y);y+=6;
      /* Wo wir geboren wurden: Balken aus den Angaben im Baum */
      if(LI){y+=6;const X0=M+6,W=PW-2*M-12;doc.setFont(F,'bold');doc.setFontSize(14.5);col(st.acc);T(LI.t,X0,y);draw(st.gold);doc.setLineWidth(0.2);doc.line(X0,y+2.2,X0+Math.min(90,doc.getTextWidth(SAFE(LI.t))+6),y+2.2);y+=8;
        doc.setFont(F,'normal');doc.setFontSize(LN?10:11.2);col(st.ink);lt.forEach(l=>{doc.text(l,X0,y);y+=lh1});y+=2;
        const C=[st.acc,st.gold,mix(st.soft,st.page,.42)],TC=[st.page,st.ink,st.ink],bx=X0+(LN?29:27),mx=Math.max(...LI.n.map(r=>r[0]+r[1]+r[2])),bw=W-(bx-X0);
        LI.n.forEach((r,i)=>{doc.setFont(F,'normal');doc.setFontSize(LN?9:10.5);col(st.ink);T(LI.d[i],bx-3,y+1.6,{align:'right'});let x=bx;r.forEach((v,k)=>{if(!v)return;const w=v/mx*bw;fill(C[k]);doc.rect(x,y-2.3,w-.3,5.4,'F');if(w>4){doc.setFont(F,'bold');doc.setFontSize(LN?8:9.5);col(TC[k]);T(String(v),x+w/2-.15,y+1.5,{align:'center'})}x+=w});y+=7.1});
        y+=1;doc.setFont(F,'normal');doc.setFontSize(LN?8.8:10.2);let x=bx;LI.l.forEach((s,k)=>{fill(C[k]);doc.rect(x,y-2.4,3,3,'F');col(st.ink);T(s,x+4.4,y);x+=doc.getTextWidth(SAFE(s))+12});y+=6;
        doc.setFont(F,'italic');doc.setFontSize(LN?8.4:9.6);col(st.soft);lc.forEach(l=>{doc.text(l,X0,y);y+=lh2})}
      if(own)wm(y)}}
    const [hh,hps,hsrc]=BX().halil;newPage(hh);toc.push([hh,pageNo,1]);y=36;col(st.acc);doc.setFont(F,'bold');doc.setFontSize(19);T(hh,PW/2,y,{align:'center'});ornament(y+7);y+=16;
    if(HAL){const w=62,h=w*1.25,x0=PW/2-w/2;try{doc.addImage(HAL,'JPEG',x0,y,w,h);draw(st.gold);doc.setLineWidth(0.6);doc.rect(x0-1.6,y-1.6,w+3.2,h+3.2);doc.setLineWidth(0.18);doc.rect(x0-3.2,y-3.2,w+6.4,h+6.4)}catch(e){}
      y+=h+8;doc.setFont(F,'italic');doc.setFontSize(10);col(st.soft);T(LB.photoCap,PW/2,y,{align:'center'});y+=9}
    hps.forEach(pp=>{doc.setFont(F,'normal');col(st.ink);doc.setFontSize(11);const lines=doc.splitTextToSize(SAFE(pp),PW-2*M-12);lines.forEach(l=>{need(6);doc.text(l,M+6,y);y+=5.5});y+=2.8});
    doc.setFont(F,'italic');doc.setFontSize(9.5);col(st.soft);need(8);T(hsrc,PW-M-6,y+2,{align:'right'});y+=12;
    if(BX().aboutAdd&&BX().aboutAdd.hal){doc.setFont(F,'normal');col(st.ink);doc.setFontSize(11);doc.splitTextToSize(SAFE(BX().aboutAdd.hal),PW-2*M-12).forEach(l=>{need(6);doc.text(l,M+6,y);y+=5.5});y+=6}
    wm(y)}

  /* Familie und Zeit: links Familie und Dorf, rechts die Welt; voller Punkt = mit Quelle, leerer Kreis = erzählt */
  if(B.village&&BX().zeit){const Z=BX().zeit,IN=F==='IN',fs=IN?9.4:11.4,lh=IN?4.3:4.7,gx=15,cx=PW/2,wS=PW/2-gx-M-2,zc=famCounts(ids);newPage('');toc.push([Z.t,pageNo]);
    col(st.ink);doc.setFont(F,'bold');doc.setFontSize(22);T(Z.t,cx,38,{align:'center'});ornament(46);
    doc.setFont(F,'italic');doc.setFontSize(IN?10:12);col(st.acc);T(Z.h[0],cx-gx-5,57,{align:'right'});T(Z.h[1],cx+gx+5,57);
    doc.setFontSize(fs);const fl=s=>FILL(s).replace('{n}',zc.n).replace('{g}',zc.g);
    const rows=Z.r.map(([y,a,as,b,bs])=>{const q=(s,k)=>{doc.setFont(F,k<0?'italic':'normal');return s?doc.splitTextToSize(SAFE(fl(s)),wS):[]};doc.setFont(F,'bold');const Y=doc.splitTextToSize(SAFE(y),2*gx-6),l=q(a,as),r=q(b,bs);return {Y,l,r,as,bs,h:Math.max(Y.length,l.length,r.length)*lh}});
    const y0=66,y1=PH-38,sum=rows.reduce((s,r)=>s+r.h,0),gap=Math.max(1.5,Math.min(8,(y1-y0-sum)/rows.length));let y=y0;
    rows.forEach((r,i)=>{const Yh=r.Y.length*lh;if(i<rows.length-1){draw(st.gold);doc.setLineWidth(0.3);doc.line(cx,y-lh+Yh+1.4,cx,y+r.h+gap-lh+.4)}
      doc.setFont(F,'bold');doc.setFontSize(fs);col(st.acc);r.Y.forEach((l,j)=>doc.text(l,cx,y+j*lh,{align:'center'}));
      const dot=(x,k)=>{if(k<0)return;fill(st.acc);draw(st.acc);doc.setLineWidth(0.35);if(k)doc.circle(x,y-1.2,1.05,'F');else doc.circle(x,y-1.2,1.05,'S')};
      col(st.ink);if(r.l.length){doc.setFont(F,r.as<0?'italic':'normal');r.l.forEach((l,j)=>doc.text(l,cx-gx-5,y+j*lh,{align:'right'}));dot(cx-gx-1.6,r.as)}
      if(r.r.length){doc.setFont(F,r.bs<0?'italic':'normal');r.r.forEach((l,j)=>doc.text(l,cx+gx+5,y+j*lh));dot(cx+gx+1.6,r.bs)}
      y+=r.h+gap});
    doc.setFont(F,'italic');doc.setFontSize(IN?8.6:10);col(st.soft);{const w0=doc.getTextWidth(SAFE(Z.l[0])),w1=doc.getTextWidth(SAFE(Z.l[1])),tot=w0+w1+18;let x=cx-tot/2;const yy=PH-28;fill(st.acc);draw(st.acc);doc.setLineWidth(0.35);doc.circle(x+1,yy-1.1,1.05,'F');T(Z.l[0],x+4,yy);x+=4+w0+10;doc.circle(x+1,yy-1.1,1.05,'S');T(Z.l[1],x+4,yy)}}

  /* Die Familien */
  newPage('');const ftl=LB.trungu+' '+famsTitle();toc.push([ftl,pageNo]);
  col(st.ink);doc.setFont(F,'bold');doc.setFontSize(24);T(LB.trungu,PW/2,54,{align:'center'});fitSize(famsTitle(),22,14,PW-40);T(famsTitle(),PW/2,65,{align:'center'});ornament(73);
  doc.setFont(F,'normal');doc.setFontSize(12);col(st.soft);const fc=famCounts(ids);T(`${LB.fis} ${fisName()} · ${fc.g} ${LB.gN} · ${fc.n} ${LB.mN} · ${LB.village} ${village}`,PW/2,83,{align:'center'});
  col(st.ink);let y0=100;BX().trungu(fc).forEach(pp=>{y0=para(pp,M+10,y0,PW-2*M-20,12,6.4)+4});
  const r=P(D().root);if(r){y0+=2;doc.setFont(F,'italic');y0=para(LB.from.replace('{0}',TF.fullName(r)),M+10,y0,PW-2*M-20,12,6.4)}wm(y0);

  /* Kleine Porträts der Vorfahren */
  if(B.village&&BX().portr){const O=BX().portr;newPage('');toc.push([O.t,pageNo]);col(st.ink);doc.setFont(F,'bold');doc.setFontSize(22);T(O.t,PW/2,44,{align:'center'});ornament(52);let y=70;const pf=F==='IN'?10.5:11.5,pl=F==='IN'?5.4:5.9;
    O.l.forEach(([h,s])=>{doc.setFont(F,'bold');doc.setFontSize(14.5);col(st.acc);T(h,M+6,y);draw(st.gold);doc.setLineWidth(0.2);doc.line(M+6,y+2.2,M+6+Math.min(110,doc.getTextWidth(SAFE(h))+6),y+2.2);y+=9;doc.setFont(F,'normal');col(st.ink);y=para(s,M+6,y,PW-2*M-12,pf,pl)+8});wm(y)}

  /* Über uns */
  if(B.about){newPage('');toc.push([LB.about,pageNo]);let y=64;col(st.ink);doc.setFont(F,'bold');doc.setFontSize(22);T(LB.about,PW/2,44,{align:'center'});ornament(52);
    let JET=null;try{JET=await window.TF_toData((window.TF_AS||(x=>x))('art/jeton.jpg'))}catch(e){}
    if(JET){const w=40,x0=PW/2-w/2,y0=64;try{doc.addImage(JET,'JPEG',x0,y0,w,w);draw(st.gold);doc.setLineWidth(0.6);doc.rect(x0-1.6,y0-1.6,w+3.2,w+3.2);doc.setLineWidth(0.18);doc.rect(x0-3.2,y0-3.2,w+6.4,w+6.4);y=y0+w+14}catch(e){}}
    const AD=BX().aboutAdd;const famW=s=>AD?String(s).replace('{FAM}',window.TF_dlMode==='none'?AD.guest:AD.fam):String(s).replace(' {FAM}','');
    BX().about.forEach(([h,ps],ai)=>{ps=ps.map(famW);if(y>PH-75||ai===1){newPage(LB.about);y=34}if(ai===1)toc.push([h,pageNo,1]);doc.setFont(F,'bold');doc.setFontSize(15);col(st.ink);y=para(h,M+4,y,PW-2*M-8,15,7)+3;doc.setFont(F,'normal');col(st.ink);ps.forEach(pp=>{if(y>PH-40){newPage(LB.about);y=34}y=para(pp,M+4,y,PW-2*M-8,10.8,5.4)+3.2});y+=6})}

  /* Baum als Bild: A4 hoch, Baum oben, Übersicht der Generationen unten */
  if(B.tree&&window.TF_poster){progress&&progress(t('bk_tree'));try{
    const PO=window.TF_poster.O;const keep={...PO};Object.assign(PO,{d3:false,lay:'crown',tpl:st.tree,names:'first',years:false,fam:'all',alive:false,scope:B.scope==='village'?'village':'all',depth:5,photoPos:'none',photos:false,unnamed:true,bare:true});
    let canvas;try{canvas=(await window.TF_poster.raster()).canvas}finally{Object.keys(PO).forEach(k=>delete PO[k]);Object.assign(PO,keep)}
    newPage(`${LB.bookOf} · ${LB.tree}`);toc.push([LB.tree,pageNo]);
    col(st.ink);doc.setFont(F,'bold');doc.setFontSize(22);T(LB.tree,PW/2,34,{align:'center'});ornament(41);
    const ar=canvas.width/canvas.height;let w=PW-2*M,h=w/ar;if(h>140){h=140;w=h*ar}const ix=PW/2-w/2,iy=48;
    doc.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',ix,iy,w,h);draw(st.gold);doc.setLineWidth(0.5);doc.rect(ix-1.5,iy-1.5,w+3,h+3);doc.setLineWidth(0.15);doc.rect(ix-3,iy-3,w+6,h+6);
    /* nur fünf Generationen im Bild, damit man die Namen lesen kann */
    const mxG=Math.max(...gens.filter(G=>G.ids.some(id=>!P(id).hid)).map(G=>G.no));let y=iy+h+7;if(mxG>5){doc.setFont(F,'italic');doc.setFontSize(9.5);col(st.soft);T(TF.L5(`Në pemë janë brezat I–V. Brezat VI–${ROM(mxG)} ${nHid?'vijojnë':'janë të plotë'} në faqet e tjera.`,`Im Bild stehen die Generationen I–V. Die Generationen VI–${ROM(mxG)} ${nHid?'folgen':'stehen vollständig'} auf den nächsten Seiten.`,`The picture shows generations I–V. Generations VI–${ROM(mxG)} ${nHid?'follow':'are listed in full'} on the next pages.`,`L’image montre les générations I à V. Les générations VI à ${ROM(mxG)} ${nHid?'figurent':'figurent en entier'} dans les pages suivantes.`,`L’immagine mostra le generazioni I–V. Le generazioni VI–${ROM(mxG)} ${nHid?'proseguono':'sono complete'} nelle pagine seguenti.`),PW/2,y,{align:'center'})}
    y+=9;doc.setFont(F,'bold');doc.setFontSize(13);col(st.acc);T(LB.gens,M+4,y);T(LB.members,PW-M-4,y,{align:'right'});y+=3;draw(st.gold);doc.setLineWidth(0.3);doc.line(M+4,y,PW-M-4,y);y+=6.5;
    const rowH=Math.min(9,(PH-30-y)/Math.max(1,gens.length));
    /* Namen erst nach dem längsten Wort «Generation …» beginnen, in jeder Sprache und Schrift */
    doc.setFont(F,'bold');doc.setFontSize(11);const labW=Math.max(...gens.map(G=>doc.getTextWidth(SAFE(LB.gen+' '+ROM(G.no)))));const nx=M+4+labW+5;
    gens.forEach(G=>{const names=G.groups.flatMap(g=>g.ids).filter(id=>!P(id).hid).map(id=>P(id).n);let nm=names.slice(0,6).join(', ')+(names.length>6?' …':'');
      doc.setFont(F,'bold');doc.setFontSize(11);col(st.ink);T(LB.gen+' '+ROM(G.no),M+4,y);doc.setFont(F,'normal');doc.setFontSize(9.5);col(st.soft);
      const nl=doc.splitTextToSize(SAFE(nm),PW-M-16-nx)[0]||'';doc.text(nl,nx,y);doc.setFont(F,'bold');doc.setFontSize(11);col(st.ink);T(String(G.ids.length),PW-M-4,y,{align:'right'});
      draw(st.line||st.gold);doc.setLineWidth(0.1);doc.line(M+4,y+2.6,PW-M-4,y+2.6);y+=rowH});
  }catch(e){console.error(e)}}

  /* Generationen: laufen ohne Leerseiten weiter. Eine Generation, die auf eine Seite passt, wird nicht geteilt;
     kein Eintrag wird geteilt, eine Überschrift bleibt bei ihrem ersten Namen. Erst wird die Aufteilung geplant (ohne zu zeichnen),
     dann gezeichnet: Seiten, die nur ganze Generationen tragen, werden gleichmässig verteilt. Die Kopfzeile kommt am Schluss pro Seite. */
  const colW=(PW-2*M-8)/2;const top=30,bottom=PH-28;const HEAD0=32,GAP=16;/* Zeile zu den Kindern: 5 mm mehr bis zum ersten Namen */const headOf=G=>HEAD0+(G.ids.some(id=>P(id)&&P(id).hid)?5:0);
  /* gedruckt gut lesbar: Cormorant ist fein, darum grösser und dunkler; Inter reicht so */
  const ES=F==='CG'?{n:11.5,l:10.2,nh:4.9,lh:4.2,gap:2.6,c:mix(st.ink,st.soft,.75)}:{n:10.5,l:8.8,nh:4.6,lh:3.9,gap:3.4,c:st.soft};
  const measure=e=>{doc.setFont(F,'bold');doc.setFontSize(ES.n);const hl=doc.splitTextToSize(SAFE(e.head),colW);doc.setFont(F,'normal');doc.setFontSize(ES.l);
    const bl=e.lines.flatMap(l=>doc.splitTextToSize(SAFE(l),colW-3));return {hl,bl,h:hl.length*ES.nh+bl.length*ES.lh+ES.gap}};
  const fill2=(blocks,from,lim)=>{let j=from,hmax=0;for(let k=0;k<2;k++){let h=0;while(j<blocks.length&&(h===0||h+blocks[j].h<=lim)){h+=blocks[j].h;j++}hmax=Math.max(hmax,h)}return {done:j>=blocks.length,h:hmax}};
  const balH=(blocks,avail)=>{let tot=0;blocks.forEach(b=>tot+=b.h);for(let lim=Math.ceil(tot/2);lim<=avail;lim+=0.5){const r=fill2(blocks,0,lim);if(r.done)return r.h}return Infinity};
  const mkGB=()=>gens.map(G=>{const blocks=[];for(const grp of G.groups)grp.ids.filter(id=>!P(id).hid).forEach((id,k,arr)=>{const m=measure(entry(id));const gh=k===0&&grp.parent?(P(grp.parent).hid&&P(grp.parent).adu?TF.L5('Fëmijët e një anëtari të familjes','Kinder von einem Familienmitglied','Children of a family member'):TF.lang==='sq'?`Fëmijët e ${TF.fullGen(P(grp.parent))}`:(TF.frEl?TF.frEl(LB.kidsOf.replace('{0}',TF.fullName(P(grp.parent)))):LB.kidsOf.replace('{0}',TF.fullName(P(grp.parent))))):null;
      blocks.push({id,m,gh,gp:gh?grp.parent:null,h:(gh?6:0)+m.h+(k===arr.length-1?1.5:0)})});return {G,blocks}}).filter(x=>x.blocks.length);let GB=mkGB();
  const hdr={};
  const drawEntry=(b,x,y,G)=>{
    if(b.gh){doc.setFont(F,'italic');doc.setFontSize(9.5);col(st.acc);let gf=9.5;
      /* rechts die Seite der Mutter oder des Vaters, zum Antippen */const pe=b.gp&&index.find(e=>e[4]===b.gp&&!e[5]);if(pe&&pe[2]!==pageNo){const s=TF.L5('faqja ','Seite ','page ','page ','pagina ')+pe[2];doc.setFontSize(9);const w=doc.getTextWidth(SAFE(s));T(s,x+colW,y,{align:'right'});doc.setFontSize(gf);while(gf>7&&doc.getTextWidth(SAFE(b.gh))>colW-w-3){gf-=.3;doc.setFontSize(gf)}
        try{doc.link(x,y-4,colW,6,{pageNumber:pe[2]})}catch(e){}links.push({pg:pageNo-1,x,y:y-4,w:colW,h:6,to:pe[2],hl:{...pe[3],pg:pe[2]-1}})}
      T(b.gh,x,y);draw(st.acc);doc.setLineWidth(0.15);doc.line(x,y+1.4,x+colW,y+1.4);y+=6}
    const {hl,bl}=b.m;doc.setFont(F,'bold');doc.setFontSize(ES.n);col(st.ink);hl.forEach((l,i)=>doc.text(l,x,y+i*ES.nh));const yy=y+hl.length*ES.nh;
    doc.setFont(F,'normal');doc.setFontSize(ES.l);col(ES.c);bl.forEach((l,i)=>doc.text(l,x+3,yy+i*ES.lh-0.6));
    fill(st.acc);doc.rect(x-2.2,y-2.6,0.7,hl.length*ES.nh+bl.length*ES.lh-1,'F');
    {const hb={x:x-3,y:y-5,w:colW+3,h:hl.length*ES.nh+bl.length*ES.lh+2};index.push([TF.fullName(P(b.id)),G.no,pageNo,hb,b.id]);const pp=P(b.id);if(pp&&pp.sp&&!pp.spId&&!pp.hid){const sn=(TF.tidy?TF.tidy(pp.sp):String(pp.sp)).trim();if(sn)index.push([sn+' *',G.no,pageNo,hb,b.id,1])}if(pp&&!pp.hid&&window.TF_dlMode!=='none'&&Array.isArray(pp.spOld))pp.spOld.forEach(o=>{const sn=TF.tidy(String((o||{}).n||'')).trim();if(sn)index.push([sn+' *',G.no,pageNo,hb,b.id,1])})}};
  /* Tabelle der Äste: dort, wo unter der Generation der Ast-Gründer sonst nur der blasse Baum stünde */
  const brP=D().split,brK=brP&&P(brP)&&!P(brP).hid?TF.kidsOf(brP).filter(k=>ids.includes(k)&&!P(k).hid):[],brNo=(gens.find(G=>G.ids.includes(brK[0]))||{}).no;let brAt=null;
  const foot=(y,no)=>{const rh=Math.min(6.4,(bottom+2-y-25)/Math.max(1,brK.length-1));if(no===brNo&&brK.length>2&&rh>=5.3){brAt={pg:pageNo,y:y+7,rh};return}wm(y)};
  const lay=(dry,extra)=>{let vp=0,fy=0,pNo=0;const plan=[];
    const gp=()=>{vp++;if(!dry){newPage('');hdr[pageNo]=[]}};
    const cols=(blocks,start,G)=>{let i=0,colTop=start,bot=start;
      while(i<blocks.length){const avail=bottom-colTop;let tot=0;for(let j=i;j<blocks.length;j++)tot+=blocks[j].h;
        let L=avail;if(tot<=2*avail){for(let lim=Math.ceil(tot/2);lim<=avail;lim+=0.5){if(fill2(blocks,i,lim).done){L=lim;break}}}
        bot=colTop;
        for(let k=0;k<2&&i<blocks.length;k++){let y=colTop;const x=M+k*(colW+8);
          while(i<blocks.length&&((y===colTop&&(blocks[i].h<=avail||colTop<=top+40))||y+blocks[i].h<=colTop+L+0.01)){if(!dry)drawEntry(blocks[i],x,y,G);y+=blocks[i].h;i++}bot=Math.max(bot,y)}
        if(i<blocks.length){gp();if(!dry)hdr[pageNo].push({g:G.no,cont:true});colTop=top+4;bot=colTop}}
      return bot};
    for(const {G,blocks} of GB){if(!dry)progress&&progress(t('bk_gen')+' '+ROM(G.no));
      const HEAD=headOf(G);const wholeH=HEAD+balH(blocks,bottom-top-HEAD);const fitsPage=wholeH<=bottom-top;let s;
      if(fy===0){gp();s=top}
      else{const room=bottom-(fy+GAP);
        if(wholeH<=room)s=fy+GAP+(extra[G.no]||0);                               /* passt ganz auf den Rest der Seite */
        else if(!fitsPage&&room>=HEAD+42&&room>=HEAD+blocks[0].h+4)s=fy+GAP;    /* grosse Generation: beginnt gleich hier */
        else{if(!dry)foot(fy,pNo);gp();s=top}}                                         /* sonst sauber auf neuer Seite */
      if(!dry){hdr[pageNo].push({g:G.no,cont:false});toc.push([LB.gen+' '+ROM(G.no)+`  (${G.ids.length})`,pageNo]);
        if(s>top){draw(st.gold);doc.setLineWidth(0.2);doc.line(M+30,s-6,PW/2-6,s-6);doc.line(PW/2+6,s-6,PW-M-30,s-6);fill(st.gold);doc.triangle(PW/2-2,s-6,PW/2,s-8,PW/2+2,s-6,'F');doc.triangle(PW/2-2,s-6,PW/2,s-4,PW/2+2,s-6,'F')}
        col(st.acc);doc.setFont(F,'bold');doc.setFontSize(22);T(LB.gen+' '+ROM(G.no),PW/2,s+10,{align:'center'});ornament(s+16);
        doc.setFont(F,'normal');doc.setFontSize(10);col(st.soft);T(`${G.ids.length} ${G.ids.length===1?LB.m1:LB.mN}`,PW/2,s+23,{align:'center'});
        const gh=G.ids.filter(id=>P(id)&&P(id).hid).length;if(gh){doc.setFont(F,'italic');doc.setFontSize(8.6);T(hidS(gh,G.ids),PW/2,s+28,{align:'center'})}}
      const p0=vp;fy=cols(blocks,s+HEAD,G);pNo=G.no;plan.push({g:G.no,p0,p1:vp,s,end:fy})}
    if(!dry&&fy>0)wm(fy);
    return plan};
  /* Planen: Seiten mit nur ganzen Generationen (die nächste beginnt auf neuer Seite) bekommen den Rest als gleichmässigen Abstand */
  let plan=lay(true,{});const extra={};
  /* fast leere Seite am Ende einer Generation: Abstände leicht verkleinern, bis sie wegfällt; hilft es nicht, bleibt alles */
  {const thin=pl=>pl.some((q,i)=>q.p1>q.p0&&q.end-top<60&&!(pl[i+1]&&pl[i+1].p0===q.p1)),last=pl=>pl.length?pl[pl.length-1].p1:0;
    if(thin(plan)){const g0=ES.gap,n0=last(plan);let ok=false;for(let i=1;i<=12&&!ok;i++){ES.gap=g0-i*.1;GB=mkGB();const q=lay(true,{});if(!thin(q)&&last(q)<=n0){plan=q;ok=true}}if(!ok){ES.gap=g0;GB=mkGB()}}}
  const byPage={};plan.forEach((q,i)=>{(byPage[q.p0]=byPage[q.p0]||[]).push(i)});
  Object.values(byPage).forEach(ix=>{const first=plan[ix[0]],last=plan[ix[ix.length-1]];const next=plan[ix[ix.length-1]+1];
    if(ix.length<2||first.s!==top||last.p1!==last.p0||!next||next.p0===last.p1)return;
    const prevEndsHere=ix[0]>0&&plan[ix[0]-1].p1===first.p0;if(prevEndsHere)return;
    const free=bottom-last.end;const per=Math.min(24,Math.max(0,free-6)/(ix.length));ix.slice(1).forEach(i=>extra[plan[i].g]=per)});
  lay(false,extra);
  if(brAt){const pg0=pageNo;doc.setPage(brAt.pg);let y=brAt.y;const RH=brAt.rh;const nm=TF.LS&&P(brP).nk?P(brP).nk:P(brP).n,nB=brK.length,N8={sq:['','','dy','tre','katër','pesë','gjashtë','shtatë','tetë','nëntë','dhjetë'],de:['','','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn'],en:['','','two','three','four','five','six','seven','eight','nine','ten']},nw=(N8[TF.lang]||N8.de)[nB]||String(nB),up=s=>s[0].toUpperCase()+s.slice(1),gen=/[aeiouyë]$/i.test(nm)?nm:nm+'it';
    draw(st.gold);doc.setLineWidth(0.2);doc.line(M+30,y-5,PW-M-30,y-5);
    doc.setFont(F,'bold');doc.setFontSize(14);col(st.acc);T(TF.L5(`${up(nw)} degët e ${gen}`,`Die ${nw} Äste von ${nm}`,`The ${nw} branches of ${nm}`),PW/2,y+2,{align:'center'});
    doc.setFont(F,'italic');doc.setFontSize(F==='IN'?8.4:9.6);col(st.soft);doc.splitTextToSize(SAFE(TF.L5(`Çdo degë fillon me një fëmijë të ${gen}. Gjej degën tënde: numrat djathtas janë faqet në libër.`,`Jeder Ast beginnt mit einem Kind von ${nm}. Such deinen Ast: Die Zahlen rechts sind die Seiten im Buch.`,`Each branch begins with a child of ${nm}. Find your branch: the numbers on the right are the pages in this book.`)),PW-2*M-30).forEach((l,i)=>T(l,PW/2,y+8+i*4.4,{align:'center'}));y+=17.5;
    const at=new Map();index.forEach(e=>{if(e[4]&&!e[5])at.set(e[4],e[2])});const x1=M+18,x2=PW/2-4,x3=PW/2+22;
    brK.forEach((k,i)=>{const all=[];const rec=id=>{all.push(id);TF.kidsOf(id).forEach(rec)};rec(k);const pgs=[...new Set(all.map(id=>at.get(id)).filter(Boolean))].sort((a,b)=>a-b);
      if(i%2===0){fill(mix(st.gold,st.page,.14));doc.rect(M+12,y-RH*.7,PW-2*M-24,RH,'F')}
      doc.setFont(F,'bold');doc.setFontSize(F==='IN'?9.7:11);col(st.ink);T(P(k).n,x1,y);const w=doc.getTextWidth(SAFE(P(k).n));if(pgs[0]){doc.link(x1,y-4.4,w,6,{pageNumber:pgs[0]});links.push({pg:brAt.pg-1,x:x1,y:y-4.4,w,h:6,to:pgs[0]})}
      doc.setFont(F,'normal');col(st.soft);T(all.length+' '+(all.length===1?LB.m1:LB.mN),x2,y,{align:'center'});
      const rs=[];pgs.forEach(p=>{const l=rs[rs.length-1];if(l&&l[1]===p-1)l[1]=p;else rs.push([p,p])});let x=x3;col(st.acc);rs.forEach((r,j)=>{const s=(r[0]===r[1]?String(r[0]):r[0]+'–'+r[1])+(j<rs.length-1?',':''),wd=doc.getTextWidth(SAFE(s));T(s,x,y);doc.link(x,y-4.4,wd,6,{pageNumber:r[0]});links.push({pg:brAt.pg-1,x,y:y-4.4,w:wd,h:6,to:r[0]});x+=wd+1.6});y+=RH});
    doc.setPage(pg0)}
  Object.entries(hdr).forEach(([p,list])=>{if(!list.length)return;const a=list[0],z=list[list.length-1];
    const CONT={sq:'vazhdim',de:'Fortsetzung',en:'cont.',fr:'suite',it:'segue'}[TF.lang]||'vazhdim';const txt=`${LB.bookOf} · `+(a.g===z.g?`${LB.gen} ${ROM(a.g)}${a.cont?' ('+CONT+')':''}`:`${LB.gens||LB.gen} ${ROM(a.g)} – ${ROM(z.g)}`);
    doc.setPage(+p);doc.setFont(F,'italic');doc.setFontSize(9);col(st.soft);T(txt,PW/2,18.5,{align:'center'})});
  doc.setPage(pageNo);

  /* Erinnerungen: eigenes Kapitel vor dem Namensregister */
  if(B.kuj){const KL=kujL();if(KL.length){newPage(KUJ());toc.push([KUJ(),pageNo]);col(st.ink);doc.setFont(F,'bold');doc.setFontSize(20);T(KUJ(),PW/2,top+10,{align:'center'});ornament(top+16);let y=top+32;const w=PW-2*M-16;
    const hOf=k=>{doc.setFont(F,'italic');doc.setFontSize(12);return doc.splitTextToSize(SAFE('«'+String(k.tx).trim()+'»'),w).length*6+9};
    KL.forEach(({p,l})=>{const y1=p.by||String(p.bd||'').slice(0,4),y2=p.dy||String(p.dd||'').slice(0,4);if(y+12+hOf(l[0])>bottom){newPage(KUJ());y=top+8}
      doc.setFont(F,'bold');doc.setFontSize(14);col(st.acc);T(TF.fullName(p)+(y1||y2?`  (${y1||'…'} – ${y2||''})`.replace(/ – \)$/,')'):''),M+8,y);y+=8;
      l.forEach(k=>{if(y+hOf(k)>bottom){newPage(KUJ());y=top+8}doc.setFont(F,'italic');col(st.ink);y=para('«'+String(k.tx).trim()+'»',M+8,y,w,12,6);doc.setFont(F,'normal');doc.setFontSize(9.5);col(st.soft);const by=[k.who,k.rel].filter(Boolean).join(', ');if(by)T('— '+by,PW-M-8,y,{align:'right'});y+=9});y+=5});wm(y)}}

  /* Die Dörfer der Heirat: das Dorf mit den meisten Frauen zuerst, darunter die Namen mit dem Vater */
  if(B.vmk){const VL=vmL(ids);if(VL.length){newPage(VMT());toc.push([VMT(),pageNo]);col(st.ink);doc.setFont(F,'bold');doc.setFontSize(20);T(VMT(),PW/2,top+10,{align:'center'});ornament(top+16);
    const VF=F==='CG'?{n:9.8,d:11.5,o:4}:{n:8.6,d:10.5,o:3.6};const OP=vmMiss(ids);doc.setFont(F,'normal');doc.setFontSize(VF.n);const oN=OP.length?doc.splitTextToSize(SAFE(OP.map(p=>p.n+(TF.parentName(p.id)?` (${TF.parentName(p.id)})`:'')).join(' · ')),PW-2*M):[],oH=OP.length?8+oN.length*VF.o:0,bt0=bottom;{const bottom=bt0-oH;
    const n=VL.reduce((a,x)=>a+x.l.length,0);doc.setFont(F,'italic');doc.setFontSize(9.5);col(st.soft);T(TF.L5(`${n} vajza · ${VL.length} fshatra dhe vende`,`${n} Töchter · ${VL.length} Dörfer und Orte`,`${n} daughters · ${VL.length} villages and places`),PW/2,top+23,{align:'center'});
    if(OP.length)T(TF.L5(OP.length===1?'Te 1 vajzë tjetër e martuar mungon ende fshati.':`Te ${OP.length} vajza të tjera të martuara mungon ende fshati.`,OP.length===1?'Bei 1 weiteren verheirateten Tochter fehlt das Dorf noch.':`Bei ${OP.length} weiteren verheirateten Töchtern fehlt das Dorf noch.`,OP.length===1?'For 1 more married daughter the village is still missing.':`For ${OP.length} more married daughters the village is still missing.`),PW/2,top+27.5,{align:'center'});
    const cw=(PW-2*M-12)/3;let c=0,start=top+(OP.length?36:32),y=start;let LH=4.6;const need=lh=>{let c0=0,y0=start;for(const x of VL){const h=lh*1.5+x.l.length*lh+lh*.6;if(y0+Math.min(h,lh*3.2)>bottom){c0++;y0=start}for(let i=0;i<x.l.length+1.5;i++){y0+=lh;if(y0>bottom){c0++;y0=start}}y0+=lh*.6}return c0};for(const v of [4.6,4.4,4.2,4.0,3.8,3.6]){LH=v;if(need(v)<3)break}
    const nx=()=>{c++;y=start;if(c>2){newPage(VMT());c=0;start=top+6;y=start}};
    for(const x of VL){if(y+LH*3.2>bottom)nx();const xx=()=>M+c*(cw+6);doc.setFont(F,'bold');doc.setFontSize(VF.d);col(st.acc);T(TF.place(x.v),xx(),y);doc.setFont(F,'normal');doc.setFontSize(VF.n);col(st.soft);T(String(x.l.length),xx()+cw,y,{align:'right'});draw(st.gold);doc.setLineWidth(0.1);doc.line(xx(),y+1.4,xx()+cw,y+1.4);y+=LH*1.4;
      for(const nm of x.l){if(y>bottom)nx();doc.setFont(F,'normal');let fs=VF.n;doc.setFontSize(fs);while(fs>6.8&&doc.getTextWidth(SAFE(nm))>cw){fs-=.3;doc.setFontSize(fs)}col(st.ink);T(nm,xx(),y);y+=LH}y+=LH*.7}
    if(c===0&&!OP.length)wm(y);
    if(OP.length){draw(st.gold);doc.setLineWidth(0.1);const y0=bt0-oH+4;doc.line(M,y0-3.6,PW-M,y0-3.6);doc.setFont(F,'bold');doc.setFontSize(9.5);col(st.acc);T(TF.L5('Fshati ende mungon','Dorf fehlt noch','Village still missing'),M,y0);doc.setFont(F,'normal');doc.setFontSize(VF.n);col(st.ink);oN.forEach((l,i)=>T(l,M,y0+4+i*VF.o))}}
    }}

  /* Namensregister: drei Spalten, Buchstabe bleibt bei seinem ersten Namen */
  if(B.index){progress&&progress(t('bk_index'));newPage(LB.index);toc.push([LB.index,pageNo]);
    col(st.ink);doc.setFont(F,'bold');doc.setFontSize(20);T(LB.index,PW/2,top+10,{align:'center'});ornament(top+16);
    if(nHid){doc.setFont(F,'italic');doc.setFontSize(8.6);col(st.soft);T(hidS(nHid),PW/2,top+22,{align:'center'})}
    const hasSp=index.some(e=>e[5]);if(hasSp){doc.setFont(F,'italic');doc.setFontSize(8.6);col(st.soft);T(TF.L5('* bashkëshort/e','* Ehepartner','* spouse'),PW/2,nHid?top+25.6:top+22,{align:'center'})}const S0=hasSp?top+32:top+28;
    /* gleiche Namen und Namen ohne Nachnamen unterscheiden: Vater oder Mutter in Klammern, wenn nötig auch die Generation */
    {const cnt=new Map();index.forEach(e=>cnt.set(e[0],(cnt.get(e[0])||0)+1));index.forEach(e=>{const p=P(e[4]);if(e[5]||(cnt.get(e[0])<2&&p&&p.ln))return;const par=p&&P(p.p);if(p&&par&&par.n)e[0]=TF.tidy?TF.tidy(`${p.n} (${par.n}) ${p.ln||''}`):`${p.n} (${par.n}) ${p.ln||''}`.trim()});
      const c2=new Map();index.forEach(e=>c2.set(e[0],(c2.get(e[0])||0)+1));index.forEach(e=>{if(c2.get(e[0])>1)e[0]=e[0]+' · '+ROM(e[1])})}
    index.sort((a,b)=>a[0].localeCompare(b[0],'sq'));const cw=(PW-2*M-12)/3;
    const sim=lh=>{let c=0,st0=S0,y=st0,L='',pages=1,last=0;for(const [n] of index){const l=(n[0]||'?').toUpperCase();const hh=l!==L?lh*1.55:0;if(y+hh+lh>bottom){c++;y=st0;if(c>2){pages++;c=0;st0=top+4;y=st0;last=0}}if(l!==L){L=l;y+=lh*1.55}y+=lh;last++}return {pages,last}};
    let LH=4.2;for(const v of [4.2,4.1,4.0,3.9,3.8,3.7]){const r=sim(v);LH=v;if(r.pages===1||r.last>=24)break}
    let c=0,start=S0,y=start,letter='';
    for(const [n,g,pg,hl] of index){const l=(n[0]||'?').toUpperCase();const hh=l!==letter?LH*1.55:0;
      if(y+hh+LH>bottom){c++;y=start;if(c>2){newPage(LB.index);c=0;start=top+4;y=start}}
      const xx=M+c*(cw+6);if(l!==letter){letter=l;doc.setFont(F,'bold');doc.setFontSize(11);col(st.acc);T(l,xx,y+1);draw(st.gold);doc.setLineWidth(0.1);doc.line(xx,y+2.4,xx+cw,y+2.4);y+=LH*1.55}
      const CG=F==='CG',f0=CG?(LH<4?9.2:9.8):(LH<4?8.2:8.6),wN=cw-(CG?6:10);doc.setFont(F,'normal');doc.setFontSize(f0);col(st.ink);let fs=f0;while(fs>6.6&&doc.getTextWidth(SAFE(n))>wN){fs-=0.3;doc.setFontSize(fs)}const nm=doc.splitTextToSize(SAFE(n),wN)[0];doc.text(nm,xx,y);if(CG)doc.setFontSize(f0);col(CG?mix(st.ink,st.soft,.75):st.soft);T(String(pg),xx+cw,y,{align:'right'});try{doc.link(xx-1,y-LH*0.8,cw+2,LH,{pageNumber:pg})}catch(e){}links.push({pg:pageNo-1,x:xx-1,y:y-LH*0.8,w:cw+2,h:LH,to:pg,hl:hl?{...hl,pg:pg-1}:null});y+=LH}
    if(c===0)wm(y)}

  /* Dank */
  if(B.thanks){newPage('');toc.push([LB.thanks,pageNo]);col(st.ink);doc.setFont(F,'bold');doc.setFontSize(20);T(LB.thanks,PW/2,44,{align:'center'});ornament(52);
    doc.setFont(F,'normal');let y=68;BX().thanks.forEach(pp=>{y=para(pp,M+12,y,PW-2*M-24,11.5,6.2)+4});
    if(B.author){doc.setFont(F,'italic');doc.setFontSize(12);T(B.author,PW-M-12,y+9,{align:'right'});y+=13}
    if(B.village&&BX().srcs){y+=12;doc.setFont(F,'bold');doc.setFontSize(11);col(st.acc);T(LB.sources,M+12,y);draw(st.gold);doc.setLineWidth(0.2);doc.line(M+12,y+2,M+40,y+2);y+=7;doc.setFont(F,'normal');const sz=F==='IN'?8.8:9.5,sl=F==='IN'?4.2:4.6;col(st.soft);BX().srcs.forEach((x,i)=>{x=(i+1)+'. '+x;doc.setFontSize(sz);if(y+(doc.splitTextToSize(SAFE(x),PW-2*M-24).length-1)*sl>PH-26){newPage(LB.sources);y=34}y=para(x,M+12,y,PW-2*M-24,sz,sl)+(F==='IN'?.8:1)})}
    wm(y+10)}

  /* «Meine Erinnerungen»: Seite zum Ausfüllen von Hand, nur auf Wunsch */
  let erinPage=0;if(B.erin&&BX().erin&&window.TF_dlMode!=='none'){const E=BX().erin,s=F==='IN'?.88:1;newPage('');erinPage=pageNo;toc.push([E.t,pageNo]);col(st.ink);doc.setFont(F,'bold');doc.setFontSize(20);T(E.t,PW/2,36,{align:'center'});doc.setFont(F,'italic');doc.setFontSize(12*s);col(st.soft);T(E.h,PW/2,45,{align:'center'});
    E.q.forEach((q,i)=>{const y=60+i*43;doc.setFont(F,'bold');doc.setFontSize(13*s);col(st.acc);T(q,M+6,y);draw(mix(st.soft,st.page,.55));doc.setLineWidth(.18);for(let k=1;k<4;k++)doc.line(M+6,y+k*10.5,PW-M-6,y+k*10.5)});
    doc.setFont(F,'italic');doc.setFontSize(11*s);col(st.soft);T(E.f,PW/2,271,{align:'center'})}

  /* Inhaltsverzeichnis */
  doc.setPage(tocPage);col(st.ink);doc.setFont(F,'bold');doc.setFontSize(22);T(LB.toc,PW/2,46,{align:'center'});ornament(54);
  const tl=Math.min(8.5,131/toc.length);let ty=70;toc.forEach(([n,pg,sub])=>{const ix=sub?7:0,lh=tl-.5,ly=ty-4.2-(tl-6)/2;try{doc.link(M+6,ly,PW-2*M-12,lh,{pageNumber:pg})}catch(e){}links.push({pg:tocPage-1,x:M+6,y:ly,w:PW-2*M-12,h:lh,to:pg});doc.setFont(F,'normal');doc.setFontSize(12);col(st.ink);T(n,M+8+ix,ty);col(st.soft);T(String(pg),PW-M-8,ty,{align:'right'});doc.setLineDashPattern([0.4,1.2],0);draw(st.soft);doc.setLineWidth(0.2);
    const w=doc.getTextWidth(SAFE(n));doc.line(M+10+ix+w,ty-1,PW-M-14,ty-1);doc.setLineDashPattern([],0);ty+=tl});wm(ty);
  /* nur für die Druckerei: Notizseiten und Rückseite im gleichen Rahmen wie das Buch; im normalen PDF sind sie nicht dabei */
  const nBook=pageNo,ends=[];{for(let i=0;i<3;i++){newPage('');col(st.ink);doc.setFont(F,'bold');doc.setFontSize(20);T(TF.L5('Shënime të familjes','Notizen der Familie','Family notes','Notes de la famille','Note di famiglia'),PW/2,40,{align:'center'});ornament(47);draw(mix(st.soft,st.page,.55));doc.setLineWidth(.15);for(let y=68;y<=270;y+=11)doc.line(M+6,y,PW-M-6,y)}
    doc.addPage('a4','p');coverFrame();let y=150;try{const im=await window.TF_artData(st.art),ar=st.art==='gold'?1056/1024:st.art==='ink'?1296/1024:1316/1024,w=st.plate?52:62,h=w/ar,x0=PW/2-w/2,y0=st.plate?104:102;doc.addImage(im,'JPEG',x0,y0,w,h);if(st.plate){draw(st.coverInk);doc.setLineWidth(.6);doc.rect(x0-1.8,y0-1.8,w+3.6,h+3.6);doc.setLineWidth(.2);doc.rect(x0-3,y0-3,w+6,h+6)}y=y0+h}catch(e){}
    if(BX().ende){col(st.coverInk);doc.setFont(F,'italic');doc.setFontSize(F==='IN'?15:18);T(BX().ende,PW/2,y+20,{align:'center'});ornament(y+29,st.coverInk)}
    ends.push(...REC.pages.splice(nBook));for(let k=0;k<4;k++)raw.deletePage(nBook+1);raw.setPage(1);pageNo=nBook}
  try{pdfToc(raw,[[TF.L5('Kopertina','Umschlag','Cover','Couverture','Copertina'),1],[LB.toc,tocPage],...toc])}catch(e){}
  progress&&progress(t('bk_done'));
  return {doc:raw,rec:REC.pages,pages:pageNo,count:ids.length,gens:gens.length,links,tocPage,ends,erinPage};
}
window.TF_book={makeBook,B,STY};window.TF_bookDraw=drawPage;

/* ---------- Seite ---------- */
const save=()=>{TF.LS.set('book',{style:B.style,erin:!!B.erin})};
TF.RV.libri=()=>{const g=TF.guard();if(g)return g;
  FIX();
  const ids=members();const gens=generations(ids);const fam=famName();const st=STY[B.style];
  const cbg=`rgb(${st.cover.join(',')})`,cink=`rgb(${st.coverInk.join(',')})`;
  return `<div class="ph"><div><h1>${esc(t('bk_title'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(window.TF_dlMode==='none'?TF.L5('Shfleto librin. Shkarkimi është vetëm për anëtarët e familjes.','Blättere durch das Buch. Herunterladen können Mitglieder der Familie.','Browse through the book. Family members can download it.'):!bkDl()?TF.L5('Shfleto librin. Shkarkimi është i fikur për momentin.','Blättere durch das Buch. Herunterladen ist im Moment ausgeschaltet.','Browse through the book. Downloading is turned off at the moment.'):t('bk_text'))}</p>${window.TF_dlMode==='none'&&window.TF_logout&&!document.documentElement.dataset.demo&&!window.TF_OFFLINE?`<button type="button" class="btn line sm" data-relog2 style="margin-top:10px">${esc(TF.L5('Hyr sërish','Neu anmelden','Sign in again'))}</button>`:''}</div></div>
  <div class="bk-top"><button class="btn big" id="bk_go2" style="min-height:56px;font-size:16px">${ico('book')}${esc(BL().view)}</button><span class="muted" id="bk_st2" style="font-size:14px"></span></div>
  <div class="bookwrap">
    <div class="bcover tap ${st.frame==='filigree'?'fil':''}" id="bk_cov" role="button" tabindex="0" aria-label="${esc(BL().view)}" style="background:${cbg};color:${cink}"><div class="bc-in">${coverPhoto?`<img src="${coverPhoto}" alt="">`:`<img class="bc-art${st.plate?' plate':''}" src="${window.TF_artSrc?window.TF_artSrc(st.art):''}" alt="">`}
      <b>${esc(BL().bookOf)}</b><strong class="bc-fams">${esc(famsTitle())}</strong><svg class="orn" viewBox="0 0 240 24" style="color:${cink};margin:4px auto"><path d="M4 12H90M150 12H236"/><path d="M94 12c6-9 13-9 18 0 5 9 12 9 18 0 6-9 13-9 18 0M94 12c6 9 13 9 18 0 5-9 12-9 18 0 6 9 13 9 18 0"/><circle cx="121" cy="12" r="2"/></svg><i class="bc-fis">${esc(BL().fis+' '+fisName())}</i><small>${gens.length} ${esc(BL().gN)} · ${ids.length} ${esc(BL().mN)}</small><em>${esc(BL().archive+' · '+BL().village+' '+(S.meta.village||''))}</em>${B.author?`<small>${esc(BL().by+' '+B.author)}</small>`:''}${!B.author||B.author!==((S.meta||{}).author||'')?`<small class="bc-made">${esc(MADE())}</small>`:''}</div></div>
    <div class="ctl">
      <details class="bksec bkst"${innerWidth<=999&&!B.stO?'':' open'}><summary><h4>${esc(t('po_style'))} <em>${esc(L(STY[B.style]).split(' (')[0])}</em></h4></summary><section><div class="bminis" role="group" aria-label="${esc(t('po_style'))}">${Object.entries(STY).filter(([k])=>stOk().includes(k)).map(([k,v])=>`<button data-bs="${k}" class="bmini${B.style===k?' on':''}" aria-pressed="${B.style===k}" aria-label="${esc(L(v))}"><span class="bm-cov${v.frame==='filigree'?' fil':''}" style="background:rgb(${v.cover.join(',')});color:rgb(${v.coverInk.join(',')})"><img class="bm-art${v.plate?' plate':''}" src="${window.TF_artSrc?window.TF_artSrc(v.art):''}" alt="" loading="lazy"><b>${esc(BL().bookOf)}</b><strong>${esc(famsTitle())}</strong><i></i></span><span class="bm-n">${esc(L(v).split(' (')[0])}</span></button>`).join('')}</div><div class="seg bstyles">${Object.entries(STY).filter(([k])=>stOk().includes(k)).map(([k,v])=>`<button data-bs="${k}" class="${B.style===k?'on':''}">${esc(L(v))}</button>`).join('')}</div></section></details>
      <details class="bksec"${innerWidth<=600?'':' open'}><summary><h4>${esc(t('bk_content'))}</h4></summary><section>
        <ul class="bkfix">${[['village','bk_c_village'],['about','bk_c_about'],['tree','bk_c_tree'],...(kujL().length?[['kuj','']]:[]),...(vmL([...S.P.keys()]).length?[['vmk','']]:[]),['index','bk_c_index'],['thanks','bk_c_thanks']].filter(([k])=>B[k]!==false).map(([k,l])=>`<li><i aria-hidden="true">✓</i><span>${esc(k==='kuj'?KUJ():k==='vmk'?VMT():t(l))}</span></li>`).join('')}</ul>
        <p class="bkby"><span>${esc(t('bk_author'))}</span><b>${esc(B.author)}</b></p></section></details>
      ${bkDl()&&BX().erin?`<section class="bkerin"><h4>${esc(TF.L5('Sipas dëshirës','Auf Wunsch','Optional','Au choix','A scelta'))}</h4><label class="bkerin-l"><input type="checkbox" id="bk_erin" ${B.erin?'checked':''}><span><b>${esc(TF.L5('Faqja «Kujtimet e mia»','Seite «Meine Erinnerungen»','Page «My memories»','Page « Mes souvenirs »','Pagina «I miei ricordi»'))}</b><small>${esc(TF.L5('Pesë pyetje të thjeshta për t’i plotësuar me dorë. Vjen në fund të librit.','Fünf einfache Fragen zum Ausfüllen von Hand. Kommt hinten ins Buch.','Five simple questions to fill in by hand. Goes at the end of the book.','Cinq questions simples à remplir à la main. À la fin du livre.','Cinque semplici domande da compilare a mano. In fondo al libro.'))}</small></span></label><button type="button" class="btn line sm" id="bk_erin1">${ico('download')}${esc(TF.L5('Shkarko vetëm këtë faqe','Nur diese Seite herunterladen','Download only this page','Télécharger seulement cette page','Scarica solo questa pagina'))}</button></section>`:''}
      <details class="bksec"${innerWidth<=600?'':' open'}><summary><h4>${esc(t('bk_toc'))}</h4></summary><section><ol class="toc">${[B.village?BL().chron+' '+(S.meta.village||''):'',B.village&&BX().halil?'\u0001'+BX().halil[0]:'',B.village&&BX().zeit?BX().zeit.t:'',BL().trungu+' '+famsTitle(),B.village&&BX().portr?BX().portr.t:'',B.about?BL().about:'',B.about&&(BX().about||[])[1]?'\u0001'+BX().about[1][0]:'',B.tree?BL().tree:'',...gens.map(G=>`${BL().gen} ${ROM(G.no)} · ${G.ids.length}`),B.kuj&&kujL().length?KUJ():'',B.vmk&&vmL([...S.P.keys()]).length?VMT():'',B.index?BL().index:'',B.thanks?BL().thanks:'',B.erin&&BX().erin&&window.TF_dlMode!=='none'?BX().erin.t:''].filter(Boolean).map(x=>x[0]==='\u0001'?`<li class="sub">${esc(x.slice(1).trim())}</li>`:`<li>${esc(x.trim())}</li>`).join('')}</ol></section></details>
      <button class="btn" id="bk_go" style="min-height:56px;font-size:16px">${ico('book')}${esc(BL().view)}</button><p class="muted" id="bk_st" style="font-size:14px;text-align:center"></p>
    </div>
  </div>`};
TF.RV.libri_after=v=>{
  const re=()=>{save();const y=scrollY;const sl=(v.querySelector('.bminis')||{}).scrollLeft||0;const op=[...v.querySelectorAll('details.bksec')].map(d=>d.open);TF.renderView(false);scrollTo(0,y);const v2=document.querySelector('.bminis');if(v2){v2.scrollLeft=sl;const on=v2.querySelector('.bmini.on');if(on){const l=on.offsetLeft-v2.offsetLeft,r=l+on.offsetWidth;if(l<v2.scrollLeft)v2.scrollLeft=l-8;else if(r>v2.scrollLeft+v2.clientWidth)v2.scrollLeft=r-v2.clientWidth+8}}document.querySelectorAll('details.bksec').forEach((d,i)=>{if(op[i]!=null)d.open=op[i]})};
  v.querySelectorAll('[data-bs]').forEach(b=>b.onclick=()=>{B.style=b.dataset.bs;re()});
  const er=v.querySelector('#bk_erin');if(er)er.onchange=()=>{B.erin=er.checked;re()};
  const er1=v.querySelector('#bk_erin1');if(er1)er1.onclick=async()=>{er1.disabled=true;const o=B.erin;B.erin=true;try{const bk=await makeBook(()=>{});const d=await onePage(bk.rec[bk.erinPage-1],bk.erinPage);pdfMeta(d,BX().erin.t);await TF.saveFile('Trungu Familjar - '+BX().erin.t+'.pdf',d.output('blob'));TF.confetti()}catch(x){console.warn(x);TF.toast(t('dlFail'))}B.erin=o;er1.disabled=false};
  /* Buch öffnen: oben, beim Umschlag oder unten – alle drei machen dasselbe */
  const goB=v.querySelector('#bk_go');v.querySelector('#bk_go2').onclick=()=>goB.click();const cov=v.querySelector('#bk_cov');cov.onclick=()=>goB.click();cov.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goB.click()}};
  goB.onclick=async e=>{const btn=goB,b2=v.querySelector('#bk_go2');if(btn.disabled)return;const st1=v.querySelector('#bk_st'),st2=v.querySelector('#bk_st2');const stl={set textContent(x){st1.textContent=x;st2.textContent=x}};btn.disabled=true;b2.disabled=true;stl.textContent=BL().making;
    try{/* neu machen, sobald sich eine Person, die Einstellungen, das Titelfoto oder der Tag geändert hat */
      const pv=[...TF.S.P.values()].reduce((m,p)=>(m+(+p.t||0)%1e9)%1e12,0);const cv=coverPhoto?coverPhoto.length+':'+coverPhoto.slice(-48):'';
      const key=[JSON.stringify(window.TF_BR||''),B.style,B.scope,B.village,B.about,B.tree,B.kuj,kujL().map(x=>x.p.id+x.l.map(k=>k.tx+k.who).join()).join(),B.vmk,B.index,B.thanks,!!B.erin,B.author,TF.lang,TF.S.P.size,pv,cv,JSON.stringify(TF.S.meta||{}),new Date().toISOString().slice(0,10)].join('|');
      const m0=window.TF_miss||0;const book=LAST&&LAST.key===key?LAST.book:await(noPriv()?TF.withShare(()=>makeBook(m=>{stl.textContent=m})):makeBook(m=>{stl.textContent=m}));
      /* fehlt wegen des Netzes ein Bild: nicht merken und Bescheid geben */
      if((window.TF_miss||0)>m0){LAST=null;TF.toast(TF.L5('Disa foto nuk u ngarkuan (interneti). Libri nuk është i plotë.','Einige Bilder wurden nicht geladen (Internet). Das Buch ist nicht vollständig.','Some pictures did not load (internet). The book is not complete.','Certaines images ne se sont pas chargées (internet). Le livre n’est pas complet.','Alcune immagini non sono state caricate (internet). Il libro non è completo.'),()=>{btn.click()},{err:1,label:TF.L5('Provo përsëri','Nochmals versuchen','Try again','Réessayer','Riprova'),ms:15000})}else LAST={key,book};
      stl.textContent=`${book.pages} ${t('bk_pages')} · ${book.count} ${BL().mN}`;
      /* inzwischen eine andere Seite gewählt: das Buch nicht mehr öffnen */
      if(TF.S.view!=='libri'){btn.disabled=false;b2.disabled=false;return}
      const nm=(BL().bookOf+' '+famsTitle()).replace(/[^\p{L}\p{N} _.-]/gu,'');const at=window.TF_bookAt==='chron'&&book.tocPage?book.tocPage:0;window.TF_bookAt='';viewer(book,nm+'.pdf',at)}
    catch(x){stl.textContent=t('dlFail');console.error(x)}btn.disabled=false;b2.disabled=false};
};
}

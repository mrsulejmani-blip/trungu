/* Trungu Familjar – Familienbild-Studio: viele Vorlagen, Ansichten und Formate, Download als PNG, JPG, PDF oder SVG */
{
'use strict';
const TF=window.TF;const {S,P,t,esc,norm,ico}=TF;const D=()=>TF.D;
const kidsOf=id=>TF.kidsOf(id);

/* ---------- Vorlagen (Stile) ---------- */
const SERIF='"Cormorant Garamond",Garamond,Georgia,serif',SANS='"Inter",Arial,Helvetica,sans-serif';
/* Textbreite messen und einpassen: eine Zeile, sonst zwei, sonst kleiner (bis 55 %) */
let MCX=null;const tw=(txt,size,o)=>{try{MCX=MCX||document.createElement('canvas').getContext('2d');MCX.font=`${o.italic?'italic ':''}${o.weight||400} ${size}px ${o.family}`;return MCX.measureText(txt).width*1.04+(o.ls||0)*String(txt).length}catch(e){return String(txt).length*size*0.56}};
function fitLines(txt,maxW,size,o={}){txt=String(txt||'');const sc=s=>({...o,ls:o.ratio!=null?s*o.ratio:o.ls});
  const split=t=>{const w=t.split(' ');if(w.length<2)return null;let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' ');const d=Math.abs(a.length-b.length);if(!best||d<best.d)best={a,b,d}}return [best.a,best.b]};
  for(let s=size;s>=Math.round(size*0.55);s=Math.floor(s*0.94)){if(tw(txt,s,sc(s))<=maxW)return {lines:[txt],size:s,ratio:o.ratio||0};
    if(!o.one){const p=split(txt);if(p&&Math.max(tw(p[0],s,sc(s)),tw(p[1],s,sc(s)))<=maxW)return {lines:p,size:s,ratio:o.ratio||0}}
    if(s<=8)break}
  return {lines:o.one?[txt]:(split(txt)||[txt]),size:Math.round(size*0.55),ratio:o.ratio||0}}
const TPL={
  pema:{sq:'Pema e Jetës',de:'Baum des Lebens',d:{sq:'Pemë e vërtetë, emrat në degë',de:'Echter Baum, Namen auf den Ästen'},bg:'#F5EEDD',ink:'#2A1A12',muted:'#7A6652',acc:'#7A1424',line:'#B8923A',node:'#FFFCF5',stroke:'#C9A75A',nodeInk:'#2A1A12',br:['#7A1424','#A07C2C','#5E0F1C','#8C6A1F','#A8323F','#6B5320'],frame:'filigree',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#FFFCF5',art:'oak',lay:'crown',pill:'#FFFCF5',pillInk:'#2A1A12',pillLine:'#B8923A',halo:'#FFF8EA',rad:'#2A1A12',cline:'rgba(255,248,234,.85)'},
  rrenjet:{sq:'Rrënjët & Kurora',de:'Wurzeln & Krone',d:{sq:'Të parët në rrënjë, të rinjtë në kurorë',de:'Vorfahren in den Wurzeln, die Jungen in der Krone'},bg:'#EEDDBA',ink:'#3B2410',muted:'#7A5A36',acc:'#7A1424',line:'#7A5A36',node:'#F8EED8',stroke:'#9C7A4A',nodeInk:'#3B2410',br:['#7A1424','#5B3A1A','#9C6B2E','#4A5A2A','#8C3B2E','#6B4A2A'],frame:'ornate',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#F8EED8',art:'ink',lay:'crown',roots:true,pill:'#F8EED8',pillInk:'#3B2410',pillLine:'#7A5A36',halo:'#F3E6C8',rad:'#3B2410',cline:'rgba(90,58,26,.55)',paper:true},
  filigran:{sq:'Filigran Gold',de:'Filigran Gold',d:{sq:'Ar mbi të kuqe të errët, për kornizë',de:'Gold auf dunklem Weinrot, zum Einrahmen'},bg:'#1B0303',ink:'#F1DCA6',muted:'#C9A75A',acc:'#D9B969',line:'#C9A75A',node:'#2A0B0E',stroke:'#C9A75A',nodeInk:'#F1DCA6',br:['#D9B969','#9E7B32','#F1DCA6','#7A1424','#C9A75A','#B8923A'],frame:'filigree',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#1B0303',art:'gold',lay:'crown',pill:'#24090B',pillInk:'#F4E2B2',pillLine:'#D9B969',halo:'#1B0303',rad:'#F4E2B2',cline:'rgba(217,185,105,.55)'},
  xhubleta:{sq:'Xhubleta',de:'Xhubleta',d:{sq:'E kuqe, e zezë dhe e bardhë, moderne',de:'Rot, Schwarz und Weiss, modern'},bg:'#FFFFFF',ink:'#141414',muted:'#6A6461',acc:'#C8102E',line:'#141414',node:'#FFFFFF',stroke:'#141414',nodeInk:'#141414',br:['#C8102E','#141414','#A50D25','#2E2E2E'],byDepth:true,frame:'xhubleta',font:SANS,tfont:SANS,edge:'elbow',lbl:'#FFFFFF',lay:'fan',caps:true},
  medaljoni:{sq:'Medaljoni',de:'Medaillon',d:{sq:'Rreth si dielli me unazë zbukurimi',de:'Kreis wie eine Sonne mit Ornamentring'},bg:'#F7F1E3',ink:'#2A1A12',muted:'#7A6652',acc:'#7A1424',line:'#B8923A',node:'#FFFCF5',stroke:'#C9A75A',nodeInk:'#2A1A12',br:['#7A1424','#B8923A','#5E0F1C','#A07C2C','#8C2A36','#8C6A1F'],byDepth:true,frame:'filigree',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#FFF8EA',lay:'sun',ring:true},
  pergamena:{sq:'Pergamena',de:'Pergament',d:{sq:'Letër e vjetër, bojë dhe shkrim i bukur',de:'Altes Papier, Tinte, schöne Schrift'},bg:'#EEDDBA',ink:'#3B2410',muted:'#7A5A36',acc:'#7A1424',line:'#7A5A36',node:'#F6EAD0',stroke:'#9C7A4A',nodeInk:'#3B2410',br:['#7A1424','#5B3A1A','#9C6B2E','#4A5A2A'],frame:'ornate',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#F6EAD0',art:'ink',watermark:.13,lay:'gens',paper:true,italic:true},
  akuarel:{sq:'Akuarel',de:'Aquarell',d:{sq:'Pemë me ngjyra uji, e butë',de:'Aquarell-Baum, sanfte Farben'},bg:'#FDFDFD',ink:'#2E3B26',muted:'#6D7A62',acc:'#B5463A',line:'#8A9A6E',node:'#FFFFFF',stroke:'#B9C6A0',nodeInk:'#2E3B26',br:['#B5463A','#6E8B42','#C79A52','#4E6B5C'],frame:'soft',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#FFFFFF',art:'aquarel',lay:'crown',pill:'rgba(255,255,255,.9)',pillInk:'#2E3B26',pillLine:'#B9C6A0',halo:'#FFFFFF',rad:'#2E3B26',cline:'rgba(110,90,60,.45)',italic:true},
  minimal:{sq:'Minimal Premium',de:'Minimal Premium',d:{sq:'E bardhë, vija të holla, si art',de:'Weiss, feine Linien, wie ein Kunstdruck'},bg:'#FFFFFF',ink:'#1E1A17',muted:'#8A817A',acc:'#A07C2C',line:'#CDBE9A',node:'#FFFFFF',stroke:'#D9CBA8',nodeInk:'#1E1A17',br:['#A07C2C','#1E1A17','#7A1424','#8A817A'],frame:'hair',font:SERIF,tfont:SERIF,edge:'curve',lbl:'#FFFFFF',lay:'gens'}
};
const ART={
  oak:{src:TF.AS?TF.AS('art/poster_oak.jpg'):'art/poster_oak.jpg',th:TF.AS?TF.AS('art/thumb_oak.jpg'):'art/thumb_oak.jpg',w:1316,h:1024,cx:.5,cy:.845,rx:.47,ry:.8,a0:Math.PI+.28,a1:2*Math.PI-.28,r0:.2,bg:'#F5EEDD'},
  gold:{src:TF.AS?TF.AS('art/poster_gold.jpg'):'art/poster_gold.jpg',th:TF.AS?TF.AS('art/thumb_gold.jpg'):'art/thumb_gold.jpg',w:1056,h:1024,cx:.5,cy:.7,rx:.45,ry:.67,a0:Math.PI+.2,a1:2*Math.PI-.2,r0:.2,bg:'#1B0303'},
  ink:{src:TF.AS?TF.AS('art/poster_ink.jpg'):'art/poster_ink.jpg',th:TF.AS?TF.AS('art/thumb_ink.jpg'):'art/thumb_ink.jpg',w:1296,h:1024,cx:.487,cy:.835,rx:.47,ry:.79,a0:Math.PI+.28,a1:2*Math.PI-.28,r0:.2,bg:'#EEDDBA'},
  aquarel:{src:TF.AS?TF.AS('art/poster_aquarel.jpg'):'art/poster_aquarel.jpg',th:TF.AS?TF.AS('art/thumb_aquarel.jpg'):'art/thumb_aquarel.jpg',w:1316,h:1024,cx:.515,cy:.83,rx:.47,ry:.78,a0:Math.PI+.3,a1:2*Math.PI-.3,r0:.2,bg:'#FDFDFD'}
};
['adler','tuchr','tuchb','tuchg'].forEach(k=>{const f='art/'+k+(k==='adler'?'.webp':'.jpg');ART[k]={src:TF.AS?TF.AS(f):f}});
const LAY={
  crown:{sq:'Në kurorën e pemës',de:'In der Baumkrone'},
  h:{sq:'Degë anash',de:'Äste quer'}, v:{sq:'Degë poshtë',de:'Äste nach unten'}, u:{sq:'Pemë që rritet',de:'Baum wächst nach oben'},
  ring:{sq:'Rrethi (si te Pema)',de:'Kreis (wie im Baum)',en:'Circle (as in the tree)',fr:'Cercle (comme dans l\'arbre)',it:'Cerchio (come nell\'albero)'},
  fan:{sq:'Gjysmërreth',de:'Halbkreis'}, sun:{sq:'Rreth i plotë',de:'Ganzer Kreis'}, gens:{sq:'Brezat',de:'Generationen'}, list:{sq:'Listë',de:'Liste'}
};
const NLAY=['roseta','gjysma','spirale','lumi','qilim'];
const FMT={
  a4p:{sq:'A4 për së gjati',de:'A4 hoch',w:2480,h:3508,mm:[210,297]}, a4l:{sq:'A4 për së gjeri',de:'A4 quer',w:3508,h:2480,mm:[297,210]},
  a3p:{sq:'A3 për së gjati',de:'A3 hoch',w:3508,h:4961,mm:[297,420]}, a3l:{sq:'A3 për së gjeri',de:'A3 quer',w:4961,h:3508,mm:[420,297]},
  a2p:{sq:'Poster A2',de:'Poster A2',w:4961,h:7016,mm:[420,594]}, a2l:{sq:'Poster A2 i gjerë',de:'Poster A2 quer',w:7016,h:4961,mm:[594,420]},
  a1p:{sq:'Poster A1',de:'Poster A1',w:4961,h:7016,mm:[594,841]}, a1l:{sq:'Poster A1 i gjerë',de:'Poster A1 quer',w:7016,h:4961,mm:[841,594]},
  a0p:{sq:'Poster A0',de:'Poster A0',w:4961,h:7016,mm:[841,1189]}, a0l:{sq:'Poster A0 i gjerë',de:'Poster A0 quer',w:7016,h:4961,mm:[1189,841]},
  sq:{sq:'Katror (WhatsApp, Instagram)',de:'Quadrat (WhatsApp, Instagram)',w:2160,h:2160,mm:[200,200]},
  st:{sq:'Story 9:16',de:'Story 9:16',w:2160,h:3840,mm:[180,320]}, wd:{sq:'E gjerë 16:9',de:'Breit 16:9',w:3840,h:2160,mm:[320,180]},
  auto:{sq:'Sa duhet (automatik)',de:'Automatisch passend',w:0,h:0,mm:null}
};
const L=(o)=>{if(o[TF.lang])return o[TF.lang];if(TF.lang==='sq')return o.sq;const x=window.TF_DE2&&window.TF_DE2[o.de];const i={en:0,fr:1,it:2}[TF.lang];return x&&i!=null?x[i]:o.de};
const O=Object.assign({ringTpl:'sonnenrad',colorBy:'br',fam:'all',alive:false,spouses:true,tpl:'pema',lay:'crown',fmt:'a2l',names:'first',years:true,nick:false,unnamed:true,vert:true,photos:false,scope:'all',from:'',depth:0,
  showDate:true,photoPos:'head',edge:'auto',node:'box'},TF.LS.get('poster',{}));
/* Titel, Untertitel und Fusszeile sind für alle gleich und richten sich nach der Auswahl; frühere eigene Texte gelten nicht mehr */
delete O.title;delete O.sub;delete O.foot;
const famOfTitle=p=>{const L5=TF.L5,hid=p.hid&&TF.kidOfLbl,full=hid?TF.kidOfLbl(p.id):[p.n,p.ln].filter(Boolean).join(' '),ge=hid?full:p.ln?p.n+' '+TF.genit(p.ln):TF.sqGen(p.n,p.g);const v=/^[aeiouyàâéèêîôûh]/i.test(full);
  return L5(`Trungu i Familjes së ${ge}`,`Stammbaum der Familie von ${full}`,`The Family Tree of ${full}`,`Arbre de la famille ${v?'d’':'de '}${full}`,`Albero della famiglia di ${full}`)};
const MADEBY=()=>TF.L5('Përgatitur nga JS','Erstellt von JS','Prepared by JS','Préparé par JS','Preparato da JS');
let famPhoto=null,famHead=null,famShape='round',famAR=1; // Familienfoto (und Ausschnitt für den Kreis), nur im Speicher
function cropDlg(src,done){const img=new Image();img.onload=()=>{const Dz=260,w=img.width,h=img.height,s0=Dz/Math.min(w,h);let z=1,ox=(Dz-w*s0)/2,oy=h>w?Math.max(Dz-h*s0,-(h*s0-Dz)*.12):(Dz-h*s0)/2;const sc=()=>s0*z;const clamp=()=>{const S2=sc();ox=Math.min(0,Math.max(Dz-w*S2,ox));oy=Math.min(0,Math.max(Dz-h*S2,oy))};clamp();
  TF.dialog({title:TF.L5('Zgjidh pjesën e fotos','Ausschnitt wählen','Choose the crop','Choisir le cadrage','Scegli il ritaglio'),body:`<div class="seg2" role="group" style="display:flex;gap:8px;margin:0 0 12px"><button class="btn line sm" data-fcshape="full">${esc(TF.L5('E gjithë fotoja','Ganzes Foto','Whole photo','Photo entière','Foto intera'))}</button><button class="btn sm" data-fcshape="round" aria-pressed="true">${esc(TF.L5('Rreth','Kreis','Circle','Cercle','Cerchio'))}</button></div><p class="muted" id="fc_h" style="margin:0 0 10px;font-size:14px">${esc(TF.L5('Tërhiq foton dhe zmadhoje, që fytyrat të jenë brenda rrethit.','Foto schieben und vergrössern, bis die Gesichter im Kreis sind.','Drag and zoom the photo until the faces are inside the circle.','Déplacez et agrandissez la photo jusqu’à ce que les visages soient dans le cercle.','Sposta e ingrandisci la foto finché i volti sono nel cerchio.'))}</p><div class="phcrop"><canvas id="fc_c" width="${Dz*2}" height="${Dz*2}" style="width:${Dz}px;height:${Dz}px"></canvas></div><label class="f" style="margin-top:12px"><span>${esc(TF.L5('Madhësia','Grösse','Size','Taille','Dimensione'))}</span><input type="range" id="fc_z" min="1" max="4" step="0.01" value="1"></label>`,
    actions:[{label:t('cancel'),kind:'line'},{label:TF.L5('Merre','Übernehmen','Apply','Appliquer','Applica'),fn:()=>{const o=document.createElement('canvas');o.width=o.height=700;const S2=sc();o.getContext('2d').drawImage(img,-ox/S2,-oy/S2,Dz/S2,Dz/S2,0,0,700,700);done(o.toDataURL('image/jpeg',0.9));return true}}],
    onMount:w2=>{w2.querySelector('[data-fcshape="full"]').onclick=()=>{TF.closeDlg();done('full')};const cv=w2.querySelector('#fc_c'),cx=cv.getContext('2d'),zr=w2.querySelector('#fc_z');const hp=w2.querySelector('#fc_h'),ht=hp.textContent;const small=()=>{const s=Dz/sc()<300;if(hp.classList.contains('phsmall')===s)return;hp.classList.toggle('phsmall',s);hp.classList.toggle('muted',!s);hp.textContent=s?TF.L5('Fotoja është e vogël dhe del e turbullt. Nëse mundesh, merr origjinalin.','Das Foto ist klein und wird unscharf. Nimm wenn möglich das Original.','The photo is small and will look blurry. Use the original if you can.'):ht};const draw=()=>{small();clamp();cx.setTransform(2,0,0,2,0,0);cx.clearRect(0,0,Dz,Dz);cx.drawImage(img,ox,oy,w*sc(),h*sc())};draw();
      const zoomTo=(nz,px,py)=>{nz=Math.max(1,Math.min(4,nz));const S1=sc();const ix=(px-ox)/S1,iy=(py-oy)/S1;z=nz;const S2=sc();ox=px-ix*S2;oy=py-iy*S2;draw();zr.value=z};zr.addEventListener('input',()=>zoomTo(+zr.value,Dz/2,Dz/2));
      let st=null;cv.style.touchAction='none';cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);st={x:e.clientX,y:e.clientY,ox,oy}});cv.addEventListener('pointermove',e=>{if(!st)return;ox=st.ox+(e.clientX-st.x);oy=st.oy+(e.clientY-st.y);draw()});['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,()=>{st=null}));
      cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomTo(z*(e.deltaY<0?1.1:0.9),e.clientX-r.left,e.clientY-r.top)},{passive:false})}})};img.src=src}

/* ---------- Auswahl der Personen ---------- */
const coIn=(root,set)=>root&&root!=='*'&&TF.coGroup&&!TF.epOf(root)?TF.coGroup(root).filter(x=>x!==root&&P(x)&&set.has(x)):[];
let HIDTOT=0;
function scopeSet(){
  const d=D();let root=d.root;const set=new Set();
  const allFrom=id=>{set.add(id);kidsOf(id).forEach(allFrom)};
  if(O.scope==='from'&&O.from&&P(O.from)){root=O.from;allFrom(root)}
  else if(O.scope==='line'&&P(O.from||S.me)){const me=O.from||S.me;TF.chain(me).forEach(x=>set.add(x));allFrom(me);root=TF.chain(me).slice(-1)[0]}
  else if(O.scope==='village'){d.roots.forEach(allFrom);root='*'}
  else{allFrom(root);
    /* Geschwister des Stammvaters (Heta) gehören dazu; sie stehen im Bild neben ihm am Stamm */
    const cs=TF.coGroup?TF.coGroup(root).filter(x=>x!==root&&P(x)):[];if(cs.length&&!TF.epOf(root))cs.forEach(x=>set.add(x))}
  if(O.depth){const g0=root==='*'?1:d.gen.get(root);for(const id of [...set])if(d.gen.get(id)-g0>=O.depth)set.delete(id)}
  HIDTOT=0;if([...set].some(id=>(P(id)||{}).adu)){const tot=set.size,g=id=>d.gen.get(id)||0,x=id=>{const p=P(id)||{};return p.adu||p.hid&&((P(p.p)||{}).adu||(P(p.mo)||{}).adu)};
    for(const id of [...set].sort((a,b)=>g(b)-g(a)))if(id!==root&&x(id)&&!kidsOf(id).some(c=>set.has(c)))set.delete(id);if(set.size<tot)HIDTOT=tot}
  const fm=O.fam&&O.fam!=='all'?TF.norm(O.fam).slice(0,6):'';
  if(fm||O.alive){const eff=id=>{let p=P(id),n=0;while(p&&n<40){if(p.ln)return p.ln;p=P(p.p);n++}return ''};const ok=id=>(!fm||TF.norm(eff(id)).startsWith(fm))&&(!O.alive||TF.alive(P(id)));
    const keep=new Set();const rec=id=>{let k=ok(id);for(const c of kidsOf(id))if(set.has(c)&&rec(c))k=true;if(k)keep.add(id);return k};
    const co0=root!=='*'&&TF.coGroup&&!TF.epOf(root)?TF.coGroup(root).filter(x=>x!==root&&P(x)):[];(root==='*'?d.roots:[root,...co0]).forEach(r=>{if(set.has(r))rec(r)});for(const id of [...set])if(!keep.has(id))set.delete(id);if(root!=='*'){set.add(root);co0.forEach(x=>set.add(x))}}
  return {set,root};
}
const labelNoSp=p=>{const k=O.spouses;O.spouses=false;const n=label(p);O.spouses=k;return n};
/* zu lang: zuerst den Ehepartner weglassen, nie einen Namen mitten im Wort kürzen, wenn es sich vermeiden lässt */
const fitLab=(full,short,max)=>full.length<=max?full:short.length<=max?short:short.slice(0,max-1)+'…';
const label=p=>{/* Geschiedene: nur der eigene Name */let n=O.names==='full'?TF.fullName(p):p.n;if(O.alive&&O.lay!=='list'&&!TF.alive(p)&&!O.years){const y=TF.years(p);if(y)n+=' ('+y+')'}if(O.nick&&p.nk)n+=' «'+p.nk+'»';if(O.spouses&&p.cs!=='ndare'){const sp=O.names==='full'?TF.spouseShort(p):TF.spouseFirst(p);if(sp)n+=' & '+sp}return n};
const yearsOf=p=>O.years?TF.years(p):'';

/* ---------- Bilder und Schriften für den Export einbetten ---------- */
let EMB=false;const ARTD={};let FONTCSS='';
const artHref=k=>{if(!k||!ART[k])return '';return EMB&&ARTD[k]?ARTD[k]:ART[k].src};
/* Bild laden: bei Aussetzern bis zu dreimal; was wegen des Netzes fehlt, wird gezählt (TF_miss) */
const toData=async url=>{let r=null;for(let i=0;i<3;i++){try{r=await fetch(url);if(r.ok||r.status<500)break}catch(e){r=null}await new Promise(ok=>setTimeout(ok,400*(i+1)))}
  if(!r||r.status>=500){window.TF_miss=(window.TF_miss||0)+1;throw new Error(url)}if(!r.ok)throw new Error(url);const b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
const FONTS=[['Cormorant Garamond',600,'normal','fonts/cormorant-garamond-latin-600-normal.woff2'],['Cormorant Garamond',700,'normal','fonts/cormorant-garamond-latin-700-normal.woff2'],['Cormorant Garamond',600,'italic','fonts/cormorant-garamond-latin-500-italic.woff2'],['Cormorant Garamond',700,'italic','fonts/cormorant-garamond-latin-500-italic.woff2'],['Inter',400,'normal','fonts/inter-latin-400-normal.woff2'],['Inter',600,'normal','fonts/inter-latin-600-normal.woff2'],['Inter',700,'normal','fonts/inter-latin-600-normal.woff2']];
async function prepEmbed(){const T=theme();const need=[T.art,...(T.arts||[])].filter(Boolean);
  await Promise.all(need.map(async k=>{if(!ARTD[k])ARTD[k]=await toData(ART[k].src)}));
  if(!FONTCSS){const parts=await Promise.all(FONTS.map(async([f,w,st,u])=>{try{return `@font-face{font-family:'${f}';font-weight:${w};font-style:${st};src:url(${await toData(u)}) format('woff2')}`}catch(e){return ''}}));FONTCSS=parts.join('')}}
window.TF_artSrc=k=>ART[k]&&ART[k].src;window.TF_prepEmbed=prepEmbed;window.TF_artData=async k=>{if(!ARTD[k])ARTD[k]=await toData(ART[k].src);return ARTD[k]};window.TF_toData=toData;

/* ---------- Ansichten berechnen ---------- */
function kidsIn(id,set){return kidsOf(id).filter(k=>set.has(k))}
function tidy(dir,set,roots,T){
  const fs=26,vert=(dir!=='h')&&O.vert;let maxLen=0;
  for(const id of set){const p=P(id);const y=yearsOf(p);maxLen=Math.max(maxLen,label(p).length+(y?y.length*0.85+1:0))}
  maxLen=Math.min(maxLen,34);
  const textW=maxLen*fs*0.57+(O.node==='box'?46:30);
  let nw,nh;if(dir==='h'){nw=Math.max(120,textW)+(O.photos?fs*1.75:0);nh=fs*1.75}else if(vert){nw=fs*1.45;nh=Math.max(110,textW)}else{nw=Math.max(110,textW);nh=fs*1.75}
  const gapS=dir==='h'?8:(vert?7:14),gapM=dir==='h'?64:52;
  const pos=new Map();let slot=0;
  const place=(id,d)=>{const ks=kidsIn(id,set);const main=d*((dir==='h'?nw:nh)+gapM);
    if(!ks.length){const s=slot*((dir==='h'?nh:nw)+gapS);slot++;pos.set(id,{m:main,s});return s}
    const ss=ks.map(k=>place(k,d+1));const s=(ss[0]+ss[ss.length-1])/2;pos.set(id,{m:main,s});return s};
  roots.forEach(r=>{place(r,0);slot+=0.7});
  let maxM=0,maxS=0;for(const v of pos.values()){maxM=Math.max(maxM,v.m);maxS=Math.max(maxS,v.s)}
  const W=dir==='h'?maxM+nw:maxS+nw,H=dir==='h'?maxS+nh:maxM+nh;
  const xy=v=>dir==='h'?[v.m,v.s]:dir==='v'?[v.s,v.m]:[v.s,H-nh-v.m];
  const nodes=[],edges=[];
  for(const [id,v] of pos){const [x,y]=xy(v);nodes.push({id,x,y,w:nw,h:nh,vert})}
  const edgeStyle=O.edge==='auto'?T.edge:O.edge;
  for(const [id,v] of pos){const [x,y]=xy(v);for(const k of kidsIn(id,set)){const q=pos.get(k);if(!q)continue;const [x2,y2]=xy(q);
    let a,b,c,e;if(dir==='h'){a=x+nw;b=y+nh/2;c=x2;e=y2+nh/2}else if(dir==='v'){a=x+nw/2;b=y+nh;c=x2+nw/2;e=y2}else{a=x+nw/2;b=y;c=x2+nw/2;e=y2+nh}
    if(edgeStyle==='elbow'){if(dir==='h'){const xm=(a+c)/2;edges.push(`M${a} ${b}H${xm}V${e}H${c}`)}else{const ym=(b+e)/2;edges.push(`M${a} ${b}V${ym}H${c}V${e}`)}}
    else{if(dir==='h'){const xm=(a+c)/2;edges.push(`M${a} ${b}C${xm} ${b} ${xm} ${e} ${c} ${e}`)}else{const ym=(b+e)/2;edges.push(`M${a} ${b}C${a} ${ym} ${c} ${ym} ${c} ${e}`)}}}}
  return {kind:'tidy',w:W,h:H,nodes,edges,fs};
}
let FANCAP=null;
function fan(set,root,T,full){
  const d=D();const lv=new Map();const lc=id=>{const p=P(id);let n=kidsIn(id,set).reduce((a,k)=>a+lc(k),0)+(O.unnamed?(p.um||0)+(p.uf||0):0);n=Math.max(1,n);lv.set(id,n);return n};
  let chainTop=[];if(root!=='*'){while(kidsIn(root,set).length===1&&!(P(root).um||P(root).uf)){chainTop.push(root);root=kidsIn(root,set)[0]}}
  const roots=root==='*'?d.roots.filter(r=>set.has(r)):[root];roots.forEach(lc);
  let depth=0;for(const id of set){depth=Math.max(depth,d.gen.get(id)-(root==='*'?1:d.gen.get(root)))}
  const R0=full?200:240;const rwOf=dp=>full?Math.max(120,Math.min(230,1500/Math.max(1,dp))):Math.max(140,Math.min(260,1700/Math.max(1,dp)));
  const a0=full?-Math.PI/2:Math.PI,a1=full?Math.PI*1.5:Math.PI*2;
  /* Runde 8: nur so viele Generationen, wie Namen Platz haben (kein leeres Feld ohne Hinweis) */
  const lcCap=(cap,m)=>{const f=(id,r)=>{if(r>=cap-1&&r>=0){m.set(id,1);return 1}const p=P(id);let n=kidsIn(id,set).reduce((a,k)=>a+f(k,r+1),0)+(O.unnamed?(p.um||0)+(p.uf||0):0);n=Math.max(1,n);m.set(id,n);return n};roots.forEach(r=>f(r,-1))};
  const fits=(cap,m,rw)=>{let ok=true;const dry=(id,s0,e0,dd)=>{if(!ok||dd>=cap)return;const ks=kidsIn(id,set);const tot=m.get(id);let a=s0;ks.forEach(k=>{const span=(e0-s0)*m.get(k)/tot;const r0=R0+dd*rw,r1=r0+rw-6;if(span*(r0+r1)/2<=22)ok=false;dry(k,a,a+span,dd+1);a+=span})};
    if(roots.length===1)dry(roots[0],a0,a1,0);else{const tot=roots.reduce((x,r)=>x+m.get(r),0);let a=a0;roots.forEach(r=>{const sp=(a1-a0)*m.get(r)/tot;dry(r,a,a+sp,0);a+=sp})}return ok};
  let cap=depth;for(let c=depth;c>=1;c--){const m=new Map();lcCap(c,m);if(fits(c,m,rwOf(c))){cap=c;break}if(c===1)cap=1}
  FANCAP=null;if(cap<depth){const m=new Map();lcCap(cap,m);lv.clear();m.forEach((v,k)=>lv.set(k,v));const seen=new Set(chainTop);if(chainTop.length&&TF.coGroup)TF.coGroup(chainTop[0]).forEach(x=>{if(set.has(x))seen.add(x)});const cnt=(id,dd)=>{seen.add(id);if(dd<cap)kidsIn(id,set).forEach(k=>cnt(k,dd+1))};roots.forEach(r=>cnt(r,0));/* zählen, was im Bild steht: auch die Ältesten in der Mitte */FANCAP={cap:new Set([...seen].map(x=>d.gen.get(x))).size,depth,hidden:Math.max(0,set.size-seen.size)}}
  depth=cap;const RW=rwOf(depth);
  const arcs=[],labels=[];
  const arcP=(r0,r1,s,e)=>{if(e-s>=Math.PI*2-1e-4)e=s+Math.PI*2-1e-4;const pt=(r,a)=>(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1);const Lg=e-s>Math.PI?1:0;return `M${pt(r1,s)}A${r1} ${r1} 0 ${Lg} 1 ${pt(r1,e)}L${pt(r0,e)}A${r0} ${r0} 0 ${Lg} 0 ${pt(r0,s)}Z`};
  const rec=(id,s,e,dd)=>{if(dd>=depth)return;const ks=kidsIn(id,set);const tot=lv.get(id);let a=s;
    ks.forEach(k=>{const span=(e-s)*lv.get(k)/tot;const r0=R0+dd*RW,r1=r0+RW-6;const bi=d.br.get(k);const col=T.byDepth?T.br[dd%T.br.length]:T.br[(bi==null?0:bi)%T.br.length];
      const op=T.byDepth?1:Math.max(.5,1-dd*.1);arcs.push({d:arcP(r0,r1,a+0.003,a+span-0.003),fill:col,op});
      const mid=a+span/2,rm=(r0+r1)/2,len=span*rm;const p=P(k);
      if(len>22){let deg=mid*180/Math.PI;const flip=Math.cos(mid)<0;let fs=Math.min(30,Math.max(14,len*0.55));const room=RW-20,mw=(t,f)=>tw(t,f,{family:T.font,weight:700})||t.length*f*0.56;
        /* ganze Namen: Schrift verkleinern, bevor gekürzt wird (höchstens auf 70%) */let nm=label(p);const w1=mw(nm,fs);if(w1>room){const f1=fs*room/w1;if(f1>=fs*0.7)fs=f1;else{const n2=labelNoSp(p),w2=mw(n2,fs);if(w2<=room)nm=n2;else{const f2=fs*room/w2;if(f2>=fs*0.7){fs=f2;nm=n2}else{fs=fs*0.7;nm=fitLab(n2,n2,Math.max(3,Math.floor(room/(fs*0.56))))}}}}
        labels.push({t:nm,tr:`rotate(${deg.toFixed(2)}) translate(${rm.toFixed(1)} 0)${flip?' rotate(180)':''}`,fs,light:op<0.75})}
      rec(k,a,a+span,dd+1);a+=span});};
  if(roots.length===1)rec(roots[0],a0,a1,0);else{const tot=roots.reduce((x,r)=>x+lv.get(r),0);let a=a0;roots.forEach(r=>{const sp=(a1-a0)*lv.get(r)/tot;rec(r,a,a+sp,0);a+=sp})}
  const R=R0+(depth)*RW;
  return {kind:'fan',full,R,R0,arcs,labels,root,chainTop,w:2*R,h:full?2*R:R+R0*0.2,cx:R,cy:full?R:R,fs:Math.min(...labels.map(l=>l.fs),30)};
}
/* Namen in der Krone eines gemalten Baums: Wurzel unten am Stamm, jede Generation ein Ring weiter aussen */
function crown(set,root,T,A){
  const d=D();const K=3,W=A.w*K,H=A.h*K;const cx=A.cx*W,cy=A.cy*H,RX=A.rx*W,RY=A.ry*H,AR=(RX+RY)/2;
  const lv=new Map();const lc=id=>{const p=P(id);let n=kidsIn(id,set).reduce((a,k)=>a+lc(k),0)+(O.unnamed?Math.min(2,(p.um||0)+(p.uf||0))*.4:0);n=Math.max(1,n);lv.set(id,n);return n};
  const chainTop=[];if(root!=='*'){while(kidsIn(root,set).length===1&&!(P(root).um||P(root).uf)){chainTop.push(root);root=kidsIn(root,set)[0]}}
  const roots=root==='*'?d.roots.filter(r=>set.has(r)):[root];roots.forEach(lc);
  const g0=root==='*'?1:d.gen.get(root);let depth=1;for(const id of set){if(!chainTop.includes(id))depth=Math.max(depth,d.gen.get(id)-g0+(root==='*'?1:0))}
  const bk=!!O.depth||set.size<130;const rr=dd=>A.r0+((bk?0.80:0.94)-A.r0)*(depth<=1?1:(dd-1)/(depth-1));
  const cyT=chainTop.length>3?Math.min(cy,H*0.46):cy;
  const pt=(a,r)=>[cx+r*RX*Math.cos(a),cy+r*RY*Math.sin(a)];
  const nodes=[],edges=[],trunk=[];const dens=Math.min(2.3,Math.max(1,Math.sqrt(180/Math.max(1,set.size))));const base=W*0.0125*dens;
  const lab=(p,noSp)=>{let n=noSp?labelNoSp(p):label(p);if(O.unnamed){const u=(p.um||0)+(p.uf||0);if(u)n+=' +'+u}return n};
  const meCls=id=>id===TF.S.me?'me':'';
  const place=(id,s,e,dd,par)=>{const a=(s+e)/2,r=rr(dd);const [x,y]=pt(a,r);const p=P(id);const nm=lab(p);
    const tl=(e-s)*r*AR;let fs=Math.max(base*0.62,Math.min(base*1.75,base*(1.75-dd*0.17)));
    const wH=nm.length*fs*0.5+fs*1.3;let mode='h',deg=0,anchor='middle',txt=nm;
    if(wH>tl*0.94){mode='r';fs=Math.max(base*0.5,Math.min(fs,tl*0.78,base*1.15));const room=(dd===depth?AR*0.3:(1-A.r0)/Math.max(1,depth-1)*AR*1.15);let max=Math.max(3,Math.floor(room/(fs*0.6)));if(nm.length>max){const fs2=room/(nm.length*0.6);if(fs2>=Math.max(base*0.5,fs*0.62)){fs=fs2;max=Math.max(3,Math.floor(room/(fs*0.6)))}}txt=fitLab(nm,lab(p,true),max);
      deg=a*180/Math.PI;if(Math.cos(a)<0){deg+=180;anchor='end'}else anchor='start'}
    nodes.push({id,x,y,fs,mode,deg,anchor,t:txt,cls:meCls(id)});
    if(par){const [px,py]=par;const [qx,qy]=pt(a,Math.max(A.r0*0.4,rr(Math.max(1,dd-1))*(dd===1?0.4:1)));edges.push(`M${px.toFixed(1)} ${py.toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`)}
    const ks=kidsIn(id,set);const tot=ks.reduce((q,k)=>q+lv.get(k),0)||1;let b=s;ks.forEach(k=>{const sp=(e-s)*lv.get(k)/tot;place(k,b,b+sp,dd+1,[x,y]);b+=sp})};
  const center=[cx,cyT];
  if(root==='*'){const tot=roots.reduce((x,r)=>x+lv.get(r),0);let b=A.a0;roots.forEach(r=>{const sp=(A.a1-A.a0)*lv.get(r)/tot;place(r,b,b+sp,1,center);b+=sp})}
  else{/* im Buch: jedes Kind der Wurzel bekommt genug Platz, auch kleine Äste neben grossen */const lw=k=>bk?Math.max(4,lv.get(k)):lv.get(k);const ks=kidsIn(root,set);const tot=ks.reduce((q,k)=>q+lw(k),0)||1;let b=A.a0;ks.forEach(k=>{const sp=(A.a1-A.a0)*lw(k)/tot;place(k,b,b+sp,1,center);b+=sp});
    trunk.push({id:root,x:cx,y:cyT,fs:chainTop.length?Math.min(base*2.1,(H*0.975-cyT)/(chainTop.length+0.35)/(bk?1.7:1.3)):base*2.1,cls:'root '+meCls(root)})}
  // Vorfahren mit nur einem Kind: am Stamm und in den Wurzeln, der älteste ganz unten
  const below=H*0.975-cyT;chainTop.slice().reverse().forEach((id,i,arr)=>{const gap=below/(arr.length+0.35);trunk.push({id,x:cx,y:cyT+gap*(i+1),fs:Math.min(base*(1.9-i*0.08),gap/(bk?2:1.62)),cls:'old '+meCls(id)})});
  {const top=trunk.find(x=>!TF.epOf(x.id));const sib=top&&TF.coGroup?TF.coGroup(top.id).filter(x=>x!==top.id&&set.has(x)):[];
    const pw=(id,f)=>{const p=P(id);let t=label(p);if(T.roots&&yearsOf(p))t+='  '+yearsOf(p);return (tw(t,f,{family:T.font,weight:700})||t.length*f*0.56)+f*1.6};const w0=top?pw(top.id,top.fs):0;
    sib.slice(0,2).forEach((x,i)=>{const f=top.fs*0.78,off=Math.max(W*(bk?0.12:0.16),(w0+pw(x,f))/2+f*0.8);trunk.push({id:x,x:cx+(i%2?-1:1)*off,y:top.y,fs:f,cls:'old sib '+meCls(x)})})}
  trunk.forEach(n=>{const p=P(n.id);let t=label(p);if(T.roots&&yearsOf(p))t+='  '+yearsOf(p);n.fs=Math.min(n.fs,W*(n.cls.includes('sib')?.3:.62)/(t.length*.5+1.25))});
  const minFs=Math.min(...nodes.map(n=>n.fs),base);
  return {kind:'crown',w:W,h:H,A,nodes,edges,trunk,fs:minFs,cx,cy};
}
function gens(set,T,F){if(F&&!F.x){const W0=F.w||4,H0=F.h||3,mn=F.w?Math.min(F.w,F.h):0,fr=F.w?(F.h-0.37*mn)/(F.w-0.138*mn):0.75;let last=null;for(const w of [900,960,1020,1080,1140,1200,1260,1330,1400,1500,1600,1700,1850,2000,2200,2400]){last=gens(set,T,{x:w});if(last.h/last.w<=fr)break}return last}
  const d=D();const by=new Map();for(const id of set){const g=d.gen.get(id);if(!by.has(g))by.set(g,[]);by.get(g).push(id)}
  const W=F&&F.x||2400,fs=30,lh=46;const rows=[];let y=0;const roman=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'][n]||String(n);
  [...by.keys()].sort((a,b)=>a-b).forEach((g,gi)=>{const ids=by.get(g);const groups=new Map();ids.forEach(id=>{const k=P(id).p||'_';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id)});
    const items=[];for(const [k,arr] of groups){arr.sort((a,b)=>(P(a).o||0)-(P(b).o||0));const head=P(k)?P(k).n+':':'';items.push({head,names:arr.map(id=>label(P(id))+(yearsOf(P(id))?' ('+yearsOf(P(id))+')':''))})}
    rows.push({type:'h',y,g,label:TF.L5('Brezi ','Generation ','Generation ','Génération ','Generazione ')+roman(gi+1),n:ids.length});y+=lh*1.6;
    let x=0;const lineW=W-40;let line=[];const flush=()=>{if(line.length)rows.push({type:'l',y,parts:line});line=[];x=0;y+=lh};
    const mw=s=>tw(s,fs,{family:T.font,weight:500})*1.015;items.forEach(it=>{const txt=(it.head?it.head+' ':'')+it.names.join(' · ');const w=mw(txt)+40;if(x+w>lineW&&line.length)flush();
      if(w<=lineW-x){line.push({x,head:it.head,names:it.names.join(' · ')});x+=w;return}
      /* zu lang für eine Zeile: innerhalb der Familie umbrechen */
      let head=it.head,cur=[];const room=()=>lineW-x-40-(head?mw(head+' '):0);
      it.names.forEach(nm=>{const tryW=mw([...cur,nm].join(' · ')+' ·');if(cur.length&&tryW>room()){line.push({x,head,names:cur.join(' · ')+' ·'});flush();head='';cur=[]}cur.push(nm)});
      if(cur.length){const t2=(head?head+' ':'')+cur.join(' · ');line.push({x,head,names:cur.join(' · ')});x+=mw(t2)+40}});
    flush();y+=lh*0.6});
  return {kind:'gens',w:W,h:y,rows,fs};
}
function listL(set,root,T,ratio){
  const d=D();const lines=[];const g0=root==='*'?1:d.gen.get(root);
  const walk=id=>{const p=P(id);lines.push({id,dep:d.gen.get(id)-g0,t:label(p)+(yearsOf(p)?'  '+yearsOf(p):'')});kidsIn(id,set).forEach(walk)};
  (root==='*'?d.roots.filter(r=>set.has(r)):[root,...coIn(root,set)]).forEach(walk);
  const fs=26,lh=40,colW=760;let cols=Math.max(1,Math.round(Math.sqrt(lines.length*lh*ratio/colW)));cols=Math.min(cols,8);
  const per=Math.ceil(lines.length/cols);
  return {kind:'list',w:cols*colW,h:per*lh,lines,per,colW,lh,fs};
}

/* ---------- Neue Vorlagen: Rosette, Perlenspirale, Fluss, Teppich (je drei Farben) ---------- */
const NB={ink:'#2A1A12',font:SANS,tfont:SERIF,frame:'double',edge:'curve',lbl:'#FFFFFF'};
const NT=(o)=>({muted:o.acc,node:o.bg,stroke:o.line,nodeInk:o.ink,...NB,...o});
const NEW={
  roseta:{pal:{
    a:NT({bg:'#1A0507',bg2:'#4A1018',ink:'#F6E3B4',acc:'#D9B45A',line:'#D9B45A',lead:'#12080A',br:['#A3182F','#1F5F8B','#3C7A4A','#D99A2B','#7B2D6B','#C8502A','#2A8A8A','#E0B648']}),
    b:NT({bg:'#06182B',bg2:'#164A72',ink:'#EAF4F6',acc:'#A9D3DF',line:'#D9C27A',lead:'#04101D',br:['#1C6FA8','#6FB7D8','#1B8A7C','#2F4F9E','#8FD0C4','#4B7FC4','#D8C37A','#2AA0A8']}),
    c:NT({bg:'#F4EAD5',bg2:'#FFFAF0',ink:'#3A2412',acc:'#7D5B26',line:'#B8923A',lead:'#4A3320',br:['#6F8F4E','#C9762F','#8A3B22','#D8A84A','#4F7352','#B85A3A','#A8B86A','#90A35A']})}},
  spirale:{pal:{
    a:NT({bg:'#070D22',bg2:'#1B2A57',ink:'#FBF1D6',acc:'#D9B969',line:'#D9B969',stars:1,br:['#F0C75E','#6FC3E8','#D59CF0','#9BE08C','#EF7F6B','#FFA24D','#6EE0C8','#F28FB8']}),
    b:NT({bg:'#F1E4C8',bg2:'#FBF4E4',ink:'#33200F',acc:'#80592A',line:'#A87F35',br:['#7A1424','#2F5F4A','#B8782A','#3F5A80','#8A3F6A','#A8501F','#5E6B2A','#4A4038']}),
    c:NT({bg:'#FFFFFF',bg2:'#FFFFFF',ink:'#1B2A22',acc:'#3F6052',line:'#1F6F50',br:['#1F6F50','#D5522F','#2C7FB8','#E0A526','#8E44AD','#C2185B','#16A085','#E67E22']})}},
  lumi:{pal:{
    a:NT({bg:'#F7FBFB',bg2:'#DCECEE',lin:1,ink:'#0F2F3C',acc:'#2F6474',line:'#7FB3BF',src:'#155E7A',br:['#1F78A4','#5B8FD0','#16697A','#2A9D8F','#3AA6C9','#6BB7A7','#4A74B8','#2F9AB0']}),
    b:NT({bg:'#1D0608',bg2:'#360C12',lin:1,ink:'#FBECCB',acc:'#DFBD74',line:'#C9A24E',src:'#C8963A',br:['#E0B04A','#F0CF86','#E69A56','#D9653B','#C23B4E','#C79A3A','#D98A8A','#E8BF5E']}),
    c:NT({bg:'#FFFAF0',bg2:'#F6EAD2',lin:1,ink:'#2B1A10',acc:'#6E5538',line:'#B8923A',src:'#7A1424',br:['#7A1424','#3F6E4F','#9A4A78','#C98B2B','#2F5D86','#C5562E','#66782F','#86603A']})}},
  qilim:{pal:{
    a:NT({bg:'#F6ECD9',ink:'#1B1412',acc:'#7A1424',line:'#D9A13A',band:'#1B1412',frame:'qilim',br:['#B3122B','#D9A13A','#3A3430','#7A1424','#C8502A','#8A1C2C','#5A2A1C','#1B1412']}),
    b:NT({bg:'#EFE2C8',ink:'#3A2412',acc:'#7B3A24',line:'#C99B45',band:'#5A3A22',frame:'qilim',br:['#A4552A','#D1A04A','#5F7046','#7B3A24','#B9763A','#8A8A54','#46593F','#94603A']}),
    c:NT({bg:'#F3F6F8',ink:'#14304F',acc:'#1D4E89',line:'#D0A03F',band:'#14304F',frame:'qilim',br:['#1D4E89','#E0B04A','#C0392B','#2A7F9E','#14304F','#4F7CAC','#8C2F39','#2D6A6A']})}}
};
NEW.gjysma=NEW.roseta;
const palOf=l=>{const N=NEW[l];const k=(O.pals||{})[l];return N.pal[k]?k:'a'};
const theme=()=>NEW[O.lay]?NEW[O.lay].pal[palOf(O.lay)]:TPL[O.tpl]||TPL.pema;
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixC=(a,b,t)=>{const x=hx(a),y=hx(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lumC=c=>{const v=hx(c).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
/* helle oder dunkle Schrift, je nachdem was auf der Farbe besser lesbar ist */
const onC=c=>{const l=lumC(c);return (l+.05)/(lumC('#1C0F09')+.05)>1.05*.97/(l+.05)?'#1C0F09':'#FFFAEC'};
const SHD=[['#ffffff',.04],['#000000',.1],['#ffffff',.13],['#000000',.02]];
/* gemeinsame Vorbereitung: Älteste (eine Linie) in die Mitte, danach die Äste */
function base2(set,root,need){
  const un=p=>O.unnamed?(p.um||0)+(p.uf||0):0;let chain=[],top='*',heads;
  if(root==='*')heads=D().roots.filter(r=>set.has(r));
  else{top=root;chain=[top];for(let g=0;g<40;g++){const k=kidsIn(top,set);if(k.length!==1||un(P(top)))break;top=k[0];chain.push(top)}heads=kidsIn(top,set)}
  const co=coIn(root,set);const nm=id=>(P(id)||{}).n||'?';
  const ctr=root==='*'?[TF.S.meta.village||'']:[[chain[0],...co].map(nm).join(' · '),...chain.slice(1).map(nm)];
  const lv=new Map(),dep=new Map(),br=new Map();let md=-1;
  const go=(id,d,b)=>{md=Math.max(md,d);dep.set(id,d);br.set(id,root==='*'&&D().br.has(id)?D().br.get(id):b);let n=un(P(id));kidsIn(id,set).forEach(k=>n+=go(k,d+1,b));if(un(P(id)))md=Math.max(md,d+1);n=Math.max(n?need?need(d):1:1,n);lv.set(id,n);return n};
  heads.forEach((h,i)=>go(h,0,i));const un0=root==='*'?0:un(P(top));if(un0)md=Math.max(md,0);
  return {chain,top,heads,ctr,lv,dep,br,md,un,un0,tot:Math.max(1,heads.reduce((a,h)=>a+lv.get(h),0)+un0),dead:id=>O.alive&&!TF.alive(P(id))};
}
const w1=(s,fam=SANS,wt=600)=>tw(s,100,{family:fam,weight:wt})/100||s.length*.56;
/* Name so gross wie möglich: ganz, sonst ohne Ehepartner, nie abgeschnitten */
const fitN=(p,max,room)=>{let n=label(p),f=Math.min(max,room/w1(n));if(f<max*.66){const s=labelNoSp(p),g=Math.min(max,room/w1(s));if(g>f*1.12){n=s;f=g}}return [n,f]};
const TX=(x,y,s,f,c,o='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${f.toFixed(2)}" fill="${c}" ${o}>${esc(s)}</text>`;
/* Namen der Ältesten in eine Scheibe schreiben, der Letzte am grössten */
function discText(lines,R,cx,cy,ink,acc){const n=lines.length;let f=R*.44;const big=1.4;
  for(;f>3;f*=.95){const hs=lines.map((_,i)=>f*(i===n-1?big:1)*1.12),H=hs.reduce((a,b)=>a+b,0);if(H>R*1.75)continue;let y=-H/2,ok=true;for(let i=0;i<n;i++){const s=f*(i===n-1?big:1);const e=Math.max(Math.abs(y+hs[i]*.12),Math.abs(y+hs[i]*.88));if(e>=R*.96||w1(lines[i],SERIF,700)*s>2*Math.sqrt(R*R*.92-e*e)){ok=false;break}y+=hs[i]}if(ok)break}
  const hs=lines.map((_,i)=>f*(i===n-1?big:1)*1.12);let y=cy-hs.reduce((a,b)=>a+b,0)/2,o='';lines.forEach((l,i)=>{o+=TX(cx,y+hs[i]/2,l,f*(i===n-1?big:1),i===n-1?acc:ink,`font-weight="700" font-family='${SERIF}'`);y+=hs[i]});return o}
/* weitere Vorlagen aus kunst.js */
const KU=window.TF_KUNST({base2,P,kidsIn,label,labelNoSp,esc,w1,onC,mixC,lumC,discText,SERIF,SANS,L5:TF.L5,art:artHref,setCap:c=>{FANCAP=c},coIn,gen:id=>D().gen.get(id),thumb:TF.AS?TF.AS('art/thumb_adler.jpg'):'art/thumb_adler.jpg'});KU.keys.forEach(k=>{NEW[k]={pal:KU.PAL[k]};NLAY.push(k)});
if(!TPL[O.tpl]){O.tpl='pema';O.lay='crown'}if(!LAY[O.lay]&&!NLAY.includes(O.lay))O.lay=TPL[O.tpl].lay;
function roseta(set,root,T,half){
  const RO=478,B0=base2(set,root),R0=B0.md<0?300:half?120:94,Z=1060,cx=Z/2,cy=half?524:Z/2;
  /* innere Felder nie so schmal, dass der Name winzig wird */const B=base2(set,root,d=>Math.min(3,RO*.88/(R0+(d+.5)*(RO-R0)/(B0.md+1)))),big=Math.max(1,Math.min(2.3,Math.sqrt(70/B.tot))),A0=half?-Math.PI:-Math.PI/2,A1=half?0:Math.PI*1.5;const gold=T.line;let mf=99;
  const wt=[];for(let d=0;d<=B.md;d++)wt.push(d===0?.85:d<B.md?1.1:.8);const sw=wt.reduce((a,b)=>a+b,0)||1;const rr=[R0];wt.forEach(w=>rr.push(rr[rr.length-1]+w/sw*(RO-R0)));
  const pt=(r,a)=>(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1);
  const wedge=(r0,r1,a,b)=>{if(b-a>=Math.PI*2-1e-4)b=a+Math.PI*2-1e-3;const g=b-a>Math.PI?1:0;return `M${pt(r0,a)}L${pt(r1,a)}A${r1.toFixed(1)} ${r1.toFixed(1)} 0 ${g} 1 ${pt(r1,b)}L${pt(r0,b)}A${r0.toFixed(1)} ${r0.toFixed(1)} 0 ${g} 0 ${pt(r0,a)}Z`};
  let o='',tx='';const half2=(r,f)=>half?`<path d="M${cx-r} ${cy}A${r} ${r} 0 0 1 ${cx+r} ${cy}Z" fill="${f}"/>`:`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
  if(B.md>=0){o+=half2(498,T.lead);const m=half?24:48;for(let k=0;k<m;k++){const a=A0+(A1-A0)*(k+.5)/m,x=cx+494*Math.cos(a),y=cy+494*Math.sin(a),c=T.br[k%T.br.length];o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="25" fill="${mixC(c,'#ffffff',.12)}" stroke="${T.lead}" stroke-width="5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8.500" fill="${mixC(gold,'#ffffff',lumC(c)>.35?0:.15)}" stroke="${T.lead}" stroke-width="1.5"/>`}
    o+=half2(RO+3,T.lead)}
  const sk=d=>[4.5,2.8,2,1.5][Math.min(3,d)];
  const rad=(r,a,s,f,c)=>{const dg=a*180/Math.PI,fl=Math.cos(a)<-1e-6;return `<text transform="translate(${pt(r,a)}) rotate(${(dg+(fl?180:0)).toFixed(2)})" text-anchor="middle" dominant-baseline="central" font-size="${f.toFixed(2)}" font-weight="600" fill="${c}">${esc(s)}</text>`};
  const unC=(n,a,b,d,c)=>{const r0=rr[d],r1=rr[d+1]||RO,m=(a+b)/2;o+=`<path d="${wedge(r0,RO,a,b)}" fill="${mixC(c,'#ffffff',.45)}" stroke="${T.lead}" stroke-width="${sk(d)}" stroke-dasharray="5 4"/>`;const f=Math.min(13,(b-a)*(r0+r1)/2*.7);if(f>2)tx+=rad((r0+r1)/2,m,'+'+n,f,'#1C0F09')};
  let ix=0;const go=(id,a,b)=>{const d=B.dep.get(id),p=P(id),ks=kidsIn(id,set),un=B.un(p),leaf=!ks.length&&!un,s=SHD[ix++%4];let c=T.br[B.br.get(id)%T.br.length];const c0=c;c=mixC(c,s[0],s[1]);if(B.dead(id))c=mixC(c,'#8d867e',.45);
    const r0=rr[d];let r1=rr[d+1];const m=(a+b)/2,span=b-a,mx=[26,17,14,13][Math.min(3,d)]*Math.min(1.7,big);
    /* ohne Kinder: Feld bis zum Rand, Name aussen, wo am meisten Platz ist */
    if(leaf){const Re=RO-5,q=.84*span,mx2=(d<2?17:14)*big,ft=s=>{const w=w1(s);return Math.min(mx2,q*Re/(1+q*w),(Re-r0-4)/w)};let n=label(p),f=ft(n);const n2=labelNoSp(p),f2=ft(n2);if(f<mx2*.7&&f2>f*1.15){n=n2;f=f2}
      const inn=Re-w1(n)*f-6;o+=`<path d="${wedge(r0,RO,a,b)}" fill="${c}" stroke="${T.lead}" stroke-width="${sk(d+(span<.06?2:0))}"/>`;
      if(inn-r0>34){const k=Math.min(4,Math.floor((inn-r0)/34));for(let i=0;i<k;i++){const r=r0+(inn-r0)*(i+.5)/k,z=Math.min(7,span*r*.26);if(z>.8)o+=`<circle cx="${(cx+r*Math.cos(m)).toFixed(1)}" cy="${(cy+r*Math.sin(m)).toFixed(1)}" r="${z.toFixed(1)}" fill="${mixC(c,'#ffffff',.42)}"/>`}}
      const fl=Math.cos(m)<-1e-6;tx+=`<text transform="translate(${pt(Re,m)}) rotate(${(m*180/Math.PI+(fl?180:0)).toFixed(2)})" text-anchor="${fl?'start':'end'}" dominant-baseline="central" font-size="${f.toFixed(2)}" font-weight="600" fill="${onC(c)}">${esc(n)}</text>`;mf=Math.min(mf,f);return}
    let rm=(r0+r1)/2,room=r1-r0-9;let [n,f]=fitN(p,Math.min(mx,span*rm*.86),room);
    o+=`<path d="${wedge(r0,r1,a,b)}" fill="${c}" stroke="${T.lead}" stroke-width="${sk(d+(span<.06?2:0))}"/>`;
    /* breite Felder: Name quer zum Kreis, wenn er so grösser wird */
    let done=false;if(span<Math.PI*1.2){const nn=label(p),W=w1(nn);let g=mx*1.15;for(;g>f*1.15;g*=.94){const w=W*g;if(w<=2*rm*Math.sin(Math.min(span,Math.PI)/2)*.84&&g*1.1+w*w/(8*rm)<=(r1-r0)*.86)break}if(g>f*1.15){const lo=Math.sin(m)>.05;tx+=`<text transform="translate(${pt(rm-(lo?-1:1)*Math.pow(W*g,2)/(rm*20),m)}) rotate(${(m*180/Math.PI+(lo?-90:90)).toFixed(2)})" text-anchor="middle" dominant-baseline="central" font-size="${g.toFixed(2)}" font-weight="600" fill="${onC(c)}">${esc(nn)}</text>`;f=g;done=true}}
    if(!done)tx+=rad(rm,m,n,f,onC(c));mf=Math.min(mf,f);
    const t=ks.reduce((x,k)=>x+B.lv.get(k),0)+un;let q=a;ks.forEach(k=>{const e=span*B.lv.get(k)/t;go(k,q,q+e);q+=e});if(un)unC(un,q,b,d+1,c0)};
  let q=A0;B.heads.forEach(h=>{const e=(A1-A0)*B.lv.get(h)/B.tot;go(h,q,q+e);q+=e});if(B.un0)unC(B.un0,q,A1,0,gold);
  if(B.md>=0){o+=`<defs><radialGradient id="rgl" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${RO}"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient></defs>`+half2(RO,'url(#rgl)')}
  o+=tx+half2(R0,T.lead)+half2(R0-7,gold)+half2(R0-13,mixC(gold,'#ffffff',.75));
  o+=half?discText(B.ctr,(R0-13)*.52,cx,cy-(R0-13)*.45,'#3B2410','#7A1424'):discText(B.ctr,R0-17,cx,cy,'#3B2410','#7A1424');
  return {kind:'raw',w:Z,h:half?cy+6:Z,fs:mf===99?20:mf,raw:o}}
function spirale(set,root,T){
  const B=base2(set,root),Z=1060,c0=Z/2,Rm=522;let o='';const it=[];let lvl=B.heads.map(id=>({id}));if(B.un0)lvl.push({un:B.un0,b:0});
  while(lvl.length){it.push(...lvl);const nx=[];lvl.forEach(x=>{if(!x.id)return;kidsIn(x.id,set).forEach(k=>nx.push({id:k}));const u=B.un(P(x.id));if(u)nx.push({un:u,b:B.br.get(x.id)})});lvl=nx}
  it.forEach(x=>{if(x.id){const p=P(x.id);x.t=label(p);x.s=labelNoSp(p);x.w=w1(x.t);x.ws=w1(x.s);x.b=B.br.get(x.id);x.h=B.dep.get(x.id)===0&&it.length>8}else{x.t=x.s='+'+x.un;x.w=x.ws=w1(x.t)}});
  const R0=it.length?92:300;const ws=it.map(x=>x.w).sort((a,b)=>a-b),W9=ws.length?ws[Math.floor((ws.length-1)*.9)]:1;let fs=34,pl=[];
  for(;fs>2;fs*=.965){const dt=fs*.42,pitch=W9*fs+dt*2+fs*.75;pl=[];let th=0,r=R0+fs*1.1,ok=true;const r00=r;for(const x of it){const sl=fs*(x.h?1.75:1.2);th+=sl/2/r;r=r00+pitch*th/(2*Math.PI);pl.push([r,th]);if(r+dt+W9*fs+fs*.4>Rm){ok=false;break}th+=sl/2/r}if(ok){pl.end=th;pl.r0=r00;pl.pitch=pitch;break}}
  /* wenige Personen: ein voller Kreis statt eines Bogens */
  if(it.length&&pl.end<Math.PI*1.9){const r=pl.r0*.15+.85*Math.max(pl.r0,Rm-fs*.82-W9*fs),q=Math.PI*2/pl.end;pl.forEach(p=>{p[0]=r;p[1]*=q});pl.end=Math.PI*2;pl.r0=r;pl.pitch=0;pl.R0=Math.min(200,Math.max(R0,r*.55))}
  if(it.length){const n=Math.max(40,Math.round(pl.end*24));let d='';for(let i=0;i<=n;i++){const t=pl.end*i/n,r=pl.r0+pl.pitch*t/(2*Math.PI),a=t-Math.PI/2;d+=(i?'L':'M')+(c0+r*Math.cos(a)).toFixed(1)+' '+(c0+r*Math.sin(a)).toFixed(1)}
    o+=`<path d="${d}" fill="none" stroke="${T.line}" stroke-width="${(fs*1.1).toFixed(1)}" stroke-opacity=".16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${T.line}" stroke-width="${(fs*.2).toFixed(1)}" stroke-linecap="round"/>`}
  let mf=fs;it.forEach((x,i)=>{const [r,t]=pl[i],a=t-Math.PI/2,px=c0+r*Math.cos(a),py=c0+r*Math.sin(a),dt=fs*(x.h?.55:.4);let c=T.br[(x.b||0)%T.br.length];if(x.id&&B.dead(x.id))c=mixC(c,'#8d867e',.55);
    o+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(dt*1.28).toFixed(1)}" fill="${T.bg2||T.bg}"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${dt.toFixed(1)}" fill="${x.id?c:'none'}" stroke="${mixC(c,'#ffffff',x.id?.4:0)}" stroke-width="${(fs*.07).toFixed(2)}"/>`+(x.id?`<circle cx="${(px-dt*.3).toFixed(1)}" cy="${(py-dt*.34).toFixed(1)}" r="${(dt*.26).toFixed(1)}" fill="#fff" opacity=".6"/>`:'');
    const room=W9*fs*1.02;let s=x.t,f=fs*(x.h?1.3:1);if(x.w*f>room){f=Math.max(fs*.72,room/x.w);if(x.w*f>room+.1){s=x.s;f=Math.min(fs,room/x.ws)}}mf=Math.min(mf,f);
    const fl=Math.cos(a)<-1e-6,ro=r+dt+fs*.42;o+=`<text transform="translate(${(c0+ro*Math.cos(a)).toFixed(1)} ${(c0+ro*Math.sin(a)).toFixed(1)}) rotate(${(a*180/Math.PI+(fl?180:0)).toFixed(2)})" text-anchor="${fl?'end':'start'}" dominant-baseline="central" font-size="${f.toFixed(2)}" font-weight="${x.h?700:600}" fill="${T.ink}">${esc(s)}</text>`});
  const Rz=pl.R0||R0;o+=`<circle cx="${c0}" cy="${c0}" r="${Rz-4}" fill="${T.line}"/><circle cx="${c0}" cy="${c0}" r="${Rz-10}" fill="${mixC(T.line,'#ffffff',.8)}"/>`+discText(B.ctr,Rz-14,c0,c0,'#3B2410','#7A1424');
  /* welche Farbe gehört zu welchem Ast */
  let h=Z;if(root!=='*'&&B.heads.length>1&&B.heads.length<=12){const st=Z/B.heads.length;h=Z+74;B.heads.forEach((id,i)=>{const x=st*(i+.5),s=P(id).n;o+=`<circle cx="${x.toFixed(1)}" cy="${Z+24}" r="8" fill="${T.br[i%T.br.length]}"/>`+TX(x,Z+52,s,Math.min(19,st*.9/w1(s)),T.ink,'font-weight="600"')})}
  return {kind:'raw',w:Z,h,fs:mf,raw:o}}
function lumi(set,root,T,ratio){
  const B=base2(set,root),ver=ratio>=1,rx=ver?ratio:1/ratio;const all=[...B.dep.keys()];let WM=2,WI=2;all.forEach(id=>{const w=Math.min(w1(labelNoSp(P(id)))*1.5,w1(label(P(id))));if(kidsIn(id,set).length||B.un(P(id)))WI=Math.max(WI,w);else if(B.dep.get(id)===B.md)WM=Math.max(WM,w)});
  const cn=B.ctr.length,cw=Math.max(...B.ctr.map(s=>w1(s,SERIF,700)));let u=26,fs,S,BF,cH,G,M,tl;
  S=Math.max(B.tot,3)*u;const calc=f=>{fs=f;BF=Math.max(f*1.2,Math.min(f*4,S*.03));if(B.tot<40)BF=Math.max(BF,f*1.7);const st=ver?BF*2.3:cw*BF+BF*2.2;cH=cn*st+BF*.6;tl=WM*f+f*1.2;return cH+(B.md<0?0:(B.md+1)*(WI*f*1.15+f*5)+tl)};
  /* Schrift so wählen, dass sie auf dem Blatt am grössten wird */
  {let bf=u*.78,bq=0;for(let f=u*.78;f>u*.03;f*=.95){const m=calc(f),q=f/Math.max(S,ver?cw*BF*1.5:0,m*rx);if(q>bq*1.0001){bq=q;bf=f}}M=calc(bf);S=Math.max(S,M*rx,ver?cw*BF*1.5+BF*2:0);G=B.md<0?0:Math.max(WI*fs*1.15+fs*5,(S/rx-cH-tl)/(B.md+1));if(B.md<0&&!ver)S=Math.max(BF*4,60);M=cH+(B.md<0?0:(B.md+1)*G+tl)}
  const XY=(m,s)=>ver?s.toFixed(1)+' '+m.toFixed(1):m.toFixed(1)+' '+s.toFixed(1);let o='<defs>',rib='',hi='',tx='',gi=0,mf=fs;
  const band=(s1,w,m1,s2,v,m2,ca,cb,hl)=>{const mm=(m1+m2)/2;let f=ca;if(ca!==cb){const id='rv'+gi++;o+=`<linearGradient id="${id}" x1="0" y1="0" x2="${ver?0:1}" y2="${ver?1:0}"><stop offset="0" stop-color="${ca}"/><stop offset="1" stop-color="${cb}"/></linearGradient>`;f=`url(#${id})`}
    rib+=`<path d="M${XY(m1,s1-w/2)}C${XY(mm,s1-w/2)} ${XY(mm,s2-v/2)} ${XY(m2,s2-v/2)}L${XY(m2,s2+v/2)}C${XY(mm,s2+v/2)} ${XY(mm,s1+w/2)} ${XY(m1,s1+w/2)}Z" fill="${f}"/>`;
    if(hl)[-.22,.2].forEach(q=>{hi+=`<path d="M${XY(m1,s1+q*w)}C${XY(mm,s1+q*w)} ${XY(mm,s2+q*v)} ${XY(m2,s2+q*v)}" fill="none" stroke="#fff" stroke-width="${Math.min(fs*.14,v*.05).toFixed(1)}" stroke-opacity=".38"/>`})};
  const pill=(m,s,t,f,c,rot,ser)=>{const [x,y]=ver?[s,m]:[m,s],w=(ser?w1(t,SERIF,700):w1(t))*f+f*1.1,h=f*(ser?1.5:1.32);return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${rot?' rotate(90)':''}"><rect x="${(-w/2).toFixed(1)}" y="${(-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h/2).toFixed(1)}" fill="${T.bg}" stroke="${c}" stroke-width="${(f*.08).toFixed(1)}"/>${TX(0,0,t,f,T.ink,ser?`font-weight="700" font-family='${SERIF}'`:'font-weight="600"')}</g>`};
  const leafT=(m,s,t,f,c,fill)=>{const [x,y]=ver?[s,m]:[m,s];return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(fs*.36).toFixed(1)}" fill="${fill?c:T.bg}" stroke="${fill?T.bg:c}" stroke-width="${(fs*.12).toFixed(1)}"/><text transform="translate(${XY(m+fs*.75,s).replace(' ',' ')})${ver?' rotate(90)':''}" dominant-baseline="central" font-size="${f.toFixed(2)}" font-weight="600" fill="${T.ink}">${esc(t)}</text>`};
  const Um=S/B.tot,cap=d=>Math.max(Um*.3,S*[.095,.034,.014,.009][Math.min(3,d)]),ww=(wd,d)=>Math.min(wd*.76,cap(d)),mOf=d=>cH+(d+1)*G-(ver?0:0);
  const step=(cH-BF*.6)/cn,cm=i=>step*(i+.5),bigW=Math.min(S*.2,BF*7);
  const go=(id,a,wd)=>{const d=B.dep.get(id),p=P(id),ks=kidsIn(id,set),un=B.un(p),m=mOf(d),s=a+wd/2,w=ww(wd,d);let c=T.br[B.br.get(id)%T.br.length];const dc=B.dead(id)?mixC(c,'#8d867e',.5):c;
    if(!ks.length&&!un){let t=label(p),f=fs;const rm=tl-fs*.9+(B.md-d)*G;if(w1(t)*f>rm){f=rm/w1(t);if(f<fs*.72){t=labelNoSp(p);f=Math.min(fs,rm/w1(t))}}mf=Math.min(mf,f);tx+=leafT(m,s,t,f,dc,1);return}
    const tt=ks.reduce((x,k)=>x+B.lv.get(k),0)+un;let q=a,off=-w/2;ks.forEach(k=>{const e=wd*B.lv.get(k)/tt,pw=w*B.lv.get(k)/tt;band(s+off+pw/2,pw,m,q+e/2,ww(e,d+1),mOf(d+1),c,c,d<1);off+=pw;go(k,q,e);q+=e});
    if(un){const e=wd*un/tt,pw=w*un/tt;band(s+off+pw/2,pw,m,q+e/2,ww(e,d+1)*.6,mOf(d+1),c,mixC(c,T.bg,.5));tx+=leafT(mOf(d+1),q+e/2,'+'+un,fs,c,0)}
    const t=label(p),W=w1(t);let f,rot=false;if(ver){f=Math.min(fs*[2,1.5,1.2,1.1][Math.min(3,d)],wd*.96/(W+1.1));if(f<fs*1.02){rot=true;f=Math.min(fs*1.3,wd*.74,(G*.62)/(W+1.1))}}else f=Math.min(fs*[2,1.5,1.2,1.1][Math.min(3,d)],wd*.74,G*.62/(W+1.1));
    mf=Math.min(mf,f);tx+=pill(m,s,t,f,dc,rot)};
  const src=T.src,mid=S/2;if(cn>1)for(let i=0;i<cn-1;i++){const f=i=>bigW*(.25+.75*i/(cn-1));band(mid,f(i),cm(i),mid,f(i+1),cm(i+1),src,src,0)}
  if(B.md>=0){let q=0,off=-bigW/2;B.heads.forEach(h=>{const e=B.lv.get(h)*Um,pw=bigW*B.lv.get(h)/B.tot;band(mid+off+pw/2,pw,cm(cn-1),q+e/2,ww(e,0),mOf(0),src,T.br[B.br.get(h)%T.br.length],1);off+=pw;go(h,q,e);q+=e});
    if(B.un0){const e=B.un0*Um,pw=bigW*B.un0/B.tot;band(mid+off+pw/2,pw,cm(cn-1),q+e/2,ww(e,0)*.6,mOf(0),src,mixC(src,T.bg,.5));tx+=leafT(mOf(0),q+e/2,'+'+B.un0,fs,src,0)}}
  B.ctr.forEach((t,i)=>{tx+=pill(cm(i),mid,t,BF*(i===cn-1?1.25:1),src,false,true)});
  o+='</defs>'+rib+hi+tx;return {kind:'raw',w:ver?S:M,h:ver?M:S,fs:mf,raw:o}}
function qilim(set,root,T,ratio){
  const B=base2(set,root),fs=26,rh=fs*2.75,gold=T.line;const G=[];B.dep.forEach((d,id)=>{(G[d]=G[d]||[]).push({id})});
  /* Reihenfolge nach Ästen, dazu die Kinder ohne Namen */
  const rows0=[];let lvl=B.heads.map(id=>({id}));if(B.un0)lvl.push({un:B.un0,b:0});while(lvl.length){rows0.push(lvl);const nx=[];lvl.forEach(x=>{if(!x.id)return;kidsIn(x.id,set).forEach(k=>nx.push({id:k}));const u=B.un(P(x.id));if(u)nx.push({un:u,b:B.br.get(x.id)})});lvl=nx}
  const ws=[...B.dep.keys()].map(id=>w1(label(P(id)))).sort((a,b)=>a-b),W9=ws.length?ws[Math.floor((ws.length-1)*.88)]:6,cw=(W9+2.3)*fs,SB=52;
  const cs=B.ctr,cW=cs.reduce((a,s)=>a+w1(s,SERIF,700)*46+130,0);
  const wOf=K=>Math.max(K*cw,520),ch=W=>Math.max(1,Math.ceil(cW/W)),hOf=K=>{const W=wOf(K);return ch(W)*112+30+rows0.reduce((a,r)=>a+SB+28+Math.ceil(r.length/Math.floor(W/cw))*rh,0)+SB};
  let K=1,best=1e9;for(let k=1;k<=40;k++){const e=Math.abs(Math.log(wOf(k)/hOf(k)/ratio));if(e<best){best=e;K=k}}
  const W=wOf(K);let o='',y=0,mf=fs;const n0=Math.max(1,Math.floor(W/cw));
  const tri=(y,h,c,up)=>{const n=Math.max(8,Math.round(W/44)),s=W/n;let d='';for(let i=0;i<n;i++)d+=`M${(i*s).toFixed(1)} ${y}l${(s/2).toFixed(1)} ${up?-h:h}l${(s/2).toFixed(1)} ${up?h:-h}z`;return `<path d="${d}" fill="${c}"/>`};
  const sep=(t,k)=>{const a=T.br[k%T.br.length]===T.band?T.br[0]:T.br[k%T.br.length],b=T.br[(k+1)%T.br.length]===T.band?T.br[0]:T.br[(k+1)%T.br.length];o+=`<rect x="0" y="${y}" width="${W}" height="${SB}" fill="${T.band}"/>`+tri(y,20,a)+tri(y+SB,20,b,1);if(t){const w=Math.min(W*.5,w1(t,SERIF,700)*25+70);o+=`<path d="M${W/2-w/2-22} ${y+SB/2}L${W/2-w/2} ${y+3}H${W/2+w/2}L${W/2+w/2+22} ${y+SB/2}L${W/2+w/2} ${y+SB-3}H${W/2-w/2}Z" fill="${T.bg}" stroke="${gold}" stroke-width="3"/>`+TX(W/2,y+SB/2,t,25,T.acc,`font-weight="700" font-family='${SERIF}'`)}y+=SB};
  const loz=(x,y,w,h,c,s,f,ser,dash)=>{const q=Math.min(w*.16,h*.62);o+=`<path d="M${(x-w/2).toFixed(1)} ${y.toFixed(1)}L${(x-w/2+q).toFixed(1)} ${(y-h/2).toFixed(1)}H${(x+w/2-q).toFixed(1)}L${(x+w/2).toFixed(1)} ${y.toFixed(1)}L${(x+w/2-q).toFixed(1)} ${(y+h/2).toFixed(1)}H${(x-w/2+q).toFixed(1)}Z" fill="${c}" stroke="${gold}" stroke-width="${ser?5:2.5}"${dash?' stroke-dasharray="7 5"':''}/>`+TX(x,y,s,f,onC(c),ser?`font-weight="700" font-family='${SERIF}'`:'font-weight="600"')};
  const ROM=n=>['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'][n]||String(n);
  /* die Ältesten */
  {const per=Math.ceil(cs.length/ch(W));y+=8;for(let i=0;i<cs.length;i+=per){const R=cs.slice(i,i+per),ww=R.map(s=>w1(s,SERIF,700)*46+100),tot=ww.reduce((a,b)=>a+b,0)+(R.length-1)*30,sc=Math.min(1,W/tot);let x=W/2-tot*sc/2;R.forEach((s,j)=>{const w=ww[j]*sc,last=i+j===cs.length-1;if(j)o+=`<path d="M${x-30*sc} ${y+50}h${30*sc}" stroke="${gold}" stroke-width="6"/>`;loz(x+w/2,y+50,w,last?96:82,last?T.br[0]:T.band,s,(last?50:44)*sc,1);x+=w+30*sc});y+=112}y+=14}
  rows0.forEach((r,g)=>{sep(TF.L5('Brezi ','Generation ','Generation ','Génération ','Generazione ')+ROM((B.chain.length||0)+g+1),g);y+=14;
    for(let i=0;i<r.length;i+=n0){const R=r.slice(i,i+n0),s=W/n0,xo=(W-s*R.length)/2;R.forEach((x,k)=>{const b=x.id?B.br.get(x.id):x.b||0;let c=T.br[b%T.br.length];if(!x.id){loz(xo+s*(k+.5),y+rh/2,s-8,rh-14,mixC(c,'#ffffff',.6),'+'+x.un,fs*.9,0,1);return}if(B.dead(x.id))c=mixC(c,'#8d867e',.5);const [n,f]=fitN(P(x.id),g===0?fs*1.12:fs,(s-8)-fs*1.75);mf=Math.min(mf,f);loz(xo+s*(k+.5),y+rh/2,s-8,rh-14,c,n,f)});y+=rh}y+=14});
  sep('',rows0.length);
  /* Rest der Seite mit Rauten füllen, damit der Teppich nie halb leer ist */
  const rest=W/ratio-y;if(rest>90){const h=Math.min(rest-24,W*.13,260),n=Math.max(3,Math.round(W/(h*.95))),s=W/n,yy=y+20+h/2;for(let k=0;k<n;k++){const x=s*(k+.5),c=T.br[k%T.br.length];[[1,c],[.62,T.bg],[.34,gold]].forEach(([f,cc])=>{o+=`<path d="M${(x-s*.45*f).toFixed(1)} ${yy.toFixed(1)}L${x.toFixed(1)} ${(yy-h/2*f).toFixed(1)}L${(x+s*.45*f).toFixed(1)} ${yy.toFixed(1)}L${x.toFixed(1)} ${(yy+h/2*f).toFixed(1)}z" fill="${cc}"/>`})}y=yy+h/2+4}
  return {kind:'raw',w:W,h:y,fs:mf,raw:o}}

/* ---------- Auswahl: Form, dazu passende Vorlagen, dazu passende Farben ---------- */
const X5=a=>TF.L5(...a);
const FORMS={
  k:{l:['Rrethi','Kreis','Circle','Cercle','Cerchio'],i:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/><path d="M12 3v5.400M12 15.600V21M3 12h5.400M15.600 12H21"/>'},
  b:{l:['Pema','Baum','Tree','Arbre','Albero'],i:'<path d="M12 21v-9M12 16l-4-3.500M12 15l4-3.500"/><circle cx="12" cy="7.500" r="4.500"/><circle cx="6" cy="10.500" r="3"/><circle cx="18" cy="10.500" r="3"/>'},
  f:{l:['Freskorja','Fächer','Fan','Éventail','Ventaglio'],i:'<path d="M3 18a9 9 0 0 1 18 0zM8 18a4 4 0 0 1 8 0M12 9v5M5.600 11.600l3.500 3.500M18.400 11.600l-3.500 3.500"/>'},
  t:{l:['Tabela','Tafel','Chart','Tableau','Tavola'],i:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.500h18M3 14.700h18M9 9.500V20M15 9.500V20"/>'}
};
const CN={a:{roseta:[['E kuqe','Weinrot','Wine red','Bordeaux','Bordeaux'],'#7A1424','#D9B45A'],spirale:[['Natë me yje','Sternennacht','Starry night','Nuit étoilée','Notte stellata'],'#1B2A57','#F0C75E'],lumi:[['Ujë','Wasser','Water','Eau','Acqua'],'#1F78A4','#2A9D8F'],qilim:[['Kuq e zi','Rot und Schwarz','Red and black','Rouge et noir','Rosso e nero'],'#B3122B','#1B1412']},
  b:{roseta:[['Blu deti','Meerblau','Sea blue','Bleu mer','Blu mare'],'#164A72','#8FD0C4'],spirale:[['Pergamenë','Pergament','Parchment','Parchemin','Pergamena'],'#EAD9B4','#7A1424'],lumi:[['Ar','Gold','Gold','Or','Oro'],'#360C12','#E0B04A'],qilim:[['Tokë','Erde','Earth','Terre','Terra'],'#A4552A','#5F7046']},
  c:{roseta:[['Vjeshtë','Herbst','Autumn','Automne','Autunno'],'#C9762F','#6F8F4E'],spirale:[['E bardhë','Weiss','White','Blanc','Bianco'],'#FFFFFF','#1F6F50'],lumi:[['Shumëngjyrësh','Bunt','Colourful','Multicolore','Colorato'],'#7A1424','#3F6E4F'],qilim:[['Blu','Blau','Blue','Bleu','Blu'],'#1D4E89','#E0B04A']}};
const SC={minimal:[['E bardhë','Weiss','White','Blanc','Bianco'],'#FFFFFF','#A07C2C'],pema:[['Krem','Creme','Cream','Crème','Crema'],'#F5EEDD','#7A1424'],medaljoni:[['Krem','Creme','Cream','Crème','Crema'],'#F7F1E3','#7A1424'],pergamena:[['Pergamenë','Pergament','Parchment','Parchemin','Pergamena'],'#EEDDBA','#5B3A1A'],filigran:[['Ar mbi të kuqe','Gold auf Weinrot','Gold on wine red','Or sur bordeaux','Oro su bordeaux'],'#1B0303','#D9B969'],xhubleta:[['Xhubleta','Xhubleta','Xhubleta','Xhubleta','Xhubleta'],'#C8102E','#141414'],akuarel:[['Akuarel','Aquarell','Watercolour','Aquarelle','Acquerello'],'#B9C6A0','#B5463A']};
const RC=['minimal','medaljoni','pergamena','filigran','xhubleta','akuarel'];
const TM=[
  {k:'roseta',f:'k',l:['Rozeta','Rosette','Rose window','Rosace','Rosone'],d:['Si dritare me xham me ngjyra','Wie ein buntes Glasfenster','Like a stained-glass window','Comme un vitrail','Come una vetrata colorata'],o:{lay:'roseta'}},
  {k:'spirale',f:'k',l:['Spiralja','Perlenspirale','Pearl spiral','Spirale de perles','Spirale di perle'],d:['Rruaza nga mesi jashtë','Perlen von innen nach aussen','Pearls from the centre outwards','Des perles du centre vers l’extérieur','Perle dal centro verso l’esterno'],o:{lay:'spirale'}},
  {k:'sonnenrad',f:'k',d:['Çdo familje ka ngjyrën e vet','Jede Familie hat ihre Farbe','Each family has its colour','Chaque famille a sa couleur','Ogni famiglia ha il suo colore'],o:{lay:'ring',ringTpl:'sonnenrad'},c:RC},
  {k:'blute',f:'k',d:['Fusha si petale','Felder wie Blütenblätter','Fields like petals','Des champs comme des pétales','Campi come petali'],o:{lay:'ring',ringTpl:'blute'},c:RC},
  {k:'stern',f:'k',d:['Yje të artë në natë','Goldene Sterne in der Nacht','Golden stars at night','Étoiles dorées dans la nuit','Stelle dorate nella notte'],o:{lay:'ring',ringTpl:'stern'},c:RC},
  {k:'jahresringe',f:'k',d:['Si unazat e drurit','Wie Holz, warm und ruhig','Like wood, warm and calm','Comme le bois, chaud et calme','Come il legno, caldo e calmo'],o:{lay:'ring',ringTpl:'jahresringe'},c:RC},
  {k:'filigran',f:'k',d:['Vija të holla të arta','Feine goldene Linien','Fine golden lines','Fines lignes dorées','Sottili linee dorate'],o:{lay:'ring',ringTpl:'filigran'},c:RC},
  {k:'medal',f:'k',l:['Medaljoni','Medaillon','Medallion','Médaillon','Medaglione'],d:['Rreth me unazë zbukurimi','Kreis mit Schmuckring','Circle with an ornament ring','Cercle avec anneau décoré','Cerchio con anello decorato'],o:{lay:'sun'},c:['medaljoni','minimal','pergamena','filigran','xhubleta','akuarel']},
  {k:'lumi',f:'b',l:['Lumi','Fluss','River','Rivière','Fiume'],d:['Një burim, shumë lumenj','Eine Quelle, viele Flüsse','One spring, many rivers','Une source, plusieurs rivières','Una sorgente, molti fiumi'],o:{lay:'lumi'}},
  {k:'oak',f:'b',l:['Pema e Jetës','Baum des Lebens','Tree of Life','Arbre de vie','Albero della vita'],d:['Emrat në degë të vërteta','Namen auf echten Ästen','Names on real branches','Des noms sur de vraies branches','Nomi su rami veri'],o:{lay:'crown',tpl:'pema'}},
  {k:'roots',f:'b',l:['Rrënjët & Kurora','Wurzeln & Krone','Roots & crown','Racines & couronne','Radici & chioma'],d:['Të vjetrit poshtë, të rinjtë lart','Älteste unten, Junge oben','Elders below, young above','Les anciens en bas, les jeunes en haut','Anziani sotto, giovani sopra'],o:{lay:'crown',tpl:'rrenjet'}},
  {k:'gold',f:'b',l:['Pema e artë','Goldbaum','Golden tree','Arbre doré','Albero dorato'],d:['Për kornizë','Schön zum Einrahmen','Lovely for framing','Idéal à encadrer','Bello da incorniciare'],o:{lay:'crown',tpl:'filigran'}},
  {k:'aqua',f:'b',l:['Akuarel','Aquarell','Watercolour','Aquarelle','Acquerello'],d:['Ngjyra uji, e butë','Sanfte Wasserfarben','Soft watercolours','Douces couleurs à l’eau','Morbidi acquerelli'],o:{lay:'crown',tpl:'akuarel'}},
  {k:'h',f:'b',d:['Vija nga e majta djathtas','Linien von links nach rechts','Lines from left to right','Lignes de gauche à droite','Linee da sinistra a destra'],o:{lay:'h'},c:['pema','minimal','pergamena','filigran','xhubleta','akuarel']},
  {k:'v',f:'b',d:['Të parët lart','Älteste oben','Elders at the top','Les anciens en haut','Anziani in alto'],o:{lay:'v',vert:true},c:['pema','minimal','pergamena','filigran','xhubleta','akuarel']},
  {k:'u',f:'b',d:['Të parët poshtë','Älteste unten','Elders at the bottom','Les anciens en bas','Anziani in basso'],o:{lay:'u',vert:true},c:['pema','minimal','pergamena','filigran','xhubleta','akuarel']},
  {k:'gjysma',f:'f',l:['Gjysmërozeta','Halbe Rosette','Half rose window','Demi-rosace','Mezzo rosone'],d:['Xham me ngjyra, gjysmë','Buntes Glas als Halbkreis','Stained glass, half circle','Vitrail en demi-cercle','Vetrata a semicerchio'],o:{lay:'gjysma'}},
  {k:'facher',f:'f',d:['Çdo familje ka ngjyrën e vet','Jede Familie hat ihre Farbe','Each family has its colour','Chaque famille a sa couleur','Ogni famiglia ha il suo colore'],o:{lay:'ring',ringTpl:'facher'},c:RC},
  {k:'fan',f:'f',d:['Modern, breza në ngjyra','Modern, Generationen in Farben','Modern, generations in colours','Moderne, générations en couleurs','Moderno, generazioni a colori'],o:{lay:'fan'},c:['xhubleta','medaljoni','minimal','pergamena','filigran','akuarel']},
  {k:'qilim',f:'t',l:['Qilimi','Teppich','Carpet','Tapis','Tappeto'],d:['I endur, brez pas brezi','Gewebt, Generation für Generation','Woven, generation by generation','Tissé, génération après génération','Tessuto, generazione per generazione'],o:{lay:'qilim'}},
  {k:'gens',f:'t',d:['Emrat sipas brezave','Namen nach Generationen','Names by generation','Noms par génération','Nomi per generazione'],o:{lay:'gens'},c:['pergamena','minimal','medaljoni','filigran','xhubleta','akuarel']},
  {k:'list',f:'t',d:['E mirë për printim','Gut zum Drucken','Good for printing','Bien pour imprimer','Buona da stampare'],o:{lay:'list'},c:['minimal','pergamena','medaljoni','filigran','xhubleta','akuarel']}
];
TM.forEach(m=>{m.g='g'});TM.push(...KU.TMS);
const tmName=m=>m.l?X5(m.l):m.o.ringTpl?t('st_'+m.k):L(LAY[m.k]);
const tmOf=()=>NEW[O.lay]?TM.find(m=>m.o.lay===O.lay):O.lay==='ring'?TM.find(m=>m.o.ringTpl===(O.ringTpl||'sonnenrad'))||TM[2]:O.lay==='crown'?TM.find(m=>m.o.lay==='crown'&&m.o.tpl===O.tpl)||TM.find(m=>m.k==='oak'):TM.find(m=>m.o.lay===O.lay)||TM[0];
/* gespeicherte alte Mischungen auf die passende Vorlage und Farbe bringen */
const snap=()=>{const m=tmOf();Object.assign(O,m.o);if(m.c&&!m.c.includes(O.tpl))O.tpl=m.c[0];return m};
const setTm=m=>{Object.assign(O,m.o);if(m.c&&!m.c.includes(O.tpl))O.tpl=(O.cols||{})[m.k]&&m.c.includes(O.cols[m.k])?O.cols[m.k]:m.c[0];else if(m.c&&(O.cols||{})[m.k]&&m.c.includes(O.cols[m.k]))O.tpl=O.cols[m.k];O.last={...(O.last||{}),[m.f]:m.k}};
const colsOf=m=>{const N=NEW[m.o.lay];const nk=m.o.lay==='gjysma'?'roseta':m.o.lay;if(N){const Q=k=>KU.CN[nk]?KU.CN[nk][k]:CN[k][nk];return ['a','b','c'].map(k=>[k,X5(Q(k)[0]),Q(k)[1],Q(k)[2],palOf(m.o.lay)===k])}return m.c?m.c.map(k=>[k,X5(SC[k][0]),SC[k][1],SC[k][2],O.tpl===k]):[]};
/* kleine gezeichnete Vorschau je Vorlage */
const TH_={};function thumb(m){if(TH_[m.k])return TH_[m.k];if(KU.CN[m.k])return TH_[m.k]=KU.thumb(m.k);let s='',bg='#FFFCF5';const pz=(r,a,x=60,y=45)=>(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1);
  const wheel=(cs,st,half,op=1)=>{let o='';const y=half?76:45,rs=half?[16,34,51,68]:[8,18,29,40];[8,16,32].forEach((n0,j)=>{const n=half?n0/2+ (j?0:0):n0,A=half?Math.PI:Math.PI*2,a0=half?-Math.PI:-Math.PI/2;for(let i=0;i<n;i++){const a=a0+A*i/n,b=a0+A*(i+1)/n,c=cs[Math.floor(i/n*(half?4:8))%cs.length];o+=`<path d="M${pz(rs[j],a,60,y)}L${pz(rs[j+1],a,60,y)}A${rs[j+1]} ${rs[j+1]} 0 0 1 ${pz(rs[j+1],b,60,y)}L${pz(rs[j],b,60,y)}A${rs[j]} ${rs[j]} 0 0 0 ${pz(rs[j],a,60,y)}Z" fill="${op?mixC(c,'#ffffff',j*.14):'none'}" stroke="${st}" stroke-width=".9"/>`}});return o};
  const N=NEW[m.o.lay],pa=N&&N.pal[m.k==='lumi'?'c':'a'],F6=['#7A1424','#B8923A','#3F6E4F','#2F5D86','#9A4A78','#C5562E'];
  if(m.k==='roseta'){bg='#2A0A0E';for(let i=0;i<24;i++){const [x,y]=pz(40,i*Math.PI/12).split(' ');s+=`<circle cx="${x}" cy="${y}" r="3.400" fill="${pa.br[i%8]}"/>`}s+=wheel(pa.br,pa.lead).replace(/40 40/g,'38 38')+'<circle cx="60" cy="45" r="8" fill="#F0DDA8"/>'}
  else if(m.k==='gjysma'){bg='#2A0A0E';s=wheel(pa.br,pa.lead,1)+'<path d="M44 76a16 16 0 0 1 32 0z" fill="#F0DDA8"/>'}
  else if(m.k==='facher')s=wheel(F6,'#FFFCF5',1)+'<path d="M44 76a16 16 0 0 1 32 0z" fill="#7A1424"/>';
  else if(m.k==='fan')s=wheel(['#C8102E','#141414','#A50D25','#2E2E2E'],'#fff',1)+'<path d="M44 76a16 16 0 0 1 32 0z" fill="#C8102E"/>';
  else if(m.k==='sonnenrad')s=wheel(F6,'#FFFCF5')+'<circle cx="60" cy="45" r="8" fill="#7A1424"/>';
  else if(m.k==='medal')s=wheel(['#7A1424','#B8923A'],'#F7F1E3').replace(/40/g,'36')+'<circle cx="60" cy="45" r="40" fill="none" stroke="#B8923A" stroke-width="2.500" stroke-dasharray="0 4.500" stroke-linecap="round"/><circle cx="60" cy="45" r="8" fill="#7A1424"/>';
  else if(m.k==='filigran')s=wheel(['#fff'],'#B08D3C',0,0)+'<circle cx="60" cy="45" r="42.500" fill="none" stroke="#B08D3C"/>';
  else if(m.k==='blute'){for(const [n,r,c,q] of [[12,30,'#D98A8A',15],[8,20,'#B5463A',9]])for(let i=0;i<n;i++)s+=`<ellipse cx="60" cy="${45-r+q*.3}" rx="${q*.5}" ry="${q*.95}" fill="${c}" fill-opacity=".8" transform="rotate(${i*360/n} 60 45)"/>`;s+='<circle cx="60" cy="45" r="9" fill="#E0B04A"/>'}
  else if(m.k==='jahresringe'){bg='#E8D2AD';[42,36,30,25,19,13,7].forEach((r,i)=>s+=`<circle cx="60" cy="45" r="${r}" fill="${['#e8d2ad','#dcbf91'][i%2]}" stroke="#8A5A2B" stroke-width="1.300"/>`)}
  else if(m.k==='stern'){bg='#0B1430';let o='';for(let i=0;i<18;i++){const a=i*Math.PI/9,r=i%2?38:28,[x,y]=pz(r,a).split(' ');o+=`<path d="M60 45L${x} ${y}" stroke="#F3D48A" stroke-opacity=".5" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="${i%2?1.8:2.6}" fill="#FFE7A6"/>`}s=o+'<circle cx="60" cy="45" r="7" fill="#1B2A55" stroke="#F3D48A"/>'}
  else if(m.k==='spirale'){bg='#0D1735';let d='',o='';for(let i=0;i<=120;i++){const a=i/120*Math.PI*6-Math.PI/2,r=9+i/120*31;d+=(i?'L':'M')+pz(r,a);if(i&&i%4===0){const [x,y]=pz(r,a).split(' ');o+=`<circle cx="${x}" cy="${y}" r="2.300" fill="${pa.br[(i/4)%8]}"/>`}}s=`<path d="${d}" fill="none" stroke="#D9B969" stroke-width="1.200"/>${o}<circle cx="60" cy="45" r="6.500" fill="#F0DDA8"/>`}
  else if(m.k==='lumi'){const b=(x,w,v,c)=>`<path d="M${60+x*.14-v} 22C${60+x*.14-v} 48 ${60+x-w} 40 ${60+x-w} 62L${60+x+w} 62C${60+x+w} 40 ${60+x*.14+v} 48 ${60+x*.14+v} 22Z" fill="${c}"/>`;s=b(-42,8,3.5,'#7A1424')+b(-14,8,3.5,'#3F6E4F')+b(14,8,3.5,'#9A4A78')+b(42,8,3.5,'#C98B2B');[-42,-14,14,42].forEach((x,i)=>{for(let k=-2;k<=2;k++)s+=`<path d="M${60+x+k*3.2} 60v18" stroke="${['#7A1424','#3F6E4F','#9A4A78','#C98B2B'][i]}" stroke-width="2"/>`});s+='<rect x="43" y="10" width="34" height="14" rx="7" fill="#FFFAF0" stroke="#7A1424" stroke-width="2"/>'}
  else if(m.k==='qilim'){bg='#F6ECD9';const C=['#B3122B','#D9A13A','#3A3430','#7A1424','#C8502A'];[0,30,60].forEach(y=>{s+=`<rect x="8" y="${8+y}" width="104" height="8" fill="#1B1412"/>`;for(let i=0;i<13;i++)s+=`<path d="M${8+i*8} ${8+y}l4 4l4-4z" fill="${C[y/30]}"/>`});[22,52].forEach((y,j)=>{for(let i=0;i<5;i++)s+=`<path d="M${10+i*20.4} ${y+4.5}l4-5.500h11l4 5.500l-4 5.500h-11z" fill="${C[(i+j*2)%5]}"/>`});for(let i=0;i<5;i++)s+=`<path d="M${13+i*20.4} ${82}l7-5l7 5l-7 5z" fill="${C[(i+1)%5]}"/>`}
  else if(['h','v','u'].includes(m.k)){const r=(x,y,w,c)=>`<rect x="${x}" y="${y}" width="${w}" height="11" rx="4" fill="#fff" stroke="${c}" stroke-width="1.600"/>`;if(m.k==='h')s='<path d="M36 45H50V18H60M50 45H60M50 45V72H60M84 18H92M84 45H92M84 72H92" fill="none" stroke="#B8923A" stroke-width="1.800"/>'+r(10,39.5,26,'#7A1424')+[12.5,39.5,66.5].map(y=>r(60,y,24,'#B8923A')+r(92,y,18,'#C9A75A')).join('');
    else{const fl=m.k==='u';const Y=y=>fl?79-y:y;s=`<path d="M60 ${fl?68:22}V${fl?56:34}M24 ${fl?56:34}H96M24 ${fl?56:34}V${fl?46:44}M60 ${fl?56:34}V${fl?46:44}M96 ${fl?56:34}V${fl?46:44}M24 ${fl?36:54}V${fl?24:66}M60 ${fl?36:54}V${fl?24:66}M96 ${fl?36:54}V${fl?24:66}" fill="none" stroke="#B8923A" stroke-width="1.800"/>`+r(46,Y(11),28,'#7A1424')+[24,60,96].map(x=>r(x-12,Y(43),24,'#B8923A')+r(x-10,Y(66),20,'#C9A75A')).join('')}}
  else if(m.k==='gens'){bg='#EEDDBA';[10,37,64].forEach((y,i)=>{s+=`<rect x="12" y="${y}" width="30" height="5" rx="2" fill="#7A1424"/><rect x="12" y="${y+7}" width="96" height="1" fill="#7A5A36"/>`;[0,1].forEach(k=>s+=`<rect x="12" y="${y+11+k*6}" width="${[60,96,84,70,96,50][i*2+k]}" height="2.500" rx="1.200" fill="#3B2410" opacity=".65"/>`)})}
  else if(m.k==='list'){[0,1].forEach(c=>{for(let i=0;i<9;i++){const x=12+c*52+[0,5,10,10,5,10,10,5,10][i];s+=`<rect x="${x}" y="${10+i*8.2}" width="3" height="3" transform="rotate(45 ${x+1.5} ${11.5+i*8.2})" fill="#A07C2C"/><rect x="${x+6}" y="${10+i*8.2}" width="${[30,26,22,26,24,20,25,28,20][i]}" height="2.800" rx="1.400" fill="#1E1A17" opacity=".7"/>`}})}
  return TH_[m.k]=`<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" fill="${bg}"/>${s}</svg>`}
const thHTML=m=>m.o.lay==='crown'?`<span class="tmi" style="background:url(${ART[TPL[m.o.tpl].art].th}) center/cover"></span>`:`<span class="tmi">${thumb(m)}</span>`;
/* Stil der Vorlage: klassisch, modern, altmodisch, Kunst und 3D */
const STY={'':['Të gjitha','Alle','All','Tous','Tutti'],g:['Klasike','Klassisch','Classic','Classique','Classico'],m:['Moderne','Modern','Modern','Moderne','Moderno'],a:['Si dikur','Altmodisch','Old-fashioned','À l’ancienne','D’altri tempi'],k:['Art & 3D','Kunst & 3D','Art & 3D','Art & 3D','Arte & 3D']};
const styOf=f=>{const s=O.sty||'';return s&&TM.some(x=>x.f===f&&x.g===s)?s:''};
const STP=n=>`<em aria-hidden="true">${n}</em>`;
function steps(){const m=snap(),fn=X5(FORMS[m.f].l),cs=colsOf(m);
  return `<div class="stp"><h3 class="sth">${STP(1)}${esc(TF.L5('Forma','Form','Shape','Forme','Forma'))}</h3><div class="stf" role="group">${Object.entries(FORMS).map(([k,f])=>`<button type="button" data-form="${k}" class="${m.f===k?'on':''}" aria-pressed="${m.f===k}"><svg class="ico" viewBox="0 0 24 24">${f.i}</svg>${esc(X5(f.l))}</button>`).join('')}</div>
    <h3 class="sth">${STP(2)}${esc(TF.L5('Modelet: ','Vorlagen für ','Templates: ','Modèles : ','Modelli: ')+fn)}</h3><div class="sts" role="group">${Object.entries(STY).filter(([k])=>!k||TM.some(x=>x.f===m.f&&x.g===k)).map(([k,l])=>`<button type="button" data-sty="${k}" class="${styOf(m.f)===k?'on':''}" aria-pressed="${styOf(m.f)===k}">${esc(X5(l))} <small>${TM.filter(x=>x.f===m.f&&(!k||x.g===k)).length}</small></button>`).join('')}</div><div class="stt" role="group">${TM.filter(x=>x.f===m.f&&(!styOf(m.f)||x.g===styOf(m.f)||x===m)).map(x=>`<button type="button" data-tm="${x.k}" class="${x===m?'on':''}" aria-pressed="${x===m}">${thHTML(x)}${x.nw?`<i>${esc(TF.L5('E re','Neu','New','Nouveau','Nuovo'))}</i>`:''}<b>${esc(tmName(x))}</b><small>${esc(X5(x.d))}</small></button>`).join('')}</div>
    ${cs.length?`<h3 class="sth">${STP(3)}${esc(TF.L5('Ngjyrat: ','Farben für ','Colours: ','Couleurs : ','Colori: ')+tmName(m))}</h3><div class="stc" role="group">${cs.map(([k,n,a,b,on])=>`<button type="button" data-col="${k}" class="${on?'on':''}" aria-pressed="${on}"><span style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></span>${esc(n)}</button>`).join('')}</div>`:''}
    ${O.lay==='ring'&&O.ringTpl!=='stern'&&O.ringTpl!=='filigran'&&O.ringTpl!=='jahresringe'?`<label class="f stcb"><span>${esc(t('f_col'))}</span><select id="po_col">${[['br',t('f_colBr')],['gen',t('f_colGen')]].map(([k,l])=>`<option value="${k}"${(O.colorBy||'br')===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`:''}</div>`}

/* ---------- Zeichnen ---------- */
function corner(x,y,sc,rot,col,sw){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})" fill="none" stroke="${col}" stroke-width="${sw/sc}" stroke-linecap="round"><path d="M0 74V0H74"/><path d="M0 50C0 22 22 0 50 0"/><path d="M14 52c0-21 17-38 38-38 13 0 21 10 16 20-4 7-14 7-17 0"/><path d="M52 14c-21 0-38 17-38 38 0 13-10 21-20 16"/><circle cx="50" cy="0" r="3.6" fill="${col}" stroke="none"/><circle cx="0" cy="50" r="3.6" fill="${col}" stroke="none"/><circle cx="27" cy="27" r="4.6" fill="${col}" stroke="none"/><circle cx="74" cy="0" r="2.4" fill="${col}" stroke="none"/><circle cx="0" cy="74" r="2.4" fill="${col}" stroke="none"/></g>`}
function midOrn(x,y,sc,col,sw){return `<g transform="translate(${x} ${y}) scale(${sc})" fill="none" stroke="${col}" stroke-width="${sw/sc}"><path d="M-120 0H-44M44 0H120"/><path d="M-40 0c8-12 18-12 26 0 8 12 18 12 26 0 8-12 18-12 26 0M-40 0c8 12 18 12 26 0 8-12 18-12 26 0 8 12 18 12 26 0"/><circle cx="0" cy="0" r="4" fill="${col}" stroke="none"/><circle cx="-40" cy="0" r="3" fill="${col}" stroke="none"/><circle cx="40" cy="0" r="3" fill="${col}" stroke="none"/></g>`}
function frameSVG(T,W,H,m){
  const c=T.acc,g=T.line,u=Math.min(W,H);
  if(T.frame==='filigree'){const a=m*0.42,b=m*0.55,sw=u*0.0016,col=T.bg==='#1B0303'?'#D9B969':'#B8923A';const sc=m*0.62/74;
    return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" fill="none" stroke="${col}" stroke-width="${sw*1.6}"/><rect x="${b}" y="${b}" width="${W-2*b}" height="${H-2*b}" fill="none" stroke="${col}" stroke-width="${sw*0.7}"/>`+
      corner(b,b,sc,0,col,sw)+corner(W-b,b,sc,90,col,sw)+corner(W-b,H-b,sc,180,col,sw)+corner(b,H-b,sc,270,col,sw)+midOrn(W/2,a,m*0.0042,col,sw)+midOrn(W/2,H-a,m*0.0042,col,sw)}
  if(T.frame==='ornate'){const a=m*0.5,sw=u*0.0014,col=T.muted;const sc=m*0.7/74;
    return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" fill="none" stroke="${col}" stroke-width="${sw}"/>`+corner(a,a,sc,0,col,sw)+corner(W-a,a,sc,90,col,sw)+corner(W-a,H-a,sc,180,col,sw)+corner(a,H-a,sc,270,col,sw)}
  if(T.frame==='xhubleta'){const h=Math.round(u*0.034),p=h*1.6;
    const pat=`<pattern id="xh" width="${p}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${p}" height="${h}" fill="#141414"/><path d="M${p/2} ${h*0.14}L${p/2+h*0.36} ${h/2}L${p/2} ${h*0.86}L${p/2-h*0.36} ${h/2}Z" fill="#C8102E"/><path d="M${p/2} ${h*0.36}L${p/2+h*0.14} ${h/2}L${p/2} ${h*0.64}L${p/2-h*0.14} ${h/2}Z" fill="#FFFFFF"/><path d="M0 ${h*0.3}L${h*0.2} ${h/2}L0 ${h*0.7}ZM${p} ${h*0.3}L${p-h*0.2} ${h/2}L${p} ${h*0.7}Z" fill="#FFFFFF"/><rect y="${h*0.06}" width="${p}" height="${h*0.04}" fill="#C8102E"/><rect y="${h*0.9}" width="${p}" height="${h*0.04}" fill="#C8102E"/></pattern>`;
    return `<defs>${pat}</defs><rect x="0" y="0" width="${W}" height="${h}" fill="url(#xh)"/><rect x="0" y="${H-h}" width="${W}" height="${h}" fill="url(#xh)"/><rect x="${m*0.5}" y="${h+m*0.25}" width="${W-m}" height="${H-2*h-m*0.5}" fill="none" stroke="#141414" stroke-width="${u*0.0016}"/>`}
  if(T.frame==='double'){const a=m*0.4,b=m*0.56;return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" fill="none" stroke="${g}" stroke-width="${u*0.0022}"/><rect x="${b}" y="${b}" width="${W-2*b}" height="${H-2*b}" fill="none" stroke="${g}" stroke-width="${u*0.0008}"/>`}
  if(T.frame==='qilim'){const w=m*0.52,x0=m*0.3,y0=m*0.55,h=H-2*y0,n=Math.max(6,Math.round(h/(w*1.25))),q=h/n;let o='';const fr=Math.round((W-2*x0)/(u*0.0125));for(let i=0;i<=fr;i++){const x=(x0+(W-2*x0)*i/fr).toFixed(1);o+=`M${x} ${(m*0.18).toFixed(1)}V${(y0*0.94).toFixed(1)}M${x} ${(H-m*0.18).toFixed(1)}V${(H-y0*0.94).toFixed(1)}`}o=`<path d="${o}" stroke="${g}" stroke-width="${(u*0.0032).toFixed(1)}" stroke-linecap="round"/>`;
    for(let k=0;k<n;k++)for(const x of [x0+w/2,W-x0-w/2]){const y=y0+q*(k+.5),cc=T.br[k%T.br.length];const dm=(f,c)=>`<path d="M${(x-w/2*f).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y-q/2*f).toFixed(1)}L${(x+w/2*f).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y+q/2*f).toFixed(1)}z" fill="${c}"/>`;o+=dm(1,cc)+dm(.45,T.bg)}return o}
  if(T.frame==='soft'){const a=m*0.5;return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" rx="${m*0.3}" fill="none" stroke="${T.stroke}" stroke-width="${u*0.002}"/>`+midOrn(W/2,a,m*0.004,T.acc,u*0.0016)}
  if(T.frame==='hair'){const a=m*0.55;return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" fill="none" stroke="${g}" stroke-width="${u*0.0009}"/><path d="M${W/2} ${a-u*0.008}l${u*0.008} ${u*0.008}-${u*0.008} ${u*0.008}-${u*0.008}-${u*0.008}z" fill="${c}"/>`}
  return '';
}
function contentSVG(C,T,photos){
  if(C.kind==='ring'||C.kind==='raw')return C.raw;
  let o='';const nodeInk=T.nodeInk||T.ink;
  if(C.kind==='tidy'){
    o+=`<g fill="none" stroke="${T.line}" stroke-width="3">`+C.edges.map(d=>`<path d="${d}"/>`).join('')+`</g>`;
    for(const n of C.nodes){const p=P(n.id);const bi=D().br.get(n.id);const bc=T.br[(bi==null?0:bi)%T.br.length];const y=yearsOf(p);const nm=label(p);
      const ph=O.photos&&p.ph&&!p.av&&photos[p.ph];
      if(O.node!=='text')o+=`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${O.node==='pill'?Math.min(n.w,n.h)/2:14}" fill="${T.node}" stroke="${T.stroke}" stroke-width="2.5"/>`;
      if(O.node==='box')o+=n.vert?`<rect x="${n.x+7}" y="${n.y+n.h-15}" width="${n.w-14}" height="6" rx="3" fill="${bc}"/>`:`<rect x="${n.x+8}" y="${n.y+8}" width="6" height="${n.h-16}" rx="3" fill="${bc}"/>`;
      const un=(p.um||0)+(p.uf||0);const plus=O.unnamed&&un?` <tspan fill="${T.acc}" font-size="${C.fs*0.7}">+${un}</tspan>`:'';
      const yy=y?` <tspan font-weight="400" fill="${T.muted}" font-size="${C.fs*0.78}">${esc(y)}</tspan>`:'';
      if(n.vert){const cx=n.x+n.w/2,top=n.y+(O.node==='box'?n.h-22:n.h-12);
        o+=`<text transform="translate(${cx} ${top}) rotate(-90)" dominant-baseline="central" font-size="${C.fs}" font-weight="700" fill="${nodeInk}">${esc(nm)}${yy}${plus}</text>`}
      else{let tx=n.x+(O.node==='box'?22:14);if(ph){o+=`<clipPath id="c${n.id}"><circle cx="${n.x+n.h/2+8}" cy="${n.y+n.h/2}" r="${n.h/2-4}"/></clipPath><image href="${photos[p.ph]}" x="${n.x+12}" y="${n.y+4}" width="${n.h-8}" height="${n.h-8}" clip-path="url(#c${n.id})" preserveAspectRatio="xMidYMid slice"/>`;tx=n.x+n.h+10}
        o+=`<text x="${tx}" y="${n.y+n.h/2}" dominant-baseline="central" font-size="${C.fs}" font-weight="700" fill="${nodeInk}">${esc(nm)}${yy}${plus}</text>`}
    }
  }else if(C.kind==='crown'){
    const A=C.A;const ah=artHref(T.art);
    o+=`<defs><filter id="amb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${(C.w*0.011).toFixed(1)}"/></filter><mask id="amk" maskUnits="userSpaceOnUse" x="0" y="0" width="${C.w}" height="${C.h}"><rect x="${(C.w*.026).toFixed(1)}" y="${(C.w*.024).toFixed(1)}" width="${(C.w*.948).toFixed(1)}" height="${(C.h-C.w*.048).toFixed(1)}" rx="${(C.w*.05).toFixed(1)}" fill="#fff" filter="url(#amb)"/></mask></defs>`;
    if(!ah){const x=C.cx,y=C.cy,h=C.h*0.97;o+=`<path d="M${x-C.w*0.02} ${h}C${x-C.w*0.012} ${y+(h-y)*0.4} ${x-C.w*0.008} ${y+(h-y)*0.1} ${x} ${y}C${x+C.w*0.008} ${y+(h-y)*0.1} ${x+C.w*0.012} ${y+(h-y)*0.4} ${x+C.w*0.02} ${h}Z" fill="${T.line}" opacity=".55"/>`}
    if(ah)o+=`<image href="${ah}" x="0" y="0" width="${C.w}" height="${C.h}" preserveAspectRatio="none" mask="url(#amk)"/>`;
    if(ah&&C.bgPh)o+=`<image href="${C.bgPh.h}" x="${C.bgPh.x.toFixed(1)}" y="${C.bgPh.y.toFixed(1)}" width="${C.bgPh.w.toFixed(1)}" height="${C.bgPh.hh.toFixed(1)}" preserveAspectRatio="xMidYMid slice" opacity="0.14" mask="url(#amk)"/>`;
    o+=`<g fill="none" stroke="${T.cline}" stroke-width="${(C.w*0.0011).toFixed(1)}" stroke-linecap="round">`+C.edges.map(e=>`<path d="${e}"/>`).join('')+`</g>`;
    const it=T.italic?' font-style="italic"':'';
    const pill=(x,y,fs,txt,cls,bold)=>{const w=txt.length*fs*0.5+fs*1.25,h=fs*1.5;const me=cls.includes('me'),rt=cls.includes('root')||cls.includes('old');
      const fill=me?'#B8923A':rt?T.acc:T.pill,ink=me?'#24140A':rt?(T.bg==='#1B0303'?'#1B0303':'#FFF5E6'):T.pillInk,ln=me?'#FFE7A8':rt?T.pillLine:T.pillLine;
      return `<rect x="${(x-w/2).toFixed(1)}" y="${(y-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h/2).toFixed(1)}" fill="${fill}" stroke="${ln}" stroke-width="${(fs*0.07).toFixed(1)}"/><text x="${x.toFixed(1)}" y="${(y+fs*0.05).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${fs.toFixed(1)}" font-weight="${bold?700:600}" fill="${ink}"${it}>${esc(txt)}</text>`};
    for(const n of C.nodes){
      if(n.mode==='h')o+=pill(n.x,n.y,n.fs,n.t,n.cls,true);
      else{o+=`<circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.fs*0.2).toFixed(1)}" fill="${n.cls.includes('me')?'#B8923A':T.acc}"/>`;
        const off=n.fs*0.45;o+=`<text transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)}) rotate(${n.deg.toFixed(2)}) translate(${n.anchor==='end'?-off:off} 0)" text-anchor="${n.anchor}" dominant-baseline="central" font-size="${n.fs.toFixed(1)}" font-weight="700" fill="${n.cls.includes('me')?(T.bg==='#1B0303'?'#FFE7A8':'#7A5410'):T.rad}" stroke="${T.halo}" stroke-width="${(n.fs*0.22).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"${it}>${esc(n.t)}</text>`}}
    for(const n of C.trunk){const p=P(n.id);let txt=label(p);if(T.roots&&yearsOf(p))txt+='  '+yearsOf(p);o+=pill(n.x,n.y,n.fs,txt,n.cls,true)}
  }else if(C.kind==='fan'){
    o+=`<g transform="translate(${C.cx} ${C.cy})">`+C.arcs.map(a=>`<path d="${a.d}" fill="${a.fill}" fill-opacity="${a.op}" stroke="${T.bg}" stroke-width="3"/>`).join('');
    o+=C.labels.map(l=>`<text transform="${l.tr}" text-anchor="middle" dominant-baseline="central" font-size="${l.fs.toFixed(1)}" font-weight="700" fill="${l.light&&T.bg!=='#141414'&&T.bg!=='#0F0F10'&&T.bg!=='#26211D'&&T.bg!=='#10291F'?T.ink:T.lbl}">${esc(l.t)}</text>`).join('');
    let chainTxt='';if(C.chainTop.length){const top=C.chainTop[0],co=TF.coGroup&&!TF.epOf(top)?TF.coGroup(top).filter(x=>x!==top&&P(x)):[];
      /* nur Vornamen, auf bis zu drei Zeilen, immer ganz im Kreis */
      const toks=[[top,...co].map(id=>(P(id)||{}).n||'').join(' · '),...C.chainTop.slice(1).map(id=>(P(id)||{}).n||'')];const Rr=C.R0-12,mw=(t,f)=>tw(t,f,{family:T.font,weight:600})||t.length*f*0.55;
      const y0=C.full?C.R0*0.5:-C.R0*0.66,dir=C.full?1:-1;let fs=Math.min(30,C.R0*0.13),lines=[];
      for(;fs>=11;fs-=1){lines=[];let cur='';let ok=true;const lh=fs*1.2;
        const widthAt=k=>{const y=Math.abs(y0+dir*(C.full?k:2)*lh)+fs*0.6;return y>=Rr?0:2*Math.sqrt(Rr*Rr-y*y)*0.88};
        for(const t of toks){const nx=cur?cur+'  ›  '+t:t;if(mw(nx,fs)<=widthAt(lines.length))cur=nx;else{if(cur)lines.push(cur);cur=t;if(mw(cur,fs)>widthAt(lines.length)){ok=false;break}}}
        if(cur)lines.push(cur);if(ok&&lines.length<=3)break}
      chainTxt=lines.map((l,k)=>`<text y="${(y0+dir*(C.full?k:lines.length-1-k)*fs*1.2).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="600" fill="${T.bg}" opacity="0.92">${esc(l)}</text>`).join('')}
    const rn=C.root==='*'?(TF.S.meta.village||''):label(P(C.root));const rnF=(f,w)=>{const m=tw(rn,f,{family:T.tfont||T.font,weight:700})||rn.length*f*0.55;return m>w?f*w/m:f};
    if(C.full&&T.ring){const R=C.R+C.R*0.035,R2=C.R+C.R*0.07;o+=`<circle r="${R}" fill="none" stroke="#B8923A" stroke-width="${C.R*0.004}"/><circle r="${R2}" fill="none" stroke="#B8923A" stroke-width="${C.R*0.012}" stroke-dasharray="0 ${(C.R*0.03).toFixed(1)}" stroke-linecap="round"/>`;for(let k=0;k<24;k++){const an=k*Math.PI/12;const x=(R+R2)/2*Math.cos(an),y=(R+R2)/2*Math.sin(an),z=C.R*0.012;o+=`<path d="M${(x-z).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y-z).toFixed(1)}L${(x+z).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y+z).toFixed(1)}Z" fill="#7A1424" transform="rotate(${k*15} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}}
    o+=C.full?`<circle r="${C.R0-12}" fill="${T.acc}"/><text text-anchor="middle" dominant-baseline="central" font-size="${rnF(Math.min(56,C.R0*0.32),(C.R0-12)*1.7).toFixed(1)}" font-weight="700" fill="${T.bg}" font-family='${T.tfont}'>${esc(rn)}</text>`
      :`<path d="M${-(C.R0-12)} 0A${C.R0-12} ${C.R0-12} 0 0 1 ${C.R0-12} 0Z" fill="${T.acc}"/><text y="${-C.R0*0.32}" text-anchor="middle" dominant-baseline="central" font-size="${rnF(Math.min(52,C.R0*0.26),(C.R0-12)*1.6).toFixed(1)}" font-weight="700" fill="${T.bg}" font-family='${T.tfont}'>${esc(rn)}</text>`;
    o+=chainTxt;
    o+='</g>';
  }else if(C.kind==='gens'){
    for(const r of C.rows){if(r.type==='h')o+=`<text x="0" y="${r.y+C.fs}" font-size="${C.fs*1.45}" font-weight="700" fill="${T.acc}" font-family='${T.tfont}'>${esc(r.label)}</text><text x="${C.w}" y="${r.y+C.fs}" text-anchor="end" font-size="${C.fs*0.85}" fill="${T.muted}">${r.n}</text><rect x="0" y="${r.y+C.fs*1.75}" width="${C.w}" height="2.5" fill="${T.line}"/>`;
      else r.parts.forEach(pp=>{o+=`<text x="${pp.x}" y="${r.y+C.fs}" font-size="${C.fs}" fill="${T.ink}">${pp.head?`<tspan font-weight="700" fill="${T.muted}">${esc(pp.head)} </tspan>`:''}${esc(pp.names)}</text>`})}
  }else if(C.kind==='list'){
    C.lines.forEach((l,i)=>{const col=Math.floor(i/C.per),row=i%C.per;const x=col*C.colW+l.dep*(C.ind||26),y=row*C.lh+C.fs,q=C.ind?C.fs*0.35:9,mw=C.ind?C.colW-l.dep*C.ind-C.fs*1.4:0,lw=mw?(tw(l.t,C.fs,{family:T.font,weight:l.dep<2?700:400})||l.t.length*C.fs*0.54):0,f=mw&&lw>mw?C.fs*Math.max(.7,mw/lw):C.fs;
      o+=`<rect x="${x}" y="${y-C.fs*0.55}" width="${q}" height="${q}" transform="rotate(45 ${x+q/2} ${y-C.fs*0.55+q/2})" fill="${l.dep===0?T.acc:T.br[(D().br.get(l.id)??0)%T.br.length]}"/><text x="${x+(C.ind?C.fs*0.8:20)}" y="${y}" font-size="${f}" font-weight="${l.dep<2?700:400}" fill="${T.ink}">${esc(l.t)}</text>`});
  }
  return o;
}
async function blobPhotos(){const out={};if(!O.photos)return out;const {set}=scopeSet();
  for(const id of set){const p=P(id);if(!p.ph||p.av||out[p.ph])continue;try{const r=await window.TF_phLoad(p.ph);const b=await r.blob();out[p.ph]=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})}catch(e){}}
  return out}
function build(photos={},page=0){FANCAP=null;let pages=1,paged=false;
  const T0=theme();const T={cline:T0.line,pill:T0.node,pillInk:T0.nodeInk||T0.ink,pillLine:T0.stroke,halo:T0.bg,rad:T0.ink,...T0};const F=FMT[O.fmt]||FMT.a3l;const {set,root}=scopeSet();
  const d=D();const roots=root==='*'?d.roots.filter(r=>set.has(r)):[root,...coIn(root,set)];
  const ratio=F.w?F.w/F.h:1.4;
  /* «Meine Linie» und sehr kleine Äste: ganzer Kreis mit grossen Namen; die gewählte Ansicht bleibt gemerkt */
  const LY=O.lay==='ring'&&(O.scope==='line'||set.size<=12)?'sun':O.lay;if(LY!==O.lay&&Array.isArray(T.br))T.br=['#8A1C2B',...T.br.filter(c=>c.toUpperCase()!=='#8A1C2B')];
  let ringIds=null,elders=[];
  let C;if(LY==='ring'){const rr=(O.scope==='from'||O.scope==='line')&&P(O.from||S.me)?(O.from||S.me):'';const R=TF.sunExport({root:rr,depth:rr||!O.depth?O.depth:Math.max(2,O.depth-ringOff()),tpl:O.ringTpl,colorBy:O.colorBy,fam:O.fam,alive:O.alive,spouses:O.spouses});
    const fss=[...R.svg.matchAll(/font-size:([\d.]+)px/g)].map(m=>+m[1]).filter(x=>x>0);
    ringIds=R.ids||[];if(!rr&&R.root){const up=TF.chain(R.root).slice(1).reverse();if(up.length){const top=up[0];const co=TF.coGroup?TF.coGroup(top).filter(x=>x!==top&&P(x)):[];elders=[top,...co,...up.slice(1)];const nm=x=>(P(x)||{}).n||'';
      const line=[[top,...co].map(nm).join(' · '),...up.slice(1).map(nm),nm(R.root)].join(' → ');var eldTxt=line}}
    C={kind:'ring',w:R.vb[2],h:R.vb[3]+(elders.length?70:0),fs:fss.length?Math.min(...fss):6,raw:`<g transform="translate(${-R.vb[0]} ${-R.vb[1]})">${lumC(T.bg)<.2&&!['stern','jahresringe'].includes(O.ringTpl)?(R.fan?'<path d="M-503 4A503 503 0 0 1 503 4Z" fill="#FFFCF5"/>':'<circle r="508" fill="#FFFCF5"/>'):''}${R.svg}</g>`+(elders.length?`<text x="${R.vb[2]/2}" y="${R.vb[3]+46}" text-anchor="middle" font-size="26" font-weight="700" fill="${T.ink||R.ink||'#2A1A12'}">${TF.esc(eldTxt)}</text>`:'')}}
  else if(NEW[LY]){const nr=F.w?(()=>{const q=Math.min(F.w,F.h);return (F.w-q*.138)/(F.h-q*(O.photoPos==='head'&&famPhoto?.387:.317))})():LY==='lumi'?1.45:LY==='kokrriza'?1.4:LY==='varese'||LY==='malet'?1.3:.8;C=LY==='roseta'?roseta(set,root,T,false):LY==='gjysma'?roseta(set,root,T,true):LY==='spirale'?spirale(set,root,T):LY==='lumi'?lumi(set,root,T,nr):LY==='qilim'?qilim(set,root,T,nr):KU.draw(LY,set,root,T,nr)}
  else if(LY==='crown')C=crown(set,root,T,ART[T.art]||ART.oak);else if(LY==='h'||LY==='v'||LY==='u'){C=tidy(LY,set,roots,T);if(LY!=='h'&&O.vert&&F.w){O.vert=false;let c2;try{c2=tidy(LY,set,roots,T)}finally{O.vert=true}const q=Math.min(F.w,F.h),nr=(F.w-q*.138)/(F.h-q*(O.photoPos==='head'&&famPhoto?.387:.317)),z=c=>Math.min(nr/c.w,1/c.h);if(z(c2)>z(C)*1.15)C=c2}}else if(LY==='fan')C=fan(set,root,T,false);else if(LY==='sun')C=fan(set,root,T,true);else if(LY==='gens')C=gens(set,T,F);else C=listL(set,root,T,ratio);
  if(O.bare){const bw=Math.round(C.w),bh=Math.round(C.h);let sv=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}" font-family='${T.font}'>`;if(EMB&&FONTCSS)sv+=`<defs><style>${FONTCSS}</style></defs>`;
    sv+=`<rect width="${bw}" height="${bh}" fill="${T.bg}"/>${contentSVG(C,T,photos)}</svg>`;return {svg:sv,W:bw,H:bh,s:1,pt:(C.fs||26)*0.75,n:set.size}}
  let W=F.w,H=F.h;
  const fam=TF.S.meta.title||'';const fl=(TF.S.meta.fams&&TF.S.meta.fams.length?TF.S.meta.fams:[]);const fj=fl.length>1?fl.slice(0,-1).join(', ')+' '+TF.t('w_and')+' '+fl[fl.length-1]:fl[0];const sp=(O.scope==='from'||O.scope==='line')&&P(O.from)?P(O.from):null;const title=sp?famOfTitle(sp):O.fam&&O.fam!=='all'?TF.L5('Trungu i Familjes {0}','Stammbaum der Familie {0}','The {0} Family Tree','Arbre de la famille {0}','Albero della famiglia {0}').replace('{0}',O.fam):TF.L5('Trungu i Familjeve {0}','Stammbaum der Familien {0}','The {0} Family Tree','Arbre des familles {0}','Albero delle famiglie {0}').replace('{0}',fj);
  const fm=O.fam&&O.fam!=='all'?TF.norm(O.fam).slice(0,6):'';const eff=id=>{let p=P(id),k=0;while(p&&k<40){if(p.ln)return p.ln;p=P(p.p);k++}return ''};const okF=id=>(!fm||TF.norm(eff(id)).startsWith(fm))&&(!O.alive||TF.alive(P(id)));
  const drawn=ringIds?[...new Set([...ringIds,...elders])]:[...set];const counted=drawn.filter(id=>P(id)&&okF(id));
  const n=counted.length;const genCount=new Set(counted.map(id=>d.gen.get(id))).size;
  /* nur eine Familie oder nur Lebende: sagen, welche Generationen es sind, denn im Bild stehen auch die Vorfahren */const ROMN=x=>[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((a,[v,r])=>{while(x>=v){a+=r;x-=v}return a},'');
  const gRng=(()=>{if(!fm&&!O.alive||!counted.length||FANCAP&&FANCAP.hidden)return '';const g0=Math.min(...drawn.map(id=>d.gen.get(id)||99)),gs=counted.map(id=>(d.gen.get(id)||g0)-g0+1),a=Math.min(...gs),b=Math.max(...gs);return a===b?TF.L5('Brezi ','Generation ','Generation ','Génération ','Generazione ')+ROMN(a):TF.L5('Brezat ','Generationen ','Generations ','Générations ','Generazioni ')+ROMN(a)+'–'+ROMN(b)})();
  const sub=`${sp&&O.scope==='line'?TF.L5('Linja familjare: ','Familienlinie: ','Family line: ','Lignée familiale : ','Linea familiare: ')+TF.fullName(sp)+' · ':TF.S.meta.village?(fam?fam+' · ':'')+TF.L5('Fshati ','Dorf ','Village of ','Village de ','Villaggio di ')+TF.S.meta.village+' · ':''}${FANCAP&&FANCAP.hidden&&n>FANCAP.hidden?(n-FANCAP.hidden)+TF.L5(' nga ',' von ',' of '):''}${HIDTOT&&HIDTOT>n?(FANCAP&&FANCAP.hidden&&n>FANCAP.hidden?'':n+TF.L5(' nga ',' von ',' of '))+TF.t('n_people',HIDTOT).replace(/^(\d+) /,HIDTOT+' ')+TF.L5(' · dega jote',' · dein Ast',' · your branch'):TF.t('n_people',n).replace(/^(\d+) /,n+' ')} · ${FANCAP&&FANCAP.hidden&&n>FANCAP.hidden&&FANCAP.cap<genCount?FANCAP.cap+TF.L5(' nga ',' von ',' of '):''}${gRng||`${genCount} ${genCount===1?TF.L5('brez','Generation','generation','génération','generazione'):TF.L5('breza','Generationen','generations','générations','generazioni')}`}`;
  const dt=new Date();const months=t('months');const foot=MADEBY()+(O.showDate?('  ·  '+dt.getDate()+(TF.lang==='de'?'. ':' ')+(TF.lang==='sq'?['janar','shkurt','mars','prill','maj','qershor','korrik','gusht','shtator','tetor','nëntor','dhjetor'][dt.getMonth()]:months[dt.getMonth()])+' '+dt.getFullYear()):'');
  if(!W){const pad=Math.max(C.w,C.h)*0.08+200;W=Math.round(C.w+pad*2);H=Math.round(C.h+pad*2+Math.max(W*0.12,360))}
  const m=Math.round(Math.min(W,H)*0.06);const hasHead=O.photoPos==='head'&&famPhoto;
  let headH=Math.round(Math.min(W,H)*(hasHead?0.2:0.13));
  /* Titel einpassen: erst auf zwei Zeilen umbrechen, dann kleiner; immer mit Abstand zum Rahmen */
  const tsz0=Math.round(Math.min(W,H)*0.052);const ttl0=T.caps?title.toUpperCase():title;const tSz0=T.caps?Math.round(tsz0*0.78):tsz0;const tLS=T.caps?tsz0*0.08:0;
  const side=m*1.15+W*0.025;const fullPh=hasHead&&famShape==='full'&&!famHead,phH=headH*0.84,phW=fullPh?Math.min(W*0.4,phH*famAR):phH;const tMax0=hasHead?W-(m*1.15+phW+10+W*0.03)-side:W-2*side;
  const TF_=fitLines(ttl0,tMax0,tSz0,{family:T.tfont,weight:700,italic:!!T.italic,ls:tLS,ratio:tLS/tSz0});
  if(TF_.lines.length>1)headH+=Math.round(TF_.size*1.08);const footH=Math.round(Math.min(W,H)*0.045);
  const ax=m*1.15,ay=m*1.1+headH,aw=W-ax*2,ah=H-ay-m*1.1-footH;
  /* Liste zum Drucken: feste Schriftgrösse, so viele Seiten wie nötig */
  if(C.kind==='list'&&F.mm&&!['sq','st','wd'].includes(O.fmt)){const big=O.lsz==='g',px=W/(F.mm[0]*72/25.4),fs2=(big?14:10)*px,lh2=fs2*(big?1.72:1.5);const nc=Math.max(1,Math.floor(aw/((big?170:86)/25.4*72*px)));
    const per=Math.max(1,Math.floor(ah/lh2)),onP=per*nc;pages=Math.ceil(C.lines.length/onP);paged=true;page=Math.min(page,pages-1);const cut=pages>1?C.lines.slice(page*onP,(page+1)*onP):C.lines;
    C={kind:'list',w:aw,h:ah,lines:cut,per,colW:aw/nc,lh:lh2,fs:fs2,ind:fs2*(big?0.7:0.6)}}
  const s=Math.min(aw/C.w,ah/C.h);const ox=ax+(aw-C.w*s)/2,oy=ay+(ah-C.h*s)/2;
  const tsz=tsz0;
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family='${T.font}'>`;
  if(EMB&&FONTCSS)svg+=`<defs><style>${FONTCSS}</style></defs>`;
  svg+=`<rect width="${W}" height="${H}" fill="${T.bg}"/>`;
  if(T.bg2&&T.bg2!==T.bg)svg+=T.lin?`<defs><linearGradient id="nbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.bg}"/><stop offset="1" stop-color="${T.bg2}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#nbg)"/>`:`<defs><radialGradient id="nbg" cx="50%" cy="56%" r="66%"><stop offset="0" stop-color="${T.bg2}"/><stop offset="1" stop-color="${T.bg}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#nbg)"/>`;
  if(T.stars){let sd=7;const rn=()=>{sd=(sd*9301+49297)%233280;return sd/233280},q=Math.min(W,H);for(let i=0;i<300;i++)svg+=`<circle cx="${(m+rn()*(W-2*m)).toFixed(0)}" cy="${(m+rn()*(H-2*m)).toFixed(0)}" r="${(q*(.0004+rn()*.0009)).toFixed(1)}" fill="#fff" opacity="${(.15+rn()*.5).toFixed(2)}"/>`}
  if(T.paper)svg+=`<defs><filter id="ppr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(0.6*2480/Math.min(W,H)).toFixed(3)}" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .28  0 0 0 0 .12  0 0 0 .16 0"/></filter><radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset="60%" stop-color="#5A3A1A" stop-opacity="0"/><stop offset="100%" stop-color="#5A3A1A" stop-opacity=".28"/></radialGradient></defs><rect width="${W}" height="${H}" filter="url(#ppr)"/><rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  if(famPhoto&&O.photoPos==='bg')svg+=`<image href="${famPhoto}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity="0.14"/>`;
  C.bgPh=C.kind==='crown'&&famPhoto&&O.photoPos==='bg'?{h:famPhoto,x:-ox/s,y:-oy/s,w:W/s,hh:H/s}:null;
  if(T.deco)svg+=KU.deco(T,W,H,m,ay);
  svg+=frameSVG(T,W,H,m);
  let tx=W/2,anchor='middle';
  if(hasHead&&fullPh){const x0=ax+10,y0=m*1.1+headH*0.45-phH/2,rr=phH*0.12;svg+=`<clipPath id="fp"><rect x="${x0}" y="${y0}" width="${phW}" height="${phH}" rx="${rr}"/></clipPath><image href="${famPhoto}" x="${x0}" y="${y0}" width="${phW}" height="${phH}" clip-path="url(#fp)" preserveAspectRatio="xMidYMid slice"/><rect x="${x0}" y="${y0}" width="${phW}" height="${phH}" rx="${rr}" fill="none" stroke="${T.acc}" stroke-width="${W*0.003}"/>`;tx=x0+phW+W*0.03;anchor='start'}
  else if(hasHead){const r=headH*0.42;const cx=ax+r+10,cy=m*1.1+headH*0.45;svg+=`<clipPath id="fp"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><image href="${famHead||famPhoto}" x="${cx-r}" y="${cy-r}" width="${r*2}" height="${r*2}" clip-path="url(#fp)" preserveAspectRatio="xMidYMid slice"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T.acc}" stroke-width="${W*0.003}"/>`;tx=cx+r+W*0.03;anchor='start'}
  const tl=TF_.lines,tS=TF_.size,tLH=tS*1.08;const base=hasHead?m*1.1+headH*0.42:m*1.1+(headH-(tl.length-1)*tLH)*0.42;
  tl.forEach((l,i)=>{svg+=`<text x="${tx}" y="${(base+i*tLH).toFixed(1)}" text-anchor="${anchor}" font-size="${tS}" font-weight="700"${T.caps?` letter-spacing="${(tS*TF_.ratio).toFixed(1)}"`:''}${T.italic?' font-style="italic"':''} fill="${T.ink}" font-family='${T.tfont}'>${esc(l)}</text>`});
  const tEnd=base+(tl.length-1)*tLH;const k=tS/(T.caps?Math.round(tsz*0.78):tsz);
  if(T.font===SERIF&&anchor==='middle')svg+=midOrn(tx,tEnd+tsz*0.5*k,tsz*0.0062,T.bg==='#1B0303'?'#D9B969':T.line,Math.min(W,H)*0.0012);
  const subMax=anchor==='middle'?W-2*side:W-tx-side;const sF=fitLines(sub,subMax,Math.round(tsz*0.4),{family:SANS,weight:400,ls:tsz*0.02,one:true});
  svg+=`<text x="${tx}" y="${(tEnd+tsz*(T.font===SERIF&&anchor==='middle'?1.18:0.95)*Math.max(.85,Math.min(1,k))).toFixed(1)}" text-anchor="${anchor}" font-size="${sF.size}" fill="${T.muted}" font-family='${SANS}' letter-spacing="${(tsz*0.02).toFixed(1)}">${esc(sF.lines[0]||'')}</text>`;
  if(T.art&&C.kind!=='crown'&&C.kind!=='ring'){const A=ART[T.art];const sc2=Math.min(aw/A.w,ah/A.h);svg+=`<image href="${artHref(T.art)}" x="${(ax+(aw-A.w*sc2)/2).toFixed(1)}" y="${(ay+(ah-A.h*sc2)/2).toFixed(1)}" width="${(A.w*sc2).toFixed(1)}" height="${(A.h*sc2).toFixed(1)}" opacity="${T.watermark||0.12}"/>`}
  svg+=`<g transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${s.toFixed(5)})">${contentSVG(C,T,photos)}</g>`;
  const foot2=foot+(paged&&pages>1?(foot?'  ·  ':'')+TF.L5('Faqja','Seite','Page','Page','Pagina')+' '+(page+1)+' / '+pages:'');
  if(foot2){const fF=fitLines(foot2,W-2*side,Math.round(tsz*0.3),{family:SANS,weight:400,one:true});svg+=`<text x="${W/2}" y="${H-m*1.1}" text-anchor="middle" font-size="${fF.size}" fill="${T.fuss||T.muted}" font-family='${SANS}'>${esc(fF.lines[0]||'')}</text>`}
  svg+='</svg>';
  const ptMin=(C.fs||26)*s*(F.mm?F.mm[0]/W*72/25.4:0.75);
  return {svg,W,H,s,pt:ptMin,n,pages,paged,title,sub,foot};
}

/* ---------- Export ---------- */
/* grosse Zeichenflächen sofort wieder freigeben: sonst ist auf dem iPhone nach ein paar Bildern der Speicher voll */
let BIGC=[];const freeC=()=>{BIGC.forEach(c=>{try{c.width=c.height=0}catch(e){}});BIGC=[]};const pauseMs=ms=>new Promise(ok=>setTimeout(ok,ms));
/* 3D-Fassung: gleiche Zeichnung mit Licht und Schatten */
const d3Max=()=>isIOS()?1e7:/Android/.test(navigator.userAgent)?1e7:16e6;
async function relief(c,b,stop,prog){const T=b.T||theme(),art=[T.art,...(T.arts||[])].filter(Boolean),k=b.lay||O.lay;const wm=['gens','list','h','v','u'].includes(k);
  if(!window.TF_relief)throw new Error('3D');return window.TF_relief(c,b.svg,b.W,b.H,{arts:art.map(x=>ARTD[x]),art:art.length>0||wm,amp:wm?.3:k==='shqiponja'?.5:1,dep:Math.max(.5,Math.min(1,Math.sqrt(150/Math.max(1,b.n||1)))),tx:wm||k==='dokumenti'||k==='relievi'?4:8,ios:isIOS(),stop,prog})}
async function raster(page=0,lim=0,opt={}){if(!opt.pre)freeC();const d3=opt.pg?opt.pg.d3:!!O.d3;if(d3)lim=Math.min(lim||1e9,d3Max());let b=opt.pg&&opt.pg.p[page],ph;if(!b){ph=await blobPhotos();await prepEmbed();EMB=true;try{b=build(ph,page)}finally{EMB=false}}const img=new Image();let url=URL.createObjectURL(new Blob([b.svg],{type:'image/svg+xml'}));
  const load=u=>new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(new Error('svg'));img.src=u});
  try{await load(url)}catch(e){/* manche Handys laden das Bild mit eingebetteten Schriften nicht: ohne Schriften nochmals */URL.revokeObjectURL(url);if(opt.pg)b.svg=b.svg.split(FONTCSS).join('');else b=build(ph,page);url=URL.createObjectURL(new Blob([b.svg],{type:'image/svg+xml'}));await load(url)}
  if(img.decode)try{await img.decode()}catch(e){}
  /* iPhone: Schriften und Fotos im Bild sind beim ersten Zeichnen manchmal noch nicht da, darum einmal klein vorzeichnen */
  if(isIOS()){const q=document.createElement('canvas');q.width=300;q.height=Math.max(1,Math.round(300*b.H/b.W));try{q.getContext('2d').drawImage(img,0,0,q.width,q.height)}catch(e){}await pauseMs(350);q.width=q.height=0}
  const draw=max=>{const sc=Math.min(1,Math.sqrt(max/(b.W*b.H)));const c=document.createElement('canvas');if(!opt.pre)BIGC.push(c);try{c.width=Math.floor(b.W*sc);c.height=Math.floor(b.H*sc);const x=c.getContext('2d');if(!x)throw 0;x.drawImage(img,0,0,c.width,c.height);
    /* leeres Bild? (Gerät zu schwach): an mehreren Stellen prüfen, erst danach den Hintergrund darunterlegen */
    for(const [u,v] of [[.5,.5],[.02,.02],[.98,.98]])if(x.getImageData(Math.floor(c.width*u),Math.floor(c.height*v),1,1).data[3]===0)throw 0;
    x.globalCompositeOperation='destination-over';x.fillStyle=(b.T||theme()).bg;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over';return c}catch(e){c.width=c.height=0;return null}};
  let c=null;const top=Math.min(rasterMax(),lim||1e9);for(const m of [top,16e6,12e6,8e6,4e6,2e6]){if(m>top)continue;c=draw(m);if(c)break;await pauseMs(200)}
  URL.revokeObjectURL(url);if(!c)throw new Error('canvas');
  if(d3)await relief(c,b,opt.stop,opt.prog);
  return {canvas:c,b}}
const isIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);const rasterMax=()=>isIOS()?16e6:/Android/.test(navigator.userAgent)?24e6:4e7;
let jsPDFp=null;
function loadJsPDF(){if(window.jspdf)return Promise.resolve(window.jspdf);if(jsPDFp)return jsPDFp;
  jsPDFp=new Promise((ok,no)=>{const s=document.createElement('script');s.src=(window.TF_AS||(x=>x))('vendor/jspdf.umd.min.js');s.onload=()=>window.jspdf?ok(window.jspdf):no(new Error('jspdf'));s.onerror=()=>{jsPDFp=null;no(new Error('jspdf'))};document.head.appendChild(s)});return jsPDFp}
window.TF_loadJsPDF=loadJsPDF;
const fname=ext=>{const fam=(TF.S.meta.title||'Familja').replace(/[^\p{L}\p{N} _.-]/gu,'').trim();const who=(O.scope==='from'||O.scope==='line')&&P(O.from)?(O.scope==='line'?' - '+t('po_line'):' - '+TF.L5('Nga','Ab','From')+' '+P(O.from).n):'';return `Trungu Familjar - ${fam}${who} - ${L(FMT[O.fmt]||FMT.a3l).replace(/\s*\(.*?\)/g,'')} - ${(()=>{const m=tmOf(),c=colsOf(m).find(x=>x[4]);return tmName(m)+(c?' - '+c[1]:'')})()}${O.d3&&ext!=='svg'?' - 3D':''}.${ext}`.replace(/&/g,TF.L5('dhe','und','and')).replace(/[^\p{L}\p{N} _.-]/gu,'')};
async function exportAs(kind,btn){if(TF.shareChoice&&TF.askShare&&TF.askShare()&&!exportAs.go){TF.shareChoice(()=>{exportAs.go='share';exportAs(kind,btn).finally(()=>{exportAs.go=''})},()=>{exportAs.go='priv';exportAs(kind,btn).finally(()=>{exportAs.go=''})});return}
  if(exportAs.busy){TF.toast(TF.L5('Fotoja e parë ende po krijohet. Prit pak.','Das erste Bild wird noch erstellt. Warte kurz.','The first picture is still being created. Please wait.'));return}
  /* Vorlage, Grösse, 3D und Name gelten so, wie sie beim Tippen waren */
  const mode=exportAs.go||'',O0={...O},PG0=PG;let nm={},pg=null;const fnameX=ext=>nm[ext];let out=null;exportAs.busy=1;
  const zeichne=async()=>{const pe=prepEmbed(),ph=await blobPhotos();await pe;const now={...O};const T=()=>{Object.assign(O,O0);EMB=true;try{const all=kind==='pdf'||kind==='pdfp',b0=build(ph,all?0:PG0),p={[all?0:PG0]:b0};if(all)for(let k=1;k<(b0.pages||1);k++)p[k]=build(ph,k);const th=theme();Object.values(p).forEach(b=>{b.T=th;b.lay=O.lay});for(const e of ['svg','png','jpg','pdf'])nm[e]=mode==='priv'?TF.privName(fname(e)):fname(e);pg={p,d3:!!O.d3,F:FMT[O.fmt]}}finally{EMB=false;Object.assign(O,now)}};mode==='share'&&TF.shareNow?TF.shareNow(T):T()};
  const run=async()=>{
  const old=btn.innerHTML;btn.disabled=true;btn.textContent=t('po_wait');const pr=O0.d3?{prog:x=>{btn.textContent='3D · '+Math.round(x*100)+' %'}}:{};
  try{await zeichne();pr.pg=pg;
    if(kind==='svg')out=[fnameX('svg'),pg.p[PG0].svg];
    else if(kind==='png'||kind==='jpg'){const {canvas}=await raster(PG0,0,pr);const ty=kind==='png'?'image/png':'image/jpeg';let blob=await new Promise(r=>canvas.toBlob(r,ty,0.92));if(!blob){const d=canvas.toDataURL(ty,0.92);if(d.length>30)blob=await (await fetch(d)).blob()}if(!blob)throw new Error('blob');out=[fnameX(kind),blob]}
    else if(kind==='pdf'){const [{canvas,b},lib]=await Promise.all([raster(0,0,pr),loadJsPDF()]);const F=pg.F;const mm=F.mm||[b.W/300*25.4,b.H/300*25.4];
      const doc=new lib.jsPDF({orientation:mm[0]>mm[1]?'l':'p',unit:'mm',format:[mm[0],mm[1]]});doc.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,mm[0],mm[1]);
      for(let k=1;k<(b.pages||1);k++){btn.textContent=t('po_wait')+' '+(k+1)+'/'+b.pages;const r2=await raster(k,0,pr);doc.addPage([mm[0],mm[1]],mm[0]>mm[1]?'l':'p');doc.addImage(r2.canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,mm[0],mm[1])}
      out=[fnameX('pdf'),doc.output('blob')]}
    else if(kind==='pdfp'){/* für die Druckerei: rundum 3 mm mehr Hintergrund (Randpixel gestreckt), Schnitt im PDF als TrimBox */
      const [r0,lib]=await Promise.all([raster(0,isIOS()?14e6:0,pr),loadJsPDF()]);const b=r0.b,F=pg.F;const mm=F.mm||[b.W/300*25.4,b.H/300*25.4];const pw=mm[0]+6,ph=mm[1]+6,k=72/25.4;const doc=new lib.jsPDF({orientation:pw>ph?'l':'p',unit:'mm',format:[pw,ph]});
      for(let q=0;q<(b.pages||1);q++){if(q){btn.textContent=t('po_wait')+' '+(q+1)+'/'+b.pages;doc.addPage([pw,ph],pw>ph?'l':'p')}const canvas=q?(await raster(q,isIOS()?14e6:0,pr)).canvas:r0.canvas;const W=canvas.width,H=canvas.height;
      const px=Math.round(3*W/mm[0]),py=Math.round(3*H/mm[1]);const c2=document.createElement('canvas');BIGC.push(c2);c2.width=W+2*px;c2.height=H+2*py;const g=c2.getContext('2d');
      g.drawImage(canvas,px,py);g.drawImage(canvas,0,0,W,1,px,0,W,py);g.drawImage(canvas,0,H-1,W,1,px,H+py,W,py);g.drawImage(canvas,0,0,1,H,0,py,px,H);g.drawImage(canvas,W-1,0,1,H,W+px,py,px,H);
      g.drawImage(canvas,0,0,1,1,0,0,px,py);g.drawImage(canvas,W-1,0,1,1,W+px,0,px,py);g.drawImage(canvas,0,H-1,1,1,0,H+py,px,py);g.drawImage(canvas,W-1,H-1,1,1,W+px,H+py,px,py);
      doc.addImage(c2.toDataURL('image/jpeg',0.92),'JPEG',0,0,pw,ph);
      const pc=doc.internal.getCurrentPageInfo().pageContext;pc.trimBox={bottomLeftX:3*k,bottomLeftY:3*k,topRightX:(pw-3)*k,topRightY:(ph-3)*k};pc.bleedBox={bottomLeftX:0,bottomLeftY:0,topRightX:pw*k,topRightY:ph*k}}
      out=[fnameX('pdf').replace(/\.pdf$/i,' - '+TF.L5('shtypshkronja','Druckerei','print shop')+'.pdf'),doc.output('blob')]}
  }catch(e){console.error('export',e);TF.toast(t('dlFail')+(!navigator.onLine||/fetch|network|load/i.test(String(e&&e.message))?' '+TF.L5('Nuk ka lidhje. Kontrollo internetin.','Keine Verbindung. Prüfe das Internet.','No connection. Check the internet.'):e&&e.message?' ('+String(e.message).slice(0,24)+')':''))}
  freeC();btn.disabled=false;btn.innerHTML=old};
  try{await run()}finally{exportAs.busy=0}
  if(out){if(await TF.saveFile(...out)!==false)TF.confetti()}}
/* Bild gross ansehen: ganzer Bildschirm, zwei Finger, Rad, Doppeltipp */
function zoomView(){const src=document.querySelector('#pvbox svg');if(!src||document.querySelector('.zview'))return;const vb=(src.getAttribute('viewBox')||'0 0 4 3').split(/[ ,]+/).map(Number),AR=vb[2]/vb[3];
  const el=document.createElement('div');el.className='zview';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',TF.L5('Fotoja e pemës','Familienbild','Family picture'));
  el.innerHTML=`<div class="zv-in">${src.outerHTML.replace(/\bid="([^"]+)"/g,'id="zv_$1"').replace(/url\(#([^)]+)\)/g,'url(#zv_$1)').replace(/href="#([^"]+)"/g,'href="#zv_$1"')}</div><div class="zv-t">${esc(TF.L5('Zmadho me dy gishta dhe tërhiqe.','Mit zwei Fingern vergrössern und schieben.','Zoom with two fingers and drag.'))}</div><button type="button" class="zv-b zv-x" aria-label="${esc(TF.t('close'))}">✕</button><button type="button" class="zv-b zv-p" aria-label="${esc(TF.t('zin'))}">+</button><button type="button" class="zv-b zv-m" aria-label="${esc(TF.t('zout'))}">−</button>`;
  document.body.appendChild(el);const inn=el.firstChild;
  if(O.d3&&D3U){const im=document.createElement('img');im.className='d3i';im.alt='';im.src=D3U;inn.appendChild(im);const stop=()=>!el.isConnected;let w=document.createElement('span');w.className='d3w';w.textContent=d3Msg();el.appendChild(w);
    setTimeout(async()=>{try{const {canvas}=await raster(PG,innerWidth<1000?7e6:12e6,{pre:true,stop});const bl=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.92));canvas.width=canvas.height=0;if(bl&&!stop()){const u=URL.createObjectURL(bl);im.onload=()=>setTimeout(()=>URL.revokeObjectURL(u),0);im.src=u}}catch(e){}w.remove()},400)}let bw=0,bh=0,k=1,x=0,y=0,raf=0,tm=0;const vw=()=>el.clientWidth,vh=()=>el.clientHeight;
  const draw=()=>{raf=0;inn.style.width=bw*k+'px';inn.style.height=bh*k+'px';inn.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`};
  const lim=()=>{const w=bw*k,h=bh*k;x=w<=vw()?(vw()-w)/2:Math.min(24,Math.max(vw()-w-24,x));y=h<=vh()?(vh()-h)/2:Math.min(24,Math.max(vh()-h-24,y));if(!raf)raf=requestAnimationFrame(draw)};
  const fit=()=>{const h=vw()/AR;if(h<=vh()){bw=vw();bh=h}else{bh=vh();bw=bh*AR}k=Math.max(1,k);lim()};
  const zoom=(f,cx,cy)=>{const n=Math.min(40,Math.max(1,k*f));f=n/k;x=cx-(cx-x)*f;y=cy-(cy-y)*f;k=n;lim()};
  const pt=new Map();let last=0,moved=0,hint=()=>{const t=el.querySelector('.zv-t');if(t)t.style.opacity=0};
  el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;el.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0});
  el.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const P2=[...pt.values()];if(pt.size===1){x+=e.clientX-o[0];y+=e.clientY-o[1];moved+=Math.abs(e.clientX-o[0])+Math.abs(e.clientY-o[1])}
    else if(pt.size===2){const a=P2.find(q=>q!==o),d0=Math.hypot(o[0]-a[0],o[1]-a[1]),d1=Math.hypot(e.clientX-a[0],e.clientY-a[1]);x+=(e.clientX-o[0])/2;y+=(e.clientY-o[1])/2;moved=99;if(d0>4){zoom(d1/d0,(e.clientX+a[0])/2,(e.clientY+a[1])/2);hint()}}
    pt.set(e.pointerId,[e.clientX,e.clientY]);lim()});
  const up=e=>{if(!pt.delete(e.pointerId))return;if(moved<8&&e.type==='pointerup'){const n=Date.now();if(n-last<320){zoom(k>1.6?.01:4,e.clientX,e.clientY);last=0;hint()}else last=n}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY);hint()},{passive:false});
  const key=e=>{if(e.key==='Escape'){e.stopPropagation();close()}else if(e.key==='+'||e.key==='=')zoom(1.6,vw()/2,vh()/2);else if(e.key==='-')zoom(1/1.6,vw()/2,vh()/2)};
  let lay=null,done=false;const rm=()=>{if(done)return;done=true;removeEventListener('resize',fit);document.removeEventListener('keydown',key,true);clearTimeout(tm);el.remove()};const close=()=>{rm();if(lay)lay()};
  if(TF.layerOpen)lay=TF.layerOpen('zview',()=>{rm();return true});
  addEventListener('resize',fit);document.addEventListener('keydown',key,true);el.querySelector('.zv-x').onclick=close;el.querySelector('.zv-p').onclick=()=>{zoom(1.8,vw()/2,vh()/2);hint()};el.querySelector('.zv-m').onclick=()=>zoom(1/1.8,vw()/2,vh()/2);
  fit();tm=setTimeout(hint,6000);el.querySelector('.zv-x').focus({preventScroll:true})}
window.TF_zoomView=zoomView;
window.TF_poster={build,raster,O,TPL,FMT,LAY,setPhoto:p=>{famPhoto=p;famHead=null;try{const i=new Image();i.onload=()=>{famAR=i.width/i.height||1;famShape=famAR>1.15?'full':'round'};i.src=p}catch(x){}}};

/* ---------- Seite ---------- */
const save=()=>TF.LS.set('poster',{...O});
/* «einfach einstellen»: fünf Zeilen mit dem gewählten Wert, ein Tipp öffnet die Auswahl */
let OPN='';
/* wie viele Generationen die Auswahl hat; mehr zu wählen bringt nichts */
/* Generationen über der Mitte des Kreises zählen mit */
const ringOff=()=>{const d=D();if(O.lay!=='ring'||['from','line'].includes(O.scope))return 0;try{SUNR=SUNR&&P(SUNR)?SUNR:TF.sunExport({root:'',depth:2}).root}catch(e){}const g=id=>d.gen.get(id)||1;return SUNR?Math.max(0,g(SUNR)-g(d.root)):0};
let SUNR='';const scGen=()=>{const d=D(),g=id=>d.gen.get(id)||1;if(O.scope==='from'&&O.from&&P(O.from)||O.scope==='line'&&P(O.from||S.me)){const r=O.scope==='from'?O.from:O.from||S.me;return Math.max(g(r),...TF.descOf(r).map(g))-g(O.scope==='line'?TF.chain(r).slice(-1)[0]:r)+1}
  const all=Math.max(1,...d.gen.values());if(O.scope==='village')return all;return all-g(d.root)+1};
const depN=()=>{const m=scGen(),o=ringOff();return [0,...Array.from({length:Math.max(0,m-2)},(_,i)=>i+2).filter(x=>x>=o+2)]};
const rowVal=k=>k==='who'?((O.scope==='from'||O.scope==='line')&&P(O.from)?(O.scope==='line'?t('po_line')+' · ':'')+P(O.from).n:O.scope==='village'?t('po_village'):t('po_whole'))+(O.fam&&O.fam!=='all'?' · '+O.fam:'')+(O.alive?' · '+t('f_alive'):'')+(O.depth&&O.depth<scGen()?' · '+t('t_depth',O.depth):''):k==='size'?L(FMT[O.fmt]||FMT.a3l):t(O.names==='full'?'po_full':'po_first')+(famPhoto&&O.photoPos!=='none'?' · '+t('po_photo'):'');
const ROWS=()=>[['who','anetaret',TF.L5('Personat','Personen','People')],['size','zin',TF.L5('Madhësia','Grösse','Size')],['text','edit',TF.L5('Emrat, tekstet, fotoja','Namen, Texte, Foto','Names, texts, photo')]];
const rowsPaint=()=>document.querySelectorAll('[data-orv]').forEach(e=>{e.textContent=rowVal(e.dataset.orv)});
function ctl(){
  const fam=D().roots.length>1;const orow=k=>{const r=ROWS().find(x=>x[0]===k);return `<button type="button" class="orow${OPN===k?' on':''}" data-orow="${k}" aria-expanded="${OPN===k}">${ico(r[1])}<span>${esc(r[2])}</span><b data-orv="${k}">${esc(rowVal(k))}</b><i aria-hidden="true">›</i></button>`};
  return `<div class="ph"><div><h1>${esc(t('po_title'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(window.TF_dlMode==='none'?TF.L5('Provo formën, modelin dhe ngjyrat. Shkarkimi është vetëm për anëtarët e familjes.','Probier Form, Vorlage und Farben aus. Herunterladen können Mitglieder der Familie.','Try shape, template and colours. Family members can download it.'):window.TF_can&&!window.TF_can('dl_posteri')?TF.L5('Provo formën, modelin dhe ngjyrat. Shkarkimi është i fikur për momentin.','Probier Form, Vorlage und Farben aus. Herunterladen ist im Moment ausgeschaltet.','Try shape, template and colours. Downloading is turned off at the moment.'):t('po_text'))}</p>${window.TF_dlMode==='none'&&window.TF_logout&&!document.documentElement.dataset.demo&&!window.TF_OFFLINE?`<button type="button" class="btn line sm" data-relog2 style="margin-top:10px">${esc(TF.L5('Hyr sërish','Neu anmelden','Sign in again'))}</button>`:''}</div></div>
  <div class="studio">
    <button type="button" id="pvmini" class="pvmini" hidden aria-label="${esc(TF.L5('Shiko foton të zmadhuar','Bild gross ansehen','View the picture large','Voir l’image en grand','Vedi l’immagine in grande'))}"></button>
    <div class="pv card"><div id="pvbox"></div><div class="d3s" role="group" aria-label="${esc(TF.L5('Pamja','Aussehen','Look','Aspect','Aspetto'))}">${[['',TF.L5('Normale','Normal','Normal','Normal','Normale')],['1','3D']].map(([k,l])=>`<button type="button" data-d3="${k}" class="${!!O.d3===!!k?'on':''}" aria-pressed="${!!O.d3===!!k}">${esc(l)}</button>`).join('')}</div><button type="button" class="btn line sm pvzoom" onclick="TF_zoomView()">${ico('zin')}${esc(TF.L5('Shiko të madhe','Gross ansehen','View large','Voir en grand','Vedi in grande'))}</button><div class="pvinfo"><span id="pvinfo"></span></div>
      <div class="dl"${window.TF_dlMode==='none'||window.TF_can&&!window.TF_can('dl_posteri')?' hidden':''}><button type="button" class="btn" id="pv_dl" aria-expanded="false">${ico('download')}${esc(TF.L5('Shkarko','Herunterladen','Download'))}</button></div>
      <div class="dlx" id="pv_dlx" hidden><p class="dlx-r"><span class="pvread" id="pvread" hidden></span><button class="btn line sm" id="pvbig" hidden>${ico('zin')}${esc(TF.L5('Format më i madh','Grösseres Format','Larger format','Format plus grand','Formato più grande'))}</button></p>
        ${[['pdf','PDF',TF.L5('Për të printuar','Zum Drucken','For printing')],['jpg','JPG',TF.L5('Për WhatsApp','Für WhatsApp','For WhatsApp')],['png','PNG',TF.L5('Cilësia më e mirë','Beste Qualität','Best quality')],['pdfp',TF.L5('PDF për shtypshkronjën','PDF für die Druckerei','PDF for the print shop'),TF.L5('Me 3 mm skaj për prerje','Mit 3 mm Rand zum Schneiden','With 3 mm bleed for trimming')],['svg','SVG',TF.L5('Për programe vizatimi','Für Zeichenprogramme','For drawing programs')]].map(([k,l,s])=>`<button type="button" class="dlb" data-ex="${k}">${ico('download')}<span><b data-exl>${esc(l)}</b><small>${esc(s)}</small></span></button>`).join('')}</div></div>
    <div class="ctl">${steps()}<div class="olist">
      ${orow('who')}<div class="osh" data-osh="who"${OPN==='who'?'':' hidden'}><div class="osh-h"><b>${esc(ROWS().find(r=>r[0]==='who')[2])}</b><button type="button" class="btn sm" data-ocl>${esc(TF.L5('Gati','Fertig','Done'))}</button></div><div class="osh-b">
      <section class="startsec"><h4>${esc(t('po_start'))}</h4><p class="muted" style="font-size:13.5px;margin:0 0 10px">${esc(t('po_startT'))}</p>
        ${(()=>{const sid=(O.scope==='from'||O.scope==='line')&&P(O.from)?O.from:'';const d=D();const r=P(d.root);
          return `<button class="selbtn big" id="po_pick">${sid?TF.av(sid,40):(r?TF.av(r.id,40):'')}<span><b>${esc(sid?TF.fullName(P(sid)):O.scope==='village'&&O.lay!=='ring'?t('po_village'):t('po_whole'))}</b><small class="muted">${esc(sid?(O.scope==='line'?t('po_line'):(TF.descOf(sid).length+' '+(TF.L5('pasardhës','Nachkommen','descendants','descendants','discendenti')))):(r?TF.fullName(r):''))}</small></span><i class="chg">${esc(t('po_other'))}</i></button>`})()}
        <div class="scroll" style="margin-top:10px">${(()=>{const d=D();const sid=(O.scope==='from'||O.scope==='line')&&P(O.from)?O.from:'';const chips=[[ 'all',t('po_whole'),O.scope==='all']];
          if(S.me&&P(S.me))chips.push(['line:'+S.me,t('po_line'),O.scope==='line'&&O.from===S.me],['from:'+S.me,t('po_me')+' · '+P(S.me).n,O.scope==='from'&&O.from===S.me]);
          const top=new Set(TF.chain(d.split||d.root));const heads=[...S.P.keys()].filter(id=>!top.has(id)&&d.gen.has(id)).map(id=>[id,TF.descOf(id).length]).filter(x=>x[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
          heads.forEach(id=>chips.push(['from:'+id,P(id).n,O.scope==='from'&&O.from===id]));
          if(d.roots.length>1&&O.lay!=='ring')chips.push(['village',t('po_village'),O.scope==='village']);
          if(sid&&!chips.some(c=>c[2]))chips.push(['from:'+sid,P(sid).n,true]);
          return chips.map(([k,l,on])=>`<button class="chip${on?' on':''}" data-st="${esc(k)}">${esc(l)}</button>`).join('')})()}</div>
        <div class="g2" style="margin-top:10px"><label class="f"><span>${esc(t('f_fam'))}</span><select id="po_fam">${[['all',t('f_famAll')],...TF.famList().map(x=>[x,x])].map(([k,l])=>`<option value="${esc(k)}"${(O.fam||'all')===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="ck" style="align-self:end;min-height:44px"><input type="checkbox" id="po_alive"${O.alive?' checked':''}>${esc(t('f_alive'))}</label></div>
        <button class="btn line sm" id="po_frompema" style="margin-top:10px">${ico('pema')}${esc(TF.L5('Merr nga pema (rrethi)','Aus dem Baum übernehmen (Kreis)','Take from the tree (circle)','Reprendre de l\'arbre (cercle)','Prendi dall\'albero (cerchio)'))}</button>
        <label class="f" style="margin-top:10px"><span>${esc(t('po_depth'))}</span><select id="po_depth">${depN().map(n=>`<option value="${n}"${(O.depth<scGen()?O.depth:0)===n?' selected':''}>${n?t('t_depth',n):t('t_all')}</option>`).join('')}</select></label></section>
      </div></div>
      ${orow('size')}<div class="osh" data-osh="size"${OPN==='size'?'':' hidden'}><div class="osh-h"><b>${esc(ROWS().find(r=>r[0]==='size')[2])}</b><button type="button" class="btn sm" data-ocl>${esc(TF.L5('Gati','Fertig','Done'))}</button></div><div class="osh-b">
      <section><h4>${esc(t('po_format'))}</h4><div class="fmts">${Object.entries(FMT).map(([k,f])=>`<button class="fmt${O.fmt===k?' on':''}" data-fmt="${k}"><i style="aspect-ratio:${f.w?f.w+'/'+f.h:'1/1'};${f.w?'':'border-style:dashed'}"></i><span>${esc(L(f))}</span></button>`).join('')}</div></section>
      </div></div>
      ${orow('text')}<div class="osh" data-osh="text"${OPN==='text'?'':' hidden'}><div class="osh-h"><b>${esc(ROWS().find(r=>r[0]==='text')[2])}</b><button type="button" class="btn sm" data-ocl>${esc(TF.L5('Gati','Fertig','Done'))}</button></div><div class="osh-b">
      <section><h4>${esc(t('po_names'))}</h4><div class="seg scroll">${[['first','po_first'],['full','po_full']].map(([k,l])=>`<button data-names="${k}" class="${O.names===k?'on':''}">${esc(t(l))}</button>`).join('')}</div>
        <div class="cks">${[['spouses','po_spouses'],['years','po_years'],['nick','po_nick'],['unnamed','po_unnamed'],['vert','po_vert'],['photos','po_photos'],['showDate','po_date']].map(([k,l])=>`<label class="ck"><input type="checkbox" data-ck="${k}"${O[k]?' checked':''}>${esc(t(l))}</label>`).join('')}</div>
        <div class="g2" style="margin-top:6px"><label class="f"><span>${esc(t('po_node'))}</span><select id="po_node">${[['box','po_box'],['pill','po_pill'],['text','po_txtonly']].map(([k,l])=>`<option value="${k}"${O.node===k?' selected':''}>${esc(t(l))}</option>`).join('')}</select></label>
        <label class="f"><span>${esc(t('po_edge'))}</span><select id="po_edge">${[['auto','po_auto'],['curve','po_curve'],['elbow','po_elbow']].map(([k,l])=>`<option value="${k}"${O.edge===k?' selected':''}>${esc(t(l))}</option>`).join('')}</select></label></div></section>
      <section><h4>${esc(t('po_texts'))}</h4><dl class="ptx">${[['ttl','po_ttl'],['sub','po_sub'],['foot','po_foot']].map(([k,l])=>`<dt>${esc(t(l))}</dt><dd data-ptx="${k}">…</dd>`).join('')}</dl></section>
      <section><h4>${esc(t('po_photo'))}</h4><p class="muted" style="font-size:14px;margin-bottom:10px">${esc(t('po_photoT')+' '+TF.L5('Vendi dhe kamera hiqen nga fotoja.','Ort und Kamera werden aus dem Foto entfernt.','Location and camera details are removed from the photo.'))}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><label class="btn line sm" style="cursor:pointer">${ico('camera')}${esc(famPhoto?t('po_photo2'):t('po_photo1'))}<input type="file" accept="image/*" id="po_ph" hidden></label>
        ${famPhoto&&O.photoPos==='head'?`<button class="btn line sm" id="po_crop">${ico('camera')}${esc(TF.L5('Pjesa e fotos','Ausschnitt','Crop','Cadrage','Ritaglio'))}</button>`:''}${famPhoto?`<div class="seg">${[['head','po_head'],['bg','po_bg'],['none','po_none']].map(([k,l])=>`<button data-pp="${k}" class="${O.photoPos===k?'on':''}">${esc(t(l))}</button>`).join('')}</div>`:''}</div></section>
      </div></div>
    </div></div>
  </div>`;
}
let pvT=0;const BIG={a4p:'a3p',a3p:'a2p',a4l:'a3l',a3l:'a2l',a2p:'a1p',a1p:'a0p',a2l:'a1l',a1l:'a0l'};
const SWV={...Object.fromEntries(KU.keys.map(k=>[k,['spouses','nick','unnamed']])),roseta:['spouses','nick','unnamed'],gjysma:['spouses','nick','unnamed'],spirale:['spouses','nick','unnamed'],lumi:['spouses','nick','unnamed'],qilim:['spouses','nick','unnamed'],crown:['spouses','nick','unnamed'],fan:['spouses','nick','unnamed'],sun:['spouses','nick','unnamed'],ring:['spouses'],gens:['spouses','years','nick'],list:['spouses','years','nick'],h:['spouses','years','nick','unnamed','photos','node','edge'],v:['spouses','years','nick','unnamed','vert','node','edge'],u:['spouses','years','nick','unnamed','vert','node','edge']};
function stVis(v){v=v||document;const ok=new Set([...(SWV[O.lay]||SWV.crown),'showDate']);v.querySelectorAll('[data-ck]').forEach(c=>{const l=c.closest('label');if(l)l.hidden=!ok.has(c.dataset.ck)});
  const nd=v.querySelector('#po_node'),ed=v.querySelector('#po_edge');if(nd)nd.closest('label').hidden=!ok.has('node');if(ed)ed.closest('label').hidden=!ok.has('edge');
  const nm=v.querySelector('[data-names]');if(nm)nm.closest('.seg').hidden=O.lay==='ring'}
let PG=0;
/* Vorschau in 3D: zuerst die normale Zeichnung, dann das gerechnete Bild darüber */
let D3N=0,D3U=null,D3K='';
const d3Msg=()=>TF.L5('Po bëhet 3D …','3D wird gerechnet …','Rendering 3D …','Calcul de la 3D …','Calcolo del 3D …');
async function d3Prev(b,box,mini){const n=++D3N;if(!O.d3)return;const put=u=>{const im=`<img class="d3i" alt="" src="${u}">`;if(box.isConnected)box.insertAdjacentHTML('beforeend',im);if(mini&&mini.isConnected)mini.insertAdjacentHTML('beforeend',im)};
  const key=O.fmt+PG+b.svg;if(D3U&&D3K===key){put(D3U);return}
  box.insertAdjacentHTML('beforeend',`<span class="d3w" role="status">${esc(d3Msg())}</span>`);const w=box.querySelector('.d3w');const stop=()=>n!==D3N||!O.d3||!box.isConnected;await pauseMs(120);if(stop())return;
  try{const {canvas}=await raster(PG,innerWidth<1000?1.7e6:2.6e6,{pre:true,stop});if(stop()){canvas.width=canvas.height=0;return}
    const bl=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.92));canvas.width=canvas.height=0;if(!bl)throw new Error('blob');if(stop())return;if(D3U)URL.revokeObjectURL(D3U);D3U=URL.createObjectURL(bl);D3K=key;put(D3U)}
  catch(e){if(!stop()){console.error('3D',e);TF.toast(TF.L5('3D nuk funksionoi në këtë pajisje','3D hat auf diesem Gerät nicht geklappt','3D did not work on this device','La 3D n’a pas fonctionné sur cet appareil','Il 3D non ha funzionato su questo dispositivo'))}}
  w&&w.remove()}
/* gemalter Baum nicht geladen: sagen, statt ein leeres Blatt zu zeigen */
let netN=0;function netChk(box){const n=++netN,u=[...new Set([...box.querySelectorAll('image')].map(i=>i.getAttribute('href')||i.getAttribute('xlink:href')||'').filter(h=>h&&!/^(data|blob):/.test(h)))];if(!u.length)return;
  Promise.all(u.map(h=>new Promise(r=>{const i=new Image();i.onload=()=>r(1);i.onerror=()=>r(0);i.src=h}))).then(a=>{if(n!==netN||!box.isConnected||a.every(Boolean))return;const w=document.createElement('div');w.className='pvnet';w.setAttribute('role','status');w.innerHTML=`<p>${esc(TF.L5('Pema e pikturuar ende nuk është ngarkuar. Interneti është i dobët.','Der gemalte Baum ist noch nicht geladen. Das Internet ist gerade schwach.','The painted tree has not loaded yet. The internet is weak right now.'))}</p><button type="button" class="btn sm">${esc(TF.L5('Provo përsëri','Nochmals versuchen','Try again'))}</button>`;box.appendChild(w);const go=e=>{e&&e.stopPropagation&&e.stopPropagation();removeEventListener('online',go);if(n===netN)preview()};w.querySelector('button').onclick=go;addEventListener('online',go)})}
function preview(){clearTimeout(pvT);stVis();pvT=setTimeout(()=>{const box=$('#pvbox');if(!box)return;let b=build({},PG);if(PG&&PG>=(b.pages||1)){PG=0;b=build({},0)}
  box.innerHTML=b.svg.replace(/<svg ([^>]*?)width="\d+" height="\d+"/,'<svg $1width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
  box.style.aspectRatio=b.W+'/'+b.H;box.style.setProperty('--ar',(b.W/b.H).toFixed(4));
  /* kleine Vorschau oben auf dem Handy, solange das grosse Bild nicht zu sehen ist */
  const mini=$('#pvmini');if(mini){mini.innerHTML=box.innerHTML.replace(/\bid="([^"]+)"/g,'id="mv_$1"').replace(/url\(#([^)]+)\)/g,'url(#mv_$1)').replace(/href="#([^"]+)"/g,'href="#mv_$1"');mini.style.aspectRatio=b.W+'/'+b.H}
  d3Prev(b,box,mini);netChk(box);
  const digital=['sq','st','wd'].includes(O.fmt);const small=!digital&&b.pt<4.5;
  {const pb=$('[data-ex="pdfp"]');if(pb)pb.hidden=!/^a\d/.test(O.fmt);rowsPaint();
    /* mehrere Seiten: alle Seiten zuerst, bei Bildern steht «nur Seite 1» */const mp=(b.pages||1)>1;document.querySelectorAll('[data-ex]').forEach(e=>{const k=e.dataset.ex,l=e.querySelector('[data-exl]');if(!l)return;if(!e._l)e._l=l.textContent;l.textContent=mp&&k==='pdf'?`PDF · ${TF.L5(`të ${b.pages} faqet`,`alle ${b.pages} Seiten`,`all ${b.pages} pages`)}`:mp&&(k==='png'||k==='jpg')?e._l+' · '+TF.L5(`vetëm faqja ${PG+1}`,`nur Seite ${PG+1}`,`only page ${PG+1}`):e._l;if(k==='svg')e.hidden=mp||!!O.d3;e.classList.toggle('fst',k===(digital&&!mp?'jpg':'pdf'))})}
  /* Lesbarkeit beim Drucken: ab 7 pt gut, ab 5 pt knapp, darunter zu klein */
  const rd=$('#pvread'),bg=$('#pvbig');if(rd){const lv=digital?'':b.pt>=7?'ok':b.pt>=5?'mid':'bad';rd.hidden=!lv;rd.className='pvread '+lv;
    rd.textContent=lv==='ok'?TF.L5('Emrat lexohen mirë','Gut lesbar','Easy to read','Bien lisible','Ben leggibile'):lv==='mid'?TF.L5('Emrat lexohen me vështirësi','Knapp lesbar','Barely readable','Tout juste lisible','Appena leggibile'):TF.L5('Emrat janë shumë të vegjël','Zu klein','Too small','Trop petit','Troppo piccolo');
    const nx=BIG[O.fmt];if(bg){bg.hidden=!(lv&&lv!=='ok'&&nx);bg.onclick=()=>{O.fmt=nx;save();document.querySelectorAll('[data-fmt]').forEach(x=>x.classList.toggle('on',x.dataset.fmt===nx));preview()}}}
  document.querySelectorAll('[data-ptx]').forEach(x=>{const k=x.dataset.ptx;x.textContent=k==='ttl'?b.title:k==='sub'?b.sub:b.foot});
  $('#pvinfo').innerHTML=`${esc(b.n)} ${esc(b.n===1?TF.L5('anëtar','Person','person','personne','persona'):TF.L5('anëtarë','Personen','people','personnes','persone'))} · ${(()=>{const sc=Math.min(1,Math.sqrt((O.d3?d3Max():rasterMax())/(b.W*b.H)));return Math.round(b.W*sc)+'×'+Math.round(b.H*sc)})()} px`+(digital?` · ${esc(t('po_screen'))}`:` · ${esc(t('po_font'))}: <b class="${small?'warn':''}">${b.pt.toFixed(1)} pt</b>${small?' · '+esc(t('po_small')):''}`)+(FANCAP&&FANCAP.hidden?`<br><span class="warn">${esc(TF.L5(`Vetëm ${FANCAP.cap} brezat e parë, që çdo emër të ketë vend (${FANCAP.hidden} nuk duken).`,`Nur die ersten ${FANCAP.cap} Generationen, damit jeder Name Platz hat (${FANCAP.hidden} nicht sichtbar).`,`Only the first ${FANCAP.cap} generations, so every name fits (${FANCAP.hidden} not shown).`))}</span> <button type="button" class="btn line sm" id="pv_list">${esc(TF.L5('Të gjithë emrat si listë','Alle Namen als Liste','All names as a list'))}</button>`:'')+(b.paged?`<div class="pvpg"><span class="seg2" role="group">${[['n',TF.L5('Normale','Normal','Normal','Normal','Normale')],['g',TF.L5('E madhe','Gross','Large','Grand','Grande')]].map(([k,x])=>`<button type="button" class="btn ${(O.lsz||'n')===k?'':'line '}sm" data-lsz="${k}" aria-pressed="${(O.lsz||'n')===k}">${esc(x)}</button>`).join('')}</span>${b.pages>1?`<span class="pvnav"><button type="button" class="btn line sm" data-pg="-1"${PG?'':' disabled'} aria-label="${esc(TF.L5('Faqja e mëparshme','Seite zurück','Previous page'))}">‹</button><b>${esc(TF.L5('Faqja','Seite','Page','Page','Pagina'))} ${PG+1} / ${b.pages}</b><button type="button" class="btn line sm" data-pg="1"${PG+1<b.pages?'':' disabled'} aria-label="${esc(TF.L5('Faqja tjetër','Seite weiter','Next page'))}">›</button></span>`:''}<small>${esc(b.pages>1?TF.L5(`PDF-ja ka ${b.pages} faqe.`,`Das PDF hat ${b.pages} Seiten.`,`The PDF has ${b.pages} pages.`):TF.L5('PDF-ja ka një faqe.','Das PDF hat eine Seite.','The PDF has one page.'))}</small></div>`:'');
  document.querySelectorAll('#pvinfo [data-lsz]').forEach(x=>x.onclick=()=>{O.lsz=x.dataset.lsz;PG=0;save();preview()});document.querySelectorAll('#pvinfo [data-pg]').forEach(x=>x.onclick=()=>{PG=Math.max(0,PG+(+x.dataset.pg));preview()});
  const pl=$('#pv_list');if(pl)pl.onclick=()=>{setTm(TM.find(m=>m.k==='list'));try{save()}catch(e){}TF.renderView(false)}},60)}
const $=s=>document.querySelector(s);
TF.RV.posteri=()=>{const g=TF.guard();if(g)return g;return ctl()};
TF.RV.posteri_after=v=>{
  {const pb=v.querySelector('#pvbox');if(pb){pb.setAttribute('role','button');pb.tabIndex=0;pb.setAttribute('aria-label',TF.L5('Shiko foton të zmadhuar','Bild gross ansehen','View the picture large'));pb.onclick=zoomView;pb.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoomView()}}}}
  {const mini=v.querySelector('#pvmini'),pv=v.querySelector('.studio .pv');if(mini&&pv&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{const e=es[0];mini.hidden=!(innerWidth<1000&&!e.isIntersecting&&e.boundingClientRect.top<0)},{threshold:0.02});io.observe(pv.querySelector('#pvbox')||pv);
    mini.onclick=()=>pv.scrollIntoView({behavior:'smooth',block:'start'})}}
  /* Auswahl öffnen: am Handy als Blatt von unten, am PC unter der Zeile */
  let layS=null;const mob=()=>innerWidth<1000;const shut=back=>{OPN='';v.querySelectorAll('.osh').forEach(o=>o.hidden=true);v.querySelectorAll('.orow').forEach(o=>{o.classList.remove('on');o.setAttribute('aria-expanded','false')});document.documentElement.classList.remove('osh-on');if(window.TF_oLay){const f=window.TF_oLay;window.TF_oLay=null;if(back!==true)f()}};
  const open=(k,quiet)=>{OPN=k;v.querySelectorAll('.osh').forEach(o=>o.hidden=o.dataset.osh!==k);v.querySelectorAll('.orow').forEach(o=>{const on=o.dataset.orow===k;o.classList.toggle('on',on);o.setAttribute('aria-expanded',on)});if(mob()){document.documentElement.classList.add('osh-on');if(!window.TF_oLay&&TF.layerOpen)window.TF_oLay=TF.layerOpen('osh',()=>{shut(true);return true});{const go=()=>{const pv=document.querySelector('.studio .pv');if(pv&&OPN===k){const h=document.querySelector('header.top');scrollTo({top:Math.max(0,pv.getBoundingClientRect().top+scrollY-(h?h.offsetHeight:0)-8),behavior:TF.RM||quiet?'auto':'smooth'})}};if(quiet)setTimeout(go,100);else go()}}else document.documentElement.classList.remove('osh-on')};
  v.querySelectorAll('[data-orow]').forEach(b=>b.onclick=()=>OPN===b.dataset.orow?shut():open(b.dataset.orow));v.querySelectorAll('[data-ocl]').forEach(b=>b.onclick=()=>shut());if(OPN)open(OPN,true);else document.documentElement.classList.remove('osh-on');
  v.querySelector('#pv_dl')?.addEventListener('click',e=>{const x=v.querySelector('#pv_dlx');x.hidden=!x.hidden;e.currentTarget.setAttribute('aria-expanded',!x.hidden);if(!x.hidden)setTimeout(()=>x.scrollIntoView({block:'nearest',behavior:TF.RM?'auto':'smooth'}),40)});
  const re=()=>{const sc=(v.querySelector('.osh:not([hidden]) .osh-b')||{}).scrollTop||0;setTimeout(()=>{const n=document.querySelector('.osh:not([hidden]) .osh-b');if(n)n.scrollTop=sc},0);save();const y=scrollY;TF.renderView(false);scrollTo(0,y)};
  v.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{const f=b.dataset.form,s=styOf(f),q=TM.filter(m=>m.f===f&&(!s||m.g===s));PG=0;setTm(q.find(m=>m.k===(O.last||{})[f])||q[0]);re();document.querySelector(`[data-form="${f}"]`)?.focus({preventScroll:true})});
  v.querySelectorAll('[data-sty]').forEach(b=>b.onclick=()=>{const k=b.dataset.sty,m=tmOf();O.sty=k;if(k&&m.g!==k){PG=0;setTm(TM.find(x=>x.f===m.f&&x.g===k))}re();document.querySelector(`[data-sty="${k}"]`)?.focus({preventScroll:true})});
  v.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{const k=b.dataset.tm;PG=0;setTm(TM.find(m=>m.k===k));re();document.querySelector(`[data-tm="${k}"]`)?.focus({preventScroll:true})});
  v.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{const k=b.dataset.col,m=tmOf();if(NEW[O.lay])O.pals={...(O.pals||{}),[O.lay]:k};else{O.tpl=k;O.cols={...(O.cols||{}),[m.k]:k}}re();document.querySelector(`[data-col="${k}"]`)?.focus({preventScroll:true})});
  v.querySelectorAll('[data-d3]').forEach(b=>b.onclick=()=>{O.d3=!!b.dataset.d3;v.querySelectorAll('[data-d3]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});save();preview()});
  v.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>{O.fmt=b.dataset.fmt;v.querySelectorAll('[data-fmt]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.st.split(':');O.scope=k;if(id)O.from=id;re()});
  stVis(v);
  v.querySelectorAll('[data-names]').forEach(b=>b.onclick=()=>{O.names=b.dataset.names;v.querySelectorAll('[data-names]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{O.photoPos=b.dataset.pp;v.querySelectorAll('[data-pp]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{O[c.dataset.ck]=c.checked;save();preview()});
  v.querySelector('#po_fam')?.addEventListener('change',e=>{O.fam=e.target.value;save();preview()});
  v.querySelector('#po_alive')?.addEventListener('change',e=>{O.alive=e.target.checked;save();preview()});
  v.querySelector('#po_col')?.addEventListener('change',e=>{O.colorBy=e.target.value;save();preview()});
  v.querySelector('#po_frompema')?.addEventListener('click',()=>{const SS=TF.S;Object.assign(O,{lay:'ring',ringTpl:SS.sunTpl||'sonnenrad',colorBy:SS.colorBy||'br',fam:SS.fam||'all',alive:!!SS.alive,spouses:SS.spouses!==false,depth:+SS.depth||0});
    if(SS.start&&P(SS.start)){O.scope='from';O.from=SS.start}else O.scope='all';save();re();TF.toast(TF.L5('U mor nga pema','Aus dem Baum übernommen','Taken from the tree','Repris de l\'arbre','Preso dall\'albero'))});
  v.querySelector('#po_depth').onchange=e=>{O.depth=+e.target.value;save();preview()};
  v.querySelector('#po_node').onchange=e=>{O.node=e.target.value;save();preview()};
  v.querySelector('#po_edge').onchange=e=>{O.edge=e.target.value;save();preview()};
  v.querySelector('#po_pick')?.addEventListener('click',()=>TF.pickPerson({title:t('po_start'),onPick:id=>{O.from=id;if(O.scope!=='line')O.scope='from';re()}}));
  const setHead=d=>{if(d==='full'){famShape='full';famHead=null}else{famShape='round';famHead=d}re()};
  v.querySelector('#po_ph').onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();fr.onload=async()=>{try{let img;try{img=await createImageBitmap(f)}catch(x){img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.width?ok(i):no(new Error('img'));i.onerror=()=>no(new Error('img'));i.src=fr.result})}const m=1600,sc=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);famPhoto=c.toDataURL('image/jpeg',0.88)}catch(x){TF.toast(TF.L5('Kjo foto nuk u hap. Provo një tjetër.','Dieses Foto ging nicht. Bitte nimm ein anderes.','This photo did not work. Please try another one.'),null,{err:1});return}famHead=null;try{const im2=new Image();im2.onload=()=>{famAR=im2.width/im2.height||1;famShape=famAR>1.15?'full':'round';if(O.photoPos==='none')O.photoPos='head';re();if(O.photoPos==='head'&&famShape==='round')setTimeout(()=>cropDlg(famPhoto,setHead),80)};im2.src=famPhoto}catch(x){re()}};fr.readAsDataURL(f)};
  v.querySelector('#po_crop')?.addEventListener('click',()=>{if(famPhoto)cropDlg(famPhoto,setHead)});
  v.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>exportAs(b.dataset.ex,b));
  if(!TF.S.dl)v.querySelectorAll('[data-ex]').forEach(b=>b.title=t('dlFail'));
  preview();
};
}

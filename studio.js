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
const LAY={
  crown:{sq:'Në kurorën e pemës',de:'In der Baumkrone'},
  h:{sq:'Degë anash',de:'Äste quer'}, v:{sq:'Degë poshtë',de:'Äste nach unten'}, u:{sq:'Pemë që rritet',de:'Baum wächst nach oben'},
  ring:{sq:'Rrethi (si te Pema)',de:'Kreis (wie im Baum)',en:'Circle (as in the tree)',fr:'Cercle (comme dans l\'arbre)',it:'Cerchio (come nell\'albero)'},
  fan:{sq:'Gjysmërreth',de:'Halbkreis'}, sun:{sq:'Rreth i plotë',de:'Ganzer Kreis'}, gens:{sq:'Brezat',de:'Generationen'}, list:{sq:'Listë',de:'Liste'}
};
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
const PRESETS=[
  {k:'ring',sq:'Rrethi A0',de:'Kreis A0',en:'Circle A0',fr:'Cercle A0',it:'Cerchio A0',o:{tpl:'minimal',lay:'ring',fmt:'a0p',names:'first'}},
  {k:'wall',sq:'Poster për mur',de:'Wandposter',o:{tpl:'pema',lay:'crown',fmt:'a2l',names:'first'}},
  {k:'wa',sq:'Për WhatsApp',de:'Für WhatsApp',o:{tpl:'pema',lay:'crown',fmt:'sq',names:'first'}},
  {k:'gold',sq:'Ar për kornizë',de:'Gold zum Einrahmen',o:{tpl:'filigran',lay:'crown',fmt:'a3l',names:'first'}},
  {k:'story',sq:'Story',de:'Story',o:{tpl:'filigran',lay:'crown',fmt:'st',names:'first'}},
  {k:'roots',sq:'Rrënjët & kurora',de:'Wurzeln & Krone',o:{tpl:'rrenjet',lay:'crown',fmt:'a3l',names:'first'}},
  {k:'aqua',sq:'Akuarel',de:'Aquarell',o:{tpl:'akuarel',lay:'crown',fmt:'a3l',names:'first'}},
  {k:'medal',sq:'Medaljon A3',de:'Medaillon A3',o:{tpl:'medaljoni',lay:'sun',fmt:'a3p',names:'first'}},
  {k:'xhub',sq:'Xhubleta A3',de:'Xhubleta A3',o:{tpl:'xhubleta',lay:'fan',fmt:'a3l',names:'first'}},
  {k:'old',sq:'Pergamenë A3',de:'Pergament A3',o:{tpl:'pergamena',lay:'gens',fmt:'a3p',names:'first'}},
  {k:'print',sq:'Listë për printim',de:'Liste zum Drucken',o:{tpl:'minimal',lay:'list',fmt:'a4p',names:'full'}},
  {k:'gens',sq:'Brezat A4',de:'Generationen A4',o:{tpl:'minimal',lay:'gens',fmt:'a4p',names:'first'}}
];
const L=(o)=>{if(o[TF.lang])return o[TF.lang];if(TF.lang==='sq')return o.sq;const x=window.TF_DE2&&window.TF_DE2[o.de];const i={en:0,fr:1,it:2}[TF.lang];return x&&i!=null?x[i]:o.de};
const O=Object.assign({ringTpl:'sonnenrad',colorBy:'br',fam:'all',alive:false,spouses:true,tpl:'pema',lay:'crown',fmt:'a2l',names:'first',years:true,nick:false,unnamed:true,vert:true,photos:false,scope:'all',from:'',depth:0,
  showDate:true,photoPos:'head',edge:'auto',node:'box'},TF.LS.get('poster',{}));
/* Titel, Untertitel und Fusszeile sind für alle gleich und richten sich nach der Auswahl; frühere eigene Texte gelten nicht mehr */
delete O.title;delete O.sub;delete O.foot;
const famOfTitle=p=>{const L5=TF.L5,hid=p.hid&&TF.kidOfLbl,full=hid?TF.kidOfLbl(p.id):[p.n,p.ln].filter(Boolean).join(' '),ge=hid?full:p.ln?p.n+' '+TF.genit(p.ln):TF.sqGen(p.n,p.g);const v=/^[aeiouyàâéèêîôûh]/i.test(full);
  return L5(`Trungu i Familjes së ${ge}`,`Stammbaum der Familie von ${full}`,`The Family Tree of ${full}`,`Arbre de la famille ${v?'d’':'de '}${full}`,`Albero della famiglia di ${full}`)};
const MADEBY=()=>TF.L5('Përgatitur nga JS','Erstellt von JS','Prepared by JS','Préparé par JS','Preparato da JS');
if(!TPL[O.tpl]){O.tpl='pema';O.lay='crown'}if(!LAY[O.lay])O.lay=TPL[O.tpl].lay;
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
  const fm=O.fam&&O.fam!=='all'?TF.norm(O.fam).slice(0,6):'';
  if(fm||O.alive){const eff=id=>{let p=P(id),n=0;while(p&&n<40){if(p.ln)return p.ln;p=P(p.p);n++}return ''};const ok=id=>(!fm||TF.norm(eff(id)).startsWith(fm))&&(!O.alive||TF.alive(P(id)));
    const keep=new Set();const rec=id=>{let k=ok(id);for(const c of kidsOf(id))if(set.has(c)&&rec(c))k=true;if(k)keep.add(id);return k};
    const co0=root!=='*'&&TF.coGroup&&!TF.epOf(root)?TF.coGroup(root).filter(x=>x!==root&&P(x)):[];(root==='*'?d.roots:[root,...co0]).forEach(r=>{if(set.has(r))rec(r)});for(const id of [...set])if(!keep.has(id))set.delete(id);if(root!=='*'){set.add(root);co0.forEach(x=>set.add(x))}}
  return {set,root};
}
const labelNoSp=p=>{const k=O.spouses;O.spouses=false;const n=label(p);O.spouses=k;return n};
/* zu lang: zuerst den Ehepartner weglassen, nie einen Namen mitten im Wort kürzen, wenn es sich vermeiden lässt */
const fitLab=(full,short,max)=>full.length<=max?full:short.length<=max?short:short.slice(0,max-1)+'…';
const label=p=>{let n=O.names==='full'?TF.fullName(p):p.n;if(O.alive&&O.lay!=='list'&&!TF.alive(p)&&!O.years){const y=TF.years(p);if(y)n+=' ('+y+')'}if(O.nick&&p.nk)n+=' «'+p.nk+'»';if(O.spouses){const sp=O.names==='full'?TF.spouseShort(p):TF.spouseFirst(p);if(sp)n+=' & '+sp}return n};
const yearsOf=p=>O.years?TF.years(p):'';

/* ---------- Bilder und Schriften für den Export einbetten ---------- */
let EMB=false;const ARTD={};let FONTCSS='';
const artHref=k=>{if(!k||!ART[k])return '';return EMB&&ARTD[k]?ARTD[k]:ART[k].src};
/* Bild laden: bei Aussetzern bis zu dreimal; was wegen des Netzes fehlt, wird gezählt (TF_miss) */
const toData=async url=>{let r=null;for(let i=0;i<3;i++){try{r=await fetch(url);if(r.ok||r.status<500)break}catch(e){r=null}await new Promise(ok=>setTimeout(ok,400*(i+1)))}
  if(!r||r.status>=500){window.TF_miss=(window.TF_miss||0)+1;throw new Error(url)}if(!r.ok)throw new Error(url);const b=await r.blob();return await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})};
const FONTS=[['Cormorant Garamond',600,'normal','fonts/cormorant-garamond-latin-600-normal.woff2'],['Cormorant Garamond',700,'normal','fonts/cormorant-garamond-latin-700-normal.woff2'],['Cormorant Garamond',600,'italic','fonts/cormorant-garamond-latin-500-italic.woff2'],['Cormorant Garamond',700,'italic','fonts/cormorant-garamond-latin-500-italic.woff2'],['Inter',400,'normal','fonts/inter-latin-400-normal.woff2'],['Inter',600,'normal','fonts/inter-latin-600-normal.woff2'],['Inter',700,'normal','fonts/inter-latin-600-normal.woff2']];
async function prepEmbed(){const T=TPL[O.tpl]||TPL.pema;const need=[T.art].filter(Boolean);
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
  if(T.frame==='soft'){const a=m*0.5;return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" rx="${m*0.3}" fill="none" stroke="${T.stroke}" stroke-width="${u*0.002}"/>`+midOrn(W/2,a,m*0.004,T.acc,u*0.0016)}
  if(T.frame==='hair'){const a=m*0.55;return `<rect x="${a}" y="${a}" width="${W-2*a}" height="${H-2*a}" fill="none" stroke="${g}" stroke-width="${u*0.0009}"/><path d="M${W/2} ${a-u*0.008}l${u*0.008} ${u*0.008}-${u*0.008} ${u*0.008}-${u*0.008}-${u*0.008}z" fill="${c}"/>`}
  return '';
}
function contentSVG(C,T,photos){
  if(C.kind==='ring')return C.raw;
  let o='';const nodeInk=T.nodeInk||T.ink;
  if(C.kind==='tidy'){
    o+=`<g fill="none" stroke="${T.line}" stroke-width="3">`+C.edges.map(d=>`<path d="${d}"/>`).join('')+`</g>`;
    for(const n of C.nodes){const p=P(n.id);const bi=D().br.get(n.id);const bc=T.br[(bi==null?0:bi)%T.br.length];const y=yearsOf(p);const nm=label(p);
      const ph=O.photos&&p.ph&&photos[p.ph];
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
  for(const id of set){const p=P(id);if(!p.ph||out[p.ph])continue;try{const r=await window.TF_phLoad(p.ph);const b=await r.blob();out[p.ph]=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(b)})}catch(e){}}
  return out}
function build(photos={},page=0){FANCAP=null;let pages=1,paged=false;
  const T0=TPL[O.tpl]||TPL.pema;const T={cline:T0.line,pill:T0.node,pillInk:T0.nodeInk||T0.ink,pillLine:T0.stroke,halo:T0.bg,rad:T0.ink,...T0};const F=FMT[O.fmt]||FMT.a3l;const {set,root}=scopeSet();
  const d=D();const roots=root==='*'?d.roots.filter(r=>set.has(r)):[root,...coIn(root,set)];
  const ratio=F.w?F.w/F.h:1.4;
  /* «Meine Linie» und sehr kleine Äste: ganzer Kreis mit grossen Namen; die gewählte Ansicht bleibt gemerkt */
  const LY=O.lay==='ring'&&(O.scope==='line'||set.size<=12)?'sun':O.lay;if(LY!==O.lay&&Array.isArray(T.br))T.br=['#8A1C2B',...T.br.filter(c=>c.toUpperCase()!=='#8A1C2B')];
  let ringIds=null,elders=[];
  let C;if(LY==='ring'){const rr=(O.scope==='from'||O.scope==='line')&&P(O.from||S.me)?(O.from||S.me):'';const R=TF.sunExport({root:rr,depth:rr||!O.depth?O.depth:Math.max(2,O.depth-ringOff()),tpl:O.ringTpl,colorBy:O.colorBy,fam:O.fam,alive:O.alive,spouses:O.spouses});
    const fss=[...R.svg.matchAll(/font-size:([\d.]+)px/g)].map(m=>+m[1]).filter(x=>x>0);
    ringIds=R.ids||[];if(!rr&&R.root){const up=TF.chain(R.root).slice(1).reverse();if(up.length){const top=up[0];const co=TF.coGroup?TF.coGroup(top).filter(x=>x!==top&&P(x)):[];elders=[top,...co,...up.slice(1)];const nm=x=>(P(x)||{}).n||'';
      const line=[[top,...co].map(nm).join(' · '),...up.slice(1).map(nm),nm(R.root)].join(' → ');var eldTxt=line}}
    C={kind:'ring',w:R.vb[2],h:R.vb[3]+(elders.length?70:0),fs:fss.length?Math.min(...fss):6,raw:`<g transform="translate(${-R.vb[0]} ${-R.vb[1]})">${R.svg}</g>`+(elders.length?`<text x="${R.vb[2]/2}" y="${R.vb[3]+46}" text-anchor="middle" font-size="26" font-weight="700" fill="${T.ink||R.ink||'#2A1A12'}">${TF.esc(eldTxt)}</text>`:'')}}
  else if(LY==='crown')C=crown(set,root,T,ART[T.art]||ART.oak);else if(LY==='h'||LY==='v'||LY==='u')C=tidy(LY,set,roots,T);else if(LY==='fan')C=fan(set,root,T,false);else if(LY==='sun')C=fan(set,root,T,true);else if(LY==='gens')C=gens(set,T,F);else C=listL(set,root,T,ratio);
  if(O.bare){const bw=Math.round(C.w),bh=Math.round(C.h);let sv=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}" font-family='${T.font}'>`;if(EMB&&FONTCSS)sv+=`<defs><style>${FONTCSS}</style></defs>`;
    sv+=`<rect width="${bw}" height="${bh}" fill="${T.bg}"/>${contentSVG(C,T,photos)}</svg>`;return {svg:sv,W:bw,H:bh,s:1,pt:(C.fs||26)*0.75,n:set.size}}
  let W=F.w,H=F.h;
  const fam=TF.S.meta.title||'';const fl=(TF.S.meta.fams&&TF.S.meta.fams.length?TF.S.meta.fams:[]);const fj=fl.length>1?fl.slice(0,-1).join(', ')+' '+TF.t('w_and')+' '+fl[fl.length-1]:fl[0];const sp=(O.scope==='from'||O.scope==='line')&&P(O.from)?P(O.from):null;const title=sp?famOfTitle(sp):O.fam&&O.fam!=='all'?TF.L5('Trungu i Familjes {0}','Stammbaum der Familie {0}','The {0} Family Tree','Arbre de la famille {0}','Albero della famiglia {0}').replace('{0}',O.fam):TF.L5('Trungu i Familjeve {0}','Stammbaum der Familien {0}','The {0} Family Tree','Arbre des familles {0}','Albero delle famiglie {0}').replace('{0}',fj);
  const fm=O.fam&&O.fam!=='all'?TF.norm(O.fam).slice(0,6):'';const eff=id=>{let p=P(id),k=0;while(p&&k<40){if(p.ln)return p.ln;p=P(p.p);k++}return ''};const okF=id=>(!fm||TF.norm(eff(id)).startsWith(fm))&&(!O.alive||TF.alive(P(id)));
  const drawn=ringIds?[...new Set([...ringIds,...elders])]:[...set];const counted=drawn.filter(id=>P(id)&&okF(id));
  const n=counted.length;const genCount=new Set(counted.map(id=>d.gen.get(id))).size;
  /* nur eine Familie oder nur Lebende: sagen, welche Generationen es sind, denn im Bild stehen auch die Vorfahren */const ROMN=x=>[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((a,[v,r])=>{while(x>=v){a+=r;x-=v}return a},'');
  const gRng=(()=>{if(!fm&&!O.alive||!counted.length||FANCAP&&FANCAP.hidden)return '';const g0=Math.min(...drawn.map(id=>d.gen.get(id)||99)),gs=counted.map(id=>(d.gen.get(id)||g0)-g0+1),a=Math.min(...gs),b=Math.max(...gs);return a===b?TF.L5('Brezi ','Generation ','Generation ','Génération ','Generazione ')+ROMN(a):TF.L5('Brezat ','Generationen ','Generations ','Générations ','Generazioni ')+ROMN(a)+'–'+ROMN(b)})();
  const sub=`${sp&&O.scope==='line'?TF.L5('Linja familjare: ','Familienlinie: ','Family line: ','Lignée familiale : ','Linea familiare: ')+TF.fullName(sp)+' · ':TF.S.meta.village?(fam?fam+' · ':'')+TF.L5('Fshati ','Dorf ','Village of ','Village de ','Villaggio di ')+TF.S.meta.village+' · ':''}${FANCAP&&FANCAP.hidden&&n>FANCAP.hidden?(n-FANCAP.hidden)+TF.L5(' nga ',' von ',' of '):''}${TF.t('n_people',n).replace(/^(\d+) /,n+' ')} · ${FANCAP&&FANCAP.hidden&&n>FANCAP.hidden&&FANCAP.cap<genCount?FANCAP.cap+TF.L5(' nga ',' von ',' of '):''}${gRng||`${genCount} ${genCount===1?TF.L5('brez','Generation','generation','génération','generazione'):TF.L5('breza','Generationen','generations','générations','generazioni')}`}`;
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
  if(T.paper)svg+=`<defs><filter id="ppr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(0.6*2480/Math.min(W,H)).toFixed(3)}" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .28  0 0 0 0 .12  0 0 0 .16 0"/></filter><radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset="60%" stop-color="#5A3A1A" stop-opacity="0"/><stop offset="100%" stop-color="#5A3A1A" stop-opacity=".28"/></radialGradient></defs><rect width="${W}" height="${H}" filter="url(#ppr)"/><rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  if(famPhoto&&O.photoPos==='bg')svg+=`<image href="${famPhoto}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity="0.14"/>`;
  C.bgPh=C.kind==='crown'&&famPhoto&&O.photoPos==='bg'?{h:famPhoto,x:-ox/s,y:-oy/s,w:W/s,hh:H/s}:null;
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
  if(foot2){const fF=fitLines(foot2,W-2*side,Math.round(tsz*0.3),{family:SANS,weight:400,one:true});svg+=`<text x="${W/2}" y="${H-m*1.1}" text-anchor="middle" font-size="${fF.size}" fill="${T.muted}" font-family='${SANS}'>${esc(fF.lines[0]||'')}</text>`}
  svg+='</svg>';
  const ptMin=(C.fs||26)*s*(F.mm?F.mm[0]/W*72/25.4:0.75);
  return {svg,W,H,s,pt:ptMin,n,pages,paged,title,sub,foot};
}

/* ---------- Export ---------- */
async function raster(page=0){const ph=await blobPhotos();await prepEmbed();EMB=true;let b;try{b=build(ph,page)}finally{EMB=false}const img=new Image();let url=URL.createObjectURL(new Blob([b.svg],{type:'image/svg+xml'}));
  const load=u=>new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(new Error('svg'));img.src=u});
  try{await load(url)}catch(e){/* manche Handys laden das Bild mit eingebetteten Schriften nicht: ohne Schriften nochmals */URL.revokeObjectURL(url);b=build(ph,page);url=URL.createObjectURL(new Blob([b.svg],{type:'image/svg+xml'}));await load(url)}
  const draw=max=>{const sc=Math.min(1,Math.sqrt(max/(b.W*b.H)));const c=document.createElement('canvas');c.width=Math.round(b.W*sc);c.height=Math.round(b.H*sc);const x=c.getContext('2d');if(!x)return null;x.fillStyle=(TPL[O.tpl]||TPL.pema).bg;x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    /* leeres Bild? (Gerät zu schwach): Mitte prüfen */try{const d=x.getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data;if(d[3]===0)return null}catch(e){}return c};
  let c=rasterMax()>16e6?draw(rasterMax()):null;if(!c)c=draw(16e6);if(!c)c=draw(8e6);if(!c)c=draw(4e6);URL.revokeObjectURL(url);if(!c)throw new Error('canvas');
  return {canvas:c,b}}
const rasterMax=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?16e6:4e7;
let jsPDFp=null;
function loadJsPDF(){if(window.jspdf)return Promise.resolve(window.jspdf);if(jsPDFp)return jsPDFp;
  jsPDFp=new Promise((ok,no)=>{const s=document.createElement('script');s.src=(window.TF_AS||(x=>x))('vendor/jspdf.umd.min.js');s.onload=()=>window.jspdf?ok(window.jspdf):no(new Error('jspdf'));s.onerror=()=>{jsPDFp=null;no(new Error('jspdf'))};document.head.appendChild(s)});return jsPDFp}
window.TF_loadJsPDF=loadJsPDF;
const fname=ext=>{const fam=(TF.S.meta.title||'Familja').replace(/[^\p{L}\p{N} _.-]/gu,'').trim();const who=(O.scope==='from'||O.scope==='line')&&P(O.from)?(O.scope==='line'?' - '+t('po_line'):' - '+TF.L5('Nga','Ab','From')+' '+P(O.from).n):'';return `Trungu Familjar - ${fam}${who} - ${L(FMT[O.fmt]||FMT.a3l).replace(/\s*\(.*?\)/g,'')} - ${L(TPL[O.tpl])} - ${L(LAY[O.lay])}.${ext}`.replace(/&/g,TF.L5('dhe','und','and')).replace(/[^\p{L}\p{N} _.-]/gu,'')};
async function exportAs(kind,btn){if(TF.shareChoice&&TF.askShare&&TF.askShare()&&!exportAs.go){TF.shareChoice(()=>{exportAs.go='share';exportAs(kind,btn).finally(()=>{exportAs.go=''})},()=>{exportAs.go='priv';exportAs(kind,btn).finally(()=>{exportAs.go=''})});return}
  const mode=exportAs.go||'';const fname0=fname;const fnameX=ext=>mode==='priv'?TF.privName(fname0(ext)):fname0(ext);const run=async()=>{
  const old=btn.innerHTML;btn.disabled=true;btn.textContent=t('po_wait');
  try{
    if(kind==='svg'){const ph=await blobPhotos();await prepEmbed();EMB=true;let sv;try{sv=build(ph,PG).svg}finally{EMB=false}await TF.saveFile(fnameX('svg'),sv)}
    else if(kind==='png'||kind==='jpg'){const {canvas}=await raster(PG);const ty=kind==='png'?'image/png':'image/jpeg';let blob=await new Promise(r=>canvas.toBlob(r,ty,0.92));if(!blob){const d=canvas.toDataURL(ty,0.92);if(d.length>30)blob=await (await fetch(d)).blob()}if(!blob)throw new Error('blob');await TF.saveFile(fnameX(kind),blob)}
    else if(kind==='pdf'){const [{canvas,b},lib]=await Promise.all([raster(0),loadJsPDF()]);const F=FMT[O.fmt];const mm=F.mm||[b.W/300*25.4,b.H/300*25.4];
      const doc=new lib.jsPDF({orientation:mm[0]>mm[1]?'l':'p',unit:'mm',format:[mm[0],mm[1]]});doc.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,mm[0],mm[1]);
      for(let k=1;k<(b.pages||1);k++){btn.textContent=t('po_wait')+' '+(k+1)+'/'+b.pages;const r2=await raster(k);doc.addPage([mm[0],mm[1]],mm[0]>mm[1]?'l':'p');doc.addImage(r2.canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,mm[0],mm[1])}
      await TF.saveFile(fnameX('pdf'),doc.output('blob'))}
    else if(kind==='pdfp'){/* für die Druckerei: rundum 3 mm mehr Hintergrund (Randpixel gestreckt), Schnitt im PDF als TrimBox */
      const [r0,lib]=await Promise.all([raster(0),loadJsPDF()]);const b=r0.b,F=FMT[O.fmt];const mm=F.mm||[b.W/300*25.4,b.H/300*25.4];const pw=mm[0]+6,ph=mm[1]+6,k=72/25.4;const doc=new lib.jsPDF({orientation:pw>ph?'l':'p',unit:'mm',format:[pw,ph]});
      for(let q=0;q<(b.pages||1);q++){if(q){btn.textContent=t('po_wait')+' '+(q+1)+'/'+b.pages;doc.addPage([pw,ph],pw>ph?'l':'p')}const canvas=q?(await raster(q)).canvas:r0.canvas;const W=canvas.width,H=canvas.height;
      const px=Math.round(3*W/mm[0]),py=Math.round(3*H/mm[1]);const c2=document.createElement('canvas');c2.width=W+2*px;c2.height=H+2*py;const g=c2.getContext('2d');
      g.drawImage(canvas,px,py);g.drawImage(canvas,0,0,W,1,px,0,W,py);g.drawImage(canvas,0,H-1,W,1,px,H+py,W,py);g.drawImage(canvas,0,0,1,H,0,py,px,H);g.drawImage(canvas,W-1,0,1,H,W+px,py,px,H);
      g.drawImage(canvas,0,0,1,1,0,0,px,py);g.drawImage(canvas,W-1,0,1,1,W+px,0,px,py);g.drawImage(canvas,0,H-1,1,1,0,H+py,px,py);g.drawImage(canvas,W-1,H-1,1,1,W+px,H+py,px,py);
      doc.addImage(c2.toDataURL('image/jpeg',0.92),'JPEG',0,0,pw,ph);
      const pc=doc.internal.getCurrentPageInfo().pageContext;pc.trimBox={bottomLeftX:3*k,bottomLeftY:3*k,topRightX:(pw-3)*k,topRightY:(ph-3)*k};pc.bleedBox={bottomLeftX:0,bottomLeftY:0,topRightX:pw*k,topRightY:ph*k}}
      await TF.saveFile(fnameX('pdf').replace(/\.pdf$/i,' - '+TF.L5('shtypshkronja','Druckerei','print shop')+'.pdf'),doc.output('blob'))}
    TF.confetti();
  }catch(e){console.error('export',e);TF.toast(t('dlFail')+(e&&e.message?' ('+String(e.message).slice(0,24)+')':''))}
  btn.disabled=false;btn.innerHTML=old};
  return mode==='share'&&TF.withShare?TF.withShare(run):run()}
/* Bild gross ansehen: ganzer Bildschirm, zwei Finger, Rad, Doppeltipp */
function zoomView(){const src=document.querySelector('#pvbox svg');if(!src||document.querySelector('.zview'))return;const vb=(src.getAttribute('viewBox')||'0 0 4 3').split(/[ ,]+/).map(Number),AR=vb[2]/vb[3];
  const el=document.createElement('div');el.className='zview';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',TF.L5('Fotoja e pemës','Familienbild','Family picture'));
  el.innerHTML=`<div class="zv-in">${src.outerHTML.replace(/\bid="([^"]+)"/g,'id="zv_$1"').replace(/url\(#([^)]+)\)/g,'url(#zv_$1)').replace(/href="#([^"]+)"/g,'href="#zv_$1"')}</div><div class="zv-t">${esc(TF.L5('Zmadho me dy gishta dhe tërhiqe.','Mit zwei Fingern vergrössern und schieben.','Zoom with two fingers and drag.'))}</div><button type="button" class="zv-b zv-x" aria-label="${esc(TF.t('close'))}">✕</button><button type="button" class="zv-b zv-p" aria-label="${esc(TF.t('zin'))}">+</button><button type="button" class="zv-b zv-m" aria-label="${esc(TF.t('zout'))}">−</button>`;
  document.body.appendChild(el);const inn=el.firstChild;let bw=0,bh=0,k=1,x=0,y=0,raf=0,tm=0;const vw=()=>el.clientWidth,vh=()=>el.clientHeight;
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
const sw=(k,T)=>`<button class="tpl2${O.tpl===k?' on':''}" data-tpl="${k}"><span class="th" style="background:${T.art?`url(${ART[T.art].th}) center/cover no-repeat,`:''}${T.bg}">${T.art?'':`<b style="color:${T.ink};font-family:${T.tfont.replace(/"/g,"'")}${T.caps?';letter-spacing:.08em':''}">${T.caps?'AA':'Aa'}</b><i style="background:${T.acc}"></i><i style="background:${T.br[1]}"></i>`}</span><span class="tn">${esc(L(T))}</span><small>${esc(L(T.d))}</small></button>`;
const layIco={crown:'<path d="M12 21v-7"/><path d="M12 14c-4 0-7-2.5-7-6a7 7 0 0 1 14 0c0 3.5-3 6-7 6z"/><path d="M9 21h6"/><circle cx="9" cy="8" r="1"/><circle cx="15" cy="8" r="1"/><circle cx="12" cy="5.5" r="1"/>',h:'<path d="M3 12h4M7 6v12M7 6h4M7 12h4M7 18h4"/><rect x="11" y="4" width="10" height="4" rx="1"/><rect x="11" y="10" width="10" height="4" rx="1"/><rect x="11" y="16" width="10" height="4" rx="1"/>',
  v:'<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M12 7v4M5 11h14M5 11v3M12 11v3M19 11v3"/><rect x="3" y="14" width="4" height="7" rx="1"/><rect x="10" y="14" width="4" height="7" rx="1"/><rect x="17" y="14" width="4" height="7" rx="1"/>',
  u:'<rect x="8" y="17" width="8" height="4" rx="1"/><path d="M12 17v-4M5 13h14M5 13v-3M12 13v-3M19 13v-3"/><rect x="3" y="3" width="4" height="7" rx="1"/><rect x="10" y="3" width="4" height="7" rx="1"/><rect x="17" y="3" width="4" height="7" rx="1"/>',
  fan:'<path d="M3 18a9 9 0 0 1 18 0"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 9v4M6 12l2.5 2.5M18 12l-2.5 2.5"/><path d="M3 18h18"/>',
  sun:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
  ring:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M4.2 7.5l5.2 3M14.6 13.5l5.2 3M4.2 16.5l5.2-3M14.6 10.5l5.2-3"/>',
  gens:'<path d="M3 5h18M3 10h12M3 15h16M3 20h9"/>',list:'<path d="M4 5h16M8 10h12M8 15h12M12 20h8"/>'};
/* «einfach einstellen»: fünf Zeilen mit dem gewählten Wert, ein Tipp öffnet die Auswahl */
let OPN='';
/* wie viele Generationen die Auswahl hat; mehr zu wählen bringt nichts */
/* Generationen über der Mitte des Kreises zählen mit */
const ringOff=()=>{const d=D();if(O.lay!=='ring'||['from','line'].includes(O.scope))return 0;try{SUNR=SUNR&&P(SUNR)?SUNR:TF.sunExport({root:'',depth:2}).root}catch(e){}const g=id=>d.gen.get(id)||1;return SUNR?Math.max(0,g(SUNR)-g(d.root)):0};
let SUNR='';const scGen=()=>{const d=D(),g=id=>d.gen.get(id)||1;if(O.scope==='from'&&O.from&&P(O.from)||O.scope==='line'&&P(O.from||S.me)){const r=O.scope==='from'?O.from:O.from||S.me;return Math.max(g(r),...TF.descOf(r).map(g))-g(O.scope==='line'?TF.chain(r).slice(-1)[0]:r)+1}
  const all=Math.max(1,...d.gen.values());if(O.scope==='village')return all;return all-g(d.root)+1};
const depN=()=>{const m=scGen(),o=ringOff();return [0,...Array.from({length:Math.max(0,m-2)},(_,i)=>i+2).filter(x=>x>=o+2)]};
const rowVal=k=>k==='who'?((O.scope==='from'||O.scope==='line')&&P(O.from)?(O.scope==='line'?t('po_line')+' · ':'')+P(O.from).n:O.scope==='village'?t('po_village'):t('po_whole'))+(O.fam&&O.fam!=='all'?' · '+O.fam:'')+(O.alive?' · '+t('f_alive'):'')+(O.depth&&O.depth<scGen()?' · '+t('t_depth',O.depth):''):k==='style'?L(TPL[O.tpl]).split(' (')[0]:k==='view'?L(LAY[O.lay]):k==='size'?L(FMT[O.fmt]||FMT.a3l):t(O.names==='full'?'po_full':'po_first')+(famPhoto&&O.photoPos!=='none'?' · '+t('po_photo'):'');
const ROWS=()=>[['who','anetaret',TF.L5('Personat','Personen','People')],['style','posteri',t('po_style')],['view','pema',t('po_layout')],['size','zin',TF.L5('Madhësia','Grösse','Size')],['text','edit',TF.L5('Emrat, tekstet, fotoja','Namen, Texte, Foto','Names, texts, photo')]];
const rowsPaint=()=>document.querySelectorAll('[data-orv]').forEach(e=>{e.textContent=rowVal(e.dataset.orv)});
function ctl(){
  const fam=D().roots.length>1;const orow=k=>{const r=ROWS().find(x=>x[0]===k);return `<button type="button" class="orow${OPN===k?' on':''}" data-orow="${k}" aria-expanded="${OPN===k}">${ico(r[1])}<span>${esc(r[2])}</span><b data-orv="${k}">${esc(rowVal(k))}</b><i aria-hidden="true">›</i></button>`};
  return `<div class="ph"><div><h1>${esc(t('po_title'))}</h1><p class="muted" style="margin-top:8px;max-width:64ch">${esc(window.TF_dlMode==='none'?TF.L5('Provo stilin, pamjen dhe formatin. Shkarkimi është vetëm për anëtarët e familjes.','Probier Stil, Ansicht und Format aus. Herunterladen können Mitglieder der Familie.','Try style, view and format. Family members can download it.'):window.TF_can&&!window.TF_can('dl_posteri')?TF.L5('Provo stilin, pamjen dhe formatin. Shkarkimi është i fikur për momentin.','Probier Stil, Ansicht und Format aus. Herunterladen ist im Moment ausgeschaltet.','Try style, view and format. Downloading is turned off at the moment.'):t('po_text'))}</p>${window.TF_dlMode==='none'&&window.TF_logout&&!document.documentElement.dataset.demo&&!window.TF_OFFLINE?`<button type="button" class="btn line sm" data-relog2 style="margin-top:10px">${esc(TF.L5('Hyr sërish','Neu anmelden','Sign in again'))}</button>`:''}</div></div>
  <div class="studio">
    <button type="button" id="pvmini" class="pvmini" hidden aria-label="${esc(TF.L5('Shiko foton të zmadhuar','Bild gross ansehen','View the picture large','Voir l’image en grand','Vedi l’immagine in grande'))}"></button>
    <div class="pv card"><div id="pvbox"></div><button type="button" class="btn line sm pvzoom" onclick="TF_zoomView()">${ico('zin')}${esc(TF.L5('Shiko të madhe','Gross ansehen','View large','Voir en grand','Vedi in grande'))}</button><div class="pvinfo"><span id="pvinfo"></span></div>
      <div class="dl"${window.TF_dlMode==='none'||window.TF_can&&!window.TF_can('dl_posteri')?' hidden':''}><button type="button" class="btn" id="pv_dl" aria-expanded="false">${ico('download')}${esc(TF.L5('Shkarko','Herunterladen','Download'))}</button></div>
      <div class="dlx" id="pv_dlx" hidden><p class="dlx-r"><span class="pvread" id="pvread" hidden></span><button class="btn line sm" id="pvbig" hidden>${ico('zin')}${esc(TF.L5('Format më i madh','Grösseres Format','Larger format','Format plus grand','Formato più grande'))}</button></p>
        ${[['pdf','PDF',TF.L5('Për të printuar','Zum Drucken','For printing')],['jpg','JPG',TF.L5('Për WhatsApp','Für WhatsApp','For WhatsApp')],['png','PNG',TF.L5('Cilësia më e mirë','Beste Qualität','Best quality')],['pdfp',TF.L5('PDF për shtypshkronjën','PDF für die Druckerei','PDF for the print shop'),TF.L5('Me 3 mm skaj për prerje','Mit 3 mm Rand zum Schneiden','With 3 mm bleed for trimming')],['svg','SVG',TF.L5('Për programe vizatimi','Für Zeichenprogramme','For drawing programs')]].map(([k,l,s])=>`<button type="button" class="dlb" data-ex="${k}">${ico('download')}<span><b data-exl>${esc(l)}</b><small>${esc(s)}</small></span></button>`).join('')}</div></div>
    <div class="ctl olist">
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
      ${orow('style')}<div class="osh" data-osh="style"${OPN==='style'?'':' hidden'}><div class="osh-h"><b>${esc(ROWS().find(r=>r[0]==='style')[2])}</b><button type="button" class="btn sm" data-ocl>${esc(TF.L5('Gati','Fertig','Done'))}</button></div><div class="osh-b">
      <div class="scroll prs">${PRESETS.map(p=>`<button class="chip" data-pre="${p.k}" aria-pressed="false">${esc(L(p))}</button>`).join('')}</div>
      <section><h4>${esc(t('po_style'))}</h4><div class="tpls2">${Object.entries(TPL).map(([k,T])=>sw(k,T)).join('')}</div></section>
      </div></div>
      ${orow('view')}<div class="osh" data-osh="view"${OPN==='view'?'':' hidden'}><div class="osh-h"><b>${esc(ROWS().find(r=>r[0]==='view')[2])}</b><button type="button" class="btn sm" data-ocl>${esc(TF.L5('Gati','Fertig','Done'))}</button></div><div class="osh-b">
      <section><h4>${esc(t('po_layout'))}</h4><div class="lays">${Object.entries(LAY).map(([k,v])=>`<button class="lay${O.lay===k?' on':''}" data-lay="${k}"><svg class="ico" viewBox="0 0 24 24">${layIco[k]}</svg><span>${esc(L(v))}</span></button>`).join('')}</div></section>
      ${O.lay==='ring'?`<section class="ringsec"><h4>${esc(TF.L5('Rrethi','Kreis','Circle','Cercle','Cerchio'))}</h4><span class="muted" style="font-size:13.5px">${esc(t('f_tpl'))}</span>
        <div class="seg wrap" style="margin:6px 0 12px">${TF.SUNT.map(k=>`<button data-rt="${k}" class="${(O.ringTpl||'sonnenrad')===k?'on':''}" aria-pressed="${(O.ringTpl||'sonnenrad')===k}">${esc(t('st_'+k))}</button>`).join('')}</div>
        <label class="f"><span>${esc(t('f_col'))}</span><select id="po_col">${[['br',t('f_colBr')],['gen',t('f_colGen')]].map(([k,l])=>`<option value="${k}"${(O.colorBy||'br')===k?' selected':''}>${esc(l)}</option>`).join('')}</select></label></section>`:''}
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
      <section><h4>${esc(t('po_photo'))}</h4><p class="muted" style="font-size:14px;margin-bottom:10px">${esc(t('po_photoT'))}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><label class="btn line sm" style="cursor:pointer">${ico('camera')}${esc(famPhoto?t('po_photo2'):t('po_photo1'))}<input type="file" accept="image/*" id="po_ph" hidden></label>
        ${famPhoto&&O.photoPos==='head'?`<button class="btn line sm" id="po_crop">${ico('camera')}${esc(TF.L5('Pjesa e fotos','Ausschnitt','Crop','Cadrage','Ritaglio'))}</button>`:''}${famPhoto?`<div class="seg">${[['head','po_head'],['bg','po_bg'],['none','po_none']].map(([k,l])=>`<button data-pp="${k}" class="${O.photoPos===k?'on':''}">${esc(t(l))}</button>`).join('')}</div>`:''}</div></section>
      </div></div>
    </div>
  </div>`;
}
let pvT=0;const BIG={a4p:'a3p',a3p:'a2p',a4l:'a3l',a3l:'a2l',a2p:'a1p',a1p:'a0p',a2l:'a1l',a1l:'a0l'};
const SWV={crown:['spouses','nick','unnamed'],fan:['spouses','nick','unnamed'],sun:['spouses','nick','unnamed'],ring:['spouses'],gens:['spouses','years','nick'],list:['spouses','years','nick'],h:['spouses','years','nick','unnamed','photos','node','edge'],v:['spouses','years','nick','unnamed','vert','node','edge'],u:['spouses','years','nick','unnamed','vert','node','edge']};
function stVis(v){v=v||document;const ok=new Set([...(SWV[O.lay]||SWV.crown),'showDate']);v.querySelectorAll('[data-ck]').forEach(c=>{const l=c.closest('label');if(l)l.hidden=!ok.has(c.dataset.ck)});
  const nd=v.querySelector('#po_node'),ed=v.querySelector('#po_edge');if(nd)nd.closest('label').hidden=!ok.has('node');if(ed)ed.closest('label').hidden=!ok.has('edge');
  const nm=v.querySelector('[data-names]');if(nm)nm.closest('.seg').hidden=O.lay==='ring'}
/* gewählte Vorlage rot zeigen und in der Reihe sichtbar halten (nur seitlich schieben) */
function markPre(){let on=null;document.querySelectorAll('[data-pre]').forEach(b=>{const p=PRESETS.find(x=>x.k===b.dataset.pre);const ok=!!p&&!on&&Object.keys(p.o).every(k=>O[k]===p.o[k]);b.classList.toggle('on',ok);b.setAttribute('aria-pressed',ok);if(ok)on=b});
  if(on){const r=on.parentNode;if(r.scrollWidth>r.clientWidth+4)r.scrollLeft=on.offsetLeft-r.offsetLeft-(r.clientWidth-on.offsetWidth)/2}}
let PG=0;
function preview(){clearTimeout(pvT);stVis();markPre();pvT=setTimeout(()=>{const box=$('#pvbox');if(!box)return;let b=build({},PG);if(PG&&PG>=(b.pages||1)){PG=0;b=build({},0)}
  box.innerHTML=b.svg.replace(/<svg ([^>]*?)width="\d+" height="\d+"/,'<svg $1width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
  box.style.aspectRatio=b.W+'/'+b.H;box.style.setProperty('--ar',(b.W/b.H).toFixed(4));
  /* kleine Vorschau oben auf dem Handy, solange das grosse Bild nicht zu sehen ist */
  const mini=$('#pvmini');if(mini){mini.innerHTML=box.innerHTML.replace(/\bid="([^"]+)"/g,'id="mv_$1"').replace(/url\(#([^)]+)\)/g,'url(#mv_$1)').replace(/href="#([^"]+)"/g,'href="#mv_$1"');mini.style.aspectRatio=b.W+'/'+b.H}
  const digital=['sq','st','wd'].includes(O.fmt);const small=!digital&&b.pt<4.5;
  {const pb=$('[data-ex="pdfp"]');if(pb)pb.hidden=!/^a\d/.test(O.fmt);rowsPaint();
    /* mehrere Seiten: alle Seiten zuerst, bei Bildern steht «nur Seite 1» */const mp=(b.pages||1)>1;document.querySelectorAll('[data-ex]').forEach(e=>{const k=e.dataset.ex,l=e.querySelector('[data-exl]');if(!l)return;if(!e._l)e._l=l.textContent;l.textContent=mp&&k==='pdf'?`PDF · ${TF.L5(`të ${b.pages} faqet`,`alle ${b.pages} Seiten`,`all ${b.pages} pages`)}`:mp&&(k==='png'||k==='jpg')?e._l+' · '+TF.L5(`vetëm faqja ${PG+1}`,`nur Seite ${PG+1}`,`only page ${PG+1}`):e._l;if(k==='svg')e.hidden=mp;e.classList.toggle('fst',k==='pdf')})}
  /* Lesbarkeit beim Drucken: ab 7 pt gut, ab 5 pt knapp, darunter zu klein */
  const rd=$('#pvread'),bg=$('#pvbig');if(rd){const lv=digital?'':b.pt>=7?'ok':b.pt>=5?'mid':'bad';rd.hidden=!lv;rd.className='pvread '+lv;
    rd.textContent=lv==='ok'?TF.L5('Emrat lexohen mirë','Gut lesbar','Easy to read','Bien lisible','Ben leggibile'):lv==='mid'?TF.L5('Emrat lexohen me vështirësi','Knapp lesbar','Barely readable','Tout juste lisible','Appena leggibile'):TF.L5('Emrat janë shumë të vegjël','Zu klein','Too small','Trop petit','Troppo piccolo');
    const nx=BIG[O.fmt];if(bg){bg.hidden=!(lv&&lv!=='ok'&&nx);bg.onclick=()=>{O.fmt=nx;save();document.querySelectorAll('[data-fmt]').forEach(x=>x.classList.toggle('on',x.dataset.fmt===nx));preview()}}}
  document.querySelectorAll('[data-ptx]').forEach(x=>{const k=x.dataset.ptx;x.textContent=k==='ttl'?b.title:k==='sub'?b.sub:b.foot});
  $('#pvinfo').innerHTML=`${esc(b.n)} ${esc(b.n===1?TF.L5('anëtar','Person','person','personne','persona'):TF.L5('anëtarë','Personen','people','personnes','persone'))} · ${(()=>{const sc=Math.min(1,Math.sqrt(rasterMax()/(b.W*b.H)));return Math.round(b.W*sc)+'×'+Math.round(b.H*sc)})()} px`+(digital?` · ${esc(t('po_screen'))}`:` · ${esc(t('po_font'))}: <b class="${small?'warn':''}">${b.pt.toFixed(1)} pt</b>${small?' · '+esc(t('po_small')):''}`)+(FANCAP&&FANCAP.hidden?`<br><span class="warn">${esc(TF.L5(`Vetëm ${FANCAP.cap} brezat e para, që çdo emër të ketë vend (${FANCAP.hidden} nuk duken).`,`Nur die ersten ${FANCAP.cap} Generationen, damit jeder Name Platz hat (${FANCAP.hidden} nicht sichtbar).`,`Only the first ${FANCAP.cap} generations, so every name fits (${FANCAP.hidden} not shown).`))}</span> <button type="button" class="btn line sm" id="pv_list">${esc(TF.L5('Të gjithë emrat si listë','Alle Namen als Liste','All names as a list'))}</button>`:'')+(b.paged?`<div class="pvpg"><span class="seg2" role="group">${[['n',TF.L5('Normale','Normal','Normal','Normal','Normale')],['g',TF.L5('E madhe','Gross','Large','Grand','Grande')]].map(([k,x])=>`<button type="button" class="btn ${(O.lsz||'n')===k?'':'line '}sm" data-lsz="${k}" aria-pressed="${(O.lsz||'n')===k}">${esc(x)}</button>`).join('')}</span>${b.pages>1?`<span class="pvnav"><button type="button" class="btn line sm" data-pg="-1"${PG?'':' disabled'} aria-label="${esc(TF.L5('Faqja e mëparshme','Seite zurück','Previous page'))}">‹</button><b>${esc(TF.L5('Faqja','Seite','Page','Page','Pagina'))} ${PG+1} / ${b.pages}</b><button type="button" class="btn line sm" data-pg="1"${PG+1<b.pages?'':' disabled'} aria-label="${esc(TF.L5('Faqja tjetër','Seite weiter','Next page'))}">›</button></span>`:''}<small>${esc(b.pages>1?TF.L5(`PDF-ja ka ${b.pages} faqe.`,`Das PDF hat ${b.pages} Seiten.`,`The PDF has ${b.pages} pages.`):TF.L5('PDF-ja ka një faqe.','Das PDF hat eine Seite.','The PDF has one page.'))}</small></div>`:'');
  document.querySelectorAll('#pvinfo [data-lsz]').forEach(x=>x.onclick=()=>{O.lsz=x.dataset.lsz;PG=0;save();preview()});document.querySelectorAll('#pvinfo [data-pg]').forEach(x=>x.onclick=()=>{PG=Math.max(0,PG+(+x.dataset.pg));preview()});
  const pl=$('#pv_list');if(pl)pl.onclick=()=>{O.lay='list';try{save()}catch(e){}TF.renderView(false)}},60)}
const $=s=>document.querySelector(s);
TF.RV.posteri=()=>{const g=TF.guard();if(g)return g;return ctl()};
TF.RV.posteri_after=v=>{
  {const pb=v.querySelector('#pvbox');if(pb){pb.setAttribute('role','button');pb.tabIndex=0;pb.setAttribute('aria-label',TF.L5('Shiko foton të zmadhuar','Bild gross ansehen','View the picture large'));pb.onclick=zoomView;pb.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoomView()}}}}
  {const mini=v.querySelector('#pvmini'),pv=v.querySelector('.studio .pv');if(mini&&pv&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{const e=es[0];mini.hidden=!(innerWidth<1000&&!e.isIntersecting&&e.boundingClientRect.top<0)},{threshold:0.02});io.observe(pv.querySelector('#pvbox')||pv);
    mini.onclick=()=>pv.scrollIntoView({behavior:'smooth',block:'start'})}}
  /* Auswahl öffnen: am Handy als Blatt von unten, am PC unter der Zeile */
  let layS=null;const mob=()=>innerWidth<1000;const shut=back=>{OPN='';v.querySelectorAll('.osh').forEach(o=>o.hidden=true);v.querySelectorAll('.orow').forEach(o=>{o.classList.remove('on');o.setAttribute('aria-expanded','false')});document.documentElement.classList.remove('osh-on');if(window.TF_oLay){const f=window.TF_oLay;window.TF_oLay=null;if(back!==true)f()}};
  const open=(k,quiet)=>{OPN=k;v.querySelectorAll('.osh').forEach(o=>o.hidden=o.dataset.osh!==k);v.querySelectorAll('.orow').forEach(o=>{const on=o.dataset.orow===k;o.classList.toggle('on',on);o.setAttribute('aria-expanded',on)});if(mob()){document.documentElement.classList.add('osh-on');if(!window.TF_oLay&&TF.layerOpen)window.TF_oLay=TF.layerOpen('osh',()=>{shut(true);return true});{const go=()=>{const pv=document.querySelector('.studio .pv');if(pv&&OPN===k){const h=document.querySelector('header.top');scrollTo({top:Math.max(0,pv.getBoundingClientRect().top+scrollY-(h?h.offsetHeight:0)-8),behavior:TF.RM||quiet?'auto':'smooth'})}};if(quiet)setTimeout(go,100);else go()}}else document.documentElement.classList.remove('osh-on');markPre()};
  v.querySelectorAll('[data-orow]').forEach(b=>b.onclick=()=>OPN===b.dataset.orow?shut():open(b.dataset.orow));v.querySelectorAll('[data-ocl]').forEach(b=>b.onclick=()=>shut());if(OPN)open(OPN,true);else document.documentElement.classList.remove('osh-on');
  v.querySelector('#pv_dl')?.addEventListener('click',e=>{const x=v.querySelector('#pv_dlx');x.hidden=!x.hidden;e.currentTarget.setAttribute('aria-expanded',!x.hidden);if(!x.hidden)setTimeout(()=>x.scrollIntoView({block:'nearest',behavior:TF.RM?'auto':'smooth'}),40)});
  const re=()=>{const sc=(v.querySelector('.osh:not([hidden]) .osh-b')||{}).scrollTop||0;setTimeout(()=>{const n=document.querySelector('.osh:not([hidden]) .osh-b');if(n)n.scrollTop=sc},0);save();const y=scrollY;TF.renderView(false);scrollTo(0,y)};
  v.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const p=PRESETS.find(x=>x.k===b.dataset.pre);const sl=b.parentNode.scrollLeft;PG=0;Object.assign(O,p.o);re();const r2=document.querySelector('.prs');if(r2)r2.scrollLeft=sl;markPre();TF.toast(L(p))});
  v.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{O.tpl=b.dataset.tpl;O.lay=O.lay==='ring'?'ring':TPL[O.tpl].lay;if(O.lay==='v'||O.lay==='u')O.vert=true;v.querySelectorAll('[data-tpl]').forEach(x=>x.classList.toggle('on',x===b));v.querySelectorAll('[data-lay]').forEach(x=>x.classList.toggle('on',x.dataset.lay===O.lay));save();preview()});
  v.querySelectorAll('[data-lay]').forEach(b=>b.onclick=()=>{const was=O.lay;O.lay=b.dataset.lay;if((was==='ring')!==(O.lay==='ring')){re();return}v.querySelectorAll('[data-lay]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-fmt]').forEach(b=>b.onclick=()=>{O.fmt=b.dataset.fmt;v.querySelectorAll('[data-fmt]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.st.split(':');O.scope=k;if(id)O.from=id;re()});
  stVis(v);
  v.querySelectorAll('[data-names]').forEach(b=>b.onclick=()=>{O.names=b.dataset.names;v.querySelectorAll('[data-names]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{O.photoPos=b.dataset.pp;v.querySelectorAll('[data-pp]').forEach(x=>x.classList.toggle('on',x===b));save();preview()});
  v.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{O[c.dataset.ck]=c.checked;save();preview()});
  v.querySelector('#po_fam')?.addEventListener('change',e=>{O.fam=e.target.value;save();preview()});
  v.querySelector('#po_alive')?.addEventListener('change',e=>{O.alive=e.target.checked;save();preview()});
  v.querySelector('#po_col')?.addEventListener('change',e=>{O.colorBy=e.target.value;save();preview()});
  v.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{O.ringTpl=b.dataset.rt;save();re()});
  v.querySelector('#po_frompema')?.addEventListener('click',()=>{const SS=TF.S;Object.assign(O,{lay:'ring',ringTpl:SS.sunTpl||'sonnenrad',colorBy:SS.colorBy||'br',fam:SS.fam||'all',alive:!!SS.alive,spouses:SS.spouses!==false,depth:+SS.depth||0});
    if(SS.start&&P(SS.start)){O.scope='from';O.from=SS.start}else O.scope='all';save();re();TF.toast(TF.L5('U mor nga pema','Aus dem Baum übernommen','Taken from the tree','Repris de l\'arbre','Preso dall\'albero'))});
  v.querySelector('#po_depth').onchange=e=>{O.depth=+e.target.value;save();preview()};
  v.querySelector('#po_node').onchange=e=>{O.node=e.target.value;save();preview()};
  v.querySelector('#po_edge').onchange=e=>{O.edge=e.target.value;save();preview()};
  v.querySelector('#po_pick')?.addEventListener('click',()=>TF.pickPerson({title:t('po_start'),onPick:id=>{O.from=id;if(O.scope!=='line')O.scope='from';re()}}));
  const setHead=d=>{if(d==='full'){famShape='full';famHead=null}else{famShape='round';famHead=d}re()};
  v.querySelector('#po_ph').onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();fr.onload=async()=>{try{const img=await createImageBitmap(f);const m=1600,sc=Math.min(1,m/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);famPhoto=c.toDataURL('image/jpeg',0.88)}catch(x){famPhoto=fr.result}famHead=null;try{const im2=new Image();im2.onload=()=>{famAR=im2.width/im2.height||1;famShape=famAR>1.15?'full':'round';if(O.photoPos==='none')O.photoPos='head';re();if(O.photoPos==='head'&&famShape==='round')setTimeout(()=>cropDlg(famPhoto,setHead),80)};im2.src=famPhoto}catch(x){re()}};fr.readAsDataURL(f)};
  v.querySelector('#po_crop')?.addEventListener('click',()=>{if(famPhoto)cropDlg(famPhoto,setHead)});
  v.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>exportAs(b.dataset.ex,b));
  if(!TF.S.dl)v.querySelectorAll('[data-ex]').forEach(b=>b.title=t('dlFail'));
  preview();
};
}

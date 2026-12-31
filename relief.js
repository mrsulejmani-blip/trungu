/* Trungu Familjar – 3D-Fassung für das Familienbild: Höhen aus der Zeichnung, dann Licht, Schatten und Glanz. Rechnet auf dem Gerät. */
{
'use strict';
/* ---------- Rechenkern (läuft wenn möglich im Hintergrund) ---------- */
const core=()=>{
const L8=new Float32Array(256);for(let i=0;i<256;i++)L8[i]=Math.pow(i/255,2.2);const G8=new Uint8ClampedArray(4097);for(let i=0;i<=4096;i++)G8[i]=Math.round(255*Math.pow(i/4096,1/2.2));
const cl=(x,a,b)=>x<a?a:x>b?b:x;
/* Weichzeichnen: kleiner Radius mit Glocke, grosser mit drei Kasten-Durchgängen */
const blur=(s,w,n,sg,tmp,d)=>{d=d||new Float32Array(s.length);if(sg<.35){if(d!==s)d.set(s);return d}
  if(sg<2.6){const r=Math.ceil(sg*2.6),k=[];let S=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sg*sg));k.push(v);S+=v}for(let i=0;i<k.length;i++)k[i]/=S;
    for(let y=0;y<n;y++){const o=y*w;for(let x=0;x<w;x++){let a=0;if(x>=r&&x<w-r)for(let i=-r;i<=r;i++)a+=s[o+x+i]*k[i+r];else for(let i=-r;i<=r;i++)a+=s[o+cl(x+i,0,w-1)]*k[i+r];tmp[o+x]=a}}
    d.fill(0);for(let y=0;y<n;y++){const o=y*w;for(let i=-r;i<=r;i++){const p=cl(y+i,0,n-1)*w,f=k[i+r];for(let x=0;x<w;x++)d[o+x]+=tmp[p+x]*f}}return d}
  let a=s;const wd=Math.sqrt(12*sg*sg/3+1);let lo=Math.floor(wd);if(!(lo%2))lo--;const m=Math.round((12*sg*sg-3*lo*lo-12*lo-9)/(-4*lo-4));const col=new Float32Array(w);
  for(let q=0;q<3;q++){const r=((q<m?lo:lo+2)-1)/2,f=1/(2*r+1);
    for(let y=0;y<n;y++){const o=y*w;let v=0;for(let i=-r;i<=r;i++)v+=a[o+cl(i,0,w-1)];for(let x=0;x<w;x++){tmp[o+x]=v*f;v+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
    col.fill(0);for(let i=-r;i<=r;i++){const p=cl(i,0,n-1)*w;for(let x=0;x<w;x++)col[x]+=tmp[p+x]}
    for(let y=0;y<n;y++){const o=y*w,p=Math.min(n-1,y+r+1)*w,z=Math.max(0,y-r)*w;for(let x=0;x<w;x++){d[o+x]=col[x]*f;col[x]+=tmp[p+x]-tmp[z+x]}}a=d}
  return d};
let NZ=null;const noise=()=>{if(NZ)return NZ;const N=256,a=new Float32Array(N*N);let s=12345;for(let i=0;i<a.length;i++){s=(s*1103515245+12345)&0x7fffffff;a[i]=(s>>8&65535)/65535-.5}
  const sm=(r)=>{const o=new Float32Array(N*N);let v=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let b=0;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)b+=a[((y+j)&255)*N+((x+i)&255)];o[y*N+x]=b;v+=b*b}v=Math.sqrt(v/(N*N));for(let i=0;i<o.length;i++)o[i]/=v;return o};
  const p=sm(1),q=sm(4);NZ=new Float32Array(N*N);for(let i=0;i<NZ.length;i++)NZ[i]=1+.016*p[i]+.011*q[i];return NZ};
return (C,Hr,Tr,w,n,o)=>{const q=o.q,A=w*n,tmp=new Float32Array(A),T=new Float32Array(A),H=new Float32Array(A);for(let i=0;i<A;i++){H[i]=Hr[i*4+1]/255;T[i]=Tr[i*4+1]/255}Hr=Tr=null;
  let nah=null;const TN=blur(T,w,n,1.6*q,tmp);
  if(o.art){/* gemalte Bäume und der Adler: Höhe aus dem Bild; unter den Namen bleibt es flach */
    nah=blur(T,w,n,4.5*q,tmp);const B=new Float32Array(A),[br,bg,bb]=o.bg;for(let i=0;i<A;i++){const a=C[i*4]/255-br,b=C[i*4+1]/255-bg,c=C[i*4+2]/255-bb;const m=cl((Math.sqrt(a*a+b*b+c*c)-.14)/.26,0,1);B[i]=m*m*(3-2*m)}
    const Y=new Float32Array(A);for(let i=0;i<A;i++)Y[i]=(C[i*4]+C[i*4+1]+C[i*4+2])/255;const Y2=blur(Y,w,n,3*q,tmp);for(let i=0;i<A;i++)Y[i]=Math.abs(Y[i]-Y2[i]);blur(Y,w,n,q,tmp,Y);blur(B,w,n,q,tmp,B);
    for(let i=0;i<A;i++)if(H[i]<.02)H[i]=(B[i]*.42+Y[i]*.10*cl(B[i]*3,0,1))*o.amp*(1-cl(nah[i]*3.4,0,1))}
  for(let i=0;i<A;i++)H[i]*=38*q*o.dep;blur(H,w,n,.9*q,tmp,H);
  {const a=blur(T,w,n,.7*q,tmp),b=blur(T,w,n,5*q,tmp);for(let i=0;i<A;i++)H[i]+=a[i]*o.tx*q*(.5+.5*o.dep)*cl(b[i]*2.6,.16,1)}
  const Hb=blur(H,w,n,.8*q,tmp),s=new Float32Array(A),oc=new Float32Array(A);
  const ST=[1,2,3,4,6,8,11,15,20,27,36,48],LI=[[225,36],[215,42],[235,41],[225,49]];
  for(const [az,el] of LI){const a=az*Math.PI/180,ex=-Math.cos(a),ey=-Math.sin(a),tn=Math.tan(el*Math.PI/180);oc.fill(0);
    for(const d0 of ST){const d=d0*q,dx=Math.round(ex*d),dy=Math.round(ey*d);if(!dx&&!dy)continue;/* Schatten fällt nach rechts unten */const f=1/((1+.10*d0)*q),dt=d*tn;
      for(let y=dy;y<n;y++){const p=y*w,z=(y-dy)*w-dx;for(let x=dx;x<w;x++){const v=(H[z+x]-dt-H[p+x])*f;if(v>oc[p+x])oc[p+x]=v}}}
    for(let i=0;i<A;i++)s[i]+=oc[i]<1?1-oc[i]:0}
  const ao=oc;ao.fill(1);for(const [sg,f] of [[3,.05],[9,.045],[24,.035]]){const b=blur(H,w,n,sg*q,tmp);const g=f/q;for(let i=0;i<A;i++){const v=(b[i]-H[i])*g;if(v>0)ao[i]-=v<.36?v:.36}}
  /* Gold erkennen */
  const go=T;for(let i=0;i<A;i++){const r=C[i*4]/255,g=C[i*4+1]/255,b=C[i*4+2]/255;let v=0;if(r>=g&&g>=b&&r>.38){const hu=60*(g-b)/(r-b+1e-3);v=cl(1-Math.abs(hu-41)/12,0,1)*cl(((r-b)/(r+1e-3)-.32)/.18,0,1)*cl((r-.38)/.2,0,1)}go[i]=v}
  blur(go,w,n,q,tmp,go);
  const l=1/Math.hypot(.52,.52,.68),Lx=-.52*l,Lz=.68*l,hz=1/Math.hypot(Lx,Lx,Lz+1),hx=Lx*hz,hZ=(Lz+1)*hz,S0=Math.pow(hZ,40),NO=noise(),W=o.W,HH=o.H,q1=1/Math.max(1,q);
  const out=v=>{if(v>.8)v=.8+.2*(1-Math.exp(-(v-.8)*5));return G8[v<=0?0:v*4096|0]};
  for(let y=o.a;y<o.b;y++){const Y=y+o.y0;for(let x=0;x<w;x++){const i=y*w+x,gx=(Hb[x<w-1?i+1:i]-Hb[x?i-1:i])*.5,gy=(Hb[y<n-1?i+w:i]-Hb[y?i-w:i])*.5,z=1/Math.sqrt(1+gx*gx+gy*gy),nx=-gx*z,ny=-gy*z;const sh=s[i]*.25,a=ao[i]<.25?.25:ao[i];
    let nl=(nx+ny)*Lx+z*Lz;nl=nl>0?nl/Lz:0;let nh=(nx+ny)*hx+z*hZ;nh=nh>0?nh:0;const u=x/W,v=Y/HH;
    const li=1.10-.30*Math.hypot(u-.28,v-.22);let d=(.74*nl*sh+.34*a*(.75+.25*z))*li;if(nah){const k=cl(nah[i]*3,0,1)*.6;d+=(1.02-d)*k}const tn=cl(TN[i]*1.8,0,1);d+=(1.02-d)*tn*(.35+.4*(1-o.dep));d*=NO[((Y*q1|0)&255)*256+((x*q1|0)&255)];
    let sp=nh*nh;sp*=sp;sp*=sp;const s8=sp;sp*=sp;sp*=sp;sp*=s8;sp=sp>S0?sp-S0:0;const e=-.6*(nx+ny);const gl=(sp*.16*sh+(e>0?e*e*.20*sh:0))*(1-.75*tn);
    const j=i*4;let r=L8[C[j]],g=L8[C[j+1]],b=L8[C[j+2]];if(r<.005)r=.005;if(g<.005)g=.005;if(b<.005)b=.005;const qr=Math.sqrt(r),qg=Math.sqrt(g),qb=Math.sqrt(b);
    let R=r*d+gl*(.35+.65*qr),G=g*d+gl*.95*(.35+.65*qg),B=b*d+gl*.86*(.35+.65*qb);
    const k=go[i]*.75*(1-.85*tn);if(k>.01){const rf=nx*.9+ny*1.3,t=(rf+.45)/.16,en=(.62+.55*Math.cos(rf*5+.6+u*2.2+v*1.4)+1.3*Math.exp(-t*t))*(.35+.65*sh)*a*.72*k;R=R*(1-k)+Math.pow(r,.85)*1.05*en;G=G*(1-k)+Math.pow(g,.85)*.86*en;B=B*(1-k)+Math.pow(b,.85)*.50*en}
    C[j]=out(R);C[j+1]=out(G);C[j+2]=out(B);C[j+3]=255}}
  return C}};

/* ---------- Hintergrund-Arbeiter, sonst direkt ---------- */
let WK=null,noW=false,local=null,JN=0;const JOB=new Map();
const direkt=(C,H,T,w,n,o)=>{local=local||core();return local(C,H,T,w,n,o)};
const worker=()=>{if(WK||noW)return WK;try{const u=URL.createObjectURL(new Blob([`const f=(${core})();onmessage=e=>{const [j,C,H,T,w,n,o]=e.data;try{const r=f(C,H,T,w,n,o);postMessage([j,r],[r.buffer])}catch(x){postMessage([j,null,String(x&&x.message||x)])}}`],{type:'text/javascript'}));WK=new Worker(u);
  WK.onmessage=e=>{const [j,r,x]=e.data,p=JOB.get(j);JOB.delete(j);if(p)r?p.ok(r):p.no(new Error(x))};WK.onerror=e=>{noW=true;WK=null;const q=[...JOB.values()];JOB.clear();q.forEach(p=>p.no(new Error('worker')))}}catch(e){noW=true;WK=null}return WK};
const rechne=async(C,H,T,w,n,o)=>{const k=worker();if(!k){await new Promise(r=>setTimeout(r,0));return direkt(C,H,T,w,n,o)}const j=++JN;return new Promise((ok,no)=>{JOB.set(j,{ok,no});k.postMessage([j,C,H,T,w,n,o],[C.buffer,H.buffer,T.buffer])})};

/* ---------- Zeichnung in Höhen und Schrift zerlegen ---------- */
function teile(svg,W,H,arts){let s=svg;(arts||[]).forEach(a=>{if(a)s=s.split(a).join('#ART')});s=s.replace(/href="(?:data:|blob:|https?:)[^"]*"/g,'href="#PHO"').replace(/href="(?:art\/)[^"]*"/g,'href="#ART"');
  const css=(s.match(/<style[^>]*>[\s\S]*?<\/style>/g)||[]).filter(x=>x.includes('@font-face'));css.forEach(c=>{s=s.replace(c,()=>'')});
  const box=document.createElement('div');box.setAttribute('aria-hidden','true');box.style.cssText=`position:fixed;left:-${W+4000}px;top:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none;contain:strict`;box.innerHTML=s;const S=box.querySelector('svg');S.setAttribute('width',W);S.setAttribute('height',H);S.style.cssText+=`;width:${W}px;height:${H}px;max-width:none;max-height:none;display:block`;document.body.appendChild(box);
  try{const E=[...S.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line,image,text,use')].filter(e=>!e.closest('defs,clipPath,mask,pattern,symbol,marker'));const oc=new Map();oc.set(S,1);
    const op=e=>{if(!e||e===box)return 1;if(oc.has(e))return oc.get(e);const v=(+getComputedStyle(e).opacity)*op(e.parentElement);oc.set(e,v);return v};
    const L=E.map(e=>{const c=getComputedStyle(e),b=e.getBoundingClientRect();return {e,t:e.tagName,fill:c.fill,stroke:c.stroke,sw:parseFloat(c.strokeWidth)||0,fo:+c.fillOpacity,o:op(e),w:b.width,h:b.height,v:c.visibility!=='hidden'&&c.display!=='none'}});
    S.querySelectorAll('g,svg').forEach(g=>{g.style.opacity=1;g.style.filter='none';g.style.mixBlendMode='normal'});S.style.background='none';const TX=[],SH=[];const FL=W*H*.8,ln=Math.log(FL/(900*W*H/3118500));
    for(const x of L){const y=x.e.style;y.opacity=1;y.filter='none';y.mixBlendMode='normal';if(!x.v){y.visibility='hidden';continue}if(x.t==='text'){TX.push(x.e);continue}
      let el=x.e;if(x.t==='image'){if((el.getAttribute('href')||el.getAttribute('xlink:href'))==='#ART'){el.remove();continue}/* Foto: glatte, leicht erhöhte Fläche */const r=document.createElementNS('http://www.w3.org/2000/svg','rect');['x','y','width','height','clip-path','transform'].forEach(a=>{const v=el.getAttribute(a);if(v!=null)r.setAttribute(a,v)});el.replaceWith(r);el=r;x.fill='#000';x.fo=x.o=1;x.stroke='none'}
      SH.push(el);const z=el.style,al=/rgba\([^)]*,\s*([\d.]+)\)/.exec(x.fill),has=x.fill!=='none'&&x.fo*x.o>.2&&!(al&&+al[1]<.2);const full=x.t==='rect'&&x.w>W*.82&&x.h>H*.82||x.w>=W*.99&&x.h>=H*.99;const a=Math.max(4,x.w*x.h),g=full?0:Math.round(60+120*Math.min(1,Math.max(0,Math.log(FL/a)/ln)));const G=v=>`rgb(${v},${v},${v})`;
      z.fillOpacity=1;z.strokeOpacity=1;if(has){z.fill=G(g);if(x.stroke!=='none'&&x.sw)z.stroke=G(Math.round(g*.72))}else{z.fill='none';if(x.stroke==='none'||!x.sw||x.o<.3)z.visibility='hidden';else z.stroke=G(full?35:x.sw>6*W/2100?95:78)}}
    const X=new XMLSerializer();TX.forEach(e=>e.style.visibility='hidden');const h=X.serializeToString(S);
    SH.forEach(e=>e.style.visibility='hidden');TX.forEach(e=>{e.style.visibility='visible';[e,...e.querySelectorAll('*')].forEach(t=>{t.style.fill='#fff';t.style.fillOpacity=1;t.style.stroke='none';t.style.opacity=1})});
    let t=X.serializeToString(S);t=t.replace(/(<svg[^>]*>)/,(m)=>m+css.join(''));return {h,t}}finally{box.remove()}}

/* ---------- Bild in Streifen rechnen: so reicht der Speicher auch auf dem Handy ---------- */
const lade=(s,ios)=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));i.onload=async()=>{try{if(i.decode)await i.decode()}catch(e){}if(ios){const c=document.createElement('canvas');c.width=300;c.height=300;try{c.getContext('2d').drawImage(i,0,0,300,300)}catch(e){}await new Promise(r=>setTimeout(r,350));c.width=c.height=0}ok({i,u})};i.onerror=()=>{URL.revokeObjectURL(u);no(new Error('3D-svg'))};i.src=u});
window.TF_relief=async(cv,svg,W,H,o)=>{const w=cv.width,h=cv.height,q=Math.max(w,h)/2100,cx=cv.getContext('2d');const p=teile(svg,W,H,o.arts);let a=null,b=null;const m=document.createElement('canvas');
  try{a=await lade(p.h,false);b=await lade(p.t,o.ios);
    /* Papierfarbe am Rand */
    const px=[];for(let i=0;i<24;i++){const x=Math.round((i%6+.5)/6*(w-1)),y=i<12?Math.round(h*.012*(1+i/6|0)):h-1-Math.round(h*.012*(1+(i-12)/6|0));const d=cx.getImageData(x,Math.max(0,Math.min(h-1,y)),1,1).data;px.push([d[0]/255,d[1]/255,d[2]/255])}const med=k=>px.map(v=>v[k]).sort((x,y)=>x-y)[12];
    const R=Math.ceil(62*q),B=Math.max(360,Math.min(900,Math.floor(3.6e6/w)-2*R));m.width=w;const mk=m.getContext('2d',{willReadFrequently:true});let pend=null;
    for(let y=0;y<h;y+=B){if(o.stop&&o.stop())throw new Error('stop');const e=Math.min(h,y+B),y0=Math.max(0,y-R),y1=Math.min(h,e+R),n=y1-y0;const C=cx.getImageData(0,y0,w,n).data;if(pend){cx.putImageData(pend[0],0,pend[1]);pend=null}
      const zeichne=im=>{m.height=n;mk.fillStyle='#000';mk.fillRect(0,0,w,n);mk.drawImage(im,0,-y0,w,h);return mk.getImageData(0,0,w,n).data};
      const Hd=zeichne(a.i),Td=zeichne(b.i);const r=await rechne(C,Hd,Td,w,n,{q,art:!!o.art,amp:o.amp||1,tx:o.tx||8,dep:o.dep||1,bg:[med(0),med(1),med(2)],W:w,H:h,y0,a:y-y0,b:e-y0});
      const l=(y-y0)*w*4;pend=[new ImageData(new Uint8ClampedArray(r.buffer,r.byteOffset+l,(e-y)*w*4),w,e-y),y];if(o.prog)o.prog(e/h)}
    if(pend)cx.putImageData(pend[0],0,pend[1])}
  finally{m.width=m.height=0;[a,b].forEach(z=>{if(z){z.i.src='';URL.revokeObjectURL(z.u)}})}return cv};
}

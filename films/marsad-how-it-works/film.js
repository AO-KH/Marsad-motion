/* Marsad — "How Marsad works" (60.5 s campaign film, main theme). Spec: docs/superpowers/specs/2026-12-20-marsad-how-it-works-design.md.
   Built on the 48 s film's helpers (films/style-jupiter/film.js): a pure function of t on the near-black stage, cut on the beat.
   Music: "Joyful Rhythm Walk Funk" (fit/lightbeats-joyful-rhythm-walk-funk.mp3), 115 BPM, downbeat 0.538 s, never stretched;
   film beat k is at M.B(k) = k x 60/115 s. 116 beats = 60.5 s.
   Beat sheet (spec 5.2; the timing table TM below holds every beat the builder chose):
     k0-10    hook     "Your company's data is everywhere." over drifting sources
     k10-24   problem  the team chat waits; WAITING steps; the tiles and files gather into the centre
     k24-32   turn     the mark lands (0.86 + 0.14*ez.dec(p), no overshoot); "Marsad / changes that."; five pills shrink into the strip
     k32-96   five chapters (Connect, Watch, Recommend, Approve, Seal), each 12-14 beats, cut at the middle; the step strip and a thread
              of light join them; each chapter shows the real page in 3D and the part that proves it, lifting out of its slot
     k96-104  breath   all pills lit, the strip leaves; one line
     k104-116 end      the 48 s film's end: capsule, mark, "Book your demo · احجز عرضك التجريبي", marsadnasl.com, NASL TECHNOLOGIES · RIYADH
   Global constraints: 1920x1080, 30 fps, 16:9 only. No overshoot (the mark lands with 0.86 + 0.14*ez.dec(p)); punches 1.5% at k24 and
   k104 only; no shake, whip, spin or anything pulsing on the beat. English first, an Arabic line under every line (IBM Plex Sans Arabic
   500, 'PlexAR', >= 36 px, <= 7 words), Western digits only. Each line holds >= 3 s from its first word, its Arabic >= 1.3 s, and is fully
   formed >= 1 s (exception: the end's "Book your demo." keeps the 48 s film's timing). Sound: the six sfx of film.json only; nothing on
   clicks, typing, chips, the strip or the thread; no voice.
   Truth (spec 5.8): only live features and the app's own text; "Sample data · بيانات تجريبية" on screen through the app shots (k32-96);
   source tiles from K.SOURCES only, never K.TILES; the map is a 2D page plate; the film never says "AI". Banned on screen: real time,
   executed, purchase order, forecast, sovereign, PDPL, unhackable, blockchain, certified, "how it works", step(s) and their Arabic.
   A plate or part is never shown larger than its capture: width <= app width x image px per app px (2 for films/app-pages/pages/,
   5 for films/style-jupiter/pages/ and the passport crops). Each part that lifts sits flush over its own slot in a page base with that
   slot blanked, and leaves it empty. */
const B=M.B, S8=M.S8, S16=M.S16, S32=M.S32, ez=M.ez, P=M.P, st=M.st, lerp=M.lerp, FQ=M.FQ;
const f1=x=>(+x).toFixed(1), f2=x=>(+x).toFixed(2), f3=x=>(+x).toFixed(3);
const dec=(t,a,b)=>ez.dec(P(t,a,b)), io=(t,a,b)=>ez.ioC(P(t,a,b)), inc=(t,a,b)=>ez.inC(P(t,a,b));
const T3=(x,y,w,h,{z=0,rx=0,ry=0,rz=0,s=1}={})=>`translate3d(${f1(x-w/2)}px,${f1(y-h/2)}px,${f1(z)}px) rotateX(${f2(rx)}deg) rotateY(${f2(ry)}deg) rotateZ(${f2(rz)}deg) scale(${f3(s)})`;
const show=(e,v)=>{e.style.display=v?'':'none';return v;};
const inShot=(t,a,b)=>t>=a&&t<b;


/* ---------------- constants, the timing table TM, the cuts ---------------- */
const T=k=>B(k);                          // film beat -> seconds
const IMG_APP='films/app-pages/pages/', IMG_SJ='films/style-jupiter/pages/', IMG_OWN='films/marsad-how-it-works/pages/';
const TM={
  hook:{k0:0,k1:10,in:0.875,fade:[9.3,9.9]},
  problem:{k0:10,k1:24,chatIn:10.3,chatOut:21.75,lineIn:10.9,fade:[21.97,22.76],wait:{from:12.8125,to:21.8125,every:1.125},gather:[22,24]},
  turn:{k0:24,k1:32,mark:24,hero:[25.3,32],pills:[28,28.5,29,29.5,30],shrink:[30.5,32]},
  ch:[{n:1,k0:32,k1:44,cut:38,arrive:33,out:42},{n:2,k0:44,k1:56,cut:50,arrive:45,out:54},{n:3,k0:56,k1:70,cut:62,arrive:57,out:68},
    {n:4,k0:70,k1:84,cut:76,arrive:71,out:82},{n:5,k0:84,k1:96,cut:90,arrive:85,out:94}],
  evidence:[63,64,65,66],                 // chapter 3's card evidence outlines
  press:[{at:73,target:'approve'},{at:78,target:'confirm'},{at:87,target:'passport'}],   // the press is 0.15 s before B(at); the result shows from B(at)
  passportRise:[87,88.5], seal:[91,92],
  breath:{k0:96,k1:104,pillsLit:96,stripOut:[97,98],lineIn:96.5,fade:[103,103.75]},
  end:{k0:104,k1:116}
};
window.TIMING=TM;
window.CUTS=[32,38,44,50,56,62,70,76,84,90,96,104].map(T);     // hard cuts, on the beat

/* ---------------- layers (created in this order, so later ones paint on top) ---------------- */
const BGL=M.layer(), SCN=M.layer(), THR=M.layer('over'), STR=M.layer('over'), TXT=M.layer('over');
const stage=M.el('div','jp-stage',null,BGL);
const cv=M.el('canvas',null,null,stage);cv.width=1920;cv.height=1080;const g=cv.getContext('2d');

/* ---------------- helpers: the 48 s film's, with plate/over taking a full repo-relative path ---------------- */
// the real app's screens: each part is its own PNG, drawn at k stage px per app px (the size it shows, so it stays sharp).
// data-ppx = image px per app px, data-w = the width in app px: check.js 'scale' compares them to the drawn width
const ppxOf=src=>src.startsWith(IMG_SJ)?5:2;
const plate=(parent,src,w,h,k,{cls='rx-part',r=0,ppx}={})=>{const e=M.el('div',cls,null,parent);
  st(e,{width:f1(w*k)+'px',height:f1(h*k)+'px',borderRadius:f1(r*k)+'px',backgroundImage:`url(${src})`,backgroundSize:'100% 100%'});
  e.dataset.ppx=ppx??ppxOf(src);e.dataset.w=w;return e;};
// a part laid over a plate (its box and the plate's in the same page's app px): typed text, a send button, a glow
const over=(pl,src,[x,y,w,h],[px,py],k,cls='rx-sub',ppx)=>{const e=M.el('div',cls,null,pl);
  st(e,{left:f1((x-px)*k)+'px',top:f1((y-py)*k)+'px',width:f1(w*k)+'px',height:f1(h*k)+'px'});
  if(src){st(e,{backgroundImage:`url(${src})`,backgroundSize:'100% 100%'});e.dataset.ppx=ppx??ppxOf(src);e.dataset.w=w;}return e;};
// a shot: a .jp-shot holding a .jp-3d in SCN, shown only for t in [T(k0),T(k1))
function shot(k0,k1){const el=M.el('div','jp-shot',null,SCN), d3=M.el('div','jp-3d',null,el);
  M.track(t=>{show(el,inShot(t,T(k0),T(k1)));});return {el,d3};}

const glowRim=(l,c='236,205,255',g2='206,64,240')=>`0 0 0 ${f2(2*l)}px rgba(${c},${f3(0.9*l)}),0 0 ${f1(40*l)}px ${f1(5*l)}px rgba(${g2},${f3(0.45*l)}),0 ${f1(24*l)}px ${f1(50*l)}px rgba(6,2,20,${f3(0.5*l)})`;
const CURSVG=`<svg viewBox="0 0 32 32" width="54" height="54"><path d="M6 3 L26 17 L16.6 18.6 L21.4 28.2 L17.6 30 L12.8 20.4 L6 26 Z" fill="#fff" stroke="#140B24" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const NS='http://www.w3.org/2000/svg';
function sv(parent,tag,at){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);parent.appendChild(e);return e;}
function svgLayer(parent){const s=document.createElementNS(NS,'svg');s.setAttribute('class','jp-svg');s.setAttribute('width',1920);s.setAttribute('height',1080);parent.appendChild(s);return s;}
const GLOW=`<filter id="jglw" filterUnits="userSpaceOnUse" x="-200" y="-200" width="2320" height="1480"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

/* ---------------- canvas helpers: lenses, rings, haze, dust, orbits (the 48 s film's) ---------------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// a lens: dark body, the rim brightening from indigo through violet and magenta to pink-white (Jupiter: navy, teal, lime)
const RIM=[[0,'#06050E'],[0.5,'#0A0717'],[0.7,'#150A31'],[0.82,'#2F1068'],[0.91,'#6420B8'],[0.965,'#BD3BE8'],[0.99,'#FF9BF0'],[1,'#FFD9FA']];
const RIM_G=[[0,'#07070A'],[0.5,'#0B0B10'],[0.7,'#14141B'],[0.82,'#22222B'],[0.91,'#3A3946'],[0.965,'#6A6876'],[0.99,'#AFADB9'],[1,'#D2D0DA']];   // the old way: grey
const RIM_B=[[0,'#FBF8FD'],[0.5,'#F5EDFB'],[0.7,'#EAD5F8'],[0.83,'#DAA4F3'],[0.92,'#BB4DE7'],[0.975,'#6A1DB8'],[1,'#240B4F']];   // the bright one
const RING=[[0,'rgba(0,0,0,0)'],[0.78,'rgba(40,12,90,0)'],[0.9,'rgba(90,26,170,0.35)'],[0.96,'rgba(180,55,230,0.75)'],[0.99,'rgba(255,160,240,0.95)'],[1,'rgba(255,215,250,0.6)']];
const mixPal=u=>RIM.map(([s,c],i)=>{const a=hex(c),b=hex(RIM_G[i][1]);return [s,`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*u)).join(',')})`];});
const mixGlow=u=>[206,64,240].map((v,j)=>Math.round(v+([150,148,160][j]-v)*u)).join(',');
// the lit side: the gradient's inner point sits (lx, ly) x r from the centre, so the rim is widest on the opposite side
function lens(x,y,r,o={}){
  const a=o.a??1, lx=(o.lx??0.18)*r, ly=(o.ly??-0.2)*r, gc=o.gc??'206,64,240';
  if((o.glow??1)>0){const og=g.createRadialGradient(x,y,r*0.97,x,y,r*1.16);
    og.addColorStop(0,`rgba(${gc},${f3(0.32*a*(o.glow??1))})`);og.addColorStop(1,`rgba(${gc},0)`);
    g.fillStyle=og;g.beginPath();g.arc(x,y,r*1.16,0,2*Math.PI);g.fill();}
  const gr=g.createRadialGradient(x+lx,y+ly,0,x,y,r);for(const [s,c] of (o.pal??RIM))gr.addColorStop(s,c);
  g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();g.globalAlpha=1;
}
function ring(x,y,r,a){g.globalCompositeOperation='screen';lens(x,y,r,{pal:RING,a,glow:0.5,lx:0.1,ly:0.12});g.globalCompositeOperation='source-over';}
function haze(x,y,r,c,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${f3(a)})`);gr.addColorStop(1,`rgba(${c},0)`);
  g.fillStyle=gr;g.fillRect(0,0,1920,1080);}
// dust: fine specks drifting up, each twinkling slowly (0.1-0.3 Hz, never on the beat)
const DUST=[];{const r=M.mulberry(77);for(let i=0;i<170;i++)DUST.push({x:r()*1920,y:r()*1080,s:0.8+r()*1.9,vx:(r()-0.35)*7,vy:-(2+r()*8),ph:r()*6.3,f:0.4+r()*0.6});}
function dust(t,a){for(const d of DUST){const x=((d.x+d.vx*t)%1940+1940)%1940-10, y=((d.y+d.vy*t)%1100+1100)%1100-10,
  tw=0.55+0.45*Math.sin(t*d.f*2+d.ph);g.fillStyle=`rgba(236,214,255,${f3(a*tw*0.55)})`;g.fillRect(x,y,d.s,d.s);}}
// two thin orbits round the hero lens, each with one light running along it
function orbits(t,a){if(a<=0.002)return;
  g.save();g.translate(960,540);g.lineWidth=1.5;
  for(const [rot,ph,sp] of [[-0.21,0.3,0.05],[0.18,2.4,-0.04]]){g.save();g.rotate(rot);
    g.strokeStyle=`rgba(242,155,255,${f3(0.24*a)})`;g.beginPath();g.ellipse(0,0,1150,250,0,0,2*Math.PI);g.stroke();
    const th=ph+sp*2*Math.PI*t;g.fillStyle=`rgba(255,225,252,${f3(0.95*a)})`;g.shadowColor='rgba(222,13,255,0.95)';g.shadowBlur=16;
    g.beginPath();g.arc(1150*Math.cos(th),250*Math.sin(th),4.5,0,2*Math.PI);g.fill();g.shadowBlur=0;g.restore();}
  g.restore();}

/* ---------------- the stage canvas: one track clears, runs the painters registered with paint(), then the dust ---------------- */
const PAINTERS=[];
function paint(k0,k1,fn){PAINTERS.push({a:T(k0),b:T(k1),fn});}
M.track(t=>{
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.fillStyle='#06050E';g.fillRect(0,0,1920,1080);
  for(const p of PAINTERS)if(inShot(t,p.a,p.b))p.fn(t);
  g.globalAlpha=1;g.globalCompositeOperation='source-over';dust(t,1);
});

/* ---------------- type: words blur in (they keep their places, as in the reference), the Arabic after them ---------------- */
function jt(o){
  const e=M.el('div','jt'+(o.cls?' '+o.cls:''),null,TXT);st(e,{top:o.y+'px'});
  if(o.x!=null)st(e,{left:o.x+'px',width:(o.w??1920-o.x)+'px'});
  const en=M.el('div','en',null,e);if(o.size)en.style.fontSize=o.size+'px';
  const ws=[];for(const w of o.words){if(w==='\n'){en.appendChild(document.createElement('br'));continue;}
    ws.push(typeof w==='string'?M.el('span','w',w,en):M.el('span','w'+(w.g?' g':'')+(w.d?' dim':''),w.t,en));}
  const ar=o.ar?M.el('div','ar',o.ar,e):null;if(ar&&o.arSize)ar.style.fontSize=o.arSize+'px';
  const T=ws.map((_,i)=>o.at+i*(o.step??S8)), tAr=o.arAt??(T[T.length-1]+S8);
  M.track(t=>{
    if(!show(e,inShot(t,o.at-0.001,o.out)))return;
    const x=o.fade?io(t,o.fade[0],o.fade[1]):0;
    e.style.opacity=f3(1-x);e.style.filter=x>0?`blur(${f2(8*x)}px)`:'none';
    ws.forEach((s,i)=>{const p=dec(t,T[i],T[i]+0.5);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*12)}px)`:'none',transform:`translateY(${f1((1-p)*16)}px)`});});
    if(ar){const p=dec(t,tAr,tAr+0.55);st(ar,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*8)}px)`:'none',transform:`translateY(${f1((1-p)*10)}px)`});}
  });
  return e;
}
const mark=(parent,w)=>{const e=M.el('div','jmark',`<img class="gl" src="assets_logo_m.png"><img class="m" src="assets_logo_m.png">`,parent);
  st(e,{width:w+'px',height:f1(w*1637/2145)+'px'});return {e,m:e.querySelector('.m'),gl:e.querySelector('.gl')};};

/* ---------------- the sample-data label: on through the app shots (k32-96) ---------------- */
const SAMPLE=M.el('div','rx-label','<span class="en">Sample data</span><span class="sep">·</span><span class="ar">بيانات تجريبية</span>',TXT);
M.track(t=>{if(!show(SAMPLE,inShot(t,T(32),T(96))))return;SAMPLE.style.opacity=f3(dec(t,T(32),T(32)+0.1));});


M.start();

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
    {n:4,k0:70,k1:84,cut:76,arrive:72,out:82},{n:5,k0:84,k1:96,cut:90,arrive:86,out:94}],   // ch4-5 rise over two beats, onto the glow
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
// a slow push on a whole shot (by amp, eased over [a, b]), centred on the frame: its cursor is in it, so presses stay on target
const pushShot=(sh,t,a,b,amp)=>st(sh.el,{transformOrigin:'960px 540px',transform:`scale(${(1+amp*ez.sin(P(t,a,b))).toFixed(4)})`});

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
  const ts=ws.map((_,i)=>o.at+i*(o.step??S8)), tAr=o.arAt??(ts[ts.length-1]+S8);
  M.track(t=>{
    if(!show(e,inShot(t,o.at-0.001,o.out)))return;
    const x=o.fade?io(t,o.fade[0],o.fade[1]):0;
    e.style.opacity=f3(1-x);e.style.filter=x>0?`blur(${f2(8*x)}px)`:'none';
    ws.forEach((s,i)=>{const p=dec(t,ts[i],ts[i]+0.5);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*12)}px)`:'none',transform:`translateY(${f1((1-p)*16)}px)`});});
    if(ar){const p=dec(t,tAr,tAr+0.55);st(ar,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*8)}px)`:'none',transform:`translateY(${f1((1-p)*10)}px)`});}
  });
  return e;
}
const mark=(parent,w)=>{const e=M.el('div','jmark',`<img class="gl" src="assets_logo_m.png"><img class="m" src="assets_logo_m.png">`,parent);
  st(e,{width:w+'px',height:f1(w*1637/2145)+'px'});return {e,m:e.querySelector('.m'),gl:e.querySelector('.gl')};};

/* ---------------- the sample-data label: on through the app shots (k32-96) ---------------- */
const SAMPLE=M.el('div','rx-label','<span class="en">Sample data</span><span class="sep">·</span><span class="ar">بيانات تجريبية</span>',TXT);
M.track(t=>{if(!show(SAMPLE,inShot(t,T(32),T(96))))return;SAMPLE.style.opacity=f3(dec(t,T(32),T(32)+0.1));});

/* ================= k0-24 hook and problem: the sources and the files adrift; the grey wait; they fly into the centre ================= */
const MK={x:960,y:540};                  // where the mark lands on k24
const SH1=shot(0,24), D1=SH1.d3;
const TL=[{x:300,y:230,z:-80,rx:-8,ry:18},{x:760,y:150,z:-340,rx:-12,ry:8},{x:1210,y:170,z:-60,rx:-10,ry:-10},
  {x:1660,y:260,z:-240,rx:-6,ry:-20},{x:250,y:830,z:-200,rx:10,ry:20},{x:700,y:910,z:-60,rx:14,ry:10}]
  .map((p,i)=>({...p,i,t0:T(0.2188+0.2188*i),el:M.el('div','k-tile m-glass',K.tile(K.SOURCES[i]),D1)}));
const FL=[['invoices_q3.xlsx',560,330,-120,0],['sales_by_branch_q3.csv',1360,318,-260,0],['ملخص مبيعات الربع الثالث.pdf',600,730,-200,1],['طلبات واتساب — سبتمبر',1330,712,-90,1]]
  .map(([n,x,y,z,rtl],j)=>({x,y,z,rx:0,ry:0,i:6+j,t0:T(1.3125+0.4375*j),
    el:M.el('div','jf',`${SK.ic('file',22,'#D9B8FF',2)}<span>${n}</span>`,D1)}));
FL.forEach((p,j)=>{if(j>=2)p.el.style.direction='rtl';});
// the gather (k22-24): one drifter per 16th starts its flight, each 1.4 beats long; the last lands before k24
const GSLOT=[4,0,7,2,9,5,1,3,6,8], GFLY=1.4;
[...TL,...FL].forEach((p,j)=>{p.f0=T(TM.problem.gather[0]+GSLOT[j]/16);p.ta=T(TM.problem.gather[0]+GSLOT[j]/16+GFLY);});
function driftBase(p,t){                 // adrift, then back into the dark behind the chat (k9.5-10.9)
  const pe=dec(t,p.t0,p.t0+1.1), pr=io(t,T(9.475),T(10.9));
  return {x:p.x+18*Math.sin(2*Math.PI*t/11+p.i*1.7), y:p.y+12*Math.cos(2*Math.PI*t/13+p.i*1.1), z:p.z-160*(1-pe)-520*pr,
    o:pe*(1-0.6*pr), bl:Math.min(10,Math.abs(p.z+150)/60)*(1-pr)+(1-pe)*10+2.4*pr, rx:p.rx+3*Math.sin(t*0.5+p.i), ry:p.ry+4*Math.sin(t*0.4+p.i*0.7)};
}
const drifters=[...TL.map(p=>({p,w:112,h:112,s:1.3})),...FL.map(p=>({p,w:0,h:48,s:1}))];
M.track(t=>{
  for(const {p,w,h,s} of drifters){
    const on=inShot(t,p.t0-0.02,p.ta+0.02)&&inShot(t,0,T(24));p.el.style.display=on?'':'none';if(!on)continue;
    const W=w||(p.W??=p.el.offsetWidth);
    let q=driftBase(p,t),sc=s;
    const u=P(t,p.f0,p.ta);
    if(u>0){                              // the pull: a curved flight into the mark, faster and smaller as it arrives
      const a=driftBase(p,p.f0),e=ez.inC(u),dx=MK.x-a.x,dy=MK.y-a.y,d=Math.hypot(dx,dy)||1,sw=150*Math.sin(Math.PI*u);
      q={x:lerp(a.x,MK.x,e)-dy/d*sw, y:lerp(a.y,MK.y,e)+dx/d*sw, z:lerp(a.z,0,e), o:Math.min(1,a.o+u*2.2)*(1-P(u,0.8,1)),
        bl:a.bl*(1-u), rx:a.rx*(1-e), ry:a.ry*(1-e)};
      sc=lerp(s,0.3,e);
    }
    st(p.el,{opacity:f3(q.o),filter:q.bl>0.3?`blur(${f2(q.bl)}px)`:'none',transform:T3(q.x,q.y,W,h,{z:q.z,rx:q.rx,ry:q.ry,s:sc})});
  }
});
jt({at:T(TM.hook.in),out:T(TM.hook.fade[1]),y:432,size:84,words:['Your',"company's",'data',{t:'is',d:1},{t:'everywhere.',d:1}],
  ar:'بيانات شركتك مبعثرة في كل مكان.',fade:[T(TM.hook.fade[0]),T(TM.hook.fade[1])]});

// the lenses: three drift apart and turn grey through the problem; on k24 a lens bursts out of the mark (k0-32)
paint(0,32,t=>{
  const K_TURN=T(24);
  if(t<K_TURN+0.6){
    const u=P(t,0,K_TURN), pa=dec(t,0.05,1.3), gy=io(t,T(9.475),T(10.9)), pal=mixPal(gy), gc=mixGlow(gy), out=1-P(t,K_TURN-0.05,K_TURN+0.55);
    if(out>0.002){
      lens(170-110*u,700+30*u,500,{a:pa*out,lx:0.2,ly:-0.1,pal,gc});lens(1780+90*u,560-20*u,540,{a:pa*out,lx:-0.2,ly:-0.1,pal,gc});
      lens(960+60*u,250-60*u,600*(1.05-0.08*u),{a:pa*out,lx:0.12,ly:-0.3,pal,gc});
    }
  }
  if(t>=K_TURN){const pb=ez.outC(P(t,K_TURN,K_TURN+0.9));lens(960,540,lerp(40,1010,pb)-14*P(t,K_TURN+0.9,T(32)),{lx:-0.05,ly:-0.12});
    orbits(t,P(t,K_TURN+0.5,K_TURN+1.6));}
});

// the waiting team chat (dull: a grey edge, no glow), with its clock running
const chat=M.el('div','ch-card',`<div class="hd"><i></i><span>TEAM CHAT&nbsp;&nbsp;·&nbsp;&nbsp;MONDAY 09:12</span></div>`+
  `<div class="q">وين وصل مخزون فرع الرياض؟</div><div class="ty"><i></i><i></i><i></i></div>`+
  `<div class="wt"><span>WAITING</span><b>·</b><span class="n">00:47</span></div><div class="wb"><i></i></div>`,D1);
st(chat,{width:'720px',height:'420px'});
const cQ=chat.querySelector('.q'),cTy=chat.querySelector('.ty'),cDots=[...cTy.children],cWt=chat.querySelector('.wt'),cN=chat.querySelector('.n'),
  cWb=chat.querySelector('.wb'),cWf=chat.querySelector('.wb i');
const PR=TM.problem, T_CIN=T(PR.chatIn), T_COUT=T(PR.chatOut);
const WSTEPS=Array.from({length:Math.round((PR.wait.to-PR.wait.from)/PR.wait.every)+1},(_,i)=>PR.wait.from+i*PR.wait.every);   // the WAITING counter steps
M.track(t=>{
  const on=t>=T_CIN-0.02&&t<T_COUT+0.9;chat.style.display=on?'':'none';if(!on)return;
  const pe=dec(t,T_CIN,T_CIN+1.2), x=inc(t,T_COUT,T_COUT+0.85);
  st(chat,{opacity:f3(pe*(1-x)),filter:x>0?`blur(${f2(10*x)}px)`:'none',
    transform:T3(1360,570+(1-pe)*320+x*300,720,420,{rx:lerp(30,6,pe)+22*x,ry:-16+4*P(t,T_CIN,T_COUT)})});
  const pq=dec(t,T(10.9875),T(10.9875)+0.55);st(cQ,{opacity:f3(pq),transform:`translateY(${f1((1-pq)*16)}px) scale(${f3(0.92+0.08*pq)})`});
  cTy.style.opacity=f3(dec(t,T(11.775),T(11.775)+0.45));
  cDots.forEach((d,i)=>d.style.transform=`translateY(${f1(-6*Math.max(0,Math.sin(2*Math.PI*2.3*t-i*0.9)))}px)`);   // 2.3 Hz: off the beat
  const pw=dec(t,T(12.225),T(12.225)+0.55);cWt.style.opacity=f3(pw);cWb.style.opacity=f3(pw);
  cN.textContent='00:'+(47+WSTEPS.filter(k=>FQ(t)>=T(k)).length);
  st(cWf,{width:f1(648*lerp(0.18,0.74,P(t,T(12.225),T_COUT)))+'px'});
});
jt({cls:'left',x:130,w:900,at:T(PR.lineIn),out:T(PR.fade[1]),y:318,size:60,step:S16*1.5,
  words:['When','you','need','a','quick','answer,','\n',{t:'your',d:1},{t:'system',d:1},{t:'makes',d:1},{t:'you',d:1},{t:'wait.',d:1}],
  ar:'حين تحتاج إجابة سريعة، يجعلك نظامك تنتظر.',arSize:36,fade:[T(PR.fade[0]),T(PR.fade[1])]});

/* ================= k24-32 the turn: the mark lands, a lens bursts out of it; "Marsad / changes that." ================= */
const MKe=mark(SCN,300);MKe.e.id='hw-mark';
const T_UP=T(TM.turn.hero[0]);           // the mark rises to the top as the hero comes in (the 48 s film's k17.3)
M.track(t=>{
  const K_TURN=T(TM.turn.mark);
  const on=inShot(t,T(PR.gather[0]),T(TM.turn.k1));MKe.e.style.display=on?'':'none';if(!on)return;
  // lands on the hit: in over 0.75 s, slowing into its size (never past it: no overshoot); its own glow gathers with
  // the tiles, blooms and settles
  const p=P(t,K_TURN,K_TURN+0.75), sc=t<K_TURN?0.86:0.86+0.14*ez.dec(p);
  const pu=io(t,T_UP,T_UP+1.1), x=lerp(MK.x,960,pu), y=lerp(MK.y,232,pu), s=sc*lerp(1,0.5,pu);
  st(MKe.e,{transform:`translate(${f1(x-150)}px,${f1(y-114.5)}px) scale(${f3(s)})`,opacity:f3(t<K_TURN?0:ez.dec(Math.min(1,p*1.6)))});
  const pre=0.35*io(t,T(PR.gather[0]),K_TURN), bloom=0.9*dec(t,K_TURN,K_TURN+0.3)*(1-0.55*io(t,K_TURN+0.4,K_TURN+2));
  MKe.gl.style.opacity=f3(t<K_TURN?pre:Math.max(bloom,0.35*(1-dec(t,K_TURN,K_TURN+0.3))));
  if(t<K_TURN){MKe.e.style.opacity='1';MKe.m.style.opacity='0';}else MKe.m.style.opacity='1';
});
const HR=M.el('div','jh',null,TXT);
const hE=[M.el('span','big e','Marsad',HR),M.el('span','big e','Marsad',HR)], hM=M.el('span','big m','Marsad',HR),
  hSm=M.el('span','sm','changes that.',HR), hAr=M.el('span','ar','مرصد يغيّر المعادلة.',HR);
let HW=0;
M.track(t=>{
  if(!show(HR,inShot(t,T(TM.turn.hero[0]),T(TM.turn.hero[1]))))return;
  if(!HW)HW=hM.offsetWidth;
  const X0=960-HW/2, Y0=388, push=1+0.03*P(t,T(26),T(32));
  HR.style.transformOrigin='960px 540px';HR.style.transform=`scale(${f3(push)})`;
  // the big word slides in from the left; two grey copies trail it and stay as a slight extrude
  const sx=t0=>-300*(1-dec(t,T(26.2)+t0,T(26.2)+t0+0.9)), pb=dec(t,T(26.2),T(26.2)+0.35);
  st(hM,{transform:`translate(${f1(X0+sx(0))}px,${Y0}px)`,opacity:f3(pb)});
  hE.forEach((e,i)=>st(e,{transform:`translate(${f1(X0+sx(0.08*(i+1))-9*(i+1))}px,${f1(Y0+3*(i+1))}px)`,opacity:f3(pb*(0.75-0.3*i))}));
  const ps=dec(t,T(27.4),T(27.4)+0.55);st(hSm,{left:f1(X0+HW-hSm.offsetWidth)+'px',top:'704px',opacity:f3(ps),filter:ps<1?`blur(${f2((1-ps)*10)}px)`:'none'});
  const pa=dec(t,T(28.2),T(28.2)+0.55);st(hAr,{left:f1(X0+4)+'px',top:'706px',opacity:f3(pa),filter:pa<1?`blur(${f2((1-pa)*10)}px)`:'none'});
});
M.punch(T(24),{amp:0.015});

/* ================= k32-56 chapters 1 and 2: Connect, Watch ================= */
// Each chapter shows the real page as a plate with a glowing rim; the part that proves it lifts out of its blanked slot
// (translateZ over the base, which is why a plate that carries parts has transform-style: preserve-3d).
const C1=TM.ch[0], C2=TM.ch[1], PGW=1440, PGH=805;        // a page in app px (the captures are 2880 x 1610, dpr 2)
const chapterLine=(c,words,ar)=>jt({y:40,size:50,arSize:38,at:T(c.k0+0.5),out:T(c.k1),words,ar,fade:[T(c.k1-1),T(c.k1)]});
chapterLine(C1,['Odoo,','your','files,','your','chats.',{t:'One',g:1},{t:'map.',g:1}],'Odoo وملفاتك ومحادثاتك… في خريطة واحدة.');
chapterLine(C2,['You','set','the','rules.',{t:'Marsad',g:1},{t:'watches.',g:1}],'أنت تضع القواعد… ومرصد يراقب.');
const lift=(e,l,z)=>st(e,{transform:`translateZ(${f1(z*l)}px)`,boxShadow:l>0.01?glowRim(0.9*l):'none'});

// ---- 1 A: Projects. The page swings in from the side (k32-34); its four file rows lift, one per 8th from k33 ----
const S1A=shot(C1.k0,C1.cut), K1A=1.1;
const PJ=plate(S1A.d3,IMG_APP+'projects-base.png',PGW,PGH,K1A,{cls:'rx-part hw-3d'});PJ.style.boxShadow=glowRim(0.85);
const FROWS=[0,1,2,3].map(i=>over(PJ,IMG_APP+`projects-f${i+1}.png`,[101,349+76*i,374,72],[0,0],K1A,'rx-sub'));
FROWS[1].dataset.threadIn=1;               // sales_by_branch_q3.csv (projects-f2.png)
M.track(t=>{
  if(!inShot(t,T(C1.k0),T(C1.cut)))return;
  const pe=dec(t,T(32),T(34)), u=P(t,T(32),T(C1.cut));
  st(PJ,{opacity:f3(dec(t,T(32),T(32)+0.45)),
    transform:T3(960+900*(1-pe)-30*u,610,PGW*K1A,PGH*K1A,{z:-1100*(1-pe),rx:lerp(10,6,u)+14*(1-pe),ry:lerp(-9,-5,u)+56*(1-pe)})});
  FROWS.forEach((f,i)=>lift(f,dec(t,T(33+0.5*i),T(33+0.5*i)+0.7),110));
});
paint(C1.k0,C1.cut,t=>{lens(1720+10*Math.sin(t*0.3),190,440,{lx:-0.15,ly:0.1});lens(120,940-8*Math.sin(t*0.25),390,{lx:0.2,ly:-0.2});});

// ---- 1 B: the knowledge map flies over as a tilted plate; its links light, then its neighbours one per 8th (k40-41.5) ----
// node boxes measured on map.png (app px): the customer «متاجر الواحة» and four neighbours; nothing lifts out of the map
const S1B=shot(C1.cut,C1.k1), K1B=1.2;
M.el('div','hw-fade',null,S1B.el);      // the map's own header fades into the dark under the line
const MAP=plate(S1B.d3,IMG_APP+'map.png',PGW,PGH,K1B,{cls:'rx-part'});MAP.style.boxShadow=glowRim(0.85);
const MB={hub:[546,520,79,40],inv1:[736,562,93,39],inv2:[632,695,92,39],wa:[460,695,172,39],doc:[365,562,162,39]};
const MAPN=[['INV-2291',MB.inv1],['INV-2318',MB.inv2],['طلب توريد عاجل — متاجر الواحة',MB.wa],['عقد توريد سنوي — متاجر الواحة',MB.doc]];
const mapSvg=document.createElementNS(NS,'svg');mapSvg.setAttribute('class','hw-links');mapSvg.setAttribute('viewBox',`0 0 ${PGW} ${PGH}`);
mapSvg.setAttribute('width',f1(PGW*K1B));mapSvg.setAttribute('height',f1(PGH*K1B));MAP.appendChild(mapSvg);
const outline=(label,b,pad)=>{const e=M.el('div','hw-outline',null,MAP);e.dataset.label=label;
  st(e,{left:f1((b[0]-pad)*K1B)+'px',top:f1((b[1]-pad)*K1B)+'px',width:f1((b[2]+2*pad)*K1B)+'px',height:f1((b[3]+2*pad)*K1B)+'px'});return e;};
const HUB=outline('متاجر الواحة',MB.hub,3);HUB.dataset.threadOut=1;
const NOUT=MAPN.map(([l,b])=>outline(l,b,3));
const edge=(b,to)=>{const cx=b[0]+b[2]/2,cy=b[1]+b[3]/2,dx=to[0]-cx,dy=to[1]-cy,s=Math.min(b[2]/2/Math.abs(dx||1e-6),b[3]/2/Math.abs(dy||1e-6));return [cx+dx*s,cy+dy*s];};
const ctr=b=>[b[0]+b[2]/2,b[1]+b[3]/2];
const mkLine=(a,b)=>{const p=sv(mapSvg,'path',{d:`M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}`,fill:'none',stroke:'#FFD9FA','stroke-width':2.4,'stroke-linecap':'round'});
  const L=p.getTotalLength();p.style.strokeDasharray=`${L} ${L}`;return {p,L};};
const RUN=mkLine([590,362],[587,519]);                   // the light enters along the link above the customer and runs down to it
const LNK=MAPN.map(([,b])=>mkLine(edge(MB.hub,ctr(b)),edge(b,ctr(MB.hub))));
M.track(t=>{
  if(!inShot(t,T(C1.cut),T(C1.k1)))return;
  const pe=dec(t,T(38),T(39.2)), u=P(t,T(38),T(C1.k1));
  st(MAP,{transform:T3(1110+700*(1-pe)-60*u,458+30*(1-pe),PGW*K1B,PGH*K1B,{z:-500*(1-pe),rx:lerp(18,12,u)+20*(1-pe),ry:lerp(-9,-6,u)-16*(1-pe)})});
  const pr=dec(t,T(38.5),T(39.5));
  RUN.p.style.strokeDashoffset=f1(RUN.L*(1-pr));RUN.p.style.opacity=f3(1-0.55*io(t,T(39.5),T(40.2)));
  st(HUB,{display:pr>0.001?'block':'none',opacity:f3(pr)});
  NOUT.forEach((o,i)=>{const k=40+0.5*i, pl=dec(t,T(k)-0.3,T(k)), po=dec(t,T(k),T(k)+0.25);
    LNK[i].p.style.strokeDashoffset=f1(LNK[i].L*(1-pl));LNK[i].p.style.opacity=f3(0.55+0.45*(1-io(t,T(k)+0.2,T(k)+1.2)));
    st(o,{display:po>0.001?'block':'none',opacity:f3(po)});});
});
paint(C1.cut,C1.k1,t=>{lens(960,2330,1420,{lx:0,ly:-0.1});haze(960,560,760,'150,40,220',0.14);});

// ---- 2 A: Monitoring rules. The page swings in (k44-46); the rule row lifts out of its slot and glows on k45 ----
const S2A=shot(C2.k0,C2.cut), K2A=1.2, RULE=[33,372.5,1118,61];
const MN=plate(S2A.d3,IMG_OWN+'monitors-base.png',PGW,PGH,K2A,{cls:'rx-part hw-3d'});MN.style.boxShadow=glowRim(0.85);
const RROW=over(MN,IMG_APP+'monitors-rule.png',RULE,[0,0],K2A,'rx-sub');RROW.dataset.threadIn=2;
M.track(t=>{
  if(!inShot(t,T(C2.k0),T(C2.cut)))return;
  const pe=dec(t,T(44),T(46)), u=P(t,T(44),T(C2.cut));
  st(MN,{opacity:f3(dec(t,T(44),T(44)+0.45)),
    transform:T3(960-900*(1-pe)+30*u,650,PGW*K2A,PGH*K2A,{z:-1100*(1-pe),rx:lerp(10,6,u)+14*(1-pe),ry:lerp(9,5,u)-56*(1-pe)})});
  lift(RROW,dec(t,T(45),T(45)+0.7),120);
});
paint(C2.k0,C2.cut,t=>{lens(250+10*Math.sin(t*0.3),230,450,{lx:0.15,ly:0.1});lens(1730,930-8*Math.sin(t*0.25),410,{lx:-0.2,ly:-0.2});});

// ---- 2 B: a closer framing of the page's top; the alert panel drops from the bell (k50.5-51.5) and settles at <= its capture ----
const S2B=shot(C2.cut,C2.k1), K2B=1.3, BELL=[66,12,40,40], POP=[66,60,384,145], PSET=1.45;
const MN2=plate(S2B.d3,IMG_OWN+'monitors-base.png',PGW,PGH,K2B,{cls:'rx-part hw-3d'});MN2.style.boxShadow=glowRim(0.85);
const RROW2=over(MN2,IMG_APP+'monitors-rule.png',RULE,[0,0],K2B,'rx-sub');           // the row stays lifted: its slot stays empty
const BGLOW=over(MN2,null,BELL,[0,0],K2B,'rx-sub rx-glow v');BGLOW.style.borderRadius=f1(20*K2B)+'px';
const BPOP=over(MN2,IMG_APP+'monitors-bell-pop.png',POP,[0,0],K2B,'rx-sub');BPOP.dataset.threadOut=2;
BPOP.style.transformOrigin=`${f1((86-POP[0])*K2B)}px ${f1((52-POP[1])*K2B)}px`;     // the bell's foot
M.track(t=>{
  if(!inShot(t,T(C2.cut),T(C2.k1)))return;
  const pe=dec(t,T(50),T(51)), u=P(t,T(50),T(C2.k1));
  st(MN2,{transform:T3(1300-60*u+240*(1-pe),680-20*(1-pe),PGW*K2B,PGH*K2B,{z:-300*(1-pe),rx:lerp(12,8,u)+8*(1-pe),ry:lerp(10,6,u)-14*(1-pe)})});
  lift(RROW2,1,60);RROW2.style.boxShadow=glowRim(0.35);
  const pb=dec(t,T(50.5),T(50.9));BGLOW.style.opacity=f3(pb*(1-io(t,T(51.5),T(52.5))));
  const pp=dec(t,T(50.5),T(51.5));
  st(BPOP,{display:pp>0.001?'':'none',opacity:f3(Math.min(1,pp*2.5)),boxShadow:glowRim(0.9*pp),
    transform:`translateZ(${f1(70*pp)}px) scale(${f3(lerp(0.12,PSET,pp))})`});
});
paint(C2.cut,C2.k1,t=>{lens(960,640,780,{lx:0.1,ly:-0.25});});


/* ================= k56-84 chapters 3 and 4: Recommend, Approve ================= */
const C3=TM.ch[2], C4=TM.ch[3];
chapterLine(C3,['What','Marsad','finds','becomes','a','decision.','\n',{t:'With',g:1},{t:'its',g:1},{t:'evidence.',g:1}],'ما يرصده مرصد يصبح قراراً… مع دليله.');
chapterLine(C4,['Approve','or','reject.',{t:'Your',g:1},{t:'call.',g:1}],'وافق أو ارفض… والقرار لك.');
const DCARD=[32,476,1120,206];            // the decision card in the Decisions page (app px)
const T_AP=T(TM.press[0].at), T_OKP=T(TM.press[1].at), PRE=0.15;     // the dialog rises on k73, «تم بنجاح» lands on k78; each press is 0.15 s before

// ---- 3 A: the Decisions page swings in from the right (k56-58); the card lifts out of its slot and comes forward on k57 ----
const S3A=shot(C3.k0,C3.cut), K3A=1.1;
M.el('div','hw-fade',null,S3A.el);
M.el('div','hw-fade-b',null,S3A.el);      // the next card down (Jeddah) stays soft under the strip; the Riyadh card ends above it
const DP=plate(S3A.d3,IMG_OWN+'decisions-base.png',PGW,PGH,K3A,{cls:'rx-part hw-3d'});DP.style.boxShadow=glowRim(0.85);
const DC=over(DP,IMG_SJ+'decisions-card.png',DCARD,[0,0],K3A,'rx-sub');DC.dataset.threadIn=3;
M.track(t=>{
  if(!inShot(t,T(C3.k0),T(C3.cut)))return;
  const pe=dec(t,T(56),T(58.2)), u=P(t,T(56),T(C3.cut));
  st(DP,{opacity:f3(dec(t,T(56),T(56)+0.45)),
    transform:T3(960+900*(1-pe)-30*u,600,PGW*K3A,PGH*K3A,{z:-1100*(1-pe),rx:lerp(10,6,u)+14*(1-pe),ry:lerp(-9,-5,u)+56*(1-pe)})});
  // the lift moves the same way as the page and the whoosh: right to left
  const pl=dec(t,T(57),T(57)+0.9), z=140*pl+40*P(t,T(58),T(C3.cut));
  st(DC,{transform:`translate3d(${f1(-44*pl-8*u)}px,${f1(-84*pl)}px,${f1(z)}px)`,boxShadow:pl>0.01?glowRim(0.9*pl):'none'});
});
paint(C3.k0,C3.cut,t=>{lens(1730+10*Math.sin(t*0.3),200,440,{lx:-0.15,ly:0.1});lens(160,930-8*Math.sin(t*0.25),400,{lx:0.2,ly:-0.2});});

// ---- 3 B: the card alone, large and nearly flat; its own evidence lights one per beat (k63, 64, 65, 66) ----
const S3B=shot(C3.cut,C3.k1), K3B=1.5, CPOS={x:960,y:640};
const C3B=plate(S3B.d3,IMG_SJ+'decisions-card.png',DCARD[2],DCARD[3],K3B,{cls:'rx-part'});C3B.style.boxShadow=glowRim(0.85);
// outline boxes measured on decisions-card.png (app px from the card's corner): the rule in the description, «3 كائن متأثر», the reason line, «ثقة 80%»
const EVB=[[476,88.4,619.2,16.6],[1028,115,66.6,14.6],[588.8,152.8,493.2,19.2],[905,21,61.8,25.8]];
const EVI=EVB.map(([x,y,w,h],i)=>{const e=M.el('div','hw-evidence',null,C3B),pad=4;e.dataset.i=i+1;
  st(e,{left:f1((x-pad)*K3B)+'px',top:f1((y-pad)*K3B)+'px',width:f1((w+2*pad)*K3B)+'px',height:f1((h+2*pad)*K3B)+'px'});return e;});
EVI[3].dataset.threadOut=3;
// the card's pose: nearly flat through chapter 3 (k62-70), settling flat by k72 (chapter 4 shot A continues it)
const cardPose=t=>({rx:lerp(6,2,P(t,T(62),T(70)))*(1-io(t,T(70),T(72))),ry:lerp(-4,0,P(t,T(62),T(70)))});
M.track(t=>{
  if(!inShot(t,T(C3.cut),T(C3.k1)))return;
  const pe=dec(t,T(62),T(62.6)), q=cardPose(t);
  st(C3B,{opacity:f3(dec(t,T(62),T(62)+0.35)),transform:T3(CPOS.x,CPOS.y+(1-pe)*24,DCARD[2]*K3B,DCARD[3]*K3B,{z:-160*(1-pe),rx:q.rx,ry:q.ry})});
  EVI.forEach((e,i)=>{const k=TM.evidence[i], on=dec(t,T(k),T(k)+0.25), last=i<3?io(t,T(TM.evidence[i+1]),T(TM.evidence[i+1])+0.4):0;
    st(e,{display:on>0.001?'block':'none',opacity:f3(on*(1-0.55*last))});});
});
paint(C3.cut,C3.k1,t=>{lens(960,700,860,{lx:0.1,ly:-0.25});haze(960,640,700,'150,40,220',0.12);});

// ---- 4 A: the card settles flat; the cursor presses «موافقة» 0.15 s before k73; the confirm dialog rises over the dimmed card ----
// one scene, two framings: shot B is the same scene pushed in by m about the frame's centre (m = 1 in shot A)
const FOC={x:960,y:540}, DLGC=1.55, MB4=2/DLGC;
const SC={card:{x:960,y:640,K:1.5},dlg:{x:960,y:560,K:DLGC}};
const frame=(p,m)=>({x:FOC.x+(p.x-FOC.x)*m,y:FOC.y+(p.y-FOC.y)*m});
const APR=[53,497,106.7,38], OKB=[521,506.5,153.1,44], DLG=[496,253.5,448,322], DONE=[496,359.5,448,110];
const sceneAt=(pt,box,origin,w,h,P0)=>({x:P0.x-w*P0.K/2+(box[0]-origin[0]+box[2]/2)*P0.K, y:P0.y-h*P0.K/2+(box[1]-origin[1]+box[3]/2)*P0.K});
const APRP=sceneAt(0,APR,DCARD,1120,206,SC.card), OKP=sceneAt(0,OKB,DLG,448,322,SC.dlg);
const dimOf=t=>1-0.55*dec(t,T_AP,T_AP+0.2);
// the cursor (scene px): in from the lower right, «موافقة», over to «تأكيد الموافقة», away after the second press
const curScene=t=>{
  const m1=io(t,T(71.3),T_AP-PRE-0.08), m2=io(t,T_AP+0.25,T_OKP-PRE-0.08), out=io(t,T_OKP+0.3,T_OKP+0.8);
  return {x:lerp(lerp(1700,APRP.x,m1),OKP.x,m2)+120*out, y:lerp(lerp(1010,APRP.y,m1),OKP.y,m2)+90*out, o:dec(t,T(71),T(71)+0.35)*(1-out)};
};
const cursorIn=(sh)=>{const e=M.el('div','jp-cur',CURSVG,sh.el);e.style.transformOrigin='10px 5px';e.style.zIndex='5';return e;};
const pressK=t=>Math.max(...[T_AP,T_OKP].map(b=>Math.sin(Math.PI*P(t,b-PRE-0.05,b-PRE+0.2))));
const placeCursor=(e,t,m)=>{const c=curScene(t), p=frame(c,m);
  st(e,{opacity:f3(c.o),transform:`translate(${f1(p.x-10)}px,${f1(p.y-5)}px) scale(${f3(1-0.12*pressK(t))})`});};

const S4A=shot(C4.k0,C4.cut);
const C4A=plate(S4A.d3,IMG_SJ+'decisions-card.png',DCARD[2],DCARD[3],SC.card.K,{cls:'rx-part'});C4A.style.boxShadow=glowRim(0.85);
const APV=over(C4A,null,APR,DCARD,SC.card.K,'rx-sub');APV.dataset.threadIn=4;APV.dataset.press='approve';
const D4A=plate(S4A.d3,IMG_SJ+'confirm-dialog.png',DLG[2],DLG[3],SC.dlg.K,{cls:'rx-part'});D4A.dataset.result='approve';D4A.style.boxShadow=glowRim(0.8);
const CUR4A=cursorIn(S4A);
M.track(t=>{
  if(!inShot(t,T(C4.k0),T(C4.cut)))return;
  pushShot(S4A,t,T(C4.arrive),T(C4.cut),0.025);                // from the thread's arrival: the k70 match cut and the rise stay still
  const q=cardPose(t);
  st(C4A,{opacity:f3(dimOf(t)),transform:T3(SC.card.x,SC.card.y,DCARD[2]*SC.card.K,DCARD[3]*SC.card.K,{rx:q.rx,ry:q.ry})});
  APV.style.boxShadow=`0 0 0 ${f2(2*dec(t,T(72),T(72.6)))}px rgba(255,217,250,${f3(0.8*dec(t,T(72),T(72.6)))})`;
  const pd=dec(t,T_AP,T_AP+0.22);
  st(D4A,{display:t>=T_AP?'':'none',opacity:f3(pd),transform:T3(SC.dlg.x,SC.dlg.y+(1-pd)*30,DLG[2]*SC.dlg.K,DLG[3]*SC.dlg.K,{s:0.94+0.06*pd})});
  placeCursor(CUR4A,t,1);
});
paint(C4.k0,C4.cut,t=>{lens(960,700,860,{lx:0.1,ly:-0.25});haze(960,640,700,'150,40,220',0.12);});

// ---- 4 B: closer on the dialog; the press on «تأكيد الموافقة» 0.15 s before k78; «تم بنجاح» lands with the app's green glow ----
const S4B=shot(C4.cut,C4.k1), FB=frame(SC.card,MB4), FD=frame(SC.dlg,MB4), KB=SC.card.K*MB4, KD=SC.dlg.K*MB4;
const C4B=plate(S4B.d3,IMG_SJ+'decisions-card.png',DCARD[2],DCARD[3],KB,{cls:'rx-part'});C4B.style.boxShadow=glowRim(0.85);
const C4BA=plate(S4B.d3,IMG_SJ+'after-card.png',DCARD[2],DCARD[3],KB,{cls:'rx-part'});C4BA.style.boxShadow=glowRim(0.85);   // the list already shows «موافق» behind the success
const D4B=plate(S4B.d3,IMG_SJ+'confirm-dialog.png',DLG[2],DLG[3],KD,{cls:'rx-part'});D4B.style.boxShadow=glowRim(0.8);
const OKV=over(D4B,null,OKB,DLG,KD,'rx-sub');OKV.dataset.press='confirm';
const DN=plate(S4B.d3,IMG_SJ+'done-dialog.png',DONE[2],DONE[3],KD,{cls:'rx-part'});DN.dataset.result='confirm';DN.dataset.threadOut=4;
const CUR4B=cursorIn(S4B);
M.track(t=>{
  if(!inShot(t,T(C4.cut),T(C4.k1)))return;
  pushShot(S4B,t,T(C4.cut),T(C4.k1),0.03);
  const done=t>=T_OKP, pt=dec(t,T_OKP,T_OKP+0.22), dim=dimOf(t);
  const cardTr=T3(FB.x,FB.y,DCARD[2]*KB,DCARD[3]*KB,{});
  st(C4B,{display:done?'none':'',opacity:f3(dim),transform:cardTr});st(C4BA,{display:done?'':'none',opacity:f3(dim),transform:cardTr});
  st(D4B,{display:done?'none':'',opacity:'1',transform:T3(FD.x,FD.y,DLG[2]*KD,DLG[3]*KD,{})});
  const ga=dec(t,T_OKP,T_OKP+0.35)*(1-0.4*io(t,T_OKP+0.8,T_OKP+2.2));            // the approval lands: the app's green glow
  st(DN,{display:done?'':'none',opacity:f3(pt),transform:T3(FD.x,FD.y,DONE[2]*KD,DONE[3]*KD,{s:0.94+0.06*pt}),
    boxShadow:`0 0 0 ${f2(2*ga)}px rgba(80,220,150,${f3(0.75*ga)}),0 0 ${f1(46*ga)}px ${f1(6*ga)}px rgba(11,180,100,${f3(0.55*ga)}),0 ${f1(24*ga)}px ${f1(50*ga)}px rgba(6,2,20,${f3(0.5*ga)})`});
  placeCursor(CUR4B,t,MB4);
});
paint(C4.cut,C4.k1,t=>{lens(960,700,860,{lx:0.1,ly:-0.25});haze(960,640,700,'150,40,220',0.12);});

/* ================= k84-96 chapter 5: Seal ================= */
const C5=TM.ch[4];
chapterLine(C5,['Every','decision,','sealed','in','its','\n',{t:'Decision',g:1},{t:'Passport.',g:1}],'وكل قرار يُختم في جواز القرار.');
const PASSB=[53,497,106.7,38], PASS=[672,1106], SEALB=[21,114,630,63.5];      // «جواز القرار» in the card; the passport modal; the seal's slot in it (app px)
const T_PP=T(TM.press[2].at);                                                  // the passport rises on k87, the press 0.15 s before
const IMG_PB=IMG_OWN+'passport-base.png', IMG_PS=IMG_OWN+'passport-seal.png';

// ---- 5 A: the approved card reads «موافق»; the cursor presses «جواز القرار» 0.15 s before k87; the passport rises as a cream page in perspective ----
const S5A=shot(C5.k0,C5.cut), CARD5={x:960,y:640,K:1.5}, KPA=0.6, PPOS={x:960,y:596};   // the lineage clears the strip
const C5A=plate(S5A.d3,IMG_SJ+'after-card.png',DCARD[2],DCARD[3],CARD5.K,{cls:'rx-part'});C5A.style.boxShadow=glowRim(0.85);
const PASSV=over(C5A,null,PASSB,DCARD,CARD5.K,'rx-sub');PASSV.dataset.threadIn=5;PASSV.dataset.press='passport';
const PASSBTN=sceneAt(0,PASSB,DCARD,DCARD[2],DCARD[3],CARD5);
const PA=plate(S5A.d3,IMG_PB,PASS[0],PASS[1],KPA,{cls:'rx-part rx-pass hw-3d',ppx:5});PA.dataset.result='passport';
over(PA,IMG_PS,SEALB,[0,0],KPA,'rx-sub',5);                                    // the seal sits flush in its slot
const CUR5=cursorIn(S5A);
const curScene5=t=>{
  const m=io(t,T(85.3),T_PP-PRE-0.08), out=io(t,T_PP+0.2,T_PP+0.7);
  return {x:lerp(1700,PASSBTN.x,m)+120*out, y:lerp(1010,PASSBTN.y,m)+90*out, o:dec(t,T(85),T(85.35))*(1-out)};
};
M.track(t=>{
  if(!inShot(t,T(C5.k0),T(C5.cut)))return;
  pushShot(S5A,t,T(C5.arrive),T(C5.cut),0.025);                // from the thread's arrival on «جواز القرار»
  st(C5A,{opacity:f3(1-0.55*dec(t,T_PP,T_PP+0.25)),transform:T3(CARD5.x,CARD5.y,DCARD[2]*CARD5.K,DCARD[3]*CARD5.K,{})});
  PASSV.style.boxShadow=`0 0 0 ${f2(2*dec(t,T(86),T(86.6)))}px rgba(255,217,250,${f3(0.8*dec(t,T(86),T(86.6)))})`;
  // the page rises and swings in from the left, the way the whoosh pans (left to right)
  const pp=dec(t,T(TM.passportRise[0]),T(TM.passportRise[1])), op=dec(t,T_PP,T_PP+0.4), u=P(t,T_PP,T(C5.cut));
  st(PA,{display:t>=T_PP-0.02?'':'none',opacity:f3(op),
    transform:T3(PPOS.x-380*(1-pp)+20*u,PPOS.y+130*(1-pp),PASS[0]*KPA,PASS[1]*KPA,{z:-520*(1-pp),rx:8+16*(1-pp),ry:-5-36*(1-pp)})});
  const c=curScene5(t), pk=Math.sin(Math.PI*P(t,T_PP-PRE-0.05,T_PP-PRE+0.2));
  st(CUR5,{opacity:f3(c.o),transform:`translate(${f1(c.x-10)}px,${f1(c.y-5)}px) scale(${f3(1-0.12*pk)})`});
});
paint(C5.k0,C5.cut,t=>{lens(960,700,860,{lx:0.1,ly:-0.25});haze(960,640,700,'150,40,220',0.12);});

// ---- 5 B: closer on the passport's top; the seal lifts the furthest of anything in the film (k91-92) and glows green from k92 ----
const S5B=shot(C5.cut,C5.k1), KPB=1.2, PBP={x:960,y:968};
const PB=plate(S5B.d3,IMG_PB,PASS[0],PASS[1],KPB,{cls:'rx-part rx-pass hw-3d',ppx:5});
const SEAL=over(PB,IMG_PS,SEALB,[0,0],KPB,'rx-sub',5);SEAL.dataset.threadOut=5;
M.el('div','hw-fade-b',null,S5B.el);                                           // the lower rows (the approver's reason) stay soft
M.track(t=>{
  if(!inShot(t,T(C5.cut),T(C5.k1)))return;
  const u=P(t,T(C5.cut),T(C5.k1));
  st(PB,{transform:T3(PBP.x,PBP.y-30*u,PASS[0]*KPB,PASS[1]*KPB,{rx:lerp(9,6,u),ry:lerp(-6,-3,u)})});
  const l=dec(t,T(TM.seal[0]),T(TM.seal[1])), ga=dec(t,T(TM.seal[1]),T(TM.seal[1])+0.6);
  const green=ga>0.002?`0 0 0 ${f2(2*ga)}px rgba(80,220,150,${f3(0.8*ga)}),0 0 ${f1(56*ga)}px ${f1(8*ga)}px rgba(11,180,100,${f3(0.6*ga)}),0 ${f1(24*ga)}px ${f1(50*ga)}px rgba(6,2,20,${f3(0.5*ga)})`:'';
  const rim=l*(1-ga)>0.01?glowRim(0.9*l*(1-ga)):'';
  st(SEAL,{transform:`translate3d(0,${f1(-30*l)}px,${f1(360*l)}px)`,boxShadow:[rim,green].filter(Boolean).join(',')||'none'});
});
paint(C5.cut,C5.k1,t=>{lens(960,700,860,{lx:0.1,ly:-0.25});haze(960,640,700,'150,40,220',0.12);});

/* ================= k96-104 the breath: a quiet horizon lens, one line ================= */
paint(TM.breath.k0,TM.breath.k1,t=>lens(960,2600,1650,{a:0.55}));
jt({at:T(TM.breath.lineIn),out:T(TM.breath.k1),y:352,size:84,arSize:44,words:['Marsad','watches.',{t:'You',g:1},{t:'decide.',g:1}],ar:'مرصد يراقب. وأنت تقرّر.',
  fade:[T(TM.breath.fade[0]),T(TM.breath.fade[1])]});

/* ================= k104-116 the end: the 48 s film's, with K = k104 ================= */
const K_END=T(TM.end.k0);
paint(TM.end.k0,TM.end.k1,t=>haze(960,540,1000,'150,40,220',0.16*P(t,K_END,K_END+0.5)));   // a soft haze behind the capsule (the 48 s film's)
jt({at:K_END+0.25,out:T(108),y:466,size:64,step:S16,words:['Book','your','demo.'],ar:'احجز عرضك التجريبي.',arSize:40,fade:[T(107),T(107.6)]}).style.zIndex='2';   // over the capsule
const CAP=M.el('div','jcap','<span>marsadnasl.com</span>',TXT), capT=CAP.firstChild;
const MKE=M.el('img','jmk',null,TXT);MKE.src='assets_logo_m.png';
const BOOK=M.el('div','jbook',`<span>Book your demo</span><span class="sep">·</span><span class="ar">احجز عرضك التجريبي</span>`,TXT);
const FTR=M.el('div','jft','NASL TECHNOLOGIES&nbsp;&nbsp;·&nbsp;&nbsp;RIYADH',TXT);
M.track(t=>{                              // on the hit a wide capsule blooms round "Book your demo.", then shrinks to the URL
  const on=t>=K_END;[CAP,MKE,BOOK,FTR].forEach(e=>show(e,on));if(!on)return;
  const pin=dec(t,K_END,K_END+0.55), ps=dec(t,T(107),T(108)+0.3), k=1-ps;
  const w=lerp(lerp(420,1320,pin),760,ps), h=lerp(lerp(300,380,pin),150,ps), cy=lerp(540,560,dec(t,T(109),T(110)));
  st(CAP,{width:f1(w)+'px',height:f1(h)+'px',transform:`translate(${f1(960-w/2)}px,${f1(cy-h/2)}px)`,opacity:f3(P(t,K_END,K_END+0.3)),
    boxShadow:`inset 0 0 0 2px rgba(255,215,250,0.95),inset 0 0 ${f1(16+12*k)}px ${f1(5+5*k)}px rgba(214,70,240,0.85),`+
      `inset 0 0 ${f1(46+54*k)}px ${f1(14+20*k)}px rgba(110,30,200,0.55),0 0 ${f1(26+16*k)}px 3px rgba(214,70,240,0.5),0 0 ${f1(70+40*k)}px 10px rgba(122,40,220,0.3)`});
  const pt=dec(t,T(107.8),T(107.8)+0.5);st(capT,{opacity:f3(pt),filter:pt<1?`blur(${f2((1-pt)*8)}px)`:'none'});
  const pm=dec(t,T(109),T(109)+0.8);st(MKE,{opacity:f3(pm),transform:`translate(865px,${f1(262+(1-pm)*16)}px) scale(${f3(0.92+0.08*pm)})`});
  const pb=dec(t,T(109.75),T(109.75)+0.7);st(BOOK,{top:'700px',opacity:f3(pb),transform:`translateY(${f1((1-pb)*14)}px)`});
  st(FTR,{opacity:f3(0.55*dec(t,T(110.5),T(110.5)+0.8))});
});
M.punch(K_END,{amp:0.015});

/* ================= k28-98 the step strip and the thread: what joins the chapters ================= */
// The strip: the five steps as small pills (number, English, Arabic) joined by a thin line, read left to right; no heading,
// the pills' own words only (spec 5.5). They light one per 8th under the hero (k28-30) and glide to the foot (k30.5-32),
// the four ahead dimming as they go; through the chapters the current step is filled, the past ones keep a lit edge, the
// rest are grey. In each chapter's last beat a light runs along the line to the next pill, which lights on the cut. All
// five light on k96; the strip leaves k97-98. It sits in the camera like everything else: at the foot its bottom is at
// y 1021, which the camera's slow 1.2 % push carries to the frame's 1022.6 at k32 and 1025.8 at k96, inside the 54 px margin.
const STEPS=[['1','Connect','الربط'],['2','Watch','المراقبة'],['3','Recommend','التوصية'],['4','Approve','الموافقة'],['5','Seal','الختم']];
const STRIP=M.el('div',null,STEPS.map(([n,en,ar],i)=>(i?'<i class="sg"></i>':'')+
  `<span class="hw-pill"><b class="f"></b><span class="n">${n}</span><span class="en">${en}</span><span class="ar">${ar}</span></span>`).join('')+'<i class="lt"></i>',STR);
STRIP.id='hw-strip';
const PILL=[...STRIP.querySelectorAll('.hw-pill')], PFILL=PILL.map(p=>p.querySelector('.f')), SLT=STRIP.querySelector('.lt');
const TU=TM.turn, BR=TM.breath, PH=25;                       // PH: half a pill's height
const UNDER={y:840,s:1.25}, FOOT={y:1021-PH,s:1};            // the strip's centre y and scale: under the hero, at the foot
const chapterAt=t=>TM.ch.find(c=>t>=T(c.k0)&&t<T(c.k1));
let SW=0, PX=null;                                           // the strip's width and each pill's [left, right] in it, measured once shown
M.track(t=>{
  const g=ez.sin(P(t,T(TU.shrink[0]),T(TU.shrink[1])));      // the glide to the foot (ez.sin: a gentle peak speed, quality-bar)
  // each pill: on / past (the classes), and how lit it shows (the fill's opacity; the text whitens with it), set at every t
  const c=chapterAt(t), lit=k=>dec(t,T(k),T(k)+0.3);
  PILL.forEach((p,i)=>{
    let on,past=false,f;
    if(t<T(TM.ch[0].k0)){const ahead=i>0?1-g:1;                 // the turn: lit one per 8th; the four ahead dim as the strip glides down
      on=t>=T(TU.pills[i])&&ahead>=0.5;f=lit(TU.pills[i])*ahead;}
    else if(c){const n=c.n-1;on=i===n;past=i<n;              // a chapter: its step lights on the cut, the one before keeps its edge
      f=i===n?(n===0?1:lit(c.k0)):i===n-1?1-lit(c.k0):0;}
    else{on=true;past=i<4;f=i===4?1:lit(BR.pillsLit);}       // the breath: all five lit (the four past ones keep their edge)
    p.classList.toggle('on',on);p.classList.toggle('past',past);
    PFILL[i].style.opacity=f3(f);p.style.color=`rgba(244,241,250,${f3(lerp(past?0.82:0.42,1,f))})`;
  });
  if(!show(STRIP,inShot(t,T(TU.pills[0]),T(BR.stripOut[1]))))return;
  if(!SW){SW=STRIP.offsetWidth;PX=PILL.map(p=>[p.offsetLeft,p.offsetLeft+p.offsetWidth]);}
  const y=lerp(UNDER.y,FOOT.y,g), s=lerp(UNDER.s,FOOT.s,g);
  const pin=dec(t,T(TU.pills[0]),T(TU.pills[0])+0.4), out=io(t,T(BR.stripOut[0]),T(BR.stripOut[1]));
  st(STRIP,{opacity:f3(pin*(1-out)),filter:out>0?`blur(${f2(6*out)}px)`:'none',
    transform:`translate(${f1(960-SW/2)}px,${f1(y-PH+16*(1-pin))}px) scale(${f3(s)})`});
  // the light: from pill n's right edge to pill n+1's left edge in chapter n's last beat (n = 1-4), arriving on the cut
  const lc=TM.ch.find(h=>h.n<5&&t>=T(h.k1-1)&&t<T(h.k1));
  if(lc){const u=P(t,T(lc.k1-1),T(lc.k1));
    st(SLT,{display:'block',opacity:f3(Math.sin(Math.PI*u)),transform:`translate(${f1(lerp(PX[lc.n-1][1],PX[lc.n][0],ez.ioC(u)))}px,${PH}px)`});}
  else SLT.style.display='none';
});

// The thread: a glowing line in the gradient words' colours with a bright head. In each chapter's first beat (chapters 4-5:
// its first two) it rises from the lit pill into the part the chapter lifts, and its tail catches up within the next beat; in
// its last beats it runs down from the chapter's result into the pill, and in chapters 1-4 the strip's light carries it on.
// It moves one way: up, down, along.
// Each frame it reads where the pill and the part are, relative to its own layer, so the camera's drift and punches cancel
// (this track is registered after every shot's track, so the parts are already placed for this frame).
const TSV=svgLayer(THR);TSV.classList.add('hw-thread');
TSV.innerHTML=`<defs><linearGradient id="hw-tg" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#DE0DFF"/>`+
  `<stop offset="0.55" stop-color="#F29BFF"/><stop offset="1" stop-color="#FFD9FA"/></linearGradient><radialGradient id="hw-th">`+
  `<stop offset="0" stop-color="#FFF6FD"/><stop offset="0.35" stop-color="#FFD9FA" stop-opacity="0.8"/><stop offset="1" stop-color="#DE0DFF" stop-opacity="0"/>`+
  `</radialGradient>${GLOW}</defs><path id="hw-thread" stroke="url(#hw-tg)" filter="url(#jglw)"/>`+
  `<g id="hw-thread-head"><circle r="16" fill="url(#hw-th)"/><circle r="4.5" fill="#FFFFFF" filter="url(#jglw)"/></g>`;
const THD=TSV.querySelector('#hw-thread'), THH=TSV.querySelector('#hw-thread-head'), TGR=TSV.querySelector('#hw-tg');
M.track(t=>{
  const c=chapterAt(t), ph=!c?null:t<T(c.arrive+1)?'up':t>=T(c.out)&&t<T(c.out+1.75)?'down':null;
  if(!show(TSV,!!ph))return;
  const L=THR.getBoundingClientRect(), K=1920/L.width;
  const where=(e,top)=>{const r=e.getBoundingClientRect();return {x:((r.left+r.right)/2-L.left)*K,y:((top?r.top:(r.top+r.bottom)/2)-L.top)*K};};
  const pill=where(PILL[c.n-1],true);
  // in chapters 1-4 the descent lands on the pill's top-right corner, 18 px in, so the strip's light leaves about 30 px from it
  const corner=e=>{const r=e.getBoundingClientRect();return {x:(r.right-L.left)*K-18,y:(r.top-L.top)*K};};
  let A,Z,p,q,o;                                              // from A to Z; head and tail as fractions of the path; the head's opacity
  const sn=(a,b)=>ez.sin(P(t,a,b));                           // the descent and the tails: ez.sin, a gentle peak speed (quality-bar)
  // chapters 1-3: the rise eases in and arrives at 0.6x its average speed (2.4s^2 - 1.4s^3): their parts are still settling
  // downward at `arrive` (2-5 px a frame), and a head that came to rest on them would sink with them; this one keeps rising.
  // Chapters 4-5: the buttons stand still, so the head rises over two beats with ez.sin and comes to rest on the button as it
  // starts to glow (k72, k86); head and line fade within half a beat, before the cursor arrives
  const rise=s=>s*s*(2.4-1.4*s), late=c.n>3;
  if(ph==='up'){A=pill;Z=where(document.querySelector(`[data-thread-in="${c.n}"]`));
    p=(late?ez.sin:rise)(P(t,T(c.k0),T(c.arrive)));q=sn(T(c.arrive),T(c.arrive+1));
    o=dec(t,T(c.k0),T(c.k0)+0.15)*(1-(late?io(t,T(c.arrive),T(c.arrive+0.5)):io(t,T(c.arrive)+0.1,T(c.arrive+1))));}
  else{A=where(document.querySelector(`[data-thread-out="${c.n}"]`));Z=c.n<5?corner(PILL[c.n-1]):pill;
    p=sn(T(c.out),T(c.out+1));q=sn(T(c.out+1),T(c.out+1.75));o=dec(t,T(c.out),T(c.out)+0.15)*(1-io(t,T(c.out+1),T(c.out+1.6)));}
  const my=(A.y+Z.y)/2;                                       // leaves A and meets Z vertically: y and x both run one way along it
  THD.setAttribute('d',`M${f1(A.x)} ${f1(A.y)} C${f1(A.x)} ${f1(my)} ${f1(Z.x)} ${f1(my)} ${f1(Z.x)} ${f1(Z.y)}`);
  const len=THD.getTotalLength(), hd=THD.getPointAtLength(p*len), tl=THD.getPointAtLength(q*len);
  st(THD,{strokeDasharray:`${f1((p-q)*len)} ${f1(2*len+10)}`,strokeDashoffset:f1(-q*len),opacity:f3(late&&ph==='up'?o:Math.min(1,o*4))});
  [['x1',tl.x],['y1',tl.y],['x2',hd.x],['y2',hd.y]].forEach(([a,v])=>TGR.setAttribute(a,f1(v)));
  THH.setAttribute('transform',`translate(${f1(hd.x)} ${f1(hd.y)})`);THH.style.opacity=f3(o);
});

M.start();

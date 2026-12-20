/* Marsad — Teaser, "The Observatory" (15 s, no UI). 9:16 first, plus a 16:9 copy, from this one file.
   Spec: docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md
   Plan: docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md
   The track is Lily J, "Other World" (140 BPM), played from 0 s: B(k) = 0.615 + 0.42857·k s.
     0.2–1.9   a dark sky of tiny lights fades in with the first swell: the company's data
     3.0–6.5   one light blinks, in pairs, off the beat: "Something just changed." · «شيء تغيّر للتو.»
     4.9–7.0   a ring of light glides in with the second swell and comes to rest around it
     7.5–9.0   in the silence five lines draw from it to five lights, a constellation: "Marsad saw it." · «مرصد رآه.»
     9.19      the hit: the ring folds into the Marsad mark (no overshoot, no punch) and the constellation fades
     10.9–15   marsadnasl.com and NASL TECHNOLOGIES · RIYADH, held to the last frame
   Rules: the main theme's exact values; no UI of any kind; nothing pulses on the beat; no shake, whip, spin or flash;
   English first with a natural Arabic sentence under it (PlexAR ≥ 36 px); in 9:16 all text and the mark stay inside
   x 90–990, y 250–1520 (social apps cover the rest). Everything on the canvas is a pure function of t on window.SKY,
   which check.js reads. */

/* ---------------- timing (film beats) and layout ---------------- */
const TM={sky:{in:[-1,3]},blink:{peaks:[5.5,6.25,8.5,9.25,11.5,12.25,13.75],steady:[15,16]},
  line1:{at:5.5,out:13},ring:{in:10,rest:15},con:{at:16,step:0.6,each:1.25},
  line2:{at:16,out:24},mark:{hit:20,land:[20,21.5]},end:{url:24,fade:[20,22]}};
window.TIMING=TM;
window.CUTS=[];                                   // one continuous shot
const L16={MK:[960,500],ringR:64,markW:230,ringStart:[-420,260],
  con:[[-380,-110],[-230,150],[170,170],[350,-40],[60,-175]],conBand:[300,700],lineY:110,en:76,ar:40,urlY:720,footY:976};   // footY: the 48 s film's (1000 ran past the margin with the push-in)
const L916={MK:[540,880],ringR:72,markW:300,ringStart:[-300,520],
  con:[[-330,-170],[-200,170],[190,150],[340,-60],[50,-300]],conBand:[520,1090],lineY:330,en:62,ar:40,urlY:1120,footY:1450};
const LAY=M.pick(L16,L916);
// no text shows at t = 0, so nothing would ask for these faces before the first line: load them now, before the
// renderer's document.fonts.ready
for(const f of ['500 76px Inter','500 40px PlexAR','600 17px JBMono'])document.fonts.load(f);

/* ---------------- helpers (the 48 s film's, films/style-jupiter/film.js, sized to M.W × M.H) ---------------- */
const W=M.W, H=M.H;
const B=M.B, S8=M.S8, ez=M.ez, P=M.P, st=M.st, lerp=M.lerp;
const f1=x=>(+x).toFixed(1), f2=x=>(+x).toFixed(2), f3=x=>(+x).toFixed(3);
const dec=(t,a,b)=>ez.dec(P(t,a,b)), io=(t,a,b)=>ez.ioC(P(t,a,b));
const show=(e,v)=>{e.style.display=v?'':'none';return v;};
const inShot=(t,a,b)=>t>=a&&t<b;
const NS='http://www.w3.org/2000/svg';
function sv(parent,tag,at){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);parent.appendChild(e);return e;}
function svgLayer(parent){const s=document.createElementNS(NS,'svg');s.setAttribute('class','jp-svg');s.setAttribute('width',W);s.setAttribute('height',H);parent.appendChild(s);return s;}
const GLOW=`<filter id="jglw" filterUnits="userSpaceOnUse" x="-200" y="-200" width="${W+400}" height="${H+400}"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
// film.css is the 48 s film's (1920 × 1080): its stage, line and footer widths follow the format here
document.head.appendChild(Object.assign(document.createElement('style'),
  {textContent:`.jp-stage{width:${W}px;height:${H}px}.jt,.jft{width:${W}px}`}));

/* ---------------- the stage: near black, drifting dust, everything else painted on one canvas ---------------- */
const BGL=M.layer('under'), TXT=M.layer('over');
const stage=M.el('div','jp-stage',null,BGL);
const cv=M.el('canvas',null,null,stage);cv.width=W;cv.height=H;const g=cv.getContext('2d');
// a lens: dark body, the rim brightening from indigo through violet and magenta to pink-white
const RIM=[[0,'#06050E'],[0.5,'#0A0717'],[0.7,'#150A31'],[0.82,'#2F1068'],[0.91,'#6420B8'],[0.965,'#BD3BE8'],[0.99,'#FF9BF0'],[1,'#FFD9FA']];
const RING=[[0,'rgba(0,0,0,0)'],[0.78,'rgba(40,12,90,0)'],[0.9,'rgba(90,26,170,0.35)'],[0.96,'rgba(180,55,230,0.75)'],[0.99,'rgba(255,160,240,0.95)'],[1,'rgba(255,215,250,0.6)']];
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
  g.fillStyle=gr;g.fillRect(0,0,W,H);}
// dust: fine specks drifting up, each twinkling slowly (0.1-0.3 Hz, never on the beat)
const DUST=[];{const r=M.mulberry(77);for(let i=0;i<170;i++)DUST.push({x:r()*W,y:r()*H,s:0.8+r()*1.9,vx:(r()-0.35)*7,vy:-(2+r()*8),ph:r()*6.3,f:0.4+r()*0.6});}
function dust(t,a){const WW=W+20,HH=H+20;for(const d of DUST){const x=((d.x+d.vx*t)%WW+WW)%WW-10, y=((d.y+d.vy*t)%HH+HH)%HH-10,
  tw=0.55+0.45*Math.sin(t*d.f*2+d.ph);g.fillStyle=`rgba(236,214,255,${f3(a*tw*0.55)})`;g.fillRect(x,y,d.s,d.s);}}
// the painters: paint(k0, k1, fn) runs fn(t) every frame while B(k0) ≤ t ≤ B(k1), in the order registered
const PAINT=[];
const paint=(k0,k1,fn)=>{PAINT.push({a:B(k0),b:B(k1),fn});};
M.track(t=>{
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.fillStyle='#06050E';g.fillRect(0,0,W,H);
  for(const p of PAINT)if(t>=p.a&&t<=p.b)p.fn(t);
  dust(t,0.5);
});

/* ---------------- type: words blur in (they keep their places), the Arabic after them ---------------- */
function jt(o){
  const e=M.el('div','jt'+(o.cls?' '+o.cls:''),null,TXT);st(e,{top:o.y+'px'});
  if(o.x!=null)st(e,{left:o.x+'px',width:(o.w??W-o.x)+'px'});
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

/* ================= the sky (k−1 to the end): the company's data as tiny lights, one of which changes ================= */
// LIGHTS: the ordinary lights first, then the odd light (ODD, fixed on MK), then the five constellation lights (CON).
// A light at (x, y) at time t0 drifts at (vx, vy) px/s, faster the nearer it is (z from 0.3, far, to 1, near). The
// constellation's lights sit exactly on LAY.con while the lines draw (t0 = TC) and drift less than 0.05 px a frame.
const SKY=(()=>{
  const r=M.mulberry(2026), [mx,my]=LAY.MK, conP=LAY.con.map(([dx,dy])=>[mx+dx,my+dy]), TAU=2*Math.PI;
  const TC=B(TM.con.at+2*TM.con.step+TM.con.each/2);
  const LIGHTS=[];
  while(LIGHTS.length<234){                       // keep a clear field round the odd light and the constellation's lights
    const x=r()*W, y=r()*H, u=r(), z=0.3+0.7*u*u, s=1.1+1.5*r(), ph=r()*TAU, pd=3+4*r(), vx=(r()-0.5)*7*z, vy=(r()-0.5)*5*z;
    if(Math.hypot(x-mx,y-my)<80||conP.some(([cx,cy])=>Math.hypot(x-cx,y-cy)<36))continue;
    LIGHTS.push({x,y,z,s,ph,pd,vx,vy,t0:0});
  }
  const ODD=LIGHTS.length;LIGHTS.push({x:mx,y:my,z:1,s:2.6,ph:0,pd:5,vx:0,vy:0,t0:0});
  const CON=conP.map(([x,y])=>{LIGHTS.push({x,y,z:0.9,s:2.4,ph:r()*TAU,pd:3+4*r(),vx:(r()-0.5)*1.6,vy:(r()-0.5)*1.6,t0:TC});return LIGHTS.length-1;});
  const ramp=t=>dec(t,B(TM.sky.in[0]),B(TM.sky.in[1]));
  const PEAKS=TM.blink.peaks.map(B);
  // one blink: up to 1 in 0.08 s, back down in 0.35 s, peaking on its own (off-beat) time
  const env=d=>d<-0.08||d>0.35?0:d<0?ez.sin((d+0.08)/0.08):1-ez.dec(d/0.35);
  const blink=t=>Math.max(0,...PEAKS.map(p=>env(t-p)));
  const base=z=>0.16+0.62*(z-0.3)/0.7;
  // the constellation: line n draws from the odd light to CON[n] over its own beats; lineA is the lines' fade
  const lineP=(n,t)=>{const k=TM.con.at+TM.con.step*n;return ez.ioC(P(t,B(k),B(k+TM.con.each)));};
  const lineA=t=>1-dec(t,B(TM.end.fade[0]),B(TM.end.fade[1]));    // the lines fade as the mark lands
  const fold=t=>dec(t,B(TM.mark.hit),B(TM.mark.hit+1));            // the ring folding into the mark
  function lightAt(i,t){
    const L=LIGHTS[i], x=L.x+L.vx*(t-L.t0), y=L.y+L.vy*(t-L.t0), n=i-ODD-1;
    let b=i===ODD?Math.max(0.55+0.45*blink(t),lerp(0.55,1,ez.dec(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1])))))
      :base(L.z)*(0.85+0.15*Math.sin(TAU*t/L.pd+L.ph));          // a slow twinkle, 3-7 s, never on the beat
    if(n>=0)b+=0.3*P(lineP(n,t),0.8,1)*lineA(t);                   // a constellation light brightens as its line arrives
    // from the hit the odd light goes into the mark, and every other light dims to 60 % with the lines' fade
    b*=i===ODD?1-fold(t):lerp(1,0.6,1-lineA(t));
    return {x,y,b:Math.min(1,b*ramp(t))};
  }
  // the ring glides in with the second swell, its radius easing from 1.5x to 1x, and comes to rest on the odd light;
  // on the hit it widens to the mark's half width as it fades
  function ringAt(t){
    const [mx,my]=LAY.MK, [dx,dy]=LAY.ringStart, p=P(t,B(TM.ring.in),B(TM.ring.rest)), e=ez.sin(p), f=fold(t);
    return {x:lerp(mx+dx,mx,e),y:lerp(my+dy,my,e),r:lerp(lerp(1.5*LAY.ringR,LAY.ringR,ez.dec(p)),LAY.markW/2,f),
      a:dec(t,B(TM.ring.in),B(TM.ring.in+1))*(1-f)};
  }
  const linesAt=t=>CON.map((j,n)=>({i:ODD,j,p:lineP(n,t),a:lineA(t)}));
  return {LIGHTS,ODD,CON,lightAt,ringAt,linesAt};
})();
window.SKY=SKY;
const C_FAR=[242,155,255];                        // far lights lean to #F29BFF, near ones to white
function drawSky(t){
  const {LIGHTS,ODD}=SKY;
  for(let i=0;i<LIGHTS.length;i++){
    if(i===ODD)continue;
    const L=LIGHTS[i], p=SKY.lightAt(i,t);if(p.b<0.004)continue;
    const u=(L.z-0.3)/0.7, c=C_FAR.map(v=>Math.round(v+(255-v)*u)).join(','), rr=Math.max(0.6,L.s*L.z);
    if(L.z>0.75){g.fillStyle=`rgba(${c},${f3(0.16*p.b)})`;g.beginPath();g.arc(p.x,p.y,rr*3.2,0,2*Math.PI);g.fill();}
    g.fillStyle=`rgba(${c},${f3(p.b)})`;g.beginPath();g.arc(p.x,p.y,rr,0,2*Math.PI);g.fill();
  }
  // the odd light: the gradient's colours, with a small haze that grows with its brightness
  const o=SKY.lightAt(ODD,t);if(o.b<0.004)return;
  const k=Math.max(0,(o.b-0.55)/0.45);            // 0 at rest, 1 at a blink's peak and once it holds steady
  haze(o.x,o.y,26+40*k,'222,13,255',(0.1+0.34*k)*Math.min(1,o.b/0.55));
  g.fillStyle=`rgba(242,155,255,${f3(0.55*o.b)})`;g.beginPath();g.arc(o.x,o.y,4.6+2.2*k,0,2*Math.PI);g.fill();
  g.fillStyle=`rgba(255,217,250,${f3(o.b)})`;g.beginPath();g.arc(o.x,o.y,2.4+0.8*k,0,2*Math.PI);g.fill();
}
paint(-1.5,34,drawSky);

/* ================= k5.5–13: line 1, over the blinks ================= */
jt({at:B(TM.line1.at),out:B(TM.line1.out),fade:[B(TM.line1.out)-0.6,B(TM.line1.out)],y:LAY.lineY,size:LAY.en,arSize:LAY.ar,
  words:['Something','just','changed.'],ar:'شيء تغيّر للتو.'});

/* ================= k10–24: the ring glides in and rests; in the silence five lines draw out, a constellation ================= */
// each line runs from just outside the ring to just short of its light, in the brand gradient with a soft glow; it is
// drawn between the two lights' current positions every frame, so it follows them as they drift
function drawLines(t){
  for(const {i,j,p,a} of SKY.linesAt(t)){
    if(p<=0||a<=0.002)continue;
    const o=SKY.lightAt(i,t), f=SKY.lightAt(j,t), d=Math.hypot(f.x-o.x,f.y-o.y), ux=(f.x-o.x)/d, uy=(f.y-o.y)/d;
    const a0=LAY.ringR+8, a1=d-6, e=lerp(a0,a1,p);
    const gr=g.createLinearGradient(o.x+ux*a0,o.y+uy*a0,o.x+ux*a1,o.y+uy*a1);
    gr.addColorStop(0,'#DE0DFF');gr.addColorStop(0.7,'#F29BFF');gr.addColorStop(1,'#FFD9FA');
    g.save();g.globalAlpha=a;g.strokeStyle=gr;g.lineWidth=1.5;g.lineCap='round';g.shadowColor='rgba(222,13,255,0.85)';g.shadowBlur=7;
    g.beginPath();g.moveTo(o.x+ux*a0,o.y+uy*a0);g.lineTo(o.x+ux*e,o.y+uy*e);g.stroke();
    if(p<1){g.shadowBlur=0;g.fillStyle=`rgba(255,217,250,${f3(0.9*a)})`;g.beginPath();g.arc(o.x+ux*e,o.y+uy*e,1.8,0,2*Math.PI);g.fill();}
    g.restore();
  }
}
function drawRing(t){const r=SKY.ringAt(t);if(r.a>0.002)ring(r.x,r.y,r.r,r.a);}
paint(TM.con.at,34,drawLines);
paint(TM.ring.in,34,drawRing);
jt({at:B(TM.line2.at),out:B(TM.line2.out),fade:[B(TM.line2.out)-0.5,B(TM.line2.out)],y:LAY.lineY,size:LAY.en,arSize:LAY.ar,
  words:['Marsad',{t:'saw',g:1},{t:'it.',g:1}],ar:'مرصد رآه.'});

/* ================= k20 to the end: the ring folds into the mark; marsadnasl.com and the footer hold to the last frame ================= */
// the mark lands as in the 48 s film: in with the ring's fold, slowing into its size and never past it (no overshoot,
// no punch); its own glow blooms on the hit and settles
const MKE=mark(TXT,LAY.markW);MKE.e.classList.add('tz-mark');
const MW=LAY.markW, MH=MW*1637/2145;
M.track(t=>{
  const k=TM.mark, s=0.86+0.14*ez.dec(P(t,B(k.land[0]),B(k.land[1])));
  st(MKE.e,{transform:`translate(${f1(LAY.MK[0]-MW/2)}px,${f1(LAY.MK[1]-MH/2)}px) scale(${f3(s)})`,opacity:f3(dec(t,B(k.hit),B(k.hit+1)))});
  MKE.gl.style.opacity=f3(0.9*dec(t,B(k.hit),B(k.hit)+0.3)*(1-0.55*io(t,B(k.hit)+0.4,B(k.hit)+2)));
});
function drawMarkHaze(t){const a=dec(t,B(TM.mark.hit),B(TM.mark.hit+1));if(a>0.002)haze(LAY.MK[0],LAY.MK[1],1.5*LAY.markW,'150,40,220',0.16*a);}
paint(TM.mark.hit,34,drawMarkHaze);
// the 48 s film's end capsule at its settled size, and its footer (at 55 % there: here in its colour, so the element
// itself is fully shown)
const CAP=M.el('div','jcap tz-url','<span>marsadnasl.com</span>',TXT), CW=760, CH=150;
const FTR=M.el('div','jft tz-foot','NASL TECHNOLOGIES&nbsp;&nbsp;·&nbsp;&nbsp;RIYADH',TXT);
st(CAP,{width:CW+'px',height:CH+'px'});st(FTR,{top:LAY.footY+'px',color:'rgba(244,241,250,0.55)'});
M.track(t=>{
  const on=t>=B(TM.end.url);show(CAP,on);show(FTR,on);if(!on)return;
  const p=dec(t,B(TM.end.url),B(TM.end.url)+0.6);
  st(CAP,{opacity:f3(p),transform:`translate(${f1(W/2-CW/2)}px,${f1(LAY.urlY-CH/2+(1-p)*12)}px)`});
  st(FTR,{opacity:f3(p),transform:`translateY(${f1((1-p)*10)}px)`});
});

M.start();

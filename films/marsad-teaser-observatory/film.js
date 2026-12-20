/* Marsad — Teaser, "The Observatory" (15 s, no UI). 9:16 first, plus a 16:9 copy, from this one file.
   Spec: docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md
   Plan: docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md
   The track is the music of the user's clip (2026-12-20; it has no voices), 158.66 BPM, played from 4.44 s and faded
   in over 1.5 s: B(k) = 0.12601 + 0.37817·k s.
     0.1–1.8   a real night sky fades in with the music (fine stars, the Milky Way, a purple aurora either side), and
               over the stars the company's data, scattered as in the user's second clip: glittering shelves, dotted
               columns, streaks, glints and broken pixels of light, many along the odd light's level
     3.0–6.6   one light blinks, in pairs, off the beat and three beats apart (never at the same place in the bar),
               flaring each time in the clip's soft cross, which peaks with it:
               "Something just changed." · «شيء تغيّر للتو.»
     5.0–7.3   a ring of light glides in with the second swell and comes to rest around it; the cross holds
     7.7–9.1   in the music's breakdown five lines draw from it to five lights, a constellation: "Marsad saw it." · «مرصد رآه.»
     9.20      the hit, as the bass comes back: the ring folds into the Marsad mark (no overshoot, no punch) and the
               constellation fades
     10.7–15   marsadnasl.com (on the next strong kick) and NASL TECHNOLOGIES · RIYADH, held to the last frame
   Rules: the main theme's exact values; no UI of any kind; nothing pulses on the beat; no shake, whip, spin or flash;
   English first with a natural Arabic sentence under it (PlexAR ≥ 36 px); in 9:16 all text and the mark stay inside
   x 90–990, y 250–1520 (social apps cover the rest). Everything on the canvas is a pure function of t on window.SKY,
   which check.js reads. */

/* ---------------- timing (film beats) and layout ---------------- */
const TM={sky:{in:[0,4.5]},blink:{peaks:[7.5,8.25,10.5,11.25,13.5,14.25,16.5,17.25],steady:[19,20]},
  line1:{at:7.5,out:16},ring:{in:13,rest:19},con:{at:20,step:0.6,each:1.25},
  line2:{at:20,out:28.5},mark:{hit:24,land:[24,25.5]},end:{url:28,fade:[24,26]}};
window.TIMING=TM;
window.CUTS=[];                                   // one continuous shot
const L16={MK:[960,500],ringR:64,markW:230,ringStart:[-420,260],
  con:[[-380,-110],[-230,150],[170,170],[350,-40],[60,-175]],conBand:[300,700],lineY:110,en:76,ar:40,urlY:720,footY:976,
  band:[[1500,1080],[480,0]],bandW:150,aur:{ch:[0.26,0.84],rIn:90,rOut:300},
  axis:[26,20],cross:[760,170,150],glitter:[14,6,130,340],dataOff:[[0,30,1920,270],[540,625,1380,815],[640,941,1280,1011]]};   // footY: the 48 s film's (1000 ran past the margin with the push-in)
const L916={MK:[540,880],ringR:72,markW:300,ringStart:[-300,520],
  con:[[-330,-170],[-200,170],[190,150],[340,-60],[50,-300]],conBand:[520,1090],lineY:330,en:62,ar:40,urlY:1120,footY:1450,
  band:[[1000,1920],[80,0]],bandW:150,aur:{ch:[0.2,0.8],rIn:90,rOut:320},
  axis:[26,20],cross:[470,300,180],glitter:[12,6,120,280],dataOff:[[0,250,1080,500],[120,1025,960,1215],[220,1415,860,1485]]};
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
// the film's last beat and one more, so a painter given KEND runs to the last frame at any tempo
const KEND=(DEMO.duration-B(0))/(B(1)-B(0))+1;
M.track(t=>{
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.fillStyle='#06050E';g.fillRect(0,0,W,H);
  for(const p of PAINT)if(t>=p.a&&t<=p.b)p.fn(t);
  dust(t,0.5*SKY.ramp(t));                       // the dust comes up with the sky (the first frame is black)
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

/* ================= the sky (k−1 to the end): a real night sky, a purple aurora, and the company's data as lights ================= */
// The user's sky (2026-12-20). Stars like their first reference, a real night sky: thousands of fine, crisp points that
// never move and a faint Milky Way with dark dust lanes. Over them a purple aurora like their second reference: nebula
// clouds from deep indigo through violet and magenta to pink-white cores, here flowing slowly (calm, as the theme asks)
// round a dark middle that keeps the odd light, the constellation and the type clear.
//   STARC  the fine stars (FIELD), drawn once at full size     BANDC  the Milky Way's glow, drawn once at half size
//   TEXA, TEXB  two cloud textures drawn once at half size, that drift, turn and breathe under MASK, a fixed matte
// LIGHTS are the brighter stars, the company's data: the ordinary lights first, then the odd light (ODD, fixed on MK),
// then the five constellation lights (CON). A light at (x, y) at time t0 drifts at (vx, vy) px/s, a little faster the
// nearer it is (z from 0.3, far, to 1, near). The constellation's lights sit exactly on LAY.con while the lines draw
// (t0 = TC) and drift less than 0.05 px a frame.
const NZ=(()=>{const r=M.mulberry(4242),P=new Uint8Array(512),V=new Float32Array(256);
  for(let i=0;i<256;i++){P[i]=i;V[i]=r();}
  for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1)),k=P[i];P[i]=P[j];P[j]=k;}
  for(let i=0;i<256;i++)P[i+256]=P[i];
  function n(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,X=xi&255,Y=yi&255,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),
    p0=P[X],p1=P[X+1],a=V[P[p0+Y]],b=V[P[p1+Y]],c=V[P[p0+Y+1]],d=V[P[p1+Y+1]];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
  // fractal value noise, 0-1: each octave doubled and turned about 37° (no grid lines)
  function fbm(x,y,o){let s=0,a=0.5,w=0;for(let i=0;i<o;i++){s+=a*n(x,y);w+=a;const nx=1.6*x+1.2*y+3.1;y=-1.2*x+1.6*y+1.7;x=nx;a*=0.5;}return s/w;}
  return {fbm};})();
const sm=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u);};
const canvasOf=im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').putImageData(im,0,0);return c;};
// the Milky Way at a screen point: its profile across the band (pr), its clumps (cl) and its dark dust lanes (ln)
function bandAt(X,Y){
  const [[ax,ay],[bx,by]]=LAY.band, dx=bx-ax, dy=by-ay, len=Math.hypot(dx,dy), s=((X-ax)*dx+(Y-ay)*dy)/(len*len), d=((X-ax)*dy-(Y-ay)*dx)/len;
  const sg=LAY.bandW*(0.75+0.6*NZ.fbm(s*2.3+7.3,0.5,2)), pr=Math.exp(-0.5*(d/sg)*(d/sg));
  const cl=NZ.fbm(X/170+11,Y/170-5,5), q=(d-0.25*sg)/(0.6*sg);
  const ln=sm(0.8,0.95,1-Math.abs(2*NZ.fbm(X/120+3,Y/120-2,4)-1))*Math.exp(-0.5*q*q);
  return {pr,cl,ln};
}
const BANDC=(()=>{const bw=Math.ceil(W/2),bh=Math.ceil(H/2),im=new ImageData(bw,bh),D=im.data;
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const {pr,cl,ln}=bandAt(2*x+1,2*y+1),I=0.26*pr*(0.35+1.1*cl*cl)*(1-0.85*ln),i=4*(y*bw+x);
    D[i]=Math.round(lerp(60,118,cl)*I);D[i+1]=Math.round(lerp(44,80,cl)*I);D[i+2]=Math.round(lerp(78,112,cl)*I);D[i+3]=255;}
  return canvasOf(im);})();
// the fine stars: integer pixel positions, so each is one crisp point; most are faint, a quarter are bright; colours
// as in a real sky (mostly white, some blue-white, a few warm); the band holds more of them, its lanes hide some
const FIELD=[];
const STARC=(()=>{
  const r=M.mulberry(1977), [mx,my]=LAY.MK, conP=LAY.con.map(([dx,dy])=>[mx+dx,my+dy]);
  const COL=[[214,216,255],[255,255,255],[255,244,228],[255,224,194],[255,198,180]], CW=[0.3,0.45,0.17,0.07,0.01];
  const pick=u=>{let k=0,s=CW[0];while(u>s&&k<4)s+=CW[++k];return COL[k];};
  while(FIELD.length<8000){
    const x=Math.floor(r()*W), y=Math.floor(r()*H), u=r(), v=r(), w=r(), bd=bandAt(x+0.5,y+0.5);
    if(FIELD.length>=5600&&v>bd.pr*(0.5+0.8*bd.cl)*(1-0.8*bd.ln))continue;          // the band's own stars
    let b=u*u*(1-0.5*bd.ln);
    const dm=Math.hypot(x+0.5-mx,y+0.5-my);
    if(dm<22)continue;
    if(dm<90)b=Math.min(b,0.1);                                                       // the odd light stands alone
    if(conP.some(([cx,cy])=>Math.hypot(x+0.5-cx,y+0.5-cy)<26))b=Math.min(b,0.18);     // so do the constellation's
    FIELD.push({x,y,b,c:pick(w)});
  }
  const im=new ImageData(W,H), D=im.data;
  const px=(x,y,c,a)=>{if(x<0||y<0||x>=W||y>=H)return;const i=4*(y*W+x),a8=Math.round(255*Math.min(1,a));if(a8<=D[i+3])return;
    D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=a8;};
  for(const {x,y,b,c} of FIELD){px(x,y,c,b);
    if(b>0.3){const h=0.3*b;px(x-1,y,c,h);px(x+1,y,c,h);px(x,y-1,c,h);px(x,y+1,c,h);}
    if(b>0.55){const h=0.11*b;px(x-1,y-1,c,h);px(x+1,y-1,c,h);px(x-1,y+1,c,h);px(x+1,y+1,c,h);}}
  const cs=canvasOf(im), sg=cs.getContext('2d');sg.globalCompositeOperation='lighter';
  for(const {x,y,b,c} of FIELD)if(b>0.86){const gr=sg.createRadialGradient(x+0.5,y+0.5,0,x+0.5,y+0.5,4);
    gr.addColorStop(0,`rgba(${c},${f3(0.22*b)})`);gr.addColorStop(1,`rgba(${c},0)`);sg.fillStyle=gr;sg.fillRect(x-4,y-4,9,9);}
  return cs;})();
// a cloud texture, tw × th texels with features about S texels across: gently domain-warped fractal noise (soft,
// billowing shapes, not marbled veins), its density the lo-hi percentiles of the field, eased so most of a cloud is dim
// and only its heart bright; colour by broad patches from blue-violet to magenta, deep indigo at the thin edges, brand
// pink and a lighter pink in the hearts, soft dark lanes; then the clouds' own glow (a blurred copy) laid over
// them, as in a photograph of a nebula
function nebula(seed,tw,th,S,warp,lo,hi,glow){
  const N=tw*th, f=new Float32Array(N), h=new Float32Array(N), ln=new Float32Array(N), o=seed*17.31;
  for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const px=x/S+o, py=y/S-0.7*o, i=y*tw+x;
    const q0=NZ.fbm(px,py,4), q1=NZ.fbm(px+5.2,py+1.3,4);
    f[i]=NZ.fbm(px+warp*q0,py+warp*q1,6); h[i]=sm(0.35,0.65,NZ.fbm(0.55*px+9.1,0.55*py-4.4,3));
    ln[i]=NZ.fbm(2.4*px+1.5*q1,2.4*py+1.5*q0,4);}
  const srt=Float32Array.from(f.filter((_,i)=>i%7===0)).sort(), a=srt[Math.floor(lo*srt.length)], b=srt[Math.floor(hi*srt.length)];
  const C0=[26,11,61], CB=[74,52,214], CM=[198,52,232], CP=[230,104,250], CW=[250,140,250];
  const im=new ImageData(tw,th), D=im.data;
  for(let i=0;i<N;i++){const v=Math.pow(Math.min(1,Math.max(0,(f[i]-a)/(b-a))),1.35);
    const ch=[0,1,2].map(k=>lerp(CB[k],CM[k],h[i]));
    const c=v<0.35?C0.map(k=>k*v/0.35):v<0.7?C0.map((k,n)=>lerp(k,ch[n],(v-0.35)/0.35)):v<0.92?ch.map((k,n)=>lerp(k,CP[n],(v-0.7)/0.22))
      :CP.map((k,n)=>lerp(k,CW[n],(v-0.92)/0.08));
    const lane=1-0.55*sm(0.7,0.9,1-Math.abs(2*ln[i]-1))*sm(0.2,0.6,v);
    for(let n=0;n<3;n++)D[4*i+n]=Math.round(c[n]*lane);
    D[4*i+3]=255;}
  const cv=canvasOf(im), x=cv.getContext('2d'), gl=document.createElement('canvas');gl.width=tw;gl.height=th;
  const gx=gl.getContext('2d');gx.filter='blur(14px)';gx.drawImage(cv,0,0);
  x.globalCompositeOperation='lighter';x.globalAlpha=glow;x.drawImage(gl,0,0);
  return cv;
}
const TSW=1.36*W, TSH=1.36*H, TTW=Math.ceil(TSW/2), TTH=Math.ceil(TSH/2);     // the textures cover the frame as they move
const TEXA=nebula(3,TTW,TTH,300,1.6,0.22,0.97,0.3), TEXB=nebula(8,TTW,TTH,170,2.2,0.5,0.995,0.25);
// the matte: the clouds stand as two walls, left and right, and part down the middle, where the type, the odd light,
// the constellation and the end card live (as in the reference, a channel of open sky between them); each wall's edge
// wanders with height and bulges in and out, a faint veil of cloud crosses the channel, and the sky right round the
// odd light is clear
const MASK=(()=>{const mw=Math.ceil(W/2),mh=Math.ceil(H/2),im=new ImageData(mw,mh),D=im.data,A=LAY.aur,[mx,my]=LAY.MK;
  for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const X=2*x+1,Y=2*y+1,side=X<W/2?0:1;
    const u=Math.abs(X-W/2)/(W/2)+0.3*(NZ.fbm(Y/420+3.3+7*side,0.5+side,3)-0.5)+0.5*(NZ.fbm(X/520+21,Y/520+5,3)-0.5);
    const r=sm(A.rIn,A.rOut,Math.hypot(X-mx,Y-my));
    let e=sm(A.ch[0],A.ch[1],u)*r;
    e=Math.max(sm(0.05,0.9,e+0.3*(NZ.fbm(X/300+40,Y/300-12,3)-0.5)),0.1*r);   // and a faint veil over the channel
    D[4*(y*mw+x)+3]=Math.round(255*e);}
  return canvasOf(im);})();
const SKY=(()=>{
  const r=M.mulberry(2026), [mx,my]=LAY.MK, conP=LAY.con.map(([dx,dy])=>[mx+dx,my+dy]), TAU=2*Math.PI;
  const TC=B(TM.con.at+2*TM.con.step+TM.con.each/2);
  const LIGHTS=[];
  while(LIGHTS.length<234){                       // keep a clear field round the odd light and the constellation's lights
    const x=r()*W, y=r()*H, u=r(), z=0.3+0.7*u*u, s=1.1+1.5*r(), ph=r()*TAU, pd=3+4*r(), vx=(r()-0.5)*2.4*z, vy=(r()-0.5)*1.8*z;
    if(Math.hypot(x-mx,y-my)<80||conP.some(([cx,cy])=>Math.hypot(x-cx,y-cy)<36))continue;
    LIGHTS.push({x,y,z,s,ph,pd,vx,vy,t0:0});
  }
  const ODD=LIGHTS.length;LIGHTS.push({x:mx,y:my,z:1,s:2.6,ph:0,pd:5,vx:0,vy:0,t0:0});
  const CON=conP.map(([x,y])=>{LIGHTS.push({x,y,z:0.9,s:2.4,ph:r()*TAU,pd:3+4*r(),vx:(r()-0.5)*1.6,vy:(r()-0.5)*1.6,t0:TC});return LIGHTS.length-1;});
  // the data, scattered as in the user's second clip (2026-12-20), over the stars: fragments of light (short streaks,
  // most of them level or upright, glints, broken pixels, points), over a third of them along the odd light's axes
  // like the clip's debris along its cross; clear of the odd light, the constellation's lights and the text. Its own
  // seed, so the stars stay exactly where they were
  const rd=M.mulberry(1984), DATA=[], IRI=[[140,225,255],[255,160,235],[150,150,255],[255,225,200]];
  const off=(x,y)=>LAY.dataOff.some(([x0,y0,x1,y1])=>x>=x0&&x<=x1&&y>=y0&&y<=y1);
  const onBeat=t=>{const k=(t-B(0))/(B(1)-B(0));return Math.abs(k-Math.round(k))<0.18;};
  const glintTimes=[];
  while(DATA.length<190){
    const u=rd(), band=u<0.22?'h':u<0.38?'v':null;
    const x=band==='v'?mx+(rd()-0.5)*2*LAY.axis[1]:rd()*W, y=band==='h'?my+(rd()-0.5)*2*LAY.axis[0]:rd()*H;
    const kind=(v=>v<0.56?'dash':v<0.7?'glint':v<0.85?'chip':'dot')(rd()), z=0.35+0.65*rd();
    const level=rd()<(band==='h'?0.85:band==='v'?0.15:0.58), axial=band?true:rd()<0.82;
    const ang=kind==='dash'?(axial?(level?0:90)+(rd()-0.5)*4:rd()*180):0;
    const len=kind==='dash'?Math.round(5+30*rd()**1.8):kind==='glint'?Math.round(5+9*rd()):0;
    const c=rd(), col=c<0.62?[226,204,255].map(v=>Math.round(v+(255-v)*z)):IRI[c<0.76?0:c<0.9?1:c<0.96?2:3];
    const chroma=kind==='dash'&&rd()<0.22;
    const bits=kind==='chip'?Array.from({length:2+Math.floor(4*rd())},()=>[Math.round((rd()-0.5)*11),Math.round((rd()-0.5)*11),1.5+1.3*rd(),
      (rd()<0.5?IRI[Math.floor(rd()*3)]:[230,215,255]).join(','),(0.5+0.5*rd()).toFixed(2)]):null;
    const ph=rd()*TAU, pd=1.6+3.4*rd(), vx=(rd()-0.5)*2*z, vy=(rd()-0.5)*1.5*z, ng=(v=>v<0.42?0:v<0.87?1:2)(rd());
    if(Math.hypot(x-mx,y-my)<96||conP.some(([cx,cy])=>Math.hypot(x-cx,y-cy)<44)||off(x,y)||x<4||x>W-4||y<4||y>H-4)continue;
    // a glint or two each, off the beat, never more than four within 0.15 s of each other
    const glints=[];
    for(let n=0,tries=0;n<ng&&tries<40;tries++){const tg=B(TM.sky.in[1])+(14.6-B(TM.sky.in[1]))*rd();
      if(onBeat(tg)||glintTimes.filter(v=>Math.abs(v-tg)<=0.15).length>=4||glints.some(v=>Math.abs(v-tg)<1))continue;
      glints.push(tg);glintTimes.push(tg);n++;}
    DATA.push({kind,x,y,z,ang,len,col,chroma,bits,ph,pd,vx,vy,glints});
  }
  // the clip's glitter: flat shelves of tiny specks with a sharp lower edge, most a little above or below the odd
  // light's level (the clip's swarms along its cross's level arm), and dotted columns beside its upright arm; clear of
  // the text, the odd light and the constellation's lights. Each shimmers by crossing over between two sets of specks
  const rc=M.mulberry(777), CLUSTERS=[], GLIT=[[230,215,255],[230,215,255],[140,225,255],[120,200,255],[150,160,255],[255,160,235],[255,215,150]];
  const clear=(x,y,w,h)=>{const x0=x-w/2,y0=y-h/2,x1=x+w/2,y1=y+h/2;
    return [[x0,y0],[x1,y0],[x0,y1],[x1,y1],[x,y]].every(([px,py])=>Math.hypot(px-mx,py-my)>=130)
      &&!LAY.dataOff.some(([a0,b0,a1,b1])=>x1>a0-12&&x0<a1+12&&y1>b0-12&&y0<b1+12)
      &&conP.every(([cx,cy])=>cx<x0-30||cx>x1+30||cy<y0-30||cy>y1+30)&&x0>8&&x1<W-8&&y0>8&&y1<H-8;};
  const apart=(x,y,w,h,m)=>CLUSTERS.every(c=>Math.abs(c.x-x)>=(c.w+w)/2+m||Math.abs(c.y-y)>=(c.h+h)/2+m);
  const specks=(kind,w,h)=>{const n=kind==='shelf'?Math.max(40,Math.round(w*h*0.04)):Math.max(24,Math.round(h*0.35)), out=[];
    // a shelf's top edge rises and falls along it (two slow bumps), its lower edge stays straight
    const b1=rc()*TAU, b2=rc()*TAU, top=sx=>0.45+0.55*(0.5+0.25*Math.sin(TAU*1.3*sx/w+b1)+0.25*Math.sin(TAU*2.7*sx/w+b2));
    for(let i=0;i<n;i++){const u=rc(), sx=kind==='shelf'?(rc()-0.5)*w:(rc()-0.5)*3, sy=kind==='shelf'?h/2-h*top(sx)*u*u:(rc()-0.5)*h;
      const fade=kind==='shelf'?Math.pow(1-u*u,0.8)*Math.pow(Math.sin(Math.PI*(sx/w+0.5)),0.5):Math.pow(Math.sin(Math.PI*(sy/h+0.5)),0.6);
      out.push([sx,sy,1+0.8*rc(),GLIT[Math.floor(rc()*GLIT.length)].join(','),+(fade*(0.5+0.5*rc())).toFixed(2),rc()<0.5?0:1]);}
    return out;};
  // half of them along the odd light's level first (where the text leaves room), then the rest anywhere
  for(let tries=0;CLUSTERS.length<LAY.glitter[0]&&tries<8000;tries++){
    const w=LAY.glitter[2]+(LAY.glitter[3]-LAY.glitter[2])*rc(), h=18+40*rc(), near=CLUSTERS.length<Math.ceil(LAY.glitter[0]/2);
    const x=rc()*W, y=near?my+(rc()<0.5?-1:1)*(130+100*rc()):rc()*H;
    if(!clear(x,y,w,h)||!apart(x,y,w,h,20))continue;
    CLUSTERS.push({kind:'shelf',x,y,w,h,specks:specks('shelf',w,h),base:0.6+0.3*rc(),pd:1.2+1.0*rc(),ph:rc()*TAU,vx:(rc()-0.5)*1.6,vy:(rc()-0.5)*0.8});
  }
  for(let tries=0;CLUSTERS.length<LAY.glitter[0]+LAY.glitter[1]&&tries<4000;tries++){
    const w=6, h=60+120*rc(), x=mx+(rc()<0.5?-1:1)*(30+90*rc()), y=rc()*H;
    if(!clear(x,y,w,h)||!apart(x,y,w,h,16))continue;
    CLUSTERS.push({kind:'column',x,y,w,h,specks:specks('column',w,h),base:0.45+0.3*rc(),pd:1.2+1.0*rc(),ph:rc()*TAU,vx:(rc()-0.5)*0.6,vy:(rc()-0.5)*1.2});
  }
  const ramp=t=>dec(t,B(TM.sky.in[0]),B(TM.sky.in[1]));
  const PEAKS=TM.blink.peaks.map(B);
  // one blink: up to 1 in 0.2 s (with its flare), back down in 0.35 s, peaking on its own (off-beat) time
  const env=d=>d<-0.2||d>0.35?0:d<0?ez.sin((d+0.2)/0.2):1-ez.dec(d/0.35);
  const blink=t=>Math.max(0,...PEAKS.map(p=>env(t-p)));
  const base=z=>0.16+0.62*(z-0.3)/0.7;
  // the constellation: line n draws from the odd light to CON[n] over its own beats; lineA is the lines' fade
  const lineP=(n,t)=>{const k=TM.con.at+TM.con.step*n;return ez.ioC(P(t,B(k),B(k+TM.con.each)));};
  const lineA=t=>1-dec(t,B(TM.end.fade[0]),B(TM.end.fade[1]));    // the lines fade as the mark lands
  const fold=t=>dec(t,B(TM.mark.hit),B(TM.mark.hit+1));            // the ring folding into the mark
  const dim=t=>lerp(1,0.6,1-lineA(t));                             // the sky dims to 60 % with the lines' fade
  const oddRaw=t=>Math.max(0.55+0.45*blink(t),lerp(0.55,1,ez.dec(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1])))));
  function lightAt(i,t){
    const L=LIGHTS[i], x=L.x+L.vx*(t-L.t0), y=L.y+L.vy*(t-L.t0), n=i-ODD-1;
    let b=i===ODD?oddRaw(t)
      :base(L.z)*(0.85+0.15*Math.sin(TAU*t/L.pd+L.ph));          // a slow twinkle, 3-7 s, never on the beat
    if(n>=0)b+=0.3*P(lineP(n,t),0.8,1)*lineA(t);                   // a constellation light brightens as its line arrives
    // from the hit the odd light goes into the mark, and every other light dims with the sky
    b*=i===ODD?1-fold(t):dim(t);
    return {x,y,b:Math.min(1,b*ramp(t))};
  }
  // the ring glides in with the second swell, its radius easing from 1.5x to 1x, and comes to rest on the odd light;
  // on the hit it widens to the mark's half width as it fades
  function ringAt(t){
    const [dx,dy]=LAY.ringStart, p=P(t,B(TM.ring.in),B(TM.ring.rest)), e=ez.sin(p), f=fold(t);
    return {x:lerp(mx+dx,mx,e),y:lerp(my+dy,my,e),r:lerp(lerp(1.5*LAY.ringR,LAY.ringR,ez.dec(p)),LAY.markW/2,f),
      a:dec(t,B(TM.ring.in),B(TM.ring.in+1))*(1-f)};
  }
  const linesAt=t=>CON.map((j,n)=>({i:ODD,j,p:lineP(n,t),a:lineA(t)}));
  // a fragment: a faster flicker than the stars' (1.6-5 s), a glint or two (up in 0.07 s, down in 0.32 s), in with the
  // sky and dimmed with it
  const genv=d=>d<-0.07||d>0.32?0:d<0?ez.sin((d+0.07)/0.07):1-ez.dec(d/0.32);
  function dataAt(i,t){
    const d=DATA[i], g=Math.max(0,...d.glints.map(v=>genv(t-v)));
    return {x:d.x+d.vx*t,y:d.y+d.vy*t,b:Math.min(1,(0.22+0.5*d.z)*(0.7+0.3*Math.sin(TAU*t/d.pd+d.ph))+0.6*g)*ramp(t)*dim(t)};
  }
  function clusterAt(i,t){const c=CLUSTERS[i], s=Math.sin(TAU*t/c.pd+c.ph), k=c.base*ramp(t)*dim(t);
    return {x:c.x+c.vx*t,y:c.y+c.vy*t,a:k*(0.6+0.4*s),b:k*(0.6-0.4*s)};}
  // the odd light's flare, as at the heart of the clip: a thin cross whose arms grow with each blink and hold while the
  // ring holds the light, then fold away into the mark (sine eases: it never jumps)
  // (it rises with the blink, from 0.2 s before the light's peak, peaks with it, off the beat, and fades in 0.45 s)
  const cenv=d=>d<-0.2||d>0.45?0:d<0?ez.sin((d+0.2)/0.2):1-ez.sin(d/0.45);
  function crossAt(t){
    const k=Math.max(...PEAKS.map(p=>cenv(t-p)),ez.sin(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1]))));
    return {a:k**1.5*(1-ez.sin(P(t,B(TM.mark.hit),B(TM.mark.hit+1))))*ramp(t),h:LAY.cross[0]*(0.35+0.65*k),v:LAY.cross[1]*(0.35+0.65*k)};
  }
  // the aurora: in with the sky to 0.65, up to 0.95 with the ring's glide, back to 0.55 on the end card (sine eases:
  // at most 0.018 a frame); its two layers drift apart, turn a degree or so and breathe on slow periods of their own
  function auroraAt(t){
    const a=0.65*ez.sin(P(t,B(TM.sky.in[0]),B(TM.sky.in[1]+1)))+0.3*ez.sin(P(t,B(TM.ring.in),B(TM.ring.rest)))
      -0.4*ez.sin(P(t,B(TM.mark.hit+1),B(TM.end.url+1))), u=t/15;
    return {a,A:{x:-6*t,y:-3.5*t,rot:0.022*u,s:1+0.05*u,k:0.9+0.1*Math.sin(TAU*t/9.7+0.8)},
      B:{x:5*t,y:3*t,rot:-0.018*u,s:1.06-0.06*u,k:0.5+0.08*Math.sin(TAU*t/7.3+2.1)}};
  }
  return {LIGHTS,ODD,CON,FIELD,DATA,CLUSTERS,lightAt,dataAt,clusterAt,crossAt,ringAt,linesAt,auroraAt,ramp,dim};
})();
window.SKY=SKY;
function drawBand(t){const k=SKY.ramp(t)*SKY.dim(t);if(k<0.004)return;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k;g.drawImage(BANDC,0,0,W,H);g.restore();}
// composed at half size (the textures and the matte are half size), then laid over the frame
const AUR=document.createElement('canvas');AUR.width=Math.ceil(W/2);AUR.height=Math.ceil(H/2);const ag=AUR.getContext('2d');
function drawAurora(t){
  const u=SKY.auroraAt(t);if(u.a<0.002)return;
  ag.setTransform(1,0,0,1,0,0);ag.globalAlpha=1;ag.globalCompositeOperation='source-over';ag.clearRect(0,0,AUR.width,AUR.height);
  // B over A by screen, so the bright hearts stay pink instead of clipping to white
  for(const [L,tex,op] of [[u.A,TEXA,'source-over'],[u.B,TEXB,'screen']]){
    const c=0.5*L.s*Math.cos(L.rot), s=0.5*L.s*Math.sin(L.rot);
    ag.globalCompositeOperation=op;ag.globalAlpha=L.k;ag.setTransform(c,s,-s,c,(W/2+L.x)/2,(H/2+L.y)/2);ag.drawImage(tex,-TSW/2,-TSH/2,TSW,TSH);}
  ag.setTransform(1,0,0,1,0,0);ag.globalAlpha=1;ag.globalCompositeOperation='destination-in';ag.drawImage(MASK,0,0);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=u.a;g.drawImage(AUR,0,0,W,H);g.restore();
}
function drawField(t){const k=SKY.ramp(t)*SKY.dim(t);if(k<0.004)return;g.save();g.globalAlpha=k;g.drawImage(STARC,0,0);g.restore();}
const C_FAR=[226,204,255];                        // far lights lean lavender, near ones white
function drawSky(t){
  const {LIGHTS,ODD}=SKY;
  for(let i=0;i<LIGHTS.length;i++){
    if(i===ODD)continue;
    const L=LIGHTS[i], p=SKY.lightAt(i,t);if(p.b<0.004)continue;
    const u=(L.z-0.3)/0.7, c=C_FAR.map(v=>Math.round(v+(255-v)*u)).join(','), rr=Math.max(0.55,0.5*L.s*L.z);
    if(L.z>0.85){g.fillStyle=`rgba(${c},${f3(0.13*p.b)})`;g.beginPath();g.arc(p.x,p.y,rr*2.8,0,2*Math.PI);g.fill();}
    g.fillStyle=`rgba(${c},${f3(p.b)})`;g.beginPath();g.arc(p.x,p.y,rr,0,2*Math.PI);g.fill();
  }
  // the odd light: the gradient's colours, with a small haze that grows with its brightness
  const o=SKY.lightAt(ODD,t);if(o.b<0.004)return;
  const k=Math.max(0,(o.b-0.55)/0.45);            // 0 at rest, 1 at a blink's peak and once it holds steady
  haze(o.x,o.y,26+40*k,'222,13,255',(0.1+0.34*k)*Math.min(1,o.b/0.55));
  g.fillStyle=`rgba(242,155,255,${f3(0.55*o.b)})`;g.beginPath();g.arc(o.x,o.y,4.6+2.2*k,0,2*Math.PI);g.fill();
  g.fillStyle=`rgba(255,217,250,${f3(o.b)})`;g.beginPath();g.arc(o.x,o.y,2.4+0.8*k,0,2*Math.PI);g.fill();
}
// a fragment's look, drawn once at full strength (dataAt gives its alpha each frame)
function sprite(d){
  const c=document.createElement('canvas'), x=c.getContext('2d'), col=d.col.join(',');
  if(d.kind==='dash'){
    const L=d.len, A=d.ang*Math.PI/180, ca=Math.cos(A), sa=Math.sin(A), pad=6;
    const w=Math.ceil(Math.abs(ca)*L+Math.abs(sa)*4)+2*pad, h=Math.ceil(Math.abs(sa)*L+Math.abs(ca)*4)+2*pad;
    c.width=w;c.height=h;const cx=w/2, cy=h/2, x0=cx-ca*L/2, y0=cy-sa*L/2, x1=cx+ca*L/2, y1=cy+sa*L/2;
    const line=(o,lw,rgb,a)=>{const nx=-sa*o, ny=ca*o, gr=x.createLinearGradient(x0+nx,y0+ny,x1+nx,y1+ny);
      gr.addColorStop(0,`rgba(${rgb},0)`);gr.addColorStop(0.3,`rgba(${rgb},${a})`);gr.addColorStop(0.7,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);
      x.strokeStyle=gr;x.lineWidth=lw;x.lineCap='round';x.beginPath();x.moveTo(x0+nx,y0+ny);x.lineTo(x1+nx,y1+ny);x.stroke();};
    line(0,3.6,col,0.2);                                                        // its glow
    if(d.chroma){line(-1.3,1.1,'120,225,255',0.6);line(1.3,1.1,'255,140,235',0.6);}   // a split edge, as in the clip
    line(0,d.z>0.7?1.5:1.15,col,1);
    return {c,ox:cx,oy:cy};
  }
  if(d.kind==='glint'){
    const L=d.len, n=Math.ceil(2*L+8), m=n/2;c.width=c.height=n;
    for(const v of [0,1]){const gr=v?x.createLinearGradient(m,m-L,m,m+L):x.createLinearGradient(m-L,m,m+L,m);
      gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(0.5,`rgba(${col},0.85)`);gr.addColorStop(1,`rgba(${col},0)`);
      x.fillStyle=gr;if(v)x.fillRect(m-0.6,m-L,1.2,2*L);else x.fillRect(m-L,m-0.6,2*L,1.2);}
    const rg=x.createRadialGradient(m,m,0,m,m,3.2);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(0.4,`rgba(${col},0.7)`);rg.addColorStop(1,`rgba(${col},0)`);
    x.fillStyle=rg;x.beginPath();x.arc(m,m,3.2,0,2*Math.PI);x.fill();
    return {c,ox:m,oy:m};
  }
  if(d.kind==='chip'){c.width=c.height=20;for(const [px,py,sz,rgb,a] of d.bits){x.fillStyle=`rgba(${rgb},${a})`;x.fillRect(10+px,10+py,sz,sz);}return {c,ox:10,oy:10};}
  c.width=c.height=10;const rg=x.createRadialGradient(5,5,0,5,5,3.4);
  rg.addColorStop(0,`rgba(${col},1)`);rg.addColorStop(0.35,`rgba(${col},0.55)`);rg.addColorStop(1,`rgba(${col},0)`);
  x.fillStyle=rg;x.beginPath();x.arc(5,5,3.4,0,2*Math.PI);x.fill();return {c,ox:5,oy:5};
}
const SPR=SKY.DATA.map(sprite);
function drawData(t){
  g.save();
  for(let i=0;i<SPR.length;i++){const p=SKY.dataAt(i,t);if(p.b<0.004)continue;g.globalAlpha=p.b;g.drawImage(SPR[i].c,p.x-SPR[i].ox,p.y-SPR[i].oy);}
  g.restore();
}
const CSPR=SKY.CLUSTERS.map(c=>[0,1].map(v=>{const cv=document.createElement('canvas'), x=cv.getContext('2d');
  cv.width=Math.ceil(c.w+12);cv.height=Math.ceil(c.h+12);const m=[cv.width/2,cv.height/2];
  if(c.kind==='shelf'){x.save();x.translate(m[0],m[1]+c.h*0.25);x.scale(c.w/2/10,c.h/2/10);     // a faint haze under its specks
    const e=x.createRadialGradient(0,0,0,0,0,10);e.addColorStop(0,'rgba(150,150,255,0.12)');e.addColorStop(1,'rgba(150,150,255,0)');
    x.fillStyle=e;x.beginPath();x.arc(0,0,10,0,2*Math.PI);x.fill();x.restore();
    const ed=x.createLinearGradient(m[0]-c.w/2,0,m[0]+c.w/2,0);                                  // its crisp lower edge
    ed.addColorStop(0,'rgba(200,210,255,0)');ed.addColorStop(0.5,'rgba(200,210,255,0.22)');ed.addColorStop(1,'rgba(200,210,255,0)');
    x.fillStyle=ed;x.fillRect(m[0]-c.w/2,m[1]+c.h/2-1,c.w,1);}
  for(const [sx,sy,sz,rgb,a,vv] of c.specks){if(vv!==v)continue;x.fillStyle=`rgba(${rgb},${a})`;x.fillRect(m[0]+sx-sz/2,m[1]+sy-sz/2,sz,sz);}
  return cv;}));
function drawClusters(t){
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<CSPR.length;i++){const c=SKY.clusterAt(i,t);
    for(const [cv,al] of [[CSPR[i][0],c.a],[CSPR[i][1],c.b]]){if(al<0.004)continue;g.globalAlpha=al;g.drawImage(cv,c.x-cv.width/2,c.y-cv.height/2);}}
  g.restore();
}
// the flare: a soft bloom, two soft anamorphic bands (wide and thin), the thin bright arms, and two fainter streaks
// either side of the upright arm, as in the clip
function drawCross(t){
  const c=SKY.crossAt(t);if(c.a<0.004)return;
  const [x,y]=LAY.MK, a=c.a, R=LAY.cross[2];g.save();g.globalCompositeOperation='lighter';
  const bl=g.createRadialGradient(x,y,0,x,y,R);
  bl.addColorStop(0,`rgba(235,190,255,${f3(0.34*a)})`);bl.addColorStop(0.3,`rgba(200,120,250,${f3(0.13*a)})`);bl.addColorStop(1,'rgba(150,60,230,0)');
  g.fillStyle=bl;g.beginPath();g.arc(x,y,R,0,2*Math.PI);g.fill();
  for(const [rx,ry,al] of [[c.h,22,0.26],[16,c.v,0.16]]){
    g.save();g.translate(x,y);g.scale(rx/10,ry/10);const e=g.createRadialGradient(0,0,0,0,0,10);
    e.addColorStop(0,`rgba(230,170,255,${f3(al*a)})`);e.addColorStop(1,'rgba(160,60,235,0)');g.fillStyle=e;g.beginPath();g.arc(0,0,10,0,2*Math.PI);g.fill();g.restore();}
  for(const [dx,dy,L,o,k] of [[1,0,c.h,0,1],[-1,0,c.h,0,1],[0,1,c.v,0,1],[0,-1,c.v,0,1],[0,1,0.6*c.v,7,0.35],[0,-1,0.6*c.v,-7,0.35],[0,-1,0.45*c.v,14,0.2],[0,1,0.45*c.v,-13,0.2]]){
    const gr=g.createLinearGradient(x+o,y,x+o+dx*L,y+dy*L);
    gr.addColorStop(0,`rgba(255,217,250,${f3(0.55*a*k)})`);gr.addColorStop(0.15,`rgba(242,155,255,${f3(0.3*a*k)})`);
    gr.addColorStop(0.5,`rgba(190,60,235,${f3(0.1*a*k)})`);gr.addColorStop(1,'rgba(150,40,220,0)');
    g.fillStyle=gr;
    for(const [wd,al] of [[1.4,1],[7,0.28]]){g.globalAlpha=al;
      if(dx)g.fillRect(dx>0?x:x-L,y-wd/2,L,wd);else g.fillRect(x+o-wd/2,dy>0?y:y-L,wd,L);}
    g.globalAlpha=1;
  }
  g.restore();
}
paint(-1.5,KEND,drawBand);
paint(-1.5,KEND,drawAurora);
paint(-1.5,KEND,drawField);
paint(-1.5,KEND,drawClusters);
paint(-1.5,KEND,drawData);
paint(-1.5,KEND,drawSky);
paint(-1.5,KEND,drawCross);

/* ================= k7.5–16: line 1, over the blinks ================= */
jt({at:B(TM.line1.at),out:B(TM.line1.out),fade:[B(TM.line1.out)-0.6,B(TM.line1.out)],y:LAY.lineY,size:LAY.en,arSize:LAY.ar,
  words:['Something','just','changed.'],ar:'شيء تغيّر للتو.'});

/* ================= k13–28.5: the ring glides in and rests; in the breakdown five lines draw out, a constellation ================= */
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
paint(TM.con.at,KEND,drawLines);
paint(TM.ring.in,KEND,drawRing);
jt({at:B(TM.line2.at),out:B(TM.line2.out),fade:[B(TM.line2.out)-0.5,B(TM.line2.out)],y:LAY.lineY,size:LAY.en,arSize:LAY.ar,
  words:['Marsad',{t:'saw',g:1},{t:'it.',g:1}],ar:'مرصد رآه.'});

/* ================= k24 to the end: the ring folds into the mark; marsadnasl.com and the footer hold to the last frame ================= */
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
paint(TM.mark.hit,KEND,drawMarkHaze);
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

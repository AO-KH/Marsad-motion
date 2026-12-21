/* Marsad — Teaser, "The Observatory" (15 s, no UI, no text). 9:16 first, plus a 16:9 copy, from this one file.
   Spec: docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md
   Plan: docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md
   The track is the music of the user's clip (2026-12-20; it has no voices), 158.66 BPM, played from 4.44 s and faded
   in over 1.5 s: B(k) = 0.12601 + 0.37817·k s.
     0.1–1.8   a real night sky fades in with the music (fine stars, the Milky Way, a purple aurora either side), and
               over the stars the company's data as glowing stars, scattered and twinkling slowly
     3.0–6.6   one light blinks, in pairs, off the beat and three beats apart (never at the same place in the bar),
               flaring each time in the clip's soft cross, which peaks with it
     6.2–7.3   a shooting star falls from beyond the top left, its tail drawing in as it slows, and comes to rest in the
               light on k19, where it is spent within a beat; the light steadies, the cross at its fullest
     7.7–8.9   Marsad has seen the change: in the music's breakdown five links draw out of it, one every half beat, and
               each record they reach opens as a small lens; the cross gives way to them
     9.2–10.1  on the bass return links reach eight more records, then the records link to each other: the ontology
     10.7      the hit, the strongest kick: the web draws back into the centre, the outer links first, and the light
               becomes the Marsad mark (no overshoot, no punch)
     11.3–15   the mark alone, to the last frame
   The user's changes (2026-12-20): «شيل الكلام ابغاها تصير رمزيه», so no words at all (the link goes in the post's
   caption); «وابغاك توضح ال ontology والترابط إذا مرصد شاف التغيير», so the ontology and its links once Marsad sees it.
   (2026-12-21) «ابغى اغير الدائره اخليها شهاب»: the ring that caught the light is now a shooting star.
   Rules: the main theme's exact values; no UI and no text of any kind; nothing pulses on the beat; no shake, whip,
   spin or flash; in 9:16 the mark and the web stay inside x 90–990, y 250–1520 (social apps cover the rest).
   Everything on the canvas is a pure function of t on window.SKY, which check.js reads. */

/* ---------------- timing (film beats) and layout ---------------- */
// con: the first wave's links, one every half beat, so each reaches its record a quarter beat off the beat; out and web:
// the second wave's (two slots each, on the half beats); end.gather: the outer links draw back, then the five
const TM={sky:{in:[0,4.5]},blink:{peaks:[7.5,8.25,10.5,11.25,13.5,14.25,16.5,17.25],steady:[19,20]},
  flare:{out:[20.5,22.5]},aur:{rise:[13,19]},meteor:{in:16,at:19},con:{at:20,step:0.5,each:1.25},
  out:{at:[24,24.5],each:0.75},web:{at:[25,25.5],each:0.75},mark:{hit:28,land:[28,29.5]},
  end:{gather:[[28,29],[28.5,29.5]],fade:[28,30],dip:[29,33]}};
window.TIMING=TM;
window.CUTS=[];                                   // one continuous shot
// the ontology, as offsets from MK: con, the five records the odd light links to first (0-4); out, eight more (5-12),
// each [its record in con, dx, dy, its slot in out.at]; web, the links between records, each [a, b, its slot in
// web.at]; node, the lenses' radii (the five, the eight). Laid out so no two links cross, no link runs over a record,
// every record keeps clear of the mark and of the other lights, and all of it stays in the safe area (in 9:16 the
// lower records sit in the dark between the aurora's walls, so they keep their contrast)
const L16={MK:[960,500],markW:230,meteor:{from:[83,-70],tail:400,w:3.2,glow:46},hub:12,
  con:[[-380,-110],[-230,150],[170,170],[350,-40],[60,-175]],
  out:[[4,-250,-300,0],[4,330,-330,0],[3,680,-150,0],[2,430,340,0],[2,60,400,0],[1,-440,330,1],[0,-640,-330,1],[0,-700,30,1]],
  web:[[0,4,0],[1,2,0],[4,3,0],[11,5,1],[12,10,1],[6,7,1]],node:[11,8],
  band:[[1500,1080],[480,0]],bandW:150,aur:{ch:[0.26,0.84],rIn:90,rOut:300},cross:[760,170,150],glow:110};
const L916={MK:[540,880],markW:300,meteor:{from:[-80,260],tail:340,w:3.2,glow:46},hub:12,
  con:[[-330,-170],[-200,170],[190,150],[340,-60],[50,-300]],
  out:[[4,-140,-540,0],[4,260,-470,0],[3,400,-330,0],[2,230,410,0],[2,20,530,0],[1,-310,430,1],[0,-400,-400,1],[0,-420,40,1]],
  web:[[0,4,0],[1,2,0],[4,3,0],[11,5,1],[12,10,1],[6,7,1]],node:[12,8.5],
  band:[[1000,1920],[80,0]],bandW:150,aur:{ch:[0.2,0.8],rIn:90,rOut:320},cross:[470,300,180],glow:90};
const LAY=M.pick(L16,L916);
const NODEP=[...LAY.con,...LAY.out.map(([,dx,dy])=>[dx,dy])].map(([dx,dy])=>[LAY.MK[0]+dx,LAY.MK[1]+dy]);   // the records' places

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
// film.css is the 48 s film's (1920 × 1080): its stage follows the format here
document.head.appendChild(Object.assign(document.createElement('style'),
  {textContent:`.jp-stage{width:${W}px;height:${H}px}`}));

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

/* ---------------- the mark (the 48 s film's) ---------------- */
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
// then the five records the odd light links to first (CON), then the eight further out (OUT). A light at (x, y) at time
// t0 drifts at (vx, vy) px/s, a little faster the nearer it is (z from 0.3, far, to 1, near). The records sit exactly
// on their places while their links draw (t0 = TC, TO) and drift less than 0.05 px a frame.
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
  const r=M.mulberry(1977), [mx,my]=LAY.MK;
  const COL=[[214,216,255],[255,255,255],[255,244,228],[255,224,194],[255,198,180]], CW=[0.3,0.45,0.17,0.07,0.01];
  const pick=u=>{let k=0,s=CW[0];while(u>s&&k<4)s+=CW[++k];return COL[k];};
  while(FIELD.length<8000){
    const x=Math.floor(r()*W), y=Math.floor(r()*H), u=r(), v=r(), w=r(), bd=bandAt(x+0.5,y+0.5);
    if(FIELD.length>=5600&&v>bd.pr*(0.5+0.8*bd.cl)*(1-0.8*bd.ln))continue;          // the band's own stars
    let b=u*u*(1-0.5*bd.ln);
    const dm=Math.hypot(x+0.5-mx,y+0.5-my);
    if(dm<22)continue;
    if(dm<90)b=Math.min(b,0.1);                                                       // the odd light stands alone
    if(NODEP.some(([cx,cy])=>Math.hypot(x+0.5-cx,y+0.5-cy)<26))b=Math.min(b,0.18);    // so do the records'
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
  const TC=B(TM.con.at+2*TM.con.step+TM.con.each/2), TO=B(TM.out.at[1]+TM.out.each/2);
  const LIGHTS=[];
  while(LIGHTS.length<234){                       // keep a clear field round the odd light and the constellation's lights
    const x=r()*W, y=r()*H, u=r(), z=0.3+0.7*u*u, s=1.1+1.5*r(), ph=r()*TAU, pd=3+4*r(), vx=(r()-0.5)*2.4*z, vy=(r()-0.5)*1.8*z;
    if(Math.hypot(x-mx,y-my)<80||conP.some(([cx,cy])=>Math.hypot(x-cx,y-cy)<36))continue;
    LIGHTS.push({x,y,z,s,ph,pd,vx,vy,t0:0});
  }
  const ODD=LIGHTS.length;LIGHTS.push({x:mx,y:my,z:1,s:2.6,ph:0,pd:5,vx:0,vy:0,t0:0});
  const CON=conP.map(([x,y])=>{LIGHTS.push({x,y,z:0.9,s:2.4,ph:r()*TAU,pd:3+4*r(),vx:(r()-0.5)*1.6,vy:(r()-0.5)*1.6,t0:TC});return LIGHTS.length-1;});
  // the eight further out, lights like the five (their own seed, so every other light stays where it was)
  const ro=M.mulberry(2061);
  const OUT=NODEP.slice(5).map(([x,y])=>{LIGHTS.push({x,y,z:0.85,s:2.2,ph:ro()*TAU,pd:3+4*ro(),vx:(ro()-0.5)*1.4,vy:(ro()-0.5)*1.4,t0:TO});return LIGHTS.length-1;});
  // the ontology (the user's change, 2026-12-20): the records (NODES: the five, then the eight; k, the beat their link
  // reaches them) and the links (LINKS: lv 1 from the odd light to the five, one every half beat from the breakdown;
  // lv 2 from the five to the eight, on the bass return; lv 3 between records, once both are lit)
  const NODES=[...CON.map(i=>({i,lv:1,R:LAY.node[0]})),...OUT.map(i=>({i,lv:2,R:LAY.node[1]}))];
  const LINKS=[...CON.map((j,n)=>({i:ODD,j,lv:1,k0:TM.con.at+TM.con.step*n,each:TM.con.each})),
    ...LAY.out.map(([pa,,,sl],n)=>({i:CON[pa],j:OUT[n],lv:2,k0:TM.out.at[sl],each:TM.out.each})),
    ...LAY.web.map(([a,b,sl])=>({i:NODES[a].i,j:NODES[b].i,lv:3,k0:TM.web.at[sl],each:TM.web.each}))];
  NODES.forEach(n=>{const l=LINKS.find(l=>l.lv<3&&l.j===n.i);n.k=l.k0+l.each;});
  // the data, as glowing stars (the user's change, 2026-12-20: «غير هذي وخلها نجوم مضيئة» turned the clip's streaks,
  // chips, shelves and columns into stars): brighter than the sky's stars, each a white core in a soft halo, the larger
  // ones with four thin spikes; scattered over the sky, never in clumps, clear of the odd light, the web (its records
  // and its links) and the mark, with room for their slow drift. Their own seed, so the stars stay where they were
  const rd=M.mulberry(1984), DATA=[], TINT=[[255,255,255],[238,230,255],[214,226,255],[255,216,246],[255,238,218]];
  const MW2=LAY.markW/2, MH2=LAY.markW*1637/2145/2;
  const seg=(x,y,[ax,ay],[bx,by])=>{const vx=bx-ax,vy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)));
    return Math.hypot(x-ax-u*vx,y-ay-u*vy);};
  const at0=i=>[LIGHTS[i].x,LIGHTS[i].y], SEGS=LINKS.map(l=>[at0(l.i),at0(l.j)]);
  const keep=(x,y,e)=>Math.hypot(x-mx,y-my)>=100+e&&NODEP.every(p=>Math.hypot(x-p[0],y-p[1])>=56+e)&&SEGS.every(([a,b])=>seg(x,y,a,b)>=30+e)
    &&!(Math.abs(x-mx)<MW2+e+24&&Math.abs(y-my)<MH2+e+24)&&x-e>6&&x+e<W-6&&y-e>6&&y+e<H-6;
  const onBeat=t=>{const k=(t-B(0))/(B(1)-B(0));return Math.abs(k-Math.round(k))<0.18;};
  const glintTimes=[];
  for(let tries=0;DATA.length<LAY.glow&&tries<40000;tries++){
    const x=rd()*W, y=rd()*H, z=0.35+0.65*rd(), r=1.1+1.2*z, R=Math.round(Math.max(3.4*r,6+9*z*z)), spike=rd()<0.15+0.5*z*z?Math.round(8+16*z):0;
    if(!keep(x,y,Math.max(R,spike))||DATA.some(d=>Math.hypot(d.x-x,d.y-y)<40))continue;
    const c=rd(), col=TINT[c<0.45?0:c<0.68?1:c<0.84?2:c<0.94?3:4];
    const ph=rd()*TAU, pd=2+3*rd(), vx=(rd()-0.5)*1.0, vy=(rd()-0.5)*0.8, ng=(v=>v<0.4?0:v<0.85?1:2)(rd());
    // a glint or two each, off the beat, never more than four within 0.15 s of each other
    const glints=[];
    for(let n=0,k=0;n<ng&&k<40;k++){const tg=B(TM.sky.in[1])+(14.6-B(TM.sky.in[1]))*rd();
      if(onBeat(tg)||glintTimes.filter(v=>Math.abs(v-tg)<=0.15).length>=4||glints.some(v=>Math.abs(v-tg)<1))continue;
      glints.push(tg);glintTimes.push(tg);n++;}
    DATA.push({kind:'star',x,y,z,r,R,spike,col,ph,pd,vx,vy,glints});
  }
  const ramp=t=>dec(t,B(TM.sky.in[0]),B(TM.sky.in[1]));
  const PEAKS=TM.blink.peaks.map(B);
  // one blink: up to 1 in 0.2 s (with its flare), back down in 0.35 s, peaking on its own (off-beat) time
  const env=d=>d<-0.2||d>0.35?0:d<0?ez.sin((d+0.2)/0.2):1-ez.dec(d/0.35);
  const blink=t=>Math.max(0,...PEAKS.map(p=>env(t-p)));
  const base=z=>0.16+0.62*(z-0.3)/0.7;
  const fold=t=>dec(t,B(TM.mark.hit),B(TM.mark.hit+1));            // the odd light folding into the mark
  const dim=t=>lerp(1,0.6,dec(t,B(TM.end.fade[0]),B(TM.end.fade[1])));   // the sky dims to 60 % as the web gathers
  const oddRaw=t=>Math.max(0.55+0.45*blink(t),lerp(0.55,1,ez.dec(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1])))));
  function lightAt(i,t){
    const L=LIGHTS[i], x=L.x+L.vx*(t-L.t0), y=L.y+L.vy*(t-L.t0);
    let b=i===ODD?oddRaw(t)
      :base(L.z)*(0.85+0.15*Math.sin(TAU*t/L.pd+L.ph));          // a slow twinkle, 3-7 s, never on the beat
    // from the hit the odd light goes into the mark, and every other light dims with the sky
    b*=i===ODD?1-fold(t):dim(t);
    return {x,y,b:Math.min(1,b*ramp(t))};
  }
  // the shooting star (the user's change, 2026-12-21: «ابغى اغير الدائره اخليها شهاب», instead of the ring): from its
  // beat it falls from meteor.from, wholly beyond the frame with its glow, on a straight line to the odd light, landing
  // on beat 19 (the swoosh's); a sine ease-out, so it streaks in already moving and slows into the light; its tail lies
  // back along its path as long as its speed makes it (meteor.tail at the start, nothing as it lands); landed, it sinks
  // into the light within a beat (a) while the light steadies and its cross grows
  const MF=LAY.meteor.from, MD=Math.hypot(mx-MF[0],my-MF[1]), MU=[(mx-MF[0])/MD,(my-MF[1])/MD];
  function meteorAt(t){
    const p=P(t,B(TM.meteor.in),B(TM.meteor.at)), e=Math.sin(Math.PI/2*p), on=t>=B(TM.meteor.in)?1:0;
    return {x:lerp(MF[0],mx,e),y:lerp(MF[1],my,e),ux:MU[0],uy:MU[1],tail:on*LAY.meteor.tail*Math.cos(Math.PI/2*p),
      glow:LAY.meteor.glow,a:on*(1-ez.sin(P(t,B(TM.meteor.at),B(TM.meteor.at+1))))};
  }
  // a link draws out over its beats (p); on the hit it draws back into the record it came from (r), the outer links
  // first, then the five into the light, and fades out at the very end of it (a)
  const linesAt=t=>LINKS.map(l=>{const p=ez.ioC(P(t,B(l.k0),B(l.k0+l.each))), [g0,g1]=TM.end.gather[l.lv===1?1:0], r=ez.ioC(P(t,B(g0),B(g1)));
    return {i:l.i,j:l.j,lv:l.lv,p,r,a:1-ez.sin(P(r,0.75,1))};});
  // a record opens as a small lens as its link reaches it, slowing into its size (0.46 s), with a soft bloom that
  // peaks as the link arrives, so off the beat; on the hit it closes, the eight first, then the five
  const benv=d=>d<-0.1||d>0.6?0:d<0?ez.sin((d+0.1)/0.1):1-ez.dec(d/0.6);
  function nodeAt(m,t){
    const n=NODES[m], q=lightAt(n.i,t), tA=B(n.k), g0=TM.end.gather[n.lv===1?1:0][0];
    return {x:q.x,y:q.y,R:n.R,open:ez.outC(P(t,tA-0.06,tA+0.4)),bloom:benv(t-tA),a:1-ez.sin(P(t,B(g0),B(g0+0.75)))};
  }
  // a glowing star: a slow twinkle (2-5 s), a glint or two (up in 0.1 s, down in 0.4 s), in with the sky and dimmed with it
  const genv=d=>d<-0.1||d>0.4?0:d<0?ez.sin((d+0.1)/0.1):1-ez.dec(d/0.4);
  function dataAt(i,t){
    const d=DATA[i], g=Math.max(0,...d.glints.map(v=>genv(t-v)));
    return {x:d.x+d.vx*t,y:d.y+d.vy*t,b:Math.min(1,(0.42+0.4*d.z)*(0.8+0.2*Math.sin(TAU*t/d.pd+d.ph))+0.45*g)*ramp(t)*dim(t)};
  }
  // the odd light's flare, as at the heart of the clip: a thin cross whose arms grow with each blink and reach their
  // fullest as the shooting star lands in the light, then give way to the first links (sine eases: it never jumps)
  // (it rises with the blink, from 0.2 s before the light's peak, peaks with it, off the beat, and fades in 0.45 s)
  const cenv=d=>d<-0.2||d>0.45?0:d<0?ez.sin((d+0.2)/0.2):1-ez.sin(d/0.45);
  function crossAt(t){
    const k=Math.max(...PEAKS.map(p=>cenv(t-p)),ez.sin(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1]))));
    return {a:k**1.5*(1-ez.sin(P(t,B(TM.flare.out[0]),B(TM.flare.out[1]))))*ramp(t),h:LAY.cross[0]*(0.35+0.65*k),v:LAY.cross[1]*(0.35+0.65*k)};
  }
  // the aurora: in with the sky to 0.65, up to 0.95 from k13 to k19 (aur.rise), back to 0.55 under the mark (sine eases:
  // at most 0.018 a frame); its two layers drift apart, turn a degree or so and breathe on slow periods of their own
  function auroraAt(t){
    const a=0.65*ez.sin(P(t,B(TM.sky.in[0]),B(TM.sky.in[1]+1)))+0.3*ez.sin(P(t,B(TM.aur.rise[0]),B(TM.aur.rise[1])))
      -0.4*ez.sin(P(t,B(TM.end.dip[0]),B(TM.end.dip[1]))), u=t/15;
    return {a,A:{x:-6*t,y:-3.5*t,rot:0.022*u,s:1+0.05*u,k:0.9+0.1*Math.sin(TAU*t/9.7+0.8)},
      B:{x:5*t,y:3*t,rot:-0.018*u,s:1.06-0.06*u,k:0.5+0.08*Math.sin(TAU*t/7.3+2.1)}};
  }
  return {LIGHTS,ODD,CON,OUT,NODES,LINKS,FIELD,DATA,HUB:LAY.hub,lightAt,dataAt,crossAt,meteorAt,linesAt,nodeAt,auroraAt,ramp,dim};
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
// a glowing star, drawn once at full strength (dataAt gives its alpha each frame): a soft halo, four thin spikes on
// the larger ones, a white core
function sprite(d){
  const e=Math.ceil(Math.max(d.R,d.spike))+2, c=document.createElement('canvas'), x=c.getContext('2d'), col=d.col.join(',');
  c.width=c.height=2*e;
  const h=x.createRadialGradient(e,e,0,e,e,d.R);
  h.addColorStop(0,`rgba(${col},0.62)`);h.addColorStop(0.25,`rgba(${col},0.3)`);h.addColorStop(0.6,`rgba(${col},0.09)`);h.addColorStop(1,`rgba(${col},0)`);
  x.fillStyle=h;x.beginPath();x.arc(e,e,d.R,0,2*Math.PI);x.fill();
  if(d.spike)for(const v of [0,1]){const L=d.spike, gr=v?x.createLinearGradient(e,e-L,e,e+L):x.createLinearGradient(e-L,e,e+L,e);
    gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(0.5,`rgba(${col},0.75)`);gr.addColorStop(1,`rgba(${col},0)`);
    x.fillStyle=gr;if(v)x.fillRect(e-0.55,e-L,1.1,2*L);else x.fillRect(e-L,e-0.55,2*L,1.1);}
  const k=x.createRadialGradient(e,e,0,e,e,1.7*d.r);
  k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(0.45,`rgba(${col},0.9)`);k.addColorStop(1,`rgba(${col},0)`);
  x.fillStyle=k;x.beginPath();x.arc(e,e,1.7*d.r,0,2*Math.PI);x.fill();
  return {c,ox:e,oy:e};
}
const SPR=SKY.DATA.map(sprite);
function drawData(t){
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<SPR.length;i++){const p=SKY.dataAt(i,t);if(p.b<0.004)continue;g.globalAlpha=p.b;g.drawImage(SPR[i].c,p.x-SPR[i].ox,p.y-SPR[i].oy);}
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
paint(-1.5,KEND,drawData);
paint(-1.5,KEND,drawSky);
paint(-1.5,KEND,drawCross);

/* ================= k16 to the hit: the shooting star falls into the light; from the breakdown the ontology draws out ================= */
// each link runs from just outside its first record (outside the light's core, HUB, for the five from the odd light) to just short of its
// second, in the brand gradient with a soft glow, finer further out; it is drawn between the two lights' current
// positions every frame, so it follows them as they drift; a bright head leads it out, and leads it back on the hit
const LW={1:[1.5,7,1],2:[1.3,6,0.92],3:[1.1,5,0.82]};             // per level: width, glow, alpha
function drawLines(t){
  const rad=i=>{const m=SKY.NODES.findIndex(n=>n.i===i);return m<0?SKY.HUB:SKY.NODES[m].R;};
  for(const {i,j,lv,p,r,a} of SKY.linesAt(t)){
    const v=p*(1-r);if(v<=0||a<=0.002)continue;
    const o=SKY.lightAt(i,t), f=SKY.lightAt(j,t), d=Math.hypot(f.x-o.x,f.y-o.y), ux=(f.x-o.x)/d, uy=(f.y-o.y)/d;
    const a0=rad(i)+5, a1=d-rad(j)-5, e=lerp(a0,a1,v);if(e-a0<0.5)continue;
    const [lw,gb,al]=LW[lv];
    const gr=g.createLinearGradient(o.x+ux*a0,o.y+uy*a0,o.x+ux*a1,o.y+uy*a1);
    gr.addColorStop(0,'#DE0DFF');gr.addColorStop(0.7,'#F29BFF');gr.addColorStop(1,'#FFD9FA');
    g.save();g.globalAlpha=a*al;g.strokeStyle=gr;g.lineWidth=lw;g.lineCap='round';g.shadowColor='rgba(222,13,255,0.85)';g.shadowBlur=gb;
    g.beginPath();g.moveTo(o.x+ux*a0,o.y+uy*a0);g.lineTo(o.x+ux*e,o.y+uy*e);g.stroke();
    const hd=r>0?Math.sin(Math.PI*r):p<1?1:0;
    if(hd>0){g.shadowBlur=0;g.fillStyle=`rgba(255,217,250,${f3(0.9*a*hd)})`;g.beginPath();g.arc(o.x+ux*e,o.y+uy*e,1.8,0,2*Math.PI);g.fill();}
    g.restore();
  }
}
// a record: a small ring of light (Marsad's lens, small, on each record it reaches),
// the light at its heart, in a soft halo that blooms as its link arrives
function drawNodes(t){
  for(let m=0;m<SKY.NODES.length;m++){
    const q=SKY.nodeAt(m,t);if(q.open<=0||q.a<=0.002)continue;
    const R=q.R*q.open, hr=3.2*R, hb=(0.1+0.26*q.bloom)*q.a;
    const hg=g.createRadialGradient(q.x,q.y,0.6*R,q.x,q.y,hr);hg.addColorStop(0,`rgba(222,13,255,${f3(hb)})`);hg.addColorStop(1,'rgba(222,13,255,0)');
    g.fillStyle=hg;g.beginPath();g.arc(q.x,q.y,hr,0,2*Math.PI);g.fill();
    ring(q.x,q.y,R,q.a);
    g.fillStyle=`rgba(255,217,250,${f3(q.a)})`;g.beginPath();g.arc(q.x,q.y,(SKY.NODES[m].lv===1?2.2:1.7)*q.open,0,2*Math.PI);g.fill();
  }
}
// the shooting star: a white-hot head in a pink and magenta glow; its tail a thin streak tapering behind it in the
// brand gradient inside a wider soft glow, as long as its speed makes it, so it draws in as the star slows
function drawMeteor(t){
  const m=SKY.meteorAt(t);if(m.a<0.002)return;
  const {x,y,ux,uy,tail:L,a}=m, nx=-uy, ny=ux;g.save();g.globalCompositeOperation='lighter';
  if(L>1){const tx=x-ux*L, ty=y-uy*L;
    for(const [w,k] of [[4*LAY.meteor.w,0.24],[LAY.meteor.w,1]]){
      const gr=g.createLinearGradient(x,y,tx,ty);
      gr.addColorStop(0,`rgba(255,240,252,${f3(0.95*k*a)})`);gr.addColorStop(0.12,`rgba(255,217,250,${f3(0.7*k*a)})`);
      gr.addColorStop(0.4,`rgba(242,155,255,${f3(0.32*k*a)})`);gr.addColorStop(0.75,`rgba(222,13,255,${f3(0.12*k*a)})`);gr.addColorStop(1,'rgba(150,40,220,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(x+nx*w/2,y+ny*w/2);g.lineTo(tx,ty);g.lineTo(x-nx*w/2,y-ny*w/2);g.closePath();g.fill();}}
  const R=m.glow, hg=g.createRadialGradient(x,y,0,x,y,R);
  hg.addColorStop(0,`rgba(255,255,255,${f3(a)})`);hg.addColorStop(0.07,`rgba(255,236,252,${f3(0.95*a)})`);
  hg.addColorStop(0.2,`rgba(242,155,255,${f3(0.42*a)})`);hg.addColorStop(0.5,`rgba(222,13,255,${f3(0.12*a)})`);hg.addColorStop(1,'rgba(150,40,220,0)');
  g.fillStyle=hg;g.beginPath();g.arc(x,y,R,0,2*Math.PI);g.fill();
  g.restore();
}
paint(TM.con.at,KEND,drawLines);
paint(TM.con.at,KEND,drawNodes);
paint(TM.meteor.in,TM.meteor.at+1.5,drawMeteor);

/* ================= the hit to the end: the light becomes the mark, which holds alone to the last frame ================= */
// the mark lands as in the 48 s film: in as the odd light folds into it, slowing into its size and never past it (no overshoot,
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
M.start();

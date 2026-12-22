/* Marsad — Teaser, "The Observatory" over the sectors: version 2 (19.44 s, no UI, no text), 9:16 and 16:9.
   Spec: docs/superpowers/specs/2026-12-22-marsad-teaser-sectors-design.md
   Plan: docs/superpowers/plans/2026-12-22-marsad-teaser-sectors.md
   The user (2026-12-22): «وأبغى إصدار ثاني ... قبل ما يمشي الشهاب في السماء في الفضاء، أبغاه يمشي فوق قطاعات مختلفة، مثلا
   فوق مزارع، فوق مصانع، فوق مدينة حضارية، فوق منطقة شركات ... في النهاية يصير اللقطة هذه الثانية اللي هي في الفضاء،
   وتطلع اللينكس وعلامة مرصد», then «ممتاز كمل صور واقعيه»: before the shooting star reaches space it crosses four
   night scenes of the sectors Marsad can serve (generated realistic pictures, films/marsad-teaser-sectors/ASSETS.md),
   then the camera rises into the sky and version 1 plays as it is. The music from its start, B(k) = 0.028 + 0.37817·k s:
     0.03–6.08   farms, factories, the city, the towers, a bar each, cut on the bar lines (k0, 4, 8, 12); in each the
                 camera flies slowly forward (the sky stays, the ground comes nearer) and the same shooting star crosses
                 from left to right above the skyline
     6.08–8.35   the camera rises from the towers into the sky (k16 to k22)
     8.35–19.44  version 1 (below, unchanged), 12 beats (4.44 s) late: its shooting star comes in on k22
   Finals: SUB=16 JOBS=6 ./build_demo.sh marsad-teaser-sectors (16 sub-frames throughout: nearly every frame moves fast).
   Version 1 (films/marsad-teaser-observatory, commit 6678ec7), as it was:
   Marsad — Teaser, "The Observatory" (15 s, no UI, no text). 9:16 first, plus a 16:9 copy, from this one file.
   Spec: docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md
   Plan: docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md
   The track is the music of the user's clip (2026-12-20; it has no voices), 158.66 BPM, played from 4.44 s and faded
   in over 1.5 s: B(k) = 0.12601 + 0.37817·k s.
     0.1–1.8   a real night sky fades in with the music (fine stars, the Milky Way, a faint purple aurora either side), and
               over the stars the company's data as glowing stars, scattered and twinkling slowly; the camera, turned a
               little back from the odd light, moves slowly in towards it the whole time, so the sky has depth
     3.0–6.6   one light blinks, in pairs, off the beat and three beats apart (never at the same place in the bar),
               flaring each time in the clip's soft cross, which peaks with it
     3.9–7.3   a real shooting star comes in from beyond the frame's top left: a small white head and a thin tail that
               tapers and fades behind it, straight across the sky at one speed, brightening as it comes. The camera turns
               with it from rest and comes to rest on the odd light just as the star goes out in it on k19 (the swoosh),
               with a small soft flare; its tail fades within a second and a half
     7.7–9.0   Marsad has seen the change: in the music's breakdown, stars come out of the light one after another and
               settle beside it, each joined to it by a thin line
     9.2–10.2  on the bass return more stars come out of those, and a few out of them: an open tree, never a wheel or a ring
     10.7      the hit, the strongest kick: the tree goes back into the light, the outer stars first, and the light
               becomes the Marsad mark (no overshoot, no punch)
     11.3–15   the mark alone, to the last frame
   The user's changes (2026-12-20): «شيل الكلام ابغاها تصير رمزيه», so no words at all (the link goes in the post's
   caption); «وابغاك توضح ال ontology والترابط إذا مرصد شاف التغيير», so the ontology and its links once Marsad sees it.
   (2026-12-21) «ابغى اغير الدائره اخليها شهاب»: the ring that caught the light became a shooting star; then a reference
   clip and «بنفسجي», and a second reference, «شف هذا كيف واقعي» (option 1): the same story in a real sky, white stars on
   a near-black night, with depth, the aurora much fainter. (2026-12-22) With a photograph of a meteor: «حط الشهاب واقعي
   بعد، وحط حركاتها واقعية، مو يدور كذا يفحط. ولا تحط عليه أشياء مثل الأنمي كذا هاله», so the star flies straight and is
   drawn as a real one (no ribbons, glitter, lens star or burst, and no lens flare where it lands); «الشكل الهندسي ... ما
   يكون في شكل هندسي كذا واضح كذا غريب ... ومو لازم إنك تقفل الدائرة» and «الكاميرا تمشي مع الشهاب بطريقة معينة إلى ما
   توصل النجمة ويطلع من النجمة نجوم جنبها وتترابط بدون ما يتقفل، بحيث إنه بعدين تروح ويجي علامة مرصد كذا مكانها», so the
   camera turns with it, and the radial web became an open tree of stars that come out of the light and go back into it.
   Rules: the main theme's exact values; no UI and no text of any kind; nothing pulses on the beat; no shake, whip,
   spin or flash; in 9:16 the mark and the tree stay inside x 90–990, y 250–1520 (social apps cover the rest).
   Everything on the canvas is a pure function of t on window.SKY, which check.js reads. */

/* ---------------- version 2: version 1 plays 12 beats (4.44 s) late ---------------- */
// The music now plays from its start (version 1 played it from 4.44 s), so version 1's code below runs as it is on its
// own clock, t − TOFF: every M.track it registers gets that, and its B(k) is version 1's (0.12601 + MB·k). The sectors
// (at the end of this file) register on version 2's own clock with track2.
const TOFF=4.44, K0=12;
const track2=M.track;
M.track=fn=>track2(t=>fn(t-TOFF));

/* ---------------- timing (film beats) and layout ---------------- */
// cam: the camera turns with the shooting star from its beat to its landing (sine eased, from rest to rest); meteor: in
// on k10, out in the light on k19 (the swoosh's beat), its head gone by out; tree: the first star out of the light on the
// breakdown (k20), the second generation from the bass return (k24), the tree whole by k27; end.fold: on the hit the tree
// goes back into the light, per generation (the first, the second, the third: so the outer stars go first)
const TM={sky:{in:[0,4.5]},blink:{peaks:[7.5,8.25,10.5,11.25,13.5,14.25,16.5,17.25],steady:[19,20]},
  aur:{rise:[13,19]},cam:{move:[10,19]},meteor:{in:10,at:19,out:19.9},tree:{at:20,bass:24,whole:27},
  mark:{hit:28,land:[28,29.5]},end:{fold:[[28.5,29.5],[28.25,29.15],[28,28.9]],fade:[28,30],dip:[29,33]}};
window.TIMING=TM;
window.CUTS=[];                                   // one continuous shot
// meteor: the way it flies (degrees, clockwise from the right: down and to the right, from beyond the top left), its
// head's glow radius and its core's; cam: how far the camera turns with it (px, along its flight). tree: the stars that
// come out of the light, each [the star it comes out of (-1 the odd light, else its index here), direction (degrees),
// distance (px), the beat it starts out, the beats it takes to settle]: four out of the light, five out of those, four
// out of them, uneven round it and of different lengths, no two of the first four opposite (so no straight line runs
// through the light), each branch bending as it goes, open on the side the shooting star came from; R their radii by
// generation. glob: the star clusters, each [x, y (in the sky at t = 0), radius, depth rate k (1/s), stars], clear of the
// odd light, the tree and the mark, and in the frame from its first frame (the camera turned away)
const L16={MK:[960,500],markW:230,meteor:{ang:33,glow:22,core:3.2},cam:480,
  tree:[[-1,-75,240,20,2],[-1,-20,280,20.4,1.9],[-1,65,260,20.9,1.8],[-1,-170,300,21.4,2.1],
    [0,-20,200,24,1.3],[1,20,210,24.15,1.3],[2,120,200,24.35,1.3],[3,150,200,24.5,1.3],[0,-130,160,24.7,1.3],
    [4,35,170,25.3,1.1],[5,85,165,25.45,1.1],[6,175,175,25.65,1.15],[7,170,165,25.8,1.2]],R:[11,8,6.5],hub:12,
  band:[[1500,1080],[480,0]],bandW:150,aur:{ch:[0.26,0.84],rIn:90,rOut:300},cross:[760,170,150],glow:110,
  glob:[[260,330,55,0.012,480],[1180,750,55,0.009,560],[1440,90,40,0.008,320]]};
const L916={MK:[540,880],markW:300,meteor:{ang:62,glow:22,core:3.2},cam:500,
  tree:[[-1,-63,250,20,2],[-1,42,230,20.4,1.55],[-1,77,300,20.9,2.1],[-1,-173,215,21.4,1.8],
    [0,-20,185,24,1.3],[1,5,175,24.15,1.3],[2,130,180,24.35,1.3],[3,-125,170,24.5,1.3],[0,-112,170,24.7,1.3],
    [4,60,140,25.3,1.1],[5,95,140,25.45,1.1],[6,175,150,25.65,1.15],[7,150,120,25.8,1.2]],R:[12,8.5,7],hub:12,
  band:[[1000,1920],[80,0]],bandW:150,aur:{ch:[0.2,0.8],rIn:90,rOut:320},cross:[470,300,180],glow:90,
  glob:[[760,230,55,0.012,480],[700,1400,60,0.009,600]]};
const LAY=M.pick(L16,L916);
// depth (the user's realistic reference, 2026-12-21): how fast each layer comes towards the camera, as k (1/s): at t a
// thing is 1/(1 − k t) times as far from the odd light as at t = 0. The sky's lights from far to near (by their z),
// the glowing stars, the dust (the nearest); at most 2.5 px a frame at the frame's far corner at 15 s
const DEPTH={light:[0.002,0.03],data:[0.003,0.012],dust:[0.024,0.032]};
// the tree where it settles: each star's place and generation, and its link's two ends (the lights, the glowing stars
// and the clusters keep clear of these)
const TREE=(()=>{const out=[];for(const [pi,ang,d,k,each] of LAY.tree){const [px,py]=pi<0?LAY.MK:out[pi].p, th=ang*Math.PI/180;
  out.push({pi,lv:pi<0?1:out[pi].lv+1,p:[px+d*Math.cos(th),py+d*Math.sin(th)],from:[px,py],k,each});}return out;})();
const NODEP=TREE.map(n=>n.p), TSEG=TREE.map(n=>[n.from,n.p]);

/* ---------------- helpers (the 48 s film's, films/style-jupiter/film.js, sized to M.W × M.H) ---------------- */
const W=M.W, H=M.H;
// the camera's turn (2026-12-22): at rest before the shooting star comes it looks PAN0 px back along the star's flight
// (UM), so the sky it shows then runs PX further left and PY further up (even, so the half-size layers keep the frame's
// own texel grid); everything at infinity is laid out over the sky XW × XH from (−PX, −PY), XA times the frame's area,
// and shifted on screen by SKY.camAt(t)
const UM=[Math.cos(LAY.meteor.ang*Math.PI/180),Math.sin(LAY.meteor.ang*Math.PI/180)];
const PAN0=[Math.round(LAY.cam*UM[0]),Math.round(LAY.cam*UM[1])], PX=2*Math.ceil((PAN0[0]+8)/2), PY=2*Math.ceil((PAN0[1]+8)/2);
const XW=W+PX, XH=H+PY, XA=XW*XH/(W*H);
const B=k=>M.B(k+K0)-TOFF, S8=M.S8, ez=M.ez, P=M.P, st=M.st, lerp=M.lerp;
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

/* ---------------- the stage: near black, dust by the camera, everything else painted on one canvas ---------------- */
const BGL=M.layer('under'), TXT=M.layer('over');
const stage=M.el('div','jp-stage',null,BGL);
const cv=M.el('canvas',null,null,stage);cv.width=W;cv.height=H;const g=cv.getContext('2d');
function haze(x,y,r,c,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${f3(a)})`);gr.addColorStop(1,`rgba(${c},0)`);
  g.fillStyle=gr;g.fillRect(0,0,W,H);}
// dust: fine specks right by the camera (SKY.DUST), streaming out from the odd light fastest of all, each twinkling
// slowly (0.1-0.3 Hz, never on the beat)
function dust(t){for(let n=0;n<SKY.DUST.length;n++){const q=SKY.dustAt(n,t);if(q.a<0.004)continue;const s=SKY.DUST[n].s*Math.sqrt(q.f);
  g.fillStyle=`rgba(236,238,255,${f3(q.a)})`;g.fillRect(q.x-s/2,q.y-s/2,s,s);}}
// the painters: paint(k0, k1, fn) runs fn(t) every frame while B(k0) ≤ t ≤ B(k1), in the order registered
const PAINT=[];
const paint=(k0,k1,fn)=>{PAINT.push({a:B(k0),b:B(k1),fn});};
// the film's last beat and one more, so a painter given KEND runs to the last frame at any tempo
const KEND=(DEMO.duration-TOFF-B(0))/(B(1)-B(0))+1;
M.track(t=>{
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  g.fillStyle='#06050E';g.fillRect(0,0,W,H);
  for(const p of PAINT)if(t>=p.a&&t<=p.b)p.fn(t);
  dust(t);                                       // the dust comes up with the sky (the first frame is black)
});

/* ---------------- the mark (the 48 s film's) ---------------- */
const mark=(parent,w)=>{const e=M.el('div','jmark',`<img class="gl" src="assets_logo_m.png"><img class="m" src="assets_logo_m.png">`,parent);
  st(e,{width:w+'px',height:f1(w*1637/2145)+'px'});return {e,m:e.querySelector('.m'),gl:e.querySelector('.gl')};};

/* ================= the sky (k−1 to the end): a real night sky, a purple aurora, and the company's data as lights ================= */
// The user's sky (2026-12-20). Stars like their first reference, a real night sky: thousands of fine, crisp points and
// a faint Milky Way with dark dust lanes. Over them a purple aurora like their second reference: nebula clouds from
// deep indigo through violet and magenta to pink-white cores, here flowing slowly (calm, as the theme asks) round a dark
// middle that keeps the odd light and the tree clear.
//   STARC  the fine stars (FIELD), drawn once at full size     BANDC  the Milky Way's glow, drawn once at half size
//   TEXA, TEXB  two cloud textures drawn once at half size, that drift, turn and breathe under MASK, a fixed matte
// All of it is laid out over the sky the camera's turn shows (XW × XH from −PX, −PY) and shifted on screen by the turn.
// LIGHTS are the brighter stars, the company's data: the ordinary lights first, then the odd light (ODD, on MK in the
// sky), then the stars of the tree. The ordinary lights stream out from the odd light as the camera moves in, the nearer
// the faster (z from 0.3, far, to 1, near; k from DEPTH.light); the odd light and the tree are at infinity.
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
const BANDC=(()=>{const bw=Math.ceil(XW/2),bh=Math.ceil(XH/2),im=new ImageData(bw,bh),D=im.data;
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const {pr,cl,ln}=bandAt(2*x+1-PX,2*y+1-PY),I=0.17*pr*(0.35+1.1*cl*cl)*(1-0.85*ln),i=4*(y*bw+x);
    D[i]=Math.round(lerp(58,104,cl)*I);D[i+1]=Math.round(lerp(54,98,cl)*I);D[i+2]=Math.round(lerp(78,122,cl)*I);D[i+3]=255;}
  return canvasOf(im);})();
// the fine stars: integer pixel positions in the sky (from −PX, −PY), so each is one crisp point; most are faint, a
// quarter are bright; colours as in a real sky (mostly white, some blue-white, a few warm); the band holds more of
// them, its lanes hide some. The frame's 8,000 as approved (2026-12-21), then the sky the turn shows round it, as dense
const FIELD=[];
const STARC=(()=>{
  const [mx,my]=LAY.MK;
  const COL=[[214,216,255],[255,255,255],[255,244,228],[255,224,194],[255,198,180]], CW=[0.3,0.45,0.17,0.07,0.01];
  const pick=u=>{let k=0,s=CW[0];while(u>s&&k<4)s+=CW[++k];return COL[k];};
  const add=(x,y,u,v,w,band)=>{const bd=bandAt(x+0.5,y+0.5);
    if(band&&v>bd.pr*(0.5+0.8*bd.cl)*(1-0.8*bd.ln))return false;                     // the band's own stars
    let b=u*u*(1-0.5*bd.ln);
    const dm=Math.hypot(x+0.5-mx,y+0.5-my);
    if(dm<22)return false;
    if(dm<90)b=Math.min(b,0.1);                                                       // the odd light stands alone
    if(NODEP.some(([cx,cy])=>Math.hypot(x+0.5-cx,y+0.5-cy)<26))b=Math.min(b,0.18);    // so do the tree's stars
    FIELD.push({x,y,b,c:pick(w)});return true;};
  {const r=M.mulberry(1977);let n=0;while(n<8000){const x=Math.floor(r()*W), y=Math.floor(r()*H), u=r(), v=r(), w=r();if(add(x,y,u,v,w,n>=5600))n++;}}
  {const r=M.mulberry(1978), NX=Math.round(8000*(XA-1));let n=0;
   while(n<NX){const x=Math.floor(r()*XW)-PX, y=Math.floor(r()*XH)-PY, u=r(), v=r(), w=r();if(x>=0&&y>=0)continue;if(add(x,y,u,v,w,n>=0.7*NX))n++;}}
  const im=new ImageData(XW,XH), D=im.data;
  const px=(x,y,c,a)=>{x+=PX;y+=PY;if(x<0||y<0||x>=XW||y>=XH)return;const i=4*(y*XW+x),a8=Math.round(255*Math.min(1,a));if(a8<=D[i+3])return;
    D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=a8;};
  for(const {x,y,b,c} of FIELD){px(x,y,c,b);
    if(b>0.3){const h=0.3*b;px(x-1,y,c,h);px(x+1,y,c,h);px(x,y-1,c,h);px(x,y+1,c,h);}
    if(b>0.55){const h=0.11*b;px(x-1,y-1,c,h);px(x+1,y-1,c,h);px(x-1,y+1,c,h);px(x+1,y+1,c,h);}}
  const cs=canvasOf(im), sg=cs.getContext('2d');sg.globalCompositeOperation='lighter';
  for(const {x,y,b,c} of FIELD)if(b>0.86){const X=x+PX, Y=y+PY, gr=sg.createRadialGradient(X+0.5,Y+0.5,0,X+0.5,Y+0.5,4);
    gr.addColorStop(0,`rgba(${c},${f3(0.22*b)})`);gr.addColorStop(1,`rgba(${c},0)`);sg.fillStyle=gr;sg.fillRect(X-4,Y-4,9,9);}
  return cs;})();
// a cloud texture, tw × th texels with features about S texels across: gently domain-warped fractal noise (soft,
// billowing shapes, not marbled veins), its density the lo-hi percentiles of the field, eased so most of a cloud is dim
// and only its heart bright; colour by broad patches from blue-violet to magenta, deep indigo at the thin edges, brand
// pink and a lighter pink in the hearts, soft dark lanes; then the clouds' own glow (a blurred copy) laid over
// them, as in a photograph of a nebula; then a black point (the real sky, 2026-12-21): where its luma is under
// floor[0] a cloud is black, over floor[1] it is whole, eased between, so its faint veil no longer greys the night
// win [x, y, w, h]: the texels of the frame's texture as approved (2026-12-21) inside this bigger one, whose noise and
// levels it keeps, so the clouds in the frame are the same and the sky round it carries on from them
function nebula(seed,tw,th,S,warp,lo,hi,glow,floor,win){
  const [wx,wy,ww,wh]=win||[0,0,tw,th];
  const N=tw*th, f=new Float32Array(N), h=new Float32Array(N), ln=new Float32Array(N), o=seed*17.31;
  for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const px=(x-wx)/S+o, py=(y-wy)/S-0.7*o, i=y*tw+x;
    const q0=NZ.fbm(px,py,4), q1=NZ.fbm(px+5.2,py+1.3,4);
    f[i]=NZ.fbm(px+warp*q0,py+warp*q1,6); h[i]=sm(0.35,0.65,NZ.fbm(0.55*px+9.1,0.55*py-4.4,3));
    ln[i]=NZ.fbm(2.4*px+1.5*q1,2.4*py+1.5*q0,4);}
  const smp=[];for(let y=0;y<wh;y++)for(let x=0;x<ww;x++)if((y*ww+x)%7===0)smp.push(f[(y+wy)*tw+x+wx]);
  const srt=Float32Array.from(smp).sort(), a=srt[Math.floor(lo*srt.length)], b=srt[Math.floor(hi*srt.length)];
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
  if(floor){const im=x.getImageData(0,0,tw,th), E=im.data;
    for(let i=0;i<E.length;i+=4){const k=sm(floor[0],floor[1],0.299*E[i]+0.587*E[i+1]+0.114*E[i+2]);E[i]*=k;E[i+1]*=k;E[i+2]*=k;}
    x.putImageData(im,0,0);}
  return cv;
}
// the textures cover the frame as they move (1.36 times it), grown by the turn's margins on every side, centred on it
const TSW0=1.36*W, TSH0=1.36*H, TTW0=Math.ceil(TSW0/2), TTH0=Math.ceil(TSH0/2), OX=PX/2, OY=PY/2;
const TTW=TTW0+2*OX, TTH=TTH0+2*OY, TSW=TTW*TSW0/TTW0, TSH=TTH*TSH0/TTH0, WIN=[OX,OY,TTW0,TTH0];
const TEXA=nebula(3,TTW,TTH,300,1.6,0.22,0.97,0.3,[32,90],WIN), TEXB=nebula(8,TTW,TTH,170,2.2,0.5,0.995,0.25,[32,90],WIN);
// the matte: the clouds stand as two walls, left and right, and part down the middle, where the type, the odd light,
// the constellation and the end card live (as in the reference, a channel of open sky between them); each wall's edge
// wanders with height and bulges in and out, a faint veil of cloud crosses the channel, and the sky right round the
// odd light is clear
const MASK=(()=>{const mw=Math.ceil(XW/2),mh=Math.ceil(XH/2),im=new ImageData(mw,mh),D=im.data,A=LAY.aur,[mx,my]=LAY.MK;
  for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const X=2*x+1-PX,Y=2*y+1-PY,side=X<W/2?0:1;
    const u=Math.abs(X-W/2)/(W/2)+0.3*(NZ.fbm(Y/420+3.3+7*side,0.5+side,3)-0.5)+0.5*(NZ.fbm(X/520+21,Y/520+5,3)-0.5);
    const r=sm(A.rIn,A.rOut,Math.hypot(X-mx,Y-my));
    let e=sm(A.ch[0],A.ch[1],u)*r;
    e=Math.max(sm(0.05,0.9,e+0.3*(NZ.fbm(X/300+40,Y/300-12,3)-0.5)),0.1*r);   // and a faint veil over the channel
    D[4*(y*mw+x)+3]=Math.round(255*e);}
  return canvasOf(im);})();
const SKY=(()=>{
  const r=M.mulberry(2026), [mx,my]=LAY.MK, TAU=2*Math.PI;
  const segD=(x,y,[ax,ay],[bx,by])=>{const vx=bx-ax,vy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/((vx*vx+vy*vy)||1)));
    return Math.hypot(x-ax-u*vx,y-ay-u*vy);};
  const side=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
  // how near two segments come (0 where they cross)
  const segSeg=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0?0
    :Math.min(segD(a[0],a[1],c,d),segD(b[0],b[1],c,d),segD(c[0],c[1],a,b),segD(d[0],d[1],a,b));
  // the camera's turn (2026-12-22, «الكاميرا تمشي مع الشهاب ... إلى ما توصل النجمة»): at rest it looks PAN0 back along the
  // shooting star's flight; from the star's beat it turns with it, from rest to rest (a sine ease, under 8 px a frame),
  // and comes to rest on the odd light as the star goes out in it. camAt(t): how far the turn shifts the sky on screen
  const C0=B(TM.cam.move[0]), C1=B(TM.cam.move[1]);
  const camAt=t=>{if(t<=C0)return [PAN0[0],PAN0[1]+(window.SECTORS_OFF?0:skyDY(t+TOFF))];if(t>=C1)return [0,0];const k=1-ez.sin(P(t,C0,C1));return [PAN0[0]*k,PAN0[1]*k];};
  // the camera moves slowly in towards the odd light (the user's realistic reference, 2026-12-21): a thing with depth
  // rate k at (x0, y0) in the sky at t = 0 is at fly(x0, y0, k, t), 1/(1 − k t) times as far from the odd light, and looks
  // that much nearer (f); k = 0 is at infinity (the fine stars, the Milky Way, the aurora, the odd light, the tree and the
  // shooting star). On screen the turn then shifts it: at(x0, y0, k, t)
  const fly=(x0,y0,k,t)=>{const f=1/(1-k*t);return [mx+(x0-mx)*f,my+(y0-my)*f,f];};
  const at=(x0,y0,k,t)=>{const [x,y,f]=fly(x0,y0,k,t), c=camAt(t);return [x+c[0],y+c[1],f];};
  // a real sky's colours: mostly white, some blue-white, a few warm
  const LIGHTS=[], TINTL=[[255,255,255],[222,232,255],[255,244,230],[255,226,200]];
  // over the whole sky the turn shows; clear of the odd light, and while the tree is out (from half a beat before its
  // first star to its end) 40 px off its stars and 14 px off its links along their paths, so none crowds or crosses it
  const TT0=B(TM.tree.at-0.5), TT1=B(TM.end.fade[1]);
  while(LIGHTS.length<Math.round(234*XA)){
    const x=r()*XW-PX, y=r()*XH-PY, u=r(), z=0.3+0.7*u*u, s=1.1+1.5*r(), ph=r()*TAU, pd=3+4*r(), k=lerp(DEPTH.light[0],DEPTH.light[1],u), cw=r();
    const a=fly(x,y,k,TT0), b=fly(x,y,k,TT1);
    if(Math.hypot(x-mx,y-my)<80||NODEP.some(([cx,cy])=>segD(cx,cy,a,b)<40)||TSEG.some(([p,q])=>segSeg(a,b,p,q)<14))continue;
    LIGHTS.push({x,y,z,s,ph,pd,k,c:TINTL[cw<0.5?0:cw<0.8?1:cw<0.95?2:3]});
  }
  const ODD=LIGHTS.length;LIGHTS.push({x:mx,y:my,z:1,s:2.6,ph:0,pd:5,k:0,c:TINTL[0]});
  // the tree (2026-12-22, «ويطلع من النجمة نجوم جنبها وتترابط بدون ما يتقفل»): NODES, each a star that comes out of
  // another (its parent: the odd light for the first four) from beat k over each beats and settles at (x, y); LINKS, in
  // the same order, each joining a star to the one it came out of. Each star is a light too, where it is now (NIDX maps
  // a light to its star)
  const ro=M.mulberry(2061), NIDX=new Map();
  const NODES=TREE.map((n,m)=>{const i=LIGHTS.length;NIDX.set(i,m);
    LIGHTS.push({x:n.p[0],y:n.p[1],z:0.9,s:2.4,ph:ro()*TAU,pd:3+4*ro(),k:0,c:TINTL[0]});
    return {i,lv:n.lv,R:LAY.R[n.lv-1],k:n.k,each:n.each,x:n.p[0],y:n.p[1]};});
  NODES.forEach((n,m)=>{n.parent=TREE[m].pi<0?ODD:NODES[TREE[m].pi].i;});
  const LINKS=NODES.map(n=>({i:n.parent,j:n.i,lv:n.lv,k0:n.k,each:n.each}));
  // the star clusters (the reference's): globular and white, a few hundred points each in a Plummer profile cut at R
  // (half of them within 0.4 R), a few warm, in a faint unresolved glow; each comes slowly towards the camera (k)
  const rq=M.mulberry(1846), GLOBS=LAY.glob.map(([x,y,R,k,n])=>{const a=R/3.2, pts=[];
    while(pts.length<n){const u=Math.max(rq(),1e-6), rr=a/Math.sqrt(Math.pow(u,-2/3)-1), th=rq()*TAU, v=rq(), w=rq()<0.15?1:0;
      if(rr<=R)pts.push([rr*Math.cos(th),rr*Math.sin(th),0.22+0.78*v*v,w]);}
    return {x,y,R,k,z:0.55,stars:n,pts};});
  // the dust: fine specks right by the camera, the nearest layer (k from DEPTH.dust), each twinkling slowly
  const ru=M.mulberry(77), DUST=[];
  for(let n=0;n<Math.round(170*XA);n++)DUST.push({x:ru()*XW-PX,y:ru()*XH-PY,s:0.8+ru()*1.9,k:lerp(DEPTH.dust[0],DEPTH.dust[1],ru()),ph:ru()*TAU,f:0.4+ru()*0.6});
  // the data, as glowing stars (the user's change, 2026-12-20: «غير هذي وخلها نجوم مضيئة» turned the clip's streaks,
  // chips, shelves and columns into stars): brighter than the sky's stars, each a white core in a soft halo, the larger
  // ones with four thin spikes; scattered over the sky, never in clumps, clear of the odd light and the mark; real star
  // colours (white, blue-white, a few warm). Their own seed
  const rd=M.mulberry(1984), DATA=[], TINT=[[255,255,255],[236,240,255],[214,226,255],[255,244,232],[255,232,212]];
  const MW2=LAY.markW/2, MH2=LAY.markW*1637/2145/2;
  // a glowing star streams out with the camera too (k), so it keeps clear of the tree's stars and links along its path
  // while the tree is out (from half a second before its first star until it has gone), and of the clusters the whole
  // time (every 0.25 s)
  const TW=[], TA=[];for(let t=B(TM.tree.at)-0.5;t<=TT1+1e-9;t+=0.25)TW.push(t);for(let t=0;t<15;t+=0.25)TA.push(t);
  const keep=(x,y,k,e)=>Math.hypot(x-mx,y-my)>=100+e&&!(Math.abs(x-mx)<MW2+e+24&&Math.abs(y-my)<MH2+e+24)&&x-e>6-PX&&x+e<W-6&&y-e>6-PY&&y+e<H-6
    &&TW.every(t=>{const [px,py]=at(x,y,k,t);return NODEP.every(p=>Math.hypot(px-p[0],py-p[1])>=56+e)&&TSEG.every(([a,b])=>segD(px,py,a,b)>=30+e);})
    &&TA.every(t=>{const [px,py]=fly(x,y,k,t);return GLOBS.every(c=>{const [qx,qy,qf]=fly(c.x,c.y,c.k,t);return Math.hypot(px-qx,py-qy)>=c.R*qf+e+14;});});
  const onBeat=t=>{const k=(t-B(0))/(B(1)-B(0));return Math.abs(k-Math.round(k))<0.18;};
  const glintTimes=[];
  for(let tries=0;DATA.length<Math.round(LAY.glow*XA)&&tries<60000;tries++){
    // spikes on a few of the brightest only, as on a photograph's brightest stars
    const x=rd()*XW-PX, y=rd()*XH-PY, z=0.35+0.65*rd(), r=1.1+1.2*z, R=Math.round(Math.max(3.4*r,6+9*z*z)), spike=rd()<(z>=0.8?0.3:0)?Math.round(8+16*z):0;
    const k=lerp(DEPTH.data[0],DEPTH.data[1],(z-0.35)/0.65);
    if(!keep(x,y,k,Math.max(R,spike))||DATA.some(d=>Math.hypot(d.x-x,d.y-y)<40))continue;
    const c=rd(), col=TINT[c<0.45?0:c<0.68?1:c<0.84?2:c<0.94?3:4];
    const ph=rd()*TAU, pd=2+3*rd(), ng=(v=>v<0.4?0:v<0.85?1:2)(rd());
    // a glint or two each, off the beat, never more than four within 0.15 s of each other
    const glints=[];
    for(let n=0,k=0;n<ng&&k<40;k++){const tg=B(TM.sky.in[1])+(14.6-B(TM.sky.in[1]))*rd();
      if(onBeat(tg)||glintTimes.filter(v=>Math.abs(v-tg)<=0.15).length>=4||glints.some(v=>Math.abs(v-tg)<1))continue;
      glints.push(tg);glintTimes.push(tg);n++;}
    DATA.push({kind:'star',x,y,z,k,r,R,spike,col,ph,pd,glints});
  }
  const ramp=t=>dec(t,B(TM.sky.in[0]),B(TM.sky.in[1]));
  const PEAKS=TM.blink.peaks.map(B);
  // one blink: up to 1 in 0.2 s (with its flare), back down in 0.35 s, peaking on its own (off-beat) time
  const env=d=>d<-0.2||d>0.35?0:d<0?ez.sin((d+0.2)/0.2):1-ez.dec(d/0.35);
  const blink=t=>Math.max(0,...PEAKS.map(p=>env(t-p)));
  const base=z=>0.16+0.62*(z-0.3)/0.7;
  const fold=t=>dec(t,B(TM.mark.hit),B(TM.mark.hit+1));            // the odd light folding into the mark
  const dim=t=>lerp(1,0.6,dec(t,B(TM.end.fade[0]),B(TM.end.fade[1])));   // the sky dims to 60 % as the tree goes back
  const oddRaw=t=>Math.max(0.55+0.45*blink(t),lerp(0.55,1,ez.dec(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1])))));
  // a light where it is now: a star of the tree where it has come out to; the odd light where the turn puts it, going
  // into the mark from the hit; an ordinary light streaming out, a slow twinkle (3-7 s, never on the beat), brighter as
  // it nears, dimming with the sky
  function lightAt(i,t){
    if(NIDX.has(i)){const q=nodeAt(NIDX.get(i),t);return {x:q.x,y:q.y,f:1,b:q.a};}
    if(i===ODD){const c=camAt(t);return {x:mx+c[0],y:my+c[1],f:1,b:Math.min(1,oddRaw(t)*(1-fold(t))*ramp(t))};}
    const L=LIGHTS[i], [x,y,f]=at(L.x,L.y,L.k,t);
    return {x,y,f,b:Math.min(1,base(L.z)*(0.85+0.15*Math.sin(TAU*t/L.pd+L.ph))*Math.pow(f,0.7)*dim(t)*ramp(t))};
  }
  // a cluster and a speck of dust on the camera's way in (the dust does not dim: it is by the camera)
  const globAt=(n,t)=>{const c=GLOBS[n], [x,y,f]=at(c.x,c.y,c.k,t);return {x,y,s:f,a:ramp(t)*dim(t)};};
  const dustAt=(n,t)=>{const d=DUST[n], [x,y,f]=at(d.x,d.y,d.k,t);return {x,y,f,a:0.27*(0.55+0.45*Math.sin(t*d.f*2+d.ph))*ramp(t)};};
  // the shooting star (2026-12-22, «حط الشهاب واقعي ... وحط حركاتها واقعية، مو يدور كذا يفحط. ولا تحط عليه أشياء مثل
  // الأنمي كذا هاله», with a photograph of one): straight across the sky at one speed V, from beyond the frame's top left
  // (its glow 30 px past the edge on its beat) to the odd light on k19; it brightens over its first 1.1 s (lum, 0.4 to
  // 1) and, going out in the light, flares a little (its glow to 2.2 times) and is gone by k19.9. Its train is the path
  // it burned: a point it passed τ ago glows lum then × (0.85 e^(−τ/0.2) + 0.18 e^(−τ/0.6)), so it fades behind the
  // head and lingers about a second, narrowing from 3.9 px to 0.9 px. It is at infinity with the stars
  const T0=B(TM.meteor.in), T1=B(TM.meteor.at), TO=B(TM.meteor.out), G=LAY.meteor.glow, UX=UM[0], UY=UM[1];
  const SM=Math.min((my+G+30)/UY,(mx+G+30)/UX), LM=SM+PAN0[0]*UX+PAN0[1]*UY, V=LM/(T1-T0);
  const sky=s=>[mx-(LM-s)*UX,my-(LM-s)*UY];
  const lum=t=>t<T0?0:0.4+0.6*ez.sin(P(t,T0,T0+1.1));
  const flare=t=>ez.sin(P(t,T1-0.12,T1))*(1-ez.dec(P(t,T1,TO)));
  const glowOf=tau=>0.85*Math.exp(-tau/0.2)+0.18*Math.exp(-tau/0.6);
  const I=(t,tau)=>lum(t-tau)*glowOf(tau);
  // the train's youngest age (0 while the star flies, then the time since it went out) and the oldest it keeps (1.5 s);
  // the age at which it glows under v (it only fades with age); where the point of age τ is on screen now
  const ages=t=>[Math.max(0,t-T1),Math.min(1.5,t-T0)];
  const fadeAge=(t,v)=>{const [a,b]=ages(t);if(b<=a||I(t,a)<v)return a;if(I(t,b)>=v)return b;let lo=a,hi=b;
    for(let k=0;k<32;k++){const md=(lo+hi)/2;if(I(t,md)>=v)lo=md;else hi=md;}return lo;};
  const posAge=(t,tau)=>{const [x,y]=sky(Math.max(0,Math.min(LM,V*(t-tau-T0)))), c=camAt(t);return [x+c[0],y+c[1]];};
  function meteorAt(t){
    const [x,y]=posAge(t,0), a0=ages(t)[0], tv=t<T0?0:fadeAge(t,0.04), [tx,ty]=t<T0?[x,y]:posAge(t,tv), fl=flare(t);
    return {x,y,tx,ty,trail:t<T0?0:V*(tv-a0),a:t<T0?0:t<=T1?1:1-ez.sin(P(t,T1,TO)),b:lum(t)*(1+0.6*fl),glow:G*(1+1.2*fl)};
  }
  // the train as drawn: 37 points from its youngest age to where it glows under 0.006, closer together near the head,
  // each [x, y, width, glow, age]
  function trainAt(t){
    if(t<T0)return [];const a=ages(t)[0], d=fadeAge(t,0.006);if(d-a<1e-3)return [];
    const out=[];for(let k=0;k<=36;k++){const tau=a+(d-a)*Math.pow(k/36,1.6), [x,y]=posAge(t,tau);out.push([x,y,0.9+3*Math.exp(-tau/0.25),I(t,tau),tau]);}
    return out;
  }
  // a star of the tree comes out of the one before it from its beat, slowing into its place along its link's line (no
  // overshoot), dim and small at first, and holds there, blooming softly as it settles; on the hit it goes back in along
  // the same line, the third generation first, then the second, then the first (end.fold), and fades as it arrives
  const FOLD=TM.end.fold.map(([a,b])=>[B(a),B(b)]);
  const benv=d=>d<-0.1||d>0.6?0:d<0?ez.sin((d+0.1)/0.1):1-ez.dec(d/0.6);
  function nodeAt(m,t){
    const n=NODES[m], tA=B(n.k), tZ=B(n.k+n.each), [f0,f1]=FOLD[n.lv-1], out=ez.prem(P(t,tA,tZ)), back=ez.ioC(P(t,f0,f1)), e=out*(1-back);
    const p=lightAt(n.parent,t), q=n.parent===ODD?[mx,my]:[NODES[NIDX.get(n.parent)].x,NODES[NIDX.get(n.parent)].y];
    return {x:p.x+(n.x-q[0])*e,y:p.y+(n.y-q[1])*e,R:n.R,out,back,open:(0.45+0.55*ez.outC(P(t,tA,tA+0.6*(tZ-tA))))*(1-0.4*back),
      bloom:benv(t-tZ),a:ez.sin(P(t,tA,tA+0.35*(tZ-tA)))*(1-ez.sin(P(back,0.75,1)))};
  }
  // a link runs from just outside the star it leaves (the light's core, HUB, for the first four) to just short of the
  // star it reaches, between where they are now, and shows as that star clears the one it came out of (a)
  const radOf=i=>i===ODD?LAY.hub:NODES[NIDX.get(i)].R;
  const linesAt=t=>LINKS.map((l,m)=>{const p=lightAt(l.i,t), q=nodeAt(m,t), d=Math.hypot(q.x-p.x,q.y-p.y), r0=radOf(l.i)+5, r1=NODES[m].R+5;
    if(d<=r0+r1)return {i:l.i,j:l.j,lv:l.lv,a:0,x0:p.x,y0:p.y,x1:p.x,y1:p.y};
    const ux=(q.x-p.x)/d, uy=(q.y-p.y)/d;
    return {i:l.i,j:l.j,lv:l.lv,a:q.a*ez.sin(P(d,r0+r1,r0+r1+24)),x0:p.x+ux*r0,y0:p.y+uy*r0,x1:q.x-ux*r1,y1:q.y-uy*r1};});
  // small stars along the links of the first two generations, as in the reference's constellation: one on each, part
  // way along it (its own seed), lit in 0.35 s once the star it reaches has settled, and gone over the first 60 % of
  // that star's way back
  const rk=M.mulberry(3131), LINKSTARS=LINKS.map((l,n)=>l.lv<3?{link:n,u:0.36+0.26*rk()}:null).filter(Boolean);
  function linkStarAt(n,t){
    const q=LINKSTARS[n], l=LINKS[q.link], s=linesAt(t)[q.link], tZ=B(l.k0+l.each), [f0,f1]=FOLD[l.lv-1];
    return {x:s.x0+(s.x1-s.x0)*q.u,y:s.y0+(s.y1-s.y0)*q.u,a:s.a*ez.sin(P(t,tZ,tZ+0.35))*(1-ez.sin(P(t,f0,f0+0.6*(f1-f0))))};
  }
  // a glowing star: a slow twinkle (2-5 s), a glint or two (up in 0.1 s, down in 0.4 s), in with the sky and dimmed with it
  const genv=d=>d<-0.1||d>0.4?0:d<0?ez.sin((d+0.1)/0.1):1-ez.dec(d/0.4);
  function dataAt(i,t){
    const d=DATA[i], g=Math.max(0,...d.glints.map(v=>genv(t-v))), [x,y]=at(d.x,d.y,d.k,t);
    return {x,y,b:Math.min(1,(0.42+0.4*d.z)*(0.8+0.2*Math.sin(TAU*t/d.pd+d.ph))+0.45*g)*ramp(t)*dim(t)};
  }
  // the odd light's flare, as at the heart of the clip: a thin cross whose arms grow with each blink, rising from 0.2 s
  // before the light's peak, peaking with it (off the beat) and fading in 0.45 s (sine eases: it never jumps); with the
  // blinks only (2026-12-22: no lens flare as the shooting star goes out in the light). x, y: the light, where it is now
  const cenv=d=>d<-0.2||d>0.45?0:d<0?ez.sin((d+0.2)/0.2):1-ez.sin(d/0.45);
  function crossAt(t){
    const k=Math.max(...PEAKS.map(p=>cenv(t-p))), c=camAt(t);
    return {x:mx+c[0],y:my+c[1],a:k**1.5*ramp(t),h:LAY.cross[0]*(0.35+0.65*k),v:LAY.cross[1]*(0.35+0.65*k)};
  }
  // the aurora, much fainter in the real sky (2026-12-21): in with the sky to 0.24, up to 0.36 from k13 to k19
  // (aur.rise), back to 0.24 under the mark (sine eases: under 0.01 a frame); its two layers drift apart, turn a degree
  // or so and breathe on slow periods of their own
  function auroraAt(t){
    const a=0.24*ez.sin(P(t,B(TM.sky.in[0]),B(TM.sky.in[1]+1)))+0.12*ez.sin(P(t,B(TM.aur.rise[0]),B(TM.aur.rise[1])))
      -0.12*ez.sin(P(t,B(TM.end.dip[0]),B(TM.end.dip[1]))), u=t/15;
    return {a,A:{x:-6*t,y:-3.5*t,rot:0.022*u,s:1+0.05*u,k:0.9+0.1*Math.sin(TAU*t/9.7+0.8)},
      B:{x:5*t,y:3*t,rot:-0.018*u,s:1.06-0.06*u,k:0.5+0.08*Math.sin(TAU*t/7.3+2.1)}};
  }
  return {LIGHTS,ODD,NODES,LINKS,FIELD,DATA,GLOBS,DUST,LINKSTARS,HUB:LAY.hub,lightAt,dataAt,globAt,dustAt,linkStarAt,
    crossAt,meteorAt,trainAt,camAt,linesAt,nodeAt,auroraAt,ramp,dim,MV:V,glowOf};     // MV, glowOf: version 2's sector stars fly version 1's star
})();
window.SKY=SKY;
// the sky at infinity is shifted on screen by the camera's turn (SKY.camAt): the Milky Way and the fine stars are drawn
// from the sky's top left (−PX, −PY)
function drawBand(t){const k=SKY.ramp(t)*SKY.dim(t);if(k<0.004)return;const c=SKY.camAt(t);
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k;g.drawImage(BANDC,c[0]-PX,c[1]-PY,2*BANDC.width,2*BANDC.height);g.restore();}
// composed at half size (the textures and the matte are half size), then laid over the frame; the clouds and their
// matte belong to the sky, so they turn with it
const AUR=document.createElement('canvas');AUR.width=Math.ceil(W/2);AUR.height=Math.ceil(H/2);const ag=AUR.getContext('2d');
function drawAurora(t){
  const u=SKY.auroraAt(t);if(u.a<0.002)return;
  const c=SKY.camAt(t), cx=W/2+c[0], cy=H/2+c[1];
  ag.setTransform(1,0,0,1,0,0);ag.globalAlpha=1;ag.globalCompositeOperation='source-over';ag.clearRect(0,0,AUR.width,AUR.height);
  // B over A by screen, so the bright hearts stay pink instead of clipping to white
  for(const [L,tex,op] of [[u.A,TEXA,'source-over'],[u.B,TEXB,'screen']]){
    const cs=0.5*L.s*Math.cos(L.rot), sn=0.5*L.s*Math.sin(L.rot);
    ag.globalCompositeOperation=op;ag.globalAlpha=L.k;ag.setTransform(cs,sn,-sn,cs,(cx+L.x)/2,(cy+L.y)/2);ag.drawImage(tex,-TSW/2,-TSH/2,TSW,TSH);}
  ag.setTransform(1,0,0,1,0,0);ag.globalAlpha=1;ag.globalCompositeOperation='destination-in';ag.drawImage(MASK,(c[0]-PX)/2,(c[1]-PY)/2);
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=u.a;g.drawImage(AUR,0,0,W,H);g.restore();
}
function drawField(t){const k=SKY.ramp(t)*SKY.dim(t);if(k<0.004)return;const c=SKY.camAt(t);g.save();g.globalAlpha=k;g.drawImage(STARC,c[0]-PX,c[1]-PY);g.restore();}
// the ordinary lights in a real sky's colours (L.c), a little larger as they near the camera, then the odd light (the
// tree's stars are drawn as stars, below)
function drawSky(t){
  const {LIGHTS,ODD}=SKY;
  for(let i=0;i<ODD;i++){
    const L=LIGHTS[i], p=SKY.lightAt(i,t);if(p.b<0.004)continue;
    const c=L.c.join(','), rr=Math.max(0.55,0.5*L.s*L.z)*Math.sqrt(p.f);
    if(L.z>0.85){g.fillStyle=`rgba(${c},${f3(0.13*p.b)})`;g.beginPath();g.arc(p.x,p.y,rr*2.8,0,2*Math.PI);g.fill();}
    g.fillStyle=`rgba(${c},${f3(p.b)})`;g.beginPath();g.arc(p.x,p.y,rr,0,2*Math.PI);g.fill();
  }
  // the odd light: white at its heart, in a soft violet haze (Marsad's, faint) that grows with its brightness
  const o=SKY.lightAt(ODD,t);if(o.b<0.004)return;
  const k=Math.max(0,(o.b-0.55)/0.45);            // 0 at rest, 1 at a blink's peak and once it holds steady
  haze(o.x,o.y,26+40*k,'190,160,255',(0.08+0.26*k)*Math.min(1,o.b/0.55));
  g.fillStyle=`rgba(232,224,255,${f3(0.55*o.b)})`;g.beginPath();g.arc(o.x,o.y,4.6+2.2*k,0,2*Math.PI);g.fill();
  g.fillStyle=`rgba(255,255,255,${f3(o.b)})`;g.beginPath();g.arc(o.x,o.y,2.4+0.8*k,0,2*Math.PI);g.fill();
}
// a glowing star, drawn once at full strength (dataAt gives its alpha each frame): a soft halo, four thin spikes on
// the larger ones, a white core
function sprite(d){
  const e=Math.ceil(Math.max(d.R,d.spike))+2, c=document.createElement('canvas'), x=c.getContext('2d'), col=d.col.join(',');
  c.width=c.height=2*e;
  const h=x.createRadialGradient(e,e,0,e,e,d.R);
  h.addColorStop(0,`rgba(${col},0.42)`);h.addColorStop(0.25,`rgba(${col},0.16)`);h.addColorStop(0.6,`rgba(${col},0.035)`);h.addColorStop(1,`rgba(${col},0)`);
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
// a star cluster: its faint unresolved glow, then its stars as fine points in batches by colour and brightness (eight
// levels), at its place and scale on the camera's way in
const GB=SKY.GLOBS.map(c=>{const m=new Map();for(const [dx,dy,b,w] of c.pts){const key=w+':'+Math.max(1,Math.round(8*b));
  if(!m.has(key))m.set(key,[]);m.get(key).push([dx,dy]);}return [...m].map(([key,pts])=>{const [w,l]=key.split(':').map(Number);return {w,l,pts};});});
function drawGlobs(t){
  g.save();g.globalCompositeOperation='lighter';
  SKY.GLOBS.forEach((c,n)=>{const q=SKY.globAt(n,t);if(q.a<0.004)return;
    const hr=0.55*c.R*q.s, hg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,hr);
    hg.addColorStop(0,`rgba(236,236,255,${f3(0.16*q.a)})`);hg.addColorStop(0.4,`rgba(226,226,255,${f3(0.06*q.a)})`);hg.addColorStop(1,'rgba(220,220,255,0)');
    g.globalAlpha=1;g.fillStyle=hg;g.beginPath();g.arc(q.x,q.y,hr,0,2*Math.PI);g.fill();
    for(const {w,l,pts} of GB[n]){g.globalAlpha=Math.min(1,l/8*q.a);g.fillStyle=w?'rgb(255,236,212)':'#FFFFFF';g.beginPath();
      for(const [dx,dy] of pts)g.rect(q.x+dx*q.s-0.6,q.y+dy*q.s-0.6,1.2,1.2);
      g.fill();}});
  g.restore();
}
// the odd light's flare with each blink: a soft bloom, two soft anamorphic bands (wide and thin), the thin bright arms,
// and two fainter streaks either side of the upright arm, as in the clip, on the light where it is now
function drawCross(t){
  const c=SKY.crossAt(t);if(c.a<0.004)return;
  const x=c.x, y=c.y, a=c.a, R=LAY.cross[2];g.save();g.globalCompositeOperation='lighter';
  const bl=g.createRadialGradient(x,y,0,x,y,R);
  bl.addColorStop(0,`rgba(236,228,255,${f3(0.3*a)})`);bl.addColorStop(0.3,`rgba(196,176,252,${f3(0.11*a)})`);bl.addColorStop(1,'rgba(150,120,240,0)');
  g.fillStyle=bl;g.beginPath();g.arc(x,y,R,0,2*Math.PI);g.fill();
  for(const [rx,ry,al] of [[c.h,22,0.26],[16,c.v,0.16]]){
    g.save();g.translate(x,y);g.scale(rx/10,ry/10);const e=g.createRadialGradient(0,0,0,0,0,10);
    e.addColorStop(0,`rgba(226,216,255,${f3(al*a)})`);e.addColorStop(1,'rgba(150,120,240,0)');g.fillStyle=e;g.beginPath();g.arc(0,0,10,0,2*Math.PI);g.fill();g.restore();}
  for(const [dx,dy,L,o,k] of [[1,0,c.h,0,1],[-1,0,c.h,0,1],[0,1,c.v,0,1],[0,-1,c.v,0,1],[0,1,0.6*c.v,7,0.35],[0,-1,0.6*c.v,-7,0.35],[0,-1,0.45*c.v,14,0.2],[0,1,0.45*c.v,-13,0.2]]){
    const gr=g.createLinearGradient(x+o,y,x+o+dx*L,y+dy*L);
    gr.addColorStop(0,`rgba(255,255,255,${f3(0.55*a*k)})`);gr.addColorStop(0.15,`rgba(228,218,255,${f3(0.3*a*k)})`);
    gr.addColorStop(0.5,`rgba(170,150,245,${f3(0.1*a*k)})`);gr.addColorStop(1,'rgba(140,110,235,0)');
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
paint(-1.5,KEND,drawGlobs);
paint(-1.5,KEND,drawData);
paint(-1.5,KEND,drawSky);
paint(-1.5,KEND,drawCross);

/* ================= k10 to the hit: a real shooting star into the light; from the breakdown the tree comes out of it ================= */
// the shooting star as in the user's photograph: its train a single straight streak that narrows and fades behind the
// head, white by the head and cooling to lavender as it ages, drawn three times (a faint wide glow, a soft one, the
// core); its head a small white point in a small soft glow (22 px, no halo, no lens star, no ribbons or glitter)
const trainCol=tau=>{const u=Math.min(1,tau/0.9);return `${Math.round(lerp(255,186,u))},${Math.round(lerp(255,176,u))},255`;};
function drawMeteor(t){drawStar(SKY.meteorAt(t),SKY.trainAt(t));}
function drawStar(m,tr){                         // a star's head m and its train tr (version 2 draws its sector stars with it)
  g.save();g.globalCompositeOperation='lighter';
  if(tr.length>1){
    const [x0,y0]=tr[0], [xl,yl]=tr[tr.length-1], L=Math.hypot(xl-x0,yl-y0);
    if(L>0.5){const nx=-(yl-y0)/L, ny=(xl-x0)/L;
      for(const [ws,as] of [[5,0.06],[2.3,0.2],[1,1]]){
        const gr=g.createLinearGradient(x0,y0,xl,yl);
        for(const [x,y,,v,tau] of tr)gr.addColorStop(Math.min(1,Math.hypot(x-x0,y-y0)/L),`rgba(${trainCol(tau)},${f3(Math.min(1,as*v))})`);
        g.fillStyle=gr;g.beginPath();
        tr.forEach(([x,y,w],k)=>{const h=ws*w/2;if(k)g.lineTo(x+nx*h,y+ny*h);else g.moveTo(x+nx*h,y+ny*h);});
        for(let k=tr.length-1;k>=0;k--){const [x,y,w]=tr[k], h=ws*w/2;g.lineTo(x-nx*h,y-ny*h);}
        g.closePath();g.fill();}}}
  if(m.a>0.002){const {x,y}=m, R=m.glow, k=Math.min(1,m.b)*m.a;
    const hg=g.createRadialGradient(x,y,0,x,y,R);
    hg.addColorStop(0,`rgba(255,255,255,${f3(k)})`);hg.addColorStop(0.12,`rgba(244,242,255,${f3(0.8*k)})`);
    hg.addColorStop(0.3,`rgba(214,208,255,${f3(0.2*k)})`);hg.addColorStop(0.6,`rgba(186,172,255,${f3(0.045*k)})`);hg.addColorStop(1,'rgba(170,150,255,0)');
    g.fillStyle=hg;g.beginPath();g.arc(x,y,R,0,2*Math.PI);g.fill();
    g.fillStyle=`rgba(255,255,255,${f3(k)})`;g.beginPath();g.arc(x,y,LAY.meteor.core*(0.75+0.25*Math.min(1,m.b)),0,2*Math.PI);g.fill();}
  g.restore();
}
// each link a thin lavender-white line with a faint violet glow, like the reference's constellation (2026-12-21), finer
// further out, between its two stars where they are now. Per generation: width, glow, alpha, and the gradient from the
// star it leaves to the one it reaches (whiter at the far end)
const LW={1:[1.4,6,0.95,['#D9CCFF','#ECE6FF','#FFFFFF']],2:[1.2,5,0.9,['#D2C6FF','#E6E0FF','#F8F6FF']],3:[1,4,0.8,['#C8BCF6','#DED6FF','#F0ECFF']]};
function drawLines(t){
  for(const l of SKY.linesAt(t)){if(l.a<=0.002)continue;
    const [lw,gb,al,cs]=LW[l.lv], gr=g.createLinearGradient(l.x0,l.y0,l.x1,l.y1);
    gr.addColorStop(0,cs[0]);gr.addColorStop(0.7,cs[1]);gr.addColorStop(1,cs[2]);
    g.save();g.globalAlpha=l.a*al;g.strokeStyle=gr;g.lineWidth=lw;g.lineCap='round';g.shadowColor='rgba(190,170,255,0.55)';g.shadowBlur=gb;
    g.beginPath();g.moveTo(l.x0,l.y0);g.lineTo(l.x1,l.y1);g.stroke();g.restore();}
}
// a star of the tree: a white star like the reference's constellation (2026-12-21), a crisp white core in a soft lavender
// glow that blooms a little as it settles (no lens: the glow falls off from the core, it has no rim)
function drawNodes(t){
  g.save();g.globalCompositeOperation='lighter';
  for(let m=0;m<SKY.NODES.length;m++){
    const q=SKY.nodeAt(m,t);if(q.a<=0.002)continue;
    const lv=SKY.NODES[m].lv, hr=1.7*q.R*q.open, hb=(0.22+0.2*q.bloom)*q.a;
    const hg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,hr);
    hg.addColorStop(0,`rgba(226,218,255,${f3(hb)})`);hg.addColorStop(0.35,`rgba(200,186,255,${f3(0.35*hb)})`);hg.addColorStop(1,'rgba(180,160,255,0)');
    g.fillStyle=hg;g.beginPath();g.arc(q.x,q.y,hr,0,2*Math.PI);g.fill();
    const cr=1.8*(lv===1?2.6:2.1)*q.open, cg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,cr);
    cg.addColorStop(0,`rgba(255,255,255,${f3(q.a)})`);cg.addColorStop(0.5,`rgba(255,255,255,${f3(0.85*q.a)})`);cg.addColorStop(1,'rgba(235,228,255,0)');
    g.fillStyle=cg;g.beginPath();g.arc(q.x,q.y,cr,0,2*Math.PI);g.fill();
  }
  g.restore();
}
// the small stars along the links: a white point in a small soft glow
function drawLinkStars(t){
  g.save();g.globalCompositeOperation='lighter';
  for(let n=0;n<SKY.LINKSTARS.length;n++){const q=SKY.linkStarAt(n,t);if(q.a<0.004)continue;
    const hg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,5);hg.addColorStop(0,`rgba(226,218,255,${f3(0.32*q.a)})`);hg.addColorStop(1,'rgba(200,186,255,0)');
    g.fillStyle=hg;g.beginPath();g.arc(q.x,q.y,5,0,2*Math.PI);g.fill();
    g.fillStyle=`rgba(255,255,255,${f3(q.a)})`;g.beginPath();g.arc(q.x,q.y,1.4,0,2*Math.PI);g.fill();}
  g.restore();
}
paint(TM.meteor.in,TM.meteor.at+4.5,drawMeteor);         // its train lingers up to 1.5 s after it goes out
paint(TM.tree.at,KEND,drawLines);
paint(TM.tree.at,KEND,drawLinkStars);
paint(TM.tree.at,KEND,drawNodes);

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

/* ================= version 2: the sectors (k0 to k22, on version 2's clock) ================= */
// The user (2026-12-22): «... أبغاه يمشي فوق قطاعات مختلفة، مثلا فوق مزارع، فوق مصانع، فوق مدينة حضارية، فوق منطقة شركات
// ... كأنك قاعد توضح القطاعات اللي ممكن يخدمها مرصد. في النهاية يصير اللقطة هذه الثانية اللي هي في الفضاء». Four night scenes
// (generated realistic pictures, ASSETS.md; 8 % over the frame), a bar each, cut on the bar lines. In each the camera flies
// slowly forward: the sky stays, the ground comes nearer, the nearest fastest. The same shooting star crosses each, from
// beyond the left edge on the cut to beyond the right on the next, on one line at one speed (ang degrees below the
// horizontal), above the skyline: version 1's star, its head, glow and train the same in px. From k16 the camera rises
// from the towers into version 1's sky (the tilt: TILT px, slow in and slow out): the photo goes down, the star's last
// train with it, and version 1's sky comes down with them (camAt). The photo's top is feathered into it, further the
// higher the camera is (three times the way it has risen, up to L2.feather px): the stars come out from the top as the
// city's glow is left below, and the light that changed blinks clear of the photo. Once version 1's sky reaches the
// bottom of the frame the photo, by then only sky, dissolves into it, gone on k22
const B2=k=>M.B(k);
const SC=[{n:'farms',k:[0,4]},{n:'factories',k:[4,8]},{n:'city',k:[8,12]},{n:'towers',k:[12,16]}], TM2={tilt:[16,22]};
// thru: the frame point (px, at rest) each scene's path runs through. depth, the camera's way: v, the point it flies towards
// (px); n, how near each row of the picture is, [row, the bar's flight over the row's distance]: 0 for the sky, growing
// down the ground (one over the distance is linear in the row), one value where buildings stand at one distance. It grows
// gently, 3.4 degrees of lean at most: a steep one leans whatever stands upright (it bent a lamp post by 13)
const L2=M.pick(
  {ang:10,tilt:800,feather:560,thru:{farms:[1460,370],factories:[448,300],city:[960,400],towers:[1100,400]},
   depth:{farms:{v:[960,540],n:[[310,0],[435,0.03],[540,0.03],[1123,0.065]]}, factories:{v:[960,930],n:[[290,0],[480,0.05],[1123,0.05]]},
          city:{v:[704,830],n:[[660,0],[790,0.045],[830,0.045],[1123,0.0585]]}, towers:{v:[1060,1060],n:[[290,0],[545,0.045],[1123,0.045]]}}},
  {ang:25,tilt:1300,feather:1000,thru:{farms:[1029,788],factories:[540,620],city:[540,640],towers:[540,660]},
   depth:{farms:{v:[600,1285],n:[[1040,0],[1165,0.03],[1285,0.03],[1997,0.067]]}, factories:{v:[540,1770],n:[[1000,0],[1225,0.05],[1997,0.05]]},
          city:{v:[430,1290],n:[[1060,0],[1220,0.035],[1290,0.035],[1997,0.07]]}, towers:{v:[600,1780],n:[[950,0],[1250,0.045],[1997,0.045]]}}});
const AW=W>H?2074:1166, AH=W>H?1166:2074, AX=(AW-W)/2, AY=(AH-H)/2, TILT=L2.tilt;     // the pictures, centred on the frame
window.CUTS=[4,8,12].map(B2);                     // sub-frames never reach across a cut
const SHOP=M.el('div','sc-hold',null,document.body);SHOP.style.display='none';
const IMG=Object.fromEntries(SC.map(s=>{const e=M.el('img','sc-img',null,SHOP);e.src=`films/marsad-teaser-sectors/assets/${s.n}-${DEMO.format}.jpg`;return [s.n,e];}));
const sceneAt=t=>t<0?-1:t<B2(4)?0:t<B2(8)?1:t<B2(12)?2:t<B2(TM2.tilt[1])?3:-1;
const tiltAt=t=>ez.sin(P(t,B2(TM2.tilt[0]),B2(TM2.tilt[1])));
function skyDY(t){return t<B2(TM2.tilt[1])?-TILT*(1-tiltAt(t)):0;}              // how far version 1's sky sits above its place
const EF=1-(PAN0[1]-20)/TILT;                    // the tilt at which version 1's sky reaches the frame's bottom (20 px spare)
// a scene's photo: u, how far the camera has flown (1 over the scene's bar, at one speed; through the tilt it comes to rest,
// at 1.35), dy, how far the tilt has taken it down, its opacity a, and fe, how far down from its top it is feathered (px)
function photoAt(t){const i=sceneAt(t);if(i<0)return null;
  const [a,b]=SC[i].k, e=i===3?tiltAt(t):0, w=(t-B2(a))/(B2(b)-B2(a));
  return {i,u:Math.max(0,w<=1?w:1+0.35*(1-Math.exp(-(w-1)/0.35))),dy:TILT*e,
    a:(i===0?ez.sin(P(t,0,0.4)):1)*(1-ez.sin(P(e,EF,1))),fe:Math.min(L2.feather,3*TILT*e)};}
// the flight forward: a point (x, y) of the picture (frame px at rest) after u bars of it, and the row of the picture seen
// at the frame's row Y (each piece of n is linear, so it solves in closed form)
function nearAt(n,y){if(y<=n[0][0])return n[0][1];
  for(let k=1;k<n.length;k++)if(y<=n[k][0])return lerp(n[k-1][1],n[k][1],(y-n[k-1][0])/(n[k][0]-n[k-1][0]));return n[n.length-1][1];}
function flyAt(d,x,y,u){const s=1/(1-u*nearAt(d.n,y));return [d.v[0]+(x-d.v[0])*s,d.v[1]+(y-d.v[1])*s];}
function rowAt(d,Y,u){const n=d.n, h=d.v[1];if(Y<=n[0][0])return Y;             // above n's first row: the sky, at rest
  let k=1;while(k<n.length-1&&Y>flyAt(d,0,n[k][0],u)[1])k++;
  const [y0,n0]=n[k-1], m=(n[k][1]-n0)/(n[k][0]-y0);return (h+(Y-h)*(1-u*n0+u*m*y0))/(1+u*m*(Y-h));}
// each scene's star: from x −40 (its glow just beyond the edge) on its cut to x W + 40 on the next; its train is version 1's
// in px, so a point d px behind the head glows and narrows as version 1's does at age d / MV (at most AGE s of it). After
// the towers no cut follows: there it flies on until its train has left the frame, going down with the tilting sky
const SL=Math.tan(L2.ang*Math.PI/180), AGE=1.5;
const PASS=SC.map(s=>{const [cx,cy]=L2.thru[s.n], at=x=>[x,cy+(x-cx)*SL], p0=at(-40), p1=at(W+40), t0=B2(s.k[0]), t1=B2(s.k[1]), V=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/(t1-t0);
  return {p0,p1,t0,t1,V,out:s.n==='towers'?t1+AGE*SKY.MV/V:t1};});
const passPos=(q,t)=>{const u=(t-q.t0)/(q.t1-q.t0);return [lerp(q.p0[0],q.p1[0],u),lerp(q.p0[1],q.p1[1],u)];};
function passAt(i,t){const q=PASS[i], [x,y]=passPos(q,t);return {x,y,a:t>=q.t0&&t<=q.out?1:0,b:1,glow:LAY.meteor.glow,dy:i===3?TILT*tiltAt(t):0};}
function passTrain(i,t){const q=PASS[i], out=[];for(let k=0;k<=36;k++){const tau=AGE*Math.pow(k/36,1.6), [x,y]=passPos(q,t-tau*SKY.MV/q.V);
  out.push([x,y,0.9+3*Math.exp(-tau/0.25),SKY.glowOf(tau),tau]);}return out;}
// the photo as the camera sees it, on its own canvas: the sky in one piece, at rest, then row by row down the ground (each
// row drawn 2 px high, so none leaves a gap); its top feathered away for the tilt
const PH=document.createElement('canvas'), ph=PH.getContext('2d');PH.width=W;PH.height=H;
function drawPhoto(im,d,p){
  ph.globalCompositeOperation='source-over';ph.clearRect(0,0,W,H);
  const Y0=Math.max(0,Math.min(H,Math.floor(d.n[0][0]+p.dy)));
  if(Y0>0)ph.drawImage(im,AX,AY-p.dy,W,Y0,0,0,W,Y0);
  for(let Y=Y0;Y<H;Y++){const a=rowAt(d,Y-p.dy,p.u), b=rowAt(d,Y+2-p.dy,p.u), s=1/(1-p.u*nearAt(d.n,rowAt(d,Y+0.5-p.dy,p.u)));
    ph.drawImage(im,AX+d.v[0]*(1-1/s),AY+a,W/s,b-a,0,Y,W,2);}
  if(p.fe>1){const top=p.dy-AY, gr=ph.createLinearGradient(0,top,0,top+p.fe);
    for(let k=0;k<=12;k++)gr.addColorStop(k/12,`rgba(0,0,0,${f3(1-ez.sin(k/12))})`);
    ph.globalCompositeOperation='destination-out';ph.fillStyle=gr;ph.fillRect(0,0,W,H);}
  g.globalAlpha=p.a;g.drawImage(PH,0,0);g.globalAlpha=1;}
track2(t=>{
  if(window.SECTORS_OFF)return;const p=photoAt(t);if(!p)return;
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';
  if(p.a>0.002)drawPhoto(IMG[SC[p.i].n],L2.depth[SC[p.i].n],p);
  const m=passAt(p.i,t);if(m.a){g.setTransform(1,0,0,1,0,m.dy);drawStar(m,passTrain(p.i,t));g.setTransform(1,0,0,1,0,0);}
});
window.SECT={SC,TM2,L2,PASS,PAN0,TILT,AH,AY,B2,sceneAt,photoAt,skyDY,tiltAt,passAt,passTrain,at:(i,x,y,u)=>flyAt(L2.depth[SC[i].n],x,y,u)};

M.start();

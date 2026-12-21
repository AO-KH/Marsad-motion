/* Marsad — Teaser, "The Observatory" (15 s, no UI, no text). 9:16 first, plus a 16:9 copy, from this one file.
   Spec: docs/superpowers/specs/2026-12-20-marsad-teaser-observatory-design.md
   Plan: docs/superpowers/plans/2026-12-20-marsad-teaser-observatory.md
   The track is the music of the user's clip (2026-12-20; it has no voices), 158.66 BPM, played from 4.44 s and faded
   in over 1.5 s: B(k) = 0.12601 + 0.37817·k s.
     0.1–1.8   a real night sky fades in with the music (fine stars, the Milky Way, a purple aurora either side), and
               over the stars the company's data as glowing stars, scattered and twinkling slowly
     3.0–6.6   one light blinks, in pairs, off the beat and three beats apart (never at the same place in the bar),
               flaring each time in the clip's soft cross, which peaks with it
     3.9–7.3   a shooting star swoops in from beyond the top left, trailing three twisting ribbons and glitter: down
               and along the bottom, round one loop, up the right side and over, and it dives into the light on k19,
               slowing to rest in it, where it is spent within a beat
     7.3–8.4   the light bursts: a core that swells and settles, short spiky rays, a shockwave with a ragged glowing edge
               that grows and fades, sparks that fly out and fade; the light steadies, its cross at its fullest
     7.7–8.4   Marsad has seen the change: in the music's breakdown sixteen links sweep out of it, all at one speed, and
               each record they reach lights as a white star; the cross gives way to them
     9.2–10.1  on the bass return eight children light further out along their records' rays, then the records link
               round the light: the ontology
     10.7      the hit, the strongest kick: the web draws back into the centre, the outer links first, and the light
               becomes the Marsad mark (no overshoot, no punch)
     11.3–15   the mark alone, to the last frame
   The user's changes (2026-12-20): «شيل الكلام ابغاها تصير رمزيه», so no words at all (the link goes in the post's
   caption); «وابغاك توضح ال ontology والترابط إذا مرصد شاف التغيير», so the ontology and its links once Marsad sees it.
   (2026-12-21) «ابغى اغير الدائره اخليها شهاب»: the ring that caught the light is now a shooting star; then, with a
   reference clip, «ابغى شي قريب من هذا» and «بنفسجي»: the star swoops in with ribbons and glitter, loops and bursts in
   the light, and the web is radial, like the clip's, all in Marsad's purples.
   (2026-12-21) A second reference, «شف هذا كيف واقعي», and option 1: the same story in a real sky. The camera moves
   slowly in towards the odd light the whole time, so the sky has depth (the lights, the glowing stars, two or three
   star clusters and the dust stream out from the light, the nearer the faster); the stars are white, the night near
   black, the aurora stays but much fainter, and the web is the reference's constellation: thin lavender-white lines
   between white stars, with small stars along its strokes.
   Rules: the main theme's exact values; no UI and no text of any kind; nothing pulses on the beat; no shake, whip,
   spin or flash; in 9:16 the mark and the web stay inside x 90–990, y 250–1520 (social apps cover the rest).
   Everything on the canvas is a pure function of t on window.SKY, which check.js reads. */

/* ---------------- timing (film beats) and layout ---------------- */
// meteor: the shooting star comes in on k10 and lands in the light on k19 (the swoosh's beat), its ribbons drawn into
// the light within trail beats; burst: the light bursts as it lands, its shockwave growing over grow beats and fading
// over fade; con: the sixteen links out of the light, one every eighth of a beat, all at one speed (web.rate px a
// beat), so the wave sweeps round it; out: the eight links to the children, the same way, on the bass return; web: the
// thirty-two links between records, one every thirty-second of a beat, each over half a beat; end.gather: the outer
// links draw back, then the sixteen
const TM={sky:{in:[0,4.5]},blink:{peaks:[7.5,8.25,10.5,11.25,13.5,14.25,16.5,17.25],steady:[19,20]},
  flare:{out:[20.5,22.5]},aur:{rise:[13,19]},meteor:{in:10,at:19,trail:2},burst:{at:19,grow:1.5,fade:[19.5,22]},
  con:{at:20,step:0.125},out:{at:24,step:0.0625},web:{at:25,step:0.03125,each:0.5},mark:{hit:28,land:[28,29.5]},
  end:{gather:[[28,29],[28.5,29.5]],fade:[28,30],dip:[29,33]}};
window.TIMING=TM;
window.CUTS=[];                                   // one continuous shot
// meteor: the points its path runs through, from beyond the top left, down and along the bottom, round one loop (it
// crosses its own track), up the right side and over into the light at MK; its head's glow and anamorphic streak (half
// length); its trail, in seconds of flight; its three ribbons, each [width, sway, offset, sway wavelength, twist
// wavelength (px), sway speed, twist speed (rad/s)]. burst: the shockwave's radius, the core's, the sparks (how many,
// their top speed in px/s). web: the ellipse the records fill (semi-axes; in 9:16 the dark channel between the aurora's
// walls), its seed, the links' speed (px a beat). node: the records' radii (the sixteen, the eight). glob: the star
// clusters, each [x, y (at t = 0), radius, depth rate k (1/s), stars], clear of the odd light, the web and the mark
const L16={MK:[960,500],markW:230,
  meteor:{path:[[-160,170],[280,440],[600,780],[960,910],[1220,870],[1320,740],[1240,620],[1110,660],[1100,810],[1210,940],
    [1460,930],[1620,720],[1560,360],[1320,220],[1080,290],[960,500]],glow:72,streak:320,trail:0.6,
    rib:[[40,30,0,430,270,3.2,5],[30,42,16,310,200,-2.6,-4],[22,24,-20,530,340,4.1,6]]},
  burst:{r:400,core:230,sparks:420,v:1250},web:{ell:[600,370],seed:3141,rate:440},hub:12,node:[11,8],
  band:[[1500,1080],[480,0]],bandW:150,aur:{ch:[0.26,0.84],rIn:90,rOut:300},cross:[760,170,150],glow:110,
  glob:[[260,330,55,0.012,480],[1700,840,65,0.009,600],[1580,120,40,0.008,320]]};
const L916={MK:[540,880],markW:300,
  meteor:{path:[[-150,380],[200,700],[380,1080],[480,1330],[640,1450],[820,1420],[900,1290],[820,1180],[690,1220],[690,1360],
    [790,1490],[930,1430],[980,1150],[960,800],[850,560],[680,520],[540,880]],glow:72,streak:240,trail:0.6,
    rib:[[34,26,0,400,250,3.2,5],[26,36,14,290,190,-2.6,-4],[18,20,-18,500,320,4.1,6]]},
  burst:{r:360,core:200,sparks:380,v:1100},web:{ell:[300,600],seed:3141,rate:400},hub:12,node:[12,8.5],
  band:[[1000,1920],[80,0]],bandW:150,aur:{ch:[0.2,0.8],rIn:90,rOut:320},cross:[470,300,180],glow:90,
  glob:[[820,260,60,0.012,520],[180,1500,65,0.009,600]]};
const LAY=M.pick(L16,L916);
// depth (the user's realistic reference, 2026-12-21): how fast each layer comes towards the camera, as k (1/s): at t a
// thing is 1/(1 − k t) times as far from the odd light as at t = 0. The sky's lights from far to near (by their z),
// the glowing stars, the dust (the nearest); at most 2.5 px a frame at the frame's far corner at 15 s
const DEPTH={light:[0.002,0.03],data:[0.003,0.012],dust:[0.024,0.032]};
// the web (2026-12-21, from the user's reference clip): sixteen records on rays round the light, clockwise from the top
// (each ray turned up to 5.7° at random), every other one near (the inner eight, each clear of the mark's box with its
// glow and 30 px round, and each with a child near the ellipse's edge on its own ray) and the rest further out. The
// rays keep their order, so links between neighbouring rays never cross
const WEB=(()=>{
  const r=M.mulberry(LAY.web.seed), [mx,my]=LAY.MK, [ex,ey]=LAY.web.ell, con=[], out=[];
  const hw=LAY.markW/2+LAY.node[0]+30, hh=LAY.markW*1637/2145/2+LAY.node[0]+30;
  for(let m=0;m<16;m++){
    const th=-Math.PI/2+m*Math.PI/8+(r()-0.5)*0.2, c=Math.cos(th), s=Math.sin(th), E=1/Math.hypot(c/ex,s/ey);
    const box=Math.min(hw/Math.max(1e-6,Math.abs(c)),hh/Math.max(1e-6,Math.abs(s))), rin=Math.max(box,0.4*E*(0.94+0.12*r()));
    const rad=m%2?(rin+0.6*(E-rin))*(0.92+0.12*r()):rin;
    con.push([mx+c*rad,my+s*rad]);
    if(m%2===0){const rc=0.98*E*(0.92+0.08*r());out.push([mx+c*rc,my+s*rc]);}
  }
  return {con,out};
})();
const NODEP=[...WEB.con,...WEB.out];             // the records' places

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
const KEND=(DEMO.duration-B(0))/(B(1)-B(0))+1;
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
// The user's sky (2026-12-20). Stars like their first reference, a real night sky: thousands of fine, crisp points that
// never move and a faint Milky Way with dark dust lanes. Over them a purple aurora like their second reference: nebula
// clouds from deep indigo through violet and magenta to pink-white cores, here flowing slowly (calm, as the theme asks)
// round a dark middle that keeps the odd light, the constellation and the type clear.
//   STARC  the fine stars (FIELD), drawn once at full size     BANDC  the Milky Way's glow, drawn once at half size
//   TEXA, TEXB  two cloud textures drawn once at half size, that drift, turn and breathe under MASK, a fixed matte
// LIGHTS are the brighter stars, the company's data: the ordinary lights first, then the odd light (ODD, fixed on MK),
// then the sixteen records the odd light links to first (CON), then the eight further out (OUT). The ordinary lights
// stream out from the odd light as the camera moves in, the nearer the faster (z from 0.3, far, to 1, near; k from
// DEPTH.light); the odd light and the records are at infinity and never move.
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
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const {pr,cl,ln}=bandAt(2*x+1,2*y+1),I=0.17*pr*(0.35+1.1*cl*cl)*(1-0.85*ln),i=4*(y*bw+x);
    D[i]=Math.round(lerp(58,104,cl)*I);D[i+1]=Math.round(lerp(54,98,cl)*I);D[i+2]=Math.round(lerp(78,122,cl)*I);D[i+3]=255;}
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
// them, as in a photograph of a nebula; then a black point (the real sky, 2026-12-21): where its luma is under
// floor[0] a cloud is black, over floor[1] it is whole, eased between, so its faint veil no longer greys the night
function nebula(seed,tw,th,S,warp,lo,hi,glow,floor){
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
  if(floor){const im=x.getImageData(0,0,tw,th), E=im.data;
    for(let i=0;i<E.length;i+=4){const k=sm(floor[0],floor[1],0.299*E[i]+0.587*E[i+1]+0.114*E[i+2]);E[i]*=k;E[i+1]*=k;E[i+2]*=k;}
    x.putImageData(im,0,0);}
  return cv;
}
const TSW=1.36*W, TSH=1.36*H, TTW=Math.ceil(TSW/2), TTH=Math.ceil(TSH/2);     // the textures cover the frame as they move
const TEXA=nebula(3,TTW,TTH,300,1.6,0.22,0.97,0.3,[32,90]), TEXB=nebula(8,TTW,TTH,170,2.2,0.5,0.995,0.25,[32,90]);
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
  const r=M.mulberry(2026), [mx,my]=LAY.MK, TAU=2*Math.PI;
  const segD=(x,y,[ax,ay],[bx,by])=>{const vx=bx-ax,vy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/((vx*vx+vy*vy)||1)));
    return Math.hypot(x-ax-u*vx,y-ay-u*vy);};
  // the camera moves slowly in towards the odd light (the user's realistic reference, 2026-12-21): a thing with depth
  // rate k seen at (x0, y0) at t = 0 is at fly(x0, y0, k, t), 1/(1 − k t) times as far from the odd light, and looks that
  // much nearer (f); k = 0 is at infinity (the fine stars, the Milky Way, the aurora, the odd light and the records)
  const fly=(x0,y0,k,t)=>{const f=1/(1-k*t);return [mx+(x0-mx)*f,my+(y0-my)*f,f];};
  // a real sky's colours: mostly white, some blue-white, a few warm
  const LIGHTS=[], TINTL=[[255,255,255],[222,232,255],[255,244,230],[255,226,200]];
  // keep a clear field round the odd light, and round every record while the web is up (7-12 s), as the lights stream out
  while(LIGHTS.length<234){
    const x=r()*W, y=r()*H, u=r(), z=0.3+0.7*u*u, s=1.1+1.5*r(), ph=r()*TAU, pd=3+4*r(), k=lerp(DEPTH.light[0],DEPTH.light[1],u), cw=r();
    const [ax,ay]=fly(x,y,k,7), [bx,by]=fly(x,y,k,12);
    if(Math.hypot(x-mx,y-my)<80||NODEP.some(([cx,cy])=>segD(cx,cy,[ax,ay],[bx,by])<40))continue;
    LIGHTS.push({x,y,z,s,ph,pd,k,c:TINTL[cw<0.5?0:cw<0.8?1:cw<0.95?2:3]});
  }
  const ODD=LIGHTS.length;LIGHTS.push({x:mx,y:my,z:1,s:2.6,ph:0,pd:5,k:0,c:TINTL[0]});
  const CON=WEB.con.map(([x,y])=>{LIGHTS.push({x,y,z:0.9,s:2.4,ph:r()*TAU,pd:3+4*r(),k:0,c:TINTL[0]});return LIGHTS.length-1;});
  // the eight children, lights like the sixteen (their own seed)
  const ro=M.mulberry(2061);
  const OUT=WEB.out.map(([x,y])=>{LIGHTS.push({x,y,z:0.85,s:2.2,ph:ro()*TAU,pd:3+4*ro(),k:0,c:TINTL[0]});return LIGHTS.length-1;});
  // the ontology (the user's changes, 2026-12-20 and 21): the records (NODES: the sixteen, then the eight; k, the beat
  // their link reaches them) and the links (LINKS: lv 1 from the odd light to the sixteen, sweeping round it from the
  // breakdown; lv 2 from the inner eight to their children, on the bass return; lv 3 between records, once both are
  // lit: each record to its neighbour round the light, and each child to the records on the rays either side of its own)
  const NODES=[...CON.map(i=>({i,lv:1,R:LAY.node[0]})),...OUT.map(i=>({i,lv:2,R:LAY.node[1]}))];
  const len=(i,j)=>Math.hypot(LIGHTS[j].x-LIGHTS[i].x,LIGHTS[j].y-LIGHTS[i].y);
  const LINKS=[...CON.map((j,m)=>({i:ODD,j,lv:1,k0:TM.con.at+TM.con.step*m,each:len(ODD,j)/LAY.web.rate})),
    ...OUT.map((j,q)=>({i:CON[2*q],j,lv:2,k0:TM.out.at+TM.out.step*q,each:len(CON[2*q],j)/LAY.web.rate}))];
  const lit=i=>{const l=LINKS.find(l=>l.lv<3&&l.j===i);return l.k0+l.each;};
  [...CON.map((c,m)=>[c,CON[(m+1)%16]]),...OUT.flatMap((c,q)=>[[c,CON[(2*q+15)%16]],[c,CON[(2*q+1)%16]]])]
    .sort((a,b)=>Math.max(lit(a[0]),lit(a[1]))-Math.max(lit(b[0]),lit(b[1])))
    .forEach(([i,j],m)=>LINKS.push({i,j,lv:3,k0:TM.web.at+TM.web.step*m,each:TM.web.each}));
  NODES.forEach(n=>{n.k=lit(n.i);});
  // the data, as glowing stars (the user's change, 2026-12-20: «غير هذي وخلها نجوم مضيئة» turned the clip's streaks,
  // chips, shelves and columns into stars): brighter than the sky's stars, each a white core in a soft halo, the larger
  // ones with four thin spikes; scattered over the sky, never in clumps, clear of the odd light, the web (its records
  // and its links) and the mark, along their paths as the camera moves in. Their own seed
  // the star clusters (the reference's): globular and white, a few hundred points each in a Plummer profile cut at R
  // (half of them within 0.4 R), a few warm, in a faint unresolved glow; each comes slowly towards the camera (k)
  const rq=M.mulberry(1846), GLOBS=LAY.glob.map(([x,y,R,k,n])=>{const a=R/3.2, pts=[];
    while(pts.length<n){const u=Math.max(rq(),1e-6), rr=a/Math.sqrt(Math.pow(u,-2/3)-1), th=rq()*TAU, v=rq(), w=rq()<0.15?1:0;
      if(rr<=R)pts.push([rr*Math.cos(th),rr*Math.sin(th),0.22+0.78*v*v,w]);}
    return {x,y,R,k,z:0.55,stars:n,pts};});
  // the dust: fine specks right by the camera, the nearest layer (k from DEPTH.dust), each twinkling slowly
  const ru=M.mulberry(77), DUST=[];
  for(let n=0;n<170;n++)DUST.push({x:ru()*W,y:ru()*H,s:0.8+ru()*1.9,k:lerp(DEPTH.dust[0],DEPTH.dust[1],ru()),ph:ru()*TAU,f:0.4+ru()*0.6});
  // the data as glowing stars: real star colours (white, blue-white, a few warm)
  const rd=M.mulberry(1984), DATA=[], TINT=[[255,255,255],[236,240,255],[214,226,255],[255,244,232],[255,232,212]];
  const MW2=LAY.markW/2, MH2=LAY.markW*1637/2145/2;
  const seg=(x,y,[ax,ay],[bx,by])=>{const vx=bx-ax,vy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)));
    return Math.hypot(x-ax-u*vx,y-ay-u*vy);};
  const at0=i=>[LIGHTS[i].x,LIGHTS[i].y], SEGS=LINKS.map(l=>[at0(l.i),at0(l.j)]);
  // a glowing star streams out with the camera too (k), so it keeps clear of the records and the links along its path
  // while the web is up (from half a second before the first link until the web has gathered), and of the clusters
  // the whole time (every 0.25 s)
  const TW=[], TA=[];for(let t=B(TM.con.at)-0.5;t<=B(TM.end.fade[1])+1e-9;t+=0.25)TW.push(t);for(let t=0;t<15;t+=0.25)TA.push(t);
  const keep=(x,y,k,e)=>Math.hypot(x-mx,y-my)>=100+e&&!(Math.abs(x-mx)<MW2+e+24&&Math.abs(y-my)<MH2+e+24)&&x-e>6&&x+e<W-6&&y-e>6&&y+e<H-6
    &&TW.every(t=>{const [px,py]=fly(x,y,k,t);return NODEP.every(p=>Math.hypot(px-p[0],py-p[1])>=56+e)&&SEGS.every(([a,b])=>seg(px,py,a,b)>=30+e);})
    &&TA.every(t=>{const [px,py]=fly(x,y,k,t);return GLOBS.every(c=>{const [qx,qy,qf]=fly(c.x,c.y,c.k,t);return Math.hypot(px-qx,py-qy)>=c.R*qf+e+14;});});
  const onBeat=t=>{const k=(t-B(0))/(B(1)-B(0));return Math.abs(k-Math.round(k))<0.18;};
  const glintTimes=[];
  for(let tries=0;DATA.length<LAY.glow&&tries<40000;tries++){
    // spikes on a few of the brightest only, as on a photograph's brightest stars
    const x=rd()*W, y=rd()*H, z=0.35+0.65*rd(), r=1.1+1.2*z, R=Math.round(Math.max(3.4*r,6+9*z*z)), spike=rd()<(z>=0.8?0.3:0)?Math.round(8+16*z):0;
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
  const dim=t=>lerp(1,0.6,dec(t,B(TM.end.fade[0]),B(TM.end.fade[1])));   // the sky dims to 60 % as the web gathers
  const oddRaw=t=>Math.max(0.55+0.45*blink(t),lerp(0.55,1,ez.dec(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1])))));
  function lightAt(i,t){
    const L=LIGHTS[i], [x,y,f]=fly(L.x,L.y,L.k,t);
    let b=i===ODD?oddRaw(t)
      :base(L.z)*(0.85+0.15*Math.sin(TAU*t/L.pd+L.ph))*Math.pow(f,0.7);   // a slow twinkle, 3-7 s, never on the beat; brighter as it nears
    // from the hit the odd light goes into the mark, and every other light dims with the sky
    b*=i===ODD?1-fold(t):dim(t);
    return {x,y,f,b:Math.min(1,b*ramp(t))};
  }
  // a cluster and a speck of dust on the camera's way in (the dust does not dim: it is by the camera)
  const globAt=(n,t)=>{const c=GLOBS[n], [x,y,f]=fly(c.x,c.y,c.k,t);return {x,y,s:f,a:ramp(t)*dim(t)};};
  const dustAt=(n,t)=>{const d=DUST[n], [x,y,f]=fly(d.x,d.y,d.k,t);return {x,y,f,a:0.27*(0.55+0.45*Math.sin(t*d.f*2+d.ph))*ramp(t)};};
  // the shooting star (the user's changes, 2026-12-21: «ابغى اغير الدائره اخليها شهاب», instead of the ring; then their
  // reference clip, «ابغى شي قريب من هذا»): its path a smooth curve through LAY.meteor.path (centripetal Catmull-Rom, so
  // no cusps or overshoot at the tight turns), measured along its length; from its beat it runs at one speed, wholly
  // beyond the frame with its glow at first, and over the last quarter of its flight slows evenly to rest in the light
  // on beat 19 (the swoosh's); landed, it sinks into the light within a beat (a)
  const MP=LAY.meteor.path, PS=[];
  {const n=MP.length, ext=[[2*MP[0][0]-MP[1][0],2*MP[0][1]-MP[1][1]],...MP,[2*MP[n-1][0]-MP[n-2][0],2*MP[n-1][1]-MP[n-2][1]]];
   const kn=(a,b)=>Math.sqrt(Math.hypot(b[0]-a[0],b[1]-a[1]))||1e-4;
   const L=(a,b,ta,tb,t)=>[((tb-t)*a[0]+(t-ta)*b[0])/(tb-ta),((tb-t)*a[1]+(t-ta)*b[1])/(tb-ta)];
   for(let i=1;i+2<ext.length;i++){const p0=ext[i-1],p1=ext[i],p2=ext[i+1],p3=ext[i+2],t1=kn(p0,p1),t2=t1+kn(p1,p2),t3=t2+kn(p2,p3);
     for(let k=i===1?0:1;k<=160;k++){const t=t1+(t2-t1)*k/160, A1=L(p0,p1,0,t1,t), A2=L(p1,p2,t1,t2,t), A3=L(p2,p3,t2,t3,t);
       PS.push(L(L(A1,A2,0,t2,t),L(A2,A3,t1,t3,t),t1,t2,t));}}}
  const CL=[0];for(let k=1;k<PS.length;k++)CL.push(CL[k-1]+Math.hypot(PS[k][0]-PS[k-1][0],PS[k][1]-PS[k-1][1]));
  const LEN=CL[CL.length-1];
  // the point at arc length s along the path, and the path's direction there
  function pathAt(s){
    s=Math.max(0,Math.min(LEN,s));let lo=0,hi=CL.length-1;while(hi-lo>1){const md=(lo+hi)>>1;if(CL[md]<=s)lo=md;else hi=md;}
    const u=(s-CL[lo])/((CL[hi]-CL[lo])||1), a=PS[lo], b=PS[hi], dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1;
    return [a[0]+dx*u,a[1]+dy*u,dx/d,dy/d];
  }
  const T0=B(TM.meteor.in), T1=B(TM.meteor.at), TD=0.25*(T1-T0), V=LEN/((T1-T0)-TD/2);
  // how far along its path the star is at t, and when it passed arc length s (its inverse)
  const sOf=t=>t<=T0?0:t>=T1?LEN:t<=T1-TD?V*(t-T0):V*(T1-TD-T0)+V*((t-T1+TD)-(t-T1+TD)**2/(2*TD));
  const tOf=s=>{const s1=V*(T1-TD-T0);if(s<=s1)return T0+s/V;return T1-TD+TD*(1-Math.sqrt(Math.max(0,1-2*(s-s1)/(V*TD))));};
  const RT=LAY.meteor.trail;
  function meteorAt(t){
    const on=t>=T0?1:0, sh=sOf(t), s0=sOf(t-RT), [x,y]=pathAt(sh), [tx,ty]=pathAt(s0);
    return {x,y,tx,ty,s:sh,trail:on*(sh-s0),glow:LAY.meteor.glow,a:on*(1-ez.sin(P(t,T1,B(TM.meteor.at+1))))};
  }
  // its ribbons: three translucent ribbons along the path it has flown in the last RT seconds, each swaying across the
  // path and twisting (narrowing where it turns edge-on); at the head they gather into it, behind it they spread and
  // fade. Each sample [x, y, nx, ny (the path's normal), width, alpha]
  const RIB=LAY.meteor.rib.map(([w,A,C,lam,mu,om,nu],j)=>({w,A,C,lam,mu,om,nu,ph:1.7*j+0.4,ps:2.3*j+1.1}));
  function ribbonsAt(t){
    const sh=sOf(t), s0=sOf(t-RT);if(t<T0||sh-s0<1)return [];
    const n=Math.max(2,Math.ceil((sh-s0)/7)), out=RIB.map(()=>[]);
    for(let k=0;k<=n;k++){
      const sg=s0+(sh-s0)*k/n, [x,y,ux,uy]=pathAt(sg), age=Math.max(0,t-tOf(sg)), q=Math.min(1,age/RT), sp=Math.pow(q,0.6), f=Math.pow(1-q,1.1);
      RIB.forEach((R,j)=>{const o=sp*(R.A*Math.sin(TAU*sg/R.lam+R.ph+R.om*age)+R.C),
        w=R.w*(0.3+0.7*Math.sqrt(sp))*(0.2+0.8*Math.abs(Math.cos(TAU*sg/R.mu+R.ps+R.nu*age)));
        out[j].push([x-uy*o,y+ux*o,-uy,ux,w,f]);});
    }
    return out;
  }
  // the hot core of its trail: its path over the last 0.22 s, each point [x, y, k] (k 1 at the head, 0 at the end)
  function streakAt(t){
    const sh=sOf(t), s0=sOf(t-0.22);if(t<T0||sh-s0<1)return [];
    const n=Math.max(2,Math.ceil((sh-s0)/6)), out=[];
    for(let k=0;k<=n;k++){const sg=s0+(sh-s0)*k/n, [x,y]=pathAt(sg);out.push([x,y,Math.max(0,1-(t-tOf(sg))/0.22)]);}
    return out;
  }
  // its glitter: sparkling dust shed along its path, each speck born where the star passed (a little to either side),
  // drifting slowly, twinkling, and gone within a second
  const rg=M.mulberry(1717), GLITTER=[], gauss=()=>Math.max(-1.8,Math.min(1.8,Math.sqrt(-2*Math.log(1-rg()))*Math.cos(TAU*rg())));
  for(let n=0;n<460;n++){const tb=T0+(T1-T0-0.05)*rg(), [x,y,ux,uy]=pathAt(sOf(tb)), o=30*gauss(), dir=rg()*TAU, sp=8+18*rg();
    GLITTER.push({tb,x:x-uy*o,y:y+ux*o,vx:Math.cos(dir)*sp,vy:Math.sin(dir)*sp+6,life:0.5+0.5*rg(),s:0.9+1.7*rg(),f:2+3*rg(),ph:rg()*TAU,c:rg()<0.6?0:1});}
  function glitterAt(n,t){
    const d=GLITTER[n], age=t-d.tb;
    if(age<0||age>=d.life)return {x:d.x,y:d.y,a:0,s:d.s};
    return {x:d.x+d.vx*age,y:d.y+d.vy*age,s:d.s,a:Math.pow(1-age/d.life,1.3)*(0.55+0.45*Math.sin(TAU*d.f*age+d.ph))*Math.min(1,age/0.06)};
  }
  // the burst as it lands (the reference): a core that swells and settles, short spiky rays, a shockwave with a ragged
  // glowing edge that grows to LAY.burst.r (never past it) as it fades, and sparks that fly out, slowing, and fade
  const BT=B(TM.burst.at), BG=B(TM.burst.at+TM.burst.grow);
  function burstAt(t){
    if(t<BT)return {a:0,r:0,core:0,rays:0,u:0};
    const u=P(t,BT,BG);
    return {u,r:LAY.burst.r*ez.outC(u),a:1-ez.sin(P(t,B(TM.burst.fade[0]),B(TM.burst.fade[1]))),
      core:ez.sin(P(t,BT,BT+0.12))*(1-ez.dec(P(t,BT+0.12,B(TM.burst.fade[1])))),rays:ez.sin(P(t,BT,BT+0.08))*(1-ez.dec(P(t,BT+0.08,BT+0.6)))};
  }
  const rs=M.mulberry(1919), SPARKS=[], RAYS=[];
  for(let n=0;n<LAY.burst.sparks;n++)SPARKS.push({th:rs()*TAU,v0:LAY.burst.v*(0.15+0.85*Math.sqrt(rs())),life:0.45+0.5*rs(),d0:0.05*rs(),w:0.8+1.0*rs()});
  for(let n=0;n<22;n++)RAYS.push({th:TAU*(n+0.6*rs())/22,L:LAY.burst.r*(0.35+0.5*rs()),w:2+3.5*rs()});
  function sparkAt(n,t){
    const s=SPARKS[n], age=t-BT-s.d0;
    if(age<=0)return {x:mx,y:my,a:0,len:0,th:s.th,w:s.w};
    const rr=14+0.3*s.v0*(1-Math.exp(-age/0.3)), v=s.v0*Math.exp(-age/0.3);
    return {x:mx+Math.cos(s.th)*rr,y:my+Math.sin(s.th)*rr,th:s.th,w:s.w,len:Math.min(60,0.06*v),
      a:age>=s.life?0:Math.pow(1-age/s.life,1.4)*Math.min(1,age/0.04)};
  }
  // a link draws out over its beats (p: the links out of the light and out to the children slow into the record they
  // reach, the links between records ease in and out); on the hit it draws back into the record it came from (r), the
  // outer links first, then the sixteen into the light, and fades out at the very end of it (a)
  const linesAt=t=>LINKS.map(l=>{const u=P(t,B(l.k0),B(l.k0+l.each)), p=l.lv<3?ez.outC(u):ez.ioC(u), [g0,g1]=TM.end.gather[l.lv===1?1:0], r=ez.ioC(P(t,B(g0),B(g1)));
    return {i:l.i,j:l.j,lv:l.lv,p,r,a:1-ez.sin(P(r,0.75,1))};});
  // a record lights as a star as its link reaches it, slowing into its size (0.46 s), with a soft bloom that
  // peaks as the link arrives; on the hit it closes, the eight first, then the sixteen
  const benv=d=>d<-0.1||d>0.6?0:d<0?ez.sin((d+0.1)/0.1):1-ez.dec(d/0.6);
  function nodeAt(m,t){
    const n=NODES[m], q=lightAt(n.i,t), tA=B(n.k), g0=TM.end.gather[n.lv===1?1:0][0];
    return {x:q.x,y:q.y,R:n.R,open:ez.outC(P(t,tA-0.06,tA+0.4)),bloom:benv(t-tA),a:1-ez.sin(P(t,B(g0),B(g0+0.75)))};
  }
  // small stars along the constellation's strokes, as in the reference: one halfway along each spoke and each child's
  // link, lit as its stroke's head passes it (in 0.3 s), and gone (in 0.45 of the gather) before the stroke, drawing
  // back, passes it again
  const LINKSTARS=LINKS.map((l,n)=>l.lv<3?{link:n,u:0.5}:null).filter(Boolean);
  const radOf=i=>{const m=NODES.findIndex(n=>n.i===i);return m<0?LAY.hub:NODES[m].R;};
  function linkStarAt(n,t){
    const q=LINKSTARS[n], l=LINKS[q.link], s=linesAt(t)[q.link], o=lightAt(l.i,t), e=lightAt(l.j,t), d=Math.hypot(e.x-o.x,e.y-o.y), ux=(e.x-o.x)/d, uy=(e.y-o.y)/d;
    const a0=radOf(l.i)+5, a1=d-radOf(l.j)-5, at=a0+(a1-a0)*q.u, v=s.p*(1-s.r);
    const tp=B(l.k0)+(1-Math.cbrt(1-q.u))*(B(l.k0+l.each)-B(l.k0)), [g0,g1]=TM.end.gather[l.lv===1?1:0];
    const a=v>q.u?s.a*ez.outC(P(t,tp,tp+0.3))*(1-ez.sin(P(t,B(g0),B(g0)+0.45*(B(g1)-B(g0))))):0;
    return {x:o.x+ux*at,y:o.y+uy*at,a};
  }
  // a glowing star: a slow twinkle (2-5 s), a glint or two (up in 0.1 s, down in 0.4 s), in with the sky and dimmed with it
  const genv=d=>d<-0.1||d>0.4?0:d<0?ez.sin((d+0.1)/0.1):1-ez.dec(d/0.4);
  function dataAt(i,t){
    const d=DATA[i], g=Math.max(0,...d.glints.map(v=>genv(t-v))), [x,y]=fly(d.x,d.y,d.k,t);
    return {x,y,b:Math.min(1,(0.42+0.4*d.z)*(0.8+0.2*Math.sin(TAU*t/d.pd+d.ph))+0.45*g)*ramp(t)*dim(t)};
  }
  // the odd light's flare, as at the heart of the clip: a thin cross whose arms grow with each blink and reach their
  // fullest as the shooting star lands in the light, then give way to the first links (sine eases: it never jumps)
  // (it rises with the blink, from 0.2 s before the light's peak, peaks with it, off the beat, and fades in 0.45 s)
  const cenv=d=>d<-0.2||d>0.45?0:d<0?ez.sin((d+0.2)/0.2):1-ez.sin(d/0.45);
  function crossAt(t){
    const k=Math.max(...PEAKS.map(p=>cenv(t-p)),ez.sin(P(t,B(TM.blink.steady[0]),B(TM.blink.steady[1]))));
    return {a:k**1.5*(1-ez.sin(P(t,B(TM.flare.out[0]),B(TM.flare.out[1]))))*ramp(t),h:LAY.cross[0]*(0.35+0.65*k),v:LAY.cross[1]*(0.35+0.65*k)};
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
  return {LIGHTS,ODD,CON,OUT,NODES,LINKS,FIELD,DATA,GLOBS,DUST,LINKSTARS,GLITTER,SPARKS,RAYS,HUB:LAY.hub,lightAt,dataAt,globAt,dustAt,linkStarAt,
    crossAt,meteorAt,ribbonsAt,streakAt,glitterAt,burstAt,sparkAt,linesAt,nodeAt,auroraAt,ramp,dim};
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
// the lights in a real sky's colours (L.c), a little larger as they near the camera
function drawSky(t){
  const {LIGHTS,ODD}=SKY;
  for(let i=0;i<LIGHTS.length;i++){
    if(i===ODD)continue;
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
// the flare: a soft bloom, two soft anamorphic bands (wide and thin), the thin bright arms, and two fainter streaks
// either side of the upright arm, as in the clip
function drawCross(t){
  const c=SKY.crossAt(t);if(c.a<0.004)return;
  const [x,y]=LAY.MK, a=c.a, R=LAY.cross[2];g.save();g.globalCompositeOperation='lighter';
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

/* ================= k10 to the hit: the shooting star swoops into the light and bursts there; from the breakdown the ontology draws out ================= */
// each link runs from just outside its first record (outside the light's core, HUB, for the sixteen from the odd light) to just short of its
// second, a thin lavender-white line with a faint violet glow like the reference's constellation (2026-12-21), finer
// further out; it is drawn between the two lights' current positions every frame; a white head leads it out, and
// leads it back on the hit. Per level: width, glow, alpha, and the gradient from the record it leaves to the one it
// reaches (whiter at the far end)
const LW={1:[1.4,6,0.95,['#D9CCFF','#ECE6FF','#FFFFFF']],2:[1.2,5,0.9,['#D2C6FF','#E6E0FF','#F8F6FF']],3:[1,4,0.8,['#C8BCF6','#DED6FF','#F0ECFF']]};
function drawLines(t){
  const rad=i=>{const m=SKY.NODES.findIndex(n=>n.i===i);return m<0?SKY.HUB:SKY.NODES[m].R;};
  for(const {i,j,lv,p,r,a} of SKY.linesAt(t)){
    const v=p*(1-r);if(v<=0||a<=0.002)continue;
    const o=SKY.lightAt(i,t), f=SKY.lightAt(j,t), d=Math.hypot(f.x-o.x,f.y-o.y), ux=(f.x-o.x)/d, uy=(f.y-o.y)/d;
    const a0=rad(i)+5, a1=d-rad(j)-5, e=lerp(a0,a1,v);if(e-a0<0.5)continue;
    const [lw,gb,al,cs]=LW[lv];
    const gr=g.createLinearGradient(o.x+ux*a0,o.y+uy*a0,o.x+ux*a1,o.y+uy*a1);
    gr.addColorStop(0,cs[0]);gr.addColorStop(0.7,cs[1]);gr.addColorStop(1,cs[2]);
    g.save();g.globalAlpha=a*al;g.strokeStyle=gr;g.lineWidth=lw;g.lineCap='round';g.shadowColor='rgba(190,170,255,0.55)';g.shadowBlur=gb;
    g.beginPath();g.moveTo(o.x+ux*a0,o.y+uy*a0);g.lineTo(o.x+ux*e,o.y+uy*e);g.stroke();
    const hd=r>0?Math.sin(Math.PI*r):p<1?1:0;
    if(hd>0){g.shadowBlur=0;g.fillStyle=`rgba(255,255,255,${f3(0.9*a*hd)})`;g.beginPath();g.arc(o.x+ux*e,o.y+uy*e,1.6,0,2*Math.PI);g.fill();}
    g.restore();
  }
}
// a record: a white star like the reference's constellation (2026-12-21), a crisp white core in a soft lavender glow
// that blooms as its link arrives (no lens: the glow falls off from the core, it has no rim)
function drawNodes(t){
  g.save();g.globalCompositeOperation='lighter';
  for(let m=0;m<SKY.NODES.length;m++){
    const q=SKY.nodeAt(m,t);if(q.open<=0||q.a<=0.002)continue;
    const lv=SKY.NODES[m].lv, hr=1.7*q.R*q.open, hb=(0.22+0.3*q.bloom)*q.a;
    const hg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,hr);
    hg.addColorStop(0,`rgba(226,218,255,${f3(hb)})`);hg.addColorStop(0.35,`rgba(200,186,255,${f3(0.35*hb)})`);hg.addColorStop(1,'rgba(180,160,255,0)');
    g.fillStyle=hg;g.beginPath();g.arc(q.x,q.y,hr,0,2*Math.PI);g.fill();
    const cr=1.8*(lv===1?2.6:2.1)*q.open, cg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,cr);
    cg.addColorStop(0,`rgba(255,255,255,${f3(q.a)})`);cg.addColorStop(0.5,`rgba(255,255,255,${f3(0.85*q.a)})`);cg.addColorStop(1,'rgba(235,228,255,0)');
    g.fillStyle=cg;g.beginPath();g.arc(q.x,q.y,cr,0,2*Math.PI);g.fill();
  }
  g.restore();
}
// the small stars along the strokes: a white point in a small soft glow
function drawLinkStars(t){
  g.save();g.globalCompositeOperation='lighter';
  for(let n=0;n<SKY.LINKSTARS.length;n++){const q=SKY.linkStarAt(n,t);if(q.a<0.004)continue;
    const hg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,5);hg.addColorStop(0,`rgba(226,218,255,${f3(0.32*q.a)})`);hg.addColorStop(1,'rgba(200,186,255,0)');
    g.fillStyle=hg;g.beginPath();g.arc(q.x,q.y,5,0,2*Math.PI);g.fill();
    g.fillStyle=`rgba(255,255,255,${f3(q.a)})`;g.beginPath();g.arc(q.x,q.y,1.4,0,2*Math.PI);g.fill();}
  g.restore();
}
// the burst (the reference's, in the brand's purples): a bubble lit near its edge, its ragged edge in three wispy layers
// (each glowing in four strokes, from a wide soft magenta to a thin pink-white line), the spiky rays, a bright core in a
// wide glow, and the sparks as streaks, bright at their heads
function drawBurst(t){
  const b=SKY.burstAt(t);if(b.a<0.002&&b.core<0.002)return;
  const [x,y]=LAY.MK, TP=2*Math.PI;g.save();g.globalCompositeOperation='lighter';
  if(b.r>1&&b.a>0.002){
    const rim=(k,ph)=>{const pts=[], amp=(0.02+0.05*b.u)*(1+0.4*ph);
      for(let n=0;n<160;n++){const th=TP*n/160, rr=k*b.r*(1+amp*(Math.sin(5*th+1.3+ph)+0.6*Math.sin(9*th+4.1-2*ph)+0.35*Math.sin(17*th+2.2+3*ph)+0.2*Math.sin(29*th+0.7+ph)));
        pts.push([x+rr*Math.cos(th),y+rr*Math.sin(th)]);}
      g.beginPath();pts.forEach(([px,py],i)=>i?g.lineTo(px,py):g.moveTo(px,py));g.closePath();};
    const fg=g.createRadialGradient(x,y,0.3*b.r,x,y,1.06*b.r);
    fg.addColorStop(0,'rgba(150,60,235,0)');fg.addColorStop(0.7,`rgba(150,60,235,${f3(0.16*b.a)})`);fg.addColorStop(0.9,`rgba(222,80,255,${f3(0.26*b.a)})`);fg.addColorStop(1,'rgba(222,80,255,0)');
    g.fillStyle=fg;rim(1,0);g.fill();
    for(const [k,ph,al] of [[1,0,1],[0.95,1.7,0.45],[0.88,3.1,0.25]])
      for(const [lw,wa,c] of [[28,0.07,'222,13,255'],[13,0.14,'190,90,250'],[5.5,0.3,'242,155,255'],[2.2,0.85,'255,226,252']]){
        g.strokeStyle=`rgba(${c},${f3(wa*al*b.a)})`;g.lineWidth=lw;rim(k,ph);g.stroke();}}
  if(b.rays>0.002)for(const R of SKY.RAYS){const L=R.L*(0.5+0.5*ez.outC(Math.min(1,3*b.u))), c=Math.cos(R.th), s=Math.sin(R.th), gr=g.createLinearGradient(x,y,x+c*L,y+s*L);
    gr.addColorStop(0,`rgba(255,240,252,${f3(0.8*b.rays)})`);gr.addColorStop(0.35,`rgba(242,155,255,${f3(0.4*b.rays)})`);gr.addColorStop(1,'rgba(222,13,255,0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(x-s*R.w,y+c*R.w);g.lineTo(x+c*L,y+s*L);g.lineTo(x+s*R.w,y-c*R.w);g.closePath();g.fill();}
  if(b.core>0.002){const R=LAY.burst.core*(0.65+0.35*b.u);
    for(const [k,st] of [[2,[[0,0.22],[0.3,0.08],[1,0]]],[1,[[0,1],[0.1,0.75],[0.35,0.3],[1,0]]]]){const cg=g.createRadialGradient(x,y,0,x,y,k*R);
      st.forEach(([o,al],i)=>cg.addColorStop(o,`rgba(${i===0&&k===1?'255,255,255':i<2?'255,226,252':'222,80,255'},${f3(al*b.core)})`));
      g.fillStyle=cg;g.beginPath();g.arc(x,y,k*R,0,TP);g.fill();}}
  g.lineCap='round';
  for(let n=0;n<SKY.SPARKS.length;n++){const q=SKY.sparkAt(n,t);if(q.a<0.01)continue;const c=Math.cos(q.th), s=Math.sin(q.th);
    g.strokeStyle=`rgba(222,80,255,${f3(0.4*q.a)})`;g.lineWidth=2.4*q.w;g.beginPath();g.moveTo(q.x-c*q.len,q.y-s*q.len);g.lineTo(q.x,q.y);g.stroke();
    g.strokeStyle=`rgba(255,232,252,${f3(q.a)})`;g.lineWidth=q.w;g.beginPath();g.moveTo(q.x-c*0.5*q.len,q.y-s*0.5*q.len);g.lineTo(q.x,q.y);g.stroke();}
  g.restore();
}
// the shooting star (the reference, in the brand's purples): its three ribbons, each a translucent strip with brighter
// edges, drawn in short runs so its alpha fades along it; its glitter; a white-hot head in a pink and magenta glow with
// a lens star (four thin spikes, fixed as a camera's are, so nothing spins) and a soft anamorphic streak
const RIBC=[['222,13,255','255,217,250',0.32,0.9],['150,60,235','242,155,255',0.28,0.8],['96,44,214','201,167,255',0.24,0.7]];
function drawMeteor(t){
  const m=SKY.meteorAt(t), rb=SKY.ribbonsAt(t);
  g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';
  rb.forEach((pts,j)=>{const [fc,ec,fa,ea]=RIBC[j];
    for(let k0=0;k0+1<pts.length;k0+=6){const run=pts.slice(k0,Math.min(pts.length,k0+7)), f=run.reduce((v,p)=>v+p[5],0)/run.length;if(f<0.01)continue;
      const up=run.map(([x,y,nx,ny,w])=>[x+nx*w/2,y+ny*w/2]), dn=run.map(([x,y,nx,ny,w])=>[x-nx*w/2,y-ny*w/2]);
      g.fillStyle=`rgba(${fc},${f3(fa*f)})`;g.beginPath();up.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
      for(let i=dn.length-1;i>=0;i--)g.lineTo(dn[i][0],dn[i][1]);g.closePath();g.fill();
      for(const [lw,k] of [[5,0.14],[1.5,1]]){g.strokeStyle=`rgba(${ec},${f3(k*ea*f)})`;g.lineWidth=lw;
        for(const e of [up,dn]){g.beginPath();e.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}}}});
  const sk=SKY.streakAt(t);g.lineCap='round';
  for(let k=0;k+1<sk.length;k++){const [x0,y0,k0]=sk[k], [x1,y1,k1]=sk[k+1], v=(k0+k1)/2;if(v<0.02)continue;
    for(const [lw,c,al] of [[22*v,'222,80,255',0.22],[7*v,'255,236,252',0.9]]){g.strokeStyle=`rgba(${c},${f3(al*v*Math.max(m.a,0))})`;g.lineWidth=lw;
      g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}}
  for(let n=0;n<SKY.GLITTER.length;n++){const q=SKY.glitterAt(n,t);if(q.a<0.01)continue;const c=SKY.GLITTER[n].c?'242,155,255':'255,240,252';
    g.fillStyle=`rgba(${c},${f3(0.3*q.a)})`;g.beginPath();g.arc(q.x,q.y,3*q.s,0,2*Math.PI);g.fill();
    g.fillStyle=`rgba(${c},${f3(q.a)})`;g.beginPath();g.arc(q.x,q.y,0.8*q.s,0,2*Math.PI);g.fill();}
  if(m.a>0.002){const {x,y,a}=m, R=m.glow, S=LAY.meteor.streak;
    const hg=g.createRadialGradient(x,y,0,x,y,R);
    hg.addColorStop(0,`rgba(255,255,255,${f3(a)})`);hg.addColorStop(0.07,`rgba(255,236,252,${f3(0.95*a)})`);
    hg.addColorStop(0.2,`rgba(242,155,255,${f3(0.42*a)})`);hg.addColorStop(0.5,`rgba(222,13,255,${f3(0.12*a)})`);hg.addColorStop(1,'rgba(150,40,220,0)');
    g.fillStyle=hg;g.beginPath();g.arc(x,y,R,0,2*Math.PI);g.fill();
    g.save();g.translate(x,y);g.scale(S/10,0.32);const e=g.createRadialGradient(0,0,0,0,0,10);
    e.addColorStop(0,`rgba(255,226,252,${f3(0.5*a)})`);e.addColorStop(0.4,`rgba(222,110,255,${f3(0.16*a)})`);e.addColorStop(1,'rgba(160,60,235,0)');
    g.fillStyle=e;g.beginPath();g.arc(0,0,10,0,2*Math.PI);g.fill();g.restore();
    for(const [ang,L,wd,al] of [[0,0.5*S,1.6,0.6],[Math.PI/2,0.42*S,1.5,0.55],[Math.PI/4,0.2*S,1.1,0.32],[-Math.PI/4,0.2*S,1.1,0.32]]){
      const c=Math.cos(ang), s=Math.sin(ang), gr=g.createLinearGradient(x-c*L,y-s*L,x+c*L,y+s*L);
      gr.addColorStop(0,'rgba(222,13,255,0)');gr.addColorStop(0.5,`rgba(255,240,252,${f3(al*a)})`);gr.addColorStop(1,'rgba(222,13,255,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(x-c*L,y-s*L);g.lineTo(x-s*wd,y+c*wd);g.lineTo(x+c*L,y+s*L);g.lineTo(x+s*wd,y-c*wd);g.closePath();g.fill();}}
  g.restore();
}
paint(TM.burst.at,TM.burst.fade[1]+0.5,drawBurst);
paint(TM.con.at,KEND,drawLines);
paint(TM.con.at,KEND,drawLinkStars);
paint(TM.con.at,KEND,drawNodes);
paint(TM.meteor.in,TM.meteor.at+3,drawMeteor);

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

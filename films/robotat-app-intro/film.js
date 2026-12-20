/* Robotat app — introduction film (films/robotat-app-intro), 29.9 s, 16:9.
   The client (2026-12-18): "this is Robotat's app; I need an introduction clip like this one", with a reference clip
   (the Vela trading app's launch) and the app's repository (AO-KH/robotat); then "make the opening's animation match the
   clip I sent". So the first 9.5 s follow the reference shot for shot (its times, its cuts, its camera), on Robotat's icon:
     0-1.83    macro 1   a black fade-in; the camera close over the icon on the home screen: the R's top bar sharp, all else soft
     1.83      macro 2   a cut: low along the R's top bar, which stands up tall beside the slit; a band of light across them
     3.13      whip      a cut: grazing over the home screen, the other apps streaking past; 3.30-3.70 up and in onto the icon
     3.70      macro 3   the icon from the front, low: the whole R, the icon's top edge, a band of light; a slow push in
     4.57      macro 4   a cut: one stroke of the R up close in a sheen of light, which dims out
     5.50      home      a cut: the icon glowing on the home screen; the camera pulls back fast to the phone, at the right
     6.40      line      "Meet the ROBOTAT app.", line by line; 7.83 the phone and the line leave upward
     8.03      app       the phone rises again, in the app, at the centre; 8.57-9.30 it slides right; the hero line at 9.06
     12.23 ...           the features: F2 products, F3 booking (14.96), F4 tracking (19.73), F5 English (23.14), the end (27.23)
   Arabic first (the client, 2026-12-19: "make Arabic the base"): the phone is an Arabic iPhone, the app is in Arabic with
   Arabic sample data, the lines lead in Arabic with English under them, and the language scene turns the app into English.
   Music: the second reference clip's track with its voices taken out (the client: "only the music, not people's voices"),
   fitted to these cuts by app/music.py (fit/robotat-app-music.wav, NOT licensed: a review copy; see README): its biggest
   intro hit on the cut at 4.57, its groove's downbeat on the pull-back's beat (5.41), its strongest downbeat on the end
   card (27.23), every scene change on its beat (8.82, 12.23, 14.96, 19.73, 23.14 s).
   The macro shots are WebGL (a camera over the screen's plane, a thin lens's depth of field, the glass's reflection of a few
   soft lights; see "the macro shots"); everything else is DOM.
   Truth: every screen is the app's own (app/shoot.js, its built client); the products are its seed data; the user and
   the bookings are sample data, labelled. The lines are the app's and its App Store listing's (docs/APP_STORE.md). The
   home screen's other apps are generic (a colour and a plain shape each, a plain word), no real app's icon.
   The header logo shows ROBOTAT only: the client asked for NASL's mark to come off the word ROBOTAT. */
const ez=M.ez, P=M.P, st=M.st, lerp=M.lerp, clamp=M.clamp, el=M.el;
const f1=x=>(+x).toFixed(1), f2=x=>(+x).toFixed(2), f3=x=>(+x).toFixed(3);
const dec=(t,a,b)=>ez.dec(P(t,a,b)), io=(t,a,b)=>ez.ioC(P(t,a,b)), inC=(t,a,b)=>ez.inC(P(t,a,b));
const show=(e,v)=>{e.style.display=v?'':'none';return v;};
const DIR='films/robotat-app-intro/', SH=window.RA.states, R_PATH=window.RA.WORD[0];
const [H2,H3,H4,H5,H6,H7]=[8.82,12.23,14.96,19.73,23.14,27.23];
const [C1,C2,C3,C4]=[1.83,3.13,4.57,5.50];          // the opening's cuts, the reference's
const UP0=7.83, UP1=8.03;                            // the phone and the line leave upward; the phone rises in the app
const SVGNS='http://www.w3.org/2000/svg';
window.CUTS=[C1,C2,C3,C4,H5];                       // hard cuts: motion blur never mixes two shots
const BGL=M.layer('under'), SCN=M.layer('under'), PHL=M.layer('under'), TXT=M.layer('over'), TOP=M.layer('over');
{const d=document.createElementNS(SVGNS,'svg');d.setAttribute('width','0');d.setAttribute('height','0');st(d,{position:'absolute'});
  d.innerHTML='<defs><linearGradient id="raG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6dcfb"/></linearGradient></defs>';
  document.body.appendChild(d);}

/* ---------------- the stage: Robotat's near-black purple, three glows (behind the phone, from 5.5 s) ---------------- */
const stg=el('div','ra-stage',null,BGL), cv=el('canvas',null,null,stg);cv.width=1920;cv.height=1080;const g=cv.getContext('2d');
function haze(x,y,r,c,a){if(a<=0.002)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${f3(a)})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,1920,1080);}
M.track(t=>{
  if(t<C4)return;                                    // the macro shots cover the frame
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#06040d';g.fillRect(0,0,1920,1080);
  haze(1360+70*Math.sin(t*0.21),360+50*Math.sin(t*0.17),1000,'124,58,237',0.30);
  haze(240,1010,880,'168,85,247',0.15);
  haze(1720,1080,720,'226,86,200',0.10);
});

/* ---------------- the home screen: one canvas (the wallpaper, the other apps, their names, the dock) ---------------- */
// the phone shows it, and the macro shots use it as the screen's texture; the ROBOTAT icon is drawn over it (in the DOM in
// the phone, exact in WebGL). Screen px: the phone's CSS px (an iPhone's 393 × 852 points, × PS)
const PS=1.04, SW=393*PS, SHH=852*PS, FR=13, PW=SW+2*FR, PH=SHH+2*FR, SBH=59*PS, WVH=759*PS;
const ICW=62*PS, COLX=[28,113,197,282].map(x=>x*PS), ROWY=[78,172,266,360,454,548].map(y=>y*PS);
const ROB={c:1,r:2}, RIX=COLX[ROB.c], RIY=ROWY[ROB.r], IRAD=ICW*0.2237;   // the ROBOTAT icon's cell; iOS's corner
const HK=5, HSC=document.createElement('canvas');HSC.width=Math.round(SW*HK);HSC.height=Math.round(SHH*HK);
// generic apps: two colours, a plain white shape, a plain word (no real app's icon or name), in Arabic: an Arabic iPhone
const PAL=[['#fdba74','#f97316'],['#93c5fd','#2563eb'],['#99f6e4','#14b8a6'],['#fef08a','#eab308'],['#fbcfe8','#ec4899'],
  ['#bbf7d0','#22c55e'],['#fecaca','#ef4444'],['#ffffff','#ece7f4'],['#c7d2fe','#6366f1'],['#a5f3fc','#06b6d4'],['#ddd6fe','#8b5cf6']];
const SHAPES=['ring','dots','wave','bars','play','plus','star','grid','chev','square','drop'];
const WORDS=['الطقس','الملاحظات','الساعة','الخرائط','الكاميرا','الصور','الموسيقى','البريد','الملفات','التقويم','المهام','الراديو',
  'الأخبار','اللياقة','السفر','الألعاب','الأدوات','الدردشة','المستندات','البوصلة','الترجمة','الصوت','المنزل'];
const AR_FONT="500 12.5px PlexAR";document.fonts.load(AR_FONT);      // the canvas's names: load the face before drawing
function drawHome(){
  const c=HSC.getContext('2d');c.setTransform(HK,0,0,HK,0,0);
  // the wallpaper: a light orchid, warmer at the top right, deeper lilac low down
  const gr=c.createLinearGradient(0,0,SW*0.35,SHH);gr.addColorStop(0,'#f1d9f7');gr.addColorStop(0.42,'#dcaeee');gr.addColorStop(1,'#a97ed8');
  c.fillStyle=gr;c.fillRect(0,0,SW,SHH);
  const blob=(x,y,r,col,a)=>{const b=c.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,`rgba(${col},${a})`);b.addColorStop(1,`rgba(${col},0)`);c.fillStyle=b;c.fillRect(0,0,SW,SHH);};
  blob(SW*0.95,SHH*0.2,SW*0.9,'255,190,222',0.55);blob(SW*0.02,SHH*0.52,SW*0.75,'253,242,255',0.42);blob(SW*0.55,SHH*1.04,SW*1.05,'124,78,200',0.5);
  const r=M.mulberry(31);let n=0;
  const icon=(x,y,pal,shape)=>{
    const s=ICW, cx=x+s/2, cy=y+s/2, w=pal[0]==='#ffffff'?'#8b5cf6':'#ffffff';
    c.save();c.shadowColor='rgba(70,30,110,0.22)';c.shadowBlur=6;c.shadowOffsetY=2;
    const ig=c.createLinearGradient(x,y,x,y+s);ig.addColorStop(0,pal[0]);ig.addColorStop(1,pal[1]);c.fillStyle=ig;
    c.beginPath();c.roundRect(x,y,s,s,IRAD);c.fill();c.restore();
    c.fillStyle=w;c.strokeStyle=w;c.lineCap='round';c.lineJoin='round';
    if(shape==='ring'){c.lineWidth=s*0.1;c.beginPath();c.arc(cx,cy,s*0.24,0,7);c.stroke();}
    else if(shape==='dots'){for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){c.beginPath();c.arc(cx+dx*s*0.14,cy+dy*s*0.14,s*0.08,0,7);c.fill();}}
    else if(shape==='wave'){c.lineWidth=s*0.08;c.beginPath();for(let i=0;i<=24;i++){const u=i/24;c.lineTo(cx-s*0.26+u*s*0.52,cy+Math.sin(u*Math.PI*2)*s*0.1);}c.stroke();}
    else if(shape==='bars'){[0.18,0.34,0.26].forEach((h,i)=>{c.beginPath();c.roundRect(cx-s*0.2+i*s*0.15,cy+s*0.17-h*s,s*0.1,h*s,s*0.03);c.fill();});}
    else if(shape==='play'){c.beginPath();c.moveTo(cx-s*0.12,cy-s*0.17);c.lineTo(cx+s*0.19,cy);c.lineTo(cx-s*0.12,cy+s*0.17);c.closePath();c.fill();}
    else if(shape==='plus'){c.lineWidth=s*0.1;c.beginPath();c.moveTo(cx-s*0.2,cy);c.lineTo(cx+s*0.2,cy);c.moveTo(cx,cy-s*0.2);c.lineTo(cx,cy+s*0.2);c.stroke();}
    else if(shape==='star'){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?s*0.1:s*0.24;c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}c.closePath();c.fill();}
    else if(shape==='grid'){for(let i=0;i<9;i++){c.beginPath();c.roundRect(cx-s*0.2+(i%3)*s*0.15,cy-s*0.2+Math.floor(i/3)*s*0.15,s*0.1,s*0.1,s*0.02);c.fill();}}
    else if(shape==='chev'){c.lineWidth=s*0.1;c.beginPath();c.moveTo(cx-s*0.08,cy-s*0.18);c.lineTo(cx+s*0.1,cy);c.lineTo(cx-s*0.08,cy+s*0.18);c.stroke();}
    else if(shape==='square'){c.lineWidth=s*0.09;c.beginPath();c.roundRect(cx-s*0.19,cy-s*0.19,s*0.38,s*0.38,s*0.08);c.stroke();}
    else{c.beginPath();c.moveTo(cx,cy-s*0.24);c.bezierCurveTo(cx+s*0.2,cy-s*0.02,cx+s*0.2,cy+s*0.2,cx,cy+s*0.2);c.bezierCurveTo(cx-s*0.2,cy+s*0.2,cx-s*0.2,cy-s*0.02,cx,cy-s*0.24);c.fill();}
  };
  const word=(x,y,txt)=>{c.save();c.font=/[\u0600-\u06FF]/.test(txt)?AR_FONT:"500 12.5px Inter";c.textAlign='center';c.textBaseline='top';c.fillStyle='#fff';
    c.shadowColor='rgba(60,20,100,0.45)';c.shadowBlur=3;c.fillText(txt,x,y);c.restore();};
  for(let ri=0;ri<ROWY.length;ri++)for(let ci=0;ci<4;ci++){
    const x=COLX[ci], y=ROWY[ri];
    if(ri===ROB.r&&ci===ROB.c){word(x+ICW/2,y+ICW+8*PS,'ROBOTAT');continue;}
    icon(x,y,PAL[(n*7+3)%PAL.length],SHAPES[(n*5+r()*3|0)%SHAPES.length]);word(x+ICW/2,y+ICW+8*PS,WORDS[n%WORDS.length]);n++;}
  // the search pill and the dock
  c.fillStyle='rgba(255,255,255,0.3)';c.beginPath();c.roundRect(SW/2-44,700*PS,88,28,14);c.fill();
  // the search pill, right to left: the glass, then the word to its left
  c.save();c.font=AR_FONT;c.textBaseline='middle';c.fillStyle='rgba(255,255,255,0.95)';
  const sw=c.measureText('بحث').width, gx=SW/2-(sw+14)/2, ix=gx+sw+9;c.fillText('بحث',gx,700*PS+14.5);
  c.strokeStyle='rgba(255,255,255,0.95)';c.lineWidth=1.6;c.beginPath();c.arc(ix,700*PS+13,4.2,0,7);c.moveTo(ix+3,700*PS+16);c.lineTo(ix+6,700*PS+19);c.stroke();c.restore();
  c.fillStyle='rgba(255,255,255,0.26)';c.beginPath();c.roundRect(12*PS,744*PS,369*PS,92*PS,34);c.fill();
  for(let ci=0;ci<4;ci++)icon(COLX[ci],759*PS,PAL[[1,5,0,4][ci]],['wave','chat','grid','play'][ci]);
}
let homeDrawn=0;                                     // 1: drawn before the fonts were ready; 2: drawn with them

/* ---------------- the ROBOTAT icon: its R, its rounded square ---------------- */
function svgR(parent,fill){const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0.09 82.94 61.86');s.setAttribute('class','ra-glyph');
  s.innerHTML=`<path d="${R_PATH}" fill="${fill}"/>`;parent.appendChild(s);return s;}
// a slab (a few stacked rounded layers, darker with depth) under the gradient face, an extruded R on it (stacked
// copies, the top one white); S px wide (the end card). Few layers: each is a 3D layer the size of the icon
function Icon3D(parent,S){
  const root=el('div','ra-ico',null,parent);st(root,{width:S+'px',height:S+'px',fontSize:S+'px'});
  const D=S*0.05, NS=clamp(Math.round(D/9),4,8);
  for(let i=NS;i>=1;i--){const s=el('div','ra-slab',null,root),k=i/NS;
    st(s,{transform:`translateZ(${f2(-D*k)}px)`,background:`linear-gradient(135deg,rgb(${f1(78-36*k)},${f1(50-24*k)},${f1(118-50*k)}),rgb(${f1(128-56*k)},${f1(58-26*k)},${f1(122-54*k)}))`});}
  const face=el('div','ra-face',null,root), spec=el('div','ra-spec',null,face);
  const GW=S*0.54, GH=GW*61.86/82.94, gx=(S-GW)/2, gy=(S-GH)/2, GZ=S*0.024, NG=clamp(Math.round(GZ/4),4,10);
  for(let i=1;i<=NG;i++){const top=i===NG, k=i/NG;
    const sv=svgR(root,top?'url(#raG)':`rgb(${f1(150+60*k)},${f1(130+64*k)},${f1(190+44*k)})`);
    st(sv,{left:f1(gx)+'px',top:f1(gy)+'px',width:f1(GW)+'px',height:f1(GH)+'px',transform:`translateZ(${f2(GZ*k)}px)`});}
  return {root,face,spec,S};
}
function specAt(ic,u,a=0.34){st(ic.spec,{background:`linear-gradient(105deg,rgba(255,255,255,0) ${f1(u*100-14)}%,rgba(255,255,255,${f3(a)}) ${f1(u*100)}%,rgba(255,255,255,0) ${f1(u*100+14)}%)`});}

/* ---------------- 0-5.5 s: the macro shots — a camera over the phone's screen (WebGL) ---------------- */
// The screen is a plane (its px; x right, y down the screen, z out of it toward the camera): the home screen canvas as its
// texture, the ROBOTAT icon on it exact (its rounded square from a distance field, its R from a 2048 px mask). Each frame:
// (1) the plane through a pinhole camera, sharp, with the glass's reflection of a few soft lights (the icon glossier than
// the screen, its rim catching them like a raised tile's); (2) a pyramid of blurs of that (its own mip levels, a 4×4 box
// each); (3) per pixel, the blur a thin lens gives its distance (radius B·|1 - focus/distance|), read from the pyramid with
// a B-spline, or a streak along the pixel's own motion when the camera moves fast (the whip)
const MGL=el('canvas','ra-gl',null,SCN);MGL.width=1920;MGL.height=1080;
const gl=MGL.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false,depth:false,stencil:false,premultipliedAlpha:false});
const GLSL={vs:`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,
scene:`#version 300 es
precision highp float;
uniform vec3 uC,uF,uR,uU;uniform float uFp;
uniform sampler2D uHS,uRT;uniform vec2 uScr;uniform vec4 uIc,uGl;
uniform vec3 uLd[3],uLa[3],uLk[3],uLs[3],uBd,uBa,uBs;uniform vec4 uBc;uniform float uExp,uGlass;
out vec4 o;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 env(vec3 d){vec3 s=vec3(0.);for(int i=0;i<3;i++){if(dot(d,uLd[i])<=0.)continue;vec3 b=cross(uLd[i],uLa[i]),L=uLs[i];
  s+=uLk[i]*(1.-smoothstep(L.x-L.z,L.x+L.z,abs(dot(d,uLa[i]))))*(1.-smoothstep(L.y-L.z,L.y+L.z,abs(dot(d,b))));}return s;}
float band(vec3 d){if(dot(d,uBd)<=0.)return 0.;vec3 b=cross(uBd,uBa);
  return (1.-smoothstep(uBs.x-uBs.z,uBs.x+uBs.z,abs(dot(d,uBa))))*(1.-smoothstep(uBs.y-uBs.z,uBs.y+uBs.z,abs(dot(d,b))));}
void main(){
  vec2 f=gl_FragCoord.xy;vec3 d=normalize(uF*uFp+uR*(f.x-960.)+uU*(f.y-540.));
  if(d.z>-1e-4){o=vec4(.012,.008,.02,1.);return;}
  float t=-uC.z/d.z;vec2 q=uC.xy+d.xy*t,qx=dFdx(q),qy=dFdy(q);float fp=max(length(qx),length(qy))+1e-5;
  vec3 col=textureGrad(uHS,q/uScr,qx/uScr,qy/uScr).rgb;
  float h=uIc.z*.5;vec2 ic=q-(uIc.xy+h);float di=box(ic,vec2(h),uIc.w),ai=clamp(.5-di/fp,0.,1.);
  float s=clamp(dot(q-uIc.xy,vec2(.70710678))/(uIc.z*1.41421356),0.,1.);
  vec3 g=s<.45?mix(vec3(.4,.259,.604),vec3(.49,.275,.608),s/.45):mix(vec3(.49,.275,.608),vec3(.651,.298,.616),(s-.45)/.55);
  vec2 gu=(q-uGl.xy)/uGl.zw;float ga=0.;
  if(all(greaterThan(gu,vec2(0.)))&&all(lessThan(gu,vec2(1.))))ga=textureGrad(uRT,gu,qx/uGl.zw,qy/uGl.zw).a;
  col=mix(col,mix(g,vec3(1.),ga),ai);
  float e=.01*uIc.z;vec2 gn=vec2(box(ic+vec2(e,0.),vec2(h),uIc.w)-box(ic-vec2(e,0.),vec2(h),uIc.w),box(ic+vec2(0.,e),vec2(h),uIc.w)-box(ic-vec2(0.,e),vec2(h),uIc.w));
  gn/=max(length(gn),1e-6);float rim=smoothstep(-.08*uIc.z,0.,di)*ai;
  vec3 n=normalize(vec3(gn*rim*1.4,1.)),rd=reflect(d,n);float fr=pow(1.-clamp(-dot(d,n),0.,1.),5.);
  col+=env(rd)*mix(uGlass*(.04+.96*fr),(.24+.76*fr)*(1.-.6*ga),ai);
  col=mix(col,uBc.rgb,clamp(band(rd)*uBc.a*mix(uGlass*(.04+.96*fr),.24+.76*fr,ai),0.,1.));
  col=mix(col,vec3(.012,.01,.016),smoothstep(-fp,fp,box(q-uScr*.5,uScr*.5,57.2)));
  o=vec4(col*uExp,1.);
}`,
down:`#version 300 es
precision highp float;uniform sampler2D uS;uniform vec2 uPx;out vec4 o;
void main(){vec2 c=gl_FragCoord.xy*2.*uPx;
  o=.25*(textureLod(uS,c+vec2(-1.,-1.)*uPx,0.)+textureLod(uS,c+vec2(1.,-1.)*uPx,0.)+textureLod(uS,c+vec2(-1.,1.)*uPx,0.)+textureLod(uS,c+vec2(1.,1.)*uPx,0.));}`,
comp:`#version 300 es
precision highp float;
uniform sampler2D uP;uniform vec3 uC,uF,uR,uU,uC0,uF0,uR0,uU0;uniform float uFp,uFp0,uB,uFoc,uBloom,uSeed,uVig;
out vec4 o;
vec3 bsp(float lv,vec2 uv){vec2 sz=vec2(textureSize(uP,int(lv))),p=uv*sz-.5,i=floor(p),f=p-i,f2=f*f,f3=f2*f;
  vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.,g0=w0+w1,g1=w2+w3;
  vec2 h0=(i-.5+w1/g0)/sz,h1=(i+1.5+w3/g1)/sz;
  return g0.y*(g0.x*textureLod(uP,h0,lv).rgb+g1.x*textureLod(uP,vec2(h1.x,h0.y),lv).rgb)+g1.y*(g0.x*textureLod(uP,vec2(h0.x,h1.y),lv).rgb+g1.x*textureLod(uP,h1,lv).rgb);}
void main(){
  vec2 fc=gl_FragCoord.xy,uv=fc/vec2(1920.,1080.);
  vec3 d=normalize(uF*uFp+uR*(fc.x-960.)+uU*(fc.y-540.));float sg=0.;vec2 v=vec2(0.);
  if(d.z<-1e-4){float t=-uC.z/d.z;vec3 P=uC+d*t;sg=min(.5*uB*abs(1.-uFoc/t),150.);
    vec3 e=P-uC0;float z=dot(e,uF0);if(z>1e-3)v=fc-(vec2(960.,540.)+uFp0*vec2(dot(e,uR0),dot(e,uU0))/z);}
  float m=length(v);vec3 col=vec3(0.);
  if(m<1.5){if(sg<1.74)col=mix(textureLod(uP,uv,0.).rgb,bsp(1.,uv),sg/1.74);
    else{float lv=min(log2(sg/.87),6.99),a=floor(lv);col=mix(bsp(a,uv),bsp(a+1.,uv),lv-a);}}
  else{float n=clamp(ceil(m/max(sg,2.)),2.,16.),lv=clamp(log2(max(sg,.6*m/n)/.87),0.,6.99);
    for(int i=0;i<16;i++){if(float(i)>=n)break;col+=textureLod(uP,uv+v*((float(i)+.5)/n-.5)/vec2(1920.,1080.),lv).rgb;}col/=n;}
  col+=uBloom*max(bsp(4.,uv)-.5,0.);
  col*=1.-uVig*smoothstep(.3,.95,length((uv-.5)*vec2(1.25,1.)));
  col+=(fract(sin(dot(fc+uSeed,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  o=vec4(col,1.);
}`};
const GLX={};                                        // programs, textures, framebuffers (made on the first frame)
function glInit(){
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;};
  const vs=sh(gl.VERTEX_SHADER,GLSL.vs);
  const prog=src=>{const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,src));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const U={};return {p,u:n=>U[n]??(U[n]=gl.getUniformLocation(p,n))};};
  GLX.scene=prog(GLSL.scene);GLX.down=prog(GLSL.down);GLX.comp=prog(GLSL.comp);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  const tex=src=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;};
  GLX.hs=tex(HSC);
  // the R: a 2048 px mask with a clear margin (32 px), and where that lands on the screen's plane
  const RW=2048, RM=32, RH=Math.round(RW*61.86/82.94), rc=document.createElement('canvas');rc.width=RW+2*RM;rc.height=RH+2*RM;
  const x=rc.getContext('2d');x.translate(RM,RM);x.scale(RW/82.94,RH/61.86);x.translate(0,-0.09);x.fillStyle='#fff';x.fill(new Path2D(R_PATH));
  GLX.rt=tex(rc);const gw=ICW*0.54, k=gw/RW;
  GLX.gl=[RIX+(ICW-gw)/2-RM*k, RIY+(ICW-gw*61.86/82.94)/2-RM*k, (RW+2*RM)*k, (RH+2*RM)*k];
  // the pyramid: one texture, its mip levels rendered one by one
  GLX.pyr=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,GLX.pyr);gl.texStorage2D(gl.TEXTURE_2D,8,gl.RGBA8,1920,1080);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  GLX.lv=[];for(let k=0;k<8;k++){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,GLX.pyr,k);
    GLX.lv.push({f,w:Math.max(1,1920>>k),h:Math.max(1,1080>>k)});}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
// vectors; a camera over the plane: it looks at T (plane px) from D px away, from the side az (degrees: 0 = +x, 90 = the
// screen's bottom), el degrees above the plane; roll turns the frame; fov is vertical
const V3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  nz:a=>{const l=Math.hypot(a[0],a[1],a[2]);return [a[0]/l,a[1]/l,a[2]/l];}};
const RAD=Math.PI/180;
function cam(T,D,az,elv,roll,fov=40){
  const a=az*RAD, e=elv*RAD, r=roll*RAD;
  const C=[T[0]+D*Math.cos(e)*Math.cos(a),T[1]+D*Math.cos(e)*Math.sin(a),D*Math.sin(e)];
  const F=V3.nz([T[0]-C[0],T[1]-C[1],-C[2]]), R0=V3.nz(V3.cr([0,0,1],F)), U0=V3.cr(F,R0);
  return {C,F,R:V3.add(V3.sc(R0,Math.cos(r)),V3.sc(U0,Math.sin(r))),U:V3.add(V3.sc(U0,Math.cos(r)),V3.sc(R0,-Math.sin(r))),fp:540/Math.tan(fov*RAD/2),D};
}
// a band the glass mirrors (S.band: {L: light(...), c: its colour, w: how much}) mixes the surface toward its colour, so it
// greys the white R and lifts the face, as a coated tile does; a soft light the glass reflects: its direction (az, el, as the camera's), a rectangle hl × hw (direction cosines) along
// the horizontal across it and the other way, its edge's softness, its strength
function light(az,elv,hl,hw,soft,k,col=[1,0.97,0.96]){const a=az*RAD, e=elv*RAD;
  return {d:[Math.cos(e)*Math.cos(a),Math.cos(e)*Math.sin(a),Math.sin(e)],a:[-Math.sin(a),Math.cos(a),0],s:[hl,hw,soft],k:col.map(c=>c*k)};}
// the R's own units (its path: 82.94 × 61.86) on the screen's plane
const GU=ICW*0.54/82.94, GX0=RIX+(ICW-ICW*0.54)/2, GY0=RIY+(ICW-ICW*0.54*61.86/82.94)/2;
const G=(u,v)=>[GX0+u*GU, GY0+(v-0.09)*GU];
// the camera with the R's top bar turned to screen angle A (degrees, y up): rolled from where the bar falls unrolled
function camA(T,D,az,el,A,fov=40){const c0=cam(T,D,az,el,0,fov), dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const pr=p=>{const e=[p[0]-c0.C[0],p[1]-c0.C[1],-c0.C[2]], z=dt(e,c0.F);return [dt(e,c0.R)/z,dt(e,c0.U)/z];};
  const a=pr(G(0,8.5)), b=pr(G(66,8.5));return cam(T,D,az,el,Math.atan2(b[1]-a[1],b[0]-a[0])/RAD-A,fov);}
// a band the glass mirrors level across the frame, phi degrees above its middle: the camera's own axes, mirrored
function hband(c,phi,hw,w,col=[0.56,0.52,0.62]){const M=v=>[v[0],v[1],-v[2]], p=phi*RAD;
  return {L:{d:V3.nz(M(V3.add(V3.sc(c.F,Math.cos(p)),V3.sc(c.U,Math.sin(p))))),a:M(c.R),s:[2,hw,0.02]},c:col,w};}
// a move whose speed ramps up over a, holds, and ramps down over the last b (the whip lands hard, as the reference's does)
function trap(x,a,b){x=clamp(x,0,1);const T=1-a/2-b/2;
  return (x<a?x*x/(2*a):x<=1-b?a/2+x-a:a/2+(1-b-a)+b/2-(1-x)*(1-x)/(2*b))/T;}
const W1=3.70;                                        // the whip lands on shot 3
// the shots, each the reference's: the camera, its lens (B the blur radius at infinity, px; focus at the target), the
// lights, the band the glass mirrors, exposure; mb the shutter (s) when the camera moves fast
function shot(t){
  if(t<C1){                                          // 1: the R's top bar close and steep, the slit beyond; a slow push in
    const s=1-Math.pow(1-P(t,0,C1),1.6);
    return {c:camA(G(lerp(6,9,s),lerp(4,5.5,s)),lerp(38,28,s),lerp(222,228,s),54,lerp(146,138,s)),B:170,
      L:[light(45,35,0.6,0.5,0.4,0.12)],exp:dec(t,0.07,0.21),bloom:0.03};}
  if(t<C2){                                          // 2: low along the top bar: tall bars, the slit, a band across them
    const u=P(t,C1,C2), a=1-ez.dec(P(t,C1,1.99)), az=lerp(168,174,u)-12*a;
    const c=camA(G(lerp(27,30,u),24),44*(1-0.05*u)*(1+0.3*a),az,28,86-6*a,24);
    return {c,B:130,L:[light(az+180,40,0.6,0.4,0.3,0.06)],band:hband(c,-2.5,0.035,2.4),exp:1,bloom:0.03};}
  if(t<W1){                                          // the whip: a glide over the icons, then up and in onto the icon
    const g=P(t,C2,3.30), x=P(t,3.30,W1), k=trap(P(t,3.30,3.46),0.4,0.4), s=trap(x,0.25,0.1);
    const T0=[lerp(335,300,g),lerp(250,262,g)], D0=lerp(120,104,g);
    const c=cam([lerp(T0[0],149.8,k),lerp(T0[1],309,k)],D0*Math.pow(46/D0,s),lerp(50,90,s),lerp(lerp(7,10,g),48,s),lerp(-22,0,s));
    return {c,B:lerp(120,200,s),L:[light(-150,30,0.5,0.4,0.3,0.06)],band:hband(c,4.8,0.03,2.4*s),exp:1,bloom:0.03,
      glass:lerp(0.35,1,s),mb:t<3.66?lerp(1/30,1/10,P(t,3.30,3.40)):lerp(1/10,1/120,P(t,3.66,W1))};}
  if(t<C3){                                          // 3: the icon from the front and low; a slow push in
    const u=P(t,W1,C3), c=cam(G(41.5,31-1*u),46*(1-0.08*u),90,48,0);
    return {c,B:200,L:[light(-150,30,0.5,0.4,0.3,0.06)],band:hband(c,4.8,0.03,2.4),exp:1,bloom:0.03};}
  const u=P(t,C3,C4);                                // 4: the top bar up close in a sheen; it dims out before the cut
  return {c:camA(G(lerp(8,10,u),lerp(6,7,u)),lerp(17,15.5,u),lerp(212,216,u),52,lerp(150,146,u)),B:140,
    L:[light(30,45,0.6,0.5,0.4,0.05)],band:{L:light(32,47,0.55,0.45,0.35),c:[0.78,0.72,0.84],w:1.6},exp:1-0.94*io(t,5.30,5.47),bloom:0.03};
}
let glSeed=0;
function glFrame(t){
  if(!GLX.scene)glInit();
  else if(GLX.hsDirty){gl.bindTexture(gl.TEXTURE_2D,GLX.hs);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,HSC);gl.generateMipmap(gl.TEXTURE_2D);GLX.hsDirty=false;}
  // the camera a moment ago (S.mb s: a sub-frame's step, or a longer shutter for the whip), never across a cut
  const S=shot(t), dt=S.mb??1/120, t0=Math.max(0,t-dt), same=[C1,C2,C3].every(k=>(t0<k)===(t<k)), c=S.c, c0=same?shot(t0).c:c;
  // 1: the plane, sharp, into the pyramid's level 0
  let p=GLX.scene;gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,GLX.lv[0].f);gl.viewport(0,0,1920,1080);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,GLX.hs);gl.uniform1i(p.u('uHS'),0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,GLX.rt);gl.uniform1i(p.u('uRT'),1);
  gl.uniform3fv(p.u('uC'),c.C);gl.uniform3fv(p.u('uF'),c.F);gl.uniform3fv(p.u('uR'),c.R);gl.uniform3fv(p.u('uU'),c.U);gl.uniform1f(p.u('uFp'),c.fp);
  gl.uniform2f(p.u('uScr'),SW,SHH);gl.uniform4f(p.u('uIc'),RIX,RIY,ICW,IRAD);gl.uniform4fv(p.u('uGl'),GLX.gl);
  const L=[0,1,2].map(i=>S.L[i]||{d:[0,0,1],a:[1,0,0],s:[0,0,0.01],k:[0,0,0]});
  gl.uniform3fv(p.u('uLd'),L.flatMap(l=>l.d));gl.uniform3fv(p.u('uLa'),L.flatMap(l=>l.a));gl.uniform3fv(p.u('uLk'),L.flatMap(l=>l.k));gl.uniform3fv(p.u('uLs'),L.flatMap(l=>l.s));
  const Bn=S.band||{L:{d:[0,0,1],a:[1,0,0],s:[0,0,0.01]},c:[0,0,0],w:0};
  gl.uniform3fv(p.u('uBd'),Bn.L.d);gl.uniform3fv(p.u('uBa'),Bn.L.a);gl.uniform3fv(p.u('uBs'),Bn.L.s);gl.uniform4f(p.u('uBc'),...Bn.c,Bn.w);
  gl.uniform1f(p.u('uExp'),S.exp);gl.uniform1f(p.u('uGlass'),S.glass??1);
  gl.drawArrays(gl.TRIANGLES,0,3);
  // 2: the pyramid (each level from the one above it, which alone is readable meanwhile)
  p=GLX.down;gl.useProgram(p.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,GLX.pyr);gl.uniform1i(p.u('uS'),0);
  for(let k=1;k<8;k++){const L0=GLX.lv[k-1], L1=GLX.lv[k];
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,k-1);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,k-1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,L1.f);gl.viewport(0,0,L1.w,L1.h);gl.uniform2f(p.u('uPx'),1/L0.w,1/L0.h);gl.drawArrays(gl.TRIANGLES,0,3);}
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,0);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,7);
  // 3: the lens and the motion, onto the canvas
  p=GLX.comp;gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,1920,1080);gl.uniform1i(p.u('uP'),0);
  gl.uniform3fv(p.u('uC'),c.C);gl.uniform3fv(p.u('uF'),c.F);gl.uniform3fv(p.u('uR'),c.R);gl.uniform3fv(p.u('uU'),c.U);gl.uniform1f(p.u('uFp'),c.fp);
  gl.uniform3fv(p.u('uC0'),c0.C);gl.uniform3fv(p.u('uF0'),c0.F);gl.uniform3fv(p.u('uR0'),c0.R);gl.uniform3fv(p.u('uU0'),c0.U);gl.uniform1f(p.u('uFp0'),c0.fp);
  gl.uniform1f(p.u('uB'),S.B);gl.uniform1f(p.u('uFoc'),S.foc??c.D);gl.uniform1f(p.u('uBloom'),S.bloom);gl.uniform1f(p.u('uVig'),0.28);gl.uniform1f(p.u('uSeed'),(glSeed++%97)*13.7);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
M.track(t=>{
  // the home screen is drawn once the fonts are in (its names), and again if a frame needed it before
  const ok=document.fonts.status==='loaded'&&document.fonts.check(AR_FONT);
  if(homeDrawn===0||(homeDrawn===1&&ok)){const again=homeDrawn===1;drawHome();homeDrawn=ok?2:1;if(again)GLX.hsDirty=true;}
  if(!show(MGL,t<C4))return;
  glFrame(t);
});

/* ---------------- the phone ---------------- */
const PWRAP=el('div','ra-phwrap',null,PHL), PHN=el('div','ra-ph',null,PWRAP);st(PHN,{width:f1(PW)+'px',height:f1(PH)+'px'});
const PBLUR=el('div','ra-pblur',null,PHL);           // the lens's blur as the camera pulls back from the icon
el('div','ra-frame',null,PHN);el('div','ra-bezel',null,PHN);
for(const [side,y,h] of [['l',190,34],['l',250,62],['l',326,62],['r',280,100]]){const b=el('div','ra-btn',null,PHN);st(b,{[side==='l'?'left':'right']:'-3px',top:y+'px',height:h+'px'});}
const SCR=el('div','ra-screen',null,PHN);st(SCR,{left:FR+'px',top:FR+'px',width:f1(SW)+'px',height:f1(SHH)+'px',borderRadius:f1(55*PS)+'px'});
// the screen's layers, bottom to top: the home screen, the app's webview, the push, the status bar, the island
const HS=el('div','ra-hs',null,SCR);HS.appendChild(HSC);st(HSC,{position:'absolute',left:'0',top:'0',width:f1(SW)+'px',height:f1(SHH)+'px'});
const WV=el('div','ra-wv',null,SCR);st(WV,{top:f1(SBH)+'px',width:f1(SW)+'px',height:f1(WVH)+'px'});
const PUSH=el('div','ra-push',null,SCR);
const SB=el('div','ra-sb',null,SCR);st(SB,{height:f1(SBH)+'px'});
SB.innerHTML='<div class="tm">9:41</div>'+
  `<svg style="left:${f1(SW-112)}px" width="20" height="13" viewBox="0 0 20 13"><rect x="0" y="9" width="3.4" height="4" rx="1" fill="#fff"/><rect x="5.3" y="6.5" width="3.4" height="6.5" rx="1" fill="#fff"/><rect x="10.6" y="3.5" width="3.4" height="9.5" rx="1" fill="#fff"/><rect x="15.9" y="0" width="3.4" height="13" rx="1" fill="#fff"/></svg>`+
  `<svg style="left:${f1(SW-86)}px" width="18" height="13" viewBox="0 0 18 13"><path d="M9 12.6 6.4 9.9a3.7 3.7 0 0 1 5.2 0zM3.7 7.2a7.5 7.5 0 0 1 10.6 0l-1.5 1.5a5.4 5.4 0 0 0-7.6 0zM1 4.5a11.3 11.3 0 0 1 16 0l-1.5 1.5a9.2 9.2 0 0 0-13 0z" fill="#fff"/></svg>`+
  `<svg style="left:${f1(SW-62)}px" width="28" height="13" viewBox="0 0 28 13"><rect x="0.5" y="0.5" width="24" height="12" rx="3.5" fill="none" stroke="rgba(255,255,255,.4)"/><rect x="2" y="2" width="21" height="9" rx="2.2" fill="#fff"/><path d="M26 4.3v4.4a2.2 2.2 0 0 0 0-4.4z" fill="rgba(255,255,255,.45)"/></svg>`;
const ISL=el('div','ra-island',null,SCR);st(ISL,{left:f1(SW/2-63*PS)+'px',top:f1(11*PS)+'px',width:f1(126*PS)+'px',height:f1(37*PS)+'px'});
const HIND=el('div','ra-home-ind',null,SCR);st(HIND,{left:f1(SW/2-67*PS)+'px',top:f1(SHH-8*PS-5)+'px',width:f1(134*PS)+'px'});
const SAMPLE=el('div','ra-sample','<span class="a">بيانات تجريبية</span> · Sample data',TXT);

// the phone on the stage: its centre at (cx, cy), scale z, turned ry degrees, tipped rx; op its opacity, bl a blur
function placePhone(cx,cy,z,ry=0,rx=0,op=1,bl=0){
  st(PHN,{left:f1(cx-PW/2)+'px',top:f1(cy-PH/2)+'px',opacity:f3(op),filter:bl>0.05?`blur(${f1(bl)}px)`:'none',
    transform:`scale(${f3(z)}) rotateY(${f2(ry)}deg) rotateX(${f2(rx)}deg)`});
}

/* ---------------- the ROBOTAT icon on the home screen (flat: the app's own icon), its glow at the cut ---------------- */
const RGLOW=el('div',null,null,HS);st(RGLOW,{position:'absolute',left:f1(RIX-ICW*0.7)+'px',top:f1(RIY-ICW*0.7)+'px',width:f1(ICW*2.4)+'px',height:f1(ICW*2.4)+'px',
  borderRadius:'50%',background:'radial-gradient(circle,rgba(255,240,255,.9),rgba(220,170,255,.5) 30%,rgba(192,132,252,0) 66%)'});
function flatIcon(parent,S){const a=el('div','ra-app',null,parent);st(a,{width:f1(S)+'px',height:f1(S)+'px',overflow:'hidden',
    background:'linear-gradient(135deg,#66429a 0%,#7d469b 45%,#a64c9d 100%)',boxShadow:'inset 0 0 0 1px rgba(255,255,255,.12)'});
  const GW=S*0.54, GH=GW*61.86/82.94, sv=svgR(a,'#fff');st(sv,{left:f1((S-GW)/2)+'px',top:f1((S-GH)/2)+'px',width:f1(GW)+'px',height:f1(GH)+'px'});return a;}
const RICON=flatIcon(HS,ICW);st(RICON,{left:f1(RIX)+'px',top:f1(RIY)+'px',overflow:'visible',boxShadow:'0 2px 6px rgba(70,30,110,.22),inset 0 0 0 1px rgba(255,255,255,.12)'});
const RSVG=RICON.querySelector('svg');

/* ---------------- the app's screens in the webview ---------------- */
const SRC=k=>DIR+'pages/'+k+'.png';
function img(parent,k,w=SW,h){const i=el('img',null,null,parent);i.src=SRC(k);st(i,{width:f1(w)+'px',height:f1(h??SH[k].height*PS)+'px'});return i;}
// a page that scrolls: its whole content (<key>_full, captured without the fixed bars) under its header and tab bar
// (cropped from its viewport shot)
function Page(k){
  const e=el('div','ra-lay',null,WV), body=img(e,k+'_full');
  const hd=el('div','ra-crop',null,e);st(hd,{top:'0',height:f1(81*PS)+'px',width:f1(SW)+'px'});img(hd,k);
  const tb=el('div','ra-crop',null,e);st(tb,{top:f1(694*PS)+'px',height:f1(65*PS)+'px',width:f1(SW)+'px'});const ti=img(tb,k);st(ti,{top:f1(-694*PS)+'px'});
  const maxY=SH[k+'_full'].height-759;
  return {e,k,scroll(y){st(body,{top:f1(-clamp(y,0,maxY)*PS)+'px'});}};
}
function Shot(k){const e=el('div','ra-lay',null,WV);img(e,k);return {e,k};}
// the app in Arabic (app/shoot.js: Arabic sample data); the language scene turns it into the English home
const PG={home:Page('home_ar'),fleet:Page('fleet_ar'),dash:Page('dashboard_ar'),homeEn:Page('home')};
const SHOT={choose:Shot('book_choose_ar'),form:Shot('book_form_ar'),filledEnd:Shot('book_filled_end_ar'),sent:Shot('book_sent_ar'),detail:Shot('detail_ar')};
// typing: a signed-in user's name and email come filled in, so they type the phone, the land's size and where it is.
// Each field: its placeholder goes (the form's pixels with no placeholders), then the filled form's own pixels come in
// against the field's right edge, with a caret. The Arabic place name grows leftward letter by letter, its first letters
// at the right; the phone and the size (left-to-right digits set against the right edge) grow leftward as a whole
const TYPE=['phone','landSize','location'].map((n,i)=>{const b=SH.book_form_ar.boxes[n], x=SH.book_filled_ar.boxes[n+'_text'];
  const k=el('div','ra-clip',null,SHOT.form.e);img(k,'book_blank_ar');
  const c=el('div','ra-clip',null,SHOT.form.e);img(c,'book_filled_ar');const car=el('div','ra-caret',null,SHOT.form.e);
  return {n,b,x,k,c,car,a:[16.25,16.95,17.3][i],d:[0.55,0.22,0.45][i],m:[10,2,5][i]};});   // m: its characters, one a step
const TAP=el('div','ra-tap',null,WV);
// what the webview shows at t: [layer, opacity] pairs; each scene crossfades into the next
function wvState(t){
  const L=[];
  if(t<12.0)L.push([PG.home,1]);
  else if(t<14.62)L.push([PG.fleet,1]);
  else if(t<15.32)L.push([PG.home,1]);
  else if(t<16.08)L.push([SHOT.choose,1]);
  else if(t<18.1)L.push([SHOT.form,1]);
  else if(t<18.68)L.push([SHOT.filledEnd,1]);
  else if(t<H5)L.push([SHOT.sent,1]);
  else if(t<21.95)L.push([PG.dash,1]);
  else if(t<23.6)L.push([SHOT.detail,1]);
  else L.push([PG.homeEn,1]);
  return L;
}
const LAYERS=[...Object.values(PG),...Object.values(SHOT)];
// a tap: a soft disc that lands and lifts (x, y in the app's CSS px, webview coordinates)
// (the Arabic screens' own boxes: the tab bar runs right to left, the booking's choices too)
const BX=SH.home_ar.boxes, ctr=(b,dy=0)=>[b.x+b.w/2,b.y+b.h/2+dy], CH=SH.book_choose_ar.boxes.email, SUB=SH.book_filled_end_ar.boxes.submit;
const TAPS=[[11.72,ctr(BX.tabFleet,-1)[0],726],[14.42,ctr(BX.tabHome,-1)[0],726],[15.08,...ctr(BX.book)],[15.86,...ctr(CH)],
  [18.5,...ctr(SUB)]];   // the tap on the push is drawn on the push itself (the webview is under it)
M.track(t=>{
  show(HS,t<UP1);
  if(!show(WV,t>=UP1))return;
  const vis=wvState(t);
  for(const l of LAYERS){const v=vis.find(x=>x[0]===l);show(l.e,!!v);if(v)st(l.e,{opacity:f3(v[1])});}
  // scrolls
  PG.home.scroll(t<12?io(t,9.35,11.6)*1100:0);        // to the same section the English home's 1180 px reach
  PG.fleet.scroll(io(t,12.45,14.3)*1040);
  PG.dash.scroll(io(t,19.95,20.6)*470);
  PG.homeEn.scroll(io(t,24.25,26.4)*1180);
  // typing
  for(const f of TYPE){const u=P(t,f.a,f.a+f.d), steps=Math.floor(u*f.m)/f.m, x0=f.x.x, x1=f.x.x+f.x.w, wp=f.x.w*steps;
    // the field empties as its typing starts (no placeholder under the text)
    const blank=t>=f.a-0.05;show(f.k,blank);
    if(blank){st(f.k,{left:f1((f.b.x+2)*PS)+'px',top:f1((f.b.y+2)*PS)+'px',width:f1((f.b.w-4)*PS)+'px',height:f1((f.b.h-4)*PS)+'px'});
      st(f.k.firstChild,{left:f1(-(f.b.x+2)*PS)+'px',top:f1(-(f.b.y+2)*PS)+'px'});}
    // the typed part sits against the text's right end (x1); it shows the text's first part: its right end for the Arabic
    // name of the place, its left end for the digits. Done, it opens to the whole field
    const cl=u>=1?f.b.x:x1-wp, cw=u>=1?f.b.w:wp, src=u>=1?f.b.x:(f.x.rtl?x1-wp:x0);
    st(f.c,{left:f1(cl*PS)+'px',top:f1(f.b.y*PS)+'px',width:f1(cw*PS)+'px',height:f1(f.b.h*PS)+'px'});
    st(f.c.firstChild,{left:f1(-src*PS)+'px',top:f1(-f.b.y*PS)+'px'});
    const on=t>=f.a-0.05&&t<f.a+f.d+0.25;show(f.car,on);
    // the caret: left of the Arabic letters (where the next one goes), right of the digits (they grow leftward from it)
    const cx=f.x.rtl?x1-wp-3:x1+1;
    if(on)st(f.car,{left:f1(cx*PS)+'px',top:f1((f.b.y+15)*PS)+'px',height:f1(20*PS)+'px',opacity:f3(Math.floor(t*3)%2||u<1?1:0)});}
  // taps
  let tp=null;for(const [a,x,y] of TAPS)if(x!==null&&t>=a-0.16&&t<a+0.34)tp=[a,x,y];
  if(show(TAP,!!tp)){const [a,x,y]=tp, s=40*PS, inn=dec(t,a-0.16,a), out=dec(t,a+0.05,a+0.34);
    st(TAP,{left:f1(x*PS-s/2)+'px',top:f1(y*PS-s/2)+'px',width:f1(s)+'px',height:f1(s)+'px',opacity:f3(inn*(1-out)),transform:`scale(${f3(1.25-0.25*inn-0.1*dec(t,a,a+0.12)+0.3*out)})`});}
});

/* ---------------- the push: the app's own wording for a scheduled visit ---------------- */
// in Arabic, right to left: the icon at the right, the time at the left; the date as the server writes it in Arabic
// (ar-SA, Gregorian, Latin digits, Asia/Riyadh)
{const ic=flatIcon(PUSH,38*PS);ic.className='ra-app ic';st(ic,{right:f1(14*PS)+'px',top:f1(14*PS)+'px'});
  const add=(c,h,s)=>{const e=el('div',c,h,PUSH);st(e,s);return e;};
  add('ap','ROBOTAT',{right:f1(62*PS)+'px',top:f1(16*PS)+'px'});add('nw a','الآن',{left:f1(16*PS)+'px',top:f1(13*PS)+'px'});
  add('ti a','تم تحديد موعد الزيارة',{right:f1(62*PS)+'px',top:f1(31*PS)+'px'});
  add('bd a','#11 محدد في 22 ديسمبر 2026 في 9:00 ص.',{right:f1(62*PS)+'px',top:f1(53*PS)+'px',width:f1(300*PS)+'px'});}
st(PUSH,{left:f1(9*PS)+'px',width:f1(375*PS)+'px',height:f1(96*PS)+'px'});
const PTAP=el('div','ra-tap',null,PUSH);
M.track(t=>{
  if(!show(PUSH,t>=20.62&&t<22.25))return;
  const d=dec(t,20.62,21.02), up=inC(t,21.86,22.2);
  st(PUSH,{top:f1(lerp(-110*PS,50*PS,d)-160*PS*up)+'px',transform:`scale(${f3(1-0.03*dec(t,21.66,21.74)*(1-dec(t,21.74,21.86)))})`});
  // the tap that opens it, the same press as the webview's taps, at the middle of the banner
  const a=21.72;
  if(show(PTAP,t>=a-0.16&&t<a+0.34)){const s=40*PS, inn=dec(t,a-0.16,a), out=dec(t,a+0.05,a+0.34);
    st(PTAP,{left:f1(187.5*PS-s/2)+'px',top:f1(52*PS-s/2)+'px',width:f1(s)+'px',height:f1(s)+'px',opacity:f3(inn*(1-out)),
      transform:`scale(${f3(1.25-0.25*inn-0.1*dec(t,a,a+0.12)+0.3*out)})`});}
});

/* ---------------- where the phone is ---------------- */
// a monotone cubic through keys (no overshoot), the first segment eased in from rest
function mono(xs,ys){
  const n=xs.length, d=[], m=new Array(n).fill(0);
  for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
  m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}const a=m[i]/d[i], b=m[i+1]/d[i], h=a*a+b*b;if(h>9){const s=3/Math.sqrt(h);m[i]=s*a*d[i];m[i+1]=s*b*d[i];}}
  return x=>{if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];let i=0;while(x>xs[i+1])i++;
    const h=xs[i+1]-xs[i], s=(x-xs[i])/h, s2=s*s, s3=s2*s;
    return (2*s3-3*s2+1)*ys[i]+(s3-2*s2+s)*h*m[i]+(-2*s3+3*s2)*ys[i+1]+(s3-s2)*h*m[i+1];};
}
// 5.50-6.3: the pull-back, measured off the reference: the icon's scale (z) and its centre's x on the frame. Up and down,
// the phone only shrinks toward one line (y = PBYS), as the reference's phone does toward the frame's middle: a rise on
// top of the shrink would move the phone's top and middle against each other, which the QA's shake test reads as a wobble
const RIC=[FR+RIX+ICW/2, FR+RIY+ICW/2];             // the icon's centre in the phone's own pixels
const MEET=[1290,540,0.98];                          // the phone beside the line
const PBK=[[5.50,15.8,960],[5.56,13.6,995],[5.60,10.2,1165],[5.65,7.0,1278],[5.70,3.9,1322],[5.78,2.75,1330],
  [5.86,2.0,1302],[5.95,1.45,1268],[6.05,1.14,1248],[6.15,1.01,1240],[6.30,MEET[2],MEET[0]+(RIC[0]-PW/2)*MEET[2]]];
const PBz=mono(PBK.map(k=>k[0]),PBK.map(k=>Math.log(k[1]))), PBx=mono(PBK.map(k=>k[0]),PBK.map(k=>k[2]));
const PBZ0=PBK[0][1], PBY1=MEET[1]+(RIC[1]-PH/2)*MEET[2];  // the icon's height: 540 at the cut, PBY1 beside the line at the end
const PBYS=(PBY1-540*MEET[2]/PBZ0)/(1-MEET[2]/PBZ0);       // the fixed line of a shrink that takes the icon from 540 to PBY1
M.track(t=>{
  if(!show(PWRAP,t>=C4&&t<27.05))return;
  const drift=Math.sin(t*0.45)*3;
  if(t<UP1){
    // the pull-back from the glowing icon, the phone turning its left side to the camera and back; then it holds
    const z=Math.exp(PBz(t)), ix=PBx(t), iy=PBYS+(540-PBYS)*z/PBZ0;
    const ry=(t<5.86?14*io(t,5.64,5.86):lerp(14,-8,io(t,5.86,6.35)))+drift*P(t,6.0,6.6);
    const up=-1350*inC(t,UP0,UP1);
    placePhone(ix-(RIC[0]-PW/2)*z,iy-(RIC[1]-PH/2)*z+up,z,ry,0,1,0);
    const bl=22*(1-io(t,C4,5.95));show(PBLUR,bl>0.05);if(bl>0.05)st(PBLUR,{backdropFilter:`blur(${f1(bl)}px)`,WebkitBackdropFilter:`blur(${f1(bl)}px)`});
    const gw=1-dec(t,C4,5.74);st(RGLOW,{opacity:f3(gw)});
    st(RSVG,{filter:gw>0.01?`drop-shadow(0 0 ${f2(1+2*gw)}px rgba(255,255,255,${f3(gw)})) drop-shadow(0 0 ${f2(5*gw)}px rgba(255,240,255,${f3(0.95*gw)})) drop-shadow(0 0 ${f2(12*gw)}px rgba(230,190,255,${f3(0.8*gw)}))`:'none'});
    return;
  }
  show(PBLUR,false);
  if(t<26.5){
    // the app: it rises at the centre, then slides beside the lines and drifts; a push-in while the form is typed; the turn
    // into English
    const rise=1-(1-P(t,UP1,8.42))**4, m=io(t,8.57,9.30), cx=lerp(960,1330,m), ry0=lerp(0,-12,m);
    const pin=io(t,15.6,16.2)*(1-io(t,18.2,18.8));
    // the turn: 0 to 90 degrees on the Arabic screen, then -90 to 0 on the English one (wvState swaps them at 23.6)
    const turn=P(t,23.25,23.95), tu=ez.ioC(turn);
    let ry=ry0+drift+4*P(t,9.30,26.5);
    if(turn>0&&turn<1)ry+=tu<0.5?180*tu:180*tu-180;
    placePhone(cx-60*pin,540+1300*(1-rise)+18*pin,0.98+0.16*pin,ry,0,1,0);
  }else{
    // the phone falls back and blurs out
    const u=inC(t,26.5,27.0);
    placePhone(1330-120*u,540+230*u,0.98-0.4*u,-8+20*u,18*u,1-u,10*u);
  }
});

/* ---------------- the lines beside the phone ---------------- */
function Cap(ar,en,sub,top=360){
  const c=el('div','ra-cap',null,TXT);st(c,{top:top+'px'});
  const e=el('div','ar',null,c);const lines=ar.map(l=>{const s=el('span',l[1]?'acc':null,l[0],e);el('br',null,null,e);return s;});
  const a=el('div','en',en,c), s=el('div','sub',sub,c);
  return {c,lines,a,s};
}
// [caption, in, out, opts]: opts.at the lines' own times, then the Arabic's and the sub line's; opts.blur the reference's
// reveal (each line sharpens in place); opts.up the time the line leaves upward with the phone
// the Arabic lines are the app's own (client/src/i18n/ar.ts) and its Arabic App Store listing's (docs/APP_STORE.md); the
// language scene's sub line says where the switch is on a phone: in the menu (components/layout/Navigation.tsx)
const SEP='&nbsp;&nbsp;·&nbsp;&nbsp;', EN=h=>`<span class="e">${h}</span>`;
const CAPS=[
  [Cap([['تعرّف على',0],['تطبيق ROBOTAT.',1]],'Meet the ROBOTAT app.','روبوتات زراعية ذاتية القيادة'+SEP+EN('Autonomous farm robots'),380),6.40,UP1,{at:[6.40,6.56,6.73,6.90],blur:1,up:UP0}],
  [Cap([['روبوتات ذاتية القيادة',0],['تعمل في أرضك،',0],['كل ساعة.',1]],'Autonomous robots that work your land, every hour.','',300),9.06,H3-0.28,{at:[9.06,9.23,9.40,9.57,9.73],blur:1}],
  [Cap([['روبوت واحد',0],['لكل بيئة.',1]],'One robot. Every environment.','منصّة واحدة. ملحقات بلا حدود.'+SEP+EN('One platform. Unlimited attachments.'),370),H3,H4-0.28,{}],
  [Cap([['احجز تقييماً للموقع',0],['في دقيقة تقريباً.',1]],'Book a site assessment in about a minute.','مجاني وبلا أي التزام.'+SEP+EN('Free, with no commitment.'),370),H4,H5-0.28,{}],
  [Cap([['تابع الحجز',0],['من هاتفك.',1]],'Track it from your phone.','من الاستلام إلى الجدولة إلى الإنجاز.<br>'+EN('From received, to scheduled, to completed.'),370),H5,H6-0.28,{}],
  [Cap([['بالعربية',0],['والإنجليزية.',1]],'In Arabic and English.','غيّر اللغة من القائمة.'+SEP+EN('Switch it from the menu.'),370),H6,26.55,{}],
];
M.track(t=>{
  for(const [cp,a,b,o] of CAPS){
    if(!show(cp.c,t>=a-0.05&&t<b+0.02))continue;
    if(o.blur){
      const at=o.at, rv=(e,k,dy=6)=>{const u=dec(t,at[k],at[k]+0.32);st(e,{opacity:f3(u),filter:u<1?`blur(${f1((1-u)*12)}px)`:'none',transform:`translateY(${f1((1-u)*dy)}px)`});};
      cp.lines.forEach((s,i)=>rv(s,i));rv(cp.a,cp.lines.length,4);rv(cp.s,cp.lines.length+1,0);
      if(o.up)st(cp.c,{opacity:'1',transform:`translateY(${f1(-1350*inC(t,o.up,UP1))}px)`});
      else{const out=P(t,b-0.24,b);st(cp.c,{opacity:f3(1-ez.inC(out)),transform:`translateY(${f1(-16*ez.inC(out))}px)`});}
      continue;}
    const out=P(t,b-0.24,b);
    cp.lines.forEach((s,i)=>{const u=dec(t,a+i*0.07,a+i*0.07+0.5);st(s,{opacity:f3(u),filter:u<1?`blur(${f1((1-u)*8)}px)`:'none',transform:`translateY(${f1((1-u)*22)}px)`});});
    const ua=dec(t,a+0.22,a+0.72), us=dec(t,a+0.36,a+0.86);
    st(cp.a,{opacity:f3(ua),transform:`translateY(${f1((1-ua)*14)}px)`});st(cp.s,{opacity:f3(us)});
    st(cp.c,{opacity:f3(1-ez.inC(out)),transform:`translateY(${f1(-16*ez.inC(out))}px)`});
  }
  st(SAMPLE,{opacity:f3(0.9*dec(t,H4,H4+0.4)*(1-dec(t,H6-0.2,H6+0.2)))});show(SAMPLE,t>=H4&&t<H6+0.2);
});

/* ---------------- 27.23 s: the end card ---------------- */
const END=el('div','ra-end',null,TOP);
const ECAM=el('div','ra-cam',null,END), EIC=Icon3D(ECAM,250);
const EWM=document.createElementNS(SVGNS,'svg');EWM.setAttribute('viewBox','0 0 631.806 61.946');EWM.setAttribute('class','wm');
EWM.innerHTML=window.RA.WORD.map(d=>`<path d="${d}" fill="#fff"/>`).join('');END.appendChild(EWM);
st(EWM,{top:'628px',width:'440px',height:f1(440*61.946/631.806)+'px'});
const ET1=el('div','t t1','روبوتات زراعية ذاتية القيادة',END);st(ET1,{top:'706px'});
const ET2=el('div','t t2','Autonomous farm robots',END);st(ET2,{top:'766px'});
// the client: nasl-tech.com on every Robotat end card (2026-12-20)
const ET3=el('div','t t3','nasl-tech.com',END);st(ET3,{top:'838px'});
M.track(t=>{
  if(!show(END,t>=27.0))return;
  const d=ez.dec(P(t,27.0,27.6)), fl=dec(t,H7-0.04,H7+0.1)*(1-dec(t,H7+0.2,H7+1.4));
  st(EIC.root,{left:f1(960-125)+'px',top:f1(410-125)+'px',
    transform:`translate3d(0,${f1(-420*(1-d))}px,${f1(-260*(1-d))}px) rotateX(${f2(38*(1-d)+6*Math.sin(t*0.9)*d)}deg) rotateY(${f2(-50*(1-d)+8*Math.sin(t*0.7+1)*d)}deg)`});
  specAt(EIC,0.1+0.8*P(t,27.2,28.6),0.3+0.4*fl);
  st(ECAM,{filter:`drop-shadow(0 0 ${f1(30+50*fl)}px rgba(192,132,252,${f3(0.35+0.5*fl)}))`});
  const up=(e,a,dy)=>{const u=dec(t,a,a+0.55);st(e,{opacity:f3(u),transform:(e===EWM?'translateX(-50%) ':'')+`translateY(${f1((1-u)*dy)}px)`});};
  up(EWM,27.55,18);up(ET1,27.8,14);up(ET2,27.95,14);up(ET3,28.2,10);
});
M.fade(29.25,29.85);

M.start();

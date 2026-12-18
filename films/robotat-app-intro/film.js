/* Robotat app — introduction film (films/robotat-app-intro), 29.9 s, 16:9.
   The client (2026-12-18): "this is Robotat's app; I need an introduction clip like this one", with a reference clip
   (the Vela trading app's launch: macro shots of its 3D app icon; the icon on a home screen; the phone on a warm
   gradient with a line per feature beside it; the icon again at the end) and the app's repository (AO-KH/robotat).
   Music: the reference clip's own audio (fit/robotat-app-reference.wav, NOT licensed: a review copy; see README). Its
   hits mark the scene changes, as they do in the reference: 5.41, 8.82, 12.23, 14.96, 19.73, 23.14 and 27.23 s.
     0-5.4    icon      macro shots of the ROBOTAT app icon (its R on the purple gradient), a whip between them
     5.41     home      the icon on an iPhone home screen; the camera pulls back to the phone; "Meet the ROBOTAT app."
     8.0      launch    a tap opens the app: the icon grows into its first screen
     8.82     F1        the app's hero line; its home page scrolls to what the robots do
     12.23    F2        "One robot. Every environment."; the products page (Shaddad, the X attachments)
     14.96    F3        booking: Book a site assessment, Email, the form typed in, Send, "Request sent"
     19.73    F4        tracking: the dashboard, the app's push ("Site assessment scheduled"), the visit's page
     23.14    F5        Arabic and English: the phone turns over into the Arabic app
     27.23    end       the icon, ROBOTAT, "Autonomous farm robots", www.robotat.sa
   Truth: every screen is the app's own (app/shoot.js, its built client); the products are its seed data; the user and
   the bookings are sample data, labelled. The lines are the app's and its App Store listing's (docs/APP_STORE.md).
   The header logo shows ROBOTAT only: the client asked for NASL's mark to come off the word ROBOTAT. */
const ez=M.ez, P=M.P, st=M.st, lerp=M.lerp, clamp=M.clamp, el=M.el;
const f1=x=>(+x).toFixed(1), f2=x=>(+x).toFixed(2), f3=x=>(+x).toFixed(3);
const dec=(t,a,b)=>ez.dec(P(t,a,b)), io=(t,a,b)=>ez.ioC(P(t,a,b)), inC=(t,a,b)=>ez.inC(P(t,a,b));
const show=(e,v)=>{e.style.display=v?'':'none';return v;};
const DIR='films/robotat-app-intro/', SH=window.RA.states, R_PATH=window.RA.WORD[0];
const [H1,H2,H3,H4,H5,H6,H7]=[5.41,8.82,12.23,14.96,19.73,23.14,27.23];
const SVGNS='http://www.w3.org/2000/svg';
window.CUTS=[3.32,H1,H5];                       // hard cuts: motion blur never mixes two shots
const BGL=M.layer('under'), SCN=M.layer('under'), PHL=M.layer('under'), TXT=M.layer('over'), TOP=M.layer('over');
{const d=document.createElementNS(SVGNS,'svg');d.setAttribute('width','0');d.setAttribute('height','0');st(d,{position:'absolute'});
  d.innerHTML='<defs><linearGradient id="raG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6dcfb"/></linearGradient></defs>';
  document.body.appendChild(d);}

/* ---------------- the stage: Robotat's near-black purple, two glows, soft bokeh behind the macro shots ---------------- */
const stg=el('div','ra-stage',null,BGL), cv=el('canvas',null,null,stg);cv.width=1920;cv.height=1080;const g=cv.getContext('2d');
function haze(x,y,r,c,a){if(a<=0.002)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${f3(a)})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,1920,1080);}
const BOKEH=[];{const r=M.mulberry(907);for(let i=0;i<22;i++)BOKEH.push({x:r()*1920,y:r()*1080,s:50+r()*170,a:0.05+r()*0.16,c:r()<0.6?'150,90,240':'220,90,200',vx:(r()-0.5)*30,vy:(r()-0.5)*18});}
M.track(t=>{
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#06040d';g.fillRect(0,0,1920,1080);
  const macro=t<H1, k=macro?0.6:1;
  haze(1360+70*Math.sin(t*0.21),360+50*Math.sin(t*0.17),1000,'124,58,237',0.30*k);
  haze(240,1010,880,'168,85,247',0.15*k);
  haze(1720,1080,720,'226,86,200',0.10*k);
  if(macro){g.globalCompositeOperation='lighter';
    for(const b of BOKEH)haze(b.x+b.vx*t,b.y+b.vy*t,b.s,b.c,b.a*dec(t,0,0.8));
    g.globalCompositeOperation='source-over';}
});

/* ---------------- the app icon in 3D ---------------- */
function svgR(parent,fill){const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0.09 82.94 61.86');s.setAttribute('class','ra-glyph');
  s.innerHTML=`<path d="${R_PATH}" fill="${fill}"/>`;parent.appendChild(s);return s;}
// a slab (a few stacked rounded layers, darker with depth) under the gradient face, an extruded R on it (stacked
// copies, the top one white); S px wide. Few layers on purpose: each is a 3D layer the size of the icon, and close to
// the camera Chromium rasters every one of them at several times the frame's size, then drops frames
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
// the light that slides across the face
function specAt(ic,u,a=0.34){st(ic.spec,{background:`linear-gradient(105deg,rgba(255,255,255,0) ${f1(u*100-14)}%,rgba(255,255,255,${f3(a)}) ${f1(u*100)}%,rgba(255,255,255,0) ${f1(u*100+14)}%)`});}

/* ---------------- 0-5.4 s: macro shots of the icon, a sharp copy over a blurred one (a shallow depth of field) ---------------- */
const MAC=el('div',null,null,SCN);st(MAC,{position:'absolute',inset:'0'});
const glyphBox=S=>{const GW=S*0.54, GH=GW*61.86/82.94;return {gx:(S-GW)/2,gy:(S-GH)/2,GW,GH};};
// one icon per shot, turning about a pivot (icon px) that stays at the frame's centre, so the camera can circle a
// detail of the R without losing it. The depth of field is a layer above it that blurs what is behind it outside a
// horizontal focus band (backdrop-filter): a blur or a mask on the 3D scene itself makes Chromium drop it on some frames
function macroShot(S,pv){
  const cam=el('div','ra-cam',null,MAC), ic=Icon3D(cam,S);
  return {on(v){return show(cam,v);},
    set(tr,u){st(ic.root,{left:f1(960-pv[0])+'px',top:f1(540-pv[1])+'px',transformOrigin:`${f1(pv[0])}px ${f1(pv[1])}px`,transform:tr});specAt(ic,u);}};
}
const GA=glyphBox(1600), MA=macroShot(1600,[GA.gx+0.9*GA.GW,GA.gy+0.08*GA.GH]);      // the R's cut top-right corner
const GB=glyphBox(1500), MB=macroShot(1500,[GB.gx+0.03*GB.GW,GB.gy+0.96*GB.GH]);      // the foot of its leg
const DOF=el('div',null,null,MAC);
const BLUR_OUT='linear-gradient(180deg,#000 0%,#000 27%,transparent 42%,transparent 58%,#000 73%,#000 100%)';
st(DOF,{position:'absolute',inset:'0',WebkitMaskImage:BLUR_OUT,maskImage:BLUR_OUT});
M.track(t=>{
  if(!show(MAC,t<H1+0.02))return;
  const A=MA.on(t<3.32);MB.on(t>=3.32);
  st(MAC,{opacity:f3(dec(t,0,0.9))});
  const bl=A?14:12;st(DOF,{backdropFilter:`blur(${bl}px)`,WebkitBackdropFilter:`blur(${bl}px)`});
  if(A){
    // shot A: low over the face, turning slowly about the R's cut corner; the whip leaves to the left
    const u=P(t,0,3.32), wh=inC(t,3.0,3.32);
    MA.set(`translate3d(${f1(-40+90*u-1600*wh)}px,${f1(20-30*u)}px,${f1(70+60*u)}px) rotateZ(${f2(-30+12*u)}deg) rotateX(${f2(46-5*u)}deg)`,0.15+0.7*u);
  }else{
    // shot B: from the other side, the leg's foot and the slab's edge, pulling back; the whip arrives from the right
    const u=P(t,3.32,H1), wi=1-ez.dec(P(t,3.32,3.64));
    MB.set(`translate3d(${f1(30-60*u+1500*wi)}px,${f1(-20+20*u)}px,${f1(110-130*u)}px) rotateY(${f2(-38+12*u)}deg) rotateX(${f2(28-6*u)}deg) rotateZ(${f2(10-4*u)}deg)`,0.2+0.6*u);
  }
});

/* ---------------- the phone ---------------- */
const PS=1.04, SW=393*PS, SHH=852*PS, FR=13, PW=SW+2*FR, PH=SHH+2*FR, SBH=59*PS, WVH=759*PS;
const PWRAP=el('div','ra-phwrap',null,PHL), PHN=el('div','ra-ph',null,PWRAP);st(PHN,{width:f1(PW)+'px',height:f1(PH)+'px'});
el('div','ra-frame',null,PHN);el('div','ra-bezel',null,PHN);
for(const [side,y,h] of [['l',190,34],['l',250,62],['l',326,62],['r',280,100]]){const b=el('div','ra-btn',null,PHN);st(b,{[side==='l'?'left':'right']:'-3px',top:y+'px',height:h+'px'});}
const SCR=el('div','ra-screen',null,PHN);st(SCR,{left:FR+'px',top:FR+'px',width:f1(SW)+'px',height:f1(SHH)+'px',borderRadius:f1(55*PS)+'px'});
// the screen's layers, bottom to top: the home screen, the app's webview, the launch, the push, the status bar, the island
const HS=el('div','ra-hs',null,SCR);
const WV=el('div','ra-wv',null,SCR);st(WV,{top:f1(SBH)+'px',width:f1(SW)+'px',height:f1(WVH)+'px'});
const LAUNCH=el('div',null,null,SCR);st(LAUNCH,{position:'absolute',overflow:'hidden'});
const PUSH=el('div','ra-push',null,SCR);
const SB=el('div','ra-sb',null,SCR);st(SB,{height:f1(SBH)+'px'});
SB.innerHTML='<div class="tm">9:41</div>'+
  `<svg style="left:${f1(SW-112)}px" width="20" height="13" viewBox="0 0 20 13"><rect x="0" y="9" width="3.4" height="4" rx="1" fill="#fff"/><rect x="5.3" y="6.5" width="3.4" height="6.5" rx="1" fill="#fff"/><rect x="10.6" y="3.5" width="3.4" height="9.5" rx="1" fill="#fff"/><rect x="15.9" y="0" width="3.4" height="13" rx="1" fill="#fff"/></svg>`+
  `<svg style="left:${f1(SW-86)}px" width="18" height="13" viewBox="0 0 18 13"><path d="M9 12.6 6.4 9.9a3.7 3.7 0 0 1 5.2 0zM3.7 7.2a7.5 7.5 0 0 1 10.6 0l-1.5 1.5a5.4 5.4 0 0 0-7.6 0zM1 4.5a11.3 11.3 0 0 1 16 0l-1.5 1.5a9.2 9.2 0 0 0-13 0z" fill="#fff"/></svg>`+
  `<svg style="left:${f1(SW-62)}px" width="28" height="13" viewBox="0 0 28 13"><rect x="0.5" y="0.5" width="24" height="12" rx="3.5" fill="none" stroke="rgba(255,255,255,.4)"/><rect x="2" y="2" width="21" height="9" rx="2.2" fill="#fff"/><path d="M26 4.3v4.4a2.2 2.2 0 0 0 0-4.4z" fill="rgba(255,255,255,.45)"/></svg>`;
const ISL=el('div','ra-island',null,SCR);st(ISL,{left:f1(SW/2-63*PS)+'px',top:f1(11*PS)+'px',width:f1(126*PS)+'px',height:f1(37*PS)+'px'});
const HIND=el('div','ra-home-ind',null,SCR);st(HIND,{left:f1(SW/2-67*PS)+'px',top:f1(SHH-8*PS-5)+'px',width:f1(134*PS)+'px'});
const SAMPLE=el('div','ra-sample','Sample data · <span class="a">بيانات تجريبية</span>',TXT);

// the phone on the stage: its centre at (cx, cy), scale z, turned ry degrees, tipped rx; op its opacity, bl a blur
function placePhone(cx,cy,z,ry=0,rx=0,op=1,bl=0){
  st(PHN,{left:f1(cx-PW/2)+'px',top:f1(cy-PH/2)+'px',opacity:f3(op),filter:bl>0.05?`blur(${f1(bl)}px)`:'none',
    transform:`scale(${f3(z)}) rotateY(${f2(ry)}deg) rotateX(${f2(rx)}deg)`});
}

/* ---------------- the iOS home screen, the app's icon in the middle of it ---------------- */
const ICW=62*PS, COLX=[28,113,197,282].map(x=>x*PS), ROWY=[78,172,266,360,454].map(y=>y*PS);
const ROB={c:1,r:2};                                     // the ROBOTAT icon's cell
const HUES=['118,108,160','96,128,170','150,110,150','104,140,150','140,120,170','120,100,140','110,130,160','150,120,150'];
{const r=M.mulberry(31);
  for(let ri=0;ri<ROWY.length;ri++)for(let ci=0;ci<4;ci++){
    if(ri===ROB.r&&ci===ROB.c)continue;
    const a=el('div','ra-app g',null,HS);st(a,{left:f1(COLX[ci])+'px',top:f1(ROWY[ri])+'px',width:f1(ICW)+'px',height:f1(ICW)+'px',
      background:`linear-gradient(150deg,rgba(${HUES[(ri*4+ci)%HUES.length]},.62),rgba(${HUES[(ri*4+ci+3)%HUES.length]},.34))`});
    const dot=el('i',null,null,a);const d=ICW*(0.26+0.16*r());st(dot,{width:f1(d)+'px',height:f1(d)+'px',borderRadius:r()<0.5?'50%':'28%',opacity:f3(0.35+0.3*r())});
    const lb=el('div',null,null,HS);st(lb,{position:'absolute',left:f1(COLX[ci]+ICW*0.2)+'px',top:f1(ROWY[ri]+ICW+9*PS)+'px',width:f1(ICW*0.6)+'px',height:'5px',borderRadius:'3px',background:'rgba(255,255,255,.22)'});}
  const dock=el('div','ra-dock',null,HS);st(dock,{left:f1(12*PS)+'px',top:f1(744*PS)+'px',width:f1(369*PS)+'px',height:f1(92*PS)+'px'});
  for(let ci=0;ci<4;ci++){const a=el('div','ra-app g',null,HS);st(a,{left:f1(COLX[ci])+'px',top:f1(759*PS)+'px',width:f1(ICW)+'px',height:f1(ICW)+'px'});
    const dot=el('i',null,null,a);st(dot,{width:f1(ICW*0.34)+'px',height:f1(ICW*0.34)+'px',opacity:'.4'});}}
// the ROBOTAT icon (flat: the app's own icon), its glow, its label
const RIX=COLX[ROB.c], RIY=ROWY[ROB.r];
const RGLOW=el('div',null,null,HS);st(RGLOW,{position:'absolute',left:f1(RIX-ICW*0.6)+'px',top:f1(RIY-ICW*0.6)+'px',width:f1(ICW*2.2)+'px',height:f1(ICW*2.2)+'px',
  borderRadius:'50%',background:'radial-gradient(circle,rgba(192,132,252,.55),rgba(192,132,252,0) 65%)'});
function flatIcon(parent,S){const a=el('div','ra-app',null,parent);st(a,{width:f1(S)+'px',height:f1(S)+'px',overflow:'hidden',
    background:'linear-gradient(135deg,#66429a 0%,#7d469b 45%,#a64c9d 100%)',boxShadow:'inset 0 0 0 1px rgba(255,255,255,.12)'});
  const GW=S*0.54, GH=GW*61.86/82.94, sv=svgR(a,'#fff');st(sv,{left:f1((S-GW)/2)+'px',top:f1((S-GH)/2)+'px',width:f1(GW)+'px',height:f1(GH)+'px'});return a;}
const RICON=flatIcon(HS,ICW);st(RICON,{left:f1(RIX)+'px',top:f1(RIY)+'px'});
const RLBL=el('div','ra-lbl','ROBOTAT',HS);st(RLBL,{left:f1(RIX+ICW/2)+'px',top:f1(RIY+ICW+8*PS)+'px'});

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
const PG={home:Page('home'),fleet:Page('fleet'),dash:Page('dashboard'),homeAr:Page('home_ar')};
const SHOT={choose:Shot('book_choose'),form:Shot('book_form'),filledEnd:Shot('book_filled_end'),sent:Shot('book_sent'),detail:Shot('detail')};
// typing: the filled form's own pixels revealed field by field, left to right, with a caret at the edge
const TYPE=['name','phone','email'].map((n,i)=>{const b=SH.book_form.boxes[n], tw=[112,116,168][i];
  const c=el('div','ra-clip',null,SHOT.form.e);img(c,'book_filled');const car=el('div','ra-caret',null,SHOT.form.e);
  return {n,b,tw,c,car,a:[16.25,16.85,17.3][i],d:[0.5,0.38,0.5][i]};});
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
  else L.push([PG.homeAr,1]);
  return L;
}
const LAYERS=[...Object.values(PG),...Object.values(SHOT)];
// a tap: a soft disc that lands and lifts (x, y in the app's CSS px, webview coordinates)
const TAPS=[[11.72,149,726],[14.42,55,726],[15.08,196.5,477],[15.86,277.5,443],[18.5,196.5,671.7],[21.72,196.5,39]];
M.track(t=>{
  if(!show(WV,t>=8.42))return;
  const vis=wvState(t);
  for(const l of LAYERS){const v=vis.find(x=>x[0]===l);show(l.e,!!v);if(v)st(l.e,{opacity:f3(v[1])});}
  // scrolls
  PG.home.scroll(t<12?io(t,9.35,11.6)*1180:0);
  PG.fleet.scroll(io(t,12.45,14.3)*1040);
  PG.dash.scroll(io(t,19.95,20.6)*470);
  PG.homeAr.scroll(io(t,24.25,26.4)*1100);
  // typing
  for(const f of TYPE){const u=P(t,f.a,f.a+f.d), steps=Math.floor(u*16)/16, w=f.b.w*PS, edge=(16+f.tw*steps)*PS;
    // the text runs from the field's 16 px padding; the reveal follows it, then opens to the whole field
    st(f.c,{left:f1(f.b.x*PS)+'px',top:f1(f.b.y*PS)+'px',width:f1(u>=1?w:Math.min(w,edge))+'px',height:f1(f.b.h*PS)+'px'});
    st(f.c.firstChild,{left:f1(-f.b.x*PS)+'px',top:f1(-f.b.y*PS)+'px'});
    const on=t>=f.a-0.05&&t<f.a+f.d+0.25;show(f.car,on);
    if(on)st(f.car,{left:f1(f.b.x*PS+Math.min(w-12*PS,edge+1))+'px',top:f1((f.b.y+15)*PS)+'px',height:f1(20*PS)+'px',opacity:f3(Math.floor(t*3)%2||u<1?1:0)});}
  // taps
  let tp=null;for(const [a,x,y] of TAPS)if(x!==null&&t>=a-0.16&&t<a+0.34)tp=[a,x,y];
  if(show(TAP,!!tp)){const [a,x,y]=tp, s=40*PS, inn=dec(t,a-0.16,a), out=dec(t,a+0.05,a+0.34);
    st(TAP,{left:f1(x*PS-s/2)+'px',top:f1(y*PS-s/2)+'px',width:f1(s)+'px',height:f1(s)+'px',opacity:f3(inn*(1-out)),transform:`scale(${f3(1.25-0.25*inn-0.1*dec(t,a,a+0.12)+0.3*out)})`});}
});

/* ---------------- the launch: a tap on the icon, the app's first screen grows out of it ---------------- */
const LIMG=img(LAUNCH,'home',SW,WVH);
M.track(t=>{
  const on=t>=7.92&&t<8.62;show(LAUNCH,on);
  const homeOn=t<8.45;show(HS,homeOn);
  if(t<7.92){st(RICON,{transform:`scale(${f3(1-0.08*dec(t,7.74,7.88)*(1-dec(t,7.88,7.95)))})`});st(RGLOW,{opacity:f3(0.55+0.45*Math.sin(t*2.2)**2)});}
  if(!on)return;
  const u=io(t,7.92,8.42), x=lerp(RIX,0,u), y=lerp(RIY,SBH,u), w=lerp(ICW,SW,u), h=lerp(ICW,WVH,u);
  st(LAUNCH,{left:f1(x)+'px',top:f1(y)+'px',width:f1(w)+'px',height:f1(h)+'px',borderRadius:f1(lerp(ICW*0.2237,0,u))+'px',opacity:f3(1-P(t,8.45,8.62))});
  st(LIMG,{width:f1(w)+'px',height:f1(h)+'px',opacity:f3(dec(t,7.95,8.2))});
  st(RICON,{opacity:f3(1-dec(t,7.92,8.1))});
});

/* ---------------- the push: the app's own wording for a scheduled visit ---------------- */
{const ic=flatIcon(PUSH,38*PS);ic.className='ra-app ic';st(ic,{left:f1(14*PS)+'px',top:f1(14*PS)+'px'});
  const add=(c,h,s)=>{const e=el('div',c,h,PUSH);st(e,s);return e;};
  add('ap','ROBOTAT',{left:f1(62*PS)+'px',top:f1(16*PS)+'px'});add('nw','now',{right:f1(16*PS)+'px',top:f1(16*PS)+'px'});
  add('ti','Site assessment scheduled',{left:f1(62*PS)+'px',top:f1(34*PS)+'px'});
  add('bd','#11 is booked for December 22, 2026 at 9:00 AM.',{left:f1(62*PS)+'px',top:f1(54*PS)+'px',width:f1(300*PS)+'px'});}
st(PUSH,{left:f1(9*PS)+'px',width:f1(375*PS)+'px',height:f1(96*PS)+'px'});
M.track(t=>{
  if(!show(PUSH,t>=20.62&&t<22.25))return;
  const d=dec(t,20.62,21.02), up=inC(t,21.86,22.2);
  st(PUSH,{top:f1(lerp(-110*PS,50*PS,d)-160*PS*up)+'px',transform:`scale(${f3(1-0.03*dec(t,21.66,21.74)*(1-dec(t,21.74,21.86)))})`});
});

/* ---------------- where the phone is ---------------- */
// home: the camera starts on the icon (the home screen huge) and pulls back to the whole phone, which then moves right
const RIC=[FR+RIX+ICW/2, FR+RIY+ICW/2];                    // the icon's centre in the phone's own pixels
M.track(t=>{
  if(!show(PWRAP,t>=H1&&t<27.05))return;
  if(t<6.45){
    const u=ez.dec(P(t,H1,6.45)), z=lerp(5.2,0.98,u);
    // keep the icon's centre on a path from the stage centre to where it sits when the phone is centred
    const ix=lerp(960,960-PW/2+RIC[0]*1,u), iy=lerp(540,540-PH/2+RIC[1]*1,u);
    const cx=ix-(RIC[0]-PW/2)*z, cy=iy-(RIC[1]-PH/2)*z;
    placePhone(cx,cy,z,0,0,1,0);
  }else if(t<26.5){
    // beside the lines: in from the centre, then drifting; a push-in while the form is typed; the turn into Arabic
    const m=io(t,6.45,7.15), cx=lerp(960,1330,m), ry0=lerp(0,-12,m);
    const pin=io(t,15.6,16.2)*(1-io(t,18.2,18.8)), drift=Math.sin(t*0.45)*3;
    // the turn: 0 to 90 degrees on the English screen, then -90 to 0 on the Arabic one (wvState swaps them at 23.6)
    const turn=P(t,23.25,23.95), tu=ez.ioC(turn);
    let ry=ry0+drift+4*P(t,7.15,26.5);
    if(turn>0&&turn<1)ry+=tu<0.5?180*tu:180*tu-180;
    placePhone(cx-60*pin,540+18*pin,0.98+0.16*pin,ry,0,1,0);
  }else{
    // the phone falls back and blurs out
    const u=inC(t,26.5,27.0);
    placePhone(1330-120*u,540+230*u,0.98-0.4*u,-8+20*u,18*u,1-u,10*u);
  }
});

/* ---------------- the lines beside the phone ---------------- */
function Cap(en,ar,sub,top=360){
  const c=el('div','ra-cap',null,TXT);st(c,{top:top+'px'});
  const e=el('div','en',null,c);const lines=en.map(l=>{const s=el('span',l[1]?'acc':null,l[0],e);el('br',null,null,e);return s;});
  const a=el('div','ar',ar,c), s=el('div','sub',sub,c);
  return {c,lines,a,s};
}
const CAPS=[
  [Cap([['Meet the',0],['ROBOTAT app.',1]],'تطبيق ROBOTAT','Autonomous farm robots&nbsp;&nbsp;·&nbsp;&nbsp;<span class="a">روبوتات زراعية ذاتية القيادة</span>',390),6.5,8.35],
  [Cap([['Autonomous robots',0],['that work your land,',0],['every hour.',1]],'روبوتات ذاتية القيادة تعمل في أرضك، كل ساعة','',330),H2,H3-0.28],
  [Cap([['One robot.',0],['Every environment.',1]],'روبوت واحد لكل بيئة','One platform. Unlimited attachments.&nbsp;&nbsp;<span class="a">منصّة واحدة. ملحقات بلا حدود.</span>',380),H3,H4-0.28],
  [Cap([['Book a site assessment',0],['in about a minute.',1]],'احجز تقييماً للموقع في دقيقة تقريباً','Free, with no commitment.&nbsp;&nbsp;<span class="a">مجاني وبلا أي التزام.</span>',380),H4,H5-0.28],
  [Cap([['Track it',0],['from your phone.',1]],'تابع الحجز من هاتفك','From received, to scheduled, to completed.<br><span class="a">من الاستلام إلى الجدولة إلى الإنجاز.</span>',380),H5,H6-0.28],
  [Cap([['In Arabic',0],['and English.',1]],'بالعربية والإنجليزية','Right-to-left included.&nbsp;&nbsp;<span class="a">بما في ذلك التخطيط من اليمين إلى اليسار.</span>',380),H6,26.55],
];
M.track(t=>{
  for(const [cp,a,b] of CAPS){
    if(!show(cp.c,t>=a-0.05&&t<b+0.02))continue;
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
const ET1=el('div','t t1','Autonomous farm robots',END);st(ET1,{top:'712px'});
const ET2=el('div','t t2','روبوتات زراعية ذاتية القيادة',END);st(ET2,{top:'754px'});
const ET3=el('div','t t3','www.robotat.sa',END);st(ET3,{top:'838px'});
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

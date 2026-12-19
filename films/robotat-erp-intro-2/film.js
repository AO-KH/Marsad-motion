/* Robotat ERP — introduction film, version 2 (films/robotat-erp-intro-2), 56 s, 16:9.
   The client's second brief (2026-12-18), with two more launch videos: "use the beginning of the first clip and the
   music of the second clip, the 51-second one". So: the first clip's opening (silver light ribbons on black, the logo,
   a big title with a line under it, the title's card becoming the app; not its partners' lockup) in Robotat's
   colours; then the first version's scenes (films/robotat-erp-intro), re-timed to the second clip's music.
   The client's next notes (same day): the robot is called Shaddad (the sample fleet is Shaddad 01-06, app/mock.js);
   the opening says "ROBOTAT introduces" its ERP, مساعد المزارع in Arabic, "Farmers Assistant" in English (the client
   renamed it from "Farms ERP"); and NASL's N mark comes off the ROBOTAT
   wordmark everywhere: the opening, the end card and the app's own sign-in page and sidebar (app/shoot.js hides it).
   Then: "at the beginning, NASL's logo is fine", "the logo without the words": NASL's N mark opens the film on the
   impact, alone, and turns edge-on into ROBOTAT (the first clip's logo-to-lockup flip).
   Then: "improve the transition at the beginning and make it a little longer". The opening gets 8 more beats (3 s):
   film.json's music "edit" plays k8-k12 twice more after k12, so the title holds, a light crosses it, a dark card
   forms behind it, and the card turns over into the sign-in page (a flip, the first clip's own move, in place of
   the old cross-fade of the title over the page).
   Music: the second reference clip's soundtrack (fit/robotat-reference2.wav, NOT licensed: a review copy only; see
   README), 160 BPM. TN(n): the film's beat n, 1.411 + n x 0.375 s. T(k): the track's own beat k (k >= 12 lands 8
   beats later, k >= 48 24 beats later). Its impact on n0 (1.42 s), its stop at 44.2-46.4 s, the last hit at 51.95 s.
   Then: "slow the pace a bit after the intro": one more phrase of the same groove (16 beats, 6 s) in the app's music,
   and each app scene about a fifth longer (MAPN).
   Then (2026-12-19): "make Arabic the base". Every line is Arabic first and large, the English smaller under it; the
   title is مساعد المزارع with "Farmers Assistant" under it, and "introduces" is تقدّم; the app's screens are its Arabic
   pages with Arabic sample data (the ar_* captures, app/mock_ar.js). The Arabic pages are the English ones mirrored, so
   every camera key and cursor path takes the mirrored page x (MX) and, where the frame sat off-centre, the mirrored
   stage x (SX); whips run the other way, the readiness gates run right to left, and the language scene now switches
   the overview from Arabic to English.
     0-1.4 s   ribbons   violet-white light ribbons draw on across the black, a flare in the middle
     n0        NASL      on the impact, NASL's logo blooms: its N mark alone, without the words
     n4        ROBOTAT   it turns edge-on and the ROBOTAT wordmark turns in
     n6        تقدّم      "تقدّم" ("introduces") comes in under it, wiped on from the right
     n8        title     the pair rises to a kicker; مساعد المزارع, a line under it, "Farmers Assistant"
     n12       glint     a light crosses the title
     n16       card      a dark card forms behind the title, a light runs round its rim
     n20-22    flip      the card turns over; its back is the sign-in page, which grows to fill the frame
     n22-114   the app   sign in, overview, plan, run, checklist, the readiness gates, the robot, alerts, baselines,
                         a report's share link (the first version's scenes, B() maps its beats onto this music)
     n114-120  the stop  "One clear view." on the app's light colour, in the music's silence
     n120-127  English   the music comes back; the Arabic overview switches to English
     n127-     finale    the camera pulls back to the whole overview
     51.95 s   end       on the last hit: light rays, ROBOTAT | مساعد المزارع (Farmers Assistant), اجعل كل هكتار ذا قيمة., nasl-tech.com,
                         held 2 s past the music so the URL reads before the fade
   Truth: as in the first version (its README): the app's real screens with labelled sample data, the app's own lines,
   the app's vector wordmark. No robot photos (the client had them taken out). */
const ez=M.ez, P=M.P, st=M.st, lerp=M.lerp, clamp=M.clamp, FQ=M.FQ, el=M.el;
const f1=x=>(+x).toFixed(1), f2=x=>(+x).toFixed(2), f3=x=>(+x).toFixed(3);
const dec=(t,a,b)=>ez.dec(P(t,a,b)), io=(t,a,b)=>ez.ioC(P(t,a,b)), inC=(t,a,b)=>ez.inC(P(t,a,b));
const show=(e,v)=>{e.style.display=v?'':'none';return v;};
const DIR='films/robotat-erp-intro/', SH=window.RB_SHOTS.states;          // the first version's screens and assets
const box=(k,n)=>SH[k].boxes[n], mid=b=>[b.x+b.w/2,b.y+b.h/2];
// Arabic first: the ar_* pages are the English pages mirrored (same y, x -> 1440 - x), so a camera key or cursor point
// set on the English page takes MX(x); a frame that sat off-centre takes the mirrored stage x, SX(x)
const MX=x=>1440-x, SX=x=>1920-x;
// the pages this film shows: the Arabic ones and, for the language switch, the English overview
const USED=['ar_login_filled','ar_dash','ar_new_0','ar_new_1','ar_new_2','ar_new_3','ar_run','ar_check_0','ar_check_13','ar_robot','ar_alerts',
  'ar_baselines','ar_report_dialog','ar_report_shared','dash'];
// every still, loaded before the first frame (the renderers wait for <img> elements), so no page appears blank the
// first time its window shows it
{const pre=el('div',null,null,document.body);st(pre,{position:'absolute',left:'0',top:'0',width:'1px',height:'1px',overflow:'hidden',opacity:'0.01'});
  for(const k of USED)el('img',null,null,pre).src=DIR+'pages/'+k+'.png';}
const BEAT=60/160, K0=1.411;
const TN=n=>K0+BEAT*n;                                                  // the film's beat n -> seconds
// the track's beat k -> seconds. film.json's music "edit" plays k8-k12 twice more after k12 (8 beats: the opening holds
// longer) and k32-k48 once more after k48 (16 beats, one more phrase of the same groove: the app's slower pace)
const T=k=>TN(k<12?k:k<48?k+8:k+24);
// B(f): the first version's beats (88 BPM, f), mapped scene by scene onto this film's beats. MAPN gives the app's scenes
// about a fifth more time than this version's first cut did (MAP1), as the client asked: "slow the pace a bit after the
// intro". TA(k): a beat of that first cut (the track's beat k, k14-k90) at its place now
const MAPO=[16,20,28,34,38,44,52,56,60,64,68], MAPN=[22,30,44,56,64,74,88,95,101,107,114], MAP1=[22,28,40,50,56,64,76,82,87,92,98];
function pw(x,a,b){let i=0;while(i<a.length-2&&x>a[i+1])i++;return b[i]+(x-a[i])*(b[i+1]-b[i])/(a[i+1]-a[i]);}
const B=f=>TN(pw(f,MAPO,MAPN)), TA=k=>TN(pw(k+8,MAP1,MAPN));
const K_LOGIN=T(14), K_DASH=B(20), K_PLAN=B(28), K_RUN=B(34), K_CHECK=B(38), K_GATES=B(44), K_RPAGE=B(52),
  K_ALERT=B(56), K_BASE=B(60), K_REP=B(64), K_CLEAR=T(90), K_AR=T(96), K_FIN=T(103), K_END=42.95+24*BEAT;
const K_MARKIN=TN(0), K_LOCK=TN(4), K_INTRO=TN(6), K_TITLE=TN(8), K_GLINT=TN(12), K_CARD=TN(16), K_FLIP=TN(20), K_MORPH=K_FLIP;
window.CUTS=[K_GATES,K_CLEAR,K_AR,K_END];   // hard cuts (under a flash or on a hit): motion blur never mixes two shots

const BGL=M.layer('under'), SCN=M.layer('under'), CURL=M.layer('over'), TXT=M.layer('over'), TOP=M.layer('over');

/* ---------------- the stage: Robotat's purple-black, its two glows, the dotted wave, fine dust (near black in the opening) ---------------- */
const stg=el('div','rb-stage',null,BGL);
const cv=el('canvas',null,null,stg);cv.width=1920;cv.height=1080;const g=cv.getContext('2d');
const wave=el('img','rb-wave',null,stg);wave.src=DIR+'assets/dotted-wave.svg';
const DUST=[];{const r=M.mulberry(511);for(let i=0;i<120;i++)DUST.push({x:r()*1920,y:r()*1080,s:0.8+r()*1.7,vx:(r()-0.4)*6,vy:-(2+r()*6),ph:r()*6.3,f:0.3+r()*0.5});}
function haze(x,y,r,c,a){if(a<=0.002)return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${f3(a)})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,1920,1080);}
function rays(cx,cy,a,t,n=56,len=900){             // a starburst: thin rays turning slowly, brightest near the centre
  if(a<=0.002)return;const r=M.mulberry(77);g.save();g.translate(cx,cy);g.rotate(t*0.05);g.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const th=i/n*2*Math.PI+r()*0.05, L=len*(0.35+0.65*r()), w=0.6+r()*1.6;
    const gr=g.createLinearGradient(0,0,Math.cos(th)*L,Math.sin(th)*L);gr.addColorStop(0,`rgba(255,235,255,${f3(0.55*a)})`);gr.addColorStop(0.35,`rgba(200,140,255,${f3(0.22*a)})`);gr.addColorStop(1,'rgba(160,90,255,0)');
    g.strokeStyle=gr;g.lineWidth=w;g.beginPath();g.moveTo(Math.cos(th)*40,Math.sin(th)*40);g.lineTo(Math.cos(th)*L,Math.sin(th)*L);g.stroke();}
  g.restore();
}
M.track(t=>{
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.fillStyle='#0b0516';g.fillRect(0,0,1920,1080);
  const gates=t>=K_GATES&&t<K_RPAGE-0.3, ga=t<K_LOGIN?0.25+0.75*P(t,K_MORPH,K_LOGIN):1;   // the opening stays near black
  haze(260+90*Math.sin(t*0.13),-60+40*Math.sin(t*0.09),1250,'124,63,212',(gates?0.18:0.42)*ga);
  haze(1680-70*Math.sin(t*0.11),1160,1100,'226,86,200',(gates?0.08:0.2)*ga);
  if(t>=K_END){haze(960,470,760,'150,70,235',0.42*dec(t,K_END,K_END+0.3)*(1-0.5*dec(t,K_END+0.4,K_END+2)));
    rays(960,470,dec(t,K_END-0.02,K_END+0.12)*(1-0.75*dec(t,K_END+0.3,K_END+2.2)),t,64,1050);}
  for(const d of DUST){const x=((d.x+d.vx*t)%1940+1940)%1940-10,y=((d.y+d.vy*t)%1100+1100)%1100-10,tw=0.5+0.5*Math.sin(t*d.f*2+d.ph);
    g.fillStyle=`rgba(225,205,255,${f3(0.45*tw*ga)})`;g.fillRect(x,y,d.s,d.s);}
  st(wave,{opacity:f3((gates?0.3:0.75)*(t>=K_CLEAR&&t<K_AR?0:1)*(t<K_LOGIN+0.4?P(t,K_MORPH,K_LOGIN+0.4):1)),transform:`scale(${f3(1+0.03*Math.sin(t*0.12))}) rotate(${f2(1.5*Math.sin(t*0.07))}deg)`});
});

/* ---------------- app windows: a page's still at (its size x zoom), laid out, so close-ups stay sharp ---------------- */
function Win(keys){
  const wrap=el('div','rb-wwrap',null,SCN), w=el('div','rb-win',null,wrap), imgs={}, sizes={}, parts=[];
  for(const k of keys){const e=el('div','rb-img',null,w);e.style.backgroundImage=`url(${DIR}pages/${k}.png)`;imgs[k]=e;sizes[k]=[SH[k].width,SH[k].height];}
  const W0=Math.max(...keys.map(k=>sizes[k][0]));
  let z=1,L=0,T=0,cur=keys[0];
  const o={wrap,w,imgs,
    on(v){return show(wrap,v);},
    set(k,mix){cur=k;for(const kk of keys){imgs[kk].style.display=kk===k||kk===mix?'':'none';imgs[kk].style.opacity='1';}},
    place(fx,fy,zz,sx=960,sy=600,op=1){
      z=zz;L=sx-fx*z;T=sy-fy*z;
      st(w,{left:f1(L)+'px',top:f1(T)+'px',width:f1(W0*z)+'px',height:f1(sizes[cur][1]*z)+'px',opacity:f3(op)});
      for(const k of keys)st(imgs[k],{width:f1(sizes[k][0]*z)+'px',height:f1(sizes[k][1]*z)+'px'});
      for(const p of parts)p.lay();
    },
    S(x,y){return [L+x*z,T+y*z];},
    get z(){return z;},
    part(k,b,{pad=0,r=14,cover=false}={}){        // a part of a page (its own pixels), to lift it or swap it
      const e=el('div',cover?'rb-cover':'rb-part',null,w), sz=k?[SH[k].width,SH[k].height]:null;
      if(!cover)e.style.backgroundImage=`url(${DIR}pages/${k}.png)`;
      const p={e,b,lay(){const x=b.x-pad,y=b.y-pad;
        st(e,{left:f1(x*z)+'px',top:f1(y*z)+'px',width:f1((b.w+2*pad)*z)+'px',height:f1((b.h+2*pad)*z)+'px',borderRadius:f1(r*z)+'px'});
        if(!cover)st(e,{backgroundSize:`${f1(sz[0]*z)}px ${f1(sz[1]*z)}px`,backgroundPosition:`${f1(-x*z)}px ${f1(-y*z)}px`});}};
      parts.push(p);return p;
    }};
  o.set(keys[0]);
  return o;
}
// a part lifts: it swells a little and a glowing rim rings it (the reference's highlighted card), then settles back
function lift(p,l,{c='150,92,240',s=0.035}={}){
  if(l<=0.001){st(p.e,{transform:'none',boxShadow:'none',zIndex:'1'});return;}
  st(p.e,{transform:`scale(${f3(1+s*l)})`,zIndex:'2',
    boxShadow:`0 0 0 ${f2(3*l)}px rgba(${c},${f3(0.95*l)}),0 0 ${f1(46*l)}px ${f1(8*l)}px rgba(${c},${f3(0.5*l)}),0 ${f1(26*l)}px ${f1(54*l)}px rgba(24,6,52,${f3(0.4*l)})`});
}
// camera keys [[t, fx, fy, z, sx, sy], ...]: the page point (fx, fy) at the stage point (sx, sy), zoom z; eased between keys
function camAt(keys,t){
  if(t<=keys[0][0])return keys[0].slice(1);
  for(let i=0;i<keys.length-1;i++){const a=keys[i],b=keys[i+1];
    if(t<=b[0]){const u=ez.ioC(P(t,a[0],b[0]));return a.slice(1).map((v,j)=>j===2?Math.exp(lerp(Math.log(v),Math.log(b[j+1]),u)):lerp(v,b[j+1],u));}}
  return keys[keys.length-1].slice(1);
}
// transitions: a zoom-through (in: arrives from closer, fading in; out: dives on, fading out) and a whip (slides in from
// one side, out to the other); each returns [z multiplier, x offset, opacity]
const zin=(t,a,d=0.6)=>{const u=dec(t,a,a+d);return [1+0.45*(1-u),0,ez.dec(P(t,a,a+d*0.7))];};
const zout=(t,a,d=0.7)=>{const u=P(t,a,a+d);return [1+1.5*ez.inC(u),0,1-ez.inC(P(u,0.25,1))];};
// the run page arrives from behind instead (grows into place), so the dive into the form's save button carries on in
// one direction: arriving from closer right after that dive reversed the motion on screen (QA shake at 22.4 s)
const zinFwd=(t,a,d=0.6)=>{const u=dec(t,a,a+d);return [1-0.2*(1-u),0,ez.dec(P(t,a,a+d*0.7))];};
const WHIP=-1700;                                   // right to left in the Arabic film: in from the left, out to the right
const whipIn=(t,a)=>[1,WHIP*(1-ez.outC(P(t,a-0.28,a+0.22))),1];
const whipOut=(t,b)=>[1,-WHIP*ez.inC(P(t,b-0.22,b+0.28)),1];
const mix=(...xs)=>xs.reduce((a,x)=>[a[0]*x[0],a[1]+x[1],a[2]*x[2]],[1,0,1]);

/* ---------------- type ---------------- */
const CAPS=[];
function words(parent,text,cls='w'){return text.split(' ').map((w,i,a)=>el('span',cls,w+(i<a.length-1?' ':''),parent));}
function cap(at,out,ar,en){                              // a caption: top centre, the Arabic blurs in word by word, the English under it
  const e=el('div','rb-cap',null,TXT), arE=el('div','ar',null,e), ws=words(arE,ar), enE=el('div','en',en,e);
  CAPS.push([at,out]);
  M.track(t=>{
    if(!show(e,t>=at-0.01&&t<out+0.45))return;
    const x=P(t,out,out+0.45);e.style.opacity=f3(1-ez.inC(x));e.style.filter=x>0?`blur(${f2(7*x)}px)`:'none';
    ws.forEach((s,i)=>{const p=dec(t,at+i*0.06,at+i*0.06+0.5);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*10)}px)`:'none',transform:`translateY(${f1((1-p)*14)}px)`});});
    const pe=dec(t,at+0.25,at+0.85);st(enE,{opacity:f3(pe),filter:pe<1?`blur(${f2((1-pe)*8)}px)`:'none',transform:`translateY(${f1((1-pe)*10)}px)`});
  });
}
function big(at,out,en,ar,y,cls='rb-big'){            // a big centred line (the hook)
  const e=el('div',cls,null,TXT);e.style.top=y+'px';const enE=el('div','en',null,e), ws=words(enE,en), arE=el('div','ar',ar,e);
  M.track(t=>{
    if(!show(e,t>=at-0.01&&t<out+0.4))return;
    const x=P(t,out,out+0.4);e.style.opacity=f3(1-ez.inC(x));e.style.filter=x>0?`blur(${f2(9*x)}px)`:'none';
    ws.forEach((s,i)=>{const p=dec(t,at+i*0.07,at+i*0.07+0.55);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*12)}px)`:'none',transform:`translateY(${f1((1-p)*16)}px)`});});
    const pa=dec(t,at+0.3,at+0.9);st(arE,{opacity:f3(pa),filter:pa<1?`blur(${f2((1-pa)*9)}px)`:'none',transform:`translateY(${f1((1-pa)*12)}px)`});
  });
  return e;
}
const scrim=el('div','rb-scrim',null,TXT);TXT.insertBefore(scrim,TXT.firstChild);
M.track(t=>{let a=0;for(const [at,out] of CAPS)a=Math.max(a,dec(t,at-0.2,at+0.3)*(1-P(t,out,out+0.45)));
  if(t>=K_GATES&&t<K_RPAGE)a*=0.35;scrim.style.opacity=f3(a);show(scrim,a>0.001);});   // the gates' own stage needs little
const SAMPLE=el('div','rb-sample','<span class="ar">بيانات تجريبية</span>&nbsp;&nbsp;·&nbsp;&nbsp;<span class="en">Sample data</span>',TXT);
M.track(t=>{const a=Math.max(dec(t,K_LOGIN+0.3,K_LOGIN+0.9)*(1-P(t,K_GATES-0.3,K_GATES)),dec(t,K_RPAGE+0.3,K_RPAGE+0.9)*(1-P(t,K_CLEAR-0.3,K_CLEAR)),
    dec(t,K_AR+0.2,K_AR+0.6)*(1-P(t,K_END-0.3,K_END)));
  SAMPLE.style.opacity=f3(a);show(SAMPLE,a>0.001);});

/* ---------------- the logo ---------------- */
const SVGNS='http://www.w3.org/2000/svg';let GID=0;
// NASL's N mark (the app's vector, window.RB_MARK), in the brand gradient or one flat colour
function makeMark(parent,fill){
  const s=document.createElementNS(SVGNS,'svg'), id='rbgrad'+(++GID);s.setAttribute('viewBox','0 0 47.952 57.653');s.setAttribute('class','rb-mark');
  s.innerHTML=`<defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7930D6"/><stop offset="1" stop-color="#E256C8"/></linearGradient></defs>`+
    window.RB_MARK.map(d=>`<path d="${d}" fill="${fill||`url(#${id})`}" fill-rule="evenodd"/>`).join('');
  parent.appendChild(s);return s;
}
function makeWord(parent){
  const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0 631.806 61.946');s.setAttribute('class','rb-word');
  s.innerHTML=window.RB_WORD.map(d=>`<path d="${d}" fill="#FFFFFF" fill-rule="evenodd"/>`).join('');parent.appendChild(s);
  return {s,paths:[...s.querySelectorAll('path')]};
}
// the lockup: ROBOTAT | <label>, centred on (960, cy); the wordmark WH px tall, the label FS px. NASL's N mark no longer
// stands beside the wordmark (the client's notes of 2026-12-18)
// rtl: read right to left, ROBOTAT first: the label on the left, the wordmark on the right; the label block (its
// lines) centred on cy, the divider as tall as the block
function Lockup(parent,cy,label,WH=72,FS=86,rtl=false){
  const g0=el('div',null,null,parent);st(g0,{position:'absolute',inset:'0'});
  const word=makeWord(g0), dv=el('div','rb-div',null,g0), erp=el('div','rb-erp'+(rtl?' ar':''),label,g0);erp.style.fontSize=FS+'px';
  const WW=WH*631.806/61.946, GAP=44;
  let EW=null,EH=null;
  return {g0,word,dv,erp,WH,WW,
    layout(){if(EW===null){EW=erp.offsetWidth||520;EH=erp.offsetHeight||FS;}const total=WW+GAP+3+GAP+EW, x0=960-total/2;
      if(rtl){const dh=Math.max(EH,92);return {ex:x0,ey:cy-EH/2,dx:x0+EW+GAP,wx:x0+EW+GAP+3+GAP,wy:cy-WH/2,dy:cy-dh/2,dh};}
      return {wx:x0,wy:cy-WH/2,dx:x0+WW+GAP,ex:x0+WW+GAP+3+GAP,ey:cy-0.56*FS,dy:cy-46,dh:92};}};
}

/* ================= 0-6.7 s the opening (the first reference clip's): ribbons, ROBOTAT on the impact, "introduces", the title ================= */
const OPN=el('div','rb-open',null,SCN);
const rc=el('canvas',null,null,OPN);rc.width=1920;rc.height=1080;const R=rc.getContext('2d');
// a ribbon: n thin lines in a band that twists as it flows. In Marsad's ribbon colours (the client: "make it the same
// as Marsad's interface": its home page's hero, films/app-pages/pages/home.png): indigo-blue -> violet -> purple-magenta,
// thin and dim, drawn normally, so the band never washes out to white where it turns over
const RIB=[{y0:1180,y1:640,amp:80,band:250,tw:1.7,fq:0.8,w:0.55,ph:0.3,n:50,a:1},
           {y0:170,y1:-170,amp:55,band:170,tw:1.3,fq:0.7,w:-0.45,ph:2.1,n:38,a:0.9}];
function ribbons(t,a){
  R.setTransform(1,0,0,1,0,0);R.clearRect(0,0,1920,1080);if(a<=0.002)return;
  R.globalCompositeOperation='source-over';
  const reveal=-140+2300*ez.dec(P(t,0,1.25));                                 // they draw on from the left
  for(const o of RIB){
    const gr=R.createLinearGradient(0,0,1920,0);
    const A=f3(0.5*a*o.a);
    gr.addColorStop(0,'rgba(60,74,168,0)');gr.addColorStop(0.1,`rgba(60,74,168,${A})`);gr.addColorStop(0.5,`rgba(92,58,176,${A})`);
    gr.addColorStop(0.9,`rgba(140,66,174,${A})`);gr.addColorStop(1,'rgba(140,66,174,0)');
    for(let pass=0;pass<2;pass++){
      R.strokeStyle=gr;R.lineWidth=pass?1.2:6;R.globalAlpha=pass?1:0.07;
      for(let i=0;i<o.n;i++){
        const s=i/(o.n-1)-0.5;R.beginPath();
        for(let x=-140;x<=Math.min(2060,reveal);x+=22){
          const u=(x+140)/2200, twist=Math.sin(u*Math.PI*o.tw+t*o.w+o.ph);
          const y=lerp(o.y0,o.y1,u)+o.amp*Math.sin(u*Math.PI*2*o.fq+t*o.w*0.7+o.ph)+o.band*twist*s;
          if(x===-140)R.moveTo(x,y);else R.lineTo(x,y);
        }
        R.stroke();
      }
    }
  }
  R.globalAlpha=1;
  // the flare (violet, not white): bright as the ribbons arrive, again behind the mark on the impact
  const fl=Math.max(1.3*(1-ez.dec(P(t,0.05,1.0))),dec(t,K_MARKIN-0.05,K_MARKIN+0.08)*(1-dec(t,K_MARKIN+0.1,K_MARKIN+1.1)));
  if(fl>0.002){R.globalCompositeOperation='lighter';const gr=R.createRadialGradient(960,520,0,960,520,620);gr.addColorStop(0,`rgba(140,96,255,${f3(0.5*fl)})`);
    gr.addColorStop(0.25,`rgba(106,66,226,${f3(0.26*fl)})`);gr.addColorStop(1,'rgba(80,50,200,0)');R.fillStyle=gr;R.fillRect(0,0,1920,1080);}
  R.globalCompositeOperation='source-over';
}
// ROBOTAT introduces: the wordmark (white, 84 px tall; a purple copy under it for the glow) turns in from edge-on on n4,
// "introduces" comes in under it on n6, and just before n8 the pair rises and shrinks to a kicker over the title. The
// kicker and the title share one layer (FLIP), over the card, and turn over with it on n20-22
const FLIP=el('div','rb-flipc',null,TXT);TXT.insertBefore(FLIP,TXT.firstChild);
// NASL's logo, the mark alone (the client: "the logo without the words"): the N mark (the app's vector), 230 px tall, in
// the brand gradient, over a blurred purple copy for the glow
const NL=el('div','rb-nasl',null,FLIP), NLG=el('div','rb-nasl',null,NL);
{const H=230, W=H*47.952/57.653;
  for(const [box,fill] of [[NLG,'#a970ff'],[NL,null]])st(makeMark(box,fill),{left:f1(960-W/2)+'px',top:f1(520-H/2)+'px',width:f1(W)+'px',height:H+'px'});}
const RI=el('div','rb-ri',null,FLIP);
const RIG=makeWord(RI), RIW=makeWord(RI);
RIG.paths.forEach(p=>p.setAttribute('fill','#a970ff'));
{const H=84, W=H*631.806/61.946;for(const w of [RIG,RIW])st(w.s,{left:f1(960-W/2)+'px',top:f1(520-H/2)+'px',width:f1(W)+'px',height:H+'px'});}
// "introduces" in Arabic: تقدّم, one word (its letters join, so it is wiped on from the right, not set letter by letter)
const RIT=el('div','rb-intro ar','<span>تقدّم</span>',RI);RIT.style.top='572px';
const RIW2=RIT.firstChild;
const TTL=el('div','rb-title',null,FLIP);
const FT=el('div','rb-ft ar','<span class="w">مساعد</span> <span class="rb-g erp">المزارع</span>',TTL);FT.style.top='396px';
const FTW=FT.querySelector('.w'), FTE=FT.querySelector('.erp');
const FTG=el('div','rb-ft ar rb-glint','مساعد المزارع',TTL);FTG.style.top='356px';      // the light that crosses the title
const FLN=el('div','rb-line',null,TTL);
const FAR=el('div','rb-ftar en','Farmers Assistant',TTL);FAR.style.top='606px';
const slideIn=(e,u,dx,b)=>st(e,{opacity:f3(u),filter:u<1?`blur(${f2((1-u)*b)}px)`:'none',transform:`translateX(${f1((1-u)*dx)}px)`});
// the flip: u 0-1 over n20-22, eased; the face (the title on the dark card) turns away until edge-on at u 0.5, then
// the back (the sign-in page) turns in. The card backs off 10% as it turns. PUSH: the slow push on the title and the
// card together; both scale about the card's centre (960, CY)
const CY=495, flipU=t=>ez.ioC(P(t,K_FLIP,K_LOGIN)), PUSH=t=>1+0.035*P(t,K_TITLE,K_FLIP), back=u=>1-0.1*Math.sin(Math.PI*u);
M.track(t=>{
  const on=t<K_LOGIN+0.4;show(OPN,on);
  if(on)ribbons(t,1-P(t,K_FLIP+0.2,K_LOGIN+0.3));
  const u=flipU(t);
  if(!show(FLIP,t>=K_MARKIN-0.05&&u<0.5))return;
  st(FLIP,{transformOrigin:`960px ${CY}px`,transform:`perspective(2400px) rotateY(${f2(180*u)}deg) scale(${f3(PUSH(t)*back(u))})`});
  // NASL's logo blooms on the impact, then turns edge-on (n3.2-4)
  if(show(NL,t>=K_MARKIN-0.05&&t<K_LOCK)){
    const mi=dec(t,K_MARKIN-0.04,K_MARKIN+0.45), fo=ez.inC(P(t,K_LOCK-0.3,K_LOCK));
    st(NL,{opacity:f3(mi),filter:mi<1?`blur(${f2((1-mi)*12)}px)`:'none',transformOrigin:'960px 520px',
      transform:`perspective(1400px) rotateY(${f2(90*fo)}deg) scale(${f3(0.92+0.08*mi+0.03*P(t,K_MARKIN,K_LOCK))})`});
    st(NLG,{opacity:f3(0.35+0.65*dec(t,K_MARKIN,K_MARKIN+0.12)*(1-0.6*dec(t,K_MARKIN+0.25,K_MARKIN+1.3))),filter:'blur(26px)'});
  }
  // ROBOTAT turns in from edge-on (n4), "introduces" comes in under it (n6), the pair rises to a kicker by n8
  if(show(RI,t>=K_LOCK-0.02)){
    const fi=ez.dec(P(t,K_LOCK,K_LOCK+0.42)), c=io(t,K_INTRO-0.1,K_INTRO+0.4), up=io(t,K_TITLE-0.35,K_TITLE+0.3);
    const s=lerp(1+0.03*P(t,K_LOCK,K_TITLE),0.48,up), dy=lerp(-40*c,-212,up), fl=fi<1?`perspective(1400px) rotateY(${f2(-90*(1-fi))}deg)`:'none';
    st(RI,{transformOrigin:'960px 520px',transform:`translateY(${f1(dy)}px) scale(${f3(s)})`});
    for(const w of [RIW,RIG])st(w.s,{transformOrigin:'50% 50%',transform:fl});
    st(RIG.s,{opacity:f3((0.35+0.65*dec(t,K_LOCK+0.25,K_LOCK+0.4)*(1-0.6*dec(t,K_LOCK+0.55,K_LOCK+1.5)))*(1-0.7*up)),filter:'blur(24px)'});
    {const v=dec(t,K_INTRO-0.1,K_INTRO+0.5);st(RIW2,{opacity:f3(Math.min(1,v*1.6)),clipPath:`inset(-20% 0 -20% ${f1(100*(1-v))}%)`,
      filter:v<1?`blur(${f2((1-v)*6)}px)`:'none'});}
  }
  // the title: مساعد المزارع (its words come in from the left, the way Arabic runs), its line, "Farmers Assistant";
  // on n12 a light crosses it, right to left
  if(!show(TTL,t>=K_TITLE-0.2))return;
  slideIn(FTW,dec(t,K_TITLE-0.15,K_TITLE+0.35),-60,10);
  slideIn(FTE,dec(t,K_TITLE+0.05,K_TITLE+0.55),-40,10);
  const ln=dec(t,K_TITLE+0.15,K_TITLE+0.65);st(FLN,{opacity:f3(ln),transform:`scaleX(${f3(ln)})`});
  const sp=dec(t,K_TITLE+0.3,K_TITLE+0.8);st(FAR,{opacity:f3(sp),filter:sp<1?`blur(${f2((1-sp)*8)}px)`:'none',transform:`translateY(${f1((1-sp)*10)}px)`});
  const gu=P(t,K_GLINT,K_GLINT+1.1);                                           // a 360 px band, its centre 430 -> 1490 px
  if(show(FTG,gu>0&&gu<1)){const mp=`${f1(lerp(1490,430,ez.ioC(gu))-180)}px 0`;st(FTG,{opacity:f3(Math.sin(Math.PI*gu)),maskPosition:mp,webkitMaskPosition:mp});}
});

/* ================= n16-22 the card: it forms behind the title, then turns over into the sign-in page ================= */
const WL=Win(['ar_login_filled']);
const OV=el('div','rb-ov',null,WL.w);                                          // the card's face, over the page until it turns
const SHADOW='0 50px 120px rgba(4,0,12,.7),0 10px 30px rgba(4,0,12,.5)';
M.track(t=>{
  if(!WL.on(t>=K_CARD-0.05&&t<K_DASH+0.4))return;
  if(t<K_LOGIN){
    const u=flipU(t), ci=dec(t,K_CARD,K_CARD+0.7), z0=1160/1440;
    let z,sy,rot;
    if(u<0.5){z=z0*PUSH(t)*(1+0.05*(1-ci))*back(u);sy=CY;rot=180*u;}
    else{const v=2*(u-0.5);z=lerp(z0*PUSH(K_FLIP)*0.9,1.08,v);sy=lerp(CY,590,v);rot=180*u-180;}
    WL.place(720,450,z,960,sy,ci);
    // a light runs round the rim as the card forms
    const rim=dec(t,K_CARD+0.1,K_CARD+0.45)*(1-dec(t,K_CARD+0.6,K_CARD+1.6))*(u<0.5?1:0);
    st(WL.w,{transformOrigin:'50% 50%',transform:`rotateY(${f2(rot)}deg)`,
      boxShadow:`0 0 0 ${f2(1+1.5*rim)}px rgba(205,179,238,${f3(0.16+0.6*rim)}),0 0 ${f1(60*rim)}px ${f1(6*rim)}px rgba(169,112,255,${f3(0.45*rim)}),${SHADOW}`});
    show(OV,u<0.5);
  }else{
    const c=camAt([[K_LOGIN,720,450,1.08,960,590],[B(18.9),MX(1094),520,1.36,SX(1040),600]],t), tr=zout(t,B(19.3),0.72);
    WL.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
    st(WL.w,{transform:'none',boxShadow:''});show(OV,false);
  }
});

/* ================= k20-28 the operations overview ================= */
const WD=Win(['ar_dash']);
const DK=['k1','k2','k3','k4'].map(n=>WD.part('ar_dash',box('ar_dash',n)));
const DCOV=WD.part(null,{x:MX(905),y:503,w:600,h:224.5},{cover:true,r:0});   // over the pulse's bars until they grow
M.track(t=>{
  if(!WD.on(t>=B(19.3)&&t<K_PLAN+0.45))return;
  const c=camAt([[B(19.3),MX(560),235,1.5,960,610],[B(20.6),MX(560),235,1.42,960,600],[B(22.5),MX(844),331,1.2,960,640],[B(24.5),MX(606),617,1.3,960,650],
    [B(26.25),720,470,1.0,960,640],[B(27.4),MX(1150),250,1.28,960,600]],t);
  const tr=mix(zin(t,B(19.45),0.65),zout(t,B(27.7),0.72));
  WD.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
  DK.forEach((p,i)=>{const a=B(21.5+0.25*i);lift(p,dec(t,a,a+0.45)*(1-io(t,B(23.5),B(24.1))));});
  const gr=io(t,B(23.75),B(25));st(DCOV.e,{display:gr>=1?'none':'',height:f1(224.5*(1-gr)*WD.z)+'px'});
});

/* ================= k28-34 plan a run: site, plot, task, Save ================= */
const WF=Win(['ar_new_0','ar_new_1','ar_new_2','ar_new_3']);
M.track(t=>{
  if(!WF.on(t>=B(27.7)&&t<K_RUN+0.45))return;
  WF.set(t<B(29)?'ar_new_0':t<B(30)?'ar_new_1':t<B(31)?'ar_new_2':'ar_new_3');
  const c=camAt([[B(27.7),MX(844),390,1.55,960,620],[B(28.8),MX(844),390,1.5,960,620],[B(31.4),MX(844),430,1.45,960,640],[B(32.5),MX(930),860,1.35,960,640],[B(33.4),MX(1000),930,1.45,960,640]],t);
  const tr=mix(zin(t,B(27.9),0.65),zout(t,B(33.6),0.72));
  WF.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
});

/* ================= k34-44 the run: its KPIs, then the checklist's 13 items turn Pass ================= */
const WR=Win(['ar_run','ar_check_0']);
const RK=['k1','k2','k3','k4'].map(n=>WR.part('ar_run',box('ar_run',n)));
const CODES=['PRE_01','PRE_02','PRE_03','PRE_04','PRE_05','PRE_06','PRE_07','POST_01','POST_02','POST_03','POST_04','POST_05','POST_06'];
const CK=CODES.map(c=>WR.part('ar_check_13',box('ar_check_0',c),{r:10}));
const CNT=WR.part('ar_check_13',box('ar_check_0','count'),{pad:3,r:2});
M.track(t=>{
  if(!WR.on(t>=B(33.6)&&t<K_GATES))return;
  const chk=t>=K_CHECK;WR.set(chk?'ar_check_0':'ar_run');
  RK.forEach(p=>show(p.e,!chk));CK.forEach(p=>show(p.e,chk));show(CNT.e,chk);
  const c=camAt([[B(33.6),MX(560),190,1.6,SX(860),600],[B(34.5),MX(560),190,1.55,SX(860),600],[B(35.6),MX(844),389,1.22,960,650],[B(37.3),660,470,1.3,960,640],
    [B(38.6),MX(844),720,1.32,960,640],[B(43.6),MX(844),1363,1.32,960,640]],t);
  const tr=zinFwd(t,B(33.8),0.65);
  WR.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
  RK.forEach((p,i)=>{const a=B(35.75+0.25*i);lift(p,dec(t,a,a+0.45)*(1-io(t,B(37.4),B(37.95))));});
  CK.forEach((p,i)=>{const a=B(38.75+0.3*i), v=dec(t,a,a+0.2);p.e.style.opacity=f3(v);lift(p,v*(1-dec(t,a+0.25,a+0.85)),{c:'60,190,130',s:0.012});});
  CNT.e.style.opacity=f3(dec(t,B(42.7),B(42.7)+0.2));
});

/* ================= k44-52 the readiness gates: six robots, four checks; one stops ================= */
const GT=el('div',null,null,SCN);st(GT,{position:'absolute',inset:'0'});
const gc=el('canvas',null,null,GT);gc.width=1920;gc.height=1080;const G=gc.getContext('2d');
const GX=[600,880,1160,1440], GTOP=318, GBASE=842, X0=150, X1=1790;
// the canvas is drawn mirrored (G's transform below), so the robots run right to left and meet Availability first, on
// the right, as the app's Arabic readiness card reads; the labels sit at the mirrored x
const GL=[['Availability','التوفر'],['Equipment','المعدات'],['Battery','البطارية'],['Calibration','المعايرة']]
  .map(([en,ar],i)=>{const e=el('div','rb-gl',`<div class="ar">${ar}</div><div class="en">${en}</div>`,GT);st(e,{left:(1920-GX[i])+'px',top:'226px'});return e;});
const TOK=Array.from({length:6},(_,i)=>{const fail=i===5, f0=45+0.5*i, y=505+i*49;
  const xStop=fail?GX[0]-26:X1, a=B(f0), end=B(f0+2.4*(xStop-X0)/(X1-X0));
  return {i,fail,a,y,xStop,dur:end-a,end,lab:el('div','rb-tok',`شداد 0${i+1}`,GT)};});
const STATS=el('div','rb-stats',`<div class="rb-stat"><div class="n">0</div><div class="la">فُحصت</div><div class="l">CHECKED</div></div>`+
  `<div class="rb-stat ok"><div class="n">0</div><div class="la">جاهزة</div><div class="l">READY</div></div>`+
  `<div class="rb-stat warn"><div class="n">0</div><div class="la">بحاجة إلى انتباه</div><div class="l">NEEDS ATTENTION</div></div>`,GT);
const SN=[...STATS.querySelectorAll('.n')];
function pillar(x,a,col,flash){                         // a gate: a light column from the floor, its glow and its reflection
  const top=GBASE-(GBASE-GTOP)*a;if(a<=0.001)return;
  const gw=G.createLinearGradient(x-70,0,x+70,0);gw.addColorStop(0,`rgba(${col},0)`);gw.addColorStop(0.5,`rgba(${col},${f3(0.16+0.3*flash)})`);gw.addColorStop(1,`rgba(${col},0)`);
  G.fillStyle=gw;G.fillRect(x-70,top,140,GBASE-top);
  const gc2=G.createLinearGradient(0,top,0,GBASE);gc2.addColorStop(0,`rgba(255,255,255,${f3(0.35+0.5*flash)})`);gc2.addColorStop(0.5,`rgba(${col},${f3(0.75+0.25*flash)})`);gc2.addColorStop(1,`rgba(255,255,255,${f3(0.9)})`);
  G.fillStyle=gc2;G.shadowColor=`rgba(${col},0.95)`;G.shadowBlur=24+30*flash;G.fillRect(x-3.5,top,7,GBASE-top);G.shadowBlur=0;
  const rf=G.createLinearGradient(0,GBASE,0,GBASE+170);rf.addColorStop(0,`rgba(${col},${f3(0.28+0.3*flash)})`);rf.addColorStop(1,`rgba(${col},0)`);
  G.fillStyle=rf;G.fillRect(x-3.5,GBASE,7,170);
  G.fillStyle=`rgba(${col},${f3(0.22+0.3*flash)})`;G.beginPath();G.ellipse(x,GBASE,60,9,0,0,2*Math.PI);G.fill();
}
M.track(t=>{
  if(!show(GT,t>=K_GATES&&t<K_RPAGE+0.5))return;
  G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,1920,1080);G.setTransform(-1,0,0,1,1920,0);   // mirrored: right to left
  // the camera: a slow push, then a dive onto the ready robots' exit (on the left)
  const dv=ez.inC(P(t,B(51.6),K_RPAGE+0.45)), s=(1+0.04*P(t,K_GATES,B(51.6)))*(1+1.6*dv);
  st(GT,{transformOrigin:'0 0',transform:`translate(960px,560px) scale(${f3(s)}) translate(${f1(-lerp(960,220,dv))}px,${f1(-lerp(560,600,dv))}px)`,
    opacity:f3(1-ez.inC(P(dv,0.35,1)))});
  // the floor: faint lines into the distance
  G.strokeStyle='rgba(180,140,255,0.07)';G.lineWidth=1;for(let i=-10;i<=10;i++){G.beginPath();G.moveTo(960+i*60,GBASE);G.lineTo(960+i*260,1180);G.stroke();}
  for(let j=0;j<6;j++){const yy=GBASE+8+Math.pow(j/5,1.6)*320;G.beginPath();G.moveTo(0,yy);G.lineTo(1920,yy);G.stroke();}
  const failAt=TOK[5].end;
  GX.forEach((x,p)=>{
    const a=dec(t,K_GATES+0.1+p*0.12,K_GATES+0.7+p*0.12);let flash=0;
    for(const k of TOK){const tp=k.a+k.dur*(x-X0)/(k.xStop-X0);if(k.fail&&p>0)continue;if(t>=tp)flash=Math.max(flash,Math.exp(-(t-tp)/0.18));}
    const bad=p===0&&t>=failAt;const col=bad?'255,170,80':'176,130,255';
    pillar(x,a,col,bad?0.55+0.45*Math.exp(-(t-failAt)/0.3):flash);
    st(GL[p],{opacity:f3(a),color:''});GL[p].firstChild.style.color=bad?'#ffc46b':'#fff';
  });
  // the robots: a light each, its trail behind it; green once through all four, amber if it stops
  let checked=0,ready=0,warn=0;
  for(const k of TOK){
    const u=P(t,k.a,k.end), x=lerp(X0,k.xStop,k.fail?ez.dec(u):u), done=t>=k.end;
    if(done){checked++;if(k.fail)warn++;else ready++;}
    const la=dec(t,k.a-0.35,k.a+0.1);st(k.lab,{opacity:f3(la*(1-dv)),left:'auto',right:'38px',top:f1(k.y-13)+'px',color:k.fail&&done?'#ffc46b':'#e9defa'});
    if(t<k.a)continue;
    const col=done?(k.fail?'255,190,100':'126,226,176'):'205,170,255';
    const tr=G.createLinearGradient(Math.max(X0,x-520),0,x,0);tr.addColorStop(0,`rgba(${col},0)`);tr.addColorStop(1,`rgba(${col},0.8)`);
    G.strokeStyle=tr;G.lineWidth=2.2;G.beginPath();G.moveTo(Math.max(X0,x-520),k.y);G.lineTo(x,k.y);G.stroke();
    if(done&&!k.fail){const fo=1-P(t,k.end,k.end+0.9);G.globalAlpha=fo;}
    G.fillStyle=`rgb(${col})`;G.shadowColor=`rgba(${col},1)`;G.shadowBlur=22;G.beginPath();G.arc(x,k.y,6.5,0,2*Math.PI);G.fill();G.shadowBlur=0;G.globalAlpha=1;
  }
  const q=FQ(t);let c2=0,r2=0,w2=0;for(const k of TOK)if(q>=k.end){c2++;if(k.fail)w2++;else r2++;}
  SN[0].textContent=c2;SN[1].textContent=r2;SN[2].textContent=w2;
  st(STATS,{opacity:f3(dec(t,K_GATES+0.4,K_GATES+1))});
});

/* ================= k52-56 the robot: Ready, its four checks ================= */
const WB=Win(['ar_robot']);
const RR=['ready','r1','r2','r3','r4'].map(n=>WB.part('ar_robot',box('ar_robot',n),{r:n==='ready'?14:9}));
M.track(t=>{
  if(!WB.on(t>=B(51.8)&&t<K_ALERT+0.35))return;
  const c=camAt([[B(51.8),MX(420),382,1.6,960,620],[B(52.6),MX(520),382,1.5,960,640],[B(54.1),MX(844),560,1.32,960,640],[B(56),MX(844),560,1.38,960,640]],t);
  const tr=mix(zin(t,K_RPAGE-0.1,0.7),whipOut(t,K_ALERT));
  WB.place(c[0],c[1],c[2]*tr[0],c[3]+tr[1],c[4],tr[2]);
  RR.forEach((p,i)=>{const a=i===0?B(52.6):B(53.2+0.25*(i-1));lift(p,dec(t,a,a+0.45)*(1-io(t,B(55.2),B(55.8))),{c:'60,190,130',s:i?0.05:0.035});});
});

/* ================= k56-68 watch and prove: field alerts, baselines, a report's share link ================= */
const WA=Win(['ar_alerts']);
const AL=['a1','a2','a3'].map(n=>WA.part('ar_alerts',box('ar_alerts',n)));
M.track(t=>{
  if(!WA.on(t>=K_ALERT-0.3&&t<K_BASE+0.3))return;
  const c=camAt([[K_ALERT,MX(844),420,1.45,960,650],[K_BASE,MX(844),425,1.58,960,650]],t);
  const tr=mix(whipIn(t,K_ALERT),whipOut(t,K_BASE));
  WA.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
  AL.forEach((p,i)=>{const a=B(56.75+0.5*i);lift(p,dec(t,a,a+0.45)*(1-io(t,B(59.2),B(59.8))),{c:i===0?'255,165,70':'150,92,240',s:0.02});});
});
const WS=Win(['ar_baselines']);
const BR=WS.part('ar_baselines',box('ar_baselines','row1'),{r:8});
M.track(t=>{
  if(!WS.on(t>=K_BASE-0.3&&t<K_REP+0.3))return;
  const c=camAt([[K_BASE,MX(690),363,1.85,960,650],[K_REP,MX(1000),363,1.85,960,650]],t);
  const tr=mix(whipIn(t,K_BASE),whipOut(t,K_REP));
  WS.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
  lift(BR,dec(t,B(60.9),B(60.9)+0.5)*(1-io(t,B(63.1),B(63.7))),{s:0.015});
});
const WP=Win(['ar_report_dialog','ar_report_shared']);
const DOCS=WP.part('ar_report_dialog',box('ar_report_dialog','docs'),{r:12}), SURL=WP.part('ar_report_shared',box('ar_report_shared','url'),{pad:6,r:12});
M.track(t=>{
  if(!WP.on(t>=K_REP-0.3&&t<K_CLEAR))return;
  const sh=t>=B(66.15);WP.set(sh?'ar_report_shared':'ar_report_dialog');show(DOCS.e,!sh);show(SURL.e,sh);
  const c=camAt([[K_REP,720,430,1.4,960,650],[B(65.9),720,520,1.42,960,640],[B(66.4),720,430,1.5,960,640],[K_CLEAR,720,430,1.58,960,640]],t);
  const tr=whipIn(t,K_REP);
  WP.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
  lift(DOCS,dec(t,B(64.6),B(64.6)+0.45)*(1-io(t,B(65.3),B(65.8))),{s:0.02});
  lift(SURL,dec(t,B(66.6),B(66.6)+0.45)*(1-io(t,B(67.5),B(68))),{s:0.03});
});

/* ================= k90-96 "One clear view." on the app's light colour, in the music's stop ================= */
const LIGHT=el('div','rb-light',null,SCN);
const CLEAR=el('div','rb-clear',null,SCN);CLEAR.style.top='378px';
const CAR0=el('div','ar',null,CLEAR), CW=words(CAR0,'عرض واحد واضح.'), CAR=el('div','en','One clear view.',CLEAR);
M.track(t=>{
  const on=t>=K_CLEAR&&t<K_AR;show(LIGHT,on);show(CLEAR,on);if(!on)return;
  CW.forEach((s,i)=>{const a=K_CLEAR+0.06+i*0.16, p=dec(t,a,a+0.45);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*14)}px)`:'none',transform:`translateY(${f1((1-p)*18)}px)`});});
  const pa=dec(t,K_CLEAR+0.45,K_CLEAR+1.0);st(CAR,{opacity:f3(pa),filter:pa<1?`blur(${f2((1-pa)*10)}px)`:'none',transform:`translateY(${f1((1-pa)*12)}px)`});
  st(CLEAR,{transform:`scale(${f3(1+0.035*P(t,K_CLEAR,K_AR))})`,transformOrigin:'960px 520px'});
});

/* ================= k96-103 the music returns: the Arabic overview switches to English; then the camera pulls back to all of it ================= */
const WAR=Win(['ar_dash','dash']);
M.track(t=>{
  if(!WAR.on(t>=K_AR&&t<K_END))return;
  const v=dec(t,T(97.7),T(97.7)+0.32);WAR.set(v<0.5?'ar_dash':'dash',v>0&&v<1?(v<0.5?'dash':'ar_dash'):undefined);
  WAR.imgs.dash.style.opacity=f3(v<0.5?v*2:1);WAR.imgs.ar_dash.style.opacity=f3(v<0.5?1:2-v*2);
  const c=camAt([[K_AR,MX(600),230,1.38,960,650],[T(97.5),MX(640),230,1.4,960,650],[T(99.6),MX(930),230,1.42,960,650],[K_FIN,MX(960),280,1.32,960,640],
    [T(109.5),720,590,0.62,960,560],[K_END,720,590,0.6,960,560]],t);
  const tr=zin(t,K_AR,0.45);
  WAR.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
});

/* ================= the end: light rays, ROBOTAT | مساعد المزارع (Farmers Assistant), the app's line, the URL ================= */
const END=el('div',null,null,SCN);st(END,{position:'absolute',inset:'0'});
const LK2=Lockup(END,440,'<span class="m">مساعد <span class="rb-g">المزارع</span></span><span class="sub">Farmers Assistant</span>',72,64,true);
const TAGL=el('div','rb-big rb-tagl',null,END);TAGL.style.top='584px';
TAGL.innerHTML='<div class="ar">اجعل كل هكتار <span class="rb-g">ذا قيمة.</span></div><div class="en">Make every hectare <span class="rb-g">count.</span></div>';
const URLE=el('div','rb-url','nasl-tech.com',END);URLE.style.top='842px';
M.track(t=>{
  if(!show(END,t>=K_END))return;
  const L=LK2.layout();
  st(LK2.word.s,{position:'absolute',left:f1(L.wx)+'px',top:f1(L.wy)+'px',width:f1(LK2.WW)+'px',height:f1(LK2.WH)+'px',overflow:'visible'});
  LK2.word.paths.forEach((p,i)=>{const a=K_END+0.02+i*0.04,u=dec(t,a,a+0.45);p.setAttribute('transform',`translate(${f2(60*(1-u))} 0)`);p.style.opacity=f3(u);});
  const dv=dec(t,K_END+0.3,K_END+0.75);st(LK2.dv,{left:f1(L.dx)+'px',top:f1(L.dy)+'px',height:f1(L.dh)+'px',transform:`scaleY(${f3(dv)})`,opacity:f3(dv)});
  slideIn(LK2.erp,dec(t,K_END+0.4,K_END+0.95),24,10);st(LK2.erp,{left:f1(L.ex)+'px',top:f1(L.ey)+'px'});
  const tp=dec(t,K_END+0.75,K_END+1.4);st(TAGL,{opacity:f3(tp),filter:tp<1?`blur(${f2((1-tp)*8)}px)`:'none',transform:`translateY(${f1((1-tp)*12)}px)`});
  const up=dec(t,K_END+1.2,K_END+1.8);st(URLE,{opacity:f3(up)});
  st(END,{transform:`scale(${f3(1+0.02*P(t,K_END,M.DUR))})`,transformOrigin:'960px 520px'});
});

/* ---------------- the cursor: it moves between the parts it presses; a press dips it and rings the spot ---------------- */
const CUR=el('div','rb-cur','<svg viewBox="0 0 28 40" width="30" height="43"><path d="M2 2 L2 30 L9.5 24 L14 36 L19 34 L14.5 22 L24 22 Z" fill="#fff" stroke="#1a1426" stroke-width="2.2" stroke-linejoin="round"/></svg>',CURL);
const RIP=el('div','rb-rip',null,CURL);
const CT=[   // [window, from, to, path [[t, page x, page y], ...], presses]
  [WL,B(17.2),B(19.6),[[B(17.2),MX(1320),820],[B(18.7),...mid(box('ar_login_filled','signin'))]],[B(19)]],
  [WD,B(26.4),B(27.85),[[B(26.4),MX(1010),680],[B(27.2),...mid(box('ar_dash','newrun'))]],[B(27.5)]],
  [WF,B(28.3),B(33.75),[[B(28.3),MX(1120),620],[B(28.8),MX(905),294],[B(29.45),MX(930),310],[B(29.8),MX(905),372],[B(30.45),MX(930),390],[B(30.8),MX(905),450],
    [B(31.6),MX(980),540],[B(32.4),...mid(box('ar_new_3','create'))]],[B(29),B(30),B(31),B(33)]],
  [WR,B(36.9),B(38.7),[[B(36.9),MX(1120),690],[B(37.75),...mid(box('ar_run','checklist'))]],[B(38)]],
  [WP,B(64.8),B(66.6),[[B(64.8),MX(980),760],[B(65.75),...mid(box('ar_report_dialog','share'))]],[B(66)]],
  [WAR,K_AR+0.05,T(98.4),[[K_AR+0.05,MX(1030),330],[T(97.15),...mid(box('ar_dash','lang'))]],[T(97.5)]],
];
function along(path,t){
  if(t<=path[0][0])return path[0].slice(1);
  for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1];if(t<=b[0]){const u=ez.ioC(P(t,a[0],b[0]));return [lerp(a[1],b[1],u),lerp(a[2],b[2],u)];}}
  return path[path.length-1].slice(1);
}
M.track(t=>{
  const c=CT.find(c=>t>=c[1]&&t<c[2]);
  if(!show(CUR,!!c)){show(RIP,false);return;}
  const [win,a,b,path,clicks]=c, [px,py]=along(path,t), [sx,sy]=win.S(px,py);
  let press=0;for(const k of clicks)press=Math.max(press,1-Math.min(1,Math.abs(t-k)/0.11));
  const s=clamp(Math.sqrt(win.z),1,1.3)*(1-0.13*press);
  st(CUR,{opacity:f3(dec(t,a,a+0.25)*(1-P(t,b-0.2,b))),transform:`translate(${f1(sx-3)}px,${f1(sy-3)}px) scale(${f3(s)})`});
  const k=clicks.filter(k=>t>=k&&t<k+0.6).pop();
  if(show(RIP,k!==undefined)){const u=P(t,k,k+0.6);st(RIP,{opacity:f3((1-u)*0.9),transform:`translate(${f1(sx)}px,${f1(sy)}px) scale(${f3(0.3+1.1*ez.outC(u))})`});}
});

/* ---------------- captions ---------------- */
cap(B(20.6),B(26.6),'كل موقع وعملية وروبوت… في عرض واحد.','Every site, run and robot. One view.');
cap(B(28.6),B(33.5),'خطّط كل عملية.','Plan every run.');
cap(B(34.5),B(37.6),'كل عملية… بالأرقام.','Every run, measured.');
cap(B(38.4),B(43.5),'13 بنداً قبل التشغيل وبعده.','13 checks, before and after.');
cap(B(44.6),B(51.3),'كل روبوت يُفحص قبل أن يعمل.','Every robot checked before it runs.');
cap(B(52.6),B(55.6),'جاهز للإرسال.','Ready for dispatch.');
cap(TA(74.3),TA(78.2),'تنبيهات الطقس لكل موقع.','Weather alerts for every site.');
cap(TA(79.5),TA(83.2),'الروبوت مقابل الطريقة التقليدية، جنباً إلى جنب.','Robot vs traditional, side by side.');
cap(TA(84.5),TA(89.4),'تقارير جاهزة للمشاركة.','Reports, ready to share.');
cap(T(96.4),T(102.6),'بالعربية والإنجليزية.','In Arabic and English.');

/* ---------------- flashes and the final fade ---------------- */
const FL=el('div','rb-flash',null,TOP), BK=el('div','rb-black',null,TOP);
M.track(t=>{
  let a=0;for(const k of [K_GATES,K_CLEAR])a=Math.max(a,t<k?ez.inC(P(t,k-0.16,k)):1-ez.outC(P(t,k,k+0.5)));
  FL.style.opacity=f3(a*0.92);show(FL,a>0.003);
  const b=Math.max(1-P(t,0,0.25),io(t,M.DUR-0.7,M.DUR-0.05));BK.style.opacity=f3(b);show(BK,b>0.003);
});
M.start();

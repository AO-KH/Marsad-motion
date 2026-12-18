/* Robotat ERP — introduction film (films/robotat-erp-intro), 54.5 s, 16:9.
   The client's brief (2026-12-18): "this is new system it is ERP for my robot system and i want to make introduction
   motion graph", with the ROBOTAT front end (ROBOTAT-FRONTEND-main.zip), its feature report (FRONTEND_FEATURES.pdf)
   and a launch video "for inspiration" (a 54 s software launch: scattered tools pulled into one, the logo with a
   montage, the real UI in close-ups with a cursor, an abstract "gates" visual with counters, result cards, a bright
   "Live now." and the logo with light rays). This film follows that structure in Robotat's own look.
   Music: "Robotat ERP — One Clear View" (fit/robotat-erp-theme.mp3), an original track written to these cuts by
   tools/make_robotat_theme.py, 88 BPM: B(k) = k x 0.6818 s. The build under the hook, the drop and its impact on k12
   for the logo, the groove for the product (it lifts on the gates' flash, k44), a breakdown under "One clear view."
   (k72) and the last hit on k76 for the end card. (The first cut used SoundSurfer's "Product Video".)
     k0-12   hook      the field's records scattered in depth (a run log, a paper checklist, chats, weather, a sticky
                       note, a photo, an email, a calendar), pulled into the centre where the mark assembles
     k12-14  drop      the mark ignites, ROBOTAT | ERP, "Operations workspace"
     k14-16  robot     the Max T100 (the company profile's render)
     k16-20  sign in   the app's sign-in ("Make every hectare count."), the cursor signs in
     k20-28  overview  "Good morning, Omer.", the four counters lift, the operations pulse grows
     k28-34  plan      Create a new run: site, plot, task, Save
     k34-44  run       the run's four KPIs lift; the Checklist tab: 13 items turn Pass
     k44-52  gates     the four readiness checks as gates; six robots pass through, one stops (needs attention)
     k52-56  robot     MAX-T 01: Ready, its four readiness checks
     k56-68  watch     field alerts, baselines (robot vs traditional), a report's share link
     k68-72  arabic    the overview switches to Arabic
     k72-76  "One clear view." on the app's light colour
     k76-80  end       the mark with light rays, ROBOTAT | ERP, "Make every hectare count.", nasl-tech.com
   Truth: every app screen is the client's front end with sample data (app/mock.js; labelled "Sample data"); its labels
   and lines are the app's own ("Make every hectare count.", "one clear view", "Operations workspace", "Ready for
   dispatch", the 13 checklist items). The hook's records are drawn here (generic, no brands). The robot is the
   company profile's render. No specs or results are claimed beyond what the sample screens show. */
const B=M.B, ez=M.ez, P=M.P, st=M.st, lerp=M.lerp, clamp=M.clamp, FQ=M.FQ, el=M.el;
const f1=x=>(+x).toFixed(1), f2=x=>(+x).toFixed(2), f3=x=>(+x).toFixed(3);
const dec=(t,a,b)=>ez.dec(P(t,a,b)), io=(t,a,b)=>ez.ioC(P(t,a,b)), inC=(t,a,b)=>ez.inC(P(t,a,b));
const show=(e,v)=>{e.style.display=v?'':'none';return v;};
const DIR='films/robotat-erp-intro/', SH=window.RB_SHOTS.states;
const box=(k,n)=>SH[k].boxes[n], mid=b=>[b.x+b.w/2,b.y+b.h/2];

const K_PULL=B(8.5), K_MARK=B(9.5), K_DROP=B(12), K_ROBOT=B(14), K_LOGIN=B(16), K_DASH=B(20), K_PLAN=B(28), K_RUN=B(34),
  K_CHECK=B(38), K_GATES=B(44), K_RPAGE=B(52), K_ALERT=B(56), K_BASE=B(60), K_REP=B(64), K_AR=B(68), K_CLEAR=B(72), K_END=B(76);
window.CUTS=[K_ROBOT,K_GATES,K_CLEAR,K_END];   // hard cuts (under a flash or on a hit): motion blur never mixes two shots

const BGL=M.layer('under'), SCN=M.layer('under'), CURL=M.layer('over'), TXT=M.layer('over'), TOP=M.layer('over');

/* ---------------- the stage: Robotat's purple-black, its two glows, the dotted wave, fine dust ---------------- */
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
  const gates=t>=K_GATES&&t<K_RPAGE-0.3;
  haze(260+90*Math.sin(t*0.13),-60+40*Math.sin(t*0.09),1250,'124,63,212',gates?0.18:0.42);
  haze(1680-70*Math.sin(t*0.11),1160,1100,'226,86,200',gates?0.08:0.2);
  if(t>=K_DROP-0.1&&t<K_ROBOT){haze(960,520,700,'150,70,235',0.5*dec(t,K_DROP-0.05,K_DROP+0.2)*(1-0.6*dec(t,K_DROP+0.3,K_DROP+1.4)));
    rays(960,520,dec(t,K_DROP-0.02,K_DROP+0.12)*(1-dec(t,K_DROP+0.2,K_DROP+1.6)),t);}
  if(t>=K_END){haze(960,470,760,'150,70,235',0.42*dec(t,K_END,K_END+0.3)*(1-0.5*dec(t,K_END+0.4,K_END+2)));
    rays(960,470,dec(t,K_END-0.02,K_END+0.12)*(1-0.75*dec(t,K_END+0.3,K_END+2.2)),t,64,1050);}
  for(const d of DUST){const x=((d.x+d.vx*t)%1940+1940)%1940-10,y=((d.y+d.vy*t)%1100+1100)%1100-10,tw=0.5+0.5*Math.sin(t*d.f*2+d.ph);
    g.fillStyle=`rgba(225,205,255,${f3(0.45*tw)})`;g.fillRect(x,y,d.s,d.s);}
  st(wave,{opacity:f3((gates?0.3:0.75)*(t>=K_CLEAR&&t<K_END?0:1)),transform:`scale(${f3(1+0.03*Math.sin(t*0.12))}) rotate(${f2(1.5*Math.sin(t*0.07))}deg)`});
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
// the right, out to the left); each returns [z multiplier, x offset, opacity]
const zin=(t,a,d=0.6)=>{const u=dec(t,a,a+d);return [1+0.45*(1-u),0,ez.dec(P(t,a,a+d*0.7))];};
const zout=(t,a,d=0.7)=>{const u=P(t,a,a+d);return [1+1.5*ez.inC(u),0,1-ez.inC(P(u,0.25,1))];};
const whipIn=(t,a)=>[1,1700*(1-ez.outC(P(t,a-0.28,a+0.22))),1];
const whipOut=(t,b)=>[1,-1700*ez.inC(P(t,b-0.22,b+0.28)),1];
const mix=(...xs)=>xs.reduce((a,x)=>[a[0]*x[0],a[1]+x[1],a[2]*x[2]],[1,0,1]);

/* ---------------- type ---------------- */
const CAPS=[];
function words(parent,text,cls='w'){return text.split(' ').map((w,i,a)=>el('span',cls,w+(i<a.length-1?' ':''),parent));}
function cap(at,out,en,ar){                              // a caption: top centre, English blurs in word by word, the Arabic under it
  const e=el('div','rb-cap',null,TXT), enE=el('div','en',null,e), ws=words(enE,en), arE=el('div','ar',ar,e);
  CAPS.push([at,out]);
  M.track(t=>{
    if(!show(e,t>=at-0.01&&t<out+0.45))return;
    const x=P(t,out,out+0.45);e.style.opacity=f3(1-ez.inC(x));e.style.filter=x>0?`blur(${f2(7*x)}px)`:'none';
    ws.forEach((s,i)=>{const p=dec(t,at+i*0.055,at+i*0.055+0.5);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*10)}px)`:'none',transform:`translateY(${f1((1-p)*14)}px)`});});
    const pa=dec(t,at+0.22,at+0.8);st(arE,{opacity:f3(pa),filter:pa<1?`blur(${f2((1-pa)*8)}px)`:'none',transform:`translateY(${f1((1-pa)*10)}px)`});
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
const SAMPLE=el('div','rb-sample','Sample data&nbsp;&nbsp;·&nbsp;&nbsp;<span class="ar">بيانات تجريبية</span>',TXT);
M.track(t=>{const a=Math.max(dec(t,K_LOGIN+0.3,K_LOGIN+0.9)*(1-P(t,K_GATES-0.3,K_GATES)),dec(t,K_RPAGE+0.3,K_RPAGE+0.9)*(1-P(t,K_CLEAR-0.3,K_CLEAR)));
  SAMPLE.style.opacity=f3(a);show(SAMPLE,a>0.001);});

/* ================= k0-12 the hook: the field's records, scattered in depth, pulled into the centre ================= */
const HK=el('div',null,null,SCN);st(HK,{position:'absolute',inset:'0'});
const row=(...c)=>'<tr>'+c.map(x=>x==='?'?'<td class="q">?</td>':`<td>${x}</td>`).join('')+'</tr>';
const FR=[
  {cls:'fr-sheet',x:350,y:300,s:0.95,d:0.1,r:-3,k:0,html:`<div class="hd">Run log — December.xlsx</div><table><tr><th>Date</th><th>Site</th><th>Robot</th><th>Hours</th><th>ha</th></tr>`+
    row('14/12','WC6Q','MAX-T 01','3.7','0.5')+row('15/12','WC7C','MAX-T 04','?','1.8')+row('16/12','V9W6','MAX-T 02','4.1','?')+row('16/12','QHP8','?','4.0','0.6')+'</table>'},
  {cls:'fr-chat',x:1560,y:330,s:0.95,d:0.15,r:2,k:0.5,html:`<div class="h">Field team · 3</div><div class="m in">الروبوت 3 مشحون؟<span class="tm">07:12</span></div>`+
    `<div class="m in">أي قطعة اليوم؟<span class="tm">07:14</span></div><div class="m out">أرسلوا ورقة السلامة اليومية<span class="tm">07:20</span></div>`},
  {cls:'fr-paper',x:430,y:800,s:0.9,d:0.3,r:-6,k:1,html:`<div class="t">Pre-start checklist</div>`+
    ['Battery secured','Tracks inspected','Work area clear','E-Stop tested','Run documented'].map((x,i)=>`<div class="i"><span class="b${i===3?'':' x'}"></span>${x}</div>`).join('')},
  {cls:'fr-weather',x:1530,y:800,s:0.9,d:0.25,r:4,k:1.5,html:`<div class="c">Al-Qassim · Saturday</div><div class="v">1.6°C</div><div class="r">Frost at dawn<br>Wind 36 km/h</div>`},
  {cls:'fr-photo',x:1170,y:180,s:0.78,d:0.6,r:5,k:2,html:`<img src="${DIR}assets/max-t100-red.jpg"><div class="c">MAX-T 02 · Block 3</div>`},
  {cls:'fr-mail',x:700,y:165,s:0.74,d:0.7,r:-2,k:2.5,html:`<div class="h">Draft</div><div class="s">HSE report — week 50</div><div class="l"></div><div class="l" style="width:70%"></div><div class="l" style="width:84%"></div><div style="height:8px"></div>`},
  {cls:'fr-sticky',x:960,y:895,s:0.86,d:0.45,r:4,k:3,html:`Battery calibration?<br>Ask Faisal`},
  {cls:'fr-cal',x:130,y:560,s:0.8,d:0.55,r:-4,k:3.5,html:`<div class="h">DEC</div><div class="g">`+Array.from({length:21},(_,i)=>`<span${[3,9,16].includes(i)?' class="o"':''}>${i+8}</span>`).join('')+'</div>'},
].map((f,i)=>({...f,i,el:el('div','fr '+f.cls,f.html,HK)}));
// the pull, nearest first, an eighth apart
FR.slice().sort((a,b)=>Math.hypot(a.x-960,a.y-520)-Math.hypot(b.x-960,b.y-520)).forEach((f,n)=>{f.tp=K_PULL+n*B(0.125);});
let FSZ=null;
M.track(t=>{
  if(!show(HK,t<K_MARK+B(2)))return;
  if(!FSZ)FSZ=FR.map(f=>[f.el.offsetWidth,f.el.offsetHeight]);
  const push=1+0.06*io(t,0,K_PULL);
  for(const f of FR){
    const t0=B(f.k), on=t>=t0-0.02&&t<f.tp+0.62;if(!show(f.el,on))continue;
    const [w,h]=FSZ[f.i], p=dec(t,t0,t0+0.85);
    let x=f.x+14*Math.sin(2*Math.PI*t/9+f.i*1.7), y=f.y+10*Math.cos(2*Math.PI*t/11+f.i*1.3)+(1-p)*22;
    x=960+(x-960)*push;y=540+(y-540)*push;
    let s=f.s*(0.94+0.06*p)*push, o=p, bl=(1-p)*12+f.d*3.2, rot=f.r+1.2*Math.sin(t*0.4+f.i);
    const u=P(t,f.tp,f.tp+0.62);
    if(u>0){const e=ez.inC(u), dx=960-x, dy=520-y, dd=Math.hypot(dx,dy)||1, sw=120*Math.sin(Math.PI*u);
      x=lerp(x,960,e)-dy/dd*sw;y=lerp(y,520,e)+dx/dd*sw;s=lerp(s,0.1,e);o*=1-P(u,0.65,1);bl+=7*u;rot*=1-e;}
    st(f.el,{opacity:f3(o),filter:bl>0.3?`blur(${f2(bl)}px)`:'none',transform:`translate(${f1(x-w/2)}px,${f1(y-h/2)}px) rotate(${f2(rot)}deg) scale(${f3(s)})`});
  }
});
big(B(0.5),B(4.15),'Your robots work in the field.','روبوتاتك تعمل في الميدان.',430);
big(B(4.5),B(8.3),'Their records live everywhere.','وسجلاتها مبعثرة في كل مكان.',430);

/* ================= k9.5-14 the mark assembles; on the drop it ignites: ROBOTAT | ERP ================= */
const SVGNS='http://www.w3.org/2000/svg';let GID=0;
function makeMark(parent){                               // the mark's three frames, each its own path (gradient fill), with a glow copy under it
  const wrap=el('div',null,null,parent);st(wrap,{position:'absolute',left:'0',top:'0'});
  const mk=()=>{const s=document.createElementNS(SVGNS,'svg'), id='rbgrad'+(++GID);s.setAttribute('viewBox','0 0 47.952 57.653');s.setAttribute('class','rb-mark');
    s.innerHTML=`<defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7930D6"/><stop offset="1" stop-color="#E256C8"/></linearGradient></defs>`+
      window.RB_MARK.map(d=>`<path d="${d}" fill="url(#${id})" fill-rule="evenodd"/>`).join('');
    wrap.appendChild(s);return s;};
  const gl=mk(), m=mk();
  return {wrap,gl,m,paths:[...m.querySelectorAll('path')],gpaths:[...gl.querySelectorAll('path')]};
}
function makeWord(parent){
  const s=document.createElementNS(SVGNS,'svg');s.setAttribute('viewBox','0 0 631.806 61.946');s.setAttribute('class','rb-word');
  s.innerHTML=window.RB_WORD.map(d=>`<path d="${d}" fill="#FFFFFF" fill-rule="evenodd"/>`).join('');parent.appendChild(s);
  return {s,paths:[...s.querySelectorAll('path')]};
}
// the lockup: [mark] ROBOTAT | ERP, centred on (960, cy); mark 150 px tall, wordmark 66 px
function Lockup(parent,cy){
  const g0=el('div',null,null,parent);st(g0,{position:'absolute',inset:'0'});
  const mark=makeMark(g0), word=makeWord(g0), dv=el('div','rb-div',null,g0), erp=el('div','rb-erp rb-g','ERP',g0);
  const MH=150, MW=MH*47.952/57.653, WH=66, WW=WH*631.806/61.946, GAP=44;
  let EW=null;
  return {g0,mark,word,dv,erp,MH,MW,WH,WW,
    layout(){if(EW===null)EW=erp.offsetWidth||210;const total=MW+GAP+WW+GAP+3+GAP+EW, x0=960-total/2;
      return {mx:x0,my:cy-MH/2,wx:x0+MW+GAP,wy:cy-WH/2,dx:x0+MW+GAP+WW+GAP,ex:x0+MW+GAP+WW+GAP+3+GAP,ey:cy-48};}};
}
const DROP=el('div',null,null,SCN);st(DROP,{position:'absolute',inset:'0'});
const LK1=Lockup(DROP,500);
const SUB1=el('div','rb-sub','Operations workspace&nbsp;&nbsp;·&nbsp;&nbsp;<span class="ar">مساحة عمل تشغيلية</span>',DROP);SUB1.style.top='632px';
const FROM=[[-230,120,-8],[230,-120,8],[0,-170,0]], FT=[[9.75,10.75],[10,11],[10.5,11.25]];   // each frame's start offset (px, rotation) and its flight (beats)
M.track(t=>{
  if(!show(DROP,t>=K_MARK&&t<K_ROBOT))return;
  const L=LK1.layout(), ig=dec(t,K_DROP,K_DROP+0.75);
  // the mark: 300 px tall in the centre while it assembles; on the drop it settles into the lockup at 150 px
  const H0=300, W0=H0*47.952/57.653, h=lerp(H0,LK1.MH,ig), w=h*47.952/57.653;
  const x=lerp(960-W0/2,L.mx,ig), y=lerp(520-H0/2,L.my,ig);
  for(const s of [LK1.mark.m,LK1.mark.gl])st(s,{position:'absolute',left:f1(x)+'px',top:f1(y)+'px',width:f1(w)+'px',height:f1(h)+'px',overflow:'visible'});
  LK1.mark.paths.forEach((p,i)=>{const u=dec(t,B(FT[i][0]),B(FT[i][1])), [dx,dy,rz]=FROM[i], k=57.653/H0;
    const tr=`translate(${f2(dx*(1-u)*k)} ${f2(dy*(1-u)*k)}) rotate(${f2(rz*(1-u))} 24 29)`;
    p.setAttribute('transform',tr);p.style.opacity=f3(P(t,B(FT[i][0]),B(FT[i][0])+0.3));LK1.mark.gpaths[i].setAttribute('transform',tr);});
  // the glow: gathers as the frames land, blooms on the drop, settles
  const gl=t<K_DROP?0.35*dec(t,B(10.5),B(11.5)):0.35+0.65*dec(t,K_DROP,K_DROP+0.12)*(1-0.6*dec(t,K_DROP+0.25,K_DROP+1.4));
  st(LK1.mark.gl,{opacity:f3(gl),filter:`blur(${f1(18+12*gl)}px)`});
  st(LK1.mark.m,{filter:t<K_DROP?`saturate(${f2(0.7+0.3*P(t,B(10.5),K_DROP))}) brightness(${f2(0.85+0.15*P(t,B(10.5),K_DROP))})`:'none'});
  // the wordmark's letters slide in after the mark, the divider grows, ERP blurs in
  st(LK1.word.s,{position:'absolute',left:f1(L.wx)+'px',top:f1(L.wy)+'px',width:f1(LK1.WW)+'px',height:f1(LK1.WH)+'px',overflow:'visible'});
  LK1.word.paths.forEach((p,i)=>{const a=K_DROP+0.12+i*0.045, u=dec(t,a,a+0.55);p.setAttribute('transform',`translate(${f2(70*(1-u))} 0)`);p.style.opacity=f3(u);});
  const dv=dec(t,K_DROP+0.5,K_DROP+0.95);st(LK1.dv,{left:f1(L.dx)+'px',top:f1(500-46)+'px',height:'92px',transform:`scaleY(${f3(dv)})`,opacity:f3(dv)});
  const ep=dec(t,K_DROP+0.6,K_DROP+1.2);st(LK1.erp,{left:f1(L.ex)+'px',top:f1(L.ey)+'px',opacity:f3(ep),filter:ep<1?`blur(${f2((1-ep)*10)}px)`:'none',transform:`translateX(${f1((1-ep)*24)}px)`});
  const sp=dec(t,K_DROP+0.85,K_DROP+1.45);st(SUB1,{opacity:f3(sp),filter:sp<1?`blur(${f2((1-sp)*8)}px)`:'none',transform:`translateY(${f1((1-sp)*10)}px)`});
  st(DROP,{transform:`scale(${f3(1+0.025*P(t,K_DROP,K_ROBOT))})`,transformOrigin:'960px 500px'});
});

/* ================= k14-16 the Max T100 (the profile's render), then a whip into the app ================= */
const RBT=el('div','rb-robot',null,SCN);RBT.style.backgroundImage=`url(${DIR}assets/max-t100-lab.jpg)`;
const SWP=el('div','rb-sweep',null,RBT);
const TAG=el('div','rb-tag','MAX T100',SCN);TAG.style.top='968px';
M.track(t=>{
  const on=t>=K_ROBOT&&t<K_LOGIN+0.3;show(RBT,on);show(TAG,on);if(!on)return;
  const out=-1700*ez.inC(P(t,K_LOGIN-0.22,K_LOGIN+0.28)), s=1+0.07*P(t,K_ROBOT,K_LOGIN);
  st(RBT,{transform:`translate(${f1(310+out)}px,-22px) scale(${f3(s)})`,opacity:f3(dec(t,K_ROBOT,K_ROBOT+0.25))});
  const u=io(t,K_ROBOT+0.25,K_ROBOT+1.15);
  SWP.style.background=`linear-gradient(105deg,rgba(255,255,255,0) ${f1(u*140-40)}%,rgba(230,200,255,.22) ${f1(u*140-25)}%,rgba(255,255,255,0) ${f1(u*140-10)}%)`;
  st(TAG,{opacity:f3(dec(t,K_ROBOT+0.2,K_ROBOT+0.7)),transform:`translateX(${f1(out)}px)`});
});

/* ================= k16-20 sign in ================= */
const WL=Win(['login_filled']);
M.track(t=>{
  if(!WL.on(t>=K_LOGIN-0.3&&t<K_DASH+0.4))return;
  const c=camAt([[K_LOGIN,720,450,1.08,960,590],[B(18.9),1094,520,1.36,1040,600]],t);
  const tr=mix(whipIn(t,K_LOGIN),zout(t,B(19.3),0.72));
  WL.place(c[0],c[1],c[2]*tr[0],c[3]+tr[1],c[4],tr[2]);
});

/* ================= k20-28 the operations overview ================= */
const WD=Win(['dash']);
const DK=['k1','k2','k3','k4'].map(n=>WD.part('dash',box('dash',n)));
const DCOV=WD.part(null,{x:305,y:503,w:600,h:224.5},{cover:true,r:0});   // over the pulse's bars until they grow
M.track(t=>{
  if(!WD.on(t>=B(19.3)&&t<K_PLAN+0.45))return;
  const c=camAt([[B(19.3),560,235,1.5,960,610],[B(20.6),560,235,1.42,960,600],[B(22.5),844,331,1.2,960,640],[B(24.5),606,617,1.3,960,650],
    [B(26.25),720,470,1.0,960,640],[B(27.4),1150,250,1.28,960,600]],t);
  const tr=mix(zin(t,B(19.45),0.65),zout(t,B(27.7),0.72));
  WD.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
  DK.forEach((p,i)=>{const a=B(21.5+0.25*i);lift(p,dec(t,a,a+0.45)*(1-io(t,B(23.5),B(24.1))));});
  const gr=io(t,B(23.75),B(25));st(DCOV.e,{display:gr>=1?'none':'',height:f1(224.5*(1-gr)*WD.z)+'px'});
});

/* ================= k28-34 plan a run: site, plot, task, Save ================= */
const WF=Win(['new_0','new_1','new_2','new_3']);
M.track(t=>{
  if(!WF.on(t>=B(27.7)&&t<K_RUN+0.45))return;
  WF.set(t<B(29)?'new_0':t<B(30)?'new_1':t<B(31)?'new_2':'new_3');
  const c=camAt([[B(27.7),844,410,1.55,960,620],[B(28.8),844,410,1.5,960,620],[B(31.4),844,450,1.45,960,640],[B(32.5),930,880,1.35,960,640],[B(33.4),1000,950,1.45,960,640]],t);
  const tr=mix(zin(t,B(27.9),0.65),zout(t,B(33.6),0.72));
  WF.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
});

/* ================= k34-44 the run: its KPIs, then the checklist's 13 items turn Pass ================= */
const WR=Win(['run','check_0']);
const RK=['k1','k2','k3','k4'].map(n=>WR.part('run',box('run',n)));
const CODES=['PRE_01','PRE_02','PRE_03','PRE_04','PRE_05','PRE_06','PRE_07','POST_01','POST_02','POST_03','POST_04','POST_05','POST_06'];
const CK=CODES.map(c=>WR.part('check_13',box('check_0',c),{r:10}));
const CNT=WR.part('check_13',box('check_0','count'),{pad:3,r:2});
M.track(t=>{
  if(!WR.on(t>=B(33.6)&&t<K_GATES))return;
  const chk=t>=K_CHECK;WR.set(chk?'check_0':'run');
  RK.forEach(p=>show(p.e,!chk));CK.forEach(p=>show(p.e,chk));show(CNT.e,chk);
  const c=camAt([[B(33.6),560,190,1.6,860,600],[B(34.5),560,190,1.55,860,600],[B(35.6),844,389,1.22,960,650],[B(37.3),846,470,1.3,960,640],
    [B(38.6),844,720,1.32,960,640],[B(43.6),844,1420,1.32,960,640]],t);
  const tr=zin(t,B(33.8),0.65);
  WR.place(c[0],c[1],c[2]*tr[0],c[3],c[4],tr[2]);
  RK.forEach((p,i)=>{const a=B(35.75+0.25*i);lift(p,dec(t,a,a+0.45)*(1-io(t,B(37.4),B(37.95))));});
  CK.forEach((p,i)=>{const a=B(38.75+0.3*i), v=dec(t,a,a+0.2);p.e.style.opacity=f3(v);lift(p,v*(1-dec(t,a+0.25,a+0.85)),{c:'60,190,130',s:0.012});});
  CNT.e.style.opacity=f3(dec(t,B(42.7),B(42.7)+0.2));
});

/* ================= k44-52 the readiness gates: six robots, four checks; one stops ================= */
const GT=el('div',null,null,SCN);st(GT,{position:'absolute',inset:'0'});
const gc=el('canvas',null,null,GT);gc.width=1920;gc.height=1080;const G=gc.getContext('2d');
const GX=[600,880,1160,1440], GTOP=318, GBASE=842, X0=150, X1=1790;
const GL=[['Availability','التوفر'],['Equipment','المعدات'],['Battery','البطارية'],['Calibration','المعايرة']]
  .map(([en,ar],i)=>{const e=el('div','rb-gl',`<div class="en">${en}</div><div class="ar">${ar}</div>`,GT);st(e,{left:GX[i]+'px',top:'232px'});return e;});
const TOK=Array.from({length:6},(_,i)=>{const fail=i===5, a=B(45+0.5*i), y=505+i*49;
  const xStop=fail?GX[0]-26:X1, dur=B(2.4)*(xStop-X0)/(X1-X0);
  return {i,fail,a,y,xStop,dur,end:a+dur,lab:el('div','rb-tok',`MAX-T 0${i+1}`,GT)};});
const STATS=el('div','rb-stats',`<div class="rb-stat"><div class="n">0</div><div class="l">CHECKED</div><div class="la">فُحصت</div></div>`+
  `<div class="rb-stat ok"><div class="n">0</div><div class="l">READY</div><div class="la">جاهزة</div></div>`+
  `<div class="rb-stat warn"><div class="n">0</div><div class="l">NEEDS ATTENTION</div><div class="la">بحاجة إلى انتباه</div></div>`,GT);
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
  G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,1920,1080);
  // the camera: a slow push, then a dive onto the ready robots' exit
  const dv=ez.inC(P(t,B(51.6),K_RPAGE+0.45)), s=(1+0.04*P(t,K_GATES,B(51.6)))*(1+1.6*dv);
  st(GT,{transformOrigin:'0 0',transform:`translate(960px,560px) scale(${f3(s)}) translate(${f1(-lerp(960,1700,dv))}px,${f1(-lerp(560,600,dv))}px)`,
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
    const la=dec(t,k.a-0.35,k.a+0.1);st(k.lab,{opacity:f3(la*(1-dv)),left:'38px',top:f1(k.y-9)+'px',color:k.fail&&done?'#ffc46b':'#e9defa'});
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
const WB=Win(['robot']);
const RR=['ready','r1','r2','r3','r4'].map(n=>WB.part('robot',box('robot',n),{r:n==='ready'?14:9}));
M.track(t=>{
  if(!WB.on(t>=B(51.8)&&t<K_ALERT+0.35))return;
  const c=camAt([[B(51.8),420,382,1.6,960,620],[B(52.6),520,382,1.5,960,640],[B(54.1),844,560,1.32,960,640],[B(56),844,560,1.38,960,640]],t);
  const tr=mix(zin(t,K_RPAGE-0.1,0.7),whipOut(t,K_ALERT));
  WB.place(c[0],c[1],c[2]*tr[0],c[3]+tr[1],c[4],tr[2]);
  RR.forEach((p,i)=>{const a=i===0?B(52.6):B(53.2+0.25*(i-1));lift(p,dec(t,a,a+0.45)*(1-io(t,B(55.2),B(55.8))),{c:'60,190,130',s:i?0.05:0.035});});
});

/* ================= k56-68 watch and prove: field alerts, baselines, a report's share link ================= */
const WA=Win(['alerts']);
const AL=['a1','a2','a3'].map(n=>WA.part('alerts',box('alerts',n)));
M.track(t=>{
  if(!WA.on(t>=K_ALERT-0.3&&t<K_BASE+0.3))return;
  const c=camAt([[K_ALERT,844,420,1.45,960,650],[K_BASE,844,425,1.58,960,650]],t);
  const tr=mix(whipIn(t,K_ALERT),whipOut(t,K_BASE));
  WA.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
  AL.forEach((p,i)=>{const a=B(56.75+0.5*i);lift(p,dec(t,a,a+0.45)*(1-io(t,B(59.2),B(59.8))),{c:i===0?'255,165,70':'150,92,240',s:0.02});});
});
const WS=Win(['baselines']);
const BR=WS.part('baselines',box('baselines','row1'),{r:8});
M.track(t=>{
  if(!WS.on(t>=K_BASE-0.3&&t<K_REP+0.3))return;
  const c=camAt([[K_BASE,690,363,1.85,960,650],[K_REP,1000,363,1.85,960,650]],t);
  const tr=mix(whipIn(t,K_BASE),whipOut(t,K_REP));
  WS.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
  lift(BR,dec(t,B(60.9),B(60.9)+0.5)*(1-io(t,B(63.1),B(63.7))),{s:0.015});
});
const WP=Win(['report_dialog','report_shared']);
const DOCS=WP.part('report_dialog',box('report_dialog','docs'),{r:12}), SURL=WP.part('report_shared',box('report_shared','url'),{pad:6,r:12});
M.track(t=>{
  if(!WP.on(t>=K_REP-0.3&&t<K_AR+0.3))return;
  const sh=t>=B(66.15);WP.set(sh?'report_shared':'report_dialog');show(DOCS.e,!sh);show(SURL.e,sh);
  const c=camAt([[K_REP,720,430,1.4,960,650],[B(65.9),720,520,1.42,960,640],[B(66.4),720,430,1.5,960,640],[K_AR,720,430,1.58,960,640]],t);
  const tr=mix(whipIn(t,K_REP),whipOut(t,K_AR));
  WP.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
  lift(DOCS,dec(t,B(64.6),B(64.6)+0.45)*(1-io(t,B(65.3),B(65.8))),{s:0.02});
  lift(SURL,dec(t,B(66.6),B(66.6)+0.45)*(1-io(t,B(67.5),B(68))),{s:0.03});
});

/* ================= k68-72 the overview switches to Arabic ================= */
const WAR=Win(['dash','dash_ar']);
M.track(t=>{
  if(!WAR.on(t>=K_AR-0.3&&t<K_CLEAR))return;
  const v=dec(t,B(69.1),B(69.1)+0.32);WAR.set(v<0.5?'dash':'dash_ar',v>0&&v<1?(v<0.5?'dash_ar':'dash'):undefined);
  WAR.imgs.dash_ar.style.opacity=f3(v<0.5?v*2:1);WAR.imgs.dash.style.opacity=f3(v<0.5?1:2-v*2);
  const c=camAt([[K_AR,600,230,1.38,960,650],[B(69),640,230,1.4,960,650],[B(70),930,230,1.42,960,650],[K_CLEAR,960,250,1.5,960,650]],t);
  const tr=whipIn(t,K_AR);
  WAR.place(c[0],c[1],c[2],c[3]+tr[1],c[4]);
});

/* ================= k72-76 "One clear view." on the app's light colour ================= */
const LIGHT=el('div','rb-light',null,SCN);
const CLEAR=el('div','rb-clear',null,SCN);CLEAR.style.top='378px';
const CEN=el('div','en',null,CLEAR), CW=words(CEN,'One clear view.'), CAR=el('div','ar','عرض واحد واضح.',CLEAR);
M.track(t=>{
  const on=t>=K_CLEAR&&t<K_END;show(LIGHT,on);show(CLEAR,on);if(!on)return;
  CW.forEach((s,i)=>{const a=K_CLEAR+0.06+i*B(0.25), p=dec(t,a,a+0.45);st(s,{opacity:f3(p),filter:p<1?`blur(${f2((1-p)*14)}px)`:'none',transform:`translateY(${f1((1-p)*18)}px)`});});
  const pa=dec(t,K_CLEAR+B(1),K_CLEAR+B(1)+0.55);st(CAR,{opacity:f3(pa),filter:pa<1?`blur(${f2((1-pa)*10)}px)`:'none',transform:`translateY(${f1((1-pa)*12)}px)`});
  st(CLEAR,{transform:`scale(${f3(1+0.035*P(t,K_CLEAR,K_END))})`,transformOrigin:'960px 520px'});
});

/* ================= k76-80 the end: the mark with light rays, ROBOTAT | ERP, the app's line, the URL ================= */
const END=el('div',null,null,SCN);st(END,{position:'absolute',inset:'0'});
const LK2=Lockup(END,440);
const TAGL=el('div','rb-big',null,END);TAGL.style.top='586px';
TAGL.innerHTML='<div class="en" style="font-size:46px;font-weight:600">Make every hectare <span class="rb-g">count.</span></div><div class="ar" style="font-size:34px;margin-top:10px">اجعل كل هكتار <span class="rb-g">ذا قيمة.</span></div>';
const URLE=el('div','rb-url','nasl-tech.com',END);URLE.style.top='842px';
M.track(t=>{
  if(!show(END,t>=K_END))return;
  const L=LK2.layout();
  for(const s of [LK2.mark.m,LK2.mark.gl])st(s,{position:'absolute',left:f1(L.mx)+'px',top:f1(L.my)+'px',width:f1(LK2.MW)+'px',height:f1(LK2.MH)+'px',overflow:'visible'});
  const gl=0.35+0.65*dec(t,K_END,K_END+0.1)*(1-0.6*dec(t,K_END+0.25,K_END+1.6));st(LK2.mark.gl,{opacity:f3(gl),filter:`blur(${f1(18+12*gl)}px)`});
  st(LK2.mark.m,{opacity:f3(dec(t,K_END,K_END+0.2))});
  st(LK2.word.s,{position:'absolute',left:f1(L.wx)+'px',top:f1(L.wy)+'px',width:f1(LK2.WW)+'px',height:f1(LK2.WH)+'px',overflow:'visible'});
  LK2.word.paths.forEach((p,i)=>{const a=K_END+0.06+i*0.04,u=dec(t,a,a+0.5);p.setAttribute('transform',`translate(${f2(60*(1-u))} 0)`);p.style.opacity=f3(u);});
  const dv=dec(t,K_END+0.35,K_END+0.8);st(LK2.dv,{left:f1(L.dx)+'px',top:'394px',height:'92px',transform:`scaleY(${f3(dv)})`,opacity:f3(dv)});
  const ep=dec(t,K_END+0.45,K_END+1.0);st(LK2.erp,{left:f1(L.dx+47)+'px',top:f1(440-48)+'px',opacity:f3(ep),filter:ep<1?`blur(${f2((1-ep)*10)}px)`:'none'});
  const tp=dec(t,K_END+0.75,K_END+1.4);st(TAGL,{opacity:f3(tp),filter:tp<1?`blur(${f2((1-tp)*8)}px)`:'none',transform:`translateY(${f1((1-tp)*12)}px)`});
  const up=dec(t,K_END+1.2,K_END+1.8);st(URLE,{opacity:f3(up)});
  st(END,{transform:`scale(${f3(1+0.02*P(t,K_END,M.DUR))})`,transformOrigin:'960px 520px'});
});

/* ---------------- the cursor: it moves between the parts it presses; a press dips it and rings the spot ---------------- */
const CUR=el('div','rb-cur','<svg viewBox="0 0 28 40" width="30" height="43"><path d="M2 2 L2 30 L9.5 24 L14 36 L19 34 L14.5 22 L24 22 Z" fill="#fff" stroke="#1a1426" stroke-width="2.2" stroke-linejoin="round"/></svg>',CURL);
const RIP=el('div','rb-rip',null,CURL);
const CT=[   // [window, from, to, path [[t, page x, page y], ...], presses]
  [WL,B(17.2),B(19.6),[[B(17.2),1320,820],[B(18.7),1094,560]],[B(19)]],
  [WD,B(26.4),B(27.85),[[B(26.4),1010,680],[B(27.2),1343,186]],[B(27.5)]],
  [WF,B(28.3),B(33.75),[[B(28.3),1120,640],[B(28.8),905,314],[B(29.45),930,330],[B(29.8),905,392],[B(30.45),930,410],[B(30.8),905,470],[B(31.6),980,560],[B(32.4),1066,1003]],[B(29),B(30),B(31),B(33)]],
  [WR,B(36.9),B(38.7),[[B(36.9),1120,690],[B(37.75),847,527]],[B(38)]],
  [WP,B(64.8),B(66.6),[[B(64.8),980,760],[B(65.75),720,617]],[B(66)]],
  [WAR,B(68.2),B(69.6),[[B(68.2),1030,330],[B(68.85),1198,37]],[B(69)]],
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
cap(B(20.6),B(26.6),'Every site, run and robot. One view.','كل موقع وتشغيل وروبوت… في عرض واحد.');
cap(B(28.6),B(33.5),'Plan every run.','خطّط كل تشغيل.');
cap(B(34.6),B(37.7),'Every run, measured.','كل تشغيل… بالأرقام.');
cap(B(38.4),B(43.5),'13 checks, before and after.','13 بنداً قبل التشغيل وبعده.');
cap(B(44.6),B(51.3),'Every robot checked before it runs.','كل روبوت يُفحص قبل أن يعمل.');
cap(B(52.6),B(55.6),'Ready for dispatch.','جاهز للإرسال.');
cap(B(56.4),B(59.6),'Weather alerts for every site.','تنبيهات الطقس لكل موقع.');
cap(B(60.4),B(63.6),'Robot vs traditional, side by side.','الروبوت مقابل الطريقة التقليدية، جنباً إلى جنب.');
cap(B(64.4),B(67.6),'Reports, ready to share.','تقارير جاهزة للمشاركة.');
cap(B(68.4),B(71.6),'In Arabic and English.','بالعربية والإنجليزية.');

/* ---------------- flashes and the final fade ---------------- */
const FL=el('div','rb-flash',null,TOP), BK=el('div','rb-black',null,TOP);
M.track(t=>{
  let a=0;for(const k of [K_GATES,K_CLEAR])a=Math.max(a,t<k?ez.inC(P(t,k-0.16,k)):1-ez.outC(P(t,k,k+0.5)));
  FL.style.opacity=f3(a*0.92);show(FL,a>0.003);
  const b=Math.max(1-P(t,0,0.35),io(t,M.DUR-1.1,M.DUR-0.15));BK.style.opacity=f3(b);show(BK,b>0.003);
});
M.start();

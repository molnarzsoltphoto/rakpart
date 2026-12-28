/* Kilencnyilas – játékmenet és képernyők */
(function(){
'use strict';
const $=s=>document.querySelector(s),ui=$('#ui'),tv=$('#tv');
const KEY='kilencnyilas-v1',MAIN=['#0b4a52','#ffd21f'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const f1=x=>x.toFixed(1).replace('.',','),gbp=n=>(n<0?'−':'')+String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0£';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pct=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const blank=()=>({v:1,set:{diff:'k',snd:true,call:true,fast:false},cal:null,car:null,live:null,st:null,mm:[],map:[],me:null,q:{opp:40,legs:3}});
let S=blank();
try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===1)S=Object.assign(blank(),j);}catch(e){}
if(S.car){
  if(!S.me){const m=S.car.P[0];S.me={nm:m.nm,nick:m.nick||'',nat:m.nat};}
  if(X.migrate(S.car)&&S.live&&S.live.mode==='career'){const o=S.car.t&&X.opp(S.car,S.car.t);if(o){const n=X.P(S.car,o.id);for(const k of['M','snap']){const M=k==='M'?S.live.M:JSON.parse(S.live.snap||'null');if(!M)continue;M.names[1]=n.nm;if(k==='snap')S.live.snap=JSON.stringify(M);}S.live.sig=E.sigmaFor(n.avg);}}
}
if(S.cal&&!S.cal.u){S.cal.ls+=Math.log(innerHeight/1000);S.cal.u=1;}
if(!S.q||S.q.opp===undefined)S.q={opp:40,legs:3};
let warned=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){if(!warned){warned=true;alert('A böngésző nem engedi menteni az állást (privát ablak vagy megtelt tárhely).');}}};
Snd.on=S.set.snd;Snd.call=S.set.call;

/* ---------- dobás ---------- */
const DIFF={k:['Könnyű',8.5],p:['Közepes',11],l:['Nehéz',14]};
let In={on:false,cb:null},drag=null,tok=0,press=1;
const gear=i=>S.live&&S.live.mode==='career'?X.GEAR[i].f[S.car.gear[i]]:1;
function sens(){
  const c=S.cal||{sd:3.4,ss:.17},t=DIFF[S.set.diff][1];
  return{d:clamp(t/c.sd,.8,6.5)*gear(0),s:clamp(t/c.ss,15,120)*gear(1)};
}
function sway(now){
  const h=(now-drag.t0)/1000,a=Math.min(14,(.7+Math.max(0,h-1.3)*3.2)*(1+(press-1)*gear(2)));
  return[a*Math.sin(now/310+drag.s),a*Math.cos(now/243+drag.s*2)];
}
function evalStroke(P){
  const H=1000,end=P[P.length-1];let ti=P.length-1;
  for(let i=P.length-1;i>=0&&end.t-P[i].t<500;i--)if(P[i].y<P[ti].y)ti=i;
  let lo=ti;for(let i=ti;i>=0&&P[ti].t-P[i].t<1200;i--)if(P[i].y>P[lo].y)lo=i;
  const a=P[lo],b=P[ti],dy=(a.y-b.y)/H,dx=(b.x-a.x)/H;
  if(dy<.036)return null;
  let v=0;
  for(let i=lo,j=lo;j<=ti;j++){while(i<j&&P[j].t-P[i+1].t>=32)i++;const dt=P[j].t-P[i].t;if(dt>=14)v=Math.max(v,Math.hypot(P[j].x-P[i].x,P[j].y-P[i].y)/H/dt*1000);}
  if(!v)v=Math.hypot(dx,dy)/Math.max(14,b.t-a.t)*1000;
  return{ang:Math.atan2(dx,dy)*180/Math.PI,ls:Math.log(clamp(v,.05,60))};
}
const cv=V.cv,smp=e=>({x:e.clientX,y:e.clientY,t:e.timeStamp});
function lab(p){const h=E.hit(p.x,p.y);return h.m?h.l:'';}
cv.addEventListener('pointermove',e=>{
  if(drag&&e.pointerId===drag.id){const l=e.getCoalescedEvents?e.getCoalescedEvents():[];(l.length?l:[e]).forEach(q=>drag.p.push(smp(q)));if(drag.p.length>4000)drag.p.splice(0,2000);V.held={x:e.clientX,y:e.clientY+18};V.dirty();}
  else if(In.on&&!drag&&e.pointerType!=='touch'){const p=V.toBoard(e.clientX,e.clientY);V.aim=Math.hypot(p.x,p.y)<235?{...p,l:lab(p)}:null;V.dirty();}
});
cv.addEventListener('pointerdown',e=>{
  Snd.init();if(skipAI){skipAI();return;}
  if(!In.on||drag||e.button)return;const p=V.toBoard(e.clientX,e.clientY);if(Math.hypot(p.x,p.y)>235)return;
  e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(_){}
  const f=e.pointerType==='touch';if(f!==touch){touch=f;}
  if(f)Object.assign(p,snap(p));
  drag={id:e.pointerId,a:p,p:[smp(e)],t0:performance.now(),s:Math.random()*6};V.aim={...p,l:lab(p)};V.held={x:e.clientX,y:e.clientY+18};V.dirty();
});
/* ujjal nem lehet milliméterre célozni: a közeli tripla, dupla vagy bull közepére ugrik a célkereszt */
let touch=matchMedia('(pointer:coarse)').matches;
const SNAP=[...E.ORDER.flatMap(n=>['T'+n,'D'+n]),'Bull'].map(t=>E.pos(t));
function snap(p){let b=p,d=15;for(const[x,y]of SNAP){const q=Math.hypot(p.x-x,p.y-y);if(q<d){d=q;b={x,y};}}return{x:b.x,y:b.y};}
const how=()=>touch?'Tedd az ujjad a célpontra, húzd lejjebb, pöccintsd felfelé, és engedd el.':'Nyomd le a gombot a célponton, húzd hátra, lendítsd felfelé, engedd el.';
const drop=()=>{drag=null;V.held=null;V.dirty();};
cv.addEventListener('pointercancel',drop);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;drag.p.push(smp(e));
  const r=evalStroke(drag.p);
  if(!r){drop();tip(touch?'Pöccints felfelé, és közben emeld fel az ujjad.':'Lendítsd felfelé az egeret, és közben engedd el a gombot.');return;}
  const[wx,wy]=sway(performance.now()),aim={x:drag.a.x+wx,y:drag.a.y+wy},from={x:e.clientX,y:e.clientY+18},cb=In.cb;
  drop();V.aim=null;In={on:false,cb:null};cv.classList.remove('aim');tip('');cb(r,aim,from);
});
V.tick=now=>{if(!drag)return false;const[a,b]=sway(now);V.aim={x:drag.a.x+a,y:drag.a.y+b,l:lab({x:drag.a.x+a,y:drag.a.y+b})};return true;};
const await1=()=>new Promise(res=>{In={on:true,cb:(r,a,f)=>res([r,a,f])};cv.classList.add('aim');});
function land(r,aim){
  const c=S.cal||{ls:Math.log(3),b:0},k=sens();
  const da=r.ang-c.b,ds=r.ls-c.ls;
  const x=aim.x+clamp(k.d*da,-190,190)+E.gauss()*1.3,y=aim.y+clamp(k.s*ds,-190,190)+E.gauss()*1.3;
  fb(da,ds);return[x,y];
}
function fb(da,ds){
  const a=50+clamp(da/9,-1,1)*48,b=50+clamp(ds/.5,-1,1)*48,p=Math.round((Math.exp(ds)-1)*100);
  $('#fb').innerHTML='<div><span>Irány: </span>'+(Math.abs(da)<.8?'egyenes':f1(Math.abs(da))+'° '+(da<0?'balra':'jobbra'))+'</div><div class="bar"><i style="left:'+a+'%"></i></div><div><span>Lendület: </span>'+(Math.abs(p)<4?'pontos':Math.abs(p)+'% '+(p<0?'gyenge':'erős')+'<span>'+(p<0?', mélyre ment':', magasra ment')+'</span>')+'</div><div class="bar" style="margin-bottom:3px"><i style="left:'+b+'%"></i></div>';
  $('#fb').style.display='';
}
const tip=t=>{$('#tip').textContent=t;$('#tip').classList.toggle('on',!!t);};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let skipAI=null;
async function ban(t,ms,c){const b=$('#ban');b.className='on '+(c||'');b.firstElementChild.remove();const d=document.createElement('div');d.textContent=t;b.append(d);await wait(ms);b.className='';}

/* ---------- bemérés ---------- */
const med=a=>{const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2;};
async function calibrate(then){
  const my=++tok;S.live=null;press=1;show(null);V.scene(false,MAIN);Snd.hall(0);
  $('#bug').innerHTML='<b>Bemérés</b><span>kilenc nyíl a közepére</span>';$('#sb').innerHTML='';$('#fb').style.display='none';
  const A=[],L=[];
  for(let i=0;i<9;i++){
    if(i&&i%3===0){await wait(700);if(my!==tok)return;V.darts=[];}
    tip(i===0?(touch?'Tedd az ujjad a tábla közepére, húzd lejjebb, pöccintsd felfelé, és engedd el.':'Nyomd le a gombot a tábla közepén, húzd kicsit lefelé, aztán lendítsd felfelé és engedd el.')+' A saját, kényelmes tempódban.':'Még '+(9-i)+' nyíl. Mindig ugyanazzal a mozdulattal.');
    const[r,aim,from]=await await1();if(my!==tok)return;
    const da=i?r.ang-med(A):r.ang*.5,ds=i?r.ls-med(L):0;A.push(r.ang);L.push(r.ls);
    if(i)fb(da,ds);
    await V.throwTo(aim.x+clamp(da*3,-150,150),aim.y+clamp(ds*60,-150,150),0,from);if(my!==tok)return;Snd.thud();
  }
  const sd=(a,m)=>{const d=a.map(x=>Math.abs(x-m)).sort((x,y)=>x-y).slice(0,8);return Math.sqrt(d.reduce((q,x)=>q+x*x,0)/d.length);};
  const b=med(A),ls=med(L);
  S.cal={u:1,b:clamp(b,-35,35),ls,sd:clamp((sd(A,b)*9+3*4)/13,1.3,9),ss:clamp((sd(L,ls)*9+.15*4)/13,.07,.45)};save();
  tip('');await wait(500);if(my!==tok)return;
  show('<div class="sheet nar"><div class="top"><h1>A kezedhez igazítva</h1></div><p>Ez a lendület most a „pontos” erő, és ehhez a kézmozgáshoz számítjuk az irányt. A mozdulatod szórása: irányban '+f1(S.cal.sd)+'°, lendületben '+Math.round(S.cal.ss*100)+'%.</p><p style="margin:14px 0 22px" class="mu">Gyengébb dobás a célpont alá, erősebb fölé megy. Ha egeret vagy eszközt cserélsz, mérd be újra a Beállításokban.</p><div class="row"><button class="go" data-a="ok">Tovább</button><button data-a="recal">Még egyszer</button></div></div>',{ok:then,recal:()=>calibrate(then)});
}
const needCal=f=>S.cal?f():calibrate(f);

/* ---------- gyakorlás ---------- */
async function practice(){
  const my=++tok;S.live=null;press=1;show(null);V.scene(false,MAIN);Snd.hall(0);
  $('#bug').innerHTML='<b>Gyakorlás</b><span>szabad dobás</span>';$('#fb').style.display='none';
  let n=0,p=0,v=[];const hud=()=>$('#sb').innerHTML='<div class="hd"><span>'+n+' nyíl</span><span>Átlag '+(n?f1(p/n*3):'–')+'</span></div><div class="vis">'+[0,1,2].map(i=>'<span>'+(v[i]?v[i].l:'')+'</span>').join('')+'<span class="tot">'+v.reduce((a,h)=>a+h.v,0)+'</span></div>';
  tip(how());
  for(;;){
    hud();const[r,aim,from]=await await1();if(my!==tok)return;
    if(v.length===3){v=[];V.darts=[];}
    const[x,y]=land(r,aim),h=E.hit(x,y);await V.throwTo(x,y,0,from);if(my!==tok)return;Snd.thud();
    n++;p+=h.v;v.push(h);if(v.length===3&&v.reduce((a,q)=>a+q.v,0)===180){Snd.say('One hundred and eighty!',true);ban('180',1200);}
  }
}

/* ---------- meccs ---------- */
const ORD=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth'];
function hud(M){
  const L=S.live,sets=M.setsTo>1,t=M.turn,left=3-M.visit.length;
  const opt=!M.over&&M.open[t]&&M.rem[t]>1&&left?E.options(M.rem[t],left):[],sug=opt[0],nn=E.nine(M,t);
  const top=(nn?'<div class="nine'+(nn.left<=3?' hot':'')+'"><div><b>Kilencnyilason</b><span>még '+nn.left+' nyíl</span></div><ol>'+nn.hit.map(l=>'<li class="h">'+l+'</li>').join('')+nn.need.concat(Array(Math.max(0,nn.left-nn.need.length)).fill('')).map((l,i)=>'<li'+(i?'':' class="nx"')+'>'+l+'</li>').join('')+'</ol></div>':'')+(opt.length?'<div class="co"><b>Kiszálló</b>'+opt.map(p=>'<span>'+p.join(' ')+'</span>').join('')+'</div>':'');
  const pl=i=>'<div class="pl'+(t===i&&!M.over?' on':'')+(M.legStart===i?' st':'')+'"><i title="Ő kezdte a leget"></i><div class="nm">'+esc(M.names[i])+'</div>'+(sets?'<div class="n2">'+M.sets[i]+'</div>':'<div></div>')+'<div class="n2">'+M.legs[i]+'</div><div class="rm">'+M.rem[i]+'</div></div>';
  $('#sb').innerHTML=top+'<div class="hd'+(top?' has':'')+'"><span>'+(sets?M.setsTo+' nyert szettig, szett '+M.legsTo+' legig':M.legsTo+' nyert legig')+'</span><span>'+(sets?'Szett&ensp;Leg':'Leg')+'<span style="display:inline-block;width:84px"></span></span></div>'+pl(0)+pl(1)+
   '<div class="vis">'+[0,1,2].map(i=>{const l=M.visit[i],q=sug&&sug[i-M.visit.length];return l!==undefined?'<span class="'+(/^[TDB]/.test(l)?'t':'')+'">'+l+'</span>':'<span class="sug">'+(q||'')+'</span>';}).join('')+'<span class="tot">'+(M.visit.length?M.vs:(!M.open[t]?'dupla be':''))+'</span></div>';
  $('#bug').innerHTML='<b>'+esc(L.title)+'</b><span>'+esc(L.round)+'</span>';
}
function begin(L){S.live=L;save();play();}
async function play(){
  const my=++tok,L=S.live,M=L.M,ok=()=>my===tok;const sp=()=>S.set.fast?.45:1;
  show(null);V.scene(false,L.col||MAIN);$('#fb').style.display='none';Snd.hall(L.mode==='career'?.1:.05);
  let intro=true;
  while(!M.over){
    const t=M.turn;V.darts=[];V.zoom(0,0,0);hud(M);L.snap=JSON.stringify(M);save();
    const fin=M.open[t]&&E.checkout(M.rem[t]);
    if(intro){intro=false;if(!M.st[0].darts&&!M.st[1].darts){const nk=S.me&&S.me.nick;await ban(M.names[0]+(nk?' „'+nk+'”':'')+' – '+M.names[1],1500,'low');if(!ok())return;Snd.say('Game on!');await ban('501',900);}if(!ok())return;}
    else if(fin&&t===0&&M.rem[0]<=120)Snd.say(L.first+', you require '+M.rem[0]);
    if(M.ld[t]===6&&E.nine(M,t)){Snd.cheer(.3,2.4);await ban(M.names[t]+' kilencnyilason áll!',1700,'low');if(!ok())return;}
    const md=M.legs[t]===M.legsTo-1&&M.sets[t]===M.setsTo-1;
    press=!t&&fin?(md?3:M.rem[0]<=60?2:1.4):1;
    let r=null,skip=false;
    if(t){if(!(await Promise.race([wait(550*sp()),new Promise(q=>skipAI=()=>{skip=true;q();})]),ok()))return;skipAI=()=>{skip=true;};}
    else if(M.st[0].darts<3)tip(how());
    while(!r||!r.end){
      let x,y,from=null,w=t;
      if(!t){const q=await await1();if(!ok())return;[x,y]=land(q[0],q[1]);from=q[2];if(L.mode!=='x'){S.map.push([Math.round(x),Math.round(y)]);if(S.map.length>400)S.map.shift();}}
      else{const q=E.aiThrow(M.rem[1],3-M.visit.length,!M.open[1],L.sig);x=q.x;y=q.y;}
      if(skip){V.darts.push({x,y,tx:3,ty:36,w});V.dirty();}
      else{await V.throwTo(x,y,w,from,t&&S.set.fast?170:300);if(!ok())return;}
      const h=E.hit(x,y),was=M.ld[t]>=6&&E.nine(M,t);r=E.dart(M,h);
      if(was&&!r.leg&&!E.nine(M,t))Snd.groan();
      if(!skip||r.end)Snd.thud();
      hud(M);
      const big=M.vs>=120&&M.visit.length===2;if(big)Snd.cheer(.14,.8);
      if(t&&!skip){if(big||(M.open[1]&&M.rem[1]<=60&&!r.end))V.zoom(x,y,1.55);await wait((r.end?250:430)*sp());if(!ok())return;}
      if(!t&&!r.end){press=M.rem[0]<=170&&E.checkout(M.rem[0],3-M.visit.length)?(md?3:M.rem[0]<=60?2:1.4):1;}
    }
    skipAI=null;
    const k=skip?.4:sp();
    if(r.leg){
      Snd.cheer(r.match?.8:.45,r.match?4:2.2);
      const who=t?L.opp||M.names[1].split(' ')[0]:L.first;
      Snd.say(r.match?'Game shot, and the match, '+who+'!':r.set&&M.setsTo>1?'Game shot, and the '+(ORD[r.setNo]||'')+' set, '+who:'Game shot, and the '+(ORD[r.legNo]||'')+' leg, '+who,r.match);
      if(r.darts===9)await ban('Kilencnyilas!',2600,'big');
      await ban((r.match?'Meccs':r.set&&M.setsTo>1?'Szett':'Leg')+': '+M.names[t]+', '+'kiszálló '+r.checkout+', '+r.darts+' nyíl',(r.match?2600:1900)*k+300,'low');
    }else if(r.bust){Snd.say('No score');if(!t)Snd.groan();await ban('Besokallt',850*k,'low');}
    else if(r.score===180){Snd.say('One hundred and eighty!',true);Snd.cheer(.75,3.2);await ban('180',1500*Math.max(.7,k),'big');}
    else{Snd.say(r.score?String(r.score):'No score');if(r.score>=100)Snd.cheer(.2,1.2);await wait((t?650:800)*k);}
    if(!ok())return;
    E.next(M);
  }
  V.zoom(0,0,0);over();
}
function addStats(s){
  if(!S.st)S.st={...E.newStats(),m:0,w:0};const T=S.st;
  for(const k of['darts','pts','f9d','f9p','dAtt','dHit','s180','s140','s100','legs'])T[k]+=s[k];if(s.nine)T.nine=(T.nine||0)+s.nine;
  T.hi=Math.max(T.hi,s.hi);if(s.best&&(!T.best||s.best<T.best))T.best=s.best;T.m++;
}
function over(){
  const L=S.live,M=L.M,w=M.win===0,sets=M.setsTo>1,sc=sets?M.sets:M.tot;
  addStats(M.st[0]);if(w)S.st.w++;S.mm.push([+E.avg(M.st[0]).toFixed(1),w?1:0,M.names[1],sc[0]+'–'+sc[1]]);if(S.mm.length>60)S.mm.shift();
  if(L.mode==='career'){const C=S.car,s=M.st[0];C.yr[w?'w':'l']++;C.yr.p+=s.pts;C.yr.d+=s.darts;X.round(C,C.t,sc.slice());}
  S.live=null;save();
  const row=(n,f)=>'<tr><td>'+f(M.st[0])+'</td><td>'+n+'</td><td>'+f(M.st[1])+'</td></tr>';
  show('<div class="sheet nar"><div class="top"><h1>'+(w?'Győzelem':'Vereség')+'</h1><span class="mu">'+esc(L.title)+', '+esc(L.round)+'</span></div><div class="vs" style="margin-bottom:18px"><div><h2>'+esc(M.names[0])+'</h2></div><div class="d" style="font-size:52px;color:var(--ac)">'+sc[0]+'–'+sc[1]+'</div><div><h2>'+esc(M.names[1])+'</h2></div></div><table class="st">'+
    row('Háromnyilas átlag',s=>f1(E.avg(s)))+row('Első kilenc nyíl átlaga',s=>s.f9d?f1(s.f9p/s.f9d*3):'–')+row('Dupla',s=>s.dHit+'/'+s.dAtt+' ('+pct(s.dHit,s.dAtt)+')')+row('180-as',s=>s.s180)+row('140 fölött',s=>s.s140)+row('100 fölött',s=>s.s100)+row('Legmagasabb kiszálló',s=>s.hi||'–')+row('Legjobb leg',s=>s.best?s.best+' nyíl':'–')+
    '</table><div class="row" style="margin-top:24px"><button class="go" data-a="ok">Tovább</button>'+(L.mode==='quick'?'<button data-a="again">Visszavágó</button>':'')+'</div></div>',{ok:()=>L.mode==='career'?career():home(),again:()=>quickStart()});
}

/* ---------- képernyőváltás ---------- */
let acts={};
function show(html,a){
  In={on:false,cb:null};drop();V.aim=null;cv.classList.remove('aim');tip('');$('#ban').className='';skipAI=null;
  if(html===null){ui.classList.remove('on');ui.innerHTML='';tv.classList.add('on');snd();return;}
  tok++;tv.classList.remove('on');acts=a||{};ui.innerHTML=html;ui.classList.add('on');ui.scrollTop=0;const sel=ui.querySelector('nav [aria-selected=true]');if(sel)sel.parentNode.scrollLeft=sel.offsetLeft-sel.parentNode.offsetLeft-40;Snd.hall(0);
}
const snd=()=>$('#bsnd').textContent=S.set.snd?'Hang be':'Hang ki';
function toggleSnd(){S.set.snd=!S.set.snd;Snd.set(S.set.snd);save();snd();}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;Snd.init();if(b.dataset.a!=='call')Snd.unlock();const k=b.dataset.a;
  if(k==='snd')return toggleSnd();
  if(k==='pause')return leave();
  if(acts[k])acts[k](b.dataset.v,b);
});
function leave(){
  if(S.live&&S.live.snap)S.live.M=JSON.parse(S.live.snap);save();Snd.hush();
  home();
}
const seg=(k,o,cur)=>'<div class="seg">'+o.map(([v,n])=>'<button data-a="'+k+'" data-v="'+v+'" aria-pressed="'+(v==cur)+'">'+n+'</button>').join('')+'</div>';

function home(){
  const L=S.live,C=S.car;V.scene(true,MAIN);
  show('<div class="home"><h1>Kilenc&shy;nyilas</h1><p>501, dupla kiszálló. Lendítsd a nyilat, és jusson el a neved a londoni világbajnokságig.</p><div class="menu">'+
   (L?'<button class="go" data-a="res">Félbehagyott meccs folytatása</button>':'')+
   '<button class="'+(L?'':'go')+'" data-a="car">'+(C?'Karrier: '+esc(X.me(C).nm)+', '+C.year:'Karrier indítása')+'</button><button data-a="quick">Gyors meccs</button><button data-a="prac">Gyakorlás</button><button data-a="me">'+(S.me?'Játékos: '+esc(S.me.nm):'Név és becenév')+'</button><button data-a="stat">Statisztika</button><button data-a="set">Beállítások</button></div></div>',
   {res:()=>play(),car:()=>L&&L.mode==='career'?play():C?career():newCareer(),quick:quick,me:()=>profile(home,home),prac:()=>guard(()=>needCal(practice)),stat:()=>stats(home),set:()=>settings(home)});
}
/* félbehagyott meccs védelme */
function guard(f){
  if(!S.live)return f();
  const c=S.live.mode==='career';
  show('<div class="sheet nar"><div class="top"><h1>Van egy félbehagyott meccsed</h1></div><p>'+esc(S.live.M.names.join(' – '))+', '+esc(S.live.title)+'. '+(c?'Karriermeccset nem lehet eldobni, előbb játszd végig vagy add fel.':'Ha mást kezdesz, ez elvész.')+'</p><div class="row" style="margin-top:20px"><button class="go" data-a="r">Folytatom</button><button data-a="x">'+(c?'Feladom a meccset':'Eldobom')+'</button><button class="txt" data-a="b">Vissza</button></div></div>',
   {r:()=>play(),b:home,x:()=>{if(c)forfeit();else S.live=null;save();f();}});
}
function forfeit(){const M=S.live.M,C=S.car;C.yr.l++;const o=M.setsTo>1?[Math.min(M.sets[0],M.setsTo-1),M.setsTo]:[Math.min(M.legs[0],M.legsTo-1),M.legsTo];X.round(C,C.t,o);S.live=null;save();}

/* ---------- gyors meccs ---------- */
function quick(){guard(()=>needMe(()=>{
  const q=S.q,r=()=>{show('<div class="sheet nar"><div class="top"><h1>Gyors meccs</h1></div><div class="form"><label>Ellenfél (világranglista, várható átlag)<select id="op">'+X.ROSTER.map((p,i)=>'<option value="'+i+'"'+(i===q.opp?' selected':'')+'>'+(i+1)+'. '+esc(p.nm)+' ('+f1(p.avg)+')</option>').join('')+'</select></label><div class="row"><button data-a="rnd">Sorsolás</button></div><div><p style="margin-bottom:6px">Hány nyert legig</p>'+seg('legs',[[1,1],[2,2],[3,3],[5,5],[7,7]],q.legs)+'</div><div class="row"><button class="go" data-a="go">Meccs indítása</button><button class="txt" data-a="b">Vissza</button></div></div></div>',
   {rnd:()=>{q.opp=Math.floor(Math.random()*X.ROSTER.length);save();r();},legs:v=>{q.opp=+$('#op').value;q.legs=+v;save();r();},go:()=>{q.opp=+$('#op').value;save();needCal(quickStart);},b:home});};r();}));}
function quickStart(){
  const n=S.me.nm,q=S.q,p=X.ROSTER[q.opp];
  begin({mode:'quick',first:first(n),opp:callName(p),sig:E.sigmaFor(clamp(p.avg+E.gauss()*3.5,58,108)),title:'Gyors meccs',round:(q.opp+1)+'. a világranglistán',M:E.newMatch({names:[n,p.nm],legsTo:q.legs,first:Math.random()<.5?0:1})});
}
const callName=p=>p.nat==='HUN'?first(p.nm):p.nm.split(' ')[0];

/* ---------- játékosprofil ---------- */
const NATS=()=>NAT.map(([k,v])=>'<option value="'+k+'"'+(S.me&&S.me.nat===k?' selected':'')+'>'+v+'</option>').join('');
function profile(then,back){
  const m=S.me||{nm:'',nick:''};
  show('<div class="sheet nar"><div class="top"><h1>Játékos</h1></div><p style="margin-bottom:18px">Ez a név áll az eredményjelzőn, és ezt mondja be a bemondó.</p><div class="form"><label>Név<input id="nm" maxlength="24" autocomplete="off" value="'+esc(m.nm)+'"></label><label>Becenév (nem kötelező)<input id="nk" maxlength="20" autocomplete="off" value="'+esc(m.nick)+'"></label><label>Ország<select id="nt">'+NATS()+'</select></label><p id="er" class="bad"></p><div class="row"><button class="go" data-a="go">Mentés</button><button class="txt" data-a="b">Vissza</button></div></div></div>',
  {b:back||home,go:()=>{const nm=$('#nm').value.trim();if(!nm){$('#er').textContent='Írj be egy nevet.';$('#nm').focus();return;}
    S.me={nm,nick:$('#nk').value.trim(),nat:$('#nt').value};
    if(S.car){const c=X.me(S.car),old=c.nm;Object.assign(c,S.me);S.car.hist.forEach(h=>{if(h[2]===old)h[2]=nm;});}
    if(S.live){S.live.first=first(nm);S.live.M.names[0]=nm;if(S.live.snap){const z=JSON.parse(S.live.snap);z.names[0]=nm;S.live.snap=JSON.stringify(z);}}
    save();then();}});
}
const needMe=f=>S.me?f():profile(f,home);
const first=n=>n.trim().split(/\s+/).pop();

/* ---------- beállítások ---------- */
function settings(back){
  const s=S.set,r=()=>settings(back);
  show('<div class="sheet nar"><div class="top"><h1>Beállítások</h1></div><div class="form"><div><p>Dobás nehézsége</p><p class="mu" style="margin-bottom:6px">Mennyire büntesse a játék a pontatlan mozdulatot.</p>'+seg('diff',Object.entries(DIFF).map(([k,v])=>[k,v[0]]),s.diff)+'</div>'+
  (S.car?'<div><p>Karriermeccsek hossza</p><p class="mu" style="margin-bottom:6px">Új körtől érvényes.</p>'+seg('len',[['s','Rövid'],['m','Közepes'],['l','Valósághű']],S.car.len)+'</div>':'')+
  '<div><p style="margin-bottom:6px">Hang</p>'+seg('so',[[1,'Be'],[0,'Ki']],+s.snd)+'</div><div><p style="margin-bottom:6px">Angol bemondó</p>'+seg('ca',[[1,'Be'],[0,'Ki']],+s.call)+'<div class="row" style="margin-top:8px"><button data-a="call">Bemondó próbája</button><span id="cr" class="mu" role="status"></span></div></div><div><p style="margin-bottom:6px">Ellenfél tempója</p>'+seg('fa',[[0,'Normál'],[1,'Gyors']],+s.fast)+'</div>'+
  '<div class="row"><button data-a="cal">Dobás újbóli bemérése</button>'+(S.car?'<button data-a="del">Karrier törlése</button>':'')+'</div><div class="row"><button class="go" data-a="b">Kész</button></div></div></div>',
  {diff:v=>{s.diff=v;save();r();},len:v=>{S.car.len=v;save();r();},so:v=>{s.snd=!!+v;Snd.set(s.snd);save();r();},ca:v=>{s.call=!!+v;Snd.call=s.call;save();r();},call:()=>{const o=$('#cr'),say=t=>{if(o.isConnected)o.textContent=t;};if(!window.speechSynthesis)return say('Ez a böngésző nem tud beszélni. Próbáld Safariban vagy Chrome-ban.');
     let ok=false;say('Most kellene hallanod: „One hundred and eighty!”');Snd.say('One hundred and eighty!',true,(g,er)=>{ok=g;if(!g&&er!=='interrupted'&&er!=='canceled')say('A készülék nem indította el a beszédet ('+er+'). Nézd meg, van-e angol felolvasóhang telepítve.');});
     setTimeout(()=>{if(!ok&&o.isConnected&&/^Most/.test(o.textContent))say('Nem indult el a beszéd. Nézd meg a készülék beállításaiban, van-e angol felolvasóhang, majd töltsd újra az oldalt.');},3500);},fa:v=>{s.fast=!!+v;save();r();},b:back,cal:()=>guard(()=>calibrate(r)),
   del:()=>show('<div class="sheet nar"><div class="top"><h1>Törlöd a karriert?</h1></div><p>'+esc(X.me(S.car).nm)+' minden eredménye, pénze és címe végleg elvész.</p><div class="row" style="margin-top:20px"><button data-a="y">Karrier törlése</button><button class="go" data-a="n">Megtartom</button></div></div>',{y:()=>{S.car=null;if(S.live&&S.live.mode==='career')S.live=null;save();home();},n:r})});
}

/* ---------- statisztika ---------- */
function chart(){
  const m=S.mm;if(m.length<2)return'<p class="mu">Két lejátszott meccs után itt látod az átlagod alakulását.</p>';
  const a=m.map(x=>x[0]),lo=Math.floor((Math.min(...a)-4)/10)*10,hi=Math.ceil((Math.max(...a)+4)/10)*10,x=i=>34+i*(456/(a.length-1)),y=v=>150-(v-lo)/(hi-lo)*138;let o='';
  for(let v=lo;v<=hi;v+=10)o+='<line x1="34" x2="490" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#1b5961"/><text x="0" y="'+(y(v)+5)+'" fill="#b9d4d3" font-size="14">'+v+'</text>';
  return'<svg viewBox="0 0 500 162" role="img" aria-label="Meccsátlagok">'+o+'<polyline fill="none" stroke="#fbfaf4" stroke-width="2.5" points="'+a.map((v,i)=>x(i)+','+y(v)).join(' ')+'"/>'+m.map((q,i)=>'<circle cx="'+x(i)+'" cy="'+y(q[0])+'" r="4.5" fill="'+(q[1]?'#ffd21f':'#06272b')+'" stroke="#ffd21f" stroke-width="2"><title>'+esc(q[2])+' '+q[3]+', átlag '+f1(q[0])+'</title></circle>').join('')+'</svg><p class="mu">Teli pont: győzelem, üres: vereség.</p>';
}
const statRows=()=>{const s=S.st;if(!s)return'<p class="mu">Még nincs lejátszott meccsed.</p>';
  return'<table>'+[['Meccs / győzelem',s.m+' / '+s.w+' ('+pct(s.w,s.m)+')'],['Háromnyilas átlag',f1(E.avg(s))],['Első kilenc nyíl',s.f9d?f1(s.f9p/s.f9d*3):'–'],['Kiszállózás',s.dHit+'/'+s.dAtt+' ('+pct(s.dHit,s.dAtt)+')'],['Kilencnyilas',s.nine||0],['180-as',s.s180],['140–179',s.s140],['100–139',s.s100],['Legmagasabb kiszálló',s.hi||'–'],['Legjobb leg',s.best?s.best+' nyíl':'–'],['Nyert leg',s.legs],['Eldobott nyíl',s.darts]].map(([a,b])=>'<tr><td>'+a+'</td><td class="r">'+b+'</td></tr>').join('')+'</table>';};
function stats(back){
  show('<div class="sheet"><div class="top"><h1>Statisztika</h1><button data-a="b">Vissza</button></div>'+statBody()+'</div>',{b:back,map:()=>dmap(()=>stats(back))});
}
const statBody=()=>'<div class="cols"><div><h3>Összes meccs</h3>'+statRows()+'</div><div><h3>Utolsó meccsek átlaga</h3>'+chart()+(S.map.length?'<div class="row" style="margin-top:14px"><button data-a="map">Hova mennek a nyilaim?</button></div>':'')+'</div></div>';
function dmap(back){show(null);tok++;V.scene(false,MAIN);V.marks=S.map;V.dirty();$('#bug').innerHTML='<b>Dobástérkép</b><span>az utolsó '+S.map.length+' meccsnyíl</span>';$('#sb').innerHTML='';$('#fb').style.display='none';}

/* ---------- karrier ---------- */
const NAT=[['HUN','Magyarország'],['ENG','Anglia'],['SCO','Skócia'],['WAL','Wales'],['IRL','Írország'],['NED','Hollandia'],['GER','Németország'],['AUT','Ausztria'],['BEL','Belgium'],['POL','Lengyelország'],['CZE','Csehország'],['SVK','Szlovákia'],['ROU','Románia'],['SRB','Szerbia'],['CRO','Horvátország']];
function newCareer(){
  if(!S.me)return profile(newCareer,home);
  let len='s';const m=S.me;
  const r=()=>{show('<div class="sheet nar"><div class="top"><h1>Karrier indítása</h1></div><p style="margin-bottom:18px">'+esc(m.nm)+(m.nick?' „'+esc(m.nick)+'”':'')+', 2027 januárja. Versenyengedély nélkül, 1500 fonttal indulsz. Első állomás a Q-School: ha az utolsó nyolcig jutsz, profi vagy.</p><div class="form"><div><p style="margin-bottom:6px">Meccsek hossza (később is átállíthatod)</p>'+seg('len',[['s','Rövid'],['m','Közepes'],['l','Valósághű']],len)+'</div><div class="row"><button class="go" data-a="go">Indulás</button><button data-a="me">Név módosítása</button><button class="txt" data-a="b">Vissza</button></div></div></div>',
  {len:v=>{len=v;r();},b:home,me:()=>profile(newCareer,newCareer),go:()=>{S.car=X.create({nm:m.nm,nick:m.nick,nat:m.nat,len});save();career();}});};r();
}
let tab='most';
const nat=p=>'<span class="nat">'+p.nat+'</span>';
function career(t){
  if(t)tab=t;const C=S.car;if(!C)return home();
  if(C.sum)return seasonSum();
  if(C.t)return tour();
  const rk=X.rankOf(C),m=X.money(C,X.me(C));V.scene(true,MAIN);
  const tabs=[['most','Következő torna'],['cal','Naptár'],['rank','Ranglista'],['gear','Felszerelés'],['stat','Statisztika'],['his','Eredmények']];
  const body={most:tNext,cal:tCal,rank:tRank,gear:tGear,stat:statBody,his:tHis}[tab](C);
  show('<div class="sheet"><div class="top"><div><h1>'+esc(X.me(C).nm)+'</h1><span class="mu">'+(X.me(C).nick?'„'+esc(X.me(C).nick)+'”, ':'')+(C.card?'versenyengedély '+C.card.until+' végéig':'versenyengedély nélkül')+'</span></div><div class="facts"><div><b>'+C.year+'</b>szezon</div><div><b>'+(m?rk+'.':'–')+'</b>világranglista</div><div><b>'+gbp(C.cash)+'</b>egyenleg</div><div><b>'+C.titles.length+'</b>cím</div></div></div><nav role="tablist">'+tabs.map(([k,n])=>'<button role="tab" data-a="tab" data-v="'+k+'" aria-selected="'+(k===tab)+'">'+n+'</button>').join('')+'<button data-a="home">Főmenü</button></nav>'+body+'</div>',
  {tab:v=>career(v),home:home,in:()=>guard(()=>needCal(()=>{X.enter(C);save();career();})),skip:()=>{X.closeSlot(C);save();career('most');},buy:i=>{const g=X.GEAR[i],p=g.pr[C.gear[i]+1];if(p&&C.cash>=p){C.cash-=p;C.gear[i]++;save();career();}},map:()=>dmap()});
}
const winPr=t=>t.pr[t.pr.length-1];
function tNext(C){
  const i=X.slotInfo(C),t=i.t,last=C.hist.filter(h=>h[1]===t.k&&h[2]).slice(-1)[0];
  return'<section class="next" style="--ev:'+t.col[0]+'"><div>'+t.city+', '+C.year+'. '+i.month+'</div><h2 style="color:'+t.col[1]+'">'+t.nm+'</h2>'+(t.desc?'<p>'+t.desc+'</p>':'')+
  '<div class="facts"><div><b>'+t.n+'</b>játékos</div>'+(winPr(t)?'<div><b>'+gbp(winPr(t))+'</b>a győztesnek</div>':'')+'<div><b>'+gbp(t.cost)+'</b>úti- és szállásköltség</div>'+(last&&t.k!=='wcq'?'<div><b>'+esc(last[2])+'</b>legutóbbi győztes</div>':'')+'</div>'+
  (i.ok?(i.wc?'<p>Szabadkártyával indulsz.</p>':'')+(i.inv?'<p><strong>Meghívót kaptál.</strong> '+(i.inv==='rank'?'A világranglista első négyében kezdted az évet.':'A tavalyi eredményeid alapján tiéd az egyik szabadkártya.')+'</p>':'')+'<div class="row"><button class="go" data-a="in">'+(i.inv?'Elfogadom a meghívást':'Nevezek')+'</button><button data-a="skip">Kihagyom</button></div>':'<p><strong>Most nem indulhatsz.</strong> '+i.why+'</p><div class="row"><button class="go" data-a="skip">Tovább a következőre</button></div>')+'</section><div class="cols"><div><h3>Ami most számít</h3><p>'+goal(C)+'</p></div><div><h3>Idei mérleg</h3><p>'+C.yr.w+' győzelem, '+C.yr.l+' vereség, '+gbp(C.yr.$)+' pénzdíj'+(C.yr.d?', átlag: '+f1(C.yr.p/C.yr.d*3):'')+'.</p></div></div>';
}
function goal(C){
  const r=X.rankOf(C),l=X.ranking(C),m=X.money(C,X.me(C)),gap=n=>gbp(Math.max(0,l[n-1].$-m)+1);
  if(!C.card){const c=X.ctRank(C),i=c.findIndex(p=>p.id===0)+1;return'Versenyengedélyt a Q-Schoolon vagy a Challenge Tour első két helyén szerezhetsz.'+(X.me(C).ct?' Jelenleg '+i+'. vagy a Challenge Touron.':'');}
  if(r>96)return'Az első 96 hely ér közvetlen vb-indulást. Ehhez '+gap(96)+' hiányzik.';
  if(r>64)return'Az engedélyed megtartásához és a nagydíjakhoz az első 64 közé kell kerülnöd, ehhez '+gap(64)+' hiányzik.';
  if(r>32)return'Az első 32 indulhat a nagy tévés tornákon, ehhez '+gap(32)+' hiányzik.';
  if(r>4)return'A Premier League-be az első négy automatikusan bekerül, ehhez '+gap(4)+' hiányzik. További négy szabadkártyát az idei eredmények alapján osztanak: a pénzdíj és a megnyert tévés tornák számítanak.';
  return r>1?'A világelsőséghez '+gap(1)+' hiányzik.':'Világelső vagy. Most az a kérdés, meddig.';
}
function tCal(C){
  const inf=X.CAL.map((_,s)=>X.slotInfo(C,s));
  return'<div class="wrap"><table class="cal"><tr><th>Mikor</th><th>Torna</th><th class="r">Győztes díja</th><th>Neked</th></tr>'+inf.map((i,s)=>{const d=C.res.find(r=>r[0]===C.year&&r[1]===s),t=d&&d[2]?X.T[d[2]]:i.t;
   return'<tr class="'+(s===C.slot?'now':'')+'"><td>'+i.month+'</td><td>'+t.nm+' <span class="mu">'+t.city+'</span></td><td class="r">'+(winPr(t)?gbp(winPr(t)):'–')+'</td><td>'+(d?(d[2]?esc(d[3])+(d[4]?', '+gbp(d[4]):''):'<span class="mu">nem indultál</span>'):i.ok?'<span class="good">indulhatsz</span>':'<span class="mu">'+i.why+'</span>')+'</td></tr>';}).join('')+'</table></div>';
}
function tRank(C){
  const l=X.ranking(C),mi=l.findIndex(r=>r.id===0),row=(r,i)=>{const p=X.P(C,r.id);return'<tr class="'+(r.id?'':'me')+'"><td>'+(i+1)+'.</td><td>'+esc(p.nm)+nat(p)+'</td><td class="r">'+(r.id?f1(p.avg):C.yr.d?f1(C.yr.p/C.yr.d*3):'–')+'</td><td class="r">'+gbp(r.$)+'</td></tr>';};
  const hd='<tr><th></th><th>Játékos</th><th class="r">Átlag</th><th class="r">Pénzdíj</th></tr>';let h='<div class="cols"><div><h3>Világranglista</h3><p class="mu" style="margin-bottom:8px">Az utolsó két év pénzdíjai számítanak.</p><table>'+hd+l.slice(0,32).map(row).join('')+(mi>=32?'<tr><td colspan="4" class="mu">…</td></tr>'+l.slice(Math.max(32,mi-2),mi+3).map((r,j)=>row(r,Math.max(32,mi-2)+j)).join(''):'')+'</table></div>';
  if(!C.card){const c=X.ctRank(C);h+='<div><h3>Challenge Tour</h3><p class="mu" style="margin-bottom:8px">Az első kettő kap versenyengedélyt.</p><table>'+c.slice(0,12).map((p,i)=>'<tr class="'+(p.id?'':'me')+'"><td>'+(i+1)+'.</td><td>'+esc(p.nm)+nat(p)+'</td><td class="r">'+gbp(p.ct)+'</td></tr>').join('')+'</table></div>';}
  return h+'</div>';
}
function tGear(C){return'<p>A pénzdíjból fejleszthetsz. A hatás csak karriermeccsen él.</p>'+X.GEAR.map((g,i)=>{const l=C.gear[i],p=g.pr[l+1];return'<div class="gear"><h3 style="margin:0">'+g.nm+'</h3><p>'+g.ds+'. Most: '+g.lv[l]+(l?' (−'+Math.round((1-g.f[l])*100)+'%)':'')+'.</p>'+(p?'<div class="row"><button data-a="buy" data-v="'+i+'"'+(C.cash<p?' disabled':'')+'>'+g.lv[l+1]+': '+gbp(p)+'</button><span class="mu">−'+Math.round((1-g.f[l+1])*100)+'%'+(C.cash<p?', még '+gbp(p-C.cash)+' kell hozzá':'')+'</span></div>':'<p class="good">Ennél jobb nincs.</p>')+'</div>';}).join('');}
function tHis(C){
  return'<div class="cols"><div><h3>Címeid</h3>'+(C.titles.length?'<table>'+C.titles.slice().reverse().map(t=>'<tr><td>'+t[0]+'</td><td>'+X.T[t[1]].nm+'</td></tr>').join('')+'</table>':'<p class="mu">Még nincs. Az első a legnehezebb.</p>')+'<h3 style="margin-top:24px">Szezonjaid</h3>'+(C.years.length?'<table><tr><th>Év</th><th class="r">Hely</th><th class="r">Mérleg</th><th class="r">Átlag</th><th class="r">Pénzdíj</th></tr>'+C.years.map(y=>'<tr><td>'+y.y+'</td><td class="r">'+y.rank+'.</td><td class="r">'+y.w+'–'+y.l+'</td><td class="r">'+(y.avg?f1(y.avg):'–')+'</td><td class="r">'+gbp(y.$)+'</td></tr>').join('')+'</table>':'<p class="mu">Az első szezon végén kerül ide sor.</p>')+'</div><div><h3>Világbajnokok</h3><table>'+C.hist.filter(h=>h[1]==='wc').reverse().map(h=>'<tr><td>'+h[0]+'</td><td>'+esc(h[2])+'</td></tr>').join('')+'</table></div></div>';
}

/* ---------- egy torna ---------- */
let rsel=-1;
function tour(){
  const C=S.car,t=C.t,d=X.T[t.k],o=X.opp(C,t),lg=!!t.rounds;V.scene(true,d.col);
  let h='<div class="sheet"><div class="top"><div><h1>'+d.nm+'</h1><span class="mu">'+d.city+', '+C.year+'</span></div><button data-a="home">Főmenü</button></div>';
  if(o){
    const p=X.P(C,o.id),l=X.ranking(C),ro=l.findIndex(r=>r.id===o.id)+1,rm=l.findIndex(r=>!r.id)+1,m=X.me(C);
    h+='<section class="next" style="--ev:'+d.col[0]+'"><div>'+o.round+', '+(o.setsTo?o.setsTo+' nyert szettig, szettenként '+o.legsTo+' legig':o.legsTo+' nyert legig')+(o.doubleIn?', dupla kezdés':'')+'</div><div class="vs"><div><h2>'+esc(m.nm)+'</h2><p>'+(m.nick?'„'+esc(m.nick)+'”<br>':'')+m.nat+(X.money(C,m)?', '+rm+'. a ranglistán':'')+'</p></div><div class="d" style="font-size:30px">–</div><div><h2>'+esc(p.nm)+'</h2><p>'+(p.nick?'„'+esc(p.nick)+'”<br>':'')+p.nat+(ro?(p.nat?', ':'')+ro+'. a ranglistán':'')+'<br>várható átlaga '+f1(p.avg)+(p.ti?', '+p.ti+' cím':'')+'</p></div></div>'+
    (d.stop&&t.alive.length===d.stop*2?'<p>Ha nyersz, tiéd a versenyengedély.</p>':o.win?'<p>A továbbjutás legalább '+gbp(o.win)+'.</p>':'')+'<div class="row"><button class="go" data-a="go">Meccs indítása</button></div></section>';
  }else if(!t.done)h+='<section class="next" style="--ev:'+d.col[0]+'"><h2>Kiestél</h2><p>'+(t.out?t.out.nm+', '+gbp(t.out.pr)+' pénzdíj.':'')+'</p><div class="row"><button class="go" data-a="fin">Torna végeredménye</button></div></section>';
  else h+='<section class="next" style="--ev:'+d.col[0]+'"><h2 style="color:'+d.col[1]+'">'+(t.out&&t.out.win?(t.champ===0?(t.k==='wc'?'Világbajnok vagy!':t.k==='wcq'?'Kijutottál a világbajnokságra!':'Megnyerted a tornát!'):'Megvan a versenyengedély!'):t.champ!==undefined?'Győztes: '+esc(X.P(C,t.champ).nm):'Vége a selejtezőnek')+'</h2><p>'+(t.out?'A te eredményed: '+t.out.nm.toLowerCase()+(t.out.pr?', '+gbp(t.out.pr):'')+'.':'')+'</p><div class="row"><button class="go" data-a="next">Tovább a naptárban</button></div></section>';
  if(lg){h+='<h3>Tabella</h3><div class="wrap" style="margin-bottom:26px"><table><tr><th></th><th>Játékos</th><th class="r">Gy</th><th class="r">V</th><th class="r">Legkülönbség</th></tr>'+X.sorted(t.tab).map((x,i)=>'<tr class="'+(x.id?'':'me')+'"><td>'+(i+1)+'.</td><td>'+esc(X.P(C,x.id).nm)+(i<4?'':'')+'</td><td class="r">'+x.w+'</td><td class="r">'+x.l+'</td><td class="r">'+(x.d>0?'+':'')+x.d+'</td></tr>').join('')+'</table><p class="mu">Az első négy jut az elődöntőbe.</p></div>';}
  const n=t.log.length;if(rsel<0||rsel>=n)rsel=n-1;
  if(n){const R=t.log[rsel];h+='<div class="row" style="margin-bottom:12px"><h3 style="margin:0">Eredmények</h3>'+seg('rd',t.log.map((x,i)=>[i,x.nm]),rsel)+'</div><div class="cols" style="gap:0 36px">'+R.res.map(([a,b,x,y])=>'<table><tr class="'+(a&&b?'':'me')+'"><td'+(x>y?' style="font-weight:600"':'')+'>'+esc(X.P(C,a).nm)+'</td><td class="r" style="width:70px">'+x+'–'+y+'</td><td class="r" style="width:42%'+(y>x?';font-weight:600':'')+'">'+esc(X.P(C,b).nm)+'</td></tr></table>').join('')+'</div>';}
  show(h+'</div>',{home:home,rd:v=>{rsel=+v;tour();},
   fin:()=>{X.finish(C,t);rsel=-1;save();if(t.champ!==undefined)Snd.cheer(.3,2);tour();},
   next:()=>{X.closeSlot(C);rsel=-1;save();career('most');},
   go:()=>needCal(()=>{rsel=-1;Snd.fanfare();const p=X.P(C,o.id),av=p.avg+E.gauss()*3.5;
     begin({mode:'career',first:first(X.me(C).nm),opp:callName(p),sig:E.sigmaFor(clamp(av,58,108)),title:d.nm,round:o.round,col:d.col,M:E.newMatch({names:[X.me(C).nm,p.nm],legsTo:o.legsTo,setsTo:o.setsTo,doubleIn:o.doubleIn,first:Math.random()<.5?0:1})});})});
  if(t.done&&t.champ===0&&!t.cel){t.cel=1;save();Snd.fanfare();Snd.cheer(.7,5);}
}
function seasonSum(){
  const C=S.car,s=C.sum;V.scene(true,MAIN);
  const k={kept:'Az első 64-ben végeztél, a versenyengedélyed megmaradt.',lost:'Nem voltál az első 64-ben, a versenyengedélyed elveszett. Januárban jöhet újra a Q-School.',has:'A versenyengedélyed jövőre is él.',ct:'A Challenge Tour első két helyezettjeként versenyengedélyt kaptál.',none:'Versenyengedélyed nincs. Januárban új esély jön a Q-Schoolon.'}[s.card];
  show('<div class="sheet"><div class="top"><h1>Szezonzárás, '+s.year+'</h1></div><div class="facts" style="margin-bottom:22px"><div><b>'+(s.$?s.rank+'.':'–')+'</b>világranglista</div><div><b>'+gbp(s.$)+'</b>pénzdíj</div><div><b>'+s.w+'–'+s.l+'</b>mérleg</div><div><b>'+(s.d?f1(s.p/s.d*3):'–')+'</b>átlag</div><div><b>'+s.ti+'</b>cím</div></div><p style="margin-bottom:6px">'+k+'</p>'+(s.pl?'<p style="margin-bottom:6px"><strong style="color:var(--ac)">Meghívót kaptál a Premier League-be!</strong> '+(s.pl==='rank'?'A világranglista első négyében végeztél.':'Az eredményeid alapján szabadkártyával hívtak meg.')+'</p>':'')+'<p style="margin-bottom:24px">Szponzori pénz a következő évre: '+gbp(s.spons)+'.</p><h3>A világ legjobbjai</h3><table style="margin-bottom:24px">'+s.top.map((x,i)=>'<tr><td>'+(i+1)+'.</td><td>'+esc(x[0])+'</td><td class="r">'+gbp(x[1])+'</td></tr>').join('')+'</table><button class="go" data-a="ok">'+'Kezdődjön '+C.year+'</button></div>',{ok:()=>{C.sum=null;save();career('most');}});
}
addEventListener('pagehide',()=>{if(S.live&&S.live.snap){const m=S.live.M;S.live.M=JSON.parse(S.live.snap);save();S.live.M=m;}});
/* meccs közben a mentés mindig a dobáskör elejét őrzi */
if(S.live&&S.live.snap)S.live.M=JSON.parse(S.live.snap);
window.__K={get S(){return S;},get In(){return In;},evalStroke};
home();
})();

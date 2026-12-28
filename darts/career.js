/* Kilencnyilas – karrier: játékosok, versenynaptár, ranglista, pénzdíjak */
(function(root){
'use strict';
const E=root.E||require('./engine.js');
const rnd=Math.random;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

const ROSTER=root.PLAYERS||require('./players.js');

/* naptár. pr: díj a kiesés köre szerint, a végén a győztesé (ezer font) */
const K=a=>a.map(x=>Math.round(x*1000));
const PC=K([0,1,1.5,2.5,3.5,5,10,15]),ET=K([1.25,2.5,4,6,10,15,35]),CT=[0,100,200,300,500,1000,2500];
const T={
 qs:{nm:'Q-School',city:'Wigan',n:64,stop:8,pr:[0,0,0,0,0,0,0],ft:[5,5,5],cost:300,type:'qs',col:['#0b4a52','#ffd21f'],desc:'Az utolsó nyolc versenyengedélyt kap a profi körre, két évre.'},
 mas:{nm:'Téli Masters',city:'Milton Keynes',n:32,pr:K([5,7.5,12.5,25,50,100]),ft:[6,10,10,11,11],cost:800,type:'top',rk:1,tv:1,col:['#123a7a','#8fe1ff']},
 pc:{nm:'Players Championship',city:'Barnsley',n:128,pr:PC,ft:[6,6,6,6,6,7,8],cost:250,type:'tour',rk:1,col:['#0b4a52','#ffd21f']},
 ct:{nm:'Challenge Tour',city:'Leicester',n:64,pr:CT,ft:[5,5,5,5,5,5],cost:100,type:'ct',col:['#4b3a1e','#ffd21f'],desc:'Másodosztály. A szezon két legjobbja versenyengedélyt kap.'},
 uko:{nm:'Brit Open',city:'Minehead',n:128,open:1,pr:K([1,2.5,5,10,15,30,60,120]),ft:[6,6,10,10,10,11,11],cost:500,type:'open',rk:1,tv:1,col:['#7a1530','#ffe27a'],desc:'Nyílt torna: engedély nélkül is nevezhetsz, minden kört újrasorsolnak.'},
 pl:{nm:'Premier League',city:'nyolc város',league:1,n:8,pr:K([70,80,90,95,110,170,350]),ft:[6,10,11],cost:1500,type:'pl',tv:1,col:['#4a1259','#ffb6ec'],desc:'Meghívásos torna: a világranglista első négye és négy szabadkártyás. Körmérkőzés, majd négyes döntő.'},
 hul:{nm:'Magyar Szuperliga',city:'Budapest',league:1,n:8,pr:[300,400,500,600,1000,2000,5000],ft:[5,6,7],cost:0,type:'hul',tv:1,col:['#17513a','#ffd9d2'],desc:'Nyolcfős hazai bajnokság: hét forduló, majd elődöntő és döntő.'},
 et1:{nm:'Müncheni Nagydíj',city:'München',n:64,pr:ET,ft:[6,6,6,6,7,8],cost:500,type:'top',rk:1,col:['#1d4d8f','#ffe27a']},
 et2:{nm:'Prágai Open',city:'Prága',n:64,pr:ET,ft:[6,6,6,6,7,8],cost:450,type:'top',rk:1,col:['#6b2320','#ffd7a0']},
 et3:{nm:'Budapest Open',city:'Budapest',n:64,pr:ET,ft:[6,6,6,6,7,8],cost:100,type:'top',rk:1,home:1,tv:1,col:['#17513a','#ffd9d2'],desc:'Hazai torna: magyar játékosként szabadkártyát kapsz.'},
 et4:{nm:'Antwerpeni Trófea',city:'Antwerpen',n:64,pr:ET,ft:[6,6,6,6,7,8],cost:500,type:'top',rk:1,col:['#3d3a12','#ffe95c']},
 wmp:{nm:'Blackpooli Matchplay',city:'Blackpool',n:32,pr:K([10,15,30,50,100,200]),ft:[10,11,16,17,18],cost:900,type:'top',rk:1,tv:1,col:['#8a2a0c','#ffd98a'],desc:'A nyár legrangosabb tornája, hosszú legmeccsekkel.'},
 wgp:{nm:'Leicesteri Duplakezdő',city:'Leicester',n:32,pr:K([7.5,12.5,20,40,60,120]),ft:[3,3,3,3,3],sets:[2,3,3,5,5],di:1,cost:900,type:'top',rk:1,tv:1,col:['#0d3f63','#ffb35c'],desc:'Itt a legeket is duplával kell nyitni, nem csak zárni.'},
 euc:{nm:'Európa-bajnokság',city:'Dortmund',n:32,pr:K([7.5,12.5,20,40,60,120]),ft:[6,10,10,11,11],cost:900,type:'top',rk:1,tv:1,col:['#1b2f86','#ffe95c']},
 gs:{nm:'Wolverhamptoni Nagydíj',city:'Wolverhampton',n:32,pr:K([7.5,12.25,25,50,70,150]),ft:[5,10,16,16,16],cost:900,type:'top',rk:1,tv:1,col:['#5a4205','#fff0b0']},
 pcf:{nm:'Mineheadi Döntő',city:'Minehead',n:64,pr:K([3,6.5,10,20,30,60,120]),ft:[6,6,10,10,11,11],cost:700,type:'top',rk:1,tv:1,col:['#0f4d2e','#c9ff9a']},
 wcq:{nm:'Vb-selejtező',city:'Budapest',n:32,pr:[0,0,0,0,0,0],ft:[6,6,6,6,7],cost:200,type:'wcq',col:['#0b4a52','#ffd21f'],desc:'Egyetlen kiadó hely van: a győztes kijut a világbajnokságra.'},
 wc:{nm:'Világbajnokság',city:'London',n:128,pr:K([15,25,35,60,100,200,400,1000]),ft:[3,3,3,3,3,3,3],sets:[3,3,4,4,5,6,7],cost:1500,type:'wc',rk:1,tv:1,col:['#7c0f16','#ffd21f'],desc:'Az év csúcsa: 128 játékos, szettek, egymillió font a győztesnek.'}
};
for(const k in T)T[k].k=k;
const CAL=[['jan.','qs'],['jan.','mas','ct'],['feb.','pc','ct'],['feb.','pc'],['márc.','uko'],['márc–ápr.','pl','hul'],['ápr.','et1','ct'],['máj.','pc'],['máj.','et2','ct'],['jún.','et3'],['jún.','pc','ct'],['júl.','wmp'],['aug.','pc'],['szept.','et4','ct'],['okt.','wgp'],['okt.','pc'],['okt.','euc'],['nov.','gs'],['nov.','pcf'],['nov.','wcq'],['dec.','wc']];
const MAIN=CAL.map(c=>c.slice(1).map(k=>T[k]).find(t=>t.rk));

/* ranglista: kétéves gördülő pénzdíj */
function money(C,p){
  let s=0;for(const i in p.m[0])s+=p.m[0][i];for(const i in p.m[1])s+=p.m[1][i];
  for(const i in p.m[2])if(+i>=C.slot)s+=p.m[2][i];return s;
}
const me=C=>C.P[0],P=(C,id)=>C.P[id];
function ranking(C){
  const l=C.P.filter(p=>p.tour||money(C,p)>0||p.id===0).map(p=>({id:p.id,$:money(C,p)}));
  l.sort((a,b)=>b.$-a.$||(P(C,b.id).tour-P(C,a.id).tour)||P(C,b.id).avg-P(C,a.id).avg);return l;
}
const rankOf=(C,id=0)=>ranking(C).findIndex(r=>r.id===id)+1;
const ctRank=C=>C.P.filter(p=>!p.tour&&(p.ct>0||p.id===0)).sort((a,b)=>b.ct-a.ct);

/* Premier League-meghívók: a szezon elején dőlnek el. Első négy a ranglistáról, négy szabadkártya az előző szezon eredményei alapján */
const TVB=75000;
function form(C,p){
  let s=0;for(const i in p.m[1])s+=p.m[1][i];
  return s+TVB*C.hist.filter(h=>h[0]===C.year-1&&h[2]===p.nm&&T[h[1]].tv&&T[h[1]].rk).length;
}
function invites(C){
  if(C.pl&&C.pl.y===C.year)return C.pl;
  const rk=ranking(C).filter(r=>r.$>0),top=rk.slice(0,4).map(r=>r.id);
  const rest=rk.slice(4).map(r=>({id:r.id,f:form(C,P(C,r.id))})).sort((a,b)=>b.f-a.f);
  const i=rest.findIndex(r=>r.id===0);
  return C.pl={y:C.year,ids:[...top,...rest.slice(0,4).map(r=>r.id)],res:rest.filter(r=>r.id).slice(4,5).map(r=>r.id),how:top.includes(0)?'rank':i>=0&&i<4?'wild':'',pos:i+1,gap:i>=4?rest[3].f-rest[i].f:0};
}
function status(C,t){
  const r=rankOf(C),card=!!C.card,no=why=>({ok:false,why});
  switch(t.type){
    case'qs':return card?no('Már van versenyengedélyed.'):{ok:true};
    case'ct':return card?no('Csak engedély nélkülieknek.'):{ok:true};
    case'tour':return card?{ok:true}:no('Versenyengedély kell hozzá.');
    case'open':return{ok:true};
    case'hul':return{ok:true};
    case'pl':{const q=invites(C);return q.how?{ok:true,inv:q.how}:no('Idén nem kaptál meghívót.'+(q.pos?' A szabadkártyások rangsorában a '+q.pos+'. voltál, az első négy kap.':''));}
    case'top':if(t.home&&me(C).nat==='HUN')return{ok:true,wc:r>t.n};return r<=t.n&&money(C,me(C))>0?{ok:true}:no('A világranglista első '+t.n+' helyezettje indulhat. Te: '+r+'.');
    case'wcq':return r<=96&&money(C,me(C))>0?no('Ranglistáról már kijutottál a vb-re.'):{ok:true};
    case'wc':return(r<=96&&money(C,me(C))>0)||C.wcq===C.year?{ok:true}:no('Az első 96 közé kell kerülni, vagy megnyerni a selejtezőt.');
  }
}
function slotInfo(C,s=C.slot){
  const ts=CAL[s].slice(1).map(k=>T[k]);
  for(const t of ts){const q=status(C,t);if(q.ok)return{t,ok:true,wc:q.wc,inv:q.inv,month:CAL[s][0]};}
  const t=ts[0];return{t,ok:false,why:status(C,t).why,month:CAL[s][0]};
}

/* mezőny */
function field(C,t,withMe){
  const rk=ranking(C).map(r=>r.id).filter(id=>id),ch=shuffle(C.P.filter(p=>p.id&&!p.tour).map(p=>p.id)),tr=rk.filter(id=>P(C,id).tour);
  const n=t.n-(withMe?1:0);let f;
  if(t.type==='qs'||t.type==='ct')f=ch.slice(0,n);
  else if(t.type==='tour')f=tr.slice(0,n);
  else if(t.type==='open')f=[...tr.slice(0,96),...ch].slice(0,n);
  else if(t.type==='wc')f=[...tr.slice(0,96),...shuffle([...tr.slice(96),...ch])].slice(0,n);
  else if(t.type==='wcq')f=shuffle([...tr.slice(100),...ch]).slice(0,n);
  else if(t.type==='pl'){const q=invites(C),o=q.ids.filter(i=>i);f=(o.length<n?[...o,...q.res]:o).slice(0,n);}
  else if(t.type==='hul'){f=C.P.filter(p=>p.id&&p.nat==='HUN').sort((a,b)=>b.avg-a.avg).map(p=>p.id).slice(0,n);f=[...f,...ch.filter(i=>!f.includes(i))].slice(0,n);}
  else f=tr.slice(0,n);
  if(withMe)f.push(0);
  const ord=new Map(ranking(C).map((r,i)=>[r.id,i]));
  return f.sort((a,b)=>(ord.has(a)?ord.get(a):999)-(ord.has(b)?ord.get(b):999));
}
function bracket(f){
  let o=[0];while(o.length<f.length){const l=o.length*2-1;o=o.flatMap(x=>[x,l-x]);}
  const s=f.length>=64?32:Math.max(8,f.length/4),seeds=f.slice(0,s),rest=shuffle(f.slice(s));let j=0;
  return o.map(i=>i<s?seeds[i]:rest[j++]);
}
function sim(a,b,ft,sets){
  const pl=1/(1+Math.exp(-((a.avg-b.avg)+E.gauss()*4.5)*.062));
  const leg=()=>{let x=0,y=0;while(x<ft&&y<ft)rnd()<pl?x++:y++;return[x,y];};
  if(!sets)return leg();
  let x=0,y=0;while(x<sets&&y<sets){const l=leg();l[0]>l[1]?x++:y++;}return[x,y];
}
const F={s:.45,m:.7,l:1};
function fmt(C,t,r){
  const f=F[C.len]||1,q=x=>Math.max(2,Math.ceil(x*f));
  return t.sets?{legsTo:C.len==='s'?2:t.ft[r],setsTo:q(t.sets[r])}:{legsTo:q(t.ft[r]),setsTo:0};
}
function pay(C,t,id,amt){
  if(!amt)return;const p=P(C,id);
  if(t.rk)p.m[0][C.slot]=(p.m[0][C.slot]||0)+amt;
  if(t.type==='ct')p.ct+=amt;
  if(id===0){C.cash+=amt;C.won+=amt;C.yr.$+=amt;}
}
function start(C,t,withMe){
  const f=field(C,t,withMe);
  if(t.league){
    const o=shuffle(f.slice()),rounds=[];
    for(let r=0;r<7;r++){const g=[];for(let i=0;i<4;i++)g.push([o[i],o[7-i]]);rounds.push(g);o.splice(1,0,o.pop());}
    return{k:t.k,r:0,rounds,tab:f.map(id=>({id,w:0,l:0,d:0})),log:[],alive:f,done:false,me:withMe};
  }
  return{k:t.k,r:0,alive:t.open?shuffle(f):bracket(f),log:[],done:false,me:withMe};
}
const sorted=tab=>tab.slice().sort((a,b)=>b.w-a.w||b.d-a.d);
const pairs=t=>{if(t.rounds&&t.r<7)return t.rounds[t.r];const o=[];for(let i=0;i<t.alive.length;i+=2)o.push([t.alive[i],t.alive[i+1]]);return o;};
function roundName(t){
  if(t.rounds&&t.r<7)return(t.r+1)+'. forduló';
  return nameFor(t.alive.length,t.r);
}
const nameFor=(n,r)=>n===2?'Döntő':n===4?'Elődöntő':n===8?'Negyeddöntő':(r+1)+'. kör';
/* egy kör lejátszása; mine: [én, ellenfél] szett/legarány */
function round(C,t,mine){
  const d=T[t.k],res=[],lg=t.rounds&&t.r<7,nm=roundName(t),fi=t.rounds?(lg?0:t.r-6):t.r;
  const f=t.rounds?{legsTo:Math.max(2,Math.ceil(d.ft[fi]*(F[C.len]||1)))}:fmt(C,d,t.r);
  const nxt=[];
  for(const[a,b]of pairs(t)){
    let s;if(mine&&(a===0||b===0))s=a===0?mine:[mine[1],mine[0]];
    else s=sim(P(C,a),P(C,b),t.me?f.legsTo:d.ft[fi],t.me?f.setsTo:(d.sets||[])[fi]);
    res.push([a,b,s[0],s[1]]);
    const w=s[0]>s[1]?a:b,l=w===a?b:a;
    if(lg){const W=t.tab.find(x=>x.id===w),L=t.tab.find(x=>x.id===l),q=Math.abs(s[0]-s[1]);W.w++;W.d+=q;L.l++;L.d-=q;}
    else{nxt.push(w);const pr=t.rounds?d.pr[4+t.r-7]:d.pr[t.r];pay(C,d,l,pr);if(l===0)t.out={nm,pr};}
  }
  if(d.open)shuffle(nxt);
  t.log.push({nm,res});t.r++;
  if(lg){
    if(t.r===7){const o=sorted(t.tab).map(x=>x.id);for(let i=4;i<8;i++){pay(C,d,o[i],d.pr[7-i]);if(o[i]===0)t.out={nm:(i+1)+'. hely az alapszakaszban',pr:d.pr[7-i]};}t.alive=[o[0],o[3],o[1],o[2]];}
    return;
  }
  t.alive=nxt;
  if(d.stop&&nxt.length===d.stop){
    t.done=true;
    if(nxt.includes(0)){t.out={nm:'Versenyengedély',pr:0,win:1};if(d.k==='qs'){C.card={until:C.year+1};me(C).tour=true;}}
  }else if(nxt.length===1){
    t.done=true;t.champ=nxt[0];const pr=d.pr[d.pr.length-1];pay(C,d,nxt[0],pr);P(C,nxt[0]).ti++;
    C.hist.push([C.year,d.k,nxt[0]===0?me(C).nm:P(C,nxt[0]).nm]);
    if(nxt[0]===0){t.out={nm:'Győztes',pr,win:1};C.titles.push([C.year,d.k]);C.yr.ti++;if(d.k==='wcq')C.wcq=C.year;}
  }
}
const inIt=t=>t.me&&!t.done&&(t.rounds&&t.r<7||t.alive.includes(0));
function opp(C,t){
  if(!inIt(t))return null;
  const p=pairs(t).find(x=>x[0]===0||x[1]===0),d=T[t.k],id=p[0]===0?p[1]:p[0];
  const f=t.rounds?{legsTo:Math.max(2,Math.ceil(d.ft[t.r<7?0:t.r-6]*(F[C.len]||1))),setsTo:0}:fmt(C,d,t.r);
  const ko=!(t.rounds&&t.r<7);
  return{id,round:roundName(t),...f,doubleIn:!!d.di,win:ko?(t.rounds?d.pr[4+t.r-6]:d.pr[t.r+1]):0};
}
const finish=(C,t)=>{while(!t.done)round(C,t);};

function enter(C){const i=slotInfo(C);C.cash-=i.t.cost;C.t=start(C,i.t,true);C.yr.ev++;}
function closeSlot(C){
  for(const k of CAL[C.slot].slice(1)){
    if(C.t&&C.t.k===k)continue;const t=T[k];
    if(t.rk||t.type==='ct'||k==='pl')finish(C,start(C,t,false));
  }
  if(C.t){const o=C.t.out;C.res.push([C.year,C.slot,C.t.k,o?o.nm:'–',o?o.pr:0]);}
  else C.res.push([C.year,C.slot,null]);
  C.t=null;C.slot++;
  if(C.slot>=CAL.length)seasonEnd(C);
}
function seasonEnd(C){
  const rk=ranking(C),mine=rk.findIndex(r=>r.id===0)+1,sum={year:C.year,rank:mine,...C.yr,top:rk.slice(0,5).map(r=>[P(C,r.id).nm,r.$]),card:'none'};
  if(C.card&&C.year>=C.card.until){if(mine<=64){C.card.until=C.year+1;sum.card='kept';}else{C.card=null;sum.card='lost';}}
  else if(C.card)sum.card='has';
  else if(C.P[0].ct>0&&ctRank(C).findIndex(p=>p.id===0)<2){C.card={until:C.year+2};sum.card='ct';}
  me(C).tour=!!C.card;
  sum.spons=C.card?(mine<=8?60000:mine<=16?30000:mine<=32?12000:mine<=64?5000:1500):500;C.cash+=sum.spons;
  const ai=rk.filter(r=>r.id&&P(C,r.id).tour).map(r=>P(C,r.id));
  for(const p of ai.slice(-24)){p.tour=false;p.m=[{},{},{}];}
  C.P.filter(p=>p.id&&!p.tour).sort((a,b)=>b.avg+b.ct/500-a.avg-a.ct/500).slice(0,24).forEach(p=>{p.tour=true;p.m=[{},{},{}];});
  C.P.forEach((p,i)=>{
    p.ct=0;p.m=[{},p.m[0],p.m[1]];
    if(i)p.avg=+clamp(p.avg+(p.base-p.avg)*.15+E.gauss()*1.2,64,104).toFixed(1);
  });
  C.years.push({y:C.year,rank:mine,$:C.yr.$,ti:C.yr.ti,w:C.yr.w,l:C.yr.l,avg:C.yr.d?C.yr.p/C.yr.d*3:0});
  C.year++;C.slot=0;sum.pl=invites(C).how;C.yr=yr();C.sum=sum;C.hist=C.hist.slice(-120);C.res=C.res.filter(r=>r[0]>=C.year-1);
}
const yr=()=>({$:0,ti:0,w:0,l:0,p:0,d:0,ev:0});
/* a valódi kétéves pénzdíj elosztása a ranglistás tornák között, hogy szezon közben fokozatosan évüljön el */
const PURSE=MAIN.map(t=>t?t.pr.reduce((a,x)=>a+x,0):0),PSUM=PURSE.reduce((a,x)=>a+x,0);
function past(p,sum){
  const half=Math.round(sum/2);p.m=[{},{},{}];
  for(const y of[1,2]){const all=y===1?half:sum-half;let left=all;PURSE.forEach((w,i)=>{if(!w)return;const v=i===PURSE.length-1?left:Math.round(all*w/PSUM);if(v)p.m[y][i]=v;left-=v;});}
}
const mk=(r,i)=>{const p={id:i+1,nm:r.nm,nat:r.nat,nick:r.nick,avg:r.avg,base:r.avg,tour:i<128,ct:0,ti:0};past(p,r.$);return p;};
const CHAMPS=[[2025,'wc','Luke Littler'],[2026,'wc','Luke Littler']];
function create(o){
  const pl=[{id:0,nm:o.nm,nick:o.nick,nat:o.nat,avg:70,tour:false,m:[{},{},{}],ct:0,ti:0},...ROSTER.map(mk)];
  return{pv:2,P:pl,year:2027,slot:0,cash:1500,won:0,len:o.len||'s',card:null,wcq:0,t:null,yr:yr(),years:[],titles:[],hist:CHAMPS.slice(),res:[],gear:[0,0,0],sum:null};
}
/* régi mentés: a kitalált mezőny helyére erősorrendben a valódi játékosok kerülnek, a saját eredmények maradnak */
function migrate(C){
  if(C.pv===2)return false;
  const rk=C.P.filter(p=>p.id).sort((a,b)=>b.tour-a.tour||money(C,b)-money(C,a)||b.avg-a.avg),mine=me(C).nm;
  rk.forEach((p,i)=>{const n=mk(ROSTER[i],i);n.id=p.id;n.tour=p.tour;n.ct=p.ct;C.P[p.id]=n;});
  C.hist=[...CHAMPS,...C.hist.filter(h=>h[2]===mine)];if(C.sum)C.sum.top=ranking(C).slice(0,5).map(r=>[P(C,r.id).nm,r.$]);
  C.pv=2;return true;
}
const GEAR=[
 {nm:'Nyilak',ds:'Kisebb oldalirányú hiba',lv:['Kocsmai sárgaréz','80% volfrám, 23 g','90% volfrám, 22 g','95% volfrám, saját széria'],pr:[0,2500,15000,80000],f:[1,.92,.85,.78]},
 {nm:'Edző',ds:'Kevésbé bünteti a rossz tempót',lv:['Nincs edző','Klubedző, heti egy óra','Volt profi','Teljes stáb'],pr:[0,4000,22000,110000],f:[1,.92,.85,.78]},
 {nm:'Mentális tréning',ds:'Kisebb kézremegés kiszállónál',lv:['Semmi','Légzőgyakorlatok','Sportpszichológus','Állandó mentális stáb'],pr:[0,3000,16000,70000],f:[1,.75,.55,.35]}];
const X={invites,ROSTER,migrate,T,CAL,GEAR,create,ranking,rankOf,ctRank,money,slotInfo,status,enter,closeSlot,round,opp,inIt,finish,roundName,sorted,pairs,start,fmt,P,me};
if(typeof module!=='undefined')module.exports=X;else root.X=X;
})(this);

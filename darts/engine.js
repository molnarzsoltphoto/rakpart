/* Kilencnyilas – szabálymotor: tábla, 501, kiszállók, gépi dobás */
(function(root){
'use strict';
const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const R={bull:6.35,outer:15.9,t1:99,t2:107,d1:162,d2:170,board:225};

/* x jobbra, y felfelé, milliméterben a tábla közepétől */
function hit(x,y){
  const r=Math.hypot(x,y);
  if(r<=R.bull)return{l:'Bull',v:50,m:2,n:25,r};
  if(r<=R.outer)return{l:'25',v:25,m:1,n:25,r};
  if(r>R.d2)return{l:'0',v:0,m:0,n:0,r};
  const a=(Math.atan2(x,y)*180/Math.PI+369)%360,n=ORDER[Math.floor(a/18)];
  const m=r>=R.d1?2:(r>=R.t1&&r<=R.t2)?3:1;
  return{l:(m===3?'T':m===2?'D':'')+n,v:n*m,m,n,r};
}
function pos(t){
  if(t==='Bull'||t==='25')return[0,t==='25'?11:0];
  const m=t[0]==='T'?3:t[0]==='D'?2:1,n=+t.replace(/\D/g,''),a=ORDER.indexOf(n)*Math.PI/10,r=m===3?103:m===2?166:134;
  return[Math.sin(a)*r,Math.cos(a)*r];
}

/* kiszállók: a legkisebb „nehézségű” út */
const DC={20:1,16:1,18:1.4,12:1.4,10:1.5,8:1.3,4:1.6,14:1.6,6:1.8,2:3,1:3.4};
const TC={20:2.5,19:3,18:3.5,17:3.6};
const SEG=[];
for(let n=20;n;n--){SEG.push(['T'+n,3*n,TC[n]||(n>13?3.8:n>9?4:5.2)]);SEG.push([''+n,n,1]);}
SEG.push(['25',25,4],['Bull',50,5]);
const memo={};
function path(rem,n){
  const k=rem*4+n;if(k in memo)return memo[k];
  let best=null;
  if(n>0&&rem>=2&&rem<=170){
    if(rem===50)best={c:7.4,p:['Bull']};
    if(rem<=40&&rem%2===0)best={c:2.2+(DC[rem/2]||2.3),p:['D'+rem/2]};
    if(n>1)for(const[l,v,c]of SEG){
      if(rem-v<2)continue;const q=path(rem-v,n-1);if(!q)continue;
      const cc=2.2+c+q.c;if(!best||cc<best.c-1e-9)best={c:cc,p:[l,...q.p]};
    }
  }
  return memo[k]=best;
}
const checkout=(rem,n=3)=>{const q=path(rem,n);return q?q.p:null;};
/* legfeljebb k eltérő kiszálló út, a legjobbal az élen; mind más nyíllal indul */
const omemo={};
function options(rem,n=3,k=3){
  const key=rem+'/'+n+'/'+k;if(omemo[key])return omemo[key];
  const b=path(rem,n);if(!b)return omemo[key]=[];
  const all=[],val=l=>l==='Bull'?50:parseInt(l.replace(/\D/g,''),10)*(l[0]==='T'?3:1),rec=(r,m,pre,c)=>{
    if(r===50)all.push({c:c+7.4,p:[...pre,'Bull']});
    if(r<=40&&r%2===0)all.push({c:c+2.2+(DC[r/2]||2.3),p:[...pre,'D'+r/2]});
    if(m>1)for(const[l,v,q]of SEG)if(r-v>=2&&r-v<=110&&c+q<b.c+3)rec(r-v,m-1,[...pre,l],c+2.2+q);
  };
  rec(rem,Math.max(b.p.length,rem===50?1:0),[],0);
  /* a nagyobb értékű nyíl megy előre, mint a tévében; a sorrend önmagában nem új út */
  const id=p=>p.slice(0,-1).sort().join()+'|'+p[p.length-1],out=[b.p],seen=new Set([id(b.p)]);
  all.sort((x,y)=>x.c-y.c);
  if(b.p.length>1)for(const q of all){if(out.length>=k||q.c>b.c+2.6)break;const i=id(q.p);if(seen.has(i))continue;seen.add(i);out.push([...q.p.slice(0,-1).sort((x,y)=>val(y)-val(x)),q.p[q.p.length-1]]);}
  return omemo[key]=out;
}
/* kilencnyilas: legalább egy teljes kör után megvan-e még az esély; a hátralévő nyilak útja */
function run(rem,k){
  if(k<=3)return checkout(rem,k);
  if(rem>60*(k-3)+170)return null;
  for(const[l,v]of[['T20',60],['T19',57],['T18',54],['T17',51],['Bull',50]]){const p=run(rem-v,k-1);if(p)return[l,...p];}
  return null;
}
function nine(M,t){
  const d=M.ld[t];if(d<3||d>8||!M.rem[t]||M.over)return null;
  const p=run(M.rem[t],9-d);if(!p)return null;
  const h=(M.log&&M.log[t]||[]).slice();while(h.length<d)h.unshift('✓');
  return{hit:h,need:p,left:9-d};
}
function aiTarget(rem,left,needOpen){
  if(needOpen)return'D20';
  const p=checkout(rem,left);if(p)return p[0];
  if(rem>=230||(rem>170&&left>1))return'T20';
  const c=q=>q<2?99:(path(q,3)||{c:q>170?20+(q-170)/60:22}).c;
  let b='T20',bc=1e9;
  for(let n=20;n;n--){
    if(rem-3*n>=2){const s=.42*c(rem-3*n)+.58*c(rem-n)-n*.12;if(s<bc)bc=s,b='T'+n;}
    if(rem<=62&&rem-n>=2){const s=c(rem-n)+.4;if(s<bc)bc=s,b=''+n;}
  }
  return b;
}
let spare=null;
function gauss(){
  if(spare!==null){const s=spare;spare=null;return s;}
  const u=Math.sqrt(-2*Math.log(1-Math.random())),v=2*Math.PI*Math.random();
  spare=u*Math.sin(v);return u*Math.cos(v);
}
function aiThrow(rem,left,needOpen,sigma){
  const t=aiTarget(rem,left,needOpen),[x,y]=pos(t);
  return{t,x:x+gauss()*sigma,y:y+gauss()*sigma};
}

/* meccs */
const newStats=()=>({darts:0,pts:0,f9d:0,f9p:0,dAtt:0,dHit:0,s180:0,s140:0,s100:0,hi:0,best:0,legs:0});
function newMatch(o){
  return{names:o.names,legsTo:o.legsTo,setsTo:o.setsTo||1,doubleIn:!!o.doubleIn,rem:[501,501],open:[!o.doubleIn,!o.doubleIn],
    legs:[0,0],sets:[0,0],tot:[0,0],turn:o.first||0,legStart:o.first||0,setStart:o.first||0,ld:[0,0],visit:[],vs:0,from:501,vOpen:!o.doubleIn,log:[[],[]],
    st:[newStats(),newStats()],over:false,win:-1};
}
function dart(M,h){
  const t=M.turn,s=M.st[t],rem=M.rem[t];
  if(!M.visit.length){M.from=rem;M.vs=0;M.vOpen=M.open[t];}
  let v=h.v;
  if(!M.open[t]){if(h.m===2)M.open[t]=true;else v=0;}
  if((rem<=40&&rem%2===0)||(rem===50&&h.r<45))s.dAtt++;
  s.darts++;M.ld[t]++;
  const f9=M.ld[t]<=9;if(f9)s.f9d++;
  M.visit.push(h.l);(M.log=M.log||[[],[]])[t].push(h.l);
  const ns=rem-v;
  if(ns<0||ns===1||(ns===0&&h.m!==2)){
    M.rem[t]=M.from;M.open[t]=M.vOpen;s.pts-=M.vs;if(f9)s.f9p-=M.vs;M.vs=0;
    return{end:true,bust:true,score:0};
  }
  M.rem[t]=ns;M.vs+=v;s.pts+=v;if(f9)s.f9p+=v;
  if(ns===0){
    s.dHit++;s.legs++;s.hi=Math.max(s.hi,M.from);if(!s.best||M.ld[t]<s.best)s.best=M.ld[t];if(M.ld[t]===9)s.nine=(s.nine||0)+1;
    tally(s,M.vs);
    M.legs[t]++;M.tot[t]++;
    const r={end:true,leg:true,score:M.vs,checkout:M.from,darts:M.ld[t],legNo:M.legs[0]+M.legs[1]};
    if(M.legs[t]>=M.legsTo){r.set=true;M.sets[t]++;if(M.sets[t]>=M.setsTo){r.match=true;M.over=true;M.win=t;}}
    r.setNo=M.sets[0]+M.sets[1];
    return r;
  }
  if(M.visit.length===3){tally(s,M.vs);return{end:true,score:M.vs};}
  return{end:false,score:M.vs};
}
function tally(s,v){if(v===180)s.s180++;else if(v>=140)s.s140++;else if(v>=100)s.s100++;}
/* a dobáskör lezárása: következő játékos, vagy új leg/szett */
function next(M){
  const legDone=M.rem[0]===0||M.rem[1]===0;
  M.visit=[];M.vs=0;
  if(M.over)return;
  if(!legDone){M.turn^=1;return;}
  if(M.legs[0]>=M.legsTo||M.legs[1]>=M.legsTo){M.legs=[0,0];M.setStart^=1;M.legStart=M.setStart;}
  else M.legStart^=1;
  M.turn=M.legStart;M.rem=[501,501];M.ld=[0,0];M.log=[[],[]];M.open=[!M.doubleIn,!M.doubleIn];
}
const avg=s=>s.darts?s.pts/s.darts*3:0;

/* háromnyilas átlag → szórás (mm); a tests/ szimulációjából illesztve */
const SIG=[[27.2,40],[32.2,32],[36.3,27],[41.1,23],[46.2,20],[50.3,18],[55.8,16],[60.6,14.5],[66.5,13],[70.9,12],[75.5,11],[81.6,10],[86.2,9.2],[89.9,8.5],[95.7,7.8],[99.2,7.2],[104.6,6.6],[109.2,6],[115.2,5.4]];
function sigmaFor(a){
  if(a<=SIG[0][0])return SIG[0][1];
  for(let i=1;i<SIG.length;i++)if(a<=SIG[i][0]){const[a0,s0]=SIG[i-1],[a1,s1]=SIG[i];return s0+(s1-s0)*(a-a0)/(a1-a0);}
  return SIG[SIG.length-1][1];
}
const E={ORDER,R,hit,pos,checkout,options,nine,aiTarget,aiThrow,gauss,newMatch,newStats,dart,next,avg,sigmaFor};
if(typeof module!=='undefined')module.exports=E;else root.E=E;
})(this);

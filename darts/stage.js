/* Kilencnyilas – színpad: rajzolás, nyilak, kamera, hangok */
(function(){
'use strict';
const cv=document.getElementById('c'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,D=1,bg,bd,crowd=[],dirty=true;
const V={cx:0,cy:0,k:1,menu:true,col:['#0b4a52','#ffd21f'],darts:[],aim:null,held:null,fly:[],cam:{x:0,y:0,z:1},to:{x:0,y:0,z:1},cheer:0,marks:null};
const TAU=Math.PI*2;
const mix=(h,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(h),y=p(b);return'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t))+')';};

function size(){
  W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;
  const port=W/H<1.1,low=!port&&H<560;
  const dia=port?Math.min(W*.95,H*.62):Math.min(H*(low?.88:.84),W*.6);
  V.k=dia/450;V.cx=W/2;V.cy=port?Math.max(dia/2+64,H*.4):H*(low?.5:.47);
  if(V.menu){V.k=Math.max(W,H)*.86/450;V.cx=port?W*.95:W*.86;V.cy=H*.52;}
  document.documentElement.style.setProperty('--under',Math.round(V.cy+V.k*225*1.13+6)+'px');
  board();back();
}
function sector(c,r0,r1,i,f){const a=(i*18-99)*Math.PI/180,b=a+Math.PI/10;c.beginPath();c.arc(0,0,r1,a,b);c.arc(0,0,r0,b,a,true);c.closePath();c.fillStyle=f;c.fill();}
function board(){
  const s=V.k*D*1.35,n=Math.ceil(470*s);bd=document.createElement('canvas');bd.width=bd.height=n;const c=bd.getContext('2d');c.translate(n/2,n/2);c.scale(s,s);
  c.fillStyle='#141615';c.beginPath();c.arc(0,0,225,0,TAU);c.fill();
  const R=E.R;
  for(let i=0;i<20;i++){
    const o=i%2;sector(c,R.outer,R.t1,i,o?'#e9dcb9':'#191a19');sector(c,R.t2,R.d1,i,o?'#e9dcb9':'#191a19');
    const q=o?'#157a45':'#c42a2a';sector(c,R.t1,R.t2,i,q);sector(c,R.d1,R.d2,i,q);
  }
  /* szizál szemcse */
  for(let i=0;i<5200;i++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*R.d2;c.fillStyle=Math.random()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.055)';c.fillRect(Math.cos(a)*r,Math.sin(a)*r,1,1);}
  c.fillStyle='#157a45';c.beginPath();c.arc(0,0,R.outer,0,TAU);c.fill();c.fillStyle='#c42a2a';c.beginPath();c.arc(0,0,R.bull,0,TAU);c.fill();
  c.strokeStyle='#cfd3d1';c.lineWidth=.9;
  for(const r of[R.bull,R.outer,R.t1,R.t2,R.d1,R.d2]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();}
  for(let i=0;i<20;i++){const a=(i*18-99)*Math.PI/180;c.beginPath();c.moveTo(Math.cos(a)*R.outer,Math.sin(a)*R.outer);c.lineTo(Math.cos(a)*(R.d2+3),Math.sin(a)*(R.d2+3));c.stroke();}
  c.fillStyle='#f3f3ee';c.font='600 25px "Saira Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';
  E.ORDER.forEach((v,i)=>{const a=(i*18-90)*Math.PI/180;c.fillText(v,Math.cos(a)*197,Math.sin(a)*197+1.5);});
  const l=c.createRadialGradient(-40,-90,30,0,0,235);l.addColorStop(0,'rgba(255,250,225,.13)');l.addColorStop(.6,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(0,0,0,.3)');c.fillStyle=l;c.beginPath();c.arc(0,0,225,0,TAU);c.fill();
}
function back(){
  bg=document.createElement('canvas');bg.width=W*D;bg.height=H*D;const c=bg.getContext('2d');c.scale(D,D);
  const[a,b]=V.col,dk='#04181b';c.fillStyle=a;c.fillRect(0,0,W,H);
  /* a LED-fal a tábla húsz szeletét folytatja */
  c.save();c.translate(V.cx,V.cy);const far=Math.hypot(W,H);
  for(let i=0;i<20;i++)sector(c,0,far,i,i%2?mix(a,dk,.34):a);
  const step=V.k*225*1.42;if(!V.menu)for(let i=0;i<20;i++)sector(c,step,step+V.k*17,i,i%2?b:mix(a,b,.28));
  c.restore();
  const v=c.createLinearGradient(0,0,0,H);v.addColorStop(0,'rgba(4,20,23,.5)');v.addColorStop(.3,'rgba(4,20,23,0)');v.addColorStop(.72,'rgba(4,20,23,.05)');v.addColorStop(1,'rgba(4,20,23,.85)');c.fillStyle=v;c.fillRect(0,0,W,H);
  /* megvilágító gyűrű */
  const r=V.k*225;c.save();c.translate(V.cx,V.cy);c.fillStyle='#0b1112';c.beginPath();c.arc(0,0,r*1.13,0,TAU);c.fill();
  c.shadowColor='#fff6d8';c.shadowBlur=26;c.strokeStyle='#fffaf0';c.lineWidth=r*.022;c.beginPath();c.arc(0,0,r*1.075,0,TAU);c.stroke();c.restore();
  crowd=[];if(!V.menu){const u=Math.max(26,H*.052);for(let row=0;row<2;row++)for(let x=-u;x<W+u;x+=u*1.12)crowd.push({x:x+(row?u*.55:0)+Math.random()*8,y:H-u*(row?.1:.62)+Math.random()*7,r:u*(.36+Math.random()*.07),p:Math.random()*6,up:Math.random()<.5,sg:Math.random()<.075,c:row?'#020d0f':'#06191c'});}
  dirty=true;
}
const sx=x=>V.cx+x*V.k,sy=y=>V.cy-y*V.k;
/* nyíl: hegy a (x,y) képpontban, a vége a néző felé */
function dartAt(x,y,s,tx,ty,col){
  const L=Math.hypot(tx,ty)||1,ux=tx/L,uy=ty/L,nx=-uy,ny=ux,q=(d,w)=>[x+ux*d*s+nx*w*s,y+uy*d*s+ny*w*s];
  const poly=(f,...p)=>{g.fillStyle=f;g.beginPath();p.forEach((z,i)=>i?g.lineTo(...z):g.moveTo(...z));g.closePath();g.fill();};
  poly('#dfe5e4',q(0,0),q(9,.8),q(9,-.8));
  poly('#8d989a',q(8,1.3),q(12,2.5),q(26,3),q(28,1.8),q(28,-1.8),q(26,-3),q(12,-2.5),q(8,-1.3));
  poly('#c9d1d1',q(9,.9),q(26,1.5),q(26,.1),q(9,-.1));
  g.strokeStyle='#4b5557';g.lineWidth=.6*s;for(let d=13;d<26;d+=2.2){g.beginPath();g.moveTo(...q(d,2.6));g.lineTo(...q(d,-2.6));g.stroke();}
  poly('#1b1d1d',q(28,1.4),q(38,1.4),q(38,-1.4),q(28,-1.4));
  poly(col[0],q(35,.4),q(42,10),q(54,10),q(51,.4));poly(col[1],q(35,-.4),q(42,-10),q(54,-10),q(51,-.4));
}
const COL=[['#ffd21f','#e0a800'],['#f4f4ef','#b9c4c2']];
function draw(now){
  g.setTransform(D,0,0,D,0,0);
  const c=V.cam;g.save();g.translate(W/2,H/2);g.scale(c.z,c.z);g.translate(-W/2-c.x*V.k,-H/2+c.y*V.k);
  if(c.z>1){g.fillStyle='#04181b';g.fillRect(-W,-H,3*W,3*H);}
  g.drawImage(bg,0,0,W,H);
  const s=470*V.k;g.drawImage(bd,V.cx-s/2,V.cy-s/2,s,s);
  if(V.menu&&(W<=900||W/H<1.1)){g.fillStyle='rgba(6,39,43,.8)';g.fillRect(0,0,W,H);}
  if(V.marks)for(const[x,y]of V.marks){g.fillStyle='rgba(255,210,31,.75)';g.strokeStyle='#10201f';g.lineWidth=.6;g.beginPath();g.arc(sx(x),sy(y),Math.max(2,2.1*V.k),0,TAU);g.fill();g.stroke();}
  for(const d of V.darts){g.save();g.globalAlpha=.28;g.strokeStyle='#000';g.lineWidth=3.4*V.k;g.lineCap='round';g.beginPath();g.moveTo(sx(d.x),sy(d.y));g.lineTo(sx(d.x)+(d.tx+16)*V.k,sy(d.y)+(d.ty+13)*V.k);g.stroke();g.restore();}
  for(const d of V.darts)dartAt(sx(d.x),sy(d.y),V.k*.94,d.tx,d.ty,COL[d.w]);
  if(V.aim){const x=sx(V.aim.x),y=sy(V.aim.y),r=5.5*V.k;for(const[w,col]of[[4.5,'rgba(0,0,0,.6)'],[2,'#fff']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);for(let i=0;i<4;i++){const a=i*TAU/4;g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a)*r*1.8,y+Math.sin(a)*r*1.8);}g.stroke();}
    if(V.aim.l){g.font='700 '+Math.max(15,11*V.k)+'px "Saira Condensed","Arial Narrow",sans-serif';g.textAlign='left';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='#10201f';g.strokeText(V.aim.l,x+r*2.2,y-r*1.7);g.fillStyle='#fff';g.fillText(V.aim.l,x+r*2.2,y-r*1.7);}}
  g.restore();
  crowdDraw(now);
  if(V.held)dartAt(V.held.x,V.held.y,V.k*2.3,.05,1,COL[0]);
  for(const f of V.fly){const t=f.t,e=1-(1-t)*(1-t),z=V.cam.z,X=W/2+(sx(f.x)-W/2-V.cam.x*V.k)*z,Y=H/2+(sy(f.y)-H/2+V.cam.y*V.k)*z;
    dartAt(f.x0+(X-f.x0)*e,f.y0+(Y-f.y0)*e-Math.sin(t*Math.PI)*H*.05,V.k*(2.3+(.94*z-2.3)*e),f.tx*t,40+(f.ty-40)*t,COL[f.w]);}
}
function crowdDraw(now){
  for(const p of crowd){
    const j=V.cheer>0&&!calm?Math.abs(Math.sin(now/150+p.p))*p.r*.55*Math.min(1,V.cheer):0,y=p.y-j;g.fillStyle=p.c;
    g.beginPath();g.arc(p.x,y-p.r*1.1,p.r*.62,0,TAU);g.fill();g.beginPath();g.ellipse(p.x,y+p.r*.9,p.r*1.15,p.r*1.35,0,0,TAU);g.fill();
    if(V.cheer>0&&p.up){g.strokeStyle=p.c;g.lineWidth=p.r*.34;g.lineCap='round';g.beginPath();g.moveTo(p.x-p.r*.8,y);g.lineTo(p.x-p.r*1.1,y-p.r*2.3);g.moveTo(p.x+p.r*.8,y);g.lineTo(p.x+p.r*1.1,y-p.r*2.3);g.stroke();}
    if(p.sg&&V.cheer>.2){const w=p.r*3.4,h=p.r*1.9;g.fillStyle='#f4f4ef';g.fillRect(p.x-w/2,y-p.r*4.4,w,h);g.fillStyle='#c42a2a';g.font='800 '+h*.86+'px "Saira Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('180',p.x,y-p.r*4.4+h*.55);}
  }
}
let last=0;
function loop(now){
  const dt=Math.min(50,now-last);last=now;let mv=dirty;dirty=false;
  if(V.tick&&V.tick(now))mv=true;
  for(const f of V.fly){f.t+=dt/f.ms;mv=true;}
  const dn=V.fly.filter(f=>f.t>=1);if(dn.length){V.fly=V.fly.filter(f=>f.t<1);for(const f of dn){V.darts.push({x:f.x,y:f.y,tx:f.tx,ty:f.ty,w:f.w});f.cb();}}
  for(const q of['x','y','z']){const d=V.to[q]-V.cam[q];if(Math.abs(d)>(q==='z'?.002:.2)){V.cam[q]+=calm?d:d*(1-Math.pow(.004,dt/1000));mv=true;}else V.cam[q]=V.to[q];}
  if(V.cheer>0){V.cheer-=dt/1900;mv=true;}
  if(mv)draw(now);requestAnimationFrame(loop);
}
V.throwTo=(x,y,w,from,ms)=>new Promise(cb=>{const f=from||{x:W*(.5+(Math.random()-.5)*.1),y:H*1.02};V.fly.push({x,y,w,x0:f.x,y0:f.y,t:0,ms:ms||300,tx:4+Math.random()*9-4.5,ty:33+Math.random()*9,cb});});
V.toBoard=(px,py)=>({x:(px-V.cx)/V.k,y:(V.cy-py)/V.k});
V.zoom=(x,y,z)=>{V.to=z?{x:x*(1-1/z)+((V.cx-W/2)/V.k)*(1-1/z),y:y*(1-1/z)+((H/2-V.cy)/V.k)*(1-1/z),z}:{x:0,y:0,z:1};dirty=true;};
V.dirty=()=>{dirty=true;};
V.scene=(menu,col)=>{V.menu=menu;V.col=col||V.col;V.darts=[];V.fly=[];V.marks=null;V.aim=V.held=null;V.cam={x:0,y:0,z:1};V.to={x:0,y:0,z:1};document.documentElement.style.setProperty('--ac',V.col[1]);size();};
V.h=()=>H;V.cv=cv;
addEventListener('resize',size);
document.fonts&&Promise.all([600,700,800].map(w=>document.fonts.load(w+' 20px "Saira Condensed"'))).then(size,size);
size();requestAnimationFrame(loop);

/* hang: minden szintetizált */
let A,out,noise,amb;const S={on:true,call:true};
S.init=()=>{
  if(A){if(A.state!=='running')A.resume().catch(()=>{});return;}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  A=new C();out=A.createGain();out.gain.value=S.on?.8:0;out.connect(A.destination);
  noise=A.createBuffer(1,A.sampleRate*3,A.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=.94*b+.06*(Math.random()*2-1);d[i]=b*3.2;}
  amb=A.createGain();amb.gain.value=0;const n=src(noise,true),f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=520;f.Q.value=.6;n.connect(f).connect(amb).connect(out);n.start();
};
const src=(b,l)=>{const s=A.createBufferSource();s.buffer=b;s.loop=!!l;return s;};
S.set=on=>{S.on=on;if(out)out.gain.setTargetAtTime(on?.8:0,A.currentTime,.05);if(!on)S.hush();};
S.hall=v=>{if(amb)amb.gain.setTargetAtTime(v,A.currentTime,.4);};
S.thud=()=>{if(!A)return;const t=A.currentTime,o=A.createOscillator(),v=A.createGain();o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(62,t+.07);v.gain.setValueAtTime(.55,t);v.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(v).connect(out);o.start(t);o.stop(t+.13);
  const n=src(noise),f=A.createBiquadFilter(),w=A.createGain();f.type='highpass';f.frequency.value=1500;w.gain.setValueAtTime(.7,t);w.gain.exponentialRampToValueAtTime(.001,t+.035);n.connect(f).connect(w).connect(out);n.start(t,Math.random()*2);n.stop(t+.05);};
S.cheer=(v,len)=>{V.cheer=Math.max(V.cheer,len*.62);if(!A)return;const t=A.currentTime;
  for(const[fr,q,a]of[[650,.8,1],[1250,1.4,.75],[2300,2,.4]]){const n=src(noise,true),f=A.createBiquadFilter(),w=A.createGain();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(fr*.8,t);f.frequency.linearRampToValueAtTime(fr*1.12,t+.35);f.frequency.linearRampToValueAtTime(fr*.85,t+len);w.gain.setValueAtTime(.0001,t);w.gain.linearRampToValueAtTime(v*a,t+.16);w.gain.setValueAtTime(v*a,t+len*.45);w.gain.exponentialRampToValueAtTime(.0005,t+len);n.connect(f).connect(w).connect(out);n.start(t,Math.random()*2);n.stop(t+len);}};
S.groan=()=>{if(!A)return;const t=A.currentTime,n=src(noise,true),f=A.createBiquadFilter(),w=A.createGain();f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(520,t);f.frequency.linearRampToValueAtTime(230,t+.9);w.gain.setValueAtTime(.0001,t);w.gain.linearRampToValueAtTime(.6,t+.15);w.gain.exponentialRampToValueAtTime(.001,t+1);n.connect(f).connect(w).connect(out);n.start(t);n.stop(t+1);};
S.fanfare=()=>{if(!A)return;const t=A.currentTime;[[0,196],[.16,247],[.32,294],[.48,392],[.8,330],[.96,392],[1.12,494]].forEach(([d,f],i)=>{for(const m of[1,1.5,2.005]){const o=A.createOscillator(),w=A.createGain(),l=A.createBiquadFilter();o.type='sawtooth';o.frequency.value=f*m/(m===1.5?1:1);l.type='lowpass';l.frequency.value=1500;const L=i===3||i===6?.55:.15;w.gain.setValueAtTime(.0001,t+d);w.gain.linearRampToValueAtTime(m===1?.12:.05,t+d+.02);w.gain.exponentialRampToValueAtTime(.001,t+d+L);o.connect(l).connect(w).connect(out);o.start(t+d);o.stop(t+d+L+.02);}});};
/* bemondó: a rendszer beszédhangja. iPaden az első megszólalást koppintásnak kell indítania, a hanglista pedig későn vagy üresen jön */
const sy_=window.speechSynthesis;let voice=null,open=false,cur=null,tm=0;
const vs=()=>{const l=(sy_&&sy_.getVoices()||[]).map(v=>({v,l:(v.lang||'').replace('_','-').toLowerCase(),n:v.name||''})),gb=l.filter(x=>x.l.startsWith('en-gb')),f=gb.find(x=>/\bmale|george|ryan|daniel|arthur/i.test(x.n)&&!/female/i.test(x.n))||gb[0]||l.find(x=>x.l.startsWith('en'));voice=f?f.v:null;};
if(sy_){vs();sy_.addEventListener&&sy_.addEventListener('voiceschanged',vs);}
S.unlock=()=>{if(open||!sy_||!S.on||!S.call)return;open=true;try{const u=new SpeechSynthesisUtterance('.');u.volume=0;u.lang='en-GB';cur=u;sy_.speak(u);}catch(e){}};
S.say=(t,big,cb)=>{
  if(!sy_||!cb&&(!S.on||!S.call))return;if(!voice)vs();clearTimeout(tm);
  const u=new SpeechSynthesisUtterance(t);if(voice)u.voice=voice;u.lang=voice?voice.lang.replace('_','-'):'en-GB';u.rate=big?.78:1;u.pitch=big?1.25:.95;
  if(cb){u.onstart=()=>cb(true);u.onerror=e=>cb(false,e.error);}
  cur=u;const go=()=>{try{sy_.resume();sy_.speak(u);}catch(e){}};
  /* a megszakítás utáni azonnali beszédet több tábletes böngésző elnyeli */
  if(sy_.speaking||sy_.pending){sy_.cancel();if(cb)go();else tm=setTimeout(go,90);}else go();
};
S.hush=()=>{clearTimeout(tm);if(sy_)sy_.cancel();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)S.hush();else if(A&&A.state!=='running')A.resume().catch(()=>{});});
window.V=V;window.Snd=S;
})();

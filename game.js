'use strict';
const $=i=>document.getElementById(i), rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cv=$('c'), g=cv.getContext('2d',{alpha:false});
const NIGHT=480; // 最終ボスが出るまでの秒数
const MAXW=5, MAXP=5;

/* ---------- セーブ（この端末の中だけ） ---------- */
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const save=Object.assign({coins:0,up:{},chars:['kozo'],char:'kozo',best:0,wins:0,mute:false},store.get('hyakki1')||{});
const persist=()=>store.set('hyakki1',save);

/* ---------- データ ---------- */
const CHARS={
  kozo:{n:'提灯小僧',w:'ofuda',hp:100,spd:1,atk:1,cost:0,d:'お札で始まる。くせがなく扱いやすい'},
  yumi:{n:'弓の巫女',w:'hamaya',hp:80,spd:1.12,atk:1.1,cost:300,d:'破魔矢で始まる。足が速く、体力は低め'},
  riki:{n:'力士',w:'shio',hp:150,spd:.9,atk:1.05,cost:600,d:'清めの塩で始まる。頑丈だが足は遅い'}
};
// 各数値は Lv1〜6、7番目は進化後
const W={
  ofuda:{n:'お札',ev:'千枚護符',need:'fude',d:'近くの妖怪を追いかける札を投げる',dmg:[11,13,15,18,21,25,27],cnt:[1,2,2,3,3,4,8],cd:[.95,.95,.85,.8,.72,.65,.5],pierce:[1,1,1,1,2,2,3]},
  onibi:{n:'守り火',ev:'狐火の大輪',need:'senko',d:'火の玉がまわりを回って焼く',dmg:[9,11,13,16,19,23,32],cnt:[2,2,3,4,4,5,9],r:[58,62,66,70,76,82,100]},
  hamaya:{n:'破魔矢',ev:'流鏑馬の矢',need:'geta',d:'進む向きへ、貫く矢を放つ',dmg:[20,24,28,34,40,48,62],cnt:[1,1,2,2,3,3,7],cd:[1.15,1.05,1,.92,.85,.78,.6],pierce:[4,5,6,7,8,10,99]},
  shio:{n:'清めの塩',ev:'大結界',need:'mamori',d:'まわりの妖怪を清め、足をにぶらせる',dmg:[5,7,9,11,14,17,30],r:[62,68,74,82,90,98,140]},
  taiko:{n:'陣太鼓',ev:'雷神太鼓',need:'sensu',d:'音の波で、まとめて押し返す',dmg:[16,20,25,31,38,46,72],cd:[3,2.8,2.6,2.4,2.2,2,1.3],r:[110,120,132,144,156,170,230]},
  kaminari:{n:'いかずち',ev:'鳴神',need:'neko',d:'妖怪の頭上に雷を落とす',dmg:[30,36,43,51,60,72,100],cnt:[1,2,2,3,4,5,10],cd:[2,1.9,1.8,1.7,1.6,1.5,1.05],r:[34,36,38,42,46,50,62]},
  koma:{n:'独楽',ev:'喧嘩独楽',need:'kasa',d:'画面の端で跳ね返りながら暴れる',dmg:[13,16,19,23,28,34,50],cnt:[1,1,2,2,3,3,6],cd:[3.6,3.4,3.3,3.1,3,2.8,2.4],dur:[3.2,3.5,3.8,4.1,4.4,4.8,5.5]},
  hanabi:{n:'花火玉',ev:'三尺玉',need:'onigiri',d:'群れに投げこみ、大きく爆発する',dmg:[24,30,36,44,54,66,105],cnt:[1,1,2,2,3,3,5],cd:[2.5,2.4,2.3,2.1,2,1.8,1.5],r:[52,56,60,66,72,80,115]}
};
const LBL={dmg:'威力',cnt:'数',cd:'間隔',pierce:'貫通',r:'範囲',dur:'時間'};
const PS={
  fude:{n:'筆',d:'攻撃力 +12%'},senko:{n:'線香',d:'攻撃の範囲 +9%'},geta:{n:'下駄',d:'足の速さ +8%'},mamori:{n:'お守り',d:'最大体力 +20'},
  sensu:{n:'扇子',d:'攻撃の間隔 -7%'},neko:{n:'招き猫',d:'拾える距離 +30%、小判 +10%'},kasa:{n:'編み笠',d:'受ける傷 -1.5'},onigiri:{n:'おにぎり',d:'毎秒 体力 +0.4'}
};
const PMAX=5;
const SHOP={atk:{n:'力の石段',d:'攻撃力 +5%',max:6,c:80},hp:{n:'長寿の御神水',d:'最大体力 +10',max:6,c:60},spd:{n:'韋駄天参り',d:'足の速さ +3%',max:4,c:80},xp:{n:'学びの絵馬',d:'経験 +6%',max:5,c:100},gold:{n:'商売繁盛',d:'小判 +15%',max:5,c:70},rr:{n:'引き直しのおみくじ',d:'引き直し +1回',max:3,c:120},rev:{n:'身代わり地蔵',d:'一度だけ復活する',max:1,c:500}};
const E={
  wisp:{hp:7,spd:46,r:10,dmg:5,xp:1},hito:{hp:15,spd:44,r:12,dmg:7,xp:1},kasa:{hp:24,spd:58,r:13,dmg:8,xp:2,hop:1},
  kitsu:{hp:20,spd:90,r:12,dmg:8,xp:2},chin:{hp:38,spd:54,r:14,dmg:10,xp:3},teru:{hp:28,spd:48,r:12,dmg:7,xp:3,shoot:1},nuri:{hp:170,spd:27,r:24,dmg:15,xp:10,heavy:1},
  nyudo:{n:'大入道',hp:1100,spd:42,r:38,dmg:18,boss:1},dokuro:{n:'がしゃどくろ',hp:3600,spd:44,r:44,dmg:20,boss:1},oni:{n:'大鬼',hp:13000,spd:50,r:50,dmg:25,boss:1}
};
// [種類, 出始め, 消える, 重み]
const WAVES=[['wisp',0,170,4],['hito',20,290,4],['kasa',75,400,3],['kitsu',140,999,2.4],['chin',190,999,3.4],['teru',170,999,.8],['nuri',230,999,.45]];
const BOSS=[[150,'nyudo'],[300,'dokuro'],[NIGHT,'oni']];

/* ---------- 音（すべて合成） ---------- */
let AC=null,out,nbuf,nextN=0,step16=0;const lastS={};
function audio(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();out.connect(AC.destination);
    nbuf=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null;return}}
  if(AC.state!=='running')AC.resume().catch(()=>{});
  out.gain.value=save.mute?0:.5;
}
function tone(f,f2,d,v,type='sine',at=0){const t=AC.currentTime+at,o=AC.createOscillator(),q=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(out);o.start(t);o.stop(t+d)}
function noise(d,v,fc,at=0){const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),q=AC.createGain();s.buffer=nbuf;b.type='bandpass';b.frequency.value=fc;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(q).connect(out);s.start(t);s.stop(t+d)}
const SFX={hit:()=>noise(.05,.16,1700),kill:()=>tone(330,90,.11,.1,'triangle'),gem:()=>tone(900+rnd(300),1500,.07,.05),hurt:()=>{tone(170,60,.2,.35,'sawtooth');noise(.1,.25,500)},
  lv:()=>[523,587,784,1047].forEach((f,i)=>tone(f,f,.28,.14,'triangle',i*.07)),pick:()=>{tone(660,660,.12,.15,'triangle');tone(990,990,.2,.12,'triangle',.07)},
  coin:()=>{tone(1200,1200,.06,.07,'square');tone(1600,1600,.1,.07,'square',.05)},drum:()=>{tone(150,45,.35,.55);noise(.05,.2,900)},bolt:()=>{noise(.3,.35,2600);tone(200,40,.2,.16,'sawtooth')},boom:()=>{noise(.38,.45,420);tone(110,35,.35,.4)},
  boss:()=>[0,.35,.7].forEach(a=>{tone(110,38,.45,.6,'sine',a)}),win:()=>[392,440,523,587,784,880,1047].forEach((f,i)=>tone(f,f,.7,.16,'triangle',i*.14)),lose:()=>[440,415,330,220].forEach((f,i)=>tone(f,f*.97,.6,.16,'triangle',i*.22))};
function sfx(n,gap=.04){if(!AC||save.mute||AC.state!=='running')return;const t=AC.currentTime;if(t-(lastS[n]||-9)<gap)return;lastS[n]=t;SFX[n]()}
const SCALE=[220,233.1,293.7,329.6,349.2,440,466.2,587.3]; // 都節音階
let mel=3;
function music(){
  if(!AC||save.mute||AC.state!=='running')return;
  if(nextN<AC.currentTime)nextN=AC.currentTime+.05;
  const hot=G.boss?1:0,dt=60/(hot?128:104)/4;
  while(nextN<AC.currentTime+.2){const s=step16%16,a=nextN-AC.currentTime;
    if(s===0||s===6||s===10||(hot&&s%4===2))tone(105,48,.22,.24,'sine',a);
    if(s===4||s===12)noise(.04,.07,1500,a);
    if(s%2===0&&Math.random()<.55){mel=clamp(mel+pick([-2,-1,-1,1,1,2]),0,7);tone(SCALE[mel],SCALE[mel]*.995,.5,.055,'triangle',a)}
    if(s===0)tone(SCALE[pick([0,2])]/2,109,1.1,.06,'triangle',a);
    step16++;nextN+=dt}
}

/* ---------- 画面サイズ ---------- */
let CW=390,CH=844,Z=1,DPR=1,VW=390,VH=844,veil;
function resize(){
  CW=innerWidth;CH=innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=CW*DPR;cv.height=CH*DPR;
  Z=Math.sqrt(CW*CH/(390*800));VW=CW/Z;VH=CH/Z;
  veil=mk(CW/4|0||1,CH/4|0||1);const q=veil.getContext('2d'),d=Math.hypot(veil.width,veil.height)/2,r=q.createRadialGradient(veil.width/2,veil.height/2,d*.18,veil.width/2,veil.height/2,d);
  r.addColorStop(0,'rgba(10,18,44,0)');r.addColorStop(.55,'rgba(10,18,44,.5)');r.addColorStop(1,'rgba(8,12,34,.9)');q.fillStyle=r;q.fillRect(0,0,veil.width,veil.height);
}
addEventListener('resize',resize);resize();
const GROUND=(()=>{const c=mk(512,512),q=c.getContext('2d');q.fillStyle='#35605a';q.fillRect(0,0,512,512);
  const blob=(x,y,r,col)=>{q.fillStyle=col;for(const ox of[-512,0,512])for(const oy of[-512,0,512]){q.beginPath();q.ellipse(x+ox,y+oy,r,r*.55,0,0,TAU);q.fill()}};
  for(let i=0;i<14;i++)blob(rnd(512),rnd(512),rnd(30,85),i%2?'#396760':'#305750');
  q.lineCap='round';q.lineWidth=2;for(let i=0;i<190;i++){const x=rnd(8,504),y=rnd(10,504);q.strokeStyle=pick(['#4a7c6b','#28494a','#5b8b74']);q.beginPath();q.moveTo(x-3,y);q.lineTo(x-4,y-6);q.moveTo(x,y);q.lineTo(x+1,y-8);q.moveTo(x+3,y);q.lineTo(x+6,y-5);q.stroke()}
  for(let i=0;i<16;i++){const x=rnd(10,500),y=rnd(10,500);q.fillStyle=pick(['#d98a8a','#d9cf9a']);for(let a=0;a<5;a++){q.beginPath();q.arc(x+Math.cos(a*1.257)*2.6,y+Math.sin(a*1.257)*2.6,1.8,0,TAU);q.fill()}}return c})();
const GL={lamp:glow(128,'rgba(255,186,92,.5)'),red:glow(64,'rgba(255,70,50,.55)'),cy:glow(40,'rgba(110,240,225,.5)')};

/* ---------- 状態 ---------- */
let G=null,state='title',clock=0;
const needXp=l=>Math.round(5+(l-1)*4.6+Math.max(0,l-12)*4+Math.max(0,l-24)*8);
function newGame(run){
  const c=CHARS[save.char],u=save.up;
  const p={char:save.char,x:0,y:0,fx:1,fy:0,face:1,hp:0,xp:0,lv:1,w:{[c.w]:1},ps:{},rr:1+(u.rr||0),rev:u.rev||0,inv:0,walk:0};
  G={t:0,p,en:[],bu:[],eb:[],it:[],fx:[],tx:[],kills:0,coins:0,pend:0,chest:0,bi:0,sp:0,ev:45,evn:0,cd:{},boss:null,shake:0,pulse:0,id:0,over:0};
  recalc();p.hp=p.max;
  if(run){Object.assign(p,run.p);p.x=p.y=0;p.inv=2;for(const k of['t','kills','coins','pend','chest','bi','ev','evn'])G[k]=run[k];recalc()}
  resetStick();setState('play');own();
  if(G.pend||G.chest)openLevel();
}
function recalc(){const p=G.p,c=CHARS[p.char],u=save.up,s=k=>p.ps[k]||0;
  const om=p.max||0;p.atk=c.atk*(1+(u.atk||0)*.05)*(1+s('fude')*.12);p.area=1+s('senko')*.09;p.spd=118*c.spd*(1+(u.spd||0)*.03)*(1+s('geta')*.08);
  p.max=c.hp+(u.hp||0)*10+s('mamori')*20;if(om&&p.max>om)p.hp+=p.max-om;p.haste=Math.pow(.93,s('sensu'));p.mag=52*(1+s('neko')*.3);p.gold=(1+(u.gold||0)*.15)*(1+s('neko')*.1);p.arm=s('kasa')*1.5;p.reg=s('onigiri')*.4;p.xpm=1+(u.xp||0)*.06}
function saveRun(){if(!G||G.over||!['play','level','paused'].includes(state))return;const o={p:G.p};for(const k of['t','kills','coins','pend','chest','bi','ev','evn'])o[k]=G[k];if(G.boss)o.bi=Math.max(0,G.bi-1);store.set('hyakki1run',o)}

/* ---------- 敵 ---------- */
const hpMul=()=>{const m=G.t/60;return 1+m*.24+m*m*.05};
function spawn(k,x,y,o){
  const p=G.p,d=E[k];if(x===undefined){const a=rnd(TAU),R=Math.hypot(VW,VH)/2+40;x=p.x+Math.cos(a)*R;y=p.y+Math.sin(a)*R}
  const h=d.hp*(d.boss?1:hpMul());const e=Object.assign({id:++G.id,k,d,x,y,r:d.r,hp:h,max:h,spd:d.spd*rnd(.9,1.1),kx:0,ky:0,fl:0,ph:rnd(9),hc:0,slow:0,o:0,ko:0,st:2.5,m:0},o);G.en.push(e);return e}
function spawner(dt){
  const t=G.t,m=t/60;
  if(G.bi<BOSS.length&&t>=BOSS[G.bi][0]){const k=BOSS[G.bi][1],b=spawn(k,G.p.x,G.p.y-Math.max(VH/2+60,300));G.boss=b;G.bi++;banner(k==='oni'?'大鬼 あらわる　倒せば夜明け':E[k].n+' あらわる');sfx('boss')}
  const final=G.boss&&G.boss.k==='oni',cap=Math.min(230,(16+m*27)*(final?.5:1)),rate=(1.7+m*1.35)*(G.boss?.55:1);
  G.sp+=dt*(G.en.length<cap*.5?rate*2:rate);
  while(G.sp>=1){G.sp--;if(G.en.length>=cap)continue;let s=0;const c=WAVES.filter(w=>t>=w[1]&&t<w[2]);for(const w of c)s+=w[3];let q=rnd(s);for(const w of c)if((q-=w[3])<=0){spawn(w[0]);break}}
  if(t>=G.ev&&t<NIGHT-15){G.ev+=50;const n=G.evn++,k=t<150?'wisp':t<300?'kasa':'chin';
    if(n%2===0){const N=Math.round(18+m*4),R=Math.hypot(VW,VH)/2+10;for(let i=0;i<N;i++){const a=i/N*TAU;spawn(k,G.p.x+Math.cos(a)*R,G.p.y+Math.sin(a)*R,{spd:36})}banner('囲まれた！')}
    else{const a=rnd(TAU),c=Math.cos(a),s=Math.sin(a),R=Math.hypot(VW,VH)/2+60;for(let i=0;i<26+m*3;i++){const b=i*17,o=(i%4-1.5)*32;spawn(pick(['hito','kasa','kitsu']),G.p.x-c*(R+b)-s*o,G.p.y-s*(R+b)+c*o,{par:[c*125,s*125],life:12+b/125})}banner('百鬼夜行が通る')}}
}
// 近傍探索用の格子
const CS=48;let grid=new Map();const key=(x,y)=>(Math.floor(x/CS)+5e4)*1e5+Math.floor(y/CS)+5e4;
function regrid(){grid.clear();for(const e of G.en){const k=key(e.x,e.y),a=grid.get(k);a?a.push(e):grid.set(k,[e])}}
function near(x,y,r,f){const R=r+52;for(let i=Math.floor((x-R)/CS);i<=Math.floor((x+R)/CS);i++)for(let j=Math.floor((y-R)/CS);j<=Math.floor((y+R)/CS);j++){const a=grid.get((i+5e4)*1e5+j+5e4);if(a)for(const e of a){if(e.dead)continue;const q=r+e.r,dx=e.x-x,dy=e.y-y;if(dx*dx+dy*dy<q*q&&f(e,dx,dy)===false)return}}}
function hit(e,d,kx=0,ky=0){
  if(e.dead)return;d=d*G.p.atk*rnd(.9,1.1);e.hp-=d;e.fl=.09;if(!e.d.boss){const q=e.d.heavy?.2:1;e.kx+=kx*q;e.ky+=ky*q}
  if(G.tx.length<36)G.tx.push({x:e.x+rnd(-6,6),y:e.y-e.r-4,v:Math.max(1,Math.round(d)),t:.55});
  if(e.hp<=0)kill(e);else sfx('hit')}
function kill(e){e.dead=1;G.kills++;sfx('kill');burst(e.x,e.y,e.d.boss?40:5,e.d.boss?'#f0c25a':'#d9c8f0');
  if(e.d.boss){if(G.boss===e)G.boss=G.en.find(o=>o.d.boss&&!o.dead)||null;if(e.k==='oni')return win();drop('chest',e.x,e.y);for(let i=0;i<14;i++)drop('coin',e.x+rnd(-50,50),e.y+rnd(-50,50));G.shake=.5;sfx('boom');return}
  gem(e.x,e.y,e.d.xp);const q=Math.random();if(q<.022)drop('coin',e.x+8,e.y);else if(q<.0285)drop('dango',e.x,e.y+8);else if(q<.031)drop('bell',e.x,e.y+8)}
const drop=(k,x,y,v)=>G.it.push({k,x,y,v,z:0,ph:rnd(6)});
function gem(x,y,v){if(G.it.length>260){const o=G.it.find(i=>i.k==='gem'&&!i.z);if(o){o.v+=v;return}}drop('gem',x,y,v)}
function burst(x,y,n,col,s=90){for(let i=0;i<n&&G.fx.length<260;i++){const a=rnd(TAU),v=rnd(s*.3,s);G.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd(.25,.5),m:.5,col,r:rnd(2,4)})}}
function hurt(d){const p=G.p;if(p.inv>0||G.over)return;p.hp-=Math.max(1,d-p.arm);p.inv=.32;G.shake=Math.max(G.shake,.16);G.red=.3;sfx('hurt',.1);
  if(p.hp<=0){if(p.rev>0){p.rev--;p.hp=p.max*.6;p.inv=3;banner('身代わり地蔵が守ってくれた');for(const e of G.en)if(Math.hypot(e.x-p.x,e.y-p.y)<220)hit(e,120/p.atk,0,0);G.fx.push({k:'ring',x:p.x,y:p.y,r:220,t:.5,m:.5,col:'#fff6e4'})}else{p.hp=0;G.over=1;G.ot=1.1;sfx('lose')}}}
function shoot(x,y,a,s=95,d=10){if(G.eb.length<140)G.eb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:6,d})}
function enemies(dt){
  const p=G.p,far=Math.hypot(VW,VH)/2+150;
  for(const e of G.en){if(e.dead)continue;
    const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;let vx=dx/d,vy=dy/d,s=e.spd;e.ph+=dt;if(e.fl>0)e.fl-=dt;
    if(e.par){vx=e.par[0]/125;vy=e.par[1]/125;s=125;if((e.life-=dt)<0){e.par=null}}
    else if(d>far&&!e.d.boss){const a=Math.atan2(p.fy,p.fx)+rnd(-1.2,1.2);e.x=p.x+Math.cos(a)*(far-90);e.y=p.y+Math.sin(a)*(far-90);continue}
    if(e.d.hop)s*=.35+1.5*Math.max(0,Math.sin(e.ph*6));
    if(e.d.shoot){if(d<170)s*=-.5;else if(d<215)s=0;if((e.st-=dt)<0&&d<330){e.st=3.4;shoot(e.x,e.y,Math.atan2(dy,dx))}}
    if(e.d.boss)s=bossAI(e,dt,d,dx,dy,s);if(e.dash){vx=e.dx;vy=e.dy;s=330}
    if(e.slow>0){e.slow-=dt;if(!e.d.boss)s*=.62}
    e.x+=(vx*s+e.kx)*dt;e.y+=(vy*s+e.ky)*dt;const f=Math.exp(-7*dt);e.kx*=f;e.ky*=f;e.dirx=vx;
    if(d<e.r+9){hurt(e.d.dmg*(1+G.t/900))}
  }
  // 重なりをほどく
  for(const[k,a]of grid)for(const q of[0,1,1e5,1e5+1,1e5-1]){const b=q?grid.get(k+q):a;if(!b)continue;
    for(let i=0;i<a.length;i++)for(let j=q?0:i+1;j<b.length;j++){const e=a[i],o=b[j];if(e.par||o.par)continue;const x=o.x-e.x,y=o.y-e.y,R=(e.r+o.r)*.85,d2=x*x+y*y;if(d2<R*R&&d2>.01){const d=Math.sqrt(d2),m=(R-d)/d*.25,we=e.d.boss?0:e.d.heavy?.4:1,wo=o.d.boss?0:o.d.heavy?.4:1;e.x-=x*m*we;e.y-=y*m*we;o.x+=x*m*wo;o.y+=y*m*wo}}}
}
function bossAI(e,dt,d,dx,dy,s){
  const A=Math.atan2(dy,dx),rage=e.hp<e.max*.5;e.dash=0;
  if(e.m===0){if((e.st-=dt)<0){const o=e.k==='nyudo'?[1]:e.k==='dokuro'?[2,3]:[1,2,3];e.m=o[e.c=((e.c||0)+1)%o.length];e.st=e.m===1?.75:.5;e.dx=Math.cos(A);e.dy=Math.sin(A);e.n=e.k==='oni'&&rage?2:0;
      if(d>520){e.m=0;e.st=.5;return s*3}}return d>330?s*2.4:s}
  e.st-=dt;
  if(e.m===1){if(e.st<0){e.m=4;e.st=.85;sfx('drum')}return 0} // 突進の溜め
  if(e.m===4){e.dash=1;if(e.st<0){if(e.n-->0){e.m=1;e.st=.5;e.dx=Math.cos(A);e.dy=Math.sin(A)}else{e.m=0;e.st=rage?1.5:2.4}}return 330}
  if(e.st<0){const n=e.k==='oni'?18:14;
    if(e.m===2)for(let i=0;i<n;i++)shoot(e.x,e.y,A+i/n*TAU,rage?120:95,13);else for(let i=-2;i<3;i++)for(let j=0;j<(rage?3:2);j++)shoot(e.x,e.y,A+i*.22,110+j*35,13);
    sfx('drum');e.m=0;e.st=rage?1.5:2.3}
  return 0}

/* ---------- 武器 ---------- */
const stat=(w,k)=>W[w][k][G.p.w[w]-1];
function nearest(n,R=340){const p=G.p,a=[];for(const e of G.en)if(!e.dead){const d=Math.hypot(e.x-p.x,e.y-p.y)-e.r;if(d<R)a.push([d,e])}return a.sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1])}
const onScreen=()=>G.en.filter(e=>!e.dead&&Math.abs(e.x-G.p.x)<VW/2&&Math.abs(e.y-G.p.y)<VH/2);
function blast(x,y,r,d,kb=120){near(x,y,r,(e,dx,dy)=>{const q=Math.hypot(dx,dy)||1;hit(e,d,dx/q*kb,dy/q*kb)})}
const FIRE={
  ofuda(l){const c=stat('ofuda','cnt'),t=nearest(c);if(!t.length)return false;for(let i=0;i<c;i++){const e=t[i%t.length],a=Math.atan2(e.y-G.p.y,e.x-G.p.x)+(i-(c-1)/2)*.22;G.bu.push({k:'ofuda',x:G.p.x,y:G.p.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:8*G.p.area,d:stat('ofuda','dmg'),pi:stat('ofuda','pierce'),t:1.5,tg:e,h:[]})}},
  hamaya(){const c=stat('hamaya','cnt'),A=Math.atan2(G.p.fy,G.p.fx);for(let i=0;i<c;i++){const a=A+(i-(c-1)/2)*.16;G.bu.push({k:'arrow',x:G.p.x,y:G.p.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,r:10*G.p.area,d:stat('hamaya','dmg'),pi:stat('hamaya','pierce'),t:1.1,h:[]})}},
  taiko(){G.fx.push({k:'wave',x:G.p.x,y:G.p.y,r:stat('taiko','r')*G.p.area,t:.4,m:.4,d:stat('taiko','dmg'),h:new Set(),col:'#ffe2a8'});sfx('drum')},
  kaminari(){const s=onScreen();if(!s.length)return false;const r=stat('kaminari','r')*G.p.area;for(let i=0;i<stat('kaminari','cnt');i++){const e=pick(s);G.fx.push({k:'bolt',x:e.x,y:e.y,r,t:.28,m:.28,s:rnd(99)});blast(e.x,e.y,r,stat('kaminari','dmg'),60)}sfx('bolt')},
  koma(){for(let i=0;i<stat('koma','cnt');i++){const a=rnd(TAU);G.bu.push({k:'koma',x:G.p.x,y:G.p.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:14*G.p.area,d:stat('koma','dmg'),t:stat('koma','dur')})}},
  hanabi(){const s=onScreen();if(!s.length)return false;for(let i=0;i<stat('hanabi','cnt');i++){const e=pick(s);G.bu.push({k:'hanabi',x:G.p.x,y:G.p.y,sx:G.p.x,sy:G.p.y,ex:e.x,ey:e.y,t:.6,r:stat('hanabi','r')*G.p.area,d:stat('hanabi','dmg')})}}
};
function weapons(dt){
  const p=G.p;
  for(const w in p.w){
    if(w==='onibi'){const c=stat(w,'cnt'),R=stat(w,'r')*p.area;for(let i=0;i<c;i++){const a=G.t*2.9+i/c*TAU,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R;near(x,y,13*p.area,(e,dx,dy)=>{if(e.o<G.t){e.o=G.t+.38;const q=Math.hypot(e.x-p.x,e.y-p.y)||1;hit(e,stat(w,'dmg'),(e.x-p.x)/q*110,(e.y-p.y)/q*110)}})}continue}
    if(w==='shio'){G.cd[w]=(G.cd[w]||0)-dt;if(G.cd[w]<=0){G.cd[w]=.5*p.haste;G.pulse=.3;near(p.x,p.y,stat(w,'r')*p.area,e=>{e.slow=.7;hit(e,stat(w,'dmg'))})}continue}
    G.cd[w]=(G.cd[w]??.4)-dt;if(G.cd[w]<=0)G.cd[w]=FIRE[w]()===false?.15:stat(w,'cd')*p.haste}
  for(const b of G.bu){b.t-=dt;
    if(b.k==='hanabi'){const q=1-b.t/.6;b.x=b.sx+(b.ex-b.sx)*q;b.y=b.sy+(b.ey-b.sy)*q;b.z=Math.sin(q*Math.PI)*60;if(b.t<=0){blast(b.x,b.y,b.r,b.d);G.fx.push({k:'boom',x:b.x,y:b.y,r:b.r,t:.45,m:.45,s:rnd(9)});sfx('boom',.08)}continue}
    if(b.tg){if(b.tg.dead){b.tg=nearest(1,260)[0]}else{const a=Math.atan2(b.tg.y-b.y,b.tg.x-b.x);b.vx+=Math.cos(a)*1500*dt;b.vy+=Math.sin(a)*1500*dt;const v=300/Math.hypot(b.vx,b.vy);b.vx*=v;b.vy*=v}}
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.k==='koma'){const X=b.x-p.x,Y=b.y-p.y;if(Math.abs(X)>VW/2-12)b.vx=-Math.sign(X)*Math.abs(b.vx),b.x=p.x+Math.sign(X)*(VW/2-12);if(Math.abs(Y)>VH/2-12)b.vy=-Math.sign(Y)*Math.abs(b.vy),b.y=p.y+Math.sign(Y)*(VH/2-12);
      near(b.x,b.y,b.r,(e,dx,dy)=>{if(e.ko<G.t){e.ko=G.t+.3;hit(e,b.d,dx*5,dy*5)}})}
    else near(b.x,b.y,b.r,e=>{if(b.h.includes(e.id))return;b.h.push(e.id);hit(e,b.d,b.vx*.25,b.vy*.25);if(b.tg===e)b.tg=null;if(--b.pi<=0){b.t=0;return false}});
  }
  G.bu=G.bu.filter(b=>b.t>0)}

/* ---------- 1コマ進める ---------- */
function update(dt){
  const p=G.p;
  if(G.over){G.ot-=dt;effects(dt);if(G.ot<=0)finish(G.over===2);return}
  G.t+=dt;let mx=stick.x,my=stick.y;
  if(!stick.on){mx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);my=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}}
  const m=Math.hypot(mx,my);if(m>.08){p.x+=mx*p.spd*dt;p.y+=my*p.spd*dt;p.fx=mx/m;p.fy=my/m;if(Math.abs(mx)>.1)p.face=mx>0?1:-1;p.walk+=dt*m}else p.walk=0;
  if(p.inv>0)p.inv-=dt;if(p.reg)p.hp=Math.min(p.max,p.hp+p.reg*dt);
  spawner(dt);regrid();weapons(dt);enemies(dt);
  for(const b of G.eb){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(Math.hypot(b.x-p.x,b.y-p.y)<13){hurt(b.d);b.t=0}}G.eb=G.eb.filter(b=>b.t>0);
  for(const i of G.it){const dx=p.x-i.x,dy=p.y-i.y,d=Math.hypot(dx,dy);i.ph+=dt;if(!i.z&&i.k!=='chest'&&d<p.mag)i.z=130;if(i.z){i.z+=700*dt;const q=Math.min(1,i.z*dt/(d||1));i.x+=dx*q;i.y+=dy*q}if(d<(i.k==='chest'?28:15)){i.gone=1;take(i)}}
  G.it=G.it.filter(i=>!i.gone);
  effects(dt);G.en=G.en.filter(e=>!e.dead);
  if((G.pend||G.chest)&&!G.over&&state==='play')openLevel()}
function effects(dt){
  for(const f of G.fx){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.94;f.vy*=.94}
    if(f.k==='wave'&&!G.over){f.x=G.p.x;f.y=G.p.y;const r=f.r*(1-f.t/f.m);near(f.x,f.y,r,(e,dx,dy)=>{if(f.h.has(e.id))return;f.h.add(e.id);const q=Math.hypot(dx,dy)||1;hit(e,f.d,dx/q*330,dy/q*330)})}}
  G.fx=G.fx.filter(f=>f.t>0);for(const t of G.tx){t.t-=dt;t.y-=34*dt}G.tx=G.tx.filter(t=>t.t>0);if(G.shake>0)G.shake-=dt;if(G.pulse>0)G.pulse-=dt;if(G.red>0)G.red-=dt;if(G.ban>0&&(G.ban-=dt)<=0)$('ban').hidden=true}
function take(i){const p=G.p;
  if(i.k==='gem'){p.xp+=i.v*p.xpm;sfx('gem',.03);while(p.xp>=needXp(p.lv)){p.xp-=needXp(p.lv);p.lv++;G.pend++}}
  else if(i.k==='coin'){G.coins+=5*p.gold;sfx('coin')}
  else if(i.k==='dango'){p.hp=Math.min(p.max,p.hp+30);sfx('pick');burst(p.x,p.y,10,'#8fe0a0')}
  else if(i.k==='bell'){for(const o of G.it)if(o.k==='gem')o.z=o.z||200;sfx('pick')}
  else{G.chest+=2;sfx('win')}}
function win(){G.over=2;G.ot=3.2;G.boss=null;for(const e of G.en)if(!e.dead){e.dead=1;if(Math.random()<.4)burst(e.x,e.y,3,'#fff0c0')}G.eb=[];G.shake=.6;sfx('win')}
function finish(w){
  const bonus=w?150:0,got=Math.floor(G.coins+G.kills/12+G.t/10+bonus);save.coins+=got;if(w)save.wins++;const nb=G.t>save.best;save.best=Math.max(save.best,G.t);persist();store.del('hyakki1run');
  $('rt').textContent=w?'夜が明けた！':'夜にのまれた';$('rs').textContent=w?'大鬼を退け、朝日が野を照らした。':nb?'自己最長記録を更新！':'神社で強化すると、次はもっと楽になる。';
  $('rinfo').innerHTML=[['生き延びた時間',mmss(G.t)],['倒した妖怪',G.kills+' 体'],['たどり着いたレベル',G.p.lv],['持ち帰った小判',got+' 枚']].map(r=>`<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('');setState('result')}

/* ---------- 強化の選択 ---------- */
let cards=[],openAt=0;
function options(){const p=G.p,a=[],nw=Object.keys(p.w).length,np=Object.keys(p.ps).length;
  const evo=Object.keys(p.w).filter(w=>p.w[w]===6&&p.ps[W[w].need]).map(w=>({t:'w',k:w,ev:1}));
  for(const w in W){const l=p.w[w]||0;if(l?l<6:nw<MAXW)a.push({t:'w',k:w,q:l?1.5:nw<3?1.4:1})}
  for(const s in PS){const l=p.ps[s]||0;if(l?l<PMAX:np<MAXP)a.push({t:'p',k:s,q:Object.keys(p.w).some(w=>W[w].need===s)?1.3:.8})}
  const r=evo.slice(0,2);while(r.length<3&&a.length){let s=a.reduce((x,o)=>x+o.q,0),q=rnd(s),i=0;while(i<a.length-1&&(q-=a[i].q)>0)i++;r.push(a.splice(i,1)[0])}
  if(!r.length)r.push({t:'x',k:'dango'},{t:'x',k:'coin'});return r}
function describe(o){const p=G.p;
  if(o.t==='x')return o.k==='dango'?['お団子','','体力を40回復する']:['小判','','小判を30枚もらう'];
  if(o.t==='p'){const l=p.ps[o.k]||0,f=Object.keys(p.w).find(w=>W[w].need===o.k);return[PS[o.k].n,l?'Lv '+(l+1):'新しいお守り',PS[o.k].d+(f&&p.w[f]<7?`（${W[f].n}の進化に必要）`:'')]}
  const d=W[o.k],l=p.w[o.k]||0;if(!l)return[d.n,'新しい武器',`${d.d}。進化には${PS[d.need].n}`];
  const f=Object.keys(LBL).filter(k=>d[k]&&d[k][l]!==d[k][l-1]).map(k=>`${LBL[k]} ${d[k][l-1]}→${d[k][l]}`).join('、');return o.ev?[d.ev,'進化',`${d.n}の真の姿。${f}`]:[d.n,'Lv '+(l+1),f]}
function openLevel(){cards=options();openAt=performance.now();sfx('lv');const ch=!G.pend;$('lt').textContent=ch?'宝箱を開けた！':'レベル '+(G.p.lv-G.pend+1);
  $('cards').innerHTML=cards.map((o,i)=>{const d=describe(o);return`<button class="card ${o.ev?'ev':''}" data-i="${i}"><img alt="" src="${ICON[o.k+(o.ev?'+':'')]}"><span class="n m">${d[0]}<small>${d[1]}</small></span><span class="d">${d[2]}</span></button>`}).join('');
  $('reroll').hidden=!G.p.rr;$('reroll').textContent=`引き直す（あと${G.p.rr}回）`;setState('level')}
function choose(i){const o=cards[i],p=G.p;if(!o||state!=='level')return;
  if(o.t==='w')p.w[o.k]=(p.w[o.k]||0)+1;else if(o.t==='p')p.ps[o.k]=(p.ps[o.k]||0)+1;else if(o.k==='dango')p.hp=Math.min(p.max,p.hp+40);else G.coins+=30;
  recalc();own();sfx('pick');if(o.ev)banner(W[o.k].ev+' に進化！');if(G.pend)G.pend--;else G.chest--;p.inv=Math.max(p.inv,.6);if(G.pend||G.chest)openLevel();else setState('play')}
$('cards').onclick=e=>{const b=e.target.closest('button');if(b&&performance.now()-openAt>350)choose(+b.dataset.i)}; // 誤タップ防止に少し待つ
$('reroll').onclick=()=>{if(G.p.rr>0&&performance.now()-openAt>350){G.p.rr--;openLevel()}};

/* ---------- 画面の切り替え ---------- */
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function setState(s){state=s;for(const i of['title','level','paused','result','shop'])$(i).hidden=i!==s;$('hud').hidden=!['play','level','paused'].includes(s);if(s==='title')drawTitle();if(s==='shop')drawShop();if(s==='paused'){saveRun();$('pinfo').innerHTML=Object.keys(G.p.w).map(w=>{const l=G.p.w[w],d=W[w];return`<p><span>${l>6?d.ev:d.n}　${l>6?'進化済み':'Lv '+l}</span><b>${l>6?'':'進化：'+PS[d.need].n}</b></p>`}).join('')}hud()}
function banner(t){$('ban').textContent=t;$('ban').hidden=false;G.ban=2.2}
function own(){const p=G.p,f=(k,l,ev,mx)=>`<div><img alt="" src="${ICON[k+(ev?'+':'')]}"><b>${ev?'':l>=mx?'極':l}</b></div>`;const w=Object.keys(p.w),s=Object.keys(p.ps);$('own').innerHTML=w.map(k=>f(k,p.w[k],p.w[k]>6,6)).join('')+'<div></div>'.repeat(5-w.length)+s.map(k=>f(k,p.ps[k],0,PMAX)).join('')}
function hud(){if(!G||$('hud').hidden)return;const p=G.p;$('xp').firstElementChild.style.width=Math.min(100,p.xp/needXp(p.lv)*100)+'%';$('lv').textContent='Lv '+p.lv;$('time').textContent=G.t<NIGHT?'夜明けまで '+mmss(Math.ceil(NIGHT-G.t)):'決戦';$('kc').textContent='討伐 '+G.kills;
  const b=G.boss;$('boss').hidden=!b;if(b){$('boss').firstElementChild.textContent=b.d.n;$('boss').querySelector('i').style.width=Math.max(0,b.hp/b.max*100)+'%'}}
const IMG={};for(const k in CHARS)IMG[k]=SP[k].c.toDataURL();
function drawTitle(){
  $('chars').innerHTML=Object.keys(CHARS).map(k=>{const c=CHARS[k],o=save.chars.includes(k);return`<button data-k="${k}" aria-pressed="${save.char===k}" ${!o&&save.coins<c.cost?'disabled':''}><img alt="" src="${IMG[k]}">${c.n}<br>${o?(save.char===k?'えらび中':'えらぶ'):'小判'+c.cost}</button>`}).join('');
  $('cdesc').textContent=CHARS[save.char].d+(save.best?`　最長 ${mmss(save.best)}`:'');const r=store.get('hyakki1run');$('cont').hidden=!r;if(r)$('cont').textContent=`続きから（${mmss(r.t)} 経過、Lv ${r.p.lv}）`;
  $('toshop').textContent=`神社で強化（${save.coins}）`;$('snd').textContent=$('snd2').textContent=save.mute?'音：なし':'音：あり'}
$('chars').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(!save.chars.includes(k)){if(save.coins<CHARS[k].cost)return;save.coins-=CHARS[k].cost;save.chars.push(k);audio();sfx('win')}save.char=k;persist();drawTitle()};
function drawShop(){$('coins').textContent=`小判 ${save.coins} 枚　強化はずっと残ります`;$('shoplist').innerHTML=Object.keys(SHOP).map(k=>{const s=SHOP[k],l=save.up[k]||0,c=s.c*(l+1);return`<button data-k="${k}" ${l>=s.max||save.coins<c?'disabled':''}><b class="m">${s.n}　${l}/${s.max}</b><small>${s.d}</small><span>${l>=s.max?'済':c+' 枚'}</span></button>`}).join('')}
$('shoplist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,l=save.up[k]||0,c=SHOP[k].c*(l+1);if(l>=SHOP[k].max||save.coins<c)return;save.coins-=c;save.up[k]=l+1;persist();audio();sfx('coin');drawShop()};
const start=()=>{audio();store.del('hyakki1run');newGame()};
$('start').onclick=$('again').onclick=start;
$('cont').onclick=()=>{audio();const r=store.get('hyakki1run');if(r)newGame(r)};
$('toshop').onclick=()=>setState('shop');$('back').onclick=$('home').onclick=()=>setState('title');
$('snd').onclick=$('snd2').onclick=()=>{save.mute=!save.mute;persist();audio();drawTitle()};
$('pause').onclick=()=>{if(state==='play'&&!G.over)setState('paused')};
$('resume').onclick=()=>{audio();setState('play')};
$('quit').onclick=()=>finish(false);

/* ---------- 操作：画面のどこでも指を置いて動かす ---------- */
const stick={on:false,id:null,bx:0,by:0,x:0,y:0},keys={};
function resetStick(){stick.on=false;stick.id=null;stick.x=stick.y=0}
cv.addEventListener('pointerdown',e=>{if(stick.on||state!=='play')return;audio();stick.on=true;stick.id=e.pointerId;stick.bx=e.clientX;stick.by=e.clientY;stick.x=stick.y=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==stick.id)return;const R=46;let x=e.clientX-stick.bx,y=e.clientY-stick.by;const d=Math.hypot(x,y);if(d>R){stick.bx+=x*(1-R/d);stick.by+=y*(1-R/d);x*=R/d;y*=R/d}stick.x=x/R;stick.y=y/R});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.pointerId===stick.id)resetStick()});
addEventListener('keydown',e=>{keys[e.key]=1;if(e.key==='Escape'&&state==='play')$('pause').click()});addEventListener('keyup',e=>{keys[e.key]=0});
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('.scr'))e.preventDefault()},{passive:false});
function hide(){resetStick();for(const k in keys)keys[k]=0;if(state==='play'&&!G.over)setState('paused');else saveRun();if(AC)AC.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>document.hidden?hide():AC&&audio());addEventListener('pagehide',hide);

/* ---------- 描画 ---------- */
function put(s,x,y,o={}){const{sx=1,sy=1,rot=0,fl=0,k=1}=o;g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(sx*k,sy*k);g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);if(fl){g.globalAlpha=fl;g.drawImage(s.f,-s.w/2,-s.h/2,s.w,s.h)}g.restore()}
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const shadow=(x,y,r)=>{g.fillStyle='rgba(10,20,30,.32)';g.beginPath();g.ellipse(x,y,r,r*.38,0,0,TAU);g.fill()};
function render(){
  const p=G.p,sh=G.shake>0?G.shake*16:0,ox=VW/2-p.x+rnd(-sh,sh),oy=VH/2-p.y+rnd(-sh,sh);
  g.setTransform(DPR*Z,0,0,DPR*Z,0,0);
  for(let x=((ox%512)+512)%512-512;x<VW;x+=512)for(let y=((oy%512)+512)%512-512;y<VH;y+=512)g.drawImage(GROUND,x,y);
  g.translate(ox,oy);const L=p.x-VW/2,T=p.y-VH/2,vis=(x,y,r)=>x>L-r&&x<L+VW+r&&y>T-r&&y<T+VH+r;
  g.globalCompositeOperation='lighter';g.drawImage(GL.lamp,p.x-170,p.y-170,340,340);g.globalCompositeOperation='source-over';
  const list=[];
  for(let i=Math.floor((L-80)/120);i<=(L+VW+80)/120;i++)for(let j=Math.floor((T-80)/120);j<=(T+VH+80)/120;j++){const h=hash(i,j);if(h<.5)continue;const s=h<.72?SP.susuki:h<.86?SP.stone:h<.91?SP.jizo:h<.985?SP.pine:SP.torii,x=i*120+hash(i,j+9)*80,y=j*120+hash(i+7,j)*80;list.push({y:y+s.h*.4,s,x,y0:y})}
  if(p.w.shio){const r=stat('shio','r')*p.area;g.fillStyle=`rgba(255,250,235,${.1+Math.max(0,G.pulse)*.35})`;g.strokeStyle='rgba(255,250,235,.6)';g.lineWidth=2;g.setLineDash([3,7]);g.beginPath();g.arc(p.x,p.y+4,r,0,TAU);g.fill();g.stroke();g.setLineDash([])}
  for(const i of G.it)if(vis(i.x,i.y,20)){const s=i.k==='gem'?(i.v<3?SP.gem0:i.v<10?SP.gem1:SP.gem2):SP[i.k];put(s,i.x,i.y+Math.sin(i.ph*4)*2)}
  for(const e of G.en)if(!e.dead&&vis(e.x,e.y,90))list.push({y:e.y+e.r,e});list.push({y:p.y+14,p});list.sort((a,b)=>a.y-b.y);
  for(const o of list){
    if(o.s){if(o.s===SP.pine||o.s===SP.torii){if(Math.abs(o.x-p.x)<40&&Math.abs(o.y0-p.y)<50)g.globalAlpha=.45}put(o.s,o.x,o.y0);g.globalAlpha=1}
    else if(o.e){const e=o.e,s=SP[e.k];shadow(e.x,e.y+s.h*.42,e.r*.95);const b=Math.sin(e.ph*(e.d.boss?4:8));
      if(e.m===1){g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(e.dy,e.dx));g.fillStyle=`rgba(255,70,50,${.25+.15*Math.sin(G.t*30)})`;g.fillRect(0,-e.r*.8,290,e.r*1.6);g.restore()}
      if(e.m===2||e.m===3)g.drawImage(GL.red,e.x-e.r*2,e.y-e.r*2,e.r*4,e.r*4);
      const hop=e.d.hop?-Math.max(0,Math.sin(e.ph*6))*12:e.k==='wisp'||e.k==='teru'||e.k==='chin'?b*3:0;put(s,e.x,e.y+hop,{sx:(e.dirx<0?-1:1)*(1+b*.03),sy:1-b*.04,rot:hop?0:b*.07,fl:e.fl>0?(e.d.boss?.25:e.d.heavy?.4:.8):0})}
    else{shadow(p.x,p.y+19,12);if(!(p.inv>0&&p.inv<2.9&&Math.floor(G.t*18)%2)||G.over){const b=Math.sin(p.walk*15);put(SP[p.char],p.x,p.y-Math.abs(b)*2.5,{sx:p.face,rot:G.over===1?Math.min(1.5,(1.1-G.ot)*3):b*.07,k:1.05})}}}
  if(p.w.onibi){const c=stat('onibi','cnt'),R=stat('onibi','r')*p.area;for(let i=0;i<c;i++){const a=G.t*2.9+i/c*TAU,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R;g.drawImage(GL.cy,x-26,y-26,52,52);put(SP.fire,x,y,{k:p.area*(1+.1*Math.sin(G.t*20+i))})}}
  for(const b of G.bu){if(b.k==='koma')put(SP.koma,b.x,b.y,{rot:G.t*16,k:G.p.area});else if(b.k==='hanabi')put(SP.hanabi,b.x,b.y-b.z,{rot:G.t*9});else put(SP[b.k],b.x,b.y,{rot:Math.atan2(b.vy,b.vx)+(b.k==='ofuda'?Math.PI/2:0),k:G.p.area})}
  for(const f of G.fx){const q=f.t/f.m;g.globalAlpha=clamp(q*1.6,0,1);
    if(f.k==='p'){g.fillStyle=f.col;g.beginPath();g.arc(f.x,f.y,f.r*clamp(q,.3,1),0,TAU);g.fill()}
    else if(f.k==='wave'||f.k==='ring'){g.strokeStyle=f.col;for(const[w,o]of[[7,0],[3,14]]){g.lineWidth=w*q+1;g.beginPath();g.arc(f.x,f.y,Math.max(1,f.r*(1-q)-o),0,TAU);g.stroke()}}
    else if(f.k==='bolt'){g.fillStyle='rgba(255,240,160,.4)';g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*.6,0,0,TAU);g.fill();for(const[w,c]of[[8,'#ffc940'],[3,'#fffbe8']]){g.strokeStyle=c;g.lineWidth=w*q+1;g.lineJoin='miter';g.beginPath();g.moveTo(f.x+30,f.y-340);for(let i=1;i<7;i++)g.lineTo(f.x+Math.sin(f.s+i*2.4)*24*(1-i/7),f.y-340+i*49);g.lineTo(f.x,f.y);g.stroke()}}
    else if(f.k==='boom'){const r=f.r*(1-q*q*.8);g.fillStyle='rgba(255,170,80,.25)';g.beginPath();g.arc(f.x,f.y,r,0,TAU);g.fill();for(let i=0;i<16;i++){const a=i/16*TAU+f.s;g.strokeStyle=['#ff6a4d','#ffd25e','#7be8cb','#ff9ac0'][i%4];g.lineWidth=4*q+1;g.beginPath();g.moveTo(f.x+Math.cos(a)*r*.5,f.y+Math.sin(a)*r*.5);g.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);g.stroke()}}
    g.globalAlpha=1}
  // 夜の暗さ。時間とともに薄れ、空が白んでいく
  const q=clamp(G.t/NIGHT,0,1),dawn=G.over===2?clamp(1-(G.ot-1)/2.2,0,1):0;
  g.globalAlpha=(1-q*.45)*(1-dawn);g.drawImage(veil,p.x-VW/2-20,p.y-VH/2-20,VW+40,VH+40);g.globalAlpha=1;
  if(q>.6||dawn){g.fillStyle=`rgba(255,150,110,${(q-.6)*.3*(1-dawn)+dawn*.3})`;g.fillRect(L-20,T-20,VW+40,VH+40)}
  if(dawn){const h=g.createLinearGradient(0,T,0,T+VH);h.addColorStop(0,`rgba(255,226,150,${dawn*.85})`);h.addColorStop(1,'rgba(255,226,150,0)');g.fillStyle=h;g.fillRect(L-20,T-20,VW+40,VH+40)}
  for(const b of G.eb)if(vis(b.x,b.y,12))put(SP.ebul,b.x,b.y,{k:1+.12*Math.sin(G.t*14)});
  g.textAlign='center';g.font='800 12px "Hiragino Sans",sans-serif';g.lineWidth=3;g.strokeStyle='rgba(20,18,30,.8)';for(const t of G.tx){g.globalAlpha=clamp(t.t*4,0,1);g.strokeText(t.v,t.x,t.y);g.fillStyle=t.v>=60?'#ffd25e':'#fff6e4';g.fillText(t.v,t.x,t.y)}g.globalAlpha=1;
  if(!G.over){const w=34;g.fillStyle=INK;g.fillRect(p.x-w/2-1.5,p.y+23,w+3,7);g.fillStyle=p.hp<p.max*.3?'#ff5a4a':'#8fd06a';g.fillRect(p.x-w/2,p.y+24.5,w*clamp(p.hp/p.max,0,1),4)}
  // 画面外のボスと宝箱を指す矢印
  const ar=(x,y,c)=>{if(vis(x,y,-10))return;const a=Math.atan2(y-p.y,x-p.x),k=Math.min((VW/2-24)/Math.abs(Math.cos(a)||1e-6),(VH/2-70)/Math.abs(Math.sin(a)||1e-6));g.save();g.translate(p.x+Math.cos(a)*k,p.y+Math.sin(a)*k);g.rotate(a);g.lineWidth=2;g.strokeStyle=INK;poly(g,c,[[14,0],[-8,-11],[-3,0],[-8,11]]);g.restore()};
  if(G.boss)ar(G.boss.x,G.boss.y,'#ff5a4a');for(const i of G.it)if(i.k==='chest')ar(i.x,i.y,'#f0c040');
  g.setTransform(DPR,0,0,DPR,0,0);
  if(G.red>0){g.fillStyle=`rgba(207,40,30,${G.red*.8})`;g.fillRect(0,0,CW,CH)}
  if(stick.on&&state==='play'){g.fillStyle='rgba(255,246,228,.12)';g.strokeStyle='rgba(255,246,228,.5)';g.lineWidth=2;g.beginPath();g.arc(stick.bx,stick.by,46,0,TAU);g.fill();g.stroke();g.fillStyle='rgba(255,246,228,.7)';g.beginPath();g.arc(stick.bx+stick.x*46,stick.by+stick.y*46,19,0,TAU);g.fill()}
  else if(state==='play'&&G.t<6&&!G.over){g.font='600 16px "Hiragino Sans",sans-serif';g.fillStyle='#fff6e4';g.strokeStyle='rgba(20,18,30,.8)';g.lineWidth=4;const s='画面に指を置いて、動かしたい方へ',y=CH*.74;g.strokeText(s,CW/2,y);g.fillText(s,CW/2,y);g.strokeText('攻撃は自動です',CW/2,y+26);g.fillText('攻撃は自動です',CW/2,y+26)}
}
// タイトル：満月の下、丘をゆく百鬼夜行
const PAR=['oni','wisp','kasa','hito','chin','nyudo','kitsu','teru','nuri','wisp','dokuro','hito','kasa'];
function renderTitle(){
  g.setTransform(DPR,0,0,DPR,0,0);const t=clock,w=CW,h=CH,s=Math.min(w/390,h/700),s2=Math.max(s,.55);
  const k=g.createLinearGradient(0,0,0,h*.62);k.addColorStop(0,'#17324a');k.addColorStop(.7,'#3f6f78');k.addColorStop(1,'#d98a68');g.fillStyle=k;g.fillRect(0,0,w,h);
  const mx=w*.66,my=h*.25,R=104*s2;g.fillStyle='#f6e6b8';g.beginPath();g.arc(mx,my,R,0,TAU);g.fill();g.fillStyle='#ead59d';for(const q of[[-.35,-.2,.2],[.3,.3,.26],[.25,-.45,.12]]){g.beginPath();g.arc(mx+q[0]*R,my+q[1]*R,q[2]*R,0,TAU);g.fill()}
  g.fillStyle='rgba(246,230,205,.55)';for(let i=0;i<4;i++){const x=((i*170+t*(5+i*2))%(w+240))-120,y=h*(.13+i*.085);g.beginPath();g.roundRect(x-70*s2,y,140*s2,9*s2,5);g.roundRect(x-25*s2,y+13*s2,120*s2,9*s2,5);g.fill()}
  const hill=(b,a,f,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+8;x+=8)g.lineTo(x,b+Math.sin(x/f)*a);g.lineTo(w,h);g.fill()};
  hill(h*.5,16,90,'#2c5960');const gy=x=>h*.565+Math.sin(x/120+1)*12*s2;
  const span=PAR.length*78*s2,rx=x=>((x%span)+span)%span-70*s2;
  hill(h*.565,0,1,'#1d3a3c');g.fillStyle='#1d3a3c';g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+8;x+=8)g.lineTo(x,gy(x));g.lineTo(w,h);g.fill();
  PAR.forEach((n,i)=>{const sp=SP[n],big=E[n].boss,x=rx(i*78*s2-t*16*s2),z=s2*(big?.95:1.35);if(x>w+80)return;const b=Math.sin(t*5+i*2);put(sp,x,gy(x)-sp.h*z*.42-Math.abs(b)*3,{k:z,sx:-1,rot:b*.05})});
  g.fillStyle='rgba(18,32,36,.55)';g.fillRect(0,h*.62,w,h*.38)}

/* ---------- ループ ---------- */
let last=0,acc=0,ht=0;
function frame(now){requestAnimationFrame(frame);const d=Math.min(.05,(now-last)/1000||0);last=now;clock+=d;
  if(state==='play'){acc+=d;let n=0;while(acc>=1/60&&n++<3&&state==='play'){update(1/60);acc-=1/60}if(n>=3)acc=0;music();if((ht+=d)>.1){ht=0;hud()}}
  if(state==='title'||state==='shop')renderTitle();else render()}
setState('title');requestAnimationFrame(frame);

/* ---------- オフライン対応 ---------- */
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&window.top===window){
  $('off').textContent='オフライン用に保存しています…';
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('off').textContent='保存済み。機内モードでも遊べます';navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}).catch(()=>{$('off').textContent=''})}

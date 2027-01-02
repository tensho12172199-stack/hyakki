'use strict';
const $=i=>document.getElementById(i), rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cv=$('c'), main=cv.getContext('2d',{alpha:false});
let g=main; // 描画先。自分の攻撃を描くあいだだけ atk に切り替える
const atk=mk(1,1).getContext('2d'), rim=mk(1,1).getContext('2d');
const NIGHT=480; // 最終ボスが出るまでの秒数
const MAXW=5, MAXP=5;

/* ---------- セーブ（この端末の中だけ） ---------- */
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const save=Object.assign({coins:0,up:{},chars:['kozo'],char:'kozo',best:0,wins:0,mute:false,seen:{},star:{},pity:0,free:10,stage:0,clear:0,bestS:{},fus:[]},store.get('hyakki1')||{});
if(save.wins&&!save.clear)save.clear=1; // ステージ追加前にクリア済みの人
if(!save.g30){save.free=10;save.g30=1} // 30人に増えた記念の無料10連（一度だけ）
const persist=()=>store.set('hyakki1',save);

/* ---------- データ ---------- */
// 各数値は Lv1〜6。evo は Lv6 のあとに選ぶ3つの進化先（need のお守りを持っていると選べる）。書いていない数値は Lv6 のまま
const W={
  ofuda:{n:'お札',d:'近くの妖怪を追いかける札を投げる',dmg:[11,13,15,18,21,25],cnt:[1,2,2,3,3,4],cd:[.95,.95,.85,.8,.72,.65],pierce:[1,1,1,1,2,2],evo:[
    {n:'千枚護符',need:'fude',d:'札の嵐。大量の札が妖怪を追い続ける',dmg:27,cnt:8,cd:.5,pierce:3},
    {n:'式神の鶴',need:'neko',d:'折り鶴の群れが飛び回り、次々と獲物を変えて切り裂く',dmg:30,cnt:4,cd:2.6},
    {n:'爆ぜ札',need:'onigiri',d:'貼りついた札が爆発し、まわりも巻きこむ',dmg:36,cnt:4,cd:.8,r:58}]},
  onibi:{n:'守り火',d:'火の玉がまわりを回って焼く',dmg:[9,11,13,16,19,23],cnt:[2,2,3,4,4,5],r:[58,62,66,70,76,82],evo:[
    {n:'狐火の大輪',need:'senko',d:'九つの火が大きな輪になり、近づく妖怪を焼く',dmg:32,cnt:9,r:100},
    {n:'蒼炎の龍',need:'geta',d:'火が一匹の龍になり、野を泳いで群れを食い破る',dmg:34},
    {n:'火車の渦',need:'mamori',d:'まわる火から、渦を描いて炎が飛び散る',dmg:30,cnt:4,cd:1.1,r:70}]},
  hamaya:{n:'破魔矢',d:'進む向きへ、貫く矢を放つ',dmg:[20,24,28,34,40,48],cnt:[1,1,2,2,3,3],cd:[1.15,1.05,1,.92,.85,.78],pierce:[4,5,6,7,8,10],evo:[
    {n:'流鏑馬の矢',need:'geta',d:'進む向きへ、七本の矢を扇のように放つ',dmg:54,cnt:7,cd:.6,pierce:99},
    {n:'矢の雨',need:'sensu',d:'空から無数の矢が降りそそぎ、画面中を射抜く',dmg:58,cnt:14,cd:1.3,r:34},
    {n:'龍穿ち',need:'fude',d:'巨大な一矢が、近くの妖怪へ一直線に突き抜ける',dmg:190,cnt:1,cd:1.25}]},
  shio:{n:'清めの塩',d:'まわりの妖怪を清め、足をにぶらせる',dmg:[5,7,9,11,14,17],r:[62,68,74,82,90,98],evo:[
    {n:'大結界',need:'mamori',d:'清めの輪が大きく広がり、中の妖怪を絶えず削る',dmg:30,r:140},
    {n:'塩の竜巻',need:'senko',d:'歩き回る竜巻が、妖怪を吸いこんで削る',dmg:24,cnt:3,cd:4.2,r:50},
    {n:'氷塩',need:'kasa',d:'まわりの妖怪を一瞬で凍らせ、動きを止める',dmg:80,cd:2.4,r:165}]},
  taiko:{n:'陣太鼓',d:'音の波で、まとめて押し返す',dmg:[16,20,25,31,38,46],cd:[3,2.8,2.6,2.4,2.2,2],r:[110,120,132,144,156,170],evo:[
    {n:'雷神太鼓',need:'sensu',d:'大きな音の波を、休みなく打ち鳴らす',dmg:72,cd:1.3,r:230},
    {n:'祭り太鼓',need:'onigiri',d:'三連打で押し返し、打つたびに体力が少し戻る',dmg:42,cd:2.4,r:190},
    {n:'地鳴り',need:'kasa',d:'地面が割れ、六方へ岩の牙が走る',dmg:66,cd:1.9,r:36}]},
  kaminari:{n:'いかずち',d:'妖怪の頭上に雷を落とす',dmg:[30,36,43,51,60,72],cnt:[1,2,2,3,4,5],cd:[2,1.9,1.8,1.7,1.6,1.5],r:[34,36,38,42,46,50],evo:[
    {n:'鳴神',need:'neko',d:'十本の雷が、画面中に同時に落ちる',dmg:82,cnt:10,cd:1.05,r:62},
    {n:'雷獣',need:'geta',d:'稲妻が妖怪から妖怪へ、次々と飛び移る',dmg:95,cnt:14,cd:.85},
    {n:'天罰',need:'senko',d:'いちばん手ごわい妖怪に、巨大な光の柱を落とす',dmg:420,cnt:1,cd:2,r:105}]},
  koma:{n:'独楽',d:'画面の端で跳ね返りながら暴れる',dmg:[13,16,19,23,28,34],cnt:[1,1,2,2,3,3],cd:[3.6,3.4,3.3,3.1,3,2.8],dur:[3.2,3.5,3.8,4.1,4.4,4.8],evo:[
    {n:'喧嘩独楽',need:'kasa',d:'たくさんの独楽が、画面中を跳ね回る',dmg:50,cnt:6,cd:2.4,dur:5.5},
    {n:'大独楽',need:'onigiri',d:'巨大な独楽が、群れをひき潰していく',dmg:95,cnt:2,cd:4.5,dur:5},
    {n:'分かれ独楽',need:'sensu',d:'当たるたびに、小さな独楽へ分かれて増える',dmg:48,cnt:3,cd:2.6,dur:4}]},
  hanabi:{n:'花火玉',d:'群れに投げこみ、大きく爆発する',dmg:[24,30,36,44,54,66],cnt:[1,1,2,2,3,3],cd:[2.5,2.4,2.3,2.1,2,1.8],r:[52,56,60,66,72,80],evo:[
    {n:'三尺玉',need:'onigiri',d:'特大の花火が、群れをまとめて吹き飛ばす',dmg:92,cnt:5,cd:1.5,r:115},
    {n:'百花繚乱',need:'neko',d:'はじけた花火から、さらに小さな花火が咲き広がる',dmg:60,cnt:3,cd:1.7,r:66},
    {n:'ねずみ花火',need:'geta',d:'地をかけ回って火花を散らし、最後に爆発する',dmg:34,cnt:6,cd:2.2,r:64}]}
};
const MAXL=10, TOP=11; // 進化後（Lv7）は極み3（Lv10）まで威力が伸び、その上に「覚醒」（Lv11）がある
const LBL={dmg:'威力',cnt:'数',cd:'間隔',pierce:'貫通',r:'範囲',dur:'時間'};
const PS={
  fude:{n:'筆',d:'攻撃力 +12%'},senko:{n:'線香',d:'攻撃の範囲 +9%'},geta:{n:'下駄',d:'足の速さ +8%'},mamori:{n:'お守り',d:'最大体力 +20'},
  sensu:{n:'扇子',d:'攻撃の間隔 -7%'},neko:{n:'招き猫',d:'拾える距離 +30%、小判 +10%'},kasa:{n:'編み笠',d:'受ける傷 -1.5'},onigiri:{n:'おにぎり',d:'毎秒 体力 +0.4'}
};
const PMAX=5;
const SHOP={atk:{n:'力の石段',d:'攻撃力 +5%',max:15,c:80},hp:{n:'長寿の御神水',d:'最大体力 +10',max:15,c:60},spd:{n:'韋駄天参り',d:'足の速さ +3%',max:4,c:80},xp:{n:'学びの絵馬',d:'経験 +6%',max:5,c:100},gold:{n:'商売繁盛',d:'小判 +15%',max:5,c:70},rr:{n:'引き直しのおみくじ',d:'引き直し +1回',max:3,c:120},rev:{n:'身代わり地蔵',d:'一度だけ復活する',max:1,c:500}};
const E={
  wisp:{hp:7,spd:46,r:10,dmg:5,xp:1},hito:{hp:15,spd:44,r:12,dmg:7,xp:1},kasa:{hp:24,spd:58,r:13,dmg:8,xp:2,hop:1},
  kitsu:{hp:20,spd:90,r:12,dmg:8,xp:2},chin:{hp:38,spd:54,r:14,dmg:10,xp:3},teru:{hp:28,spd:48,r:12,dmg:7,xp:3,shoot:1},nuri:{hp:170,spd:27,r:24,dmg:15,xp:10,heavy:1},
  nyudo:{n:'大入道',hp:1100,spd:42,r:38,dmg:18,boss:1},dokuro:{n:'がしゃどくろ',hp:3600,spd:44,r:44,dmg:20,boss:1},oni:{n:'大鬼',hp:17000,spd:50,r:50,dmg:25,boss:1}
};
Object.assign(E,{
  gaiko:{hp:26,spd:50,r:12,dmg:8,xp:2},kappa:{hp:36,spd:72,r:13,dmg:9,xp:3,hop:1},karasu:{hp:30,spd:82,r:13,dmg:9,xp:3,shoot:1},yukiko:{hp:34,spd:50,r:12,dmg:8,xp:3,shoot:1},
  funa:{hp:40,spd:56,r:13,dmg:10,xp:3},yoroi:{hp:150,spd:42,r:19,dmg:15,xp:8,heavy:1},honoo:{hp:24,spd:96,r:12,dmg:10,xp:3}});
Object.assign(E,{kurage:{hp:36,spd:52,r:13,dmg:9,xp:3},karaku:{hp:52,spd:64,r:13,dmg:11,xp:4,hop:1},hebi:{hp:26,spd:100,r:12,dmg:10,xp:3}});
// ボスの攻撃 pat：1 突進　2 円形の弾　3 扇形の弾　5 渦巻きの弾　6 足もとに落とす攻撃　7 手下を呼ぶ　8 光線　9 まわりを囲んで縮む弾　10 地走り
E.nyudo.pat=[1,10];E.dokuro.pat=[2,3,9];E.oni.pat=[1,2,10,3];
const boss=(n,r,spd,pat,call)=>({n,hp:1,spd,r,dmg:28,boss:1,pat,call});
Object.assign(E,{kyubi:boss('九尾の狐',42,62,[1,3,9,5],'kitsu'),gama:boss('大蝦蟇',52,42,[6,2,1,10],'kappa'),tengu:boss('大天狗',44,64,[1,3,8,6],'karasu'),yukionna:boss('雪女',40,50,[5,9,2,6],'yukiko'),umibozu:boss('海坊主',56,38,[2,10,7,8,3],'funa'),
  taisho:boss('鎧大将',48,54,[1,8,7,10,3],'gaiko'),wanyudo:boss('輪入道',50,66,[1,10,1,5,6],'honoo'),enma:boss('閻魔大王',52,48,[8,3,7,9,6],'honoo'),yoruo:boss('夜の王',54,56,[5,8,1,9,7,6],'funa'),
  ryujin:boss('龍神',54,62,[1,5,10,8,2],'kurage'),nue:boss('鵺',52,68,[1,8,1,9,3],'kitsu'),karakuri:boss('大からくり',52,52,[8,2,7,10,8,5],'karaku'),orochi:boss('八岐大蛇',62,48,[3,9,8,6,5,7],'hebi'),tokoyami:boss('常闇',62,56,[5,8,9,1,10,7,6],'honoo')});
const BT=[150,300,NIGHT],BHP=[2200,8000,38000]; // ボスが出る時刻と、その枠の体力（ステージの倍率がかかる）
const S=()=>STAGES[G?G.st:save.stage];
const sm=k=>1+(S()[k]-1)*Math.min(1,.25+G.t/400); // ステージの倍率は、序盤はゆるく、時間とともに本来の値へ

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
const SFX={hit:()=>noise(.05,.16,1700),kill:()=>{const c=Math.min(G.combo,120);tone(300+c*4,90+c,.12,.11,'triangle');if(c>30)noise(.05,.07,900+c*12)},gem:()=>{G.gp=AC.currentTime-(G.gt||0)<.35?Math.min(G.gp+1,20):0;G.gt=AC.currentTime;const f=520*Math.pow(1.0595,G.gp);tone(f,f*1.5,.09,.06,'triangle')},hurt:()=>{tone(170,60,.2,.35,'sawtooth');noise(.1,.25,500)},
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
let lite=false,AR=1,CW=390,CH=844,Z=1,DPR=1,VW=390,VH=844,veil;
function resize(){
  CW=innerWidth;CH=innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=CW*DPR;cv.height=CH*DPR;AR=Math.min(DPR,lite?.75:1.25);for(const q of[atk,rim]){q.canvas.width=CW*AR;q.canvas.height=CH*AR}
  Z=Math.sqrt(CW*CH/(390*800));VW=CW/Z;VH=CH/Z;
  veil=mk(CW/4|0||1,CH/4|0||1);const q=veil.getContext('2d'),d=Math.hypot(veil.width,veil.height)/2,r=q.createRadialGradient(veil.width/2,veil.height/2,d*.18,veil.width/2,veil.height/2,d);
  r.addColorStop(0,'rgba(10,18,44,0)');r.addColorStop(.55,'rgba(10,18,44,.5)');r.addColorStop(1,'rgba(8,12,34,.9)');q.fillStyle=r;q.fillRect(0,0,veil.width,veil.height);
}
addEventListener('resize',resize);resize();
const GC={};
function ground(i){if(GC[i])return GC[i];const s=STAGES[i].g,c=mk(512,512),q=c.getContext('2d');q.fillStyle=s[0];q.fillRect(0,0,512,512);
  const blob=(x,y,r,col)=>{q.fillStyle=col;for(const ox of[-512,0,512])for(const oy of[-512,0,512]){q.beginPath();q.ellipse(x+ox,y+oy,r,r*.55,0,0,TAU);q.fill()}};
  for(let i=0;i<14;i++)blob(rnd(512),rnd(512),rnd(30,85),s[1+i%2]);
  q.lineCap='round';q.lineWidth=2;for(let i=0;i<190;i++){const x=rnd(8,504),y=rnd(10,504);q.strokeStyle=pick(s[3]);q.beginPath();q.moveTo(x-3,y);q.lineTo(x-4,y-6);q.moveTo(x,y);q.lineTo(x+1,y-8);q.moveTo(x+3,y);q.lineTo(x+6,y-5);q.stroke()}
  for(let i=0;i<16;i++){const x=rnd(10,500),y=rnd(10,500);q.fillStyle=pick(s[4]);for(let a=0;a<5;a++){q.beginPath();q.arc(x+Math.cos(a*1.257)*2.6,y+Math.sin(a*1.257)*2.6,1.8,0,TAU);q.fill()}}
  for(const k in GC)delete GC[k];return GC[i]=c}
const GL={lamp:glow(128,'rgba(255,186,92,.5)'),red:glow(64,'rgba(255,70,50,.55)'),cy:glow(40,'rgba(110,240,225,.5)')};

/* ---------- 状態 ---------- */
let G=null,state='title',clock=0;
const needXp=l=>Math.round(5+(l-1)*5+Math.max(0,l-12)*6+Math.max(0,l-24)*12);
function newGame(run){
  const ch=run?run.p.char:save.char,c=CHARS[ch],u=save.up;
  const p={char:ch,x:0,y:0,fx:1,fy:0,face:1,hp:0,xp:0,lv:1,w:{[c.w]:c.lv||1,...c.w2},ev:{},fu:{},ps:{...c.ps},rr:1+(u.rr||0)+(c.rr||0),rev:(u.rev||0)+(c.rev||0),vx:0,vy:0,inv:0,walk:0};
  G={t:0,fo:[],bm:[],st:run?run.st||0:save.stage,hz:[],gt2:6,p,q:[],dr:null,combo:0,ct:0,best:0,call:null,ult:0,uses:0,slow:0,gp:0,white:0,en:[],bu:[],eb:[],it:[],fx:[],tx:[],kills:0,coins:0,pend:0,chest:0,bi:0,sp:0,ev:45,evn:0,cd:{},boss:null,shake:0,pulse:0,id:0,over:0};
  recalc();p.hp=p.max;
  if(run){Object.assign(p,run.p);p.x=p.y=0;p.inv=2;for(const k of['t','kills','coins','pend','chest','bi','ev','evn','ult','uses','best'])G[k]=run[k]||0;recalc()}
  resetStick();setState('play');own();
  if(G.pend||G.chest)openLevel();
}
function recalc(){const p=G.p,c=CHARS[p.char],u=save.up,s=k=>p.ps[k]||0;
  const om=p.max||0;const sb=1+((save.star[p.char]||1)-1)*.06;p.atk=sb*c.atk*(1+(u.atk||0)*.05)*(1+s('fude')*.12);p.area=(c.area||1)*(1+s('senko')*.09);p.spd=118*c.spd*(1+(u.spd||0)*.03)*(1+s('geta')*.08);
  p.max=Math.round(c.hp*sb)+(u.hp||0)*10+s('mamori')*20;if(om&&p.max>om)p.hp+=p.max-om;p.haste=(c.haste||1)*Math.pow(.93,s('sensu'));p.mag=52*(c.mag||1)*(1+s('neko')*.3);p.gold=(c.gold||1)*S().coin*(1+(u.gold||0)*.15)*(1+s('neko')*.1);p.arm=(c.arm||0)+s('kasa')*1.5;p.reg=(c.reg||0)+s('onigiri')*.4;p.xpm=(c.xp||1)*(1+(u.xp||0)*.06)}
function saveRun(){if(!G||G.over||!['play','level','paused'].includes(state))return;const o={p:G.p,st:G.st};for(const k of['t','kills','coins','pend','chest','bi','ev','evn','ult','uses','best'])o[k]=G[k];if(G.boss)o.bi=Math.max(0,G.bi-1);store.set('hyakki1run',o)}

/* ---------- 敵 ---------- */
const hpMul=()=>{const m=G.t/60;return sm('hp')*(.85+m*.2+m*m*.05+Math.max(0,m-4)**2*.22)};
function spawn(k,x,y,o){
  const p=G.p,d=E[k];if(x===undefined){const a=rnd(TAU),R=Math.hypot(VW,VH)/2+40;x=p.x+Math.cos(a)*R;y=p.y+Math.sin(a)*R}
  const h=d.boss?(o&&o.hp)||d.hp:d.hp*hpMul();const e=Object.assign({id:++G.id,k,d,x,y,r:d.r,hp:h,max:h,spd:d.spd*sm('spd')*rnd(.9,1.1),kx:0,ky:0,fl:0,ph:rnd(9),hc:0,slow:0,o:0,ko:0,st:2.5,m:0},o);G.en.push(e);return e}
function spawner(dt){
  const t=G.t,m=t/60;
  if(G.bi<3&&t>=BT[G.bi]){const fin=G.bi===2,k=S().boss[G.bi],h=BHP[G.bi]*(G.st?G.st<3?.8:1:.62)*S().hp*(fin?(S().fin||1)*(1+G.st*.15)*(G.st<11?1.3:1):1),b=spawn(k,G.p.x,G.p.y-Math.max(VH/2+60,300),{hp:h,max:h,fin});G.boss=b;G.bi++;banner(fin?E[k].n+' あらわる　倒せば夜明け':E[k].n+' あらわる');sfx('boss')}
  const final=G.boss&&G.boss.fin,cn=sm('cnt'),cap=Math.min(290,(22+m*36)*(final?.5:1)*cn),rate=cn*(2.3+m*2.1)*(G.boss?.55:1);
  G.sp+=dt*(G.en.length<cap*.5?rate*2:rate);
  while(G.sp>=1){G.sp--;if(G.en.length>=cap)continue;let s=0;const c=S().pool.filter(w=>t>=w[1]&&t<w[2]);for(const w of c)s+=w[3];let q=rnd(s);for(const w of c)if((q-=w[3])<=0){spawn(w[0]);break}}
  if(t>=G.ev&&t<NIGHT-15){G.ev+=50;const n=G.evn++,av=S().pool.filter(w=>t>=w[1]&&t<w[2]&&!E[w[0]].heavy&&!E[w[0]].shoot).map(w=>w[0]),k=pick(av);
    if(n%2===0){const N=Math.round(22+m*6),R=Math.hypot(VW,VH)/2+10;for(let i=0;i<N;i++){const a=i/N*TAU;spawn(k,G.p.x+Math.cos(a)*R,G.p.y+Math.sin(a)*R,{spd:36})}banner('囲まれた！')}
    else{const a=rnd(TAU),c=Math.cos(a),s=Math.sin(a),R=Math.hypot(VW,VH)/2+60;for(let i=0;i<34+m*6;i++){const b=i*17,o=(i%4-1.5)*32;spawn(pick(av),G.p.x-c*(R+b)-s*o,G.p.y-s*(R+b)+c*o,{par:[c*125,s*125],life:12+b/125})}banner('百鬼夜行が通る')}}
  gimmick(dt)}
// ステージの仕掛け（風と氷は update の移動で効く）
const gim=k=>[].concat(S().gim).includes(k);
const wind=()=>gim('wind')?Math.sin(G.t*.35)*38:0;
// 光線：赤い帯で予告してから撃つ。half はボスから片側だけに伸びる
function beam(x,y,a,o={}){if(G.bm.length<14)G.bm.push({x,y,a,w:15,t:1.05,on:.3,d:16,...o})}
function beams(dt){const p=G.p;for(const b of G.bm){const was=b.t;b.t-=dt;if(was>0&&b.t<=0)sfx('bolt');if(b.t<=0&&b.t>-b.on){const c=Math.cos(b.a),s=Math.sin(b.a),dx=p.x-b.x,dy=p.y-b.y;if(Math.abs(dx*s-dy*c)<b.w+5&&(!b.half||dx*c+dy*s>0))hurt(b.d)}}G.bm=G.bm.filter(b=>b.t>-b.on)}
function gimmick(dt){if(gim('beam')&&G.t>20&&(G.gb=(G.gb??4)-dt)<=0){G.gb=rnd(4,6);for(let i=0;i<(G.t>260?2:1);i++)beam(G.p.x+rnd(-70,70),G.p.y+rnd(-70,70),rnd(TAU),{t:1.25})}
  if(!gim('meteor'))return;if((G.gt2-=dt)<=0){G.gt2=rnd(1.6,2.8);const n=1+(G.t>240?1:0)+(G.t>400?1:0);for(let i=0;i<n;i++)hazard(G.p.x+rnd(-130,130),G.p.y+rnd(-170,170),rnd(36,52),1.3)}}
function hazard(x,y,r,t=1.1,d=14){if(G.hz.length<44)G.hz.push({x,y,r,t,m:t,d})}
// 近傍探索用の格子
const CS=48;let grid=new Map();const key=(x,y)=>(Math.floor(x/CS)+5e4)*1e5+Math.floor(y/CS)+5e4;
function regrid(){grid.clear();for(const e of G.en){const k=key(e.x,e.y),a=grid.get(k);a?a.push(e):grid.set(k,[e])}}
function near(x,y,r,f){const R=r+52;for(let i=Math.floor((x-R)/CS);i<=Math.floor((x+R)/CS);i++)for(let j=Math.floor((y-R)/CS);j<=Math.floor((y+R)/CS);j++){const a=grid.get((i+5e4)*1e5+j+5e4);if(a)for(const e of a){if(e.dead)continue;const q=r+e.r,dx=e.x-x,dy=e.y-y;if(dx*dx+dy*dy<q*q&&f(e,dx,dy)===false)return}}}
function hit(e,d,kx=0,ky=0){
  if(e.dead)return;const cr=Math.random()<.12+(CHARS[G.p.char].crit||0);d=d*G.p.atk*rnd(.9,1.1)*(cr?2.2:1);if(e.d.boss)d=Math.min(d*(CHARS[G.p.char].bs||1),e.max*.04);e.hp-=d;e.fl=.09;if(!e.d.boss){const q=e.d.heavy?.2:1;e.kx+=kx*q;e.ky+=ky*q}
  if(G.tx.length<36)G.tx.push({x:e.x+rnd(-6,6),y:e.y-e.r-4,v:Math.max(1,Math.round(d)),t:cr?.75:.55,cr});
  if(e.hp<=0)kill(e);else sfx('hit')}
const CALLS={50:'お見事！',100:'百鬼斬り！',200:'疾風怒濤！',300:'鬼神のごとし！',500:'天下無双！',1000:'伝説の夜！'};
const ultNeed=()=>Math.round(110*(1+G.uses*.5));
function vacuum(){for(const o of G.it)if(o.k==='gem'||o.k==='coin')o.z=o.z||220}
function shout(t){G.call={t,s:1.3}}
function combo(){G.combo++;G.ct=1.2;G.best=Math.max(G.best,G.combo);if(!G.ulting)G.ult=Math.min(ultNeed(),G.ult+(CHARS[G.p.char].ult||1));
  const c=CALLS[G.combo]||(G.combo>1000&&G.combo%500===0?G.combo+'連！':0);if(c){shout(c);vacuum();G.ult=Math.min(ultNeed(),G.ult+ultNeed()*.15);sfx('lv');G.shake=Math.max(G.shake,.15)}}
// 奥義：画面の妖怪を一掃し、落ちている勾玉をすべて吸い寄せる
function ultimate(){if(!G||state!=='play'||G.over||G.ult<ultNeed())return;const p=G.p;G.ult=0;G.uses++;G.ulting=1;p.inv=Math.max(p.inv,1.5);G.slow=.55;G.white=.5;G.shake=.5;shout('奥義 暁光');sfx('boom');sfx('win');
  G.eb=[];G.hz=[];G.bm=[];G.fx.push({k:'dawn',x:p.x,y:p.y,r:Math.hypot(VW,VH)*.62,t:.9,m:.9});
  for(const e of onScreen()){const d=Math.hypot(e.x-p.x,e.y-p.y)||1;hit(e,(e.d.boss?600:500)*(1+G.t/240),(e.x-p.x)/d*500,(e.y-p.y)/d*500)}
  G.ulting=0;vacuum();hud()}
function kill(e){e.dead=1;G.kills++;const lc=CHARS[G.p.char].leech;if(lc&&G.p.hp>0)G.p.hp=Math.min(G.p.max,G.p.hp+lc);combo();if(AC&&!save.mute)sfx('kill');
  if(!e.d.boss&&G.fx.length<240){const a=Math.atan2(e.y-G.p.y,e.x-G.p.x)+rnd(-.35,.35),v=rnd(190,400);G.fx.push({k:'fly',s:SP[e.k],x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:rnd(-14,14),t:.42,m:.42})}
  burst(e.x,e.y,e.d.boss?40:5,e.d.boss?'#f0c25a':'#d9c8f0');
  if(e.d.boss){if(G.boss===e)G.boss=G.en.find(o=>o.d.boss&&!o.dead)||null;if(e.fin)return win();drop('chest',e.x,e.y);for(let i=0;i<14;i++)drop('coin',e.x+rnd(-50,50),e.y+rnd(-50,50));G.shake=.5;sfx('boom');return}
  gem(e.x,e.y,e.d.xp);const q=Math.random();if(q<.022)drop('coin',e.x+8,e.y);else if(q<.0285)drop('dango',e.x,e.y+8);else if(q<.031)drop('bell',e.x,e.y+8)}
const drop=(k,x,y,v)=>G.it.push({k,x,y,v,z:0,ph:rnd(6)});
function gem(x,y,v){if(G.it.length>260){const o=G.it.find(i=>i.k==='gem'&&!i.z);if(o){o.v+=v;return}}drop('gem',x,y,v)}
function burst(x,y,n,col,s=90){for(let i=0;i<n&&G.fx.length<260;i++){const a=rnd(TAU),v=rnd(s*.3,s);G.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:rnd(.25,.5),m:.5,col,r:rnd(2,4)})}}
function hurt(d){const p=G.p;if(p.inv>0||G.over)return;d*=sm('dmg');p.hp-=Math.max(1,d-p.arm);p.inv=.32;G.shake=Math.max(G.shake,.16);G.red=.3;sfx('hurt',.1);
  if(p.hp<=0){if(p.rev>0){p.rev--;p.hp=p.max*.6;p.inv=3;banner('身代わり地蔵が守ってくれた');for(const e of G.en)if(Math.hypot(e.x-p.x,e.y-p.y)<220)hit(e,120/p.atk,0,0);G.fx.push({k:'ring',x:p.x,y:p.y,r:220,t:.5,m:.5,col:'#fff6e4'})}else{p.hp=0;G.over=1;G.ot=1.1;sfx('lose')}}}
function shoot(x,y,a,s=95,d=10,w=0,t=6){if(G.eb.length<170)G.eb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t,d,w})}
// まわりを囲む弾。一か所だけ抜け道がある
function closing(n,r=185){const p=G.p,x=p.x,y=p.y,k=Math.random()*n|0;for(let i=0;i<n;i++){if((i-k+n)%n<Math.ceil(n/6))continue;const a=i/n*TAU;shoot(x+Math.cos(a)*r,y+Math.sin(a)*r,a+Math.PI,78,15,.75,r*1.7/78)}}
function enemies(dt){
  const p=G.p,far=Math.hypot(VW,VH)/2+150;
  for(const e of G.en){if(e.dead)continue;
    const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;let vx=dx/d,vy=dy/d,s=e.spd;e.ph+=dt;if(e.fl>0)e.fl-=dt;if(e.frz>0){e.frz-=dt;if(!e.d.boss)continue}
    if(e.par){vx=e.par[0]/125;vy=e.par[1]/125;s=125;if((e.life-=dt)<0){e.par=null}}
    else if(d>far&&!e.d.boss){const a=Math.atan2(p.fy,p.fx)+rnd(-1.2,1.2);e.x=p.x+Math.cos(a)*(far-90);e.y=p.y+Math.sin(a)*(far-90);continue}
    if(e.d.hop)s*=.35+1.5*Math.max(0,Math.sin(e.ph*6));
    if(e.d.shoot){if(d<170)s*=-.5;else if(d<215)s=0;if(Math.abs(e.kx)+Math.abs(e.ky)>60)e.st=Math.max(e.st,.8);if((e.st-=dt)<0&&d<330){e.st=3.4;shoot(e.x,e.y,Math.atan2(dy,dx))}}
    if(e.d.boss)s=bossAI(e,dt,d,dx,dy,s);if(e.dash){vx=e.dx;vy=e.dy;s=330}
    if(e.slow>0){e.slow-=dt;if(!e.d.boss)s*=.62}
    e.x+=(vx*s+e.kx)*dt;e.y+=(vy*s+e.ky)*dt;const f=Math.exp(-7*dt);e.kx*=f;e.ky*=f;e.dirx=vx;
    if(d<e.r+9){hurt(e.d.dmg*(1+G.t/420))}
  }
  // 重なりをほどく
  for(const[k,a]of grid)for(const q of[0,1,1e5,1e5+1,1e5-1]){const b=q?grid.get(k+q):a;if(!b)continue;
    for(let i=0;i<a.length;i++)for(let j=q?0:i+1;j<b.length;j++){const e=a[i],o=b[j];if(e.par||o.par)continue;const x=o.x-e.x,y=o.y-e.y,R=(e.r+o.r)*.85,d2=x*x+y*y;if(d2<R*R&&d2>.01){const d=Math.sqrt(d2),m=(R-d)/d*.25,we=e.d.boss?0:e.d.heavy?.4:1,wo=o.d.boss?0:o.d.heavy?.4:1;e.x-=x*m*we;e.y-=y*m*we;o.x+=x*m*wo;o.y+=y*m*wo}}}
}
function bossAI(e,dt,d,dx,dy,s){
  const A=Math.atan2(dy,dx),rage=e.hp<e.max*.5;e.dash=0;
  // 体力が半分で激怒。新しいステージの最後のボスは、残り4分の1でもう一度暴れる
  if(rage&&!e.rg||e.rg===1&&e.fin&&G.st>10&&e.hp<e.max*.25){e.rg=(e.rg||0)+1;e.spd*=1.15;shout(e.d.n+(e.rg>1?' 最後の力！':' 激怒！'));sfx('boss');G.shake=.4;for(let i=0;i<20;i++)shoot(e.x,e.y,i/20*TAU,90,15,.4);if(e.rg>1)closing(18);e.m=0;e.st=1.2;return 0}
  if(e.m===0){if((e.st-=dt)<0){const o=e.d.pat;e.m=o[e.c=((e.c||0)+1)%o.length];e.st=e.m===1?.75:.5;e.dx=Math.cos(A);e.dy=Math.sin(A);e.n=rage?(e.fin?2:1):0;e.sp=0;
      if(d>520){e.m=0;e.st=.5;return s*3}}return d>330?s*2.4:s}
  e.st-=dt;
  if(e.m===1){if(e.st<0){e.m=4;e.st=.85;sfx('drum')}return 0} // 突進の溜め
  if(e.m===4){e.dash=1;if(e.st<0){if(e.n-->0){e.m=1;e.st=.5;e.dx=Math.cos(A);e.dy=Math.sin(A)}else{e.m=0;e.st=rage?.9:1.6}}return 330}
  if(e.m===5){if(e.st<0){const T=rage?2.2:1.7;e.sp+=dt;e.sq=(e.sq||0)-dt;if(e.sq<=0){e.sq=.11;const a=e.sp*2.6;for(let i=0;i<(e.fin?4:3);i++)shoot(e.x,e.y,a+i/(e.fin?4:3)*TAU,108,14)}if(e.sp>T){e.m=0;e.st=rage?1:1.6}}return 0}
  if(e.m===6&&e.st<0){const n=(e.fin?7:4)+(rage?3:0);hazard(G.p.x,G.p.y,48);for(let i=0;i<n;i++)later(i*.13,()=>hazard(G.p.x+rnd(-140,140),G.p.y+rnd(-180,180),rnd(38,54)));sfx('drum');e.m=0;e.st=rage?1.4:2;return 0}
  if(e.m===8&&e.st<0){const n=rage?5:3;for(let i=0;i<n;i++)beam(e.x,e.y,A+(i-(n-1)/2)*.42,{half:1,w:17,t:.95});if(e.fin&&rage)later(.7,()=>{for(let i=0;i<4;i++)beam(e.x,e.y,A+.21+(i-1.5)*.42,{half:1,w:17,t:.95})});sfx('drum');e.m=0;e.st=rage?1.7:2.3;return 0}
  if(e.m===9&&e.st<0){closing(e.fin?18:14);if(rage)later(1.1,()=>closing(16,220));sfx('drum');e.m=0;e.st=rage?1.8:2.4;return 0}
  if(e.m===10&&e.st<0){const k=rage?3:1;for(let j=0;j<k;j++){const a=A+(j-(k-1)/2)*.5;for(let i=1;i<9;i++)later(i*.09,()=>hazard(e.x+Math.cos(a)*i*52,e.y+Math.sin(a)*i*52,32,.8,16))}sfx('boom');e.m=0;e.st=rage?1.3:2;return 0}
  if(e.m===7&&e.st<0){for(let i=0;i<8;i++){const a=i/8*TAU;spawn(e.d.call,e.x+Math.cos(a)*70,e.y+Math.sin(a)*70)}sfx('boss');e.m=0;e.st=1.3;return 0}
  if(e.st<0){const n=e.fin?18:14;
    if(e.m===2)for(let i=0;i<n;i++)shoot(e.x,e.y,A+i/n*TAU,rage?125:100,15);else for(let i=-2;i<3;i++)for(let j=0;j<(rage?3:2);j++)shoot(e.x,e.y,A+i*.22,115+j*35,15);
    sfx('drum');e.m=0;e.st=rage?.9:1.6}
  return 0}

/* ---------- 武器 ---------- */
const evo=w=>G.p.w[w]>6?G.p.ev[w]||0:-1; // 進化先の番号。未進化は -1
function stat(w,k){const l=G.p.w[w],d=W[w];if(l<7)return d[k][l-1];const v=d.evo[evo(w)][k]??d[k][5];if(k==='dmg')return v*(1+.2*(Math.min(l,MAXL)-7))*(l>=TOP?1.5:1);if(l>=TOP){if(k==='cnt')return Math.ceil(v*1.5);if(k==='cd')return v*.8;if(k==='r')return v*1.2}return v}
const later=(t,f)=>G.q.push({t,f});
const aura=()=>G.p.w.shio&&evo('shio')<1, orbit=()=>G.p.w.onibi&&evo('onibi')!==1;
function nearest(n,R=340){const p=G.p,a=[];for(const e of G.en)if(!e.dead){const d=Math.hypot(e.x-p.x,e.y-p.y)-e.r;if(d<R)a.push([d,e])}return a.sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1])}
const onScreen=()=>G.en.filter(e=>!e.dead&&Math.abs(e.x-G.p.x)<VW/2&&Math.abs(e.y-G.p.y)<VH/2);
function blast(x,y,r,d,kb=120){near(x,y,r,(e,dx,dy)=>{const q=Math.hypot(dx,dy)||1;hit(e,d,dx/q*kb,dy/q*kb)})}
const FIRE={
  ofuda(l){const c=stat('ofuda','cnt'),t=nearest(c);if(!t.length)return false;for(let i=0;i<c;i++){const e=t[i%t.length],a=Math.atan2(e.y-G.p.y,e.x-G.p.x)+(i-(c-1)/2)*.22;G.bu.push({k:'ofuda',x:G.p.x,y:G.p.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:8*G.p.area,d:stat('ofuda','dmg'),pi:stat('ofuda','pierce'),t:1.5,tg:e,h:[]})}},
  hamaya(){const c=stat('hamaya','cnt'),A=Math.atan2(G.p.fy,G.p.fx);for(let i=0;i<c;i++){const a=A+(i-(c-1)/2)*.16;G.bu.push({k:'arrow',x:G.p.x,y:G.p.y,vx:Math.cos(a)*470,vy:Math.sin(a)*470,r:10*G.p.area,d:stat('hamaya','dmg'),pi:stat('hamaya','pierce'),t:1.1,h:[]})}},
  taiko(){G.fx.push({k:'wave',x:G.p.x,y:G.p.y,r:stat('taiko','r')*G.p.area,t:.4,m:.4,d:stat('taiko','dmg'),h:new Set(),col:'#ffe2a8'});sfx('drum')},
  kaminari(){const s=onScreen();if(!s.length)return false;const r=stat('kaminari','r')*G.p.area;for(let i=0;i<stat('kaminari','cnt');i++){const e=pick(s);G.fx.push({k:'bolt',x:e.x,y:e.y,r,t:.28,m:.28,s:rnd(99)});blast(e.x,e.y,r,stat('kaminari','dmg'),60)}sfx('bolt')},
  koma(){for(let i=0;i<stat('koma','cnt');i++){const a=rnd(TAU);G.bu.push({k:'koma',x:G.p.x,y:G.p.y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,r:14*G.p.area,d:stat('koma','dmg'),t:stat('koma','dur')})}},
  // ここから進化先。名前の末尾は evo の番号（0番は元の動きを強くしたもの）
  ofuda1(){for(let i=0;i<stat('ofuda','cnt');i++){const a=rnd(TAU);G.bu.push({k:'crane',x:G.p.x,y:G.p.y,vx:Math.cos(a)*330,vy:Math.sin(a)*330,v:330,r:13*G.p.area,d:stat('ofuda','dmg'),pi:999,t:5,h:[]})}},
  ofuda2(){const n=G.bu.length;if(FIRE.ofuda()===false)return false;for(const b of G.bu.slice(n)){b.bl=stat('ofuda','r')*G.p.area;b.pi=1}},
  onibi2(){const n=8,o=rnd(TAU);for(let i=0;i<n;i++){const a=o+i/n*TAU;G.bu.push({k:'sfire',x:G.p.x,y:G.p.y,vx:Math.cos(a)*190,vy:Math.sin(a)*190,r:13*G.p.area,d:stat('onibi','dmg'),pi:99,t:1.8,h:[]})}},
  hamaya1(){const s=onScreen();if(!s.length)return false;for(let i=0;i<stat('hamaya','cnt');i++){const e=pick(s);later(i*.05,()=>{const x=e.x+rnd(-26,26),y=e.y+rnd(-26,26);G.fx.push({k:'rain',x,y,t:.4,m:.4});later(.18,()=>blast(x,y,stat('hamaya','r')*G.p.area,stat('hamaya','dmg'),30))})}},
  hamaya2(){const e=nearest(1,420)[0];if(!e)return false;const a=Math.atan2(e.y-G.p.y,e.x-G.p.x);G.bu.push({k:'arrow',x:G.p.x,y:G.p.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:36*G.p.area,s:3.4,d:stat('hamaya','dmg'),pi:999,t:.95,h:[]});G.shake=Math.max(G.shake,.1);sfx('bolt')},
  shio1(){for(let i=0;i<stat('shio','cnt');i++){const a=rnd(TAU);G.bu.push({k:'torn',x:G.p.x+Math.cos(a)*50,y:G.p.y+Math.sin(a)*50,vx:Math.cos(a)*85,vy:Math.sin(a)*85,r:stat('shio','r')*G.p.area,d:stat('shio','dmg'),t:4.2,tk:.3,n:0})}},
  shio2(){const p=G.p,r=stat('shio','r')*p.area;G.fx.push({k:'ice',x:p.x,y:p.y,r,t:.55,m:.55});near(p.x,p.y,r,e=>{e.frz=1.3;e.slow=2;hit(e,stat('shio','dmg'))});sfx('bolt')},
  taiko1(){for(let i=0;i<3;i++)later(i*.2,()=>{FIRE.taiko();G.p.hp=Math.min(G.p.max,G.p.hp+.7)})},
  taiko2(){const p=G.p,o=rnd(TAU),x=p.x,y=p.y;for(let i=0;i<6;i++)for(let j=1;j<8;j++)later(j*.055,()=>{const a=o+i/6*TAU,X=x+Math.cos(a)*j*40,Y=y+Math.sin(a)*j*40;G.fx.push({k:'rock',x:X,y:Y,t:.4,m:.4,s:10+j*1.5});blast(X,Y,stat('taiko','r')*p.area,stat('taiko','dmg')*.6,90)});G.shake=Math.max(G.shake,.2);sfx('boom')},
  kaminari1(){let e=nearest(1,320)[0];if(!e)return false;const done=new Set(),pts=[[G.p.x,G.p.y]];for(let i=0;i<stat('kaminari','cnt')&&e;i++){done.add(e);pts.push([e.x,e.y]);hit(e,stat('kaminari','dmg'));let b=null,bd=190;near(e.x,e.y,190,o=>{const d=Math.hypot(o.x-e.x,o.y-e.y);if(!done.has(o)&&d<bd){bd=d;b=o}});e=b}G.fx.push({k:'chain',pts,t:.3,m:.3,s:rnd(99)});sfx('bolt')},
  kaminari2(){const s=onScreen();if(!s.length)return false;const e=s.reduce((a,b)=>b.hp>a.hp?b:a),x=e.x,y=e.y,r=stat('kaminari','r')*G.p.area;G.fx.push({k:'pillar',x,y,r,t:.6,m:.6});blast(x,y,r,stat('kaminari','dmg'),80);G.shake=Math.max(G.shake,.2);sfx('boom');sfx('bolt')},
  koma1(){for(let i=0;i<stat('koma','cnt');i++){const a=rnd(TAU);G.bu.push({k:'koma',s:3.2,x:G.p.x,y:G.p.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,r:44*G.p.area,d:stat('koma','dmg'),t:stat('koma','dur')})}},
  koma2(){const n=G.bu.length;FIRE.koma();for(const b of G.bu.slice(n))b.sp=5},
  hanabi1(){const n=G.bu.length;if(FIRE.hanabi()===false)return false;for(const b of G.bu.slice(n))b.cl=6},
  hanabi2(){for(let i=0;i<stat('hanabi','cnt');i++){const a=rnd(TAU);G.bu.push({k:'nezu',x:G.p.x,y:G.p.y,a,vx:0,vy:0,r:20*G.p.area,d:stat('hanabi','dmg'),t:rnd(2.2,2.8),tk:.2,n:0})}},
  hanabi(){const s=onScreen();if(!s.length)return false;for(let i=0;i<stat('hanabi','cnt');i++){const e=pick(s);G.bu.push({k:'hanabi',x:G.p.x,y:G.p.y,sx:G.p.x,sy:G.p.y,ex:e.x,ey:e.y,t:.6,r:stat('hanabi','r')*G.p.area,d:stat('hanabi','dmg')})}}
};
function weapons(dt){
  const p=G.p;fusions(dt);
  for(const w in p.w){
    const v=evo(w);if(w==='onibi'&&v===1){dragon(dt);continue}
    if(w==='onibi'){const c=stat(w,'cnt'),R=stat(w,'r')*p.area;for(let i=0;i<c;i++){const a=G.t*2.9+i/c*TAU,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R;near(x,y,13*p.area,(e,dx,dy)=>{if(e.o<G.t){e.o=G.t+.38;const q=Math.hypot(e.x-p.x,e.y-p.y)||1;hit(e,stat(w,'dmg'),(e.x-p.x)/q*110,(e.y-p.y)/q*110)}})}if(v<2)continue}
    if(w==='shio'&&v<1){G.cd[w]=(G.cd[w]||0)-dt;if(G.cd[w]<=0){G.cd[w]=.5*p.haste;G.pulse=.3;near(p.x,p.y,stat(w,'r')*p.area,e=>{e.slow=.7;hit(e,stat(w,'dmg'))})}continue}
    G.cd[w]=(G.cd[w]??.4)-dt;if(G.cd[w]<=0)G.cd[w]=(FIRE[w+v]||FIRE[w])()===false?.15:stat(w,'cd')*p.haste}
  for(const o of G.q)if((o.t-=dt)<=0&&!G.over)o.f();G.q=G.q.filter(o=>o.t>0);
  for(const b of G.bu){b.t-=dt;
    if(b.k==='hanabi'){const q=1-b.t/.6;b.x=b.sx+(b.ex-b.sx)*q;b.y=b.sy+(b.ey-b.sy)*q;b.z=Math.sin(q*Math.PI)*60;if(b.t<=0){boom(b.x,b.y,b.r,b.d);if(b.cl)for(let i=0;i<b.cl;i++)later(.12+i*.07,()=>{const a=i/b.cl*TAU;boom(b.x+Math.cos(a)*b.r*1.15,b.y+Math.sin(a)*b.r*1.15,b.r*.62,b.d*.5)})}continue}
    if(b.k==='torn'){if(Math.random()<dt*1.5){const a=rnd(TAU);b.vx=Math.cos(a)*85;b.vy=Math.sin(a)*85}b.x+=b.vx*dt;b.y+=b.vy*dt;near(b.x,b.y,b.r*1.9,(e,dx,dy)=>{if(e.d.boss||e.d.heavy)return;const q=Math.hypot(dx,dy)||1;e.kx-=dx/q*900*dt;e.ky-=dy/q*900*dt});if((b.n-=dt)<=0){b.n=b.tk;near(b.x,b.y,b.r,e=>hit(e,b.d))}continue}
    if(b.k==='nezu'){b.a+=rnd(-14,14)*dt;const q=Math.atan2(p.y-b.y,p.x-b.x);if(Math.hypot(p.x-b.x,p.y-b.y)>190)b.a=q;b.vx=Math.cos(b.a)*250;b.vy=Math.sin(b.a)*250;b.x+=b.vx*dt;b.y+=b.vy*dt;if((b.n-=dt)<=0){b.n=b.tk;near(b.x,b.y,b.r,e=>hit(e,b.d));burst(b.x,b.y,2,pick(['#ffd25e','#ff6a4d','#7be8cb']),70)}if(b.t<=0)boom(b.x,b.y,stat('hanabi','r')*p.area,b.d*1.8);continue}
    if(b.k==='sfire'){const c=Math.cos(1.7*dt),s=Math.sin(1.7*dt),x=b.vx;b.vx=x*c-b.vy*s;b.vy=x*s+b.vy*c}
    if(b.k==='crane'&&(!b.tg||b.tg.dead))b.tg=pick(nearest(8,330))||{x:p.x+rnd(-90,90),y:p.y+rnd(-90,90),none:1};
    if(b.tg&&b.tg.none&&Math.random()<dt*3)b.tg=null;
    if(b.tg){if(b.tg.dead){b.tg=nearest(1,260)[0]}else{const a=Math.atan2(b.tg.y-b.y,b.tg.x-b.x);b.vx+=Math.cos(a)*1500*dt;b.vy+=Math.sin(a)*1500*dt;const v=(b.v||300)/Math.hypot(b.vx,b.vy);b.vx*=v;b.vy*=v}}
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.k==='koma'){const X=b.x-p.x,Y=b.y-p.y;if(Math.abs(X)>VW/2-12)b.vx=-Math.sign(X)*Math.abs(b.vx),b.x=p.x+Math.sign(X)*(VW/2-12);if(Math.abs(Y)>VH/2-12)b.vy=-Math.sign(Y)*Math.abs(b.vy),b.y=p.y+Math.sign(Y)*(VH/2-12);
      near(b.x,b.y,b.r,(e,dx,dy)=>{if(e.ko<G.t){e.ko=G.t+.3;hit(e,b.d,dx*5,dy*5);if(b.sp>0&&G.bu.length<90){b.sp--;const a=rnd(TAU);G.bu.push({k:'koma',s:.6,x:b.x,y:b.y,vx:Math.cos(a)*270,vy:Math.sin(a)*270,r:9*p.area,d:b.d*.6,t:1.8})}}})}
    else near(b.x,b.y,b.r,e=>{if(b.h.includes(e.id))return;b.h.push(e.id);if(b.k==='crane'&&b.h.length>2)b.h.shift();if(b.bl){b.t=0;boom(b.x,b.y,b.bl,b.d);return false}hit(e,b.d,b.vx*.25,b.vy*.25);if(b.tg===e)b.tg=null;if(--b.pi<=0){b.t=0;return false}});
  }
  G.bu=G.bu.filter(b=>b.t>0)}

function boom(x,y,r,d){blast(x,y,r,d);G.fx.push({k:'boom',x,y,r,t:.45,m:.45,s:rnd(9)});sfx('boom',.08)}
// 蒼炎の龍：頭が獲物を追い、胴が後ろをついていく
function dragon(dt){const p=G.p;if(!G.dr)G.dr={a:0,rt:0,s:Array.from({length:15},(_,i)=>({x:p.x-i*13,y:p.y}))};const D=G.dr,h=D.s[0],top=p.w.onibi>=TOP;while(top&&D.s.length<23)D.s.push({...D.s[D.s.length-1]});
  if((D.rt-=dt)<=0||!D.tg||D.tg.dead){D.rt=.9;const s=onScreen();D.tg=s.length?pick(s):null}
  if(Math.hypot(h.x-p.x,h.y-p.y)>700)for(const s of D.s){s.x=p.x;s.y=p.y}
  const T=D.tg||p;let q=Math.atan2(T.y-h.y,T.x-h.x)-D.a;q=Math.atan2(Math.sin(q),Math.cos(q));D.a+=clamp(q,-5.5*dt,5.5*dt)+Math.sin(G.t*7)*.02;h.x+=Math.cos(D.a)*300*dt;h.y+=Math.sin(D.a)*300*dt;
  for(let i=1;i<D.s.length;i++){const a=D.s[i-1],b=D.s[i],x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||1;if(d>13){b.x=a.x+x/d*13;b.y=a.y+y/d*13}}
  for(let i=0;i<D.s.length;i+=2){const s=D.s[i];near(s.x,s.y,(i?14:22)*p.area*(top?1.35:1),(e,dx,dy)=>{if(!(e.dr>G.t)){e.dr=G.t+.28;hit(e,stat('onibi','dmg')*(i?1:1.8),dx*3,dy*3)}})}}

/* ---------- 1コマ進める ---------- */
function update(dt){
  const p=G.p;
  if(G.over){G.ot-=dt;effects(dt);if(G.ot<=0)finish(G.over===2);return}
  G.t+=dt;let mx=stick.x,my=stick.y;
  if(!stick.on){mx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);my=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}}
  const m=Math.hypot(mx,my),sl=gim('ice')?1-Math.exp(-9*dt):1,mv=m>.08?p.spd:0;p.vx+=(mx*mv-p.vx)*sl;p.vy+=(my*mv-p.vy)*sl;p.x+=(p.vx+wind())*dt;p.y+=p.vy*dt;if(m>.08){p.fx=mx/m;p.fy=my/m;if(Math.abs(mx)>.1)p.face=mx>0?1:-1;p.walk+=dt*m}else p.walk=0;
  if(p.inv>0)p.inv-=dt;if(p.reg)p.hp=Math.min(p.max,p.hp+p.reg*dt);
  spawner(dt);regrid();weapons(dt);enemies(dt);
  beams(dt);
  for(const h of G.hz)if((h.t-=dt)<=0){if(Math.hypot(h.x-p.x,(h.y-p.y)*1.25)<h.r+6)hurt(h.d);G.fx.push({k:'hit',x:h.x,y:h.y,r:h.r,t:.35,m:.35});sfx('boom',.08)}G.hz=G.hz.filter(h=>h.t>0);
  for(const b of G.eb){if(b.w>0){b.w-=dt;continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(Math.hypot(b.x-p.x,b.y-p.y)<13){hurt(b.d);b.t=0}}G.eb=G.eb.filter(b=>b.t>0);
  for(const i of G.it){const dx=p.x-i.x,dy=p.y-i.y,d=Math.hypot(dx,dy);i.ph+=dt;if(!i.z&&i.k!=='chest'&&d<p.mag)i.z=130;if(i.z){i.z+=700*dt;const q=Math.min(1,i.z*dt/(d||1));i.x+=dx*q;i.y+=dy*q}if(d<(i.k==='chest'?28:15)){i.gone=1;take(i)}}
  G.it=G.it.filter(i=>!i.gone);
  effects(dt);G.en=G.en.filter(e=>!e.dead);
  if((G.pend||G.chest)&&!G.over&&state==='play')openLevel()}
function effects(dt){
  for(const f of G.fx){f.t-=dt;if(f.k==='p'||f.k==='fly'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.94;f.vy*=.94}
    if(f.k==='wave'&&!G.over){f.x=G.p.x;f.y=G.p.y;const r=f.r*(1-f.t/f.m);near(f.x,f.y,r,(e,dx,dy)=>{if(f.h.has(e.id))return;f.h.add(e.id);const q=Math.hypot(dx,dy)||1;hit(e,f.d,dx/q*330,dy/q*330)})}}
  G.fx=G.fx.filter(f=>f.t>0);for(const t of G.tx){t.t-=dt;t.y-=34*dt}G.tx=G.tx.filter(t=>t.t>0);if(G.shake>0)G.shake-=dt;if(G.pulse>0)G.pulse-=dt;if(G.red>0)G.red-=dt;if(G.white>0)G.white-=dt;if(G.ct>0&&(G.ct-=dt)<=0)G.combo=0;if(G.call&&(G.call.s-=dt)<=0)G.call=null;if(G.ban>0&&(G.ban-=dt)<=0)$('ban').hidden=true}
function take(i){const p=G.p;
  if(i.k==='gem'){p.xp+=i.v*p.xpm;sfx('gem',.03);while(p.xp>=needXp(p.lv)){p.xp-=needXp(p.lv);p.lv++;G.pend++}}
  else if(i.k==='coin'){G.coins+=5*p.gold;sfx('coin')}
  else if(i.k==='dango'){p.hp=Math.min(p.max,p.hp+30);sfx('pick');burst(p.x,p.y,10,'#8fe0a0')}
  else if(i.k==='bell'){for(const o of G.it)if(o.k==='gem')o.z=o.z||200;sfx('pick')}
  else{G.chest+=2;sfx('win')}}
function win(){G.over=2;G.ot=3.2;G.boss=null;for(const e of G.en)if(!e.dead){e.dead=1;if(Math.random()<.4)burst(e.x,e.y,3,'#fff0c0')}G.eb=[];G.hz=[];G.bm=[];G.shake=.6;sfx('win')}
function finish(w){
  const s=S(),got=Math.floor(G.coins+(G.kills/12+G.t/10+(w?150:0))*s.coin),first=w&&save.clear<=G.st,gift=first?(G.st+1)*50:0,nb=G.t>(save.bestS[G.st]||0);save.coins+=got+gift;if(w)save.wins++;if(first)save.clear=G.st+1;
  save.best=Math.max(save.best,G.t);if(nb)save.bestS[G.st]=G.t;const next=w&&G.st<STAGES.length-1;if(next)save.stage=G.st+1;persist();store.del('hyakki1run');
  $('rt').textContent=w?(G.st===STAGES.length-1?'永い夜が終わった！':'夜が明けた！'):'夜にのまれた';$('rs').textContent=w?`${nth(G.st)}「${s.n}」をこえた。`+(first&&next?'次の夜への道が開いた。':''):nb?'このステージの最長記録を更新！':'神社の強化やガチャの仲間で、次はもっと楽になる。';
  $('again').textContent=next?`次へ：${nth(G.st+1)} ${STAGES[G.st+1].n}`:'もう一度';
  $('rinfo').innerHTML=[['生き延びた時間',mmss(G.t)],['倒した妖怪',G.kills+' 体'],['たどり着いたレベル',G.p.lv],['最大連続討伐',G.best+' 連'],['持ち帰った小判',got+' 枚']].concat(gift?[['初クリアのごほうび',gift+' 枚']]:[]).map(r=>`<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('');setState('result')}

/* ---------- 強化の選択 ---------- */
let cards=[],openAt=0;
function options(){const p=G.p,a=[],nw=Object.keys(p.w).length+Object.keys(p.fu).length,np=Object.keys(p.ps).length;
  const ev=Object.keys(p.w).filter(w=>p.w[w]===6).flatMap(w=>W[w].evo.map((e,i)=>({t:'w',k:w,ev:i+1,ok:p.ps[e.need]})).filter(o=>o.ok));
  for(const w in W){const l=p.w[w]||0;if(l?l!==6&&l<TOP:nw<MAXW)a.push({t:'w',k:w,top:l===MAXL,q:l===MAXL?2:l?1.5:(nw<3?1.1:.8)*(FUS.some(f=>!p.fu[f.id]&&(f.a===w&&p.w[f.b]||f.b===w&&p.w[f.a]))?1.5:1)})}
  for(const s in PS){const l=p.ps[s]||0;if(l?l<PMAX:np<MAXP)a.push({t:'p',k:s,q:Object.keys(p.w).some(w=>p.w[w]<7&&W[w].evo.some(e=>e.need===s))?1.2:.8})}
  for(const k in p.fu)if(p.fu[k].l<FMAX)a.push({t:'f',k,q:1.5});
  const r=ev.slice(0,3);for(const f of fusable().sort(()=>Math.random()-.5).slice(0,2))if(r.length<3)r.push({t:'f',k:f.id,fus:1});while(r.length<3&&a.length){let s=a.reduce((x,o)=>x+o.q,0),q=rnd(s),i=0;while(i<a.length-1&&(q-=a[i].q)>0)i++;r.push(a.splice(i,1)[0])}
  if(!r.length)r.push({t:'x',k:'dango'},{t:'x',k:'coin'});return r}
// 覚醒で威力のほかに伸びるもの
const AWAKE={onibi0:'火の数と輪の大きさも増す',onibi1:'龍が長く大きくなる',onibi2:'火の数と輪の大きさが増し、炎も早く飛ぶ',shio0:'輪も大きく広がる'};
for(const w in W)W[w].evo.forEach((e,i)=>{AWAKE[w+i]??=[(e.cnt||W[w].cnt)&&!(w==='hamaya'&&i===2)&&!(w==='kaminari'&&i===2)?'数':'',(e.r||W[w].r)?'範囲':''].filter(Boolean).concat('速さ').join('と')+'も増す'});
function describe(o){const p=G.p;
  if(o.t==='x')return o.k==='dango'?['お団子','','体力を40回復する']:['小判','','小判を30枚もらう'];
  if(o.t==='p'){const l=p.ps[o.k]||0,f=Object.keys(p.w).filter(w=>p.w[w]<7).flatMap(w=>W[w].evo.filter(e=>e.need===o.k).map(e=>e.n));return[PS[o.k].n,l?'Lv '+(l+1):'新しいお守り',PS[o.k].d+(f.length&&!l?`<br>進化：${f.slice(0,3).join('、')}`:'')]}
  if(o.t==='f'){const f=FUS.find(f=>f.id===o.k);return o.fus?[f.n,'合体技',`${W[f.a].evo[evo(f.a)].n}＋${W[f.b].evo[evo(f.b)].n}。${f.d}。武器の枠が1つ空く`]:[f.n,'Lv '+(p.fu[o.k].l+1),'威力が25%上がる']}
  const d=W[o.k],l=p.w[o.k]||0;if(!l){const m=FUS.filter(f=>!p.fu[f.id]&&(f.a===o.k&&p.w[f.b]||f.b===o.k&&p.w[f.a])).map(f=>W[f.a===o.k?f.b:f.a].n);return[d.n,'新しい武器',`${d.d}。進化の鍵は${d.evo.map(e=>PS[e.need].n).join('、')}${m.length?`<br>合体の相手：${m.join('、')}`:''}`]}
  if(o.ev){const e=d.evo[o.ev-1];return[e.n,d.n+'から進化',e.d]}
  if(o.top)return[d.evo[evo(o.k)].n,'覚醒','極みを超えた最後の段階。威力が1.5倍になり、'+AWAKE[o.k+evo(o.k)]];
  if(l>6)return[d.evo[evo(o.k)].n,'極み '+(l-6)+(l===9?'（最大）':''),'威力がさらに20%上がる'];
  return[d.n,'Lv '+(l+1),Object.keys(LBL).filter(k=>d[k]&&d[k][l]!==d[k][l-1]).map(k=>`${LBL[k]} ${d[k][l-1]}→${d[k][l]}`).join('、')]}
const icon=(k,l)=>ICON[k+(l>6?G.p.ev[k]||0:'')];
function openLevel(){const p=G.p;cards=options();const ev=cards.some(o=>o.ev);openAt=performance.now();sfx('lv');const ch=!G.pend;$('lt').textContent=cards.some(o=>o.fus)&&!ev?'合体の時が来た':ev?'進化の時が来た':cards.some(o=>o.top)?'覚醒の時が来た':ch?'宝箱を開けた！':'レベル '+(G.p.lv-G.pend+1);
  $('cards').innerHTML=cards.map((o,i)=>{const d=describe(o);return`<button class="card ${o.fus?'fus':o.ev||o.top?'ev':''}" data-i="${i}"><img alt="" src="${o.ev?ICON[o.k+(o.ev-1)]:o.t==='w'?icon(o.k,p.w[o.k]||0):ICON[o.k]}"><span class="n m">${d[0]}<small>${d[1]}</small></span><span class="d">${d[2]}</span></button>`}).join('');
  $('reroll').hidden=!G.p.rr;$('reroll').textContent=`引き直す（あと${G.p.rr}回）`;setState('level')}
function choose(i){const o=cards[i],p=G.p;if(!o||state!=='level')return;
  if(o.t==='f'){const f=FUS.find(f=>f.id===o.k);if(o.fus){fuse(f);G.slow=.9;G.white=.35;G.shake=.5;shout(f.n+'！');for(let i=0;i<3;i++)G.fx.push({k:'ring',x:p.x,y:p.y,r:200+i*120,t:.8+i*.15,m:.8+i*.15,col:'#ffd25e'});burst(p.x,p.y,70,'#ffd25e',300);for(const e of onScreen())hit(e,150,(e.x-p.x)*3,(e.y-p.y)*3);sfx('win');sfx('boom')}else p.fu[o.k].l++}
  else if(o.t==='w'){p.w[o.k]=(p.w[o.k]||0)+1;if(o.ev||o.top){if(o.ev){p.ev[o.k]=o.ev-1;(save.seen[o.k]=save.seen[o.k]||[])[o.ev-1]=1;persist()}G.cd[o.k]=.3;G.slow=.5;G.white=.2;G.shake=.3;G.fx.push({k:'ring',x:p.x,y:p.y,r:260,t:.8,m:.8,col:'#ffd25e'});for(const e of G.en)if(!e.dead){const q=Math.hypot(e.x-p.x,e.y-p.y)||1;if(q<260)hit(e,60,(e.x-p.x)/q*600,(e.y-p.y)/q*600)}burst(p.x,p.y,50,'#ffd25e',240);sfx('win')}}else if(o.t==='p')p.ps[o.k]=(p.ps[o.k]||0)+1;else if(o.k==='dango')p.hp=Math.min(p.max,p.hp+40);else G.coins+=30;
  recalc();own();sfx('pick');if(o.ev)banner(W[o.k].evo[o.ev-1].n+' に進化！');if(o.top)banner(W[o.k].evo[evo(o.k)].n+' 覚醒！');if(G.pend)G.pend--;else G.chest--;p.inv=Math.max(p.inv,.6);if(G.pend||G.chest)openLevel();else setState('play')}
$('cards').onclick=e=>{const b=e.target.closest('button');if(b&&performance.now()-openAt>350)choose(+b.dataset.i)}; // 誤タップ防止に少し待つ
$('reroll').onclick=()=>{if(G.p.rr>0&&performance.now()-openAt>350){G.p.rr--;openLevel()}};

/* ---------- 画面の切り替え ---------- */
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function setState(s){state=s;for(const i of['title','level','paused','result','shop','book','gacha','chars','stages'])$(i).hidden=i!==s;$('hud').hidden=!['play','level','paused'].includes(s);if(s==='title')drawTitle();if(s==='shop')drawShop();if(s==='book')drawBook();if(s==='gacha')drawGacha();if(s==='chars')drawChars();if(s==='stages')drawStages();if(s==='paused'){saveRun();$('pinfo').innerHTML=Object.keys(G.p.w).map(w=>{const l=G.p.w[w],d=W[w];return`<p><b>${l>6?d.evo[evo(w)].n:d.n}　${l>6?(l>=TOP?'覚醒':l>=MAXL?'極み（次は覚醒）':l>7?'極み '+(l-7):'進化済み'):'Lv '+l}</b></p>`+(l>6?'':`<p class="ev3">${d.evo.map(e=>`<span class="${G.p.ps[e.need]?'on':''}">${PS[e.need].n}：${e.n}</span>`).join('')}</p>`)}).join('')+Object.keys(G.p.fu).map(k=>`<p><b>${FUS.find(f=>f.id===k).n}　合体技 Lv ${G.p.fu[k].l}</b></p>`).join('')+(h=>h&&`<p class="ev3"><span><b>合体できる組み合わせ（両方を進化させる）</b></span>${h}</p>`)(FUS.filter(f=>!G.p.fu[f.id]&&G.p.w[f.a]&&G.p.w[f.b]).map(f=>`<span class="${G.p.w[f.a]>6&&G.p.w[f.b]>6?'on':''}">${W[f.a].n}＋${W[f.b].n}</span>`).join(''))}hud()}
function banner(t){$('ban').textContent=t;$('ban').hidden=false;G.ban=2.2}
function own(){const p=G.p,f=(s,t)=>`<div><img alt="" src="${s}"><b>${t}</b></div>`;const w=Object.keys(p.w),s=Object.keys(p.ps);$('own').innerHTML=w.map(k=>{const l=p.w[k];return f(icon(k,l),l>=TOP?'覚':l>=MAXL?'極':l>7?'+'+(l-7):l>6?'':l)}).concat(Object.keys(p.fu).map(k=>f(ICON[k],p.fu[k].l>=FMAX?'極':p.fu[k].l))).join('')+'<div></div>'.repeat(Math.max(0,5-w.length-Object.keys(p.fu).length))+s.map(k=>f(ICON[k],p.ps[k]>=PMAX?'極':p.ps[k])).join('')}
function drawBook(){let n=0;const h=Object.keys(W).map(w=>{const d=W[w];return`<div class="paper"><h3 class="m"><img alt="" src="${ICON[w]}">${d.n}</h3>${d.evo.map((e,i)=>{const s=(save.seen[w]||[])[i];n+=s?1:0;return`<div class="row ${s?'':'no'}"><img alt="" src="${ICON[w+i]}"><div><b class="m">${s?e.n:'まだ見ぬ進化'}</b><small>${s?e.d:'まだ選んだことがない'}</small><small class="k">鍵：${PS[e.need].n}</small></div></div>`}).join('')}</div>`}).join('');let m=0;const x=FUS.map((f,i)=>{const s=save.fus[i];m+=s?1:0;return`<div class="row ${s?'':'no'}"><img alt="" src="${ICON[f.id]}"><div><b class="m">${s?f.n:'まだ見ぬ合体技'}</b><small>${s?f.d:'まだ使ったことがない'}</small><small class="k">${W[f.a].n}＋${W[f.b].n}</small></div></div>`}).join('');
  $('found').innerHTML=`進化 ${n}/${Object.keys(W).length*3}　合体技 ${m}/${FUS.length}<br>武器をLv 6にして、鍵のお守りを持つと進化できる`;$('booklist').innerHTML=`<div class="paper"><h3 class="m">合体技</h3><small>進化した武器2つがそろうと、レベルアップのときに合体できる</small>${x}</div>`+h}
function hud(){if(!G||$('hud').hidden)return;const p=G.p;$('xp').firstElementChild.style.width=Math.min(100,p.xp/needXp(p.lv)*100)+'%';$('lv').textContent='Lv '+p.lv;$('tl').hidden=G.t>=NIGHT;$('time').textContent=G.t<NIGHT?mmss(Math.ceil(NIGHT-G.t)):'決戦';$('kc').textContent='討伐 '+G.kills;
  const u=G.ult/ultNeed();$('ult').style.setProperty('--u',Math.floor(u*100)+'%');$('ult').classList.toggle('full',u>=1);$('ult').setAttribute('aria-label',u>=1?'奥義を放つ':'奥義 '+Math.floor(u*100)+'%');
  const b=G.boss;$('boss').hidden=!b;if(b){$('boss').firstElementChild.textContent=b.d.n;$('boss').querySelector('i').style.width=Math.max(0,b.hp/b.max*100)+'%'}}
const IMG={};for(const k in CHARS)IMG[k]=SP[k].c.toDataURL();
const BIMG={};for(const s of STAGES){const k=s.boss[2];BIMG[k]??=SP[k].c.toDataURL()}
const stars=k=>'★'.repeat(save.star[k]||1);
function drawTitle(){const c=CHARS[save.char],s=STAGES[save.stage];
  $('tochars').innerHTML=`<img alt="" src="${IMG[save.char]}"><span><small>キャラ</small><b class="m">${c.n}</b><i>${stars(save.char)}</i></span>`;
  $('tostage').innerHTML=`<img alt="" src="${BIMG[s.boss[2]]}"><span><small>${nth(save.stage)}</small><b class="m">${s.n}</b><i>${save.clear>save.stage?'クリア済み':save.bestS[save.stage]?'最長 '+mmss(save.bestS[save.stage]):'未クリア'}</i></span>`;
  const r=store.get('hyakki1run');$('cont').hidden=!r;if(r)$('cont').textContent=`続きから（${nth(r.st||0)} ${mmss(r.t)}、Lv ${r.p.lv}）`;
  $('togacha').innerHTML='ガチャ'+(save.free?'<small>無料10連！</small>':`<small>小判 ${save.coins}</small>`);$('togacha').classList.toggle('hot',!!save.free);
  $('snd').textContent=$('snd2').textContent=save.mute?'音：なし':'音：あり'}
function drawChars(){const o=Object.keys(CHARS).filter(k=>save.chars.includes(k)).length,c=CHARS[save.char];$('cinfo').innerHTML=`<img alt="" src="${IMG[save.char]}"><div><b class="m">${c.n}　${stars(save.char)}</b><small>${c.d}</small><small>体力 ${Math.round(c.hp*(1+((save.star[save.char]||1)-1)*.06))}　攻撃 ${Math.round(c.atk*100*(1+((save.star[save.char]||1)-1)*.06))}%　足 ${Math.round(c.spd*100)}%</small></div>`;
  $('cnum').textContent=`仲間 ${o}/${Object.keys(CHARS).length}　同じ人がまた出ると★が増え、体力と攻撃が6%ずつ上がる`;
  $('charlist').innerHTML=Object.keys(CHARS).sort((a,b)=>save.chars.includes(b)-save.chars.includes(a)||CHARS[b].r-CHARS[a].r).map(k=>{const c=CHARS[k],o=save.chars.includes(k);return`<button data-k="${k}" class="${o?'':'no'}" aria-pressed="${save.char===k}" ${o?'':'disabled'} style="--rc:${RAR[c.r].c}"><em>${RAR[c.r].n}</em><img alt="" src="${IMG[k]}"><b>${o?c.n:'？？？'}</b><i>${o?stars(k):'ガチャで登場'}</i></button>`}).join('')}
$('charlist').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;save.char=b.dataset.k;persist();audio();sfx('pick');drawChars()};
function drawStages(){$('stagelist').innerHTML=STAGES.map((s,i)=>{const o=i<=save.clear;return`<button data-i="${i}" class="${o?'':'no'}" ${o?'':'disabled'} aria-pressed="${save.stage===i}" style="--sc:${s.g[0]}"><img alt="" src="${BIMG[s.boss[2]]}"><span><small>${nth(i)}${save.clear>i?'　クリア済み':''}</small><b class="m">${o?s.n:'まだ行けない'}</b><small>${o?s.d:nth(i-1)+'をこえると開く'}</small><small class="k">敵の強さ ×${s.hp}　小判 ×${s.coin}</small></span></button>`}).join('')}
$('stagelist').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;save.stage=+b.dataset.i;persist();audio();sfx('pick');setState('title')};

/* ---------- ガチャ（小判だけで引く。通信なし） ---------- */
function rollOne(min=0){save.pity++;let r=0;
  if(save.pity>=GACHA.pity)r=3;else{let q=rnd(RAR.slice(min).reduce((a,x)=>a+x.p,0));r=min;while(r<3&&(q-=RAR[r].p)>=0)r++}
  if(r===3)save.pity=0;const k=pick(Object.keys(CHARS).filter(k=>CHARS[k].r===r));let t,back=0;
  if(!save.chars.includes(k)){save.chars.push(k);save.star[k]=1;t='新しい仲間'}else{const s=save.star[k]||1;if(s<GACHA.star){save.star[k]=s+1;t='★'+(s+1)+'に！'}else{back=GACHA.back[r];save.coins+=back;t='小判 +'+back}}
  return{k,r,t,nw:t==='新しい仲間'}}
function draw(n){const free=n===10&&save.free>0,cost=free?0:n===10?GACHA.ten:GACHA.one;if(save.coins<cost)return;save.coins-=cost;if(free)save.free=0;
  const a=[];for(let i=0;i<n;i++)a.push(rollOne(n===10&&i===9&&!a.some(x=>x.r>=2)?2:0));persist();audio();showPull(a)} // 先に保存してから見せる
let pullT=[];
function showPull(a){for(const t of pullT)clearTimeout(t);pullT=[];const best=Math.max(...a.map(x=>x.r));$('gmain').hidden=true;$('gres').hidden=false;$('gres').className=a.length>1?'many':'one';
  $('gres').innerHTML=`<div class="omi b${best}"><div class="box m">みくじ</div></div>`;$('gbtns').hidden=true;sfx('drum');pullT.push(setTimeout(()=>sfx('drum',0),350),setTimeout(()=>sfx('drum',0),700));
  pullT.push(setTimeout(()=>{$('gres').innerHTML=a.map((x,i)=>`<div class="pc r${x.r}" style="--rc:${RAR[x.r].c};animation-delay:${i*.13}s"><em>${RAR[x.r].n}</em><img alt="" src="${IMG[x.k]}"><b>${CHARS[x.k].n}</b><i class="${x.nw?'nw':''}">${x.t}</i></div>`).join('')+(a.length===1?`<p class="sub">${CHARS[a[0].k].d}</p>`:'');
    a.forEach((x,i)=>pullT.push(setTimeout(()=>sfx(x.r===3?'win':x.r===2?'lv':'pick',0),i*130+60)));pullT.push(setTimeout(()=>{drawGacha(true)},a.length*130+250))},1100))}
function drawGacha(res){$('gmain').hidden=!!res;$('gres').hidden=!res;$('gbtns').hidden=false;$('gcoins').textContent=`小判 ${save.coins} 枚`;
  $('g10').innerHTML=save.free?'無料で10連を引く<small>一度だけ。極以上が1人確定</small>':`10連を引く<small>小判 ${GACHA.ten}（極以上が1人確定）</small>`;$('g10').disabled=!save.free&&save.coins<GACHA.ten;$('g1').innerHTML=`1回引く<small>小判 ${GACHA.one}</small>`;$('g1').disabled=save.coins<GACHA.one;
  $('grate').innerHTML=RAR.map((x,i)=>`<p><span><em style="--rc:${x.c}">${x.n}</em>${Object.values(CHARS).filter(c=>c.r===i).map(c=>c.n).join('、')}</span><b>${x.p}%</b></p>`).join('')+`<p class="kk">あと${GACHA.pity-save.pity}回以内に「神」が必ず出ます。同じ段階の中では、どのキャラも同じ確率です。</p>`}
$('g10').onclick=()=>draw(10);$('g1').onclick=()=>draw(1);
function drawShop(){$('coins').textContent=`小判 ${save.coins} 枚　強化はずっと残ります`;$('shoplist').innerHTML=Object.keys(SHOP).map(k=>{const s=SHOP[k],l=save.up[k]||0,c=s.c*(l+1);return`<button data-k="${k}" ${l>=s.max||save.coins<c?'disabled':''}><b class="m">${s.n}　${l}/${s.max}</b><small>${s.d}</small><span>${l>=s.max?'済':c+' 枚'}</span></button>`}).join('')}
$('shoplist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,l=save.up[k]||0,c=SHOP[k].c*(l+1);if(l>=SHOP[k].max||save.coins<c)return;save.coins-=c;save.up[k]=l+1;persist();audio();sfx('coin');drawShop()};
const start=()=>{audio();store.del('hyakki1run');newGame();shout(nth(G.st)+'　'+S().n)};
$('start').onclick=$('again').onclick=start;
$('cont').onclick=()=>{audio();const r=store.get('hyakki1run');if(r)newGame(r)};
$('toshop').onclick=()=>setState('shop');$('togacha').onclick=()=>{audio();setState('gacha')};$('tochars').onclick=()=>setState('chars');$('tostage').onclick=()=>setState('stages');for(const i of[3,4,5])$('back'+i).onclick=()=>{for(const t of pullT)clearTimeout(t);setState('title')};$('tobook').onclick=()=>setState('book');$('back2').onclick=$('back').onclick=$('home').onclick=()=>setState('title');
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
$('ult').addEventListener('pointerdown',e=>{e.preventDefault();audio();ultimate()});
addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' '&&state==='play'){e.preventDefault();ultimate()}if(e.key==='Escape'&&state==='play')$('pause').click()});addEventListener('keyup',e=>{keys[e.key]=0});
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('.scr'))e.preventDefault()},{passive:false});
function hide(){resetStick();for(const k in keys)keys[k]=0;if(state==='play'&&!G.over)setState('paused');else saveRun();if(AC)AC.suspend().catch(()=>{})}
document.addEventListener('visibilitychange',()=>document.hidden?hide():AC&&audio());addEventListener('pagehide',hide);

/* ---------- 描画 ---------- */
function put(s,x,y,o={}){const{sx=1,sy=1,rot=0,fl=0,k=1}=o;g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(sx*k,sy*k);g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);if(fl){g.globalAlpha=fl;g.drawImage(s.f,-s.w/2,-s.h/2,s.w,s.h)}g.restore()}
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const shadow=(x,y,r)=>{g.fillStyle='rgba(10,20,30,.32)';g.beginPath();g.ellipse(x,y,r,r*.38,0,0,TAU);g.fill()};
// 自分の攻撃：別の画面にまとめて描き、青い縁をつけて薄く重ねる。
// まとめてから薄くするので、いくら重なっても濃くならない。
const BLUE='#4db2ff', RED='#ff1f2e', ATK_A=.38, RIM_A=.75;
function beginAtk(ox,oy){g=atk;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,atk.canvas.width,atk.canvas.height);g.setTransform(AR*Z,0,0,AR*Z,0,0);g.translate(ox,oy);g.lineCap=g.lineJoin='round'}
function endAtk(){
  const c=atk.canvas,w=c.width,h=c.height,o=1.8*AR;
  rim.globalCompositeOperation='source-over';rim.clearRect(0,0,w,h);
  for(const[x,y]of[[o,0],[-o,0],[0,o],[0,-o]])rim.drawImage(c,x,y);
  rim.globalCompositeOperation='destination-out';rim.drawImage(c,0,0);
  rim.globalCompositeOperation='source-in';rim.fillStyle=BLUE;rim.fillRect(0,0,w,h);
  g=main;g.save();g.setTransform(DPR,0,0,DPR,0,0);g.globalAlpha=ATK_A;g.drawImage(c,0,0,CW,CH);g.globalAlpha=RIM_A;g.drawImage(rim.canvas,0,0,CW,CH);g.restore()}
// 敵の攻撃：何よりも手前に、赤い縁で描く
function threats(vis){
  const bl=.5+.5*Math.sin(G.t*24);g.lineJoin='round';
  for(const e of G.en){if(e.dead||!vis(e.x,e.y,320))continue;
    if(e.m===1){const w=e.r*1.7,l=300;g.save();g.translate(e.x,e.y);g.rotate(Math.atan2(e.dy,e.dx));g.fillStyle=`rgba(255,31,46,${.18+.16*bl})`;g.fillRect(0,-w/2,l,w);g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(0,-w/2,l,w);g.strokeStyle=RED;g.lineWidth=4;g.strokeRect(0,-w/2,l,w);
      for(let x=40;x<l-20;x+=70){g.beginPath();g.moveTo(x,-w*.28);g.lineTo(x+24,0);g.lineTo(x,w*.28);g.stroke()}g.restore()}
    const wind=e.d.boss&&e.m>1&&e.m!==4&&e.m!==5||(e.d.shoot&&e.st<.5&&e.st>0&&!(e.frz>0)&&Math.hypot(e.x-G.p.x,e.y-G.p.y)<330);
    if(wind||e.m===4){const r=e.r*1.35+(wind?e.st*40:0);g.strokeStyle='#fff';g.lineWidth=e.d.boss?7:4;g.beginPath();g.arc(e.x,e.y,r,0,TAU);g.stroke();g.strokeStyle=RED;g.lineWidth=e.d.boss?5:2.5;g.stroke()}}
  for(const b of G.bm){g.save();g.translate(b.x,b.y);g.rotate(b.a);const x=b.half?0:-900,l=b.half?900:1800;if(b.t>0){g.fillStyle=`rgba(255,31,46,${.14+.14*bl})`;g.fillRect(x,-b.w,l,b.w*2);for(const[c,w]of[['#fff',4],[RED,2.5]]){g.strokeStyle=c;g.lineWidth=w;g.strokeRect(x,-b.w,l,b.w*2)}}else{g.fillStyle=RED;g.fillRect(x,-b.w-5,l,b.w*2+10);g.fillStyle='#fff';g.fillRect(x,-b.w*.55,l,b.w*1.1)}g.restore()}
  for(const h of G.hz)if(vis(h.x,h.y,h.r)){const q=1-h.t/h.m;g.save();g.translate(h.x,h.y);g.scale(1,.8);g.fillStyle='rgba(255,31,46,.16)';g.beginPath();g.arc(0,0,h.r,0,TAU);g.fill();g.fillStyle='rgba(255,31,46,.4)';g.beginPath();g.arc(0,0,h.r*q,0,TAU);g.fill();g.beginPath();g.arc(0,0,h.r,0,TAU);g.strokeStyle='#fff';g.lineWidth=5;g.stroke();g.strokeStyle=RED;g.lineWidth=3;g.stroke();g.restore();
    if(q>.7){const z=(1-q)/.3*300;g.fillStyle=RED;g.beginPath();g.arc(h.x,h.y-z,11,0,TAU);g.fill();g.fillStyle='#ffe9a8';g.beginPath();g.arc(h.x,h.y-z,6,0,TAU);g.fill()}}
  for(const f of G.fx)if(f.k==='hit'){const q=f.t/f.m;g.globalAlpha=q;g.strokeStyle=RED;g.lineWidth=8*q+1;g.beginPath();g.ellipse(f.x,f.y,f.r*(1.3-q*.3),f.r*(1.05-q*.25),0,0,TAU);g.stroke();g.globalAlpha=1}
  for(const b of G.eb)if(vis(b.x,b.y,16)){g.drawImage(GL.red,b.x-24,b.y-24,48,48);put(SP.ebul,b.x,b.y,{k:1+.1*Math.sin(G.t*14)})}}
let fogC;
function fog(){if(fogC)return fogC;fogC=mk(98,211);const q=fogC.getContext('2d'),r=q.createRadialGradient(49,105,24,49,105,92);r.addColorStop(0,'rgba(190,212,208,0)');r.addColorStop(1,'rgba(150,178,178,.9)');q.fillStyle=r;q.fillRect(0,0,98,211);return fogC}
// 舞い散る葉、雪、火の粉など。画面に合わせて流れるだけで当たり判定はない
const AMB={leaf:['#a8c86a',26,40,4],maple:['#e8703c',70,46,4.5],snow:['#ffffff',22,62,2.6],ember:['#ffb04a',14,-46,2.2],soul:['#b9a4f0',10,-26,3],spray:['#e4f6f8',60,20,2],bubble:['#c8f0f6',8,-34,3.2],mist:['#d8e8e4',16,6,2.4]};
function ambient(L,T){const a=AMB[S().amb];if(!a)return;g.fillStyle=a[0];const w=VW+40,h=VH+40,t=clock,wx=wind();
  for(let i=0;i<34;i++){const u=hash(i,3)*.6+.7,x=(((hash(i,1)*w+t*a[1]*u+(wx*t*.15)+Math.sin(t*1.3+i)*14-L*.9)%w)+w)%w,y=(((hash(i,2)*h+t*a[2]*u-T*.9)%h)+h)%h;g.globalAlpha=.35+hash(i,5)*.45;g.beginPath();if(a[3]>3.5)g.ellipse(L-20+x,T-20+y,a[3],a[3]*.45,t*2+i,0,TAU);else g.arc(L-20+x,T-20+y,a[3]*u,0,TAU);g.fill()}g.globalAlpha=1}
function render(){
  const p=G.p,sh=G.shake>0?G.shake*16:0,ox=VW/2-p.x+rnd(-sh,sh),oy=VH/2-p.y+rnd(-sh,sh);
  g.setTransform(DPR*Z,0,0,DPR*Z,0,0);
  for(let x=((ox%512)+512)%512-512;x<VW;x+=512)for(let y=((oy%512)+512)%512-512;y<VH;y+=512)g.drawImage(ground(G.st),x,y,513,513);
  g.translate(ox,oy);const L=p.x-VW/2,T=p.y-VH/2,vis=(x,y,r)=>x>L-r&&x<L+VW+r&&y>T-r&&y<T+VH+r;
  g.globalCompositeOperation='lighter';g.drawImage(GL.lamp,p.x-170,p.y-170,340,340);g.globalCompositeOperation='source-over';
  const list=[];
  for(let i=Math.floor((L-80)/120);i<=(L+VW+80)/120;i++)for(let j=Math.floor((T-80)/120);j<=(T+VH+80)/120;j++){const h=hash(i,j);if(h<.5)continue;let q=(h-.5)*2,s;for(const d of S().deco){s=SP[d[0]];if((q-=d[1])<0)break}const x=i*120+hash(i,j+9)*80,y=j*120+hash(i+7,j)*80;list.push({y:y+s.h*.4,s,x,y0:y})}
  if(aura()){const r=stat('shio','r')*p.area;g.fillStyle=`rgba(120,190,255,${.07+Math.max(0,G.pulse)*.2})`;g.strokeStyle='rgba(90,175,255,.8)';g.lineWidth=2;g.setLineDash([3,7]);g.beginPath();g.arc(p.x,p.y+4,r,0,TAU);g.fill();g.stroke();g.setLineDash([])}
  for(const i of G.it)if(vis(i.x,i.y,20)){const s=i.k==='gem'?(i.v<3?SP.gem0:i.v<10?SP.gem1:SP.gem2):SP[i.k];put(s,i.x,i.y+Math.sin(i.ph*4)*2)}
  for(const e of G.en)if(!e.dead&&vis(e.x,e.y,90))list.push({y:e.y+e.r,e});list.push({y:p.y+14,p});list.sort((a,b)=>a.y-b.y);
  for(const o of list){
    if(o.s){if(o.s.h>60){if(Math.abs(o.x-p.x)<40&&Math.abs(o.y0-p.y)<50)g.globalAlpha=.45}put(o.s,o.x,o.y0);g.globalAlpha=1}
    else if(o.e){const e=o.e,s=SP[e.k];if(e.rg){const R=e.r*(2.5+.25*Math.sin(G.t*12));g.drawImage(GL.red,e.x-R,e.y-R,R*2,R*2)}shadow(e.x,e.y+s.h*.42,e.r*.95);const b=Math.sin(e.ph*(e.d.boss?4:8));
      const hop=e.d.hop?-Math.max(0,Math.sin(e.ph*6))*12:e.k==='wisp'||e.k==='teru'||e.k==='chin'?b*3:0;put(s,e.x,e.y+hop,{sx:(e.dirx<0?-1:1)*(1+b*.03),sy:1-b*.04,rot:hop?0:b*.07,fl:e.fl>0?(e.d.boss?.25:e.d.heavy?.4:.8):0});if(e.frz>0&&!e.d.boss){g.fillStyle='rgba(150,225,255,.5)';g.strokeStyle='#e4fbff';g.lineWidth=1.5;poly(g,g.fillStyle,[[e.x-e.r,e.y+e.r*1.2],[e.x-e.r*1.15,e.y-e.r*.5],[e.x-e.r*.3,e.y-e.r*1.5],[e.x+e.r*.9,e.y-e.r],[e.x+e.r*1.15,e.y+e.r*.9]])}}
    else{shadow(p.x,p.y+19,12);if(!(p.inv>0&&p.inv<2.9&&Math.floor(G.t*18)%2)||G.over){const b=Math.sin(p.walk*15);put(SP[p.char],p.x,p.y-Math.abs(b)*2.5,{sx:p.face,rot:G.over===1?Math.min(1.5,(1.1-G.ot)*3):b*.07,k:1.05})}}}
  beginAtk(ox,oy);
  if(G.dr&&evo('onibi')===1){const s=G.dr.s;for(let i=s.length-1;i>0;i--){const k=p.area*(1.25-i*.8/s.length)*(p.w.onibi>=TOP?1.35:1);put(SP.dseg,s[i].x,s[i].y,{k,rot:Math.atan2(s[i-1].y-s[i].y,s[i-1].x-s[i].x)})}const c=Math.cos(G.dr.a);put(SP.dhead,s[0].x,s[0].y,{rot:G.dr.a+(c<0?Math.PI:0),sx:c<0?-1:1,k:p.area*1.1})}
  if(orbit()){const c=stat('onibi','cnt'),R=stat('onibi','r')*p.area;for(let i=0;i<c;i++){const a=G.t*2.9+i/c*TAU,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R;put(SP.fire,x,y,{k:p.area*(1+.1*Math.sin(G.t*20+i))})}}
  for(const b of G.bu){if(b.k==='koma')put(SP.koma,b.x,b.y,{rot:G.t*16,k:G.p.area*(b.s||1)});
    else if(b.k==='torn'){g.lineWidth=3;for(let i=0;i<7;i++){const y=b.y+18-i*13,w=b.r*(.25+i*.125);g.strokeStyle=`rgba(255,250,235,${.85-i*.07})`;g.beginPath();g.ellipse(b.x+Math.sin(G.t*9+i*.8)*5,y,w,w*.3,0,G.t*13+i,G.t*13+i+4.6);g.stroke()}}
    else if(b.k==='nezu')put(SP.nezu,b.x,b.y,{rot:G.t*25});else if(b.k==='sfire')put(SP.fire,b.x,b.y,{k:p.area*1.1,rot:Math.atan2(b.vy,b.vx)-Math.PI/2});
    else if(b.k==='crane')put(SP.crane,b.x,b.y,{sx:b.vx<0?-1:1,sy:1+.25*Math.sin(G.t*22+b.r),k:p.area*1.15});else if(b.k==='hanabi')put(SP.hanabi,b.x,b.y-b.z,{rot:G.t*9});else put(SP[b.k],b.x,b.y,{rot:Math.atan2(b.vy,b.vx)+(b.k==='ofuda'?Math.PI/2:0),k:G.p.area*(b.s||1)})}
  for(const o of G.fo)o.r(o);g.globalAlpha=1;
  for(const f of G.fx){if(f.k==='p'||f.k==='fly'||f.k==='hit')continue;const q=f.t/f.m;g.globalAlpha=clamp(q*1.6,0,1);
    if(f.k==='wave'||f.k==='ring'){g.strokeStyle=f.col;for(const[w,o]of[[7,0],[3,14]]){g.lineWidth=w*q+1;g.beginPath();g.arc(f.x,f.y,Math.max(1,f.r*(1-q)-o),0,TAU);g.stroke()}}
    else if(f.k==='bolt'){g.fillStyle='rgba(255,240,160,.4)';g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*.6,0,0,TAU);g.fill();for(const[w,c]of[[8,'#ffc940'],[3,'#fffbe8']]){g.strokeStyle=c;g.lineWidth=w*q+1;g.lineJoin='miter';g.beginPath();g.moveTo(f.x+30,f.y-340);for(let i=1;i<7;i++)g.lineTo(f.x+Math.sin(f.s+i*2.4)*24*(1-i/7),f.y-340+i*49);g.lineTo(f.x,f.y);g.stroke()}}
    else if(f.k==='dawn'){const r=f.r*(1-q*q);g.globalAlpha=q*.85;g.fillStyle='#ffe9a8';g.beginPath();for(let i=0;i<20;i++){const a=i/20*TAU+(1-q)*.5;g.moveTo(f.x,f.y);g.arc(f.x,f.y,r,a,a+.16)}g.fill();g.globalAlpha=q;g.strokeStyle='#fffbe8';g.lineWidth=14*q+2;g.beginPath();g.arc(f.x,f.y,Math.max(1,r),0,TAU);g.stroke()}
    else if(f.k==='chain'){for(const[w,c]of[[8,'#57c8ff'],[3,'#f4feff']]){g.strokeStyle=c;g.lineWidth=w*q+1;g.beginPath();f.pts.forEach((a,i)=>{if(!i)return g.moveTo(a[0],a[1]);const b=f.pts[i-1];g.lineTo((a[0]+b[0])/2+Math.sin(f.s+i*5)*14,(a[1]+b[1])/2+Math.cos(f.s+i*3)*14);g.lineTo(a[0],a[1])});g.stroke()}}
    else if(f.k==='pillar'){const w=f.r*Math.min(1,q*1.5);g.fillStyle='rgba(255,225,130,.4)';g.fillRect(f.x-w*.75,f.y-900,w*1.5,900);g.fillStyle='rgba(255,252,235,.85)';g.fillRect(f.x-w*.38,f.y-900,w*.76,900);g.fillStyle='rgba(255,225,130,.6)';g.beginPath();g.ellipse(f.x,f.y,f.r,f.r*.5,0,0,TAU);g.fill();g.fillStyle='#fffbe8';g.beginPath();g.ellipse(f.x,f.y,w*.6,w*.28,0,0,TAU);g.fill()}
    else if(f.k==='rain'){const z=clamp((q-.55)/.45,0,1)*260;g.save();g.translate(f.x+z*.25,f.y-z-14);g.rotate(1.33+.5);g.drawImage(SP.arrow.c,-22,-6,44,12);g.restore()}
    else if(f.k==='rock'){const z=f.s*Math.min(1,(1-q)*6)*1.9;g.strokeStyle=INK;g.lineWidth=2;poly(g,'#b9a98a',[[f.x-f.s*.7,f.y+6],[f.x-2,f.y-z],[f.x+f.s*.6,f.y+6]]);poly(g,'#8d7f68',[[f.x,f.y+6],[f.x-2,f.y-z],[f.x+f.s*.6,f.y+6]],false)}
    else if(f.k==='ice'){const r=f.r*Math.min(1,(1-q)*3);g.fillStyle='rgba(170,235,255,.3)';g.beginPath();g.arc(f.x,f.y,r,0,TAU);g.fill();g.strokeStyle='#e4fbff';g.lineWidth=3;for(let i=0;i<12;i++){const a=i/12*TAU,c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(f.x+c*r*.55,f.y+s*r*.55);g.lineTo(f.x+c*r,f.y+s*r);g.moveTo(f.x+Math.cos(a+.13)*r*.92,f.y+Math.sin(a+.13)*r*.92);g.lineTo(f.x+c*r*.78,f.y+s*r*.78);g.lineTo(f.x+Math.cos(a-.13)*r*.92,f.y+Math.sin(a-.13)*r*.92);g.stroke()}}
    else if(f.k==='boom'){const r=f.r*(1-q*q*.8);g.fillStyle='rgba(255,170,80,.25)';g.beginPath();g.arc(f.x,f.y,r,0,TAU);g.fill();for(let i=0;i<16;i++){const a=i/16*TAU+f.s;g.strokeStyle=['#ff6a4d','#ffd25e','#7be8cb','#ff9ac0'][i%4];g.lineWidth=4*q+1;g.beginPath();g.moveTo(f.x+Math.cos(a)*r*.5,f.y+Math.sin(a)*r*.5);g.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r);g.stroke()}}
    g.globalAlpha=1}
  endAtk();
  for(const f of G.fx){const q=f.t/f.m;
    if(f.k==='p'){g.globalAlpha=clamp(q,0,1)*.6;g.fillStyle=f.col;g.beginPath();g.arc(f.x,f.y,f.r*clamp(q,.3,1),0,TAU);g.fill()}
    else if(f.k==='fly'){const s=f.s;g.globalAlpha=clamp(q,0,1)*.55;g.save();g.translate(f.x,f.y);g.rotate(f.w*(f.m-f.t));g.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);g.restore()}}
  g.globalAlpha=1;
  // 夜の暗さ。時間とともに薄れ、空が白んでいく
  const q=clamp(G.t/NIGHT,0,1),dawn=G.over===2?clamp(1-(G.ot-1)/2.2,0,1):0;
  g.globalAlpha=(1-q*.45)*(1-dawn);g.drawImage(veil,p.x-VW/2-20,p.y-VH/2-20,VW+40,VH+40);if(gim('fog')&&!dawn){g.globalAlpha=.9;g.drawImage(fog(),p.x-VW/2-20,p.y-VH/2-20,VW+40,VH+40)}g.globalAlpha=1;ambient(L,T);
  if(q>.6||dawn){g.fillStyle=`rgba(255,150,110,${(q-.6)*.3*(1-dawn)+dawn*.3})`;g.fillRect(L-20,T-20,VW+40,VH+40)}
  if(dawn){const h=g.createLinearGradient(0,T,0,T+VH);h.addColorStop(0,`rgba(255,226,150,${dawn*.85})`);h.addColorStop(1,'rgba(255,226,150,0)');g.fillStyle=h;g.fillRect(L-20,T-20,VW+40,VH+40)}
  g.textAlign='center';g.font='800 12px "Hiragino Sans",sans-serif';g.lineWidth=3;g.strokeStyle='rgba(20,18,30,.8)';for(const t of G.tx){g.globalAlpha=clamp(t.t*4,0,1)*(t.cr?.8:.6);g.font=t.cr?`800 ${15+clamp(t.t-.55,0,.2)*55|0}px "Hiragino Sans",sans-serif`:'800 12px "Hiragino Sans",sans-serif';g.strokeText(t.v,t.x,t.y);g.fillStyle=t.cr?'#ffd25e':'#fff6e4';g.fillText(t.v,t.x,t.y)}g.globalAlpha=1;
  if(!G.over){const w=34;g.fillStyle=INK;g.fillRect(p.x-w/2-1.5,p.y+23,w+3,7);g.fillStyle=p.hp<p.max*.3?'#ff5a4a':'#8fd06a';g.fillRect(p.x-w/2,p.y+24.5,w*clamp(p.hp/p.max,0,1),4)}
  threats(vis);
  // 画面外のボスと宝箱を指す矢印
  const ar=(x,y,c)=>{if(vis(x,y,-10))return;const a=Math.atan2(y-p.y,x-p.x),k=Math.min((VW/2-24)/Math.abs(Math.cos(a)||1e-6),(VH/2-70)/Math.abs(Math.sin(a)||1e-6));g.save();g.translate(p.x+Math.cos(a)*k,p.y+Math.sin(a)*k);g.rotate(a);g.lineWidth=2;g.strokeStyle=INK;poly(g,c,[[14,0],[-8,-11],[-3,0],[-8,11]]);g.restore()};
  if(G.boss)ar(G.boss.x,G.boss.y,'#ff5a4a');for(const i of G.it)if(i.k==='chest')ar(i.x,i.y,'#f0c040');
  g.setTransform(DPR,0,0,DPR,0,0);
  if(G.white>0){g.fillStyle=`rgba(255,244,205,${Math.min(.4,G.white)})`;g.fillRect(0,0,CW,CH)}
  if(!G.over&&state==='play'){const F='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';g.lineJoin='round';g.strokeStyle=INK;
    if(G.combo>=10){const k=1+Math.max(0,G.ct-1.05)*1.6,z=Math.min(46,26+G.combo*.07)*k,x=CW-16,y=CH*.2+44;g.textAlign='right';g.globalAlpha=clamp(G.ct*2,0,1);g.font=`800 ${z|0}px ${F}`;g.lineWidth=6;g.strokeText(G.combo,x-26,y);g.fillStyle=G.combo>=100?'#ffd25e':'#fff6e4';g.fillText(G.combo,x-26,y);g.font=`800 18px ${F}`;g.lineWidth=5;g.strokeText('連',x,y);g.fillText('連',x,y);g.globalAlpha=1;g.textAlign='center'}
    if(G.call){const s=G.call.s,k=1+Math.max(0,s-1.12)*6,z=Math.min(46,CW*.11)*k;g.save();g.translate(CW/2,CH*.36);g.rotate(-.05);g.globalAlpha=clamp(s*3,0,1);g.font=`800 ${z|0}px ${F}`;g.textAlign='center';g.lineWidth=10;g.strokeText(G.call.t,0,0);g.fillStyle='#ffd25e';g.fillText(G.call.t,0,0);g.restore()}}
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
let last=0,acc=0,ht=0,ema=.016;
function frame(now){requestAnimationFrame(frame);const d=Math.min(.05,(now-last)/1000||0);last=now;clock+=d;
  if(state==='play'){if(!lite&&d<.05&&(ema+=(d-ema)*.02)>.024){lite=true;resize()} // 重い端末では攻撃の描画を粗くして速さを保つ
    if(G.slow>0){G.slow-=d;acc+=d*.3}else acc+=d;let n=0;while(acc>=1/60&&n++<3&&state==='play'){update(1/60);acc-=1/60}if(n>=3)acc=0;music();if((ht+=d)>.1){ht=0;hud()}}
  if(['title','shop','book','gacha','chars','stages'].includes(state))renderTitle();else render()}
setState('title');requestAnimationFrame(frame);

/* ---------- オフライン対応 ---------- */
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&window.top===window){
  $('off').textContent='オフライン用に保存しています…';
  const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&state==='title')location.reload()}); // 新しい版が届いたらタイトル画面で切り替える
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{$('off').textContent='保存済み。機内モードでも遊べます';navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}).catch(()=>{$('off').textContent=''})}

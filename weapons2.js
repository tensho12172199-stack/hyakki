'use strict';
/* ========== 追加の武器4種類（薙刀・番傘・墨・狛犬）と合体技8種類 ==========
   game.js の W と FIRE、fusion.js の FUS に足す。
   値は撃った瞬間に変数へ取っておく（合体で武器が消えたあとも安全に動くように） */
Object.assign(SP,{
  bangasa:sprite(44,44,g=>{for(let i=0;i<8;i++){const a=i/8*TAU;shp(g,i%2?'#fff6e4':'#cf3b2a',()=>{g.moveTo(0,0);g.arc(0,0,19,a,a+TAU/8);g.closePath()})}circ(g,0,0,4,'#e9b44c')}),
  hanabira:sprite(14,12,g=>shp(g,'#f7a8c4',()=>{g.moveTo(-5,0);g.quadraticCurveTo(0,-6,5,-1);g.quadraticCurveTo(3,5,-5,0)})),
  tora:sprite(110,70,g=>{const K='#26232e',P='#f4efe2';shp(g,null,()=>{g.moveTo(-34,0);g.quadraticCurveTo(-54,-6,-50,-26)});line(g,[[-34,0],[-48,-8],[-50,-26]],7);line(g,[[-34,0],[-48,-8],[-50,-26]],3.5,P);for(const q of[[-28,-44],[-14,-4],[14,36],[24,48]]){line(g,[[q[0],10],[q[1],28]],11);line(g,[[q[0],10],[q[1],27]],7,P)}ell(g,-4,2,34,15,P);for(let i=-3;i<3;i++)line(g,[[i*10,-12],[i*10+5,2]],4,K);circ(g,34,-8,15,P);for(const s of[-1,1])poly(g,P,[[34+s*13,-16],[34+s*12,-26],[34+s*4,-21]]);line(g,[[30,-20],[34,-14],[38,-20]],3);eye(g,30,-10,3,1);eye(g,41,-10,3,1);shp(g,'#cf3b2a',()=>{g.moveTo(28,-1);g.quadraticCurveTo(37,-4,46,-1);g.quadraticCurveTo(37,10,28,-1)})},2),
  inu:sprite(50,44,g=>{const c='#cfd6cc';circ(g,-15,-4,7,c);circ(g,-18,-10,4,c);for(const x of[-9,7]){line(g,[[x,8],[x+1,17]],8);line(g,[[x,8],[x+1,16]],4.5,c)}ell(g,-2,4,14,9,c);for(let i=0;i<7;i++){const a=i/7*TAU;circ(g,11+Math.cos(a)*9,-6+Math.sin(a)*9,4.5,'#7fa89a')}circ(g,11,-6,9,c);eye(g,9,-8,2.6,1);eye(g,16,-8,2.6,1);ell(g,14,-3,2.4,1.6,INK,false);line(g,[[9,1],[17,1]],2);line(g,[[-4,8],[6,10]],3,'#cf3b2a')}),
  shishi:sprite(54,48,g=>{const c='#e8704a';circ(g,-16,-3,7,'#ffc24a');for(const x of[-9,7]){line(g,[[x,9],[x+1,19]],8);line(g,[[x,9],[x+1,18]],4.5,c)}ell(g,-2,5,15,10,c);for(let i=0;i<9;i++){const a=i/9*TAU;circ(g,11+Math.cos(a)*11,-6+Math.sin(a)*11,5,'#ffc24a')}circ(g,11,-6,10,c);eye(g,9,-9,2.8,1);eye(g,17,-9,2.8,1);shp(g,'#5a1620',()=>{g.moveTo(6,-1);g.lineTo(21,-3);g.lineTo(18,6);g.closePath()})}),
  ookami:sprite(64,40,g=>{const c='#e4f2ff';shp(g,c,()=>{g.moveTo(-16,0);g.quadraticCurveTo(-32,-4,-30,-16);g.quadraticCurveTo(-20,-10,-12,-6)});for(const q of[[-14,-24],[-8,-14],[8,20],[12,26]]){line(g,[[q[0],5],[q[1],15]],6);line(g,[[q[0],5],[q[1],15]],3,c)}ell(g,-2,1,17,8,c);poly(g,c,[[8,-8],[10,-19],[16,-12],[30,-4],[18,3],[8,3]]);circ(g,18,-7,1.8,'#2f6fd0',false);line(g,[[24,-1],[18,0]],1.5)})
});
Object.assign(ICN,{
  naginata:g=>{line(g,[[-15,17],[7,-7]],5);line(g,[[-15,17],[7,-7]],2.5,'#a5562a');shp(g,'#e4ecf4',()=>{g.moveTo(4,-6);g.quadraticCurveTo(8,-18,18,-19);g.quadraticCurveTo(19,-8,9,-2);g.closePath()});line(g,[[3,-7],[9,-1]],3,'#e9b44c')},
  bangasa:g=>g.drawImage(SP.bangasa.c,-19,-19,38,38),
  sumi:g=>{ell(g,0,10,16,7,'#26232e');ell(g,-9,-6,5,4,'#26232e');ell(g,11,-3,3.5,3,'#26232e');shp(g,'#26232e',()=>{g.moveTo(0,-18);g.quadraticCurveTo(8,-4,0,-1);g.quadraticCurveTo(-8,-4,0,-18)});ell(g,-5,8,5,1.8,'#6a6880',false)},
  komainu:g=>g.drawImage(SP.inu.c,-22,-19,44,39)
});
Object.assign(EICN,{
  naginata0:g=>{g.save();g.lineWidth=6;shp(g,null,()=>g.arc(0,0,13,.3,5.6));g.lineWidth=3;g.strokeStyle='#e4ecf4';shp(g,null,()=>g.arc(0,0,13,.3,5.6));g.restore();circ(g,0,0,4,'#ffe27a')},
  naginata1:g=>{for(const q of[[-7,-8],[3,1],[12,10]])shp(g,'#e4ecf4',()=>{g.moveTo(q[0]-6,q[1]+8);g.quadraticCurveTo(q[0]+6,q[1]+4,q[0]+4,q[1]-10);g.quadraticCurveTo(q[0],q[1],q[0]-6,q[1]+8)})},
  naginata2:g=>{poly(g,'#cf3b2a',[[-17,-12],[16,-17],[-6,0],[17,12],[-16,17],[4,2]])},
  bangasa0:g=>{for(const q of[[-8,-8],[9,-7],[0,9]])g.drawImage(SP.bangasa.c,q[0]-10,q[1]-10,20,20)},
  bangasa1:g=>{g.drawImage(SP.bangasa.c,-13,-13,26,26);for(let i=0;i<6;i++){const a=i/6*TAU;g.drawImage(SP.hanabira.c,Math.cos(a)*15-6,Math.sin(a)*15-5,12,10)}},
  bangasa2:g=>g.drawImage(SP.bangasa.c,-27,-27,54,54),
  sumi0:g=>{ell(g,0,3,18,13,'#26232e');ell(g,0,3,11,7,'#4a4660');ell(g,0,3,5,3,'#26232e')},
  sumi1:g=>{for(const q of[[-11,-8],[2,-12],[12,-3],[-5,3],[7,10],[-12,12]])shp(g,'#26232e',()=>{g.moveTo(q[0],q[1]-8);g.quadraticCurveTo(q[0]+5,q[1],q[0],q[1]+3);g.quadraticCurveTo(q[0]-5,q[1],q[0],q[1]-8)})},
  sumi2:g=>g.drawImage(SP.tora.c,-26,-17,52,33),
  komainu0:g=>{g.drawImage(SP.inu.c,-4,-18,26,23);g.save();g.scale(-1,1);g.drawImage(SP.inu.c,-4,-2,26,23);g.restore()},
  komainu1:g=>g.drawImage(SP.shishi.c,-22,-20,44,39),
  komainu2:g=>g.drawImage(SP.ookami.c,-24,-15,48,30)
});
const W2={
  naginata:{n:'薙刀',d:'近くの妖怪を、大きくなぎ払う',dmg:[22,27,33,40,48,58],cnt:[1,1,1,2,2,2],cd:[1.3,1.25,1.15,1.1,1,.9],r:[80,86,92,99,107,116],evo:[
    {n:'月輪の薙刀',need:'geta',d:'体ごと回転し、まわりすべてを斬り払う',dmg:86,cnt:1,cd:.72,r:138},
    {n:'飛燕',need:'fude',d:'斬撃が三日月の刃になって飛んでいく',dmg:58,cnt:5,cd:.8,r:26},
    {n:'鬼斬り',need:'mamori',d:'溜めた力で、前方をごっそり斬り落とす',dmg:215,cnt:1,cd:1.35,r:200}]},
  bangasa:{n:'番傘',d:'回る傘が飛んでいき、手元へ戻ってくる',dmg:[14,17,20,24,29,35],cnt:[1,1,2,2,3,3],cd:[2.2,2.1,2,1.9,1.8,1.7],r:[150,160,170,180,195,210],evo:[
    {n:'五色傘',need:'neko',d:'たくさんの傘が花のように開き、四方を刻む',dmg:46,cnt:7,cd:1.5,r:235},
    {n:'花吹雪の傘',need:'sensu',d:'回る傘から、刃の花びらが舞い散る',dmg:38,cnt:3,cd:1.7,r:200},
    {n:'大傘',need:'onigiri',d:'巨大な傘が、群れをまとめて巻きこむ',dmg:88,cnt:1,cd:1.6,r:240}]},
  sumi:{n:'墨',d:'足もとに墨だまりを作り、踏んだ妖怪を溶かす',dmg:[7,8,10,12,15,18],cnt:[1,1,2,2,3,3],cd:[2.6,2.5,2.4,2.3,2.2,2.1],r:[42,46,50,55,60,66],evo:[
    {n:'底なし墨沼',need:'senko',d:'巨大な墨の沼が、妖怪を引きずりこむ',dmg:30,cnt:2,cd:2.5,r:112},
    {n:'墨の雨',need:'kasa',d:'墨が降りそそぎ、画面中が墨だまりになる',dmg:26,cnt:9,cd:2.1,r:52},
    {n:'墨絵の虎',need:'fude',d:'絵から抜け出した虎が、群れへ突っこむ',dmg:120,cnt:3,cd:2,r:42}]},
  komainu:{n:'狛犬',d:'石の番犬が走り回り、妖怪にかみつく',dmg:[14,17,20,24,29,35],cnt:[1,1,1,2,2,3],cd:[5,4.9,4.8,4.7,4.6,4.5],evo:[
    {n:'阿吽の狛犬',need:'mamori',d:'大きな狛犬の群れが、かみついて吹き飛ばす',dmg:66,cnt:4,cd:4.4},
    {n:'火吹き獅子',need:'senko',d:'炎の獅子が、燃えさかる息を吐きつける',dmg:34,cnt:2,cd:4.4},
    {n:'神狼',need:'geta',d:'稲妻をまとった狼が、目にも止まらぬ速さで駆ける',dmg:84,cnt:2,cd:4.4}]}
};
Object.assign(W,W2);
/* ---------- 共通の動き ---------- */
const each=(o,e,gap)=>{const m=o.h||(o.h=new Map());if((m.get(e.id)||0)>G.t)return false;m.set(e.id,G.t+gap);return true}; // 1つの技が同じ敵に当たる間隔
const aim=(R=230)=>{const e=nearest(1,R)[0];return e?Math.atan2(e.y-G.p.y,e.x-G.p.x):Math.atan2(G.p.fy,G.p.fx)};
const angd=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
function moon(x,y,R,a,w,th){g.fillStyle='#eaf4ff';g.beginPath();g.arc(x,y,R,a-w,a+w);g.quadraticCurveTo(x+Math.cos(a)*(R-th),y+Math.sin(a)*(R-th),x+Math.cos(a-w)*R,y+Math.sin(a-w)*R);g.fill()}
function slash(a,half,R,d,kb){const p=G.p;near(p.x,p.y,R,(e,dx,dy)=>{if(Math.hypot(dx,dy)<e.r+16||angd(Math.atan2(dy,dx),a)<half){const q=Math.hypot(dx,dy)||1;hit(e,d,dx/q*kb,dy/q*kb)}})}
const puddle=(x,y,r,d,life,pull)=>fo({x,y,t:life,n:0,u(o,dt){o.s=Math.min(1,(life-o.t)*5,o.t*3);if(pull)near(x,y,r*1.5,(e,dx,dy)=>{if(e.d.boss||e.d.heavy)return;const q=Math.hypot(dx,dy)||1;e.kx-=dx/q*520*dt;e.ky-=dy/q*520*dt});if((o.n-=dt)<=0){o.n=.3;near(x,y,r,e=>{e.slow=.5;hit(e,d)})}},r(o){const s=o.s||0;g.fillStyle='#1c1a2c';g.beginPath();g.ellipse(x,y,r*s,r*.72*s,0,0,TAU);g.fill();for(let i=0;i<5;i++){const a=i*1.26+x;g.beginPath();g.ellipse(x+Math.cos(a)*r*s,y+Math.sin(a)*r*.72*s,r*.2*s,r*.15*s,0,0,TAU);g.fill()}g.fillStyle='#55507a';g.beginPath();g.ellipse(x-r*.25,y-r*.2,r*.3*s,r*.1*s,-.3,0,TAU);g.fill()}});
// 走り回る獣。sp 絵、v 速さ、k 大きさ、bite かみついたとき
function beast(sp,v,k,d,life,gap,extra){const p=G.p;fo({x:p.x,y:p.y,t:life,dx:1,u(o,dt){if(!o.g||o.g.dead||(o.sw-=dt)<=0){const s=nearest(7,300);o.g=s.length?pick(s):null;o.sw=1.1}const T=o.g||p,x=T.x-o.x,y=T.y-o.y,l=Math.hypot(x,y)||1;if(Math.abs(x)>4)o.dx=x<0?-1:1;if(l>(o.g?12:50)){const s=Math.min(v,l/dt);o.x+=x/l*s*dt;o.y+=y/l*s*dt}else if(o.g&&v>400)o.sw=0;near(o.x,o.y,17*k*p.area,(e,ex,ey)=>{if(each(o,e,gap))hit(e,d,ex*6,ey*6)});extra&&extra(o,dt,x/l,y/l)},r(o){if(extra&&v>400&&o.px!==undefined)zap(o.px,o.py,o.x,o.y,5,8);put(sp,o.x,o.y-Math.abs(Math.sin(G.t*13+life+o.dx))*5,{sx:o.dx,k:k*p.area,rot:Math.sin(G.t*13)*.08})}})}
Object.assign(FIRE,{
  naginata(){const c=stat('naginata','cnt'),R=stat('naginata','r')*G.p.area,d=stat('naginata','dmg'),a0=aim();for(let i=0;i<c;i++){const a=a0+i*Math.PI;slash(a,1.05,R,d,170);fo({t:.22,u(){},r(o){const q=o.t/.22;moon(G.p.x,G.p.y,R,a+(.5-q)*.9,1*(.5+.5*q),R*.5*q)}})}sfx('hit')},
  naginata0(){const R=stat('naginata','r')*G.p.area,d=stat('naginata','dmg');slash(0,9,R,d,240);const a0=aim();fo({t:.34,u(){},r(o){const q=1-o.t/.34;for(let i=0;i<2;i++)moon(G.p.x,G.p.y,R,a0+q*6+i*Math.PI,1.25,R*.42)}});sfx('hit')},
  naginata1(){const c=stat('naginata','cnt'),d=stat('naginata','dmg'),r=stat('naginata','r')*G.p.area,a0=aim(400);for(let i=0;i<c;i++){const a=a0+(i-(c-1)/2)*.3;fo({x:G.p.x,y:G.p.y,t:.95,u(o,dt){o.x+=Math.cos(a)*430*dt;o.y+=Math.sin(a)*430*dt;near(o.x,o.y,r,e=>{if(each(o,e,9))hit(e,d,Math.cos(a)*120,Math.sin(a)*120)})},r(o){moon(o.x-Math.cos(a)*r,o.y-Math.sin(a)*r,r*1.5,a,.95,r*.7)}})}sfx('hit')},
  naginata2(){const R=stat('naginata','r')*G.p.area,d=stat('naginata','dmg'),a=aim(300);later(.16,()=>{slash(a,1.3,R,d,420);G.shake=Math.max(G.shake,.18);sfx('boom');fo({t:.3,u(){},r(o){const q=o.t/.3;moon(G.p.x,G.p.y,R,a+(.5-q)*1.1,1.3,R*.6*q)}})})},
  bangasa(x={}){const p=G.p,c=stat('bangasa','cnt'),R=stat('bangasa','r'),d=stat('bangasa','dmg'),T=x.T||1.35,k=x.k||1,a0=c>4?rnd(TAU):aim(330);for(let i=0;i<c;i++){const a=c>4?a0+i/c*TAU:a0+(i-(c-1)/2)*.55;fo({x:p.x,y:p.y,t:T,u(o,dt){const q=1-o.t/T,l=Math.sin(q*Math.PI)*R,b=a+q*.9;o.x=p.x+Math.cos(b)*l;o.y=p.y+Math.sin(b)*l;near(o.x,o.y,19*k*p.area,(e,ex,ey)=>{if(each(o,e,.24))hit(e,d,ex*4,ey*4)});x.u&&x.u(o,dt,d)},r(o){put(SP.bangasa,o.x,o.y,{rot:G.t*15,k:k*p.area})}})}},
  bangasa1(){FIRE.bangasa({T:1.6,k:1.15,u(o,dt,d){if((o.n=(o.n||0)-dt)<=0){o.n=.085;const a=rnd(TAU);fo({x:o.x,y:o.y,t:.75,u(q,dt){q.x+=Math.cos(a+q.t)*190*dt;q.y+=Math.sin(a+q.t)*190*dt;near(q.x,q.y,9,e=>{if(each(q,e,9))hit(e,d*.75)})},r(q){put(SP.hanabira,q.x,q.y,{rot:q.t*12+a,k:1.3})}})}}})},
  bangasa2(){FIRE.bangasa({T:1.9,k:3.1})},
  sumi(){const c=stat('sumi','cnt'),r=stat('sumi','r')*G.p.area,d=stat('sumi','dmg'),s=onScreen();if(!s.length)return false;for(let i=0;i<c;i++){const e=i?pick(s):nearest(1)[0]||pick(s);puddle(e.x,e.y,r,d,2.7,false)}},
  sumi0(){const c=stat('sumi','cnt'),r=stat('sumi','r')*G.p.area,d=stat('sumi','dmg');for(let i=0;i<c;i++){const q=target();puddle(q.x,q.y,r,d,2.7,true)}},
  sumi1(){const c=stat('sumi','cnt'),r=stat('sumi','r')*G.p.area,d=stat('sumi','dmg');for(let i=0;i<c;i++)later(i*.07,()=>{const q=target();puddle(q.x+rnd(-24,24),q.y+rnd(-24,24),r,d,2.2,false)})},
  sumi2(){const p=G.p,c=stat('sumi','cnt'),r=stat('sumi','r')*p.area,d=stat('sumi','dmg');for(let i=0;i<c;i++)later(i*.22,()=>{const q=target(),a=Math.atan2(q.y-p.y,q.x-p.x),C=Math.cos(a),s=Math.sin(a);fo({x:p.x-C*60,y:p.y-s*60,t:1.15,u(o,dt){o.x+=C*480*dt;o.y+=s*480*dt;near(o.x,o.y,r,e=>{if(each(o,e,.5))hit(e,d,C*280,s*280)})},r(o){put(SP.tora,o.x,o.y+Math.sin(o.t*20)*5,{sx:C<0?-1:1,rot:(C<0?-1:1)*clamp(s,-.7,.7)*.7,k:1.05*p.area})}})});sfx('drum')},
  komainu(){const c=stat('komainu','cnt'),d=stat('komainu','dmg');for(let i=0;i<c;i++)beast(SP.inu,265,1,d,stat('komainu','cd')+.1,.3)},
  komainu0(){const c=stat('komainu','cnt'),d=stat('komainu','dmg');for(let i=0;i<c;i++)beast(SP.inu,290,1.55,d,4.5,.3)},
  komainu1(){const c=stat('komainu','cnt'),d=stat('komainu','dmg');for(let i=0;i<c;i++)beast(SP.shishi,200,1.4,d,4.5,.3,(o,dt,x,y)=>{if((o.n=(o.n||0)-dt)>0||!o.g)return;o.n=.1;const a=Math.atan2(y,x)+rnd(-.35,.35);fo({x:o.x+x*24,y:o.y+y*24,t:.55,u(q,dt){q.x+=Math.cos(a)*270*dt;q.y+=Math.sin(a)*270*dt;near(q.x,q.y,(30-q.t*34)*G.p.area,e=>{if(each(q,e,9))hit(e,d*.8)})},r(q){put(SP.honoo,q.x,q.y,{k:1.5-q.t*1.6,rot:a+Math.PI/2})}})})},
  komainu2(){const c=stat('komainu','cnt'),d=stat('komainu','dmg');for(let i=0;i<c;i++)beast(SP.ookami,720,1.35,d,4.5,.24,(o,dt)=>{if((o.n=(o.n||0)-dt)<=0){o.n=.09;o.px=o.qx??o.x;o.py=o.qy??o.y;o.qx=o.x;o.qy=o.y}})}
});
/* ---------- 合体技 ---------- */
const F0=FUS.length;
FUS.push(
 {a:'naginata',b:'kaminari',n:'雷切',d:'雷をまとった斬撃が、画面のあちこちで十字に走る',dmg:112,cd:1.9,fire(f){const p=G.p,d=fdmg(f);for(let i=0;i<6;i++)later(i*.1,()=>{const q=target(),x=q.x,y=q.y,a=rnd(TAU),R=105*p.area;near(x,y,R*.8,e=>fh(e,d));sfx('bolt',.06);fo({t:.26,u(){},r(o){const k=o.t/.26;for(const b of[a,a+Math.PI/2]){const c=Math.cos(b)*R,s=Math.sin(b)*R;g.fillStyle='#eaf7ff';g.beginPath();g.moveTo(x-c,y-s);g.quadraticCurveTo(x-s*.22*k,y+c*.22*k,x+c,y+s);g.quadraticCurveTo(x+s*.16*k,y-c*.16*k,x-c,y-s);g.fill();zap(x-c,y-s,x+c,y+s,6,12)}}})})}},
 {a:'naginata',b:'bangasa',n:'千本桜',d:'刃の花びらが吹き荒れ、画面を桜色に染める',dmg:58,cd:3.4,fire(f){const p=G.p,d=fdmg(f),s=f.dir=-(f.dir||1);for(let i=0;i<64;i++)later(i*.035,()=>{const y0=rnd(-VH/2,VH/2),w=rnd(40,90),v=rnd(330,470);fo({x:p.x-s*(VW/2+20),y:p.y+y0,t:(VW+60)/v,u(o,dt){o.x+=s*v*dt;o.y+=Math.sin(o.t*7+w)*w*dt;near(o.x,o.y,15*p.area,e=>{if(each(o,e,9))fh(e,d,s*60,0)})},r(o){put(SP.hanabira,o.x,o.y,{rot:o.t*9+w,k:1.9*p.area})}})});sfx('lv')}},
 {a:'bangasa',b:'onibi',n:'火焔傘車',d:'燃える傘が渦を描きながら、画面の外まで広がる',dmg:84,cd:3.2,fire(f){const p=G.p,d=fdmg(f),n=10,a0=rnd(TAU);for(let i=0;i<n;i++)fo({x:p.x,y:p.y,t:2.6,u(o,dt){const q=2.6-o.t,a=a0+i/n*TAU+q*3,l=30+q*(i%2?140:95);o.x=p.x+Math.cos(a)*l;o.y=p.y+Math.sin(a)*l;near(o.x,o.y,27*p.area,e=>{if(each(o,e,.25))fh(e,d,(e.x-p.x)*.8,(e.y-p.y)*.8)})},r(o){put(SP.fire,o.x,o.y-10,{k:2*p.area});put(SP.bangasa,o.x,o.y,{rot:G.t*16,k:1.25*p.area})}})}},
 {a:'sumi',b:'ofuda',n:'百鬼絵巻',d:'巨大な絵巻物が画面を横切り、触れた妖怪を絵に封じる',dmg:135,cd:3.3,fire(f){const p=G.p,d=fdmg(f),y0=clamp(target().y-p.y,-VH*.28,VH*.28),H=105*p.area,K=['hito','kasa','kitsu','chin','teru'];fo({t:2.3,n:0,u(o,dt){const q=2.3-o.t;o.l=Math.min(1,q*2)*(VW+60);if((o.n-=dt)<=0){o.n=.24;for(const e of onScreen())if(Math.abs(e.y-p.y-y0)<H+e.r&&e.x-p.x+VW/2+30<o.l){e.slow=.6;fh(e,d)}}},r(o){const x=p.x-VW/2-30,y=p.y+y0,l=o.l||0;g.fillStyle='#8a5a30';g.fillRect(x,y-H-8,l,H*2+16);g.fillStyle='#f4e8c8';g.fillRect(x,y-H,l,H*2);for(let i=0;i<6;i++){const k=SP[K[i%5]],u=40+i*72;if(u<l-20)g.drawImage(k.c,x+u-k.w*.9,y-k.h*.9+Math.sin(i*2+G.t*5)*12,k.w*1.8,k.h*1.8)}g.fillStyle='#5b3a24';g.fillRect(x+l-8,y-H-18,16,H*2+36)}});sfx('drum')}},
 {a:'sumi',b:'hamaya',n:'墨龍昇天',d:'墨の大龍が、身をくねらせて画面を昇っていく',dmg:165,cd:3.1,fire(f){const p=G.p,d=fdmg(f),x0=rnd(-60,60),T=(VH+420)/430,at=(q)=>{const y=VH/2+60-q;return[p.x+x0+Math.sin(q*.016)*VW*.36,p.y+y]};fo({t:T,u(o){o.q=(T-o.t)*430;for(let i=0;i<24;i++){const[x,y]=at(o.q-i*17);near(x,y,(i?26:36)*p.area,e=>{if(each(o,e,.24))fh(e,d)})}},r(o){if(o.q===undefined)return;for(let i=23;i>0;i--){const[x,y]=at(o.q-i*17);g.fillStyle=i%2?'#26233a':'#3a3654';g.beginPath();g.arc(x,y,(28-i*.85)*p.area,0,TAU);g.fill()}const[x,y]=at(o.q),[a,b]=at(o.q+12);put(SP.dhead,x,y,{rot:Math.atan2(b-y,a-x)+(a<x?Math.PI:0),sx:a<x?-1:1,k:2*p.area})}});sfx('boom')}},
 {a:'komainu',b:'hanabi',n:'獅子奮迅',d:'大獅子が群れから群れへ飛びかかり、着地のたびに大爆発する',dmg:128,cd:3.4,fire(f){const p=G.p,d=fdmg(f);let q=target(),z={x:p.x,y:p.y},n=7;fo({x:p.x,y:p.y,t:n*.36,s:0,u(o,dt){o.s+=dt/.36;if(o.s>=1){o.s-=1;z={x:q.x,y:q.y};boom(z.x,z.y,98*p.area,d);G.shake=Math.max(G.shake,.14);q=target()}o.dx=q.x<z.x?-1:1;o.x=z.x+(q.x-z.x)*o.s;o.y=z.y+(q.y-z.y)*o.s;o.z=Math.sin(o.s*Math.PI)*70},r(o){put(SP.shishi,o.x,o.y-(o.z||0),{sx:o.dx||1,k:2.9*p.area,rot:Math.sin(o.s*TAU)*.2})}})}},
 {a:'komainu',b:'shio',n:'神域の咆哮',d:'一対の大狛犬が吠え、音の輪が妖怪を凍らせて砕く',dmg:180,cd:3.6,fire(f){const p=G.p,d=fdmg(f);for(let k=0;k<3;k++)later(.25+k*.45,()=>{const R=250*p.area,o={t:.5,h:null,u(o){const l=(1-o.t/.5)*R;near(p.x,p.y,l,(e,dx,dy)=>{if(each(o,e,9)){e.frz=.8;fh(e,d,dx*2,dy*2)}})},r(o){const l=(1-o.t/.5)*R;for(const[w,c]of[[12,'#8fe0ff'],[5,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(p.x,p.y,l,0,TAU);g.stroke()}}};fo(o);sfx('boss');G.shake=Math.max(G.shake,.15)});fo({t:1.8,u(){},r(){for(const s of[-1,1])put(SP.inu,p.x+s*62,p.y-6,{sx:s,k:2*(1+.06*Math.sin(G.t*18))})}})}},
 {a:'sumi',b:'komainu',n:'墨絵の群狼',d:'墨で描かれた狼の群れが、四方から一斉に駆けこむ',dmg:42,cd:3.3,fire(f){const p=G.p,d=fdmg(f);for(let i=0;i<28;i++)later((i>>2)*.1,()=>{const S4=i%4,R=Math.hypot(VW,VH)/2+20,a=S4*Math.PI/2+.5+rnd(-.5,.5),x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R,b=Math.atan2(p.y-y+rnd(-130,130),p.x-x+rnd(-130,130));fo({x,y,t:R*2/520,u(o,dt){o.x+=Math.cos(b)*520*dt;o.y+=Math.sin(b)*520*dt;near(o.x,o.y,24*p.area,e=>{if(each(o,e,.4))fh(e,d,Math.cos(b)*160,Math.sin(b)*160)})},r(o){const C=Math.cos(b)<0;put(SP.ookami,o.x,o.y+Math.sin(o.t*22+i)*4,{sx:C?-1:1,rot:C?b+Math.PI:b,k:1.25*p.area,fl:0})}})});sfx('boss')}}
);
/* ---------- 表示まわりの登録 ---------- */
for(const w in W2){tile(w,ICN[w],'#35585a');['#a82a1e','#27457f','#5d2f6e'].forEach((c,i)=>tile(w+i,EICN[w+i],c,['#c9662f','#3d68a8','#85509a'][i]));
  W2[w].evo.forEach((e,i)=>{AWAKE[w+i]=(w==='komainu'?'数と速さも':'数と範囲と速さも')+'増す'})}
AWAKE.naginata0=AWAKE.naginata2='範囲と速さも増す';
FUS.slice(F0).forEach((f,i)=>{f.id='f'+(F0+i);fuseIcon(f)});

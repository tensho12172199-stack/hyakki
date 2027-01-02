'use strict';
/* ========== 追加キャラ18人 ==========
   world.js の CHARS に足す。特技の項目：gold 小判  arm 受ける傷を減らす  xp 経験  bs ボスへの威力
   leech 1体倒すごとの回復  rr 引き直し  w2 もう1つの始めの武器  ps 始めから持つお守り */
{
const bun=(g,x,y,r,c=INK)=>circ(g,x,y,r,c), ears=(g,c,i)=>{for(const s of[-1,1]){poly(g,c,[[s*10,-13],[s*10,-25],[s*2,-18]]);poly(g,i,[[s*8.5,-16],[s*9,-21],[s*5,-18]],false)}};
const long=(c,w=13,l=10)=>g=>shp(g,c,()=>{g.moveTo(-8,-16);g.quadraticCurveTo(-w-4,0,-w,l);g.lineTo(w,l);g.quadraticCurveTo(w+4,0,8,-16);g.closePath()});
const kasa=(g,c)=>shp(g,c,()=>{g.moveTo(0,-27);g.quadraticCurveTo(8,-18,17,-12);g.quadraticCurveTo(0,-7,-17,-12);g.quadraticCurveTo(-8,-18,0,-27)});
const sword=(g,c='#dfe6ee')=>{line(g,[[12,9],[22,-14]],4.5);line(g,[[12,9],[22,-14]],2.2,c);line(g,[[10,4],[17,7]],3,'#e9b44c')};
Object.assign(SP,{
  hyakusho:hero({c:'#8a7a4c',c2:'#5b4636',l:'#d9cfa0',s:'#eebf94',top:g=>{poly(g,'#fff6e4',[[-11,-10],[-9,-18],[9,-18],[11,-10]]);line(g,[[9,-12],[14,-9]],3,'#fff6e4')},hand:g=>{line(g,[[14,16],[18,-14]],4);line(g,[[14,16],[18,-14]],2,'#a5764c');poly(g,'#9aa4ae',[[13,-15],[24,-13],[23,-8],[16,-10]])}}),
  hikyaku:hero({c:'#e8eef2',c2:'#2f5fa8',l:'#2f5fa8',s:'#eebf94',top:g=>{line(g,[[-10,-13],[10,-13]],3.5,'#2f5fa8');bun(g,0,-21,3.5)},hand:g=>{line(g,[[-20,-6],[20,2]],3,'#a5764c');shp(g,'#c98a3c',()=>g.rect(12,2,11,10))}}),
  akindo:hero({c:'#5a7a4a',c2:'#e9b44c',s:'#f4cfa6',top:g=>{shp(g,'#7a3a4a',()=>{g.moveTo(-11,-13);g.quadraticCurveTo(-9,-25,2,-23);g.quadraticCurveTo(13,-22,11,-13);g.closePath()})},hand:g=>{shp(g,'#c9a05a',()=>{g.moveTo(12,2);g.quadraticCurveTo(5,16,16,16);g.quadraticCurveTo(26,15,19,2);g.closePath()});line(g,[[11,2],[20,2]],2.5,'#cf3b2a');g.drawImage(SP.coin.c,11.5,4,8,11)}}),
  ronin:hero({c:'#4a5a78',c2:'#2a2a38',l:'#c9d2e0',s:'#e8b88c',h:'#2a2420',back:g=>shp(g,'#2a2420',()=>{g.moveTo(-3,-20);g.quadraticCurveTo(-18,-24,-16,-6);g.quadraticCurveTo(-11,-12,-5,-12)}),top:g=>line(g,[[5,-4],[8,-9]],1.3,'#cf3b2a'),hand:g=>sword(g)}),
  biwa:hero({c:'#6a4a3a',c2:'#d9b45a',l:'#d9b45a',s:'#f0cfa8',h:'#f0cfa8',top:g=>{shp(g,null,()=>g.arc(0,-10,10,Math.PI,0));line(g,[[-7,-8],[-2,-7]],2);line(g,[[7,-8],[2,-7]],2)},hand:g=>{g.save();g.translate(11,6);g.rotate(.6);ell(g,0,4,7,9,'#c98a4c');line(g,[[0,-5],[0,-17]],4);line(g,[[0,8],[0,-15]],1,'#fff6e4');g.restore()}}),
  yukimusume:hero({c:'#dcecf6',c2:'#7fb0d8',l:'#7fb0d8',s:'#fbf4f4',h:'#b8d0e8',back:long('#b8d0e8'),top:g=>{for(let i=0;i<3;i++){const a=i/3*Math.PI;line(g,[[7-Math.cos(a)*4,-17-Math.sin(a)*4],[7+Math.cos(a)*4,-17+Math.sin(a)*4]],1.8,'#4a8fd0')}},hand:g=>{for(let i=0;i<3;i++){const a=i/3*Math.PI;line(g,[[17-Math.cos(a)*6,6-Math.sin(a)*6],[17+Math.cos(a)*6,6+Math.sin(a)*6]],2.5,'#9fe0ff')}}}),
  tanuki:hero({c:'#c98a4c',c2:'#5b4636',l:'#f4e3c4',s:'#d9a870',h:'#7a5638',back:g=>{ell(g,-15,10,6,10,'#7a5638',true,.6);line(g,[[-19,8],[-12,12]],2.5)},top:g=>{for(const s of[-1,1]){circ(g,s*9,-19,4.5,'#7a5638');ell(g,s*4.3,-7,3.6,3.2,'#4a3426',false)}poly(g,'#7fae54',[[0,-20],[6,-28],[9,-20]]);ell(g,0,-4,2,1.4,INK,false)},hand:g=>g.drawImage(SP.sake.c,9,-2,18,20)}),
  kappako:hero({c:'#4f8a5a',c2:'#d9d08a',l:'#d9f2c8',s:'#a8cf74',h:'#2f5a3c',back:g=>ell(g,-9,6,8,10,'#5b6a34'),top:g=>{ell(g,0,-20,8,3,'#d8f2ff');for(const s of[-1,1])line(g,[[s*9,-17],[s*13,-13]],3,'#2f5a3c');poly(g,'#f0b83c',[[-3,-4.5],[3,-4.5],[0,-1]])},hand:g=>{line(g,[[13,10],[20,-2]],7);line(g,[[13,10],[20,-2]],4,'#6fae4a')}}),
  sensei:hero({c:'#3a4a6a',c2:'#d9cfa0',l:'#fff6e4',s:'#f4d4b0',h:'#4a4450',top:g=>{for(const s of[-1,1]){g.save();g.lineWidth=1.3;shp(g,'rgba(255,255,255,.5)',()=>g.arc(s*4,-7,3.3,0,TAU));g.restore()}bun(g,0,-22,3,'#4a4450')},hand:g=>{poly(g,'#fff6e4',[[9,2],[16,4],[23,2],[23,12],[16,14],[9,12]]);line(g,[[16,4],[16,14]],1.5)}}),
  shinobi:hero({c:'#2e3350',c2:'#cf3b2a',l:'#5a6288',h:'#2e3350',back:g=>{poly(g,'#cf3b2a',[[-5,-2],[-25,-8],[-22,0],[-26,6],[-6,4]])},top:g=>{poly(g,'#2e3350',[[-10,-4],[10,-4],[7,1],[-7,1]]);line(g,[[-10,-13],[10,-13]],4,'#8a94a8')},hand:g=>{for(let i=0;i<4;i++){const a=i/4*TAU+.4;poly(g,'#b9c4d0',[[17+Math.cos(a)*9,5+Math.sin(a)*9],[17+Math.cos(a+.8)*3,5+Math.sin(a+.8)*3],[17+Math.cos(a-.8)*3,5+Math.sin(a-.8)*3]])}circ(g,17,5,1.5,INK,false)}}),
  hime:hero({c:'#e0577a',c2:'#f0c25a',l:'#fff6e4',h:'#241c2c',m:'#cf3b2a',back:long('#241c2c',14,15),top:g=>{poly(g,'#f0c25a',[[-8,-18],[-9,-26],[-3,-22],[0,-29],[3,-22],[9,-26],[8,-18]]);circ(g,0,-21,1.6,'#cf3b2a',false)},hand:g=>{shp(g,'#f0c25a',()=>{g.moveTo(13,10);g.arc(13,10,13,-1.5,-.1);g.closePath()});line(g,[[13,10],[20,0]],1,'#cf3b2a')}}),
  tengukko:hero({c:'#f0ead8',c2:'#8c4fb0',l:'#8c4fb0',s:'#f0a488',h:'#3a3450',back:g=>{for(const s of[-1,1])poly(g,'#3a3a58',[[s*6,0],[s*23,-14],[s*24,0],[s*18,2],[s*16,9]])},top:g=>{poly(g,INK,[[-4,-20],[4,-20],[0,-27]]);line(g,[[0,-5],[8,-7]],3.5,'#e0604a')},hand:g=>poly(g,'#3f8f4a',[[13,12],[13,-2],[18,3],[23,-1],[23,6],[27,9],[19,12]])}),
  samurai:hero({c:'#a8322c',c2:'#e9b44c',l:'#e9b44c',h:'#26232e',back:g=>{for(const s of[-1,1])poly(g,'#7a2420',[[s*6,-2],[s*17,2],[s*15,10],[s*8,8]])},top:g=>{shp(g,'#3a3f5c',()=>{g.moveTo(-13,-11);g.quadraticCurveTo(-9,-23,0,-23);g.quadraticCurveTo(9,-23,13,-11);g.closePath()});for(const s of[-1,1])line(g,[[s*2,-20],[s*10,-29]],3,'#e9b44c')},hand:g=>sword(g,'#fff')}),
  nekomata:hero({c:'#3f6f7a',c2:'#e9b44c',l:'#f4d9c4',s:'#f7ead8',h:'#4a4048',m:'#cf3b2a',back:g=>{for(const k of[-22,-15])shp(g,null,()=>{g.moveTo(-5,12);g.quadraticCurveTo(k-6,14,k,-4)});for(const k of[-22,-15]){g.save();g.lineWidth=3;g.strokeStyle='#4a4048';g.beginPath();g.moveTo(-5,12);g.quadraticCurveTo(k-6,14,k,-4);g.stroke();g.restore()}},top:g=>{ears(g,'#4a4048','#f2a8b8');for(const s of[-1,1])line(g,[[s*7,-5],[s*12,-6]],1)},hand:g=>g.drawImage(SP.fire.c,9,-8,16,19)}),
  ryuko:hero({c:'#2f8f8a',c2:'#e9b44c',l:'#d9f2c8',h:'#1d5a68',back:g=>{shp(g,'#2f8f8a',()=>{g.moveTo(-4,12);g.quadraticCurveTo(-26,18,-22,-4);g.quadraticCurveTo(-16,6,-5,4)})},top:g=>{for(const s of[-1,1]){line(g,[[s*5,-18],[s*10,-28],[s*15,-29]],4.5);line(g,[[s*5,-18],[s*10,-28],[s*15,-29]],2.4,'#e9b44c')}},hand:g=>{circ(g,17,5,6.5,'#ffe9a8');circ(g,15,3,2,'#fff',false)}}),
  fujin:hero({c:'#7cc48a',c2:'#3a6a4a',l:'#fff6e4',h:'#d9f2e0',m:'#cf3b2a',back:g=>{shp(g,'#e8f2ee',()=>{g.moveTo(-14,8);g.quadraticCurveTo(-30,-22,0,-30);g.quadraticCurveTo(30,-22,14,8);g.quadraticCurveTo(17,-15,0,-21);g.quadraticCurveTo(-17,-15,-14,8)})},top:g=>poly(g,'#d9f2e0',[[-10,-13],[-15,-18],[-6,-18],[-4,-25],[3,-19],[11,-23],[10,-13]]),hand:g=>{g.save();g.lineWidth=2.2;for(const r of[4,8])shp(g,null,()=>g.arc(18,5,r,.6,4.9));g.restore()}}),
  tsukihime:hero({c:'#4a3f8c',c2:'#ffe9a8',l:'#ffe9a8',h:'#dcd4f4',s:'#fdf0e6',m:'#cf3b2a',back:g=>{circ(g,0,-10,20,'#ffe9a8');circ(g,7,-15,16,'#8f7fd0',false);long('#dcd4f4',13,14)(g)},top:g=>{line(g,[[-9,-17],[9,-17]],2.5,'#e9b44c');shp(g,'#ffe9a8',()=>{g.arc(0,-22,5,.3,Math.PI-.3);g.quadraticCurveTo(0,-20,4.8,-20.5)})},hand:g=>g.drawImage(SP.hoshi.c,9,-3,17,17)}),
  kyuko:hero({c:'#8c1f3c',c2:'#f0c25a',l:'#f0c25a',h:'#f4e3c4',s:'#fdeee0',m:'#cf3b2a',back:g=>{for(let i=0;i<7;i++){const a=Math.PI*(1.02+i*.16),x=Math.cos(a)*23,y=2+Math.sin(a)*22;shp(g,'#f4e3c4',()=>{g.moveTo(-3,10);g.quadraticCurveTo(x*.6-4,y*.6,x,y);g.quadraticCurveTo(x*.7+5,y*.6+4,3,10)});circ(g,x*.95,y*.95,2,'#f08a4c',false)}},top:g=>{ears(g,'#f4e3c4','#cf3b2a');circ(g,0,-14,1.8,'#cf3b2a',false)},hand:g=>g.drawImage(SP.honoo.c,9,-9,17,20)})
});
Object.assign(CHARS,{
  hyakusho:{n:'村の若者',r:0,w:'komainu',hp:120,spd:1,atk:1,ps:{onigiri:1},d:'狛犬で始まる。おにぎりを持っていて、体力が回復する'},
  hikyaku:{n:'飛脚',r:0,w:'hamaya',hp:85,spd:1.25,atk:1,d:'破魔矢で始まる。とびきり足が速い'},
  akindo:{n:'旅の商人',r:0,w:'bangasa',hp:100,spd:1,atk:1,gold:1.5,d:'番傘で始まる。戦いで得る小判が1.5倍'},
  ronin:{n:'浪人',r:1,w:'naginata',hp:105,spd:1.06,atk:1.12,bs:1.3,d:'薙刀で始まる。ボスへの威力が1.3倍'},
  biwa:{n:'琵琶法師',r:1,w:'taiko',hp:105,spd:.98,atk:1.1,area:1.22,d:'陣太鼓で始まる。攻撃の範囲がとても広い'},
  yukimusume:{n:'雪娘',r:1,w:'shio',lv:2,hp:105,spd:1.05,atk:1.08,arm:2,d:'清めの塩Lv 2で始まる。受ける傷が少ない'},
  tanuki:{n:'狸の子',r:1,w:'koma',hp:130,spd:1,atk:1.08,leech:.08,d:'独楽で始まる。妖怪を倒すたびに体力が少し戻る'},
  kappako:{n:'河童の子',r:1,w:'shio',hp:110,spd:1.08,atk:1.08,reg:.7,d:'清めの塩で始まる。体力がゆっくり回復し続ける'},
  sensei:{n:'寺子屋の先生',r:1,w:'sumi',hp:95,spd:1,atk:1.05,xp:1.25,d:'墨で始まる。経験が1.25倍で、早くレベルが上がる'},
  shinobi:{n:'忍び頭',r:2,w:'koma',w2:{hamaya:1},hp:105,spd:1.2,atk:1.15,crit:.08,d:'独楽と破魔矢の2つを持って始まる。足も速い'},
  hime:{n:'姫君',r:2,w:'bangasa',lv:2,hp:100,spd:1.05,atk:1.18,rr:3,gold:1.3,d:'番傘Lv 2で始まる。引き直しが3回多く、小判も1.3倍'},
  tengukko:{n:'天狗の子',r:2,w:'kaminari',lv:2,hp:100,spd:1.28,atk:1.18,d:'いかずちLv 2で始まる。風のように速い'},
  samurai:{n:'若武者',r:2,w:'naginata',lv:3,hp:130,spd:1.02,atk:1.15,bs:1.5,arm:2,d:'薙刀Lv 3で始まる。ボスへの威力が1.5倍で、守りも固い'},
  nekomata:{n:'猫又',r:2,w:'onibi',lv:2,hp:100,spd:1.18,atk:1.15,crit:.13,mag:1.8,d:'守り火Lv 2で始まる。会心が出やすく、遠くの勾玉まで拾える'},
  ryuko:{n:'龍の子',r:3,w:'sumi',lv:3,hp:150,spd:1.1,atk:1.35,bs:1.35,ps:{fude:1},d:'墨Lv 3と筆で始まる。攻撃力が高く、ボスへの威力も1.35倍'},
  fujin:{n:'風神の子',r:3,w:'taiko',lv:3,hp:125,spd:1.25,atk:1.2,haste:.8,d:'陣太鼓Lv 3で始まる。攻撃の間隔がとても短く、足も速い'},
  tsukihime:{n:'月の姫',r:3,w:'ofuda',lv:3,hp:120,spd:1.1,atk:1.22,area:1.25,ult:1.4,d:'お札Lv 3で始まる。範囲が広く、奥義が1.4倍の速さでたまる'},
  kyuko:{n:'九尾の化身',r:3,w:'komainu',lv:3,hp:125,spd:1.15,atk:1.25,crit:.16,leech:.12,d:'狛犬Lv 3で始まる。会心が出やすく、倒すたびに体力が戻る'}
});
}

'use strict';
// 絵はすべてコードで描く。sprite() は本体と、被弾時に光る白い影絵を作る。
const TAU=Math.PI*2, INK='#1c1a24';
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sprite(w,h,draw,S=3){
  const c=mk(w*S,h*S),g=c.getContext('2d');
  g.scale(S,S);g.translate(w/2,h/2);g.lineJoin=g.lineCap='round';g.strokeStyle=INK;g.lineWidth=2;
  draw(g);
  const f=mk(w*S,h*S),k=f.getContext('2d');k.drawImage(c,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#fff6e4';k.fillRect(0,0,w*S,h*S);
  return {c,f,w,h};
}
const shp=(g,col,path,st=true)=>{g.beginPath();path();if(col){g.fillStyle=col;g.fill()}if(st)g.stroke()};
const circ=(g,x,y,r,col,st=true)=>shp(g,col,()=>g.arc(x,y,r,0,TAU),st);
const ell=(g,x,y,a,b,col,st=true,rot=0)=>shp(g,col,()=>g.ellipse(x,y,a,b,rot,0,TAU),st);
const poly=(g,col,pts,st=true)=>shp(g,col,()=>{pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()},st);
const line=(g,pts,w=2,col=INK)=>{g.save();g.lineWidth=w;g.strokeStyle=col;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()};
const eye=(g,x,y,r,px=0)=>{circ(g,x,y,r,'#fffaf0');circ(g,x+px,y,r*.45,INK,false)};
function lantern(g,x,y,s){
  ell(g,x,y,5*s,6*s,'#ffb13d');line(g,[[x-4.6*s,y-2*s],[x+4.6*s,y-2*s]],1,'#a8431c');line(g,[[x-4.6*s,y+2*s],[x+4.6*s,y+2*s]],1,'#a8431c');
  line(g,[[x-2.5*s,y-6*s],[x+2.5*s,y-6*s]],3*s);line(g,[[x-2.5*s,y+6*s],[x+2.5*s,y+6*s]],3*s);
}
function glow(r,col){const c=mk(r*2,r*2),g=c.getContext('2d'),q=g.createRadialGradient(r,r,0,r,r,r);q.addColorStop(0,col);q.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.fillRect(0,0,r*2,r*2);return c}

const SP={
  kozo:sprite(44,48,g=>{
    line(g,[[-5,13],[-6,20]],4);line(g,[[5,13],[6,20]],4);
    line(g,[[9,2],[17,-9]],2.5,'#6b4426');lantern(g,16,-1,.85);
    poly(g,'#cf3b2a',[[-7,-2],[7,-2],[11,14],[-11,14]]);line(g,[[0,-1],[0,14]],2,'#fff0d4');line(g,[[-10,9],[10,9]],3);
    circ(g,0,-10,10,'#f7d3a8');shp(g,INK,()=>{g.arc(0,-11,10.5,Math.PI*1.02,-.02*Math.PI);g.quadraticCurveTo(0,-15,-10,-11)},false);
    line(g,[[-10,-12],[10,-12]],3.5,'#fff6e4');ell(g,-4,-7,1.4,2.2,INK,false);ell(g,4,-7,1.4,2.2,INK,false);line(g,[[-1.5,-3],[1.5,-3]],1.5)}),
  yumi:sprite(44,48,g=>{
    shp(g,INK,()=>{g.moveTo(-4,-16);g.quadraticCurveTo(-20,-12,-14,8);g.quadraticCurveTo(-10,0,-5,-4)},false);
    line(g,[[-5,13],[-5,20]],4);line(g,[[5,13],[5,20]],4);
    poly(g,'#fff6e4',[[-7,-2],[7,-2],[9,7],[-9,7]]);poly(g,'#7a3f8f',[[-9,6],[9,6],[12,17],[-12,17]]);
    shp(g,null,()=>g.arc(8,0,14,-1.2,1.2));line(g,[[13,-13],[13,13]],1,'#fff6e4');lantern(g,-15,11,.6);
    circ(g,0,-10,10,'#f9dcb8');shp(g,INK,()=>{g.arc(0,-11,10.5,Math.PI*.95,.05*Math.PI);g.quadraticCurveTo(4,-13,0,-14);g.quadraticCurveTo(-4,-13,-10,-9)},false);
    poly(g,'#cf3b2a',[[-8,-19],[-1,-17],[-8,-13]]);ell(g,-3,-7,1.4,2.2,INK,false);ell(g,5,-7,1.4,2.2,INK,false);line(g,[[0,-3],[2.5,-3]],1.5,'#cf3b2a')}),
  riki:sprite(48,48,g=>{
    line(g,[[-8,13],[-9,20]],7);line(g,[[8,13],[9,20]],7);
    ell(g,-16,3,5,8,'#f2c08f',true,.5);ell(g,16,3,5,8,'#f2c08f',true,-.5);ell(g,0,4,15,13,'#f7cfa0');
    shp(g,'#2f5fa8',()=>{g.moveTo(-15,8);g.quadraticCurveTo(0,14,15,8);g.lineTo(11,15);g.quadraticCurveTo(0,20,-11,15);g.closePath()});
    circ(g,0,-10,9.5,'#f7cfa0');shp(g,INK,()=>{g.arc(0,-12,9.5,Math.PI,0);g.closePath()},false);ell(g,0,-21,4,3,INK,false);
    line(g,[[-6,-9],[-2,-8]],2);line(g,[[6,-9],[2,-8]],2);line(g,[[-2,-4],[2,-4]],1.5);lantern(g,19,13,.6)}),
  wisp:sprite(30,34,g=>{shp(g,'#8fd8e8',()=>{g.moveTo(1,-15);g.quadraticCurveTo(13,-3,9,6);g.quadraticCurveTo(5,14,-2,13);g.quadraticCurveTo(-12,11,-9,1);g.quadraticCurveTo(-7,-3,-3,-5);g.quadraticCurveTo(-3,-11,1,-15)});
    ell(g,0,5,5.5,5.5,'#e8fbff',false);circ(g,-3,4,1.7,INK,false);circ(g,3.5,4,1.7,INK,false);ell(g,0,8.5,1.5,2,INK,false)}),
  hito:sprite(34,42,g=>{line(g,[[-4,13],[-5,19]],4);line(g,[[4,13],[5,19]],4);poly(g,'#55789c',[[-6,1],[6,1],[10,15],[-10,15]]);
    line(g,[[-4,2],[0,8],[4,2]],2,'#e8e0cc');circ(g,0,-7,12,'#cfd9a0');eye(g,0,-8,6,1);line(g,[[-4,1],[4,1]],2);poly(g,'#d8524a',[[-1,1],[3,1],[2.5,6],[0,6]])}),
  kasa:sprite(38,46,g=>{line(g,[[0,10],[0,20]],3.5,'#8a5a30');line(g,[[-4,20],[5,20]],4);
    shp(g,'#b8472f',()=>{g.moveTo(0,-22);g.quadraticCurveTo(11,-8,15,9);g.quadraticCurveTo(10,13,7,9);g.quadraticCurveTo(3,14,0,10);g.quadraticCurveTo(-3,14,-7,9);g.quadraticCurveTo(-10,13,-15,9);g.quadraticCurveTo(-11,-8,0,-22)});
    line(g,[[0,-20],[-7,8]],1,'#6d2317');line(g,[[0,-20],[7,8]],1,'#6d2317');eye(g,0,-5,5,1);line(g,[[-5,4],[5,4]],2);poly(g,'#f0a0a0',[[0,4],[4,4],[5,13],[1,13]])}),
  chin:sprite(36,44,g=>{line(g,[[0,-20],[0,-15]],2);shp(g,'#f0c25a',()=>{g.moveTo(-8,-14);g.quadraticCurveTo(-18,0,-9,13);g.lineTo(9,13);g.quadraticCurveTo(18,0,8,-14);g.closePath()});
    for(const y of[-9,8])line(g,[[-11,y],[11,y]],1,'#a8641c');line(g,[[-8,-15],[8,-15]],5);eye(g,-5,-5,4,1);eye(g,5,-5,4,1);
    shp(g,'#5a1620',()=>{g.moveTo(-9,2);g.quadraticCurveTo(0,7,9,2);g.quadraticCurveTo(0,15,-9,2)});poly(g,'#e0605a',[[-2,6],[4,6],[5,18],[-1,17]])}),
  kitsu:sprite(44,36,g=>{shp(g,'#f2ece0',()=>{g.moveTo(-8,8);g.quadraticCurveTo(-22,8,-20,-10);g.quadraticCurveTo(-12,-6,-6,2)});
    line(g,[[-5,9],[-7,16]],3.5);line(g,[[6,9],[8,16]],3.5);ell(g,0,6,10,6,'#f2ece0');
    poly(g,'#fff8ec',[[2,-15],[7,-8],[13,-8],[18,-15],[18,-2],[10,7],[2,-2]]);poly(g,'#cf3b2a',[[4,-11],[6,-7],[4,-5]],false);poly(g,'#cf3b2a',[[16,-11],[14,-7],[16,-5]],false);
    line(g,[[5,-3],[8,-1]],2);line(g,[[15,-3],[12,-1]],2);circ(g,10,4,1.4,INK,false)}),
  teru:sprite(34,42,g=>{shp(g,'#e6e1ee',()=>{g.moveTo(-4,-2);g.quadraticCurveTo(-9,8,-15,16);g.lineTo(-9,14);g.lineTo(-5,19);g.lineTo(0,14);g.lineTo(5,19);g.lineTo(9,14);g.lineTo(15,16);g.quadraticCurveTo(9,8,4,-2)});
    circ(g,0,-9,10,'#f5f1fa');line(g,[[-6,0],[6,0]],3,'#8c4fb0');line(g,[[-6,-11],[-2,-9]],2);line(g,[[6,-11],[2,-9]],2);shp(g,null,()=>g.arc(0,-3,3,Math.PI*1.1,-.1*Math.PI))}),
  nuri:sprite(60,62,g=>{line(g,[[-12,24],[-13,29]],7);line(g,[[12,24],[13,29]],7);shp(g,'#a39d8a',()=>{g.moveTo(-25,-22);g.quadraticCurveTo(0,-31,25,-23);g.lineTo(27,23);g.quadraticCurveTo(0,28,-27,23);g.closePath()});
    for(const q of[[-20,-14,-10,-14],[8,-18,20,-18],[-22,12,-12,12],[10,16,22,16]])line(g,[[q[0],q[1]],[q[2],q[3]]],1.5,'#6f6a5c');
    ell(g,-9,-4,5,3,'#fffaf0');ell(g,9,-4,5,3,'#fffaf0');circ(g,-8,-4,1.8,INK,false);circ(g,10,-4,1.8,INK,false);line(g,[[-7,9],[7,9]],3)}),
  nyudo:sprite(110,120,g=>{line(g,[[-16,46],[-18,56]],12);line(g,[[16,46],[18,56]],12);
    ell(g,-40,14,11,22,'#6d8fc4',true,.35);ell(g,40,14,11,22,'#6d8fc4',true,-.35);
    shp(g,'#3a3f6b',()=>{g.moveTo(-26,-2);g.quadraticCurveTo(-44,40,-34,50);g.lineTo(34,50);g.quadraticCurveTo(44,40,26,-2);g.closePath()});
    for(let i=-3;i<4;i++)circ(g,i*8,8+(9-i*i)*1.1,5,'#c98a3c');
    circ(g,0,-24,31,'#7ba0d6');eye(g,-11,-27,8,2);eye(g,11,-27,8,2);eye(g,0,-43,6,0);
    shp(g,'#5a1620',()=>{g.moveTo(-17,-12);g.quadraticCurveTo(0,10,17,-12);g.quadraticCurveTo(0,-4,-17,-12)});poly(g,'#fffaf0',[[-9,-8.5],[-3,-7],[-6,-2]]);poly(g,'#fffaf0',[[9,-8.5],[3,-7],[6,-2]])},2),
  dokuro:sprite(130,120,g=>{const B='#ece4cf';
    for(const s of[-1,1]){line(g,[[s*26,22],[s*48,10],[s*54,34]],11);line(g,[[s*26,22],[s*48,10],[s*54,34]],7,B);for(let i=-1;i<2;i++){line(g,[[s*54,34],[s*54+i*7,48]],7);line(g,[[s*54,34],[s*54+i*7,48]],3.5,B)}}
    line(g,[[0,14],[0,54]],12);line(g,[[0,14],[0,54]],8,B);for(const y of[24,35,46]){line(g,[[-24+y/5,y],[24-y/5,y]],9);line(g,[[-24+y/5,y],[24-y/5,y]],5,B)}
    shp(g,B,()=>{g.moveTo(-20,10);g.quadraticCurveTo(-42,0,-36,-28);g.quadraticCurveTo(-26,-56,0,-56);g.quadraticCurveTo(26,-56,36,-28);g.quadraticCurveTo(42,0,20,10);g.closePath()});
    shp(g,B,()=>g.rect(-18,4,36,14));for(let x=-12;x<=12;x+=6)line(g,[[x,5],[x,17]],1.5);
    ell(g,-15,-20,11,12,INK);ell(g,15,-20,11,12,INK);circ(g,-14,-19,4,'#ff5a36',false);circ(g,16,-19,4,'#ff5a36',false);poly(g,INK,[[0,-8],[-5,0],[5,0]]);line(g,[[10,-54],[16,-44],[12,-38]],2)},2),
  oni:sprite(150,150,g=>{
    line(g,[[50,40],[62,-46]],18);line(g,[[50,40],[62,-46]],14,'#5b4636');for(let i=0;i<4;i++)circ(g,54+i*2.6,10-i*16,3,'#d9d2c0');
    line(g,[[-20,52],[-23,68]],17);line(g,[[20,52],[23,68]],17);line(g,[[-20,52],[-23,66]],12,'#c23527');line(g,[[20,52],[23,66]],12,'#c23527');
    ell(g,-46,20,13,25,'#c23527',true,.4);ell(g,45,20,13,24,'#c23527',true,-.3);
    shp(g,'#d6402f',()=>{g.moveTo(-32,0);g.quadraticCurveTo(-44,30,-30,48);g.lineTo(30,48);g.quadraticCurveTo(44,30,32,0);g.closePath()});
    shp(g,'#eebb3c',()=>{g.moveTo(-34,34);g.lineTo(34,34);g.lineTo(32,58);g.lineTo(12,50);g.lineTo(0,60);g.lineTo(-12,50);g.lineTo(-32,58);g.closePath()});for(const q of[-24,-8,8,24])line(g,[[q,38],[q+4,48]],4);
    poly(g,'#f0e6cc',[[-26,-42],[-30,-70],[-12,-50]]);poly(g,'#f0e6cc',[[26,-42],[30,-70],[12,-50]]);
    shp(g,INK,()=>{for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI,r=i%2?42:34;g.lineTo(Math.cos(a)*r,-22+Math.sin(a)*r)}g.closePath()},false);
    circ(g,0,-20,31,'#d6402f');line(g,[[-22,-36],[-6,-28]],5);line(g,[[22,-36],[6,-28]],5);ell(g,-12,-22,7,5,'#ffe27a');ell(g,12,-22,7,5,'#ffe27a');circ(g,-10,-22,2.5,INK,false);circ(g,14,-22,2.5,INK,false);
    ell(g,0,-13,5,4,'#a82a1e');shp(g,'#3a0d10',()=>{g.moveTo(-18,-6);g.quadraticCurveTo(0,-2,18,-6);g.quadraticCurveTo(0,16,-18,-6)});poly(g,'#fffaf0',[[-14,-4],[-7,-3],[-11,-14]]);poly(g,'#fffaf0',[[14,-4],[7,-3],[11,-14]])},2),
  ofuda:sprite(14,24,g=>{poly(g,'#fff6e4',[[-5,-10],[5,-10],[5,10],[-5,10]]);line(g,[[0,-7],[0,7]],2,'#cf3b2a');line(g,[[-3,-4],[3,-4]],1.5,'#cf3b2a');line(g,[[-3,2],[3,2]],1.5,'#cf3b2a')}),
  arrow:sprite(44,12,g=>{line(g,[[-18,0],[14,0]],3,'#e8d3a0');poly(g,'#fff6e4',[[12,-4],[21,0],[12,4]]);poly(g,'#cf3b2a',[[-20,-4],[-12,0],[-20,4]])}),
  koma:sprite(32,32,g=>{circ(g,0,0,13,'#cf3b2a');circ(g,0,0,9,'#f0c25a',false);circ(g,0,0,5,'#2f6f8f');line(g,[[-12,0],[-6,0]],2);line(g,[[6,0],[12,0]],2)}),
  hanabi:sprite(22,22,g=>{circ(g,0,2,8,'#40364f');line(g,[[-7,2],[7,2]],2,'#cf3b2a');line(g,[[0,-6],[4,-10]],2,'#ffcf6a')}),
  fire:sprite(28,32,g=>{g.globalAlpha=.35;circ(g,0,2,13,'#57e0d8',false);g.globalAlpha=1;shp(g,'#57e0d8',()=>{g.moveTo(1,-14);g.quadraticCurveTo(11,-2,8,6);g.quadraticCurveTo(4,12,-2,11);g.quadraticCurveTo(-11,8,-8,0);g.quadraticCurveTo(-3,-4,1,-14)},false);ell(g,0,5,4,5,'#f0fffb',false)}),
  crane:sprite(40,30,g=>{poly(g,'#fff6e4',[[-4,4],[-16,-4],[-5,-1]]);poly(g,'#fff6e4',[[3,3],[13,-8],[18,-6],[14,-4],[7,6]]);poly(g,'#f3c9c0',[[-5,4],[-2,-13],[6,4]]);poly(g,'#fff6e4',[[-5,4],[6,4],[0,11]]);line(g,[[14,-7],[18,-6]],2,'#cf3b2a')}),
  nezu:sprite(26,26,g=>{for(let i=0;i<8;i++){const a=i/8*TAU;line(g,[[Math.cos(a)*7,Math.sin(a)*7],[Math.cos(a+.5)*12,Math.sin(a+.5)*12]],2.5,['#ffd25e','#ff6a4d'][i%2])}circ(g,0,0,6,'#cf3b2a');circ(g,0,0,2.5,'#ffd25e',false)}),
  dseg:sprite(28,30,g=>{poly(g,'#1e7f96',[[-6,-7],[-1,-14],[4,-7]]);circ(g,0,0,9,'#3fc4cf');ell(g,0,4,6,3.5,'#d6fff6',false)}),
  dhead:sprite(56,44,g=>{line(g,[[-6,-9],[-16,-19],[-22,-17]],3,'#f0c25a');line(g,[[2,-10],[-6,-20]],3,'#f0c25a');poly(g,'#1e7f96',[[-22,-6],[-10,-10],[-10,10],[-23,8],[-15,1]]);shp(g,'#3fc4cf',()=>{g.moveTo(-12,-9);g.quadraticCurveTo(2,-16,10,-6);g.lineTo(23,-4);g.quadraticCurveTo(26,1,22,4);g.lineTo(8,5);g.lineTo(18,10);g.quadraticCurveTo(2,16,-12,9);g.closePath()});poly(g,'#fffaf0',[[14,4],[18,4],[16,9]]);eye(g,4,-5,3.5,1);line(g,[[20,-4],[27,-10]],1.5,'#f0c25a')}),
  gem0:mag('#6fd0b4'),gem1:mag('#f0c25a',1.25),gem2:mag('#f0624a',1.55),
  coin:sprite(18,24,g=>{ell(g,0,0,6.5,9.5,'#f0c040');line(g,[[-3,-3],[3,-3]],1.5,'#96600f');line(g,[[-3,2],[3,2]],1.5,'#96600f')}),
  dango:sprite(16,36,g=>{line(g,[[0,-8],[0,16]],2,'#8a5a30');circ(g,0,-11,5,'#f29bb0');circ(g,0,-3,5,'#fff6e4');circ(g,0,5,5,'#8fbf62')}),
  bell:sprite(24,36,g=>{shp(g,'#a8dcec',()=>{g.arc(0,-6,9,Math.PI*.85,Math.PI*.15);g.closePath()});line(g,[[0,-2],[0,6]],1.5);poly(g,'#fff6e4',[[-3,6],[3,6],[3,16],[-3,16]])}),
  chest:sprite(40,34,g=>{shp(g,'#a5562a',()=>g.rect(-16,-2,32,15));shp(g,'#c46a32',()=>{g.moveTo(-16,-2);g.quadraticCurveTo(-16,-14,0,-14);g.quadraticCurveTo(16,-14,16,-2);g.closePath()});line(g,[[-10,-12],[-10,12]],3,'#f0c040');line(g,[[10,-12],[10,12]],3,'#f0c040');circ(g,0,0,4,'#f0c040')}),
  ebul:sprite(30,30,g=>{circ(g,0,0,12,'#fff',false);circ(g,0,0,10.5,'#ff1f2e',false);circ(g,0,0,6,'#5a0010',false);circ(g,0,0,4,'#fff',false)}),
  susuki:sprite(40,46,g=>{for(const q of[[-10,-14],[-3,-20],[6,-17],[12,-9]]){shp(g,null,()=>{});g.strokeStyle='#4f7a5c';g.beginPath();g.moveTo(0,20);g.quadraticCurveTo(q[0]/3,0,q[0],q[1]);g.stroke();ell(g,q[0]+2,q[1],2.4,6,'#b9b891',false,.5)}}),
  stone:sprite(36,26,g=>{ell(g,0,3,13,8,'#4b6a68');ell(g,-3,0,6,3,'#64857f',false)}),
  jizo:sprite(30,46,g=>{shp(g,'#7f9690',()=>{g.moveTo(-9,18);g.lineTo(-7,-2);g.lineTo(7,-2);g.lineTo(9,18);g.closePath()});circ(g,0,-9,8,'#8ea59e');poly(g,'#b8402f',[[-7,-2],[7,-2],[0,8]]);line(g,[[-4,-9],[-1,-9]],1.5);line(g,[[1,-9],[4,-9]],1.5)}),
  pine:sprite(90,110,g=>{line(g,[[0,46],[4,10],[-4,-20]],8);line(g,[[0,46],[4,10],[-4,-20]],4,'#6b4a38');for(const q of[[-16,10,24,11],[18,-4,22,10],[-8,-24,26,13],[2,-40,17,9]]){ell(g,q[0],q[1],q[2],q[3],'#245048');ell(g,q[0]-4,q[1]-3,q[2]*.6,q[3]*.4,'#36695c',false)}},2),
  torii:sprite(110,100,g=>{const r='#b53c2c';for(const x of[-28,28]){line(g,[[x,44],[x*.92,-26]],11);line(g,[[x,44],[x*.92,-26]],7,r)}line(g,[[-36,-10],[36,-10]],9);line(g,[[-36,-10],[36,-10]],5,r);shp(g,INK,()=>{g.moveTo(-50,-40);g.quadraticCurveTo(0,-28,50,-40);g.lineTo(46,-27);g.quadraticCurveTo(0,-18,-46,-27);g.closePath()});line(g,[[-42,-27],[0,-22],[42,-27]],4,r)},2)
};
function mag(col,k=1){return sprite(20,22,g=>{g.scale(k*.8,k*.8);shp(g,col,()=>{g.arc(0,-2,6.5,Math.PI*.8,Math.PI*2.3);g.quadraticCurveTo(4,10,-6,10);g.quadraticCurveTo(1,7,-1,4);g.closePath()});circ(g,1,-3,1.8,INK,false)})}

// 強化カード用アイコン
const ICN={
  ofuda:g=>{g.rotate(.2);g.scale(1.7,1.7);g.drawImage(SP.ofuda.c,-7,-12,14,24)},
  onibi:g=>g.drawImage(SP.fire.c,-19,-21,38,42),
  hamaya:g=>{g.rotate(-.8);g.drawImage(SP.arrow.c,-24,-7,48,14)},
  shio:g=>{poly(g,'#8a5a30',[[-15,13],[15,13],[12,17],[-12,17]]);poly(g,'#fffaf0',[[0,-16],[13,12],[-13,12]])},
  taiko:g=>{ell(g,0,0,17,15,'#a5452a');circ(g,0,0,11,'#f5e3bd');for(let i=0;i<3;i++){const a=i/3*TAU-.5;circ(g,Math.cos(a)*5,Math.sin(a)*5,2.6,INK,false)}},
  kaminari:g=>poly(g,'#ffd95a',[[4,-19],[-12,3],[-2,3],[-6,19],[12,-4],[2,-4],[10,-19]]),
  koma:g=>g.drawImage(SP.koma.c,-19,-19,38,38),
  hanabi:g=>{for(let i=0;i<12;i++){const a=i/12*TAU;line(g,[[Math.cos(a)*6,Math.sin(a)*6],[Math.cos(a)*16,Math.sin(a)*16]],3,['#f0624a','#f0c25a','#6fd0b4'][i%3])}circ(g,0,0,3,'#fff6e4',false)},
  fude:g=>{line(g,[[14,-16],[-4,4]],7);line(g,[[14,-16],[-4,4]],4,'#c98a3c');shp(g,INK,()=>{g.moveTo(-8,1);g.lineTo(0,8);g.quadraticCurveTo(-8,14,-16,16);g.quadraticCurveTo(-13,8,-8,1)})},
  senko:g=>{for(const x of[-5,0,5]){line(g,[[x,10],[x*1.3,-8]],2.5,'#7d9c4a');circ(g,x*1.3,-9,1.8,'#ff5a36',false)}poly(g,'#4a7f8c',[[-13,6],[13,6],[9,17],[-9,17]])},
  geta:g=>{g.rotate(-.3);shp(g,'#c98a4c',()=>g.rect(-17,-5,34,7));shp(g,'#a5692f',()=>g.rect(-11,2,5,10));shp(g,'#a5692f',()=>g.rect(6,2,5,10));line(g,[[-9,-5],[2,-13],[10,-5]],3,'#cf3b2a')},
  mamori:g=>{line(g,[[0,-12],[-4,-19],[4,-19],[0,-12]],2,'#f0c040');poly(g,'#cf3b2a',[[-7,-12],[7,-12],[12,-5],[12,17],[-12,17],[-12,-5]]);shp(g,'#fff6e4',()=>g.rect(-4,-4,8,15));line(g,[[0,0],[0,8]],2)},
  sensu:g=>{shp(g,'#f0c25a',()=>{g.moveTo(0,14);g.arc(0,14,27,Math.PI*1.18,Math.PI*1.82);g.closePath()});circ(g,0,-3,6,'#cf3b2a',false);for(const a of[1.34,1.5,1.66])line(g,[[0,14],[Math.cos(a*Math.PI)*26,14+Math.sin(a*Math.PI)*26]],1)},
  neko:g=>{poly(g,'#fffaf0',[[-12,-15],[-4,-9],[4,-9],[12,-15],[13,2],[-13,2]]);ell(g,0,9,12,9,'#fffaf0');circ(g,0,-1,11,'#fffaf0',false);line(g,[[-7,-2],[-3,-3]],2);line(g,[[3,-3],[7,-2]],2);line(g,[[-9,7],[9,7]],3.5,'#cf3b2a');circ(g,0,9,3,'#f0c040');ell(g,15,-7,4,6,'#fffaf0')},
  kasa:g=>{shp(g,'#d9b36a',()=>{g.moveTo(0,-14);g.quadraticCurveTo(10,-2,19,9);g.quadraticCurveTo(0,16,-19,9);g.quadraticCurveTo(-10,-2,0,-14)});for(const x of[-10,0,10])line(g,[[0,-12],[x,11]],1,'#8a6328')},
  onigiri:g=>{shp(g,'#fffaf0',()=>{g.moveTo(0,-16);g.quadraticCurveTo(6,-16,16,6);g.quadraticCurveTo(18,15,9,15);g.lineTo(-9,15);g.quadraticCurveTo(-18,15,-16,6);g.quadraticCurveTo(-6,-16,0,-16)});shp(g,INK,()=>g.rect(-6,4,12,11))},
  dango:g=>{g.rotate(.5);g.drawImage(SP.dango.c,-9,-20,18,40)},
  coin:g=>g.drawImage(SP.coin.c,-15,-20,30,40)
};
// 進化先のアイコン（0番は元の絵を使う）
const EICN={
  ofuda1:g=>{g.scale(1.15,1.15);g.drawImage(SP.crane.c,-20,-15,40,30)},
  ofuda2:g=>{for(let i=0;i<10;i++){const a=i/10*TAU;line(g,[[Math.cos(a)*9,Math.sin(a)*9],[Math.cos(a)*18,Math.sin(a)*18]],3,'#ffd25e')}g.drawImage(SP.ofuda.c,-9,-16,18,32)},
  onibi1:g=>g.drawImage(SP.dhead.c,-22,-17,44,35),
  onibi2:g=>{for(let i=0;i<4;i++){g.rotate(TAU/4);g.drawImage(SP.fire.c,-1,-19,18,21)}},
  hamaya1:g=>{for(const q of[[-12,-4],[0,4],[12,-6]]){g.save();g.translate(q[0],q[1]);g.rotate(1.8);g.drawImage(SP.arrow.c,-17,-5,34,10);g.restore()}},
  hamaya2:g=>{g.rotate(-.8);g.drawImage(SP.arrow.c,-30,-16,60,32)},
  shio1:g=>{for(let i=0;i<5;i++)ell(g,i%2*2-1,13-i*7,4+i*3.2,2+i*.8,null),line(g,[[-3-i*3,13-i*7],[3+i*3,13-i*7]],2.5,'#fffaf0')},
  shio2:g=>{for(let i=0;i<6;i++){const a=i/6*TAU,c=Math.cos(a),s=Math.sin(a);line(g,[[0,0],[c*17,s*17]],3,'#dff8ff');line(g,[[c*10-s*5,s*10+c*5],[c*14,s*14]],2,'#dff8ff');line(g,[[c*10+s*5,s*10-c*5],[c*14,s*14]],2,'#dff8ff')}},
  taiko1:g=>{line(g,[[-16,-14],[8,8]],4,'#e8d3a0');line(g,[[16,-14],[-8,8]],4,'#e8d3a0');ell(g,0,9,13,8,'#a5452a');ell(g,0,7,9,5,'#f5e3bd')},
  taiko2:g=>{for(const q of[[-12,8],[0,17],[12,10]])poly(g,'#b9a98a',[[q[0]-7,14],[q[0]-1,14-q[1]*1.7],[q[0]+6,14]])},
  kaminari1:g=>{for(const q of[[6,INK],[3,'#8fe0ff']])line(g,[[-16,-12],[-4,-2],[-9,4],[6,0],[2,10],[16,14]],q[0],q[1]);for(const q of[[-16,-12],[6,0],[16,14]])circ(g,q[0],q[1],3.5,'#ffd95a')},
  kaminari2:g=>{g.fillStyle='#ffe27a';g.fillRect(-10,-20,20,32);g.fillStyle='#fffbe8';g.fillRect(-5,-20,10,32);ell(g,0,12,17,6,'#ffe27a');ell(g,0,12,8,3,'#fffbe8',false)},
  koma1:g=>g.drawImage(SP.koma.c,-25,-25,50,50),
  koma2:g=>{for(const q of[[-8,-7,24],[10,-8,16],[-7,11,16],[9,9,20]])g.drawImage(SP.koma.c,q[0]-q[2]/2,q[1]-q[2]/2,q[2],q[2])},
  hanabi1:g=>{for(const q of[[0,-8,'#f0624a'],[-10,8,'#f0c25a'],[10,8,'#7be8cb']])for(let i=0;i<8;i++){const a=i/8*TAU;line(g,[[q[0]+Math.cos(a)*3,q[1]+Math.sin(a)*3],[q[0]+Math.cos(a)*8,q[1]+Math.sin(a)*8]],2,q[2])}},
  hanabi2:g=>g.drawImage(SP.nezu.c,-19,-19,38,38)
};
const ICON={},tile=(k,f,bg,ray)=>ICON[k]=sprite(44,44,g=>{shp(g,bg,()=>g.rect(-20,-20,40,40));if(ray)for(let i=0;i<8;i++){const a=i/8*TAU;poly(g,ray,[[0,0],[Math.cos(a)*19,Math.sin(a)*19],[Math.cos(a+.35)*19,Math.sin(a+.35)*19]],false)}g.beginPath();g.rect(-19,-19,38,38);g.clip();f(g)}).c.toDataURL();
for(const k in ICN)tile(k,ICN[k],'#35585a');
for(const k of['ofuda','onibi','hamaya','shio','taiko','kaminari','koma','hanabi'])[['#a82a1e','#c9662f'],['#27457f','#3d68a8'],['#5d2f6e','#85509a']].forEach((c,i)=>tile(k+i,i?EICN[k+i]:ICN[k],c[0],c[1]));

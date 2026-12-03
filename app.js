'use strict';
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
const $=id=>document.getElementById(id);
let angle=.35,snowMode=0,lightMode=0,feedUntil=0,feeds=0,santaStart=-100,musicOn=false,autoRotate=true,last=0,clock=0,flakes=[],hearts=[],platformAngle=0,musicBusy=false;
let snowElapsed=0,snowPhase='idle';
const lightColors=['#ff526a','#ff983f','#ffe268','#70ee8a','#5ce4e9','#668cff','#c98aff'];
const lightNames=['红','橙','黄','绿','青','蓝','紫'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=17;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
const stars=Array.from({length:45},()=>({x:rand()*480,y:32+rand()*155,s:rand()>.8?2:1,p:rand()*6}));
flakes=Array.from({length:440},()=>({x:rand()*480,y:rand()*380,v:22+rand()*48,s:rand()>.7?2:1,p:rand()*6}));
const blocks=[];
for(let y=0;y<25;y++){const radius=(25-y)*1.3+4;for(let x=-Math.ceil(radius/4);x<=Math.ceil(radius/4);x++)for(let z=-Math.ceil(radius/4);z<=Math.ceil(radius/4);z++){let dx=x*4,dz=z*4;if(dx*dx+dz*dz<radius*radius&&(Math.abs(dx)+Math.abs(dz)>radius*.7||y<2||rand()>.7))blocks.push({x:dx,y:y*4,z:dz,c:rand()>.6?'#397b59':rand()>.5?'#286649':'#20543f',light:rand()>.975,snow:rand()>.965});}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function poly(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill()}
function voxel(x,y,s,c){rect(x,y,s,s,c);rect(x,y,s,1,'#ffffff18');rect(x+s-1,y,1,s,'#00181035')}
function star(x,y,s,c){poly([[x,y-s],[x+2,y-2],[x+s,y-2],[x+4,y+2],[x+5,y+s],[x,y+4],[x-5,y+s],[x-4,y+2],[x-s,y-2],[x-2,y-2]],c)}
function pine(x,y,s){poly([[x,y-48*s],[x-15*s,y-15*s],[x-9*s,y-15*s],[x-22*s,y],[x+22*s,y],[x+9*s,y-15*s],[x+15*s,y-15*s]],'#315566');poly([[x,y-48*s],[x-8*s,y-30*s],[x+8*s,y-30*s]],'#78979c');rect(x-2*s,y,4*s,9*s,'#394d59')}
function present(x,y,c,s=1){rect(x,y,19*s,17*s,c);rect(x-1*s,y-3*s,21*s,5*s,c);rect(x+8*s,y-3*s,4*s,20*s,'#e4c283');rect(x,y+6*s,19*s,3*s,'#e4c283');rect(x+3*s,y-7*s,6*s,4*s,'#dfba78');rect(x+12*s,y-7*s,5*s,4*s,'#dfba78')}
// Draw a soft, classic-shaped Pooh at a small native resolution; scale with crisp pixel edges.
const poohCanvas=document.createElement('canvas');poohCanvas.width=100;poohCanvas.height=126;
const pc=poohCanvas.getContext('2d');
function poohPath(d,fill,stroke='#a36723',line=1.15){const p=new Path2D(d);pc.fillStyle=fill;pc.fill(p);if(stroke){pc.strokeStyle=stroke;pc.lineWidth=line;pc.lineJoin='round';pc.lineCap='round';pc.stroke(p)}}
function poohEllipse(x,y,rx,ry,fill,stroke){pc.beginPath();pc.ellipse(x,y,rx,ry,0,0,Math.PI*2);pc.fillStyle=fill;pc.fill();if(stroke){pc.strokeStyle=stroke;pc.lineWidth=1.1;pc.stroke()}}
function poohLine(d,c='#66421f',w=1.2){pc.strokeStyle=c;pc.lineWidth=w;pc.lineCap='round';pc.stroke(new Path2D(d))}
function bear(t){
 const feeding=t<feedUntil,bob=reduced?0:Math.sin(t*(feeding?7:1.7))*(feeding?1.3:.55);
 pc.clearRect(0,0,100,126);
 // Little seated feet and the soft pear-shaped belly.
 poohPath('M29 70 C18 78 16 96 23 109 C31 121 64 122 77 108 C87 95 76 74 66 69 Z','#efb535');
 poohEllipse(49,95,23,20,'#fac746');
 poohPath('M26 101 C13 98 8 104 10 113 C12 123 29 125 37 116 C42 110 35 104 26 101 Z','#f6c044');
 poohPath('M70 101 C81 97 92 104 90 113 C89 123 71 125 63 116 C59 110 63 105 70 101 Z','#f6c044');
 poohEllipse(21,114,9,5,'#e3a733');poohEllipse(79,114,9,5,'#e3a733');
 // Familiar little red T-shirt, with curved sleeves.
 poohPath('M29 60 C37 55 63 55 70 61 L80 70 L73 83 C59 87 39 87 25 81 L19 72 Z','#c94536','#8e3b29');
 poohPath('M30 63 Q48 70 68 62 L66 79 Q47 84 31 78 Z','#d9503d',null);
 poohLine('M31 81 Q50 87 68 81','#9e3b28');
 // Two distinctly round ears, visible beyond the head and hat.
 poohEllipse(21,29,10,11,'#f6c345','#a36723');poohEllipse(77,28,10,11,'#f6c345','#a36723');
 poohEllipse(21,29,5,6,'#e9ab32');poohEllipse(77,28,5,6,'#e9ab32');
 // Rounded forehead, cheek and projecting muzzle rather than square blocks.
 poohPath('M23 31 C25 17 41 17 50 19 C63 16 76 24 77 37 C80 45 85 49 79 59 C73 70 58 75 43 71 C28 70 19 60 18 49 C17 42 20 36 23 31 Z','#f8c542');
 poohPath('M24 37 C22 48 26 60 35 64 C25 62 20 56 20 47 Z','#efb336',null);
 poohPath('M27 30 C33 23 46 23 54 25 C45 24 35 29 30 37 Z','#ffd661',null);
 poohPath('M45 47 C55 43 67 44 76 48 C85 51 82 61 73 65 C63 70 52 65 47 58 C44 54 43 50 45 47 Z','#ffd25a',null);
 // Brows, tiny black eyes and the characteristic dark oval nose.
 poohLine('M31 37 Q36 33 41 36','#745021',1.7);poohLine('M59 35 Q65 33 69 37','#745021',1.7);
 if(feeding){poohLine('M32 45 Q36 41 40 45','#3c3020',1.8);poohLine('M59 44 Q63 40 66 44','#3c3020',1.8)}
 else{poohEllipse(36,44,1.65,2.3,'#32291f');poohEllipse(63,43,1.65,2.3,'#32291f')}
 poohEllipse(70,51,5.2,3.6,'#32291f');poohEllipse(68.6,49.6,1.1,.6,'#7d6550');
 poohLine('M37 55 C41 65 57 70 67 62','#6d421f',1.4);poohLine('M35 55 Q37 53 40 54','#8e5c27',1);
 poohEllipse(30,54,4,2,'#eead42');
 // Small Santa cap sits above the forehead, leaving both ears visible.
 poohPath('M27 24 C28 15 35 5 48 5 C60 5 64 10 69 14 L63 20 C56 14 52 13 48 14 L43 25 Z','#c64c3d','#963c2c');
 poohPath('M28 23 Q47 18 65 23 L64 29 Q46 25 27 29 Z','#fff0d0','#ddcba0',.8);
 poohEllipse(68,16,6,6,'#fff0d0','#ddcba0');
 // Rounded honey pot and paws wrapped around it.
 const lift=feeding?2:0;pc.save();pc.translate(0,-lift);
 poohPath('M39 87 C34 92 33 105 39 111 C47 115 65 114 71 108 C75 100 70 89 66 86 Z','#ab7138','#80502b');
 poohPath('M39 88 Q53 94 68 87 L68 106 Q54 111 39 106 Z','#c68b45',null);
 poohEllipse(53,87,17,4,'#8d592e','#80502b');poohEllipse(53,86,14,2.5,'#e8b149');
 poohPath('M42 88 L42 95 Q44 100 46 95 L46 90 L57 90 L57 95 Q59 99 61 94 L61 89 Z','#f4c04c',null);
 poohPath('M25 76 C18 78 20 91 29 96 C34 98 42 96 43 91 C43 87 34 86 33 81 Z','#fac746');
 poohPath('M75 77 C84 77 83 89 76 94 C72 98 65 96 65 91 C66 86 73 86 72 82 Z','#fac746');
 poohLine('M26 90 L29 92 M29 88 L32 91','#d6962c',.8);poohLine('M75 89 L72 92','#d6962c',.8);
 poohLine('M45 102 L45 106 M48 101 L48 105 M51 101 L51 105 M54 101 L54 105 M57 101 L57 105 M60 101 L60 104','#8d582d',1);
 pc.restore();
 ellipse(145,283,35,7,'#9db8b8');
 ctx.save();ctx.translate(145,283+bob);if(feeding&&!reduced)ctx.rotate(Math.sin(t*7)*.018);
 ctx.drawImage(poohCanvas,-48,-121,96,121);ctx.restore();
 if(feeding){ctx.globalAlpha=.6+.3*Math.sin(t*8);star(103,219,4,'#f9db86');star(187,236,3,'#f9db86');ctx.globalAlpha=1}
}
function snowman(t){const x=353,y=257;ellipse(x,y+12,18,6,'#aac3c7');rect(x-14,y-5,28,21,'#dee9df');rect(x-18,y,36,11,'#dee9df');rect(x-10,y-24,20,20,'#f1f1df');rect(x-13,y-19,26,10,'#f1f1df');rect(x-12,y-29,24,5,'#263e4c');rect(x-8,y-40,16,12,'#263e4c');rect(x-8,y-31,16,3,'#ad544a');rect(x-6,y-18,2,2,'#243b47');rect(x+4,y-18,2,2,'#243b47');rect(x-1,y-14,10,3,'#d8954d');rect(x-12,y-5,25,5,'#b5574b');rect(x+6,y,5,10,'#b5574b');rect(x,y+3,2,2,'#405762');rect(x,y+10,2,2,'#405762');poly([[x-17,y],[x-29,y-12],[x-26,y-14],[x-15,y-2]],'#87664b');poly([[x+17,y],[x+30,y-12],[x+28,y-14],[x+15,y-2]],'#87664b')}
function santa(t){let a=(t-santaStart)/7;if(a<0||a>1)return;let x=-90+a*660,y=91+Math.sin(a*6)*12;ctx.save();ctx.translate(x,y);rect(0,8,37,10,'#b54c42');rect(6,2,25,9,'#a4473e');rect(0,22,43,3,'#dfb86b');rect(4,17,3,6,'#dfb86b');rect(33,17,3,6,'#dfb86b');rect(14,-9,14,18,'#cf5946');rect(15,-17,12,9,'#f0c89b');rect(15,-10,12,5,'#f1eedc');rect(14,-22,14,5,'#bc4b40');for(let i=0;i<2;i++){let r=58+i*35;rect(r,-4,20,9,'#aa8051');rect(r+15,-14,7,12,'#ba9260');rect(r+17,-20,2,8,'#d3b084');rect(r+21,-21,2,7,'#d3b084');rect(r+2,4,3,10,'#aa8051');rect(r+15,4,3,10,'#aa8051')}rect(100,-10,3,3,'#e77862');ctx.strokeStyle='#d2b67e';ctx.beginPath();ctx.moveTo(35,10);ctx.lineTo(115,-2);ctx.stroke();for(let i=0;i<7;i++)rect(-i*12,27+Math.sin(t*4+i)*6,2,2,'#e6c380');ctx.restore()}
function drawTreeLights(t){
 if(!lightMode)return;
 // Each press adds a new color to the same bright spiral garland.
 const points=[];
 for(let i=0;i<70;i++){
   const h=5+i/69*96,r=(102-h)*.35+4,phase=i*.43+angle+platformAngle;
   points.push({x:257+Math.sin(phase)*r*1.18,y:247-h+Math.cos(phase)*r*.37,front:Math.cos(phase)>-.25,color:i%7});
 }
 ctx.strokeStyle='#b6c7a56b';ctx.lineWidth=.7;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(a.front&&b.front){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
 for(let i=0;i<points.length;i++){
   const p=points[i];if(!p.front||p.color>=lightMode)continue;
   const c=lightColors[p.color],pulse=reduced?1:.88+Math.sin(t*1.6+i*.4)*.12;
   ctx.save();ctx.globalCompositeOperation='screen';
   const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,13);
   glow.addColorStop(0,c+'bb');glow.addColorStop(.35,c+'66');glow.addColorStop(1,c+'00');
   ctx.fillStyle=glow;ctx.globalAlpha=pulse;ctx.fillRect(p.x-13,p.y-13,26,26);ctx.restore();
   ctx.globalAlpha=pulse;rect(p.x-2,p.y-2,5,5,c);rect(p.x-1,p.y-1,2,2,'#fff5db');ctx.globalAlpha=1;
 }
 // Colored pools on the snow make every additional color visible on small screens.
 for(let c=0;c<lightMode;c++){ctx.globalAlpha=.08;ellipse(226+c*10,268,15,7,lightColors[c]);}ctx.globalAlpha=1;
}
function drawSnow(t,dt){
 if(snowPhase==='idle')return;
 snowElapsed+=dt;
 let intensity=Math.min(1,snowElapsed/8.5),fade=1;
 if(snowPhase==='falling'){
   $('snowState').textContent=intensity<.3?'雪越来越大了……':intensity<.68?'暴雪来啦！再点加雪':'快看不见维尼啦！';
   if(snowElapsed>=8.5){
     snowPhase='shout';snowElapsed=0;
     $('snowSpeech').hidden=false;$('bubble').classList.add('snow-alarm');
     say('不要再下啦！');$('snowState').textContent='维尼喊停啦！';
   }
 }else if(snowPhase==='shout'){
   intensity=1;
   if(snowElapsed>=2.2){snowPhase='clearing';snowElapsed=0;}
 }else if(snowPhase==='clearing'){
   intensity=1;fade=Math.max(0,1-snowElapsed/1.2);
   if(snowElapsed>=1.2){
     snowPhase='idle';snowMode=0;snowElapsed=0;
     $('snowSpeech').hidden=true;$('bubble').classList.remove('snow-alarm');
     $('snow').setAttribute('aria-pressed','false');$('snowState').textContent='雪停啦 · 再点重新下';
     say('呼——终于停啦！还是吃蜂蜜比较好。');return;
   }
 }
 const n=Math.floor((40+intensity*400)*fade),scale=1+intensity*9;
 for(let i=0;i<n;i++){
   const f=flakes[i];if(!reduced){f.y+=dt*f.v*(1+intensity*3);f.x+=dt*(Math.sin(t*.7+f.p)*12+intensity*65);}
   if(f.y>390){f.y=-20;f.x=rand()*480}if(f.x>490)f.x=-15;
   const size=Math.max(1,Math.round(f.s*scale));ctx.globalAlpha=(.55+intensity*.4)*fade;
   rect(f.x,f.y,size,size,'#f2f6ef');
   if(size>=6){rect(f.x-size*.4,f.y+size*.35,size*1.8,Math.max(2,Math.floor(size*.3)),'#fffef8');rect(f.x+size*.35,f.y-size*.4,Math.max(2,Math.floor(size*.3)),size*1.8,'#fffef8')}
 }
 // A dense whiteout at the peak, followed by a smooth return to a snow-free scene.
 ctx.globalAlpha=Math.pow(intensity,2.7)*.98*fade;rect(0,0,480,380,'#edf4ef');ctx.globalAlpha=1;
}
function groundPoint(x,y){
 const dx=x-240,dz=(y-264)/.36,c=Math.cos(platformAngle),n=Math.sin(platformAngle);
 return {x:240+dx*c-dz*n,y:264+(dx*n+dz*c)*.36,z:dx*n+dz*c};
}
function atGround(x,y,draw){const p=groundPoint(x,y);ctx.save();ctx.translate(p.x-x,p.y-y);draw();ctx.restore();}
function drawIsland(){
 const outline=[[64,262],[143,230],[306,228],[408,261],[377,278],[275,303],[138,294],[64,272]];
 const points=outline.map(([x,y])=>groundPoint(x,y));
 const bottom=points.map(p=>[p.x,p.y+13]);poly(bottom,'#476574');
 const sides=points.map((p,i)=>({a:p,b:points[(i+1)%points.length]})).sort((a,b)=>(a.a.z+a.b.z)-(b.a.z+b.b.z));
 for(const {a,b} of sides){poly([[a.x,a.y],[b.x,b.y],[b.x,b.y+13],[a.x,a.y+13]],(a.z+b.z)>0?'#91b1b9':'#5c7b8b')}
 poly(points.map(p=>[p.x,p.y]),'#dde9e1');
 poly([[84,260],[161,237],[298,236],[382,260],[369,269],[275,291],[143,284]].map(([x,y])=>{const p=groundPoint(x,y);return[p.x,p.y]}),'#eef1e5');
 for(const [x,y]of [[99,286],[319,284],[156,290]]){const p=groundPoint(x,y);rect(p.x,p.y,8,2,'#c3d6d2')}
}
function drawLantern(){
// Cabin lantern.
rect(81,223,4,43,'#4b5c5d');rect(75,217,16,15,'#6b6750');rect(78,219,10,10,'#f2cb72');rect(74,216,18,3,'#3b525b');ctx.globalAlpha=.12;ellipse(83,226,24,25,'#f3cd71');ctx.globalAlpha=1;
}
function drawTree(t){
// Rotating voxel tree, sorted in depth.
ellipse(257,264,50,13,'#a4bec0');rect(250,241,12,23,'#886347');let ca=Math.cos(angle+platformAngle),sa=Math.sin(angle+platformAngle);let projected=blocks.map(b=>({...b,xx:b.x*ca-b.z*sa,zz:b.x*sa+b.z*ca}));projected.sort((a,b)=>a.zz-b.zz||a.y-b.y);for(const b of projected){let x=255+b.xx*1.18,y=246-b.y+b.zz*.37;voxel(x,y,5,b.snow?'#e1e8d8':b.c);}
drawTreeLights(t);
ctx.globalAlpha=.12+Math.sin(t)*.03;ellipse(255,131,20,20,'#ffd27c');ctx.globalAlpha=1;star(255,131,11,'#f8d58b');rect(253,125,3,8,'#ffe9b7');
}
function drawIslandObjects(t){
 const objects=[
  {x:83,y:266,draw:drawLantern},
  {x:257,y:264,draw:()=>drawTree(t)},
  {x:145,y:283,draw:()=>bear(t)},
  {x:353,y:269,draw:()=>snowman(t)},
  {x:302,y:280,draw:()=>present(292,262,'#b4544c',1.1)},
  {x:325,y:286,draw:()=>present(318,273,'#557a73',.75)},
  {x:221,y:280,draw:()=>present(214,268,'#c39a53',.7)}
 ];
 objects.sort((a,b)=>groundPoint(a.x,a.y).z-groundPoint(b.x,b.y).z);
 for(const o of objects)atGround(o.x,o.y,o.draw);
}
function render(ms){let t=ms/1000,dt=Math.min((ms-last)/1000,.05);last=ms;clock=t;ctx.clearRect(0,0,480,380);stars.forEach(s=>{ctx.globalAlpha=.4+Math.sin(t*.7+s.p)*.2;rect(s.x,s.y,s.s,s.s,'#dbe1ce')});ctx.globalAlpha=1;
// Moon and far-away quiet forest.
rect(384,45,17,24,'#e5d8ad');rect(379,50,27,14,'#e5d8ad');rect(378,44,17,18,'#1a3041');pine(35,227,1.5);pine(82,233,.9);pine(423,235,1.4);pine(459,249,.9);pine(392,220,.65);
if(autoRotate&&!reduced)angle+=dt*.1;
if(musicOn&&!document.hidden)platformAngle+=dt*(reduced?.12:.42);
drawIsland();drawIslandObjects(t);santa(t);
drawSnow(t,dt);
hearts=hearts.filter(h=>t-h.t<2.2);hearts.forEach(h=>{let a=t-h.t;ctx.globalAlpha=1-a/2.2;const bp=groundPoint(145,283);let x=h.x+Math.sin(a*3)*4+bp.x-145,y=h.y-a*25+bp.y-283;rect(x,y,3,3,'#ed9b8c');rect(x+5,y,3,3,'#ed9b8c');rect(x-1,y+3,10,3,'#ed9b8c');rect(x+1,y+6,6,3,'#ed9b8c');rect(x+3,y+9,2,2,'#ed9b8c')});ctx.globalAlpha=1;requestAnimationFrame(render)}
requestAnimationFrame(render);
let bubbleTimer;function say(text){if(snowPhase==='shout'&&text!=='不要再下啦！')return;$('bubble').textContent=text;clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>{$('bubble').textContent='轻轻点一点，快乐就会多一点。'},6500)}
$('snow').onclick=()=>{
 if(snowPhase==='shout'||snowPhase==='clearing')return;
 if(snowPhase==='falling'){
   snowElapsed=Math.min(8,snowElapsed+1.6);say('你又加了一把雪！维尼快变成雪熊啦。');
 }else{
   snowMode=1;snowPhase='falling';snowElapsed=0;
   $('snow').setAttribute('aria-pressed','true');say('下雪啦……咦，怎么越下越大？');
 }
 $('snowState').textContent='越下越大 · 再点加雪';
};
$('lights').onclick=()=>{
 lightMode=(lightMode+1)%8;
 if(lightMode===0){
   $('lightState').textContent='已亮 0/7 色 · 再点重新亮';
   $('lights').style.borderColor='';$('lights').style.boxShadow='';
   say('咦，停电了！');return;
 }
 $('lightState').textContent=lightMode===7?'七彩全亮啦！':'已亮 '+lightMode+'/7 色 · 新增'+lightNames[lightMode-1]+'色';
 $('lights').style.borderColor=lightColors[lightMode-1];
 $('lights').style.boxShadow='inset 0 0 20px '+lightColors[lightMode-1]+'22';
 say(lightMode===7?'红橙黄绿青蓝紫，所有颜色都为你亮起来！':'叮！再加一盏'+lightNames[lightMode-1]+'色的快乐。');
};
$('santa').onclick=()=>{if(clock-santaStart<7){say('圣诞老人正在送来快乐，抬头看看！');return}santaStart=clock;say('叮叮当！你的圣诞快乐正在派送中。')};
function feed(){feeds++;feedUntil=clock+3;for(let i=0;i<5;i++)hearts.push({x:120+i*10,y:174+rand()*10,t:clock+i*.12});$('honeyState').textContent='已经吃了 '+feeds+' 勺蜂蜜';say(['嗯——这一口，是圣诞味的！','蜂蜜甜，所以要开心捏！','圣诞快乐！','哎呀不要吃了，再吃长胖了！'][((feeds-1)%4)])}
$('honey').onclick=feed;
const dialog=$('present');let focusBefore;function openGift(){if(dialog.open)return;focusBefore=document.activeElement;dialog.showModal();$('gift').querySelector('.notification')?.remove();say('南瓜圆圆的礼物')}
function closeGift(){dialog.close();focusBefore?.focus()};$('gift').onclick=openGift;$('closeGift').onclick=closeGift;$('backWorld').onclick=closeGift;dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeGift()}});
let pointer=null;canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};});canvas.addEventListener('pointermove',e=>{if(!pointer)return;const dx=e.clientX-pointer.x;if(Math.abs(e.clientX-pointer.startX)>7)pointer.moved=true;if(pointer.moved){platformAngle+=dx*.012;autoRotate=false}pointer.x=e.clientX;});canvas.addEventListener('pointercancel',()=>pointer=null);window.addEventListener('pointerup',e=>{if(!pointer)return;const p=pointer;pointer=null;if(p.moved)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*480,y=(e.clientY-r.top)/r.height*380;if(x<0||x>480||y<0||y>380)return;const targets=[
 {p:groundPoint(145,283),w:96,h:124,act:feed},
 {p:groundPoint(302,280),w:33,h:29,act:openGift},
 {p:groundPoint(325,286),w:26,h:25,act:openGift},
 {p:groundPoint(353,269),w:58,h:54,act:()=>say('雪人：今天也要开开心心，耶！')},
 {p:groundPoint(257,264),w:26,h:140,act:()=>say('圣诞快乐呀！！这颗星星为你亮着。')}
 ].sort((a,b)=>b.p.z-a.p.z);
 for(const target of targets){const p=target.p;if(x>p.x-target.w/2&&x<p.x+target.w/2&&y>p.y-target.h&&y<p.y+4){target.act();break}}
});
const christmasMusic=new Audio('assets/jingle-bells-kevin-macleod.mp3');
christmasMusic.loop=true;christmasMusic.preload='none';christmasMusic.volume=.55;
function musicUI(){
 $('music').setAttribute('aria-pressed',String(musicOn));
 $('music').classList.toggle('playing',musicOn);
 $('musicState').textContent=musicOn?'叮叮当播放中 · 小岛转起来':'点一下，音乐和小岛一起转';
}
christmasMusic.addEventListener('pause',()=>{musicOn=false;musicUI()});
christmasMusic.addEventListener('playing',()=>{musicOn=true;musicUI()});
christmasMusic.addEventListener('error',()=>{musicOn=false;musicBusy=false;musicUI();say('唱片暂时没加载好，再点一次试试看。')});
$('music').onclick=async()=>{
 if(musicBusy)return;
 if(musicOn){christmasMusic.pause();return;}
 musicBusy=true;$('musicState').textContent='正在放上唱片……';
 try{await christmasMusic.play();musicOn=true;musicUI();say('叮叮当～让整个小岛陪你一起转！')}
 catch{musicOn=false;musicUI();say('唱片暂时没加载好，再点一次试试看。')}
 finally{musicBusy=false;}
};
let resumeMusic=false;
document.addEventListener('visibilitychange',async()=>{
 if(document.hidden){resumeMusic=musicOn;if(musicOn)christmasMusic.pause();}
 else if(resumeMusic){resumeMusic=false;try{await christmasMusic.play()}catch{musicOn=false;musicUI()}}
});

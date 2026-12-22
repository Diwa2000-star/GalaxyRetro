'use strict';
for(const ev of ['gesturestart','gesturechange','gestureend','touchmove']) document.addEventListener(ev,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault());
const canvas=document.getElementById('game'),g=canvas.getContext('2d'),restart=document.getElementById('restart');
let W=1,H=1,dpr=1;
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio||1,3);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0)}
addEventListener('resize',resize);resize();
const bg=new Image();bg.src='space.png';
const sprites=[0,1,2,3].map(i=>{const im=new Image();im.src='enemy'+i+'.png';return im});
const keys={left:false,right:false,fire:false};
for(const key of Object.keys(keys)){
 const b=document.getElementById(key);
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;try{b.setPointerCapture(e.pointerId)}catch(_){}});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys[key]=false);
}
addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
let player,enemies,shots,bombs,particles,pickups,boss,score,lives,wave,dir,over,clock,lastFire,lastBomb,lastDive,powerUntil,nextPower,shieldUntil,invincibleUntil,notice,noticeUntil,high=0;
try{high=Number(localStorage.getItem('galaxyRetroHigh')||0)||0}catch(_){}
function reset(){player={x:W/2,y:H*.77};enemies=[];shots=[];bombs=[];particles=[];pickups=[];boss=null;score=0;lives=3;wave=0;dir=1;over=false;clock=0;lastFire=0;lastBomb=0;lastDive=0;powerUntil=0;nextPower=2000;shieldUntil=0;invincibleUntil=0;notice='';noticeUntil=0;restart.style.display='none';spawn()}
function message(s,seconds=1.5){notice=s;noticeUntil=clock+seconds}
function spawn(){wave++;dir=1;enemies=[];boss=null;shots=[];bombs=[];
 if(wave%5===0){boss={x:W/2,y:Math.max(95,H*.24),hp:18+wave*2,maxHp:18+wave*2,phase:0};message('BOSS-WELLE '+wave,2);return}
 const cols=Math.min(10,Math.max(6,Math.floor((W-45)/42))),rows=Math.min(4,2+Math.floor((wave+1)/2)),dx=Math.min(49,(W-55)/cols),dy=Math.min(34,Math.max(25,H*.075));
 for(let r=0;r<rows;r++)for(let j=0;j<cols;j++)enemies.push({x:W/2+(j-(cols-1)/2)*dx,y:H*.18+r*dy,baseX:W/2+(j-(cols-1)/2)*dx,baseY:H*.18+r*dy,r,kind:(wave-1)%4,hp:wave>=4&&r===rows-1?2:1,dive:false,t:0,originX:0,originY:0});
 message('WELLE '+wave);
}
function burst(x,y,color){for(let i=0;i<12;i++)particles.push({x,y,vx:(Math.random()-.5)*220,vy:(Math.random()-.5)*220,t:.55,color})}
function addScore(n){score+=n;if(score>high){high=score;try{localStorage.setItem('galaxyRetroHigh',String(high))}catch(_){}}
 if(score>=nextPower){while(score>=nextPower)nextPower+=2000;powerUntil=clock+5;message('SUPERWAFFE! 5 SEKUNDEN',2)}
}
function hit(){if(clock<invincibleUntil||over)return;if(clock<shieldUntil){shieldUntil=0;invincibleUntil=clock+.8;burst(player.x,player.y,'#80ffb0');message('SCHILD HAT DICH GERETTET!',1);return}
 lives--;invincibleUntil=clock+1.8;burst(player.x,player.y,'#51eaff');bombs=[];if(lives<=0){over=true;restart.style.display='block'}}
function dropShield(x,y){pickups.push({x,y,vy:85})}
function defeatEnemy(a,index){burst(a.x,a.y,['#ff78df','#77e6ff','#ffc76b','#9dff78'][a.kind]);enemies.splice(index,1);addScore(100);if(Math.random()<.065)dropShield(a.x,a.y)}
function shootEnemy(x,y,aim=false){let vx=aim?(player.x-x)*.23:0;bombs.push({x,y,vx})}
function update(dt){if(over)return;clock+=dt;player.y=H*.77;player.x=Math.max(24,Math.min(W-24,player.x+((+keys.right)-(+keys.left))*Math.max(280,W*.48)*dt));
 const power=clock<powerUntil;
 if(keys.fire&&clock-lastFire>(power?.13:.20)){shots.push({x:player.x,y:player.y-24,power,width:power?Math.min(150,W*.2):5});lastFire=clock}
 if(boss){boss.phase+=dt;boss.x=W/2+Math.sin(boss.phase*.9)*Math.min(W*.3,210);boss.y=Math.max(95,H*.23)+Math.sin(boss.phase*1.5)*13;
  if(clock-lastBomb>.48){shootEnemy(boss.x-45,boss.y+24,true);shootEnemy(boss.x+45,boss.y+24,true);lastBomb=clock}
 }else{
  let step=dir*(26+wave*11)*dt;
  if(enemies.some(a=>!a.dive&&(a.baseX+step<19||a.baseX+step>W-19))){dir=-dir;enemies.forEach(a=>{a.baseY+=Math.max(9,H*.023)})}else enemies.forEach(a=>{a.baseX+=step});
  for(const a of enemies){if(a.dive){a.t+=dt;let progress=a.t/2.3;a.x=a.originX+Math.sin(progress*Math.PI*2)*Math.min(115,W*.18)+(player.x-a.originX)*Math.min(progress,1)*.45;a.y=a.originY+progress*H*.88;
    if(progress>=1.15){a.dive=false;a.x=a.baseX;a.y=a.baseY}
   }else{a.x=a.baseX;a.y=a.baseY}}
  if(wave>=2&&clock-lastDive>Math.max(1.6,4-wave*.18)){const candidates=enemies.filter(a=>!a.dive);if(candidates.length){const a=candidates[Math.floor(Math.random()*candidates.length)];a.dive=true;a.t=0;a.originX=a.x;a.originY=a.y;lastDive=clock}}
  if(enemies.length&&clock-lastBomb>Math.max(.35,1.3-wave*.07)){let a=enemies[Math.floor(Math.random()*enemies.length)];shootEnemy(a.x,a.y,wave>=3);lastBomb=clock}
 }
 shots.forEach(s=>s.y-=560*dt);bombs.forEach(b=>{b.x+=b.vx*dt;b.y+=(260+wave*12)*dt});pickups.forEach(p=>p.y+=p.vy*dt);
 for(let i=shots.length-1;i>=0;i--){let s=shots[i],hitAny=false;
  if(boss&&Math.abs(boss.x-s.x)<(s.width/2+63)&&Math.abs(boss.y-s.y)<(s.power?54:31)){
   boss.hp-=s.power?2:1;hitAny=true;burst(s.x,s.y,'#ffc24c');if(boss.hp<=0){burst(boss.x,boss.y,'#ffd064');addScore(1000);dropShield(boss.x,boss.y);boss=null;message('BOSS BESIEGT! +1000',2)}
  }
  for(let j=enemies.length-1;j>=0;j--){const a=enemies[j];if(Math.abs(a.x-s.x)<s.width/2+15&&Math.abs(a.y-s.y)<(s.power?43:15)){a.hp--;hitAny=true;if(a.hp<=0)defeatEnemy(a,j);if(!s.power)break}}
  if(hitAny||s.y<0)shots.splice(i,1);
 }
 for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];if(Math.abs(b.x-player.x)<22&&Math.abs(b.y-player.y)<17){bombs.splice(i,1);hit()}else if(b.y>H+20)bombs.splice(i,1)}
 for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];if(Math.abs(p.x-player.x)<27&&Math.abs(p.y-player.y)<26){shieldUntil=clock+9;message('SCHUTZSCHILD: 9 SEKUNDEN',1.6);pickups.splice(i,1)}else if(p.y>H)pickups.splice(i,1)}
 if(enemies.some(a=>Math.abs(a.x-player.x)<23&&Math.abs(a.y-player.y)<22)){hit()}
 if(enemies.some(a=>!a.dive&&a.y>player.y-28)){hit();enemies=[]}
 if(!boss&&!enemies.length&&!over)spawn();
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt});particles=particles.filter(p=>p.t>0);
}
function roundedPath(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
function glossyShip(x,y,kind,scale=1){g.save();g.translate(x,y);g.scale(scale,scale);
 const colors=[['#ffb9e8','#bf279f','#470b5b'],['#b3f8ff','#2195d3','#092c73'],['#ffe1a1','#f38b27','#733014'],['#d7ffae','#64c43d','#215e2b']][kind];
 g.shadowColor=colors[1];g.shadowBlur=12;g.beginPath();
 if(kind===0){g.moveTo(0,-14);g.bezierCurveTo(18,-12,23,-2,18,9);g.lineTo(7,5);g.lineTo(0,13);g.lineTo(-7,5);g.lineTo(-18,9);g.bezierCurveTo(-23,-2,-18,-12,0,-14)}
 else if(kind===1){g.ellipse(0,0,19,11,0,0,Math.PI*2)}
 else if(kind===2){g.moveTo(0,-16);g.lineTo(18,4);g.lineTo(9,13);g.lineTo(0,8);g.lineTo(-9,13);g.lineTo(-18,4)}
 else{for(let i=0;i<8;i++){const t=i*Math.PI/4;g.lineTo(Math.cos(t)*18,Math.sin(t)*13)}g.closePath()}
 g.closePath();const grad=g.createLinearGradient(-12,-14,15,14);grad.addColorStop(0,colors[0]);grad.addColorStop(.4,colors[1]);grad.addColorStop(1,colors[2]);g.fillStyle=grad;g.fill();g.lineWidth=1.2;g.strokeStyle='#d9f9ff99';g.stroke();g.shadowBlur=0;
 const dome=g.createRadialGradient(-5,-7,1,0,0,13);dome.addColorStop(0,'#ffffff');dome.addColorStop(.2,'#d9faff');dome.addColorStop(.55,colors[1]);dome.addColorStop(1,colors[2]);g.fillStyle=dome;g.beginPath();g.ellipse(0,-2,8,7,0,0,Math.PI*2);g.fill();g.fillStyle='#071025';g.fillRect(-9,4,5,3);g.fillRect(4,4,5,3);g.restore()}
function drawBoss(b){g.save();g.translate(b.x,b.y);g.shadowColor='#ff7c2d';g.shadowBlur=25;g.beginPath();g.moveTo(-76,-13);g.lineTo(-48,-35);g.lineTo(-25,-23);g.lineTo(0,-43);g.lineTo(25,-23);g.lineTo(48,-35);g.lineTo(76,-13);g.lineTo(53,29);g.lineTo(18,20);g.lineTo(0,37);g.lineTo(-18,20);g.lineTo(-53,29);g.closePath();let gr=g.createLinearGradient(-35,-38,35,36);gr.addColorStop(0,'#ffdfac');gr.addColorStop(.38,'#f26a38');gr.addColorStop(1,'#4a155c');g.fillStyle=gr;g.fill();g.strokeStyle='#ffb86b';g.lineWidth=2;g.stroke();g.shadowBlur=0;let dome=g.createRadialGradient(-10,-15,1,0,-5,35);dome.addColorStop(0,'#fff');dome.addColorStop(.35,'#f8a2e7');dome.addColorStop(1,'#511e80');g.fillStyle=dome;g.beginPath();g.ellipse(0,-4,25,18,0,0,Math.PI*2);g.fill();g.restore();g.fillStyle='#421529';g.fillRect(b.x-70,b.y-55,140,7);g.fillStyle='#ffbe5a';g.fillRect(b.x-70,b.y-55,140*Math.max(0,b.hp/b.maxHp),7)}
function draw(){if(bg.complete&&bg.naturalWidth)g.drawImage(bg,0,0,W,H);else{g.fillStyle='#080d21';g.fillRect(0,0,W,H)}
 for(let i=0;i<55;i++){g.fillStyle='#ffffff66';g.fillRect((i*173+23)%W,(i*97+clock*11)%H,1.5,1.5)}
 g.textAlign='left';g.fillStyle='#f1f6ff';g.font='bold 14px system-ui';g.fillText(`PUNKTE ${score}   LEBEN ${lives}   WELLE ${wave}   REKORD ${high}`,14,23);
 if(clock<powerUntil){g.fillStyle='#ffd04b';g.fillText('SUPERWAFFE '+Math.max(0,powerUntil-clock).toFixed(1)+'s',14,44)}else{g.fillStyle='#87cde0';g.fillText('SUPERWAFFE BEI '+nextPower+' PUNKTEN',14,44)}
 if(clock<shieldUntil){g.fillStyle='#93ffb1';g.fillText('SCHILD '+Math.ceil(shieldUntil-clock)+'s',Math.max(14,W-135),44)}
 if(clock<noticeUntil){g.fillStyle='#ffe17b';g.textAlign='center';g.font='bold 20px system-ui';g.fillText(notice,W/2,H*.58)}
 if(!over&&(clock>=invincibleUntil||Math.floor(clock*10)%2===0)){g.save();g.translate(player.x,player.y);g.shadowColor='#2de8ff';g.shadowBlur=16;g.beginPath();g.moveTo(0,-23);g.lineTo(23,17);g.lineTo(0,8);g.lineTo(-23,17);g.closePath();let gr=g.createLinearGradient(-20,-20,20,20);gr.addColorStop(0,'#f1ffff');gr.addColorStop(.45,'#28eaff');gr.addColorStop(1,'#1267bd');g.fillStyle=gr;g.fill();g.restore();if(clock<shieldUntil){g.strokeStyle='#79ffb0';g.lineWidth=3;g.shadowColor='#79ffb0';g.shadowBlur=12;g.beginPath();g.arc(player.x,player.y,31,0,Math.PI*2);g.stroke();g.shadowBlur=0}}
 for(const a of enemies){const sprite=sprites[a.kind];if(sprite.complete&&sprite.naturalWidth){g.save();g.translate(a.x,a.y);if(a.dive){g.rotate(Math.sin(a.t*5)*.3);g.scale(1.18,1.18)}g.shadowColor=['#ff55cd','#57dfff','#ff9c33','#7fff6b'][a.kind];g.shadowBlur=9;g.drawImage(sprite,-22,-22,44,44);g.restore()}else glossyShip(a.x,a.y,a.kind);if(a.hp>1){g.fillStyle='white';g.fillRect(a.x-4,a.y-20,8,2)}}if(boss)drawBoss(boss);
 for(const s of shots){g.fillStyle=s.power?'#ffdd4e':'#ffff91';g.shadowColor=g.fillStyle;g.shadowBlur=s.power?18:5;g.fillRect(s.x-s.width/2,s.y-(s.power?38:12),s.width,s.power?76:20)}g.shadowBlur=0;
 g.fillStyle='#ff5555';for(const b of bombs)g.fillRect(b.x-3,b.y-5,6,13);
 for(const p of pickups){g.save();g.translate(p.x,p.y);g.shadowColor='#78ffac';g.shadowBlur=15;g.fillStyle='#5df29a';g.beginPath();g.arc(0,0,13,0,Math.PI*2);g.fill();g.fillStyle='#0d4931';g.fillRect(-3,-9,6,18);g.fillRect(-9,-3,18,6);g.restore()}
 for(const p of particles){g.globalAlpha=Math.max(0,p.t*2);g.fillStyle=p.color;g.fillRect(p.x,p.y,4,4)}g.globalAlpha=1;
 if(over){g.fillStyle='white';g.textAlign='center';g.font='bold 32px system-ui';g.fillText('GAME OVER',W/2,H/2-48)}
}
let last=0;function frame(t){const dt=Math.min((t-last)/1000||0,.05);last=t;if(W>H)update(dt);draw();requestAnimationFrame(frame)}restart.addEventListener('click',reset);reset();requestAnimationFrame(frame);

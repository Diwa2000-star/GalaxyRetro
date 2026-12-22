/* Galaxy Retro V9 - narrower plasma lance, visible nose-mounted emitter.
   Load after game.js. Keeps all previous game mechanics. */
(function(){
  if(typeof draw!=='function'||typeof g==='undefined')return;
  const oldDraw=draw;
  let lastMuzzle=0;
  draw=function(){
    // Hide V8's broad plasma polygon while drawing the rest of the game.
    const active=[];
    if(typeof bullets!=='undefined')for(const b of bullets)if(b.power){active.push(b);b.power=false}
    try{oldDraw()}finally{for(const b of active)b.power=true}
    // Render narrow, luminous plasma projectiles from the same shot positions.
    for(const b of active){
      const cx=b.x,yy=b.y-38,width=20;
      g.save();g.shadowColor='#2df4ff';g.shadowBlur=17;
      const grad=g.createLinearGradient(cx-width/2,0,cx+width/2,0);
      grad.addColorStop(0,'rgba(29,150,255,0)');grad.addColorStop(.24,'rgba(44,215,255,.75)');grad.addColorStop(.5,'#ffffff');grad.addColorStop(.76,'rgba(114,98,255,.8)');grad.addColorStop(1,'rgba(29,150,255,0)');
      g.fillStyle=grad;g.beginPath();g.moveTo(cx,yy-10);g.lineTo(cx+8,yy+8);g.lineTo(cx+10,yy+72);g.lineTo(cx-10,yy+72);g.lineTo(cx-8,yy+8);g.closePath();g.fill();
      g.strokeStyle='#c8ffff';g.lineWidth=1.5;g.beginPath();g.moveTo(cx,yy+3);g.lineTo(cx,yy+65);g.stroke();g.restore();
    }
    // Barrel is visually anchored to the nose of the player's ship.
    if(typeof player!=='undefined'&&typeof time!=='undefined'&&typeof powerUntil!=='undefined'&&time<powerUntil&&typeof over!=='undefined'&&!over){
      const x=player.x,y=player.y-29;
      g.save();g.translate(x,y);
      g.shadowColor='#25dfff';g.shadowBlur=13;
      const metal=g.createLinearGradient(-10,0,10,0);
      metal.addColorStop(0,'#26365b');metal.addColorStop(.4,'#d2efff');metal.addColorStop(.6,'#9bbbd8');metal.addColorStop(1,'#26365b');
      g.fillStyle=metal;
      g.beginPath();g.moveTo(-9,11);g.lineTo(-7,-8);g.lineTo(-4,-16);g.lineTo(4,-16);g.lineTo(7,-8);g.lineTo(9,11);g.closePath();g.fill();
      g.strokeStyle='#7defff';g.lineWidth=1;g.stroke();
      const pulse=.75+.25*Math.sin(time*38);
      g.fillStyle=`rgba(180,250,255,${pulse})`;
      g.beginPath();g.ellipse(0,-17,5,4,0,0,Math.PI*2);g.fill();
      // Tiny focused muzzle flash whenever FIRE is held.
      if(typeof keys!=='undefined'&&keys.fire){
        g.fillStyle='#f2ffff';g.beginPath();g.moveTo(0,-28);g.lineTo(5,-17);g.lineTo(0,-13);g.lineTo(-5,-17);g.closePath();g.fill();
      }
      g.restore();
    }
  };
  // Make collision area narrower too, while retaining multi-row piercing.
  const narrow=()=>{try{if(typeof bullets!=='undefined'&&typeof powerUntil!=='undefined'&&time<powerUntil){for(const b of bullets)if(b.power&&b.w>35)b.w=38}}catch(_){}};
  const originalUpdate=update;
  update=function(dt){originalUpdate(dt);narrow()};
})();

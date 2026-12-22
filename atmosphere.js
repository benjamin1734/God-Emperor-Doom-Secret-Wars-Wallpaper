'use strict';
/*
 * v1.8: no canvas, WebGL, requestAnimationFrame loop, or full-screen effect
 * texture. Small independent particles use native transform/opacity animation.
 * Cloth is an opaque, pre-rendered single-source remap with fixed step edges.
 */
window.DoomAtmosphere=(()=>{
 const W=1280,H=800,frame=document.getElementById('scene-frame'),dust=document.getElementById('dust'),cloth=document.getElementById('cloth');
 const eyes=[...document.querySelectorAll('.eye')];
 const s={effects:65,fps:30,cape:true,eyes:true,speed:100,capeStrength:75,eyeStrength:85};
 const MAX_PARTICLES=24,levels=[25,50,75,100];
 let active=true,particles=[],eyeAnims=[],videoLevel=0,videoGeneration=0,videoReady=false,videoFailed=false,videoPhase=0;
 // Repeatable positions so intensity adjustment never scatters all existing particles.
 function rand(i,k){const x=Math.sin(i*127.1+k*311.7+74.7)*43758.5453;return x-Math.floor(x);}
 const seeds=Array.from({length:MAX_PARTICLES},(_,i)=>({
  x:5+rand(i,1)*90,y:16+rand(i,2)*83,
  size:i%5===0?7+rand(i,3)*5:3.1+rand(i,3)*4.4,
  dx:-40+rand(i,4)*94,dy:-(70+rand(i,5)*126),
  duration:10000+rand(i,6)*12500,phase:rand(i,7),
  kind:i%5===0?'spark':i%3===0?'ash':'gold'
 }));
 function fpsEasing(duration){const rate=Math.max(.25,s.speed/100);return s.fps>0?'steps('+Math.max(1,Math.round(duration*s.fps/(1000*rate)))+', end)':'linear';}
 function tune(a,duration){if(!a)return;a.effect.updateTiming({easing:fpsEasing(duration)});if(typeof a.updatePlaybackRate==='function')a.updatePlaybackRate(s.speed/100);else a.playbackRate=s.speed/100;if(active)a.play();else a.pause();}
 function frames(seed,strength){
  const a=(.23+.72*Math.sqrt(strength/100))*(seed.kind==='spark'?.95:.74);
  // No filters, no animated shadow, only composited translation and opacity.
  const at=(f,opacity)=>({offset:f,opacity,transform:'translate3d('+Math.round(seed.dx*f)+'px,'+Math.round(seed.dy*f)+'px,0)'});
  return [at(0,0),at(.16,a*.62),at(.36,a),at(.57,a*.76),at(.78,a*.9),at(1,0)];
 }
 function addParticle(i){
  const seed=seeds[i],node=document.createElement('i');node.className='particle '+seed.kind;node.setAttribute('aria-hidden','true');
  node.style.left=seed.x+'%';node.style.top=seed.y+'%';
  node.style.width='clamp(2px, '+(seed.size*.125)+'vh, '+(seed.size*2.1)+'px)';node.style.height=node.style.width;
  dust.append(node);
  const anim=node.animate(frames(seed,s.effects),{duration:seed.duration,iterations:Infinity,easing:fpsEasing(seed.duration),fill:'both'});
  anim.currentTime=seed.duration*seed.phase;tune(anim,seed.duration);
  return {node,anim,seed};
 }
 function syncParticles(changedIntensity){
  // Low settings actually do less work. At 1%, exactly ONE small sprite exists.
  // At 100%, 24 small sprites; no moving fog sheet.
  const count=active&&s.effects>0?Math.ceil(MAX_PARTICLES*s.effects/100):0;
  while(particles.length>count){const p=particles.pop();p.anim.cancel();p.node.remove();}
  while(particles.length<count)particles.push(addParticle(particles.length));
  for(const p of particles){if(changedIntensity)p.anim.effect.setKeyframes(frames(p.seed,s.effects));tune(p.anim,p.seed.duration);}
 }
 function syncEyes(){
  const on=active&&s.eyes&&s.eyeStrength>0;
  if(!on){eyeAnims.forEach(a=>a.cancel());eyeAnims=[];eyes.forEach(e=>{e.style.opacity='0';});return;}
  const strength=s.eyeStrength/100,duration=3400;
  const keys=[{offset:0,opacity:.65*strength},{offset:.34,opacity:strength},{offset:.7,opacity:.76*strength},{offset:1,opacity:.65*strength}];
  eyes.forEach((e,i)=>{
   if(!eyeAnims[i])eyeAnims[i]=e.animate(keys,{duration,iterations:Infinity,fill:'both',easing:fpsEasing(duration)});
   else eyeAnims[i].effect.setKeyframes(keys);
   tune(eyeAnims[i],duration);
  });
 }
 function selectedLevel(){if(s.capeStrength<=0)return 0;return levels.reduce((a,b)=>Math.abs(b-s.capeStrength)<Math.abs(a-s.capeStrength)?b:a);}
 function setVideoRate(){const rate=Math.min(2.5,Math.max(.25,s.speed/100));try{cloth.playbackRate=rate;}catch{}}
 function playVideo(){
  if(!active||!s.cape||!videoLevel||!videoReady||videoFailed)return;
  setVideoRate();
  // Muted and inline so the engine never changes the independent music/tick audio.
  const token=videoGeneration;cloth.play().then(()=>{if(token===videoGeneration&&active&&s.cape)cloth.hidden=false;}).catch(()=>{if(token===videoGeneration&&cloth.paused)cloth.hidden=true;});
 }
 function syncCloth(){
  const wanted=s.cape?selectedLevel():0;
  if(!wanted){
   if(Number.isFinite(cloth.currentTime))videoPhase=cloth.currentTime;
   cloth.pause();cloth.hidden=true;
   if(videoLevel){videoGeneration++;videoReady=false;videoLevel=0;cloth.onloadeddata=cloth.onseeked=cloth.onerror=null;cloth.removeAttribute('src');cloth.load();}
   return;
  }
  if(!active){cloth.pause();return;}
  if(wanted!==videoLevel){
   if(Number.isFinite(cloth.currentTime)&&videoReady)videoPhase=cloth.currentTime;
   const token=++videoGeneration;videoLevel=wanted;videoReady=false;videoFailed=false;
   cloth.pause();cloth.hidden=true;cloth.muted=true;cloth.defaultMuted=true;
   cloth.onseeked=null;
   cloth.onloadeddata=()=>{
    if(token!==videoGeneration)return;
    const done=()=>{if(token!==videoGeneration)return;cloth.onseeked=null;videoReady=true;playVideo();};
    if(Number.isFinite(cloth.duration)&&cloth.duration>0){
     const desired=videoPhase%cloth.duration;
     if(desired>.07){try{cloth.onseeked=done;cloth.currentTime=desired;return;}catch{cloth.onseeked=null;}}
    }
    done();
   };
   cloth.onerror=()=>{if(token===videoGeneration){videoFailed=true;videoReady=false;cloth.hidden=true;cloth.pause();}};
   cloth.src='assets/cloth/cape-'+wanted+'.mp4';cloth.load();
  }else{setVideoRate();playVideo();}
 }
 function resize(){const vw=Math.max(1,innerWidth),vh=Math.max(1,innerHeight),scale=Math.max(vw/W,vh/H);Object.assign(frame.style,{width:W*scale+'px',height:H*scale+'px',left:(vw-W*scale)/2+'px',top:(vh-H*scale)/2+'px'});}
 function update(next,enabled){
  const previous=s.effects;Object.assign(s,next);active=Boolean(enabled);
  s.effects=Math.max(0,Math.min(100,Number(s.effects)||0));
  s.speed=Math.max(25,Math.min(250,Number(s.speed)||100));
  syncParticles(previous!==s.effects);syncEyes();syncCloth();
 }
 return {resize,update,stats:()=>({
  backend:'native-compositor',clothBackend:'opaque-prebaked-video',particleCount:particles.length,
  drawBudget:0,canvasCount:document.querySelectorAll('canvas').length,fullScreenEffectSurfaces:0,
  maxFps:s.fps,effects:s.effects,effectSpeed:s.speed,videoLevel,videoReady,videoFailed,
  videoPlaying:!cloth.paused&&!cloth.hidden,videoTime:cloth.currentTime,clothPlaybackRate:cloth.playbackRate
 })};
})();

'use strict';
(()=>{
 const $=id=>document.getElementById(id),root=$('wallpaper'),audio=$('music');
 const FPS_MODES=[30,60,90,120,144,165,180,240,300,360,24,25,48,50,72,75,100,200,280,480,500,540,600,0,-1];
 const defaultTick='iron-man-hammer-hit-sound.mp3',legacyDefaultTick='Doomsday Clock - orijinal teaser.wav';
 const defaults={music:true,musicVolume:5,musicFile:'Back In Black.mp3',musicMode:'single',tick:true,tickVolume:45,tickFile:defaultTick,effects:50,fps:60,customFps:180,cape:true,eyes:true,speed:115,capeStrength:100,eyeStrength:100,gestures:true,gestureInterval:15,countdown:true,targetHour:8};
 const KEY='secret-wars-wallpaper-v17-native';
 let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
 let prefs={...defaults,...saved};
 if(!saved.tickFile||saved.tickFile===legacyDefaultTick)prefs.tickFile=defaultTick;
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));
 for(const k of ['musicVolume','tickVolume','effects','capeStrength','eyeStrength'])prefs[k]=clamp(prefs[k],0,100);
 prefs.speed=clamp(prefs.speed,25,250);prefs.gestureInterval=clamp(prefs.gestureInterval,15,180);prefs.customFps=clamp(prefs.customFps,15,1000);
 for(const k of ['music','tick','cape','eyes','gestures','countdown'])prefs[k]=Boolean(prefs[k]);
 prefs.fps=FPS_MODES.includes(Number(prefs.fps))?Number(prefs.fps):30;
 prefs.targetHour=Number(prefs.targetHour)===20?20:8;
 prefs.musicFile=window.DoomMusicPlayer.normalize(prefs.musicFile);
 prefs.musicMode=prefs.musicMode==='sequence'?'sequence':'single';
 prefs.tickFile=validMusic(prefs.tickFile)?prefs.tickFile:defaultTick;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const nodes=Object.fromEntries([...document.querySelectorAll('[data-unit]')].map(n=>[n.dataset.unit,n]));
 let target,lastSeconds=null,timerId,visible=!document.hidden,hostPaused=false,context,tickAudio=[],tickBuffers=[],tickGeneration=0;
 const musicPlayer=window.DoomMusicPlayer.create(audio,()=>({enabled:prefs.music,volume:prefs.musicVolume/100,active:visible&&!hostPaused}),{selection:prefs.musicFile,mode:prefs.musicMode});
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}};
 function validMusic(name){return typeof name==='string'&&name.length<240&&!/[\\/:<>|?*]/.test(name)&&/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(name)}
 function setTarget(){
  target=Date.parse('2027-12-17T'+String(prefs.targetHour).padStart(2,'0')+':00:00+03:00');
  $('release-label').textContent='17 ARALIK 2027 · '+String(prefs.targetHour).padStart(2,'0')+':00';
  lastSeconds=null;
 }
 function secondsRemaining(now=Date.now()){return Math.max(0,Math.ceil((target-now)/1000));}
 function split(total){return {days:Math.floor(total/86400),hours:Math.floor(total/3600)%24,minutes:Math.floor(total/60)%60,seconds:total%60};}
 function renderDigits(el,value,animate){
  const before=el.dataset.value||'';
  if(before===value)return;
  el.dataset.value=value;
  if(el.children.length!==value.length){
   el.replaceChildren();
   for(const c of value){
    const digit=document.createElement('span'),face=document.createElement('span');
    digit.className='digit';face.className='digit-face';face.textContent=c;digit.append(face);el.append(digit);
    digit.addEventListener('animationend',e=>{if(e.animationName==='digit-out')digit.removeAttribute('data-prev')});
   }
   return;
  }
  [...el.children].forEach((digit,i)=>{
   const face=digit.firstElementChild,old=face.textContent,next=value[i];
   if(old===next)return;
   digit.removeAttribute('data-prev');face.textContent=next;
   if(animate){
    digit.setAttribute('data-prev',old);
    // Enter from above while the old glyph slides down through a clipped window.
   }
  });
 }
 function renderClock(){
  clearTimeout(timerId);
  const now=Date.now(),total=secondsRemaining(now);
  if(total!==lastSeconds){
   const parts=split(total),normal=lastSeconds!==null&&lastSeconds-total===1;
   for(const [key,value] of Object.entries(parts))renderDigits(nodes[key],String(value).padStart(key==='days'?3:2,'0'),normal&&!reduce&&visible&&!hostPaused);
   if(normal&&total>0)tickSound(total);
   $('released').hidden=total!==0;
   $('timer').setAttribute('aria-label',parts.days+' gün '+parts.hours+' saat '+parts.minutes+' dakika '+parts.seconds+' saniye');
   lastSeconds=total;
  }
  const delay=total>0?Math.max(16,(target-now)-(total-1)*1000+8):1500;
  timerId=setTimeout(renderClock,Math.min(delay,1500));
 }
 // A single imported tick is triggered at each real second boundary.
 // Native Sucrose file selection also accepts a user-provided original clip.
 function loadTick(){
  const generation=++tickGeneration;tickBuffers=[];tickAudio.forEach(a=>a.pause());
  const original=prefs.tickFile===legacyDefaultTick;
  const paths=['assets/ticks/'+encodeURIComponent(validMusic(prefs.tickFile)?prefs.tickFile:defaultTick)];
  if(original)paths.push('assets/clock-original-alt.wav');
  tickAudio=paths.map(src=>{const a=new Audio(src);a.preload='auto';return a;});
  if(!context)return;
  // Embedded original PCM avoids local-file fetch restrictions in WebView2.
  if(original&&window.DOOM_CLOCK_SAMPLES){
   Promise.all(window.DOOM_CLOCK_SAMPLES.map(sample=>context.decodeAudioData(Uint8Array.from(atob(sample),c=>c.charCodeAt(0)).buffer))).then(b=>{if(generation===tickGeneration)tickBuffers=b;}).catch(()=>{});
  }else if(/^https?:/.test(location.protocol)){
   Promise.all(paths.map(src=>fetch(src).then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b)))).then(b=>{if(generation===tickGeneration)tickBuffers=b;}).catch(()=>{});
  }
 }
 async function unlockAudio(){
  try{
   const AudioCtx=window.AudioContext||window.webkitAudioContext;
   if(AudioCtx){
    if(!context){context=new AudioCtx();loadTick();}
    if(context.state!=='running')await context.resume();
   }
  }catch{}
  await syncMusic();
 }
 function tickSound(total){
  if(!prefs.tick||!prefs.tickVolume||!visible||hostPaused||!prefs.countdown)return;
  const volume=prefs.tickVolume/100,i=total%Math.max(1,tickAudio.length),buffer=tickBuffers[i];
  if(context?.state==='running'&&buffer){
   const source=context.createBufferSource(),gain=context.createGain();
   source.buffer=buffer;gain.gain.value=volume;source.connect(gain).connect(context.destination);
   source.start(0,0,Math.min(.94,buffer.duration));return;
  }
  const a=tickAudio[i];if(!a)return;a.volume=volume;
  try{a.currentTime=0;a.play().catch(()=>{});if(!Number.isFinite(a.duration)||a.duration>.94)setTimeout(()=>{if(tickAudio.includes(a))a.pause();},940);}catch{}
 }
 async function setTrack(){await musicPlayer.setSelection(prefs.musicFile);}
 async function syncMusic(){await musicPlayer.sync();}
 function effectsUpdate(){
  root.classList.toggle('effects-off',!prefs.effects&&!prefs.cape&&!prefs.eyes);
  window.DoomGestures?.update({enabled:prefs.gestures,interval:prefs.gestureInterval,speed:prefs.speed},visible&&!hostPaused&&!reduce);
  window.DoomAtmosphere?.update({effects:prefs.effects,fps:prefs.fps===-1?prefs.customFps:prefs.fps,cape:prefs.cape,eyes:prefs.eyes,speed:prefs.speed,capeStrength:prefs.capeStrength,eyeStrength:prefs.eyeStrength},visible&&!hostPaused&&!reduce);
 }
 function apply(key,value){
  if(!(key in defaults))return;
  if(['music','tick','cape','eyes','gestures','countdown'].includes(key))value=value===true||value==='true'||value===1;
  else if(key==='fps')value=FPS_MODES.includes(Number(value))?Number(value):30;
  else if(key==='targetHour')value=Number(value)===20?20:8;
  else if(key==='musicMode')value=value==='sequence'?'sequence':'single';
  else if(key==='musicFile'){if(!validMusic(value))return;value=window.DoomMusicPlayer.normalize(value);}
  else if(key==='tickFile'){if(!validMusic(value))return;}
  else if(key==='speed')value=clamp(value,25,250);
  else if(key==='gestureInterval')value=clamp(value,15,180);
  else if(key==='customFps')value=clamp(value,15,1000);
  else value=clamp(value,0,100);
  prefs[key]=value;save();
  if(key==='countdown')document.querySelector('.countdown').hidden=!prefs.countdown;
  if(key==='targetHour'){setTarget();renderClock()}
  if(key==='musicFile')setTrack();
  if(key==='musicMode')musicPlayer.setMode(prefs.musicMode);
  if(key==='tickFile'){loadTick();unlockAudio();}
  if(['music','musicVolume','tick','tickVolume'].includes(key))unlockAudio();
  if(['effects','fps','customFps','cape','eyes','speed','capeStrength','eyeStrength','gestures','gestureInterval'].includes(key))effectsUpdate();
 }
 document.addEventListener('pointerdown',()=>{if(!context||context.state!=='running'||(prefs.music&&audio.paused))unlockAudio()},{passive:true});
 function onVisibility(){visible=!document.hidden;lastSeconds=null;renderClock();effectsUpdate();syncMusic();}
 document.addEventListener('visibilitychange',onVisibility);window.addEventListener('pageshow',onVisibility);
 window.addEventListener('focus',()=>{lastSeconds=null;renderClock()});
 window.addEventListener('resize',()=>{window.DoomAtmosphere?.resize();effectsUpdate()});
 window.SucrosePropertyListener=(name,prop)=>{
  const value=prop&&typeof prop==='object'&&'value'in prop?prop.value:prop;
  const map={ui_music_enabled:'music',ui_music_volume:'musicVolume',ui_tick_enabled:'tick',ui_tick_volume:'tickVolume',ui_effects:'effects',ui_cape:'cape',ui_eyes:'eyes',ui_countdown:'countdown',ui_speed:'speed',ui_cape_strength:'capeStrength',ui_eye_strength:'eyeStrength',ui_custom_fps:'customFps',ui_tick_file:'tickFile',ui_gestures:'gestures',ui_gesture_interval:'gestureInterval'};
  if(map[name])apply(map[name],value);
  else if(name==='ui_fps')apply('fps',FPS_MODES[Number(value)]??30);
  else if(name==='ui_target_hour')apply('targetHour',Number(value)===1?20:8);
  else if(name==='ui_music_mode')apply('musicMode',Number(value)===1?'sequence':'single');
  else if(name==='ui_music_file')apply('musicFile',value);
 };
 const pause=v=>{hostPaused=v;lastSeconds=null;renderClock();effectsUpdate();syncMusic();};
 window.SucrosePause=()=>pause(true);window.SucrosePlay=()=>pause(false);
 window.wallpaperPropertyListener={applyUserProperties(props){Object.entries(props).forEach(([name,v])=>window.SucrosePropertyListener(name,v));},setPaused:pause};
 setTarget();document.querySelector('.countdown').hidden=!prefs.countdown;window.DoomAtmosphere?.resize();renderClock();effectsUpdate();loadTick();musicPlayer.start();unlockAudio();
})();

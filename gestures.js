'use strict';
// Independent small hand patch. Never switches, seeks or holds the cape player.
window.DoomGestures=(()=>{
 const v=document.getElementById('gesture-video');
 let timer=0,enabled=false,active=false,interval=45,speed=100,inProgress=false,ready=false,generation=0,lastKind='',plays=0,started=false;
 const clips=['fist','rest'];
 function clear(){clearTimeout(timer);timer=0;}
 function stop(){clear();generation++;inProgress=ready=started=false;v.onloadeddata=v.onended=v.onerror=null;v.pause();v.hidden=true;v.removeAttribute('src');v.load();}
 function schedule(delay){clear();if(!enabled||!active||inProgress)return;timer=setTimeout(start,delay);}
 function next(){schedule(interval*1000*(.70+Math.random()*.6));}
 function play(token){
  if(token!==generation||!enabled||!active||!ready||!inProgress)return;
  v.playbackRate=speed/100;
  v.play().then(()=>{
   if(token!==generation||!active||!enabled)return;
   v.hidden=false;if(!started){started=true;plays++;}
  }).catch(()=>{if(token===generation&&active&&enabled){stop();next();}});
 }
 function start(){
  clear();if(!enabled||!active||inProgress)return;
  const token=++generation;lastKind=lastKind===''?'fist':clips.find(x=>x!==lastKind);
  inProgress=true;ready=started=false;v.pause();v.hidden=true;v.muted=true;v.defaultMuted=true;
  v.onloadeddata=()=>{if(token!==generation)return;ready=true;play(token);};
  v.onended=()=>{if(token===generation){stop();next();}};
  v.onerror=()=>{if(token===generation){stop();next();}};
  v.src='assets/gestures/'+lastKind+'.mp4';v.load();
 }
 function update(nextPrefs,run){
  const wasEnabled=enabled,wasActive=active,oldInterval=interval;
  enabled=Boolean(nextPrefs.enabled);active=Boolean(run);
  interval=Math.max(15,Math.min(180,Number(nextPrefs.interval)||45));speed=Math.max(25,Math.min(250,Number(nextPrefs.speed)||100));
  if(!enabled){if(wasEnabled||inProgress||timer)stop();return;}
  if(!active){clear();v.pause();return;} // preserve a mid-gesture frame and resume without jumping
  if(inProgress){try{v.playbackRate=speed/100;}catch{}if(!wasActive&&ready)play(generation);return;}
  if(!wasEnabled||!wasActive)schedule(3500);
  else if(oldInterval!==interval||!timer)next();
 }
 return {update,stats:()=>({enabled,active,playing:inProgress&&!v.hidden&&!v.paused,scheduled:!!timer,current:inProgress?lastKind:null,plays,interval,speed,videoTime:v.currentTime})};
})();

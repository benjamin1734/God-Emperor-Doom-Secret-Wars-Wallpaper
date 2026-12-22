'use strict';
/* Native HTML audio: one active audio element, no animation loop. */
(function(global){
 const TRACKS=Object.freeze([
  'Back In Black.mp3',
  'The Avengers.mp3',
  'The End Of The World - Avengers Doomsday.mp3',
  'Avengers Endgame - Final Battle.mp3',
  'All Caps.mp3'
 ]);
 function valid(name){return typeof name==='string'&&name.length<240&&!/[\\/:<>|?*\x00-\x1f]/.test(name)&&/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(name);}
 function normalize(name){return valid(name)&&name!=='Avengers Theme.mp3'?name:TRACKS[0];}
 function create(audio,getState,initial={}){
  let selection=normalize(initial.selection),mode=initial.mode==='sequence'?'sequence':'single';
  let current=null,failed=new Set();
  const extra=new Set();
  const remember=name=>{if(!TRACKS.includes(name))extra.add(name);};
  remember(selection);
  const list=()=>[...TRACKS,...extra];
  async function sync(){
   const state=getState();
   audio.volume=Math.max(0,Math.min(1,Number(state.volume)||0));
   if(!state.enabled||!state.active||audio.volume===0||!current){audio.pause();return;}
   try{await audio.play();}catch{}
  }
  function load(name){
   current=name;
   audio.loop=mode==='single';
   const src='assets/music/'+encodeURIComponent(name);
   if(audio.getAttribute('src')!==src){audio.src=src;audio.load();}
   return sync();
  }
  function setSelection(name){
   if(!valid(name))return;
   const next=normalize(name);
   if(next===selection&&current)return sync();
   selection=next;remember(selection);failed.clear();
   return load(selection);
  }
  function setMode(next){
   next=next==='sequence'?'sequence':'single';
   if(mode===next&&current)return sync();
   mode=next;failed.clear();
   return load(selection);
  }
  function nextTrack(){
   if(mode!=='sequence')return;
   const tracks=list(),start=tracks.indexOf(current);
   for(let offset=1;offset<=tracks.length;offset++){
    const candidate=tracks[(start+offset+tracks.length)%tracks.length];
    if(!failed.has(candidate))return load(candidate);
   }
   audio.pause();
  }
  audio.addEventListener('ended',()=>{if(mode==='sequence')nextTrack();});
  audio.addEventListener('error',()=>{
   if(!current)return;
   failed.add(current);
   if(mode==='sequence'){nextTrack();return;}
   if(current!==TRACKS[0]&&!failed.has(TRACKS[0])){selection=TRACKS[0];load(selection);}
   else audio.pause();
  });
  return {start:()=>load(selection),sync,setSelection,setMode,stats:()=>({current,selection,mode,playlist:list(),loop:audio.loop})};
 }
 const api={TRACKS,valid,normalize,create};
 global.DoomMusicPlayer=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);

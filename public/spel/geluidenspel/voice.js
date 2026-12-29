// Eén stemkanaal voor het hele spel: opdrachten, presentator en feedback lopen hierlangs.
// Een nieuwe opdracht stopt de vorige, dus stemmen en geluiden klinken nooit door elkaar.
// Alles komt uit bestanden in het project; er is geen internet of browserstem nodig.
export class VoicePlayer{
 constructor(resolve){this.resolve=resolve;this.job=null;this.ready=new Map();}
 get busy(){return this.job!==null;}
 stop(){const job=this.job;if(!job)return;this.job=null;job.cancelled=true;job.audio?.pause();job.release?.();}
 // Haalt bestanden alvast op, zodat de opdracht zonder vertraging start.
 preload(names){for(const n of new Set(names.filter(Boolean)))this.element(n);}
 async element(name){if(!this.ready.has(name))this.ready.set(name,(async()=>{const url=await this.resolve(name);if(!url)return null;const a=new Audio();a.preload='auto';a.src=url;return a;})().catch(()=>null));return this.ready.get(name);}
 async play(names,volume=1){this.stop();const job={cancelled:false,audio:null,release:null};this.job=job;
  for(const name of names){const audio=await this.element(name);if(job.cancelled)return false;if(!audio)continue;await this.one(job,audio,volume);if(job.cancelled)return false;}
  this.job=null;return true;}
 one(job,audio,volume){return new Promise(done=>{let timer;const end=()=>{clearTimeout(timer);audio.onended=audio.onerror=null;job.release=null;done();};job.audio=audio;job.release=end;audio.onended=end;audio.onerror=end;timer=setTimeout(()=>{audio.pause();end();},6000);try{audio.currentTime=0;}catch{}audio.volume=volume;audio.play().catch(end);});}
}

// Mini-nabootsing van de Construct-runtime, zodat precies dezelfde memory.js in de browser draait.
const W=1920,H=1080,cv=document.getElementById("c"),cx=cv.getContext("2d");
// Instellingen van de app staan achter het hekje (#geluid=0&stem=0); berichten gaan naar het scherm eromheen.
const Q=new URLSearchParams(location.hash.slice(1)),STIL=Q.get("geluid")==="0",GEENSTEM=Q.get("stem")==="0";
const meld=s=>{if(parent!==window)parent.postMessage({memory:s},location.origin);};
const map=await (await fetch("atlas.json")).json(),bladen={};
const laad=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u;});
for(let i=0;i<map.n;i++)bladen[i]=await laad("a"+i+".webp");
const terug=await laad("knop.webp"),vv=await laad("xw.svg");
await Promise.all([document.fonts.load("20px Rubik-Black"),document.fonts.load("20px Rubik-Medium"),document.fonts.load("20px LuckiestGuy")]);
let lijst=[];let nr=0;
class Ins{constructor(type,laag,x,y){Object.assign(this,{type,laag,x,y,width:100,height:100,opacity:1,angleDegrees:0,colorRgb:[1,1,1],anim:"",animationFrame:0,z:nr++,text:"",sizePt:20,fontColor:[0,0,0],fontFace:"Rubik-Black",horizontalAlign:"center"});}
 setAnimation(a){if(this.type!=="sMiss"&&!map.m[this.type+"-"+a+"-000"])throw Error("animatie "+this.type+" "+a);this.anim=a;}moveToTop(){this.z=nr++;}destroy(){lijst=lijst.filter(i=>i!==this);this.weg=true;}}
const obj=t=>({createInstance(l,x,y){const i=new Ins(t,l,x,y);lijst.push(i);return i;},getAllInstances:()=>lijst.filter(i=>i.type===t)});
const OOR={"blad0":[0,.5],"blad1":[1,.5],"liaan0":[.5,0]};
const LAG=["achtergrond","spel","tekst","texts","fx","mg","UI"];
const O={};for(const t of["cards","ui","tekst","achtergrond","sMiss","choose_games"])O[t]=obj(t);O.sLogo={getFirstInstance:()=>null,getAllInstances:()=>[]};
const luister={tick:[],pointerdown:[]};let veeg=null,cd=0,cdt=0;
let ac=null,snd={},bezet={};const cache={};
async function klank(n){if(cache[n])return cache[n];const g=n.startsWith("v_")?n.replace(/_\d+$/,""):"fx";snd[g]??=fetch("s_"+g+".json").then(r=>r.json());const b=(await snd[g])[n];if(!b)throw Error("geluid "+n);const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return cache[n]=await ac.decodeAudioData(u.buffer);}
async function speel(n,db,tag,loop){if(STIL||GEENSTEM&&n.startsWith("v_"))return;if(!ac)return;const b=await klank(n);const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=10**(db/20);s.buffer=b;s.loop=!!loop;s.connect(g).connect(ac.destination);if(tag){bezet[tag]?.stop();bezet[tag]=s;}s.start();}
const F={mem_geluid:(n,v)=>speel(n,v||0),mem_stem:n=>speel(n,0,"stem"),mem_muziek:(n,v)=>speel(n,v,"music",1),mem_klaar:()=>{},mem_stop:()=>{for(const k in bezet){try{bezet[k].stop()}catch{}delete bezet[k];}},fade_in:()=>veeg={t:0,in:1},fade_out:()=>veeg={t:0,in:0}};
export const rt={dt:0,objects:O,globalVars:{},layout:{name:"StartLayout",getLayer:()=>({cssPxToLayer:(x,y)=>{const r=cv.getBoundingClientRect();return[(x-r.left)*W/r.width,(y-r.top)*H/r.height];}})},
 addEventListener:(t,f)=>luister[t].push(f),callFunction:(n,...p)=>{if(!F[n])throw Error("functie "+n);const r=F[n](...p);r?.catch?.(e=>{console.error(e)});},
 storage:{getItem:async k=>{try{return localStorage.getItem(k)}catch{return null}},setItem:async(k,v)=>{try{localStorage.setItem(k,v)}catch{}}},
 goToLayout(n){lijst=[];rt.layout.name=n;if(n==="StartLayout"||n==="Countdown"){const b=O.achtergrond.createInstance("achtergrond",960,540);b.setAnimation(n==="Countdown"?"rustig":"jungle");b.width=1930;b.height=1086;}if(n==="StartLayout"){const t=O.tekst.createInstance("texts",960,916);Object.assign(t,{width:1000,height:90,text:"Tik op het scherm om te beginnen",fontFace:"Rubik-Black",sizePt:36,fontColor:[1,1,1]});}
 if(n==="Countdown"){cd=rt.globalVars.COUNTDOWN=3;cdt=1;F.fade_out();F.mem_geluid("clock");}if(["choosePlayers","Themas","Score","StartLayout"].includes(n)){const b=O.choose_games.createInstance("mg",1658,998);b.width=683;b.height=180;}if(n==="Score")meld("klaar");memoryStart(rt);}};
const verf=document.createElement("canvas"),vx=verf.getContext("2d");
function teken(i){cx.save();cx.globalAlpha=Math.max(0,Math.min(1,i.opacity));cx.translate(i.x,i.y);cx.rotate(i.angleDegrees*Math.PI/180);
 if(i.type==="tekst"){let pt=i.sizePt*4/3;cx.font=pt+"px "+i.fontFace;cx.fillStyle=`rgb(${i.fontColor.map(c=>c*255)})`;cx.textAlign=i.horizontalAlign;cx.textBaseline="middle";
  const r=[];let l="";for(const w of i.text.split(" ")){const q=l?l+" "+w:w;if(l&&cx.measureText(q).width>i.width){r.push(l);l=w;}else l=q;}r.push(l);
  if(cx.measureText(r.reduce((a,b)=>cx.measureText(a).width>cx.measureText(b).width?a:b)).width>i.width+2||r.length*pt*1.2>i.height+6)(window.krap??=new Set).add(i.text+" "+rt.layout.name);
  r.forEach((s,k)=>cx.fillText(s,i.horizontalAlign==="left"?-i.width/2:0,(k-(r.length-1)/2)*pt*1.2+pt*.06));}
 else if(i.type==="choose_games"){cx.drawImage(terug,-i.width/2,-i.height/2,i.width,i.height);}
 else if(i.type==="sMiss"){cx.strokeStyle="#ffb300";cx.lineWidth=i.width*.27;const a=i.width*.33;cx.beginPath();cx.moveTo(-a,-a);cx.lineTo(a,a);cx.moveTo(a,-a);cx.lineTo(-a,a);cx.stroke();}
 else{const m=map.m[i.type+"-"+i.anim+"-"+String(i.animationFrame).padStart(3,"0")];if(!m)throw Error("frame "+i.anim+i.animationFrame);const[b,x,y,w,h]=m;let bron=bladen[b],sx=x,sy=y;
  if(i.colorRgb.some(c=>c<1)){verf.width=w;verf.height=h;vx.drawImage(bron,x,y,w,h,0,0,w,h);vx.globalCompositeOperation="source-in";vx.fillStyle=`rgb(${i.colorRgb.map(c=>c*255)})`;vx.fillRect(0,0,w,h);vx.globalCompositeOperation="source-over";bron=verf;sx=sy=0;}
  const q=OOR[i.anim+i.animationFrame]||[.5,.5];cx.drawImage(bron,sx,sy,w,h,-i.width*q[0],-i.height*q[1],i.width,i.height);}
 cx.restore();}
export function stap(dt){rt.dt=dt;for(const f of luister.tick)f();
 if(rt.layout.name==="Countdown"){cdt-=dt;if(cdt<=0){cdt=1;cd--;rt.globalVars.COUNTDOWN=cd;if(cd>0)F.mem_geluid("clock");else if(cd===0)F.fade_in();}if(cd<=0&&cdt<.5)rt.goToLayout("Spel");}
 if(veeg&&window.geenBeeld){veeg.t+=dt;if(veeg.t>.45&&!veeg.in)veeg=null;}if(window.geenBeeld)return;
 cx.fillStyle="#fff";cx.fillRect(0,0,W,H);
 lijst.sort((a,b)=>LAG.indexOf(a.laag)-LAG.indexOf(b.laag)||a.z-b.z);for(const i of lijst)teken(i);
 if(veeg){veeg.t+=dt;const f=Math.min(1,veeg.t/.45),e=1-(1-f)**3,x=veeg.in?W*(1-e):-W*1.3*e;cx.fillStyle="#052b1f";cx.fillRect(x-60,0,W*1.3,H);const q=veeg.in?e:1-e;if(q>0){cx.drawImage(vv,960-255*q,540-80*q,510*q,160*q);}if(f>=1&&!veeg.in)veeg=null;}
}
// de knop "Beginscherm" rechtsonder gaat terug naar de spelletjes
function thuis(e){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;return O.choose_games.getAllInstances().some(b=>x>1420&&Math.abs(x-b.x)<b.width/2&&Math.abs(y-b.y)<b.height/2);}
addEventListener("pointerdown",e=>{ac??=new AudioContext;ac.resume();if(veeg?.in)return;if(thuis(e))return meld("weg");if(rt.layout.name==="StartLayout"){if(!veeg?.in){F.fade_in();setTimeout(()=>rt.goToLayout("choosePlayers"),500);}return;}for(const f of luister.pointerdown)f(e);});

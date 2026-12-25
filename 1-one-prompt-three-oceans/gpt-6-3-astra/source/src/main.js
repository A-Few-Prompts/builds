import {Boat,Sea,presets,bakeChart,clamp} from './physics.js';
import {oceanRenderer} from './renderer.js';

const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const icons={
 pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8Z',
 mute:'M11 4 5 9H2v6h3l6 5ZM16 9l6 6m0-6-6 6',audio:'M11 4 5 9H2v6h3l6 5ZM15 8q4 4 0 8m3-11q7 7 0 14',
 keys:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
 sliders:'M3 6h4m4 0h10M7 4v4m-4 4h11m4 0h3m-4-2v4M3 18h5m4 0h9m-11-2v4',reset:'M4 10a8.3 8.3 0 1 1 1.7 7.5M4 4.5V10h5.5',
 down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
 wind:'M2 8h10a3 3 0 1 0-3-3M3 12h16a2.7 2.7 0 1 0-2.7-2.7M5 16h9a2.6 2.6 0 1 1-2.6 2.6',
 waves:'M2 6q2.5 2.4 5 0t5 0 5 0 5 0M2 12q2.5 2.4 5 0t5 0 5 0 5 0M2 18q2.5 2.4 5 0t5 0 5 0 5 0',
 depth:'M2 4q2.5 2.4 5 0t5 0 5 0 5 0M12 9v12m-4-4 4 4 4-4M3 12h3m12 0h3',
 storm:'M6.6 15H6a4 4 0 1 1 .6-7.95 6.1 6.1 0 0 1 11.76.96A3.5 3.5 0 0 1 18 15h-1M13.8 10.5l-4.3 5.8h4.8L10.7 22',
 boat:'M4 16 2 11l10-3 10 3-2 5M6 9V5h12v4M12 5V2m0 7v7M2 20q2.5 2 5 0t5 0 5 0 5 0',
 wheel:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM12 2v8m0 4v8M2 12h8m4 0h8M5 5l5.5 5.5m3 3L19 19m-14 0 5.5-5.5m3-3L19 5',
 mouse:'M5.5 9a6.5 6.5 0 0 1 13 0v6a6.5 6.5 0 0 1-13 0ZM12 7v4',close:'M6 6l12 12M18 6 6 18'
};
function icon(el,key){
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(key==='pause'?3:1.8)+'"><path d="'+icons[key]+'"/></svg>';
}
function updateButton(id,key,label){
  const el=$(id);icon(el,key);el.title=label;el.setAttribute('aria-label',label);
}
const parameters=[
  ['wind','Wind speed','wind',0,50,1,'kn'],
  ['wave','Wave height','waves',0,4,.05,'m'],
  ['depth','Water depth','depth',3,30,1,'m'],
  ['storm','Storm intensity','storm',0,100,1,'%']
];
const sea=new Sea(),boat=new Boat(),keys=new Set(),canvas=$('ocean');
let view,paused=false,audio,sound=false,dirty=true;
function refresh(){
  for(const [key,,,min,max,,unit] of parameters){
    const v=sea.target[key];
    $(key).value=v;
    $(key).style.setProperty('--fill',100*(v-min)/(max-min)+'%');
    $(key+'Out').value=Number(v.toFixed(2))+(unit==='%'?'':' ')+unit;
    $(key).setAttribute('aria-valuetext',$(key+'Out').value);
  }
  all('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',Object.keys(sea.target).every(k=>sea.target[k]===presets[b.dataset.preset][k])));
}
function preset(name){Object.assign(sea.target,presets[name]);refresh()}
function togglePanel(closed){
  $('panel').classList.toggle('closed',closed);
  $('toggle').setAttribute('aria-expanded',!closed);
}
function setup(){
  $('parameters').innerHTML=parameters.map(([k,label,sym,min,max,step])=>`<label for="${k}"><i data-icon="${sym}"></i>${label}<output id="${k}Out" for="${k}"></output></label><input type="range" id="${k}" min="${min}" max="${max}" step="${step}">`).join('');
  for(const [key] of parameters)$(key).oninput=e=>{sea.target[key]=+e.target.value;refresh()};
  all('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
  all('[data-preset]').forEach(b=>b.onclick=()=>preset(b.dataset.preset));
  $('reset').onclick=()=>preset('Breeze');
  $('toggle').onclick=()=>togglePanel(!$('panel').classList.contains('closed'));
  const compact=matchMedia('(max-width:900px), (max-height:600px), (pointer:coarse)');
  togglePanel(compact.matches);compact.onchange=()=>togglePanel(compact.matches);
  $('ticks').innerHTML=Array.from({length:48},(_,i)=>'<path d="M50 5v'+(i%3?2:5)+'" stroke="white" opacity=".7" transform="rotate('+i*7.5+' 50 50)"/>').join('');
  refresh();
}

function startSound(){
  const ctx=new AudioContext(),master=ctx.createGain(),seaNoise=ctx.createBiquadFilter(),gain=ctx.createGain(),prop=ctx.createOscillator(),motor=ctx.createGain();
  const buf=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const surf=ctx.createBufferSource();surf.buffer=buf;surf.loop=true;
  surf.connect(seaNoise).connect(gain).connect(master);
  prop.type='triangle';prop.connect(motor).connect(master);
  master.gain.value=0;master.connect(ctx.destination);surf.start();prop.start();
  const set=(p,v)=>p.setTargetAtTime(v,ctx.currentTime,.12);
  return ()=>{
    const s=sea.storm*.01,t=sea.time,v=Math.abs(boat.speed),wave=.5+.3*Math.sin(t*1.74)+.2*Math.sin(t*2.31);
    set(master.gain,sound&&!paused?.54:0);
    set(seaNoise.frequency,view.camera.mode==='Underwater'?190:420+wave*630+s*1560);
    set(gain.gain,.17+sea.wind*.005+wave*.22);
    set(prop.frequency,37+v*6.9+Math.sin(t*19));set(motor.gain,.018+.014*v);
  };
}
function setMode(mode){
  Object.assign(view.camera,{mode,az:.904,tilt:.255,range:14.4});
  all('[data-view]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===mode));
  dirty=true;
}
function resetBoat(){
  Object.assign(boat,new Boat());boat.float(sea,0,0,0,true);
  view.resetTrail();
  setMode('Chase');keys.clear();$('guide').close();
}
function status(){
  const heading=(Math.round(boat.heading*180/Math.PI)%360+360)%360;
  $('needle').setAttribute('transform','rotate('+heading+' 50 50)');
  $('heading').textContent=('00'+heading).slice(-3)+'° '+['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8];
  $('speed').textContent=(Math.abs(boat.speed)*1.94384).toFixed(1);
  const info=paused?'Simulation paused':boat.obstructed?'Route blocked · Reverse or press R':'';
  $('message').textContent=info;$('message').hidden=!info;
}
function inputs(){
  all('[data-view]').forEach(el=>el.onclick=()=>setMode(el.dataset.view));
  $('home').onclick=resetBoat;
  $('help').onclick=()=>{keys.clear();$('guide').showModal()};
  $('pause').onclick=()=>{paused=!paused;dirty=true;updateButton('pause',paused?'play':'pause',paused?'Resume (Space)':'Pause (Space)')};
  $('sound').onclick=()=>{audio??=startSound();sound=!sound;updateButton('sound',sound?'audio':'mute',sound?'Mute (M)':'Enable audio (M)');audio()};
  $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{$('full').hidden=true}
  };
  if(!document.fullscreenEnabled)$('full').hidden=true;
  document.onfullscreenchange=()=>updateButton('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Exit full screen (F)':'Full screen (F)');
  const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
  window.addEventListener('keydown',e=>{
    if($('guide').open||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(e.target.tagName==='INPUT'&&aliases[k])return;
    if('wasd'.includes(k)||aliases[k])document.activeElement.blur();
    if(k===' ')e.preventDefault();
    if(e.repeat)return;
    keys.add(aliases[k]||k);
    if(k==='c')setMode(({Chase:'Helm',Helm:'Underwater',Underwater:'Chase'})[view.camera.mode]);
    if(k==='r')resetBoat();
    if(k==='h')$('hud').hidden=!$('hud').hidden;
    const id=({' ':'pause',m:'sound',f:'full','?':'help'})[k];
    if(id)$(id).click();
  });
  window.onkeyup=e=>{const k=e.key.toLowerCase();keys.delete(aliases[k]||k)};
  window.onblur=()=>{keys.clear();all('[data-key]').forEach(b=>b.classList.remove('active'))};
  all('[data-key]').forEach(b=>{
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');keys.add(b.dataset.key)};
    b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('active')};
  });
  let drag;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];document.activeElement.blur()};
  canvas.onpointermove=e=>{
    if(!drag)return;
    const c=view.camera;
    c.az-=(e.clientX-drag[0])*.006;
    c.tilt=clamp(c.tilt+(e.clientY-drag[1])*.004,.023,c.mode==='Chase'?1.44:1.01);
    drag=[e.clientX,e.clientY];dirty=true;
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onwheel=e=>{const c=view.camera;c.range=clamp(c.range*Math.exp(e.deltaY*.001),6.51,42);dirty=true};
  window.addEventListener('resize',()=>{dirty=true});
}

let last=0,accum=0,frames=0;
function frame(now){
  const dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now;
  if(!paused){
    accum+=dt;
    const thrust=Number(keys.has('w'))-Number(keys.has('s')),turn=Number(keys.has('d'))-Number(keys.has('a'));
    const step=1/90;
    while(accum>=step){
      sea.tick(step);boat.advance(sea,step,thrust,turn);view.world.step(step);accum-=step;
    }
  }
  if(!paused||dirty){
    view.draw();status();audio?.();dirty=false;frames++;
  }
  requestAnimationFrame(frame);
}
setup();
setTimeout(()=>{
  try{
    bakeChart();boat.float(sea,0,0,0,true);view=oceanRenderer(canvas,sea,boat);
    inputs();last=performance.now();frame(last);$('load').hidden=true;
    if(location.hash==='#test'){
      window.readOcean=()=>({frames,time:sea.time,mode:view.camera.mode,position:boat.position.asArray(),speed:boat.speed,heading:boat.heading,pitch:boat.pitch,roll:boat.roll,
        water:sea.at(boat.position.x,boat.position.z),wind:sea.wind,wave:sea.wave,storm:sea.storm,depth:sea.depth,buoy:view.world.floats[0].body.position.y,paused});
    }
  }catch(error){
    console.error(error);$('load').lastElementChild.textContent='Unable to start. Enable WebGL 2 and reload.';
  }
},30);


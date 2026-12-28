import {createElement,CloudSnow,Sun,Cloud,Cloudy,Wind,MoonStar,SlidersHorizontal,Volume2,VolumeX,Camera,Keyboard,X,Clock3,Thermometer,MountainSnow,Footprints,Shovel,Play,Pause,RotateCcw,ChevronDown,PersonStanding,Eye,Clapperboard,Maximize,Minimize,Navigation,CloudFog,Snowflake,MoveUp} from 'lucide'
import {presets,clamp} from './snow.js'
const icon=(type,n=18)=>createElement(type,{width:n,height:n,'stroke-width':1.65,'aria-hidden':true}).outerHTML
const $=id=>document.getElementById(id)
const button=(id,label,ico,extra='')=>`<button id="${id}" title="${label}" aria-label="${label}">${icon(ico,19)}${extra}</button>`
const time=t=>[Math.floor(t),Math.floor(t*60)%60].map(n=>String(n).padStart(2,'0')).join(':')
const tools=['Explore','Carve','Build','Gust'],names=Object.keys(presets),symbols=[CloudSnow,Sun,Cloud,Cloudy,Wind,MoonStar]
const rows=[
 ['time','Time of day',0,23.99,.01,time],['temp','Temperature',-30,12,1,'°C'],
 ['snow','Snowfall',0,100,1,'%'],['cloud','Cloud cover',0,100,1,'%'],['fog','Volumetric fog',0,100,1,'%'],
 ['wind','Wind speed',0,100,1,' km/h'],['angle','Direction',0,360,1,'°'],['gust','Gust intensity',0,100,1,'%'],
 ['depth','Snow depth',0,120,1,' cm'],['rate','Accumulation',0,10,.1,'×'],['melt','Melt rate',0,10,.1,'×'],
 ['speed','Simulation speed',.25,10,.25,'×']
]
const help=[
 ['W A S D','Move'],['Shift','Sprint'],['Space','Jump'],['Drag','Look around'],['Scroll','Zoom'],['V','Switch view'],['C','Cinematic camera'],['1 2 3 4','Select tool'],['Left drag','Sculpt snow or blow a gust'],['Right drag','Look while using tools'],['E','Environment'],['M','Sound'],['H','Hide or show interface'],['R','Return to trailhead']
]
function sliders(entries){
 return entries.map(([k,label,min,max,step])=>`<label>${label}<output id="v${k}"></output><input aria-label="${label}" id="s${k}" type="range" min="${min}" max="${max}" step="${step}"></label>`).join('')
}
export function interfaceUI({settings:s,weather:c,input,mode,toggleSound,resize,reset,save}){
 const root=$('hud'),cameras=['Third person','First person','Cinematic']
 root.innerHTML=`
 <div id="brand"><img src="./peak.svg" alt="">FROSTLINE</div>
 <div id="bearing"><div id="ruler"></div></div>
 <div id="actions" class="glass">${button('sound','Sound (M)',VolumeX)}${button('view','Camera (V)',Camera)}${button('full','Fullscreen',Maximize)}<i></i>${button('edit','Environment (E)',SlidersHorizontal,'<span>Environment</span>')}</div>
 <div id="conditions"><div id="forecast"></div><div id="readings"></div></div>
 <div id="dock" class="glass">${tools.map((n,i)=>button('tool'+i,n+' ('+(i+1)+')',[Footprints,Shovel,MountainSnow,Wind][i],'<span>'+n+'</span>')).join('')}</div>
 <div id="status"><span id="fps"></span>${button('keys','Controls (?)',Keyboard,'<span>Controls</span>')}</div>
 <div id="touch"><div id="stick"><b></b></div>${button('leap','Jump',MoveUp)}</div>
 <aside id="environment" class="panel glass" hidden>
  <header>Environment${button('closeE','Close environment',X)}</header>
  <div class="scroll">
  <h3>Weather presets</h3>
  <div id="presets">${names.map((n,i)=>button('pre'+i,n,symbols[i],n)).join('')}</div>
  <div id="tabs">${['Weather','Snow','Playback'].map((n,i)=>'<button id="tab'+i+'">'+n+'</button>').join('')}</div>
  <section>${sliders(rows.slice(0,8))}</section>
  <section hidden>${sliders(rows.slice(8,11))}<div class="info" id="depthRead"></div><p>Use Carve to dig, Build to add powder, or Gust to move loose snow downwind. Snow melts above 0°C.</p>
  <button class="wide" id="save">Save snow &amp; weather</button>
  <button class="wide" id="restore">Restore saved conditions</button>
  <p id="notice" role="status"></p></section>
  <section hidden>${sliders(rows.slice(11))}<button class="wide" id="play"></button>
   <label>Graphics quality<select id="quality"><option>Performance</option><option selected>Balanced</option><option>Ultra</option></select></label>
   <div class="info" id="stats"></div><button class="wide" id="reset">${icon(RotateCcw)}Return to trailhead</button>
  </section></div></aside>
 <aside class="panel glass" id="camera" hidden><header>Camera${button('closeC','Close camera',X)}</header>
 <div class="scroll">${cameras.map((n,i)=>button('cam'+i,n,[PersonStanding,Eye,Clapperboard][i],n)).join('')}
 ${sliders([['fov','Field of view',35,85,1],['cineRate','Flyover speed',.25,3,.25]])}
 </div></aside>
 <aside class="panel glass" id="help" hidden><header>Controls${button('closeH','Close controls',X)}</header><div class="scroll">${help.map(([k,t])=>`<div class="row">${t}<kbd>${k}</kbd></div>`).join('')}</div></aside>`
 const panels=['environment','help','camera']
 const close=()=>panels.forEach(id=>$(id).hidden=true)
 const toggle=id=>{const open=$(id).hidden;close();$(id).hidden=!open}
 $('edit').onclick=()=>toggle('environment');$('view').onclick=()=>toggle('camera')
 $('keys').onclick=()=>toggle('help')
 for(const k of ['closeE','closeH','closeC'])$(k).onclick=close
 $('sound').onclick=toggleSound
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 for(const action of ['save','restore'])$(action).onclick=async()=>{
  $('save').disabled=$('restore').disabled=true
  try{$('notice').textContent=await save(action)}catch{$('notice').textContent='Browser storage unavailable.'}
  finally{$('save').disabled=$('restore').disabled=false}
 }
 $('reset').onclick=()=>{reset();close()}
 $('play').onclick=()=>s.paused=!s.paused
 $('quality').onchange=e=>{s.quality=e.target.selectedIndex;resize()}
 function choose(i){s.tool=tools[i];input.paint=false;close()}
 tools.forEach((n,i)=>$('tool'+i).onclick=()=>choose(i))
 cameras.forEach((n,i)=>$('cam'+i).onclick=()=>{mode(n);if(i!==2)close()})
 names.forEach((n,i)=>$('pre'+i).onclick=()=>{s.paused=false;c.select(n)})
 const tabs=Array.from(root.querySelectorAll('section'))
 function tab(i){tabs.forEach((el,k)=>{el.hidden=i!==k;$('tab'+k).classList.toggle('active',i===k)})}
 tabs.forEach((_,i)=>$('tab'+i).onclick=()=>tab(i));tab(0)
 rows.forEach(([k])=>$('s'+k).oninput=e=>c.set(k,+e.target.value))
 for(const k of ['fov','cineRate'])$('s'+k).oninput=e=>s[k]=+e.target.value
 const stick=$('stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return
  const b=stick.getBoundingClientRect()
  input.mx=clamp((e.clientX-b.x-b.width*.5)/35,-1,1)
  input.mz=clamp((e.clientY-b.y-b.height*.5)/35,-1,1)
  stick.firstChild.style.transform='translate('+input.mx*27+'px,'+input.mz*27+'px)'
 }
 stick.onlostpointercapture=()=>{input.mx=input.mz=0;stick.firstChild.style.transform=''}
 $('leap').onpointerdown=()=>input.jump=true
 const ticks=document.createDocumentFragment()
 for(let i=-18;i<=90;i++){
  const el=document.createElement('span');el.style.left=i*13+'px'
  if(i%9===0)el.innerText=['N','NE','E','SE','S','SW','W','NW'][(i/9+8)%8]
  ticks.append(el)
 }
 $('ruler').append(ticks)
 function key(code){
  if(code==='Escape'){close();root.classList.remove('hidden');choose(0)}
  if(code==='KeyH')root.classList.toggle('hidden')
  if(code==='KeyE')toggle('environment')
  if(code==='Slash')toggle('help')
  if(/^Digit[1-4]$/.test(code))choose(+code.slice(-1)-1)
 }
 const write=(id,html)=>{const el=$(id);if(el.dataset.last!==html){el.innerHTML=html;el.dataset.last=html}}
 let last=-1000
 function update(now){
  $('ruler').style.transform='translateX('+(-s.heading*2.6)+'px)'
  if(now-last<95)return
  last=now
  write('sound',icon(s.sound?Volume2:VolumeX,19))
  write('full',icon(document.fullscreenElement?Minimize:Maximize,19))
  write('forecast',icon(symbols[names.indexOf(c.name)]||Snowflake,24)+c.name)
  write('readings',icon(Clock3,15)+time(c.time)+'<i></i>'+icon(Thermometer,15)+Math.round(c.temp)+'°C<i></i>'+icon(Wind,16)+Math.round(c.wind)+' km/h')
  write('fps',s.fps?s.fps+' <small>FPS</small>':'')
  write('play',icon(s.paused?Play:Pause)+(s.paused?'Resume weather':'Pause weather'))
  write('depthRead','Snow underfoot <b>'+Math.round(s.localDepth*100)+' cm</b>')
  write('stats','Frame rate <b>'+s.fps+' fps</b><br>Triangles <b>'+(s.triangles/1e6).toFixed(2)+' M</b>')
  for(const [list,prefix,current] of [[names,'pre',c.name],[tools,'tool',s.tool],[cameras,'cam',s.camera]])
   list.forEach((n,i)=>$(prefix+i).setAttribute('aria-pressed',String(n===current)))
  $('edit').setAttribute('aria-expanded',!$('environment').hidden)
  $('view').setAttribute('aria-expanded',!$('camera').hidden)
  $('sound').setAttribute('aria-pressed',s.sound)
  for(const [k,,min,max,step,unit] of [...rows,['fov','',35,85,1,'°'],['cineRate','',.25,3,.25,'×']]){
   const el=$('s'+k),v=c[k]??s[k]
   if(!el.matches(':active'))el.value=v
   el.style.setProperty('--pct',(v-min)/(max-min)*100+'%')
   $('v'+k).textContent=typeof unit==='function'?unit(v):+(Math.round(v/step)*step).toFixed(2)+unit
  }
 }
 return {update,key,close}
}

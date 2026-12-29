import * as T from 'three'
import {Survey,height,clamp,mix,dist,base} from './sim.js'
import {sky,terrain,debris,lighting,vec} from './world.js'
import {rover,station,sites} from './models.js'
import {post,dust,tracks} from './effects.js'
import {el,hud,panel} from './hud.js'
const renderer=new T.WebGLRenderer({canvas:el('scene'),powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.075,3600)
scene.background=new T.Color(0x010207)
const opt={sensitivity:7,fx:true,quality:true,mirror:true}
let s=new Survey(),keys={},view=0,orbit=0,lift=0,dragging=false,follow=0,camY=3.56,tilt=0,scale=0,shoulder=1
const light=lighting(scene,renderer),stars=sky(scene),ground=terrain(scene),car=rover(scene),mirror=station(scene),poi=sites(scene),trail=tracks(scene),particles=dust(scene),render=post(renderer)
debris(scene)
function resize(){
 scale=opt.quality?Math.min(1.5,devicePixelRatio,Math.sqrt(2800000/(innerWidth*innerHeight))):.72
 renderer.setPixelRatio(scale);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight
 const earth=stars.userData.earth,narrow=clamp((1-camera.aspect)*2)
 earth.position.set(.175-.059*narrow,.21-.012*narrow,-1).normalize().multiplyScalar(2350);earth.scale.setScalar(604-255*narrow)
}
resize();addEventListener('resize',resize)
function menu(screen){
 keys={}
 if(screen==='restart'){s=new Survey();trail.reset();shoulder=1;view=orbit=lift=follow=tilt=0;camY=3.56;screen=''}
 s.screen=screen;panel(s,opt,menu)
 if(!screen)resize()
}
function pause(){
 if(!s.screen)menu('pause')
 else if(!['won','lost'].includes(s.screen))menu('')
}
function cycle(){
 if(s.screen)return
 view=(view+1)%4;orbit=lift=0;s.say(['Chase camera','Cockpit camera','Survey camera','Orbital camera'][view],1.55)
}
el('modal').oncancel=e=>{e.preventDefault();pause()}
el('camera').onclick=cycle;el('pause').onclick=pause;el('tune').onclick=()=>menu('settings')
function press(code){
 if(s.screen)return
 keys[code]=true
 if(code==='Escape'||code==='KeyP')pause()
 if(code==='KeyC')cycle()
 if(code==='KeyT')menu('settings')
 if(code==='KeyF')s.ping()
 if(code==='KeyE'){s.interact();if(s.screen)menu(s.screen)}
}
addEventListener('keydown',e=>{
 if(!s.screen&&e.code==='Escape')e.preventDefault()
 if(!s.screen&&['Space','KeyW','KeyS','KeyA','KeyD'].includes(e.code))e.preventDefault()
 if(!e.repeat)press(e.code)
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('blur',()=>{keys={};dragging=false})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.active&&!s.screen)pause()})
el('scene').onpointerdown=e=>{dragging=true;e.target.setPointerCapture(e.pointerId)}
el('scene').onpointermove=e=>{if(dragging){orbit-=e.movementX*.005;lift=clamp(lift+e.movementY*.004,-.21,.86)}}
el('scene').onlostpointercapture=()=>dragging=false
document.querySelectorAll('#touch button').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.key)}
 b.onlostpointercapture=()=>keys[b.dataset.key]=false
})
function updateCamera(dt){
 if(!dragging&&s.speed>.6){orbit*=Math.exp(-4*dt);lift*=Math.exp(-4*dt)}
 const damp=1-Math.exp(-dt*opt.sensitivity)
 follow=mix(follow,s.yaw,damp)
 const angle=(view===1?s.yaw:follow)+orbit,sn=Math.sin(angle),cs=Math.cos(angle)
 const radius=[9.06,-1.65,14,18][view]*Math.max(1,Math.min(1.46,.9/camera.aspect))
 const h=[3.56,1.93,8.4,36][view]
 shoulder=mix(shoulder,s.active?0:1,damp)
 const offset=view===0?1.68*shoulder*clamp((camera.aspect-.51)*2):0
 const x=s.x-sn*radius*Math.cos(lift)+offset*cs,z=s.z+cs*radius*Math.cos(lift)+offset*sn
 const floor=height(x,z)+.7,ideal=s.y+h+radius*Math.sin(lift)
 camY=Math.max(floor,mix(camY,Math.max(floor,ideal),view===1?1:damp))
 tilt=mix(tilt,s.pitch,damp)
 camera.position.set(x,camY,z)
 const pitch=[.095,.063,.39,1.078][view]+Math.atan2(Math.max(0,camY-ideal),Math.abs(radius))+lift*.81-tilt*(view===1?.78:.21)
 camera.rotation.set(-pitch,-angle+Math.atan2(offset,radius) * (view===0?1:0),s.roll*(view===1?.45:.034),'YXZ')
 camera.fov=(view===1?71:54)+clamp(s.speed/17)*9
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 stars.position.copy(camera.position)
}
let last=performance.now(),elapsed=0,previous=-100,painted=false
function frame(t){
 const dt=Math.min(.12,Math.max(0,(t-last)*.001));last=t
 if(!s.screen&&(!painted||s.active||Object.values(keys).some(Boolean)||dragging||t-previous>90||s.life||s.scan||Math.abs(camY-s.y-[3.56,1.93,8.4,36][view])>.01)){
 previous=t;elapsed+=dt
 while(elapsed>=1/90){s.tick(1/90,keys);elapsed-=1/90}
 if(s.screen)menu(s.screen)
 ground(s.x,s.z);light(vec(s.x,s.y,s.z));car(s,view===1);poi(s)
 mirror(opt.mirror&&dist(s,base)<54,camera)
 updateCamera(dt);trail.update(s);particles(s,dt,camera);hud(s,camera,t);render(scene,camera,s,opt,t)
 if(!painted){painted=true;el('loading').remove()}
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

import * as T from 'three'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Curve3,Path3D} from '@babylonjs/core/Maths/math.path'
import {Weather,Snowpack,clamp} from './snow.js'
import {atmosphere,optics} from './atmosphere.js'
import {terrain} from './terrain.js'
import {Obstacles,village} from './village.js'
import {forest} from './forest.js'
import {hikers} from './hikers.js'
import {particles} from './effects.js'
import {checkpoint} from './persistence.js'
import {interfaceUI} from './ui.js'
import './style.css'

const canvas=document.querySelector('#world'),loader=document.querySelector('#loading')
const V=T.Vector3
async function start(){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.info.autoReset=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.065,2600)
 const weather=new Weather(),snow=new Snowpack(),blocks=new Obstacles(),env=atmosphere(scene)
 const field=terrain(scene,env,snow)
 const trees=forest(scene,env,snow,blocks)
 const villageFX=village(scene,env,snow,blocks)
 const fx=particles(scene,env,villageFX.vents)
 const actors=await hikers(scene,snow,blocks,fx)
 const p=actors.player
 const contact=Array.from({length:4},()=>new T.Vector3());env.set({contact})
 const settings={camera:'Third person',tool:'Explore',quality:1,sound:false,yaw:0,pitch:.063,distance:5.45,paused:false,
  fps:0,triangles:0,cineRate:1,fov:61}
 const keys=new Set(),mouse=new T.Vector2(),ray=new T.Raycaster()
 const input={drag:false,paint:false,over:false,jump:false,mx:0,mz:0}
 const cursor=new T.Mesh(new T.RingGeometry(.976,1,80),new T.MeshBasicMaterial({color:0xffca76,transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide}))
 cursor.rotation.x=-Math.PI/2;cursor.renderOrder=75;scene.add(cursor)
 const orbit=new Path3D(Curve3.CreateCatmullRomSpline([
  [0,3,6],[-4,6,2],[-8,9,-9],[-1,12,-23],[11,15,-17],[14,10,-6],[9,6,5]
 ].map(v=>new Vector3(...v)),32,true).getPoints())
 const origin=new V(),focus=new V()
 let film=0,tick=0,last=0,count=0,total=0
 function updateView(dt){
  const {yaw,pitch,distance}=settings
  const first=settings.camera==='First person',cine=settings.camera==='Cinematic'
  p.root.visible=!first
  const aspect=camera.aspect
  const height=p.y+p.lift+(first?1.64:1.93)
  focus.set(p.x,height,p.z)
  camera.fov=settings.fov;camera.updateProjectionMatrix()
  if(cine){
   film=(film+dt*.024*settings.cineRate)%1
   const pt=orbit.getPointAt(film)
   camera.position.set(p.x+pt.x,p.y+pt.y,p.z+pt.z)
   camera.position.y=Math.max(camera.position.y,snow.height(camera.position.x,camera.position.z)+1.5)
   camera.lookAt(p.x,p.y+1.2,p.z-1.7)
  }else{
   const dir=new V(Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
   camera.position.copy(focus)
   if(!first){
    const d=distance*(aspect<.9?1.25:1)
    let t=.32
    for(;t<d;t+=.12){
     const x=p.x-dir.x*t,z=p.z-dir.z*t
     if(blocks.hit(x,z,.055)&&height-dir.y*t<snow.height(x,z)+4)break
    }
    const arm=Math.min(t,d)
    camera.position.y-=Math.max(0,1-arm/5.45)*1.16
    camera.position.addScaledVector(dir,-arm)
    p.root.visible=arm>1.12
    const {x,z}=camera.position
    camera.position.y=Math.max(camera.position.y,snow.height(x,z)+.27)
   }
   camera.lookAt(camera.position.clone().add(dir))
  }
  camera.updateMatrixWorld()
 }
 function paint(dt){
  cursor.visible=false
  if(!input.over||settings.tool==='Explore')return
  ray.setFromCamera(mouse,camera)
  const point=new V()
  for(let t=.25;t<15;t+=.05){
   ray.ray.at(t,point)
   if(point.y>snow.height(point.x,point.z))continue
   const {x,z}=point,gust=settings.tool==='Gust'
   cursor.visible=true;cursor.position.copy(point)
   const rad=gust?3.5:.83,attr=cursor.geometry.attributes.position
   cursor.scale.set(rad,rad,1)
   for(let i=0;i<attr.count;i++){
    attr.setZ(i,snow.height(x+attr.getX(i)*rad,z-attr.getY(i)*rad)-point.y+.013)
   }
   attr.needsUpdate=true
   if(input.paint){
    snow.brush(x,z,settings.tool,dt,weather.angle*Math.PI/180)
    if(gust)env.gust.set(x,z,1,weather.elapsed)
    if(Math.random()<.48)fx.step(x,point.y,z,snow.snow(x,z),false)
   }
   break
  }
 }
 function mode(name){
  settings.camera=name;film=0
  if(name==='First person')settings.pitch=.04
  if(name==='Third person')settings.pitch=.063
 }
 function toggleSound(){settings.sound=fx.audio.toggle()}
 function resize(){
  const quality=settings.quality
  const ratio=Math.min([.78,1,1.6][quality],devicePixelRatio,Math.sqrt([1040000,2250000,4210000][quality]/(innerWidth*innerHeight)))
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  env.set({level:[.45,1,1.4][quality]})
  post.resize(canvas.width,canvas.height,quality===2)
  const m=env.sun.shadow
  const w=[1024,2048,4096][quality]
  if(m.mapSize.x!==w){m.mapSize.set(w,w);m.map?.dispose();m.map=null}
 }
 function reset(){
  p.x=p.z=p.lift=p.vy=0;p.y=snow.height(0,0);p.yaw=Math.PI;p.landed=true
  settings.yaw=0;settings.distance=5.45;settings.fov=61;mode('Third person')
 }
 env.update(weather,origin,0)
 const post=optics(renderer,camera,env)
 resize()
 const ui=interfaceUI({settings,weather,input,mode,toggleSound,resize,reset,save:action=>checkpoint(action,snow,weather)})
 window.addEventListener('resize',resize)
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(e.target.matches('select,input')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))return
  if(e.code==='Space')e.preventDefault()
  if(!e.repeat){
   if(e.code==='Space')input.jump=true
   if(e.code==='KeyV')mode(settings.camera==='First person'?'Third person':'First person')
   if(e.code==='KeyC')mode(settings.camera==='Cinematic'?'Third person':'Cinematic')
   if(e.code==='KeyM')toggleSound()
   if(e.code==='KeyR')reset()
   ui.key(e.code)
  }
  keys.add(e.code)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{keys.clear();input.paint=input.drag=false;input.mx=input.mz=0})
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 function coords(e){mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);input.over=true}
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);coords(e);ui.close()
  input.paint=settings.tool!=='Explore'&&e.button===0;input.drag=!input.paint
  if(input.drag&&settings.camera==='Cinematic')mode('Third person')
 })
 canvas.addEventListener('pointerup',()=>{input.drag=input.paint=false})
 canvas.addEventListener('pointercancel',()=>{input.drag=input.paint=false})
 canvas.addEventListener('pointerleave',()=>{input.over=false})
 canvas.addEventListener('pointermove',e=>{
  coords(e)
  if(input.drag){
   settings.yaw+=e.movementX*.005
   settings.pitch=clamp(settings.pitch+e.movementY*.004,-.56,1.31)
  }
 })
 canvas.addEventListener('wheel',e=>{
  if(settings.camera==='Third person')settings.distance=clamp(settings.distance+e.deltaY*.004,2.1,10)
  else settings.fov=clamp(settings.fov+e.deltaY*.04,35,85)
 },{passive:true})
 function frame(now){
  const raw=last?(now-last)*.001:.016,dt=clamp(raw,.001,.08),sim=settings.paused?0:dt*weather.speed
  last=now
  // Exclude shader compilation and initial texture uploads from the steady frame counter.
  if(frameN>=4){count++;total+=raw}
  if(total>.6&&count>3){settings.fps=Math.round(count/total);count=total=0}
  weather.advance(sim)
  tick+=sim
  if(tick>=.23||Math.abs(weather.depth*.01-snow.depth)>.001){snow.tick(weather,tick);tick=0}
  weather.needles=snow.needles;env.set({canopy:new T.Vector4(...snow.canopy)})
  const key=k=>Number(keys.has(k)),u=key('KeyW')-key('KeyS')-input.mz,v=key('KeyD')-key('KeyA')+input.mx
  settings.yaw+=dt*1.9*(key('ArrowRight')-key('ArrowLeft'))
  settings.pitch=clamp(settings.pitch+dt*(key('ArrowDown')-key('ArrowUp')),-.56,1.31)
  const a=settings.yaw
  actors.update(dt,{x:u*Math.sin(a)+v*Math.cos(a),z:-u*Math.cos(a)+v*Math.sin(a),sprint:!!(key('ShiftLeft')||key('ShiftRight'))},input.jump)
  input.jump=false;updateView(dt)
  actors.list.forEach((actor,i)=>contact[i].set(actor.x,actor.z,Math.max(0,1-actor.lift*2)))
  paint(dt);field.update(p.x,p.z)
  trees(p.x,p.z,settings.quality)
  origin.set(p.x,p.y,p.z);env.update(weather,origin,sim);villageFX.update(weather.elapsed);fx.update(weather,canvas.height,p)
  renderer.info.reset()
  if(!(frameN++%[6,3,1][settings.quality])){
   fx.hide(true);field.reflect(renderer,camera);fx.hide(false)
  }
  post.render(scene)
  settings.triangles=renderer.info.render.triangles;settings.localDepth=snow.snow(p.x,p.z)
  settings.heading=(Math.atan2(-camera.matrixWorld.elements[8],camera.matrixWorld.elements[10])*180/Math.PI+360)%360
  ui.update(now)
  if(frameN===1){loader.remove();document.body.dataset.ready='yes'}
  requestAnimationFrame(frame)
 }
 let frameN=0
 if(location.search.includes('qa'))window.qa={p,actors,settings,weather,snow,camera,env,renderer,blocks}
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);loader.lastElementChild.textContent='Unable to load the valley. Use a WebGL 2 browser and reload.'})

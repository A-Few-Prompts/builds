import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {clamp,smooth} from './snow.js'
const V=T.Vector3,Q=T.Quaternion,wp=n=>n.getWorldPosition(new V())
function align(joint,child,target){
 const at=wp(joint),q=joint.parent.getWorldQuaternion(new Q())
 const delta=new Q().setFromUnitVectors(wp(child).sub(at).normalize(),target.clone().sub(at).normalize())
 joint.quaternion.premultiply(q.clone().invert().multiply(delta).multiply(q))
 joint.updateMatrixWorld(true)
}
// Analytic two-link solve, preserving the blended ankle's world orientation.
function legIK([hip,knee,foot],snow,forward,weight,sole){
 const a=wp(hip),b=wp(knee),c=wp(foot),goal=c.clone()
 const surface=snow.height(c.x,c.z),sink=Math.min(.134,snow.snow(c.x,c.z)*.43)
 const reach=surface-sink+sole-c.y
 const k=weight*smooth(-.2,-.02,reach)
 if(k<.001)return
 goal.y+=clamp(reach,-.12,.18)*k
 const normal=new V(snow.height(c.x-.11,c.z)-snow.height(c.x+.11,c.z),.22,snow.height(c.x,c.z-.11)-snow.height(c.x,c.z+.11)).normalize()
 const orientation=foot.getWorldQuaternion(new Q())
 const line=goal.clone().sub(a),l1=b.distanceTo(a),l2=c.distanceTo(b)
 const d=clamp(line.length(),.05,l1+l2-.0001),u=(d*d+l1*l1-l2*l2)/(2*d)
 line.normalize()
 const plane=b.clone().sub(a);plane.addScaledVector(line,-plane.dot(line))
 if(plane.length()<.024)plane.copy(forward)
 const desired=a.clone().addScaledVector(line,u).addScaledVector(plane.normalize(),Math.sqrt(Math.max(0,l1*l1-u*u)))
 align(hip,knee,desired);align(knee,foot,goal)
 const tilt=new Q().setFromUnitVectors(new V(0,1,0),normal)
 orientation.premultiply(new Q().slerp(tilt,k*.49))
 foot.quaternion.copy(knee.getWorldQuaternion(new Q()).invert().multiply(orientation))
}
// Route around trunks, boulders and buildings on a one-metre navigation grid.
export function route(from,to,blocked){
 const seen=new Set(),open=[],costs=new Map()
 const push=(x,z,c,parent)=>{
  const key=x+z*512
  if(seen.has(key)||(costs.get(key)??Infinity)<=c)return
  costs.set(key,c)
  open.push({x,z,c,key,parent,f:c+Math.hypot(x-to[0],z-to[1])})
 }
 push(Math.round(from.x),Math.round(from.z),0,null)
 while(open.length&&seen.size<2800){
  let b=0
  for(let i=1;i<open.length;i++)if(open[i].f<open[b].f)b=i
  let p=open[b];open[b]=open.at(-1);open.pop()
  if(seen.has(p.key))continue
  seen.add(p.key)
  if(Math.hypot(p.x-to[0],p.z-to[1])<1.25){
   const path=[]
   while(p.parent){path.unshift(p);p=p.parent}
   return path
  }
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   if(!x&&!z||blocked.hit(p.x+x,p.z+z,.42)||blocked.hit(p.x+x*.5,p.z+z*.5,.34))continue
   push(p.x+x,p.z+z,p.c+Math.hypot(x,z),p)
  }
 }
 return []
}
export async function hikers(scene,snow,blocks,effects){
 const loader=new GLTFLoader()
 const [first,second]=await Promise.all(['rowan','sage'].map(n=>loader.loadAsync('./'+n+'.glb')))
 const list=[]
 function create(asset,x,z,waypoints){
  const root=clone(asset.scene);root.traverse(o=>{if(o.isMesh){
   o.castShadow=o.receiveShadow=true;o.frustumCulled=false
   if(o.material.map)o.material.map.anisotropy=4
  }})
  scene.add(root)
  const mixer=new T.AnimationMixer(root)
  const actions=['Idle','Walking','Running'].map(n=>mixer.clipAction(T.AnimationClip.findByName(asset.animations,n)).play())
  const legs=['Left','Right'].map(side=>['UpLeg','Leg','Foot'].map(part=>root.getObjectByName('mixamorig'+side+part)))
  const a={root,mixer,actions,legs,x,z,y:snow.height(x,z),vy:0,lift:0,yaw:Math.PI,waypoints,stage:0,
   path:[],wait:0,speed:0,phase:.29,landed:true,sole:asset===first?.154:.14}
  list.push(a);return a
 }
 const player=create(first,0,0)
 create(second,1.7,-14,[[3,-9],[2,-23],[-9,-30],[-28,-39],[-34,-49],[1,-24]])
 create(first,-13,-23,[[-25,-17],[-34,-47],[5,-36],[14,-33]])
 create(second,17,-29,[[8,-25],[21,-39],[25,-24],[6,-23]])
 for(let i=1;i<=13;i++)snow.stamp(i%2?.135:-.135,.57*i,Math.PI+(i%2?-.09:.09))
 function stamp(a,leg,force){
  const foot=wp(a.legs[leg][2])
  const x=foot.x+.04*Math.sin(a.yaw),z=foot.z+.04*Math.cos(a.yaw),y=snow.height(x,z)
  const depth=snow.snow(x,z)
  snow.stamp(x,z,a.yaw+(leg?-.09:.09),force)
  effects.step(x,y,z,depth,a===player)
 }
 function update(dt,move,jump){
  for(const a of list){
   let dx=move.x,dz=move.z,speed=move.sprint?4.92:2.08
   if(a!==player){
    a.wait-=dt
    if(!a.path.length&&a.wait<=0){
     a.path=route(a,a.waypoints[a.stage++%a.waypoints.length],blocks);a.wait=2
    }
    dx=dz=0
    const p=a.path[0]
    if(p){
     dx=p.x-a.x;dz=p.z-a.z
     if(Math.hypot(dx,dz)<.29){a.path.shift();if(!a.path.length)a.wait=3.7}
    }
    speed=1.52
   }
   if(a===player&&jump&&a.landed){a.vy=4.65;a.landed=false}
   const depth=snow.snow(a.x,a.z),d=Math.hypot(dx,dz)
   let delta=0
   if(d>.001){
    const goal=Math.atan2(dx,dz),da=goal-a.yaw
    a.yaw+=Math.atan2(Math.sin(da),Math.cos(da))*(1-Math.exp(-dt*13))
    const travel=speed*dt/(1+depth*.78)
    const ux=dx/d*travel,uz=dz/d*travel
    let x=a.x,z=a.z
    if(!blocks.hit(x+ux,z))x+=ux
    if(!blocks.hit(x,z+uz))z+=uz
    delta=Math.hypot(x-a.x,z-a.z)
    a.x=x;a.z=z
    if(a!==player&&delta<travel*.21){a.path=[];a.wait=.35}
   }
   a.speed+=(delta/Math.max(.0001,dt)-a.speed)*(1-Math.exp(-dt*11))
   let land=false
   if(!a.landed){
    a.vy-=11.6*dt;a.lift+=a.vy*dt
    if(a.lift<=0){a.lift=a.vy=0;land=a.landed=true}
   }
   const [idle,walk,run]=a.actions,active=smooth(.02,1.1,a.speed),fast=smooth(2.1,3.72,a.speed)
   idle.weight=1-active;walk.weight=active*(1-fast);run.weight=active*fast
   // Both clips contact near 26% (left) and 76% (right). Drive one phase
   // from actual displacement, so a speed blend cannot cross the legs.
   const prev=a.phase,phase=prev+delta/(1.56+1.16*fast)
   const contact=prev<.26&&phase>=.26?0:prev<.76&&phase>=.76?1:-1
   a.phase=phase%1
   for(const action of [walk,run]){
    action.timeScale=0;action.time=a.phase*action.getClip().duration
   }
   a.mixer.update(dt)
   const floor=snow.height(a.x,a.z)-Math.min(.15,depth*.42)
   a.y+=(floor-a.y)*(1-Math.exp(-dt*21))
   a.root.position.set(a.x,a.y+a.lift-active*(.038+.015*fast),a.z);a.root.rotation.y=a.yaw
   if(!a.landed){
    a.legs[0][0].rotateX(-.48*a.lift)
    a.legs[1][1].rotateX(.72*a.lift)
   }
   a.root.updateMatrixWorld(true)
   if(a.landed){
    const forward=new V(Math.sin(a.yaw),0,Math.cos(a.yaw))
    for(const leg of a.legs)legIK(leg,snow,forward,1,a.sole)
    if(land){stamp(a,0,1.3);stamp(a,1,1.3)}
    else if(contact!==-1)stamp(a,contact,1)
   }
  }
 }
 return {player,list,update}
}

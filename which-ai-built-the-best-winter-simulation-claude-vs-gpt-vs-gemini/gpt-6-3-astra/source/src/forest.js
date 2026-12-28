import * as T from 'three'
import {rng,clamp,pathX,lake,huts,smooth} from './snow.js'
import {common} from './atmosphere.js'
const tau=Math.PI*2
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function texture(ctx){
 const m=new T.CanvasTexture(ctx.canvas);m.anisotropy=4
 return m
}
// R encodes intercepted snow, G local occlusion, B needle reflectance.
function foliage(){
 const r=rng(177)
 const ctx=canvas(768,384)
 function line(x,y,u,v,w,col){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
 }
 function color(a,b,c){return 'rgb('+Math.floor(a)+','+Math.floor(b)+','+Math.floor(c)+')'}
 ctx.lineCap='round'
 const sprigs=[]
 for(let i=0;i<154;i++){
  const a=r(),x=14+655*a,y=80+133*Math.sin(a*1.93)+r()*26
  const len=(.46+.54*r())*(1-.59*a)
  const m=x+(60+100*r())*len,n=y+(-85+263*r())*len
  sprigs.push([x,y,m,n,len])
  line(x,y,m,n,9*len,color(0,48,44))
 }
 for(const [x,y,m,n,len] of sprigs.sort((a,b)=>b[3]-a[3])){
  const shade=48+r()*94
  for(let i=0;i<33;i++){
   const a=i/32,u=x+(m-x)*a,v=y+(n-y)*a,l=(34+r()*43)*len*(1-a*.5)
   const p=u+l*(.28+r()),q=v+l*(r()-.23)
   const col=color(0,shade,40+94*r())
   line(u,v,p,q,4*len,col)
   for(let j=0;j<6;j++){
    const t=r(),xx=u+(p-u)*t,yy=v+(q-v)*t
    line(xx,yy,xx+len*(r()*37-11),yy+len*(r()*47-6),1.7,color(0,shade+r()*70,r()*162))
   }
  }
  if(n>y+70&&r()<.8)continue
  const snow=.6+.4*r()
  for(let i=0;i<22;i++){
   const a=i/22,u=x+(m-x)*a,v=y+(n-y)*a-4
   const radius=(18+24*r())*len*(1-.56*a)
   const grad=ctx.createLinearGradient(u,v-radius,u,v+radius)
   grad.addColorStop(0,color(255*snow,245,95));grad.addColorStop(.52,color(235*snow,196,88));grad.addColorStop(1,color(158*snow,96,77))
   ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(u,v,radius*1.21,radius,-.25,0,tau);ctx.fill()
  }
 }
 const full=canvas(384,896)
 full.fillStyle='rgb(2,65,49)';full.fillRect(186,30,12,866)
 for(let j=0;j<52;j++){
  const p=j/52,w=(.91-p*.79)*183
  for(const sign of [-1,1]){
   full.save();full.translate(192,761-750*p);full.scale(sign,1)
   full.rotate((r()-.45)*.43-p*.48)
   full.drawImage(ctx.canvas,0,-.16*w,w*(.47+r()*.67),w*.65)
   full.restore()
  }
 }
 return [texture(ctx),texture(full)]
}
function pine(detail){
 const p=[],tex=[],indices=[],colors=[],r=rng(256)
 function plane(points,c){
  const k=p.length/3
  p.push(...points.flat());tex.push(0,1,1,1,1,0,0,0)
  for(let i=0;i<4;i++)colors.push(c,c,c)
  indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 if(detail){
  for(let j=0;j<19;j++){
   const t=j/19,h=.135+t*.85,n=7-Math.floor(t*3),start=r()*tau
   for(let i=0;i<n;i++){
    const a=start+i/n*tau+r()*.46,l=(.218-.16*t)*(.72+.48*r())
    const y=h+r()*.039,c=.59+.27*r()+.17*t
    const point=(u,v,w)=>[l*(Math.sin(a)*u+Math.cos(a)*w),y+v*l,l*(Math.cos(a)*u-Math.sin(a)*w)]
    const bend=-.05+.42*t+(r()-.38)*.48
    plane([point(-.05,.17,0),point(1,bend,0),point(1,bend-.63,0),point(-.05,-.49,0)],c)
    plane([point(0,.032,-.23),point(1,bend-.08,-.28),point(1,bend-.44,.29),point(0,-.04,.27)],c)
   }
  }
 }else{
  for(let i=0;i<3;i++){
   const x=Math.sin(i*Math.PI/3)*.233,z=Math.cos(i*Math.PI/3)*.233
   plane([[-x,1,-z],[x,1,z],[x,0,z],[-x,0,-z]],.82)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data,n] of [['position',p,3],['uv',tex,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
 g.setIndex(indices);g.computeVertexNormals();return g
}
export function forest(scene,env,snow,obstacles){
 const r=rng(546),textures=foliage()
 const detailed=pine(true),distant=pine(false)
 const materials=textures.map((map,j)=>{
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.36,vertexColors:true})
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,env.uniforms)
   s.vertexShader=common+'uniform vec4 canopy; varying float capLoad;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`
    vec3 objectNormal=normalize(vec3(position.x,.126,position.z));
   `).replace('#include <begin_vertex>',`
    vec3 transformed=position;
    vec2 w=instanceMatrix[3].xz;
    vec2 branch=normalize((mat3(instanceMatrix)*position).xz+vec2(.0001));
    capLoad=mix(branch.x>0.?canopy.y:canopy.w,branch.y<0.?canopy.x:canopy.z,abs(branch.y));
    float gust=gustAt.z*max(0.,1.-distance(w,gustAt.xy)*.097);
    float sway=sin(clockT*1.7+dot(w,vec2(.39,.23)))+.31*sin(clockT*4.+position.y*9.);
    transformed.xz+=position.y*position.y*(breeze*.0018*(.6+.4*sway)+vec2(.12,.07)*gust*sway);
   `)
   s.fragmentShader=common+'varying float capLoad;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 t=texture2D(map,vMapUv);
    float coat=smoothstep(max(.035,1.-capLoad),1.27-capLoad,t.r);
    vec3 green=vec3(.013,.052,.048)*(.47+t.b*2.3);
    diffuseColor.rgb=mix(green,vec3(.94,.97,1.)*t.g*(.42+t.g*.64),coat);
    diffuseColor.a=t.a;
   `).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n if(!gl_FrontFacing)normal=-normal;')
  }
  return mat
 })
 const blocks=new Map()
 function add(x,z,h){
  const y=snow.sample(x,z)
  const key=Math.floor(x/16)+256*Math.floor(z/16)
  if(!blocks.has(key))blocks.set(key,[])
  blocks.get(key).push({x,z,y,h,a:r()*tau,w:(1.02+.33*r())*h})
  if(Math.abs(x)<120&&Math.abs(z)<120){
   obstacles.add(x,z,.015*h+.12)
   snow.shelter(x,z,h*.21,.71)
  }
 }
 for(let i=0;i<6300;i++){
  const x=(r()-.5)*346,z=(r()-.5)*346
  if(Math.abs(pathX(z)-x)<3.3||lake(x,z)<1.075||huts.some(([a,b])=>Math.hypot(a-x,b-z)<8.1))continue
  if(z>-30&&z<10&&x>-16&&x<17)continue
  if(z<0&&z>-47&&x>-17&&x<13)continue
  if(Math.hypot(x,z)<93&&r()<.42)continue
  add(x,z,3.4+r()**.8*11)
 }
 for(const t of [[-5.4,-2,9.1],[-7.9,-5,12],[-6.5,-8,5],[-12,-8.1,8],[-4.4,-6.7,4],[-4.6,-1,2.5],[-4.2,4.9,12],[5.7,1,10],[6.6,-2,7],[14,-5,11],[17,-8.3,9],[4.5,-22,11],[3,-24,6],[12,-21,16],[16,-19,12],[.8,-33,8],[.3,-28,4],[-2,-38,12],[-14,-47,14],[8,8,11]])add(...t)
 const trunkGeo=new T.CylinderGeometry(.002,.014,1,7).translate(0,.5,0),bark=new T.MeshLambertMaterial({color:0x3a2921})
 const obj=new T.Object3D(),chunks=[]
 for(const list of blocks.values()){
  const leaves=new T.InstancedMesh(distant,materials[1],list.length)
  const trunks=new T.InstancedMesh(trunkGeo,bark,list.length)
  leaves.receiveShadow=true
  list.forEach(({x,y,z,h,w,a},i)=>{
   obj.position.set(x,y-.24,z);obj.scale.set(w,h,w);obj.rotation.y=a;obj.updateMatrix()
   leaves.setMatrixAt(i,obj.matrix);trunks.setMatrixAt(i,obj.matrix)
  })
  leaves.computeBoundingSphere();leaves.boundingSphere.radius+=1
  chunks.push({leaves,trunks,center:leaves.boundingSphere.center})
  scene.add(leaves,trunks)
 }
 return (x,z,quality)=>{
  for(const {leaves,trunks,center} of chunks){
   const d=Math.hypot(x-center.x,z-center.z)
   const near=d<(quality===0?24:quality===1?39:55)
   leaves.geometry=near?detailed:distant;leaves.material=materials[near?0:1]
   trunks.visible=near;trunks.castShadow=leaves.castShadow=d<46
  }
 }
}

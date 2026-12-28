import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {rng,huts,lake,pathX} from './snow.js'
import {common} from './atmosphere.js'
export class Obstacles{
 cells=new Map()
 add(x,z,r){
  const k=Math.floor(x/4)+512*Math.floor(z/4)
  if(!this.cells.has(k))this.cells.set(k,[])
  this.cells.get(k).push({x,z,r})
 }
 hit(x,z,r=.27){
  if(Math.abs(x)>112||Math.abs(z)>112)return true
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const c=this.cells.get(Math.floor(x/4)+i+512*(Math.floor(z/4)+j))
   if(c&&c.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+r)**2))return true
  }
  return false
 }
}
export function village(scene,env,snow,obstacles){
 const rand=rng(713)
 const cube=new T.BoxGeometry(),log=new T.CylinderGeometry(1,1,1,12),icicle=new T.ConeGeometry(1,1,6)
 const capGeo=new RoundedBoxGeometry(1,1,1,3,.174)
 const raw=new T.IcosahedronGeometry(1,5)
 raw.deleteAttribute('normal');raw.deleteAttribute('uv')
 const stone=mergeVertices(raw)
 const p=stone.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  p.setXYZ(i,x+.095*Math.sin(5*y+z*3),y+.056*Math.cos(x*4+z*5)+.021*Math.sin(x*13+y*8),z+.067*Math.sin(7*x+y*3))
 }
 stone.computeVertexNormals()
 const plain=new T.MeshLambertMaterial(),wood=plain.clone(),ice=plain.clone(),rock=plain.clone()
 const gold=new T.MeshBasicMaterial({color:new T.Color(3.7,1.13,.21)}),iron=new T.MeshLambertMaterial({color:0x292530})
 wood.onBeforeCompile=s=>{
  Object.assign(s.uniforms,env.uniforms)
  s.vertexShader='varying vec3 board;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   board=position;
  `)
  s.fragmentShader=common+'varying vec3 board;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uv=vec2(board.y,board.x+board.z);
   float knot=n2(uv*vec2(9.,2.));
   float grainy=n2(vec2(uv.x*26.,uv.y*35.+3.*knot));
   diffuseColor.rgb*=.49+.61*grainy+.24*knot+.13*sin(uv.y*265.+knot*16.);
  `)
 }
 function snowSurface(mat,exposed){
  mat.customProgramCacheKey=()=>exposed?'rock':'cap'
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,env.uniforms)
   s.vertexShader='varying vec3 topN,place;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    topN=normalize(mat3(instanceMatrix)*normal);
    place=(instanceMatrix*vec4(position,1.)).xyz;
   `)
   s.fragmentShader=common+'varying vec3 topN,place;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 terrainUV=place.xz+place.y*vec2(.65,.9);
    float strata=n2(terrainUV*vec2(5.,12.)+n2(terrainUV*2.));
    float v=.75*n2(terrainUV*3.)+.38*strata+.26*n2(terrainUV*29.)+.17*n2(terrainUV*95.);
    float frost=`+(exposed?'smoothstep(1.17-loadSnow*.91,1.37-loadSnow*.91,topN.y+(v-.7)*.42-dot(topN.xz,breeze)*.009)':'1.')+`;
    diffuseColor.rgb=mix(diffuseColor.rgb*(.23+v*.6),vec3(.78,.87,.99)*(.78+v*.22),frost);
   `)
  }
 }
 snowSurface(rock,true);snowSurface(ice,false)
 const caps=[],batches=new Map(),obj=new T.Object3D(),group=new T.Object3D(),roofs=[],vents=[],lamps=[]
 function piece(geo,mat,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix()
  const m=new T.Matrix4().multiplyMatrices(group.matrix,obj.matrix)
  if(geo===cube&&mat===ice)geo=capGeo
  const key=geo.id+'-'+mat.id+(geo===stone?'-'+Math.floor(x/24)+'-'+Math.floor(z/24):'')
  if(!batches.has(key))batches.set(key,{geo,mat,parts:[]})
  const parts=batches.get(key).parts
  const el={m,col:new T.Color(col).multiplyScalar(mat===wood?.65+rand()*.58:1)}
  parts.push(el);if(mat===ice&&w<5)caps.push({el,original:m.clone()});return el
 }
 function lamp(x,y,z,power){
  piece(log,iron,0xffffff,x,y+.195,z,.15,.06,.15)
  piece(log,iron,0xffffff,x,y-.19,z,.125,.07,.125)
  piece(log,gold,0xffffff,x,y,z,.103,.33,.103)
  piece(icicle,iron,0xffffff,x,y+.26,z,.186,.146,.186)
  for(const i of [-1,1])for(const j of [-1,1])piece(cube,iron,0xffffff,x+i*.085,y,z+j*.085,.018,.38,.018)
  if(power){
   const l=new T.PointLight(0xff9a42,power,6.8,1.7)
   l.position.set(x,y,z).applyMatrix4(group.matrix);scene.add(l);lamps.push([l,power])
  }
 }
 const timber=0x8d5431,trim=0x462b20,sill=0xbd8451
 for(const [id,[x,z,a,size]] of huts.entries()){
  group.position.set(x,1.29,z);group.rotation.y=a;group.scale.setScalar(size);group.updateMatrix()
  const point=(u,v,w)=>new T.Vector3(u,v,w).applyMatrix4(group.matrix)
  for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){
   const p=point(u,0,v);obstacles.add(p.x,p.z,size*.73)
  }
  for(let i=0;i<25;i++){
   const y=i*.263-.44,w=Math.min(7.1,(6.03-y)*2.65)
   if(w<.05)continue
   for(const s of [-1,1]){
    piece(log,wood,timber,0,y,3.08*s,.144,w,.144,0,0,1.571)
    if(y<3.5)piece(log,wood,timber,3.17*s,y,0,.144,6.98,.144,1.571)
   }
  }
  function windowAt(u,v,w,side=false){
   function frame(col,a,b,c,width,h,d,mat=wood){
    if(side)piece(cube,mat,col,u+c,v+b,w+a,d,h,width)
    else piece(cube,mat,col,u+a,v+b,w+c,width,h,d)
   }
   frame(trim,0,0,0,1.55,1.67,.15)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const c=new T.Color(1,.73+.19*(j+1),.85).multiplyScalar(.54+.21*(j+1)+.12*Math.cos(i+j))
    frame(c,i*.398,j*.409,.09,.398,.409,.05,gold)
   }
   for(const s of [-1,1]){
    frame(trim,s*.91,.01,.028,.31,1.37,.09)
    for(let j=-4;j<=4;j++)frame(timber,s*.91,.139*j,.081,.28,.11,.059)
   }
   for(const s of [-1,1]){
    frame(sill,s*.665,0,.12,.12,1.54,.14)
    frame(sill,0,s*.714,.13,1.58,.14,.18)
    frame(trim,s*.211,0,.14,.052,1.32,.05)
    frame(trim,0,.21*s,.14,1.27,.052,.05)
   }
   frame(0xffffff,0,-.61,.25,1.57,.069,.2,ice)
  }
  for(const s of [-1,1]){
   windowAt(s*1.99,1.76,3.25)
   windowAt(3.35,1.76,s*1.57,true)
  }
  windowAt(0,4.36,3.25)
  piece(cube,wood,trim,0,1.49,3.3,1.65,2.55,.15)
  for(let i=-3;i<=3;i++)piece(cube,wood,timber,i*.177,1.51,3.406,.17,2.33,.106)
  piece(cube,gold,0xffffff,0,2.18,3.49,.69,.53,.03)
  piece(cube,wood,trim,0,2.18,3.52,.052,.55,.04)
  piece(cube,wood,trim,0,2.18,3.52,.68,.048,.04)
  piece(log,iron,0xffffff,.44,1.37,3.51,.064,.19,.064,1.57)
  for(let i=0;i<3;i++)piece(cube,wood,trim,0,.32-i*.13,3.89+i*.36,2.41,.22,.58)
  for(const s of [-1,1]){
   const rot=-s*.637
   piece(cube,wood,trim,s*1.99,4.62,0,5.16,.34,8.23,0,0,rot)
   piece(cube,wood,sill,s*1.98,4.63,4.128,5.19,.27,.128,0,0,rot)
   const cap=piece(cube,ice,0xffffff,s*2.03,4.91,0,5.26,.28,8.28,0,0,rot)
   roofs.push({cap,id,side:s>0?1:0,base:cap.m.clone()})
   for(let i=0;i<31;i++){
    const l=rand()**3*.55+.092
    piece(icicle,plain,0xc7dded,s*4.02,3.06-l*.5,rand()*8-4,.024+rand()*.027,l,.043,Math.PI)
   }
   for(let i=0;i<18;i++)piece(log,wood,trim,s*3.86,3.03,-3.96+.465*i,.1,.67,.1,0,0,rot+1.57)
  }
  for(let j=0;j<29;j++){
   const u=(j-14)*.271
   piece(icicle,plain,0xb2ccdf,u,5.94-Math.abs(u)*.74,4.17,.025,.19+.32*Math.abs(Math.sin(j*7.71))**7,.038,Math.PI)
  }
  piece(cube,rock,0x726153,1.81,5.65,-1.28,.87,3.16,.8)
  piece(cube,iron,0xffffff,1.81,7.23,-1.28,1.03,.19,.96)
  vents.push(point(1.81,7.36,-1.28))
  lamp(-.91,2.31,3.72,id===0?13:0)
  for(let row=0;row<5;row++)for(let i=0;i<8-row;i++)
   piece(log,wood,sill,-2.86+i*.28+row*.14,.36+row*.235,3.82,.135,.91,.135,Math.PI/2)
 }
 group.position.set(0,0,0);group.rotation.y=0;group.scale.setScalar(1);group.updateMatrix()
 // Split rail fence follows the winding shoreline.
 let prev
 for(let i=0;i<11;i++){
  const z=3.3-i*2.05,x=-2.85+Math.sin(i*.56)*.94-i*.07,y=snow.height(x,z)
  piece(cube,wood,trim,x,y+.43,z,.18,1.73,.2)
  piece(cube,ice,0xffffff,x,y+1.34,z,.246,.13,.244)
  obstacles.add(x,z,.16)
  if(prev){
   const dx=x-prev.x,dz=z-prev.z,len=Math.hypot(dx,dz),a=Math.atan2(dx,dz)
   for(const h of [.38,.96]){
    const vals=[x-dx*.5,(y+prev.y)*.5+h,z-dz*.5,.092,.137,len+.22]
    const rail=piece(cube,wood,timber,...vals,0,a)
    const slope=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(dx,y-prev.y,dz).normalize())
    rail.m.compose(new T.Vector3(...vals.slice(0,3)),slope,new T.Vector3(.105,.145,len+.19))
    const cover=piece(cube,ice,0xffffff,...vals,0,a)
    cover.m.copy(rail.m);cover.m.elements[13]+=.093
    cover.m.scale(new T.Vector3(1.32,.47,1))
   }
   obstacles.add(x-dx*.5,z-dz*.5,.59)
  }
  prev={x,y,z}
 }
 for(const [x,z] of [[-2.6,-.76],[3.35,-7.6],[-2.71,-14.9],[.7,-29]]){
  const y=snow.height(x,z)
  piece(cube,wood,trim,x,y+.83,z,.16,2.8,.16)
  piece(cube,wood,timber,x+.16,y+2.07,z,.68,.13,.15)
  piece(cube,ice,0xffffff,x+.16,y+2.18,z,.72,.123,.18)
  lamp(x+.36,y+1.76,z,14);obstacles.add(x,z,.15)
 }
 for(let i=0;i<1050;i++){
  const x=rand()*145-72,z=rand()*145-72
  if(Math.abs(pathX(z)-x)<2.45||lake(x,z)<.99||huts.some(([a,b])=>Math.hypot(x-a,z-b)<5.65))continue
  const size=.31+rand()**3*1.69,y=snow.sample(x,z),h=Math.hypot(x,z)<7?size*.62:size
  piece(stone,rock,0x52505a,x,y+.08,z,h*1.16,h*.68,h,rand()*.32,rand()*6,.24)
  if(h>.6)obstacles.add(x,z,h*.73)
  snow.shelter(x,z,h*1.5,.63)
 }
 for(let i=0;i<1200;i++){
  const x=rand()*70-35,z=rand()*70-35
  if(Math.abs(pathX(z)-x)<1.8||lake(x,z)<1.05)continue
  const y=snow.sample(x,z),h=.25+rand()*.56
  for(let k=0;k<6;k++)piece(icicle,plain,0x88673b,x+rand()*.34,y+.26,z+rand()*.26,.014,h*rand()+.35,.011,rand()-.5,0,rand()-.5)
 }
 for(const cap of caps)cap.original.copy(cap.el.m)
 for(const {geo,mat,parts} of batches.values()){
  const batch=new T.InstancedMesh(geo,mat,parts.length)
  parts.forEach((p,i)=>{batch.setMatrixAt(i,p.m);batch.setColorAt(i,p.col);p.index=i;p.batch=batch})
  batch.castShadow=mat!==gold&&geo!==icicle;batch.receiveShadow=true;scene.add(batch)
 }
 return {vents,update(t){
  for(const [lamp,v] of lamps)lamp.intensity=v*(.98+.04*Math.sin(t*7)+.02*Math.sin(t*19))
  for(const {el,original} of caps){
   const f=Math.min(2,snow.needles*1.22)
   el.m.copy(original);el.m.elements[13]+=(f-1)*.054
   el.m.scale(new T.Vector3(1,Math.max(.001,f),1))
   if(!f)el.m.elements[13]=-15
   el.batch.setMatrixAt(el.index,el.m);el.batch.instanceMatrix.needsUpdate=true
  }
  for(const {cap,base,id,side} of roofs){
   const h=snow.roofs[id][side]
   cap.m.copy(base);cap.m.scale(new T.Vector3(1,Math.max(.01,h/.28),1))
   cap.m.elements[13]+=(h-.28)*.5;if(h===0)cap.m.elements[13]=-15;cap.batch.setMatrixAt(cap.index,cap.m);cap.batch.instanceMatrix.needsUpdate=true
  }
 }}
}


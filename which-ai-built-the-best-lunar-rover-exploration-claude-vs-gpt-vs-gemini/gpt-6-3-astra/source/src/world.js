import * as T from 'three'
import {random,noise,height,rocks,clamp,smooth} from './sim.js'
export const vec=(...a)=>new T.Vector3(...a)
export const rng=random(1087)
export function surface(size,fn,scale=1){
 const data=new Uint8Array(size*size*4),field=new Float32Array(size*size)
 for(let i=0;i<field.length;i++)field[i]=fn((i%size)/size,Math.floor(i/size)/size)
 for(let i=0;i<field.length;i++){
 let x=(field[(i-1+field.length)%field.length]-field[(i+1)%field.length])*scale
 let y=(field[(i-size+field.length)%field.length]-field[(i+size)%field.length])*scale
 let len=Math.hypot(x,y,1)
 data.set([128+126*x/len,128+126*y/len,128+126/len,255*clamp(field[i])],i*4)
 }
 const tex=new T.DataTexture(data,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
function periodic(x,y,n){
 return noise(x*n,y*n)*(1-x)*(1-y)+noise((x-1)*n,y*n)*x*(1-y)+noise(x*n,(y-1)*n)*(1-x)*y+noise((x-1)*n,(y-1)*n)*x*y
}
export function roughnessFrom(normal){
 const map=normal.clone(),d=normal.image.data.slice()
 for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=Math.min(255,Math.round(45+d[i+3]*.84))
 map.source=new T.Source({...normal.image,data:d});map.needsUpdate=true
 return map
}
export function lunarMaterial(){
 const soil=surface(512,(x,y)=>{
 let f=periodic(x,y,8)*.28+periodic(x,y,24)*.22+periodic(x,y,74)*.18+periodic(x,y,186)*.2+rng()*.12
 return .5+(f-.5)*1.85
 },1.04)
 let mat=new T.MeshStandardMaterial({color:0x9a9999,roughness:1,vertexColors:true})
 mat.onBeforeCompile=s=>{
 s.uniforms.soil={value:soil}
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
 s.fragmentShader='varying vec3 wp;uniform sampler2D soil;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 st=wp.xz;
 vec4 sand=texture2D(soil,st*.67);
 vec4 dirt=texture2D(soil,st*.124);
 vec4 peb=texture2D(soil,st*.021+dirt.aa*.024);
 float m=texture2D(soil,st*.0031+peb.aa*.035).a;
 float grit=clamp(.96+(sand.a-.5)*.67+(dirt.a-.5)*.97+(peb.a-.5)*.96+(m-.5)*.93,.28,1.7);
 diffuseColor.rgb*=grit;
 `).replace('#include <normal_fragment_maps>',`
 vec2 n=(sand.rg-.5)*.84+(dirt.rg-.5)*.81+(peb.rg-.5)*.7;
 normal=normalize(normal+mat3(viewMatrix)*vec3(n.x,0.,n.y));
 `)
 }
 return mat
}
// Nested terrain rings. Odd vertices on each coarse boundary interpolate the outer edge.
export function terrain(scene){
 const material=lunarMaterial(), rings=[]
 for(let level=0;level<=7;level++){
 const n=64,step=.25*2**level,pos=[],idx=[],colors=[],stride=n*2+1
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
 pos.push(i*step,0,j*step);colors.push(1,1,1)
 if(i===n||j===n||level&&i>=-n/2&&i<n/2&&j>=-n/2&&j<n/2)continue
 let a=(j+n)*stride+i+n
 idx.push(a,a+stride,a+1,a+1,a+stride,a+stride+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx)
 let mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh)
 rings.push({level,mesh,step,n,stride,cache:new Float32Array(pos.length/3),scratch:new Float32Array(pos.length/3)})
 }
 // Shift finer rings independently. Rebuild the hole in the next ring at its new offset.
 return (x,z)=>{
 let prev
 for(const r of rings){
 let {mesh,step,n,stride,level}=r,g=mesh.geometry, p=g.attributes.position,c=g.attributes.color
 let snap=step*16,ox=Math.round(x/snap)*snap,oz=Math.round(z/snap)*snap
 if(r.x!==ox||r.z!==oz){
 const u=(ox-r.x)/step,v=(oz-r.z)/step,grid=r.scratch
 for(let j=-n,a=0;j<=n;j++)for(let i=-n;i<=n;i++,a++){
 grid[a]=Math.abs(i+u)<=n&&Math.abs(j+v)<=n?r.cache[a+u+v*stride]:height(ox+i*step,oz+j*step)
 }
 r.x=ox;r.z=oz;r.scratch=r.cache;r.cache=grid
 for(let j=-n,a=0;j<=n;j++)for(let i=-n;i<=n;i++,a++){
 let h=grid[a]
 if(Math.abs(i)==n&&j%2)h=.5*(grid[a-stride]+grid[a+stride])
 if(Math.abs(j)==n&&i%2)h=.5*(grid[a-1]+grid[a+1])
 p.setXYZ(a,ox+i*step,h,oz+j*step)
 const basin=Math.abs(i)<n&&Math.abs(j)<n?(grid[a-1]+grid[a+1]+grid[a-stride]+grid[a+stride]-4*h)/step:0
 let shade=1-.34*smooth(.15,1,basin)-.19*smooth(0,22,-h)
 if(level>=3&&i>-n+12&&j<n-4){
 let horizon=0
 for(let d=3;d<=12;d+=3)horizon=Math.max(horizon,(grid[a-d+stride*d/3]-h)/(d*step))
 shade*=1-.66*smooth(.38,.61,horizon)
 }
 c.setXYZ(a,shade,shade,shade)
 }
 p.needsUpdate=c.needsUpdate=true
 }
 if(prev){
 const u=(prev.x-ox)/step,v=(prev.z-oz)/step
 if(r.u!==u||r.v!==v){
 r.u=u;r.v=v
 let ix=g.index.array,b=0
 for(let j=-n;j<n;j++)for(let i=-n;i<n;i++){
 if(i>=u-n/2&&i<u+n/2&&j>=v-n/2&&j<v+n/2)continue
 const a=(j+n)*stride+i+n
 ix[b++]=a;ix[b++]=a+stride;ix[b++]=a+1;ix[b++]=a+1;ix[b++]=a+stride;ix[b++]=a+stride+1
 }
 g.index.needsUpdate=true
 }
 }
 if(r.version!==p.version+g.index.version){g.computeVertexNormals();r.version=p.version+g.index.version}
 prev=r
 }
 }
}
export function canvasTex(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const halo=canvasTex(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(.25,'rgba(255,255,255,.56)');g.addColorStop(.62,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function glow(parent,x,y,z,size,color,opacity=.68){
 const obj=new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
 obj.position.set(x,y,z);obj.scale.setScalar(size);parent.add(obj);return obj
}
export function occlusion(parent,w,d,opacity=.86){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:halo,color:0x000008,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 mesh.rotation.x=-Math.PI/2;parent.add(mesh);return mesh
}
export function debris(scene){
 const stone=surface(256,(x,y)=>.2+rng()*.18+.5*periodic(x,y,32)+.15*Math.sin(52*x+13*periodic(x,y,8)),2.2)
 const mat=new T.MeshStandardMaterial({normalMap:stone,roughnessMap:roughnessFrom(stone),roughness:1.43,flatShading:true})
 mat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float grain=texture2D(normalMap,vNormalMapUv*2.).a;
 float vein=texture2D(normalMap,vNormalMapUv*0.6).a;
 diffuseColor.rgb*=.37+.89*grain+.33*vein;
 `)
 }
 const list=rocks.slice()
 for(let i=0;i<9400;i++){
 let a=rng()*Math.PI*2,r=2+rng()**2*170
 list.push({x:r*Math.cos(a),z:r*Math.sin(a),s:.014+rng()**4*Math.min(.55,.058+.006*r)})
 }
 const tmp=new T.Object3D()
 const ao=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x000000,map:halo,transparent:true,opacity:.9,depthWrite:false}),list.length)
 let count=0
 for(let j=0;j<16;j++){
 const detail=j>=8
 let g=new T.IcosahedronGeometry(1,detail?2:0),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const v=vec().fromBufferAttribute(p,i),f=.71+noise(v.x*2+v.z+j,v.y*3)*.41+.16*noise(v.z*7+v.y*2,v.x*6)
 v.multiplyScalar(f);v.y=Math.min(v.y,.65+.21*v.x)*(.61+(j%8)*.079);v.x+=v.y*.26;p.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 const batch=list.filter(({s},i)=>i%8===j%8&&(s>.62)===detail),m=new T.InstancedMesh(g,mat,batch.length)
 batch.forEach(({x,z,s},i)=>{
 const y=height(x,z)
 tmp.position.set(x,y-.032*s,z);tmp.rotation.set(rng()*.34,rng()*6.28,rng()*.57)
 tmp.scale.set(s,s*(.7+rng()*.66),s*(.71+.56*rng()));tmp.updateMatrix()
 m.setMatrixAt(i,tmp.matrix);const l=.058+rng()*.216;m.setColorAt(i,new T.Color(l,l*.978,l*.975))
 tmp.position.y=y+.016+.05*s;tmp.rotation.set(-Math.PI/2,0,0)
 tmp.scale.setScalar(s*4.66);tmp.updateMatrix();ao.setMatrixAt(count++,tmp.matrix)
 })
 m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 scene.add(ao)
}
function planet(){
 return canvasTex(768,768,(c,w)=>{
 let data=c.createImageData(w,w)
 const fb=(x,y,n=7)=>{let a=.53,v=0;for(let i=0;i<n;i++){v+=a*noise(x,y);[x,y]=[x*1.76-y*1.17+41,x*1.17+y*1.76+7];a*=.51}return v}
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
 let x=(i-w/2)/315,y=(w/2-j)/315,r=Math.sqrt(x*x+y*y),k=(j*w+i)*4
 let light=clamp(-.78*x+.55*y+.18)
 if(r>1){
 data.data.set([50,141,255,255*(.54*Math.exp(-90*(r-1))+.16*Math.exp(-16*(r-1)))*light],k);continue
 }
 let z=Math.sqrt(1-r*r),u=Math.atan2(x,z)*2.6+7,v=Math.asin(y)*3+.63*x+15
 let sun=clamp(-.79*x+.55*y+.30*z),l=.038+.96*Math.pow(sun,.65)
 const land=smooth(.557,.608,fb(u,v)),dry=fb(u+87,v)
 u+=.8*fb(u*1.6+4,v*1.6,4);v+=.54*Math.sin(u*2+v)+fb(u*1.9+11,v*2,5)
 let clouds=smooth(.47,.689,fb(2.9*u,v*6))*clamp(.65+fb(7*u,17*v,4))+.22*fb(25*u,40*v,3)
 clouds=clamp(clouds+smooth(.87,1,y)*.95)
 let rim=Math.pow(1-z,2.6),blue=Math.pow(1-z,.84)
 let col=[8+land*dry*164,46+land*dry*131,110-land*47]
 for(let a=0;a<3;a++)data.data[k+a]=(col[a]*(1-clouds)+clouds*268+blue*[38,66,111][a])*l+rim*[115,173,217][a]*light
 data.data[k+3]=255
 }
 c.putImageData(data,0,0)
 })
}
export function sky(scene){
 const sky=new T.Group();scene.add(sky)
 const earth=new T.Sprite(new T.SpriteMaterial({map:planet(),transparent:true,depthWrite:false,toneMapped:false}))
 earth.position.set(.175,.21,-1).normalize().multiplyScalar(2350);earth.scale.setScalar(604);sky.add(earth);sky.userData.earth=earth
 const pos=[],col=[]
 for(let i=0;i<14800;i++){
 const v=vec(rng()-.5,rng()-.5,rng()-.5).normalize().multiplyScalar(2650)
 pos.push(...v.toArray());let l=.072+.73*rng()**6;col.push(l*.8,l*.86,l)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 sky.add(new T.Points(geo,new T.PointsMaterial({size:1.28,sizeAttenuation:false,vertexColors:true,toneMapped:false})))
 return sky
}
export function lighting(scene,renderer){
 const sun=new T.DirectionalLight(0xfff8ee,4.28)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-47,right:47,bottom:-47,top:47,near:.5,far:150})
 sun.shadow.normalBias=.036;sun.shadow.bias=-.00009;sun.shadow.radius=.65
 scene.add(sun,sun.target,new T.HemisphereLight(0xc6d7ff,0x969198,.32))
 const earth=new T.DirectionalLight(0x92baff,.26);earth.position.set(3,2,-9);scene.add(earth)
 const env=canvasTex(512,256,c=>{
 const grad=c.createLinearGradient(0,0,0,256)
 for(let [t,v] of [[0,'#101622'],[.438,'#000004'],[.49,'#686878'],[.51,'#ebedf2'],[.55,'#858489'],[1,'#464349']])grad.addColorStop(t,v)
 c.fillStyle=grad;c.fillRect(0,0,512,256);c.fillStyle='white';c.fillRect(314,40,16,130)
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.34
 return p=>{sun.target.position.copy(p);sun.position.copy(p).add(vec(-57,27,20))}
}

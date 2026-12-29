import * as T from 'three'
import {height,clamp} from './sim.js'
import {canvasTex,vec,rng,surface} from './world.js'
export function tracks(scene){
 let map=canvasTex(128,256,c=>{
 c.fillStyle='#a4a2a6';c.fillRect(0,0,128,256)
 for(let i=-1;i<9;i++){
 c.beginPath();c.moveTo(0,i*32);c.lineTo(64,i*32+16);c.lineTo(128,i*32);c.strokeStyle='#56545a';c.lineWidth=14;c.stroke()
 c.strokeStyle='#87868b';c.lineWidth=4;c.translate(0,8);c.stroke();c.translate(0,-8)
 }
 })
 map.wrapT=T.RepeatWrapping
 const normal=surface(128,(x,y)=>.5+.19*Math.sin((8*y+Math.abs(x-.5))*Math.PI*2),3);normal.repeat.y=1
 const mat=new T.MeshStandardMaterial({map,normalMap:normal,roughness:1,depthWrite:false,transparent:true,opacity:.57,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide,forceSinglePass:true})
 const max=48000,g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(max*12),3),uv=new T.BufferAttribute(new Float32Array(max*8),2)
 const normals=new Float32Array(max*12)
 for(let i=1;i<normals.length;i+=3)normals[i]=1
 g.setAttribute('normal',new T.BufferAttribute(normals,3))
 g.setAttribute('position',pos);g.setAttribute('uv',uv)
 let idx=[]
 for(let i=0;i<max*4;i+=4)idx.push(i,i+1,i+2,i+2,i+1,i+3)
 g.setIndex(idx);g.setDrawRange(0,0)
 const track=new T.Mesh(g,mat);track.frustumCulled=false;track.receiveShadow=true;scene.add(track)
 let last,n=0
 function add(x,z,yaw){
 let a=Math.cos(yaw),b=Math.sin(yaw),d=last?Math.hypot(last.x-x,last.z-z):0
 if(last&&d<.19)return
 let pair=[]
 for(let q of [-1.33,-.87,.87,1.33]){
 let X=x+a*q,Z=z+b*q
 pair.push([X,height(X,Z)+.026,Z])
 }
 let v=(last?.v||0)+d/.93
 if(last&&d<2.5){
 for(let j of [0,2]){
 let i=(n++%max)*4
 for(let k=0;k<4;k++){
 let p=(k<2?last.pair:pair)[j+k%2]
 pos.setXYZ(i+k,...p);uv.setXY(i+k,k%2,k<2?last.v:v)
 }
 pos.addUpdateRange(i*3,12);uv.addUpdateRange(i*2,8)
 }
 pos.needsUpdate=uv.needsUpdate=true;g.setDrawRange(0,Math.min(n,max)*6)
 }
 last={x,z,pair,v}
 }
 function reset(){n=0;last=null;for(let z=16;z>1.2;z-=.24)add(0,z,0)}
 reset()
 return {reset,update(s){
 if(!s.grounded||s.flip){last=null;return}
 add(s.x-Math.sin(s.yaw)*1.29,s.z+Math.cos(s.yaw)*1.29,s.yaw)
 }}
}
export function dust(scene){
 const count=510,particles=[],tmp=new T.Object3D(),g=new T.IcosahedronGeometry(1,0),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0x646268}),90)
 m.frustumCulled=false;scene.add(m)
 const cloud=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;void main(){float opticalDepth=pow(max(0.,1.-dot(v,v)),3.);gl_FragColor=vec4(.8,.75,.65,.024*opticalDepth);}`
 }),count)
 cloud.frustumCulled=false;scene.add(cloud)
 return (s,dt,cam)=>{
 const a=Math.sin(s.yaw),b=Math.cos(s.yaw)
 if(s.speed>1&&s.grounded&&!s.flip)for(let j=0;j<Math.floor(dt*(60+s.speed*13+s.slip*146)+rng());j++){
 let side=rng()>.5?-1:1,v=(.1+.78*rng())*clamp(s.speed/7)+s.slip*.76
 let x=s.x+b*side*1.12-1.62*a,z=s.z+a*side*1.12+1.62*b
 particles.push({x,z,y:height(x,z)+.13,vx:b*side*rng()*.91-a*v,vy:v,vz:a*side*rng()*.91+b*v,t:0,stone:rng()<.16,r:rng()})
 }
 let ci=0,mi=0
 for(let i=particles.length-1;i>=0;i--){
 let p=particles[i];p.t+=dt;p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=p.vy*dt;p.vy-=dt*s.gravity
 if(p.t>3||p.y<height(p.x,p.z)){particles.splice(i,1);continue}
 tmp.position.set(p.x,p.y,p.z);tmp.quaternion.copy(cam.quaternion);tmp.scale.setScalar(p.stone?.015+.039*p.r:.22+p.r*.34+p.t*.53);tmp.updateMatrix()
 if(p.stone&&mi<90)m.setMatrixAt(mi++,tmp.matrix)
 if(!p.stone&&ci<count)cloud.setMatrixAt(ci++,tmp.matrix)
 }
 m.count=mi;cloud.count=ci;cloud.instanceMatrix.needsUpdate=m.instanceMatrix.needsUpdate=true
 }
}
export function post(renderer){
 const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:2})
 const view=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={tex:{value:rt.texture},pixel:{value:new T.Vector2()},speed:{value:0},grain:{value:.018},time:{value:0}}
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D tex;uniform vec2 pixel;uniform float speed,grain,time; varying vec2 v;
 void main(){
 vec3 c=texture2D(tex,v).rgb;
 vec2 direction=v-vec2(.5,.56);
 float blur=speed*smoothstep(.19,.51,length((v-vec2(.5,.32))*vec2(1.7,1.)));
 if(blur>.01){
 for(int j=1;j<6;j++)c+=texture2D(tex,v-direction*(float(j)*.006*blur)).rgb;
 c/=6.;
 }
 vec3 bloom=vec3(0.);
 for(int j=0;j<8;j++){
 float a=float(j)*2.399;
 vec2 coord=v+pixel*vec2(cos(a),sin(a))*(2.+float(j)*1.48);
 bloom+=max(texture2D(tex,coord).rgb-1.,vec3(0.));
 }
 gl_FragColor=vec4(c+bloom*.014,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 float n=fract(52.982*fract(dot(gl_FragCoord.xy+time,vec2(.06711056,.00583715))));
 gl_FragColor.rgb+=(n-.5)*grain;
 }`
 }))
 view.add(quad)
 return (scene,camera,s,opt,t)=>{
 const w=renderer.domElement.width,h=renderer.domElement.height
 rt.setSize(w,h);u.pixel.value.set(1/w,1/h);u.speed.value=opt.fx?clamp((s.speed-5)/12):0;u.time.value=t%123;u.grain.value=opt.fx?.026:0
 renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(view,cam)
 }
}

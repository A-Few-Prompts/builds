import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {wheels,height,missions,salvage} from './sim.js'
import {surface,roughnessFrom,rng,canvasTex,vec,glow,occlusion} from './world.js'
const metalMap=surface(128,(x,y)=>.45+.15*rng()+.03*Math.sin(x*500),.34)
const rough=roughnessFrom(metalMap)
function mat(color,metalness=.2,roughness=.7,props={}){
 return new T.MeshStandardMaterial({color,metalness,roughness,normalMap:metalMap,roughnessMap:rough,...props})
}
const white=mat(0xeeeae1,.32,.72),gray=mat(0x777980,.65,.65),silver=mat(0xc3c4c3,.72,.49),black=mat(0x21232a,.45,.8),dark=mat(0x363839,.62,.62),orange=mat(0xff6311,.35,.65)
const rubber=mat(0x25262a,.06,1.68),tread=mat(0x414244,.19,1.44),brass=mat(0xffa63c,.54,.47,{normalMap:surface(64,()=>rng(),.86)})
const glass=mat(0x112c40,.52,.16,{emissive:0x06141e})
const lit=(color,intensity=3)=>mat(color,.2,.4,{emissive:color,emissiveIntensity:intensity})
const red=lit(0xff1004,4),lamp=lit(0xffc57d,3),ice=lit(0x8adfff,2)
const cover=new T.MeshPhysicalMaterial({color:0xff9839,transparent:true,opacity:.62,roughness:.32,emissive:0xff7716,emissiveIntensity:.66,thickness:.045,attenuationColor:new T.Color(0xf57627),attenuationDistance:.032})
// Diffuse wrap and a backlit edge for the translucent beacon lens.
cover.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 float wrap=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
 vec3 transmitted=vec3(1.,.23,.013)*(wrap*.78+.14);
 #if NUM_DIR_LIGHTS > 0
 transmitted+=vec3(1.,.36,.037)*pow(max(0.,dot(-normal,directionalLights[0].direction)),1.7);
 #endif
 outgoingLight+=transmitted;
 #include <opaque_fragment>`)
}
function interiorLight(p,x,y,z){
 // Integrate a short cone of illuminated haze in the observation bay.
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 v;varying vec3 ray;void main(){v=uv;vec4 mv=modelViewMatrix*vec4(position,1.);ray=mv.xyz*mat3(modelViewMatrix);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec2 v;varying vec3 ray;
 void main(){
 float lit=0.;vec3 dir=normalize(ray);vec2 at=v-vec2(.5,.89);
 for(int j=0;j<9;j++){
 float depth=.04*float(j);
 vec2 q=at+dir.xy*depth;
 float r=.093-q.y*.26;
 lit+=exp(-pow(length(vec2(q.x,depth-.14))/max(.03,r),2.))*clamp(1.+q.y,0.,1.);
 }
 gl_FragColor=vec4(1.,.59,.27,lit*.062);
 }`})
 mesh(p,new T.PlaneGeometry(.614,.852),m,x,y,z).castShadow=false
}
const solar=mat(0xffffff,.47,.35,{map:canvasTex(512,512,c=>{
 c.fillStyle='#adb0b4';c.fillRect(0,0,512,512)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 c.fillStyle=rng()>.5?'#162e54':'#1c385c';c.fillRect(i*64+1,j*64+1,62,62)
 c.fillStyle='#4a627e';for(let k=1;k<16;k++)c.fillRect(i*64+2,j*64+4*k,60,1)
 }
})})
export function group(parent,x=0,y=0,z=0){
 let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
function mesh(parent,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z)
 m.castShadow=m.receiveShadow=true;return m
}
function box(parent,m,x,y,z,w,h,d,r=0){
 return mesh(parent,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function drum(parent,m,x,y,z,r,len,axis='y',n=16,top=r){
 let o=mesh(parent,new T.CylinderGeometry(top,r,len,n),m,x,y,z)
 if(axis==='z')o.rotation.x=Math.PI/2
 if(axis==='x')o.rotation.z=Math.PI/2
 return o
}
function rod(parent,mat,a,b,r){
 let v=vec(...a),w=vec(...b),d=w.clone().sub(v),mid=v.add(w).multiplyScalar(.5)
 const m=drum(parent,mat,...mid.toArray(),r,d.length(),'y',8)
 m.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());return m
}
function wire(p,m,pts,r=.019){
 mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),18,r,6,false),m,0,0,0)
}
function label(parent,x,y,z,w,h,txt,bg='#eae8e1',color='#1d2024'){
 let map=canvasTex(512,160,c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,160)
 c.font='900 138px Arial';c.textAlign='center';c.fillStyle=color;c.fillText(txt,256,130,479)
 })
 return mesh(parent,new T.PlaneGeometry(w,h),mat(0xffffff,.08,.82,{map}),x,y,z)
}
function merge(p){
 const groups=new Map()
 for(let o of [...p.children]){
 if(!o.isMesh||o.isReflector||o.material.transparent)continue
 const a=groups.get(o.material)||[];o.updateMatrix()
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
 g.applyMatrix4(o.matrix);a.push(g);groups.set(o.material,a);p.remove(o)
 }
 for(const [m,parts] of groups)mesh(p,mergeGeometries(parts),m,0,0,0)
}
export function rover(scene){
 const root=group(scene),body=group(root),b=group(body)
 // Frame, pressurized cabin and instrument bay.
 box(b,black,0,.74,0,1.63,.42,3.11,.12)
 box(b,silver,0,.95,.06,1.96,.18,3.24,.05)
 box(b,white,0,1.43,-.46,1.89,1.12,2.01,.22)
 box(b,black,0,1.61,-.59,1.94,.57,1.94,.17)
 box(b,glass,0,1.62,-.61,1.96,.436,1.947,.14)
 box(b,white,0,1.947,-.51,2.06,.22,2.12,.095)
 box(b,orange,0,1.87,.14,2.036,.088,.61)
 box(b,dark,0,1.36,.94,1.78,.81,1.16,.08)
 box(b,white,0,1.41,1.12,1.45,.67,.89,.064)
 box(b,black,0,1.43,1.568,1.26,.5,.042)
 box(b,white,0,1.43,1.596,1.21,.459,.034,.018)
 label(b,.213,1.448,1.617,.56,.177,'SELENE')
 label(b,-.309,1.44,1.619,.44,.274,'06','#24282d','#ffffff')
 box(b,orange,.225,1.305,1.62,.56,.039,.009)
 for(let s of [-1,1]){
 box(b,orange,s*.896,1.198,-.596,.22,.2,1.92)
 box(b,silver,s*.99,1.63,-.86,.052,.55,.066)
 box(b,white,s*.97,1.367,.051,.073,.97,.13)
 box(b,white,s*1.054,1.155,.05,.46,.103,3.4,.05)
 for(let j=-1;j<=1;j++){
 box(b,black,s*1.069,1.205,j*1.24,.426,.036,.47)
 for(let k=-2;k<=2;k++)box(b,gray,s*1.071,1.234,j*1.24+k*.084,.39,.024,.029)
 }
 box(b,black,s*.86,1.42,1.25,.305,.56,.66,.06)
 drum(b,brass,s*.86,1.432,1.377,.153,.5,'y',12)
 for(let y of [1.218,1.602,1.675])drum(b,silver,s*.86,y,1.377,.16,.046)
 box(b,white,s*.9,1.081,1.599,.62,.233,.149,.027)
 box(b,black,s*.924,1.092,1.683,.463,.168,.054,.022)
 box(b,red,s*.945,1.097,1.719,.321,.069,.035)
 glow(b,s*.944,1.096,1.754,.61,0xff2406,.68)
 box(b,lamp,s*.934,1.058,-1.701,.371,.126,.07)
 box(b,orange,s*.57,.708,1.614,.12,.2,.074)
 for(let y of [1.268,1.59])drum(b,dark,s*.554,y,1.627,.023,.025,'z',8)
 wire(b,black,[[s*.68,1.58,1.47],[s*.72,1.27,1.71],[s*.58,.93,1.71],[s*.267,.846,1.62]],.035)
 wire(b,orange,[[s*.719,1.38,1.502],[s*.668,1.224,1.698],[s*.63,.968,1.717],[s*.4,.86,1.62]],.018)
 rod(b,silver,[s*.984,1.29,1.04],[s*.984,1.944,.32],.032)
 }
 box(b,dark,0,.807,1.606,1.99,.12,.18,.045)
 box(b,silver,0,.718,1.677,.881,.16,.07)
 for(let j=-3;j<=3;j++)box(b,black,j*.115,.729,1.719,.074,.089,.028)
 for(let j=-5;j<=5;j++)box(b,gray,j*.091,1.004,1.571,.059,.122,.073)
 // Array, lidar, stereo optics, telemetry aerials.
 box(b,silver,0,2.094,-.37,1.86,.072,1.923)
 box(b,solar,0,2.14,-.37,1.798,.024,1.86)
 for(let x of [-.89,0,.89])box(b,silver,x,2.161,-.37,.028,.018,1.86)
 box(b,gray,0,1.849,1.036,1.42,.205,.71,.043)
 for(let i=-7;i<=7;i++)box(b,black,i*.08,1.859,1.399,.045,.135,.02)
 for(let [x,h] of [[.83,1.34],[-.9,.84]]){
 drum(b,black,x,1.88,.63,.065,.51)
 drum(b,silver,x,2.04+h/2,.63,.013,h)
 drum(b,orange,x,2.05+h,.63,.024,.118)
 }
 drum(b,black,-.477,2.09,.808,.145,.328);drum(b,silver,-.477,2.413,.808,.064,.586)
 for(let y of [2.22,2.42,2.64])drum(b,dark,-.477,y,.808,.084,.047)
 box(b,white,-.477,2.754,.808,.579,.252,.293,.057)
 box(b,black,-.477,2.756,.955,.451,.169,.042,.021)
 for(let x of [-.605,-.359]){drum(b,gray,x,2.756,.995,.073,.055,'z');drum(b,glass,x,2.756,1.029,.056,.029,'z')}
 drum(b,black,.489,2.012,.971,.118,.155)
 drum(b,cover,.489,2.159,.971,.087,.148)
 glow(b,.489,2.17,.971,.58,0xff7711)
 merge(b)
 const tireParts=wheels.map(([x,z])=>{
 const side=Math.sign(x),pivot=group(root,x,.52,z),hub=group(pivot)
 drum(hub,rubber,0,0,0,.494,.418,'x',32)
 for(let s of [-1,1]){
 drum(hub,tread,s*.203,0,0,.448,.049,'x',32)
 drum(hub,black,s*.229,0,0,.361,.044,'x',24)
 drum(hub,silver,s*.248,0,0,.283,.033,'x',24)
 drum(hub,dark,s*.268,0,0,.225,.04,'x')
 drum(hub,orange,s*.291,0,0,.112,.053,'x')
 for(let i=0;i<8;i++)drum(hub,silver,s*.298,.17*Math.sin(i*Math.PI/4),.17*Math.cos(i*Math.PI/4),.022,.028,'x',6)
 for(let i=0;i<26;i++){
 let a=(i+.15*s)*Math.PI/13
 let o=box(hub,tread,s*.115,Math.cos(a)*.5,Math.sin(a)*.5,.26,.075,.072);o.rotation.order='XYZ';o.rotation.x=a;o.rotateY(.35*s)
 }
 }
 merge(hub)
 const links=[]
 for(let offset of [-.25,.25]){
 const link=drum(root,silver,0,0,0,.054,1)
 const strut=drum(root,black,0,0,0,.082,1)
 links.push({link,strut,offset})
 }
 return {pivot,hub,links,x,z,side}
 })
 let shadow=occlusion(root,4.72,6.8,1)
 return (s,helmet)=>{
 root.position.set(s.x,s.y,s.z);root.rotation.y=-s.yaw
 body.rotation.set(s.pitch,0,s.roll);body.position.y=s.flip?2.5:0
 root.visible=!helmet
 shadow.position.y=height(s.x,s.z)-s.y+.046;shadow.rotation.set(-Math.PI/2+s.pitch,0,s.roll)
 tireParts.forEach(({pivot,hub,links,x,z,side},i)=>{
 let y=Math.max(-.45,Math.min(.45,s.contacts[i].y-s.y+z*s.pitch-x*s.roll))-z*s.pitch+x*s.roll
 pivot.position.y=y+.52+(s.flip?2.6:0);pivot.rotation.y=s.steer*Math.sign(z)*.365;hub.rotation.x=s.spin
 for(let {link,strut,offset} of links){
 let a=vec(.44*side,.733,z+offset).applyEuler(body.rotation).add(body.position)
 let b=pivot.position.clone();b.x-=side*.184
 let d=b.clone().sub(a)
 link.position.lerpVectors(a,b,.5);strut.position.lerpVectors(a,b,.26)
 link.scale.y=d.length();strut.scale.y=d.length()*.51;link.quaternion.setFromUnitVectors(vec(0,1,0),d.normalize());strut.quaternion.copy(link.quaternion)
 }
 })
 }
}
function reflection(p,x,y,z,w,h,angle,color){
 const m=new Reflector(new T.PlaneGeometry(w,h),{textureWidth:256,textureHeight:192,color,clipBias:.002})
 m.material.transparent=true;m.material.opacity=.32;m.material.fragmentShader=m.material.fragmentShader.replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4( blendOverlay( base.rgb, color ), 0.36 )')
 m.rotation.x=angle;m.position.set(x,y,z);p.add(m);return m
}
export function station(scene){
 const p=group(scene,-16,0,-28),mirrors=[]
 for(let [x,z,len,name] of [[-6,1,6,'02'],[0,0,7,'01'],[5,-6,5,'03']]){
 let b=group(p,x,0,z)
 for(let s of [-1,1])for(let d of [-1,1]){
 drum(b,gray,1.59*s,.51,d*len*.39,.14,1.35)
 drum(b,black,1.59*s,.135,d*len*.39,.41,.216)
 }
 drum(b,white,0,2.57,0,2.34,len,'z',12).rotation.order='YXZ'
 for(let m of [-.48,-.31,0,.31,.48])drum(b,m===-.31?orange:silver,0,2.57,len*m,2.39,.19,'z',12)
 box(b,dark,0,2.53,len/2,3.725,1.365,.27,.129)
 for(let i=-2;i<=2;i++){
 box(b,glass,i*.715,2.642,len/2+.15,.623,.879,.095,.046)
 box(b,lamp,i*.715,3.003,len/2+.211,.493,.053,.019)
 interiorLight(b,i*.715,2.642,len/2+.226)
 glow(b,i*.715,2.934,len/2+.314,1.63,0xffac60,.24)
 }
 box(b,orange,0,1.648,len/2,3.3,.166,.22)
 label(b,0,3.829,len/2+.016,1.218,.619,name)
 box(b,white,0,4.901,0,1.485,.394,2.46,.094)
 for(let j=-4;j<=4;j++)box(b,dark,j*.14,4.94,1.24,.082,.242,.026)
 for(let i=-2;i<=2;i++)box(b,glass,2.307,2.71,i*.935,.109,.676,.73)
 for(let s of [-1,1]){box(b,black,s*1.78,1.511,len/2,.265,.55,.374);box(b,ice,s*1.78,1.518,len/2+.2,.137,.292,.016)}
 if(name==='01')mirrors.push(reflection(b,0,2.56,len/2+.23,3.53,.961,0,0x3b6587))
 merge(b)
 }
 drum(p,gray,-3.3,2.34,0,1.44,4,'x')
 drum(p,gray,2.6,2.32,-2,1.36,5,'x')
 drum(p,gray,5,2.32,-2.18,1.37,3.19,'z')
 for(let i=0;i<10;i++)drum(p,silver,5,2.32,-1.92-i*.21,1.434,.08,'z')
 box(p,white,5,2.34,-.56,2.3,2.38,.27,.18)
 box(p,black,5,2.28,-.397,1.68,2.09,.108,.13)
 box(p,orange,5,2.29,-.32,1.49,1.97,.072,.086)
 box(p,dark,5,2.56,-.263,.764,.474,.06)
 box(p,lamp,5,3.727,-.73,1.038,.089,.119)
 for(let j=0;j<9;j++)box(p,gray,5,1.161-j*.13,-.14+j*.235,2.033,.131,.32)
 for(let x of [4,6]){rod(p,silver,[x,1.943,-.037],[x,.93,1.84],.043);rod(p,silver,[x,.12,1.84],[x,.93,1.84],.043)}
 for(let i=0;i<6;i++){
 let x=-7+i*1.7
 box(p,gray,x,.93,2.65,.18,1.86,.16)
 rod(p,black,[x,.095,2.65],[x+1.71,1.51,2.65],.047)
 }
 wire(p,black,[[-8,1,3],[-7,.108,3.79],[-6,.11,5.4],[-4,.11,6.43],[-3,1.53,7.68]],.051)
 // Trussed communications tower.
 for(let s of [-1,1])rod(p,silver,[-4+s*.61,0,-3],[-4+s*.16,11,-3],.078)
 for(let j=0;j<11;j++){
 let w=.61-j*.041
 rod(p,gray,[-4-w,j,-3],[-4+w-.04,j+1,-3],.042)
 rod(p,gray,[-4+w,j,-3],[-4-w+.04,j+1,-3],.042)
 }
 drum(p,silver,-4,11.6,-3,.044,2.8)
 drum(p,red,-4,13,-3,.074,.17);glow(p,-4,13,-3,1.48,0xff3005)
 for(let j=0;j<3;j++)box(p,white,-4.38,7+j*1.4,-3,.45,.69,.255)
 drum(p,gray,1,5.46,-1,.103,2.45)
 const dish=group(p,1,6.62,-1)
 dish.rotation.z=.44;dish.rotation.x=.89
 drum(dish,white,0,0,0,.456,.67,'y',32,1.6)
 drum(dish,silver,0,.34,0,1.62,.043,'y',32)
 for(let i of [-1,1])rod(dish,black,[i*1.43,.37,0],[0,1.46,0],.035)
 drum(dish,black,0,1.428,0,.124,.387);merge(dish)
 for(let j=0;j<3;j++){
 let a=group(p,-9+3.46*j,1.586,7.68)
 drum(p,gray,-9+3.46*j,.794,7.68,.114,1.58)
 a.rotation.x=-.97;box(a,silver,0,0,0,3.36,2.405,.128);box(a,solar,0,0,.073,3.26,2.34,.033)
 if(j===2)mirrors.push(reflection(a,0,0,.096,3.26,2.34,0,0x154589))
 merge(a)
 }
 for(let s of [-1,1]){
 let x=s*4
 drum(p,white,x+16,.76,20,.091,1.6);drum(p,orange,x+16,1.28,20,.097,.24)
 drum(p,lamp,x+16,1.61,20,.096,.18);glow(p,x+16,1.62,20,.923,0xff9a36)
 }
 for(let i=0;i<5;i++){
 let x=-3+i*.994
 box(p,i===2?orange:white,x,.584,5,.932,1.047,1,.068)
 for(let s of [-1,1])box(p,gray,x+s*.319,.589,5,.058,1.07,1.037)
 }
 merge(p)
 mirrors.push(reflection(p,5,2.56,-.226,.741,.459,0,0x788fa2))
 // Stagger the small reflection passes. Virtual cameras never generate another pass.
 let pass=0,main
 mirrors.forEach((m,i)=>{
 const draw=m.onBeforeRender.bind(m)
 let initialized=false
 m.onBeforeRender=(r,world,cam,...args)=>{
 if(cam!==main||initialized&&pass%6!==i*2)return
 initialized=true;draw(r,world,cam,...args)
 }
 })
 return (enable,camera)=>{main=camera;pass++;for(let m of mirrors)m.visible=enable}
}
export function sites(scene){
 let items=[]
 for(let obj of [...missions,...salvage]){
 let p=group(scene,obj.x,height(obj.x,obj.z),obj.z)
 if(obj.type==='salvage'){
 p.rotation.z=-.34
 box(p,brass,0,.675,0,1.837,1.204,1.26,.17)
 box(p,dark,0,1.309,0,1.9,.118,1.39)
 for(let s of [-1,1]){rod(p,silver,[0,1,0],[s*1.51,-.3,.77],.068);box(p,solar,s*1.925,1.189,0,1.912,.188,1.29)}
 drum(p,silver,0,1.92,0,.069,1.64);drum(p,white,0,2.725,0,.248,.638,'y',16,1)
 glow(p,0,2.84,0,1.03,0x46e2ff)
 }else{
 for(let i=0;i<19;i++){
 let o=mesh(p,new T.DodecahedronGeometry(.24+rng()*.55),i%3?gray:brass,rng()*3-1.5,.29,rng()*2-1)
 o.rotation.x=rng()*3;o.scale.y=rng()*1.35+.43
 }
 drum(p,orange,0,1.57,0,.04,3.12);drum(p,lamp,0,3.184,0,.077,.183);glow(p,0,3.19,0,1.53,0xffac38)
 }
 merge(p);items.push([p,obj])
 }
 return s=>{for(let [p,obj] of items)p.visible=obj.type==='salvage'?!s.looted.includes(obj.id):s.target===obj}
}

import * as T from 'three'
import {smooth,clamp,rng,mix} from './snow.js'
const V=T.Vector3,C=T.Color
export function grain(){
 const r=rng(2451),data=Uint8Array.from({length:256*256*4},()=>r()*256)
 const t=new T.DataTexture(data,256,256)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.needsUpdate=true
 return t
}
export const common=`
uniform sampler2D grain;
uniform vec3 solar,lightDir,haze,horizon,zenith,shine;
uniform float day,dusk,cloud,clockT,veil,level,loadSnow;
uniform vec2 breeze,flow;
uniform vec4 gustAt;
float n2(vec2 p){return texture2D(grain,(p+.5)/256.).r;}
float n3(vec3 p){
 float h=floor(p.y),t=fract(p.y);vec2 q=p.xz+h*vec2(37.,17.);
 return mix(n2(q),n2(q+vec2(37.,17.)),t*t*(3.-2.*t));
}
float hash(vec2 p){return fract(dot(texture2D(grain,(floor(p)+.5)/256.).gb,vec2(1.,.5343)));}
`
export function atmosphere(scene){
 const uniforms={}
 const sun=new T.DirectionalLight(),skyLight=new T.HemisphereLight(),shadow=sun.shadow
 sun.castShadow=true;shadow.mapSize.set(2048,2048)
 Object.assign(shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:.1,far:150})
 shadow.camera.updateProjectionMatrix()
 shadow.bias=-.00023;shadow.normalBias=.032;shadow.radius=2
 scene.add(sun,sun.target,skyLight)
 const flow=new T.Vector2(),gust=new T.Vector4(0,0,0,0)
 const set=props=>{for(const [k,value] of Object.entries(props)){
  if(!uniforms[k])uniforms[k]={value};else uniforms[k].value=value
 }}
 set({grain:grain(),flow,gustAt:gust,level:1})
 const sky=new T.Mesh(new T.SphereGeometry(2100,40,25),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`varying vec3 look;
  void main(){look=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`,
  fragmentShader:common+`
  varying vec3 look;
  float gas(vec3 p){
   float a=n3(p)*.57+n3(p*2.26+.5)*.26+n3(p*4.52)*.12+n3(p*9.3)*.05;
   return smoothstep(.713-cloud*.55,.913-cloud*.55,a);
  }
  void main(){
   vec3 d=normalize(look);float y=max(0.,d.y);
   float mu=dot(d,solar),ss=length(d-solar),ms=length(d+solar);
   vec3 sky=mix(horizon,zenith,1.-exp(-y*5.5));
   sky+=dusk*vec3(1.,.35,.09)*pow(max(mu,0.),7.)*.73;
   sky+=shine*day*(.004/(.008+ss*ss)+.14*exp(-ss*6.));
   vec2 grid=d.xz/(abs(d.y)+.68)*630.;
   float star=texture2D(grain,(floor(grid)+.5)/256.).g;
   sky+=step(.993,star)*smoothstep(.37,.04,length(fract(grid)-.5))*(1.-day)*smoothstep(.02,.28,y)*(.6+.4*sin(star*800.+clockT*1.3));
   sky+=vec3(8.,5.,2.3)*smoothstep(.025,.019,ss);
   sky+=vec3(.77,.9,1.)*(smoothstep(.029,.026,ms)+.002/(.015+ms*ms));
   if(y>.006&&cloud>.005){
    vec3 ray=d/(y+.055),radiance=vec3(0.);
    float tr=1.,cnt=level<.6?5.:level>1.1?14.:11.;
    float jitter=hash(gl_FragCoord.xy);
    for(int i=0;i<14;i++){
     if(float(i)>=cnt||tr<.025)break;
     float h=(float(i)+jitter)/cnt;
     vec3 p=ray*(2.+h*1.25);p.xz-=flow*.0018;p.y*=1.95;
     float den=gas(p)*smoothstep(0.,.18,h)*smoothstep(1.,.59,h);
     if(den>.008){
      float lit=clamp(1.16-1.5*gas(p+lightDir*.33),.14,1.);
      vec3 l=mix(haze*.47,horizon*.86,h)+shine*lit*(.45+pow(max(mu,0.),16.));
      float a=1.-exp(-den*6./cnt/(y+.27));radiance+=tr*a*l;tr*=1.-a;
     }
    }
    sky=mix(sky,sky*tr+radiance,smoothstep(0.,.115,y));
    sky+=shine*vec3(1.,.7,.32)*(1.-smoothstep(.22,.87,cloud))*(.9*exp(-ss*10.)+3.*smoothstep(.028,.018,ss));
   }
   gl_FragColor=vec4(mix(sky,haze,smoothstep(.56,1.,cloud)*.65),1.);
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=20;scene.add(sky)
 function update(c,target,dt){
  const a=(c.time-6)*Math.PI/12,y=.67*Math.sin(a),solar=new V(.28*Math.cos(a),y,-.85).normalize()
  const day=smooth(-.13,.16,y),dusk=Math.exp(-((y-.1)**2)*15),cloud=c.cloud/100
  const over=smooth(.31,.98,cloud),dir=solar.clone().multiplyScalar(y<-.05?-1:1)
  dir.y=Math.max(.07,dir.y);dir.normalize()
  const col=(a,b,d)=>new C(a).lerp(new C(b),day).lerp(new C(d),dusk*.95*(1-over))
  const shine=col(0xb7d8ff,0xfff3de,0xff9c4f).multiplyScalar((1-over*.88)*(.12+.88*day))
  const haze=col(0x324561,0xb2d4ed,0xebc3b0).lerp(new C(0xa1b3c7).multiplyScalar(.14+.86*day),over*.83)
  const zenith=col(0x040920,0x2365a3,0x274571).lerp(haze,over*.37)
  const horizon=col(0x344462,0xd3edf6,0xffba86).lerp(haze,over)
  sun.color.copy(shine);sun.intensity=4.5
  sun.target.position.copy(target);sun.position.copy(target).addScaledVector(dir,68)
  skyLight.color.copy(new C(0x96bcfb).lerp(new C(0xdce5fc),over*.69))
  skyLight.groundColor.set(0x8faace);skyLight.intensity=mix(.21,1.54,day)*(1-.22*over)
  flow.x+=c.wx*dt;flow.y+=c.wz*dt;gust.z=Math.max(0,gust.z-dt*.54)
  set({day,dusk,solar,lightDir:dir,shine,haze,zenith,horizon,cloud,clockT:c.elapsed,
   breeze:new T.Vector2(c.wx,c.wz),veil:c.fog*.01,loadSnow:c.needles??.8})
 }
 return {update,uniforms,set,sun,gust}
}
// Linear HDR scene, depth-aware atmospheric integration and two-pass glow.
export function optics(renderer,camera,env){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
 const a=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}),b=a.clone()
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const vertexShader=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
 const blur=new T.ShaderMaterial({vertexShader,uniforms:{src:{value:null},delta:{value:new T.Vector2()}},fragmentShader:`
 uniform sampler2D src;uniform vec2 delta;varying vec2 v;
 void main(){vec3 c=vec3(0.);
 for(int i=-5;i<=5;i++){
  vec3 s=texture2D(src,v+delta*float(i)).rgb;
  if(delta.x>0.)s=max(vec3(0.),s-.74);
  c+=s*(6.-abs(float(i)))/36.;
 }gl_FragColor=vec4(c,1.);}`})
 const final=new T.ShaderMaterial({vertexShader,uniforms:{...env.uniforms,
  source:{value:target.texture},glow:{value:b.texture},zbuf:{value:target.depthTexture},
  inv:{value:camera.projectionMatrixInverse},world:{value:camera.matrixWorld}},
  fragmentShader:common+`
  uniform mat4 inv,world;
  uniform sampler2D source,zbuf,glow;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(source,v).rgb;
   float z=texture2D(zbuf,v).r;
   vec4 pt=inv*vec4(v*2.-1.,z*2.-1.,1.);
   vec3 ray=mat3(world)*pt.xyz/pt.w;
   float dist=length(ray);
   vec3 d=normalize(ray);
   float scatter=pow(max(dot(d,solar),0.),12.);
   float extinction=0.;
   if(dist<35.&&level>.5){
    vec2 pixel=1./vec2(textureSize(zbuf,0));
    float radius=clamp(.19*float(textureSize(zbuf,0).y)/dist,2.,33.);
    float occ=0.;
    vec2 dir=vec2(.932,.362);
    for(int i=0;i<16;i++){
     dir=mat2(-.737,.675,-.675,-.737)*dir;
     vec2 uv=v+dir*pixel*(.09+float(i)*.063)*radius;
     float z2=texture2D(zbuf,uv).r;
     float dz=-pt.z/pt.w-1./(inv[2].w*(z2*2.-1.)+inv[3].w);
     occ+=smoothstep(.023,.12,dz)*smoothstep(.6,.17,dz);
    }
    c*=1.-min(.49,occ*.046)*smoothstep(35.,17.,dist);
   }
   if(z<1.||veil>.38){
    float len=min(160.,dist),steps=level<.65?3.:6.;
    for(int i=0;i<6;i++){
     if(float(i)>=steps)break;
     vec3 p=world[3].xyz+d*len*(float(i)+hash(gl_FragCoord.xy))/steps;
     float den=exp(-max(p.y-1.,0.)*.055)*(.48+n3(vec3((p.xz-flow*.4)*.037,p.y*.06).xzy));
     extinction+=den*len/steps*(.0008+veil*.012+pow(veil,4.)*.085);
    }
    if(z<1.)extinction+=dist*.00082;
    vec3 air=haze*(.68+.12*day)+shine*scatter*(.26+.31*dusk);
    c=mix(c,air,1.-exp(-extinction));
   }
   c+=texture2D(glow,v).rgb*.32;
   c*=1.21-.28*dot(v-.5,v-.5);
   c=clamp((c*(1.98*c+.09))/(c*(1.77*c+.69)+.17),0.,1.);
   c=mix(vec3(dot(c,vec3(.21,.72,.07))),c,1.09);
   c*=1.-.38*dot(v-.5,v-.5);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)/235.;
  }`})
 return {
  resize(w,h,aa){
   target.samples=aa?4:0;target.setSize(w,h)
   a.setSize(Math.ceil(w/4),Math.ceil(h/4));b.setSize(a.width,a.height)
  },
  render(scene){
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   quad.material=blur;blur.uniforms.src.value=target.texture;blur.uniforms.delta.value.set(1/a.width,0)
   renderer.setRenderTarget(a);renderer.render(quad,cam)
   blur.uniforms.src.value=a.texture;blur.uniforms.delta.value.set(0,1/a.height)
   renderer.setRenderTarget(b);renderer.render(quad,cam)
   quad.material=final;renderer.setRenderTarget(null);renderer.render(quad,cam)
  }
 }
}

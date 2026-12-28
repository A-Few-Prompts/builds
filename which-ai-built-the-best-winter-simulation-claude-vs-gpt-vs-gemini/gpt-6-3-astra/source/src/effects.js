import * as T from 'three'
import {rng,huts} from './snow.js'
import {common} from './atmosphere.js'
import {surface} from './terrain.js'

function windAudio(){
 let ctx,buffer,filter,gain,on=false,hearth,nextPop=0
 function source(){
  const s=ctx.createBufferSource();s.buffer=buffer;return s
 }
 return {
  toggle(){
   if(!ctx){
    ctx=new AudioContext();buffer=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
    const data=buffer.getChannelData(0)
    let brown=0
    for(let i=0;i<data.length;i++){
     const n=Math.random()*2-1;brown=(brown+n*.04)*.986;data[i]=brown*.86+n*.086
    }
    const wind=source();filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.87
    hearth=ctx.createGain();hearth.gain.value=0;hearth.connect(ctx.destination)
    const embers=source(),cut=ctx.createBiquadFilter();cut.type='bandpass';cut.frequency.value=560;cut.Q.value=.62
    embers.loop=true;embers.playbackRate.value=.61;embers.connect(cut).connect(hearth);embers.start()
    gain=ctx.createGain();gain.gain.value=0;wind.loop=true;wind.connect(filter).connect(gain).connect(ctx.destination);wind.start()
   }
   ctx.resume();on=!on;return on
  },
  update(c,listener,gust){
   if(!ctx)return
   const p=ctx.currentTime
   const distance=Math.min(...huts.map(([x,z])=>Math.hypot(x-listener.x,z-listener.z)))
   const inside=Math.max(0,Math.min(1,(12-distance)/7))
   hearth.gain.setTargetAtTime(on?inside*.26:0,p,.15)
   if(on&&inside>0&&p>nextPop){
    const pop=source(),env=ctx.createGain()
    pop.playbackRate.value=1.8+Math.random()
    env.gain.setValueAtTime(.3+Math.random(),p);env.gain.exponentialRampToValueAtTime(.001,p+.06)
    pop.connect(env).connect(hearth);pop.start(p,Math.random()*5,.17);nextPop=p+.055+Math.random()*.43
   }
   filter.frequency.setTargetAtTime(260+c.velocity*49+gust*570+82*Math.sin(c.elapsed*.73),p,.12)
   gain.gain.setTargetAtTime(on?.085+Math.min(.49,c.velocity*.019)+gust*.18:0,p,.1)
  },
  boot(depth){
   if(!on)return
   const crunch=source(),vol=ctx.createGain(),eq=ctx.createBiquadFilter(),t=ctx.currentTime
   eq.type='highpass';eq.frequency.value=depth<.025?610:112
   crunch.playbackRate.value=.8+Math.random()*.4
   vol.gain.setValueAtTime(.001,t);vol.gain.linearRampToValueAtTime(.77,t+.016)
   vol.gain.exponentialRampToValueAtTime(.21,t+.079);vol.gain.linearRampToValueAtTime(.33,t+.105)
   vol.gain.exponentialRampToValueAtTime(.001,t+.26)
   crunch.connect(eq).connect(vol).connect(ctx.destination);crunch.start(t,Math.random()*6,.31)
  }
 }
}
export function particles(scene,env,vents){
 const r=rng(802),audio=windAudio()
 function points(n,vertex,fragment,extra={}){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:n*3},r),3))
  const m=new T.ShaderMaterial({uniforms:{...env.uniforms,...extra},vertexShader:common+surface+vertex,fragmentShader:common+fragment,
   transparent:true,depthWrite:false})
  const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=40
  scene.add(obj);return obj
 }
 const snow=points(54000,`
 uniform float res,precip;
 varying float vis,smear;
 void main(){
  float a=position.x,b=position.z;
  float k=fract(a*973.7),phase=clockT*(.9+k)+a*78.;
  vec3 p=position*vec3(38.,19.,38.);
  p.y-=clockT*(.79+k*.88);
  p.xz+=flow*(.58+b*.33)+vec2(sin(phase),cos(phase*.7))*(.23+.47*k);
  p=mod(p-cameraPosition,vec3(38.,19.,38.))-vec3(19.,7.,19.)+cameraPosition;
  float local=gustAt.z*smoothstep(6.,0.,distance(p.xz,gustAt.xy));
  p.xz+=vec2(cos(phase),sin(phase))*local*2.7;
  p.y+=local*1.65;
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  float z=max(-mv.z,.12);
  smear=clamp(length(breeze)*.028,0.,.76);
  gl_PointSize=clamp(res*(.012+k*k*.038)/z,1.15,19.);
  vis=smoothstep(.33,1.8,z)*smoothstep(19.,12.,z)*(.5+k*.52)*smoothstep(0.,.1,p.y-heightAt(p.xz));
 }`,`varying float vis,smear;
 void main(){
  vec2 p=gl_PointCoord-.5;
  p.y+=p.x*.31;p.y*=1.+smear*1.58;
  float a=smoothstep(.5,.16,length(p))*vis;
  gl_FragColor=vec4(vec3(1.18+1.24*day)+shine*.24,a);
 }`,{res:{value:800}})
 const mist=points(2100,`
 varying float alpha;uniform float res;
 void main(){
  vec2 xz=mod(position.xz*30.+flow*.86-cameraPosition.xz,30.)+cameraPosition.xz-15.;
  float l=gustAt.z*smoothstep(5.,0.,distance(xz,gustAt.xy));
  float y=heightAt(xz)+.087+position.y*position.y*(.64+l*1.4);
  vec4 mv=viewMatrix*vec4(xz.x,y,xz.y,1.);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(res*(.3+position.y*.54)/max(.01,-mv.z),1.,138.);
  alpha=clamp((length(breeze)-3.)*.006+l*.23,0.,.21)*smoothstep(1.,3.,-mv.z)*smoothstep(15.,9.,-mv.z)*smoothstep(0.,.12,baseAt(xz).g);
 }`,`varying float alpha;
 void main(){
  vec2 q=gl_PointCoord-.5;q.y*=1.78;
  gl_FragColor=vec4(vec3(.12+.85*day),alpha*smoothstep(.5,.05,length(q)));
 }`,{res:snow.material.uniforms.res})
 const puff=points(420,`
 attribute vec4 birth;
 varying float alpha;uniform float res;
 void main(){
  float t=clockT-birth.w;
  vec3 p=birth.xyz+(position-vec3(.5,0.,.5))*vec3(1.2,1.7,1.2)*t;
  p.xz+=breeze*.076*t;p.y-=2.8*t*t;
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(res*.042/max(.1,-mv.z),1.,29.);
  alpha=t<0.?0.:.79*smoothstep(.56,.1,t);
 }`,`varying float alpha;
 void main(){gl_FragColor=vec4(vec3(.24+.83*day),alpha*smoothstep(.5,.1,length(gl_PointCoord-.5)));}`,
 {res:snow.material.uniforms.res})
 const birth=new T.BufferAttribute(new Float32Array(420*4).fill(-1000),4)
 puff.geometry.setAttribute('birth',birth)
 const exhaust=points(256,`
 uniform vec3 chimneys[4];uniform float res;
 varying float alpha;
 void main(){
  float t=fract(position.y+clockT*.116);
  vec3 p=chimneys[gl_VertexID%4]+vec3(0.,t*6.,0.);
  p.xz+=(position.xz-.5)*(.35+1.84*t)+breeze*.42*t*t;
  p.x+=sin(t*9.+clockT*.85)*.29*t;
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;gl_PointSize=clamp(res*(.52+3.4*t)/max(.01,-mv.z),1.,192.);
  alpha=(1.-t)*.19;
 }`,`varying float alpha;
 void main(){gl_FragColor=vec4(haze*.64+.1,alpha*smoothstep(.5,.04,length(gl_PointCoord-.5)));}`,
 {res:snow.material.uniforms.res,chimneys:{value:vents}})
 let head=0
 return {audio,
  step(x,y,z,d,user){
   if(user)audio.boot(d)
   if(d<.01)return
   for(let i=0;i<32;i++)birth.setXYZW((head++)%420,x+(r()-.5)*.15,y,z+(r()-.5)*.15,env.uniforms.clockT.value)
   birth.needsUpdate=true
  },
  update(c,res,listener){
   snow.geometry.setDrawRange(0,Math.round(c.solid*536))
   snow.material.uniforms.res.value=res
   audio.update(c,listener,env.gust.z)
  },hide(value){for(const p of [snow,mist,puff,exhaust])p.visible=!value}
 }
}

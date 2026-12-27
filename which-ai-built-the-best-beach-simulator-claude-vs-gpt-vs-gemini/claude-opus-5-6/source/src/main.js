import * as THREE from 'three';import {SunLight} from 'three/addons/lights/SunLight.js';import PACK from 'virtual:pack';
import {U,SIM,GLSL_COMMON,GLSL_WATER,makeNoise,pass,run,rt,V2,V3,clamp,sstep,mix} from './core.js';import {heightAt,groundY,inland,bakeBed,innerChunks,outerLand,outerSea} from './world.js';import {Ocean,waterMaterial} from './ocean.js';import {Sky,skyDome} from './sky.js';import {sandMaterial} from './mats.js';import {loadAssets} from './assets.js';import {buildVegetation,buildProps} from './veg.js';import {SandMap} from './sand.js';import {Post} from './post.js';import {makeRain,Spray,Birds,Lightning} from './fx.js';import {Audio} from './audio.js';import {buildUI,PRESETS} from './ui.js';
const L=document.getElementById('l'),step=async(t,w)=>{L.querySelector('small').textContent=t;L.querySelector('i').style.setProperty('--w',w+'%');await new Promise(r=>setTimeout(r,30));};
const fail=m=>{L.querySelector('p').textContent=m;L.querySelector('small').textContent='';};
async function main(){
 const canvas=document.getElementById('v');let r;try{r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false,depth:false});}catch(e){return fail('This page needs WebGL 2. Turn on hardware acceleration in your browser and reload.');}
 const gl=r.getContext();if(!gl.getExtension('EXT_color_buffer_float')||!gl.getExtension('OES_texture_float_linear'))return fail('This graphics device cannot run the water simulation. It needs floating point textures.');
 const di=gl.getExtension('WEBGL_debug_renderer_info'),gpu=di?gl.getParameter(di.UNMASKED_RENDERER_WEBGL):'';const mobile=/Android|iPhone|iPad/i.test(navigator.userAgent);const qs=new URLSearchParams(location.search);const Q=qs.has('q')?+qs.get('q'):(mobile||/Intel|UHD|Iris|SwiftShader|Mali|Adreno/i.test(gpu)?0:1);
 r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.info.autoReset=false;
 const scene=new THREE.Scene(),wet=new THREE.Scene();const cam=new THREE.PerspectiveCamera(62,1,.1,40000);
 await step('Unpacking scanned plants and rocks',8);makeNoise(r);const A=await loadAssets(PACK,r);
 await step('Shaping the bay',30);const props=buildProps(scene,A);bakeBed(props.raster);
 const chunks=innerChunks(8);const sandI=sandMaterial(1),sandO=sandMaterial(0);for(const g of chunks){const m=new THREE.Mesh(g,sandI);m.receiveShadow=true;scene.add(m);}const ol=new THREE.Mesh(outerLand(),sandO);ol.receiveShadow=true;scene.add(ol);
 await step('Planting palms and dune grass',48);const veg=buildVegetation(scene,A);
 await step('Growing clouds',62);const sun=new SunLight(0xffffff,10);sun.castShadow=true;sun.shadow.mapSize.set(Q?3072:1536,Q?3072:1536);sun.shadow.camera.far=130;sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=1.6;scene.add(sun);
 // targets T follow the controls, P is the smoothed state of the world
 const T={time:15.1,sunAz:0,wind:4.5,windDir:200,wave:.85,freq:1/7.5,tide:0,cloud:.30,rain:0,storm:0,clarity:1.15,veg:.85,vol:.75,haze:1/15000};const P={...T,period:7.5};let rate=1.5;
 const sky=new Sky(r,Q);scene.add(skyDome());const post=new Post(r,Q);post.rayK=1;
 const setU=()=>{const a=P.windDir*Math.PI/180;U.uWindDir.value.set(-Math.sin(a),Math.cos(a));U.uWind.value=P.wind;U.uTide.value=P.tide;U.uClarity.value=P.clarity;U.uRain.value=P.rain;U.uStorm.value=P.storm;U.uHaze.value=P.haze;P.period=1/P.freq;};if(!Q)T.veg=P.veg=.5;setU();
 for(let i=0;i<3;i++)sky.update(P,.016,scene,sun,true);
 await step('Filling the ocean',76);const ocean=new Ocean(r);const wi=waterMaterial(true,post),wo=waterMaterial(false,post);for(const g of chunks)wet.add(new THREE.Mesh(g,wi));wet.add(new THREE.Mesh(outerSea(),wo));wet.children.forEach(m=>{m.frustumCulled=m.material===wi;});
 const sand=new SandMap(r,Q?4096:2048);const spray=new Spray(r,Q);wet.add(spray.mesh);const rain=makeRain();wet.add(rain);const bolts=new Lightning(wet);const birds=new Birds(scene,A);const audio=new Audio();audio.birds=birds.b;
 veg.setDensity(P.veg);const cols=[...props.colliders,...veg.colliders];
 // small probe texture, read back asynchronously: surf energy along the shore, water at the walker and at the pointer
 const probe=rt(16,2,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});const pu={...U,a:{value:V2()},b:{value:V2()}};const pm=pass(GLSL_COMMON+GLSL_WATER+`uniform vec2 a,b;out vec4 o;void main(){ivec2 c=ivec2(gl_FragCoord.xy);if(c.y==0){float s=0.;for(int i=0;i<40;i++)s+=textureLod(tFoam,vec2((float(c.x)+h11(float(i)))/16.,.12+.75*float(i)/40.),0.).x;o=vec4(s/40.);}else{vec2 u=simUV(c.x==0?a:b);vec4 s=textureLod(tSim,u,0.);o=vec4(s.x,s.yz,textureLod(tFoam,u,0.).z);}}`,pu);const pb=new Float32Array(128);let pbusy=false;const energy=new Float32Array(16);const water={h:0,u:0,w:0,wet:0,ph:0};
 // --- interaction ------------------------------------------------------------------
 let mode='walk',yaw=0,pitch=0;const pos=V3(7,0,17.5),vel=V3();const look=(tx,ty,tz)=>{const d=V3(tx,ty,tz).sub(cam.position);yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));};
 pos.y=heightAt(pos.x,pos.z)+1.68;cam.position.copy(pos);look(-26,1.6,-8);const keys=new Set();let lock=false,drag=0,mx=0,my=0,hover=false;const ptr=V3(),last=V3();let hasP=false;
 const ui=buildUI(T,{change(k){rate=k==='time'||k==='sunAz'?5:2.4;if(k==='veg')veg.setDensity(T.veg);if(k==='vol')audio.setVol(T.vol);},preset,mode:setMode,sound,flow(v){flow=v;}});let flow=false;
 function preset(k){const p=PRESETS[k];if(!p)return;for(const q of['cloud','rain','storm','wind','wave','clarity','haze'])T[q]=p[q];T.freq=1/p.period;rate=.42;for(const q of['cloud','rain','wind','wave','freq','clarity'])ui.show(q,T[q]);ui.mark(k);}
 async function sound(){if(!audio.c||!audio.on){await audio.start();audio.setVol(T.vol);ui.sound(true);}else{audio.mute(true);ui.sound(false);}}
 function setMode(m){mode=m;if(m==='walk'){pos.x=clamp(pos.x,-150,150);if(inland(pos.x,pos.z)<-14){let z=pos.z;for(let i=0;i<12;i++)z+=12-inland(pos.x,z);pos.z=z;}}if(m==='cine'){cineT=0;document.exitPointerLock?.();}ui.mode(m);}
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='range'&&e.code.startsWith('Arrow'))return;if(e.code==='Tab'&&document.activeElement===document.body||e.code==='Tab'&&lock){ui.toggle();e.preventDefault();return;}if(e.ctrlKey||e.metaKey||e.altKey)return;keys.add(e.code);const k={Digit1:'sunny',Digit2:'breezy',Digit3:'overcast',Digit4:'rain',Digit5:'storm'}[e.code];if(k)preset(k);if(e.code==='KeyF')setMode(mode==='fly'?'walk':'fly');if(e.code==='KeyC')setMode(mode==='cine'?'walk':'cine');if(e.code==='KeyM')sound();if(e.code==='KeyH')ui.clean();if(mode==='cine'&&/^Key[WASD]$|^Arrow/.test(e.code))setMode('fly');});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 let down=null;canvas.addEventListener('pointerdown',e=>{document.activeElement?.blur?.();if(!audio.c)sound();drag=e.button===2||e.pointerType==='touch'?2:1;hasP=false;down={x:e.clientX,y:e.clientY,t:performance.now(),moved:0};mx=e.clientX;my=e.clientY;hover=true;if(!lock)canvas.setPointerCapture(e.pointerId);});
 addEventListener('pointerup',e=>{if(down&&!lock&&drag===1&&down.moved<5&&performance.now()-down.t<260&&mode!=='cine'&&e.target===canvas)canvas.requestPointerLock?.();drag=0;hasP=false;down=null;});
 addEventListener('pointermove',e=>{if(lock||drag===2){const s=drag===2&&!lock?.0042:.0021;yaw-=e.movementX*s;pitch=clamp(pitch-e.movementY*s,-1.5,1.5);if(drag===2&&mode==='cine')setMode('fly');}if(down)down.moved+=Math.abs(e.movementX)+Math.abs(e.movementY);mx=e.clientX;my=e.clientY;hover=e.target===canvas||lock;});
 document.addEventListener('pointerlockchange',()=>{lock=document.pointerLockElement===canvas;ui.cross(lock);});
 canvas.addEventListener('wheel',e=>{cam.fov=clamp(cam.fov+e.deltaY*.02,24,80);cam.updateProjectionMatrix();e.preventDefault();},{passive:false});
 const ray=new THREE.Raycaster();function pick(out){ray.setFromCamera(lock?new THREE.Vector2(0,0):new THREE.Vector2(mx/innerWidth*2-1,1-my/innerHeight*2),cam);const o=ray.ray.origin,d=ray.ray.direction;let t=.3;for(let i=0;i<70;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;const g=Math.max(heightAt(x,z),P.tide-.02);const dy=y-g;if(dy<.012){out.set(x,g,z);return t;}t+=Math.max(.03,dy*.55);if(t>70)return 0;}return 0;}
 let stride=0,left=false,bob=0,cineT=0,dist0=0;const fwd=V3(),rt_=V3();
 const shots=[// cinematic rails: from, to, look from, look to, seconds
  [[14,1.9,13],[-6,1.5,9],[-30,1.4,-4],[-34,1,-3],17],[[-22,.75,2.5],[-19,1.1,-9],[-34,.9,-5],[-60,1.5,-40],15],[[30,15,-34],[-22,9,-26],[-6,2,20],[-40,4,22],20],[[4,2.0,30],[2,1.7,17],[-2,1.6,-20],[-6,1.4,-30],14],[[-3,-1.4,-27],[8,-1.7,-31],[4,-2.6,-60],[30,-1.4,-50],12],[[46,5,14],[60,3,-14],[62,1,-4],[56,1,0],16],[[-90,34,-70],[-40,48,-95],[0,2,10],[20,2,24],22]];
 const c3=(a,b,k)=>V3(mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));
 function move(dt){const K=k=>keys.has(k)?1:0;let f=K('KeyW')+K('ArrowUp')-K('KeyS')-K('ArrowDown'),s=K('KeyD')+K('ArrowRight')-K('KeyA')-K('ArrowLeft');const n=Math.hypot(f,s)||1;f/=n;s/=n;const run=K('ShiftLeft')||K('ShiftRight');
  if(mode==='cine'){cineT+=dt;let t=cineT,i=0;while(t>shots[i][4]){t-=shots[i][4];i=(i+1)%shots.length;}const q=shots[i],k0=t/q[4],k=k0*k0*(3-2*k0)*.6+k0*.4;pos.copy(c3(q[0],q[1],k));if(pos.y>0)pos.y=Math.max(pos.y,heightAt(pos.x,pos.z)+.55,P.tide+P.wave*.9*(pos.z<4?1:0)+.35);cam.position.copy(pos);const l=c3(q[2],q[3],k);look(l.x,l.y,l.z);post.fade=sstep(0,.6,t)*sstep(q[4],q[4]-.6,t);vel.set(0,0,0);}
  else{post.fade=1;fwd.set(-Math.sin(yaw),0,-Math.cos(yaw));rt_.set(-fwd.z,0,fwd.x);
   if(mode==='fly'){const sp=run?26:8;const D=V3(fwd.x*Math.cos(pitch),Math.sin(pitch),fwd.z*Math.cos(pitch));const w=D.multiplyScalar(f*sp).addScaledVector(rt_,s*sp);w.y+=(K('KeyE')+K('Space')-K('KeyQ'))*sp*.7;vel.lerp(w,1-Math.exp(-dt*3));pos.addScaledVector(vel,dt);pos.y=clamp(pos.y,heightAt(pos.x,pos.z)+.35,420);pos.x=clamp(pos.x,-900,900);pos.z=clamp(pos.z,-900,500);cam.position.copy(pos);}
   else{const dp=Math.max(0,water.h);const sp=(run?4.6:1.9)*(1-.62*clamp(dp/1.1));vel.x+=(fwd.x*f*sp+rt_.x*s*sp-vel.x)*(1-Math.exp(-dt*9));vel.z+=(fwd.z*f*sp+rt_.z*s*sp-vel.z)*(1-Math.exp(-dt*9));let nx=pos.x+vel.x*dt+water.u*clamp(dp-.3)*dt*.25,nz=pos.z+vel.z*dt+water.w*clamp(dp-.3)*dt*.25;
     for(const c of cols){const dx=nx-c[0],dz=nz-c[1],q=dx*dx+dz*dz,R=c[2]+.25;if(q<R*R&&q>1e-6){const l=Math.sqrt(q);nx=c[0]+dx/l*R;nz=c[1]+dz/l*R;}}
     nx=clamp(nx,-185,185);if(inland(nx,nz)<-26||inland(nx,nz)>140){nx=pos.x;nz=pos.z;}const mv=Math.hypot(nx-pos.x,nz-pos.z);pos.x=nx;pos.z=nz;const g=heightAt(nx,nz);
     stride+=mv;bob+=mv*(run?2.4:4.15);const S=run?1.12:.74;if(stride>S){stride=0;left=!left;const sx=pos.x+rt_.x*(left?-.11:.11),sz=pos.z+rt_.z*(left?-.11:.11);const md=Math.atan2(vel.z,vel.x)-Math.PI/2;if(water.h<.5&&inland(sx,sz)<44)sand.foot(sx,sz,md+(left?.12:-.12),left);audio.step(sx,g,sz,water.h,water.wet);if(water.h>.03){ocean.drop(sx,sz,.16,-.03-.03*clamp(water.h));ocean.impulse(sx,sz,.45,.03,vel.x*.25,vel.z*.25);}}
     if(water.h>.15&&mv>.001&&Math.random()<.5)ocean.drop(pos.x+(Math.random()-.5)*.3,pos.z+(Math.random()-.5)*.3,.14,.012*Math.min(1,mv/dt));
     const eye=g+1.68+Math.sin(bob*2)*.018;const fl=water.h+g+.45;pos.y+=(Math.max(eye,fl)-pos.y)*(1-Math.exp(-dt*11));cam.position.copy(pos);cam.position.addScaledVector(rt_,Math.sin(bob)*.012);}}
  cam.rotation.set(pitch,yaw,mode==='walk'?Math.sin(bob)*.0018:0,'YXZ');cam.updateMatrixWorld();}
 function interact(dt){if(!hover||mode==='cine'&&!drag){hasP=false;return;}const t=pick(ptr);if(!t){hasP=false;return;}const mvd=hasP?last.distanceTo(ptr):0;if(hasP&&mvd<.004&&drag!==1)return;
  const d=inland(ptr.x,ptr.z),g=heightAt(ptr.x,ptr.z);const wetHere=g<P.tide+.02||water.ph>.02;const n=Math.min(8,Math.max(1,Math.ceil(mvd/.045)));
  if(wetHere){if(mvd>.01||drag===1){const v=hasP?clamp(mvd/dt/3):0;const k=drag===1?1:.35;for(let i=1;i<=Math.min(4,n);i++){const q=i/Math.min(4,n);ocean.drop(mix(last.x,ptr.x,hasP?q:1),mix(last.z,ptr.z,hasP?q:1),drag===1?.17:.10,-(.012+.03*v)*k*(drag===1?1.4:1));}
    if(drag===1){ocean.impulse(ptr.x,ptr.z,.8,(down&&performance.now()-down.t<90?-.16:.02),(ptr.x-last.x)/Math.max(dt,.01)*.10*(hasP?1:0),(ptr.z-last.z)/Math.max(dt,.01)*.10*(hasP?1:0));if((acS+=dt)>.13&&mvd>.02){acS=0;audio.splash(ptr.x,ptr.y,ptr.z,.3+v*.6);}}}}
  else if(drag===1&&d<44&&t<22){for(let i=1;i<=n;i++){const q=hasP?i/n:1;sand.mark(mix(last.x,ptr.x,q),mix(last.z,ptr.z,q),.075+t*.0012,.034);}if((acS+=dt)>.09&&mvd>.01){acS=0;audio.scrape(ptr.x,ptr.y,ptr.z);}}
  last.copy(ptr);hasP=true;}
 let acS=0;
 // --- frame loop with dynamic resolution -----------------------------------------------
 let scale=1,ft=16,adj=0,exp=.16;const maxPR=Q?1.5:1;const cv=document.createElement('canvas');function size(){const pr=Math.min(devicePixelRatio||1,maxPR)*scale;const w=Math.max(320,Math.round(innerWidth*pr/2)*2),h=Math.max(200,Math.round(innerHeight*pr/2)*2);if(canvas.width!==w||canvas.height!==h){r.setPixelRatio(1);r.setSize(w,h,false);}post.size(w,h);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}size();addEventListener('resize',size);
 const api={cine(t){setMode('cine');cineT=t;},T,P,U,cam,pos,r,ocean,sky,post,sand,audio,bolts,water,preset,setMode,stats:()=>({ft,scale,w:canvas.width,h:canvas.height,calls:api.calls,tris:api.tris}),view(x,y,z,a,b,c){mode='fly';ui.mode('fly');pos.set(x,y,z);cam.position.copy(pos);vel.set(0,0,0);look(a,b,c);},snap(){Object.assign(P,T);setU();},lockScale:false};window.beach=api;
 function tick(dt){U.uDt.value=dt;U.uTime.value+=dt;if(flow){T.time=(T.time+dt/30)%24;ui.show('time',T.time);}
  const k=1-Math.exp(-dt*rate);for(const q of['wind','wave','tide','cloud','rain','storm','clarity','veg','vol','sunAz'])P[q]+=(T[q]-P[q])*(q==='sunAz'||q==='tide'?1-Math.exp(-dt*2.5):k);P.freq+=(T.freq-P.freq)*k;P.haze=1/mix(1/P.haze,1/T.haze,k);let dA=((T.windDir-P.windDir+540)%360)-180;P.windDir+=dA*k;let dT=((T.time-P.time+36)%24)-12;P.time=(P.time+dT*(1-Math.exp(-dt*3.5))+24)%24;
  setU();U.uWet.value+=((P.rain>.05?clamp(P.rain*1.5):0)-U.uWet.value)*(1-Math.exp(-dt*(P.rain>.05?.25:.035)));
  move(dt);interact(dt);
  const flash=bolts.update(dt,P,cam,(D,x,z)=>audio.thunder(D,x,z));
  sky.update(P,dt,scene,sun);if(flash>.02){U.uSkyE.value.addScaledVector(V3(.8,.88,1),flash*.55);}scene.environmentIntensity=1+flash*1.2;
  const ce=V3(Math.sin(yaw)*-6+cam.position.x,0,Math.cos(yaw)*-6+cam.position.z);if(hasP&&ptr.distanceTo(cam.position)<30&&(U.uRain.value<.05)){ce.x=mix(ce.x,ptr.x,.6);ce.z=mix(ce.z,ptr.z,.6);}
  ocean.step(P,dt,ce);sand.update(dt,cam.position);spray.update(dt,cam.position.x-Math.sin(yaw)*30);birds.update(U.uTime.value,dt,P);rain.visible=P.rain>.01;
  pu.a.value.set(pos.x,pos.z);pu.b.value.set(ptr.x,ptr.z);if(!pbusy){pbusy=true;run(r,pm,probe);r.readRenderTargetPixelsAsync(probe,0,0,16,2,pb).then(()=>{for(let i=0;i<16;i++)energy[i]=pb[i*4];water.h=pb[64];water.u=pb[65];water.w=pb[66];water.wet=pb[67];water.ph=pb[68];pbusy=false;}).catch(()=>{pbusy=false;});}
  // exposure follows scene light like a camera on auto
  const s=U.uSunCol.value,E=(s.x*.3+s.y*.6+s.z*.1)*Math.max(.12,U.uSunDir.value.y)*.3183*mix(.55,1,sky.shade)*mix(.35,1,sky.shade)+(sky.sky.x*.3+sky.sky.y*.6+sky.sky.z*.1);const want=clamp(.82*Math.pow(E+.0015,-.74),.05,7);exp*=Math.pow(want/exp,1-Math.exp(-dt*1.6));if(!api.warm)exp=want;post.uExp.value=exp*(post.fade??1)*(api.ev||1);
  const gy=heightAt(cam.position.x,cam.position.z);const under=cam.position.y<P.tide+(mode==='walk'?0:(water.h+gy-P.tide)*(Math.abs(cam.position.x)<190&&cam.position.z>-90&&cam.position.z<20?1:0))-.02&&gy<P.tide;post.fin.uniforms.uUnder.value=under?1:0;post.fin.uniforms.uLens.value=under?0:P.rain*sstep(-.35,.25,pitch+.1)*.8;cam.under=under;cam.position.under=under;
  const f=V3();cam.getWorldDirection(f);audio.update(dt,cam.position,f,P,energy,x=>{let z=0;for(let i=0;i<4;i++)z-=inland(x,z);return z;},U.uNight.value);
  r.info.reset();post.render(scene,wet,cam,null);api.calls=r.info.render.calls;api.tris=r.info.render.triangles;}
 await step('Rolling in the first waves',88);for(let i=0;i<900;i++)ocean.step(P,1/60,cam.position);
 await step('Compiling shaders',95);tick(.016);tick(.016);api.warm=true;await new Promise(q=>setTimeout(q,60));for(let i=0;i<3;i++)tick(.016);api.tick=tick;
 let t0=performance.now();r.setAnimationLoop(t=>{if(api.pause)return;let dt=(t-t0)/1000;t0=t;if(dt<=0)return;const raw=dt*1000;dt=Math.min(dt,.05);if(document.hidden)return;tick(dt);
  if(raw<200)ft=mix(ft,raw,.05);if(!api.lockScale&&(adj+=dt)>1.6){adj=0;if(ft>19.5&&scale>.55){scale*=.88;size();}else if(ft<14&&scale<1){scale=Math.min(1,scale*1.06);size();}}});
 L.style.opacity=0;L.style.pointerEvents='none';setTimeout(()=>L.remove(),1300);ui.mark('sunny');ui.mode('walk');api.ready=true;
}
main().catch(e=>{console.error(e);fail('The beach could not start: '+e.message);});

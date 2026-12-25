import * as T from 'three';
import {V} from './models.js';
import {chartTexture,oceanNoise,Wake} from './textures.js';
import {skyVertex,skyFragment,copyVertex,copyFragment,waveVertex,waveFragment} from './shaders.js';
import {buildWorld} from './coast.js';
import {clamp,depth,sounding,land,rng,smooth} from './physics.js';

function surface(){
  const count=336,g=new T.PlaneGeometry(2,2,count,count);
  g.rotateX(-Math.PI/2);
  const a=g.attributes.position;
  const warp=x=>x*(19+53*x*x+474*x**6);
  for(let i=0;i<a.count;i++)a.setXYZ(i,warp(a.getX(i)),0,warp(a.getZ(i)));
  return g;
}

// Bow drops inherit some forward momentum and fall back through the displaced surface.
function bowSpray(scene){
  const count=320,rnd=rng(15),drops=[],g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
  const mesh=new T.Points(g,new T.PointsMaterial({color:0xedfffe,size:.046,opacity:.72,transparent:true,depthWrite:false}));
  mesh.frustumCulled=false;scene.add(mesh);
  let last=0;
  return (boat,sea,reset)=>{
    if(reset){drops.length=0;last=sea.time;return}
    const dt=Math.min(.1,sea.time-last),v=boat.speed;
    const intensity=clamp((Math.abs(v)-2)*.155);
    last=sea.time;
    const {x,y,z}=boat.position,s=Math.sin(boat.heading),c=Math.cos(boat.heading);
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];
      d.x+=dt*d.u;d.z+=dt*d.w;d.v-=dt*9.81;d.y+=dt*d.v;d.life-=dt;
      if(d.life<=0||d.y<sea.at(d.x,d.z)-.06)drops.splice(i,1);
    }
    const emit=Math.floor(dt*intensity*552+rnd());
    for(let i=0;i<emit&&drops.length<count;i++){
      const side=rnd()>.5?1:-1,f=v>0?1.55+rnd()*.91:-2.72;
      const b=side*(1.06-.3*(Math.abs(f)-1.6));
      const ax=x+b*c+f*s,az=z+b*s-f*c,level=sea.at(ax,az);
      const across=side*(.49+2.35*rnd()),along=(rnd()*.75+.11)*v;
      drops.push({x:ax,y:level+.038,z:az,u:c*across+s*along,w:s*across-c*along,
         v:.72+rnd()*1.94+clamp(level-y)*1.69,life:.23+rnd()*.38});
    }
    drops.forEach(({x,y,z},i)=>g.attributes.position.setXYZ(i,x,y,z));
    g.setDrawRange(0,drops.length);g.attributes.position.needsUpdate=true;mesh.visible=!!drops.length;
  };
}

function weather(scene){
  const rnd=rng(56);
  const rainData=new Float32Array(6*3250);
  const grain=new Float32Array(3*880);
  for(let i=0;i<rainData.length;i++)rainData[i]=rnd();
  for(let i=0;i<grain.length;i++)grain[i]=rnd();
  const geom=new T.BufferGeometry(),drops=new T.BufferGeometry();
  geom.setAttribute('position',new T.BufferAttribute(new Float32Array(grain.length),3));
  drops.setAttribute('position',new T.BufferAttribute(new Float32Array(rainData.length),3));
  const dust=new T.Points(geom,new T.PointsMaterial({size:.024,color:0xa2f8ff,transparent:true,opacity:.49,depthTest:false}));
  const rain=new T.LineSegments(drops,new T.LineBasicMaterial({color:0xe3f6ff,transparent:true,opacity:.27,depthTest:false}));
  dust.frustumCulled=rain.frustumCulled=false;scene.add(dust,rain);
  return (cam,sea,under)=>{
    dust.visible=under;rain.visible=!under&&sea.storm>2;
    const t=sea.time;
    if(under){
      const a=geom.attributes.position;
      for(let i=0;i<a.count;i++){
        const x=grain[3*i],z=grain[3*i+2];
        a.setXYZ(i,cam.x+18*(x-.5)+Math.sin(t*.48+11*z)*.27,cam.y+((grain[3*i+1]+t*.014)%1-.5)*9,cam.z+18*(z-.5));
      }
      a.needsUpdate=true;
    }else if(rain.visible){
      const a=drops.attributes.position;
      const count=Math.floor(3250*sea.storm*.01);
      for(let i=0;i<count;i++){
        const j=i*6,h=(rainData[j+1]+t*(1+rainData[j+3]*.17))%1;
        const x=cam.x+25*(rainData[j]-.5)+h*3,y=cam.y+16*(.76-h),z=cam.z+25*(rainData[j+2]-.5);
        a.setXYZ(2*i,x,y,z);a.setXYZ(2*i+1,x+.059,y-.325,z+.037);
      }
      drops.setDrawRange(0,count*2);a.needsUpdate=true;
    }
  };
}

export function oceanRenderer(canvas,sea,boat){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;
  const scene=new T.Scene(),water=new T.Scene(),overlay=new T.Scene(),background=new T.Scene();
  const cam=new T.PerspectiveCamera(45,1,.12,810),mirror=new T.PerspectiveCamera();
  const color=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  const reflection=new T.WebGLRenderTarget(1,1);
  const wake=new Wake();
  const val=value=>({value});
  const env={
    uNoise:val(oceanNoise()),uChart:val(chartTexture()),uWake:val(wake.map),
    uTime:val(0),uStorm:val(0),uWind:val(0),uDepth:val(0),uChop:val(0),uHeight:val(1),
    uTrains:val(sea.trains.map(()=>new T.Vector4())),uMarks:val(Array.from({length:7},()=>new T.Vector2())),
    uOrigin:val(new T.Vector2()),uBoat:val(new T.Vector2()),uMirror:val(new T.Matrix4()),uInverse:val(new T.Matrix4()),
    uSun:val(V(-.502,.325,-.866).normalize()),uHaze:val(V()),uRes:val(new T.Vector2()),uUnder:val(0),
    uColor:val(color.texture),uZ:val(color.depthTexture),uReflection:val(reflection.texture)
  };
  const shader=(vertexShader,fragmentShader)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:env,side:T.DoubleSide,depthWrite:false,depthTest:false});
  const sky=new T.Mesh(new T.SphereGeometry(440,28,16),shader(skyVertex,skyFragment));
  sky.material.side=T.BackSide;sky.frustumCulled=false;sky.renderOrder=-1000;scene.add(sky);
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),shader(copyVertex,copyFragment));
  plane.frustumCulled=false;background.add(plane);
  const seaMesh=new T.Mesh(surface(),shader(waveVertex,waveFragment));
  seaMesh.material.depthWrite=seaMesh.material.depthTest=true;
  seaMesh.frustumCulled=false;water.add(seaMesh);
  const light=new T.DirectionalLight(0xffebcf,2.45),ambient=new T.HemisphereLight(0xd6edff,0x92b7c0,1.74);
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:2,far:60});
  light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.028;light.shadow.bias=-.00033;
  const bounce=new T.DirectionalLight(0xffe1c2,.78);
  bounce.position.set(1,.27,.31);
  scene.add(light,light.target,ambient,bounce);
  scene.fog=new T.FogExp2(0xc6dfed,.0036);
  const world=buildWorld(scene,env,sea,boat);
  const particles=weather(overlay),spray=bowSpray(scene),clip=[new T.Plane(V(0,1,0),.19)];
  const look=V(),up=V(0,1,0),ray=V(),right=V();
  const clear=V(.77,.866,.933),gale=V(.345,.435,.52);
  let width,height;
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    const scale=Math.min(devicePixelRatio,Math.sqrt(2350000/(width*height)),1.6);
    const w=Math.round(width*scale),h=Math.round(height*scale);
    renderer.setSize(w,h,false);cam.aspect=width/height;
    color.setSize(w,h);reflection.setSize(Math.ceil(w*.66),Math.ceil(h*.66));env.uRes.value.set(w,h);
  }
  resize();
  window.addEventListener('resize',resize);
  const camera={mode:'Chase',az:.904,tilt:.255,range:14.4};
  function positionCam(){
    const {x,y,z}=boat.position,{heading:h}=boat;
    const narrow=clamp((1.43-cam.aspect)*1.73);
    const az=camera.az-h,under=camera.mode==='Underwater';
    cam.up.copy(up);
    if(camera.mode==='Helm'){
      const a=camera.az-h-.904;
      cam.position.set(x+Math.sin(h)*1.064,2.728+y,z-Math.cos(h)*1.064);
      look.set(-Math.sin(a),camera.tilt-.313+boat.pitch*.7,-Math.cos(a)).multiplyScalar(12).add(cam.position);
      cam.fov=70;
    }else{
      const r=camera.range*(1+narrow*.69);
      const horiz=r*Math.cos(camera.tilt);
      let distance=under?camera.range*.625:horiz;
      for(let l=1;l<distance;l+=.64){
        const ax=x+Math.sin(az)*l,azp=z+Math.cos(az)*l;
        const blocked=under?depth(sounding(ax,azp),sea.depth)<1.6:land(ax,azp)>1.5+l*Math.tan(camera.tilt);
        if(blocked){distance=Math.max(under?1.52:3.2,l-.72);break}
      }
      cam.position.set(x+Math.sin(az)*distance,0,z+Math.cos(az)*distance);
      const {x:cx,z:cz}=cam.position;
      if(under){
        const floor=depth(sounding(cx,cz),sea.depth);
        const surface=sea.at(cx,cz);
        cam.position.y=Math.max(-floor+.32,Math.min(surface-.4,-2.81-(camera.tilt-.255)*5));
        look.set(x,y-.84+Math.min(distance,6)*(.255-camera.tilt)*1.1,z);
      }else{
        cam.position.y=Math.max(sea.at(cx,cz)+.71,Math.sin(camera.tilt)*r+y*.42);
        look.set(x,1.846+y*.59+.52*narrow,z);
      }
      cam.fov=under?66:45;
    }
    cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    env.uUnder.value=under?1:0;
    env.uInverse.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
    env.uOrigin.value.set(Math.round(cam.position.x*8)/8,Math.round(cam.position.z*8)/8);
  }
  function draw(){
    const s=sea.storm*.01;
    world.draw();positionCam();
    const underwater=env.uUnder.value===1;
    env.uTime.value=sea.time;env.uStorm.value=s;env.uWind.value=sea.wind*.02;
    env.uDepth.value=sea.depth;env.uChop.value=sea.chop;env.uHeight.value=sea.wave;
    env.uBoat.value.set(boat.position.x,boat.position.z);
    world.floats.forEach(({body:{position:p}},i)=>env.uMarks.value[i].set(p.x,p.z));
    sea.trains.forEach(({x,z,p,amp},i)=>env.uTrains.value[i].set(x,z,p,amp));
    env.uHaze.value.lerpVectors(clear,gale,smooth(0,1,s));
    scene.fog.color.fromArray(env.uHaze.value.toArray()).convertSRGBToLinear();
    scene.fog.density=.00369+.00451*s;
    light.target.position.copy(boat.position);
    light.position.copy(env.uSun.value).multiplyScalar(31).add(light.target.position);
    light.intensity=3.52*(1-.86*s);ambient.intensity=2.108-1.13*s;
    bounce.intensity=.96-.87*s;
    particles(cam.position,sea,underwater);wake.paint(boat,sea.time);spray(boat,sea);
    renderer.shadowMap.needsUpdate=true;
    renderer.setRenderTarget(color);renderer.clear();renderer.render(scene,cam);
    if(!underwater){
      mirror.copy(cam);mirror.position.y*=-1;
      cam.getWorldDirection(ray);ray.y*=-1;
      right.copy(up).applyQuaternion(cam.quaternion);right.y*=-1;
      mirror.up.copy(right);mirror.lookAt(ray.add(mirror.position));mirror.updateMatrixWorld();
      env.uMirror.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      world.floor.visible=false;renderer.clippingPlanes=clip;
      renderer.setRenderTarget(reflection);renderer.clear();renderer.render(scene,mirror);
      world.floor.visible=true;renderer.clippingPlanes=[];
    }
    renderer.setRenderTarget(null);renderer.clear();
    renderer.render(background,cam);renderer.render(water,cam);renderer.render(overlay,cam);
  }
  const resetTrail=()=>{wake.trail.length=0;wake.last=-1;spray(boat,sea,true)};
  return {camera,world,draw,renderer,resetTrail};
}


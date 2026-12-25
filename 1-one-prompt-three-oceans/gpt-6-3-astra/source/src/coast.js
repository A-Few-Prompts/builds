import * as T from 'three';
import {Parts,V,launch,buoy} from './models.js';
import {Body,marks,land,noise,hazards,rng,islands,clamp,smooth,mix,depth,sounding} from './physics.js';

function lighthouse(){
  const p=new Parts(),white=0xfff3d9,scarlet=0xc7351d,iron=0x182832;
  p.cylinder([0,.15,0],2.1,2.3,1.52,0x918981);
  for(let i=0;i<3;i++)p.cylinder([0,1.94+i*2.64,0],1.63-i*.17,1.8-i*.17,2.64,i===1?scarlet:white,24);
  p.cylinder([0,8.64,0],1.67,1.25,.44,white);
  p.cylinder([0,8.914,0],1.704,1.704,.184,iron);
  p.cylinder([0,9.88,0],.99,1.07,1.8,iron);
  p.cylinder([0,9.99,0],1.052,1.052,1.17,0xffdda1);
  for(let i=0;i<14;i++){
    const x=Math.sin(i*.449),z=Math.cos(i*.449);
    p.rod([1.62*x,8.96,1.62*z],[1.62*x,9.81,1.62*z],.026,iron,5);
    p.rod([1.06*x,9.33,1.06*z],[1.06*x,10.64,1.06*z],.055,iron,5);
  }
  for(const h of [9.79,9.39])p.ring([0,h,0],1.62,.036,iron,[Math.PI/2,0,0]);
  p.cylinder([0,11.158,0],.13,1.42,1.09,scarlet,24);
  p.cylinder([0,11.944,0],.041,.091,.778,iron);
  for(let i=0;i<3;i++)p.box([1.724-.155*i,1.68+2.73*i,0],[.19,.92,.39],iron);
  for(const [x,z] of [[3,5],[5,10]]){
    p.box([x,.083,z],[4.6,4.706,3.78],white);
    for(const s of [-1,1])p.box([x,2.804,z+s*1.057],[5,.202,2.574],scarlet,[s*.477,0,0]);
    for(const s of [-1,1])p.box([x+2.31,1.32,z+s*.872],[.07,.915,.628],iron);
    p.box([x,3.194,z+.89],[.559,1.374,.464],white);
  }
  const tower=p.mesh();tower.position.set(-82,land(-82,-24)-.17,-24);tower.scale.y=.91;
  return tower;
}
function terrain(scene,env){
  const count=400,g=new T.PlaneGeometry(512,512,count,count);
  g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,colors=[],col=new T.Color();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),h=land(x,z);
    pos.setY(i,h);
    const n=noise(.35*x,.35*z),m=noise(x*.18+47,z*.18);
    if(h<.71+m*.38)col.set(0xf4d19b).lerp(new T.Color(0x768662),smooth(.58,.85,n)*.77);
    else if(h<1.69+n*.94||n<.21)col.set(0x84766b);
    else col.set(0x587338).lerp(new T.Color(0xb7b849),n);
    col.multiplyScalar(.62+.44*m+.18*n);
    colors.push(col.r,col.g,col.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,env);
    s.vertexShader='uniform float uDepth; varying vec3 seabed;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.y *= 1.0+(uDepth/6.0-1.0)*smoothstep(0.,4.,-position.y);
      seabed=transformed;`);
    s.fragmentShader='uniform sampler2D uNoise;uniform float uTime;varying vec3 seabed;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(seabed.y<0.){
        vec2 st=seabed.xz*.067+seabed.y*.011;
        vec2 warp=texture2D(uNoise,st*.31+uTime*.013).rg-.5;
        float a=texture2D(uNoise,st+warp*.062-uTime*.016).a;
        float b=texture2D(uNoise,st.yx*1.21-warp*.065+uTime*.014).a;
        diffuseColor.rgb*=vec3(.67,.96,.88)*(.58+2.6*min(a,b)+.66*(a+b));
      }`);
  };
  const floor=new T.Mesh(g,mat);floor.receiveShadow=true;scene.add(floor);
  return floor;
}
function skyline(scene,rand){
  for(let layer=0;layer<3;layer++){
    const p=new Parts(),n=440,r=295+layer*97;
    const outline=[];
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,x=Math.sin(a),z=Math.cos(a),q=layer*37;
      const peak=noise(q+x*6,z*6);
      const h=(.12+.67*peak+.25*noise(x*14,q+z*14))*(31+layer*19)+noise(x*45+q,z*45)*9+rand()*3-8;
      const d=r+noise(x*9,z*9)*30;
      outline.push([[x*d,h,z*d],[x*(d-21),h*.49,z*(d-21)],[x*(d-33),-6,z*(d-33)]]);
    }
    for(let i=0;i<n;i++){
      const [a,b,c]=outline[i],[d,e,f]=outline[(i+1)%n];
      p.quad(a,b,e,d,layer===2?0x698699:0x425f72);p.quad(b,c,f,e,0x304f57);
    }
    const o=p.mesh(0,0);o.castShadow=o.receiveShadow=false;scene.add(o);
  }
}
function vegetation(scene,rand){
  const rocks=new Parts(),trees=new Parts(),ico=new T.DodecahedronGeometry(1,0);
  for(const [cx,cz,rx,rz] of islands){
    for(let i=0;i<145;i++){
      const ang=rand()*6.283,r=.78+rand()*.39;
      const x=cx+rx*Math.cos(ang)*r,z=cz+rz*Math.sin(ang)*r,y=land(x,z);
      if(y< -2.65)continue;
      const w=.39+rand()**2*3.61;
      const col=new T.Color([0x534e4b,0x756d60,0x5f605c,0x927e68,0x6c6456][i%5]);
      if(y<.39)col.multiplyScalar(.59);
      rocks.put(ico,[x,y-.32,z],[w*1.1,w*(rand()*.63+.58),w*.887],col,[rand()*.47,ang,rand()*.538]);
      if(y<1.7&&y+w>-.51)hazards.push({x,z,r:w*.957});
    }
    for(let i=0;i<Math.floor(rx*rz*.275);i++){
      const x=cx+(rand()*2-1)*rx,z=cz+(rand()*2-1)*rz,h=land(x,z);
      if(h<2||(Math.abs(x+81)<10&&Math.abs(z+20)<12)||noise(x*.124,z*.124)<.31)continue;
      const l=1.44+4.85*rand()**2,r=l*(.158+rand()*.116);
      const shade=.53+rand()*.79;
      trees.cylinder([x,h+l*.146-.28,z],.067*l,.037*l,l*.59,0x50392b,5);
      for(let j=0;j<3;j++){
        const c=new T.Color([0x163a30,0x225133,0x345f31][j]).multiplyScalar(shade);
        trees.cylinder([x,h+l*(.411+j*.192),z],.012,r*(1-j*.185),l*.45,c,7);
      }
    }
  }
  const cliff=rocks.mesh(6,0x080807),forest=trees.mesh(1,0);
  cliff.castShadow=forest.castShadow=false;scene.add(cliff,forest,lighthouse());
}
function reef(scene,rand,env){
  const p=new Parts(),rock=new T.IcosahedronGeometry(1,0);
  const anchors=[];
  for(let k=0;k<86;k++){
    const x=rand()*92-46,z=rand()*92-46;
    if(land(x,z)>-2)continue;
    const scale=.5+rand()*1.32;
    p.put(rock,[x,0,z],[scale,scale*.537,scale*.8],0x547765,[.12,rand()*6,.02]);
    for(let i=0;i<36;i++){
      const a=x+rand()*scale*2-scale,b=z+rand()*scale*2-scale,h=.39+rand()*.99;
      p.tri([a,-.42,b],[a+.153,0,b+.093],[a+rand()*.39,h,b-.11],i%2?0x38734a:0x628038);
    }
    anchors.push([x,z,p.p.length/3]);
  }
  const bed=p.mesh(2,0),pos=bed.geometry.attributes.position,initial=pos.array.slice();
  bed.frustumCulled=false;scene.add(bed);
  const fishParts=new Parts();
  for(let i=0;i<17;i++){
    const x=rand()*5,y=rand()*1.59,z=rand()*4.5;
    fishParts.ball([x,y,z],[.318,.104,.064],i%3?0x96ced1:0xffb12b);
    fishParts.tri([x-.423,y-.123,z],[x-.423,y+.123,z],[x-.209,y,z],0xff8c1a);
    fishParts.tri([x-.121,y+.187,z],[x+.121,y+.069,z],[x-.065,y+.06,z],0x3172a7);
    for(const side of [-1,1]){
      fishParts.ball([x+.202,y+.029,z+side*.048],[.017,.017,.017],0x142d3b);
      fishParts.tri([x-.113,y-.057,z+side*.116],[x+.057,y,z+side*.06],[x-.088,y+.016,z+side*.06],0xff9514);
    }
  }
  const shoal=fishParts.mesh();shoal.castShadow=false;scene.add(shoal);
  shoal.material.onBeforeCompile=s=>{
    s.uniforms.uTime=env.uTime;
    s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.z+=sin(position.x*6.+uTime*8.4+position.z*2.)*.028;
      transformed.y+=cos(position.z*2.+uTime*1.7)*.088;`);
  };
  let prev=0;
  return (time,setting)=>{
    if(Math.abs(setting-prev)>.04){
      let i=0;
      for(const [x,z,end] of anchors){
        const y=-depth(sounding(x,z),setting);
        for(;i<end;i++)pos.setY(i,initial[3*i+1]+y);
      }
      pos.needsUpdate=true;prev=setting;
    }
    const a=time*.192-.67;
    shoal.position.set(Math.sin(a)*5.2-1,-Math.min(4.3,setting*.63),Math.cos(a)*5.2-3);
    shoal.rotation.y=a;
  };
}
function gulls(scene){
  const flock=[];
  for(let i=0;i<11;i++){
    const g=new T.Group(),wings=[];
    for(const s of [-1,1]){
      const p=new Parts();
      p.tri([0,0,.14],[0,0,-.18],[s*.526,.19,.02],0xf7f4e9);
      p.tri([0,0,.14],[s*.526,.19,.02],[s*.458,.148,.144],0xe8ded2);
      p.tri([s*.458,.148,.144],[s*.526,.19,.02],[s*.94,-.04,.378],0x38454b);
      const w=p.mesh(1,0);w.castShadow=false;wings.push(w);g.add(w);
    }
    scene.add(g);flock.push({g,wings});
  }
  return t=>flock.forEach(({g,wings},i)=>{
    const a=t*.13+i*2.42;
    g.position.set(-48+Math.cos(a)*18+i*1.82,8+Math.sin(.47*t+i)*1.36+i*.76,-56+Math.sin(a)*20-i*.51);
    g.rotation.y=-a+Math.PI;g.rotation.z=.23*Math.sin(a);
    wings[0].rotation.z=Math.cos(t*5.4+i)*.36-.18;wings[1].rotation.z=-wings[0].rotation.z;
  });
}

export function buildWorld(scene,env,sea,boat){
  const rand=rng(19);
  const floor=terrain(scene,env);
  skyline(scene,rand);vegetation(scene,rand);
  const updateReef=reef(scene,rand,env),birds=gulls(scene);
  const ship=launch();scene.add(ship);
  const floats=marks.map(([x,z,c])=>{
    const model=buoy(c),body=new Body(x,z,.59,.59);
    body.float(sea,0,0,0,true);hazards.push({x,z,r:.54});scene.add(model);
    return {model,body,x,z};
  });
  const pose=(obj,b)=>{
    obj.position.copy(b.position);obj.rotation.set(b.pitch,-b.heading,b.roll,'YXZ');
  };
  function step(dt){
    for(const {body,x,z} of floats){
      const a=sea.time+x;
      body.position.x=x+Math.sin(a*.7)*.22;body.position.z=z+Math.cos(a*.6)*.24;
      body.float(sea,dt,0,.074*Math.cos(a));
    }
  }
  function draw(){
    pose(ship,boat);
    for(const {body,model} of floats)pose(model,body);
    birds(sea.time);updateReef(sea.time,sea.depth);
  }
  return {floor,ship,floats,step,draw};
}


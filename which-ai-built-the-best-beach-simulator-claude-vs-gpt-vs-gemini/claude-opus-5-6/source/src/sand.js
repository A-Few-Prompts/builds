import * as THREE from 'three';import {U,SIM,GLSL_COMMON,GLSL_WATER,pass,run,rt,V2} from './core.js';
// Scrolling high resolution impression map: R = depth pressed in, G = displaced rim (metres)
export class SandMap{
 constructor(r,size){this.r=r;this.n=size;const o={format:THREE.RGFormat,minFilter:THREE.LinearFilter};this.a=rt(size,size,o);this.b=rt(size,size,o);U.uSandWin.value.set(0,0,48,0);U.tSand.value=this.a.texture;
  this.copy=pass('out vec4 o;uniform sampler2D t;uniform vec2 off;void main(){vec2 u=vUv+off;o=(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))?vec4(0):texture(t,u);}',{t:{value:null},off:{value:V2()}});
  this.er=pass(GLSL_COMMON+GLSL_WATER+`uniform vec4 uSandWin;uniform float T;out vec4 o;void main(){vec2 w=uSandWin.xy+(vUv-.5)*uSandWin.z;vec2 u=simUV(w);float k=.0018+uRain*.028+uWind*.00035;if(all(greaterThan(u,vec2(0)))&&all(lessThan(u,vec2(1)))){vec4 s=texture(tSim,u);k+=smoothstep(.004,.05,s.x)*(.35+1.5*length(s.yz));}o=vec4(0.,0.,0.,1.-exp(-k*T));}`,
   {...U,T:{value:0}},{blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.ZeroFactor,blendDst:THREE.OneMinusSrcAlphaFactor,transparent:true});
  this.N=128;this.q=[];const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));g.setIndex([0,1,2,2,1,3]);this.sa=new THREE.InstancedBufferAttribute(new Float32Array(this.N*4),4);this.sb=new THREE.InstancedBufferAttribute(new Float32Array(this.N*4),4);g.setAttribute('sa',this.sa);g.setAttribute('sb',this.sb);this.g=g;
  this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{uSandWin:U.uSandWin,tNoise:U.tNoise},depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
   vertexShader:'in vec4 sa,sb;uniform vec4 uSandWin;out vec2 q;out vec2 w;flat out vec4 b;void main(){q=position.xy*2.;b=sb;float c=cos(sa.z),s=sin(sa.z);vec2 p=vec2(position.x*c-position.y*s,position.x*s+position.y*c)*sa.w*2.+sa.xy;w=p;gl_Position=vec4((p-uSandWin.xy)/uSandWin.z*2.,0.,1.);}',
   fragmentShader:`precision highp float;in vec2 q,w;flat in vec4 b;out vec4 o;uniform sampler2D tNoise;float el(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
    void main(){float n=texture(tNoise,w*1.7).r-.5,d,dep;if(b.x>.5){// bare foot, y towards the toes, q in units of half foot length
      vec2 p=q;p.x*=b.y;float heel=el(p,vec2(.02,-.62),vec2(.25,.34)),arch=el(p,vec2(.10,-.1),vec2(.17,.55)),ball=el(p,vec2(0.,.42),vec2(.37,.32));float t=9.;for(int i=0;i<5;i++){float f=float(i);t=min(t,el(p,vec2(-.27+f*.135,.93-f*f*.024),vec2(.095-.012*f,.12-.012*f)));}
      d=min(min(min(heel,arch*1.05),ball),t);d+=n*.25;dep=max(max(1.-smoothstep(.45,1.12,heel),(1.-smoothstep(.5,1.1,ball))*.92),max((1.-smoothstep(.35,1.1,arch))*.5,(1.-smoothstep(.4,1.1,t))*.8));}
     else{d=length(q)*1.35+n*.35;dep=1.-smoothstep(.15,1.1,d);}
     float rim=smoothstep(.9,1.15,d)*(1.-smoothstep(1.15,1.75,d))*(.75+n);o=vec4(dep*b.z,rim*b.z*.36,0.,1.);}`}));this.m.frustumCulled=false;this.s=new THREE.Scene();this.s.add(this.m);this.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.band=0;
  for(const t of[this.a,this.b]){r.setRenderTarget(t);r.setClearColor(0,0);r.clear();}}
 foot(x,z,ang,left){this.q.push([x,z,ang,.142,1,left?-1:1,.026,0]);}
 mark(x,z,rad,dep){this.q.push([x,z,Math.random()*6.28,rad,0,1,dep,0]);}
 update(dt,center){const r=this.r,w=U.uSandWin.value;
  const tx=Math.round(center.x/6)*6,tz=Math.round(center.z/6)*6;if(Math.hypot(tx-w.x,tz-w.y)>8){this.copy.uniforms.t.value=this.a.texture;this.copy.uniforms.off.value.set((tx-w.x)/w.z,(tz-w.y)/w.z);run(r,this.copy,this.b);const t=this.a;this.a=this.b;this.b=t;w.x=tx;w.y=tz;U.tSand.value=this.a.texture;}
  // one eighth of the map is eroded per frame, in place
  const B=8;this.T=(this.T||0)+dt;(this.last??=new Float32Array(B).fill(0));const b=this.band=(this.band+1)%B;this.er.uniforms.T.value=Math.min(1,this.T-this.last[b]);this.last[b]=this.T;const h=this.n/B;this.a.scissor.set(0,b*h,this.n,h);this.a.scissorTest=true;const ac=r.autoClear;r.autoClear=false;run(r,this.er,this.a);this.a.scissorTest=false;
  if(this.q.length){const n=Math.min(this.N,this.q.length);for(let i=0;i<n;i++){const e=this.q.shift();this.sa.setXYZW(i,e[0],e[1],e[2],e[3]);this.sb.setXYZW(i,e[4],e[5],e[6],0);}this.sa.needsUpdate=this.sb.needsUpdate=true;this.g.instanceCount=n;r.setRenderTarget(this.a);r.render(this.s,this.c);}
  r.autoClear=ac;}
}

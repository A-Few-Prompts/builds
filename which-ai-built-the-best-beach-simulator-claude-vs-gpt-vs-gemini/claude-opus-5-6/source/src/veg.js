import * as THREE from 'three';import {rng,V3,clamp,sstep,mix,U} from './core.js';import {heightAt,groundY,inland,fbm} from './world.js';import {enhance,depthMat,submerged} from './mats.js';
class GB{constructor(){this.p=[];this.n=[];this.u=[];this.w=[];this.c=[];this.i=[];}
 v(p,n,u,v,a,b,c=[1,1,1]){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u,v);this.w.push(a,b);this.c.push(...c);return this.p.length/3-1;}
 q(a,b,c,d){this.i.push(a,b,c,b,d,c);}
 geo(){const g=new THREE.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('aW',this.w,2);f('color',this.c,3);g.setIndex(this.i);g.computeBoundingSphere();return g;}}
const Y=V3(0,1,0);
// Arching blade: a V-folded, drooping strip carrying a scanned leaf texture
function blade(b,o,dir,len,wid,rise,droop,sway0,R,{seg=9,fold=.35,tint=[1,1,1],swayK=.55,flut=1,twist=0,edge=.35}={}){
 const side=V3().crossVectors(dir,Y).normalize();const p=o.clone();let ang=rise;const rows=[];const cols=[-1,-.5,0,.5,1];
 for(let s=0;s<=seg;s++){const t=s/seg;const d=dir.clone().multiplyScalar(Math.cos(ang)).addScaledVector(Y,Math.sin(ang)).normalize();const up=V3().crossVectors(side,d).normalize();
  const tw=twist*t,sd=side.clone().multiplyScalar(Math.cos(tw)).addScaledVector(up,Math.sin(tw)),u2=up.clone().multiplyScalar(Math.cos(tw)).addScaledVector(side,-Math.sin(tw));const row=[];
  for(const c of cols){const a=Math.abs(c),q=p.clone().addScaledVector(sd,c*wid*.5*(1-.12*a*edge)).addScaledVector(u2,a*wid*.5*fold-(a*a)*wid*.5*edge*(1+t));
   const n=u2.clone().addScaledVector(sd,-c*(fold-2*a*edge)*.9).normalize();row.push(b.v(q,n,.5+c*.5,1-t*.995,sway0+t*t*swayK,flut*(t*.7+a*.6),tint));}
  rows.push(row);p.addScaledVector(d,len/seg);ang-=droop*(.4+1.2*t)/seg;}
 for(let s=0;s<seg;s++)for(let c=0;c<4;c++)b.q(rows[s][c],rows[s][c+1],rows[s+1][c],rows[s+1][c+1]);return p;}
function palm(seed){const R=rng(seed),t=new GB(),f=new GB();const H=6.6+R()*4.6,lean=.7+R()*2.6,la=0,bow=.6+R()*.9;const rad=.15+R()*.03;const nS=22,nR=12;const cen=[];
 for(let s=0;s<=nS;s++){const k=s/nS;cen.push(V3(lean*Math.pow(k,1.55)*1+.18*Math.sin(k*5+seed),H*k,.25*Math.sin(k*3.1*bow)));}
 const sw=k=>k*k*1.05;
 for(let s=0;s<=nS;s++){const k=s/nS,T=cen[Math.min(nS,s+1)].clone().sub(cen[Math.max(0,s-1)]).normalize(),X=V3(1,0,0).addScaledVector(T,-T.x).normalize(),Z=V3().crossVectors(T,X);const r=rad*(1-.42*k)+.17*Math.exp(-k*H*2.1)+.012*(s%2);
  for(let j=0;j<=nR;j++){const a=j/nR*Math.PI*2,n=X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Z,Math.sin(a));const sh=.62+.38*k;t.v(cen[s].clone().addScaledVector(n,r*(1+.05*Math.sin(a*3+s))),n,j/nR*1,-k*H*.62,sw(k),0,[sh,sh*.97,sh*.93]);}}
 for(let s=0;s<nS;s++)for(let j=0;j<nR;j++){const a=s*(nR+1)+j;t.q(a,a+nR+1,a+1,a+nR+2);}
 const top=cen[nS];
 // coconuts hang below the crown
 const nut=new THREE.IcosahedronGeometry(1,2),np=nut.attributes.position;const nc=3+(R()*6|0);for(let c=0;c<nc;c++){const a=R()*6.28,o=top.clone().add(V3(Math.cos(a)*.24,-.16-R()*.16,Math.sin(a)*.24)),s=.105+R()*.03,g=R()<.6;const base=t.p.length/3;const col=g?[.50,.62,.22]:[.62,.42,.2];
  for(let i=0;i<np.count;i++){const n=V3().fromBufferAttribute(np,i).normalize();t.v(o.clone().add(V3(n.x*s,n.y*s*1.22,n.z*s)),n,.3+n.x*.05,.3+n.y*.05,sw(1),0,col);}for(let i=0;i<np.count;i++)t.i.push(base+i);}
 const nf=25+(R()*7|0);for(let i=0;i<nf;i++){const k=i/(nf-1),az=i*2.39996+R()*.45;const dir=V3(Math.cos(az),0,Math.sin(az));const rise=mix(1.32,-.52,Math.pow(k,.92))+(R()-.5)*.22;const len=(3.1+R()*.9)*mix(.80,1,Math.min(1,k*4));const old=sstep(.86,1,k)*(.4+R()*.6);
  const g=.86+R()*.28;const tint=[mix(g*mix(1.12,.92,k),1.75,old),mix(g,1.02,old),mix(g*.92,.55,old)];
  blade(f,top.clone().addScaledVector(dir,.07).add(V3(0,.1-.16*k,0)),dir,len,1.12+R()*.3,rise,mix(.95,1.35,R())+(rise>.9?.35:0),sw(1),R,{seg:10,fold:.42,tint,swayK:.62,flut:1.1,twist:(R()-.5)*.8,edge:.36});}
 return{t:t.geo(),f:f.geo(),H,lean};}
function cluster(seed,n,rx,ry,size,o={}){const R=rng(seed),b=new GB();for(let i=0;i<n;i++){const a=R()*6.283,e=Math.pow(R(),o.p||.8)*1.45-(o.low||.05),r=.55+.42*R();const N=V3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));const c=V3(N.x*rx*r,N.y*ry*r+ry*.12,N.z*rx*r);
  const up=N.clone().multiplyScalar(.7).add(V3((R()-.5)*1.2,.55+R()*.5,(R()-.5)*1.2)).normalize();let sd=V3().crossVectors(up,V3(R()-.5,R()-.5,R()-.5)).normalize();const fr=V3().crossVectors(sd,up);const s=size*(.75+R()*.5);const g=mix(.52,1.12,clamp(r*.9*(.55+.45*N.y)+.12))*(.85+R()*.3);const tint=[g*(.92+R()*.2),g,g*.9];const base=[];
  for(let j=0;j<=2;j++)for(let k=0;k<=2;k++){const u=k/2,v=j/2;const x=(u-.5)*s,y=(v-.35)*s,z=-((u-.5)**2+(v-.4)**2)*s*.55;const p=c.clone().addScaledVector(sd,x).addScaledVector(up,y).addScaledVector(fr,z);const n=N.clone().multiplyScalar(.9).addScaledVector(fr,fr.dot(N)>0?.5:-.5).add(V3((u-.5)*.5,.35,(v-.5)*.5)).normalize();
   base.push(b.v(p,n,u,1-v,(o.sway||.12)*(p.y/ry+.15),.55+v*.5,tint));}
  for(let j=0;j<2;j++)for(let k=0;k<2;k++)b.q(base[j*3+k],base[j*3+k+1],base[j*3+k+3],base[j*3+k+4]);}
 return b.geo();}
function banana(seed){const R=rng(seed),b=new GB();const n=8+(R()*3|0);for(let i=0;i<n;i++){const k=i/(n-1),az=i*2.4+R()*.5,dir=V3(Math.cos(az),0,Math.sin(az));const g=.8+R()*.35,old=R()<.14?1:0;blade(b,V3(dir.x*.1,.35+.9*(1-k)*.9,dir.z*.1),dir,1.9+R()*.9,.56+R()*.16,mix(1.42,.72,k),mix(1.1,2.0,R()),.05,R,{seg:9,fold:.28,edge:.2,tint:old?[1.6,1.1,.6]:[g,g,g*.9],swayK:.34,flut:.8,twist:(R()-.5)*1.1});}return b.geo();}
function grass(seed){const R=rng(seed),b=new GB();for(let i=0;i<5;i++){const a=i/5*Math.PI+R()*.4,d=V3(Math.cos(a),0,Math.sin(a)),f=V3(-d.z,0,d.x),s=.8+R()*.45,off=V3((R()-.5)*.25,-.03,(R()-.5)*.25),bend=(R()-.5)*.6,rows=[],m=R()<.5?-1:1;for(let j=0;j<=4;j++){const v=j/4;const r=[];for(let k=0;k<=2;k++){const u=k/2;const p=off.clone().addScaledVector(d,(u-.42)*s*m*1.15).addScaledVector(f,bend*v*v*s).add(V3(0,v*s*(1-.12*v),0));const g=mix(.8,1.15,v);r.push(b.v(p,V3(d.x*(u-.5)*.6,1,d.z*(u-.5)*.6).normalize(),u,1-v,v*v*.42,v*v*.8,[g,g,g*.95]));}rows.push(r);}
  for(let j=0;j<4;j++)for(let k=0;k<2;k++)b.q(rows[j][k],rows[j][k+1],rows[j+1][k],rows[j+1][k+1]);}return b.geo();}
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
export function mat4(x,y,z,ry,s,rx=0,rz=0,sy=s){E.set(rx,ry,rz,'YXZ');return new THREE.Matrix4().compose(V3(x,y,z),Q.setFromEuler(E),V3(s,sy,s));}
function inst(scene,geo,mat,ms,{shadow=true,recv=true,dm=null,cols=null,dens=true}={}){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,ms.length));ms.forEach((x,i)=>{m.setMatrixAt(i,x);if(cols)m.setColorAt(i,cols[i]);});m.count=ms.length;m.userData.total=dens?ms.length:0;m.castShadow=shadow;m.receiveShadow=recv;if(dm)m.customDepthMaterial=dm;m.computeBoundingSphere();m.boundingSphere.radius+=3;scene.add(m);return m;}
const colr=(R,a=.18)=>{const g=1-a/2+R()*a;return new THREE.Color(g*(1+(R()-.5)*.16),g,g*(1+(R()-.5)*.12));};
export function buildVegetation(scene,A){
 const R=rng(2024),all=[];const T=A.t;const leafM=(map,am,o={})=>new THREE.MeshStandardMaterial({map,alphaMap:am,alphaTest:.45,alphaToCoverage:true,side:THREE.DoubleSide,roughness:o.r??.52,metalness:0,vertexColors:true,color:o.c??0xffffff,envMapIntensity:o.e??.85});
 const fM=enhance(leafM(T.frond,T.frondA,{r:.46,c:0xf2f4e4}),{wind:1,leaf:1,key:'leaf',wet:.6}),sM=enhance(leafM(T.sprig,T.sprigA,{r:.42}),{wind:1,leaf:.85,key:'leaf',wet:.6}),jM=enhance(leafM(T.sprig,T.sprigA,{r:.6,c:0xa9bb92,e:.7}),{wind:1,leaf:.7,key:'leaf',wet:.6}),gM=enhance(leafM(T.grass,T.grassA,{r:.7,c:0xfffbe6}),{wind:1,leaf:.9,key:'leaf',wet:.6,boost:.75}),bM=enhance(leafM(T.banana,T.bananaA,{r:.38}),{wind:1,leaf:1.1,key:'leaf',wet:.6});
 const tM=enhance(new THREE.MeshStandardMaterial({map:T.bark,bumpMap:T.bark,bumpScale:2.2,roughness:.92,vertexColors:true}),{wind:1,key:'trunk'});const dT=depthMat({},{wind:1,key:'trunk'});const dm=m=>depthMat(m,{wind:1,key:'leaf'});
 const dF=dm(fM),dS=dm(sM),dG=dm(gM),dB=dm(bM);
 // palms: framing trees by hand, then a natural belt behind the berm
 const trees=[[21,25,.9],[25.5,29,1.04],[17,33,1],[31,24,.92],[-9,28,1.02],[-15,31,.95],[-13,24.5,.86],[-34,27,1],[-41,31,1.08],[45,30,1.02],[52,26,.93],[-60,28,1],[66,30,1.05],[-72,33,.98]];
 let g=0;while(trees.length<104&&g++<4000){const x=(R()-.5)*330,d=26+Math.pow(R(),1.35)*78;let z=0;for(let k=0,zz=0;k<12;k++){zz+=d-inland(x,zz);z=zz;}if(Math.abs(x-4)<11&&d<46)continue;if(trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<4.4))continue;if(fbm(x*.03,z*.03,2)<-.22)continue;trees.push([x,z,.8+R()*.42]);}
 const V=[11,23,37,59,83,97].map(palm),pm=V.map(()=>[]),pc=V.map(()=>[]);const colliders=[];
 trees.forEach(([x,z,s],i)=>{const v=i%V.length;const y=heightAt(x,z)-.12;const sea=Math.PI/2+(R()-.5)*(i<14?1.5:3.2);const m=mat4(x,y,z,sea,s,(R()-.5)*.06,(R()-.5)*.06);pm[v].push(m);pc[v].push(colr(R,.2));colliders.push([x,z,.32]);});
 V.forEach((p,i)=>{all.push(inst(scene,p.t,tM,pm[i],{dm:dT}),inst(scene,p.f,fM,pm[i],{dm:dF,cols:pc[i]}));});
 const scatter=(n,dmin,dmax,pw,minGap,test,xr=330)=>{const o=[],H=new Map();let g=0;while(o.length<n&&g++<n*14){const x=(R()-.5)*xr,d=dmin+Math.pow(R(),pw)*(dmax-dmin);let z=0;for(let k=0;k<10;k++)z+=d-inland(x,z);const D=inland(x,z);if(test&&!test(x,z,D))continue;const key=(Math.floor(x/minGap))+','+(Math.floor(z/minGap));if(H.has(key))continue;H.set(key,1);o.push([x,heightAt(x,z),z,D]);}return o;};
 const near=(x,z,D)=>!(Math.abs(x-4)<7&&D<40);
 // sea hibiscus and sea grape thickets
 const S=[cluster(1,26,1.15,1.1,1.0),cluster(2,30,1.35,.95,1.05),cluster(3,22,.95,1.35,.95)];const sp=scatter(780,31,82,1.15,1.7,(x,z,D)=>near(x,z,D)&&fbm(x*.07+9,z*.07,2)>-.16-D*.004);
 S.forEach((geo,i)=>{const q=sp.filter((_,k)=>k%3===i);all.push(inst(scene,geo,sM,q.map(p=>mat4(p[0],p[1]-.18,p[2],R()*6.28,.55+R()*.75+sstep(40,70,p[3])*.5)),{dm:dS,cols:q.map(()=>colr(R,.3))}));});
 // broadleaf canopy that closes the view inland and up the hills
 const C=[cluster(7,64,3.1,3.3,2.0,{sway:.25,low:.35}),cluster(8,58,2.7,4.1,1.9,{sway:.3,low:.4}),cluster(9,66,3.8,2.9,2.1,{sway:.22,low:.35})];
 const cp=scatter(1350,56,340,1.15,4.3,null,640).concat(scatter(300,9,62,1,3.6,(x,z,D)=>Math.abs(x)>132&&heightAt(x,z)>3.6,400));C.forEach((geo,i)=>{const q=cp.filter((_,k)=>k%3===i);all.push(inst(scene,geo,jM,q.map(p=>{const s=.8+R()*.8+sstep(120,300,p[3])*1.1;return mat4(p[0],p[1]+s*.5,p[2],R()*6.28,s)}),{cols:q.map(()=>colr(R,.42)),shadow:false}));});
 const bp=scatter(80,36,66,1.1,3.2,near),B=[banana(4),banana(5)];B.forEach((geo,i)=>{const q=bp.filter((_,k)=>k%2===i);all.push(inst(scene,geo,bM,q.map(p=>mat4(p[0],p[1]-.25,p[2],R()*6.28,.75+R()*.6)),{dm:dB,cols:q.map(()=>colr(R,.2))}));});
 // dune grass concentrated on the seaward foredune
 const gp=scatter(2600,24.5,52,1.5,.42,(x,z,D)=>fbm(x*.11+2,z*.11,3)>-.03+(D<28?.12:0)-sstep(30,40,D)*.18&&!(Math.abs(x-4)<2.2&&D<44));const Gs=[grass(1),grass(2),grass(3)];Gs.forEach((geo,i)=>{const q=gp.filter((_,k)=>k%3===i);all.push(inst(scene,geo,gM,q.map(p=>mat4(p[0],p[1]-.07,p[2],R()*6.28,.62+R()*.85)),{dm:dG,cols:q.map(()=>colr(R,.35))}));});
 // spider lilies (Meshy model, two levels of detail)
 const lm=A.m.plant,lg=lm.geo.map(q=>{const p=q.attributes.position,w=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i)),y=p.getY(i);w[i*2]=y*.09+r*.03;w[i*2+1]=r*.45;}q.setAttribute('aW',new THREE.BufferAttribute(w,2));return q;});
 const pM=enhance(new THREE.MeshStandardMaterial({map:lm.map,normalMap:lm.normalMap,normalScale:new THREE.Vector2(.7,.7),roughness:.42,side:THREE.DoubleSide}),{wind:1,leaf:.45,key:'lily',wet:.6}),dP=depthMat({},{wind:1,key:'lily'});
 const lp=[[13,28.5],[14.6,30],[-5.5,29.5],[-7.5,26.8],[28,27.4],[-18,28]].map(([x,z])=>[x,heightAt(x,z),z,30]).concat(scatter(64,28,56,1.2,2.2,near));
 all.push(inst(scene,lg[0],pM,lp.slice(0,9).map(p=>mat4(p[0],p[1]-.06,p[2],R()*6.28,.62+R()*.3)),{dm:dP}),inst(scene,lg[1],pM,lp.slice(9).map(p=>mat4(p[0],p[1]-.06,p[2],R()*6.28,.55+R()*.42)),{dm:dP}));
 return{setDensity(d){for(const m of all)m.count=Math.max(0,Math.round(m.userData.total*clamp(d)));},colliders,trees,mats:[fM,sM,jM,gM,bM,pM]};}
export function buildProps(scene,A){
 const R=rng(99);const mk=(k,o={})=>{const m=A.m[k];return enhance(new THREE.MeshStandardMaterial({map:m.map,normalMap:m.normalMap,roughness:o.r??.85,color:o.c??0xffffff,normalScale:new THREE.Vector2(1,1)}),{...submerged,key:'prop'+(o.dry?1:0),
  color:o.dry?'':`{float n=texture(tNoise,vWPos.xz*.4+vWPos.y*.3).r;float w=smoothstep(.75,.05,vWPos.y-uTide+(n-.5)*.7);diffuseColor.rgb*=mix(1.,.44,w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.055,.025),smoothstep(.5,-.35,vWPos.y-uTide+(n-.5)*.6)*.55);diffuseColor.rgb*=.8+.5*n;}`,
  rough:`{float n=texture(tNoise,vWPos.xz*.4+vWPos.y*.3).r;float w=max(smoothstep(.75,.05,vWPos.y-uTide+(n-.5)*.7)*${o.dry?0:1}.,uWet);roughnessFactor=mix(roughnessFactor,.28,w*.85);diffuseColor.rgb*=1.-uWet*.35;}`});};
 const rA=mk('rockA',{r:.88}),rB=mk('rockB',{r:.82,c:0xf4e9dc}),dW=mk('driftwood',{r:.9,dry:1,c:0xe6ddd0});
 const L={rockA:[],rockB:[],rockA1:[],rockB1:[]},ras=[],col=[];
 const put=(k,x,z,s,sink=.18,tilt=.12,sy=1)=>{const y=heightAt(x,z);const m=mat4(x,y-s*sink,z,R()*6.28,s,(R()-.5)*tilt,(R()-.5)*tilt,s*sy);const g=A.m[k].geo;const far=Math.abs(x)>120||s<.5;(L[k+(far?'1':'')]).push(m);if(s>.35){ras.push({geo:g[1],mat:m});col.push([x,z,s*.72]);}};
 // feature group the surf breaks around, on the left of the opening view
 [['rockA',-31,-5,3.1,.16],['rockA',-36.5,-1.5,3.7,.12],['rockA',-28,1.6,1.9,.2],['rockB',-25.5,-2.2,1.25,.3],['rockB',-32.8,3.4,1.05,.28],['rockA',-40,4.4,2.5,.16],['rockB',-24.3,1.7,.62,.3],['rockA',-34,-10,2.3,.2],['rockB',-29.5,4.8,.55,.3],['rockB',-37,7.6,.8,.3],['rockA',-26.5,-9,1.3,.25]].forEach(a=>put(...a));
 [['rockA',58,-6,2.6,.2],['rockA',62.5,-2,3.2,.15],['rockB',55,-1,1.1,.3],['rockB',65.5,2.5,1.3,.25],['rockA',60,-12,1.8,.25],['rockB',52.6,1.5,.6,.3]].forEach(a=>put(...a));
 for(const sg of[-1,1])for(let i=0;i<46;i++){const x=sg*(104+R()*96),d=-11+R()*19;let z=-60;for(let k=0;k<16;k++)z+=(d-inland(x,z))*.8;const s=2.2+Math.pow(R(),2)*6.5;if(R()<.72||s>3.6)put('rockA',x,z,s,.2,.3,1+R()*.75);else put('rockB',x,z,s*.42,.3,.5,.8+R()*.3);}
 for(let i=0;i<34;i++){const x=(R()-.5)*230,d=-7+R()*32;const z0=inland(x,0);put('rockB',x,d-z0,.10+Math.pow(R(),3)*.36,.35,.8);}
 const add=(g,m,ms,o)=>ms.length&&inst(scene,g,m,ms,{dens:false,...o});
 add(A.m.rockA.geo[0],rA,L.rockA);add(A.m.rockA.geo[1],rA,L.rockA1);add(A.m.rockB.geo[0],rB,L.rockB);add(A.m.rockB.geo[1],rB,L.rockB1);
 const dw=[[1.5,15.5,1.75,.5],[-17,18.5,1.35,2.2],[38,17,1.6,-.7],[-52,16.5,1.5,1.1],[71,19,1.3,.2]].map(([x,z,s,a])=>{col.push([x,z,s*.35]);const y=groundish(x,z);const m=mat4(x,y-s*.27,z,a,s,0,.03);return m;});add(A.m.driftwood.geo[0],dW,dw);
 const tw=[];for(let i=0;i<46;i++){const x=(R()-.5)*170,d=12+R()*11;const z=d-inland(x,0);tw.push(mat4(x,groundish(x,z)-.015,z,R()*6.28,.10+R()*.17,(R()-.5)*.2,(R()-.5)*.3));}add(A.m.driftwood.geo[1],dW,tw);
 const shell=(k,n,s0,s1,mats)=>{const m=[];for(let i=0;i<n;i++){const near=i<n*.45;const x=near?6+(R()-.5)*26:(R()-.5)*170,d=near?7+R()*12:4+R()*16;const z=d-inland(x,0);const s=mix(s0,s1,R()*R());m.push(mat4(x,groundish(x,z)-s*.10,z,R()*6.28,s,(k==='scallop'?-Math.PI/2+(R()-.5)*.5:(R()-.5)*.9),(R()-.5)*.6));}add(A.m[k].geo[0],mk(k,{r:mats,dry:1}),m);};
 shell('scallop',150,.035,.085,.45);shell('conch',56,.05,.16,.38);shell('starfish',20,.09,.15,.8);
 return{raster:ras,colliders:col};}
const groundish=heightAt;

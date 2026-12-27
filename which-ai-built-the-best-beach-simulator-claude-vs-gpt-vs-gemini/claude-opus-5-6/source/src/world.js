import * as THREE from 'three';import {SIM,U,rng,clamp,sstep,mix} from './core.js';
// --- value noise --------------------------------------------------------------
const P=new Float32Array(65536);{const r=rng(77);for(let i=0;i<65536;i++)P[i]=r();}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const h=(a,b)=>P[((a&255)<<8)|(b&255)];
 return mix(mix(h(i,j),h(i+1,j),f),mix(h(i,j+1),h(i+1,j+1),f),g)*2-1;}
export function fbm(x,y,o=4){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5;}return s;}
const shoreZ=x=>{const a=Math.abs(x);return 5*Math.sin(x*.021+.6)+2.2*Math.sin(x*.053+1.)-72*Math.pow(sstep(92,196,a),1.25);};
export function inland(x,z){const s=shoreZ(x),g=(shoreZ(x+1)-shoreZ(x-1))/2;return (z-s)/Math.sqrt(1+g*g);}
// Terrain height in metres. Ocean lies towards -z, land towards +z, rocky headlands close the bay.
export function heightAt(x,z){
 const d=inland(x,z),a=Math.abs(x);let h;
 const head=sstep(112,168,a);
 if(d<0){const D=-d;h=-5.5*(1-Math.exp(-D/68))-.05*Math.max(0,D-118)*Math.min(1,(D-118)/80)+.32*Math.exp(-(((D-40)/10)**2));h=Math.max(h,-38);
  h+=.05*fbm(x*.13,z*.13,3)*sstep(0,8,D);}
 else{const f=d/18;h=d<18?1.3*(f*1.12-.12*f*f*f):1.3+.012*(d-18);
  h+=.05*fbm(x*.12+5,z*.16,3)*sstep(0,6,d)+.012*fbm(x*.9,z*.9,2)*sstep(6,14,d);
  const du=sstep(27,46,d+5*fbm(x*.03,z*.03+3,2));h+=du*(1.5+1.5*fbm(x*.055,z*.055,4))+sstep(46,95,d)*(2.5+2*fbm(x*.02,z*.02,3));
  h+=sstep(110,420,d)*(58+42*fbm(x*.006+3,z*.006,4));}
 if(head>0){const k=sstep(-7,14,d);h+=head*k*(5.5+5*fbm(x*.045,z*.045,5)+2.2*Math.abs(fbm(x*.16,z*.16,4)));}
 return h;
}
export let bed;// terrain sampled at simulation cell centres, plus rocks
let gH;const GW=SIM.NX,GD=SIM.NZ;
export function groundY(x,z){// fast bilinear lookup inside the simulated strip
 const u=(x-SIM.X0)/SIM.DX-.5,v=(z-SIM.Z0)/SIM.DX-.5;if(u<0||v<0||u>=GW-1||v>=GD-1)return heightAt(x,z);
 const i=u|0,j=v|0,f=u-i,g=v-j,o=j*GW+i;return mix(mix(gH[o],gH[o+1],f),mix(gH[o+GW],gH[o+GW+1],f),g);}
export function bakeBed(rocks){
 gH=new Float32Array(GW*GD);for(let j=0;j<GD;j++)for(let i=0;i<GW;i++)gH[j*GW+i]=heightAt(SIM.X0+(i+.5)*SIM.DX,SIM.Z0+(j+.5)*SIM.DX);
 const s=gH.slice();const v=new THREE.Vector3();
 for(const {geo,mat} of rocks){const p=geo.attributes.position,ix=geo.index.array,W=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mat);W[i*3]=(v.x-SIM.X0)/SIM.DX-.5;W[i*3+1]=v.y;W[i*3+2]=(v.z-SIM.Z0)/SIM.DX-.5;}
  for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3;const x0=W[a],z0=W[a+2],x1=W[b],z1=W[b+2],x2=W[c],z2=W[c+2];
   const A=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0);if(Math.abs(A)<1e-6)continue;
   for(let j=Math.max(0,Math.ceil(Math.min(z0,z1,z2)-.2));j<=Math.min(GD-1,Math.max(z0,z1,z2)+.2);j++)for(let i=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.2));i<=Math.min(GW-1,Math.max(x0,x1,x2)+.2);i++){
    const u=((i-x0)*(z2-z0)-(x2-x0)*(j-z0))/A,w=((x1-x0)*(j-z0)-(i-x0)*(z1-z0))/A;if(u<-.1||w<-.1||u+w>1.1)continue;
    const y=W[a+1]+u*(W[b+1]-W[a+1])+w*(W[c+1]-W[a+1]),o=j*GW+i;if(y>s[o])s[o]=y;}}}
 const d=new Float32Array(GW*GD*2);for(let i=0;i<s.length;i++){d[i*2]=s[i];d[i*2+1]=gH[i];}
 const t=new THREE.DataTexture(d,GW,GD,THREE.RGFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;U.tBed.value=t;bed=t;
}
// --- grids ----------------------------------------------------------------------
function graded(start,end,step,grow){const a=[];let x=start,s=step;const sg=Math.sign(end-start);while((end-x)*sg>1e-6){s*=grow;x+=sg*s;a.push(x);}return a;}
const lin=(a,b,s)=>{const r=[];for(let i=0;i<=Math.round((b-a)/s);i++)r.push(a+i*s);return r;};
const xi=lin(SIM.X0,SIM.X0+SIM.W,.5),zi=lin(SIM.Z0,SIM.Z0+SIM.D,.25);
function grid(xs,zs,hf,skip){const W=xs.length,H=zs.length,pos=new Float32Array(W*H*3),nor=new Float32Array(W*H*3),D=new Float32Array(W*H);
 for(let j=0,o=0;j<H;j++)for(let i=0;i<W;i++,o++){const x=xs[i],z=zs[j];pos[o*3]=x;pos[o*3+1]=hf?hf(x,z):-30;pos[o*3+2]=z;D[o]=hf?inland(x,z):-200;}
 for(let j=0,o=0;j<H;j++)for(let i=0;i<W;i++,o++){const l=o-(i>0),r=o+(i<W-1),b=o-(j>0?W:0),t=o+(j<H-1?W:0);
  const nx=-(pos[r*3+1]-pos[l*3+1])/(pos[r*3]-pos[l*3]),nz=-(pos[t*3+1]-pos[b*3+1])/(pos[t*3+2]-pos[b*3+2]),q=1/Math.hypot(nx,1,nz);nor[o*3]=nx*q;nor[o*3+1]=q;nor[o*3+2]=nz*q;}
 const idx=[];for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){if(skip&&skip(xs[i],xs[i+1],zs[j],zs[j+1]))continue;const a=j*W+i;idx.push(a,a+W,a+1,a+1,a+W,a+W+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('aD',new THREE.BufferAttribute(D,1));
 g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));g.computeBoundingSphere();g.boundingSphere.radius+=4;return g;}
export function innerChunks(n=8){const r=[],c=(xi.length-1)/n;for(let k=0;k<n;k++)r.push(grid(xi.slice(k*c,(k+1)*c+1),zi,groundY));return r;}
const inside=(a,b,c,d)=>a>=SIM.X0-1e-3&&b<=SIM.X0+SIM.W+1e-3&&c>=SIM.Z0-1e-3&&d<=SIM.Z0+SIM.D+1e-3;
export function outerLand(){const L=graded(SIM.X0,-1500,.5,1.09).reverse(),R=graded(-SIM.X0,1500,.5,1.09);
 const far=graded(SIM.Z0,-900,.5,1.12).reverse(),land=graded(SIM.Z0+SIM.D,1100,.25,1.035);return grid([...L,...xi,...R],[...far,...zi,...land],heightAt,inside);}
export function outerSea(){const L=graded(SIM.X0,-30000,.5,1.12).reverse(),R=graded(-SIM.X0,30000,.5,1.12);const far=graded(SIM.Z0,-36000,.25,1.075).reverse();
 return grid([...L,...xi,...R],[...far,...zi],null,(a,b,c,d)=>inside(a,b,c,d));}

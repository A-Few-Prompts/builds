import * as T from 'three';
import {clamp,mix,rng,chart,bankRes,smooth} from './physics.js';

export function chartTexture(){
  const t=new T.DataTexture(chart,bankRes,bankRes,T.RedFormat);
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  return t;
}

// Seamless texture. RG carries slopes, B fractal noise, A broken cell boundaries.
export function oceanNoise(){
  const n=512,rand=rng(74),field=Float32Array.from({length:n*n},rand);
  const out=new Uint8Array(n*n*4),values=new Float32Array(n*n);
  const at=(i,j)=>field[(i&511)+((j&511)<<9)];
  function sample(u,v,k){
    const x=u*k,z=v*k,i=x|0,j=z|0,dx=smooth(0,1,x-i),dz=smooth(0,1,z-j);
    const a=(i+1)%k,b=(j+1)%k;
    return mix(mix(at(i,j),at(a,j),dx),mix(at(i,b),at(a,b),dx),dz);
  }
  function cell(u,v){
    u*=15;v*=15;
    let d=5,e=5;
    for(let i=(u|0)-1;i<=(u|0)+1;i++)for(let j=(v|0)-1;j<=(v|0)+1;j++){
      const a=(i+15)%15,b=(j+15)%15;
      const x=i+at(a,b)-u,z=j+at(a+71,b)-v,r=x*x+z*z;
      if(r<d){e=d;d=r}else if(r<e)e=r;
    }
    return 1-smooth(.005,.16,Math.sqrt(e)-Math.sqrt(d));
  }
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
    const u=i/n,v=j/n;
    let f=0;
    for(let q=4,w=.52;q<=256;q*=2,w*=.52)f+=sample(u,v,q)*w;
    values[k]=f;
    out[4*k+2]=clamp(f)*255;
    out[4*k+3]=cell(u,v)*255;
  }
  const h=(i,j)=>values[(i&511)+((j&511)<<9)];
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
    out[4*k]=255*clamp(.5+18*(h(i+1,j)-h(i-1,j)));
    out[4*k+1]=255*clamp(.5+18*(h(i,j+1)-h(i,j-1)));
  }
  const t=new T.DataTexture(out,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
  return t;
}

export class Wake {
  constructor(){
    const c=document.createElement('canvas');c.width=c.height=512;
    this.ctx=c.getContext('2d');this.map=new T.CanvasTexture(c);this.map.flipY=false;
    this.map.generateMipmaps=false;this.map.minFilter=T.LinearFilter;
    this.trail=[];this.last=-1;this.rnd=rng(91);
    const brush=document.createElement('canvas');brush.width=brush.height=64;
    const g=brush.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#ff0000');grad.addColorStop(.46,'#c00000aa');grad.addColorStop(1,'#80000000');
    g.fillStyle=grad;g.fillRect(0,0,64,64);this.brush=brush;
  }
  paint(boat,time){
    const c=this.ctx,{x,z}=boat.position,a=boat.heading,s=Math.sin(a),f=Math.cos(a),v=boat.speed;
    if(time-this.last>.033&&Math.abs(v)>.46){
      this.last=time;
      this.trail.push({x,z,s,f,time,v,j:this.rnd()-.5});
    }
    c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,512,512);
    c.translate(256,256);c.scale(10,10);
    c.save();c.rotate(a);c.fillStyle='#00ca00';c.shadowColor='lime';c.shadowBlur=12;
    c.beginPath();c.ellipse(0,0,1.4,3.37,0,0,Math.PI*2);c.fill();c.restore();
    c.globalCompositeOperation='lighter';
    const stamp=(x,z,r,alpha)=>{
      c.globalAlpha=clamp(alpha);c.drawImage(this.brush,x-r,z-r,2*r,2*r);
    };
    this.trail=this.trail.filter(d=>time-d.time<6);
    for(const d of this.trail){
      const t=time-d.time,l=Math.sign(d.v),b=1.06+t*1.39+d.j*.321;
      const e=1-smooth(0,6,t),power=clamp(Math.abs(d.v)*.18);
      for(const side of [-1,1])stamp(d.x-x+side*b*d.f+l*d.s*1.02,d.z-z+side*b*d.s-l*d.f*1.02,.44+t*.245,e*power*.51);
      stamp(d.x-x-l*d.s*3.02+d.j,d.z-z+l*d.f*3.02-d.j,.82+t*.37,power*e*.32);
    }
    for(const side of [-1,1])for(let i=0;i<14;i++){
      const b=(1.21-.57*smooth(1.61,2.9,i*.414-2.56))*side,l=i*.414-2.56;
      stamp(f*b+s*l,s*b-f*l,.43,.24+.071*Math.abs(v));
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';this.map.needsUpdate=true;
  }
}


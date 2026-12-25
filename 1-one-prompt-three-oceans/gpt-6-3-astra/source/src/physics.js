import { Vector3 } from '@babylonjs/core/Maths/math.vector.pure.js';

export const clamp = (x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
export const mix = (a,b,t)=>a+(b-a)*t;
export function smooth(a,b,x){
  const f=clamp((x-a)/(b-a));
  return f*f*(3-2*f);
}
export function rng(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const random=rng(89), lattice=Float32Array.from({length:65536},random);
export function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);
  const at=(x,z)=>lattice[(x&255)+((z&255)<<8)];
  return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v);
}

export const islands=[ // center, horizontal radii, elevation
  [-91,-15,39,38,10],[-70,9,35,25,6.4],[-105,15,30,40,12],
  [-34,-147,36,44,8],[0,-114,21,15,4.7],[83,-86,32,27,8.5],
  [108,20,44,35,16],[53,102,26,30,6],[-50,138,42,42,11],[-163,-104,26,31,5]
];
export const bankSize=512, bankRes=1024;
export const chart = new Uint8Array(bankRes**2);
export function land(x,z){
  let h=-19;
  for(const [cx,cz,rx,rz,peak] of islands){
    const a=(x-cx)/rx,b=(z-cz)/rz,d=a*a+b*b;
    if(d<6) h=Math.max(h,peak*(1-d)*.93);
  }
  const detail=(noise(x*.071,z*.071)-.5)*4+(noise(x*.23,z*.23)-.5)*1.2+
    (noise(x*.61,z*.61)-.5)*.46;
  const shelf=-8.5+4.6*noise(x*.024+7,z*.024)+1.3*noise(x*.11,z*.11);
  const reef=Math.max(0,1-((x-6)**2+(z-7)**2)/780);
  return Math.max(shelf+reef*1.8,h+detail*(1+.12*Math.max(h,0)));
}
export function bakeChart(){
  for(let j=0,k=0;j<bankRes;j++)for(let i=0;i<bankRes;i++,k++){
    chart[k]=Math.round(clamp(-land((i+.5)*.5-256,(j+.5)*.5-256)/10)*255);
  }
}
export function sounding(x,z){
  const u=clamp((x+256)*2-.5,0,1022.99), v=clamp((z+256)*2-.5,0,1022.99);
  const i=u|0,j=v|0,k=i+(j<<10);
  return mix(mix(chart[k],chart[k+1],u-i),mix(chart[k+1024],chart[k+1025],u-i),v-j)*(10/255);
}
export function depth(base,setting){
  return base*(1+(setting/6-1)*smooth(0,4,base));
}
export const presets={
  Calm:{wind:4,wave:.35,depth:12,storm:0},
  Breeze:{wind:14,wave:1.25,depth:9,storm:0},
  Storm:{wind:42,wave:3.4,depth:18,storm:88}
};
// Each row describes a wave train by azimuth, wavelength, relative amplitude, and initial phase.
const spectrum=[
  [.52,22,.21,2.3],[1.19,13.3,.138,.4],[-.34,9.1,.086,3],
  [.76,6.1,.068,4.1],[1.74,4.24,.041,1.5],[.19,2.47,.029,2.9],
  [1.06,1.61,.016,0],[-.68,1.21,.012,.6],[1.99,.82,.008,2.1]
];
export class Sea {
  constructor(){
    this.target={...presets.Breeze};
    Object.assign(this,this.target);
    this.time=0;
    this.trains=spectrum.map(([a,l,scale,p])=>{
      const k=2*Math.PI/l;
      return {x:Math.sin(a)*k,z:Math.cos(a)*k,k,scale,p,amp:0};
    });
    this.tick(0);
  }
  tick(dt){
    this.time+=dt;
    for(const key in this.target)this[key]=mix(this[key],this.target[key],1-Math.exp(-2.8*dt));
    const wind=this.wind/50, s=this.storm/100;
    this.chop=.09+.1*wind+.049*s;
    for(const w of this.trains){
      w.p=(w.p-dt*Math.sqrt(9.81*w.k*Math.tanh(w.k*this.depth))*(.83+wind*.49+s*.12))%(Math.PI*2);
      w.amp=w.scale*this.wave*(1+s*.21)*mix(1,.55+1.61*wind+.27*s,smooth(.5,5,w.k))/(1+.59*Math.max(0,this.wave-1.42)*smooth(.18,3,w.k));
    }
  }
  at(x,z){
    let height=0;
    for(const w of this.trains){
      const s=Math.sin(x*w.x+z*w.z+w.p);
      height+=w.amp*(s+this.chop*(2*s*s-1));
    }
    return height*(.11+.89*smooth(0,2.5,depth(sounding(x,z),this.depth)));
  }
}

export const hazards=[];
export const marks=[[-14,2,'red'],[-7,-26,'yellow'],[15,13,'red'],[-46,-53,'yellow'],[23,-67,'red'],[40,33,'yellow'],[-58,69,'red']];
export function navigable(x,z,setting,radius=1.15){
  if(x*x+z*z>197**2||depth(sounding(x,z),setting)<.76)return false;
  for(const h of hazards){
    if((x-h.x)**2+(z-h.z)**2<(radius+h.r)**2)return false;
  }
  return true;
}
export class Body {
  constructor(x,z,beam,length,heave=0){
    this.position=new Vector3(x,heave,z);
    this.velocity=Vector3.Zero();
    this.beam=beam; this.length=length;
    this.pitch=this.roll=this.heading=this.yawRate=0;
    this.pitchRate=this.rollRate=0;
  }
  // A central keel sample and four distributed points drive damped heave, pitch and roll.
  float(sea,dt,trim=0,heel=0,snap=false){
    const {x,z}=this.position,l=this.length*.5,b=this.beam*.5;
    const s=Math.sin(this.heading),c=Math.cos(this.heading);
    const sample=(side,fwd)=>sea.at(x+c*side+s*fwd,z+s*side-c*fwd);
    const fl=sample(-b,l),fr=sample(b,l),bl=sample(-b,-l),br=sample(b,-l);
    const mean=(fl+fr+bl+br)*.25;
    const y=mix(mean,sea.at(x,z),l>1?.39:.19);
    const pitch=clamp(Math.atan2(fl+fr-bl-br,4*l)+trim,-.56,.56);
    const roll=clamp(Math.atan2(fr+br-fl-bl,4*b)+heel,-.67,.67);
    if(snap){this.position.y=y;this.pitch=pitch;this.roll=roll;this.previous=y;this.rise=0;return}
    const hz=l>1?7.7:12;
    // Damp relative to the rising surface. Limit impulsive reactions to short chop.
    this.rise=mix(this.rise??0,clamp((y-(this.previous??y))/dt,-5,5),1-Math.exp(-16*dt));
    this.previous=y;
    this.velocity.y+=((y-this.position.y)*hz*hz-1.48*hz*(this.velocity.y-.73*this.rise))*dt;
    this.position.y+=this.velocity.y*dt;
    this.pitchRate+=((pitch-this.pitch)*46-10*this.pitchRate)*dt;
    this.rollRate+=((roll-this.roll)*39-7.2*this.rollRate)*dt;
    this.pitch+=dt*this.pitchRate;this.roll+=dt*this.rollRate;
  }
}
export class Boat extends Body{
  constructor(){
    super(0,0,1.63,4.25);
    this.speed=0;this.obstructed=false;
  }
  advance(sea,dt,thrust,rudder){
    const s=Math.sin(this.heading),c=Math.cos(this.heading);
    const fwd=new Vector3(s,0,-c),right=new Vector3(c,0,s);
    const v=this.velocity;
    const surge=Vector3.Dot(fwd,v), sway=Vector3.Dot(right,v);
    const drag=.045+.00047*sea.storm+.006*sea.wave;
    const accel=thrust*(thrust<0?2.35:5.4)-surge*(.13+drag*Math.abs(surge));
    v.addInPlace(fwd.scale(accel*dt)).subtractInPlace(right.scale(sway*dt*3.6));
    this.yawRate=mix(this.yawRate,rudder*(.28+Math.min(Math.abs(surge)*.1,.55))*(surge<-.2?-1:1),1-Math.exp(-3.2*dt));
    const theta=this.heading+this.yawRate*dt, x=this.position.x+v.x*dt,z=this.position.z+v.z*dt;
    const ok=(a,b,t)=>[-2.17,0,2.42].every(d=>navigable(a+d*Math.sin(t),b-d*Math.cos(t),sea.depth));
    this.obstructed=!ok(x,z,theta);
    if(!this.obstructed){
      this.position.x=x;this.position.z=z;this.heading=theta;
    }else{
      // Permit a turn away from a bank and damp the component that hit the obstacle.
      if(ok(this.position.x,this.position.z,theta))this.heading=theta;
      if(ok(x,this.position.z,this.heading))this.position.x=x;else v.x*=-.15;
      if(ok(this.position.x,z,this.heading))this.position.z=z;else v.z*=-.15;
    }
    this.speed=Vector3.Dot(fwd,v);
    this.float(sea,dt,.008*Math.abs(this.speed),-.029*this.yawRate*this.speed);
  }
}


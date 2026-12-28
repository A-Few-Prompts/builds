export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const r=rng(749),noiseGrid=Float32Array.from({length:65536},r)
export function noise(x,z){
 const i=Math.floor(x),j=Math.floor(z),a=smooth(0,1,x-i),b=smooth(0,1,z-j)
 const n=(x,z)=>noiseGrid[(x&255)+((z&255)<<8)]
 return mix(mix(n(i,j),n(i+1,j),a),mix(n(i,j+1),n(i+1,j+1),a),b)
}
export const huts=[[9.8,-12.8,-.97,1],[-37,-55,.85,.8],[26,-43,-.5,.82],[63,36,-1.8,1]]
export const pathX=z=>2.8*Math.sin(-z*.134)+1.2*Math.sin(-z*.29)
export const lake=(x,z)=>Math.min(Math.hypot((x+19)/18,(z+29)/18),Math.hypot((x-42)/15,(z-45)/12))+.15*(noise(x*.15,z*.15)-.5)
export function ground(x,z){
 const d=Math.hypot(x,z), shore=smooth(.97,1.22,lake(x,z)),h=smooth(12,105,d)
 const base=1.3+Math.max(-.65,Math.min(.4,z*.067))+.65*(noise(x*.094+3,z*.094)-.5)+.12*noise(x*.43,z*.43)+.045*noise(x*1.46,z*1.46)
 const hills=h*(noise(x*.028+5,z*.028)*7+noise(x*.115,z*.115)*1.2+smooth(58,150,d)*(6+noise(x*.014,z*.014)*16))
 let y=base+hills
 for(const [a,b] of huts)y=mix(1.25,y,smooth(5,9,Math.hypot(x-a,z-b)))
 return y*shore
}
export const presets={
 'Light snow':[ -8,26,9,110,18,38,10,16.71],
 'Clear':[-5,0,4,60,8,9,6,12.4],
 'Overcast':[-4,0,16,180,28,93,32,14.3],
 'Snowstorm':[-10,77,33,245,55,93,58,15.2],
 'Blizzard':[-16,100,77,282,98,100,98,13.45],
 'Polar night':[-24,6,5,90,10,14,10,0.6]
}
export const fields=['temp','snow','wind','angle','gust','cloud','fog','time']
const cycle=t=>-4*Math.cos((t-3)*Math.PI/12)
export class Weather {
 constructor(){
  Object.assign(this,{depth:36,rate:1,melt:1,speed:1,elapsed:0,wx:0,wz:0,pulse:0})
  this.select('Light snow');this.advance(10);this.elapsed=0
 }
 select(name){
  this.name=name
  this.start=fields.map(k=>this[k]);this.goal=presets[name];this.fade=0
  if(this.start[0]==null)this.start=this.goal
 }
 set(k,v){
  if(k==='time')this.temp=clamp(this.temp+cycle(v)-cycle(this.time),-30,12)
  this.fade=1;this[k]=v;if(fields.includes(k))this.name='Custom'
 }
 advance(dt){
  this.elapsed+=dt
  if(this.fade<1){
   this.fade=clamp(this.fade+dt*.32)
   fields.forEach((k,i)=>{
    let diff=this.goal[i]-this.start[i]
    const size=k==='time'?24:k==='angle'?360:0
    if(size)diff-=Math.round(diff/size)*size
    this[k]=this.start[i]+diff*smooth(0,1,this.fade)
    if(size)this[k]=(this[k]+size)%size
   })
  }else {
   const t=(this.time+dt/90)%24
   this.temp=clamp(this.temp+cycle(t)-cycle(this.time),-30,12)
   this.time=t
  }
  const a=this.angle*Math.PI/180,t=this.elapsed
  this.pulse=this.gust*.01*Math.pow(.5+.5*Math.sin(t*1.17+Math.sin(t*.55)),3)
  this.velocity=this.wind/3.6*(1+this.pulse)
  this.wx=Math.sin(a)*this.velocity;this.wz=-Math.cos(a)*this.velocity
  this.solid=this.snow*smooth(2,-2,this.temp)
  this.fall=this.rate*this.solid*.000035
  this.thaw=this.melt*.00075*Math.max(0,this.temp)
 }
}
export const N=512,S=320,step=S/N,PIX=32,T=128,W=1024
// A broad metric depth field plus sparse 4 m tiles at 32 samples/m for tracks.
export class Snowpack{
 constructor(){
  this.grid=new Float32Array(N*N*4)
  this.drift=new Float32Array(N*N)
  this.shade=new Float32Array(N*N).fill(1)
  this.tiles=new Map();this.map=new Uint8Array(W*W*4)
  this.refill=0;this.heat=0;this.dirty=true;this.updated=true;this.depth=.36
  this.roofs=huts.map(()=>[.28,.28]);this.needles=.8;this.canopy=[.8,.8,.8,.8]
  this.originX=this.originZ=-16
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const x=(i-N/2)*step,z=(j-N/2)*step,k=i+N*j,y=ground(x,z)
   const shore=smooth(.84,1.09,lake(x,z)),trail=smooth(1.85,.45,Math.abs(x-pathX(z))+.64*noise(x*2,z*2))
   const factor=shore*(1-trail*.49)*(.84+.43*noise(x*.34,z*.34)+.27*(noise(x*.65,z*.65)-.5))
   const under=huts.some(([a,b])=>Math.abs(a-x)<4&&Math.abs(b-z)<3.6)
   this.grid.set([y,under?0:factor*.36,under?-1:factor,trail],4*k)
   this.drift[k]=noise(x*.28,z*.28)-.5
  }
 }
 shelter(x,z,r,amount){
  const cx=x/step+N/2,cz=z/step+N/2,rad=r/step
  for(let j=Math.floor(cz-rad);j<=cz+rad;j++)for(let i=Math.floor(cx-rad);i<=cx+rad;i++){
   if(j<0||i<0||i>=N||j>=N)continue
   const k=i+N*j,v=1-amount*smooth(rad,0,Math.hypot(i-cx,j-cz))
   this.shade[k]*=v;this.grid[4*k+1]*=.5+v*.5
  }
 }
 tick(c,dt){
  const g=this.grid,reset=c.depth*.01-this.depth
  this.depth=c.depth*.01
  const fill=dt*c.fall,melt=dt*c.thaw
  this.refill+=fill;this.heat+=melt
  const dir=Math.round(Math.sin(c.angle*Math.PI/180))+N*Math.round(-Math.cos(c.angle*Math.PI/180))
  const transport=dt*.000021*c.velocity*c.velocity
  for(let k=0;k<N*N;k++){
   const i=k*4,up=clamp(k-dir,0,N*N-1)
   if(g[i+2]<0){g[i+1]=0;continue}
   const s=this.shade[k]
   const slope=(g[up*4]-g[i])/step
   const exposure=clamp(1+slope*.42+this.drift[k]*c.velocity*.03,.2,1.6)/Math.sqrt(1+slope*slope)
   const drift= Math.min(g[i+1]*.1,transport*s*clamp(.4-slope*.8+this.drift[k]))
   if(drift&&up!==k&&k+dir>=0&&k+dir<N*N)g[(k+dir)*4+1]+=drift
   g[i+1]=clamp(g[i+1]+reset*g[i+2]+fill*(.1+g[i+2]*.9)*exposure*s-melt*(.6+.4*s)-drift,0,1.8)
  }
  for(let i=0;i<huts.length;i++)for(let j=0;j<2;j++){
   const dot=Math.sin(c.angle*Math.PI/180-huts[i][2])*(j?1:-1)
   this.roofs[i][j]=clamp(this.roofs[i][j]+(fill+reset)*.77*(1+dot*c.velocity*.023)-melt*.85,0,.84)
  }
  for(let side=0;side<4;side++){
   const dot=Math.cos(c.angle*Math.PI/180-side*Math.PI/2)
   this.canopy[side]=clamp(this.canopy[side]+(fill+reset)*2*clamp(1-dot*c.velocity*.027,.3,1.7)-melt*3-transport*(.24+.19*dot))
  }
  this.needles=this.canopy.reduce((a,b)=>a+b,0)/4
  this.updated=true
  if(fill||melt||reset)this.dirty=true
 }
 sample(x,z,channel=0){
  const a=clamp(x/step+N/2,0,N-1.01),b=clamp(z/step+N/2,0,N-1.01)
  const i=((a|0)+N*(b|0))*4+channel,t=a%1,g=this.grid
  return mix(mix(g[i],g[i+4],t),mix(g[i+N*4],g[i+N*4+4],t),b%1)
 }
 tile(i,j,create){
  const key=i+1024*j
  let t=this.tiles.get(key)
  if(!t&&create){
   t={h:new Float32Array(T*T),c:new Float32Array(T*T),fill:this.refill,heat:this.heat}
   this.tiles.set(key,t)
  }
  if(t&&(t.fill!==this.refill||t.heat!==this.heat)){
   const decay=Math.exp(-9*(this.refill-t.fill)-5*(this.heat-t.heat))
   for(let i=0;i<T*T;i++){t.h[i]*=decay;t.c[i]*=decay}
   t.fill=this.refill;t.heat=this.heat
  }
  return t
 }
 offset(x,z){
  const i=Math.floor(x/4),j=Math.floor(z/4),t=this.tile(i,j)
  return t?t.h[Math.floor((x-4*i)*PIX)+T*Math.floor((z-4*j)*PIX)]:0
 }
 snow(x,z){return Math.max(0,this.sample(x,z,1)+this.offset(x,z))}
 height(x,z){return this.sample(x,z)+this.snow(x,z)}
 deform(x,z,r,fn){
  const x0=Math.floor((x-r)*PIX),z0=Math.floor((z-r)*PIX)
  for(let b=z0;b<=(z+r)*PIX;b++)for(let a=x0;a<=(x+r)*PIX;a++){
   const u=(a+.5)/PIX-x,v=(b+.5)/PIX-z
   if(u*u+v*v>r*r)continue
   const t=this.tile(Math.floor(a/T),Math.floor(b/T),true),k=(b&127)*T+(a&127)
   const base=this.sample(x+u,z+v,1)
   t.h[k]=clamp(fn(u,v,t.h[k],base,t.c,k),-Math.min(base,.985),.99)
  }
  this.dirty=true
 }
 stamp(x,z,angle,force=1){
  const a=Math.cos(angle),b=Math.sin(angle)
  this.deform(x,z,.26,(u,v,h,d,c,k)=>{
   const l=u*a-v*b,f=u*b+v*a
   const shape=Math.min(Math.hypot(l/.081,(f-.052)/.12),Math.hypot(l/.067,(f+.094)/.074))
   const sole=smooth(1.15,.74,shape),rim=Math.exp(-((shape-1.29)**2)*24)
   c[k]=Math.max(c[k],sole*Math.min(1,d*12))
   const tread=Math.cos(85*f+Math.abs(l)*48)*.012
   return h+Math.min(1,d*8)*rim*.023-sole*clamp((d+h)*.44+tread,0,.117)*force
  })
 }
 brush(x,z,mode,dt,wind){
  const r=mode==='Gust'?3.5:.83
  this.deform(x,z,r,(u,v,h,d,c,k)=>{
   const w=Math.hypot(u,v)/r,down=(u*Math.sin(wind)-v*Math.cos(wind))/r
   const a=smooth(1,0,w)
   c[k]*=1-a*.4
   if(mode==='Gust')return h+dt*1.7*a*(down*3-.12)
   return h+(mode==='Carve'?-1:1)*dt*a*.9
  })
 }
 pack(x,z){
  const a=(Math.floor(x/4)-4)*4,b=(Math.floor(z/4)-4)*4
  if(!this.dirty&&this.originX===a&&this.originZ===b)return false
  this.originX=a;this.originZ=b;this.dirty=false
  const map=this.map
  new Uint32Array(map.buffer).fill(127)
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const t=this.tile(i+a/4,j+b/4);if(!t)continue
   for(let v=0;v<T;v++)for(let u=0;u<T;u++){
    const n=v*T+u,k=((j*T+v)*W+i*T+u)*4
    map[k]=127+Math.round(t.h[n]*127);map[k+1]=t.c[n]*255
   }
  }
  return true
 }
}

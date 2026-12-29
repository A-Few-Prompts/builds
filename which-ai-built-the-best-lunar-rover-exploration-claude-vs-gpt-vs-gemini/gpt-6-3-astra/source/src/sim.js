export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rand=random(387), cells=Float32Array.from({length:65536},rand)
export function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
 a*=a*(3-2*a); b*=b*(3-2*b)
 let p=(j&255)<<8,q=((j+1)&255)<<8,l=i&255,r=(i+1)&255
 return mix(mix(cells[p+l],cells[p+r],a),mix(cells[q+l],cells[q+r],a),b)
}
export const missions=[
 ['Basalt',39,-182],['Anorthosite',-266,-124],['Olivine',332,112],['Ilmenite',-304,385],['Rare armalcolite',152,-810]
].map(([name,x,z])=>({name,x,z,type:'sample'}))
export const salvage=[[-50,-79],[147,-110],[-195,-71],[238,70],[-175,268],[85,-404],[200,-658],[-500,150],[38,120]].map(([x,z],i)=>({x,z,type:'salvage',name:'Relay '+(i+1),id:i}))
export const base={x:0,z:0,name:'Selene Base',type:'base'}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const pits=[[-86,-134,58,20],[115,-95,62,21],[148,-807,169,61],[-370,410,119,45],[330,198,84,25],[-180,58,87,33],[297,-362,126,40],[-28,-42,13,3],[24,-26,8,1.6]]
for(let i=0;i<500;i++){
 let x=rand()*2400-1200,z=rand()*2400-1200,r=4+rand()**3*103
 if(Math.hypot(x,z)>110+r && missions.every(p=>dist(p,{x,z})>r+18))pits.push([x,z,r,r*(.13+.32*rand())])
}
const zones=new Map(),zone=(x,z)=>Math.floor(x/96)+1000*Math.floor(z/96)
for(const p of pits){
 let [x,z,r]=p; r*=1.65
 for(let i=Math.floor((x-r)/96);i<=Math.floor((x+r)/96);i++)
 for(let j=Math.floor((z-r)/96);j<=Math.floor((z+r)/96);j++){
 let id=i+j*1000;if(!zones.has(id))zones.set(id,[]);zones.get(id).push(p)
 }
}
export function height(x,z){
 const d=Math.sqrt(x*x+z*z), ridge=smooth(195,405,d)
 const n=noise(x*.009+56,z*.009), rough=noise(x*.032,z*.032+19)
 const mountains= Math.pow(1-Math.abs(noise(x*.004+24,z*.004-4)*2-1),2)
 let h=(noise(x*.008,z*.008)-.5)*15+(rough-.5)*4+(noise(x*.092,z*.092)-.5)*1.05
 h+=ridge*(.24+.76*smooth(335,530,d))*((mountains*.62+.38*n)**2*42+rough*7-11+6*noise(x*.052,z*.052)+1.75*noise(x*.133,z*.133))
 if(d>970)h+=smooth(970,1410,d)*(mountains*87+56*n+16*rough)
 const local=zones.get(zone(x,z))
 if(local) for(let i=0;i<local.length;i++){
 let [cx,cz,r,depth]=local[i],t=Math.sqrt((x-cx)**2+(z-cz)**2)/r
 if(t>1.61)continue
 t+=(rough-.5)*.09
 h+=depth*(-1+smooth(.32,1.03,t)+.24*Math.exp(-((t-1)**2)*24))
 }
 for(let p of missions){if(Math.abs(x-p.x)<19&&Math.abs(z-p.z)<19){const blend=smooth(4,19,Math.hypot(x-p.x,z-p.z));h=mix([2,-3,4,-16,-56][missions.indexOf(p)],h,blend)}}
 const pad=smooth(31,68,d)
 return h*pad+(.31*(noise(x*.19,z*.19)-.5)+.096*(noise(x*.66,z*.66)-.5))*(.42+.58*pad)
}
export const rocks=[]
for(let i=0;i<4300;i++){
 let r=9+rand()**1.4*1060,t=rand()*6.283,x=r*Math.sin(t),z=r*Math.cos(t),s=.15+rand()**4*Math.min(4,.42+r*.016)
 if((x<-5&&x>-35&&z<-6&&z>-34)||Math.abs(x)<5&&r<54||[...missions,...salvage].some(p=>dist(p,{x,z})<6))continue
 // Keep a narrow training route clear of blocking boulders.
 if(z<0&&z>-188&&Math.abs(x+z*39/182)<5+s&&s>.72)continue
 rocks.push({x,z,s})
}
rocks.push({x:10.7,z:-10.6,s:1.54},{x:12.24,z:-9.51,s:.86},{x:10.94,z:-8.64,s:.46},{x:9.54,z:-11.08,s:.58},{x:-10.9,z:-5.5,s:.91})
export const obstacles=rocks.filter(p=>p.s>.74).concat([{x:-16,z:-28,s:4.3},{x:-22,z:-27,s:4.1},{x:-11,z:-34,s:4.1},{x:-23,z:-20,s:3.7},{x:-19,z:-21,s:2.5}, {x:-14,z:-23,s:2},{x:-12,z:-30,s:2.1}])
export const upgrades=['Battery','Suspension','Tires','Scanner','Storage']
export const wheels=[[-1.1,-1.29],[1.1,-1.29],[-1.1,0],[1.1,0],[-1.1,1.29],[1.1,1.29]]
export const scaleHeading=a=>(a*180/Math.PI%360+360)%360
export class Survey{
 constructor(){
 Object.assign(this,{x:0,z:0,y:height(0,0),vx:0,vz:0,vy:0,yaw:0,pitch:0,roll:0,speed:0,slip:0,steer:0,spin:0,
 battery:100,oxygen:100,hull:100,cargo:0,credits:0,done:0,levels:[0,0,0,0,0],looted:[],screen:'',active:false,
 notice:'',life:0,scan:0,cooldown:0,impact:0,recover:0,flip:0,grounded:true,gravity:1.62,traction:1,assist:true})
 this.contacts=wheels.map(()=>({y:this.y,v:0}))
 }
 get target(){return this.cargo?base:missions[Math.min(this.done,4)]}
 get range(){return 220+this.levels[3]*160}
 get capacity(){return 1+this.levels[4]}
 get near(){return [this.target,...salvage.filter(p=>!this.looted.includes(p.id)),base].find(p=>dist(p,this)<(p===base?10:6+this.levels[3]*2))}
 say(msg,t=3){this.notice=msg;this.life=t}
 buy(i){
 const cost=70+40*this.levels[i]
 if(this.screen!=='dock'||this.levels[i]>=3||cost>this.credits)return
 this.levels[i]++;this.credits-=cost
 }
 interact(){
 if(this.screen)return
 if(this.flip){this.flip=0;this.roll=0;this.pitch=0;this.impact=1;this.recover=4;this.vx=this.vz=0;this.say('Rover righted');return}
 let p=this.near
 if(!p){this.say('Move within sampling range');return}
 if(this.speed>2.7){this.say('Brake to interact');return}
 if(p===base){
 this.receipt=this.cargo*(100+this.done*25)
 if(this.cargo){this.done++;this.credits+=this.receipt}
 this.cargo=0;this.hull=this.battery=this.oxygen=100;this.active=false
 this.screen=this.done===5?'won':'dock';this.vx=this.vz=this.speed=0
 }else if(p.type==='sample'){
 this.cargo=this.capacity;this.say(this.cargo+' sample'+(this.cargo>1?'s':'')+' secured  /  Return to base',4)
 }else{
 this.looted.push(p.id);this.battery=Math.min(100,this.battery+38);this.oxygen=Math.min(100,this.oxygen+25);this.hull=Math.min(100,this.hull+18)
 const i=(p.id+2)%5
 if(this.levels[i]<3){this.levels[i]++;this.say('Supplies recovered  /  '+upgrades[i]+' upgraded',4)}
 else {this.credits+=75;this.say('Supplies recovered  /  +75 CR')}
 }
 }
 ping(){if(this.screen||this.cooldown>0)return;this.scan=6;this.cooldown=10;this.say('Radar sweep  /  '+salvage.filter(p=>!this.looted.includes(p.id)&&dist(this,p)<this.range*2).length+' relays detected')}
 damage(n,why){if(this.impact>0)return;this.hull=Math.max(0,this.hull-n);this.impact=1.35;this.say(why+'  /  −'+Math.ceil(n)+'% integrity')}
 tick(dt,k){
 if(this.screen)return
 const accel=Number(!!k.KeyW)-Number(!!k.KeyS), turn=Number(!!k.KeyD)-Number(!!k.KeyA)
 if(accel)this.active=true
 for(let f of ['life','cooldown','scan','impact','recover'])this[f]=Math.max(0,this[f]-dt)
 const g=this.gravity,[bat,susp,tire]=this.levels
 let sn=Math.sin(this.yaw),cs=Math.cos(this.yaw)
 const forward=this.vx*sn-this.vz*cs,lateral=this.vx*cs+this.vz*sn
 const soil=noise(this.x*.047,this.z*.047)
 let grip=this.traction*(.64+soil*.57+.2*tire), traction=g*grip
 let dx=(height(this.x+.82,this.z)-height(this.x-.82,this.z))/1.64,dz=(height(this.x,this.z+.82)-height(this.x,this.z-.82))/1.64
 const slope=Math.hypot(dx,dz)
 this.steer=mix(this.steer,turn,1-Math.exp(-6*dt))
 let drive=0
 if(this.grounded&&!this.flip){
 const slow=k.Space||accel*forward<-.48
 drive=slow?-clamp(forward*3,-traction*2.8,traction*2.8):accel?accel*Math.min(3.5,traction*1.95)*clamp(1-Math.abs(forward)/(accel>0?19:8)):-clamp(forward*2,-.23,.23)
 const side=clamp(-lateral*(this.assist?4.8:2),-traction*2.4,traction*2.4)
 this.slip=clamp(Math.abs(lateral)/5+Math.abs(drive)/(traction*5)+(slope>.48?.3:0))
 let hold=(k.Space||(!accel&&this.speed<.42))&&slope<grip*.78?0:g/(1+slope*slope)
 this.vx+=(drive*sn+side*cs-dx*hold)*dt;this.vz+=(-drive*cs+side*sn-dz*hold)*dt
 this.yaw+=this.steer*dt*(forward<-.2?-1:1)*(1.33-.74*smooth(2,16,this.speed))*(this.assist?1:.86)
 }else if(this.flip){this.vx*=1-3*dt;this.vz*=1-3*dt}
 this.speed=Math.hypot(this.vx,this.vz)
 this.spin-=(forward+this.slip*accel*2)*dt/.515
 this.x+=this.vx*dt;this.z+=this.vz*dt
 if(Math.hypot(this.x,this.z)>1240){this.x-=this.vx*dt*2;this.z-=this.vz*dt*2;this.vx*=-.5;this.vz*=-.5;this.say('Survey boundary')}
 for(const p of obstacles){
 if(Math.abs(p.x-this.x)>7||Math.abs(p.z-this.z)>7)continue
 let d=dist(this,p),r=p.s*.88+1.23
 if(d>=r)continue
 let a=(this.x-p.x)/(d||1),b=(this.z-p.z)/(d||1),v=Math.min(0,this.vx*a+this.vz*b)
 this.x+=a*(r-d);this.z+=b*(r-d);this.vx-=1.33*v*a;this.vz-=1.33*v*b
 if(v<-2.7)this.damage((-v-2)*3.2,'Collision')
 if(v<-12)this.flip=1
 }
 let y=0,front=0,right=0
 wheels.forEach(([a,b],i)=>{
 const h=height(this.x+a*cs-b*sn,this.z+a*sn+b*cs)
 let c=this.contacts[i],stiff=21+3*susp
 c.v+=((h-c.y)*stiff*stiff-1.65*stiff*c.v)*dt;c.y+=c.v*dt
 y+=c.y/6;front+=Math.sign(b)*c.y/5.16;right+=Math.sign(a)*c.y/6.6
 })
 this.vy-=g*dt;this.y+=this.vy*dt
 this.grounded=this.y<=y+.085
 if(this.y<=y){
 const impact=(this.vx*dx+this.vz*dz-this.vy)/Math.sqrt(1+slope*slope)
 if(impact>4.1+susp*.82)this.damage((impact-3.4)*4.25/(1+.3*susp),'Hard landing')
 const rise=(y-this.y)/dt+this.vy
 this.vy=clamp(rise,-6,this.speed*.55);this.y=y
 }
 if(!this.active&&this.y-y<.1){this.y=y;this.vy=0}
 if(this.grounded&&!this.flip){
 let bank=Math.atan(right)+clamp(lateral*.047,-.21,.21)
 this.pitch=mix(this.pitch,-Math.atan(front)+drive*.013,1-Math.exp(-dt*7))
 this.roll=mix(this.roll,bank,1-Math.exp(-dt*7))
 if(!this.recover&&(Math.abs(bank)>.83+.05*susp||slope>1.35&&this.speed>6)){this.flip=1;this.damage(24,'Rollover')}
 if(this.speed>13+susp*1.6&&slope>.24)this.damage((this.speed-10)*1.5,'Excess speed')
 }
 if(this.flip)this.roll=mix(this.roll,Math.PI,1-Math.exp(-dt*4))
 if(this.active&&dist(this,base)>10){
 this.battery=Math.max(0,this.battery-dt*(.12+.038*this.speed+.16*Math.abs(accel)+.17*this.slip)/(1+.37*bat))
 this.oxygen=Math.max(0,this.oxygen-dt*.273)
 }
 if(!this.hull||!this.oxygen||!this.battery){this.reason=!this.hull?'Rover destroyed':!this.oxygen?'Oxygen depleted':'Battery depleted';this.screen='lost'}
 }
}

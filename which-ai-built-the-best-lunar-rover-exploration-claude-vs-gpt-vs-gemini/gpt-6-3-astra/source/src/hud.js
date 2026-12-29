import {height,dist,salvage,base,upgrades,scaleHeading,clamp} from './sim.js'
import {vec} from './world.js'
export const el=id=>document.getElementById(id)
const meters=[
 ['battery','<rect x="1" y="6" width="19" height="12" rx="2"/><path d="M23 10v4"/><path fill="currentColor" stroke="none" d="m12 7-6 6h4l-1 4 6-6h-4Z"/>'],
 ['oxygen','<text x="0" y="17" fill="currentColor" stroke="none" font-family="Arial" font-size="18" font-weight="bold">O<tspan dy="4" font-size="12">2</tspan></text>'],
 ['hull','<path d="m12 2 9 4v5c0 5-4 9-9 11-5-2-9-6-9-11V6z"/><path d="m8 12 3 3 5-6"/>']
]
el('meters').innerHTML=meters.map(([id,icon])=>`<div class="meter" title="${id==='hull'?'Vehicle integrity':id}"><svg viewBox="0 0 24 24">${icon}</svg><i><b id="${id}"></b></i><span id="${id}Val"></span></div>`).join('')
const labels=['N','NE','E','SE','S','SW','W','NW'],amber='#ffb455'
const dial=el('compass').getContext('2d')
function compass(yaw){
 const dir=scaleHeading(yaw)
 dial.setTransform(2,0,0,2,440,0);dial.clearRect(-220,0,440,50)
 dial.textAlign='center';dial.font='bold 13px Consolas,monospace'
 for(let j=Math.floor(dir/5)-13;j<=Math.floor(dir/5)+13;j++){
 const x=(j*5-dir)*3.46
 dial.globalAlpha=clamp((215-Math.abs(x))/80)
 dial.fillStyle=j%9?'#c7c8cb':'white'
 if(j%9===0)dial.fillText(labels[(j/9+8)%8],x,12)
 dial.fillRect(x-.65,20,j%9?1:2,j%3?6:12)
 }
 dial.globalAlpha=1;dial.fillStyle=amber;dial.beginPath();dial.moveTo(0,32);dial.lineTo(-5,41);dial.lineTo(5,41);dial.fill()
 el('bearing').textContent=String(Math.round(dir)%360).padStart(3,'0')+'°'
}
const c=el('radar').getContext('2d'),relief=document.createElement('canvas')
relief.width=relief.height=220
let origin={x:Infinity,z:Infinity},span=0
function map(s){
 const range=s.range*(s.scan>0?2:1)
 if(dist(s,origin)>range*.24||range!==span){
 const ctx=relief.getContext('2d'),data=ctx.createImageData(220,220)
 origin={x:s.x,z:s.z};span=range
 let last=0
 for(let i=0;i<220*220;i++){
 const h=height(origin.x+(i%220-110)*span/82,origin.z+(Math.floor(i/220)-110)*span/82)
 let a=clamp(35+(h-last)*22+h*.5+(Math.abs(h%4)<.29?15:0),11,77)
 data.data.set([a,a+3,a+6,255],i*4);last=h
 }
 ctx.putImageData(data,0,0)
 }
 c.setTransform(2,0,0,2,200,200);c.clearRect(-100,-100,200,200)
 const circle=(r,col,w=1,fill=false)=>{
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=w;c.strokeStyle=c.fillStyle=col;fill?c.fill():c.stroke()
 }
 circle(96,'#080b10db',1,true)
 c.save();c.rotate(-s.yaw)
 circle(87,'#ffffff61',1);c.clip()
 c.globalAlpha=.88;c.drawImage(relief,-110+(origin.x-s.x)*82/span,-110+(origin.z-s.z)*82/span);c.globalAlpha=1
 for(let i=0;i<12;i++){
 c.rotate(Math.PI/6);c.fillStyle='#ffffff25';c.fillRect(-.37,11, .74,76)
 }
 c.restore()
 c.setLineDash([2,4]);circle(43,'#ffffff57');circle(69,'#ffffff54');c.setLineDash([])
 if(s.scan)circle(86*(1-s.scan%1),'#89f8ff9c',1.5)
 c.save();c.rotate(-s.yaw)
 for(let j=0;j<60;j++){
 c.fillStyle=j%5?'#ffffff6c':'#fff';c.fillRect(-.6,-94,1.2,j%5?2:5);c.rotate(Math.PI/30)
 }
 for(let p of [base,...salvage.filter(a=>!s.looted.includes(a.id)),s.target]){
 let d=dist(s,p)
 if(p!==s.target&&(d>span||d<9))continue
 let f=Math.min(80/span,80/(d||1))
 c.save();c.translate((p.x-s.x)*f,(p.z-s.z)*f);c.rotate(s.yaw)
 if(p===s.target){
 if(p===base&&d<8){c.restore();continue}
 c.rotate(Math.PI/4);c.fillStyle=amber;c.fillRect(-4,-4,8,8);c.strokeStyle=amber;c.strokeRect(-6,-6,12,12)
 }else if(p===base){c.fillStyle='white';c.fillRect(-4,-4,8,8)}
 else{circle(3.25,'#76d6ec',1.6);if(s.scan)circle(7,'#96eaff99')}
 c.restore()
 }
 c.translate(0,-89);c.rotate(s.yaw);circle(9,'#10141a',1,true)
 c.textAlign='center';c.fillStyle='white';c.font='bold 13px Consolas,monospace';c.fillText('N',0,4)
 c.restore()
 c.fillStyle='white';c.strokeStyle='#15191f';c.lineWidth=2;c.beginPath();c.moveTo(0,-11);c.lineTo(8,9);c.lineTo(0,5);c.lineTo(-8,9);c.closePath();c.stroke();c.fill()
 circle(96,'#ffffff70')
}
let lastDraw=-100
export function hud(s,cam,t){
 if(t-lastDraw>65){compass(s.yaw);map(s);lastDraw=t}
 el('num').textContent='0'+Math.min(5,s.done+1)
 el('goal').textContent=s.cargo?'Return to Selene Base':s.done===4?'Collect rare armalcolite':'Collect '+(['A','I','O'].includes(s.target.name[0])?'an ':'a ')+s.target.name.toLowerCase()+' sample'
 el('speed').textContent=Math.round(s.speed*3.6)
 el('gauge').style.setProperty('--v',Math.max(2.7,s.speed*5.1)+'%')
 for(let [id] of meters){
 el(id).style.width=s[id]+'%';el(id).style.background=s[id]<22?'#ff724f':''
 el(id+'Val').textContent=Math.ceil(s[id])+'%'
 }
 el('amount').textContent=s.cargo+' / '+s.capacity
 let target=s.target,d=dist(s,target),pos=vec(target.x,height(target.x,target.z)+Math.max(4,d*.044),target.z).project(cam)
 const margin=Math.max(7,4600/innerWidth)
 let left=pos.z>1?pos.x<0?100-margin:margin:clamp(50+pos.x*50,Math.max(7,4600/innerWidth),Math.min(93,100-4600/innerWidth)),top=pos.z>1?45:clamp(50-pos.y*50,24,62)
 el('marker').style.cssText='left:'+left+'%;top:'+top+'%;opacity:'+(d<7?0:1)
 el('distance').textContent=(pos.z>1||left<=margin||left>=100-margin?(left>50?'› ':'‹ '):'')+Math.round(d)+' m'
 el('status').textContent=s.life?s.notice:s.scan?'SCANNING  /  '+Math.ceil(s.scan)+' s':s.battery<20||s.oxygen<20?'RESERVES LOW':s.slip>.79?'WHEEL SLIP':''
 let near=s.near
 const action=s.flip?'Right rover':!near||(near===base&&!s.cargo&&s.speed>2.7)?'':s.speed>2.7?'Brake to interact':near===base?s.cargo?'Deliver samples':s.active?'Dock at Selene Base':'':near.type==='salvage'?'Recover relay':'Collect '+near.name.toLowerCase()
 el('hint').innerHTML=action?(action.startsWith('Brake')?'':'<kbd>E</kbd> ')+action:''
}
const modal=el('modal')
export function panel(s,opt,change){
 if(!s.screen){modal.close();return}
 let title='',body='',actions=[]
 const button=(label,f,cls='')=>{actions.push(f);return '<button class="'+cls+'" data-id="'+(actions.length-1)+'">'+label+'</button>'}
 const back=()=>change('')
 const row=(name,widget)=>'<div class="row"><span>'+name+'</span>'+widget+'</div>'
 switch(s.screen){
 case 'pause':
 title='Survey paused'
 body='<p>Return samples from all five expeditions, including the rare mineral in the distant crater. Dock at the starting point to refill and repair.</p>'+
 row('Drive · Brake','WASD · Space')+row('Collect · Salvage · Dock · Right rover','E')+row('Scan for cyan salvage signals','F')+row('Camera · Look around','C · Drag')+row('Simulation settings','T')+button('Resume',back,'primary')+button('Restart survey',()=>change('confirm'));break
 case 'settings':
 title='Simulation settings'
 body=[['gravity','Gravity',1,4,.01],['traction','Tire grip',.5,1.8,.05],['sensitivity','Camera response',2,14,.5],['assist','Steering assist'],['fx','Motion blur & grain'],['mirror','Planar reflections'],['quality','High resolution']].map(([key,name,min,max,step])=>{
 let v=key in s?s[key]:opt[key]
 return row(name,min?'<span><output>'+v+'</output> <input aria-label="'+name+'" data-setting="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></span>':'<input type="checkbox" aria-label="'+name+'" data-setting="'+key+'" '+(v?'checked':'')+'>')
 }).join('')+button('Resume',back,'primary');break
 case 'dock':
 title=s.receipt?'Expedition complete':'Selene Base'
 body='<p>'+(s.receipt?'+'+s.receipt+' CR earned · ':'')+'Rover fully serviced</p><h3 class="accent">'+s.credits+' CR available</h3>'+
 upgrades.map((u,i)=>{
 let lvl=s.levels[i],cost=70+40*lvl
 return row(u+' · '+lvl+' / 3<small>'+['Extend battery life','Reduce landing damage','Improve surface grip','Increase radar and sample range','Collect more samples per stop'][i]+'</small>',button(lvl===3?'MAX':cost+' CR',()=>{s.buy(i);change('dock')}).replace('<button',cost>s.credits||lvl===3?'<button disabled':'<button'))
 }).join('')+button('Launch expedition 0'+(s.done+1),()=>{s.receipt=0;back()},'primary');break
 case 'confirm':title='Restart survey?';body='<p>All samples and upgrades will be lost.</p>'+button('Keep exploring',back,'primary')+button('Restart',()=>change('restart'));break
 case 'won':case 'lost':
 title=s.screen==='won'?'Mission accomplished':s.reason
 body='<p>'+(s.screen==='won'?'Rare armalcolite delivered. All five expeditions are complete.':s.done+' of 5 expeditions completed.')+'</p>'+button('Start new survey',()=>change('restart'),'primary')
 }
 modal.innerHTML='<div class="small accent">SELENE 06 &nbsp; / &nbsp; LUNAR SURVEY</div><h1>'+title+'</h1>'+body
 modal.querySelectorAll('button').forEach(b=>b.onclick=actions[+b.dataset.id])
 modal.querySelectorAll('input').forEach(b=>b.oninput=()=>{
 let k=b.dataset.setting,obj=k in s?s:opt;obj[k]=b.type==='checkbox'?b.checked:+b.value
 if(b.type==='range')b.previousElementSibling.textContent=b.value
 })
 if(!modal.open)modal.showModal()
}

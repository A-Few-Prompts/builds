// An explicit snapshot avoids reloading another visitor's camera or weather on launch.
export async function checkpoint(action,snow,weather){
 const db=await new Promise((resolve,reject)=>{
  const request=indexedDB.open('frostline-valley-v1',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('snow')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 try{
  const saved=await new Promise((resolve,reject)=>{
   const tx=db.transaction('snow',action==='save'?'readwrite':'readonly')
   const store=tx.objectStore('snow')
   const {grid,tiles,refill,heat,needles,canopy,roofs,depth}=snow
   const request=action==='save'?store.put({grid,tiles,refill,heat,needles,canopy,roofs,depth,weather:{...weather}},'valley'):store.get('valley')
   tx.oncomplete=()=>resolve(request.result)
   tx.onabort=()=>reject(tx.error)
  })
  if(action==='save')return 'Snow and weather saved on this device.'
  if(!saved)return 'No saved snowpack on this device.'
  snow.grid.set(saved.grid)
  for(const k of ['tiles','refill','heat','needles','canopy','roofs','depth'])snow[k]=saved[k]
  Object.assign(weather,saved.weather)
  snow.dirty=snow.updated=true
  return 'Snow and weather restored.'
 }finally{db.close()}
}

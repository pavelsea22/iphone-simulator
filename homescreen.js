import {layout,dock,utilities,version,widgets,eleven,flat,fiveC,slots} from './models'

const ios=parseFloat(version.slice(4))
const removable=[1,5,6,7,9,10,13,15,16,17,19,20,26,28,29,31,33,34,35,36,39]
export function canRemove(id){
 return ios>=10&&removable.includes(id)||ios>=11&&id===37||
  ios>=13&&id===40||ios>=16&&[8,32,38].includes(id)||ios>=16.1&&id===30
}
export const firstPage=widgets?16:eleven?20:flat||fiveC?19:slots
export const startIndex=p=>p?firstPage+(p-1)*slots:0

export function loadHome(saved,installed){
 const defaults=layout.includes(21)?utilities:[]
 const stock=[...layout,...dock,...defaults].filter(id=>id!==21)
 const removed=stock.filter(id=>canRemove(id)&&saved?.removed?.includes(id))
 const available=new Set([...stock,...installed].filter(id=>!removed.includes(id)))
 function take(ids){return ids.filter(id=>available.delete(id))}
 // Migrate the original Utilities folder. Claim apps before folder IDs so
 // nested folders and duplicate app placements cannot survive a reload.
 const prior=saved?.folders??{21:{items:saved?.folder??defaults}}
 const folders={}
 if(ios>=4){
  for(const [key,value] of Object.entries(prior)){
   const id=Number(key)
   if((id!==21&&!(Number.isSafeInteger(id)&&id>=100))||!Array.isArray(value?.items))continue
   const items=take(value.items)
   if(items.length)folders[id]={name:value.name,items}
  }
 }
 for(const key of Object.keys(folders))available.add(Number(key))
 const tray=take((saved?.tray??dock).slice(0,4))
 const grid=take(saved?.grid??layout)
 grid.push(...available)
 return {grid,tray,folders,removed}
}

function detach(home,id){
 const list=home.tray.includes(id)?home.tray:home.grid
 const index=list.indexOf(id)
 if(index>=0)list.splice(index,1)
}

export function groupApps(home,id,target){
 const {folders,grid,tray}=home
 let key=target
 if(!folders[key]){
  key=100
  while(folders[key])key++
  const list=tray.includes(target)?tray:grid
  list[list.indexOf(target)]=key
  folders[key]={name:'Folder',items:[target]}
 }
 detach(home,id)
 folders[key].items.push(id)
 return key
}

export function removeFromHome(home,id,key){
 if(key===undefined){detach(home,id);return}
 const items=home.folders[key].items
 items.splice(items.indexOf(id),1)
 if(!items.length){
  detach(home,key)
  delete home.folders[key]
 }
}

export function reposition(home,id,area,index){
 const groups=['grid','tray']
 const source=groups.find(key=>home[key].includes(id))
 const from=home[source],to=home[area],old=from.indexOf(id)
 if(area==='tray'&&to.length===4&&from!==to){
  // A drop on a full dock exchanges the two icons.
  from[old]=to[index];to[index]=id
 }else{
  from.splice(old,1);to.splice(index,0,id)
 }
}

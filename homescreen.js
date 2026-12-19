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
 const folder=layout.includes(21)?[...utilities]:[]
 const stock=[...layout,...dock,...folder]
 const removed=stock.filter(id=>canRemove(id)&&saved?.removed?.includes(id))
 const available=new Set([...stock,...installed].filter(id=>!removed.includes(id)))
 // Consume each available icon once, adding newly introduced apps at the end.
 function take(ids){return ids.filter(id=>available.delete(id))}
 const tray=take((saved?.tray??dock).slice(0,4))
 const contents=take((saved?.folder??folder).filter(id=>folder.includes(id)))
 if(!contents.length)available.delete(21)
 if(folder.length)utilities.splice(0,utilities.length,...contents)
 const grid=take(saved?.grid??layout)
 grid.push(...available)
 return {grid,tray,folder:folder.length?utilities:[],removed}
}

export function reposition(home,id,area,index){
 const groups=['grid','tray','folder']
 const source=groups.find(key=>home[key].includes(id))
 const from=home[source],to=home[area],old=from.indexOf(id)
 if(area==='tray'&&to.length===4&&from!==to){
  // A drop on a full dock exchanges the two icons.
  from[old]=to[index];to[index]=id
 }else{
  from.splice(old,1);to.splice(index,0,id)
 }
}

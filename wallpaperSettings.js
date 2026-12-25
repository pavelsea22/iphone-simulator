import {box,c,txt,pixelScale,surface} from './display'
import {model,iosMajor,screenHeight as H,fullHeight,topInset} from './models'

// Use the shipping OS. In particular the simulated 3GS still runs iPhone OS 3.
const homeAllowed=iosMajor>=4
const screens=homeAllowed?['lock','home']:['lock']
const clamp=(v,max=1)=>Math.min(max,Math.max(0,v))

// Store only the selected images, outside the small localStorage settings quota.
// Update both destinations in a single transaction when choosing Set Both.
function storage(keys,value){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('simulator-wallpapers',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('images')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const db=request.result,write=value!==undefined
   db.onversionchange=()=>db.close()
   const tx=db.transaction('images',write?'readwrite':'readonly')
   const store=tx.objectStore('images'),results={}
   for(const screen of keys){
    const id=model+'/'+screen
    if(write){
     if(value)store.put(value,id)
     else store.delete(id)
    }else{
     const read=store.get(id)
     read.onsuccess=()=>results[screen]=read.result
    }
   }
   tx.oncomplete=()=>resolve(results)
   tx.onabort=()=>reject(tx.error)
   db.close()
  }
 })
}
async function decode(blob){
 const url=URL.createObjectURL(blob)
 try{
  const image=new Image()
  image.src=url
  await image.decode()
  if(!image.width||!image.height)throw Error()
  return image
 }finally{URL.revokeObjectURL(url)}
}
function resize(image){
 const scale=Math.min(1,2560/Math.max(image.width,image.height))
 const out=surface(Math.max(1,Math.round(image.width*scale)),Math.max(1,Math.round(image.height*scale)))
 out.drawImage(image,0,0,out.canvas.width,out.canvas.height)
 return out.canvas
}
function compress(image){
 return new Promise((resolve,reject)=>image.toBlob(b=>b?resolve(b):reject(), 'image/jpeg',.92))
}
export function createWallpapers({bar,btn,row,photos,thumbnail,landscape,standard,artwork,target,refresh,notify,back,clock,homePreview}){
 let mode='settings',draft=null,origin='settings',revision=0,busy=false
 const current={}
 let galleryPage=0
 storage(screens).then(async stored=>{
  for(const screen of screens){
   const item=stored[screen]
   if(!item)continue
   if(item.blob)item.image=await decode(item.blob)
   if(!(screen in current))current[screen]=item
   refresh()
  }
 }).catch(()=>{})
 function reset(){
  revision++;draft=null;mode=origin='settings';busy=false
 }
 function dimensions(item){
  const image=item.key?artwork.get(item.key):item.image
  const w=image?.width||320,h=image?.height||400
  const scale=Math.max(320/(pixelScale*w),fullHeight/h)*item.zoom
  return [w*scale*pixelScale,h*scale]
 }
 function paint(item){
  if(!item)return standard()
  const [w,h]=dimensions(item)
  const x=(320-w)*item.x,y=-topInset+(fullHeight-h)*item.y
  const image=item.key?artwork.get(item.key):item.image
  if(image)c.drawImage(image,x,y,w,h)
  else if(item.key)return standard()
  else{
   c.save();c.translate(x,y);c.scale(w/320,1);landscape(item.scene,0,h);c.restore()
  }
  return true
 }
 function preview(photo,from){
  origin=from
  draft={x:.5,y:.5,zoom:1}
  if(typeof photo==='number')draft.scene=photo
  else if(photo.key)draft.key=photo.key
  else draft.image=photo.image
  mode='crop';refresh()
 }
 function choose(){
  const picker=document.createElement('input'),id=++revision
  picker.type='file';picker.accept='image/*'
  picker.onchange=async()=>{
   const file=picker.files?.[0]
   if(!file||id!==revision)return
   busy=true;refresh()
   try{
    const image=await decode(file)
    if(id===revision)preview({image:resize(image)},'settings')
   }catch{if(id===revision)notify('Unable to open photo. Try JPG or PNG.')}
   finally{if(id===revision){busy=false;refresh()}}
  }
  picker.click()
 }
 async function apply(keys){
  const item=draft,id=revision
  busy=true;refresh()
  let saved=false
  try{
   const stored=item&&{x:item.x,y:item.y,zoom:item.zoom,scene:item.scene,key:item.key}
   if(item?.image)stored.blob=await compress(item.image)
   await storage(keys,stored)
   saved=true
  }catch{} // Private browsing or full storage can still support this session.
  for(const screen of keys)current[screen]=item
  if(id===revision){
   const from=origin
   reset()
   if(from==='photos')back(true)
   notify(saved?(item?'Wallpaper set':'Default restored'):'Wallpaper changed for this session only')
  }
  refresh()
 }
 function cancel(){
  if(origin==='photos')return back(true)
  mode=origin;draft=null
 }
 function zoom(amount){
  if(mode!=='crop'||busy)return false
  draft.zoom=Math.max(1,Math.min(5,draft.zoom*2**amount))
  refresh();return true
 }
 function drag(a,b){
  if(mode!=='crop'||busy||b.x===undefined||b.y===undefined)return
  const [w,h]=dimensions(draft)
  if(w>320.01)draft.x=clamp(draft.x-(b.x-(a.wallX??a.x))/(w-320))
  if(h>fullHeight+.01)draft.y=clamp(draft.y-(b.y-(a.wallY??a.y))/(h-fullHeight))
  a.wallX=b.x;a.wallY=b.y;refresh()
 }
 function sample(screen,x){
  const h=Math.min(195,H*.37)-50,w=320*h/fullHeight
  c.save();c.translate(x-w/2,80);box(0,0,w,h,'#111',10);c.clip()
  c.scale(h/fullHeight,h/fullHeight);c.translate(0,topInset)
  paint(current[screen])
  if(screen==='lock'){
   box(0,20,320,113,'#0004')
   txt(clock(),160,78,57,'white',300)
  }else homePreview()
  c.restore()
  txt(screen==='lock'?'Lock Screen':'Home Screen',x,96+h,14,'#27384e')
 }
 function draw(){
  if(busy){txt('Please wait…',160,H/2,17,'#333');return}
  if(mode==='gallery'){
   bar('Wallpapers','Back',()=>mode='settings')
   const cell=Math.floor((H-127)/3)
   artwork.list.slice(galleryPage*9,galleryPage*9+9).forEach((key,i)=>{
    const x=14+i%3*102,y=71+Math.floor(i/3)*cell,h=cell-25
    const image=artwork.get(key)
    c.save();box(x,y,88,h,'#293747',8);c.clip()
    if(image){
     const scale=Math.max(88/image.width,h/image.height)
     const w=image.width*scale,t=image.height*scale
     c.drawImage(image,x+(88-w)/2,y+(h-t)/2,w,t)
    }
    c.restore()
    const title=key===1?'OS 1–3':key===4?'iOS 4–5':'iOS '+key
    txt(title,x+44,y+h+11,13,key===artwork.primary?'#0064bf':'#27384e')
    target(x,y,88,cell,()=>{if(artwork.get(key))preview({key},'gallery')})
   })
   if(galleryPage)btn(12,H-49,95,37,'Previous',()=>galleryPage--)
   txt((galleryPage+1)+' / '+Math.ceil(artwork.list.length/9),160,H-30,14,'#27384e')
   if(9*(galleryPage+1)<artwork.list.length)btn(213,H-49,95,37,'Next',()=>galleryPage++)
   return
  }
  if(mode==='roll'){
   bar('Camera Roll','Wallpaper',()=>mode='settings')
   photos.filter(p=>!p?.clip).slice(-20).forEach((photo,i)=>{
    const x=4+i%4*79,y=70+Math.floor(i/4)*79
    thumbnail(photo,x,y,74,74,()=>preview(photo,'roll'))
   })
   return
  }
  if(mode==='crop'||mode==='set'){
   c.save();box(0,20,320,H-20,'black');c.clip();paint(draft);c.restore()
   if(mode==='set'){
    box(0,65,320,H-65,'#0005')
    bar('Wallpaper','Cancel',()=>draft?mode='crop':reset())
    const choices=[...screens]
    if(homeAllowed)choices.push('both')
    choices.forEach((key,i)=>{
     const name=key==='both'?'Both':key==='lock'?'Lock Screen':'Home Screen'
     btn(13,H-22-54*(choices.length-i),294,46,(draft?'Set ':'Restore ')+name,()=>apply(key==='both'?screens:[key]))
    })
   }else{
    bar('Move and Scale','Cancel',cancel,'Set',()=>homeAllowed?mode='set':apply(['lock']))
    box(0,H-62,320,62,'#000a')
    btn(11,H-53,46,40,'−',()=>zoom(-.25),undefined,22)
    txt('Drag to position',160,H-40,14)
    txt(Math.round(draft.zoom*100)+'%',160,H-20,13,'#ddd')
    btn(263,H-53,46,40,'+',()=>zoom(.25),undefined,22)
   }
   return
  }
  bar('Wallpaper','Settings',()=>back(false))
  screens.forEach((key,i)=>sample(key,homeAllowed?81+158*i:160))
  const y=Math.min(195,H*.37)+120
  row(y-50,'Built-in Wallpapers','',()=>{galleryPage=0;mode='gallery'},50)
  row(y,'Choose a Photo','From this device',choose,52)
  row(y+52,'Camera Roll','From the simulator',()=>mode='roll',52)
  row(y+104,'Restore Default','',()=>{draft=null;mode='set'},48)
 }
 return {draw,reset,zoom,drag,preview,paint:screen=>paint(current[screen])}
}

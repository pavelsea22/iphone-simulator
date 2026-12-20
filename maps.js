import {liquid,glass,captureGlass} from './glass'
import {pixelScale,proportional,c,box,txt,dot,line,path,grad} from './display'
import {flat,fiveC,recent,screenHeight as H} from './models'

// Normalized Web Mercator coordinates. Wrap longitude at the date line.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const wrap=x=>x-Math.floor(x)
const rad=Math.PI/180
export function project(lon,lat){
 return {x:wrap(lon/360+.5),y:clamp(.5-Math.asinh(Math.tan(clamp(lat,-85.051129,85.051129)*rad))/(2*Math.PI),0,1)}
}
export function coords({x,y}){
 return [360*wrap(x)-180,Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad]
}
const modern=flat||fiveC,blue='#007aff',ink='#152337'
const top=recent?20:66,bottom=H-(recent?63:44),mid=(top+bottom)/2
const seattle={...project(-122.3355,47.6097),name:'Seattle'}
const miles=m=>m<160?Math.round(m*3.28084)+' ft':(m/1609.344).toFixed(m<16093?1:0)+' mi'
const examples=[
 ['Pike Place Market',-122.3425,47.6095],['Space Needle',-122.3493,47.6205],
 ['Seattle Ferry Terminal',-122.3385,47.6021],['T-Mobile Park',-122.3325,47.5914]
].map(([name,lon,lat])=>({name,...project(lon,lat),detail:'Seattle, WA'}))

export function createMaps({target,edit,blur,refresh}){
 let origin=seattle,center=origin,zoom=14.45,pin,route,step=-1
 let results=null,query='',message='',request,lastRoute=-Infinity,lastTap
 let locationSheet=null
 const tiles=new Map()
 const mapEnd=liquid?H:bottom
 const world=()=>256*2**zoom
 const pixel=p=>[160+(wrap(p.x-center.x+.5)-.5)*world()*pixelScale,mid+(p.y-center.y)*world()]
 const point=(x,y)=>({x:wrap(center.x+(x-160)/(world()*pixelScale)),y:clamp(center.y+(y-mid)/world(),0,1)})
 function pan(dx,dy){
  center=point(160-dx,mid-dy)
  refresh()
 }
 function scale(x,y,amount){
  if(locationSheet)return true
  if(y<top||y>=bottom||results)return false
  const anchor=point(x,y)
  zoom=clamp(zoom+amount,2,19)
  const [ax,ay]=pixel(anchor)
  pan(x-ax,y-ay)
  return true
 }
 function tile(z,x,y){
  const key=z+'/'+x+'/'+y
  let t=tiles.get(key)
  if(t&&(!t.failed||Date.now()-t.failed<30000)){
   tiles.delete(key);tiles.set(key,t)
   return t
  }
  const img=new Image()
  t={img};tiles.set(key,t)
  img.crossOrigin='anonymous'
  img.onload=()=>{t.ready=true;refresh()}
  img.onerror=()=>{t.failed=Date.now();refresh()}
  img.src='https://tile.openstreetmap.org/'+key+'.png'
  if(tiles.size>72)tiles.delete(tiles.keys().next().value)
  return t
 }
 function streets(){
  const z=Math.min(19,Math.floor(zoom+.14)),n=2**z,size=world()/n
  const tileWidth=size*pixelScale
  const x0=160-center.x*world()*pixelScale,y0=mid-center.y*world()
  let loaded=0,failed=0
  box(0,top,320,mapEnd-top,'#e8e6df')
  for(let j=Math.max(0,Math.floor((top-y0)/size));j<n&&y0+j*size<mapEnd;j++)
   for(let i=Math.floor(-x0/tileWidth);x0+i*tileWidth<320;i++){
    const t=tile(z,(i%n+n)%n,j),x=x0+i*tileWidth,y=y0+j*size
    if(t.ready){c.drawImage(t.img,x,y,tileWidth+.5,size+.5);loaded++}
    else{
     // Keep the coarser map visible during zoom without fetching extra tiles.
     if(t.failed)failed++
     const col=(i%n+n)%n
     for(let depth=1;depth<=Math.min(3,z);depth++){
      const parent=tiles.get((z-depth)+'/'+(col>>depth)+'/'+(j>>depth))
      if(!parent?.ready)continue
      const factor=2**depth,part=256/factor
      c.drawImage(parent.img,(col%factor)*part,(j%factor)*part,part,part,x,y,tileWidth+.5,size+.5)
      loaded++;break
     }
    }
   }
  if(!loaded)txt(failed?'Map unavailable':'Loading map…',160,mid-60,15,'#5d6978')
  return loaded
 }
 function cancel(){
  locationSheet=null
  request?.abort();request=null;message='';results=null;blur()
 }
 function clear(){
  cancel();pin=route=null;step=-1
 }
 function choose(place,move=true){
  clear();pin=place;query=place.name
  if(move){zoom=place.zoom||15.5;center=place;pan(0,-36)}
 }
 function drop(x,y){
  if(results||y<top||y>=bottom)return false
  const p=point(x,y)
  choose({...p,name:'Dropped Pin',detail:coords(p).reverse().map(v=>v.toFixed(5)).join(', ')},false)
  if(y>bottom-155)pan(0,bottom-155-y)
  return true
 }
 function tap(x,y){
  const time=Date.now()
  if(lastTap&&time-lastTap.time<330&&Math.hypot(lastTap.x-x,lastTap.y-y)<24){
   scale(x,y,1);lastTap=null
  }else{
   lastTap={x,y,time}
   if(pin&&!route)clear()
  }
 }
 function search(){
  clear();query='';results=examples;edit()
 }
 async function load(url,status,onData,error){
  request?.abort()
  const token=request=new AbortController()
  const timer=setTimeout(()=>token.abort(),12000)
  message=status;refresh()
  try{
   const r=await fetch(url,{signal:token.signal})
   if(!r.ok)throw Error()
   const data=await r.json()
   if(request!==token)return
   message='';onData(data)
  }catch{if(request===token)message=error}
  finally{clearTimeout(timer);if(request===token){request=null;refresh()}}
 }
 function submit(value){
  query=value.trim()
  if(!query)return
  blur();results=[]
  const [lon,lat]=coords(center)
  const params=new URLSearchParams({q:query,lat:lat.toFixed(2),lon:lon.toFixed(2),limit:6,lang:'en'})
  return load('https://photon.komoot.io/api/?'+params,'Searching…',data=>{
   results=data.features.flatMap(({properties:p,geometry:g})=>{
    if(g.type!=='Point'||!g.coordinates.every(Number.isFinite))return []
    const name=p.name||[p.housenumber,p.street].filter(Boolean).join(' ')||p.city||query
    const detail=[...new Set([p.street,p.city,p.state,p.country])].filter(v=>v&&v!==name).join(', ')
    const zoom=({country:5,state:7,city:12,district:14,street:16,house:17})[p.type]
    return [{...project(...g.coordinates),name,detail,zoom}]
   })
   if(!results.length)message='No places found'
  },'Search unavailable. Try again.')
 }
 function directions(){
  if(!pin||request)return
  if(Date.now()-lastRoute<1000){message='Try again in a moment';return}
  lastRoute=Date.now()
  const ends=[origin,pin].map(p=>coords(p).map(v=>v.toFixed(6)).join(',')).join(';')
  return load('https://router.project-osrm.org/route/v1/driving/'+ends+'?overview=false&geometries=geojson&steps=true','Finding route…',data=>{
   const r=data.routes?.[0]
   if(!r){message='No driving route found';return}
   const steps=r.legs[0].steps
   const points=steps.flatMap(s=>s.geometry.coordinates.map(([lon,lat])=>project(lon,lat)))
   let left=0,right=0,up=0,down=0
   for(const p of points){
    const dx=wrap(p.x-origin.x+.5)-.5,dy=p.y-origin.y
    left=Math.min(left,dx);right=Math.max(right,dx)
    up=Math.min(up,dy);down=Math.max(down,dy)
   }
   zoom=clamp(Math.log2(Math.min(210/(pixelScale*(right-left)),(bottom-top-180)/(down-up))/256),2,17)
   center={x:wrap(origin.x+(left+right)/2),y:origin.y+(up+down)/2}
   pan(-12,-50)
   route={points,center,zoom,steps,summary:miles(r.distance)+'  ·  '+Math.max(1,Math.round(r.duration/60))+' min'}
  },'Directions unavailable. Try again.')
 }
 function showStep(i){
  step=i
  if(i<0){center=route.center;zoom=route.zoom;return}
  center=project(...route.steps[i].maneuver.location);zoom=16.5;pan(0,-40)
 }
 function scaleBar(){
  const meters=40075016.69*Math.cos(coords(center)[1]*rad)/(world()*pixelScale)
  const distance=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000,2000].filter(d=>d*1609.344<meters*92).pop()
  const length=distance?distance*1609.344/meters:10/meters
  const label=distance?distance+' mi':'33 ft'
  box(10,top+12,length+16,28,'#ffffffdf',6)
  txt(label,18+length/2,top+22,11,ink,600)
  line('M18 '+(top+30)+'v4h'+length+'v-4',ink,1.5)
 }
 function markers(){
  if(route){
   c.beginPath();c.lineJoin=c.lineCap='round'
   for(const p of route.points)c.lineTo(...pixel(p))
   for(const [width,color] of [[9,'#fff'],[7,'#194dac'],[4,'#379aff']]){
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
  }
  if(step>=0){
   const [sx,sy]=pixel(project(...route.steps[step].maneuver.location))
   dot(sx,sy,10,'white');dot(sx,sy,8,'#1655cb')
   c.save();c.translate(sx,sy);c.rotate(route.steps[step].maneuver.bearing_after*rad)
   path('M0 -6L5 5L0 3L-5 5Z','white');c.restore()
  }
  const [x,y]=pixel(origin)
  const radius=origin.accuracy?origin.accuracy*world()/(40075016.69*Math.cos(coords(origin)[1]*rad)):18
  dot(x,y,clamp(radius,9,1500),'#1683ff38');dot(x,y,8,'white');dot(x,y,6,blue)
  if(!pin)return
  const [px,py]=pixel(pin)
  c.save();c.translate(px,py)
  if(modern){
   path('M0 0C-3 -5 -12 -12 -12 -20A12 12 0 1 1 12 -20C12 -12 3 -5 0 0','#f53732')
   dot(0,-20,4,'white')
  }else{
   line('M0 0L0 -22','#505055',3);line('M-1 0V-22','#eee')
   dot(0,-22,9,'#770909');dot(0,-23,8,grad(-31,16,'#ff685e','#bd0000'));dot(-3,-26,2,'white')
  }
  c.restore()
 }
 function control(x,y,w,label,fn,primary=false){
  if(liquid)glass(x,y,w,32,16,primary?blue:'#e7f1ff')
  else box(x,y,w,32,primary?blue:modern?'#e7f1ff':grad(y,32,'#fff','#c4d0df'),8)
  txt(label,x+w/2,y+16,13,primary?'white':modern?'#006be3':'#213454',600,'center',w-6)
  target(x,y,w,32,fn)
 }
 function card(){
  const y=bottom-109
  if(liquid)glass(7,y,306,105,24,'#ffffffe6',true)
  else{box(7,y+2,306,105,'#0002',15);box(7,y,306,105,'#fffffff7',15)}
  target(7,y,306,105,()=>{})
  txt(pin.name,20,y+20,17,ink,600,'left',252)
  txt('×',291,y+18,22,'#657082');target(272,y,40,36,clear)
  if(route){
   const s=route.steps[step]
   if(s){
    const {type,modifier}=s.maneuver
    const action=type==='arrive'?'Arrive at destination':type==='depart'?'Start':type==='roundabout'?'Enter roundabout':
     modifier==='uturn'?'Make a U-turn':modifier==='straight'?'Continue':type==='merge'?'Merge '+(modifier||''):'Turn '+(modifier||type)
    txt(action+(s.name?' on '+s.name:''),20,y+44,14,ink,600,'left',206)
    txt(miles(s.distance),298,y+44,13,blue,600,'right')
   }else txt(route.summary+'   from '+origin.name,20,y+45,13,ink,500,'left',280)
   if(s){
    control(18,y+64,90,'Overview',()=>showStep(-1))
    if(step)control(117,y+64,84,'Previous',()=>showStep(step-1))
    if(step+1<route.steps.length)control(210,y+64,90,'Next',()=>showStep(step+1),true)
   }else{
    control(18,y+64,135,'End Route',clear)
    control(163,y+64,136,'Steps',()=>showStep(0),true)
   }
  }else{
   txt(message||pin.detail||'From '+origin.name,20,y+45,13,'#536273',400,'left',278)
   control(18,y+64,129,'Set as Start',()=>{origin=pin;center=pin;clear()})
   control(157,y+64,142,'Directions',directions,true)
  }
 }
 function locate(){
  // Discard late callbacks after Cancel, locking, or leaving Maps.
  const sheet=locationSheet={pending:true}
  function fail(error){
   if(sheet!==locationSheet)return
   sheet.pending=false
   sheet.error=error?.code===1?'Location denied. Check browser settings.':
    error?.code===3?'Location timed out. Try again.':'Location unavailable. Try a dropped pin.'
   refresh()
  }
  try{
   navigator.geolocation.getCurrentPosition(({coords:p})=>{
    if(sheet!==locationSheet)return
    if(!Number.isFinite(p.latitude)||!Number.isFinite(p.longitude)){fail();return}
    clear()
    origin=center={...project(p.longitude,p.latitude),name:'My Location',accuracy:p.accuracy}
    zoom=clamp(Math.log2(90*40075016.69*Math.cos(coords(origin)[1]*rad)/(256*(p.accuracy||20))),3,16)
    refresh()
   },fail,{enableHighAccuracy:true,maximumAge:30000,timeout:12000})
  }catch{fail()}
 }
 function locationMenu(){
  const y=mid-94
  box(0,20,320,H-20,'#0004')
  target(0,20,320,H-20,()=>locationSheet=null)
  box(12,y,296,188,'#fafafc',16)
  target(12,y,296,188,()=>{})
  txt('Location',160,y+22,17,ink)
  txt('×',286,y+21,22,'#687585')
  target(266,y,42,40,()=>locationSheet=null)
  txt('Use this device’s position once as the start.',160,y+46,13,ink,400)
  txt('Map and search services receive the area.',160,y+64,12,ink,400)
  txt('Directions shares route endpoints with OSRM.',160,y+81,12,ink,400)
  if(locationSheet.pending){
   txt('Finding location…',160,y+113,14,blue)
   control(24,y+144,272,'Cancel',()=>locationSheet=null)
   return
  }
  if(locationSheet.error)txt(locationSheet.error,160,y+102,12,'#af301c')
  else txt('Start: '+origin.name,160,y+102,12,'#536273',500,'center',265)
  control(24,y+131,106,'Recenter',()=>{clear();center=origin;zoom=15})
  control(138,y+131,158,'Use My Location',locate,true)
 }
 function draw(input,focus){
  const searching=!!results,y=searching||!recent?20:H-63
  if(!searching){
   c.save();c.beginPath();c.rect(0,top,320,mapEnd-top);c.clip()
   const ready=streets()
   if(ready){markers();scaleBar()}
   c.restore()
   captureGlass()
   for(const [label,fn,i] of [['+',()=>scale(160,mid,1),0],['−',()=>scale(160,mid,-1),1],['',()=>locationSheet={},2]]){
    const cy=top+12+i*40
    if(liquid)proportional(291.5,()=>glass(272,cy,39,38,19,'#ffffffd9',true))
    else{box(272,cy+2,39,38,'#0002',10);box(272,cy,39,38,'#fffffff2',10)}
    txt(label,292,cy+19,25,blue,400)
    if(i===2)proportional(292,()=>path('M282 '+(cy+18)+'l20 -9 -9 21 -2 -10Z',blue))
    target(272,cy,39,38,fn)
   }
   const ay=bottom-(pin?128:17)
   box(165,ay,155,17,'#ffffffde')
   txt('© OpenStreetMap contributors',242,ay+9,10,'#19436b',500)
   target(165,ay,155,17,()=>globalThis.open('https://www.openstreetmap.org/copyright','_blank','noopener'))
   if(pin)card()
  }else{
   box(0,20,320,H-20,'#f5f5f9')
   txt(message||(!query?'Explore Seattle':'Search results'),16,88,15,'#47556a',600,'left')
   results.forEach((p,j)=>{
    const ry=106+j*(focus?39:54),h=focus?39:54
    box(0,ry,320,h-1,'white')
    txt(p.name,16,ry+(focus?19:17),15,ink,600,'left',285)
    if(!focus)txt(p.detail,16,ry+37,12,'#637281',400,'left',285)
    target(0,ry,320,h,()=>choose(p))
   })
  }
  if(!liquid)box(0,y,320,recent&&!searching?63:46,modern?'#fafafa':grad(y,46,'#d2deeb','#8197b3','#607591'))
  const sy=y+(recent&&!searching?13:6),w=searching?238:300
  if(liquid)glass(10,sy-3,w,40,20,'#ffffffe0',!searching)
  else box(10,sy,w,34,modern?'#e7e8ed':'white',modern?10:17)
  dot(27,sy+15,6,'#78808c');dot(27,sy+15,4,modern?'#e7e8ed':'white')
  line('M31 '+(sy+19)+'l5 5','#78808c',2)
  txt(searching?(input+(focus?'|':'' )||'Search Maps'):pin?.name||'Search Maps',43,sy+17,15,searching&&input?ink:'#606873',400,'left',w-40)
  target(8,sy,w,35,()=>searching?edit(input):search())
  if(searching){
   txt('Cancel',283,sy+17,14,modern?blue:'white');target(250,sy,70,35,clear)
  }else if(!recent){
   box(0,bottom,320,44,modern?'#fafafa':grad(bottom,44,'#647181','#222c39','#101c2a'))
   txt('From '+origin.name,13,bottom+22,13,modern?ink:'white',500,'left',174)
   control(195,bottom+6,114,'Drop Pin',()=>drop(160,mid))
  }
  if(locationSheet)locationMenu()
 }
 return {draw,scale,drop,tap,pan,submit,cancel,canPan:y=>!locationSheet&&!results&&y>=top&&y<bottom-(pin?109:0)}
}

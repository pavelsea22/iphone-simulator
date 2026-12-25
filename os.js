import {createWallpapers} from './wallpaperSettings'
import {createUnlock} from './unlock'
import {createCamera} from './camera'
import {createCalculator} from './calculator'
import {createStocks} from './stocks'
import {quotes,refreshMarket,stamp} from './market'
import {createMail} from './mail'
import {symbol} from './symbols'
import {liquid,glass,rim,captureGlass,shadeGlass,glassTime,lightChanged} from './glass'
import {groupApps,removeFromHome,loadHome,canRemove,reposition,startIndex,firstPage} from './homescreen'
import {createSketch} from './sketch'
import {createMaps} from './maps'
const {walls,sounds}=globalThis.iphoneMedia??{walls:{},sounds:{}}
import {wallpaper,status8} from './ios8'
import {parseReminder} from './ios5'
import {weather,cities} from './weather'
import {deviceWallpaper} from './modern'
import {cellular,iosMajor,duo,panel,gen,pro,single,capture,island,widgets,model,version,capacity,serial,year,four,ios5,five,recent,seven,notch,eleven,topInset,fullHeight,flat as hardwareFlat,fiveC,ios6,screenHeight,slots} from './models'
import {proportional,pixelScale,setPaneSize,radius,c,box,txt,line,path,dot,grad,icon,iconsReady,apps,surface,fontFamily} from './display'
import {reply,names as originalNames} from './replies'
const flat=hardwareFlat||fiveC
// Original 320x480 SpringBoard coordinates, shared by drawing and drag targets.
const early=year<=2009,retinaClassic=year===2010||year===2011
const gridX=year<=2011?(year<=2008?18:17):flat?22:11,gridY=year===2007?39:year<=2011?33:notch?36:flat?26:30
const pitchX=year<=2011?76:flat?75:80,pitchY=year===2007?90:year<=2011?88:notch?82:flat?75:84
const centerX=gridX+(flat?25:28),centerY=gridY+(flat?25:28)
const sketchEnabled=version.startsWith('iOS ')&&parseInt(version.slice(4))>=9
const extra=screenHeight-480, bodyHeight=screenHeight-20
const storageKey=panel?'iphone:'+model:'iphone'+String(year).slice(-2)
const catalog=[22,23,24,25]
let data={}
try{data=JSON.parse(localStorage[storageKey]||'{}')}catch{}
let installed=year===2007?[]:(data.installed||[]).filter(id=>catalog.includes(id))
const board=loadHome(data.board,installed)
const {grid,tray,removed,folders}=board
const availableApps=()=>[...grid,...tray].flatMap(id=>folders[id]?.items??[id])
const defaults=[...originalNames,'Sofia','Leo','Nina'].map((name,i)=>({name,phone:'(206) 555-010'+i,email:name.toLowerCase()+'@example.com'}))
const contacts=[...defaults,...(data.customContacts||[])]
const names=contacts.map(person=>person.name)
const greetings=['Hey! How’s the new iPhone?','Want to take photos this weekend?','Pizza tonight?',
 'Want to play a song together?','I saw an orca from the ferry!','Want to bake cookies?']
const threads=names.map((_,i)=>data.threads?.[i]??(greetings[i]?[{body:greetings[i]}]:[]))
const unread=names.map((_,i)=>data.unread?.[i]??0)
let notes=data.notes||[],pending=data.pending||[]
let reminders=data.reminders||[],dismissed=data.dismissed||[],best=data.best||0,rounds=data.rounds||0
const quiet={manual:false,scheduled:false,from:1320,to:420,...data.quiet}
function inSchedule(t){
 const d=new Date(t),m=d.getHours()*60+d.getMinutes()
 return quiet.from<quiet.to?m>=quiet.from&&m<quiet.to:m>=quiet.from||m<quiet.to
}
export function dnd(t=Date.now()){
 if(!ios6)return false
 if(!quiet.scheduled||quiet.until>t)return quiet.manual
 return inSchedule(t)
}
function toggleQuiet(){
 const t=Date.now()
 quiet.manual=!dnd(t)
 if(quiet.scheduled){
  const next=[quiet.from,quiet.to].map(m=>{
   const d=new Date(t);d.setHours(Math.floor(m/60),m%60,0,0)
   if(d<=t)d.setDate(d.getDate()+1)
   return +d
  })
  quiet.until=Math.min(...next)
 }
 save()
}
function save(){try{localStorage[storageKey]=JSON.stringify({watchlist:stocks.list,mail:mail.messages,mailContactCount:contacts.length,customContacts:contacts.slice(defaults.length),city,alarm,ringtone,quiet,threads,unread,notes,pending,installed,board,reminders,dismissed,best,rounds,lastScore:deadline?data.lastScore:score})}catch{}}
let app=-1,page=0,chat=-1,locked=false,sleep=false,shutdown=false,powerOff=false,silent=false,vol=10,muted=false,ac,refresh=true,targets=[],input='',focus=false,offset=0,limit=0,slider=0,banner='',expiry=0,alert=-1,animation=-Infinity,origin=[160,screenHeight/2],now=new Date(),last=0
iconsReady.then(()=>{refresh=true})
let month=new Date(),selected=month.getDate(),photo=-1,photos=[0,1,2,3,4,5],playing=false,track=0,beat=0,stopwatch=0,started=0,call=0,brightness=1,wifi=cellular==='E'||cellular==='3G',city=cities[data.city]?data.city:0
function systemArtwork(version,walls,refresh){
 const classic={1:'earth',4:'drops',6:'ripples',8:'stars'}
 const primary=version===5?4:version||1
 const list=[primary,...[1,4,6,7,8,9,10,11,12,13,14,15,16,17,18,26,27].filter(v=>v!==primary)]
 const cache=new Map()
 function get(key){
  if(typeof Image==='undefined'||!list.includes(key))return null
  let image=cache.get(key)
  if(!image){
   image=new Image()
   cache.set(key,image)
   image.onload=refresh
   const data=walls[classic[key]]
   image.src=data?'data:image/webp;base64,'+data:
    globalThis.systemWallpaperData?.[key]||'wallpapers/ios'+key+([13,17].includes(key)?'.png':'.jpg')
  }
  return image.naturalWidth?image:null
 }
 return {primary,list,get}
}
const artwork=systemArtwork(iosMajor,walls,()=>refresh=true)
const fallbackWall=panel?deviceWallpaper():null
artwork.get(artwork.primary)
function paintWall(screen='home'){
 return wallpapers.paint(screen)
}
function standardWall(){
 const background=artwork.get(artwork.primary)||fallbackWall
 if(!background)return false
 const scale=Math.max(320/(pixelScale*background.width),fullHeight/background.height)
 const w=background.width*scale*pixelScale,h=background.height*scale
 c.drawImage(background,(320-w)/2,(fullHeight-h)/2-topInset,w,h)
 if(recent)box(0,-topInset,320,fullHeight,grad(-topInset,fullHeight,'#0004','#0002','#0004'))
 return true
}
const toneNames=[...(flat?['Opening','Radar']:[]),'Alarm','Marimba','Sonar','Xylophone']
let ringtone=data.ringtone||(flat?'Opening':'Marimba')
const alarm={minutes:420,sound:flat?'Radar':'Alarm',due:0,...data.alarm}
let ringing=null
const samples={}
let preview
function stopPreview(){preview?.stop();preview=null}
export function unlockAudio(){
 try{
  if(!ac){
   ac=new AudioContext()
   for(const [id,encoded] of Object.entries(sounds)){
    const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))
    ac.decodeAudioData(bytes.buffer).then(buffer=>{
     samples[id]=buffer
     if(ringing?.id===id)playRing()
    }).catch(()=>{})
   }
  }
  if(ac.state==='suspended')ac.resume()
 }catch{}
}
function sound(id,fallback,isAlarm=false){
 if(!ac||muted||(!isAlarm&&silent)||!vol)return
 if(!samples[id])return fallback()
 const source=ac.createBufferSource(),gain=ac.createGain()
 source.buffer=samples[id];gain.gain.value=vol/16
 source.connect(gain).connect(ac.destination);source.start();return source
}
export function toggleAudio(){stopPreview();muted=!muted;unlockAudio();if(ringing)playRing();else tone(750);return muted}
function tone(f,len=.07,delay=0,type='sine',media=false){
 if(!ac||muted||(!media&&silent)||!vol)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.013*vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)
}
let volumeUntil=0
function notify(s,i=-1){volumeUntil=0;banner=s;alert=i;expiry=Date.now()+(i<0?1200:3800);refresh=true}
function openAlert(){
 if(alert>=0&&!locked){open(0);conversation(alert)}
 else if(alert===-2&&!locked)open(26)
 banner=''
}
function receive(p){
 const deliverAlert=!powerOff&&!(locked&&dnd())
 let i=p.i,t=threads[i],body=reply(i,p.body,t,names[i])
 t.push({body,time:Date.now()});pending=pending.filter(q=>q!==p)
 if(app!==0||chat!==i||sleep||locked||center){unread[i]++;if(deliverAlert){if(ios6)sleep=false;notify(names[i]+': '+body,i)}}
 else offset=velocity=0
 if(deliverAlert)sound(app===0&&chat===i&&!locked?'vReceivedMessage':flat?'note':'TriTone',()=>[659,880,1109].forEach((n,k)=>tone(n,.42,k*.115)))
 refresh=true;save()
}
function send(){
 let body=input.trim()
 if(!body)return
 caps=true;numeric=false
 threads[chat].push({mine:true,body,time:Date.now()});input='';offset=velocity=0
 sound(flat?'SentMessage':'vSentMessage',()=>{tone(550);tone(950,.14,.05)})
 let prior=pending.find(p=>p.i===chat)
 if(prior){body=prior.body+' '+body;pending=pending.filter(q=>q!==prior)}
 let p={i:chat,body,due:Date.now()+900+Math.min(body.length*22,1300)+Math.random()*1200}
 pending.push(p);save()
}
// Never focus an editable DOM element. Even inputmode=none can bring up
// the iPad keyboard when Safari restores focus after a canvas tap.
function blur(){focus=false;refresh=true}
function edit(v=''){
 input=v;caps=!input&&!(app===13&&mail.addressing);numeric=false;focus=true;refresh=true
}
function changeText(v){
 if(app===13){input=mail.change(v);refresh=true;return}
 if(contactDraft){
  input=v.replace(/[\r\n]/g,'').slice(0,field===3?100:40)
  contactDraft[field]=input;refresh=true;return
 }
 input=app===21?Array.from(v.replace(/[\r\n]/g,' ')).slice(0,24).join(''):v.slice(0,500)
 if(app===10){
  if(typeof notes[page-1]==='string')notes[page-1]=input
  else notes[page-1].text=input
  save()
 }
 sound(flat?'Tock':'vTock',()=>tone(1000,.023));refresh=true
}
function erase(){changeText(Array.from(input).slice(0,-1).join(''));caps=!input}
const maps=createMaps({target,edit,blur,refresh:()=>refresh=true})
function mapsActive(){
 return app===6&&!locked&&!shutdown&&!controls&&!center&&!ringing&&!sleep
}
export function mapZoom(point,amount){
 if(point.id==='screen'&&app===11&&page===6&&!locked&&!sleep&&!shutdown&&!controls&&!center&&!ringing)return wallpapers.zoom(amount)
 return point.id==='screen'&&mapsActive()&&maps.scale(point.x,point.y,amount)
}
function submit(){
 if(app===5){blur();return}
 if(app===13){input=mail.enter();return}
 if(contactDraft){
  if(field===fields.length-1)finishContact()
  else selectField(field+1)
  return
 }
 if(app===42){blur();return}
 if(app===21){
  folders[page].name=input.trim()||folderName(page)
  blur();save();return
 }
 if(app===6){maps.submit(input);return}
 if(app===siriId)askSiri()
 else if(app===26&&page)saveReminder()
 else if(app===0)send()
 else if(app===14){page=1;blur()}
 else if(app===10)changeText(input+'\n')
}
export function typing(e){
 if(app===9&&!focus&&!ringing&&!sleep&&!locked&&!shutdown&&!controls&&!center&&calc.key(e)){
  e.preventDefault();refresh=true;return true
 }
 if(!focus||ringing||sleep||locked||shutdown)return false
 if(e.key==='Escape')blur()
 else if(e.key==='Enter')submit()
 else if(e.key==='Backspace')erase()
 else if(Array.from(e.key).length===1&&!e.isComposing){changeText(input+e.key);caps=false}
 else return true
 e.preventDefault();refresh=true;return true
}
document.addEventListener('paste',e=>{
 if(!focus||ringing||sleep||locked||shutdown||!e.clipboardData)return
 e.preventDefault();changeText(input+e.clipboardData.getData('text/plain'))
})
const reduceMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
let snapshot,pageShift=0,settleFrom=0,settleTime=-Infinity,velocity=0,scrollTime=0
function settlePage(next){
 settleFrom=pageShift+(next-springPage)*320
 springPage=next
 settleTime=performance.now()
 pageShift=reduceMotion?0:settleFrom
}
function open(i,p=0){
 if(folders[i]){p=i;i=21;folderPage=0}
 if(removed.includes(i)){notify('Restore '+apps[i]+' in the App Store');return}
 if(app===11)wallpapers.reset()
 if(app===10){drawing=false;sketch=null}
 if(i===13)mail.reset()
 if(app===6)maps.cancel()
 stopPreview()
 const transition=!reduceMotion&&!locked&&!center&&!controls&&((app<0)!==(i<0))
 animation=transition?performance.now():-Infinity
 if(transition){
  snapshot??=surface(c.canvas.width,c.canvas.height)
  snapshot.drawImage(c.canvas,0,0)
 }
 pageShift=velocity=limit=0;settleTime=-Infinity
 controls=false
 center=false
 if(app===siriId)stopVoice()
 if(app===27&&deadline){deadline=0;score=data.lastScore||0}
 if(i===26)reminderPage=0
 if(app===3||app===2)camera.stop()
 if(i===3){camera.reset();torchOn=false}
 if(i===5)stocks.reset()
 if(i===siriId){question='';siriAnswer='What can I help you with?';tone(740,.16);tone(988,.2,.12)}

 stopEditing()
 if(app===20){memoStart=playStart=0}
 contactDraft=null;listOffset=listLimit=0
 blur();app=i;page=p;chat=-1;photo=-1;input='';offset=0;call=0;refresh=true
}
const unlock=createUnlock({
 complete(){locked=false;if(!flat)sound('vUnlock',()=>tone(820,.12))},
 camera(){locked=false;open(3)}
})
export function hardware(id,long=false){
 refresh=true
 if(ringing&&['home','power'].includes(id)){endRing(ringing.alarm&&id==='power');return}
 if(controls&&id==='home'){controls=false;return}
 if(id==='power'&&(app===3||app===2))camera.stop()
 if(app===3&&ios5&&(id==='up'||id==='down')&&!locked&&!sleep&&!shutdown&&!controls&&!center){camera.capture();return}
 if(id==='power'&&app===6)maps.cancel()
 if(id==='power'){stopPreview();controls=false;animation=-Infinity;pageShift=velocity=0;settleTime=-Infinity}
 if(powerOff){if(id==='power'){powerOff=sleep=false;locked=true;tone(600)}return}
 if(id==='capture'&&capture){
  if(shutdown||ringing||locked||sleep)return
  center=controls=false
  if(app===3)camera.capture()
  else open(3)
  return
 }
 if(recent&&!notch&&locked&&id==='home'&&!sleep&&!shutdown){locked=false;return}
 if(ios5&&id==='home'&&long&&!locked&&!sleep&&!shutdown){open(siriId);edit();return}
 if(center&&id==='home'){center=false;return}
 if(id==='power'){center=false;stopVoice()}
 if(id==='home'&&editing){stopEditing();return}
 if(id==='power'){stopEditing();blur()}
 if(id==='power'||id==='home')unlock.reset()
 if(id==='power'&&long){shutdown=true;sleep=false;slider=0;return}
 if(id==='power'||id==='home'){
 blur();banner='';slider=0
 if(shutdown){shutdown=false;return}
 if(sleep){sleep=false;return}
 if(id==='home'){if(!locked){if(app<0){stopEditing();settlePage(0)}else open(-1)};return}
 sleep=locked=true;sound(flat?'lock':'vLock',()=>tone(210,.12,0,'triangle'));return
 }
 if(id==='mute'){stopPreview();silent=!silent;volumeUntil=Date.now()+1250}
 else {vol=Math.max(0,Math.min(16,vol+(id==='up'?1:-1)));volumeUntil=Date.now()+1250}
 if(ringing)playRing();else tone(750)
}
function target(x,y,w,h,fn,tileId){targets.push({x,y,w,h,fn,tileId})}
function pointTarget(x,y,w,h,fn){
 targets.push({x,y,w,h,fn,point:true})
}
function at(x,y){return targets.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
export function hold(x,y){
 if(mapsActive()&&!at(x,y))return maps.drop(x,y)
 if(ringing||controls||center||focus||(app>=0&&app!==21)||locked||shutdown||sleep||deleting!==null||at(x,y)?.tileId===undefined)return false
 editing=refresh=true
 return true
}
export function action(x,y){
 if(sleep){if(notch&&!powerOff){sleep=false;refresh=true}return}
 const b=at(x,y)
 if(b){if(b.point)b.fn(x,y);else b.fn();refresh=true;return}
 if(editing){stopEditing();refresh=true;return}
 if(mapsActive()&&maps.canPan(y))maps.tap(x,y)
 if(focus)blur()
}
export function swipe(start,end,done){
 if(ringing||sleep||deleting!==null)return
 if(editing&&moveIcon(start,end,done))return
 if(!locked&&!shutdown&&app===21&&!focus&&done&&Math.abs(end.x-start.x)>45){
  folderPage=Math.max(0,Math.min(Math.ceil(folders[page].items.length/folderSize)-1,folderPage+Math.sign(start.x-end.x)))
  refresh=true;return
 }
 if(notch&&!shutdown){
  if(end.y!==undefined)start.edgeY=end.y
  const dy=(start.edgeY??start.y)-start.y
  if(locked||controls||start.y>=screenHeight-10){
   if(done&&dy< -32){
    if(locked){locked=false;refresh=true}
    else hardware('home')
   }
   return
  }
  if(start.x>=221&&start.y<=26&&!center&&!editing){
   if(done&&dy>32){controls=true;blur();stopVoice();refresh=true}
   return
  }
 }
 if(flat&&!notch&&!locked&&!shutdown&&!center&&!editing&&(controls||start.y>=550)){
  if(done&&end.y!==undefined){
   if(end.y-start.y>32)controls=false
   if(start.y-end.y>32){controls=true;blur();stopVoice()}
   refresh=true
  }
  return
 }
 if(ios5&&!locked&&!shutdown&&!editing&&(center||start.y<=26)){
  if(end.y!==undefined){start.lastY=end.y;refresh=true}
  if(done){
   const dy=(start.lastY??start.y)-start.y
   if(center&&dy< -40)center=false
   else if(!center&&dy>40){center=true;centerPage=0;banner='';blur();stopVoice()}
   refresh=true
  }
  return
 }
 if(mapsActive()&&maps.canPan(start.y)){
  if(end.x!==undefined&&end.y!==undefined){
   maps.pan(end.x-(start.mapX??start.x),end.y-(start.mapY??start.y))
   start.mapX=end.x;start.mapY=end.y
  }
  return
 }
 if(recent&&locked&&!shutdown)return
 if(locked&&!shutdown){unlock.drag(start,end,done);refresh=true;return}
 if(shutdown&&start.y>10&&start.x<95){
  slider=Math.max(0,Math.min(212,(end.x??start.prevX??start.x)-start.x))
  if(end.x!==undefined)start.prevX=end.x
  if(done){if(slider>165){powerOff=sleep=true;shutdown=playing=torchOn=false}slider=0}
  refresh=true
 }else if(!locked&&!shutdown){
 const dx=(end.x??start.prevX??start.x)-start.x
 if(app===11&&page===6){wallpapers.drag(start,end);return}
 if(app===3){camera.swipe(start,end,done);refresh=true;return}
 if(app===5){stocks.swipe(start,end,done);refresh=true;return}
 if(app===9){calc.swipe(start,end,done);refresh=true;return}
 if(app===13){mail.swipe(start,end);refresh=true;return}
 if(listLimit&&start.y>=65&&end.y!==undefined){
  listOffset=Math.max(0,Math.min(listLimit,listOffset+(start.listY??start.y)-end.y))
  start.listY=end.y;refresh=true;return
 }
 if(app<0){
  if(year===2009&&done&&!editing&&!springPage&&dx>45){spotlight();return}
  start.prevX=start.x+dx
  const edge=dx>0?springPage===0:springPage===pageCount()-1
  pageShift=edge?dx*.22:dx
  settleTime=-Infinity
  if(done)settlePage(springPage+(edge||Math.abs(dx)<45?0:-Math.sign(dx)))
 }else if(app===0&&chat>=0){
  const t=performance.now(),dy=(end.y??start.oy??start.y)-(start.oy??start.y)
  if(dy){
   const dt=Math.max(12,t-(start.sampleTime??start.time??t))
   start.speed=Math.max(-1.8,Math.min(1.8,dy/dt))
   start.sampleTime=t;start.oy=end.y
   offset+=dy*(offset<0||offset>limit ? .28 : 1)
  }
  velocity=0
  if(done){
   if(reduceMotion)offset=Math.max(0,Math.min(limit,offset))
   else{
    velocity=t-start.sampleTime<90?start.speed:0
    scrollTime=t
   }
  }
 }else if(done&&Math.abs(dx)>45){
  const k=-Math.sign(dx)
  if(app===2&&photo>=0){camera.stop();photo=(photo+k+photos.length)%photos.length}
  if(app===7)changeCity(k)
  if(app===42&&year===2009&&dx<0)open(-1)
 }
 }
 refresh=true
}
function volumeHUD(){
 const off=!vol||(silent&&!playing)
 if(liquid){captureGlass(true);glass(82,160,156,156,38,'#101729c9',true)}
 else box(82,160,156,156,'#101115cf',17)
 txt(playing?'Volume':silent?'Silent':'Ringer',160,185,17)
 path('M126 230H139L156 215V265L139 250H126Z','white')
 if(off)line('M169 228L192 251M169 251L192 228','white',4)
 else for(let r of [13,23,33]){
  c.beginPath();c.arc(161,240,r,-.84,.84);c.strokeStyle='white';c.lineWidth=4;c.stroke()
 }
 for(let j=0;j<16;j++)box(97+j*8,289,6,8,!off&&j<vol?'white':'#57585a',1)
}
function time(d=now){return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
function status(overlay=false){
 if(notch){
  const light=locked||app<0||overlay||iosMajor>=16&&app===42||app===siriId||app===7||app===3||app===5||app===9||iosMajor<16&&app===8&&page===1
  const ink=light?'white':'#111'
  if(!light)box(0,-topInset,320,38,liquid?'#f2f2f7':'#f8f8f8')
  if(overlay&&center)txt(airplane?'':'AT&T',41,3,11)
  else txt(locked?'':time().split(' ')[0],44,2,13,ink,600)
  if(editing)return
  proportional(280,()=>{
   if(airplane)txt('✈',249,2,12,ink)
   else for(let j=0;j<4;j++)box(243+j*3.2,4-j*2,2.4,3+j*2,ink,1)
   if(wifi){
    for(let r of [2,4.5,7]){c.strokeStyle=ink;c.lineWidth=1.7;c.beginPath();c.arc(265,6,r,3.94,5.49);c.stroke()}
   }else if(!airplane&&mobileData)txt(cellular,266,2,9.5,ink,600)
   box(278,-3,20,10,ink,3);box(299,0,1.6,4,ink,1)
  })
  if(dnd())txt('☾',68,2,12,ink)
  return
 }
 if(flat)return status8(locked?'':time(),locked||app<0||center||app===siriId||app===7||app===3||app===5||app===9,wifi,dnd(),playing,airplane,mobileData)
 box(0,0,320,20,app<0||locked?'#000':grad(0,20,'#333','#000'))
 for(let j=0;j<5;j++)box(4+j*3.6,15-j*2.5,2.6,2+j*2.5,'white')
 txt('AT&T',42,11,12)
 if(wifi){for(let i of [4,7,10]){c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(72,16,i,3.94,5.49);c.stroke()}}else txt(cellular,74,11,11)
 if(locked){
  line('M157 9V7A3 3 0 0 1 163 7V9','white',2)
  box(155,9,10,7,'white',1)
 }else txt(time(),160,11,13)
 if(playing)txt('▶',261,10,10)
 if(dnd())path('M282 3A7 7 0 1 0 288 14A8 8 0 0 1 282 3','white')
 box(291,5,24,11,'white',2);box(315,8,2,5,'white');box(292,6,22,9,'#111',1);box(293,7,20,7,grad(7,7,'#e5ffd0','#56ce30','#9be85f'))
}
let springPage=0,editing=false,deleting=null
let lift=null
export function cancelLift(){const active=!!lift;lift=null;refresh=true;return active}
function stopEditing(){editing=false;deleting=null;cancelLift()}
function moveIcon(start,end,done){
 const id=lift?.id??at(start.x,start.y)?.tileId
 if(id===undefined)return false
 if(!Number.isFinite(end.x)||!Number.isFinite(end.y)){
  if(done)cancelLift()
  return true
 }
 const {x,y}=end
 if(app===21)return moveFolderItem(id,x,y,done)
 const dir=x<17?-1:x>303?1:0
 const edgeTime=lift?.dir===dir?lift.edgeTime:performance.now()
 const preview={grid:[...grid],tray:[...tray]}
 let area,index,cx,cy
 if(y>=screenHeight-(flat?82:91)){
  area='tray'
  const count=Math.min(4,tray.length+Number(!tray.includes(id)))
  index=Math.floor((x-160)/pitchX+count/2)
  index=Math.max(0,Math.min(count-1,index))
  cx=160+(index-(tray.length-1)/2)*pitchX
  cy=screenHeight-(notch?36:flat?49:55)
 }else{
  area='grid'
  const row=Math.round((y-centerY)/pitchY)-(widgets&&!springPage?2:0)
  const col=Math.min(3,Math.max(0,Math.floor((x-(centerX-pitchX/2))/pitchX)))
  cx=centerX+col*pitchX
  cy=centerY+Math.max(0,row+(widgets&&!springPage?2:0))*pitchY
  if(row<0)cy=-100
  index=startIndex(springPage)+Math.max(0,Math.min((springPage?slots:firstPage)-1,row*4+col))
 }
 // Use the original slot for hover detection, even while the preview shifts.
 const candidate=board[area][index]
 const over=four&&!dir&&!folders[id]&&candidate!==undefined&&candidate!==id&&
  Math.hypot(cx-x,cy-y)<21&&(!folders[candidate]||flat||folders[candidate].items.length<(five?16:12))
 const hover=over?candidate:undefined
 const since=lift?.hover===hover?lift?.since:performance.now()
 const grouping=over&&performance.now()-since>=400
 if(!over)reposition(preview,id,area,index)
 lift={id,x,y,dir,edgeTime,preview,hover,since,grouping}
 refresh=true
 if(done){
  if(grouping){
   const created=!folders[hover]
   const key=groupApps(board,id,hover)
   if(created)open(key)
  }else reposition(board,id,area,index)
  springPage=Math.min(springPage,pageCount()-1)
  cancelLift();save()
 }
 return true
}
const folderSize=12
let folderPage=0
const folderName=id=>folders[id]?.name||apps[id]||'Folder'
function homeIcon(id,x,y){
 if(pixelScale!==1)return proportional(x+28.5,()=>homeIcon(id,x,y))
 const folder=folders[id]
 if(!folder){
  icon(id,x,y,now)
  if(liquid){
   c.save();c.translate(x,y)
   box(0,0,57,57,grad(0,57,'#ffffff23','#ffffff00','#10215109'),13)
   rim(0,0,57,57,13);c.restore()
  }
  return
 }
 if(liquid)glass(x,y,57,57,14,'#e8f3ff69')
 else if(retinaClassic){
  box(x,y,57,57,grad(y,57,'#fff','#83858a','#bbb'),11)
  box(x+2,y+2,53,53,grad(y,53,'#141418','#34363e'),9)
  for(let j=7;j<52;j+=3){
   box(x+j,y+6,.5,45,'#ffffff0b')
   box(x+6,y+j,45,.5,'#ffffff0e')
  }
 }else{
  box(x,y,57,57,flat?'#d6dfedde':'#28292b',11)
  if(!flat)box(x+2,y+2,53,53,grad(y,53,'#36383e','#686b71'),9)
 }
 folder.items.slice(0,9).forEach((item,n)=>{
  c.save();c.translate(x+5+n%3*16,y+5+Math.floor(n/3)*16)
  c.scale(.245,.245);icon(item,0,0,now);c.restore()
 })
}
function folderView(){
 const folder=folders[page]
 const count=Math.ceil(folder.items.length/folderSize)
 folderPage=Math.min(folderPage,count-1)
 const first=folderPage*folderSize
 if(liquid){
  paintWall();captureGlass(true)
  glass(1,76,318,269,34,'#19213585',true)
 }else box(0,20,320,bodyHeight,flat?grad(20,bodyHeight,'#536987','#233047'):grad(20,bodyHeight,'#48494d','#191a1c'))
 if(focus){
  bar('',null,null,'Done',submit)
  box(12,25,220,35,'#fff',9)
  txt(input+'|',21,43,17,'#222',500,'left',175)
  txt('×',214,43,21,'#707782')
  target(192,22,42,42,()=>edit())
  return
 }
 const rename=()=>{stopEditing();edit(folderName(page))}
 bar(folderName(page),flat?null:'Rename',rename,'Done',()=>open(-1))
 if(flat){txt('Rename',38,42,15,'#007aff',400);target(0,20,80,45,rename)}
 target(80,20,160,45,rename)
 const items=lift?.items??folder.items
 items.slice(first,first+folderSize).forEach((id,j)=>tile(id,11+80*(j%4),94+84*Math.floor(j/4)))
 if(count>1){
  for(let n=0;n<count;n++){
   const x=160+(n-(count-1)/2)*36
   dot(x,365,4,n===folderPage?'white':'#fff6')
   target(x-18,345,36,40,()=>folderPage=n)
  }
 }
 if(editing){
  box(12,screenHeight-74,296,56,lift?.out?'#007aff':'#ffffff25',13)
  txt('Drag here to move to Home Screen',160,screenHeight-46,15)
 }else target(0,389,320,screenHeight-389,()=>open(-1))
}
function moveFolderItem(id,x,y,done){
 const items=[...folders[page].items]
 const out=y>=screenHeight-85
 const index=folderPage*folderSize+Math.max(0,Math.min(11,Math.floor((y-81)/84)*4+Math.floor(x/80)))
 items.splice(items.indexOf(id),1)
 if(!out)items.splice(index,0,id)
 lift={id,x,y,items,out}
 refresh=true
 if(done){
  if(out){
   removeFromHome(board,id,page)
   grid.splice(startIndex(springPage),0,id)
   open(-1)
   editing=true
  }else folders[page].items=items
  cancelLift();save()
 }
 return true
}
function drawLift(){
 if(!lift)return
 const {x,y,id}=lift
 if(lift.grouping){
  const label=folders[lift.hover]?'Add to '+folderName(lift.hover):'Create Folder'
  const left=Math.max(4,Math.min(180,x-68)),top=y<87?y+41:y-67
  box(left,top,136,26,'#14141bea',12)
  txt(label,left+68,top+13,13,'white',500,'center',120)
 }
 c.save();c.translate(x,y)
 if(lift.hover!==undefined){
  c.globalAlpha=.8
  if(lift.grouping){c.translate(12,12);c.scale(.62,.62)}
  else{c.translate(0,-14);c.scale(.95,.95)}
 }else c.scale(1.12,1.12)
 c.shadowColor='#0008';c.shadowBlur=8;c.shadowOffsetY=4
 homeIcon(id,-28,-28);c.restore()
}
// Cache the original dock at LCD resolution so its staggered holes stay one pixel wide.
function originalDock(){
 const ctx=surface(320,91)
 const metal=ctx.createLinearGradient(0,0,0,76)
 for(const [offset,color] of [[0,'#1b1b1c'],[.025,'#515255'],[.13,'#808185'],[.7,'#aaabae'],[1,'#cbccce']])
  metal.addColorStop(offset,color)
 ctx.fillStyle=metal
 ctx.fillRect(0,0,320,76)
 for(let y=2;y<76;y+=2){
  for(let x=y%4?3:5;x<318;x+=4){
   ctx.fillStyle='#101013'
   ctx.fillRect(x,y,1,1)
   ctx.fillStyle='#0005'
   ctx.fillRect(x+1,y,1,1)
   ctx.fillStyle='#ffffff70'
   ctx.fillRect(x,y+1,1,1)
  }
 }
 ctx.fillStyle='#85868a'
 ctx.fillRect(0,76,320,15)
 const shade=ctx.createLinearGradient(0,0,320,0)
 shade.addColorStop(0,'#0005')
 shade.addColorStop(.5,'#0000')
 shade.addColorStop(1,'#0005')
 ctx.fillStyle=shade
 ctx.fillRect(0,0,320,91)
 return ctx.canvas
}
const metalDock=year===2007?originalDock():null
function dockX(j){return gridX+(j+(4-(lift?.preview??board).tray.length)/2)*pitchX}
function dockTiles(y){(lift?.preview??board).tray.forEach((id,j)=>tile(id,dockX(j),y))}
function deleteDialog(){
 const id=deleting
 // Only the dialog buttons may receive taps while confirming.
 targets=[]
 box(0,20,320,bodyHeight,'#0007')
 const verb=recent&&!eleven&&!installed.includes(id)?'Remove':'Delete'
 const title=verb+' “'+apps[id]+'”?'
 const message='You can reinstall it from the App Store.'
 const confirm=()=>{
  if(installed.includes(id))installed=installed.filter(item=>item!==id)
  else removed.push(id)
  removeFromHome(board,id,app===21?page:undefined)
  if(app===21&&!folders[page])open(-1)
  if(id===15)playing=false
  if(id===23)roll=5
  if(id===24)degrees=20
  springPage=Math.min(springPage,pageCount()-1)
  deleting=null
  save()
 }
 if(flat){
  if(liquid){captureGlass(true);glass(22,165,276,143,29,'#fafafae9',true)}
  else box(22,165,276,143,'#fafafaf7',14)
  txt(title,160,195,17,'#151515',600,'center',260)
  txt(message,160,228,13,'#222',400,'center',256)
  box(22,260,276,.6,'#aaa');box(160,260,.6,48,'#aaa')
  txt('Cancel',91,284,17,'#007aff');txt(verb,229,284,17,'#ff3b30',400)
  target(22,260,138,48,()=>deleting=null);target(160,260,138,48,confirm)
  return
 }
 box(17,163,286,154,'#ffffffaa',14)
 box(19,165,282,150,grad(165,150,'#455c80','#10254a'),12)
 txt(title,160,193,20)
 txt(message,160,229,14,'white',400,'center',264)
 btn(28,258,128,46,'Cancel',()=>deleting=null)
 btn(164,258,128,46,'Delete',confirm,red)
}
function pageCount(){return 1+Math.ceil(Math.max(0,grid.length-firstPage)/slots)}
function tile(i,x,y){
 if(lift?.id===i)return
 if(lift?.hover===i){
  box(x-7,y-7,flat?65:71,flat?65:71,lift.grouping?'#ffffffcc':'#ffffff44',16)
 }
 if(editing){
  c.save();c.translate(x+28,y+28)
  c.rotate(.045*Math.sin(Date.now()/65+i*2));c.translate(-x-28,-y-28)
 }
 if(flat){
  c.save();c.translate(x,y);c.scale(.9,.9);homeIcon(i,0,0);c.restore()
  if(!(recent&&y>=screenHeight-80)){
   c.save()
   if(recent){c.shadowColor='#000a';c.shadowBlur=4;c.shadowOffsetY=1}
   txt(folderName(i),x+25.5,y+60,duo?12:10.7,'white',400,'center',74)
   c.restore()
  }
 }else{
 homeIcon(i,x,y)
 c.shadowColor='#000';c.shadowBlur=four?2:1;c.shadowOffsetY=four?2:1
 txt(folderName(i),x+28.5,y+(early&&y===399?74:68),early?11:retinaClassic?12:13,early&&year!==2007&&y<399?'#bdbdbd':'white',700,'center',78);c.shadowBlur=c.shadowOffsetY=0
 }
 const badgeX=x+25.5+28.5*pixelScale
 const overdue=i===26?reminders.filter(r=>!r.done&&r.due&&r.due<=Date.now()).length:0
 if(i===13&&mail.unread){dot(badgeX,y+4,12,'white');dot(badgeX,y+4,10,'red');txt(mail.unread,badgeX,y+5,13)}
 if(overdue){dot(badgeX,y+4,12,'white');dot(badgeX,y+4,10,'red');txt(overdue,badgeX,y+5,13)}
 if(!i&&unread.some(Boolean)){dot(badgeX,y+4,12,'white');dot(badgeX,y+4,10,'red');txt(unread.reduce((a,b)=>a+b),badgeX,y+5,13)}
 if(editing){
  c.restore()
  target(x-9,y-6,76,flat?74:81,()=>{if(folders[i])open(i)},i)
  if(installed.includes(i)||canRemove(i)){
   const bx=x+3+22*(1-pixelScale)
   dot(bx,y+3,13,'white');dot(bx,y+3,11,'#16171b')
   txt(widgets?'−':'×',bx,y+3,20)
   target(bx-14*pixelScale,y-10,35*pixelScale,35,()=>deleting=i)
  }
 }else target(x-9,y-6,76,flat?74:81,()=>{origin=[x+28,y+28];open(i)},i)
}
function conditionsFor(index=city,retry=false){
 return weather(index,()=>refresh=true,retry)
}
function changeCity(step){
 city=(city+step+cities.length)%cities.length
 save()
}
function weatherApp(){
 const w=conditionsFor(),h=(screenHeight-255)/5
 box(0,20,320,bodyHeight,grad(20,bodyHeight,'#142d51','#4899e4','#112d54'))
 txt(cities[city],160,57,27)
 txt('‹',27,54,32);txt('›',293,54,32)
 target(0,20,66,70,()=>changeCity(-1));target(254,20,66,70,()=>changeCity(1))
 txt(w.symbol,85,125,65);txt(w.temp,222,125,62)
 txt(w.label,160,181,17)
 w.days.forEach(({day,symbol,high,low},j)=>{
  const y=205+j*h
  box(0,y,320,h-1,'#0003')
  txt(day,19,y+h/2,16,'white',500,'left')
  txt(symbol,158,y+h/2,24)
  txt(high,228,y+h/2,18);txt(low,283,y+h/2,18,'#c0ddfc')
 })
 if(!w.days.length&&!w.pending)btn(100,262,120,40,'Try Again',()=>conditionsFor(city,true))
 txt('Open-Meteo   •   °F'+(w.time?'   •   '+w.time+' local':''),160,screenHeight-23,12)
}
function homeWidgets(x,y){
 const h=notch?126:114
 for(const [j,id] of [7,1].entries()){
  if(removed.includes(id))continue
  const left=x+22+j*150
  proportional(left+63,()=>{
   if(liquid)glass(left,y,126,h,24,j?'#fffffff0':grad(y,h,'#0755b5d9','#54a8eab8'),true)
   else box(left,y,126,h,j?'white':grad(y,h,'#1267b6','#68b4ed'),18)
   txt(apps[id],left+63,y+h+10,duo?12:10.7,'white',500)
  })
  if(!editing)target(left+63*(1-pixelScale),y,126*pixelScale,h,()=>open(id))
 }
 if(!removed.includes(7)){
  const w=conditionsFor()
  proportional(x+85,()=>{
   txt(cities[city],x+34,y+19,14,'white',600,'left',102)
   txt(w.temp,x+33,y+47,35,'white',400,'left')
   txt(w.symbol,x+44,y+h-36,19)
   txt(w.label,x+34,y+h-15,12,'white',600,'left',103)
  })
 }
 if(removed.includes(1))return
 proportional(x+235,()=>{
  txt(now.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(),x+184,y+19,10,'#f33',600,'left')
  txt(now.getDate(),x+183,y+47,35,'#111',400,'left')
  txt('No events today',x+184,y+h-19,11,'#777',400,'left')
 })
}
function pages(){
 for(let p=0;p<pageCount();p++){
  const x=pageShift+(p-springPage)*320
  if(Math.abs(x)>=320)continue
  const items=(lift?.preview??board).grid.slice(startIndex(p),startIndex(p+1))
  const offset=widgets&&!p?8:0
  if(offset)homeWidgets(x,notch?36:26)
  items.forEach((id,j)=>tile(id,x+gridX+j%4*pitchX,gridY+Math.floor((j+offset)/4)*pitchY))
 }
}
function spotlight(){open(42);edit()}
function home(){
 if(flat){
  if(!paintWall())wallpaper()
  captureGlass()
  pages()
  const base=screenHeight-82
  if(liquid)glass(6,base+8,308,78,31,'#dceaff38',true)
  else if(notch)box(8,base+9,304,76,'#fafaff57',27)
  else box(0,base,320,82,recent?'#f6f7ff61':grad(base,82,'#a29bb9ef','#85859eef'))
  dockTiles(base+(notch?21:recent?15:8))
  if(gen>=14&&!editing&&!pageShift){
   proportional(160,()=>{
    if(liquid)glass(126,base-25,68,22,11,'#16294566',true)
    else box(126,base-25,68,22,'#ffffff45',11)
    line('M145 '+(base-11)+'l3 3','white',1.4)
    c.beginPath();c.arc(142,base-14,3.4,0,Math.PI*2);c.stroke()
    txt('Search',168,base-14,10,'white',500)
   })
   target(160-34*pixelScale,base-26,68*pixelScale,25,()=>{open(42);edit()})
  }else for(let j=0;j<pageCount();j++){
   dot(153+14*j,base-14,3,j===springPage?'white':'#fff6')
   target(146+j*14,base-30,14,30,()=>settlePage(j))
  }
  return
 }
 if(four&&!paintWall()){
 box(0,0,320,screenHeight,five?grad(0,screenHeight,'#0f1d35','#205474','#367c9b','#0b415d'):grad(0,screenHeight,'#293848','#93afbe','#415667'))
 if(five){
  for(let j=0;j<430;j++){
   let x=160+159*Math.sin(j*21),y=screenHeight*(.5+.5*Math.cos(j*13))
   dot(x,y,.3+(j%9)*.11,j%7?'#b9eaff65':'#fff')
  }
 }else for(let j=1;j<95;j++){
 let x=160+159*Math.sin(123*j),y=240+239*Math.sin(547*j),r=2+j%8
 dot(x,y,r,'#14202b66');dot(x,y-1,r-1,grad(y-r,r*2,'#28374988','#ffffff99'));dot(x-r*.37,y-r*.5,r*.18,'white')
 }
 }
 if(four){
  box(0,422+extra,320,58,grad(422+extra,58,'#ffffffb0','#9ea7adaa','#383c43ee'))
  box(0,422+extra,320,1,'#fff9')
  c.save();c.globalAlpha=.29;c.translate(0,455+extra);c.scale(1,-.65)
  ;(lift?.preview??board).tray.forEach((id,j)=>{if(lift?.id!==id)homeIcon(id,dockX(j),-57)})
  c.restore()
  box(0,455+extra,320,25,grad(455+extra,25,'#30374200','#303742eb'))
 }else if(metalDock){
  c.drawImage(metalDock,0,389)
 }else if(early){
  box(0,389,320,91,grad(389,91,'#353535','#888','#aaa','#555'))
  for(let y=390;y<465;y+=3)for(let x=y%2*2;x<320;x+=4)box(x,y,2,1,'#0009')
  box(0,464,320,16,'#656565')
 }
 pages()
 dockTiles(early?399:retinaClassic?401:397+extra)
 if(year===2009){
  if(!editing)target(132,354,21,34,spotlight)
  line('M145 378l3 3','#888',1.6)
  c.beginPath();c.arc(143,376,3,0,Math.PI*2);c.stroke()
  for(let j=0;j<pageCount();j++){
   dot(160+16*j,377,3,j===springPage?'white':'#777')
   target(152+16*j,354,16,34,()=>settlePage(j))
  }
 }else if(pageCount()>1)for(let j=0;j<pageCount();j++){
 let x=160+(j-(pageCount()-1)/2)*28
 dot(x,retinaClassic?385:372+extra,retinaClassic?3:4,j===springPage?'white':'#ffffff69');target(x-14,retinaClassic?373:354+extra,28,retinaClassic?24:34,()=>settlePage(j))
 }
}
const blue=['#92abca','#56769e','#48678f'],green=['#96ed82','#3caf31','#268421'],red=['#ff9696','#df2828','#aa0303']
const mail=createMail({stored:data.mail,contactCount:data.mailContactCount,contacts,save,edit,blur,bar,btn,red,row,wrap,target,notify})
function btn(x,y,w,h,label,fn,colors=blue,size=15){
 if(flat){
  const color=colors===red?'#ff3b30':colors===green?'#34c759':'#007aff'
  if(liquid)glass(x,y,w,h,h/2,color+'ef')
  else box(x,y,w,h,color,6)
  txt(label,x+w/2,y+h/2,size,'white',400,'center',w-5)
  target(x,y,w,h,fn);return
 }
 box(x,y,w,h,'#0007',7);box(x+1,y+1,w-2,h-2,grad(y,h,...colors),6);box(x+2,y+2,w-4,h*.44,'#ffffff29',5)
 txt(label,x+w/2,y+h/2+1,size,'white',600,'center',w-5);target(x,y,w,h,fn)
}
function bar(title,left,fn,right,rf,width=320){
 if(liquid){
  box(0,20,width,45,'#f2f2f7')
  txt(title,width/2,42,16,'#111',600,'center',151)
  if(left){
   const back=!['Cancel','Today','Edit','Rename'].includes(left)
   const w=back?34:72
   proportional(6+w/2,()=>glass(6,25,w,34,17,'#ffffffee'))
   txt(back?'‹':left,6+w/2,back?40:42,back?29:14,'#20242c',500,'center',62)
   target(0,20,80*320/width,45,fn)
  }
  if(right){
   const w=right==='+'?34:70
   glass(width-6-w,25,w,34,17,right==='Done'?'#007affe8':'#ffffffee')
   txt(right,width-6-w/2,42,right==='+'?24:14,right==='Done'?'white':right==='Delete'?'#e22232':'#20242c',500,'center',w-9)
   target(320-80*320/width,20,80*320/width,45,rf)
  }
  return
 }
 if(flat){
  box(0,20,320,45,'#f8f8f8');box(0,64,320,.5,'#aaa')
  txt(title,160,42,16,'#111',500,'center',154)
  if(left){txt('‹ '+left,8,42,15,'#007aff',400,'left',75);target(0,20,80,45,fn)}
  if(right){txt(right,311,42,right==='+'?27:15,'#007aff',400,'right',73);target(240,20,80,45,rf)}
  return
 }
 box(0,20,320,45,grad(20,45,'#becde0','#8299b9','#607da6'));txt(title,160,44,20,'#395374',700,'center',158);txt(title,160,43,20,'white',700,'center',158)
 if(left)btn(5,27,72,31,left,fn,blue,13)
 if(right)btn(243,27,72,31,right,rf,blue,13)
}
function row(y,title,sub,fn,h=59,width=320){
 box(0,y,width,h-1,'white');txt(title,15,y+(sub?h*.33:h*.5),flat?15:18,'#151515',flat?400:600,'left',260)
 if(sub)txt(sub,15,y+h*.72,14,'#67717f',400,'left',276)
 txt('›',width-20,y+h/2,27,'#929aa6');target(0,y,320,h,fn)
}
function wrap(s,max,size=16){
 c.font=size+fontFamily;let lines=['']
 for(let word of s.split(' ')){
 if(c.measureText(lines.at(-1)+' '+word).width>max&&lines.at(-1))lines.push('')
 for(let ch of (lines.at(-1)?' ':'')+word){if(c.measureText(lines.at(-1)+ch).width>max)lines.push('');lines[lines.length-1]+=ch}
 }
 return lines
}
let caps=true,numeric=false
function keyboard(){
 if(liquid){
  captureGlass(true)
  glass(0,264+extra,320,238,20,'#dce1eae6',true)
 }else box(0,264+extra,320,216,flat?'#cfd3d9':grad(264+extra,216,'#a8b1be','#677689'))
 function key(x,y,w,label,fn,light=true){
 y+=extra
 if(liquid){
  box(x,y+1,w,42,'#16254232',9)
  box(x,y,w,42,light?'#ffffffea':'#b0bbcdcf',9)
  rim(x,y,w,42,9)
 }else{
 box(x,y+2,w,42,'#3b4452',5)
 box(x,y,w,42,flat?(light?'#fff':'#abb2bc'):grad(y,42,...(light?['#fff','#dfe4eb']:['#97a4b7','#5c6c83'])),5)
 }
 txt(label,x+w/2,y+22,label.length>1?15:23,light?'#111':'white',flat?400:label.length>1?600:400)
 target(x-2,y-3,w+4,49,fn)
 }
 function append(ch){changeText(input+ch);caps=false}
 const rows=numeric?['1234567890','-/:;()$&@','.,?!#%+']:['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']
 rows.forEach((row,j)=>[...row].forEach((ch,k)=>key(162-row.length*16+k*32,272+j*53,28,ch,()=>append(caps?ch:ch.toLowerCase()))))
 key(3,378,39,'⇧',()=>caps=!caps,caps)
 key(278,378,39,'⌫',erase,false)
 key(3,431,72,numeric?'ABC':'123',()=>numeric=!numeric,false)
 if(app===13&&mail.addressing){
  key(81,431,47,'@',()=>append('@'))
  key(134,431,43,'.',()=>append('.'))
  key(183,431,53,'.com',()=>append('.com'))
 }else key(81,431,155,'space',()=>append(' '))
 key(242,431,75,app===13?mail.returnKey:contactDraft?(field===fields.length-1?'Done':'Next'):app===0?'Send':app===6||app===42?'Search':app===14?'Go':app===10?'return':app===26||app===21?'Done':'Ask',submit,false)
}
// Keep stable contact indices for existing threads, notifications and pending replies.
let contactDraft=null,field=0,listOffset=0,listLimit=0
const fields=['First name','Last name','Mobile','Email']
function selectField(i){
 field=i;edit(contactDraft[i]);numeric=i===2
 if(i===3)caps=false
}
function finishContact(cancel=false){
 const values=contactDraft.map(v=>v.trim())
 const [first,last,phone,email]=values
 const name=[first,last].filter(Boolean).join(' ')||phone||email
 if(!cancel&&!name){notify('Enter a name, phone or email');return}
 blur();contactDraft=null;input=''
 if(cancel)return
 const person={name,phone,email}
 contacts.push(person);names.push(name);threads.push([]);unread.push(0)
 mail.addContact()
 save()
 if(app===12)open(16,contacts.length)
 else page=contacts.length
 listOffset=Infinity
}
function contactForm(){
 bar('New Contact','Cancel',()=>finishContact(true),'Done',()=>finishContact())
 box(8,71,304,184,'white',10)
 fields.forEach((label,i)=>{
  const y=71+i*46,active=field===i&&focus
  if(i)box(18,y,286,1,'#d5d9df')
  txt(label,18,y+23,14,active?'#087aff':'#506582',600,'left',85)
  txt(contactDraft[i]+(active?'|':''),111,y+23,16,'#111',400,'left',190)
  target(8,y,304,46,()=>selectField(i))
 })
}
function contactList(){
 if(contactDraft)return contactForm()
 const phone=app===12
 bar('Contacts',phone?'Keypad':null,()=>{page=0;listOffset=0},'+',()=>{
  contactDraft=['','','',''];selectField(0)
 })
 peopleRows(65,57,(name,i,y,h)=>row(y,name,contacts[i].phone||contacts[i].email,()=>{
  if(phone){input=name;page=0;listOffset=0}
  else page=i+1
 },h))
}
function peopleRows(top,h,paint){
 listLimit=Math.max(0,top+names.length*h-screenHeight+(notch?24:0))
 listOffset=Math.min(listOffset,listLimit)
 c.save();c.beginPath();c.rect(0,top,320,screenHeight-top);c.clip()
 names.forEach((name,i)=>{
  const y=top+i*h-listOffset
  if(y+h<=top||y>=screenHeight)return
  const first=targets.length
  paint(name,i,y,h)
  // A partly scrolled row must never intercept the navigation buttons.
  for(const item of targets.slice(first)){
   if(item.y<top){item.h-=top-item.y;item.y=top}
  }
 })
 c.restore()
}
function conversation(i){caps=true;numeric=false;chat=i;unread[i]=0;save();offset=velocity=0;edit()}
function messages(){
 if(chat<0){
 if(iosMajor>=16&&!page){
  box(0,20,320,bodyHeight,'white')
  txt('Messages',15,52,27,'#111',700,'left')
  if(liquid)glass(234,31,76,35,18,'#ffffffee')
  txt('Compose',272,49,14,liquid?'#111':'#007aff',500)
  target(230,21,90,51,()=>page=1)
  peopleRows(73,65,(name,i,top)=>{
   const y=top+31
   dot(37,y,21,grad(y-21,42,'#b3bfd4','#77859d'))
   txt(name[0],37,y,20)
   if(unread[i])dot(8,y,4,'#007aff')
   txt(name,68,y-10,15,'#111',600,'left',220)
   txt(threads[i].at(-1)?.body||'Tap to send a text',68,y+10,13,'#777782',400,'left',221)
   txt('›',298,y-9,20,'#babac0');box(68,y+32,252,.5,'#d6d6da')
   target(0,y-31,320,64,()=>conversation(i))
  })
  return
 }
 bar(page?'New Message':'Messages',page?'Cancel':null,()=>page=0,page?null:'Compose',()=>page=1)
 peopleRows(65,68,(n,i,y)=>row(y,(unread[i]?'🔵 ':'')+n,page?'Tap to send a text':threads[i].at(-1)?.body||'Tap to send a text',()=>conversation(i),68));return
 }
 box(0,65,320,373,flat?'white':'#dce5ee')
 let bottom=(focus?222:438)+extra,y=bottom-8;c.save();box(0,65,320,bottom-65,flat?'white':'#dce5ee');c.clip()
 for(let i=threads[chat].length-1;i>=0;i--){
 const m=threads[chat][i]
 let lines=wrap(m.body,212),w=Math.max(...lines.map(l=>c.measureText(l).width))+27,h=lines.length*19+13,x=m.mine?309-w:11
 y-=h+7;let top=y+offset
 let col=m.mine?['#ddffb1','#91e74e','#75cd38']:['#fff','#eee','#ccc']
 if(flat)box(x,top,w,h,m.mine?'#0b91fc':'#e5e5ea',16)
 else{box(x,top+1,w,h,'#0005',15);box(x,top,w,h,grad(top,h,...col),15)}
 c.save();c.translate(m.mine?x+w:x,top+h);c.scale(m.mine?1:-1,1)
 path('M-13 -6Q-4 0 6 0Q0 -4 0 -15Z',flat?(m.mine?'#0b91fc':'#e5e5ea'):col[2])
 c.restore()
 const previous=threads[chat][i-1]
 if(m.time&&(!previous?.time||m.time-previous.time>300000)){
  y-=23
  const date=new Date(m.time)
  txt((date.toDateString()===now.toDateString()?'Today':date.toLocaleDateString())+' '+date.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}),160,y+offset+10,11,'#697989',500)
 }
 lines.forEach((l,j)=>txt(l,x+13,top+16+j*19,16,flat&&m.mine?'white':'black',400,'left'))
 }
 limit=Math.max(0,76-y);c.restore()
 bar(names[chat],'Messages',()=>{blur();chat=-1;page=0;input=''})
 if(liquid){
  box(0,bottom,320,42,'white')
  glass(10,bottom+3,300,35,18,'#ffffffef')
  if(focus&&!input)box(21,bottom+11,1.5,19,'#087aff')
  txt(input?input.slice(-26)+(focus?'|':''):'iMessage',24,bottom+21,15,input?'#111':'#999',400,'left',233)
  target(10,bottom,257,42,()=>edit(input))
  if(input){dot(291,bottom+20,14,'#087fff');txt('↑',291,bottom+19,21);target(268,bottom,44,42,send)}
  return
 }
 else{box(0,bottom,320,42,flat?'#f7f7f7':grad(bottom,42,'#ebeff2','#9fa9b4'));box(6,bottom+6,241,30,'#fff',15)}
 txt(input.slice(-26)+(focus&&(!flat||input)?'|':'' )||(flat?'iMessage':'Text Message'),16,bottom+22,16,input?'black':'#aaa',400,'left',220)
 target(0,bottom,248,42,()=>edit(input));btn(250,bottom+6,66,30,'Send',send,flat?blue:green)

}
function landscape(i,y,h){
 c.save();c.translate(0,y);c.scale(1,h/400)
 let sky=['#036db7','#33194c','#e06959','#003655','#405082','#628989'][i%6]
 box(0,0,320,400,grad(0,280,sky,'#ffdda9'));dot(80+i%4*49,130-i%3*20,34,'#ffebaa')
 for(let j=0;j<3;j++){
 let p='M0 400'
 for(let x=0;x<=320;x+=2)p+='L'+x+' '+(169+j*29+36*Math.sin(i+x*.021+j*3)+8*Math.sin(x*.08)+Math.sin(x*13)*3)
 path(p+'L320 400',['#64657d','#394766','#132338'][j])
 }
 box(0,239,320,161,grad(239,161,'#cea98d',sky,'#101c31'))
 for(let j=0;j<90;j++)box(78+i%4*49+Math.sin(j*40)*j/2,240+j*1.7,2+j*.19,.9,'#ffeeaf88')
 c.restore()
}
function calendar(){
 bar('Calendar','Today',()=>{month=new Date();selected=month.getDate()})
 function step(k){month=new Date(month.getFullYear(),month.getMonth()+k,1);selected=1}
 btn(6,73,36,30,'◀',()=>step(-1));btn(278,73,36,30,'▶',()=>step(1))
 txt(month.toLocaleDateString('en-US',{month:'long',year:'numeric'}),160,89,21,'#33445b')
 ;['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((s,j)=>txt(s,j*45.7+23,119,13,'#43576e'))
 let first=new Date(month.getFullYear(),month.getMonth(),1).getDay()
 for(let n=1;n<=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();n++){
 let k=n+first-1,x=k%7*45.7,y=133+Math.floor(k/7)*43
 if(flat){box(x,y,46,42,'white');if(n===selected)dot(x+22,y+22,17,'#ff3b30')}else box(x,y,45,42,grad(y,42,...(n===selected?blue:['#fff','#c5cfdb'])))
 txt(n,x+22,y+22,21,n===selected?'white':'#354765');target(x,y,45,42,()=>selected=n)
 }
 txt('No events',160,428,18,'#67717f')
}
// Shared floating tab selector used by the iOS 26 app layouts.
function glassTabs(labels,selected,choose){
 const w=242/labels.length,y=screenHeight-47
 glass(39,y,242,44,22,'#ffffffee')
 labels.forEach((label,i)=>{
  const x=39+i*w
  if(i===selected)box(x+4,y+4,w-8,36,'#ebebef',18)
  txt(label,x+w/2,y+22,13,i===selected?'#007aff':'#111',600)
  target(x,y,w,44,()=>choose(i))
 })
}
function modernGallery(){
 const collections=liquid&&page===1
 const title=collections?'Collections':liquid?'Library':'Photos'
 box(0,20,320,bodyHeight,'white')
 txt(title,15,48,27,'#111',700,'left')
 const start=Math.max(0,photos.length-20)
 function thumbnail(index,x,y,size){
  c.save();box(x,y,size,size,'#222',collections?14:0);c.clip()
  camera.render(photos[index],x,y,size,size);c.restore()
  target(x,y,size,size,()=>photo=index)
 }
 if(collections){
  txt('Recent Days',15,93,18,'#111',650,'left')
  for(let j=0;j<Math.min(3,photos.length);j++)thumbnail(photos.length-1-j,14+j*100,114,92)
  txt('Recently Saved',15,249,18,'#111',650,'left')
  for(let j=0;j<Math.min(6,photos.length);j++)thumbnail(photos.length-1-j,14+j%3*100,270+100*Math.floor(j/3),92)
 }else{
  for(let j=0;j<photos.length-start;j++)thumbnail(start+j,1+j%4*80,77+Math.floor(j/4)*80,78)
  txt(photos.length+' Photos',160,94+80*Math.ceil((photos.length-start)/4),13,'#777',400)
 }
 if(liquid)glassTabs(['Library','Collections'],page,i=>page=i)
}
function gallery(){
 if(iosMajor>=16&&photo<0)return modernGallery()
 if(photo<0){bar('Camera Roll');photos.slice(-20).forEach((p,j)=>{
 let x=4+j%4*79,y=70+Math.floor(j/4)*79
 camera.render(p,x,y,74,74)
 target(x,y,75,75,()=>photo=Math.max(0,photos.length-20)+j)
 })}else{
  const item=photos[photo]
  camera.render(item,0,65,320,415+extra,true)
  if(!item.clip){
   box(0,screenHeight-54,320,54,'#0009')
   btn(65,screenHeight-47,190,38,'Use as Wallpaper',()=>{
    const index=photo
    open(11,6);wallpaperPhoto=index;wallpapers.preview(item,'photos')
   })
  }
  bar((photo+1)+' of '+photos.length,'Photos',()=>{camera.stop();photo=-1},'Next',()=>{camera.stop();photo=(photo+1)%photos.length})
 }
}
const camera=createCamera({target,pointTarget,notify,refresh:()=>refresh=true,photos,landscape,
 view:()=>{open(2);photo=photos.length-1},
 shutter:()=>sound(flat?'photoShutter':'vPhotoShutter',()=>tone(100))})
let wallpaperPhoto=-1
const wallpapers=createWallpapers({bar,btn,row,photos,landscape,standard:standardWall,artwork,target,refresh:()=>refresh=true,
 clock:()=>time().split(' ')[0],notify,
 homePreview(){
  grid.slice(0,12).forEach((id,j)=>homeIcon(id,18+j%4*76,40+Math.floor(j/4)*85))
  box(0,screenHeight-85,320,85,'#ffffff50')
  tray.forEach((id,j)=>homeIcon(id,dockX(j),screenHeight-74))
 },
 thumbnail(item,x,y,w,h,fn){camera.render(item,x,y,w,h);target(x,y,w,h,fn)},
 back(toPhoto){
  if(toPhoto){open(2);photo=wallpaperPhoto}
  else{wallpapers.reset();page=0}
 }
})
const calc=createCalculator(target)
const stocks=createStocks({refresh:()=>refresh=true,target,pointTarget,save,edit,blur,data})
let sketch,drawing=false
export function startStroke(p){
 if(app!==10||!drawing||sleep||locked||shutdown||controls||center||ringing)return
 if(sketch.begin(p))return sketch.move
}
function sketchNote(){
 const idx=page-1,note=notes[idx]
 if(!sketch){
  const strokes=note?.strokes||[]
  sketch=createSketch(strokes,()=>{
   notes[idx]=strokes.length?{text:input,strokes}:input
   save()
  },()=>refresh=true)
 }
 if(drawing){sketch.draw(target,()=>drawing=false);return}
 const hasInk=note?.strokes?.length
 const start=()=>{blur();drawing=true}
 bar('Notes','All Notes',()=>{sketch=null;page=0;blur()},focus?'Done':'Delete',focus?blur:()=>{
  notes.splice(idx,1);sketch=null;page=0;save()
 })
 const bottom=screenHeight-(focus?216:0)-46
 box(0,65,320,bottom-65,'white')
 const lines=(input+(focus?'|':'')).split('\n').flatMap(part=>wrap(part,280,18))
 const textHeight=hasInk&&!focus?Math.min(156,bottom-220):bottom-65
 const visible=lines.slice(-Math.floor(textHeight/26))
 visible.forEach((s,j)=>txt(s,19,85+j*26,18,'#282725',400,'left'))
 target(0,65,320,bottom-65,()=>edit(input))
 if(hasInk&&!focus){
  const y=79+visible.length*26
  sketch.preview(y,bottom-y-6)
  target(0,y,320,bottom-y,start)
 }
 if(liquid)glass(6,bottom+1,308,41,21,'#fffffff0')
 else{box(0,bottom,320,46,'#fafafa');box(0,bottom,320,.6,'#d4d4d5')}
 const gold='#ab7200'
 txt('Aa',28,bottom+23,17,focus?gold:'#888',500)
 target(0,bottom,60,46,()=>edit(input))
 c.save();c.translate(244,bottom+23)
 line('M-7 7L-6 2L4 -8L8 -4L-2 6ZM-6 2L-2 6M1 -5L5 -1',gold,1.8);c.restore()
 txt('Draw',280,bottom+23,16,gold,500)
 target(221,bottom,99,46,start)
}
function noteApp(){
 if(!page){bar('Notes',null,null,'+',()=>{notes.unshift('');page=1;save();edit()})
 notes.slice(0,8).forEach((n,j)=>{
  const text=typeof n==='string'?n:n.text,ink=n.strokes?.length
  row(65+j*50,text.slice(0,25)||(ink?'Drawing':'New Note'),ink&&text?'Drawing':'',()=>{
   page=j+1;sketch=null
   if(ink){input=text;blur()}else edit(text)
  },50)
 });return}
 if(sketchEnabled)return sketchNote()
 bar('Notes','All Notes',()=>{page=0;blur()},focus?'Done':'Delete',focus?blur:()=>{notes.splice(page-1,1);page=0;blur();save()})
 box(0,65,320,415+extra,flat?'white':grad(65,415+extra,'#e1cf86','#fff6bd','#fff8ce'))
 if(!flat){
  for(let y=94;y<screenHeight;y+=26)box(0,y,320,1,'#a6b4bb')
  for(let x of [11,14])box(x,65,1,415+extra,'#d375775e')
  box(0,65,320,6,grad(65,6,'#57361f50','#57361f00'))
 }
 (input+(focus?'|':'')).split('\n').flatMap(part=>wrap(part,280,18)).slice(-(focus?Math.floor((screenHeight-292)/26):15)).forEach((s,j)=>txt(s,19,84+j*26,18,'#282725',400,'left'))
 target(0,65,320,(focus?199:415)+extra,()=>edit(input))
}
function dial(){
 if(call){
 box(0,20,320,bodyHeight,grad(20,bodyHeight,'#426583','#061728'));txt(input,160,110,32);txt(page===2?'Simulated FaceTime':'Simulated call',160,166);if(page===2)landscape(2,218,172);const elapsed=Math.floor((Date.now()-call)/1000);txt([Math.floor(elapsed/60),elapsed%60].map(v=>String(v).padStart(2,'0')).join(':'),160,198)
 btn(46,408+extra,228,56,'End Call',()=>{call=0;page=0;input='';tone(300)},red,23);return
 }
 if(liquid&&!page){
  box(0,20,320,bodyHeight,'white')
  txt(input,160,92,32,'#111',400,'center',275)
  ;[...'123456789*0#'].forEach((n,j)=>{
   const x=77+j%3*83,y=172+Math.floor(j/3)*79
   dot(x,y,34,'#f0f0f3')
   txt(n,x,y-4,30,'#111',400)
   txt(['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+',''][j],x,y+16,9,'#111')
   target(x-35,y-35,70,70,()=>{input+=n;tone(740)})
  })
  dot(160,490,33,'#31c858')
  proportional(160,()=>{
   c.save();c.translate(137,467);c.scale(.8,.8)
   path('M9 13Q15 5 19 10L24 19Q25 22 20 25Q24 33 32 37Q35 32 38 33L47 38Q52 42 44 48C34 53 4 23 9 13','white');c.restore()
  })
  target(124,455,72,70,()=>{if(input){call=Date.now();tone(440,.6)}})
  if(input){txt('⌫',243,490,22,'#555');target(209,456,68,68,()=>input=input.slice(0,-1))}
  glassTabs(['Contacts','Keypad'],1,i=>page=1-i)
  return
 }
 if(page)return contactList()
 if(flat){
  box(0,20,320,548,'white');txt(input,160,78,30,'#111',300)
  ;[...'123456789*0#'].forEach((n,j)=>{
   const x=74+j%3*86,y=145+Math.floor(j/3)*78
   dot(x,y,32,'#999');dot(x,y,31.2,'white');txt(n,x,y-4,27,'#111',300)
   txt(['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+',''][j],x,y+15,9,'#111')
   target(x-34,y-34,68,68,()=>{input+=n;tone(740)})
  })
  dot(160,460,31,'#4cd964');icon(12,132,432,now)
  target(125,425,70,70,()=>{if(input){call=Date.now();tone(440,.6)}})
  txt('⌫',247,460,22,'#555');target(214,430,66,60,()=>input=input.slice(0,-1))
  txt('Contacts',160,536,15,'#007aff',400);target(90,506,140,56,()=>page=1)
  return
 }
 box(0,20,320,bodyHeight,'#131a23');txt(input,160,65,31)
 ;[...'123456789*0#'].forEach((n,j)=>{
 let x=4+j%3*105,y=109+Math.floor(j/3)*(71+extra/4)
 btn(x,y,102,69+extra/4,n,()=>{input+=n;tone([697,770,852,941][Math.floor(j/3)],.2);tone([1209,1336,1477][j%3],.2)},['#475367','#202b3d','#111722'],32)
 txt(['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+',''][j],x+51,y+58+extra/8,10)
 })
 btn(4,399+extra,85,65,'Contacts',()=>page=1);btn(92,399+extra,136,65,'Call',()=>{if(input){call=Date.now();tone(440,.6)}},green,24);btn(231,399+extra,85,65,'⌫',()=>input=input.slice(0,-1),blue,25)
}
function previewTone(id){
 stopPreview()
 if(silent||muted||!vol)return notify('Sound is off')
 preview=sound(id,()=>tone(750))
}
function chooseTone(isAlarm){
 bar(isAlarm?'Sound':'Ringtone',isAlarm?'Alarm':'Sounds',()=>{stopPreview();page=isAlarm?2:4})
 toneNames.forEach((name,i)=>{
  const y=65+54*i,selected=name===(isAlarm?alarm.sound:ringtone)
  box(0,y,320,53,'white')
  txt(name,19,y+27,17,selected?'#007aff':'#141414',flat?400:600,'left')
  if(selected)txt('✓',290,y+27,20,'#007aff')
  target(0,y,320,54,()=>{
   if(isAlarm)alarm.sound=name
   else ringtone=name
   save();previewTone(name)
  })
 })
}
function scheduleAlarm(){
 const next=new Date(Date.now())
 next.setHours(Math.floor(alarm.minutes/60),alarm.minutes%60,0,0)
 if(+next<=Date.now())next.setDate(next.getDate()+1)
 alarm.due=+next
}
function playRing(){
 ringing.source?.stop()
 const source=sound(ringing.id,()=>{},ringing.alarm)
 ringing.source=source
 if(source){
  source.loop=true
  source.stop(ac.currentTime+Math.max(0,(ringing.until-Date.now())/1000))
 }
}
function beginRing(isAlarm){
 stopPreview();stopVoice();ringing?.source?.stop()
 sleep=false;banner='';volumeUntil=0;refresh=true
 ringing={alarm:isAlarm,id:isAlarm?alarm.sound:ringtone,until:Date.now()+(isAlarm?60000:30000)}
 playRing()
}
function endRing(snooze=false){
 ringing.source?.stop()
 if(snooze){alarm.due=Date.now()+540000;save();notify('Snoozed for 9 minutes')}
 ringing=null;refresh=true
}
function ringDialog(){
 targets=[]
 const y=screenHeight/2-96
 box(0,0,320,screenHeight,'#0007')
 box(18,y,284,192,flat?'#fafafaf7':grad(y,192,'#435676','#14243f'),15)
 const fg=flat?'#151515':'white'
 txt(ringing.alarm?'Alarm':'Incoming call',160,y+31,18,fg)
 txt(ringing.alarm?time():names[0],160,y+79,35,fg,400)
 if(ringing.alarm){
  btn(30,y+125,125,50,'Stop',()=>endRing(),red)
  btn(165,y+125,125,50,'Snooze',()=>endRing(true))
 }else{
  btn(30,y+125,125,50,'Decline',()=>endRing(),red)
  btn(165,y+125,125,50,'Answer',()=>{endRing();open(12);input=names[0];call=Date.now()},green)
 }
}
function alarmPanel(){
 const m=alarm.minutes
 box(0,65,320,164,flat?'white':grad(65,164,'#a3adb9','#ebedf2','#8e99aa'))
 const wheels=[Math.floor(m/60)%12||12,String(m%60).padStart(2,'0'),m<720?'AM':'PM']
 wheels.forEach((label,i)=>{
  const x=64+i*96
  txt(label,x,147,34,'#161924',flat?300:600)
  for(const sign of [-1,1]){
   const y=147-sign*53
   txt(sign>0?'⌃':'⌄',x,y,24,flat?'#007aff':'#344865')
   target(x-44,y-24,88,48,()=>{
    alarm.minutes=(alarm.minutes+sign*[60,1,720][i]+1440)%1440
    if(alarm.due)scheduleAlarm()
    save()
   })
  }
 })
 switchRow(230,'Alarm',!!alarm.due,()=>{
  if(alarm.due)alarm.due=0
  else scheduleAlarm()
  save()
 })
 row(289,'Sound',alarm.sound,()=>{page=3;previewTone(alarm.sound)})
 txt(alarm.due?'Next alarm · '+new Date(alarm.due).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'}):'Alarm off',160,373,15,'#33496b')
 txt('Keep this tab active for the alarm.',160,400,13,'#46516a',400)
}
function clock(){
 if(page===3)return chooseTone(true)
 bar(['World Clock','Stopwatch','Alarm'][page])
 const bottom=screenHeight-49
 if(liquid)glass(4,bottom+1,312,46,23,'#ffffffee')
 else box(0,bottom,320,49,flat?'#fafafa':grad(bottom,49,'#535353','#111','#000'))
 ;['World Clock','Alarm','Stopwatch'].forEach((name,i)=>{
  const index=[0,2,1][i],x=320*i/3
  if(liquid&&page===index)box(x+7,bottom+5,92,38,'#ff472319',19)
  if(page===index&&!flat)box(x+3,bottom+3,100,43,'#ffffff26',6)
  txt(name,x+53,bottom+25,14,page===index?(flat?'#ff3b30':'white'):(flat?'#777':'#aaa'))
  target(x,bottom,106,49,()=>page=index)
 })
 if(page===2)return alarmPanel()
 if(page){let elapsed=stopwatch+(started?Date.now()-started:0)
 txt(new Date(elapsed).toISOString().slice(11,22),160,179,44,'black',400)
 btn(22,270,130,55,started?'Stop':'Start',()=>{if(started){stopwatch=elapsed;started=0}else started=Date.now()},started?red:green)
 btn(168,270,130,55,'Reset',()=>started=stopwatch=0);return}
 ;['America/Los_Angeles','America/New_York','Europe/London','Europe/Paris','Asia/Tokyo'].forEach((tz,j)=>{
 let h=(bottom-65)/5,y=65+j*h;box(0,y,320,h-1,iosMajor>=16?'#101013':grad(y,h,'#444','#151515'))
 txt(['Seattle','New York','London','Paris','Tokyo'][j],16,y+h/2,22,'white',600,'left')
 txt(now.toLocaleTimeString('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}),301,y+h/2,20,'white',400,'right')
 })
}
// Eighth-note steps in semitones above A3. A null leaves room for the decay.
const rest=null
const scores=[
 {title:'Pacific Morning',notes:[0,7,12,16,14,12,7,4,5,12,16,19,16,12,9,7]},
 {title:'Neon Lights',notes:[0,3,7,10,12,10,7,3,-2,2,5,9,10,9,5,2]},
 {title:'After the Rain',notes:[12,9,5,0,2,5,9,14,11,7,4,0,-1,4,7,11]},
 {title:'Ferry Ride',length:.38,bass:[0,7,5,12,2,9,7,11,0,7,5,12,7,11,0,7],notes:[
  4,7,12,rest,16,14,12,7, 9,rest,12,9,5,rest,4,5,
  6,9,14,rest,18,16,14,9, 11,14,16,14,11,rest,7,rest,
  4,7,12,rest,16,19,16,12, 14,12,9,rest,5,9,12,9,
  11,rest,14,11,7,9,11,14, 12,rest,7,4,0,rest,rest,rest
 ]},
 {title:'Pinecone Waltz',pulse:3,voice:'sine',length:.85,bass:[5,12,0,7,2,9,7,11,5,12,0,4,7,11,0,7],notes:[
  9,rest,12,17,16,14, 12,rest,7,4,rest,7,
  6,rest,9,14,16,18, 19,rest,rest,14,11,7,
  9,rest,12,17,21,17, 16,rest,12,7,rest,4,
  11,rest,14,19,16,14, 12,rest,rest,rest,7,4
 ]},
 {title:'Rocket Arcade',length:.22,bass:[0,0,8,8,3,3,10,7,0,0,5,5,8,7,0,0],notes:[
  12,rest,12,15,19,12,rest,19, 20,19,15,rest,12,15,rest,12,
  10,15,19,22,rest,19,15,10, 17,rest,17,14,11,14,19,rest,
  12,24,rest,19,15,12,15,19, 17,rest,12,17,20,17,12,8,
  15,20,24,20,19,14,11,7, 12,rest,19,15,12,rest,rest,rest
 ]}
]
const music=scores.map(song=>song.title)
function transport(button){
 if(button===1){playing=!playing;return}
 track=(track+button-1+music.length)%music.length
 beat=0
}
function playStep(){
 if(!playing)return
 const {notes,bass,pulse=4,voice='triangle',length=.54}=scores[track]
 const n=notes[beat%notes.length]
 if(n!==rest)tone(220*2**(n/12),length,0,voice,true)
 if(beat%pulse===0){
  const root=bass?bass[(beat/pulse)%bass.length]:n
  tone(110*2**(root/12),.8,0,'sine',true)
 }
 beat++;refresh=true
}
setInterval(playStep,235)
function player(){
 if(!page){bar('Songs',null,null,playing?'Playing':null,()=>page=1);music.forEach((s,j)=>row(65+j*60,s,'iPhone Sessions',()=>{track=j;beat=0;playing=true;page=1}));return}
 bar(music[track],'Songs',()=>page=0);landscape(track,65,300+extra)
 box(0,365+extra,320,115,grad(365+extra,115,'#60636a','#101114'))
 box(15,379+extra,290,4,'#888');box(15,379+extra,290*(beat%256)/256,4,'white')
 ;['◀◀',playing?'Ⅱ':'▶','▶▶'].forEach((s,j)=>{txt(s,65+j*95,427+extra,28);target(18+j*95,392+extra,94,74,()=>transport(j))})
}
function switchRow(y,label,on,fn){
 if(flat){
  box(0,y,320,58,'white');txt(label,15,y+30,15,'#111',400,'left')
  box(258,y+16,46,27,on?'#4cd964':'#ddd',14);dot(on?290:272,y+29.5,12,'white')
  target(0,y,320,59,fn);return
 }
 box(0,y,320,58,'white')
 txt(label,15,y+30,18,'#171717',600,'left')
 box(218,y+15,86,30,on?grad(y+15,30,'#1446aa','#579ded'):grad(y+15,30,'#999','#eee'),15)
 txt(on?'ON':'OFF',on?246:273,y+31,15,on?'white':'#555')
 box(on?274:219,y+16,29,28,grad(y+16,28,'#eee','#fff','#ccc'),14)
 target(0,y,320,59,fn)
}
function quietSettings(){
 if(page===1){
  bar('Notifications','Settings',()=>page=0)
  row(65,'Do Not Disturb',quiet.scheduled?'Scheduled':'Schedule',()=>page=2)
  return
 }
 bar('Do Not Disturb',flat?'Settings':'Back',()=>page=flat?0:1)
 if(flat){switchRow(65,'Manual',dnd(),toggleQuiet);switchRow(124,'Scheduled',quiet.scheduled,toggleSchedule)}
 else switchRow(65,'Scheduled',quiet.scheduled,toggleSchedule)
 function toggleSchedule(){
  quiet.scheduled=!quiet.scheduled;quiet.until=0;quiet.manual=false;save()
 }
 if(quiet.scheduled){
  for(const [i,key] of ['from','to'].entries()){
   const m=quiet[key],y=(flat?187:137)+i*83
   box(0,y,320,82,'white')
   txt(i?'To':'From',14,y+41,17,'#20252c',600,'left')
   txt((Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m<720?' AM':' PM'),111,y+41,17,'#264674')
   for(const [j,step] of [-60,60,-1,1].entries()){
    btn(164+j%2*77,y+5+Math.floor(j/2)*37,72,35,(step<0?'−':'+')+(j<2?' hour':' min'),()=>{
     quiet[key]=(quiet[key]+step+1440)%1440;quiet.until=0;save()
    },blue,14)
   }
  }
 }
 txt('While locked, messages and reminders',160,flat?387:337,15,'#41516b')
 txt('arrive silently in Notification Center.',160,flat?407:357,15,'#41516b')
}

const bookmarks=[
 {title:'iPhone',body:'A phone, a widescreen iPod, and an internet communicator. Introduced in 2007.'},
 {title:'Seattle',body:'Explore the waterfront, Pike Place Market and the ferries of Puget Sound.'},
 {title:'Music',body:'Open '+apps[15]+' to listen to '+music.length+' original instrumental loops.'},
 {title:'Fun',match:/\bfun\b/i,subtitle:'Seattle adventures for age 7',activities:[
  ['Ferry detective','On the waterfront, spot a ferry, a gull and a boat smaller than the ferry.'],
  ['Build a tiny Seattle','Build downtown with blocks. Can you make the Space Needle the tallest?'],
  ['Rainy-day safari','Find a leaf holding a raindrop and a puddle reflecting the sky.']
 ]},
 {title:"Misha's Camp",match:/\b(misha|camp)\b/i,subtitle:'Your summer at Pinecone Lake, Misha!',activities:[
  ['Morning • Map the woods','Join the Otter Crew. Draw a trail from your tent to the secret treehouse.'],
  ['Afternoon • Boat race','Build a twig raft. Give it a name and race it across the splash pool.'],
  ['Evening • Campfire tales','Earn a story badge! What did the otter find inside the moon?']
 ]}
]
function visitBookmark(title){
 blur();input=title;page=1
}
function adventurePage(entry){
 const camp=entry.title==="Misha's Camp"
 const ink=camp?'#164b40':'#133e67',paper=camp?'#fff8e6':'#f2faff'
 const height=Math.min(154,116+extra*.28)
 box(0,110,320,370+extra,paper)
 c.save();c.translate(0,110)
 box(0,0,320,height,grad(0,height,camp?'#ffbe78':'#83d5f0','#ffefd1'))
 dot(268,30,17,'#fff7c4')
 txt(entry.title,16,27,26,ink,800,'left',221)
 txt(entry.subtitle,17,46,14,ink,600,'left',250)
 c.translate(0,height-104)
 path('M0 85L52 68 88 80 135 65 173 77 237 50 320 83V104H0Z',camp?'#80987a':'#78a7be')
 path('M211 61L237 50 270 63 240 58 234 62 228 58Z','#fff9e9')
 box(0,84,320,20,camp?'#5ba5a2':'#268db0')
 for(let j=0;j<17;j++)box(j*47%310,87+j*7%16,10+j%5,1,'#ffffff80')
 if(camp){
  path('M0 77Q56 74 132 89T320 81V104H0Z',ink)
  for(const x of [10,31,127,266,293,314]){
   c.save();c.translate(x,94);c.scale(1,x%2?.9:.62)
   path('M0 -52L-11 -27H-6L-16 -10H-3V0H3V-10H16L6 -27H11Z',ink)
   c.restore()
  }
  path('M43 97L69 63H91L115 97Z','#e57c32')
  path('M43 97L69 63 91 97Z','#ffcf56')
  path('M58 97L69 76 78 97Z',ink)
 }else{
  c.save();c.translate(0,10);c.scale(1,.88)
  path('M32 86L46 58 41 52H55L50 58 64 86H59L48 65 37 86ZM34 52L48 47 62 52ZM47 49V37H49V49Z',ink)
  c.restore()
  for(let j=0;j<10;j++)box(71+12*j,84-(j*7%19+4),11,j*7%19+4,ink)
  path('M195 87H300L290 96H205Z',ink)
  box(205,77,85,10,'white');box(218,71,59,6,'white')
  for(let j=0;j<10;j++)box(209+j*8,80,5,4,ink)
  box(244,65,8,7,'#ec6248')
 }
 c.restore()
 const top=110+height,step=Math.min(94,70+(extra-height+116)/3)
 entry.activities.forEach(([title,body],j)=>{
  const y=top+j*step
  if(j)box(16,y,288,1,ink+'30')
  txt(title,16,y+16,16,ink,700,'left',288)
  wrap(body,286,14).forEach((line,k)=>txt(line,16,y+36+k*16,14,'#273d46',400,'left',288))
 })
 const next=camp?'Fun':"Misha's Camp",y=top+3*step
 box(0,y,320,44,ink)
 txt(camp?'Explore Seattle with Fun  ›':"Visit Misha's Camp  ›",160,y+22,15)
 target(0,y,320,44,()=>visitBookmark(next))
}
function safari(){
 bar('Safari',page?'Back':null,()=>{blur();page=0;input=''},'Go',submit)
 box(6,70,308,32,'white',15)
 txt((input||'Search local pages')+(focus?'|':''),16,87,16,'#345',400,'left',280)
 target(0,65,320,43,()=>edit(input))
 if(!page){
  bookmarks.forEach(({title},j)=>row(111+j*59,title,'Offline bookmark',()=>visitBookmark(title)))
  return
 }
 const entry=bookmarks.find(b=>b.match?.test(input))||
  bookmarks.find(b=>input.toLowerCase().includes(b.title.toLowerCase()))
 if(entry?.activities)return adventurePage(entry)
 box(0,110,320,370+extra,'white')
 txt(input,160,145,28,'#333')
 landscape(bookmarks.indexOf(entry)+1,179,174)
 wrap(entry?.body||"No matching offline page. Try iPhone, Seattle, Music, Fun or Misha's Camp.",273).forEach((s,j)=>txt(s,20,380+j*22,16,'#222',400,'left'))
}
function orca(t){
 box(0,0,320,300,grad(0,171,'#5097ca','#ffe0ae'))
 dot(245,67,28,'#fff5c5')
 path('M0 160V113L64 79 106 109 179 58 265 123 320 95V165Z','#6489a1')
 path('M139 86L179 58 222 91 186 78 176 85 164 76Z','#ffefe2')
 path('M0 162V121Q68 125 137 153Q230 148 320 119V162Z','#26485b')
 box(0,160,320,140,grad(160,140,'#439eaf','#092f50'))
 for(let j=0;j<44;j++)box(240+Math.sin(j*92+t)*j,160+j*2,13,1,'#ffeac388')
 for(let j=0;j<64;j++)box((j*73+350-t*16)%350-30,163+j*37%134,15,1,'#adf1ff77')
 // Two breaths, then a deeper dive. The tail follows the head with a delay.
 const pulse=(at,width)=>Math.exp(-(((t-at)/width)**2))
 const dive=pulse(8.25,1.05),rise=pulse(6.35,1.08)
 const x=45*t-83,y=246-31*pulse(3,1.05)-43*rise+27*pulse(9.65,.85)
 const pitch=.22*(t-3)*pulse(3,1.35)-.28*pulse(5.4,.7)+.58*dive
 const tail=12*rise-7*pulse(8.65,.82)-5*Math.sin(t*4)
 c.save();box(0,0,320,224,'#0000');c.clip()
 c.translate(x,y);c.rotate(pitch)
 // Taper the peduncle into a pair of horizontal flukes. As the whale
 // rolls away, the foreshortened far lobe and central notch come into view.
 path(`M-40 -12 Q-69 -4 -94 ${tail-5} L-94 ${tail+5} Q-68 5 -38 13Z`,'#0b1822')
 c.save();c.translate(-93,tail)
 c.rotate(.14*Math.sin(4*t)+.86*dive)
 c.scale(1,.26+.74*pulse(8.45,1.25))
 path('M4 0 C3 -13 -7 -29 -24 -34 Q-17 -22 -20 -11 Q-21 -4 -16 0 Q-21 4 -20 11 Q-17 22 -24 34 C-7 29 3 13 4 0Z',grad(-34,68,'#345261','#08151f','#142b38'))
 line('M-23 -33Q-5 -25 3 -3M3 3Q-5 25 -23 33','#536c78',1)
 c.restore()
 // Rounded melon, tall dorsal fin, and pale saddle immediately behind it.
 path('M-61 -5Q-41 -14 -21 -18C-14 -20 -20 -50 -21 -61Q-18 -66 -11 -51L2 -21C37 -23 67 -19 73 -3C80 15 53 23 20 22Q-9 21 -61 7Z',grad(-22,43,'#203341','#060d15','#102332'))
 path('M-49 -9Q-34 -16 -21 -17Q-15 -16 -12 -9Q-22 -15 -38 -6Z','#97aab2')
 path('M-45 8Q-26 10 -17 1Q-13 -1 -11 10Q13 24 39 12Q52 5 73 3C68 19 39 24 12 21Q-6 20 -45 8Z','#f0f6ed')
 path('M31 -6C37 -16 50 -15 54 -9Q44 -3 31 -6Z','#fffdf1')
 dot(56,-4,1.7,'#03070c');dot(56.5,-4.5,.55,'#cadfea')
 line('M53 6Q66 6 73 2','#23303a',1)
 path('M26 9C12 12 -2 26 1 34C9 45 35 27 38 12Q35 7 26 9Z','#07131d')
 c.restore()
 const wake=x-95*dive
 for(let j=0;j<13;j++)box(wake-75+j*10,224+2*Math.sin(5*t+j),14,1.6,'#c6f2fa')
 // Droplets fall from the raised flukes.
 const tipX=x-93*Math.cos(pitch)-tail*Math.sin(pitch)
 const tipY=y-93*Math.sin(pitch)+tail*Math.cos(pitch)
 for(let j=0;j<18;j++){
  const age=(t*1.5+j*.137)%1,fall=tipY+12+90*age*age
  if(fall<224)dot(tipX-12+22*Math.sin(j*7)-age*11,fall,1-age*.65,'#dcfaffcc')
 }
}
function rocket(t){
 box(0,0,320,300,grad(0,300,'#100f36','#422477','#cf6381'))
 for(let j=0;j<90;j++)dot(j*137%320,(j*51+t*(25+10*(j%3)))%300,.6+j%3*.42,'#fff9d9')
 c.save();c.translate(260,t*38-80);c.rotate(-.34)
 dot(0,0,44,grad(-44,88,'#ffefa6','#ef835f','#aa4361'))
 line('M-71 0C-72 22 72 22 71 0M-71 0Q-71 -8 -42 -10M71 0Q71 -8 42 -10','#ffdcaa',6)
 c.restore()
 c.save();c.translate(132+42*Math.sin(t*Math.PI/6),154+15*Math.sin(t*Math.PI/3))
 c.rotate(.2*Math.cos(t*Math.PI/6))
 path('M-14 32Q-15 55 0 '+(82+7*Math.sin(17*t))+'Q15 55 14 32Z','#ff772c')
 path('M-8 33L0 66 8 33Z','#fff6a0')
 path('M-15 0Q-37 19 -34 49L0 26 34 49Q37 19 15 0Z','#ee4747')
 path('M-16 34Q-30 -24 0 -61Q30 -24 16 34Z','#e0edf6')
 path('M-16 -33Q-11 -49 0 -61Q11 -49 16 -33Z','#ff5145')
 dot(0,-8,14,'#36537c');dot(0,-8,10,'#41c5ec');dot(-3,-12,3,'white')
 c.restore()
}
function fireflies(t){
 box(0,0,320,300,grad(0,235,'#0f193d','#404889','#ef9470'))
 dot(89,57,23,'#fff5cd')
 for(let j=0;j<45;j++)dot(j*59%320,j*43%130,1,'#fffd')
 for(let j=0;j<16;j++){
  c.save();c.translate(j*22,244);c.scale(1,1+.52*Math.cos(j*1.6))
  path('M0 -150L-26 -70H-15L-39 -17H-5V0H5V-17H39L15 -70H26Z',j%2?'#142941':'#1a3950')
  c.restore()
 }
 box(0,222,320,78,'#102438')
 path('M122 245L175 151H248L306 245Z','#cb6836')
 path('M122 245L175 151 228 245Z','#ffbb56')
 path('M151 245L175 184 199 245Z','#fff4a1')
 for(let j=0;j<26;j++){
  const phase=j*71+t*Math.PI/6,x=j*57%320+21*Math.sin(phase),y=112+j*47%165+18*Math.cos(2*phase)
  c.globalAlpha=.55+.45*Math.sin(phase*3)
  dot(x,y,8,'#faff6622');dot(x,y,4,'#eeff7744');dot(x,y,1.8,'#ffffad')
 }
 c.globalAlpha=1
}
const clips=[
 ['Sunset on the Sound'],['Moonrise'],['Golden Hour'],
 ['Orca on the Sound',orca],['Rocket to Saturn',rocket],['Camp Fireflies',fireflies]
]
let clipStart=0
function videos(){
 bar(apps[app],page?apps[app]:null,()=>page=0)
 if(!page){
  const h=Math.min(70,Math.floor((screenHeight-65)/clips.length))
  clips.forEach(([title,animate],j)=>row(65+j*h,title,(animate?'Animation':'Landscape')+' • Tap to play',()=>{
   page=j+1;clipStart=performance.now()
  },h))
  return
 }
 const [title,animate]=clips[page-1]
 txt(title,160,82,16,'#203448')
 if(animate){
  c.save();box(0,100,320,300,'black');c.clip();c.translate(0,100)
  animate((performance.now()-clipStart)%12000/1000)
  c.restore()
 }else{
  landscape(page,100,300);dot(110+70*Math.sin(Date.now()/2200),167,8,'#fff9')
 }
 btn(80,410,160,45,'Stop',()=>page=0)
}
function other(){
 switch(app){
 case 4:case 28:videos();break
 case 5:stocks.draw(input,focus);break
 case 6:maps.draw(input,focus);break
 case 7:weatherApp();break
 case 11:
 if(page===6)return wallpapers.draw()
 if(page===5)return chooseTone(false)
 if(page===4){
  bar('Sounds','Settings',()=>{stopPreview();page=0})
  row(65,'Ringer',silent?'Silent':'On',()=>hardware('mute'))
  row(124,'Ringtone',ringtone,()=>{page=5;previewTone(ringtone)})
  row(183,'Text Tone',flat?'Note':'Tri-tone',()=>previewTone(flat?'note':'TriTone'))
  row(242,'Lock Sound','Preview',()=>previewTone(flat?'lock':'vLock'))
  row(301,'Keyboard Click','Preview',()=>previewTone(flat?'Tock':'vTock'))
  row(360,'Test Call','Simulate an incoming call',()=>beginRing(false))
  break
 }
 if(flat&&page===3){quietSettings();break}
 if(flat&&!page){
  if(iosMajor>=16)txt('Settings',16,52,28,'#101014',700,'left')
  else bar('Settings')
  function setting(y,title,value,color,glyph,fn){
   if(iosMajor>=16){
    if(y===82||y===235||y===345)box(6,y,308,y===235?86:129,'white',liquid?21:11)
    if(y!==168&&y!==278&&y!==431)box(47,y+42.5,258,.5,'#d0d0d5')
   }else{box(0,y,320,43,'white');box(47,y+42.5,273,.5,'#ccc')}
   box(13,y+9,25,25,color,5);if(liquid)rim(13,y+9,25,25,5)
   if(iosMajor>=16&&(y===125||y===168))symbol(y===125?'wifi':'bluetooth',25.5,y+22,'white',17)
   else txt(glyph,25.5,y+22,18,'white',400)
   txt(title,49,y+22,15,'#111',400,'left',172)
   txt(value,288,y+22,14,'#888',400,'right',title==='About'?145:65)
   txt('›',302,y+21,24,'#bbb',400);target(0,y,320,43,fn)
  }
  setting(82,'Airplane Mode',airplane?'On':'Off','#ff9500','✈',toggleAirplane)
  setting(125,'Wi-Fi',wifi?'On':'Off','#007aff','◔',()=>wifi=!wifi)
  setting(168,'Bluetooth',bluetooth?'On':'Off','#007aff','ᛒ',()=>bluetooth=!bluetooth)
  setting(235,iosMajor>=15?'Focus':'Do Not Disturb',dnd()?'On':'Off','#5856d6','☾',()=>page=3)
  setting(278,iosMajor>=16?'Sounds & Haptics':'Sounds',silent?'Silent':'On','#ff2959','♪',()=>page=4)
  setting(345,'About',version+'  •  '+capacity+' GB','#888','⚙',()=>notify(model+'  •  Model '+serial))
  setting(431,'Wallpaper','','#28b6a5','▧',()=>page=6)
  setting(388,'Display & Brightness',Math.round(brightness*100)+'%','#007aff','☀',()=>brightness=brightness<=.5?1:brightness-.25)
  break
 }
 if(ios6&&page){quietSettings();break}
 bar('Settings');row(65,'Wi-Fi',wifi?'On':'Off',()=>wifi=!wifi);row(124,'Sounds',silent?'Silent':'Ringer on',()=>page=4);row(183,'Brightness',Math.round(brightness*100)+'%',()=>brightness=brightness<=.5?1:brightness-.25);row(242,'About',version+'  •  '+capacity+' GB',()=>notify(model+'  •  Model '+serial))
 if(ios6){
  switchRow(301,'Do Not Disturb',dnd(),toggleQuiet)
  row(360,'Notifications','Do Not Disturb schedule',()=>page=1)
 }
 row(ios6?419:301,'Wallpaper',early?'Lock Screen':'Lock Screen and Home Screen',()=>page=6)
 break
 case 13:mail.draw(focus);break
 case 14:safari();break
 }
}
let download=null,heading=0,roll=5,degrees=20,memoStart=0,memoDuration=0,playStart=0
function store(){
 bar('App Store')
 box(0,65,320,415+extra,'white')
 box(0,65,320,46,flat?'#007aff':grad(65,46,'#495b78','#172941'))
 txt(page<0&&removed.length?'Apple Apps':'Featured',14,88,20,'white',700,'left');if(!removed.length)txt('Local demos',302,88,13,'#c7d9ee',500,'right')
 if(removed.length){
  const restoring=page<0
  btn(185,70,126,35,restoring?'Featured':'Restore Apps',()=>page=restoring?0:-1,blue,14)
  if(restoring){
   const start=(-page-1)*6
   removed.slice(start,start+6).forEach((id,j)=>{
    const y=115+54*j
    c.save();c.translate(12,y+4);c.scale(.77,.77);icon(id,0,0,now);c.restore()
    txt(apps[id],68,y+26,17,'#14233b',500,'left')
    btn(219,y+8,90,35,download?.id===id?'Loading…':'Restore',()=>{
     if(!download){download={id,start:Date.now()};page=-1}
    },blue,14)
   })
   if(start)btn(12,440,100,34,'Previous',()=>page++)
   if(start+6<removed.length)btn(205,440,100,34,'Next',()=>page--)
   return
  }
 }
 catalog.forEach((id,j)=>{
 let y=111+79*j
 icon(id,10,y+10,now)
 txt(apps[id],78,y+26,18,'#14233b',700,'left')
 txt([four?'LED flashlight':'Screen flashlight','Roll a die','Temperature','One octave'][j],78,y+50,13,'#657489',400,'left')
 box(0,y+78,320,1,'#ccd3db')
 if(download?.id===id){
 txt('Loading…',265,y+30,13,'#334967')
 box(226,y+46,78,7,'#c3c9d1',3);box(226,y+46,78*(Date.now()-download.start)/1250,7,'#2083de',3)
 }else if(installed.includes(id))btn(224,y+22,82,34,'OPEN',()=>open(id))
 else btn(224,y+22,82,34,page===id?'INSTALL':'FREE',()=>{
 if(download)return notify('Finishing another download')
 if(page!==id){page=id;return}
 download={id,start:Date.now()};page=0
 },page===id?green:blue,13)
 })
 txt('Hold an icon to rearrange or remove apps.',160,455,13,'#50647b',400)
}
function voiceMemos(){
 bar('Voice Memos')
 box(0,65,320,415+extra,grad(65,415+extra,'#384859','#0e1013'))
 let elapsed=memoStart?Date.now()-memoStart:playStart?Date.now()-playStart:memoDuration
 txt('Simulated recording',160,103,17)
 for(let j=0;j<54;j++){
 let h=4+Math.abs(Math.sin(j*23+elapsed/240)*Math.cos(j/8))*58
 box(26+j*5,208-h,3,2*h,'#8bd3fd')
 }
 txt((elapsed/1000).toFixed(1)+' s',160,305,25)
 btn(25,363,128,52,memoStart?'Stop':'Record',()=>{
 if(memoStart){memoDuration=Date.now()-memoStart;memoStart=0}
 else{playStart=0;memoStart=Date.now()}
 },red)
 btn(167,363,128,52,playStart?'Stop':'Play',()=>{
 if(!memoDuration||memoStart)return notify('Record a sample first')
 playStart=playStart?0:Date.now()
 })
 txt('Demo tones only • No microphone',160,449,14,'#bac9d9')
}
let center=false,centerPage=0,reminderPage=0,editItem=null,delay=0
let siriAnswer='',question='',recognition=null
let score=data.lastScore||0,deadline=0,spot=0
const siriId=41
function dueLabel(r){
 return r.due?new Date(r.due).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'No date'
}
function saveReminder(){
 const item=parseReminder(input)
 if(!item.title){notify('Enter a reminder and a valid time');return}
 if(delay>0)item.due=Date.now()+delay*60000
 else if(editItem&&!item.due&&delay===0)item.due=editItem.due
 if(editItem)Object.assign(editItem,item,{notified:false,done:false,dismissed:false})
 else reminders.unshift(item)
 save();blur();page=reminderPage=0;editItem=null
}
function reminderApp(){
 box(0,20,320,bodyHeight,flat?'#363639':grad(20,bodyHeight,'#514840','#211b19'))
 if(page){
  bar(editItem?'Edit Reminder':'New Reminder','Cancel',()=>{blur();page=0},'Done',saveReminder)
  box(10,84,300,110,'#fffdf4',8)
  wrap(input?input+(focus?'|':''):'What do you need to do?',270).slice(-4).forEach((s,j)=>txt(s,22,106+22*j,16,input?'#222':'#888',400,'left'))
  target(10,84,300,110,()=>edit(input))
  if(focus)btn(224,201,86,29,'Hide',blur)
  txt('Remind me',20,218,16,'white',600,'left')
  const choices=editItem?.due?[0,-1,10,60]:[-1,1,10,60]
  choices.forEach((v,j)=>btn(10+j*76,238,72,38,v===0?'Keep':v===-1?'None':v+' min',()=>delay=v,delay===v?green:blue,13))
  txt('Or include “tomorrow at 9 am” in the text.',160,307,14)
  if(editItem&&!focus)btn(30,382,260,46,'Delete Reminder',()=>{
   reminders=reminders.filter(r=>r!==editItem);save();blur();page=reminderPage=0
  },red)
  return
 }
 function start(r){editItem=r;delay=r?.due?0:-1;page=1;edit(r?.title||'')}
 bar('Reminders',null,null,'+',()=>start(null))
 box(7,74,306,flat?480:390,flat?'#fff':'#fffdf4',7)
 txt('My List',22,100,23,flat?'#ff3b30':'#4a3b32',700,'left')
 txt(reminders.filter(r=>!r.done).length+' left',290,100,14,'#856c58',500,'right')
 if(!reminders.length)txt('Tap + to add a reminder.',160,218,17,'#776d64')
 reminders.slice(reminderPage*6,reminderPage*6+6).forEach((r,j)=>{
  let y=121+j*49
  box(7,y,306,1,'#cdc8b7');box(19,y+13,22,22,'#827a71',4);box(21,y+15,18,18,'#fff',3)
  if(r.done)txt('✓',31,y+23,23,'#42773c')
  txt(r.title,53,y+16,16,r.done?'#999':'#232220',600,'left',240)
  txt(r.done?'Completed':dueLabel(r),53,y+35,12,r.due&&r.due<=Date.now()&&!r.done?'#b02325':'#817569',400,'left')
  target(7,y,44,49,()=>{r.done=!r.done;r.notified=r.done;r.dismissed=false;save()})
  target(51,y,260,49,()=>start(r))
 })
 if(reminderPage)btn(17,421,80,34,'Previous',()=>reminderPage--)
 if(reminders.length>(reminderPage+1)*6)btn(223,421,80,34,'Next',()=>reminderPage++)
}
function checkAlerts(t){
 for(const r of reminders){
  if(!removed.includes(26)&&!r.done&&!r.notified&&r.due&&r.due<=t&&!powerOff){
   r.notified=true;save();refresh=true
   if(locked&&dnd(t))continue
   notify('Reminder: '+r.title,-2);expiry=t+4000
   tone(880,.2);tone(1175,.25,.17)
   if(sleep)sleep=false
  }
 }
 if(deadline&&deadline<=t){
  deadline=0;best=Math.max(score,best);rounds++;data.lastScore=score;save();refresh=true
  tone(660,.25);tone(990,.35,.14)
 }
}
// iOS 5 and 6 use matching recessed widgets directly below the status bar.
const widgetHeight=70,weatherY=26,stocksY=weatherY+widgetHeight+6
function classicWidgets(){
 refreshMarket(()=>refresh=true)
 for(const y of [weatherY,stocksY]){
  box(0,y+1,320,widgetHeight,'#ffffff52',5)
  box(0,y,320,widgetHeight,grad(y,widgetHeight,'#10141cca','#222732d9','#151921db'),5)
 }
 const w=conditionsFor(),today=w.days[0],y=weatherY+widgetHeight/2
 txt(w.label,8,y-9,13,'#ddd',500,'left',119)
 txt(cities[city],8,y+9,18,'white',600,'left',119)
 txt(w.symbol,160,y,43)
 if(today){
  txt('H: '+today.high,211,y-9,13,'white',500,'left',46)
  txt('L: '+today.low,211,y+9,13,'white',500,'left',46)
 }
 txt(w.temp,314,y,34,'white',300,'right',56)
 target(0,weatherY,320,widgetHeight,()=>open(7))
 box(160,stocksY+13,1,44,'#ffffff20')
 for(const [j,i] of [0,2].entries()){
  const [ticker,price,change]=quotes[i],x=j*160
  txt(ticker,x+14,stocksY+27,17,'white',700,'left')
  txt(price,x+146,stocksY+27,17,'white',600,'right')
  txt(stamp(i,true),x+14,stocksY+46,11,'#ddd',500,'left')
  txt((change[0]==='+'?'▲ ':'▼ ')+change.slice(1),x+146,stocksY+46,13,change[0]==='+'?'#8de693':'#ff8888',600,'right')
  target(x,stocksY,160,widgetHeight,()=>{open(5);stocks.select(i)})
 }
}
function notificationCenter(offset=0){
 targets=[]
 const modernCenter=iosMajor>=16
 if(modernCenter){
  shadeGlass(offset)
  lockFace()
  txt('Notification Center',16,268,21,'white',600,'left')
 }else if(flat){
  box(0,-topInset,320,fullHeight,'#151c2cfa')
  box(15,30,290,29,'#ffffff44',5);box(today?15:160,30,145,29,'white',5)
  txt('Today',87,45,13,today?'#111':'white',400);txt('Notifications',232,45,13,today?'white':'#111',400)
  target(15,30,145,35,()=>today=true);target(160,30,145,35,()=>today=false)
  box(141,screenHeight-13,38,4,'#fff9',2)
  target(0,screenHeight-32,320,32,()=>center=false)
  if(today){
   txt(now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),16,103,23,'white',300,'left')
   const w=conditionsFor()
   txt(cities[city]+'   •   '+w.label+'   '+w.temp,16,155,17,'white',400,'left',284)
   target(0,130,320,50,()=>open(7))
   txt('Reminders',16,220,18,'white',500,'left')
   reminders.filter(r=>!r.done).slice(0,6).forEach((r,i)=>txt(r.title,16,260+i*40,15,'white',400,'left',290))
   target(0,195,320,310,()=>open(26))
   return
  }
 }else{
 box(0,20,320,bodyHeight,grad(20,bodyHeight,'#555963','#282c35'))
 for(let j=20;j<screenHeight;j+=4)box(0,j,320,1,'#ffffff09')
 for(let x=0;x<320;x+=4)box(x,20,1,bodyHeight,'#0001')
 classicWidgets()
 }
 const items=[]
 unread.forEach((n,i)=>{
  if(n&&dismissed[i]!==threads[i].length)items.push({label:names[i]+' • Messages',body:threads[i].filter(m=>!m.mine).at(-1).body,
   launch:()=>{open(0);conversation(i)},clear:()=>dismissed[i]=threads[i].length})
 })
 for(const r of reminders)if(r.notified&&!r.done&&!r.dismissed)items.push({label:'Reminders • '+dueLabel(r),body:r.title,
  launch:()=>{open(26);reminderPage=Math.floor(reminders.indexOf(r)/6)},clear:()=>r.dismissed=true})
 centerPage=Math.min(centerPage,Math.max(0,Math.ceil(items.length/4)-1))
 if(!items.length)txt('No New Notifications',160,modernCenter?324:272,modernCenter?14:18,'#ccd1dc')
 items.slice(centerPage*4,centerPage*4+4).forEach((item,j)=>{
  let y=(modernCenter?290:flat?74:stocksY+widgetHeight+6)+j*60
  if(liquid)glass(8,y,304,56,22,'#132138a8',true)
  else box(8,y,304,56,'#0005',5)
  txt(item.label,18,y+16,15,'#fff',700,'left',242);txt(item.body,18,y+37,14,'#e6ebf4',400,'left',242)
  target(8,y,258,56,item.launch)
  dot(289,y+28,12,'#161920');txt('×',289,y+27,19)
  target(267,y,45,56,()=>{item.clear();save()})
 })
 if(centerPage)btn(12,modernCenter?535:416,82,33,'Previous',()=>centerPage--)
 if(items.length>(centerPage+1)*4)btn(226,modernCenter?535:416,82,33,'Next',()=>centerPage++)
 if(flat)return
 box(120,461+extra,80,6,'#bbb',3);target(0,450+extra,320,30,()=>center=false)
}
function stopVoice(){
 if(recognition){const rec=recognition;recognition=null;rec.abort()}
}
async function askSiri(spoken=false){
 const q=input.trim()
 if(!q)return
 stopVoice();blur();question=q;input=''
 const recipient=q.replace(/^(call|text|message) +/i,'').toLowerCase()
 const contact=names.reduce((best,name,i)=>{
  const match=recipient.startsWith(name.toLowerCase())&&(!recipient[name.length]||/[ ,:!?]/.test(recipient[name.length]))
  return match&&name.length>(names[best]?.length||0)?i:best
 },-1)
 if(/^remind me\b/i.test(q)){
  const r=parseReminder(q)
  if(!r.title)siriAnswer='What should I remind you about?'
  else{reminders.unshift(r);save();siriAnswer=(r.due?'I’ll remind you. ':'Added to your list. ')+r.title+(r.due?' • '+dueLabel(r):'')}
 }else if(!/^open /i.test(q)&&/reminders|my list/i.test(q)){
  const pending=reminders.filter(r=>!r.done)
  siriAnswer=pending.length?pending.map(r=>r.title).join(', '):'Your list is empty.'
 }else if(/^open /i.test(q)){
  const id=apps.findIndex(name=>name.toLowerCase()===q.slice(5).replace(/[.?!]$/,'').toLowerCase())
  if(availableApps().includes(id)){open(id);return}
  siriAnswer='I can’t find that app on this iPhone.'
 }else if(contact>=0&&/^call /i.test(q)){open(12);input=names[contact];call=Date.now();return}
 else if(contact>=0&&/^(text|message) /i.test(q)){
  const draft=q.slice(q.toLowerCase().indexOf(names[contact].toLowerCase())+names[contact].length).replace(/^[:, ]+/,'')
  open(0);conversation(contact);edit(draft);return
 }else if(iosMajor>=12&&/\b(flashlight|torch)\b/i.test(q)&&/\b(on|off)\b/i.test(q)){
  torchOn=/\bon\b/i.test(q)
  siriAnswer='The flashlight is '+(torchOn?'on.':'off.')
 }else if(/weather|temperature|forecast/i.test(q)){
  const match=cities.findIndex(name=>q.toLowerCase().includes(name.toLowerCase()))
  const i=match<0?city:match,w=conditionsFor(i)
  siriAnswer='Checking the weather in '+cities[i]+'…'
  await w.pending
  if(app!==siriId||question!==q)return
  siriAnswer=w.days.length?cities[i]+': '+w.label+', '+w.temp+'F. High '+w.days[0].high+', low '+w.days[0].low+'.':'Weather is unavailable right now.'
  refresh=true
 }
 else if(/time/i.test(q))siriAnswer='It’s '+time()+'.'
 else if(/date|day is/i.test(q))siriAnswer=now.toLocaleDateString('en-US',{dateStyle:'full'})
 else if(/play music|play a song/i.test(q)){playing=true;siriAnswer='Playing '+music[track]+'.'}
 else if(/pause|stop music/i.test(q)){playing=false;siriAnswer='Music paused.'}
 else if(/hello|^hi\b|who are you/i.test(q))siriAnswer='Hello, I’m Siri. What can I do for you?'
 else siriAnswer='Try “Remind me to call Alex in 10 minutes”, “Text Maya hello” or “Open Game Center”.'
 if(spoken&&!muted&&!silent&&vol&&globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance){
  const voice=new SpeechSynthesisUtterance(siriAnswer);voice.volume=vol/16;speechSynthesis.speak(voice)
 }
}
function listen(){
 if(recognition){stopVoice();return}
 const Speech=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition
 if(!Speech){siriAnswer='Voice input is unavailable here. Type your request below.';return}
 blur()
 try{
  const rec=recognition=new Speech();rec.lang='en-US'
  rec.onresult=e=>{if(recognition===rec){recognition=null;input=e.results[0][0].transcript;askSiri(true);refresh=true}}
  rec.onerror=()=>{if(recognition===rec){siriAnswer='I couldn’t hear you. Try typing below.';recognition=null;refresh=true}}
  rec.onend=()=>{if(recognition===rec){recognition=null;refresh=true}}
  rec.start()
 }catch{recognition=null;siriAnswer='Please type your request below.'}
}
function siri(){
 box(0,20,320,bodyHeight,grad(20,bodyHeight,'#424651','#181920','#060608'))
 txt('Siri',160,48,21)
 if(question){box(12,72,296,57,'#ffffff17',10);wrap(question,266).slice(0,2).forEach((s,j)=>txt(s,160,91+21*j,16,'#eee',400))}
 wrap(recognition?'Listening…':siriAnswer,280,19).slice(0,6).forEach((s,j)=>txt(s,160,154+j*24,19))
 if(focus){
  const y=screenHeight-265
  box(10,y,240,38,'white',18)
  txt(input?input.slice(-24)+'|':'Type a request',22,y+20,15,input?'#111':'#777',400,'left',218)
  btn(254,y,57,38,'Mic',listen)
  return
 }
 box(12,301,235,38,'#fff',18)
 txt(input?input.slice(-24)+(focus?'|':''):'Type a request',24,320,16,input?'#111':'#777',400,'left',210)
 target(12,301,235,38,()=>{stopVoice();edit(input)})
 btn(251,301,60,38,'Ask',()=>askSiri())
 dot(160,395,40,grad(355,80,'#ddd','#555','#ddd'));dot(160,395,37,'#0a0a10')
 box(152,369,16,32,recognition?'#f4a9ff':grad(369,32,'#eee','#9652ec'),8)
 line('M146 387V393A14 14 0 0 0 174 393V387M160 407V418M149 418H171','#ddd',3)
 target(116,350,88,89,listen)
 txt('Voice may send audio to your browser’s service.',160,458,12,'#ccc',400)
}
function gameCenter(){
 if(flat){box(0,20,320,bodyHeight,grad(20,bodyHeight,'#38afe8','#2d5895'));bar('Game Center')}
 else{box(0,20,320,bodyHeight,grad(20,bodyHeight,'#28674b','#12432e','#082d1c'))
 box(0,20,320,51,grad(20,51,'#bc8351','#5b321b'))
 for(let x=3;x<320;x+=8)box(x,65,5,1,'#f0c493')
 txt('Game Center',160,44,22,'#fff2c0')}
 if(deadline){
  txt('Score  '+score,78,98,20);txt(Math.ceil((deadline-Date.now())/1000)+' s',250,98,20)
  const x=60+spot%3*100,y=168+Math.floor(spot/3)*118
  dot(x,y,39,'#0a2319');dot(x,y-3,37,grad(y-40,74,'#ffeb91','#ce8216'));txt('★',x,y-2,42,'#fff')
  target(x-40,y-43,80,80,()=>{if(Date.now()<deadline){score++;spot=(spot+1+Math.floor(Math.random()*8))%9;tone(540+score*12)}})
  return
 }
 txt('Star Tap',160,111,29,'#ffe6a1')
 txt('Tap as many stars as you can in 15 seconds.',160,147,14)
 btn(61,173,198,46,rounds?'Play Again':'Play',()=>{score=0;spot=4;deadline=Date.now()+15000},green,20)
 txt(rounds?'Last score  '+score+'     Best  '+best:'Local leaderboard',160,246,16)
 if(!page){
  const players=[['You',best],['Alex',12],['Maya',18],['Ben',8]].sort((a,b)=>b[1]-a[1])
  players.forEach(([n,s],j)=>{box(18,269+j*33,284,32,'#0003');txt((j+1)+'     '+n,33,286+j*33,16,n==='You'?'#ffda73':'white',600,'left');txt(s,280,286+j*33)})
 }else{
  ;[[1,'First star'],[10,'Double digits'],[20,'Star collector']].forEach(([n,label],j)=>txt((best>=n?'★  ':'☆  ')+label+'  •  '+n,160,288+j*42,18,best>=n?'#ffda73':'#bbb'))
 }
 btn(13,421,143,44,'Leaderboard',()=>page=0,page?blue:green)
 btn(164,421,143,44,'Achievements',()=>page=1,page?green:blue)
}

let controls=false,today=false,airplane=false,bluetooth=false,portrait=false
let mobileData=true,wifiBeforeFlight=false
function toggleAirplane(){
 if(!airplane){wifiBeforeFlight=wifi;wifi=false}
 else wifi=wifi||wifiBeforeFlight
 airplane=!airplane
}
function toggleData(){
 if(airplane){toggleAirplane();mobileData=true}
 else mobileData=!mobileData
}
function modernControls(){
 targets=[]
 shadeGlass()
 target(0,0,320,screenHeight,()=>controls=false)
 const circles=iosMajor>=18
 const left=circles?23:16,step=circles?68:74,side=step-8,top=circles?91:74
 const mid=left+side/2,wide=side+step
 function panel(x,y,w,h,on=false){
  if(liquid)glass(x,y,w,h,Math.min(29,h/2),on?'#fffffff0':'#18213893',true)
  else box(x,y,w,h,on?'#fff':'#151724a8',circles?24:16)
 }
 function button(j,k,name,fn,on=false){
  const x=mid+j*step,y=top+k*step+side/2
  proportional(x,()=>{
   if(circles&&!liquid)dot(x,y,side/2,on?'white':'#151724a8')
   else panel(x-side/2,y-side/2,side,side,on)
  })
  symbol(name,x,y,on?'#087aff':'white',26)
  target(x-side/2,y-side/2,side,side,fn)
 }
 txt(airplane?'Airplane Mode':wifi?'AT&T   Wi-Fi':mobileData?'AT&T   '+cellular:'AT&T',left,top-20,12,'white',500,'left')
 txt('100%',left+wide*2+8,top-20,12,'white',500,'right')
 panel(left,top,wide,wide)
 const right=left+2*step
 panel(right,top,wide,wide)
 ;[['✈',airplane,'#ff9500',toggleAirplane],
   ['cell',!airplane&&mobileData,'#34c759',toggleData],
   ['wifi',wifi,'#087fff',()=>wifi=!wifi],
   ['bluetooth',bluetooth,'#087fff',()=>bluetooth=!bluetooth]].forEach(([name,on,color,fn],i)=>{
  const x=left+wide*(i%2?.73:.27),y=top+wide*(i<2?.27:.73)
  dot(x,y,wide*.19,on?color:'#ffffff30')
  if(liquid)proportional(x,()=>rim(x-wide*.19,y-wide*.19,wide*.38,wide*.38,wide*.19))
  symbol(name,x,y)
  target(x-wide*.23,y-wide*.23,wide*.46,wide*.46,fn)
 })
 dot(right+27,top+26,17,'#ffffff23');txt('♫',right+27,top+26,19)
 txt(playing?music[track]:'Not Playing',right+12,top+wide-58,14,'white',600,'left',wide-22)
 ;['◀◀',playing?'Ⅱ':'▶','▶▶'].forEach((label,i)=>{
  const x=right+wide*(i+1)/4,y=top+wide-26
  txt(label,x,y,i===1?21:10)
  target(x-16,y-18,32,36,()=>transport(i))
 })
 button(0,2,'↻',()=>portrait=!portrait,portrait)
 button(1,2,'alarm',()=>open(8,2))
 const fy=top+3*step
 panel(left,fy,wide,side,dnd())
 dot(mid,fy+side/2,19,dnd()?'#6857ca':'#ffffff22')
 symbol('moon',mid,fy+side/2)
 txt(dnd()?'Do Not Disturb':'Focus',left+side,fy+side/2,13,dnd()?'#222':'white',500,'left',step-13)
 target(left,fy,wide,side,toggleQuiet)
 ;[brightness,vol/16].forEach((value,i)=>{
  const x=right+i*step,y=top+2*step
  proportional(x+side/2,()=>{
  c.save()
  if(liquid)glass(x,y,side,wide,side/2,'#19203490',true)
  else box(x,y,side,wide,'#151724aa',circles?side/2:16)
  c.beginPath();c.roundRect(x,y,side,wide,radius(circles?side/2:16));c.clip()
  box(x,y+wide*(1-value),side,wide*value,'white')
  symbol(i?'speaker':'☀',x+side/2,y+wide-28,value<.25?'white':i?'#2284ff':'#ffa000',25)
  c.restore()
  })
  for(let j=0;j<=16;j++)target(x,y+wide*(16-j)/17,side,wide/17,()=>{if(i)vol=j;else brightness=Math.max(.25,j/16)})
 })
 button(0,4,'torch',toggleTorch,torchOn)
 button(1,4,'timer',()=>open(8,1))
 button(2,4,'calculator',()=>open(9))
 button(3,4,'camera',()=>open(3))
}
function modernSearch(){
 paintWall()
 shadeGlass()
 const q=input.trim().toLowerCase()
 const ids=availableApps().filter(id=>apps[id].toLowerCase().includes(q))
 function pane(x,y,w,h){
  if(liquid)glass(x,y,w,h,21,'#ffffff38',true)
  else box(x,y,w,h,'#ffffff34',15)
 }
 txt(q?'Top Hit':'Siri Suggestions',17,73,17,'white',600,'left')
 txt('Cancel',278,73,14,'white',500)
 target(245,50,75,44,()=>open(-1))
 if(!q){
  pane(10,97,300,169)
  ids.slice(0,8).forEach((id,i)=>{
   const x=49+i%4*74,y=133+Math.floor(i/4)*80
   c.save();c.translate(x,y);c.scale(.8,.8);homeIcon(id,-28.5,-28.5);c.restore()
   txt(apps[id],x,y+34,11,'white',500,'center',70)
   target(x-36,y-31,72,77,()=>open(id))
  })
 }else if(ids.length){
  const matches=ids.slice(0,5)
  pane(10,97,300,54*matches.length)
  matches.forEach((id,i)=>{
   const y=124+i*54
   if(i)box(59,y-27,238,.5,'#fff5')
   c.save();c.translate(37,y);c.scale(.62,.62);homeIcon(id,-28.5,-28.5);c.restore()
   txt(apps[id],64,y,16,'white',500,'left')
   txt('App',292,y,12,'#fffd',400,'right')
   target(10,y-27,300,54,()=>open(id))
  })
 }else txt('No Results',160,179,17)
 const y=screenHeight-245
 pane(10,y-20,300,40)
 symbol('search',31,y,'white',17)
 txt(input?input.slice(-26)+(focus?'|':''):'Search',48,y,16,'white',400,'left',224)
 target(10,y-20,300,40,()=>edit(input))
 if(input){
  dot(288,y,9,'#fffd');txt('×',288,y,15,'#424753')
  target(268,y-20,42,40,()=>edit())
 }
}
function panelCenter(){
 if(iosMajor>=16)return modernControls()
 targets=[]
 box(0,-topInset,320,fullHeight,'#161827e8')
 const top=notch?76:48
 target(0,0,320,screenHeight,()=>controls=false)
 const panel=(x,y,w,h)=>box(x,top+y,w,h,'#05071099',16)
 panel(16,0,138,137);panel(166,0,138,137)
 ;[['✈',airplane,'#ff9800',toggleAirplane],
   [cellular,!airplane&&mobileData,'#33cc60',toggleData],
   ['Wi-Fi',wifi,'#147df4',()=>wifi=!wifi],
   ['ᛒ',bluetooth,'#147df4',()=>bluetooth=!bluetooth]].forEach(([title,on,color,fn],j)=>{
   const x=54+j%2*62,y=top+38+Math.floor(j/2)*61
   dot(x,y,25,on?color:'#414350')
   txt(title,x,y, title.length>1?12:21,on?'white':'#c7c7ce')
   target(x-27,y-27,54,54,fn)
 })
 txt(playing?music[track]:'Music',235,top+44,15,'white',600,'center',123)
 ;['◀',playing?'Ⅱ':'▶','▶▶'].forEach((s,j)=>{
  const x=195+40*j
  txt(s,x,top+90,16);target(x-18,top+68,36,46,()=>transport(j))
 })
 ;[['↻',portrait,()=>portrait=!portrait],['☾',dnd(),toggleQuiet]].forEach(([label,on,fn],j)=>{
  const x=16+75*j
  box(x,top+149,63,62,on?'white':'#05071099',15)
  txt(label,x+31,top+180,27,on?'#6857ca':'white')
  target(x,top+149,63,62,fn)
 })
 panel(16,223,138,62);txt('Clock',85,top+254,16);target(16,top+223,138,62,()=>open(8))
 ;[brightness,vol/16].forEach((value,i)=>{
  const x=166+i*75,y=top+149
  c.save()
  box(x,y,63,136,'#05071099',16)
  c.clip()
  box(x,y+136*(1-value),63,136*value,'#fff')
  txt(i?'♪':'☀',x+31,y+109,22,'#85878e');c.restore()
  for(let k=0;k<=16;k++)target(x,y+(16-k)*8,63,8,()=>{if(i)vol=k;else brightness=Math.max(.25,k/16)})
 })
 ;[22,8,9,3].forEach((id,j)=>{
  const x=16+j*75
  if(id===22){
   box(x,top+297,63,63,torchOn?'white':'#05071099',16)
   symbol('torch',x+31,top+328,torchOn?'#087aff':'white',28)
   target(x,top+297,63,63,toggleTorch);return
  }
  proportional(x+31,()=>panel(x,297,63,63));c.save();c.translate(x+13,top+310);c.scale(.65,.65);icon(id,0,0,now);c.restore()
  target(x,top+297,63,63,()=>open(id))
 })
}
function controlCenter(){
 if(recent&&!seven)return panelCenter()
 targets=[]
 box(0,0,320,568,'#0004')
 box(0,286,320,282,grad(286,282,'#e7eaf7f5','#cbd0defa'))
 target(0,0,320,304,()=>controls=false)
 box(142,293,36,4,'#87909e',2)
 const switches=[
  ['✈',airplane,toggleAirplane],
  ['Wi-Fi',wifi,()=>wifi=!wifi],['ᛒ',bluetooth,()=>bluetooth=!bluetooth],
  ['☾',dnd(),toggleQuiet],['↻',portrait,()=>portrait=!portrait]
 ]
 switches.forEach(([label,on,fn],j)=>{
  let x=44+j*58
  dot(x,330,20,on?'white':'#87909e')
  txt(label,x,331,j===1?11:23,on?'#182232':'white',400)
  target(x-23,306,46,48,fn)
 })
 function slider(y,v,fn,left,right){
  txt(left,23,y,15,'#485169');txt(right,296,y,20,'#485169')
  box(46,y,228,2,'#fff');box(46,y,228*v,2,'#657485');dot(46+228*v,y,10,'white')
  for(let j=0;j<=16;j++)target(39+j*14.25,y-15,15,30,()=>fn(j/16))
 }
 slider(374,brightness,v=>brightness=Math.max(.25,v),'☼','☀')
 txt(music[track],160,402,13,'#172031',400)
 ;['◀◀',playing?'Ⅱ':'▶','▶▶'].forEach((v,j)=>{
  txt(v,95+j*65,426,17,'#172031')
  target(66+j*65,412,58,30,()=>transport(j))
 })
 slider(460,vol/16,v=>vol=v*16,'−','+')
 ;[22,8,9,3].forEach((id,j)=>{
  const x=25+j*74
  if(id===22){
   box(x,500,44,44,torchOn?'white':'#87909e',9)
   symbol('torch',x+22,522,torchOn?'#087aff':'white',25)
   target(x-6,490,56,64,toggleTorch);return
  }
  c.save();c.translate(x,500);c.scale(.78,.78);icon(id,0,0,now);c.restore()
  target(x-6,490,56,64,()=>open(id))
 })
}
function newApp(){
 const back=()=>page=0
 bar(apps[app],page?'Back':null,back)
 box(0,65,320,bodyHeight-45,'white')
 if(app===31){
  if(!page){row(65,'The Night Ferry','A short story',()=>page=1);return}
  box(0,65,320,bodyHeight-45,'#fcf6e6');txt('The Night Ferry',160,123,25,'#433931',400)
  wrap('The last ferry left Seattle just after midnight. From the upper deck, June watched the city lights scatter in the wake. Then the fog closed in. Somewhere off the bow, a bell rang twice. Her father had taught her the sound of every buoy in the channel. This one was new.',265,17)
   .forEach((s,j)=>txt(s,25,174+j*25,17,'#433931',400,'left'))
 }else if(app===32){
  txt('Dashboard',16,92,22,'#111',400,'left')
  const stats=[['Steps','6,204','#ff493d'],['Walking + Running Distance','2.8 mi','#ff902e']]
  stats.forEach(([label,value,color],j)=>{
   const y=119+j*166
   box(12,y,296,153,color,8);txt(label,24,y+23,15,'white',500,'left')
   txt(value,24,y+58,30,'white',300,'left')
   for(let n=0;n<24;n++)box(24+n*11.4,y+138,7,-(13+41*Math.sin(n*12+j)**2),'#ffffffab')
   target(12,y,296,153,()=>page=page===j+1?0:j+1)
  })
  txt(page?stats[page-1][0]+' • Today':'Sample activity',160,485,15,'#707070',400)
 }else if(app===33){
  peopleRows(65,59,(name,j,y)=>row(y,name,'FaceTime Video',()=>{open(12,2);input=name;call=Date.now()}))
 }else if(app===34){
  const tips=[notch?'Swipe down from the top right for Control Center.':'Swipe up from the bottom of the display to open Control Center.',notch?'Hold the side button to ask Siri for a reminder.':'Hold the Home button to ask Siri for a reminder.','Hold an icon to move it or tap its removal badge.']
  icon(34,132,127,now)
  wrap(tips[page],256,19).forEach((s,j)=>txt(s,160,230+j*25,19,'#161616',400))
  btn(105,388,110,39,'Next Tip',()=>page=(page+1)%tips.length)
 }else{
  row(65,'iPhone Sessions',playing?'Pause preview':'Play music preview',()=>playing=!playing)
  music.forEach((name,j)=>row(140+j*59,name,playing&&j===track?'Playing':'Preview',()=>{track=j;beat=0;playing=true}))
 }
}
const lights=[false,true,false]
function recentApp(){
 const back=()=>page=0
 bar(apps[app],page?'Back':null,back)
 box(0,65,320,screenHeight-65,'white')
 if(app===36){
  box(0,65,320,screenHeight-65,grad(65,screenHeight-65,'#773e36','#da8555','#344763'))
  txt('My Home',18,114,30,'white',600,'left')
  txt('Favorite Accessories',18,170,17,'white',500,'left')
  ;['Kitchen','Living Room','Bedroom'].forEach((room,j)=>{
   const x=16+98*j
   box(x,198,92,104,lights[j]?'white':'#3d29288f',12)
   dot(x+23,224,11,lights[j]?'#ffb325':'#ccc')
   txt(room,x+9,260,13,lights[j]?'#222':'white',600,'left',75)
   txt(lights[j]?'On':'Off',x+9,282,13,lights[j]?'#676767':'white',400,'left')
   target(x,198,92,104,()=>lights[j]=!lights[j])
  })
 }else if(app===37){
  txt(page?'Documents':'Browse',16,95,26,'#111',700,'left')
  if(!page)row(132,'On My iPhone','Local files',()=>page=1)
  else{
   row(132,'Notes',notes.length+' notes',()=>open(10))
   row(191,'Photos',photos.length+' pictures',()=>open(2))
  }
 }else if(app===38||app===39){
  box(0,65,320,225,'#ece8d9')
  for(let j=0;j<12;j++){box(j*31,65,4,225,'white');box(0,65+j*21,320,4,'white')}
  path('M0 65H75L89 139L53 290H0','#a1dafa')
  const x=154+page*29,y=164+Math.sin(page*2)*57
  dot(x,y,32,'#1689ff30');dot(x,y,11,'white');dot(x,y,8,'#1689ff')
  const items=app===39?originalNames:[model,'AirPods']
  items.forEach((name,j)=>row(290+j*58,name,j===page?'Seattle • Simulated location':'Show on map',()=>page=j,58))
 }else if(app===40){
  txt('My Shortcuts',18,105,26,'#171719',700,'left')
  ;[['New Note','#f49b34',()=>{open(10,1);notes.unshift('');edit()}],['Play Music','#d53970',()=>{playing=true;open(15,1)}],['Take Photo','#3d87cc',()=>open(3)]].forEach(([title,color,fn],j)=>{
   const x=14+j%2*151,y=145+Math.floor(j/2)*112
   box(x,y,140,100,color,14);txt(title,x+14,y+75,16,'white',600,'left');target(x,y,140,100,fn)
  })
 }else{
  txt('Today',16,104,31,'#e9294b',700,'left')
  landscape(3,133,188)
  txt('Pacific Weekly',16,354,22,'#161616',600,'left')
  if(!page)row(378,'A weekend on the Sound','Travel',()=>page=1)
  else wrap('Take the ferry from Seattle at sunset. Watch the city fade into the distance as the Olympic Mountains come into view.',280).forEach((v,i)=>txt(v,16,389+i*20,15,'#333',400,'left'))
 }
}
function extraApp(){
 if(recent&&(app===29||app>=36&&app<=40))return recentApp()
 if(flat&&app>=31&&app<=35)return newApp()
 switch(app){
 case 26:reminderApp();break
 case 27:gameCenter();break
 case 28:other();break
 case 29:
 bar('Newsstand',page?'Back':null,()=>page=0,'Store',()=>open(18))
 box(0,65,320,415+extra,grad(65,415+extra,'#83512f','#c58b56'))
 if(page){landscape(3,80,220);txt('Pacific Weekly',160,335,30);txt('Seattle • Weekend edition',160,379)}
 else{
  for(let y of [220,365])box(0,y,320,14,grad(y,14,'#edc080','#623e22'))
  box(18,87,107,133,'#ffffee');txt('Pacific Weekly',71,105,13,'#204059')
  c.save();c.translate(23,122);c.scale(.3,.23);landscape(3,0,400);c.restore()
  target(18,87,107,133,()=>page=1)
 }break
 case 30:{
  box(0,20,320,bodyHeight,grad(20,bodyHeight,'#474950','#16171b'))
  bar(apps[30],page?'Back':null,()=>page=0)
  const passes=[['Pacific Air','SEA   ✈   SFO','Gate C12     Seat 14A','#196d9a'],['Market Coffee','Coffee Card','Balance   $12.50','#347948'],['Grand Cinema','Evening Show','Screen 2     Row F','#aa462b']]
  passes.forEach(([name,title,detail,color],j)=>{
   if(page&&page!==j+1)return
   const y=page?90:90+j*134
   box(12,y,296,page?408:173,color,12)
   txt(name,30,y+28,18,'white',700,'left')
   txt(title,160,y+72,27);txt(detail,160,y+107,16)
   if(page){
    box(35,y+201,250,122,'white',8)
    for(let x=48;x<270;x+=5)box(x,y+217,1+(x*j+x*x)%4,88,'black')
    txt('Sample pass',160,y+362,14)
   }
   target(12,y,296,173,()=>page=j+1)
  })
  break
 }
 case 42:{
  if(iosMajor>=16)return modernSearch()
  if(year===2009){
   box(0,20,320,460,grad(20,460,'#1e242d','#495869'))
   box(0,20,320,46,grad(20,46,'#cdd6de','#7b8ba2'))
   box(8,27,304,31,'white',16)
   txt(input?input+(focus?'|':''):'Search iPhone',24,43,16,input?'#111':'#777',400,'left',268)
   target(8,27,304,31,()=>edit(input))
   const q=input.trim().toLowerCase()
   if(q){
    const results=availableApps().filter(id=>apps[id].toLowerCase().includes(q)).map(id=>[apps[id],()=>open(id)])
    names.forEach((n,j)=>{if(n.toLowerCase().includes(q))results.push([n,()=>open(16,j+1)])})
    notes.forEach((n,j)=>{if(n.toLowerCase().includes(q))results.push([n,()=>open(10,j+1)])})
    results.slice(0,focus?4:8).forEach(([label,fn],j)=>row(66+j*49,label,'',fn,49))
    if(!results.length)txt('No Results',160,130,16)
   }
   break
  }
  const scale=pixelScale,width=320/scale
  proportional(0,()=>{
   bar('Search','Cancel',()=>open(-1),null,null,width)
   box(14,76,292,37,'white',11)
   txt(input?input+(focus?'|':''):'Search apps',25,95,17,'#222',400,'left',width-54)
   target(14*scale,76,320-28*scale,37,()=>edit(input))
   const matches=availableApps().filter(i=>apps[i].toLowerCase().includes(input.trim().toLowerCase()))
   matches.slice(0,5).forEach((id,i)=>row(128+i*55,apps[id],'',()=>open(id),55,width))
   if(!matches.length)txt('No Results',width/2,180,16,'#555')
  })
  break
 }
 case siriId:siri();break
 case 16:
 if(!page){
 contactList()
 }else{
 let j=page-1
 bar(names[j],'Contacts',()=>page=0)
 row(65,'Call mobile',contacts[j].phone||'Simulated call',()=>{open(12);input=names[j];call=Date.now()})
 row(124,'Send Message','',()=>{open(0);conversation(j)})
 if(contacts[j].email){
  const y=four?242:183
  box(0,y,320,58,'white')
  txt('Email',15,y+19,16,'#151515',600,'left')
  txt(contacts[j].email,15,y+42,14,'#175caa',400,'left',286)
  if(!removed.includes(13))target(0,y,320,58,()=>{open(13);mail.composeTo(contacts[j].email)})
 }
 if(four)row(183,'FaceTime','Simulated video call',()=>{open(12,2);input=names[j];call=Date.now()})
 }break
 case 17:
 bar(apps[17],null,null,apps[15],()=>open(15))
 music.forEach((s,j)=>row(65+j*60,s,playing&&track===j?'Playing • Tap to pause':'iPhone Sessions • Preview',()=>{
 if(playing&&track===j)playing=false
 else{track=j;beat=0;playing=true}
 }));break
 case 18:store();break
 case 19:
 box(0,20,320,bodyHeight,grad(20,bodyHeight,'#463521','#110c08'))
 dot(160,210,145,'#be9d65');dot(160,210,140,'#131315')
 c.save();c.translate(160,210);c.rotate(-heading*Math.PI/180)
 for(let j=0;j<72;j++){box(-1,-135,2,j%3?6:13,'#ddd');if(j%18===0)txt('NESW'[j/18],0,-101,25,j?'white':'#f33');c.rotate(Math.PI/36)}
 path('M0 -88L-10 0H10','#d22');path('M0 88L-10 0H10','white');dot(0,0,6,'#c9a057');c.restore()
 txt(heading+'°  '+['N','NE','E','SE','S','SW','W','NW'][heading/45],160,390,26)
 btn(20,409,65,43,'−45°',()=>heading=(heading+315)%360)
 btn(235,409,65,43,'+45°',()=>heading=(heading+45)%360)
 txt('Demo heading',160,430,14);break
 case 20:voiceMemos();break
 case 21:folderView();break
 case 22:{
 const on=four?torchOn:page
 box(0,20,320,bodyHeight,on?'white':'#17191e')
 if(four){
  symbol('torch',160,184,on?'#17191e':'white',80)
  txt(on?'Flashlight On':'Flashlight Off',160,265,22,on?'#17191e':'white')
 }
 btn(85,372,150,56,on?'Turn Off':'Turn On',toggleTorch,on?red:green);break
 }
 case 23:
 bar('Dice');box(0,65,320,415+extra,grad(65,415+extra,'#276953','#0a322b'))
 box(70,130,180,180,'white',24)
 for(let j of [[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][roll-1])dot(110+j%3*50,170+Math.floor(j/3)*50,14,'#18202a')
 btn(60,368,200,58,'Roll',()=>{roll=1+Math.floor(Math.random()*6);tone(150,.12)},green);break
 case 24:
 bar('Temperature');txt(degrees+' °C',160,165,48,'#26425a');txt((degrees*1.8+32).toFixed(1)+' °F',160,252,42,'#26425a')
 ;[-10,-1,1,10].forEach((v,j)=>btn(8+77*j,357,73,54,(v>0?'+':'')+v,()=>degrees+=v));break
 case 25:
 bar('Piano');box(0,65,320,415+extra,'#19191a')
 ;[0,2,4,5,7,9,11,12].forEach((n,j)=>btn(40*j,110,40,335,'CDEFGABC'[j],()=>tone(261.63*2**(n/12),1,0,'triangle',true),['#fff','#eee','#888']))
 ;[1,3,null,6,8,10].forEach((n,j)=>{if(n)btn(28+j*40,110,25,191,'',()=>tone(261.63*2**(n/12),1,0,'triangle',true),['#444','#222','#000'])});break
 }
}
let torchOn=false
function toggleTorch(){
 if(four)torchOn=!torchOn
 else page=1-page // Phones before iPhone 4 used the display as a light.
 refresh=true
}
function lockFace(){
 const digits=time().split(' ')[0]
 if(liquid){
  if(locked)captureGlass(true)
  proportional(160,()=>glassTime(digits))
 }else txt(digits,160,114,78,'white',600)
 txt(now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),160,liquid?55:58,17,'white',500)
 if(locked)symbol('lock',160,29,'white',14)
 for(const [i,name] of ['torch','camera'].entries()){
  const x=i?272:48,y=screenHeight-37,on=!i&&torchOn
  proportional(x,()=>{
   if(liquid)glass(x-22,y-22,44,44,22,on?'#fffffff0':'#12182768',true)
   else dot(x,y,21,on?'white':'#13141a77')
  })
  symbol(name,x,y,on?'#111':'white',20)
  target(x-25,y-25,50,50,()=>{
   if(i){locked=false;open(3)}
   else toggleTorch()
  })
 }
 if(locked)txt('Swipe up to open',160,screenHeight-9,11)
 else target(0,screenHeight-12,320,39,()=>center=false)
}
function lockClock(){
 txt(time().split(' ')[0],160,flat?97:61,flat?69:61,'white',flat?200:300)
 txt(now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),160,flat?146:102,17,'white',400)
}
function lock(frame){
 if(shutdown){
  btn(30,400,260,53,'Cancel',()=>shutdown=false)
  box(0,21,320,96,grad(21,96,'#555b','#111d'));box(17,42,286,54,'#101010',13)
  txt('slide to power off',189,69,21,'#ccc',400)
  btn(20+slider,44,68,50,'➜',()=>{},red,30)
  return
 }
 if(!paintWall('lock')){if(flat)wallpaper();else landscape(3,20,bodyHeight)}
 if(flat)box(0,-topInset,320,fullHeight,'#0002')
 if(!recent)return unlock.draw(lockClock,frame)
 if(iosMajor>=16){c.save();lockFace();c.restore();return}
 lockClock()
 txt(notch?'Swipe up to open':'Press home to open',160,screenHeight-36,15,'white',500)
}
// The open Duo keeps a launcher beside the active app. Copy it before
// painting the main display so both panes use the same saved app layout.
export let unfolded=false
export const inner=duo?surface(2670,1878):null
let sideTargets=[]
export function toggleFold(){
 unfolded=!unfolded;refresh=true
 if(unfolded)setPaneSize(inner.canvas.width/2,inner.canvas.height)
 else setPaneSize(...panel)
 return unfolded
}
export function sideTap(x,y){
 if(!unfolded||locked||sleep||shutdown||ringing||editing||controls||center)return
 const item=sideTargets.find(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h)
 if(item){item.fn();refresh=true}
}
function drawLauncher(shadeHeight){
 sideTargets=[]
 inner.fillStyle='#020205';inner.fillRect(0,0,2670,1878)
 if(sleep||shutdown)return
 paintWall()
 box(0,-topInset,320,fullHeight,'#05071a55')
 txt(now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),160,77,16)
 txt(time(),160,144,54,'white',300)
 if(!locked){
  const list=app<0&&pageCount()>1?grid.slice(springPage?0:firstPage,springPage?firstPage:undefined):grid
  const shortcuts=list.slice(0,16)
  shortcuts.forEach((id,j)=>{
   const x=40+80*(j%4),y=240+100*Math.floor(j/4)
   c.save();c.translate(x,y);c.scale(1.09,1.09);homeIcon(id,-28,-28);c.restore()
   txt(folderName(id),x,y+47,12,'white',500,'center',74)
   sideTargets.push({x:x-38,y:y-40,w:76,h:97,fn:()=>open(id)})
  })
 }
 if(shadeHeight>0){
  c.save();c.beginPath();c.rect(0,-topInset,320,shadeHeight);c.clip()
  shadeGlass();c.restore()
 }
 inner.drawImage(c.canvas,0,0,1335,1878)
}
export function draw(drag,rotation){
 if(lightChanged(rotation))refresh=true
 const t=Date.now(),frame=performance.now(),a=Math.min(1,(frame-animation)/245)
 if(lift?.hover!==undefined&&!lift.grouping&&frame-lift.since>=400)moveIcon(null,lift,false)
 if(lift?.dir&&frame-lift.edgeTime>430){
  const next=springPage+lift.dir
  if(next>=0&&next<pageCount()){
   springPage=next;pageShift=0
   moveIcon(null,lift,false)
  }
  lift.edgeTime=frame
 }
 if(pageShift&&Number.isFinite(settleTime)){
  pageShift=settleFrom*(1-Math.min(1,(frame-settleTime)/280))**3
  refresh=true
 }
 if(app===0&&chat>=0&&!drag&&!sleep&&!locked&&(velocity||offset<0||offset>limit)){
  const dt=Math.min(50,Math.max(1,frame-scrollTime))
  scrollTime=frame
  const bound=Math.max(0,Math.min(limit,offset))
  if(bound!==offset){
   velocity=0
   offset=bound+(offset-bound)*Math.exp(-dt/58)
   if(Math.abs(offset-bound)<.35)offset=bound
  }else{
   offset+=velocity*dt;velocity*=Math.exp(-dt/190)
   if(Math.abs(velocity)<.015)velocity=0
  }
  refresh=true
 }
 if(download&&t-download.start>=1250){
 const id=download.id
 if(removed.includes(id))removed.splice(removed.indexOf(id),1)
 else installed.push(id)
 grid.push(id);save();springPage=pageCount()-1
 download=null;refresh=true;tone(880)
 }
 if(!removed.includes(8)&&alarm.due&&t>=alarm.due){
  if(!powerOff&&t-alarm.due<60000)beginRing(true)
  alarm.due=0;save()
 }
 if(ringing&&t>=ringing.until)endRing()
 if(playStart&&t-playStart>=memoDuration){playStart=0;refresh=true}
 if(playStart&&t-last>=50)tone(380+120*Math.sin((t-playStart)/240),.09,0,'sine',true)
 if(ios5)checkAlerts(t)
 for(let p of pending)if(p.due<=t)receive(p)
 if(volumeUntil&&t>=volumeUntil){volumeUntil=0;refresh=true}
 if(banner&&t>expiry){banner='';refresh=true}
 const reveal=unlock.progress(frame)
 if(reveal<1||locked&&!sleep&&!shutdown&&!recent&&unlock.moving&&t-last>=32)refresh=true
 if(!refresh&&a===1&&t-last<(camera.active||editing||download||memoStart||playStart||app===8&&started||(app===4||app===28)&&page||deadline?50:1000))return
 last=t;refresh=a<1||reveal<1;targets=[];now=new Date()
 const pulling=ios5&&drag?.id==='screen'&&drag.moved&&drag.lastY!==undefined&&!locked&&!shutdown
 const height=pulling?Math.max(0,Math.min(bodyHeight,(center?bodyHeight:0)+drag.lastY-drag.y)):0
 const sheetOffset=iosMajor>=16?fullHeight*(height/bodyHeight-1):height-bodyHeight
 if(unfolded)drawLauncher(pulling?fullHeight+sheetOffset:center||controls?fullHeight:0)
 box(0,-topInset,320,fullHeight,'#040507')
 if(!sleep){
 if(reveal<1){
  c.save()
  const scale=1+.55*(1-reveal)**3
  c.translate(160,screenHeight/2);c.scale(scale,scale);c.translate(-160,-screenHeight/2)
 }
 if(locked||shutdown)lock(frame)
 else if(app<0){
  home()
  if(a<1){
   const scale=(1-a)**2
   c.save();c.globalAlpha=1-a*a
   c.drawImage(snapshot.canvas,origin[0]*(1-scale),origin[1]*(1-scale)-topInset*scale,320*scale,fullHeight*scale)
   c.restore()
  }
 }
 else{
 c.save()
 if(a<1){c.drawImage(snapshot.canvas,0,-topInset,320,fullHeight);let s=1-(1-a)**3;c.translate(origin[0]*(1-s),origin[1]*(1-s));c.scale(s,s)}
 box(0,20,320,bodyHeight,flat?'#efeff4':'#c8d1dc')
 listLimit=0
 if(app>=16)extraApp()
 else [messages,calendar,gallery,camera.draw,other,other,other,other,clock,calc.draw,noteApp,other,dial,other,other,player][app]()
 if(focus){
  const top=screenHeight-216
  targets=targets.filter(t=>t.y<top)
  keyboard()
 }
 c.restore()
 }
 if(reveal<1){
  c.restore()
  c.save();c.globalAlpha=(1-reveal)**2
  if(!paintWall('lock')){if(flat)wallpaper();else landscape(3,20,bodyHeight)}
  c.restore()
  unlock.draw(lockClock,frame,reveal)
  targets=[]
 }
 if(app!==3||flat||locked||shutdown)status()
 if(pulling){
  c.save();c.beginPath()
  if(iosMajor>=16)c.rect(0,-topInset,320,fullHeight+sheetOffset)
  else c.rect(0,20,320,bodyHeight)
  c.clip();c.translate(0,sheetOffset)
  notificationCenter(sheetOffset);c.restore();targets=[]
 }else if(center)notificationCenter()
 else if(flat&&banner){
  if(liquid){captureGlass(true);glass(4,0,312,66,23,'#111828d9',true)}
  else box(0,0,320,66,'#202228f5')
  txt(alert===-2?'REMINDERS':alert>=0?'MESSAGES':'IPHONE',12,17,10,'#bbb',500,'left')
  txt(banner,12,41,14,'white',400,'left',296);box(143,60,34,3,'#fff6',2)
  target(0,0,320,66,openAlert)
 }
 else if(banner){box(6,25,308,52,'#102246ee',9);txt(banner,160,52,16,'white',600,'center',292);target(6,25,308,52,openAlert)}
 if(controls)controlCenter()
 if(iosMajor>=16&&(controls||center)&&!pulling)status(true)
 if(volumeUntil&&!shutdown)volumeHUD()
 if(editing){
  if(notch&&!lift){
   box(236,-11,63,26,'#222b',13);txt('Done',267,2,14)
   target(232,-16,78,38,stopEditing)
  }
  drawLift()
 }
 if(deleting!==null)deleteDialog()
 if(ringing)ringDialog()
 if(notch){
  if(island){
   const lit=torchOn&&!controls&&!center&&!shutdown&&!ringing
   const active=!lit&&playing&&app!==15&&!locked&&!controls&&!center&&!ringing&&!shutdown
   proportional(160,()=>{
    c.save()
    if(gen>=18&&!active&&!lit){c.translate(160,0);c.scale(.74,1);c.translate(-160,0)}
    box(active?91:108,-9,active?138:104,29,'black',15)
    dot(197,5,7,'#0a0a11');dot(197,5,4,'#101125');c.restore()
    if(lit)symbol('torch',119,5,'#ffdc78',16)
    if(active){
     txt('♫',107,5,15,'#ff5471')
     for(let i=0;i<5;i++){const h=5+8*Math.abs(Math.sin(beat+i));box(209+i*2.5,5-h/2,1.6,h,'#ff5471',1)}
    }
   })
   if(lit)target(160-52*pixelScale,-9,104*pixelScale,29,toggleTorch)
   if(active)target(160-69*pixelScale,-9,138*pixelScale,29,()=>open(15,1))
  }else if(gen>=13){
   path('M90 -18Q98 -18 98 -11Q98 10 115 10H205Q222 10 222 -11Q222 -18 230 -18Z','#030305')
   dot(114,-5,5,'#161824');dot(114,-5,3,'#0a0c15')
  }else path('M70 -18Q79 -18 79 -11Q79 8 96 8H224Q241 8 241 -11Q241 -18 250 -18Z','#030305')
  if(app>=0||locked||center||controls){
   const dark=locked||center||controls||iosMajor>=16&&(app===3||app===42&&!focus)
   if(!dark)box(0,screenHeight,320,27,focus?'#cfd3d9':'#f7f7fa')
   box(103,screenHeight+15,114,4,dark?'white':'#111',2)
  }
 }
 if(brightness<1)box(0,-topInset,320,fullHeight,'rgba(0,0,0,'+(1-brightness)+')')
 }
 if(unfolded){
  inner.drawImage(c.canvas,1335,0,1335,1878)
  const fold=inner.createLinearGradient(1310,0,1360,0)
  fold.addColorStop(0,'#0000');fold.addColorStop(.48,'#0002');fold.addColorStop(.62,'#fff1');fold.addColorStop(1,'#fff0')
  inner.fillStyle=fold;inner.fillRect(1310,0,50,1878)
 }
 return {silent,torchOn}
}

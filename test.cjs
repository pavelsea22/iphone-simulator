const fs=require('fs'),cp=require('child_process'),assert=require('node:assert/strict')
require('./media.js')
require('./wallpapers.js')
let translations=[],blurSamples=[],shadePositions=[],glassCopies=0,images=[],paints=0,texts=[],elements={},noop=()=>{},clock=Date.now()
Date.now=()=>clock
const epoch=clock;global.performance={now:()=>clock-epoch}
global.localStorage={}
const sampleWeather={current:{temperature_2m:47.2,is_day:0,weather_code:0,time:'2026-12-19T22:00'},
 daily:{time:[19,20,21,22,23].map(d=>'2026-12-'+d),weather_code:[0,3,61,71,95],
 temperature_2m_max:[50,49,45,33,37],temperature_2m_min:[36,33,32,27,31]}}
global.fetch=async()=>({ok:true,json:async()=>sampleWeather})
global.Path2D=class{}
global.requestAnimationFrame=noop
global.innerHeight=900;global.innerWidth=1200;global.devicePixelRatio=2;global.addEventListener=noop
// Invalid hex stops throw in browsers before the first frame can render.
function addColorStop(position,color){
 assert(position>=0&&position<=1)
 if(color.startsWith('#'))assert.match(color,/^#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})$/i)
}
const glyphs=new Map()
global.document={
 createElement:()=>({getContext(){
  let ratio=1
  const stack=[]
  return new Proxy({canvas:this,
   translate(x,y){if(y===407||y===495)translations.push([x,y])},getTransform:()=>({a:1,d:1,e:0,f:0}),scale(x,y){ratio*=x/y},save(){stack.push(ratio)},restore(){ratio=stack.pop()??1},
   drawImage:(img,x,y,w,h)=>{
    if(img?.height===22)blurSamples.push(img.width)
    if(img?.height===347&&w===320&&h===693)shadePositions.push(y)
    if(img?.width===160&&img.height===347)glassCopies++;if(img?.name)images.push(img.name)},fill:()=>paints++,stroke:()=>paints++,measureText:s=>({width:s.length*8}),fillText:t=>{texts.push(String(t));glyphs.set(String(t),ratio)},createLinearGradient:()=>({addColorStop})},{get:(o,k)=>o[k]??noop})}}),
 getElementById:id=>elements[id]??={focus:noop,blur:noop,setPointerCapture:noop,style:{},classList:{toggle:noop}},addEventListener:noop
}
const main=fs.readFileSync('main.js','utf8').replace(/const renderer=.*/, 'const renderer={setSize:noop,setPixelRatio:noop,render(){scene.updateMatrixWorld();camera.updateMatrixWorld()}}')
const bin=fs.existsSync('node_modules/.bin/esbuild')?'node_modules/.bin/esbuild':'node_modules/@esbuild/darwin-arm64/bin/esbuild'
const script=cp.execFileSync(bin,['--bundle','--platform=node','--external:three','--format=cjs'],{maxBuffer:5000000,input:"import {weather} from './weather';import {palette} from './finishes';import {widgets} from './models';import {dnd,open as openApp} from './os';import {reply} from './replies';import {icon,apps} from './display';"+main+'\nglobalThis.simulator={openApp,screenHeight,mapZoom,hold,weather,palette,models,panel,notch,widgets,gen,unlockAudio,dnd,typing,icon,apps,reply,hit,draw,action,hardware,swipe,camera,phone,tick}'}).toString()
new Function('require','noop',script)(require,noop)
let sim=global.simulator;const T=require('three')
// Exercise the real sidebar with browser storage and layout changes.
const {readingList,mountReading}=new Function('module',cp.execFileSync(bin,['reading.js','--bundle','--platform=node','--format=cjs']).toString()+';return module.exports')({})
for(const [name] of sim.models){
 const links=readingList(name)
 assert(links.length>=2&&links.length<=5,name)
 assert.equal(new Set(links.map(row=>row[2])).size,links.length)
 for(const [source,title,url] of links)assert(source&&title&&new URL(url).protocol==='https:',name)
 if(name!=='iPhone 18'){
  assert(links.some(row=>row[2].startsWith('https://www.apple.com/newsroom/')),name)
  assert(links.some(row=>row[2].startsWith('https://support.apple.com/en-us/')),name)
 }
}
{
 const original=global.localStorage,create=document.createElement
 global.localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
 const layout={matches:false,addEventListener(type,fn){this.change=fn}}
 global.matchMedia=()=>layout
 document.createElement=()=>({append:noop})
 const button={setAttribute(k,v){this[k]=v}},list={append:noop}
 const panel={querySelector:s=>s==='button'?button:list}
 mountReading(panel,'iPhone 3GS')
 assert(!list.hidden)
 button.onclick()
 assert(list.hidden&&button['aria-expanded']==='false')
 mountReading(panel,'iPhone 4')
 assert(list.hidden)
 button.onclick()
 layout.matches=true;layout.change()
 assert(list.hidden)
 button.onclick()
 assert(!list.hidden)
 delete global.matchMedia
 global.localStorage=original
 document.createElement=create
}
// Background and gloss alone produce two fills, even for a blank tile.
sim.apps.forEach((label,id)=>{
 paints=0;const before=texts.length
 sim.icon(id,0,0,new Date())
 assert(paints>2||texts.length>before,'Missing artwork for '+label)
})
function check(x,y,z,id){
 const p=new T.Vector3(x,y,z).applyQuaternion(sim.phone.quaternion).project(sim.camera)
 let h=sim.hit({clientX:(p.x+1)*600,clientY:(1-p.y)*450})
 assert.equal(h.id,id,JSON.stringify({x,y,z,h}))
}
check(0,0,5.59,'screen');check(0,-45.7,5.56,'home')
sim.phone.rotation.y=1.2;clock+=1100;sim.tick()
check(-31,33,1,'up');check(-31,21,1,'down');check(-31,44,1,'mute');check(0,0,5.59,'screen')
sim.phone.rotation.set(1.15,0,0);clock+=1100;sim.tick();check(16,58,1,'power')
function draw(){texts=[];clock+=1100;sim.draw()}
function tap(x,y){sim.action(x,y);draw()}
function home(){sim.hardware('home');draw();assert(texts.includes('iPod')||texts.includes('Music'))}
function launch(i){tap(39+i%4*80,i<12?58+Math.floor(i/4)*84:425);assert(!texts.includes('Calculator')||i===9)}
global.Image=class{set src(url){assert(url.startsWith("https://tile.openstreetmap.org/")||url.startsWith("data:image/webp"));this.onload()}}
for(let i=0;i<16;i++){launch(i);home()}
launch(9);tap(39,320);tap(260,320);tap(117,320);tap(260,433);assert(texts.includes('9'));pressKey('=');draw();assert(texts.includes('14'));home()
assert.doesNotMatch(fs.readFileSync('shell.html','utf8'),/<(?:textarea|input)\b|contenteditable/i)
launch(10);tap(277,41);has('return');tap(177,344);pressKey('i');pressKey('Enter');pressKey('A');draw();has('Hi');has('A|');tap(277,41);home()
launch(14);tap(125,85);has('space');tap(48,344);typeText('eattle');tap(270,450);has('Seattle');home()
launch(14);has('Fun');has("Misha's Camp")
tap(80,315);has('Ferry detective');has('Build a tiny Seattle');has('Rainy-day safari')
tap(160,447);has("Misha's Camp");has('Your summer at Pinecone Lake, Misha!')
tap(160,447);has('Fun');tap(40,42);has('Offline bookmark')
tap(80,375);has('Afternoon • Boat race');tap(40,42)
tap(125,85);enter('fun in Seattle');has('Ferry detective')
tap(40,42);tap(125,85);enter('mishas camp');has('Evening • Campfire tales');home()
launch(0);tap(40,92);tap(177,397-53);tap(240,294);has('Hi|');pressKey('Backspace');pressKey('Backspace');typeText('Coffee tomorrow at 2?');tap(277,460);home()
clock+=30000;draw();let state=JSON.parse(localStorage.iphone07)
assert.equal(state.unread[0],1);assert.match(state.threads[0].at(-1).body,/Coffee tomorrow at 2/)
sim.hardware('power');draw();assert.equal(texts.length,0);sim.hardware('home');draw();assert(texts.includes('slide to unlock'));sim.swipe({x:40,y:430},{x:257,y:435},true);draw();assert(texts.includes('iPod'))
function boot(model){
 global.location={search:'?model='+encodeURIComponent(model)}
 texts=[]
 new Function('require','noop',script)(require,noop)
 sim=global.simulator
 if(['iPhone','iPhone 3G','iPhone 3GS'].includes(model)){
  for(const name of ['rounded casing','rounded bezel']){
   const {position,normal}=sim.phone.getObjectByName(name).geometry.attributes
   const stride=4*49
   const at=(attr,i)=>new T.Vector3().fromBufferAttribute(attr,i)
   for(let i=0;i<position.count;i++){
    const n=at(normal,i)
    assert(Math.abs(n.length()-1)<1e-5)
    if(i>=stride)assert(n.dot(at(normal,i-stride))>.98,model+' '+name+' crease')
    if(i%49===48)assert(n.distanceTo(at(normal,i%stride===stride-1?i-stride+1:i+1))<1e-5)
   }
   if(name==='rounded casing'){
    assert.equal(at(normal,0).z,-1)
    if(model==='iPhone')assert.equal(at(position,position.count-stride).x,30.5)
    else{
     assert.equal(at(position,0).x,13)
     assert(Math.abs(at(position,position.count-stride).x-30.935)<.001)
     assert(at(position,24*stride).z>at(position,0).z+.7)
     const lip=sim.phone.getObjectByName('rounded bezel').geometry.attributes.position
     for(const [axis,expected] of [['x',31.05],['y',57.75],['z',12.3+at(position,0).z]]){
      const peak=Math.max(...Array.from({length:lip.count},(_,j)=>at(lip,j)[axis]))
      assert(Math.abs(peak-expected)<.002)
     }
    }
    assert.equal(at(normal,position.count-stride).x,1)
   }
  }
 }
 const panel=sim.phone.children.find(o=>o.position.z===5.59).material
 const {width,height}=panel.map.image
 const tall=['iPhone 5','iPhone 5c'].includes(model)
 const retina=tall||['iPhone 4','iPhone 4S'].includes(model)
 assert.deepEqual([width,height],sim.panel|| (model==='iPhone 11'?[828,1792]:model==='iPhone X'?[1125,2436]:/iPhone [678]/.test(model)?[750,1334]:retina?[640,tall?1136:960]:[320,480]))
 const shader={...T.ShaderLib.basic}
 panel.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('eyeRay=-mvPosition.xyz'))
 assert(shader.fragmentShader.includes('float glare'))
 draw()
 const radio=/^iPhone (1[2-8]|Duo|SE \(3rd)/.test(model)?'5G':
  /^iPhone (5|6|7|8|X|11|SE \(2nd)/.test(model)?'LTE':null
 assert.deepEqual(texts.filter(t=>t==='5G'||t==='LTE'),radio?[radio]:[],model+' cellular indicator')
 check(0,0,5.59,'screen');if(!sim.notch)check(0,/iPhone [678S]/.test(model)?-60.1:tall?-53.2:-45.7,5.56,'home')
}
function has(label){assert(texts.includes(label),label+' missing in '+texts.join(' '))}
function longPress(x,y){
 const point=new T.Vector3((x-160)*50/320,(240-y)*75/480,5.59).project(sim.camera)
 const event={pointerId:1,clientX:(point.x+1)*600,clientY:(1-point.y)*450,button:0,preventDefault:noop}
 elements.view.onpointerdown(event)
 clock+=700;sim.tick()
 elements.view.onpointerup(event);draw()
}
function next(){sim.swipe({x:270,y:220},{x:55,y:220},true);draw()}
// Exercise the embedded image path as well as the canvas fallbacks tested above.
const artwork=require('./icons.json')
global.Image=class{
 get naturalWidth(){return this.width||0}
 set src(url){
  if(url.startsWith('wallpapers/')){
   const bytes=fs.readFileSync(url)
   assert(url.endsWith('.png')?bytes.toString('ascii',1,4)==='PNG':bytes.readUInt16BE(0)===0xffd8)
   this.width=750;this.height=1334;this.onload();return
  }
  if(url.startsWith('https://tile.openstreetmap.org/')){
   assert.equal(this.crossOrigin,'anonymous')
   this.name=url;this.onload();return
  }
  const data=url.split(',')[1]
  this.name=Object.keys(artwork).find(k=>artwork[k]===data)
  if(url.startsWith('data:image/webp')){
   assert.equal(Buffer.from(data,'base64').toString('ascii',8,12),'WEBP')
   this.width=640;this.height=960;this.onload();return
  }
  assert(this.name)
  if(url.startsWith('data:image/png')){
   const png=Buffer.from(data,'base64')
   assert.equal(png.toString('ascii',1,4),'PNG')
   assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[57,57])
   this.onload();return
  }
  const jpeg=Buffer.from(data,'base64')
  assert.equal(jpeg.readUInt16BE(0),0xffd8)
  assert.equal(jpeg.readUInt16BE(jpeg.length-2),0xffd9)
  this.onload()
 }
}
function checkTile(id,name){
 images=[]
 sim.icon(id,0,0,new Date())
 assert.deepEqual(images,name?[name]:[])
}
boot('iPhone')
for(const [id,name] of 'Text Calendar Photos Camera YouTube Stocks Maps Weather Clock Calculator Notes Settings Phone Mail Safari iPod'.split(' ').entries())
 checkTile(id,id===1?null:(id===4?'early/':'os1/')+name)
function checkRetinaIcons(is4S){
 const shared=['Messages',null,'ios4/Photos','Camera','ios4/YouTube','ios4/Stocks','ios4/Maps','Weather','Clock','Calculator','Notes','ios4/Settings','Phone','Mail','Safari',is4S?'Music':'ios4/iPod','Contacts','ios4/iTunes','App Store','Compass','Voice Memos']
 shared.forEach((key,id)=>checkTile(id,key))
 if(is4S)['Reminders','ios4/Game Center','Videos','Newsstand'].forEach((key,i)=>checkTile(26+i,key))
}
assert(!texts.includes('App Store'))
for(const model of ['iPhone 3G','iPhone 3GS','iPhone 4']){
 boot(model)
 if(model==='iPhone 4'){
  checkRetinaIcons(false)
 }else{
  const gs=model==='iPhone 3GS'
  const names=['Text','Calendar','Photos','Camera','YouTube','Stocks','Maps','Weather','Clock','Calculator','Notes','Settings','Phone','Mail','Safari','iPod','Contacts','iTunes','App Store']
  if(gs){names[0]='Messages';names.push('Compass','Voice Memos')}
  for(const [id,name] of names.entries()){
   const prefix=['Phone','Stocks'].includes(name)?(gs?'os3/':'os2/'):'early/'
   checkTile(id,id===1?null:id===7?'os1/Weather':prefix+name)
  }
 }
 // Sample outside the transparent rear lettering layer.
 const rearRay=new T.Raycaster(new T.Vector3(26,0,-100),new T.Vector3(0,0,1))
 const rear=rearRay.intersectObjects(sim.phone.children)[0].object.material
 assert.equal(rear.name==='Black glass',model==='iPhone 4')
 if(model==='iPhone 4'){
  assert(rear.isMeshPhysicalMaterial && rear.metalness===0 && rear.roughness<.2)
  assert(rear.color.r<.01 && rear.color.g<.01 && rear.color.b<.01)
  assert(rear.envMapIntensity>0 && rear.envMapIntensity<1)
 }
 for(const axis of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]]){
  const direction=new T.Vector3(...axis)
  const ray=new T.Raycaster(direction.clone().multiplyScalar(100).add(new T.Vector3(0,0,-2)),direction.negate())
  const material=ray.intersectObjects(sim.phone.children)[0].object.material
  assert.equal(material.name==='Stainless steel',model==='iPhone 4')
  if(model==='iPhone 4'){
   assert(material.metalness>.9 && material.roughness<.4)
   assert.equal(material.envMap.mapping,T.EquirectangularReflectionMapping)
   assert.equal(rear.envMap,material.envMap)
  }
 }
 has('App Store');has('iTunes');has(model==='iPhone 3G'?'Text':'Messages')
 if(model==='iPhone 3G'){
 has('Contacts');assert(!texts.includes('Compass'));assert(!texts.includes('Voice Memos'))
 }else if(model==='iPhone 4'){
 has('Utilities');tap(39,310);has('Calculator');has('Contacts');has('Compass');has('Voice Memos')
 tap(39,120);tap(40,95);has('FaceTime');tap(40,208);has('Simulated FaceTime');home()
 }else{
 sim.swipe({x:36,y:240},{x:246,y:240},true);draw();has('Search iPhone')
 typeText('face');draw();has('No Results');home()
 tap(143,376);typeText('voice');draw();has('Voice Memos');tap(66,84);has('Record');home()
 has('Compass');has('Voice Memos');tap(279,310);tap(260,430);has('45°  NE');home()
 tap(39,220);tap(74,390);has('Stop');tap(74,390);has('Record');home()
 next();has('Contacts');home()
 }
 const store=()=>tap(model==='iPhone 4'?279:model==='iPhone 3G'?119:199,model==='iPhone 4'?220:310)
 store();has('FREE');assert(!texts.includes('OPEN'))
 for(let j=0;j<4;j++){
 let y=150+79*j
 tap(255,y);has('INSTALL');tap(255,y);has('Loading…');draw();has('OPEN')
 tap(255,y);has(['Turn On','Roll','Temperature','Piano'][j]);home();has(['Torch','Dice','Convert','Piano'][j]);home();store()
 }
 boot(model);next();has('Piano');has('Convert')
 const slot={'iPhone 3G':2,'iPhone 3GS':4,'iPhone 4':1}[model]
 const x=14+80*(slot%4),y=33+84*Math.floor(slot/4)
 longPress(x+26,y+26);has('×');assert(!texts.includes('Delete'))
 tap(x,y);has('Delete “Piano”?');next();has('Cancel')
 tap(74,280);has('Piano');tap(x,y);tap(220,280)
 assert(!texts.includes('Piano'));has('Convert')
 home();home();longPress(40,58);tap(14,33)
 assert(!texts.includes('Delete'));has('App Store');home()
 boot(model);next();assert(!texts.includes('Piano'));has('Convert')
 home();store();tap(256,387);has('INSTALL');tap(256,387);draw();tap(256,387);has('Piano')
 if(model==='iPhone 4'){
  home();longPress(120,58)
  for(const label of ['Piano','Convert']){
   tap(label==='Piano'?94:14,33);has('Delete “'+label+'”?');tap(220,280)
  }
  has('App Store');has('Dice');has('Torch')
 }
 sim.hardware('down');draw();has('Ringer');draw();assert(!texts.includes('Ringer'))
}
function shade(){sim.swipe({x:150,y:10},{x:150,y:320},true);draw()}
function pressKey(key){assert(sim.typing({key,preventDefault:noop}),key)}
function typeText(value){for(const key of value)pressKey(key)}
function enter(value){typeText(value);pressKey('Enter');draw()}
// Preserve pre-update messages when extending the address book.
const oldBook=localStorage.iphone09
localStorage.iphone09=JSON.stringify({threads:[[{body:'Old text'}],[],[]],unread:[0,0,0]})
boot('iPhone 3GS');next();tap(45,60)
for(const name of ['Alex','Maya','Ben','Sofia','Leo','Nina'])has(name)
tap(280,42);has('New Contact');typeText('Discard');tap(30,42);assert(!texts.includes('Discard'))
tap(280,42);enter('Sam');enter('River');has('ABC');enter('555-0107');enter('sam@example.com')
has('Sam River');has('555-0107');has('sam@example.com')
tap(100,145);has('Sam River');enter('Who are you?');clock+=6000;draw()
const book=JSON.parse(localStorage.iphone09)
assert.equal(book.threads[0][0].body,'Old text')
assert.match(book.threads[6].at(-1).body,/Sam River/)
boot('iPhone 3GS');next();tap(45,60);has('Sam River');tap(40,430);has('Call mobile')
tap(50,91);has('Simulated call')
boot('iPhone 3GS');launch(12);tap(45,425);has('Sam River')
tap(280,42);typeText('June');tap(280,42);has('June')
tap(35,42);has('June');sim.swipe({x:80,y:350},{x:80,y:100},true);draw();tap(55,455);has('June')
boot('iPhone 3GS');launch(13);has('June');has('Sam River')
tap(60,90);has('contact8@example.com');tap(50,445);has('Re: Hello from June')
const savedInbox=JSON.parse(localStorage.iphone09).mail.filter(m=>m.folder==='Inbox')
assert.equal(savedInbox.length,8)
assert.equal(savedInbox[1].from,'sam@example.com')
// An old mailbox with a trashed Alex letter and deleted Ben letter.
localStorage.iphone09=JSON.stringify({mail:[{...savedInbox[2],folder:'Trash',previous:'Inbox'},savedInbox[3]]})
boot('iPhone 3GS');launch(13);has('Maya');has('Sofia');has('Leo');has('Nina')
assert(!texts.includes('Alex')&&!texts.includes('Ben'))
tap(65,160);has('sofia@example.com');tap(280,42)
boot('iPhone 3GS');launch(13);assert(!texts.includes('Sofia'));has('Nina')
assert.equal(JSON.parse(localStorage.iphone09).mail.length,5)
localStorage.iphone09=oldBook
// Mail is local, independent of Messages, and survives closing the app.
const beforeMail=localStorage.iphone09
boot('iPhone 3GS');launch(13);has('Inbox');has('Saturday jam')
tap(65,95);has('Reply');has('Forward');has('alex@example.com')
tap(55,445);has('Re: Saturday jam');has('return')
enter('Yes!');typeText('See you soon.');tap(275,42);has('Sent')
let mailbox=JSON.parse(localStorage.iphone09)
assert.deepEqual(mailbox.threads,JSON.parse(beforeMail).threads)
assert.equal(mailbox.mail[0].to,'alex@example.com')
assert.equal(mailbox.mail[0].body,'Yes!\nSee you soon.')
assert.match(mailbox.mail[0].quote,/finished a new tune/)
assert.equal(mailbox.mail[0].folder,'Sent')
tap(70,95);tap(276,42);has('No Mail')
tap(36,42);has('Mailboxes');tap(65,271);has('Trash')
tap(65,95);tap(280,42);has('No Mail')
tap(36,42);tap(65,212);has('Sent');has('Re: Saturday jam')
tap(275,42);has('Next');tap(296,86);has('Contacts');tap(60,142)
has('maya@example.com');enter('Photo walk');typeText('Meet at noon?')
tap(30,42);has('Save Draft');tap(160,191);home()
boot('iPhone 3GS');launch(13);tap(30,42);tap(75,145);has('Drafts');has('Photo walk')
tap(65,95);has('Meet at noon?|');tap(280,42);has('Sent');has('Photo walk')
tap(65,95);tap(280,42);tap(30,42);tap(60,270);tap(60,95)
tap(155,445);has('Delete Forever');tap(155,250);has('No Mail')
tap(30,42);tap(50,90);tap(50,95);tap(160,445);has('Fwd: Saturday jam')
tap(30,42);tap(160,250);has('Inbox')
tap(276,42);has('@');has('.com');typeText('test');tap(101,450);typeText('example');tap(209,450);has('test@example.com|');enter('');enter('Saved on Home');typeText('Hello');home()
assert.equal(JSON.parse(localStorage.iphone09).mail[0].folder,'Drafts')
localStorage.iphone09=beforeMail
boot('iPhone 4');shade();assert(!texts.includes('AAPL'))
for(const model of ['iPhone 4S','iPhone 5']){
 boot(model)
 for(const [x,y,label] of [[4,27,'Open-Meteo'],[315,95,'Open-Meteo'],[4,103,'Stocks'],[315,171,'Stocks']]){
  shade();has('AAPL');has('TSLA');assert(!texts.includes('Notification Center'))
  tap(x,y);assert(texts.some(t=>t.startsWith(label)),model+' widget at '+y)
  home()
 }
}
boot('iPhone 4S')
checkRetinaIcons(true)
for(const label of ['Messages','Reminders','Game Center','Newsstand','Videos','Music'])has(label)
tap(280,310);has('iOS 5.0  •  16 GB');home()
tap(120,225);tap(286,94);enter('Pick up the groceries');has('Pick up the groceries')
tap(30,145);has('✓');tap(26,44);has('Completed');has('Pick up the groceries');home()
const homePoint=new T.Vector3(0,-45.7,5.56).project(sim.camera)
const press={pointerId:1,clientX:(homePoint.x+1)*600,clientY:(1-homePoint.y)*450,button:0,preventDefault:noop}
elements.view.onpointerdown(press);clock+=800;sim.tick();elements.view.onpointerup(press);draw();has('Siri')
enter('Remind me to buy milk in 5 seconds')
home();clock+=6000;draw();has('Reminder: buy milk')
shade();has('AAPL');has('buy milk');tap(100,202);has('My List');has('buy milk')
tap(30,146);home();boot('iPhone 4S');shade();has('No New Notifications')
sim.swipe({x:150,y:460},{x:150,y:63},true);draw();assert(!texts.includes('AAPL'))
sim.hardware('home',true);enter('Text Maya hello');has('Maya');has('hello|')
sim.action(278,460);home();clock+=6000;draw();shade();has('Maya • Messages');tap(290,204);has('No New Notifications')
home();tap(280,222);has('Game Center');tap(160,190);has('Score  0');tap(160,286);has('Score  1')
clock+=16000;draw();has('Last score  1     Best  1');tap(230,442);has('★  First star  •  1')
boot('iPhone 4S');tap(280,222);has('Last score  1     Best  1');home()
tap(39,140);has('Videos');home();tap(39,310);has('Newsstand');home()
next();has('Utilities');has('Stocks')

home();sim.hardware('home',true);enter('Open Reminders');has('My List')
tap(110,141);has('Edit Reminder');tap(157,403);assert(!texts.includes('buy milk'))
home();sim.hardware('home',true);draw()
let mic
global.SpeechRecognition=class{start(){mic=this}abort(){this.aborted=true}}
tap(280,233);has('Listening…')
mic.onresult({results:[[{transcript:'Remind me to walk the dog tomorrow at 9 am'}]]});draw()
const saved=JSON.parse(localStorage.iphone11).reminders[0]
assert.equal(saved.title,'walk the dog');assert.equal(new Date(saved.due).getHours(),9)
tap(160,396);home();assert(mic.aborted);delete global.SpeechRecognition
boot('iPhone 4S');tap(280,310);assert(!texts.includes('Do Not Disturb'))
boot('iPhone 5')
checkTile(6,'Maps');checkTile(30,'Passbook');checkTile(11,'Settings')
for(const label of ['Messages','Maps','Weather','Passbook','Utilities','Stocks','Music'])has(label)
assert(!texts.includes('YouTube'))
check(0,43,5.59,'screen');check(0,-43,5.59,'screen')
const side=new T.Raycaster(new T.Vector3(100,18,0),new T.Vector3(-1,0,0))
assert.equal(side.intersectObjects(sim.phone.children)[0].object.material.name,'Slate aluminum')
// Trace oblique rays across both seams. Each point should have just one
// opaque rear surface, even underneath the transparent lettering.
for(const slope of [-.8,0,.8]){
 for(const x of [-26,-8,4,25])for(const y of [-52,-47.01,-46.99,-22,5,46.99,47.01,52]){
  const direction=new T.Vector3(slope,.17,1).normalize()
  const origin=new T.Vector3(x,y,-2.04).addScaledVector(direction,-100)
  const hits=new T.Raycaster(origin,direction).intersectObjects(sim.phone.children)
   .filter(h=>!h.object.material.transparent&&h.point.z < -1.9)
  assert.deepEqual(hits.map(h=>h.object.material.name),[Math.abs(y)>47?'Black glass':'Slate aluminum'])
 }
}
tap(280,140);has('Pacific Air');tap(140,115);has('Sample pass');home()
tap(39,392);has('Calculator');home()
tap(280,515);has('Songs');home()
tap(280,310);has('iOS 6.0  •  16 GB');has('Do Not Disturb');has('OFF')
tap(253,329);has('ON')
boot('iPhone 5');tap(280,310);has('ON')
tap(120,384);tap(120,93);has('Scheduled');tap(257,92);has('From');has('To')
tap(270,151);has('11:00 PM')
const atHour=h=>new Date(2026,0,2,h).getTime()
assert(!sim.dnd(atHour(22)));assert(sim.dnd(atHour(23)));assert(sim.dnd(atHour(6)));assert(!sim.dnd(atHour(7)))
tap(257,92);home();tap(280,310);tap(253,329);has('ON');home()
sim.hardware('home',true);enter('Remind me to get lunch in 10 seconds');home()
tap(39,58);tap(40,94);typeText('Hello there friend');tap(275,550)
sim.hardware('power');clock+=30000;draw();assert.equal(texts.length,0)
sim.hardware('home');draw();has('slide to unlock');assert(!texts.some(t=>t.includes('get lunch')||t.includes('Alex')))
sim.swipe({x:40,y:518},{x:250,y:518},true);draw()
home();shade();has('get lunch');has('Alex • Messages');home()
sim.hardware('home',true);enter('Remind me to check email in 5 seconds');home()
clock+=5000;draw();has('Reminder: check email')
home();tap(280,310);tap(255,330);has('OFF');home()
sim.hardware('home',true);enter('Remind me to call home in 5 seconds');home()
sim.hardware('power');clock+=6000;draw();has('Reminder: call home');has('slide to unlock')
// Dragging the lettering must not unlock a classic phone. Sample the
// thumb transform mid-drag, during its return and after a full release.
for(const model of ['iPhone 3G','iPhone 3GS','iPhone 4','iPhone 4S','iPhone 5']){
 boot(model)
 const y=model==='iPhone 5'?520:432
 sim.hardware('power');draw();sim.hardware('home');draw();has('slide to unlock')
 sim.swipe({x:105,y},{x:314,y},true);draw();has('slide to unlock')
 const drag={x:42,y}
 sim.swipe(drag,{x:153,y},false);clock+=40;sim.draw()
 assert(translations.some(([x,ty])=>x===131&&ty===y-25))
 translations=[]
 sim.swipe(drag,{x:153,y},true);clock+=80;sim.draw()
 assert(translations.some(([x,ty])=>x>20&&x<131&&ty===y-25))
 translations=[];draw();has('slide to unlock')
 assert(translations.some(([x,ty])=>x===20&&ty===y-25))
 sim.swipe({x:42,y},{x:248,y},true)
 clock+=100;texts=[];sim.draw();has('slide to unlock')
 clock+=280;texts=[];sim.draw();assert(!texts.includes('slide to unlock'));has('Camera')
}
boot('iPhone 5')
sim.hardware('power');draw();sim.hardware('home');draw()
sim.swipe({x:285,y:522},{x:284,y:380},true);draw();has('Use Camera')
boot('iPhone 6')
assert.equal(elements.year.textContent,2014)
const screenSize=sim.phone.children.find(o=>o.position.z===5.59).material.map.image
assert.deepEqual([screenSize.width,screenSize.height],[750,1334])
check(28,50,5.59,'screen')
sim.phone.rotation.y=-1.2;clock+=1100;sim.tick();check(34,37,2.1,'power')
sim.phone.rotation.y=1.2;clock+=1100;sim.tick()
check(-34,36,2.1,'up');check(-34,23,2.1,'down');check(-34,49,2.1,'mute')
sim.phone.rotation.y=0;clock+=1100;sim.tick();draw()
for(const label of ['Messages','Health','Passbook','iBooks','iTunes Store','Music','Settings'])has(label)
assert(!texts.includes('Extras'));checkTile(15,null)
for(let j=0;j<19;j++){
 tap(47+75*(j%4),51+75*Math.floor(j/4))
 assert(!texts.includes('iTunes Store')||j===13)
 home()
}
tap(270,277);has('iBooks');tap(100,88);has('The Night Ferry');home()
tap(47,349);has('Dashboard');home()
tap(196,350);tap(100,374);has('iPhone 6  •  Model A1549');home()
tap(196,350);tap(123,254);has('Manual');tap(275,97);assert(sim.dnd());home()
sim.swipe({x:140,y:566},{x:140,y:289},true);draw();has('☾');tap(218,331);assert(!sim.dnd())
home();shade();has('Notifications');tap(73,43);has('Reminders');home()
next();has('Extras');has('FaceTime');has('Tips');has('Podcasts')
tap(46,51);tap(40,88);has('Simulated FaceTime');home()
tap(120,52);has('Next Tip');tap(123,402);has('‹ Back');home()
tap(197,52);has('Play music preview');home()
tap(270,52);has('Compass');home();home()
tap(47,51);tap(40,94);has('iMessage');home()
sim.hardware('power');draw();sim.hardware('home');draw();has('slide to unlock')
sim.swipe({x:49,y:302},{x:271,y:302},true);draw();has('Health')
tap(197,278);tap(255,150);tap(255,150);draw();home();has('Torch')
home()
// Both grids are visible during a swipe, but only one dock.
const start={x:260,y:200}
sim.swipe(start,{x:105,y:200},false);texts=[];sim.draw(start)
has('FaceTime');has('Health');assert.equal(texts.filter(t=>t==='Music').length,1)
sim.swipe(start,{x:75,y:200},true);clock+=70;texts=[];sim.draw();has('Health');has('FaceTime')
draw();has('FaceTime');assert(!texts.includes('Health'));home()
let plays=0,stops=0,notesPlayed=[]
global.AudioContext=class {
 decodeAudioData(bytes){
  assert(bytes.byteLength>500)
  return {then(cb){cb(bytes);return {catch:noop}}}
 }
 createBufferSource(){return {connect:x=>x,start(){plays++},stop(){stops++}}}
 createGain(){return {gain:{setValueAtTime:noop,exponentialRampToValueAtTime:noop},connect:noop}}
 createOscillator(){return {frequency:{},connect:x=>x,start(){notesPlayed.push(this.frequency.value)},stop:noop}}
}
sim.unlockAudio()
tap(196,350);tap(110,298);has('Opening');has('Note')
tap(100,143);assert.equal(plays,1)
sim.hardware('mute');draw();assert.equal(stops,1)
tap(100,143);has('Sound is off');assert.equal(plays,1)
draw();tap(25,40);tap(120,380);has('Incoming call');has('Answer')
assert.equal(plays,1)
tap(80,335);home()
tap(120,125);has('World Clock');tap(156,540);has('Alarm off');has('Radar')
tap(100,308);has('Sonar');tap(110,310);draw();tap(34,39);has('Sonar')
tap(260,250)
const due=JSON.parse(localStorage.iphone14).alarm.due
assert(due>clock)
sim.hardware('power');clock=due;draw();has('Snooze');assert.equal(plays,2)
tap(235,338);assert.equal(JSON.parse(localStorage.iphone14).alarm.due,clock+9*60000-1100)
clock+=9*60000;draw();has('Snooze');tap(77,338)
assert.equal(JSON.parse(localStorage.iphone14).alarm.due,0)
boot('iPhone')
sim.unlockAudio()
launch(11);tap(120,144);has('Marimba');tap(100,145);has('Xylophone');assert(!texts.includes('Radar'))
tap(110,198);tap(31,41);has('Sonar')
assert.equal(JSON.parse(localStorage.iphone07).ringtone,'Sonar')
tap(120,390);has('Incoming call');tap(222,296);has('Simulated call');home()
launch(8);tap(150,455);has('Alarm off');has('Alarm');home()
for(const model of ['iPhone 3GS','iPhone 4S']){
 boot(model);launch(model==='iPhone 3GS'?4:5);has('YouTube')
 for(const [j,title] of ['Orca on the Sound','Rocket to Saturn','Camp Fireflies'].entries()){
  has(title);tap(90,65+(j+3.5)*69);has('Stop');has(title)
  for(let frame=0;frame<12;frame++){draw();has(title)}
  tap(160,430);has('Sunset on the Sound')
 }
 home()
}
const realInterval=global.setInterval
let stepSong
global.setInterval=fn=>{stepSong=fn}
for(const model of ['iPhone 3GS','iPhone 4S']){
 boot(model);sim.unlockAudio();launch(15);has('Songs')
 const tunes=['Pacific Morning','Neon Lights','After the Rain','Ferry Ride','Pinecone Waltz','Rocket Arcade']
 const sequences=new Set()
 for(const [j,name] of tunes.entries()){
  tap(90,90+j*60);has(name);has('Ⅱ')
  notesPlayed=[]
  for(let i=0;i<256;i++)stepSong()
  assert(notesPlayed.length>200&&notesPlayed.every(hz=>Number.isFinite(hz)&&hz>0))
  sequences.add(notesPlayed.join(','))
  tap(30,42);has('Songs')
 }
 assert.equal(sequences.size,6)
 tap(90,390);tap(255,427);has('Pacific Morning')
 tap(65,427);has('Rocket Arcade');tap(160,427);has('▶')
 notesPlayed=[];stepSong();assert.equal(notesPlayed.length,0);home()
}
global.setInterval=realInterval
delete global.AudioContext
for(const [model,year,version] of [['iPhone 7',2016,'10.0'],['iPhone 8',2017,'11.0'],['iPhone X',2017,'11.1'],['iPhone 11',2019,'13.0']]){
 boot(model)
 const notch=['iPhone X','iPhone 11'].includes(model),last=model==='iPhone 11'
 assert.equal(elements.year.textContent,year)
 checkTile(11,'flat/Settings')
 checkTile(29,last?'flat/News13':'flat/News')
 checkTile(18,model==='iPhone 7'?null:'flat/App Store')
 checkTile(28,model==='iPhone 7'?null:'flat/TV')
 // Antenna seams must stay flush at every depth, even at grazing angles.
 const [length,thickness]=({'iPhone 7':[138.3,7.1],'iPhone 8':[138.4,7.3],'iPhone X':[143.6,7.7],'iPhone 11':[150.9,8.3]})[model]
 for(const side of [-1,1])for(const sign of [-1,1])for(const fraction of [-.29,.03,.29]){
  const sample=dy=>new T.Raycaster(new T.Vector3(side*100,sign*(length/2-15)+dy,5.56-thickness*(.5+fraction)),new T.Vector3(-side,0,0)).intersectObjects(sim.phone.children)[0]
  const seam=sample(0),rail=sample(1)
  assert(Math.abs(seam.distance-rail.distance)<.001,model+' antenna projects beyond side rail')
 }
 const goHome=()=>{
  if(notch)sim.swipe({x:157,y:659},{x:158,y:464},true)
  else sim.hardware('home')
  draw();has('Wallet');has('News')
 }
 if(notch)check(0,-60,5.59,'screen')
 const tile=j=>tap(47+75*(j%4),(notch?61:51)+Math.floor(j/4)*(notch?82:75))
 has('Home');has(model==='iPhone 7'?'Videos':'TV')
 tile(last?19:18);assert(texts.some(t=>t.startsWith('iOS '+version)));goHome()
 tile(last?17:16);has('My Home');tap(55,244);goHome()
 tile(3);has('PHOTO');goHome()
 for(let i=0;i<(last?20:19);i++){tile(i);goHome()}
 next();has('Calculator');if(model!=='iPhone 7')has('Files')
 if(last)has('Shortcuts')
 for(let i=0;i<(model==='iPhone 7'?7:last?7:8);i++){tile(i);sim.hardware('home');draw();has('Calculator')}
 goHome()
 sim.swipe(notch?{x:272,y:-2}:{x:120,y:566},notch?{x:270,y:223}:{x:120,y:279},true);draw();has('Wi-Fi');goHome()
 sim.hardware('power');draw();sim.hardware('power');draw()
 has(notch?'Swipe up to open':'Press home to open')
 goHome()
 sim.hardware('home',true);draw();has('Type a request');goHome()
}
assert.equal(sim.models.length,42)
boot('iPhone 5c')
assert.equal(elements.year.textContent,2013)
assert.deepEqual(Object.keys(sim.palette),['Blue','Green','Pink','Yellow','White'])
has('Messages');has('Passbook');has('Music')
tap(47,351);assert(texts.some(t=>t.startsWith('iOS 7.0')));home()
for(const [model,version] of sim.models.slice(12)){
 glassCopies=0
 boot(model)
 const {notch,widgets,gen}=sim
 const major=parseInt(version.slice(4)),hasGlass=major>=26
 assert.equal(glassCopies>0,hasGlass,model+' glass backdrop')
 if(major>=16){
  checkTile(3,hasGlass?null:'flat/Camera')
  shade();has('Notification Center');assert(!texts.includes('Today'))
  tap(272,610);has('PHOTO');sim.hardware('home');draw()
  sim.swipe({x:270,y:6},{x:270,y:190},true);draw()
  has('Not Playing');has('Focus')
  tap(83,324);has('Do Not Disturb');tap(83,324);has('Focus')
  sim.hardware('home');draw()
  tap(198,222);has(hasGlass?'Library':'Photos')
  if(hasGlass){
   tap(221,619);has('Collections');has('Recently Saved')
   tap(90,619);has('Library')
  }
  sim.hardware('home');draw()
 }
 if(hasGlass){
  tap(46,610);has('Keypad');tap(160,600);has('Contacts');has('+')
  sim.hardware('home');draw()
  tap(196,610);has('Messages');tap(109,104);has('iMessage')
  sim.hardware('home');draw()
  const before=glassCopies
  sim.draw(null,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.4))
  assert(glassCopies>before,model+' redraw on tilt')
  sim.swipe({x:270,y:6},{x:270,y:190},true);draw();has('Focus');has('Not Playing')
  sim.hardware('home');draw();has('Settings')
 }
 const goHome=()=>{
  if(notch)sim.swipe({x:160,y:664},{x:160,y:484},true)
  else sim.hardware('home')
  draw();has('Settings')
 }
 const tile=i=>tap(47+75*(i%4),(notch?61:51)+Math.floor(i/4)*(notch?82:75))
 const capture=gen>=16&&!model.endsWith('e')
 assert.equal(!!sim.phone.getObjectByName('capture'),capture)
 assert.equal(sim.phone.children.filter(o=>o.visible&&o.geometry.type==='CylinderGeometry').length,model.includes('Pro')?3:!notch||model.endsWith('e')?1:2)
 has('Camera');has('App Store')
 if(widgets){tap(77,75);has('Seattle');goHome()}
 tile(widgets?11:3);has('PHOTO')
 if(capture){goHome();sim.hardware('capture');draw();has('PHOTO');sim.hardware('capture');draw();has('Saved to Camera Roll')}
 goHome();tile(widgets?23:19);assert(texts.some(t=>t.startsWith(version)));goHome()
 if(gen>=14){tap(160,552);has('Search');typeText('camera');draw();has('Camera');tap(68,147);has('PHOTO');goHome()}
 next();has('Shortcuts');has('Calculator')
 sim.hardware('home');draw()
 sim.hardware('power');draw();sim.hardware('power');draw()
 has(notch?'Swipe up to open':'Press home to open');goHome()
}
for(const [model,radio] of [['iPhone 11','LTE'],['iPhone SE (3rd gen)','5G'],['iPhone 17','5G']]){
 boot(model)
 tap(270,sim.widgets?(sim.notch?470:426):390);has('Settings')
 tap(92,146);assert(!texts.includes(radio)) // Wi-Fi replaces cellular
 tap(92,146);has(radio)
 tap(92,104);has('✈');assert(!texts.includes(radio))
 tap(92,104);has(radio)
}
// Compare the SIM cover, its perimeter and pinhole with bare rail at
// matching depths. A tangent plate projects past the rounded profile.
for(const [model] of sim.models){
 if(!/^iPhone (6|7|8|X|11( Pro( Max)?)?|SE .*)$/.test(model))continue
 boot(model)
 const y=model==='iPhone 6'?9:8
 const mid=sim.phone.getObjectByName('power').position.z
 for(const dz of [-1.25,-.9,0,.9,1.25]){
  const sample=dy=>new T.Raycaster(new T.Vector3(100,y+dy,mid+dz),new T.Vector3(-1,0,0)).intersectObjects(sim.phone.children)[0]
  const rail=sample(-12)
  for(const dy of [-7.9,-6,0,6,7.9]){
   const tray=sample(dy)
   assert.equal(tray.object.uuid,rail.object.uuid,model+' raised SIM cover')
   assert(Math.abs(tray.distance-rail.distance)<.001,model+' uneven SIM cover')
  }
  const shader={...T.ShaderLib.standard}
  rail.object.material.onBeforeCompile(shader)
  assert(shader.fragmentShader.includes('float hole='),model+' missing eject hole')
 }
}
// Count actual Three.js texture invalidations during a short drag, independently
// of the GPU or the host browser's frame rate.
for(const open of [false,true]){
 boot('iPhone Duo')
 if(open)elements.fold.onclick()
 sim.tick()
 const texture=sim.phone.children.find(o=>o.visible&&o.position.z===5.59).material.map
 const pointer={pointerId:3,clientX:12,clientY:100,button:0,preventDefault:noop}
 const view=elements.view,initial=texture.version,pose=sim.phone.quaternion.clone()
 view.onpointerdown({...pointer})
 for(let i=0;i<40;i++){
  clock+=16
  pointer.clientX+=5
  view.onpointermove({...pointer})
  sim.tick()
 }
 const moving=texture.version-initial
 view.onpointerup(pointer);sim.tick()
 assert.equal(moving,0,'Duo rotation should reuse the screen texture')
 assert.equal(texture.version-initial,1,'Glass highlights should settle on release')
 assert(sim.phone.quaternion.angleTo(pose)>1)
 elements.front.onclick()
 for(let i=0;i<40;i++){clock+=16;sim.tick()}
 assert.equal(texture.version-initial,2,'Front animation should refresh tilt only at rest')
 assert(sim.phone.quaternion.angleTo(pose)<.001)
}
// Duo switches display geometry and hit regions without resetting the app.
boot('iPhone Duo')
const hinge=sim.phone.getObjectByName('hinge')
assert(hinge.geometry.attributes.position.count>100)
assert(!sim.phone.children.some(o=>o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height>90))
assert(sim.phone.getObjectByName('inner frame').geometry.attributes.position.count>400)
tap(272,225);has('PHOTO')
elements.fold.onclick();draw();has('PHOTO')
assert.equal(elements.fold.textContent,'Fold')
const inside=sim.phone.children.find(o=>o.visible&&o.position.z===5.59)
assert.equal(inside.material.map.image.width,2670)
assert.equal(inside.material.map.image.height,1878)
check(-40,0,5.59,'launcher');check(40,0,5.59,'screen')
assert.equal(sim.phone.children.filter(o=>o.visible&&o.geometry.type==='CylinderGeometry').length,2)
elements.fold.onclick();draw();has('PHOTO')
assert.equal(elements.fold.textContent,'Unfold')
check(0,0,5.59,'screen')
// Measure the final glyph aspect after the cover texture is resampled
// into either half of the wider inner display.
sim.hardware('home');draw()
for(const open of [false,true]){
 if(open)elements.fold.onclick()
 const factor=open?(1335/1878)/(1398/2034):1
 glyphs.clear();draw()
 function square(label){
  assert(Math.abs(glyphs.get(label)*factor-1)<.001,'Stretched Duo glyphs: '+label)
 }
 square('Search');square('Settings');square('Weather')
 square(texts.find(t=>/^\d+:\d\d$/.test(t)))
 tap(160,552);has('Siri Suggestions');square('Search');square('Q')
 typeText('camera');draw();has('Camera');square('Camera')
 tap(296,150);has('PHOTO')
 sim.hardware('home');draw()
 const samples=open?[15,15]:[15]
 const pull={id:'screen',moved:true,x:110,y:5}
 sim.swipe(pull,{x:110,y:305},false)
 blurSamples=[];shadePositions=[];sim.draw(pull)
 assert.deepEqual(blurSamples,samples)
 assert(shadePositions.at(-1)>0,'Backdrop must compensate for sheet translation')
 sim.swipe(pull,{x:110,y:305},true)
 blurSamples=[];draw();has('Notification Center');assert.deepEqual(blurSamples,samples)
 sim.hardware('home');draw()
 sim.swipe({x:270,y:6},{x:270,y:190},true)
 blurSamples=[];draw();has('Focus');assert.deepEqual(blurSamples,samples)
 sim.hardware('home');draw()
}
// Verify the rendered emitter, including the second mesh on Duo.
function checkLight(on){
 clock+=1100;sim.tick()
 const lamps=sim.phone.children.filter(o=>o.name==='Flashlight'&&o.visible)
 assert.equal(lamps.length,1)
 assert.equal(lamps[0].material.visible,on)
}
for(const model of ['iPhone 5c','iPhone 6','iPhone X','iPhone 13','iPhone 16','iPhone 17 Pro','iPhone Duo']){
 boot(model);checkLight(false)
 const modern=sim.gen>=14
 sim.swipe(sim.notch?{x:270,y:5}:{x:140,y:565}, {x:210,y:240},true);draw()
 tap(47,modern?393:sim.notch?404:522);checkLight(true)
 sim.hardware('home');checkLight(true)
 if(model==='iPhone Duo'){elements.fold.onclick();checkLight(true)}
 sim.hardware('power');checkLight(true)
 sim.hardware('power');checkLight(true)
 if(modern){
  tap(48,611);checkLight(false)
  tap(48,611);checkLight(true)
  tap(272,611);checkLight(false)
 }else{
  if(sim.notch)sim.swipe({x:160,y:660},{x:160,y:300},true)
  else sim.swipe({x:40,y:300},{x:265,y:300},true)
  draw()
  sim.swipe(sim.notch?{x:270,y:5}:{x:140,y:565},{x:210,y:240},true);draw()
  tap(47,sim.notch?404:522);checkLight(false)
 }
}
// The last simulated pre-sketch OS and the first supported phone.
boot('iPhone 6')
tap(48,203);has('Notes');tap(275,42);assert(!texts.includes('Draw'))
localStorage.iphone16=JSON.stringify({notes:['Old note']})
boot('iPhone 7')
tap(123,201);has('Notes');tap(80,92);has('Draw');has('Old note|')
tap(272,327);has('Pen');has('Eraser')
function drawStroke(){
 const event=(x,y)=>{
  const point=new T.Vector3((x-160)*58.5/320,(284-y)*104.05/568,5.59).project(sim.camera)
  return {pointerId:7,clientX:(point.x+1)*600,clientY:(1-point.y)*450,button:0,preventDefault:noop}
 }
 elements.view.onpointerdown(event(50,144))
 elements.view.onpointermove(event(85,192))
 elements.view.onpointerup(event(130,205));draw()
}
const savedNote=()=>JSON.parse(localStorage.iphone16).notes[0]
tap(65,538);drawStroke()
assert.deepEqual(savedNote().strokes[0].points,[50,79,85,127,130,140])
assert.equal(savedNote().strokes[0].ink,'#007aff')
tap(214,492);drawStroke();assert.equal(savedNote().strokes[1].ink,null)
tap(35,41);tap(35,41);assert.equal(savedNote(),'Old note')
tap(95,41);tap(283,41);has('Old note');tap(30,545);typeText('!');draw()
assert.equal(savedNote().text,'Old note!')
boot('iPhone 7');tap(123,201);has('Drawing');tap(80,92);has('Old note!')
tap(155,190);has('Undo');tap(283,41);tap(283,41)
assert.equal(JSON.parse(localStorage.iphone16).notes.length,0)
boot('iPhone 16');tap(122,308);has('Notes');tap(284,42);has('Draw')
tap(275,410);has('Marker');drawStroke();tap(284,42);tap(32,42);has('Drawing')
let thread=[]
function say(body){
 thread.push({mine:true,body})
 let answer=sim.reply(0,body,thread);thread.push({body:answer});return answer
}
say('My name is Casey')
say('Coffee tomorrow at 2?')
say('Actually make it 4 pm instead')
say('Meet at Maple Park?')
assert.match(say('Where?'),/Maple Park/)
assert.match(say('When?'),/tomorrow at 4 pm/)
assert.match(say('Do you remember my name?'),/Casey/)
say('Cancel it')
assert.doesNotMatch(say('Remind me'),/coffee|Maple Park/i)
async function verifyPrices(){
 const original=global.fetch
 const {AAPL:q}=JSON.parse(fs.readFileSync('quotes.json','utf8'))
 const price=(q.price+1).toFixed(2)
 q.price=Number(price);q.time+=60
 q.intra.push([q.time,q.price]);q.daily[q.daily.length-1]=[q.time,q.price]
 let requests=0
 global.fetch=async url=>{
  assert(url.endsWith('/market-data/quotes.json'))
  requests++
  return {ok:true,json:async()=>({AAPL:q})}
 }
 boot('iPhone 3GS');tap(120,139)
 await new Promise(setImmediate);draw();has(price);assert.equal(requests,1)
 assert(texts.some(t=>t.endsWith(' ET')))
 global.fetch=async()=>{throw Error('offline')}
 boot('iPhone 3GS');tap(120,139)
 await new Promise(setImmediate);draw();has(price)
 delete localStorage['stockQuotes-v1']
 global.fetch=original
}
async function verifyApps(){
 await verifyPrices()
 boot('iPhone 3GS')
 tap(280,228);has('mc')
 for(const [keys,expected] of [['200+10%=','220'],['=','240'],['2+3*4=','14'],['7++2=','9'],['3/0=','Error'],['1.2.3','1.23']]){
  typeText(keys);draw();has(expected)
 }
 sim.swipe({x:220,y:61},{x:40,y:61},true);draw();has('1.2')
 tap(115,134);pressKey('Escape');tap(275,134);has('1.2')
 tap(87,60);has('sin');home()
 tap(120,139);has('Apple Inc.');tap(55,80);has('Google')
 sim.swipe({x:42,y:236},{x:183,y:236},true);draw();has('Open')
 sim.swipe({x:183,y:236},{x:42,y:236},true);draw();has('1d')
 tap(25,340);has('Google')
 tap(264,80);assert(texts.some(t=>/^[+-][0-9.]+%$/.test(t)))
 tap(295,466);has('Watchlist');tap(55,81);typeText('nvda');draw();has('NVDA')
 tap(291,126);tap(275,42);home()
 boot('iPhone 3GS');tap(120,139)
 sim.swipe({x:55,y:193},{x:55,y:60},true);draw();has('NVDA');home()
 const create=document.createElement
 let stopped=0,requests=0,resolve
 const track={addEventListener:noop,stop(){stopped++}}
 const media={getTracks:()=>[track],getVideoTracks:()=>[track]}
 document.createElement=tag=>tag==='video'?{videoWidth:800,videoHeight:600,pause:noop,play:async()=>{}}:create(tag)
 Object.defineProperty(global,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:async opts=>{
  requests++;assert.equal(opts.audio,false);return media
 }}}})
 tap(280,58);has('Use Camera');assert.equal(requests,0)
 tap(50,23);await Promise.resolve();await Promise.resolve();draw();has('Camera Off')
 assert.equal(requests,1)
 tap(160,454);has('Saved to Camera Roll');tap(25,450);has('7 of 7');assert.equal(stopped,1);home()
 navigator.mediaDevices.getUserMedia=()=>new Promise(r=>resolve=r)
 tap(280,58);tap(50,23);home();resolve(media);await Promise.resolve();assert.equal(stopped,2)
 navigator.mediaDevices.getUserMedia=async()=>{throw Error('Denied')}
 tap(280,58);tap(50,23);await Promise.resolve();draw();has('Use Camera')
 tap(160,454);has('Saved to Camera Roll');home()
 document.createElement=create
 boot('iPhone 17')
 tap(270,225);has('PHOTO')
 sim.swipe({x:57,y:190},{x:205,y:191},true);draw()
 tap(160,555);has('Video recording unavailable')
 boot('iPhone 17')
 tap(160,552);typeText('calculator');draw();tap(68,147)
 typeText('45*2=');draw();has('90');has('45×2')
 tap(30,48);has('History');has('90')
 boot('iPhone 17')
 tap(160,552);typeText('stocks');draw();tap(68,147);assert(texts.some(t=>t.endsWith(' ET')))
 tap(66,137);has('Prev Close');tap(42,48);has('Edit')
}
async function verifyWallpapers(){
 const oldStorage=global.localStorage;global.localStorage={}
 const db=new Map(),flush=async()=>{await new Promise(setImmediate);draw()}
 global.indexedDB={open(){
  const request={result:{close:noop,transaction(){
   const tx={objectStore:()=>({
    get(key){
     const r={result:structuredClone(db.get(key))}
     queueMicrotask(()=>r.onsuccess());return r
    },
    put(value,key){db.set(key,structuredClone(value))},
    delete(key){db.delete(key)}
   })}
   queueMicrotask(()=>queueMicrotask(()=>tx.oncomplete()));return tx
  }}}
  queueMicrotask(()=>request.onsuccess());return request
 }}
 for(const [model,x,y] of [['iPhone',280,232],['iPhone 3G',280,232],['iPhone 3GS',40,315]]){
  boot(model);tap(x,y);has('Wallpaper');tap(78,320);has('Lock Screen')
  assert(!texts.includes('Home Screen'))
  tap(87,268);has('OS 1–3');tap(255,450);has('iOS 27')
  tap(45,40);has('Built-in Wallpapers')
  tap(81,372);has('Camera Roll');tap(115,90);has('Move and Scale')
  assert(sim.mapZoom({id:'screen',x:120,y:200},1));draw();has('200%')
  sim.swipe({x:100,y:200},{x:170,y:225},true)
  tap(278,42);await flush();has('Wallpaper set')
  assert.equal(db.get(model+'/lock').scene,1)
  assert(db.get(model+'/lock').x<.5);assert(!db.has(model+'/home'))
 }
 boot('iPhone 4');tap(118,312);tap(80,324);has('Home Screen')
 tap(86,371);tap(32,100);tap(276,43);has('Set Both')
 tap(158,430);await flush()
 assert.equal(db.get('iPhone 4/home').scene,0);assert.equal(db.get('iPhone 4/lock').scene,0)
 tap(86,371);tap(200,95);tap(276,43);tap(155,376);await flush()
 assert.equal(db.get('iPhone 4/home').scene,2);assert.equal(db.get('iPhone 4/lock').scene,0)
 tap(85,424);has('Restore Lock Screen');tap(152,327);await flush()
 assert(!db.has('iPhone 4/lock'));assert.equal(db.get('iPhone 4/home').scene,2)
 boot('iPhone 17');tap(270,470);tap(110,449);has('Choose a Photo')
 tap(92,391);tap(116,93);tap(275,42);has('Set Home Screen');tap(32,42);has('Move and Scale')
 tap(32,42);has('Camera Roll');assert(!db.has('iPhone 17/home'))
 boot('iPhone 3GS');tap(197,56);tap(116,95);has('Use as Wallpaper')
 tap(115,452);has('Move and Scale');tap(34,43);has('2 of 6')
 await flush()
 // Simulate a host photo selection and a fresh page load with saved blobs.
 const nativeImage=global.Image,create=document.createElement
 let picked=false
 global.Image=class extends nativeImage{
  set src(url){
   if(!url.startsWith('blob:')){super.src=url;return}
   this.name='local wallpaper';this.width=3456;this.height=2304
  }
  async decode(){}
 }
 document.createElement=tag=>{
  if(tag==='input')return {files:[new Blob(['photo'])],click(){
   picked=this.type==='file'&&this.accept==='image/*';this.onchange()
  }}
  const el=create(tag)
  el.toBlob=(fn,type)=>fn(new Blob(['resized'],{type}))
  return el
 }
 boot('iPhone 4');tap(118,312);tap(80,324);tap(101,313);await flush()
 assert(picked);has('Move and Scale')
 tap(276,43);tap(150,376);await flush()
 assert.equal(db.get('iPhone 4/home').blob.type,'image/jpeg')
 boot('iPhone 4');images=[];await flush();assert(images.includes('local wallpaper'))
 sim.hardware('power');draw();images=[];sim.hardware('home');draw()
 assert(!images.includes('local wallpaper'))
 boot('iPhone 3GS');images=[];await flush();assert(!images.includes('local wallpaper'))
 global.Image=nativeImage;document.createElement=create
 delete global.indexedDB
 global.localStorage=oldStorage
}
function verifyStore(){
 const original=global.localStorage
 global.localStorage={}
 for(const model of ['iPhone 3GS','iPhone 17']){
  boot(model)
  const extra=sim.screenHeight-480
  const names=['Torch','Dice','Convert','Piano','Tic-Tac-Toe','Pixel Art','Slide Puzzle','Math Quiz']
  sim.openApp(18);draw();has('8 apps');has('1–4 of 8')
  names.slice(0,4).forEach(has)
  next();has('5–8 of 8');names.slice(4).forEach(has)
  tap(48,450);has('1–4 of 8')
  for(let j=0;j<8;j++){
   if(j===4)tap(260,450)
   const y=150+79*(j%4)
   tap(256,y);has('INSTALL');tap(256,y);has('Loading…');draw();has('OPEN')
  }
  for(let j=0;j<4;j++){
   tap(256,150+79*j);has(names[4+j])
   if(j===0){tap(78,184);has('X');has('O')}
   if(j===1){
    tap(34,88+extra/2);has('Undo')
    assert.equal(JSON.parse(localStorage['pixelArt:'+model])[0],0)
    tap(70,438+extra/2);assert.equal(JSON.parse(localStorage['pixelArt:'+model])[0],7)
   }
   if(j===2){tap(200,438+extra/2);has('Moves  0')}
   if(j===3){tap(80,259+extra/2);has('Next');tap(220,431+extra/2);has('Question 2 of 10')}
   sim.openApp(18);draw();next()
  }
  boot(model);sim.openApp(18);draw()
  assert.equal(texts.filter(t=>t==='OPEN').length,4)
  next();assert.equal(texts.filter(t=>t==='OPEN').length,4)
 }
 global.localStorage=original
}
function verifyClockAndLists(){
 const original=global.localStorage
 global.localStorage={}
 for(const [model] of sim.models){
  boot(model)
  const h=sim.screenHeight
  sim.openApp(8);draw();tap(280,h-24);has('When Timer Ends')
  tap(255,h-111);has('Pause')
  tap(255,h-111);has('Resume')
  clock+=61000;draw();has('Paused')
  tap(255,h-111);has('Pause')
  sim.hardware('home');clock+=61000;draw();has('Timer');has('Stop')
  tap(160,h/2+54);assert(!texts.includes('Stop'))
 }
 boot('iPhone 17')
 sim.openApp(8,4);draw()
 sim.swipe({x:265,y:200},{x:265,y:122},true);draw()
 tap(255,537);has('01:02')
 tap(280,42);tap(255,537);has('‹       2 of 2       ›')
 tap(100,413);has('‹       1 of 2       ›')
 tap(65,537);tap(65,537);has('When Timer Ends')
 sim.openApp(26);draw();has('Today');has('My Lists')
 tap(263,45);enter('School');has('School')
 tap(280,604);typeText('Pack lunch tomorrow at 9 am');tap(275,190);tap(273,352);tap(285,42);has('Pack lunch')
 tap(42,43);tap(216,182);has('Flagged');has('Pack lunch')
 tap(25,144);assert(!texts.includes('Pack lunch'))
 tap(42,43);tap(65,255);has('Completed');has('Pack lunch')
 boot('iPhone 17');sim.openApp(26);draw();has('School')
 tap(83,600);enter('lunch');has('Pack lunch')
 for(const model of ['iPhone 4S','iPhone 6']){
  boot(model);sim.openApp(27);draw()
  tap(60,316);tap(55,200);tap(121,200);has('Moves  1     Best  —')
  tap(77,443);tap(160,316);tap(77,184);has('X');has('O')
  tap(77,443);tap(260,316);tap(65,172)
  assert(texts.includes('Moves  1     Best  —')||texts.includes('You win!'))
  tap(77,443);has('Star Tap')
 }
 global.localStorage=original
}
async function verify(){
 await verifyWallpapers()
 await verifyApps()
 verifyClockAndLists()
 verifyStore()
 const counts=[1,2,2,2,2,2,5,3,6,4,2,6,4,4,3,6,6,4,4,6,6,5,5,3,6,4,4,5,4,4,5,4,4,2,5,3,3,3,3,4,4,2]
 for(const [i,[model]] of sim.models.entries()){
  boot(model)
  // Exercise real screen targets across all launch versions and screen sizes.
  const H=sim.screenHeight,ios=parseInt(sim.models[i][1].slice(4))||0
  sim.openApp(12);draw();has('Keypad')
  const callY=ios<7?H-77:sim.notch?H-119:H-101
  const keyY=ios<7?(ios===6?151:128):callY-324
  tap(65,keyY);tap(160,keyY);has('12')
  const eraseX=ios<7?275:ios===7?295:245
  tap(eraseX,callY);has('1')
  tap(160,callY);has('End Call')
  tap(160,H-44);has('Keypad')
  tap(160,callY);has('1')
  assert(sim.hold(eraseX,callY));draw()
  assert(sim.hold(160,callY-(ios<7?(ios===6?74:63):81)));draw()
  has('+')
  sim.hardware('home');draw()
  if(ios>=6){
   sim.openApp(30);draw();has('Pacific Air')
   const passY=ios<8?55:ios>=11?297:265
   tap(120,passY);has('Sample pass');has('14A')
   tap(286,ios===6?441:42);has('Remove Pass')
   tap(160,238);assert(!texts.includes('Pacific Air'))
   tap(ios<8?160:286,ios<8?H-43:45);has('Choose a sample card')
   tap(100,180);has('Sample pass')
   tap(40,42);has('Grand Cinema')
   sim.hardware('home');draw()
  }
  const names=Object.keys(sim.palette)
  assert.equal(names.length,counts[i],model)
  const picker=elements.finishes
  picker.querySelector=()=>({focus:noop})
  const color=()=>new T.Raycaster(new T.Vector3(19,0,-100),new T.Vector3(0,0,1)).intersectObjects(sim.phone.children).find(h=>!h.object.material.transparent).object.material.color.getHex()
  const colors=new Set()
  for(const title of names){
   const before=texts.length
   picker.onclick({target:{title}})
   const ink=texts.slice(before)
   assert.equal(ink.includes('iPhone'),i<=10,model+' rear wordmark')
   assert.equal(ink.includes('(PRODUCT)'),title==='(PRODUCT)RED',model+' red edition')
   assert.equal(ink.some(t=>t.includes(sim.models[i][3])),i<=8,model+' engraved model')
   assert.equal(ink.includes(sim.models[i][2]+'GB'),i<3,model+' rear capacity')
   assert.equal(ink.includes('0682'),i>=1&&i<=7,model+' regulatory marks')
   assert.equal(ink.some(t=>t.includes('IMEI')),['iPhone','iPhone 5','iPhone 5c','iPhone 6'].includes(model),model+' IMEI')
   colors.add(color())
   assert.equal(localStorage['finish:'+model],title)
  }
  assert.equal(colors.size,names.length,model)
 }
 boot('iPhone 3GS')
 assert(elements.finishes.innerHTML.includes('<span>White</span>'))
 tap(280,138);has('Seattle');has('Updating…')
 const w=sim.weather(0,noop)
 await w.pending;draw();has('47°');has('Clear');has('Today');has('27°')
 tap(294,50);has('San Francisco')
 await sim.weather(1,noop).pending
 assert.equal(sim.weather(1,noop).days[3].symbol,'🌨️')
 global.fetch=async()=>({ok:false})
 tap(294,50);has('New York')
 await sim.weather(2,noop).pending;draw();has('Try Again')
 global.fetch=async()=>({ok:true,json:async()=>sampleWeather})
 tap(154,281);await sim.weather(2,noop).pending;draw();has('47°')
 boot('iPhone 16')
 tap(46,470);has('Search Maps')
 const tiles=()=>images.filter(s=>s.startsWith('https://tile.openstreetmap.org/'))
 const before=tiles().at(-1)
 images=[]
 sim.swipe({x:285,y:300},{x:11,y:300},true);draw()
 assert.notEqual(tiles().at(-1),before)
 assert(sim.mapZoom({id:'screen',x:140,y:234},1));draw()
 assert(sim.hold(156,263));draw();has('Dropped Pin')
 tap(66,558);has('Search Maps')
 tap(110,612);has('Explore Seattle')
 const calls=[]
 const start=[-122.33,47.61],end=[-122.35,47.62]
 global.fetch=async url=>{
  calls.push(url)
  const data=url.includes('photon.')?{features:[{properties:{name:'Seattle Center'},geometry:{type:'Point',coordinates:end}}]}:
   {routes:[{duration:306,distance:1940,legs:[{steps:[start,end].map((location,j)=>({
    geometry:{coordinates:[start,end]},maneuver:{location,bearing_after:30,type:j?'arrive':'depart'},distance:j?0:1940
   }))}]}]}
  return {ok:true,json:async()=>data}
 }
 typeText('Seattle Center');assert.equal(calls.length,0);pressKey('Enter')
 await new Promise(setImmediate);draw();has('Seattle Center')
 tap(120,130);has('Directions');tap(217,558)
 await new Promise(setImmediate);draw();has('Steps')
 assert.equal(calls.length,2);assert(calls[1].includes('route/v1/driving'))
 tap(210,558);has('Next');tap(250,558);has('Arrive at destination')
 tap(65,558);has('End Route');tap(65,558);has('Search Maps')
 sim.hardware('home');draw();assert(!sim.mapZoom({id:'screen',x:145,y:240},1))
 boot('iPhone 3GS');tap(194,133);has('Drop Pin');tap(230,460);has('Directions');home()
 // Only the explicit action may ask the browser for a location.
 let fix,deny,requests=0
 Object.defineProperty(global,'navigator',{configurable:true,value:{geolocation:{
  getCurrentPosition(ok,fail){requests++;fix=ok;deny=fail}
 }}})
 tap(194,133);tap(292,177);has('Use My Location')
 assert.equal(requests,0)
 tap(200,303);has('Finding location…')
 deny({code:1});draw();has('Location denied. Check browser settings.')
 tap(200,303);tap(155,318)
 const position={coords:{latitude:37.7749,longitude:-122.4194,accuracy:20}}
 fix(position);draw();has('From Seattle')
 tap(292,177);tap(200,303);fix(position);draw();has('From My Location')
 assert.equal(requests,3)
 tap(230,460);has('37.77490, -122.41940')
 assert(!JSON.stringify(localStorage).includes('37.7749'))
 home()
 // Home screen tests
 // Rearrangement starts on the initial long press, without any downloads.
 boot('iPhone 7')
 const event=(x,y)=>{
  const point=new T.Vector3((x-160)*58.5/320,(284-y)*104.05/568,5.59).project(sim.camera)
  return {pointerId:5,clientX:(point.x+1)*600,clientY:(1-point.y)*450,button:0,preventDefault:noop}
 }
 const board=()=>JSON.parse(localStorage.iphone16).board
 elements.view.onpointerdown(event(47,51));clock+=700;sim.tick()
 elements.view.onpointermove(event(198,51));clock+=80;sim.draw()
 elements.view.onpointerup(event(198,51));draw()
 assert.deepEqual(board().grid.slice(0,4),[1,2,0,3])
 boot('iPhone 7');tap(47,51);has('Calendar');sim.hardware('home');draw()
 assert(sim.hold(47,51));draw()
 tap(174,29);assert(!texts.includes('Cancel')) // Messages stays protected.
 tap(25,29);has('Remove “Calendar”?');tap(220,281)
 assert(board().removed.includes(1))
 boot('iPhone 7');assert(!texts.includes('Calendar'))
 tap(122,276);has('Restore Apps');tap(245,85);has('Calendar')
 tap(259,140);draw();assert(!board().removed.length);assert.equal(board().grid.at(-1),1)
 boot('iPhone 16')
 const modernBoard=()=>JSON.parse(localStorage['iphone:iPhone 16']).board
 assert(sim.hold(47,225));draw()
 sim.swipe({x:47,y:225},{x:48,y:611},true);draw()
 assert.equal(modernBoard().tray[0],33);assert.equal(modernBoard().grid[0],12)
 const dragStart={x:47,y:225}
 sim.swipe(dragStart,{x:314,y:220},false);draw()
 sim.swipe(dragStart,{x:45,y:60},true);draw()
 assert.equal(modernBoard().grid[16],12)
 tap(267,3);tap(45,60);has('W X Y Z')
 boot('iPhone 16');next();tap(198,224);has('Compass')
 assert(sim.hold(118,122));draw();tap(94,97);has('Delete “Compass”?');tap(222,280)
 boot('iPhone 16');next();tap(198,224);assert(!texts.includes('Compass'));has('Voice Memos')
 boot('iPhone 6');assert(sim.hold(47,51));draw();assert(!texts.includes('×'))
 // Sustained overlap creates a folder. A shorter drop only reorders.
 boot('iPhone 7')
 const group=(from,to)=>{
  elements.view.onpointerdown(event(from,51));clock+=700;sim.tick()
  elements.view.onpointermove(event(to,51));clock+=500;sim.tick()
  elements.view.onpointerup(event(to,51));draw()
 }
 group(47,122)
 has('Folder');has('Rename');has('Messages');has('Photos')
 const key=board().grid[0]
 assert.deepEqual(board().folders[key].items,[0,2])
 tap(39,43);tap(212,43);typeText('Social');pressKey('Enter');draw();has('Social')
 tap(280,44);has('Social')
 group(122,47)
 assert.deepEqual(board().folders[key].items,[0,2,3])
 boot('iPhone 7');has('Social');tap(47,51);has('Camera')
 assert(sim.hold(40,121));draw()
 sim.swipe({x:40,y:121},{x:121,y:121},true);draw()
 assert.deepEqual(board().folders[key].items,[2,0,3])
 for(const id of [2,0,3]){
  assert(sim.hold(40,121));draw()
  sim.swipe({x:40,y:121},{x:157,y:521},true);draw()
  assert.equal(board().grid[0],id)
  if(id!==3){tap(47+75*board().grid.indexOf(key),51);has('Social')}
 }
 boot('iPhone 7');assert(!texts.includes('Social'))
 assert(!board().folders[key]);assert(!board().grid.includes(key))
 // Old saves must keep the original folder order and omit removed apps.
 const legacy=JSON.parse(localStorage.iphone16)
 legacy.board.folder=[20,19,16];delete legacy.board.folders
 localStorage.iphone16=JSON.stringify(legacy)
 boot('iPhone 7');group(47,122)
 assert.deepEqual(board().folders[21].items,[20,19,16])
 boot('iPhone 3GS')
 assert(sim.hold(39,58));draw()
 const origin={x:39,y:58},destination={x:119,y:58}
 sim.swipe(origin,destination,false);draw();sim.swipe(origin,destination,true);draw()
 assert.deepEqual(JSON.parse(localStorage.iphone09).board.grid.slice(0,2),[1,0])
 console.log('All 42 models, Liquid Glass, Home Screen editing and folders, Maps, location, Notes drawings, finishes, 3GS Spotlight, weather, hardware, apps, gestures, messaging and persistence passed.')
}
verify().then(()=>process.exit(),err=>{console.error(err);process.exit(1)})

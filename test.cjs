const fs=require('fs'),cp=require('child_process'),assert=require('node:assert/strict')
let paints=0,texts=[],elements={},noop=()=>{},clock=Date.now()
Date.now=()=>clock
const epoch=clock;global.performance={now:()=>clock-epoch}
global.localStorage={}
global.Path2D=class{}
global.requestAnimationFrame=noop
global.innerHeight=900;global.innerWidth=1200;global.devicePixelRatio=2;global.addEventListener=noop
global.document={
 createElement:()=>({getContext:()=>new Proxy({canvas:{},fill:()=>paints++,stroke:()=>paints++,measureText:s=>({width:s.length*8}),fillText:t=>texts.push(String(t)),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})}),
 getElementById:id=>elements[id]??={focus:noop,blur:noop,setPointerCapture:noop,style:{},classList:{toggle:noop}},addEventListener:noop
}
const main=fs.readFileSync('main.js','utf8').replace(/const renderer=.*/, 'const renderer={setSize:noop,setPixelRatio:noop,render(){scene.updateMatrixWorld();camera.updateMatrixWorld()}}')
const bin=fs.existsSync('node_modules/.bin/esbuild')?'node_modules/.bin/esbuild':'node_modules/@esbuild/darwin-arm64/bin/esbuild'
const script=cp.execFileSync(bin,['--bundle','--platform=node','--external:three','--format=cjs'],{input:"import {reply} from './replies';import {icon,apps} from './display';"+main+'\nglobalThis.simulator={icon,apps,reply,hit,draw,action,hardware,swipe,camera,phone,tick}'}).toString()
new Function('require','noop',script)(require,noop)
let sim=global.simulator;const T=require('three')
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
sim.phone.rotation.y=1.2;sim.tick()
check(-31,33,1,'up');check(-31,21,1,'down');check(-31,44,1,'mute');check(0,0,5.59,'screen')
sim.phone.rotation.set(1.15,0,0);sim.tick();check(16,58,1,'power')
function draw(){texts=[];clock+=1100;sim.draw()}
function tap(x,y){sim.action(x,y);draw()}
function home(){sim.hardware('home');draw();assert(texts.includes('iPod'))}
function launch(i){tap(39+i%4*80,i<12?58+Math.floor(i/4)*84:425);assert(!texts.includes('Calculator')||i===9)}
for(let i=0;i<16;i++){launch(i);home()}
launch(9);tap(39,300);tap(260,350);tap(117,300);tap(260,433);assert(texts.includes('9'));home()
launch(0);tap(40,92);const input=elements.entry;tap(177,397-53);tap(240,294);assert.equal(input.value,'Hi');input.value='Coffee tomorrow at 2?';input.oninput();tap(277,460);home()
clock+=30000;draw();let state=JSON.parse(localStorage.iphone07)
assert.equal(state.unread[0],1);assert.match(state.threads[0].at(-1).body,/Coffee tomorrow at 2/)
sim.hardware('power');draw();assert.equal(texts.length,0);sim.hardware('home');draw();assert(texts.includes('slide to unlock'));sim.swipe({x:40,y:430},{x:257,y:435},true);draw();assert(texts.includes('iPod'))
function boot(model){
 global.location={search:'?model='+encodeURIComponent(model)}
 texts=[]
 new Function('require','noop',script)(require,noop)
 sim=global.simulator
 draw()
 check(0,0,5.59,'screen');check(0,-45.7,5.56,'home')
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
boot('iPhone')
assert(!texts.includes('App Store'))
for(const model of ['iPhone 3G','iPhone 3GS','iPhone 4']){
 boot(model)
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
let thread=[]
function say(body){
 thread.push({mine:true,body})
 let answer=sim.reply(0,body,thread);thread.push({body:answer});return answer
}
say('My name is Pavel')
say('Coffee tomorrow at 2?')
say('Actually make it 4 pm instead')
say('Meet at Pike Place?')
assert.match(say('Where?'),/Pike Place/)
assert.match(say('When?'),/tomorrow at 4 pm/)
assert.match(say('Do you remember my name?'),/Pavel/)
say('Cancel it')
assert.doesNotMatch(say('Remind me'),/coffee|Pike Place/i)
console.log('All four models, hardware, original apps, Utilities, downloads, deletion, reinstall, persistence and messaging passed.')
process.exit()

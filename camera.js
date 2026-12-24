import {c,box,grad,txt,dot,path,line,surface,pixelScale,proportional} from './display'
import {year,iosMajor,gen,notch,pro,single,screenHeight as H,model} from './models'
import {glass,liquid} from './glass'

const classic=year<2013,top=classic?0:notch?70:44,bottom=H-(classic?54:notch?147:112)
const tele=gen>=17?8:gen===11?2:gen===12?(model.endsWith('Max')?2.5:2):gen===16||model==='iPhone 15 Pro Max'?5:3
const lenses=pro?(gen>=17?[.5,1,2,4,tele]:gen>=14?[.5,1,2,tele]:[.5,1,tele]):
 notch&&!single&&gen>=11?(gen>=15?[.5,1,2]:[.5,1]):[1,2]
const gold='#ffda29'
function crop(source,w,h,zoom=1){
 const sw=source.videoWidth||source.width,sh=source.videoHeight||source.height
 const scale=Math.max(w/sw,h/sh)*zoom
 return [(sw-w/scale)/2,(sh-h/scale)/2,w/scale,h/scale]
}
export function createCamera({target,pointTarget,notify,refresh,photos,landscape,view,shutter}){
 let stream,video,pending=false,epoch=0,front=false,zoom=1,focus,flash=0,countdown=0,timer=0,mode='PHOTO'
 let recorder,buffer,start,playing,demo,light=false
 function stopRecording(){
  if(!recorder)return
  if(recorder.state!=='inactive')recorder.stop()
  recorder.stream.getTracks().forEach(t=>t.stop())
  recorder=buffer=null
 }
 function stop(){
  epoch++;pending=false;countdown=0;focus=demo=null
  stopRecording()
  stream?.getTracks().forEach(t=>t.stop())
  if(video){video.pause();video.srcObject=null}
  stream=video=null
  if(playing){playing.pause();playing=null}
  refresh()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 globalThis.addEventListener('pagehide',stop)
 async function connect(){
  stop()
  const id=epoch
  if(!globalThis.navigator?.mediaDevices?.getUserMedia)return notify('Camera unavailable • Using demo')
  pending=true
  try{
   const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:front?'user':'environment'}},audio:false})
   if(epoch!==id){media.getTracks().forEach(t=>t.stop());return}
   stream=media
   const track=media.getVideoTracks()[0]
   track.addEventListener('ended',()=>{if(epoch===id)stop()})
   const facing=track.getSettings?.().facingMode
   if(facing)front=facing==='user'
   video=document.createElement('video')
   video.muted=true;video.playsInline=true;video.srcObject=media
   await video.play()
   if(epoch===id){pending=false;refresh()}
  }catch{
   if(epoch===id){stop();notify('Camera unavailable • Using demo')}
  }
 }
 function add(item){
  if(photos.length>=26){
   const old=photos.splice(6,1)[0]
   if(old.url)URL.revokeObjectURL(old.url)
  }
  photos.push(item);notify('Saved to Camera Roll')
 }
 function render(item,x,y,w,h,full=false){
  c.save();box(x,y,w,h,'black');c.clip()
  if(typeof item==='number'){
   c.translate(x,y);c.scale(w/320,1);landscape(item,0,h)
  }else{
   const img=full&&playing&&playing===item.clip&&playing.readyState>=2?playing:item.image
   const scale=Math.min(w/pixelScale/item.image.width,h/item.image.height)
   const dw=item.image.width*scale*pixelScale,dh=item.image.height*scale
   if(full)c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)
   else c.drawImage(img,...crop(img,w/pixelScale,h),x,y,w,h)
   if(item.clip){
    if(playing!==item.clip)txt('▶',x+w/2,y+h/2,full?42:16)
    if(full)target(x,y,w,h,()=>{
     if(playing){playing.pause();playing=null;return}
     playing=item.clip;playing.play().catch(()=>{playing=null;notify('Playback unavailable')})
    })
   }
  }
  c.restore()
 }
 // Reserve some field of view for the simulated ultra-wide lens.
 function magnification(){return front?1:lenses[0]===.5?Math.max(1,zoom*1.35):zoom}
 function frame(ctx){
  const {width:w,height:h}=ctx.canvas
  if(video?.videoWidth){
   ctx.save()
   if(front){ctx.translate(w,0);ctx.scale(-1,1)}
   ctx.drawImage(video,...crop(video,w,h,magnification()),0,0,w,h)
   ctx.restore()
  }else if(demo)ctx.drawImage(demo.canvas,0,0,w,h)
  if(light&&!front&&mode!=='VIDEO'){
   ctx.fillStyle='#fff7de32';ctx.fillRect(0,0,w,h)
  }
 }
 function snapshot(){
  const width=mode==='VIDEO'?480:960
  const ctx=surface(width,2*Math.round(width*previewH()*pixelScale/640))
  frame(ctx);return ctx
 }
 function record(){
  if(recorder)return stopRecording()
  try{
   const cover=snapshot(),chunks=[]
   buffer=snapshot()
   const output=buffer.canvas.captureStream(20)
   try{recorder=new MediaRecorder(output)}
   catch(error){output.getTracks().forEach(t=>t.stop());throw error}
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>{
    if(!chunks.length)return
    const url=URL.createObjectURL(new Blob(chunks,{type:chunks[0].type}))
    const clip=document.createElement('video')
    clip.muted=true;clip.playsInline=true;clip.src=url
    clip.onended=()=>{if(playing===clip){playing=null;refresh()}}
    add({image:cover.canvas,clip,url})
   }
   recorder.start();start=Date.now()
  }catch{stopRecording();buffer=null;notify('Video recording unavailable')}
 }
 function capture(){
  if(pending||stream&&!video?.videoWidth)return
  if(mode==='VIDEO')return record()
  if(countdown){countdown=0;return}
  if(timer){countdown=Date.now()+timer*1000;return}
  take()
 }
 function take(){
  add({image:snapshot().canvas});shutter();flash=Date.now()+135
 }
 function previewH(){return mode==='SQUARE'?Math.min(bottom-top,320/pixelScale):bottom-top}
 function previewY(){return (bottom+top-previewH())/2}
 const modes=iosMajor<13&&!classic?['VIDEO','PHOTO','SQUARE']:['VIDEO','PHOTO']
 function swipe(a,b,done){
  if(!done||classic||recorder||b.x===undefined||Math.abs(a.x-b.x)<34)return
  mode=modes[modes.indexOf(mode)+Math.sign(a.x-b.x)]||mode
  countdown=0
 }
 function draw(){
  const y=previewY(),h=previewH(),now=Date.now(),cy=H-(classic?27:liquid?95:notch?60:42)
  box(0,0,320,H,'black')
  c.save();box(0,y,320,h,'black');c.clip()
  if(video?.videoWidth){
   if(front){c.translate(320,0);c.scale(-1,1)}
   c.drawImage(video,...crop(video,320/pixelScale,h,magnification()),0,y,320,h)
  }else{
   const z=magnification()
   c.translate(160,y+h/2);c.scale(front?-z:z,z);c.translate(-160,-h/2)
   landscape(photos.length+(front?2:0),0,h)
  }
  c.restore()
  // Save the scene before drawing controls, focus brackets or notifications.
  if(!video?.videoWidth){
   const m=c.getTransform()
   demo??=surface(640,860)
   demo.drawImage(c.canvas,m.e,m.d*y+m.f,320*m.a,h*m.d,0,0,640,860)
  }
  if(recorder){
   frame(buffer)
   if(now-start>60000)stopRecording()
  }
  if(countdown&&now>=countdown){countdown=0;take()}
  if(countdown)txt(Math.ceil((countdown-now)/1000),160,y+h/2,72)
  if(now<flash)box(0,y,320,h,'#fffd')
  if(year>=2009){
   pointTarget(0,y,320,h,(x,y)=>{
    focus={x,y,until:Date.now()+1400}
    const track=stream?.getVideoTracks()[0]
    if(track?.getCapabilities?.().focusMode?.includes('single-shot'))track.applyConstraints({advanced:[{focusMode:'single-shot'}]}).catch(()=>{})
   })
   if(focus&&now<focus.until){
    const {x,y}=focus,r=30+Math.max(0,focus.until-now-1200)/10
    c.strokeStyle=year===2009?'white':gold;c.lineWidth=1.4;c.strokeRect(x-r*pixelScale,y-r,2*r*pixelScale,2*r)
   }
  }
  const bar=classic?21:notch?43:31
  box(8,bar-13,105,26,'#17171bcc',13)
  if(stream)dot(19,bar,4,'#45e66d')
  txt(pending?'Cancel':stream?'Camera Off':'Use Camera',62,bar,13)
  target(0,bar-16,116,34,stream||pending?stop:connect)
  if(year>=2010&&!front&&mode==='PHOTO'){
   txt(light?'ϟ On':'ϟ Off',163,bar,14,light?gold:'white')
   target(127,bar-15,72,30,()=>light=!light)
  }
  if(iosMajor>=8&&mode!=='VIDEO'){
   txt(timer?timer+'s':'◷',280,bar,21,timer?gold:'white')
   target(248,bar-16,64,35,()=>{timer=timer===0?3:timer===3?10:0;countdown=0})
  }
  if(recorder) {
   box(122,bar-12,76,24,'#dd1726',6);txt('00:'+String(Math.floor((now-start)/1000)).padStart(2,'0'),160,bar,16)
  }
  if(year>=2010&&!recorder){
   const x=classic?286:275,b=classic?bar:cy
   dot(x,b,classic?17:21,'#37373bbe')
   proportional(x,()=>{
    c.save();c.translate(x,b)
    line('M-11 -1A11 11 0 0 1 9 -6L11 -3M11 -10V-3H4M11 1A11 11 0 0 1 -9 6L-11 3M-11 10V3H-4','white',1.8);c.restore()
   })
   target(x-25,b-22,50,45,()=>{front=!front;zoom=1;if(stream||pending)connect()})
  }
  if(!classic&&!front){
   const ly=bottom-25
   if(liquid)glass(160-lenses.length*19,ly-18,lenses.length*38,36,18,'#0005')
   lenses.forEach((z,i)=>{
    const x=160+(i-(lenses.length-1)/2)*38
    dot(x,ly,z===zoom?16:13,'#111a');txt((z===.5?'.5':z)+(z===zoom?'×':''),x,ly,12,z===zoom?gold:'white')
    target(x-18,ly-19,36,38,()=>zoom=z)
   })
  }
  if(classic){
   box(0,bottom,320,54,grad(bottom,54,'#fff','#dedee1','#999ba2'))
   box(110,cy-20,100,40,'#777',21);box(111,cy-19,98,38,grad(cy-19,38,'white','#b6b8be'),20)
   if(mode==='PHOTO'){
    box(148,cy-7,24,16,'#222',3);box(155,cy-10,10,6,'#222',2);dot(160,cy,6,'white');dot(160,cy,4,'#222')
   }else dot(160,cy,11,recorder?'#900':'#fe2525')
   if(year>=2009&&!recorder){
    box(250,cy-15,15,10,'#222',2);dot(257,cy-10,3,'white')
    path('M286 '+(cy-15)+'h13v3l6 -3v10l-6 -3v3h-13Z','#222')
    box(247,cy+1,62,16,'#555',9);box(mode==='PHOTO'?248:283,cy+2,25,14,grad(cy,15,'white','#aaa'),8)
    target(227,bottom,93,54,()=>mode=mode==='PHOTO'?'VIDEO':'PHOTO')
   }
  }else{
   const modeY=liquid?H-38:bottom+19
   if(liquid)glass(88,modeY-15,144,30,15,'#ffffff20')
   modes.forEach((m,i)=>{
    const x=liquid?126+68*i:160+72*(i-modes.indexOf(mode))
    txt(m,x,modeY,11,m===mode?gold:'white')
    if(!recorder)target(x-35,modeY-17,70,34,()=>{mode=m;countdown=0})
   })
   dot(160,cy,31,'white');dot(160,cy,28,'black')
   if(recorder)box(148,cy-12,24,24,'red',5)
   else dot(160,cy,25,mode==='VIDEO'?'#ff3835':'white')
  }
  target(110,cy-(classic?24:32),100,classic?48:64,capture)
  if(!recorder){
   const x=classic?10:23
   box(x-1,cy-20,40,40,'#fff6',5);render(photos.at(-1),x,cy-19,38,38)
   target(0,cy-25,75,50,view)
  }
 }
 return {draw,swipe,render,capture,stop,reset(){stop();front=light=false;zoom=1;timer=0;mode='PHOTO'},
  get active(){return !!(stream||recorder||playing||countdown||flash>Date.now()||focus?.until>Date.now())}}
}

import {box,c,grad,line,path,txt} from './display'
import {five,screenHeight as H,flat as hardwareFlat,fiveC} from './models'

const flat=hardwareFlat||fiveC
const travel=flat?320:five?159:212
const rail=H-96
const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// A narrow light travels across the lettering, then pauses offscreen.
function shine(start,width,phase){
 if(still)return '#eee'
 const mid=start-50+(width+100)*Math.min(1,phase/1550)
 const g=c.createLinearGradient(mid-47,0,mid+47,0)
 const base=flat?'#ffffffa6':'#858587'
 g.addColorStop(0,base);g.addColorStop(.5,'white');g.addColorStop(1,base)
 return g
}
function thumb(x,y){
 c.save();c.translate(x,y)
 box(-1,0,70,52,'#0009',12)
 box(0,0,68,50,grad(0,50,'#fff','#cdcdcd','#8e8e90'),11)
 box(1,1,66,48,grad(1,48,'#fbfbfb','#e5e5e6','#c2c2c4','#a6a6a8'),10)
 box(2,1,64,23,grad(1,23,'#ffffffac','#ffffff19'),9)
 const arrow='M16 20H36V11L52 25L36 39V30H16Z'
 c.translate(0,1);path(arrow,'#ffffffbb');c.translate(0,-1)
 path(arrow,grad(11,28,'#69696c','#969699'))
 c.restore()
}
function classic(offset,phase,move){
 const y=rail+move,w=travel+74
 box(0,y,320,96,grad(y,96,'#55565aab','#161719bc','#090a0bc9'))
 box(0,y,320,1,'#000b');box(0,y+1,320,1,'#fff4')
 box(17,y+21,w,56,'#ffffff48',13)
 box(17,y+20,w,56,grad(y+20,56,'#060609','#3b3b3e'),13)
 box(18,y+21,w-2,54,grad(y+21,54,'#060607','#111113','#202022'),12)
 c.save();c.globalAlpha*=Math.max(0,1-offset/63)
 txt('slide to unlock',five?167:193,y+48,five?19:23,shine(98,w-91,phase),400,'center',w-91)
 c.restore()
 thumb(20+offset,y+23)
 if(five){
  c.save();c.translate(286,y+48)
  for(const dy of [-22,-18,17,21]){
   box(-13,dy,26,2,'#0009',1);box(-13,dy+2,26,1,'#fff3')
  }
  box(-14,-9,28,19,'#ccc',4);box(-7,-12,14,5,'#ccc',2)
  line('M0 -5A6 6 0 1 0 .01 -5','#333',3)
  c.restore()
 }
}
export function createUnlock({complete,camera}){
 let offset=0,returning=null,opened=-Infinity,wake=0
 function reset(){
  returning=null;offset=0;opened=-Infinity;wake=performance.now()
 }
 function drag(a,b,done){
  if(five&&!flat&&a.x>=260&&a.y>=rail){
   if(b.y!==undefined)a.cameraY=b.y
   if(done&&a.y-a.cameraY>52){reset();camera()}
   return
  }
  if(a.grab===undefined){
   if(!flat&&(a.y<rail+15||a.y>rail+81||a.x<offset+10||a.x>offset+98))return
   a.grab=offset;returning=null
  }
  if(b.x!==undefined)a.unlockX=b.x
  offset=Math.min(travel,Math.max(0,a.grab+(a.unlockX??a.x)-a.x))
  if(!done)return
  if(offset>= (flat?165:travel*.9)){
   opened=still?-Infinity:performance.now()
   complete()
  }else if(!still&&offset>0){
   returning={start:performance.now(),from:offset}
  }else offset=0
 }
 function progress(frame){
  if(returning){
   const t=Math.min(1,(frame-returning.start)/230)
   offset=returning.from*(1-t)**3
   if(t===1)returning=null
  }
  return Math.min(1,(frame-opened)/360)
 }
 function draw(clock,frame,p=0){
  const phase=(frame-wake)%2300
  c.save()
  if(flat){
   c.translate(offset+(320-offset)*p,0)
   clock()
   const ink=shine(70,180,phase)
   line('M73 495L81 504L73 513',ink,1.7)
   txt('slide to unlock',173,504,21,ink,300)
   box(143,555,34,4,'#fff9',2)
  }else{
   const move=p*p*115
   c.translate(0,-move)
   box(0,20,320,102,grad(20,102,'#121219aa','#34343880','#08080c96'))
   box(0,121,320,1,'#fff4')
   clock()
   c.translate(0,move)
   classic(offset+(travel-offset)*Math.min(1,p*5),phase,move)
  }
  c.restore()
 }
 return {reset,drag,draw,progress,get moving(){return !still}}
}
